/* Một Nhà · Vẽ cửa — TRANG VẼ RIÊNG: chạy không cần WindoorCraft.
 * Thay cho bộ điều khiển WindoorCraft: danh mục hệ nhôm lấy từ lần mở WindoorCraft gần nhất + các hệ đã học công thức;
 * việc nào cần WindoorCraft (vẽ, lưu đơn, giá WindoorCraft, học công thức) thì báo rõ, không làm gì.
 */
(function (G) {
  'use strict';
  const M = G.MNWD;
  if (!M) return;
  const CAN = 'Việc này cần WindoorCraft. Trang vẽ riêng chỉ dùng công thức cắt đã học — mở WindoorCraft để vẽ, lưu đơn hoặc học thêm.';
  const doc = (k) => { try { return JSON.parse(G.localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

  function DriverRieng(win) { this.w = win || G; this.rieng = true; }
  const D = DriverRieng.prototype;
  D.daDangNhap = function () { return true; };
  D.sanSang = function () { return { ok: false, ly_do: CAN }; };
  D.trangThai = function () { return null; };
  D.cc = function () { return null; };
  D.chuaLuu = function () { return false; };
  D.dsKinh = function () { return []; };
  D.dsKieuLua = function () { return []; };
  D.dsBoCuaDon = function () { return []; };
  /** Hệ nhôm: danh mục nhớ từ WindoorCraft, thêm hệ có trong thư viện công thức mà danh mục chưa có */
  D.dsHeNhom = function () {
    const ds = (doc('mnwd.he_luu') || []).filter((p) => p && p.id).map((p) => ({ id: p.id, nhom: p.nhom || '', ten: p.ten || ('Hệ ' + p.id) }));
    const co = {};
    ds.forEach((p) => { co[String(p.id)] = 1; });
    const tv = (M.docThuVien && (M.docThuVien(doc('mnwd.congthuc')) || M.docThuVien(null))) || { ds: {} };
    Object.keys(tv.ds).forEach((k) => {
      const x = tv.ds[k];
      if (x && x.he_nhom && !co[String(x.he_nhom)]) { co[String(x.he_nhom)] = 1; ds.push({ id: x.he_nhom, nhom: 'Đã học công thức', ten: x.he_ten || ('Hệ ' + x.he_nhom) }); }
    });
    return ds;
  };
  ['ve', 'luu', 'tinhGia', 'chupHinh', 'dienThongTin', 'moBoTrongDon', 'docBanVeHienTai', 'moDon', 'donMoi', 'moThietKe', 'moToiUu', 'moIn', 'hoanTac',
    'vungTrong', 'canhVaoVung', 'bienDang', 'chiaDeuTheoPm', 'kinhDangChon'].forEach((n) => { D[n] = function () { throw new Error(CAN); }; });

  M.DriverRieng = DriverRieng;
})(typeof globalThis !== 'undefined' ? globalThis : this);
