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
