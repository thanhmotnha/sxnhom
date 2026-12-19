/* Một Nhà · LAN CAN KÍNH — từ số đo hiện trường ra tấm kính + lỗ khoan + thanh + phụ kiện.
 * Cách đo: mỗi đoạn đo CHIỀU DÀI THEO DỐC (L) và CHÊNH CAO (H, laser: H = H1 − H2). Đoạn bằng (ban công, chiếu nghỉ): H = 0.
 * Thang dốc góc a (sin a = H / L): kính là HÌNH BÌNH HÀNH — cạnh dài chạy theo dốc, cạnh bên thẳng đứng.
 * Đặt kính (xoay cho cạnh dài nằm ngang): dài w × cao vuông góc K = cạnh đứng × cos a, lệch j = cạnh đứng × sin a.
 * Lỗ khoan: s = cách cạnh đứng (đo dọc cạnh dài), v = cách mép dưới (đo dọc cạnh đứng).
 *
 * Một file hệ lan can: { id, ten, kieu: 'lan_can', lap, ma: { khoá: {ma, ten} }, so: { khoá: số } } — file tải lên cùng id thì thay hệ mặc định.
 * lap: kep_ong (trụ + ống ngang, kính kẹp 4 lỗ) · tru_lung (trụ lửng chân kính, 2 lỗ / trụ) · u_nhom (chân U nhôm) · cat_hinh (chỉ cắt kính)
 */
'use strict';
const lam = (x, n) => { const m = Math.pow(10, n === undefined ? 2 : n); return Math.round(x * m) / m; };
const lamXuong = (x) => Math.floor(x + 1e-6); // kính: làm tròn xuống 1 mm để luôn lọt
const VN = (x, n) => String(lam(x, n === undefined ? 1 : n)).replace('.', ',');

const CHUNG = { cao_kinh: 900, tam_max: 1200, khe: 10, dau: 0, cay: 6000, day: 12 };
const LAP = {
  kep_ong: { ten: 'Trụ + ống ngang, kính kẹp 4 lỗ', so: { tru: 50, ho: 10, lo_canh: 100, lo_duoi: 120, lo_tren: 120, cao_tru: 1050 }, ma: ['ong', 'tru'] },
  tru_lung: { ten: 'Trụ lửng chân kính, 2 lỗ mỗi trụ', so: { lo_canh: 150, buoc_max: 600, lo_duoi: 60, lo_giua: 120 }, ma: [] },
  u_nhom: { ten: 'Chân U nhôm âm sàn', so: {}, ma: ['u'] },
  cat_hinh: { ten: 'Chỉ cắt kính, lỗ tự điền', so: {}, ma: [] },
};
/** Số được sửa ngay trên trang Vẽ theo phụ kiện thật của từng công trình */
const CHINH = {
  kep_ong: [['lo_canh', 'Lỗ cách cạnh đứng'], ['lo_duoi', 'Lỗ dưới cách mép dưới'], ['lo_tren', 'Lỗ trên cách mép trên'], ['tru', 'Đường kính trụ'], ['ho', 'Khe kính – trụ'], ['cao_tru', 'Cao trụ'], ['tam_max', 'Tấm dài tối đa']],
  tru_lung: [['lo_canh', 'Trụ đầu cách cạnh kính'], ['lo_duoi', 'Lỗ dưới cách mép dưới'], ['lo_giua', 'Hai lỗ cách nhau'], ['buoc_max', 'Trụ cách nhau tối đa'], ['khe', 'Khe giữa 2 tấm'], ['tam_max', 'Tấm dài tối đa']],
  u_nhom: [['khe', 'Khe giữa 2 tấm'], ['tam_max', 'Tấm dài tối đa']],
  cat_hinh: [['khe', 'Khe giữa 2 tấm'], ['tam_max', 'Tấm dài tối đa']],
};
/** Hệ mặc định: tên chung, số mặc định thông dụng — xưởng nạp file hệ riêng (cùng id) để thay mã / số */
const MAC_DINH = [
  { id: 'lan-can-kep-ong', ten: 'Lan can kính kẹp ống inox', kieu: 'lan_can', lap: 'kep_ong', so: {}, ma: { tay_vin: { ma: 'TAY-VIN', ten: 'Tay vịn' }, ong: { ma: 'ONG-NGANG', ten: 'Ống ngang' }, tru: { ma: 'TRU', ten: 'Trụ' } } },
  { id: 'lan-can-tru-lung', ten: 'Lan can kính trụ lửng', kieu: 'lan_can', lap: 'tru_lung', so: {}, ma: { tay_vin: { ma: 'TAY-VIN', ten: 'Tay vịn' } } },
  { id: 'lan-can-u-nhom', ten: 'Lan can kính chân U nhôm', kieu: 'lan_can', lap: 'u_nhom', so: { cao_kinh: 1000 }, ma: { tay_vin: { ma: 'TAY-VIN', ten: 'Tay vịn' }, u: { ma: 'U-NHOM', ten: 'U nhôm âm sàn' } } },
  { id: 'lan-can-cat-kinh', ten: 'Chỉ cắt kính (lỗ tự điền)', kieu: 'lan_can', lap: 'cat_hinh', so: {}, ma: {} },
];
const soHe = (he, chinh) => {
  const s = Object.assign({}, CHUNG, (LAP[he.lap] || {}).so, he.so || {});
  (CHINH[he.lap] || []).forEach(([k]) => { const v = chinh && chinh[k]; if (v !== undefined && v !== null && v !== '' && isFinite(Number(v)) && Number(v) >= 0) s[k] = Number(v); });
  return s;
};

/** Kiểm file hệ lan can → danh sách lỗi (rỗng = dùng được) */
function kiemHe(he) {
  const loi = [];
  if (!he || typeof he !== 'object') return ['File hệ không đọc được.'];
  if (!he.id || !/^[\w-]{1,60}$/.test(String(he.id))) loi.push('Thiếu id hệ (chữ, số, gạch).');
  if (!he.ten) loi.push('Thiếu tên hệ.');
  const c = LAP[he.lap];
  if (!c) return loi.concat(['Kiểu lắp "' + he.lap + '" chưa có. Có: ' + Object.keys(LAP).join(', ') + '.']);
  c.ma.forEach((k) => { if (!he.ma || !he.ma[k] || !he.ma[k].ma) loi.push('Thiếu mã thanh "' + k + '".'); });
  Object.keys(he.so || {}).forEach((k) => { const v = he.so[k]; if (typeof v !== 'number' || !isFinite(v) || v < 0) loi.push('Số "' + k + '" không hợp lệ.'); });
  return loi;
}
/** Hệ mặc định + hệ tải lên (cùng id thì thay) */
function dsHe(them) {
  const m = new Map(MAC_DINH.map((h) => [h.id, h]));
  (them || []).filter((h) => h && h.kieu === 'lan_can' && !kiemHe(h).length).forEach((h) => m.set(h.id, h));
  return Array.from(m.values());
}

/** Tính hình học một đoạn → {loi} hoặc {a, n, w, K, j, lo, tru, ...} */
function hinhHoc(s, lap, p) {
  const L = Number(p.dai) || 0, H = Number(p.chenh) || 0, C = Number(p.cao) || s.cao_kinh;
  if (!(s.tam_max >= 200)) return { loi: 'Tấm dài tối đa phải từ 200 mm.' };
  if (lap === 'tru_lung' && !(s.buoc_max >= 100)) return { loi: 'Trụ cách nhau tối đa phải từ 100 mm.' };
  if (!(s.cay >= 1000)) return { loi: 'Chiều dài cây phải từ 1000 mm.' };
  if (!(L > 0)) return { loi: 'Nhập chiều dài đoạn (đo theo dốc).' };
  if (L > 60000) return { loi: 'Chiều dài đoạn quá lớn.' };
  if (H < 0 || H >= L * 0.87) return { loi: 'Chênh cao phải nhỏ hơn chiều dài đo theo dốc (dốc tối đa 60°).' };
  if (C < 200 || C > 3500) return { loi: 'Cao kính (cạnh đứng) phải từ 200 đến 3500 mm.' };
  const sin = H / L, cos = Math.sqrt(1 - sin * sin), a = Math.asin(sin) * 180 / Math.PI;
  const dau = lap === 'kep_ong' ? s.tru / 2 + s.ho : s.dau, khe = lap === 'kep_ong' ? s.tru + 2 * s.ho : s.khe;
  const chay = L - 2 * dau;
  const n_vao = Math.round(Number(p.so_tam) || 0);
  if (n_vao < 0 || n_vao > 60) return { loi: 'Số tấm từ 1 đến 60.' };
  const n = n_vao || Math.max(1, Math.ceil((chay + khe) / (s.tam_max + khe) - 1e-9));
  const w = lamXuong((chay - khe * (n - 1)) / n);
  if (w < 100) return { loi: 'Tấm kính còn ' + w + ' mm — quá hẹp, giảm số tấm.' };
  const lo = [];
  let so_tru = 0;
  if (lap === 'kep_ong') {
    if (2 * s.lo_canh + 50 > w || s.lo_duoi + s.lo_tren + 50 > C) return { loi: 'Tấm ' + w + ' × ' + C + ' quá nhỏ cho 4 lỗ kẹp.' };
    [s.lo_canh, w - s.lo_canh].forEach((x) => [s.lo_duoi, C - s.lo_tren].forEach((v) => lo.push([x, v])));
  } else if (lap === 'tru_lung') {
    const trong = w - 2 * s.lo_canh;
    if (trong < 50 || s.lo_duoi + s.lo_giua + 50 > C) return { loi: 'Tấm ' + w + ' × ' + C + ' quá nhỏ cho trụ lửng.' };
    so_tru = Math.max(2, Math.ceil(trong / s.buoc_max - 1e-9) + 1);
    for (let i = 0; i < so_tru; i++) { const x = lam(s.lo_canh + (trong * i) / (so_tru - 1), 1); lo.push([x, s.lo_duoi], [x, s.lo_duoi + s.lo_giua]); }
  }
  return { L: L, H: H, C: C, a: a, sin: sin, cos: cos, n: n, w: w, khe: khe, dau: dau, K: Math.round(C * cos), j: Math.round(C * sin), lo: lo, so_tru: so_tru, tam_max: s.tam_max, tu_chia: !n_vao };
}

/** Câu mô tả tấm kính cho phiếu đặt kính (≤ 300 ký tự) */
function moTaKinh(g) {
  const lo_s = Array.from(new Set(g.lo.map((x) => x[0]))), lo_v = Array.from(new Set(g.lo.map((x) => x[1])));
  const doc = g.H > 0;
  return (doc ? 'Bình hành: cạnh dài ' + g.w + ', cạnh đứng ' + VN(g.C) + ', lệch ' + g.j + ', dốc ' + VN(g.a) + '°' : 'Chữ nhật')
    + (g.lo.length ? ' · ' + g.lo.length + ' lỗ: cách cạnh ' + (doc ? 'đứng ' : 'trái ') + lo_s.map((x) => VN(x)).join(' / ') + ', cách mép dưới ' + lo_v.map((x) => VN(x)).join(' / ') + (doc ? ' (đo dọc cạnh đứng)' : '') : '');
}

/** Hình đoạn lan can nhìn ngang (svg) */
function ve(g, lap, s) {
  const day = { kep_ong: 80, tru_lung: 50, u_nhom: 0, cat_hinh: 0 }[lap];
  const tv = day + g.C + (lap === 'kep_ong' ? Math.max(0, s.cao_tru - day - g.C) : 40);
  const X0 = -120, X1 = g.L * g.cos + (g.H > 0 ? 340 : 120), Y0 = g.H > 0 ? -360 : -290, Y1 = g.H + tv + 90;
  const ti = Math.min(360 / (X1 - X0), 320 / (Y1 - Y0));
  const r1 = (x) => Math.round(x * 10) / 10;
  const q = (x, y) => [r1((x - X0) * ti), r1((Y1 - y) * ti)];
  const P = (ss, v) => q(ss * g.cos, ss * g.sin + v); // điểm cách đầu đoạn ss (theo dốc), cao v so với mặt bậc
  const da = (d) => d.map((x) => x.join(',')).join(' ');
  const chu = (pt, t, o) => { o = o || {}; return '<text x="' + pt[0] + '" y="' + pt[1] + '" font-size="' + (o.co || 11) + '" text-anchor="' + (o.neo || 'middle') + '"' + (o.xoay ? ' transform="rotate(' + r1(-o.xoay) + ' ' + pt[0] + ' ' + pt[1] + ')"' : '') + ' fill="' + (o.mau || '#17365d') + '">' + t + '</text>'; };
  const doan = (p1, p2, mau, net) => '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke="' + mau + '" stroke-width="' + net + '"/>';
  const W = r1((X1 - X0) * ti), HH = r1((Y1 - Y0) * ti), o = [];
  // bậc thang / sàn
  if (g.H > 0) {
    const nb = Math.max(2, Math.round(g.H / 170)), r = (g.L * g.cos) / nb, h = g.H / nb, pt = [q(-60, -200), q(-60, 0)];
    for (let i = 0; i < nb; i++) pt.push(q(i * r, i * h), q((i + 1) * r, i * h));
    pt.push(q(nb * r, g.H), q(nb * r + 200, g.H), q(nb * r + 200, g.H - 200), q(nb * r, g.H - 200));
    o.push('<polygon points="' + da(pt) + '" fill="#e8e8ec" stroke="#b5b8c4" stroke-width="1"/>');
  } else o.push('<polygon points="' + da([q(-60, 0), q(g.L + 60, 0), q(g.L + 60, -110), q(-60, -110)]) + '" fill="#e8e8ec" stroke="#b5b8c4" stroke-width="1"/>');
  const tam = (i) => g.dau + i * (g.w + g.khe);
  // thanh phía sau kính
  if (lap === 'kep_ong') {
    [s.lo_duoi, g.C - s.lo_tren].forEach((v) => o.push(doan(P(0, day + v), P(g.L, day + v), '#8a8f9c', 3)));
    for (let i = 0; i <= g.n; i++) { const x = i === g.n ? g.L : tam(i) - g.khe / 2; o.push(doan(P(x, 0), P(x, s.cao_tru), '#6b7280', 4)); }
  }
  if (lap === 'u_nhom') o.push(doan(P(0, 10), P(g.L, 10), '#6b7280', 6));
  // kính
  for (let i = 0; i < g.n; i++) {
    const x = tam(i);
    o.push('<polygon points="' + da([P(x, day), P(x + g.w, day), P(x + g.w, day + g.C), P(x, day + g.C)]) + '" fill="#bfe3f5" fill-opacity="0.75" stroke="#2b7fb8" stroke-width="1.2"/>');
    if (lap === 'tru_lung') Array.from(new Set(g.lo.map((l) => l[0]))).forEach((l) => o.push(doan(P(x + l, 0), P(x + l, day + s.lo_duoi + s.lo_giua + 30), '#6b7280', 4)));
    g.lo.forEach((l) => { const c = P(x + l[0], day + l[1]); o.push('<circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.6" fill="#fff" stroke="#c0392b" stroke-width="1.3"/>'); });
    o.push(chu(P(x + g.w / 2, day + g.C / 2), String(i + 1), { co: 12 }));
  }
  if (lap !== 'cat_hinh') o.push(doan(P(-30, tv), P(g.L + 30, tv), '#17365d', 4));
  // kích thước
  const giua = P(g.L / 2, g.H > 0 ? -200 : -110); // dưới bậc / sàn
  o.push(chu([r1(giua[0] + 15 * g.sin), r1(giua[1] + 15 * g.cos)], 'L ' + VN(g.L, 0), { xoay: g.a, co: 12 }));
  const ct = P(tam(0), day + g.C / 2);
  o.push(chu([ct[0] - 4, ct[1]], VN(g.C, 0), { xoay: 90, co: 11 }));
  if (g.H > 0) {
    const xh = g.L * g.cos + 215, p1 = q(xh, 0), p2 = q(xh, g.H);
    o.push(doan(p1, p2, '#17365d', 1), chu([r1(p1[0] - 5), r1((p1[1] + p2[1]) / 2)], 'H ' + VN(g.H, 0), { xoay: 90, co: 12 }), doan(q(g.L * g.cos + 200, 0), q(xh + 20, 0), '#17365d', 0.7), doan(q(g.L * g.cos + 200, g.H), q(xh + 20, g.H), '#17365d', 0.7));
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + HH + '" width="' + W + '" height="' + HH + '" font-family="Arial, sans-serif">' + o.join('') + '</svg>';
}

/**
 * Bóc tách một đoạn lan can.
 * bo = { he, dai (L theo dốc), chenh? (H), cao? (cạnh đứng kính), so_tam? (trống = tự chia), so_luong?, kinh?, mau_nhom?, chinh? {khoá: số} — xem CHINH }
 * → { loi, luu_y, svg, mo_ta, bang:{thanh, kinh, pk}, boc_tach }
 */
function tinh(ds_he, bo, M) {
  bo = bo || {};
  const kq = { loi: [], luu_y: [], svg: '', mo_ta: '', bang: { thanh: [], kinh: [], pk: [] }, boc_tach: { nhom: [], kinh: [], pk: [] } };
  const he = (ds_he || []).filter((h) => h.id === bo.he)[0];
  if (!he) { kq.loi.push('Chưa chọn kiểu lan can.'); return kq; }
  const s = soHe(he, bo.chinh), lap = he.lap;
  const g = hinhHoc(s, lap, bo);
  if (g.loi) { kq.loi.push(g.loi); return kq; }
  kq.mo_ta = he.ten + (g.H > 0 ? ' · thang dốc ' + VN(g.a) + '°, chênh ' + VN(g.H) : ' · đoạn bằng') + ' · ' + g.n + ' tấm';
  kq.svg = ve(g, lap, s);
  if (g.w > s.tam_max && !g.tu_chia) kq.luu_y.push('Tấm dài ' + g.w + ' mm, lớn hơn ' + s.tam_max + ' — hỏi xưởng kính trước.');
  if (g.L + 0.01 > s.cay && (he.ma.tay_vin || he.ma.ong || he.ma.u)) kq.luu_y.push('Đoạn dài hơn cây ' + s.cay + ' — thanh chạy dài được chia đoạn để nối.');
  const sb = Math.max(1, Math.round(Number(bo.so_luong) || 1));
  const mau = M && (M.BANG_MAU_NHOM || []).filter((x) => x.ma === bo.mau_nhom)[0], ten_mau = mau ? mau.ten : '';
  // thanh chạy dọc đoạn: 2 đầu cắt theo phương đứng → góc cắt so với trục thanh = 90 − dốc
  const goc = g.H > 0 ? String(lam(90 - g.a, 1)) : '90';
  const them = (khoa, dai, sl, g1, g2) => {
    const t = he.ma[khoa]; if (!t || !(dai > 0) || !sl) return;
    const manh = Math.max(1, Math.ceil(dai / s.cay - 1e-9));
    const d = lam(dai / manh);
    kq.bang.thanh.push({ ma: t.ma, ten: t.ten || khoa, goc: g1 + '-' + g2, dai: d, sl: sl * manh, huong: 'ngang' });
    // đoạn nối giữa: đầu ngoài cắt theo dốc, đầu nối cắt vuông
    for (let i = 0; i < manh; i++) kq.boc_tach.nhom.push({ ma: t.ma, ten: t.ten || khoa, mau: ten_mau, dai: d, sl: sl, goc1: i === 0 ? g1 : '90', goc2: i === manh - 1 ? g2 : '90', loai: '', vi_tri: '', kg_m: Number(t.kg_m) || 0, toi_uu: 1 });
  };
  them('tay_vin', g.L + 2 * (Number(s.tay_vin_du) || 0), sb, goc, goc);
  if (lap === 'kep_ong') { them('ong', g.L, 2 * sb, goc, goc); them('tru', s.cao_tru, (g.n + 1) * sb, '90', '90'); }
  if (lap === 'u_nhom') them('u', g.L, sb, goc, goc);
  // kính: mọi tấm trong đoạn giống nhau
  const ten_kinh = String(bo.kinh || '').slice(0, 80), hinh = moTaKinh(g), sl_k = g.n * sb;
  kq.bang.kinh.push({ rong: g.w, cao: g.K, sl: sl_k, loai: 'lan_can', hinh: hinh, lo: g.lo, canh_dung: g.C, lech: g.j });
  kq.boc_tach.kinh.push({ ten: ten_kinh || 'Kính lan can', loai: ten_kinh, rong: g.w, cao: g.K, sl: sl_k, ky: '', kieu: 'lanCan', hinh: hinh });
  const pk = (ma, ten, sl) => { if (sl > 0) { kq.bang.pk.push({ ma: ma, ten: ten, sl: sl }); kq.boc_tach.pk.push({ ma: ma, ten: ten, sl: sl, dai: '' }); } };
  if (lap === 'kep_ong') { pk('KEP-KINH', 'Kẹp kính vào ống', 4 * g.n * sb); pk('DE-TRU', 'Đế trụ + nắp trụ (bộ)', (g.n + 1) * sb); }
  if (lap === 'tru_lung') { pk('TRU-LUNG', 'Trụ lửng chân kính', g.so_tru * g.n * sb); pk('BULONG-KINH', 'Bulong kẹp kính', 2 * g.so_tru * g.n * sb); }
  if (lap === 'u_nhom') pk('GIOANG-U', 'Gioăng + nêm U nhôm (mét)', Math.ceil((2 * g.L * sb) / 1000));
  const day_kinh = Number((String(bo.kinh || '').match(/(\d+(?:[.,]\d+)?)\s*(?:mm|ly|li)/i) || [])[1]) || s.day;
  kq.kg_kinh = lam(((g.w * g.K) / 1e6) * day_kinh * 2.5 * sl_k, 1);
  return kq;
}

/** Danh sách cho trang Vẽ (không kèm mã / số của hệ) */
const dsChon = (ds) => ds.map((h) => ({ id: h.id, ten: h.ten, lap: h.lap, ten_lap: (LAP[h.lap] || {}).ten || '', cao_kinh: soHe(h).cao_kinh, chinh: (CHINH[h.lap] || []).map(([k, ten]) => ({ k: k, ten: ten, so: soHe(h)[k] })),
  cach_do: 'Đo L dọc theo dốc, ' + (h.lap === 'kep_ong' ? 'từ tim trụ đầu đến tim trụ cuối' : 'từ mép kính đầu đến mép kính cuối') + '. H là chênh cao 2 đầu, đoạn bằng để 0.' }));

module.exports = { tinh, dsHe, dsChon, kiemHe, MAC_DINH, LAP: Object.keys(LAP) };
