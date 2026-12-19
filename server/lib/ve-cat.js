/* Một Nhà · VẼ RIÊNG — bóc tách theo CÔNG THỨC CHUNG, không cần WindoorCraft.
 * File này chỉ có CẤU TRÚC (thanh nào, trừ ở cạnh nào). Mã thanh và các số trừ của từng hệ nằm trong file hệ
 * trên máy chủ (DU_LIEU/he/*.json) — không đưa lên GitHub.
 *
 * Một file hệ: { id, ten, kieu, mau: [mã mẫu vẽ được], ma: { khoá: {ma, ten, goc:'45-45', goc_dung?, kg_m?} }, so: { khoá: số } }
 * kieu: cua_di_quay · cua_so_quay · lua_55 · lua_93 · xep_truot · vach · canh_tu (· lan_can: xem lan-can.js)
 * cong_thuc: hệ học từ bóc tách có sẵn, mỗi mẫu một bảng — ma: { mã: {ten, kg_m} },
 *   ct: { mẫu: { so_tren, nhom: [[mã, loại, '45/90', sl, [r, c, t, k]]], kinh: [['canh'|'fix', sl, [r, c, t, k], [r, c, t, k]]], pk: [[mã, tên, sl]] } },
 *   dài = r×Rộng + c×Cao + t×Cao ô trên + k. Mẫu có ô trên mang tên đuôi T (D2Q → D2QT).
 * thu_tu: số nhỏ đứng trước trong ô Hệ nhôm. suy_ra: [mã mẫu] = suy từ quy tắc chung, chưa có cửa mẫu → nhắc cắt thử.
 * nhac: 'câu nhắc' = hiện ở mọi bộ vẽ bằng hệ này.
 * nep_day: { mã nẹp gốc: [[dày tới (mm), mã nẹp, tên, kg/m], …] } = đổi nẹp theo độ dày kính, xếp mỏng → dày; dòng trùng mã gốc = giữ nguyên.
 *   Chỉ đổi mã: các nẹp trong một bảng phải cao bằng nhau thì chiều dài cắt mới giữ nguyên.
 * tren_so: [2] = chỉ có công thức ô trên chia đúng 2 ô; chi_co_fix: true = hệ lùa chỉ có công thức khi có ô fix trên.
 * it_mau: [mã mẫu | 'cao_do' | 'so_tren'] = công thức mới suy từ 1 cửa mẫu → trang Vẽ nhắc cắt thử trước.
 * Mã / số chỉ cần cho một kiểu phụ (ô thoáng chia nhiều ô, đố trong cánh, vách bên…) thì không bắt buộc: thiếu thì kiểu đó báo chưa có công thức.
 * Quy tắc chung: mỗi cạnh cánh / ô giáp KHUNG trừ s_khung, giáp ĐỐ trừ nửa đố, giữa 2 cánh trừ khe;
 * chân cánh cửa đi trừ khe hở chân (hc). Nẹp, kính, ốp = cánh / ô trừ một số cố định.
 */
'use strict';
const LC = require('./lan-can.js');
const lam = (x) => Math.round(x * 100) / 100;
const tron = (x) => Math.floor(x + 0.5); // kính: làm tròn nửa lên

// loại thanh (để phần sản xuất gọi tên) + vị trí theo kiểu WindoorCraft
const LOAI = {
  khung: 'frame', khung_tren: 'upTrack', khung_tren_fix: 'upTrack', khung_duoi: 'downTrack', khung_dung: 'sideTrack', khung_vach: 'frame',
  canh: 'sash', canh_ngoai: 'sash', canh_trong: 'sash', canh_tren: 'upSash', canh_duoi: 'downSash', canh_dung: 'sash', canh_moc: 'interlock', moc: 'interlock', doi_dau: 'interlock',
  nep: 'sashBead', nep_vach: 'fixedBead', op_chan: 'bead', op_vach: 'bead', sap_vach: 'fixedBead', do_dong: 'mullionOnDouble', do_khung: 'mullion', do: 'mullion',
  do_canh: 'mullion', do_fix: 'mullion', khung_ben: 'frame', ray_tren: 'upTrack', ray_duoi: 'downTrack', tron: 'sash', tay_nam: 'sash', che_khoa: 'bead', che_mua: 'bead',
};
const VI_TRI = { ngang: 'k:up k:down', dung: 'k:left k:right', tren: 'k:up', duoi: 'k:down', giua: 'd:0' };

const CAN = {
  cua_di_quay: { ten: 'Cửa đi mở quay', ma: ['khung', 'canh_ngoai', 'canh_trong', 'nep', 'op_chan', 'do_dong', 'do_khung', 'nep_vach'],
    so: ['s_khung', 'nua_do', 'khe', 'nep_ngang', 'nep_dung', 'op_chan', 'do_dong', 'do_khung', 'nep_vach_ngang', 'nep_vach_dung', 'kinh_canh', 'kinh_vach_rong', 'kinh_vach_cao'] },
  cua_so_quay: { ten: 'Cửa sổ mở quay', ma: ['khung', 'canh', 'nep'], so: ['s_khung', 'nep_ngang', 'nep_dung', 'kinh_canh'] },
  lua_55: { ten: 'Lùa khung góc 45°', ma: ['khung', 'canh', 'moc'], so: ['canh_ngang', 'canh_dung', 'kinh_rong', 'kinh_cao'] },
  lua_93: { ten: 'Lùa ray (khung cắt vuông)', ma: ['khung_tren', 'khung_duoi', 'khung_dung', 'canh_tren', 'canh_duoi', 'canh_dung', 'canh_moc'],
    so: ['khung_ngang', 'canh_dung', 'canh_ngang', 'kinh_rong', 'kinh_cao'] },
  xep_truot: { ten: 'Cửa xếp trượt', ma: ['ray_tren', 'ray_duoi', 'khung_dung', 'canh', 'nep', 'che_khoa', 'che_mua'], so: ['ray_duoi', 'khung_dung', 'canh_ngang', 'canh_dung', 'nep_ngang', 'nep_dung', 'kinh'] },
  canh_tu: { ten: 'Cánh tủ kính', ma: ['tron', 'tay_nam'], so: ['ho', 'kinh'] },
  vach: { ten: 'Vách kính', ma: ['khung', 'do', 'nep'], so: ['s_khung', 'nua_do', 'nep_ngang', 'nep_dung', 'kinh'] },
};

const laF = (f) => Array.isArray(f) && f.length === 4 && f.every((x) => typeof x === 'number' && isFinite(x));
function kiemCongThuc(he) {
  const loi = [], ct = he.ct || {};
  (Array.isArray(he.mau) ? he.mau : []).forEach((m) => { if (!ct[m]) loi.push('Thiếu công thức mẫu ' + m + '.'); });
  Object.keys(ct).forEach((m) => {
    const c = ct[m] || {};
    if (!Array.isArray(c.nhom) || !c.nhom.length || !c.nhom.every((x) => Array.isArray(x) && x[0] && x[3] > 0 && laF(x[4]))) loi.push('Mẫu ' + m + ': bảng thanh nhôm hỏng.');
    else if (!Array.isArray(c.kinh) || !c.kinh.every((x) => Array.isArray(x) && x[1] > 0 && laF(x[2]) && laF(x[3]))) loi.push('Mẫu ' + m + ': bảng kính hỏng.');
  });
  return loi;
}
/** nep_day đúng dạng: mỗi mã có ít nhất 1 dòng [dày tới, mã nẹp], độ dày tăng dần */
const nepDayDung = (o) => !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every((k) => Array.isArray(o[k]) && o[k].length > 0
  && o[k].every((x, i) => Array.isArray(x) && x[0] > 0 && isFinite(x[0]) && x[1] && (!i || x[0] > o[k][i - 1][0])));
/** Kiểm file hệ → danh sách lỗi (rỗng = dùng được) */
function kiemHe(he) {
  const loi = [];
  if (!he || typeof he !== 'object') return ['File hệ không đọc được.'];
  if (he.kieu === 'lan_can') return LC.kiemHe(he);
  if (he.nep_day !== undefined && !nepDayDung(he.nep_day)) loi.push('Bảng nẹp theo độ dày kính (nep_day) hỏng.');
  if (!he.id || !/^[\w-]{1,60}$/.test(String(he.id))) loi.push('Thiếu id hệ (chữ, số, gạch).');
  const c = CAN[he.kieu];
  if (!c && he.kieu !== 'cong_thuc') return loi.concat(['Kiểu "' + he.kieu + '" chưa có. Có: ' + Object.keys(CAN).join(', ') + ', cong_thuc.']);
  if (!Array.isArray(he.mau) || !he.mau.length) loi.push('Chưa ghi mẫu nào vẽ được bằng hệ này.');
  if (he.kieu === 'cong_thuc') return loi.concat(kiemCongThuc(he));
  c.ma.forEach((k) => { if (he.chi_co_fix && k === 'khung_tren') return; if (!he.ma || !he.ma[k] || !he.ma[k].ma) loi.push('Thiếu mã thanh "' + k + '".'); });
  c.so.forEach((k) => { if (he.chi_co_fix && k === 'canh_dung') return; const v = he.so && he.so[k]; if (!(typeof v === 'number' && isFinite(v)) && !(v && typeof v === 'object')) loi.push('Thiếu số "' + k + '".'); });
  return loi;
}

// ------------------------------------------------------------------ từng kiểu: p → {thanh:[[khoá, hướng, dài, sl, vị trí]], kinh:[[rộng, cao, sl, 'canh'|'fix']]}
const can = (s, k) => { if (typeof s[k] !== 'number') throw new Error('Hệ này chưa có công thức cho kiểu cửa này (thiếu số "' + k + '").'); return s[k]; };
/** Hàng ô kính cố định phía trên cánh (ô thoáng), chia đều T ô: mép giáp khung trừ nửa số của ô đơn, mép giáp đố trừ số riêng */
function oThoang(t, k, p, s) {
  const th = p.H - p.H1, T = Math.max(1, p.so_tren);
  t.push(['do_khung', 'ngang', p.B - can(s, 'do_khung'), 1, 'giua']);
  if (T > 1) {
    if (typeof s.nep_vach_do !== 'number' || typeof s.kinh_vach_do !== 'number' || typeof s.do_gap_do !== 'number') throw new Error('Hệ này chưa có công thức ô thoáng chia ' + T + ' ô — để 1 ô.');
    t.push(['do_khung', 'dung', th - s.do_khung / 2 - s.do_gap_do, T - 1, 'giua']);
  }
  const mep = (i, khung, giua) => (i === 0 ? khung / 2 : giua) + (i === T - 1 ? khung / 2 : giua);
  for (let i = 0; i < T; i++) {
    t.push(['nep_vach', 'ngang', p.B / T - mep(i, can(s, 'nep_vach_ngang'), s.nep_vach_do), 2], ['nep_vach', 'dung', th - can(s, 'nep_vach_dung'), 2]);
    k.push([p.B / T - mep(i, can(s, 'kinh_vach_rong'), s.kinh_vach_do), th - can(s, 'kinh_vach_cao'), 1, 'fix']);
  }
}
const KIEU = {
  cua_di_quay(p, s) {
    if (['quay', 'quay2', 'quay4'].indexOf(p.kieu) < 0 || [1, 2, 4].indexOf(p.n) < 0) throw new Error('Hệ cửa đi mở quay chỉ có công thức cho 1, 2 hoặc 4 cánh.');
    if (p.rieng === 'vach_ben') { // cửa rộng B1 ở giữa + 2 vách khung riêng, nối bằng thanh nối khung
      if (p.H1) throw new Error('Cửa kèm 2 vách bên chưa có công thức ô thoáng.');
      const bv = (p.B - p.B1) / 2 - can(s, 'noi_khung');
      const r = KIEU.cua_di_quay(Object.assign({}, p, { B: p.B1, rieng: '' }), s);
      r.thanh.push(['noi_khung', 'dung', p.H, 2], ['khung_ben', 'ngang', bv, 4], ['khung_ben', 'dung', p.H, 4], ['nep', 'ngang', bv - can(s, 'ben_nep_ngang'), 4], ['nep', 'dung', p.H - can(s, 'ben_nep_dung'), 4]);
      r.kinh.push([bv - can(s, 'ben_kinh'), p.H - s.ben_kinh, 2, 'fix']);
      return r;
    }
    const n = p.n, hc = p.hc;
    const deu = (p.B - 2 * s.s_khung - s.khe * (n - 1)) / n;
    // 4 cánh lệch: B1 = bề rộng 2 cánh giữa, đo tim khe – tim khe
    const ngoai = (p.B - p.B1 - 2 * s.s_khung - s.khe) / 2, giua = (p.B1 - 2 * s.khe) / 2;
    const ds = p.rieng === 'lech' ? [[ngoai, 2], [giua, 2]] : [[deu, n]]; // [rộng cánh, số cánh]
    const cd = p.H1 ? p.H1 - s.nua_do - hc : p.H - s.s_khung - hc;
    const canh = p.mo_trong ? 'canh_trong' : 'canh_ngoai';
    const t = [['khung', 'ngang', p.B, 1, 'tren'], ['khung', 'dung', p.H, 2]];
    const k = [];
    ds.forEach(([cn, sl]) => t.push([canh, 'ngang', cn, 2 * sl]));
    t.push([canh, 'dung', cd, 2 * n]);
    ds.forEach(([cn, sl]) => {
      if (!p.cao_do) {
        t.push(['nep', 'ngang', cn - s.nep_ngang, 2 * sl], ['nep', 'dung', cd - s.nep_dung, 2 * sl]);
        k.push([cn - s.kinh_canh, cd - s.kinh_canh, sl, 'canh']);
        return;
      }
      // đố ngang trong cánh, tim đố cao cao_do tính từ chân cánh: 2 lòng kính, mỗi lòng trừ cạnh cánh và nửa đố
      const lc = can(s, 'long_canh'), nd = can(s, 'nua_do_canh');
      t.push(['do_canh', 'ngang', cn - 2 * lc, sl, 'giua'], ['nep', 'ngang', cn - s.nep_ngang, 4 * sl]);
      [cd - p.cao_do - nd - lc, p.cao_do - nd - lc].forEach((l) => {
        t.push(['nep', 'dung', l - (s.nep_dung - 2 * lc), 2 * sl]);
        k.push([cn - s.kinh_canh, l - (s.kinh_canh - 2 * lc), sl, 'canh']);
      });
    });
    ds.forEach(([cn, sl]) => t.push(['op_chan', 'ngang', cn - s.op_chan, sl]));
    if (n > 1) t.push(['do_dong', 'dung', cd - s.do_dong, n - 1, 'giua']);
    if (p.H1) oThoang(t, k, p, s);
    return { thanh: t, kinh: k };
  },
  cua_so_quay(p, s) {
    const t = [['khung', 'ngang', p.B, 2], ['khung', 'dung', p.H, 2]], k = [];
    // ô cánh: mỗi cạnh giáp khung trừ s_khung, giáp đố trừ nửa đố. do4 = [trái, phải, trên, dưới] giáp đố? · doi = 2 cánh đối đầu
    const oCanh = (w, c, do4, doi) => {
      const tru = (a, b) => (a ? can(s, 'nua_do') : s.s_khung) + (b ? can(s, 'nua_do') : s.s_khung);
      if (doi && (typeof s.khe !== 'number' || typeof s.do_dong !== 'number')) throw new Error('Hệ này chưa có công thức cửa sổ 2 cánh.');
      const n = doi ? 2 : 1, cn = (w - tru(do4[0], do4[1]) - (doi ? s.khe : 0)) / n, cd = c - tru(do4[2], do4[3]);
      t.push(['canh', 'ngang', cn, 2 * n], ['canh', 'dung', cd, 2 * n], ['nep', 'ngang', cn - s.nep_ngang, 2 * n], ['nep', 'dung', cd - s.nep_dung, 2 * n]);
      if (doi) t.push(['do_dong', 'dung', cd - s.do_dong, 1, 'giua']);
      k.push([cn - s.kinh_canh, cd - s.kinh_canh, n, 'canh']);
    };
    const oVach = (w, c, do4) => {
      const nd = can(s, 'nep_vach_do'), ndd = can(s, 'nep_vach_do_dung'), kd = can(s, 'kinh_vach_do');
      const nk = can(s, 'nep_vach_ngang') / 2, nkd = can(s, 'nep_vach_dung') - ndd, kk = can(s, 'kinh_vach_rong') / 2;
      const tru = (a, b, khung, giua) => (a ? giua : khung) + (b ? giua : khung);
      t.push(['nep_vach', 'ngang', w - tru(do4[0], do4[1], nk, nd), 2], ['nep_vach', 'dung', c - tru(do4[2], do4[3], nkd, ndd), 2]);
      k.push([w - tru(do4[0], do4[1], kk, kd), c - tru(do4[2], do4[3], kk, kd), 1, 'fix']);
    };
    if (p.rieng === 'vach_canh') { // cột cánh rộng B1 (bên trái) + cột vách, đố đứng chạy suốt chiều cao
      t.push(['do_khung', 'dung', p.H - can(s, 'do_khung'), 1, 'giua']);
      if (p.H1) t.push(['do_khung', 'ngang', p.B1 - s.do_khung / 2 - can(s, 'do_gap_do'), 1, 'giua']);
      oCanh(p.B1, p.H1 || p.H, [0, 1, p.H1 ? 1 : 0, 0], false);
      if (p.H1) oVach(p.B1, p.H - p.H1, [0, 1, 0, 1]);
      oVach(p.B - p.B1, p.H, [1, 0, 0, 0]);
      return { thanh: t, kinh: k };
    }
    let cot;
    if (p.rieng === 'canh_hai_ben') { if (2 * p.B1 >= p.B) throw new Error('Hai cánh bên rộng hơn cả bộ.'); cot = [[p.B1, 1], [p.B - 2 * p.B1, 0], [p.B1, 1]]; } // [rộng, số cánh (0 = ô cố định)]
    else if (['quay', 'hat'].indexOf(p.kieu) >= 0) cot = Array.from({ length: p.n }, () => [p.B / p.n, 1]);
    else if (p.kieu === 'quay2') cot = Array.from({ length: p.n / 2 }, () => [p.B / (p.n / 2), 2]);
    else throw new Error('Hệ cửa sổ này có công thức cho cánh mở quay và mở hất.');
    const cao = (p.H1 || p.H) - p.H2, tr = p.H1 ? 1 : 0, du = p.H2 ? 1 : 0;
    if (cot.length > 1) t.push(['do_khung', 'dung', cao - (tr ? can(s, 'do_gap_do') : can(s, 'do_khung') / 2) - (du ? can(s, 'do_gap_do') : s.do_khung / 2), cot.length - 1, 'giua']);
    cot.forEach((c, i) => { const d = [i > 0, i < cot.length - 1, tr, du]; if (c[1]) oCanh(c[0], cao, d, c[1] === 2); else oVach(c[0], cao, d); });
    if (tr) oThoang(t, k, p, s);
    if (du) oThoang(t, k, { B: p.B, H: p.H2, H1: 0, so_tren: 1 }, s); // ô cố định dưới: như ô trên, lật ngược
    return { thanh: t, kinh: k };
  },
  lua_55(p, s) {
    if (p.kieu !== 'lua' || p.n !== 2) throw new Error('Hệ lùa này có công thức cho 2 cánh.');
    if (p.H1) throw new Error('Hệ lùa này chưa có công thức ô trên.');
    const cn = (p.B - s.canh_ngang) / 2, cd = p.H - s.canh_dung;
    return {
      thanh: [['khung', 'ngang', p.B, 2], ['khung', 'dung', p.H, 2], ['canh', 'ngang', cn, 4], ['canh', 'dung', cd, 4], ['moc', 'dung', cd, 2, 'giua']],
      kinh: [[cn - s.kinh_rong, cd - s.kinh_cao, 2, 'canh']],
    };
  },
  lua_93(p, s) {
    const n = p.n, tru = s.canh_ngang && s.canh_ngang[n];
    if (p.kieu !== 'lua' || typeof tru !== 'number') throw new Error('Hệ lùa này có công thức cho ' + Object.keys(s.canh_ngang || {}).join(', ') + ' cánh.');
    if (!p.H1 && typeof s.canh_dung !== 'number') throw new Error('Hệ này chỉ có công thức khi có ô fix trên — nhập Ô trên cao.');
    if (p.so_tren > 1 && typeof s.do_fix !== 'number') throw new Error('Fix trên chia ' + p.so_tren + ' ô chưa có công thức — để 1 ô.');
    const W = p.B - s.khung_ngang;
    const cn = (W - tru) / n;
    const cd = p.H1 ? p.H1 - can(s, 'canh_dung_fix') : p.H - s.canh_dung;
    const t = [[p.H1 ? 'khung_tren_fix' : 'khung_tren', 'ngang', W, 1, 'tren'], ['khung_duoi', 'ngang', W, 1, 'duoi'], ['khung_dung', 'dung', p.H, 2],
      ['canh_tren', 'ngang', cn, n, 'tren'], ['canh_duoi', 'ngang', cn, n, 'duoi'], ['canh_dung', 'dung', cd, n === 4 ? 4 : 2], ['canh_moc', 'dung', cd, n === 4 ? 4 : 2 * (n - 1), 'giua']];
    if (n === 4) t.push(['doi_dau', 'dung', cd, 1, 'giua']);
    const k = [[cn - s.kinh_rong, cd - s.kinh_cao, n, 'canh']];
    if (p.H1) {
      const th = p.H - p.H1, T = Math.max(1, p.so_tren), sap = (W - can(s, 'sap_ngang') - (T - 1) * (s.do_fix || 0)) / T;
      t.push(['khung_vach', 'ngang', W, 1, 'giua'], ['op_vach', 'dung', th - can(s, 'op_vach'), 2], ['sap_vach', 'ngang', sap, 2 * T], ['sap_vach', 'dung', th - s.op_vach, 2 * T]);
      if (T > 1) t.push(['do_fix', 'dung', th - s.op_vach, T - 1, 'giua']);
      k.push([sap - (can(s, 'kinh_vach_rong') - s.sap_ngang), th - can(s, 'kinh_vach_cao'), T, 'fix']);
    }
    return { thanh: t, kinh: k };
  },
  xep_truot(p, s) {
    const n = p.n, tru = s.canh_ngang && s.canh_ngang[n];
    if (p.kieu !== 'xep' || typeof tru !== 'number') throw new Error('Hệ xếp trượt này có công thức cho ' + Object.keys(s.canh_ngang || {}).join(', ') + ' cánh.');
    if (p.H1) throw new Error('Hệ xếp trượt này chưa có công thức ô trên.');
    const cn = (p.B - tru) / n, cd = p.H - s.canh_dung - p.hc;
    return {
      thanh: [['ray_tren', 'ngang', p.B, 1, 'tren'], ['ray_duoi', 'ngang', p.B - s.ray_duoi, 1, 'duoi'], ['khung_dung', 'dung', p.H - s.khung_dung, 2], ['canh', 'ngang', cn, 2 * n], ['canh', 'dung', cd, 2 * n],
        ['nep', 'ngang', cn - s.nep_ngang, 2 * n], ['nep', 'dung', cd - s.nep_dung, 2 * n], ['che_khoa', 'dung', cd, 2, 'giua'], ['che_mua', 'ngang', p.B, 1, 'tren']],
      kinh: [[cn - s.kinh, cd - s.kinh, n, 'canh']],
    };
  },
  canh_tu(p, s) { // cánh tủ: 3 cạnh trơn + 1 cạnh tay nắm, không có khung
    if (p.H1) throw new Error('Cánh tủ không có ô trên.');
    const n = p.n, cn = p.B / n - s.ho, cd = p.H - s.ho;
    return { thanh: [['tron', 'ngang', cn, 2 * n], ['tron', 'dung', cd, n], ['tay_nam', 'dung', cd, n]], kinh: [[cn - s.kinh, cd - s.kinh, n, 'canh']] };
  },
  vach(p, s) {
    if (p.kieu !== 'fix') throw new Error('Hệ vách chỉ vẽ ô cố định.');
    const hang = p.H1 ? [{ cao: p.H - p.H1, cot: Math.max(1, p.so_tren) }, { cao: p.H1, cot: p.n }] : [{ cao: p.H, cot: p.n }];
    const thong = (L, i, sl) => L - (i === 0 ? s.s_khung : s.nua_do) - (i === sl - 1 ? s.s_khung : s.nua_do);
    const t = [['khung', 'ngang', p.B, 2], ['khung', 'dung', p.H, 2]];
    const k = [];
    if (hang.length > 1) t.push(['do', 'ngang', p.B - 2 * s.s_khung, hang.length - 1, 'giua']);
    hang.forEach((h, j) => {
      if (h.cot > 1) t.push(['do', 'dung', hang.length === 1 ? p.H - 2 * s.s_khung : thong(h.cao, j, hang.length), h.cot - 1, 'giua']);
      for (let i = 0; i < h.cot; i++) {
        const w = thong(p.B / h.cot, i, h.cot), c = thong(h.cao, j, hang.length);
        t.push(['nep', 'ngang', w - s.nep_ngang, 2], ['nep', 'dung', c - s.nep_dung, 2]);
        k.push([w - s.kinh, c - s.kinh, 1, 'fix']);
      }
    });
    return { thanh: t, kinh: k };
  },
};

/** Hệ kiểu cong_thuc: bảng công thức của mẫu (tự đổi giữa mẫu thường và mẫu đuôi T theo có ô trên hay không) */
const tenCt = (ma, co_tren) => String(ma || '').replace(/T$/, '') + (co_tren ? 'T' : '');
function theoCongThuc(he, ma, p) {
  const c = (he.ct || {})[tenCt(ma, p.H1 > 0)];
  if (!c) throw new Error(p.H1 ? 'Hệ ' + he.ten + ' chưa có công thức ô trên cho mẫu này — để trống Ô trên cao.' : 'Hệ ' + he.ten + ' chỉ có công thức khi có ô trên — nhập Ô trên cao.');
  if (p.mo_trong) throw new Error('Hệ ' + he.ten + ' mới có công thức mở ra ngoài.');
  const T = p.H1 ? p.H - p.H1 : 0, tt = (f) => f[0] * p.B + f[1] * p.H + f[2] * T + f[3];
  return {
    thanh: c.nhom.map((x) => { const ngang = x[4][0] !== 0; return ['', ngang ? 'ngang' : 'dung', tt(x[4]), x[3], /upTrack/i.test(x[1]) ? 'tren' : x[1] === 'downTrack' ? 'duoi' : '', Object.assign({ ma: x[0], ten: x[0], goc: String(x[2]).replace('/', '-'), loai: x[1] }, (he.ma || {})[x[0]])]; }),
    kinh: c.kinh.map((x) => [tt(x[2]), tt(x[3]), x[1], x[0]]), pk: c.pk || [],
  };
}

/** Độ dày kính (mm) từ tên người dùng gõ; 0 = không ghi. "5-9-5" cộng các lớp; nhiều số thì ưu tiên số có mm / ly */
function dayKinh(ten) {
  const t = String(ten || '').toLowerCase().replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\s*(?:mm|a)(?=\s*[-+x×])/g, '$1'), so = '\\d+(?:\\.\\d+)?';
  const lop = t.match(new RegExp(so + '(?:\\s*[-+x×]\\s*' + so + '){2,}'));
  if (lop) return lam(lop[0].match(/\d+(?:\.\d+)?/g).reduce((a, x) => a + Number(x), 0));
  const mm = t.match(/\d+(?:\.\d+)?(?=\s*(?:mm|ly|li)(?![a-z]))/g) || t.match(/\d+(?:\.\d+)?/g) || [];
  return mm.map(Number).filter((x) => x >= 3 && x <= 60).reduce((a, x) => Math.max(a, x), 0);
}
/** Chọn nẹp theo độ dày kính: thay(mã) → [mã, tên, kg/m] hoặc null; gọi hết rồi loi_nhan() ra câu báo. Kính dán 8.38, 10.38 tính như 8, 10 */
function chonNep(he, ten_kinh) {
  const day = dayKinh(ten_kinh), hop = /h[oộ]p|low\s*-?\s*e/i.test(String(ten_kinh || '').normalize('NFC')), doi = {}, thieu = {};
  return {
    thay: (ma) => {
      const b = (he.nep_day || {})[ma]; if (!day || !b) return null;
      const d = b.filter((x) => Math.floor(day) <= x[0])[0];
      if (!d) { thieu[ma] = 1; return null; }
      if (d[1] === ma) return null;
      doi[ma] = d[1]; return d;
    },
    loi_nhan: () => {
      const mm = 'ính dày ' + String(day).replace('.', ',') + ' mm', a = Object.keys(doi), t = Object.keys(thieu);
      if (hop && !day) return ['Kính hộp chưa ghi độ dày (VD 5-9-5): đang tính nẹp kính đơn.'];
      if (!he.nep_day) return day >= 11 ? ['Hệ này chưa có bảng nẹp cho k' + mm + ': kiểm nẹp, gioăng trước khi cắt.'] : [];
      return (a.length ? ['K' + mm + ': đã đổi nẹp ' + a.map((x) => x + ' → ' + doi[x]).join(', ') + '.'] : []).concat(t.length ? ['K' + mm + ': hệ này không có nẹp vừa thay cho ' + t.join(', ') + ' — chưa cắt nẹp.'] : []);
    },
  };
}

/** Số cánh / số ô theo kiểu mở của ô chính */
function soCanh(c) {
  if (c.kieu === 'quay') return 1;
  if (c.kieu === 'quay2') return 2 * (c.so || 1);
  if (c.kieu === 'quay4') return 4 * (c.so || 1);
  if (c.kieu === 'lua') return c.canh || 2;
  if (c.kieu === 'xep') return (c.xep_trai || 0) + (c.xep_phai || 0);
  return c.so || 1;
}

/** Mẫu chỉ có ở trang Vẽ (WindoorCraft không dùng). b1 + nhan_b1: ô nhập thêm. cay(v): cách chia ô để vẽ hình */
const la = (kieu, huong) => (huong ? { kieu: kieu, huong: huong } : { kieu: kieu });
const haiBen = (giua) => (v) => ({ chia: 'dung', phan: [{ kt: (v.rong - v.b1) / 2, n: la('fix') }, { kt: v.b1, n: giua }, { kt: 0, n: la('fix') }] });
const MAU_RIENG = [
  { ma: 'D1QV', ten: 'Cửa đi 1 cánh + 2 vách bên', nhom: 'cua_di', rong: 2000, cao: 2200, rieng: 'vach_ben', b1: 900, nhan_b1: 'Rộng phần cửa (mm)', khong_tren: true, cau_hinh: { chinh: { kieu: 'quay', so: 1, huong: 'trai' } }, cay: haiBen(la('quay', 'trai')) },
  { ma: 'D2QV', ten: 'Cửa đi 2 cánh + 2 vách bên', nhom: 'cua_di', rong: 3000, cao: 2200, rieng: 'vach_ben', b1: 1400, nhan_b1: 'Rộng phần cửa (mm)', khong_tren: true, cau_hinh: { chinh: { kieu: 'quay2', so: 1 } }, cay: haiBen(la('quay2')) },
  { ma: 'D4QL', ten: 'Cửa đi 4 cánh lệch (2 cánh giữa lớn)', nhom: 'cua_di', rong: 2800, cao: 2400, rieng: 'lech', b1: 2000, nhan_b1: 'Rộng 2 cánh giữa (mm)', cau_hinh: { chinh: { kieu: 'quay4', so: 1 } },
    cay: (v) => bonCanh(v, [(v.rong - v.b1) / 2, v.b1 / 2, v.b1 / 2, 0]) },
  { ma: 'S1QV', ten: 'Cửa sổ 1 cánh + vách (cột bên, ô trên cánh)', nhom: 'cua_so', rong: 2000, cao: 2400, rieng: 'vach_canh', b1: 900, nhan_b1: 'Rộng cột cánh (mm)', cau_hinh: { chinh: { kieu: 'quay', so: 1, huong: 'trai' }, tren: { cao: 1200, kieu: 'fix', so: 1 } },
    cay: (v) => ({ chia: 'dung', phan: [{ kt: v.b1, n: tren(v, la('quay', 'trai')) }, { kt: 0, n: la('fix') }] }) },
  { ma: 'TU1', ten: 'Cánh tủ kính 1 cánh', nhom: 'tu', rong: 450, cao: 700, khong_tren: true, cau_hinh: { chinh: { kieu: 'quay', so: 1, huong: 'trai' } } },
  { ma: 'TU2', ten: 'Cánh tủ kính 2 cánh', nhom: 'tu', rong: 900, cao: 700, khong_tren: true, cau_hinh: { chinh: { kieu: 'quay2', so: 1 } } },
];
function tren(v, duoi) {
  if (!(v.tren && v.tren.cao > 0)) return duoi;
  const so_t = Math.max(1, v.tren.so || 1), o = so_t > 1 ? { chia: 'dung', phan: Array.from({ length: so_t }, () => ({ kt: 0, n: la('fix') })) } : la('fix');
  return { chia: 'ngang', phan: [{ kt: v.tren.cao, n: o }, { kt: 0, n: duoi }] };
}
function bonCanh(v, rong) { return tren(v, { chia: 'dung', phan: ['trai', 'trai', 'phai', 'phai'].map((h, i) => ({ kt: rong[i], n: la('quay', h) })) }); }
/** Mẫu có sẵn của tiện ích nhưng cần thêm một kích thước nhập tay; dat(v) đặt số đó vào hình */
const THEM_MAU = {
  SQFQ: { rieng: 'canh_hai_ben', b1: 600, nhan_b1: 'Rộng mỗi cánh bên (mm)', dat: (v) => { v.trai.rong = v.b1; v.phai.rong = v.b1; } },
  S1HD: { rieng: 'o_duoi', b1: 600, nhan_b1: 'Cao ô dưới (mm)', b1_doc: true, dat: (v) => { v.duoi.cao = v.b1; } },
};
const dayDu = (m) => (m && THEM_MAU[m.ma] ? Object.assign({}, m, THEM_MAU[m.ma]) : m);
const timMau = (M, ma) => dayDu(M.timMau(ma)) || MAU_RIENG.filter((m) => m.ma === ma)[0] || null;

/** Mô hình cửa (cùng dạng tiện ích) từ một dòng vẽ: mẫu + kích thước + ô trên */
function moHinh(M, bo, he) {
  const mau = timMau(M, bo.ma_mau);
  if (!mau) return null;
  const v = JSON.parse(JSON.stringify(mau.cau_hinh || {}));
  Object.assign(v, { ma_mau: mau.ma, ten: mau.ten, loai: mau.nhom, rong: Number(bo.rong) || 0, cao: Number(bo.cao) || 0, ky_hieu: bo.ky_hieu || '', so_luong: bo.so_luong || 1 });
  if (bo.mo) v.mo = bo.mo;
  if (bo.mau_nhom) v.mau_nhom = bo.mau_nhom;
  if (bo.cao_tren !== undefined && bo.cao_tren !== '' && bo.cao_tren !== null) {
    const ct = Number(bo.cao_tren) || 0;
    if (ct > 0) v.tren = Object.assign({ kieu: 'fix', so: 1 }, v.tren || {}, { cao: ct });
    else delete v.tren;
  }
  if (bo.so_tren && v.tren) v.tren.so = Math.max(1, Math.min(12, Math.round(Number(bo.so_tren)) || 1)); // chặn trước khi dựng cây: số người dùng gõ không được quyết định cỡ mảng
  if (bo.so_o && v.chinh && v.chinh.kieu === 'fix') v.chinh.so = Math.max(1, Math.min(12, Math.round(Number(bo.so_o)) || 1)); // vách: số ô ngang
  if (mau.rieng) { v.b1 = Number(bo.b1) || 0; if (v.b1 > 0 && v.b1 < (mau.b1_doc ? v.cao : v.rong)) { if (mau.cay) v.tu_do = mau.cay(v); else mau.dat(v); } }
  else if (v.chinh && v.chinh.kieu === 'quay4' && !(he && he.kieu === 'cong_thuc')) v.tu_do = bonCanh(v, [0, 0, 0, 0]); // 4 cánh đều: vẽ đúng 4 cánh bằng nhau như công thức cắt
  return M.chuanHoa(v);
}
/** Tỉ lệ của hình M.veSvg có ghi kích thước (lề 30 / 26 / 30 / 28), để vẽ thêm đúng chỗ: điểm ảnh = ox + mm × s */
function tyLe(kh, rong, cao_max) { const s = Math.min((rong - 60) / kh.rong, (cao_max - 54) / kh.cao); return { s: s, ox: 30 + (rong - 60 - kh.rong * s) / 2, oy: 26 }; }
/** Đố ngang trong cánh: vẽ thêm lên hình */
function veDoCanh(svg, kh, o, n, cao_do, rong, cao_max) {
  const t = tyLe(kh, rong, cao_max), s = t.s, ox = t.ox, y = t.oy + (kh.cao - cao_do - 10) * s;
  let x = '';
  for (let i = 0; i < n; i++) { const r = (o.lx1 - o.lx0) / n, le = Math.min(60, r * 0.2); x += '<rect x="' + lam(ox + (o.lx0 + i * r + le) * s) + '" y="' + lam(y) + '" width="' + lam((r - 2 * le) * s) + '" height="' + lam(Math.max(3, 40 * s)) + '" fill="#647d98" stroke="#162230" stroke-width="0.6"/>'; }
  return svg.replace(/<\/svg>\s*$/, () => x + '</svg>');
}

/**
 * Bóc tách + hình vẽ cho 1 dòng.  bo = {ma_mau, he, rong, cao, cao_tren?, so_tren?, so_o? (vách), b1? (mẫu riêng), cao_do? (đố ngang trong cánh), mo?, hc?, so_luong?, kinh?, mau_nhom?, ky_hieu?}
 * → {loi:[], luu_y:[], svg, mo_ta, bang:{thanh:[{ma,ten,goc,dai,sl,vi_tri}], kinh:[{rong,cao,sl,loai}]}, boc_tach (dạng phần sản xuất dùng)}
 */
function tinhBo(M, ds_he, bo) {
  bo = bo || {};
  const kq = { loi: [], luu_y: [], svg: '', mo_ta: '', bang: { thanh: [], kinh: [] }, boc_tach: { nhom: [], kinh: [], pk: [] } };
  const he = (ds_he || []).filter((h) => h.id === bo.he)[0], theo_ct = !!he && he.kieu === 'cong_thuc';
  if (theo_ct && Number(bo.cao_tren) > 0) bo = Object.assign({}, bo, { so_tren: ((he.ct || {})[tenCt(bo.ma_mau, true)] || {}).so_tren || 1 }); // số ô trên theo đúng mẫu đã học
  const m = moHinh(M, bo, he);
  if (!m) { kq.loi.push('Chưa chọn mẫu cửa.'); return kq; }
  const mau_cua = timMau(M, bo.ma_mau);
  kq.mo_ta = mau_cua.ten || '';
  const B1 = Number(bo.b1) || 0, cao_do = Number(bo.cao_do) > 0 ? Number(bo.cao_do) : 0;
  const kh = M.tinh(m, { khung: mau_cua.nhom === 'tu' ? 4 : (he && he.ve_khung) || 55, do: m.chinh.kieu === 'quay4' && m.tu_do ? 12 : (he && he.ve_do) || 60 });
  if (M.veSvg) { kq.svg = M.veSvg(kh, { rong: 360, cao_max: 320 }); kq.ty_le = tyLe(kh, 360, 320); }
  if (kh.loi && kh.loi.length) { kq.loi = kq.loi.concat(kh.loi); return kq; }
  // các ô mở được, để chọn phụ kiện; 4 cánh vẽ thành 4 ô riêng thì gộp lại thành 1 bộ 4 cánh
  kq.nhom = mau_cua.nhom;
  kq.o_mo = (kh.o || []).filter((o) => o.kieu !== 'fix').map((o) => ({ kieu: String(o.kieu).replace(/\d$/, ''), canh: o.kieu === 'lua' ? o.canh || 2 : o.kieu === 'xep' ? soCanh(m.chinh) : Number((String(o.kieu).match(/\d$/) || [1])[0]), rong: o.lx1 - o.lx0, cao: o.ly1 - o.ly0, x: o.lx0, y: o.ly0, huong: o.huong, trai: o.xep_trai }));
  if (m.chinh.kieu === 'quay4' && kq.o_mo.length === 4) kq.o_mo = [{ kieu: 'quay', canh: 4, rong: kq.o_mo.reduce((a, o) => a + o.rong, 0), cao: kq.o_mo[0].cao, x: kq.o_mo[0].x, y: kq.o_mo[0].y }];
  if (mau_cua.rieng && !(B1 > 0 && B1 < (mau_cua.b1_doc ? m.cao : m.rong))) { kq.loi.push(mau_cua.nhan_b1.replace(' (mm)', '') + ' phải lớn hơn 0 và nhỏ hơn ' + (mau_cua.b1_doc ? 'chiều cao' : 'bề rộng') + ' cả bộ.'); return kq; }
  if (!he) { kq.loi.push('Chưa chọn hệ nhôm.'); return kq; }
  if ((he.mau || []).indexOf(m.ma_mau) < 0) { kq.loi.push('Hệ ' + he.ten + ' chưa có công thức cho mẫu ' + m.ma_mau + '.'); return kq; }
  const loi_he = kiemHe(he);
  if (loi_he.length) { kq.loi.push('Hệ ' + he.ten + ': ' + loi_he[0]); return kq; }
  const s = he.so || {};
  const p = {
    kieu: m.chinh.kieu, n: soCanh(m.chinh), B: m.rong, H: m.cao, rieng: mau_cua.rieng || '', B1: B1, cao_do: cao_do,
    H1: m.tren && m.tren.cao > 0 ? m.cao - m.tren.cao : 0, so_tren: m.tren && m.tren.cao > 0 ? Math.max(1, m.tren.so || 1) : 0,
    mo_trong: m.mo === 'trong', hc: bo.hc !== undefined && bo.hc !== '' && isFinite(Number(bo.hc)) ? Number(bo.hc) : (typeof s.k === 'number' ? s.k : 7),
  };
  p.H2 = m.duoi && m.duoi.cao > 0 ? m.duoi.cao : 0;
  if (!mau_cua.dat && ((m.trai && m.trai.rong > 0) || (m.phai && m.phai.rong > 0) || p.H2)) { kq.loi.push('Mẫu có ô bên / ô dưới — chưa có công thức.'); return kq; }
  if (cao_do && !kha(he).do_canh) { kq.loi.push('Hệ ' + he.ten + ' chưa có công thức đố ngang trong cánh.'); return kq; }
  if (p.H1 && Array.isArray(he.tren_so) && he.tren_so.indexOf(p.so_tren) < 0) { kq.loi.push('Hệ ' + he.ten + ' mới có công thức ô trên chia ' + he.tren_so.join(' hoặc ') + ' ô.'); return kq; }
  let r;
  try { r = theo_ct ? theoCongThuc(he, m.ma_mau, p) : KIEU[he.kieu](p, s); } catch (e) { kq.loi.push(e.message); return kq; }
  if (he.nhac) kq.luu_y.push(String(he.nhac).slice(0, 200));
  const it = he.it_mau || [];
  if ((he.suy_ra || []).indexOf(m.ma_mau) >= 0) kq.luu_y.push('Kiểu này suy từ quy tắc chung, chưa có cửa mẫu nào để so: cắt thử 1 bộ trước khi làm cả loạt.');
  if (it.indexOf(m.ma_mau) >= 0 || cao_do && it.indexOf('cao_do') >= 0 || p.so_tren > 1 && it.indexOf('so_tren') >= 0) kq.luu_y.push('Kiểu này mới có công thức từ 1 cửa mẫu: cắt thử 1 bộ trước khi làm cả loạt.');
  const sb = Math.max(1, Math.round(Number(bo.so_luong) || 1));
  const am = r.thanh.filter((x) => !(x[2] > 0)).concat(r.kinh.filter((x) => !(x[0] > 0 && x[1] > 0)));
  if (am.length) { kq.loi.push('Kích thước quá nhỏ cho hệ này (có thanh / kính dài ≤ 0).'); return kq; }
  if (cao_do && kq.svg) { const o = kh.o.filter((x) => /^quay/.test(x.kieu)); o.forEach((x) => { kq.svg = veDoCanh(kq.svg, kh, x, o.length > 1 ? 1 : p.n, cao_do, 360, 320); }); kq.mo_ta += ' · đố cánh cao ' + String(cao_do).replace('.', ','); }
  if (mau_cua.rieng) kq.mo_ta += ' · ' + mau_cua.nhan_b1.replace(' (mm)', '').toLowerCase() + ' ' + String(B1).replace('.', ',');
  const mau = (M.BANG_MAU_NHOM || []).filter((x) => x.ma === m.mau_nhom)[0];
  const ten_mau = mau ? mau.ten : '';
  const nep = chonNep(he, bo.kinh);
  r.thanh.forEach((x) => {
    let t = x[5] || he.ma[x[0]];
    if (!t) { kq.loi.push('Hệ thiếu mã thanh "' + x[0] + '".'); return; }
    const n = nep.thay(t.ma);
    if (n) t = Object.assign({}, t, { ma: n[1], ten: n[2] || t.ten, kg_m: n[3] || 0 });
    const goc_s = (x[1] === 'dung' && t.goc_dung) || t.goc || '90-90'; // khung cửa đi: đứng cắt 45 đầu trên, vuông chân
    const goc = String(goc_s).split('-');
    const dai = lam(x[2]), sl = x[3] * sb;
    kq.bang.thanh.push({ ma: t.ma, ten: t.ten || x[0], goc: goc_s, dai: dai, sl: sl, huong: x[1] });
    kq.boc_tach.nhom.push({ ma: t.ma, ten: t.ten || x[0], mau: ten_mau, dai: dai, sl: sl, goc1: goc[0] || '90', goc2: goc[goc.length - 1] || '90',
      loai: t.loai || LOAI[x[0]] || '', vi_tri: VI_TRI[x[4] || x[1]] || '', kg_m: Number(t.kg_m) || 0, toi_uu: 1 });
  });
  kq.luu_y = kq.luu_y.concat(nep.loi_nhan());
  kq.bang.pk = (r.pk || []).map((x) => ({ ma: x[0], ten: x[1], sl: x[2] * sb }));
  kq.boc_tach.pk = kq.bang.pk.map((x) => Object.assign({ dai: '' }, x));
  const ten_kinh = String(bo.kinh || '').slice(0, 80);
  r.kinh.forEach((x) => {
    const w = tron(x[0]), c = tron(x[1]), sl = x[2] * sb;
    kq.bang.kinh.push({ rong: w, cao: c, sl: sl, loai: x[3] });
    kq.boc_tach.kinh.push({ ten: ten_kinh || 'Kính', loai: ten_kinh, rong: w, cao: c, sl: sl, ky: '', kieu: x[3] === 'canh' ? 'sashGlass' : 'fixedGlass' });
  });
  return kq;
}

/** Hệ làm được thêm gì, để trang Vẽ chỉ hiện ô nhập có công thức: chia_tren = ô trên chia nhiều ô, tren_so = chỉ đúng số ô này, do_canh = đố ngang trong cánh */
function kha(he) {
  if (he.kieu === 'cong_thuc') return { co_tren: false, tren_mau: (he.mau || []).filter((m) => (he.ct || {})[tenCt(m, true)]), can_tren: false, chia_tren: false, tren_so: [], do_canh: false };
  const s = he.so || {}, so = (k) => typeof s[k] === 'number';
  const chia = he.kieu === 'lua_93' ? so('do_fix') : ['cua_di_quay', 'cua_so_quay'].indexOf(he.kieu) >= 0 && so('nep_vach_do') && so('kinh_vach_do') && so('do_gap_do');
  const tren = { lua_93: so('canh_dung_fix'), cua_di_quay: true, cua_so_quay: so('nua_do') && so('do_khung'), vach: true }[he.kieu] || false;
  return { co_tren: tren, can_tren: !!he.chi_co_fix, chia_tren: chia, tren_so: Array.isArray(he.tren_so) ? he.tren_so : [], do_canh: he.kieu === 'cua_di_quay' && !!(he.ma || {}).do_canh && so('long_canh') && so('nua_do_canh') };
}

/** Mẫu vẽ được (có ít nhất 1 hệ ghi mẫu đó) → [{ma, ten, nhom, rong, cao, co_tren, cao_tren, b1, he:[id]}] */
function dsMau(M, ds_he) {
  return M.MAU.map(dayDu).concat(MAU_RIENG).map((m) => {
    const he = (ds_he || []).filter((h) => (h.mau || []).indexOf(m.ma) >= 0).map((h) => h.id);
    const t = (m.cau_hinh || {}).tren, c = (m.cau_hinh || {}).chinh || {};
    return { ma: m.ma, ten: m.ten, nhom: m.nhom, kieu: c.kieu, so_o: c.kieu === 'fix' ? c.so || 1 : 0, rong: m.rong, cao: m.cao, co_tren: !!(t && t.cao > 0), cao_tren: t && t.cao > 0 ? t.cao : 0, so_tren: t && t.cao > 0 && c.kieu !== 'fix' ? t.so || 1 : 0, khong_tren: !!m.khong_tren || c.kieu === 'xep',
      b1: m.b1 || 0, nhan_b1: m.nhan_b1 || '', he: he };
  }).filter((m) => m.he.length);
}

module.exports = { tinhBo, dsMau, kiemHe, kha, KIEU: Object.keys(KIEU).concat('cong_thuc'), CAN };
