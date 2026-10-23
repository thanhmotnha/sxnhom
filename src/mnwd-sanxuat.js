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
