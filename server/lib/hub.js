/* Nối với hub công ty: hub gửi sang danh sách cửa của một công trình, người vẽ làm trên trang Vẽ, hub tự lấy bản đã gửi về.
 * Mỗi bản vẽ một file DU_LIEU/hub/<mã>.json. Chỉ trả cho hub hình, mô tả, kích thước: không bảng cắt, không mã thanh, không giá. */
'use strict';
const MA = /^[a-z0-9]{10,40}$/, TOI_DA = 300;
const chu = (v, n) => String(v === undefined || v === null ? '' : v).trim().slice(0, n || 80);
const mm = (v) => { const n = Math.round(Number(v)); return n > 0 && n <= 50000 ? n : undefined; };
const tep = (ma) => 'hub/' + ma + '.json';

/** Bản vẽ theo mã; mã lạ hoặc chưa có → null */
const doc = (kho, ma) => (MA.test(String(ma)) ? kho.doc(tep(ma), null) : null);

/** Hub mở một bản vẽ, hoặc gửi thêm cửa cho bản đã có. Cửa đã vẽ không bị đụng tới. */
function nhan(kho, b) {
  b = b && typeof b === 'object' ? b : {};
  if (!MA.test(String(b.ma))) throw new Error('Mã bản vẽ không đúng dạng.');
  if (!Array.isArray(b.cua) || b.cua.length > TOI_DA) throw new Error('Danh sách cửa không đúng dạng, hoặc quá ' + TOI_DA + ' cửa.');
  const cu = doc(kho, b.ma), o = cu || { ma: b.ma, bo: [], sua: 0, the: '', ban: 0, kq: [], luc: new Date().toISOString() };
  const cua = b.cua.map((c) => { c = c && typeof c === 'object' ? c : {}; return { id: chu(c.id, 40), ky_hieu: chu(c.ky_hieu, 40), vi_tri: chu(c.vi_tri), rong: mm(c.rong), cao: mm(c.cao), so_luong: Math.max(1, Math.min(999, Math.round(Number(c.so_luong)) || 1)), ghi_chu: chu(c.ghi_chu, 300) }; }).filter((c) => c.id);
  // cửa cũ giữ nguyên chỗ, nhận số mới nếu hub gửi lại; cửa mới xếp cuối
  const truoc = cu ? cu.cua : [];
  o.cua = truoc.map((c) => cua.filter((x) => x.id === c.id)[0] || c).concat(cua.filter((x) => !truoc.some((c) => c.id === x.id)));
  o.cong_trinh = chu(b.cong_trinh, 120); o.khach = chu(b.khach, 120);
  o.tra = /^https?:\/\/[^\s"'<>]+$/.test(String(b.tra)) ? String(b.tra).slice(0, 300) : '';
  kho.ghi(tep(o.ma), o);
  return { ma: o.ma, moi: !cu };
}

/** Cho trang Vẽ: mọi thứ trừ kết quả đã tính */
const mo = (o) => ({ ma: o.ma, cong_trinh: o.cong_trinh, khach: o.khach, tra: o.tra, cua: o.cua, bo: o.bo, sua: o.sua, ban: o.ban, gui_luc: o.gui_luc, gui_boi: o.gui_boi });

/** Hai người cùng mở thì người thấy bản cũ phải tải lại. Cùng một trang (cùng thẻ) gửi lại vì rớt mạng thì vẫn nhận. */
function khopLan(o, b) { return Number(b.sua) === o.sua || (!!b.the && chu(b.the, 40) === o.the); }
/** sach: hàm lọc một bộ về đúng các ô nhập */
function cat(kho, o, b, sach) {
  if (!Array.isArray(b.bo) || b.bo.length > 200) throw new Error('Quá 200 bộ trong một bản vẽ.');
  o.bo = b.bo.map((x) => Object.assign(sach(x), { tu: o.cua.some((c) => x && c.id === x.tu) ? x.tu : undefined, xem: x && Array.isArray(x.xem) && x.xem.length ? x.xem.slice(0, 10).map((s) => chu(s, 200)) : undefined }));
  o.sua += 1; o.the = chu(b.the, 40);
  kho.ghi(tep(o.ma), o);
}
/** kq: các bộ máy chủ vừa tính lại xong */
function gui(kho, o, kq, ten) {
  o.kq = kq; o.ban += 1; o.gui_luc = new Date().toISOString(); o.gui_boi = ten;
  kho.ghi(tep(o.ma), o);
}

module.exports = { doc, nhan, mo, khopLan, cat, gui };
