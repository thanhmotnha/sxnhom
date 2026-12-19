const M = require('../src/mnwd-core.js');
require('../src/mnwd-preview.js');
const { T, eq, ok, gan, co, chay } = require('./khung-thu.js');
const XF55 = { khung: 31.2, do: 30.4 };

T('Đọc số gõ kiểu Việt', () => {
  eq([M.so('1600'), M.so('1.600'), M.so('1600,5'), M.so(' 2 700 '), M.so('12.000'), M.so('805.5'), M.so('1.600,25')], [1600, 1600, 1600.5, 2700, 12000, 805.5, 1600.25], 'các kiểu gõ');
  eq([M.so('', 7), M.so(null, 7), M.so('abc', 7), M.so(undefined, 7)], [7, 7, 7, 7], 'rỗng / sai → mặc định');
  ok(isNaN(M.so('abc')), 'sai, không có mặc định → NaN');
  eq([M.ghi(1600), M.ghi(805.5), M.ghi(805.33333)], ['1600', '805,5', '805,3'], 'in số');
});

T('Chuẩn hoá cấu hình', () => {
  const m = M.chuanHoa({ rong: '1.400', cao: '2700', loai: 'cua_di', so_luong: '3', chinh: { kieu: 'quay2' }, tren: { cao: '500' }, mo: 'xyz', he_nhom: '151076' });
  eq([m.rong, m.cao, m.so_luong, m.chinh.kieu, m.tren.cao, m.tren.kieu, m.mo, m.he_nhom, m.khung, m.do_suot], [1400, 2700, 3, 'quay2', 500, 'fix', 'mac_dinh', 151076, 'tu_dong', 'ngang'], 'trường chính');
  eq([m.khe_rong, m.khe_cao, m.kieu_so], [10, 5, 'phu_bi'], 'khe mặc định cửa đi 10/5, số nhập là phủ bì');
  const r = M.chuanHoa({});
  eq([r.loai, r.rong, r.cao, r.chinh.kieu, r.chinh.so, r.so_luong], ['cua_so', 0, 0, 'fix', 1, 1], 'rỗng → mặc định an toàn');
  eq(M.chuanHoa({ chinh: { kieu: 'la' }, trai: { kieu: 'lua' }, tren: { kieu: 'quay' } }).trai.kieu, 'fix', 'kiểu lạ ở vách → fix');
  eq(M.chuanHoa({ he_nhom: '' }).he_nhom, null, 'hệ nhôm rỗng → null (giữ hệ đang chọn)');
});

T('Mọi mẫu dựng được, không lỗi', () => {
  for (const x of M.MAU) {
    const m = M.apMau({}, x);
    const k = M.tinh(m, XF55, { chia_deu: 'tim' });
    eq(k.loi, [], x.ma + ' không lỗi');
    ok(k.o.length >= 1 && k.rong === x.rong && k.cao === x.cao, x.ma + ' có ô, đúng kích thước');
    ok(k.o.length === k.do.length + 1, x.ma + ' số ô = số đố + 1', [k.o.length, k.do.length]);
    ok(M.veSvg(k).indexOf('<svg') === 0, x.ma + ' vẽ xem trước được');
  }
  const ma = M.MAU.map((x) => x.ma);
  eq(new Set(ma).size, ma.length, 'mã mẫu không trùng');
});

T('Cửa đi 2 cánh + ô thoáng: bố cục', () => {
  const m = M.apMau({}, M.timMau('d2qt'));
  m.rong = 1600; m.cao = 2700;
  const k = M.tinh(m, { khung: 47.2, do: 37.4 }, {});
  eq([k.khung, k.la_cua_di, k.do.length], ['3_canh', true, 1], 'khung 3 cạnh, 1 đố');
  eq([k.do[0].huong, k.do[0].tim, k.do[0].tam], ['ngang', 500, { x: 800, y: 500 }], 'đố ngang tại 500, điểm đặt giữa ô');
  const tren = k.o[0], chinh = k.o[1];
  eq([tren.vung, tren.kieu, chinh.vung, chinh.kieu, chinh.cua_di, tren.cua_di], ['tren', 'fix', 'chinh', 'quay2', true, false], 'ô trên fix, phần chính cánh đôi cửa đi');
  gan(chinh.ly1, 2700, 'khung 3 cạnh: ô chính chạm đáy'); gan(chinh.ly0, 500 + 18.7, 'ô chính bắt đầu sau nửa đố');
  gan(chinh.tam.y, (518.7 + 2700) / 2, 'tâm ô chính');
  eq(k.thong_ke, { so_o: 2, so_canh: 2, theo_kieu: { fix: 1, quay2: 1 }, do_ngang: 1, do_dung: 0 }, 'thống kê');
});

T('Thứ tự đố: ngang suốt / đứng suốt', () => {
  const m = M.apMau({}, M.timMau('D2QF'));
  let k = M.tinh(m, XF55, {});
  eq(k.do.map((d) => d.huong + d.tim), ['ngang500', 'dung500', 'dung1900'], 'ngang suốt: đố ngang trước');
  eq(k.o.map((o) => o.vung), ['tren', 'trai', 'chinh', 'phai'], '4 ô');
  gan(k.o[0].rong, 2400 - 62.4, 'ô trên rộng suốt');
  gan(k.do[1].tam.y, (515.2 + 2700) / 2, 'đố đứng đặt trong ô dưới');
  m.do_suot = 'dung';
  k = M.tinh(m, XF55, {});
  eq(k.do.map((d) => d.huong + d.tim), ['dung500', 'dung1900', 'ngang500'], 'đứng suốt: đố đứng trước');
  gan(k.o.filter((o) => o.vung === 'trai')[0].cao, 2700 - 31.2, 'vách trái cao suốt (khung 3 cạnh, đáy hở)');
  gan(k.o.filter((o) => o.vung === 'tren')[0].rong, 1400 - 30.4, 'ô trên chỉ rộng bằng phần giữa');
  gan(k.do[2].tam.x, 1200, 'đố ngang đặt trong cột giữa');
});

T('Chia đều: theo tim và theo lọt lòng', () => {
  const m = M.chuanHoa({ rong: 2400, cao: 1400, chinh: { kieu: 'fix', so: 3 } });
  let k = M.tinh(m, XF55, { chia_deu: 'tim' });
  eq(k.do.map((d) => d.tim), [800, 1600], 'tim đều');
  k = M.tinh(m, XF55, { chia_deu: 'lot_long', lam_tron: 0 });
  const r = k.o.map((o) => Math.round(o.rong * 1000) / 1000);
  ok(Math.abs(r[0] - r[1]) < 0.01 && Math.abs(r[1] - r[2]) < 0.01, 'lọt lòng 3 ô bằng nhau (sai số < 0,01 mm)', r);
  gan(r[0], (2400 - 62.4 - 60.8) / 3, 'đúng công thức');
  k = M.tinh(m, XF55, { chia_deu: 'lot_long', lam_tron: 1 });
  eq(k.do.map((d) => d.tim), [805, 1595], 'làm tròn 1 mm');
  eq(M.tinh(M.chuanHoa({ rong: 1500, cao: 1200, chinh: { kieu: 'fix', so: 2 } }), XF55, { chia_deu: 'lot_long' }).do[0].tim, 750, '2 ô: hai cách trùng nhau');
});

T('Ô trên chia theo đố dưới (so = 0)', () => {
  const m = M.chuanHoa({ rong: 3000, cao: 2700, loai: 'cua_di', chinh: { kieu: 'quay2' }, tren: { cao: 500, so: 0 }, trai: { rong: 600 }, phai: { rong: 700 } });
  const k = M.tinh(m, XF55, {});
  eq(k.do.map((d) => d.huong + d.tim), ['ngang500', 'dung600', 'dung2300', 'dung600', 'dung2300'], 'đố ô trên thẳng hàng đố dưới');
  eq(k.o.filter((o) => o.vung === 'tren').length, 3, 'ô trên 3 ô');
  ok(k.do[3].tam.y < 500 && k.do[1].tam.y > 500, 'điểm đặt nằm đúng băng');
});

T('Hướng bản lề', () => {
  eq([0, 1, 2, 3].map((i) => M.huongO(i, 4, 'doi_xung')), ['trai', 'phai', 'trai', 'phai'], 'đối xứng: từng cặp');
  eq([M.huongO(0, 1, 'doi_xung'), M.huongO(2, 3, 'phai'), M.huongO(1, 2, 'trai')], ['trai', 'phai', 'trai'], '1 ô / ép một phía');
  const k = M.tinh(M.apMau({}, M.timMau('SQFQ')), XF55, {});
  eq(k.o.map((o) => o.vung + ':' + o.kieu + ':' + (o.huong || '')), ['trai:quay:trai', 'chinh:fix:', 'phai:quay:phai'], 'vách bên mở quay: lề về phía khung');
  eq(M.tinh(M.apMau({}, M.timMau('S2H')), XF55, {}).o.map((o) => o.huong), ['tren', 'tren'], 'hất: lề trên');
});

T('Ô chờ → phủ bì khung', () => {
  const m = M.chuanHoa({ rong: 1610, cao: 2705, loai: 'cua_di', kieu_so: 'o_cho', chinh: { kieu: 'quay2' } });
  const k = M.tinh(m, XF55, {});
  eq([k.rong, k.cao], [1600, 2700], 'cửa đi trừ 10 / 5');
  const s = M.tinh(M.chuanHoa({ rong: 1210, cao: 1410, kieu_so: 'o_cho', khe_rong: 20, khe_cao: 15 }), XF55, {});
  eq([s.rong, s.cao], [1190, 1395], 'khe riêng của dòng');
});

T('Khung tự động / ép kiểu', () => {
  const kh = (ma, them) => M.tinh(Object.assign(M.apMau({}, M.timMau(ma)), them || {}), XF55, {}).khung;
  eq([kh('D2Q'), kh('D4Q'), kh('D2L'), kh('DX4'), kh('S2Q'), kh('V1')], ['3_canh', '3_canh', '4_canh', '4_canh', '4_canh', '4_canh'], 'tự động');
  eq([kh('D2Q', { khung: '4_canh' }), kh('S2Q', { khung: '3_canh' })], ['4_canh', '3_canh'], 'ép');
});

T('Lỗi nhập', () => {
  const l = (v) => M.tinh(M.chuanHoa(v), XF55, {}).loi;
  ok(co(l({}), /Chưa nhập chiều rộng/), 'thiếu rộng');
  ok(co(l({ rong: 1000 }), /Chưa nhập chiều cao/), 'thiếu cao');
  ok(co(l({ rong: 1000, cao: 2000, tren: { cao: 1990 } }), /không nằm lọt/), 'ô trên quá cao');
  ok(co(l({ rong: 1000, cao: 2000, tren: { cao: 900 }, duoi: { cao: 900 } }), /không còn chỗ cho phần chính/), 'trên + dưới chiếm hết');
  ok(co(l({ rong: 1000, cao: 2000, trai: { rong: 500 }, phai: { rong: 450 } }), /không còn chỗ cho phần chính/), 'trái + phải chiếm hết');
  ok(co(l({ rong: 300, cao: 1000, chinh: { kieu: 'fix', so: 6 } }), /không nằm lọt/), 'chia quá nhiều ô');
  ok(co(l({ rong: 150, cao: 100, kieu_so: 'o_cho' }), /quá nhỏ/), 'trừ khe còn quá nhỏ');
  eq(M.tinh(M.chuanHoa({ rong: 1000 }), XF55, {}).o, [], 'có lỗi → không có ô');
});

T('Cảnh báo kích thước', () => {
  const c = (v, gh) => M.tinh(M.chuanHoa(v), XF55, gh ? { gioi_han: gh } : {}).canh_bao;
  ok(co(c({ rong: 1000, cao: 1400, chinh: { kieu: 'quay' } }), /Cánh mở quay phần chính rộng khoảng 938 > 800/), 'cánh sổ quá rộng');
  ok(co(c({ rong: 2400, cao: 2200, loai: 'cua_di', chinh: { kieu: 'quay2' } }), /Cánh cửa đi phần chính rộng khoảng 1169 > 1000/), 'cánh cửa đi quá rộng');
  eq(c({ rong: 1400, cao: 2200, loai: 'cua_di', chinh: { kieu: 'quay2' } }), [], 'cửa đi 1400×2200 không cảnh báo');
  ok(co(c({ rong: 3000, cao: 2400 }), /Kính cố định phần chính khoảng 6,87 m²/), 'kính fix quá lớn');
  ok(co(c({ rong: 6200, cao: 2400, chinh: { kieu: 'fix', so: 4 } }), /vượt chiều dài cây nhôm 5800/), 'khung dài hơn cây nhôm');
  ok(co(c({ rong: 900, cao: 2200, chinh: { kieu: 'quay' } }), /nếu là cửa đi thì đổi Loại/), 'cửa sổ cao như cửa đi');
  ok(co(c({ rong: 2400, cao: 2700, loai: 'cua_di', chinh: { kieu: 'quay2' }, trai: { rong: 500 }, phai: { rong: 500 } }), /vách bên cũng không có thanh/), 'cửa đi 3 cạnh có vách bên');
  ok(co(c({ rong: 1400, cao: 1200, chinh: { kieu: 'lua', canh: 2, so: 3 } }), /chỉ vẽ 1 ô/), 'lùa bỏ qua số ô');
  ok(!co(c({ rong: 1000, cao: 1400, chinh: { kieu: 'quay' } }, { quay_so: { rong_max: 1000 } }), /rộng khoảng/), 'đổi giới hạn → hết cảnh báo');
  ok(co(c({ rong: 600, cao: 1000, chinh: { kieu: 'quay2' } }), /< 350 — khó lắp phụ kiện/), 'cánh quá hẹp');
});

T('Mô tả bằng chữ', () => {
  eq(M.moTa(M.apMau({}, M.timMau('D2QF'))), 'Cửa đi mở quay 2 cánh + ô thoáng 500 + vách trái 500 + vách phải 500', 'D2QF');
  eq(M.moTa(M.apMau({}, M.timMau('S4L'))), 'Cửa sổ lùa 4 cánh', 'S4L');
  eq(M.moTa(M.apMau({}, M.timMau('DX6'))), 'Cửa đi xếp trượt 3+3', 'DX6');
});

T('Áp mẫu giữ thông tin đơn', () => {
  const m = M.apMau({ ky_hieu: 'D1', so_luong: 2, vi_tri: 'P.khách', rong: 1550, cao: 2650, he_nhom: 151076 }, M.timMau('D2QT'), null, true);
  eq([m.ky_hieu, m.so_luong, m.vi_tri, m.rong, m.cao, m.he_nhom, m.ma_mau, m.loai, m.tren.cao], ['D1', 2, 'P.khách', 1550, 2650, 151076, 'D2QT', 'cua_di', 500], 'giữ ký hiệu, kích thước');
  const n = M.apMau({ rong: 1550, cao: 2650 }, M.timMau('S2L'));
  eq([n.rong, n.cao, n.tren.cao], [1400, 1200, 0], 'không giữ kích thước → lấy của mẫu, bỏ ô trên cũ');
  eq([M.apMau({ kinh: ' KINH  8.38TS ' }, M.timMau('S2L')).kinh, M.chuanHoa({}).kinh, M.tinh(M.apMau({ kinh: 'KINH 8.38TS' }, M.timMau('V1')), {}, {}).kinh], ['KINH 8.38TS', '', 'KINH 8.38TS'], 'loại kính đi theo cấu hình sang kế hoạch vẽ; đổi mẫu vẫn giữ');
});

T('Dán bảng từ Excel', () => {
  const r = M.docBang('Ký hiệu\tMẫu\tRộng\tCao\tSL\tÔ thoáng\tVị trí\tGhi chú\nD1\tD2QT\t1600\t2700\t1\t550\tPhòng khách\tmở trong\nS1\ts2l\t1.400\t1200\t4\t\tPhòng ngủ\t\nX\tD2Q\t\t2200\t1\n\nS2\tcửa sổ 2 cánh mở quay\t1200\t1400\t2');
  eq(r.dong.length, 3, '3 dòng hợp lệ');
  eq(r.bo_qua.map((b) => b.so_dong + ':' + b.ly_do), ['4:thiếu rộng hoặc cao'], '1 dòng bỏ qua, ghi lý do');
  eq([r.dong[0].ky_hieu, r.dong[0].ma_mau, r.dong[0].rong, r.dong[0].cao, r.dong[0].tren_cao, r.dong[0].vi_tri, r.dong[0].ghi_chu], ['D1', 'D2QT', 1600, 2700, 550, 'Phòng khách', 'mở trong'], 'dòng 1');
  eq([r.dong[1].ma_mau, r.dong[1].rong, r.dong[1].so_luong], ['S2L', 1400, 4], 'mã thường → hoa, 1.400 → 1400');
  eq([r.dong[2].ma_mau, !!r.dong[2].can_chon_mau], ['S2Q', false], 'đoán mẫu từ chữ mô tả');
  const k = M.docBang('D1;D2Q;1400;2200;2\nD2;???;900;2200;1');
  eq([k.dong.length, k.dong[0].so_luong, k.dong[1].can_chon_mau, k.dong[1].mau_goc], [2, 2, true, '???'], 'không tiêu đề, phân cách ; — mẫu lạ thì đánh dấu');
  const c = M.docBang('Rộng\tCao\tKý hiệu\n900\t2200\tD9');
  eq([c.dong[0].ky_hieu, c.dong[0].rong, c.dong[0].can_chon_mau], ['D9', 900, true], 'cột đảo thứ tự, thiếu cột mẫu');
  eq(M.docBang('').dong, [], 'rỗng');
  // cột Kính: theo tiêu đề, hoặc cột thứ 9 khi không có tiêu đề
  const g = M.docBang('Ký hiệu\tMẫu\tRộng\tCao\tKính\nD1\tD2Q\t1400\t2200\t kinh  8.38ts \nD2\tD2Q\t1400\t2200\t');
  eq([g.dong[0].kinh, g.dong[1].kinh], ['kinh 8.38ts', ''], 'đọc cột Kính, gọn khoảng trắng, để trống = mặc định của hệ');
  eq(M.docBang('S1;S2L;1400;1200;2;;P.ngủ;;KINH HOP 19MM').dong[0].kinh, 'KINH HOP 19MM', 'không tiêu đề → cột thứ 9');
});

T('Đoán mẫu từ chữ', () => {
  const d = (s) => { const m = M.doanMau(s); return m ? m.ma : null; };
  eq([d('Cửa đi 2 cánh mở quay'), d('cửa đi 4 cánh mở quay có ô thoáng'), d('cửa sổ lùa 4 cánh'), d('cua di lua 3 canh'), d('cửa sổ mở hất'), d('xếp trượt 6 cánh'), d('vách kính cố định'), d('cái gì đó')], ['D2Q', 'D4QT', 'S4L', 'D3L', 'S1H', 'DX6', 'V1', null], 'các câu thường gặp');
  eq(d('Cửa sổ lùa 2 cánh'), 'S2L', 'trùng tên mẫu');
});

T('Xuất CSV', () => {
  const s = M.xuatCsv([{ cau_hinh: M.chuanHoa({ ky_hieu: 'D1', ma_mau: 'D2QT', ten: 'Cửa đi; 2 cánh', rong: 1600, cao: 2700, so_luong: 2, tren: { cao: 500 }, ghi_chu: 'a "b"', kinh: 'KINH 8.38TS' }), trang_thai: 'da_luu' }]);
  ok(s.charCodeAt(0) === 0xfeff, 'có BOM');
  eq(s.split('\r\n')[0].slice(1), 'Ký hiệu;Mẫu;Tên mẫu;Rộng;Cao;SL;Ô thoáng;Vị trí;Ghi chú;Kính;Trạng thái;Diện tích (m²);Thành tiền;Giá vốn;Lãi', 'tiêu đề có cột Kính và giá');
  eq(s.split('\r\n')[1], 'D1;D2QT;"Cửa đi; 2 cánh";1600;2700;2;500;;"a ""b""";KINH 8.38TS;Đã lưu;;;;', 'dòng dữ liệu, thoát ký tự (chưa có giá → để trống)');
  const s2 = M.xuatCsv([{ cau_hinh: M.chuanHoa({ ky_hieu: 'S1', rong: 1400, cao: 1200 }), trang_thai: 'cho', gia: { tong: 6431800, dien_tich: 3.36 } }]);
  ok(/;3,36;6431800;;\r\n$/.test(s2), 'có giá → diện tích, thành tiền', s2);
});

T('Gộp cài đặt cũ với mặc định', () => {
  const c = M.gopCaiDat({ khe: { cua_di: { cao: 0 } }, lam_tron: 0, gioi_han: { quay_so: { rong_max: 900 } }, he_nhom_theo_mau: { D2Q: 151076 } });
  eq([c.khe.cua_di.cao, c.khe.cua_di.rong, c.khe.cua_so.rong, c.lam_tron, c.gioi_han.quay_so.rong_max, c.gioi_han.quay_so.cao_max, c.gioi_han.lua.rong_max, c.he_nhom_theo_mau.D2Q, c.chia_deu], [0, 10, 10, 0, 900, 1600, 1500, 151076, 'theo_pm'], 'giữ cái đã đổi, bù cái thiếu');
  eq(M.gopCaiDat(null).lam_tron, 1, 'null → mặc định');
  ok(M.gopCaiDat({}).gioi_han !== M.GIOI_HAN, 'là bản sao, không dùng chung');
});

T('Xem trước SVG', () => {
  const k = M.tinh(M.apMau({}, M.timMau('D2QF')), { khung: 47.2, do: 37.4 }, {});
  const s = M.veSvg(k, { rong: 360 });
  ok(/>2400</.test(s) && />2700</.test(s) && />500</.test(s) && />1400</.test(s) && />2200</.test(s), 'ghi đủ kích thước tổng và chuỗi');
  ok(s.indexOf('NaN') < 0 && s.indexOf('undefined') < 0, 'không có NaN / undefined');
  const nho = M.veSvg(k, { rong: 64, cao_max: 54, co_kt: false });
  ok(nho.indexOf('<text') < 0, 'hình nhỏ không có chữ');
  ok(/Nhập rộng × cao/.test(M.veSvg(M.tinh(M.chuanHoa({}), {}, {}))), 'chưa nhập → lời nhắc');
  const t = M.veSvg(M.tinh(Object.assign(M.apMau({}, M.timMau('S1Q')), { mo: 'trong' }), XF55, {}));
  ok(t.indexOf('stroke-dasharray="4 3"') < 0, 'mở trong → nét liền');
});

T('Báo giá', () => {
  eq([M.tien(9940300), M.tien(0), M.tien(1234.6), M.tien(-5000)], ['9.940.300', '0', '1.235', '-5.000'], 'định dạng tiền');
  const ds = [
    { cau_hinh: M.apMau({ ky_hieu: 'D1', so_luong: 1, vi_tri: 'P.khách' }, M.timMau('D2QT')), gia: { tong: 9940300, dien_tich: 4.32, so_luong: 1, he_nhom: 'XINGFA-55 Cửa đi', kinh: 'KINH 6.38TS' } },
    { cau_hinh: M.apMau({ ky_hieu: 'S1', so_luong: 2 }, M.timMau('S2L')), gia: { tong: 6431800, dien_tich: 3.36, so_luong: 2 } },
    { cau_hinh: M.apMau({ ky_hieu: 'V1' }, M.timMau('V1')) },
  ];
  const b = M.bangBaoGia(ds, { vat: 8 });
  eq([b.dong.length, b.tong, b.thieu, b.dien_tich, b.dong[0].don_gia_m2, b.vat, b.tong_vat], [2, 16372100, ['V1'], 7.68, 2300995, 1309768, 17681868], 'cộng, đơn giá/m², VAT, dòng chưa có giá');
  const html = M.htmlBaoGia(ds, { cong_ty: 'MỘT NHÀ <test>', vat: 0 }, { khach: 'Anh A', cong_trinh: 'Nhà phố' });
  ok(/BÁO GIÁ CỬA NHÔM KÍNH/.test(html) && /MỘT NHÀ &lt;test&gt;/.test(html) && /Anh A/.test(html) && /16\.372\.100/.test(html) && /chưa gồm VAT/.test(html) && /Chưa có giá: V1/.test(html), 'trang báo giá đủ thông tin, thoát ký tự');
  ok((html.match(/<svg/g) || []).length === 2, 'mỗi dòng có hình cửa');
});

T('Giá vốn và lãi theo bảng giá xưởng', () => {
  const gia = { tong: 6399600, von: [{ loai: 'profile', ma: 'XF-C3209', ten: 'KHUNG', sl: 4.812, gia_wc: 190000 }, { loai: 'profile', ma: 'XF-C3202', ten: 'CANH', sl: 8.0381, gia_wc: 190000 }, { loai: 'glass', ma: 'KINH 6.38TS', ten: 'KINH', sl: 1.3827, gia_wc: 210000 }, { loai: 'addon', ma: 'SX-LD', ten: 'SX', sl: 2.2, gia_wc: 200000 }] };
  const a = M.laiBo(gia, {});
  eq([a.von, a.lai, a.kg_nhom], [Math.round(12.8501 * 190000 + 1.3827 * 210000 + 2.2 * 200000), 6399600 - Math.round(12.8501 * 190000 + 1.3827 * 210000 + 2.2 * 200000), 12.85], 'chưa đặt giá → theo giá vốn WindoorCraft');
  const b = M.laiBo(gia, { nhom_kg: 120000, theo_ma: { 'XF-C3202': 125000, 'KINH 6.38TS': 180000 } });
  eq(b.von, Math.round(4.812 * 120000 + 8.0381 * 125000 + 1.3827 * 180000 + 2.2 * 200000), 'nhôm chung + giá riêng theo mã ghi đè');
  ok(b.lai > 0 && b.pt > 30, 'lãi dương, % theo giá bán', b);
  eq(M.laiBo({ tong: 1 }, {}), null, 'chưa có số bóc tách → null');
  const gv = M.ghiMaDaGap({}, gia.von);
  eq(Object.keys(gv.da_gap), ['XF-C3209', 'XF-C3202', 'KINH 6.38TS', 'SX-LD'], 'nhớ mã đã gặp');
  ok(/;6399600;\d+;-?\d+\r\n$/.test(M.xuatCsv([{ cau_hinh: M.chuanHoa({ ky_hieu: 'X', rong: 1, cao: 1 }), gia: Object.assign({ dien_tich: 2.16 }, gia) }], { nhom_kg: 120000 })), 'CSV có giá vốn, lãi');
});

T('Kính hộp các loại & kính hộp nan hoa: bảng giá, đọc tin nhắn, tên kính, hình vẽ nan hoa, khớp tên WindoorCraft', () => {
  const ma = (t) => M.timKinhChuan(t, {}).ma;
  eq(['Kính hộp nan hoa 5-9-5mm', 'kinh hop low-e', 'Kính hộp 5-12-5mm', 'Kính hộp an toàn 6.38-9-5mm', 'KINH HOP 19MM', 'Kính hộp 5-9-5mm', 'Kính cường lực 12mm', 'Kính cường lực 10mm', 'Kính dán an toàn 10.38mm', 'KINH 8.38TS', 'Kính cường lực 8mm', 'KINH 6.38TS'].map(ma),
    ['KHOP19+NAN', 'KHOP-LOWE', 'KHOP19', 'KHOP-AT', 'KHOP19', 'KHOP19', 'CL12', 'CL10', 'K1038', 'K838', 'CL8', 'K638'], 'dò đúng loại kính trong bảng giá (kính hộp thường, an toàn, Low-E, nan hoa)');
  eq(['Kính hộp cường lực 16mm (5+6A+5)', 'KINH HOP 16MM', 'Kính hộp dán 2 mặt 21.76mm', 'Kính hộp cường lực 6.38-9-5mm', 'Kính dán mờ 6.38mm', 'Kính mờ 6.38mm', 'Kính phản quang 8mm', 'Kính hộp cường lực nan đồng 5-9-5mm', 'kính hộp nan trang trí'].map(ma),
    ['KHOP16CL', 'KHOP16', 'KHOP-DAN', 'KHOP-ATCL', 'K638M', 'K638M', 'KPQ8', 'KHOP19CL+NAN', 'KHOP19+NAN'], 'kính hộp 16 / cường lực / dán 2 mặt, kính mờ, phản quang; nan đồng = nan trang trí = nan hoa');
  eq(M.KINH_CHUAN.filter((k) => k.nhom !== 'nan').filter((k) => ma(k.ten) !== k.ma).map((k) => k.ma), [], 'tên mỗi loại trong bảng giá dò ra đúng chính nó');
  eq(['don', 'hop', 'nan'].map((n) => M.KINH_CHUAN.filter((k) => k.nhom === n).length > 0), [true, true, true], 'bảng giá chia nhóm: kính đơn, kính hộp, nan hoa');
  const k19 = M.timKinhChuan('Kính hộp 5-9-5mm', {}), k19n = M.timKinhChuan('Kính hộp nan hoa 5-9-5mm', {}), nan = M.KINH_CHUAN.filter((k) => k.ma === 'NAN')[0];
  eq([k19.gia_von_m2, k19n.gia_von_m2, k19n.gia_ban_m2], [550000, 550000 + nan.gia_von_m2, k19.gia_ban_m2 + nan.gia_ban_m2], 'kính hộp 19mm = 550.000 đ/m² (bảng giá Kính Thăng Long); nan hoa cộng thêm');
  const cdr = { gia_von: { theo_kinh: { NAN: { gia_von_m2: 420000 }, KHOP19: { gia_von_m2: 500000 } } } };
  eq(M.timKinhChuan('Kính hộp nan hoa 5-9-5mm', cdr).gia_von_m2, 920000, 'giá xưởng tự sửa ở Cài đặt (kính hộp + nan) được dùng');
  const s2 = (kinh) => M.uocTinhBo(M.apMau({ rong: 1200, cao: 1400, kinh: kinh }, M.timMau('S2Q')), {});
  ok(s2('Kính hộp nan hoa 5-9-5mm').von_kinh > s2('Kính hộp 5-9-5mm').von_kinh && s2('Kính hộp 5-9-5mm').von_kinh > s2('Kính dán an toàn 6.38mm').von_kinh, 'giá ước tính: nan hoa > kính hộp > kính dán');
  // đọc tin nhắn: loại kính trong câu → ô Kính, không lẫn vào vị trí
  const z0 = M.docTinZaloKhach('D1 D2QT 1600x2700 Phòng khách\nCửa sổ phòng ngủ 1200x1400\nS3 1000x1200 WC\nCửa sổ bếp 1400x1400\nCửa sổ phòng thờ 900x1200');
  const z = M.docTinZaloKhach('D1 D2QT 1600x2700 Phòng khách kính hộp nan hoa\nCửa sổ phòng ngủ 1200x1400 kính hộp 5+9A+5\nS3 1000x1200 WC, kính cường lực 8 ly\nCửa sổ bếp 1400x1400\nCửa sổ phòng thờ 900x1200 kinh hop co nan hoa');
  eq(z.map((c) => c.kinh || ''), ['Kính hộp nan hoa 5-9-5mm', 'Kính hộp 5-9-5mm', 'Kính cường lực 8mm', '', 'Kính hộp nan hoa 5-9-5mm'], 'nhận loại kính từng dòng (có dấu / không dấu)');
  eq(z.map((c) => c.vi_tri), z0.map((c) => c.vi_tri), 'vị trí không dính chữ kính');
  eq(z.map((c) => c.ma_mau), z0.map((c) => c.ma_mau), 'mẫu cửa đoán như cũ');
  const zc = M.docTinZaloKhach('Cửa sổ 1200x1400\nCửa đi 900x2200 kính cường lực 10mm\nTất cả kính hộp nan hoa nhé');
  eq(zc.map((c) => c.kinh), ['Kính hộp nan hoa 5-9-5mm', 'Kính cường lực 10mm'], 'dòng chỉ ghi loại kính → áp cho các cửa chưa ghi kính');
  const zn = M.docTinZaloKhach('Cửa sổ phòng ngủ 1200x1400 kính hộp cường lực nan đồng vàng hồng kiểu Pháp\nCửa sổ phòng ngủ 1200x1400 kinh hop nan trang tri den nham chu thap\nCửa sổ phòng ngủ 1200x1400');
  eq(zn.map((c) => c.kinh || ''), ['Kính hộp cường lực nan hoa vàng hồng kiểu Pháp 5-9-5mm', 'Kính hộp nan hoa đen nhám kiểu chữ thập 5-9-5mm', ''], 'nhận màu nan (vàng hồng, đen nhám…) và kiểu nan (kiểu Pháp, chữ thập)');
  eq(zn.map((c) => c.vi_tri), [zn[2].vi_tri, zn[2].vi_tri, zn[2].vi_tri], 'màu / kiểu nan không lẫn vào vị trí');
  const zm = M.docTinZaloKhach('S1 600x800 WC kính mờ\nS2 600x800 WC kinh dan mo 6.38\nS3 2000x2400 mặt tiền kính phản quang 10 ly\nS4 2000x2400 mặt tiền');
  eq(zm.map((c) => c.kinh || ''), ['Kính dán mờ 6.38mm', 'Kính dán mờ 6.38mm', 'Kính phản quang 10mm', ''], 'nhận kính mờ (WC) và kính phản quang');
  eq(zm.map((c) => c.vi_tri), [zm[0].vi_tri, zm[0].vi_tri, zm[3].vi_tri, zm[3].vi_tri], 'chữ "kính mờ" / "phản quang" không lẫn vào vị trí');
  eq([M.timKinhChuan('Kính phản quang 10mm', {}).ma, M.timKinhChuan('Kính dán mờ 6.38mm', {}).ma], ['KPQ8', 'K638M'], 'tính giá đúng nhóm');
  // tên kính kỹ thuật WindoorCraft → tên đẹp trên báo giá
  eq([M.lamDepTenKinh('KINH HOP 5-9-5 NAN HOA'), M.lamDepTenKinh('KINH HOP 19MM'), M.lamDepTenKinh('KINH HOP LOW-E 5-9-5')], ['Kính hộp nan hoa 5-9-5mm', 'Kính hộp cách âm 19mm', 'Kính hộp Low-E 5-9-5mm'], 'tên đẹp kính hộp nan hoa / Low-E');
  // khoá so tên: tên tiếng Việt ↔ mã kỹ thuật WindoorCraft
  eq([M.khoaKinh('Kính hộp 5-9-5mm'), M.khoaKinh('Kính cường lực 8mm'), M.khoaKinh('Kính dán an toàn 8.38mm'), M.khoaKinh('8.38')], [M.khoaKinh('KINH HOP 19MM'), M.khoaKinh('KINH 8CL'), M.khoaKinh('KINH 8.38TS'), ''], 'cùng loại kính → cùng khoá; không rõ loại → không đoán');
  ok(M.khoaKinh('Kính hộp nan hoa 5-9-5mm') !== M.khoaKinh('KINH HOP 19MM') && M.khoaKinh('Kính hộp nan hoa 5-9-5mm') === M.khoaKinh('KINH HOP 5-9-5 NAN HOA'), 'nan hoa không lẫn với kính hộp trơn');
  // hình vẽ: kính nan hoa có nan trên cả ô cố định lẫn cánh
  const hinh = (ma_mau, kinh) => M.veSvg(M.tinh(M.chuanHoa(M.apMau({ rong: 1800, cao: 2200, kinh: kinh }, M.timMau(ma_mau)))), { rong: 300, cao_max: 300 });
  ok(/class="svg-nan"/.test(hinh('S2Q', 'Kính hộp nan hoa 5-9-5mm')) && /class="svg-nan"/.test(hinh('V1', 'Kính hộp nan hoa 5-9-5mm')), 'vẽ nan hoa trên cánh và ô cố định');
  ok(!/svg-nan/.test(hinh('S2Q', 'Kính hộp 5-9-5mm')), 'kính hộp trơn không vẽ nan');
  // nan thật: màu vàng gold mặc định, hoa trang trí ở mối giao; chọn màu / kiểu theo tên kính
  const h0 = hinh('S2Q', 'Kính hộp nan hoa 5-9-5mm');
  ok(/class="svg-nan"[^>]*fill="#c9a43a"/.test(h0) && /class="svg-hoa-nan"/.test(h0), 'mặc định nan vàng gold, có hoa ở mối giao');
  ok(/class="svg-nan"[^>]*fill="#d6a08c"/.test(hinh('S2Q', 'Kính hộp nan hoa vàng hồng 5-9-5mm')) && /class="svg-nan"[^>]*fill="#25282c"/.test(hinh('S2Q', 'Kính hộp nan hoa đen nhám 5-9-5mm')), 'nan vàng hồng / đen');
  const dem = (svg) => (svg.match(/class="svg-hoa-nan"/g) || []).length;
  eq([dem(hinh('V1', 'Kính hộp nan hoa chữ thập 5-9-5mm')), dem(hinh('V1', 'Kính hộp nan hoa kiểu viền 5-9-5mm')), dem(hinh('V1', 'Kính hộp nan hoa kiểu Pháp 5-9-5mm')) === dem(hinh('V1', 'Kính hộp nan hoa 5-9-5mm'))], [1, 4, true], 'chữ thập: 1 hoa giữa ô; kiểu viền: 4 hoa ở 4 góc');
});

T('Phụ kiện Khoá · Bản lề · Chốt · Bánh xe và Giá vốn Nhôm các hệ (v0.4.0)', () => {
  // 1. Cửa đi 2 cánh mở quay (D2Q, SL=2) -> Khoá đa điểm + 6 bản lề 4D/bộ + 2 chốt âm/bộ
  const cD2 = M.apMau({ ky_hieu: 'D1', so_luong: 2 }, M.timMau('D2Q'));
  const pkD2 = M.tinhPhuKienBo(cD2, {});
  const mapD2 = Object.fromEntries(pkD2.items.map((x) => [x.ma, x.sl]));
  eq([mapD2['PK-KDD'], mapD2['PK-BL4D'], mapD2['PK-CA']], [2, 12, 4], 'SL 2 bộ D2Q: 2 bộ khoá đa điểm, 12 bản lề 4D, 4 chốt âm');
  // Đổi sang khoá đơn điểm
  const pkKD1 = M.tinhPhuKienBo(Object.assign({}, cD2, { kieu_khoa: 'don_diem' }), {});
  const mapKD1 = Object.fromEntries(pkKD1.items.map((x) => [x.ma, x.sl]));
  eq([mapKD1['PK-KD1'], !!mapKD1['PK-KDD']], [2, false], 'đổi sang khoá đơn điểm PK-KD1');
  // 2. Cửa sổ mở hất (S1H) -> Tay nắm cửa sổ + 1 cặp bản lề A + 1 cặp thanh chống gió
  const pkS1H = M.tinhPhuKienBo(M.apMau({ so_luong: 1 }, M.timMau('S1H')), {});
  const mapS1H = Object.fromEntries(pkS1H.items.map((x) => [x.ma, x.sl]));
  eq([mapS1H['PK-TNS'], mapS1H['PK-BLA'], mapS1H['PK-CG']], [1, 1, 1], 'S1H: 1 tay nắm đa điểm + 1 cặp bản lề A + 1 cặp chống gió');
  // 3. Cửa sổ lùa 2 cánh (S2L) -> 2 chốt sập + 4 bánh xe
  const pkS2L = M.tinhPhuKienBo(M.apMau({ so_luong: 1 }, M.timMau('S2L')), {});
  const mapS2L = Object.fromEntries(pkS2L.items.map((x) => [x.ma, x.sl]));
  eq([mapS2L['PK-CSL'], mapS2L['PK-BXS']], [2, 4], 'S2L: 2 chốt sập + 4 bánh xe cửa sổ lùa');
  // 4. Vách kính cố định (V1) -> Không dùng khoá/bản lề
  const pkV1 = M.tinhPhuKienBo(M.apMau({ so_luong: 1 }, M.timMau('V1')), {});
  eq(pkV1.khoa_va_phu_kien.length, 0, 'Vách cố định không có khoá/bản lề');
  // 5. Ước tính nhanh 1 bộ & Tổng hợp cả danh sách theo hệ nhôm + phụ kiện
  const cdRieng = { gia_von: { theo_he: { 'XF55-DI': { gia_von_kg: 120000 } }, phu_kien: { 'PK-KDD': { gia_von: 300000 } } } };
  const uoc = M.uocTinhBo(cD2, cdRieng);
  ok(uoc.tong > uoc.tong_von && uoc.lai > 0 && uoc.kg_nhom > 0 && uoc.gia_von_kg === 120000, 'ước tính nhanh bộ cửa có đủ kg nhôm, giá vốn nhôm 120k/kg, giá bán và lãi');
  const ds = [
    { cau_hinh: cD2 },
    { cau_hinh: M.apMau({ ky_hieu: 'S1', so_luong: 3 }, M.timMau('S2L')) },
  ];
  const th = M.tongHopPhuKienVaNhom(ds, {});
  eq([th.tong_bo, th.he_nhom.length >= 2, th.phu_kien.some((x) => x.ma === 'PK-KDD' && x.sl === 2), th.phu_kien.some((x) => x.ma === 'PK-BL4D' && x.sl === 12)], [5, true, true, true], 'tổng hợp đúng 5 bộ cửa, tách theo hệ nhôm và cộng dồn phụ kiện khoá');
  const htmlBg = M.htmlBaoGia(ds.map((d) => ({ cau_hinh: d.cau_hinh, gia: M.uocTinhBo(d.cau_hinh, {}) })), {}, { khach: 'Anh Bảo' });
  ok(/Phụ kiện khoá/.test(htmlBg) && /Bảng kê Phụ kiện Khoá/.test(htmlBg) && /Bộ khoá tay gạt đa điểm/.test(htmlBg), 'báo giá in đủ cột Phụ kiện khoá và bảng tổng hợp phụ kiện');
  // 6. Hãng phụ kiện Kinlong / 3H / Cmech (v0.4.1)
  const pk3H = M.tinhPhuKienBo(Object.assign({}, cD2, { hang_pk: '3H' }), {});
  const pkCmech = M.tinhPhuKienBo(Object.assign({}, cD2, { hang_pk: 'CMECH' }), {});
  ok(/\[3H\]/.test(pk3H.tom_tat) && pk3H.tong_ban > pkD2.tong_ban, 'Phụ kiện 3H có nhãn [3H] và đơn giá nhỉnh hơn Kinlong');
  ok(/\[Cmech\]/.test(pkCmech.tom_tat) && pkCmech.tong_ban > pk3H.tong_ban * 2, 'Phụ kiện Cmech cao cấp có nhãn [Cmech] và giá cao hơn hẳn 3H/Kinlong');
  // 7. Đọc số tiền bằng chữ & Công cụ xuất báo giá gửi khách (v0.4.2)
  eq(M.docSoTien(16372100), 'Mười sáu triệu ba trăm bảy mươi hai nghìn một trăm đồng chẵn.', 'đọc số tiền bằng chữ chuẩn tiếng Việt');
  ok(/copyZalo\(\)/.test(htmlBg) && /taiWord\(\)/.test(htmlBg) && /taiHtml\(\)/.test(htmlBg) && /Số tiền viết bằng chữ/.test(htmlBg), 'trang báo giá có đủ nút Copy gửi Zalo, Xuất Word, Tải file HTML, In PDF và Số tiền bằng chữ');
  // 8. Báo giá Khổ Ngang (A4 Landscape), hình phần mềm & Chiều mở ra ngoài / vào trong (v0.4.3)
  eq([M.tenChieuMo(cD2).kieu_mo, M.tenChieuMo(Object.assign({}, cD2, { mo: 'trong' })).kieu_mo, M.tenChieuMo(M.apMau({}, M.timMau('S2L'))).kieu_mo], ['ngoai', 'trong', 'lua'], 'nhận diện đúng chiều mở ra ngoài, mở vào trong, mở trượt');
  ok(/@page\{size:A4 landscape/.test(htmlBg) && /Mở quay ra ngoài/.test(htmlBg) && /Mở trượt \(lùa\)/.test(htmlBg) && /doiChieuMoDong/.test(htmlBg), 'báo giá mặc định Khổ Ngang A4 Landscape và ghi rõ Chiều mở');
  // 9. Tin nhắn Zalo kèm Link Online & Chế độ Báo giá Online gửi khách (v0.4.4)
  const dsGia = ds.map((d) => ({ cau_hinh: d.cau_hinh, gia: M.uocTinhBo(d.cau_hinh, {}) }));
  const tinZalo = M.taoTinZalo(dsGia, {}, { khach: 'Anh Bảo', cong_trinh: 'Biệt thự Sơn La', link_online: 'https://sxnhom.motnha.vn/bg/BG261216-abc123' });
  ok(/Anh Bảo/.test(tinZalo) && /Biệt thự Sơn La/.test(tinZalo) && /https:\/\/sxnhom\.motnha\.vn\/bg\/BG261216-abc123/.test(tinZalo) && /Chiều mở:/.test(tinZalo), 'M.taoTinZalo tạo đúng nội dung tóm tắt kèm chiều mở và Link Online');
  const htmlKhach = M.htmlBaoGia(dsGia, {}, { khach: 'Anh Bảo', che_do_khach: true });
  require('../src/mnwd-sanxuat.js');
  const htmlQr = M.htmlBaoGia(dsGia, {}, { khach: 'Anh Bảo' });
  ok(!/qrserver/.test(htmlQr) && htmlQr.includes('var qrSvg=function qrSvg('), 'trang Báo giá vẽ QR Link Online ngay trong trang, không gọi trang tạo QR bên ngoài');
  ok(/BÁO GIÁ ONLINE/.test(htmlKhach) && !/id="khach-bg" contenteditable="true"/.test(htmlKhach) && /hop-zalo-bg/.test(htmlBg) && /chepVaoClipboard/.test(htmlBg), 'chế độ khách khoá sửa chữ và trang báo giá có hộp thoại Copy Zalo + tạo Link Online');
  // 10. Layout in ấn Full-Bleed Khổ Ngang & làm sạch tên hệ nhôm (v0.4.5)
  eq(M.lamDepTenHe('XINGFA-55-Vách kính cố định (kết hợp khung đảo chiều-Cánh mở ra ngoài)', cD2), 'Nhôm Xingfa hệ 55 — Cửa đi mở quay', 'làm sạch tên hệ nhôm dài dòng từ WindoorCraft');
  const htmlPlaceholder = M.htmlBaoGia(dsGia, { sdt: '[điền số điện thoại]', dia_chi: '[điền địa chỉ xưởng]' }, { khach: 'Anh Bảo' });
  ok(/0944\.886\.989/.test(htmlPlaceholder) && !/\[điền số điện thoại\]/.test(htmlPlaceholder) && /print-color-adjust:exact/.test(htmlPlaceholder) && /margin:0/.test(htmlPlaceholder), 'tự thay SĐT placeholder và bật in màu chuẩn khổ ngang tràn viền');
  // 11. Bảng màu nhôm trực quan & bản vẽ Vector CAD cắt góc 45 độ + ánh kính (v0.4.6)
  ok(Array.isArray(M.BANG_MAU_NHOM) && M.BANG_MAU_NHOM.length >= 6 && /doiMauNhomBg/.test(htmlBg) && /svg-khung/.test(htmlBg) && /paint-order="stroke"/.test(htmlBg), 'báo giá hỗ trợ đổi màu nhôm trực tiếp trên bản vẽ CAD và chữ kích thước chống đè nét');
  // 12. Làm đẹp mã kính/hệ nhôm, sửa lỗi dính chữ Phủ bì (mm)mm, Copy Ảnh Báo Giá gửi Zalo & giao diện Mobile (v0.4.7)
  eq([M.lamDepTenKinh('KINH 6.38TS'), M.lamDepTenKinh('KINH 8CL'), M.lamDepTenHe('XINGFA-55-CỬA SỔ LÙA 55(LÙA 3 CÂY)')], ['Kính dán an toàn 6.38mm', 'Kính cường lực 8mm', 'Nhôm Xingfa hệ 55 — Cửa sổ lùa (3 ray)'], 'làm đẹp mã kính kỹ thuật và tên hệ cửa sổ lùa 3 ray');
  ok(!/Phủ bì \(mm\)mm/.test(tinZalo) && !/nhìn từ ngoài — nét đứt/.test(tinZalo) && /copyAnhZalo/.test(htmlBg) && /veBaoGiaCanvas/.test(htmlBg) && /og:title/.test(htmlBg) && /max-width:820px/.test(htmlBg), 'tin nhắn Zalo sạch đẹp, hỗ trợ Copy Ảnh Báo Giá PNG vào Zalo và giao diện Mobile Card');
  // 13. Thước Lỗ Ban 52.2cm, Gợi ý chỉnh số Đỏ, VietQR Đặt cọc & So sánh 3 Phương án Giá (v0.5.1)
  eq([M.traLoBan(522 * 2 + 20).tot, M.traLoBan(522 * 2 + 20).cung_lon, M.traLoBan(522 * 2 + 90).tot, M.traLoBan(522 * 2 + 90).cung_lon], [true, 'Quý Nhân', false, 'Hiểm Họa'], 'tra thước Lỗ Ban 52.2cm đúng cung Quý Nhân (Đỏ) và Hiểm Họa (Đen)');
  const cXau = M.apMau({ rong: 1250, cao: 2220 }, M.timMau('D2Q'));
  const goiDep = M.goiYLoBanDep(cXau);
  ok(goiDep.thong_thuy.ca_hai_tot && goiDep.thong_thuy.lb_rong.tot && goiDep.thong_thuy.lb_cao.tot, 'M.goiYLoBanDep tự động tìm kích thước phủ bì gần nhất để cả Rộng & Cao thông thủy vào cung Đỏ');
  const ss3 = M.soSanh3PhuongAn(dsGia, { bao_gia_khach: 'Anh Bảo' });
  eq(ss3.goi.map((g) => g.ma), ['tiet_kiem', 'tieu_chuan', 'cao_cap'], 'M.soSanh3PhuongAn trả đủ 3 gói Tiết kiệm, Tiêu chuẩn, Cao cấp');
  ok(ss3.goi[0].tong_ban < ss3.goi[1].tong_ban && ss3.goi[2].tong_ban > ss3.goi[1].tong_ban && /SO SÁNH 3 PHƯƠNG ÁN/.test(ss3.tin_zalo), 'giá 3 phương án tăng dần hợp lý và có tin nhắn Zalo so sánh');
  ok(/khung-qr-coc/.test(htmlBg) && /moCauHinhQr/.test(htmlBg) && /TT:/.test(htmlBg), 'báo giá tích hợp VietQR đặt cọc và kích thước Thông thủy Lỗ Ban');
  // 14. Thư viện Combo Cửa Mẫu theo Công trình & Cảnh báo Kỹ thuật Chống Xệ Cánh / Áp Lực Gió (v0.5.3)
  eq(M.COMBO_CONG_TRINH.map((c) => c.ma), ['NHA_ONG_3T', 'BIET_THU_2T', 'CAP4_HOMESTAY'], 'có đủ 3 gói Combo công trình mẫu');
  const cbNhaOng = M.taoComboCongTrinh('NHA_ONG_3T', {});
  ok(cbNhaOng.length === 7 && cbNhaOng[0].ky_hieu === 'D1' && cbNhaOng.every((c) => c.rong > 0 && c.cao > 0), 'M.taoComboCongTrinh tạo trọn bộ 7 hạng mục cửa Nhà ống 3 tầng hợp lệ');
  const ktNang = M.kiemTraKyThuatBo(M.apMau({ rong: 1950, cao: 2450, kinh: 'KINH 6.38TS' }, M.timMau('D2Q'), {}, true));
  ok(ktNang.kg_canh > 40 && ktNang.can_4_ban_le && ktNang.goi_y_kinh.indexOf('8.38') >= 0 && ktNang.canh_bao.length >= 2, 'M.kiemTraKyThuatBo phát hiện cánh nặng cần 4 bản lề 4D và gợi ý nâng độ dày kính an toàn');
  // 15. Bản vẽ SVG Màu nhôm thực tế, Bản lề 4D & Ánh kính đa tầng (v0.5.4)
  const khGo = M.tinh(M.apMau({ rong: 1600, cao: 2400, mau_nhom: 'van_go' }, M.timMau('D2Q'), {}, true));
  const svgGo = M.veSvg(khGo, { rong: 320, cao_max: 300 });
  ok(khGo.mau_nhom === 'van_go' && svgGo.includes('#7c3619') && svgGo.includes('svg-banle'), 'M.veSvg tự áp màu Vân gỗ từ mau_nhom và vẽ chi tiết bản lề 4D trên mép cánh');
  // 16. Gợi ý KT chuẩn Lỗ Ban theo mẫu & Đọc tin nhắn Zalo tự nhiên của khách (v0.5.8)
  const ktD1Q = M.layKtGoiY('D1Q');
  ok(Array.isArray(ktD1Q) && ktD1Q.length >= 3 && ktD1Q[0].r === 810 && ktD1Q[1].r === 930, 'M.layKtGoiY trả về danh sách kích thước chuẩn số Đỏ Lỗ Ban cho D1Q');
  const dsZalo = M.docTinZaloKhach('Cửa chính 4 cánh 2m8 x 2m7, 3 cửa phòng ngủ 930x2200, 2 cửa vệ sinh 810x2150, 4 cửa sổ lùa 2 cánh 1400x1500');
  eq(dsZalo.map((c) => [c.ma_mau, c.rong, c.cao, c.so_luong]), [
    ['D4QT', 2800, 2700, 1],
    ['D1Q', 930, 2200, 3],
    ['D1Q', 810, 2150, 2],
    ['S2L', 1400, 1500, 4],
  ], 'M.docTinZaloKhach đọc chính xác tin nhắn Zalo tự nhiên (đổi 2m8→2800, tách SL, đoán đúng mẫu D4QT/D1Q/S2L)');
  const bangZalo = M.docBang('Cửa mặt tiền 4 cánh 2m8x2m7\n3 cửa phòng ngủ 930x2200');
  eq([bangZalo.dong.length, bangZalo.dong[0].rong, bangZalo.dong[1].so_luong], [2, 2800, 3], 'M.docBang tự động nhận diện văn bản tự nhiên từ Zalo khi không phải bảng Tab/CSV');
  ok(/dongBoNguocDs/.test(htmlBg) && /taiExcelBg/.test(htmlBg), 'M.htmlBaoGia hỗ trợ đồng bộ ngược giá sửa về tiện ích và hàm tải Excel trực tiếp');
});

T('Thanh nút báo giá gọn: nút chính ở ngoài, việc ít dùng trong menu Thêm', () => {
  const ds = [{ cau_hinh: M.apMau({ ky_hieu: 'D1', so_luong: 1, rong: 900, cao: 2200 }, M.timMau('D1Q'), {}, true) }];
  ds[0].gia = M.uocTinhBo(ds[0].cau_hinh, {});
  const thanh = (html) => html.slice(html.indexOf('<div class="in">'), html.indexOf('<input type="file" id="inp-logo"'));
  const ngoaiMenu = (t) => t.replace(/<details>[\s\S]*?<\/details>/, '');
  const noiBo = thanh(M.htmlBaoGia(ds, {}, { khach: 'Anh A' }));
  eq((ngoaiMenu(noiBo).match(/<button/g) || []).length, 2, 'bản nội bộ: ngoài menu chỉ còn Gửi Zalo và In');
  ok(/copyAnhZalo\(true\)/.test(ngoaiMenu(noiBo)) && /window\.print\(\)/.test(ngoaiMenu(noiBo)), 'ngoài menu: Gửi Zalo, In / Lưu PDF');
  ok(['themDongPhuBg()', 'moCauHinhQr()', 'chonLogo()', 'taiWord()', 'taiHtml()', 'kho-doc', 'hinh-lon', 'an-bang-pk'].every((k) => /<details>[\s\S]*<\/details>/.exec(noiBo)[0].includes(k)), 'menu Thêm có đủ việc ít dùng');
  ok(!/moHopZalo\(true\)/.test(noiBo) && !/onclick="copyZalo\(\)"/.test(noiBo), 'bỏ 2 nút Zalo trùng (đã có trong hộp Gửi Zalo)');
  ok(/document\.addEventListener\("click"/.test(noiBo) && /this\.parentNode\.open=false/.test(noiBo), 'menu tự đóng khi chọn hoặc bấm ra ngoài');
  const khach = thanh(M.htmlBaoGia(ds, {}, { khach: 'Anh A', che_do_khach: true }));
  eq((ngoaiMenu(khach).match(/<button/g) || []).length, 1, 'bản gửi khách: ngoài menu chỉ còn nút In');
  ok(!/themDongPhuBg|chonLogo|taiWord/.test(khach), 'bản gửi khách không có nút sửa / xuất file');
});

T('Giá vốn thống nhất: Danh sách, Bảng vật tư, CSV cùng một cách tính (M.vonBo)', () => {
  const cd = M.gopCaiDat({});
  const c = M.apMau({ ky_hieu: 'D1', so_luong: 1, rong: 900, cao: 2200 }, M.timMau('D1Q'), {}, true);
  const pk = M.tinhPhuKienBo(c, cd).tong_von;
  ok(pk > 0, 'cửa đi 1 cánh có phụ kiện tiện ích tính', pk);
  const dong = (loai, ma, tien) => ({ loai: loai, ma: ma, ten: ma, sl: 1, gia_wc: tien, tien_wc: tien });
  const gia_wc = { tong: 10000000, von: [dong('profile', 'XF-1', 2000000), dong('glass', 'K638', 1000000), dong('addon', 'SX', 500000)] };
  const v = M.vonBo(gia_wc, c, cd);
  eq([v.nhom, v.kinh, v.pk, v.khac, v.von, v.pk_uoc, v.uoc_tinh], [2000000, 1000000, pk, 500000, 3500000 + pk, true, false], 'WindoorCraft chưa khai phụ kiện → cộng khoá, bản lề tiện ích tính; vẫn giữ công SX của WindoorCraft');
  eq(v.lai, 10000000 - 3500000 - pk, 'lãi = giá bán − vốn');
  const gia_co_pk = { tong: 10000000, von: gia_wc.von.concat([dong('hardware', 'KHOA', 800000)]) };
  const v2 = M.vonBo(gia_co_pk, c, cd);
  eq([v2.pk, v2.pk_uoc, v2.von], [800000, false, 4300000], 'WindoorCraft có dòng phụ kiện → dùng đúng số đó, không cộng trùng');
  const c_k = Object.assign({}, c, { kieu_khoa: 'khong' });
  eq(M.vonBo(gia_wc, c_k, cd).von, 3500000, 'chọn "Không tính phụ kiện" → không cộng');
  const ut = M.uocTinhBo(c, cd);
  const v3 = M.vonBo(ut, c, cd);
  eq([v3.von, v3.uoc_tinh, v3.pk_uoc], [ut.tong_von, true, false], 'dòng ước tính: vốn theo định mức, không cộng phụ kiện lần nữa');
  const ds = [{ cau_hinh: c, gia: gia_wc }, { cau_hinh: c, gia: gia_co_pk }, { cau_hinh: c, gia: ut }];
  const th = M.tongHopPhuKienVaNhom(ds, cd);
  eq([th.tong_von, th.tong_ban, th.tong_lai, th.so_pk_uoc], [v.von + v2.von + v3.von, 20000000 + ut.tong, 20000000 + ut.tong - v.von - v2.von - v3.von, 1], 'Bảng vật tư / bảng hệ nhôm cộng đúng bằng tổng cột Lãi ở Danh sách');
  eq(th.tong_von_nhom + th.tong_von_kinh + th.tong_von_pk + th.tong_von_khac, th.tong_von, 'nhôm + kính + phụ kiện + vật tư phụ, công = tổng vốn');
  const th2 = M.tongHopPhuKienVaNhom([{ cau_hinh: c, gia: { tong: 10000000, von: 3500000 }, von_bo: v }], cd);
  eq(th2.tong_von, v.von, 'bảng vật tư nhận sẵn số vốn từ Danh sách (gia.von chỉ là con số gửi xưởng)');
  ok(new RegExp(';' + v.von + ';' + v.lai + '\\r\\n$').test(M.xuatCsv([{ cau_hinh: c, gia: Object.assign({ dien_tich: 1.98 }, gia_wc) }], cd.gia_von, false, cd)), 'CSV ghi cùng số vốn, lãi');
  ok(/phụ kiện .*tiện ích tính/.test(M.chuVonBo(v)) && /vật tư phụ, công 500\.000/.test(M.chuVonBo(v)), 'chữ chi tiết vốn khi rê chuột', M.chuVonBo(v));
});

T('Kính hộp các loại khi hệ nhôm WindoorCraft chỉ có kính hộp trơn: vẽ thay cùng độ dày, bù giá', () => {
  const ds = ['KINH 6.38TS', 'KINH 8.38TS', 'KINH HOP 19MM'];
  const chon = (t) => M.chonKinhTrongHe(t, ds, 'KINH 6.38TS');
  eq(chon('Kính hộp 19mm (5-9-5)'), { ten: 'KINH HOP 19MM', thay: false }, 'kính hộp 5-9-5 trơn khớp thẳng');
  eq(['Kính hộp nan hoa vàng gold 5-9-5mm', 'Kính hộp cường lực 19mm (5-9-5)', 'Kính hộp Low-E 19mm (5-9-5, cách nhiệt)'].map((t) => chon(t)), [1, 2, 3].map(() => ({ ten: 'KINH HOP 19MM', thay: true })), 'nan hoa / cường lực / Low-E cùng dày 19mm → vẽ bằng KINH HOP 19MM');
  eq(chon('Kính dán mờ 6.38mm (WC, phòng tắm)'), { ten: 'KINH 6.38TS', thay: true }, 'kính mờ 6.38 → KINH 6.38TS');
  eq(['Kính hộp 16mm (5-6-5)', 'Kính hộp dán an toàn 20.38mm (6.38-9-5)', 'Kính cường lực 10mm', '8.38', 'kinh la'].map((t) => chon(t)), [null, null, null, null, null], 'khác độ dày / không rõ loại → không vẽ thay');
  eq(M.chonKinhTrongHe('Kính hộp nan hoa 5-9-5mm', ['KINH HOP 19MM', 'KINH HOP 19MM NAN HOA', 'KINH 6.38TS'], ''), { ten: 'KINH HOP 19MM NAN HOA', thay: false }, 'hệ có sẵn kính nan hoa → dùng đúng loại đó');
  eq(M.chonKinhTrongHe('Kính hộp 5-9-5mm', ['KINH HOP 19MM', 'KINH HOP 5+9+5', 'KINH 6.38TS'], 'KINH HOP 5+9+5').ten, 'KINH HOP 5+9+5', 'nhiều loại cùng khoá → lấy loại mặc định, không báo thiếu');
  ok(/dày 16mm\. Thêm 1 loại kính dày 16mm .*"KINH HOP 16MM"/.test(M.baoThieuKinh('Kính hộp 16mm (5-6-5)', ds)), 'báo thiếu nói rõ độ dày cần thêm');
  const g = { tong: 5000000, dien_tich: 2, von: [{ loai: 'profile', ma: 'XF', sl: 10, gia_wc: 100000, tien_wc: 1000000 }, { loai: 'glass', ma: 'KH19', sl: 1.8, gia_wc: 550000, tien_wc: 990000 }] };
  const g2 = M.buGiaKinh(g, 'Kính hộp nan hoa 5-9-5mm', 'KINH HOP 19MM', {});
  const nan = M.KINH_CHUAN.filter((k) => k.ma === 'NAN')[0];
  eq([g2.bu_kinh.m2, g2.bu_kinh.ban, g2.bu_kinh.von, g2.tong], [1.8, Math.round(nan.gia_ban_m2 * 1.8), Math.round(nan.gia_von_m2 * 1.8), 5000000 + Math.round(nan.gia_ban_m2 * 1.8)], 'bù đúng phần nan hoa × m² kính');
  eq(M.laiBo(g2, {}).theo_loai.glass, 990000 + Math.round(nan.gia_von_m2 * 1.8), 'giá vốn kính cộng phần bù');
  ok(M.buGiaKinh(g, 'Kính hộp 5-9-5mm', 'KINH HOP 19MM', {}) === g, 'cùng loại → không bù');
  const g3 = M.buGiaKinh(g, 'Kính hộp cường lực 19mm (5-9-5)', 'KINH HOP 19MM', { gia_von: { theo_kinh: { KHOP19CL: { gia_ban_m2: 900000 } } } });
  const kh19 = M.KINH_CHUAN.filter((k) => k.ma === 'KHOP19')[0];
  eq(g3.bu_kinh.ban, Math.round((900000 - kh19.gia_ban_m2) * 1.8), 'bù theo giá xưởng tự đặt ở Cài đặt');
});

T('Kính hộp trên danh mục thật của tài khoản (16/12/2026): hệ có 12–30MM vẽ được mọi loại, hệ chỉ có 12MM vẽ bằng CL 19MM', () => {
  const B = ['KINH CL 8MM', 'KINH 6.38TS', 'KINH HOP 12MM', 'KINH HOP 14MM', 'KINH HOP 16MM', 'KINH HOP 18MM', 'KINH HOP 20MM', 'KINH HOP 22MM', 'KINH HOP 15MM', 'KINH HOP 17MM', 'KINH HOP 19MM', 'KINH HOP 23MM', 'KINH HOP 25MM', 'KINH HOP 21MM', 'KINH HOP 30MM', 'HOP19', 'KINH HOP 19 ND'];
  const hop = M.KINH_CHUAN.filter((k) => /^KHOP/.test(k.ma));
  eq(hop.map((k) => { const c = M.chonKinhTrongHe(k.ten, B, 'KINH 6.38TS'); return k.ma + ':' + (c ? c.ten : '-'); }),
    ['KHOP16:KINH HOP 16MM', 'KHOP16CL:KINH HOP 16MM', 'KHOP19:KINH HOP 19MM', 'KHOP19CL:KINH HOP 19MM', 'KHOP-AT:KINH HOP 20MM', 'KHOP-ATCL:KINH HOP 20MM', 'KHOP-DAN:KINH HOP 22MM', 'KHOP-LOWE:KINH HOP 19MM'], 'hệ 12–30MM: 16/19 đúng độ dày, dán 20.38 → 20MM, 21.76 → 22MM');
  eq(M.chonKinhTrongHe('Kính hộp dán an toàn 20.38mm (6.38-9-5)', B, '').thay, true, '20.38 vẽ thay (báo rõ)');
  ok(/dày lệch 0,38mm, cùng nẹp kính/.test(M.chuThayKinh('Kính hộp dán an toàn 20.38mm (6.38-9-5)', 'KINH HOP 20MM')), 'lời báo nói rõ lệch 0,38mm');
  ok(/cùng độ dày, nẹp kính đúng/.test(M.chuThayKinh('Kính hộp nan hoa 5-9-5mm', 'KINH HOP 19MM')), 'cùng độ dày giữ lời báo cũ');
  eq(M.chonKinhTrongHe('Kính hộp 16mm (5-6-5)', ['KINH HOP 15MM', 'KINH HOP 17MM'], ''), null, 'lệch 1mm → không vẽ thay');
  eq(M.chonKinhTrongHe('Kính cường lực 10mm', ['KINH CL 10MM', 'KINH 10.38TS'], '').ten, 'KINH CL 10MM', 'kính thường không đổi');
  const A = ['KINH CL 8MM', 'KINH CL 10MM', 'KHONG', 'KINH 6.38TS', 'KINH 8.38TS', 'KINH 10.38TS', 'KINH CL 19MM', 'KINH HOP 12MM'];
  eq(hop.map((k) => M.chonKinhTrongHe(k.ten, A, 'KINH 6.38TS')).filter(Boolean).map((c) => c.ten + (c.khac_loai ? '*' : '')), ['KINH CL 19MM*', 'KINH CL 19MM*', 'KINH CL 19MM*'], 'hệ chỉ có KINH HOP 12MM (XF55 / A55 mở quay): kính hộp 19mm vẽ bằng KINH CL 19MM cùng dày');
  ok(/hệ chưa có kính hộp dày 16mm\. Thêm 1 loại kính dày 16mm .*"KINH HOP 16MM"/.test(M.baoThieuKinh('Kính hộp 16mm (5-6-5)', A)), 'độ dày hệ không có: báo rõ', M.baoThieuKinh('Kính hộp 16mm (5-6-5)', A));
  eq(M.chonKinhTrongHe('Kính cường lực 12mm', ['KINH 6.38TS', 'KINH HOP 12MM'], ''), null, 'kính thường không vẽ bằng kính hộp (chỉ kính hộp mới vẽ thay khác loại)');
  const g = M.buGiaKinh({ tong: 1000000, von: [{ loai: 'glass', ma: 'KH20', sl: 2, gia_wc: 0, tien_wc: 0 }] }, 'Kính hộp dán an toàn 20.38mm (6.38-9-5)', 'KINH HOP 20MM', {});
  const at = M.KINH_CHUAN.filter((k) => k.ma === 'KHOP-AT')[0], h19 = M.KINH_CHUAN.filter((k) => k.ma === 'KHOP19')[0];
  eq(g.bu_kinh.ban, (at.gia_ban_m2 - h19.gia_ban_m2) * 2, 'bù giá kính dán 20.38 so với kính hộp thường');
});

T('Hệ chỉ có KINH HOP 12MM: kính hộp 19mm vẽ bằng KINH CL 19MM (đúng nẹp kính), tiền kính thay bằng giá xưởng', () => {
  const A = ['KINH CL 8MM', 'KINH CL 10MM', 'KINH CL 12MM', 'KHONG', 'KINH 6.38TS', 'KINH 6.38TT', 'KINH 6.38X', 'KINH 8.38X', 'KINH 8.38TT', 'KINH 8.38TS', 'KINH 10.38TS', 'KINH 10.38TT', 'KINH CL 4MM', 'KINH CL 5MM', 'KINH CL 6MM', 'KINH CL 15MM', 'KINH CL 19MM', 'KINH 10.38X', 'KINH HOP 12MM'];
  const hop = M.KINH_CHUAN.filter((k) => /^KHOP/.test(k.ma)).concat([{ ma: 'NAN', ten: 'Kính hộp nan hoa 5-9-5mm' }]);
  eq(hop.map((k) => { const c = M.chonKinhTrongHe(k.ten, A, 'KINH 6.38TS'); return k.ma + ':' + (c ? c.ten + (c.khac_loai ? '*' : '') : '-'); }),
    ['KHOP16:-', 'KHOP16CL:-', 'KHOP19:KINH CL 19MM*', 'KHOP19CL:KINH CL 19MM*', 'KHOP-AT:-', 'KHOP-ATCL:-', 'KHOP-DAN:-', 'KHOP-LOWE:KINH CL 19MM*', 'NAN:KINH CL 19MM*'], 'kính hộp 19mm các loại → KINH CL 19MM (cùng dày); 16 / 20.38 / 21.76 hệ không có độ dày đó → báo thiếu');
  eq(M.chonKinhTrongHe('Kính hộp 12mm', A, ''), { ten: 'KINH HOP 12MM', thay: false }, 'còn loại cùng kiểu thì vẫn ưu tiên');
  ok(/chưa có kính hộp dày 19mm .*vẽ bằng "KINH CL 19MM" \(cùng dày, để WindoorCraft ra đúng nẹp kính\)/.test(M.chuThayKinh('Kính hộp nan hoa 5-9-5mm', 'KINH CL 19MM')), 'lời báo nói rõ vẽ bằng kính cường lực để đúng nẹp');
  // số đo thật trên tài khoản: cửa đi 2 cánh 1600x2700 hệ XF55 vẽ bằng KINH CL 19MM, WindoorCraft tính kính 210.000đ/m²
  const g = { tong: 9811100, dien_tich: 4.32,
    dong: [{ ten: 'NEP KHUNG', ma: 'XF-C3225', don_gia: 190000, sl: 0.8, thanh_tien: 152000 }, { ten: 'KINH CL 19MM-F1', ma: 'KINH CL 19MM', don_gia: 210000, sl: 0.63, thanh_tien: 132300 }, { ten: 'KINH CL 19MM-A1,A2', ma: 'KINH CL 19MM', don_gia: 210000, sl: 2.43, thanh_tien: 510300 }],
    von: [{ loai: 'profile', ma: 'XF-C3225', ten: 'NEP KHUNG', sl: 0.8, gia_wc: 190000, tien_wc: 0 }, { loai: 'glass', ma: 'KINH CL 19MM', ten: 'KINH CL 19MM-F1', sl: 0.64, gia_wc: 210000, tien_wc: 0 }, { loai: 'glass', ma: 'KINH CL 19MM', ten: 'KINH CL 19MM-A1,A2', sl: 2.44, gia_wc: 210000, tien_wc: 0 }] };
  const kx = M.timKinhChuan('Kính hộp nan hoa 5-9-5mm', {});
  const g2 = M.buGiaKinh(g, 'Kính hộp nan hoa 5-9-5mm', 'KINH CL 19MM', {});
  eq([g2.bu_kinh.khac_loai, g2.bu_kinh.ban, g2.tong], [true, Math.round(kx.gia_ban_m2 * 3.06 - 642600), Math.round(9811100 + kx.gia_ban_m2 * 3.06 - 642600)], 'bỏ 642.600đ kính CL 19MM WindoorCraft tính, thay bằng giá bán xưởng của kính hộp nan hoa × 3,06m²');
  eq(M.laiBo(g2, {}).theo_loai.glass, Math.round(kx.gia_von_m2 * 3.08), 'giá vốn kính = giá vốn xưởng của kính hộp nan hoa × 3,08m²');
  const g3 = M.buGiaKinh(Object.assign({}, g, { dong: [] }), 'Kính hộp 19mm (5-9-5)', 'KINH CL 19MM', {});
  ok(g3.bu_kinh && g3.bu_kinh.khac_loai, 'không thấy dòng báo giá kính vẫn bù (theo bảng giá xưởng)');
});

T('Nhận cài đặt từ tab khác: chép tại chỗ, giữ object con', () => {
  const gv = { theo_kinh: { K638: { gia_von_m2: 1 } }, nhom_kg: 0 };
  const cd = { gia_von: gv, mau_rieng: [1, 2], bo: 'x' };
  const ds = cd.mau_rieng;
  M.dongBoSau(cd, { gia_von: { theo_kinh: { K638: { gia_von_m2: 222000 }, K838: { gia_ban_m2: 5 } }, nhom_kg: 9 }, mau_rieng: [3], moi: true });
  ok(cd.gia_von === gv && cd.mau_rieng === ds, 'giữ nguyên object / mảng con (ô nhập đang giữ vẫn sửa đúng chỗ)');
  eq(cd, { gia_von: { theo_kinh: { K638: { gia_von_m2: 222000 }, K838: { gia_ban_m2: 5 } }, nhom_kg: 9 }, mau_rieng: [3], moi: true }, 'nội dung giống hệt bản tab kia lưu (khoá thừa bị bỏ)');
});

T('Tự cập nhật: so phiên bản, kiểm chữ ký bản tải về, khoá trùng bộ nạp', async () => {
  const fs = require('fs'), path = require('path'), cr = require('crypto');
  eq(M.KHOA_CONG, JSON.parse(fs.readFileSync(path.join(__dirname, '../src/khoa-cong.json'), 'utf8')), 'khoá công khai trong lõi trùng src/khoa-cong.json (bộ nạp dùng)');
  eq([M.moiHon('0.5.10', '0.5.9'), M.moiHon('0.6.0', '0.5.99'), M.moiHon('0.5.18', '0.5.18'), M.moiHon('0.5.17', '0.5.18'), M.moiHon('1', '0.9.9')], [true, true, false, false, true], 'so phiên bản theo số');
  ok(M.TEP_BAN_HOP_LE.test('https://raw.githubusercontent.com/thanhmotnha/sxnhom/main/dist/mn-windoor.js') && !M.TEP_BAN_HOP_LE.test('https://evil.example/dist/mn-windoor.js'), 'chỉ nhận tệp mã trên kho GitHub của xưởng');
  const { privateKey, publicKey } = cr.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const ma = '/* thử */ window.x = 1;\n', ky = cr.sign('sha256', Buffer.from(ma), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64');
  const goc = M.KHOA_CONG;
  M.KHOA_CONG = Object.assign(publicKey.export({ format: 'jwk' }));
  try {
    eq([await M.dungChuKy(ma, ky), await M.dungChuKy(ma + ' ', ky), await M.dungChuKy(ma, ''), await M.dungChuKy('', ky)], [true, false, false, false], 'đúng chữ ký mới nhận; sửa 1 ký tự / thiếu chữ ký → bỏ');
  } finally { M.KHOA_CONG = goc; }
  ok(!(await M.dungChuKy(ma, ky)), 'chữ ký của khoá lạ không qua được khoá xưởng');
});

T('Slogan trên bản vẽ, báo giá: câu mới ngắn gọn; máy đã lưu câu cũ tự đổi, câu tự gõ giữ nguyên', () => {
  const moi = 'CỬA CHUẨN · NHÀ SANG', cu = 'KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN';
  const phuDe = (c) => M.gopCaiDat({ khung_ten: { phu_de: c } }).khung_ten.phu_de;
  eq(M.gopCaiDat({}).khung_ten.phu_de, moi, 'mặc định');
  eq([phuDe(cu), phuDe('CỬA NHÔM KÍNH · VÁCH MẶT DỰNG CAO CẤP'), phuDe('KIẾN TRÚC · NỘI THẤT · NHÔM KÍNH CAO CẤP')], [moi, moi, moi], 'câu mặc định các bản trước');
  eq(phuDe('CÂU RIÊNG CỦA XƯỞNG'), 'CÂU RIÊNG CỦA XƯỞNG');
  const gia = M.htmlBaoGia([], {}, {});
  ok(gia.indexOf(cu) < 0 && gia.indexOf(moi) >= 0, 'báo giá in câu mới');
});

chay('lõi');

