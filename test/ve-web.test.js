/* Trang Vẽ trên phần mềm xưởng: chọn mẫu → hình + bảng cắt theo công thức chung → Gửi xưởng thành đơn. Hệ nhôm THỬ (số tự đặt). */
const path = require('path'), fs = require('fs'), os = require('os');
const tm = fs.mkdtempSync(path.join(os.tmpdir(), 'mnve-'));
process.env.DU_LIEU = tm; process.env.KHOA = 'khoa-thu-123'; process.env.KHOA_XEM = 'xem-456';
const { may_chu } = require('../server/may-chu.js');
const { T, eq, ok, chay } = require('./khung-thu.js');
let goc = '', tr_dung = null;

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

const BANG_PK = { hang: 'Hãng thử', ngay: '2026-01-02', gia: { 'TN-1': ['Tay nắm thử', 'Chiếc', 100000], 'BL-1': ['Bản lề thử', 'Cặp', 250000], 'KH-1': ['Khoá rời thử', 'Bộ', 70000] },
  bo: [{ id: 'q2', ten: 'Bộ đủ', dong: 'Hệ thử cửa đi', nhom: 'cua_di', kieu: 'quay', canh: 2, ds: [['TN-1', 1], ['BL-1', 2]] }, { id: 'q2b', ten: 'Bộ rẻ', dong: 'Hệ thử cửa đi', nhom: 'cua_di', kieu: 'quay', canh: 2, ds: [['KH-1', 1]] }] };
T('Phụ kiện theo hãng: tự có trong bộ cửa, chỉ Chủ thấy giá, chọn được bộ khác', async () => {
  const bo = { ky_hieu: 'P1', ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200, so_luong: 3 };
  eq((await kd.goi('/api/w/ve/tinh', { bo: bo })).j.bang.pk, [], 'chưa nạp bảng giá thì không có phụ kiện');
  fs.writeFileSync(path.join(tm, 'phu-kien.json'), '{hỏng');
  eq((await kd.goi('/api/w/ve/tinh', { bo: bo })).j.loi, [], 'bảng giá hỏng không làm hỏng trang Vẽ');
  ok((await chu.goi('/api/w/ve')).j.loi_he.some((x) => /phu-kien\.json/.test(x)), 'Chủ được báo bảng giá hỏng');
  fs.writeFileSync(path.join(tm, 'phu-kien.json'), JSON.stringify(BANG_PK));
  const k = (await kd.goi('/api/w/ve/tinh', { bo: bo })).j, c = (await chu.goi('/api/w/ve/tinh', { bo: bo })).j;
  eq(k.bang.pk, [{ ma: 'TN-1', ten: 'Tay nắm thử', dvt: 'Chiếc', sl: 3 }, { ma: 'BL-1', ten: 'Bản lề thử', dvt: 'Cặp', sl: 6 }]);
  eq(k.pk, { hang: 'Hãng thử', ngay: '2026-01-02', chon: [{ id: 'q2', ten: 'Bộ đủ' }, { id: 'q2b', ten: 'Bộ rẻ' }], id: 'q2' }, 'kinh doanh không thấy tiền');
  eq([c.bang.pk.map((p) => p.gia), c.pk.tong], [[100000, 250000], 1800000]);
  eq((await kd.goi('/api/w/ve/tinh', { bo: Object.assign({ pk_bo: 'q2b' }, bo) })).j.bang.pk.map((p) => p.ma), ['KH-1']);
  const ma = (await kd.goi('/api/w/ve/gui', { don: 'Có phụ kiện', bo: [bo, Object.assign({}, bo, { ky_hieu: 'P2', so_luong: 1, pk_bo: 'q2b' })] })).j.ma;
  const dk = (await kd.goi('/api/w/don/' + ma)).j, dc = (await chu.goi('/api/w/don/' + ma)).j;
  eq(dk.pk.map((p) => [p.ma, p.dvt, p.sl, p.gia]), [['BL-1', 'Cặp', 6, undefined], ['KH-1', 'Bộ', 1, undefined], ['TN-1', 'Chiếc', 3, undefined]]); eq(dk.gia_pk, undefined);
  eq([dc.pk.map((p) => p.gia), dc.gia_pk], [[250000, 70000, 100000], { hang: 'Hãng thử', ngay: '2026-01-02', tong: 1870000, thieu: 0 }]);
  ok(!/250000|"gia"/.test(JSON.stringify(dk)), 'đơn của kinh doanh không lọt giá');
  const tai = async (ai) => { const b = Buffer.from(await (await fetch(goc + '/tai/' + ma + '-pk.xlsx', { headers: { cookie: ai.ck } })).arrayBuffer()).toString('latin1'); return /250000/.test(b); };
  eq([await tai(kd), await tai(chu)], [false, true], 'file Excel: chỉ Chủ có cột giá');
  // mẫu đã học có sẵn "bộ khoá" chung: thay bằng bộ chi tiết của hãng, giữ ke góc
  const HE4 = { id: 'b-co-san', ten: 'Hệ thử cửa đi', kieu: 'cong_thuc', thu_tu: 70, mau: ['D2Q'], ma: { 'A-2': { ten: 'Cánh thử', kg_m: 1 } }, ct: { D2Q: { so_tren: 0, nhom: [['A-2', 'sash', '45/45', 4, [0, 1, 0, -80]]], kinh: [], pk: [['BO-CHUNG', 'Bộ khoá chung', 1], ['KE', 'Ke góc', 8]] } } };
  fs.writeFileSync(path.join(tm, 'he', 'b-co-san.json'), JSON.stringify(HE4)); fs.writeFileSync(path.join(tm, 'phu-kien.json'), JSON.stringify(Object.assign({ thay: ['BO-CHUNG'] }, BANG_PK)));
  const s4 = (await chu.goi('/api/w/ve/tinh', { bo: { ma_mau: 'D2Q', he: 'b-co-san', rong: 1400, cao: 2200 } })).j;
  eq([s4.loi, s4.bang.pk.map((p) => [p.ma, p.gia || 0]), s4.pk.tong], [[], [['TN-1', 100000], ['BL-1', 250000], ['KE', 0]], 600000]);
  fs.unlinkSync(path.join(tm, 'he', 'b-co-san.json')); fs.unlinkSync(path.join(tm, 'phu-kien.json'));
});

T('Phiếu in: tên hệ có dấu chấm giữa thì ghi gọn', async () => {
  fs.writeFileSync(path.join(tm, 'he', 'c-cham.json'), JSON.stringify(Object.assign({}, HE, { id: 'c-cham', ten: 'Xingfa 55 · cửa thử', thu_tu: 80 })));
  const ma = (await kd.goi('/api/w/ve/gui', { don: 'Tên hệ', bo: [{ ky_hieu: 'H1', ma_mau: 'D2Q', he: 'c-cham', rong: 1400, cao: 2200 }] })).j.ma, h = await (await fetch(goc + '/ban-ve/' + ma, { headers: { cookie: kd.ck } })).text();
  ok(/Xingfa hệ 55 — cửa thử/.test(h), 'không còn "— ·"'); ok(!/— ·/.test(h)); eq((await kd.goi('/api/w/don/' + ma)).j.bo[0].he_nhom, 'Xingfa 55 · cửa thử', 'trong đơn giữ nguyên tên hệ');
  fs.unlinkSync(path.join(tm, 'he', 'c-cham.json'));
});
T('Hình tay nắm: lên hình vẽ, trang đơn và phiếu in; trong đơn chỉ lưu khung nhỏ', async () => {
  const A = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', B = JSON.parse(JSON.stringify(BANG_PK));
  Object.assign(B, { anh: { 'tay-ve': A, to: A, le: A }, tay: { 'TN-1': { ten: 'Tay gạt thử', ve: 'tay-ve', co: [60, 200], anh: 'to' } }, kem: { 'BL-1': ['le', 'Bản lề thử'] } }); B.bo[0].dat = [['TN-1', 'khoa']];
  const bo = { ky_hieu: 'T1', ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200 }, tinh = async (x) => (await kd.goi('/api/w/ve/tinh', { bo: Object.assign({}, bo, x) })).j, dem = (s, r) => (String(s).match(r) || []).length;
  const cu = (await tinh()).svg; ok(dem(cu, /#0f172a/g) >= 2, 'chưa có bảng giá: ký hiệu tay như cũ');
  fs.writeFileSync(path.join(tm, 'phu-kien.json'), JSON.stringify(BANG_PK)); eq((await tinh()).svg, cu, 'bảng giá chưa có ảnh: hình như cũ');
  fs.writeFileSync(path.join(tm, 'phu-kien.json'), JSON.stringify(B));
  const s = (await tinh()).svg; eq([dem(s, /<image class="tay-nam"/g), dem(s, /#0f172a/g)], [1, 0], 'một tay ở cánh chính');
  const t = s.match(/<image class="tay-nam"[^>]* x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/).slice(1).map(Number), k = t[3] / 200, khung = s.match(/class="svg-khung"[^>]*d="M([\d.]+) ([\d.]+) (?:L|H)([\d.]+)(?: [\d.]+ L[\d.]+| V)\s*([\d.]+)/).slice(1).map(Number);
  ok(Math.abs((khung[2] - khung[0]) / 1400 - k) < 0.001, 'tay đúng tỉ lệ cửa'); ok(t[0] + t[2] / 2 > (khung[0] + khung[2]) / 2 + 1, 'nằm trên cánh phải'); ok(Math.abs((khung[3] - t[1] - t[3] / 2) / k - 1050) < 70, 'cách đáy khoảng 1050 mm');
  eq(dem((await tinh({ pk_bo: 'q2b' })).svg, /<image/g), 0, 'bộ không có tay thì giữ ký hiệu');
  const ma = (await kd.goi('/api/w/ve/gui', { don: 'Có tay nắm', bo: [bo] })).j.ma, luu = fs.readdirSync(path.join(tm, 'don')).filter((f) => f.indexOf(ma) >= 0).map((f) => fs.readFileSync(path.join(tm, 'don', f), 'utf8')).join('');
  ok(/data-tay=/.test(luu) && !/data:image\/png/.test(luu), 'đơn lưu nhẹ, không kèm ảnh');
  eq(dem((await kd.goi('/api/w/don/' + ma)).j.bo[0].svg, /<image class="tay-nam"/g), 1);
  const in_ = await (await fetch(goc + '/ban-ve/' + ma, { headers: { cookie: kd.ck } })).text();
  ok(/Hãng thử: Tay gạt thử, bản lề thử/.test(in_), 'ô Phụ kiện gọn'); ok(/anh-svg\{width:100%;height:100%/.test(in_), 'hình cửa phóng to hết ô');
  ok(/TAY NẮM HÃNG THỬ/.test(in_) && /Tay gạt thử/.test(in_), 'phiếu có ô tay nắm'); ok(/%3Cimage%20class%3D%22tay-nam%22/.test(in_), 'hình trên phiếu có ảnh tay');
  fs.unlinkSync(path.join(tm, 'phu-kien.json'));
  ok(!/o-tay/.test(await (await fetch(goc + '/ban-ve/' + ma, { headers: { cookie: kd.ck } })).text()), 'gỡ bảng giá: phiếu vẫn in được');
});

T('Đường /ve mở trang web', async () => {
  const r = await fetch(goc + '/ve');
  eq(r.status, 200); ok(/app\.js\?v=/.test(await r.text()));
});

// ---- bấm thử giao diện thật (cần Playwright)
let pw = null; try { pw = require('playwright'); } catch (x) { /* máy không có trình duyệt thử */ }
if (pw) T('Giao diện: chọn mẫu, nhập số, thấy hình + bảng cắt, thêm bộ, gửi xưởng', async () => {
  const tr = tr_dung = await pw.chromium.launch();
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
  fs.writeFileSync(path.join(tm, 'phu-kien.json'), JSON.stringify(BANG_PK));
  await tr1.fill('input[name=cao]', '2201');
  await tr1.waitForFunction(() => /Bản lề thử/.test(document.querySelector('.ve-bang').textContent));
  ok(/BL-1/.test(await tr1.textContent('.ve-bang')) && !/250\.000/.test(await tr1.textContent('.ve-bang')), 'kinh doanh thấy mã, không thấy giá');
  await tr1.selectOption('select[name=pk_bo]', 'q2b');
  await tr1.waitForFunction(() => /Khoá rời thử/.test(document.querySelector('.ve-bang').textContent));
  await tr1.fill('input[name=cao]', '2200');
  await tr1.waitForFunction(() => /Khoá rời thử/.test(document.querySelector('.ve-bang').textContent));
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
  const tt2 = await tr.newContext({ viewport: { width: 390, height: 844 } }); // Chủ mở đơn: có đơn giá, thành tiền, tổng
  await tt2.addCookies([{ name: 'mn_phien', value: chu.ck.split('=')[1], domain: host.hostname, path: '/' }]);
  const tr2 = await tt2.newPage(); tr2.setDefaultTimeout(8000); tr2.on('pageerror', (e) => loi.push(e.message));
  await tr2.goto(tr1.url() + '?tab=pk');
  await tr2.waitForFunction(() => /Khoá rời thử/.test(document.body.textContent) && /70\.000/.test(document.body.textContent));
  ok(/Cộng[^\d]*70\.000/.test(await tr2.textContent('body')), 'có tổng tiền phụ kiện');
  await tt2.close();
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

T('Tiền cả công trình: chỉ Chủ; giá nhớ trên máy chủ; tính cho đơn đang vẽ và đơn đã gửi', async () => {
  const bo = [{ ky_hieu: 'D1', ma_mau: 'D1Q', he: 'thu-tien', rong: 900, cao: 2200, so_luong: 2, kinh: 'Dán 8,38' }];
  const he = JSON.parse(JSON.stringify(HE)); he.id = 'thu-tien'; he.ten = 'Hệ thử tiền'; Object.keys(he.ma).forEach((k) => { he.ma[k].kg_m = 1; });
  eq((await chu.goi('/api/w/ve/he', { he: he })).st, 200);
  for (const [ai, ten] of [[kd, 'kinh doanh'], [cat, 'tổ cắt']]) eq((await ai.goi('/api/w/tien', { bo: bo })).st, 403, ten + ' không xem tiền');
  let r = await chu.goi('/api/w/tien', { bo: bo });
  eq([r.st, r.j.nhom.tien, r.j.kinh.length], [200, null, 1]); ok(r.j.thieu.some((x) => /giá nhôm/.test(x)), 'báo thiếu giá', r.j.thieu);
  r = await chu.goi('/api/w/tien', { bo: bo, gia: { nhom: 123000, kinh: { 'Dán 8,38': 800000 } } });
  eq([r.j.nhom.gia, r.j.kinh[0].gia], [123000, 800000]);
  ok(r.j.nhom.cay > 0 && Math.abs(r.j.nhom.tien - r.j.nhom.kg_mua * 123000) < 123000 * 0.06, 'tiền = kg mua × giá', r.j.nhom);
  eq(r.j.tong, r.j.nhom.tien + r.j.kinh[0].tien + (r.j.pk ? r.j.pk.tien : 0));
  const ma = (await kd.goi('/api/w/ve/gui', { don: 'Nhà thử tiền', bo: bo })).j.ma, r2 = await chu.goi('/api/w/tien', { ma: ma });
  eq([r2.st, r2.j.tong, r2.j.nhom.cay], [200, r.j.tong, r.j.nhom.cay], 'đơn đã gửi ra cùng số, giá đã nhớ');
  eq((await kd.goi('/api/w/tien', { ma: ma })).st, 403);
  eq((await chu.goi('/api/w/tien', { ma: 'C000101-999' })).st, 404); eq((await chu.goi('/api/w/tien', { bo: [] })).st, 400); eq((await chu.goi('/api/w/tien', {})).st, 400);
  eq((await chu.goi('/api/w/tien', { bo: bo, gia: { nhom: -5 } })).st, 400, 'giá âm'); eq((await chu.goi('/api/w/tien', { ma: ma })).j.nhom.gia, 123000, 'giá hỏng không đè giá đang lưu');
  eq((await chu.goi('/api/w/tien', { bo: [{ ky_hieu: 'Z', ma_mau: 'D1Q', he: 'thu-tien', rong: 10, cao: 10 }] })).st, 400);
  // giá không lọt ra chỗ người khác đọc được
  for (const p of ['/api/w/toi', '/api/w/ve', '/api/w/don/' + ma, '/api/w/don']) { const t = JSON.stringify((await kd.goi(p)).j); ok(!/123000|"gia"|gia_nhom/.test(t), 'kinh doanh không thấy giá ở ' + p); }
  // Excel: Chủ tải được, người khác và khoá máy cắt thì không
  const tai = (ck, duoi) => fetch(goc + '/tai/' + ma + '-tien.xlsx' + (duoi || ''), { headers: { cookie: ck || '' }, redirect: 'manual' });
  const x = await tai(chu.ck); eq([x.status, /spreadsheetml/.test(x.headers.get('content-type'))], [200, true]); ok(Buffer.from(await x.arrayBuffer()).slice(0, 2).toString() === 'PK', 'file Excel');
  eq([(await tai(kd.ck)).status, (await tai('', '?k=khoa-thu-123')).status, (await tai('', '?k=xem-456')).status, (await tai('')).status], [403, 403, 403, 401]);
  // sao lưu có giá, khôi phục lại được
  const luu = await (await fetch(goc + '/tai/sao-luu.json', { headers: { cookie: chu.ck } })).json(); eq(luu.gia.nhom, 123000);
  await chu.goi('/api/w/tien', { ma: ma, gia: { nhom: 1 } }); eq((await chu.goi('/api/w/khoi-phuc', luu)).st, 200); eq((await chu.goi('/api/w/tien', { ma: ma })).j.nhom.gia, 123000);
});

if (pw) T('Giao diện tiền: Chủ nhập giá thấy tổng ngay, giá nhớ lại; kinh doanh không thấy', async () => {
  await chu.goi('/api/w/tien', { bo: [{ ky_hieu: 'D1', ma_mau: 'D1Q', he: 'thu-tien', rong: 900, cao: 2200 }], gia: { nhom: '', kinh: { 'Dán 8,38': '' } } }); // bắt đầu chưa có giá
  const tr = await pw.chromium.launch(), host = new URL(goc), loi = [];
  try {
    const mo = async (ai) => {
      const tt = await tr.newContext({ viewport: { width: 390, height: 844 } });
      await tt.addCookies([{ name: 'mn_phien', value: ai.ck.split('=')[1], domain: host.hostname, path: '/' }]);
      await tt.addInitScript((n) => { if (!localStorage.getItem('mn_ve_nhap')) localStorage.setItem('mn_ve_nhap', n); }, JSON.stringify({ don: 'Nhà thử giao diện', bo: [{ ky_hieu: 'D1', ma_mau: 'D1Q', he: 'thu-tien', rong: 900, cao: 2200, so_luong: 2, kinh: 'Dán 8,38' }] }));
      const t = await tt.newPage(); t.setDefaultTimeout(8000); t.on('pageerror', (e) => loi.push(e.message)); return t;
    };
    const t = await mo(chu), chu_tien = () => t.textContent('.bang-tien');
    await t.goto(goc + '/ve'); await t.waitForSelector('.bang-tien input[name=gia_nhom]');
    ok(/Chưa nhập giá nhôm/.test(await chu_tien()) && /Chưa nhập giá Kính Dán 8,38/.test(await chu_tien()), 'nhắc giá thiếu');
    ok(/Tạm cộng, chưa VAT/.test(await t.textContent('.bt-tong')), 'còn thiếu thì ghi tạm cộng');
    await t.fill('.bang-tien input[name=gia_nhom]', '123000'); await t.press('.bang-tien input[name=gia_nhom]', 'Tab');
    await t.waitForFunction(() => !/Chưa nhập giá nhôm/.test(document.querySelector('.bang-tien').textContent));
    eq(await t.inputValue('.bang-tien input[name=gia_nhom]'), '123.000', 'tự chấm hàng nghìn');
    await t.fill('.bang-tien input[name=gia_kinh]', '800.000'); await t.press('.bang-tien input[name=gia_kinh]', 'Enter');
    await t.waitForFunction(() => !/Chưa nhập giá/.test(document.querySelector('.bang-tien').textContent));
    const so = (await chu.goi('/api/w/tien', { bo: [{ ma_mau: 'D1Q', he: 'thu-tien', rong: 900, cao: 2200, so_luong: 2, kinh: 'Dán 8,38' }] })).j;
    eq([so.nhom.gia, so.kinh[0].gia], [123000, 800000], 'đã lưu trên máy chủ');
    eq(await t.textContent('.bt-tong b'), so.tong.toLocaleString('vi-VN') + ' đ'); eq(await t.textContent('.bt-tong span'), so.nhan_tong);
    await t.fill('.bang-tien input[name=gia_nhom]', '1tr2'); await t.press('.bang-tien input[name=gia_nhom]', 'Enter'); await t.waitForSelector('.bao.loi');
    eq(await t.inputValue('.bang-tien input[name=gia_nhom]'), '123.000', 'gõ sai thì trả lại giá cũ');
    eq(await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'vừa màn hình điện thoại');
    await t.click('.ve-ds .nguy'); await t.waitForFunction(() => !document.querySelector('.bang-tien').textContent, null, { timeout: 8000 }); // xoá hết bộ thì ẩn bảng tiền
    await t.goto(goc + '/don/' + (await chu.goi('/api/w/don')).j.don.filter((d) => d.ten === 'Nhà thử tiền')[0].ma);
    await t.click('.the-tab >> text=Tiền'); await t.waitForFunction(() => /123\.000/.test((document.querySelector('.bang-tien input[name=gia_nhom]') || {}).value || '')); // đơn đã gửi: cùng giá
    ok((await t.getAttribute('.bang-tien a', 'href')).endsWith('-tien.xlsx'), 'có nút tải Excel');
    const k = await mo(kd); await k.goto(goc + '/ve'); await k.waitForSelector('.ve-ds li'); eq(await k.$('.bang-tien'), null, 'kinh doanh không có bảng tiền');
    await k.goto(t.url()); await k.waitForSelector('.the-tab'); ok(!/Tiền/.test(await k.textContent('.the-tab')), 'kinh doanh không có thẻ Tiền');
    eq(loi, []);
  } finally { await tr.close(); }
});

T('Tắt', async () => { if (tr_dung) await tr_dung.close(); may_chu.close(); });
chay('vẽ riêng · trang web');
