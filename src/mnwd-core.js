/* Một Nhà · Vẽ cửa — LÕI TÍNH TOÁN
 * Không phụ thuộc trình duyệt: chạy được trong Node (phép thử) và trong trang WindoorCraft.
 *
 * Quy ước toạ độ: gốc (0,0) ở góc TRÊN-TRÁI phủ bì khung, x sang phải, y xuống dưới, đơn vị mm.
 * Mọi số đo "ô trên / ô dưới / vách bên" tính tới TIM ĐỐ — trùng với số WindoorCraft ghi trên bản vẽ.
 */
(function (G) {
  'use strict';
  const M = G.MNWD = G.MNWD || {};
  M.PHIEN_BAN = '0.4.1';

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
      phu_de: 'CỬA NHÔM KÍNH · VÁCH MẶT DỰNG CAO CẤP',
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
      kieu_khoa: h.kieu_khoa, hang_pk: h.hang_pk,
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
      chia_deu: deu, mo: m.mo, he_nhom: m.he_nhom, kinh: m.kinh || '',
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
    if (kq.bao_gia && kq.bao_gia.dien_thoai === '09xx.xxx.xxx') kq.bao_gia.dien_thoai = '0944.886.989';
    if (kq.khung_ten && /^motnha\.vn$/i.test(kq.khung_ten.website || '')) kq.khung_ten.website = 'Ctgdoors.vn';
    if (kq.khung_ten && kq.khung_ten.phu_de === 'KIẾN TRÚC · NỘI THẤT · NHÔM KÍNH CAO CẤP') kq.khung_ten.phu_de = 'CỬA NHÔM KÍNH · VÁCH MẶT DỰNG CAO CẤP';
    return kq;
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
  /**
   * Bảng số liệu báo giá từ danh sách (chỉ các dòng đã có giá).
   * Trả {dong:[{stt, ky_hieu, mo_ta, he_nhom, kinh, phu_kien, rong, cao, sl, dien_tich, don_gia_m2, thanh_tien, cau_hinh}], tong, vat, tong_vat, thieu:[ky_hieu…]}
   */
  M.bangBaoGia = function (ds, bg, cd) {
    bg = bg || M.CAI_DAT.bao_gia;
    const out = { dong: [], tong: 0, thieu: [] };
    (ds || []).forEach((d) => {
      const c = d.cau_hinh || {};
      if (!d.gia || !(d.gia.tong > 0)) { out.thieu.push(c.ky_hieu || '?'); return; }
      const dt = Number(d.gia.dien_tich) || 0;
      const pk = M.tinhPhuKienBo(c, cd);
      out.dong.push({ stt: out.dong.length + 1, ky_hieu: c.ky_hieu || '', mo_ta: M.moTa(M.chuanHoa(c)), he_nhom: d.gia.he_nhom || c.he_nhom_ten || '', kinh: d.gia.kinh || c.kinh || '', phu_kien: pk.tom_tat, pk_chi_tiet: pk, vi_tri: c.vi_tri || '', rong: c.rong, cao: c.cao, sl: d.gia.so_luong || c.so_luong || 1, dien_tich: dt, don_gia_m2: dt > 0 ? Math.round(d.gia.tong / dt) : 0, thanh_tien: Math.round(d.gia.tong), cau_hinh: c });
      out.tong += Math.round(d.gia.tong);
    });
    const vat = Math.max(0, Number(bg.vat) || 0);
    out.vat_pt = vat;
    out.vat = Math.round((out.tong * vat) / 100);
    out.tong_vat = out.tong + out.vat;
    out.dien_tich = Math.round(out.dong.reduce((a, x) => a + x.dien_tich, 0) * 100) / 100;
    return out;
  };
  /** Trang HTML báo giá in được (A4 dọc), có hình từng bộ cửa + liệt kê Phụ kiện Khoá & Bản lề đồng bộ. `tt` = {khach, cong_trinh, ngay, website, cai_dat} */
  M.htmlBaoGia = function (ds, bg, tt) {
    bg = Object.assign({}, M.CAI_DAT.bao_gia, bg || {});
    tt = tt || {};
    const cd = tt.cai_dat || M.CAI_DAT;
    const web = tt.website || (cd.khung_ten && cd.khung_ten.website) || 'Ctgdoors.vn';
    const b = M.bangBaoGia(ds, bg, cd);
    const th_pk = M.tongHopPhuKienVaNhom(ds, cd);
    const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const so2 = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
    const hinh = (c) => { try { const m = M.chuanHoa(c); return M.veSvg ? M.veSvg(M.tinh(m, { khung: 45, do: 38 }, { chia_deu: 'tim' }), { rong: 110, cao_max: 96, co_kt: false }) : ''; } catch (x) { return ''; } };
    const hang = b.dong.map((x) => '<tr><td class="c">' + x.stt + '</td><td class="c"><b contenteditable="true">' + e(x.ky_hieu) + '</b>' + (x.vi_tri ? '<div class="nho" contenteditable="true">' + e(x.vi_tri) + '</div>' : '') + '</td><td class="h">' + hinh(x.cau_hinh) + '</td><td><b contenteditable="true">' + e(x.mo_ta) + '</b><div class="nho" contenteditable="true">Hệ nhôm: <b>' + e(x.he_nhom || 'Xingfa chính hãng') + '</b>' + (x.kinh ? ' · Kính: <b>' + e(x.kinh) + '</b>' : '') + '</div><div class="nho pk-dong" contenteditable="true">🔑 Phụ kiện: ' + e(x.phu_kien) + '</div></td><td class="c" contenteditable="true">' + M.ghi(x.rong) + ' × ' + M.ghi(x.cao) + '</td><td class="c" contenteditable="true">' + x.sl + '</td><td class="r">' + so2(x.dien_tich) + '</td><td class="r" contenteditable="true">' + M.tien(x.don_gia_m2) + '</td><td class="r"><b contenteditable="true">' + M.tien(x.thanh_tien) + '</b></td></tr>').join('');
    const hang_pk = th_pk.phu_kien.filter((p) => p.ma !== 'VT-PHU').map((p, idx) => '<tr><td class="c">' + (idx + 1) + '</td><td class="c"><b>' + e(p.ma) + '</b></td><td contenteditable="true">' + e(p.ten) + '</td><td class="c">' + e(p.dvt) + '</td><td class="c"><b contenteditable="true">' + so2(p.sl) + '</b></td><td class="nho" contenteditable="true">' + e(p.cua.join(', ')) + '</td><td class="r" contenteditable="true">' + M.tien(p.gia_ban) + '</td><td class="r"><b contenteditable="true">' + M.tien(p.tien_ban) + '</b></td></tr>').join('');
    const ngay = tt.ngay || new Date().toLocaleDateString('vi-VN');
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Báo giá ' + e(tt.cong_trinh || tt.khach || '') + '</title><style>' +
      '@page{size:A4;margin:12mm}body{font:12.5px/1.45 "Segoe UI",Arial,sans-serif;color:#1c2733;margin:0;padding:18px}h1{font-size:22px;margin:14px 0 2px;color:#17365d;text-align:center;letter-spacing:.5px}h2{font-size:14px;margin:16px 0 6px;color:#17365d;text-transform:uppercase}' +
      '.dau{display:flex;justify-content:space-between;border-bottom:2px solid #17365d;padding-bottom:8px}.dau b{font-size:15px;color:#17365d}.nho{font-size:11px;color:#5b6a80}.pk-dong{color:#0f4c81;margin-top:2px}.tt{margin:10px 0 12px;display:grid;grid-template-columns:1fr 1fr;gap:3px 20px}' +
      'table{border-collapse:collapse;width:100%}th{background:#17365d;color:#fff;font-weight:600;padding:6px 5px;font-size:11.5px}td{border-bottom:1px solid #d4dbe5;padding:5px;vertical-align:middle}td.c{text-align:center}td.r{text-align:right;white-space:nowrap}td.h{width:116px;text-align:center}td.h svg{display:block;margin:auto}' +
      'tr{page-break-inside:avoid}.tong td{border:0;padding:4px 5px}.tong .r{font-size:13px}.ky{display:flex;justify-content:space-around;margin-top:34px;text-align:center}.ghi{margin-top:14px;font-size:11.5px;color:#33435a}.in{position:fixed;right:16px;top:12px;display:flex;gap:6px}body.an-bang-pk .khung-pk{display:none}@media print{.in{display:none}body{padding:0}}' +
      '</style></head><body><div class="in"><button onclick="document.body.classList.toggle(\'an-bang-pk\')">Ẩn/Hiện bảng phụ kiện khoá</button><button onclick="print()" style="background:#17365d;color:#fff;border:1px solid #17365d;padding:4px 10px;border-radius:4px;cursor:pointer">🖨 In / lưu PDF</button></div>' +
      '<div class="dau"><div><b contenteditable="true">' + e(bg.cong_ty) + '</b><div class="nho" contenteditable="true">' + e(bg.dia_chi) + ' · ĐT: ' + e(bg.dien_thoai) + (web ? ' · Web: ' + e(web) : '') + '</div></div><div class="nho" style="text-align:right">Ngày ' + e(ngay) + '</div></div>' +
      '<h1>BÁO GIÁ CỬA NHÔM KÍNH</h1>' +
      '<div class="tt"><div>Khách hàng: <b contenteditable="true">' + e(tt.khach || '……………………………') + '</b></div><div>Công trình: <b contenteditable="true">' + e(tt.cong_trinh || '……………………………') + '</b></div><div>Số bộ: <b>' + b.dong.reduce((a, x) => a + x.sl, 0) + '</b></div><div>Tổng diện tích: <b>' + so2(b.dien_tich) + ' m²</b></div></div>' +
      '<table><thead><tr><th>STT</th><th>Ký hiệu</th><th>Hình</th><th>Mô tả · Hệ nhôm · Kính · Phụ kiện khoá</th><th>Rộng × Cao (mm)</th><th>SL</th><th>m²</th><th>Đơn giá/m²</th><th>Thành tiền (đ)</th></tr></thead><tbody>' + hang + '</tbody></table>' +
      '<table class="tong"><tr><td></td><td class="r" style="width:220px">Cộng:</td><td class="r" style="width:130px"><b contenteditable="true">' + M.tien(b.tong) + '</b></td></tr>' +
      (b.vat_pt > 0 ? '<tr><td></td><td class="r">VAT ' + b.vat_pt + '%:</td><td class="r" contenteditable="true">' + M.tien(b.vat) + '</td></tr><tr><td></td><td class="r"><b>Tổng thanh toán:</b></td><td class="r"><b style="font-size:15px;color:#17365d" contenteditable="true">' + M.tien(b.tong_vat) + '</b></td></tr>' : '<tr><td></td><td class="r"><b>Tổng (chưa gồm VAT):</b></td><td class="r"><b style="font-size:15px;color:#17365d" contenteditable="true">' + M.tien(b.tong) + '</b></td></tr>') +
      '</table>' +
      (hang_pk ? '<div class="khung-pk"><h2>Bảng kê Phụ kiện Khoá · Bản lề · Vật tư đồng bộ đi kèm</h2><table><thead><tr><th>STT</th><th>Mã PK</th><th>Tên phụ kiện / Khoá / Bản lề</th><th>ĐVT</th><th>Tổng SL</th><th>Dùng cho cửa</th><th>Đơn giá tham khảo</th><th>Thành tiền (đ)</th></tr></thead><tbody>' + hang_pk + '</tbody></table><div class="nho" style="margin-top:4px" contenteditable="true">* Đơn giá cửa ở bảng chính đã bao gồm trọn bộ nhôm, kính, phụ kiện đồng bộ và nhân công lắp đặt hoàn thiện.</div></div>' : '') +
      (b.thieu.length ? '<div class="ghi" style="color:#8a2219">Chưa có giá: ' + e(b.thieu.join(', ')) + '</div>' : '') +
      '<div class="ghi" contenteditable="true">' + e(bg.ghi_chu) + '</div><div class="ky"><div><b>Khách hàng</b><div class="nho">(ký, ghi rõ họ tên)</div></div><div><b>' + e(bg.cong_ty) + '</b><div class="nho">(ký, ghi rõ họ tên)</div></div></div></body></html>';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);
