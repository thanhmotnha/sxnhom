/* Thử chính gói tiện ích (dist/extension) trong Chromium thật: Chrome có nhận manifest không, mã có được nạp vào trang
 * ln.windoorcraft.com không (world MAIN), bảng có hiện và vẽ được không. Trang WindoorCraft được thay bằng trang giả lập. */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { chromium } = require('playwright');
const { T, eq, ok, chay } = require('./khung-thu.js');

const GOI = path.resolve(__dirname, '../dist/extension');
const mock = fs.readFileSync(path.resolve(__dirname, 'mock-windoor.js'), 'utf8');
const trang = (ten_route) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>WindoorCraft (giả lập)</title></head>
<body style="margin:0"><div id="app"><div style="height:42px">WINDOOR CRAFT</div><div id="webcc" style="position:fixed;left:0;top:42px;right:0;bottom:0"></div></div>
<script>${mock}</script>
<script>window.K = MNWD_MOCK.tao({ win: window, tre_luu: 60, tre_he_nhom: 80 }); K.draw.$route.name = ${JSON.stringify(ten_route)}; K.goc.$route = K.draw.$route;</script>
</body></html>`;

let cx;
let mang = null; // giả lập GitHub: null = mất mạng
const mo = async (duong, ten_route) => {
  const pg = await cx.newPage();
  pg.loi = [];
  pg.on('pageerror', (e) => pg.loi.push(e.message));
  await pg.route('https://ln.windoorcraft.com/**', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: trang(ten_route) }));
  await pg.route('https://raw.githubusercontent.com/**', (r) => (mang ? mang(r) : r.abort()));
  await pg.goto('https://ln.windoorcraft.com' + duong);
  await pg.waitForTimeout(2200); // tiện ích dò trang mỗi 1,5 giây
  return pg;
};

T('Chrome nhận gói tiện ích, nạp mã vào trang Thiết kế, vẽ được', async () => {
  const man = JSON.parse(fs.readFileSync(path.join(GOI, 'manifest.json'), 'utf8'));
  eq([man.manifest_version, man.content_scripts[0].world, man.content_scripts[0].matches], [3, 'MAIN', ['https://ln.windoorcraft.com/*']], 'manifest V3, chạy trong trang, chỉ ở ln.windoorcraft.com');
  ok(['icon16.png', 'icon48.png', 'icon128.png', 'goc.js', 'nap.js', 'bg.js', 'cau.js'].every((f) => fs.existsSync(path.join(GOI, f))), 'đủ file trong gói');
  eq(Object.keys(man).filter((k) => /permission/i.test(k)), ['permissions'], 'chỉ xin quyền lưu dữ liệu trong máy');
  eq(man.permissions, ['storage'], 'quyền storage (không cảnh báo khi cài)');
  const pg = await mo('/draw?drawType=2', 'draw');
  ok(await pg.evaluate(() => !!window.MNWD && !!window.MNWD.ui && !!document.querySelector('#mnwd-host')), 'mã của tiện ích chạy trong trang (thấy window.webcc của WindoorCraft)');
  eq(await pg.evaluate(() => window.MNWD.PHIEN_BAN), man.version, 'đúng phiên bản');
  const h = pg.locator('#mnwd-host');
  ok(await h.locator('button.mo').isVisible(), 'nút mở bảng hiện ở trang Thiết kế');
  await h.locator('button.mo').click();
  await h.getByRole('button', { name: 'Vẽ vào WindoorCraft', exact: true }).click();
  await pg.waitForTimeout(400);
  ok(/Đối chiếu với bản vẽ: khớp/.test(await h.locator('.cot-phai .tb.tot, .tb.tot').first().innerText()), 'vẽ được qua bảng');
  ok(await pg.evaluate(() => !window.webcc.shapeManager.isEmpty), 'bản vẽ có khung');
  eq(pg.loi, [], 'không lỗi script');
  await pg.close();
});

T('Trang Danh sách đơn hàng: nút luôn hiện, bấm icon mở bảng, bấm Vẽ tự mở trang Thiết kế và tự vẽ', async () => {
  const pg = await mo('/orders', 'orders');
  const h = pg.locator('#mnwd-host');
  ok(await h.locator('button.mo').isVisible(), 'trang Danh sách đơn hàng: nút mở bảng luôn hiện');
  await pg.evaluate(() => window.dispatchEvent(new CustomEvent('mnwd-bat-tat')));
  ok(await h.locator('.bang').isVisible(), 'bấm icon tiện ích trên thanh công cụ: mở thẳng bảng Một Nhà');
  await h.getByRole('button', { name: 'Vẽ vào WindoorCraft', exact: true }).click();
  await pg.waitForTimeout(500);
  eq(await pg.evaluate(() => K.draw.$route.name), 'draw', 'tự mở sang trang Thiết kế');
  ok(/Đối chiếu với bản vẽ: khớp/.test(await h.locator('.cot-phai .tb.tot, .tb.tot').first().innerText()), 'tự vẽ ngay sau khi mở trang Thiết kế');
  ok(await pg.evaluate(() => !window.webcc.shapeManager.isEmpty), 'bản vẽ có khung cửa');
  eq(pg.loi, [], 'không lỗi script');
  await pg.close();
});

T('Trang In (/printer): tự động Việt hoá & thay Khung tên CTG WINDOWS & DOOR (Ctgdoors.vn); trang đăng nhập im lặng', async () => {
  const pg = await mo('/printer?contract_id=1', 'printer');
  ok(!(await pg.locator('#mnwd-host button.mo').isVisible().catch(() => false)), 'trang In: không hiện nút mở bảng to, không che thanh công cụ in');
  // Giả lập bảng báo cáo Stimulsoft của WindoorCraft trên trang /printer
  await pg.evaluate(() => {
    const d = document.createElement('div');
    d.id = 'sti-report-mock';
    d.innerHTML = `
      <table>
        <tr>
          <td rowspan="3"><img id="gear-logo" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" style="width:120px;height:60px"></td>
          <td>Address:</td>
          <td rowspan="3">Client signature</td>
        </tr>
        <tr><td>Customer:</td><td>Tel: 0</td><td>Contract: FG202604160006</td></tr>
        <tr><td>Email:</td><td>Date: 2026-04-16 18:35:04</td></tr>
        <tr><td>Note:</td><td>1.Please check the size, color, opening direction, glass configuration, hardware accessories and other information carefully. Once confirmed, any changes or losses caused by incorrect confirmation shall be borne by the confirming party.</td></tr>
      </table>
      <table>
        <tr><td>Win no/Count</td><td>D3/1 Set</td><td>Size</td><td>800*2200</td><td>Profile</td><td>XINGFA HỆ 55</td><td>Color</td><td>闪光砂灰</td></tr>
        <tr><td>Total: 6 Set</td><td>Page 1 of 6</td></tr>
      </table>
    `;
    document.body.appendChild(d);
  });
  await pg.waitForTimeout(250);
  const txt = await pg.locator('#sti-report-mock').innerText();
  const logoSrc = await pg.locator('#gear-logo').getAttribute('src');
  ok(/CTG WINDOWS & DOOR/.test(txt) && /Ctgdoors\.vn/.test(txt), 'tự động thay Address bằng CTG WINDOWS & DOOR và Ctgdoors.vn');
  ok(/Hotline: 0944\.886\.989/.test(txt) && /KHÁCH HÀNG KÝ DUYỆT/.test(txt), 'tự động thay Tel: 0 và Client signature');
  ok(/Ký hiệu \/ SL/.test(txt) && /D3 \/ 1 bộ/.test(txt) && /Xám đá \(Ghi sần\)/.test(txt) && /Tổng cộng: 6 bộ/.test(txt) && /Tờ: 1 \/ 6/.test(txt), 'tự động dịch bảng thông số và màu nhôm tiếng Trung sang tiếng Việt');
  ok(!/1\.Please check the size/.test(txt) && /Quý khách vui lòng kiểm tra kỹ/.test(txt), 'tự động dịch đoạn lưu ý tiếng Anh màu đỏ sang tiếng Việt');
  ok(logoSrc && logoSrc.startsWith('data:image/png;base64,') && logoSrc === await pg.evaluate(() => window.MNWD.LOGO_CTG_DATA), 'tự động thay logo bánh răng bằng logo CTG WINDOWS & DOOR (ảnh PNG chính thức)');
  await pg.close();
  const pg2 = await mo('/login', 'login');
  eq(await pg2.locator('#mnwd-host').count(), 0, 'trang đăng nhập: chưa gắn gì vào trang');
  eq(pg2.loi, [], 'không lỗi script');
  await pg2.close();
});

T('Tự cập nhật: chỉ chạy bản GitHub có chữ ký đúng; mất mạng dùng bản đã tải', async () => {
  const kp = process.env.MNWD_KHOA || '/home/claude/windoor-khoa/khoa-ky-phat-hanh.pem';
  if (!fs.existsSync(kp)) { ok(true, 'không có khoá ký trên máy này — bỏ qua'); return; }
  const crypto = require('crypto');
  const goc = fs.readFileSync(path.resolve(__dirname, '../dist/mn-windoor.js'), 'utf8');
  const ma = (v) => goc.replace(/M\.PHIEN_BAN = '[^']+'/, "M.PHIEN_BAN = '" + v + "'");
  const ky = (s, kh) => crypto.sign('sha256', Buffer.from(s), { key: kh || crypto.createPrivateKey(fs.readFileSync(kp)), dsaEncoding: 'ieee-p1363' }).toString('base64');
  const ghep = (v, chu_ky, noi) => async (r) => {
    const u = r.request().url();
    if (/phat-hanh\.json/.test(u)) return r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ban: v, tep: 'https://raw.githubusercontent.com/thanhmotnha/sxnhom/v' + v + '/dist/mn-windoor.js', chu_ky: chu_ky }) });
    return r.fulfill({ contentType: 'text/plain', headers: { 'Access-Control-Allow-Origin': '*' }, body: noi });
  };
  const xem = (pg) => pg.evaluate(() => [window.MNWD && window.MNWD.PHIEN_BAN, window.__mnwd_nguon && window.__mnwd_nguon.nguon, !!document.querySelector('#mnwd-host')]);
  const man = JSON.parse(fs.readFileSync(path.join(GOI, 'manifest.json'), 'utf8'));
  // 1. bản trên GitHub bị sửa (chữ ký của khoá khác) → không chạy, dùng bản gốc
  const la = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey;
  mang = ghep('9.9.8', ky(ma('9.9.8'), la), ma('9.9.8'));
  let pg = await mo('/draw?drawType=2', 'draw');
  eq(await xem(pg), [man.version, 'goc', true], 'sai chữ ký → bản gốc');
  await pg.close();
  // 2. chữ ký đúng nhưng nội dung bị đổi → không chạy
  mang = ghep('9.9.8', ky(ma('9.9.8')), ma('9.9.8') + '\nwindow.__la = 1;');
  pg = await mo('/draw?drawType=2', 'draw');
  eq((await xem(pg))[1], 'goc', 'nội dung bị chèn → bản gốc');
  eq(await pg.evaluate(() => window.__la), undefined, 'mã chèn không chạy');
  await pg.close();
  // 3. bản mới, chữ ký đúng → chạy bản mới
  mang = ghep('9.9.9', ky(ma('9.9.9')), ma('9.9.9'));
  pg = await mo('/draw?drawType=2', 'draw');
  eq(await xem(pg), ['9.9.9', 'github', true], 'chạy bản mới từ GitHub');
  await pg.close();
  // 4. mất mạng → bản đã tải lần trước
  mang = null;
  pg = await mo('/draw?drawType=2', 'draw');
  eq(await xem(pg), ['9.9.9', 'bo_nho', true], 'mất mạng: dùng bản đã tải');
  eq(pg.loi, [], 'không lỗi script');
  await pg.evaluate(() => localStorage.removeItem('mnwd.ban_tai'));
  await pg.close();
});

T('Nhập nhanh 1 loạt cửa, hiển thị hình SVG ở Danh sách, và vẽ & lưu ngay cả loạt 1 lần', async () => {
  const pg = await mo('/orders', 'orders.list');
  await pg.evaluate(() => localStorage.clear());
  await pg.locator('#mnwd-host button.mo').click();
  await pg.locator('#mnwd-host button[data-the="ds"]').click();
  await pg.locator('#mnwd-host section[data-s="ds"] button:has-text("+ Thêm loạt cửa")').click();
  await pg.locator('#mnwd-host section[data-s="ds"] details:not(.menu-ds) summary').click(); // ô gõ chữ nằm trong mục thu gọn (v0.5.5)
  await pg.locator('#mnwd-host section[data-s="ds"] textarea').fill('900x2200, 1200x2400x2 Phòng ngủ, S2L 1400x1200x3');
  eq(await pg.locator('#mnwd-host section[data-s="ds"] .luoi-the-lo .the-cua-lo svg').count(), 3, 'xem trước 3 hình SVG trong hộp nhập nhanh loạt cửa');
  await pg.locator('#mnwd-host section[data-s="ds"] button:has-text("⚡ Thêm & Vẽ lưu ngay cả loạt")').click();
  await pg.locator('#mnwd-host section[data-s="ds"] .tb.tot').waitFor({ timeout: 15000 });
  eq(await pg.evaluate(() => K.draw.$route.name), 'draw', 'tự mở sang trang Thiết kế khi bấm vẽ loạt từ /orders');
  eq(await pg.locator('#mnwd-host section[data-s="ds"] tbody tr .hinh-ds svg').count(), 3, 'cột Mẫu trong Danh sách hiển thị đủ 3 hình vẽ SVG bộ cửa');
  eq(await pg.locator('#mnwd-host section[data-s="ds"] tbody tr td:first-child b').allInnerTexts(), ['D1', 'D2', 'S1'], 'tự gán ký hiệu D1, D2, S1');
  eq(await pg.locator('#mnwd-host section[data-s="ds"] .tt').allInnerTexts(), ['Đã lưu', 'Đã lưu', 'Đã lưu'], 'cả 3 bộ đã vẽ và lưu xong 1 lần');
  eq(await pg.evaluate(() => K.da_luu.map((x) => [x.ky_hieu, x.so_luong])), [['D1', 1], ['D2', 2], ['S1', 3]], 'lưu đủ 3 bộ vào WindoorCraft');
  // Thêm tiếp 3 cửa nữa ở thẻ Vẽ nhanh → nút phải tự cập nhật thành 6 bộ!
  await pg.locator('#mnwd-host button[data-the="ve"]').click();
  await pg.locator('#mnwd-host section[data-s="ve"] button:has-text("+ Danh sách")').click();
  await pg.locator('#mnwd-host section[data-s="ve"] button:has-text("+ Danh sách")').click();
  await pg.locator('#mnwd-host section[data-s="ve"] button:has-text("+ Danh sách")').click();
  ok(await pg.locator('#mnwd-host .lo-nhanh button:has-text("⚡ Vẽ & lưu ngay cả loạt (6 bộ)")').isVisible(), 'thêm 3 cửa nữa → nút tự cập nhật thành 6 bộ');
  await pg.locator('#mnwd-host .lo-nhanh button:has-text("⚡ Vẽ & lưu ngay cả loạt (6 bộ)")').click();
  await pg.locator('#mnwd-host section[data-s="ds"] .tb.tot:has-text("6 / 6")').waitFor({ timeout: 20000 });
  eq(await pg.evaluate(() => K.da_luu.length), 9, 'bấm Vẽ & lưu ngay cả loạt (6 bộ) vẽ lại đủ cả 6 bộ vào đơn mới');
  await pg.evaluate(() => { window.__bv_kt = null; window.open = (u) => { window.__bv_kt = u; return {}; }; });
  await pg.locator('#mnwd-host section[data-s="ds"] button:has-text("📐 Bản vẽ Khung tên (của tôi)")').click();
  const htmlKt = await pg.evaluate(async () => (await fetch(window.__bv_kt)).text());
  ok(/BẢN VẼ KỸ THUẬT/.test(htmlKt) && /CTG WINDOWS &(?:amp;)? DOOR/.test(htmlKt) && /Ctgdoors\.vn/.test(htmlKt) && (htmlKt.match(/class="trang"/g) || []).length === 6, 'mở ngay Bản vẽ Khung tên đủ 6 trang tiếng Việt CTG WINDOWS & DOOR');
  // Kiểm thử v0.4.0: Phụ kiện Khoá + Giá vốn Nhôm các hệ + ⚡ Tính nhanh 1 giây
  ok(await pg.locator('#mnwd-host section[data-s="ds"] .pk-ds').first().isVisible(), 'hiện tóm tắt Khoá & Bản lề ngay trên từng dòng cửa ở Danh sách');
  await pg.locator('#mnwd-host section[data-s="ds"] button:has-text("⚡ Tính nhanh 1 giây")').click();
  ok(await pg.locator('#mnwd-host section[data-s="ds"] .bang-pk-he').isVisible(), 'hiện Bảng kê Phụ kiện Khoá & Giá vốn Nhôm các hệ');
  await pg.locator('#mnwd-host section[data-s="ds"] .bang-pk-he').evaluate((el) => { el.open = true; }); // > 4 dòng thì bảng kê thu gọn sẵn
  const txtPkHe = await pg.locator('#mnwd-host section[data-s="ds"] .bang-pk-he').innerText();
  ok(/Bộ khoá tay gạt đa điểm/.test(txtPkHe) && /Bản lề 4D/.test(txtPkHe) && /XINGFA-55|Xingfa Hệ 55/i.test(txtPkHe), 'bảng tổng hợp liệt kê đủ Khoá đa điểm, Bản lề 4D và Hệ nhôm Xingfa 55');
  // Kiểm thử Cài đặt → Bảng Giá vốn Nhôm các hệ & Phụ kiện Khoá
  await pg.locator('#mnwd-host button[data-the="cd"]').click();
  const txtCd = await pg.locator('#mnwd-host section[data-s="cd"]').innerText();
  ok(/Bảng Giá vốn & Định mức Nhôm các hệ/.test(txtCd) && /Bảng Giá vốn & Giá bán Phụ kiện Khoá/.test(txtCd) && /Bảng Giá vốn & Giá bán Kính/.test(txtCd), 'Cài đặt hiển thị đầy đủ 3 bảng Giá vốn Nhôm các hệ, Phụ kiện Khoá và Kính');
  const txtKinh = await pg.locator('#mnwd-host section[data-s="cd"] details.cd-kinh').evaluate((el) => { el.open = true; return el.innerText; });
  ok(/Kính đơn/.test(txtKinh) && /Kính hộp cường lực 19mm/.test(txtKinh) && /Nan hoa — cộng thêm/.test(txtKinh), 'bảng giá kính chia nhóm: Kính đơn / Kính hộp / Nan hoa (cộng thêm)');
  const chip = await pg.locator('#mnwd-host .chip-kinh').evaluateAll((ds) => ds.map((x) => x.textContent));
  ok(chip.includes('Hộp cường lực') && chip.includes('Hộp nan hoa'), 'nút chọn nhanh có Hộp cường lực, Hộp nan hoa');
  eq(pg.loi, [], 'không lỗi script');
  await pg.close();
});

T('Link báo giá Online: chỉ gửi lên máy chủ xưởng (kèm khoá xưởng), không đưa báo giá của khách ra dịch vụ ngoài', async () => {
  ok(!/bytebin/i.test(fs.readFileSync(path.join(GOI, 'goc.js'), 'utf8')), 'gói tiện ích không còn đường đăng báo giá lên bytebin');
  const pg = await mo('/draw?drawType=2', 'draw');
  const ra_ngoai = [], den_xuong = [];
  let xuong_chay = true;
  const CORS = { 'Access-Control-Allow-Origin': 'https://ln.windoorcraft.com', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Khoa' };
  await pg.route('**/*', (r) => {
    const rq = r.request(), u = new URL(rq.url());
    if (u.hostname === 'ln.windoorcraft.com' || u.hostname === 'raw.githubusercontent.com') return r.fallback();
    if (u.hostname === 'xuong.test') {
      if (rq.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
      den_xuong.push([u.pathname, rq.headers()['x-khoa'] || '']);
      return xuong_chay
        ? r.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ ok: true, url: 'https://xuong.test/bg/BG261216-abc123' }) })
        : r.fulfill({ status: 404, contentType: 'text/html', headers: CORS, body: '<h1>404 Not Found</h1>' });
    }
    ra_ngoai.push(u.hostname); return r.abort();
  });
  await pg.evaluate(() => { const cd = JSON.parse(localStorage.getItem('mnwd.caidat') || '{}'); cd.san_xuat = Object.assign({}, cd.san_xuat, { may_chu: 'https://xuong.test', khoa_may: 'k-xuong-123' }); localStorage.setItem('mnwd.caidat', JSON.stringify(cd)); });
  await pg.reload(); await pg.waitForTimeout(2200);
  const h = pg.locator('#mnwd-host');
  await h.locator('button.mo').click();
  await h.getByRole('button', { name: '+ Danh sách', exact: true }).first().click();
  await h.locator('button[data-the="ds"]').click();
  const nut = h.locator('section[data-s="ds"] button:has-text("📋 Copy Zalo + Link Online")').first();
  await nut.click();
  await h.locator('section[data-s="ds"] .tb.tot:has-text("Link gửi khách")').waitFor({ timeout: 10000 });
  ok(/https:\/\/xuong\.test\/bg\/BG261216-abc123/.test(await h.locator('section[data-s="ds"] .tb.tot').innerText()), 'link gửi khách là link máy chủ xưởng');
  eq(den_xuong, [['/api/bao-gia', 'k-xuong-123']], 'gửi lên máy chủ xưởng, kèm khoá xưởng (không bị giới hạn số link)');
  // máy chủ xưởng chưa chạy → báo rõ lý do, vẫn copy được chữ, không gửi đi đâu khác
  xuong_chay = false;
  await nut.click();
  await h.locator('section[data-s="ds"] .tb:has-text("Chưa có Link Online")').waitFor({ timeout: 10000 });
  ok(/Chưa có Link Online: máy chủ xưởng chưa chạy/.test(await h.locator('section[data-s="ds"] .tb:has-text("Chưa có Link Online")').innerText()), 'báo ngắn gọn lý do: máy chủ xưởng chưa chạy');
  eq(ra_ngoai, [], 'không gửi gì ra máy chủ ngoài');
  eq(pg.loi, [], 'không lỗi script');
  await pg.close();
});


T('Trang vẽ riêng: mở từ bảng, chạy không cần WindoorCraft, dùng chung danh sách & công thức hai chiều, tải file, mở báo giá', async () => {
  let sw = cx.serviceWorkers()[0]; if (!sw) sw = await cx.waitForEvent('serviceworker');
  let pg = await mo('/draw?drawType=2', 'draw');
  await pg.evaluate(() => localStorage.clear()); await pg.close();
  await sw.evaluate(() => new Promise((r) => chrome.storage.local.clear(r))); // bắt đầu sạch: trang và kho chung đều trống
  pg = await mo('/draw?drawType=2', 'draw');
  const h = pg.locator('#mnwd-host');
  ok(await pg.evaluate(() => document.documentElement.getAttribute('data-mnwd-cau') === '2' && document.documentElement.getAttribute('data-mnwd-kho') === '1'), 'cầu nối bản mới đã chép xong dữ liệu');
  await pg.evaluate(() => window.dispatchEvent(new CustomEvent('mnwd-bat-tat')));
  await h.locator('input[placeholder="D1"]').fill('D1');
  await h.getByRole('button', { name: '+ Danh sách', exact: true }).click();
  await pg.evaluate(() => MNWD.ui.hocCongThuc(MNWD.ui.ds));
  eq(await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('mnwd.congthuc')).ds).length), 1, 'học 1 kiểu trên WindoorCraft');
  ok(await h.locator('.dau button.nut-rieng').isVisible(), 'đầu bảng có nút Trang riêng');
  await cx.route('https://raw.githubusercontent.com/**', (r) => r.abort()); // mất mạng: trang riêng chạy bản của tiện ích
  const [tab] = await Promise.all([cx.waitForEvent('page'), h.locator('.dau button.nut-rieng').click()]);
  tab.loi = []; tab.on('pageerror', (e) => tab.loi.push(e.message));
  await tab.waitForLoadState();
  const sanSang = async (t) => { for (let i = 0; i < 100; i++) { const f = t.frames().find((x) => /khung\.html$/.test(x.url())); if (f && await f.evaluate(() => !!(window.MNWD && window.MNWD.ui && window.MNWD.ui.host)).catch(() => false)) return f; await t.waitForTimeout(100); } return null; };
  await sanSang(tab);
  ok(/^chrome-extension:\/\/[a-z]+\/ve\.html$/.test(tab.url()), 'mở Trang vẽ riêng ở tab mới (trang của tiện ích)', tab.url());
  const fr = tab.frames().find((f) => /khung\.html$/.test(f.url()));
  ok(!!fr, 'mã chạy trong khung cách ly');
  fr.loi = [];
  const hr = fr.locator('#mnwd-host');
  ok(/Trang vẽ riêng — không cần WindoorCraft · 1 kiểu cửa đã học/.test(await hr.locator('.chan').innerText()), 'thấy công thức học trên WindoorCraft');
  eq(await fr.evaluate(() => [window.__mnwd_nguon && window.__mnwd_nguon.nguon, MNWD.ui.ds.map((d) => d.cau_hinh.ky_hieu)]), ['goc', ['D1']], 'chạy bản của tiện ích, có dòng D1');
  await hr.locator('.the button[data-the="ds"]').click(); await tab.waitForTimeout(200);
  ok(/Có số cắt/.test(await hr.locator('section[data-s="ds"]').innerText()), 'dòng "giữ hệ đang chọn" vẫn tra được công thức (hệ chọn gần nhất)');
  // thêm dòng ở trang riêng → WindoorCraft thấy ngay
  await hr.locator('.the button[data-the="ve"]').click();
  await hr.locator('input[placeholder="D1"]').fill('D2');
  await hr.getByRole('button', { name: '+ Danh sách', exact: true }).click();
  await pg.waitForTimeout(1000);
  eq(await pg.evaluate(() => MNWD.ui.ds.map((d) => d.cau_hinh.ky_hieu)), ['D1', 'D2'], 'WindoorCraft nhận dòng thêm ở trang riêng');
  // xoá ở WindoorCraft → trang riêng nhận
  await pg.evaluate(() => { const u = MNWD.ui; u.ds = u.ds.slice(0, 1); u.luuDs(); });
  await tab.waitForTimeout(1000);
  eq(await fr.evaluate(() => MNWD.ui.ds.map((d) => d.cau_hinh.ky_hieu)), ['D1'], 'trang riêng nhận thay đổi từ WindoorCraft');
  // file cắt + báo giá chạy được trong khung cách ly
  await hr.locator('.the button[data-the="ds"]').click(); await tab.waitForTimeout(200);
  const [tai] = await Promise.all([tab.waitForEvent('download', { timeout: 10000 }), hr.getByRole('button', { name: 'File cắt Excel', exact: true }).click()]);
  ok(/^cat-nhom-.*\.xlsx$/.test(tai.suggestedFilename()), 'tải file cắt từ trang riêng', tai.suggestedFilename());
  const [bg] = await Promise.all([cx.waitForEvent('page', { timeout: 10000 }), hr.getByRole('button', { name: 'Báo giá', exact: true }).click()]);
  await bg.waitForLoadState();
  ok(/BÁO GIÁ|Báo giá/.test(await bg.content()), 'mở được trang báo giá');
  await bg.close();
  // tải lại WindoorCraft: không đè mất dữ liệu
  await pg.reload(); await pg.waitForTimeout(2600);
  eq(await pg.evaluate(() => [MNWD.ui.ds.map((d) => d.cau_hinh.ky_hieu), Object.keys(JSON.parse(localStorage.getItem('mnwd.congthuc')).ds).length]), [['D1'], 1], 'tải lại WindoorCraft vẫn khớp');
  await tab.reload();
  const fr2 = await sanSang(tab);
  eq(await fr2.evaluate(() => MNWD.ui.ds.map((d) => d.cau_hinh.ky_hieu)), ['D1'], 'tải lại trang riêng vẫn khớp');
  eq(pg.loi, [], 'WindoorCraft không lỗi script');
  eq(tab.loi, [], 'trang riêng không lỗi script');
  await tab.close();
  await cx.unroute('https://raw.githubusercontent.com/**');
  await pg.evaluate(() => localStorage.clear());
  await pg.close();
});

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mnwd-ext-'));
  cx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, viewport: { width: 1700, height: 950 }, args: ['--disable-extensions-except=' + GOI, '--load-extension=' + GOI] });
  try { await chay('gói tiện ích'); } finally { await cx.close(); fs.rmSync(dir, { recursive: true, force: true }); }
})();
