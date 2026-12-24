/* Nối với hub công ty: hub gửi danh sách cửa bằng khoá riêng → người vẽ làm trên trang Vẽ → hub lấy về. Hệ nhôm THỬ (số tự đặt). */
const path = require('path'), fs = require('fs'), os = require('os');
const tm = fs.mkdtempSync(path.join(os.tmpdir(), 'mnhub-'));
process.env.DU_LIEU = tm; process.env.KHOA = 'khoa-thu-123'; process.env.KHOA_XEM = 'xem-456'; process.env.KHOA_HUB = 'hub-789-khoa-thu-du-dai-de-dung-duoc';
const { may_chu } = require('../server/may-chu.js');
const { T, eq, ok, chay } = require('./khung-thu.js');
let goc = '';

const g = (ma, ten, goc) => ({ ma: ma, ten: ten, goc: goc || '90-90' });
const HE = { id: 'thu-di', ten: 'Hệ thử · cửa đi', kieu: 'cua_di_quay', mau: ['D1Q', 'D2Q', 'D2QT'],
  ma: { khung: g('TK-1', 'Khung', '45-45'), canh_ngoai: g('TC-1', 'Cánh ngoài', '45-45'), canh_trong: g('TC-2', 'Cánh trong', '45-45'), nep: g('TN-1', 'Nẹp'),
    op_chan: g('TO-1', 'Ốp chân'), do_dong: g('TD-1', 'Đố động'), do_khung: g('TD-2', 'Đố khung'), nep_vach: g('TN-2', 'Nẹp vách') },
  so: { s_khung: 40, nua_do: 12, khe: 4, nep_ngang: 130, nep_dung: 170, op_chan: 60, do_dong: 30, do_khung: 70, nep_vach_ngang: 90, nep_vach_dung: 100, kinh_canh: 140, kinh_vach_rong: 100, kinh_vach_cao: 70, k: 6 } };
const MA = 'cmabc123def456', CUA = [
  { id: 'kl1', ky_hieu: 'D1', vi_tri: 'Tầng 1, phòng khách', rong: 1400, cao: 2200, so_luong: 1, ghi_chu: 'Cửa đi 2 cánh' },
  { id: 'kl2', ky_hieu: 'D2', vi_tri: 'Tầng 2', rong: 900, cao: 2200, so_luong: 3, ghi_chu: '' }];
const GUI = (them) => Object.assign({ ma: MA, cong_trinh: 'NHATHU, nhà phố', khach: 'Chị Lan', tra: 'https://hub.example/cong-trinh/x', cua: CUA }, them || {});
const D1 = { ky_hieu: 'D1', ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200, so_luong: 1, kinh: 'Cường lực 8mm', vi_tri: 'Tầng 1, phòng khách', tu: 'kl1' };
const D2 = { ky_hieu: 'D2', ma_mau: 'D1Q', he: 'thu-di', rong: 900, cao: 2200, so_luong: 3, mo: 'trong', vi_tri: 'Tầng 2', tu: 'kl2' };

function Ai() { this.ck = ''; }
Ai.prototype.goi = async function (p, than) {
  const o = { headers: { cookie: this.ck }, redirect: 'manual' };
  if (than !== undefined) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.headers['X-MN'] = '1'; o.body = JSON.stringify(than); }
  const r = await fetch(goc + p, o);
  const sc = r.headers.get('set-cookie'); if (sc) this.ck = sc.split(';')[0];
  return { st: r.status, j: await r.json().catch(() => null) };
};
const hub = async (p, than, khoa) => {
  const o = { headers: { 'X-Khoa-Hub': khoa === undefined ? process.env.KHOA_HUB : khoa } };
  if (than !== undefined) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(than); }
  const r = await fetch(goc + p, o); return { st: r.status, j: await r.json().catch(() => null) };
};
const chu = new Ai(), kd = new Ai(), cat = new Ai();

T('Khởi động, tạo người, nạp hệ thử', async () => {
  await new Promise((r) => may_chu.listen(0, '127.0.0.1', r)); goc = 'http://127.0.0.1:' + may_chu.address().port;
  eq((await chu.goi('/api/cai-dat-dau', { khoa: 'khoa-thu-123', ten: 'Chủ', sdt: '0912345678', pin: '246810' })).st, 200);
  await chu.goi('/api/w/nguoi', { ten: 'Kinh doanh', sdt: '0900000004', vai: ['kinh_doanh'], pin: '1357' });
  await chu.goi('/api/w/nguoi', { ten: 'Tổ cắt', sdt: '0900000001', vai: ['to_cat'], pin: '1357' });
  await kd.goi('/api/dang-nhap', { sdt: '0900000004', pin: '1357' }); await cat.goi('/api/dang-nhap', { sdt: '0900000001', pin: '1357' });
  eq((await chu.goi('/api/w/ve/he', { he: HE })).st, 200);
});

T('Khoá hub là khoá riêng: khoá máy cắt không vào được, khoá hub không mở được đơn hàng', async () => {
  eq((await hub('/api/hub/ve', GUI(), 'sai')).st, 401);
  eq((await hub('/api/hub/ve', GUI(), 'khoa-thu-123')).st, 401, 'khoá xưởng không dùng thay được');
  eq((await hub('/api/hub/ve', GUI(), '')).st, 401);
  eq((await fetch(goc + '/api/hub/ve/' + MA + '?k=' + process.env.KHOA_HUB)).status, 401, 'không nhận khoá trên đường dẫn');
  eq((await fetch(goc + '/api/don', { headers: { 'X-Khoa': process.env.KHOA_HUB } })).status, 401);
  eq((await hub('/api/don')).st, 401);
});

T('Hub mở bản vẽ: giữ đúng danh sách cửa, dữ liệu lạ bị bỏ', async () => {
  eq((await hub('/api/hub/ve', GUI({ ma: '../x' }))).st, 400);
  eq((await hub('/api/hub/ve', GUI({ cua: 'x' }))).st, 400);
  eq((await hub('/api/hub/ve/' + MA)).st, 404);
  let r = await hub('/api/hub/ve', GUI({ tra: 'javascript:alert(1)', cua: CUA.concat({ id: 'kl3', ky_hieu: '<b>V1</b>', rong: 'x', cao: -5, so_luong: 0, la: 1 }) }));
  eq([r.st, r.j.moi], [200, true]);
  r = await kd.goi('/api/w/hub/' + MA);
  eq([r.st, r.j.cong_trinh, r.j.khach, r.j.tra, r.j.cua.length, r.j.bo, r.j.ban, r.j.sua], [200, 'NHATHU, nhà phố', 'Chị Lan', '', 3, [], 0, 0]);
  eq(r.j.cua[2], { id: 'kl3', ky_hieu: '<b>V1</b>', vi_tri: '', so_luong: 1, ghi_chu: '' }, 'thiếu kích thước thì để trống cho người điền');
  eq((await cat.goi('/api/w/hub/' + MA)).st, 403, 'tổ cắt không vẽ');
  eq((await new Ai().goi('/api/w/hub/' + MA)).st, 401);
  eq((await kd.goi('/api/w/hub/khongcobanve0')).st, 404);
  r = await hub('/api/hub/ve/' + MA); eq([r.st, r.j.ban, r.j.bo], [200, 0, []], 'chưa gửi thì chưa có gì');
});

T('Cất bản đang vẽ trên máy chủ; hai người sửa cùng lúc thì người sau phải tải lại', async () => {
  let r = await kd.goi('/api/w/hub/' + MA + '/luu', { bo: [D1], sua: 0, the: 'may-a' });
  eq([r.st, r.j.sua], [200, 1]);
  r = await chu.goi('/api/w/hub/' + MA + '/luu', { bo: [], sua: 0, the: 'may-b' });
  eq(r.st, 409); ok(/vừa sửa/.test(r.j.loi), r.j.loi);
  r = await kd.goi('/api/w/hub/' + MA + '/luu', { bo: [D1], sua: 0, the: 'may-a' });
  eq([r.st, r.j.sua], [200, 2], 'cùng một máy gửi lại vì rớt mạng thì vẫn nhận');
  r = await chu.goi('/api/w/hub/' + MA);
  eq([r.j.bo.length, r.j.bo[0].tu, r.j.bo[0].rong, r.j.sua], [1, 'kl1', 1400, 2]);
  r = await kd.goi('/api/w/hub/' + MA + '/luu', { bo: [Object.assign({ boc_tach: { nhom: [1] }, xem: ['Xem lại cao', 5] }, D1, { tu: 'la' })], sua: 2, the: 'may-a' });
  const b = (await kd.goi('/api/w/hub/' + MA)).j.bo[0];
  eq([b.tu, b.boc_tach, b.xem], [undefined, undefined, ['Xem lại cao', '5']], 'nguồn lạ và bóc tách từ trình duyệt đều bỏ');
});

T('Gửi về hub: máy chủ tự tính lại; hub chỉ nhận hình và kích thước, không có bảng cắt, mã thanh, giá', async () => {
  let r = await kd.goi('/api/w/hub/' + MA + '/gui', { bo: [D1, Object.assign({}, D2, { rong: 100 })], sua: 3, the: 'may-a' });
  eq(r.st, 400); ok(/D2/.test(r.j.loi), 'nói rõ bộ sai', r.j.loi);
  eq((await hub('/api/hub/ve/' + MA)).j.ban, 0, 'gửi hỏng thì hub không thấy gì');
  r = await kd.goi('/api/w/hub/' + MA + '/gui', { bo: [D1, D2], sua: 3, the: 'may-a' });
  eq([r.st, r.j.ban], [200, 1]);
  r = await hub('/api/hub/ve/' + MA);
  eq([r.j.ban, r.j.nguoi, r.j.bo.length], [1, 'Kinh doanh', 2]);
  ok(/^<svg/.test(r.j.bo[0].svg));
  const gon = r.j.bo.map((b) => Object.assign({}, b, { svg: undefined }));
  eq(JSON.parse(JSON.stringify(gon)), [
    { tu: 'kl1', loai: 'cua_di', ky_hieu: 'D1', vi_tri: 'Tầng 1, phòng khách', so_luong: 1, mo_ta: gon[0].mo_ta, he: 'Hệ thử · cửa đi', kinh: 'Cường lực 8mm', mau: '', rong: 1400, cao: 2200 },
    { tu: 'kl2', loai: 'cua_di', ky_hieu: 'D2', vi_tri: 'Tầng 2', so_luong: 3, mo_ta: gon[1].mo_ta, he: 'Hệ thử · cửa đi', kinh: '', mau: '', rong: 900, cao: 2200 }]);
  ok(/2 cánh/.test(gon[0].mo_ta) && /mở trong/.test(gon[1].mo_ta), 'mô tả đủ để biết loại cửa', gon.map((x) => x.mo_ta));
  ok(!/TC-1|TK-1|"gia"|boc_tach|kg/.test(JSON.stringify(gon)), 'không lọt mã thanh, giá');
  eq((await chu.goi('/api/w/don')).j.don.length, 0, 'gửi về hub không tạo đơn sản xuất');
});

T('Hub gửi thêm cửa: thêm vào danh sách, không đụng cửa đã vẽ', async () => {
  let r = await hub('/api/hub/ve', GUI({ cua: CUA.concat({ id: 'kl9', ky_hieu: 'D9', rong: 800, cao: 2100, so_luong: 1 }) }));
  eq([r.st, r.j.moi], [200, false]);
  r = await kd.goi('/api/w/hub/' + MA);
  eq([r.j.cua.map((c) => c.id), r.j.bo.length, r.j.ban], [['kl1', 'kl2', 'kl3', 'kl9'], 2, 1]);
});

T('Không đặt khoá hub thì phần nối tắt hẳn', async () => {
  const { spawnSync } = require('child_process');
  const ma = 'process.env.DU_LIEU=' + JSON.stringify(fs.mkdtempSync(path.join(os.tmpdir(), 'mnhub0-'))) + ';const{may_chu}=require(' + JSON.stringify(path.join(__dirname, '../server/may-chu.js')) + ');may_chu.listen(0,"127.0.0.1",async()=>{const u="http://127.0.0.1:"+may_chu.address().port;const r=[];for(const k of["","undefined","khoa"])r.push((await fetch(u+"/api/hub/ve/' + MA + '",{headers:{"X-Khoa-Hub":k}})).status);console.log(JSON.stringify(r));process.exit(0)})';
  const env = Object.assign({}, process.env); delete env.KHOA_HUB;
  eq(spawnSync(process.execPath, ['-e', ma], { env: env, encoding: 'utf8' }).stdout.trim(), '[401,401,401]');
});

let pw = null; try { pw = require('playwright'); } catch (x) { /* máy không có trình duyệt thử */ }
if (pw) T('Trang Vẽ: cửa hub điền sẵn, đổi mẫu không mất số, vẽ xong sang cửa kế, gửi về hub, người khác mở thấy đủ', async () => {
  const M2 = 'cmabc999def999', tr = await pw.chromium.launch(), loi = [];
  await hub('/api/hub/ve', GUI({ ma: M2, cua: [CUA[0], CUA[1], { id: 'kl5', ky_hieu: 'D2', vi_tri: 'Tầng 3', rong: 850, cao: 2150, so_luong: 2, ghi_chu: '' }] }));
  try {
    const mo = async (ai, rong) => {
      const tt = await tr.newContext({ viewport: { width: rong, height: 844 } });
      if (ai) await tt.addCookies([{ name: 'mn_phien', value: ai.ck.split('=')[1], domain: '127.0.0.1', path: '/' }]);
      const t = await tt.newPage(); t.setDefaultTimeout(8000); t.on('pageerror', (e) => loi.push(e.message)); return t;
    };
    const o = (t) => t.evaluate(() => ['mau', 'rong', 'cao', 'so_luong', 'ky_hieu', 'vi_tri'].map((k) => document.querySelector('[name=' + k + ']').value));
    const luu = async () => { for (let i = 0; i < 40; i++) { const j = (await kd.goi('/api/w/hub/' + M2)).j; if (j.bo.length === luu.can) return j; await new Promise((r) => setTimeout(r, 50)); } return (await kd.goi('/api/w/hub/' + M2)).j; };
    const t = await mo(null, 390); // chưa đăng nhập: đăng nhập xong vẫn về đúng bản vẽ
    await t.goto(goc + '/ve?hub=' + M2); await t.fill('input[type=tel]', '0900000004'); await t.fill('input[type=password]', '1357'); await t.click('button[type=submit]');
    await t.waitForSelector('.ve-hub li');
    ok(/NHATHU, nhà phố/.test(await t.textContent('h1')) && /Còn 3\/3 cửa/.test(await t.textContent('.ve-hub')), 'tên công trình, đếm cửa');
    eq((await o(t)).slice(1), ['1400', '2200', '1', 'D1', 'Tầng 1, phòng khách'], 'cửa đầu điền sẵn');
    await t.selectOption('[name=mau]', 'D2Q');
    eq(await o(t), ['D2Q', '1400', '2200', '1', 'D1', 'Tầng 1, phòng khách'], 'chọn mẫu không làm mất số của hub');
    await t.click('text=Thêm D1'); await t.waitForFunction(() => /Còn 2/.test(document.querySelector('.ve-hub').textContent));
    eq((await o(t)).slice(1), ['900', '2200', '3', 'D2', 'Tầng 2'], 'tự sang cửa kế');
    await t.selectOption('[name=mau]', 'D1Q'); await t.click('text=Thêm D2'); await t.waitForFunction(() => /Còn 1/.test(document.querySelector('.ve-hub').textContent));
    eq(await o(t), ['D1Q', '850', '2150', '2', 'D2', 'Tầng 3'], 'D2 tầng 3 chép mẫu của D2 tầng 2, giữ số của mình');
    luu.can = 2; eq((await luu()).bo.map((b) => b.tu), ['kl1', 'kl2'], 'đã cất trên máy chủ');
    eq(await t.evaluate(() => localStorage.getItem('mn_ve_nhap')), null, 'không lẫn vào bản vẽ riêng của máy');
    eq(await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'vừa màn hình điện thoại');
    // sửa một bộ thì vẫn nối với đúng cửa của hub
    await t.click('.ve-ds li:has-text("1400×2200") >> text=Sửa'); await t.fill('[name=kinh]', 'Cường lực 10mm'); await t.click('text=Lưu bộ D1');
    await t.waitForFunction(() => !document.querySelector('.ve-ds li.chon'));
    await t.click('[name=ve_hub]'); await t.waitForSelector('.hop'); ok(/D2/.test(await t.textContent('.hop')), 'nhắc cửa chưa vẽ'); await t.click('.hop >> text=Vẫn gửi');
    await t.waitForFunction(() => /Đã gửi về hub lần 1/.test(document.body.textContent));
    eq(await t.getAttribute('a:has-text("Mở hub")', 'href'), 'https://hub.example/cong-trinh/x');
    let j = (await hub('/api/hub/ve/' + M2)).j; eq(j.bo.map((b) => [b.tu, b.kinh]), [['kl1', 'Cường lực 10mm'], ['kl2', '']]);
    // máy khác mở tiếp
    const k = await mo(chu, 1200); await k.goto(goc + '/ve?hub=' + M2); await k.waitForSelector('.ve-hub li');
    eq(await k.$$eval('.the:last-of-type .ve-ds li b, .ve-ds li b', (x) => x.length) > 0, true); ok(/Còn 1\/3/.test(await k.textContent('.ve-hub')));
    await k.click('.ve-hub >> text=Vẽ'); await k.click('text=Thêm D2'); await k.waitForFunction(() => /Đã vẽ đủ 3 cửa/.test(document.querySelector('.ve-hub').textContent));
    await k.click('[name=ve_hub]'); await k.waitForFunction(() => /lần 2/.test(document.body.textContent));
    j = (await hub('/api/hub/ve/' + M2)).j; eq([j.ban, j.nguoi, j.bo.map((b) => b.tu)], [2, 'Chủ', ['kl1', 'kl2', 'kl5']]);
    // máy đầu còn giữ bản cũ thì không đè được
    await t.click('.ve-ds .nguy'); await t.waitForSelector('.bao.loi'); ok(/vừa sửa/.test(await t.textContent('.bao.loi')));
    eq((await kd.goi('/api/w/hub/' + M2)).j.bo.length, 3);
    // vẽ riêng như cũ
    await k.goto(goc + '/ve'); await k.waitForSelector('[name=rong]'); eq([await k.$('.ve-hub'), await k.$('[name=ve_hub]')], [null, null]); ok(/nut xanh to/.test(await k.getAttribute('button:has-text("Gửi xưởng")', 'class')));
    eq(loi, []);
  } finally { await tr.close(); }
});

T('Dừng', async () => { await new Promise((r) => may_chu.close(r)); fs.rmSync(tm, { recursive: true, force: true }); });
chay('Nối với hub');
