// ==UserScript==
// @name         Một Nhà · Vẽ cửa
// @namespace    motnha.vn
// @version      0.5.5
// @description  Vẽ cửa nhôm vào WindoorCraft từ kích thước và mẫu có sẵn
// @match        https://ln.windoorcraft.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
/* Một Nhà · Vẽ cửa v0.5.5 — tiện ích vẽ cửa nhôm trong WindoorCraft. */
// ===== src/mnwd-core.js =====
/* Một Nhà · Vẽ cửa — LÕI TÍNH TOÁN
 * Không phụ thuộc trình duyệt: chạy được trong Node (phép thử) và trong trang WindoorCraft.
 *
 * Quy ước toạ độ: gốc (0,0) ở góc TRÊN-TRÁI phủ bì khung, x sang phải, y xuống dưới, đơn vị mm.
 * Mọi số đo "ô trên / ô dưới / vách bên" tính tới TIM ĐỐ — trùng với số WindoorCraft ghi trên bản vẽ.
 */
(function (G) {
  'use strict';
  const M = G.MNWD = G.MNWD || {};
  M.PHIEN_BAN = '0.5.5';
  M.LOGO_CTG_DATA = "data:image/png;base64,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";

  // ------------------------------------------------------------------ số
  /** Đọc số gõ kiểu Việt: "1600", "1.600", "1600,5", " 2 700 " */
  M.so = function (v, mac_dinh) {
    if (typeof v === 'number') return isFinite(v) ? v : (mac_dinh === undefined ? NaN : mac_dinh);
    if (v === null || v === undefined) return mac_dinh === undefined ? NaN : mac_dinh;
    let s = String(v).trim().replace(/\s|mm$/gi, '').replace(/mm$/i, '');
    if (s === '') return mac_dinh === undefined ? NaN : mac_dinh;
    if (s.indexOf(',') >= 0) {
      s = s.replace(/\./g, '').replace(',', '.'); // phẩy là thập phân, chấm là ngăn nghìn
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, ''); // 1.600 → 1600
    }
    const n = Number(s);
    return isFinite(n) ? n : (mac_dinh === undefined ? NaN : mac_dinh);
  };
  const so = M.so;
  const nguyen = (v, md, min, max) => {
    let n = Math.round(so(v, md));
    if (!isFinite(n)) n = md;
    if (min !== undefined && n < min) n = min;
    if (max !== undefined && n > max) n = max;
    return n;
  };
  const duong = (v, md) => { const n = so(v, md); return isFinite(n) && n > 0 ? n : (md || 0); };
  const trong = (v, ds, md) => (ds.indexOf(v) >= 0 ? v : md);
  M.tron = function (v, buoc) {
    if (!buoc) return Math.round(v * 1000) / 1000;
    return Math.round(v / buoc) * buoc;
  };
  M.ghi = function (v) { // in số gọn: 1600 / 805.5
    const n = Math.round(v * 10) / 10;
    return (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : String(n).replace('.', ','));
  };

  // ------------------------------------------------------------------ danh mục
  M.LOAI = { vach: 'Vách kính', cua_so: 'Cửa sổ', cua_di: 'Cửa đi' };
  M.KIEU = {
    fix: 'Kính cố định',
    quay: 'Mở quay 1 cánh',
    quay2: 'Mở quay 2 cánh',
    quay4: 'Mở quay 4 cánh (2 phụ + 2 chính)',
    hat: 'Mở hất',
    lua: 'Lùa',
    xep: 'Xếp trượt',
  };
  M.KIEU_CHINH = ['fix', 'quay', 'quay2', 'quay4', 'hat', 'lua', 'xep'];
  M.KIEU_PHU = ['fix', 'quay', 'hat'];
  M.KIEU_TREN = ['fix', 'hat'];
  M.KIEU_KHOA = [
    ['tu_dong', 'Tự động theo loại cửa'],
    ['da_diem', 'Khoá tay gạt đa điểm'],
    ['don_diem', 'Khoá tay gạt đơn điểm (WC / Phòng)'],
    ['chu_d', 'Khoá chữ D / bán nguyệt cửa lùa'],
    ['tay_nam_so', 'Tay nắm đa điểm cửa sổ'],
    ['chot_sap', 'Chốt sập tự động cửa lùa'],
    ['khong', 'Không tính phụ kiện khoá'],
  ];

  /** Danh mục Hãng Phụ kiện thông dụng tại Việt Nam (Kinlong, 3H, Draho, Bogo/Sigico, Cmech) kèm hệ số giá chuẩn */
  M.HANG_PK = [
    { ma: 'KINLONG', ten: 'Kinlong chính hãng (Loại 1)', ngan: 'Kinlong', phan_khuc: 'Phổ thông chuẩn', hs_von: 1.0, hs_ban: 1.0, ghi_chu: 'Quốc dân, dễ thay thế, thợ quen lắp; lưu ý tránh hàng nhái loại 2/3' },
    { ma: '3H', ten: '3H (Hehexin) chính hãng', ngan: '3H', phan_khuc: 'Tầm trung bền bỉ (Khuyên dùng)', hs_von: 1.08, hs_ban: 1.12, ghi_chu: 'Cơ khí đầm chắc, nước sơn tĩnh điện bền, rất ít hàng giả, tỷ lệ bảo hành thấp' },
    { ma: 'DRAHO', ten: 'Draho chính hãng', ngan: 'Draho', phan_khuc: 'Tầm trung lành tính', hs_von: 1.05, hs_ban: 1.08, ghi_chu: 'Đồng bộ chuẩn Xingfa 55/93, ốc vít Inox 304, lành tính cho công trình' },
    { ma: 'BOGO', ten: 'Bogo / Sigico Anode cao cấp', ngan: 'Bogo', phan_khuc: 'Cận cao cấp (Màu Champagne)', hs_von: 1.55, hs_ban: 1.65, ghi_chu: 'Bề mặt Anode kháng muối biển đẹp như Cmech nhưng giá mềm hơn 40%' },
    { ma: 'CMECH', ten: 'Cmech (Mỹ — Hạng sang)', ngan: 'Cmech', phan_khuc: 'Cao cấp / Biệt thự', hs_von: 2.40, hs_ban: 2.60, ghi_chu: 'Công nghệ M-Treatment chống oxy hoá 10 năm, siêu êm, biên lợi nhuận cao' },
  ];

  /** Danh mục Phụ kiện Khoá · Bản lề · Chốt · Bánh xe chuẩn ngành nhôm kính (xưởng chỉnh giá ở Cài đặt → Giá vốn) */
  M.DANH_MUC_PK = [
    { ma: 'PK-KDD', ten: 'Bộ khoá tay gạt đa điểm (Cửa đi mở quay)', dvt: 'bộ', nhom: 'khoa', gia_von: 420000, gia_ban: 650000 },
    { ma: 'PK-KD1', ten: 'Bộ khoá tay gạt đơn điểm (Cửa đi 1 cánh / WC)', dvt: 'bộ', nhom: 'khoa', gia_von: 280000, gia_ban: 450000 },
    { ma: 'PK-KLD', ten: 'Bộ khoá chữ D / đa điểm (Cửa đi mở lùa)', dvt: 'bộ', nhom: 'khoa', gia_von: 320000, gia_ban: 500000 },
    { ma: 'PK-KXT', ten: 'Bộ khoá đa điểm + tay nắm (Cửa xếp trượt)', dvt: 'bộ', nhom: 'khoa', gia_von: 550000, gia_ban: 850000 },
    { ma: 'PK-TNS', ten: 'Tay nắm đa điểm + thanh chuyển động (Cửa sổ)', dvt: 'bộ', nhom: 'khoa', gia_von: 145000, gia_ban: 240000 },
    { ma: 'PK-CSL', ten: 'Chốt sập tự động / khoá bán nguyệt (Cửa sổ lùa)', dvt: 'cái', nhom: 'khoa', gia_von: 65000, gia_ban: 110000 },
    { ma: 'PK-BL4D', ten: 'Bản lề 4D/3D chịu lực (Cửa đi mở quay)', dvt: 'cái', nhom: 'ban_le', gia_von: 95000, gia_ban: 150000 },
    { ma: 'PK-BLA', ten: 'Bản lề chữ A Inox 304 (Cửa sổ quay / hất)', dvt: 'đôi', nhom: 'ban_le', gia_von: 90000, gia_ban: 150000 },
    { ma: 'PK-CG', ten: 'Thanh chống gió / hạn vị (Cửa sổ mở hất)', dvt: 'đôi', nhom: 'ban_le', gia_von: 75000, gia_ban: 120000 },
    { ma: 'PK-CA', ten: 'Chốt âm cánh phụ (trên + dưới)', dvt: 'cái', nhom: 'chot', gia_von: 85000, gia_ban: 140000 },
    { ma: 'PK-BXD', ten: 'Bánh xe đôi chịu lực + dẫn hướng (Cửa đi lùa)', dvt: 'cái', nhom: 'banh_xe', gia_von: 95000, gia_ban: 150000 },
    { ma: 'PK-BXS', ten: 'Bánh xe đôi (Cửa sổ lùa)', dvt: 'cái', nhom: 'banh_xe', gia_von: 45000, gia_ban: 75000 },
    { ma: 'PK-BXX', ten: 'Bộ bánh xe treo + bản lề trục (Cửa xếp trượt)', dvt: 'bộ', nhom: 'banh_xe', gia_von: 480000, gia_ban: 750000 },
    { ma: 'VT-PHU', ten: 'Vật tư phụ (Gioăng EPDM, keo Silicone, vít Inox, ke góc)', dvt: 'm²', nhom: 'vat_tu', gia_von: 55000, gia_ban: 80000 },
  ];

  /** Danh mục Hệ nhôm & Giá vốn nhôm các hệ chuẩn (đ/kg nhôm, tỷ trọng kg/m², đơn giá bán thân cửa đ/m²) */
  M.HE_NHOM_CHUAN = [
    { ma: 'XF55-DI', ten: 'Xingfa Hệ 55 — Cửa đi mở quay (dày 2.0mm)', loai: 'cua_di', kieu: 'quay', gia_von_kg: 115000, kg_m2: 10.5, gia_ban_m2: 1850000 },
    { ma: 'XF55-SO', ten: 'Xingfa Hệ 55 — Cửa sổ mở quay / hất (dày 1.4mm)', loai: 'cua_so', kieu: 'quay', gia_von_kg: 115000, kg_m2: 8.2, gia_ban_m2: 1650000 },
    { ma: 'XF55-VACH', ten: 'Xingfa Hệ 55 — Vách kính cố định (dày 1.4mm)', loai: 'vach', kieu: 'fix', gia_von_kg: 112000, kg_m2: 5.2, gia_ban_m2: 1250000 },
    { ma: 'XF93-LUA', ten: 'Xingfa Hệ 93 — Cửa đi & Cửa sổ mở lùa (dày 2.0mm)', loai: 'cua_di', kieu: 'lua', gia_von_kg: 116000, kg_m2: 9.5, gia_ban_m2: 1750000 },
    { ma: 'XF55-LUA', ten: 'Xingfa Hệ 55 — Cửa sổ lùa 55 (dày 1.4mm)', loai: 'cua_so', kieu: 'lua', gia_von_kg: 114000, kg_m2: 7.6, gia_ban_m2: 1550000 },
    { ma: 'XF63-XEP', ten: 'Xingfa Hệ 63 — Cửa đi xếp trượt (dày 1.8–2.0mm)', loai: 'cua_di', kieu: 'xep', gia_von_kg: 120000, kg_m2: 11.5, gia_ban_m2: 2150000 },
    { ma: 'HE55-VAT', ten: 'Hệ 55 Vát cạnh (PMA / JMA / Yangli dày 1.2–1.4mm)', loai: 'cua_so', kieu: 'quay', gia_von_kg: 105000, kg_m2: 6.8, gia_ban_m2: 1450000 },
    { ma: 'THUYLUC', ten: 'Hệ Nhôm Thuỷ Lực bản lớn (120 / 180mm)', loai: 'cua_di', kieu: 'quay2', gia_von_kg: 125000, kg_m2: 13.0, gia_ban_m2: 2600000 },
    { ma: 'MATDUNG65', ten: 'Hệ Mặt dựng lộ đố / giấu đố (Hệ 65)', loai: 'vach', kieu: 'fix', gia_von_kg: 118000, kg_m2: 11.0, gia_ban_m2: 2100000 },
  ];

  /** Danh mục Kính chuẩn (đ/m²) */
  M.KINH_CHUAN = [
    { ma: 'K638', ten: 'Kính dán an toàn 6.38mm', gia_von_m2: 210000, gia_ban_m2: 280000 },
    { ma: 'K838', ten: 'Kính dán an toàn 8.38mm', gia_von_m2: 260000, gia_ban_m2: 340000 },
    { ma: 'K1038', ten: 'Kính dán an toàn 10.38mm', gia_von_m2: 320000, gia_ban_m2: 420000 },
    { ma: 'CL8', ten: 'Kính cường lực 8mm', gia_von_m2: 240000, gia_ban_m2: 320000 },
    { ma: 'CL10', ten: 'Kính cường lực 10mm', gia_von_m2: 290000, gia_ban_m2: 380000 },
    { ma: 'CL12', ten: 'Kính cường lực 12mm', gia_von_m2: 360000, gia_ban_m2: 460000 },
    { ma: 'KHOP19', ten: 'Kính hộp cách âm 5-9-5mm (19mm)', gia_von_m2: 520000, gia_ban_m2: 680000 },
  ];

  /** Giới hạn cảnh báo — SỐ THAM KHẢO NGÀNH, xưởng chốt lại trong thẻ Cài đặt. */
  M.GIOI_HAN = {
    quay_so: { rong_min: 350, rong_max: 800, cao_min: 400, cao_max: 1600 },
    hat: { rong_min: 350, rong_max: 1000, cao_min: 350, cao_max: 1200 },
    quay_di: { rong_min: 500, rong_max: 1000, cao_min: 1800, cao_max: 2600 },
    lua: { rong_min: 450, rong_max: 1500, cao_min: 500, cao_max: 2800 },
    xep: { rong_min: 450, rong_max: 900, cao_min: 1800, cao_max: 2800 },
    fix: { dien_tich_max: 3.0 },
    khung: { dai_max: 5800 },
  };
  M.TEN_GIOI_HAN = {
    quay_so: 'Cánh cửa sổ mở quay', hat: 'Cánh mở hất', quay_di: 'Cánh cửa đi mở quay',
    lua: 'Cánh lùa', xep: 'Cánh xếp trượt', fix: 'Ô kính cố định', khung: 'Thanh khung',
  };

  M.CAI_DAT = {
    khe: { cua_so: { rong: 10, cao: 10 }, cua_di: { rong: 10, cao: 5 }, vach: { rong: 10, cao: 10 } },
    chia_deu: 'theo_pm', // 'theo_pm' | 'lot_long' | 'tim'
    // giá vốn của xưởng: nhom_kg > 0 → áp cho mọi thanh nhôm; theo_he[mã hệ] → giá vốn theo hệ nhôm; phu_kien[mã] → giá phụ kiện khoá; hang_pk → hãng mặc định
    gia_von: { nhom_kg: 0, theo_ma: {}, da_gap: {}, theo_he: {}, theo_kinh: {}, phu_kien: {}, hang_pk: 'KINLONG' },
    // chế độ nhân viên báo giá: khoá = ẩn giá vốn, lãi; ma = mã băm của PIN (khoá giao diện, không phải bảo mật thật)
    nhan_vien: { khoa: false, ma: '' },
    // sản xuất: cây nhôm, hao hụt; máy chủ nhận file cắt (máy cắt tự lấy về)
    san_xuat: { cay: 5800, hao_dau: 10, mach: 12, may_chu: 'https://sxnhom.motnha.vn', khoa_may: '' },
    bao_gia: { cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989', vat: 0, ghi_chu: 'Đơn giá theo bảng giá hệ nhôm trong WindoorCraft, đã gồm nhôm, kính, phụ kiện, sản xuất và lắp đặt. Báo giá có hiệu lực 15 ngày.' },
    khung_ten: {
      phu_de: 'KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN',
      website: 'Ctgdoors.vn',
      nguoi_ve: 'Phòng Kỹ thuật',
      nguoi_kiem: 'Quản lý Kỹ thuật',
      mau_nhom: 'Xám đá (Ghi sần)',
      phu_kien: 'Đồng bộ chính hãng',
      luu_y: '1. Quý khách vui lòng kiểm tra kỹ kích thước, số lượng, hệ nhôm, màu sắc, loại kính và quy cách mở.\n2. Mọi thay đổi xin báo trước khi xưởng tiến hành cắt nhôm sản xuất.',
      logo: '',
    },
    lam_tron: 1, // mm; 0 = không làm tròn
    gioi_han: M.GIOI_HAN,
    he_nhom_theo_mau: {}, // mã mẫu → id hệ nhôm đã dùng lần trước
    mau_rieng: [], // mẫu của xưởng
    kieu_so: 'phu_bi',
  };

  // ------------------------------------------------------------------ mẫu
  const mau = (ma, nhom, ten, rong, cao, ch) => ({ ma, nhom, ten, rong, cao, cau_hinh: ch || {} });
  M.MAU = [
    // --- Vách kính cố định
    mau('V1', 'vach', 'Vách kính 1 ô', 1200, 1400, { chinh: { kieu: 'fix', so: 1 } }),
    mau('V2', 'vach', 'Vách kính 2 ô', 2400, 1400, { chinh: { kieu: 'fix', so: 2 } }),
    mau('V3', 'vach', 'Vách kính 3 ô', 3600, 2400, { chinh: { kieu: 'fix', so: 3 } }),
    mau('V2T', 'vach', 'Vách kính 2 ô + ô trên', 2400, 2700, { chinh: { kieu: 'fix', so: 2 }, tren: { cao: 600, kieu: 'fix', so: 0 } }),
    // --- Cửa sổ mở quay
    mau('S1Q', 'cua_so', 'Cửa sổ 1 cánh mở quay', 700, 1400, { chinh: { kieu: 'quay', so: 1, huong: 'trai' } }),
    mau('S2Q', 'cua_so', 'Cửa sổ 2 cánh mở quay', 1200, 1400, { chinh: { kieu: 'quay2', so: 1 } }),
    mau('S2QT', 'cua_so', 'Cửa sổ 2 cánh mở quay + ô trên', 1200, 1800, { chinh: { kieu: 'quay2', so: 1 }, tren: { cao: 400, kieu: 'fix', so: 1 } }),
    mau('S4Q', 'cua_so', 'Cửa sổ 4 cánh mở quay (2 cặp)', 2400, 1400, { chinh: { kieu: 'quay2', so: 2 } }),
    mau('SQFQ', 'cua_so', 'Cửa sổ 2 cánh quay + fix giữa', 2000, 1400, { chinh: { kieu: 'fix', so: 1 }, trai: { rong: 600, kieu: 'quay' }, phai: { rong: 600, kieu: 'quay' } }),
    // --- Cửa sổ mở hất
    mau('S1H', 'cua_so', 'Cửa sổ 1 cánh mở hất', 700, 1000, { chinh: { kieu: 'hat', so: 1 } }),
    mau('S2H', 'cua_so', 'Cửa sổ 2 cánh mở hất', 1400, 1000, { chinh: { kieu: 'hat', so: 2 } }),
    mau('S1HD', 'cua_so', 'Cửa sổ mở hất + fix dưới', 700, 1600, { chinh: { kieu: 'hat', so: 1 }, duoi: { cao: 600, kieu: 'fix', so: 1 } }),
    // --- Cửa sổ lùa
    mau('S2L', 'cua_so', 'Cửa sổ lùa 2 cánh', 1400, 1200, { chinh: { kieu: 'lua', canh: 2 } }),
    mau('S3L', 'cua_so', 'Cửa sổ lùa 3 cánh', 2100, 1200, { chinh: { kieu: 'lua', canh: 3 } }),
    mau('S4L', 'cua_so', 'Cửa sổ lùa 4 cánh', 2800, 1400, { chinh: { kieu: 'lua', canh: 4 } }),
    mau('S2LT', 'cua_so', 'Cửa sổ lùa 2 cánh + ô trên', 1400, 1700, { chinh: { kieu: 'lua', canh: 2 }, tren: { cao: 400, kieu: 'fix', so: 1 } }),
    // --- Cửa đi mở quay
    mau('D1Q', 'cua_di', 'Cửa đi 1 cánh mở quay', 900, 2200, { chinh: { kieu: 'quay', so: 1, huong: 'trai' } }),
    mau('D1QT', 'cua_di', 'Cửa đi 1 cánh + ô thoáng', 900, 2700, { chinh: { kieu: 'quay', so: 1, huong: 'trai' }, tren: { cao: 500, kieu: 'fix', so: 1 } }),
    mau('D2Q', 'cua_di', 'Cửa đi 2 cánh mở quay', 1400, 2200, { chinh: { kieu: 'quay2', so: 1 } }),
    mau('D2QT', 'cua_di', 'Cửa đi 2 cánh + ô thoáng', 1400, 2700, { chinh: { kieu: 'quay2', so: 1 }, tren: { cao: 500, kieu: 'fix', so: 1 } }),
    mau('D2QF', 'cua_di', 'Cửa đi 2 cánh + 2 vách fix + ô thoáng', 2400, 2700, { chinh: { kieu: 'quay2', so: 1 }, tren: { cao: 500, kieu: 'fix', so: 1 }, trai: { rong: 500, kieu: 'fix' }, phai: { rong: 500, kieu: 'fix' } }),
    mau('D4Q', 'cua_di', 'Cửa đi 4 cánh mở quay', 2800, 2200, { chinh: { kieu: 'quay4', so: 1 } }),
    mau('D4QT', 'cua_di', 'Cửa đi 4 cánh mở quay + ô thoáng', 2800, 2700, { chinh: { kieu: 'quay4', so: 1 }, tren: { cao: 500, kieu: 'fix', so: 2 } }),
    // --- Cửa đi lùa
    mau('D2L', 'cua_di', 'Cửa đi lùa 2 cánh', 1800, 2200, { chinh: { kieu: 'lua', canh: 2 } }),
    mau('D3L', 'cua_di', 'Cửa đi lùa 3 cánh', 2700, 2200, { chinh: { kieu: 'lua', canh: 3 } }),
    mau('D4L', 'cua_di', 'Cửa đi lùa 4 cánh', 3200, 2400, { chinh: { kieu: 'lua', canh: 4 } }),
    mau('D4LT', 'cua_di', 'Cửa đi lùa 4 cánh + ô thoáng', 3200, 2800, { chinh: { kieu: 'lua', canh: 4 }, tren: { cao: 500, kieu: 'fix', so: 2 } }),
    // --- Xếp trượt
    mau('DX4', 'cua_di', 'Cửa xếp trượt 4 cánh (3+1)', 3200, 2400, { chinh: { kieu: 'xep', xep_trai: 3, xep_phai: 1 } }),
    mau('DX6', 'cua_di', 'Cửa xếp trượt 6 cánh (3+3)', 4800, 2400, { chinh: { kieu: 'xep', xep_trai: 3, xep_phai: 3 } }),
  ];
  M.NHOM_MAU = [
    { ma: 'cua_di', ten: 'Cửa đi' },
    { ma: 'cua_so', ten: 'Cửa sổ' },
    { ma: 'vach', ten: 'Vách kính' },
  ];
  /** Tìm mẫu theo mã (không phân biệt hoa thường), kể cả mẫu riêng của xưởng. */
  M.timMau = function (ma, mau_rieng) {
    if (!ma) return null;
    const k = String(ma).trim().toUpperCase();
    const ds = (mau_rieng || []).concat(M.MAU);
    for (let i = 0; i < ds.length; i++) if (String(ds[i].ma).toUpperCase() === k) return ds[i];
    return null;
  };

  // ------------------------------------------------------------------ chuẩn hoá cấu hình một bộ cửa
  const vung = (v, md) => {
    v = v || {};
    return {
      cao: Math.max(0, so(v.cao, md.cao || 0)) || 0,
      rong: Math.max(0, so(v.rong, md.rong || 0)) || 0,
      kieu: v.kieu || md.kieu || 'fix',
      so: nguyen(v.so, md.so === undefined ? 1 : md.so, 0, 12),
    };
  };
  /**
   * Chuẩn hoá cấu hình một bộ cửa. `v` có thể thiếu trường, số có thể là chữ gõ kiểu Việt.
   * `cai_dat` (tuỳ chọn) cấp khe hở mặc định cho ô chờ.
   */
  M.chuanHoa = function (v, cai_dat) {
    v = v || {};
    const cd = cai_dat || M.CAI_DAT;
    const loai = trong(v.loai, ['vach', 'cua_so', 'cua_di'], 'cua_so');
    const khe_md = (cd.khe && cd.khe[loai]) || { rong: 0, cao: 0 };
    const c = v.chinh || {};
    const m = {
      ky_hieu: String(v.ky_hieu === undefined || v.ky_hieu === null ? '' : v.ky_hieu).trim(),
      so_luong: nguyen(v.so_luong, 1, 1, 9999),
      vi_tri: String(v.vi_tri || '').trim(),
      ghi_chu: String(v.ghi_chu || '').trim(),
      ma_mau: String(v.ma_mau || '').trim(),
      ten: String(v.ten || '').trim(),
      loai: loai,
      rong: Math.max(0, so(v.rong, 0)) || 0,
      cao: Math.max(0, so(v.cao, 0)) || 0,
      kieu_so: trong(v.kieu_so, ['phu_bi', 'o_cho'], cd.kieu_so || 'phu_bi'),
      khe_rong: Math.max(0, so(v.khe_rong, khe_md.rong)) || 0,
      khe_cao: Math.max(0, so(v.khe_cao, khe_md.cao)) || 0,
      khung: trong(v.khung, ['tu_dong', '4_canh', '3_canh'], 'tu_dong'),
      tren: vung(v.tren, { cao: 0, kieu: 'fix', so: 1 }),
      duoi: vung(v.duoi, { cao: 0, kieu: 'fix', so: 1 }),
      trai: vung(v.trai, { rong: 0, kieu: 'fix', so: 1 }),
      phai: vung(v.phai, { rong: 0, kieu: 'fix', so: 1 }),
      chinh: {
        kieu: trong(c.kieu, M.KIEU_CHINH, 'fix'),
        so: nguyen(c.so, 1, 1, 12),
        huong: trong(c.huong, ['trai', 'phai', 'doi_xung'], 'doi_xung'),
        canh: nguyen(c.canh, 2, 1, 8),
        xep_trai: nguyen(c.xep_trai, 3, 0, 8),
        xep_phai: nguyen(c.xep_phai, 0, 0, 8),
        lua_kieu: (c.lua_kieu === null || c.lua_kieu === undefined || c.lua_kieu === '') ? null : nguyen(c.lua_kieu, 0, 0, 999),
      },
      mo: trong(v.mo, ['mac_dinh', 'ngoai', 'trong'], 'mac_dinh'),
      do_suot: trong(v.do_suot, ['ngang', 'dung'], 'ngang'),
      he_nhom: (v.he_nhom === null || v.he_nhom === undefined || v.he_nhom === '' || v.he_nhom === 0 || v.he_nhom === '0') ? null : (isFinite(Number(v.he_nhom)) ? Number(v.he_nhom) : null),
      he_nhom_ten: String(v.he_nhom_ten || ''),
      kinh: String(v.kinh === undefined || v.kinh === null ? '' : v.kinh).replace(/\s+/g, ' ').trim(), // tên loại kính trong WindoorCraft; rỗng = loại mặc định của hệ nhôm
      kieu_khoa: trong(v.kieu_khoa, ['tu_dong', 'da_diem', 'don_diem', 'chu_d', 'tay_nam_so', 'chot_sap', 'khong'], 'tu_dong'),
      hang_pk: trong(String(v.hang_pk || '').toUpperCase(), ['THEO_DON', 'KINLONG', '3H', 'DRAHO', 'BOGO', 'CMECH'], 'THEO_DON'),
      mau_nhom: trong(v.mau_nhom, ['xam_da', 'nau_cafe', 'van_go', 'den_min', 'trang_su', 'champagne'], (cd && cd.mau_nhom_md) || 'xam_da'),
      tu_do: v.tu_do ? M.chuanCay(v.tu_do) : null, // hình thái tự chia ô (cây); có thì dùng thay cho các vùng trên/dưới/trái/phải/chính
    };
    m.tren.kieu = trong(m.tren.kieu, M.KIEU_TREN, 'fix');
    m.duoi.kieu = 'fix';
    m.trai.kieu = trong(m.trai.kieu, M.KIEU_PHU, 'fix');
    m.phai.kieu = trong(m.phai.kieu, M.KIEU_PHU, 'fix');
    if (m.chinh.kieu === 'xep' && m.chinh.xep_trai + m.chinh.xep_phai < 2) { m.chinh.xep_trai = 3; m.chinh.xep_phai = 0; }
    return m;
  };

  /** Áp một mẫu vào cấu hình: giữ thông tin đơn (ký hiệu, SL…), thay cấu tạo. `giu_kt` = giữ rộng/cao đang nhập. */
  // ------------------------------------------------------------------ hình thái TỰ CHIA Ô (cây)
  /*
   * Một nút là MỘT trong hai dạng:
   *   ô lá  : {kieu:'fix'|'quay'|'quay2'|'quay4'|'hat'|'lua'|'xep', huong:'trai'|'phai', canh, lua_kieu, xep_trai, xep_phai}
   *   ô chia: {chia:'dung'|'ngang', phan:[{kt, n}, …]}  — kt = bề rộng (chia đứng) / bề cao (chia ngang) của phần, đo tới tim đố
   *           (phần sát khung đo tới mép ngoài khung); kt = 0 → chia đều phần còn lại.
   * Đố của ô cha vẽ trước nên chạy suốt; đố của ô con chỉ nằm trong ô con — đúng cách WindoorCraft chia ô.
   */
  M.KIEU_LA = ['fix', 'quay', 'quay2', 'quay4', 'hat', 'lua', 'xep'];
  M.chuanCay = function (n, sau) {
    sau = sau || 0;
    n = n || {};
    if (sau < 8 && (n.chia === 'dung' || n.chia === 'ngang') && Array.isArray(n.phan) && n.phan.length >= 2) {
      return { chia: n.chia, phan: n.phan.slice(0, 12).map((x) => ({ kt: Math.max(0, so((x || {}).kt, 0)) || 0, n: M.chuanCay((x || {}).n, sau + 1) })) };
    }
    const k = trong(n.kieu, M.KIEU_LA, 'fix');
    const la = { kieu: k };
    if (k === 'quay') la.huong = trong(n.huong, ['trai', 'phai'], 'trai');
    if (k === 'lua') { la.canh = nguyen(n.canh, 2, 1, 8); la.lua_kieu = (n.lua_kieu === null || n.lua_kieu === undefined || n.lua_kieu === '') ? null : nguyen(n.lua_kieu, 0, 0, 999); }
    if (k === 'xep') { la.xep_trai = nguyen(n.xep_trai, 3, 0, 8); la.xep_phai = nguyen(n.xep_phai, 0, 0, 8); }
    return la;
  };
  /** Lấy nút theo đường dẫn [i, j, …] (chỉ số phần ở mỗi tầng chia) */
  M.nutCay = function (cay, duong) {
    let n = cay;
    for (let i = 0; i < (duong || []).length; i++) { if (!n || !n.phan || !n.phan[duong[i]]) return null; n = n.phan[duong[i]].n; }
    return n;
  };
  /** Trả cây MỚI với nút tại `duong` thay bằng `moi` (cây cũ giữ nguyên) */
  M.thayNut = function (cay, duong, moi) {
    if (!duong || !duong.length) return M.chuanCay(moi);
    const c = JSON.parse(JSON.stringify(cay));
    let n = c;
    for (let i = 0; i < duong.length - 1; i++) n = n.phan[duong[i]].n;
    n.phan[duong[duong.length - 1]].n = moi;
    return M.chuanCay(c);
  };
  /** Chia ô lá tại `duong` thành k phần đều theo hướng `chia`; mỗi phần giữ kiểu của ô cũ */
  M.chiaO = function (cay, duong, chia, k) {
    const cu = M.nutCay(cay, duong) || { kieu: 'fix' };
    const la = cu.chia ? { kieu: 'fix' } : cu;
    const phan = [];
    for (let i = 0; i < Math.max(2, k); i++) phan.push({ kt: 0, n: JSON.parse(JSON.stringify(la)) });
    return M.thayNut(cay, duong, { chia: chia, phan: phan });
  };
  /** Gộp: ô cha của ô tại `duong` trở lại thành một ô lá (lấy kiểu của ô đang chọn) */
  M.gopO = function (cay, duong) {
    if (!duong || !duong.length) return M.chuanCay(cay);
    const la = M.nutCay(cay, duong);
    return M.thayNut(cay, duong.slice(0, -1), la && !la.chia ? la : { kieu: 'fix' });
  };
  /** Đổi hình thái theo vùng (mẫu) sang cây tự chia — giữ đúng bố cục đang có */
  M.sangCay = function (m) {
    const c = m.chinh;
    const la_chinh = (i, n) => {
      const la = { kieu: c.kieu };
      if (c.kieu === 'quay') la.huong = M.huongO(i, n, c.huong);
      if (c.kieu === 'lua') { la.canh = c.canh; la.lua_kieu = c.lua_kieu; }
      if (c.kieu === 'xep') { la.xep_trai = c.xep_trai; la.xep_phai = c.xep_phai; }
      return la;
    };
    const so_o = (c.kieu === 'lua' || c.kieu === 'xep' || c.kieu === 'quay4') ? 1 : c.so;
    const day = (n, taoLa) => { if (n <= 1) return taoLa(0, 1); const p = []; for (let i = 0; i < n; i++) p.push({ kt: 0, n: taoLa(i, n) }); return { chia: 'dung', phan: p }; };
    const laVung = (v, huong) => (i) => { const la = { kieu: v.kieu === 'quay' || v.kieu === 'hat' ? v.kieu : 'fix' }; if (la.kieu === 'quay') la.huong = huong; return la; };
    const ngang = (tren, giua, duoi) => {
      const p = [];
      if (tren) p.push({ kt: m.tren.cao, n: tren });
      p.push({ kt: 0, n: giua });
      if (duoi) p.push({ kt: m.duoi.cao, n: duoi });
      return p.length > 1 ? { chia: 'ngang', phan: p } : giua;
    };
    const dung = (trai, giua, phai) => {
      const p = [];
      if (trai) p.push({ kt: m.trai.rong, n: trai });
      p.push({ kt: 0, n: giua });
      if (phai) p.push({ kt: m.phai.rong, n: phai });
      return p.length > 1 ? { chia: 'dung', phan: p } : giua;
    };
    const trai = m.trai.rong > 0 ? laVung(m.trai, 'trai')(0) : null;
    const phai = m.phai.rong > 0 ? laVung(m.phai, 'phai')(0) : null;
    const chinh = day(so_o, la_chinh);
    let cay;
    if (m.do_suot === 'ngang') {
      // ô trên/dưới chia theo đố dưới (so = 0) → chia cùng các phần như hàng giữa để đố thẳng hàng
      const hang = (v) => {
        if (!(v.cao > 0 ? (v === m.tren ? m.tren.cao : m.duoi.cao) : 0)) return null;
        const la = { kieu: v.kieu === 'hat' ? 'hat' : 'fix' };
        if (v.so === 0) {
          const p = [];
          if (trai) p.push({ kt: m.trai.rong, n: { kieu: la.kieu } });
          for (let i = 0; i < so_o; i++) p.push({ kt: 0, n: { kieu: la.kieu } });
          if (phai) p.push({ kt: m.phai.rong, n: { kieu: la.kieu } });
          return p.length > 1 ? { chia: 'dung', phan: p } : la;
        }
        return day(v.so, () => ({ kieu: la.kieu }));
      };
      cay = ngang(hang(m.tren), dung(trai, chinh, phai), hang(m.duoi));
    } else {
      const giua = ngang(m.tren.cao > 0 ? day(m.tren.so || so_o, () => ({ kieu: m.tren.kieu === 'hat' ? 'hat' : 'fix' })) : null, chinh, m.duoi.cao > 0 ? day(m.duoi.so || so_o, () => ({ kieu: 'fix' })) : null);
      cay = dung(trai, giua, phai);
    }
    return M.chuanCay(cay);
  };
  /** Các ô lá theo thứ tự đọc (trái → phải, trên → dưới theo cây) kèm đường dẫn */
  M.laCay = function (cay) {
    const out = [];
    const di = (n, d) => { if (n.chia) n.phan.forEach((x, i) => di(x.n, d.concat([i]))); else out.push({ n: n, duong: d }); };
    if (cay) di(cay, []);
    return out;
  };

  M.apMau = function (hien_tai, mau_, cai_dat, giu_kt) {
    const h = hien_tai || {};
    const ch = JSON.parse(JSON.stringify(mau_.cau_hinh || {}));
    const v = {
      ky_hieu: h.ky_hieu, so_luong: h.so_luong, vi_tri: h.vi_tri, ghi_chu: h.ghi_chu,
      kieu_so: h.kieu_so, he_nhom: h.he_nhom, he_nhom_ten: h.he_nhom_ten, kinh: h.kinh,
      kieu_khoa: h.kieu_khoa, hang_pk: h.hang_pk, mau_nhom: h.mau_nhom,
      ma_mau: mau_.ma, ten: mau_.ten, loai: mau_.nhom,
      rong: giu_kt && h.rong ? h.rong : mau_.rong,
      cao: giu_kt && h.cao ? h.cao : mau_.cao,
      tren: ch.tren, duoi: ch.duoi, trai: ch.trai, phai: ch.phai, chinh: ch.chinh,
      mo: ch.mo, do_suot: ch.do_suot, khung: ch.khung, tu_do: ch.tu_do || null,
    };
    return M.chuanHoa(v, cai_dat);
  };

  // ------------------------------------------------------------------ tính bố cục
  /** Hướng bản lề của ô thứ i trong n ô mở quay. 'doi_xung' = từng cặp quay vào nhau: T P T P… */
  M.huongO = function (i, n, h) {
    if (h === 'trai' || h === 'phai') return h;
    if (n === 1) return 'trai';
    return i % 2 === 0 ? 'trai' : 'phai';
  };

  /**
   * Tính bố cục: khung, danh sách đố (theo đúng thứ tự phải vẽ) và danh sách ô.
   * `bd` = bề mặt biên dạng {khung, do} (mm) của hệ nhôm; thiếu thì coi như 0 (chia theo tim).
   * `tuy` = {chia_deu:'lot_long'|'tim', lam_tron:number, gioi_han}
   */
  M.tinh = function (m, bd, tuy) {
    const loi = [], canh_bao = [];
    bd = bd || {}; tuy = tuy || {};
    const kh = Math.max(0, so(bd.khung, 0)) || 0;
    const dn = Math.max(0, so(bd.do, 0)) || 0;
    const buoc = tuy.lam_tron === undefined ? 1 : Math.max(0, so(tuy.lam_tron, 1));
    const deu = tuy.chia_deu === 'lot_long' ? 'lot_long' : 'tim';
    const tron = (v) => M.tron(v, buoc);

    let W = m.rong, H = m.cao;
    if (m.kieu_so === 'o_cho') { W -= m.khe_rong; H -= m.khe_cao; }
    if (!(m.rong > 0)) loi.push('Chưa nhập chiều rộng.');
    if (!(m.cao > 0)) loi.push('Chưa nhập chiều cao.');
    if (m.rong > 0 && m.cao > 0 && !(W >= 200 && H >= 200)) loi.push('Kích thước khung sau khi trừ khe còn ' + M.ghi(W) + ' × ' + M.ghi(H) + ' — quá nhỏ.');

    const la_cay = m.tu_do ? M.laCay(m.tu_do) : null;
    const mo_quay = la_cay ? la_cay.some((x) => ['quay', 'quay2', 'quay4'].indexOf(x.n.kieu) >= 0) : ['quay', 'quay2', 'quay4'].indexOf(m.chinh.kieu) >= 0;
    const khung = m.khung === 'tu_dong' ? (m.loai === 'cua_di' && mo_quay ? '3_canh' : '4_canh') : m.khung;
    const ke_hoach = {
      rong: W, cao: H, khung: khung, loai: m.loai, la_cua_di: m.loai === 'cua_di',
      do: [], o: [], loi: loi, canh_bao: canh_bao, bd: { khung: kh, do: dn },
      chia_deu: deu, mo: m.mo, he_nhom: m.he_nhom, kinh: m.kinh || '', mau_nhom: m.mau_nhom || 'xam_da',
    };
    if (loi.length) return ke_hoach;

    // nút = một ô chữ nhật giới hạn bởi cạnh khung ('k'), tim đố ('d') hoặc cạnh hở ('o' — đáy khung 3 cạnh)
    const lui = (b) => (b === 'k' ? kh : b === 'd' ? dn / 2 : 0);
    const nut = (x0, y0, x1, y1, b) => ({ x0: x0, y0: y0, x1: x1, y1: y1, b: b });
    const long = (n) => ({ x0: n.x0 + lui(n.b.l), y0: n.y0 + lui(n.b.t), x1: n.x1 - lui(n.b.r), y1: n.y1 - lui(n.b.d) });
    const TOI_THIEU = 60; // lọt lòng tối thiểu mỗi bên một đố
    const goc = nut(0, 0, W, H, { l: 'k', t: 'k', r: 'k', d: khung === '3_canh' ? 'o' : 'k' });

    const cat = (n, huong, tim, ten) => {
      const L = long(n);
      if (huong === 'ngang') {
        if (!(tim - dn / 2 - L.y0 >= TOI_THIEU && L.y1 - (tim + dn / 2) >= TOI_THIEU)) {
          loi.push((ten || 'Đố ngang') + ' ở ' + M.ghi(tim) + ' không nằm lọt trong ô cao ' + M.ghi(n.y1 - n.y0) + '.');
          return null;
        }
        ke_hoach.do.push({ huong: 'ngang', tim: tim, tam: { x: (L.x0 + L.x1) / 2, y: tim }, a0: L.x0, a1: L.x1, ten: ten || '' });
        return [nut(n.x0, n.y0, n.x1, tim, { l: n.b.l, t: n.b.t, r: n.b.r, d: 'd' }), nut(n.x0, tim, n.x1, n.y1, { l: n.b.l, t: 'd', r: n.b.r, d: n.b.d })];
      }
      if (!(tim - dn / 2 - L.x0 >= TOI_THIEU && L.x1 - (tim + dn / 2) >= TOI_THIEU)) {
        loi.push((ten || 'Đố đứng') + ' ở ' + M.ghi(tim) + ' không nằm lọt trong ô rộng ' + M.ghi(n.x1 - n.x0) + '.');
        return null;
      }
      ke_hoach.do.push({ huong: 'dung', tim: tim, tam: { x: tim, y: (L.y0 + L.y1) / 2 }, a0: L.y0, a1: L.y1, ten: ten || '' });
      return [nut(n.x0, n.y0, tim, n.y1, { l: n.b.l, t: n.b.t, r: 'd', d: n.b.d }), nut(tim, n.y0, n.x1, n.y1, { l: 'd', t: n.b.t, r: n.b.r, d: n.b.d })];
    };
    /** Các tim đố chia nút thành k ô đều nhau theo phương ngang */
    const timDeu = (n, k) => {
      const out = [];
      if (k <= 1) return out;
      if (deu === 'lot_long') {
        const L = long(n);
        const o = (L.x1 - L.x0 - (k - 1) * dn) / k;
        for (let i = 1; i < k; i++) out.push(tron(L.x0 + i * o + (i - 0.5) * dn));
      } else {
        for (let i = 1; i < k; i++) out.push(tron(n.x0 + (i * (n.x1 - n.x0)) / k));
      }
      return out;
    };
    /** Cắt nút bằng các đố đứng tại `ds_tim` (tăng dần) → mảng nút từ trái sang phải */
    const catNhieu = (n, ds_tim, ten) => {
      const out = [];
      let con = n;
      for (let i = 0; i < ds_tim.length; i++) {
        const r = cat(con, 'dung', ds_tim[i], ten);
        if (!r) return null;
        out.push(r[0]); con = r[1];
      }
      out.push(con);
      return out;
    };

    const la = [];
    const them = (n, ten_vung, chi_so, kieu, them_) => {
      const L = long(n);
      const o = {
        vung: ten_vung, chi_so: chi_so, kieu: kieu,
        x0: n.x0, y0: n.y0, x1: n.x1, y1: n.y1,
        lx0: L.x0, ly0: L.y0, lx1: L.x1, ly1: L.y1,
        rong: L.x1 - L.x0, cao: L.y1 - L.y0,
        tam: { x: (L.x0 + L.x1) / 2, y: (L.y0 + L.y1) / 2 },
        cua_di: false,
      };
      if (them_) for (const k in them_) o[k] = them_[k];
      la.push(o);
      return o;
    };

    if (m.tu_do) return M._tinhCay(m, ke_hoach, goc, { cat: cat, them: them, la: la, long: long, tron: tron, deu: deu, dn: dn, W: W, H: H, khung: khung, tuy: tuy });

    const co_tren = m.tren.cao > 0, co_duoi = m.duoi.cao > 0, co_trai = m.trai.rong > 0, co_phai = m.phai.rong > 0;
    if (co_tren && co_duoi && m.tren.cao + m.duoi.cao > H - 300) loi.push('Ô trên + ô dưới = ' + M.ghi(m.tren.cao + m.duoi.cao) + ', không còn chỗ cho phần chính (khung cao ' + M.ghi(H) + ').');
    if (co_trai && co_phai && m.trai.rong + m.phai.rong > W - 300) loi.push('Vách trái + vách phải = ' + M.ghi(m.trai.rong + m.phai.rong) + ', không còn chỗ cho phần chính (khung rộng ' + M.ghi(W) + ').');
    if (loi.length) return ke_hoach;

    let n_tren = null, n_duoi = null, n_trai = null, n_phai = null, n_chinh = null;
    if (m.do_suot === 'ngang') {
      let giua = goc;
      if (co_tren) { const r = cat(giua, 'ngang', m.tren.cao, 'Đố ngang ô trên'); if (r) { n_tren = r[0]; giua = r[1]; } }
      if (co_duoi && !loi.length) { const r = cat(giua, 'ngang', H - m.duoi.cao, 'Đố ngang ô dưới'); if (r) { giua = r[0]; n_duoi = r[1]; } }
      n_chinh = giua;
      if (co_trai && !loi.length) { const r = cat(n_chinh, 'dung', m.trai.rong, 'Đố đứng vách trái'); if (r) { n_trai = r[0]; n_chinh = r[1]; } }
      if (co_phai && !loi.length) { const r = cat(n_chinh, 'dung', W - m.phai.rong, 'Đố đứng vách phải'); if (r) { n_chinh = r[0]; n_phai = r[1]; } }
    } else {
      let giua = goc;
      if (co_trai) { const r = cat(giua, 'dung', m.trai.rong, 'Đố đứng vách trái'); if (r) { n_trai = r[0]; giua = r[1]; } }
      if (co_phai && !loi.length) { const r = cat(giua, 'dung', W - m.phai.rong, 'Đố đứng vách phải'); if (r) { giua = r[0]; n_phai = r[1]; } }
      n_chinh = giua;
      if (co_tren && !loi.length) { const r = cat(n_chinh, 'ngang', m.tren.cao, 'Đố ngang ô trên'); if (r) { n_tren = r[0]; n_chinh = r[1]; } }
      if (co_duoi && !loi.length) { const r = cat(n_chinh, 'ngang', H - m.duoi.cao, 'Đố ngang ô dưới'); if (r) { n_chinh = r[0]; n_duoi = r[1]; } }
    }
    if (loi.length) return ke_hoach;

    // phần chính: chia `so` ô đều
    const kieu_chinh = m.chinh.kieu;
    const so_o = (kieu_chinh === 'lua' || kieu_chinh === 'xep' || kieu_chinh === 'quay4') ? 1 : m.chinh.so;
    if (so_o !== m.chinh.so) canh_bao.push('Phần chính kiểu "' + M.KIEU[kieu_chinh] + '" chỉ vẽ 1 ô (bỏ qua số ô = ' + m.chinh.so + ').');
    const tim_chinh = timDeu(n_chinh, so_o);
    const o_chinh = catNhieu(n_chinh, tim_chinh, 'Đố đứng phần chính');
    if (!o_chinh) return ke_hoach;
    // ô trên / ô dưới: so = 0 → chia theo các đố đứng bên dưới (thẳng hàng)
    const chiaBang = (n, v, ten_vung, ten_do) => {
      if (!n) return;
      let ds;
      if (v.so === 0) {
        ds = [];
        if (m.do_suot === 'ngang') {
          if (co_trai) ds.push(m.trai.rong);
          for (let i = 0; i < tim_chinh.length; i++) ds.push(tim_chinh[i]);
          if (co_phai) ds.push(W - m.phai.rong);
        } else {
          for (let i = 0; i < tim_chinh.length; i++) ds.push(tim_chinh[i]);
        }
      } else {
        ds = timDeu(n, v.so);
      }
      const os = catNhieu(n, ds, ten_do);
      if (!os) return;
      for (let i = 0; i < os.length; i++) them(os[i], ten_vung, i, v.kieu, v.kieu === 'hat' ? { huong: 'tren' } : null);
    };

    // thứ tự ô: trên → trái → chính → phải → dưới (chỉ để đọc cho dễ; vẽ không phụ thuộc thứ tự)
    chiaBang(n_tren, m.tren, 'tren', 'Đố đứng ô trên');
    if (n_trai) them(n_trai, 'trai', 0, m.trai.kieu, { huong: m.trai.kieu === 'hat' ? 'tren' : 'trai', cua_di: m.loai === 'cua_di' && m.trai.kieu === 'quay' });
    for (let i = 0; i < o_chinh.length; i++) {
      const t = { cua_di: m.loai === 'cua_di' && kieu_chinh !== 'fix' && kieu_chinh !== 'hat' };
      if (kieu_chinh === 'quay') t.huong = M.huongO(i, o_chinh.length, m.chinh.huong);
      if (kieu_chinh === 'hat') t.huong = 'tren';
      if (kieu_chinh === 'lua') { t.canh = m.chinh.canh; t.lua_kieu = m.chinh.lua_kieu; }
      if (kieu_chinh === 'xep') { t.xep_trai = m.chinh.xep_trai; t.xep_phai = m.chinh.xep_phai; }
      them(o_chinh[i], 'chinh', i, kieu_chinh, t);
    }
    if (n_phai) them(n_phai, 'phai', 0, m.phai.kieu, { huong: m.phai.kieu === 'hat' ? 'tren' : 'phai', cua_di: m.loai === 'cua_di' && m.phai.kieu === 'quay' });
    chiaBang(n_duoi, m.duoi, 'duoi', 'Đố đứng ô dưới');
    if (loi.length) return ke_hoach;
    ke_hoach.o = la;

    // ---- thống kê
    let so_canh = 0;
    const dem = {};
    for (let i = 0; i < la.length; i++) {
      const o = la[i];
      dem[o.kieu] = (dem[o.kieu] || 0) + 1;
      so_canh += M.soCanh(o);
    }
    ke_hoach.thong_ke = {
      so_o: la.length, so_canh: so_canh, theo_kieu: dem,
      do_ngang: ke_hoach.do.filter((d) => d.huong === 'ngang').length,
      do_dung: ke_hoach.do.filter((d) => d.huong === 'dung').length,
    };

    // ---- cảnh báo nghiệp vụ
    if (khung === '3_canh' && co_duoi) canh_bao.push('Khung 3 cạnh (không có thanh dưới) nhưng lại có ô dưới — kiểm tra lại, thường phải dùng khung 4 cạnh.');
    if (m.loai === 'cua_di' && khung === '3_canh' && (co_trai || co_phai)) canh_bao.push('Khung 3 cạnh: vách bên cũng không có thanh khung dưới. Nếu vách ngồi trên thanh dưới thì chọn Khung = 4 cạnh.');
    if (m.loai !== 'cua_di' && mo_quay && !co_duoi) {
      const cao_canh = Math.max.apply(null, la.filter((o) => o.vung === 'chinh').map((o) => o.cao));
      if (cao_canh > 1900) canh_bao.push('Cánh mở quay cao khoảng ' + M.ghi(Math.round(cao_canh)) + ' mà Loại đang là "' + M.LOAI[m.loai] + '" — nếu là cửa đi thì đổi Loại = Cửa đi để có bản lề, tay nắm cửa đi.');
    }
    M.kiemTra(ke_hoach, tuy.gioi_han || M.GIOI_HAN);
    return ke_hoach;
  };

  /** Bố cục cho hình thái tự chia ô — dùng chung các hàm cắt / thêm ô của M.tinh */
  M._tinhCay = function (m, ke_hoach, goc, c) {
    const loi = ke_hoach.loi, canh_bao = ke_hoach.canh_bao;
    let stt = 0;
    const di = (n, nut, duong, ten) => {
      if (loi.length) return;
      if (!n.chia) {
        const t = { duong: duong, cua_di: m.loai === 'cua_di' && ['quay', 'quay2', 'quay4', 'lua', 'xep'].indexOf(n.kieu) >= 0 };
        if (n.kieu === 'quay') t.huong = n.huong || 'trai';
        if (n.kieu === 'hat') t.huong = 'tren';
        if (n.kieu === 'lua') { t.canh = n.canh || 2; t.lua_kieu = n.lua_kieu === undefined ? null : n.lua_kieu; }
        if (n.kieu === 'xep') { t.xep_trai = n.xep_trai; t.xep_phai = n.xep_phai; }
        c.them(nut, 'o', stt++, n.kieu, t);
        return;
      }
      const dung = n.chia === 'dung';
      const a = dung ? nut.x0 : nut.y0, b = dung ? nut.x1 : nut.y1, dai = b - a;
      const co_dinh = n.phan.reduce((s, x) => s + (x.kt > 0 ? x.kt : 0), 0);
      const so_tu_do = n.phan.filter((x) => !(x.kt > 0)).length;
      const ten_o = ten || 'ô';
      if (so_tu_do === 0 && Math.abs(co_dinh - dai) > 0.5) { loi.push('Các phần của ' + ten_o + ' cộng lại ' + M.ghi(co_dinh) + ', khác ' + (dung ? 'bề rộng ' : 'bề cao ') + M.ghi(dai) + ' — để trống một phần cho tự tính.'); return; }
      if (so_tu_do > 0 && dai - co_dinh < so_tu_do * 150) { loi.push('Các phần nhập sẵn của ' + ten_o + ' là ' + M.ghi(co_dinh) + ', không còn đủ chỗ cho ' + so_tu_do + ' phần chia đều trong ' + M.ghi(dai) + '.'); return; }
      const deu_ = so_tu_do > 0 ? (dai - co_dinh) / so_tu_do : 0;
      const tims = [];
      let x = a;
      for (let i = 0; i < n.phan.length - 1; i++) {
        x += n.phan[i].kt > 0 ? n.phan[i].kt : deu_;
        tims.push(n.phan[i].kt > 0 ? x : c.tron(x));
      }
      // chia đều kiểu lọt lòng: chỉ khi mọi phần đều tự chia
      if (c.deu === 'lot_long' && so_tu_do === n.phan.length) {
        const L = c.long(nut);
        const l0 = dung ? L.x0 : L.y0, l1 = dung ? L.x1 : L.y1, k = n.phan.length;
        const o = (l1 - l0 - (k - 1) * c.dn) / k;
        for (let i = 1; i < k; i++) tims[i - 1] = c.tron(l0 + i * o + (i - 0.5) * c.dn);
      }
      const con = [];
      let du = nut;
      for (let i = 0; i < tims.length; i++) {
        const r = c.cat(du, n.chia, tims[i], (dung ? 'Đố đứng' : 'Đố ngang') + ' trong ' + ten_o);
        if (!r) return;
        con.push(r[0]); du = r[1];
      }
      con.push(du);
      for (let i = 0; i < con.length; i++) di(n.phan[i].n, con[i], duong.concat([i]), (ten ? ten + ' › ' : '') + 'phần ' + (i + 1));
    };
    di(m.tu_do, goc, [], '');
    if (loi.length) return ke_hoach;
    ke_hoach.o = c.la;
    M._thongKe(ke_hoach);
    if (c.khung === '3_canh' && c.la.some((o) => o.y1 >= c.H - 0.5 && o.kieu === 'fix')) canh_bao.push('Khung 3 cạnh (không có thanh dưới) nhưng hàng dưới cùng có ô kính cố định — nếu ô đó ngồi trên thanh dưới thì chọn Khung = 4 cạnh.');
    M.kiemTra(ke_hoach, c.tuy.gioi_han || M.GIOI_HAN);
    return ke_hoach;
  };
  M._thongKe = function (ke_hoach) {
    let so_canh = 0;
    const dem = {};
    ke_hoach.o.forEach((o) => { dem[o.kieu] = (dem[o.kieu] || 0) + 1; so_canh += M.soCanh(o); });
    ke_hoach.thong_ke = { so_o: ke_hoach.o.length, so_canh: so_canh, theo_kieu: dem, do_ngang: ke_hoach.do.filter((d) => d.huong === 'ngang').length, do_dung: ke_hoach.do.filter((d) => d.huong === 'dung').length };
    return ke_hoach;
  };

  /** Số cánh chuyển động trong một ô */
  M.soCanh = function (o) {
    switch (o.kieu) {
      case 'quay': case 'hat': return 1;
      case 'quay2': return 2;
      case 'quay4': return 4;
      case 'lua': return o.canh || 2;
      case 'xep': return (o.xep_trai || 0) + (o.xep_phai || 0);
      default: return 0;
    }
  };

  /** Soát kích thước cánh / ô theo bảng giới hạn; thêm vào ke_hoach.canh_bao */
  M.kiemTra = function (kh, gh) {
    gh = gh || M.GIOI_HAN;
    const cb = kh.canh_bao;
    const ten_vung = { tren: 'ô trên', duoi: 'ô dưới', trai: 'vách trái', phai: 'vách phải', chinh: 'phần chính', o: 'ô' };
    const soat = (nhan, g, rong, cao) => {
      if (!g) return;
      if (g.rong_max && rong > g.rong_max + 0.5) cb.push(nhan + ' rộng khoảng ' + M.ghi(Math.round(rong)) + ' > ' + g.rong_max + ' (giới hạn đang đặt).');
      if (g.rong_min && rong < g.rong_min - 0.5) cb.push(nhan + ' rộng khoảng ' + M.ghi(Math.round(rong)) + ' < ' + g.rong_min + ' — khó lắp phụ kiện.');
      if (g.cao_max && cao > g.cao_max + 0.5) cb.push(nhan + ' cao khoảng ' + M.ghi(Math.round(cao)) + ' > ' + g.cao_max + ' (giới hạn đang đặt).');
      if (g.cao_min && cao < g.cao_min - 0.5) cb.push(nhan + ' cao khoảng ' + M.ghi(Math.round(cao)) + ' < ' + g.cao_min + '.');
    };
    if (gh.khung && gh.khung.dai_max) {
      if (kh.rong > gh.khung.dai_max) cb.push('Khung rộng ' + M.ghi(kh.rong) + ' vượt chiều dài cây nhôm ' + gh.khung.dai_max + ' — phải nối khung hoặc tách bộ.');
      if (kh.cao > gh.khung.dai_max) cb.push('Khung cao ' + M.ghi(kh.cao) + ' vượt chiều dài cây nhôm ' + gh.khung.dai_max + ' — phải nối khung hoặc tách bộ.');
    }
    for (let i = 0; i < kh.o.length; i++) {
      const o = kh.o[i];
      const cho = o.vung === 'o' ? 'ô ' + (o.chi_so + 1) : ten_vung[o.vung] + (kh.o.filter((x) => x.vung === o.vung).length > 1 ? ' ô ' + (o.chi_so + 1) : '');
      const n = M.soCanh(o);
      if (o.kieu === 'fix') {
        const dt = (o.rong * o.cao) / 1e6;
        if (gh.fix && gh.fix.dien_tich_max && dt > gh.fix.dien_tich_max + 1e-9) cb.push('Kính cố định ' + cho + ' khoảng ' + (Math.round(dt * 100) / 100).toString().replace('.', ',') + ' m² > ' + String(gh.fix.dien_tich_max).replace('.', ',') + ' m² — xem lại độ dày kính hoặc chia thêm ô.');
      } else if (o.kieu === 'hat') {
        soat('Cánh hất ' + cho, gh.hat, o.rong, o.cao);
      } else if (o.kieu === 'quay' || o.kieu === 'quay2' || o.kieu === 'quay4') {
        soat((o.cua_di ? 'Cánh cửa đi ' : 'Cánh mở quay ') + cho, o.cua_di ? gh.quay_di : gh.quay_so, o.rong / n, o.cao);
      } else if (o.kieu === 'lua') {
        soat('Cánh lùa ' + cho, gh.lua, o.rong / n, o.cao);
      } else if (o.kieu === 'xep') {
        soat('Cánh xếp trượt ' + cho, gh.xep, o.rong / n, o.cao);
      }
    }
    return kh;
  };

  // ------------------------------------------------------------------ mô tả bằng chữ
  M.moTa = function (m) {
    if (m.tu_do) {
      const ds = M.laCay(m.tu_do), dem = {};
      ds.forEach((x) => { const t = M.KIEU[x.n.kieu] || x.n.kieu; dem[t] = (dem[t] || 0) + 1; });
      return M.LOAI[m.loai] + ' tự chia ' + ds.length + ' ô (' + Object.keys(dem).map((k) => dem[k] + ' ' + k.toLowerCase()).join(', ') + ')';
    }
    const c = m.chinh;
    let s;
    switch (c.kieu) {
      case 'fix': s = c.so > 1 ? 'kính cố định ' + c.so + ' ô' : 'kính cố định'; break;
      case 'quay': s = c.so > 1 ? c.so + ' ô mở quay' : 'mở quay 1 cánh (lề ' + (M.huongO(0, 1, c.huong) === 'trai' ? 'trái' : 'phải') + ')'; break;
      case 'quay2': s = c.so > 1 ? c.so + ' cặp cánh mở quay' : 'mở quay 2 cánh'; break;
      case 'quay4': s = 'mở quay 4 cánh'; break;
      case 'hat': s = c.so > 1 ? c.so + ' cánh mở hất' : 'mở hất 1 cánh'; break;
      case 'lua': s = 'lùa ' + c.canh + ' cánh'; break;
      case 'xep': s = 'xếp trượt ' + c.xep_trai + '+' + c.xep_phai; break;
      default: s = c.kieu;
    }
    const p = [];
    if (m.tren.cao > 0) p.push((m.loai === 'cua_di' ? 'ô thoáng ' : 'ô trên ') + M.ghi(m.tren.cao) + (m.tren.kieu === 'hat' ? ' (hất)' : ''));
    if (m.duoi.cao > 0) p.push('ô dưới ' + M.ghi(m.duoi.cao));
    if (m.trai.rong > 0) p.push('vách trái ' + M.ghi(m.trai.rong) + (m.trai.kieu !== 'fix' ? ' (' + (m.trai.kieu === 'quay' ? 'quay' : 'hất') + ')' : ''));
    if (m.phai.rong > 0) p.push('vách phải ' + M.ghi(m.phai.rong) + (m.phai.kieu !== 'fix' ? ' (' + (m.phai.kieu === 'quay' ? 'quay' : 'hất') + ')' : ''));
    return M.LOAI[m.loai] + ' ' + s + (p.length ? ' + ' + p.join(' + ') : '');
  };

  // ------------------------------------------------------------------ đọc bảng dán từ Excel
  const bo_dau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
  M.boDau = bo_dau;
  const COT = [
    { k: 'ky_hieu', re: /^(ky hieu|kh|ma cua|ten cua|stt cua|so hieu|window|ky hieu cua)$/ },
    { k: 'ma_mau', re: /^(mau|ma mau|kieu|kieu cua|loai cua|loai)$/ },
    { k: 'rong', re: /^(rong|r|w|chieu rong|ngang|rong \(mm\)|width)$/ },
    { k: 'cao', re: /^(cao|c|h|chieu cao|cao \(mm\)|height)$/ },
    { k: 'so_luong', re: /^(sl|so luong|so bo|bo|qty|so luong \(bo\))$/ },
    { k: 'tren', re: /^(o thoang|o tren|thoang|fix tren|cao o thoang)$/ },
    { k: 'vi_tri', re: /^(vi tri|vi tri lap|phong|tang|khu vuc)$/ },
    { k: 'ghi_chu', re: /^(ghi chu|note|chu thich)$/ },
    { k: 'kinh', re: /^(kinh|loai kinh|kinh loai|glass)$/ },
  ];
  /**
   * Đọc chữ dán từ Excel / Google Sheets (cột cách nhau bằng TAB, hoặc ; hoặc ,).
   * Có dòng tiêu đề thì dò cột theo tên; không có thì hiểu theo thứ tự:
   * Ký hiệu | Mẫu | Rộng | Cao | SL | Ô thoáng | Vị trí | Ghi chú | Kính
   * Trả {dong:[{...}], bo_qua:[{so_dong, ly_do, chu}]}
   */
  M.docBang = function (chu, mau_rieng) {
    const out = { dong: [], bo_qua: [] };
    const ds = String(chu || '').replace(/\r/g, '').split('\n').map((d) => d.replace(/\s+$/, '')).filter((d) => d.trim() !== '');
    if (!ds.length) return out;
    const dau = ds[0].indexOf('\t') >= 0 ? '\t' : ds[0].indexOf(';') >= 0 ? ';' : ds[0].indexOf('|') >= 0 ? '|' : ',';
    const tach = (d) => d.split(dau).map((c) => c.trim());
    let thu_tu = ['ky_hieu', 'ma_mau', 'rong', 'cao', 'so_luong', 'tren', 'vi_tri', 'ghi_chu', 'kinh'];
    let bat_dau = 0;
    const o0 = tach(ds[0]).map(bo_dau);
    const khop = o0.map((t) => { for (let i = 0; i < COT.length; i++) if (COT[i].re.test(t)) return COT[i].k; return null; });
    if (khop.filter(Boolean).length >= 2) { thu_tu = khop; bat_dau = 1; }
    for (let i = bat_dau; i < ds.length; i++) {
      const o = tach(ds[i]);
      const r = {};
      for (let j = 0; j < thu_tu.length && j < o.length; j++) if (thu_tu[j]) r[thu_tu[j]] = o[j];
      const rong = so(r.rong), cao = so(r.cao);
      if (!(rong > 0 && cao > 0)) { out.bo_qua.push({ so_dong: i + 1, ly_do: 'thiếu rộng hoặc cao', chu: ds[i] }); continue; }
      const d = { ky_hieu: r.ky_hieu || '', rong: rong, cao: cao, so_luong: r.so_luong ? so(r.so_luong, 1) : 1, vi_tri: r.vi_tri || '', ghi_chu: r.ghi_chu || '', kinh: (r.kinh || '').replace(/\s+/g, ' ').trim(), ma_mau: (r.ma_mau || '').toUpperCase() };
      const mm = M.timMau(d.ma_mau, mau_rieng) || M.doanMau(r.ma_mau, mau_rieng);
      if (mm) { d.ma_mau = mm.ma; d.mau = mm; } else { d.can_chon_mau = true; d.mau_goc = r.ma_mau || ''; }
      const tr = so(r.tren);
      if (tr > 0) d.tren_cao = tr;
      out.dong.push(d);
    }
    return out;
  };
  /** Đoán mẫu từ chữ mô tả tự do: "cửa đi 2 cánh mở quay", "sổ lùa 4 cánh"… Không chắc thì trả null. */
  M.doanMau = function (chu, mau_rieng) {
    const t = bo_dau(chu);
    if (!t) return null;
    const ds = (mau_rieng || []).concat(M.MAU);
    for (let i = 0; i < ds.length; i++) if (bo_dau(ds[i].ten) === t) return ds[i];
    const di = /cua di|\bdi\b|^d\d/.test(t), so_ = /cua so|\bso\b|^s\d/.test(t), vach = /vach|fix|co dinh/.test(t);
    const n = (t.match(/(\d+)\s*canh/) || [])[1];
    const thoang = /thoang|o tren|fix tren/.test(t);
    let ma = null;
    if (/xep/.test(t)) ma = n === '6' ? 'DX6' : 'DX4';
    else if (/lua|truot/.test(t)) ma = di ? (n === '4' ? (thoang ? 'D4LT' : 'D4L') : n === '3' ? 'D3L' : 'D2L') : (n === '4' ? 'S4L' : n === '3' ? 'S3L' : (thoang ? 'S2LT' : 'S2L'));
    else if (/hat/.test(t)) ma = n === '2' ? 'S2H' : 'S1H';
    else if (/quay|mo/.test(t)) {
      if (di) ma = n === '4' ? (thoang ? 'D4QT' : 'D4Q') : n === '2' ? (thoang ? 'D2QT' : 'D2Q') : n === '1' ? (thoang ? 'D1QT' : 'D1Q') : null;
      else if (so_) ma = n === '4' ? 'S4Q' : n === '2' ? (thoang ? 'S2QT' : 'S2Q') : n === '1' ? 'S1Q' : null;
    } else if (vach && !di && !so_) ma = 'V1';
    return ma ? M.timMau(ma, mau_rieng) : null;
  };

  /** Xuất danh sách ra CSV (UTF-8 BOM, ; phân cách — Excel tiếng Việt mở thẳng được) */
  M.xuatCsv = function (ds, gv, an_von) {
    const cot = ['Ký hiệu', 'Mẫu', 'Tên mẫu', 'Rộng', 'Cao', 'SL', 'Ô thoáng', 'Vị trí', 'Ghi chú', 'Kính', 'Trạng thái', 'Diện tích (m²)', 'Thành tiền'].concat(an_von ? [] : ['Giá vốn', 'Lãi']);
    const q = (s) => { s = String(s === undefined || s === null ? '' : s); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const dong = [cot.join(';')];
    (ds || []).forEach((d) => {
      const m = d.cau_hinh || {};
      dong.push([m.ky_hieu, m.ma_mau, m.ten, m.rong, m.cao, m.so_luong, (m.tren && m.tren.cao) || '', m.vi_tri, m.ghi_chu, m.kinh || '', M.TEN_TRANG_THAI[d.trang_thai] || '', d.gia ? String(d.gia.dien_tich).replace('.', ',') : '', d.gia ? Math.round(d.gia.tong) : ''].concat(an_von ? [] : (() => { const l = M.laiBo(d.gia, gv); return l ? [l.von, l.lai] : ['', '']; })()).map(q).join(';'));
    });
    return '﻿' + dong.join('\r\n') + '\r\n';
  };
  /** Băm mã PIN (FNV-1a, có muối) — chỉ để so khớp khi mở khoá giao diện */
  M.bamPin = function (pin) {
    let h = 0x811c9dc5;
    const s = 'mnwd|' + String(pin || '').trim();
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  };
  /** Cài đặt + danh sách bỏ hết số giá vốn — dùng khi xuất sao lưu ở chế độ nhân viên */
  M.boGiaVon = function (cd, ds) {
    const c = JSON.parse(JSON.stringify(cd || {}));
    if (c.gia_von) { c.gia_von.nhom_kg = 0; c.gia_von.theo_ma = {}; c.gia_von.theo_he = {}; c.gia_von.phu_kien = {}; c.gia_von.theo_kinh = {}; Object.keys(c.gia_von.da_gap || {}).forEach((k) => { c.gia_von.da_gap[k].gia_wc = 0; }); }
    const d = JSON.parse(JSON.stringify(ds || []));
    d.forEach((x) => { if (x.gia) { x.gia.von = []; delete x.gia.tong_von; delete x.gia.von_nhom; delete x.gia.von_kinh; delete x.gia.von_pk; delete x.gia.lai; delete x.gia.gia_von_kg; } });
    return { cai_dat: c, danh_sach: d };
  };
  M.TEN_TRANG_THAI = { cho: 'Chưa vẽ', da_ve: 'Đã vẽ', da_luu: 'Đã lưu', loi: 'Lỗi' };

  /** Gộp cài đặt đã lưu với mặc định (thêm trường mới khi nâng bản) */
  M.gopCaiDat = function (luu) {
    const md = JSON.parse(JSON.stringify(M.CAI_DAT));
    if (!luu || typeof luu !== 'object') return md;
    const gop = (a, b) => {
      for (const k in b) {
        if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) gop(a[k], b[k]);
        else if (b[k] !== undefined) a[k] = b[k];
      }
      return a;
    };
    const kq = gop(md, luu);
    if (kq.bao_gia && kq.bao_gia.cong_ty === 'MỘT NHÀ DESIGN & BUILD') kq.bao_gia.cong_ty = 'CTG WINDOWS & DOOR';
    if (kq.bao_gia && (!kq.bao_gia.dien_thoai || /09xx|\[điền/i.test(kq.bao_gia.dien_thoai))) kq.bao_gia.dien_thoai = '0944.886.989';
    if (kq.bao_gia && (!kq.bao_gia.dia_chi || /\[điền/i.test(kq.bao_gia.dia_chi))) kq.bao_gia.dia_chi = '105C Tô Hiệu, TP Sơn La';
    if (kq.khung_ten && /^motnha\.vn$/i.test(kq.khung_ten.website || '')) kq.khung_ten.website = 'Ctgdoors.vn';
    if (kq.khung_ten && (kq.khung_ten.phu_de === 'KIẾN TRÚC · NỘI THẤT · NHÔM KÍNH CAO CẤP' || kq.khung_ten.phu_de === 'CỬA NHÔM KÍNH · VÁCH MẶT DỰNG CAO CẤP')) kq.khung_ten.phu_de = 'KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN';
    return kq;
  };

  /** Làm gọn tên hệ nhôm từ WindoorCraft (bỏ chuỗi kỹ thuật dài "Vách kính cố định (kết hợp khung đảo chiều...)" & chuẩn hoá chữ hoa) */
  M.lamDepTenHe = function (ten, c) {
    let s = String(ten || '').trim();
    if (!s) return '';
    const loai = (c && c.loai) || '';
    if (/kết hợp khung đảo chiều/i.test(s) || (loai && loai !== 'vach' && /vách kính cố định/i.test(s))) {
      s = s.replace(/[-–\s]*Vách kính cố định\s*\(kết hợp khung đảo chiều[^)]*\)/gi, loai === 'cua_di' ? ' — Cửa đi mở quay' : ' — Hệ mở quay');
      s = s.replace(/\s*\(kết hợp khung đảo chiều[^)]*\)/gi, '');
    }
    s = s.replace(/^XINGFA[-_\s]*55[-_\s]*/i, 'Nhôm Xingfa hệ 55 — ')
         .replace(/^XINGFA[-_\s]*93[-_\s]*/i, 'Nhôm Xingfa hệ 93 — ')
         .replace(/^XINGFA[-_\s]*63[-_\s]*/i, 'Nhôm Xingfa hệ 63 — ')
         .replace(/CỬA SỔ LÙA\s*55\s*\(\s*LÙA\s*3\s*CÂY\s*\)/gi, 'Cửa sổ lùa (3 ray)')
         .replace(/CỬA SỔ LÙA\s*55\s*\(\s*LÙA\s*2\s*CÂY\s*\)/gi, 'Cửa sổ lùa')
         .replace(/CỬA SỔ LÙA\s*55/gi, 'Cửa sổ lùa')
         .replace(/CỬA SỔ MỞ QUAY\s*55/gi, 'Cửa sổ mở quay')
         .replace(/CỬA SỔ MỞ HẤT\s*55/gi, 'Cửa sổ mở hất')
         .replace(/CỬA ĐI MỞ QUAY\s*55/gi, 'Cửa đi mở quay')
         .replace(/CỬA (?:ĐI )?LÙA\s*93/gi, 'Cửa lùa hệ 93')
         .replace(/CỬA XẾP TRƯỢT\s*63/gi, 'Cửa xếp trượt hệ 63')
         .replace(/VÁCH KÍNH CỐ ĐỊNH\s*55/gi, 'Vách kính cố định')
         .replace(/\s+—\s+—\s+/g, ' — ')
         .replace(/[-–—\s]+$/, '');
    return s || String(ten || '').trim();
  };

  /** Làm đẹp mã kính kỹ thuật từ WindoorCraft (VD: "KINH 6.38TS" → "Kính dán an toàn 6.38mm", "KINH 8CL" → "Kính cường lực 8mm") */
  M.lamDepTenKinh = function (ten) {
    const s = String(ten || '').trim();
    if (!s) return '';
    let m = s.match(/^(?:KINH|KÍNH)\s*(\d+(?:[.,]\d+)?)\s*TS$/i);
    if (m) return 'Kính dán an toàn ' + m[1].replace(',', '.') + 'mm';
    m = s.match(/^(?:KINH|KÍNH)\s*(\d+(?:[.,]\d+)?)\s*CL$/i);
    if (m) return 'Kính cường lực ' + m[1].replace(',', '.') + 'mm';
    m = s.match(/^(?:KINH|KÍNH)\s*HOP\s*(\d[^a-z]*)$/i);
    if (m) return 'Kính hộp cách âm ' + m[1].trim() + 'mm';
    m = s.match(/^(?:KINH|KÍNH)\s*(\d+(?:[.,]\d+)?)\s*(?:MM)?$/i);
    if (m) return 'Kính tiêu chuẩn ' + m[1].replace(',', '.') + 'mm';
    return s.replace(/^KINH\s+/i, 'Kính ');
  };

  // ------------------------------------------------------------------ PHỤ KIỆN KHOÁ · GIÁ VỐN NHÔM CÁC HỆ · BÁO GIÁ
  M.TEN_LOAI_VON = { profile: 'Nhôm', glass: 'Kính', addon: 'Phụ kiện / khác', hardware: 'Phụ kiện khoá', poly: 'Kính đa hình' };
  M.DVT_LOAI_VON = { profile: 'đ/kg', glass: 'đ/m²' };

  /** Dò hãng phụ kiện đang áp dụng cho bộ cửa `c` và cài đặt `cd` (mặc định Kinlong chính hãng) */
  M.timHangPk = function (c, cd) {
    const gv = (cd && cd.gia_von) || {};
    const ma = (c && c.hang_pk && c.hang_pk !== 'THEO_DON' ? String(c.hang_pk) : String(gv.hang_pk || 'KINLONG')).toUpperCase();
    return M.HANG_PK.find((x) => x.ma === ma) || M.HANG_PK[0];
  };

  /** Lấy thông tin & đơn giá (vốn, bán) của một mã phụ kiện khoá theo cài đặt xưởng + hãng phụ kiện */
  M.layDonGiaPk = function (ma, cd, ma_hang) {
    const goc = M.DANH_MUC_PK.find((x) => x.ma === ma) || { ma: ma, ten: ma, dvt: 'bộ', nhom: 'khoa', gia_von: 0, gia_ban: 0 };
    const gv = (cd && cd.gia_von) || {};
    const rieng = (gv.phu_kien && gv.phu_kien[ma]) || {};
    const tm = gv.theo_ma || {};
    const da_dat_von = (rieng.gia_von !== undefined && rieng.gia_von !== '') || (tm[ma] !== undefined && tm[ma] !== '');
    const da_dat_ban = rieng.gia_ban !== undefined && rieng.gia_ban !== '';
    let von = rieng.gia_von !== undefined && rieng.gia_von !== '' ? Number(rieng.gia_von) : (tm[ma] !== undefined && tm[ma] !== '' ? Number(tm[ma]) : goc.gia_von);
    let ban = da_dat_ban ? Number(rieng.gia_ban) : goc.gia_ban;
    const hang = M.timHangPk(ma_hang ? { hang_pk: ma_hang } : null, cd);
    if (ma !== 'VT-PHU' && hang.ma !== 'KINLONG') {
      if (!da_dat_von) von = Math.round((von * hang.hs_von) / 1000) * 1000;
      if (!da_dat_ban) ban = Math.round((ban * hang.hs_ban) / 1000) * 1000;
    }
    return { ma: goc.ma, ten: goc.ten, dvt: goc.dvt, nhom: goc.nhom, hang_pk: hang.ma, ngan_hang: hang.ngan, gia_von: Math.max(0, von || 0), gia_ban: Math.max(0, ban || 0) };
  };

  /**
   * Tự động bóc tách danh sách Phụ kiện · Khoá · Bản lề · Chốt · Bánh xe cho một bộ cửa `c`.
   * Trả {items:[{ma, ten, dvt, nhom, sl_1bo, sl, gia_von, gia_ban, tien_von, tien_ban}], khoa_va_phu_kien:[…], hang_pk, ten_hang_pk, tom_tat, tom_tat_ngan, ten_khoa, ten_ban_le, tong_von, tong_ban}
   */
  M.tinhPhuKienBo = function (c, cd) {
    const m = M.chuanHoa(c, cd);
    const sl_bo = Math.max(1, Number(m.so_luong) || 1);
    const hang = M.timHangPk(m, cd);
    if (m.kieu_khoa === 'khong') {
      return { items: [], khoa_va_phu_kien: [], hang_pk: hang.ma, ten_hang_pk: hang.ten, ngan_hang_pk: hang.ngan, tom_tat: 'Không tính phụ kiện', tom_tat_ngan: 'Không PK', ten_khoa: 'Không dùng khoá', ten_ban_le: '—', tong_von: 0, tong_ban: 0 };
    }
    let quay_di_1 = 0, quay_di_2 = 0, quay_di_4 = 0, lua_di = 0, xep_di = 0, quay_so = 0, quay_so_cap = 0, hat_so = 0, lua_so = 0;
    const demO = (kieu, so_o, canh_lua, xep_t, xep_p, la_di) => {
      so_o = Math.max(1, Number(so_o) || 1);
      if (kieu === 'fix') return;
      if (kieu === 'quay') { if (la_di) quay_di_1 += so_o; else quay_so += so_o; }
      else if (kieu === 'quay2') { if (la_di) quay_di_2 += so_o; else { quay_so += so_o * 2; quay_so_cap += so_o; } }
      else if (kieu === 'quay4') { if (la_di) quay_di_4 += so_o; else { quay_so += so_o * 4; quay_so_cap += so_o * 2; } }
      else if (kieu === 'hat') { hat_so += so_o; }
      else if (kieu === 'lua') { const sc = Math.max(2, Number(canh_lua) || 2); if (la_di) lua_di += sc; else lua_so += sc; }
      else if (kieu === 'xep') { xep_di += Math.max(2, (Number(xep_t) || 0) + (Number(xep_p) || 0)); }
    };
    if (m.tu_do) {
      const duyet = (n) => {
        if (!n) return;
        if (n.chia && Array.isArray(n.phan)) { n.phan.forEach((p) => duyet(p && p.n)); return; }
        demO(n.kieu, 1, n.canh || 2, n.xep_trai || 3, n.xep_phai || 0, m.loai === 'cua_di');
      };
      duyet(m.tu_do);
    } else {
      demO(m.chinh.kieu, m.chinh.so, m.chinh.canh, m.chinh.xep_trai, m.chinh.xep_phai, m.loai === 'cua_di');
      if (m.tren.cao > 0 && m.tren.kieu !== 'fix') demO(m.tren.kieu, m.tren.so || 1, 2, 0, 0, false);
      if (m.trai.rong > 0 && m.trai.kieu !== 'fix') demO(m.trai.kieu, m.trai.so || 1, 2, 0, 0, false);
      if (m.phai.rong > 0 && m.phai.kieu !== 'fix') demO(m.phai.kieu, m.phai.so || 1, 2, 0, 0, false);
    }

    const ds_sl = {};
    const cong = (ma, sl1) => { if (sl1 > 0) ds_sl[ma] = (ds_sl[ma] || 0) + sl1; };
    const kk = m.kieu_khoa || 'tu_dong';
    const la_wc = /wc|ve sinh|nha tam|toilet/i.test(bo_dau(m.vi_tri + ' ' + m.ghi_chu));

    // 1. Khoá & tay nắm
    if (kk !== 'tu_dong') {
      const map_kk = { da_diem: 'PK-KDD', don_diem: 'PK-KD1', chu_d: 'PK-KLD', tay_nam_so: 'PK-TNS', chot_sap: 'PK-CSL' };
      if (map_kk[kk]) cong(map_kk[kk], Math.max(1, quay_di_1 + quay_di_2 + quay_di_4 + (lua_di ? 1 : 0) + (xep_di ? 1 : 0) + quay_so + hat_so + (lua_so ? 2 : 0)));
    } else {
      if (quay_di_1 > 0) cong(la_wc || m.rong <= 850 ? 'PK-KD1' : 'PK-KDD', quay_di_1);
      if (quay_di_2 > 0) cong('PK-KDD', quay_di_2);
      if (quay_di_4 > 0) cong('PK-KDD', quay_di_4);
      if (lua_di > 0) cong('PK-KLD', lua_di >= 4 ? 2 : 1);
      if (xep_di > 0) cong('PK-KXT', 1);
      if (quay_so + hat_so > 0) cong('PK-TNS', quay_so + hat_so);
      if (lua_so > 0) cong('PK-CSL', lua_so >= 4 ? 2 : 2);
    }

    // 2. Chốt âm cánh phụ
    if (quay_di_2 > 0) cong('PK-CA', quay_di_2 * 2);
    if (quay_di_4 > 0) cong('PK-CA', quay_di_4 * 6);
    if (xep_di > 0) cong('PK-CA', Math.max(2, (xep_di - 1) * 2));
    if (quay_so_cap > 0) cong('PK-CA', quay_so_cap * 2);

    // 3. Bản lề & Bánh xe
    const tong_canh_di = quay_di_1 + quay_di_2 * 2 + quay_di_4 * 4;
    if (tong_canh_di > 0) cong('PK-BL4D', tong_canh_di * 3);
    if (quay_so + hat_so > 0) cong('PK-BLA', quay_so + hat_so);
    if (hat_so > 0) cong('PK-CG', hat_so);
    if (lua_di > 0) cong('PK-BXD', lua_di * 2);
    if (lua_so > 0) cong('PK-BXS', lua_so * 2);
    if (xep_di > 0) cong('PK-BXX', Math.max(1, Math.floor(xep_di / 2)));

    // 4. Vật tư phụ (gioăng, keo, vít, ke) theo m²
    const dt_1bo = Math.max(0.2, Math.round(((m.rong || 0) * (m.cao || 0)) / 1e4) / 100);
    if (m.rong > 0 && m.cao > 0) cong('VT-PHU', dt_1bo);

    const items = [];
    let tong_von = 0, tong_ban = 0;
    Object.keys(ds_sl).forEach((ma) => {
      const dg = M.layDonGiaPk(ma, cd, hang.ma);
      const sl1 = Math.round(ds_sl[ma] * 100) / 100;
      const sl = Math.round(sl1 * sl_bo * 100) / 100;
      const tv = Math.round(sl * dg.gia_von);
      const tb = Math.round(sl * dg.gia_ban);
      tong_von += tv; tong_ban += tb;
      items.push({ ma: dg.ma, ten: dg.ten, dvt: dg.dvt, nhom: dg.nhom, hang_pk: hang.ma, ngan_hang: hang.ngan, sl_1bo: sl1, sl: sl, gia_von: dg.gia_von, gia_ban: dg.gia_ban, tien_von: tv, tien_ban: tb });
    });
    const pk_chinh = items.filter((x) => x.ma !== 'VT-PHU');
    const tenRutGon = (s) => String(s || '').replace(/\s*\([^)]*\)/g, '').replace(/^Bộ\s+/i, '');
    const nhan_hang = pk_chinh.length ? '[' + hang.ngan + '] ' : '';
    const tom_tat = pk_chinh.length ? nhan_hang + pk_chinh.map((x) => tenRutGon(x.ten) + ' (' + x.sl_1bo + ' ' + x.dvt + ')').join(', ') : 'Vách cố định (Gioăng, keo, ke vĩnh cửu)';
    const tom_tat_ngan = pk_chinh.length ? nhan_hang + pk_chinh.map((x) => x.sl_1bo + ' ' + tenRutGon(x.ten)).join(' · ') : 'Gioăng keo tiêu chuẩn';
    const ds_khoa = pk_chinh.filter((x) => x.nhom === 'khoa' || x.nhom === 'chot');
    const ds_bl = pk_chinh.filter((x) => x.nhom === 'ban_le' || x.nhom === 'banh_xe');
    return {
      items: items,
      khoa_va_phu_kien: pk_chinh,
      hang_pk: hang.ma,
      ten_hang_pk: hang.ten,
      ngan_hang_pk: hang.ngan,
      tom_tat: tom_tat,
      tom_tat_ngan: tom_tat_ngan,
      ten_khoa: ds_khoa.length ? '[' + hang.ngan + '] ' + ds_khoa.map((x) => tenRutGon(x.ten) + ' (' + x.sl_1bo + ' ' + x.dvt + ')').join(' + ') : 'Không khoá (Vách fix)',
      ten_ban_le: ds_bl.length ? '[' + hang.ngan + '] ' + ds_bl.map((x) => tenRutGon(x.ten) + ' (' + x.sl_1bo + ' ' + x.dvt + ')').join(' + ') : 'Cố định',
      tong_von: tong_von,
      tong_ban: tong_ban,
    };
  };

  /** Dò hệ nhôm chuẩn tương ứng với cấu hình cửa `c` và tên hệ nhôm `ten_he` (để lấy giá vốn đ/kg, tỷ trọng kg/m², đơn giá bán đ/m²) */
  M.timHeChuan = function (c, ten_he, cd) {
    const m = M.chuanHoa(c, cd);
    const t = bo_dau((ten_he || m.he_nhom_ten || '') + '');
    let ma = 'XF55-SO';
    if (/thuy luc|180|120/.test(t)) ma = 'THUYLUC';
    else if (/mat dung|he 65/.test(t)) ma = 'MATDUNG65';
    else if (/63|xep truot/.test(t) || m.chinh.kieu === 'xep') ma = 'XF63-XEP';
    else if (/93/.test(t) || (m.loai === 'cua_di' && m.chinh.kieu === 'lua')) ma = 'XF93-LUA';
    else if (/vat canh|pma|jma|yangli/.test(t)) ma = 'HE55-VAT';
    else if (m.chinh.kieu === 'lua') ma = 'XF55-LUA';
    else if (m.loai === 'cua_di') ma = 'XF55-DI';
    else if (m.loai === 'vach') ma = 'XF55-VACH';
    const goc = M.HE_NHOM_CHUAN.find((x) => x.ma === ma) || M.HE_NHOM_CHUAN[0];
    const gv = (cd && cd.gia_von) || {};
    const rieng = (gv.theo_he && gv.theo_he[ma]) || {};
    const rieng_id = (m.he_nhom && gv.theo_he && gv.theo_he[String(m.he_nhom)]) || {};
    const gia_von_kg = Number(rieng_id.gia_von_kg) > 0 ? Number(rieng_id.gia_von_kg) : (Number(rieng.gia_von_kg) > 0 ? Number(rieng.gia_von_kg) : (Number(gv.nhom_kg) > 0 ? Number(gv.nhom_kg) : goc.gia_von_kg));
    const kg_m2 = Number(rieng_id.kg_m2) > 0 ? Number(rieng_id.kg_m2) : (Number(rieng.kg_m2) > 0 ? Number(rieng.kg_m2) : goc.kg_m2);
    const gia_ban_m2 = Number(rieng_id.gia_ban_m2) > 0 ? Number(rieng_id.gia_ban_m2) : (Number(rieng.gia_ban_m2) > 0 ? Number(rieng.gia_ban_m2) : goc.gia_ban_m2);
    return { ma: goc.ma, ten: ten_he || m.he_nhom_ten || goc.ten, ten_chuan: goc.ten, gia_von_kg: gia_von_kg, kg_m2: kg_m2, gia_ban_m2: gia_ban_m2 };
  };

  /** Dò đơn giá vốn & giá bán Kính (đ/m²) theo tên kính */
  M.timKinhChuan = function (ten_kinh, cd) {
    const t = bo_dau(ten_kinh || '');
    let goc = M.KINH_CHUAN[0];
    if (/hop|19/.test(t)) goc = M.KINH_CHUAN[6];
    else if (/12/.test(t)) goc = M.KINH_CHUAN[5];
    else if (/10\.38|1038/.test(t)) goc = M.KINH_CHUAN[2];
    else if (/10/.test(t)) goc = M.KINH_CHUAN[4];
    else if (/8\.38|838/.test(t)) goc = M.KINH_CHUAN[1];
    else if (/8/.test(t)) goc = M.KINH_CHUAN[3];
    const gv = (cd && cd.gia_von) || {};
    const rieng = (gv.theo_kinh && gv.theo_kinh[goc.ma]) || {};
    const tm = gv.theo_ma || {};
    const von = Number(rieng.gia_von_m2) > 0 ? Number(rieng.gia_von_m2) : (tm[ten_kinh] !== undefined && tm[ten_kinh] !== '' ? Number(tm[ten_kinh]) : goc.gia_von_m2);
    return { ma: goc.ma, ten: ten_kinh || goc.ten, gia_von_m2: von, gia_ban_m2: Number(rieng.gia_ban_m2) > 0 ? Number(rieng.gia_ban_m2) : goc.gia_ban_m2 };
  };

  /**
   * Ước tính nhanh Giá bán + Giá vốn (Nhôm theo hệ + Kính + Phụ kiện khoá) cho 1 dòng cửa `c` trong 1ms
   * (dùng được ngay cả khi chưa chạy WindoorCraft, hoặc bổ sung chi tiết phụ kiện khoá cho bộ cửa).
   */
  M.uocTinhBo = function (c, cd, ten_he) {
    const m = M.chuanHoa(c, cd);
    const sl = Math.max(1, Number(m.so_luong) || 1);
    const rong = Math.max(0, m.kieu_so === 'o_cho' ? m.rong - m.khe_rong : m.rong);
    const cao = Math.max(0, m.kieu_so === 'o_cho' ? m.cao - m.khe_cao : m.cao);
    const dt = Math.round(((rong * cao * sl) / 1e6) * 100) / 100;
    const he = M.timHeChuan(m, ten_he, cd);
    const kinh = M.timKinhChuan(m.kinh, cd);
    const pk = M.tinhPhuKienBo(m, cd);
    const kg_nhom = Math.round(dt * he.kg_m2 * 100) / 100;
    const von_nhom = Math.round(kg_nhom * he.gia_von_kg);
    const von_kinh = Math.round(dt * kinh.gia_von_m2);
    const von_pk = pk.tong_von;
    const tong_von = von_nhom + von_kinh + von_pk;
    const tong_ban = Math.round(dt * he.gia_ban_m2 + pk.tong_ban);
    const von_arr = [
      { loai: 'profile', ma: he.ma, ten: he.ten, sl: kg_nhom, gia_wc: he.gia_von_kg, tien_wc: von_nhom },
      { loai: 'glass', ma: kinh.ma, ten: kinh.ten, sl: dt, gia_wc: kinh.gia_von_m2, tien_wc: von_kinh },
    ].concat(pk.items.map((p) => ({ loai: p.ma === 'VT-PHU' ? 'addon' : 'hardware', ma: p.ma, ten: p.ten, sl: p.sl, gia_wc: p.gia_von, tien_wc: p.tien_von })));
    return {
      tong: tong_ban,
      dien_tich: dt,
      so_luong: sl,
      he_nhom: he.ten,
      ma_he: he.ma,
      kinh: m.kinh || kinh.ten,
      kg_nhom: kg_nhom,
      gia_von_kg: he.gia_von_kg,
      von_nhom: von_nhom,
      von_kinh: von_kinh,
      von_pk: von_pk,
      tong_von: tong_von,
      lai: tong_ban - tong_von,
      pk: pk,
      von: von_arr,
      uoc_tinh: true,
    };
  };

  /**
   * Tổng hợp toàn bộ Phụ kiện Khoá · Bản lề · Chốt & Giá vốn Nhôm theo từng Hệ của cả danh sách cửa `ds`.
   */
  M.tongHopPhuKienVaNhom = function (ds, cd, lay_ten_he) {
    const map_pk = {};
    const map_he = {};
    let tong_bo = 0, tong_m2 = 0, tong_kg = 0, tong_von_nhom = 0, tong_von_kinh = 0, tong_von_pk = 0, tong_ban_pk = 0, tong_von = 0, tong_ban = 0;
    (ds || []).forEach((d) => {
      if (!d || d.can_chon_mau) return;
      const c = d.cau_hinh || {};
      const ten_he = (d.gia && d.gia.he_nhom) || (typeof lay_ten_he === 'function' ? lay_ten_he(d) : '') || c.he_nhom_ten || '';
      const ut = M.uocTinhBo(c, cd, ten_he);
      const pk = ut.pk;
      const ky = c.ky_hieu || '?';
      // 1. Gộp phụ kiện khoá
      pk.items.forEach((p) => {
        if (!map_pk[p.ma]) map_pk[p.ma] = { ma: p.ma, ten: p.ten, dvt: p.dvt, nhom: p.nhom, sl: 0, gia_von: p.gia_von, gia_ban: p.gia_ban, tien_von: 0, tien_ban: 0, cua: [] };
        map_pk[p.ma].sl = Math.round((map_pk[p.ma].sl + p.sl) * 100) / 100;
        map_pk[p.ma].tien_von += p.tien_von;
        map_pk[p.ma].tien_ban += p.tien_ban;
        if (map_pk[p.ma].cua.indexOf(ky) < 0) map_pk[p.ma].cua.push(ky);
      });
      // 2. Gộp hệ nhôm (ưu tiên số kg thực tế từ WindoorCraft nếu đã tính giá)
      const l_wc = d.gia && !d.gia.uoc_tinh ? M.laiBo(d.gia, cd && cd.gia_von) : null;
      const kg = l_wc && l_wc.kg_nhom > 0 ? l_wc.kg_nhom : ut.kg_nhom;
      const he_info = M.timHeChuan(c, ten_he, cd);
      const von_nhom = l_wc && l_wc.theo_loai && l_wc.theo_loai.profile > 0 ? Math.round(l_wc.theo_loai.profile) : Math.round(kg * he_info.gia_von_kg);
      const von_kinh = l_wc && l_wc.theo_loai && l_wc.theo_loai.glass > 0 ? Math.round(l_wc.theo_loai.glass) : ut.von_kinh;
      const ban_bo = d.gia && d.gia.tong > 0 ? Math.round(d.gia.tong) : ut.tong;
      const von_bo = von_nhom + von_kinh + pk.tong_von;
      const khoa_he = he_info.ma + '|' + he_info.ten;
      if (!map_he[khoa_he]) map_he[khoa_he] = { ma: he_info.ma, ten: he_info.ten, so_bo: 0, dien_tich: 0, kg_nhom: 0, gia_von_kg: he_info.gia_von_kg, von_nhom: 0, von_kinh: 0, von_pk: 0, tong_von: 0, tong_ban: 0, cua: [] };
      const mh = map_he[khoa_he];
      mh.so_bo += ut.so_luong;
      mh.dien_tich = Math.round((mh.dien_tich + ut.dien_tich) * 100) / 100;
      mh.kg_nhom = Math.round((mh.kg_nhom + kg) * 100) / 100;
      mh.von_nhom += von_nhom;
      mh.von_kinh += von_kinh;
      mh.von_pk += pk.tong_von;
      mh.tong_von += von_bo;
      mh.tong_ban += ban_bo;
      mh.cua.push(ky);

      tong_bo += ut.so_luong;
      tong_m2 = Math.round((tong_m2 + ut.dien_tich) * 100) / 100;
      tong_kg = Math.round((tong_kg + kg) * 100) / 100;
      tong_von_nhom += von_nhom;
      tong_von_kinh += von_kinh;
      tong_von_pk += pk.tong_von;
      tong_ban_pk += pk.tong_ban;
      tong_von += von_bo;
      tong_ban += ban_bo;
    });
    return {
      phu_kien: Object.keys(map_pk).map((k) => map_pk[k]),
      he_nhom: Object.keys(map_he).map((k) => map_he[k]),
      tong_bo: tong_bo,
      tong_m2: tong_m2,
      tong_kg: tong_kg,
      tong_von_nhom: tong_von_nhom,
      tong_von_kinh: tong_von_kinh,
      tong_von_pk: tong_von_pk,
      tong_ban_pk: tong_ban_pk,
      tong_von: tong_von,
      tong_ban: tong_ban,
      tong_lai: tong_ban - tong_von,
    };
  };

  /** Đơn giá vốn của một dòng bóc tách theo bảng của xưởng */
  M.giaVonDong = function (x, gv) {
    gv = gv || {};
    const tm = gv.theo_ma || {};
    if (tm[x.ma] !== undefined && tm[x.ma] !== null && tm[x.ma] !== '' && Number(tm[x.ma]) >= 0) return { gia: Number(tm[x.ma]), nguon: 'mã' };
    if (x.loai === 'profile' && x.ma && gv.theo_he && gv.theo_he[x.ma] && Number(gv.theo_he[x.ma].gia_von_kg) > 0) return { gia: Number(gv.theo_he[x.ma].gia_von_kg), nguon: 'hệ nhôm' };
    if (x.loai === 'profile' && Number(gv.nhom_kg) > 0) return { gia: Number(gv.nhom_kg), nguon: 'nhôm chung' };
    if (x.loai === 'hardware' && x.ma && gv.phu_kien && gv.phu_kien[x.ma] && Number(gv.phu_kien[x.ma].gia_von) >= 0) return { gia: Number(gv.phu_kien[x.ma].gia_von), nguon: 'phụ kiện' };
    return { gia: x.gia_wc, nguon: 'WindoorCraft' };
  };
  /** Giá vốn + lãi của một bộ (đã tính giá). Trả null nếu chưa có số bóc tách. */
  M.laiBo = function (gia, gv) {
    if (!gia || !Array.isArray(gia.von) || !gia.von.length) return null;
    let von = 0;
    const theo_loai = {};
    gia.von.forEach((x) => {
      const gd = M.giaVonDong(x, gv);
      const t = gd.nguon === 'WindoorCraft' && Number(x.tien_wc) > 0 ? Number(x.tien_wc) : x.sl * gd.gia; // giữ đúng tiền WindoorCraft tính khi không đổi giá
      von += t;
      theo_loai[x.loai] = (theo_loai[x.loai] || 0) + t;
    });
    von = Math.round(von);
    const lai = Math.round(gia.tong - von);
    return { ban: Math.round(gia.tong), von: von, lai: lai, pt: gia.tong > 0 ? Math.round((lai / gia.tong) * 1000) / 10 : 0, theo_loai: theo_loai, kg_nhom: Math.round(gia.von.filter((x) => x.loai === 'profile').reduce((a, x) => a + x.sl, 0) * 100) / 100 };
  };
  /** Ghi nhớ các mã vật tư đã gặp (để hiện trong bảng giá vốn) */
  M.ghiMaDaGap = function (gv, von) {
    gv.da_gap = gv.da_gap || {};
    (von || []).forEach((x) => { if (x.ma) gv.da_gap[x.ma] = { ten: x.ten, loai: x.loai, gia_wc: x.gia_wc }; });
    return gv;
  };

  /** 9940300 → "9.940.300" */
  M.tien = function (v) { const n = Math.round(Number(v) || 0); return (n < 0 ? '-' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  /** Đọc số tiền sang chữ tiếng Việt: 16372100 → "Mười sáu triệu ba trăm bảy mươi hai nghìn một trăm đồng chẵn" */
  M.docSoTien = function (so) {
    let n = Math.round(Math.abs(Number(so) || 0));
    if (!n) return 'Không đồng';
    const chu = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
    const dv = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ'];
    const doc3 = (b, day_du) => {
      const tr = Math.floor(b / 100), ch = Math.floor((b % 100) / 10), d = b % 10;
      let s = '';
      if (day_du || tr > 0) { s += chu[tr] + ' trăm '; if (ch === 0 && d > 0) s += 'lẻ '; }
      if (ch > 1) { s += chu[ch] + ' mươi '; if (d === 1) s += 'mốt '; else if (d === 5) s += 'lăm '; else if (d > 0) s += chu[d] + ' '; }
      else if (ch === 1) { s += 'mười '; if (d === 5) s += 'lăm '; else if (d > 0) s += chu[d] + ' '; }
      else if (d > 0) s += chu[d] + ' ';
      return s.trim();
    };
    const nhom = [];
    while (n > 0) { nhom.push(n % 1000); n = Math.floor(n / 1000); }
    const kq = [];
    for (let i = nhom.length - 1; i >= 0; i--) {
      if (nhom[i] > 0) kq.push(doc3(nhom[i], i < nhom.length - 1) + (dv[i] ? ' ' + dv[i] : ''));
    }
    const out = kq.join(' ').replace(/\s+/g, ' ').trim();
    return out.charAt(0).toUpperCase() + out.slice(1) + ' đồng chẵn.';
  };
  /** Mô tả rõ Chiều mở (Mở ra ngoài / Mở vào trong / Mở trượt / Mở hất / Cố định) cho báo giá & bản vẽ */
  M.tenChieuMo = function (c) {
    const m = M.chuanHoa(c || {});
    const k = (m.chinh && m.chinh.kieu) || 'fix';
    if (k === 'lua') return { ten: 'Mở trượt (lùa) ' + (m.chinh.canh || 2) + ' cánh trên ray', ngan: '⇄ Mở trượt (lùa)', kieu_mo: 'lua' };
    if (k === 'xep') return { ten: 'Mở xếp trượt (' + (m.mo === 'trong' ? 'Xếp vào trong nhà' : 'Xếp ra ngoài') + ')', ngan: m.mo === 'trong' ? '↙ Xếp trượt vào trong' : '↗ Xếp trượt ra ngoài', kieu_mo: m.mo === 'trong' ? 'trong' : 'ngoai' };
    if (k === 'hat') return { ten: 'Mở hất ra ngoài (góc chữ A chống mưa)', ngan: '↗ Mở hất ra ngoài', kieu_mo: 'hat' };
    if (k === 'fix' && (!m.trai || m.trai.kieu === 'fix' || !m.trai.rong) && (!m.phai || m.phai.kieu === 'fix' || !m.phai.rong) && (!m.tren || m.tren.kieu === 'fix' || !m.tren.cao)) {
      return { ten: 'Vách kính cố định (Fix)', ngan: '▣ Vách cố định', kieu_mo: 'fix' };
    }
    if (m.mo === 'trong') return { ten: 'Mở quay vào trong (nhìn từ ngoài — nét liền)', ngan: '↙ Mở quay vào trong', kieu_mo: 'trong' };
    return { ten: 'Mở quay ra ngoài (nhìn từ ngoài — nét đứt)', ngan: '↗ Mở quay ra ngoài', kieu_mo: 'ngoai' };
  };

  /**
   * Thước Lỗ Ban Phong Thủy 52.2cm (522mm) — Đo kích thước thông thủy (lọt sáng) cửa đi, cửa sổ.
   * Chu kỳ 522mm chia làm 8 cung lớn (mỗi cung 65.25mm) và 32 cung nhỏ (mỗi cung 16.3125mm):
   * 4 cung Đỏ (Tốt): Quý Nhân, Thiên Tài, Nhân Lộc, Tể Tướng.
   * 4 cung Đen (Xấu): Hiểm Họa, Thiên Tai, Cô Độc, Thiên Tặc.
   */
  M.CUNG_LO_BAN_522 = [
    { ten: 'Quý Nhân', tot: true, cung_nho: ['Quyền Lộc', 'Trung Tín', 'Tác Quan', 'Phát Đạt'], y_nghia: 'Gặp quý nhân phù trợ, gia đạo thịnh vượng, làm ăn phát đạt' },
    { ten: 'Hiểm Họa', tot: false, cung_nho: ['Án Thành', 'Hỗn Nhân', 'Thất Hiếu', 'Tai Họa'], y_nghia: 'Cung xấu, dễ hao tán tiền của và bất hòa' },
    { ten: 'Thiên Tai', tot: false, cung_nho: ['Trường Bệnh', 'Quan Tài', 'Quan Quỷ', 'Kiếp Tài'], y_nghia: 'Cung xấu, cần tránh đau ốm hoặc mất mát' },
    { ten: 'Thiên Tài', tot: true, cung_nho: ['Thi Thơ', 'Văn Học', 'Thanh Quý', 'Tác Lộc'], y_nghia: 'Tài lộc trời ban, con cái học hành đỗ đạt, phúc lộc dồi dào' },
    { ten: 'Nhân Lộc', tot: true, cung_nho: ['Trí Tồn', 'Phú Quý', 'Tiến Bửu', 'Thập Thiện'], y_nghia: 'Con cháu hiếu thảo, phú quý bình an, của cải sung túc' },
    { ten: 'Cô Độc', tot: false, cung_nho: ['Bạc Nghịch', 'Vô Vọng', 'Ly Tán', 'Tửu Thục'], y_nghia: 'Cung xấu, hao người tốn của, chia ly' },
    { ten: 'Thiên Tặc', tot: false, cung_nho: ['Phong Bệnh', 'Chiêu Ôn', 'Ôn Tài', 'Ngục Tù'], y_nghia: 'Cung xấu, đề phòng tai ương bệnh tật bất ngờ' },
    { ten: 'Tể Tướng', tot: true, cung_nho: ['Đại Tài', 'Thi Thơ', 'Hoạch Tài', 'Hiếu Tử'], y_nghia: 'Hanh thông công danh, đại tài đại lộc, gia đình hưng vượng' },
  ];

  /** Tra kích thước thông thủy `mm` trên Thước Lỗ Ban 52.2cm (522mm) */
  M.traLoBan = function (mm) {
    const n = Math.max(0, Math.round(Number(mm) || 0));
    const du = ((n % 522) + 522) % 522;
    const idx = Math.min(7, Math.floor(du / 65.25));
    const idx_nho = Math.min(3, Math.floor(Math.max(0, du - idx * 65.25) / 16.3125));
    const cung = M.CUNG_LO_BAN_522[idx];
    const nho = cung.cung_nho[idx_nho] || cung.cung_nho[0];
    return {
      mm: n,
      tot: cung.tot,
      mau: cung.tot ? 'do' : 'den',
      cung_lon: cung.ten,
      cung_nho: nho,
      y_nghia: cung.y_nghia,
      nhan: (cung.tot ? '★ ' : '⚠ ') + cung.ten + ' · ' + nho,
    };
  };

  /**
   * Tính kích thước Thông thủy (lọt sáng thực tế sau khi trừ khung bao & ô cố định) và tra Lỗ Ban 52.2cm cho bộ cửa `f`.
   */
  M.thongThuyBo = function (f, bd) {
    const m = M.chuanHoa(f || {});
    const day_khung = (bd && Number(bd.khung) > 0) ? Number(bd.khung) : (m.loai === 'cua_so' ? 50 : 55);
    const r_pb = Math.max(200, Number(m.rong) || 1200);
    const c_pb = Math.max(200, Number(m.cao) || 2200);
    const v_trai = (m.trai && Number(m.trai.rong) > 0) ? Number(m.trai.rong) : 0;
    const v_phai = (m.phai && Number(m.phai.rong) > 0) ? Number(m.phai.rong) : 0;
    const o_tren = (m.tren && Number(m.tren.cao) > 0) ? Number(m.tren.cao) : 0;
    const o_duoi = (m.duoi && Number(m.duoi.cao) > 0) ? Number(m.duoi.cao) : 0;
    const tru_rong = v_trai + v_phai + day_khung * 2;
    const tru_cao = o_tren + o_duoi + ((m.loai === 'cua_di' && m.khung !== 4) ? day_khung : day_khung * 2);
    const rong_tt = Math.max(80, Math.round(r_pb - tru_rong));
    const cao_tt = Math.max(80, Math.round(c_pb - tru_cao));
    const lb_rong = M.traLoBan(rong_tt);
    const lb_cao = M.traLoBan(cao_tt);
    return {
      rong_pb: r_pb,
      cao_pb: c_pb,
      rong_tt: rong_tt,
      cao_tt: cao_tt,
      day_khung: day_khung,
      tru_rong: tru_rong,
      tru_cao: tru_cao,
      lb_rong: lb_rong,
      lb_cao: lb_cao,
      ca_hai_tot: lb_rong.tot && lb_cao.tot,
      tom_tat: 'Thông thủy: ' + rong_tt + '×' + cao_tt + 'mm — Rộng: ' + lb_rong.cung_lon + ' (' + lb_rong.cung_nho + ') · Cao: ' + lb_cao.cung_lon + ' (' + lb_cao.cung_nho + ')',
    };
  };

  /**
   * Gợi ý chỉnh kích thước phủ bì `rong × cao` gần nhất để cả Rộng thông thủy và Cao thông thủy đều rơi gọn vào Cung Đỏ (Tốt) Lỗ Ban 52.2cm.
   */
  M.goiYLoBanDep = function (f, bd) {
    const tt0 = M.thongThuyBo(f, bd);
    const laCungDoAnToan = (mm) => {
      const du = ((mm % 522) + 522) % 522;
      const idx = Math.min(7, Math.floor(du / 65.25));
      if (!M.CUNG_LO_BAN_522[idx].tot) return false;
      const le_trai = du - idx * 65.25;
      const le_phai = (idx + 1) * 65.25 - du;
      return le_trai >= 4 && le_phai >= 4;
    };
    const timPbDep = (pb, tru, da_tot) => {
      if (da_tot) return pb;
      let tot_nhat = pb, kc_min = 99999;
      for (let d = -140; d <= 140; d++) {
        const pb_thu = pb + d;
        const tt_thu = pb_thu - tru;
        if (tt_thu < 150) continue;
        if (!laCungDoAnToan(tt_thu)) continue;
        const uu_tien_chan = (pb_thu % 10 === 0) ? 0 : ((pb_thu % 5 === 0) ? 2 : 6);
        const diem = Math.abs(d) + uu_tien_chan;
        if (diem < kc_min) { kc_min = diem; tot_nhat = pb_thu; }
      }
      return tot_nhat;
    };
    const rong_moi = timPbDep(tt0.rong_pb, tt0.tru_rong, tt0.lb_rong.tot);
    const cao_moi = timPbDep(tt0.cao_pb, tt0.tru_cao, tt0.lb_cao.tot);
    const tt_moi = M.thongThuyBo(Object.assign({}, f, { rong: rong_moi, cao: cao_moi }), bd);
    return {
      rong: rong_moi,
      cao: cao_moi,
      lech_rong: rong_moi - tt0.rong_pb,
      lech_cao: cao_moi - tt0.cao_pb,
      thong_thuy: tt_moi,
    };
  };

  /**
   * So sánh nhanh 3 Phương án Giá (Tiết kiệm · Tiêu chuẩn · Cao cấp) cho danh sách cửa `ds`
   * để tư vấn chốt khách (Draho / 3H-Kinlong / Cmech + Kính tương ứng).
   */
  M.soSanh3PhuongAn = function (ds, cd, lay_ten_he) {
    cd = cd || M.CAI_DAT;
    const ds_hop_le = (ds || []).filter((d) => d && !d.can_chon_mau && d.cau_hinh);
    const cac_goi = [
      { ma: 'tiet_kiem', ten: 'Phương án 1 — TIẾT KIỆM (Kinh tế)', nhan: 'Tiết kiệm', hang_pk: 'DRAHO', ten_hang_pk: 'Draho chính hãng đồng bộ', kinh_mac_dinh: 'Kính dán an toàn 6.38mm', hs_nhom: 0.94, mo_ta: 'Nhôm tiêu chuẩn + Phụ kiện Draho đồng bộ + Kính an toàn 6.38mm (Tối ưu chi phí đầu tư)' },
      { ma: 'tieu_chuan', ten: 'Phương án 2 — TIÊU CHUẨN (Khuyên dùng ★)', nhan: 'Tiêu chuẩn ★', hang_pk: '3H', ten_hang_pk: '3H / Kinlong chính hãng loại 1', kinh_mac_dinh: 'Kính dán an toàn 6.38mm / Cường lực 8mm', hs_nhom: 1.0, mo_ta: 'Nhôm Xingfa dày chuẩn + Phụ kiện 3H/Kinlong chính hãng + Kính tiêu chuẩn (Đầm chắc, bền bỉ nhất tầm giá)' },
      { ma: 'cao_cap', ten: 'Phương án 3 — CAO CẤP (Hạng sang / Biệt thự)', nhan: 'Cao cấp 💎', hang_pk: 'CMECH', ten_hang_pk: 'Cmech (Mỹ — Công nghệ M-Treatment)', kinh_mac_dinh: 'Kính an toàn 8.38mm / Cường lực 10mm', hs_nhom: 1.08, mo_ta: 'Nhôm Xingfa dày + Phụ kiện Cmech (Mỹ) chống muối biển 10 năm + Kính dày 8.38mm/10mm cách âm' },
    ];
    let tong_m2 = 0, tong_bo = 0;
    const kq = cac_goi.map((g) => {
      let tong_ban = 0, tong_von = 0;
      const dong = ds_hop_le.map((d, i) => {
        const c0 = d.cau_hinh || {};
        const kinh_goi = g.ma === 'cao_cap'
          ? (c0.loai === 'cua_di' ? 'Kính cường lực 10mm' : 'Kính dán an toàn 8.38mm')
          : (g.ma === 'tiet_kiem' ? 'Kính dán an toàn 6.38mm' : (c0.kinh || 'Kính dán an toàn 6.38mm'));
        const c_thu = Object.assign({}, c0, { hang_pk: g.hang_pk, kinh: kinh_goi });
        const ten_he = (d.gia && d.gia.he_nhom) || (typeof lay_ten_he === 'function' ? lay_ten_he(d) : '') || c0.he_nhom_ten || '';
        const ut = M.uocTinhBo(c_thu, cd, ten_he);
        const pk_cu = M.tinhPhuKienBo(c0, cd);
        const pk_moi = ut.pk;
        let ban_bo = Math.round((ut.tong - pk_moi.tong_ban) * g.hs_nhom + pk_moi.tong_ban);
        if (d.gia && d.gia.tong > 0 && !d.gia.uoc_tinh) {
          const than_thuc = Math.max(0, d.gia.tong - pk_cu.tong_ban);
          const chenh_kinh = g.ma === 'cao_cap' ? Math.round(ut.dien_tich * 60000) : (g.ma === 'tiet_kiem' ? -Math.round(ut.dien_tich * 30000) : 0);
          ban_bo = Math.round(than_thuc * g.hs_nhom + chenh_kinh + pk_moi.tong_ban);
        }
        const von_bo = Math.round(ut.von_nhom * (g.ma === 'tiet_kiem' ? 0.95 : 1) + ut.von_kinh + pk_moi.tong_von);
        tong_ban += ban_bo;
        tong_von += von_bo;
        if (g.ma === 'tieu_chuan') { tong_m2 = Math.round((tong_m2 + ut.dien_tich) * 100) / 100; tong_bo += ut.so_luong; }
        return { stt: i + 1, id: d.id, ky_hieu: c0.ky_hieu || ('C' + (i + 1)), mo_ta: M.moTa(M.chuanHoa(c0)), dien_tich: ut.dien_tich, so_luong: ut.so_luong, kinh: kinh_goi, hang_pk: g.hang_pk, thanh_tien: ban_bo, gia_von: von_bo };
      });
      return {
        ma: g.ma,
        ten: g.ten,
        nhan: g.nhan,
        hang_pk: g.hang_pk,
        ten_hang_pk: g.ten_hang_pk,
        kinh_mac_dinh: g.kinh_mac_dinh,
        mo_ta: g.mo_ta,
        tong_ban: tong_ban,
        tong_von: tong_von,
        tong_lai: tong_ban - tong_von,
        ty_le_lai: tong_ban > 0 ? Math.round(((tong_ban - tong_von) / tong_ban) * 1000) / 10 : 0,
        don_gia_tb_m2: tong_m2 > 0 ? Math.round(tong_ban / tong_m2) : 0,
        dong: dong,
      };
    });
    const chuan_ban = (kq[1] && kq[1].tong_ban) || 0;
    kq.forEach((g) => { g.chenh_lech = g.tong_ban - chuan_ban; });
    const so2 = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
    const cty = (cd && cd.bao_gia && cd.bao_gia.cong_ty) || 'CTG WINDOWS & DOOR';
    const sdt = (cd && cd.bao_gia && cd.bao_gia.dien_thoai) || '0944.886.989';
    const kh = (cd && cd.bao_gia_khach) || 'Quý khách';
    const tin_zalo = '⚖️ SO SÁNH 3 PHƯƠNG ÁN ĐẦU TƯ CỬA NHÔM KÍNH — ' + cty +
      '\n👤 Khách hàng: ' + kh + ' · Khối lượng: ' + tong_bo + ' bộ (' + so2(tong_m2) + ' m²)' +
      '\n--------------------------------\n' +
      kq.map((g, idx) =>
        (idx + 1) + '️⃣ ' + g.ten +
        '\n   • Cấu hình: ' + g.mo_ta +
        '\n   • Đơn giá TB: ~' + M.tien(g.don_gia_tb_m2) + ' đ/m²' +
        '\n   👉 Tổng trọn gói: ' + M.tien(g.tong_ban) + ' đ'
      ).join('\n\n') +
      '\n--------------------------------' +
      '\n💡 Cả 3 phương án đều thi công chuẩn kỹ thuật ép góc, keo trung tính, bảo hành chính hãng dài hạn.' +
      '\n📞 Tư vấn & Chốt phương án: ' + sdt + ' (Web: Ctgdoors.vn)';
    return { goi: kq, tong_bo: tong_bo, tong_m2: tong_m2, tin_zalo: tin_zalo };
  };
  /**
   * Bảng số liệu báo giá từ danh sách (chỉ các dòng đã có giá).
   * Trả {dong:[{stt, ky_hieu, mo_ta, chieu_mo, chieu_mo_ngan, kieu_mo, he_nhom, kinh, phu_kien, rong, cao, sl, dien_tich, don_gia_m2, thanh_tien, cau_hinh}], tong, vat, tong_vat, thieu:[ky_hieu…]}
   */
  M.bangBaoGia = function (ds, bg, cd) {
    bg = bg || M.CAI_DAT.bao_gia;
    const out = { dong: [], tong: 0, thieu: [] };
    (ds || []).forEach((d) => {
      const c = d.cau_hinh || {};
      if (!d.gia || !(d.gia.tong > 0)) { out.thieu.push(c.ky_hieu || '?'); return; }
      const dt = Number(d.gia.dien_tich) || 0;
      const pk = M.tinhPhuKienBo(c, cd);
      const cm = M.tenChieuMo(c);
      const ten_he_dep = M.lamDepTenHe(d.gia.he_nhom || c.he_nhom_ten || '', c);
      const ten_kinh_dep = M.lamDepTenKinh(d.gia.kinh || c.kinh || '');
      out.dong.push({ stt: out.dong.length + 1, ky_hieu: c.ky_hieu || '', mo_ta: M.moTa(M.chuanHoa(c)), chieu_mo: cm.ten, chieu_mo_ngan: cm.ngan, kieu_mo: cm.kieu_mo, he_nhom: ten_he_dep, kinh: ten_kinh_dep, phu_kien: pk.tom_tat, pk_chi_tiet: pk, vi_tri: c.vi_tri || '', ghi_chu: c.ghi_chu || '', anh: d.anh || '', rong: c.rong, cao: c.cao, sl: d.gia.so_luong || c.so_luong || 1, dien_tich: dt, don_gia_m2: dt > 0 ? Math.round(d.gia.tong / dt) : 0, thanh_tien: Math.round(d.gia.tong), cau_hinh: c });
      out.tong += Math.round(d.gia.tong);
    });
    const vat = Math.max(0, Number(bg.vat) || 0);
    out.vat_pt = vat;
    out.vat = Math.round((out.tong * vat) / 100);
    out.tong_vat = out.tong + out.vat;
    out.dien_tich = Math.round(out.dong.reduce((a, x) => a + x.dien_tich, 0) * 100) / 100;
    return out;
  };
  /** Tạo nội dung tin nhắn báo giá gọn đẹp để gửi qua Zalo (kèm Link xem Báo giá & Hình vẽ cửa Online nếu có) */
  M.taoTinZalo = function (ds, bg, tt) {
    bg = Object.assign({}, M.CAI_DAT.bao_gia, bg || {});
    if (!bg.dien_thoai || /09xx|\[điền/i.test(bg.dien_thoai)) bg.dien_thoai = '0944.886.989';
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT;
    const kt = (cd && cd.khung_ten) || M.CAI_DAT.khung_ten || {};
    const web = tt.website || kt.website || 'Ctgdoors.vn';
    const b = M.bangBaoGia(ds, bg, cd);
    const so2 = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
    const kh = String(tt.khach || '').replace(/^[….\s]+|[….\s]+$/g, '') || 'Quý khách';
    const ct = String(tt.cong_trinh || '').replace(/^[….\s]+|[….\s]+$/g, '');
    const tong_sl = b.dong.reduce((a, x) => a + x.sl, 0);
    const dong = b.dong.map((x, i) => {
      const cm_gon = String(x.chieu_mo || '').replace(/\s*\(nhìn từ ngoài[^)]*\)/gi, '').trim();
      const ts_phu = [cm_gon, x.he_nhom, x.kinh].filter(Boolean).join(' · ');
      return (i + 1) + '. [' + (x.ky_hieu || ('C' + (i + 1))) + '] ' + x.mo_ta + ' (' + M.ghi(x.rong) + ' × ' + M.ghi(x.cao) + 'mm × ' + x.sl + ' bộ = ' + so2(x.dien_tich) + 'm²)' +
        (ts_phu ? '\n   • Chiều mở: ' + ts_phu : '') +
        '\n   🔑 Phụ kiện: ' + x.phu_kien +
        '\n   👉 Thành tiền: ' + M.tien(x.thanh_tien) + ' đ';
    });
    const tong_cuoi = b.vat_pt > 0 ? b.tong_vat : b.tong;
    return '📋 BÁO GIÁ CỬA NHÔM KÍNH — ' + (bg.cong_ty || 'CTG WINDOWS & DOOR') +
      '\n👤 Khách hàng: ' + kh + (ct ? ' | Công trình: ' + ct : '') +
      '\n📦 Khối lượng: ' + tong_sl + ' bộ (' + so2(b.dien_tich) + ' m²)' +
      '\n--------------------------------\n' +
      dong.join('\n') +
      '\n--------------------------------' +
      '\n💰 TỔNG CỘNG: ' + M.tien(tong_cuoi) + ' đ' +
      '\n(Bằng chữ: ' + M.docSoTien(tong_cuoi) + ')' +
      (tt.link_online ? '\n🖼 Xem Bản vẽ cửa & Báo giá chi tiết Online:\n👉 ' + tt.link_online : '') +
      '\n🌐 Website: ' + web + (bg.dien_thoai ? ' · ĐT/Zalo: ' + bg.dien_thoai : '');
  };

  /**
   * Thư viện Combo Cửa Mẫu theo Công trình (Nhà phố 3 tầng · Biệt thự vườn 2 tầng · Nhà cấp 4 / Homestay).
   * Kích thước đã được tinh chỉnh sẵn vào các cung Đỏ đẹp trên thước Lỗ Ban 52.2cm.
   */
  M.COMBO_CONG_TRINH = [
    {
      ma: 'NHA_ONG_3T',
      ten: '🏠 Nhà phố / Nhà ống 2–3 tầng chuẩn (7 hạng mục · 16 bộ)',
      mo_ta: 'Đầy đủ cửa chính 4 cánh, ban công 2 cánh, cửa phòng ngủ, cửa WC và cửa sổ các tầng theo số Đỏ Lỗ Ban',
      cua: [
        { ky_hieu: 'D1', ma_mau: 'D4QT', rong: 2820, cao: 2700, tren_cao: 500, so_luong: 1, vi_tri: 'Tầng 1 - Mặt tiền chính', kinh: 'Kính cường lực 10mm', mo: 'ngoai' },
        { ky_hieu: 'D2', ma_mau: 'D2QT', rong: 1460, cao: 2620, tren_cao: 450, so_luong: 2, vi_tri: 'Tầng 2 & 3 - Ban công', kinh: 'Kính dán an toàn 8.38mm', mo: 'ngoai' },
        { ky_hieu: 'D3', ma_mau: 'D1QT', rong: 930, cao: 2350, tren_cao: 400, so_luong: 3, vi_tri: 'Tầng 1, 2, 3 - Phòng ngủ', kinh: 'Kính dán an toàn 6.38mm', mo: 'trong', kieu_khoa: 'don_diem' },
        { ky_hieu: 'D4', ma_mau: 'D1QT', rong: 810, cao: 2150, tren_cao: 350, so_luong: 3, vi_tri: 'Tầng 1, 2, 3 - Phòng WC', kinh: 'Kính dán an toàn 6.38mm', mo: 'trong', kieu_khoa: 'don_diem' },
        { ky_hieu: 'S1', ma_mau: 'S2Q', rong: 1460, cao: 1460, so_luong: 2, vi_tri: 'Tầng 2 & 3 - Cửa sổ mặt tiền', kinh: 'Kính dán an toàn 6.38mm', mo: 'ngoai' },
        { ky_hieu: 'S2', ma_mau: 'S2L', rong: 1460, cao: 1330, so_luong: 2, vi_tri: 'Tầng 2 & 3 - Cửa sổ phòng ngủ', kinh: 'Kính dán an toàn 6.38mm' },
        { ky_hieu: 'S3', ma_mau: 'S1H', rong: 600, cao: 500, so_luong: 3, vi_tri: 'Tầng 1, 2, 3 - Ô chớp WC', kinh: 'Kính dán an toàn 6.38mm', mo: 'ngoai' },
      ],
    },
    {
      ma: 'BIET_THU_2T',
      ten: '🏡 Biệt thự / Nhà vườn Mái Nhật 2 tầng (8 hạng mục · 19 bộ)',
      mo_ta: 'Cửa đại sảnh lớn, cửa lùa ra sân vườn, vách kính cầu thang lấy sáng, cửa sổ 4 cánh & hệ phòng ngủ',
      cua: [
        { ky_hieu: 'D1', ma_mau: 'D4QT', rong: 3220, cao: 2820, tren_cao: 500, so_luong: 1, vi_tri: 'Tầng 1 - Đại sảnh chính', kinh: 'Kính cường lực 10mm', mo: 'ngoai' },
        { ky_hieu: 'D2', ma_mau: 'D2QT', rong: 1670, cao: 2620, tren_cao: 450, so_luong: 2, vi_tri: 'Tầng 1 Sảnh phụ & Tầng 2 Ban công', kinh: 'Kính dán an toàn 8.38mm', mo: 'ngoai' },
        { ky_hieu: 'D3', ma_mau: 'D4L', rong: 2820, cao: 2400, so_luong: 1, vi_tri: 'Tầng 1 - Lùa ra sân vườn / Bếp', kinh: 'Kính cường lực 8mm' },
        { ky_hieu: 'D4', ma_mau: 'D1QT', rong: 930, cao: 2350, tren_cao: 400, so_luong: 4, vi_tri: 'Tầng 1 & 2 - Cửa 4 Phòng ngủ', kinh: 'Kính dán an toàn 6.38mm', mo: 'trong', kieu_khoa: 'don_diem' },
        { ky_hieu: 'D5', ma_mau: 'D1QT', rong: 810, cao: 2150, tren_cao: 350, so_luong: 3, vi_tri: 'Tầng 1 & 2 - Cửa phòng tắm / WC', kinh: 'Kính dán an toàn 6.38mm', mo: 'trong', kieu_khoa: 'don_diem' },
        { ky_hieu: 'S1', ma_mau: 'S4Q', rong: 2400, cao: 1460, so_luong: 3, vi_tri: 'Tầng 1 & 2 - Cửa sổ lớn Phòng khách', kinh: 'Kính dán an toàn 8.38mm', mo: 'ngoai' },
        { ky_hieu: 'S2', ma_mau: 'S2Q', rong: 1460, cao: 1460, so_luong: 4, vi_tri: 'Tầng 1 & 2 - Cửa sổ các Phòng ngủ', kinh: 'Kính dán an toàn 6.38mm', mo: 'ngoai' },
        { ky_hieu: 'V1', ma_mau: 'V3', rong: 2200, cao: 2620, so_luong: 1, vi_tri: 'Thông tầng - Vách kính cầu thang', kinh: 'Kính cường lực 10mm' },
      ],
    },
    {
      ma: 'CAP4_HOMESTAY',
      ten: '⛰ Nhà cấp 4 Mái Thái / Homestay Tây Bắc (5 hạng mục · 11 bộ)',
      mo_ta: 'Thiết kế tối ưu chi phí, thoáng sáng, kín gió cho nhà vườn 1 tầng hoặc căn Homestay Mộc Châu — Sơn La',
      cua: [
        { ky_hieu: 'D1', ma_mau: 'D4QT', rong: 2620, cao: 2620, tren_cao: 450, so_luong: 1, vi_tri: 'Tầng 1 - Cửa chính phòng khách', kinh: 'Kính dán an toàn 8.38mm', mo: 'ngoai' },
        { ky_hieu: 'D2', ma_mau: 'D1Q', rong: 930, cao: 2200, so_luong: 3, vi_tri: 'Tầng 1 - Cửa 3 phòng ngủ', kinh: 'Kính dán an toàn 6.38mm', mo: 'trong', kieu_khoa: 'don_diem' },
        { ky_hieu: 'D3', ma_mau: 'D1Q', rong: 810, cao: 2150, so_luong: 2, vi_tri: 'Tầng 1 - Cửa WC & Bếp phụ', kinh: 'Kính dán an toàn 6.38mm', mo: 'trong', kieu_khoa: 'don_diem' },
        { ky_hieu: 'S1', ma_mau: 'S2Q', rong: 1460, cao: 1330, so_luong: 3, vi_tri: 'Tầng 1 - Cửa sổ phòng ngủ', kinh: 'Kính dán an toàn 6.38mm', mo: 'ngoai' },
        { ky_hieu: 'S2', ma_mau: 'S2L', rong: 1260, cao: 1260, so_luong: 2, vi_tri: 'Tầng 1 - Cửa sổ bếp & hành lang', kinh: 'Kính dán an toàn 6.38mm' },
      ],
    },
  ];

  /** Tạo danh sách cấu hình cửa chuẩn từ mã Combo công trình (`NHA_ONG_3T` / `BIET_THU_2T` / `CAP4_HOMESTAY`) */
  M.taoComboCongTrinh = function (ma_combo, cd) {
    cd = cd || M.CAI_DAT || {};
    const cb = M.COMBO_CONG_TRINH.find((x) => x.ma === ma_combo) || M.COMBO_CONG_TRINH[0];
    const ds_cua = cb.bo || cb.cua || [];
    return ds_cua.map((item) => {
      const mau = M.timMau(item.ma_mau, cd.mau_rieng) || M.MAU[0];
      const goc = {
        ky_hieu: item.ky_hieu,
        so_luong: item.so_luong || 1,
        vi_tri: item.vi_tri || '',
        rong: item.rong,
        cao: item.cao,
        kinh: item.kinh || '',
        mo: item.mo || 'ngoai',
        kieu_khoa: item.kieu_khoa || 'tu_dong',
      };
      const c = M.apMau(goc, mau, cd, true);
      if (item.tren_cao > 0 && c.tren) c.tren.cao = item.tren_cao;
      if (item.mo) c.mo = item.mo;
      if (item.kieu_khoa) c.kieu_khoa = item.kieu_khoa;
      return c;
    });
  };

  /**
   * Kiểm tra kỹ thuật chuyên sâu bộ cửa:
   * - Tính trọng lượng ước tính 1 cánh mở (`kg_canh` = kính + nhôm cánh) để cảnh báo chống xệ bản lề.
   * - Kiểm tra diện tích ô kính chịu áp lực gió để gợi ý nâng cấp độ dày kính an toàn (`goi_y_kinh`).
   */
  M.kiemTraKyThuatBo = function (f, bd) {
    f = M.chuanHoa(f || {});
    const kh = M.tinh(f, bd || { khung: 55, do: 38 }, { chia_deu: 'tim' });
    const canh_bao_kt = [];
    let goi_y_kinh = '';
    const ten_k = String(f.kinh || '6.38').toLowerCase();
    const day_mm = /6\.38/.test(ten_k) ? 6.38 : (/8\.38/.test(ten_k) ? 8.38 : (/12/.test(ten_k) ? 12 : (/10/.test(ten_k) ? 10 : (/8/.test(ten_k) ? 8 : 6.38))));
    let max_dt_o = 0, max_rong_canh = 0, max_cao_canh = 0, max_kg_canh = 0;
    (kh.o || []).forEach((o) => {
      const n_c = o.kieu === 'quay2' ? 2 : o.kieu === 'quay4' ? 4 : o.kieu === 'lua' ? Math.max(2, Number(o.canh) || 2) : o.kieu === 'xep' ? Math.max(2, (Number(o.xep_trai) || 0) + (Number(o.xep_phai) || 0) || 4) : 1;
      const r_c = Math.round((o.rong || 0) / n_c);
      const c_c = Math.round(o.cao || 0);
      const dt_o = Math.round(((r_c * c_c) / 1e6) * 100) / 100;
      if (dt_o > max_dt_o) max_dt_o = dt_o;
      if (o.kieu !== 'fix') {
        const chu_vi_m = 2 * (r_c + c_c) / 1000;
        const kg_nhom_c = chu_vi_m * (o.cua_di ? 1.45 : 1.02);
        const kg_kinh_c = dt_o * day_mm * 2.5;
        const kg_c = Math.round((kg_nhom_c + kg_kinh_c) * 10) / 10;
        if (kg_c > max_kg_canh) { max_kg_canh = kg_c; max_rong_canh = r_c; max_cao_canh = c_c; }
      }
    });
    if (max_dt_o > 1.85 && day_mm < 8) {
      goi_y_kinh = 'Kính dán an toàn 8.38mm';
      canh_bao_kt.push('Ô kính rộng ' + String(max_dt_o).replace('.', ',') + 'm² chịu gió lớn: nên nâng lên ' + goi_y_kinh + ' (hoặc Kính cường lực 10mm) để chống rung võng.');
    }
    const can_4_ban_le = f.loai === 'cua_di' && ['quay', 'quay2', 'quay4'].indexOf(f.chinh.kieu) >= 0 && (max_rong_canh > 850 || max_kg_canh > 38);
    if (can_4_ban_le) {
      canh_bao_kt.push('Cánh mở quay rộng ' + max_rong_canh + 'mm (~' + String(max_kg_canh).replace('.', ',') + 'kg/cánh): khuyến nghị lắp 4 bản lề 4D/cánh chống xệ.');
    }
    return {
      kg_canh: max_kg_canh,
      rong_canh: max_rong_canh,
      cao_canh: max_cao_canh,
      dt_o_max: max_dt_o,
      day_kinh_mm: day_mm,
      can_4_ban_le: can_4_ban_le,
      goi_y_kinh: goi_y_kinh,
      canh_bao: canh_bao_kt,
    };
  };

  /** Trang HTML báo giá in được (Khổ Ngang Landscape tràn trang sắc nét), có hình vẽ cửa + chiều mở ra/vào + phụ kiện khoá đồng bộ. `tt` = {khach, cong_trinh, ngay, website, cai_dat, anh, che_do_khach} */
  M.htmlBaoGia = function (ds, bg, tt) {
    bg = Object.assign({}, M.CAI_DAT.bao_gia, bg || {});
    if (!bg.dien_thoai || /09xx|\[điền/i.test(bg.dien_thoai)) bg.dien_thoai = '0944.886.989';
    if (!bg.dia_chi || /\[điền/i.test(bg.dia_chi)) bg.dia_chi = '105C Tô Hiệu, TP Sơn La';
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT;
    const kt = (cd && cd.khung_ten) || M.CAI_DAT.khung_ten || {};
    const sx = (cd && cd.san_xuat) || {};
    const may_chu_bg = String(tt.may_chu || sx.may_chu || 'http://localhost:8080').replace(/\/+$/, '');
    const la_khach = !!tt.che_do_khach;
    const ce = la_khach ? '' : ' contenteditable="true"';
    const web = tt.website || kt.website || 'Ctgdoors.vn';
    const mau_nhom_md = kt.mau_nhom || 'Xám đá (Ghi sần)';
    const b = M.bangBaoGia(ds, bg, cd);
    const th_pk = M.tongHopPhuKienVaNhom(ds, cd);
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so2 = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
    const logo_svg_raw = '<svg viewBox="0 0 56 56" width="48" height="48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="56" height="56" rx="11" fill="#0a2540"/><rect x="9" y="8" width="38" height="28" rx="3" stroke="#38bdf8" stroke-width="2.2"/><line x1="28" y1="8" x2="28" y2="36" stroke="#38bdf8" stroke-width="2"/><line x1="9" y1="19" x2="47" y2="19" stroke="#38bdf8" stroke-width="1.8"/><text x="28" y="50" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="900" font-size="13" fill="#fff" letter-spacing="1">CTG</text></svg>';
    const logo_src = (kt.logo && /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(String(kt.logo))) ? kt.logo : (M.LOGO_CTG_DATA || ('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(logo_svg_raw)));
    const ds_mau_nhom = M.BANG_MAU_NHOM || [
      { ma: 'xam_da', ten: 'Xám đá (Ghi sần)', khung: '#37475a', do_: '#43566d', canh: '#647d98', net: '#162230', kinh: '#dcf2fb' },
      { ma: 'nau_cafe', ten: 'Nâu cafe ánh kim', khung: '#4e3222', do_: '#5e3d2a', canh: '#7d563e', net: '#26150c', kinh: '#dcf2fb' },
      { ma: 'van_go', ten: 'Vân gỗ (Lim / Trắc)', khung: '#7c3619', do_: '#8f4120', canh: '#b05632', net: '#381507', kinh: '#dcf2fb' },
      { ma: 'den_min', ten: 'Đen mịn (Matt Black)', khung: '#1e2631', do_: '#2b3544', canh: '#4a5568', net: '#0b0f17', kinh: '#dcf2fb' },
      { ma: 'trang_su', ten: 'Trắng sứ (White)', khung: '#cbd5e1', do_: '#d6dfe9', canh: '#e2e8f0', net: '#334155', kinh: '#d8effa' },
      { ma: 'champagne', ten: 'Vàng Champagne Anode', khung: '#8f7542', do_: '#a1854e', canh: '#bfa36a', net: '#3d3014', kinh: '#dcf2fb' },
    ];
    const opt_mau_nhom = ds_mau_nhom.map((m) => '<option value="' + e(m.ma) + '"' + (mau_nhom_md.toLowerCase().indexOf(m.ten.slice(0, 5).toLowerCase()) >= 0 ? ' selected' : '') + '>🎨 Màu nhôm: ' + e(m.ten) + '</option>').join('');
    const hinh = (c) => { try { const m = M.chuanHoa(c); return M.veSvg ? M.veSvg(M.tinh(m, { khung: 45, do: 38 }, { chia_deu: 'tim' }), { rong: 194, cao_max: 120, co_kt: true }) : ''; } catch (x) { return ''; } };
    const tong_so_bo = b.dong.reduce((a, x) => a + x.sl, 0);
    let co_bat_ky_anh_wc = false;
    const hang = b.dong.map((x) => {
      const dt_1bo = x.sl > 0 ? (x.dien_tich / x.sl) : x.dien_tich;
      const anh_wc = x.anh || (tt.anh && x.cau_hinh && tt.anh[x.cau_hinh.id]);
      const co_anh_wc = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(String(anh_wc || ''));
      if (co_anh_wc) co_bat_ky_anh_wc = true;
      const loai_nhan = x.cau_hinh && x.cau_hinh.loai === 'cua_so' ? 'Cửa sổ' : (x.cau_hinh && x.cau_hinh.loai === 'vach' ? 'Vách kính' : 'Cửa đi');
      const tt_lb = M.thongThuyBo(x.cau_hinh);
      return '<tr class="dong-cua" data-dt1="' + (Math.round(dt_1bo * 10000) / 10000) + '">' +
        '<td class="c stt">' + x.stt + '</td>' +
        '<td class="c cot-kh"><span class="badge-kh"' + ce + '>' + e(x.ky_hieu || ('C' + x.stt)) + '</span><div class="tag-loai">' + loai_nhan + '</div>' + (x.vi_tri ? '<div class="nho vi-tri"' + ce + '>' + e(x.vi_tri) + '</div>' : '<div class="nho vi-tri"' + ce + '>Theo TK</div>') + '</td>' +
        '<td class="h"><div class="khung-hinh' + (co_anh_wc ? ' co-anh-wc' : '') + '">' + hinh(x.cau_hinh) + (co_anh_wc ? '<div class="wrap-anh-wc"><img class="anh-wc-bg" src="' + anh_wc + '" alt="' + e(x.ky_hieu) + '"></div>' : '') + '</div><div class="chu-hinh"><span class="badge-mo ' + e(x.kieu_mo) + '"' + (la_khach ? '' : ' onclick="doiChieuMoDong(this)" title="Bấm để đổi nhanh Mở ra ngoài / Mở vào trong"') + '>' + e(x.chieu_mo_ngan) + '</span></div></td>' +
        '<td class="cot-mota"><b class="ten-mota"' + ce + '>' + e(x.mo_ta) + '</b>' +
          '<div class="luoi-ts">' +
            '<div class="dong-ts"><span class="cham-ts">▪</span> Chiều mở: <b class="txt-chieu-mo"' + ce + '>' + e(x.chieu_mo) + '</b></div>' +
            '<div class="dong-ts"' + ce + '><span class="cham-ts">▪</span> Kính: <b class="txt-kinh">' + e(x.kinh || 'Kính an toàn / Cường lực tiêu chuẩn') + '</b></div>' +
            '<div class="dong-ts"' + ce + '><span class="cham-ts">▪</span> Hệ nhôm: <b class="txt-he-nhom">' + e(x.he_nhom || 'Nhôm Xingfa hệ 55 chính hãng') + '</b></div>' +
            '<div class="dong-ts"><span class="cham-ts">▪</span> Màu nhôm: <b data-sync="mau"' + ce + '>' + e(mau_nhom_md) + '</b></div>' +
          '</div>' +
          '<div class="pk-dong"' + ce + '>🔑 Phụ kiện: ' + e(x.phu_kien) + '</div>' +
          (x.ghi_chu ? '<div class="nho" style="color:#475569;font-style:italic;margin-top:2px"' + ce + '>Ghi chú: ' + e(x.ghi_chu) + '</div>' : '') +
        '</td>' +
        '<td class="c kt-rc"' + ce + '><b>' + M.ghi(x.rong) + ' × ' + M.ghi(x.cao) + '</b><div class="nho-kt">Phủ bì (mm)</div><div class="nho-tt" title="' + e(tt_lb.tom_tat) + '">TT: ' + tt_lb.rong_tt + '×' + tt_lb.cao_tt + (tt_lb.ca_hai_tot ? ' <span class="lb-do">★ Đỏ</span>' : '') + '</div></td>' +
        '<td class="c o-sl" data-sl="1"' + ce + '>' + x.sl + '</td>' +
        '<td class="r o-dt" data-dt="1">' + so2(x.dien_tich) + '</td>' +
        '<td class="r o-dg" data-dg="1"' + ce + '>' + M.tien(x.don_gia_m2) + '</td>' +
        '<td class="r"><b class="o-tt" data-tt="1"' + ce + '>' + M.tien(x.thanh_tien) + '</b></td>' +
      '</tr>';
    }).join('');
    const hang_pk = th_pk.phu_kien.filter((p) => p.ma !== 'VT-PHU').map((p, idx) => '<tr><td class="c">' + (idx + 1) + '</td><td class="c"><b>' + e(p.ma) + '</b></td><td' + ce + '>' + e(p.ten) + '</td><td class="c">' + e(p.dvt) + '</td><td class="c"><b' + ce + '>' + so2(p.sl) + '</b></td><td class="nho"' + ce + '>' + e(p.cua.join(', ')) + '</td><td class="r"' + ce + '>' + M.tien(p.gia_ban) + '</td><td class="r"><b' + ce + '>' + M.tien(p.tien_ban) + '</b></td></tr>').join('');
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const ma_bg = 'BG-' + new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const tong_cuoi = b.vat_pt > 0 ? b.tong_vat : b.tong;
    const og_title = '📋 BÁO GIÁ CỬA NHÔM KÍNH — ' + (bg.cong_ty || 'CTG WINDOWS & DOOR');
    const og_desc = 'Khách hàng: ' + (tt.khach || 'Quý khách') + (tt.cong_trinh ? ' (' + tt.cong_trinh + ')' : '') + ' · Khối lượng: ' + tong_so_bo + ' bộ (' + so2(b.dien_tich) + ' m²) · Tổng cộng: ' + M.tien(tong_cuoi) + ' đ';
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta property="og:type" content="website"><meta property="og:site_name" content="' + e(bg.cong_ty) + '">' +
      '<meta property="og:title" content="' + e(og_title) + '"><meta property="og:description" content="' + e(og_desc) + '">' +
      '<title>Báo giá ' + e(tt.cong_trinh || tt.khach || bg.cong_ty || '') + '</title><style>' +
      '@page{size:A4 landscape;size:landscape;margin:0}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;color-adjust:exact!important}' +
      'body{font:12px/1.38 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;color:#0f172a;margin:0;padding:48px 12px 24px;background:#cbd5e1}' +
      '.to-bg{width:100%;max-width:292mm;margin:0 auto;background:#fff;padding:7.5mm 9.5mm;box-shadow:0 8px 28px rgba(10,37,64,.18);border-radius:4px;border-top:5px solid #0a2540;position:relative}' +
      'body.kho-doc .to-bg{max-width:210mm}' +
      '.in{position:fixed;left:0;right:0;top:0;z-index:99;background:#0a2540;color:#fff;padding:6px 12px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b.tieu-bar{font-size:12.5px;margin-right:4px;color:#38bdf8}.in .gian{flex:1}' +
      '.in button,.in select{height:27px;padding:0 8px;border:1px solid rgba(255,255,255,.28);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 11px "Segoe UI",sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:4px}' +
      '.in select option{background:#0a2540;color:#fff}' +
      '.in button:hover,.in select:hover{background:rgba(255,255,255,.24)}.in button.nut-chinh{background:#16a34a;border-color:#16a34a;color:#fff;padding:0 12px}' +
      '.in button.nut-anh-zalo{background:#f59e0b;border-color:#d97706;color:#0f172a;font-weight:700}' +
      '.in button.nut-zalo{background:#0068ff;border-color:#0068ff;color:#fff}' +
      '.in button.nut-online{background:#0284c7;border-color:#0284c7;color:#fff}' +
      '[contenteditable="true"]:hover{outline:1px dashed #0052cc;background:rgba(224,242,254,.35);cursor:text}[contenteditable="true"]:focus{outline:2px solid #0a2540;background:#fffef0}' +
      '.dau{display:grid;grid-template-columns:1.5fr 1fr .62fr;align-items:center;gap:10px;border-bottom:2.5px solid #0a2540;padding-bottom:6px;margin-bottom:6px}' +
      '.dau-trai{display:flex;align-items:center;gap:10px}.logo-box{width:102px;height:54px;border-radius:7px;overflow:hidden;cursor:pointer;flex:none;display:flex;align-items:center;justify-content:center;border:1px solid #cbd5e1;background:#fff!important;padding:2px}' +
      '.logo-box.logo-rieng{background:#fff!important;padding:2px 4px;border-color:#e2e8f0}' +
      '.logo-box img{max-width:100%;max-height:100%;object-fit:contain}' +
      '.dau b.ten-cty{font-size:16px;color:#0a2540;letter-spacing:.35px;display:block;line-height:1.15;font-weight:800}.phu-de-cty{font-size:10.5px;font-weight:700;color:#0052cc;letter-spacing:.3px;margin:2px 0;text-transform:uppercase;white-space:nowrap}' +
      '.dau-giua{text-align:center}h1{font-size:19px;margin:0;color:#0a2540;letter-spacing:.7px;font-weight:900;line-height:1.15}' +
      '.loi-chao{display:inline-block;text-align:center;font-size:10px;font-weight:600;color:#0f4c81;margin-top:2px;padding:1px 10px;background:#eff6ff!important;border:1px solid #bfdbfe;border-radius:10px}' +
      '.dau-phai{text-align:right;font-size:11px;color:#334155;line-height:1.42;background:#f8fafc!important;padding:4px 9px;border-radius:5px;border:1px solid #cbd5e1;border-right:3.5px solid #0052cc;justify-self:end}' +
      '.nho{font-size:11px;color:#475569}' +
      'h2{font-size:12.5px;margin:10px 0 4px;color:#0a2540;text-transform:uppercase;border-left:3.5px solid #0a2540;padding-left:7px}' +
      '.tt{margin:0 0 6px;padding:5px 10px;background:#f1f5f9!important;border:1px solid #cbd5e1;border-left:4px solid #0a2540;border-radius:4px;display:grid;grid-template-columns:1.35fr 1.35fr .65fr .75fr;gap:4px 12px;font-size:11.5px;color:#0f172a}' +
      '.tt span{color:#475569;font-weight:600}' +
      'table.bang-chinh,table.bang-pk{border-collapse:collapse;width:100%;table-layout:fixed;border:1.5px solid #0a2540}' +
      'table.bang-chinh th,table.bang-pk th{background:#0a2540!important;color:#fff!important;font-weight:700;padding:5.5px 4px;font-size:11px;border:1px solid #1e3a5f;line-height:1.25;letter-spacing:.15px}' +
      'table.bang-chinh td,table.bang-pk td{border:1px solid #94a3b8;padding:4px 6px;vertical-align:middle}' +
      'tr.dong-cua:nth-child(even) td{background:#f8fafc}' +
      'td.c{text-align:center}td.r{text-align:right;white-space:nowrap}' +
      'td.stt{font-weight:700;color:#334155;font-size:11.5px}' +
      '.badge-kh{display:inline-block;background:#0a2540!important;color:#fff!important;font-weight:800;font-size:12px;padding:2px 8px;border-radius:4px;margin-bottom:2px;letter-spacing:.3px}' +
      '.tag-loai{font-size:9.5px;font-weight:700;color:#0052cc;background:#eff6ff!important;border:1px solid #bfdbfe;border-radius:3px;padding:0 4px;display:inline-block;margin-bottom:2px}' +
      '.vi-tri{font-size:10px;color:#475569;line-height:1.2}' +
      'td.h{text-align:center;background:#fff!important;padding:4px 4px 3px}' +
      '.khung-hinh{display:flex;align-items:center;justify-content:center;min-height:92px;background:#fcfdff!important;border:1px dashed #dbe4f0;border-radius:4px;padding:2px}' +
      'td.h svg{display:block;margin:auto;max-width:190px;max-height:116px;width:auto;height:auto}' +
      '.wrap-anh-wc{display:none;max-width:190px;max-height:116px;overflow:hidden;margin:auto;border-radius:3px}' +
      '.anh-wc-bg{display:block;max-width:190px;max-height:128px;object-fit:contain;margin:-12px auto 0;clip-path:inset(11% 0 0 0)}' +
      'body.dung-anh-wc .khung-hinh.co-anh-wc svg{display:none}body.dung-anh-wc .khung-hinh.co-anh-wc .wrap-anh-wc{display:block}' +
      'body.hinh-lon td.h svg,body.hinh-lon .wrap-anh-wc,body.hinh-lon .anh-wc-bg{max-width:240px;max-height:165px}' +
      '.chu-hinh{font-size:10px;color:#475569;margin-top:2.5px;font-weight:600;display:flex;align-items:center;justify-content:center}' +
      '.badge-mo{display:inline-block;padding:1px 7px;border-radius:4px;font-size:10px;font-weight:700;cursor:pointer;user-select:none;background:#fef2f2!important;color:#b83227!important;border:1px solid #fca5a5}' +
      '.badge-mo.trong{background:#eff6ff!important;color:#0f4c81!important;border-color:#93c5fd}' +
      '.badge-mo.lua,.badge-mo.hat,.badge-mo.fix{background:#f1f5f9!important;color:#1e293b!important;border-color:#cbd5e1}' +
      'td.cot-mota{padding:5px 8px!important}' +
      '.ten-mota{font-size:13px;color:#0a2540;display:block;margin-bottom:2.5px;line-height:1.25;border-bottom:1px dashed #e2e8f0;padding-bottom:2px}' +
      '.luoi-ts{display:grid;grid-template-columns:1.18fr .82fr;gap:1.5px 8px;font-size:11px;color:#1e293b}' +
      '.dong-ts{line-height:1.34}.cham-ts{color:#0052cc;font-size:10px}' +
      '.pk-dong{color:#0f4c81;font-size:11px;font-weight:600;margin-top:3px;background:#eff6ff!important;padding:2.5px 6px;border-radius:3px;border-left:2.5px solid #0052cc;line-height:1.3}' +
      'td.kt-rc{font-size:11.5px;color:#0a2540}.nho-kt{font-size:9.5px;color:#64748b;margin-top:1px}.nho-tt{font-size:9px;color:#475569;margin-top:1.5px}.lb-do{color:#dc2626;font-weight:700}td.o-sl{font-weight:700;font-size:12px}td.o-dt,td.o-dg{font-size:11.5px}.o-tt{font-size:12.5px;color:#0a2540}' +
      'tr{page-break-inside:avoid}' +
      '.khung-tong{display:grid;grid-template-columns:1fr 310px;gap:12px;align-items:start;margin-top:6px;page-break-inside:avoid}' +
      '.chan-trai{display:flex;flex-direction:column;gap:4px}' +
      '.bang-chu-box{background:#eff6ff!important;border:1px solid #93c5fd;border-left:3.5px solid #0052cc;border-radius:5px;padding:5px 10px;font-size:11.5px;color:#0a2540;line-height:1.35}' +
      '.cam-ket{padding:5px 10px;background:#f8fafc!important;border:1px solid #cbd5e1;border-left:3.5px solid #0a2540;border-radius:4px;font-size:10.5px;color:#334155;line-height:1.4}' +
      '.khung-qr-coc{display:none;align-items:center;gap:10px;padding:6px 10px;background:#f0fdf4!important;border:1px solid #86efac;border-left:4px solid #16a34a;border-radius:5px;font-size:11px;color:#064e3b;margin-top:2px}' +
      '.khung-qr-coc.hien{display:flex}' +
      '.khung-qr-coc img{width:84px;height:84px;object-fit:contain;border:1px solid #bbf7d0;border-radius:5px;background:#fff;padding:2px;flex:none}' +
      '.ghi{font-size:10.5px;color:#475569;font-style:italic;line-height:1.3}' +
      '.tong{border-collapse:collapse;width:100%;border:1.5px solid #0a2540;background:#fff}.tong td{border:1px solid #cbd5e1;padding:4px 8px;font-size:11.5px}.tong tr.dong-tong-cuoi td{background:#0a2540!important;color:#fff!important;border-color:#0a2540;padding:6.5px 8px}.tong tr.dong-tong-cuoi b{color:#fde047!important;font-size:14px!important}.tong tr.dong-tong-cuoi td:first-child b{color:#fff!important;font-size:12px!important}' +
      '.ky{display:grid;grid-template-columns:1fr 1fr;margin-top:8px;padding-bottom:18px;text-align:center;page-break-inside:avoid;font-size:11.5px;color:#0a2540}' +
      'body.an-bang-pk .khung-pk{display:none}' +
      '.hop-zalo{position:fixed;inset:0;z-index:199;background:rgba(10,37,64,.55);display:none;align-items:center;justify-content:center;padding:12px;overflow-y:auto}' +
      '.hop-zalo.mo{display:flex}' +
      '.hop-zalo-Hop{background:#fff;width:100%;max-width:740px;max-height:94vh;display:flex;flex-direction:column;border-radius:10px;box-shadow:0 12px 36px rgba(0,0,0,.28);overflow:hidden;border:1px solid #cbd5e1}' +
      '.hop-zalo-dau{background:#0a2540;color:#fff;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:14px;flex:none}' +
      '.hop-zalo-than{padding:12px 16px;font-size:12.5px;color:#1e293b;overflow-y:auto;flex:1}' +
      '.tt-copy{padding:8px 12px;border-radius:6px;background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;font-weight:700;margin-bottom:10px;display:flex;align-items:center;gap:6px}' +
      '.khung-anh-zalo{background:#fffbeb;border:1.5px solid #fcd34d;border-radius:8px;padding:10px 12px;margin-bottom:10px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}' +
      '.khung-anh-trai{flex:1;min-width:250px}' +
      '.nut-anh-to{height:34px;padding:0 14px;border-radius:6px;border:1px solid #d97706;background:#f59e0b;color:#0f172a;font:700 12.5px "Segoe UI",sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 6px rgba(245,158,11,.25)}' +
      '.nut-anh-to:hover{background:#fbbf24}' +
      '.khung-link-bg{background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:10px 12px;margin-bottom:10px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}' +
      '.khung-link-trai{flex:1;min-width:240px}' +
      '.dong-inp-link{display:flex;gap:6px;margin-top:5px;flex-wrap:wrap}' +
      '.dong-inp-link input{flex:1;min-width:180px;height:30px;padding:0 9px;border:1px solid #93c5fd;border-radius:5px;font:600 12px "Segoe UI",sans-serif;color:#0369a1;background:#fff}' +
      '.dong-inp-link button,.hop-zalo-chan button{height:30px;padding:0 11px;border-radius:5px;border:1px solid #cbd5e1;background:#f8fafc;color:#0a2540;font:600 12px "Segoe UI",sans-serif;cursor:pointer;white-space:nowrap}' +
      '.dong-inp-link button.chinh,.hop-zalo-chan button.chinh{background:#0068ff;border-color:#0068ff;color:#fff}' +
      '.hop-zalo-than textarea{width:100%;border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;font:12px/1.45 Consolas,monospace,"Segoe UI";color:#0f172a;resize:vertical;background:#f8fafc}' +
      '.hop-zalo-chan{padding:10px 16px;background:#f1f5f9;border-top:1px solid #e2e8f0;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;flex:none}' +
      '@media screen and (max-width:820px){' +
        'body{padding:56px 6px 18px}.to-bg{padding:10px;border-radius:6px}' +
        '.dau{grid-template-columns:1fr;text-align:center;gap:6px}.dau-trai{justify-content:center}.dau-phai{justify-self:stretch;text-align:center;border-right:1px solid #cbd5e1;border-left:3.5px solid #0052cc}' +
        '.tt{grid-template-columns:1fr 1fr;gap:4px 8px}' +
        'table.bang-chinh,table.bang-chinh tbody{display:block;width:100%;border:0}' +
        'table.bang-chinh colgroup,table.bang-chinh thead{display:none}' +
        'tr.dong-cua{display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;border:1.5px solid #0a2540;border-radius:8px;padding:10px;margin-bottom:10px;background:#fff!important;box-shadow:0 2px 8px rgba(10,37,64,.08)}' +
        'tr.dong-cua td{border:0!important;padding:0!important;background:transparent!important;text-align:left!important;white-space:normal!important}' +
        'tr.dong-cua td.stt{display:none}' +
        'tr.dong-cua td.cot-kh{grid-column:1/2;display:flex;align-items:center;gap:6px}' +
        'tr.dong-cua td.kt-rc{grid-column:2/4;text-align:right!important;font-size:12px}' +
        'tr.dong-cua td.kt-rc .nho-kt{display:inline;margin-left:4px}' +
        'tr.dong-cua td.h{grid-column:1/4;padding:6px 0!important;border-top:1px dashed #cbd5e1!important;border-bottom:1px dashed #cbd5e1!important}' +
        'tr.dong-cua td.h svg{max-width:250px;max-height:155px}' +
        'tr.dong-cua td.cot-mota{grid-column:1/4}.luoi-ts{grid-template-columns:1fr}' +
        'tr.dong-cua td.o-sl::before{content:"SL: ";font-weight:400;color:#475569}tr.dong-cua td.o-sl{grid-column:1/2;font-size:12px}' +
        'tr.dong-cua td.o-dt::before{content:"DT: ";color:#475569}tr.dong-cua td.o-dt::after{content:" m²"}tr.dong-cua td.o-dt{grid-column:2/3;font-size:12px}' +
        'tr.dong-cua td.o-dg{display:none}' +
        'tr.dong-cua td:last-child{grid-column:3/4;text-align:right!important;font-size:14px}' +
        'tr.dong-cua td:last-child::before{content:"Thành tiền: ";font-size:11px;color:#475569}' +
        '.khung-tong{grid-template-columns:1fr}' +
      '}' +
      '@media print{.in,.hop-zalo,.xoa-dong-phu{display:none!important}html,body{width:100%;margin:0!important;padding:0!important;background:#fff!important}.to-bg{width:100%!important;max-width:none!important;margin:0!important;padding:6mm 8mm!important;box-shadow:none!important;border:0!important;border-radius:0!important}[contenteditable="true"]:hover,[contenteditable="true"]:focus{outline:none!important;background:transparent!important}}' +
      '</style></head><body class="an-bang-pk">' +
      (la_khach
        ? '<div class="in">' +
            '<b class="tieu-bar">📄 BÁO GIÁ ONLINE — ' + e(bg.cong_ty) + '</b>' +
            '<span style="font-size:11.5px;opacity:.9">📞 Hotline/Zalo: <b>' + e(bg.dien_thoai || '') + '</b>' + (web ? ' · 🌐 <b>' + e(web) + '</b>' : '') + '</span>' +
            '<span class="gian"></span>' +
            '<select id="chon-mau-bg" onchange="doiMauNhomBg(this.value)" title="Xem trước màu nhôm trên bản vẽ cửa">' + opt_mau_nhom + '</select>' +
            (co_bat_ky_anh_wc ? '<button onclick="document.body.classList.toggle(\'dung-anh-wc\')">🖼 Hình: Kỹ thuật CAD / Phần mềm</button>' : '') +
            '<button onclick="document.body.classList.toggle(\'hinh-lon\')">🔍 Cỡ hình: Vừa / Lớn</button>' +
            '<button onclick="document.body.classList.toggle(\'kho-doc\')">📐 Khổ: Ngang / Dọc</button>' +
            '<button onclick="document.body.classList.toggle(\'an-bang-pk\')">🔑 Hiện/Ẩn bảng PK rời</button>' +
            '<button class="nut-chinh" onclick="window.print()">🖨 In Báo giá / Lưu PDF</button>' +
          '</div>'
        : '<div class="in">' +
            '<b class="tieu-bar">📄 BÁO GIÁ CTG (KHỔ NGANG · BẢN VẼ SẮC NÉT)</b>' +
            '<span style="font-size:11px;opacity:.88">💡 Bấm vào chữ, đơn giá, chiết khấu (%) hoặc nhãn <b>Mở ngoài / Mở trong</b> để sửa nhanh!</span>' +
            '<span class="gian"></span>' +
            '<select id="chon-mau-bg" onchange="doiMauNhomBg(this.value)" title="Đổi màu nhôm đồng loạt trên tất cả hình vẽ cửa & bảng mô tả">' + opt_mau_nhom + '</select>' +
            (co_bat_ky_anh_wc ? '<button onclick="document.body.classList.toggle(\'dung-anh-wc\')" title="Đổi giữa bản vẽ kỹ thuật CAD sắc nét và ảnh chụp từ phần mềm WindoorCraft">🖼 Hình: Kỹ thuật CAD / Phần mềm</button>' : '') +
            '<button onclick="document.body.classList.toggle(\'hinh-lon\')" title="Phóng to hoặc thu vừa cột hình vẽ cửa">🔍 Cỡ hình: Vừa / Lớn</button>' +
            '<button onclick="document.body.classList.toggle(\'kho-doc\')" title="Chuyển đổi khung nhìn Ngang (Landscape) hoặc Dọc">📐 Khổ: Ngang / Dọc</button>' +
            '<button onclick="document.body.classList.toggle(\'an-bang-pk\')" title="Hiện hoặc ẩn thêm bảng tổng hợp phụ kiện khoá riêng ở cuối trang">🔑 Hiện/Ẩn bảng PK rời</button>' +
            '<button onclick="themDongPhuBg()" title="Thêm dòng hạng mục phụ trợ (Cửa lưới chống muỗi, Vận chuyển ngoại tỉnh, Nhân công tháo dỡ...)">➕ Thêm hạng mục phụ</button>' +
            '<button onclick="moCauHinhQr()" title="Hiện hoặc cài đặt Mã QR Chuyển khoản Đặt cọc (VietQR) ngay trên tờ Báo giá">💳 QR Đặt cọc</button>' +
            '<button onclick="chonLogo()" title="Đổi logo công ty trên đầu báo giá">🏷 Đổi Logo</button>' +
            '<button class="nut-anh-zalo" onclick="copyAnhZalo(true)" title="Chụp toàn bộ tờ Báo giá kèm Hình vẽ cửa thành Ảnh nét căng vào bộ nhớ tạm — qua Zalo bấm Ctrl+V là gửi ngay hình báo giá!">📸 Copy Ảnh Báo Giá gửi Zalo</button>' +
            '<button class="nut-zalo" onclick="copyZalo()" title="Mở bảng Copy Ảnh Báo giá / Tin nhắn chữ / Link Online gửi qua Zalo">📋 Copy gửi Zalo</button>' +
            '<button class="nut-online" onclick="moHopZalo(true)" title="Tạo đường link Báo giá Online gửi qua Zalo — khách bấm vào xem trực tiếp trên điện thoại/máy tính">🌐 Tạo Link Online</button>' +
            '<button onclick="taiWord()" title="Xuất báo giá ra file Word (.doc) để mở bằng Microsoft Word">📘 Xuất Word (.doc)</button>' +
            '<button onclick="taiHtml()" title="Tải file Báo giá (.html) gửi qua Zalo/Email — khách bấm mở trên điện thoại hay máy tính đều xem nét căng">💾 Tải file (.html)</button>' +
            '<button class="nut-chinh" onclick="window.print()" title="In ra giấy Khổ Ngang hoặc chọn Save as PDF (Lưu dưới dạng PDF) để gửi file PDF qua Zalo cho khách">🖨 In Khổ Ngang / Lưu PDF</button>' +
          '</div>') +
      '<input type="file" id="inp-logo" accept="image/*" style="display:none">' +
      '<div id="hop-zalo-bg" class="hop-zalo" onclick="if(event.target===this)dongHopZalo()">' +
        '<div class="hop-zalo-Hop">' +
          '<div class="hop-zalo-dau"><span>📸 Gửi Ảnh Báo Giá &amp; Tin Nhắn / Link Online Qua Zalo</span><button onclick="dongHopZalo()" style="background:none;border:0;color:#fff;font-size:18px;cursor:pointer">✕</button></div>' +
          '<div class="hop-zalo-than">' +
            '<div id="tt-copy-zalo" class="tt-copy">✅ Đã tự động copy vào bộ nhớ tạm! Anh qua Zalo bấm Ctrl+V (Dán) là gửi được ngay.</div>' +
            '<div class="khung-anh-zalo">' +
              '<div class="khung-anh-trai">' +
                '<div style="font-weight:800;color:#92400e;margin-bottom:4px">📸 CÁCH 1 (ĐẸP &amp; TIỆN NHẤT): Dán thẳng Hình Ảnh tờ Báo giá vào Zalo</div>' +
                '<div class="nho" style="color:#78350f;margin-bottom:7px">Khách nhìn thấy ngay bảng báo giá kèm <b>hình vẽ kỹ thuật từng bộ cửa</b> ngay trong khung chat Zalo mà không cần bấm mở link:</div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                  '<button class="nut-anh-to" onclick="copyAnhZalo(false)">📸 Copy Ảnh Báo Giá (Qua Zalo bấm Ctrl+V)</button>' +
                  '<button onclick="taiAnhBg()" style="height:34px;padding:0 11px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;font:600 12px \'Segoe UI\',sans-serif;cursor:pointer">🖼 Tải ảnh (.PNG)</button>' +
                '</div>' +
              '</div>' +
              '<img id="preview-anh-bg" alt="Ảnh báo giá" onclick="copyAnhZalo(false)" title="Bấm để Copy ảnh này dán vào Zalo" style="width:135px;max-height:95px;object-fit:contain;border:1px solid #f59e0b;border-radius:6px;background:#fff;cursor:pointer;display:none">' +
            '</div>' +
            '<div class="khung-link-bg">' +
              '<div class="khung-link-trai">' +
                '<div><b>🌐 Link Báo giá Online</b> <span id="tt-link-online" class="nho">(tương thích cả Điện thoại &amp; Máy tính, có đổi màu nhôm trực tiếp)</span>:</div>' +
                '<div class="dong-inp-link">' +
                  '<input id="inp-link-online" type="text" readonly placeholder="Bấm Tạo Link Online nếu muốn gửi kèm link web..." onclick="this.select()">' +
                  '<button class="chinh" onclick="copyRiengLink()">🔗 Copy riêng Link</button>' +
                  '<button onclick="moThuLink()">↗ Mở xem thử</button>' +
                  '<button onclick="taoLinkOnline(true)" title="Tạo hoặc cập nhật lại link theo nội dung vừa sửa">🔄 Tạo Link</button>' +
                '</div>' +
                '<div id="link-phu-online" class="nho" style="margin-top:4px;display:none"></div>' +
              '</div>' +
              '<img id="qr-link-online" alt="QR" style="width:74px;height:74px;border:1px solid #bae6fd;border-radius:6px;background:#fff;display:none">' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;gap:8px;flex-wrap:wrap">' +
              '<b>📝 CÁCH 2: Nội dung tin nhắn chữ gửi Zalo:</b>' +
              '<label style="font-size:11.5px;color:#0369a1;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px"><input type="checkbox" id="chk-kem-link" checked onchange="capNhatTextZalo()"> Đính kèm Link Online ở cuối tin nhắn</label>' +
            '</div>' +
            '<textarea id="ta-noi-dung-zalo" rows="8" onclick="this.select()"></textarea>' +
          '</div>' +
          '<div class="hop-zalo-chan">' +
            '<button class="nut-anh-to" onclick="copyAnhZalo(false)" style="height:30px;font-size:12px">📸 Copy Ảnh Báo Giá</button>' +
            '<button class="chinh" onclick="copyToanBoZalo()">📋 Copy Tin nhắn chữ (Ctrl+C)</button>' +
            '<button onclick="taiHtml()">💾 Tải file .HTML</button>' +
            '<button onclick="dongHopZalo()">Đóng</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="hop-qr-bg" class="hop-zalo" onclick="if(event.target===this)this.classList.remove(\'mo\')">' +
        '<div class="hop-zalo-Hop" style="max-width:460px">' +
          '<div class="hop-zalo-dau"><span>💳 Cài đặt Mã QR Chuyển khoản Đặt cọc (VietQR)</span><button onclick="document.getElementById(\'hop-qr-bg\').classList.remove(\'mo\')" style="background:none;border:0;color:#fff;font-size:18px;cursor:pointer">✕</button></div>' +
          '<div class="hop-zalo-than">' +
            '<div class="nho" style="margin-bottom:8px">Mã QR VietQR sẽ in trực tiếp trên tờ Báo giá kèm đúng <b>số tiền tạm ứng</b> và <b>nội dung chuyển khoản</b> để khách quét 1 chạm trên app ngân hàng:</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">' +
              '<label style="display:flex;flex-direction:column;gap:3px;font-weight:600">Ngân hàng:<select id="qr-ngan-hang" style="height:30px;border:1px solid #cbd5e1;border-radius:5px;padding:0 6px"><option value="MB">MB Bank (Quân Đội)</option><option value="VCB">Vietcombank</option><option value="TCB">Techcombank</option><option value="CTG">VietinBank</option><option value="BIDV">BIDV</option><option value="ACB">ACB</option><option value="VPB">VPBank</option><option value="TPB">TPBank</option><option value="STB">Sacombank</option><option value="VBA">Agribank</option></select></label>' +
              '<label style="display:flex;flex-direction:column;gap:3px;font-weight:600">Tỷ lệ đặt cọc (%):<select id="qr-ty-le" style="height:30px;border:1px solid #cbd5e1;border-radius:5px;padding:0 6px"><option value="30">30% giá trị đơn</option><option value="40" selected>40% giá trị đơn</option><option value="50">50% giá trị đơn</option><option value="100">100% (Thanh toán đủ)</option></select></label>' +
            '</div>' +
            '<label style="display:flex;flex-direction:column;gap:3px;font-weight:600;margin-bottom:8px">Số tài khoản nhận cọc:<input id="qr-stk" type="text" placeholder="VD: 0944886989 hoặc 1903..." style="height:30px;border:1px solid #cbd5e1;border-radius:5px;padding:0 8px;font-weight:700"></label>' +
            '<label style="display:flex;flex-direction:column;gap:3px;font-weight:600;margin-bottom:4px">Tên chủ tài khoản:<input id="qr-chu-tk" type="text" placeholder="VD: CONG TY CTG WINDOWS / NGUYEN VAN A" style="height:30px;border:1px solid #cbd5e1;border-radius:5px;padding:0 8px"></label>' +
          '</div>' +
          '<div class="hop-zalo-chan">' +
            '<button onclick="tatQrCoc()">Ẩn QR trên báo giá</button>' +
            '<button class="chinh" onclick="luuCauHinhQr()">✅ Hiện Mã QR Đặt cọc</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="to-bg">' +
        '<div class="dau">' +
          '<div class="dau-trai">' +
            '<div class="logo-box' + (kt.logo ? ' logo-rieng' : '') + '" id="hop-logo-bg"' + (la_khach ? '' : ' onclick="chonLogo()" title="Bấm để đổi Logo"') + '><img id="img-logo-bg" src="' + logo_src + '" alt="CTG"></div>' +
            '<div>' +
              '<b class="ten-cty" id="ten-cty-bg"' + ce + '>' + e(bg.cong_ty) + '</b>' +
              '<div class="phu-de-cty" id="slogan-cty-bg"' + ce + '>' + e((kt.phu_de && kt.phu_de !== 'CỬA NHÔM KÍNH · VÁCH MẶT DỰNG CAO CẤP') ? kt.phu_de : 'KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN') + '</div>' +
              '<div class="nho"' + ce + '>Đ/c: ' + e(bg.dia_chi) + ' · ĐT: <b id="dt-cty-bg">' + e(bg.dien_thoai) + '</b>' + (web ? ' · Web: <b id="web-cty-bg">' + e(web) + '</b>' : '') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="dau-giua">' +
            '<h1' + ce + '>BÁO GIÁ CỬA NHÔM KÍNH</h1>' +
            '<div class="loi-chao"' + ce + '>Hồ sơ Thiết kế · Sản xuất · Thi công lắp đặt hoàn thiện</div>' +
          '</div>' +
          '<div class="dau-phai">' +
            '<div>Số BG: <b id="so-bg-txt"' + ce + '>' + e(ma_bg) + '</b></div>' +
            '<div>Ngày lập: <b id="ngay-bg-txt"' + ce + '>' + e(ngay) + '</b></div>' +
            '<div' + ce + '>Hiệu lực: <b>15 ngày</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="tt">' +
          '<div><span>Khách hàng:</span> <b id="khach-bg"' + ce + '>' + e(tt.khach || '……………………………') + '</b></div>' +
          '<div><span>Công trình:</span> <b id="ctr-bg"' + ce + '>' + e(tt.cong_trinh || '……………………………') + '</b></div>' +
          '<div><span>Tổng số lượng:</span> <b id="tong-sl-bg">' + tong_so_bo + '</b> <b>bộ cửa</b></div>' +
          '<div><span>Tổng diện tích:</span> <b id="tong-dt-bg">' + so2(b.dien_tich) + ' m²</b></div>' +
        '</div>' +
        '<table class="bang-chinh">' +
          '<colgroup><col style="width:3.5%"><col style="width:6.8%"><col style="width:19.5%"><col style="width:34.2%"><col style="width:8.5%"><col style="width:4.2%"><col style="width:5.3%"><col style="width:8.5%"><col style="width:9.5%"></colgroup>' +
          '<thead><tr><th>STT</th><th>Ký hiệu</th><th>Hình vẽ thiết kế<br><span style="font-weight:400;font-size:9.5px;opacity:.9">(Nhìn từ ngoài · Nét đứt=Mở ngoài)</span></th><th>Mô tả quy cách · Chiều mở · Hệ nhôm · Kính · Phụ kiện khoá</th><th>Rộng × Cao<br>(mm)</th><th>SL</th><th>m²</th><th>Đơn giá/m²</th><th>Thành tiền (đ)</th></tr></thead>' +
          '<tbody id="tbody-cua">' + hang + '</tbody>' +
        '</table>' +
        '<div class="khung-tong">' +
          '<div class="chan-trai">' +
            '<div class="bang-chu-box">' +
              '<div><b>Số tiền viết bằng chữ:</b> <i id="bg-bang-chu"' + ce + '>' + e(M.docSoTien(tong_cuoi)) + '</i></div>' +
              '<div class="nho" style="margin-top:2px;color:#1e3a5f"' + ce + '>* Đơn giá đã bao gồm thanh nhôm định hình, kính, bộ phụ kiện khoá đồng bộ, gioăng EPDM, keo Silicone trung tính và lắp đặt hoàn thiện.</div>' +
            '</div>' +
            '<div class="cam-ket"' + ce + '><b>🛡 CAM KẾT BẢO HÀNH &amp; TIẾN ĐỘ THANH TOÁN:</b><br>• <b>Bảo hành:</b> Thanh nhôm chính hãng bảo hành màu sơn 05–10 năm · Phụ kiện đồng bộ bảo hành đổi mới 24–36 tháng.<br>• <b>Thanh toán:</b> Đợt 1 tạm ứng 40% khi xác nhận đặt hàng — Đợt 2 thanh toán 40% khi tập kết cửa tới công trình — Đợt 3 thanh toán 20% khi nghiệm thu bàn giao.</div>' +
            '<div id="khung-qr-coc" class="khung-qr-coc"><img id="img-vietqr-bg" alt="VietQR Đặt cọc"><div><b style="color:#065f46;font-size:11.5px">💳 QUÉT MÃ QR CHUYỂN KHOẢN TẠM ỨNG / ĐẶT CỌC (<span id="qr-pt-txt">40</span>%): <span id="qr-tien-coc-txt" style="color:#dc2626">0 đ</span></b><div id="qr-tk-txt" style="margin-top:2px;font-weight:600;color:#0f172a">Ngân hàng: — · STK: —</div><div class="nho" id="qr-nd-txt">Nội dung CK: Đặt cọc cửa nhôm CTG</div></div></div>' +
            (b.thieu.length ? '<div class="ghi" style="color:#8a2219">Chưa có giá: ' + e(b.thieu.join(', ')) + '</div>' : '') +
            '<div class="ghi"' + ce + '>' + e(bg.ghi_chu) + '</div>' +
          '</div>' +
          '<table class="tong">' +
            '<tr><td class="r">Cộng thành tiền:</td><td class="r" style="width:125px"><b id="bg-cong"' + ce + '>' + M.tien(b.tong) + '</b></td></tr>' +
            '<tr><td class="r"' + ce + '>Chiết khấu (gõ số hoặc %):</td><td class="r" id="bg-ck"' + ce + '>0</td></tr>' +
            (b.vat_pt > 0
              ? '<tr data-vat="' + b.vat_pt + '"><td class="r">VAT ' + b.vat_pt + '%:</td><td class="r" id="bg-vat"' + ce + '>' + M.tien(b.vat) + '</b></td></tr><tr class="dong-tong-cuoi"><td class="r"><b>TỔNG THANH TOÁN:</b></td><td class="r"><b id="bg-tong-cuoi"' + ce + '>' + M.tien(b.tong_vat) + '</b></td></tr>'
              : '<tr class="dong-tong-cuoi"><td class="r"><b>Tổng (chưa gồm VAT):</b></td><td class="r"><b id="bg-tong-cuoi"' + ce + '>' + M.tien(b.tong) + '</b></td></tr>') +
          '</table>' +
        '</div>' +
        (hang_pk ? '<div class="khung-pk"><h2>Bảng kê Phụ kiện Khoá · Bản lề · Vật tư đồng bộ đi kèm</h2><table class="bang-pk"><thead><tr><th style="width:34px">STT</th><th style="width:76px">Mã PK</th><th>Tên phụ kiện / Khoá / Bản lề</th><th style="width:50px">ĐVT</th><th style="width:62px">Tổng SL</th><th>Dùng cho cửa</th><th style="width:95px">Đơn giá tham khảo</th><th style="width:105px">Thành tiền (đ)</th></tr></thead><tbody>' + hang_pk + '</tbody></table><div class="nho" style="margin-top:4px"' + ce + '>* Phụ kiện khoá, bản lề đã được tính trọn gói trong đơn giá cửa ở bảng chính (bảng kê này giúp Quý khách kiểm tra chủng loại &amp; số lượng thực tế lắp trên công trình).</div></div>' : '') +
        '<div class="ky"><div><b>KHÁCH HÀNG / CHỦ ĐẦU TƯ</b><div class="nho">(Ký xác nhận đặt hàng, ghi rõ họ tên)</div></div><div><b>ĐẠI DIỆN ' + e(bg.cong_ty) + '</b><div class="nho">(Ký, đóng dấu &amp; ghi rõ họ tên)</div></div></div>' +
      '</div>' +
      '<script>' +
      'var MAY_CHU_BG=' + JSON.stringify(may_chu_bg) + ';' +
      'var DS_MAU_NHOM=' + JSON.stringify(ds_mau_nhom) + ';' +
      'var OPT_MAU_HTML=' + JSON.stringify(opt_mau_nhom) + ';' +
      'var LINK_ONLINE_HT="";' +
      'function docSo(s){return Number(String(s||"").replace(/[^0-9-]/g,""))||0;}' +
      'function ghiTien(n){n=Math.round(Number(n)||0);return (n<0?"-":"")+String(Math.abs(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,".");}' +
      'function docBangChu(so){var n=Math.round(Math.abs(Number(so)||0));if(!n)return "Không đồng";var c=["không","một","hai","ba","bốn","năm","sáu","bảy","tám","chín"],dv=["","nghìn","triệu","tỷ"];function d3(b,dd){var tr=Math.floor(b/100),ch=Math.floor((b%100)/10),d=b%10,s="";if(dd||tr>0){s+=c[tr]+" trăm ";if(ch===0&&d>0)s+="lẻ ";}if(ch>1){s+=c[ch]+" mươi ";if(d===1)s+="mốt ";else if(d===5)s+="lăm ";else if(d>0)s+=c[d]+" ";}else if(ch===1){s+="mười ";if(d===5)s+="lăm ";else if(d>0)s+=c[d]+" ";}else if(d>0)s+=c[d]+" ";return s.trim();}var nh=[],i,kq=[];while(n>0){nh.push(n%1000);n=Math.floor(n/1000);}for(i=nh.length-1;i>=0;i--)if(nh[i]>0)kq.push(d3(nh[i],i<nh.length-1)+(dv[i]?" "+dv[i]:""));var o=kq.join(" ").replace(/\\s+/g," ").trim();return o.charAt(0).toUpperCase()+o.slice(1)+" đồng chẵn.";}' +
      'function doiMauNhomBg(ma){' +
        'var m=null;for(var i=0;i<DS_MAU_NHOM.length;i++)if(DS_MAU_NHOM[i].ma===ma)m=DS_MAU_NHOM[i];if(!m)return;' +
        'var ks=document.querySelectorAll(".svg-khung");for(var a=0;a<ks.length;a++){ks[a].setAttribute("fill",m.khung);ks[a].setAttribute("stroke",m.net);}' +
        'var ds=document.querySelectorAll(".svg-do");for(var b=0;b<ds.length;b++){ds[b].setAttribute("fill",m.do_);ds[b].setAttribute("stroke",m.net);}' +
        'var cs=document.querySelectorAll(".svg-canh");for(var c=0;c<cs.length;c++){cs[c].setAttribute("fill",m.canh);cs[c].setAttribute("stroke",m.net);}' +
        'var gis=document.querySelectorAll(".svg-kinh");for(var d=0;d<gis.length;d++)gis[d].setAttribute("fill",m.kinh);' +
        'var ms=document.querySelectorAll("[data-sync=\\"mau\\"]");for(var k=0;k<ms.length;k++)ms[k].textContent=m.ten;' +
        'try{var cd0=JSON.parse(localStorage.getItem("mnwd.caidat")||"{}");cd0.khung_ten=cd0.khung_ten||{};cd0.khung_ten.mau_nhom=m.ten;localStorage.setItem("mnwd.caidat",JSON.stringify(cd0));}catch(e){}' +
      '}' +
      'function chepVaoClipboard(txt){' +
        'var ok=false;' +
        'try{' +
          'var ta=document.createElement("textarea");' +
          'ta.value=txt;' +
          'ta.setAttribute("readonly","");' +
          'ta.style.cssText="position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;pointer-events:none;z-index:9999";' +
          'document.body.appendChild(ta);' +
          'ta.focus();ta.select();ta.setSelectionRange(0,txt.length);' +
          'ok=document.execCommand("copy");' +
          'document.body.removeChild(ta);' +
        '}catch(e){ok=false;}' +
        'if(navigator.clipboard&&navigator.clipboard.writeText){' +
          'try{navigator.clipboard.writeText(txt).catch(function(){});ok=true;}catch(e){}' +
        '}' +
        'return ok;' +
      '}' +
      'function doiChieuMoDong(el){' +
        'var tr=el&&el.closest?el.closest("tr.dong-cua"):null;if(!tr)return;' +
        'var txt=tr.querySelector(".txt-chieu-mo");' +
        'var lines=tr.querySelectorAll("svg line[stroke=\\"#b83227\\"],svg line[stroke=\\"#0f4c81\\"]");' +
        'if(el.classList.contains("ngoai")){' +
          'el.classList.remove("ngoai");el.classList.add("trong");el.textContent="↙ Mở quay vào trong";' +
          'if(txt)txt.textContent="Mở quay vào trong (nhìn từ ngoài — nét liền)";' +
          'for(var i=0;i<lines.length;i++){lines[i].removeAttribute("stroke-dasharray");lines[i].setAttribute("stroke","#0f4c81");}' +
        '}else if(el.classList.contains("trong")){' +
          'el.classList.remove("trong");el.classList.add("ngoai");el.textContent="↗ Mở quay ra ngoài";' +
          'if(txt)txt.textContent="Mở quay ra ngoài (nhìn từ ngoài — nét đứt)";' +
          'for(var j=0;j<lines.length;j++){lines[j].setAttribute("stroke-dasharray","4 3");lines[j].setAttribute("stroke","#b83227");}' +
        '}' +
      '}' +
      'function themDongPhuBg(){' +
        'var tb=document.getElementById("tbody-cua");if(!tb)return;' +
        'var stt=tb.querySelectorAll("tr.dong-cua").length+1;' +
        'var tr=document.createElement("tr");tr.className="dong-cua dong-phu";tr.setAttribute("data-dt1","0");' +
        'tr.innerHTML=\'<td class="c stt-o"><b>\'+stt+\'</b></td>\'+' +
          '\'<td class="c kh-o"><span class="badge-kh" contenteditable="true">PHỤ</span><div class="tag-loai" contenteditable="true">Hạng mục phụ</div><div class="xoa-dong-phu" onclick="xoaDongPhuBg(this)" style="margin-top:4px;font-size:10px;color:#dc2626;cursor:pointer;font-weight:700">[✕ Xoá]</div></td>\'+' +
          '\'<td class="c hinh"><div class="nho" contenteditable="true" style="color:#0f4c81;font-weight:700;padding:12px 4px">➕ Cửa lưới chống muỗi / Vận chuyển / Lắp đặt</div></td>\'+' +
          '\'<td class="mota"><div class="ten-mota" contenteditable="true">Cửa lưới chống muỗi xếp / Chi phí vận chuyển &amp; lắp đặt</div><div class="ts-grid"><div>• <b>Chi tiết:</b> <span class="txt-chieu-mo" contenteditable="true">Trọn gói theo thực tế công trình</span></div></div><div class="pk-dong" contenteditable="true">🔧 Vật tư &amp; nhân công đồng bộ CTG</div></td>\'+' +
          '\'<td class="c kt-rc"><b contenteditable="true">Trọn gói</b><div class="nho" contenteditable="true">ĐVT: Bộ / Chuyến</div></td>\'+' +
          '\'<td class="c"><b data-sl="1" contenteditable="true">1</b></td>\'+' +
          '\'<td class="r" data-dt="1" contenteditable="true">1,00</td>\'+' +
          '\'<td class="r" data-dg="1" contenteditable="true">500.000</td>\'+' +
          '\'<td class="r"><b class="tt-tien" data-tt="1" contenteditable="true">500.000</b></td>\';' +
        'tb.appendChild(tr);tinhLai(tr.querySelector("[data-dg]"));' +
      '}' +
      'function xoaDongPhuBg(el){' +
        'var tr=el&&el.closest?el.closest("tr.dong-cua"):null;if(tr&&tr.parentNode)tr.parentNode.removeChild(tr);' +
        'var ds=document.querySelectorAll("tr.dong-cua .stt-o b");for(var i=0;i<ds.length;i++)ds[i].textContent=String(i+1);' +
        'tinhLai(null);' +
      '}' +
      'function tinhLai(el){' +
        'var tr=el&&el.closest?el.closest("tr.dong-cua"):null;' +
        'if(tr&&el&&!el.hasAttribute("data-tt")){' +
          'var sl=Math.max(1,docSo(tr.querySelector("[data-sl]").textContent));' +
          'var dt1=parseFloat(tr.getAttribute("data-dt1"))||0;' +
          'var dt=dt1>0?(Math.round(dt1*sl*100)/100):(parseFloat(String(tr.querySelector("[data-dt]").textContent).replace(",","."))||sl);' +
          'if(dt1>0)tr.querySelector("[data-dt]").textContent=String(dt).replace(".",",");' +
          'var dg=docSo(tr.querySelector("[data-dg]").textContent);' +
          'tr.querySelector("[data-tt]").textContent=ghiTien(Math.round((dt1>0?dt:sl)*dg));' +
        '}' +
        'var dsTr=document.querySelectorAll("tr.dong-cua"),tong=0,tongSl=0,tongDt=0;' +
        'for(var i=0;i<dsTr.length;i++){' +
          'var laPhu=dsTr[i].classList&&dsTr[i].classList.contains("dong-phu");' +
          'if(!laPhu){' +
            'tongSl+=Math.max(1,docSo(dsTr[i].querySelector("[data-sl]").textContent));' +
            'tongDt+=parseFloat(String(dsTr[i].querySelector("[data-dt]").textContent).replace(",","."))||0;' +
          '}' +
          'tong+=docSo(dsTr[i].querySelector("[data-tt]").textContent);' +
        '}' +
        'var eSl=document.getElementById("tong-sl-bg"),eDt=document.getElementById("tong-dt-bg"),eCong=document.getElementById("bg-cong"),eCk=document.getElementById("bg-ck"),eVat=document.getElementById("bg-vat"),eCuoi=document.getElementById("bg-tong-cuoi"),eChu=document.getElementById("bg-bang-chu");' +
        'if(eSl)eSl.textContent=tongSl;' +
        'if(eDt)eDt.textContent=String(Math.round(tongDt*100)/100).replace(".",",")+" m²";' +
        'if(eCong)eCong.textContent=ghiTien(tong);' +
        'var ckTxt=eCk?String(eCk.textContent||"").trim():"0";' +
        'var mPt=ckTxt.match(/^(\\d+(?:[.,]\\d+)?)\\s*%$/);' +
        'var ck=mPt?Math.round(tong*(parseFloat(mPt[1].replace(",","."))||0)/100):docSo(ckTxt);' +
        'var sauCk=Math.max(0,tong-ck);' +
        'var vatRow=document.querySelector("tr[data-vat]");' +
        'var vatPt=vatRow?Number(vatRow.getAttribute("data-vat"))||0:0;' +
        'var vat=Math.round(sauCk*vatPt/100);' +
        'if(eVat)eVat.textContent=ghiTien(vat);' +
        'var cuoi=sauCk+vat;' +
        'if(eCuoi)eCuoi.textContent=ghiTien(cuoi);' +
        'if(eChu)eChu.textContent=docBangChu(cuoi);' +
        'capNhatQrCoc();' +
      '}' +
      'function docCauHinhQr(){try{return JSON.parse(localStorage.getItem("mnwd_vietqr_ctg")||"{}");}catch(e){return {};}}' +
      'function capNhatQrCoc(){' +
        'var q=docCauHinhQr();' +
        'var box=document.getElementById("khung-qr-coc");if(!box)return;' +
        'if(!q||!q.stk||q.an){box.classList.remove("hien");return;}' +
        'var cuoi=docSo((document.getElementById("bg-tong-cuoi")||{}).textContent);' +
        'var pt=Number(q.ty_le)||40;' +
        'var tienCoc=Math.round((cuoi*pt)/100);' +
        'var kh=String((document.getElementById("khach-bg")||{}).textContent||"").replace(/^[…\\.\\s]+|[…\\.\\s]+$/g,"")||"Khach";' +
        'var nd="Dat coc cua nhom CTG "+kh;' +
        'var nh=q.ngan_hang||"MB";' +
        'var url="https://img.vietqr.io/image/"+encodeURIComponent(nh)+"-"+encodeURIComponent(q.stk)+"-compact2.png?amount="+tienCoc+"&addInfo="+encodeURIComponent(nd)+(q.chu_tk?"&accountName="+encodeURIComponent(q.chu_tk):"");' +
        'var im=document.getElementById("img-vietqr-bg");if(im)im.src=url;' +
        'var ePt=document.getElementById("qr-pt-txt");if(ePt)ePt.textContent=pt;' +
        'var eTc=document.getElementById("qr-tien-coc-txt");if(eTc)eTc.textContent=ghiTien(tienCoc)+" đ";' +
        'var eTk=document.getElementById("qr-tk-txt");if(eTk)eTk.textContent="Ngân hàng: "+nh+" · STK: "+q.stk+(q.chu_tk?" ("+q.chu_tk+")":"");' +
        'var eNd=document.getElementById("qr-nd-txt");if(eNd)eNd.textContent="Nội dung CK: "+nd;' +
        'box.classList.add("hien");' +
      '}' +
      'function moCauHinhQr(){' +
        'var q=docCauHinhQr();' +
        'var nh=document.getElementById("qr-ngan-hang"),tl=document.getElementById("qr-ty-le"),stk=document.getElementById("qr-stk"),ctk=document.getElementById("qr-chu-tk");' +
        'if(nh&&q.ngan_hang)nh.value=q.ngan_hang;' +
        'if(tl&&q.ty_le)tl.value=String(q.ty_le);' +
        'if(stk)stk.value=q.stk||"0944886989";' +
        'if(ctk)ctk.value=q.chu_tk||"CTG WINDOWS AND DOOR";' +
        'var hop=document.getElementById("hop-qr-bg");if(hop)hop.classList.add("mo");' +
      '}' +
      'function luuCauHinhQr(){' +
        'var nh=(document.getElementById("qr-ngan-hang")||{}).value||"MB";' +
        'var tl=Number((document.getElementById("qr-ty-le")||{}).value)||40;' +
        'var stk=String((document.getElementById("qr-stk")||{}).value||"").trim();' +
        'var ctk=String((document.getElementById("qr-chu-tk")||{}).value||"").trim();' +
        'try{localStorage.setItem("mnwd_vietqr_ctg",JSON.stringify({ngan_hang:nh,ty_le:tl,stk:stk,chu_tk:ctk,an:false}));}catch(e){}' +
        'var hop=document.getElementById("hop-qr-bg");if(hop)hop.classList.remove("mo");' +
        'capNhatQrCoc();' +
      '}' +
      'function tatQrCoc(){' +
        'var q=docCauHinhQr();q.an=true;' +
        'try{localStorage.setItem("mnwd_vietqr_ctg",JSON.stringify(q));}catch(e){}' +
        'var hop=document.getElementById("hop-qr-bg");if(hop)hop.classList.remove("mo");' +
        'capNhatQrCoc();' +
      '}' +
      'try{capNhatQrCoc();}catch(e){}' +
      'document.addEventListener("input",function(ev){var t=ev.target;if(t&&(t.hasAttribute("data-sl")||t.hasAttribute("data-dg")||t.hasAttribute("data-tt")||t.id==="bg-ck"))tinhLai(t);if(t&&t.getAttribute&&t.getAttribute("data-sync")==="mau"){var v=t.textContent;var ms=document.querySelectorAll("[data-sync=\\"mau\\"]");for(var i=0;i<ms.length;i++)if(ms[i]!==t)ms[i].textContent=v;}if(t&&(t.id==="khach-bg"||t.id==="ctr-bg")){try{var cd1=JSON.parse(localStorage.getItem("mnwd.caidat")||"{}");var v1=String(t.textContent||"").replace(/^[…\\.\\s]+|[…\\.\\s]+$/g,"");if(t.id==="khach-bg")cd1.bao_gia_khach=v1;if(t.id==="ctr-bg")cd1.bao_gia_cong_trinh=v1;localStorage.setItem("mnwd.caidat",JSON.stringify(cd1));}catch(e){}}});' +
      'function chonLogo(){var inp=document.getElementById("inp-logo");if(inp)inp.click();}' +
      'try{var lgLuu=localStorage.getItem("mnwd_logo_ctg");if(lgLuu&&/^data:image\\//.test(lgLuu)){var imL=document.getElementById("img-logo-bg"),hpL=document.getElementById("hop-logo-bg");if(imL)imL.src=lgLuu;if(hpL)hpL.classList.add("logo-rieng");}}catch(e){}' +
      'var inpL=document.getElementById("inp-logo");if(inpL)inpL.addEventListener("change",function(ev){var f=ev.target.files&&ev.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var imL=document.getElementById("img-logo-bg"),hpL=document.getElementById("hop-logo-bg");if(imL)imL.src=r.result;if(hpL)hpL.classList.add("logo-rieng");try{localStorage.setItem("mnwd_logo_ctg",r.result);}catch(e){}};r.readAsDataURL(f);});' +
      'function tenTepGoc(){var kh=(document.getElementById("khach-bg")||{}).textContent||"";var ct=(document.getElementById("ctr-bg")||{}).textContent||"";var s=(ct+"-"+kh).replace(/[…\\.]+/g,"").trim()||"CTG";return "Bao-gia-cua-"+s.replace(/[^\\w\\u00C0-\\u1EF9 -]+/g,"").trim().replace(/\\s+/g,"-");}' +
      'function taoHtmlKhach(gonNhe){' +
        'var clone=document.querySelector(".to-bg").cloneNode(true);' +
        'var xps=clone.querySelectorAll(".xoa-dong-phu");for(var p=0;p<xps.length;p++)if(xps[p].parentNode)xps[p].parentNode.removeChild(xps[p]);' +
        'var eds=clone.querySelectorAll("[contenteditable]");for(var i=0;i<eds.length;i++)eds[i].removeAttribute("contenteditable");' +
        'var bms=clone.querySelectorAll("[onclick]");for(var j=0;j<bms.length;j++)bms[j].removeAttribute("onclick");' +
        'var dungWc=document.body.classList.contains("dung-anh-wc");' +
        'if(gonNhe&&!dungWc){var wcs=clone.querySelectorAll(".wrap-anh-wc");for(var w=0;w<wcs.length;w++)if(wcs[w].parentNode)wcs[w].parentNode.removeChild(wcs[w]);var khs=clone.querySelectorAll(".co-anh-wc");for(var u=0;u<khs.length;u++)khs[u].classList.remove("co-anh-wc");}' +
        'var st=document.querySelector("style").innerHTML;' +
        'var cty=(document.getElementById("ten-cty-bg")||{}).textContent||"CTG WINDOWS & DOOR";' +
        'var dt=(document.getElementById("dt-cty-bg")||{}).textContent||"0944.886.989";' +
        'var kh=(document.getElementById("khach-bg")||{}).textContent||"Quý khách";' +
        'var cuoi=(document.getElementById("bg-tong-cuoi")||{}).textContent||"0";' +
        'var sl=(document.getElementById("tong-sl-bg")||{}).textContent||"";' +
        'var dtich=(document.getElementById("tong-dt-bg")||{}).textContent||"";' +
        'var coWc=clone.querySelectorAll(".co-anh-wc").length>0;' +
        'var ogT="📋 BÁO GIÁ CỬA NHÔM KÍNH — "+cty;' +
        'var ogD="Khách hàng: "+kh+" · Khối lượng: "+sl+" bộ ("+dtich+") · Tổng cộng: "+cuoi+" đ";' +
        'var jsK="<script>var DS_MAU_NHOM="+JSON.stringify(DS_MAU_NHOM)+";"+doiMauNhomBg.toString()+"<\\/script>";' +
        'var bar="<div class=\\"in\\"><b class=\\"tieu-bar\\">📄 BÁO GIÁ ONLINE — "+cty+"</b>"+(dt?"<span style=\\"font-size:11.5px;opacity:.9\\">📞 Hotline/Zalo: <b>"+dt+"</b> · 🌐 <b>Ctgdoors.vn</b></span>":"")+"<span class=\\"gian\\"></span><select onchange=\\"doiMauNhomBg(this.value)\\">"+OPT_MAU_HTML+"</select>"+(coWc?"<button onclick=\\"document.body.classList.toggle(\'dung-anh-wc\')\\">🖼 Hình: Kỹ thuật CAD / Phần mềm</button>":"")+"<button onclick=\\"document.body.classList.toggle(\'hinh-lon\')\\">🔍 Cỡ hình: Vừa / Lớn</button><button onclick=\\"document.body.classList.toggle(\'kho-doc\')\\">📐 Khổ: Ngang / Dọc</button><button onclick=\\"document.body.classList.toggle(\'an-bang-pk\')\\">🔑 Hiện/Ẩn bảng PK rời</button><button class=\\"nut-chinh\\" onclick=\\"window.print()\\">🖨 In Báo giá / Lưu PDF</button></div>";' +
        'return "<!doctype html><html lang=\\"vi\\"><head><meta charset=\\"utf-8\\"><meta name=\\"viewport\\" content=\\"width=device-width,initial-scale=1\\"><meta property=\\"og:type\\" content=\\"website\\"><meta property=\\"og:title\\" content=\\""+ogT.replace(/"/g,"&quot;")+"\\"><meta property=\\"og:description\\" content=\\""+ogD.replace(/"/g,"&quot;")+"\\"><title>"+ogT+"</title><style>"+st+"</style></head><body class=\\"an-bang-pk\\">"+bar+clone.outerHTML+jsK+"</body></html>";' +
      '}' +
      'function taiHtml(){var html=taoHtmlKhach(false);var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));a.download=tenTepGoc()+".html";a.click();}' +
      'function taiWord(){var nd=document.querySelector(".to-bg").outerHTML;var st=document.querySelector("style").innerHTML;var html="<html xmlns:o=\\"urn:schemas-microsoft-com:office:office\\" xmlns:w=\\"urn:schemas-microsoft-com:office:word\\" xmlns=\\"http://www.w3.org/TR/REC-html40\\"><head><meta charset=\\"utf-8\\"><style>"+st+"</style></head><body>"+nd+"</body></html>";var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\\ufeff",html],{type:"application/msword;charset=utf-8"}));a.download=tenTepGoc()+".doc";a.click();}' +
      'function layNoiDungZalo(linkUrl){' +
        'var chk=document.getElementById("chk-kem-link");' +
        'var kemLink=chk?chk.checked:true;' +
        'var cty=(document.getElementById("ten-cty-bg")||{}).textContent||"CTG WINDOWS & DOOR";' +
        'var khRaw=(document.getElementById("khach-bg")||{}).textContent||"";' +
        'var kh=khRaw.replace(/^[…\\.\\s]+|[…\\.\\s]+$/g,"")||"Quý khách";' +
        'var ctRaw=(document.getElementById("ctr-bg")||{}).textContent||"";' +
        'var ct=ctRaw.replace(/^[…\\.\\s]+|[…\\.\\s]+$/g,"");' +
        'var slTong=(document.getElementById("tong-sl-bg")||{}).textContent||"";' +
        'var dtTong=(document.getElementById("tong-dt-bg")||{}).textContent||"";' +
        'var dsTr=document.querySelectorAll("tr.dong-cua"),dong=[];' +
        'for(var i=0;i<dsTr.length;i++){' +
          'var r=dsTr[i];' +
          'var ky=(r.querySelector(".badge-kh")||{}).textContent||"";' +
          'var ten=(r.querySelector(".ten-mota")||{}).textContent||"";' +
          'var cmRaw=(r.querySelector(".txt-chieu-mo")||{}).textContent||"";' +
          'var cm=cmRaw.replace(/\\s*\\(nhìn từ ngoài[^)]*\\)/gi,"").trim();' +
          'var he=(r.querySelector(".txt-he-nhom")||{}).textContent||"";' +
          'var ki=(r.querySelector(".txt-kinh")||{}).textContent||"";' +
          'var ktEl=r.querySelector(".kt-rc b")||r.querySelector(".kt-rc");' +
          'var kt=(ktEl?ktEl.textContent:"").replace(/Phủ bì.*$/i,"").trim();' +
          'var sl=(r.querySelector("[data-sl]")||{}).textContent||"1";' +
          'var dt=(r.querySelector("[data-dt]")||{}).textContent||"";' +
          'var pk=(r.querySelector(".pk-dong")||{}).textContent||"";' +
          'var tt=(r.querySelector("[data-tt]")||{}).textContent||"";' +
          'var ts=[cm,he,ki].filter(Boolean).join(" · ");' +
          'dong.push((i+1)+". ["+ky+"] "+ten+" ("+kt+"mm × "+sl+" bộ = "+dt+"m²)"+(ts?"\\n   • Chiều mở: "+ts:"")+"\\n   "+pk+"\\n   👉 Thành tiền: "+tt+" đ");' +
        '}' +
        'var cuoi=(document.getElementById("bg-tong-cuoi")||{}).textContent||"0";' +
        'var chu=(document.getElementById("bg-bang-chu")||{}).textContent||"";' +
        'var dtCty=(document.getElementById("dt-cty-bg")||{}).textContent||"0944.886.989";' +
        'return "📋 BÁO GIÁ CỬA NHÔM KÍNH — "+cty+' +
          '"\\n👤 Khách hàng: "+kh+(ct?" | Công trình: "+ct:"")+' +
          '(slTong?"\\n📦 Khối lượng: "+slTong+" bộ ("+dtTong+")":"")+' +
          '"\\n--------------------------------\\n"+dong.join("\\n")+' +
          '"\\n--------------------------------\\n💰 TỔNG CỘNG: "+cuoi+" đ\\n(Bằng chữ: "+chu+")"+' +
          '((linkUrl&&kemLink)?"\\n🖼 Xem Bản vẽ cửa & Báo giá chi tiết Online:\\n👉 "+linkUrl:"")+' +
          '"\\n🌐 Website: Ctgdoors.vn"+(dtCty?" · ĐT/Zalo: "+dtCty:"");' +
      '}' +
      'function capNhatTextZalo(){' +
        'var txt=layNoiDungZalo(LINK_ONLINE_HT);' +
        'var ta=document.getElementById("ta-noi-dung-zalo");' +
        'if(ta)ta.value=txt;' +
      '}' +
      'function catDongCanvas(ctx,txt,maxW){' +
        'var tu=String(txt||"").split(/\\s+/),dong=[],d="";' +
        'for(var i=0;i<tu.length;i++){var thu=d?d+" "+tu[i]:tu[i];if(ctx.measureText(thu).width>maxW&&d){dong.push(d);d=tu[i];}else d=thu;}' +
        'if(d)dong.push(d);return dong.length?dong:[""];' +
      '}' +
      'function veBaoGiaCanvas(cb){' +
        'var dsTr=Array.prototype.slice.call(document.querySelectorAll("tr.dong-cua"));' +
        'var taiHinh=dsTr.map(function(tr){return new Promise(function(res){' +
          'var svgEl=tr.querySelector("svg");' +
          'if(!svgEl){res(null);return;}' +
          'svgEl.setAttribute("xmlns","http://www.w3.org/2000/svg");' +
          'var xml=new XMLSerializer().serializeToString(svgEl);' +
          'var img=new Image();' +
          'img.onload=function(){res(img);};img.onerror=function(){res(null);};' +
          'img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml);' +
        '});});' +
        'Promise.all(taiHinh).then(function(imgs){' +
          'var W=1060,pad=24,innerW=W-pad*2;' +
          'var rowH=132,headH=118,thH=32,footH=112;' +
          'var H=headH+thH+dsTr.length*rowH+footH+pad*2;' +
          'var cv=document.createElement("canvas");cv.width=W*2;cv.height=H*2;' +
          'var ctx=cv.getContext("2d");ctx.scale(2,2);' +
          'ctx.fillStyle="#ffffff";ctx.fillRect(0,0,W,H);' +
          'ctx.fillStyle="#0a2540";ctx.fillRect(0,0,W,6);' +
          'var cty=(document.getElementById("ten-cty-bg")||{}).textContent||"CTG WINDOWS & DOOR";' +
          'var slg=(document.getElementById("slogan-cty-bg")||{}).textContent||"KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN";' +
          'var dtCty=(document.getElementById("dt-cty-bg")||{}).textContent||"0944.886.989";' +
          'var soBg=(document.getElementById("so-bg-txt")||{}).textContent||"";' +
          'var ngayBg=(document.getElementById("ngay-bg-txt")||{}).textContent||"";' +
          'var imLg=document.getElementById("img-logo-bg"),xTxt=pad;' +
          'if(imLg&&imLg.complete&&imLg.naturalWidth>0){try{ctx.drawImage(imLg,pad,pad+2,96,51);xTxt=pad+106;}catch(e){}}' +
          'ctx.fillStyle="#0a2540";ctx.font="900 18px \'Segoe UI\',Arial,sans-serif";ctx.fillText(cty,xTxt,pad+20);' +
          'ctx.fillStyle="#0052cc";ctx.font="700 10.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText(slg,xTxt,pad+36);' +
          'ctx.fillStyle="#475569";ctx.font="11px \'Segoe UI\',Arial,sans-serif";ctx.fillText("Hotline/Zalo: "+dtCty+" · Website: Ctgdoors.vn",xTxt,pad+52);' +
          'ctx.textAlign="center";ctx.fillStyle="#0a2540";ctx.font="900 20px \'Segoe UI\',Arial,sans-serif";ctx.fillText("BÁO GIÁ CỬA NHÔM KÍNH",W/2+25,pad+24);' +
          'ctx.fillStyle="#0f4c81";ctx.font="600 11px \'Segoe UI\',Arial,sans-serif";ctx.fillText("Hồ sơ Thiết kế · Sản xuất · Thi công lắp đặt hoàn thiện",W/2+25,pad+43);' +
          'ctx.textAlign="right";ctx.fillStyle="#334155";ctx.font="600 11px \'Segoe UI\',Arial,sans-serif";ctx.fillText("Số BG: "+soBg+" | Ngày: "+ngayBg,W-pad,pad+24);' +
          'ctx.fillText("Hiệu lực báo giá: 15 ngày",W-pad,pad+42);ctx.textAlign="left";' +
          'ctx.strokeStyle="#0a2540";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pad,pad+60);ctx.lineTo(W-pad,pad+60);ctx.stroke();' +
          'var kh=((document.getElementById("khach-bg")||{}).textContent||"").replace(/^[…\\.\\s]+|[…\\.\\s]+$/g,"")||"Quý khách";' +
          'var ct=((document.getElementById("ctr-bg")||{}).textContent||"").replace(/^[…\\.\\s]+|[…\\.\\s]+$/g,"")||"Theo thiết kế";' +
          'var slTong=(document.getElementById("tong-sl-bg")||{}).textContent||"0";' +
          'var dtTong=(document.getElementById("tong-dt-bg")||{}).textContent||"0 m²";' +
          'ctx.fillStyle="#f1f5f9";ctx.fillRect(pad,pad+67,innerW,30);ctx.fillStyle="#0a2540";ctx.fillRect(pad,pad+67,4,30);' +
          'ctx.font="700 12px \'Segoe UI\',Arial,sans-serif";ctx.fillStyle="#0f172a";' +
          'ctx.fillText("👤 Khách hàng: "+kh,pad+12,pad+86);' +
          'ctx.fillText("🏗 Công trình: "+ct,pad+300,pad+86);' +
          'ctx.fillText("📦 Tổng SL: "+slTong+" bộ cửa",pad+620,pad+86);' +
          'ctx.fillText("📐 Tổng DT: "+dtTong,pad+825,pad+86);' +
          'var y=pad+105;' +
          'var cols=[34,66,195,365,92,42,56,86,innerW-34-66-195-365-92-42-56-86];' +
          'var headers=["STT","Ký hiệu","Hình vẽ thiết kế","Mô tả quy cách · Hệ nhôm · Kính · Phụ kiện khoá","KT (mm)","SL","m²","Đơn giá/m²","Thành tiền (đ)"];' +
          'ctx.fillStyle="#0a2540";ctx.fillRect(pad,y,innerW,thH);' +
          'var cx=pad;ctx.fillStyle="#ffffff";ctx.font="700 11px \'Segoe UI\',Arial,sans-serif";ctx.textAlign="center";' +
          'for(var c=0;c<cols.length;c++){ctx.fillText(headers[c],cx+cols[c]/2,y+20);cx+=cols[c];}' +
          'y+=thH;' +
          'for(var i=0;i<dsTr.length;i++){' +
            'var r=dsTr[i];' +
            'ctx.fillStyle=i%2===1?"#f8fafc":"#ffffff";ctx.fillRect(pad,y,innerW,rowH);' +
            'ctx.strokeStyle="#94a3b8";ctx.lineWidth=1;ctx.strokeRect(pad,y,innerW,rowH);' +
            'var rx=pad;' +
            'for(var cl=0;cl<cols.length-1;cl++){rx+=cols[cl];ctx.beginPath();ctx.moveTo(rx,y);ctx.lineTo(rx,y+rowH);ctx.stroke();}' +
            'var ky=(r.querySelector(".badge-kh")||{}).textContent||("C"+(i+1));' +
            'var loai=(r.querySelector(".tag-loai")||{}).textContent||"";' +
            'var ten=(r.querySelector(".ten-mota")||{}).textContent||"";' +
            'var cm=((r.querySelector(".txt-chieu-mo")||{}).textContent||"").replace(/\\s*\\(nhìn từ ngoài[^)]*\\)/gi,"");' +
            'var cmNgan=(r.querySelector(".badge-mo")||{}).textContent||"";' +
            'var he=(r.querySelector(".txt-he-nhom")||{}).textContent||"";' +
            'var ki=(r.querySelector(".txt-kinh")||{}).textContent||"";' +
            'var mau=(r.querySelector("[data-sync=\\"mau\\"]")||{}).textContent||"";' +
            'var pk=(r.querySelector(".pk-dong")||{}).textContent||"";' +
            'var ktEl=r.querySelector(".kt-rc b")||r.querySelector(".kt-rc");' +
            'var kt=(ktEl?ktEl.textContent:"").replace(/Phủ bì.*$/i,"").trim();' +
            'var sl=(r.querySelector("[data-sl]")||{}).textContent||"1";' +
            'var dt=(r.querySelector("[data-dt]")||{}).textContent||"";' +
            'var dg=(r.querySelector("[data-dg]")||{}).textContent||"";' +
            'var tt=(r.querySelector("[data-tt]")||{}).textContent||"";' +
            'var x0=pad;' +
            'ctx.textAlign="center";ctx.fillStyle="#334155";ctx.font="700 12px \'Segoe UI\',Arial,sans-serif";ctx.fillText(String(i+1),x0+cols[0]/2,y+rowH/2+4);x0+=cols[0];' +
            'ctx.fillStyle="#0a2540";ctx.fillRect(x0+10,y+38,cols[1]-20,22);ctx.fillStyle="#ffffff";ctx.font="800 12px \'Segoe UI\',Arial,sans-serif";ctx.fillText(ky,x0+cols[1]/2,y+53);' +
            'ctx.fillStyle="#0052cc";ctx.font="700 10px \'Segoe UI\',Arial,sans-serif";ctx.fillText(loai,x0+cols[1]/2,y+76);x0+=cols[1];' +
            'if(imgs[i]){' +
              'var iw=imgs[i].width||180,ih=imgs[i].height||110,sc=Math.min(175/iw,96/ih);' +
              'var dw=iw*sc,dh=ih*sc;' +
              'ctx.drawImage(imgs[i],x0+(cols[2]-dw)/2,y+6+(98-dh)/2,dw,dh);' +
            '}' +
            'ctx.fillStyle="#fef2f2";ctx.fillRect(x0+26,y+rowH-22,cols[2]-52,17);ctx.fillStyle="#b83227";ctx.font="700 9.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText(cmNgan,x0+cols[2]/2,y+rowH-10);x0+=cols[2];' +
            'ctx.textAlign="left";ctx.fillStyle="#0a2540";ctx.font="700 12.5px \'Segoe UI\',Arial,sans-serif";' +
            'var dTen=catDongCanvas(ctx,ten,cols[3]-14);ctx.fillText(dTen[0],x0+8,y+20);' +
            'ctx.fillStyle="#1e293b";ctx.font="11px \'Segoe UI\',Arial,sans-serif";' +
            'ctx.fillText("▪ Chiều mở: "+cm+"   |   ▪ Màu: "+mau,x0+8,y+40);' +
            'ctx.fillText("▪ Hệ nhôm: "+he,x0+8,y+57);' +
            'ctx.fillText("▪ Kính: "+ki,x0+8,y+74);' +
            'ctx.fillStyle="#eff6ff";ctx.fillRect(x0+6,y+83,cols[3]-12,41);ctx.fillStyle="#0052cc";ctx.fillRect(x0+6,y+83,3,41);' +
            'ctx.fillStyle="#0f4c81";ctx.font="600 10.5px \'Segoe UI\',Arial,sans-serif";' +
            'var dPk=catDongCanvas(ctx,pk,cols[3]-22);' +
            'ctx.fillText(dPk[0]||"",x0+13,y+99);if(dPk[1])ctx.fillText(dPk[1],x0+13,y+115);x0+=cols[3];' +
            'ctx.textAlign="center";ctx.fillStyle="#0a2540";ctx.font="700 11.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText(kt,x0+cols[4]/2,y+rowH/2);' +
            'ctx.fillStyle="#64748b";ctx.font="9.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText("Phủ bì (mm)",x0+cols[4]/2,y+rowH/2+15);x0+=cols[4];' +
            'ctx.fillStyle="#0f172a";ctx.font="700 12px \'Segoe UI\',Arial,sans-serif";ctx.fillText(sl,x0+cols[5]/2,y+rowH/2+4);x0+=cols[5];' +
            'ctx.textAlign="right";ctx.font="11.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText(dt,x0+cols[6]-6,y+rowH/2+4);x0+=cols[6];' +
            'ctx.fillText(dg,x0+cols[7]-6,y+rowH/2+4);x0+=cols[7];' +
            'ctx.fillStyle="#0a2540";ctx.font="700 12.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText(tt,x0+cols[8]-6,y+rowH/2+4);' +
            'y+=rowH;' +
          '}' +
          'y+=10;' +
          'var chu=(document.getElementById("bg-bang-chu")||{}).textContent||"";' +
          'var cuoi=(document.getElementById("bg-tong-cuoi")||{}).textContent||"0";' +
          'ctx.textAlign="left";ctx.fillStyle="#eff6ff";ctx.fillRect(pad,y,innerW-310,48);ctx.fillStyle="#0052cc";ctx.fillRect(pad,y,4,48);' +
          'ctx.fillStyle="#0a2540";ctx.font="700 11.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText("Số tiền bằng chữ: "+chu,pad+10,y+19);' +
          'ctx.fillStyle="#334155";ctx.font="10.5px \'Segoe UI\',Arial,sans-serif";ctx.fillText("🛡 Bảo hành màu sơn nhôm chính hãng 05–10 năm · Phụ kiện đồng bộ bảo hành đổi mới 24–36 tháng.",pad+10,y+38);' +
          'var tx=W-pad-298;' +
          'ctx.fillStyle="#0a2540";ctx.fillRect(tx,y,298,48);' +
          'ctx.fillStyle="#ffffff";ctx.font="700 12px \'Segoe UI\',Arial,sans-serif";ctx.fillText("TỔNG THANH TOÁN:",tx+12,y+29);' +
          'ctx.textAlign="right";ctx.fillStyle="#fde047";ctx.font="900 16px \'Segoe UI\',Arial,sans-serif";ctx.fillText(cuoi+" đ",tx+286,y+30);' +
          'cb(cv);' +
        '});' +
      '}' +
      'function copyAnhZalo(moHop){' +
        'if(moHop)moHopZalo(false);' +
        'var tt=document.getElementById("tt-copy-zalo");' +
        'if(tt)tt.textContent="⏳ Đang kết xuất Ảnh Báo giá độ phân giải cao (2x Retina)...";' +
        'veBaoGiaCanvas(function(cv){' +
          'var url=cv.toDataURL("image/png");' +
          'var pr=document.getElementById("preview-anh-bg");' +
          'if(pr){pr.src=url;pr.style.display="block";}' +
          'cv.toBlob(function(blob){' +
            'if(navigator.clipboard&&navigator.clipboard.write&&typeof ClipboardItem!=="undefined"){' +
              'navigator.clipboard.write([new ClipboardItem({"image/png":blob})]).then(function(){' +
                'if(tt)tt.textContent="✅ ĐÃ COPY ẢNH BÁO GIÁ (CÓ HÌNH CỬA) VÀO BỘ NHỚ TẠM! Anh qua Zalo bấm Ctrl+V là gửi ngay bức ảnh báo giá nét căng!";' +
              '}).catch(function(){' +
                'if(tt)tt.textContent="💡 Đã tạo xong Ảnh Báo giá! Anh bấm chuột phải vào hình thu nhỏ bên dưới chọn Sao chép hình ảnh hoặc bấm Tải ảnh (.PNG).";' +
              '});' +
            '}else{' +
              'if(tt)tt.textContent="💡 Đã tạo xong Ảnh Báo giá! Anh bấm Tải ảnh (.PNG) để gửi vào Zalo.";' +
            '}' +
          '},"image/png");' +
        '});' +
      '}' +
      'function taiAnhBg(){' +
        'veBaoGiaCanvas(function(cv){' +
          'var a=document.createElement("a");a.href=cv.toDataURL("image/png");a.download=tenTepGoc()+".png";a.click();' +
        '});' +
      '}' +
      'function capNhatHopZalo(linkUrl,linkPhu,thongBao,khongGhiDeClipboard){' +
        'if(linkUrl)LINK_ONLINE_HT=linkUrl;' +
        'var txt=layNoiDungZalo(LINK_ONLINE_HT);' +
        'var ta=document.getElementById("ta-noi-dung-zalo");' +
        'if(ta)ta.value=txt;' +
        'if(!khongGhiDeClipboard)chepVaoClipboard(txt);' +
        'var inp=document.getElementById("inp-link-online");' +
        'if(inp&&LINK_ONLINE_HT)inp.value=LINK_ONLINE_HT;' +
        'var qr=document.getElementById("qr-link-online");' +
        'if(qr&&LINK_ONLINE_HT){qr.src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data="+encodeURIComponent(LINK_ONLINE_HT);qr.style.display="block";}' +
        'var lp=document.getElementById("link-phu-online");' +
        'if(lp&&linkPhu){lp.style.display="block";lp.innerHTML="🏠 Link mạng nội bộ xưởng: <a href=\\""+linkPhu+"\\" target=\\"_blank\\">"+linkPhu+"</a>";}' +
        'var tt=document.getElementById("tt-copy-zalo");' +
        'if(tt&&thongBao)tt.textContent=thongBao;' +
      '}' +
      'function taoLinkOnline(epMoi,khongGhiDeClipboard){' +
        'if(LINK_ONLINE_HT&&!epMoi){capNhatHopZalo(LINK_ONLINE_HT,"","✅ Đã copy nội dung Báo giá + Link Online vào bộ nhớ tạm! Mở Zalo bấm Ctrl+V là gửi ngay.",khongGhiDeClipboard);return;}' +
        'var inp=document.getElementById("inp-link-online");if(inp)inp.value="⏳ Đang tạo Link Báo giá Online siêu tốc...";' +
        'var htmlK=taoHtmlKhach(true);' +
        'var kh=(document.getElementById("khach-bg")||{}).textContent||"";' +
        'var ct=(document.getElementById("ctr-bg")||{}).textContent||"";' +
        'var cuoi=(document.getElementById("bg-tong-cuoi")||{}).textContent||"";' +
        'var pCloud=fetch("https://bytebin.lucko.me/post",{method:"POST",headers:{"Content-Type":"text/html; charset=utf-8"},body:htmlK}).then(function(r){return r.ok?r.json():null;}).then(function(j){return j&&j.key?"https://bytebin.lucko.me/"+j.key:"";}).catch(function(){return "";});' +
        'var pLocal=MAY_CHU_BG?fetch(MAY_CHU_BG+"/api/bao-gia",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({html:htmlK,khach:kh,cong_trinh:ct,tong:cuoi})}).then(function(r){return r.ok?r.json():null;}).then(function(j){return j&&j.ok?j.url:"";}).catch(function(){return "";}):Promise.resolve("");' +
        'Promise.all([pCloud,pLocal]).then(function(kq){' +
          'var cloud=kq[0],loc=kq[1];' +
          'var laLocal=/localhost|127\\.0\\.0\\.1|192\\.168\\./i.test(loc);' +
          'var chinh=(!laLocal&&loc)?loc:(cloud||loc);' +
          'var phu=(chinh===cloud&&loc)?loc:((chinh===loc&&cloud)?cloud:"");' +
          'if(chinh){' +
            'capNhatHopZalo(chinh,phu,khongGhiDeClipboard?"":"✅ ĐÃ TẠO LINK ONLINE & TỰ ĐỘNG COPY! Anh qua Zalo bấm Ctrl+V là gửi ngay (hoặc bấm Copy Ảnh Báo Giá ở trên)!",khongGhiDeClipboard);' +
          '}else{' +
            'if(inp)inp.value="Không tạo được link online (kiểm tra mạng) — anh dùng nút Copy Ảnh Báo Giá ở trên nhé";' +
          '}' +
        '});' +
      '}' +
      'function moHopZalo(taoLink){' +
        'var hop=document.getElementById("hop-zalo-bg");' +
        'if(hop)hop.classList.add("mo");' +
        'var txt=layNoiDungZalo(LINK_ONLINE_HT);' +
        'var ta=document.getElementById("ta-noi-dung-zalo");' +
        'if(ta){ta.value=txt;setTimeout(function(){ta.focus();ta.select();},40);}' +
        'chepVaoClipboard(txt);' +
        'veBaoGiaCanvas(function(cv){var pr=document.getElementById("preview-anh-bg");if(pr){pr.src=cv.toDataURL("image/png");pr.style.display="block";}});' +
        'taoLinkOnline(!!taoLink&&!LINK_ONLINE_HT,false);' +
      '}' +
      'function dongHopZalo(){var hop=document.getElementById("hop-zalo-bg");if(hop)hop.classList.remove("mo");}' +
      'function copyZalo(){moHopZalo(false);}' +
      'function copyToanBoZalo(){' +
        'var ta=document.getElementById("ta-noi-dung-zalo");' +
        'var txt=ta?ta.value:layNoiDungZalo(LINK_ONLINE_HT);' +
        'chepVaoClipboard(txt);' +
        'if(ta){ta.focus();ta.select();}' +
        'var tt=document.getElementById("tt-copy-zalo");' +
        'if(tt)tt.textContent="✅ ĐÃ COPY TIN NHẮN BÁO GIÁ! Anh qua Zalo bấm Ctrl+V (Dán) để gửi khách ngay.";' +
      '}' +
      'function copyRiengLink(){' +
        'if(!LINK_ONLINE_HT){taoLinkOnline(true,true);return;}' +
        'chepVaoClipboard(LINK_ONLINE_HT);' +
        'var inp=document.getElementById("inp-link-online");if(inp){inp.focus();inp.select();}' +
        'var tt=document.getElementById("tt-copy-zalo");' +
        'if(tt)tt.textContent="✅ ĐÃ COPY RIÊNG ĐƯỜNG LINK ONLINE ("+LINK_ONLINE_HT+")! Mở Zalo bấm Ctrl+V để gửi.";' +
      '}' +
      'function moThuLink(){if(LINK_ONLINE_HT)window.open(LINK_ONLINE_HT,"_blank");}' +
      '</script></body></html>';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ===== src/mnwd-preview.js =====
/* Một Nhà · Vẽ cửa — HÌNH XEM TRƯỚC (SVG)
 * Chỉ sinh chuỗi SVG từ kế hoạch M.tinh(); không đụng DOM nên thử được trong Node.
 * Quy ước nét mở: nét đứt = mở ra ngoài / theo mặc định hệ nhôm, nét liền = mở vào trong (giống WindoorCraft).
 */
(function (G) {
  'use strict';
  const M = G.MNWD = G.MNWD || {};
  const f = (v) => (Math.round(v * 100) / 100).toString();

  M.BANG_MAU_NHOM = [
    { ma: 'xam_da', ten: 'Xám đá (Ghi sần)', khung: '#37475a', do_: '#43566d', canh: '#647d98', net: '#162230', kinh: '#dcf2fb' },
    { ma: 'nau_cafe', ten: 'Nâu cafe ánh kim', khung: '#4e3222', do_: '#5e3d2a', canh: '#7d563e', net: '#26150c', kinh: '#dcf2fb' },
    { ma: 'van_go', ten: 'Vân gỗ (Lim / Trắc)', khung: '#7c3619', do_: '#8f4120', canh: '#b05632', net: '#381507', kinh: '#dcf2fb' },
    { ma: 'den_min', ten: 'Đen mịn (Matt Black)', khung: '#1e2631', do_: '#2b3544', canh: '#4a5568', net: '#0b0f17', kinh: '#dcf2fb' },
    { ma: 'trang_su', ten: 'Trắng sứ (White)', khung: '#cbd5e1', do_: '#d6dfe9', canh: '#e2e8f0', net: '#334155', kinh: '#d8effa' },
    { ma: 'champagne', ten: 'Vàng Champagne Anode', khung: '#8f7542', do_: '#a1854e', canh: '#bfa36a', net: '#3d3014', kinh: '#dcf2fb' },
  ];

  /**
   * @param kh  kế hoạch từ M.tinh
   * @param tuy {rong:px, cao_max:px, co_kt:boolean, mau:{...}}
   */
  M.veSvg = function (kh, tuy) {
    tuy = tuy || {};
    const co_kt = tuy.co_kt !== false;
    const RONG = tuy.rong || 360;
    const CAO_MAX = tuy.cao_max || 300;
    const le_t = co_kt ? 26 : 3, le_l = co_kt ? 30 : 3, le_r = co_kt ? 30 : 3, le_d = co_kt ? 28 : 3;
    const W = kh.rong, H = kh.cao;
    if (!(W > 0 && H > 0)) return '<svg xmlns="http://www.w3.org/2000/svg" width="' + RONG + '" height="60" viewBox="0 0 ' + RONG + ' 60"><text x="' + RONG / 2 + '" y="34" text-anchor="middle" font-size="12" fill="#8a94a3">Nhập rộng × cao để xem trước</text></svg>';
    const s = Math.min((RONG - le_l - le_r) / W, (CAO_MAX - le_t - le_d) / H);
    const w = W * s, h = H * s;
    const ox = le_l + (RONG - le_l - le_r - w) / 2, oy = le_t;
    const CAO = Math.ceil(oy + h + le_d);
    const X = (x) => f(ox + x * s), Y = (y) => f(oy + y * s);
    const mau_nhom_chon = (kh.mau_nhom && Array.isArray(M.BANG_MAU_NHOM)) ? M.BANG_MAU_NHOM.find((m) => m.ma === kh.mau_nhom) : null;
    const mau_ = Object.assign({ khung: '#37475a', do_: '#43566d', kinh: '#dcf2fb', canh: '#647d98', net: '#162230', kt: '#0f3d75', loi: '#c0392b' }, mau_nhom_chon || {}, tuy.mau || {});
    const kv = kh.bd && kh.bd.khung ? kh.bd.khung : 45; // bề mặt khung để vẽ
    const dv = kh.bd && kh.bd.do ? kh.bd.do : 38;
    const net = co_kt ? 1 : 0.7;
    const p = [];
    p.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + RONG + '" height="' + CAO + '" viewBox="0 0 ' + RONG + ' ' + CAO + '" font-family="system-ui,Segoe UI,Arial,sans-serif">');
    // nền kính toàn khung
    p.push('<rect class="svg-kinh" x="' + X(0) + '" y="' + Y(0) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + mau_.kinh + '"/>');

    // ô + ký hiệu mở (nét đứt = mở ra ngoài, nét liền = mở vào trong chuẩn WindoorCraft)
    const dut = kh.mo === 'trong' ? '' : ' stroke-dasharray="' + (co_kt ? '4 3' : '2 2') + '"';
    const mau_mo = co_kt ? (kh.mo === 'trong' ? '#0f4c81' : '#b83227') : mau_.net;
    const line = (x1, y1, x2, y2, them) => '<line x1="' + X(x1) + '" y1="' + Y(y1) + '" x2="' + X(x2) + '" y2="' + Y(y2) + '" stroke="' + mau_.net + '" stroke-width="' + net + '"' + (them || '') + '/>';
    const lineMo = (x1, y1, x2, y2) => '<line x1="' + X(x1) + '" y1="' + Y(y1) + '" x2="' + X(x2) + '" y2="' + Y(y2) + '" stroke="' + mau_mo + '" stroke-width="' + (co_kt ? 1.15 : 0.75) + '"' + dut + '/>';
    // vệt ánh sáng phản chiếu đa tầng trên mặt kính kiến trúc
    const bongKinh = (gx0, gy0, gx1, gy1) => {
      if (!co_kt) return '';
      const gw = (gx1 - gx0) * s, gh = (gy1 - gy0) * s;
      if (gw < 18 || gh < 18) return '';
      const cx = ox + (gx0 + (gx1 - gx0) * 0.22) * s, cy = oy + (gy0 + (gy1 - gy0) * 0.18) * s;
      const d = Math.min(gw, gh) * 0.25;
      const c2x = ox + (gx0 + (gx1 - gx0) * 0.64) * s, c2y = oy + (gy0 + (gy1 - gy0) * 0.62) * s;
      const d2 = Math.min(gw, gh) * 0.14;
      return '<line x1="' + f(cx) + '" y1="' + f(cy + d) + '" x2="' + f(cx + d * 0.85) + '" y2="' + f(cy) + '" stroke="#ffffff" stroke-width="1.9" stroke-opacity="0.88" stroke-linecap="round"/>' +
        '<line x1="' + f(cx + 3.8) + '" y1="' + f(cy + d + 2.2) + '" x2="' + f(cx + d * 0.85 + 3.8) + '" y2="' + f(cy + 2.2) + '" stroke="#ffffff" stroke-width="0.95" stroke-opacity="0.72" stroke-linecap="round"/>' +
        (gw > 36 && gh > 36 ? '<line x1="' + f(c2x) + '" y1="' + f(c2y + d2) + '" x2="' + f(c2x + d2 * 0.85) + '" y2="' + f(c2y) + '" stroke="#ffffff" stroke-width="1.1" stroke-opacity="0.6" stroke-linecap="round"/>' : '');
    };
    // bản lề 4D trực quan trên cạnh cánh mở
    const banLe = (x0, y0, x1, y1, huong) => {
      if (!co_kt) return '';
      const ch = y1 - y0, cw = x1 - x0;
      if (huong === 'tren') {
        if (cw * s < 20) return '';
        const py = oy + y0 * s;
        return '<rect class="svg-banle" x="' + f(ox + (x0 + cw * 0.22) * s - 2.5) + '" y="' + f(py - 1.2) + '" width="5" height="2.4" rx="0.6" fill="#1e293b" stroke="#ffffff" stroke-width="0.3"/>' +
          '<rect class="svg-banle" x="' + f(ox + (x0 + cw * 0.78) * s - 2.5) + '" y="' + f(py - 1.2) + '" width="5" height="2.4" rx="0.6" fill="#1e293b" stroke="#ffffff" stroke-width="0.3"/>';
      }
      if (ch * s < 24) return '';
      const px = ox + (huong === 'trai' ? x0 : x1) * s;
      const ds_ty = ch > 1600 ? [0.14, 0.28, 0.84] : [0.18, 0.82];
      return ds_ty.map((ty) => '<rect class="svg-banle" x="' + f(px - 1.3) + '" y="' + f(oy + (y0 + ch * ty) * s - 3.2) + '" width="2.6" height="6.4" rx="0.8" fill="#1e293b" stroke="#ffffff" stroke-width="0.3"/>').join('');
    };
    const tayNam = (xh, yh, kieu_tn) => {
      if (!co_kt) return '';
      const px = ox + xh * s, py = oy + yh * s;
      if (kieu_tn === 'ngang') {
        return '<rect x="' + f(px - 6) + '" y="' + f(py - 1.8) + '" width="12" height="3.6" rx="1.2" fill="#0f172a" stroke="#ffffff" stroke-width="0.4"/>';
      }
      if (kieu_tn === 'lua') {
        return '<rect x="' + f(px - 1.5) + '" y="' + f(py - 5.5) + '" width="3" height="11" rx="1" fill="#0f172a" stroke="#ffffff" stroke-width="0.4"/>';
      }
      const dir = kieu_tn === 'trai' ? -1 : 1; // hướng bẻ cần gạt chữ L vào phía kính
      return '<rect x="' + f(px - 1.6) + '" y="' + f(py - 5.5) + '" width="3.2" height="11" rx="1" fill="#0f172a" stroke="#ffffff" stroke-width="0.35"/>' +
        '<rect x="' + f(dir < 0 ? px - 6.2 : px - 1) + '" y="' + f(py - 1.3) + '" width="7.2" height="2.6" rx="1" fill="#0f172a"/>';
    };
    const la = (x0, y0, x1, y1) => { // một lá cánh: viền cánh kép chuẩn CAD + cắt góc 45 độ + ánh kính
      const c = Math.min(55, (x1 - x0) * 0.16, (y1 - y0) * 0.16);
      const goc45 = co_kt
        ? line(x0, y0, x0 + c, y0 + c, ' stroke-opacity="0.55"') +
          line(x1, y0, x1 - c, y0 + c, ' stroke-opacity="0.55"') +
          line(x0, y1, x0 + c, y1 - c, ' stroke-opacity="0.55"') +
          line(x1, y1, x1 - c, y1 - c, ' stroke-opacity="0.55"')
        : '';
      return '<rect class="svg-canh" x="' + X(x0) + '" y="' + Y(y0) + '" width="' + f((x1 - x0) * s) + '" height="' + f((y1 - y0) * s) + '" fill="' + mau_.canh + '" fill-opacity="0.52" stroke="' + mau_.net + '" stroke-width="' + net + '"/>' +
        '<rect class="svg-kinh" x="' + X(x0 + c) + '" y="' + Y(y0 + c) + '" width="' + f((x1 - x0 - 2 * c) * s) + '" height="' + f((y1 - y0 - 2 * c) * s) + '" fill="' + mau_.kinh + '" stroke="' + mau_.net + '" stroke-width="' + net * 0.68 + '"/>' +
        goc45 + bongKinh(x0 + c, y0 + c, x1 - c, y1 - c);
    };
    const quay = (x0, y0, x1, y1, huong) => {
      const ym = (y0 + y1) / 2, xm = (x0 + x1) / 2, c = Math.min(55, (x1 - x0) * 0.16, (y1 - y0) * 0.16);
      if (huong === 'trai') return lineMo(x1, y0, x0, ym) + lineMo(x1, y1, x0, ym) + banLe(x0, y0, x1, y1, 'trai') + tayNam(x1 - c * 0.5, ym, 'trai');
      if (huong === 'phai') return lineMo(x0, y0, x1, ym) + lineMo(x0, y1, x1, ym) + banLe(x0, y0, x1, y1, 'phai') + tayNam(x0 + c * 0.5, ym, 'phai');
      return lineMo(x0, y1, xm, y0) + lineMo(x1, y1, xm, y0) + banLe(x0, y0, x1, y1, 'tren') + tayNam(xm, y1 - c * 0.5, 'ngang'); // 'tren' = hất
    };
    const mui = (x0, y0, x1, y1, chieu) => { // mũi tên lùa
      const ym = (y0 + y1) / 2, a = x0 + (x1 - x0) * 0.28, b = x1 - (x1 - x0) * 0.28, d = Math.min((x1 - x0) * 0.12, (y1 - y0) * 0.08);
      const c = Math.min(55, (x1 - x0) * 0.16, (y1 - y0) * 0.16);
      let t = line(a, ym, b, ym);
      if (chieu >= 0) t += line(b, ym, b - d, ym - d) + line(b, ym, b - d, ym + d);
      if (chieu <= 0) t += line(a, ym, a + d, ym - d) + line(a, ym, a + d, ym + d);
      if (co_kt) t += tayNam(chieu >= 0 ? x0 + c * 0.5 : x1 - c * 0.5, ym, 'lua');
      return t;
    };
    for (let i = 0; i < kh.o.length; i++) {
      const o = kh.o[i];
      const x0 = o.lx0, y0 = o.ly0, x1 = o.lx1, y1 = o.ly1;
      if (o.kieu === 'fix') {
        p.push(bongKinh(x0, y0, x1, y1));
        continue;
      }
      if (o.kieu === 'quay' || o.kieu === 'hat') {
        p.push(la(x0, y0, x1, y1) + quay(x0, y0, x1, y1, o.kieu === 'hat' ? 'tren' : o.huong));
      } else if (o.kieu === 'quay2') {
        const xm = (x0 + x1) / 2;
        p.push(la(x0, y0, xm, y1) + quay(x0, y0, xm, y1, 'trai') + la(xm, y0, x1, y1) + quay(xm, y0, x1, y1, 'phai'));
      } else if (o.kieu === 'quay4') {
        const r = x1 - x0, a = x0 + r * 0.2, b = x0 + r * 0.5, c = x1 - r * 0.2;
        p.push(la(x0, y0, a, y1) + quay(x0, y0, a, y1, 'trai') + la(a, y0, b, y1) + quay(a, y0, b, y1, 'trai') + la(b, y0, c, y1) + quay(b, y0, c, y1, 'phai') + la(c, y0, x1, y1) + quay(c, y0, x1, y1, 'phai'));
      } else if (o.kieu === 'lua') {
        const n = Math.max(1, o.canh || 2), r = (x1 - x0) / n;
        for (let k = 0; k < n; k++) {
          const chieu = n === 1 ? 0 : (k < n / 2 - 0.5 ? 1 : k > n / 2 - 0.5 ? -1 : 0);
          p.push(la(x0 + k * r, y0, x0 + (k + 1) * r, y1) + mui(x0 + k * r, y0, x0 + (k + 1) * r, y1, chieu));
        }
      } else if (o.kieu === 'xep') {
        const l = o.xep_trai || 0, rr = o.xep_phai || 0, n = Math.max(1, l + rr), r = (x1 - x0) / n;
        for (let k = 0; k < n; k++) {
          const a = x0 + k * r, b = a + r;
          const trai = k < l;
          const le = trai ? (k % 2 === 0) : ((n - 1 - k) % 2 !== 0);
          p.push(la(a, y0, b, y1) + quay(a, y0, b, y1, le ? 'trai' : 'phai'));
        }
      }
    }
    // đố
    for (let i = 0; i < kh.do.length; i++) {
      const d = kh.do[i];
      if (d.huong === 'ngang') p.push('<rect class="svg-do" x="' + X(d.a0) + '" y="' + Y(d.tim - dv / 2) + '" width="' + f((d.a1 - d.a0) * s) + '" height="' + f(Math.max(dv * s, 1.2)) + '" fill="' + mau_.do_ + '" stroke="' + mau_.net + '" stroke-width="' + (net * 0.55) + '"/>');
      else p.push('<rect class="svg-do" x="' + X(d.tim - dv / 2) + '" y="' + Y(d.a0) + '" width="' + f(Math.max(dv * s, 1.2)) + '" height="' + f((d.a1 - d.a0) * s) + '" fill="' + mau_.do_ + '" stroke="' + mau_.net + '" stroke-width="' + (net * 0.55) + '"/>');
    }
    // khung bao + đường ghép góc 45 độ
    const k = Math.max(kv, 1.6 / s);
    if (kh.khung === '3_canh') {
      p.push('<path class="svg-khung" d="M' + X(0) + ' ' + Y(0) + ' L' + X(W) + ' ' + Y(0) + ' L' + X(W) + ' ' + Y(H) + ' L' + X(W - k) + ' ' + Y(H) + ' L' + X(W - k) + ' ' + Y(k) + ' L' + X(k) + ' ' + Y(k) + ' L' + X(k) + ' ' + Y(H) + ' L' + X(0) + ' ' + Y(H) + ' Z" fill="' + mau_.khung + '" stroke="' + mau_.net + '" stroke-width="' + (net * 0.65) + '"/>');
      if (co_kt) p.push(line(0, 0, k, k, ' stroke-opacity="0.7"') + line(W, 0, W - k, k, ' stroke-opacity="0.7"'));
      p.push('<line x1="' + X(0) + '" y1="' + Y(H) + '" x2="' + X(W) + '" y2="' + Y(H) + '" stroke="' + mau_.net + '" stroke-width="' + net * 0.8 + '" stroke-dasharray="1.5 2.5"/>');
    } else {
      p.push('<path class="svg-khung" fill-rule="evenodd" d="M' + X(0) + ' ' + Y(0) + ' H' + X(W) + ' V' + Y(H) + ' H' + X(0) + ' Z M' + X(k) + ' ' + Y(k) + ' V' + Y(H - k) + ' H' + X(W - k) + ' V' + Y(k) + ' Z" fill="' + mau_.khung + '" stroke="' + mau_.net + '" stroke-width="' + (net * 0.65) + '"/>');
      if (co_kt) p.push(line(0, 0, k, k, ' stroke-opacity="0.7"') + line(W, 0, W - k, k, ' stroke-opacity="0.7"') + line(0, H, k, H - k, ' stroke-opacity="0.7"') + line(W, H, W - k, H - k, ' stroke-opacity="0.7"'));
    }
    // ô bấm được (chế độ tự chia ô) + ô đang chọn
    if (tuy.bam) {
      for (let i = 0; i < kh.o.length; i++) {
        const o = kh.o[i];
        p.push('<rect data-o="' + i + '" x="' + X(o.lx0) + '" y="' + Y(o.ly0) + '" width="' + f((o.lx1 - o.lx0) * s) + '" height="' + f((o.ly1 - o.ly0) * s) + '" fill="#000" fill-opacity="0" style="cursor:pointer"><title>Ô ' + (i + 1) + ' — bấm để chọn</title></rect>');
      }
    }
    if (tuy.chon !== undefined && tuy.chon !== null && kh.o[tuy.chon]) {
      const o = kh.o[tuy.chon];
      p.push('<rect x="' + X(o.lx0) + '" y="' + Y(o.ly0) + '" width="' + f((o.lx1 - o.lx0) * s) + '" height="' + f((o.ly1 - o.ly0) * s) + '" fill="#e67e22" fill-opacity="0.12" stroke="#e67e22" stroke-width="2.2" pointer-events="none"/>');
      p.push('<text x="' + f(ox + ((o.lx0 + o.lx1) / 2) * s) + '" y="' + f(oy + ((o.ly0 + o.ly1) / 2) * s + 4) + '" font-size="12" font-weight="700" fill="#b8570f" text-anchor="middle" pointer-events="none">' + (tuy.chon + 1) + '</text>');
    }
    // kích thước (có viền halo trắng chống đè nét)
    if (co_kt) {
      const chu = (x, y, t, xoay) => '<text x="' + f(x) + '" y="' + f(y) + '" font-size="10.8" fill="' + mau_.kt + '" stroke="#ffffff" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round" text-anchor="middle"' + (xoay ? ' transform="rotate(-90 ' + f(x) + ' ' + f(y) + ')"' : '') + '>' + t + '</text>';
      const kt_ngang = (xa, xb, y, t, dam) => '<line x1="' + X(xa) + '" y1="' + f(y) + '" x2="' + X(xb) + '" y2="' + f(y) + '" stroke="' + mau_.kt + '" stroke-width="0.75"/>' +
        '<line x1="' + X(xa) + '" y1="' + f(y - 3) + '" x2="' + X(xa) + '" y2="' + f(y + 3) + '" stroke="' + mau_.kt + '" stroke-width="0.8"/>' +
        '<line x1="' + X(xb) + '" y1="' + f(y - 3) + '" x2="' + X(xb) + '" y2="' + f(y + 3) + '" stroke="' + mau_.kt + '" stroke-width="0.8"/>' +
        chu(ox + ((xa + xb) / 2) * s, y - 3.2, t).replace('<text ', '<text ' + (dam ? 'font-weight="700" ' : ''));
      const kt_dung = (ya, yb, x, t, dam) => '<line x1="' + f(x) + '" y1="' + Y(ya) + '" x2="' + f(x) + '" y2="' + Y(yb) + '" stroke="' + mau_.kt + '" stroke-width="0.75"/>' +
        '<line x1="' + f(x - 3) + '" y1="' + Y(ya) + '" x2="' + f(x + 3) + '" y2="' + Y(ya) + '" stroke="' + mau_.kt + '" stroke-width="0.8"/>' +
        '<line x1="' + f(x - 3) + '" y1="' + Y(yb) + '" x2="' + f(x + 3) + '" y2="' + Y(yb) + '" stroke="' + mau_.kt + '" stroke-width="0.8"/>' +
        chu(x - 3.2, oy + ((ya + yb) / 2) * s, t, true).replace('<text ', '<text ' + (dam ? 'font-weight="700" ' : ''));
      p.push(kt_ngang(0, W, oy - 9, M.ghi(W), true));
      p.push(kt_dung(0, H, ox - 12, M.ghi(H), true));
      // chuỗi kích thước theo các ô hàng giữa (dưới) và cột chính (phải)
      const tu_do = kh.o.some((o) => o.vung === 'o');
      const giua = kh.o.filter((o) => tu_do || o.vung === 'chinh' || o.vung === 'trai' || o.vung === 'phai');
      const xs = Array.from(new Set(giua.reduce((a, o) => a.concat([o.x0, o.x1]), []).map((v) => Math.round(v * 10) / 10))).sort((a, b) => a - b);
      if (xs.length > 2) {
        if (xs[0] > 0.5) xs.unshift(0);
        if (xs[xs.length - 1] < W - 0.5) xs.push(W);
        for (let i = 0; i + 1 < xs.length; i++) p.push(kt_ngang(xs[i], xs[i + 1], oy + h + 16, M.ghi(xs[i + 1] - xs[i])));
      }
      const cot = kh.o.filter((o) => tu_do || o.vung === 'chinh' || o.vung === 'tren' || o.vung === 'duoi');
      const ys = Array.from(new Set(cot.reduce((a, o) => a.concat([o.y0, o.y1]), []).map((v) => Math.round(v * 10) / 10))).sort((a, b) => a - b);
      if (ys.length > 2) {
        for (let i = 0; i + 1 < ys.length; i++) p.push(kt_dung(ys[i], ys[i + 1], ox + w + 22, M.ghi(ys[i + 1] - ys[i])));
      }
    }
    p.push('</svg>');
    return p.join('');
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ===== src/mnwd-sanxuat.js =====
/* Một Nhà · Vẽ cửa — SẢN XUẤT: danh sách cắt nhôm, tối ưu cây, file Excel (.xlsx), bản vẽ sản xuất tiếng Việt.
 * Thuần logic, không đụng DOM — dùng chung cho tiện ích (trình duyệt) và máy chủ nhận file cắt (Node).
 */
(function (G) {
  'use strict';
  const M = G.MNWD = G.MNWD || {};
  if (!M.LOGO_CTG_DATA) M.LOGO_CTG_DATA = "data:image/png;base64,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";

  // ------------------------------------------------------------------ tên tiếng Việt
  M.TEN_THANH = {
    frame: 'Khung', mullion: 'Đố', sash: 'Cánh', fixedBead: 'Nẹp kính ô fix', sashBead: 'Nẹp kính cánh', mullionOnDouble: 'Đố động (cánh đôi)',
    sashTurningFrame: 'Khung đảo chiều', upTrack: 'Ray trên', downTrack: 'Ray dưới', sideTrack: 'Ray đứng', screen: 'Cánh lưới', bead: 'Nẹp',
    sashMullion: 'Đố cánh', interlock: 'Thanh khoá giữa', sideLock: 'Thanh khoá biên', upSash: 'Cánh trên', downSash: 'Cánh dưới', connector: 'Thanh nối', cornerJoiner: 'Nối góc',
  };
  M.TEN_KINH = { fixedGlass: 'Kính ô fix', sashGlass: 'Kính cánh', screenGlass: 'Lưới' };
  const HUONG = { up: 'trên', down: 'dưới', left: 'trái', right: 'phải' };
  /** "bk1:up bk3:down" → "trên, dưới"; "zt1:0" → "giữa" */
  M.viTriVN = function (p) {
    const ds = String(p || '').split(/\s+/).filter(Boolean).map((x) => { const h = x.split(':')[1]; return HUONG[h] || (h === '0' || /^\d+$/.test(h || '') ? 'giữa' : ''); }).filter(Boolean);
    return Array.from(new Set(ds)).join(', ');
  };
  M.tenThanh = function (t) { return M.TEN_THANH[t] || t || ''; };

  // ------------------------------------------------------------------ đọc bóc tách của WindoorCraft
  /** Kết quả scriptCalculation → bóc tách gọn: {nhom:[…], kinh:[…], pk:[…]} */
  M.gonBocTach = function (r) {
    r = r || {};
    const so = (v) => (isFinite(Number(v)) ? Number(v) : 0);
    return {
      nhom: (r.order_bar || []).filter((b) => so(b.length) > 0).map((b) => ({ ma: String(b.code || ''), ten: String(b.name || ''), mau: String(b.color || ''), dai: so(b.length), sl: so(b.count), goc1: String(b.angle_one || ''), goc2: String(b.angle_two || ''), loai: String(b.type || ''), vi_tri: String(b.position || ''), kg_m: so(b.meter_weight), toi_uu: b.is_optimize === undefined ? 1 : so(b.is_optimize) })),
      kinh: (r.order_glass || []).map((g) => ({ ten: String(g.name || ''), loai: String(g.specs || ''), rong: so(g.width), cao: so(g.height), sl: so(g.count), ky: String(g.serial || ''), kieu: String(g.type || '') })),
      pk: (r.order_addon || []).map((a) => ({ ma: String(a.code || ''), ten: String(a.name || ''), sl: so(a.count), dai: a.length === '' ? '' : so(a.length) })),
    };
  };

  // ------------------------------------------------------------------ danh sách cắt + tối ưu cây
  /** Gộp các đoạn cắt của nhiều bộ: [{ma, ten, mau, dai, sl, goc1, goc2, ky_hieu, vi_tri, loai}] */
  M.dsCat = function (bo) {
    const out = [];
    (bo || []).forEach((b) => (b.boc_tach && b.boc_tach.nhom || []).forEach((t) => out.push({ ma: t.ma, ten: t.ten, mau: t.mau, dai: t.dai, sl: t.sl, goc1: t.goc1, goc2: t.goc2, ky_hieu: b.ky_hieu || '', vi_tri: M.viTriVN(t.vi_tri), loai: M.tenThanh(t.loai), kg_m: t.kg_m, toi_uu: t.toi_uu })));
    out.sort((a, b) => (a.ma + '|' + a.mau).localeCompare(b.ma + '|' + b.mau) || b.dai - a.dai);
    return out;
  };
  /**
   * Xếp các đoạn vào cây nhôm (lớn trước, vừa thì xếp — First Fit Decreasing), theo từng mã + màu.
   * tuy = {cay: 5800, hao_dau: 10 (cắt bỏ mỗi đầu cây), mach: 12 (bề dày lưỡi cưa)}
   * Trả [{ma, ten, mau, cay, so_cay, doan:[{dai, ky_hieu}], du, dung_pt}]
   */
  M.toiUuCay = function (cat, tuy) {
    tuy = Object.assign({ cay: 5800, hao_dau: 10, mach: 12 }, tuy || {});
    const ds_dx = Array.isArray(tuy.de_xe) ? tuy.de_xe.map((x) => Object.assign({}, x)) : [];
    const nhom = {};
    (cat || []).forEach((c) => { if (c.toi_uu === 0) return; const k = c.ma + '|' + c.mau; (nhom[k] = nhom[k] || { ma: c.ma, ten: c.ten, mau: c.mau, doan: [] }); for (let i = 0; i < c.sl; i++) nhom[k].doan.push({ dai: c.dai, ky_hieu: c.ky_hieu, goc: c.goc1 + '-' + c.goc2 }); });
    const out = [];
    Object.keys(nhom).sort().forEach((k) => {
      const g = nhom[k];
      const dung = tuy.cay - 2 * tuy.hao_dau;
      const dx_nhom = ds_dx.filter((x) => x.ma === g.ma && (x.mau || '') === (g.mau || '') && Number(x.dai) > tuy.hao_dau).sort((a, b) => a.dai - b.dai);
      const cay = [];
      g.doan.sort((a, b) => b.dai - a.dai).forEach((d) => {
        if (d.dai > dung) { cay.push({ doan: [d], con: dung - d.dai, cay: tuy.cay, qua_dai: true }); return; }
        let c = cay.find((x) => !x.qua_dai && x.con >= d.dai + (x.doan.length ? tuy.mach : 0));
        if (!c) {
          const idx = dx_nhom.findIndex((x) => x.dai - tuy.hao_dau >= d.dai);
          if (idx >= 0) {
            const dx = dx_nhom.splice(idx, 1)[0];
            c = { doan: [], con: dx.dai - tuy.hao_dau, cay: dx.dai, de_xe: dx.id || true };
          } else {
            c = { doan: [], con: dung, cay: tuy.cay, de_xe: false };
          }
          cay.push(c);
        }
        c.con -= d.dai + (c.doan.length ? tuy.mach : 0);
        c.doan.push(d);
      });
      cay.forEach((c, i) => {
        const dai_cay = c.cay || tuy.cay;
        const hao = c.de_xe ? tuy.hao_dau : 2 * tuy.hao_dau;
        out.push({ ma: g.ma, ten: g.ten, mau: g.mau, cay: dai_cay, so_cay: i + 1, doan: c.doan, du: Math.round(c.con * 10) / 10, dung_pt: Math.round(((dai_cay - c.con - hao) / dai_cay) * 1000) / 10, qua_dai: !!c.qua_dai, de_xe: c.de_xe || false });
      });
    });
    return out;
  };

  // ------------------------------------------------------------------ Excel .xlsx (không cần thư viện)
  const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const utf8 = (s) => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s) : Uint8Array.from(Buffer.from(s, 'utf8')));
  /** Nén ZIP kiểu "stored" (không nén) — đủ cho Excel đọc */
  M.zip = function (tep) {
    const phan = [], muc = [];
    let vt = 0;
    const u16 = (v) => [v & 255, (v >>> 8) & 255], u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    tep.forEach((f) => {
      const ten = utf8(f.ten), dl = typeof f.noi_dung === 'string' ? utf8(f.noi_dung) : f.noi_dung, c = crc32(dl);
      const dau = Uint8Array.from([].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(dl.length), u32(dl.length), u16(ten.length), u16(0)));
      phan.push(dau, ten, dl);
      muc.push({ ten: ten, c: c, n: dl.length, vt: vt });
      vt += dau.length + ten.length + dl.length;
    });
    const bd = vt;
    muc.forEach((m) => {
      const d = Uint8Array.from([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(m.c), u32(m.n), u32(m.n), u16(m.ten.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(m.vt)));
      phan.push(d, m.ten); vt += d.length + m.ten.length;
    });
    phan.push(Uint8Array.from([].concat(u32(0x06054b50), u16(0), u16(0), u16(muc.length), u16(muc.length), u32(vt - bd), u32(bd), u16(0))));
    const tong = phan.reduce((a, p) => a + p.length, 0), out = new Uint8Array(tong);
    let o = 0; phan.forEach((p) => { out.set(p, o); o += p.length; });
    return out;
  };
  const xml = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const cot = (i) => { let s = ''; i += 1; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  /**
   * Tạo file .xlsx. trang = [{ten, dong:[[ô…]…], rong:[độ rộng cột…], dau: số dòng tiêu đề in đậm}]
   * Ô là số → kiểu số (Excel/máy cắt đọc được), còn lại là chữ.
   */
  M.xlsx = function (trang) {
    const ten_trang = trang.map((t, i) => xml(String(t.ten || 'Trang ' + (i + 1)).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31)));
    const tep = [
      { ten: '[Content_Types].xml', noi_dung: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + trang.map((t, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>' },
      { ten: '_rels/.rels', noi_dung: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { ten: 'xl/workbook.xml', noi_dung: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + trang.map((t, i) => '<sheet name="' + ten_trang[i] + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>' },
      { ten: 'xl/_rels/workbook.xml.rels', noi_dung: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + trang.map((t, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (trang.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { ten: 'xl/styles.xml', noi_dung: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE6F1"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' },
    ];
    trang.forEach((t, i) => {
      const dau = t.dau === undefined ? 1 : t.dau;
      const hang = (t.dong || []).map((d, r) => '<row r="' + (r + 1) + '">' + d.map((v, c) => {
        const ref = cot(c) + (r + 1), st = r < dau ? ' s="1"' : '';
        if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>';
        if (v === undefined || v === null || v === '') return '';
        return '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + xml(v) + '</t></is></c>';
      }).join('') + '</row>').join('');
      const rong = (t.rong || []).length ? '<cols>' + t.rong.map((w, c) => '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>' : '';
      tep.push({ ten: 'xl/worksheets/sheet' + (i + 1) + '.xml', noi_dung: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + (dau ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="' + dau + '" topLeftCell="A' + (dau + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : '') + rong + '<sheetData>' + hang + '</sheetData></worksheet>' });
    });
    return M.zip(tep);
  };

  /**
   * File Excel cắt nhôm cho một đơn: trang "Cat nhom" (máy cắt nhập), "Toi uu cay", "Kinh", "Phu kien".
   * bo = [{ky_hieu, so_luong, boc_tach}] ; tt = {don, cong_trinh, cay, hao_dau, mach}
   */
  M.trangCat = function (bo, tt) {
    tt = tt || {};
    const cat = M.dsCat(bo);
    const t1 = [['STT', 'Mã thanh', 'Tên thanh', 'Màu', 'Chiều dài cắt (mm)', 'Số lượng', 'Góc trái', 'Góc phải', 'Ký hiệu cửa', 'Vị trí', 'Loại thanh', 'Đơn hàng']];
    cat.forEach((c, i) => t1.push([i + 1, c.ma, c.ten, c.mau, c.dai, c.sl, Number(c.goc1) || c.goc1, Number(c.goc2) || c.goc2, c.ky_hieu, c.vi_tri, c.loai, tt.don || '']));
    const tu = M.toiUuCay(cat, { cay: tt.cay || 5800, hao_dau: tt.hao_dau === undefined ? 10 : tt.hao_dau, mach: tt.mach === undefined ? 12 : tt.mach });
    const t2 = [['Mã thanh', 'Tên thanh', 'Màu', 'Cây số', 'Dài cây', 'Các đoạn cắt (mm — ký hiệu cửa)', 'Dư (mm)', 'Sử dụng %']];
    tu.forEach((c) => t2.push([c.ma, c.ten, c.mau, c.so_cay, c.cay, c.doan.map((d) => d.dai + ' (' + d.ky_hieu + ')').join(' + ') + (c.qua_dai ? '  ⚠ dài hơn cây' : ''), c.du, c.dung_pt]));
    const tong_cay = {};
    tu.forEach((c) => { tong_cay[c.ma + ' ' + c.ten] = (tong_cay[c.ma + ' ' + c.ten] || 0) + 1; });
    t2.push([]); t2.push(['Tổng số cây cần lấy']);
    Object.keys(tong_cay).forEach((k) => t2.push([k, '', '', tong_cay[k], tt.cay || 5800]));
    const t3 = [['Ký hiệu cửa', 'Tên kính', 'Loại kính', 'Rộng (mm)', 'Cao (mm)', 'Số tấm', 'Vị trí', 'm²']];
    (bo || []).forEach((b) => (b.boc_tach && b.boc_tach.kinh || []).forEach((k) => t3.push([b.ky_hieu || '', k.ten, k.loai, k.rong, k.cao, k.sl, M.TEN_KINH[k.kieu] || k.kieu, Math.round(k.rong * k.cao * k.sl / 1e4) / 100])));
    const t4 = [['Ký hiệu cửa', 'Mã', 'Tên phụ kiện / vật tư', 'Số lượng']];
    (bo || []).forEach((b) => {
      const ds_pk = (b.boc_tach && b.boc_tach.pk) || [];
      ds_pk.forEach((p) => t4.push([b.ky_hieu || '', p.ma, p.ten, p.sl]));
      const pk_bo = b.pk_bo || (b.cau_hinh && M.tinhPhuKienBo ? M.tinhPhuKienBo(b.cau_hinh, tt.cai_dat) : null);
      if (pk_bo && Array.isArray(pk_bo.khoa_va_phu_kien)) {
        pk_bo.khoa_va_phu_kien.forEach((p) => {
          if (!ds_pk.some((x) => x.ma === p.ma)) t4.push([b.ky_hieu || '', p.ma, p.ten, p.sl]);
        });
      }
    });
    return [
      { ten: 'Cat nhom', dong: t1, rong: [6, 14, 26, 10, 18, 10, 10, 10, 14, 14, 18, 16] },
      { ten: 'Toi uu cay', dong: t2, rong: [14, 26, 10, 8, 10, 70, 10, 10] },
      { ten: 'Kinh', dong: t3, rong: [14, 26, 18, 11, 11, 8, 14, 8] },
      { ten: 'Phu kien', dong: t4, rong: [14, 14, 34, 10] },
    ];
  };
  M.xlsxCat = function (bo, tt) { return M.xlsx(M.trangCat(bo, tt)); };

  /**
   * File Excel Báo giá gửi khách (.xlsx): Sheet 1 "Bao gia cua nhom", Sheet 2 "Bang ke phu kien".
   * ds = danh sách bộ cửa ; bg = cấu hình báo giá ; tt = {khach, cong_trinh, ngay, cai_dat}
   */
  M.trangBaoGia = function (ds, bg, tt) {
    bg = Object.assign({ cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989', vat: 0, ghi_chu: '' }, bg || {});
    tt = tt || {};
    const cd = tt.cai_dat || { bao_gia: bg };
    const kt = Object.assign({ website: 'Ctgdoors.vn', mau_nhom: 'Xám đá (Ghi sần)' }, cd.khung_ten || {});
    const b = M.bangBaoGia ? M.bangBaoGia(ds || [], bg, cd) : { dong: [], dien_tich: 0, tong: 0, vat_pt: 0, vat: 0, tong_vat: 0 };
    const th_pk = M.tongHopPhuKienVaNhom ? M.tongHopPhuKienVaNhom(ds || [], cd) : { phu_kien: [] };
    const tong_sl = b.dong.reduce((a, x) => a + (x.sl || 1), 0);
    const tong_cuoi = b.vat_pt > 0 ? b.tong_vat : b.tong;
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const khach = tt.khach || cd.bao_gia_khach || 'Quý khách hàng';
    const cong_trinh = tt.cong_trinh || cd.bao_gia_cong_trinh || '';
    const t1 = [
      [bg.cong_ty || 'CTG WINDOWS & DOOR', '', '', 'BẢNG BÁO GIÁ CỬA NHÔM KÍNH — ' + (bg.cong_ty || 'CTG WINDOWS & DOOR'), '', '', '', '', '', '', '', 'Ngày báo giá:', ngay, ''],
      ['Địa chỉ: ' + (bg.dia_chi || ''), '', '', 'Khách hàng: ' + khach, '', '', 'Công trình: ' + cong_trinh, '', '', '', '', 'Hotline/Zalo:', bg.dien_thoai || '0944.886.989', 'Web: ' + (kt.website || 'Ctgdoors.vn')],
      ['STT', 'Ký hiệu', 'Vị trí lắp đặt', 'Mô tả quy cách & Chiều mở', 'Hệ nhôm & Màu sắc', 'Loại kính', 'Phụ kiện khoá · bản lề đồng bộ', 'Rộng (mm)', 'Cao (mm)', 'SL (bộ)', 'Diện tích (m²)', 'Đơn giá / m² (đ)', 'Phụ kiện / bộ (đ)', 'Thành tiền (đ)'],
    ];
    b.dong.forEach((x) => {
      const chieu = x.chieu_mo ? (' — ' + String(x.chieu_mo).replace(/\s*\(nhìn từ[^)]*\)/gi, '')) : '';
      const he_dep = M.lamDepTenHe ? M.lamDepTenHe(x.he_nhom) : (x.he_nhom || '');
      const kinh_dep = M.lamDepTenKinh ? M.lamDepTenKinh(x.kinh) : (x.kinh || '');
      const sl = x.sl || 1;
      const pk_bo = x.pk_chi_tiet && x.pk_chi_tiet.tien_ban ? Math.round(x.pk_chi_tiet.tien_ban / sl) : 0;
      t1.push([
        x.stt,
        x.ky_hieu || '',
        x.vi_tri || '',
        (x.mo_ta || '') + chieu + (x.ghi_chu ? ' (' + x.ghi_chu + ')' : ''),
        he_dep + (kt.mau_nhom ? ' · Màu: ' + kt.mau_nhom : ''),
        kinh_dep,
        x.phu_kien || '',
        x.rong || 0,
        x.cao || 0,
        sl,
        x.dien_tich || 0,
        x.don_gia_m2 || 0,
        pk_bo,
        x.thanh_tien || 0,
      ]);
    });
    t1.push(['', '', '', 'CỘNG TIỀN CỬA & PHỤ KIỆN ĐỒNG BỘ', '', '', '', '', '', tong_sl, b.dien_tich, '', '', b.tong]);
    if (b.vat_pt > 0) {
      t1.push(['', '', '', 'Thuế GTGT (VAT ' + b.vat_pt + '%)', '', '', '', '', '', '', '', '', '', b.vat]);
    }
    t1.push(['', '', '', 'TỔNG CỘNG THANH TOÁN (VNĐ)', '', '', '', '', '', tong_sl, b.dien_tich, '', '', tong_cuoi]);
    if (M.docSoTien && tong_cuoi > 0) {
      t1.push(['', '', '', 'Bằng chữ: ' + M.docSoTien(tong_cuoi)]);
    }
    if (bg.ghi_chu) {
      t1.push(['', '', '', 'Ghi chú: ' + bg.ghi_chu]);
    }
    const t2 = [
      ['STT', 'Mã PK', 'Tên Phụ kiện · Khoá · Bản lề · Vật tư đồng bộ', 'ĐVT', 'Số lượng', 'Dùng cho cửa', 'Đơn giá (đ)', 'Thành tiền (đ)'],
    ];
    (th_pk.phu_kien || []).forEach((p, idx) => {
      t2.push([idx + 1, p.ma || '', p.ten || '', p.dvt || 'bộ', p.sl || 0, (p.cua || []).join(', '), p.gia_ban || 0, p.tien_ban || 0]);
    });
    return [
      { ten: 'Bao gia cua nhom', dong: t1, rong: [6, 10, 16, 38, 28, 20, 36, 11, 11, 9, 13, 15, 15, 16], dau: 3 },
      { ten: 'Bang ke phu kien', dong: t2, rong: [6, 12, 38, 10, 10, 22, 15, 16], dau: 1 },
    ];
  };
  M.xlsxBaoGia = function (ds, bg, tt) { return M.xlsx(M.trangBaoGia(ds, bg, tt)); };

  // ------------------------------------------------------------------ bản vẽ kỹ thuật theo Khung tên & bản vẽ sản xuất (HTML in A4)
  /** Dịch tên màu nhôm tiếng Trung/Anh của WindoorCraft sang tiếng Việt thân thiện */
  M.dichMauNhom = function (s) {
    s = String(s || '').trim();
    if (!s) return '';
    const TU_DIEN = [
      [/闪光砂灰|砂灰|深灰|铁灰|灰/g, 'Xám đá (Ghi sần)'],
      [/咖啡|古铜|棕/g, 'Nâu cà phê'],
      [/瓷泳白|象牙白|白色|白/g, 'Trắng sứ'],
      [/亚黑|マットブラック|黑色|黑/g, 'Đen tuyền'],
      [/香槟|金/g, 'Vàng sâm panh'],
      [/木纹|红木|柚木|黄花梨/g, 'Vân gỗ'],
      [/银/g, 'Trắng bạc'],
    ];
    let kq = s;
    TU_DIEN.forEach((p) => { if (p[0].test(kq)) kq = p[1]; });
    return kq;
  };
  /** Ảnh Logo CTG WINDOWS & DOOR dạng Data URL (ưu tiên logo người dùng tải lên, mặc định là вектор CTG sắc nét) */
  M.logoDataUrl = function (cd) {
    const kt = (cd && cd.khung_ten) || {};
    const luu = kt.logo_url || kt.logo || '';
    if (luu && /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)/i.test(String(luu))) return String(luu);
    if (M.LOGO_CTG_DATA) return M.LOGO_CTG_DATA;
    const bg = (cd && cd.bao_gia) || {};
    const cty = String(bg.cong_ty || 'CTG WINDOWS & DOOR').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const web = String(kt.website || 'Ctgdoors.vn').replace(/[&<>"]/g, '');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 88" width="260" height="88">' +
      '<rect x="2" y="4" width="76" height="80" rx="12" fill="#0a2540"/>' +
      '<rect x="12" y="14" width="56" height="44" rx="4" fill="none" stroke="#38bdf8" stroke-width="2.6"/>' +
      '<line x1="40" y1="14" x2="40" y2="58" stroke="#38bdf8" stroke-width="2.2"/>' +
      '<line x1="12" y1="30" x2="68" y2="30" stroke="#38bdf8" stroke-width="2"/>' +
      '<text x="40" y="76" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="900" font-size="16" fill="#ffffff" letter-spacing="1.5">CTG</text>' +
      '<text x="88" y="30" font-family="Segoe UI,Arial,sans-serif" font-weight="900" font-size="15" fill="#0a2540">' + cty + '</text>' +
      '<text x="88" y="50" font-family="Segoe UI,Arial,sans-serif" font-weight="700" font-size="10.5" fill="#0052cc">CỬA NHÔM KÍNH CAO CẤP</text>' +
      '<text x="88" y="70" font-family="Segoe UI,Arial,sans-serif" font-weight="700" font-size="11.5" fill="#1e293b">Web: ' + web + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  };
  /**
   * Việt hoá trực tiếp trang In (/printer) của WindoorCraft sang Khung tên CTG WINDOWS & DOOR (Ctgdoors.vn).
   * Sửa ngay trên DOM của báo cáo Stimulsoft và cả trong iframe khi bấm In.
   */
  M.vietHoaDomTrangIn = function (doc, cd, buoc) {
    if (!doc || !doc.querySelectorAll) return 0;
    cd = cd || {};
    const bg = Object.assign({ cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989' }, cd.bao_gia || {});
    const kt = Object.assign({ website: 'Ctgdoors.vn', phu_de: 'KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN', mau_nhom: 'Xám đá (Ghi sần)' }, cd.khung_ten || {});
    if (bg.cong_ty === 'MỘT NHÀ DESIGN & BUILD') bg.cong_ty = 'CTG WINDOWS & DOOR';
    if (/^motnha\.vn$/i.test(kt.website || '')) kt.website = 'Ctgdoors.vn';
    const khach = cd.bao_gia_khach || '';
    const cong_trinh = cd.bao_gia_cong_trinh || '';
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const logoUrl = M.logoDataUrl({ bao_gia: bg, khung_ten: kt });
    let dem = 0;

    // 1. Thay đoạn lưu ý tiếng Anh màu đỏ (1.Please check the size...)
    const dsLuuY = doc.querySelectorAll('td, div, p, span');
    for (let i = 0; i < dsLuuY.length; i++) {
      const el = dsLuuY[i];
      if (el.closest && el.closest('#mnwd-bar-in')) continue;
      if (!buoc && el.getAttribute('data-mnwd-cell') === 'luu_y') continue;
      if (el.querySelector && el.querySelector('table, td')) continue;
      const txt = (el.textContent || '').trim();
      if (/Please\s*check\s*the\s*size/i.test(txt)) {
        let coCon = false;
        const con = el.querySelectorAll ? el.querySelectorAll('div, p, span') : [];
        for (let j = 0; j < con.length; j++) {
          if (/Please\s*check\s*the\s*size/i.test(con[j].textContent || '') && /After\s*confirmed|by\s*client/i.test(con[j].textContent || '')) { coCon = true; break; }
        }
        if (coCon) continue;
        el.setAttribute('data-mnwd-cell', 'luu_y');
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<div style="font-size:9.5px;line-height:1.34;color:#b91c1c;text-align:left;padding:2px 3px;font-family:\'Segoe UI\',Arial,sans-serif;word-break:break-word">' +
          '<b>Lưu ý xác nhận:</b><br>' +
          '1. Quý khách vui lòng kiểm tra kỹ kích thước, số lượng, hệ nhôm, màu sắc, loại kính và chiều mở.<br>' +
          '2. Báo ngay cho <b>' + e(bg.cong_ty) + '</b> nếu cần điều chỉnh trước khi sản xuất.<br>' +
          '3. Sau khi chốt sản xuất, chi phí sửa đổi phát sinh tính theo thực tế.' +
          '</div>';
        dem++;
      } else if (/^(and opening direction\.?|2\.\s*Please notify us.*|update\.?|3\.\s*After confirmed.*|production,\s*extra charge.*|be required to modify.*|by client\.?)$/i.test(txt)) {
        if (!el.children || !el.children.length) { el.textContent = ''; el.style.display = 'none'; dem++; }
      }
    }

    // 2. Dịch và thay các ô chữ trong Khung tên & Bảng thông số kỹ thuật
    const NHAN = {
      'win no/count': 'Ký hiệu / SL',
      'win no': 'Ký hiệu',
      'window no': 'Ký hiệu',
      'size': 'Kích thước (mm)',
      'profile': 'Hệ nhôm',
      'color': 'Màu nhôm',
      'location': 'Vị trí lắp',
      'note': 'Ghi chú',
      'glass': 'Loại kính',
      'net': 'Lưới muỗi',
      'hardware': 'Phụ kiện',
      'hinge': 'Bản lề',
      'frame': 'Khung bao',
      'width': 'Rộng (mm)',
      'height': 'Cao (mm)',
      'area': 'Diện tích (m²)',
      'qty': 'Số lượng',
      'quantity': 'Số lượng',
      'count': 'Số lượng',
      'unit price': 'Đơn giá',
      'price': 'Đơn giá',
      'amount': 'Thành tiền',
      'total amount': 'Tổng tiền',
      'total area': 'Tổng diện tích',
      'remark': 'Ghi chú',
      'confirmlist': 'Mẫu bản in',
      'confirm report': 'Khung tên Ngang (1 bộ/tờ)',
      'confirm report portrait': 'Khung tên Dọc (1 bộ/tờ)',
      'confirm report portrait (2)': 'Báo giá & Bản vẽ Dọc',
      'confirm report(2pic)': 'Khung tên Ngang (2 bộ/tờ)',
      'confirm report(3pic)': 'Khung tên Ngang (3 bộ/tờ)',
      'site image': 'Hiện ảnh công trình',
    };
    const dsO = doc.querySelectorAll('td, th, div, span, p, b, font, label');
    const oDiaChi = [];
    for (let i = 0; i < dsO.length; i++) {
      const el = dsO[i];
      if (el.closest && el.closest('#mnwd-bar-in')) continue;
      if (el.getAttribute('data-mnwd-cell') === 'luu_y') continue;
      const loaiO = el.getAttribute('data-mnwd-cell') || '';
      if (!buoc && el.getAttribute('data-mnwd-vi') === '1') {
        if (loaiO === 'address') oDiaChi.push(el);
        continue;
      }
      if (el.querySelector && el.querySelector('table, tr, td, th, img, svg, canvas, input, select, textarea, button')) continue;
      let coKhoiCon = false;
      for (let j = 0; j < (el.children ? el.children.length : 0); j++) {
        const tg = el.children[j].tagName;
        if (tg !== 'BR' && tg !== 'B' && tg !== 'STRONG' && tg !== 'I' && tg !== 'SPAN' && tg !== 'SMALL') { coKhoiCon = true; break; }
        if (tg === 'SPAN' && el.children.length > 1 && !loaiO) { coKhoiCon = true; break; }
      }
      if (coKhoiCon && !loaiO) continue;
      const raw = (el.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
      if (!raw && !loaiO) continue;

      if (loaiO === 'address' || /^Address\s*:(.*)$/i.test(raw)) {
        const v = loaiO === 'address' ? '' : (RegExp.$1 || '').trim();
        el.setAttribute('data-mnwd-cell', 'address');
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<div style="font-family:\'Segoe UI\',Arial,sans-serif;line-height:1.28;text-align:center;padding:1px 2px">' +
          '<b style="color:#0a2540;font-size:11px;display:block">' + e(bg.cong_ty) + '</b>' +
          '<span style="font-size:9.8px;color:#1e293b;display:block">Đ/c: ' + e(v || bg.dia_chi) + '</span>' +
          (kt.website ? '<b style="font-size:9.8px;color:#0052cc;display:block">Web: ' + e(kt.website) + '</b>' : '') +
          '</div>';
        oDiaChi.push(el);
        dem++;
        continue;
      }
      if (loaiO === 'customer' || /^Customer\s*:(.*)$/i.test(raw)) {
        const v = loaiO === 'customer' ? khach : ((RegExp.$1 || '').trim() || khach);
        el.setAttribute('data-mnwd-cell', 'customer');
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<b>Khách hàng:</b> ' + e(v);
        dem++;
        continue;
      }
      if (loaiO === 'tel' || /^Tel\s*:(.*)$/i.test(raw)) {
        const v = loaiO === 'tel' ? '' : (RegExp.$1 || '').trim();
        const sdt = (!v || v === '0') ? bg.dien_thoai : v;
        el.setAttribute('data-mnwd-cell', 'tel');
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<b>Hotline:</b> ' + e(sdt);
        dem++;
        continue;
      }
      if (/^Contract\s*:(.*)$/i.test(raw)) {
        const v = (RegExp.$1 || '').trim();
        el.setAttribute('data-mnwd-cell', 'contract');
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<b>Mã đơn:</b> ' + e(v);
        dem++;
        continue;
      }
      if (loaiO === 'email' || /^Email\s*:(.*)$/i.test(raw)) {
        const v = loaiO === 'email' ? '' : (RegExp.$1 || '').trim();
        el.setAttribute('data-mnwd-cell', 'email');
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        if (cong_trinh) el.innerHTML = '<b>Công trình:</b> ' + e(cong_trinh);
        else if (v) el.innerHTML = '<b>Email:</b> ' + e(v);
        else el.innerHTML = '<b>Website:</b> ' + e(kt.website || 'Ctgdoors.vn');
        dem++;
        continue;
      }
      if (/^Date\s*:(.*)$/i.test(raw)) {
        let v = (RegExp.$1 || '').trim();
        v = v.replace(/^(\d{4})-(\d{2})-(\d{2})(?:\s+\d{2}:\d{2}(?::\d{2})?)?$/, '$3/$2/$1');
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<b>Ngày lập:</b> ' + e(v);
        dem++;
        continue;
      }
      if (/^Note\s*:(.*)$/i.test(raw)) {
        const v = (RegExp.$1 || '').trim();
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<b>Ghi chú:</b> ' + e(v);
        dem++;
        continue;
      }
      if (/^(Client|Customer)\s*signature\s*:?$/i.test(raw)) {
        el.setAttribute('data-mnwd-vi', '1');
        el.setAttribute('contenteditable', 'true');
        el.innerHTML = '<b style="color:#0a2540">KHÁCH HÀNG KÝ DUYỆT</b>';
        dem++;
        continue;
      }
      if (/^Total\s*:\s*(\d+)\s*Set\b/i.test(raw)) {
        el.setAttribute('data-mnwd-vi', '1');
        el.innerHTML = '<b>Tổng cộng: ' + RegExp.$1 + ' bộ</b>';
        dem++;
        continue;
      }
      if (/^Page\s+(\d+)\s+of\s+(\d+)$/i.test(raw)) {
        el.setAttribute('data-mnwd-vi', '1');
        el.innerHTML = '<b>Tờ: ' + RegExp.$1 + ' / ' + RegExp.$2 + '</b>';
        dem++;
        continue;
      }
      const k = raw.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(NHAN, k)) {
        el.setAttribute('data-mnwd-vi', '1');
        el.textContent = NHAN[k];
        const tdCha = el.tagName === 'TD' ? el : (el.closest ? el.closest('td') : null);
        const tdKe = tdCha && tdCha.nextElementSibling;
        if (tdKe && !(tdKe.textContent || '').trim()) {
          if (k === 'hardware') { tdKe.textContent = kt.phu_kien || 'Đồng bộ: Khoá, tay nắm, chốt'; tdKe.setAttribute('contenteditable', 'true'); tdKe.setAttribute('data-mnwd-vi', '1'); }
          else if (k === 'hinge') { tdKe.textContent = 'Bản lề đồng bộ chính hãng'; tdKe.setAttribute('contenteditable', 'true'); tdKe.setAttribute('data-mnwd-vi', '1'); }
        }
        dem++;
        continue;
      }
      if (/^([A-Za-z0-9_.-]+)\s*\/\s*(\d+)\s*Set$/i.test(raw)) {
        el.setAttribute('data-mnwd-vi', '1');
        el.innerHTML = '<b>' + e(RegExp.$1) + '</b> / <b>' + RegExp.$2 + ' bộ</b>';
        dem++;
        continue;
      }
      if (/\b(\d+)\s*Set\b/i.test(raw) && raw.length < 40) {
        el.setAttribute('data-mnwd-vi', '1');
        el.textContent = raw.replace(/\b(\d+)\s*Set\b/gi, '$1 bộ');
        dem++;
      }
      if (/[\u4e00-\u9fff]/.test(el.textContent || '')) {
        const dich = M.dichMauNhom(el.textContent);
        if (dich !== el.textContent) { el.setAttribute('data-mnwd-vi', '1'); el.textContent = dich; dem++; }
      }
    }

    // 3. Thay biểu tượng bánh răng / logo mặc định trong Khung tên bằng Logo CTG WINDOWS & DOOR
    const thayImg = (img) => {
      if (!img) return;
      if (!buoc && img.getAttribute('data-mnwd-logo') === '1' && img.getAttribute('src') === logoUrl) return;
      img.setAttribute('src', logoUrl);
      img.removeAttribute('srcset');
      img.setAttribute('data-mnwd-logo', '1');
      img.style.cssText = 'width:100% !important;max-width:146px !important;max-height:72px !important;height:auto !important;object-fit:contain !important;display:block !important;margin:2px auto !important;';
      dem++;
    };
    const laAnhNho = (im) => {
      if (!im) return false;
      const r = im.getBoundingClientRect ? im.getBoundingClientRect() : { width: 0, height: 0 };
      if (r.width > 240 || r.height > 200) return false;
      return true;
    };
    oDiaChi.forEach((elAddr) => {
      const td = elAddr.closest ? elAddr.closest('td') : null;
      const tr = td && td.parentElement;
      let daThay = false;
      if (tr) {
        const imgsCungHang = tr.querySelectorAll ? tr.querySelectorAll('img') : [];
        for (let m = 0; m < imgsCungHang.length; m++) {
          if (laAnhNho(imgsCungHang[m])) { thayImg(imgsCungHang[m]); daThay = true; break; }
        }
      }
      if (!daThay && tr && tr.parentElement) {
        let prev = tr.previousElementSibling;
        let buocLui = 0;
        while (prev && buocLui < 4) {
          const imgs = prev.querySelectorAll ? prev.querySelectorAll('img') : [];
          for (let m = imgs.length - 1; m >= 0; m--) {
            if (laAnhNho(imgs[m])) { thayImg(imgs[m]); daThay = true; break; }
          }
          if (daThay) break;
          const svgs = prev.querySelectorAll ? prev.querySelectorAll('svg') : [];
          if (svgs.length) {
            const p = svgs[svgs.length - 1].parentElement;
            if (p) { p.innerHTML = '<img data-mnwd-logo="1" src="' + logoUrl + '" style="width:100%;max-width:146px;max-height:72px;object-fit:contain;display:block;margin:2px auto">'; dem++; daThay = true; break; }
          }
          prev = prev.previousElementSibling;
          buocLui++;
        }
      }
      if (!daThay && elAddr. getBoundingClientRect) {
        const rA = elAddr.getBoundingClientRect();
        if (rA.width > 0) {
          const allImgs = doc.querySelectorAll('img');
          for (let k = 0; k < allImgs.length; k++) {
            const im = allImgs[k];
            if (im.closest && im.closest('#mnwd-bar-in')) continue;
            const rI = im.getBoundingClientRect();
            if (rI.width >= 20 && rI.width <= 220 && Math.abs((rI.left + rI.right) / 2 - (rA.left + rA.right) / 2) < 220 && rI.top <= rA.bottom + 20 && rA.top - rI.top < 220) {
              thayImg(im);
            }
          }
        }
      }
    });
    const dsImg = doc.querySelectorAll('img[data-mnwd-logo="1"], img[alt*="logo" i], img[src*="logo" i], img[src*="company" i], img[src*="avatar" i]');
    for (let i = 0; i < dsImg.length; i++) {
      const im = dsImg[i];
      if (im.closest && im.closest('#mnwd-bar-in')) continue;
      thayImg(im);
    }
    return dem;
  };
  /** bo = [{ky_hieu, so_luong, vi_tri, ghi_chu, mo_ta, he_nhom, kinh, rong, cao, anh (dataURL), boc_tach}] */
  /** Hình SVG → ảnh (data URI): trình duyệt vẽ như một tấm ảnh, mã lạ trong SVG không bao giờ chạy */
  M.anhSvg = function (svg) { svg = String(svg || ''); return /^<svg[\s>]/.test(svg) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.indexOf('xmlns=') < 0 ? svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"') : svg) : ''; };
  M.htmlBanVe = function (bo, tt) {
    tt = tt || {};
    const kt = Object.assign({
      phu_de: 'KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN',
      website: 'Ctgdoors.vn',
      nguoi_ve: 'Phòng Kỹ thuật',
      nguoi_kiem: 'Quản lý Kỹ thuật',
      mau_nhom: 'Xám đá (Ghi sần)',
      phu_kien: 'Đồng bộ chính hãng',
      luu_y: '1. Quý khách vui lòng kiểm tra kỹ kích thước, số lượng, hệ nhôm, màu sắc, loại kính và quy cách mở.\n2. Mọi thay đổi xin báo trước khi xưởng tiến hành cắt nhôm sản xuất.',
      logo: '',
    }, tt.khung_ten || {});
    if (/^motnha\.vn$/i.test(kt.website || '')) kt.website = 'Ctgdoors.vn';
    const ten_cty = (!tt.cong_ty || tt.cong_ty === 'MỘT NHÀ DESIGN & BUILD') ? 'CTG WINDOWS & DOOR' : tt.cong_ty;
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so = (v) => (typeof v === 'number' ? String(Math.round(v * 10) / 10).replace('.', ',') : e(v));
    const ngay_lap = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const tong_bo = (bo || []).reduce((a, b) => a + (Number(b.so_luong) || 1), 0);
    const tong_m2 = Math.round((bo || []).reduce((a, b) => a + ((Number(b.rong) || 0) * (Number(b.cao) || 0) * (Number(b.so_luong) || 1)) / 1e6, 0) * 100) / 100;
    const logo_svg_raw = '<svg viewBox="0 0 56 56" width="48" height="48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="56" height="56" rx="10" fill="#0a2540"/><rect x="9" y="8" width="38" height="28" rx="3" stroke="#38bdf8" stroke-width="2.2"/><line x1="28" y1="8" x2="28" y2="36" stroke="#38bdf8" stroke-width="2"/><line x1="9" y1="19" x2="47" y2="19" stroke="#38bdf8" stroke-width="1.8"/><text x="28" y="50" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="900" font-size="13" fill="#fff" letter-spacing="1">CTG</text></svg>';
    const logo_mac_dinh = '<img class="logo-img" src="' + (M.LOGO_CTG_DATA || M.anhSvg(logo_svg_raw)) + '" alt="CTG">';
    const logo_html = kt.logo && /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(String(kt.logo)) ? '<img class="logo-img" src="' + kt.logo + '">' : logo_mac_dinh;
    const luu_y_html = e(kt.luu_y).replace(/\r?\n/g, '<br>');
    const trang = (bo || []).map((b, i) => {
      const bt = b.boc_tach || { nhom: [], kinh: [], pk: [] };
      const mau_raw = (bt.nhom[0] && bt.nhom[0].mau) || '';
      const mau_vn = M.dichMauNhom(mau_raw) || kt.mau_nhom || 'Xám đá (Ghi sần)';
      const pk_bo = b.pk_bo || (b.cau_hinh && M.tinhPhuKienBo ? M.tinhPhuKienBo(b.cau_hinh, tt.cai_dat) : null);
      const pk_tom_tat = b.phu_kien || (pk_bo && pk_bo.tom_tat) || (bt.pk && bt.pk.length ? bt.pk.slice(0, 3).map((p) => p.ten).join(', ') : (kt.phu_kien || 'Đồng bộ chính hãng'));
      const kinh_tom_tat = b.kinh || (bt.kinh[0] && (bt.kinh[0].ten || bt.kinh[0].loai)) || 'Theo tiêu chuẩn hệ';
      const he_dep = (M.lamDepTenHe ? M.lamDepTenHe(b.he_nhom, b.cau_hinh) : b.he_nhom) || '';
      const dt_bo = Math.round(((Number(b.rong) || 0) * (Number(b.cao) || 0) * (Number(b.so_luong) || 1)) / 1e4) / 100;
      const co_anh = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(String(b.anh || ''));
      const svg_str = b.svg || (b.cau_hinh && M.veSvg && M.tinh && M.chuanHoa ? M.veSvg(M.tinh(M.chuanHoa(b.cau_hinh), { khung: 45, do: 38 }, { chia_deu: 'tim' }), { rong: 520, cao_max: 380, co_kt: true }) : '');
      const co_svg = !!M.anhSvg(svg_str);
      const hinh_html = (co_anh ? '<img src="' + b.anh + '" class="anh-wc">' : '') + (co_svg ? '<img src="' + e(M.anhSvg(svg_str)) + '" class="anh-svg">' : '') + (!co_anh && !co_svg ? '<i>(chưa có hình)</i>' : '');
      const nhom = bt.nhom.map((t, j) => '<tr><td>' + (j + 1) + '</td><td><b>' + e(t.ma) + '</b></td><td>' + e(t.ten) + '</td><td>' + e(M.tenThanh(t.loai)) + '</td><td class="r"><b>' + so(t.dai) + '</b></td><td class="c">' + t.sl + '</td><td class="c">' + e(t.goc1) + '° / ' + e(t.goc2) + '°</td><td>' + e(M.viTriVN(t.vi_tri)) + '</td></tr>').join('');
      const kinh = bt.kinh.map((k) => '<tr><td>' + e(k.ten) + '</td><td>' + e(k.loai) + '</td><td class="r">' + so(k.rong) + ' × ' + so(k.cao) + '</td><td class="c">' + k.sl + '</td><td>' + e(M.TEN_KINH[k.kieu] || k.kieu) + '</td></tr>').join('');
      const ds_pk_gop = (bt.pk || []).slice();
      if (pk_bo && Array.isArray(pk_bo.khoa_va_phu_kien)) {
        pk_bo.khoa_va_phu_kien.forEach((p) => { if (!ds_pk_gop.some((x) => x.ma === p.ma)) ds_pk_gop.push({ ma: p.ma, ten: p.ten, sl: p.sl }); });
      }
      const pk = ds_pk_gop.map((p) => '<tr><td>' + e(p.ma) + '</td><td>' + e(p.ten) + '</td><td class="c">' + so(p.sl) + '</td></tr>').join('');
      return '<section class="trang" data-hinh="' + (co_svg && co_anh ? 'ca-hai' : co_svg ? 'chi-svg' : 'chi-wc') + '">' +
        '<div class="dau"><div><b data-sync="cty" contenteditable="true">' + e(ten_cty) + '</b> — BẢN VẼ SẢN XUẤT</div><div>Đơn: <b data-sync="don" contenteditable="true">' + e(tt.don || '') + '</b>' + (tt.cong_trinh ? ' · <span data-sync="ctr" contenteditable="true">' + e(tt.cong_trinh) + '</span>' : '') + ' · Trang ' + (i + 1) + '/' + bo.length + '</div></div>' +
        '<div class="khung-chinh">' +
          '<div class="vung-trai">' +
            '<div class="tieu-cua"><span class="ky-lon" contenteditable="true">' + e(b.ky_hieu || ('C' + (i + 1))) + '</span><span class="ten-cua" contenteditable="true">' + e(b.mo_ta || 'Bộ cửa nhôm kính') + (he_dep ? ' — ' + e(he_dep) : '') + '</span><span class="kt-lon">' + so(b.rong) + ' × ' + so(b.cao) + ' mm (' + (b.so_luong || 1) + ' bộ)</span></div>' +
            '<div class="tt"><div class="ky">' + e(b.ky_hieu || '') + '</div><div><b>' + e(b.mo_ta || '') + '</b><br>Hệ nhôm: ' + e(he_dep) + (b.kinh ? ' · Kính: ' + e(b.kinh) : '') + '<br>Kích thước phủ bì: <b>' + so(b.rong) + ' × ' + so(b.cao) + ' mm</b> · Số bộ: <b>' + (b.so_luong || 1) + '</b>' + (b.vi_tri ? ' · Vị trí: ' + e(b.vi_tri) : '') + (b.ghi_chu ? '<br>Ghi chú: ' + e(b.ghi_chu) : '') + '</div></div>' +
            '<div class="hinh">' + hinh_html + '</div>' +
            '<table class="bang-ts"><tbody>' +
              '<tr><th>Ký hiệu / Số lượng</th><td contenteditable="true"><b>' + e(b.ky_hieu || '—') + '</b> · <b>' + (b.so_luong || 1) + ' bộ</b> (' + so(dt_bo) + ' m²)</td><th>Loại kính</th><td contenteditable="true">' + e(kinh_tom_tat) + '</td></tr>' +
              '<tr><th>Kích thước (R × C)</th><td contenteditable="true"><b>' + so(b.rong) + ' × ' + so(b.cao) + ' mm</b></td><th>Phụ kiện</th><td contenteditable="true">' + e(pk_tom_tat) + '</td></tr>' +
              '<tr><th>Hệ nhôm</th><td contenteditable="true">' + e(he_dep || 'Theo thiết kế') + '</td><th>Màu nhôm</th><td data-sync="mau" contenteditable="true">' + e(mau_vn) + '</td></tr>' +
              '<tr><th>Vị trí lắp đặt</th><td contenteditable="true">' + e(b.vi_tri || 'Theo mặt bằng') + '</td><th>Ghi chú bộ cửa</th><td contenteditable="true">' + e(b.ghi_chu || 'Kích thước phủ bì khung') + '</td></tr>' +
            '</tbody></table>' +
          '</div>' +
          '<aside class="khung-ten">' +
            '<div class="kt-dau"><div class="kt-logo" onclick="chonLogo()" title="Bấm để đổi Logo công ty">' + logo_html + '</div><div class="kt-cty"><b data-sync="cty" contenteditable="true">' + e(ten_cty) + '</b><div class="kt-phu" data-sync="phude" contenteditable="true">' + e(kt.phu_de) + '</div></div></div>' +
            '<div class="kt-lien-he"><div>Đ/c: <span data-sync="dc" contenteditable="true">' + e(tt.dia_chi || '105C Tô Hiệu, TP Sơn La') + '</span></div><div>ĐT: <b data-sync="dt" contenteditable="true">' + e(tt.dien_thoai || '0944.886.989') + '</b>' + (kt.website ? ' · Web: <b data-sync="web" contenteditable="true">' + e(kt.website) + '</b>' : '') + '</div></div>' +
            '<div class="kt-muc"><div class="kt-nhan">HẠNG MỤC BẢN VẼ</div><div class="kt-gia-tri dam" data-sync="hangmuc" contenteditable="true">BẢN VẼ KỸ THUẬT &amp; XÁC NHẬN SẢN XUẤT</div></div>' +
            '<div class="kt-bang">' +
              '<div class="kt-dong"><span>Khách hàng / CĐT:</span><b data-sync="khach" contenteditable="true">' + e(tt.khach || '………………………………') + '</b></div>' +
              '<div class="kt-dong"><span>Công trình / Đ/c:</span><b data-sync="ctr" contenteditable="true">' + e(tt.cong_trinh || '………………………………') + '</b></div>' +
              '<div class="kt-dong"><span>Mã đơn / HĐ:</span><b data-sync="don" contenteditable="true">' + e(tt.don || '') + '</b></div>' +
              '<div class="kt-dong"><span>Ngày lập:</span><b data-sync="ngay" contenteditable="true">' + e(ngay_lap) + '</b></div>' +
              '<div class="kt-dong"><span>Người thiết kế:</span><span data-sync="nguoive" contenteditable="true">' + e(kt.nguoi_ve) + '</span></div>' +
              '<div class="kt-dong"><span>Kiểm duyệt:</span><span data-sync="nguoikiem" contenteditable="true">' + e(kt.nguoi_kiem) + '</span></div>' +
            '</div>' +
            '<div class="kt-luu-y"><div class="kt-nhan">LƯU Ý XÁC NHẬN SẢN XUẤT</div><div class="nd-luu-y" data-sync="luuy" contenteditable="true">' + luu_y_html + '</div></div>' +
            '<div class="kt-ky"><div class="o-ky"><b>ĐƠN VỊ THIẾT KẾ / SX</b><small>(Ký, ghi rõ họ tên)</small></div><div class="o-ky"><b>KHÁCH HÀNG DUYỆT</b><small>(Ký xác nhận kích thước)</small></div></div>' +
            '<div class="kt-chan"><span>Tổng đơn: <b>' + tong_bo + ' bộ</b> (' + so(tong_m2) + ' m²)</span><span>Tờ: <b>' + (i + 1) + ' / ' + bo.length + '</b></span></div>' +
          '</aside>' +
        '</div>' +
        '<div class="chi-tiet-sx">' +
          '<h3>Thanh nhôm (cho ' + (b.so_luong || 1) + ' bộ)</h3><table><thead><tr><th>#</th><th>Mã</th><th>Tên thanh</th><th>Loại</th><th>Dài cắt (mm)</th><th>SL</th><th>Góc cắt</th><th>Vị trí</th></tr></thead><tbody>' + nhom + '</tbody></table>' +
          '<div class="hai"><div><h3>Kính</h3><table><thead><tr><th>Tên</th><th>Loại</th><th>Rộng × Cao</th><th>SL</th><th>Vị trí</th></tr></thead><tbody>' + kinh + '</tbody></table></div>' +
          '<div><h3>Phụ kiện / vật tư</h3><table><thead><tr><th>Mã</th><th>Tên</th><th>SL</th></tr></thead><tbody>' + pk + '</tbody></table></div></div>' +
          '<div class="ky-ten"><div>Người lập</div><div>Tổ cắt</div><div>Tổ lắp</div><div>KCS</div></div>' +
        '</div>' +
      '</section>';
    }).join('');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Bản vẽ kỹ thuật ' + e(tt.don || '') + '</title><style id="st-page">@page{size:A4 landscape;size:landscape;margin:0}</style><style>' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;color-adjust:exact!important}body{font:11.5px/1.4 "Segoe UI",Arial,sans-serif;color:#1c2733;margin:0;padding:52px 14px 20px;background:#eef2f7}' +
      '.thanh-cc{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 16px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(0,0,0,.2)}' +
      '.thanh-cc b{font-size:13px;margin-right:4px}.thanh-cc .gian{flex:1}.thanh-cc .goi-y{font-size:11.5px;opacity:.88}' +
      '.thanh-cc button{height:28px;padding:0 11px;border:1px solid rgba(255,255,255,.35);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 12px "Segoe UI",sans-serif;cursor:pointer}' +
      '.thanh-cc button:hover{background:rgba(255,255,255,.24)}.thanh-cc button.chon{background:#fff;color:#0a2540;border-color:#fff}' +
      '.thanh-cc button.nut-in{background:#27ae60;border-color:#27ae60;color:#fff;padding:0 14px}' +
      '[contenteditable="true"]:hover{outline:1px dashed #2980b9;background:rgba(235,245,255,.5);cursor:text}[contenteditable="true"]:focus{outline:2px solid #0a2540;background:#fffef0}' +
      '.trang{page-break-after:always;background:#fff;margin:0 auto 20px;box-shadow:0 3px 14px rgba(16,36,64,.14)}.trang:last-child{page-break-after:auto}' +
      'body.che-do-cad .trang{width:288mm;height:198mm;padding:5mm 6mm;display:flex;flex-direction:column}' +
      'body.che-do-cad .dau,body.che-do-cad .tt,body.che-do-cad .chi-tiet-sx{display:none}' +
      'body.che-do-cad .khung-chinh{flex:1;min-height:0;border:2px solid #0a2540;display:grid;grid-template-columns:1fr 74mm}' +
      'body.che-do-cad .vung-trai{display:flex;flex-direction:column;min-height:0;border-right:2px solid #0a2540}' +
      '.tieu-cua{display:flex;align-items:center;gap:10px;padding:6px 10px;border-bottom:1.5px solid #0a2540;background:#f4f7fb!important}' +
      '.tieu-cua .ky-lon{background:#0a2540!important;color:#fff!important;font-weight:700;font-size:15px;padding:2px 10px;border-radius:4px}' +
      '.tieu-cua .ten-cua{flex:1;font-size:14px;font-weight:700;color:#0a2540}.tieu-cua .kt-lon{font-size:13px;font-weight:700;color:#1c2733}' +
      'body.che-do-cad .hinh{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden;background:#fff}' +
      'body.che-do-cad .hinh img{max-width:100%;max-height:132mm;object-fit:contain}' +
      'body.che-do-cad .hinh img.anh-wc{clip-path:inset(10% 0 0 0)}' +
      '.bang-ts{border-collapse:collapse;width:100%;border-top:1.5px solid #0a2540;font-size:11.5px}' +
      '.bang-ts th{background:#eef3f9!important;color:#0a2540;font-weight:600;padding:4px 7px;text-align:left;width:18%;border:1px solid #b9c9de}' +
      '.bang-ts td{padding:4px 8px;border:1px solid #b9c9de;width:32%}' +
      '.khung-ten{display:flex;flex-direction:column;font-size:11px;color:#1c2733;background:#fbfcfe!important}' +
      '.kt-dau{display:flex;align-items:center;gap:8px;padding:7px 8px;border-bottom:1.5px solid #0a2540;background:#eef3f9!important}' +
      '.kt-logo{flex:none;width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:8px;overflow:hidden}' +
      '.kt-logo .logo-img{max-width:48px;max-height:48px;object-fit:contain}' +
      '.kt-cty b{font-size:12.5px;color:#0a2540;display:block;line-height:1.25}.kt-phu{font-size:9.5px;color:#0052cc;font-weight:700;margin-top:2px;letter-spacing:.2px}' +
      '.kt-lien-he{padding:5px 8px;border-bottom:1px solid #b9c9de;font-size:10.5px;color:#33435a;line-height:1.4}' +
      '.kt-muc{padding:5px 8px;border-bottom:1px solid #b9c9de;text-align:center;background:#fff!important}' +
      '.kt-nhan{font-size:9.5px;font-weight:700;color:#5b6a80;letter-spacing:.4px;text-transform:uppercase}' +
      '.kt-gia-tri.dam{font-size:11.5px;font-weight:700;color:#0a2540;margin-top:1px}' +
      '.kt-bang{padding:4px 8px;border-bottom:1px solid #b9c9de;display:flex;flex-direction:column;gap:3px}' +
      '.kt-dong{display:flex;justify-content:space-between;gap:6px;border-bottom:1px dashed #e2e8f0;padding-bottom:2px}.kt-dong:last-child{border-bottom:0;padding-bottom:0}' +
      '.kt-dong>span:first-child{color:#5b6a80;flex:none}.kt-dong>b,.kt-dong>span:last-child{text-align:right;flex:1;min-width:0}' +
      '.kt-luu-y{padding:5px 8px;border-bottom:1px solid #b9c9de;background:#fff9f8!important}' +
      '.nd-luu-y{font-size:10.2px;color:#a93226;line-height:1.38;margin-top:2px}' +
      '.kt-ky{flex:1;display:grid;grid-template-columns:1fr 1fr;border-bottom:1.5px solid #0a2540;min-height:34mm}' +
      '.kt-ky .o-ky{padding:5px 4px;text-align:center;display:flex;flex-direction:column;border-right:1px solid #b9c9de}.kt-ky .o-ky:last-child{border-right:0}' +
      '.kt-ky .o-ky b{font-size:10px;color:#0a2540}.kt-ky .o-ky small{font-size:9.5px;color:#6a788c}' +
      '.kt-chan{padding:5px 8px;display:flex;justify-content:space-between;align-items:center;background:#eef3f9!important;font-size:11px;color:#0a2540}' +
      'body.che-do-sx .trang{max-width:190mm;padding:10mm}' +
      'body.che-do-sx .tieu-cua,body.che-do-sx .bang-ts,body.che-do-sx .khung-ten{display:none}' +
      '.dau{display:flex;justify-content:space-between;border-bottom:2px solid #0a2540;padding-bottom:5px;color:#0a2540}.tt{display:flex;gap:12px;align-items:center;margin:8px 0}.tt .ky{font-size:26px;font-weight:700;color:#0a2540;border:2px solid #0a2540;border-radius:6px;padding:4px 12px;min-width:60px;text-align:center}' +
      'body.che-do-sx .hinh{text-align:center;border:1px solid #d4dbe5;border-radius:6px;padding:4px;margin:6px 0}body.che-do-sx .hinh img{max-width:100%;max-height:115mm}' +
      'body.dung-svg .trang[data-hinh="ca-hai"] .anh-wc{display:none}body.dung-wc .trang[data-hinh="ca-hai"] .anh-svg{display:none}' +
      'h3{margin:10px 0 4px;font-size:12.5px;color:#0a2540}table{border-collapse:collapse;width:100%}th{background:#dce6f1!important;font-weight:600;padding:4px;text-align:left;font-size:11px}td{border-bottom:1px solid #e3e8ef;padding:3px 4px}td.r{text-align:right}td.c{text-align:center}' +
      '.hai{display:grid;grid-template-columns:1fr 1fr;gap:12px}.ky-ten{display:flex;justify-content:space-around;margin-top:22px;font-weight:600;text-align:center}.ky-ten div{min-width:90px;padding-bottom:36px}' +
      '@media print{.thanh-cc{display:none!important}html,body{width:100%;margin:0!important;padding:0!important;background:#fff!important}.trang{margin:0 auto!important;box-shadow:none!important}body.che-do-cad .trang{width:100%!important;height:100vh!important;padding:5mm 7mm!important}}' +
      '</style></head><body class="che-do-cad dung-svg">' +
      '<div class="thanh-cc">' +
        '<b>📐 Bản vẽ ' + e(ten_cty) + '</b>' +
        '<button id="btn-cad" class="chon" onclick="doiCheDo(\'cad\')">Khung tên trình ký (A4 Ngang)</button>' +
        '<button id="btn-sx" onclick="doiCheDo(\'sx\')">Bóc tách sản xuất (A4 Đứng)</button>' +
        '<button id="btn-hinh" onclick="doiHinh()">🖼 Đổi kiểu hình (Kỹ thuật CAD / Phần mềm)</button>' +
        '<button onclick="chonLogo()">🏷 Đổi Logo</button>' +
        '<input id="inp-logo" type="file" accept="image/*" style="display:none" onchange="napLogo(this)">' +
        '<span class="goi-y">💡 Bấm trực tiếp vào chữ bất kỳ trên Khung tên để sửa trước khi in</span>' +
        '<span class="gian"></span>' +
        '<button class="nut-in in" onclick="print()">🖨 In / Lưu PDF</button>' +
      '</div>' +
      trang +
      '<script>' +
      'function doiCheDo(m){document.body.classList.toggle("che-do-cad",m==="cad");document.body.classList.toggle("che-do-sx",m==="sx");document.getElementById("btn-cad").classList.toggle("chon",m==="cad");document.getElementById("btn-sx").classList.toggle("chon",m==="sx");document.getElementById("st-page").textContent=m==="cad"?"@page{size:A4 landscape;size:landscape;margin:0}":"@page{size:A4 portrait;margin:8mm}";}' +
      'function doiHinh(){var s=document.body.classList.toggle("dung-svg");document.body.classList.toggle("dung-wc",!s);}' +
      'function chonLogo(){document.getElementById("inp-logo").click();}' +
      'function napLogo(inp){var f=inp.files&&inp.files[0];if(!f)return;var r=new FileReader();r.onload=function(){document.querySelectorAll(".kt-logo").forEach(function(el){el.innerHTML=\'<img class="logo-img" src="\'+r.result+\'">\';});};r.readAsDataURL(f);}' +
      'document.addEventListener("input",function(ev){var k=ev.target&&ev.target.getAttribute&&ev.target.getAttribute("data-sync");if(!k)return;var v=ev.target.innerHTML;document.querySelectorAll(\'[data-sync="\'+k+\'"]\').forEach(function(el){if(el!==ev.target)el.innerHTML=v;});});' +
      '</script></body></html>';
  };

  /** Tem nhãn dán bộ cửa (in trên giấy A4 lưới 2 cột hoặc máy in tem): mỗi chiếc cửa 1 tem, có hình vẽ CAD thu nhỏ + chiều mở + Mã QR */
  M.htmlTem = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so = (v) => (typeof v === 'number' ? String(Math.round(v * 10) / 10).replace('.', ',') : e(v));
    const tem = [];
    (bo || []).forEach((b) => {
      const sl = Math.max(1, Number(b.so_luong) || 1);
      const f = b.cau_hinh || b;
      const svg_str = b.svg || (f && Number(f.rong || b.rong) >= 200 && Number(f.cao || b.cao) >= 200 && M.veSvg && M.tinh && M.chuanHoa ? M.veSvg(M.tinh(M.chuanHoa(Object.assign({}, f, { rong: b.rong || f.rong, cao: b.cao || f.cao }), cd), { khung: 45, do: 38 }, { chia_deu: 'tim' }), { rong: 76, cao_max: 64, co_kt: false }) : '');
      const chieu = (f && f.loai && M.tenChieuMo) ? M.tenChieuMo(f, true) : '';
      const lb = (f && Number(f.rong || b.rong) >= 200 && M.thongThuyBo) ? M.thongThuyBo(Object.assign({}, f, { rong: b.rong || f.rong, cao: b.cao || f.cao })) : null;
      for (let k = 1; k <= sl; k++) {
        const lk = tt.ma && b.id ? '<a href="/don/' + e(tt.ma) + '?bo=' + e(b.id) + '" style="color:inherit;text-decoration:none">' + e(tt.don || tt.ma) + ' #' + e(b.id) + '</a>' : e(tt.don || '');
        const qr_data = (tt.ma && b.id) ? ('https://Ctgdoors.vn/don/' + tt.ma + '?bo=' + b.id) : ('CTG|' + (b.ky_hieu || '') + ' (' + k + '/' + sl + ')|' + (b.rong || '') + 'x' + (b.cao || '') + '|' + (b.vi_tri || tt.cong_trinh || ''));
        const qr_src = 'https://api.qrserver.com/v1/create-qr-code/?size=90x90&margin=1&data=' + encodeURIComponent(qr_data);
        tem.push('<div class="tem"><div class="dau"><span><b>' + e(tt.cong_ty || 'CTG WINDOWS & DOOR') + '</b></span><span>' + lk + '</span></div>' +
          '<div class="than">' +
          '<div class="cot-trai"><div class="ky">' + e(b.ky_hieu || '—') + (sl > 1 ? '<small>' + k + '/' + sl + '</small>' : '') + '</div>' +
          (chieu ? '<div class="nhan-mo">' + e(chieu) + '</div>' : '') + '</div>' +
          (svg_str ? '<div class="hinh-tem">' + svg_str + '</div>' : '') +
          '<div class="ct"><div class="kt">' + so(b.rong) + ' × ' + so(b.cao) + ' mm</div>' +
          (lb ? '<div class="phu" style="color:#0f4c81;font-weight:600">TT: ' + lb.rong_tt + '×' + lb.cao_tt + (lb.ca_hai_tot ? ' ★ Đỏ' : '') + '</div>' : '') +
          '<div><b>' + e(b.mo_ta || '') + '</b></div>' +
          '<div class="phu">' + e((M.lamDepTenHe ? M.lamDepTenHe(b.he_nhom) : b.he_nhom) || '') + (b.kinh ? ' · ' + e(M.lamDepTenKinh ? M.lamDepTenKinh(b.kinh) : b.kinh) : '') + '</div>' +
          (b.vi_tri ? '<div>Vị trí: <b>' + e(b.vi_tri) + '</b></div>' : '') +
          (tt.cong_trinh || tt.khach ? '<div class="phu">' + e([tt.khach, tt.cong_trinh].filter(Boolean).join(' · ')) + '</div>' : '') +
          (b.ghi_chu ? '<div class="phu">GC: ' + e(b.ghi_chu) + '</div>' : '') +
          '</div>' +
          '<img class="qr-tem" src="' + qr_src + '" alt="QR">' +
          '</div></div>');
      }
    });
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Tem nhãn ' + e(tt.don || '') + '</title><style>' +
      '@page{size:A4;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{font:11.5px/1.32 "Segoe UI",Arial,sans-serif;color:#1c2733;margin:0;padding:44px 12px 12px;background:#eef2f7}.luoi{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:194mm;margin:0 auto}' +
      '.thanh-in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:6px 14px;display:flex;align-items:center;gap:8px}.thanh-in button,.thanh-in label.nut-tem{height:27px;line-height:25px;padding:0 10px;border-radius:4px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer;user-select:none}.thanh-in button.in{background:#16a34a;border-color:#16a34a}' +
      '.tem{border:1.5px solid #0a2540;border-radius:6px;padding:6px 8px;page-break-inside:avoid;background:#fff}.dau{display:flex;justify-content:space-between;font-size:10px;color:#0a2540;border-bottom:1px solid #dce6f1;padding-bottom:3px;margin-bottom:5px}' +
      '.than{display:flex;gap:7px;align-items:center}.cot-trai{display:flex;flex-direction:column;align-items:center;gap:3px}.ky{font-size:20px;font-weight:800;color:#0a2540;border:2px solid #0a2540;border-radius:6px;padding:3px 7px;min-width:54px;text-align:center;line-height:1.1;background:#f8fafc}.ky small{display:block;font-size:10.5px;font-weight:700;color:#0284c7;margin-top:1px}' +
      '.nhan-mo{font-size:9px;font-weight:700;color:#b91c1c;background:#fef2f2;border:1px solid #fecaca;border-radius:3px;padding:1px 4px;white-space:nowrap}' +
      '.hinh-tem{flex:none;width:64px;height:58px;display:flex;align-items:center;justify-content:center;border:1px dashed #cbd5e1;border-radius:4px;padding:2px;background:#fff}.hinh-tem svg{max-width:60px;max-height:54px}' +
      '.ct{flex:1;min-width:0}.kt{font-size:14px;font-weight:800;color:#0a2540}.phu{font-size:10.5px;color:#4a5a70}.qr-tem{width:48px;height:48px;border:1px solid #dce6f1;border-radius:4px;flex:none}' +
      '#cb-an-hinh:checked~.luoi .hinh-tem{display:none!important}#cb-an-qr:checked~.luoi .qr-tem{display:none!important}@media print{.thanh-in{display:none!important}body{padding:0;background:#fff}}' +
      '</style></head><body><input type="checkbox" id="cb-an-hinh" style="display:none"><input type="checkbox" id="cb-an-qr" style="display:none"><div class="thanh-in"><b style="color:#38bdf8">🏷 TEM NHÃN THÀNH PHẨM CTG (' + tem.length + ' tem)</b><span style="flex:1"></span><label for="cb-an-hinh" class="nut-tem">🖼 Hiện/Ẩn Hình vẽ CAD</label><label for="cb-an-qr" class="nut-tem">📱 Hiện/Ẩn Mã QR</label><button class="in" onclick="print()">In tem (' + tem.length + ')</button></div><div class="luoi">' + tem.join('') + '</div></body></html>';
  };

  /** Phiếu bàn giao & biên bản nghiệm thu cửa nhôm kính (in A4) */
  M.htmlPhieuGiao = function (bo, tt) {
    tt = tt || {};
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so = (v) => (typeof v === 'number' ? String(Math.round(v * 100) / 100).replace('.', ',') : e(v));
    let tong_bo = 0, tong_m2 = 0;
    const hang = (bo || []).map((b, i) => {
      const sl = Number(b.so_luong) || 1, m2 = Math.round(((Number(b.rong) || 0) * (Number(b.cao) || 0) * sl) / 1e4) / 100;
      tong_bo += sl; tong_m2 += m2;
      return '<tr><td class="c">' + (i + 1) + '</td><td><b>' + e(b.ky_hieu || '') + '</b></td><td>' + e(b.mo_ta || '') + (b.vi_tri ? '<br><small>Vị trí: ' + e(b.vi_tri) + '</small>' : '') + '</td><td>' + e(b.he_nhom || '') + (b.kinh ? '<br><small>' + e(b.kinh) + '</small>' : '') + '</td><td class="r">' + so(b.rong) + ' × ' + so(b.cao) + '</td><td class="c"><b>' + sl + '</b></td><td class="r">' + so(m2) + '</td><td>' + e(b.ghi_chu || 'Đạt') + '</td></tr>';
    }).join('');
    tong_m2 = Math.round(tong_m2 * 100) / 100;
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu bàn giao ' + e(tt.don || '') + '</title><style>' +
      '@page{size:A4;margin:12mm}body{font:12.5px/1.45 "Segoe UI",Arial,sans-serif;color:#1c2733;margin:0;padding:16px}.trang{max-width:186mm;margin:0 auto}' +
      '.dau{display:flex;justify-content:space-between;border-bottom:2px solid #0a2540;padding-bottom:6px;margin-bottom:12px;color:#0a2540}h1{font-size:18px;text-align:center;color:#0a2540;margin:10px 0 4px}p.phu{text-align:center;color:#5b6a80;margin:0 0 12px;font-size:12px}' +
      '.tt{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;margin-bottom:12px;background:#f8fafc;border:1px solid #dce6f1;border-radius:6px;padding:8px 12px}' +
      'table{border-collapse:collapse;width:100%;margin-bottom:12px}th{background:#dce6f1;color:#0a2540;padding:6px;text-align:left;font-size:11.5px;border:1px solid #c5d3e3}td{border:1px solid #dce6f1;padding:5px 6px;vertical-align:middle}td.r{text-align:right}td.c{text-align:center}small{color:#5b6a80}' +
      '.ky-ten{display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;margin-top:24px;font-weight:600}.ky-ten div{padding-bottom:65px}.ky-ten small{display:block;font-weight:400;color:#5b6a80}.in{position:fixed;right:14px;top:10px}@media print{.in{display:none}body{padding:0}}' +
      '</style></head><body><button class="in" onclick="print()">In biên bản</button><div class="trang">' +
      '<div class="dau"><div style="display:flex;align-items:center;gap:8px"><img src="' + (M.LOGO_CTG_DATA || '') + '" alt="CTG" style="height:36px;width:auto;object-fit:contain"><b>' + e(tt.cong_ty || 'CTG WINDOWS & DOOR') + '</b></div><div>Mã đơn: <b>' + e(tt.ma || tt.don || '') + '</b></div></div>' +
      '<h1>BIÊN BẢN BÀN GIAO & NGHIỆM THU CỬA NHÔM KÍNH</h1><p class="phu">Ngày lập: ' + e(tt.ngay || new Date().toLocaleDateString('vi-VN')) + '</p>' +
      '<div class="tt"><div>Khách hàng: <b>' + e(tt.khach || '………………………………') + '</b></div><div>Đơn hàng: <b>' + e(tt.don || '') + '</b></div><div>Công trình: <b>' + e(tt.cong_trinh || '………………………………') + '</b></div><div>Ngày hẹn / giao: <b>' + e(tt.ngay_hen || '……………………') + '</b></div></div>' +
      '<table><thead><tr><th style="width:28px">STT</th><th>Ký hiệu</th><th>Mô tả / Vị trí</th><th>Hệ nhôm · Kính</th><th>Rộng × Cao (mm)</th><th>Số bộ</th><th>Diện tích (m²)</th><th>Nghiệm thu</th></tr></thead><tbody>' + hang +
      '<tr><td colspan="5" class="r"><b>Tổng cộng</b></td><td class="c"><b>' + tong_bo + '</b></td><td class="r"><b>' + so(tong_m2) + '</b></td><td></td></tr></tbody></table>' +
      '<p>Hai bên cùng kiểm tra số lượng, quy cách, chất lượng cửa nhôm kính theo đúng thiết kế được duyệt. Sản phẩm vận hành êm, kín khít, đầy đủ phụ kiện.</p>' +
      '<div class="ky-ten"><div>ĐẠI DIỆN XƯỞNG<small>(Ký, ghi rõ họ tên)</small></div><div>ĐỘI LẮP ĐẶT<small>(Ký, ghi rõ họ tên)</small></div><div>KHÁCH HÀNG NGHIỆM THU<small>(Ký, ghi rõ họ tên)</small></div></div>' +
      '</div></body></html>';
  };

  /**
   * Xuất Hợp đồng Thi công & Đặt cọc Cửa Nhôm Kính (in A4 chuẩn pháp lý, cho phép sửa trực tiếp & chọn % tạm ứng).
   * `ds`: danh sách cửa trong tiện ích, `bg`: cài đặt báo giá, `tt`: {khach, cong_trinh, ngay, ty_le_coc, cai_dat}
   */
  M.htmlHopDong = function (ds, bg, tt) {
    bg = Object.assign({}, (M.CAI_DAT && M.CAI_DAT.bao_gia) || {}, bg || {});
    if (!bg.dien_thoai || /09xx|\[điền/i.test(bg.dien_thoai)) bg.dien_thoai = '0944.886.989';
    if (!bg.dia_chi || /\[điền/i.test(bg.dia_chi)) bg.dia_chi = '105C Tô Hiệu, TP Sơn La';
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const kt = cd.khung_ten || {};
    const b = M.bangBaoGia ? M.bangBaoGia(ds || [], bg, cd) : { dong: [], tong: 0, vat: 0, tong_vat: 0, vat_pt: 0, dien_tich: 0 };
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so2 = (v) => String(Math.round((Number(v) || 0) * 100) / 100).replace('.', ',');
    const tien = M.tien || ((v) => String(Math.round(Number(v) || 0)));
    const docSo = M.docSoTien || ((v) => tien(v) + ' đồng.');
    const ngay_ht = new Date();
    const ngay_str = tt.ngay || ('ngày ' + String(ngay_ht.getDate()).padStart(2, '0') + ' tháng ' + String(ngay_ht.getMonth() + 1).padStart(2, '0') + ' năm ' + ngay_ht.getFullYear());
    const so_hd = tt.so_hd || ('HĐ-' + ngay_ht.toISOString().slice(2, 10).replace(/-/g, '') + '/CTG');
    const tong_bo = b.dong.reduce((a, x) => a + (Number(x.sl) || 1), 0);
    const tong_hd = b.vat_pt > 0 ? b.tong_vat : b.tong;
    const ty_le_coc = Number(tt.ty_le_coc) > 0 ? Number(tt.ty_le_coc) : 40;
    const tien_coc = Math.round((tong_hd * ty_le_coc) / 100);
    const ty_le_dot2 = Math.max(0, 80 - ty_le_coc);
    const tien_dot2 = Math.round((tong_hd * ty_le_dot2) / 100);
    const tien_dot3 = Math.max(0, tong_hd - tien_coc - tien_dot2);
    const mau_nhom = kt.mau_nhom || 'Xám đá (Ghi sần)';
    const hang = b.dong.map((x) => {
      return '<tr>' +
        '<td class="c">' + x.stt + '</td>' +
        '<td class="c"><b contenteditable="true">' + e(x.ky_hieu || ('C' + x.stt)) + '</b></td>' +
        '<td contenteditable="true"><b>' + e(x.mo_ta) + '</b><div class="phu">• Hệ nhôm: ' + e(x.he_nhom) + ' (' + e(mau_nhom) + ') · Kính: ' + e(x.kinh) + '</div><div class="phu">• Chiều mở: ' + e(x.chieu_mo_ngan) + ' · PK: ' + e(x.phu_kien) + '</div></td>' +
        '<td class="c" contenteditable="true"><b>' + (M.ghi ? M.ghi(x.rong) : x.rong) + ' × ' + (M.ghi ? M.ghi(x.cao) : x.cao) + '</b></td>' +
        '<td class="c" contenteditable="true"><b>' + x.sl + '</b></td>' +
        '<td class="r">' + so2(x.dien_tich) + '</td>' +
        '<td class="r" contenteditable="true">' + tien(x.don_gia_m2) + '</td>' +
        '<td class="r"><b contenteditable="true">' + tien(x.thanh_tien) + '</b></td>' +
      '</tr>';
    }).join('');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Hợp đồng thi công cửa nhôm kính — ' + e(tt.khach || bg.cong_ty) + '</title><style>' +
      '@page{size:A4 portrait;margin:12mm 14mm}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      'body{font:12.5px/1.48 "Times New Roman",Times,serif;color:#0f172a;margin:0;padding:52px 12px 24px;background:#cbd5e1}' +
      '.in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:600 12px "Segoe UI",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b.tieu{color:#38bdf8;font-size:13px}.in .gian{flex:1}' +
      '.in button,.in select{height:28px;padding:0 10px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.in select option{background:#0a2540;color:#fff}' +
      '.in button.chinh{background:#16a34a;border-color:#16a34a;color:#fff;padding:0 14px}' +
      '.to-hd{max-width:190mm;margin:0 auto;background:#fff;padding:12mm 14mm;box-shadow:0 6px 24px rgba(10,37,64,.16);border-radius:4px}' +
      '[contenteditable="true"]:hover{outline:1px dashed #0284c7;background:rgba(224,242,254,.35)}[contenteditable="true"]:focus{outline:2px solid #0a2540;background:#fffef0}' +
      '.qh{display:grid;grid-template-columns:1fr 1.25fr;gap:10px;align-items:start;border-bottom:1.5px solid #0a2540;padding-bottom:8px;margin-bottom:10px}' +
      '.qh-trai{display:flex;align-items:center;gap:8px;font-family:"Segoe UI",Arial,sans-serif}' +
      '.qh-trai img{height:42px;width:auto;object-fit:contain}' +
      '.qh-trai b{font-size:13px;color:#0a2540;display:block}.qh-trai small{font-size:9.5px;color:#0052cc;font-weight:700;display:block}' +
      '.qh-phai{text-align:center;font-weight:700;font-size:12.5px;line-height:1.35}' +
      'h1{text-align:center;font-size:17px;margin:8px 0 2px;color:#0a2540;text-transform:uppercase;letter-spacing:.3px}' +
      '.so-hd{text-align:center;font-style:italic;margin-bottom:8px;font-size:12.5px}' +
      '.ben{background:#f8fafc;border:1px solid #cbd5e1;border-left:3.5px solid #0a2540;border-radius:4px;padding:7px 10px;margin-bottom:8px}' +
      '.ben b.tieu-ben{color:#0a2540;text-transform:uppercase;display:block;margin-bottom:3px;font-size:12.5px}' +
      '.luoi-ben{display:grid;grid-template-columns:1.2fr .8fr;gap:3px 12px}' +
      'h2{font-size:13px;color:#0a2540;text-transform:uppercase;margin:10px 0 4px}' +
      'table.bang-hd{border-collapse:collapse;width:100%;margin:6px 0;font-family:"Segoe UI",Arial,sans-serif;font-size:11px}' +
      'table.bang-hd th{background:#0a2540!important;color:#fff!important;padding:5px 4px;border:1px solid #0a2540;font-weight:700}' +
      'table.bang-hd td{border:1px solid #94a3b8;padding:4px 6px;vertical-align:middle}' +
      'table.bang-hd td.c{text-align:center}table.bang-hd td.r{text-align:right;white-space:nowrap}' +
      '.phu{font-size:10px;color:#475569;line-height:1.3;margin-top:1px}' +
      '.hop-coc{background:#eff6ff;border:1px solid #93c5fd;border-left:4px solid #0052cc;border-radius:4px;padding:7px 10px;margin:6px 0}' +
      '.ky-hd{display:grid;grid-template-columns:1fr 1fr;text-align:center;margin-top:16px;padding-bottom:65px;page-break-inside:avoid}' +
      '@media print{.in{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff!important}.to-hd{max-width:none!important;padding:0!important;box-shadow:none!important}[contenteditable="true"]:hover,[contenteditable="true"]:focus{outline:none!important;background:transparent!important}}' +
      '</style></head><body>' +
      '<div class="in">' +
        '<b class="tieu">📝 HỢP ĐỒNG THI CÔNG &amp; ĐẶT CỌC — ' + e(bg.cong_ty) + '</b>' +
        '<span>💡 Bấm vào chữ bất kỳ trên hợp đồng để chỉnh sửa trực tiếp trước khi in</span>' +
        '<span class="gian"></span>' +
        '<label>Tạm ứng Đợt 1: <select id="sel-coc-hd" onchange="doiTyLeCocHd(this.value)"><option value="30"' + (ty_le_coc === 30 ? ' selected' : '') + '>30% giá trị HĐ</option><option value="40"' + (ty_le_coc === 40 ? ' selected' : '') + '>40% giá trị HĐ</option><option value="50"' + (ty_le_coc === 50 ? ' selected' : '') + '>50% giá trị HĐ</option></select></label>' +
        '<button onclick="taiWordHd()">📘 Xuất Word (.doc)</button>' +
        '<button class="chinh" onclick="window.print()">🖨 In Hợp đồng / Lưu PDF</button>' +
      '</div>' +
      '<div class="to-hd">' +
        '<div class="qh">' +
          '<div class="qh-trai"><img src="' + (kt.logo || M.LOGO_CTG_DATA || '') + '" alt="CTG"><div><b contenteditable="true">' + e(bg.cong_ty || 'CTG WINDOWS & DOOR') + '</b><small contenteditable="true">KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN</small><div style="font-size:10px;color:#475569" contenteditable="true">Đ/c: ' + e(bg.dia_chi) + ' · ĐT: ' + e(bg.dien_thoai) + '</div></div></div>' +
          '<div class="qh-phai">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập - Tự do - Hạnh phúc<br>───────────────</div>' +
        '</div>' +
        '<h1 contenteditable="true">HỢP ĐỒNG THI CÔNG &amp; LẮP ĐẶT CỬA NHÔM KÍNH</h1>' +
        '<div class="so-hd" contenteditable="true">Số: <b>' + e(so_hd) + '</b> — Hôm nay, ' + e(ngay_str) + ', chúng tôi gồm có:</div>' +
        '<div class="ben">' +
          '<b class="tieu-ben">I. BÊN GIAO THẦU (BÊN A — CHỦ ĐẦU TƯ / KHÁCH HÀNG):</b>' +
          '<div class="luoi-ben">' +
            '<div>Ông / Bà (Đơn vị): <b id="hd-khach" contenteditable="true">' + e(tt.khach || '………………………………………………') + '</b></div>' +
            '<div>Điện thoại / Zalo: <b contenteditable="true">' + e(tt.sdt_khach || '…………………………') + '</b></div>' +
            '<div style="grid-column:1/3">Địa chỉ công trình thi công: <b id="hd-ctr" contenteditable="true">' + e(tt.cong_trinh || '…………………………………………………………………………') + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="ben">' +
          '<b class="tieu-ben">II. BÊN NHẬN THẦU (BÊN B — ĐƠN VỊ SẢN XUẤT &amp; THI CÔNG):</b>' +
          '<div class="luoi-ben">' +
            '<div>Đơn vị: <b contenteditable="true">' + e(bg.cong_ty || 'CTG WINDOWS & DOOR') + '</b></div>' +
            '<div>Hotline / Zalo: <b contenteditable="true">' + e(bg.dien_thoai) + '</b></div>' +
            '<div>Địa chỉ xưởng / Showroom: <span contenteditable="true">' + e(bg.dia_chi) + '</span></div>' +
            '<div>Website: <b contenteditable="true">' + e(kt.website || 'Ctgdoors.vn') + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div contenteditable="true">Hai bên thống nhất ký kết Hợp đồng sản xuất, cung cấp và thi công lắp đặt hoàn thiện hạng mục Cửa nhôm kính cao cấp với các điều khoản cụ thể sau:</div>' +
        '<h2 contenteditable="true">ĐIỀU 1: KHỐI LƯỢNG, QUY CÁCH KỸ THUẬT &amp; GIÁ TRỊ HỢP ĐỒNG</h2>' +
        '<table class="bang-hd">' +
          '<thead><tr><th style="width:28px">STT</th><th style="width:48px">Ký hiệu</th><th>Quy cách cửa · Hệ nhôm · Kính · Phụ kiện đồng bộ</th><th style="width:74px">Rộng × Cao<br>(mm)</th><th style="width:32px">SL</th><th style="width:46px">m²</th><th style="width:72px">Đơn giá/m²</th><th style="width:84px">Thành tiền (đ)</th></tr></thead>' +
          '<tbody>' + hang +
            '<tr style="background:#f1f5f9;font-weight:700"><td colspan="4" class="r">TỔNG CỘNG KHỐI LƯỢNG &amp; GIÁ TRỊ HỢP ĐỒNG:</td><td class="c">' + tong_bo + '</td><td class="r">' + so2(b.dien_tich) + '</td><td></td><td class="r" style="color:#0a2540;font-size:12.5px"><b id="hd-tong-so" data-tong="' + tong_hd + '" contenteditable="true">' + tien(tong_hd) + '</b></td></tr>' +
          '</tbody>' +
        '</table>' +
        '<div contenteditable="true">• <b>Tổng giá trị hợp đồng bằng chữ:</b> <i id="hd-tong-chu">' + e(docSo(tong_hd)) + '</i><br>• Đơn giá trên đã bao gồm thanh nhôm định hình theo thiết kế, kính, phụ kiện kim khí đồng bộ, vật tư phụ (gioăng EPDM, keo Silicone trung tính, vít Inox) và nhân công lắp đặt hoàn thiện tại công trình. Khối lượng thanh toán quyết toán theo kích thước nghiệm thu thực tế.</div>' +
        '<h2 contenteditable="true">ĐIỀU 2: TẠM ỨNG ĐẶT CỌC &amp; PHƯƠNG THỨC THANH TOÁN</h2>' +
        '<div class="hop-coc" contenteditable="true">' +
          '• <b>Đợt 1 (Tạm ứng đặt cọc sản xuất — <span id="hd-pt-dot1">' + ty_le_coc + '</span>%):</b> Ngay sau khi ký hợp đồng, Bên A tạm ứng cho Bên B số tiền: <b id="hd-tien-dot1" style="color:#b91c1c">' + tien(tien_coc) + ' đ</b> (<i>Bằng chữ: <span id="hd-chu-dot1">' + e(docSo(tien_coc)) + '</span></i>) để Bên B nhập vật tư và gia công sản xuất.<br>' +
          '• <b>Đợt 2 (Tập kết cửa tới công trình — <span id="hd-pt-dot2">' + ty_le_dot2 + '</span>%):</b> Ngay khi Bên B vận chuyển toàn bộ khung cánh cửa nhôm kính tập kết tới công trình, Bên A thanh toán tiếp số tiền: <b id="hd-tien-dot2">' + tien(tien_dot2) + ' đ</b>.<br>' +
          '• <b>Đợt 3 (Nghiệm thu &amp; Bàn giao — 20% còn lại):</b> Trong vòng 03 ngày sau khi lắp đặt hoàn thiện và ký Biên bản nghiệm thu bàn giao, Bên A thanh toán hết giá trị quyết toán còn lại (<b id="hd-tien-dot3">' + tien(tien_dot3) + ' đ</b>).' +
        '</div>' +
        '<h2 contenteditable="true">ĐIỀU 3: TIẾN ĐỘ THI CÔNG &amp; CAM KẾT BẢO HÀNH</h2>' +
        '<div contenteditable="true">' +
          '1. <b>Thời gian sản xuất &amp; lắp đặt:</b> Từ <b>07 – 15 ngày làm việc</b> kể từ ngày Bên B nhận được tiền tạm ứng Đợt 1 và hai bên chốt kích thước thông thủy / ô chờ thực tế tại công trình.<br>' +
          '2. <b>Cam kết chất lượng &amp; Bảo hành:</b> Bên B cam kết sử dụng đúng chủng loại thanh nhôm, độ dày kính và phụ kiện chính hãng như Điều 1. Bảo hành màu sơn tĩnh điện thanh nhôm <b>05 – 10 năm</b>; bảo hành cơ khí phụ kiện kim khí đồng bộ <b>24 – 36 tháng</b>; bảo hành kỹ thuật kín nước keo Silicone trung tính <b>24 tháng</b>. Hỗ trợ xử lý kỹ thuật trong vòng 24–48h khi nhận thông báo từ Bên A.' +
        '</div>' +
        '<h2 contenteditable="true">ĐIỀU 4: ĐIỀU KHOẢN CHUNG</h2>' +
        '<div contenteditable="true">Hợp đồng này được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để làm căn cứ thực hiện và có hiệu lực kể từ ngày ký.</div>' +
        '<div class="ky-hd">' +
          '<div><b>ĐẠI DIỆN BÊN A (CHỦ ĐẦU TƯ)</b><br><small>(Ký, ghi rõ họ tên &amp; xác nhận tạm ứng)</small></div>' +
          '<div><b>ĐẠI DIỆN BÊN B (' + e(bg.cong_ty || 'CTG WINDOWS & DOOR') + ')</b><br><small>(Ký, đóng dấu &amp; ghi rõ họ tên)</small></div>' +
        '</div>' +
      '</div>' +
      '<script>' +
      'function docSo(s){return Number(String(s||"").replace(/[^0-9-]/g,""))||0;}' +
      'function ghiTien(n){n=Math.round(Number(n)||0);return (n<0?"-":"")+String(Math.abs(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,".");}' +
      'function docBangChu(so){var n=Math.round(Math.abs(Number(so)||0));if(!n)return "Không đồng";var c=["không","một","hai","ba","bốn","năm","sáu","bảy","tám","chín"],dv=["","nghìn","triệu","tỷ"];function d3(b,dd){var tr=Math.floor(b/100),ch=Math.floor((b%100)/10),d=b%10,s="";if(dd||tr>0){s+=c[tr]+" trăm ";if(ch===0&&d>0)s+="lẻ ";}if(ch>1){s+=c[ch]+" mươi ";if(d===1)s+="mốt ";else if(d===5)s+="lăm ";else if(d>0)s+=c[d]+" ";}else if(ch===1){s+="mười ";if(d===5)s+="lăm ";else if(d>0)s+=c[d]+" ";}else if(d>0)s+=c[d]+" ";return s.trim();}var nh=[],i,kq=[];while(n>0){nh.push(n%1000);n=Math.floor(n/1000);}for(i=nh.length-1;i>=0;i--)if(nh[i]>0)kq.push(d3(nh[i],i<nh.length-1)+(dv[i]?" "+dv[i]:""));var o=kq.join(" ").replace(/\\s+/g," ").trim();return o.charAt(0).toUpperCase()+o.slice(1)+" đồng chẵn.";}' +
      'function doiTyLeCocHd(pt){' +
        'pt=Number(pt)||40;' +
        'var elTong=document.getElementById("hd-tong-so");' +
        'var tong=docSo(elTong?elTong.textContent:0);' +
        'var d1=Math.round((tong*pt)/100);' +
        'var pt2=Math.max(0,80-pt);' +
        'var d2=Math.round((tong*pt2)/100);' +
        'var d3=Math.max(0,tong-d1-d2);' +
        'document.getElementById("hd-pt-dot1").textContent=pt;' +
        'document.getElementById("hd-tien-dot1").textContent=ghiTien(d1)+" đ";' +
        'document.getElementById("hd-chu-dot1").textContent=docBangChu(d1);' +
        'document.getElementById("hd-pt-dot2").textContent=pt2;' +
        'document.getElementById("hd-tien-dot2").textContent=ghiTien(d2)+" đ";' +
        'document.getElementById("hd-tien-dot3").textContent=ghiTien(d3)+" đ";' +
      '}' +
      'function taiWordHd(){var nd=document.querySelector(".to-hd").outerHTML;var st=document.querySelector("style").innerHTML;var html="<html xmlns:o=\\"urn:schemas-microsoft-com:office:office\\" xmlns:w=\\"urn:schemas-microsoft-com:office:word\\" xmlns=\\"http://www.w3.org/TR/REC-html40\\"><head><meta charset=\\"utf-8\\"><style>"+st+"</style></head><body>"+nd+"</body></html>";var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\\ufeff",html],{type:"application/msword;charset=utf-8"}));a.download="Hop-dong-cua-nhom-CTG.doc";a.click();}' +
      '</script></body></html>';
  };

  // ------------------------------------------------------------------ bóc tách tự động (Kính · Nhôm · Phụ kiện) & Phiếu Đặt Kính / Khảo Sát / Vật Tư (v0.5.2)
  /**
   * Tự động tính bóc tách Thanh nhôm, Tấm kính & Phụ kiện từ hình học bộ cửa (`M.tinh`)
   * khi chưa chạy bóc tách trong WindoorCraft; nếu đã có `b.boc_tach` thực tế thì ưu tiên dùng luôn.
   */
  M.bocTachTuKeHoach = function (b, cd) {
    if (!b) return { nhom: [], kinh: [], pk: [] };
    if (b.boc_tach && ((b.boc_tach.nhom && b.boc_tach.nhom.length) || (b.boc_tach.kinh && b.boc_tach.kinh.length))) {
      return b.boc_tach;
    }
    const raw = b.cau_hinh || b;
    if (!raw || !(Number(raw.rong || b.rong) >= 200 && Number(raw.cao || b.cao) >= 200)) {
      return { nhom: [], kinh: [], pk: [] };
    }
    if (!M.tinh || !M.chuanHoa) return { nhom: [], kinh: [], pk: [] };
    const f = M.chuanHoa(Object.assign({}, raw, { rong: Number(raw.rong || b.rong), cao: Number(raw.cao || b.cao) }), cd);
    const kh = M.tinh(f, { khung: 55, do: 38 }, { chia_deu: (cd && cd.chia_deu) || 'tim' });
    if (!kh || (kh.loi && kh.loi.length)) return { nhom: [], kinh: [], pk: [] };
    const sl_bo = Math.max(1, Number(b.so_luong || f.so_luong) || 1);
    const mau = (cd && cd.khung_ten && cd.khung_ten.mau_nhom) || 'Xám đá';
    const ten_kinh = (M.lamDepTenKinh ? M.lamDepTenKinh(b.kinh || f.kinh) : (b.kinh || f.kinh)) || 'Kính dán an toàn 6.38mm';
    const ma_he = f.loai === 'cua_di' ? (f.chinh && f.chinh.kieu === 'lua' ? 'XF93' : 'XF55-DI') : (f.loai === 'vach' ? 'XF55-V' : 'XF55-SO');
    const nhom = [];
    const goc_duoi = kh.khung === '3_canh' ? '90' : '45';
    nhom.push({ ma: ma_he + '-KB', ten: 'Khung bao đứng', mau: mau, dai: Math.round(kh.cao), sl: 2 * sl_bo, goc1: '45', goc2: goc_duoi, loai: 'frame', vi_tri: 'bk:left bk:right', kg_m: f.loai === 'cua_di' ? 1.35 : 0.98, toi_uu: 1 });
    nhom.push({ ma: ma_he + '-KB', ten: 'Khung bao ngang', mau: mau, dai: Math.round(kh.rong), sl: (kh.khung === '3_canh' ? 1 : 2) * sl_bo, goc1: '45', goc2: '45', loai: 'frame', vi_tri: kh.khung === '3_canh' ? 'bk:up' : 'bk:up bk:down', kg_m: f.loai === 'cua_di' ? 1.35 : 0.98, toi_uu: 1 });
    (kh.do || []).forEach((d) => {
      const dai_do = Math.max(60, Math.round(Math.abs((d.a1 || 0) - (d.a0 || 0))));
      nhom.push({ ma: ma_he + '-DO', ten: d.ten || (d.huong === 'ngang' ? 'Đố chia ngang' : 'Đố chia đứng'), mau: mau, dai: dai_do, sl: 1 * sl_bo, goc1: '90', goc2: '90', loai: 'mullion', vi_tri: 'zt:0', kg_m: 0.92, toi_uu: 1 });
    });
    const kinh = [];
    (kh.o || []).forEach((o, idx) => {
      if (o.kieu === 'fix') {
        const rk = Math.max(80, Math.round(o.rong + 14));
        const ck = Math.max(80, Math.round(o.cao + 14));
        kinh.push({ ten: ten_kinh, loai: ten_kinh, rong: rk, cao: ck, sl: 1 * sl_bo, ky: 'F' + (idx + 1), kieu: 'fixedGlass' });
      } else {
        const n_c = o.kieu === 'quay2' ? 2 : o.kieu === 'quay4' ? 4 : o.kieu === 'lua' ? Math.max(2, Number(o.canh) || 2) : o.kieu === 'xep' ? Math.max(2, (Number(o.xep_trai) || 0) + (Number(o.xep_phai) || 0) || 4) : 1;
        const r_canh = Math.max(150, Math.round((o.rong + 16) / n_c));
        const c_canh = Math.max(150, Math.round(o.cao + 16));
        nhom.push({ ma: ma_he + '-CD', ten: 'Thanh cánh đứng', mau: mau, dai: c_canh, sl: 2 * n_c * sl_bo, goc1: '45', goc2: '45', loai: 'sash', vi_tri: 'bk:left bk:right', kg_m: f.loai === 'cua_di' ? 1.45 : 1.05, toi_uu: 1 });
        nhom.push({ ma: ma_he + '-CN', ten: 'Thanh cánh ngang', mau: mau, dai: r_canh, sl: 2 * n_c * sl_bo, goc1: '45', goc2: '45', loai: 'sash', vi_tri: 'bk:up bk:down', kg_m: f.loai === 'cua_di' ? 1.45 : 1.05, toi_uu: 1 });
        const tru_r = o.kieu === 'lua' ? 76 : (o.cua_di ? 116 : 96);
        const tru_c = o.kieu === 'lua' ? 96 : (o.cua_di ? 116 : 96);
        const rk = Math.max(80, Math.round(r_canh - tru_r));
        const ck = Math.max(80, Math.round(c_canh - tru_c));
        kinh.push({ ten: ten_kinh, loai: ten_kinh, rong: rk, cao: ck, sl: n_c * sl_bo, ky: 'C' + (idx + 1), kieu: 'sashGlass' });
      }
    });
    const pk_bo = M.tinhPhuKienBo ? M.tinhPhuKienBo(f, cd) : null;
    const pk = pk_bo && Array.isArray(pk_bo.khoa_va_phu_kien) ? pk_bo.khoa_va_phu_kien.map((p) => ({ ma: p.ma, ten: p.ten, sl: p.sl, dai: '' })) : [];
    return { nhom: nhom, kinh: kinh, pk: pk, uoc_tinh: true };
  };

  /**
   * Tổng hợp Đơn Đặt Kính Nhà Máy từ danh sách bộ cửa `bo`:
   * - Vừa tách chi tiết theo từng cửa (`chi_tiet`), vừa gộp các tấm trùng kích thước & chủng loại (`gop`) để gửi nhà máy kính.
   * - Tự động nhận diện ghi chú gia công (`Mài xiết cạnh + Cường lực đóng tem` vs `Cắt thành phẩm mài cạnh`).
   */
  M.tongHopDatKinh = function (bo, cd) {
    cd = cd || M.CAI_DAT || {};
    const chi_tiet = [];
    const map_gop = {};
    let tong_tam = 0, tong_m2 = 0, tong_tien_von = 0;
    const ghiChuGiaCong = (ten) => {
      const s = String(ten || '').toLowerCase();
      if (/cường\s*lực|cuong\s*luc|\bcl\b|\btemper/i.test(s)) return 'Mài xiết cạnh + Cường lực đóng tem góc';
      if (/hộp|hop/i.test(s)) return 'Kính hộp cách âm + Mài cạnh bơm keo';
      return 'Cắt thành phẩm + Mài xiết cạnh an toàn';
    };
    (bo || []).forEach((b, idx) => {
      const bt = M.bocTachTuKeHoach(b, cd);
      const ky_cua = b.ky_hieu || (b.cau_hinh && b.cau_hinh.ky_hieu) || ('C' + (idx + 1));
      const vt_cua = b.vi_tri || (b.cau_hinh && b.cau_hinh.vi_tri) || '';
      const ten_k_bo = (M.lamDepTenKinh ? M.lamDepTenKinh(b.kinh || (b.cau_hinh && b.cau_hinh.kinh)) : (b.kinh || '')) || '';
      (bt.kinh || []).forEach((k) => {
        const rong = Math.round(Number(k.rong) || 0);
        const cao = Math.round(Number(k.cao) || 0);
        const sl = Math.max(1, Math.round(Number(k.sl) || 1));
        if (!(rong > 0 && cao > 0)) return;
        const loai_raw = ten_k_bo || k.ten || k.loai || 'Kính dán an toàn 6.38mm';
        const loai_dep = M.lamDepTenKinh ? M.lamDepTenKinh(loai_raw) : loai_raw;
        const dt = Math.round((rong * cao * sl) / 1e4) / 100;
        const dg_k = M.traKinhChuan ? M.traKinhChuan(loai_dep, cd) : { gia_von_m2: 210000 };
        const tien_von = Math.round(dt * (dg_k.gia_von_m2 || 210000));
        const vt_kinh = M.TEN_KINH[k.kieu] || k.kieu || 'Kính cửa';
        const gc = ghiChuGiaCong(loai_dep);
        chi_tiet.push({
          stt: chi_tiet.length + 1,
          ky_hieu: ky_cua,
          vi_tri_cua: vt_cua,
          loai_kinh: loai_dep,
          rong: rong,
          cao: cao,
          sl: sl,
          vi_tri_kinh: vt_kinh,
          dien_tich: dt,
          don_gia_von: dg_k.gia_von_m2 || 210000,
          thanh_tien_von: tien_von,
          ghi_chu_gc: gc,
        });
        const khoa = loai_dep + '|' + rong + 'x' + cao;
        if (!map_gop[khoa]) {
          map_gop[khoa] = {
            loai_kinh: loai_dep,
            rong: rong,
            cao: cao,
            sl: 0,
            dien_tich: 0,
            don_gia_von: dg_k.gia_von_m2 || 210000,
            thanh_tien_von: 0,
            dung_cho: [],
            vi_tri_kinh: vt_kinh,
            ghi_chu_gc: gc,
          };
        }
        map_gop[khoa].sl += sl;
        map_gop[khoa].dien_tich = Math.round((map_gop[khoa].dien_tich + dt) * 100) / 100;
        map_gop[khoa].thanh_tien_von += tien_von;
        const nhan_cua = ky_cua + '(' + sl + ')';
        if (map_gop[khoa].dung_cho.indexOf(nhan_cua) < 0) map_gop[khoa].dung_cho.push(nhan_cua);
        tong_tam += sl;
        tong_m2 += dt;
        tong_tien_von += tien_von;
      });
    });
    tong_m2 = Math.round(tong_m2 * 100) / 100;
    const gop = Object.keys(map_gop).map((k, i) => Object.assign({ stt: i + 1 }, map_gop[k]));
    const bg = cd.bao_gia || {};
    const cty = bg.cong_ty || 'CTG WINDOWS & DOOR';
    const sdt = bg.dien_thoai || '0944.886.989';
    const khach = cd.bao_gia_khach || '';
    const ctr = cd.bao_gia_cong_trinh || '';
    const dong_zalo = gop.map((g) => '  ' + g.stt + '. ' + g.loai_kinh + ': ' + g.rong + ' × ' + g.cao + ' mm × ' + g.sl + ' tấm (' + String(g.dien_tich).replace('.', ',') + ' m²) — [' + g.dung_cho.join(', ') + '] · ' + g.ghi_chu_gc);
    const tin_zalo = [
      '🪟 ĐƠN ĐẶT HÀNG GIA CÔNG KÍNH — ' + cty,
      (khach || ctr) ? ('🏗 Công trình: ' + [khach, ctr].filter(Boolean).join(' — ')) : '',
      '📦 Tổng khối lượng: ' + tong_tam + ' tấm (' + String(tong_m2).replace('.', ',') + ' m²)',
      '--------------------------------',
      dong_zalo.join('\n'),
      '--------------------------------',
      '📌 Yêu cầu: Kính đúng độ dày, mài cạnh chuẩn kích thước đặt, dán tem ký hiệu cửa lên từng tấm.',
      '📞 Liên hệ nhận kính: ' + cty + ' — ĐT/Zalo: ' + sdt,
    ].filter(Boolean).join('\n');
    return {
      chi_tiet: chi_tiet,
      gop: gop,
      tong_tam: tong_tam,
      tong_m2: tong_m2,
      tong_tien_von: tong_tien_von,
      tin_zalo: tin_zalo,
    };
  };

  /** Tạo cấu trúc 2 Sheet Excel (.xlsx) cho Đơn Đặt Kính Nhà Máy */
  M.trangDatKinh = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const bg = Object.assign({ cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989' }, cd.bao_gia || {});
    const tk = M.tongHopDatKinh(bo || [], cd);
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const t1 = [
      [bg.cong_ty, '', 'PHIẾU ĐẶT HÀNG GIA CÔNG KÍNH NHÀ MÁY', '', '', '', 'Ngày đặt:', ngay, ''],
      ['Đ/c: ' + bg.dia_chi, '', 'Công trình: ' + (tt.cong_trinh || cd.bao_gia_cong_trinh || ''), '', 'Khách hàng: ' + (tt.khach || cd.bao_gia_khach || ''), '', 'Hotline:', bg.dien_thoai, ''],
      ['STT', 'Chủng loại kính đặt', 'Rộng kính (mm)', 'Cao kính (mm)', 'Số lượng (tấm)', 'Diện tích (m²)', 'Ký hiệu cửa lắp', 'Vị trí lắp', 'Yêu cầu gia công (Mài / Cường lực)'],
    ];
    tk.gop.forEach((g) => {
      t1.push([g.stt, g.loai_kinh, g.rong, g.cao, g.sl, g.dien_tich, g.dung_cho.join(', '), g.vi_tri_kinh, g.ghi_chu_gc]);
    });
    t1.push(['', 'TỔNG CỘNG ĐƠN ĐẶT KÍNH', '', '', tk.tong_tam, tk.tong_m2, '', '', '']);
    const t2 = [
      ['STT', 'Ký hiệu cửa', 'Vị trí cửa', 'Chủng loại kính', 'Rộng kính (mm)', 'Cao kính (mm)', 'Số tấm', 'Diện tích (m²)', 'Vị trí tấm', 'Yêu cầu gia công'],
    ];
    tk.chi_tiet.forEach((c) => {
      t2.push([c.stt, c.ky_hieu, c.vi_tri_cua, c.loai_kinh, c.rong, c.cao, c.sl, c.dien_tich, c.vi_tri_kinh, c.ghi_chu_gc]);
    });
    return [
      { ten: 'Don dat kinh (Gop)', dong: t1, rong: [6, 28, 15, 15, 14, 14, 22, 14, 34], dau: 3 },
      { ten: 'Chi tiet theo cua', dong: t2, rong: [6, 12, 18, 28, 15, 15, 10, 14, 14, 32], dau: 1 },
    ];
  };
  M.xlsxDatKinh = function (bo, tt) { return M.xlsx(M.trangDatKinh(bo, tt)); };

  /** Xuất trang HTML Phiếu Đặt Hàng Gia Công Kính (in A4, Copy gửi Zalo nhà máy kính, đổi Gộp/Tách) */
  M.htmlPhieuDatKinh = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const bg = Object.assign({ cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989' }, cd.bao_gia || {});
    const kt = cd.khung_ten || {};
    const tk = M.tongHopDatKinh(bo || [], cd);
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so2 = (v) => String(Math.round((Number(v) || 0) * 100) / 100).replace('.', ',');
    const tien = M.tien || ((v) => String(Math.round(Number(v) || 0)));
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const ma_phieu = 'ĐK-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '/CTG';
    const hang_gop = tk.gop.map((g) => '<tr>' +
      '<td class="c">' + g.stt + '</td>' +
      '<td contenteditable="true"><b>' + e(g.loai_kinh) + '</b></td>' +
      '<td class="c"><b contenteditable="true" style="font-size:13px;color:#0a2540">' + g.rong + '</b></td>' +
      '<td class="c"><b contenteditable="true" style="font-size:13px;color:#0a2540">' + g.cao + '</b></td>' +
      '<td class="c"><b contenteditable="true" style="font-size:13px;color:#b91c1c">' + g.sl + '</b></td>' +
      '<td class="r">' + so2(g.dien_tich) + '</td>' +
      '<td contenteditable="true"><b>' + e(g.dung_cho.join(', ')) + '</b> <small>(' + e(g.vi_tri_kinh) + ')</small></td>' +
      '<td contenteditable="true">' + e(g.ghi_chu_gc) + '</td>' +
      '<td class="r cot-gia" contenteditable="true">' + tien(g.don_gia_von) + '</td>' +
      '<td class="r cot-gia"><b contenteditable="true">' + tien(g.thanh_tien_von) + '</b></td>' +
    '</tr>').join('');
    const hang_ct = tk.chi_tiet.map((c) => '<tr>' +
      '<td class="c">' + c.stt + '</td>' +
      '<td class="c"><b contenteditable="true">' + e(c.ky_hieu) + '</b>' + (c.vi_tri_cua ? '<br><small>' + e(c.vi_tri_cua) + '</small>' : '') + '</td>' +
      '<td contenteditable="true"><b>' + e(c.loai_kinh) + '</b></td>' +
      '<td class="c"><b contenteditable="true" style="font-size:13px;color:#0a2540">' + c.rong + '</b></td>' +
      '<td class="c"><b contenteditable="true" style="font-size:13px;color:#0a2540">' + c.cao + '</b></td>' +
      '<td class="c"><b contenteditable="true" style="font-size:13px;color:#b91c1c">' + c.sl + '</b></td>' +
      '<td class="r">' + so2(c.dien_tich) + '</td>' +
      '<td contenteditable="true">' + e(c.vi_tri_kinh) + '</td>' +
      '<td contenteditable="true">' + e(c.ghi_chu_gc) + '</td>' +
    '</tr>').join('');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu đặt kính nhà máy — ' + e(tt.don || bg.cong_ty) + '</title><style>' +
      '@page{size:A4 portrait;margin:10mm 12mm}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      'body{font:12px/1.45 "Segoe UI",Arial,sans-serif;color:#0f172a;margin:0;padding:52px 12px 24px;background:#cbd5e1}' +
      '.in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b{color:#38bdf8;font-size:13px}.in .gian{flex:1}' +
      '.in button{height:28px;padding:0 11px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.in button.zalo{background:#0068ff;border-color:#0068ff}.in button.chinh{background:#16a34a;border-color:#16a34a;padding:0 14px}' +
      '.trang{max-width:192mm;margin:0 auto;background:#fff;padding:10mm 12mm;box-shadow:0 6px 24px rgba(10,37,64,.16);border-radius:4px}' +
      '.dau{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0a2540;padding-bottom:8px;margin-bottom:10px}' +
      '.dau-trai{display:flex;align-items:center;gap:10px}.dau-trai img{height:42px;width:auto;object-fit:contain}' +
      'h1{text-align:center;font-size:17px;color:#0a2540;margin:6px 0 2px;text-transform:uppercase}' +
      '.phu{text-align:center;color:#475569;font-size:11.5px;margin-bottom:10px}' +
      '.tt{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-left:4px solid #0a2540;border-radius:5px;padding:8px 12px;margin-bottom:10px}' +
      'table{border-collapse:collapse;width:100%;margin-bottom:10px}th{background:#0a2540!important;color:#fff!important;padding:6px 5px;font-size:11px;border:1px solid #0a2540}td{border:1px solid #94a3b8;padding:5px 6px;vertical-align:middle}td.c{text-align:center}td.r{text-align:right;white-space:nowrap}' +
      'body.an-gia .cot-gia{display:none!important}body.che-do-ct .bang-gop{display:none!important}body:not(.che-do-ct) .bang-ct{display:none!important}' +
      '.luu-y{background:#fffbeb;border:1px solid #fde68a;border-left:4px solid #d97706;border-radius:4px;padding:7px 10px;font-size:11.5px;margin-bottom:14px}' +
      '.ky{display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;font-weight:700;padding-bottom:60px;margin-top:14px}' +
      '@media print{.in{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff!important}.trang{max-width:none!important;padding:0!important;box-shadow:none!important}}' +
      '</style></head><body class="an-gia">' +
      '<div class="in">' +
        '<b>🪟 PHIẾU ĐẶT HÀNG GIA CÔNG KÍNH — ' + e(bg.cong_ty) + '</b>' +
        '<span class="gian"></span>' +
        '<button class="zalo" id="btn-zalo-kinh" onclick="copyZaloKinh()">📋 Copy đơn kính gửi Zalo Nhà máy</button>' +
        '<button onclick="document.body.classList.toggle(\'che-do-ct\')">🔀 Đổi: Gộp kích thước / Tách từng cửa</button>' +
        '<button onclick="document.body.classList.toggle(\'an-gia\')">👁 Hiện/Ẩn cột Giá vốn dự toán</button>' +
        '<button class="chinh" onclick="window.print()">🖨 In Phiếu đặt kính / Lưu PDF</button>' +
      '</div>' +
      '<div class="trang">' +
        '<div class="dau">' +
          '<div class="dau-trai"><img src="' + (kt.logo || M.LOGO_CTG_DATA || '') + '" alt="CTG"><div><b style="font-size:14px;color:#0a2540" contenteditable="true">' + e(bg.cong_ty) + '</b><div style="font-size:10.5px;color:#0052cc;font-weight:700">KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN</div><div style="font-size:10.5px;color:#475569" contenteditable="true">Đ/c: ' + e(bg.dia_chi) + ' · ĐT/Zalo: <b>' + e(bg.dien_thoai) + '</b></div></div></div>' +
          '<div style="text-align:right;font-size:11.5px">Số phiếu: <b contenteditable="true">' + e(ma_phieu) + '</b><br>Ngày đặt: <b contenteditable="true">' + e(ngay) + '</b></div>' +
        '</div>' +
        '<h1 contenteditable="true">PHIẾU ĐẶT HÀNG GIA CÔNG KÍNH NHÀ MÁY</h1>' +
        '<div class="phu" contenteditable="true">Kính gửi: Nhà máy Gia công Kính An toàn / Cường lực — Đề nghị gia công đúng kích thước &amp; tiêu chuẩn kỹ thuật dưới đây</div>' +
        '<div class="tt">' +
          '<div>Đơn vị đặt hàng: <b contenteditable="true">' + e(bg.cong_ty) + ' (' + e(bg.dien_thoai) + ')</b></div>' +
          '<div>Nhà máy cung cấp kính: <b contenteditable="true">………………………………………………</b></div>' +
          '<div>Công trình / Dự án: <b contenteditable="true">' + e(tt.cong_trinh || cd.bao_gia_cong_trinh || 'Theo đơn xưởng') + '</b></div>' +
          '<div>Khách hàng / Mã đơn: <b contenteditable="true">' + e([tt.khach || cd.bao_gia_khach, tt.don].filter(Boolean).join(' · ') || '………………') + '</b></div>' +
          '<div>Địa điểm giao kính: <b contenteditable="true">' + e(bg.dia_chi) + '</b></div>' +
          '<div>Tổng khối lượng đặt: <b style="color:#b91c1c">' + tk.tong_tam + ' tấm (' + so2(tk.tong_m2) + ' m²)</b></div>' +
        '</div>' +
        '<table class="bang-gop">' +
          '<thead><tr><th style="width:30px">STT</th><th>Chủng loại kính &amp; Độ dày</th><th style="width:76px">Rộng kính<br>(mm)</th><th style="width:76px">Cao kính<br>(mm)</th><th style="width:52px">Số tấm</th><th style="width:58px">Diện tích<br>(m²)</th><th>Ký hiệu cửa lắp</th><th>Quy cách gia công (Mài / Cường lực)</th><th class="cot-gia" style="width:74px">Đơn giá<br>(đ/m²)</th><th class="cot-gia" style="width:86px">Thành tiền<br>(đ)</th></tr></thead>' +
          '<tbody>' + hang_gop +
            '<tr style="background:#f1f5f9;font-weight:700"><td colspan="4" class="r">TỔNG CỘNG ĐƠN ĐẶT KÍNH:</td><td class="c" style="color:#b91c1c;font-size:13px">' + tk.tong_tam + '</td><td class="r" style="color:#0a2540;font-size:13px">' + so2(tk.tong_m2) + '</td><td colspan="2"></td><td class="cot-gia"></td><td class="r cot-gia" style="color:#0a2540;font-size:13px">' + tien(tk.tong_tien_von) + '</td></tr>' +
          '</tbody>' +
        '</table>' +
        '<table class="bang-ct">' +
          '<thead><tr><th style="width:30px">STT</th><th style="width:68px">Ký hiệu cửa</th><th>Chủng loại kính &amp; Độ dày</th><th style="width:76px">Rộng kính<br>(mm)</th><th style="width:76px">Cao kính<br>(mm)</th><th style="width:52px">Số tấm</th><th style="width:58px">Diện tích<br>(m²)</th><th style="width:80px">Vị trí</th><th>Quy cách gia công</th></tr></thead>' +
          '<tbody>' + hang_ct +
            '<tr style="background:#f1f5f9;font-weight:700"><td colspan="5" class="r">TỔNG CỘNG ĐƠN ĐẶT KÍNH:</td><td class="c" style="color:#b91c1c;font-size:13px">' + tk.tong_tam + '</td><td class="r" style="color:#0a2540;font-size:13px">' + so2(tk.tong_m2) + '</td><td colspan="2"></td></tr>' +
          '</tbody>' +
        '</table>' +
        '<div class="luu-y" contenteditable="true">' +
          '<b>📌 YÊU CẦU KỸ THUẬT GIA CÔNG &amp; GIAO NHẬN:</b><br>' +
          '1. Kích thước trên là <b>kích thước cắt kính thành phẩm thực tế (mm)</b> (đã trừ khe hở vào khung cánh). Dung sai cho phép ±1.0 mm.<br>' +
          '2. Toàn bộ các tấm kính dán tem ghi rõ <b>Ký hiệu cửa (D1, S1...)</b> và <b>Kích thước Rộng × Cao</b> ở góc tấm kính để xưởng lắp ráp nhanh.<br>' +
          '3. Kính không bị trầy xước, bọt khí, nổ cạnh; các tấm kính cường lực phải mài xiết cạnh trước khi tôi và đóng tem cường lực ở góc.' +
        '</div>' +
        '<div class="ky">' +
          '<div>NGƯỜI LẬP PHIẾU / KỸ THUẬT<br><small style="font-weight:400;color:#64748b">(Ký, ghi rõ họ tên)</small></div>' +
          '<div>NHÀ MÁY KÍNH XÁC NHẬN<br><small style="font-weight:400;color:#64748b">(Xác nhận quy cách &amp; ngày giao)</small></div>' +
          '<div>ĐẠI DIỆN ĐẶT HÀNG (' + e(bg.cong_ty) + ')<br><small style="font-weight:400;color:#64748b">(Ký duyệt đặt hàng)</small></div>' +
        '</div>' +
      '</div>' +
      '<script>' +
      'var TIN_ZALO_KINH=' + JSON.stringify(tk.tin_zalo) + ';' +
      'function copyZaloKinh(){' +
        'try{var ta=document.createElement("textarea");ta.value=TIN_ZALO_KINH;ta.style.cssText="position:fixed;opacity:0";document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);}catch(e){}' +
        'if(navigator.clipboard&&navigator.clipboard.writeText){try{navigator.clipboard.writeText(TIN_ZALO_KINH);}catch(e){}}' +
        'var b=document.getElementById("btn-zalo-kinh");if(b)b.textContent="✅ Đã Copy đơn kính! Qua Zalo Nhà máy bấm Ctrl+V";' +
      '}' +
      '</script></body></html>';
  };

  /**
   * Xuất Biên bản Khảo sát & Đo đạc Kích thước Thực tế Công trình (in A4, kèm hình vẽ kỹ thuật thu nhỏ & Lỗ Ban 52.2cm).
   */
  M.htmlPhieuKhaoSat = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const bg = Object.assign({ cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989' }, cd.bao_gia || {});
    const kt = cd.khung_ten || {};
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const hang = (bo || []).map((b, i) => {
      const f = b.cau_hinh || b;
      const rong = Math.round(Number(b.rong || f.rong) || 0);
      const cao = Math.round(Number(b.cao || f.cao) || 0);
      const sl = Math.max(1, Number(b.so_luong || f.so_luong) || 1);
      const lb = M.thongThuyBo ? M.thongThuyBo(f) : null;
      const svg_str = b.svg || (f && M.veSvg && M.tinh && M.chuanHoa ? M.veSvg(M.tinh(M.chuanHoa(f, cd), { khung: 45, do: 38 }, { chia_deu: 'tim' }), { rong: 130, cao_max: 95, co_kt: false }) : '');
      const chieu = M.tenChieuMo ? M.tenChieuMo(f, true) : '';
      const lb_html = lb ? ('<div style="margin-top:3px;font-size:10.5px;color:' + (lb.ca_hai_tot ? '#15803d' : '#b45309') + ';font-weight:700">🧭 TT: ' + lb.rong_tt + '×' + lb.cao_tt + 'mm<br>' + (lb.ca_hai_tot ? ('★ Đỏ: ' + e(lb.lb_rong.cung) + ' · ' + e(lb.lb_cao.cung)) : ('R:' + e(lb.lb_rong.cung) + ' / C:' + e(lb.lb_cao.cung))) + '</div>') : '';
      return '<tr class="dong-ks">' +
        '<td class="c"><b>' + (i + 1) + '</b></td>' +
        '<td class="c"><b style="font-size:13px;color:#0a2540" contenteditable="true">' + e(b.ky_hieu || f.ky_hieu || ('C' + (i + 1))) + '</b><div style="font-size:10.5px;color:#475569" contenteditable="true">' + e(b.vi_tri || f.vi_tri || 'Vị trí...') + '</div><div style="font-size:11px;font-weight:700;margin-top:2px" contenteditable="true">SL: ' + sl + ' bộ</div></td>' +
        '<td class="c" style="padding:4px">' + (svg_str || '') + (chieu ? '<div style="font-size:9.5px;font-weight:700;color:#0f4c81;margin-top:2px" contenteditable="true">' + e(chieu) + '</div>' : '') + '</td>' +
        '<td contenteditable="true"><b>' + e(b.mo_ta || (M.moTa ? M.moTa(f) : 'Bộ cửa nhôm kính')) + '</b><div style="font-size:10.5px;color:#334155;margin-top:2px">• Thiết kế phủ bì: <b>' + rong + ' × ' + cao + ' mm</b></div>' + lb_html + '</td>' +
        '<td contenteditable="true" style="font-size:11px;line-height:1.65">' +
          '<div>• Rộng ô chờ: <b>……………… mm</b></div>' +
          '<div>• Cao ô chờ: <b>……………… mm</b></div>' +
          '<div>• Đường chéo: ……………… mm</div>' +
        '</td>' +
        '<td contenteditable="true" style="font-size:11px;line-height:1.65">' +
          '<div>• Dày tường: ☐ 100  ☐ 200</div>' +
          '<div>• Cốt nền / Bệ: ………………</div>' +
          '<div>• Chốt mở: ☐ Ngoài  ☐ Trong</div>' +
        '</td>' +
      '</tr>';
    }).join('');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu khảo sát công trình — ' + e(tt.khach || bg.cong_ty) + '</title><style>' +
      '@page{size:A4 portrait;margin:10mm 12mm}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      'body{font:12px/1.42 "Segoe UI",Arial,sans-serif;color:#0f172a;margin:0;padding:52px 12px 24px;background:#cbd5e1}' +
      '.in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b{color:#38bdf8;font-size:13px}.in .gian{flex:1}' +
      '.in button{height:28px;padding:0 11px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.in button.chinh{background:#16a34a;border-color:#16a34a;padding:0 14px}' +
      '.trang{max-width:192mm;margin:0 auto;background:#fff;padding:10mm 12mm;box-shadow:0 6px 24px rgba(10,37,64,.16);border-radius:4px}' +
      '.dau{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0a2540;padding-bottom:8px;margin-bottom:8px}' +
      '.dau-trai{display:flex;align-items:center;gap:10px}.dau-trai img{height:40px;width:auto;object-fit:contain}' +
      'h1{text-align:center;font-size:16.5px;color:#0a2540;margin:4px 0 2px;text-transform:uppercase}' +
      '.tt{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-left:4px solid #0a2540;border-radius:5px;padding:7px 12px;margin:8px 0 10px}' +
      'table{border-collapse:collapse;width:100%;margin-bottom:10px}th{background:#0a2540!important;color:#fff!important;padding:5px 4px;font-size:11px;border:1px solid #0a2540}td{border:1px solid #94a3b8;padding:5px 6px;vertical-align:middle}td.c{text-align:center}' +
      'td svg{max-width:120px;max-height:85px;display:block;margin:0 auto}' +
      '.ky{display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;font-weight:700;padding-bottom:58px;margin-top:12px}' +
      '@media print{.in{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff!important}.trang{max-width:none!important;padding:0!important;box-shadow:none!important}}' +
      '</style></head><body>' +
      '<div class="in">' +
        '<b>📏 PHIẾU KHẢO SÁT &amp; CHỐT KÍCH THƯỚC CÔNG TRÌNH — ' + e(bg.cong_ty) + '</b>' +
        '<span class="gian"></span>' +
        '<button onclick="themDongKs()">➕ Thêm dòng trống khảo sát phát sinh</button>' +
        '<button class="chinh" onclick="window.print()">🖨 In Phiếu khảo sát / Lưu PDF</button>' +
      '</div>' +
      '<div class="trang">' +
        '<div class="dau">' +
          '<div class="dau-trai"><img src="' + (kt.logo || M.LOGO_CTG_DATA || '') + '" alt="CTG"><div><b style="font-size:13.5px;color:#0a2540">' + e(bg.cong_ty) + '</b><div style="font-size:10px;color:#0052cc;font-weight:700">KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN</div><div style="font-size:10px;color:#475569">Đ/c: ' + e(bg.dia_chi) + ' · Hotline/Zalo: <b>' + e(bg.dien_thoai) + '</b></div></div></div>' +
          '<div style="text-align:right;font-size:11px">Ngày khảo sát: <b contenteditable="true">' + e(ngay) + '</b><br>Kỹ thuật đo: <b contenteditable="true">' + e(kt.nguoi_ve || '……………………') + '</b></div>' +
        '</div>' +
        '<h1 contenteditable="true">BIÊN BẢN KHẢO SÁT &amp; CHỐT KÍCH THƯỚC Ô CHỜ THỰC TẾ</h1>' +
        '<div class="tt">' +
          '<div>Chủ đầu tư / Khách hàng: <b contenteditable="true">' + e(tt.khach || cd.bao_gia_khach || '……………………………………') + '</b></div>' +
          '<div>Số điện thoại liên hệ: <b contenteditable="true">………………………………</b></div>' +
          '<div>Địa chỉ công trình: <b contenteditable="true">' + e(tt.cong_trinh || cd.bao_gia_cong_trinh || '……………………………………') + '</b></div>' +
          '<div>Hệ nhôm / Màu sắc dự kiến: <b contenteditable="true">' + e(kt.mau_nhom || 'Xám đá (Ghi sần)') + '</b></div>' +
        '</div>' +
        '<table>' +
          '<thead><tr><th style="width:26px">STT</th><th style="width:68px">Ký hiệu<br>Vị trí</th><th style="width:128px">Sơ đồ thiết kế<br>&amp; Hướng mở</th><th>Quy cách &amp; Kích thước Thông thủy<br>(Thước Lỗ Ban 52.2cm)</th><th style="width:142px">Số đo Ô chờ Thực tế<br>(Ghi tại công trình)</th><th style="width:148px">Kiểm tra Hiện trạng<br>(Tường · Cốt nền · Mở)</th></tr></thead>' +
          '<tbody id="tbody-ks">' + hang + '</tbody>' +
        '</table>' +
        '<div style="font-size:11px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:4px;padding:6px 10px" contenteditable="true">' +
          '<b>📌 Ghi chú khảo sát hiện trường:</b> Kiểm tra kỹ độ vuông góc 2 đường chéo ô chờ, cốt nền gạch hoàn thiện đối với cửa đi, vị trí vướng dầm/hộp rèm/lan can và hướng vận chuyển kính khổ lớn lên tầng.' +
        '</div>' +
        '<div class="ky">' +
          '<div>CHỦ ĐẦU TƯ / CHỈ HUY TRƯỞNG<br><small style="font-weight:400;color:#64748b">(Xác nhận vị trí, cốt nền &amp; hướng mở)</small></div>' +
          '<div>KỸ THUẬT KHẢO SÁT ĐO ĐẠC<br><small style="font-weight:400;color:#64748b">(Ký, ghi rõ họ tên)</small></div>' +
          '<div>PHÒNG KỸ THUẬT SẢN XUẤT<br><small style="font-weight:400;color:#64748b">(Kiểm tra trước khi cắt nhôm)</small></div>' +
        '</div>' +
      '</div>' +
      '<script>' +
      'function themDongKs(){' +
        'var tb=document.getElementById("tbody-ks");if(!tb)return;' +
        'var stt=tb.querySelectorAll("tr").length+1;' +
        'var tr=document.createElement("tr");tr.className="dong-ks";' +
        'tr.innerHTML=\'<td class="c"><b>\'+stt+\'</b></td><td class="c"><b contenteditable="true">C\'+stt+\'</b><div style="font-size:10.5px;color:#475569" contenteditable="true">Vị trí...</div><div style="font-size:11px;font-weight:700">SL: 1 bộ</div></td><td class="c" contenteditable="true" style="color:#64748b;font-size:10.5px">(Vẽ phác tay tại công trường)</td><td contenteditable="true"><b>Bộ cửa phát sinh...</b><div style="font-size:10.5px;margin-top:2px">• Phủ bì dự kiến: ……… × ……… mm</div></td><td contenteditable="true" style="font-size:11px;line-height:1.65"><div>• Rộng ô chờ: <b>……………… mm</b></div><div>• Cao ô chờ: <b>……………… mm</b></div><div>• Đường chéo: ……………… mm</div></td><td contenteditable="true" style="font-size:11px;line-height:1.65"><div>• Dày tường: ☐ 100  ☐ 200</div><div>• Cốt nền / Bệ: ………………</div><div>• Chốt mở: ☐ Ngoài  ☐ Trong</div></td>\';' +
        'tb.appendChild(tr);' +
      '}' +
      '</script></body></html>';
  };

  /**
   * Xuất Bảng Tổng Hợp Vật Tư Sản Xuất · Sơ Đồ Cắt Thanh Nhôm 5.8m Trực Quan & Dự Toán Lãi Lỗ (A4).
   */
  M.htmlBangVatTu = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const bg = Object.assign({ cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989' }, cd.bao_gia || {});
    const kt = cd.khung_ten || {};
    const sx = Object.assign({ cay: 5800, hao_dau: 10, mach: 12 }, cd.san_xuat || {}, { cay: tt.cay || (cd.san_xuat && cd.san_xuat.cay) || 5800 });
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so1 = (v) => String(Math.round((Number(v) || 0) * 10) / 10).replace('.', ',');
    const so2 = (v) => String(Math.round((Number(v) || 0) * 100) / 100).replace('.', ',');
    const tien = M.tien || ((v) => String(Math.round(Number(v) || 0)));
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const bo_day_du = (bo || []).map((b) => Object.assign({}, b, { boc_tach: M.bocTachTuKeHoach(b, cd) }));
    const ds_cat = M.dsCat(bo_day_du);
    const ds_cay = M.toiUuCay(ds_cat, sx);
    const tk_kinh = M.tongHopDatKinh(bo_day_du, cd);
    const ds_goc = (bo || []).map((b) => ({ id: b.id, cau_hinh: b.cau_hinh || b, gia: b.gia }));
    const th_pk = M.tongHopPhuKienVaNhom ? M.tongHopPhuKienVaNhom(ds_goc, cd) : { phu_kien: [], he_nhom: [], tong_kg: 0, tong_von: 0, tong_ban: 0, tong_lai: 0 };

    // 1. Gộp tổng số cây nhôm 5.8m cần xuất kho theo từng Mã thanh
    const map_cay = {};
    ds_cay.forEach((c) => {
      const k = c.ma + '|' + c.ten;
      if (!map_cay[k]) map_cay[k] = { ma: c.ma, ten: c.ten, mau: c.mau || kt.mau_nhom || 'Xám đá', dai_cay: c.cay, so_cay: 0, tong_doan: 0, tong_du: 0, tong_pt: 0 };
      map_cay[k].so_cay += 1;
      map_cay[k].tong_doan += c.doan.length;
      map_cay[k].tong_du += Math.max(0, c.du || 0);
      map_cay[k].tong_pt += (c.dung_pt || 0);
    });
    const ds_nhom_gop = Object.keys(map_cay).map((k, idx) => {
      const m = map_cay[k];
      return '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><b>' + e(m.ma) + '</b></td>' +
        '<td>' + e(m.ten) + '</td>' +
        '<td class="c">' + e(m.mau) + '</td>' +
        '<td class="c">' + m.dai_cay + ' mm</td>' +
        '<td class="c"><b style="color:#b91c1c;font-size:13px">' + m.so_cay + ' cây</b></td>' +
        '<td class="c">' + m.tong_doan + ' đoạn</td>' +
        '<td class="r">' + so1(m.tong_pt / Math.max(1, m.so_cay)) + '%</td>' +
      '</tr>';
    }).join('');

    // 2. Sơ đồ cắt thanh nhôm trực quan theo tỷ lệ
    const so_do_html = ds_cay.slice(0, 60).map((c) => {
      const dai_cay = Math.max(1000, Number(c.cay) || 5800);
      const mau_doan = ['#0284c7', '#0f4c81', '#0369a1', '#1d4ed8', '#0d9488', '#4338ca'];
      const thanh_doan = c.doan.map((d, j) => {
        const pt = Math.max(4, Math.min(100, Math.round((d.dai / dai_cay) * 1000) / 10));
        return '<div class="doan-cat" style="width:' + pt + '%;background:' + mau_doan[j % mau_doan.length] + '" title="' + d.dai + 'mm (' + e(d.ky_hieu) + ')"><span><b>' + Math.round(d.dai) + '</b> <small>(' + e(d.ky_hieu) + ')</small></span></div>';
      }).join('');
      const du_mm = Math.max(0, Math.round(c.du || 0));
      const du_html = du_mm > 0 ? '<div class="doan-du" style="flex:1" title="Đoạn nhôm dư: ' + du_mm + 'mm">' + (du_mm >= 600 ? '♻ Dư ' + du_mm + 'mm (tận dụng được)' : 'Dư ' + du_mm + 'mm') + '</div>' : '';
      return '<div class="dong-cay">' +
        '<div class="nhan-cay"><b>' + e(c.ma) + '</b> · ' + e(c.ten) + ' <span class="badge-cay">Cây #' + c.so_cay + ' (' + dai_cay + 'mm · Đạt ' + so1(c.dung_pt) + '%)</span></div>' +
        '<div class="thanh-cay">' + thanh_doan + du_html + '</div>' +
      '</div>';
    }).join('');

    // 3. Bảng kiểm soạn Phụ kiện kho
    const hang_pk = (th_pk.phu_kien || []).map((p, idx) => '<tr>' +
      '<td class="c">☐</td>' +
      '<td class="c">' + (idx + 1) + '</td>' +
      '<td><b>' + e(p.ma) + '</b></td>' +
      '<td>' + e(p.ten) + '</td>' +
      '<td class="c">' + e(p.dvt) + '</td>' +
      '<td class="c"><b style="color:#0a2540;font-size:12.5px">' + so1(p.sl) + '</b></td>' +
      '<td>' + e((p.cua || []).join(', ')) + '</td>' +
      '<td class="r cot-von">' + tien(p.gia_von) + '</td>' +
      '<td class="r cot-von"><b>' + tien(p.tien_von) + '</b></td>' +
    '</tr>').join('');

    const tong_cay_all = ds_cay.length;
    const an_von = !!tt.an_von;
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Tổng hợp Vật tư & Sơ đồ cắt nhôm — ' + e(tt.don || bg.cong_ty) + '</title><style>' +
      '@page{size:A4 portrait;margin:10mm 12mm}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      'body{font:12px/1.42 "Segoe UI",Arial,sans-serif;color:#0f172a;margin:0;padding:52px 12px 24px;background:#cbd5e1}' +
      '.in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b{color:#38bdf8;font-size:13px}.in .gian{flex:1}' +
      '.in button{height:28px;padding:0 11px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.in button.chinh{background:#16a34a;border-color:#16a34a;padding:0 14px}' +
      '.trang{max-width:192mm;margin:0 auto;background:#fff;padding:10mm 12mm;box-shadow:0 6px 24px rgba(10,37,64,.16);border-radius:4px}' +
      '.dau{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0a2540;padding-bottom:8px;margin-bottom:8px}' +
      '.dau-trai{display:flex;align-items:center;gap:10px}.dau-trai img{height:40px;width:auto;object-fit:contain}' +
      'h1{text-align:center;font-size:16.5px;color:#0a2540;margin:4px 0 6px;text-transform:uppercase}' +
      'h2{font-size:13px;color:#0a2540;margin:12px 0 5px;padding-bottom:3px;border-bottom:1.5px solid #cbd5e1;text-transform:uppercase}' +
      '.kpi-luoi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}' +
      '.kpi{background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #0a2540;border-radius:5px;padding:6px 9px}' +
      '.kpi small{display:block;font-size:10.5px;color:#64748b;font-weight:600}.kpi b{font-size:14px;color:#0a2540}' +
      'table{border-collapse:collapse;width:100%;margin-bottom:8px}th{background:#0a2540!important;color:#fff!important;padding:5px 4px;font-size:11px;border:1px solid #0a2540}td{border:1px solid #94a3b8;padding:4px 6px;vertical-align:middle}td.c{text-align:center}td.r{text-align:right;white-space:nowrap}' +
      '.dong-cay{margin-bottom:6px;page-break-inside:avoid}.nhan-cay{font-size:11px;margin-bottom:2px;display:flex;justify-content:space-between}' +
      '.badge-cay{background:#e0f2fe;color:#0369a1;font-weight:700;padding:0 6px;border-radius:4px;font-size:10.5px}' +
      '.thanh-cay{display:flex;height:22px;border:1px solid #0a2540;border-radius:4px;overflow:hidden;background:#f1f5f9}' +
      '.doan-cat{color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;border-right:1.5px solid #fff;overflow:hidden;white-space:nowrap;padding:0 3px}' +
      '.doan-du{font-size:9.5px;color:#475569;display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(45deg,#f1f5f9,#f1f5f9 5px,#e2e8f0 5px,#e2e8f0 10px)}' +
      'body.an-von .cot-von,body.an-von .khung-tai-chinh{display:none!important}' +
      '.ky{display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;font-weight:700;padding-bottom:55px;margin-top:14px}' +
      '@media print{.in{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff!important}.trang{max-width:none!important;padding:0!important;box-shadow:none!important}}' +
      '</style></head><body class="' + (an_von ? 'an-von' : '') + '">' +
      '<div class="in">' +
        '<b>📦 BẢNG TỔNG HỢP VẬT TƯ &amp; SƠ ĐỒ CẮT NHÔM — ' + e(bg.cong_ty) + '</b>' +
        '<span class="gian"></span>' +
        '<button onclick="document.body.classList.toggle(\'an-von\')">👁 Ẩn/Hiện Giá vốn &amp; Lợi nhuận (khi in cho xưởng)</button>' +
        '<button class="chinh" onclick="window.print()">🖨 In Phiếu Vật tư / Lưu PDF</button>' +
      '</div>' +
      '<div class="trang">' +
        '<div class="dau">' +
          '<div class="dau-trai"><img src="' + (kt.logo || M.LOGO_CTG_DATA || '') + '" alt="CTG"><div><b style="font-size:13.5px;color:#0a2540">' + e(bg.cong_ty) + '</b><div style="font-size:10px;color:#0052cc;font-weight:700">KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN</div><div style="font-size:10px;color:#475569">Đ/c: ' + e(bg.dia_chi) + ' · ĐT: <b>' + e(bg.dien_thoai) + '</b></div></div></div>' +
          '<div style="text-align:right;font-size:11px">Đơn hàng: <b>' + e(tt.don || '') + '</b><br>Khách hàng: <b>' + e(tt.khach || cd.bao_gia_khach || '—') + '</b> · Ngày: ' + e(ngay) + '</div>' +
        '</div>' +
        '<h1 contenteditable="true">PHIẾU TỔNG HỢP VẬT TƯ SẢN XUẤT &amp; SƠ ĐỒ CẮT NHÔM</h1>' +
        '<div class="kpi-luoi">' +
          '<div class="kpi"><small>1. Tổng cây nhôm (' + sx.cay + 'mm)</small><b>' + tong_cay_all + ' cây (' + so1(th_pk.tong_kg) + ' kg)</b></div>' +
          '<div class="kpi"><small>2. Tổng kính gia công</small><b>' + tk_kinh.tong_tam + ' tấm (' + so2(tk_kinh.tong_m2) + ' m²)</b></div>' +
          '<div class="kpi"><small>3. Hạng mục Phụ kiện khoá</small><b>' + (th_pk.phu_kien || []).length + ' mã vật tư</b></div>' +
          '<div class="kpi khung-tai-chinh"><small>4. Tổng Vốn → Lãi dự kiến</small><b style="color:#15803d">' + tien(th_pk.tong_von) + ' → +' + tien(th_pk.tong_lai) + ' đ</b></div>' +
        '</div>' +
        '<h2>I. BẢNG TỔNG HỢP NHÔM THANH CẦN XUẤT KHO / ĐẶT HÀNG (' + tong_cay_all + ' CÂY)</h2>' +
        '<table><thead><tr><th style="width:28px">STT</th><th style="width:90px">Mã thanh</th><th>Tên thanh nhôm định hình</th><th style="width:90px">Màu sắc</th><th style="width:74px">Dài cây</th><th style="width:78px">Số cây cần</th><th style="width:74px">Tổng đoạn</th><th style="width:82px">Hiệu suất TB</th></tr></thead><tbody>' + ds_nhom_gop + '</tbody></table>' +
        '<h2>II. SƠ ĐỒ CẮT THANH NHÔM TỐI ƯU TRỰC QUAN (' + tong_cay_all + ' CÂY × ' + sx.cay + 'MM)</h2>' +
        '<div>' + so_do_html + '</div>' +
        '<h2>III. PHIẾU SOẠN KHO PHỤ KIỆN KHOÁ · BẢN LỀ · VẬT TƯ PHỤ</h2>' +
        '<table><thead><tr><th style="width:28px">Soạn</th><th style="width:28px">STT</th><th style="width:72px">Mã PK</th><th>Tên Phụ kiện · Khoá · Bản lề · Vật tư</th><th style="width:48px">ĐVT</th><th style="width:58px">Số lượng</th><th>Dùng cho cửa</th><th class="cot-von" style="width:78px">Giá vốn</th><th class="cot-von" style="width:88px">Thành tiền vốn</th></tr></thead><tbody>' + hang_pk + '</tbody></table>' +
        '<div class="khung-tai-chinh" style="background:#f0fdf4;border:1px solid #86efac;border-left:4px solid #16a34a;border-radius:5px;padding:8px 12px;margin-top:8px">' +
          '<b>💰 TỔNG HỢP CHI PHÍ VẬT TƯ &amp; HIỆU QUẢ ĐƠN HÀNG (CHỈ CHỦ XƯỞNG XEM):</b><br>' +
          '• Vốn Nhôm (' + so1(th_pk.tong_kg) + ' kg): <b>' + tien(th_pk.tong_von_nhom) + ' đ</b> &nbsp;|&nbsp; Vốn Kính (' + so2(tk_kinh.tong_m2) + ' m²): <b>' + tien(th_pk.tong_von_kinh) + ' đ</b> &nbsp;|&nbsp; Vốn Phụ kiện: <b>' + tien(th_pk.tong_von_pk) + ' đ</b><br>' +
          '• <b>Tổng giá vốn vật tư: ' + tien(th_pk.tong_von) + ' đ</b> &nbsp;→&nbsp; <b>Giá bán báo khách: ' + tien(th_pk.tong_ban) + ' đ</b> &nbsp;→&nbsp; <b style="color:#15803d">Lãi gộp dự kiến: ' + tien(th_pk.tong_lai) + ' đ (' + (th_pk.tong_ban > 0 ? so1((th_pk.tong_lai / th_pk.tong_ban) * 100) : '0') + '%)</b>' +
        '</div>' +
        '<div class="ky">' +
          '<div>THỦ KHO SOẠN VẬT TƯ<br><small style="font-weight:400;color:#64748b">(Ký xác nhận xuất kho)</small></div>' +
          '<div>TỔ TRƯỞNG SẢN XUẤT<br><small style="font-weight:400;color:#64748b">(Nhận nhôm, kính &amp; phụ kiện)</small></div>' +
          '<div>QUẢN LÝ XƯỞNG DUYỆT<br><small style="font-weight:400;color:#64748b">(Ký duyệt lệnh sản xuất)</small></div>' +
        '</div>' +
      '</div></body></html>';
  };

  /**
   * Xuất Bảng Phối Cảnh Mặt Đứng & Thống Kê Cửa Toàn Công Trình theo đúng tỷ lệ thực tế (Visual Door Schedule A4 Landscape, v0.5.3).
   * Xếp các bộ cửa đứng cạnh nhau theo tỷ lệ đồng nhất (căn theo cốt đỉnh cửa hoặc cốt nền) và gom theo Tầng lắp đặt.
   */
  M.htmlBangMatDung = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const bg = Object.assign({ cong_ty: 'CTG WINDOWS & DOOR', dia_chi: '105C Tô Hiệu, TP Sơn La', dien_thoai: '0944.886.989' }, cd.bao_gia || {});
    const kt = cd.khung_ten || {};
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so2 = (v) => String(Math.round((Number(v) || 0) * 100) / 100).replace('.', ',');
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const max_cao = Math.max(2400, ...((bo || []).map((b) => Number(b.cao || (b.cau_hinh && b.cau_hinh.cao)) || 2000)));
    const px_per_mm = 175 / max_cao; // chiều cao tối đa = 175px trên bản vẽ mặt đứng
    const doanTang = (vt) => {
      const s = String(vt || '').trim();
      const m = s.match(/tầng\s*(\d+|mái|tum|trệt|hầm)/i);
      if (m) return 'Tầng ' + m[1].charAt(0).toUpperCase() + m[1].slice(1);
      if (/mặt\s*tiền|phòng\s*khách|sảnh|bếp/i.test(s)) return 'Tầng 1 / Khu vực chính';
      return 'Khu vực chung';
    };
    const nhom_tang = {};
    let tong_bo = 0, tong_m2 = 0;
    const ds_item = (bo || []).map((b, i) => {
      const f = M.chuanHoa ? M.chuanHoa(b.cau_hinh || b, cd) : (b.cau_hinh || b);
      const rong = Math.max(300, Math.round(Number(b.rong || f.rong) || 1000));
      const cao = Math.max(300, Math.round(Number(b.cao || f.cao) || 1000));
      const sl = Math.max(1, Number(b.so_luong || f.so_luong) || 1);
      const dt = Math.round(((rong * cao * sl) / 1e4)) / 100;
      tong_bo += sl; tong_m2 += dt;
      const w_px = Math.max(38, Math.min(260, Math.round(rong * px_per_mm)));
      const h_px = Math.max(32, Math.min(185, Math.round(cao * px_per_mm)));
      const svg_str = (M.veSvg && M.tinh) ? M.veSvg(M.tinh(Object.assign({}, f, { rong: rong, cao: cao }), { khung: 45, do: 38 }, { chia_deu: 'tim' }), { rong: w_px, cao_max: h_px, co_kt: false }) : (b.svg || '');
      const lb = M.thongThuyBo ? M.thongThuyBo(Object.assign({}, f, { rong: rong, cao: cao })) : null;
      const chieu = M.tenChieuMo ? M.tenChieuMo(f, true) : '';
      const tang = doanTang(b.vi_tri || f.vi_tri);
      const cot_day = f.loai === 'cua_so' ? Math.max(0, Math.round((2200 - cao) * px_per_mm * 0.45)) : 0;
      const html_cua = '<div class="o-mat-dung" data-tang="' + e(tang) + '">' +
        '<div class="nhan-tren"><span class="ky-md" contenteditable="true">' + e(b.ky_hieu || f.ky_hieu || ('C' + (i + 1))) + '</span> <small>×' + sl + ' bộ</small></div>' +
        '<div class="kt-md" contenteditable="true">' + rong + ' × ' + cao + '</div>' +
        '<div class="khung-ve-md" style="height:190px"><div class="hop-svg-md" style="width:' + w_px + 'px;height:' + h_px + 'px;margin-bottom:' + cot_day + 'px">' + svg_str + '</div></div>' +
        '<div class="chan-md">' +
          '<div class="mo-md">' + e(chieu) + '</div>' +
          (lb ? '<div class="lb-md" style="color:' + (lb.ca_hai_tot ? '#15803d' : '#475569') + '">TT: ' + lb.rong_tt + '×' + lb.cao_tt + (lb.ca_hai_tot ? ' ★Đỏ' : '') + '</div>' : '') +
          '<div class="vt-md" contenteditable="true">' + e(b.vi_tri || f.vi_tri || tang) + '</div>' +
          '<div class="dt-md">' + so2(dt) + ' m²</div>' +
        '</div>' +
      '</div>';
      nhom_tang[tang] = nhom_tang[tang] || { ten: tang, sl: 0, m2: 0, html: [] };
      nhom_tang[tang].sl += sl;
      nhom_tang[tang].m2 = Math.round((nhom_tang[tang].m2 + dt) * 100) / 100;
      nhom_tang[tang].html.push(html_cua);
      return html_cua;
    });
    tong_m2 = Math.round(tong_m2 * 100) / 100;
    const h_nguoi = Math.round(1700 * px_per_mm);
    const nguoi_svg = '<div class="o-mat-dung nguoi-mau" title="Chiều cao người đứng chuẩn 1.70m để đối chiếu tỷ lệ cửa"><div class="nhan-tren"><small>Tỷ lệ chuẩn</small></div><div class="kt-md">Cao 1700mm</div><div class="khung-ve-md" style="height:190px"><svg viewBox="0 0 40 120" style="height:' + h_nguoi + 'px;width:auto"><circle cx="20" cy="14" r="9" fill="#64748b"/><path d="M8 42 C8 30 32 30 32 42 L30 74 L25 74 L24 116 L16 116 L15 74 L10 74 Z" fill="#64748b"/></svg></div><div class="chan-md"><div class="vt-md">Người 1m70</div><div class="dt-md">Cốt ±0.00</div></div></div>';
    const html_theo_tang = Object.keys(nhom_tang).map((k) => {
      const g = nhom_tang[k];
      return '<div class="khoi-tang"><div class="tieu-tang"><b>🏢 ' + e(g.ten) + '</b><span>Tổng: <b>' + g.sl + ' bộ</b> (' + so2(g.m2) + ' m²)</span></div><div class="hang-mat-dung">' + nguoi_svg + g.html.join('') + '</div></div>';
    }).join('');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phối cảnh mặt đứng cửa toàn công trình — ' + e(tt.khach || bg.cong_ty) + '</title><style>' +
      '@page{size:A4 landscape;size:landscape;margin:0}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      'body{font:11.5px/1.4 "Segoe UI",Arial,sans-serif;color:#0f172a;margin:0;padding:50px 12px 20px;background:#cbd5e1}' +
      '.in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b{color:#38bdf8;font-size:13px}.in .gian{flex:1}' +
      '.in button{height:28px;padding:0 11px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.in button.chinh{background:#16a34a;border-color:#16a34a;padding:0 14px}' +
      '.trang{width:285mm;max-width:100%;margin:0 auto;background:#fff;padding:8mm 10mm;box-shadow:0 6px 24px rgba(10,37,64,.16);border-radius:4px}' +
      '.dau{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0a2540;padding-bottom:6px;margin-bottom:8px}' +
      '.dau-trai{display:flex;align-items:center;gap:10px}.dau-trai img{height:40px;width:auto;object-fit:contain}' +
      'h1{font-size:16px;color:#0a2540;margin:0;text-transform:uppercase}' +
      '.khoi-tang{margin-bottom:12px;border:1px solid #cbd5e1;border-radius:6px;overflow:hidden;page-break-inside:avoid}' +
      '.tieu-tang{background:#0a2540!important;color:#fff!important;padding:5px 12px;display:flex;justify-content:space-between;font-size:12px}' +
      '.hang-mat-dung{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;padding:12px 14px 10px;background:linear-gradient(180deg,#f8fafc 0%,#fff 85%,#e2e8f0 100%)}' +
      '.o-mat-dung{display:flex;flex-direction:column;align-items:center;min-width:68px}' +
      '.nhan-tren{margin-bottom:2px}.ky-md{background:#0a2540;color:#fff;font-weight:800;font-size:11.5px;padding:1px 7px;border-radius:4px}' +
      '.kt-md{font-size:10.5px;font-weight:700;color:#0f4c81;margin-bottom:3px}' +
      '.khung-ve-md{display:flex;align-items:flex-end;justify-content:center;border-bottom:2.5px solid #0a2540;padding:0 4px}' +
      '.hop-svg-md{display:flex;align-items:center;justify-content:center}.hop-svg-md svg{width:100%;height:100%}' +
      '.chan-md{text-align:center;margin-top:4px;line-height:1.28}' +
      '.mo-md{font-size:9.5px;font-weight:700;color:#b91c1c}.lb-md{font-size:9.5px;font-weight:700}.vt-md{font-size:10px;color:#334155;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dt-md{font-size:10px;font-weight:700;color:#0a2540}' +
      'body.che-do-chung .theo-tang{display:none!important}body:not(.che-do-chung) .toan-nha{display:none!important}' +
      'body.an-nguoi .nguoi-mau{display:none!important}' +
      '@media print{.in{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff!important}.trang{width:100%!important;padding:6mm 8mm!important;box-shadow:none!important}}' +
      '</style></head><body>' +
      '<div class="in">' +
        '<b>🏢 BẢNG PHỐI CẢNH MẶT ĐỨNG CỬA TOÀN CÔNG TRÌNH (TỶ LỆ THỰC TẾ)</b>' +
        '<span class="gian"></span>' +
        '<button onclick="document.body.classList.toggle(\'che-do-chung\')">🔀 Đổi: Gom theo Tầng / Xếp chung cả nhà</button>' +
        '<button onclick="document.body.classList.toggle(\'an-nguoi\')">🧍 Hiện/Ẩn Người mẫu 1m70</button>' +
        '<button class="chinh" onclick="window.print()">🖨 In Mặt đứng A4 Ngang / Lưu PDF</button>' +
      '</div>' +
      '<div class="trang">' +
        '<div class="dau">' +
          '<div class="dau-trai"><img src="' + (kt.logo || M.LOGO_CTG_DATA || '') + '" alt="CTG"><div><b style="font-size:14px;color:#0a2540">' + e(bg.cong_ty) + '</b><div style="font-size:10px;color:#0052cc;font-weight:700">KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN</div></div></div>' +
          '<div style="text-align:center"><h1>BẢNG PHỐI CẢNH MẶT ĐỨNG &amp; ĐỐI CHIẾU TỶ LỆ CỬA TOÀN CÔNG TRÌNH</h1><div style="font-size:11px;color:#475569">Khách hàng: <b contenteditable="true">' + e(tt.khach || cd.bao_gia_khach || 'Quý khách') + '</b> · Công trình: <b contenteditable="true">' + e(tt.cong_trinh || cd.bao_gia_cong_trinh || 'Theo thiết kế') + '</b></div></div>' +
          '<div style="text-align:right;font-size:11px">Tổng khối lượng: <b>' + tong_bo + ' bộ (' + so2(tong_m2) + ' m²)</b><br>Ngày lập: ' + e(ngay) + '</div>' +
        '</div>' +
        '<div class="theo-tang">' + html_theo_tang + '</div>' +
        '<div class="toan-nha"><div class="khoi-tang"><div class="tieu-tang"><b>🏢 Toàn bộ các bộ cửa trong công trình (xếp đồng tỷ lệ trên cốt nền ±0.00)</b><span>Tổng: <b>' + tong_bo + ' bộ</b> (' + so2(tong_m2) + ' m²)</span></div><div class="hang-mat-dung">' + nguoi_svg + ds_item.join('') + '</div></div></div>' +
      '</div></body></html>';
  };

  /**
   * Xuất Bảng Quyết Toán Nghiệm Thu Thực Tế & Thanh Lý Hợp Đồng Cửa Nhôm Kính (in A4, v0.5.3).
   * So sánh Kích thước Hợp đồng vs Thực tế nghiệm thu, tự tính chênh lệch ±m², trừ tiền tạm ứng Đợt 1 + Đợt 2 và gắn mã VietQR thu công nợ cuối.
   */
  M.htmlQuyetToan = function (ds, bg, tt) {
    bg = Object.assign({}, (M.CAI_DAT && M.CAI_DAT.bao_gia) || {}, bg || {});
    if (!bg.dien_thoai || /09xx|\[điền/i.test(bg.dien_thoai)) bg.dien_thoai = '0944.886.989';
    if (!bg.dia_chi || /\[điền/i.test(bg.dia_chi)) bg.dia_chi = '105C Tô Hiệu, TP Sơn La';
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const kt = cd.khung_ten || {};
    const b = M.bangBaoGia ? M.bangBaoGia(ds || [], bg, cd) : { dong: [], tong: 0, dien_tich: 0 };
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so2 = (v) => String(Math.round((Number(v) || 0) * 100) / 100).replace('.', ',');
    const tien = M.tien || ((v) => String(Math.round(Number(v) || 0)));
    const docSo = M.docSoTien || ((v) => tien(v) + ' đồng.');
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const tong_bo = b.dong.reduce((a, x) => a + (Number(x.sl) || 1), 0);
    const tam_ung_1 = tt.da_tam_ung !== undefined ? Math.round(Number(tt.da_tam_ung) || 0) : Math.round(b.tong * 0.4);
    const con_lai = Math.max(0, b.tong - tam_ung_1);
    const hang = b.dong.map((x) => {
      return '<tr class="dong-qt">' +
        '<td class="c stt-qt">' + x.stt + '</td>' +
        '<td class="c"><b contenteditable="true">' + e(x.ky_hieu || ('C' + x.stt)) + '</b></td>' +
        '<td contenteditable="true"><b>' + e(x.mo_ta) + '</b><div style="font-size:10px;color:#475569">' + e(x.he_nhom) + ' · ' + e(x.kinh) + '</div></td>' +
        '<td class="c" style="color:#475569">' + x.rong + ' × ' + x.cao + '</td>' +
        '<td class="r" data-dt-hd="' + x.dien_tich + '" style="color:#475569">' + so2(x.dien_tich) + '</td>' +
        '<td class="c"><b data-r-tt="1" contenteditable="true" style="color:#0052cc">' + x.rong + '</b></td>' +
        '<td class="c"><b data-c-tt="1" contenteditable="true" style="color:#0052cc">' + x.cao + '</b></td>' +
        '<td class="c"><b data-sl-tt="1" contenteditable="true">' + x.sl + '</b></td>' +
        '<td class="r"><b data-dt-tt="1">' + so2(x.dien_tich) + '</b></td>' +
        '<td class="r" data-chenh="1" style="color:#15803d;font-weight:700">0,00</td>' +
        '<td class="r" data-dg-qt="1" contenteditable="true">' + tien(x.don_gia_m2) + '</td>' +
        '<td class="r"><b data-tt-qt="1" contenteditable="true">' + tien(x.thanh_tien) + '</b></td>' +
      '</tr>';
    }).join('');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Quyết toán & Thanh lý Hợp đồng — ' + e(tt.khach || bg.cong_ty) + '</title><style>' +
      '@page{size:A4 portrait;margin:10mm 12mm}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      'body{font:12px/1.45 "Segoe UI",Arial,sans-serif;color:#0f172a;margin:0;padding:52px 12px 24px;background:#cbd5e1}' +
      '.in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b{color:#38bdf8;font-size:13px}.in .gian{flex:1}' +
      '.in button{height:28px;padding:0 11px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.in button.chinh{background:#16a34a;border-color:#16a34a;padding:0 14px}' +
      '.trang{max-width:192mm;margin:0 auto;background:#fff;padding:10mm 12mm;box-shadow:0 6px 24px rgba(10,37,64,.16);border-radius:4px}' +
      '[contenteditable="true"]:hover{outline:1px dashed #0284c7;background:rgba(224,242,254,.35)}[contenteditable="true"]:focus{outline:2px solid #0a2540;background:#fffef0}' +
      '.dau{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0a2540;padding-bottom:8px;margin-bottom:8px}' +
      '.dau-trai{display:flex;align-items:center;gap:10px}.dau-trai img{height:40px;width:auto;object-fit:contain}' +
      'h1{text-align:center;font-size:16.5px;color:#0a2540;margin:6px 0 2px;text-transform:uppercase}' +
      '.tt{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-left:4px solid #0a2540;border-radius:5px;padding:7px 12px;margin:8px 0 10px}' +
      'table{border-collapse:collapse;width:100%;margin-bottom:10px;font-size:11px}th{background:#0a2540!important;color:#fff!important;padding:5px 4px;border:1px solid #0a2540}td{border:1px solid #94a3b8;padding:4px 5px;vertical-align:middle}td.c{text-align:center}td.r{text-align:right;white-space:nowrap}' +
      '.khung-thanh-toan{display:grid;grid-template-columns:1.15fr .85fr;gap:12px;align-items:start;margin-top:8px}' +
      '.bang-no td{padding:5px 8px;font-size:12px}' +
      '.ky{display:grid;grid-template-columns:1fr 1fr;text-align:center;font-weight:700;padding-bottom:58px;margin-top:14px}' +
      '@media print{.in{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff!important}.trang{max-width:none!important;padding:0!important;box-shadow:none!important}[contenteditable="true"]:hover,[contenteditable="true"]:focus{outline:none!important;background:transparent!important}}' +
      '</style></head><body>' +
      '<div class="in">' +
        '<b>🧾 BIÊN BẢN NGHIỆM THU &amp; QUYẾT TOÁN HỢP ĐỒNG — ' + e(bg.cong_ty) + '</b>' +
        '<span style="font-size:11px;opacity:.9">💡 Sửa cột <b>R thực tế / C thực tế</b> hoặc <b>Đã tạm ứng</b> để tự tính số tiền còn phải thu!</span>' +
        '<span class="gian"></span>' +
        '<button onclick="themPhatSinhQt()">➕ Thêm hạng mục phát sinh</button>' +
        '<button class="chinh" onclick="window.print()">🖨 In Quyết toán / Lưu PDF</button>' +
      '</div>' +
      '<div class="trang">' +
        '<div class="dau">' +
          '<div class="dau-trai"><img src="' + (kt.logo || M.LOGO_CTG_DATA || '') + '" alt="CTG"><div><b style="font-size:13.5px;color:#0a2540">' + e(bg.cong_ty) + '</b><div style="font-size:10px;color:#0052cc;font-weight:700">KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN</div><div style="font-size:10px;color:#475569">Đ/c: ' + e(bg.dia_chi) + ' · ĐT: <b>' + e(bg.dien_thoai) + '</b></div></div></div>' +
          '<div style="text-align:right;font-size:11px">Ngày quyết toán: <b contenteditable="true">' + e(ngay) + '</b><br>Website: <b>' + e(kt.website || 'Ctgdoors.vn') + '</b></div>' +
        '</div>' +
        '<h1 contenteditable="true">BIÊN BẢN NGHIỆM THU KHỐI LƯỢNG &amp; QUYẾT TOÁN THANH LÝ HỢP ĐỒNG</h1>' +
        '<div class="tt">' +
          '<div>Chủ đầu tư (Bên A): <b id="qt-khach" contenteditable="true">' + e(tt.khach || cd.bao_gia_khach || '……………………………………') + '</b></div>' +
          '<div>Đơn vị thi công (Bên B): <b contenteditable="true">' + e(bg.cong_ty) + '</b></div>' +
          '<div>Công trình lắp đặt: <b contenteditable="true">' + e(tt.cong_trinh || cd.bao_gia_cong_trinh || '……………………………………') + '</b></div>' +
          '<div>Hotline bảo hành 24/7: <b contenteditable="true">' + e(bg.dien_thoai) + '</b></div>' +
        '</div>' +
        '<table>' +
          '<thead>' +
            '<tr><th rowspan="2" style="width:26px">STT</th><th rowspan="2" style="width:44px">Ký hiệu</th><th rowspan="2">Quy cách cửa nhôm kính nghiệm thu</th><th colspan="2" style="background:#334155!important">Theo Hợp đồng</th><th colspan="4" style="background:#0052cc!important">Nghiệm thu Thực tế (mm)</th><th rowspan="2" style="width:48px">Chênh lệch<br>(m²)</th><th rowspan="2" style="width:68px">Đơn giá<br>(đ/m²)</th><th rowspan="2" style="width:82px">Thành tiền<br>Quyết toán</th></tr>' +
            '<tr><th style="width:68px;background:#475569!important">R × C</th><th style="width:42px;background:#475569!important">m²</th><th style="width:46px;background:#0284c7!important">Rộng</th><th style="width:46px;background:#0284c7!important">Cao</th><th style="width:30px;background:#0284c7!important">SL</th><th style="width:44px;background:#0284c7!important">m² TT</th></tr>' +
          '</thead>' +
          '<tbody id="tbody-qt">' + hang + '</tbody>' +
          '<tfoot>' +
            '<tr style="background:#f1f5f9;font-weight:700"><td colspan="4" class="r">TỔNG KHỐI LƯỢNG NGHIỆM THU:</td><td class="r">' + so2(b.dien_tich) + '</td><td colspan="2"></td><td class="c" id="qt-tong-sl">' + tong_bo + '</td><td class="r" id="qt-tong-dt">' + so2(b.dien_tich) + '</td><td class="r" id="qt-tong-chenh">0,00</td><td></td><td class="r" style="color:#0a2540;font-size:12.5px" id="qt-tong-tien">' + tien(b.tong) + '</td></tr>' +
          '</tfoot>' +
        '</table>' +
        '<div class="khung-thanh-toan">' +
          '<div contenteditable="true" style="font-size:11.5px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:5px;padding:8px 10px">' +
            '<b>🛡 XÁC NHẬN CHẤT LƯỢNG &amp; KÍCH HOẠT BẢO HÀNH:</b><br>' +
            '• Hai bên đã cùng đo đạc nghiệm thu thực tế tại công trình. Toàn bộ cửa nhôm kính đóng mở êm, kín khít, đầy đủ phụ kiện đồng bộ.<br>' +
            '• Số tiền còn phải thanh toán bằng chữ: <b id="qt-bang-chu" style="color:#b91c1c">' + e(docSo(con_lai)) + '</b><br>' +
            '• Kể từ ngày ký biên bản này, sản phẩm chính thức được kích hoạt chế độ bảo hành 05–10 năm màu sơn nhôm và 24–36 tháng phụ kiện.' +
          '</div>' +
          '<table class="bang-no">' +
            '<tbody>' +
              '<tr><td>1. Tổng giá trị nghiệm thu thực tế:</td><td class="r"><b id="qt-gia-tri">' + tien(b.tong) + '</b></td></tr>' +
              '<tr><td>2. Chiết khấu / Giảm trừ:</td><td class="r" id="qt-giam-tru" contenteditable="true">0</td></tr>' +
              '<tr><td>3. Đã tạm ứng Đợt 1 (Đặt cọc):</td><td class="r" id="qt-dot1" contenteditable="true" style="color:#15803d;font-weight:700">' + tien(tam_ung_1) + '</td></tr>' +
              '<tr><td>4. Đã thanh toán Đợt 2:</td><td class="r" id="qt-dot2" contenteditable="true" style="color:#15803d;font-weight:700">0</td></tr>' +
              '<tr style="background:#0a2540;color:#fff"><td style="color:#fff"><b>CÒN PHẢI THANH TOÁN NỐT:</b></td><td class="r" style="color:#fde047;font-size:14px"><b id="qt-con-no">' + tien(con_lai) + ' đ</b></td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="ky">' +
          '<div>ĐẠI DIỆN CHỦ ĐẦU TƯ (BÊN A)<br><small style="font-weight:400;color:#64748b">(Ký xác nhận nghiệm thu &amp; thanh toán)</small></div>' +
          '<div>ĐẠI DIỆN ĐƠN VỊ THI CÔNG (' + e(bg.cong_ty) + ')<br><small style="font-weight:400;color:#64748b">(Ký, đóng dấu &amp; bàn giao phiếu bảo hành)</small></div>' +
        '</div>' +
      '</div>' +
      '<script>' +
      'function docSo(s){return Number(String(s||"").replace(/[^0-9-]/g,""))||0;}' +
      'function ghiTien(n){n=Math.round(Number(n)||0);return (n<0?"-":"")+String(Math.abs(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,".");}' +
      'function so2(v){return String(Math.round((Number(v)||0)*100)/100).replace(".",",");}' +
      'function docBangChu(so){var n=Math.round(Math.abs(Number(so)||0));if(!n)return "Không đồng (Đã thanh toán đủ).";var c=["không","một","hai","ba","bốn","năm","sáu","bảy","tám","chín"],dv=["","nghìn","triệu","tỷ"];function d3(b,dd){var tr=Math.floor(b/100),ch=Math.floor((b%100)/10),d=b%10,s="";if(dd||tr>0){s+=c[tr]+" trăm ";if(ch===0&&d>0)s+="lẻ ";}if(ch>1){s+=c[ch]+" mươi ";if(d===1)s+="mốt ";else if(d===5)s+="lăm ";else if(d>0)s+=c[d]+" ";}else if(ch===1){s+="mười ";if(d===5)s+="lăm ";else if(d>0)s+=c[d]+" ";}else if(d>0)s+=c[d]+" ";return s.trim();}var nh=[],i,kq=[];while(n>0){nh.push(n%1000);n=Math.floor(n/1000);}for(i=nh.length-1;i>=0;i--)if(nh[i]>0)kq.push(d3(nh[i],i<nh.length-1)+(dv[i]?" "+dv[i]:""));var o=kq.join(" ").replace(/\\s+/g," ").trim();return o.charAt(0).toUpperCase()+o.slice(1)+" đồng chẵn.";}' +
      'function tinhLaiQuyetToan(el){return tinhLaiQt(el);}' +
      'function tinhLaiQt(el){' +
        'var tr=el&&el.closest?el.closest("tr.dong-qt"):null;' +
        'if(tr&&!el.hasAttribute("data-tt-qt")){' +
          'var r=docSo(tr.querySelector("[data-r-tt]").textContent);' +
          'var c=docSo(tr.querySelector("[data-c-tt]").textContent);' +
          'var sl=Math.max(1,docSo(tr.querySelector("[data-sl-tt]").textContent));' +
          'var dtHd=parseFloat(tr.querySelector("[data-dt-hd]").getAttribute("data-dt-hd"))||0;' +
          'var dtTt=r>0&&c>0?Math.round((r*c*sl)/1e4)/100:dtHd;' +
          'var ch=Math.round((dtTt-dtHd)*100)/100;' +
          'tr.querySelector("[data-dt-tt]").textContent=so2(dtTt);' +
          'var elCh=tr.querySelector("[data-chenh]");elCh.textContent=(ch>0?"+":"")+so2(ch);' +
          'var dg=docSo(tr.querySelector("[data-dg-qt]").textContent);' +
          'if(r>0&&c>0)tr.querySelector("[data-tt-qt]").textContent=ghiTien(Math.round(dtTt*dg));' +
        '}' +
        'var ds=document.querySelectorAll("tr.dong-qt"),tSl=0,tDt=0,tHd=0,tTien=0;' +
        'for(var i=0;i<ds.length;i++){' +
          'tSl+=Math.max(1,docSo(ds[i].querySelector("[data-sl-tt]").textContent));' +
          'tDt+=parseFloat(String(ds[i].querySelector("[data-dt-tt]").textContent).replace(",","."))||0;' +
          'tHd+=parseFloat(ds[i].querySelector("[data-dt-hd]").getAttribute("data-dt-hd"))||0;' +
          'tTien+=docSo(ds[i].querySelector("[data-tt-qt]").textContent);' +
        '}' +
        'var tCh=Math.round((tDt-tHd)*100)/100;' +
        'document.getElementById("qt-tong-sl").textContent=tSl;' +
        'document.getElementById("qt-tong-dt").textContent=so2(tDt);' +
        'document.getElementById("qt-tong-chenh").textContent=(tCh>0?"+":"")+so2(tCh);' +
        'document.getElementById("qt-tong-tien").textContent=ghiTien(tTien);' +
        'document.getElementById("qt-gia-tri").textContent=ghiTien(tTien);' +
        'var giam=docSo(document.getElementById("qt-giam-tru").textContent);' +
        'var d1=docSo(document.getElementById("qt-dot1").textContent);' +
        'var d2=docSo(document.getElementById("qt-dot2").textContent);' +
        'var conNo=Math.max(0,tTien-giam-d1-d2);' +
        'document.getElementById("qt-con-no").textContent=ghiTien(conNo);' +
        'document.getElementById("qt-bang-chu").textContent=docBangChu(conNo);' +
      '}' +
      'function themPhatSinhQt(){' +
        'var tb=document.getElementById("tbody-qt");if(!tb)return;' +
        'var stt=tb.querySelectorAll("tr.dong-qt").length+1;' +
        'var tr=document.createElement("tr");tr.className="dong-qt";' +
        'tr.innerHTML=\'<td class="c stt-qt">\'+stt+\'</td><td class="c"><b contenteditable="true">PS\'+stt+\'</b></td><td contenteditable="true"><b>Hạng mục phát sinh ngoài HĐ...</b></td><td class="c">—</td><td class="r" data-dt-hd="0">0,00</td><td class="c"><b data-r-tt="1" contenteditable="true">1000</b></td><td class="c"><b data-c-tt="1" contenteditable="true">1000</b></td><td class="c"><b data-sl-tt="1" contenteditable="true">1</b></td><td class="r"><b data-dt-tt="1">1,00</b></td><td class="r" data-chenh="1">+1,00</td><td class="r" data-dg-qt="1" contenteditable="true">1.500.000</td><td class="r"><b data-tt-qt="1" contenteditable="true">1.500.000</b></td>\';' +
        'tb.appendChild(tr);tinhLaiQt(tr.querySelector("[data-dg-qt]"));' +
      '}' +
      'document.addEventListener("input",function(ev){var t=ev.target;if(t&&(t.closest&&t.closest("tr.dong-qt")||t.id==="qt-giam-tru"||t.id==="qt-dot1"||t.id==="qt-dot2"))tinhLaiQt(t);});' +
      '</script></body></html>';
  };

  /**
   * Phòng Trưng Bày Phối Cảnh 3D Đóng/Mở Cánh & Ướm Thử Cửa Lên Ảnh Chụp Nhà Thật (v0.5.4).
   * - Cho phép bấm mở thử từng cánh cửa với hiệu ứng 3D Perspective (Mở quay / Mở lùa / Mở hất).
   * - Cho phép tải ảnh chụp mặt tiền nhà đang xây lên để kéo-thả ướm thử cửa, đổi 6 màu nhôm và xuất ảnh PNG gửi Zalo.
   */
  M.htmlPhoiCanh3D = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const bg = Object.assign({}, cd.bao_gia || {});
    if (!bg.dien_thoai || /09xx|\[điền/i.test(bg.dien_thoai)) bg.dien_thoai = '0944.886.989';
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ds_bo = (bo || []).map((b, idx) => {
      const f = M.chuanHoa ? M.chuanHoa(Object.assign({}, b.cau_hinh || b, { rong: b.rong || (b.cau_hinh && b.cau_hinh.rong) || 1600, cao: b.cao || (b.cau_hinh && b.cau_hinh.cao) || 2200 }), cd) : (b.cau_hinh || b);
      const kh = (M.tinh && f.rong >= 200 && f.cao >= 200) ? M.tinh(f, { khung: 55, do: 38 }, { chia_deu: 'tim' }) : { rong: f.rong || 1600, cao: f.cao || 2200, o: [], do: [], khung: '4_canh' };
      const svg = M.veSvg ? M.veSvg(kh, { rong: 420, cao_max: 420, co_kt: false }) : '';
      return {
        idx: idx,
        ky_hieu: b.ky_hieu || f.ky_hieu || ('C' + (idx + 1)),
        vi_tri: b.vi_tri || f.vi_tri || '',
        mo_ta: b.mo_ta || (M.moTa ? M.moTa(f) : ''),
        rong: kh.rong || 1600,
        cao: kh.cao || 2200,
        loai: f.loai || 'cua_di',
        kieu: (f.chinh && f.chinh.kieu) || 'quay2',
        tren_cao: (f.tren && f.tren.cao) || 0,
        mau_nhom: f.mau_nhom || 'xam_da',
        kh: kh,
        svg: svg,
      };
    });
    const bang_mau = M.BANG_MAU_NHOM || [
      { ma: 'xam_da', ten: 'Xám đá (Ghi sần)', khung: '#37475a', do_: '#43566d', canh: '#647d98', net: '#162230', kinh: '#dcf2fb' },
    ];
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phối cảnh 3D & Ướm ảnh nhà thực tế — ' + e(tt.khach || bg.cong_ty || 'CTG WINDOWS & DOOR') + '</title><style>' +
      '*{box-sizing:border-box}body{margin:0;font:13px/1.45 "Segoe UI",system-ui,sans-serif;background:#0f172a;color:#f8fafc;display:flex;flex-direction:column;min-height:100vh}' +
      '.thanh-tren{background:linear-gradient(135deg,#0a2540 0%,#17365d 100%);padding:10px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid rgba(255,255,255,.15);box-shadow:0 4px 16px rgba(0,0,0,.35)}' +
      '.thanh-tren b.tieu{font-size:15px;color:#38bdf8;letter-spacing:.3px}' +
      '.thanh-tren select,.thanh-tren button,.thanh-tren label.nut-tai{height:32px;padding:0 12px;border-radius:6px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:#fff;font:600 12.5px "Segoe UI",sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:6px}' +
      '.thanh-tren select option{color:#0a2540;background:#fff}' +
      '.thanh-tren button.chinh,.thanh-tren label.nut-tai.chinh{background:#0284c7;border-color:#38bdf8}' +
      '.thanh-tren button.xanh{background:#16a34a;border-color:#22c55e}' +
      '.khung-chinh{display:grid;grid-template-columns:320px 1fr;flex:1;min-height:0}' +
      '.bang-trai{background:#1e293b;border-right:1px solid #334155;padding:14px;display:flex;flex-direction:column;gap:14px;overflow-y:auto}' +
      '.nhom-dk{background:#0f172a;border:1px solid #334155;border-radius:8px;padding:10px 12px}' +
      '.nhom-dk h4{margin:0 0 8px;font-size:11.5px;text-transform:uppercase;letter-spacing:.5px;color:#38bdf8}' +
      '.luoi-mau{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}' +
      '.o-mau{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:6px;border:1.5px solid #334155;background:#1e293b;color:#e2e8f0;font-size:11.5px;cursor:pointer;text-align:left}' +
      '.o-mau.chon{border-color:#38bdf8;background:#0c4a6e;font-weight:700}' +
      '.cham-mau{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.7);flex:none}' +
      '.thanh-truot{display:flex;align-items:center;gap:8px;margin-top:6px}.thanh-truot input[type=range]{flex:1;accent-color:#38bdf8}' +
      '.san-khau{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;user-select:none;perspective:1200px}' +
      '.san-khau.tuong-kem{background:radial-gradient(circle at 50% 35%,#fffbeb 0%,#f5f0e1 65%,#e2d9c5 100%)}' +
      '.san-khau.tuong-vang{background:radial-gradient(circle at 50% 35%,#fef9c3 0%,#fde68a 70%,#f59e0b 140%)}' +
      '.san-khau.tuong-xam{background:radial-gradient(circle at 50% 35%,#f1f5f9 0%,#cbd5e1 70%,#94a3b8 100%)}' +
      '.san-khau.tuong-da{background:linear-gradient(135deg,#e2e8f0 0%,#f8fafc 45%,#cbd5e1 100%)}' +
      '#nen-anh-nha{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:none;pointer-events:none}' +
      '.san-nen{position:absolute;left:0;right:0;bottom:0;height:68px;background:linear-gradient(180deg,#cbd5e1 0%,#94a3b8 100%);border-top:3px solid #64748b}' +
      '#khung-cua-3d{position:relative;z-index:5;cursor:grab;transform-style:preserve-3d;transition:transform .15s ease-out;filter:drop-shadow(0 18px 28px rgba(15,23,42,.42))}' +
      '#khung-cua-3d:active{cursor:grabbing}' +
      '.cua-3d-hop{position:relative;border:8px solid #37475a;background:rgba(220,242,251,.22);box-shadow:inset 0 0 0 2px #162230;transform-style:preserve-3d}' +
      '.o-thoang-3d{border-bottom:6px solid #43566d;background:linear-gradient(135deg,rgba(224,244,254,.75),rgba(186,230,253,.45));position:relative;overflow:hidden}' +
      '.than-cua-3d{display:flex;width:100%;height:100%;position:relative;transform-style:preserve-3d}' +
      '.canh-3d{flex:1;height:100%;border:6px solid #647d98;background:linear-gradient(135deg,rgba(224,244,254,.72) 0%,rgba(186,230,253,.42) 50%,rgba(240,249,255,.8) 100%);position:relative;transform-style:preserve-3d;transition:transform .45s cubic-bezier(.22,1,.36,1);box-shadow:inset 0 0 0 1.5px #162230}' +
      '.canh-3d::after{content:"";position:absolute;top:12%;left:18%;width:16%;height:65%;background:linear-gradient(180deg,rgba(255,255,255,.65),rgba(255,255,255,0));transform:skewX(-18deg);pointer-events:none}' +
      '.tay-nam-3d{position:absolute;top:48%;width:6px;height:36px;background:#0f172a;border:1px solid #fff;border-radius:3px;transform:translateY(-50%)}' +
      '.nhan-cua-3d{position:absolute;bottom:-36px;left:50%;transform:translateX(-50%);background:#0a2540;color:#fff;padding:4px 12px;border-radius:14px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.3)}' +
      '</style></head><body>' +
      '<div class="thanh-tren">' +
        '<b class="tieu">🏠 PHỐI CẢNH 3D ĐÓNG/MỞ CÁNH &amp; ƯỚM THỬ LÊN ẢNH NHÀ THẬT — CTG WINDOWS &amp; DOOR</b>' +
        '<span style="flex:1"></span>' +
        '<label class="nut-tai chinh">📷 Tải ảnh chụp nhà thật<input type="file" id="up-anh-nha" accept="image/*" style="display:none"></label>' +
        '<button id="nut-xoa-anh" style="display:none" onclick="xoaAnhNha()">✕ Bỏ ảnh nhà</button>' +
        '<button class="xanh" onclick="moThuNhanh()">🚪 Đóng / Mở thử cánh 3D</button>' +
        '<button onclick="window.print()">🖨 In Phối cảnh</button>' +
      '</div>' +
      '<div class="khung-chinh">' +
        '<div class="bang-trai">' +
          '<div class="nhom-dk"><h4>1. Chọn bộ cửa trong đơn (' + ds_bo.length + ' bộ)</h4>' +
            '<select id="chon-cua-3d" style="width:100%;height:34px;border-radius:6px;padding:0 8px;font-weight:700" onchange="chonCua3D(this.value)">' +
              ds_bo.map((b, i) => '<option value="' + i + '">' + e(b.ky_hieu) + ' — ' + b.rong + '×' + b.cao + 'mm (' + e(b.mo_ta) + ')</option>').join('') +
            '</select>' +
          '</div>' +
          '<div class="nhom-dk"><h4>2. Chọn Màu Nhôm Thực Tế</h4>' +
            '<div class="luoi-mau" id="luoi-mau-3d">' +
              bang_mau.map((m, i) => '<button type="button" class="o-mau' + (i === 0 ? ' chon' : '') + '" data-ma="' + e(m.ma) + '" onclick="doiMau3D(\'' + e(m.ma) + '\')"><span class="cham-mau" style="background:' + e(m.khung) + '"></span><span>' + e(m.ten.split(' (')[0]) + '</span></button>').join('') +
            '</div>' +
          '</div>' +
          '<div class="nhom-dk"><h4>3. Góc mở cánh 3D &amp; Góc nhìn</h4>' +
            '<div>Góc mở cánh / độ trượt: <b id="lbl-goc-mo" style="color:#38bdf8">35°</b></div>' +
            '<div class="thanh-truot"><input type="range" id="goc-mo-3d" min="0" max="75" value="35" oninput="capNhat3D()"></div>' +
            '<div style="margin-top:8px">Phóng to / Thu nhỏ (khi ướm ảnh): <b id="lbl-co-3d">100%</b></div>' +
            '<div class="thanh-truot"><input type="range" id="co-cua-3d" min="35" max="180" value="100" oninput="capNhat3D()"></div>' +
            '<div style="margin-top:8px">Xoay phối cảnh mặt tiền: <b id="lbl-xoay-3d">0°</b></div>' +
            '<div class="thanh-truot"><input type="range" id="xoay-cua-3d" min="-35" max="35" value="0" oninput="capNhat3D()"></div>' +
          '</div>' +
          '<div class="nhom-dk"><h4>4. Phông nền tường / Ảnh công trình</h4>' +
            '<div class="luoi-mau">' +
              '<button type="button" class="o-mau chon" onclick="doiTuong(\'tuong-kem\',this)">🏛 Trắng kem biệt thự</button>' +
              '<button type="button" class="o-mau" onclick="doiTuong(\'tuong-vang\',this)">🌤 Vàng cổ điển</button>' +
              '<button type="button" class="o-mau" onclick="doiTuong(\'tuong-xam\',this)">🏢 Xám hiện đại</button>' +
              '<button type="button" class="o-mau" onclick="doiTuong(\'tuong-da\',this)">💎 Đá Marble</button>' +
            '</div>' +
            '<div style="margin-top:8px;font-size:11.5px;color:#94a3b8">💡 <b>Mẹo:</b> Anh có thể bấm <b>📷 Tải ảnh chụp nhà thật</b> hoặc bấm <b>Ctrl+V</b> dán thẳng ảnh chụp ô chờ công trình từ Zalo vào trang này rồi kéo bộ cửa đặt khớp vào ô tường!</div>' +
          '</div>' +
        '</div>' +
        '<div class="san-khau tuong-kem" id="san-khau-3d">' +
          '<img id="nen-anh-nha" alt="Ảnh nhà thực tế">' +
          '<div class="san-nen" id="san-nen-3d"></div>' +
          '<div id="khung-cua-3d" onclick="moThuNhanh()" title="Bấm vào cửa để Đóng/Mở cánh 3D, hoặc kéo giữ chuột để di chuyển vị trí cửa trên ảnh nhà"></div>' +
        '</div>' +
      '</div>' +
      '<script>' +
      'var DS_BO=' + JSON.stringify(ds_bo) + ';' +
      'var BANG_MAU=' + JSON.stringify(bang_mau) + ';' +
      'var idxHienTai=0,mauHienTai=BANG_MAU[0],dx=0,dy=0,dangKeo=false,x0=0,y0=0;' +
      'function veKhung3D(){' +
        'var b=DS_BO[idxHienTai]||DS_BO[0];if(!b)return;' +
        'var el=document.getElementById("khung-cua-3d");' +
        'var tl=Math.min(440/Math.max(600,b.rong),420/Math.max(600,b.cao));' +
        'var w=Math.round(b.rong*tl),h=Math.round(b.cao*tl);' +
        'var hTren=b.tren_cao>0?Math.round(b.tren_cao*tl):0;' +
        'var hChinh=h-hTren;' +
        'var soCanh=b.kieu==="quay4"||b.kieu==="xep"?4:(b.kieu==="quay2"||b.kieu==="lua"?2:1);' +
        'var goc=Number(document.getElementById("goc-mo-3d").value)||0;' +
        'var canhHtml="";' +
        'for(var i=0;i<soCanh;i++){' +
          'var trai=soCanh===1?true:(i<soCanh/2);' +
          'var tf="",org=trai?"left center":"right center";' +
          'if(b.kieu==="lua"){var dich=(i%2===0?1:-1)*Math.round((goc/75)*(w/soCanh)*0.55);tf="translateX("+dich+"px) translateZ("+(i%2===0?4:-4)+"px)";}' +
          'else if(b.kieu==="hat"){org="top center";tf="rotateX("+goc+"deg)";}' +
          'else if(b.kieu!=="fix"){var g=(trai?-1:1)*goc*(i===1||i===2?1.15:0.85);tf="rotateY("+g+"deg)";}' +
          'var tnPos=trai?"right:8px":"left:8px";' +
          'canhHtml+=\'<div class="canh-3d" style="border-color:\'+mauHienTai.canh+\';transform-origin:\'+org+\';transform:\'+tf+\'">\'+(b.kieu==="fix"?"":\'<span class="tay-nam-3d" style="\'+tnPos+\'"></span>\')+\'</div>\';' +
        '}' +
        'el.innerHTML=\'<div class="cua-3d-hop" style="width:\'+w+\'px;height:\'+h+\'px;border-color:\'+mauHienTai.khung+\'">\'+' +
          '(hTren>0?\'<div class="o-thoang-3d" style="height:\'+hTren+\'px;border-color:\'+mauHienTai.do_+\'"></div>\':"")+' +
          '\'<div class="than-cua-3d" style="height:\'+hChinh+\'px">\'+canhHtml+\'</div>\'+' +
          '\'<div class="nhan-cua-3d">[\'+b.ky_hieu+\'] \'+b.rong+\' × \'+b.cao+\' mm · \'+mauHienTai.ten.split(" (")[0]+\'</div></div>\';' +
        'capNhatTransform();' +
      '}' +
      'function capNhatTransform(){' +
        'var co=(Number(document.getElementById("co-cua-3d").value)||100)/100;' +
        'var xoay=Number(document.getElementById("xoay-cua-3d").value)||0;' +
        'var goc=Number(document.getElementById("goc-mo-3d").value)||0;' +
        'document.getElementById("lbl-goc-mo").textContent=goc+"°";' +
        'document.getElementById("lbl-co-3d").textContent=Math.round(co*100)+"%";' +
        'document.getElementById("lbl-xoay-3d").textContent=xoay+"°";' +
        'var el=document.getElementById("khung-cua-3d");' +
        'el.style.transform="translate("+dx+"px,"+dy+"px) scale("+co+") rotateY("+xoay+"deg)";' +
      '}' +
      'function capNhat3D(){veKhung3D();}' +
      'function chonCua3D(v){idxHienTai=Number(v)||0;veKhung3D();}' +
      'function doiMau3D(ma){' +
        'for(var i=0;i<BANG_MAU.length;i++)if(BANG_MAU[i].ma===ma)mauHienTai=BANG_MAU[i];' +
        'var ds=document.querySelectorAll("#luoi-mau-3d .o-mau");' +
        'for(var j=0;j<ds.length;j++)ds[j].classList.toggle("chon",ds[j].getAttribute("data-ma")===ma);' +
        'veKhung3D();' +
      '}' +
      'function moThuNhanh(){' +
        'var inp=document.getElementById("goc-mo-3d");' +
        'inp.value=Number(inp.value)>10?0:45;veKhung3D();' +
      '}' +
      'function doiTuong(cls,btn){' +
        'var sk=document.getElementById("san-khau-3d");' +
        'sk.className="san-khau "+cls;veKhung3D();' +
      '}' +
      'function napAnhNha(file){' +
        'if(!file)return;var r=new FileReader();' +
        'r.onload=function(ev){' +
          'var img=document.getElementById("nen-anh-nha");img.src=ev.target.result;img.style.display="block";' +
          'document.getElementById("san-nen-3d").style.display="none";' +
          'document.getElementById("nut-xoa-anh").style.display="";' +
        '};r.readAsDataURL(file);' +
      '}' +
      'function xoaAnhNha(){' +
        'var img=document.getElementById("nen-anh-nha");img.src="";img.style.display="none";' +
        'document.getElementById("san-nen-3d").style.display="";' +
        'document.getElementById("nut-xoa-anh").style.display="none";dx=0;dy=0;capNhatTransform();' +
      '}' +
      'document.getElementById("up-anh-nha").addEventListener("change",function(ev){if(ev.target.files&&ev.target.files[0])napAnhNha(ev.target.files[0]);});' +
      'window.addEventListener("paste",function(ev){var items=(ev.clipboardData||{}).items||[];for(var i=0;i<items.length;i++)if(items[i].type.indexOf("image")===0)napAnhNha(items[i].getAsFile());});' +
      '(function(){' +
        'var el=document.getElementById("khung-cua-3d");' +
        'el.addEventListener("mousedown",function(ev){dangKeo=true;x0=ev.clientX-dx;y0=ev.clientY-dy;});' +
        'window.addEventListener("mousemove",function(ev){if(!dangKeo)return;dx=ev.clientX-x0;dy=ev.clientY-y0;capNhatTransform();});' +
        'window.addEventListener("mouseup",function(){dangKeo=false;});' +
      '})();' +
      'veKhung3D();' +
      '</script></body></html>';
  };

  /**
   * Xuất Sổ Bảo Hành Điện Tử & Chứng Nhận Chất Lượng Cửa Nhôm Kính Chính Hãng (in A4, v0.5.4).
   * Tích hợp Mã QR kích hoạt & tra cứu bảo hành 24/7, bảng danh mục cửa lắp đặt và hướng dẫn bảo dưỡng.
   */
  M.htmlSoBaoHanh = function (bo, tt) {
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT || {};
    const bg = Object.assign({}, cd.bao_gia || {});
    if (!bg.dien_thoai || /09xx|\[điền/i.test(bg.dien_thoai)) bg.dien_thoai = '0944.886.989';
    if (!bg.dia_chi || /\[điền/i.test(bg.dia_chi)) bg.dia_chi = '105C Tô Hiệu, TP Sơn La';
    const kt = cd.khung_ten || {};
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ngay_kich_hoat = tt.ngay || new Date().toLocaleDateString('vi-VN');
    const nam_hh = new Date().getFullYear() + 10;
    const ma_bh = 'BH-CTG-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.max(1, (bo || []).length);
    const qr_data = 'BAO HANH CTG WINDOWS & DOOR | Ma: ' + ma_bh + ' | Khach: ' + (tt.khach || '') + ' | CT: ' + (tt.cong_trinh || '') + ' | Hotline: ' + bg.dien_thoai + ' | Web: Ctgdoors.vn';
    const qr_src = 'https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=1&data=' + encodeURIComponent(qr_data);
    let tong_bo = 0, tong_m2 = 0;
    const hang = (bo || []).map((b, idx) => {
      const sl = Math.max(1, Number(b.so_luong) || 1);
      const r = Number(b.rong) || 0, c = Number(b.cao) || 0;
      const dt = Math.round(((r * c * sl) / 1e6) * 100) / 100;
      tong_bo += sl; tong_m2 += dt;
      const pk_txt = b.phu_kien || (b.pk_bo && b.pk_bo.tom_tat_ngan) || 'Phụ kiện đồng bộ chính hãng';
      return '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td class="c"><b contenteditable="true">' + e(b.ky_hieu || ('C' + (idx + 1))) + '</b></td>' +
        '<td contenteditable="true"><b>' + e(b.mo_ta || '') + '</b>' + (b.vi_tri ? '<div style="font-size:10.5px;color:#475569">Vị trí: ' + e(b.vi_tri) + '</div>' : '') + '</td>' +
        '<td class="c" contenteditable="true">' + r + ' × ' + c + '</td>' +
        '<td class="c" contenteditable="true"><b>' + sl + '</b></td>' +
        '<td contenteditable="true">' + e((M.lamDepTenHe ? M.lamDepTenHe(b.he_nhom) : b.he_nhom) || 'Nhôm Xingfa nhập khẩu') + ' · ' + e((M.lamDepTenKinh ? M.lamDepTenKinh(b.kinh) : b.kinh) || 'Kính an toàn') + '<div style="font-size:10.5px;color:#0f4c81">🔑 ' + e(pk_txt) + '</div></td>' +
        '<td class="c"><b style="color:#15803d">10 năm sơn<br>36T phụ kiện</b></td>' +
      '</tr>';
    }).join('');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Sổ Bảo Hành Điện Tử — ' + e(tt.khach || bg.cong_ty) + '</title><style>' +
      '@page{size:A4 portrait;margin:10mm 12mm}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      'body{font:12.5px/1.48 "Segoe UI",Arial,sans-serif;color:#0f172a;margin:0;padding:52px 12px 24px;background:#cbd5e1}' +
      '.in{position:fixed;top:0;left:0;right:0;z-index:99;background:#0a2540;color:#fff;padding:7px 14px;display:flex;align-items:center;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,.22)}' +
      '.in b{color:#fde047;font-size:13px}.in .gian{flex:1}' +
      '.in button{height:28px;padding:0 12px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:#16a34a;border-color:#16a34a;color:#fff;font:600 11.5px "Segoe UI",sans-serif;cursor:pointer}' +
      '.trang{max-width:190mm;margin:0 auto;background:#fff;padding:10mm 12mm;border:3px double #0a2540;border-radius:6px;box-shadow:0 6px 24px rgba(10,37,64,.16)}' +
      '.dau{display:flex;justify-content:space-between;align-items:center;border-bottom:2.5px solid #0a2540;padding-bottom:10px;margin-bottom:10px}' +
      '.dau-trai{display:flex;align-items:center;gap:12px}.dau-trai img{height:48px;width:auto}' +
      '.huy-hieu{background:linear-gradient(135deg,#0a2540,#0052cc);color:#fff;padding:6px 12px;border-radius:6px;text-align:right;border:1px solid #fde047}' +
      '.huy-hieu b{color:#fde047;font-size:13px;display:block}' +
      'h1{text-align:center;font-size:18px;color:#0a2540;margin:8px 0 2px;letter-spacing:.4px}' +
      '.phu-de{text-align:center;font-size:11.5px;color:#0052cc;font-weight:700;margin-bottom:10px}' +
      '.khung-tt{display:grid;grid-template-columns:1fr 124px;gap:12px;background:#f8fafc;border:1.5px solid #93c5fd;border-radius:8px;padding:10px 14px;margin-bottom:12px;align-items:center}' +
      '.khung-qr{text-align:center;background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:6px}.khung-qr img{width:96px;height:96px;display:block;margin:0 auto}' +
      'table{border-collapse:collapse;width:100%;margin-bottom:12px;font-size:11.5px}th{background:#0a2540!important;color:#fff!important;padding:6px 5px;border:1px solid #0a2540}td{border:1px solid #94a3b8;padding:5px 6px;vertical-align:middle}td.c{text-align:center}' +
      '.cam-ket{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}' +
      '.hop-ck{background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;padding:8px 10px;font-size:11.5px}' +
      '.hop-ck b{color:#0a2540;display:block;margin-bottom:3px}' +
      '.ky{display:grid;grid-template-columns:1fr 1fr;text-align:center;font-weight:700;padding-bottom:56px;margin-top:14px}' +
      '@media print{.in{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff!important}.trang{max-width:none!important;box-shadow:none!important}}' +
      '</style></head><body>' +
      '<div class="in">' +
        '<b>🛡 SỔ BẢO HÀNH ĐIỆN TỬ &amp; CHỨNG NHẬN CHẤT LƯỢNG — ' + e(bg.cong_ty || 'CTG WINDOWS & DOOR') + '</b>' +
        '<span class="gian"></span>' +
        '<button onclick="window.print()">🖨 In Sổ Bảo Hành / Lưu PDF gửi khách</button>' +
      '</div>' +
      '<div class="trang">' +
        '<div class="dau">' +
          '<div class="dau-trai"><img src="' + (kt.logo || M.LOGO_CTG_DATA || '') + '" alt="CTG"><div><b style="font-size:15px;color:#0a2540">' + e(bg.cong_ty || 'CTG WINDOWS & DOOR') + '</b><div style="font-size:10.5px;color:#0052cc;font-weight:800">KIẾN TẠO KHÔNG GIAN · VỮNG BỀN CÙNG THỜI GIAN</div><div style="font-size:10.5px;color:#475569">Đ/c: ' + e(bg.dia_chi) + ' · Hotline BH 24/7: <b>' + e(bg.dien_thoai) + '</b></div></div></div>' +
          '<div class="huy-hieu"><b>★ BẢO HÀNH CHÍNH HÃNG 10 NĂM</b><small>Mã chứng nhận: <span contenteditable="true">' + e(ma_bh) + '</span></small></div>' +
        '</div>' +
        '<h1 contenteditable="true">GIẤY CHỨNG NHẬN &amp; SỔ BẢO HÀNH ĐIỆN TỬ CỬA NHÔM KÍNH</h1>' +
        '<div class="phu-de">Sản phẩm sản xuất &amp; thi công theo tiêu chuẩn kỹ thuật của ' + e(bg.cong_ty || 'CTG WINDOWS & DOOR') + ' · Website: ' + e(kt.website || 'Ctgdoors.vn') + '</div>' +
        '<div class="khung-tt">' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 14px">' +
            '<div>👤 Chủ đầu tư / Khách hàng: <b contenteditable="true">' + e(tt.khach || cd.bao_gia_khach || 'Quý khách hàng') + '</b></div>' +
            '<div>🏗 Công trình lắp đặt: <b contenteditable="true">' + e(tt.cong_trinh || cd.bao_gia_cong_trinh || '……………………………………') + '</b></div>' +
            '<div>📅 Ngày kích hoạt bảo hành: <b contenteditable="true" style="color:#15803d">' + e(ngay_kich_hoat) + '</b></div>' +
            '<div>⏳ Thời hạn bảo hành tới: <b contenteditable="true" style="color:#b91c1c">' + e(ngay_kich_hoat.replace(/\d{4}$/, String(nam_hh))) + ' (10 Năm)</b></div>' +
            '<div>📦 Tổng khối lượng nghiệm thu: <b>' + tong_bo + ' bộ cửa (' + String(Math.round(tong_m2 * 100) / 100).replace('.', ',') + ' m²)</b></div>' +
            '<div>📞 Tổng đài xử lý sự cố 24/7: <b style="color:#0052cc">' + e(bg.dien_thoai) + '</b></div>' +
          '</div>' +
          '<div class="khung-qr"><img src="' + qr_src + '" alt="QR Bảo Hành"><div style="font-size:9.5px;font-weight:700;color:#0a2540;margin-top:3px">QUÉT QR BẢO HÀNH</div></div>' +
        '</div>' +
        '<table>' +
          '<thead><tr><th style="width:32px">STT</th><th style="width:56px">Ký hiệu</th><th>Hạng mục cửa &amp; Vị trí lắp đặt</th><th style="width:82px">Kích thước<br>(mm)</th><th style="width:38px">SL</th><th>Cấu hình Hệ nhôm · Kính · Phụ kiện đồng bộ</th><th style="width:88px">Chế độ<br>Bảo hành</th></tr></thead>' +
          '<tbody>' + hang + '</tbody>' +
        '</table>' +
        '<div class="cam-ket">' +
          '<div class="hop-ck" contenteditable="true"><b>🛡 1. CAM KẾT CHẾ ĐỘ BẢO HÀNH VÀNG CTG:</b>• <b>Bảo hành 05 – 10 năm</b> đối với bề mặt sơn tĩnh điện thanh nhôm Profile chính hãng (không bong tróc, phai màu).<br>• <b>Bảo hành 24 – 36 tháng</b> đổi mới 1-đổi-1 đối với hệ phụ kiện kim khí đồng bộ (Khoá, bản lề 4D, tay nắm, bánh xe).<br>• <b>Bảo hành chống thấm nước 05 năm</b> đối với đường keo Silicone trung tính và hệ gioăng kép EPDM.</div>' +
          '<div class="hop-ck" contenteditable="true"><b>📘 2. HƯỚNG DẪN VẬN HÀNH &amp; BẢO DƯỠNG BỀN ĐẸP:</b>• Lau vệ sinh mặt kính và rãnh ray cửa lùa định kỳ 3–6 tháng/lần bằng khăn mềm và nước lau kính trung tính.<br>• Không treo vật nặng lên tay nắm cửa; đóng chốt âm cánh phụ trước khi khoá cánh chính.<br>• Khi cần căn chỉnh bản lề hoặc hỗ trợ kỹ thuật, Quý khách chỉ cần quét mã QR hoặc gọi Hotline <b>' + e(bg.dien_thoai) + '</b> (có mặt trong 24h).</div>' +
        '</div>' +
        '<div class="ky">' +
          '<div>KHÁCH HÀNG XÁC NHẬN LƯU SỔ<br><small style="font-weight:400;color:#64748b">(Ký và ghi rõ họ tên)</small></div>' +
          '<div>ĐẠI DIỆN ' + e(bg.cong_ty || 'CTG WINDOWS & DOOR') + '<br><small style="font-weight:400;color:#64748b">(Ký, đóng dấu chứng nhận bảo hành)</small></div>' +
        '</div>' +
      '</div></body></html>';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ===== src/mnwd-driver.js =====
/* Một Nhà · Vẽ cửa — ĐIỀU KHIỂN WINDOORCRAFT
 * Vẽ bằng chính lệnh gốc của phần mềm (window.webcc) nên cửa vẽ ra là đối tượng gốc, sửa tay được như thường.
 *
 * Chỉ dùng tên thuộc tính công khai của WindoorCraft (shapeManager.addRectFrame, addMullion, addSash…).
 * Ba lớp hình học Pt / Vec / Line bị đổi tên khi họ đóng gói nên phải "dò" từ đối tượng đang sống — xem lop().
 */
(function (G) {
  'use strict';
  const M = G.MNWD = G.MNWD || {};
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const co_rieng = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  function Driver(win) {
    this.win = win || G;
    this._lop = null; this._lop_cua = null;
    this._draw = null;
    this._lan_ve = null; // thông tin lần vẽ gần nhất (để hoàn tác)
  }
  const D = Driver.prototype;

  // ------------------------------------------------------------------ tìm đối tượng của WindoorCraft
  D.cc = function () { return (this.win && this.win.webcc) || null; };
  /** Component Vue của trang Thiết kế (có saveOrder, doBarAction) */
  D.trangVe = function () {
    const doc = this.win && this.win.document;
    const app = doc && doc.querySelector && doc.querySelector('#app');
    const goc = app && app.__vue__;
    if (!goc) return null;
    const d0 = this._draw;
    if (d0 && !d0._isDestroyed && d0.$route && d0.$refs && d0.$refs.right_card) return d0;
    const hang = [goc];
    let dem = 0;
    while (hang.length && dem < 5000) {
      const vm = hang.shift(); dem++;
      const ms = vm.$options && vm.$options.methods;
      if (ms && ms.saveOrder && ms.doBarAction && ms.initActionBar) { this._draw = vm; return vm; }
      const con = vm.$children || [];
      for (let i = 0; i < con.length; i++) hang.push(con[i]);
    }
    this._draw = null;
    return null;
  };
  /** Component "Đơn hàng" ở bảng bên phải (hệ nhôm, ký hiệu, số lượng…) */
  D.thongTinDon = function () {
    const d = this.trangVe();
    const rc = d && d.$refs && d.$refs.right_card;
    return (rc && rc.$refs && rc.$refs.order_info) || null;
  };

  D.sanSang = function () {
    const cc = this.cc();
    if (!cc || !cc.shapeManager || !cc.toolManager) return { ok: false, ly_do: 'Chưa mở trang Thiết kế của WindoorCraft.' };
    const d = this.trangVe();
    if (!d) return { ok: false, ly_do: 'Không tìm thấy trang vẽ — mở mục Thiết kế rồi thử lại.' };
    const ten = d.$route && d.$route.name;
    if (ten && ten !== 'draw' && ten !== 'trial') return { ok: false, ly_do: 'Trang đang mở (' + ten + ') không phải trang Thiết kế.' };
    if (d.canvas && d.canvas !== cc) return { ok: false, ly_do: 'Trang vẽ vừa được tải lại — bấm lại lần nữa.' };
    if (cc.shapeManager.readonly) return { ok: false, ly_do: 'Bản vẽ đang ở chế độ chỉ xem.' };
    return { ok: true };
  };

  /** Dò 3 lớp hình học từ đối tượng đang sống. Không đổi công cụ đang chọn, không đụng bản vẽ. */
  D.lop = function () {
    const cc = this.cc();
    if (this._lop && this._lop_cua === cc) return this._lop;
    const tm = cc.toolManager, sm = cc.shapeManager, mm = cc.mometoManager;
    const Pt = tm.mousePosition && tm.mousePosition.constructor;
    const ct = tm.tools && typeof tm.tools.mullion_vertical === 'function' ? tm.tools.mullion_vertical() : null;
    const Vec = ct && ct.norm && ct.norm.constructor;
    if (!Pt || !Vec || typeof ct.mouseup !== 'function') throw new Error('Không nhận ra lớp hình học của WindoorCraft (phần mềm có thể đã đổi phiên bản).');
    let bat = null;
    const cu_am = co_rieng(sm, 'addMullion') ? sm.addMullion : undefined;
    const cu_cp = co_rieng(mm, 'checkPoint') ? mm.checkPoint : undefined;
    sm.addMullion = function (l) { bat = l; };
    mm.checkPoint = function () {};
    try { ct.curPt = new Pt(1, 1); ct.mouseup({}); } finally {
      if (cu_am) sm.addMullion = cu_am; else delete sm.addMullion;
      if (cu_cp) mm.checkPoint = cu_cp; else delete mm.checkPoint;
    }
    const Line = bat && bat.constructor;
    if (!Line) throw new Error('Không nhận ra lớp đường thẳng của WindoorCraft.');
    this._lop = { Pt: Pt, Vec: Vec, Line: Line };
    this._lop_cua = cc;
    return this._lop;
  };

  // ------------------------------------------------------------------ đọc trạng thái
  D.trangThai = function () {
    const cc = this.cc(), d = this.trangVe();
    if (!cc || !cc.shapeManager || !d) return null;
    const oi = this.thongTinDon();
    const q = (d.$route && d.$route.query) || {};
    const sm = cc.shapeManager;
    return {
      trong: !!sm.isEmpty,
      so_khung: (sm.shapem || []).length,
      ma_don: q.contract_id ? String(q.contract_id) : '',
      ma_bo: q.order_id ? String(q.order_id) : '',
      he_nhom: oi && oi.order_info ? { id: oi.order_info.product_id || null, ten: oi.order_info.product_name || this._tenHe(oi, oi.order_info.product_id) } : null,
      ky_hieu: oi && oi.order_info ? String(oi.order_info.window_no || '') : '',
      dang_luu: !!d.loading,
      dang_tai: !!(d.$store && d.$store.state && d.$store.state.global_loading),
    };
  };

  /** Tên hệ nhôm theo mã, tra trong danh mục (mở lại bộ đã lưu thì WindoorCraft để trống tên) */
  D._tenHe = function (oi, id) {
    if (!id) return '';
    const p = ((oi && oi.product_list) || []).filter((x) => x && x.id !== undefined && Number(x.id) === Number(id) && x.name)[0];
    return p ? String(p.name) : '';
  };
  D.dsHeNhom = function () {
    const oi = this.thongTinDon();
    const out = [];
    let nhom = '';
    ((oi && oi.product_list) || []).forEach((p) => {
      if (!p) return;
      if (p.header !== undefined) { nhom = String(p.header || '').replace(/^.*\//, '').trim(); return; }
      if (p.divider || p.id === undefined || !p.name) return;
      let ss = {}, ds = {};
      try { ss = typeof p.show_setting === 'string' ? JSON.parse(p.show_setting) : (p.show_setting || {}); } catch (e) { ss = {}; }
      try { ds = typeof p.draw_setting === 'string' ? JSON.parse(p.draw_setting) : (p.draw_setting || {}); } catch (e) { ds = {}; }
      out.push({ id: p.id, ten: String(p.name), nhom: nhom, khung: Number(ss.frame) || 0, do: Number(ss.frameMullion) || 0, mo_ngoai: ds.sashOutwardOpen === undefined ? null : !!Number(ds.sashOutwardOpen) });
    });
    return out;
  };
  /** Bề mặt thanh khung / đố của một hệ nhôm (mm); không có id thì lấy theo hệ đang chọn trên bản vẽ */
  D.bienDang = function (id) {
    if (id !== null && id !== undefined && id !== '') {
      const p = this.dsHeNhom().filter((x) => Number(x.id) === Number(id))[0];
      if (p && p.khung) return { khung: p.khung, do: p.do || p.khung };
    }
    const cc = this.cc();
    const ps = cc && cc.shapeManager && cc.shapeManager.profileSize;
    return { khung: (ps && Number(ps.frame)) || 0, do: (ps && Number(ps.frameMullion)) || 0 };
  };
  /** Cách chia đều đang đặt trong tài khoản WindoorCraft: 1 = kính đều (lọt lòng), 0 = kích thước đều (tim đố) */
  D.chiaDeuTheoPm = function () {
    const oi = this.thongTinDon();
    return oi && Number(oi.mullion_equally_divided_way) === 1 ? 'lot_long' : 'tim';
  };

  /** Các kiểu lùa của WindoorCraft có đúng `canh` cánh kính (không lưới) */
  D.dsKieuLua = function (canh) {
    const cc = this.cc();
    const ds = (cc && cc.shapeManager && cc.shapeManager.slideOptions) || [];
    return ds.filter((o) => M.soCanhLua(o.serial) === canh).map((o) => ({ index: o.index, serial: o.serial }));
  };
  D.kieuLua = function (canh, chi_dinh) {
    const sm = this.cc().shapeManager;
    const ds = sm.slideOptions || [];
    if (chi_dinh !== null && chi_dinh !== undefined && ds.some((o) => o.index === chi_dinh)) return chi_dinh;
    const md = sm.slideDefaultOption;
    const mdo = ds.filter((o) => o.index === md)[0];
    if (mdo && M.soCanhLua(mdo.serial) === canh) return md;
    const hop = ds.filter((o) => M.soCanhLua(o.serial) === canh);
    if (!hop.length) return null;
    const uu = M.LUA_UU_TIEN[canh] || [];
    for (let i = 0; i < uu.length; i++) { const f = hop.filter((o) => o.serial === uu[i])[0]; if (f) return f.index; }
    return hop[0].index;
  };
  /** Đếm số cánh kính trong mã kiểu lùa của WindoorCraft ("A1A2-A0A3" → 4). Có lưới (S), cố định (H), kiểu D hoặc lùa đứng (|V) → -1 */
  M.soCanhLua = function (serial) {
    const s = String(serial || '');
    if (/\|V$/.test(s) || /[SDH]/.test(s)) return -1;
    const m = s.match(/A\d+/g);
    return m ? m.length : -1;
  };
  M.LUA_UU_TIEN = { 1: ['A0'], 2: ['A1-A0', 'A0-A1'], 3: ['A0A2-A1', 'A1-A0A2', 'A0-A1-A2'], 4: ['A1A2-A0A3', 'A0A3-A1A2'], 5: ['A0-A1-A2-A3-A4'], 6: ['A2A3-A1A4-A0A5', 'A0A5-A1A4-A2A3'], 8: ['A0A2A5A7-A1A3A4A6'] };

  // ------------------------------------------------------------------ hệ nhôm
  D.chonHeNhom = async function (id) {
    const oi = this.thongTinDon();
    if (!oi || !oi.order_info) throw new Error('Không tìm thấy bảng Đơn hàng của WindoorCraft.');
    if (Number(oi.order_info.product_id) === Number(id)) return { doi: false };
    const p = ((oi.product_list) || []).filter((x) => x && x.name && Number(x.id) === Number(id))[0];
    if (!p) throw new Error('Tài khoản không có hệ nhôm mã ' + id + '.');
    if (typeof oi.selectProduct === 'function') oi.selectProduct();
    oi.order_info.product_id = p.id;
    const t0 = Date.now();
    await cho(150);
    while (Date.now() - t0 < 25000) {
      const dang = oi.isChangeProduct === true || !!(oi.$store && oi.$store.state && oi.$store.state.global_loading);
      if (!dang && Number(oi.order_info.product_id) === Number(id)) return { doi: true, ms: Date.now() - t0, ten: p.name };
      await cho(120);
    }
    throw new Error('Đổi sang hệ nhôm "' + p.name + '" quá 25 giây chưa xong — kiểm tra mạng rồi thử lại.');
  };

  // ------------------------------------------------------------------ vẽ
  const hop = (o) => (o && o.polygon && o.polygon.box) || null;
  const soO = (fr) => ((fr && (fr.avaiablePoly || fr.availablePoly)) || []).length;

  /** Đối tượng cài đặt cánh của WindoorCraft (đúng thứ bảng bên phải dùng) — lấy bằng cách chặn sự kiện, không mở bảng */
  D._caiDat = function (s) {
    const cc = this.cc(), L = this.lop();
    const eb = cc.eventBus;
    if (!eb || typeof s.emitSashSetting !== 'function') return null;
    const da = cc.eventsEmitted ? cc.eventsEmitted.slice() : null;
    if (da) cc.eventsEmitted.length = 0;
    const cu = co_rieng(eb, 'emit') ? eb.emit : undefined;
    let bat = null;
    eb.emit = function (ev) { bat = ev; };
    try { s.emitSashSetting(s, cc, new L.Pt(0, 0)); } catch (e) { bat = null; } finally {
      if (cu) eb.emit = cu; else delete eb.emit;
      if (da) { cc.eventsEmitted.length = 0; for (let i = 0; i < da.length; i++) cc.eventsEmitted.push(da[i]); }
    }
    return (bat && bat.payload) || null;
  };
  /** Đặt hướng bản lề ('left'|'right'|'up') và chiều mở ('inward'|'outward') cho một cánh mở quay / hất */
  D._datCanh = function (s, v) {
    const hm = s && s.hardwareManager;
    if (!hm) return;
    const cc = this.cc();
    const pl = this._caiDat(s);
    const dat = (k, gt) => {
      if (!gt || hm[k] === gt) return;
      let xong = false;
      if (pl) { try { pl[k] = gt; xong = hm[k] === gt; } catch (e) { xong = false; } }
      if (!xong) { hm[k] = gt; if (typeof s.updatePoly === 'function') s.updatePoly(); if (typeof s.draw === 'function') s.draw(cc); }
    };
    dat('openDirection', v.huong);
    dat('openToward', v.mo);
  };

  D._veO = function (fr, o, kh, ox, oy, nk) {
    const cc = this.cc(), sm = cc.shapeManager, tm = cc.toolManager, L = this.lop();
    const x = ox + o.tam.x, y = oy + o.tam.y;
    const pt = new L.Pt(x, y);
    const g = fr.sashManager;
    const tai = (ds) => (ds || []).filter((s) => { const b = hop(s); return b && x > b.xmin && x < b.xmax && y > b.ymin && y < b.ymax; })[0] || null;
    const ten_o = { tren: 'ô trên', duoi: 'ô dưới', trai: 'vách trái', phai: 'vách phải', chinh: 'phần chính', o: 'ô' }[o.vung] + ' ' + (o.chi_so + 1);
    const hong = (vi) => { nk.canh_bao.push('Không đặt được ' + vi + ' vào ' + ten_o + '.'); };
    const mo = kh.mo === 'ngoai' ? 'outward' : kh.mo === 'trong' ? 'inward' : null;
    sm.sashAsDoor = !!o.cua_di;
    switch (o.kieu) {
      case 'quay':
      case 'hat': {
        sm.addSash(pt, 'Sash');
        const s = tai(g.sashes);
        if (!s) return hong('cánh');
        this._datCanh(s, { huong: o.kieu === 'hat' ? 'up' : (o.huong === 'phai' ? 'right' : 'left'), mo: mo });
        nk.canh += 1;
        break;
      }
      case 'quay2': {
        sm.addDoubleSash(pt, 'DoubleSash');
        const d = tai(g.doubleSashes);
        if (!d) return hong('cánh đôi');
        if (mo) {
          (d.sashes || []).forEach((s) => this._datCanh(s, { mo: mo }));
          try { d.openToward = mo; } catch (e) { /* bản cũ không có */ }
        }
        nk.canh += 2;
        break;
      }
      case 'quay4': {
        const ct = tm.tools && typeof tm.tools.foldDouble === 'function' ? tm.tools.foldDouble() : null;
        if (!ct || typeof ct.addFenes !== 'function') return hong('bộ 4 cánh mở quay (phiên bản WindoorCraft này không có)');
        ct.addFenes(pt);
        const d = tai(g.folds);
        if (!d) return hong('bộ 4 cánh mở quay');
        if (mo) (d.sashes || []).forEach((s) => this._datCanh(s, { mo: mo }));
        nk.canh += 4;
        break;
      }
      case 'lua': {
        const k = this.kieuLua(o.canh || 2, o.lua_kieu);
        if (k === null || k === undefined) return hong('cửa lùa ' + o.canh + ' cánh (WindoorCraft không có kiểu lùa đúng số cánh này)');
        sm.addSlide(pt, k);
        const d = tai(g.slides);
        if (!d) return hong('cửa lùa');
        const n = (d.sashes || []).length;
        if (n && n !== (o.canh || 2)) nk.canh_bao.push('Cửa lùa ở ' + ten_o + ' ra ' + n + ' cánh thay vì ' + o.canh + '.');
        nk.canh += n || (o.canh || 2);
        break;
      }
      case 'xep': {
        sm.addFold(pt, 'FoldSash');
        const d = tai(g.folds);
        if (!d) return hong('cửa xếp trượt');
        if (d.leftCount !== o.xep_trai || d.rightCount !== o.xep_phai) {
          d.leftCount = o.xep_trai; d.rightCount = o.xep_phai;
          if (typeof d.updatePoly === 'function') d.updatePoly();
          if (typeof d.draw === 'function') d.draw(cc);
        }
        nk.canh += (d.sashes || []).length;
        break;
      }
      default:
        break;
    }
  };

  // ------------------------------------------------------------------ loại kính
  /** Các loại kính của hệ nhôm đang chọn (ô "Kính" ở bảng Đơn hàng): [{ten, day, mac_dinh}]. Tên trùng nhau chỉ giữ cái đầu. */
  D.dsKinh = function () {
    const oi = this.thongTinDon();
    const ds = (oi && oi.preinstallList && oi.preinstallList['1']) || [];
    const thay = {}, out = [];
    ds.forEach((x) => {
      if (!x || !x.value) return;
      const ten = String(x.value);
      if (thay[ten]) return;
      thay[ten] = 1;
      out.push({ ten: ten, day: Number(x.value1) || 0, mac_dinh: !!Number(x.is_default) });
    });
    return out;
  };
  /** Loại kính đang chọn cho bộ đang vẽ */
  D.kinhDangChon = function () {
    const oi = this.thongTinDon();
    return oi && oi.order_info ? String(oi.order_info.guigelabel || '') : '';
  };
  /**
   * Chọn loại kính cho bộ đang vẽ, đúng như chọn ở ô "Kính" của WindoorCraft (kính trên bản vẽ, đơn giá, độ dày đổi theo).
   * `ten` rỗng → về loại mặc định của hệ nhôm (hệ không đặt mặc định thì giữ nguyên).
   * So tên không phân biệt hoa thường, dấu, khoảng trắng thừa. Trả {ten, doi}; ném lỗi nếu hệ nhôm không có loại kính đó.
   */
  D.chonKinh = function (ten) {
    const oi = this.thongTinDon();
    if (!oi || !oi.order_info) throw new Error('Không đọc được bảng Đơn hàng của WindoorCraft.');
    const ds = ((oi.preinstallList && oi.preinstallList['1']) || []).filter((x) => x && x.value);
    const chuan = (t) => M.boDau(String(t === undefined || t === null ? '' : t)).replace(/\s+/g, ' ').trim();
    const can = chuan(ten);
    let it = null;
    if (can) {
      it = ds.filter((x) => chuan(x.value) === can)[0] || null;
      if (!it) {
        const gan = ds.filter((x) => chuan(x.value).indexOf(can) >= 0 || can.indexOf(chuan(x.value)) >= 0).map((x) => String(x.value)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
        throw new Error('Hệ nhôm đang chọn không có loại kính "' + String(ten).trim() + '"' + (gan.length ? ' — gần giống: ' + gan.join(', ') : ds.length ? '' : ' (hệ này chưa có danh mục kính)') + '.');
      }
    } else {
      it = ds.filter((x) => Number(x.is_default))[0] || null;
      if (!it) return { ten: this.kinhDangChon(), doi: false };
    }
    const truoc = this.kinhDangChon();
    if (truoc === String(it.value)) return { ten: truoc, doi: false }; // khung mới vẽ đã lấy đúng loại đang chọn
    if (typeof oi.updateComboxValue !== 'function') throw new Error('Phiên bản WindoorCraft này không cho chọn kính tự động — chọn ở ô Kính bên phải rồi lưu.');
    if (typeof oi.$set === 'function') oi.$set(oi.order_info, 'guigelabel', it.value); else oi.order_info.guigelabel = it.value;
    oi.updateComboxValue(it, 'guigelabel', '1');
    if (String(oi.order_info.guigelabel || '') !== String(it.value)) throw new Error('WindoorCraft không nhận loại kính "' + it.value + '".');
    return { ten: String(it.value), doi: true };
  };

  /**
   * Vẽ một bộ cửa theo kế hoạch của M.tinh().
   * tuy.che_do: 'moi' (mặc định) = xoá bản vẽ & bắt đầu bộ mới (như nút "Xóa Và Thêm Mới" — không đè lên bộ đã lưu);
   *             'de'  = vẽ đè lên bộ đang mở (lưu lại sẽ cập nhật chính bộ đó).
   */
  D.ve = async function (kh, tuy) {
    tuy = tuy || {};
    const ss = this.sanSang();
    if (!ss.ok) throw new Error(ss.ly_do);
    if (!kh || (kh.loi && kh.loi.length)) throw new Error((kh && kh.loi && kh.loi[0]) || 'Thiếu kế hoạch vẽ.');
    const cc = this.cc(), sm = cc.shapeManager, tm = cc.toolManager, mm = cc.mometoManager;
    const d = this.trangVe();
    const L = this.lop();
    const nk = { canh_bao: [], canh: 0, do: 0, doi_he: null, che_do: tuy.che_do === 'de' ? 'de' : 'moi' };
    const t0 = Date.now();

    // 1. dọn bản vẽ
    let truoc = '';
    if (nk.che_do === 'de') {
      try { truoc = sm.isEmpty ? '' : sm.serialize(); } catch (e) { truoc = ''; }
      sm.clear();
    } else {
      const co_bo = !!(d.$route && d.$route.query && d.$route.query.order_id);
      d.doBarAction({ action: 'clean' });
      if (co_bo) { // đợi WindoorCraft bỏ mã bộ cũ khỏi địa chỉ, kẻo lưu đè
        const t1 = Date.now();
        while (d.$route.query.order_id && Date.now() - t1 < 4000) await cho(60);
        if (d.$route.query.order_id) throw new Error('WindoorCraft chưa chuyển sang bộ cửa mới — bấm "Xóa Và Thêm Mới" rồi thử lại.');
        await cho(250);
      }
      if (!sm.isEmpty) sm.clear();
    }
    // 2. hệ nhôm (đổi trước rồi mới vẽ: cỡ thanh, kiểu ghép góc lấy theo hệ lúc tạo)
    if (kh.he_nhom) nk.doi_he = await this.chonHeNhom(kh.he_nhom);
    if (this.cc() !== cc) throw new Error('Trang vẽ vừa được tải lại — bấm vẽ lại lần nữa.');
    // loại kính: soát tên trước khi vẽ, để sai tên thì dừng ngay, không để lại bản vẽ dở
    if (kh.kinh) {
      const chuan = (t) => M.boDau(String(t || '')).replace(/\s+/g, ' ').trim();
      const ds_kinh = this.dsKinh();
      if (!ds_kinh.some((x) => chuan(x.ten) === chuan(kh.kinh))) {
        const gan = ds_kinh.filter((x) => chuan(x.ten).indexOf(chuan(kh.kinh)) >= 0 || chuan(kh.kinh).indexOf(chuan(x.ten)) >= 0).map((x) => x.ten).slice(0, 5);
        throw new Error('Hệ nhôm đang chọn không có loại kính "' + kh.kinh + '"' + (gan.length ? ' — gần giống: ' + gan.join(', ') : ds_kinh.length ? '' : ' (hệ này chưa có danh mục kính)') + '.');
      }
    }

    // 3. vẽ — gom toàn bộ thành MỘT bước hoàn tác của WindoorCraft
    const cu_cp = co_rieng(mm, 'checkPoint') ? mm.checkPoint : undefined;
    const cua_cu = sm.sashAsDoor;
    mm.checkPoint = function () {};
    let fr = null;
    try {
      if (kh.khung === '3_canh') {
        const ct = tm.tools && typeof tm.tools.door === 'function' ? tm.tools.door() : null;
        if (!ct) throw new Error('Phiên bản WindoorCraft này không có khung cửa đi 3 cạnh — chọn Khung = 4 cạnh.');
        ct.curPt = new L.Pt(kh.rong / 2, kh.cao / 2);
        fr = sm.add(ct.clickShape);
        fr = fr || sm.shapem[sm.shapem.length - 1];
        fr.resize({ width: kh.rong, height: kh.cao });
        if (typeof fr.updatePoly === 'function') fr.updatePoly();
        if (typeof fr.draw === 'function') fr.draw(cc);
      } else {
        fr = sm.addRectFrame(kh.rong, kh.cao);
        fr = fr || sm.shapem[sm.shapem.length - 1];
      }
      const b = hop(fr);
      if (!b) throw new Error('WindoorCraft không tạo được khung.');
      const ox = b.xmin, oy = b.ymin;
      if (Math.abs(b.xmax - b.xmin - kh.rong) > 0.6 || Math.abs(b.ymax - b.ymin - kh.cao) > 0.6) nk.canh_bao.push('Khung ra ' + M.ghi(b.xmax - b.xmin) + ' × ' + M.ghi(b.ymax - b.ymin) + ', khác số yêu cầu ' + M.ghi(kh.rong) + ' × ' + M.ghi(kh.cao) + '.');
      for (let i = 0; i < kh.do.length; i++) {
        const dd = kh.do[i];
        const n0 = soO(fr);
        sm.addMullion(new L.Line(new L.Pt(ox + dd.tam.x, oy + dd.tam.y), dd.huong === 'dung' ? new L.Vec(-1, 0) : new L.Vec(0, 1)));
        if (soO(fr) === n0 + 1) nk.do += 1;
        else nk.canh_bao.push((dd.ten || 'Đố') + ' ở ' + M.ghi(dd.tim) + ' không vẽ được.');
      }
      for (let i = 0; i < kh.o.length; i++) {
        if (kh.o[i].kieu === 'fix') continue;
        this._veO(fr, kh.o[i], kh, ox, oy, nk);
      }
      // kính: dòng có ghi loại kính → chọn loại đó; vẽ bộ mới mà không ghi → về loại mặc định của hệ
      // (WindoorCraft giữ loại kính của bộ trước, không tự trả về mặc định). Vẽ đè mà không ghi → giữ kính của bộ đang mở.
      if (kh.kinh || nk.che_do === 'moi') nk.kinh = this.chonKinh(kh.kinh || '');
    } finally {
      sm.sashAsDoor = cua_cu;
      if (cu_cp) mm.checkPoint = cu_cp; else delete mm.checkPoint;
    }
    if (typeof sm.moveShapeToCenter === 'function') sm.moveShapeToCenter();
    if (typeof cc.refresh === 'function') cc.refresh();
    mm.checkPoint();
    this._lan_ve = { che_do: nk.che_do, truoc: truoc, cua: cc };
    nk.doi_chieu = this.doiChieu(kh);
    nk.ms = Date.now() - t0;
    return nk;
  };

  /** Đọc lại bản vẽ vừa tạo và so với kế hoạch */
  D.doiChieu = function (kh) {
    const cc = this.cc(), sm = cc.shapeManager;
    const out = { dung: true, muc: [] };
    const fr = (sm.shapem || [])[sm.shapem.length - 1];
    const b = hop(fr);
    const them = (ten, can, co, sai_so) => {
      const ok = Math.abs(can - co) <= (sai_so || 0);
      out.muc.push({ ten: ten, can: can, co: co, ok: ok });
      if (!ok) out.dung = false;
    };
    if (!b) { out.dung = false; out.muc.push({ ten: 'Khung', can: 1, co: 0, ok: false }); return out; }
    them('Rộng khung', kh.rong, Math.round((b.xmax - b.xmin) * 10) / 10, 0.6);
    them('Cao khung', kh.cao, Math.round((b.ymax - b.ymin) * 10) / 10, 0.6);
    them('Số ô', kh.o.length, soO(fr));
    const g = fr.sashManager || {};
    const dem = (k) => kh.o.filter((o) => k.indexOf(o.kieu) >= 0).length;
    them('Cánh mở quay / hất', dem(['quay', 'hat']), (g.sashes || []).length);
    them('Cánh đôi', dem(['quay2']), (g.doubleSashes || []).length);
    them('Cửa lùa', dem(['lua']), (g.slides || []).length);
    them('Xếp trượt / 4 cánh', dem(['xep', 'quay4']), (g.folds || []).length);
    out.muc = out.muc.filter((m) => !(m.can === 0 && m.co === 0));
    if (kh.kinh) {
      const chuan = (t) => M.boDau(String(t || '')).replace(/\s+/g, ' ').trim();
      const co = this.kinhDangChon(), khop = chuan(co) === chuan(kh.kinh);
      out.muc.push({ ten: 'Kính', can: kh.kinh, co: co, ok: khop });
      if (!khop) out.dung = false;
    }
    return out;
  };

  /** Bỏ lần vẽ vừa rồi: vẽ mới → xoá trắng; vẽ đè → trả lại bản vẽ trước đó */
  D.hoanTac = function () {
    const cc = this.cc();
    const lv = this._lan_ve;
    if (!cc || !lv || lv.cua !== cc) return false;
    const sm = cc.shapeManager;
    if (lv.che_do === 'de' && lv.truoc) sm.openFile(lv.truoc, false, false);
    else { sm.clear(); if (cc.mometoManager && typeof cc.mometoManager.checkPoint === 'function') cc.mometoManager.checkPoint(); }
    this._lan_ve = null;
    return true;
  };

  // ------------------------------------------------------------------ giá (tính bằng chính hàm của WindoorCraft, không lưu)
  /**
   * Tính bóc tách + giá cho bộ cửa đang mở, đúng hàm WindoorCraft chạy khi bấm "Lưu lại" (đã đối chiếu 09/10/2026:
   * TEST-1 9.940.300 đ, TEST-2 (2 bộ) 6.431.800 đ — trùng số WindoorCraft lưu). Không lưu, không đổi bản vẽ, không thêm bước hoàn tác.
   * Trả {tong, so_luong, dien_tich, he_nhom, dong:[{ten, ma, don_gia, sl, dvt, thanh_tien}], vat_tu:{nhom, kinh, phu_kien}, chua_loi_nhuan, ms}.
   */
  D.tinhGia = async function () {
    const ss = this.sanSang();
    if (!ss.ok) throw new Error(ss.ly_do);
    const d = this.trangVe(), cc = this.cc(), sm = cc.shapeManager, mm = cc.mometoManager;
    if (sm.isEmpty) throw new Error('Bản vẽ đang trống, chưa có gì để tính giá.');
    const rc = d.$refs && d.$refs.right_card;
    if (!rc || typeof rc.buildSaveData !== 'function' || typeof d.getScriptList !== 'function' || typeof d.scriptCalculation !== 'function') throw new Error('Phiên bản WindoorCraft này không cho tính giá tự động — bấm Lưu lại rồi xem giá trong đơn hàng.');
    const t0 = Date.now();
    const cu_cp = co_rieng(mm, 'checkPoint') ? mm.checkPoint : undefined;
    const cu_dv = cc.lenUnit;
    mm.checkPoint = function () {};
    let i, kq;
    try {
      i = rc.buildSaveData();
      if (!i || !i.product_id) throw new Error('Chưa chọn hệ nhôm — WindoorCraft chỉ tính giá khi bộ cửa có hệ nhôm.');
      if (cc.globalUnit) cc.lenUnit = cc.globalUnit;
      const uid = (sm.shapem || []).filter((f) => !(f.attrs && f.attrs.product_id && Number(f.attrs.product_id) !== Number(i.product_id))).map((f) => f.uid);
      if (uid.length !== (sm.shapem || []).length) throw new Error('Bản vẽ có khung dùng hệ nhôm khác — tiện ích chưa tính giá loại này, bấm Lưu lại để WindoorCraft tính.');
      const l = await d.getScriptList(i.product_id);
      kq = await d.scriptCalculation(l, i, l && l.vars, false, true, []);
    } finally {
      cc.lenUnit = cu_dv;
      if (cu_cp) mm.checkPoint = cu_cp; else delete mm.checkPoint;
    }
    const r = (kq && kq.result) || {};
    const op = r.order_offer_price || [];
    const so_ = (v) => (isFinite(Number(v)) ? Number(v) : 0);
    const dong = op.map((x) => ({ ten: String(x.name || ''), ma: String(x.code || ''), don_gia: so_(x.price), sl: so_(x.count !== undefined ? x.count : x.quantity), dvt: String(x.unit || ''), thanh_tien: so_(x.money !== undefined && x.money !== null ? x.money : so_(x.price) * so_(x.count)) }));
    const cf = (i.attr_data && i.attr_data.custom_format) || {};
    return {
      tong: Math.round(dong.reduce((a, x) => a + x.thanh_tien, 0)),
      so_luong: Number(i.count) || 1, dien_tich: Number(i.area) || 0,
      he_nhom: String(i.product_name || ''), ky_hieu: String(i.window_no || ''),
      dong: dong,
      // giá vốn theo bảng của WindoorCraft: số lượng bóc tách (nhôm: kg, kính: m², phụ kiện: cái…) × đơn giá vốn
      von: (r.order_cost || []).map((x) => {
        const m = String(x.result || '').match(/^\s*(-?[\d.]+)\s*\*\s*(-?[\d.]+)/);
        const sl = m ? so_(m[1]) : so_(x.newQuantity !== undefined && x.newQuantity !== null ? x.newQuantity : x.count);
        const gia = m ? so_(m[2]) : so_(x.newPrice !== undefined && x.newPrice !== null ? x.newPrice : x.price);
        return { loai: String(x.type || ''), ma: String(x.code || x.name || ''), ten: String(x.name || ''), sl: sl, gia_wc: gia, tien_wc: so_(x.cost) };
      }),
      boc_tach: typeof M.gonBocTach === 'function' ? M.gonBocTach(r) : null,
      vat_tu: { nhom: (r.order_bar || []).length, kinh: (r.order_glass || []).length, phu_kien: (r.order_addon || []).length },
      chua_loi_nhuan: Number(cf.profit_percent) > 0,
      ms: Date.now() - t0,
    };
  };

  /** Ảnh PNG (dataURL) của bản vẽ đang mở — đúng hình WindoorCraft vẽ, có kích thước. Không thêm bước hoàn tác. null nếu không chụp được. */
  D.chupHinh = function () {
    try {
      const sm = this.cc().shapeManager;
      if (!sm || sm.isEmpty || typeof sm.toData !== 'function') return null;
      const u = sm.toData({ pixelRatio: 1 });
      return typeof u === 'string' && u.indexOf('data:image') === 0 ? u : null;
    } catch (e) { return null; }
  };

  // ------------------------------------------------------------------ góc nhìn (không đụng tới bản vẽ)
  /**
   * Tìm vùng trống rộng nhất của khung vẽ, tức chỗ không bị thanh công cụ / bảng bên phải của WindoorCraft
   * và bảng tiện ích (`che`: các hình chữ nhật toạ độ màn hình) đè lên.
   * `bo_qua` = phần tử gốc của tiện ích, để nhìn xuyên qua nó khi dò mép các bảng của WindoorCraft.
   * Trả {x, y, w, h} tính từ góc trên-trái khung vẽ, hoặc null khi không cần / không đủ chỗ.
   */
  D.vungTrong = function (che, bo_qua) {
    const cc = this.cc();
    const doc = this.win.document;
    if (!cc || !cc.stage || typeof cc.stage.container !== 'function' || !doc || typeof doc.elementsFromPoint !== 'function') return null;
    const el = cc.stage.container();
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    const R = el.getBoundingClientRect();
    if (!(R.width >= 320 && R.height >= 240)) return null;
    // chỉ tính những bảng che thật sự (bảng đã thu gọn còn mỗi thanh tiêu đề thì bỏ qua)
    const chan = (che || []).filter((c) => c && Math.min(c.bottom, R.bottom) - Math.max(c.top, R.top) > R.height * 0.25 && c.right > R.left && c.left < R.right);
    if (!chan.length) return null;
    const la_khung_ve = (x, y) => {
      const ds = doc.elementsFromPoint(x, y) || [];
      for (let i = 0; i < ds.length; i++) {
        if (bo_qua && (ds[i] === bo_qua || (typeof bo_qua.contains === 'function' && bo_qua.contains(ds[i])))) continue;
        return el === ds[i] || el.contains(ds[i]);
      }
      return false;
    };
    let trai = R.left, phai = R.right;
    [0.25, 0.5, 0.75].forEach((k) => {
      const y = R.top + R.height * k;
      let x = R.left + 2;
      const gh1 = R.left + R.width * 0.45;
      while (x < gh1 && !la_khung_ve(x, y)) x += 6;
      if (x > R.left + 2) trai = Math.max(trai, x);
      x = R.right - 2;
      const gh2 = R.right - R.width * 0.45;
      while (x > gh2 && !la_khung_ve(x, y)) x -= 6;
      if (x < R.right - 2) phai = Math.min(phai, x);
    });
    // cắt bỏ phần bị bảng tiện ích che, lấy khoảng rộng nhất còn lại
    let khoang = [[trai, phai]];
    chan.forEach((c) => {
      const moi = [];
      khoang.forEach((k) => {
        if (c.right <= k[0] || c.left >= k[1]) { moi.push(k); return; }
        if (c.left - k[0] > 0) moi.push([k[0], c.left]);
        if (k[1] - c.right > 0) moi.push([c.right, k[1]]);
      });
      khoang = moi;
    });
    khoang.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    const le = 10;
    if (!khoang.length || khoang[0][1] - khoang[0][0] - 2 * le < 260) return null;
    return { x: khoang[0][0] + le - R.left, y: le, w: khoang[0][1] - khoang[0][0] - 2 * le, h: R.height - 2 * le };
  };
  /**
   * Thu phóng và đưa bản vẽ vào giữa vùng `v` của khung vẽ, bằng chính lệnh canh giữa của WindoorCraft.
   * Chỉ đổi góc nhìn (như lăn chuột, kéo màn hình) — không ghi gì vào bản vẽ, không tạo bước hoàn tác.
   */
  D.canhVaoVung = function (v) {
    const cc = this.cc();
    if (!cc || !cc.stage || !v || !(v.w >= 120 && v.h >= 120)) return false;
    const st = cc.stage, sm = cc.shapeManager;
    if (!sm || sm.isEmpty || typeof sm.moveShapeToCenter !== 'function') return false;
    if (typeof st.width !== 'function' || typeof st.x !== 'function') return false;
    const el = typeof st.container === 'function' ? st.container() : null;
    const W = (el && el.clientWidth) || st.width(), H = (el && el.clientHeight) || st.height();
    try { sm.moveShapeToCenter({ clientWidth: Math.round(v.w), clientHeight: Math.round(v.h) }); }
    finally { st.width(W); st.height(H); }
    st.x(st.x() + v.x); st.y(st.y() + v.y);
    if (typeof st.batchDraw === 'function') st.batchDraw();
    return true;
  };

  // ------------------------------------------------------------------ thông tin đơn, lưu
  /** Điền ký hiệu / số lượng / vị trí / ghi chú vào bảng Đơn hàng */
  D.dienThongTin = function (v) {
    const oi = this.thongTinDon();
    if (!oi || !oi.order_info) return false;
    const t = oi.order_info;
    if (v.ky_hieu) t.window_no = String(v.ky_hieu);
    if (v.so_luong) { t.count = Number(v.so_luong); if (typeof oi.setArea === 'function') { try { oi.setArea(); } catch (e) { /* bỏ qua */ } } }
    if (v.vi_tri !== undefined && v.vi_tri !== null) t.install_position = String(v.vi_tri);
    if (v.ghi_chu !== undefined && v.ghi_chu !== null) t.note = String(v.ghi_chu);
    return true;
  };

  D._batThongBao = function (d) {
    const VM = d && d.$VMessage;
    const r = { ok: [], loi: [], tin: [], tra: function () {} };
    if (!VM) return r;
    const goc = {};
    ['success', 'error', 'info', 'warning'].forEach((k) => {
      if (typeof VM[k] !== 'function') return;
      goc[k] = { co: co_rieng(VM, k), f: VM[k] };
      VM[k] = function (t) {
        (k === 'success' ? r.ok : k === 'error' ? r.loi : r.tin).push(String(t));
        return goc[k].f.apply(this, arguments);
      };
    });
    r.tra = function () { Object.keys(goc).forEach((k) => { if (goc[k].co) VM[k] = goc[k].f; else delete VM[k]; }); };
    return r;
  };

  /**
   * Bấm "Lưu lại" của WindoorCraft và đợi xong. Bộ chưa có mã → tạo bộ mới (trong đơn đang mở, hoặc mở đơn mới).
   * Trả {ma_bo, ma_don, moi}. Ném lỗi kèm đúng câu WindoorCraft báo.
   */
  D.luu = async function (tuy) {
    tuy = tuy || {};
    const ss = this.sanSang();
    if (!ss.ok) throw new Error(ss.ly_do);
    const d = this.trangVe(), cc = this.cc();
    if (cc.shapeManager.isEmpty) throw new Error('Bản vẽ đang trống, không có gì để lưu.');
    if (d.loading) throw new Error('WindoorCraft đang lưu dở, đợi xong rồi thử lại.');
    const bo0 = String((d.$route.query && d.$route.query.order_id) || '');
    // điền lại ngay sát lúc lưu: WindoorCraft tự đặt lại ký hiệu "C<n>" mỗi khi danh sách bộ cửa của đơn nạp xong
    if (tuy.thong_tin) this.dienThongTin(tuy.thong_tin);
    const tb = this._batThongBao(d);
    const t0 = Date.now();
    let da_chay = false;
    try {
      const p = d.saveOrder();
      if (p && typeof p.then === 'function') { try { await p; } catch (e) { /* lỗi sẽ hiện qua thông báo */ } }
      const toi_da = tuy.cho_toi_da || 120000;
      while (Date.now() - t0 < toi_da) {
        const q = d.$route.query || {};
        const bo = String(q.order_id || '');
        if (d.loading) da_chay = true;
        if (tb.loi.length) throw new Error('WindoorCraft báo: ' + tb.loi.join(' / '));
        if (!d.loading) {
          if (bo && (bo !== bo0 || tb.ok.length)) return { ma_bo: bo, ma_don: String(q.contract_id || ''), moi: bo !== bo0, ms: Date.now() - t0 };
          if (tb.tin.length && Date.now() - t0 > 1200) throw new Error('WindoorCraft báo: ' + tb.tin.join(' / '));
          if (!da_chay && Date.now() - t0 > 8000) throw new Error('WindoorCraft không nhận lệnh lưu (có thể đang hiện hộp thoại) — bấm "Lưu lại" bằng tay.');
          if (da_chay && Date.now() - t0 > 20000 && !tb.ok.length) throw new Error('WindoorCraft dừng lưu mà không báo gì — kiểm tra lại rồi bấm "Lưu lại" bằng tay.');
        }
        await cho(200);
      }
      throw new Error('Đợi lưu quá ' + Math.round(toi_da / 1000) + ' giây.');
    } finally { tb.tra(); }
  };

  /** Như nút "Xóa Và Thêm Mới": xoá bản vẽ, giữ đơn hàng đang mở, bộ kế tiếp sẽ là bộ mới */
  D.boMoi = function () {
    const d = this.trangVe();
    if (!d) return false;
    d.doBarAction({ action: 'clean' });
    return true;
  };

  /**
   * Bắt đầu một ĐƠN HÀNG MỚI: rời trang vẽ rồi vào lại (đúng như bấm Trang chủ → Thiết kế), để bộ kế tiếp không dính vào đơn đang mở.
   * Bản vẽ chưa lưu sẽ mất — người gọi phải hỏi trước.
   */
  D.donMoi = async function () {
    const d = this.trangVe();
    if (!d || !d.$router) throw new Error('Chưa mở trang Thiết kế.');
    const q = (d.$route && d.$route.query) || {};
    if (!q.contract_id && !q.order_id) { d.doBarAction({ action: 'clean' }); return { vao_lai: false }; }
    const cu = this.cc(), r = d.$router, kieu = q.drawType || '2';
    const di = (loc) => { try { const p = r.replace(loc); return p && typeof p.catch === 'function' ? p.catch(() => {}) : Promise.resolve(); } catch (e) { return Promise.resolve(); } };
    await di({ name: 'home' });
    await cho(200);
    this._draw = null; this._lop = null;
    await di({ path: '/draw', query: { drawType: kieu } });
    const t0 = Date.now();
    while (Date.now() - t0 < 25000) {
      await cho(200);
      const cc = this.cc();
      if (!cc || cc === cu) continue;
      if (!this.sanSang().ok) continue;
      const tt = this.trangThai();
      if (tt && !tt.dang_tai && !tt.ma_don && this.dsHeNhom().length) { await cho(300); return { vao_lai: true, ms: Date.now() - t0 }; }
    }
    throw new Error('Mở đơn hàng mới quá 25 giây chưa xong — vào Trang chủ → Thiết kế bằng tay rồi thử lại.');
  };
  /** Mở trang chi tiết đơn hàng trong WindoorCraft */
  D.moDon = function (ma_don) {
    const d = this.trangVe();
    const goc = this.win.document && this.win.document.querySelector('#app');
    const r = (d && d.$router) || (goc && goc.__vue__ && goc.__vue__.$router);
    if (!r || !ma_don) return false;
    try { const p = r.push({ name: 'orders.group-detail', params: { id: ma_don } }); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch (e) { return false; }
    return true;
  };
  // ------------------------------------------------------------------ đi tiếp sau khi đơn đã lưu (chỉ mở trang của WindoorCraft, không ghi gì)
  /** Các bộ cửa của đơn đang mở, đọc từ dải "Bản vẽ" của WindoorCraft: [{id, ky_hieu, so_luong}] — rỗng nếu đơn khác hoặc chưa nạp */
  D.dsBoCuaDon = function (ma_don) {
    const d = this.trangVe();
    const q = (d && d.$route && d.$route.query) || {};
    if (!d || !q.contract_id || (ma_don && String(q.contract_id) !== String(ma_don))) return [];
    const rc = d.$refs && d.$refs.right_card;
    const pl = rc && rc.$refs && rc.$refs.paper_list;
    return ((pl && pl.list) || []).filter((x) => x && x.id).map((x) => ({ id: x.id, ky_hieu: String(x.window_no || ''), so_luong: Number(x.count) || 1 }));
  };
  /**
   * Mở một bộ cửa `ma_bo` nằm trong đơn `ma_don` đang mở trên trang Thiết kế của WindoorCraft.
   */
  D.moBoTrongDon = async function (ma_bo, ma_don) {
    const d = this.trangVe();
    if (!d) return false;
    const q0 = (d.$route && d.$route.query) || {};
    const don = String(ma_don || q0.contract_id || '');
    const bo = String(ma_bo || '');
    if (!bo) return false;
    if (String(q0.order_id || '') === bo && !d.loading) return true;
    const rc = d.$refs && d.$refs.right_card;
    const pl = rc && rc.$refs && rc.$refs.paper_list;
    const it = ((pl && pl.list) || []).filter((x) => x && String(x.id) === bo)[0] || null;
    let da_goi = false;
    if (pl && it) {
      const fn = pl.openPaper || pl.selectPaper || pl.changePaper || pl.changeOrder || pl.handleSelect || pl.clickPaper;
      if (typeof fn === 'function') {
        try { await fn.call(pl, it); da_goi = true; } catch (e) { da_goi = false; }
      }
    }
    if (!da_goi && d.$router) {
      const q_moi = Object.assign({}, q0, { contract_id: don, order_id: bo, drawType: q0.drawType || '2' });
      try {
        const p = d.$router.replace({ path: '/draw', query: q_moi });
        if (p && typeof p.catch === 'function') await p.catch(() => {});
      } catch (e) { /* bỏ qua */ }
    }
    const t0 = Date.now();
    while (Date.now() - t0 < 8000) {
      const q = (d.$route && d.$route.query) || {};
      const dang = !!d.loading || !!(d.$store && d.$store.state && d.$store.state.global_loading);
      if (!dang && String(q.order_id || '') === bo) {
        await cho(100);
        return true;
      }
      await cho(80);
    }
    return String(((d.$route && d.$route.query) || {}).order_id || '') === bo;
  };
  /**
   * Đọc ngược bộ cửa đang mở trên khung vẽ của WindoorCraft thành cấu hình chuẩn của Một Nhà · Vẽ cửa.
   * Dùng khi người dùng mở một đơn có sẵn trên WindoorCraft hoặc tự vẽ tay trên WindoorCraft rồi muốn đồng bộ về Danh sách.
   */
  D.docBanVeHienTai = function (cd) {
    const cc = this.cc(), d = this.trangVe();
    if (!cc || !cc.shapeManager || !d) return null;
    const sm = cc.shapeManager;
    if (sm.isEmpty || !(sm.shapem && sm.shapem.length)) return null;
    const fr = sm.shapem[sm.shapem.length - 1];
    const b = hop(fr);
    if (!b) return null;
    const rong = Math.round(b.xmax - b.xmin);
    const cao = Math.round(b.ymax - b.ymin);
    if (!(rong > 0 && cao > 0)) return null;
    const oi = this.thongTinDon();
    const info = (oi && oi.order_info) || {};
    const q = (d.$route && d.$route.query) || {};
    const he_id = info.product_id ? Number(info.product_id) : null;
    const ten_he = String(info.product_name || this._tenHe(oi, he_id) || '');
    const kinh = String(info.guigelabel || this.kinhDangChon() || '');
    const ky_hieu = String(info.window_no || 'C1').trim();
    const so_luong = Math.max(1, Number(info.count) || 1);
    const vi_tri = String(info.install_position || '').trim();
    const ghi_chu = String(info.note || '').trim();
    const khung_3 = !!(fr.polygon && fr.polygon.type === 'door');
    const os = (fr.avaiablePoly || fr.availablePoly || []).map((x) => hop(x)).filter(Boolean);
    const g = fr.sashManager || {};
    const slides = g.slides || [], folds = g.folds || [], dbs = g.doubleSashes || [], sashes = g.sashes || [];

    let tren_cao = 0, tren_kieu = 'fix', tren_so = 0;
    if (os.length >= 2) {
      const o_duoi = os.filter((o) => Math.abs(o.ymax - b.ymax) < 80 && o.ymin > b.ymin + 120);
      const o_tren = os.filter((o) => Math.abs(o.ymin - b.ymin) < 80 && o.ymax < b.ymax - 180);
      if (o_duoi.length && o_tren.length) {
        const y_max_tren = Math.max.apply(null, o_tren.map((o) => o.ymax));
        const y_min_duoi = Math.min.apply(null, o_duoi.map((o) => o.ymin));
        if (y_min_duoi >= y_max_tren - 5) {
          tren_cao = Math.round(((y_max_tren + y_min_duoi) / 2) - b.ymin);
          tren_so = o_tren.length !== o_duoi.length ? o_tren.length : 0;
          const s_tren = sashes.filter((s) => { const sb = hop(s); return sb && ((sb.ymin + sb.ymax) / 2 - b.ymin) < tren_cao; });
          if (s_tren.some((s) => s.hardwareManager && s.hardwareManager.openDirection === 'up')) tren_kieu = 'hat';
        }
      }
    }

    let loai = khung_3 ? 'cua_di' : 'cua_so';
    let ma_mau = 'V1';
    let mo = 'mac_dinh';
    let chinh = { kieu: 'fix', so: 1, huong: 'doi_xung', canh: 2, xep_trai: 3, xep_phai: 0 };

    if (folds.length > 0) {
      const f0 = folds[0];
      loai = 'cua_di';
      const s0 = (f0.sashes || [])[0];
      const tw = (s0 && s0.hardwareManager && s0.hardwareManager.openToward) || f0.openToward || '';
      mo = tw === 'inward' ? 'trong' : (tw === 'outward' ? 'ngoai' : 'mac_dinh');
      if (f0.asPush) {
        chinh = { kieu: 'quay4', so: 1, huong: 'doi_xung', canh: 4, xep_trai: 2, xep_phai: 2 };
        ma_mau = 'D4Q';
      } else {
        const xt = Number(f0.leftCount) || 3, xp = Number(f0.rightCount) || 1;
        chinh = { kieu: 'xep', so: 1, huong: 'doi_xung', canh: xt + xp, xep_trai: xt, xep_phai: xp };
        ma_mau = (xt + xp >= 6) ? 'DX6' : 'DX4';
      }
    } else if (slides.length > 0) {
      const sl0 = slides[0];
      const sc = (sl0.sashes && sl0.sashes.length) || 2;
      const la_cua = !!sl0.isDoor || khung_3 || cao >= 1950 || /cua di/i.test(M.boDau ? M.boDau(ten_he) : ten_he);
      loai = la_cua ? 'cua_di' : 'cua_so';
      chinh = { kieu: 'lua', so: 1, huong: 'doi_xung', canh: sc, xep_trai: 3, xep_phai: 0 };
      ma_mau = la_cua ? (sc >= 4 ? 'D4L' : 'D2L') : (sc >= 4 ? 'S4L' : 'S2L');
    } else if (dbs.length > 0) {
      const d0 = dbs[0];
      const la_cua = !!d0.isDoor || khung_3 || cao >= 1950;
      loai = la_cua ? 'cua_di' : 'cua_so';
      const s0 = (d0.sashes || [])[0];
      const tw = (s0 && s0.hardwareManager && s0.hardwareManager.openToward) || d0.openToward || '';
      mo = tw === 'inward' ? 'trong' : (tw === 'outward' ? 'ngoai' : 'mac_dinh');
      chinh = { kieu: 'quay2', so: dbs.length, huong: 'doi_xung', canh: 2, xep_trai: 3, xep_phai: 0 };
      ma_mau = la_cua ? (tren_cao > 0 ? 'D2QT' : 'D2Q') : 'S4Q';
    } else if (sashes.length > 0) {
      const s_chinh = tren_cao > 0 ? sashes.filter((s) => { const sb = hop(s); return !sb || ((sb.ymin + sb.ymax) / 2 - b.ymin) >= tren_cao; }) : sashes;
      const ds_s = s_chinh.length ? s_chinh : sashes;
      const s0 = ds_s[0];
      const la_cua = !!(s0 && s0.isDoor) || khung_3 || cao >= 1950;
      loai = la_cua ? 'cua_di' : 'cua_so';
      const dir = (s0 && s0.hardwareManager && s0.hardwareManager.openDirection) || 'left';
      const tw = (s0 && s0.hardwareManager && s0.hardwareManager.openToward) || '';
      mo = tw === 'inward' ? 'trong' : (tw === 'outward' ? 'ngoai' : 'mac_dinh');
      if (dir === 'up') {
        chinh = { kieu: 'hat', so: Math.max(1, ds_s.length), huong: 'doi_xung', canh: 2, xep_trai: 3, xep_phai: 0 };
        ma_mau = ds_s.length >= 2 ? 'S2H' : 'S1H';
      } else {
        const so_c = Math.max(1, ds_s.length);
        const huong = so_c === 1 ? (dir === 'right' ? 'phai' : 'trai') : 'doi_xung';
        chinh = { kieu: 'quay', so: so_c, huong: huong, canh: 2, xep_trai: 3, xep_phai: 0 };
        ma_mau = la_cua ? (tren_cao > 0 ? 'D1QT' : 'D1Q') : (so_c >= 2 ? 'S2Q' : 'S1Q');
      }
    } else {
      loai = 'vach';
      const so_v = Math.max(1, tren_cao > 0 ? os.length - 1 : os.length);
      chinh = { kieu: 'fix', so: so_v, huong: 'doi_xung', canh: 2, xep_trai: 3, xep_phai: 0 };
      ma_mau = so_v >= 2 ? 'V2' : 'V1';
    }

    const cau_hinh = M.chuanHoa({
      ma_mau: ma_mau,
      loai: loai,
      rong: rong,
      cao: cao,
      kieu_so: 'phu_bi',
      khung: khung_3 ? '3_canh' : (loai === 'cua_di' ? '4_canh' : 'tu_dong'),
      mo: mo,
      chinh: chinh,
      tren: { cao: tren_cao, kieu: tren_kieu, so: tren_so },
      he_nhom: he_id,
      kinh: kinh,
      ky_hieu: ky_hieu,
      so_luong: so_luong,
      vi_tri: vi_tri,
      ghi_chu: ghi_chu,
    }, cd);

    return {
      ma_don: q.contract_id ? String(q.contract_id) : '',
      ma_bo: q.order_id ? String(q.order_id) : '',
      ky_hieu: ky_hieu,
      so_luong: so_luong,
      vi_tri: vi_tri,
      ghi_chu: ghi_chu,
      he_nhom: he_id,
      ten_he: ten_he,
      kinh: kinh,
      rong: rong,
      cao: cao,
      cau_hinh: cau_hinh,
      anh: this.chupHinh() || '',
    };
  };
  /** Bản vẽ đang mở có phần chưa lưu không */
  D.chuaLuu = function () {
    const cc = this.cc();
    const sm = cc && cc.shapeManager;
    return !!(sm && !sm.isEmpty && sm.isDirty);
  };
  /**
   * Địa chỉ trang In của WindoorCraft cho một đơn (báo giá, bản vẽ sản xuất, danh sách kính, phụ kiện…),
   * dựng đúng như nút "In" ở trang đơn hàng của họ (xem 08/10/2026). Trả '' nếu chưa đủ thông tin.
   */
  D.diaChiIn = function (ma_don) {
    const doc = this.win.document;
    const app = doc && doc.querySelector && doc.querySelector('#app');
    const vm = app && app.__vue__;
    const nd = vm && vm.$store && vm.$store.state && vm.$store.state.userinfo;
    const bo = this.dsBoCuaDon(ma_don);
    if (!ma_don || !nd || !nd.id || !nd.company_id || !bo.length) return '';
    const e = encodeURIComponent;
    const goc = (this.win.location && this.win.location.origin) || '';
    return goc + '/printer?contract_id=' + e(ma_don) + '&order_id=' + bo.map((b) => e(b.id)).join(',') + '&company_id=' + e(nd.company_id) + '&lang=' + e((vm.$i18n && vm.$i18n.locale) || 'vi-VN') + '&son_account_type=' + e(nd.son_account_type === undefined || nd.son_account_type === null ? '' : nd.son_account_type) + '&user_id=' + e(nd.id);
  };
  /** Mở trang In ở thẻ mới. Trả false nếu chưa dựng được địa chỉ — khi đó mở trang đơn hàng rồi bấm In ở đó. */
  D.moIn = function (ma_don) {
    const dc = this.diaChiIn(ma_don);
    if (!dc || typeof this.win.open !== 'function') return false;
    this.win.open(dc, '_blank');
    return true;
  };
  /** Mở trang Tối ưu cắt nhôm của WindoorCraft cho một đơn (như nút "Tối ưu" ở trang đơn hàng) */
  D.moToiUu = function (ma_don) {
    const d = this.trangVe();
    const app = this.win.document && this.win.document.querySelector('#app');
    const r = (d && d.$router) || (app && app.__vue__ && app.__vue__.$router);
    if (!r || !ma_don) return false;
    const q = { contract_ids: String(ma_don) };
    const bo = this.dsBoCuaDon(ma_don);
    if (bo.length) q.count = bo.reduce((a, b) => a + b.so_luong, 0);
    try { const p = r.push({ name: 'orders.cutOptimizer', query: q }); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch (e) { return false; }
    return true;
  };
  /** Mở trang Thiết kế (khi đang ở trang khác của WindoorCraft) */
  D.moThietKe = function () {
    this._draw = null; this._lop = null;
    const goc = this.win.document && this.win.document.querySelector('#app');
    const r = goc && goc.__vue__ && goc.__vue__.$router;
    if (!r) {
      if (this.win.location) { this.win.location.href = '/draw?drawType=2'; return true; }
      return false;
    }
    try { const p = r.push({ path: '/draw', query: { drawType: '2' } }); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch (e) { return false; }
    return true;
  };
  /** Đã đăng nhập WindoorCraft chưa (có ứng dụng Vue hoặc đang ở trang trong của WindoorCraft, không ở trang đăng nhập) */
  D.daDangNhap = function () {
    const goc = this.win.document && this.win.document.querySelector('#app');
    const vm = goc && goc.__vue__;
    const ten = (vm && vm.$route && vm.$route.name) || '';
    if (ten) return ['login', 'register', 'messagelogin', 'messagelogin-code', 'forgot-password', 'loading', 'device-login'].indexOf(ten) < 0;
    const p = (this.win.location && this.win.location.pathname) || '';
    return !/^\/(login|register|messagelogin|forgot-password|device-login)\b/i.test(p);
  };

  M.Driver = Driver;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ===== src/mnwd-ui.js =====
/* Một Nhà · Vẽ cửa — BẢNG ĐIỀU KHIỂN (chạy trong trang WindoorCraft)
 * Một bảng nổi, 3 thẻ: Vẽ nhanh · Danh sách · Cài đặt. Viết bằng DOM thuần trong Shadow DOM để CSS hai bên không lẫn nhau.
 */
(function (G) {
  'use strict';
  const M = G.MNWD = G.MNWD || {};
  const KHO = { cd: 'mnwd.caidat', ds: 'mnwd.danhsach', f: 'mnwd.form', vt: 'mnwd.vitri', tu_don: 'mnwd.tudon' };

  const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.goc{font:13px/1.4 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;color:#1c2733;pointer-events:none;position:fixed;inset:0;z-index:99999}
.mo,.bang{pointer-events:auto}
.mo{position:fixed;left:150px;top:7px;height:28px;padding:0 12px 0 9px;border:0;border-radius:14px;background:#17365d;color:#fff;font:600 12.5px/28px "Segoe UI",system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 6px rgba(16,36,64,.3);display:flex;align-items:center;gap:6px;white-space:nowrap}
.mo:hover{background:#1f4a7c}
.mo svg{display:block}
.bang{position:fixed;left:212px;top:52px;width:436px;max-height:calc(100vh - 64px);background:#fff;border:1px solid #c5cedb;border-radius:10px;box-shadow:0 10px 34px rgba(16,36,64,.28);display:flex;flex-direction:column;overflow:hidden}
.bang.an{display:none}
.bang.haicot{width:880px}
.bang.haicot .hai{display:grid;grid-template-columns:412px minmax(0,1fr);gap:18px;align-items:start}
.bang.haicot .cot-phai{position:sticky;top:0}
.bang.haicot .cot-phai .xem{margin-top:0}
.bang.haicot section[data-s=cd]{max-width:640px}
.dau{background:#17365d;color:#fff;padding:7px 8px 7px 12px;display:flex;align-items:center;gap:8px;cursor:move;user-select:none}
.dau b{font-size:13px;font-weight:600;letter-spacing:.1px}
.dau .pb{font-size:11px;opacity:.7}
.dau .gian{flex:1}
.dau button{width:26px;height:24px;border:0;border-radius:5px;background:transparent;color:#fff;font-size:15px;line-height:1;cursor:pointer}
.dau button:hover{background:rgba(255,255,255,.18)}
.the{display:flex;border-bottom:1px solid #dde3ec;background:#f5f7fa}
.the button{flex:1;height:32px;border:0;background:transparent;font:inherit;color:#4a5a70;cursor:pointer;border-bottom:2px solid transparent}
.the button.chon{color:#17365d;font-weight:600;border-bottom-color:#17365d;background:#fff}
.than{overflow:auto;padding:10px 12px 12px;flex:1;min-height:120px}
.than.gon{display:none}
.chan{border-top:1px solid #dde3ec;background:#f5f7fa;padding:5px 12px;font-size:11.5px;color:#56657a;display:flex;gap:8px;align-items:center;min-height:26px}
.chan .cham{width:8px;height:8px;border-radius:50%;background:#9aa7b8;flex:none}
.chan .cham.tot{background:#2e9e5b}.chan .cham.xau{background:#d0832a}
.chan .chu{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
section{display:none}section.hien{display:block}
h4{margin:12px 0 6px;font-size:11px;font-weight:700;color:#5b6a80;text-transform:uppercase;letter-spacing:.5px}
h4:first-child{margin-top:0}
label{font-size:12px;color:#4a5a70;white-space:nowrap}
input[type=text],select,textarea{height:28px;border:1px solid #b8c2cf;border-radius:5px;padding:0 7px;font:inherit;color:#1c2733;background:#fff;min-width:0;width:100%}
textarea{height:auto;padding:6px 7px;resize:vertical;font-family:Consolas,"Courier New",monospace;font-size:12px}
input[type=text]:focus,select:focus,textarea:focus{outline:2px solid rgba(23,54,93,.25);border-color:#17365d}
input.so{text-align:right}
input.sai{border-color:#c0392b;background:#fdf1ef}
.hang{display:flex;gap:6px;align-items:center;margin-bottom:6px}
.hang>label{flex:none;width:74px}
.hang .o{flex:1;min-width:0}
.hang .hep{flex:none;width:64px}
.hang .vua{flex:none;width:84px}
.hang .nhan{flex:none;font-size:12px;color:#5b6a80}
.khoa{display:inline-flex;border:1px solid #b8c2cf;border-radius:5px;overflow:hidden;height:28px}
.khoa button{border:0;background:#fff;font:inherit;padding:0 9px;color:#4a5a70;cursor:pointer;border-right:1px solid #d4dbe5;white-space:nowrap}
.khoa button:last-child{border-right:0}
.khoa button.chon{background:#17365d;color:#fff}
.nut{height:30px;padding:0 12px;border:1px solid #b8c2cf;border-radius:6px;background:#fff;font:inherit;color:#1c2733;cursor:pointer;white-space:nowrap}
.nut:hover{background:#f0f3f7}
.nut.chinh{background:#17365d;border-color:#17365d;color:#fff;font-weight:600}
.nut.chinh:hover{background:#1f4a7c}
.nut.nho{height:24px;padding:0 8px;font-size:12px}
.nut.nguy{color:#b03a2e;border-color:#e0b4ae}
.nut[disabled]{opacity:.5;cursor:default}
.nhom{display:flex;gap:5px;margin-bottom:7px;flex-wrap:wrap}
.nhom button{height:24px;padding:0 10px;border:1px solid #c5cedb;border-radius:12px;background:#fff;font:inherit;font-size:12px;color:#4a5a70;cursor:pointer}
.nhom button.chon{background:#e6edf6;border-color:#17365d;color:#17365d;font-weight:600}
.luoi{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;max-height:172px;overflow:auto;padding:1px;margin-bottom:8px}
.mau{border:1px solid #d4dbe5;border-radius:6px;background:#fff;padding:4px 2px 3px;cursor:pointer;text-align:center;font:inherit;color:#1c2733;min-width:0}
.mau:hover{border-color:#8fa3bd;background:#f7f9fc}
.mau.chon{border-color:#17365d;box-shadow:0 0 0 1px #17365d inset;background:#eef3f9}
.mau .h{height:46px;display:flex;align-items:center;justify-content:center}
.mau .t{font-size:10.5px;line-height:1.2;color:#4a5a70;height:25px;overflow:hidden;margin-top:2px}
.mau .t b{color:#17365d}
.xem{border:1px solid #dde3ec;border-radius:8px;background:#fbfcfe;padding:8px 8px 6px;margin:4px 0 6px;text-align:center}
.xem-stage{position:relative;display:inline-block;max-width:100%}
.xem-svg svg{display:block;margin:0 auto;max-width:100%;height:auto}
.o-kt-khung{position:absolute;z-index:3;width:62px!important;height:22px!important;padding:0 4px!important;border:1.5px solid #17365d!important;border-radius:4px!important;background:#fffef2!important;color:#0a2540!important;font:700 11.5px/20px "Segoe UI",sans-serif!important;text-align:center!important;box-shadow:0 1px 4px rgba(10,37,64,.18)}
.o-kt-khung:focus{background:#fff!important;border-color:#0052cc!important;outline:2px solid rgba(0,82,204,.28)!important;transform:scale(1.04)}
.o-kt-khung.kt-ngang{top:1px;left:50%;transform:translateX(-50%)}
.o-kt-khung.kt-ngang:focus{transform:translateX(-50%) scale(1.04)}
.o-kt-khung.kt-dung{left:2px;top:50%;transform:translateY(-50%);width:54px!important}
.o-kt-khung.kt-dung:focus{transform:translateY(-50%) scale(1.04)}
.o-kt-khung.kt-tren{right:2px;top:18%;width:52px!important;border-color:#2b6cb0!important;font-size:11px!important}
.thanh-pk-xem{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;margin:6px 0 3px;padding:5px 6px;background:#eef4fb;border:1px solid #c8dcf6;border-radius:6px}
.thanh-pk-xem select{height:24px!important;width:auto!important;font-size:11.5px!important;padding:0 5px!important;border-color:#b6c8e0!important;font-weight:600;color:#0a2540;background:#fff}
.xem .mt{font-size:11.5px;color:#33435a;margin-top:3px}
.xem .mt b{color:#17365d}
.tb{border-radius:6px;padding:6px 9px;margin:6px 0;font-size:12px;line-height:1.45}
.tb.cb{background:#fff6e5;border:1px solid #efd193;color:#6f4a00}
.tb.loi{background:#fdecea;border:1px solid #eeb4ad;color:#8a2219}
.tb.tot{background:#e9f6ee;border:1px solid #a9d8b9;color:#1d5c37}
.tb.hoi{background:#eef3f9;border:1px solid #b9c9de;color:#17365d}
.tb ul{margin:0;padding-left:16px}
.tb .nuts{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.viec{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
.viec .nut.chinh{flex:1}
details{border:1px solid #dde3ec;border-radius:7px;margin:6px 0;background:#fbfcfe}
summary{cursor:pointer;padding:6px 9px;font-size:12px;color:#33435a;font-weight:600;user-select:none}
details .trong{padding:2px 9px 6px}
.nho2{font-size:11.5px;color:#6a788c;line-height:1.4}
table{border-collapse:collapse;width:100%;font-size:12px}
th{font-weight:600;color:#5b6a80;text-align:left;padding:4px 5px;border-bottom:1px solid #d4dbe5;white-space:nowrap;font-size:11px;text-transform:uppercase;letter-spacing:.3px}
td{padding:4px 5px;border-bottom:1px solid #ebeff4;vertical-align:middle}
td.s,th.s{text-align:right;white-space:nowrap}
tr.dang td{background:#eef3f9}
.tt{display:inline-block;padding:1px 7px;border-radius:9px;font-size:11px;white-space:nowrap}
.tt.cho{background:#eef1f5;color:#56657a}.tt.da_ve{background:#e6edf6;color:#17365d}.tt.da_luu{background:#e3f4ea;color:#1d5c37}.tt.loi{background:#fdecea;color:#8a2219}
.lien{border:0;background:none;color:#17365d;font:inherit;font-size:12px;cursor:pointer;padding:0 3px;text-decoration:underline}
.lien.xoa{color:#b03a2e}
.chua-co{color:#7b8799;text-align:center;padding:18px 8px;font-size:12.5px;line-height:1.5}
.tien{height:6px;border-radius:3px;background:#e2e8f0;overflow:hidden;margin:6px 0}
.tien i{display:block;height:100%;background:#17365d;width:0}
.cd-luoi{display:grid;grid-template-columns:1fr 70px 70px;gap:5px 6px;align-items:center}
.cd-luoi.b4{grid-template-columns:1fr 58px 58px 58px 58px}
.cd-luoi .tieu{font-size:11px;color:#6a788c;text-align:right}
.cd-luoi .tieu:first-child{text-align:left}
.tudo{border:1px solid #f0c9a4;background:#fffaf4;border-radius:7px;padding:7px 9px;margin:4px 0 8px}
.tudo .nuts{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
.tudo b.cam{color:#b8570f}
.xem svg rect[data-o]:hover{fill-opacity:.08}
.gia{margin-top:6px;padding-top:6px;border-top:1px dashed #a9d8b9;width:100%}
.ct-gia{margin:5px 0 0;background:#fff}.ct-gia table{font-size:11.5px}.ct-gia td{padding:2px 5px}
.tong-gia{margin:8px 0 0;padding:7px 9px;border-radius:6px;background:#eef3f9;border:1px solid #b9c9de;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.tong-gia.sx{background:#f3f7f1;border-color:#c5d8bd}
.dau button.khoa.dang{background:#f6e3b4;border-radius:4px}
.tong-gia b.lon{font-size:15px;color:#17365d}
.mau-ds{display:flex;align-items:center;gap:8px;min-width:140px}
.hinh-ds{flex:none;width:64px;height:52px;border:1px solid #d4dbe5;border-radius:5px;background:#fbfcfe;display:flex;align-items:center;justify-content:center;padding:2px;overflow:hidden}
.hinh-ds svg{max-width:100%;max-height:100%;display:block}
.lo-nhanh{margin-top:8px;padding:7px 9px;border-radius:6px;background:#f4f7fb;border:1px solid #c9d6e8;font-size:12px}
.lo-ds-mini{display:flex;gap:5px;overflow-x:auto;padding:4px 0;margin:4px 0}
.lo-item-mini{flex:none;display:flex;align-items:center;gap:5px;padding:3px 6px;border:1px solid #d4dbe5;border-radius:5px;background:#fff;font-size:11px}
.lo-item-mini .h-mini{width:28px;height:24px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.lo-item-mini .h-mini svg{max-width:100%;max-height:100%;display:block}
.pk-xem{margin-top:5px;padding:5px 7px;border-radius:6px;background:#f0f6ff;border:1px solid #c8dcf6;font-size:11.5px;color:#1e3a5f;text-align:left;line-height:1.45}
.pk-ds{color:#0f4c81;font-size:11px;margin-top:2px;font-weight:500}
.bang-pk-he{margin:8px 0 0;background:#fbfcfe;border:1px solid #c5d4e8;border-radius:7px}
.bang-pk-he summary{background:#eef4fb;border-radius:6px 6px 0 0;color:#0a2540;padding:6px 10px;font-size:12px}
.luoi-pk,.luoi-he{display:grid;gap:3px 6px;align-items:center;font-size:11.5px;padding:4px 0}
.luoi-pk{grid-template-columns:64px 1.6fr 44px 48px 1fr 78px 86px}
.luoi-pk.an-von{grid-template-columns:64px 1.8fr 44px 48px 1.2fr 86px}
.luoi-he{grid-template-columns:1.6fr 44px 52px 68px 72px 82px 82px 86px}
.luoi-pk .tieu,.luoi-he .tieu{font-size:10.5px;font-weight:700;color:#5b6a80;text-transform:uppercase;border-bottom:1px solid #d4dbe5;padding-bottom:3px}
.luoi-pk .s,.luoi-he .s{text-align:right;white-space:nowrap}
.luoi-pk .c,.luoi-he .c{text-align:center;white-space:nowrap}
.cd-bang-gia{max-height:230px;overflow:auto;border:1px solid #dde3ec;border-radius:6px;padding:5px 7px;background:#fff;margin-bottom:6px}
.cd-luoi-he{display:grid;grid-template-columns:1.5fr 76px 62px 82px;gap:4px 6px;align-items:center;font-size:11.5px}
.cd-luoi-pk{display:grid;grid-template-columns:1.6fr 42px 78px 78px;gap:4px 6px;align-items:center;font-size:11.5px}
.cd-luoi-he .tieu,.cd-luoi-pk .tieu{font-size:10.5px;font-weight:700;color:#5b6a80;text-align:right;border-bottom:1px solid #e2e8f0;padding-bottom:3px}
.cd-luoi-he .tieu:first-child,.cd-luoi-pk .tieu:first-child{text-align:left}
.thanh-don-wc{margin:0 0 8px;padding:7px 10px;border-radius:7px;border:1px solid #cbd5e1;background:#f8fafc;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;line-height:1.45}
.thanh-don-wc.chua-luu{background:#fff8eb;border-color:#f5b041;color:#6e4700}
.thanh-don-wc.da-luu{background:#e9f7ef;border-color:#7dcea0;color:#145a32}
.thanh-don-wc .nuts-don{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.nut.luu-ngay{background:#15803d;border-color:#15803d;color:#fff;font-weight:600}
.nut.luu-ngay:hover{background:#166534}
.thanh-khach-ds{margin:0 0 7px;padding:6px 8px;border-radius:7px;background:#f0f6ff;border:1px solid #c8dcf6;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px}
.thanh-khach-ds .o-khach-wrap{display:flex;align-items:center;gap:4px;flex:1;min-width:140px}
.thanh-khach-ds .o-khach-wrap b{color:#0a2540;font-size:11.5px;white-space:nowrap}
.thanh-khach-ds input[type=text]{height:24px!important;font-size:12px!important;padding:0 6px!important;border-color:#b6c8e0!important;background:#fff}
.hop-tu-don{margin:0 0 8px;padding:8px 10px;border-radius:7px;background:#f8fafc;border:1px solid #94a3b8;font-size:12px}
.dong-tu-don{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;margin-top:5px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;flex-wrap:wrap}
.dong-tu-don:hover{border-color:#0052cc;background:#f8fbff}
.sua-nhanh-o{cursor:pointer;border-bottom:1px dashed transparent;transition:background .12s}
.sua-nhanh-o:hover{background:#eef4fb;border-bottom-color:#0052cc;color:#0052cc}
.o-sua-nhanh{height:22px!important;width:82px!important;padding:0 4px!important;font:700 11.5px/20px "Segoe UI",sans-serif!important;text-align:right!important;border:1.5px solid #0052cc!important;border-radius:4px!important;background:#fffef2!important}
.lo-ban-xem{margin-top:4px;padding:4px 7px;border-radius:6px;background:#fffaf5;border:1px solid #fed7aa;font-size:11px;color:#431407;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;text-align:left}
.lo-ban-xem.tot{background:#fef2f2;border-color:#fecaca;color:#7f1d1d}
.lb-tag{display:inline-block;padding:0 5px;border-radius:4px;font-weight:700;font-size:10.5px}
.lb-tag.do{background:#fee2e2;color:#dc2626;border:1px solid #fca5a5}
.lb-tag.den{background:#e2e8f0;color:#334155;border:1px solid #cbd5e1}
.nut-loban{height:21px;padding:0 7px;border-radius:4px;border:1px solid #dc2626;background:#dc2626;color:#fff;font:700 10.5px "Segoe UI",sans-serif;cursor:pointer;white-space:nowrap}
.nut-loban:hover{background:#b91c1c}
.hop-sosanh{margin:6px 0 8px;padding:8px 10px;border-radius:7px;background:#f8fafc;border:1.5px solid #0a2540;font-size:12px}
.luoi-3goi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0}
.the-goi{background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:7px 8px;display:flex;flex-direction:column;gap:4px}
.the-goi.chuan{border:1.5px solid #0052cc;background:#f0f7ff}
.dau{background:linear-gradient(135deg,#0a2540 0%,#17365d 100%);box-shadow:0 2px 8px rgba(10,37,64,.22)}
.mo{background:linear-gradient(135deg,#0a2540 0%,#0052cc 100%);box-shadow:0 3px 10px rgba(0,82,204,.35);transition:transform .15s,box-shadow .15s}
.mo:hover{transform:translateY(-1px);box-shadow:0 5px 14px rgba(0,82,204,.45)}
.mau{transition:transform .12s,box-shadow .12s,border-color .12s}
.mau:hover{transform:translateY(-1px);box-shadow:0 3px 8px rgba(15,23,42,.08)}
.thanh-mau-xem{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;margin:6px 0 3px;padding:4px 7px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px}
.ds-cham-mau{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.cham-mau-xem{width:19px;height:19px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #94a3b8;cursor:pointer;padding:0;transition:transform .12s,box-shadow .12s}
.cham-mau-xem:hover{transform:scale(1.14)}
.cham-mau-xem.chon{box-shadow:0 0 0 2px #0052cc;transform:scale(1.16)}
.nut-3d-xem{height:22px;padding:0 8px;border-radius:11px;border:1px solid #0284c7;background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;font:700 10.5px "Segoe UI",sans-serif;cursor:pointer;white-space:nowrap}
.nut-3d-xem:hover{background:#0369a1}
.thanh-loc-ds{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:0 0 6px;padding:4px 6px;background:#f8fafc;border:1px solid #dbe4f0;border-radius:6px;font-size:11.5px}
.nut-loc-ds{height:22px;padding:0 8px;border-radius:11px;border:1px solid #cbd5e1;background:#fff;color:#475569;font:600 11px "Segoe UI",sans-serif;cursor:pointer}
.nut-loc-ds.chon{background:#0a2540;border-color:#0a2540;color:#fff}
.nhom-sx-luoi{display:flex;flex-direction:column;gap:5px;width:100%}
.nhom-sx-hang{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:4px 6px;background:rgba(255,255,255,.72);border:1px solid #d4e2ce;border-radius:6px}
.nhom-sx-hang .nhan-nhom,.nhom-sx-hang .nhan-sx{font-size:11px;font-weight:700;color:#0a2540;min-width:118px}
.dai-mau-lo{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:5px;max-height:146px;overflow-y:auto;padding:5px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;margin:4px 0}
.the-mau-lo{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 3px;border:1.5px solid #dbe4f0;border-radius:6px;background:#f8fafc;cursor:pointer;text-align:center;font-size:10.5px;line-height:1.15;color:#1e293b;transition:all .12s}
.the-mau-lo:hover{border-color:#60a5fa;background:#eff6ff;transform:translateY(-1px)}
.the-mau-lo.chon{border-color:#0052cc;background:#e0f2fe;box-shadow:0 0 0 1px #0052cc;font-weight:700;color:#0a2540}
.the-mau-lo .hinh-m{width:56px;height:44px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:4px;border:1px solid #e2e8f0;overflow:hidden}
.the-mau-lo .hinh-m svg{max-width:54px;max-height:42px;width:auto;height:auto;display:block}
.thanh-nhap-1bo{display:flex;align-items:center;gap:8px;padding:7px 9px;background:#fff;border:1.5px solid #60a5fa;border-radius:7px;margin:5px 0;flex-wrap:wrap;box-shadow:0 2px 6px rgba(0,82,204,.07)}
.hinh-xem-1bo{width:78px;height:68px;display:flex;align-items:center;justify-content:center;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;flex:none;overflow:hidden;padding:2px}
.hinh-xem-1bo svg{max-width:74px;max-height:64px;width:auto;height:auto;display:block}
.cum-o-1bo{display:flex;flex-direction:column;gap:5px;flex:1;min-width:220px}
.hang-o-1bo{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.o-nho-1bo{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:#334155}
.o-nho-1bo input{height:25px!important;padding:0 5px!important;border:1.5px solid #94a3b8!important;border-radius:5px!important;font:700 12px "Segoe UI",sans-serif!important;background:#fffef5!important}
.o-nho-1bo input:focus{border-color:#0052cc!important;outline:none;background:#fff!important}
.chip-vt{height:20px;padding:0 6px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;color:#334155;font:600 10.5px "Segoe UI",sans-serif;cursor:pointer}
.chip-vt:hover{background:#e0f2fe;border-color:#38bdf8;color:#0369a1}
.luoi-the-lo{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:6px;margin:5px 0;max-height:228px;overflow-y:auto;padding:2px}
.the-cua-lo{display:flex;flex-direction:column;gap:3px;padding:6px;background:#fff;border:1px solid #93c5fd;border-radius:6px;position:relative;font-size:11px;box-shadow:0 1px 4px rgba(15,23,42,.05)}
.the-cua-lo .hinh-lo{height:60px;display:flex;align-items:center;justify-content:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:4px;overflow:hidden;padding:2px}
.the-cua-lo .hinh-lo svg{max-width:100%;max-height:56px;width:auto;height:auto;display:block}
.the-cua-lo .hang-kt-lo,.the-cua-combo .hang-kt-lo{display:flex;align-items:center;gap:2px;justify-content:space-between}
.the-cua-lo .hang-kt-lo input,.the-cua-combo .hang-kt-lo input{height:21px!important;padding:0 3px!important;font:700 11px "Segoe UI",sans-serif!important;text-align:center!important;border:1px solid #94a3b8!important;border-radius:3px!important;background:#fffef5!important}
.luoi-the-combo{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:6px;margin:5px 0}
.the-cua-combo{display:flex;flex-direction:column;gap:3px;padding:6px;background:#f8fafc;border:1px solid #86efac;border-radius:6px;font-size:11px;transition:opacity .12s}
.the-cua-combo.bo-chon{opacity:.42;background:#f1f5f9;border-color:#cbd5e1}
.the-cua-combo .hinh-cb{height:64px;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid #dcfce7;border-radius:4px;overflow:hidden;padding:2px}
.the-cua-combo .hinh-cb svg{max-width:100%;max-height:60px;width:auto;height:auto;display:block}
`;

  const h = (the, tt, con) => {
    const e = document.createElement(the);
    if (tt) for (const k in tt) {
      if (k === 'class') e.className = tt[k];
      else if (k === 'html') e.innerHTML = tt[k];
      else if (k === 'text') e.textContent = tt[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), tt[k]);
      else if (tt[k] !== undefined && tt[k] !== null && tt[k] !== false) e.setAttribute(k, tt[k] === true ? '' : tt[k]);
    }
    (con || []).forEach((c) => { if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  };
  const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const doc = (k, md) => { try { const v = G.localStorage.getItem(k); return v ? JSON.parse(v) : md; } catch (e) { return md; } };
  const ghi = (k, v) => { try { G.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* đầy bộ nhớ / chế độ ẩn danh */ } };
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  /** D1 → D2, S09 → S10, "Cửa A" → "Cửa A" */
  M.kyHieuKe = function (s) {
    const m = String(s || '').match(/^(.*?)(\d+)(\D*)$/);
    if (!m) return String(s || '');
    const n = String(Number(m[2]) + 1);
    return m[1] + (m[2].length > n.length ? '0'.repeat(m[2].length - n.length) + n : n) + m[3];
  };
  /**
   * Gợi ý hệ nhôm cho một mẫu theo tên hệ trong tài khoản; không chắc thì null. Chỉ là gợi ý — người dùng phải xác nhận.
   * Ưu tiên hệ cùng nhóm với hệ đứng đầu danh mục (nhóm xưởng dùng nhiều nhất) để cả đơn hàng cùng một dòng nhôm.
   */
  M.goiYHeNhom = function (mau, ds) {
    ds = ds || [];
    const c = (mau.cau_hinh && mau.cau_hinh.chinh) || {};
    const k = c.kieu || 'fix';
    const ten = (p) => M.boDau(p.ten);
    const nhom_chinh = ds.length ? ds[0].nhom : '';
    const loc = (d, re, khong) => d.filter((p) => re.test(ten(p)) && !(khong && khong.test(ten(p))))[0] || null;
    const tim = (re, khong) => loc(ds.filter((p) => p.nhom === nhom_chinh), re, khong) || loc(ds, re, khong);
    let p = null;
    if (k === 'xep') p = tim(/xep truot/);
    else if (k === 'lua') p = mau.nhom === 'cua_di' ? tim(/cua lua/, /cua so/) : tim(/cua so lua/);
    else if (mau.nhom === 'cua_di') p = tim(/cua di mo quay/, /cua so/);
    else if (k === 'fix' || mau.nhom === 'vach') p = tim(/vach kinh/);
    else { // cửa sổ mở quay / mở hất: hệ cửa sổ riêng → hệ vách kính có cánh mở → hệ có chữ "cửa sổ mở"
      const cs = /cua so mo|cua so.*(quay|hat)/;
      p = loc(ds.filter((x) => x.nhom === nhom_chinh), cs, /cua di/) || loc(ds.filter((x) => x.nhom === nhom_chinh), /vach kinh.*canh mo/) || loc(ds, cs, /cua di/) || loc(ds, /vach kinh.*canh mo/) || loc(ds, cs);
    }
    return p ? p.id : null;
  };

  function UI(dr) {
    this.dr = dr;
    this.cd = M.gopCaiDat(doc(KHO.cd, null));
    this.ds = doc(KHO.ds, []) || [];
    this.tu_don = doc(KHO.tu_don, []) || [];
    this.f = M.chuanHoa(doc(KHO.f, null) || M.apMau({}, M.timMau('D2QT')), this.cd);
    this.the = 've';
    this.nhom = this.f.loai || 'cua_di';
    this.mo = false; this.gon = false;
    this.ban = null;            // việc đang chạy
    this.kq = null;             // kết quả lần vẽ gần nhất {loai,html}
    this.hoi = null;            // câu hỏi xác nhận đang chờ
    this.dang_mo = null;        // id dòng danh sách đang nằm trên bản vẽ
    this.ban_ve_cua_toi = '';   // dấu bản vẽ do bảng này vừa vẽ
    this.anh = {};               // ảnh WindoorCraft của từng dòng (chỉ giữ trong phiên, không ghi vào trình duyệt)
    this.lo = null;             // tiến độ vẽ & lưu hàng loạt
    this.sua = null;            // id dòng đang sửa trong form
    this.e = {};
    this._id = 0;
  }
  const U = UI.prototype;

  // ------------------------------------------------------------------ dựng khung
  U.gan = function () {
    if (this.host && this.host.isConnected) return;
    const host = this.host = document.createElement('div');
    host.id = 'mnwd-host';
    const sh = this.sh = host.attachShadow({ mode: 'open' });
    sh.appendChild(h('style', { text: CSS }));
    const goc = this.goc = h('div', { class: 'goc' });
    sh.appendChild(goc);
    const self = this;
    this.e.nut_mo = h('button', { class: 'mo', title: 'Mở bảng Vẽ cửa', onclick: () => self.batTat(true), html: '<svg width="16" height="16" viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="13" height="13" fill="none" stroke="#fff" stroke-width="1.6"/><line x1="8" y1="1.5" x2="8" y2="14.5" stroke="#fff" stroke-width="1.3"/><line x1="1.5" y1="5.5" x2="14.5" y2="5.5" stroke="#fff" stroke-width="1.3"/></svg><span>Một Nhà · Vẽ cửa</span>' });
    goc.appendChild(this.e.nut_mo);
    const bang = this.e.bang = h('div', { class: 'bang an' });
    this.e.dau = h('div', { class: 'dau' }, [
      h('b', { text: 'Một Nhà · Vẽ cửa' }), h('span', { class: 'pb', text: 'v' + M.PHIEN_BAN }), h('span', { class: 'gian' }),
      (this.e.nut_khoa = h('button', { class: 'khoa', title: '', text: '🔓', onclick: () => self.bamKhoa() })),
      h('button', { title: 'Đổi bảng 1 cột / 2 cột', text: '◫', onclick: () => { self.datRong(!self.rong_bang, true); } }),
      h('button', { title: 'Thu gọn / mở rộng', text: '–', onclick: () => { self.gon = !self.gon; self.e.than.classList.toggle('gon', self.gon); self.e.the.style.display = self.gon ? 'none' : ''; } }),
      h('button', { title: 'Đóng bảng', text: '×', onclick: () => self.batTat(false) }),
    ]);
    this.e.the = h('div', { class: 'the' });
    [['ve', 'Vẽ nhanh'], ['ds', 'Danh sách'], ['cd', 'Cài đặt']].forEach((t) => {
      self.e.the.appendChild(h('button', { 'data-the': t[0], text: t[1], onclick: () => self.doiThe(t[0]) }));
    });
    this.e.than = h('div', { class: 'than' });
    this.e.s = { ve: h('section', { 'data-s': 've' }), ds: h('section', { 'data-s': 'ds' }), cd: h('section', { 'data-s': 'cd' }) };
    this.e.than.appendChild(this.e.s.ve); this.e.than.appendChild(this.e.s.ds); this.e.than.appendChild(this.e.s.cd);
    this.e.mo_tk = h('button', { class: 'nut nho', style: 'display:none', text: 'Mở Thiết kế', onclick: () => self.dr.moThietKe() });
    this.e.chan = h('div', { class: 'chan' }, [h('span', { class: 'cham' }), h('span', { class: 'chu' }), this.e.mo_tk]);
    bang.appendChild(this.e.dau); bang.appendChild(this.e.the); bang.appendChild(this.e.than); bang.appendChild(this.e.chan);
    goc.appendChild(bang);
    document.body.appendChild(host);
    this._keo();
    // Phím gõ trong bảng không được lọt xuống phím tắt của WindoorCraft (F, V, S, D… đổi công cụ vẽ)
    this._chan_phim = function (ev) { const p = ev.composedPath ? ev.composedPath() : []; if (p.indexOf(host) >= 0) ev.stopPropagation(); };
    ['keydown', 'keyup', 'keypress'].forEach((k) => G.addEventListener(k, self._chan_phim, true));
    // đổi cỡ cửa sổ → WindoorCraft tự canh bản vẽ về giữa màn hình (dưới bảng này) → đợi nó xong rồi đưa ra chỗ trống lại
    this._khi_doi_co = function () { G.clearTimeout(self._hen_co); self._hen_co = G.setTimeout(() => { if (self.host && !self.ban && !self.lo) self.duaRaChoTrong(); }, 300); };
    G.addEventListener('resize', this._khi_doi_co);
    const vt = doc(KHO.vt, null);
    this.datRong(vt && typeof vt.rong === 'boolean' ? vt.rong : (G.innerWidth || 0) >= 1560, false);
    if (vt && typeof vt.x === 'number') this._datViTri(vt.x, vt.y);
    this.dungVe(); this.dungDs(); this.dungCd(); this.veKhoa();
    this.doiThe(this.the);
    this._nhip = G.setInterval(() => self.nhip(), 1200);
    this.nhip();
    try {
      const tv = G.sessionStorage && JSON.parse(G.sessionStorage.getItem('mnwd.tu_ve') || 'null');
      if (tv && Date.now() - (tv.luc || 0) < 30000) {
        G.sessionStorage.removeItem('mnwd.tu_ve');
        this.batTat(true);
        G.setTimeout(() => {
          if (tv.viec === 'veDong') { self.doiThe('ds'); self.veDong(tv.tham_so); }
          else if (tv.viec === 'chayLoNgay') { self.doiThe('ds'); self.chayLo(!!tv.tham_so); }
          else if (tv.viec === 'hoiLo') { self.doiThe('ds'); self.hoiLo(); }
          else if (tv.viec === 'hoiTinhGia') { self.doiThe('ds'); self.hoiTinhGia(); }
          else if (tv.viec === 'sanXuat') { self.doiThe('ds'); self.sanXuat(tv.tham_so); }
          else if (tv.viec === 'bamVeVaLuu') { self.bamVeVaLuu(); }
          else if (tv.viec === 'dongBoTuWindoor') { self.doiThe('ds'); self.dongBoTuWindoor(); }
          else self.bamVe();
        }, 200);
      }
    } catch (e) { /* bỏ qua */ }
  };
  U.thao = function () {
    if (this._nhip) G.clearInterval(this._nhip);
    if (this._ob_in) { try { this._ob_in.disconnect(); } catch (e) { /* bỏ qua */ } this._ob_in = null; }
    if (this._hen_in) { G.clearTimeout(this._hen_in); this._hen_in = null; }
    if (this._khi_truoc_in) { G.removeEventListener('beforeprint', this._khi_truoc_in); this._khi_truoc_in = null; }
    if (this._bar_in && this._bar_in.parentNode) this._bar_in.parentNode.removeChild(this._bar_in);
    this._bar_in = null; this._da_gan_in = false;
    const self = this;
    ['keydown', 'keyup', 'keypress'].forEach((k) => G.removeEventListener(k, self._chan_phim, true));
    G.removeEventListener('resize', this._khi_doi_co); G.clearTimeout(this._hen_co);
    if (this.host && this.host.parentNode) this.host.parentNode.removeChild(this.host);
    this.host = null;
  };
  U.batTat = function (mo) {
    this.mo = mo;
    this.e.bang.classList.toggle('an', !mo);
    this._hienNutMo();
    if (mo) { this.napHeNhom(); this.capNhatXem(); this.nhip(); }
  };
  /** Nút mở bảng nằm trên thanh trên cùng, luôn hiện ở mọi trang (chỉ ẩn ở trang In để không lọt vào bản in) */
  U._hienNutMo = function () {
    let trang_in = false;
    try {
      const goc = G.document && G.document.querySelector('#app');
      const ten = (goc && goc.__vue__ && goc.__vue__.$route && goc.__vue__.$route.name) || '';
      const p = (G.location && G.location.pathname) || '';
      trang_in = ten === 'printer' || /^\/printer\b/i.test(p);
    } catch (e) { trang_in = false; }
    this.e.nut_mo.style.display = !this.mo && !trang_in ? '' : 'none';
    if (trang_in && !this._da_gan_in) this.khoiDongTrangIn();
  };
  /** Tự động Việt hoá & thay Khung tên CTG WINDOWS & DOOR (Ctgdoors.vn) ngay trên trang /printer của WindoorCraft */
  U.vietHoaTatCaTrangIn = function (buoc) {
    if (!M.vietHoaDomTrangIn || !G.document) return 0;
    const cd = this.cd = M.gopCaiDat(doc(KHO.cd, this.cd || null));
    let dem = M.vietHoaDomTrangIn(G.document, cd, buoc);
    try {
      const dsFr = G.document.querySelectorAll('iframe');
      for (let i = 0; i < dsFr.length; i += 1) {
        const fr = dsFr[i];
        if (fr && fr.contentDocument && fr.contentDocument.body) dem += M.vietHoaDomTrangIn(fr.contentDocument, cd, true);
      }
    } catch (e) { /* iframe khác miền */ }
    if (this._nhan_bar_in) {
      const bg = Object.assign({}, M.CAI_DAT.bao_gia, cd.bao_gia || {});
      const kt = Object.assign({}, M.CAI_DAT.khung_ten, cd.khung_ten || {});
      this._nhan_bar_in.textContent = '✅ Khung tên: ' + (bg.cong_ty || 'CTG WINDOWS & DOOR') + ' (' + (kt.website || 'Ctgdoors.vn') + ')';
    }
    return dem;
  };
  U.khoiDongTrangIn = function () {
    if (this._da_gan_in || !G.document || !G.document.body) return;
    this._da_gan_in = true;
    const self = this;
    this.vietHoaTatCaTrangIn(true);
    // Thanh công cụ nổi nhỏ góc dưới phải (tự ẩn khi in giấy @media print)
    if (!G.document.getElementById('mnwd-bar-in-css')) {
      const st = G.document.createElement('style');
      st.id = 'mnwd-bar-in-css';
      st.textContent = '#mnwd-bar-in{position:fixed;right:14px;bottom:14px;z-index:2147483645;display:flex;align-items:center;gap:6px;background:#0a2540;color:#fff;padding:6px 10px;border-radius:8px;box-shadow:0 4px 16px rgba(10,37,64,.28);font:12px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}#mnwd-bar-in button{background:#1959b8;color:#fff;border:1px solid rgba(255,255,255,.24);border-radius:5px;padding:4px 8px;font:600 11.5px/1.2 inherit;cursor:pointer}#mnwd-bar-in button:hover{background:#2563eb}#mnwd-bar-in .nhan{font-weight:700;margin-right:2px}@media print{#mnwd-bar-in,#mnwd-host{display:none!important}}';
      (G.document.head || G.document.documentElement).appendChild(st);
    }
    const oLogo = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    oLogo.addEventListener('change', () => {
      const tep = oLogo.files && oLogo.files[0];
      if (!tep) return;
      const r = new FileReader();
      r.onload = () => {
        const dataUrl = String(r.result || '');
        if (!dataUrl) return;
        self.cd.khung_ten = Object.assign({}, M.CAI_DAT.khung_ten, self.cd.khung_ten || {}, { logo_url: dataUrl });
        ghi(KHO.cd, self.cd);
        self.vietHoaTatCaTrangIn(true);
      };
      r.readAsDataURL(tep);
    });
    const nhan = h('span', { class: 'nhan', text: '✅ Khung tên: CTG WINDOWS & DOOR (Ctgdoors.vn)' });
    this._nhan_bar_in = nhan;
    const bar = h('div', { id: 'mnwd-bar-in' }, [
      nhan,
      oLogo,
      h('button', { type: 'button', text: '🖼 Đổi Logo', title: 'Chọn ảnh Logo riêng của xưởng để thay vào khung tên', onclick: () => oLogo.click() }),
      h('button', { type: 'button', text: '✏ Sửa Khung tên', title: 'Sửa tên công ty, SĐT, địa chỉ, website, khách hàng', onclick: () => { self.batTat(true); self.doiThe('cd'); } }),
      this.ds && this.ds.length ? h('button', { type: 'button', style: 'background:#27ae60', text: '📄 Báo giá gửi khách (có hình)', title: 'Mở trang Báo giá A4 có hình vẽ từng bộ cửa để in / lưu PDF / gửi Zalo', onclick: () => self.moBaoGia() }) : null,
      this.ds && this.ds.length ? h('button', { type: 'button', text: '📐 Bản vẽ CAD riêng', title: 'Mở Bản vẽ Khung tên A4 Ngang chuẩn kỹ thuật', onclick: () => self.sanXuat('ban_ve') }) : null,
    ]);
    G.document.body.appendChild(bar);
    this._bar_in = bar;
    this.vietHoaTatCaTrangIn(true);
    // Theo dõi Stimulsoft render trang báo cáo bất đồng bộ hoặc khi chuyển mẫu bên trái
    if (typeof MutationObserver !== 'undefined') {
      this._ob_in = new MutationObserver((muts) => {
        for (let i = 0; i < muts.length; i += 1) {
          const t = muts[i].target;
          if (t && (t === self.host || t === self._bar_in || (self._bar_in && self._bar_in.contains(t)))) continue;
          if (self._hen_in) G.clearTimeout(self._hen_in);
          self._hen_in = G.setTimeout(() => { self._hen_in = null; self.vietHoaTatCaTrangIn(false); }, 90);
          break;
        }
      });
      this._ob_in.observe(G.document.body, { childList: true, subtree: true });
    }
    this._khi_truoc_in = () => self.vietHoaTatCaTrangIn(true);
    G.addEventListener('beforeprint', this._khi_truoc_in);
  };
  U.doiThe = function (t) {
    this.the = t;
    Array.prototype.forEach.call(this.e.the.children, (b) => b.classList.toggle('chon', b.getAttribute('data-the') === t));
    for (const k in this.e.s) this.e.s[k].classList.toggle('hien', k === t);
    if (t === 'ds') this.veDs();
    if (t === 'cd') this.dungCd();
    if (t === 've') { this.napHeNhom(); this.capNhatXem(); }
  };
  U.datRong = function (rong, nho) {
    this.rong_bang = !!rong;
    this.e.bang.classList.toggle('haicot', this.rong_bang);
    if (nho) { const r = this.e.bang.getBoundingClientRect(); ghi(KHO.vt, { x: r.left, y: r.top, rong: this.rong_bang }); }
    if (this.e.xem) this.capNhatXem();
  };
  U._datViTri = function (x, y) {
    const b = this.e.bang;
    const W = G.innerWidth || 1200, H = G.innerHeight || 800;
    x = Math.max(0, Math.min(x, W - 120)); y = Math.max(0, Math.min(y, H - 40));
    b.style.left = x + 'px'; b.style.top = y + 'px';
  };
  U._keo = function () {
    const self = this, d = this.e.dau;
    let bd = null;
    d.addEventListener('mousedown', (ev) => {
      if (ev.target.tagName === 'BUTTON') return;
      const r = self.e.bang.getBoundingClientRect();
      bd = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
      ev.preventDefault();
    });
    G.addEventListener('mousemove', (ev) => { if (bd) self._datViTri(ev.clientX - bd.dx, ev.clientY - bd.dy); });
    G.addEventListener('mouseup', () => { if (bd) { const r = self.e.bang.getBoundingClientRect(); ghi(KHO.vt, { x: r.left, y: r.top, rong: self.rong_bang }); bd = null; } });
  };

  // ------------------------------------------------------------------ thanh trạng thái (đọc WindoorCraft mỗi 1,2 giây)
  U.nhip = function () {
    if (!this.host || !this.host.isConnected) return;
    this._hienNutMo();
    let tt = null;
    try { tt = this.dr.sanSang().ok ? this.dr.trangThai() : null; } catch (e) { tt = null; }
    this.tt = tt;
    const cham = this.e.chan.children[0], chu = this.e.chan.children[1];
    this.e.mo_tk.style.display = tt ? 'none' : '';
    if (!tt) {
      cham.className = 'cham xau';
      let ly = 'Chưa mở trang Thiết kế của WindoorCraft';
      try { ly = this.dr.sanSang().ly_do || ly; } catch (e) { /* giữ câu mặc định */ }
      chu.textContent = ly;
    } else {
      cham.className = 'cham tot';
      const p = [];
      p.push(tt.he_nhom && tt.he_nhom.ten ? tt.he_nhom.ten : 'Chưa chọn hệ nhôm');
      if (tt.ma_don) p.push('Đơn #' + tt.ma_don);
      p.push(tt.trong ? 'bản vẽ trống' : (tt.ma_bo ? 'bộ ' + (tt.ky_hieu || '') + ' đã lưu' : 'bộ ' + (tt.ky_hieu || '') + ' chưa lưu'));
      chu.textContent = p.join(' · ');
      chu.title = chu.textContent;
      // người dùng tự bấm "Lưu lại" → đánh dấu dòng danh sách đang mở (hoặc vừa thêm & vẽ ở Vẽ nhanh) là đã lưu
      if (!this.lo && tt.ma_bo && !this.ban) {
        let d = this.dang_mo ? this.timDong(this.dang_mo) : null;
        if (d && d.trang_thai === 'da_ve') {
          d.trang_thai = 'da_luu'; d.ma_bo = tt.ma_bo; d.ma_don = tt.ma_don;
          this.luuDs(); if (this.the === 'ds') this.veDs(); this.demDs();
          this.dang_mo = null;
        } else if (this._vua_them_id) {
          const dv = this.timDong(this._vua_them_id);
          const cu0 = this._tt_cu;
          if (dv && dv.trang_thai !== 'da_luu' && cu0 && tt.ma_bo !== cu0.ma_bo && String((dv.cau_hinh && dv.cau_hinh.ky_hieu) || '').toUpperCase() === String(tt.ky_hieu || '').toUpperCase()) {
            dv.trang_thai = 'da_luu'; dv.ma_bo = tt.ma_bo; dv.ma_don = tt.ma_don;
            this.luuDs(); if (this.the === 'ds') this.veDs(); if (this.the === 've') this.veNut(); this.demDs();
            this._vua_them_id = null;
          }
        }
      }
      // lưu xong WindoorCraft tự canh bản vẽ về giữa màn hình (dưới bảng này) → đưa ra chỗ trống lần nữa
      const cu = this._tt_cu;
      if (cu && !this.lo && !this.ban && !tt.trong && !tt.dang_luu && (cu.dang_luu || (tt.ma_bo && tt.ma_bo !== cu.ma_bo))) this.duaRaChoTrong();
      const so_bo_wc = tt.ma_don ? this.dr.dsBoCuaDon(tt.ma_don).length : 0;
      const doi_don_wc = cu && (cu.ma_don !== tt.ma_don || cu.so_bo_wc !== so_bo_wc);
      this._tt_cu = { dang_luu: !!tt.dang_luu, ma_bo: tt.ma_bo, ma_don: tt.ma_don, so_bo_wc: so_bo_wc };
      if (doi_don_wc && this.mo && this.the === 'ds' && !this.lo && !this.ban && !this.hoi && !this._them_lo && !this._dan) this.veDs();
    }
    if (this.mo && this.the === 've' && !this._da_nap_he && tt) this.napHeNhom();
    if (this.mo && this.the === 've' && tt && !tt.dang_tai) { const truoc = this._dau_kinh; this.napKinh(); if (truoc !== this._dau_kinh && this.f.kinh) this.capNhatXem(); }
  };

  // ------------------------------------------------------------------ THẺ VẼ NHANH
  U.dungVe = function () {
    const self = this, e = this.e;
    let s = this.e.s.ve;
    s.textContent = '';
    const cot_trai = h('div', { class: 'cot-trai' }), cot_phai = h('div', { class: 'cot-phai' });
    const goc_s = s;
    goc_s.appendChild(h('div', { class: 'hai' }, [cot_trai, cot_phai]));
    s = cot_trai; // các ô nhập nằm cột trái; hình xem trước + nút nằm cột phải
    const o = (id, tt) => { const i = h('input', Object.assign({ type: 'text', autocomplete: 'off', spellcheck: 'false' }, tt || {})); e[id] = i; i.addEventListener('input', () => self.docForm()); return i; };
    const chon = (id, ds, tt) => { const c = h('select', tt || {}, ds.map((x) => h('option', { value: x[0], text: x[1] }))); e[id] = c; c.addEventListener('change', () => self.docForm(true)); return c; };
    const khoa = (id, ds) => { const k = h('span', { class: 'khoa' }, ds.map((x) => h('button', { type: 'button', 'data-v': x[0], text: x[1], onclick: () => { self._datKhoa(id, x[0]); self.docForm(true); } }))); e[id] = k; return k; };

    // mẫu
    e.nhom = h('div', { class: 'nhom' });
    e.luoi = h('div', { class: 'luoi' });
    s.appendChild(h('h4', { text: '1. Chọn mẫu cửa' }));
    s.appendChild(e.nhom); s.appendChild(e.luoi);

    // kích thước
    s.appendChild(h('h4', { text: '2. Kích thước & Cấu tạo chính' }));
    s.appendChild(h('div', { class: 'hang' }, [
      h('label', { text: 'Rộng × Cao' }), h('span', { class: 'vua' }, [o('rong', { class: 'so', inputmode: 'decimal', placeholder: 'rộng' })]), h('span', { class: 'nhan', text: '×' }),
      h('span', { class: 'vua' }, [o('cao', { class: 'so', inputmode: 'decimal', placeholder: 'cao' })]), h('span', { class: 'gian' }), khoa('kieu_so', [['phu_bi', 'Phủ bì'], ['o_cho', 'Ô chờ']]),
    ]));
    e.khe = h('div', { class: 'nho2', style: 'margin:-2px 0 6px 80px' });
    s.appendChild(e.khe);

    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Hình thái' }), khoa('hinh_thai', [['mau', 'Theo mẫu'], ['tu_do', 'Tự chia ô']])]));
    e.tudo = h('div', { class: 'tudo', style: 'display:none' });
    s.appendChild(e.tudo);
    const vung_s = e.vung_mau = h('div');
    s.appendChild(vung_s);
    const s_goc = s;
    s = vung_s;
    e.h_chinh = h('div', { class: 'hang' }, [
      h('label', { text: 'Phần chính' }),
      h('span', { class: 'o' }, [chon('c_kieu', M.KIEU_CHINH.map((k) => [k, M.KIEU[k]]))]),
      e.b_so = h('span', { class: 'hang', style: 'margin:0;flex:none' }, [h('span', { class: 'nhan', text: 'số ô' }), h('span', { class: 'hep', style: 'width:42px' }, [o('c_so', { class: 'so', inputmode: 'numeric' })])]),
      e.b_huong = h('span', { style: 'flex:none;width:96px' }, [chon('c_huong', [['doi_xung', 'Lề đối xứng'], ['trai', 'Lề trái'], ['phai', 'Lề phải']])]),
      e.b_canh = h('span', { class: 'hang', style: 'margin:0;flex:none' }, [h('span', { class: 'nhan', text: 'số cánh' }), h('span', { class: 'hep', style: 'width:42px' }, [o('c_canh', { class: 'so', inputmode: 'numeric' })])]),
      e.b_xep = h('span', { class: 'hang', style: 'margin:0;flex:none' }, [h('span', { class: 'nhan', text: 'trái' }), h('span', { style: 'width:36px' }, [o('c_xt', { class: 'so', inputmode: 'numeric' })]), h('span', { class: 'nhan', text: '+ phải' }), h('span', { style: 'width:36px' }, [o('c_xp', { class: 'so', inputmode: 'numeric' })])]),
    ]);
    s.appendChild(e.h_chinh);
    s.appendChild(h('div', { class: 'hang' }, [
      e.l_tren = h('label', { text: 'Ô thoáng' }), h('span', { class: 'hep' }, [o('t_cao', { class: 'so', inputmode: 'decimal', placeholder: 'cao' })]),
      h('span', { style: 'flex:none;width:70px' }, [chon('t_kieu', [['fix', 'Fix'], ['hat', 'Hất']])]),
      h('span', { class: 'nhan', text: 'số ô' }), h('span', { style: 'flex:none;width:42px' }, [o('t_so', { class: 'so', inputmode: 'numeric', title: '0 = chia theo các đố đứng bên dưới' })]),
      e.t_goi = h('span', { class: 'nho2 o' }),
    ]));
    s = s_goc;

    // hệ nhôm + thông tin đơn (ngắn gọn, tối giản)
    s.appendChild(h('h4', { text: '3. Hệ nhôm & Ký hiệu cửa' }));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Hệ nhôm' }), h('span', { class: 'o' }, [chon('he_nhom', [['', 'Theo hệ đang mở trong phần mềm']])])]));
    e.he_goi = h('div', { class: 'nho2', style: 'margin:-2px 0 6px 80px' });
    s.appendChild(e.he_goi);
    s.appendChild(h('div', { class: 'hang' }, [
      h('label', { text: 'Ký hiệu' }), h('span', { class: 'hep' }, [o('ky_hieu', { placeholder: 'D1' })]),
      h('span', { class: 'nhan', text: 'SL' }), h('span', { style: 'flex:none;width:42px' }, [o('so_luong', { class: 'so', inputmode: 'numeric' })]),
      h('span', { class: 'nhan', text: 'Vị trí' }), h('span', { class: 'o' }, [o('vi_tri', { placeholder: 'Phòng khách…' })]),
    ]));
    e.ds_kinh = h('datalist', { id: 'mnwd-ds-kinh' });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Kính' }), h('span', { class: 'o' }, [o('kinh', { placeholder: 'Mặc định theo hệ nhôm', list: 'mnwd-ds-kinh', title: 'Gõ vài chữ để chọn kính trong danh mục của hệ đang mở' })]), e.ds_kinh]));

    // gom toàn bộ tuỳ chọn ít dùng vào 1 hộp đóng gọn
    e.nang_cao = h('details', null, [
      h('summary', { text: '⚙️ Tuỳ chỉnh thêm (vách bên, ô dưới, khung, ghi chú)' }),
      h('div', { class: 'trong' }, [
        h('div', { class: 'hang' }, [h('label', { text: 'Loại' }), khoa('loai', [['cua_di', 'Cửa đi'], ['cua_so', 'Cửa sổ'], ['vach', 'Vách kính']])]),
        h('div', { class: 'hang' }, [
          h('label', { text: 'Vách trái' }), h('span', { class: 'hep' }, [o('l_rong', { class: 'so', inputmode: 'decimal', placeholder: 'rộng' })]),
          h('span', { style: 'flex:none;width:70px' }, [chon('l_kieu', [['fix', 'Fix'], ['quay', 'Quay'], ['hat', 'Hất']])]),
          h('span', { class: 'nhan', text: 'phải' }), h('span', { class: 'hep' }, [o('r_rong', { class: 'so', inputmode: 'decimal', placeholder: 'rộng' })]),
          h('span', { style: 'flex:none;width:70px' }, [chon('r_kieu', [['fix', 'Fix'], ['quay', 'Quay'], ['hat', 'Hất']])]),
        ]),
        h('div', { class: 'hang' }, [
          h('label', { text: 'Ô dưới' }), h('span', { class: 'hep' }, [o('d_cao', { class: 'so', inputmode: 'decimal', placeholder: 'cao' })]),
          h('span', { class: 'nhan', text: 'số ô' }), h('span', { style: 'flex:none;width:42px' }, [o('d_so', { class: 'so', inputmode: 'numeric', title: '0 = chia theo các đố đứng bên trên' })]),
          h('span', { class: 'nho2 o', text: 'Tính tới tim đố' }),
        ]),
        h('div', { class: 'hang' }, [h('label', { text: 'Đố suốt' }), khoa('do_suot', [['ngang', 'Đố ngang suốt'], ['dung', 'Đố đứng suốt']])]),
        h('div', { class: 'hang' }, [h('label', { text: 'Khung' }), khoa('khung', [['tu_dong', 'Tự động'], ['4_canh', '4 cạnh'], ['3_canh', '3 cạnh']])]),
        h('div', { class: 'hang' }, [h('label', { text: 'Chiều mở' }), khoa('mo', [['mac_dinh', 'Theo hệ nhôm'], ['ngoai', 'Ra ngoài'], ['trong', 'Vào trong']])]),
        e.h_lua = h('div', { class: 'hang' }, [h('label', { text: 'Kiểu lùa' }), h('span', { class: 'o' }, [chon('lua_kieu', [['', 'Tự chọn theo số cánh']])])]),
        h('div', { class: 'hang' }, [h('label', { text: 'Ghi chú' }), h('span', { class: 'o' }, [o('ghi_chu', { placeholder: 'Ghi chú riêng cho bộ cửa này…' })])]),
      ]),
    ]);
    s.appendChild(e.nang_cao);

    // xem trước trực quan bên phải: điền thẳng kích thước trên khung + chọn ngay Phụ kiện & Chiều mở dưới hình
    e.xem_svg = h('div', { class: 'xem-svg', style: 'cursor:pointer', title: '💡 Bấm vào hình cửa để đổi nhanh Chiều mở (Mở ra ngoài ↔ Mở vào trong / Đổi tay bản lề)' });
    e.xem_svg.addEventListener('click', () => {
      if (self.f.tu_do) return;
      const k = self.f.chinh && self.f.chinh.kieu;
      if (k === 'quay' && Number(self.f.chinh.so) === 1) {
        const hg = self.f.chinh.huong === 'phai' ? 'phai' : 'trai';
        const mo = self.f.mo === 'trong' ? 'trong' : 'ngoai';
        if (hg === 'trai' && mo === 'ngoai') { e.c_huong.value = 'phai'; self._datKhoa('mo', 'ngoai'); }
        else if (hg === 'phai' && mo === 'ngoai') { e.c_huong.value = 'trai'; self._datKhoa('mo', 'trong'); }
        else if (hg === 'trai' && mo === 'trong') { e.c_huong.value = 'phai'; self._datKhoa('mo', 'trong'); }
        else { e.c_huong.value = 'trai'; self._datKhoa('mo', 'ngoai'); }
      } else {
        const tiep = self.f.mo === 'trong' ? 'ngoai' : 'trong';
        self._datKhoa('mo', tiep);
      }
      if (e.mo_nhanh) e.mo_nhanh.value = self._layKhoa('mo');
      self.docForm(true);
    });
    e.kt_rong = h('input', { type: 'text', class: 'o-kt-khung kt-ngang', inputmode: 'decimal', placeholder: 'Rộng', title: 'Điền thẳng Chiều Rộng (mm) trên đỉnh khung cửa', oninput: () => { e.rong.value = e.kt_rong.value; self._da_go_kt = true; self.docForm(); } });
    e.kt_cao = h('input', { type: 'text', class: 'o-kt-khung kt-dung', inputmode: 'decimal', placeholder: 'Cao', title: 'Điền thẳng Chiều Cao (mm) bên cạnh khung cửa', oninput: () => { e.cao.value = e.kt_cao.value; self._da_go_kt = true; self.docForm(); } });
    e.kt_tren = h('input', { type: 'text', class: 'o-kt-khung kt-tren', inputmode: 'decimal', placeholder: '+Ô trên', title: 'Điền thẳng Chiều cao Ô thoáng / Ô trên (mm) — gõ 0 để bỏ ô thoáng', oninput: () => { e.t_cao.value = e.kt_tren.value; self.docForm(); } });
    e.xem_stage = h('div', { class: 'xem-stage' }, [e.xem_svg, e.kt_rong, e.kt_cao, e.kt_tren]);

    e.thanh_mau_xem = h('div', { class: 'thanh-mau-xem' }, [
      h('span', { class: 'ds-cham-mau' }, [
        h('span', { style: 'font-size:11px;font-weight:700;color:#334155;margin-right:2px', text: '🎨 Màu nhôm:' }),
      ].concat((M.BANG_MAU_NHOM || []).map((m) => h('button', {
        type: 'button',
        class: 'cham-mau-xem',
        'data-mau': m.ma,
        title: 'Đổi màu nhôm: ' + m.ten,
        style: 'background:' + m.khung,
        onclick: () => {
          self.f.mau_nhom = m.ma;
          self.cd.mau_nhom_md = m.ma;
          ghi(KHO.cd, self.cd);
          ghi(KHO.f, self.f);
          self.capNhatXem();
        },
      })))),
      h('button', { type: 'button', class: 'nut-3d-xem', title: 'Mở Phòng Trưng Bày 3D để bấm Đóng/Mở thử cánh cửa và Ướm thử cửa lên ảnh chụp nhà thật', text: '🏠 Mở thử 3D & Ướm ảnh', onclick: () => self.moPhoiCanh3D([self.f]) }),
    ]);
    e.thanh_pk_xem = h('div', { class: 'thanh-pk-xem' }, [
      chon('hang_pk', [['THEO_DON', '🔑 Hãng PK: Theo đơn']].concat((M.HANG_PK || []).map((x) => [x.ma, '🔑 ' + x.ngan + ' (' + x.phan_khuc.split(' ')[0] + ')'])), { title: 'Chọn hãng phụ kiện (Kinlong / 3H / Draho / Bogo / Cmech)' }),
      chon('kieu_khoa', Array.isArray(M.KIEU_KHOA) ? M.KIEU_KHOA : Object.keys(M.KIEU_KHOA || { tu_dong: 'Tự động theo loại cửa' }).map((k) => [k, M.KIEU_KHOA[k]]), { title: 'Chọn loại khoá cho bộ cửa này' }),
      (e.mo_nhanh = h('select', { title: 'Chọn chiều mở cửa: Mở ra ngoài (nét đứt) hoặc Mở vào trong (nét liền)', onchange: () => { self._datKhoa('mo', e.mo_nhanh.value); self.docForm(true); } }, [
        h('option', { value: 'mac_dinh', text: '↗ Mở ngoài (mặc định)' }),
        h('option', { value: 'ngoai', text: '↗ Mở ra ngoài' }),
        h('option', { value: 'trong', text: '↙ Mở vào trong' }),
      ])),
    ]);
    e.xem_chan = h('div', { class: 'xem-chan' });
    e.xem = h('div', { class: 'xem' }, [e.xem_stage, e.thanh_mau_xem, e.thanh_pk_xem, e.xem_chan]);
    e.xem.addEventListener('click', (ev) => {
      const r = ev.target && ev.target.closest ? ev.target.closest('[data-o]') : null;
      if (!r || !self.f.tu_do || !self.kh) return;
      const o = self.kh.o[Number(r.getAttribute('data-o'))];
      if (o && o.duong) { self.chon_o = o.duong.slice(); self.capNhatXem(); }
    });
    e.tb = h('div');
    e.viec = h('div', { class: 'viec' });
    e.kq = h('div');
    e.lo_nhanh = h('div');
    cot_phai.appendChild(e.xem); cot_phai.appendChild(e.tb); cot_phai.appendChild(e.viec); cot_phai.appendChild(e.kq); cot_phai.appendChild(e.lo_nhanh);

    this.veNhomMau();
    this.dienForm();
    this.veNut();
  };
  U._datKhoa = function (id, v) { Array.prototype.forEach.call(this.e[id].children, (b) => b.classList.toggle('chon', b.getAttribute('data-v') === v)); this.e[id].setAttribute('data-v', v); };
  U._layKhoa = function (id) { return this.e[id].getAttribute('data-v'); };

  U.dsMau = function () { return (this.cd.mau_rieng || []).concat(M.MAU); };
  U.veNhomMau = function () {
    const self = this, e = this.e;
    e.nhom.textContent = '';
    const nh = M.NHOM_MAU.slice();
    if ((this.cd.mau_rieng || []).length) nh.unshift({ ma: 'rieng', ten: 'Mẫu của xưởng' });
    if (!nh.some((n) => n.ma === this.nhom)) this.nhom = nh[0].ma;
    nh.forEach((n) => e.nhom.appendChild(h('button', { type: 'button', class: n.ma === self.nhom ? 'chon' : '', text: n.ten, onclick: () => { self.nhom = n.ma; self.veNhomMau(); } })));
    e.luoi.textContent = '';
    const ds = this.nhom === 'rieng' ? (this.cd.mau_rieng || []) : M.MAU.filter((x) => x.nhom === this.nhom);
    ds.forEach((x) => {
      const k = M.tinh(M.apMau({}, x, self.cd), { khung: 45, do: 38 }, { chia_deu: 'tim' });
      const b = h('button', { type: 'button', class: 'mau' + (self.f.ma_mau === x.ma ? ' chon' : ''), title: x.ma + ' — ' + x.ten, 'data-ma': x.ma, onclick: () => self.chonMau(x) }, [
        h('div', { class: 'h', html: M.veSvg(k, { rong: 84, cao_max: 46, co_kt: false }) }),
        h('div', { class: 't', html: '<b>' + esc(x.ma) + '</b> ' + esc(x.ten.replace(/^Cửa (đi|sổ) /, '').replace(/^Vách kính /, '')) }),
      ]);
      e.luoi.appendChild(b);
    });
  };
  U.chonMau = function (x) {
    const giu = !!(this.f.rong && this.f.cao && this._da_go_kt);
    const cu = this.f;
    this.f = M.apMau(cu, x, this.cd, giu);
    this.f.kieu_so = cu.kieu_so;
    const nho = this.cd.he_nhom_theo_mau[x.ma];
    this.f.he_nhom = nho || null;
    this.sua = this.sua; // vẫn đang sửa dòng (nếu có)
    this.kq = null; this.hoi = null;
    this.dienForm();
    Array.prototype.forEach.call(this.e.luoi.children, (b) => b.classList.toggle('chon', b.getAttribute('data-ma') === x.ma));
  };

  /** Đổ this.f lên các ô nhập */
  U.dienForm = function () {
    const e = this.e, f = this.f, so = (v) => (v ? M.ghi(v) : '');
    e.rong.value = so(f.rong); e.cao.value = so(f.cao);
    this._datKhoa('kieu_so', f.kieu_so); this._datKhoa('loai', f.loai);
    e.c_kieu.value = f.chinh.kieu; e.c_so.value = f.chinh.so; e.c_huong.value = f.chinh.huong; e.c_canh.value = f.chinh.canh; e.c_xt.value = f.chinh.xep_trai; e.c_xp.value = f.chinh.xep_phai;
    e.t_cao.value = so(f.tren.cao); e.t_kieu.value = f.tren.kieu; e.t_so.value = f.tren.so;
    e.l_rong.value = so(f.trai.rong); e.l_kieu.value = f.trai.kieu; e.r_rong.value = so(f.phai.rong); e.r_kieu.value = f.phai.kieu;
    e.d_cao.value = so(f.duoi.cao); e.d_so.value = f.duoi.so;
    this._datKhoa('do_suot', f.do_suot); this._datKhoa('khung', f.khung); this._datKhoa('mo', f.mo);
    if (e.mo_nhanh) e.mo_nhanh.value = f.mo || 'mac_dinh';
    this._datKhoa('hinh_thai', f.tu_do ? 'tu_do' : 'mau');
    e.ky_hieu.value = f.ky_hieu; e.so_luong.value = f.so_luong; e.vi_tri.value = f.vi_tri; e.ghi_chu.value = f.ghi_chu; e.kinh.value = f.kinh || '';
    if (e.kieu_khoa) e.kieu_khoa.value = f.kieu_khoa || 'tu_dong';
    if (e.hang_pk) e.hang_pk.value = f.hang_pk || 'THEO_DON';
    this.napHeNhom(); this.napKieuLua(); this.napKinh();
    e.he_nhom.value = f.he_nhom ? String(f.he_nhom) : '';
    if (f.he_nhom && e.he_nhom.value !== String(f.he_nhom)) e.he_nhom.value = '';
    e.lua_kieu.value = f.chinh.lua_kieu === null ? '' : String(f.chinh.lua_kieu);
    this.capNhatXem();
  };
  /** Đọc các ô nhập về this.f; `cau_truc` = vừa đổi một lựa chọn làm thay đổi ô nào hiện / ẩn */
  U.docForm = function (cau_truc) {
    const e = this.e, cu = this.f;
    if (document.activeElement === this.host && this.sh.activeElement && (this.sh.activeElement === e.rong || this.sh.activeElement === e.cao || this.sh.activeElement === e.kt_rong || this.sh.activeElement === e.kt_cao)) this._da_go_kt = true;
    const v = {
      ky_hieu: e.ky_hieu.value, so_luong: e.so_luong.value, vi_tri: e.vi_tri.value, ghi_chu: e.ghi_chu.value, kinh: e.kinh.value,
      kieu_khoa: e.kieu_khoa ? e.kieu_khoa.value : (cu.kieu_khoa || 'tu_dong'),
      hang_pk: e.hang_pk ? e.hang_pk.value : (cu.hang_pk || 'THEO_DON'),
      mau_nhom: cu.mau_nhom || 'xam_da',
      ma_mau: cu.ma_mau, ten: cu.ten, loai: this._layKhoa('loai'),
      rong: e.rong.value, cao: e.cao.value, kieu_so: this._layKhoa('kieu_so'),
      khung: this._layKhoa('khung'), mo: this._layKhoa('mo'), do_suot: this._layKhoa('do_suot'),
      tren: { cao: e.t_cao.value, kieu: e.t_kieu.value, so: e.t_so.value === '' ? 1 : e.t_so.value },
      duoi: { cao: e.d_cao.value, kieu: 'fix', so: e.d_so.value === '' ? 1 : e.d_so.value },
      trai: { rong: e.l_rong.value, kieu: e.l_kieu.value }, phai: { rong: e.r_rong.value, kieu: e.r_kieu.value },
      chinh: { kieu: e.c_kieu.value, so: e.c_so.value, huong: e.c_huong.value, canh: e.c_canh.value, xep_trai: e.c_xt.value, xep_phai: e.c_xp.value, lua_kieu: e.lua_kieu.value },
      he_nhom: e.he_nhom.value || (!this._da_nap_he && cu.he_nhom ? cu.he_nhom : ''), he_nhom_ten: e.he_nhom.value ? (e.he_nhom.options[e.he_nhom.selectedIndex] || {}).text : '',
      // tự chia ô: giữ cây đang sửa; vừa bật thì đổi bố cục theo mẫu đang có sang cây (không mất hình đang làm)
      tu_do: this._layKhoa('hinh_thai') === 'tu_do' ? (cu.tu_do || M.sangCay(cu)) : null,
    };
    // khe hở theo loại (đổi loại → lấy lại khe mặc định của loại đó)
    const khe = (this.cd.khe && this.cd.khe[v.loai]) || { rong: 0, cao: 0 };
    v.khe_rong = khe.rong; v.khe_cao = khe.cao;
    this.f = M.chuanHoa(v, this.cd);
    if (cau_truc && cu.chinh.canh !== this.f.chinh.canh) this.f.chinh.lua_kieu = null;
    ghi(KHO.f, this.f);
    if (cau_truc) { this.napKieuLua(); this.kq = null; this.hoi = null; }
    this.capNhatXem();
  };

  /**
   * Bảng "Hệ nhôm theo mẫu" vừa đổi → ô Hệ nhôm của form (đang mở đúng mẫu đó) lấy theo, để Vẽ nhanh và Danh sách dùng cùng một hệ.
   * `de` = false: chỉ điền khi form đang để "giữ hệ đang chọn" (không đè lựa chọn người dùng đã bấm).
   */
  U.apHeTheoMau = function (ma, de) {
    const f = this.f, e = this.e;
    if (!f || !f.ma_mau || this.sua || (ma && f.ma_mau !== ma)) return;
    const he = this.cd.he_nhom_theo_mau[f.ma_mau] || null;
    if (!de && (f.he_nhom || !he)) return;
    f.he_nhom = he;
    ghi(KHO.f, f);
    if (e.he_nhom) { e.he_nhom.value = he ? String(he) : ''; if (e.he_nhom.selectedIndex < 0) e.he_nhom.value = ''; }
    this.capNhatXem();
  };
  U.napHeNhom = function () {
    const e = this.e;
    if (!e.he_nhom) return;
    let ds = [];
    try { ds = this.dr.dsHeNhom(); } catch (x) { ds = []; }
    this.he = ds;
    const dau = ds.map((p) => p.id).join(',');
    if (this._dau_he === dau && e.he_nhom.options.length > 1) return;
    this._dau_he = dau; this._da_nap_he = ds.length > 0;
    const giu = e.he_nhom.value;
    e.he_nhom.textContent = '';
    e.he_nhom.appendChild(h('option', { value: '', text: 'Giữ hệ đang chọn trong WindoorCraft' }));
    let nhom = null, og = null;
    ds.forEach((p) => {
      if (p.nhom !== nhom) { nhom = p.nhom; og = h('optgroup', { label: nhom || 'Khác' }); e.he_nhom.appendChild(og); }
      og.appendChild(h('option', { value: String(p.id), text: p.ten }));
    });
    e.he_nhom.value = giu || (this.f.he_nhom ? String(this.f.he_nhom) : '');
    if (e.he_nhom.selectedIndex < 0) e.he_nhom.value = '';
  };
  /** Gợi ý tên kính lấy theo danh mục của hệ nhôm đang mở trong WindoorCraft */
  U.napKinh = function () {
    const e = this.e;
    if (!e.ds_kinh) return;
    let ds = [];
    try { ds = this.dr.dsKinh(); } catch (x) { ds = []; }
    this.kinh_he = ds;
    const dau = ds.map((k) => k.ten).join('|');
    if (this._dau_kinh === dau) return;
    this._dau_kinh = dau;
    e.ds_kinh.textContent = '';
    ds.forEach((k) => e.ds_kinh.appendChild(h('option', { value: k.ten, label: k.mac_dinh ? 'mặc định của hệ' : '' })));
  };
  U.napKieuLua = function () {
    const e = this.e;
    if (!e.lua_kieu) return;
    let ds = [];
    try { ds = this.dr.sanSang().ok ? this.dr.dsKieuLua(this.f.chinh.canh) : []; } catch (x) { ds = []; }
    const giu = this.f.chinh.lua_kieu === null ? '' : String(this.f.chinh.lua_kieu);
    e.lua_kieu.textContent = '';
    e.lua_kieu.appendChild(h('option', { value: '', text: 'Tự chọn theo số cánh' }));
    ds.forEach((o) => e.lua_kieu.appendChild(h('option', { value: String(o.index), text: o.serial + '  (kiểu ' + o.index + ')' })));
    e.lua_kieu.value = giu;
    if (e.lua_kieu.selectedIndex < 0) e.lua_kieu.value = '';
  };

  /** Biên dạng + cách chia đều dùng để tính: theo hệ nhôm sẽ vẽ */
  U.thamSo = function (f) {
    let bd = { khung: 0, do: 0 }, deu = 'tim';
    try { bd = this.dr.bienDang(f.he_nhom); } catch (x) { /* chưa mở trang vẽ */ }
    try { deu = this.cd.chia_deu === 'theo_pm' ? this.dr.chiaDeuTheoPm() : this.cd.chia_deu; } catch (x) { deu = this.cd.chia_deu === 'lot_long' ? 'lot_long' : 'tim'; }
    return { bd: bd, tuy: { chia_deu: deu, lam_tron: this.cd.lam_tron, gioi_han: this.cd.gioi_han } };
  };
  U.keHoach = function (f) { const t = this.thamSo(f); return M.tinh(f, t.bd, t.tuy); };

  U.capNhatXem = function () {
    const e = this.e, f = this.f;
    if (!e.xem) return;
    e.vung_mau.style.display = f.tu_do ? 'none' : '';
    e.tudo.style.display = f.tu_do ? '' : 'none';
    const k = f.chinh.kieu;
    e.b_so.style.display = (k === 'fix' || k === 'quay' || k === 'quay2' || k === 'hat') ? '' : 'none';
    e.b_huong.style.display = k === 'quay' ? '' : 'none';
    e.b_canh.style.display = k === 'lua' ? '' : 'none';
    e.b_xep.style.display = k === 'xep' ? '' : 'none';
    e.h_lua.style.display = k === 'lua' ? '' : 'none';
    e.l_tren.textContent = f.loai === 'cua_di' ? 'Ô thoáng' : 'Ô trên';
    e.t_goi.textContent = f.tren.cao > 0 && f.tren.so === 0 ? 'chia theo đố dưới' : '';
    if (e.mo_nhanh) e.mo_nhanh.value = f.mo || 'mac_dinh';
    if (e.thanh_mau_xem) {
      const m_chon = f.mau_nhom || 'xam_da';
      Array.prototype.forEach.call(e.thanh_mau_xem.querySelectorAll('.cham-mau-xem'), (btn) => {
        btn.classList.toggle('chon', btn.getAttribute('data-mau') === m_chon);
      });
    }
    // đồng bộ các ô điền kích thước trực tiếp trên khung hình vẽ (không đè khi đang gõ)
    const act = this.sh && this.sh.activeElement;
    if (e.kt_rong && act !== e.kt_rong) e.kt_rong.value = e.rong.value;
    if (e.kt_cao && act !== e.kt_cao) e.kt_cao.value = e.cao.value;
    if (e.kt_tren) {
      if (act !== e.kt_tren) e.kt_tren.value = e.t_cao.value;
      e.kt_tren.style.display = (!f.tu_do && (f.tren.cao > 0 || act === e.kt_tren)) ? '' : 'none';
    }
    const kh = this.kh = this.keHoach(f);
    e.khe.textContent = f.kieu_so === 'o_cho' ? 'Ô chờ trừ khe ' + M.ghi(f.khe_rong) + ' (rộng), ' + M.ghi(f.khe_cao) + ' (cao) → khung ' + M.ghi(Math.max(0, f.rong - f.khe_rong)) + ' × ' + M.ghi(Math.max(0, f.cao - f.khe_cao)) : '';
    e.khe.style.display = f.kieu_so === 'o_cho' ? '' : 'none';
    ['rong', 'cao'].forEach((id) => e[id].classList.toggle('sai', e[id].value.trim() !== '' && !(M.so(e[id].value) > 0)));
    // gợi ý hệ nhôm
    let goi = '';
    if (!f.he_nhom && this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) goi = 'Sẽ vẽ bằng hệ đang chọn: ' + this.tt.he_nhom.ten;
    else if (f.he_nhom && this.cd.he_nhom_theo_mau[f.ma_mau] === f.he_nhom) goi = 'Đã nhớ hệ này cho mẫu ' + f.ma_mau;
    e.he_goi.textContent = goi; e.he_goi.style.display = goi ? '' : 'none';
    // hình
    const tk = kh.thong_ke;
    let chon = null;
    if (f.tu_do && !kh.loi.length) {
      const ds = kh.o.map((o) => (o.duong || []).join('.'));
      chon = this.chon_o ? ds.indexOf(this.chon_o.join('.')) : -1;
      if (chon < 0) { chon = 0; this.chon_o = (kh.o[0] && kh.o[0].duong) || []; }
    }
    if (f.tu_do) this.veTuDo(kh, chon);
    let pk_html = '';
    if (!kh.loi.length && M.uocTinhBo) {
      const ten_he_xem = (f.he_nhom && this.tenHe(f.he_nhom)) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      const ut = M.uocTinhBo(f, this.cd, ten_he_xem);
      pk_html = '<div class="pk-xem">🔑 <b>' + esc(ut.pk.tom_tat_ngan || ut.pk.tom_tat) + '</b> · ~' + String(ut.kg_nhom).replace('.', ',') + 'kg nhôm · 💰 <b>' + M.tien(ut.tong) + ' đ</b></div>';
    }
    let lb_html = '';
    const kt_bo = !kh.loi.length && M.kiemTraKyThuatBo ? M.kiemTraKyThuatBo(f, this.thamSo(f).bd) : null;
    if (!kh.loi.length && M.thongThuyBo) {
      const tt_lb = M.thongThuyBo(f, this.thamSo(f).bd);
      const goi_lb = !tt_lb.ca_hai_tot && M.goiYLoBanDep ? M.goiYLoBanDep(f, this.thamSo(f).bd) : null;
      const nhan_canh = kt_bo && kt_bo.kg_canh > 0 ? ' · <span style="color:' + (kt_bo.can_4_ban_le ? '#b45309;font-weight:700' : '#475569') + '" title="Trọng lượng ước tính mỗi cánh mở (gồm kính + khung nhôm cánh)">⚖️ ~' + String(kt_bo.kg_canh).replace('.', ',') + 'kg/cánh' + (kt_bo.can_4_ban_le ? ' (4 bản lề)' : '') + '</span>' : '';
      lb_html = '<div class="lo-ban-xem' + (tt_lb.ca_hai_tot ? ' tot' : '') + '">' +
        '<span>🧭 Thông thủy <b>' + tt_lb.rong_tt + '×' + tt_lb.cao_tt + '</b>: ' +
        'R <span class="lb-tag ' + (tt_lb.lb_rong.tot ? 'do' : 'den') + '" title="' + esc(tt_lb.lb_rong.y_nghia) + '">' + esc(tt_lb.lb_rong.nhan) + '</span> · ' +
        'C <span class="lb-tag ' + (tt_lb.lb_cao.tot ? 'do' : 'den') + '" title="' + esc(tt_lb.lb_cao.y_nghia) + '">' + esc(tt_lb.lb_cao.nhan) + '</span>' + nhan_canh + '</span>' +
        '<span style="display:flex;gap:4px;align-items:center">' +
        (kt_bo && kt_bo.goi_y_kinh ? '<button type="button" class="nut-loban nut-kinh-at" data-kinh="' + esc(kt_bo.goi_y_kinh) + '" style="background:#0284c7" title="Ô kính rộng ' + String(kt_bo.dt_o_max).replace('.', ',') + 'm² — bấm để nâng lên kính an toàn dày hơn">🛡 Đổi ' + esc(kt_bo.goi_y_kinh) + '</button>' : '') +
        (goi_lb && (goi_lb.rong !== f.rong || goi_lb.cao !== f.cao)
          ? '<button type="button" class="nut-loban" data-r="' + goi_lb.rong + '" data-c="' + goi_lb.cao + '" title="Chỉnh kích thước phủ bì sang ' + goi_lb.rong + '×' + goi_lb.cao + 'mm để cả Rộng & Cao thông thủy đều vào cung Đỏ (Tốt) trên thước Lỗ Ban 52.2cm">✨ Chỉnh số Đỏ (' + goi_lb.rong + '×' + goi_lb.cao + ')</button>'
          : '<b style="color:#dc2626;font-size:10.5px">★ Chuẩn cung Đỏ Lỗ Ban</b>') +
        '</span>' +
      '</div>';
    }
    e.xem_svg.innerHTML = M.veSvg(kh, { rong: 396, cao_max: this.rong_bang ? 310 : 240, bam: !!f.tu_do, chon: chon });
    e.xem_chan.innerHTML = kh.loi.length ? '' : '<div class="mt"><b>' + esc(M.moTa(f)) + '</b> · Khung ' + M.ghi(kh.rong) + ' × ' + M.ghi(kh.cao) + (kh.khung === '3_canh' ? ' · 3 cạnh' : '') + (tk ? ' · ' + tk.so_o + ' ô · ' + tk.so_canh + ' cánh' : '') + '</div>' + pk_html + lb_html;
    const nut_lb = e.xem_chan.querySelector('.nut-loban:not(.nut-kinh-at)');
    if (nut_lb) {
      const self = this;
      nut_lb.addEventListener('click', () => {
        e.rong.value = nut_lb.getAttribute('data-r');
        e.cao.value = nut_lb.getAttribute('data-c');
        self._da_go_kt = true;
        self.docForm();
      });
    }
    const nut_ka = e.xem_chan.querySelector('.nut-kinh-at');
    if (nut_ka) {
      const self = this;
      nut_ka.addEventListener('click', () => {
        e.kinh.value = nut_ka.getAttribute('data-kinh');
        self.docForm();
      });
    }
    let t = '';
    if (kh.loi.length) t += '<div class="tb loi"><ul>' + kh.loi.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
    // loại kính: soát sớm theo danh mục của hệ đang mở (dòng dùng hệ khác thì tới lúc vẽ, đổi hệ xong mới soát được)
    const cb = kh.canh_bao.slice();
    if (kt_bo && Array.isArray(kt_bo.canh_bao)) kt_bo.canh_bao.forEach((w) => { if (cb.indexOf(w) < 0) cb.push(w); });
    if (f.kinh && this.tt && this.kinh_he && this.kinh_he.length && (!f.he_nhom || (this.tt.he_nhom && Number(this.tt.he_nhom.id) === Number(f.he_nhom)))) {
      const chuan = (x) => M.boDau(x).replace(/\s+/g, ' ').trim();
      if (!this.kinh_he.some((k) => chuan(k.ten) === chuan(f.kinh))) cb.push('Hệ nhôm đang mở không có loại kính "' + f.kinh + '" — chọn theo gợi ý ở ô Kính, hoặc để trống để dùng loại mặc định.');
    }
    if (cb.length) t += '<div class="tb cb"><ul>' + cb.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
    e.tb.innerHTML = t;
    this.veNut();
  };

  // ------------------------------------------------------------------ TỰ CHIA Ô
  const LA_TU_DO = [['fix', 'Kính cố định'], ['quay:trai', 'Mở quay 1 cánh — lề trái'], ['quay:phai', 'Mở quay 1 cánh — lề phải'], ['quay2', 'Mở quay 2 cánh'], ['quay4', 'Mở quay 4 cánh'], ['hat', 'Mở hất'],
    ['lua:2', 'Lùa 2 cánh'], ['lua:3', 'Lùa 3 cánh'], ['lua:4', 'Lùa 4 cánh'], ['xep:2:2', 'Xếp trượt 2+2'], ['xep:3:1', 'Xếp trượt 3+1'], ['xep:3:3', 'Xếp trượt 3+3']];
  const maLa = (n) => n.kieu === 'quay' ? 'quay:' + (n.huong || 'trai') : n.kieu === 'lua' ? 'lua:' + (n.canh || 2) : n.kieu === 'xep' ? 'xep:' + n.xep_trai + ':' + n.xep_phai : n.kieu;
  const laTuMa = (v) => { const p = v.split(':'); if (p[0] === 'quay') return { kieu: 'quay', huong: p[1] }; if (p[0] === 'lua') return { kieu: 'lua', canh: Number(p[1]) }; if (p[0] === 'xep') return { kieu: 'xep', xep_trai: Number(p[1]), xep_phai: Number(p[2]) }; return { kieu: p[0] }; };
  /** Đổi cây tự chia rồi vẽ lại hình + lưu form */
  U.doiCay = function (cay, chon) {
    this.f.tu_do = M.chuanCay(cay);
    if (chon) this.chon_o = chon;
    ghi(KHO.f, this.f);
    this.kq = null; this.hoi = null;
    this.capNhatXem();
  };
  U.veTuDo = function (kh, chon) {
    const self = this, e = this.e, cay = this.f.tu_do;
    e.tudo.textContent = '';
    if (kh.loi.length || chon === null || chon < 0) {
      e.tudo.appendChild(h('div', { class: 'nho2', text: 'Sửa lỗi kích thước (bên phải) để chọn ô.' }));
      e.tudo.appendChild(h('div', { class: 'nuts' }, [h('button', { class: 'nut nho', text: 'Về 1 ô', onclick: () => self.doiCay({ kieu: 'fix' }, []) })]));
      return;
    }
    const duong = this.chon_o || [];
    const la = M.nutCay(cay, duong) || { kieu: 'fix' };
    const o = kh.o[chon];
    const cha = duong.length ? M.nutCay(cay, duong.slice(0, -1)) : null;
    const phan = cha ? cha.phan[duong[duong.length - 1]] : null;
    e.tudo.appendChild(h('div', { html: 'Bấm vào ô trên hình bên phải để chọn. Đang chọn <b class="cam">ô ' + (chon + 1) + '</b> — lọt lòng khoảng ' + M.ghi(Math.round(o.rong)) + ' × ' + M.ghi(Math.round(o.cao)) + '.' }));
    const kieu = h('select', { style: 'height:26px' }, LA_TU_DO.map((x) => h('option', { value: x[0], text: x[1] })));
    kieu.value = maLa(la);
    if (kieu.selectedIndex < 0) kieu.value = 'fix';
    kieu.addEventListener('change', () => self.doiCay(M.thayNut(cay, duong, laTuMa(kieu.value)), duong));
    e.tudo.appendChild(h('div', { class: 'hang', style: 'margin:6px 0 0' }, [h('label', { text: 'Kiểu ô' }), h('span', { class: 'o' }, [kieu])]));
    if (phan) {
      const dung = cha.chia === 'dung';
      const kt = h('input', { type: 'text', class: 'so', inputmode: 'decimal', placeholder: 'chia đều', value: phan.kt > 0 ? M.ghi(phan.kt) : '' });
      kt.addEventListener('change', () => {
        const c = JSON.parse(JSON.stringify(cay));
        const n = M.nutCay(c, duong.slice(0, -1));
        const v = M.so(kt.value);
        n.phan[duong[duong.length - 1]].kt = v > 0 ? v : 0;
        self.doiCay(c, duong);
      });
      e.tudo.appendChild(h('div', { class: 'hang' }, [h('label', { text: dung ? 'Rộng phần' : 'Cao phần' }), h('span', { class: 'vua' }, [kt]), h('span', { class: 'nho2 o', text: 'tính tới tim đố; để trống = chia đều phần còn lại' })]));
    }
    const nut = (t, f, tt) => h('button', Object.assign({ class: 'nut nho', text: t, onclick: f }, tt || {}));
    e.tudo.appendChild(h('div', { class: 'nuts' }, [
      nut('Chia đứng 2', () => self.doiCay(M.chiaO(cay, duong, 'dung', 2), duong.concat([0]))),
      nut('Chia đứng 3', () => self.doiCay(M.chiaO(cay, duong, 'dung', 3), duong.concat([0]))),
      nut('Chia ngang 2', () => self.doiCay(M.chiaO(cay, duong, 'ngang', 2), duong.concat([0]))),
      nut('Chia ngang 3', () => self.doiCay(M.chiaO(cay, duong, 'ngang', 3), duong.concat([0]))),
      nut('Gộp ô', () => self.doiCay(M.gopO(cay, duong), duong.slice(0, -1)), { disabled: !duong.length, title: 'Gộp các ô cùng tầng với ô đang chọn lại thành một ô' }),
    ]));
  };

  U.veNut = function () {
    const self = this, e = this.e;
    if (!e.viec) return;
    e.viec.textContent = '';
    const ban = !!this.ban;
    const loi = !this.kh || this.kh.loi.length > 0;
    if (this.sua) {
      const d = this.timDong(this.sua);
      e.viec.appendChild(h('button', { class: 'nut chinh', disabled: loi || ban, text: 'Cập nhật dòng ' + ((d && d.cau_hinh.ky_hieu) || '') + ' trong danh sách', onclick: () => self.capNhatDong() }));
      e.viec.appendChild(h('button', { class: 'nut', text: 'Thôi sửa', onclick: () => { self.sua = null; self.veNut(); } }));
    } else {
      e.viec.appendChild(h('button', { class: 'nut chinh', disabled: loi || ban, text: ban && this.ban.viec === 've' ? 'Đang vẽ…' : 'Vẽ vào WindoorCraft', onclick: () => self.bamVe() }));
      e.viec.appendChild(h('button', { class: 'nut luu-ngay', disabled: loi || ban, title: 'Vẽ bộ cửa này vào WindoorCraft, tự bấm Lưu lại vào đơn hàng và đồng bộ ngay sang Danh sách', text: ban && this.ban.viec === 'luu' ? 'Đang lưu…' : '💾 Vẽ & Lưu vào đơn', onclick: () => self.bamVeVaLuu() }));
      e.viec.appendChild(h('button', { class: 'nut', disabled: loi || ban, title: 'Thêm bộ cửa này vào danh sách công trình', text: '+ Danh sách', onclick: () => self.themVaoDs() }));
      e.viec.appendChild(h('button', { class: 'nut', disabled: loi || ban, title: 'Lưu cấu tạo đang nhập thành mẫu riêng của xưởng', text: 'Lưu mẫu', onclick: () => self.hoiLuuMau() }));
    }
    e.kq.textContent = '';
    if (this.hoi) e.kq.appendChild(this.veHoi(this.hoi));
    else if (this.kq) e.kq.appendChild(h('div', { class: 'tb ' + this.kq.loai, html: this.kq.html }, this.kq.nut ? [h('div', { class: 'nuts' }, this.kq.nut)] : []));
    if (e.lo_nhanh) {
      e.lo_nhanh.textContent = '';
      const ds_ve = (this.ds || []).filter((d) => !d.can_chon_mau);
      const con = ds_ve.filter((d) => d.trang_thai !== 'da_luu');
      if (this.ds && this.ds.length) {
        const strip = h('div', { class: 'lo-ds-mini' });
        this.ds.forEach((d) => {
          const c = d.cau_hinh;
          let svg = '';
          if (!d.can_chon_mau) { try { const kd = self.keHoach(self.cauHinhDong(d)); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 28, cao_max: 24, co_kt: false }); } catch (x) { svg = ''; } }
          strip.appendChild(h('div', { class: 'lo-item-mini', style: d.trang_thai === 'da_luu' ? 'border-color:#82c99b;background:#f4fbf6' : '', title: (c.ky_hieu || '') + ' · ' + M.moTa(c) + ' (' + M.ghi(c.rong) + '×' + M.ghi(c.cao) + ')' + (d.trang_thai === 'da_luu' ? ' — Đã lưu' : '') }, [
            svg ? h('span', { class: 'h-mini', html: svg }) : null,
            h('span', { html: '<b>' + esc(c.ky_hieu || c.ma_mau || '—') + '</b> ' + M.ghi(c.rong) + '×' + M.ghi(c.cao) + (c.so_luong > 1 ? ' ×' + c.so_luong : '') + (d.trang_thai === 'da_luu' ? ' ✓' : '') }),
          ]));
        });
        e.lo_nhanh.appendChild(h('div', { class: 'lo-nhanh' }, [
          h('div', { style: 'display:flex;align-items:center;gap:6px;justify-content:space-between;flex-wrap:wrap' }, [
            h('span', { html: '<b>Loạt cửa (' + ds_ve.length + ' bộ' + (con.length && con.length < ds_ve.length ? ' · ' + con.length + ' mới thêm' : '') + '):</b>' }),
            h('div', { style: 'display:flex;gap:4px' }, [
              h('button', { class: 'nut nho', disabled: ban, text: '+ Nhập nhanh loạt cửa', onclick: () => { self.doiThe('ds'); self.moThemLo(); } }),
              h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, title: 'Xuất bản vẽ kỹ thuật theo Khung tên riêng của xưởng (A4 Ngang)', text: '📐 Bản vẽ Khung tên', onclick: () => self.sanXuat('khung_ten') }),
            ]),
          ]),
          strip,
          ds_ve.length ? h('div', { class: 'viec', style: 'margin-top:5px' }, [
            h('button', { class: 'nut nho chinh', disabled: ban, title: 'Vẽ và lưu toàn bộ ' + ds_ve.length + ' bộ trong danh sách vào 1 đơn hàng', text: '⚡ Vẽ & lưu ngay cả loạt (' + ds_ve.length + ' bộ)', onclick: () => self.chayLoNgay(true) }),
            con.length && con.length < ds_ve.length ? h('button', { class: 'nut nho', disabled: ban, title: 'Chỉ vẽ tiếp ' + con.length + ' bộ mới thêm vào đơn đang mở', text: '+ Vẽ tiếp ' + con.length + ' bộ mới', onclick: () => self.chayLoNgay(false) }) : null,
            h('button', { class: 'nut nho', text: 'Xem danh sách', onclick: () => self.doiThe('ds') }),
          ]) : null,
        ]));
      } else {
        e.lo_nhanh.appendChild(h('div', { style: 'margin-top:6px;text-align:right' }, [
          h('button', { class: 'nut nho', disabled: ban, title: 'Nhập cùng lúc nhiều kích thước cửa rồi vẽ cả loạt 1 lần', text: '+ Nhập nhanh 1 loạt cửa (nhiều bộ)', onclick: () => { self.doiThe('ds'); self.moThemLo(); } }),
        ]));
      }
    }
  };
  U.veHoi = function (q) {
    const self = this;
    return h('div', { class: 'tb hoi' }, [
      h('div', { html: q.html }), q.o || null,
      h('div', { class: 'nuts' }, q.nut.map((n) => h('button', { class: 'nut nho' + (n.chinh ? ' chinh' : ''), text: n.ten, onclick: () => { self.hoi = null; n.lam(); self.veNut(); if (self.the === 'ds') self.veDs(); } }))),
    ]);
  };

  // ------------------------------------------------------------------ vẽ một bộ
  /** Vẽ xong thì đưa bản vẽ ra chỗ bảng này không che (chỉ đổi góc nhìn của WindoorCraft) */
  U.duaRaChoTrong = function () {
    if (!this.mo || !this.host || !this.e.bang) return false;
    try {
      const r = this.e.bang.getBoundingClientRect();
      const v = this.dr.vungTrong([{ left: r.left, right: r.right, top: r.top, bottom: r.bottom }], this.host);
      return v ? this.dr.canhVaoVung(v) : false;
    } catch (e) { return false; } // chỉ là góc nhìn — lỗi thì thôi, bản vẽ không ảnh hưởng
  };
  /** Đảm bảo đang ở trang Thiết kế: nếu đang ở Danh sách đơn hàng / Trang chủ… thì tự mở trang Thiết kế rồi đợi sẵn sàng */
  U.damBaoTrangVe = async function (viec, tham_so) {
    let ss = this.dr.sanSang();
    if (ss.ok) return true;
    const cc0 = this.dr.cc();
    if (cc0 && cc0.shapeManager && cc0.shapeManager.readonly) return false;
    this.ban = { viec: 've' };
    const tb = { loai: 'hoi', html: 'Đang tự mở trang Thiết kế của WindoorCraft để vẽ…' };
    if (this.the === 'ds') { this.kq_lo = tb; this.veDs(); }
    else { this.kq = tb; this.veNut(); }
    try {
      if (G.sessionStorage) G.sessionStorage.setItem('mnwd.tu_ve', JSON.stringify({ viec: viec || 'bamVe', tham_so: tham_so || null, luc: Date.now() }));
    } catch (e) { /* bỏ qua */ }
    this.dr.moThietKe();
    const t0 = Date.now(), toi_da = this.cho_trang_ve || 15000;
    let da_ep_url = false;
    while (Date.now() - t0 < toi_da) {
      await cho(120);
      ss = this.dr.sanSang();
      if (ss.ok) {
        const tt = this.dr.trangThai();
        if (tt && !tt.dang_tai) {
          try { if (G.sessionStorage) G.sessionStorage.removeItem('mnwd.tu_ve'); } catch (e) { /* bỏ qua */ }
          this.ban = null;
          this.napHeNhom(); this.napKinh(); this.nhip();
          return true;
        }
      }
      if (!da_ep_url && Date.now() - t0 > 2200 && G.location && /^https?:/i.test(G.location.protocol) && !/^\/draw\b/i.test(G.location.pathname || '')) {
        da_ep_url = true;
        G.location.href = '/draw?drawType=2';
        await cho(5000);
        return false;
      }
    }
    try { if (G.sessionStorage) G.sessionStorage.removeItem('mnwd.tu_ve'); } catch (e) { /* bỏ qua */ }
    this.ban = null;
    return this.dr.sanSang().ok;
  };
  U.bamVe = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('bamVe');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq = { loai: 'loi', html: esc(ss.ly_do) }; return this.veNut(); }
    const tt = this.dr.trangThai();
    let cua_toi = false;
    try { cua_toi = !!this.ban_ve_cua_toi && this.dr.cc().shapeManager.serialize() === this.ban_ve_cua_toi; } catch (e) { cua_toi = false; }
    if (tt.ma_bo) {
      this.hoi = { html: 'Đang mở bộ <b>' + esc(tt.ky_hieu || '') + '</b> đã lưu trong đơn #' + esc(tt.ma_don) + '. Anh muốn vẽ thế nào?', nut: [
        { ten: 'Vẽ bộ mới, thêm vào đơn này', chinh: true, lam: () => self.ve(self.f, 'moi') },
        { ten: 'Vẽ đè lên bộ đang mở', lam: () => self.ve(self.f, 'de') },
        { ten: 'Thôi', lam: () => {} },
      ] };
      return this.veNut();
    }
    if (!tt.trong && !cua_toi) {
      this.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ bị xoá.', nut: [{ ten: 'Xoá và vẽ', chinh: true, lam: () => self.ve(self.f, 'moi') }, { ten: 'Thôi', lam: () => {} }] };
      return this.veNut();
    }
    return this.ve(this.f, 'moi');
  };
  /** Vẽ cấu hình `f`. Trả về kết quả của driver hoặc null nếu lỗi (đã hiện lỗi). */
  U.ve = async function (f, che_do, im) {
    const self = this;
    const kh = this.keHoach(f);
    if (kh.loi.length) { this.kq = { loai: 'loi', html: esc(kh.loi[0]) }; this.veNut(); return null; }
    this.ban = { viec: 've' }; this.kq = null; this.hoi = null; this.veNut();
    let r = null;
    try {
      r = await this.dr.ve(kh, { che_do: che_do });
      this.duaRaChoTrong();
      this.dr.dienThongTin({ ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu });
      try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
      try { this.anh_ve_cuoi = this.dr.chupHinh(); if (this.sua && this.anh_ve_cuoi) this.anh[this.sua] = this.anh_ve_cuoi; } catch (e) { this.anh_ve_cuoi = ''; }
      if (f.he_nhom && f.ma_mau) { this.cd.he_nhom_theo_mau[f.ma_mau] = f.he_nhom; ghi(KHO.cd, this.cd); }
      const dc = r.doi_chieu;
      const gt = (v) => (typeof v === 'number' ? M.ghi(v) : esc(v === undefined || v === null || v === '' ? '(trống)' : v));
      const sai = dc.muc.filter((m) => !m.ok).map((m) => esc(m.ten) + ': cần ' + gt(m.can) + ', vẽ ra ' + gt(m.co));
      const cb = r.canh_bao.map(esc);
      let html = (dc.dung && !cb.length ? '✓ ' : '') + 'Đã vẽ <b>' + esc(f.ky_hieu || M.moTa(f)) + '</b> ' + M.ghi(kh.rong) + ' × ' + M.ghi(kh.cao) + ' — ' + r.do + ' đố, ' + r.canh + ' cánh' + (r.doi_he && r.doi_he.doi ? ', đã đổi hệ nhôm' : '') + (r.kinh && r.kinh.ten ? ', kính ' + esc(r.kinh.ten) : '') + '.';
      html += dc.dung ? ' Đối chiếu với bản vẽ: khớp.' : '<br><b>Đối chiếu không khớp:</b> ' + sai.join('; ') + '.';
      if (cb.length) html += '<ul><li>' + cb.join('</li><li>') + '</li></ul>';
      if (!im) this.kq = { loai: dc.dung && !cb.length ? 'tot' : 'cb', html: html, nut: [
        h('button', { class: 'nut nho luu-ngay', title: 'Lưu ngay bộ cửa vừa vẽ vào đơn hàng WindoorCraft và đồng bộ sang Danh sách', text: '💾 Lưu vào đơn WindoorCraft (+ Danh sách)', onclick: () => self.luuBoDangVe() }),
        h('button', { class: 'nut nho', text: 'Hoàn tác lần vẽ này', onclick: () => { self.dr.hoanTac(); self.ban_ve_cua_toi = ''; self.kq = { loai: 'hoi', html: 'Đã bỏ lần vẽ vừa rồi.' }; self.veNut(); } }),
      ] };
    } catch (e) {
      r = null;
      this.kq = { loai: 'loi', html: '<b>Không vẽ được:</b> ' + esc(e && e.message ? e.message : e) };
      this.loi_cuoi = e && e.message ? e.message : String(e);
    }
    this.ban = null;
    this.nhip();
    if (r && !im) this.capNhatXem(); else this.veNut(); // vẽ xong: làm mới dòng "đã nhớ hệ nhôm", hệ đang chọn…
    if (r && !im) this.giaSauVe();
    return r;
  };
  /** Đồng bộ bộ cửa vừa lưu trên WindoorCraft (`l = {ma_bo, ma_don}`) vào `this.ds` */
  U._dongBoBoVuaLuu = function (f_goc, l, g, r, anh) {
    const f = JSON.parse(JSON.stringify(f_goc || this.f));
    const tu_dong = !String(f.ky_hieu || '').trim();
    if (tu_dong) f.ky_hieu = (this.tt && this.tt.ky_hieu) || this.kyHieuTuDong(f.loai);
    const kh_in = String(f.ky_hieu || '').trim().toUpperCase();
    let d = (this.sua && this.timDong(this.sua))
      || (l && l.ma_bo && this.ds.filter((x) => String(x.ma_bo || '') === String(l.ma_bo))[0])
      || (this._vua_them_id && this.timDong(this._vua_them_id))
      || (kh_in && this.ds.filter((x) => x.trang_thai !== 'da_luu' && !x.can_chon_mau && String((x.cau_hinh && x.cau_hinh.ky_hieu) || '').trim().toUpperCase() === kh_in)[0])
      || null;
    if (!d) {
      d = { id: this._idMoi(), cau_hinh: f, trang_thai: 'da_luu' };
      this.ds.push(d);
    } else {
      d.cau_hinh = f;
      delete d.can_chon_mau;
    }
    d.trang_thai = 'da_luu';
    d.ma_bo = (l && l.ma_bo) || '';
    d.ma_don = (l && l.ma_don) || '';
    d.loi = (r && r.canh_bao && r.canh_bao.length) ? r.canh_bao.join('; ') : '';
    if (g) d.gia = this._goiGia(g, r);
    else if (!d.gia && M.uocTinhBo) {
      const ten_he = this.tenHe(f.he_nhom) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      d.gia = M.uocTinhBo(f, this.cd, ten_he);
    }
    if (anh || this.anh_ve_cuoi) this.anh[d.id] = anh || this.anh_ve_cuoi;
    this._vua_them_id = null;
    this.dang_mo = null;
    this.luuDs();
    this.demDs();
    if (!tu_dong) {
      const ke = M.kyHieuKe(f.ky_hieu);
      if (ke && ke !== f.ky_hieu) { this.f.ky_hieu = ke; if (this.e.ky_hieu) this.e.ky_hieu.value = ke; ghi(KHO.f, this.f); }
    }
    return d;
  };
  /** 1-Click: Vẽ vào WindoorCraft + Lưu ngay vào Đơn hàng + Đồng bộ sang Danh sách */
  U.bamVeVaLuu = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('bamVeVaLuu');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq = { loai: 'loi', html: esc(ss.ly_do) }; return this.veNut(); }
    const tt = this.dr.trangThai();
    let cua_toi = false;
    try { cua_toi = !!this.ban_ve_cua_toi && this.dr.cc().shapeManager.serialize() === this.ban_ve_cua_toi; } catch (e) { cua_toi = false; }
    if (tt.ma_bo) {
      this.hoi = { html: 'Đang mở bộ <b>' + esc(tt.ky_hieu || '') + '</b> đã lưu trong đơn <b>#' + esc(tt.ma_don) + '</b>. Anh muốn lưu thế nào?', nut: [
        { ten: 'Thêm bộ mới vào đơn #' + tt.ma_don, chinh: true, lam: () => self._thucHienVeVaLuu('moi', false) },
        { ten: 'Tạo đơn hàng mới', lam: () => self._thucHienVeVaLuu('moi', true) },
        { ten: 'Ghi đè lên bộ đang mở', lam: () => self._thucHienVeVaLuu('de', false) },
        { ten: 'Thôi', lam: () => {} },
      ] };
      return this.veNut();
    }
    if (!tt.trong && !cua_toi) {
      this.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ bị xoá để vẽ và lưu bộ mới.', nut: [
        { ten: 'Xoá, vẽ & lưu', chinh: true, lam: () => self._thucHienVeVaLuu('moi', false) },
        { ten: 'Thôi', lam: () => {} },
      ] };
      return this.veNut();
    }
    return this._thucHienVeVaLuu('moi', false);
  };
  U._thucHienVeVaLuu = async function (che_do, don_moi) {
    const self = this;
    const f = JSON.parse(JSON.stringify(this.f));
    if (!String(f.ky_hieu || '').trim()) {
      f.ky_hieu = this.kyHieuTuDong(f.loai);
      this.f.ky_hieu = f.ky_hieu;
      if (this.e.ky_hieu) this.e.ky_hieu.value = f.ky_hieu;
    }
    if (don_moi) {
      this.ban = { viec: 'luu' }; this.veNut();
      try { await this.dr.donMoi(); } catch (e) { this.ban = null; this.kq = { loai: 'loi', html: esc(e && e.message ? e.message : e) }; return this.veNut(); }
      this.ban = null;
    }
    const r = await this.ve(f, che_do, true);
    if (!r) return null;
    if (!r.doi_chieu.dung) {
      this.kq = { loai: 'cb', html: 'Đã vẽ nhưng đối chiếu chưa khớp hoàn toàn — anh kiểm tra trên màn hình rồi bấm nút bên dưới để lưu vào đơn:', nut: [
        h('button', { class: 'nut nho luu-ngay', text: '💾 Vẫn lưu vào đơn WindoorCraft', onclick: () => self.luuBoDangVe(f, r) }),
      ] };
      this.veNut();
      return null;
    }
    return this.luuBoDangVe(f, r);
  };
  /** Lưu bộ cửa đang mở trên khung vẽ vào đơn hàng WindoorCraft và đồng bộ ngay sang Danh sách */
  U.luuBoDangVe = async function (f_in, r_in) {
    const self = this;
    const f = JSON.parse(JSON.stringify(f_in || this.f));
    if (!String(f.ky_hieu || '').trim()) f.ky_hieu = (this.tt && this.tt.ky_hieu) || this.kyHieuTuDong(f.loai);
    this.ban = { viec: 'luu' };
    this.kq = { loai: 'hoi', html: '⏳ Đang lưu bộ <b>' + esc(f.ky_hieu) + '</b> vào đơn hàng WindoorCraft…' };
    this.veNut();
    try {
      let g = this.gia_ve || null;
      if (!g) { try { g = await this.dr.tinhGia(); this.gia_ve = g; } catch (e) { g = null; } }
      const tt_ = { ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu };
      const l = await this.dr.luu({ thong_tin: tt_ });
      this.duaRaChoTrong();
      try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
      const d = this._dongBoBoVuaLuu(f, l, g, r_in, this.anh_ve_cuoi || this.dr.chupHinh());
      this.ban = null;
      this.nhip();
      const da_luu_n = this.ds.filter((x) => x.trang_thai === 'da_luu').length;
      this.kq = {
        loai: 'tot',
        html: '✅ Đã vẽ &amp; lưu bộ <b>' + esc(d.cau_hinh.ky_hieu) + '</b> (' + M.ghi(d.cau_hinh.rong) + ' × ' + M.ghi(d.cau_hinh.cao) + ')' +
          (l.ma_don ? ' vào Đơn hàng WindoorCraft <b>#' + esc(l.ma_don) + '</b>' : '') +
          ' · Đã đồng bộ sang <b>Danh sách</b> (' + da_luu_n + '/' + this.ds.length + ' bộ đã lưu).' +
          (d.gia && d.gia.tong ? '<br>💰 Thành tiền: <b>' + M.tien(d.gia.tong) + ' đ</b>' : ''),
        nut: [
          h('button', { class: 'nut nho chinh', text: '📄 Mở Báo giá (có hình)', onclick: () => self.moBaoGia() }),
          h('button', { class: 'nut nho', text: '📋 Copy Zalo + Link', onclick: () => { self.doiThe('ds'); self.copyZaloNhanh(); } }),
          l.ma_don ? h('button', { class: 'nut nho', text: '↗ Mở đơn #' + l.ma_don, onclick: () => self.dr.moDon(l.ma_don) }) : null,
          h('button', { class: 'nut nho', text: 'Xem Danh sách (' + this.ds.length + ')', onclick: () => self.doiThe('ds') }),
        ].filter(Boolean),
      };
      this.veNut();
      return l;
    } catch (e) {
      this.ban = null;
      this.kq = { loai: 'loi', html: '<b>Chưa lưu được vào WindoorCraft:</b> ' + esc(e && e.message ? e.message : e) };
      this.veNut();
      return null;
    }
  };
  /** Vẽ một bộ xong → hỏi WindoorCraft giá của bộ đó (không lưu) rồi hiện dưới kết quả vẽ */
  U.giaSauVe = async function () {
    const kq = this.kq;
    if (!kq) return;
    const self = this;
    const o = h('div', { class: 'gia', html: 'Đang tính giá theo bảng giá WindoorCraft…' });
    kq.nut = (kq.nut || []).concat([o]);
    this.veNut();
    try {
      const g = await this.dr.tinhGia();
      if (this.kq !== kq) return; // người dùng đã làm việc khác
      this.gia_ve = g;
      M.ghiMaDaGap(this.cd.gia_von, g.von); ghi(KHO.cd, this.cd);
      const lai = this.chuLai({ tong: g.tong, von: g.von });
      o.innerHTML = 'Giá theo WindoorCraft: <b>' + M.tien(g.tong) + ' đ</b> · ' + g.so_luong + ' bộ · ' + String(g.dien_tich).replace('.', ',') + ' m²' + (g.dien_tich > 0 ? ' · ' + M.tien(g.tong / g.dien_tich) + ' đ/m²' : '') + (lai ? '<br>' + lai : '') + (g.chua_loi_nhuan ? '<br><span style="color:#8a2219">Hệ nhôm có đặt % lợi nhuận — số trên chưa cộng phần đó.</span>' : '');
      const ct = h('details', { class: 'ct-gia' }, [h('summary', { text: 'Chi tiết ' + g.dong.length + ' dòng giá' }), h('table', null, [h('tbody', null, g.dong.map((x) => h('tr', null, [h('td', { text: x.ten }), h('td', { class: 's', text: M.tien(x.don_gia) + ' × ' + String(x.sl).replace('.', ',') }), h('td', { class: 's', text: M.tien(x.thanh_tien) })])))])]);
      o.appendChild(ct);
    } catch (e) {
      if (this.kq !== kq) return;
      o.textContent = 'Chưa tính được giá: ' + (e && e.message ? e.message : e);
    }
  };

  // ------------------------------------------------------------------ mẫu riêng của xưởng
  U.hoiLuuMau = function () {
    const self = this, f = this.f;
    const ma = h('input', { type: 'text', placeholder: 'Mã, vd X1', style: 'width:90px', value: '' });
    const ten = h('input', { type: 'text', placeholder: 'Tên mẫu', value: M.moTa(f) });
    this.hoi = { html: 'Lưu cấu tạo đang nhập thành <b>mẫu của xưởng</b> (kèm kích thước ' + M.ghi(f.rong) + ' × ' + M.ghi(f.cao) + ' làm mặc định):', o: h('div', { class: 'hang', style: 'margin:6px 0 0' }, [ma, ten]), nut: [
      { ten: 'Lưu mẫu', chinh: true, lam: () => {
        const m = ma.value.trim().toUpperCase().replace(/\s+/g, '');
        if (!m) { self.kq = { loai: 'loi', html: 'Chưa nhập mã mẫu.' }; return; }
        if (M.MAU.some((x) => x.ma === m)) { self.kq = { loai: 'loi', html: 'Mã ' + esc(m) + ' trùng mẫu có sẵn — chọn mã khác.' }; return; }
        const x = { ma: m, nhom: f.loai, rieng: true, ten: ten.value.trim() || M.moTa(f), rong: f.rong, cao: f.cao, cau_hinh: { chinh: f.chinh, tren: f.tren, duoi: f.duoi, trai: f.trai, phai: f.phai, mo: f.mo, do_suot: f.do_suot, khung: f.khung, tu_do: f.tu_do || null } };
        self.cd.mau_rieng = (self.cd.mau_rieng || []).filter((y) => y.ma !== m).concat([x]);
        if (f.he_nhom) self.cd.he_nhom_theo_mau[m] = f.he_nhom;
        ghi(KHO.cd, self.cd);
        self.f.ma_mau = m; self.f.ten = x.ten; self.nhom = 'rieng'; self.veNhomMau();
        self.kq = { loai: 'tot', html: 'Đã lưu mẫu <b>' + esc(m) + '</b> — nằm trong nhóm "Mẫu của xưởng".' };
      } }, { ten: 'Thôi', lam: () => {} }] };
    this.veNut();
  };

  // ------------------------------------------------------------------ THẺ DANH SÁCH
  U.luuDs = function () { ghi(KHO.ds, this.ds); };
  U.timDong = function (id) { return this.ds.filter((d) => d.id === id)[0] || null; };
  U.demDs = function () {
    const b = this.e.the.children[1];
    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu').length;
    b.textContent = 'Danh sách' + (this.ds.length ? ' · ' + (con ? con + '/' : '') + this.ds.length : '');
  };
  U._idMoi = function () { this._id += 1; return 'd' + Date.now().toString(36) + this._id; };
  U.kyHieuTuDong = function (loai) {
    const tien = loai === 'cua_so' ? 'S' : loai === 'vach' ? 'V' : 'D';
    const da_co = {};
    (this.ds || []).forEach((d) => { if (d.cau_hinh && d.cau_hinh.ky_hieu) da_co[String(d.cau_hinh.ky_hieu).toUpperCase()] = 1; });
    let n = 1;
    while (da_co[tien + n] || da_co[tien + (n < 10 ? '0' + n : n)]) n += 1;
    return tien + n;
  };
  U.themVaoDs = function () {
    const self = this;
    const f = JSON.parse(JSON.stringify(this.f));
    const tu_dong = !String(f.ky_hieu || '').trim();
    if (tu_dong) f.ky_hieu = this.kyHieuTuDong(f.loai);
    const id = this._idMoi();
    if (this.anh_ve_cuoi) this.anh[id] = this.anh_ve_cuoi;
    this.ds.push({ id: id, cau_hinh: f, trang_thai: 'cho' });
    this._vua_them_id = id;
    this.luuDs(); this.demDs();
    this.kq = {
      loai: 'tot',
      html: 'Đã thêm <b>' + esc(f.ky_hieu || M.moTa(f)) + '</b> (' + M.ghi(f.rong) + '×' + M.ghi(f.cao) + ') vào loạt cửa (' + this.ds.length + ' dòng).',
      nut: [
        h('button', { class: 'nut nho luu-ngay', title: 'Tự động vẽ và lưu toàn bộ danh sách vào đơn hàng trên WindoorCraft', text: '⚡ Lưu cả loạt (' + this.ds.length + ' bộ) vào đơn WindoorCraft', onclick: () => self.chayLoNgay(false) }),
        h('button', { class: 'nut nho', text: 'Xem Danh sách', onclick: () => self.doiThe('ds') }),
      ],
    };
    if (!tu_dong) {
      const ke = M.kyHieuKe(f.ky_hieu);
      if (ke && ke !== f.ky_hieu) { this.f.ky_hieu = ke; this.e.ky_hieu.value = ke; ghi(KHO.f, this.f); }
    }
    this.veNut();
  };
  U.capNhatDong = function () {
    const d = this.timDong(this.sua);
    if (d) { d.cau_hinh = JSON.parse(JSON.stringify(this.f)); if (d.trang_thai !== 'da_luu') d.trang_thai = 'cho'; d.loi = ''; delete d.can_chon_mau; delete d.gia; delete this.anh[d.id]; this.luuDs(); }
    this.sua = null;
    this.kq = { loai: 'tot', html: 'Đã cập nhật dòng trong danh sách.' };
    this.doiThe('ds');
  };
  /** Hệ nhôm sẽ dùng cho một dòng: gán riêng → nhớ theo mẫu → null (hệ đang chọn) */
  U.heCuaDong = function (d) { return d.cau_hinh.he_nhom || this.cd.he_nhom_theo_mau[d.cau_hinh.ma_mau] || null; };
  U.tenHe = function (id) { const p = (this.he || []).filter((x) => Number(x.id) === Number(id))[0]; return p ? p.ten : ''; };

  /** Thanh trạng thái & nút đồng bộ 2 chiều với Đơn hàng WindoorCraft ở đầu thẻ Danh sách */
  U.veThanhDonWc = function (ban) {
    const self = this;
    let tt = null;
    try { tt = this.dr.sanSang().ok ? this.dr.trangThai() : this.tt; } catch (e) { tt = this.tt; }
    const ma_don_wc = (tt && tt.ma_don) || '';
    let ds_bo_wc = [];
    try { ds_bo_wc = ma_don_wc ? this.dr.dsBoCuaDon(ma_don_wc) : []; } catch (e) { ds_bo_wc = []; }
    const ds_ve = (this.ds || []).filter((d) => !d.can_chon_mau);
    const da_luu = ds_ve.filter((d) => d.trang_thai === 'da_luu');
    const con = ds_ve.filter((d) => d.trang_thai !== 'da_luu');
    const ds_ma_don = Array.from(new Set(da_luu.map((d) => d.ma_don).filter(Boolean)));
    const ma_don_hien = ma_don_wc || (ds_ma_don.length ? ds_ma_don[ds_ma_don.length - 1] : '');
    const bo_wc_chua_co = ds_bo_wc.filter((b) => !this.ds.some((d) => String(d.ma_bo || '') === String(b.id)));
    const co_ban_ve_tay = !!(tt && !tt.trong && !tt.ma_bo && !this.ds.length);

    if (!this.ds.length) {
      if (!ds_bo_wc.length && !co_ban_ve_tay) return null;
      return h('div', { class: 'thanh-don-wc chua-luu' }, [
        h('span', { html: ds_bo_wc.length
          ? '📦 <b>Đơn hàng WindoorCraft #' + esc(ma_don_wc) + '</b> đang mở có <b>' + ds_bo_wc.length + ' bộ cửa</b> trên phần mềm.'
          : '📐 Đang có <b>1 bộ cửa (' + esc(tt.ky_hieu || 'C1') + ')</b> trên khung vẽ WindoorCraft.' }),
        h('div', { class: 'nuts-don' }, [
          h('button', { class: 'nut nho chinh', disabled: ban, text: ds_bo_wc.length ? '📥 Đồng bộ ' + ds_bo_wc.length + ' bộ từ đơn #' + ma_don_wc + ' về Danh sách' : '📥 Lấy bộ cửa đang vẽ về Danh sách', onclick: () => self.dongBoTuWindoor() }),
        ]),
      ]);
    }

    if (con.length > 0) {
      const chu = ma_don_hien
        ? '🔄 <b>Đơn WindoorCraft #' + esc(ma_don_hien) + ':</b> Đã lưu <b>' + da_luu.length + '/' + ds_ve.length + '</b> bộ · Còn <b style="color:#b45309">' + con.length + ' bộ chưa lưu</b> vào đơn'
        : '⚠️ <b>Chưa đồng bộ đơn WindoorCraft:</b> Có <b>' + con.length + ' bộ cửa</b> trong danh sách chưa tạo/lưu đơn trên phần mềm';
      return h('div', { class: 'thanh-don-wc chua-luu' }, [
        h('span', { html: chu }),
        h('div', { class: 'nuts-don' }, [
          ma_don_hien && da_luu.length > 0
            ? h('button', { class: 'nut nho luu-ngay', disabled: ban, title: 'Vẽ và lưu tiếp các bộ cửa mới thêm vào đơn #' + ma_don_hien, text: '💾 Lưu tiếp ' + con.length + ' bộ vào đơn #' + ma_don_hien, onclick: () => self.chayLoNgay(false) })
            : h('button', { class: 'nut nho luu-ngay', disabled: ban, title: 'Tự động tạo đơn hàng trên WindoorCraft và vẽ lưu toàn bộ ' + ds_ve.length + ' bộ cửa', text: '⚡ Tạo đơn & Lưu ngay ' + ds_ve.length + ' bộ lên WindoorCraft', onclick: () => self.chayLoNgay(true) }),
          ma_don_hien && da_luu.length > 0
            ? h('button', { class: 'nut nho', disabled: ban, title: 'Tạo một đơn hàng mới hoàn toàn trên WindoorCraft cho cả ' + ds_ve.length + ' bộ', text: '🆕 Tạo đơn mới (' + ds_ve.length + ' bộ)', onclick: () => self.chayLoNgay(true, true) })
            : null,
          bo_wc_chua_co.length > 0
            ? h('button', { class: 'nut nho', disabled: ban, title: 'Lấy thêm ' + bo_wc_chua_co.length + ' bộ cửa có sẵn trong đơn #' + ma_don_wc + ' trên WindoorCraft về Danh sách', text: '📥 Hút ' + bo_wc_chua_co.length + ' bộ từ đơn #' + ma_don_wc, onclick: () => self.dongBoTuWindoor() })
            : null,
          ma_don_hien ? h('button', { class: 'nut nho', disabled: ban, text: '↗ Mở đơn #' + ma_don_hien, onclick: () => self.dr.moDon(ma_don_hien) }) : null,
        ].filter(Boolean)),
      ]);
    }

    return h('div', { class: 'thanh-don-wc da-luu' }, [
      h('span', { html: '✅ <b>Đã đồng bộ Đơn hàng WindoorCraft' + (ma_don_hien ? ' #' + esc(ma_don_hien) : '') + ':</b> Đủ <b>' + da_luu.length + ' bộ cửa</b> đã lưu trên phần mềm' + (bo_wc_chua_co.length ? ' · <b>+' + bo_wc_chua_co.length + ' bộ</b> trên WindoorCraft chưa lấy về' : '') }),
      h('div', { class: 'nuts-don' }, [
        bo_wc_chua_co.length > 0
          ? h('button', { class: 'nut nho chinh', disabled: ban, text: '📥 Hút thêm ' + bo_wc_chua_co.length + ' bộ từ đơn #' + ma_don_wc, onclick: () => self.dongBoTuWindoor() })
          : null,
        ma_don_hien ? h('button', { class: 'nut nho', disabled: ban, text: '↗ Mở đơn #' + ma_don_hien, onclick: () => self.dr.moDon(ma_don_hien) }) : null,
        h('button', { class: 'nut nho', disabled: ban, title: 'Vẽ và lưu lại toàn bộ danh sách sang một đơn hàng mới trên WindoorCraft', text: '🆕 Lưu sang đơn mới', onclick: () => self.chayLoNgay(true, true) }),
      ].filter(Boolean)),
    ]);
  };
  /** Đồng bộ (hút) các bộ cửa từ đơn hàng đang mở trên WindoorCraft (hoặc bản vẽ đang mở) về Danh sách */
  U.dongBoTuWindoor = async function () {
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('dongBoTuWindoor');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    const tt = this.dr.trangThai();
    const ma_don = (tt && tt.ma_don) || '';
    const ds_bo = ma_don ? this.dr.dsBoCuaDon(ma_don) : [];
    this.kq_lo = null; this.hoi = null;

    // Trường hợp chưa lưu đơn nhưng trên khung vẽ đang có bộ cửa
    if (!ds_bo.length) {
      const info = typeof this.dr.docBanVeHienTai === 'function' ? this.dr.docBanVeHienTai(this.cd) : null;
      if (!info) {
        this.kq_lo = { loai: 'cb', html: 'Trên WindoorCraft hiện chưa có đơn hàng hay bản vẽ nào đang mở để đồng bộ.' };
        return this.veDs();
      }
      let g = null;
      try { g = this._goiGia(await this.dr.tinhGia(), { kinh: { ten: info.kinh } }); } catch (e) { g = null; }
      if (!g && M.uocTinhBo) g = M.uocTinhBo(info.cau_hinh, this.cd, info.ten_he);
      const id = this._idMoi();
      if (info.anh) this.anh[id] = info.anh;
      this.ds.push({
        id: id,
        cau_hinh: info.cau_hinh,
        trang_thai: info.ma_bo ? 'da_luu' : 'da_ve',
        ma_bo: info.ma_bo || '',
        ma_don: info.ma_don || '',
        gia: g,
      });
      this.dang_mo = info.ma_bo ? null : id;
      this.luuDs(); this.demDs();
      this.kq_lo = { loai: 'tot', html: '📥 Đã lấy bộ <b>' + esc(info.ky_hieu) + '</b> (' + M.ghi(info.rong) + ' × ' + M.ghi(info.cao) + ') từ khung vẽ WindoorCraft vào Danh sách.' };
      return this.veDs();
    }

    const bo_dau = (tt && tt.ma_bo) || '';
    this.lo = { i: 0, tong: ds_bo.length, dung: false, ten: '', viec: 'dong_bo' };
    let them = 0, cap_nhat = 0;
    try {
      for (let i = 0; i < ds_bo.length; i++) {
        if (this.lo.dung) break;
        const b = ds_bo[i];
        this.lo.i = i; this.lo.ten = b.ky_hieu || ('Bộ #' + b.id);
        this.veDs();
        if (typeof this.dr.moBoTrongDon === 'function') await this.dr.moBoTrongDon(b.id, ma_don);
        const info = typeof this.dr.docBanVeHienTai === 'function' ? this.dr.docBanVeHienTai(this.cd) : null;
        let d = this.ds.filter((x) => String(x.ma_bo || '') === String(b.id))[0]
          || this.ds.filter((x) => !x.ma_bo && String((x.cau_hinh && x.cau_hinh.ky_hieu) || '').toUpperCase() === String(b.ky_hieu || '').toUpperCase())[0]
          || null;
        const cau_hinh = info ? info.cau_hinh : M.chuanHoa({ ma_mau: 'D2Q', loai: 'cua_di', rong: 1200, cao: 2200, ky_hieu: b.ky_hieu, so_luong: b.so_luong }, this.cd);
        cau_hinh.ky_hieu = b.ky_hieu || cau_hinh.ky_hieu;
        cau_hinh.so_luong = b.so_luong || cau_hinh.so_luong || 1;
        let g = null;
        try { g = this._goiGia(await this.dr.tinhGia(), { kinh: { ten: cau_hinh.kinh } }); } catch (e) { g = null; }
        if (!g && M.uocTinhBo) g = M.uocTinhBo(cau_hinh, this.cd, (info && info.ten_he) || '');
        if (!d) {
          d = { id: this._idMoi(), cau_hinh: cau_hinh, trang_thai: 'da_luu', ma_bo: String(b.id), ma_don: String(ma_don), gia: g };
          this.ds.push(d);
          them += 1;
        } else {
          d.cau_hinh = cau_hinh;
          d.trang_thai = 'da_luu';
          d.ma_bo = String(b.id);
          d.ma_don = String(ma_don);
          if (g) d.gia = g;
          delete d.can_chon_mau;
          cap_nhat += 1;
        }
        if (info && info.anh) this.anh[d.id] = info.anh;
      }
      if (bo_dau && typeof this.dr.moBoTrongDon === 'function') await this.dr.moBoTrongDon(bo_dau, ma_don);
    } finally {
      this.lo = null;
    }
    this.luuDs(); this.demDs(); this.nhip();
    this.kq_lo = {
      loai: 'tot',
      html: '✅ Đã đồng bộ <b>' + (them + cap_nhat) + ' bộ cửa</b> từ Đơn hàng WindoorCraft <b>#' + esc(ma_don) + '</b> về Danh sách' + (them ? ' (thêm mới ' + them + ' bộ)' : '') + (cap_nhat ? ' (cập nhật ' + cap_nhat + ' bộ)' : '') + '.',
      nut: this.nutSauLuu(ma_don),
    };
    return this.veDs();
  };
  U.dungDs = function () { this.demDs(); };
  /** Thanh nhập nhanh Khách hàng · Công trình & Quản lý Tủ đơn đã lưu ngay trên thẻ Danh sách */
  U.veThanhKhachDs = function (ban) {
    const self = this;
    this.tu_don = doc(KHO.tu_don, []) || [];
    const o_kh = h('input', { type: 'text', class: 'o-khach-ds', value: this.cd.bao_gia_khach || '', placeholder: 'Tên khách / SĐT…', title: 'Nhập tên khách hàng hoặc SĐT (tự động đưa vào Báo giá, Tin nhắn Zalo, Bản vẽ & Phiếu giao)' });
    o_kh.addEventListener('change', () => { self.cd.bao_gia_khach = o_kh.value.trim(); ghi(KHO.cd, self.cd); });
    const o_ct = h('input', { type: 'text', class: 'o-ct-ds', value: this.cd.bao_gia_cong_trinh || '', placeholder: 'Công trình / Địa chỉ…', title: 'Nhập tên công trình hoặc địa chỉ lắp đặt' });
    o_ct.addEventListener('change', () => { self.cd.bao_gia_cong_trinh = o_ct.value.trim(); ghi(KHO.cd, self.cd); });
    return h('div', { class: 'thanh-khach-ds' }, [
      h('div', { class: 'o-khach-wrap' }, [h('b', { text: '👤 Khách:' }), o_kh]),
      h('div', { class: 'o-khach-wrap' }, [h('b', { text: '🏗 Công trình:' }), o_ct]),
      h('button', { class: 'nut nho', disabled: ban || !this.ds.length, title: 'Lưu danh sách cửa & thông tin khách hàng hiện tại vào Tủ đơn để mở lại bất cứ lúc nào', text: '💾 Cất vào Tủ đơn', onclick: () => { self.cd.bao_gia_khach = o_kh.value.trim(); self.cd.bao_gia_cong_trinh = o_ct.value.trim(); ghi(KHO.cd, self.cd); self.luuVaoTuDon(false); } }),
      h('button', { class: 'nut nho', disabled: ban, style: this._mo_tu_don ? 'background:#17365d;color:#fff;border-color:#17365d' : '', title: 'Mở Tủ đơn chứa các báo giá / đơn hàng khách đã lưu trên máy', text: '📂 Tủ đơn (' + this.tu_don.length + ')', onclick: () => { self._mo_tu_don = !self._mo_tu_don; self.veDs(); } }),
      h('button', { class: 'nut nho', disabled: ban || (!this.ds.length && !this.cd.bao_gia_khach && !this.cd.bao_gia_cong_trinh), title: 'Tự động cất đơn đang làm vào Tủ đơn (nếu có cửa) và mở danh sách trống để báo giá cho khách mới', text: '🆕 Đơn khách mới', onclick: () => { self.cd.bao_gia_khach = o_kh.value.trim(); self.cd.bao_gia_cong_trinh = o_ct.value.trim(); ghi(KHO.cd, self.cd); self.donKhachMoi(); } }),
    ]);
  };
  /** Lưu danh sách cửa hiện tại vào Tủ đơn (localStorage mnwd.tudon) */
  U.luuVaoTuDon = function (im) {
    if (!this.ds || !this.ds.length) return null;
    const self = this;
    this.tu_don = doc(KHO.tu_don, []) || [];
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
    });
    const bgia = M.bangBaoGia(this.ds, this.cd.bao_gia, this.cd);
    const ma_don = Array.from(new Set(this.ds.map((d) => d.ma_don).filter(Boolean)))[0] || (this.tt && this.tt.ma_don) || '';
    const khach = (this.cd.bao_gia_khach || '').trim() || (ma_don ? ('Đơn #' + ma_don) : ('Khách ngày ' + new Date().toLocaleDateString('vi-VN')));
    const cong_trinh = (this.cd.bao_gia_cong_trinh || '').trim();
    const id_tim = this._ma_tu_don || (ma_don ? ('wc_' + ma_don) : '');
    let muc = this.tu_don.filter((x) => (id_tim && x.id === id_tim) || (ma_don && x.ma_don === ma_don) || (x.khach === khach && x.cong_trinh === cong_trinh))[0] || null;
    const ban_sao = JSON.parse(JSON.stringify(this.ds));
    if (!muc) {
      muc = { id: id_tim || ('td_' + Date.now().toString(36)), tao_luc: Date.now() };
      this.tu_don.unshift(muc);
    }
    muc.khach = khach;
    muc.cong_trinh = cong_trinh;
    muc.ma_don = String(ma_don || '');
    muc.so_dong = this.ds.length;
    muc.so_bo = bgia.so_bo || this.ds.reduce((a, d) => a + ((d.cau_hinh && d.cau_hinh.so_luong) || 1), 0);
    muc.dien_tich = bgia.dien_tich || 0;
    muc.tong = bgia.tong || 0;
    muc.cap_nhat = Date.now();
    muc.ds = ban_sao;
    if (this.tu_don.length > 50) this.tu_don.length = 50;
    this._ma_tu_don = muc.id;
    ghi(KHO.tu_don, this.tu_don);
    if (!im) {
      this.kq_lo = { loai: 'tot', html: '💾 Đã lưu đơn <b>' + esc(khach) + (cong_trinh ? ' — ' + esc(cong_trinh) : '') + '</b> (' + muc.so_bo + ' bộ · <b>' + M.tien(muc.tong) + ' đ</b>) vào <b>📂 Tủ đơn</b>.' };
      this.veDs();
    }
    return muc;
  };
  /** Bắt đầu đơn khách hàng mới (tự động cất đơn hiện tại vào Tủ đơn trước để không bao giờ mất) */
  U.donKhachMoi = function () {
    let da_cat = null;
    if (this.ds && this.ds.length) da_cat = this.luuVaoTuDon(true);
    this.ds = [];
    this.dang_mo = null;
    this._ma_tu_don = '';
    this.cd.bao_gia_khach = '';
    this.cd.bao_gia_cong_trinh = '';
    ghi(KHO.cd, this.cd);
    this.luuDs();
    this.demDs();
    try { if (this.dr.sanSang().ok) this.dr.donMoi(); } catch (e) { /* bỏ qua */ }
    this.kq_lo = {
      loai: 'tot',
      html: (da_cat ? '✅ Đã tự động cất đơn <b>' + esc(da_cat.khach) + '</b> (' + da_cat.so_bo + ' bộ) vào <b>📂 Tủ đơn (' + this.tu_don.length + ')</b> và ' : '✅ Đã ') + 'mở danh sách mới trắng tinh cho khách hàng tiếp theo!',
    };
    this.veDs();
  };
  /** Hộp danh sách các đơn / báo giá đã lưu trong Tủ đơn */
  U.veHopTuDon = function (ban) {
    if (!this._mo_tu_don) return null;
    const self = this;
    this.tu_don = doc(KHO.tu_don, []) || [];
    if (!this.tu_don.length) {
      return h('div', { class: 'hop-tu-don' }, [
        h('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, [
          h('b', { text: '📂 Tủ đơn & Báo giá đã lưu (0)' }),
          h('button', { class: 'nut nho', text: 'Đóng', onclick: () => { self._mo_tu_don = false; self.veDs(); } }),
        ]),
        h('div', { class: 'nho2', style: 'margin-top:4px', text: 'Chưa có đơn nào trong tủ. Bấm "💾 Cất vào Tủ đơn" hoặc "🆕 Đơn khách mới" để lưu báo giá của từng khách riêng biệt.' }),
      ]);
    }
    const ds_el = this.tu_don.map((m) => {
      const ngay = m.cap_nhat ? new Date(m.cap_nhat).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '';
      return h('div', { class: 'dong-tu-don' }, [
        h('div', { style: 'min-width:180px;flex:1' }, [
          h('div', { html: '👤 <b>' + esc(m.khach || 'Khách hàng') + '</b>' + (m.cong_trinh ? ' · <span style="color:#0f4c81">' + esc(m.cong_trinh) + '</span>' : '') + (m.ma_don ? ' <span class="tt da_luu">Đơn #' + esc(m.ma_don) + '</span>' : '') }),
          h('div', { class: 'nho2', html: '📦 <b>' + (m.so_bo || 0) + ' bộ</b> (' + String(m.dien_tich || 0).replace('.', ',') + ' m²) · 💰 <b style="color:#17365d">' + M.tien(m.tong || 0) + ' đ</b>' + (ngay ? ' · 🕒 ' + esc(ngay) : '') }),
        ]),
        h('div', { style: 'display:flex;gap:4px;flex-wrap:wrap' }, [
          h('button', { class: 'nut nho chinh', disabled: ban, title: 'Mở đơn hàng này lên bảng Danh sách', text: '📂 Mở đơn', onclick: () => self.napTuDon(m.id, false) }),
          h('button', { class: 'nut nho', disabled: ban, title: 'Gộp thêm các bộ cửa của đơn này vào danh sách đang mở', text: '+ Gộp vào DS', onclick: () => self.napTuDon(m.id, true) }),
          h('button', { class: 'nut nho', disabled: ban, title: 'Xuất file Excel báo giá của đơn này', text: '📊 Excel', onclick: () => self.xuatExcelBaoGia(m.ds, m.khach, m.cong_trinh) }),
          h('button', { class: 'nut nho nguy', disabled: ban, title: 'Xoá đơn này khỏi Tủ đơn', text: 'Xoá', onclick: () => { self.tu_don = self.tu_don.filter((x) => x.id !== m.id); ghi(KHO.tu_don, self.tu_don); self.veDs(); } }),
        ]),
      ]);
    });
    return h('div', { class: 'hop-tu-don' }, [
      h('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:4px' }, [
        h('b', { style: 'color:#0a2540', text: '📂 Tủ đơn & Báo giá khách hàng đã lưu (' + this.tu_don.length + ' đơn):' }),
        h('button', { class: 'nut nho', text: 'Đóng ×', onclick: () => { self._mo_tu_don = false; self.veDs(); } }),
      ]),
      h('div', { style: 'max-height:210px;overflow:auto' }, ds_el),
    ]);
  };
  /** Nạp 1 đơn từ Tủ đơn lên Danh sách (gop=true thì nối thêm vào danh sách hiện tại) */
  U.napTuDon = function (id, gop) {
    this.tu_don = doc(KHO.tu_don, []) || [];
    const m = this.tu_don.filter((x) => x.id === id)[0];
    if (!m || !Array.isArray(m.ds)) return;
    if (!gop && this.ds && this.ds.length && this._ma_tu_don !== id) {
      this.luuVaoTuDon(true);
    }
    const ds_moi = JSON.parse(JSON.stringify(m.ds)).map((d) => Object.assign({}, d, { id: this._idMoi() }));
    if (gop) {
      this.ds = (this.ds || []).concat(ds_moi);
    } else {
      this.ds = ds_moi;
      this.cd.bao_gia_khach = m.khach || '';
      this.cd.bao_gia_cong_trinh = m.cong_trinh || '';
      this._ma_tu_don = m.id;
      ghi(KHO.cd, this.cd);
    }
    this._mo_tu_don = false;
    this.luuDs(); this.demDs();
    this.kq_lo = { loai: 'tot', html: '📂 Đã ' + (gop ? 'gộp thêm ' : 'mở ') + '<b>' + ds_moi.length + ' dòng cửa</b> của khách <b>' + esc(m.khach || '') + '</b>.' };
    this.veDs();
  };
  /** Nhân bản (Copy) 1 dòng cửa ngay trong bảng Danh sách, tự tăng ký hiệu (D1 → D2) */
  U.nhanBanDong = function (id) {
    const idx = this.ds.findIndex((x) => x.id === id);
    if (idx < 0) return;
    const goc = this.ds[idx];
    const c = JSON.parse(JSON.stringify(goc.cau_hinh || {}));
    const ds_kh = new Set(this.ds.map((x) => String((x.cau_hinh && x.cau_hinh.ky_hieu) || '').toUpperCase()));
    let kh_moi = M.kyHieuKe(c.ky_hieu || '');
    while (kh_moi && ds_kh.has(kh_moi.toUpperCase())) {
      const tiep = M.kyHieuKe(kh_moi);
      if (tiep === kh_moi) break;
      kh_moi = tiep;
    }
    c.ky_hieu = kh_moi || this.kyHieuTuDong(c.loai);
    const ban_sao = { id: this._idMoi(), cau_hinh: c, trang_thai: 'cho' };
    if (!goc.can_chon_mau && M.uocTinhBo) {
      const f = this.cauHinhDong(ban_sao);
      const ten_he = this.tenHe(f.he_nhom) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      ban_sao.gia = M.uocTinhBo(f, this.cd, ten_he);
    }
    this.ds.splice(idx + 1, 0, ban_sao);
    this.luuDs(); this.demDs(); this.veDs();
  };
  /** Sửa nhanh Rộng × Cao trực tiếp tại ô trong bảng Danh sách */
  U.suaNhanhKt = function (d, td) {
    if (this.ban || this.lo || !d || !td || td.querySelector('input')) return;
    const self = this, c = d.cau_hinh;
    const goc_str = M.ghi(c.rong) + 'x' + M.ghi(c.cao) + (c.tren && c.tren.cao > 0 ? '+' + M.ghi(c.tren.cao) : '');
    const inp = h('input', { type: 'text', class: 'o-sua-nhanh', value: goc_str, title: 'Gõ RộngxCao (VD: 1600x2700 hoặc 1600x2700+500) rồi nhấn Enter' });
    td.textContent = '';
    td.appendChild(inp);
    inp.focus(); inp.select();
    let da_xong = false;
    const luu = (huy) => {
      if (da_xong) return;
      da_xong = true;
      if (!huy) {
        const m = String(inp.value || '').trim().match(/^(\d{3,4})\s*[xX×*]\s*(\d{3,4})(?:\s*\+\s*(\d{2,4}))?$/);
        if (m) {
          const r_moi = Number(m[1]), c_moi = Number(m[2]), t_moi = m[3] ? Number(m[3]) : (c.tren ? c.tren.cao : 0);
          if (r_moi !== c.rong || c_moi !== c.cao || (c.tren && t_moi !== c.tren.cao)) {
            c.rong = r_moi; c.cao = c_moi;
            if (c.tren && m[3] !== undefined) c.tren.cao = t_moi;
            if (d.trang_thai === 'da_luu') d.trang_thai = 'cho';
            const f = self.cauHinhDong(d);
            const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
            d.gia = M.uocTinhBo(f, self.cd, ten_he);
            self.luuDs(); self.demDs();
          }
        }
      }
      self.veDs();
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); luu(false); }
      else if (ev.key === 'Escape') { ev.preventDefault(); luu(true); }
    });
    inp.addEventListener('blur', () => luu(false));
  };
  /** Sửa nhanh Số lượng (SL) trực tiếp tại ô trong bảng Danh sách */
  U.suaNhanhSl = function (d, td) {
    if (this.ban || this.lo || !d || !td || td.querySelector('input')) return;
    const self = this, c = d.cau_hinh;
    const inp = h('input', { type: 'text', class: 'o-sua-nhanh', style: 'width:48px!important', inputmode: 'numeric', value: String(c.so_luong || 1), title: 'Gõ số lượng bộ rồi nhấn Enter' });
    td.textContent = '';
    td.appendChild(inp);
    inp.focus(); inp.select();
    let da_xong = false;
    const luu = (huy) => {
      if (da_xong) return;
      da_xong = true;
      if (!huy) {
        const sl_moi = Math.max(1, Math.round(M.so(inp.value) || 0));
        if (sl_moi !== c.so_luong) {
          c.so_luong = sl_moi;
          if (d.trang_thai === 'da_luu') d.trang_thai = 'cho';
          const f = self.cauHinhDong(d);
          const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
          d.gia = M.uocTinhBo(f, self.cd, ten_he);
          self.luuDs(); self.demDs();
        }
      }
      self.veDs();
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); luu(false); }
      else if (ev.key === 'Escape') { ev.preventDefault(); luu(true); }
    });
    inp.addEventListener('blur', () => luu(false));
  };
  /** Xuất Báo giá ra file Excel (.xlsx) chuẩn đẹp */
  U.xuatExcelBaoGia = function (ds_chon, khach_chon, ct_chon) {
    const self = this;
    const ds_xuat = ds_chon || this.ds || [];
    ds_xuat.forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
    });
    if (!ds_chon) this.luuDs();
    const kh = khach_chon !== undefined ? khach_chon : (this.cd.bao_gia_khach || '');
    const ct = ct_chon !== undefined ? ct_chon : (this.cd.bao_gia_cong_trinh || '');
    const ten_kh = (ct || kh || new Date().toISOString().slice(0, 10)).replace(/[^\w\u00C0-\u1EF9 -]+/g, '').trim().replace(/\s+/g, '-');
    const dl = M.xlsxBaoGia(ds_xuat, this.cd.bao_gia, { khach: kh, cong_trinh: ct, cai_dat: this.cd });
    this.taiVe('bao-gia-cua-' + ten_kh + '.xlsx', dl, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };
  /** Mở trang Hợp đồng Thi công & Đặt cọc Cửa Nhôm Kính (A4 in được / xuất Word) */
  U.moHopDong = function () {
    const self = this;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
    });
    this.luuDs();
    const kh = this.cd.bao_gia_khach || '';
    const ct = this.cd.bao_gia_cong_trinh || '';
    const html = M.htmlHopDong(this.ds, this.cd.bao_gia, { khach: kh, cong_trinh: ct, cai_dat: this.cd, ty_le_coc: 40 });
    return this.moTrang(html, 'hop-dong-cua-nhom-CTG.html');
  };
  /** Bật/tắt bảng So sánh nhanh 3 Phương án Giá (Tiết kiệm · Tiêu chuẩn · Cao cấp) ngay trong thẻ Danh sách */
  U.moSoSanhGia = function () {
    this._mo_so_sanh = !this._mo_so_sanh;
    this.veDs();
  };
  /** Dựng hộp So sánh 3 Phương án Giá (Draho · 3H/Kinlong · Cmech) kèm 1-Click Áp dụng hoặc Copy gửi Zalo */
  U.veHopSoSanh = function (ban) {
    if (!this._mo_so_sanh || !M.soSanh3PhuongAn) return null;
    const self = this;
    const an_von = this.anVon();
    const ss = M.soSanh3PhuongAn(this.ds, this.cd, (d) => self.tenHe(self.heCuaDong(d)) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '');
    const apGoi = (g) => {
      self.cd.gia_von = self.cd.gia_von || {};
      self.cd.gia_von.hang_pk = g.hang_pk;
      ghi(KHO.cd, self.cd);
      (self.ds || []).forEach((d) => {
        if (d.can_chon_mau || !d.cau_hinh) return;
        d.cau_hinh.hang_pk = g.hang_pk;
        if (g.ma === 'cao_cap') d.cau_hinh.kinh = d.cau_hinh.loai === 'cua_di' ? 'Kính cường lực 10mm' : 'Kính dán an toàn 8.38mm';
        else if (g.ma === 'tiet_kiem') d.cau_hinh.kinh = 'Kính dán an toàn 6.38mm';
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        const ut = M.uocTinhBo(f, self.cd, ten_he);
        const dong_g = g.dong.find((x) => x.id === d.id);
        if (dong_g) ut.tong = dong_g.thanh_tien;
        d.gia = ut;
      });
      self.luuDs();
      self._mo_so_sanh = false;
      self.kq_lo = { loai: 'tot', html: '✅ Đã áp dụng <b>' + esc(g.ten) + '</b> (' + esc(g.ten_hang_pk) + ') — Tổng đơn: <b>' + M.tien(g.tong_ban) + ' đ</b>.' };
      self.veDs();
    };
    return h('div', { class: 'hop-sosanh' }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' }, [
        h('b', { style: 'color:#0a2540', text: '⚖️ So sánh 3 Phương án Đầu tư Cửa Nhôm Kính (' + ss.tong_bo + ' bộ · ' + String(ss.tong_m2).replace('.', ',') + ' m²)' }),
        h('div', { style: 'display:flex;gap:5px' }, [
          h('button', { type: 'button', class: 'nut nho chinh', style: 'background:#0068ff;border-color:#0068ff', text: '📋 Copy 3 phương án gửi Zalo', onclick: (ev) => { self.chepChu(ss.tin_zalo); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy! Qua Zalo bấm Ctrl+V'; } }),
          h('button', { type: 'button', class: 'nut nho', text: 'Đóng ✕', onclick: () => { self._mo_so_sanh = false; self.veDs(); } }),
        ]),
      ]),
      h('div', { class: 'luoi-3goi' }, ss.goi.map((g) => h('div', { class: 'the-goi' + (g.ma === 'tieu_chuan' ? ' chuan' : '') }, [
        h('b', { style: 'color:#0a2540;font-size:12px', text: g.nhan + ' — ' + g.ten_hang_pk }),
        h('div', { class: 'nho2', text: g.mo_ta }),
        h('div', { style: 'font-size:14px;font-weight:800;color:#0052cc;margin-top:2px', text: M.tien(g.tong_ban) + ' đ' }),
        h('div', { class: 'nho2', text: '~' + M.tien(g.don_gia_tb_m2) + ' đ/m²' + (g.chenh_lech === 0 ? ' (Gói chuẩn)' : (g.chenh_lech > 0 ? ' (+' + M.tien(g.chenh_lech) + ' đ)' : ' (' + M.tien(g.chenh_lech) + ' đ)')) }),
        an_von ? null : h('div', { class: 'nho2', style: 'color:#15803d;font-weight:600', text: 'Vốn: ' + M.tien(g.tong_von) + ' · Lãi: ' + M.tien(g.tong_lai) + ' (' + String(g.ty_le_lai).replace('.', ',') + '%)' }),
        h('button', { type: 'button', class: 'nut nho' + (g.ma === 'tieu_chuan' ? ' chinh' : ''), disabled: ban, style: 'margin-top:auto', text: '✅ Áp dụng gói ' + g.nhan, onclick: () => apGoi(g) }),
      ]))),
    ]);
  };
  /** Hộp Đổi đồng loạt (Chiều mở · Loại kính · Hãng phụ kiện · Tăng/giảm giá %) cho toàn bộ cửa trong Danh sách */
  U.moDoiDongLoat = function () {
    const self = this;
    if (this._doi_lo) { this._doi_lo = null; return this.veDs(); }
    const sel_mo = h('select', { style: 'height:25px;font-size:12px;width:auto' }, [
      h('option', { value: '', text: '— Giữ nguyên chiều mở —' }),
      h('option', { value: 'ngoai', text: '↗ Đổi tất cả sang Mở ra ngoài' }),
      h('option', { value: 'trong', text: '↙ Đổi tất cả sang Mở vào trong' }),
    ]);
    const sel_pk = h('select', { style: 'height:25px;font-size:12px;width:auto' }, [
      h('option', { value: '', text: '— Giữ nguyên hãng PK —' }),
    ].concat((M.HANG_PK || []).map((x) => h('option', { value: x.ma, text: '🔑 Đổi sang ' + x.ten }))));
    const inp_kinh = h('input', { type: 'text', placeholder: 'VD: Kính dán an toàn 6.38mm (để trống = giữ nguyên)', style: 'height:25px;font-size:12px;width:230px' });
    const inp_pt = h('input', { type: 'text', placeholder: 'VD: +5 hoặc -3 (%)', style: 'height:25px;font-size:12px;width:90px;text-align:right' });
    this._doi_lo = h('div', { class: 'tb hoi' }, [
      h('b', { text: '⚙️ Đổi đồng loạt cho toàn bộ ' + this.ds.length + ' dòng cửa trong Danh sách:' }),
      h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px' }, [
        sel_mo,
        sel_pk,
        h('span', { class: 'nho2', text: 'Kính:' }), inp_kinh,
        h('span', { class: 'nho2', text: 'Chỉnh giá (%):' }), inp_pt,
      ]),
      h('div', { class: 'nuts' }, [
        h('button', { type: 'button', class: 'nut nho chinh', text: '⚡ Áp dụng đồng loạt', onclick: () => {
          const mo_moi = sel_mo.value;
          const pk_moi = sel_pk.value;
          const kinh_moi = inp_kinh.value.trim();
          const pt_moi = parseFloat(String(inp_pt.value || '').replace(',', '.')) || 0;
          if (pk_moi) { self.cd.gia_von = self.cd.gia_von || {}; self.cd.gia_von.hang_pk = pk_moi; ghi(KHO.cd, self.cd); }
          (self.ds || []).forEach((d) => {
            if (!d || d.can_chon_mau || !d.cau_hinh) return;
            if (mo_moi) d.cau_hinh.mo = mo_moi;
            if (pk_moi) d.cau_hinh.hang_pk = pk_moi;
            if (kinh_moi) d.cau_hinh.kinh = kinh_moi;
            const f = self.cauHinhDong(d);
            const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
            if (!d.gia || d.gia.uoc_tinh || pk_moi || kinh_moi) d.gia = M.uocTinhBo(f, self.cd, ten_he);
            if (pt_moi !== 0 && d.gia && d.gia.tong > 0) d.gia.tong = Math.round(d.gia.tong * (1 + pt_moi / 100));
          });
          self._doi_lo = null;
          self.luuDs(); self.veDs();
        } }),
        h('button', { type: 'button', class: 'nut nho', text: 'Đóng', onclick: () => { self._doi_lo = null; self.veDs(); } }),
      ]),
    ]);
    this.veDs();
  };
  U.veDs = function () {
    const self = this, s = this.e.s.ds;
    try { this.he = this.dr.dsHeNhom(); } catch (e) { this.he = this.he || []; }
    s.textContent = '';
    const ban = !!this.ban || !!this.lo;
    const an_von = this.anVon();
    s.appendChild(this.veThanhKhachDs(ban));
    const hop_td = this.veHopTuDon(ban);
    if (hop_td) s.appendChild(hop_td);
    s.appendChild(h('div', { class: 'viec', style: 'margin:0 0 8px' }, [
      h('button', { class: 'nut nho chinh', disabled: ban, title: 'Nhập nhanh 1 loạt cửa (nhiều kích thước cùng lúc) rồi vẽ 1 lần', text: '+ Thêm loạt cửa', onclick: () => self.moThemLo() }),
      h('button', { class: 'nut nho', disabled: ban, style: 'background:#f0fdf4;border-color:#86efac;color:#166534;font-weight:700', title: '1-Click tạo trọn bộ cửa mẫu theo Công trình (Nhà ống 3 tầng, Biệt thự 2 tầng, Nhà cấp 4) chuẩn số Đỏ Lỗ Ban', text: '🏠 Combo mẫu', onclick: () => { self._mo_combo = !self._mo_combo; self.veDs(); } }),
      h('button', { class: 'nut nho', disabled: ban, text: 'Dán từ Excel', onclick: () => self.moDan() }),
      h('button', { class: 'nut nho', disabled: ban, title: 'Đồng bộ / Lấy các bộ cửa từ đơn hàng đang mở trên WindoorCraft về Danh sách', text: '🔄 Đồng bộ từ Windoor', onclick: () => self.dongBoTuWindoor() }),
      h('button', { class: 'nut nho', disabled: ban || !this.ds.length, title: 'Đổi đồng loạt Chiều mở (Mở ra ngoài / vào trong), Loại kính, Hãng phụ kiện hoặc % đơn giá cho cả đơn', text: '⚙️ Đổi đồng loạt', onclick: () => self.moDoiDongLoat() }),
      h('button', { class: 'nut nho', disabled: !this.ds.length, title: 'Xuất Bảng báo giá ra file Excel (.xlsx) đầy đủ quy cách, phụ kiện, đơn giá & thành tiền', text: '📊 Báo giá Excel', onclick: () => self.xuatExcelBaoGia() }),
      h('button', { class: 'nut nho', disabled: !this.ds.length, text: 'Xuất CSV', onclick: () => self.xuatCsv() }),
      h('span', { style: 'flex:1' }),
      h('button', { class: 'nut nho nguy', disabled: ban || !this.ds.length, text: 'Xoá hết', onclick: () => { self.hoi = { html: 'Xoá cả <b>' + self.ds.length + '</b> dòng trong danh sách? (Không đụng tới đơn đã lưu trong WindoorCraft.)', nut: [{ ten: 'Xoá hết', chinh: true, lam: () => { self.ds = []; self.dang_mo = null; self.luuDs(); self.demDs(); } }, { ten: 'Thôi', lam: () => {} }] }; self.veDs(); } }),
    ]));
    const hop_cb = this.veHopCombo ? this.veHopCombo(ban) : null;
    if (hop_cb) s.appendChild(hop_cb);
    const thanh_don = this.veThanhDonWc(ban);
    if (thanh_don) s.appendChild(thanh_don);
    if (this._doi_lo) s.appendChild(this._doi_lo);
    if (this._them_lo) s.appendChild(this._them_lo);
    if (this._dan) s.appendChild(this._dan);
    if (this.hoi) s.appendChild(this.veHoi(this.hoi));
    if (!this.ds.length) {
      if (this.kq_lo) s.appendChild(h('div', { class: 'tb ' + this.kq_lo.loai, html: this.kq_lo.html }, this.kq_lo.nut ? [h('div', { class: 'nuts' }, this.kq_lo.nut)] : []));
      s.appendChild(h('div', { class: 'chua-co', html: 'Chưa có bộ cửa nào.<br>Bấm <b>+ Thêm loạt cửa</b> để nhập nhanh nhiều bộ, bấm <b>🏠 Combo mẫu</b> để tạo trọn bộ cửa nhà ống/biệt thự 1-click, bấm <b>🔄 Đồng bộ từ Windoor</b> để hút đơn đang mở, hoặc mở <b>📂 Tủ đơn</b> để lấy lại báo giá cũ.' }));
      return;
    }
    const tb = h('table');
    tb.appendChild(h('thead', null, [h('tr', null, [h('th', { text: 'Ký hiệu' }), h('th', { text: 'Mẫu' }), h('th', { class: 's', text: 'Rộng × Cao' }), h('th', { class: 's', text: 'SL' }), h('th', { class: 's', text: 'Thành tiền' }), an_von ? null : h('th', { class: 's', text: 'Lãi' }), h('th', { text: 'Trạng thái' }), h('th')])]));
    const th = h('tbody');
    const tangTach = (vt) => {
      const s0 = String(vt || '').trim();
      const m = s0.match(/(tầng\s*\d+|tang\s*\d+|t\d+\b|mặt\s*tiền|tum|áp\s*mái|sân\s*thượng)/i);
      return m ? m[1].replace(/^tang\s*/i, 'Tầng ').replace(/^t(\d+)$/i, 'Tầng $1').replace(/^tầng\s*/i, 'Tầng ') : '';
    };
    const ds_tang = Array.from(new Set(this.ds.map((d) => tangTach(d.cau_hinh && d.cau_hinh.vi_tri)).filter(Boolean)));
    const loc_ht = this._loc_ds || 'tat_ca';
    const khopLoc = (d, ma_loc) => {
      if (!ma_loc || ma_loc === 'tat_ca') return true;
      const c = d.cau_hinh || {};
      if (ma_loc === 'cua_di') return String(c.loai || '').indexOf('cua_di') === 0;
      if (ma_loc === 'cua_so') return String(c.loai || '').indexOf('cua_so') === 0 || c.loai === 'vach';
      if (ma_loc.indexOf('tang:') === 0) return tangTach(c.vi_tri).toLowerCase() === ma_loc.slice(5).toLowerCase();
      return true;
    };
    if (this.ds.length >= 2) {
      const nut_loc = [
        { ma: 'tat_ca', ten: 'Tất cả (' + this.ds.length + ')' },
        { ma: 'cua_di', ten: '🚪 Cửa đi (' + this.ds.filter((d) => khopLoc(d, 'cua_di')).length + ')' },
        { ma: 'cua_so', ten: '🪟 Cửa sổ & Vách (' + this.ds.filter((d) => khopLoc(d, 'cua_so')).length + ')' },
      ].concat(ds_tang.map((tg) => ({ ma: 'tang:' + tg, ten: '🏢 ' + tg + ' (' + this.ds.filter((d) => khopLoc(d, 'tang:' + tg)).length + ')' })));
      const thanh_loc = h('div', { class: 'thanh-loc-ds' }, [
        h('b', { text: '🔍 Lọc nhanh:' }),
      ].concat(nut_loc.map((nl) => h('button', {
        type: 'button',
        class: 'nut-loc-ds' + (loc_ht === nl.ma ? ' dang' : ''),
        text: nl.ten,
        onclick: () => {
          self._loc_ds = nl.ma;
          Array.from( thanh_loc.querySelectorAll('.nut-loc-ds') ).forEach((b) => b.classList.toggle('dang', b.getAttribute('data-loc') === nl.ma));
          Array.from(th.querySelectorAll('tr')).forEach((tr) => {
            const id_d = Number(tr.getAttribute('data-id'));
            const d_tim = self.ds.find((x) => x.id === id_d);
            tr.style.display = (!d_tim || khopLoc(d_tim, nl.ma)) ? '' : 'none';
          });
        },
        'data-loc': nl.ma,
      }))));
      s.appendChild(thanh_loc);
    }
    this.ds.forEach((d) => {
      const c = d.cau_hinh;
      const he = self.heCuaDong(d);
      const o_mau = d.can_chon_mau
        ? h('select', { style: 'height:24px;font-size:12px', onchange: (ev) => { const x = M.timMau(ev.target.value, self.cd.mau_rieng); if (x) { d.cau_hinh = M.apMau(c, x, self.cd, true); if (d.tren_cao) d.cau_hinh.tren.cao = d.tren_cao; delete d.can_chon_mau; self.luuDs(); self.veDs(); } } }, [h('option', { value: '', text: 'Chọn mẫu…' + (d.mau_goc ? ' (' + d.mau_goc + ')' : '') })].concat(self.dsMau().map((x) => h('option', { value: x.ma, text: x.ma + ' — ' + x.ten }))))
        : h('span', { title: M.moTa(c) + (he ? '\nHệ nhôm: ' + self.tenHe(he) : '\nHệ nhôm: theo hệ đang chọn'), html: '<b>' + esc(c.ma_mau || '—') + '</b>' + (c.tren.cao > 0 ? ' <span class="nho2">+' + M.ghi(c.tren.cao) + '</span>' : '') + (he ? '' : ' <span class="nho2" title="Chưa gán hệ nhôm — sẽ dùng hệ đang chọn">⚠</span>') });
      let svg_ds = '';
      if (!d.can_chon_mau) {
        try {
          const kh_d = self.keHoach(self.cauHinhDong(d));
          if (kh_d && !kh_d.loi.length) svg_ds = M.veSvg(kh_d, { rong: 64, cao_max: 52, co_kt: false });
        } catch (e) { svg_ds = ''; }
      }
      const pk_d = !d.can_chon_mau && M.tinhPhuKienBo ? M.tinhPhuKienBo(c, self.cd) : null;
      const o_mau_hinh = d.can_chon_mau ? o_mau : h('div', { class: 'mau-ds' }, [
        svg_ds ? h('div', { class: 'hinh-ds', title: M.moTa(c) + ' (' + M.ghi(c.rong) + '×' + M.ghi(c.cao) + ')', html: svg_ds }) : null,
        h('div', null, [
          o_mau,
          h('div', { class: 'nho2', text: c.ten || M.moTa(c) }),
          pk_d ? h('div', { class: 'pk-ds', title: 'Phụ kiện khoá: ' + pk_d.tom_tat, text: '🔑 ' + pk_d.tom_tat_ngan }) : null,
        ]),
      ]);
      const tt = h('span', { class: 'tt ' + d.trang_thai, title: d.loi || (d.ma_bo ? 'Mã bộ ' + d.ma_bo + ' · đơn #' + d.ma_don : ''), text: M.TEN_TRANG_THAI[d.trang_thai] || d.trang_thai });
      const td_kt = h('td', { class: 's sua-nhanh-o', title: '💡 Bấm vào đây để sửa nhanh Rộng × Cao ngay tại bảng', text: M.ghi(c.rong) + ' × ' + M.ghi(c.cao) + (c.kieu_so === 'o_cho' ? ' (ô chờ)' : ''), onclick: () => self.suaNhanhKt(d, td_kt) });
      const td_sl = h('td', { class: 's sua-nhanh-o', title: '💡 Bấm vào đây để sửa nhanh Số lượng bộ ngay tại bảng', text: String(c.so_luong), onclick: () => self.suaNhanhSl(d, td_sl) });
      th.appendChild(h('tr', { class: self.dang_mo === d.id ? 'dang' : '', 'data-id': String(d.id), style: khopLoc(d, loc_ht) ? '' : 'display:none' }, [
        h('td', null, [h('b', { text: c.ky_hieu || '—' }), c.vi_tri ? h('div', { class: 'nho2', text: c.vi_tri }) : null, c.kinh ? h('div', { class: 'nho2', title: 'Loại kính ghi cho dòng này', text: c.kinh }) : null]),
        h('td', null, [o_mau_hinh]),
        td_kt,
        td_sl,
        h('td', { class: 's', title: d.gia ? String(d.gia.dien_tich).replace('.', ',') + ' m² · ' + M.tien(d.gia.dien_tich > 0 ? d.gia.tong / d.gia.dien_tich : 0) + ' đ/m²' : 'Chưa tính giá', text: d.gia ? M.tien(d.gia.tong) : '—' }),
        an_von ? null : (() => { const l = M.laiBo(d.gia, self.cd.gia_von); return h('td', { class: 's', style: l && l.lai < 0 ? 'color:#b03a2e' : '', title: l ? 'Giá vốn ' + M.tien(l.von) + ' đ · ' + String(l.kg_nhom).replace('.', ',') + ' kg nhôm' : 'Chưa có số bóc tách', text: l ? M.tien(l.lai) + ' · ' + String(l.pt).replace('.', ',') + '%' : '—' }); })(),
        h('td', null, [tt, d.trang_thai === 'loi' && d.loi ? h('div', { class: 'nho2', style: 'color:#8a2219;max-width:120px', text: d.loi }) : null]),
        h('td', { style: 'white-space:nowrap;text-align:right' }, [
          h('button', { class: 'lien', disabled: ban || !!d.can_chon_mau, text: 'Vẽ', onclick: () => self.veDong(d.id) }),
          h('button', { class: 'lien', disabled: ban, text: 'Sửa', onclick: () => { self.sua = d.id; self.f = M.chuanHoa(d.cau_hinh, self.cd); self.kq = null; self.hoi = null; self.nhom = self.f.loai; self.veNhomMau(); self.dienForm(); self.doiThe('ve'); } }),
          h('button', { class: 'lien', disabled: ban, title: 'Nhân bản bộ cửa này xuống dòng dưới (tự tăng ký hiệu D1 → D2)', text: 'Copy', onclick: () => self.nhanBanDong(d.id) }),
          h('button', { class: 'lien xoa', disabled: ban, text: 'Xoá', onclick: () => { self.ds = self.ds.filter((x) => x.id !== d.id); if (self.dang_mo === d.id) self.dang_mo = null; self.luuDs(); self.demDs(); self.veDs(); } }),
        ]),
      ]));
    });
    tb.appendChild(th);
    s.appendChild(tb);

    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu' && !d.can_chon_mau);
    const thieu = this.ds.filter((d) => d.can_chon_mau).length;
    const tong_bo = this.ds.reduce((a, d) => a + (d.cau_hinh.so_luong || 1), 0);
    s.appendChild(h('div', { class: 'nho2', style: 'margin:6px 0 0', text: this.ds.length + ' dòng · ' + tong_bo + ' bộ · còn ' + con.length + ' dòng chưa lưu' + (thieu ? ' · ' + thieu + ' dòng chưa chọn mẫu' : '') }));
    const bgia = M.bangBaoGia(this.ds, this.cd.bao_gia, this.cd);
    const chua_gia = this.ds.filter((d) => !d.gia && !d.can_chon_mau);
    const ds_ve = this.ds.filter((d) => !d.can_chon_mau);
    s.appendChild(h('div', { class: 'tong-gia' }, [
      h('span', { html: bgia.dong.length ? 'Tổng ' + bgia.dong.length + ' dòng có giá: <b class="lon">' + M.tien(bgia.tong) + ' đ</b> · ' + String(bgia.dien_tich).replace('.', ',') + ' m²' + (() => {
        let ban = 0, von = 0, kg = 0, du = true;
        self.ds.forEach((d) => { if (!d.gia) return; const l = M.laiBo(d.gia, self.cd.gia_von); if (!l) { du = false; return; } ban += l.ban; von += l.von; kg += l.kg_nhom; });
        if (!von || an_von) return '';
        const lai = ban - von;
        return '<br>Giá vốn ' + M.tien(von) + ' đ (' + String(Math.round(kg * 10) / 10).replace('.', ',') + ' kg nhôm) · lãi <b style="color:' + (lai < 0 ? '#b03a2e' : '#1d5c37') + '">' + M.tien(lai) + ' đ (' + String(Math.round((lai / ban) * 1000) / 10).replace('.', ',') + '%)</b>' + (du ? '' : ' · có dòng chưa đủ số bóc tách');
      })() + (chua_gia.length ? ' · <b>' + chua_gia.length + '</b> dòng chưa có giá' : '') : 'Chưa có giá. Bấm <b>⚡ Tính nhanh 1 giây</b> hoặc <b>Tính giá</b> — tiện ích hỏi giá WindoorCraft, <b>không lưu</b> gì.' }),
      h('span', { style: 'flex:1' }),
      (() => {
        const chon_h = h('select', { class: 'chon-hang-pk', title: 'Đổi hãng phụ kiện mặc định cho toàn bộ đơn (Kinlong / 3H / Draho / Bogo / Cmech) để so sánh giá vốn & báo giá ngay', style: 'height:26px;font-size:11.5px;border:1px solid #b6c8e0;border-radius:4px;padding:0 5px;background:#fff;color:#0a2540;font-weight:700' }, (M.HANG_PK || []).map((x) => h('option', { value: x.ma, selected: ((self.cd.gia_von && self.cd.gia_von.hang_pk) || 'KINLONG') === x.ma, text: '🔑 ' + x.ngan + ' (' + x.phan_khuc.split(' ')[0] + ')' })));
        chon_h.addEventListener('change', () => {
          self.cd.gia_von = self.cd.gia_von || {};
          self.cd.gia_von.hang_pk = chon_h.value;
          ghi(KHO.cd, self.cd);
          self.ds.forEach((d) => {
            if (d.gia && d.gia.uoc_tinh) {
              const ten_he = self.tenHe(self.heCuaDong(d)) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
              d.gia = M.uocTinhBo(d.cau_hinh, self.cd, ten_he);
            }
          });
          self.luuDs(); self.veDs(); self.capNhatXem();
        });
        return chon_h;
      })(),
      h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, title: 'So sánh nhanh 3 Phương án Giá (Tiết kiệm Draho · Tiêu chuẩn 3H/Kinlong · Cao cấp Cmech) để tư vấn chốt khách', text: '⚖️ 3 Phương án giá', onclick: () => self.moSoSanhGia() }),
      h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, title: 'Tính nhanh 1 giây theo định mức Hệ nhôm · Kính · Phụ kiện khoá của xưởng (không cần chờ vẽ trong WindoorCraft)', text: '⚡ Tính nhanh 1 giây', onclick: () => self.tinhNhanhDs() }),
      h('button', { class: 'nut nho', disabled: ban || !chua_gia.length, title: 'Vẽ lần lượt từng dòng chưa có giá và hỏi giá WindoorCraft. Không lưu đơn hàng.', text: 'Tính giá' + (chua_gia.length ? ' ' + chua_gia.length + ' dòng' : ''), onclick: () => self.hoiTinhGia() }),
      h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, style: 'background:#0068ff;border-color:#0068ff;color:#fff', title: 'Copy ngay nội dung Báo giá kèm Link xem Online (có hình vẽ cửa) để dán thẳng vào Zalo gửi khách', text: '📋 Copy Zalo + Link Online', onclick: () => self.copyZaloNhanh() }),
      h('button', { class: 'nut nho chinh', disabled: ban || !ds_ve.length, title: 'Mở trang Báo giá gửi khách (có hình từng bộ cửa) — in A4, lưu PDF, tải file hoặc copy gửi Zalo', text: 'Báo giá', onclick: () => self.moBaoGia() }),
    ]));
    const hop_ss = this.veHopSoSanh(ban);
    if (hop_ss) s.appendChild(hop_ss);

    // Bảng tổng hợp Phụ kiện Khoá · Bản lề & Giá vốn Nhôm các hệ (dùng div grid để không ảnh hưởng selector tbody tr của bảng cửa)
    if (ds_ve.length && M.tongHopPhuKienVaNhom) {
      const th_pk = M.tongHopPhuKienVaNhom(this.ds, this.cd, (d) => self.tenHe(self.heCuaDong(d)) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '');
      const luoi_pk = h('div', { class: 'luoi-pk' + (an_von ? ' an-von' : '') }, [
        h('span', { class: 'tieu', text: 'Mã PK' }),
        h('span', { class: 'tieu', text: 'Phụ kiện · Khoá · Bản lề' }),
        h('span', { class: 'tieu c', text: 'ĐVT' }),
        h('span', { class: 'tieu s', text: 'SL' }),
        h('span', { class: 'tieu', text: 'Dùng cho cửa' }),
        an_von ? null : h('span', { class: 'tieu s', text: 'Vốn (đ)' }),
        h('span', { class: 'tieu s', text: 'Giá bán (đ)' }),
      ]);
      th_pk.phu_kien.forEach((p) => {
        luoi_pk.appendChild(h('b', { text: p.ma }));
        luoi_pk.appendChild(h('span', { text: p.ten }));
        luoi_pk.appendChild(h('span', { class: 'c nho2', text: p.dvt }));
        luoi_pk.appendChild(h('b', { class: 's', text: String(p.sl).replace('.', ',') }));
        luoi_pk.appendChild(h('span', { class: 'nho2', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: p.cua.join(', '), text: p.cua.join(', ') }));
        if (!an_von) luoi_pk.appendChild(h('span', { class: 's', title: M.tien(p.gia_von) + ' đ/' + p.dvt, text: M.tien(p.tien_von) }));
        luoi_pk.appendChild(h('b', { class: 's', title: M.tien(p.gia_ban) + ' đ/' + p.dvt, text: M.tien(p.tien_ban) }));
      });
      const nd_trong = [
        h('div', { class: 'nho2', style: 'font-weight:700;color:#0a2540;margin:4px 0 2px', text: '1. Tổng hợp Phụ kiện · Khoá · Bản lề · Vật tư đồng bộ (' + th_pk.phu_kien.length + ' hạng mục):' }),
        luoi_pk,
      ];
      if (!an_von) {
        const luoi_he = h('div', { class: 'luoi-he' }, [
          h('span', { class: 'tieu', text: 'Hệ nhôm (Cửa)' }),
          h('span', { class: 'tieu s', text: 'm²' }),
          h('span', { class: 'tieu s', text: 'Kg nhôm' }),
          h('span', { class: 'tieu s', text: 'Vốn đ/kg' }),
          h('span', { class: 'tieu s', text: 'Vốn Nhôm' }),
          h('span', { class: 'tieu s', text: 'Vốn Kính+PK' }),
          h('span', { class: 'tieu s', text: 'Tổng vốn' }),
          h('span', { class: 'tieu s', text: 'Giá bán' }),
        ]);
        th_pk.he_nhom.forEach((hn) => {
          luoi_he.appendChild(h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: hn.ten + ' (' + hn.cua.join(', ') + ')', html: '<b>' + esc(hn.ten) + '</b> <span class="nho2">(' + esc(hn.cua.join(', ')) + ')</span>' }));
          luoi_he.appendChild(h('span', { class: 's', text: String(hn.dien_tich).replace('.', ',') }));
          luoi_he.appendChild(h('b', { class: 's', text: String(hn.kg_nhom).replace('.', ',') }));
          luoi_he.appendChild(h('span', { class: 's nho2', text: M.tien(hn.gia_von_kg) }));
          luoi_he.appendChild(h('span', { class: 's', text: M.tien(hn.von_nhom) }));
          luoi_he.appendChild(h('span', { class: 's', title: 'Kính: ' + M.tien(hn.von_kinh) + ' đ + PK: ' + M.tien(hn.von_pk) + ' đ', text: M.tien(hn.von_kinh + hn.von_pk) }));
          luoi_he.appendChild(h('b', { class: 's', text: M.tien(hn.tong_von) }));
          luoi_he.appendChild(h('b', { class: 's', style: 'color:#17365d', text: M.tien(hn.tong_ban) }));
        });
        nd_trong.push(
          h('div', { class: 'nho2', style: 'font-weight:700;color:#0a2540;margin:8px 0 2px;border-top:1px dashed #cbd5e1;padding-top:5px', text: '2. Giá vốn Nhôm các hệ · Kính · Phụ kiện (' + th_pk.he_nhom.length + ' hệ nhôm):' }),
          luoi_he,
          h('div', { class: 'nho2', style: 'margin-top:4px;padding:4px 6px;background:#eef4fb;border-radius:5px;color:#0a2540', html: 'Tổng nhôm: <b>' + String(th_pk.tong_kg).replace('.', ',') + ' kg</b> (vốn nhôm <b>' + M.tien(th_pk.tong_von_nhom) + ' đ</b>) · Vốn kính: <b>' + M.tien(th_pk.tong_von_kinh) + ' đ</b> · Vốn phụ kiện khoá: <b>' + M.tien(th_pk.tong_von_pk) + ' đ</b> → Tổng vốn: <b>' + M.tien(th_pk.tong_von) + ' đ</b> · Lãi dự kiến: <b style="color:' + (th_pk.tong_lai < 0 ? '#b03a2e' : '#1d5c37') + '">' + M.tien(th_pk.tong_lai) + ' đ</b>' })
        );
      }
      s.appendChild(h('details', { class: 'bang-pk-he', open: true }, [
        h('summary', { text: '🔑 Bảng kê Phụ kiện Khoá (' + th_pk.phu_kien.length + ' mục) & Giá vốn Nhôm các hệ (' + String(th_pk.tong_kg).replace('.', ',') + ' kg)' }),
        h('div', { class: 'trong' }, nd_trong),
      ]));
    }

    const co_sx = ds_ve.length > 0;
    const sx = this.cd.san_xuat || {};
    s.appendChild(h('div', { class: 'tong-gia sx' }, [
      h('div', { class: 'nhom-sx-luoi' }, [
        h('div', { class: 'nhom-sx-hang' }, [
          h('b', { class: 'nhan-sx', text: '💼 Báo giá & Chốt khách:' }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, style: 'background:#0068ff;border-color:#0068ff;color:#fff', title: 'Copy ngay nội dung Báo giá kèm Link xem Online (có hình vẽ cửa) để dán thẳng vào Zalo gửi khách', text: '🌐 Link Báo giá Online / Copy Zalo', onclick: () => self.copyZaloNhanh() }),
          h('button', { class: 'nut nho chinh', disabled: ban || !co_sx, title: 'Mở trang Báo giá có hình vẽ từng bộ cửa (in A4, lưu PDF, xuất file Word/HTML hoặc copy gửi Zalo cho khách)', text: '📄 Báo giá gửi khách (có hình)', onclick: () => self.moBaoGia() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Xuất Bảng báo giá ra file Excel (.xlsx) đầy đủ quy cách, phụ kiện, đơn giá & thành tiền', text: '📊 Báo giá Excel', onclick: () => self.xuatExcelBaoGia() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, style: 'background:linear-gradient(135deg,#0284c7,#0369a1);border-color:#0284c7;color:#fff', title: 'Mở Phòng Trưng Bày Phối Cảnh 3D Đóng/Mở Cánh & Ướm thử cửa trực tiếp lên Ảnh chụp nhà thật của khách', text: '🏠 Phối cảnh 3D & Ướm ảnh', onclick: () => self.moPhoiCanh3D(false) }),
        ]),
        h('div', { class: 'nhom-sx-hang' }, [
          h('b', { class: 'nhan-sx', text: '📋 Hồ sơ · Nghiệm thu:' }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Xuất Hợp đồng Thi công & Đặt cọc Cửa Nhôm Kính (in A4 chuẩn pháp lý, chọn % đặt cọc, xuất Word/PDF)', text: '📝 Hợp đồng', onclick: () => self.moHopDong() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Bảng Quyết toán Nghiệm thu Khối lượng Thực tế & Thu Công nợ Cuối (so sánh KT Hợp đồng vs Thực tế, tự trừ tiền đặt cọc Đợt 1 + Đợt 2)', text: '🧾 Quyết toán HĐ', onclick: () => self.moQuyetToan() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Bảng Phối cảnh Mặt đứng Toàn Công trình theo đúng tỷ lệ thực tế (gom theo Tầng, có người mẫu 1m70 đối chiếu cao độ)', text: '🏢 Mặt đứng tỷ lệ', onclick: () => self.moBangMatDung() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Xuất Phiếu Khảo sát & Chốt Kích thước Ô chờ Thực tế tại công trình (kèm hình vẽ CAD & Thước Lỗ Ban 52.2cm)', text: '📏 Phiếu khảo sát', onclick: () => self.moPhieuKhaoSat() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Biên bản bàn giao & nghiệm thu cửa nhôm kính (A4, 3 bên ký nhận)', text: 'Phiếu giao', onclick: () => self.sanXuat('phieu_giao') }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, style: 'background:#fef3c7;border-color:#f59e0b;color:#92400e', title: 'Xuất Sổ Bảo Hành Điện Tử & Chứng Nhận Chất Lượng Cửa Nhôm Kính A4 (có Mã QR tra cứu bảo hành 10 năm)', text: '🛡 Sổ bảo hành QR', onclick: () => self.moSoBaoHanh() }),
        ]),
        h('div', { class: 'nhom-sx-hang' }, [
          h('b', { class: 'nhan-sx', text: '🏭 Bản vẽ · Lệnh xưởng:' }),
          h('button', { class: 'nut nho chinh', disabled: ban || !co_sx, title: 'Mở ngay Bản vẽ kỹ thuật theo Khung tên riêng của xưởng (A4 Ngang, 100% tiếng Việt, sửa trực tiếp chữ & logo trên trang)', text: '📐 Bản vẽ Khung tên', onclick: () => self.sanXuat('khung_ten') }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Xuất Phiếu Đặt Hàng Gia Công Kính Nhà Máy (A4 Gộp trùng kích thước + Copy đơn kính gửi Zalo nhà máy)', text: '🪟 Đặt kính', onclick: () => self.moPhieuDatKinh() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Tải file Excel (.xlsx) Đơn đặt kính nhà máy (2 Sheet: Gộp trùng kích thước & Chi tiết theo cửa)', text: '📊 Excel Kính', onclick: () => self.xuatExcelDatKinh() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Bảng Tổng hợp Vật tư Sản xuất (Số cây nhôm 5.8m, Sơ đồ cắt thanh trực quan, Phiếu soạn Phụ kiện kho & Dự toán Lãi/Lỗ)', text: '📦 Vật tư & Cắt nhôm', onclick: () => self.moBangVatTu() }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'Bản vẽ sản xuất tiếng Việt: mỗi bộ một trang A4 — hình, thanh nhôm (dài cắt, góc, vị trí), kính, phụ kiện', text: 'Bản vẽ SX', onclick: () => self.sanXuat('ban_ve') }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'In tem nhãn dán cửa thành phẩm (mỗi bộ SL chiếc sẽ in 1/SL, 2/SL…)', text: 'Tem nhãn', onclick: () => self.sanXuat('tem') }),
          h('button', { class: 'nut nho', disabled: ban || !co_sx, title: 'File Excel cắt nhôm: danh sách cắt (nhập máy cắt), tối ưu cây, kính, phụ kiện', text: 'File cắt Excel', onclick: () => self.sanXuat('excel') }),
          h('button', { class: 'nut nho chinh', disabled: ban || !co_sx || !sx.may_chu, title: sx.may_chu ? 'Gửi đơn lên phần mềm xưởng ' + sx.may_chu + ' — xưởng theo dõi tiến độ, máy cắt lấy file về là cắt. Gửi lại cùng hợp đồng = cập nhật phiên bản mới.' : 'Chưa đặt máy chủ (Cài đặt → Sản xuất)', text: 'Gửi xưởng', onclick: () => self.sanXuat('gui') }),
        ]),
      ]),
    ]));
    if (this.lo) {
      s.appendChild(h('div', { class: 'tb hoi' }, [
        h('div', { html: (this.lo.viec === 'gia' ? 'Đang tính giá ' : this.lo.viec === 'dong_bo' ? 'Đang đồng bộ từ WindoorCraft ' : 'Đang vẽ và lưu ') + '<b>' + (this.lo.i + 1) + ' / ' + this.lo.tong + '</b>: ' + esc(this.lo.ten || '') + '…' }),
        h('div', { class: 'tien' }, [h('i', { style: 'width:' + Math.round((this.lo.i / Math.max(1, this.lo.tong)) * 100) + '%' })]),
        h('div', { class: 'nuts' }, [h('button', { class: 'nut nho', disabled: this.lo.dung, text: this.lo.dung ? 'Sẽ dừng sau bộ này…' : 'Dừng', onclick: () => { self.lo.dung = true; self.veDs(); } })]),
      ]));
    } else {
      if (this.kq_lo) s.appendChild(h('div', { class: 'tb ' + this.kq_lo.loai, html: this.kq_lo.html }, this.kq_lo.nut ? [h('div', { class: 'nuts' }, this.kq_lo.nut)] : []));
      s.appendChild(h('div', { class: 'viec' }, [
        h('button', { class: 'nut chinh', disabled: ban || !ds_ve.length, title: 'Tự mở trang Thiết kế (nếu cần), vẽ và lưu toàn bộ ' + ds_ve.length + ' bộ cửa trong danh sách vào 1 đơn hàng', text: '⚡ Vẽ & lưu ngay cả loạt (' + ds_ve.length + ' bộ)', onclick: () => self.chayLoNgay(true) }),
        h('button', { class: 'nut', disabled: ban || !con.length, text: 'Vẽ và lưu cả ' + con.length + ' dòng vào một đơn hàng', onclick: () => self.hoiLo() }),
        h('button', { class: 'nut', disabled: ban || !con.length, title: 'Vẽ dòng chưa vẽ kế tiếp, anh tự xem rồi bấm Lưu lại trong WindoorCraft', text: 'Vẽ dòng kế', onclick: () => { const d = self.ds.filter((x) => x.trang_thai === 'cho' && !x.can_chon_mau)[0] || con[0]; if (d) self.veDong(d.id); } }),
      ]));
    }
  };

  /** Chạy vẽ & lưu cả loạt ngay lập tức (1-click, tự mở trang Thiết kế nếu cần). tat_ca=true sẽ vẽ đủ toàn bộ danh sách vào 1 đơn. */
  U.chayLoNgay = async function (tat_ca, ep_don_moi) {
    const ds_ve = (this.ds || []).filter((d) => !d.can_chon_mau);
    const co_da_luu = ds_ve.some((d) => d.trang_thai === 'da_luu');
    let don_moi = !!ep_don_moi;
    if (tat_ca !== false && (co_da_luu || ep_don_moi)) {
      ds_ve.forEach((d) => { d.trang_thai = 'cho'; d.loi = ''; });
      this.luuDs(); this.demDs();
      don_moi = true;
    }
    this.kq_lo = null; this.hoi = null;
    this.doiThe('ds');
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('chayLoNgay', don_moi);
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    return this.chayLo(don_moi);
  };

  /** Đọc chuỗi nhập nhanh 1 loạt cửa (VD: "900x2200, 810x2150x2, D2QT 1600x2700+500, S2L 1400x1200x4") */
  U.docLoNhanh = function (chuoi, mau_md) {
    const ds_mau = this.dsMau();
    const m_md = M.timMau(mau_md, this.cd.mau_rieng) || ds_mau[0];
    const ket_qua = [];
    const dong = String(chuoi || '').split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
    dong.forEach((line) => {
      const m = line.match(/^(?:([A-Za-z0-9_-]+)\s+)?(?:([A-Za-z0-9_-]+)\s+)?(\d{3,4})\s*[xX×*]\s*(\d{3,4})(?:\s*\+\s*(\d{2,4}))?(?:\s*[xX×*]\s*(\d{1,3}))?(?:\s+(.+))?$/);
      if (!m) return;
      let ky_hieu = '', mau_tim = null;
      const t1 = m[1] || '', t2 = m[2] || '';
      if (t1 && t2) {
        const m1 = M.timMau(t1, this.cd.mau_rieng), m2 = M.timMau(t2, this.cd.mau_rieng);
        if (m2) { ky_hieu = t1.toUpperCase(); mau_tim = m2; }
        else if (m1) { mau_tim = m1; ky_hieu = t2.toUpperCase(); }
        else { ky_hieu = t1.toUpperCase(); }
      } else if (t1) {
        const m1 = M.timMau(t1, this.cd.mau_rieng);
        if (m1) mau_tim = m1;
        else ky_hieu = t1.toUpperCase();
      }
      const mau = mau_tim || m_md;
      const rong = Number(m[3]), cao = Number(m[4]);
      const tren_cao = m[5] ? Number(m[5]) : 0;
      const so_luong = m[6] ? Math.max(1, Number(m[6])) : 1;
      const vi_tri = (m[7] || '').trim();
      const goc = { ky_hieu: ky_hieu, so_luong: so_luong, vi_tri: vi_tri, rong: rong, cao: cao, kieu_so: this.cd.kieu_so };
      const c = M.apMau(goc, mau, this.cd, true);
      if (tren_cao > 0) c.tren.cao = tren_cao;
      ket_qua.push(c);
    });
    return ket_qua;
  };

  /** Hộp nhập nhanh 1 loạt cửa (v0.5.5: Chọn mẫu có hình vẽ SVG + Thanh bấm nhập nhanh Rộng×Cao×SL + Danh sách thẻ hình cửa sửa trực tiếp + Gõ/dán chữ) */
  U.moThemLo = function () {
    const self = this;
    if (this._them_lo) { this._them_lo = null; return this.veDs(); }
    this._dan = null;
    const ds_mau_all = this.dsMau();
    let mau_ht = this.f.ma_mau || 'D2QT';
    let loc_nhom = 'tat_ca';
    let ds_tam = [];
    let dang_dong_bo_ta = false;

    const chon_mau = h('select', { style: 'height:25px;font-size:11.5px;max-width:220px;font-weight:700;color:#0a2540' }, ds_mau_all.map((x) => h('option', { value: x.ma, selected: x.ma === mau_ht, text: x.ma + ' — ' + x.ten })));
    const luoi_mau = h('div', { class: 'dai-mau-lo' });

    const hinh_1bo = h('div', { class: 'hinh-xem-1bo', title: 'Hình xem trước bộ cửa đang nhập' });
    const inp_kh = h('input', { type: 'text', style: 'width:50px!important;text-align:center', placeholder: 'D1', title: 'Ký hiệu bộ cửa (để trống sẽ tự đánh D1, D2, S1...)' });
    const inp_r = h('input', { type: 'text', inputmode: 'numeric', style: 'width:62px!important;text-align:right', value: '1400', title: 'Chiều rộng (mm) — nhấn Enter để thêm ngay vào loạt' });
    const inp_c = h('input', { type: 'text', inputmode: 'numeric', style: 'width:62px!important;text-align:right', value: '2700', title: 'Chiều cao phủ bì (mm) — nhấn Enter để thêm ngay vào loạt' });
    const inp_tren = h('input', { type: 'text', inputmode: 'numeric', style: 'width:52px!important;text-align:right', value: '500', placeholder: '0', title: 'Chiều cao ô thoáng trên (mm, nhập 0 nếu không có ô thoáng)' });
    const inp_sl = h('input', { type: 'text', inputmode: 'numeric', style: 'width:40px!important;text-align:center', value: '1', title: 'Số lượng bộ' });
    const inp_vt = h('input', { type: 'text', style: 'width:135px!important', placeholder: 'VD: Tầng 1 - Phòng khách' });
    const lb_1bo = h('span', { class: 'nho2', style: 'font-size:10.5px' });

    const ta = h('textarea', { rows: '2', style: 'font:11.5px/1.4 Consolas,monospace;margin-top:4px', placeholder: 'Gõ hoặc dán nhiều bộ (cách nhau dấu phẩy / xuống dòng): 900x2200, 810x2150x2 WC, D2QT 1600x2700+500 Phòng khách, S2L 1400x1200x4 Phòng ngủ' });
    const tbao = h('div', { class: 'nho2', style: 'margin:4px 0;font-weight:600;color:#0a2540' });
    const xem_truoc = h('div', { class: 'luoi-the-lo' });

    const taoConfig1Bo = () => {
      const m_chon = M.timMau(chon_mau.value, self.cd.mau_rieng) || ds_mau_all[0];
      const r_v = Math.max(200, Math.round(M.so(inp_r.value) || m_chon.rong || 1400));
      const c_v = Math.max(200, Math.round(M.so(inp_c.value) || m_chon.cao || 2200));
      const tr_v = Math.max(0, Math.round(M.so(inp_tren.value) || 0));
      const sl_v = Math.max(1, Math.round(M.so(inp_sl.value) || 1));
      const goc = { ky_hieu: inp_kh.value.trim().toUpperCase(), so_luong: sl_v, vi_tri: inp_vt.value.trim(), rong: r_v, cao: c_v, kieu_so: self.cd.kieu_so, mau_nhom: (self.f && self.f.mau_nhom) || 'xam_da' };
      const cfg = M.apMau(goc, m_chon, self.cd, true);
      if (cfg.tren) cfg.tren.cao = tr_v;
      return cfg;
    };

    const capNhatXem1Bo = () => {
      const cfg = taoConfig1Bo();
      let svg = '';
      try { const kd = self.keHoach(cfg); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 74, cao_max: 64, co_kt: false }); } catch (e) { svg = ''; }
      hinh_1bo.innerHTML = svg;
      if (M.thongThuyBo && M.goiYLoBanDep) {
        const tt = M.thongThuyBo(cfg);
        lb_1bo.innerHTML = '';
        lb_1bo.appendChild(h('span', { class: 'lb-tag ' + (tt.ca_hai_tot ? 'do' : 'den'), text: '🧭 Lỗ Ban TT ' + tt.rong_tt + '×' + tt.cao_tt + ': ' + (tt.ca_hai_tot ? '★ Số Đỏ (' + tt.lb_rong.cung_lon + ' · ' + tt.lb_cao.cung_lon + ')' : tt.lb_rong.cung_lon + ' / ' + tt.lb_cao.cung_lon) }));
        if (!tt.ca_hai_tot) {
          const gy = M.goiYLoBanDep(cfg);
          if (gy && (gy.rong !== cfg.rong || gy.cao !== cfg.cao)) {
            lb_1bo.appendChild(h('button', { type: 'button', class: 'nut-loban', style: 'margin-left:4px;height:19px;font-size:10px', text: '✨ Chỉnh số Đỏ (' + gy.rong + '×' + gy.cao + ')', onclick: () => { inp_r.value = String(gy.rong); inp_c.value = String(gy.cao); capNhatXem1Bo(); } }));
          }
        }
      }
    };

    const chonMau = (ma, doi_kt) => {
      const m_chon = M.timMau(ma, self.cd.mau_rieng);
      if (!m_chon) return;
      mau_ht = m_chon.ma;
      chon_mau.value = m_chon.ma;
      if (doi_kt !== false) {
        inp_r.value = String(m_chon.rong || 1400);
        inp_c.value = String(m_chon.cao || 2200);
        const tr_md = (m_chon.cau_hinh && m_chon.cau_hinh.tren && m_chon.cau_hinh.tren.cao) || 0;
        inp_tren.value = String(tr_md);
      }
      Array.from(luoi_mau.querySelectorAll('.the-mau-lo')).forEach((el) => {
        el.classList.toggle('chon', el.getAttribute('data-ma') === m_chon.ma);
      });
      capNhatXem1Bo();
    };

    const veLuoiMau = () => {
      luoi_mau.textContent = '';
      ds_mau_all.filter((x) => loc_nhom === 'tat_ca' || x.nhom === loc_nhom).forEach((x) => {
        let svg_m = '';
        try {
          const c_m = M.apMau({ mau_nhom: (self.f && self.f.mau_nhom) || 'xam_da' }, x, self.cd);
          const kh_m = self.keHoach(c_m);
          if (kh_m && !kh_m.loi.length) svg_m = M.veSvg(kh_m, { rong: 54, cao_max: 42, co_kt: false });
        } catch (e) { svg_m = ''; }
        const ten_ngan = String(x.ten || '').replace(/^Cửa (đi|sổ)\s+/i, '').replace(/^Vách kính\s+/i, 'Vách ');
        luoi_mau.appendChild(h('div', {
          class: 'the-mau-lo' + (x.ma === mau_ht ? ' chon' : ''),
          'data-ma': x.ma,
          title: x.ma + ' — ' + x.ten + ' (' + x.rong + '×' + x.cao + 'mm) — Bấm để chọn mẫu',
          onclick: () => { chonMau(x.ma, true); inp_r.focus(); inp_r.select(); },
        }, [
          h('div', { class: 'hinh-m', html: svg_m }),
          h('b', { text: x.ma }),
          h('span', { style: 'color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:68px', text: ten_ngan }),
        ]));
      });
    };

    const dongBoChuoiTuDs = () => {
      dang_dong_bo_ta = true;
      ta.value = ds_tam.map((c) => {
        const kh_p = c.ky_hieu ? c.ky_hieu + ' ' : '';
        const tr_p = c.tren && c.tren.cao > 0 ? '+' + c.tren.cao : '';
        const sl_p = (c.so_luong || 1) > 1 ? 'x' + c.so_luong : '';
        const vt_p = c.vi_tri ? ' ' + c.vi_tri : '';
        return kh_p + (c.ma_mau || mau_ht) + ' ' + c.rong + 'x' + c.cao + tr_p + sl_p + vt_p;
      }).join('\n');
      dang_dong_bo_ta = false;
    };

    const veDsTam = () => {
      xem_truoc.textContent = '';
      if (!ds_tam.length) {
        tbao.innerHTML = '💡 <b>Cách nhập nhanh:</b> Bấm chọn <b>hình mẫu cửa</b> ở trên → gõ <b>Rộng × Cao × SL</b> rồi nhấn <b>Enter</b> (hoặc bấm <b>➕ Chèn vào loạt</b>).';
        return;
      }
      const ten_he = (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
      let tong_sl = 0, tong_m2 = 0, tong_tien = 0;
      ds_tam.forEach((c, idx) => {
        const sl = Math.max(1, Number(c.so_luong) || 1);
        tong_sl += sl;
        tong_m2 += (c.rong * c.cao * sl) / 1e6;
        const ut = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
        if (ut) tong_tien += ut.tong;
        let svg = '';
        try { const kd = self.keHoach(c); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 118, cao_max: 56, co_kt: false }); } catch (e) { svg = ''; }
        const hinh_box = h('div', { class: 'hinh-lo', title: M.moTa(c), html: svg });
        const gia_box = h('div', { class: 'nho2', style: 'text-align:center;color:#0052cc;font-weight:700', text: ut ? '~' + M.tien(ut.tong) + ' đ' : '' });
        const capNhatThe = () => {
          try { const kd2 = self.keHoach(c); hinh_box.innerHTML = (kd2 && !kd2.loi.length) ? M.veSvg(kd2, { rong: 118, cao_max: 56, co_kt: false }) : ''; } catch (e) {}
          const ut2 = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
          gia_box.textContent = ut2 ? '~' + M.tien(ut2.tong) + ' đ' : '';
          dongBoChuoiTuDs();
          const t_sl = ds_tam.reduce((a, x) => a + (x.so_luong || 1), 0);
          const t_m2 = Math.round(ds_tam.reduce((a, x) => a + (x.rong * x.cao * (x.so_luong || 1)) / 1e6, 0) * 100) / 100;
          const t_tien = ds_tam.reduce((a, x) => a + ((M.uocTinhBo ? M.uocTinhBo(x, self.cd, ten_he).tong : 0) || 0), 0);
          tbao.innerHTML = '✅ Đã lên danh sách <b>' + ds_tam.length + ' hạng mục</b> (tổng <b>' + t_sl + ' bộ</b> · <b>' + String(t_m2).replace('.', ',') + ' m²</b> · dự toán <b style="color:#0052cc">~' + M.tien(t_tien) + ' đ</b>) — sửa trực tiếp Rộng×Cao×SL trên từng hình:';
        };
        const sel_m = h('select', { style: 'height:20px;font-size:10.5px;font-weight:700;padding:0 2px;width:62px', onchange: (ev) => {
          const m_moi = M.timMau(ev.target.value, self.cd.mau_rieng);
          if (m_moi) {
            const c_moi = M.apMau(c, m_moi, self.cd, true);
            Object.assign(c, c_moi);
            capNhatThe();
          }
        } }, ds_mau_all.map((m) => h('option', { value: m.ma, selected: m.ma === c.ma_mau, text: m.ma })));
        const o_r = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.rong), title: 'Rộng (mm)', oninput: () => { const v = Math.round(M.so(o_r.value) || 0); if (v >= 200) { c.rong = v; capNhatThe(); } } });
        const o_c = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.cao), title: 'Cao (mm)', oninput: () => { const v = Math.round(M.so(o_c.value) || 0); if (v >= 200) { c.cao = v; capNhatThe(); } } });
        const o_sl = h('input', { type: 'text', inputmode: 'numeric', style: 'width:28px!important', value: String(c.so_luong || 1), title: 'Số lượng bộ', oninput: () => { const v = Math.max(1, Math.round(M.so(o_sl.value) || 1)); c.so_luong = v; capNhatThe(); } });
        const o_vt = h('input', { type: 'text', style: 'height:20px!important;font-size:10.5px!important;padding:0 4px!important;width:100%!important;border:1px dashed #cbd5e1!important', value: c.vi_tri || '', placeholder: 'Vị trí lắp đặt...', oninput: () => { c.vi_tri = o_vt.value.trim(); dongBoChuoiTuDs(); } });
        xem_truoc.appendChild(h('div', { class: 'the-cua-lo' }, [
          h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:3px' }, [
            h('b', { style: 'color:#0a2540', text: c.ky_hieu || ('#' + (idx + 1)) }),
            sel_m,
            h('button', { type: 'button', class: 'lien xoa', style: 'font-size:11px;padding:0 3px', title: 'Xoá bộ này khỏi loạt', text: '✕', onclick: () => { ds_tam.splice(idx, 1); dongBoChuoiTuDs(); veDsTam(); } }),
          ]),
          hinh_box,
          h('div', { class: 'hang-kt-lo' }, [o_r, h('span', { text: '×' }), o_c, h('span', { text: '×' }), o_sl]),
          o_vt,
          gia_box,
        ]));
      });
      tbao.innerHTML = '✅ Đã lên danh sách <b>' + ds_tam.length + ' hạng mục</b> (tổng <b>' + tong_sl + ' bộ</b> · <b>' + String(Math.round(tong_m2 * 100) / 100).replace('.', ',') + ' m²</b> · dự toán <b style="color:#0052cc">~' + M.tien(tong_tien) + ' đ</b>) — sửa trực tiếp Rộng×Cao×SL trên từng hình:';
    };

    const chen1BoVaoLo = () => {
      const cfg = taoConfig1Bo();
      const da_co = new Set(self.ds.concat(ds_tam.map((x) => ({ cau_hinh: x }))).map((d) => String((d.cau_hinh && d.cau_hinh.ky_hieu) || '').toUpperCase()).filter(Boolean));
      if (!cfg.ky_hieu) {
        const tien_to = cfg.loai === 'cua_di' ? 'D' : cfg.loai === 'vach' ? 'V' : 'S';
        let n = 1;
        while (da_co.has(tien_to + n)) n++;
        cfg.ky_hieu = tien_to + n;
      }
      ds_tam.push(cfg);
      inp_kh.value = M.kyHieuKe(cfg.ky_hieu);
      dongBoChuoiTuDs();
      veDsTam();
      inp_r.focus(); inp_r.select();
    };

    [inp_kh, inp_r, inp_c, inp_tren, inp_sl, inp_vt].forEach((inp) => {
      inp.addEventListener('input', capNhatXem1Bo);
      inp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); chen1BoVaoLo(); }
      });
    });

    ta.addEventListener('input', () => {
      if (dang_dong_bo_ta) return;
      ds_tam = self.docLoNhanh(ta.value, chon_mau.value);
      veDsTam();
    });
    chon_mau.addEventListener('change', () => chonMau(chon_mau.value, true));

    veLuoiMau();
    chonMau(mau_ht, true);
    veDsTam();

    const them_vao = () => {
      if (!ds_tam.length && ta.value.trim()) ds_tam = self.docLoNhanh(ta.value, chon_mau.value);
      if (!ds_tam.length) {
        chen1BoVaoLo();
      }
      if (!ds_tam.length) return false;
      const ten_he = (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
      ds_tam.forEach((c) => {
        if (!c.ky_hieu) c.ky_hieu = self.kyHieuTuDong(c.loai);
        const gia = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
        self.ds.push({ id: self._idMoi(), cau_hinh: c, trang_thai: 'cho', gia: gia });
      });
      self._them_lo = null;
      self.luuDs(); self.demDs(); self.veNut(); self.veDs();
      return true;
    };

    const thanh_nhom = h('div', { style: 'display:flex;align-items:center;gap:4px;flex-wrap:wrap' }, [
      { ma: 'tat_ca', ten: 'Tất cả (' + ds_mau_all.length + ')' },
      { ma: 'cua_di', ten: '🚪 Cửa đi' },
      { ma: 'cua_so', ten: '🪟 Cửa sổ' },
      { ma: 'vach', ten: '▣ Vách kính' },
    ].map((nh) => h('button', {
      type: 'button',
      class: 'nut-loc-ds' + (loc_nhom === nh.ma ? ' chon' : ''),
      text: nh.ten,
      onclick: (ev) => {
        loc_nhom = nh.ma;
        Array.from(ev.currentTarget.parentNode.querySelectorAll('.nut-loc-ds')).forEach((b) => b.classList.toggle('chon', b === ev.currentTarget));
        veLuoiMau();
      },
    })));

    this._them_lo = h('div', { class: 'tb hoi', style: 'padding:8px 10px' }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:4px' }, [
        h('b', { style: 'color:#0a2540;font-size:12.5px', text: '📐 Nhập nhanh 1 loạt cửa (Chọn mẫu bằng hình ảnh & Bấm thêm siêu tốc):' }),
        h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' }, [
          thanh_nhom,
          chon_mau,
        ]),
      ]),
      luoi_mau,
      h('div', { class: 'thanh-nhap-1bo' }, [
        hinh_1bo,
        h('div', { class: 'cum-o-1bo' }, [
          h('div', { class: 'hang-o-1bo' }, [
            h('label', { class: 'o-nho-1bo' }, ['Ký hiệu', inp_kh]),
            h('label', { class: 'o-nho-1bo' }, ['Rộng', inp_r]),
            h('span', { style: 'font-weight:700;color:#64748b', text: '×' }),
            h('label', { class: 'o-nho-1bo' }, ['Cao', inp_c]),
            h('label', { class: 'o-nho-1bo', title: 'Chiều cao ô thoáng trên (mm)' }, ['+Ô trên', inp_tren]),
            h('label', { class: 'o-nho-1bo' }, ['× SL', inp_sl]),
            h('label', { class: 'o-nho-1bo' }, ['Vị trí', inp_vt]),
            h('button', { type: 'button', class: 'nut nho chinh', style: 'background:#0052cc;border-color:#0052cc', title: 'Chèn bộ cửa này vào danh sách loạt bên dưới (hoặc nhấn phím Enter)', text: '➕ Chèn vào loạt (Enter)', onclick: chen1BoVaoLo }),
          ]),
          h('div', { class: 'hang-o-1bo', style: 'justify-content:space-between' }, [
            h('div', { style: 'display:flex;align-items:center;gap:3px;flex-wrap:wrap' }, [
              h('span', { class: 'nho2', text: 'Vị trí nhanh:' }),
              ...['Tầng 1 - Mặt tiền', 'Phòng khách', 'Phòng ngủ', 'Ban công', 'Bếp', 'WC', 'Tầng 2', 'Tầng 3'].map((vt) => h('button', {
                type: 'button',
                class: 'chip-vt',
                text: vt,
                onclick: () => { inp_vt.value = vt; inp_r.focus(); },
              })),
            ]),
            lb_1bo,
          ]),
        ]),
      ]),
      tbao,
      xem_truoc,
      h('details', { style: 'margin-top:4px;font-size:11.5px;color:#475569' }, [
        h('summary', { style: 'cursor:pointer;font-weight:600;color:#0f4c81', text: '⌨️ Hoặc gõ / dán nhanh bằng chữ (900x2200, D2QT 1600x2700+500 Phòng khách...)' }),
        ta,
      ]),
      h('div', { class: 'nuts', style: 'margin-top:6px' }, [
        h('button', { class: 'nut nho chinh', text: '⚡ Thêm & Vẽ lưu ngay cả loạt', onclick: () => { if (them_vao()) self.chayLoNgay(); } }),
        h('button', { class: 'nut nho chinh', style: 'background:#0284c7;border-color:#0284c7', text: '📥 Thêm vào Danh sách & Tính giá ngay', onclick: () => { them_vao(); } }),
        h('button', { class: 'nut nho', text: 'Đóng', onclick: () => { self._them_lo = null; self.veDs(); } }),
      ]),
    ]);
    this.veDs();
  };

  /** Cấu hình thực sự đem vẽ của một dòng (đã gán hệ nhôm theo mẫu nếu dòng chưa có) */
  U.cauHinhDong = function (d) { const f = M.chuanHoa(d.cau_hinh, this.cd); f.khe_rong = d.cau_hinh.khe_rong; f.khe_cao = d.cau_hinh.khe_cao; f.he_nhom = this.heCuaDong(d); return f; };
  U.veDong = async function (id) {
    const d = this.timDong(id);
    if (!d) return;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('veDong', id);
    const tt = this.dr.sanSang().ok ? this.dr.trangThai() : null;
    if (!tt) { this.kq_lo = { loai: 'loi', html: esc(this.dr.sanSang().ly_do || 'Chưa mở trang Thiết kế.') }; return this.veDs(); }
    let cua_toi = false;
    try { cua_toi = !!this.ban_ve_cua_toi && this.dr.cc().shapeManager.serialize() === this.ban_ve_cua_toi; } catch (e) { cua_toi = false; }
    if (!tt.trong && !tt.ma_bo && !cua_toi && !this._bo_qua_hoi) {
      const self = this;
      this.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ bị xoá để vẽ ' + esc(d.cau_hinh.ky_hieu || 'dòng này') + '.', nut: [{ ten: 'Xoá và vẽ', chinh: true, lam: () => { self._bo_qua_hoi = true; self.veDong(id).then(() => { self._bo_qua_hoi = false; }); } }, { ten: 'Thôi', lam: () => {} }] };
      return this.veDs();
    }
    this.kq_lo = null;
    const r = await this.ve(this.cauHinhDong(d), 'moi', true);
    if (r) { d.trang_thai = 'da_ve'; d.loi = ''; d.ma_bo = ''; this.dang_mo = d.id; try { this.anh[d.id] = this.dr.chupHinh(); } catch (e) { /* bỏ qua */ } this.kq_lo = { loai: r.doi_chieu.dung && !r.canh_bao.length ? 'tot' : 'cb', html: 'Đã vẽ <b>' + esc(d.cau_hinh.ky_hieu || '') + '</b>' + (r.doi_chieu.dung ? '' : ' — đối chiếu KHÔNG khớp, xem lại') + (r.canh_bao.length ? ': ' + r.canh_bao.map(esc).join('; ') : '') + '. Xem trên WindoorCraft rồi bấm <b>Lưu lại</b>; dòng sẽ tự chuyển sang "Đã lưu".' }; }
    else { d.trang_thai = 'loi'; d.loi = this.loi_cuoi || 'Không vẽ được'; this.kq_lo = { loai: 'loi', html: '<b>' + esc(d.cau_hinh.ky_hieu || 'Dòng') + ':</b> ' + esc(d.loi) }; }
    this.luuDs(); this.demDs(); this.veDs();
  };

  U.hoiLo = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('hoiLo');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    const tt = this.dr.trangThai();
    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu' && !d.can_chon_mau);
    const chua_he = con.filter((d) => !self.heCuaDong(d));
    const he = {};
    con.forEach((d) => { const i = self.heCuaDong(d); const t = i ? self.tenHe(i) || ('mã ' + i) : 'hệ đang chọn: ' + ((tt.he_nhom && tt.he_nhom.ten) || '?'); he[t] = (he[t] || 0) + 1; });
    const loi = con.map((d) => ({ d: d, k: self.keHoach(self.cauHinhDong(d)) })).filter((x) => x.k.loi.length);
    let html = 'Sẽ vẽ và lưu <b>' + con.length + ' dòng</b> lần lượt vào WindoorCraft, mỗi dòng mất vài giây. Hệ nhôm:<ul>' + Object.keys(he).map((t) => '<li>' + he[t] + ' dòng — ' + esc(t) + '</li>').join('') + '</ul>';
    if (chua_he.length) html += '<b>' + chua_he.length + ' dòng chưa gán hệ nhôm</b> sẽ dùng hệ đang chọn — bóc tách sai nếu hệ không đúng loại cửa. Gán ở thẻ Cài đặt → "Hệ nhôm theo mẫu".<br>';
    const co_kinh = con.filter((d) => d.cau_hinh.kinh).length;
    html += 'Kính: ' + (co_kinh ? '<b>' + co_kinh + ' dòng</b> ghi loại kính riêng, ' + (con.length - co_kinh ? (con.length - co_kinh) + ' dòng còn lại' : 'không dòng nào') + ' dùng loại mặc định của hệ nhôm.' : 'cả ' + con.length + ' dòng dùng loại mặc định của hệ nhôm.') + '<br>';
    if (loi.length) html += '<b>' + loi.length + ' dòng đang lỗi kích thước</b> sẽ bị bỏ qua: ' + loi.map((x) => esc(x.d.cau_hinh.ky_hieu || '?')).join(', ') + '.<br>';
    if (!tt.trong && !tt.ma_bo) html += '<b>Bản vẽ đang mở chưa lưu sẽ bị xoá.</b><br>';
    const nut = [];
    if (tt.ma_don) {
      html += 'Đang mở đơn hàng <b>#' + esc(tt.ma_don) + '</b>.';
      nut.push({ ten: 'Thêm vào đơn #' + tt.ma_don, chinh: true, lam: () => self.chayLo(false) });
      nut.push({ ten: 'Tạo đơn hàng mới', lam: () => self.chayLo(true) });
    } else {
      html += 'Bộ đầu tiên sẽ mở một <b>đơn hàng mới</b>, các bộ sau vào cùng đơn đó.';
      nut.push({ ten: 'Bắt đầu', chinh: true, lam: () => self.chayLo(false) });
    }
    nut.push({ ten: 'Thôi', lam: () => {} });
    this.hoi = { html: html, nut: nut };
    this.veDs();
  };
  U.chayLo = async function (don_moi) {
    const self = this;
    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu' && !d.can_chon_mau);
    this.lo = { i: 0, tong: con.length, dung: false, ten: '' };
    this.kq_lo = null; this.hoi = null;
    let xong = 0, ma_don = '';
    const hong = [];
    try {
      if (don_moi) await this.dr.donMoi();
      for (let i = 0; i < con.length; i++) {
        const d = con[i];
        if (this.lo.dung) break;
        if (!d.cau_hinh.ky_hieu) d.cau_hinh.ky_hieu = this.kyHieuTuDong(d.cau_hinh.loai);
        this.lo.i = i; this.lo.ten = d.cau_hinh.ky_hieu || M.moTa(d.cau_hinh);
        this.dang_mo = null; this.veDs();
        const f = this.cauHinhDong(d);
        const kh = this.keHoach(f);
        if (kh.loi.length) { d.trang_thai = 'loi'; d.loi = kh.loi[0]; hong.push(d); this.luuDs(); continue; }
        try {
          const r = await this.dr.ve(kh, { che_do: 'moi' });
          this.duaRaChoTrong();
          if (!r.doi_chieu.dung) throw new Error('Vẽ ra không khớp yêu cầu (' + r.doi_chieu.muc.filter((m) => !m.ok).map((m) => m.ten).join(', ') + ') — chưa lưu.');
          const tt_ = { ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu };
          this.dr.dienThongTin(tt_);
          try { d.gia = this._goiGia(await this.dr.tinhGia(), r); } catch (e) { delete d.gia; } // giá chỉ để xem; lỗi tính giá không chặn việc lưu
          this.anh[d.id] = this.dr.chupHinh();
          await cho(120);
          const l = await this.dr.luu({ thong_tin: tt_ });
          this.duaRaChoTrong();
          d.trang_thai = 'da_luu'; d.ma_bo = l.ma_bo; d.ma_don = l.ma_don; d.loi = r.canh_bao.join('; ');
          ma_don = l.ma_don; xong += 1;
          try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
        } catch (e) {
          d.trang_thai = 'loi'; d.loi = e && e.message ? e.message : String(e); hong.push(d);
          this.luuDs();
          break; // dừng ở lỗi đầu tiên để người dùng xem, không lưu tiếp bừa
        }
        this.luuDs(); this.demDs();
      }
    } catch (e) {
      hong.push({ cau_hinh: { ky_hieu: '' }, loi: e && e.message ? e.message : String(e) });
    }
    const dung_giua = this.lo.dung;
    this.lo = null;
    let html = 'Đã vẽ và lưu <b>' + xong + ' / ' + con.length + '</b> dòng' + (ma_don ? ' vào đơn hàng <b>#' + esc(ma_don) + '</b>' : '') + '.';
    if (hong.length) html += '<br><b>Dừng ở ' + esc(hong[0].cau_hinh.ky_hieu || 'một dòng') + ':</b> ' + esc(hong[0].loi || '') + '<br>Sửa xong bấm lại nút vẽ và lưu — các dòng đã lưu không bị làm lại.';
    else if (dung_giua) html += ' Đã dừng theo yêu cầu.';
    if (ma_don && !hong.length && !dung_giua) html += '<br>Bóc tách, báo giá, bản vẽ sản xuất của đơn đã có sẵn trong WindoorCraft:';
    this.kq_lo = { loai: hong.length ? 'loi' : 'tot', html: html, nut: ma_don ? this.nutSauLuu(ma_don) : null };
    if (xong > 0) { try { this.luuVaoTuDon(true); } catch (e) { /* bỏ qua */ } }
    this.luuDs(); this.demDs(); this.veDs(); this.veNut(); this.nhip();
  };

  /** Các nút đi tiếp khi đơn đã lưu: xuất bản vẽ khung tên, mở đơn hàng, trang In, trang Tối ưu cắt */
  U.nutSauLuu = function (ma_don) {
    const self = this;
    // rời trang Thiết kế khi bản vẽ còn dở thì hỏi trước
    const roi = (lam) => () => {
      if (!self.dr.chuaLuu()) return lam();
      self.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ mất khi rời trang Thiết kế.', nut: [{ ten: 'Vẫn mở', chinh: true, lam: lam }, { ten: 'Thôi', lam: () => {} }] };
      self.veDs();
      return undefined;
    };
    const mo_don = roi(() => self.dr.moDon(ma_don));
    return [
      h('button', { class: 'nut nho chinh', title: 'Mở trang Báo giá gửi khách có hình vẽ từng bộ cửa (in A4, lưu PDF, xuất file Word/HTML hoặc copy gửi Zalo)', text: '📄 Báo giá gửi khách (có hình)', onclick: () => self.moBaoGia() }),
      h('button', { class: 'nut nho chinh', title: 'Mở Bản vẽ kỹ thuật theo Khung tên riêng của xưởng (A4 Ngang, 100% tiếng Việt, sửa chữ & logo trực tiếp)', text: '📐 Bản vẽ Khung tên (của tôi)', onclick: () => self.sanXuat('khung_ten') }),
      h('button', { class: 'nut nho', title: 'Trang đơn hàng của WindoorCraft: xem bóc tách từng bộ, điền khách hàng, xác nhận đơn', text: 'Mở đơn hàng #' + ma_don, onclick: mo_don }),
      h('button', { class: 'nut nho', title: 'Mở trang In của WindoorCraft ở thẻ mới: báo giá, bản vẽ sản xuất, danh sách kính, phụ kiện…', text: 'In báo giá · bản vẽ', onclick: () => { if (!self.dr.moIn(ma_don)) mo_don(); } }),
      h('button', { class: 'nut nho', title: 'Trang Tối ưu cắt nhôm của WindoorCraft cho đơn này (bấm Thực hiện → Lưu lại ở đó để có Danh sách nhôm, Bảng tối ưu)', text: 'Tối ưu cắt', onclick: roi(() => self.dr.moToiUu(ma_don)) }),
    ];
  };

  U._goiGia = function (g, r) {
    M.ghiMaDaGap(this.cd.gia_von, g.von); ghi(KHO.cd, this.cd);
    return { tong: g.tong, dien_tich: g.dien_tich, so_luong: g.so_luong, he_nhom: g.he_nhom, kinh: (r && r.kinh && r.kinh.ten) || '', von: g.von || [], boc_tach: g.boc_tach || null, luc: Date.now() };
  };
  /** Chữ "vốn … · lãi … (…%)" cho một bộ */
  U.chuLai = function (gia) {
    if (this.anVon()) return '';
    const l = M.laiBo(gia, this.cd.gia_von);
    if (!l) return '';
    return 'Giá vốn <b>' + M.tien(l.von) + '</b> · lãi <b style="color:' + (l.lai < 0 ? '#b03a2e' : '#1d5c37') + '">' + M.tien(l.lai) + ' đ (' + String(l.pt).replace('.', ',') + '%)</b>' + (this.coGiaVonRieng() ? '' : ' <span class="nho2">— đang dùng giá vốn trong WindoorCraft; đặt giá của xưởng ở Cài đặt → Giá vốn</span>');
  };
  U.coGiaVonRieng = function () { const gv = this.cd.gia_von || {}; return Number(gv.nhom_kg) > 0 || Object.keys(gv.theo_ma || {}).length > 0; };
  U.hoiTinhGia = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('hoiTinhGia');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    const tt = this.dr.trangThai();
    const n = this.ds.filter((d) => !d.gia && !d.can_chon_mau).length;
    let html = 'Tiện ích sẽ vẽ lần lượt <b>' + n + ' dòng</b> và hỏi giá WindoorCraft, mỗi dòng vài giây. <b>Không lưu</b> gì vào đơn hàng.';
    if (!tt.trong && !tt.ma_bo) html += '<br><b>Bản vẽ đang mở chưa lưu sẽ bị xoá.</b>';
    if (tt.ma_bo) html += '<br>Bộ đang mở (đã lưu) không bị đổi — tiện ích vẽ trên bản vẽ mới.';
    this.hoi = { html: html, nut: [{ ten: 'Tính giá', chinh: true, lam: () => self.chayTinhGia() }, { ten: 'Thôi', lam: () => {} }] };
    this.veDs();
  };
  U.chayTinhGia = async function (ds_lam, sau) {
    const self = this;
    const con = ds_lam || this.ds.filter((d) => !d.gia && !d.can_chon_mau);
    this.lo = { i: 0, tong: con.length, dung: false, ten: '', viec: 'gia' };
    this.kq_lo = null; this.hoi = null;
    let xong = 0;
    const hong = [];
    for (let i = 0; i < con.length; i++) {
      const d = con[i];
      if (this.lo.dung) break;
      this.lo.i = i; this.lo.ten = d.cau_hinh.ky_hieu || M.moTa(d.cau_hinh);
      this.dang_mo = null; this.veDs();
      const f = this.cauHinhDong(d);
      const kh = this.keHoach(f);
      if (kh.loi.length) { hong.push({ d: d, loi: kh.loi[0] }); continue; }
      try {
        const r = await this.dr.ve(kh, { che_do: 'moi' });
        this.duaRaChoTrong();
        this.dr.dienThongTin({ ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu });
        d.gia = this._goiGia(await this.dr.tinhGia(), r);
        this.anh[d.id] = this.dr.chupHinh();
        if (d.trang_thai === 'loi') { d.trang_thai = 'cho'; d.loi = ''; }
        xong += 1;
        try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
      } catch (e) { hong.push({ d: d, loi: e && e.message ? e.message : String(e) }); }
      this.luuDs();
    }
    this.lo = null;
    const b = M.bangBaoGia(this.ds, this.cd.bao_gia);
    let html = 'Đã tính giá <b>' + xong + ' / ' + con.length + '</b> dòng. Tổng có giá: <b>' + M.tien(b.tong) + ' đ</b>.';
    if (hong.length) html += '<br>Chưa tính được: ' + hong.map((x) => '<b>' + esc(x.d.cau_hinh.ky_hieu || '?') + '</b> (' + esc(x.loi) + ')').join('; ');
    this.kq_lo = { loai: hong.length ? 'cb' : 'tot', html: html, nut: b.dong.length ? [h('button', { class: 'nut nho chinh', text: 'Mở báo giá', onclick: () => self.moBaoGia() })] : null };
    this.luuDs(); this.demDs(); this.veDs(); this.nhip();
    if (sau && !hong.length && xong === con.length) return sau();
    return undefined;
  };
  /** Tính giá nhanh 1 giây theo định mức Hệ nhôm · Kính · Phụ kiện khoá của xưởng (không cần vẽ vào WindoorCraft) */
  U.tinhNhanhDs = function () {
    const self = this;
    let dem = 0;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      const f = self.cauHinhDong(d);
      const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
      d.gia = M.uocTinhBo(f, self.cd, ten_he);
      dem += 1;
    });
    this.luuDs();
    const b = M.bangBaoGia(this.ds, this.cd.bao_gia, this.cd);
    this.kq_lo = { loai: 'tot', html: '⚡ Đã tính nhanh <b>' + dem + ' dòng</b> (Nhôm theo hệ + Kính + Phụ kiện khoá): Tổng bán <b>' + M.tien(b.tong) + ' đ</b>.', nut: b.dong.length ? [h('button', { class: 'nut nho chinh', text: 'Mở báo giá', onclick: () => self.moBaoGia() })] : null };
    this.veDs();
  };
  /** Trang báo giá in được (có hình từng bộ cửa), mở ở thẻ mới hoặc tải về gửi khách */
  U.moBaoGia = function () {
    const self = this;
    let tu_tinh = 0;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
        tu_tinh += 1;
      }
      if (self.anh && self.anh[d.id]) d.anh = self.anh[d.id];
    });
    if (tu_tinh) { this.luuDs(); this.veDs(); }
    const tt = { khach: (this.cd.bao_gia_khach || ''), cong_trinh: (this.cd.bao_gia_cong_trinh || ''), cai_dat: this.cd, anh: this.anh };
    const html = M.htmlBaoGia(this.ds, this.cd.bao_gia, tt);
    let w = null;
    try { w = G.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank'); } catch (e) { w = null; }
    if (w) return true;
    this.taiVe('bao-gia-' + new Date().toISOString().slice(0, 10) + '.html', html, 'text/html;charset=utf-8'); // trình duyệt chặn cửa sổ mới → tải file về
    return false;
  };
  /** Chép chữ vào bộ nhớ tạm (chạy đồng bộ bằng textarea + execCommand trước, kèm navigator.clipboard dự phòng) */
  U.chepChu = function (txt) {
    let ok = false;
    try {
      const doc = (this.host && this.host.ownerDocument) || G.document;
      if (doc && doc.body) {
        const ta = doc.createElement('textarea');
        ta.value = String(txt || '');
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;pointer-events:none;z-index:2147483647';
        doc.body.appendChild(ta);
        ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
        ok = doc.execCommand('copy');
        doc.body.removeChild(ta);
      }
    } catch (e) { ok = false; }
    try {
      if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
        G.navigator.clipboard.writeText(String(txt || '')).catch(() => {});
        ok = true;
      }
    } catch (e) { /* bỏ qua */ }
    return ok;
  };
  /** Đẩy trang Báo giá bản Khách hàng lên Cloud + Máy chủ xưởng để lấy đường Link Online gửi Zalo */
  U.taoLinkBaoGiaOnline = async function (html_khach, tt) {
    const sx = (this.cd && this.cd.san_xuat) || {};
    const may_chu = String(sx.may_chu || 'http://localhost:8080').replace(/\/+$/, '');
    const p_cloud = (async () => {
      try {
        const r = await G.fetch('https://bytebin.lucko.me/post', { method: 'POST', headers: { 'Content-Type': 'text/html; charset=utf-8' }, body: html_khach });
        if (!r.ok) return '';
        const j = await r.json();
        return j && j.key ? ('https://bytebin.lucko.me/' + j.key) : '';
      } catch (e) { return ''; }
    })();
    const p_local = (async () => {
      if (!may_chu) return '';
      try {
        const r = await G.fetch(may_chu + '/api/bao-gia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ html: html_khach, khach: tt && tt.khach, cong_trinh: tt && tt.cong_trinh }) });
        if (!r.ok) return '';
        const j = await r.json();
        return j && j.ok && j.url ? j.url : '';
      } catch (e) { return ''; }
    })();
    const [cloud, loc] = await Promise.all([p_cloud, p_local]);
    const la_local = /localhost|127\.0\.0\.1|192\.168\./i.test(loc);
    const chinh = (!la_local && loc) ? loc : (cloud || loc);
    const phu = (chinh === cloud && loc) ? loc : ((chinh === loc && cloud) ? cloud : '');
    return { link: chinh, link_phu: phu };
  };
  /** Copy nội dung Báo giá + Tạo Link Online gửi khách ngay tại bảng Danh sách (1-click) */
  U.copyZaloNhanh = async function () {
    const self = this;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
      if (self.anh && self.anh[d.id]) d.anh = self.anh[d.id];
    });
    this.luuDs();
    const tt = { khach: (this.cd.bao_gia_khach || ''), cong_trinh: (this.cd.bao_gia_cong_trinh || ''), cai_dat: this.cd, anh: this.anh };
    const txt0 = M.taoTinZalo(this.ds, this.cd.bao_gia, tt);
    this.chepChu(txt0);
    this.kq_lo = { loai: 'hoi', html: '✅ Đã copy nội dung Báo giá! ⏳ Đang tạo <b>Link Báo giá Online (có hình vẽ cửa)</b> để gửi khách…' };
    this.veDs();
    const ds_khach = (this.ds || []).map((d) => Object.assign({}, d, { anh: '' }));
    const html_khach = M.htmlBaoGia(ds_khach, this.cd.bao_gia, Object.assign({}, tt, { anh: null, che_do_khach: true }));
    const kq = await this.taoLinkBaoGiaOnline(html_khach, tt);
    const link = kq.link || '';
    const txt_full = M.taoTinZalo(this.ds, this.cd.bao_gia, Object.assign({}, tt, { link_online: link }));
    this.chepChu(txt_full);
    this.kq_lo = {
      loai: 'tot',
      html: (link
        ? '✅ <b>Đã tạo Link Báo giá Online &amp; tự động Copy vào bộ nhớ tạm!</b> Anh mở Zalo bấm <b>Ctrl+V (Dán)</b> là gửi được cả nội dung + Link xem hình cửa Online:<br>' +
          '<div style="margin:6px 0;padding:6px 8px;background:#fff;border:1px solid #86efac;border-radius:5px;font-size:12px">' +
          '🌐 Link gửi khách: <a href="' + esc(link) + '" target="_blank" style="color:#0052cc;font-weight:700;word-break:break-all">' + esc(link) + '</a>' +
          (kq.link_phu ? '<div class="nho2" style="margin-top:2px">🏠 Link mạng nội bộ xưởng: <a href="' + esc(kq.link_phu) + '" target="_blank">' + esc(kq.link_phu) + '</a></div>' : '') +
          '</div>'
        : '✅ <b>Đã copy nội dung Báo giá vào bộ nhớ tạm!</b> Anh mở Zalo bấm <b>Ctrl+V (Dán)</b> để gửi khách ngay.') +
        '<textarea readonly rows="5" style="width:100%;margin-top:4px;font:11.5px/1.4 Consolas,monospace;padding:6px;border:1px solid #cbd5e1;border-radius:4px;background:#f8fafc" onclick="this.select()">' + esc(txt_full) + '</textarea>',
      nut: [
        h('button', { class: 'nut nho chinh', text: '📋 Copy lại (Tin nhắn + Link)', onclick: (ev) => { self.chepChu(txt_full); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy! Qua Zalo bấm Ctrl+V'; } }),
        h('button', { class: 'nut nho', text: '📝 Chỉ Copy chữ (không Link)', onclick: (ev) => { self.chepChu(txt0); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy riêng chữ!'; } }),
        link ? h('button', { class: 'nut nho', text: '🔗 Copy riêng Link', onclick: (ev) => { self.chepChu(link); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy Link!'; } }) : null,
        link ? h('button', { class: 'nut nho', text: '↗ Xem thử Link Online', onclick: () => { try { G.open(link, '_blank'); } catch (e) {} } }) : null,
        h('button', { class: 'nut nho', text: '📸 Mở Báo giá (Copy Ảnh / In PDF)', onclick: () => self.moBaoGia() }),
      ].filter(Boolean),
    };
    this.veDs();
    return { txt: txt_full, link: link };
  };

  // ------------------------------------------------------------------ chế độ nhân viên (ẩn giá vốn, lãi)
  U.anVon = function () { return !!(this.cd.nhan_vien && this.cd.nhan_vien.khoa); };
  U.veKhoa = function () {
    const k = this.e.nut_khoa;
    if (!k) return;
    const an = this.anVon();
    k.textContent = an ? '🔒' : '🔓';
    k.title = an ? 'Chế độ nhân viên: đang ẩn giá vốn, lãi — bấm để mở khoá bằng mã PIN' : (this.cd.nhan_vien && this.cd.nhan_vien.ma ? 'Bấm để ẩn giá vốn, lãi (chế độ nhân viên)' : 'Ẩn giá vốn, lãi cho nhân viên báo giá — đặt mã PIN trước');
    k.classList.toggle('dang', an);
  };
  U.lamMoiHet = function () { this.veKhoa(); this.veNut(); this.veDs(); this.dungCd(); };
  U.bamKhoa = function () {
    const nv = this.cd.nhan_vien = Object.assign({ khoa: false, ma: '' }, this.cd.nhan_vien || {});
    if (!nv.khoa && nv.ma) { nv.khoa = true; ghi(KHO.cd, this.cd); this.lamMoiHet(); return; }
    this.doiThe('cd'); this.dungCd();
    const o = this.e.s.cd.querySelector('input[data-pin]');
    if (o) o.focus();
  };
  U.khoaNv = function (pin) {
    const p = String(pin || '').trim();
    if (!/^\d{4,8}$/.test(p)) return 'Mã PIN gồm 4–8 chữ số.';
    this.cd.nhan_vien = { khoa: true, ma: M.bamPin(p) }; ghi(KHO.cd, this.cd); this.lamMoiHet();
    return '';
  };
  U.moKhoaNv = function (pin) {
    const nv = this.cd.nhan_vien || {};
    if (!nv.ma || M.bamPin(pin) !== nv.ma) return 'Sai mã PIN.';
    nv.khoa = false; ghi(KHO.cd, this.cd); this.lamMoiHet();
    return '';
  };

  // ------------------------------------------------------------------ sản xuất: bản vẽ SX, file cắt, gửi máy cắt
  U.boSanXuat = function () {
    const self = this;
    return this.ds.filter((d) => !d.can_chon_mau).map((d) => {
      const c = d.cau_hinh, f = self.cauHinhDong(d);
      let kh = null; try { kh = self.keHoach(f); } catch (e) { kh = null; }
      let svg = ''; try { svg = kh && M.veSvg ? M.veSvg(kh, { rong: 420, cao_max: 380, co_kt: true }) : ''; } catch (e) { svg = ''; }
      const pk_bo = M.tinhPhuKienBo ? M.tinhPhuKienBo(f, self.cd) : null;
      return { id: d.id, cau_hinh: f, pk_bo: pk_bo, phu_kien: pk_bo ? pk_bo.tom_tat : '', ky_hieu: c.ky_hieu || '', so_luong: c.so_luong || 1, vi_tri: c.vi_tri || '', ghi_chu: c.ghi_chu || '', mo_ta: M.moTa(c), he_nhom: (d.gia && d.gia.he_nhom) || self.tenHe(self.heCuaDong(d)), kinh: c.kinh || (d.gia && d.gia.kinh) || '', rong: kh ? kh.rong : c.rong, cao: kh ? kh.cao : c.cao, anh: self.anh[d.id] || '', svg: svg, ma_don: d.ma_don || '', boc_tach: (d.gia && d.gia.boc_tach) || null, gia: d.gia ? { tong: d.gia.tong, von: (() => { const l = M.laiBo(d.gia, self.cd.gia_von); return l ? l.von : null; })() } : null };
    });
  };
  U.tenDonSx = function (bo) {
    const don = Array.from(new Set(bo.map((b) => b.ma_don).filter(Boolean)));
    if (don.length === 1) return 'HĐ ' + don[0];
    return this.cd.bao_gia_cong_trinh || ('DS ' + new Date().toISOString().slice(0, 10));
  };
  U.sanXuat = async function (viec, ep_nhanh) {
    const self = this;
    const can_bt = viec !== 'tem' && viec !== 'phieu_giao' && viec !== 'khung_ten';
    const thieu = (can_bt && !ep_nhanh) ? this.ds.filter((d) => !d.can_chon_mau && !(d.gia && d.gia.boc_tach)) : [];
    if (thieu.length) {
      if (!this.dr.sanSang().ok) await this.damBaoTrangVe('sanXuat', viec);
      const ss = this.dr.sanSang();
      if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
      const tt = this.dr.trangThai();
      let html = '<b>' + thieu.length + ' dòng</b> chưa có số bóc tách. Tiện ích sẽ vẽ lần lượt từng dòng để WindoorCraft bóc tách (như Tính giá), <b>không lưu</b> gì, rồi ' + ({ ban_ve: 'mở bản vẽ sản xuất', excel: 'tải file cắt Excel', gui: 'gửi lên xưởng' }[viec]) + '.';
      if (tt && !tt.trong && !tt.ma_bo) html += '<br><b>Bản vẽ đang mở chưa lưu sẽ bị xoá.</b>';
      this.hoi = { html: html, nut: [{ ten: 'Làm', chinh: true, lam: () => self.chayTinhGia(thieu, () => self.sanXuat(viec)) }, { ten: '⚡ Bóc tách nhanh (1 giây)', lam: () => self.sanXuat(viec, true) }, { ten: 'Thôi', lam: () => {} }] };
      return this.veDs();
    }
    const bo = this.boSanXuat().map((b) => (ep_nhanh && !b.boc_tach && M.bocTachTuKeHoach) ? Object.assign({}, b, { boc_tach: M.bocTachTuKeHoach(b, self.cd) }) : b);
    const don = this.tenDonSx(bo);
    const sx = this.cd.san_xuat || {};
    const bg = this.cd.bao_gia || {};
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cong_ty: bg.cong_ty, dia_chi: bg.dia_chi, dien_thoai: bg.dien_thoai, khung_ten: this.cd.khung_ten || {}, cai_dat: this.cd, cay: sx.cay, hao_dau: sx.hao_dau, mach: sx.mach };
    const ten_tep = don.replace(/[^\w\u00C0-\u1EF9 -]+/g, '').trim().replace(/\s+/g, '-');
    if (viec === 'ban_ve' || viec === 'khung_ten') return this.moTrang(M.htmlBanVe(bo, tt), 'ban-ve-san-xuat-' + ten_tep + '.html');
    if (viec === 'tem') return this.moTrang(M.htmlTem(bo, tt), 'tem-nhan-' + ten_tep + '.html');
    if (viec === 'phieu_giao') return this.moTrang(M.htmlPhieuGiao(bo, tt), 'phieu-ban-giao-' + ten_tep + '.html');
    if (viec === 'excel') { this.taiVe('cat-nhom-' + ten_tep + '.xlsx', M.xlsxCat(bo, tt), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); this.kq_lo = { loai: 'tot', html: 'Đã tải <b>cat-nhom-' + esc(ten_tep) + '.xlsx</b> — ' + M.dsCat(bo).length + ' dòng cắt, ' + M.toiUuCay(M.dsCat(bo), tt).length + ' cây nhôm.' }; return this.veDs(); }
    return this.guiMayCat(bo, tt);
  };
  /** Mở Phiếu Đặt Hàng Gia Công Kính Nhà Máy (A4 Gộp kích thước + Copy Zalo nhà máy) */
  U.moPhieuDatKinh = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlPhieuDatKinh(bo, tt), 'phieu-dat-kinh-CTG.html');
  };
  /** Xuất file Excel (.xlsx) Đơn đặt kính nhà máy */
  U.xuatExcelDatKinh = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const ten_tep = don.replace(/[^\w\u00C0-\u1EF9 -]+/g, '').trim().replace(/\s+/g, '-');
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    this.taiVe('dat-kinh-' + ten_tep + '.xlsx', M.xlsxDatKinh(bo, tt), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };
  /** Mở Biên bản Khảo sát & Chốt Kích thước Ô chờ Thực tế Công trình (A4) */
  U.moPhieuKhaoSat = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlPhieuKhaoSat(bo, tt), 'phieu-khao-sat-CTG.html');
  };
  /** Mở Bảng Tổng hợp Vật tư Sản xuất · Sơ đồ Cắt Thanh Nhôm 5.8m & Dự toán Lãi/Lỗ (A4) */
  U.moBangVatTu = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const sx = this.cd.san_xuat || {};
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd, cay: sx.cay, an_von: this.anVon() };
    return this.moTrang(M.htmlBangVatTu(bo, tt), 'bang-vat-tu-cat-nhom-CTG.html');
  };
  /** Mở Bảng Phối cảnh Mặt đứng Toàn Công trình theo đúng tỷ lệ thực tế (A4 Landscape) */
  U.moBangMatDung = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlBangMatDung(bo, tt), 'phoi-canh-mat-dung-CTG.html');
  };
  /** Mở Bảng Quyết toán Nghiệm thu Thực tế & Thu Công nợ Cuối (A4) */
  U.moQuyetToan = function () {
    const ds = this.ds.map((d) => {
      if (d.can_chon_mau) return d;
      const f = this.cauHinhDong(d);
      const ten_he = this.tenHe(this.heCuaDong(d)) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      const gia = d.gia || (M.uocTinhBo ? M.uocTinhBo(f, this.cd, ten_he) : null);
      return Object.assign({}, d, { cau_hinh: f, gia: gia });
    });
    const tt = { khach: this.cd.bao_gia_khach || '', cong_trinh: this.cd.bao_gia_cong_trinh || '', ngay: new Date().toISOString().slice(0, 10), cai_dat: this.cd };
    return this.moTrang(M.htmlQuyetToan(ds, this.cd.bao_gia, tt), 'quyet-toan-nghiem-thu-CTG.html');
  };
  /** Mở Phòng Trưng Bày Phối Cảnh 3D Đóng/Mở Cánh & Ướm Thử Lên Ảnh Nhà Thật */
  U.moPhoiCanh3D = function (tu_ve) {
    let bo = this.boSanXuat();
    if (tu_ve || !bo.length) {
      const f = this.docForm();
      let kh = null; try { kh = this.keHoach(f); } catch (e) { kh = null; }
      let svg = ''; try { svg = kh && M.veSvg ? M.veSvg(kh, { rong: 420, cao_max: 380, co_kt: true }) : ''; } catch (e) { svg = ''; }
      const pk_bo = M.tinhPhuKienBo ? M.tinhPhuKienBo(f, this.cd) : null;
      const ten_he = (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      const b_ve = { id: 0, cau_hinh: f, pk_bo: pk_bo, phu_kien: pk_bo ? pk_bo.tom_tat : '', ky_hieu: f.ky_hieu || 'D1', so_luong: f.so_luong || 1, vi_tri: f.vi_tri || 'Đang thiết kế', mo_ta: M.moTa(f), he_nhom: ten_he, kinh: f.kinh || '', rong: kh ? kh.rong : f.rong, cao: kh ? kh.cao : f.cao, svg: svg };
      bo = [b_ve].concat(bo);
    }
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlPhoiCanh3D(bo, tt), 'phoi-canh-3d-uom-anh-CTG.html');
  };
  /** Mở Sổ Bảo Hành Điện Tử & Chứng Nhận Chất Lượng Cửa Nhôm Kính Có Mã QR (A4) */
  U.moSoBaoHanh = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlSoBaoHanh(bo, tt), 'so-bao-hanh-dien-tu-CTG.html');
  };
  /** Hộp chọn 1-Click Thư viện Combo Cửa Mẫu theo Công trình (v0.5.5: Hiển thị hình vẽ CAD trực quan từng bộ cửa + Tick chọn & sửa nhanh Rộng×Cao×SL ngay trên thẻ hình) */
  U.veHopCombo = function (ban) {
    if (!this._mo_combo || !M.COMBO_CONG_TRINH) return null;
    const self = this;
    const ds_mau_all = this.dsMau();
    const ten_he = (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
    const the = M.COMBO_CONG_TRINH.map((cb) => {
      const ds_cfg = M.taoComboCongTrinh(cb.ma, self.cd).map((c) => {
        c._chon = true;
        c.mau_nhom = (self.f && self.f.mau_nhom) || 'xam_da';
        return c;
      });
      const luoi_cua = h('div', { class: 'luoi-the-combo' });
      const tom_tat_cb = h('div', { class: 'nho2', style: 'color:#166534;font-weight:600' });
      const nut_tao = h('button', { type: 'button', class: 'nut nho chinh', disabled: ban, text: '⚡ Tạo đơn mẫu này' });

      const capNhatTongCb = () => {
        const ds_chon = ds_cfg.filter((x) => x._chon !== false);
        const tong_bo = ds_chon.reduce((s, b) => s + (b.so_luong || 1), 0);
        const tong_m2 = Math.round(ds_chon.reduce((s, b) => s + (b.rong * b.cao * (b.so_luong || 1)) / 1e6, 0) * 100) / 100;
        const tong_tien = ds_chon.reduce((s, b) => s + ((M.uocTinhBo ? M.uocTinhBo(b, self.cd, ten_he).tong : 0) || 0), 0);
        tom_tat_cb.innerHTML = esc(cb.mo_ta) + ' — Đang chọn <b>' + ds_chon.length + ' hạng mục</b> (<b>' + tong_bo + ' bộ</b> · <b>~' + String(tong_m2).replace('.', ',') + ' m²</b> · dự toán <b style="color:#0052cc">~' + M.tien(tong_tien) + ' đ</b>):';
        nut_tao.textContent = '⚡ Tạo đơn mẫu này (' + tong_bo + ' bộ · ~' + M.tien(tong_tien) + ' đ)';
        nut_tao.disabled = ban || !ds_chon.length;
      };

      const veLuoiCuaCb = () => {
        luoi_cua.textContent = '';
        ds_cfg.forEach((c, idx) => {
          let svg = '';
          try { const kd = self.keHoach(c); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 118, cao_max: 58, co_kt: false }); } catch (e) { svg = ''; }
          const hinh_box = h('div', { class: 'hinh-cb', title: M.moTa(c) + ' — Bấm đổi mẫu hoặc sửa kích thước bên dưới', html: svg });
          const ut0 = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
          const tt_lb0 = M.thongThuyBo ? M.thongThuyBo(c) : null;
          const gia_lb_box = h('div', { class: 'nho2', style: 'display:flex;justify-content:space-between;align-items:center;font-size:10px' }, [
            h('span', { style: 'color:' + (tt_lb0 && tt_lb0.ca_hai_tot ? '#dc2626' : '#475569') + ';font-weight:700', text: tt_lb0 && tt_lb0.ca_hai_tot ? '★ Lỗ Ban Đỏ' : 'Lỗ Ban TT' }),
            h('b', { style: 'color:#0052cc', text: ut0 ? '~' + M.tien(ut0.tong) + 'đ' : '' }),
          ]);

          const capNhatTheCb = () => {
            try { const kd2 = self.keHoach(c); hinh_box.innerHTML = (kd2 && !kd2.loi.length) ? M.veSvg(kd2, { rong: 118, cao_max: 58, co_kt: false }) : ''; } catch (e) {}
            const ut2 = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
            const tt_lb2 = M.thongThuyBo ? M.thongThuyBo(c) : null;
            gia_lb_box.textContent = '';
            gia_lb_box.appendChild(h('span', { style: 'color:' + (tt_lb2 && tt_lb2.ca_hai_tot ? '#dc2626' : '#475569') + ';font-weight:700', text: tt_lb2 && tt_lb2.ca_hai_tot ? '★ Lỗ Ban Đỏ' : 'Lỗ Ban TT' }));
            gia_lb_box.appendChild(h('b', { style: 'color:#0052cc', text: ut2 ? '~' + M.tien(ut2.tong) + 'đ' : '' }));
            capNhatTongCb();
          };

          const the_el = h('div', { class: 'the-cua-combo' + (c._chon === false ? ' bo-chon' : '') });
          const chk = h('input', { type: 'checkbox', checked: c._chon !== false, title: 'Tick chọn hoặc bỏ chọn bộ cửa này khỏi Combo', onchange: () => {
            c._chon = chk.checked;
            the_el.classList.toggle('bo-chon', !c._chon);
            capNhatTongCb();
          } });
          const sel_m = h('select', { style: 'height:20px;font-size:10.5px;font-weight:700;padding:0 2px;width:62px', title: 'Đổi mẫu cửa', onchange: (ev) => {
            const m_moi = M.timMau(ev.target.value, self.cd.mau_rieng);
            if (m_moi) {
              const chon_cu = c._chon;
              const c_moi = M.apMau(c, m_moi, self.cd, true);
              Object.assign(c, c_moi, { _chon: chon_cu });
              capNhatTheCb();
            }
          } }, ds_mau_all.map((m) => h('option', { value: m.ma, selected: m.ma === c.ma_mau, text: m.ma })));

          const o_r = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.rong), title: 'Rộng (mm)', oninput: () => { const v = Math.round(M.so(o_r.value) || 0); if (v >= 200) { c.rong = v; capNhatTheCb(); } } });
          const o_c = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.cao), title: 'Cao (mm)', oninput: () => { const v = Math.round(M.so(o_c.value) || 0); if (v >= 200) { c.cao = v; capNhatTheCb(); } } });
          const o_sl = h('input', { type: 'text', inputmode: 'numeric', style: 'width:28px!important', value: String(c.so_luong || 1), title: 'Số lượng bộ', oninput: () => { const v = Math.max(1, Math.round(M.so(o_sl.value) || 1)); c.so_luong = v; capNhatTheCb(); } });
          const o_vt = h('input', { type: 'text', style: 'height:19px!important;font-size:10px!important;padding:0 4px!important;width:100%!important;border:1px dashed #cbd5e1!important;color:#334155', value: c.vi_tri || '', title: 'Vị trí lắp đặt', oninput: () => { c.vi_tri = o_vt.value.trim(); } });

          the_el.appendChild(h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:3px' }, [
            h('label', { style: 'display:inline-flex;align-items:center;gap:3px;font-weight:800;color:#0a2540;cursor:pointer' }, [chk, h('span', { text: c.ky_hieu || ('#' + (idx + 1)) })]),
            sel_m,
          ]));
          the_el.appendChild(hinh_box);
          the_el.appendChild(o_vt);
          the_el.appendChild(h('div', { class: 'hang-kt-lo' }, [o_r, h('span', { text: '×' }), o_c, h('span', { text: '×' }), o_sl]));
          the_el.appendChild(gia_lb_box);
          luoi_cua.appendChild(the_el);
        });
      };

      const napCombo = (gop) => {
        const ds_moi = ds_cfg.filter((x) => x._chon !== false);
        if (!ds_moi.length) return;
        if (!gop) self.ds = [];
        let tong_bo = 0, tong_m2 = 0;
        ds_moi.forEach((c) => {
          const ban_sao = JSON.parse(JSON.stringify(c));
          delete ban_sao._chon;
          tong_bo += ban_sao.so_luong || 1;
          tong_m2 += (ban_sao.rong * ban_sao.cao * (ban_sao.so_luong || 1)) / 1e6;
          const gia = M.uocTinhBo ? M.uocTinhBo(ban_sao, self.cd, ten_he) : null;
          self.ds.push({ id: self._idMoi(), cau_hinh: ban_sao, trang_thai: 'cho', gia: gia });
        });
        if (!self.cd.bao_gia_cong_trinh) self.cd.bao_gia_cong_trinh = cb.ten.replace(/^[^\w\u00C0-\u1EF9]+/, '');
        ghi(KHO.cd, self.cd);
        self._mo_combo = false;
        self.kq_lo = { loai: 'tot', html: 'Đã nạp <b>' + esc(cb.ten) + '</b> (' + ds_moi.length + ' hạng mục · ' + tong_bo + ' bộ cửa · ' + String(Math.round(tong_m2 * 100) / 100).replace('.', ',') + ' m²) chuẩn số Đỏ Lỗ Ban và tự tính giá nhanh!' };
        self.luuDs(); self.demDs(); self.veNut(); self.veDs();
      };

      nut_tao.addEventListener('click', () => napCombo(false));
      veLuoiCuaCb();
      capNhatTongCb();

      return h('div', { style: 'border:1px solid #86efac;border-radius:7px;padding:8px 10px;background:#fff;display:flex;flex-direction:column;gap:5px' }, [
        h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap' }, [
          h('div', { style: 'font-weight:800;font-size:13px;color:#0a2540', text: cb.ten }),
          h('button', { type: 'button', class: 'nut nho', title: 'Thêm 1 hạng mục cửa nữa vào gói Combo này trước khi tạo đơn', text: '➕ Thêm 1 cửa vào gói này', onclick: () => {
            const m_them = M.timMau('S2Q', self.cd.mau_rieng) || ds_mau_all[0];
            const c_them = M.apMau({ ky_hieu: 'S' + (ds_cfg.length + 1), rong: 1460, cao: 1460, so_luong: 1, vi_tri: 'Cửa bổ sung', mau_nhom: (self.f && self.f.mau_nhom) || 'xam_da' }, m_them, self.cd, true);
            c_them._chon = true;
            ds_cfg.push(c_them);
            veLuoiCuaCb();
            capNhatTongCb();
          } }),
        ]),
        tom_tat_cb,
        luoi_cua,
        h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:2px' }, [
          nut_tao,
          self.ds.length ? h('button', { type: 'button', class: 'nut nho', disabled: ban, text: '+ Gộp thêm vào đơn đang mở', onclick: () => napCombo(true) }) : null,
        ]),
      ]);
    });
    return h('div', { class: 'hop-tudon', style: 'border-color:#86efac;background:#f0fdf4' }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin-bottom:6px' }, [
        h('b', { style: 'color:#166534;font-size:12.5px', text: '🏠 Thư viện Combo Cửa Mẫu Theo Công Trình (Có Hình Vẽ CAD · Sửa Nhanh Rộng×Cao×SL Tại Chỗ)' }),
        h('button', { type: 'button', class: 'nut nho', text: 'Đóng', onclick: () => { self._mo_combo = false; self.veDs(); } }),
      ]),
      h('div', { style: 'display:grid;grid-template-columns:1fr;gap:8px' }, the),
    ]);
  };
  /** Gửi đơn cắt lên máy chủ xưởng (sxnhom…). Ảnh không gửi; máy chủ tự tạo file Excel từ số bóc tách. */
  U.guiMayCat = async function (bo, tt) {
    const sx = this.cd.san_xuat || {};
    const url = String(sx.may_chu || '').replace(/\/+$/, '') + '/api/don';
    this.kq_lo = { loai: 'hoi', html: 'Đang gửi lên ' + esc(sx.may_chu) + '…' }; this.veDs();
    try {
      const an = this.anVon();
      let ma_hd = Array.from(new Set(bo.map((b) => b.ma_don).filter(Boolean)));
      if (ma_hd.length !== 1) { let t = null; try { t = this.dr.trangThai(); } catch (e) { t = null; } ma_hd = t && t.ma_don ? [t.ma_don] : []; }
      const than = { nguon: 'mn-windoor ' + M.PHIEN_BAN, ma_hd: ma_hd.length === 1 ? ma_hd[0] : '', don: tt.don, cong_trinh: tt.cong_trinh, khach: this.cd.bao_gia_khach || '', may: { cay: tt.cay, hao_dau: tt.hao_dau, mach: tt.mach }, bo: bo.map((b) => ({ ky_hieu: b.ky_hieu, so_luong: b.so_luong, vi_tri: b.vi_tri, ghi_chu: b.ghi_chu, mo_ta: b.mo_ta, he_nhom: b.he_nhom, kinh: b.kinh, rong: b.rong, cao: b.cao, ma_don: b.ma_don, svg: b.svg, boc_tach: b.boc_tach, gia: an ? null : b.gia })) };
      const r = await G.fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Khoa': sx.khoa_may || '' }, body: JSON.stringify(than) });
      let j = null; try { j = await r.json(); } catch (e) { j = null; }
      if (!r.ok || !j || !j.ok) throw new Error((j && j.loi) || ('máy chủ trả mã ' + r.status));
      const cb = (j.canh_bao || []).map((c) => '<br>⚠ ' + esc(c)).join('');
      this.kq_lo = { loai: cb ? 'cb' : 'tot', html: (j.moi === false ? 'Đã cập nhật đơn xưởng <b>' + esc(j.ma) + '</b> — phiên bản ' + j.phien_ban : 'Đã gửi <b>' + esc(tt.don) + '</b> lên xưởng (mã <b>' + esc(j.ma) + '</b>') + ', ' + j.so_dong + ' dòng cắt). ' + (j.trang_thai === 'cho_duyet' ? 'Đơn đang <b>chờ Chủ duyệt</b> trên ' + esc(sx.may_chu) + ' rồi máy cắt mới nhận.' : 'Máy cắt nhận được ngay.') + cb };
    } catch (e) {
      this.kq_lo = { loai: 'loi', html: 'Chưa gửi được: ' + esc(e && e.message ? e.message : e) + '. Kiểm tra mạng, địa chỉ máy chủ và khoá ở Cài đặt → Sản xuất; vẫn tải được File cắt Excel để chép USB.' };
    }
    this.veDs();
  };
  U.moTrang = function (html, ten) {
    let w = null;
    try { w = G.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank'); } catch (e) { w = null; }
    if (w) return true;
    this.taiVe(ten, html, 'text/html;charset=utf-8');
    return false;
  };

  U.moDan = function () {
    const self = this;
    this._them_lo = null;
    const ta = h('textarea', { rows: '7', placeholder: 'Ký hiệu\tMẫu\tRộng\tCao\tSL\tÔ thoáng\tVị trí\tGhi chú\tKính\nD1\tD2QT\t1600\t2700\t1\t500\tPhòng khách\t\tKINH 8.38TS\nS1\tS2L\t1400\t1200\t4\t\tPhòng ngủ' });
    const kq = h('div', { class: 'nho2', style: 'margin:4px 0' });
    let doc_ = null;
    const soat = () => {
      doc_ = M.docBang(ta.value, self.cd.mau_rieng);
      if (!ta.value.trim()) { kq.textContent = ''; return; }
      const thieu = doc_.dong.filter((d) => d.can_chon_mau).length;
      kq.innerHTML = 'Nhận <b>' + doc_.dong.length + '</b> dòng' + (thieu ? ', <b>' + thieu + '</b> dòng chưa rõ mẫu (chọn sau trong bảng)' : '') + (doc_.bo_qua.length ? '. Bỏ qua ' + doc_.bo_qua.length + ' dòng: ' + doc_.bo_qua.map((b) => 'dòng ' + b.so_dong + ' (' + esc(b.ly_do) + ')').join(', ') : '') + '.';
    };
    ta.addEventListener('input', soat);
    this._dan = h('div', { class: 'tb hoi' }, [
      h('div', { html: 'Chép các ô trong Excel rồi dán vào đây. Cột theo thứ tự: <b>Ký hiệu · Mẫu · Rộng · Cao · SL · Ô thoáng · Vị trí · Ghi chú · Kính</b> (có dòng tiêu đề thì cột xếp thế nào cũng được). Cột Mẫu ghi mã (D2QT, S2L…) hoặc mô tả ("cửa đi 2 cánh mở quay"). Cột Kính ghi đúng tên trong WindoorCraft, để trống = loại mặc định của hệ nhôm.' }),
      h('div', { style: 'margin-top:6px' }, [ta]), kq,
      h('div', { class: 'nuts' }, [
        h('button', { class: 'nut nho chinh', text: 'Thêm vào danh sách', onclick: () => {
          soat();
          if (!doc_ || !doc_.dong.length) { kq.textContent = 'Chưa có dòng nào hợp lệ.'; return; }
          doc_.dong.forEach((r) => {
            const goc = { ky_hieu: r.ky_hieu, so_luong: r.so_luong, vi_tri: r.vi_tri, ghi_chu: r.ghi_chu, kinh: r.kinh, rong: r.rong, cao: r.cao, kieu_so: self.cd.kieu_so };
            const c = r.mau ? M.apMau(goc, r.mau, self.cd, true) : M.chuanHoa(Object.assign({ ma_mau: '', ten: r.mau_goc || '' }, goc), self.cd);
            if (r.tren_cao) c.tren.cao = r.tren_cao;
            const d = { id: self._idMoi(), cau_hinh: c, trang_thai: 'cho' };
            if (r.can_chon_mau) { d.can_chon_mau = true; d.mau_goc = r.mau_goc; if (r.tren_cao) d.tren_cao = r.tren_cao; }
            self.ds.push(d);
          });
          self._dan = null; self.luuDs(); self.demDs(); self.veNut(); self.veDs();
        } }),
        h('button', { class: 'nut nho', text: 'Đóng', onclick: () => { self._dan = null; self.veDs(); } }),
      ]),
    ]);
    this.veDs();
    ta.focus();
  };
  U.taiVe = function (ten, noi_dung, kieu) {
    const a = h('a', { href: URL.createObjectURL(new Blob([noi_dung], { type: kieu })), download: ten });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  U.xuatCsv = function () { this.taiVe('danh-sach-cua-' + new Date().toISOString().slice(0, 10) + '.csv', M.xuatCsv(this.ds, this.cd.gia_von, this.anVon()), 'text/csv;charset=utf-8'); };

  // ------------------------------------------------------------------ THẺ CÀI ĐẶT
  U.dungCd = function () {
    const self = this, s = this.e.s.cd, cd = this.cd;
    try { this.he = this.dr.dsHeNhom(); } catch (e) { this.he = this.he || []; }
    s.textContent = '';
    const luu = () => { ghi(KHO.cd, cd); if (self._da_gan_in) self.vietHoaTatCaTrangIn(true); };
    const oSo = (lay, dat, tt) => { const i = h('input', Object.assign({ type: 'text', class: 'so', inputmode: 'decimal', value: String(lay()).replace('.', ',') }, tt || {})); i.addEventListener('change', () => { const n = M.so(i.value); if (isFinite(n) && n >= 0) { dat(n); luu(); } i.value = String(lay()).replace('.', ','); i.classList.remove('sai'); }); return i; };

    // 0. chế độ nhân viên
    const nv = cd.nhan_vien = Object.assign({ khoa: false, ma: '' }, cd.nhan_vien || {});
    const an_von = this.anVon();
    {
      const pin = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', 'data-pin': '1', placeholder: 'mã PIN 4–8 số', style: 'width:130px' });
      const bao = h('span', { class: 'nho2', style: 'color:#8a2219' });
      const lam = (fn) => () => { const l = fn(pin.value); pin.value = ''; if (l) bao.textContent = l; };
      pin.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') (an_von ? lam((v) => self.moKhoaNv(v)) : lam((v) => self.khoaNv(v)))(); });
      s.appendChild(h('h4', { text: an_von ? '🔒 Chế độ nhân viên báo giá' : 'Chế độ nhân viên báo giá' }));
      if (an_von) {
        s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Đang ẩn giá vốn, lãi và bảng giá vốn. Báo giá, bản vẽ, file cắt vẫn dùng bình thường.' }));
        s.appendChild(h('div', { class: 'hang' }, [pin, h('button', { class: 'nut nho chinh', text: 'Mở khoá', onclick: lam((v) => self.moKhoaNv(v)) }), bao]));
      } else {
        s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Máy của nhân viên báo giá: đặt mã PIN rồi khoá — giá vốn, lãi, bảng giá vốn bị ẩn; muốn xem lại phải nhập PIN. Nút 🔓/🔒 trên đầu bảng khoá nhanh.' }));
        s.appendChild(h('div', { class: 'hang' }, [pin, h('button', { class: 'nut nho chinh', text: nv.ma ? 'Đổi mã và khoá' : 'Đặt mã và khoá', onclick: lam((v) => self.khoaNv(v)) }), nv.ma ? h('button', { class: 'nut nho', text: 'Khoá ngay (mã cũ)', onclick: () => self.bamKhoa() }) : null, bao]));
      }
    }

    // 1. hệ nhôm theo mẫu
    s.appendChild(h('h4', { text: 'Hệ nhôm theo mẫu' }));
    s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Gán một lần: mẫu nào vẽ bằng hệ nhôm nào. Dòng trong danh sách không ghi hệ riêng sẽ theo bảng này. Để trống = dùng hệ đang chọn lúc vẽ.' }));
    if (!this.he.length) s.appendChild(h('div', { class: 'tb cb', text: 'Chưa đọc được danh mục hệ nhôm — mở trang Thiết kế của WindoorCraft rồi quay lại thẻ này.' }));
    else {
      const bang = h('div', { style: 'max-height:210px;overflow:auto;border:1px solid #dde3ec;border-radius:6px;padding:4px 6px' });
      this.dsMau().forEach((x) => {
        const c = h('select', { style: 'height:24px;font-size:12px' }, [h('option', { value: '', text: '— hệ đang chọn —' })].concat(self.he.map((p) => h('option', { value: String(p.id), text: p.ten }))));
        c.value = cd.he_nhom_theo_mau[x.ma] ? String(cd.he_nhom_theo_mau[x.ma]) : '';
        if (c.selectedIndex < 0) c.value = '';
        c.addEventListener('change', () => { if (c.value) cd.he_nhom_theo_mau[x.ma] = Number(c.value); else delete cd.he_nhom_theo_mau[x.ma]; luu(); self.apHeTheoMau(x.ma, true); });
        bang.appendChild(h('div', { class: 'hang', style: 'margin-bottom:3px' }, [h('span', { style: 'flex:none;width:150px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: x.ten, html: '<b>' + esc(x.ma) + '</b> ' + esc(x.ten) }), h('span', { class: 'o' }, [c])]));
      });
      s.appendChild(bang);
      s.appendChild(h('div', { class: 'viec', style: 'margin-top:6px' }, [
        h('button', { class: 'nut nho', text: 'Điền gợi ý cho mẫu còn trống', title: 'Đoán theo tên hệ nhôm trong tài khoản — anh xem lại từng dòng', onclick: () => { let n = 0; self.dsMau().forEach((x) => { if (!cd.he_nhom_theo_mau[x.ma]) { const g = M.goiYHeNhom(x, self.he); if (g) { cd.he_nhom_theo_mau[x.ma] = g; n += 1; } } }); luu(); self.apHeTheoMau(null, false); self.dungCd(); self.e.s.cd.insertBefore(h('div', { class: 'tb cb', text: 'Đã điền gợi ý cho ' + n + ' mẫu theo tên hệ nhôm. Đây là phỏng đoán — anh soát lại từng dòng trước khi vẽ hàng loạt.' }), self.e.s.cd.children[2]); } }),
      ]));
    }

    // 2. ô chờ
    s.appendChild(h('h4', { text: 'Ô chờ → phủ bì khung' }));
    const lk = h('div', { class: 'cd-luoi' }, [h('span', { class: 'tieu', text: 'Trừ tổng khe hở (mm)' }), h('span', { class: 'tieu', text: 'Rộng' }), h('span', { class: 'tieu', text: 'Cao' })]);
    [['cua_di', 'Cửa đi'], ['cua_so', 'Cửa sổ'], ['vach', 'Vách kính']].forEach((l) => {
      lk.appendChild(h('span', { text: l[1] }));
      lk.appendChild(oSo(() => cd.khe[l[0]].rong, (n) => { cd.khe[l[0]].rong = n; }));
      lk.appendChild(oSo(() => cd.khe[l[0]].cao, (n) => { cd.khe[l[0]].cao = n; }));
    });
    s.appendChild(lk);

    // 3. chia đều
    s.appendChild(h('h4', { text: 'Chia ô đều' }));
    let pm = '';
    try { pm = this.dr.chiaDeuTheoPm() === 'lot_long' ? 'kính đều' : 'kích thước đều (tim đố)'; } catch (e) { pm = ''; }
    const c1 = h('select', null, [h('option', { value: 'theo_pm', text: 'Theo cài đặt của WindoorCraft' + (pm ? ' (đang: ' + pm + ')' : '') }), h('option', { value: 'tim', text: 'Tim đố cách đều' }), h('option', { value: 'lot_long', text: 'Lọt lòng ô bằng nhau (cánh bằng nhau)' })]);
    c1.value = cd.chia_deu; c1.addEventListener('change', () => { cd.chia_deu = c1.value; luu(); });
    const c2 = h('select', null, [h('option', { value: '1', text: 'Làm tròn tim đố tới 1 mm' }), h('option', { value: '0.5', text: 'Làm tròn tới 0,5 mm' }), h('option', { value: '0', text: 'Không làm tròn' })]);
    c2.value = String(cd.lam_tron); c2.addEventListener('change', () => { cd.lam_tron = Number(c2.value); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o' }, [c1])]));
    s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o' }, [c2])]));

    // 4. giới hạn cảnh báo
    s.appendChild(h('h4', { text: 'Giới hạn cảnh báo (mm)' }));
    s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Số ban đầu là số tham khảo chung của ngành — xưởng chỉnh theo hệ nhôm và phụ kiện đang dùng. Vượt giới hạn chỉ cảnh báo, vẫn vẽ được.' }));
    const gh = h('div', { class: 'cd-luoi b4' }, [h('span', { class: 'tieu', text: 'Một cánh' }), h('span', { class: 'tieu', text: 'Rộng ≥' }), h('span', { class: 'tieu', text: 'Rộng ≤' }), h('span', { class: 'tieu', text: 'Cao ≥' }), h('span', { class: 'tieu', text: 'Cao ≤' })]);
    ['quay_so', 'hat', 'quay_di', 'lua', 'xep'].forEach((k) => {
      gh.appendChild(h('span', { text: M.TEN_GIOI_HAN[k], style: 'font-size:12px' }));
      ['rong_min', 'rong_max', 'cao_min', 'cao_max'].forEach((t) => gh.appendChild(oSo(() => cd.gioi_han[k][t], (n) => { cd.gioi_han[k][t] = n; })));
    });
    s.appendChild(gh);
    s.appendChild(h('div', { class: 'hang', style: 'margin-top:6px' }, [h('span', { class: 'o', text: 'Một tấm kính cố định tối đa (m²)', style: 'font-size:12px' }), h('span', { class: 'hep' }, [oSo(() => cd.gioi_han.fix.dien_tich_max, (n) => { cd.gioi_han.fix.dien_tich_max = n; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o', text: 'Chiều dài cây nhôm (mm)', style: 'font-size:12px' }), h('span', { class: 'hep' }, [oSo(() => cd.gioi_han.khung.dai_max, (n) => { cd.gioi_han.khung.dai_max = n; })])]));

    // 5. mẫu riêng
    if ((cd.mau_rieng || []).length) {
      s.appendChild(h('h4', { text: 'Mẫu của xưởng' }));
      cd.mau_rieng.forEach((x) => s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o', html: '<b>' + esc(x.ma) + '</b> ' + esc(x.ten) + ' <span class="nho2">' + M.ghi(x.rong) + ' × ' + M.ghi(x.cao) + '</span>' }), h('button', { class: 'lien xoa', text: 'Xoá', onclick: () => { cd.mau_rieng = cd.mau_rieng.filter((y) => y.ma !== x.ma); delete cd.he_nhom_theo_mau[x.ma]; luu(); self.veNhomMau(); self.dungCd(); } })])));
    }

    // 5a. giá vốn của xưởng (ẩn ở chế độ nhân viên)
    if (!an_von) {
    s.appendChild(h('h4', { text: 'Giá vốn (tính lãi — không in lên báo giá)' }));
    const gv = cd.gia_von = Object.assign({ nhom_kg: 0, theo_ma: {}, da_gap: {}, theo_he: {}, phu_kien: {}, theo_kinh: {} }, cd.gia_von || {});
    gv.theo_he = gv.theo_he || {}; gv.phu_kien = gv.phu_kien || {}; gv.theo_kinh = gv.theo_kinh || {};
    s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Tiện ích lấy số bóc tách của WindoorCraft (kg nhôm từng mã thanh, m² kính, số phụ kiện) hoặc định mức chuẩn bên dưới để tính giá vốn, giá bán và lãi ròng.' }));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Nhôm chung' }), h('span', { class: 'vua' }, [oSo(() => gv.nhom_kg || '', (n) => { gv.nhom_kg = n; })]), h('span', { class: 'nho2 o', text: 'đ/kg, áp cho mọi thanh nhôm (0 = dùng giá riêng từng hệ nhôm ở bảng dưới).' })]));

    // Bảng 1: Giá vốn & Định mức Nhôm các hệ
    if (Array.isArray(M.HE_NHOM_CHUAN) && M.HE_NHOM_CHUAN.length) {
      const luoi_he = h('div', { class: 'cd-luoi-he' }, [
        h('span', { class: 'tieu', text: 'Hệ nhôm' }),
        h('span', { class: 'tieu', text: 'Vốn (đ/kg)' }),
        h('span', { class: 'tieu', text: 'Kg/m²' }),
        h('span', { class: 'tieu', text: 'Bán (đ/m²)' }),
      ]);
      M.HE_NHOM_CHUAN.forEach((hn) => {
        const rh = gv.theo_he[hn.ma] || {};
        luoi_he.appendChild(h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: hn.ten, text: hn.ten }));
        luoi_he.appendChild(oSo(() => rh.gia_von_kg || hn.gia_von_kg, (n) => { gv.theo_he[hn.ma] = Object.assign({}, gv.theo_he[hn.ma] || {}, { gia_von_kg: n }); }));
        luoi_he.appendChild(oSo(() => rh.kg_m2 || hn.kg_m2, (n) => { gv.theo_he[hn.ma] = Object.assign({}, gv.theo_he[hn.ma] || {}, { kg_m2: n }); }));
        luoi_he.appendChild(oSo(() => rh.gia_ban_m2 || hn.gia_ban_m2, (n) => { gv.theo_he[hn.ma] = Object.assign({}, gv.theo_he[hn.ma] || {}, { gia_ban_m2: n }); }));
      });
      s.appendChild(h('details', { open: true }, [
        h('summary', { text: '📐 Bảng Giá vốn & Định mức Nhôm các hệ (' + M.HE_NHOM_CHUAN.length + ' hệ nhôm)' }),
        h('div', { class: 'trong' }, [h('div', { class: 'cd-bang-gia' }, [luoi_he])]),
      ]));
    }

    // Bảng 2: Giá vốn & Giá bán Phụ kiện Khoá · Bản lề · Chốt · Bánh xe
    if (Array.isArray(M.DANH_MUC_PK) && M.DANH_MUC_PK.length) {
      const luoi_pk = h('div', { class: 'cd-luoi-pk' }, [
        h('span', { class: 'tieu', text: 'Phụ kiện · Khoá · Bản lề' }),
        h('span', { class: 'tieu', text: 'ĐVT' }),
        h('span', { class: 'tieu', text: 'Giá vốn (đ)' }),
        h('span', { class: 'tieu', text: 'Giá bán (đ)' }),
      ]);
      M.DANH_MUC_PK.forEach((pk) => {
        const dg = M.layDonGiaPk(pk.ma, cd);
        luoi_pk.appendChild(h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: pk.ma + ' — ' + pk.ten, text: pk.ten }));
        luoi_pk.appendChild(h('span', { class: 'nho2', style: 'text-align:right', text: pk.dvt }));
        luoi_pk.appendChild(oSo(() => dg.gia_von, (n) => { gv.phu_kien[pk.ma] = Object.assign({}, gv.phu_kien[pk.ma] || {}, { gia_von: n }); }));
        luoi_pk.appendChild(oSo(() => dg.gia_ban, (n) => { gv.phu_kien[pk.ma] = Object.assign({}, gv.phu_kien[pk.ma] || {}, { gia_ban: n }); }));
      });
      s.appendChild(h('details', { open: true }, [
        h('summary', { text: '🔑 Bảng Giá vốn & Giá bán Phụ kiện Khoá · Bản lề (' + M.DANH_MUC_PK.length + ' hạng mục)' }),
        h('div', { class: 'trong' }, [h('div', { class: 'cd-bang-gia' }, [luoi_pk])]),
      ]));
    }

    // Bảng 3: Giá vốn & Giá bán Kính các loại
    if (Array.isArray(M.KINH_CHUAN) && M.KINH_CHUAN.length) {
      const luoi_k = h('div', { class: 'cd-luoi-pk' }, [
        h('span', { class: 'tieu', text: 'Loại kính' }),
        h('span', { class: 'tieu', text: 'ĐVT' }),
        h('span', { class: 'tieu', text: 'Giá vốn (đ)' }),
        h('span', { class: 'tieu', text: 'Giá bán (đ)' }),
      ]);
      M.KINH_CHUAN.forEach((kc) => {
        const rk = gv.theo_kinh[kc.ma] || {};
        luoi_k.appendChild(h('span', { text: kc.ten }));
        luoi_k.appendChild(h('span', { class: 'nho2', style: 'text-align:right', text: 'm²' }));
        luoi_k.appendChild(oSo(() => rk.gia_von_m2 || kc.gia_von_m2, (n) => { gv.theo_kinh[kc.ma] = Object.assign({}, gv.theo_kinh[kc.ma] || {}, { gia_von_m2: n }); }));
        luoi_k.appendChild(oSo(() => rk.gia_ban_m2 || kc.gia_ban_m2, (n) => { gv.theo_kinh[kc.ma] = Object.assign({}, gv.theo_kinh[kc.ma] || {}, { gia_ban_m2: n }); }));
      });
      s.appendChild(h('details', null, [
        h('summary', { text: '🪟 Bảng Giá vốn & Giá bán Kính các loại (' + M.KINH_CHUAN.length + ' loại)' }),
        h('div', { class: 'trong' }, [h('div', { class: 'cd-bang-gia' }, [luoi_k])]),
      ]));
    }

    const ma = Object.keys(gv.da_gap || {});
    if (!ma.length) s.appendChild(h('div', { class: 'tb cb', text: 'Mã vật tư chi tiết từ WindoorCraft sẽ hiện thêm ở đây sau khi vẽ một bộ (hoặc bấm Tính giá ở thẻ Danh sách).' }));
    else {
      const bang = h('div', { style: 'max-height:260px;overflow:auto;border:1px solid #dde3ec;border-radius:6px;padding:4px 6px' });
      ['profile', 'glass', 'hardware', 'addon', 'poly'].forEach((loai) => {
        const cua = ma.filter((m) => (gv.da_gap[m].loai || 'addon') === loai).sort();
        if (!cua.length) return;
        bang.appendChild(h('div', { class: 'nho2', style: 'margin:6px 0 2px;font-weight:600', text: (M.TEN_LOAI_VON[loai] || loai) + (M.DVT_LOAI_VON[loai] ? ' (' + M.DVT_LOAI_VON[loai] + ')' : '') }));
        cua.forEach((m) => {
          const x = gv.da_gap[m];
          const i = h('input', { type: 'text', class: 'so', inputmode: 'decimal', placeholder: M.tien(x.gia_wc), value: gv.theo_ma[m] !== undefined ? M.tien(gv.theo_ma[m]) : '' });
          i.addEventListener('change', () => { const v = i.value.trim(); if (v === '') delete gv.theo_ma[m]; else { const n = M.so(v.replace(/\./g, '')); if (isFinite(n) && n >= 0) gv.theo_ma[m] = n; } i.value = gv.theo_ma[m] !== undefined ? M.tien(gv.theo_ma[m]) : ''; luu(); });
          bang.appendChild(h('div', { class: 'hang', style: 'margin-bottom:3px' }, [h('span', { class: 'o', style: 'font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: m + ' — ' + x.ten, html: '<b>' + esc(m) + '</b> ' + esc(x.ten) }), h('span', { class: 'vua' }, [i])]));
        });
      });
      s.appendChild(bang);
      s.appendChild(h('div', { class: 'nho2', style: 'margin-top:4px', text: 'Số mờ trong ô = giá vốn đang đặt trong WindoorCraft. Đổi giá xong, lãi trong Danh sách tự tính lại, không cần vẽ lại.' }));
    }
    }

    // 5c. sản xuất
    s.appendChild(h('h4', { text: 'Sản xuất · máy cắt' }));
    const sx = cd.san_xuat = Object.assign({}, M.CAI_DAT.san_xuat, cd.san_xuat || {});
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Cây nhôm' }), h('span', { class: 'vua' }, [oSo(() => sx.cay, (n) => { if (n >= 1000) sx.cay = n; })]), h('label', { text: 'Hao đầu' }), h('span', { class: 'hep' }, [oSo(() => sx.hao_dau, (n) => { sx.hao_dau = n; })]), h('label', { text: 'Mạch cưa' }), h('span', { class: 'hep' }, [oSo(() => sx.mach, (n) => { sx.mach = n; })])]));
    const oMc = h('input', { type: 'text', value: sx.may_chu || '', placeholder: 'https://sxnhom.motnha.vn' });
    oMc.addEventListener('change', () => { const v = oMc.value.trim().replace(/\/+$/, ''); if (!v || /^https?:\/\/[\w.-]+(:\d+)?(\/[\w./-]*)?$/.test(v)) { sx.may_chu = v; luu(); } oMc.value = sx.may_chu; });
    const oK = h('input', { type: 'password', autocomplete: 'off', value: sx.khoa_may || '', placeholder: 'khoá do máy chủ cấp' });
    oK.addEventListener('change', () => { sx.khoa_may = oK.value.trim(); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Máy chủ' }), h('span', { class: 'o' }, [oMc])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Khoá gửi' }), h('span', { class: 'o' }, [oK])]));
    s.appendChild(h('div', { class: 'nho2', text: 'Đơn vị mm. Cây, hao đầu, mạch cưa dùng cho bảng tối ưu cây trong file Excel. "Gửi xưởng" đẩy đơn lên phần mềm xưởng; máy cắt mở trang /may của máy chủ (hoặc chạy chương trình tự lấy) để nhận file.' }));

    // 5b. thông tin trên báo giá & khung tên bản vẽ
    s.appendChild(h('h4', { text: 'Báo giá & Khung tên bản vẽ' }));
    const bg = cd.bao_gia = Object.assign({}, M.CAI_DAT.bao_gia, cd.bao_gia || {});
    const kt = cd.khung_ten = Object.assign({}, M.CAI_DAT.khung_ten, cd.khung_ten || {});
    const oChu = (lay, dat, tt) => { const i = h('input', Object.assign({ type: 'text', value: lay() }, tt || {})); i.addEventListener('change', () => { dat(i.value.trim()); luu(); }); return i; };
    [['cong_ty', 'Công ty'], ['dia_chi', 'Địa chỉ'], ['dien_thoai', 'Điện thoại']].forEach((x) => s.appendChild(h('div', { class: 'hang' }, [h('label', { text: x[1] }), h('span', { class: 'o' }, [oChu(() => bg[x[0]], (v) => { bg[x[0]] = v; })])])));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Phụ đề cty' }), h('span', { class: 'o' }, [oChu(() => kt.phu_de || '', (v) => { kt.phu_de = v; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Website' }), h('span', { class: 'o' }, [oChu(() => kt.website || '', (v) => { kt.website = v; })]), h('label', { text: 'Màu nhôm' }), h('span', { class: 'o' }, [oChu(() => kt.mau_nhom || '', (v) => { kt.mau_nhom = v; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Người vẽ' }), h('span', { class: 'o' }, [oChu(() => kt.nguoi_ve || '', (v) => { kt.nguoi_ve = v; })]), h('label', { text: 'Kiểm duyệt' }), h('span', { class: 'o' }, [oChu(() => kt.nguoi_kiem || '', (v) => { kt.nguoi_kiem = v; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Khách hàng' }), h('span', { class: 'o' }, [oChu(() => cd.bao_gia_khach || '', (v) => { cd.bao_gia_khach = v; }, { placeholder: 'tên khách / chủ đầu tư' })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Công trình' }), h('span', { class: 'o' }, [oChu(() => cd.bao_gia_cong_trinh || '', (v) => { cd.bao_gia_cong_trinh = v; }, { placeholder: 'địa chỉ / tên công trình' })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'VAT (%)' }), h('span', { class: 'hep' }, [oSo(() => bg.vat, (n) => { bg.vat = n; })]), h('span', { class: 'nho2 o', text: '0 = ghi "chưa gồm VAT"' })]));
    const gc = h('textarea', { rows: '2', style: 'font-family:inherit;font-size:12px' }); gc.value = bg.ghi_chu || '';
    gc.addEventListener('change', () => { bg.ghi_chu = gc.value.trim(); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Ghi chú cuối' }), h('span', { class: 'o' }, [gc])]));
    const ly = h('textarea', { rows: '2', style: 'font-family:inherit;font-size:12px' }); ly.value = kt.luu_y || '';
    ly.addEventListener('change', () => { kt.luu_y = ly.value.trim(); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Lưu ý bản vẽ' }), h('span', { class: 'o' }, [ly])]));

    // 6. sao lưu
    s.appendChild(h('h4', { text: 'Sao lưu / chuyển sang máy khác' }));
    const tep = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
    tep.addEventListener('change', () => {
      const f = tep.files && tep.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const j = JSON.parse(String(r.result));
          if (!j || j.loai !== 'mn-windoor') throw new Error('Không phải file sao lưu của tiện ích này.');
          const giu_nv = self.anVon() ? { nhan_vien: self.cd.nhan_vien, gia_von: self.cd.gia_von } : null; // máy nhân viên: nạp file không mở được khoá, không đổi giá vốn
          self.cd = M.gopCaiDat(j.cai_dat); if (giu_nv) Object.assign(self.cd, giu_nv); ghi(KHO.cd, self.cd);
          if (Array.isArray(j.danh_sach)) { self.ds = j.danh_sach; self.luuDs(); }
          self.veNhomMau(); self.dienForm(); self.demDs(); self.dungCd(); self.veKhoa();
          self.e.s.cd.insertBefore(h('div', { class: 'tb tot', text: 'Đã nạp cài đặt' + (Array.isArray(j.danh_sach) ? ' và danh sách ' + j.danh_sach.length + ' dòng' : '') + '.' }), self.e.s.cd.firstChild);
        } catch (e) { self.e.s.cd.insertBefore(h('div', { class: 'tb loi', text: 'Không nạp được: ' + (e.message || e) }), self.e.s.cd.firstChild); }
        tep.value = '';
      };
      r.readAsText(f);
    });
    s.appendChild(h('div', { class: 'viec', style: 'margin-top:0' }, [
      h('button', { class: 'nut nho', text: 'Xuất cài đặt + danh sách', onclick: () => self.taiVe('mn-windoor-sao-luu-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ loai: 'mn-windoor', phien_ban: M.PHIEN_BAN, luc: new Date().toISOString(), cai_dat: an_von ? M.boGiaVon(cd, self.ds).cai_dat : cd, danh_sach: an_von ? M.boGiaVon(cd, self.ds).danh_sach : self.ds }, null, 1), 'application/json') }),
      h('button', { class: 'nut nho', text: 'Nạp từ file…', onclick: () => tep.click() }), tep,
      h('span', { style: 'flex:1' }),
      h('button', { class: 'nut nho nguy', text: 'Đặt lại mặc định', onclick: () => { const giu = { he_nhom_theo_mau: cd.he_nhom_theo_mau, mau_rieng: cd.mau_rieng, nhan_vien: cd.nhan_vien, gia_von: cd.gia_von, san_xuat: cd.san_xuat }; self.cd = M.gopCaiDat(giu); ghi(KHO.cd, self.cd); self.dungCd(); self.capNhatXem(); } }),
    ]));
    s.appendChild(h('div', { class: 'nho2', style: 'margin-top:10px', html: 'Một Nhà · Vẽ cửa v' + M.PHIEN_BAN + (G.__mnwd_nguon && G.__mnwd_nguon.nguon !== 'goc' ? ' (tự cập nhật)' : '') + (G.__mnwd_ban_moi ? ' · <b>đã tải bản ' + esc(G.__mnwd_ban_moi) + ', F5 để dùng</b>' : '') + '. Cài đặt và danh sách lưu trong trình duyệt của máy này. Tiện ích chỉ vẽ và bấm <b>Lưu lại</b> giúp; không xoá, không sửa đơn hàng cũ.' }));
  };

  M.UI = UI;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ===== src/mnwd-main.js =====
/* Một Nhà · Vẽ cửa — KHỞI ĐỘNG trong trang WindoorCraft */
(function (G) {
  'use strict';
  const M = G.MNWD;
  if (!M || !G.document || !M.UI || !M.Driver) return; // đang chạy trong Node (phép thử)
  try { if (G.top !== G) return; } catch (e) { return; } // không chạy trong khung con
  if (G.__mnwd_dang_chay) { try { G.__mnwd_dang_chay.dung(); } catch (e) { /* bản cũ */ } } // nạp đè bản mới không cần F5

  const dr = new M.Driver(G);
  const ui = new M.UI(dr);
  M.dr = dr; M.ui = ui;
  let nhip = null;
  const thu = function () {
    if (!G.document.body) return;
    let vao = false;
    try { vao = dr.daDangNhap(); } catch (e) { vao = false; }
    if (vao) ui.gan(); else if (ui.host) ui.thao();
  };
  const khiBamIcon = function () {
    if (!G.document.body) return;
    if (!ui.host || !ui.host.isConnected) ui.gan();
    ui.batTat(!ui.mo);
  };
  G.addEventListener('mnwd-bat-tat', khiBamIcon);
  G.__mnwd_dang_chay = { dung: function () { if (nhip) G.clearInterval(nhip); G.removeEventListener('mnwd-bat-tat', khiBamIcon); ui.thao(); }, ui: ui, dr: dr };
  thu();
  if (G.__mnwd_mo_ngay) { G.__mnwd_mo_ngay = false; khiBamIcon(); }
  nhip = G.setInterval(thu, 1500);
})(typeof globalThis !== 'undefined' ? globalThis : this);
