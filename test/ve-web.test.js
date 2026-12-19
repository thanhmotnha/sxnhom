/* Trang Vẽ trên phần mềm xưởng: chọn mẫu → hình + bảng cắt theo công thức chung → Gửi xưởng thành đơn. Hệ nhôm THỬ (số tự đặt). */
const path = require('path'), fs = require('fs'), os = require('os');
const tm = fs.mkdtempSync(path.join(os.tmpdir(), 'mnve-'));
process.env.DU_LIEU = tm; process.env.KHOA = 'khoa-thu-123'; process.env.KHOA_XEM = 'xem-456';
const { may_chu } = require('../server/may-chu.js');
const { T, eq, ok, chay } = require('./khung-thu.js');
let goc = '';

const g = (ma, ten, goc) => ({ ma: ma, ten: ten, goc: goc || '90-90' });
const HE = { id: 'thu-di', ten: 'Hệ thử cửa đi', kieu: 'cua_di_quay', mau: ['D1Q', 'D2Q', 'D2QT'],
  ma: { khung: g('TK-1', 'Khung', '45-45'), canh_ngoai: g('TC-1', 'Cánh ngoài', '45-45'), canh_trong: g('TC-2', 'Cánh trong', '45-45'), nep: g('TN-1', 'Nẹp'),
    op_chan: g('TO-1', 'Ốp chân'), do_dong: g('TD-1', 'Đố động'), do_khung: g('TD-2', 'Đố khung'), nep_vach: g('TN-2', 'Nẹp vách') },
  so: { s_khung: 40, nua_do: 12, khe: 4, nep_ngang: 130, nep_dung: 170, op_chan: 60, do_dong: 30, do_khung: 70, nep_vach_ngang: 90, nep_vach_dung: 100, kinh_canh: 140, kinh_vach_rong: 100, kinh_vach_cao: 70, k: 6 } };

function Ai() { this.ck = ''; }
Ai.prototype.goi = async function (p, than) {
  const o = { headers: { cookie: this.ck }, redirect: 'manual' };
  if (than !== undefined) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.headers['X-MN'] = '1'; o.body = JSON.stringify(than); }
  const r = await fetch(goc + p, o);
  const sc = r.headers.get('set-cookie'); if (sc) this.ck = sc.split(';')[0];
  return { st: r.status, j: await r.json().catch(() => null) };
};
const chu = new Ai(), kd = new Ai(), cat = new Ai();

T('Khởi động, tạo Chủ + người', async () => {
  await new Promise((r) => may_chu.listen(0, '127.0.0.1', r)); goc = 'http://127.0.0.1:' + may_chu.address().port;
  eq((await chu.goi('/api/cai-dat-dau', { khoa: 'khoa-thu-123', ten: 'Chủ', sdt: '0912345678', pin: '246810' })).st, 200);
  await chu.goi('/api/w/nguoi', { ten: 'Kinh doanh', sdt: '0900000004', vai: ['kinh_doanh'], pin: '1357' });
  await chu.goi('/api/w/nguoi', { ten: 'Tổ cắt', sdt: '0900000001', vai: ['to_cat'], pin: '1357' });
  eq((await kd.goi('/api/dang-nhap', { sdt: '0900000004', pin: '1357' })).st, 200);
  eq((await cat.goi('/api/dang-nhap', { sdt: '0900000001', pin: '1357' })).st, 200);
});

T('Chưa có hệ: trang Vẽ báo rõ; Chủ nạp hệ, file hỏng bị từ chối', async () => {
  let r = await kd.goi('/api/w/ve');
  eq([r.st, r.j.he.length, r.j.mau.length], [200, 0, 0]);
  eq((await cat.goi('/api/w/ve')).st, 403, 'tổ cắt không vẽ');
  eq((await kd.goi('/api/w/ve/he', { he: HE })).st, 403, 'chỉ Chủ nạp hệ');
  r = await chu.goi('/api/w/ve/he', { he: Object.assign({}, HE, { so: {} }) });
  eq(r.st, 400); ok(/Thiếu số/.test(r.j.loi), r.j.loi);
  r = await chu.goi('/api/w/ve/he', { he: Object.assign({}, HE, { id: '../x' }) });
  eq(r.st, 400, 'id lạ');
  r = await chu.goi('/api/w/ve/he', { he: HE });
  eq(r.st, 200);
  ok(fs.existsSync(path.join(tm, 'he', 'thu-di.json')), 'lưu trong thư mục dữ liệu máy chủ');
  fs.writeFileSync(path.join(tm, 'he', 'hong.json'), '{hỏng');
  r = await kd.goi('/api/w/ve');
  eq(r.j.he.map((h) => h.id), ['thu-di']);
  eq(r.j.mau.map((m) => m.ma), ['D1Q', 'D2Q', 'D2QT']);
  eq(r.j.he[0].ma, undefined, 'người vẽ không cần thấy mã + số trừ của hệ');
  eq((await chu.goi('/api/w/ve')).j.loi_he.length, 1, 'Chủ thấy file hệ hỏng');
});

T('Tính: hình vẽ + bảng cắt theo công thức; báo lỗi rõ', async () => {
  let r = await kd.goi('/api/w/ve/tinh', { bo: { ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200, so_luong: 1 } });
  eq(r.st, 200); eq(r.j.loi, []);
  ok(/^<svg/.test(r.j.svg));
  ok(r.j.bang.thanh.some((t) => t.ma === 'TC-1' && t.dai === 658 && t.sl === 4), 'cánh ngang 658 × 4');
  r = await kd.goi('/api/w/ve/tinh', { bo: { ma_mau: 'D2Q', he: 'thu-di', rong: 100, cao: 2200 } });
  ok(r.j.loi.length > 0, 'quá nhỏ');
});

T('Gửi xưởng: máy chủ tự tính lại, thành đơn sản xuất', async () => {
  const bo = [{ ky_hieu: 'D1', ma_mau: 'D2QT', he: 'thu-di', rong: 1400, cao: 2700, cao_tren: 500, so_luong: 2, kinh: 'Cường lực 8mm', vi_tri: 'Tầng 1' },
    { ky_hieu: 'D2', ma_mau: 'D1Q', he: 'thu-di', rong: 900, cao: 2200, mo: 'trong', boc_tach: { nhom: [{ ma: 'GIA', dai: 1, sl: 1 }] } }];
  let r = await kd.goi('/api/w/ve/gui', { don: 'Nhà chị Lan', khach: 'Chị Lan', cong_trinh: 'Hà Đông', bo: bo });
  eq(r.st, 200); ok(/^C\d{6}-\d+$/.test(r.j.ma), r.j);
  const d = (await chu.goi('/api/w/don/' + r.j.ma)).j;
  eq([d.ten, d.khach, d.bo.length, d.bo[0].so_luong, d.bo[0].rong, d.bo[0].he_nhom], ['Nhà chị Lan', 'Chị Lan', 2, 2, 1400, 'Hệ thử cửa đi']);
  ok(/^<svg/.test(d.bo[0].svg), 'bản vẽ đi theo đơn');
  const t = JSON.parse(fs.readFileSync(path.join(tm, 'don', r.j.ma + '.json'), 'utf8'));
  ok(!t.bo[1].boc_tach.nhom.some((x) => x.ma === 'GIA'), 'không tin bóc tách gửi từ trình duyệt');
  ok(t.bo[1].boc_tach.nhom.some((x) => x.ma === 'TC-2'), 'cửa mở trong dùng cánh trong');
  eq(t.nguon, 'Vẽ riêng');
  r = await kd.goi('/api/w/ve/gui', { don: 'X', bo: [{ ky_hieu: 'Z', ma_mau: 'D2Q', he: 'thu-di', rong: 100, cao: 2200 }] });
  eq(r.st, 400); ok(/Z/.test(r.j.loi), 'báo bộ nào sai');
  eq((await kd.goi('/api/w/ve/gui', { don: 'X', bo: [] })).st, 400);
  eq((await cat.goi('/api/w/ve/gui', { don: 'X', bo: bo })).st, 403);
});

T('Lan can: có sẵn kiểu mặc định, tính và gửi xưởng chung đơn với cửa', async () => {
  let r = await kd.goi('/api/w/ve');
  eq(r.j.lan_can.map((x) => x.lap), ['kep_ong', 'tru_lung', 'u_nhom', 'cat_hinh']);
  ok(!/TAY-VIN/.test(JSON.stringify(r.j.lan_can)), 'không gửi mã thanh xuống trang');
  const lc = { loai: 'lan_can', he: 'lan-can-kep-ong', dai: 3200, chenh: 1650, cao: 900, kinh: 'Cường lực 12mm', ky_hieu: 'LC1' };
  r = await kd.goi('/api/w/ve/tinh', { bo: lc });
  eq([r.j.loi, r.j.bang.kinh[0].rong, r.j.bang.kinh[0].cao, r.j.bang.kinh[0].sl], [[], 996, 771, 3]);
  ok((await kd.goi('/api/w/ve/tinh', { bo: { loai: 'lan_can', he: 'khong-co', dai: 3000 } })).j.loi.length, 'kiểu lạ báo lỗi');
  r = await kd.goi('/api/w/ve/gui', { don: 'Nhà cầu thang', bo: [lc, { loai: 'lan_can', he: 'lan-can-cat-kinh', dai: 2000, ky_hieu: 'LC2' }, { ky_hieu: 'D1', ma_mau: 'D1Q', he: 'thu-di', rong: 900, cao: 2200 }] });
  eq(r.st, 200, r.j && r.j.loi);
  const d = (await chu.goi('/api/w/don/' + r.j.ma)).j;
  eq(d.bo.map((b) => [b.ky_hieu, b.rong, b.cao]), [['LC1', 3200, 900], ['LC2', 2000, 900], ['D1', 900, 2200]]);
  eq(d.bo[0].he_nhom, 'Lan can kính kẹp ống inox');
  ok(/^<svg/.test(d.bo[0].svg) && /^Bình hành/.test(d.kinh[0].hinh), 'hình + lỗ khoan đi theo đơn');
  for (const duoi of ['.xlsx', '.csv', '-kinh.xlsx', '-pk.xlsx']) { const f = await fetch(goc + '/tai/' + r.j.ma + duoi, { headers: { cookie: chu.ck } }); eq(f.status, 200, duoi); ok((await f.arrayBuffer()).byteLength > 100, duoi); }
  // nạp hệ lan can riêng của xưởng: cùng id thì thay
  eq((await chu.goi('/api/w/ve/he', { he: { id: 'lan-can-u-nhom', ten: 'U xưởng', kieu: 'lan_can', lap: 'u_nhom', so: { tam_max: 1000 }, ma: { u: { ma: 'U-X' } } } })).st, 200);
  r = await kd.goi('/api/w/ve');
  eq([r.j.lan_can.filter((x) => x.id === 'lan-can-u-nhom')[0].ten, r.j.he.length], ['U xưởng', 1]);
  eq((await chu.goi('/api/w/ve/he', { he: { id: 'x', ten: 'X', kieu: 'lan_can', lap: 'sai' } })).st, 400);
});

T('Kiểu cửa có kích thước riêng: gửi xưởng giữ đúng b1, đố cánh', async () => {
  const HE2 = JSON.parse(JSON.stringify(HE)); Object.assign(HE2, { id: 'thu-di2', ten: 'Hệ thử cửa đi 2', mau: ['D1Q', 'D2Q', 'D2QV'], it_mau: ['D2QV'] });
  Object.assign(HE2.ma, { do_canh: g('TD-3', 'Đố cánh'), noi_khung: g('TX-1', 'Nối khung'), khung_ben: g('VK-1', 'Khung vách', '45-45') });
  Object.assign(HE2.so, { nep_vach_do: 20, kinh_vach_do: 22, do_gap_do: 5, long_canh: 60, nua_do_canh: 10, noi_khung: 3, ben_nep_ngang: 60, ben_nep_dung: 90, ben_kinh: 50 });
  eq((await chu.goi('/api/w/ve/he', { he: HE2 })).st, 200);
  const r = await kd.goi('/api/w/ve/gui', { don: 'Cửa kèm vách', bo: [{ ky_hieu: 'V1', ma_mau: 'D2QV', he: 'thu-di2', rong: 3000, cao: 2200, b1: 1400 }, { ky_hieu: 'V2', ma_mau: 'D2Q', he: 'thu-di2', rong: 1400, cao: 2200, cao_do: 900 }] });
  eq(r.st, 200, JSON.stringify(r.j));
  const d = (await chu.goi('/api/w/don/' + r.j.ma)).j, s = JSON.stringify(d);
  ok(/rộng phần cửa 1400/.test(s) && /đố cánh cao 900/.test(s), 'mô tả bộ có kích thước riêng');
  ok(/TX-1/.test(s) && /TD-3/.test(s), 'có thanh nối khung + đố cánh');
});

T('Hệ đã học theo bảng: nạp, tính, gửi xưởng kèm phụ kiện; xếp theo thu_tu', async () => {
  const HE3 = { id: 'a-da-hoc', ten: 'Hệ thử đã học', kieu: 'cong_thuc', thu_tu: 60, mau: ['D1Q', 'DX6'], ma: { 'A-1': { ten: 'Ray thử', kg_m: 3 }, 'A-2': { ten: 'Cánh thử', kg_m: 1 } },
    ct: { D1Q: { so_tren: 0, nhom: [['A-2', 'sash', '45/45', 2, [1, 0, 0, -80]]], kinh: [], pk: [] }, D1QT: { so_tren: 1, nhom: [['A-2', 'sash', '45/45', 2, [0, 1, -1, -12]]], kinh: [], pk: [] },
      DX6: { so_tren: 0, nhom: [['A-1', 'upTrack', '90/90', 1, [1, 0, 0, 0]], ['A-2', 'sash', '45/45', 12, [1 / 6, 0, 0, -20]]], kinh: [['canh', 6, [1 / 6, 0, 0, -140], [0, 1, 0, -220]]], pk: [['BL', 'Bản lề thử', 18]] } } };
  eq((await chu.goi('/api/w/ve/he', { he: Object.assign({}, HE3, { ct: {} }) })).st, 400, 'thiếu bảng công thức');
  eq((await chu.goi('/api/w/ve/he', { he: HE3 })).st, 200);
  const ds = (await kd.goi('/api/w/ve')).j; eq(ds.he.map((h) => h.id), ['thu-di', 'thu-di2', 'a-da-hoc'], 'thu_tu lớn đứng sau');
  ok(!/A-1/.test(JSON.stringify(ds.he)), 'không lộ mã + số trừ');
  const r = await kd.goi('/api/w/ve/gui', { don: 'Xếp trượt', bo: [{ ky_hieu: 'X1', ma_mau: 'DX6', he: 'a-da-hoc', rong: 4800, cao: 2400, so_luong: 2 }] });
  eq(r.st, 200, JSON.stringify(r.j));
  const d = (await chu.goi('/api/w/don/' + r.j.ma)).j;
  ok(d.pk.some((p) => p.ma === 'BL' && p.sl === 36), 'phụ kiện theo số bộ'); ok(/780/.test(JSON.stringify(d)), 'cánh ngang 4800/6 − 20');
});

T('Đường /ve mở trang web', async () => {
  const r = await fetch(goc + '/ve');
  eq(r.status, 200); ok(/app\.js\?v=/.test(await r.text()));
});

// ---- bấm thử giao diện thật (cần Playwright)
let pw = null; try { pw = require('playwright'); } catch (x) { /* máy không có trình duyệt thử */ }
if (pw) T('Giao diện: chọn mẫu, nhập số, thấy hình + bảng cắt, thêm bộ, gửi xưởng', async () => {
  const tr = await pw.chromium.launch();
  const tt = await tr.newContext({ viewport: { width: 390, height: 844 } });
  const host = new URL(goc);
  await tt.addCookies([{ name: 'mn_phien', value: kd.ck.split('=')[1], domain: host.hostname, path: '/' }]);
  const tr1 = await tt.newPage(); tr1.setDefaultTimeout(8000);
  const loi = []; tr1.on('pageerror', (e) => loi.push(e.message));
  await tr1.goto(goc + '/ve');
  await tr1.waitForSelector('select[name=mau]');
  await tr1.selectOption('select[name=mau]', 'D2Q');
  await tr1.fill('input[name=rong]', '1400');
  await tr1.fill('input[name=cao]', '2200');
  await tr1.waitForFunction(() => /658/.test(document.querySelector('.ve-bang') ? document.querySelector('.ve-bang').textContent : ''));
  ok(await tr1.$('.ve-hinh svg'), 'có hình');
  await tr1.fill('input[name=ky_hieu]', 'D7');
  await tr1.click('text=Thêm vào đơn');
  await tr1.waitForSelector('.ve-ds li');
  eq(await tr1.$$eval('.ve-ds li', (x) => x.length), 1);
  await tr1.reload();
  await tr1.waitForSelector('.ve-ds li');
  eq(await tr1.$$eval('.ve-ds li', (x) => x.length), 1, 'nháp còn sau khi tải lại');
  await tr1.fill('input[name=don]', 'Nhà anh Tùng');
  await tr1.click('text=Gửi xưởng');
  await tr1.waitForURL(/\/don\/C\d{6}-\d+/);
  await tr1.waitForFunction(() => /Nhà anh Tùng/.test(document.body.textContent)); // trang đơn tải sau khi đổi địa chỉ
  eq(await tr1.evaluate(() => localStorage.getItem('mn_ve_nhap')), null, 'gửi xong thì xoá nháp');
  // lan can: đổi sang nhóm lan can thì ô nhập đổi theo
  await tr1.goto(goc + '/ve');
  await tr1.waitForSelector('select[name=mau]');
  await tr1.selectOption('select[name=mau]', 'lc:lan-can-kep-ong');
  eq(await tr1.isVisible('input[name=rong]'), false, 'ẩn ô Rộng');
  eq(await tr1.inputValue('input[name=cao]'), '900'); eq(await tr1.inputValue('input[name=ky_hieu]'), 'LC1');
  await tr1.fill('input[name=dai]', '3200'); await tr1.fill('input[name=chenh]', '1650');
  await tr1.waitForFunction(() => /996 × 771/.test(document.querySelector('.ve-bang').textContent));
  await tr1.click('.ve-chinh summary');
  await tr1.fill('input[name=lc_lo_canh]', '80');
  await tr1.waitForFunction(() => /cách cạnh đứng 80 \/ 916/.test(document.querySelector('.ve-bang').textContent));
  await tr1.click('text=Thêm vào đơn');
  await tr1.waitForSelector('.ve-ds li');
  ok(/LC1.*dài 3200 · chênh 1650 · cao 900/.test(await tr1.textContent('.ve-ds li')), await tr1.textContent('.ve-ds li'));
  await tr1.selectOption('select[name=mau]', 'D2Q');
  eq([await tr1.isVisible('input[name=rong]'), await tr1.isVisible('input[name=dai]')], [true, false], 'về cửa thì hiện lại ô Rộng');
  eq(await tr1.inputValue('input[name=ky_hieu]'), 'D1');
  eq(await tr1.isVisible('.ve-chinh'), false, 'cửa thì không có mục lỗ');
  await tr1.click('.ve-ds li >> text=Sửa');
  eq(await tr1.inputValue('input[name=lc_lo_canh]'), '80', 'nhớ vị trí lỗ đã sửa');
  eq([await tr1.inputValue('select[name=mau]'), await tr1.inputValue('input[name=dai]')], ['lc:lan-can-kep-ong', '3200'], 'Sửa nạp lại lan can');
  // kiểu cửa có ô nhập riêng: chỉ hiện ô mà hệ đang chọn có công thức
  await tr1.goto(goc + '/ve');
  await tr1.waitForSelector('select[name=mau]');
  await tr1.selectOption('select[name=mau]', 'D2Q');
  eq([await tr1.isVisible('input[name=b1]'), await tr1.isVisible('input[name=cao_do]'), await tr1.isVisible('input[name=so_tren]')], [false, false, false], 'hệ thường: không có ô thừa');
  await tr1.selectOption('select[name=dong]', 'Hệ thử cửa đi 2');
  eq([await tr1.isVisible('input[name=cao_do]'), await tr1.isVisible('input[name=so_tren]')], [true, true], 'hệ có công thức thì hiện');
  await tr1.fill('input[name=cao_do]', '900');
  await tr1.waitForFunction(() => /Đố cánh/.test(document.querySelector('.ve-bang').textContent));
  await tr1.selectOption('select[name=mau]', 'D2QV');
  eq([await tr1.isVisible('input[name=b1]'), await tr1.isVisible('input[name=cao_tren]'), await tr1.inputValue('input[name=b1]')], [true, false, '1400']);
  ok(/Rộng phần cửa/.test(await tr1.textContent('.o-b1 label')));
  await tr1.waitForFunction(() => /797/.test(document.querySelector('.ve-bang').textContent) && /cắt thử/.test(document.querySelector('.ve-bang').textContent));
  await tr1.fill('input[name=b1]', '1200');
  await tr1.waitForFunction(() => /897/.test(document.querySelector('.ve-bang').textContent));
  await tr1.fill('input[name=ky_hieu]', 'D9'); await tr1.click('text=Thêm vào đơn');
  await tr1.waitForFunction(() => /D9/.test(document.querySelector('.ve-ds').textContent));
  await tr1.selectOption('select[name=mau]', 'D1Q');
  await tr1.click('.ve-ds li:has-text("D9") >> text=Sửa');
  eq([await tr1.inputValue('select[name=mau]'), await tr1.inputValue('select[name=he]'), await tr1.inputValue('input[name=b1]')], ['D2QV', 'thu-di2', '1200'], 'Sửa nạp lại ô riêng');
  // hệ đã học theo bảng: ô trên chỉ hiện ở mẫu có công thức; nhớ hệ đã chọn cho từng mẫu
  await tr1.selectOption('select[name=mau]', 'D1Q'); await tr1.selectOption('select[name=dong]', 'Hệ thử đã học');
  eq(await tr1.isVisible('input[name=cao_tren]'), true);
  await tr1.waitForFunction(() => /Cánh thử/.test(document.querySelector('.ve-bang').textContent));
  await tr1.selectOption('select[name=mau]', 'DX6');
  eq([await tr1.isVisible('input[name=cao_tren]'), await tr1.isVisible('select[name=he]')], [false, false], 'xếp trượt: ít ô nhập');
  await tr1.waitForFunction(() => /Bản lề thử/.test(document.querySelector('.ve-bang').textContent));
  await tr1.selectOption('select[name=mau]', 'D1Q');
  eq(await tr1.inputValue('select[name=he]'), 'a-da-hoc', 'nhớ hệ');
  // chỉ chọn dòng nhôm, loại thanh tự chọn theo mẫu; muốn loại khác thì bấm "đổi loại"
  const loai = (id, ten, thu_tu, mau) => Object.assign({}, HE, { id: id, ten: ten, thu_tu: thu_tu, mau: mau });
  for (const x of [loai('n55-a', 'Nhôm N 55 · cửa đi', 1, ['D1Q', 'D2Q']), loai('n55-b', 'Nhôm N 55 · cửa đi dày', 2, ['D1Q']), loai('n93', 'Nhôm N 93 · cửa to', 3, ['D1Q', 'D2QT']), loai('n-le', 'Nhôm N · kiểu cũ', 4, ['D2QT'])]) eq((await chu.goi('/api/w/ve/he', { he: x })).st, 200);
  const cac_he = (await kd.goi('/api/w/ve')).j.he; eq(['n55-a', 'n55-b', 'n93', 'n-le'].map((id) => cac_he.filter((x) => x.id === id)[0].dong), ['Nhôm N 55', 'Nhôm N 55', 'Nhôm N 93', 'Nhôm N 93'], 'tên không ghi số thì xếp chung dòng cùng mẫu');
  await tr1.evaluate(() => { localStorage.removeItem('mn_ve_he'); localStorage.removeItem('mn_ve_dong'); }); await tr1.goto(goc + '/ve'); await tr1.waitForSelector('select[name=mau]');
  const o_he = async () => [await tr1.inputValue('select[name=dong]'), await tr1.inputValue('select[name=he]')];
  await tr1.selectOption('select[name=mau]', 'D1Q');
  eq([await o_he(), await tr1.isVisible('select[name=he]')], [['Nhôm N 55', 'n55-a'], false]); ok(/cửa đi đổi loại/.test(await tr1.textContent('.ve-loai')));
  await tr1.click('text=đổi loại'); await tr1.selectOption('select[name=he]', 'n55-b');
  await tr1.selectOption('select[name=mau]', 'D2Q'); eq([await o_he(), await tr1.isVisible('text=đổi loại')], [['Nhôm N 55', 'n55-a'], false], 'mẫu chỉ có một loại');
  await tr1.selectOption('select[name=mau]', 'D1Q'); eq(await o_he(), ['Nhôm N 55', 'n55-b'], 'nhớ loại đã đổi cho mẫu này');
  await tr1.selectOption('select[name=dong]', 'Nhôm N 93'); eq(await o_he(), ['Nhôm N 93', 'n93']);
  await tr1.selectOption('select[name=mau]', 'D2QT'); eq(await o_he(), ['Nhôm N 93', 'n93'], 'mẫu khác lấy luôn dòng vừa chọn');
  await tr1.selectOption('select[name=mau]', 'D2Q'); eq(await o_he(), ['Nhôm N 55', 'n55-a'], 'dòng vừa chọn không có mẫu này thì tự lấy dòng có');
  eq(loi, [], 'không lỗi JS');
  await tr.close();
});

T('Tắt', async () => { may_chu.close(); });
chay('vẽ riêng · trang web');
