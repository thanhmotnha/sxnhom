/* Vẽ riêng trên máy chủ: bóc tách theo công thức chung (dữ liệu hệ THỬ — số và mã tự đặt, không phải số thật của xưởng). */
const path = require('path');
const V = require('../server/lib/ve-cat.js');
const M = require('../server/lib/mnwd-core.js'); require('../server/lib/mnwd-preview.js');
const { T, eq, ok, chay } = require('./khung-thu.js');

const g = (ma, ten, goc) => ({ ma: ma, ten: ten, goc: goc || '90-90' });
const HE_DI = { id: 'thu-di', ten: 'Hệ thử · cửa đi', kieu: 'cua_di_quay', mau: ['D1Q', 'D2Q', 'D4Q', 'D1QT', 'D2QT', 'D4QT'],
  ma: { khung: g('TK-1', 'Khung cửa đi', '45-45'), canh_ngoai: g('TC-1', 'Cánh mở ngoài', '45-45'), canh_trong: g('TC-2', 'Cánh mở trong', '45-45'), nep: g('TN-1', 'Nẹp kính'),
    op_chan: g('TO-1', 'Ốp chân'), do_dong: g('TD-1', 'Đố động'), do_khung: g('TD-2', 'Đố chia khung'), nep_vach: g('TN-2', 'Nẹp ô thoáng') },
  so: { s_khung: 40, nua_do: 12, khe: 4, nep_ngang: 130, nep_dung: 170, op_chan: 60, do_dong: 30, do_khung: 70, nep_vach_ngang: 90, nep_vach_dung: 100, kinh_canh: 140, kinh_vach_rong: 100, kinh_vach_cao: 70, k: 6 } };
const HE_SO = { id: 'thu-so', ten: 'Hệ thử · cửa sổ', kieu: 'cua_so_quay', mau: ['S1Q'],
  ma: { khung: g('SK-1', 'Khung', '45-45'), canh: g('SC-1', 'Cánh', '45-45'), nep: g('TN-1', 'Nẹp kính'), do_khung: g('TD-2', 'Đố'), nep_vach: g('TN-2', 'Nẹp vách') },
  so: { s_khung: 24, nua_do: 12, nep_ngang: 110, nep_dung: 150, do_khung: 40, nep_vach_ngang: 60, nep_vach_dung: 85, kinh_canh: 120, kinh_vach_rong: 70, kinh_vach_cao: 55 } };
const HE_L55 = { id: 'thu-l55', ten: 'Hệ thử · lùa nhỏ', kieu: 'lua_55', mau: ['S2L'],
  ma: { khung: g('LK-1', 'Khung lùa', '45-45'), canh: g('LC-1', 'Cánh lùa', '45-45'), moc: g('LM-1', 'Móc') },
  so: { canh_ngang: 16, canh_dung: 80, kinh_rong: 100, kinh_cao: 100 } };
const HE_L93 = { id: 'thu-l93', ten: 'Hệ thử · lùa to', kieu: 'lua_93', mau: ['D2L', 'D3L', 'D4L', 'D4LT'],
  ma: { khung_tren: g('RK-1', 'Ray trên'), khung_tren_fix: g('RK-2', 'Ray trên có fix'), khung_duoi: g('RK-3', 'Ray dưới'), khung_dung: g('RK-4', 'Khung đứng'),
    canh_tren: g('RC-1', 'Cánh trên'), canh_duoi: g('RC-2', 'Cánh dưới'), canh_dung: g('RC-3', 'Cánh đứng'), canh_moc: g('RC-4', 'Cánh móc'), doi_dau: g('RC-5', 'Hèm đối đầu'),
    khung_vach: g('RV-1', 'Khung vách'), op_vach: g('RV-2', 'Ốp vách'), sap_vach: g('RV-3', 'Sập vách') },
  so: { khung_ngang: 30, canh_dung: 40, canh_dung_fix: 50, canh_ngang: { 2: 200, 3: 250, 4: 400 }, kinh_rong: 6, kinh_cao: 120, op_vach: 20, sap_ngang: 30, kinh_vach_rong: 40, kinh_vach_cao: 30 } };
const HE_VACH = { id: 'thu-vach', ten: 'Hệ thử · vách', kieu: 'vach', mau: ['V1', 'V2', 'V3', 'V2T'],
  ma: { khung: g('VK-1', 'Khung vách', '45-45'), do: g('VD-1', 'Đố vách'), nep: g('TN-1', 'Nẹp kính') },
  so: { s_khung: 25, nua_do: 10, nep_ngang: 10, nep_dung: 50, kinh: 15 } };
const DS = [HE_DI, HE_SO, HE_L55, HE_L93, HE_VACH];

/** gộp thanh theo mã|dài → số lượng, để so dễ */
const gop = (kq) => { const o = {}; kq.bang.thanh.forEach((t) => { const k = t.ma + '|' + t.dai; o[k] = (o[k] || 0) + t.sl; }); return o; };
const kinh = (kq) => kq.bang.kinh.map((k) => k.rong + 'x' + k.cao + '×' + k.sl).sort();

T('Cửa đi 2 cánh mở quay: cánh, nẹp, ốp chân, đố động, kính theo công thức chung; nhân số bộ', () => {
  const kq = V.tinhBo(M, DS, { ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200, so_luong: 2, kinh: 'Kính cường lực 8mm' });
  eq(kq.loi, [], 'không lỗi');
  // cánh = (1400 − 2×40 − 4)/2 = 658 · cánh đứng = 2200 − 40 − 6 = 2154
  eq(gop(kq), { 'TK-1|1400': 2, 'TK-1|2200': 4, 'TC-1|658': 8, 'TC-1|2154': 8, 'TN-1|528': 8, 'TN-1|1984': 8, 'TO-1|598': 4, 'TD-1|2124': 2 });
  eq(kinh(kq), ['518x2014×4']);
  ok(/^<svg/.test(kq.svg), 'có hình vẽ');
  const t = kq.boc_tach.nhom.filter((x) => x.ma === 'TK-1')[0];
  eq([t.ten, t.goc1, t.goc2, t.loai], ['Khung cửa đi', '45', '45', 'frame'], 'tên + góc + loại thanh cho xưởng');
  eq(kq.boc_tach.kinh[0].ten, 'Kính cường lực 8mm');
  eq(kq.boc_tach.kinh[0].kieu, 'sashGlass');
});

T('Cửa đi có ô thoáng, mở trong, 1 cánh và 4 cánh', () => {
  const a = V.tinhBo(M, DS, { ma_mau: 'D2QT', he: 'thu-di', rong: 1400, cao: 2700, cao_tren: 500 });
  // H1 = 2200 → cánh đứng = 2200 − 12 − 6 = 2182
  const ga = gop(a);
  eq([ga['TC-1|2182'], ga['TD-2|1330'], ga['TN-2|1310'], ga['TN-2|400']], [4, 1, 2, 2], 'cánh đứng, đố chia, nẹp ô thoáng');
  eq(kinh(a), ['1300x430×1', '518x2042×2']);
  const b = V.tinhBo(M, DS, { ma_mau: 'D1Q', he: 'thu-di', rong: 900, cao: 2200, mo: 'trong' });
  const gb = gop(b);
  eq([gb['TC-2|820'], gb['TC-2|2154'], gb['TD-1|2124']], [2, 2, undefined], 'mở trong dùng cánh khác, 1 cánh không có đố động');
  const c = V.tinhBo(M, DS, { ma_mau: 'D4Q', he: 'thu-di', rong: 2800, cao: 2200, hc: 10 });
  const gc = gop(c);
  eq([gc['TC-1|677'], gc['TC-1|2150'], gc['TD-1|2120']], [8, 8, 3], '4 cánh: (2800 − 80 − 12)/4, hở chân 10');
});

T('Cửa sổ quay 1 cánh, có fix trên', () => {
  const a = V.tinhBo(M, DS, { ma_mau: 'S1Q', he: 'thu-so', rong: 700, cao: 1400 });
  eq(gop(a), { 'SK-1|700': 2, 'SK-1|1400': 2, 'SC-1|652': 2, 'SC-1|1352': 2, 'TN-1|542': 2, 'TN-1|1202': 2 });
  eq(kinh(a), ['532x1232×1']);
  const b = V.tinhBo(M, DS, { ma_mau: 'S1Q', he: 'thu-so', rong: 700, cao: 2000, cao_tren: 600 });
  const gb = gop(b);
  eq([gb['SC-1|1364'], gb['TD-2|660'], gb['TN-2|640'], gb['TN-2|515']], [2, 1, 2, 2], 'cánh đứng = H1 − 24 − 12');
  eq(kinh(b), ['532x1244×1', '630x545×1']);
});

T('Lùa nhỏ 2 cánh, lùa to 2/3/4 cánh, có fix trên', () => {
  eq(gop(V.tinhBo(M, DS, { ma_mau: 'S2L', he: 'thu-l55', rong: 1416, cao: 1200 })), { 'LK-1|1416': 2, 'LK-1|1200': 2, 'LC-1|700': 4, 'LC-1|1120': 4, 'LM-1|1120': 2 });
  const a = V.tinhBo(M, DS, { ma_mau: 'D3L', he: 'thu-l93', rong: 2730, cao: 2200 });
  eq(gop(a), { 'RK-1|2700': 1, 'RK-3|2700': 1, 'RK-4|2200': 2, 'RC-1|816.67': 3, 'RC-2|816.67': 3, 'RC-3|2160': 2, 'RC-4|2160': 4 });
  eq(kinh(a), ['811x2040×3']);
  const b = V.tinhBo(M, DS, { ma_mau: 'D4L', he: 'thu-l93', rong: 3230, cao: 2900, cao_tren: 500 });
  const gb = gop(b);
  eq([gb['RK-2|3200'], gb['RC-3|2350'], gb['RC-4|2350'], gb['RC-5|2350'], gb['RV-1|3200'], gb['RV-2|480'], gb['RV-3|3170'], gb['RV-3|480']], [1, 4, 4, 1, 1, 2, 2, 2], 'đối đầu 4 cánh + fix trên');
  eq(kinh(b), ['3160x470×1', '694x2230×4']);
});

T('Vách: một hàng nhiều ô, và hàng trên khác số ô', () => {
  const a = V.tinhBo(M, DS, { ma_mau: 'V3', he: 'thu-vach', rong: 3000, cao: 2000 });
  eq(gop(a), { 'VK-1|3000': 2, 'VK-1|2000': 2, 'VD-1|1950': 2, 'TN-1|955': 4, 'TN-1|1900': 6, 'TN-1|970': 2 });
  eq(kinh(a), ['950x1935×1', '950x1935×1', '965x1935×1']);
  const b = V.tinhBo(M, DS, { ma_mau: 'V2T', he: 'thu-vach', rong: 2400, cao: 2700, cao_tren: 600 });
  const gb = gop(b);
  eq([gb['VD-1|2350'], gb['VD-1|2065']], [1, 1], 'đố ngang suốt + đố đứng hàng dưới');
  eq(kinh(b), ['1150x2050×1', '1150x2050×1', '2335x550×1']);
});

// ---- kiểu phụ (số thử)
const HE_DI2 = JSON.parse(JSON.stringify(HE_DI)); HE_DI2.id = 'thu-di2'; HE_DI2.mau.push('D1QV', 'D2QV', 'D4QL'); HE_DI2.it_mau = ['D2QV', 'cao_do', 'so_tren'];
Object.assign(HE_DI2.ma, { do_canh: g('TD-3', 'Đố cánh'), noi_khung: g('TX-1', 'Nối khung'), khung_ben: g('VK-1', 'Khung vách', '45-45') });
Object.assign(HE_DI2.so, { nep_vach_do: 20, kinh_vach_do: 22, do_gap_do: 5, long_canh: 60, nua_do_canh: 10, noi_khung: 3, ben_nep_ngang: 60, ben_nep_dung: 90, ben_kinh: 50 });
const HE_SO2 = JSON.parse(JSON.stringify(HE_SO)); HE_SO2.id = 'thu-so2'; HE_SO2.mau.push('S1QV', 'S2Q'); HE_SO2.ma.do_dong = g('TD-1', 'Đố động');
Object.assign(HE_SO2.so, { khe: 4, do_dong: 60, nep_vach_do: 20, nep_vach_do_dung: 35, kinh_vach_do: 22, do_gap_do: 5 });
const HE_3RAY = JSON.parse(JSON.stringify(HE_L93)); Object.assign(HE_3RAY, { id: 'thu-3ray', mau: ['D3L'], chi_co_fix: true, tren_so: [2] });
delete HE_3RAY.ma.khung_tren; delete HE_3RAY.so.canh_dung; HE_3RAY.ma.do_fix = g('RV-4', 'Đố T'); HE_3RAY.so.do_fix = 20;
const HE_XEP = { id: 'thu-xep', ten: 'Hệ thử · xếp trượt', kieu: 'xep_truot', mau: ['DX4'],
  ma: { ray_tren: g('XR-1', 'Ray trên'), ray_duoi: g('XR-2', 'Ray dưới'), khung_dung: g('XK-1', 'Khung đứng'), canh: g('XC-1', 'Cánh', '45-45'), nep: g('XN-1', 'Nẹp'), che_khoa: g('XE-1', 'Che khoá'), che_mua: g('XE-2', 'Che mưa') },
  so: { ray_duoi: 70, khung_dung: 50, canh_ngang: { 4: 100 }, canh_dung: 90, nep_ngang: 110, nep_dung: 150, kinh: 115, k: 10 } };
const HE_TU = { id: 'thu-tu', ten: 'Hệ thử · cánh tủ', kieu: 'canh_tu', mau: ['TU1', 'TU2'], ma: { tron: g('UT-1', 'Cánh trơn', '45-45'), tay_nam: g('UT-2', 'Cánh tay nắm', '45-45') }, so: { ho: 4, kinh: 10 } };
const DS2 = [HE_DI2, HE_SO2, HE_3RAY, HE_XEP, HE_TU];
const hop = (kq, can_co) => { eq(kq.loi, []); const a = gop(kq), b = {}; Object.keys(can_co).forEach((k) => { b[k] = a[k]; }); eq(b, can_co); ok(/^<svg/.test(kq.svg), 'có hình'); };

T('Cửa đi: 2 vách bên, 4 cánh lệch, đố ngang trong cánh, ô thoáng chia 2', () => {
  eq(DS2.map((x) => V.kiemHe(x)), [[], [], [], [], []], 'các hệ thử hợp lệ');
  // vách bên = (3000 − 1400)/2 − 3 = 797; phần cửa tính như cửa rộng 1400
  const a = V.tinhBo(M, DS2, { ma_mau: 'D2QV', he: 'thu-di2', rong: 3000, cao: 2200, b1: 1400 });
  hop(a, { 'TK-1|1400': 1, 'TC-1|658': 4, 'TX-1|2200': 2, 'VK-1|797': 4, 'VK-1|2200': 4, 'TN-1|737': 4, 'TN-1|2110': 4 });
  eq(kinh(a), ['518x2014×2', '747x2150×2']); ok(/rộng phần cửa 1400/.test(a.mo_ta), a.mo_ta);
  ok(/cắt thử/.test(a.luu_y.join()), 'kiểu ít mẫu → nhắc cắt thử');
  // ngoài = (2800 − 2000 − 80 − 4)/2 = 358; giữa = (2000 − 8)/2 = 996
  const b = V.tinhBo(M, DS2, { ma_mau: 'D4QL', he: 'thu-di2', rong: 2800, cao: 2200, b1: 2000 });
  hop(b, { 'TC-1|358': 4, 'TC-1|996': 4, 'TC-1|2154': 8, 'TO-1|298': 2, 'TO-1|936': 2, 'TD-1|2124': 3 });
  eq([2 * 358 + 2 * 996 + 3 * 4 + 2 * 40, kinh(b)], [2800, ['218x2014×2', '856x2014×2']], 'cánh + khe + khung cộng lại đúng bề rộng');
  eq(b.luu_y, []);
  // đố cánh cao 900: lòng dưới = 900 − 10 − 60 = 830, lòng trên = 2154 − 900 − 70 = 1184
  const c = V.tinhBo(M, DS2, { ma_mau: 'D2Q', he: 'thu-di2', rong: 1400, cao: 2200, cao_do: 900 });
  hop(c, { 'TD-3|538': 2, 'TN-1|528': 8, 'TN-1|780': 4, 'TN-1|1134': 4, 'TO-1|598': 2 });
  eq(kinh(c), ['518x1164×2', '518x810×2']); ok(/cắt thử/.test(c.luu_y.join()) && /đố cánh cao 900/.test(c.mo_ta));
  ok(c.svg.length > V.tinhBo(M, DS2, { ma_mau: 'D2Q', he: 'thu-di2', rong: 1400, cao: 2200 }).svg.length, 'hình có thêm đố cánh');
  // ô thoáng 500 chia 2: đố đứng = 500 − 35 − 5; nẹp ngang = 1400 − 45 − 20; kính = 1400 − 50 − 22
  const d = V.tinhBo(M, DS2, { ma_mau: 'D4QT', he: 'thu-di2', rong: 2800, cao: 2700, cao_tren: 500 });
  hop(d, { 'TD-2|2730': 1, 'TD-2|460': 1, 'TN-2|1335': 4, 'TN-2|400': 4 });
  eq(kinh(d).slice(0, 2), ['1328x430×1', '1328x430×1']);
  const e = V.tinhBo(M, DS2, { ma_mau: 'D4QT', he: 'thu-di2', rong: 2800, cao: 2700, cao_tren: 500, so_tren: 1 });
  hop(e, { 'TD-2|2730': 1, 'TN-2|2710': 2 }); eq(e.luu_y, []);
});

T('Cửa sổ 2 cánh, cửa sổ kèm vách; lùa 3 ray fix trên chia 2; xếp trượt; cánh tủ', () => {
  const a = V.tinhBo(M, DS2, { ma_mau: 'S2Q', he: 'thu-so2', rong: 1200, cao: 1400 }); // cánh = (1200 − 48 − 4)/2 = 574
  hop(a, { 'SC-1|574': 4, 'SC-1|1352': 4, 'TD-1|1292': 1 }); eq(kinh(a), ['454x1232×2']);
  const b = V.tinhBo(M, DS2, { ma_mau: 'S1QV', he: 'thu-so2', rong: 2000, cao: 2400, b1: 900, cao_tren: 1200 }); // cánh = 900 − 24 − 12
  hop(b, { 'SC-1|864': 2, 'SC-1|1164': 2, 'TD-2|2360': 1, 'TD-2|875': 1, 'TN-2|850': 2, 'TN-2|1115': 2, 'TN-2|1050': 2, 'TN-2|2300': 2 });
  eq(kinh(b), ['1043x2330×1', '744x1044×1', '843x1143×1']);
  const c = V.tinhBo(M, DS2, { ma_mau: 'D3L', he: 'thu-3ray', rong: 3030, cao: 3000, cao_tren: 600, so_tren: 2 }); // W = 3000; sập = (3000 − 30 − 20)/2
  hop(c, { 'RK-2|3000': 1, 'RV-3|1475': 4, 'RV-3|580': 4, 'RV-4|580': 1, 'RC-3|2350': 2 }); eq(kinh(c)[0], '1465x570×2');
  ok(/chia 2 ô/.test(V.tinhBo(M, DS2, { ma_mau: 'D3L', he: 'thu-3ray', rong: 3030, cao: 3000, cao_tren: 600, so_tren: 1 }).loi[0]), 'chỉ có công thức chia 2');
  ok(/fix trên/.test(V.tinhBo(M, DS2, { ma_mau: 'D3L', he: 'thu-3ray', rong: 3030, cao: 3000 }).loi[0]), 'phải có fix trên');
  const d = V.tinhBo(M, DS2, { ma_mau: 'DX4', he: 'thu-xep', rong: 4100, cao: 2400 });
  hop(d, { 'XR-1|4100': 1, 'XR-2|4030': 1, 'XK-1|2350': 2, 'XC-1|1000': 8, 'XC-1|2300': 8, 'XN-1|890': 8, 'XN-1|2150': 8, 'XE-1|2300': 2, 'XE-2|4100': 1 }); eq(kinh(d), ['885x2185×4']);
  const e = V.tinhBo(M, DS2, { ma_mau: 'TU2', he: 'thu-tu', rong: 900, cao: 700, so_luong: 3 });
  hop(e, { 'UT-1|446': 12, 'UT-1|696': 6, 'UT-2|696': 6 }); eq(kinh(e), ['436x686×6']);
});

T('Cửa sổ: mở hất, 2 ô hất, hất + fix dưới, cánh hai bên fix giữa, 2 cặp cánh', () => {
  const he = JSON.parse(JSON.stringify(HE_SO2)); he.id = 'thu-so3'; he.mau = ['S1Q', 'S1H', 'S2H', 'S1HD', 'SQFQ', 'S4Q', 'S2QT']; he.suy_ra = ['S2H'];
  const v = (o) => V.tinhBo(M, [he], Object.assign({ he: 'thu-so3' }, o));
  eq(gop(v({ ma_mau: 'S1H', rong: 700, cao: 1400 })), gop(v({ ma_mau: 'S1Q', rong: 700, cao: 1400 })), 'mở hất cắt như mở quay');
  // 2 ô hất: cánh = 700 − 24 − 12 = 664; đố đứng = 1000 − 40
  const a = v({ ma_mau: 'S2H', rong: 1400, cao: 1000 });
  hop(a, { 'SC-1|664': 4, 'SC-1|952': 4, 'TD-2|960': 1 }); ok(/chưa có cửa mẫu/.test(a.luu_y.join()));
  // hất + fix dưới 600: cánh đứng = 1000 − 24 − 12; ô dưới như ô trên
  const b = v({ ma_mau: 'S1HD', rong: 700, cao: 1600, b1: 600 });
  hop(b, { 'SC-1|964': 2, 'TD-2|660': 1, 'TN-2|640': 2, 'TN-2|515': 2 }); eq(kinh(b), ['532x844×1', '630x545×1']); ok(/cao ô dưới 600/.test(b.mo_ta), b.mo_ta);
  // lật ngược với cửa có fix trên cùng cỡ → cắt y hệt
  eq(gop(b), gop(v({ ma_mau: 'S1Q', rong: 700, cao: 1600, cao_tren: 600 })), 'fix dưới = fix trên lật ngược');
  // hai cánh bên 600, giữa 800: cánh = 600 − 36; nẹp giữa = 800 − 2×20, đứng = 1400 − 2×50; kính giữa = 800 − 44
  const c = v({ ma_mau: 'SQFQ', rong: 2000, cao: 1400, b1: 600 });
  hop(c, { 'SC-1|564': 4, 'SC-1|1352': 4, 'TD-2|1360': 2, 'TN-2|760': 2, 'TN-2|1300': 2 }); eq(kinh(c), ['444x1232×1', '444x1232×1', '756x1330×1']);
  ok(/rộng hơn/.test(v({ ma_mau: 'SQFQ', rong: 1200, cao: 1400, b1: 600 }).loi.join()) || v({ ma_mau: 'SQFQ', rong: 1200, cao: 1400, b1: 600 }).loi.length > 0, 'cánh bên quá rộng');
  // 2 cặp: mỗi cặp 1200: cánh = (1200 − 24 − 12 − 4)/2 = 580
  const d = v({ ma_mau: 'S4Q', rong: 2400, cao: 1400 });
  hop(d, { 'SC-1|580': 8, 'TD-1|1292': 2, 'TD-2|1360': 1 }); eq(d.bang.kinh.reduce((x, k) => x + k.sl, 0), 4);
  // ô trên 400 chia 2, có đố giữa: đố đứng dưới cắt khúc = 1000 − 20 − 5
  const e = v({ ma_mau: 'S2H', rong: 1400, cao: 1400, cao_tren: 400, so_tren: 2 });
  hop(e, { 'TD-2|1360': 1, 'TD-2|975': 1, 'TD-2|375': 1, 'SC-1|964': 4 });
});

T('Hệ theo bảng công thức đã học: tự đổi mẫu có ô trên, phụ kiện đếm cái, file hỏng bị từ chối', () => {
  const he = { id: 'thu-ct', ten: 'Hệ thử · đã học', kieu: 'cong_thuc', mau: ['D4Q', 'D4QT', 'D4LT'], ma: { 'A-1': { ten: 'Khung', kg_m: 1.5 }, 'A-2': { ten: 'Cánh', kg_m: 2 }, 'A-3': { ten: 'Nẹp trên', kg_m: 0 } },
    ct: { D4Q: { so_tren: 0, nhom: [['A-1', 'upTrack', '45/45', 1, [1, 0, 0, 0]], ['A-2', 'sash', '45/90', 8, [0, 1, 0, -40]], ['A-2', 'sash', '45/45', 2, [0.2, 0, 0, -20]]], kinh: [['canh', 2, [0.2, 0, 0, -160], [0, 1, 0, -240]]], pk: [['KE', 'Ke góc', 8]] },
      D4QT: { so_tren: 2, nhom: [['A-1', 'frame', '45/45', 1, [1, 0, 0, 0]], ['A-2', 'sash', '45/90', 8, [0, 1, -1, -10]], ['A-3', 'fixedBead', '90/90', 4, [0, 0, 1, -100]]], kinh: [['fix', 2, [0.5, 0, 0, -70], [0, 0, 1, -70]]], pk: [] },
      D4LT: { so_tren: 2, nhom: [['A-1', 'frame', '45/45', 1, [1, 0, 0, 0]]], kinh: [], pk: [] } } };
  eq(V.kiemHe(he), []);
  const a = V.tinhBo(M, [he], { ma_mau: 'D4Q', he: 'thu-ct', rong: 2800, cao: 2200, so_luong: 2 });
  eq([a.loi, gop(a), kinh(a), a.bang.pk], [[], { 'A-1|2800': 2, 'A-2|2160': 16, 'A-2|540': 4 }, ['400x1960×4'], [{ ma: 'KE', ten: 'Ke góc', sl: 16 }]]);
  const t = a.boc_tach.nhom[1]; eq([t.ten, t.kg_m, t.goc1, t.goc2, t.loai, a.boc_tach.pk[0].sl], ['Cánh', 2, '45', '90', 'sash', 16]);
  const b = V.tinhBo(M, [he], { ma_mau: 'D4Q', he: 'thu-ct', rong: 2800, cao: 2700, cao_tren: 500 });
  eq([b.loi, gop(b), kinh(b)], [[], { 'A-1|2800': 1, 'A-2|2190': 8, 'A-3|400': 4 }, ['1330x430×2']], 'có ô trên → dùng bảng đuôi T');
  ok(/chỉ có công thức khi có ô trên/.test(V.tinhBo(M, [he], { ma_mau: 'D4LT', he: 'thu-ct', rong: 2800, cao: 2700, cao_tren: 0 }).loi.join()), 'chỉ học mẫu có ô trên');
  ok(/mở ra ngoài/.test(V.tinhBo(M, [he], { ma_mau: 'D4Q', he: 'thu-ct', rong: 2800, cao: 2200, mo: 'trong' }).loi.join()));
  eq(V.kha(he).tren_mau, ['D4Q', 'D4QT', 'D4LT']);
  eq([a.luu_y, V.tinhBo(M, [Object.assign({}, he, { nhac: 'Hệ đang cập nhật' })], { ma_mau: 'D4Q', he: 'thu-ct', rong: 2800, cao: 2200 }).luu_y], [[], ['Hệ đang cập nhật']], 'câu nhắc của hệ');
  const hong = JSON.parse(JSON.stringify(he)); hong.ct.D4Q.nhom[0][4] = [1, 0, 0]; ok(/hỏng/.test(V.kiemHe(hong).join()));
  ok(/Thiếu công thức mẫu D2Q/.test(V.kiemHe(Object.assign({}, he, { mau: ['D2Q'] })).join()));
});

T('Kiểu phụ: hệ thiếu số thì báo, không đoán; trang Vẽ biết hệ làm được gì', () => {
  const l = (bo) => V.tinhBo(M, DS.concat(DS2), bo).loi[0] || '';
  ok(/đố ngang trong cánh/.test(l({ ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200, cao_do: 900 })), 'hệ không có đố cánh');
  ok(/nhỏ hơn bề rộng/.test(l({ ma_mau: 'D2QV', he: 'thu-di2', rong: 3000, cao: 2200, b1: 3000 })), 'phần cửa rộng bằng cả bộ');
  ok(/Rộng 2 cánh giữa/.test(l({ ma_mau: 'D4QL', he: 'thu-di2', rong: 2800, cao: 2200 })), 'thiếu B1');
  ok(/ô thoáng/.test(l({ ma_mau: 'D2QV', he: 'thu-di2', rong: 3000, cao: 2700, b1: 1400, cao_tren: 500 })), 'vách bên + ô thoáng chưa có');
  ok(l({ ma_mau: 'D2Q', he: 'thu-di2', rong: 1400, cao: 2200, cao_do: 2150 }), 'đố cao quá cánh');
  ok(l({ ma_mau: 'DX4', he: 'thu-xep', rong: 4100, cao: 2900, cao_tren: 500 }), 'xếp trượt có ô trên chưa có');
  const k = V.kha(HE_DI), k2 = V.kha(HE_DI2), k3 = V.kha(HE_3RAY);
  eq([k.chia_tren, k.do_canh, k2.chia_tren, k2.do_canh, k3.can_tren, k3.chia_tren, V.kha(HE_XEP).co_tren], [false, false, true, true, true, true, false]);
  const tu = V.dsMau(M, DS2).filter((m) => m.ma === 'TU1')[0], v = V.dsMau(M, DS2).filter((m) => m.ma === 'D2QV')[0];
  eq([tu.nhom, v.b1, v.nhan_b1, v.khong_tren], ['tu', 1400, 'Rộng phần cửa (mm)', true]);
});

T('Số ô trên vô lý bị chặn ở 12 (không treo máy chủ)', () => {
  const t0 = Date.now();
  [['D4QL', 'thu-di2', { b1: 2000 }], ['D4QT', 'thu-di', {}], ['S1QV', 'thu-di2', { b1: 900 }]].forEach((x) => [3e6, 1e12, -5, 2.5].forEach((n) => {
    const r = V.tinhBo(M, DS.concat(DS2), Object.assign({ ma_mau: x[0], he: x[1], rong: 2800, cao: 2700, cao_tren: 500, so_tren: n }, x[2]));
    ok(r && (r.svg || '').length < 200000, x[0] + ' / ' + n);
  }));
  ok(Date.now() - t0 < 2000, 'tính nhanh, không cấp phát theo số người dùng gõ');
});

T('Báo rõ khi chưa có công thức, không đoán bừa', () => {
  ok(/hệ/i.test(V.tinhBo(M, DS, { ma_mau: 'S2Q', he: 'thu-di', rong: 1200, cao: 1400 }).loi[0] || ''), 'mẫu không thuộc hệ');
  ok(/ô/i.test(V.tinhBo(M, DS, { ma_mau: 'D4QT', he: 'thu-di', rong: 2800, cao: 2700 }).loi[0] || ''), 'ô thoáng chia 2 chưa có công thức');
  ok(V.tinhBo(M, DS, { ma_mau: 'D2Q', he: 'khong-co', rong: 1400, cao: 2200 }).loi.length > 0, 'hệ không có');
  ok(V.tinhBo(M, DS, { ma_mau: 'D2Q', he: 'thu-di', rong: 0, cao: 2200 }).loi.length > 0, 'thiếu kích thước');
  ok(V.tinhBo(M, DS, { ma_mau: 'D2Q', he: 'thu-di', rong: 200, cao: 2200 }).loi.length > 0, 'cánh âm → báo lỗi');
  const x = V.tinhBo(M, DS, { ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200 });
  ok(x.svg && x.loi.length === 0, 'mẫu đúng vẫn chạy');
});

T('Danh sách mẫu vẽ được theo từng hệ; kiểm tra file hệ hỏng', () => {
  const ds = V.dsMau(M, DS);
  ok(ds.some((m) => m.ma === 'D2Q' && m.he.indexOf('thu-di') >= 0), 'D2Q vẽ được bằng hệ cửa đi');
  ok(!ds.some((m) => m.ma === 'DX4'), 'xếp trượt chưa có hệ → không hiện');
  eq(V.kiemHe({ id: 'x', ten: 'X', kieu: 'khong-co', mau: [], ma: {}, so: {} }).length > 0, true, 'kiểu lạ bị từ chối');
  eq(V.kiemHe(Object.assign({}, HE_DI, { so: Object.assign({}, HE_DI.so, { s_khung: undefined }) })).length > 0, true, 'thiếu số bị từ chối');
  eq(V.kiemHe(HE_DI), [], 'hệ thử hợp lệ');
});

T('Góc riêng cho thanh đứng; vách đổi số ô', () => {
  const he = JSON.parse(JSON.stringify(HE_DI)); he.ma.khung.goc_dung = '45-90';
  const kq = V.tinhBo(M, [he], { ma_mau: 'D1Q', he: 'thu-di', rong: 900, cao: 2200 });
  const k = kq.boc_tach.nhom.filter((x) => x.ma === 'TK-1');
  eq(k.map((x) => x.goc1 + '/' + x.goc2), ['45/45', '45/90'], 'khung trên 45-45, khung đứng 45-90');
  const v = V.tinhBo(M, DS, { ma_mau: 'V3', he: 'thu-vach', rong: 4000, cao: 2000, so_o: 4 });
  eq(gop(v)['VD-1|1950'], 3, '4 ô → 3 đố đứng');
  eq(kinh(v).length, 4);
  const w = V.tinhBo(M, DS, { ma_mau: 'V2T', he: 'thu-vach', rong: 2400, cao: 2700, cao_tren: 600, so_tren: 2 });
  eq([gop(w)['VD-1|2065'], gop(w)['VD-1|565']], [1, 1], 'lưới 2×2: đố đứng cắt khúc từng hàng');
  eq(kinh(w), ['1150x2050×1', '1150x2050×1', '1150x550×1', '1150x550×1']);
});

// ---- nẹp theo độ dày kính: nep_day = { mã nẹp gốc: [[dày tới (mm), mã nẹp, tên, kg/m], …] }
const NEP_DAY = { 'TN-1': [[10, 'TN-1'], [21, 'TN-1H', 'Nẹp kính hộp', 0.2], [24, 'TN-1D', 'Nẹp kính dày', 0.3]], 'TN-2': [[8, 'TN-2'], [21, 'TN-2H', 'Nẹp hộp ô trên', 0.1]] };
const HE_NEP = Object.assign({}, HE_DI, { id: 'thu-nep', nep_day: NEP_DAY });
const tinhNep = (kinh, them, he) => V.tinhBo(M, [he || HE_NEP], Object.assign({ ma_mau: 'D2QT', he: (he || HE_NEP).id, rong: 1400, cao: 2700, cao_tren: 500, kinh: kinh }, them));
const maNep = (kq) => Array.from(new Set(kq.bang.thanh.map((t) => t.ma).filter((m) => /^TN/.test(m)))).sort();

T('Kính hộp: tự đổi mã nẹp theo độ dày, chiều dài + số lượng giữ nguyên, có câu báo', () => {
  const mong = tinhNep('Cường lực 8mm'), hop = tinhNep('Kính hộp 5-9-5 có nan');
  eq([mong.loi, hop.loi], [[], []]);
  eq([maNep(mong), maNep(hop)], [['TN-1', 'TN-2'], ['TN-1H', 'TN-2H']]);
  eq(hop.bang.thanh.map((t) => [t.dai, t.sl, t.goc]), mong.bang.thanh.map((t) => [t.dai, t.sl, t.goc]), 'chỉ đổi mã');
  eq(hop.bang.kinh, mong.bang.kinh, 'cỡ kính giữ nguyên');
  const x = hop.boc_tach.nhom.filter((t) => t.ma === 'TN-1H')[0];
  eq([x.ten, x.kg_m, x.loai], ['Nẹp kính hộp', 0.2, 'sashBead'], 'xưởng nhận mã, tên, cân nặng mới');
  eq(mong.luu_y, [], 'kính mỏng không nhắc gì');
  eq(hop.luu_y, ['Kính dày 19 mm: đã đổi nẹp TN-1 → TN-1H, TN-2 → TN-2H.']);
});

T('Đọc độ dày kính từ tên người dùng gõ', () => {
  const nep1 = (k) => maNep(tinhNep(k))[0];
  ['', 'Kính trắng', '8 mm', 'kính 8.38', 'dán an toàn 8,38', 'kính 10 ly', 'dán 10.38mm', 'cường lực 8mm 2 tấm'].forEach((k) => eq(nep1(k), 'TN-1', k));
  ['Kính hộp 19 mm (5-9-5) có nan', 'KINH HOP 19MM', 'hộp 5+9A+5', 'hộp 5mm-9A-5mm', 'kính hộp 2 lớp 19', 'cường lực 12'].forEach((k) => eq(nep1(k), 'TN-1H', k));
  ['kính hộp 8.38-9-5', 'hộp 6-12-6', 'hop 24mm'].forEach((k) => eq(nep1(k), 'TN-1D', k));
  eq(maNep(tinhNep('dán 8.38')), ['TN-1', 'TN-2'], '8.38 tính như kính 8');
});

T('Không chọn được nẹp thì giữ nẹp gốc và nói rõ', () => {
  const ba = tinhNep('kính hộp 5-9-5-9-5'), thieu = tinhNep('Kính hộp có nan');
  eq([maNep(ba), maNep(thieu)], [['TN-1', 'TN-2'], ['TN-1', 'TN-2']]);
  eq(ba.luu_y, ['Kính dày 33 mm: hệ này không có nẹp vừa thay cho TN-1, TN-2 — chưa cắt nẹp.']);
  eq(thieu.luu_y, ['Kính hộp chưa ghi độ dày (VD 5-9-5): đang tính nẹp kính đơn.']);
  const khong = V.tinhBo(M, DS, { ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200, kinh: 'kính hộp 5-9-5' });
  eq([khong.loi, khong.luu_y], [[], ['Hệ này chưa có bảng nẹp cho kính dày 19 mm: kiểm nẹp, gioăng trước khi cắt.']]);
});

T('Hệ học theo bảng cũng đổi nẹp; mã mới trùng mã gốc khác thì không đổi tiếp', () => {
  const he = { id: 'thu-ct', ten: 'Hệ bảng', kieu: 'cong_thuc', mau: ['D1Q'], ma: { 'TN-1': { ten: 'Nẹp 1', kg_m: 1 }, 'TN-2': { ten: 'Nẹp 2', kg_m: 2 } },
    ct: { D1Q: { so_tren: 0, nhom: [['TN-1', 'sashBead', '90/90', 2, [1, 0, 0, -100]], ['TN-2', 'fixedBead', '90/90', 2, [0, 1, 0, -100]]], kinh: [] } },
    nep_day: { 'TN-1': [[10, 'TN-1'], [26, 'TN-2', 'Nẹp 2', 2]], 'TN-2': [[10, 'TN-2'], [26, 'TN-3', 'Nẹp 3', 3]] } };
  const kq = V.tinhBo(M, [he], { ma_mau: 'D1Q', he: 'thu-ct', rong: 900, cao: 2200, kinh: 'hộp 5-9-5' });
  eq(kq.loi, []);
  eq(gop(kq), { 'TN-2|800': 2, 'TN-3|2100': 2 });
});

T('Bảng nẹp hỏng trong file hệ bị từ chối', () => {
  [[], { 'TN-1': [] }, { 'TN-1': [['dày', 'TN-9']] }, { 'TN-1': [[21]] }, { 'TN-1': [[21, 'TN-9'], [10, 'TN-1']] }].forEach((x) => eq(V.kiemHe(Object.assign({}, HE_DI, { nep_day: x })), ['Bảng nẹp theo độ dày kính (nep_day) hỏng.'], JSON.stringify(x)));
  eq(V.kiemHe(HE_NEP), []);
});

T('tinhBo trả các ô mở (kiểu, số cánh, cỡ) để chọn phụ kiện', () => {
  const he = { id: 'x', ten: 'X', kieu: 'cong_thuc', mau: ['D4Q', 'D4L', 'S4Q', 'V2', 'D2QT'], ma: { 'A-1': { ten: 'A' } }, ct: {} };
  ['D4Q', 'D4L', 'S4Q', 'V2', 'D2QT', 'D2QTT'].forEach((m) => { he.ct[m] = { so_tren: /T/.test(m) ? 1 : 0, nhom: [['A-1', 'frame', '45/45', 1, [1, 0, 0, 0]]], kinh: [] }; });
  const o = (ma, rong, cao, them) => { const r = V.tinhBo(M, [he], Object.assign({ ma_mau: ma, he: 'x', rong: rong, cao: cao }, them)); eq(r.loi, [], ma); return [r.nhom].concat(r.o_mo.map((x) => [x.kieu, x.canh, Math.round(x.rong), Math.round(x.cao)].join(' '))); };
  eq(o('D4Q', 2800, 2200), ['cua_di', 'quay 4 2690 2145']); eq(o('D4L', 3200, 2400), ['cua_di', 'lua 4 3090 2290']);
  eq(o('S4Q', 2400, 1400), ['cua_so', 'quay 2 1115 1290', 'quay 2 1115 1290']); eq(o('V2', 2400, 1400), ['vach']);
});
chay('vẽ riêng · bóc tách');
