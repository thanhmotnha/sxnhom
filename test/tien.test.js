/* Tiền cả công trình: nhôm theo kg cây phải mua, kính theo m² từng loại, phụ kiện theo bảng giá. Số và mã TỰ ĐẶT. */
const M = require('../server/lib/mnwd-core.js'), T_ = require('../server/lib/tien.js');
require('../server/lib/mnwd-sanxuat.js');
const { T, eq, ok, chay } = require('./khung-thu.js');
const W = globalThis.MNWD || M;
const thanh = (ma, dai, sl, kg_m, them) => Object.assign({ ma: ma, ten: 'Thanh ' + ma, mau: 'Ghi', dai: dai, sl: sl, goc1: '90', goc2: '90', loai: '', vi_tri: '', kg_m: kg_m, toi_uu: 1 }, them);
const tam = (loai, rong, cao, sl) => ({ ten: loai || 'Kính', loai: loai, rong: rong, cao: cao, sl: sl, ky: '', kieu: 'sashGlass' });
const bo = (ky, nhom, kinh) => ({ ky_hieu: ky, so_luong: 1, boc_tach: { nhom: nhom, kinh: kinh || [], pk: [] } });
const MAY = { cay: 6000, hao_dau: 0, mach: 0 };
const tinh = (ds, gia, them) => T_.tinh(W, ds, Object.assign({ gia: gia || {}, may: MAY }, them));

T('Nhôm: tiền theo cây phải mua, không theo đoạn nằm trên cửa', () => {
  const r = tinh([bo('D1', [thanh('A', 2500, 3, 2), thanh('B', 1000, 1, 1)])], { nhom: 100000 });
  eq([r.nhom.cay, r.nhom.kg_mua, r.nhom.kg_cua], [3, 30, 16], '2 cây A 24 kg + 1 cây B 6 kg');
  eq([r.nhom.tien, r.tong], [3000000, 3000000]);
  eq(r.nhom.ds.map((x) => [x.ma, x.cay, x.kg, x.tien]), [['A', 2, 24, 2400000], ['B', 1, 6, 600000]]);
  eq(r.thieu, []);
});
T('Nhôm: các bộ cắt chung cây', () => {
  eq(tinh([bo('D1', [thanh('A', 3000, 1, 2)]), bo('D2', [thanh('A', 3000, 1, 2)])], { nhom: 1000 }).nhom.cay, 1);
});
T('Nhôm: màu khác nhau không cắt chung cây nhưng cộng chung một mã', () => {
  const r = tinh([bo('D1', [thanh('A', 1000, 1, 2), thanh('A', 1000, 1, 2, { mau: 'Đen' })])], { nhom: 1000 });
  eq(r.nhom.ds.map((x) => [x.ma, x.cay]), [['A', 2]]);
});
T('Nhôm: đoạn lấy từ kho đề-xê không phải mua', () => {
  const r = tinh([bo('D1', [thanh('A', 2000, 2, 2)])], { nhom: 1000 }, { may: Object.assign({ de_xe: [{ id: 'x1', ma: 'A', mau: 'Ghi', dai: 2100 }] }, MAY) });
  eq([r.nhom.cay, r.nhom.kg_mua], [1, 12]);
});
T('Nhôm: thanh chưa có kg/m thì báo, không lặng lẽ tính 0 đồng', () => {
  const r = tinh([bo('D1', [thanh('A', 1000, 1, 2), thanh('R', 1000, 1, 0)])], { nhom: 1000 });
  eq(r.nhom.kg_mua, 12); ok(r.thieu.some((x) => /kg\/m.*R/.test(x)), 'báo mã R', r.thieu);
});
T('Nhôm: đoạn dài hơn cây thì báo', () => ok(tinh([bo('D1', [thanh('A', 6500, 1, 2)])], { nhom: 1000 }).thieu.some((x) => /dài hơn cây/.test(x))));
T('Kính: gom theo loại, giá từng loại, chữ hoa hay dấu cách thừa vẫn là một loại', () => {
  const r = tinh([bo('D1', [], [tam('Kính hộp có nan', 1000, 1000, 2)]), bo('D2', [], [tam('kính hộp  có nan ', 1000, 500, 2), tam('Dán 8,38', 1000, 1000, 1)])], { nhom: 1000, kinh: { [T_.khoaKinh('KÍNH HỘP CÓ NAN')]: 1200000, [T_.khoaKinh('Dán 8,38')]: 800000 } });
  eq(r.kinh.map((x) => [x.loai, x.tam, x.m2, x.gia, x.tien]), [['Kính hộp có nan', 4, 3, 1200000, 3600000], ['Dán 8,38', 1, 1, 800000, 800000]]);
  eq(r.tong, 4400000);
});
T('Kính: loại đã ghi sẵn chữ "Kính" thì không lặp lại chữ đó', () => {
  const r = tinh([bo('D1', [], [tam('Kính hộp 19 mm', 1000, 1000, 1), tam('Dán 8,38', 1000, 500, 1), tam('', 100, 100, 1)])], { nhom: 1 });
  eq(r.kinh.map((x) => x.ten), ['Kính hộp 19 mm', 'Kính Dán 8,38', 'Kính chưa ghi loại']);
  ok(r.thieu.indexOf('Chưa nhập giá Kính hộp 19 mm.') >= 0 && r.thieu.indexOf('Chưa nhập giá Kính Dán 8,38.') >= 0, 'câu nhắc', r.thieu);
});
T('Còn khoản thiếu thì dòng tổng ghi "Tạm cộng", đủ rồi mới ghi "Cộng"', () => {
  const b = [bo('D1', [thanh('A', 1000, 1, 2)])];
  eq([tinh(b, {}).nhan_tong, tinh(b, { nhom: 1000 }).nhan_tong], ['Tạm cộng, chưa VAT', 'Cộng, chưa VAT']);
});
T('Kính: loại chưa có giá và tấm chưa ghi loại đều báo', () => {
  const r = tinh([bo('D1', [], [tam('Dán 8,38', 1000, 1000, 1), tam('', 1000, 1000, 1)])], { nhom: 1 });
  eq(r.kinh.map((x) => x.tien), [null, null]);
  ok(r.thieu.some((x) => /giá Kính Dán 8,38/.test(x)), 'loại', r.thieu); ok(r.thieu.some((x) => /chưa ghi loại/.test(x)), 'trống', r.thieu);
});
T('Phụ kiện: cộng theo bảng giá, mã thiếu giá thì báo', () => {
  const r = tinh([bo('D1', [])], { nhom: 1 }, { pk: { hang: 'Hãng thử', tong: 500, thieu: 2, so_ma: 5 } });
  eq([r.pk.tien, r.tong], [500, 500]); ok(r.thieu.some((x) => /2 mã phụ kiện/.test(x)), 'báo', r.thieu);
});
T('Bộ có cánh mà chưa có phụ kiện thì báo; vách kính cố định thì thôi', () => {
  const vach = bo('V1', [], [Object.assign(tam('K', 1000, 1000, 1), { kieu: 'fixedGlass' })]), co_pk = bo('D2', [], [tam('K', 1000, 1000, 1)]); co_pk.boc_tach.pk = [{ ma: 'P', ten: 'Tay', sl: 1 }];
  const r = tinh([bo('D1', [], [tam('K', 1000, 1000, 1)]), co_pk, vach], { kinh: { k: 1 } });
  eq(r.thieu, ['Chưa có phụ kiện: D1.']);
});
T('Chưa nhập giá nhôm thì báo, tổng không nhận là đủ', () => {
  const r = tinh([bo('D1', [thanh('A', 1000, 1, 2)])], {});
  eq([r.nhom.tien, r.tong], [null, 0]); ok(r.thieu.some((x) => /giá nhôm/.test(x)));
});
T('Lưu giá: gộp vào giá cũ, bỏ giá khi để trống, chặn số lạ', () => {
  const a = T_.gopGia({ nhom: 100, kinh: { 'a': 5, 'b': 6 } }, { nhom: 123000, kinh: { 'B': '', 'Dán  8,38': 800000 } });
  eq(a, { nhom: 123000, kinh: { 'a': 5, 'dán 8,38': 800000 } });
  eq(T_.gopGia({ nhom: 100 }, { kinh: {} }), { nhom: 100, kinh: {} }, 'không gửi giá nhôm thì giữ');
  eq(T_.gopGia({ nhom: 100 }, { nhom: '' }).nhom, 0);
  [-1, 'abc', 1e12, NaN, {}].forEach((x) => { let l = ''; try { T_.gopGia({}, { nhom: x }); } catch (e) { l = e.message; } ok(/giá/i.test(l), 'chặn ' + JSON.stringify(x), l); });
  const b = T_.gopGia({}, { kinh: JSON.parse('{"__proto__": 5, "x": 7}') }); eq([b.kinh.x, ({}).x], [7, undefined]);
});
chay('tiền công trình');
