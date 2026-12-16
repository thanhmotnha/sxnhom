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
    // Kính hộp nan hoa: nan nhôm dẹt (~10mm) nằm giữa 2 lớp kính, cách mép kính ~12mm, mối giao có hoa nhựa trang trí.
    // Màu nan theo tên kính (mặc định vàng gold như hàng phổ biến); kiểu: "chữ thập" 1 dọc 1 ngang, "viền" 4 nan quanh mép, còn lại ô vuông ~350mm.
    const t_kinh = kh.kinh ? (M.boDau ? M.boDau(kh.kinh) : String(kh.kinh).toLowerCase()) : '';
    const co_nan = M.laKinhNan ? M.laKinhNan(kh.kinh) : /nan\s*hoa/.test(t_kinh);
    const kieu_nan = /chu\s*thap/.test(t_kinh) ? 'thap' : /\bvien\b|prairie/.test(t_kinh) ? 'vien' : 'o';
    const mau_nan = /vang\s*hong|\bhong\b/.test(t_kinh) ? ['#d6a08c', '#8f5a48'] : /\bden\b/.test(t_kinh) ? ['#25282c', '#000000']
      : /trang\s*sua|nan\s*trang\b/.test(t_kinh) ? ['#f2efe6', '#9a968c'] : /cung\s*mau|mau\s*nhom/.test(t_kinh) ? [mau_.khung, mau_.net] : ['#c9a43a', '#7d6115'];
    const veNan = (gx0, gy0, gx1, gy1) => {
      if (!co_nan) return '';
      gx0 += 12; gy0 += 12; gx1 -= 12; gy1 -= 12;
      const gw = gx1 - gx0, gh = gy1 - gy0;
      if (gw < 230 || gh < 230) return '';
      const doc = [], ngang = []; // tim nan (mm)
      if (kieu_nan === 'thap') { doc.push(gx0 + gw / 2); ngang.push(gy0 + gh / 2); }
      else if (kieu_nan === 'vien') { const d = Math.max(70, Math.min(150, Math.min(gw, gh) * 0.18)); doc.push(gx0 + d, gx1 - d); ngang.push(gy0 + d, gy1 - d); }
      else {
        const nc = Math.max(2, Math.round(gw / 350)), cw = gw / nc, nh = Math.max(2, Math.round(gh / cw));
        for (let i = 1; i < nc; i++) doc.push(gx0 + cw * i);
        for (let j = 1; j < nh; j++) ngang.push(gy0 + (gh * j) / nh);
      }
      const b = Math.max(co_kt ? 1.6 : 1, 10 * s) / s; // bản nan (mm), tối thiểu ~1 điểm ảnh để hình nhỏ vẫn thấy
      const vien = ' stroke="' + mau_nan[1] + '" stroke-width="' + (co_kt ? 0.4 : 0.25) + '" stroke-opacity="0.6"';
      const thanh = (x, y, w, h) => '<rect class="svg-nan" x="' + X(x) + '" y="' + Y(y) + '" width="' + f(w * s) + '" height="' + f(h * s) + '" fill="' + mau_nan[0] + '"' + vien + '/>';
      let t = '';
      ngang.forEach((y) => { t += thanh(gx0, y - b / 2, gw, b); });
      doc.forEach((x) => { t += thanh(x - b / 2, gy0, b, gh); });
      // hoa ở mối giao: 4 cánh tròn + nhuỵ
      const r = Math.max(co_kt ? 2.2 : 1.4, 22 * s) / s; // hoa cỡ ~6cm
      doc.forEach((x) => ngang.forEach((y) => {
        let g = '<g class="svg-hoa-nan" fill="' + mau_nan[0] + '"' + vien + '>';
        [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach((v) => { g += '<circle cx="' + X(x + v[0] * r * 0.75) + '" cy="' + Y(y + v[1] * r * 0.75) + '" r="' + f(r * 0.62 * s) + '"/>'; });
        t += g + '<circle cx="' + X(x) + '" cy="' + Y(y) + '" r="' + f(r * 0.45 * s) + '" fill="' + mau_nan[1] + '" stroke="none"/></g>';
      }));
      return t;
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
        veNan(x0 + c, y0 + c, x1 - c, y1 - c) + goc45 + bongKinh(x0 + c, y0 + c, x1 - c, y1 - c);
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
        p.push(veNan(x0, y0, x1, y1) + bongKinh(x0, y0, x1, y1));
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
