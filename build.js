/* Dựng bộ cài: node build.js
 *  dist/mn-windoor.js            — toàn bộ mã gộp một file (nạp thẳng vào trang để thử)
 *  dist/extension/               — tiện ích Chrome (Load unpacked)
 *  dist/mn-windoor.user.js       — bản Tampermonkey
 */
const fs = require('fs');
const path = require('path');
const R = (...p) => path.join(__dirname, ...p);
// Luôn xuống dòng LF: máy Windows (git core.autocrlf=true) lấy mã nguồn ra dạng CRLF, nếu để nguyên thì
// dist/mn-windoor.js được ký trên byte CRLF nhưng git lưu LF → chữ ký trên GitHub sai, mọi máy bỏ qua bản mới.
const doc = (f) => fs.readFileSync(R(f), 'utf8').replace(/\r\n/g, '\n');
const THU_TU = ['src/mnwd-core.js', 'src/mnwd-preview.js', 'src/mnwd-sanxuat.js', 'src/mnwd-driver.js', 'src/mnwd-rieng.js', 'src/mnwd-ui.js', 'src/mnwd-main.js'].filter((f) => fs.existsSync(R(f)));
const core = doc('src/mnwd-core.js');
const V = (core.match(/M\.PHIEN_BAN = '([^']+)'/) || [])[1];
if (!V) throw new Error('Không đọc được phiên bản trong mnwd-core.js');
const than = THU_TU.map((f) => '// ===== ' + f + ' =====\n' + doc(f)).join('\n');
const dau = '/* Một Nhà · Vẽ cửa v' + V + ' — tiện ích vẽ cửa nhôm trong WindoorCraft. */\n';
fs.mkdirSync(R('dist/extension'), { recursive: true });
fs.writeFileSync(R('dist/mn-windoor.js'), dau + than);
// tiện ích = bản gốc (goc.js, bọc trong hàm, chưa chạy) + bộ nạp tự cập nhật (nap.js) chọn bản mới nhất có chữ ký đúng
const KHO_GITHUB = 'thanhmotnha/sxnhom';
if (fs.existsSync(R('dist/extension/mn-windoor.js'))) fs.unlinkSync(R('dist/extension/mn-windoor.js'));
fs.writeFileSync(R('dist/extension/goc.js'), dau + 'window.__mnwd_goc = { ban: ' + JSON.stringify(V) + ', chay: function () {\n' + than + '\n} };\n');
fs.writeFileSync(R('dist/extension/nap.js'), doc('src/nap.js').replace('__KHOA_CONG__', JSON.stringify(JSON.parse(doc('src/khoa-cong.json')))).replace('__NGUON__', JSON.stringify('https://raw.githubusercontent.com/' + KHO_GITHUB + '/main/dist/phat-hanh.json')));
// Chỉ chạy ở máy chủ xưởng đang dùng và đã thử (ln). Dùng máy chủ khác của WindoorCraft thì thêm địa chỉ vào đây rồi dựng lại.
const TRANG = ['https://ln.windoorcraft.com/*'];
if (fs.existsSync(R('dist/extension/popup.html'))) fs.unlinkSync(R('dist/extension/popup.html'));
// Dữ liệu dùng chung giữa trang WindoorCraft và Trang vẽ riêng — đúng danh sách DONG_BO trong mnwd-ui.js
const DONG_BO = JSON.stringify(['mnwd.caidat', 'mnwd.danhsach', 'mnwd.tudon', 'mnwd.congthuc', 'mnwd.he_luu', 'mnwd.he_chon']);
// cầu nối, nền, Trang vẽ riêng (ve.html = vỏ giữ dữ liệu; khung.html = khung cách ly chạy mã có chữ ký)
for (const f of ['bg.js', 'cau.js', 've.html', 've.js', 'khung.html', 'rieng.js']) fs.writeFileSync(R('dist/extension/' + f), doc('src/goi/' + f).replace(/__DONG_BO__/g, DONG_BO));
fs.writeFileSync(R('dist/extension/manifest.json'), JSON.stringify({
  manifest_version: 3,
  name: 'Một Nhà · Vẽ cửa',
  short_name: 'MN Vẽ cửa',
  version: V,
  description: 'Vẽ cửa nhôm vào WindoorCraft, báo giá, bản vẽ sản xuất, file cắt nhôm. Tự cập nhật (có kiểm chữ ký).',
  icons: { 16: 'icon16.png', 48: 'icon48.png', 128: 'icon128.png' },
  action: { default_title: 'Một Nhà · Vẽ cửa — ở WindoorCraft: bật/tắt bảng; ở trang khác: mở Trang vẽ riêng' },
  background: { service_worker: 'bg.js' },
  // storage: giữ danh sách, cài đặt, công thức cho Trang vẽ riêng (trong máy, không cảnh báo khi cài)
  permissions: ['storage'],
  // Trang vẽ riêng chạy mã trong khung cách ly: được chạy bản cập nhật có chữ ký như trên WindoorCraft, không đụng được tiện ích
  sandbox: { pages: ['khung.html'] },
  content_security_policy: { sandbox: "sandbox allow-scripts allow-forms allow-popups allow-modals allow-downloads; script-src 'self' 'unsafe-inline' 'unsafe-eval'; child-src 'self';" },
  content_scripts: [
    { matches: TRANG, js: ['goc.js', 'nap.js'], run_at: 'document_idle', world: 'MAIN' },
    { matches: TRANG, js: ['cau.js'], run_at: 'document_idle' },
  ],
}, null, 2) + '\n');
fs.writeFileSync(R('dist/mn-windoor.user.js'), [
  '// ==UserScript==', '// @name         Một Nhà · Vẽ cửa', '// @namespace    motnha.vn', '// @version      ' + V,
  '// @description  Vẽ cửa nhôm vào WindoorCraft từ kích thước và mẫu có sẵn', ...TRANG.map((t) => '// @match        ' + t),
  '// @run-at       document-idle', '// @grant        none', '// ==/UserScript==', '',
].join('\n') + dau + than);
for (const c of [16, 48, 128]) { const f = R('assets/icon' + c + '.png'); if (fs.existsSync(f)) fs.copyFileSync(f, R('dist/extension/icon' + c + '.png')); }
// máy chủ xưởng dùng chung logic sản xuất
fs.mkdirSync(R('server/lib'), { recursive: true });
for (const f of ['mnwd-core.js', 'mnwd-preview.js', 'mnwd-sanxuat.js']) fs.copyFileSync(R('src/' + f), R('server/lib/' + f)); // + vẽ riêng trên máy chủ
console.log('Đã dựng v' + V + ': ' + THU_TU.length + ' file nguồn, ' + (dau + than).length + ' ký tự');
