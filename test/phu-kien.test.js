/* Phụ kiện theo hãng: kiểu cửa + cỡ cánh → danh sách mã, số lượng, đơn giá. Bảng giá THỬ (số tự đặt). */
'use strict';
const { T, eq, ok, chay } = require('./khung-thu.js');
const PK = require('../server/lib/phu-kien.js');
const BANG = {
  hang: 'Hãng thử', ngay: '2026-01-02',
  gia: { TN: ['Tay nắm thử', 'Chiếc', 100], BL12: ['Bản lề 12', 'Cặp', 200], BL16: ['Bản lề 16', 'Cặp', 300], CP: ['Chốt phụ', 'Chiếc', 50], BX1: ['Bánh xe nhẹ', 'Chiếc', 10], BX2: ['Bánh xe nặng', 'Chiếc', 30], KH: ['Khoá', 'Bộ', 1000] },
  bo: [
    { id: 'hat', ten: 'Bộ hất', dong: 'Dòng A', nhom: 'cua_so', kieu: 'hat', canh: 1, ds: [['TN', 1], ['BL12', 1]] },
    { id: 'q2', ten: 'Bộ quay 2', dong: 'Dòng A', nhom: 'cua_so', kieu: 'quay', canh: 2, ds: [['TN', 1], ['BL12', 2], ['CP', 2]] },
    { id: 'l2', ten: 'Khoá lùa', dong: 'Dòng B', nhom: 'cua_di', kieu: 'lua', canh: 2, ds: [['KH', 1], ['BX1', 4]] },
    { id: 'l2b', ten: 'Chốt âm', dong: 'Dòng B', nhom: 'cua_di', kieu: 'lua', canh: 2, ds: [['CP', 2], ['BX1', 4]] },
    { id: 'xep', ten: 'Khoá xếp', dong: 'Dòng C', nhom: 'cua_di', kieu: 'xep', canh: 0, ds: [['KH', 1]], thieu: 'Chưa có bánh xe.' },
  ],
  co: { BL12: { theo: 'cao', nac: [[800, 'BL12'], [1200, 'BL16']] }, BX1: { theo: 'kg', nac: [[100, 'BX1'], [200, 'BX2']] } },
};
const sl = (r) => r.pk.map((p) => p.ma + '×' + p.sl).join(' ');
const tinh = (v) => PK.tinh(BANG, Object.assign({ dong: 'Dòng A', nhom: 'cua_so', kinh: 'Cường lực 8mm', so_luong: 1 }, v));

T('bảng đúng thì không lỗi; mã không có giá thì báo', () => {
  eq(PK.kiem(BANG), []);
  ok(/LA/.test(PK.kiem(Object.assign({}, BANG, { bo: [{ id: 'x', ten: 'X', dong: 'A', nhom: 'cua_so', kieu: 'hat', canh: 1, ds: [['LA', 1]] }] }))[0]));
  ok(PK.kiem({}).length > 0); ok(PK.kiem(null).length > 0);
});
T('cửa hất: đúng bộ, có tên, đơn giá, thành tiền', () => {
  const r = tinh({ o: [{ kieu: 'hat', canh: 1, rong: 600, cao: 700 }] });
  eq(sl(r), 'TN×1 BL12×1'); eq(r.pk[1], { ma: 'BL12', ten: 'Bản lề 12', dvt: 'Cặp', sl: 1, gia: 200 }); eq(r.tong, 300); eq(r.hang, 'Hãng thử');
});
T('cho biết từng ô mở dùng bộ nào, để vẽ tay nắm đúng chỗ', () => {
  const o = [{ kieu: 'hat', canh: 1, rong: 600, cao: 700 }, { kieu: 'quay', canh: 2, rong: 1200, cao: 700 }, { kieu: 'quay', canh: 1, rong: 600, cao: 700 }];
  eq(tinh({ o: o }).bo_o, ['hat', 'q2', '']); eq(PK.tinh(BANG, { dong: 'Dòng B', nhom: 'cua_di', o: [{ kieu: 'lua', canh: 2, rong: 2000, cao: 2400 }], id: 'l2b' }).bo_o, ['l2b']);
});
T('cánh cao thì lên cỡ bản lề; cao quá nấc cuối lấy nấc cuối và nhắc', () => {
  eq(sl(tinh({ o: [{ kieu: 'hat', canh: 1, rong: 600, cao: 1200 }] })), 'TN×1 BL16×1');
  const r = tinh({ o: [{ kieu: 'hat', canh: 1, rong: 600, cao: 1300 }] });
  eq(sl(r), 'TN×1 BL16×1'); ok(/1300/.test(r.luu_y.join()), r.luu_y.join());
});
T('nhiều ô mở + nhiều bộ: cộng dồn theo mã', () => {
  const r = tinh({ so_luong: 2, o: [{ kieu: 'quay', canh: 2, rong: 1200, cao: 700 }, { kieu: 'hat', canh: 1, rong: 600, cao: 1000 }] });
  eq(sl(r), 'TN×4 BL12×4 CP×4 BL16×2'); eq(r.tong, 400 + 800 + 200 + 600);
});
T('bánh xe theo cân nặng cánh: kính hộp 5-9-5 chỉ tính 10 mm kính', () => {
  eq([PK.mmKinh('Cường lực 8mm'), PK.mmKinh('Kính hộp 19 mm (5-9-5) có nan'), PK.mmKinh('Dán an toàn 6.38 ly'), PK.mmKinh('')], [8, 10, 6.38, 8]);
  const lua = (kinh, cao) => tinh({ dong: 'Dòng B', nhom: 'cua_di', kinh: kinh, o: [{ kieu: 'lua', canh: 2, rong: 3000, cao: cao }] });
  eq(sl(lua('Cường lực 8mm', 2400)), 'KH×1 BX1×4'); // 1,5 × 2,4 × 20 = 72 kg kính + nhôm
  const n = lua('Kính hộp 19 mm (5-9-5)', 3000); // 112 kg kính + nhôm
  eq(sl(n), 'KH×1 BX2×4'); ok(n.kg_canh > 112 && n.kg_canh < 135, n.kg_canh);
});
T('có nhiều bộ: lấy bộ đầu, chọn được bộ khác, id lạ thì về bộ đầu', () => {
  const v = { dong: 'Dòng B', nhom: 'cua_di', o: [{ kieu: 'lua', canh: 2, rong: 2000, cao: 2000 }] };
  eq(tinh(v).chon, [{ id: 'l2', ten: 'Khoá lùa' }, { id: 'l2b', ten: 'Chốt âm' }]); eq(tinh(v).id, 'l2');
  eq(sl(tinh(Object.assign({ id: 'l2b' }, v))), 'CP×2 BX1×4'); eq(tinh(Object.assign({ id: 'la' }, v)).id, 'l2');
});
T('không có bộ cho kiểu này: trả rỗng kèm câu nhắc; vách không có ô mở thì im lặng', () => {
  const r = tinh({ o: [{ kieu: 'quay', canh: 1, rong: 600, cao: 1200 }] });
  eq([r.pk, r.tong], [[], 0]); ok(/chưa có bộ phụ kiện/.test(r.luu_y[0]), r.luu_y[0]);
  eq(tinh({ o: [] }), { hang: 'Hãng thử', ngay: '2026-01-02', pk: [], tong: 0, luu_y: [], chon: [], id: '', kg_canh: 0, bo_o: [] });
  eq(sl(tinh({ dong: 'Dòng C', nhom: 'cua_di', o: [{ kieu: 'xep', canh: 6, rong: 4000, cao: 2400 }] })), 'KH×1');
  ok(/Chưa có bánh xe/.test(tinh({ dong: 'Dòng C', nhom: 'cua_di', o: [{ kieu: 'xep', canh: 6, rong: 4000, cao: 2400 }] }).luu_y.join()));
});
T('cỡ bản lề theo chiều cao cánh cắt thật (cao hơn ô trên hình)', () => {
  const thanh = [{ loai: 'sash', huong: 'dung', dai: 820 }, { loai: 'sash', huong: 'dung', dai: 1400 }, { loai: 'sash', huong: 'ngang', dai: 790 }, { loai: 'frame', huong: 'dung', dai: 795 }];
  eq(PK.doCanh([{ kieu: 'hat', canh: 1, rong: 600, cao: 790 }], thanh), [{ kieu: 'hat', canh: 1, rong: 600, cao: 790, cao_canh: 820 }]);
  eq(PK.doCanh([{ kieu: 'hat', canh: 1, rong: 600, cao: 600 }], thanh)[0].cao_canh, undefined, 'không có thanh nào gần thì thôi');
  eq(sl(tinh({ o: [{ kieu: 'hat', canh: 1, rong: 600, cao: 790 }] })), 'TN×1 BL12×1'); eq(sl(tinh({ o: [{ kieu: 'hat', canh: 1, rong: 600, cao: 790, cao_canh: 820 }] })), 'TN×1 BL16×1');
});
T('mẫu đã có sẵn danh sách: bỏ dòng "bộ khoá" chung, giữ ke, ốp; không có bộ của hãng thì giữ nguyên', () => {
  const cu = [{ ma: 'BO-CHUNG', ten: 'Bộ khoá chung', sl: 1 }, { ma: 'KE', ten: 'Ke góc', sl: 8 }], B2 = Object.assign({ thay: ['BO-CHUNG'] }, BANG), v = { dong: 'Dòng A', nhom: 'cua_so', so_luong: 1 };
  eq(PK.ghep(B2, cu, PK.tinh(B2, Object.assign({ o: [{ kieu: 'hat', canh: 1, rong: 600, cao: 700 }] }, v))).map((p) => p.ma), ['TN', 'BL12', 'KE']);
  eq(PK.ghep(B2, cu, PK.tinh(B2, Object.assign({ o: [{ kieu: 'quay', canh: 1, rong: 600, cao: 700 }] }, v))), cu);
});
chay('phụ kiện');
