/* Lan can kính: số đo (L theo dốc, chênh cao H) → tấm kính bình hành + lỗ + thanh + phụ kiện */
'use strict';
const { T, eq, ok, chay } = require('./khung-thu.js');
const LC = require('../server/lib/lan-can.js');
const DON = require('../server/lib/don.js');
const ds = LC.dsHe([]);
const tinh = (bo) => LC.tinh(ds, bo);
const thanh = (r, ma) => r.bang.thanh.filter((t) => t.ma === ma)[0];
const pk = (r, ma) => (r.bang.pk.filter((t) => t.ma === ma)[0] || {}).sl;

T('hệ mặc định: 4 kiểu, đều hợp lệ', () => { eq(ds.length, 4); ds.forEach((h) => eq(LC.kiemHe(h), [])); });

T('thang kẹp ống 3200 × chênh 1650, kính 900', () => {
  const r = tinh({ he: 'lan-can-kep-ong', dai: 3200, chenh: 1650, cao: 900 });
  eq(r.loi, []);
  const k = r.bang.kinh[0];
  // 3 tấm: (3200 − 2×35 − 2×70) / 3 = 996,67 → 996; cos = 0,85681 → cao vuông góc 771, lệch 464
  eq([k.sl, k.rong, k.cao, k.lech], [3, 996, 771, 464]);
  eq(k.lo, [[100, 120], [100, 780], [896, 120], [896, 780]]);
  ok(/Bình hành: cạnh dài 996, cạnh đứng 900, lệch 464, dốc 31°/.test(k.hinh), k.hinh);
  eq([thanh(r, 'TAY-VIN').dai, thanh(r, 'TAY-VIN').sl, thanh(r, 'TAY-VIN').goc], [3200, 1, '59-59']);
  eq([thanh(r, 'ONG-NGANG').dai, thanh(r, 'ONG-NGANG').sl], [3200, 2]);
  eq([thanh(r, 'TRU').dai, thanh(r, 'TRU').sl, thanh(r, 'TRU').goc], [1050, 4, '90-90']);
  eq([pk(r, 'KEP-KINH'), pk(r, 'DE-TRU')], [12, 4]);
  ok(/^<svg /.test(r.svg) && !/NaN|undefined/.test(r.svg));
});

T('diện tích tấm = hình học thật (tích có hướng 2 cạnh)', () => {
  const r = tinh({ he: 'lan-can-cat-kinh', dai: 2000, chenh: 1000, cao: 800, so_tam: 1 });
  const k = r.bang.kinh[0], a = Math.asin(0.5);
  eq([k.rong, k.cao, k.lech], [2000, 693, 400]);
  const thuc = Math.abs((2000 * Math.cos(a)) * 800 - 0);
  ok(Math.abs(thuc - k.rong * k.cao) < 2000, thuc + ' / ' + k.rong * k.cao);
  ok(Math.abs(Math.hypot(k.cao, k.lech) - 800) < 1, 'cạnh bên phải đúng bằng cạnh đứng');
  eq(r.bang.thanh, []);
});

T('đoạn bằng trụ lửng 4000, kính 1000', () => {
  const r = tinh({ he: 'lan-can-tru-lung', dai: 4000, cao: 1000, so_luong: 2 });
  const k = r.bang.kinh[0];
  eq([k.sl, k.rong, k.cao, k.lech], [8, 992, 1000, 0]);
  eq(k.lo.map((x) => x[0]), [150, 150, 496, 496, 842, 842]);
  eq(k.lo.slice(0, 2).map((x) => x[1]), [60, 180]);
  ok(/^Chữ nhật · 6 lỗ: cách cạnh trái 150 \/ 496 \/ 842, cách mép dưới 60 \/ 180$/.test(k.hinh), k.hinh);
  eq([pk(r, 'TRU-LUNG'), pk(r, 'BULONG-KINH')], [24, 48]);
  eq(thanh(r, 'TAY-VIN').goc, '90-90');
});

T('chân U nhôm 7000: thanh dài hơn cây 6000 chia 2 đoạn', () => {
  const r = tinh({ he: 'lan-can-u-nhom', dai: 7000 });
  eq([thanh(r, 'U-NHOM').dai, thanh(r, 'U-NHOM').sl], [3500, 2]);
  eq(r.bang.kinh[0].cao, 1000);
  eq(r.bang.kinh[0].lo, []);
  eq(pk(r, 'GIOANG-U'), 14);
  ok(r.luu_y.some((x) => /dài hơn cây/.test(x)));
});

T('thang dài chia đoạn: đầu nối cắt vuông, 2 đầu ngoài cắt theo dốc', () => {
  const r = tinh({ he: 'lan-can-u-nhom', dai: 8000, chenh: 4000 });
  eq(r.boc_tach.nhom.filter((t) => t.ma === 'U-NHOM').map((t) => [t.goc1, t.goc2]), [['60', '90'], ['90', '60']]);
});

T('tự chia tấm ≤ tam_max; số tấm tự nhập thì theo', () => {
  [900, 1200, 1201, 2500, 5555, 12000].forEach((L) => ok(tinh({ he: 'lan-can-cat-kinh', dai: L }).bang.kinh[0].rong <= 1200, 'L=' + L));
  const r = tinh({ he: 'lan-can-cat-kinh', dai: 5000, so_tam: 2 });
  eq(r.bang.kinh[0].rong, 2495);
  ok(r.luu_y.some((x) => /lớn hơn 1200/.test(x)));
});

T('lỗi nhập', () => {
  ok(/chiều dài/i.test(tinh({ he: 'lan-can-kep-ong' }).loi[0]));
  ok(/Chênh cao/.test(tinh({ he: 'lan-can-kep-ong', dai: 1000, chenh: 1000 }).loi[0]));
  ok(/quá hẹp|quá nhỏ/.test(tinh({ he: 'lan-can-kep-ong', dai: 600, so_tam: 5 }).loi[0]));
  ok(/200 đến 3500/.test(tinh({ he: 'lan-can-kep-ong', dai: 3000, cao: 50 }).loi[0]));
});

T('hệ tải lên cùng id thay hệ mặc định, hệ sai bị bỏ', () => {
  const d = LC.dsHe([{ id: 'lan-can-kep-ong', ten: 'Hệ xưởng', kieu: 'lan_can', lap: 'kep_ong', so: { tam_max: 800 }, ma: { tay_vin: { ma: 'TV-1' }, ong: { ma: 'O-1' }, tru: { ma: 'T-1' } } }, { id: 'x', kieu: 'lan_can', lap: 'sai' }]);
  eq(d.length, 4);
  const r = LC.tinh(d, { he: 'lan-can-kep-ong', dai: 3200, chenh: 1650 });
  eq(r.bang.kinh[0].sl, 4);
  eq(r.bang.thanh.map((t) => t.ma), ['TV-1', 'O-1', 'T-1']);
  ok(LC.kiemHe({ id: 'a', ten: 'A', kieu: 'lan_can', lap: 'u_nhom', so: {}, ma: {} })[0].indexOf('"u"') > 0);
  ok(!/TV-1/.test(JSON.stringify(LC.dsChon(d))), 'danh sách chọn không lộ mã');
});

T('sửa vị trí lỗ theo phụ kiện thật; số vô lý bị chặn (không treo máy chủ)', () => {
  let r = tinh({ he: 'lan-can-kep-ong', dai: 3200, chenh: 1650, cao: 900, chinh: { lo_canh: 80, lo_duoi: 150, lo_tren: '', tru: 42, la: 5 } });
  // đầu = 21 + 10, khe = 62 → (3200 − 62 − 124) / 3 = 1004,67
  eq(r.bang.kinh[0].rong, 1004);
  eq(r.bang.kinh[0].lo, [[80, 150], [80, 780], [924, 150], [924, 780]]);
  r = tinh({ he: 'lan-can-tru-lung', dai: 3000, chinh: { buoc_max: 0 } }); ok(/từ 100/.test(r.loi[0]), r.loi);
  r = tinh({ he: 'lan-can-tru-lung', dai: 3000, chinh: { tam_max: 0 } }); ok(/từ 200/.test(r.loi[0]), r.loi);
  eq(LC.dsChon(ds)[0].chinh[0], { k: 'lo_canh', ten: 'Lỗ cách cạnh đứng', so: 100 });
});

T('gửi xưởng: giữ mô tả lỗ khoan, nhận đoạn chỉ có kính', () => {
  const r = tinh({ he: 'lan-can-cat-kinh', dai: 2000, chenh: 1000, kinh: 'Cường lực 12mm' });
  const s = DON.lamSach({ don: 'Thử', bo: [{ ky_hieu: 'LC1', so_luong: 1, rong: 2000, cao: 900, svg: r.svg, boc_tach: r.boc_tach }] });
  ok(/^Bình hành/.test(s.bo[0].boc_tach.kinh[0].hinh));
  ok(s.bo[0].svg.length > 100, 'svg qua được bộ lọc');
  let loi = ''; try { DON.lamSach({ don: 'x', bo: [{ ky_hieu: 'Z', boc_tach: { nhom: [], kinh: [] } }] }); } catch (e) { loi = e.message; }
  ok(/chưa có số bóc tách/.test(loi));
});
chay('lan can kính');
