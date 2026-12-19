/* Tiền cả công trình: nhôm theo kg CÂY PHẢI MUA, kính theo m² từng loại, phụ kiện theo bảng giá. Chưa VAT.
 * Giá lưu ở gia.json (chỉ Chủ xem và sửa): { nhom: đ/kg, kinh: { khoá loại kính: đ/m² } }.
 * Thiếu giá hay thiếu kg/m thì ghi vào `thieu`, không lặng lẽ tính 0 đồng. */
'use strict';
const TOI_DA = 1e8, TOI_DA_LOAI = 300;
/** "Kính Hộp  có nan " và "kính hộp có nan" là một loại */
const khoaKinh = (s) => String(s === undefined || s === null ? '' : s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 80);
/** "Dán 8,38" → "Kính Dán 8,38"; tên đã ghi sẵn chữ Kính thì giữ nguyên */
const tenKinh = (s) => (/^kính(\s|$)/.test(khoaKinh(s)) ? s : 'Kính ' + (s || 'chưa ghi loại'));
const lam = (v, n) => Math.round(v * Math.pow(10, n)) / Math.pow(10, n);
/** Giá gõ vào → số nguyên đồng; '' / null = bỏ giá (0) */
function docGia(v) {
  if (v === '' || v === null) return 0;
  const n = typeof v === 'number' || typeof v === 'string' ? Number(v) : NaN;
  if (!isFinite(n) || n < 0 || n > TOI_DA) throw new Error('Giá phải là số từ 0 đến 100.000.000.');
  return Math.round(n);
}
/** Gộp giá mới vào giá đang lưu; loại kính để trống = bỏ giá loại đó */
function gopGia(cu, moi) {
  cu = cu || {}; moi = moi && typeof moi === 'object' ? moi : {};
  const kinh = new Map(Object.entries(cu.kinh || {}));
  Object.entries(moi.kinh && typeof moi.kinh === 'object' ? moi.kinh : {}).forEach(([ten, v]) => { const k = khoaKinh(ten), g = docGia(v); if (!k || k === '__proto__') return; if (g) kinh.set(k, g); else kinh.delete(k); });
  if (kinh.size > TOI_DA_LOAI) throw new Error('Quá nhiều loại kính có giá (tối đa ' + TOI_DA_LOAI + ').');
  return { nhom: moi.nhom === undefined ? cu.nhom || 0 : docGia(moi.nhom), kinh: Object.fromEntries(kinh) };
}
/**
 * bo = các bộ có boc_tach; tuy = { gia, may: {cay, hao_dau, mach, de_xe?}, pk: {hang, tong, thieu, so_ma} | null }
 * → { nhom: {gia, cay, kg_mua, kg_cua, tien, ds}, kinh: [{khoa, loai, ten, tam, m2, gia, tien}], pk, tong, nhan_tong, thieu: [câu] }
 */
function tinh(M, bo, tuy) {
  const gia = (tuy && tuy.gia) || {}, thieu = [];
  // ---- nhôm
  const cat = M.dsCat(bo), theo_ma = new Map();
  const cua = (x) => { if (!theo_ma.has(x.ma)) theo_ma.set(x.ma, { ma: x.ma, ten: x.ten, kg_m: 0, cay: 0, m: 0, kg: 0, mm: 0 }); return theo_ma.get(x.ma); };
  cat.forEach((x) => { const n = cua(x); n.m += (x.dai * x.sl) / 1000; n.kg_m = n.kg_m || Number(x.kg_m) || 0; });
  let qua_dai = 0;
  M.toiUuCay(cat, tuy && tuy.may).forEach((c) => { if (c.qua_dai) qua_dai += 1; if (c.de_xe) return; const n = cua(c); n.cay += 1; n.mm += c.cay; }); // đoạn lấy từ kho đề-xê thì không mua
  const ds = Array.from(theo_ma.values()), gia_nhom = gia.nhom || 0;
  ds.forEach((n) => { n.kg = (n.mm * n.kg_m) / 1000; });
  const kg = ds.reduce((a, n) => a + n.kg, 0), kg_cua = ds.reduce((a, n) => a + n.m * n.kg_m, 0);
  const nhom = { gia: gia_nhom, cay: ds.reduce((a, n) => a + n.cay, 0), kg_mua: lam(kg, 1), kg_cua: lam(kg_cua, 1), tien: gia_nhom ? Math.round(kg * gia_nhom) : null,
    ds: ds.map((n) => ({ ma: n.ma, ten: n.ten, kg_m: n.kg_m, m: lam(n.m, 1), cay: n.cay, kg: lam(n.kg, 1), tien: gia_nhom && n.kg_m ? Math.round(n.kg * gia_nhom) : null })) };
  const khong_kg = ds.filter((n) => !n.kg_m);
  if (ds.length && !gia_nhom) thieu.push('Chưa nhập giá nhôm.');
  if (khong_kg.length) thieu.push('Chưa có kg/m nên chưa tính tiền: ' + khong_kg.map((n) => n.ma + ' ' + n.ten).join(', ') + '.');
  if (qua_dai) thieu.push(qua_dai + ' đoạn nhôm dài hơn cây, cần cây dài riêng hoặc nối.');
  // ---- kính
  const loai = new Map();
  (bo || []).forEach((b) => ((b.boc_tach && b.boc_tach.kinh) || []).forEach((k) => {
    const kh = khoaKinh(k.loai); if (!loai.has(kh)) loai.set(kh, { khoa: kh, loai: String(k.loai || '').replace(/\s+/g, ' ').trim(), tam: 0, mm2: 0 });
    const l = loai.get(kh); l.tam += k.sl; l.mm2 += k.rong * k.cao * k.sl;
  }));
  const kinh = Array.from(loai.values()).sort((a, b) => b.mm2 - a.mm2).map((l) => { const g = (l.khoa && Object.prototype.hasOwnProperty.call(gia.kinh || {}, l.khoa) && gia.kinh[l.khoa]) || 0; return { khoa: l.khoa, loai: l.loai, ten: tenKinh(l.loai), tam: l.tam, m2: lam(l.mm2 / 1e6, 2), gia: g, tien: g ? Math.round((l.mm2 / 1e6) * g) : null }; });
  kinh.forEach((k) => { if (!k.khoa) thieu.push(k.tam + ' tấm kính chưa ghi loại.'); else if (!k.gia) thieu.push('Chưa nhập giá ' + k.ten + '.'); });
  // ---- phụ kiện
  const khong_pk = (bo || []).filter((b) => b.boc_tach && !(b.boc_tach.pk || []).length && (b.boc_tach.kinh || []).some((k) => k.kieu === 'sashGlass')); // vách kính cố định không cần phụ kiện
  if (khong_pk.length) thieu.push('Chưa có phụ kiện: ' + khong_pk.map((b) => b.ky_hieu || '?').join(', ') + '.');
  const p = tuy && tuy.pk, pk = p ? { hang: p.hang || '', so_ma: p.so_ma || 0, thieu: p.thieu || 0, tien: p.tong || 0 } : null;
  if (pk && pk.thieu) thieu.push(pk.thieu + ' mã phụ kiện chưa có giá.');
  return { nhom: nhom, kinh: kinh, pk: pk, tong: (nhom.tien || 0) + kinh.reduce((a, k) => a + (k.tien || 0), 0) + (pk ? pk.tien : 0), nhan_tong: (thieu.length ? 'Tạm cộng' : 'Cộng') + ', chưa VAT', thieu: thieu };
}
module.exports = { tinh, gopGia, khoaKinh };
