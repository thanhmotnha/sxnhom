/* Phụ kiện theo hãng: kiểu cửa → bộ phụ kiện (mã, số lượng, đơn giá).
 * Bảng giá riêng của xưởng nằm ở DU_LIEU/phu-kien.json, KHÔNG để trong mã nguồn (kho mã công khai):
 *   gia: { mã: [tên, đvt, đơn giá] }
 *   bo:  [{ id, ten, dong, nhom: 'cua_so'|'cua_di', kieu: 'hat'|'quay'|'lua'|'xep', canh (0 = bao nhiêu cánh cũng được), ds: [[mã, số lượng cho 1 ô mở]], thieu? }]
 *        cùng dòng + kiểu có nhiều bộ: bộ đứng trước là mặc định
 *   thay: [mã chung có sẵn trong mẫu đã học, được bộ của hãng thay thế]
 *   anh, tay, kem, bo[].dat: hình tay nắm, xem tay-nam.js
 *   co:  { mã: { theo: 'cao'|'kg', nac: [[tới bao nhiêu, mã thay]] } }  — bản lề theo chiều cao cánh, bánh xe theo cân nặng cánh */
'use strict';
const NHOM_CANH = 1.8, HUT_KINH = 0.1; // ước cân nặng cánh: kg nhôm mỗi mét chu vi (cánh + nẹp + ốp); kính nhỏ hơn ô cánh 0,1 m mỗi chiều. Đã so với bảng cắt thật: lệch dưới 3 kg

function kiem(b) {
  if (!b || typeof b !== 'object' || !b.gia || !Array.isArray(b.bo)) return ['Bảng phụ kiện thiếu phần giá hoặc phần bộ.'];
  const loi = [], co = (m, o) => { const g = b.gia[m]; if (!(Array.isArray(g) && g[0] && g[2] > 0)) loi.push(o + ': mã ' + m + ' không có giá.'); };
  b.bo.forEach((x) => { if (!x.id || !Array.isArray(x.ds) || !x.ds.length) loi.push('Bộ ' + (x.id || '?') + ' trống.'); else x.ds.forEach((d) => { co(d[0], 'Bộ ' + x.id); if (!(d[1] > 0)) loi.push('Bộ ' + x.id + ': số lượng ' + d[0] + ' sai.'); }); });
  Object.keys(b.co || {}).forEach((m) => ((b.co[m] || {}).nac || []).forEach((n) => co(n[1], 'Cỡ của ' + m)));
  return loi;
}
/** Tổng bề dày phần kính (mm) để tính cân nặng: "5-9-5" → 10, "8mm" → 8; không ghi → 8 */
function mmKinh(chu) {
  const s = String(chu || '').replace(/,/g, '.'), so = '(\\d+(?:\\.\\d+)?)', h = s.match(new RegExp(so + '\\s*[-+]\\s*' + so + '\\s*[-+]\\s*' + so));
  if (h) return Number(h[1]) + Number(h[3]);
  const m = s.match(new RegExp(so + '\\s*(?:mm|ly|li)', 'i'));
  return !m ? 8 : /hộp/i.test(s) ? 10 : Number(m[1]);
}
/** v = { dong, nhom, o: [{kieu, canh, rong, cao}] các ô mở, kinh, so_luong, id? (bộ muốn lấy) } → { pk: [{ma, ten, dvt, sl, gia}], tong, luu_y, chon: [{id, ten}], id, kg_canh, bo_o: [mã bộ của từng ô mở] } */
function tinh(b, v) {
  const kq = { hang: b.hang || '', ngay: b.ngay || '', pk: [], tong: 0, luu_y: [], chon: [], id: '', kg_canh: 0, bo_o: [] }, gom = new Map(), nhac = (x) => { if (kq.luu_y.indexOf(x) < 0) kq.luu_y.push(x); };
  const sb = Math.max(1, Math.round(Number(v.so_luong) || 1));
  (v.o || []).forEach((o) => {
    const hop = b.bo.filter((x) => x.dong === v.dong && x.nhom === v.nhom && x.kieu === o.kieu && (!x.canh || x.canh === o.canh));
    if (!hop.length) { kq.bo_o.push(''); nhac('Bảng giá ' + kq.hang + ' chưa có bộ phụ kiện cho kiểu cửa này.'); return; }
    hop.forEach((x) => { if (!kq.chon.some((y) => y.id === x.id)) kq.chon.push({ id: x.id, ten: x.ten }); });
    const bo = hop.filter((x) => x.id === v.id)[0] || hop[0];
    kq.bo_o.push(bo.id);
    if (!kq.id) kq.id = bo.id;
    if (bo.thieu) nhac(bo.thieu);
    const w = o.rong / (o.canh || 1) / 1000, c = o.cao / 1000, kg = Math.max(0, w - HUT_KINH) * Math.max(0, c - HUT_KINH) * mmKinh(v.kinh) * 2.5 + 2 * (w + c) * NHOM_CANH;
    kq.kg_canh = Math.max(kq.kg_canh, Math.round(kg));
    bo.ds.forEach((d) => {
      let ma = d[0];
      const co = (b.co || {})[ma];
      if (co) {
        const so = co.theo === 'kg' ? kg : o.cao_canh || o.cao, n = co.nac.filter((x) => so <= x[0])[0];
        ma = (n || co.nac[co.nac.length - 1])[1];
        if (!n) nhac('Cánh ' + (co.theo === 'kg' ? 'nặng ' + Math.round(kg) + ' kg' : 'cao ' + Math.round(o.cao_canh || o.cao) + ' mm') + ' vượt cỡ lớn nhất của ' + b.gia[ma][0] + ': hỏi lại hãng.');
      }
      gom.set(ma, (gom.get(ma) || 0) + d[1] * sb);
    });
  });
  gom.forEach((sl, ma) => { const g = b.gia[ma]; kq.pk.push({ ma: ma, ten: g[0], dvt: g[1], sl: sl, gia: g[2] }); kq.tong += sl * g[2]; });
  return kq;
}
/** Ghi chiều cao cánh cắt thật vào từng ô mở: thanh cánh đứng gần chiều cao ô nhất (cánh phủ lên khung nên cao hơn ô trên hình vài chục mm) */
function doCanh(o_mo, thanh) {
  const dung = (thanh || []).filter((t) => t.loai === 'sash' && t.huong === 'dung').map((t) => t.dai);
  return o_mo.map((o) => { const gan = dung.filter((d) => Math.abs(d - o.cao) <= 100).sort((a, b) => Math.abs(a - o.cao) - Math.abs(b - o.cao))[0]; return gan ? Object.assign({}, o, { cao_canh: gan }) : o; });
}
/** Ghép bộ của hãng với danh sách có sẵn của mẫu: bộ của hãng trước, rồi phần còn lại (ke, ốp…) trừ các mã chung đã được thay */
function ghep(b, cu, x) { return x.pk.length ? x.pk.concat(cu.filter((p) => (b.thay || []).indexOf(p.ma) < 0)) : cu; }
module.exports = { kiem, tinh, mmKinh, doCanh, ghep };
