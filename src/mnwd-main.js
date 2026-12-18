/* Một Nhà · Vẽ cửa — KHỞI ĐỘNG trong trang WindoorCraft */
(function (G) {
  'use strict';
  const M = G.MNWD;
  if (!M || !G.document || !M.UI || !M.Driver) return; // đang chạy trong Node (phép thử)
  if (G.__mnwd_dang_chay) { try { G.__mnwd_dang_chay.dung(); } catch (e) { /* bản cũ */ } } // nạp đè bản mới không cần F5
  // Trang vẽ riêng của tiện ích (không có WindoorCraft): bảng mở sẵn, chiếm cả trang
  if (G.__mnwd_rieng && M.DriverRieng) {
    const dr0 = new M.DriverRieng(G);
    const ui0 = new M.UI(dr0);
    M.dr = dr0; M.ui = ui0;
    const dung0 = function () { ui0.thao(); };
    G.__mnwd_dang_chay = { dung: dung0, ui: ui0, dr: dr0 };
    const mo0 = function () { if (!G.document.body) return G.setTimeout(mo0, 30); ui0.gan(); ui0.batTat(true); return undefined; };
    mo0();
    return;
  }
  try { if (G.top !== G) return; } catch (e) { return; } // không chạy trong khung con

  const dr = new M.Driver(G);
  const ui = new M.UI(dr);
  M.dr = dr; M.ui = ui;
  let nhip = null;
  const thu = function () {
    if (!G.document.body) return;
    let vao = false;
    try { vao = dr.daDangNhap(); } catch (e) { vao = false; }
    if (vao) ui.gan(); else if (ui.host) ui.thao();
  };
  const khiBamIcon = function () {
    if (!G.document.body) return;
    if (!ui.host || !ui.host.isConnected) ui.gan();
    ui.batTat(!ui.mo);
  };
  G.addEventListener('mnwd-bat-tat', khiBamIcon);
  G.__mnwd_dang_chay = { dung: function () { if (nhip) G.clearInterval(nhip); G.removeEventListener('mnwd-bat-tat', khiBamIcon); ui.thao(); }, ui: ui, dr: dr };
  // Cầu nối tiện ích (cau.js) chép dữ liệu dùng chung từ Trang vẽ riêng vào trang này trước → đợi nó xong (tối đa 2 giây) rồi mới dựng bảng,
  // để bảng không ghi đè bản mới hơn bằng bản cũ. Không có cầu nối (Tampermonkey, gói cũ) thì chạy ngay.
  const de = G.document.documentElement, t0 = Date.now();
  const batDau = function () {
    if (!(de && de.getAttribute('data-mnwd-kho') === '1') && Date.now() - t0 < 2000 && (de && de.getAttribute('data-mnwd-cau') || Date.now() - t0 < 300)) { G.setTimeout(batDau, 40); return; }
    thu();
    if (G.__mnwd_mo_ngay) { G.__mnwd_mo_ngay = false; khiBamIcon(); }
    nhip = G.setInterval(thu, 1500);
  };
  batDau();
})(typeof globalThis !== 'undefined' ? globalThis : this);
