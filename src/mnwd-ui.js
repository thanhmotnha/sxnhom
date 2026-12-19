/* Một Nhà · Vẽ cửa — BẢNG ĐIỀU KHIỂN (chạy trong trang WindoorCraft)
 * Một bảng nổi, 3 thẻ: Vẽ nhanh · Danh sách · Cài đặt. Viết bằng DOM thuần trong Shadow DOM để CSS hai bên không lẫn nhau.
 */
(function (G) {
  'use strict';
  const M = G.MNWD = G.MNWD || {};
  const KHO = { cd: 'mnwd.caidat', ds: 'mnwd.danhsach', f: 'mnwd.form', vt: 'mnwd.vitri', tu_don: 'mnwd.tudon', ct: 'mnwd.congthuc', he: 'mnwd.he_luu', he_chon: 'mnwd.he_chon' };
  /** Dữ liệu dùng chung giữa bảng trên WindoorCraft và Trang vẽ riêng (tiện ích chép qua lại, bản ghi sau thắng) */
  const DONG_BO = [KHO.cd, KHO.ds, KHO.tu_don, KHO.ct, KHO.he, KHO.he_chon];
  M.KHO_DONG_BO = DONG_BO;

  const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.goc{font:13px/1.4 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;color:#1c2733;pointer-events:none;position:fixed;inset:0;z-index:99999}
.mo,.bang{pointer-events:auto}
.mo{position:fixed;left:150px;top:7px;height:28px;padding:0 12px 0 9px;border:0;border-radius:14px;background:#17365d;color:#fff;font:600 12.5px/28px "Segoe UI",system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 6px rgba(16,36,64,.3);display:flex;align-items:center;gap:6px;white-space:nowrap}
.mo:hover{background:#1f4a7c}
.mo svg{display:block}
.bang{position:fixed;left:212px;top:52px;width:436px;max-height:calc(100vh - 64px);background:#fff;border:1px solid #c5cedb;border-radius:10px;box-shadow:0 10px 34px rgba(16,36,64,.28);display:flex;flex-direction:column;overflow:hidden}
.bang.an{display:none}
.goc.rieng{position:static;pointer-events:auto;min-height:100vh;background:#eef2f7}
.goc.rieng .bang{position:relative;left:auto!important;top:auto!important;width:auto;max-width:1320px;margin:0 auto;max-height:none;min-height:100vh;border-radius:0;border-width:0 1px;box-shadow:none}
.goc.rieng .bang.haicot .hai{grid-template-columns:440px minmax(0,1fr)}
.goc.rieng .bang.haicot section[data-s=cd]{max-width:760px}
.goc.rieng .dau{cursor:default}
.goc.rieng .than{overflow:visible}
.goc.rieng .chan{position:sticky;bottom:0;background:#fff}
.goc.rieng .can-wc,.goc.rieng .mo{display:none!important}
.dau .nut-rieng{width:auto;padding:0 7px;font-size:11.5px;font-weight:600}
.bang.haicot{width:880px}
.bang.rong-ds{width:max(436px,min(880px,calc(100vw - 16px)))}
.bang.haicot .hai{display:grid;grid-template-columns:412px minmax(0,1fr);gap:18px;align-items:start}
.bang.haicot .cot-phai{position:sticky;top:0}
.bang.haicot .cot-phai .xem{margin-top:0}
.bang.haicot section[data-s=cd]{max-width:640px}
.dau{background:#17365d;color:#fff;padding:7px 8px 7px 12px;display:flex;align-items:center;gap:8px;cursor:move;user-select:none}
.dau b{font-size:13px;font-weight:600;letter-spacing:.1px}
.dau .pb{font-size:11px;opacity:.7}
.dau .gian{flex:1}
.dau button{width:26px;height:24px;border:0;border-radius:5px;background:transparent;color:#fff;font-size:15px;line-height:1;cursor:pointer}
.dau button:hover{background:rgba(255,255,255,.18)}
.the{display:flex;border-bottom:1px solid #dde3ec;background:#f5f7fa}
.the button{flex:1;height:32px;border:0;background:transparent;font:inherit;color:#4a5a70;cursor:pointer;border-bottom:2px solid transparent}
.the button.chon{color:#17365d;font-weight:600;border-bottom-color:#17365d;background:#fff}
.than{overflow:auto;padding:10px 12px 12px;flex:1;min-height:120px}
.than.gon{display:none}
.chan{border-top:1px solid #dde3ec;background:#f5f7fa;padding:5px 12px;font-size:11.5px;color:#56657a;display:flex;gap:8px;align-items:center;min-height:26px}
.chan .cham{width:8px;height:8px;border-radius:50%;background:#9aa7b8;flex:none}
.chan .cham.tot{background:#2e9e5b}.chan .cham.xau{background:#d0832a}
.chan .chu{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
section{display:none}section.hien{display:block}
h4{margin:12px 0 6px;font-size:11px;font-weight:700;color:#5b6a80;text-transform:uppercase;letter-spacing:.5px}
h4:first-child{margin-top:0}
label{font-size:12px;color:#4a5a70;white-space:nowrap}
input[type=text],select,textarea{height:28px;border:1px solid #b8c2cf;border-radius:5px;padding:0 7px;font:inherit;color:#1c2733;background:#fff;min-width:0;width:100%}
textarea{height:auto;padding:6px 7px;resize:vertical;font-family:Consolas,"Courier New",monospace;font-size:12px}
input[type=text]:focus,select:focus,textarea:focus{outline:2px solid rgba(23,54,93,.25);border-color:#17365d}
input.so{text-align:right}
input.sai{border-color:#c0392b;background:#fdf1ef}
input.da-luu{border-color:#3d9a55;background:#e6f6ea}
.dau button.ban-moi{width:auto;padding:0 8px;background:#f6c344;color:#1d2a3a;font-size:12px;font-weight:700;border-radius:12px}
.dau button.ban-moi:hover{background:#ffd666}
.hang{display:flex;gap:6px;align-items:center;margin-bottom:6px}
.hang>label{flex:none;width:74px}
.hang .o{flex:1;min-width:0}
.hang .hep{flex:none;width:64px}
.hang .vua{flex:none;width:84px}
.hang .nhan{flex:none;font-size:12px;color:#5b6a80}
.khoa{display:inline-flex;border:1px solid #b8c2cf;border-radius:5px;overflow:hidden;height:28px}
.khoa button{border:0;background:#fff;font:inherit;padding:0 9px;color:#4a5a70;cursor:pointer;border-right:1px solid #d4dbe5;white-space:nowrap}
.khoa button:last-child{border-right:0}
.khoa button.chon{background:#17365d;color:#fff}
.nut{height:30px;padding:0 12px;border:1px solid #b8c2cf;border-radius:6px;background:#fff;font:inherit;color:#1c2733;cursor:pointer;white-space:nowrap}
.nut:hover{background:#f0f3f7}
.nut.chinh{background:#17365d;border-color:#17365d;color:#fff;font-weight:600}
.nut.chinh:hover{background:#1f4a7c}
.nut.nho{height:24px;padding:0 8px;font-size:12px}
.nut.nguy{color:#b03a2e;border-color:#e0b4ae}
.nut[disabled]{opacity:.5;cursor:default}
.nhom{display:flex;gap:5px;margin-bottom:7px;flex-wrap:wrap}
.nhom button{height:24px;padding:0 10px;border:1px solid #c5cedb;border-radius:12px;background:#fff;font:inherit;font-size:12px;color:#4a5a70;cursor:pointer}
.nhom button.chon{background:#e6edf6;border-color:#17365d;color:#17365d;font-weight:600}
.luoi{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;max-height:172px;overflow:auto;padding:1px;margin-bottom:8px}
.mau{border:1px solid #d4dbe5;border-radius:6px;background:#fff;padding:4px 2px 3px;cursor:pointer;text-align:center;font:inherit;color:#1c2733;min-width:0}
.mau:hover{border-color:#8fa3bd;background:#f7f9fc}
.mau.chon{border-color:#17365d;box-shadow:0 0 0 1px #17365d inset;background:#eef3f9}
.mau .h{height:46px;display:flex;align-items:center;justify-content:center}
.mau .t{font-size:10.5px;line-height:1.2;color:#4a5a70;height:25px;overflow:hidden;margin-top:2px}
.mau .t b{color:#17365d}
.xem{border:1px solid #dde3ec;border-radius:8px;background:#fbfcfe;padding:8px 8px 6px;margin:4px 0 6px;text-align:center}
.xem-stage{position:relative;display:inline-block;max-width:100%}
.xem-svg svg{display:block;margin:0 auto;max-width:100%;height:auto}
.o-kt-khung{position:absolute;z-index:3;width:62px!important;height:22px!important;padding:0 4px!important;border:1.5px solid #17365d!important;border-radius:4px!important;background:#fffef2!important;color:#0a2540!important;font:700 11.5px/20px "Segoe UI",sans-serif!important;text-align:center!important;box-shadow:0 1px 4px rgba(10,37,64,.18)}
.o-kt-khung:focus{background:#fff!important;border-color:#0052cc!important;outline:2px solid rgba(0,82,204,.28)!important;transform:scale(1.04)}
.o-kt-khung.kt-ngang{top:1px;left:50%;transform:translateX(-50%)}
.o-kt-khung.kt-ngang:focus{transform:translateX(-50%) scale(1.04)}
.o-kt-khung.kt-dung{left:2px;top:50%;transform:translateY(-50%);width:54px!important}
.o-kt-khung.kt-dung:focus{transform:translateY(-50%) scale(1.04)}
.o-kt-khung.kt-tren{right:2px;top:18%;width:52px!important;border-color:#2b6cb0!important;font-size:11px!important}
.thanh-pk-xem{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;margin:6px 0 3px;padding:5px 6px;background:#eef4fb;border:1px solid #c8dcf6;border-radius:6px}
.thanh-pk-xem select{height:24px!important;width:auto!important;font-size:11.5px!important;padding:0 5px!important;border-color:#b6c8e0!important;font-weight:600;color:#0a2540;background:#fff}
.xem .mt{font-size:11.5px;color:#33435a;margin-top:3px}
.xem .mt b{color:#17365d}
.tb{border-radius:6px;padding:6px 9px;margin:6px 0;font-size:12px;line-height:1.45}
.tb.cb{background:#fff6e5;border:1px solid #efd193;color:#6f4a00}
.tb.loi{background:#fdecea;border:1px solid #eeb4ad;color:#8a2219}
.tb.tot{background:#e9f6ee;border:1px solid #a9d8b9;color:#1d5c37}
.tb.hoi{background:#eef3f9;border:1px solid #b9c9de;color:#17365d}
.tb ul{margin:0;padding-left:16px}
.tb .nuts{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.viec{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
.viec .nut.chinh{flex:1}
.menu-ds{position:relative;display:flex}
.menu-ds>summary{list-style:none;display:inline-flex;align-items:center;box-sizing:border-box;user-select:none}
.menu-ds>summary::-webkit-details-marker{display:none}
.menu-ds .menu-hop{position:absolute;right:0;top:calc(100% + 4px);z-index:20;background:#fff;border:1px solid #c5cedb;border-radius:8px;box-shadow:0 8px 22px rgba(16,36,64,.22);padding:6px;display:flex;flex-direction:column;gap:4px;min-width:150px}
.menu-ds .menu-hop .nut{text-align:left}
details{border:1px solid #dde3ec;border-radius:7px;margin:6px 0;background:#fbfcfe}
summary{cursor:pointer;padding:6px 9px;font-size:12px;color:#33435a;font-weight:600;user-select:none}
details .trong{padding:2px 9px 6px}
.nho2{font-size:11.5px;color:#6a788c;line-height:1.4}
table{border-collapse:collapse;width:100%;font-size:12px}
th{font-weight:600;color:#5b6a80;text-align:left;padding:4px 5px;border-bottom:1px solid #d4dbe5;white-space:nowrap;font-size:11px;text-transform:uppercase;letter-spacing:.3px}
td{padding:4px 5px;border-bottom:1px solid #ebeff4;vertical-align:middle}
td.s,th.s{text-align:right;white-space:nowrap}
tr.dang td{background:#eef3f9}
.tt{display:inline-block;padding:1px 7px;border-radius:9px;font-size:11px;white-space:nowrap}
.tt.cho{background:#eef1f5;color:#56657a}.tt.da_ve{background:#e6edf6;color:#17365d}.tt.da_luu{background:#e3f4ea;color:#1d5c37}.tt.loi{background:#fdecea;color:#8a2219}
.lien{border:0;background:none;color:#17365d;font:inherit;font-size:12px;cursor:pointer;padding:0 3px;text-decoration:underline}
.lien.xoa{color:#b03a2e}
.chua-co{color:#7b8799;text-align:center;padding:18px 8px;font-size:12.5px;line-height:1.5}
.tien{height:6px;border-radius:3px;background:#e2e8f0;overflow:hidden;margin:6px 0}
.tien i{display:block;height:100%;background:#17365d;width:0}
.cd-luoi{display:grid;grid-template-columns:1fr 70px 70px;gap:5px 6px;align-items:center}
.cd-luoi.b4{grid-template-columns:1fr 58px 58px 58px 58px}
.cd-luoi .tieu{font-size:11px;color:#6a788c;text-align:right}
.cd-luoi .tieu:first-child{text-align:left}
.tudo{border:1px solid #f0c9a4;background:#fffaf4;border-radius:7px;padding:7px 9px;margin:4px 0 8px}
.tudo .nuts{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
.tudo b.cam{color:#b8570f}
.xem svg rect[data-o]:hover{fill-opacity:.08}
.gia{margin-top:6px;padding-top:6px;border-top:1px dashed #a9d8b9;width:100%}
.ct-gia{margin:5px 0 0;background:#fff}.ct-gia table{font-size:11.5px}.ct-gia td{padding:2px 5px}
.tong-gia{margin:8px 0 0;padding:7px 9px;border-radius:6px;background:#eef3f9;border:1px solid #b9c9de;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.tong-gia.sx{background:#f3f7f1;border-color:#c5d8bd}
.dau button.khoa.dang{background:#f6e3b4;border-radius:4px}
.tong-gia b.lon{font-size:15px;color:#17365d}
.mau-ds{display:flex;align-items:center;gap:8px;min-width:140px}
.hinh-ds{flex:none;width:64px;height:52px;border:1px solid #d4dbe5;border-radius:5px;background:#fbfcfe;display:flex;align-items:center;justify-content:center;padding:2px;overflow:hidden}
.hinh-ds svg{max-width:100%;max-height:100%;display:block}
.lo-nhanh{margin-top:8px;padding:7px 9px;border-radius:6px;background:#f4f7fb;border:1px solid #c9d6e8;font-size:12px}
.lo-ds-mini{display:flex;gap:5px;overflow-x:auto;padding:4px 0;margin:4px 0}
.lo-item-mini{flex:none;display:flex;align-items:center;gap:5px;padding:3px 6px;border:1px solid #d4dbe5;border-radius:5px;background:#fff;font-size:11px}
.lo-item-mini .h-mini{width:28px;height:24px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.lo-item-mini .h-mini svg{max-width:100%;max-height:100%;display:block}
.pk-xem{margin-top:5px;padding:5px 7px;border-radius:6px;background:#f0f6ff;border:1px solid #c8dcf6;font-size:11.5px;color:#1e3a5f;text-align:left;line-height:1.45}
.pk-ds{color:#0f4c81;font-size:11px;margin-top:2px;font-weight:500}
.bang-pk-he{margin:8px 0 0;background:#fbfcfe;border:1px solid #c5d4e8;border-radius:7px}
.bang-pk-he summary{background:#eef4fb;border-radius:6px 6px 0 0;color:#0a2540;padding:6px 10px;font-size:12px}
.luoi-pk,.luoi-he{display:grid;gap:3px 6px;align-items:center;font-size:11.5px;padding:4px 0}
.luoi-pk{grid-template-columns:64px 1.6fr 44px 48px 1fr 78px 86px}
.luoi-pk.an-von{grid-template-columns:64px 1.8fr 44px 48px 1.2fr 86px}
.luoi-he{grid-template-columns:1.6fr 44px 52px 68px 72px 82px 82px 86px}
.luoi-pk .tieu,.luoi-he .tieu{font-size:10.5px;font-weight:700;color:#5b6a80;text-transform:uppercase;border-bottom:1px solid #d4dbe5;padding-bottom:3px}
.luoi-pk .s,.luoi-he .s{text-align:right;white-space:nowrap}
.luoi-pk .c,.luoi-he .c{text-align:center;white-space:nowrap}
.cd-bang-gia{max-height:230px;overflow:auto;border:1px solid #dde3ec;border-radius:6px;padding:5px 7px;background:#fff;margin-bottom:6px}
.cd-luoi-he{display:grid;grid-template-columns:1.5fr 76px 62px 82px;gap:4px 6px;align-items:center;font-size:11.5px}
.cd-luoi-pk{display:grid;grid-template-columns:1.6fr 42px 78px 78px;gap:4px 6px;align-items:center;font-size:11.5px}
.cd-luoi-pk .nhom-k{grid-column:1/-1;font-weight:700;font-size:11px;color:#1e3a5f;margin-top:6px;border-bottom:1px dashed #cbd5e1;padding-bottom:2px}
.cd-luoi-he .tieu,.cd-luoi-pk .tieu{font-size:10.5px;font-weight:700;color:#5b6a80;text-align:right;border-bottom:1px solid #e2e8f0;padding-bottom:3px}
.cd-luoi-he .tieu:first-child,.cd-luoi-pk .tieu:first-child{text-align:left}
.thanh-don-wc{margin:0 0 8px;padding:7px 10px;border-radius:7px;border:1px solid #cbd5e1;background:#f8fafc;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;line-height:1.45}
.thanh-don-wc.chua-luu{background:#fff8eb;border-color:#f5b041;color:#6e4700}
.thanh-don-wc.da-luu{background:#e9f7ef;border-color:#7dcea0;color:#145a32}
.thanh-don-wc .nuts-don{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.nut.luu-ngay{background:#15803d;border-color:#15803d;color:#fff;font-weight:600}
.nut.luu-ngay:hover{background:#166534}
.thanh-khach-ds{margin:0 0 7px;padding:6px 8px;border-radius:7px;background:#f0f6ff;border:1px solid #c8dcf6;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px}
.thanh-khach-ds .o-khach-wrap{display:flex;align-items:center;gap:4px;flex:1;min-width:140px}
.thanh-khach-ds .o-khach-wrap b{color:#0a2540;font-size:11.5px;white-space:nowrap}
.thanh-khach-ds input[type=text]{height:24px!important;font-size:12px!important;padding:0 6px!important;border-color:#b6c8e0!important;background:#fff}
.hop-tu-don{margin:0 0 8px;padding:8px 10px;border-radius:7px;background:#f8fafc;border:1px solid #94a3b8;font-size:12px}
.dong-tu-don{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;margin-top:5px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;flex-wrap:wrap}
.dong-tu-don:hover{border-color:#0052cc;background:#f8fbff}
.sua-nhanh-o{cursor:pointer;border-bottom:1px dashed transparent;transition:background .12s}
.sua-nhanh-o:hover{background:#eef4fb;border-bottom-color:#0052cc;color:#0052cc}
.o-sua-nhanh{height:22px!important;width:82px!important;padding:0 4px!important;font:700 11.5px/20px "Segoe UI",sans-serif!important;text-align:right!important;border:1.5px solid #0052cc!important;border-radius:4px!important;background:#fffef2!important}
.lo-ban-xem{margin-top:4px;padding:4px 7px;border-radius:6px;background:#fffaf5;border:1px solid #fed7aa;font-size:11px;color:#431407;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;text-align:left}
.lo-ban-xem.tot{background:#fef2f2;border-color:#fecaca;color:#7f1d1d}
.lb-tag{display:inline-block;padding:0 5px;border-radius:4px;font-weight:700;font-size:10.5px}
.lb-tag.do{background:#fee2e2;color:#dc2626;border:1px solid #fca5a5}
.lb-tag.den{background:#e2e8f0;color:#334155;border:1px solid #cbd5e1}
.nut-loban{height:21px;padding:0 7px;border-radius:4px;border:1px solid #dc2626;background:#dc2626;color:#fff;font:700 10.5px "Segoe UI",sans-serif;cursor:pointer;white-space:nowrap}
.nut-loban:hover{background:#b91c1c}
.hop-sosanh{margin:6px 0 8px;padding:8px 10px;border-radius:7px;background:#f8fafc;border:1.5px solid #0a2540;font-size:12px}
.luoi-3goi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0}
.the-goi{background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:7px 8px;display:flex;flex-direction:column;gap:4px}
.the-goi.chuan{border:1.5px solid #0052cc;background:#f0f7ff}
.dau{background:linear-gradient(135deg,#0a2540 0%,#17365d 100%);box-shadow:0 2px 8px rgba(10,37,64,.22)}
.mo{background:linear-gradient(135deg,#0a2540 0%,#0052cc 100%);box-shadow:0 3px 10px rgba(0,82,204,.35);transition:transform .15s,box-shadow .15s}
.mo:hover{transform:translateY(-1px);box-shadow:0 5px 14px rgba(0,82,204,.45)}
.mau{transition:transform .12s,box-shadow .12s,border-color .12s}
.mau:hover{transform:translateY(-1px);box-shadow:0 3px 8px rgba(15,23,42,.08)}
.thanh-mau-xem{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;margin:6px 0 3px;padding:4px 7px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px}
.ds-cham-mau{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.cham-mau-xem{width:19px;height:19px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #94a3b8;cursor:pointer;padding:0;transition:transform .12s,box-shadow .12s}
.cham-mau-xem:hover{transform:scale(1.14)}
.cham-mau-xem.chon{box-shadow:0 0 0 2px #0052cc;transform:scale(1.16)}
.nut-3d-xem{height:22px;padding:0 8px;border-radius:11px;border:1px solid #0284c7;background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;font:700 10.5px "Segoe UI",sans-serif;cursor:pointer;white-space:nowrap}
.nut-3d-xem:hover{background:#0369a1}
.thanh-loc-ds{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:0 0 6px;padding:4px 6px;background:#f8fafc;border:1px solid #dbe4f0;border-radius:6px;font-size:11.5px}
.nut-loc-ds{height:22px;padding:0 8px;border-radius:11px;border:1px solid #cbd5e1;background:#fff;color:#475569;font:600 11px "Segoe UI",sans-serif;cursor:pointer}
.nut-loc-ds.chon{background:#0a2540;border-color:#0a2540;color:#fff}
.nhom-sx-luoi{display:flex;flex-direction:column;gap:5px;width:100%}
.nhom-sx-hang{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:4px 6px;background:rgba(255,255,255,.72);border:1px solid #d4e2ce;border-radius:6px}
.nhom-sx-hang .nhan-nhom,.nhom-sx-hang .nhan-sx{font-size:11px;font-weight:700;color:#0a2540;min-width:86px}
.dai-mau-lo{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:5px;max-height:146px;overflow-y:auto;padding:5px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;margin:4px 0}
.the-mau-lo{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 3px;border:1.5px solid #dbe4f0;border-radius:6px;background:#f8fafc;cursor:pointer;text-align:center;font-size:10.5px;line-height:1.15;color:#1e293b;transition:all .12s}
.the-mau-lo:hover{border-color:#60a5fa;background:#eff6ff;transform:translateY(-1px)}
.the-mau-lo.chon{border-color:#0052cc;background:#e0f2fe;box-shadow:0 0 0 1px #0052cc;font-weight:700;color:#0a2540}
.the-mau-lo .hinh-m{width:56px;height:44px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:4px;border:1px solid #e2e8f0;overflow:hidden}
.the-mau-lo .hinh-m svg{max-width:54px;max-height:42px;width:auto;height:auto;display:block}
.thanh-nhap-1bo{display:flex;align-items:center;gap:8px;padding:7px 9px;background:#fff;border:1.5px solid #60a5fa;border-radius:7px;margin:5px 0;flex-wrap:wrap;box-shadow:0 2px 6px rgba(0,82,204,.07)}
.hinh-xem-1bo{width:78px;height:68px;display:flex;align-items:center;justify-content:center;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;flex:none;overflow:hidden;padding:2px}
.hinh-xem-1bo svg{max-width:74px;max-height:64px;width:auto;height:auto;display:block}
.cum-o-1bo{display:flex;flex-direction:column;gap:5px;flex:1;min-width:220px}
.hang-o-1bo{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.o-nho-1bo{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:#334155}
.o-nho-1bo input{height:25px!important;padding:0 5px!important;border:1.5px solid #94a3b8!important;border-radius:5px!important;font:700 12px "Segoe UI",sans-serif!important;background:#fffef5!important}
.o-nho-1bo input:focus{border-color:#0052cc!important;outline:none;background:#fff!important}
.chip-vt{height:20px;padding:0 6px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;color:#334155;font:600 10.5px "Segoe UI",sans-serif;cursor:pointer}
.chip-vt:hover{background:#e0f2fe;border-color:#38bdf8;color:#0369a1}
.luoi-the-lo{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:6px;margin:5px 0;max-height:228px;overflow-y:auto;padding:2px}
.the-cua-lo{display:flex;flex-direction:column;gap:3px;padding:6px;background:#fff;border:1px solid #93c5fd;border-radius:6px;position:relative;font-size:11px;box-shadow:0 1px 4px rgba(15,23,42,.05)}
.the-cua-lo .hinh-lo{height:60px;display:flex;align-items:center;justify-content:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:4px;overflow:hidden;padding:2px}
.the-cua-lo .hinh-lo svg{max-width:100%;max-height:56px;width:auto;height:auto;display:block}
.the-cua-lo .hang-kt-lo,.the-cua-combo .hang-kt-lo{display:flex;align-items:center;gap:2px;justify-content:space-between}
.the-cua-lo .hang-kt-lo input,.the-cua-combo .hang-kt-lo input{height:21px!important;padding:0 3px!important;font:700 11px "Segoe UI",sans-serif!important;text-align:center!important;border:1px solid #94a3b8!important;border-radius:3px!important;background:#fffef5!important}
.luoi-the-combo{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:6px;margin:5px 0}
.the-cua-combo{display:flex;flex-direction:column;gap:3px;padding:6px;background:#f8fafc;border:1px solid #86efac;border-radius:6px;font-size:11px;transition:opacity .12s}
.the-cua-combo.bo-chon{opacity:.42;background:#f1f5f9;border-color:#cbd5e1}
.the-cua-combo .hinh-cb{height:64px;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid #dcfce7;border-radius:4px;overflow:hidden;padding:2px}
.the-cua-combo .hinh-cb svg{max-width:100%;max-height:60px;width:auto;height:auto;display:block}
.dai-chip-kt,.dai-chip-vt,.dai-chip-kinh{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:-2px 0 6px 80px}
.chip-kt{height:20px;padding:0 6px;border-radius:10px;border:1px solid #fca5a5;background:#fef2f2;color:#991b1b;font:700 10.5px "Segoe UI",sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:2px;transition:all .12s}
.chip-kt:hover{background:#fee2e2;border-color:#dc2626;transform:translateY(-1px)}
.chip-kt.chon{background:#dc2626;border-color:#b91c1c;color:#fff}
.chip-kinh{height:20px;padding:0 6px;border-radius:10px;border:1px solid #bae6fd;background:#f0f9ff;color:#0369a1;font:600 10.5px "Segoe UI",sans-serif;cursor:pointer;transition:all .12s}
.chip-kinh:hover{background:#e0f2fe;border-color:#0284c7}
.chip-kinh.chon{background:#0284c7;border-color:#0369a1;color:#fff;font-weight:700}
.nut-ot-xem{height:22px;padding:0 8px;border-radius:11px;border:1px solid #94a3b8;background:#fff;color:#334155;font:600 10.5px "Segoe UI",sans-serif;cursor:pointer;white-space:nowrap;transition:all .12s}
.nut-ot-xem:hover{border-color:#0284c7;color:#0284c7;background:#f0f9ff}
.nut-ot-xem.co{border-color:#0284c7;background:#e0f2fe;color:#0c4a6e;font-weight:700}
.lo-item-mini.co-bam{cursor:pointer;transition:all .12s}
.lo-item-mini.co-bam:hover{border-color:#0052cc!important;background:#eff6ff!important;transform:translateY(-1px)}
.lo-item-mini.dang-sua{border:1.5px solid #0052cc!important;background:#dbeafe!important;box-shadow:0 0 0 1px #0052cc}
.lo-item-mini .xoa-mini{margin-left:2px;width:15px;height:15px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#94a3b8;font-weight:700;font-size:11px;line-height:1}
.lo-item-mini .xoa-mini:hover{background:#fee2e2;color:#dc2626}
.hop-sua-nhanh-ds{display:flex;flex-direction:column;gap:3px;min-width:118px}
.hop-sua-nhanh-ds input{height:21px!important;padding:0 4px!important;font:600 11px "Segoe UI",sans-serif!important;border:1px solid #0052cc!important;border-radius:3px!important;background:#fffef2!important}
.hinh-ds.co-bam{cursor:pointer;transition:transform .12s,border-color .12s}
.hinh-ds.co-bam:hover{border-color:#0052cc;transform:scale(1.04)}
`;

  const h = (the, tt, con) => {
    const e = document.createElement(the);
    if (tt) for (const k in tt) {
      if (k === 'class') e.className = tt[k];
      else if (k === 'html') e.innerHTML = tt[k];
      else if (k === 'text') e.textContent = tt[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), tt[k]);
      else if (tt[k] !== undefined && tt[k] !== null && tt[k] !== false) e.setAttribute(k, tt[k] === true ? '' : tt[k]);
    }
    (con || []).forEach((c) => { if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  };
  const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const doc = (k, md) => { try { const v = G.localStorage.getItem(k); return v ? JSON.parse(v) : md; } catch (e) { return md; } };
  const ghi = (k, v) => { try { G.localStorage.setItem(k, JSON.stringify(v)); daGhi(k); } catch (e) { /* đầy bộ nhớ / chế độ ẩn danh */ } };
  /** Ghi dữ liệu dùng chung: đánh dấu giờ ghi rồi báo cho cầu nối của tiện ích chép sang Trang vẽ riêng */
  const daGhi = (k) => {
    if (DONG_BO.indexOf(k) < 0) return;
    try { const l = JSON.parse(G.localStorage.getItem('mnwd.luc') || '{}') || {}; l[k] = Date.now(); G.localStorage.setItem('mnwd.luc', JSON.stringify(l)); } catch (e) { /* bỏ qua */ }
    try { G.dispatchEvent(new G.CustomEvent('mnwd-ghi', { detail: k })); } catch (e) { /* bỏ qua */ }
  };
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  /** D1 → D2, S09 → S10, "Cửa A" → "Cửa A" */
  M.kyHieuKe = function (s) {
    const m = String(s || '').match(/^(.*?)(\d+)(\D*)$/);
    if (!m) return String(s || '');
    const n = String(Number(m[2]) + 1);
    return m[1] + (m[2].length > n.length ? '0'.repeat(m[2].length - n.length) + n : n) + m[3];
  };
  /**
   * Gợi ý hệ nhôm cho một mẫu theo tên hệ trong tài khoản; không chắc thì null. Chỉ là gợi ý — người dùng phải xác nhận.
   * Ưu tiên hệ cùng nhóm với hệ đứng đầu danh mục (nhóm xưởng dùng nhiều nhất) để cả đơn hàng cùng một dòng nhôm.
   */
  M.goiYHeNhom = function (mau, ds) {
    ds = ds || [];
    const c = (mau.cau_hinh && mau.cau_hinh.chinh) || {};
    const k = c.kieu || 'fix';
    const ten = (p) => M.boDau(p.ten);
    const nhom_chinh = ds.length ? ds[0].nhom : '';
    const loc = (d, re, khong) => d.filter((p) => re.test(ten(p)) && !(khong && khong.test(ten(p))))[0] || null;
    const tim = (re, khong) => loc(ds.filter((p) => p.nhom === nhom_chinh), re, khong) || loc(ds, re, khong);
    let p = null;
    if (k === 'xep') p = tim(/xep truot/);
    else if (k === 'lua') p = mau.nhom === 'cua_di' ? tim(/cua lua/, /cua so/) : tim(/cua so lua/);
    else if (mau.nhom === 'cua_di') p = tim(/cua di mo quay/, /cua so/);
    else if (k === 'fix' || mau.nhom === 'vach') p = tim(/vach kinh/);
    else { // cửa sổ mở quay / mở hất: hệ cửa sổ riêng → hệ vách kính có cánh mở → hệ có chữ "cửa sổ mở"
      const cs = /cua so mo|cua so.*(quay|hat)/;
      p = loc(ds.filter((x) => x.nhom === nhom_chinh), cs, /cua di/) || loc(ds.filter((x) => x.nhom === nhom_chinh), /vach kinh.*canh mo/) || loc(ds, cs, /cua di/) || loc(ds, /vach kinh.*canh mo/) || loc(ds, cs);
    }
    return p ? p.id : null;
  };

  /** Dòng nhôm của một hệ: "XF-CỬA LÙA 93" → "Xingfa 93", "XF-CLASS A115" → "Class A115". Người vẽ chỉ chọn dòng, loại thanh tự chọn theo mẫu. */
  M.dongHe = function (p) {
    const do1 = (s) => {
      s = M.boDau(s || '');
      let m = s.match(/class[\s-]*a\s*(\d{2,3})/);
      if (m) return 'Class A' + m[1];
      m = s.match(/(?:xingfa|\bxf\b|xep truot)\D*?(\d{2,3})/);
      return m ? (/mat dung/.test(s) ? 'Mặt dựng ' : 'Xingfa ') + m[1] : '';
    };
    return do1(p.nhom) || do1(p.ten) || String(p.nhom || '').trim() || 'Khác';
  };
  M.dsDongHe = function (ds) { const kq = []; (ds || []).forEach((p) => { const d = M.dongHe(p); if (kq.indexOf(d) < 0) kq.push(d); }); return kq; };
  /** Loại thanh của `dong` hợp với mẫu: loại đã nhớ (nếu vẫn thuộc dòng đó) → loại đoán theo tên; dòng không có thì null */
  M.heTheoDong = function (mau, ds, dong, nho) {
    const trong = (ds || []).filter((p) => M.dongHe(p) === dong);
    const n = nho ? trong.filter((p) => Number(p.id) === Number(nho))[0] : null;
    if (n) return n.id;
    const c = (mau.cau_hinh && mau.cau_hinh.chinh) || {}; // lùa 3 cánh: hệ ghi rõ "3 cánh" trước
    return (c.kieu === 'lua' && Number(c.canh) === 3 && M.goiYHeNhom(mau, trong.filter((p) => /3 canh/.test(M.boDau(p.ten))))) || M.goiYHeNhom(mau, trong);
  };

  function UI(dr) {
    this.dr = dr;
    this.rieng = !!(dr && dr.rieng); // Trang vẽ riêng: không có WindoorCraft, chỉ dùng công thức đã học
    if (this.rieng) this._he_wc = Number(doc(KHO.he_chon, 0)) || null;
    this.cd = M.gopCaiDat(doc(KHO.cd, null));
    this.ds = doc(KHO.ds, []) || [];
    this.tu_don = doc(KHO.tu_don, []) || [];
    this.f = M.chuanHoa(doc(KHO.f, null) || M.apMau({}, M.timMau('D2QT')), this.cd);
    this.the = 've';
    this.nhom = this.f.loai || 'cua_di';
    this.mo = false; this.gon = false;
    this.ban = null;            // việc đang chạy
    this.kq = null;             // kết quả lần vẽ gần nhất {loai,html}
    this.hoi = null;            // câu hỏi xác nhận đang chờ
    this.dang_mo = null;        // id dòng danh sách đang nằm trên bản vẽ
    this.ban_ve_cua_toi = '';   // dấu bản vẽ do bảng này vừa vẽ
    this.anh = {};               // ảnh WindoorCraft của từng dòng (chỉ giữ trong phiên, không ghi vào trình duyệt)
    this.lo = null;             // tiến độ vẽ & lưu hàng loạt
    this.sua = null;            // id dòng đang sửa trong form
    this.e = {};
    this._id = 0;
  }
  const U = UI.prototype;

  // ------------------------------------------------------------------ dựng khung
  U.gan = function () {
    if (this.host && this.host.isConnected) return;
    const host = this.host = document.createElement('div');
    host.id = 'mnwd-host';
    const sh = this.sh = host.attachShadow({ mode: 'open' });
    sh.appendChild(h('style', { text: CSS }));
    const goc = this.goc = h('div', { class: 'goc' + (this.rieng ? ' rieng' : '') });
    sh.appendChild(goc);
    const self = this;
    this.e.nut_mo = h('button', { class: 'mo', title: 'Mở bảng Vẽ cửa', onclick: () => self.batTat(true), html: '<svg width="16" height="16" viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="13" height="13" fill="none" stroke="#fff" stroke-width="1.6"/><line x1="8" y1="1.5" x2="8" y2="14.5" stroke="#fff" stroke-width="1.3"/><line x1="1.5" y1="5.5" x2="14.5" y2="5.5" stroke="#fff" stroke-width="1.3"/></svg><span>Một Nhà · Vẽ cửa</span>' });
    goc.appendChild(this.e.nut_mo);
    const bang = this.e.bang = h('div', { class: 'bang an' });
    this.e.dau = h('div', { class: 'dau' }, [
      h('b', { text: 'Một Nhà · Vẽ cửa' }), h('span', { class: 'pb', text: 'v' + M.PHIEN_BAN }), h('span', { class: 'gian' }),
      (this.e.ban_moi = h('button', { class: 'ban-moi', style: 'display:none', onclick: () => self.capNhatNgay() })),
      (this.e.nut_rieng = h('button', { class: 'nut-rieng', style: 'display:none', title: 'Mở Trang vẽ riêng (không cần WindoorCraft) ở tab mới — dùng chung danh sách, cài đặt, công thức', text: '🖥 Trang riêng', onclick: () => self.moTrangRieng() })),
      (this.e.nut_khoa = h('button', { class: 'khoa', title: '', text: '🔓', onclick: () => self.bamKhoa() })),
      h('button', { class: 'can-wc', title: 'Đổi bảng hẹp / rộng', text: '◫', onclick: () => { if (self.the === 'ds') { self.ds_rong = self.ds_rong === false; self.rongDs(); } else self.datRong(!self.rong_bang, true); } }),
      h('button', { class: 'can-wc', title: 'Thu gọn / mở rộng', text: '–', onclick: () => { self.gon = !self.gon; self.e.than.classList.toggle('gon', self.gon); self.e.the.style.display = self.gon ? 'none' : ''; } }),
      h('button', { class: 'can-wc', title: 'Đóng bảng', text: '×', onclick: () => self.batTat(false) }),
    ]);
    this.e.the = h('div', { class: 'the' });
    [['ve', 'Vẽ nhanh'], ['ds', 'Danh sách'], ['cd', 'Cài đặt']].forEach((t) => {
      self.e.the.appendChild(h('button', { 'data-the': t[0], text: t[1], onclick: () => self.doiThe(t[0]) }));
    });
    this.e.than = h('div', { class: 'than' });
    this.e.s = { ve: h('section', { 'data-s': 've' }), ds: h('section', { 'data-s': 'ds' }), cd: h('section', { 'data-s': 'cd' }) };
    this.e.than.appendChild(this.e.s.ve); this.e.than.appendChild(this.e.s.ds); this.e.than.appendChild(this.e.s.cd);
    this.e.mo_tk = h('button', { class: 'nut nho', style: 'display:none', text: 'Mở Thiết kế', onclick: () => self.dr.moThietKe() });
    this.e.chan = h('div', { class: 'chan' }, [h('span', { class: 'cham' }), h('span', { class: 'chu' }), this.e.mo_tk]);
    bang.appendChild(this.e.dau); bang.appendChild(this.e.the); bang.appendChild(this.e.than); bang.appendChild(this.e.chan);
    goc.appendChild(bang);
    document.body.appendChild(host);
    this._keo();
    // Phím gõ trong bảng không được lọt xuống phím tắt của WindoorCraft (F, V, S, D… đổi công cụ vẽ)
    this._chan_phim = function (ev) { const p = ev.composedPath ? ev.composedPath() : []; if (p.indexOf(host) >= 0) ev.stopPropagation(); };
    ['keydown', 'keyup', 'keypress'].forEach((k) => G.addEventListener(k, self._chan_phim, true));
    // đổi cỡ cửa sổ → WindoorCraft tự canh bản vẽ về giữa màn hình (dưới bảng này) → đợi nó xong rồi đưa ra chỗ trống lại
    this._khi_doi_co = function () { G.clearTimeout(self._hen_co); self._hen_co = G.setTimeout(() => { if (self.host && !self.ban && !self.lo) self.duaRaChoTrong(); }, 300); };
    G.addEventListener('resize', this._khi_doi_co);
    const vt = doc(KHO.vt, null);
    this.datRong(vt && typeof vt.rong === 'boolean' ? vt.rong : (G.innerWidth || 0) >= 1560, false);
    if (vt && typeof vt.x === 'number') this._datViTri(vt.x, vt.y);
    this.dungVe(); this.dungDs(); this.dungCd(); this.veKhoa();
    this.doiThe(this.the);
    this._nhip = G.setInterval(() => self.nhip(), 1200);
    // Mở WindoorCraft ở nhiều tab: tab khác lưu cài đặt → tab này nhận bản mới, không ghi đè bằng bản cũ đang giữ
    this._khi_kho = function (ev) { if (ev && ev.key === KHO.cd && ev.newValue) self.nhanCaiDatTabKhac(ev.newValue); };
    G.addEventListener('storage', this._khi_kho);
    // Cầu nối tiện ích vừa chép dữ liệu từ Trang vẽ riêng (hoặc ngược lại) → nạp lại phần đó
    this._khi_kho_doi = function (ev) { self.nhanKhoDoi(ev && ev.detail); };
    G.addEventListener('mnwd-kho-doi', this._khi_kho_doi);
    if (this.rieng) this.datRong(true, false);
    this._xem_ban = Date.now() - 29 * 60000; // xem bản mới sau ~1 phút (bộ nạp vừa hỏi lúc mở trang), rồi 30 phút / lần
    this.nhip();
    try {
      const tv = G.sessionStorage && JSON.parse(G.sessionStorage.getItem('mnwd.tu_ve') || 'null');
      if (tv && Date.now() - (tv.luc || 0) < 30000) {
        G.sessionStorage.removeItem('mnwd.tu_ve');
        this.batTat(true);
        G.setTimeout(() => {
          if (tv.viec === 'veDong') { self.doiThe('ds'); self.veDong(tv.tham_so); }
          else if (tv.viec === 'chayLoNgay') { self.doiThe('ds'); self.chayLo(!!tv.tham_so); }
          else if (tv.viec === 'hoiLo') { self.doiThe('ds'); self.hoiLo(); }
          else if (tv.viec === 'hoiTinhGia') { self.doiThe('ds'); self.hoiTinhGia(); }
          else if (tv.viec === 'sanXuat') { self.doiThe('ds'); self.sanXuat(tv.tham_so); }
          else if (tv.viec === 'bamVeVaLuu') { self.bamVeVaLuu(); }
          else if (tv.viec === 'dongBoTuWindoor') { self.doiThe('ds'); self.dongBoTuWindoor(); }
          else if (tv.viec === 'hocCongThuc') { self.doiThe('ds'); self.hocCongThuc(self.ds); }
          else if (tv.viec === 'hocHet') { self.hocHet(); }
          else self.bamVe();
        }, 200);
      }
    } catch (e) { /* bỏ qua */ }
  };
  U.thao = function () {
    if (this._nhip) G.clearInterval(this._nhip);
    if (this._ob_in) { try { this._ob_in.disconnect(); } catch (e) { /* bỏ qua */ } this._ob_in = null; }
    if (this._hen_in) { G.clearTimeout(this._hen_in); this._hen_in = null; }
    if (this._khi_truoc_in) { G.removeEventListener('beforeprint', this._khi_truoc_in); this._khi_truoc_in = null; }
    if (this._bar_in && this._bar_in.parentNode) this._bar_in.parentNode.removeChild(this._bar_in);
    this._bar_in = null; this._da_gan_in = false;
    const self = this;
    ['keydown', 'keyup', 'keypress'].forEach((k) => G.removeEventListener(k, self._chan_phim, true));
    G.removeEventListener('resize', this._khi_doi_co); G.clearTimeout(this._hen_co);
    if (this._khi_kho) { G.removeEventListener('storage', this._khi_kho); this._khi_kho = null; }
    if (this._khi_kho_doi) { G.removeEventListener('mnwd-kho-doi', this._khi_kho_doi); this._khi_kho_doi = null; }
    if (this.host && this.host.parentNode) this.host.parentNode.removeChild(this.host);
    this.host = null;
  };
  /**
   * Tab khác vừa lưu cài đặt: chép vào cài đặt đang giữ NGAY TẠI CHỖ (không dựng lại thẻ — bảng đang mở, ô đang gõ giữ nguyên),
   * rồi làm mới số trong các ô giá không đang gõ. Lần ghi sau của tab này mang theo thay đổi của tab kia, không đè mất.
   */
  U.nhanCaiDatTabKhac = function (chu) {
    let j = null;
    try { j = JSON.parse(chu); } catch (e) { return; }
    if (!j || typeof j !== 'object') return;
    const khoa_cu = !!(this.cd.nhan_vien && this.cd.nhan_vien.khoa);
    M.dongBoSau(this.cd, M.gopCaiDat(j));
    if (!!(this.cd.nhan_vien && this.cd.nhan_vien.khoa) !== khoa_cu) { this.lamMoiHet(); return; }
    const dang = this.sh && this.sh.activeElement;
    if (this.e.s && this.e.s.cd) Array.prototype.forEach.call(this.e.s.cd.querySelectorAll('input.so'), (i) => { if (i._lay && i !== dang) i.value = String(i._lay()).replace('.', ','); });
  };
  /** Dữ liệu dùng chung vừa đổi ở nơi khác (Trang vẽ riêng ↔ WindoorCraft): nạp lại, không đụng việc đang chạy */
  U.nhanKhoDoi = function (ds_k) {
    const self = this;
    (Array.isArray(ds_k) ? ds_k : [ds_k]).forEach((k) => {
      if (k === KHO.cd) { let v = null; try { v = G.localStorage.getItem(KHO.cd); } catch (e) { v = null; } if (v) self.nhanCaiDatTabKhac(v); }
      else if (k === KHO.ds) {
        if (self.lo || self.ban) return;
        self.ds = doc(KHO.ds, []) || [];
        if (self.sua && !self.timDong(self.sua)) self.sua = null;
        if (!self.host) return;
        self.demDs();
        if (self.the === 'ds') self.veDs(); else if (self.the === 've') self.veNut();
      } else if (k === KHO.tu_don) self.tu_don = doc(KHO.tu_don, []) || [];
      else if (k === KHO.ct) { if (self.host && self.the === 'cd' && !(self.sh && self.sh.activeElement)) self.dungCd(); }
      else if (k === KHO.he && self.rieng) { self._dau_he = null; if (self.host) self.napHeNhom(); }
    });
  };
  /** Bảng trên WindoorCraft: có cầu nối tiện ích bản mới thì mở được Trang vẽ riêng ở tab mới */
  U.coTrangRieng = function () {
    if (this.rieng) return false;
    try { return Number(G.document.documentElement.getAttribute('data-mnwd-cau') || 0) >= 2; } catch (e) { return false; }
  };
  U.moTrangRieng = function () { try { G.dispatchEvent(new G.CustomEvent('mnwd-mo-rieng')); } catch (e) { /* bỏ qua */ } };
  /**
   * Xem có bản mới trên GitHub không. Có thì tải sẵn mã (kiểm chữ ký) vào chỗ bộ nạp đọc (mnwd.ban_tai)
   * và hiện nút "Có bản mới" — bấm là tải lại trang dùng ngay, không phải chờ hay F5 hai lần.
   * Chỉ chạy khi tiện ích nạp qua bộ nạp tự cập nhật (bản Chrome).
   */
  U.xemBanMoi = async function () {
    this._xem_ban = Date.now();
    if (!G.__mnwd_nguon || typeof G.fetch !== 'function') return null;
    try {
      const r = await G.fetch(M.NGUON_BAN + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store', credentials: 'omit' });
      if (!r.ok) return null;
      const j = await r.json();
      if (!j || !j.ban || !j.chu_ky || !M.TEP_BAN_HOP_LE.test(String(j.tep || '')) || !M.moiHon(j.ban, M.PHIEN_BAN)) return null;
      const k = doc('mnwd.ban_tai', null);
      if (!(k && k.ban === j.ban && k.ma && k.chu_ky === j.chu_ky)) {
        const r2 = await G.fetch(j.tep, { cache: 'no-store', credentials: 'omit' });
        if (!r2.ok) return null;
        const ma = await r2.text();
        if (!(await M.dungChuKy(ma, j.chu_ky))) return null;
        ghi('mnwd.ban_tai', { ban: j.ban, ma: ma, chu_ky: j.chu_ky, ghi_chu: String(j.ghi_chu || ''), luc: Date.now() });
      }
      this.ban_moi = j.ban; this.ghi_chu_ban = String(j.ghi_chu || '');
      this.veBanMoi();
      return j.ban;
    } catch (e) { return null; }
  };
  U.veBanMoi = function () {
    const v = this.ban_moi || (G.__mnwd_ban_moi && M.moiHon(G.__mnwd_ban_moi, M.PHIEN_BAN) ? G.__mnwd_ban_moi : '');
    const b = this.e.ban_moi;
    if (!b) return;
    b.style.display = v ? '' : 'none';
    if (v) { b.textContent = '🔄 Có bản ' + v; b.title = 'Bấm để cập nhật lên bản ' + v + (this.ghi_chu_ban ? ' — ' + this.ghi_chu_ban : '') + '. Lưu bộ cửa đang vẽ trong WindoorCraft trước.'; }
  };
  U.capNhatNgay = function () {
    const v = this.ban_moi || G.__mnwd_ban_moi || '';
    if (G.confirm && !G.confirm('Cập nhật lên bản ' + v + '?\nTrang WindoorCraft sẽ tải lại — bộ cửa đang vẽ mà chưa bấm Lưu lại sẽ mất.')) return;
    G.location.reload();
  };
  U.batTat = function (mo) {
    this.mo = mo;
    this.e.bang.classList.toggle('an', !mo);
    this._hienNutMo();
    if (mo) { this.napHeNhom(); this.capNhatXem(); this.nhip(); this.rongDs(); }
  };
  /** Nút mở bảng nằm trên thanh trên cùng, luôn hiện ở mọi trang (chỉ ẩn ở trang In để không lọt vào bản in) */
  U._hienNutMo = function () {
    let trang_in = false;
    try {
      const goc = G.document && G.document.querySelector('#app');
      const ten = (goc && goc.__vue__ && goc.__vue__.$route && goc.__vue__.$route.name) || '';
      const p = (G.location && G.location.pathname) || '';
      trang_in = ten === 'printer' || /^\/printer\b/i.test(p);
    } catch (e) { trang_in = false; }
    this.e.nut_mo.style.display = !this.mo && !trang_in ? '' : 'none';
    if (trang_in && !this._da_gan_in) this.khoiDongTrangIn();
  };
  /** Tự động Việt hoá & thay Khung tên CTG WINDOWS & DOOR (Ctgdoors.vn) ngay trên trang /printer của WindoorCraft */
  U.vietHoaTatCaTrangIn = function (buoc) {
    if (!M.vietHoaDomTrangIn || !G.document) return 0;
    const cd = this.cd = M.gopCaiDat(doc(KHO.cd, this.cd || null));
    let dem = M.vietHoaDomTrangIn(G.document, cd, buoc);
    try {
      const dsFr = G.document.querySelectorAll('iframe');
      for (let i = 0; i < dsFr.length; i += 1) {
        const fr = dsFr[i];
        if (fr && fr.contentDocument && fr.contentDocument.body) dem += M.vietHoaDomTrangIn(fr.contentDocument, cd, true);
      }
    } catch (e) { /* iframe khác miền */ }
    if (this._nhan_bar_in) {
      const bg = Object.assign({}, M.CAI_DAT.bao_gia, cd.bao_gia || {});
      const kt = Object.assign({}, M.CAI_DAT.khung_ten, cd.khung_ten || {});
      this._nhan_bar_in.textContent = '✅ Khung tên: ' + (bg.cong_ty || 'CTG WINDOWS & DOOR') + ' (' + (kt.website || 'Ctgdoors.vn') + ')';
    }
    return dem;
  };
  U.khoiDongTrangIn = function () {
    if (this._da_gan_in || !G.document || !G.document.body) return;
    this._da_gan_in = true;
    const self = this;
    this.vietHoaTatCaTrangIn(true);
    // Thanh công cụ nổi nhỏ góc dưới phải (tự ẩn khi in giấy @media print)
    if (!G.document.getElementById('mnwd-bar-in-css')) {
      const st = G.document.createElement('style');
      st.id = 'mnwd-bar-in-css';
      st.textContent = '#mnwd-bar-in{position:fixed;right:14px;bottom:14px;z-index:2147483645;display:flex;align-items:center;gap:6px;background:#0a2540;color:#fff;padding:6px 10px;border-radius:8px;box-shadow:0 4px 16px rgba(10,37,64,.28);font:12px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}#mnwd-bar-in button{background:#1959b8;color:#fff;border:1px solid rgba(255,255,255,.24);border-radius:5px;padding:4px 8px;font:600 11.5px/1.2 inherit;cursor:pointer}#mnwd-bar-in button:hover{background:#2563eb}#mnwd-bar-in .nhan{font-weight:700;margin-right:2px}@media print{#mnwd-bar-in,#mnwd-host{display:none!important}}';
      (G.document.head || G.document.documentElement).appendChild(st);
    }
    const oLogo = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    oLogo.addEventListener('change', () => {
      const tep = oLogo.files && oLogo.files[0];
      if (!tep) return;
      const r = new FileReader();
      r.onload = () => {
        const dataUrl = String(r.result || '');
        if (!dataUrl) return;
        self.cd.khung_ten = Object.assign({}, M.CAI_DAT.khung_ten, self.cd.khung_ten || {}, { logo_url: dataUrl });
        ghi(KHO.cd, self.cd);
        self.vietHoaTatCaTrangIn(true);
      };
      r.readAsDataURL(tep);
    });
    const nhan = h('span', { class: 'nhan', text: '✅ Khung tên: CTG WINDOWS & DOOR (Ctgdoors.vn)' });
    this._nhan_bar_in = nhan;
    const bar = h('div', { id: 'mnwd-bar-in' }, [
      nhan,
      oLogo,
      h('button', { type: 'button', text: '🖼 Đổi Logo', title: 'Chọn ảnh Logo riêng của xưởng để thay vào khung tên', onclick: () => oLogo.click() }),
      h('button', { type: 'button', text: '✏ Sửa Khung tên', title: 'Sửa tên công ty, SĐT, địa chỉ, website, khách hàng', onclick: () => { self.batTat(true); self.doiThe('cd'); } }),
      this.ds && this.ds.length ? h('button', { type: 'button', style: 'background:#27ae60', text: '📄 Báo giá gửi khách (có hình)', title: 'Mở trang Báo giá A4 có hình vẽ từng bộ cửa để in / lưu PDF / gửi Zalo', onclick: () => self.moBaoGia() }) : null,
      this.ds && this.ds.length ? h('button', { type: 'button', text: '📐 Bản vẽ CAD riêng', title: 'Mở Bản vẽ Khung tên A4 Ngang chuẩn kỹ thuật', onclick: () => self.sanXuat('khung_ten') }) : null,
    ]);
    G.document.body.appendChild(bar);
    this._bar_in = bar;
    this.vietHoaTatCaTrangIn(true);
    // Theo dõi Stimulsoft render trang báo cáo bất đồng bộ hoặc khi chuyển mẫu bên trái
    if (typeof MutationObserver !== 'undefined') {
      this._ob_in = new MutationObserver((muts) => {
        for (let i = 0; i < muts.length; i += 1) {
          const t = muts[i].target;
          if (t && (t === self.host || t === self._bar_in || (self._bar_in && self._bar_in.contains(t)))) continue;
          if (self._hen_in) G.clearTimeout(self._hen_in);
          self._hen_in = G.setTimeout(() => { self._hen_in = null; self.vietHoaTatCaTrangIn(false); }, 90);
          break;
        }
      });
      this._ob_in.observe(G.document.body, { childList: true, subtree: true });
    }
    this._khi_truoc_in = () => self.vietHoaTatCaTrangIn(true);
    G.addEventListener('beforeprint', this._khi_truoc_in);
  };
  U.doiThe = function (t) {
    this.the = t;
    Array.prototype.forEach.call(this.e.the.children, (b) => b.classList.toggle('chon', b.getAttribute('data-the') === t));
    this.rongDs();
    for (const k in this.e.s) this.e.s[k].classList.toggle('hien', k === t);
    if (t === 'ds') this.veDs();
    if (t === 'cd') this.dungCd();
    if (t === 've') { this.napHeNhom(); this.capNhatXem(); }
  };
  /** Thẻ Danh sách: bảng rộng ~850px, ở bảng 1 cột sẽ bị cắt mất cột Lãi và các nút Vẽ / Sửa / Xoá → tự mở rộng (nút ◫ trên thẻ này tắt/bật lại). */
  U.rongDs = function () {
    const b = this.e.bang;
    const rong = this.the === 'ds' && this.ds_rong !== false;
    b.classList.toggle('rong-ds', rong);
    if (!rong) return;
    const r = b.getBoundingClientRect(), W = G.innerWidth || 1200;
    if (r.width && r.right > W - 4) b.style.left = Math.max(4, Math.round(W - r.width - 8)) + 'px';
  };
  U.datRong = function (rong, nho) {
    this.rong_bang = !!rong;
    this.e.bang.classList.toggle('haicot', this.rong_bang);
    if (nho) { const r = this.e.bang.getBoundingClientRect(); ghi(KHO.vt, { x: r.left, y: r.top, rong: this.rong_bang }); }
    if (this.e.xem) this.capNhatXem();
  };
  U._datViTri = function (x, y) {
    const b = this.e.bang;
    const W = G.innerWidth || 1200, H = G.innerHeight || 800;
    x = Math.max(0, Math.min(x, W - 120)); y = Math.max(0, Math.min(y, H - 40));
    b.style.left = x + 'px'; b.style.top = y + 'px';
  };
  U._keo = function () {
    const self = this, d = this.e.dau;
    let bd = null;
    d.addEventListener('mousedown', (ev) => {
      if (ev.target.tagName === 'BUTTON') return;
      const r = self.e.bang.getBoundingClientRect();
      bd = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
      ev.preventDefault();
    });
    G.addEventListener('mousemove', (ev) => { if (bd) self._datViTri(ev.clientX - bd.dx, ev.clientY - bd.dy); });
    G.addEventListener('mouseup', () => { if (bd) { const r = self.e.bang.getBoundingClientRect(); ghi(KHO.vt, { x: r.left, y: r.top, rong: self.rong_bang }); bd = null; } });
  };

  // ------------------------------------------------------------------ thanh trạng thái (đọc WindoorCraft mỗi 1,2 giây)
  U.nhip = function () {
    if (!this.host || !this.host.isConnected) return;
    this._hienNutMo();
    if (Date.now() - (this._xem_ban || 0) > 30 * 60000) this.xemBanMoi();
    if (G.__mnwd_ban_moi && !this.ban_moi) this.veBanMoi();
    if (this.e.nut_rieng) this.e.nut_rieng.style.display = this.coTrangRieng() ? '' : 'none';
    if (this.rieng) {
      this._he_wc = Number(doc(KHO.he_chon, 0)) || null; // hệ chọn gần nhất trên WindoorCraft
      this.e.chan.children[0].className = 'cham tot';
      let raw = '';
      try { raw = G.localStorage.getItem(KHO.ct) || ''; } catch (e) { raw = ''; }
      if (raw !== this._ct_raw) { this._ct_raw = raw; this._so_ct = Object.keys(this.thuVienCt().ds).length; }
      this.e.chan.children[1].textContent = 'Trang vẽ riêng — không cần WindoorCraft · ' + (this._so_ct || 0) + ' kiểu cửa đã học công thức';
      this.e.mo_tk.style.display = 'none';
      return;
    }
    let tt = null;
    try { tt = this.dr.sanSang().ok ? this.dr.trangThai() : null; } catch (e) { tt = null; }
    this.tt = tt;
    if (tt && tt.he_nhom && tt.he_nhom.id) { // dòng "giữ hệ đang chọn" dùng hệ này khi tra công thức — nhớ cho Trang vẽ riêng
      this._he_wc = Number(tt.he_nhom.id);
      if (this._he_wc !== this._he_wc_luu) { this._he_wc_luu = this._he_wc; if (Number(doc(KHO.he_chon, 0)) !== this._he_wc) ghi(KHO.he_chon, this._he_wc); }
    }
    const cham = this.e.chan.children[0], chu = this.e.chan.children[1];
    this.e.mo_tk.style.display = tt ? 'none' : '';
    if (!tt) {
      cham.className = 'cham xau';
      let ly = 'Chưa mở trang Thiết kế của WindoorCraft';
      try { ly = this.dr.sanSang().ly_do || ly; } catch (e) { /* giữ câu mặc định */ }
      chu.textContent = ly;
    } else {
      cham.className = 'cham tot';
      const p = [];
      p.push(tt.he_nhom && tt.he_nhom.ten ? tt.he_nhom.ten : 'Chưa chọn hệ nhôm');
      if (tt.ma_don) p.push('Đơn #' + tt.ma_don);
      p.push(tt.trong ? 'bản vẽ trống' : (tt.ma_bo ? 'bộ ' + (tt.ky_hieu || '') + ' đã lưu' : 'bộ ' + (tt.ky_hieu || '') + ' chưa lưu'));
      chu.textContent = p.join(' · ');
      chu.title = chu.textContent;
      // người dùng tự bấm "Lưu lại" → đánh dấu dòng danh sách đang mở (hoặc vừa thêm & vẽ ở Vẽ nhanh) là đã lưu
      if (!this.lo && tt.ma_bo && !this.ban) {
        let d = this.dang_mo ? this.timDong(this.dang_mo) : null;
        if (d && d.trang_thai === 'da_ve') {
          d.trang_thai = 'da_luu'; d.ma_bo = tt.ma_bo; d.ma_don = tt.ma_don;
          this.luuDs(); if (this.the === 'ds') this.veDs(); this.demDs();
          this.dang_mo = null;
        } else if (this._vua_them_id) {
          const dv = this.timDong(this._vua_them_id);
          const cu0 = this._tt_cu;
          if (dv && dv.trang_thai !== 'da_luu' && cu0 && tt.ma_bo !== cu0.ma_bo && String((dv.cau_hinh && dv.cau_hinh.ky_hieu) || '').toUpperCase() === String(tt.ky_hieu || '').toUpperCase()) {
            dv.trang_thai = 'da_luu'; dv.ma_bo = tt.ma_bo; dv.ma_don = tt.ma_don;
            this.luuDs(); if (this.the === 'ds') this.veDs(); if (this.the === 've') this.veNut(); this.demDs();
            this._vua_them_id = null;
          }
        }
      }
      // lưu xong WindoorCraft tự canh bản vẽ về giữa màn hình (dưới bảng này) → đưa ra chỗ trống lần nữa
      const cu = this._tt_cu;
      if (cu && !this.lo && !this.ban && !tt.trong && !tt.dang_luu && (cu.dang_luu || (tt.ma_bo && tt.ma_bo !== cu.ma_bo))) this.duaRaChoTrong();
      const so_bo_wc = tt.ma_don ? this.dr.dsBoCuaDon(tt.ma_don).length : 0;
      const doi_don_wc = cu && (cu.ma_don !== tt.ma_don || cu.so_bo_wc !== so_bo_wc);
      this._tt_cu = { dang_luu: !!tt.dang_luu, ma_bo: tt.ma_bo, ma_don: tt.ma_don, so_bo_wc: so_bo_wc };
      if (doi_don_wc && this.mo && this.the === 'ds' && !this.lo && !this.ban && !this.hoi && !this._them_lo && !this._dan) this.veDs();
    }
    if (this.mo && this.the === 've' && tt && !tt.dang_tai) this.napHeNhom(); // danh mục đổi (tải xong, đổi tài khoản) thì ô chọn đổi theo
    if (this.mo && this.the === 've' && tt && !tt.dang_tai) { const truoc = this._dau_kinh; this.napKinh(); if (truoc !== this._dau_kinh && this.f.kinh) this.capNhatXem(); }
  };

  // ------------------------------------------------------------------ THẺ VẼ NHANH
  U.dungVe = function () {
    const self = this, e = this.e;
    let s = this.e.s.ve;
    s.textContent = '';
    const cot_trai = h('div', { class: 'cot-trai' }), cot_phai = h('div', { class: 'cot-phai' });
    const goc_s = s;
    goc_s.appendChild(h('div', { class: 'hai' }, [cot_trai, cot_phai]));
    s = cot_trai; // các ô nhập nằm cột trái; hình xem trước + nút nằm cột phải
    const o = (id, tt) => { const i = h('input', Object.assign({ type: 'text', autocomplete: 'off', spellcheck: 'false' }, tt || {})); e[id] = i; i.addEventListener('input', () => self.docForm()); return i; };
    const chon = (id, ds, tt) => { const c = h('select', tt || {}, ds.map((x) => h('option', { value: x[0], text: x[1] }))); e[id] = c; c.addEventListener('change', () => self.docForm(true)); return c; };
    const khoa = (id, ds) => { const k = h('span', { class: 'khoa' }, ds.map((x) => h('button', { type: 'button', 'data-v': x[0], text: x[1], onclick: () => { self._datKhoa(id, x[0]); self.docForm(true); } }))); e[id] = k; return k; };

    // mẫu
    e.nhom = h('div', { class: 'nhom' });
    e.luoi = h('div', { class: 'luoi' });
    s.appendChild(h('h4', { text: '1. Chọn mẫu cửa' }));
    s.appendChild(e.nhom); s.appendChild(e.luoi);

    // kích thước
    s.appendChild(h('h4', { text: '2. Kích thước & Cấu tạo chính' }));
    s.appendChild(h('div', { class: 'hang' }, [
      h('label', { text: 'Rộng × Cao' }), h('span', { class: 'vua' }, [o('rong', { class: 'so', inputmode: 'decimal', placeholder: 'rộng' })]), h('span', { class: 'nhan', text: '×' }),
      h('span', { class: 'vua' }, [o('cao', { class: 'so', inputmode: 'decimal', placeholder: 'cao' })]), h('span', { class: 'gian' }), khoa('kieu_so', [['phu_bi', 'Phủ bì'], ['o_cho', 'Ô chờ']]),
    ]));
    e.goi_kt_mau = h('div', { class: 'dai-chip-kt' });
    s.appendChild(e.goi_kt_mau);
    e.khe = h('div', { class: 'nho2', style: 'margin:-2px 0 6px 80px' });
    s.appendChild(e.khe);

    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Hình thái' }), khoa('hinh_thai', [['mau', 'Theo mẫu'], ['tu_do', 'Tự chia ô']])]));
    e.tudo = h('div', { class: 'tudo', style: 'display:none' });
    s.appendChild(e.tudo);
    const vung_s = e.vung_mau = h('div');
    s.appendChild(vung_s);
    const s_goc = s;
    s = vung_s;
    e.h_chinh = h('div', { class: 'hang' }, [
      h('label', { text: 'Phần chính' }),
      h('span', { class: 'o' }, [chon('c_kieu', M.KIEU_CHINH.map((k) => [k, M.KIEU[k]]))]),
      e.b_so = h('span', { class: 'hang', style: 'margin:0;flex:none' }, [h('span', { class: 'nhan', text: 'số ô' }), h('span', { class: 'hep', style: 'width:42px' }, [o('c_so', { class: 'so', inputmode: 'numeric' })])]),
      e.b_huong = h('span', { style: 'flex:none;width:96px' }, [chon('c_huong', [['doi_xung', 'Lề đối xứng'], ['trai', 'Lề trái'], ['phai', 'Lề phải']])]),
      e.b_canh = h('span', { class: 'hang', style: 'margin:0;flex:none' }, [h('span', { class: 'nhan', text: 'số cánh' }), h('span', { class: 'hep', style: 'width:42px' }, [o('c_canh', { class: 'so', inputmode: 'numeric' })])]),
      e.b_xep = h('span', { class: 'hang', style: 'margin:0;flex:none' }, [h('span', { class: 'nhan', text: 'trái' }), h('span', { style: 'width:36px' }, [o('c_xt', { class: 'so', inputmode: 'numeric' })]), h('span', { class: 'nhan', text: '+ phải' }), h('span', { style: 'width:36px' }, [o('c_xp', { class: 'so', inputmode: 'numeric' })])]),
    ]);
    s.appendChild(e.h_chinh);
    s.appendChild(h('div', { class: 'hang' }, [
      e.l_tren = h('label', { text: 'Ô thoáng' }), h('span', { class: 'hep' }, [o('t_cao', { class: 'so', inputmode: 'decimal', placeholder: 'cao' })]),
      h('span', { style: 'flex:none;width:70px' }, [chon('t_kieu', [['fix', 'Fix'], ['hat', 'Hất']])]),
      h('span', { class: 'nhan', text: 'số ô' }), h('span', { style: 'flex:none;width:42px' }, [o('t_so', { class: 'so', inputmode: 'numeric', title: '0 = chia theo các đố đứng bên dưới' })]),
      e.t_goi = h('span', { class: 'nho2 o' }),
    ]));
    s = s_goc;

    // hệ nhôm + thông tin đơn (ngắn gọn, tối giản)
    s.appendChild(h('h4', { text: '3. Hệ nhôm & Ký hiệu cửa' }));
    e.dong_he = h('select', { onchange: () => self.doiDong(e.dong_he.value) });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Hệ nhôm' }), h('span', { class: 'o' }, [e.dong_he])]));
    e.he_chu = h('span'); e.nut_loai = h('button', { class: 'lien', type: 'button', text: 'đổi loại', title: 'Chọn đúng loại thanh khác trong danh mục WindoorCraft', onclick: () => { self._mo_loai = !self._mo_loai; self.veHeNhom(); } });
    e.he_goi = h('div', { class: 'nho2', style: 'margin:-2px 0 6px 80px' }, [e.he_chu, e.nut_loai]);
    s.appendChild(e.he_goi);
    e.h_loai = h('div', { class: 'hang', style: 'display:none' }, [h('label', { text: 'Loại thanh' }), h('span', { class: 'o' }, [chon('he_nhom', [['', 'Theo hệ đang mở trong phần mềm']])])]);
    s.appendChild(e.h_loai);
    e.he_nhom.addEventListener('change', () => { self._bao_dong = ''; self.veHeNhom(); });
    s.appendChild(h('div', { class: 'hang' }, [
      h('label', { text: 'Ký hiệu' }), h('span', { class: 'hep' }, [o('ky_hieu', { placeholder: 'D1' })]),
      h('span', { class: 'nhan', text: 'SL' }), h('span', { style: 'flex:none;width:42px' }, [o('so_luong', { class: 'so', inputmode: 'numeric' })]),
      h('span', { class: 'nhan', text: 'Vị trí' }), h('span', { class: 'o' }, [o('vi_tri', { placeholder: 'Phòng khách…' })]),
    ]));
    s.appendChild(h('div', { class: 'dai-chip-vt' }, ['Mặt tiền', 'Phòng khách', 'Phòng ngủ', 'WC', 'Bếp', 'Ban công', 'Tầng 1', 'Tầng 2'].map((vt) => h('button', {
      type: 'button',
      class: 'chip-vt',
      text: vt,
      title: 'Bấm để điền nhanh vị trí: ' + vt,
      onclick: () => {
        const ht = String(e.vi_tri.value || '').trim();
        if (/^Tầng\s*\d+/i.test(vt)) {
          e.vi_tri.value = ht && !/^Tầng/i.test(ht) ? (vt + ' - ' + ht) : vt;
        } else {
          const m_tg = ht.match(/^(Tầng\s*\d+)\s*[-–]?\s*/i);
          e.vi_tri.value = m_tg ? (m_tg[1] + ' - ' + vt) : vt;
        }
        self.docForm();
      },
    }))));
    const nhanEnterVe = (ev) => {
      if (ev.key === 'Enter' && !self.ban && !self.lo) {
        ev.preventDefault();
        self.docForm();
        if (self.sua) self.capNhatDong();
        else self.themVaoDs();
      }
    };
    e.ds_kinh = h('datalist', { id: 'mnwd-ds-kinh' });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Kính' }), h('span', { class: 'o' }, [o('kinh', { placeholder: 'Mặc định theo hệ nhôm', list: 'mnwd-ds-kinh', title: 'Gõ vài chữ hoặc bấm nút chọn nhanh bên dưới để chọn loại kính' })]), e.ds_kinh]));
    [e.rong, e.cao, e.ky_hieu, e.so_luong, e.vi_tri, e.kinh].forEach((inp) => { if (inp) inp.addEventListener('keydown', nhanEnterVe); });
    const DS_KINH_NHANH = [
      ['', 'Mặc định'],
      ['Kính dán an toàn 6.38mm', '6.38 An toàn'],
      ['Kính dán an toàn 8.38mm', '8.38 An toàn'],
      ['Kính cường lực 8mm', '8 Cường lực'],
      ['Kính cường lực 10mm', '10 Cường lực'],
      ['Kính hộp 5-9-5mm', 'Kính hộp'],
      ['Kính hộp cường lực 5-9-5mm', 'Hộp cường lực'],
      ['Kính hộp nan hoa 5-9-5mm', 'Hộp nan hoa'],
      ['Kính mờ 6.38mm', 'Kính mờ WC'],
    ];
    e.dai_chip_kinh = h('div', { class: 'dai-chip-kinh' }, DS_KINH_NHANH.map((ki) => h('button', {
      type: 'button',
      class: 'chip-kinh',
      'data-kinh': ki[0],
      text: ki[1],
      title: ki[0] ? '1-Click chọn nhanh: ' + ki[0] : 'Dùng loại kính mặc định của hệ nhôm',
      onclick: () => {
        e.kinh.value = ki[0];
        self.docForm();
      },
    })));
    s.appendChild(e.dai_chip_kinh);

    // gom toàn bộ tuỳ chọn ít dùng vào 1 hộp đóng gọn
    e.nang_cao = h('details', null, [
      h('summary', { text: '⚙️ Tuỳ chỉnh thêm (vách bên, ô dưới, khung, ghi chú)' }),
      h('div', { class: 'trong' }, [
        h('div', { class: 'hang' }, [h('label', { text: 'Loại' }), khoa('loai', [['cua_di', 'Cửa đi'], ['cua_so', 'Cửa sổ'], ['vach', 'Vách kính']])]),
        h('div', { class: 'hang' }, [
          h('label', { text: 'Vách trái' }), h('span', { class: 'hep' }, [o('l_rong', { class: 'so', inputmode: 'decimal', placeholder: 'rộng' })]),
          h('span', { style: 'flex:none;width:70px' }, [chon('l_kieu', [['fix', 'Fix'], ['quay', 'Quay'], ['hat', 'Hất']])]),
          h('span', { class: 'nhan', text: 'phải' }), h('span', { class: 'hep' }, [o('r_rong', { class: 'so', inputmode: 'decimal', placeholder: 'rộng' })]),
          h('span', { style: 'flex:none;width:70px' }, [chon('r_kieu', [['fix', 'Fix'], ['quay', 'Quay'], ['hat', 'Hất']])]),
        ]),
        h('div', { class: 'hang' }, [
          h('label', { text: 'Ô dưới' }), h('span', { class: 'hep' }, [o('d_cao', { class: 'so', inputmode: 'decimal', placeholder: 'cao' })]),
          h('span', { class: 'nhan', text: 'số ô' }), h('span', { style: 'flex:none;width:42px' }, [o('d_so', { class: 'so', inputmode: 'numeric', title: '0 = chia theo các đố đứng bên trên' })]),
          h('span', { class: 'nho2 o', text: 'Tính tới tim đố' }),
        ]),
        h('div', { class: 'hang' }, [h('label', { text: 'Đố suốt' }), khoa('do_suot', [['ngang', 'Đố ngang suốt'], ['dung', 'Đố đứng suốt']])]),
        h('div', { class: 'hang' }, [h('label', { text: 'Khung' }), khoa('khung', [['tu_dong', 'Tự động'], ['4_canh', '4 cạnh'], ['3_canh', '3 cạnh']])]),
        h('div', { class: 'hang' }, [h('label', { text: 'Chiều mở' }), khoa('mo', [['mac_dinh', 'Theo hệ nhôm'], ['ngoai', 'Ra ngoài'], ['trong', 'Vào trong']])]),
        e.h_lua = h('div', { class: 'hang' }, [h('label', { text: 'Kiểu lùa' }), h('span', { class: 'o' }, [chon('lua_kieu', [['', 'Tự chọn theo số cánh']])])]),
        h('div', { class: 'hang' }, [h('label', { text: 'Ghi chú' }), h('span', { class: 'o' }, [o('ghi_chu', { placeholder: 'Ghi chú riêng cho bộ cửa này…' })])]),
      ]),
    ]);
    s.appendChild(e.nang_cao);

    // xem trước trực quan bên phải: điền thẳng kích thước trên khung + chọn ngay Phụ kiện & Chiều mở dưới hình
    e.xem_svg = h('div', { class: 'xem-svg', style: 'cursor:pointer', title: '💡 Bấm vào hình cửa để đổi nhanh Chiều mở (Mở ra ngoài ↔ Mở vào trong / Đổi tay bản lề)' });
    e.xem_svg.addEventListener('click', () => {
      if (self.f.tu_do) return;
      const k = self.f.chinh && self.f.chinh.kieu;
      if (k === 'quay' && Number(self.f.chinh.so) === 1) {
        const hg = self.f.chinh.huong === 'phai' ? 'phai' : 'trai';
        const mo = self.f.mo === 'trong' ? 'trong' : 'ngoai';
        if (hg === 'trai' && mo === 'ngoai') { e.c_huong.value = 'phai'; self._datKhoa('mo', 'ngoai'); }
        else if (hg === 'phai' && mo === 'ngoai') { e.c_huong.value = 'trai'; self._datKhoa('mo', 'trong'); }
        else if (hg === 'trai' && mo === 'trong') { e.c_huong.value = 'phai'; self._datKhoa('mo', 'trong'); }
        else { e.c_huong.value = 'trai'; self._datKhoa('mo', 'ngoai'); }
      } else {
        const tiep = self.f.mo === 'trong' ? 'ngoai' : 'trong';
        self._datKhoa('mo', tiep);
      }
      if (e.mo_nhanh) e.mo_nhanh.value = self._layKhoa('mo');
      self.docForm(true);
    });
    e.kt_rong = h('input', { type: 'text', class: 'o-kt-khung kt-ngang', inputmode: 'decimal', placeholder: 'Rộng', title: 'Điền thẳng Chiều Rộng (mm) trên đỉnh khung cửa', oninput: () => { e.rong.value = e.kt_rong.value; self._da_go_kt = true; self.docForm(); } });
    e.kt_cao = h('input', { type: 'text', class: 'o-kt-khung kt-dung', inputmode: 'decimal', placeholder: 'Cao', title: 'Điền thẳng Chiều Cao (mm) bên cạnh khung cửa', oninput: () => { e.cao.value = e.kt_cao.value; self._da_go_kt = true; self.docForm(); } });
    e.kt_tren = h('input', { type: 'text', class: 'o-kt-khung kt-tren', inputmode: 'decimal', placeholder: '+Ô trên', title: 'Điền thẳng Chiều cao Ô thoáng / Ô trên (mm) — gõ 0 để bỏ ô thoáng', oninput: () => { e.t_cao.value = e.kt_tren.value; self.docForm(); } });
    e.xem_stage = h('div', { class: 'xem-stage' }, [e.xem_svg, e.kt_rong, e.kt_cao, e.kt_tren]);

    e.nut_othoang_xem = h('button', {
      type: 'button',
      class: 'nut-ot-xem',
      title: 'Bấm 1 chạm để Bật / Tắt Ô thoáng trên mà không cần đổi mẫu cửa',
      text: '⊞ +Ô thoáng',
      onclick: () => {
        if (self.f.tu_do) return;
        const cao_ht = Number(self.f.tren && self.f.tren.cao) || 0;
        if (cao_ht > 0) {
          self._cao_tren_cu = cao_ht;
          e.t_cao.value = '0';
        } else {
          const cao_moi = self._cao_tren_cu > 0 ? self._cao_tren_cu : (self.f.loai === 'cua_so' ? 400 : 450);
          e.t_cao.value = String(cao_moi);
        }
        self.docForm(true);
      },
    });
    e.thanh_mau_xem = h('div', { class: 'thanh-mau-xem' }, [
      h('span', { class: 'ds-cham-mau' }, [
        h('span', { style: 'font-size:11px;font-weight:700;color:#334155;margin-right:2px', text: '🎨 Màu nhôm:' }),
      ].concat((M.BANG_MAU_NHOM || []).map((m) => h('button', {
        type: 'button',
        class: 'cham-mau-xem',
        'data-mau': m.ma,
        title: 'Đổi màu nhôm: ' + m.ten,
        style: 'background:' + m.khung,
        onclick: () => {
          self.f.mau_nhom = m.ma;
          self.cd.mau_nhom_md = m.ma;
          ghi(KHO.cd, self.cd);
          ghi(KHO.f, self.f);
          self.capNhatXem();
        },
      })))),
      h('span', { style: 'display:flex;align-items:center;gap:4px' }, [
        e.nut_othoang_xem,
        h('button', { type: 'button', class: 'nut-3d-xem', title: 'Mở Phòng Trưng Bày 3D để bấm Đóng/Mở thử cánh cửa và Ướm thử cửa lên ảnh chụp nhà thật', text: '🏠 Mở thử 3D & Ướm ảnh', onclick: () => self.moPhoiCanh3D([self.f]) }),
      ]),
    ]);
    e.thanh_pk_xem = h('div', { class: 'thanh-pk-xem' }, [
      chon('hang_pk', [['THEO_DON', '🔑 Hãng PK: Theo đơn']].concat((M.HANG_PK || []).map((x) => [x.ma, '🔑 ' + x.ngan + ' (' + x.phan_khuc.split(' ')[0] + ')'])), { title: 'Chọn hãng phụ kiện (Kinlong / 3H / Draho / Bogo / Cmech)' }),
      chon('kieu_khoa', Array.isArray(M.KIEU_KHOA) ? M.KIEU_KHOA : Object.keys(M.KIEU_KHOA || { tu_dong: 'Tự động theo loại cửa' }).map((k) => [k, M.KIEU_KHOA[k]]), { title: 'Chọn loại khoá cho bộ cửa này' }),
      (e.mo_nhanh = h('select', { title: 'Chọn chiều mở cửa: Mở ra ngoài (nét đứt) hoặc Mở vào trong (nét liền)', onchange: () => { self._datKhoa('mo', e.mo_nhanh.value); self.docForm(true); } }, [
        h('option', { value: 'mac_dinh', text: '↗ Mở ngoài (mặc định)' }),
        h('option', { value: 'ngoai', text: '↗ Mở ra ngoài' }),
        h('option', { value: 'trong', text: '↙ Mở vào trong' }),
      ])),
    ]);
    e.xem_chan = h('div', { class: 'xem-chan' });
    e.xem = h('div', { class: 'xem' }, [e.xem_stage, e.thanh_mau_xem, e.thanh_pk_xem, e.xem_chan]);
    e.xem.addEventListener('click', (ev) => {
      const r = ev.target && ev.target.closest ? ev.target.closest('[data-o]') : null;
      if (!r || !self.f.tu_do || !self.kh) return;
      const o = self.kh.o[Number(r.getAttribute('data-o'))];
      if (o && o.duong) { self.chon_o = o.duong.slice(); self.capNhatXem(); }
    });
    e.tb = h('div');
    e.viec = h('div', { class: 'viec' });
    e.kq = h('div');
    e.lo_nhanh = h('div');
    cot_phai.appendChild(e.xem); cot_phai.appendChild(e.tb); cot_phai.appendChild(e.viec); cot_phai.appendChild(e.kq); cot_phai.appendChild(e.lo_nhanh);

    this.veNhomMau();
    this.dienForm();
    this.veNut();
  };
  U._datKhoa = function (id, v) { Array.prototype.forEach.call(this.e[id].children, (b) => b.classList.toggle('chon', b.getAttribute('data-v') === v)); this.e[id].setAttribute('data-v', v); };
  U._layKhoa = function (id) { return this.e[id].getAttribute('data-v'); };

  U.dsMau = function () { return (this.cd.mau_rieng || []).concat(M.MAU); };
  U.veNhomMau = function () {
    const self = this, e = this.e;
    e.nhom.textContent = '';
    const nh = M.NHOM_MAU.slice();
    if ((this.cd.mau_rieng || []).length) nh.unshift({ ma: 'rieng', ten: 'Mẫu của xưởng' });
    if (!nh.some((n) => n.ma === this.nhom)) this.nhom = nh[0].ma;
    nh.forEach((n) => e.nhom.appendChild(h('button', { type: 'button', class: n.ma === self.nhom ? 'chon' : '', text: n.ten, onclick: () => { self.nhom = n.ma; self.veNhomMau(); } })));
    e.luoi.textContent = '';
    const ds = this.nhom === 'rieng' ? (this.cd.mau_rieng || []) : M.MAU.filter((x) => x.nhom === this.nhom);
    ds.forEach((x) => {
      const k = M.tinh(M.apMau({}, x, self.cd), { khung: 45, do: 38 }, { chia_deu: 'tim' });
      const b = h('button', { type: 'button', class: 'mau' + (self.f.ma_mau === x.ma ? ' chon' : ''), title: x.ma + ' — ' + x.ten, 'data-ma': x.ma, onclick: () => self.chonMau(x) }, [
        h('div', { class: 'h', html: M.veSvg(k, { rong: 84, cao_max: 46, co_kt: false }) }),
        h('div', { class: 't', html: '<b>' + esc(x.ma) + '</b> ' + esc(x.ten.replace(/^Cửa (đi|sổ) /, '').replace(/^Vách kính /, '')) }),
      ]);
      e.luoi.appendChild(b);
    });
  };
  U.chonMau = function (x) {
    const giu = !!(this.f.rong && this.f.cao && this._da_go_kt);
    const cu = this.f;
    this.f = M.apMau(cu, x, this.cd, giu);
    this.f.kieu_so = cu.kieu_so;
    this.f.he_nhom = this.heCo(this.cd.he_nhom_theo_mau[x.ma] || this.heTheoDongDung(x), x) || null;
    this._bao_dong = ''; this._mo_loai = false;
    this.sua = this.sua; // vẫn đang sửa dòng (nếu có)
    this.kq = null; this.hoi = null;
    this.dienForm();
    Array.prototype.forEach.call(this.e.luoi.children, (b) => b.classList.toggle('chon', b.getAttribute('data-ma') === x.ma));
  };

  /** Đổ this.f lên các ô nhập */
  U.dienForm = function () {
    const e = this.e, f = this.f, so = (v) => (v ? M.ghi(v) : '');
    e.rong.value = so(f.rong); e.cao.value = so(f.cao);
    this._datKhoa('kieu_so', f.kieu_so); this._datKhoa('loai', f.loai);
    e.c_kieu.value = f.chinh.kieu; e.c_so.value = f.chinh.so; e.c_huong.value = f.chinh.huong; e.c_canh.value = f.chinh.canh; e.c_xt.value = f.chinh.xep_trai; e.c_xp.value = f.chinh.xep_phai;
    e.t_cao.value = so(f.tren.cao); e.t_kieu.value = f.tren.kieu; e.t_so.value = f.tren.so;
    e.l_rong.value = so(f.trai.rong); e.l_kieu.value = f.trai.kieu; e.r_rong.value = so(f.phai.rong); e.r_kieu.value = f.phai.kieu;
    e.d_cao.value = so(f.duoi.cao); e.d_so.value = f.duoi.so;
    this._datKhoa('do_suot', f.do_suot); this._datKhoa('khung', f.khung); this._datKhoa('mo', f.mo);
    if (e.mo_nhanh) e.mo_nhanh.value = f.mo || 'mac_dinh';
    this._datKhoa('hinh_thai', f.tu_do ? 'tu_do' : 'mau');
    e.ky_hieu.value = f.ky_hieu; e.so_luong.value = f.so_luong; e.vi_tri.value = f.vi_tri; e.ghi_chu.value = f.ghi_chu; e.kinh.value = f.kinh || '';
    if (e.kieu_khoa) e.kieu_khoa.value = f.kieu_khoa || 'tu_dong';
    if (e.hang_pk) e.hang_pk.value = f.hang_pk || 'THEO_DON';
    this.napHeNhom(); this.napKieuLua(); this.napKinh();
    e.he_nhom.value = f.he_nhom ? String(f.he_nhom) : '';
    if (f.he_nhom && e.he_nhom.value !== String(f.he_nhom)) e.he_nhom.value = '';
    e.lua_kieu.value = f.chinh.lua_kieu === null ? '' : String(f.chinh.lua_kieu);
    this.veGoiYKtMau();
    this.capNhatXem();
  };
  /** Hiển thị dải nút 1-Click chọn kích thước chuẩn số Đỏ Lỗ Ban theo từng mẫu cửa */
  U.veGoiYKtMau = function () {
    const e = this.e, self = this;
    if (!e || !e.goi_kt_mau || typeof M.layKtGoiY !== 'function') return;
    e.goi_kt_mau.textContent = '';
    const ds = M.layKtGoiY(this.f && this.f.ma_mau);
    if (!ds || !ds.length) return;
    e.goi_kt_mau.appendChild(h('span', { class: 'nho2', style: 'font-weight:700;color:#991b1b', text: '★ KT chuẩn:' }));
    ds.forEach((g) => {
      const tr = Number(g.tren || g.t || 0);
      const vt_goi = g.vt || '';
      const dang_chon = Number(this.f.rong) === g.r && Number(this.f.cao) === g.c;
      e.goi_kt_mau.appendChild(h('button', {
        type: 'button',
        class: 'chip-kt' + (dang_chon ? ' chon' : ''),
        text: g.nhan || (g.r + '×' + g.c + (tr > 0 ? '+' + tr : '')),
        title: (vt_goi ? vt_goi + ' — ' : '') + 'Bấm để điền ngay Rộng ' + g.r + ' × Cao ' + g.c + (tr > 0 ? ' (ô thoáng ' + tr + 'mm)' : '') + ' chuẩn Lỗ Ban',
        onclick: () => {
          e.rong.value = String(g.r);
          e.cao.value = String(g.c);
          if (tr > 0) e.t_cao.value = String(tr);
          if (vt_goi && !String(e.vi_tri.value || '').trim()) e.vi_tri.value = vt_goi;
          self._da_go_kt = true;
          self.docForm();
          self.veGoiYKtMau();
        },
      }));
    });
  };
  /** Đọc các ô nhập về this.f; `cau_truc` = vừa đổi một lựa chọn làm thay đổi ô nào hiện / ẩn */
  U.docForm = function (cau_truc) {
    const e = this.e, cu = this.f;
    if (document.activeElement === this.host && this.sh.activeElement && (this.sh.activeElement === e.rong || this.sh.activeElement === e.cao || this.sh.activeElement === e.kt_rong || this.sh.activeElement === e.kt_cao)) this._da_go_kt = true;
    const v = {
      ky_hieu: e.ky_hieu.value, so_luong: e.so_luong.value, vi_tri: e.vi_tri.value, ghi_chu: e.ghi_chu.value, kinh: e.kinh.value,
      kieu_khoa: e.kieu_khoa ? e.kieu_khoa.value : (cu.kieu_khoa || 'tu_dong'),
      hang_pk: e.hang_pk ? e.hang_pk.value : (cu.hang_pk || 'THEO_DON'),
      mau_nhom: cu.mau_nhom || 'xam_da',
      ma_mau: cu.ma_mau, ten: cu.ten, loai: this._layKhoa('loai'),
      rong: e.rong.value, cao: e.cao.value, kieu_so: this._layKhoa('kieu_so'),
      khung: this._layKhoa('khung'), mo: this._layKhoa('mo'), do_suot: this._layKhoa('do_suot'),
      tren: { cao: e.t_cao.value, kieu: e.t_kieu.value, so: e.t_so.value === '' ? 1 : e.t_so.value },
      duoi: { cao: e.d_cao.value, kieu: 'fix', so: e.d_so.value === '' ? 1 : e.d_so.value },
      trai: { rong: e.l_rong.value, kieu: e.l_kieu.value }, phai: { rong: e.r_rong.value, kieu: e.r_kieu.value },
      chinh: { kieu: e.c_kieu.value, so: e.c_so.value, huong: e.c_huong.value, canh: e.c_canh.value, xep_trai: e.c_xt.value, xep_phai: e.c_xp.value, lua_kieu: e.lua_kieu.value },
      he_nhom: e.he_nhom.value || (!this._da_nap_he && cu.he_nhom ? cu.he_nhom : ''), he_nhom_ten: e.he_nhom.value ? (e.he_nhom.options[e.he_nhom.selectedIndex] || {}).text : '',
      // tự chia ô: giữ cây đang sửa; vừa bật thì đổi bố cục theo mẫu đang có sang cây (không mất hình đang làm)
      tu_do: this._layKhoa('hinh_thai') === 'tu_do' ? (cu.tu_do || M.sangCay(cu)) : null,
    };
    // khe hở theo loại (đổi loại → lấy lại khe mặc định của loại đó)
    const khe = (this.cd.khe && this.cd.khe[v.loai]) || { rong: 0, cao: 0 };
    v.khe_rong = khe.rong; v.khe_cao = khe.cao;
    this.f = M.chuanHoa(v, this.cd);
    if (cau_truc && cu.chinh.canh !== this.f.chinh.canh) this.f.chinh.lua_kieu = null;
    ghi(KHO.f, this.f);
    if (cau_truc) { this.napKieuLua(); this.kq = null; this.hoi = null; }
    this.capNhatXem();
  };

  /**
   * Bảng "Hệ nhôm theo mẫu" vừa đổi → ô Hệ nhôm của form (đang mở đúng mẫu đó) lấy theo, để Vẽ nhanh và Danh sách dùng cùng một hệ.
   * `de` = false: chỉ điền khi form đang để "giữ hệ đang chọn" (không đè lựa chọn người dùng đã bấm).
   */
  U.apHeTheoMau = function (ma, de) {
    const f = this.f, e = this.e;
    if (!f || !f.ma_mau || this.sua || (ma && f.ma_mau !== ma)) return;
    const he = this.cd.he_nhom_theo_mau[f.ma_mau] || null;
    if (!de && (f.he_nhom || !he)) return;
    f.he_nhom = he;
    ghi(KHO.f, f);
    if (e.he_nhom) { e.he_nhom.value = he ? String(he) : ''; if (e.he_nhom.selectedIndex < 0) e.he_nhom.value = ''; }
    this.capNhatXem();
  };
  /** Mẫu của một cấu hình (mẫu đã bỏ hoặc hình tự do thì đoán theo kiểu cửa đang có) */
  U.mauCuaF = function (f) { return (f.ma_mau && M.timMau(f.ma_mau, this.cd.mau_rieng)) || { ma: '', nhom: f.loai, cau_hinh: f }; };
  U.heTheoDongDung = function (mau) { return this.cd.dong_he && this.he ? M.heTheoDong(mau, this.he, this.cd.dong_he) || M.goiYHeNhom(mau, this.he) : null; };
  /** Hệ `id` có trong tài khoản đang mở không; không có thì lấy hệ cùng tên → cùng dòng → hợp mẫu (đổi tài khoản là mã hệ đổi theo) */
  U.heCo = function (id, mau, ten) {
    const ds = this.he || [], co = (i) => i && ds.some((p) => Number(p.id) === Number(i));
    if (!id || this.rieng || !ds.length || co(id)) return id;
    ten = ten || (this._ten_he_cu || {})[id] || '';
    const gon = (s) => M.boDau(s).replace(/[^a-z0-9]/g, ''), trung = ten && ds.filter((p) => gon(p.ten) === gon(ten))[0];
    const nho = this.cd.he_nhom_theo_mau[mau.ma];
    return (trung && trung.id) || (ten && M.heTheoDong(mau, ds, M.dongHe({ ten: ten }))) || (co(nho) && nho) || this.heTheoDongDung(mau) || M.goiYHeNhom(mau, ds) || id;
  };
  /** Trước khi vẽ: hệ đã ghi không còn thì thay vào f, trả về câu báo */
  U.thayHeThieu = function (f) {
    this.napHeNhom();
    const cu = f.he_nhom, ten_cu = f.he_nhom_ten || (this._ten_he_cu || {})[cu], moi = this.heCo(cu, this.mauCuaF(f), f.he_nhom_ten);
    if (!cu || Number(moi) === Number(cu)) return '';
    f.he_nhom = moi; f.he_nhom_ten = this.tenHe(moi);
    if (f === this.f) { ghi(KHO.f, f); if (this.e.he_nhom) this.e.he_nhom.value = String(moi); }
    return 'Tài khoản đang mở không có hệ ' + (ten_cu || 'mã ' + cu) + ' nên vẽ bằng ' + f.he_nhom_ten + '.';
  };
  /** Chọn dòng nhôm: gán loại thanh hợp từng mẫu theo dòng đó (mẫu dòng này không làm được thì giữ hệ cũ / đoán theo tên) */
  U.doiDong = function (dong) {
    const cd = this.cd, f = this.f, ds = this.he || [], map = cd.he_nhom_theo_mau, kho_d = cd.he_theo_dong, mau = this.mauCuaF(f);
    const co = (i) => ds.filter((p) => Number(p.id) === Number(i))[0];
    this._bao_dong = ''; this._mo_loai = false;
    const lay = (x) => M.heTheoDong(x, ds, dong, (kho_d[dong] || {})[x.ma]);
    if (!dong) { f.he_nhom = null; if (!this.sua) cd.dong_he = ''; } else {
      if (!this.sua) { // đang sửa một dòng thì chỉ đổi dòng đó
        Object.keys(map).forEach((ma) => { const p = co(map[ma]); if (p) { const d = M.dongHe(p); (kho_d[d] = kho_d[d] || {})[ma] = p.id; } });
        cd.dong_he = dong;
        this.dsMau().forEach((x) => { const id = lay(x) || (co(map[x.ma]) ? map[x.ma] : null) || M.goiYHeNhom(x, ds); if (id) map[x.ma] = id; });
      }
      const id = lay(mau);
      f.he_nhom = id || (co(map[mau.ma]) && map[mau.ma]) || M.goiYHeNhom(mau, ds) || f.he_nhom;
      if (!id) this._bao_dong = dong + ' không có loại cho mẫu này. ';
    }
    ghi(KHO.cd, cd);
    this.e.he_nhom.value = f.he_nhom ? String(f.he_nhom) : '';
    if (this.e.he_nhom.selectedIndex < 0) this.e.he_nhom.value = '';
    this.docForm(true);
  };
  /** Ô Hệ nhôm chỉ ghi dòng ("Xingfa 55"); dưới là tên loại thanh đang dùng + nút đổi loại */
  U.veHeNhom = function () {
    const e = this.e, f = this.f; if (!e.dong_he) return;
    const p = f.he_nhom ? (this.he || []).filter((x) => Number(x.id) === Number(f.he_nhom))[0] : null;
    e.dong_he.value = p ? M.dongHe(p) : ''; if (e.dong_he.selectedIndex < 0) e.dong_he.value = '';
    const wc = !f.he_nhom && this.tt && this.tt.he_nhom && this.tt.he_nhom.ten;
    e.he_chu.textContent = (this._bao_dong || '') + (p ? (this._mo_loai ? '' : p.ten + ' ') : wc ? 'Sẽ vẽ bằng: ' + wc + ' ' : '');
    e.nut_loai.textContent = this._mo_loai ? 'thu gọn' : 'đổi loại';
    e.nut_loai.style.display = (this.he || []).length ? '' : 'none';
    e.he_goi.style.display = e.he_chu.textContent || (this.he || []).length ? '' : 'none';
    e.h_loai.style.display = this._mo_loai ? '' : 'none';
  };
  U.napHeNhom = function () {
    const e = this.e;
    if (!e.he_nhom) return;
    let ds = [];
    try { ds = this.dr.dsHeNhom(); } catch (x) { ds = []; }
    if (!ds.length && this._da_nap_he) return; // WindoorCraft đang tải lại danh mục: giữ danh mục cũ, lần sau nạp lại
    const ten_cu = this._ten_he_cu = this._ten_he_cu || {};
    if (!this._da_nap_he) (doc(KHO.he, null) || []).forEach((p) => { if (p && p.id) ten_cu[p.id] = p.ten; });
    ds.forEach((p) => { ten_cu[p.id] = p.ten; });
    this.he = ds;
    const dau = ds.map((p) => p.id).join(',');
    if (this._dau_he === dau && e.he_nhom.options.length > 1) return;
    this._dau_he = dau; this._da_nap_he = ds.length > 0;
    if (!this.rieng && ds.length) { // nhớ danh mục hệ cho Trang vẽ riêng
      const gon = ds.map((p) => ({ id: p.id, nhom: p.nhom || '', ten: p.ten || '' }));
      if (JSON.stringify(doc(KHO.he, null)) !== JSON.stringify(gon)) ghi(KHO.he, gon);
    }
    const giu = e.he_nhom.value;
    e.he_nhom.textContent = '';
    e.he_nhom.appendChild(h('option', { value: '', text: this.rieng ? 'Theo mẫu / hệ chọn gần nhất trên WindoorCraft' : 'Giữ hệ đang chọn trong WindoorCraft' }));
    let nhom = null, og = null;
    ds.forEach((p) => {
      if (p.nhom !== nhom) { nhom = p.nhom; og = h('optgroup', { label: nhom || 'Khác' }); e.he_nhom.appendChild(og); }
      og.appendChild(h('option', { value: String(p.id), text: p.ten }));
    });
    e.dong_he.textContent = '';
    e.dong_he.appendChild(h('option', { value: '', text: this.rieng ? 'Theo mẫu' : 'Theo hệ đang mở trong WindoorCraft' }));
    M.dsDongHe(ds).forEach((d) => e.dong_he.appendChild(h('option', { value: d, text: d })));
    const id = this.heCo(giu || this.f.he_nhom, this.mauCuaF(this.f), this.f.he_nhom_ten);
    if (this.f.he_nhom && Number(id) !== Number(this.f.he_nhom)) { this.f.he_nhom = Number(id); this.f.he_nhom_ten = this.tenHe(id); } // tài khoản khác: hệ cùng tên / cùng dòng
    e.he_nhom.value = id ? String(id) : '';
    if (e.he_nhom.selectedIndex < 0) e.he_nhom.value = '';
    this.veHeNhom();
  };
  /** Gợi ý tên kính lấy theo danh mục của hệ nhôm đang mở trong WindoorCraft */
  U.napKinh = function () {
    const e = this.e;
    if (!e.ds_kinh) return;
    let ds = [];
    try { ds = this.dr.dsKinh(); } catch (x) { ds = []; }
    this.kinh_he = ds;
    const dau = ds.map((k) => k.ten).join('|');
    if (this._dau_kinh === dau) return;
    this._dau_kinh = dau;
    e.ds_kinh.textContent = '';
    ds.forEach((k) => e.ds_kinh.appendChild(h('option', { value: k.ten, label: k.mac_dinh ? 'mặc định của hệ' : '' })));
  };
  U.napKieuLua = function () {
    const e = this.e;
    if (!e.lua_kieu) return;
    let ds = [];
    try { ds = this.dr.sanSang().ok ? this.dr.dsKieuLua(this.f.chinh.canh) : []; } catch (x) { ds = []; }
    const giu = this.f.chinh.lua_kieu === null ? '' : String(this.f.chinh.lua_kieu);
    e.lua_kieu.textContent = '';
    e.lua_kieu.appendChild(h('option', { value: '', text: 'Tự chọn theo số cánh' }));
    ds.forEach((o) => e.lua_kieu.appendChild(h('option', { value: String(o.index), text: o.serial + '  (kiểu ' + o.index + ')' })));
    e.lua_kieu.value = giu;
    if (e.lua_kieu.selectedIndex < 0) e.lua_kieu.value = '';
  };

  /** Biên dạng + cách chia đều dùng để tính: theo hệ nhôm sẽ vẽ */
  U.thamSo = function (f) {
    let bd = { khung: 0, do: 0 }, deu = 'tim';
    try { bd = this.dr.bienDang(f.he_nhom); } catch (x) { /* chưa mở trang vẽ */ }
    try { deu = this.cd.chia_deu === 'theo_pm' ? this.dr.chiaDeuTheoPm() : this.cd.chia_deu; } catch (x) { deu = this.cd.chia_deu === 'lot_long' ? 'lot_long' : 'tim'; }
    return { bd: bd, tuy: { chia_deu: deu, lam_tron: this.cd.lam_tron, gioi_han: this.cd.gioi_han } };
  };
  U.keHoach = function (f) { const t = this.thamSo(f); return M.tinh(f, t.bd, t.tuy); };

  U.capNhatXem = function () {
    const e = this.e, f = this.f;
    if (!e.xem) return;
    e.vung_mau.style.display = f.tu_do ? 'none' : '';
    e.tudo.style.display = f.tu_do ? '' : 'none';
    const k = f.chinh.kieu;
    e.b_so.style.display = (k === 'fix' || k === 'quay' || k === 'quay2' || k === 'hat') ? '' : 'none';
    e.b_huong.style.display = k === 'quay' ? '' : 'none';
    e.b_canh.style.display = k === 'lua' ? '' : 'none';
    e.b_xep.style.display = k === 'xep' ? '' : 'none';
    e.h_lua.style.display = k === 'lua' ? '' : 'none';
    e.l_tren.textContent = f.loai === 'cua_di' ? 'Ô thoáng' : 'Ô trên';
    e.t_goi.textContent = f.tren.cao > 0 && f.tren.so === 0 ? 'chia theo đố dưới' : '';
    if (e.mo_nhanh) e.mo_nhanh.value = f.mo || 'mac_dinh';
    if (e.thanh_mau_xem) {
      const m_chon = f.mau_nhom || 'xam_da';
      Array.prototype.forEach.call(e.thanh_mau_xem.querySelectorAll('.cham-mau-xem'), (btn) => {
        btn.classList.toggle('chon', btn.getAttribute('data-mau') === m_chon);
      });
    }
    if (e.nut_othoang_xem) {
      const cao_tr = Number(f.tren && f.tren.cao) || 0;
      const ten_ot = f.loai === 'cua_so' ? 'Ô trên' : 'Ô thoáng';
      e.nut_othoang_xem.style.display = f.tu_do ? 'none' : '';
      e.nut_othoang_xem.classList.toggle('co', cao_tr > 0);
      e.nut_othoang_xem.textContent = cao_tr > 0 ? ('⊞ ' + ten_ot + ' ' + M.ghi(cao_tr) + ' ×') : ('⊞ +' + ten_ot);
      e.nut_othoang_xem.title = cao_tr > 0
        ? ('Đang có ' + ten_ot.toLowerCase() + ' cao ' + M.ghi(cao_tr) + 'mm — Bấm 1 chạm để BỎ ' + ten_ot.toLowerCase())
        : ('Bấm 1 chạm để THÊM ' + ten_ot.toLowerCase() + ' trên (' + (this._cao_tren_cu > 0 ? this._cao_tren_cu : (f.loai === 'cua_so' ? 400 : 450)) + 'mm)');
    }
    if (e.dai_chip_kinh) {
      const ki_ht = String(f.kinh || '').trim().toLowerCase();
      Array.prototype.forEach.call(e.dai_chip_kinh.querySelectorAll('.chip-kinh'), (btn) => {
        const kv = String(btn.getAttribute('data-kinh') || '').trim().toLowerCase();
        btn.classList.toggle('chon', ki_ht === kv);
      });
    }
    // đồng bộ các ô điền kích thước trực tiếp trên khung hình vẽ (không đè khi đang gõ)
    const act = this.sh && this.sh.activeElement;
    if (e.kt_rong && act !== e.kt_rong) e.kt_rong.value = e.rong.value;
    if (e.kt_cao && act !== e.kt_cao) e.kt_cao.value = e.cao.value;
    if (e.kt_tren) {
      if (act !== e.kt_tren) e.kt_tren.value = e.t_cao.value;
      e.kt_tren.style.display = (!f.tu_do && (f.tren.cao > 0 || act === e.kt_tren)) ? '' : 'none';
    }
    const kh = this.kh = this.keHoach(f);
    e.khe.textContent = f.kieu_so === 'o_cho' ? 'Ô chờ trừ khe ' + M.ghi(f.khe_rong) + ' (rộng), ' + M.ghi(f.khe_cao) + ' (cao) → khung ' + M.ghi(Math.max(0, f.rong - f.khe_rong)) + ' × ' + M.ghi(Math.max(0, f.cao - f.khe_cao)) : '';
    e.khe.style.display = f.kieu_so === 'o_cho' ? '' : 'none';
    ['rong', 'cao'].forEach((id) => e[id].classList.toggle('sai', e[id].value.trim() !== '' && !(M.so(e[id].value) > 0)));
    this.veHeNhom();
    // hình
    const tk = kh.thong_ke;
    let chon = null;
    if (f.tu_do && !kh.loi.length) {
      const ds = kh.o.map((o) => (o.duong || []).join('.'));
      chon = this.chon_o ? ds.indexOf(this.chon_o.join('.')) : -1;
      if (chon < 0) { chon = 0; this.chon_o = (kh.o[0] && kh.o[0].duong) || []; }
    }
    if (f.tu_do) this.veTuDo(kh, chon);
    let pk_html = '';
    if (!kh.loi.length && M.uocTinhBo) {
      const ten_he_xem = (f.he_nhom && this.tenHe(f.he_nhom)) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      const ut = M.uocTinhBo(f, this.cd, ten_he_xem);
      pk_html = '<div class="pk-xem">🔑 <b>' + esc(ut.pk.tom_tat_ngan || ut.pk.tom_tat) + '</b> · ~' + String(ut.kg_nhom).replace('.', ',') + 'kg nhôm · 💰 <b>' + M.tien(ut.tong) + ' đ</b></div>';
    }
    let lb_html = '';
    const kt_bo = !kh.loi.length && M.kiemTraKyThuatBo ? M.kiemTraKyThuatBo(f, this.thamSo(f).bd) : null;
    if (!kh.loi.length && M.thongThuyBo) {
      const tt_lb = M.thongThuyBo(f, this.thamSo(f).bd);
      const goi_lb = !tt_lb.ca_hai_tot && M.goiYLoBanDep ? M.goiYLoBanDep(f, this.thamSo(f).bd) : null;
      const nhan_canh = kt_bo && kt_bo.kg_canh > 0 ? ' · <span style="color:' + (kt_bo.can_4_ban_le ? '#b45309;font-weight:700' : '#475569') + '" title="Trọng lượng ước tính mỗi cánh mở (gồm kính + khung nhôm cánh)">⚖️ ~' + String(kt_bo.kg_canh).replace('.', ',') + 'kg/cánh' + (kt_bo.can_4_ban_le ? ' (4 bản lề)' : '') + '</span>' : '';
      lb_html = '<div class="lo-ban-xem' + (tt_lb.ca_hai_tot ? ' tot' : '') + '">' +
        '<span>🧭 Thông thủy <b>' + tt_lb.rong_tt + '×' + tt_lb.cao_tt + '</b>: ' +
        'R <span class="lb-tag ' + (tt_lb.lb_rong.tot ? 'do' : 'den') + '" title="' + esc(tt_lb.lb_rong.y_nghia) + '">' + esc(tt_lb.lb_rong.nhan) + '</span> · ' +
        'C <span class="lb-tag ' + (tt_lb.lb_cao.tot ? 'do' : 'den') + '" title="' + esc(tt_lb.lb_cao.y_nghia) + '">' + esc(tt_lb.lb_cao.nhan) + '</span>' + nhan_canh + '</span>' +
        '<span style="display:flex;gap:4px;align-items:center">' +
        (kt_bo && kt_bo.goi_y_kinh ? '<button type="button" class="nut-loban nut-kinh-at" data-kinh="' + esc(kt_bo.goi_y_kinh) + '" style="background:#0284c7" title="Ô kính rộng ' + String(kt_bo.dt_o_max).replace('.', ',') + 'm² — bấm để nâng lên kính an toàn dày hơn">🛡 Đổi ' + esc(kt_bo.goi_y_kinh) + '</button>' : '') +
        (goi_lb && (goi_lb.rong !== f.rong || goi_lb.cao !== f.cao)
          ? '<button type="button" class="nut-loban" data-r="' + goi_lb.rong + '" data-c="' + goi_lb.cao + '" title="Chỉnh kích thước phủ bì sang ' + goi_lb.rong + '×' + goi_lb.cao + 'mm để cả Rộng & Cao thông thủy đều vào cung Đỏ (Tốt) trên thước Lỗ Ban 52.2cm">✨ Chỉnh số Đỏ (' + goi_lb.rong + '×' + goi_lb.cao + ')</button>'
          : '<b style="color:#dc2626;font-size:10.5px">★ Chuẩn cung Đỏ Lỗ Ban</b>') +
        '</span>' +
      '</div>';
    }
    e.xem_svg.innerHTML = M.veSvg(kh, { rong: 396, cao_max: this.rong_bang ? 310 : 240, bam: !!f.tu_do, chon: chon });
    e.xem_chan.innerHTML = kh.loi.length ? '' : '<div class="mt"><b>' + esc(M.moTa(f)) + '</b> · Khung ' + M.ghi(kh.rong) + ' × ' + M.ghi(kh.cao) + (kh.khung === '3_canh' ? ' · 3 cạnh' : '') + (tk ? ' · ' + tk.so_o + ' ô · ' + tk.so_canh + ' cánh' : '') + '</div>' + pk_html + lb_html;
    const nut_lb = e.xem_chan.querySelector('.nut-loban:not(.nut-kinh-at)');
    if (nut_lb) {
      const self = this;
      nut_lb.addEventListener('click', () => {
        e.rong.value = nut_lb.getAttribute('data-r');
        e.cao.value = nut_lb.getAttribute('data-c');
        self._da_go_kt = true;
        self.docForm();
      });
    }
    const nut_ka = e.xem_chan.querySelector('.nut-kinh-at');
    if (nut_ka) {
      const self = this;
      nut_ka.addEventListener('click', () => {
        e.kinh.value = nut_ka.getAttribute('data-kinh');
        self.docForm();
      });
    }
    let t = '';
    if (kh.loi.length) t += '<div class="tb loi"><ul>' + kh.loi.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
    // loại kính: soát sớm theo danh mục của hệ đang mở (dòng dùng hệ khác thì tới lúc vẽ, đổi hệ xong mới soát được)
    const cb = kh.canh_bao.slice();
    if (kt_bo && Array.isArray(kt_bo.canh_bao)) kt_bo.canh_bao.forEach((w) => { if (cb.indexOf(w) < 0) cb.push(w); });
    if (f.kinh && this.tt && this.kinh_he && this.kinh_he.length && (!f.he_nhom || (this.tt.he_nhom && Number(this.tt.he_nhom.id) === Number(f.he_nhom)))) {
      const ch = M.chonKinhTrongHe(f.kinh, this.kinh_he.map((k) => k.ten), (this.kinh_he.filter((k) => k.mac_dinh)[0] || {}).ten);
      if (!ch) cb.push(M.baoThieuKinh(f.kinh, this.kinh_he.map((k) => k.ten)).replace('Hệ nhôm đang chọn', 'Hệ nhôm đang mở'));
      else if (ch.thay) cb.push(M.chuThayKinh(f.kinh, ch.ten));
    }
    if (cb.length) t += '<div class="tb cb"><ul>' + cb.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
    e.tb.innerHTML = t;
    this.veNut();
  };

  // ------------------------------------------------------------------ TỰ CHIA Ô
  const LA_TU_DO = [['fix', 'Kính cố định'], ['quay:trai', 'Mở quay 1 cánh — lề trái'], ['quay:phai', 'Mở quay 1 cánh — lề phải'], ['quay2', 'Mở quay 2 cánh'], ['quay4', 'Mở quay 4 cánh'], ['hat', 'Mở hất'],
    ['lua:2', 'Lùa 2 cánh'], ['lua:3', 'Lùa 3 cánh'], ['lua:4', 'Lùa 4 cánh'], ['xep:2:2', 'Xếp trượt 2+2'], ['xep:3:1', 'Xếp trượt 3+1'], ['xep:3:3', 'Xếp trượt 3+3']];
  const maLa = (n) => n.kieu === 'quay' ? 'quay:' + (n.huong || 'trai') : n.kieu === 'lua' ? 'lua:' + (n.canh || 2) : n.kieu === 'xep' ? 'xep:' + n.xep_trai + ':' + n.xep_phai : n.kieu;
  const laTuMa = (v) => { const p = v.split(':'); if (p[0] === 'quay') return { kieu: 'quay', huong: p[1] }; if (p[0] === 'lua') return { kieu: 'lua', canh: Number(p[1]) }; if (p[0] === 'xep') return { kieu: 'xep', xep_trai: Number(p[1]), xep_phai: Number(p[2]) }; return { kieu: p[0] }; };
  /** Đổi cây tự chia rồi vẽ lại hình + lưu form */
  U.doiCay = function (cay, chon) {
    this.f.tu_do = M.chuanCay(cay);
    if (chon) this.chon_o = chon;
    ghi(KHO.f, this.f);
    this.kq = null; this.hoi = null;
    this.capNhatXem();
  };
  U.veTuDo = function (kh, chon) {
    const self = this, e = this.e, cay = this.f.tu_do;
    e.tudo.textContent = '';
    if (kh.loi.length || chon === null || chon < 0) {
      e.tudo.appendChild(h('div', { class: 'nho2', text: 'Sửa lỗi kích thước (bên phải) để chọn ô.' }));
      e.tudo.appendChild(h('div', { class: 'nuts' }, [h('button', { class: 'nut nho', text: 'Về 1 ô', onclick: () => self.doiCay({ kieu: 'fix' }, []) })]));
      return;
    }
    const duong = this.chon_o || [];
    const la = M.nutCay(cay, duong) || { kieu: 'fix' };
    const o = kh.o[chon];
    const cha = duong.length ? M.nutCay(cay, duong.slice(0, -1)) : null;
    const phan = cha ? cha.phan[duong[duong.length - 1]] : null;
    e.tudo.appendChild(h('div', { html: 'Bấm vào ô trên hình bên phải để chọn. Đang chọn <b class="cam">ô ' + (chon + 1) + '</b> — lọt lòng khoảng ' + M.ghi(Math.round(o.rong)) + ' × ' + M.ghi(Math.round(o.cao)) + '.' }));
    const kieu = h('select', { style: 'height:26px' }, LA_TU_DO.map((x) => h('option', { value: x[0], text: x[1] })));
    kieu.value = maLa(la);
    if (kieu.selectedIndex < 0) kieu.value = 'fix';
    kieu.addEventListener('change', () => self.doiCay(M.thayNut(cay, duong, laTuMa(kieu.value)), duong));
    e.tudo.appendChild(h('div', { class: 'hang', style: 'margin:6px 0 0' }, [h('label', { text: 'Kiểu ô' }), h('span', { class: 'o' }, [kieu])]));
    if (phan) {
      const dung = cha.chia === 'dung';
      const kt = h('input', { type: 'text', class: 'so', inputmode: 'decimal', placeholder: 'chia đều', value: phan.kt > 0 ? M.ghi(phan.kt) : '' });
      kt.addEventListener('change', () => {
        const c = JSON.parse(JSON.stringify(cay));
        const n = M.nutCay(c, duong.slice(0, -1));
        const v = M.so(kt.value);
        n.phan[duong[duong.length - 1]].kt = v > 0 ? v : 0;
        self.doiCay(c, duong);
      });
      e.tudo.appendChild(h('div', { class: 'hang' }, [h('label', { text: dung ? 'Rộng phần' : 'Cao phần' }), h('span', { class: 'vua' }, [kt]), h('span', { class: 'nho2 o', text: 'tính tới tim đố; để trống = chia đều phần còn lại' })]));
    }
    const nut = (t, f, tt) => h('button', Object.assign({ class: 'nut nho', text: t, onclick: f }, tt || {}));
    e.tudo.appendChild(h('div', { class: 'nuts' }, [
      nut('Chia đứng 2', () => self.doiCay(M.chiaO(cay, duong, 'dung', 2), duong.concat([0]))),
      nut('Chia đứng 3', () => self.doiCay(M.chiaO(cay, duong, 'dung', 3), duong.concat([0]))),
      nut('Chia ngang 2', () => self.doiCay(M.chiaO(cay, duong, 'ngang', 2), duong.concat([0]))),
      nut('Chia ngang 3', () => self.doiCay(M.chiaO(cay, duong, 'ngang', 3), duong.concat([0]))),
      nut('Gộp ô', () => self.doiCay(M.gopO(cay, duong), duong.slice(0, -1)), { disabled: !duong.length, title: 'Gộp các ô cùng tầng với ô đang chọn lại thành một ô' }),
    ]));
  };

  U.veNut = function () {
    const self = this, e = this.e;
    if (!e.viec) return;
    e.viec.textContent = '';
    const ban = !!this.ban;
    const loi = !this.kh || this.kh.loi.length > 0;
    if (this.sua) {
      const d = this.timDong(this.sua);
      e.viec.appendChild(h('button', { class: 'nut chinh', disabled: loi || ban, text: 'Cập nhật dòng ' + ((d && d.cau_hinh.ky_hieu) || '') + ' trong danh sách', onclick: () => self.capNhatDong() }));
      e.viec.appendChild(h('button', { class: 'nut', text: 'Thôi sửa', onclick: () => { self.sua = null; self.veNut(); } }));
    } else {
      e.viec.appendChild(h('button', { class: 'nut chinh can-wc', disabled: loi || ban, text: ban && this.ban.viec === 've' ? 'Đang vẽ…' : 'Vẽ vào WindoorCraft', onclick: () => self.bamVe() }));
      e.viec.appendChild(h('button', { class: 'nut luu-ngay can-wc', disabled: loi || ban, title: 'Vẽ bộ cửa này vào WindoorCraft, tự bấm Lưu lại vào đơn hàng và đồng bộ ngay sang Danh sách', text: ban && this.ban.viec === 'luu' ? 'Đang lưu…' : '💾 Vẽ & Lưu vào đơn', onclick: () => self.bamVeVaLuu() }));
      e.viec.appendChild(h('button', { class: 'nut' + (this.rieng ? ' chinh' : ''), disabled: loi || ban, title: 'Thêm bộ cửa này vào danh sách công trình', text: '+ Danh sách', onclick: () => self.themVaoDs() }));
      e.viec.appendChild(h('button', { class: 'nut', disabled: loi || ban, title: 'Lưu cấu tạo đang nhập thành mẫu riêng của xưởng', text: 'Lưu mẫu', onclick: () => self.hoiLuuMau() }));
    }
    e.kq.textContent = '';
    if (this.hoi) e.kq.appendChild(this.veHoi(this.hoi));
    else if (this.kq) e.kq.appendChild(h('div', { class: 'tb ' + this.kq.loai, html: this.kq.html }, this.kq.nut ? [h('div', { class: 'nuts' }, this.kq.nut)] : []));
    if (e.lo_nhanh) {
      e.lo_nhanh.textContent = '';
      const ds_ve = (this.ds || []).filter((d) => !d.can_chon_mau);
      const con = ds_ve.filter((d) => d.trang_thai !== 'da_luu');
      if (this.ds && this.ds.length) {
        const bgia_mini = M.bangBaoGia ? M.bangBaoGia(this.ds, this.cd.bao_gia, this.cd) : { tong: 0 };
        const tong_bo_mini = this.ds.reduce((a, d) => a + (Number(d.cau_hinh && d.cau_hinh.so_luong) || 1), 0);
        const strip = h('div', { class: 'lo-ds-mini' });
        this.ds.forEach((d) => {
          const c = d.cau_hinh;
          let svg = '';
          if (!d.can_chon_mau) { try { const kd = self.keHoach(self.cauHinhDong(d)); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 28, cao_max: 24, co_kt: false }); } catch (x) { svg = ''; } }
          strip.appendChild(h('div', {
            class: 'lo-item-mini co-bam' + (self.sua === d.id ? ' dang-sua' : ''),
            style: d.trang_thai === 'da_luu' ? 'border-color:#82c99b;background:#f4fbf6' : '',
            title: (c.ky_hieu || '') + ' · ' + M.moTa(c) + ' (' + M.ghi(c.rong) + '×' + M.ghi(c.cao) + ')' + (d.trang_thai === 'da_luu' ? ' — Đã lưu' : '') + ' — 💡 Bấm để nạp lên sửa ngay',
            onclick: () => {
              if (ban) return;
              self.sua = d.id;
              self.f = M.chuanHoa(d.cau_hinh, self.cd);
              self.kq = null; self.hoi = null;
              self.nhom = self.f.loai;
              self.veNhomMau();
              self.dienForm();
            },
          }, [
            svg ? h('span', { class: 'h-mini', html: svg }) : null,
            h('span', { html: '<b>' + esc(c.ky_hieu || c.ma_mau || '—') + '</b> ' + M.ghi(c.rong) + '×' + M.ghi(c.cao) + (c.so_luong > 1 ? ' ×' + c.so_luong : '') + (d.trang_thai === 'da_luu' ? ' ✓' : '') }),
            h('span', {
              class: 'xoa-mini',
              title: 'Xoá nhanh cửa ' + (c.ky_hieu || '') + ' khỏi loạt',
              text: '×',
              onclick: (ev) => {
                ev.stopPropagation();
                if (ban) return;
                self.ghiLichSuDs('Xoá cửa ' + (c.ky_hieu || ''));
                self.ds = self.ds.filter((x) => x.id !== d.id);
                if (self.sua === d.id) self.sua = null;
                if (self.dang_mo === d.id) self.dang_mo = null;
                self.luuDs(); self.demDs(); self.veNut();
              },
            }),
          ]));
        });
        e.lo_nhanh.appendChild(h('div', { class: 'lo-nhanh' }, [
          h('div', { style: 'display:flex;align-items:center;gap:6px;justify-content:space-between;flex-wrap:wrap' }, [
            h('span', { html: '<b>Loạt cửa (' + ds_ve.length + ' dòng · ' + tong_bo_mini + ' bộ' + (bgia_mini.tong > 0 ? ' · <span style="color:#0052cc">💰 ' + M.tien(bgia_mini.tong) + ' đ</span>' : '') + '):</b>' }),
            h('div', { style: 'display:flex;gap:4px;flex-wrap:wrap' }, [
              h('button', { class: 'nut nho', disabled: ban, text: '+ Nhập nhanh loạt cửa', onclick: () => { self.doiThe('ds'); self.moThemLo(); } }),
              h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, style: 'background:#eff6ff;border-color:#93c5fd;color:#1d4ed8;font-weight:700', title: 'Mở ngay tờ Báo giá A4 có hình vẽ từng bộ cửa mà không cần chuyển tab', text: '📄 Báo giá (' + ds_ve.length + ')', onclick: () => self.moBaoGia() }),
              h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, style: 'background:#0068ff;border-color:#0068ff;color:#fff', title: 'Copy ngay nội dung Báo giá + Link Online để dán vào Zalo gửi khách', text: '📋 Copy Zalo', onclick: () => self.copyZaloNhanh() }),
              h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, title: 'Xuất bản vẽ kỹ thuật theo Khung tên riêng của xưởng (A4 Ngang)', text: '📐 Bản vẽ Khung tên', onclick: () => self.sanXuat('khung_ten') }),
            ]),
          ]),
          strip,
          ds_ve.length ? h('div', { class: 'viec', style: 'margin-top:5px' }, [
            h('button', { class: 'nut nho chinh can-wc', disabled: ban, title: 'Vẽ và lưu toàn bộ ' + ds_ve.length + ' bộ trong danh sách vào 1 đơn hàng', text: '⚡ Vẽ & lưu ngay cả loạt (' + ds_ve.length + ' bộ)', onclick: () => self.chayLoNgay(true) }),
            con.length && con.length < ds_ve.length ? h('button', { class: 'nut nho can-wc', disabled: ban, title: 'Chỉ vẽ tiếp ' + con.length + ' bộ mới thêm vào đơn đang mở', text: '+ Vẽ tiếp ' + con.length + ' bộ mới', onclick: () => self.chayLoNgay(false) }) : null,
            h('button', { class: 'nut nho', text: 'Xem danh sách', onclick: () => self.doiThe('ds') }),
          ]) : null,
        ]));
      } else {
        e.lo_nhanh.appendChild(h('div', { style: 'margin-top:6px;text-align:right' }, [
          h('button', { class: 'nut nho', disabled: ban, title: 'Nhập cùng lúc nhiều kích thước cửa rồi vẽ cả loạt 1 lần', text: '+ Nhập nhanh 1 loạt cửa (nhiều bộ)', onclick: () => { self.doiThe('ds'); self.moThemLo(); } }),
        ]));
      }
    }
  };
  U.veHoi = function (q) {
    const self = this;
    return h('div', { class: 'tb hoi' }, [
      h('div', { html: q.html }), q.o || null,
      h('div', { class: 'nuts' }, q.nut.map((n) => h('button', { class: 'nut nho' + (n.chinh ? ' chinh' : ''), text: n.ten, onclick: () => { self.hoi = null; n.lam(); self.veNut(); if (self.the === 'ds') self.veDs(); } }))),
    ]);
  };

  // ------------------------------------------------------------------ vẽ một bộ
  /** Vẽ xong thì đưa bản vẽ ra chỗ bảng này không che (chỉ đổi góc nhìn của WindoorCraft) */
  U.duaRaChoTrong = function () {
    if (!this.mo || !this.host || !this.e.bang) return false;
    try {
      const r = this.e.bang.getBoundingClientRect();
      const v = this.dr.vungTrong([{ left: r.left, right: r.right, top: r.top, bottom: r.bottom }], this.host);
      return v ? this.dr.canhVaoVung(v) : false;
    } catch (e) { return false; } // chỉ là góc nhìn — lỗi thì thôi, bản vẽ không ảnh hưởng
  };
  /** Đảm bảo đang ở trang Thiết kế: nếu đang ở Danh sách đơn hàng / Trang chủ… thì tự mở trang Thiết kế rồi đợi sẵn sàng */
  U.damBaoTrangVe = async function (viec, tham_so) {
    let ss = this.dr.sanSang();
    if (ss.ok) return true;
    if (this.rieng) { // Trang vẽ riêng không mở được WindoorCraft — báo rồi thôi
      const tb0 = { loai: 'cb', html: esc(ss.ly_do) };
      if (this.the === 'ds') { this.kq_lo = tb0; this.veDs(); } else { this.kq = tb0; this.veNut(); }
      return false;
    }
    const cc0 = this.dr.cc();
    if (cc0 && cc0.shapeManager && cc0.shapeManager.readonly) return false;
    this.ban = { viec: 've' };
    const tb = { loai: 'hoi', html: 'Đang tự mở trang Thiết kế của WindoorCraft để vẽ…' };
    if (this.the === 'ds') { this.kq_lo = tb; this.veDs(); }
    else { this.kq = tb; this.veNut(); }
    try {
      if (G.sessionStorage) G.sessionStorage.setItem('mnwd.tu_ve', JSON.stringify({ viec: viec || 'bamVe', tham_so: tham_so || null, luc: Date.now() }));
    } catch (e) { /* bỏ qua */ }
    this.dr.moThietKe();
    const t0 = Date.now(), toi_da = this.cho_trang_ve || 15000;
    let da_ep_url = false;
    while (Date.now() - t0 < toi_da) {
      await cho(120);
      ss = this.dr.sanSang();
      if (ss.ok) {
        const tt = this.dr.trangThai();
        if (tt && !tt.dang_tai) {
          try { if (G.sessionStorage) G.sessionStorage.removeItem('mnwd.tu_ve'); } catch (e) { /* bỏ qua */ }
          this.ban = null;
          this.napHeNhom(); this.napKinh(); this.nhip();
          return true;
        }
      }
      if (!da_ep_url && Date.now() - t0 > 2200 && G.location && /^https?:/i.test(G.location.protocol) && !/^\/draw\b/i.test(G.location.pathname || '')) {
        da_ep_url = true;
        G.location.href = '/draw?drawType=2';
        await cho(5000);
        return false;
      }
    }
    try { if (G.sessionStorage) G.sessionStorage.removeItem('mnwd.tu_ve'); } catch (e) { /* bỏ qua */ }
    this.ban = null;
    return this.dr.sanSang().ok;
  };
  U.bamVe = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('bamVe');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq = { loai: 'loi', html: esc(ss.ly_do) }; return this.veNut(); }
    const tt = this.dr.trangThai();
    let cua_toi = false;
    try { cua_toi = !!this.ban_ve_cua_toi && this.dr.cc().shapeManager.serialize() === this.ban_ve_cua_toi; } catch (e) { cua_toi = false; }
    if (tt.ma_bo) {
      this.hoi = { html: 'Đang mở bộ <b>' + esc(tt.ky_hieu || '') + '</b> đã lưu trong đơn #' + esc(tt.ma_don) + '. Anh muốn vẽ thế nào?', nut: [
        { ten: 'Vẽ bộ mới, thêm vào đơn này', chinh: true, lam: () => self.ve(self.f, 'moi') },
        { ten: 'Vẽ đè lên bộ đang mở', lam: () => self.ve(self.f, 'de') },
        { ten: 'Thôi', lam: () => {} },
      ] };
      return this.veNut();
    }
    if (!tt.trong && !cua_toi) {
      this.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ bị xoá.', nut: [{ ten: 'Xoá và vẽ', chinh: true, lam: () => self.ve(self.f, 'moi') }, { ten: 'Thôi', lam: () => {} }] };
      return this.veNut();
    }
    return this.ve(this.f, 'moi');
  };
  /** Vẽ cấu hình `f`. Trả về kết quả của driver hoặc null nếu lỗi (đã hiện lỗi). */
  U.ve = async function (f, che_do, im) {
    const self = this, doi_he = this.rieng ? '' : this.thayHeThieu(f);
    const kh = this.keHoach(f);
    if (kh.loi.length) { this.kq = { loai: 'loi', html: esc(kh.loi[0]) }; this.veNut(); return null; }
    this.ban = { viec: 've' }; this.kq = null; this.hoi = null; this.veNut();
    let r = null;
    try {
      r = await this.dr.ve(kh, { che_do: che_do });
      this.duaRaChoTrong();
      this.dr.dienThongTin({ ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu });
      try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
      try { this.anh_ve_cuoi = this.dr.chupHinh(); if (this.sua && this.anh_ve_cuoi) this.anh[this.sua] = this.anh_ve_cuoi; } catch (e) { this.anh_ve_cuoi = ''; }
      if (f.he_nhom && f.ma_mau) { this.cd.he_nhom_theo_mau[f.ma_mau] = f.he_nhom; ghi(KHO.cd, this.cd); }
      const dc = r.doi_chieu;
      const gt = (v) => (typeof v === 'number' ? M.ghi(v) : esc(v === undefined || v === null || v === '' ? '(trống)' : v));
      const sai = dc.muc.filter((m) => !m.ok).map((m) => esc(m.ten) + ': cần ' + gt(m.can) + ', vẽ ra ' + gt(m.co));
      const cb = (doi_he ? [doi_he] : []).concat(r.canh_bao).map(esc);
      let html = (dc.dung && !cb.length ? '✓ ' : '') + 'Đã vẽ <b>' + esc(f.ky_hieu || M.moTa(f)) + '</b> ' + M.ghi(kh.rong) + ' × ' + M.ghi(kh.cao) + ' — ' + r.do + ' đố, ' + r.canh + ' cánh' + (r.doi_he && r.doi_he.doi ? ', đã đổi hệ nhôm' : '') + (r.kinh && r.kinh.ten ? ', kính ' + esc(r.kinh.ten) : '') + '.';
      html += dc.dung ? ' Đối chiếu với bản vẽ: khớp.' : '<br><b>Đối chiếu không khớp:</b> ' + sai.join('; ') + '.';
      if (cb.length) html += '<ul><li>' + cb.join('</li><li>') + '</li></ul>';
      if (!im) this.kq = { loai: dc.dung && !cb.length ? 'tot' : 'cb', html: html, nut: [
        h('button', { class: 'nut nho luu-ngay', title: 'Lưu ngay bộ cửa vừa vẽ vào đơn hàng WindoorCraft và đồng bộ sang Danh sách', text: '💾 Lưu vào đơn WindoorCraft (+ Danh sách)', onclick: () => self.luuBoDangVe() }),
        h('button', { class: 'nut nho', text: 'Hoàn tác lần vẽ này', onclick: () => { self.dr.hoanTac(); self.ban_ve_cua_toi = ''; self.kq = { loai: 'hoi', html: 'Đã bỏ lần vẽ vừa rồi.' }; self.veNut(); } }),
      ] };
    } catch (e) {
      r = null;
      this.kq = { loai: 'loi', html: '<b>Không vẽ được:</b> ' + esc(e && e.message ? e.message : e) };
      this.loi_cuoi = e && e.message ? e.message : String(e);
    }
    this.ban = null;
    this.nhip();
    if (r && !im) this.capNhatXem(); else this.veNut(); // vẽ xong: làm mới dòng "đã nhớ hệ nhôm", hệ đang chọn…
    if (r && !im) this.giaSauVe(f);
    return r;
  };
  /** Đồng bộ bộ cửa vừa lưu trên WindoorCraft (`l = {ma_bo, ma_don}`) vào `this.ds` */
  U._dongBoBoVuaLuu = function (f_goc, l, g, r, anh) {
    const f = JSON.parse(JSON.stringify(f_goc || this.f));
    const tu_dong = !String(f.ky_hieu || '').trim();
    if (tu_dong) f.ky_hieu = (this.tt && this.tt.ky_hieu) || this.kyHieuTuDong(f.loai);
    const kh_in = String(f.ky_hieu || '').trim().toUpperCase();
    let d = (this.sua && this.timDong(this.sua))
      || (l && l.ma_bo && this.ds.filter((x) => String(x.ma_bo || '') === String(l.ma_bo))[0])
      || (this._vua_them_id && this.timDong(this._vua_them_id))
      || (kh_in && this.ds.filter((x) => x.trang_thai !== 'da_luu' && !x.can_chon_mau && String((x.cau_hinh && x.cau_hinh.ky_hieu) || '').trim().toUpperCase() === kh_in)[0])
      || null;
    if (!d) {
      d = { id: this._idMoi(), cau_hinh: f, trang_thai: 'da_luu' };
      this.ds.push(d);
    } else {
      d.cau_hinh = f;
      delete d.can_chon_mau;
    }
    d.trang_thai = 'da_luu';
    d.ma_bo = (l && l.ma_bo) || '';
    d.ma_don = (l && l.ma_don) || '';
    d.loi = (r && r.canh_bao && r.canh_bao.length) ? r.canh_bao.join('; ') : '';
    if (g) d.gia = this._goiGia(g, r);
    else if (!d.gia && M.uocTinhBo) {
      const ten_he = this.tenHe(f.he_nhom) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      d.gia = M.uocTinhBo(f, this.cd, ten_he);
    }
    if (anh || this.anh_ve_cuoi) this.anh[d.id] = anh || this.anh_ve_cuoi;
    this._vua_them_id = null;
    this.dang_mo = null;
    this.luuDs();
    this.demDs();
    if (!tu_dong) {
      const ke = M.kyHieuKe(f.ky_hieu);
      if (ke && ke !== f.ky_hieu) { this.f.ky_hieu = ke; if (this.e.ky_hieu) this.e.ky_hieu.value = ke; ghi(KHO.f, this.f); }
    }
    return d;
  };
  /** 1-Click: Vẽ vào WindoorCraft + Lưu ngay vào Đơn hàng + Đồng bộ sang Danh sách */
  U.bamVeVaLuu = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('bamVeVaLuu');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq = { loai: 'loi', html: esc(ss.ly_do) }; return this.veNut(); }
    const tt = this.dr.trangThai();
    let cua_toi = false;
    try { cua_toi = !!this.ban_ve_cua_toi && this.dr.cc().shapeManager.serialize() === this.ban_ve_cua_toi; } catch (e) { cua_toi = false; }
    if (tt.ma_bo) {
      this.hoi = { html: 'Đang mở bộ <b>' + esc(tt.ky_hieu || '') + '</b> đã lưu trong đơn <b>#' + esc(tt.ma_don) + '</b>. Anh muốn lưu thế nào?', nut: [
        { ten: 'Thêm bộ mới vào đơn #' + tt.ma_don, chinh: true, lam: () => self._thucHienVeVaLuu('moi', false) },
        { ten: 'Tạo đơn hàng mới', lam: () => self._thucHienVeVaLuu('moi', true) },
        { ten: 'Ghi đè lên bộ đang mở', lam: () => self._thucHienVeVaLuu('de', false) },
        { ten: 'Thôi', lam: () => {} },
      ] };
      return this.veNut();
    }
    if (!tt.trong && !cua_toi) {
      this.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ bị xoá để vẽ và lưu bộ mới.', nut: [
        { ten: 'Xoá, vẽ & lưu', chinh: true, lam: () => self._thucHienVeVaLuu('moi', false) },
        { ten: 'Thôi', lam: () => {} },
      ] };
      return this.veNut();
    }
    return this._thucHienVeVaLuu('moi', false);
  };
  U._thucHienVeVaLuu = async function (che_do, don_moi) {
    const self = this;
    const f = JSON.parse(JSON.stringify(this.f));
    if (!String(f.ky_hieu || '').trim()) {
      f.ky_hieu = this.kyHieuTuDong(f.loai);
      this.f.ky_hieu = f.ky_hieu;
      if (this.e.ky_hieu) this.e.ky_hieu.value = f.ky_hieu;
    }
    if (don_moi) {
      this.ban = { viec: 'luu' }; this.veNut();
      try { await this.dr.donMoi(); } catch (e) { this.ban = null; this.kq = { loai: 'loi', html: esc(e && e.message ? e.message : e) }; return this.veNut(); }
      this.ban = null;
    }
    const r = await this.ve(f, che_do, true);
    if (!r) return null;
    if (!r.doi_chieu.dung) {
      this.kq = { loai: 'cb', html: 'Đã vẽ nhưng đối chiếu chưa khớp hoàn toàn — anh kiểm tra trên màn hình rồi bấm nút bên dưới để lưu vào đơn:', nut: [
        h('button', { class: 'nut nho luu-ngay', text: '💾 Vẫn lưu vào đơn WindoorCraft', onclick: () => self.luuBoDangVe(f, r) }),
      ] };
      this.veNut();
      return null;
    }
    return this.luuBoDangVe(f, r);
  };
  /** Lưu bộ cửa đang mở trên khung vẽ vào đơn hàng WindoorCraft và đồng bộ ngay sang Danh sách */
  U.luuBoDangVe = async function (f_in, r_in) {
    const self = this;
    const f = JSON.parse(JSON.stringify(f_in || this.f));
    if (!String(f.ky_hieu || '').trim()) f.ky_hieu = (this.tt && this.tt.ky_hieu) || this.kyHieuTuDong(f.loai);
    this.ban = { viec: 'luu' };
    this.kq = { loai: 'hoi', html: '⏳ Đang lưu bộ <b>' + esc(f.ky_hieu) + '</b> vào đơn hàng WindoorCraft…' };
    this.veNut();
    try {
      let g = this.gia_ve || null;
      if (!g) { try { g = await this.dr.tinhGia(); this.gia_ve = g; } catch (e) { g = null; } }
      const tt_ = { ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu };
      const l = await this.dr.luu({ thong_tin: tt_ });
      this.duaRaChoTrong();
      try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
      const d = this._dongBoBoVuaLuu(f, l, g, r_in, this.anh_ve_cuoi || this.dr.chupHinh());
      this.ban = null;
      this.nhip();
      const da_luu_n = this.ds.filter((x) => x.trang_thai === 'da_luu').length;
      this.kq = {
        loai: 'tot',
        html: '✅ Đã vẽ &amp; lưu bộ <b>' + esc(d.cau_hinh.ky_hieu) + '</b> (' + M.ghi(d.cau_hinh.rong) + ' × ' + M.ghi(d.cau_hinh.cao) + ')' +
          (l.ma_don ? ' vào Đơn hàng WindoorCraft <b>#' + esc(l.ma_don) + '</b>' : '') +
          ' · Đã đồng bộ sang <b>Danh sách</b> (' + da_luu_n + '/' + this.ds.length + ' bộ đã lưu).' +
          (d.gia && d.gia.tong ? '<br>💰 Thành tiền: <b>' + M.tien(d.gia.tong) + ' đ</b>' : ''),
        nut: [
          h('button', { class: 'nut nho chinh', text: '📄 Mở Báo giá (có hình)', onclick: () => self.moBaoGia() }),
          h('button', { class: 'nut nho', text: '📋 Copy Zalo + Link', onclick: () => { self.doiThe('ds'); self.copyZaloNhanh(); } }),
          l.ma_don ? h('button', { class: 'nut nho', text: '↗ Mở đơn #' + l.ma_don, onclick: () => self.dr.moDon(l.ma_don) }) : null,
          h('button', { class: 'nut nho', text: 'Xem Danh sách (' + this.ds.length + ')', onclick: () => self.doiThe('ds') }),
        ].filter(Boolean),
      };
      this.veNut();
      return l;
    } catch (e) {
      this.ban = null;
      this.kq = { loai: 'loi', html: '<b>Chưa lưu được vào WindoorCraft:</b> ' + esc(e && e.message ? e.message : e) };
      this.veNut();
      return null;
    }
  };
  /** Vẽ một bộ xong → hỏi WindoorCraft giá của bộ đó (không lưu) rồi hiện dưới kết quả vẽ */
  U.giaSauVe = async function (f) {
    const kq = this.kq;
    if (!kq) return;
    const self = this;
    const o = h('div', { class: 'gia', html: 'Đang tính giá theo bảng giá WindoorCraft…' });
    kq.nut = (kq.nut || []).concat([o]);
    this.veNut();
    try {
      let g = await this.dr.tinhGia();
      if (this.kq !== kq) return; // người dùng đã làm việc khác
      this.gia_ve = g;
      M.ghiMaDaGap(this.cd.gia_von, g.von); ghi(KHO.cd, this.cd);
      if (f && f.kinh) { let k_ve = ''; try { k_ve = this.dr.kinhDangChon(); } catch (e) { k_ve = ''; } const g2 = M.buGiaKinh(g, f.kinh, k_ve, this.cd); if (g2 !== g) { g = Object.assign({}, g2, { dong: (g.dong || []).concat([{ ten: 'Bù giá kính ' + f.kinh, don_gia: Math.round(g2.bu_kinh.ban / g2.bu_kinh.m2), sl: g2.bu_kinh.m2, thanh_tien: g2.bu_kinh.ban }]) }); this.gia_ve = g; } }
      const lai = this.chuLai({ tong: g.tong, von: g.von }, f);
      o.innerHTML = 'Giá theo WindoorCraft: <b>' + M.tien(g.tong) + ' đ</b> · ' + g.so_luong + ' bộ · ' + String(g.dien_tich).replace('.', ',') + ' m²' + (g.dien_tich > 0 ? ' · ' + M.tien(g.tong / g.dien_tich) + ' đ/m²' : '') + (lai ? '<br>' + lai : '') + (g.chua_loi_nhuan ? '<br><span style="color:#8a2219">Hệ nhôm có đặt % lợi nhuận — số trên chưa cộng phần đó.</span>' : '');
      const ct = h('details', { class: 'ct-gia' }, [h('summary', { text: 'Chi tiết ' + g.dong.length + ' dòng giá' }), h('table', null, [h('tbody', null, g.dong.map((x) => h('tr', null, [h('td', { text: x.ten }), h('td', { class: 's', text: M.tien(x.don_gia) + ' × ' + String(x.sl).replace('.', ',') }), h('td', { class: 's', text: M.tien(x.thanh_tien) })])))])]);
      o.appendChild(ct);
    } catch (e) {
      if (this.kq !== kq) return;
      o.textContent = 'Chưa tính được giá: ' + (e && e.message ? e.message : e);
    }
  };

  // ------------------------------------------------------------------ mẫu riêng của xưởng
  U.hoiLuuMau = function () {
    const self = this, f = this.f;
    const ma = h('input', { type: 'text', placeholder: 'Mã, vd X1', style: 'width:90px', value: '' });
    const ten = h('input', { type: 'text', placeholder: 'Tên mẫu', value: M.moTa(f) });
    this.hoi = { html: 'Lưu cấu tạo đang nhập thành <b>mẫu của xưởng</b> (kèm kích thước ' + M.ghi(f.rong) + ' × ' + M.ghi(f.cao) + ' làm mặc định):', o: h('div', { class: 'hang', style: 'margin:6px 0 0' }, [ma, ten]), nut: [
      { ten: 'Lưu mẫu', chinh: true, lam: () => {
        const m = ma.value.trim().toUpperCase().replace(/\s+/g, '');
        if (!m) { self.kq = { loai: 'loi', html: 'Chưa nhập mã mẫu.' }; return; }
        if (M.MAU.some((x) => x.ma === m)) { self.kq = { loai: 'loi', html: 'Mã ' + esc(m) + ' trùng mẫu có sẵn — chọn mã khác.' }; return; }
        const x = { ma: m, nhom: f.loai, rieng: true, ten: ten.value.trim() || M.moTa(f), rong: f.rong, cao: f.cao, cau_hinh: { chinh: f.chinh, tren: f.tren, duoi: f.duoi, trai: f.trai, phai: f.phai, mo: f.mo, do_suot: f.do_suot, khung: f.khung, tu_do: f.tu_do || null } };
        self.cd.mau_rieng = (self.cd.mau_rieng || []).filter((y) => y.ma !== m).concat([x]);
        if (f.he_nhom) self.cd.he_nhom_theo_mau[m] = f.he_nhom;
        ghi(KHO.cd, self.cd);
        self.f.ma_mau = m; self.f.ten = x.ten; self.nhom = 'rieng'; self.veNhomMau();
        self.kq = { loai: 'tot', html: 'Đã lưu mẫu <b>' + esc(m) + '</b> — nằm trong nhóm "Mẫu của xưởng".' };
      } }, { ten: 'Thôi', lam: () => {} }] };
    this.veNut();
  };

  // ------------------------------------------------------------------ THẺ DANH SÁCH
  U.luuDs = function () { ghi(KHO.ds, this.ds); };
  U.timDong = function (id) { return this.ds.filter((d) => d.id === id)[0] || null; };
  U.demDs = function () {
    const b = this.e.the.children[1];
    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu').length;
    b.textContent = 'Danh sách' + (this.ds.length ? ' · ' + (con ? con + '/' : '') + this.ds.length : '');
  };
  U._idMoi = function () { this._id += 1; return 'd' + Date.now().toString(36) + this._id; };
  U.kyHieuTuDong = function (loai) {
    const tien = loai === 'cua_so' ? 'S' : loai === 'vach' ? 'V' : 'D';
    const da_co = {};
    (this.ds || []).forEach((d) => { if (d.cau_hinh && d.cau_hinh.ky_hieu) da_co[String(d.cau_hinh.ky_hieu).toUpperCase()] = 1; });
    let n = 1;
    while (da_co[tien + n] || da_co[tien + (n < 10 ? '0' + n : n)]) n += 1;
    return tien + n;
  };
  U.themVaoDs = function () {
    const self = this;
    const f = JSON.parse(JSON.stringify(this.f));
    const tu_dong = !String(f.ky_hieu || '').trim();
    if (tu_dong) f.ky_hieu = this.kyHieuTuDong(f.loai);
    this.ghiLichSuDs('Thêm cửa ' + (f.ky_hieu || ''));
    const id = this._idMoi();
    if (this.anh_ve_cuoi) this.anh[id] = this.anh_ve_cuoi;
    const dong_moi = { id: id, cau_hinh: f, trang_thai: 'cho' };
    if (M.uocTinhBo) {
      const fc = this.cauHinhDong(dong_moi);
      const ten_he = this.tenHe(fc.he_nhom) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      dong_moi.gia = M.uocTinhBo(fc, this.cd, ten_he);
    }
    this.ds.push(dong_moi);
    this._vua_them_id = id;
    this.luuDs(); this.demDs();
    this.kq = {
      loai: 'tot',
      html: 'Đã thêm <b>' + esc(f.ky_hieu || M.moTa(f)) + '</b> (' + M.ghi(f.rong) + '×' + M.ghi(f.cao) + (dong_moi.gia ? ' · 💰 <b>' + M.tien(dong_moi.gia.tong) + ' đ</b>' : '') + ') vào loạt cửa (' + this.ds.length + ' dòng).',
      nut: [
        h('button', { class: 'nut nho luu-ngay', title: 'Tự động vẽ và lưu toàn bộ danh sách vào đơn hàng trên WindoorCraft', text: '⚡ Lưu cả loạt (' + this.ds.length + ' bộ) vào đơn WindoorCraft', onclick: () => self.chayLoNgay(false) }),
        h('button', { class: 'nut nho chinh', title: 'Mở ngay tờ Báo giá A4 có hình vẽ cửa', text: '📄 Mở Báo giá', onclick: () => self.moBaoGia() }),
        h('button', { class: 'nut nho', text: 'Xem Danh sách', onclick: () => self.doiThe('ds') }),
      ],
    };
    if (!tu_dong) {
      const ke = M.kyHieuKe(f.ky_hieu);
      if (ke && ke !== f.ky_hieu) { this.f.ky_hieu = ke; this.e.ky_hieu.value = ke; ghi(KHO.f, this.f); }
    }
    this.veNut();
  };
  U.capNhatDong = function () {
    const d = this.timDong(this.sua);
    if (d) {
      this.ghiLichSuDs('Cập nhật cửa ' + ((d.cau_hinh && d.cau_hinh.ky_hieu) || ''));
      d.cau_hinh = JSON.parse(JSON.stringify(this.f));
      if (d.trang_thai !== 'da_luu') d.trang_thai = 'cho';
      d.loi = '';
      delete d.can_chon_mau;
      delete d.gia;
      delete this.anh[d.id];
      if (M.uocTinhBo) {
        const fc = this.cauHinhDong(d);
        const ten_he = this.tenHe(fc.he_nhom) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(fc, this.cd, ten_he);
      }
      this.luuDs();
    }
    this.sua = null;
    this.kq = { loai: 'tot', html: 'Đã cập nhật dòng trong danh sách.' };
    this.doiThe('ds');
  };
  /** Hệ nhôm sẽ dùng cho một dòng: gán riêng → nhớ theo mẫu → null (hệ đang chọn) */
  U.heCuaDong = function (d) { const c = d.cau_hinh; return this.heCo(c.he_nhom || this.cd.he_nhom_theo_mau[c.ma_mau], this.mauCuaF(c), c.he_nhom ? c.he_nhom_ten : '') || null; };
  U.tenHe = function (id) { const p = (this.he || []).filter((x) => Number(x.id) === Number(id))[0]; return p ? p.ten : ''; };

  /** Thanh trạng thái & nút đồng bộ 2 chiều với Đơn hàng WindoorCraft ở đầu thẻ Danh sách */
  U.veThanhDonWc = function (ban) {
    const self = this;
    if (this.rieng) return null; // thanh đơn hàng WindoorCraft
    let tt = null;
    try { tt = this.dr.sanSang().ok ? this.dr.trangThai() : this.tt; } catch (e) { tt = this.tt; }
    const ma_don_wc = (tt && tt.ma_don) || '';
    let ds_bo_wc = [];
    try { ds_bo_wc = ma_don_wc ? this.dr.dsBoCuaDon(ma_don_wc) : []; } catch (e) { ds_bo_wc = []; }
    const ds_ve = (this.ds || []).filter((d) => !d.can_chon_mau);
    const da_luu = ds_ve.filter((d) => d.trang_thai === 'da_luu');
    const con = ds_ve.filter((d) => d.trang_thai !== 'da_luu');
    const ds_ma_don = Array.from(new Set(da_luu.map((d) => d.ma_don).filter(Boolean)));
    const ma_don_hien = ma_don_wc || (ds_ma_don.length ? ds_ma_don[ds_ma_don.length - 1] : '');
    const bo_wc_chua_co = ds_bo_wc.filter((b) => !this.ds.some((d) => String(d.ma_bo || '') === String(b.id)));
    const co_ban_ve_tay = !!(tt && !tt.trong && !tt.ma_bo && !this.ds.length);

    if (!this.ds.length) {
      if (!ds_bo_wc.length && !co_ban_ve_tay) return null;
      return h('div', { class: 'thanh-don-wc chua-luu' }, [
        h('span', { html: ds_bo_wc.length
          ? '📦 <b>Đơn hàng WindoorCraft #' + esc(ma_don_wc) + '</b> đang mở có <b>' + ds_bo_wc.length + ' bộ cửa</b> trên phần mềm.'
          : '📐 Đang có <b>1 bộ cửa (' + esc(tt.ky_hieu || 'C1') + ')</b> trên khung vẽ WindoorCraft.' }),
        h('div', { class: 'nuts-don' }, [
          h('button', { class: 'nut nho chinh', disabled: ban, text: ds_bo_wc.length ? '📥 Đồng bộ ' + ds_bo_wc.length + ' bộ từ đơn #' + ma_don_wc + ' về Danh sách' : '📥 Lấy bộ cửa đang vẽ về Danh sách', onclick: () => self.dongBoTuWindoor() }),
        ]),
      ]);
    }

    if (con.length > 0) {
      const chu = ma_don_hien
        ? '🔄 <b>Đơn WindoorCraft #' + esc(ma_don_hien) + ':</b> Đã lưu <b>' + da_luu.length + '/' + ds_ve.length + '</b> bộ · Còn <b style="color:#b45309">' + con.length + ' bộ chưa lưu</b> vào đơn'
        : '⚠️ <b>Chưa đồng bộ đơn WindoorCraft:</b> Có <b>' + con.length + ' bộ cửa</b> trong danh sách chưa tạo/lưu đơn trên phần mềm';
      return h('div', { class: 'thanh-don-wc chua-luu' }, [
        h('span', { html: chu }),
        h('div', { class: 'nuts-don' }, [
          ma_don_hien && da_luu.length > 0
            ? h('button', { class: 'nut nho luu-ngay', disabled: ban, title: 'Vẽ và lưu tiếp các bộ cửa mới thêm vào đơn #' + ma_don_hien, text: '💾 Lưu tiếp ' + con.length + ' bộ vào đơn #' + ma_don_hien, onclick: () => self.chayLoNgay(false) })
            : h('button', { class: 'nut nho luu-ngay', disabled: ban, title: 'Tự động tạo đơn hàng trên WindoorCraft và vẽ lưu toàn bộ ' + ds_ve.length + ' bộ cửa', text: '⚡ Tạo đơn & Lưu ngay ' + ds_ve.length + ' bộ lên WindoorCraft', onclick: () => self.chayLoNgay(true) }),
          ma_don_hien && da_luu.length > 0
            ? h('button', { class: 'nut nho', disabled: ban, title: 'Tạo một đơn hàng mới hoàn toàn trên WindoorCraft cho cả ' + ds_ve.length + ' bộ', text: '🆕 Tạo đơn mới (' + ds_ve.length + ' bộ)', onclick: () => self.chayLoNgay(true, true) })
            : null,
          bo_wc_chua_co.length > 0
            ? h('button', { class: 'nut nho', disabled: ban, title: 'Lấy thêm ' + bo_wc_chua_co.length + ' bộ cửa có sẵn trong đơn #' + ma_don_wc + ' trên WindoorCraft về Danh sách', text: '📥 Hút ' + bo_wc_chua_co.length + ' bộ từ đơn #' + ma_don_wc, onclick: () => self.dongBoTuWindoor() })
            : null,
          ma_don_hien ? h('button', { class: 'nut nho', disabled: ban, text: '↗ Mở đơn #' + ma_don_hien, onclick: () => self.dr.moDon(ma_don_hien) }) : null,
        ].filter(Boolean)),
      ]);
    }

    return h('div', { class: 'thanh-don-wc da-luu' }, [
      h('span', { html: '✅ <b>Đã đồng bộ Đơn hàng WindoorCraft' + (ma_don_hien ? ' #' + esc(ma_don_hien) : '') + ':</b> Đủ <b>' + da_luu.length + ' bộ cửa</b> đã lưu trên phần mềm' + (bo_wc_chua_co.length ? ' · <b>+' + bo_wc_chua_co.length + ' bộ</b> trên WindoorCraft chưa lấy về' : '') }),
      h('div', { class: 'nuts-don' }, [
        bo_wc_chua_co.length > 0
          ? h('button', { class: 'nut nho chinh', disabled: ban, text: '📥 Hút thêm ' + bo_wc_chua_co.length + ' bộ từ đơn #' + ma_don_wc, onclick: () => self.dongBoTuWindoor() })
          : null,
        ma_don_hien ? h('button', { class: 'nut nho', disabled: ban, text: '↗ Mở đơn #' + ma_don_hien, onclick: () => self.dr.moDon(ma_don_hien) }) : null,
        h('button', { class: 'nut nho', disabled: ban, title: 'Vẽ và lưu lại toàn bộ danh sách sang một đơn hàng mới trên WindoorCraft', text: '🆕 Lưu sang đơn mới', onclick: () => self.chayLoNgay(true, true) }),
      ].filter(Boolean)),
    ]);
  };
  /** Đồng bộ (hút) các bộ cửa từ đơn hàng đang mở trên WindoorCraft (hoặc bản vẽ đang mở) về Danh sách */
  U.dongBoTuWindoor = async function () {
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('dongBoTuWindoor');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    const tt = this.dr.trangThai();
    const ma_don = (tt && tt.ma_don) || '';
    const ds_bo = ma_don ? this.dr.dsBoCuaDon(ma_don) : [];
    this.kq_lo = null; this.hoi = null;

    // Trường hợp chưa lưu đơn nhưng trên khung vẽ đang có bộ cửa
    if (!ds_bo.length) {
      const info = typeof this.dr.docBanVeHienTai === 'function' ? this.dr.docBanVeHienTai(this.cd) : null;
      if (!info) {
        this.kq_lo = { loai: 'cb', html: 'Trên WindoorCraft hiện chưa có đơn hàng hay bản vẽ nào đang mở để đồng bộ.' };
        return this.veDs();
      }
      let g = null;
      try { g = this._goiGia(await this.dr.tinhGia(), { kinh: { ten: info.kinh } }); } catch (e) { g = null; }
      if (!g && M.uocTinhBo) g = M.uocTinhBo(info.cau_hinh, this.cd, info.ten_he);
      const id = this._idMoi();
      if (info.anh) this.anh[id] = info.anh;
      this.ds.push({
        id: id,
        cau_hinh: info.cau_hinh,
        trang_thai: info.ma_bo ? 'da_luu' : 'da_ve',
        ma_bo: info.ma_bo || '',
        ma_don: info.ma_don || '',
        gia: g,
      });
      this.dang_mo = info.ma_bo ? null : id;
      this.luuDs(); this.demDs();
      this.kq_lo = { loai: 'tot', html: '📥 Đã lấy bộ <b>' + esc(info.ky_hieu) + '</b> (' + M.ghi(info.rong) + ' × ' + M.ghi(info.cao) + ') từ khung vẽ WindoorCraft vào Danh sách.' };
      return this.veDs();
    }

    const bo_dau = (tt && tt.ma_bo) || '';
    this.lo = { i: 0, tong: ds_bo.length, dung: false, ten: '', viec: 'dong_bo' };
    let them = 0, cap_nhat = 0;
    try {
      for (let i = 0; i < ds_bo.length; i++) {
        if (this.lo.dung) break;
        const b = ds_bo[i];
        this.lo.i = i; this.lo.ten = b.ky_hieu || ('Bộ #' + b.id);
        this.veDs();
        if (typeof this.dr.moBoTrongDon === 'function') await this.dr.moBoTrongDon(b.id, ma_don);
        const info = typeof this.dr.docBanVeHienTai === 'function' ? this.dr.docBanVeHienTai(this.cd) : null;
        let d = this.ds.filter((x) => String(x.ma_bo || '') === String(b.id))[0]
          || this.ds.filter((x) => !x.ma_bo && String((x.cau_hinh && x.cau_hinh.ky_hieu) || '').toUpperCase() === String(b.ky_hieu || '').toUpperCase())[0]
          || null;
        const cau_hinh = info ? info.cau_hinh : M.chuanHoa({ ma_mau: 'D2Q', loai: 'cua_di', rong: 1200, cao: 2200, ky_hieu: b.ky_hieu, so_luong: b.so_luong }, this.cd);
        cau_hinh.ky_hieu = b.ky_hieu || cau_hinh.ky_hieu;
        cau_hinh.so_luong = b.so_luong || cau_hinh.so_luong || 1;
        let g = null;
        try { g = this._goiGia(await this.dr.tinhGia(), { kinh: { ten: cau_hinh.kinh } }); } catch (e) { g = null; }
        if (!g && M.uocTinhBo) g = M.uocTinhBo(cau_hinh, this.cd, (info && info.ten_he) || '');
        if (!d) {
          d = { id: this._idMoi(), cau_hinh: cau_hinh, trang_thai: 'da_luu', ma_bo: String(b.id), ma_don: String(ma_don), gia: g };
          this.ds.push(d);
          them += 1;
        } else {
          d.cau_hinh = cau_hinh;
          d.trang_thai = 'da_luu';
          d.ma_bo = String(b.id);
          d.ma_don = String(ma_don);
          if (g) d.gia = g;
          delete d.can_chon_mau;
          cap_nhat += 1;
        }
        if (info && info.anh) this.anh[d.id] = info.anh;
      }
      if (bo_dau && typeof this.dr.moBoTrongDon === 'function') await this.dr.moBoTrongDon(bo_dau, ma_don);
    } finally {
      this.lo = null;
    }
    this.luuDs(); this.demDs(); this.nhip();
    this.kq_lo = {
      loai: 'tot',
      html: '✅ Đã đồng bộ <b>' + (them + cap_nhat) + ' bộ cửa</b> từ Đơn hàng WindoorCraft <b>#' + esc(ma_don) + '</b> về Danh sách' + (them ? ' (thêm mới ' + them + ' bộ)' : '') + (cap_nhat ? ' (cập nhật ' + cap_nhat + ' bộ)' : '') + '.',
      nut: this.nutSauLuu(ma_don),
    };
    return this.veDs();
  };
  U.dungDs = function () { this.demDs(); };
  /** Thanh nhập nhanh Khách hàng · Công trình & Quản lý Tủ đơn đã lưu ngay trên thẻ Danh sách */
  U.veThanhKhachDs = function (ban) {
    const self = this;
    this.tu_don = doc(KHO.tu_don, []) || [];
    const o_kh = h('input', { type: 'text', class: 'o-khach-ds', value: this.cd.bao_gia_khach || '', placeholder: 'Tên khách / SĐT…', title: 'Nhập tên khách hàng hoặc SĐT (tự động đưa vào Báo giá, Tin nhắn Zalo, Bản vẽ & Phiếu giao)' });
    o_kh.addEventListener('change', () => { self.cd.bao_gia_khach = o_kh.value.trim(); ghi(KHO.cd, self.cd); });
    const o_ct = h('input', { type: 'text', class: 'o-ct-ds', value: this.cd.bao_gia_cong_trinh || '', placeholder: 'Công trình / Địa chỉ…', title: 'Nhập tên công trình hoặc địa chỉ lắp đặt' });
    o_ct.addEventListener('change', () => { self.cd.bao_gia_cong_trinh = o_ct.value.trim(); ghi(KHO.cd, self.cd); });
    return h('div', { class: 'thanh-khach-ds' }, [
      h('div', { class: 'o-khach-wrap' }, [h('b', { text: '👤 Khách:' }), o_kh]),
      h('div', { class: 'o-khach-wrap' }, [h('b', { text: '🏗 Công trình:' }), o_ct]),
      h('button', { class: 'nut nho', disabled: ban || !this.ds.length, title: 'Lưu danh sách cửa & thông tin khách hàng hiện tại vào Tủ đơn để mở lại bất cứ lúc nào', text: '💾 Cất vào Tủ đơn', onclick: () => { self.cd.bao_gia_khach = o_kh.value.trim(); self.cd.bao_gia_cong_trinh = o_ct.value.trim(); ghi(KHO.cd, self.cd); self.luuVaoTuDon(false); } }),
      h('button', { class: 'nut nho', disabled: ban, style: this._mo_tu_don ? 'background:#17365d;color:#fff;border-color:#17365d' : '', title: 'Mở Tủ đơn chứa các báo giá / đơn hàng khách đã lưu trên máy', text: '📂 Tủ đơn (' + this.tu_don.length + ')', onclick: () => { self._mo_tu_don = !self._mo_tu_don; self.veDs(); } }),
      h('button', { class: 'nut nho', disabled: ban || (!this.ds.length && !this.cd.bao_gia_khach && !this.cd.bao_gia_cong_trinh), title: 'Tự động cất đơn đang làm vào Tủ đơn (nếu có cửa) và mở danh sách trống để báo giá cho khách mới', text: '🆕 Đơn khách mới', onclick: () => { self.cd.bao_gia_khach = o_kh.value.trim(); self.cd.bao_gia_cong_trinh = o_ct.value.trim(); ghi(KHO.cd, self.cd); self.donKhachMoi(); } }),
    ]);
  };
  /** Lưu danh sách cửa hiện tại vào Tủ đơn (localStorage mnwd.tudon) */
  U.luuVaoTuDon = function (im) {
    if (!this.ds || !this.ds.length) return null;
    const self = this;
    this.tu_don = doc(KHO.tu_don, []) || [];
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
    });
    const bgia = M.bangBaoGia(this.ds, this.cd.bao_gia, this.cd);
    const ma_don = Array.from(new Set(this.ds.map((d) => d.ma_don).filter(Boolean)))[0] || (this.tt && this.tt.ma_don) || '';
    const khach = (this.cd.bao_gia_khach || '').trim() || (ma_don ? ('Đơn #' + ma_don) : ('Khách ngày ' + new Date().toLocaleDateString('vi-VN')));
    const cong_trinh = (this.cd.bao_gia_cong_trinh || '').trim();
    const id_tim = this._ma_tu_don || (ma_don ? ('wc_' + ma_don) : '');
    let muc = this.tu_don.filter((x) => (id_tim && x.id === id_tim) || (ma_don && x.ma_don === ma_don) || (x.khach === khach && x.cong_trinh === cong_trinh))[0] || null;
    const ban_sao = JSON.parse(JSON.stringify(this.ds));
    if (!muc) {
      muc = { id: id_tim || ('td_' + Date.now().toString(36)), tao_luc: Date.now() };
      this.tu_don.unshift(muc);
    }
    muc.khach = khach;
    muc.cong_trinh = cong_trinh;
    muc.ma_don = String(ma_don || '');
    muc.so_dong = this.ds.length;
    muc.so_bo = bgia.so_bo || this.ds.reduce((a, d) => a + ((d.cau_hinh && d.cau_hinh.so_luong) || 1), 0);
    muc.dien_tich = bgia.dien_tich || 0;
    muc.tong = bgia.tong || 0;
    muc.cap_nhat = Date.now();
    muc.ds = ban_sao;
    if (this.tu_don.length > 50) this.tu_don.length = 50;
    this._ma_tu_don = muc.id;
    ghi(KHO.tu_don, this.tu_don);
    if (!im) {
      this.kq_lo = { loai: 'tot', html: '💾 Đã lưu đơn <b>' + esc(khach) + (cong_trinh ? ' — ' + esc(cong_trinh) : '') + '</b> (' + muc.so_bo + ' bộ · <b>' + M.tien(muc.tong) + ' đ</b>) vào <b>📂 Tủ đơn</b>.' };
      this.veDs();
    }
    return muc;
  };
  /** Bắt đầu đơn khách hàng mới (tự động cất đơn hiện tại vào Tủ đơn trước để không bao giờ mất) */
  U.donKhachMoi = function () {
    let da_cat = null;
    if (this.ds && this.ds.length) da_cat = this.luuVaoTuDon(true);
    this.ds = [];
    this.dang_mo = null;
    this._ma_tu_don = '';
    this.cd.bao_gia_khach = '';
    this.cd.bao_gia_cong_trinh = '';
    ghi(KHO.cd, this.cd);
    this.luuDs();
    this.demDs();
    try { if (this.dr.sanSang().ok) this.dr.donMoi(); } catch (e) { /* bỏ qua */ }
    this.kq_lo = {
      loai: 'tot',
      html: (da_cat ? '✅ Đã tự động cất đơn <b>' + esc(da_cat.khach) + '</b> (' + da_cat.so_bo + ' bộ) vào <b>📂 Tủ đơn (' + this.tu_don.length + ')</b> và ' : '✅ Đã ') + 'mở danh sách mới trắng tinh cho khách hàng tiếp theo!',
    };
    this.veDs();
  };
  /** Hộp danh sách các đơn / báo giá đã lưu trong Tủ đơn */
  U.veHopTuDon = function (ban) {
    if (!this._mo_tu_don) return null;
    const self = this;
    this.tu_don = doc(KHO.tu_don, []) || [];
    if (!this.tu_don.length) {
      return h('div', { class: 'hop-tu-don' }, [
        h('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, [
          h('b', { text: '📂 Tủ đơn & Báo giá đã lưu (0)' }),
          h('button', { class: 'nut nho', text: 'Đóng', onclick: () => { self._mo_tu_don = false; self.veDs(); } }),
        ]),
        h('div', { class: 'nho2', style: 'margin-top:4px', text: 'Chưa có đơn nào trong tủ. Bấm "💾 Cất vào Tủ đơn" hoặc "🆕 Đơn khách mới" để lưu báo giá của từng khách riêng biệt.' }),
      ]);
    }
    const ds_el = this.tu_don.map((m) => {
      const ngay = m.cap_nhat ? new Date(m.cap_nhat).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '';
      return h('div', { class: 'dong-tu-don' }, [
        h('div', { style: 'min-width:180px;flex:1' }, [
          h('div', { html: '👤 <b>' + esc(m.khach || 'Khách hàng') + '</b>' + (m.cong_trinh ? ' · <span style="color:#0f4c81">' + esc(m.cong_trinh) + '</span>' : '') + (m.ma_don ? ' <span class="tt da_luu">Đơn #' + esc(m.ma_don) + '</span>' : '') }),
          h('div', { class: 'nho2', html: '📦 <b>' + (m.so_bo || 0) + ' bộ</b> (' + String(m.dien_tich || 0).replace('.', ',') + ' m²) · 💰 <b style="color:#17365d">' + M.tien(m.tong || 0) + ' đ</b>' + (ngay ? ' · 🕒 ' + esc(ngay) : '') }),
        ]),
        h('div', { style: 'display:flex;gap:4px;flex-wrap:wrap' }, [
          h('button', { class: 'nut nho chinh', disabled: ban, title: 'Mở đơn hàng này lên bảng Danh sách', text: '📂 Mở đơn', onclick: () => self.napTuDon(m.id, false) }),
          h('button', { class: 'nut nho', disabled: ban, title: 'Gộp thêm các bộ cửa của đơn này vào danh sách đang mở', text: '+ Gộp vào DS', onclick: () => self.napTuDon(m.id, true) }),
          h('button', { class: 'nut nho', disabled: ban, title: 'Xuất file Excel báo giá của đơn này', text: '📊 Excel', onclick: () => self.xuatExcelBaoGia(m.ds, m.khach, m.cong_trinh) }),
          h('button', { class: 'nut nho nguy', disabled: ban, title: 'Xoá đơn này khỏi Tủ đơn', text: 'Xoá', onclick: () => { self.tu_don = self.tu_don.filter((x) => x.id !== m.id); ghi(KHO.tu_don, self.tu_don); self.veDs(); } }),
        ]),
      ]);
    });
    return h('div', { class: 'hop-tu-don' }, [
      h('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:4px' }, [
        h('b', { style: 'color:#0a2540', text: '📂 Tủ đơn & Báo giá khách hàng đã lưu (' + this.tu_don.length + ' đơn):' }),
        h('button', { class: 'nut nho', text: 'Đóng ×', onclick: () => { self._mo_tu_don = false; self.veDs(); } }),
      ]),
      h('div', { style: 'max-height:210px;overflow:auto' }, ds_el),
    ]);
  };
  /** Nạp 1 đơn từ Tủ đơn lên Danh sách (gop=true thì nối thêm vào danh sách hiện tại) */
  U.napTuDon = function (id, gop) {
    this.tu_don = doc(KHO.tu_don, []) || [];
    const m = this.tu_don.filter((x) => x.id === id)[0];
    if (!m || !Array.isArray(m.ds)) return;
    if (!gop && this.ds && this.ds.length && this._ma_tu_don !== id) {
      this.luuVaoTuDon(true);
    }
    const ds_moi = JSON.parse(JSON.stringify(m.ds)).map((d) => Object.assign({}, d, { id: this._idMoi() }));
    if (gop) {
      this.ds = (this.ds || []).concat(ds_moi);
    } else {
      this.ds = ds_moi;
      this.cd.bao_gia_khach = m.khach || '';
      this.cd.bao_gia_cong_trinh = m.cong_trinh || '';
      this._ma_tu_don = m.id;
      ghi(KHO.cd, this.cd);
    }
    this._mo_tu_don = false;
    this.luuDs(); this.demDs();
    this.kq_lo = { loai: 'tot', html: '📂 Đã ' + (gop ? 'gộp thêm ' : 'mở ') + '<b>' + ds_moi.length + ' dòng cửa</b> của khách <b>' + esc(m.khach || '') + '</b>.' };
    this.veDs();
  };
  /** Lưu 1 mốc lịch sử để Hoàn tác (Undo) thao tác xoá / sửa trong bảng Danh sách */
  U.ghiLichSuDs = function (nhan) {
    this._lich_su_ds = this._lich_su_ds || [];
    try {
      this._lich_su_ds.push({ nhan: nhan || 'thao tác trước', ds: JSON.parse(JSON.stringify(this.ds || [])) });
      if (this._lich_su_ds.length > 15) this._lich_su_ds.shift();
    } catch (e) { /* bỏ qua */ }
  };
  /** Hoàn tác (Undo) thao tác gần nhất trên bảng Danh sách */
  U.hoanTacDs = function () {
    if (!this._lich_su_ds || !this._lich_su_ds.length) return;
    const moc = this._lich_su_ds.pop();
    if (!moc || !Array.isArray(moc.ds)) return;
    this.ds = moc.ds;
    this.luuDs(); this.demDs();
    this.kq_lo = { loai: 'tot', html: '↩ Đã hoàn tác: <b>' + esc(moc.nhan || '') + '</b> (' + this.ds.length + ' dòng cửa).' };
    this.veDs();
  };
  /** Sắp xếp thứ tự dòng cửa Lên (huong=-1) hoặc Xuống (huong=1) trong bảng Danh sách */
  U.diChuyenDong = function (id, huong) {
    const idx = this.ds.findIndex((x) => x.id === id);
    const dich = idx + (huong < 0 ? -1 : 1);
    if (idx < 0 || dich < 0 || dich >= this.ds.length) return;
    this.ghiLichSuDs('Đổi vị trí dòng ' + ((this.ds[idx].cau_hinh && this.ds[idx].cau_hinh.ky_hieu) || ''));
    const tam = this.ds[idx];
    this.ds[idx] = this.ds[dich];
    this.ds[dich] = tam;
    this.luuDs(); this.veDs();
  };
  /** Đổi nhanh Chiều mở (Mở ngoài ↔ Mở trong) & Tay bản lề ngay khi bấm vào hình vẽ thu nhỏ trong bảng Danh sách */
  U.doiNhanhMoDong = function (d) {
    if (this.ban || this.lo || !d || d.can_chon_mau || !d.cau_hinh) return;
    this.ghiLichSuDs('Đổi chiều mở cửa ' + (d.cau_hinh.ky_hieu || ''));
    const c = d.cau_hinh;
    const k = c.chinh && c.chinh.kieu;
    if (k === 'quay' && Number(c.chinh.so) === 1) {
      const hg = c.chinh.huong === 'phai' ? 'phai' : 'trai';
      const mo = c.mo === 'trong' ? 'trong' : 'ngoai';
      if (hg === 'trai' && mo === 'ngoai') { c.chinh.huong = 'phai'; c.mo = 'ngoai'; }
      else if (hg === 'phai' && mo === 'ngoai') { c.chinh.huong = 'trai'; c.mo = 'trong'; }
      else if (hg === 'trai' && mo === 'trong') { c.chinh.huong = 'phai'; c.mo = 'trong'; }
      else { c.chinh.huong = 'trai'; c.mo = 'ngoai'; }
    } else {
      c.mo = c.mo === 'trong' ? 'ngoai' : 'trong';
    }
    this.luuDs(); this.veDs();
  };
  /** Đổi nhanh Mẫu cửa (D1Q, D2QT, S2L...) trực tiếp tại cột Mẫu trong bảng Danh sách */
  U.suaNhanhMau = function (d, el) {
    if (this.ban || this.lo || !d || !el || el.querySelector('select')) return;
    const self = this, c = d.cau_hinh;
    const sel = h('select', {
      style: 'height:22px;font-size:11.5px;width:128px;border:1.5px solid #0052cc;border-radius:4px;background:#fffef2;font-weight:700;color:#0a2540',
      title: 'Chọn mẫu cửa mới cho dòng này',
      onclick: (ev) => ev.stopPropagation(),
    }, self.dsMau().map((x) => h('option', { value: x.ma, selected: x.ma === c.ma_mau, text: x.ma + ' — ' + x.ten.replace(/^Cửa (đi|sổ) /, '') })));
    el.textContent = '';
    el.appendChild(sel);
    sel.focus();
    let da_xong = false;
    const dong = (doi) => {
      if (da_xong) return;
      da_xong = true;
      if (doi && sel.value && sel.value !== c.ma_mau) {
        const xm = M.timMau(sel.value, self.cd.mau_rieng);
        if (xm) {
          self.ghiLichSuDs('Đổi mẫu cửa ' + (c.ky_hieu || '') + ' sang ' + xm.ma);
          const giu_vt = c.vi_tri || '';
          const giu_kh = c.ky_hieu || '';
          const giu_sl = c.so_luong || 1;
          const giu_ki = c.kinh || '';
          d.cau_hinh = M.apMau(c, xm, self.cd, true);
          d.cau_hinh.ky_hieu = giu_kh;
          d.cau_hinh.vi_tri = giu_vt;
          d.cau_hinh.so_luong = giu_sl;
          d.cau_hinh.kinh = giu_ki;
          if (self.cd.he_nhom_theo_mau && self.cd.he_nhom_theo_mau[xm.ma]) {
            d.cau_hinh.he_nhom = self.cd.he_nhom_theo_mau[xm.ma];
          }
          if (M.uocTinhBo) {
            const fc = self.cauHinhDong(d);
            const ten_he = self.tenHe(fc.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
            d.gia = M.uocTinhBo(fc, self.cd, ten_he);
          }
          self.luuDs();
        }
      }
      self.veDs();
    };
    sel.addEventListener('change', () => dong(true));
    sel.addEventListener('blur', () => dong(false));
    sel.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); dong(false); }
      else if (ev.key === 'Enter') { ev.preventDefault(); dong(true); }
    });
  };
  /** Sửa nhanh Ký hiệu · Vị trí · Kính ngay tại ô đầu tiên trong bảng Danh sách */
  U.suaNhanhKhVt = function (d, td) {
    if (this.ban || this.lo || !d || !td || td.querySelector('input')) return;
    const self = this, c = d.cau_hinh;
    const inp_kh = h('input', { type: 'text', value: c.ky_hieu || '', placeholder: 'Ký hiệu (D1…)', title: 'Ký hiệu cửa (VD: D1, S1)' });
    const inp_vt = h('input', { type: 'text', value: c.vi_tri || '', placeholder: 'Vị trí (Phòng ngủ…)', title: 'Vị trí lắp đặt (VD: Tầng 1 - Phòng khách)' });
    const inp_ki = h('input', { type: 'text', value: c.kinh || '', placeholder: 'Kính (6.38mm…)', title: 'Loại kính (để trống = mặc định theo hệ nhôm)' });
    const hop = h('div', { class: 'hop-sua-nhanh-ds', onclick: (ev) => ev.stopPropagation() }, [inp_kh, inp_vt, inp_ki]);
    td.textContent = '';
    td.appendChild(hop);
    inp_vt.focus(); inp_vt.select();
    let da_xong = false;
    const luu = (huy) => {
      if (da_xong) return;
      da_xong = true;
      if (!huy) {
        const kh_m = inp_kh.value.trim() || c.ky_hieu;
        const vt_m = inp_vt.value.trim();
        const ki_m = inp_ki.value.trim();
        if (kh_m !== c.ky_hieu || vt_m !== (c.vi_tri || '') || ki_m !== (c.kinh || '')) {
          self.ghiLichSuDs('Sửa thông tin cửa ' + (c.ky_hieu || ''));
          const doi_ki = ki_m !== (c.kinh || '');
          c.ky_hieu = kh_m; c.vi_tri = vt_m; c.kinh = ki_m;
          if (doi_ki && M.uocTinhBo && !d.can_chon_mau) {
            const f = self.cauHinhDong(d);
            const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
            d.gia = M.uocTinhBo(f, self.cd, ten_he);
          }
          self.luuDs();
        }
      }
      self.veDs();
    };
    [inp_kh, inp_vt, inp_ki].forEach((inp) => {
      inp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); luu(false); }
        else if (ev.key === 'Escape') { ev.preventDefault(); luu(true); }
      });
    });
    hop.addEventListener('focusout', (ev) => {
      G.setTimeout(() => {
        const ac = self.sh ? self.sh.activeElement : document.activeElement;
        if (!hop.contains(ac)) luu(false);
      }, 60);
    });
  };
  /** Sửa nhanh Đơn giá/m² hoặc Thành tiền trực tiếp tại cột Thành tiền trong bảng Danh sách */
  U.suaNhanhGia = function (d, td) {
    if (this.ban || this.lo || !d || !td || td.querySelector('input')) return;
    const self = this, c = d.cau_hinh;
    if (!d.gia && M.uocTinhBo && !d.can_chon_mau) {
      const f = this.cauHinhDong(d);
      const ten_he = this.tenHe(f.he_nhom) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      d.gia = M.uocTinhBo(f, this.cd, ten_he);
    }
    const dt = (d.gia && d.gia.dien_tich > 0) ? d.gia.dien_tich : Math.round(((Number(c.rong) || 0) * (Number(c.cao) || 0) / 1e6) * (Number(c.so_luong) || 1) * 100) / 100;
    const tong_ht = Math.round((d.gia && (d.gia.gia_ban > 0 ? d.gia.gia_ban : d.gia.tong)) || 0);
    const dg_ht = dt > 0 ? Math.round(tong_ht / dt) : tong_ht;
    const inp = h('input', { type: 'text', class: 'o-sua-nhanh', style: 'width:92px!important', value: String(dg_ht), title: 'Gõ Đơn giá/m² (VD: 1950000) hoặc Tổng thành tiền của dòng rồi nhấn Enter' });
    td.textContent = '';
    td.appendChild(inp);
    inp.focus(); inp.select();
    let da_xong = false;
    const luu = (huy) => {
      if (da_xong) return;
      da_xong = true;
      if (!huy) {
        const so_nhap = Math.round(Number(String(inp.value || '').replace(/[^0-9]/g, '')) || 0);
        if (so_nhap > 0) {
          self.ghiLichSuDs('Sửa giá cửa ' + (c.ky_hieu || ''));
          d.gia = d.gia || { dien_tich: dt, uoc_tinh: true };
          const tong_moi = (dt > 1.05 && so_nhap <= 4500000) ? Math.round(so_nhap * dt) : so_nhap;
          d.gia.tong = tong_moi;
          d.gia.gia_ban = tong_moi;
          self.luuDs();
        }
      }
      self.veDs();
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); luu(false); }
      else if (ev.key === 'Escape') { ev.preventDefault(); luu(true); }
    });
    inp.addEventListener('blur', () => luu(false));
  };
  /** Nhân bản (Copy) 1 dòng cửa ngay trong bảng Danh sách, tự tăng ký hiệu (D1 → D2) */
  U.nhanBanDong = function (id) {
    const idx = this.ds.findIndex((x) => x.id === id);
    if (idx < 0) return;
    this.ghiLichSuDs('Nhân bản cửa ' + ((this.ds[idx].cau_hinh && this.ds[idx].cau_hinh.ky_hieu) || ''));
    const goc = this.ds[idx];
    const c = JSON.parse(JSON.stringify(goc.cau_hinh || {}));
    const ds_kh = new Set(this.ds.map((x) => String((x.cau_hinh && x.cau_hinh.ky_hieu) || '').toUpperCase()));
    let kh_moi = M.kyHieuKe(c.ky_hieu || '');
    while (kh_moi && ds_kh.has(kh_moi.toUpperCase())) {
      const tiep = M.kyHieuKe(kh_moi);
      if (tiep === kh_moi) break;
      kh_moi = tiep;
    }
    c.ky_hieu = kh_moi || this.kyHieuTuDong(c.loai);
    const ban_sao = { id: this._idMoi(), cau_hinh: c, trang_thai: 'cho' };
    if (!goc.can_chon_mau && M.uocTinhBo) {
      const f = this.cauHinhDong(ban_sao);
      const ten_he = this.tenHe(f.he_nhom) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      ban_sao.gia = M.uocTinhBo(f, this.cd, ten_he);
    }
    this.ds.splice(idx + 1, 0, ban_sao);
    this.luuDs(); this.demDs(); this.veDs();
  };
  /** Sửa nhanh Rộng × Cao trực tiếp tại ô trong bảng Danh sách */
  U.suaNhanhKt = function (d, td) {
    if (this.ban || this.lo || !d || !td || td.querySelector('input')) return;
    const self = this, c = d.cau_hinh;
    const goc_str = M.ghi(c.rong) + 'x' + M.ghi(c.cao) + (c.tren && c.tren.cao > 0 ? '+' + M.ghi(c.tren.cao) : '');
    const inp = h('input', { type: 'text', class: 'o-sua-nhanh', value: goc_str, title: 'Gõ RộngxCao (VD: 1600x2700 hoặc 1600x2700+500) rồi nhấn Enter' });
    td.textContent = '';
    td.appendChild(inp);
    inp.focus(); inp.select();
    let da_xong = false;
    const luu = (huy) => {
      if (da_xong) return;
      da_xong = true;
      if (!huy) {
        const m = String(inp.value || '').trim().match(/^(\d{3,4})\s*[xX×*]\s*(\d{3,4})(?:\s*\+\s*(\d{2,4}))?$/);
        if (m) {
          const r_moi = Number(m[1]), c_moi = Number(m[2]), t_moi = m[3] ? Number(m[3]) : (c.tren ? c.tren.cao : 0);
          if (r_moi !== c.rong || c_moi !== c.cao || (c.tren && t_moi !== c.tren.cao)) {
            self.ghiLichSuDs('Sửa KT cửa ' + (c.ky_hieu || ''));
            c.rong = r_moi; c.cao = c_moi;
            if (c.tren && m[3] !== undefined) c.tren.cao = t_moi;
            if (d.trang_thai === 'da_luu') d.trang_thai = 'cho';
            const f = self.cauHinhDong(d);
            const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
            d.gia = M.uocTinhBo(f, self.cd, ten_he);
            self.luuDs(); self.demDs();
          }
        }
      }
      self.veDs();
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); luu(false); }
      else if (ev.key === 'Escape') { ev.preventDefault(); luu(true); }
    });
    inp.addEventListener('blur', () => luu(false));
  };
  /** Sửa nhanh Số lượng (SL) trực tiếp tại ô trong bảng Danh sách */
  U.suaNhanhSl = function (d, td) {
    if (this.ban || this.lo || !d || !td || td.querySelector('input')) return;
    const self = this, c = d.cau_hinh;
    const inp = h('input', { type: 'text', class: 'o-sua-nhanh', style: 'width:48px!important', inputmode: 'numeric', value: String(c.so_luong || 1), title: 'Gõ số lượng bộ rồi nhấn Enter' });
    td.textContent = '';
    td.appendChild(inp);
    inp.focus(); inp.select();
    let da_xong = false;
    const luu = (huy) => {
      if (da_xong) return;
      da_xong = true;
      if (!huy) {
        const sl_moi = Math.max(1, Math.round(M.so(inp.value) || 0));
        if (sl_moi !== c.so_luong) {
          self.ghiLichSuDs('Sửa SL cửa ' + (c.ky_hieu || ''));
          c.so_luong = sl_moi;
          if (d.trang_thai === 'da_luu') d.trang_thai = 'cho';
          const f = self.cauHinhDong(d);
          const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
          d.gia = M.uocTinhBo(f, self.cd, ten_he);
          self.luuDs(); self.demDs();
        }
      }
      self.veDs();
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); luu(false); }
      else if (ev.key === 'Escape') { ev.preventDefault(); luu(true); }
    });
    inp.addEventListener('blur', () => luu(false));
  };
  /** Xuất Báo giá ra file Excel (.xlsx) chuẩn đẹp */
  U.xuatExcelBaoGia = function (ds_chon, khach_chon, ct_chon) {
    const self = this;
    const ds_xuat = ds_chon || this.ds || [];
    ds_xuat.forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
    });
    if (!ds_chon) this.luuDs();
    const kh = khach_chon !== undefined ? khach_chon : (this.cd.bao_gia_khach || '');
    const ct = ct_chon !== undefined ? ct_chon : (this.cd.bao_gia_cong_trinh || '');
    const ten_kh = (ct || kh || new Date().toISOString().slice(0, 10)).replace(/[^\w\u00C0-\u1EF9 -]+/g, '').trim().replace(/\s+/g, '-');
    const dl = M.xlsxBaoGia(ds_xuat, this.cd.bao_gia, { khach: kh, cong_trinh: ct, cai_dat: this.cd });
    this.taiVe('bao-gia-cua-' + ten_kh + '.xlsx', dl, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };
  /** Mở trang Hợp đồng Thi công & Đặt cọc Cửa Nhôm Kính (A4 in được / xuất Word) */
  U.moHopDong = function () {
    const self = this;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
    });
    this.luuDs();
    const kh = this.cd.bao_gia_khach || '';
    const ct = this.cd.bao_gia_cong_trinh || '';
    const html = M.htmlHopDong(this.ds, this.cd.bao_gia, { khach: kh, cong_trinh: ct, cai_dat: this.cd, ty_le_coc: 40 });
    return this.moTrang(html, 'hop-dong-cua-nhom-CTG.html');
  };
  /** Bật/tắt bảng So sánh nhanh 3 Phương án Giá (Tiết kiệm · Tiêu chuẩn · Cao cấp) ngay trong thẻ Danh sách */
  U.moSoSanhGia = function () {
    this._mo_so_sanh = !this._mo_so_sanh;
    this.veDs();
  };
  /** Dựng hộp So sánh 3 Phương án Giá (Draho · 3H/Kinlong · Cmech) kèm 1-Click Áp dụng hoặc Copy gửi Zalo */
  U.veHopSoSanh = function (ban) {
    if (!this._mo_so_sanh || !M.soSanh3PhuongAn) return null;
    const self = this;
    const an_von = this.anVon();
    const ss = M.soSanh3PhuongAn(this.ds, this.cd, (d) => self.tenHe(self.heCuaDong(d)) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '');
    const apGoi = (g) => {
      self.cd.gia_von = self.cd.gia_von || {};
      self.cd.gia_von.hang_pk = g.hang_pk;
      ghi(KHO.cd, self.cd);
      (self.ds || []).forEach((d) => {
        if (d.can_chon_mau || !d.cau_hinh) return;
        d.cau_hinh.hang_pk = g.hang_pk;
        if (g.ma === 'cao_cap') d.cau_hinh.kinh = d.cau_hinh.loai === 'cua_di' ? 'Kính cường lực 10mm' : 'Kính dán an toàn 8.38mm';
        else if (g.ma === 'tiet_kiem') d.cau_hinh.kinh = 'Kính dán an toàn 6.38mm';
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        const ut = M.uocTinhBo(f, self.cd, ten_he);
        const dong_g = g.dong.find((x) => x.id === d.id);
        if (dong_g) ut.tong = dong_g.thanh_tien;
        d.gia = ut;
      });
      self.luuDs();
      self._mo_so_sanh = false;
      self.kq_lo = { loai: 'tot', html: '✅ Đã áp dụng <b>' + esc(g.ten) + '</b> (' + esc(g.ten_hang_pk) + ') — Tổng đơn: <b>' + M.tien(g.tong_ban) + ' đ</b>.' };
      self.veDs();
    };
    return h('div', { class: 'hop-sosanh' }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' }, [
        h('b', { style: 'color:#0a2540', text: '⚖️ So sánh 3 Phương án Đầu tư Cửa Nhôm Kính (' + ss.tong_bo + ' bộ · ' + String(ss.tong_m2).replace('.', ',') + ' m²)' }),
        h('div', { style: 'display:flex;gap:5px' }, [
          h('button', { type: 'button', class: 'nut nho chinh', style: 'background:#0068ff;border-color:#0068ff', text: '📋 Copy 3 phương án gửi Zalo', onclick: (ev) => { self.chepChu(ss.tin_zalo); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy! Qua Zalo bấm Ctrl+V'; } }),
          h('button', { type: 'button', class: 'nut nho', text: 'Đóng ✕', onclick: () => { self._mo_so_sanh = false; self.veDs(); } }),
        ]),
      ]),
      h('div', { class: 'luoi-3goi' }, ss.goi.map((g) => h('div', { class: 'the-goi' + (g.ma === 'tieu_chuan' ? ' chuan' : '') }, [
        h('b', { style: 'color:#0a2540;font-size:12px', text: g.nhan + ' — ' + g.ten_hang_pk }),
        h('div', { class: 'nho2', text: g.mo_ta }),
        h('div', { style: 'font-size:14px;font-weight:800;color:#0052cc;margin-top:2px', text: M.tien(g.tong_ban) + ' đ' }),
        h('div', { class: 'nho2', text: '~' + M.tien(g.don_gia_tb_m2) + ' đ/m²' + (g.chenh_lech === 0 ? ' (Gói chuẩn)' : (g.chenh_lech > 0 ? ' (+' + M.tien(g.chenh_lech) + ' đ)' : ' (' + M.tien(g.chenh_lech) + ' đ)')) }),
        an_von ? null : h('div', { class: 'nho2', style: 'color:#15803d;font-weight:600', text: 'Vốn: ' + M.tien(g.tong_von) + ' · Lãi: ' + M.tien(g.tong_lai) + ' (' + String(g.ty_le_lai).replace('.', ',') + '%)' }),
        h('button', { type: 'button', class: 'nut nho' + (g.ma === 'tieu_chuan' ? ' chinh' : ''), disabled: ban, style: 'margin-top:auto', text: '✅ Áp dụng gói ' + g.nhan, onclick: () => apGoi(g) }),
      ]))),
    ]);
  };
  /** Hộp Đổi đồng loạt (Chiều mở · Loại kính · Hãng phụ kiện · Tăng/giảm giá %) cho toàn bộ cửa trong Danh sách */
  U.moDoiDongLoat = function () {
    const self = this;
    if (this._doi_lo) { this._doi_lo = null; return this.veDs(); }
    const sel_mo = h('select', { style: 'height:25px;font-size:12px;width:auto' }, [
      h('option', { value: '', text: '— Giữ nguyên chiều mở —' }),
      h('option', { value: 'ngoai', text: '↗ Đổi tất cả sang Mở ra ngoài' }),
      h('option', { value: 'trong', text: '↙ Đổi tất cả sang Mở vào trong' }),
    ]);
    const sel_pk = h('select', { style: 'height:25px;font-size:12px;width:auto' }, [
      h('option', { value: '', text: '— Giữ nguyên hãng PK —' }),
    ].concat((M.HANG_PK || []).map((x) => h('option', { value: x.ma, text: '🔑 Đổi sang ' + x.ten }))));
    const inp_kinh = h('input', { type: 'text', placeholder: 'VD: Kính dán an toàn 6.38mm (để trống = giữ nguyên)', style: 'height:25px;font-size:12px;width:230px' });
    const inp_pt = h('input', { type: 'text', placeholder: 'VD: +5 hoặc -3 (%)', style: 'height:25px;font-size:12px;width:90px;text-align:right' });
    this._doi_lo = h('div', { class: 'tb hoi' }, [
      h('b', { text: '⚙️ Đổi đồng loạt cho toàn bộ ' + this.ds.length + ' dòng cửa trong Danh sách:' }),
      h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px' }, [
        sel_mo,
        sel_pk,
        h('span', { class: 'nho2', text: 'Kính:' }), inp_kinh,
        h('span', { class: 'nho2', text: 'Chỉnh giá (%):' }), inp_pt,
      ]),
      h('div', { class: 'nuts' }, [
        h('button', { type: 'button', class: 'nut nho chinh', text: '⚡ Áp dụng đồng loạt', onclick: () => {
          self.ghiLichSuDs('Đổi đồng loạt ' + self.ds.length + ' cửa');
          const mo_moi = sel_mo.value;
          const pk_moi = sel_pk.value;
          const kinh_moi = inp_kinh.value.trim();
          const pt_moi = parseFloat(String(inp_pt.value || '').replace(',', '.')) || 0;
          if (pk_moi) { self.cd.gia_von = self.cd.gia_von || {}; self.cd.gia_von.hang_pk = pk_moi; ghi(KHO.cd, self.cd); }
          (self.ds || []).forEach((d) => {
            if (!d || d.can_chon_mau || !d.cau_hinh) return;
            if (mo_moi) d.cau_hinh.mo = mo_moi;
            if (pk_moi) d.cau_hinh.hang_pk = pk_moi;
            if (kinh_moi) d.cau_hinh.kinh = kinh_moi;
            const f = self.cauHinhDong(d);
            const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
            if (!d.gia || d.gia.uoc_tinh || pk_moi || kinh_moi) d.gia = M.uocTinhBo(f, self.cd, ten_he);
            if (pt_moi !== 0 && d.gia && d.gia.tong > 0) d.gia.tong = Math.round(d.gia.tong * (1 + pt_moi / 100));
          });
          self._doi_lo = null;
          self.luuDs(); self.veDs();
        } }),
        h('button', { type: 'button', class: 'nut nho', text: 'Đóng', onclick: () => { self._doi_lo = null; self.veDs(); } }),
      ]),
    ]);
    this.veDs();
  };
  U.veDs = function () {
    const self = this, s = this.e.s.ds;
    try { this.he = this.dr.dsHeNhom(); } catch (e) { this.he = this.he || []; }
    s.textContent = '';
    const ban = !!this.ban || !!this.lo;
    const an_von = this.anVon();
    s.appendChild(this.veThanhKhachDs(ban));
    const hop_td = this.veHopTuDon(ban);
    if (hop_td) s.appendChild(hop_td);
    const so_undo = (this._lich_su_ds && this._lich_su_ds.length) || 0;
    s.appendChild(h('div', { class: 'viec', style: 'margin:0 0 8px' }, [
      h('button', { class: 'nut nho chinh', disabled: ban, title: 'Nhập nhanh 1 loạt cửa (nhiều kích thước cùng lúc) rồi vẽ 1 lần', text: '+ Thêm loạt cửa', onclick: () => self.moThemLo() }),
      h('button', { class: 'nut nho', disabled: ban, title: 'Dán trực tiếp tin nhắn Zalo của khách/thợ (VD: "Cửa chính 4 cánh 2m8x2m7, 3 cửa phòng ngủ 930x2200") hoặc bảng Excel', text: '📋 Dán từ Zalo / Excel', onclick: () => self.moDan() }),
      h('button', { class: 'nut nho', disabled: ban, title: '1-Click tạo trọn bộ cửa mẫu theo Công trình (Nhà ống 3 tầng, Biệt thự 2 tầng, Nhà cấp 4) chuẩn số Đỏ Lỗ Ban', text: '🏠 Combo mẫu', onclick: () => { self._mo_combo = !self._mo_combo; self.veDs(); } }),
      h('button', { class: 'nut nho can-wc', disabled: ban, title: 'Đồng bộ / Lấy các bộ cửa từ đơn hàng đang mở trên WindoorCraft về Danh sách', text: '🔄 Đồng bộ từ Windoor', onclick: () => self.dongBoTuWindoor() }),
      h('span', { style: 'flex:1' }),
      so_undo > 0 ? h('button', { class: 'nut nho', disabled: ban, style: 'background:#fffbeb;border-color:#f59e0b;color:#92400e;font-weight:700', title: 'Hoàn tác (khôi phục) lại thao tác vừa xoá hoặc sửa trong Danh sách', text: '↩ Hoàn tác (' + so_undo + ')', onclick: () => self.hoanTacDs() }) : null,
      (() => {
        const menu = h('details', { class: 'menu-ds' });
        const dong = (f) => () => { menu.open = false; f(); };
        menu.appendChild(h('summary', { class: 'nut nho', title: 'Đổi đồng loạt · Xuất CSV · Xoá hết', text: 'Khác ▾' }));
        menu.appendChild(h('div', { class: 'menu-hop' }, [
          h('button', { class: 'nut nho', disabled: ban || !this.ds.length, title: 'Đổi đồng loạt Chiều mở (Mở ra ngoài / vào trong), Loại kính, Hãng phụ kiện hoặc % đơn giá cho cả đơn', text: '⚙️ Đổi đồng loạt', onclick: dong(() => self.moDoiDongLoat()) }),
          h('button', { class: 'nut nho', disabled: !this.ds.length, text: 'Xuất CSV', onclick: dong(() => self.xuatCsv()) }),
          h('button', { class: 'nut nho nguy', disabled: ban || !this.ds.length, text: 'Xoá hết', onclick: () => { menu.open = false; self.hoi = { html: 'Xoá cả <b>' + self.ds.length + '</b> dòng trong danh sách? (Không đụng tới đơn đã lưu trong WindoorCraft.)', nut: [{ ten: 'Xoá hết', chinh: true, lam: () => { self.ghiLichSuDs('Xoá hết ' + self.ds.length + ' cửa'); self.ds = []; self.dang_mo = null; self.luuDs(); self.demDs(); } }, { ten: 'Thôi', lam: () => {} }] }; self.veDs(); } }),
        ]));
        return menu;
      })(),
    ]));
    const hop_cb = this.veHopCombo ? this.veHopCombo(ban) : null;
    if (hop_cb) s.appendChild(hop_cb);
    const thanh_don = this.veThanhDonWc(ban);
    if (thanh_don) s.appendChild(thanh_don);
    if (this._doi_lo) s.appendChild(this._doi_lo);
    if (this._them_lo) s.appendChild(this._them_lo);
    if (this._dan) s.appendChild(this._dan);
    if (this.hoi) s.appendChild(this.veHoi(this.hoi));
    if (!this.ds.length) {
      if (this.kq_lo) s.appendChild(h('div', { class: 'tb ' + this.kq_lo.loai, html: this.kq_lo.html }, this.kq_lo.nut ? [h('div', { class: 'nuts' }, this.kq_lo.nut)] : []));
      s.appendChild(h('div', { class: 'chua-co', html: 'Chưa có bộ cửa nào.<br>Bấm <b>+ Thêm loạt cửa</b> để nhập nhanh nhiều bộ, bấm <b>🏠 Combo mẫu</b> để tạo trọn bộ cửa nhà ống/biệt thự 1-click, bấm <b>🔄 Đồng bộ từ Windoor</b> để hút đơn đang mở, hoặc mở <b>📂 Tủ đơn</b> để lấy lại báo giá cũ.' }));
      return;
    }
    const tb = h('table');
    tb.appendChild(h('thead', null, [h('tr', null, [h('th', { text: 'Ký hiệu' }), h('th', { text: 'Mẫu' }), h('th', { class: 's', text: 'Rộng × Cao' }), h('th', { class: 's', text: 'SL' }), h('th', { class: 's', text: 'Thành tiền' }), an_von ? null : h('th', { class: 's', text: 'Lãi' }), h('th', { text: 'Trạng thái' }), h('th')])]));
    const th = h('tbody');
    const tangTach = (vt) => {
      const s0 = String(vt || '').trim();
      const m = s0.match(/(tầng\s*\d+|tang\s*\d+|t\d+\b|mặt\s*tiền|tum|áp\s*mái|sân\s*thượng)/i);
      return m ? m[1].replace(/^tang\s*/i, 'Tầng ').replace(/^t(\d+)$/i, 'Tầng $1').replace(/^tầng\s*/i, 'Tầng ') : '';
    };
    const ds_tang = Array.from(new Set(this.ds.map((d) => tangTach(d.cau_hinh && d.cau_hinh.vi_tri)).filter(Boolean)));
    const loc_ht = this._loc_ds || 'tat_ca';
    const khopLoc = (d, ma_loc) => {
      if (!ma_loc || ma_loc === 'tat_ca') return true;
      const c = d.cau_hinh || {};
      if (ma_loc === 'cua_di') return String(c.loai || '').indexOf('cua_di') === 0;
      if (ma_loc === 'cua_so') return String(c.loai || '').indexOf('cua_so') === 0 || c.loai === 'vach';
      if (ma_loc.indexOf('tang:') === 0) return tangTach(c.vi_tri).toLowerCase() === ma_loc.slice(5).toLowerCase();
      return true;
    };
    if (this.ds.length >= 2) {
      const nut_loc = [
        { ma: 'tat_ca', ten: 'Tất cả (' + this.ds.length + ')' },
        { ma: 'cua_di', ten: '🚪 Cửa đi (' + this.ds.filter((d) => khopLoc(d, 'cua_di')).length + ')' },
        { ma: 'cua_so', ten: '🪟 Cửa sổ & Vách (' + this.ds.filter((d) => khopLoc(d, 'cua_so')).length + ')' },
      ].concat(ds_tang.map((tg) => ({ ma: 'tang:' + tg, ten: '🏢 ' + tg + ' (' + this.ds.filter((d) => khopLoc(d, 'tang:' + tg)).length + ')' })));
      const thanh_loc = h('div', { class: 'thanh-loc-ds' }, [
        h('b', { text: '🔍 Lọc nhanh:' }),
      ].concat(nut_loc.map((nl) => h('button', {
        type: 'button',
        class: 'nut-loc-ds' + (loc_ht === nl.ma ? ' dang' : ''),
        text: nl.ten,
        onclick: () => {
          self._loc_ds = nl.ma;
          Array.from( thanh_loc.querySelectorAll('.nut-loc-ds') ).forEach((b) => b.classList.toggle('dang', b.getAttribute('data-loc') === nl.ma));
          Array.from(th.querySelectorAll('tr')).forEach((tr) => {
            const id_d = Number(tr.getAttribute('data-id'));
            const d_tim = self.ds.find((x) => x.id === id_d);
            tr.style.display = (!d_tim || khopLoc(d_tim, nl.ma)) ? '' : 'none';
          });
        },
        'data-loc': nl.ma,
      }))));
      s.appendChild(thanh_loc);
    }
    this.ds.forEach((d) => {
      const c = d.cau_hinh;
      const he = self.heCuaDong(d);
      const o_mau = d.can_chon_mau
        ? h('select', { style: 'height:24px;font-size:12px', onchange: (ev) => { const x = M.timMau(ev.target.value, self.cd.mau_rieng); if (x) { d.cau_hinh = M.apMau(c, x, self.cd, true); if (d.tren_cao) d.cau_hinh.tren.cao = d.tren_cao; delete d.can_chon_mau; if (M.uocTinhBo) { const fc = self.cauHinhDong(d); d.gia = M.uocTinhBo(fc, self.cd, self.tenHe(fc.he_nhom) || ''); } self.luuDs(); self.veDs(); } } }, [h('option', { value: '', text: 'Chọn mẫu…' + (d.mau_goc ? ' (' + d.mau_goc + ')' : '') })].concat(self.dsMau().map((x) => h('option', { value: x.ma, text: x.ma + ' — ' + x.ten }))))
        : h('span', { class: 'sua-nhanh-o', title: M.moTa(c) + (he ? '\nHệ nhôm: ' + self.tenHe(he) : '\nHệ nhôm: theo hệ đang chọn') + '\n💡 Bấm để đổi nhanh Mẫu cửa (D1Q, D2QT, S2L...) ngay tại bảng', html: '<b>' + esc(c.ma_mau || '—') + '</b>' + (c.tren.cao > 0 ? ' <span class="nho2">+' + M.ghi(c.tren.cao) + '</span>' : '') + (he ? '' : ' <span class="nho2" title="Chưa gán hệ nhôm — sẽ dùng hệ đang chọn">⚠</span>'), onclick: (ev) => { ev.stopPropagation(); self.suaNhanhMau(d, o_mau); } });
      let svg_ds = '';
      if (!d.can_chon_mau) {
        try {
          const kh_d = self.keHoach(self.cauHinhDong(d));
          if (kh_d && !kh_d.loi.length) svg_ds = M.veSvg(kh_d, { rong: 64, cao_max: 52, co_kt: false });
        } catch (e) { svg_ds = ''; }
      }
      const pk_d = !d.can_chon_mau && M.tinhPhuKienBo ? M.tinhPhuKienBo(c, self.cd) : null;
      const o_mau_hinh = d.can_chon_mau ? o_mau : h('div', { class: 'mau-ds' }, [
        svg_ds ? h('div', { class: 'hinh-ds co-bam', title: M.moTa(c) + ' (' + M.ghi(c.rong) + '×' + M.ghi(c.cao) + ') — 💡 Bấm vào hình để đổi nhanh Mở ngoài ↔ Mở trong / Đổi tay bản lề', html: svg_ds, onclick: () => self.doiNhanhMoDong(d) }) : null,
        h('div', null, [
          o_mau,
          h('div', { class: 'nho2', text: c.ten || M.moTa(c) }),
          pk_d ? h('div', { class: 'pk-ds', title: 'Phụ kiện khoá: ' + pk_d.tom_tat, text: '🔑 ' + pk_d.tom_tat_ngan }) : null,
        ]),
      ]);
      const co_so = self.rieng && self.coSoCat(d);
      const tt = self.rieng
        ? h('span', { class: 'tt ' + (co_so ? 'da_luu' : 'cho'), title: co_so ? 'Có số cắt (công thức đã học) — ra được bản vẽ SX, file cắt' : 'Kiểu cửa này chưa học công thức — mở WindoorCraft bấm Học hết', text: co_so ? 'Có số cắt' : 'Chưa học' })
        : h('span', { class: 'tt ' + d.trang_thai, title: d.loi || (d.ma_bo ? 'Mã bộ ' + d.ma_bo + ' · đơn #' + d.ma_don : ''), text: M.TEN_TRANG_THAI[d.trang_thai] || d.trang_thai });
      const td_kh = h('td', { class: 'sua-nhanh-o', title: '💡 Bấm vào đây để sửa nhanh Ký hiệu · Vị trí · Loại kính ngay tại bảng', onclick: () => self.suaNhanhKhVt(d, td_kh) }, [h('b', { text: c.ky_hieu || '—' }), c.vi_tri ? h('div', { class: 'nho2', text: c.vi_tri }) : null, c.kinh ? h('div', { class: 'nho2', title: 'Loại kính ghi cho dòng này', text: c.kinh }) : null]);
      const td_kt = h('td', { class: 's sua-nhanh-o', title: '💡 Bấm vào đây để sửa nhanh Rộng × Cao ngay tại bảng', text: M.ghi(c.rong) + ' × ' + M.ghi(c.cao) + (c.kieu_so === 'o_cho' ? ' (ô chờ)' : ''), onclick: () => self.suaNhanhKt(d, td_kt) });
      const td_sl = h('td', { class: 's sua-nhanh-o', title: '💡 Bấm vào đây để sửa nhanh Số lượng bộ ngay tại bảng', text: String(c.so_luong), onclick: () => self.suaNhanhSl(d, td_sl) });
      const gia_ban_ht = d.gia ? (d.gia.gia_ban > 0 ? d.gia.gia_ban : d.gia.tong) : 0;
      const td_gia = h('td', { class: 's sua-nhanh-o', title: (d.gia ? String(d.gia.dien_tich).replace('.', ',') + ' m² · ' + M.tien(d.gia.dien_tich > 0 ? gia_ban_ht / d.gia.dien_tich : 0) + ' đ/m² — ' : '') + '💡 Bấm vào đây để sửa nhanh Đơn giá/m² hoặc Thành tiền', text: d.gia ? M.tien(gia_ban_ht) : '—', onclick: () => self.suaNhanhGia(d, td_gia) });
      th.appendChild(h('tr', { class: self.dang_mo === d.id ? 'dang' : '', 'data-id': String(d.id), style: khopLoc(d, loc_ht) ? '' : 'display:none' }, [
        td_kh,
        h('td', null, [o_mau_hinh]),
        td_kt,
        td_sl,
        td_gia,
        an_von ? null : (() => { const l = d.gia ? self.vonDong(d) : null; return h('td', { class: 's', style: l && l.lai < 0 ? 'color:#b03a2e' : '', title: M.chuVonBo(l), text: l ? M.tien(l.lai) + ' · ' + String(l.pt).replace('.', ',') + '%' + (l.pk_uoc ? '*' : '') : '—' }); })(),
        h('td', null, [tt, d.trang_thai === 'loi' && d.loi ? h('div', { class: 'nho2', style: 'color:#8a2219;max-width:120px', text: d.loi }) : null]),
        h('td', { style: 'white-space:nowrap;text-align:right' }, [
          self.ds.length > 1 ? h('button', { class: 'lien', disabled: ban, title: 'Chuyển dòng này lên trên', text: '↑', onclick: () => self.diChuyenDong(d.id, -1) }) : null,
          self.ds.length > 1 ? h('button', { class: 'lien', disabled: ban, title: 'Chuyển dòng này xuống dưới', text: '↓', onclick: () => self.diChuyenDong(d.id, 1) }) : null,
          h('button', { class: 'lien can-wc', disabled: ban || !!d.can_chon_mau, text: 'Vẽ', onclick: () => self.veDong(d.id) }),
          h('button', { class: 'lien', disabled: ban, text: 'Sửa', onclick: () => { self.sua = d.id; self.f = M.chuanHoa(d.cau_hinh, self.cd); self.kq = null; self.hoi = null; self.nhom = self.f.loai; self.veNhomMau(); self.dienForm(); self.doiThe('ve'); } }),
          h('button', { class: 'lien', disabled: ban, title: 'Nhân bản bộ cửa này xuống dòng dưới (tự tăng ký hiệu D1 → D2)', text: 'Copy', onclick: () => self.nhanBanDong(d.id) }),
          h('button', { class: 'lien xoa', disabled: ban, text: 'Xoá', onclick: () => { self.ghiLichSuDs('Xoá cửa ' + (c.ky_hieu || '')); self.ds = self.ds.filter((x) => x.id !== d.id); if (self.dang_mo === d.id) self.dang_mo = null; self.luuDs(); self.demDs(); self.veDs(); } }),
        ]),
      ]));
    });
    tb.appendChild(th);
    s.appendChild(tb);

    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu' && !d.can_chon_mau);
    const thieu = this.ds.filter((d) => d.can_chon_mau).length;
    const tong_bo = this.ds.reduce((a, d) => a + (d.cau_hinh.so_luong || 1), 0);
    s.appendChild(h('div', { class: 'nho2', style: 'margin:6px 0 0', text: this.ds.length + ' dòng · ' + tong_bo + ' bộ · ' + (this.rieng ? this.ds.filter((d) => self.coSoCat(d)).length + ' dòng có số cắt' : 'còn ' + con.length + ' dòng chưa lưu') + (thieu ? ' · ' + thieu + ' dòng chưa chọn mẫu' : '') }));
    const bgia = M.bangBaoGia(this.ds, this.cd.bao_gia, this.cd);
    const chua_gia = this.ds.filter((d) => !d.gia && !d.can_chon_mau);
    // dòng chưa có giá WindoorCraft: chưa có giá, hoặc mới là giá ước tính ⚡ theo định mức xưởng
    const can_gia_wc = this.ds.filter((d) => (!d.gia || d.gia.uoc_tinh) && !d.can_chon_mau);
    const ds_ve = this.ds.filter((d) => !d.can_chon_mau);
    s.appendChild(h('div', { class: 'tong-gia' }, [
      h('span', { html: bgia.dong.length ? 'Tổng ' + bgia.dong.length + ' dòng có giá: <b class="lon">' + M.tien(bgia.tong) + ' đ</b> · ' + String(bgia.dien_tich).replace('.', ',') + ' m²' + (() => {
        let ban = 0, von = 0, kg = 0, du = true;
        let pk_uoc = 0;
        self.ds.forEach((d) => { if (!d.gia || d.can_chon_mau) return; const l = self.vonDong(d); if (!l) { du = false; return; } ban += l.ban; von += l.von; kg += l.kg_nhom; if (l.pk_uoc) pk_uoc++; });
        if (!von || an_von) return '';
        const lai = ban - von;
        return '<br>Giá vốn ' + M.tien(von) + ' đ (' + String(Math.round(kg * 10) / 10).replace('.', ',') + ' kg nhôm) · lãi <b style="color:' + (lai < 0 ? '#b03a2e' : '#1d5c37') + '">' + M.tien(lai) + ' đ (' + String(Math.round((lai / ban) * 1000) / 10).replace('.', ',') + '%)</b>' + (pk_uoc ? ' <span class="nho2">· * phụ kiện ' + pk_uoc + ' dòng do tiện ích tính (WindoorCraft chưa khai)</span>' : '') + (du ? '' : ' · có dòng chưa đủ số bóc tách');
      })() + (chua_gia.length ? ' · <b>' + chua_gia.length + '</b> dòng chưa có giá' : '') : 'Chưa có giá. Bấm <b>⚡ Tính nhanh 1 giây</b> hoặc <b>Tính giá</b> — tiện ích hỏi giá WindoorCraft, <b>không lưu</b> gì.' }),
      h('span', { style: 'flex:1' }),
      (() => {
        const chon_h = h('select', { class: 'chon-hang-pk', title: 'Đổi hãng phụ kiện mặc định cho toàn bộ đơn (Kinlong / 3H / Draho / Bogo / Cmech) để so sánh giá vốn & báo giá ngay', style: 'height:26px;font-size:11.5px;border:1px solid #b6c8e0;border-radius:4px;padding:0 5px;background:#fff;color:#0a2540;font-weight:700' }, (M.HANG_PK || []).map((x) => h('option', { value: x.ma, selected: ((self.cd.gia_von && self.cd.gia_von.hang_pk) || 'KINLONG') === x.ma, text: '🔑 ' + x.ngan + ' (' + x.phan_khuc.split(' ')[0] + ')' })));
        chon_h.addEventListener('change', () => {
          self.cd.gia_von = self.cd.gia_von || {};
          self.cd.gia_von.hang_pk = chon_h.value;
          ghi(KHO.cd, self.cd);
          self.ds.forEach((d) => {
            if (d.gia && d.gia.uoc_tinh) {
              const ten_he = self.tenHe(self.heCuaDong(d)) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
              d.gia = M.uocTinhBo(d.cau_hinh, self.cd, ten_he);
            }
          });
          self.luuDs(); self.veDs(); self.capNhatXem();
        });
        return chon_h;
      })(),
      h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, title: 'So sánh nhanh 3 Phương án Giá (Tiết kiệm Draho · Tiêu chuẩn 3H/Kinlong · Cao cấp Cmech) để tư vấn chốt khách', text: '⚖️ 3 Phương án giá', onclick: () => self.moSoSanhGia() }),
      h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, title: 'Tính nhanh 1 giây theo định mức Hệ nhôm · Kính · Phụ kiện khoá của xưởng (không cần chờ vẽ trong WindoorCraft)', text: '⚡ Tính nhanh 1 giây', onclick: () => self.tinhNhanhDs() }),
      h('button', { class: 'nut nho can-wc', disabled: ban || !can_gia_wc.length, title: 'Vẽ lần lượt từng dòng chưa có giá WindoorCraft (kể cả dòng đang là giá ước tính ⚡) và hỏi giá chính xác của WindoorCraft. Không lưu đơn hàng.', text: 'Tính giá' + (can_gia_wc.length ? ' ' + can_gia_wc.length + ' dòng' : ''), onclick: () => self.hoiTinhGia() }),
      h('button', { class: 'nut nho', disabled: ban || !ds_ve.length, style: 'background:#0068ff;border-color:#0068ff;color:#fff', title: 'Copy ngay nội dung Báo giá kèm Link xem Online (có hình vẽ cửa) để dán thẳng vào Zalo gửi khách', text: '📋 Copy Zalo + Link Online', onclick: () => self.copyZaloNhanh() }),
      h('button', { class: 'nut nho chinh', disabled: ban || !ds_ve.length, title: 'Mở trang Báo giá gửi khách (có hình từng bộ cửa) — in A4, lưu PDF, tải file hoặc copy gửi Zalo', text: 'Báo giá', onclick: () => self.moBaoGia() }),
    ]));
    const hop_ss = this.veHopSoSanh(ban);
    if (hop_ss) s.appendChild(hop_ss);

    // Bảng tổng hợp Phụ kiện Khoá · Bản lề & Giá vốn Nhôm các hệ (dùng div grid để không ảnh hưởng selector tbody tr của bảng cửa)
    if (ds_ve.length && M.tongHopPhuKienVaNhom) {
      const th_pk = M.tongHopPhuKienVaNhom(this.ds, this.cd, (d) => self.tenHe(self.heCuaDong(d)) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '');
      const luoi_pk = h('div', { class: 'luoi-pk' + (an_von ? ' an-von' : '') }, [
        h('span', { class: 'tieu', text: 'Mã PK' }),
        h('span', { class: 'tieu', text: 'Phụ kiện · Khoá · Bản lề' }),
        h('span', { class: 'tieu c', text: 'ĐVT' }),
        h('span', { class: 'tieu s', text: 'SL' }),
        h('span', { class: 'tieu', text: 'Dùng cho cửa' }),
        an_von ? null : h('span', { class: 'tieu s', text: 'Vốn (đ)' }),
        h('span', { class: 'tieu s', text: 'Giá bán (đ)' }),
      ]);
      th_pk.phu_kien.forEach((p) => {
        luoi_pk.appendChild(h('b', { text: p.ma }));
        luoi_pk.appendChild(h('span', { text: p.ten }));
        luoi_pk.appendChild(h('span', { class: 'c nho2', text: p.dvt }));
        luoi_pk.appendChild(h('b', { class: 's', text: String(p.sl).replace('.', ',') }));
        luoi_pk.appendChild(h('span', { class: 'nho2', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: p.cua.join(', '), text: p.cua.join(', ') }));
        if (!an_von) luoi_pk.appendChild(h('span', { class: 's', title: M.tien(p.gia_von) + ' đ/' + p.dvt, text: M.tien(p.tien_von) }));
        luoi_pk.appendChild(h('b', { class: 's', title: M.tien(p.gia_ban) + ' đ/' + p.dvt, text: M.tien(p.tien_ban) }));
      });
      const nd_trong = [
        h('div', { class: 'nho2', style: 'font-weight:700;color:#0a2540;margin:4px 0 2px', text: '1. Tổng hợp Phụ kiện · Khoá · Bản lề · Vật tư đồng bộ (' + th_pk.phu_kien.length + ' hạng mục):' }),
        luoi_pk,
      ];
      if (!an_von) {
        const luoi_he = h('div', { class: 'luoi-he' }, [
          h('span', { class: 'tieu', text: 'Hệ nhôm (Cửa)' }),
          h('span', { class: 'tieu s', text: 'm²' }),
          h('span', { class: 'tieu s', text: 'Kg nhôm' }),
          h('span', { class: 'tieu s', text: 'Vốn đ/kg' }),
          h('span', { class: 'tieu s', text: 'Vốn Nhôm' }),
          h('span', { class: 'tieu s', text: 'Kính, PK, công' }),
          h('span', { class: 'tieu s', text: 'Tổng vốn' }),
          h('span', { class: 'tieu s', text: 'Giá bán' }),
        ]);
        th_pk.he_nhom.forEach((hn) => {
          luoi_he.appendChild(h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: hn.ten + ' (' + hn.cua.join(', ') + ')', html: '<b>' + esc(hn.ten) + '</b> <span class="nho2">(' + esc(hn.cua.join(', ')) + ')</span>' }));
          luoi_he.appendChild(h('span', { class: 's', text: String(hn.dien_tich).replace('.', ',') }));
          luoi_he.appendChild(h('b', { class: 's', text: String(hn.kg_nhom).replace('.', ',') }));
          luoi_he.appendChild(h('span', { class: 's nho2', text: M.tien(hn.gia_von_kg) }));
          luoi_he.appendChild(h('span', { class: 's', text: M.tien(hn.von_nhom) }));
          luoi_he.appendChild(h('span', { class: 's', title: 'Kính: ' + M.tien(hn.von_kinh) + ' đ + phụ kiện: ' + M.tien(hn.von_pk) + ' đ' + (hn.von_khac ? ' + vật tư phụ, công: ' + M.tien(hn.von_khac) + ' đ' : ''), text: M.tien(hn.von_kinh + hn.von_pk + (hn.von_khac || 0)) }));
          luoi_he.appendChild(h('b', { class: 's', text: M.tien(hn.tong_von) }));
          luoi_he.appendChild(h('b', { class: 's', style: 'color:#17365d', text: M.tien(hn.tong_ban) }));
        });
        nd_trong.push(
          h('div', { class: 'nho2', style: 'font-weight:700;color:#0a2540;margin:8px 0 2px;border-top:1px dashed #cbd5e1;padding-top:5px', text: '2. Giá vốn Nhôm các hệ · Kính · Phụ kiện (' + th_pk.he_nhom.length + ' hệ nhôm):' }),
          luoi_he,
          h('div', { class: 'nho2', style: 'margin-top:4px;padding:4px 6px;background:#eef4fb;border-radius:5px;color:#0a2540', html: 'Tổng nhôm: <b>' + String(th_pk.tong_kg).replace('.', ',') + ' kg</b> (vốn nhôm <b>' + M.tien(th_pk.tong_von_nhom) + ' đ</b>) · Vốn kính: <b>' + M.tien(th_pk.tong_von_kinh) + ' đ</b> · Vốn phụ kiện khoá: <b>' + M.tien(th_pk.tong_von_pk) + ' đ</b> → Tổng vốn: <b>' + M.tien(th_pk.tong_von) + ' đ</b> · Lãi dự kiến: <b style="color:' + (th_pk.tong_lai < 0 ? '#b03a2e' : '#1d5c37') + '">' + M.tien(th_pk.tong_lai) + ' đ</b>' })
        );
      }
      s.appendChild(h('details', { class: 'bang-pk-he', open: this.ds.length <= 4 }, [
        h('summary', { text: '🔑 Bảng kê Phụ kiện Khoá (' + th_pk.phu_kien.length + ' mục) & Giá vốn Nhôm các hệ (' + String(th_pk.tong_kg).replace('.', ',') + ' kg)' }),
        h('div', { class: 'trong' }, nd_trong),
      ]));
    }

    const co_sx = ds_ve.length > 0;
    const sx = this.cd.san_xuat || {};
    const nutSx = (chu, tieu_de, lam) => h('button', { class: 'nut nho', disabled: ban || !co_sx, title: tieu_de, text: chu, onclick: lam });
    s.appendChild(h('div', { class: 'tong-gia sx' }, [
      h('div', { class: 'nhom-sx-luoi' }, [
        h('div', { class: 'nhom-sx-hang' }, [
          h('b', { class: 'nhan-sx', text: '💼 Khách' }),
          nutSx('Hợp đồng', 'Hợp đồng thi công & đặt cọc (A4, chọn % đặt cọc, xuất Word / PDF)', () => self.moHopDong()),
          nutSx('Báo giá Excel', 'Bảng báo giá file Excel (.xlsx): quy cách, phụ kiện, đơn giá, thành tiền', () => self.xuatExcelBaoGia()),
          nutSx('Phối cảnh 3D', 'Xem cửa 3D đóng / mở cánh, ướm thử lên ảnh chụp nhà khách', () => self.moPhoiCanh3D(false)),
          nutSx('Quyết toán', 'Nghiệm thu khối lượng thực tế & thu công nợ cuối (tự trừ tiền đã tạm ứng)', () => self.moQuyetToan()),
        ]),
        h('div', { class: 'nhom-sx-hang' }, [
          h('b', { class: 'nhan-sx', text: '📋 Công trình' }),
          nutSx('Phiếu khảo sát', 'Phiếu khảo sát & chốt kích thước ô chờ tại công trình (hình vẽ, thước Lỗ Ban)', () => self.moPhieuKhaoSat()),
          nutSx('Mặt đứng', 'Phối cảnh mặt đứng toàn công trình đúng tỷ lệ (gom theo tầng, người mẫu 1m70)', () => self.moBangMatDung()),
          nutSx('Phiếu giao', 'Biên bản bàn giao & nghiệm thu cửa (A4, 3 bên ký)', () => self.sanXuat('phieu_giao')),
          nutSx('Sổ bảo hành', 'Sổ bảo hành & chứng nhận chất lượng có mã QR (A4)', () => self.moSoBaoHanh()),
        ]),
        h('div', { class: 'nhom-sx-hang' }, [
          h('b', { class: 'nhan-sx', text: '🏭 Xưởng' }),
          nutSx('Bản vẽ khung tên', 'Bản vẽ kỹ thuật theo khung tên của xưởng (A4 ngang, trình khách ký)', () => self.sanXuat('khung_ten')),
          nutSx('Bản vẽ SX', 'Bản vẽ sản xuất: mỗi bộ một trang A4 đứng — hình, thanh nhôm (dài cắt, góc, vị trí), kính, phụ kiện', () => self.sanXuat('ban_ve')),
          nutSx('Vật tư & cắt nhôm', 'Tổng hợp vật tư: số cây nhôm, sơ đồ cắt thanh, phiếu soạn phụ kiện, dự toán lãi / lỗ', () => self.moBangVatTu()),
          nutSx('File cắt Excel', 'File Excel cắt nhôm: danh sách cắt (nhập máy cắt), tối ưu cây, kính, phụ kiện', () => self.sanXuat('excel')),
          nutSx('Đặt kính', 'Phiếu đặt kính nhà máy (gộp trùng kích thước, copy gửi Zalo nhà máy)', () => self.moPhieuDatKinh()),
          nutSx('Excel kính', 'File Excel đơn đặt kính nhà máy', () => self.xuatExcelDatKinh()),
          nutSx('Tem nhãn', 'Tem dán cửa thành phẩm (mỗi bộ SL chiếc in 1/SL, 2/SL…)', () => self.sanXuat('tem')),
          h('button', { class: 'nut nho chinh', style: 'flex:none', disabled: ban || !co_sx || !sx.may_chu, title: sx.may_chu ? 'Gửi đơn lên phần mềm xưởng ' + sx.may_chu + ' — xưởng theo dõi tiến độ, máy cắt lấy file về là cắt. Gửi lại cùng hợp đồng = cập nhật phiên bản mới.' : 'Chưa đặt máy chủ (Cài đặt → Sản xuất)', text: 'Gửi xưởng', onclick: () => self.sanXuat('gui') }),
        ]),
      ]),
    ]));
    if (this.lo) {
      s.appendChild(h('div', { class: 'tb hoi' }, [
        h('div', { html: (this.lo.viec === 'gia' ? 'Đang tính giá ' : this.lo.viec === 'dong_bo' ? 'Đang đồng bộ từ WindoorCraft ' : this.lo.viec === 'hoc' ? 'Đang học công thức ' : 'Đang vẽ và lưu ') + '<b>' + (this.lo.i + 1) + ' / ' + this.lo.tong + '</b>: ' + esc(this.lo.ten || '') + '…' }),
        h('div', { class: 'tien' }, [h('i', { style: 'width:' + Math.round((this.lo.i / Math.max(1, this.lo.tong)) * 100) + '%' })]),
        h('div', { class: 'nuts' }, [h('button', { class: 'nut nho', disabled: this.lo.dung, text: this.lo.dung ? 'Sẽ dừng sau bộ này…' : 'Dừng', onclick: () => { self.lo.dung = true; self.veDs(); } })]),
      ]));
    } else {
      if (this.kq_lo) s.appendChild(h('div', { class: 'tb ' + this.kq_lo.loai, html: this.kq_lo.html }, this.kq_lo.nut ? [h('div', { class: 'nuts' }, this.kq_lo.nut)] : []));
      s.appendChild(h('div', { class: 'viec' }, [
        h('button', { class: 'nut can-wc', disabled: ban || !con.length, text: 'Vẽ và lưu cả ' + con.length + ' dòng vào một đơn hàng', onclick: () => self.hoiLo() }),
        h('button', { class: 'nut can-wc', disabled: ban || !con.length, title: 'Vẽ dòng chưa vẽ kế tiếp, anh tự xem rồi bấm Lưu lại trong WindoorCraft', text: 'Vẽ dòng kế', onclick: () => { const d = self.ds.filter((x) => x.trang_thai === 'cho' && !x.can_chon_mau)[0] || con[0]; if (d) self.veDong(d.id); } }),
      ]));
    }
  };

  /** Chạy vẽ & lưu cả loạt ngay lập tức (1-click, tự mở trang Thiết kế nếu cần). tat_ca=true sẽ vẽ đủ toàn bộ danh sách vào 1 đơn. */
  U.chayLoNgay = async function (tat_ca, ep_don_moi) {
    const ds_ve = (this.ds || []).filter((d) => !d.can_chon_mau);
    const co_da_luu = ds_ve.some((d) => d.trang_thai === 'da_luu');
    let don_moi = !!ep_don_moi;
    if (tat_ca !== false && (co_da_luu || ep_don_moi)) {
      ds_ve.forEach((d) => { d.trang_thai = 'cho'; d.loi = ''; });
      this.luuDs(); this.demDs();
      don_moi = true;
    }
    this.kq_lo = null; this.hoi = null;
    this.doiThe('ds');
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('chayLoNgay', don_moi);
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    return this.chayLo(don_moi);
  };

  /** Đọc chuỗi nhập nhanh 1 loạt cửa hoặc tin nhắn Zalo tự nhiên của khách (VD: "900x2200, 810x2150x2, Cửa chính 4 cánh 2m8x2m7, 3 cửa phòng ngủ 930x2200") */
  U.docLoNhanh = function (chuoi, mau_md) {
    const ds_mau = this.dsMau();
    const m_md = M.timMau(mau_md, this.cd.mau_rieng) || ds_mau[0];
    const ket_qua = [];
    const dong = String(chuoi || '').split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
    dong.forEach((line) => {
      const m = line.match(/^(?:([A-Za-z0-9_-]+)\s+)?(?:([A-Za-z0-9_-]+)\s+)?(\d{3,4})\s*[xX×*]\s*(\d{3,4})(?:\s*\+\s*(\d{2,4}))?(?:\s*[xX×*]\s*(\d{1,3}))?(?:\s+(.+))?$/);
      if (!m) {
        if (typeof M.docTinZaloKhach === 'function') {
          const ds_zl = M.docTinZaloKhach(line, this.cd.mau_rieng, mau_md, this.cd);
          ds_zl.forEach((c_zl) => ket_qua.push(c_zl));
        }
        return;
      }
      let ky_hieu = '', mau_tim = null;
      const t1 = m[1] || '', t2 = m[2] || '';
      if (t1 && t2) {
        const m1 = M.timMau(t1, this.cd.mau_rieng), m2 = M.timMau(t2, this.cd.mau_rieng);
        if (m2) { ky_hieu = t1.toUpperCase(); mau_tim = m2; }
        else if (m1) { mau_tim = m1; ky_hieu = t2.toUpperCase(); }
        else { ky_hieu = t1.toUpperCase(); }
      } else if (t1) {
        const m1 = M.timMau(t1, this.cd.mau_rieng);
        if (m1) mau_tim = m1;
        else ky_hieu = t1.toUpperCase();
      }
      const mau = mau_tim || m_md;
      const rong = Number(m[3]), cao = Number(m[4]);
      const tren_cao = m[5] ? Number(m[5]) : 0;
      const so_luong = m[6] ? Math.max(1, Number(m[6])) : 1;
      const vi_tri = (m[7] || '').trim();
      const goc = { ky_hieu: ky_hieu, so_luong: so_luong, vi_tri: vi_tri, rong: rong, cao: cao, kieu_so: this.cd.kieu_so };
      const c = M.apMau(goc, mau, this.cd, true);
      if (tren_cao > 0) c.tren.cao = tren_cao;
      ket_qua.push(c);
    });
    return ket_qua;
  };

  /** Hộp nhập nhanh 1 loạt cửa (v0.5.5: Chọn mẫu có hình vẽ SVG + Thanh bấm nhập nhanh Rộng×Cao×SL + Danh sách thẻ hình cửa sửa trực tiếp + Gõ/dán chữ) */
  U.moThemLo = function () {
    const self = this;
    if (this._them_lo) { this._them_lo = null; return this.veDs(); }
    this._dan = null;
    const ds_mau_all = this.dsMau();
    let mau_ht = this.f.ma_mau || 'D2QT';
    let loc_nhom = 'tat_ca';
    let ds_tam = [];
    let dang_dong_bo_ta = false;

    const chon_mau = h('select', { style: 'height:25px;font-size:11.5px;max-width:220px;font-weight:700;color:#0a2540' }, ds_mau_all.map((x) => h('option', { value: x.ma, selected: x.ma === mau_ht, text: x.ma + ' — ' + x.ten })));
    const luoi_mau = h('div', { class: 'dai-mau-lo' });

    const hinh_1bo = h('div', { class: 'hinh-xem-1bo', title: 'Hình xem trước bộ cửa đang nhập' });
    const inp_kh = h('input', { type: 'text', style: 'width:50px!important;text-align:center', placeholder: 'D1', title: 'Ký hiệu bộ cửa (để trống sẽ tự đánh D1, D2, S1...)' });
    const inp_r = h('input', { type: 'text', inputmode: 'numeric', style: 'width:62px!important;text-align:right', value: '1400', title: 'Chiều rộng (mm) — nhấn Enter để thêm ngay vào loạt' });
    const inp_c = h('input', { type: 'text', inputmode: 'numeric', style: 'width:62px!important;text-align:right', value: '2700', title: 'Chiều cao phủ bì (mm) — nhấn Enter để thêm ngay vào loạt' });
    const inp_tren = h('input', { type: 'text', inputmode: 'numeric', style: 'width:52px!important;text-align:right', value: '500', placeholder: '0', title: 'Chiều cao ô thoáng trên (mm, nhập 0 nếu không có ô thoáng)' });
    const inp_sl = h('input', { type: 'text', inputmode: 'numeric', style: 'width:40px!important;text-align:center', value: '1', title: 'Số lượng bộ' });
    const inp_vt = h('input', { type: 'text', style: 'width:135px!important', placeholder: 'VD: Tầng 1 - Phòng khách' });
    const lb_1bo = h('span', { class: 'nho2', style: 'font-size:10.5px' });

    const ta = h('textarea', { rows: '2', style: 'font:11.5px/1.4 Consolas,monospace;margin-top:4px', placeholder: 'Gõ hoặc dán nhiều bộ (cách nhau dấu phẩy / xuống dòng): 900x2200, 810x2150x2 WC, D2QT 1600x2700+500 Phòng khách, S2L 1400x1200x4 Phòng ngủ' });
    const tbao = h('div', { class: 'nho2', style: 'margin:4px 0;font-weight:600;color:#0a2540' });
    const xem_truoc = h('div', { class: 'luoi-the-lo' });

    const taoConfig1Bo = () => {
      const m_chon = M.timMau(chon_mau.value, self.cd.mau_rieng) || ds_mau_all[0];
      const r_v = Math.max(200, Math.round(M.so(inp_r.value) || m_chon.rong || 1400));
      const c_v = Math.max(200, Math.round(M.so(inp_c.value) || m_chon.cao || 2200));
      const tr_v = Math.max(0, Math.round(M.so(inp_tren.value) || 0));
      const sl_v = Math.max(1, Math.round(M.so(inp_sl.value) || 1));
      const goc = { ky_hieu: inp_kh.value.trim().toUpperCase(), so_luong: sl_v, vi_tri: inp_vt.value.trim(), rong: r_v, cao: c_v, kieu_so: self.cd.kieu_so, mau_nhom: (self.f && self.f.mau_nhom) || 'xam_da' };
      const cfg = M.apMau(goc, m_chon, self.cd, true);
      if (cfg.tren) cfg.tren.cao = tr_v;
      return cfg;
    };

    const capNhatXem1Bo = () => {
      const cfg = taoConfig1Bo();
      let svg = '';
      try { const kd = self.keHoach(cfg); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 74, cao_max: 64, co_kt: false }); } catch (e) { svg = ''; }
      hinh_1bo.innerHTML = svg;
      if (M.thongThuyBo && M.goiYLoBanDep) {
        const tt = M.thongThuyBo(cfg);
        lb_1bo.innerHTML = '';
        lb_1bo.appendChild(h('span', { class: 'lb-tag ' + (tt.ca_hai_tot ? 'do' : 'den'), text: '🧭 Lỗ Ban TT ' + tt.rong_tt + '×' + tt.cao_tt + ': ' + (tt.ca_hai_tot ? '★ Số Đỏ (' + tt.lb_rong.cung_lon + ' · ' + tt.lb_cao.cung_lon + ')' : tt.lb_rong.cung_lon + ' / ' + tt.lb_cao.cung_lon) }));
        if (!tt.ca_hai_tot) {
          const gy = M.goiYLoBanDep(cfg);
          if (gy && (gy.rong !== cfg.rong || gy.cao !== cfg.cao)) {
            lb_1bo.appendChild(h('button', { type: 'button', class: 'nut-loban', style: 'margin-left:4px;height:19px;font-size:10px', text: '✨ Chỉnh số Đỏ (' + gy.rong + '×' + gy.cao + ')', onclick: () => { inp_r.value = String(gy.rong); inp_c.value = String(gy.cao); capNhatXem1Bo(); } }));
          }
        }
      }
    };

    const chonMau = (ma, doi_kt) => {
      const m_chon = M.timMau(ma, self.cd.mau_rieng);
      if (!m_chon) return;
      mau_ht = m_chon.ma;
      chon_mau.value = m_chon.ma;
      if (doi_kt !== false) {
        inp_r.value = String(m_chon.rong || 1400);
        inp_c.value = String(m_chon.cao || 2200);
        const tr_md = (m_chon.cau_hinh && m_chon.cau_hinh.tren && m_chon.cau_hinh.tren.cao) || 0;
        inp_tren.value = String(tr_md);
      }
      Array.from(luoi_mau.querySelectorAll('.the-mau-lo')).forEach((el) => {
        el.classList.toggle('chon', el.getAttribute('data-ma') === m_chon.ma);
      });
      capNhatXem1Bo();
    };

    const veLuoiMau = () => {
      luoi_mau.textContent = '';
      ds_mau_all.filter((x) => loc_nhom === 'tat_ca' || x.nhom === loc_nhom).forEach((x) => {
        let svg_m = '';
        try {
          const c_m = M.apMau({ mau_nhom: (self.f && self.f.mau_nhom) || 'xam_da' }, x, self.cd);
          const kh_m = self.keHoach(c_m);
          if (kh_m && !kh_m.loi.length) svg_m = M.veSvg(kh_m, { rong: 54, cao_max: 42, co_kt: false });
        } catch (e) { svg_m = ''; }
        const ten_ngan = String(x.ten || '').replace(/^Cửa (đi|sổ)\s+/i, '').replace(/^Vách kính\s+/i, 'Vách ');
        luoi_mau.appendChild(h('div', {
          class: 'the-mau-lo' + (x.ma === mau_ht ? ' chon' : ''),
          'data-ma': x.ma,
          title: x.ma + ' — ' + x.ten + ' (' + x.rong + '×' + x.cao + 'mm) — Bấm để chọn mẫu',
          onclick: () => { chonMau(x.ma, true); inp_r.focus(); inp_r.select(); },
        }, [
          h('div', { class: 'hinh-m', html: svg_m }),
          h('b', { text: x.ma }),
          h('span', { style: 'color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:68px', text: ten_ngan }),
        ]));
      });
    };

    const dongBoChuoiTuDs = () => {
      dang_dong_bo_ta = true;
      ta.value = ds_tam.map((c) => {
        const kh_p = c.ky_hieu ? c.ky_hieu + ' ' : '';
        const tr_p = c.tren && c.tren.cao > 0 ? '+' + c.tren.cao : '';
        const sl_p = (c.so_luong || 1) > 1 ? 'x' + c.so_luong : '';
        const vt_p = c.vi_tri ? ' ' + c.vi_tri : '';
        return kh_p + (c.ma_mau || mau_ht) + ' ' + c.rong + 'x' + c.cao + tr_p + sl_p + vt_p;
      }).join('\n');
      dang_dong_bo_ta = false;
    };

    const veDsTam = () => {
      xem_truoc.textContent = '';
      if (!ds_tam.length) {
        tbao.innerHTML = '💡 <b>Cách nhập nhanh:</b> Bấm chọn <b>hình mẫu cửa</b> ở trên → gõ <b>Rộng × Cao × SL</b> rồi nhấn <b>Enter</b> (hoặc bấm <b>➕ Chèn vào loạt</b>).';
        return;
      }
      const ten_he = (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
      let tong_sl = 0, tong_m2 = 0, tong_tien = 0;
      ds_tam.forEach((c, idx) => {
        const sl = Math.max(1, Number(c.so_luong) || 1);
        tong_sl += sl;
        tong_m2 += (c.rong * c.cao * sl) / 1e6;
        const ut = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
        if (ut) tong_tien += ut.tong;
        let svg = '';
        try { const kd = self.keHoach(c); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 118, cao_max: 56, co_kt: false }); } catch (e) { svg = ''; }
        const hinh_box = h('div', { class: 'hinh-lo', title: M.moTa(c), html: svg });
        const gia_box = h('div', { class: 'nho2', style: 'text-align:center;color:#0052cc;font-weight:700', text: ut ? '~' + M.tien(ut.tong) + ' đ' : '' });
        const capNhatThe = () => {
          try { const kd2 = self.keHoach(c); hinh_box.innerHTML = (kd2 && !kd2.loi.length) ? M.veSvg(kd2, { rong: 118, cao_max: 56, co_kt: false }) : ''; } catch (e) {}
          const ut2 = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
          gia_box.textContent = ut2 ? '~' + M.tien(ut2.tong) + ' đ' : '';
          dongBoChuoiTuDs();
          const t_sl = ds_tam.reduce((a, x) => a + (x.so_luong || 1), 0);
          const t_m2 = Math.round(ds_tam.reduce((a, x) => a + (x.rong * x.cao * (x.so_luong || 1)) / 1e6, 0) * 100) / 100;
          const t_tien = ds_tam.reduce((a, x) => a + ((M.uocTinhBo ? M.uocTinhBo(x, self.cd, ten_he).tong : 0) || 0), 0);
          tbao.innerHTML = '✅ Đã lên danh sách <b>' + ds_tam.length + ' hạng mục</b> (tổng <b>' + t_sl + ' bộ</b> · <b>' + String(t_m2).replace('.', ',') + ' m²</b> · dự toán <b style="color:#0052cc">~' + M.tien(t_tien) + ' đ</b>) — sửa trực tiếp Rộng×Cao×SL trên từng hình:';
        };
        const sel_m = h('select', { style: 'height:20px;font-size:10.5px;font-weight:700;padding:0 2px;width:62px', onchange: (ev) => {
          const m_moi = M.timMau(ev.target.value, self.cd.mau_rieng);
          if (m_moi) {
            const c_moi = M.apMau(c, m_moi, self.cd, true);
            Object.assign(c, c_moi);
            capNhatThe();
          }
        } }, ds_mau_all.map((m) => h('option', { value: m.ma, selected: m.ma === c.ma_mau, text: m.ma })));
        const o_r = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.rong), title: 'Rộng (mm)', oninput: () => { const v = Math.round(M.so(o_r.value) || 0); if (v >= 200) { c.rong = v; capNhatThe(); } } });
        const o_c = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.cao), title: 'Cao (mm)', oninput: () => { const v = Math.round(M.so(o_c.value) || 0); if (v >= 200) { c.cao = v; capNhatThe(); } } });
        const o_sl = h('input', { type: 'text', inputmode: 'numeric', style: 'width:28px!important', value: String(c.so_luong || 1), title: 'Số lượng bộ', oninput: () => { const v = Math.max(1, Math.round(M.so(o_sl.value) || 1)); c.so_luong = v; capNhatThe(); } });
        const o_vt = h('input', { type: 'text', style: 'height:20px!important;font-size:10.5px!important;padding:0 4px!important;width:100%!important;border:1px dashed #cbd5e1!important', value: c.vi_tri || '', placeholder: 'Vị trí lắp đặt...', oninput: () => { c.vi_tri = o_vt.value.trim(); dongBoChuoiTuDs(); } });
        xem_truoc.appendChild(h('div', { class: 'the-cua-lo' }, [
          h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:3px' }, [
            h('b', { style: 'color:#0a2540', text: c.ky_hieu || ('#' + (idx + 1)) }),
            sel_m,
            h('button', { type: 'button', class: 'lien xoa', style: 'font-size:11px;padding:0 3px', title: 'Xoá bộ này khỏi loạt', text: '✕', onclick: () => { ds_tam.splice(idx, 1); dongBoChuoiTuDs(); veDsTam(); } }),
          ]),
          hinh_box,
          h('div', { class: 'hang-kt-lo' }, [o_r, h('span', { text: '×' }), o_c, h('span', { text: '×' }), o_sl]),
          o_vt,
          gia_box,
        ]));
      });
      tbao.innerHTML = '✅ Đã lên danh sách <b>' + ds_tam.length + ' hạng mục</b> (tổng <b>' + tong_sl + ' bộ</b> · <b>' + String(Math.round(tong_m2 * 100) / 100).replace('.', ',') + ' m²</b> · dự toán <b style="color:#0052cc">~' + M.tien(tong_tien) + ' đ</b>) — sửa trực tiếp Rộng×Cao×SL trên từng hình:';
    };

    const chen1BoVaoLo = () => {
      const cfg = taoConfig1Bo();
      const da_co = new Set(self.ds.concat(ds_tam.map((x) => ({ cau_hinh: x }))).map((d) => String((d.cau_hinh && d.cau_hinh.ky_hieu) || '').toUpperCase()).filter(Boolean));
      if (!cfg.ky_hieu) {
        const tien_to = cfg.loai === 'cua_di' ? 'D' : cfg.loai === 'vach' ? 'V' : 'S';
        let n = 1;
        while (da_co.has(tien_to + n)) n++;
        cfg.ky_hieu = tien_to + n;
      }
      ds_tam.push(cfg);
      inp_kh.value = M.kyHieuKe(cfg.ky_hieu);
      dongBoChuoiTuDs();
      veDsTam();
      inp_r.focus(); inp_r.select();
    };

    [inp_kh, inp_r, inp_c, inp_tren, inp_sl, inp_vt].forEach((inp) => {
      inp.addEventListener('input', capNhatXem1Bo);
      inp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); chen1BoVaoLo(); }
      });
    });

    ta.addEventListener('input', () => {
      if (dang_dong_bo_ta) return;
      ds_tam = self.docLoNhanh(ta.value, chon_mau.value);
      veDsTam();
    });
    chon_mau.addEventListener('change', () => chonMau(chon_mau.value, true));

    veLuoiMau();
    chonMau(mau_ht, true);
    veDsTam();

    const them_vao = () => {
      if (!ds_tam.length && ta.value.trim()) ds_tam = self.docLoNhanh(ta.value, chon_mau.value);
      if (!ds_tam.length) {
        chen1BoVaoLo();
      }
      if (!ds_tam.length) return false;
      const ten_he = (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
      ds_tam.forEach((c) => {
        if (!c.ky_hieu) c.ky_hieu = self.kyHieuTuDong(c.loai);
        const gia = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
        self.ds.push({ id: self._idMoi(), cau_hinh: c, trang_thai: 'cho', gia: gia });
      });
      self._them_lo = null;
      self.luuDs(); self.demDs(); self.veNut(); self.veDs();
      return true;
    };

    const thanh_nhom = h('div', { style: 'display:flex;align-items:center;gap:4px;flex-wrap:wrap' }, [
      { ma: 'tat_ca', ten: 'Tất cả (' + ds_mau_all.length + ')' },
      { ma: 'cua_di', ten: '🚪 Cửa đi' },
      { ma: 'cua_so', ten: '🪟 Cửa sổ' },
      { ma: 'vach', ten: '▣ Vách kính' },
    ].map((nh) => h('button', {
      type: 'button',
      class: 'nut-loc-ds' + (loc_nhom === nh.ma ? ' chon' : ''),
      text: nh.ten,
      onclick: (ev) => {
        loc_nhom = nh.ma;
        Array.from(ev.currentTarget.parentNode.querySelectorAll('.nut-loc-ds')).forEach((b) => b.classList.toggle('chon', b === ev.currentTarget));
        veLuoiMau();
      },
    })));

    this._them_lo = h('div', { class: 'tb hoi', style: 'padding:8px 10px' }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:4px' }, [
        h('b', { style: 'color:#0a2540;font-size:12.5px', text: '📐 Nhập nhanh 1 loạt cửa (Chọn mẫu bằng hình ảnh & Bấm thêm siêu tốc):' }),
        h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' }, [
          thanh_nhom,
          chon_mau,
        ]),
      ]),
      luoi_mau,
      h('div', { class: 'thanh-nhap-1bo' }, [
        hinh_1bo,
        h('div', { class: 'cum-o-1bo' }, [
          h('div', { class: 'hang-o-1bo' }, [
            h('label', { class: 'o-nho-1bo' }, ['Ký hiệu', inp_kh]),
            h('label', { class: 'o-nho-1bo' }, ['Rộng', inp_r]),
            h('span', { style: 'font-weight:700;color:#64748b', text: '×' }),
            h('label', { class: 'o-nho-1bo' }, ['Cao', inp_c]),
            h('label', { class: 'o-nho-1bo', title: 'Chiều cao ô thoáng trên (mm)' }, ['+Ô trên', inp_tren]),
            h('label', { class: 'o-nho-1bo' }, ['× SL', inp_sl]),
            h('label', { class: 'o-nho-1bo' }, ['Vị trí', inp_vt]),
            h('button', { type: 'button', class: 'nut nho chinh', style: 'background:#0052cc;border-color:#0052cc', title: 'Chèn bộ cửa này vào danh sách loạt bên dưới (hoặc nhấn phím Enter)', text: '➕ Chèn vào loạt (Enter)', onclick: chen1BoVaoLo }),
          ]),
          h('div', { class: 'hang-o-1bo', style: 'justify-content:space-between' }, [
            h('div', { style: 'display:flex;align-items:center;gap:3px;flex-wrap:wrap' }, [
              h('span', { class: 'nho2', text: 'Vị trí nhanh:' }),
              ...['Tầng 1 - Mặt tiền', 'Phòng khách', 'Phòng ngủ', 'Ban công', 'Bếp', 'WC', 'Tầng 2', 'Tầng 3'].map((vt) => h('button', {
                type: 'button',
                class: 'chip-vt',
                text: vt,
                onclick: () => { inp_vt.value = vt; inp_r.focus(); },
              })),
            ]),
            lb_1bo,
          ]),
        ]),
      ]),
      tbao,
      xem_truoc,
      h('details', { style: 'margin-top:4px;font-size:11.5px;color:#475569' }, [
        h('summary', { style: 'cursor:pointer;font-weight:600;color:#0f4c81', text: '⌨️ Hoặc gõ / dán nhanh bằng chữ (900x2200, D2QT 1600x2700+500 Phòng khách...)' }),
        ta,
      ]),
      h('div', { class: 'nuts', style: 'margin-top:6px' }, [
        h('button', { class: 'nut nho chinh', text: '⚡ Thêm & Vẽ lưu ngay cả loạt', onclick: () => { if (them_vao()) self.chayLoNgay(); } }),
        h('button', { class: 'nut nho chinh', style: 'background:#0284c7;border-color:#0284c7', text: '📥 Thêm vào Danh sách & Tính giá ngay', onclick: () => { them_vao(); } }),
        h('button', { class: 'nut nho', text: 'Đóng', onclick: () => { self._them_lo = null; self.veDs(); } }),
      ]),
    ]);
    this.veDs();
  };

  /** Cấu hình thực sự đem vẽ của một dòng (đã gán hệ nhôm theo mẫu nếu dòng chưa có) */
  U.cauHinhDong = function (d) { const f = M.chuanHoa(d.cau_hinh, this.cd); f.khe_rong = d.cau_hinh.khe_rong; f.khe_cao = d.cau_hinh.khe_cao; f.he_nhom = this.heCuaDong(d); return f; };
  U.veDong = async function (id) {
    const d = this.timDong(id);
    if (!d) return;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('veDong', id);
    const tt = this.dr.sanSang().ok ? this.dr.trangThai() : null;
    if (!tt) { this.kq_lo = { loai: 'loi', html: esc(this.dr.sanSang().ly_do || 'Chưa mở trang Thiết kế.') }; return this.veDs(); }
    let cua_toi = false;
    try { cua_toi = !!this.ban_ve_cua_toi && this.dr.cc().shapeManager.serialize() === this.ban_ve_cua_toi; } catch (e) { cua_toi = false; }
    if (!tt.trong && !tt.ma_bo && !cua_toi && !this._bo_qua_hoi) {
      const self = this;
      this.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ bị xoá để vẽ ' + esc(d.cau_hinh.ky_hieu || 'dòng này') + '.', nut: [{ ten: 'Xoá và vẽ', chinh: true, lam: () => { self._bo_qua_hoi = true; self.veDong(id).then(() => { self._bo_qua_hoi = false; }); } }, { ten: 'Thôi', lam: () => {} }] };
      return this.veDs();
    }
    this.kq_lo = null;
    const r = await this.ve(this.cauHinhDong(d), 'moi', true);
    if (r) { d.trang_thai = 'da_ve'; d.loi = ''; d.ma_bo = ''; this.dang_mo = d.id; try { this.anh[d.id] = this.dr.chupHinh(); } catch (e) { /* bỏ qua */ } this.kq_lo = { loai: r.doi_chieu.dung && !r.canh_bao.length ? 'tot' : 'cb', html: 'Đã vẽ <b>' + esc(d.cau_hinh.ky_hieu || '') + '</b>' + (r.doi_chieu.dung ? '' : ' — đối chiếu KHÔNG khớp, xem lại') + (r.canh_bao.length ? ': ' + r.canh_bao.map(esc).join('; ') : '') + '. Xem trên WindoorCraft rồi bấm <b>Lưu lại</b>; dòng sẽ tự chuyển sang "Đã lưu".' }; }
    else { d.trang_thai = 'loi'; d.loi = this.loi_cuoi || 'Không vẽ được'; this.kq_lo = { loai: 'loi', html: '<b>' + esc(d.cau_hinh.ky_hieu || 'Dòng') + ':</b> ' + esc(d.loi) }; }
    this.luuDs(); this.demDs(); this.veDs();
  };

  U.hoiLo = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('hoiLo');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    const tt = this.dr.trangThai();
    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu' && !d.can_chon_mau);
    const chua_he = con.filter((d) => !self.heCuaDong(d));
    const he = {}, thay = {};
    con.forEach((d) => { const cu = d.cau_hinh.he_nhom || self.cd.he_nhom_theo_mau[d.cau_hinh.ma_mau], moi = self.heCuaDong(d); if (cu && Number(cu) !== Number(moi)) thay[(d.cau_hinh.he_nhom_ten || self._ten_he_cu[cu] || 'mã ' + cu) + ' → ' + self.tenHe(moi)] = 1; });
    con.forEach((d) => { const i = self.heCuaDong(d); const t = i ? self.tenHe(i) || ('mã ' + i) : 'hệ đang chọn: ' + ((tt.he_nhom && tt.he_nhom.ten) || '?'); he[t] = (he[t] || 0) + 1; });
    const loi = con.map((d) => ({ d: d, k: self.keHoach(self.cauHinhDong(d)) })).filter((x) => x.k.loi.length);
    let html = 'Sẽ vẽ và lưu <b>' + con.length + ' dòng</b> lần lượt vào WindoorCraft, mỗi dòng mất vài giây. Hệ nhôm:<ul>' + Object.keys(he).map((t) => '<li>' + he[t] + ' dòng — ' + esc(t) + '</li>').join('') + '</ul>';
    if (Object.keys(thay).length) html += '<b>Tài khoản đang mở không có hệ đã ghi, sẽ thay:</b> ' + Object.keys(thay).map(esc).join('; ') + '<br>';
    if (chua_he.length) html += '<b>' + chua_he.length + ' dòng chưa gán hệ nhôm</b> sẽ dùng hệ đang chọn — bóc tách sai nếu hệ không đúng loại cửa. Chọn Hệ nhôm ở thẻ Vẽ nhanh là gán cho mọi mẫu.<br>';
    const co_kinh = con.filter((d) => d.cau_hinh.kinh).length;
    html += 'Kính: ' + (co_kinh ? '<b>' + co_kinh + ' dòng</b> ghi loại kính riêng, ' + (con.length - co_kinh ? (con.length - co_kinh) + ' dòng còn lại' : 'không dòng nào') + ' dùng loại mặc định của hệ nhôm.' : 'cả ' + con.length + ' dòng dùng loại mặc định của hệ nhôm.') + '<br>';
    if (loi.length) html += '<b>' + loi.length + ' dòng đang lỗi kích thước</b> sẽ bị bỏ qua: ' + loi.map((x) => esc(x.d.cau_hinh.ky_hieu || '?')).join(', ') + '.<br>';
    if (!tt.trong && !tt.ma_bo) html += '<b>Bản vẽ đang mở chưa lưu sẽ bị xoá.</b><br>';
    const nut = [];
    if (tt.ma_don) {
      html += 'Đang mở đơn hàng <b>#' + esc(tt.ma_don) + '</b>.';
      nut.push({ ten: 'Thêm vào đơn #' + tt.ma_don, chinh: true, lam: () => self.chayLo(false) });
      nut.push({ ten: 'Tạo đơn hàng mới', lam: () => self.chayLo(true) });
    } else {
      html += 'Bộ đầu tiên sẽ mở một <b>đơn hàng mới</b>, các bộ sau vào cùng đơn đó.';
      nut.push({ ten: 'Bắt đầu', chinh: true, lam: () => self.chayLo(false) });
    }
    nut.push({ ten: 'Thôi', lam: () => {} });
    this.hoi = { html: html, nut: nut };
    this.veDs();
  };
  U.chayLo = async function (don_moi) {
    const self = this;
    const con = this.ds.filter((d) => d.trang_thai !== 'da_luu' && !d.can_chon_mau);
    this.lo = { i: 0, tong: con.length, dung: false, ten: '' };
    this.kq_lo = null; this.hoi = null;
    let xong = 0, ma_don = '';
    const hong = [];
    try {
      if (don_moi) await this.dr.donMoi();
      for (let i = 0; i < con.length; i++) {
        const d = con[i];
        if (this.lo.dung) break;
        if (!d.cau_hinh.ky_hieu) d.cau_hinh.ky_hieu = this.kyHieuTuDong(d.cau_hinh.loai);
        this.lo.i = i; this.lo.ten = d.cau_hinh.ky_hieu || M.moTa(d.cau_hinh);
        this.dang_mo = null; this.veDs();
        const f = this.cauHinhDong(d);
        const kh = this.keHoach(f);
        if (kh.loi.length) { d.trang_thai = 'loi'; d.loi = kh.loi[0]; hong.push(d); this.luuDs(); continue; }
        try {
          const r = await this.dr.ve(kh, { che_do: 'moi' });
          this.duaRaChoTrong();
          if (!r.doi_chieu.dung) throw new Error('Vẽ ra không khớp yêu cầu (' + r.doi_chieu.muc.filter((m) => !m.ok).map((m) => m.ten).join(', ') + ') — chưa lưu.');
          const tt_ = { ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu };
          this.dr.dienThongTin(tt_);
          try { d.gia = this._goiGia(await this.dr.tinhGia(), r); } catch (e) { delete d.gia; } // giá chỉ để xem; lỗi tính giá không chặn việc lưu
          this.anh[d.id] = this.dr.chupHinh();
          await cho(120);
          const l = await this.dr.luu({ thong_tin: tt_ });
          this.duaRaChoTrong();
          d.trang_thai = 'da_luu'; d.ma_bo = l.ma_bo; d.ma_don = l.ma_don; d.loi = r.canh_bao.join('; ');
          ma_don = l.ma_don; xong += 1;
          try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
        } catch (e) {
          d.trang_thai = 'loi'; d.loi = e && e.message ? e.message : String(e); hong.push(d);
          this.luuDs();
          break; // dừng ở lỗi đầu tiên để người dùng xem, không lưu tiếp bừa
        }
        this.luuDs(); this.demDs();
      }
    } catch (e) {
      hong.push({ cau_hinh: { ky_hieu: '' }, loi: e && e.message ? e.message : String(e) });
    }
    const dung_giua = this.lo.dung;
    this.lo = null;
    let html = 'Đã vẽ và lưu <b>' + xong + ' / ' + con.length + '</b> dòng' + (ma_don ? ' vào đơn hàng <b>#' + esc(ma_don) + '</b>' : '') + '.';
    if (hong.length) html += '<br><b>Dừng ở ' + esc(hong[0].cau_hinh.ky_hieu || 'một dòng') + ':</b> ' + esc(hong[0].loi || '') + '<br>Sửa xong bấm lại nút vẽ và lưu — các dòng đã lưu không bị làm lại.';
    else if (dung_giua) html += ' Đã dừng theo yêu cầu.';
    if (ma_don && !hong.length && !dung_giua) html += '<br>Bóc tách, báo giá, bản vẽ sản xuất của đơn đã có sẵn trong WindoorCraft:';
    this.kq_lo = { loai: hong.length ? 'loi' : 'tot', html: html, nut: ma_don ? this.nutSauLuu(ma_don) : null };
    if (xong > 0) { try { this.luuVaoTuDon(true); } catch (e) { /* bỏ qua */ } }
    this.luuDs(); this.demDs(); this.veDs(); this.veNut(); this.nhip();
  };

  /** Các nút đi tiếp khi đơn đã lưu: xuất bản vẽ khung tên, mở đơn hàng, trang In, trang Tối ưu cắt */
  U.nutSauLuu = function (ma_don) {
    const self = this;
    // rời trang Thiết kế khi bản vẽ còn dở thì hỏi trước
    const roi = (lam) => () => {
      if (!self.dr.chuaLuu()) return lam();
      self.hoi = { html: 'Bản vẽ đang mở <b>chưa lưu</b> sẽ mất khi rời trang Thiết kế.', nut: [{ ten: 'Vẫn mở', chinh: true, lam: lam }, { ten: 'Thôi', lam: () => {} }] };
      self.veDs();
      return undefined;
    };
    const mo_don = roi(() => self.dr.moDon(ma_don));
    return [
      h('button', { class: 'nut nho chinh', title: 'Mở trang Báo giá gửi khách có hình vẽ từng bộ cửa (in A4, lưu PDF, xuất file Word/HTML hoặc copy gửi Zalo)', text: '📄 Báo giá gửi khách (có hình)', onclick: () => self.moBaoGia() }),
      h('button', { class: 'nut nho chinh', title: 'Mở Bản vẽ kỹ thuật theo Khung tên riêng của xưởng (A4 Ngang, 100% tiếng Việt, sửa chữ & logo trực tiếp)', text: '📐 Bản vẽ Khung tên (của tôi)', onclick: () => self.sanXuat('khung_ten') }),
      h('button', { class: 'nut nho can-wc', title: 'Trang đơn hàng của WindoorCraft: xem bóc tách từng bộ, điền khách hàng, xác nhận đơn', text: 'Mở đơn hàng #' + ma_don, onclick: mo_don }),
      h('button', { class: 'nut nho can-wc', title: 'Mở trang In của WindoorCraft ở thẻ mới: báo giá, bản vẽ sản xuất, danh sách kính, phụ kiện…', text: 'In báo giá · bản vẽ', onclick: () => { if (!self.dr.moIn(ma_don)) mo_don(); } }),
      h('button', { class: 'nut nho can-wc', title: 'Trang Tối ưu cắt nhôm của WindoorCraft cho đơn này (bấm Thực hiện → Lưu lại ở đó để có Danh sách nhôm, Bảng tối ưu)', text: 'Tối ưu cắt', onclick: roi(() => self.dr.moToiUu(ma_don)) }),
    ];
  };

  U._goiGia = function (g, r) {
    M.ghiMaDaGap(this.cd.gia_von, g.von); ghi(KHO.cd, this.cd);
    if (r && r.kinh && r.kinh.thay_cho) g = M.buGiaKinh(g, r.kinh.thay_cho, r.kinh.ten, this.cd); // vẽ thay kính cùng độ dày → bù giá theo bảng giá kính xưởng
    return { tong: g.tong, dien_tich: g.dien_tich, so_luong: g.so_luong, he_nhom: g.he_nhom, kinh: (r && r.kinh && r.kinh.ten) || '', von: g.von || [], boc_tach: g.boc_tach || null, bu_kinh: g.bu_kinh || undefined, luc: Date.now() };
  };
  /** Chữ "vốn … · lãi … (…%)" cho một bộ */
  U.chuLai = function (gia, f) {
    if (this.anVon()) return '';
    const l = M.vonBo(gia, f || null, this.cd);
    if (!l) return '';
    return 'Giá vốn <b>' + M.tien(l.von) + '</b> · lãi <b style="color:' + (l.lai < 0 ? '#b03a2e' : '#1d5c37') + '">' + M.tien(l.lai) + ' đ (' + String(l.pt).replace('.', ',') + '%)</b>' + (this.coGiaVonRieng() ? '' : ' <span class="nho2">— đang dùng giá vốn trong WindoorCraft; đặt giá của xưởng ở Cài đặt → Giá vốn</span>');
  };
  /** Giá vốn một dòng Danh sách — cùng cách tính với Bảng vật tư (M.vonBo) */
  U.vonDong = function (d) {
    return M.vonBo(d.gia, d.cau_hinh, this.cd, this.tenHe(this.heCuaDong(d)) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '');
  };
  U.coGiaVonRieng = function () { const gv = this.cd.gia_von || {}; return Number(gv.nhom_kg) > 0 || Object.keys(gv.theo_ma || {}).length > 0; };
  U.hoiTinhGia = async function () {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe('hoiTinhGia');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    const tt = this.dr.trangThai();
    const n = this.ds.filter((d) => (!d.gia || d.gia.uoc_tinh) && !d.can_chon_mau).length;
    let html = 'Tiện ích sẽ vẽ lần lượt <b>' + n + ' dòng</b> và hỏi giá WindoorCraft, mỗi dòng vài giây. <b>Không lưu</b> gì vào đơn hàng.';
    if (!tt.trong && !tt.ma_bo) html += '<br><b>Bản vẽ đang mở chưa lưu sẽ bị xoá.</b>';
    if (tt.ma_bo) html += '<br>Bộ đang mở (đã lưu) không bị đổi — tiện ích vẽ trên bản vẽ mới.';
    this.hoi = { html: html, nut: [{ ten: 'Tính giá', chinh: true, lam: () => self.chayTinhGia() }, { ten: 'Thôi', lam: () => {} }] };
    this.veDs();
  };
  U.chayTinhGia = async function (ds_lam, sau) {
    const self = this;
    const con = ds_lam || this.ds.filter((d) => (!d.gia || d.gia.uoc_tinh) && !d.can_chon_mau);
    this.lo = { i: 0, tong: con.length, dung: false, ten: '', viec: 'gia' };
    this.kq_lo = null; this.hoi = null;
    let xong = 0;
    const hong = [];
    for (let i = 0; i < con.length; i++) {
      const d = con[i];
      if (this.lo.dung) break;
      this.lo.i = i; this.lo.ten = d.cau_hinh.ky_hieu || M.moTa(d.cau_hinh);
      this.dang_mo = null; this.veDs();
      const f = this.cauHinhDong(d);
      const kh = this.keHoach(f);
      if (kh.loi.length) { hong.push({ d: d, loi: kh.loi[0] }); continue; }
      try {
        const r = await this.dr.ve(kh, { che_do: 'moi' });
        this.duaRaChoTrong();
        this.dr.dienThongTin({ ky_hieu: f.ky_hieu, so_luong: f.so_luong, vi_tri: f.vi_tri, ghi_chu: f.ghi_chu });
        d.gia = this._goiGia(await this.dr.tinhGia(), r);
        this.soCongThuc(d);
        this.anh[d.id] = this.dr.chupHinh();
        if (d.trang_thai === 'loi') { d.trang_thai = 'cho'; d.loi = ''; }
        xong += 1;
        try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
      } catch (e) { hong.push({ d: d, loi: e && e.message ? e.message : String(e) }); }
      this.luuDs();
    }
    this.lo = null;
    const b = M.bangBaoGia(this.ds, this.cd.bao_gia);
    let html = 'Đã tính giá <b>' + xong + ' / ' + con.length + '</b> dòng. Tổng có giá: <b>' + M.tien(b.tong) + ' đ</b>.' + this.chuSoCongThuc(con);
    if (hong.length) {
      const thieu_kinh = {}, khac = [];
      hong.forEach((x) => {
        const kh = x.d.cau_hinh.ky_hieu || '?';
        const m = /không có loại kính "([^"]*)"(?: — gần giống: (.*?)\.?$)?/.exec(x.loi || '');
        if (m) { const k = thieu_kinh[m[1]] = thieu_kinh[m[1]] || { cua: [], gan: m[2] || '' }; k.cua.push(kh); } else khac.push('<b>' + esc(kh) + '</b> (' + esc(x.loi) + ')');
      });
      const ten_k = Object.keys(thieu_kinh);
      if (ten_k.length) html += '<br>Chưa tính được vì hệ nhôm chưa có loại kính: ' + ten_k.map((k) => '<b>' + esc(k) + '</b> (' + esc(thieu_kinh[k].cua.join(', ')) + (thieu_kinh[k].gan ? ' — gần giống: ' + esc(thieu_kinh[k].gan) : '') + ')').join('; ') + '. Thêm loại kính vào danh mục của hệ trong WindoorCraft, hoặc đổi sang loại có sẵn.';
      if (khac.length) html += '<br>Chưa tính được: ' + khac.join('; ');
    }
    this.kq_lo = { loai: hong.length ? 'cb' : 'tot', html: html, nut: b.dong.length ? [h('button', { class: 'nut nho chinh', text: 'Mở báo giá', onclick: () => self.moBaoGia() })] : null };
    this.luuDs(); this.demDs(); this.veDs(); this.nhip();
    if (sau && !hong.length && xong === con.length) return sau();
    return undefined;
  };
  /** Tính giá nhanh 1 giây theo định mức Hệ nhôm · Kính · Phụ kiện khoá của xưởng (không cần vẽ vào WindoorCraft) */
  U.tinhNhanhDs = function () {
    const self = this;
    let dem = 0;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      const f = self.cauHinhDong(d);
      const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
      d.gia = M.uocTinhBo(f, self.cd, ten_he);
      dem += 1;
    });
    this.luuDs();
    const b = M.bangBaoGia(this.ds, this.cd.bao_gia, this.cd);
    this.kq_lo = { loai: 'tot', html: '⚡ Đã tính nhanh <b>' + dem + ' dòng</b> (Nhôm theo hệ + Kính + Phụ kiện khoá): Tổng bán <b>' + M.tien(b.tong) + ' đ</b>.', nut: b.dong.length ? [h('button', { class: 'nut nho chinh', text: 'Mở báo giá', onclick: () => self.moBaoGia() })] : null };
    this.veDs();
  };
  /** Trang báo giá in được (có hình từng bộ cửa), mở ở thẻ mới hoặc tải về gửi khách */
  U.moBaoGia = function () {
    const self = this;
    let tu_tinh = 0;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
        tu_tinh += 1;
      }
      if (self.anh && self.anh[d.id]) d.anh = self.anh[d.id];
    });
    if (tu_tinh) { this.luuDs(); this.veDs(); }
    const tt = { khach: (this.cd.bao_gia_khach || ''), cong_trinh: (this.cd.bao_gia_cong_trinh || ''), cai_dat: this.cd, anh: this.anh };
    const html = M.htmlBaoGia(this.ds, this.cd.bao_gia, tt);
    let w = null;
    try { w = G.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank'); } catch (e) { w = null; }
    if (w) return true;
    this.taiVe('bao-gia-' + new Date().toISOString().slice(0, 10) + '.html', html, 'text/html;charset=utf-8'); // trình duyệt chặn cửa sổ mới → tải file về
    return false;
  };
  /** Chép chữ vào bộ nhớ tạm (chạy đồng bộ bằng textarea + execCommand trước, kèm navigator.clipboard dự phòng) */
  U.chepChu = function (txt) {
    let ok = false;
    try {
      const doc = (this.host && this.host.ownerDocument) || G.document;
      if (doc && doc.body) {
        const ta = doc.createElement('textarea');
        ta.value = String(txt || '');
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;pointer-events:none;z-index:2147483647';
        doc.body.appendChild(ta);
        ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
        ok = doc.execCommand('copy');
        doc.body.removeChild(ta);
      }
    } catch (e) { ok = false; }
    try {
      if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
        G.navigator.clipboard.writeText(String(txt || '')).catch(() => {});
        ok = true;
      }
    } catch (e) { /* bỏ qua */ }
    return ok;
  };
  /** Đẩy trang Báo giá bản Khách hàng lên MÁY CHỦ XƯỞNG để lấy Link Online gửi Zalo.
   *  Không đăng lên dịch vụ ngoài (báo giá có tên khách, công trình, giá). Kèm khoá xưởng nếu đã nhập → không bị giới hạn số link.
   *  Trả { link (gửi khách được), link_phu (chỉ mạng nội bộ), ly_do (khi không có link) } */
  U.taoLinkBaoGiaOnline = async function (html_khach, tt) {
    const sx = (this.cd && this.cd.san_xuat) || {};
    const may_chu = String(sx.may_chu || '').trim().replace(/\/+$/, '');
    if (!may_chu) return { link: '', link_phu: '', ly_do: 'chưa nhập máy chủ xưởng (Cài đặt → Sản xuất)' };
    let url = '';
    try {
      const dau = { 'Content-Type': 'application/json' };
      if (sx.khoa_may) dau['X-Khoa'] = sx.khoa_may;
      const r = await G.fetch(may_chu + '/api/bao-gia', { method: 'POST', headers: dau, body: JSON.stringify({ html: html_khach, khach: tt && tt.khach, cong_trinh: tt && tt.cong_trinh }) });
      if (r.status === 429) return { link: '', link_phu: '', ly_do: 'máy chủ xưởng đang giới hạn — nhập Khoá gửi ở Cài đặt → Sản xuất' };
      if (!r.ok) return { link: '', link_phu: '', ly_do: 'máy chủ xưởng chưa chạy' };
      const j = await r.json();
      url = j && j.ok && j.url ? String(j.url) : '';
    } catch (e) { return { link: '', link_phu: '', ly_do: 'không kết nối được máy chủ xưởng' }; }
    if (!url) return { link: '', link_phu: '', ly_do: 'máy chủ xưởng không trả link' };
    // máy chủ trong mạng nội bộ: khách ở ngoài không mở được → không đưa vào tin nhắn gửi khách
    if (/^https?:\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url)) return { link: '', link_phu: url, ly_do: 'máy chủ xưởng chỉ chạy trong xưởng' };
    return { link: url, link_phu: '', ly_do: '' };
  };
  /** Copy nội dung Báo giá + Tạo Link Online gửi khách ngay tại bảng Danh sách (1-click) */
  U.copyZaloNhanh = async function () {
    const self = this;
    (this.ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      if (!d.gia || !(d.gia.tong > 0)) {
        const f = self.cauHinhDong(d);
        const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
        d.gia = M.uocTinhBo(f, self.cd, ten_he);
      }
      if (self.anh && self.anh[d.id]) d.anh = self.anh[d.id];
    });
    this.luuDs();
    const tt = { khach: (this.cd.bao_gia_khach || ''), cong_trinh: (this.cd.bao_gia_cong_trinh || ''), cai_dat: this.cd, anh: this.anh };
    const txt0 = M.taoTinZalo(this.ds, this.cd.bao_gia, tt);
    this.chepChu(txt0);
    this.kq_lo = { loai: 'hoi', html: '✅ Đã copy nội dung Báo giá! ⏳ Đang tạo <b>Link Báo giá Online (có hình vẽ cửa)</b> để gửi khách…' };
    this.veDs();
    const ds_khach = (this.ds || []).map((d) => Object.assign({}, d, { anh: '' }));
    const html_khach = M.htmlBaoGia(ds_khach, this.cd.bao_gia, Object.assign({}, tt, { anh: null, che_do_khach: true }));
    const kq = await this.taoLinkBaoGiaOnline(html_khach, tt);
    const link = kq.link || '';
    const txt_full = M.taoTinZalo(this.ds, this.cd.bao_gia, Object.assign({}, tt, { link_online: link }));
    this.chepChu(txt_full);
    this.kq_lo = {
      loai: 'tot',
      html: (link
        ? '✅ <b>Đã tạo Link Báo giá Online &amp; tự động Copy vào bộ nhớ tạm!</b> Anh mở Zalo bấm <b>Ctrl+V (Dán)</b> là gửi được cả nội dung + Link xem hình cửa Online:<br>' +
          '<div style="margin:6px 0;padding:6px 8px;background:#fff;border:1px solid #86efac;border-radius:5px;font-size:12px">' +
          '🌐 Link gửi khách: <a href="' + esc(link) + '" target="_blank" style="color:#0052cc;font-weight:700;word-break:break-all">' + esc(link) + '</a>' +
          (kq.link_phu ? '<div class="nho2" style="margin-top:2px">🏠 Link mạng nội bộ xưởng: <a href="' + esc(kq.link_phu) + '" target="_blank">' + esc(kq.link_phu) + '</a></div>' : '') +
          '</div>'
        : '✅ <b>Đã copy nội dung báo giá</b> — dán vào Zalo (Ctrl+V).' +
          '<div class="nho2" style="margin-top:3px">⚠️ Chưa có Link Online: ' + esc(kq.ly_do || 'lỗi không rõ') + '. Cần gửi hình → bấm <b>📸 Mở Báo giá</b>.</div>' +
          (kq.link_phu ? '<div class="nho2" style="margin-top:2px">🏠 Link trong xưởng: <a href="' + esc(kq.link_phu) + '" target="_blank">' + esc(kq.link_phu) + '</a></div>' : '')) +
        '<textarea readonly rows="5" style="width:100%;margin-top:4px;font:11.5px/1.4 Consolas,monospace;padding:6px;border:1px solid #cbd5e1;border-radius:4px;background:#f8fafc" onclick="this.select()">' + esc(txt_full) + '</textarea>',
      nut: [
        h('button', { class: 'nut nho chinh', text: '📋 Copy lại (Tin nhắn + Link)', onclick: (ev) => { self.chepChu(txt_full); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy! Qua Zalo bấm Ctrl+V'; } }),
        h('button', { class: 'nut nho', text: '📝 Chỉ Copy chữ (không Link)', onclick: (ev) => { self.chepChu(txt0); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy riêng chữ!'; } }),
        link ? h('button', { class: 'nut nho', text: '🔗 Copy riêng Link', onclick: (ev) => { self.chepChu(link); if (ev && ev.target) ev.target.textContent = '✅ Đã Copy Link!'; } }) : null,
        link ? h('button', { class: 'nut nho', text: '↗ Xem thử Link Online', onclick: () => { try { G.open(link, '_blank'); } catch (e) {} } }) : null,
        h('button', { class: 'nut nho', text: '📸 Mở Báo giá (Copy Ảnh / In PDF)', onclick: () => self.moBaoGia() }),
      ].filter(Boolean),
    };
    this.veDs();
    return { txt: txt_full, link: link };
  };

  // ------------------------------------------------------------------ chế độ nhân viên (ẩn giá vốn, lãi)
  U.anVon = function () { return !!(this.cd.nhan_vien && this.cd.nhan_vien.khoa); };
  U.veKhoa = function () {
    const k = this.e.nut_khoa;
    if (!k) return;
    const an = this.anVon();
    k.textContent = an ? '🔒' : '🔓';
    k.title = an ? 'Chế độ nhân viên: đang ẩn giá vốn, lãi — bấm để mở khoá bằng mã PIN' : (this.cd.nhan_vien && this.cd.nhan_vien.ma ? 'Bấm để ẩn giá vốn, lãi (chế độ nhân viên)' : 'Ẩn giá vốn, lãi cho nhân viên báo giá — đặt mã PIN trước');
    k.classList.toggle('dang', an);
  };
  U.lamMoiHet = function () { this.veKhoa(); this.veNut(); this.veDs(); this.dungCd(); };
  U.bamKhoa = function () {
    const nv = this.cd.nhan_vien = Object.assign({ khoa: false, ma: '' }, this.cd.nhan_vien || {});
    if (!nv.khoa && nv.ma) { nv.khoa = true; ghi(KHO.cd, this.cd); this.lamMoiHet(); return; }
    this.doiThe('cd'); this.dungCd();
    const o = this.e.s.cd.querySelector('input[data-pin]');
    if (o) o.focus();
  };
  U.khoaNv = function (pin) {
    const p = String(pin || '').trim();
    if (!/^\d{4,8}$/.test(p)) return 'Mã PIN gồm 4–8 chữ số.';
    this.cd.nhan_vien = { khoa: true, ma: M.bamPin(p) }; ghi(KHO.cd, this.cd); this.lamMoiHet();
    return '';
  };
  U.moKhoaNv = function (pin) {
    const nv = this.cd.nhan_vien || {};
    if (!nv.ma || M.bamPin(pin) !== nv.ma) return 'Sai mã PIN.';
    nv.khoa = false; ghi(KHO.cd, this.cd); this.lamMoiHet();
    return '';
  };

  // ------------------------------------------------------------------ công thức cắt riêng của xưởng (học từ bóc tách WindoorCraft)
  U.thuVienCt = function () { return M.docThuVien(doc(KHO.ct, null)) || M.docThuVien(null); };
  U.luuThuVienCt = function (tv) { ghi(KHO.ct, tv); };
  /** Thư viện chỉ để đọc (giữ bản đã đọc tới khi dữ liệu đổi) */
  U._tvDoc = function () {
    let raw = '';
    try { raw = G.localStorage.getItem(KHO.ct) || ''; } catch (e) { raw = ''; }
    if (raw !== this._tv_raw || !this._tv_doc) { this._tv_raw = raw; this._tv_doc = this.thuVienCt(); }
    return this._tv_doc;
  };
  /** Dòng có số cắt: có bóc tách WindoorCraft hoặc kiểu cửa đã học công thức */
  U.coSoCat = function (d) { return !d.can_chon_mau && !!((d.gia && d.gia.boc_tach) || M.timCongThuc(this._tvDoc(), this.fCongThuc(d), this.cd.chia_deu)); };
  /** Cấu hình dòng để tra / học công thức: dòng "giữ hệ đang chọn trong WindoorCraft" lấy hệ đang chọn */
  U.fCongThuc = function (d) { const f = this.cauHinhDong(d); if (!f.he_nhom && this._he_wc) f.he_nhom = this._he_wc; return f; };
  /** Dòng chưa có bóc tách: chưa có số của WindoorCraft và kiểu cửa chưa học */
  U.dongChuaBocTach = function () {
    const self = this, tv = this.thuVienCt();
    return this.ds.filter((d) => !d.can_chon_mau && !(d.gia && d.gia.boc_tach) && !M.timCongThuc(tv, self.fCongThuc(d), self.cd.chia_deu));
  };
  /** Các kiểu cửa (kết cấu) chưa học trong các dòng ds: [{d, f, k}], mỗi kiểu một dòng đại diện */
  U.kieuCanHoc = function (ds) {
    const self = this, tv = this.thuVienCt(), da = {}, out = [];
    (ds || []).forEach((d) => {
      if (d.can_chon_mau) return;
      const f = self.fCongThuc(d), k = M.chuKyCongThuc(f, self.cd.chia_deu);
      if (!k || da[k] || tv.ds[k]) return;
      da[k] = 1; out.push({ d: d, f: f, k: k });
    });
    return out;
  };
  /** Vẽ một kế hoạch lên bản vẽ mới (không lưu), 1 bộ → bóc tách của WindoorCraft */
  U._bocTachWc = async function (kh) {
    await this.dr.ve(kh, { che_do: 'moi' });
    this.duaRaChoTrong();
    this.dr.dienThongTin({ ky_hieu: 'HOC', so_luong: 1 });
    const g = await this.dr.tinhGia();
    try { this.ban_ve_cua_toi = this.dr.cc().shapeManager.serialize(); } catch (e) { this.ban_ve_cua_toi = ''; }
    if (!g.boc_tach || !(g.boc_tach.nhom || []).length) throw new Error('WindoorCraft không trả bóc tách.');
    return g.boc_tach;
  };
  /**
   * Học công thức cắt cho các kiểu cửa chưa học trong các dòng ds: mỗi kiểu vẽ thử 5–11 kích thước trên bản vẽ mới (không lưu),
   * suy công thức, vẽ lại đúng kích thước dòng thật để kiểm, khớp mới cất. sau() chạy tiếp khi xong (không bấm Dừng).
   */
  U.hocCongThuc = async function (ds, sau, viec_tv) {
    const self = this;
    if (!this.dr.sanSang().ok) await this.damBaoTrangVe(viec_tv || 'hocCongThuc');
    const ss = this.dr.sanSang();
    if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
    const viec = this.kieuCanHoc(ds || this.ds);
    this.hoi = null;
    if (!viec.length) {
      this.kq_lo = { loai: 'tot', html: viec_tv === 'hocHet' ? 'Các mẫu đã gán hệ nhôm và các dòng trong danh sách đều đã có công thức.' : 'Các kiểu cửa trong danh sách đã có công thức (dòng tự chia ô hoặc chưa chọn hệ nhôm thì chưa học được).' };
      if (sau) return sau();
      return this.veDs();
    }
    this.lo = { i: 0, tong: viec.length, dung: false, ten: '', viec: 'hoc' };
    this.kq_lo = null;
    const xong = [], hong = [];
    for (let i = 0; i < viec.length; i++) {
      if (this.lo.dung) break;
      const v = viec[i];
      const ten = (v.f.ma_mau || M.moTa(v.f)) + ' · ' + (this.tenHe(v.f.he_nhom) || 'hệ ' + v.f.he_nhom) + (v.f.kinh ? ' · ' + v.f.kinh : '');
      this.lo.i = i; this.lo.ten = ten; this.dang_mo = null; this.veDs();
      try {
        const mau = [];
        for (const s of M.mauHoc(v.f)) {
          if (this.lo.dung) throw new Error('đã dừng');
          const kh = this.keHoach(M.cauHinhHoc(v.f, s));
          if (kh.loi.length) continue; // kích thước thử không vẽ được → bỏ, đủ mẫu thì vẫn học
          const bt = await this._bocTachWc(kh);
          mau.push({ rong: kh.rong, cao: kh.cao, bien: s.bien, nhom: bt.nhom, kinh: bt.kinh, pk: bt.pk });
        }
        const ct = M.hocCongThuc(mau);
        const ly_do = M.congThucDat(ct);
        if (ly_do) throw new Error(ly_do);
        // kiểm lại ở đúng kích thước dòng thật
        const f1 = Object.assign(JSON.parse(JSON.stringify(v.f)), { so_luong: 1, ky_hieu: 'HOC' });
        const kh1 = this.keHoach(f1);
        if (!kh1.loi.length) {
          const so = M.soBocTach(M.apCongThuc(ct, kh1.rong, kh1.cao, 1, M.bienCua(f1)), await this._bocTachWc(kh1));
          if (!so.khop) throw new Error('vẽ thử ' + kh1.rong + '×' + kh1.cao + ' chưa khớp: ' + so.khac.slice(0, 2).join('; '));
        }
        const tv = this.thuVienCt(); // đọc lại: tab khác có thể vừa học thêm
        M.ghiCongThuc(tv, v.f, ct, { he_ten: this.tenHe(v.f.he_nhom), deu: this.cd.chia_deu });
        this.luuThuVienCt(tv);
        xong.push(ten);
      } catch (e) { hong.push({ ten: ten, loi: (e && e.message) || String(e) }); }
    }
    const dung = this.lo.dung;
    this.lo = null;
    let html = 'Đã học <b>' + xong.length + ' / ' + viec.length + '</b> kiểu cửa.' + (xong.length ? ' Dòng cùng kiểu giờ bóc tách ngay, không cần vẽ.' : '');
    if (hong.length) html += '<br>Chưa học được: ' + hong.map((x) => '<b>' + esc(x.ten) + '</b> (' + esc(x.loi) + ')').join('; ') + '. Các dòng này vẫn vẽ từng dòng như cũ.';
    const tb = this.kq_lo = { loai: hong.length ? 'cb' : 'tot', html: html };
    this.demDs(); this.veDs(); this.nhip();
    if (sau && !dung) {
      const r = await sau();
      if (this.kq_lo && this.kq_lo !== tb && this.kq_lo.html) { this.kq_lo.html = html + '<br>' + this.kq_lo.html; this.veDs(); } // giữ lời báo học xong
      return r;
    }
    return undefined;
  };
  /** Dòng giả để học hết: mỗi mẫu (có sẵn + mẫu riêng) đã gán hệ nhôm ở Cài đặt → một dòng, cấu tạo mặc định của mẫu */
  U.dongHocHet = function () {
    const self = this, cd = this.cd, map = cd.he_nhom_theo_mau || {};
    return this.dsMau().filter((m) => map[m.ma]).map((m) => {
      const c = M.apMau({}, m, cd, true);
      c.he_nhom = Number(map[m.ma]) || map[m.ma]; c.ky_hieu = 'HOC'; c.so_luong = 1;
      return { id: 'hoc-' + m.ma, cau_hinh: c, trang_thai: 'cho' };
    }).filter((d) => { try { return !self.keHoach(self.cauHinhDong(d)).loi.length; } catch (e) { return false; } });
  };
  U.mauChuaGanHe = function () { const map = this.cd.he_nhom_theo_mau || {}; return this.dsMau().filter((m) => !map[m.ma]); };
  /** Học hết: mọi mẫu đã gán hệ + các dòng trong danh sách; kiểu đã học thì bỏ qua */
  U.hocHet = async function () {
    this.doiThe('ds');
    const r = await this.hocCongThuc(this.dongHocHet().concat(this.ds), null, 'hocHet');
    const chua = this.mauChuaGanHe();
    if (chua.length && this.kq_lo && !this.lo) { this.kq_lo.html += '<br>' + chua.length + ' mẫu chưa gán hệ nhôm nên chưa học (' + chua.slice(0, 8).map((m) => esc(m.ma)).join(', ') + (chua.length > 8 ? '…' : '') + ') — gán ở Cài đặt → Hệ nhôm theo mẫu.'; this.veDs(); }
    return r;
  };
  /** Dòng d vừa có bóc tách WindoorCraft mà kiểu cửa đã học → so hai bên, ghi d.gia.so_ct (chỉ để xem; số WindoorCraft vẫn được dùng) */
  U.soCongThuc = function (d) {
    try {
      if (!d.gia || !d.gia.boc_tach) return;
      const bt = M.bocTachCongThuc(this.thuVienCt(), this.fCongThuc(d), this.cd.chia_deu);
      if (!bt) return;
      const s = M.soBocTach(bt, d.gia.boc_tach);
      d.gia.so_ct = { khop: s.khop, lech: s.lech, khac: s.khac };
    } catch (e) { /* so sánh chỉ để xem */ }
  };
  U.chuSoCongThuc = function (ds) {
    const co = (ds || []).filter((d) => d.gia && d.gia.so_ct);
    if (!co.length) return '';
    const lech = co.filter((d) => !d.gia.so_ct.khop);
    return '<br>Công thức riêng: <b>' + (co.length - lech.length) + ' / ' + co.length + '</b> dòng khớp WindoorCraft' + (lech.length ? '; lệch: ' + lech.map((d) => '<b>' + esc(d.cau_hinh.ky_hieu || '?') + '</b> (' + esc(d.gia.so_ct.khac.slice(0, 2).join('; ')) + ')').join(', ') + ' — xoá công thức kiểu đó ở Cài đặt → Sản xuất rồi học lại' : '') + '.';
  };
  U.moCongThuc = function (muc) {
    return this.moTrang(M.htmlCongThuc(muc, { cong_ty: (this.cd.bao_gia || {}).cong_ty }), 'bang-cong-thuc-cat.html');
  };

  // ------------------------------------------------------------------ sản xuất: bản vẽ SX, file cắt, gửi máy cắt
  U.boSanXuat = function () {
    const self = this;
    const tv = this.thuVienCt();
    return this.ds.filter((d) => !d.can_chon_mau).map((d) => {
      const c = d.cau_hinh, f = self.cauHinhDong(d);
      let kh = null; try { kh = self.keHoach(f); } catch (e) { kh = null; }
      let svg = ''; try { svg = kh && M.veSvg ? M.veSvg(kh, { rong: 420, cao_max: 380, co_kt: true }) : ''; } catch (e) { svg = ''; }
      const pk_bo = M.tinhPhuKienBo ? M.tinhPhuKienBo(f, self.cd) : null;
      const von_bo = d.gia ? self.vonDong(d) : null; // cùng cách tính với cột Lãi ở Danh sách
      return { id: d.id, cau_hinh: f, pk_bo: pk_bo, phu_kien: pk_bo ? pk_bo.tom_tat : '', ky_hieu: c.ky_hieu || '', so_luong: c.so_luong || 1, vi_tri: c.vi_tri || '', ghi_chu: c.ghi_chu || '', mo_ta: M.moTa(c), he_nhom: (d.gia && d.gia.he_nhom) || self.tenHe(self.heCuaDong(d)), kinh: c.kinh || (d.gia && d.gia.kinh) || '', rong: kh ? kh.rong : c.rong, cao: kh ? kh.cao : c.cao, anh: self.anh[d.id] || '', svg: svg, ma_don: d.ma_don || '', boc_tach: (d.gia && d.gia.boc_tach) || M.bocTachCongThuc(tv, self.fCongThuc(d), self.cd.chia_deu) || null, gia: d.gia ? { tong: d.gia.tong, von: von_bo ? von_bo.von : null } : null, von_bo: von_bo };
    });
  };
  U.tenDonSx = function (bo) {
    const don = Array.from(new Set(bo.map((b) => b.ma_don).filter(Boolean)));
    if (don.length === 1) return 'HĐ ' + don[0];
    return this.cd.bao_gia_cong_trinh || ('DS ' + new Date().toISOString().slice(0, 10));
  };
  U.sanXuat = async function (viec, ep_nhanh) {
    const self = this;
    const can_bt = viec !== 'tem' && viec !== 'phieu_giao' && viec !== 'khung_ten';
    const thieu = (can_bt && !ep_nhanh) ? this.dongChuaBocTach() : [];
    if (thieu.length && this.rieng) {
      const ten_thieu = thieu.slice(0, 6).map((d) => esc((d.cau_hinh && (d.cau_hinh.ky_hieu || d.cau_hinh.ma_mau)) || '?')).join(', ') + (thieu.length > 6 ? '…' : '');
      this.hoi = { html: '<b>' + thieu.length + ' dòng</b> (' + ten_thieu + ') chưa có công thức cắt. Mở WindoorCraft, bấm <b>Học hết</b> (Cài đặt → Sản xuất) để học, hoặc dùng số ước nhanh.', nut: [{ ten: '⚡ Ước nhanh', chinh: true, lam: () => self.sanXuat(viec, true) }, { ten: 'Thôi', lam: () => {} }] };
      return this.veDs();
    }
    if (thieu.length) {
      if (!this.dr.sanSang().ok) await this.damBaoTrangVe('sanXuat', viec);
      const ss = this.dr.sanSang();
      if (!ss.ok) { this.kq_lo = { loai: 'loi', html: esc(ss.ly_do) }; return this.veDs(); }
      const tt = this.dr.trangThai();
      const hoc = this.kieuCanHoc(thieu).length;
      let html = '<b>' + thieu.length + ' dòng</b> chưa có số bóc tách.' + (hoc ? ' <b>Học công thức</b>: tiện ích vẽ thử ' + hoc + ' kiểu cửa trên WindoorCraft (không lưu), lần sau bóc tách ngay không cần vẽ.' : ' Tiện ích sẽ vẽ lần lượt từng dòng để WindoorCraft bóc tách, <b>không lưu</b> gì.');
      if (tt && !tt.trong && !tt.ma_bo) html += '<br><b>Bản vẽ đang mở chưa lưu sẽ bị xoá.</b>';
      const tiep = () => self.sanXuat(viec);
      this.hoi = { html: html, nut: (hoc ? [{ ten: 'Học công thức', chinh: true, lam: () => self.hocCongThuc(thieu, tiep) }] : []).concat([{ ten: 'Vẽ từng dòng', chinh: !hoc, lam: () => self.chayTinhGia(thieu, tiep) }, { ten: '⚡ Ước nhanh', lam: () => self.sanXuat(viec, true) }, { ten: 'Thôi', lam: () => {} }]) };
      return this.veDs();
    }
    const bo = this.boSanXuat().map((b) => (ep_nhanh && !b.boc_tach && M.bocTachTuKeHoach) ? Object.assign({}, b, { boc_tach: M.bocTachTuKeHoach(b, self.cd) }) : b);
    const don = this.tenDonSx(bo);
    const sx = this.cd.san_xuat || {};
    const bg = this.cd.bao_gia || {};
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cong_ty: bg.cong_ty, dia_chi: bg.dia_chi, dien_thoai: bg.dien_thoai, khung_ten: this.cd.khung_ten || {}, cai_dat: this.cd, cay: sx.cay, hao_dau: sx.hao_dau, mach: sx.mach };
    const ten_tep = don.replace(/[^\w\u00C0-\u1EF9 -]+/g, '').trim().replace(/\s+/g, '-');
    if (viec === 'ban_ve' || viec === 'khung_ten') return this.moTrang(M.htmlBanVe(bo, viec === 'ban_ve' ? Object.assign({}, tt, { che_do: 'sx' }) : tt), 'ban-ve-san-xuat-' + ten_tep + '.html');
    if (viec === 'tem') return this.moTrang(M.htmlTem(bo, tt), 'tem-nhan-' + ten_tep + '.html');
    if (viec === 'phieu_giao') return this.moTrang(M.htmlPhieuGiao(bo, tt), 'phieu-ban-giao-' + ten_tep + '.html');
    if (viec === 'excel') { this.taiVe('cat-nhom-' + ten_tep + '.xlsx', M.xlsxCat(bo, tt), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); this.kq_lo = { loai: 'tot', html: 'Đã tải <b>cat-nhom-' + esc(ten_tep) + '.xlsx</b> — ' + M.dsCat(bo).length + ' dòng cắt, ' + M.toiUuCay(M.dsCat(bo), tt).length + ' cây nhôm.' }; return this.veDs(); }
    return this.guiMayCat(bo, tt);
  };
  /** Mở Phiếu Đặt Hàng Gia Công Kính Nhà Máy (A4 Gộp kích thước + Copy Zalo nhà máy) */
  U.moPhieuDatKinh = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlPhieuDatKinh(bo, tt), 'phieu-dat-kinh-CTG.html');
  };
  /** Xuất file Excel (.xlsx) Đơn đặt kính nhà máy */
  U.xuatExcelDatKinh = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const ten_tep = don.replace(/[^\w\u00C0-\u1EF9 -]+/g, '').trim().replace(/\s+/g, '-');
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    this.taiVe('dat-kinh-' + ten_tep + '.xlsx', M.xlsxDatKinh(bo, tt), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };
  /** Mở Biên bản Khảo sát & Chốt Kích thước Ô chờ Thực tế Công trình (A4) */
  U.moPhieuKhaoSat = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlPhieuKhaoSat(bo, tt), 'phieu-khao-sat-CTG.html');
  };
  /** Mở Bảng Tổng hợp Vật tư Sản xuất · Sơ đồ Cắt Thanh Nhôm 5.8m & Dự toán Lãi/Lỗ (A4) */
  U.moBangVatTu = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const sx = this.cd.san_xuat || {};
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd, cay: sx.cay, an_von: this.anVon() };
    return this.moTrang(M.htmlBangVatTu(bo, tt), 'bang-vat-tu-cat-nhom-CTG.html');
  };
  /** Mở Bảng Phối cảnh Mặt đứng Toàn Công trình theo đúng tỷ lệ thực tế (A4 Landscape) */
  U.moBangMatDung = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlBangMatDung(bo, tt), 'phoi-canh-mat-dung-CTG.html');
  };
  /** Mở Bảng Quyết toán Nghiệm thu Thực tế & Thu Công nợ Cuối (A4) */
  U.moQuyetToan = function () {
    const ds = this.ds.map((d) => {
      if (d.can_chon_mau) return d;
      const f = this.cauHinhDong(d);
      const ten_he = this.tenHe(this.heCuaDong(d)) || (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      const gia = d.gia || (M.uocTinhBo ? M.uocTinhBo(f, this.cd, ten_he) : null);
      return Object.assign({}, d, { cau_hinh: f, gia: gia });
    });
    const tt = { khach: this.cd.bao_gia_khach || '', cong_trinh: this.cd.bao_gia_cong_trinh || '', ngay: new Date().toISOString().slice(0, 10), cai_dat: this.cd };
    return this.moTrang(M.htmlQuyetToan(ds, this.cd.bao_gia, tt), 'quyet-toan-nghiem-thu-CTG.html');
  };
  /** Mở Phòng Trưng Bày Phối Cảnh 3D Đóng/Mở Cánh & Ướm Thử Lên Ảnh Nhà Thật */
  U.moPhoiCanh3D = function (tu_ve) {
    let bo = this.boSanXuat();
    if (tu_ve || !bo.length) {
      const f = this.docForm();
      let kh = null; try { kh = this.keHoach(f); } catch (e) { kh = null; }
      let svg = ''; try { svg = kh && M.veSvg ? M.veSvg(kh, { rong: 420, cao_max: 380, co_kt: true }) : ''; } catch (e) { svg = ''; }
      const pk_bo = M.tinhPhuKienBo ? M.tinhPhuKienBo(f, this.cd) : null;
      const ten_he = (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
      const b_ve = { id: 0, cau_hinh: f, pk_bo: pk_bo, phu_kien: pk_bo ? pk_bo.tom_tat : '', ky_hieu: f.ky_hieu || 'D1', so_luong: f.so_luong || 1, vi_tri: f.vi_tri || 'Đang thiết kế', mo_ta: M.moTa(f), he_nhom: ten_he, kinh: f.kinh || '', rong: kh ? kh.rong : f.rong, cao: kh ? kh.cao : f.cao, svg: svg };
      bo = [b_ve].concat(bo);
    }
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlPhoiCanh3D(bo, tt), 'phoi-canh-3d-uom-anh-CTG.html');
  };
  /** Mở Sổ Bảo Hành Điện Tử & Chứng Nhận Chất Lượng Cửa Nhôm Kính Có Mã QR (A4) */
  U.moSoBaoHanh = function () {
    const bo = this.boSanXuat();
    const don = this.tenDonSx(bo);
    const tt = { don: don, cong_trinh: this.cd.bao_gia_cong_trinh || '', khach: this.cd.bao_gia_khach || '', cai_dat: this.cd };
    return this.moTrang(M.htmlSoBaoHanh(bo, tt), 'so-bao-hanh-dien-tu-CTG.html');
  };
  /** Hộp chọn 1-Click Thư viện Combo Cửa Mẫu theo Công trình (v0.5.5: Hiển thị hình vẽ CAD trực quan từng bộ cửa + Tick chọn & sửa nhanh Rộng×Cao×SL ngay trên thẻ hình) */
  U.veHopCombo = function (ban) {
    if (!this._mo_combo || !M.COMBO_CONG_TRINH) return null;
    const self = this;
    const ds_mau_all = this.dsMau();
    const ten_he = (this.tt && this.tt.he_nhom && this.tt.he_nhom.ten) || '';
    const the = M.COMBO_CONG_TRINH.map((cb) => {
      const ds_cfg = M.taoComboCongTrinh(cb.ma, self.cd).map((c) => {
        c._chon = true;
        c.mau_nhom = (self.f && self.f.mau_nhom) || 'xam_da';
        return c;
      });
      const luoi_cua = h('div', { class: 'luoi-the-combo' });
      const tom_tat_cb = h('div', { class: 'nho2', style: 'color:#166534;font-weight:600' });
      const nut_tao = h('button', { type: 'button', class: 'nut nho chinh', disabled: ban, text: '⚡ Tạo đơn mẫu này' });

      const capNhatTongCb = () => {
        const ds_chon = ds_cfg.filter((x) => x._chon !== false);
        const tong_bo = ds_chon.reduce((s, b) => s + (b.so_luong || 1), 0);
        const tong_m2 = Math.round(ds_chon.reduce((s, b) => s + (b.rong * b.cao * (b.so_luong || 1)) / 1e6, 0) * 100) / 100;
        const tong_tien = ds_chon.reduce((s, b) => s + ((M.uocTinhBo ? M.uocTinhBo(b, self.cd, ten_he).tong : 0) || 0), 0);
        tom_tat_cb.innerHTML = esc(cb.mo_ta) + ' — Đang chọn <b>' + ds_chon.length + ' hạng mục</b> (<b>' + tong_bo + ' bộ</b> · <b>~' + String(tong_m2).replace('.', ',') + ' m²</b> · dự toán <b style="color:#0052cc">~' + M.tien(tong_tien) + ' đ</b>):';
        nut_tao.textContent = '⚡ Tạo đơn mẫu này (' + tong_bo + ' bộ · ~' + M.tien(tong_tien) + ' đ)';
        nut_tao.disabled = ban || !ds_chon.length;
      };

      const veLuoiCuaCb = () => {
        luoi_cua.textContent = '';
        ds_cfg.forEach((c, idx) => {
          let svg = '';
          try { const kd = self.keHoach(c); if (kd && !kd.loi.length) svg = M.veSvg(kd, { rong: 118, cao_max: 58, co_kt: false }); } catch (e) { svg = ''; }
          const hinh_box = h('div', { class: 'hinh-cb', title: M.moTa(c) + ' — Bấm đổi mẫu hoặc sửa kích thước bên dưới', html: svg });
          const ut0 = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
          const tt_lb0 = M.thongThuyBo ? M.thongThuyBo(c) : null;
          const gia_lb_box = h('div', { class: 'nho2', style: 'display:flex;justify-content:space-between;align-items:center;font-size:10px' }, [
            h('span', { style: 'color:' + (tt_lb0 && tt_lb0.ca_hai_tot ? '#dc2626' : '#475569') + ';font-weight:700', text: tt_lb0 && tt_lb0.ca_hai_tot ? '★ Lỗ Ban Đỏ' : 'Lỗ Ban TT' }),
            h('b', { style: 'color:#0052cc', text: ut0 ? '~' + M.tien(ut0.tong) + 'đ' : '' }),
          ]);

          const capNhatTheCb = () => {
            try { const kd2 = self.keHoach(c); hinh_box.innerHTML = (kd2 && !kd2.loi.length) ? M.veSvg(kd2, { rong: 118, cao_max: 58, co_kt: false }) : ''; } catch (e) {}
            const ut2 = M.uocTinhBo ? M.uocTinhBo(c, self.cd, ten_he) : null;
            const tt_lb2 = M.thongThuyBo ? M.thongThuyBo(c) : null;
            gia_lb_box.textContent = '';
            gia_lb_box.appendChild(h('span', { style: 'color:' + (tt_lb2 && tt_lb2.ca_hai_tot ? '#dc2626' : '#475569') + ';font-weight:700', text: tt_lb2 && tt_lb2.ca_hai_tot ? '★ Lỗ Ban Đỏ' : 'Lỗ Ban TT' }));
            gia_lb_box.appendChild(h('b', { style: 'color:#0052cc', text: ut2 ? '~' + M.tien(ut2.tong) + 'đ' : '' }));
            capNhatTongCb();
          };

          const the_el = h('div', { class: 'the-cua-combo' + (c._chon === false ? ' bo-chon' : '') });
          const chk = h('input', { type: 'checkbox', checked: c._chon !== false, title: 'Tick chọn hoặc bỏ chọn bộ cửa này khỏi Combo', onchange: () => {
            c._chon = chk.checked;
            the_el.classList.toggle('bo-chon', !c._chon);
            capNhatTongCb();
          } });
          const sel_m = h('select', { style: 'height:20px;font-size:10.5px;font-weight:700;padding:0 2px;width:62px', title: 'Đổi mẫu cửa', onchange: (ev) => {
            const m_moi = M.timMau(ev.target.value, self.cd.mau_rieng);
            if (m_moi) {
              const chon_cu = c._chon;
              const c_moi = M.apMau(c, m_moi, self.cd, true);
              Object.assign(c, c_moi, { _chon: chon_cu });
              capNhatTheCb();
            }
          } }, ds_mau_all.map((m) => h('option', { value: m.ma, selected: m.ma === c.ma_mau, text: m.ma })));

          const o_r = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.rong), title: 'Rộng (mm)', oninput: () => { const v = Math.round(M.so(o_r.value) || 0); if (v >= 200) { c.rong = v; capNhatTheCb(); } } });
          const o_c = h('input', { type: 'text', inputmode: 'numeric', style: 'width:46px!important', value: String(c.cao), title: 'Cao (mm)', oninput: () => { const v = Math.round(M.so(o_c.value) || 0); if (v >= 200) { c.cao = v; capNhatTheCb(); } } });
          const o_sl = h('input', { type: 'text', inputmode: 'numeric', style: 'width:28px!important', value: String(c.so_luong || 1), title: 'Số lượng bộ', oninput: () => { const v = Math.max(1, Math.round(M.so(o_sl.value) || 1)); c.so_luong = v; capNhatTheCb(); } });
          const o_vt = h('input', { type: 'text', style: 'height:19px!important;font-size:10px!important;padding:0 4px!important;width:100%!important;border:1px dashed #cbd5e1!important;color:#334155', value: c.vi_tri || '', title: 'Vị trí lắp đặt', oninput: () => { c.vi_tri = o_vt.value.trim(); } });

          the_el.appendChild(h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:3px' }, [
            h('label', { style: 'display:inline-flex;align-items:center;gap:3px;font-weight:800;color:#0a2540;cursor:pointer' }, [chk, h('span', { text: c.ky_hieu || ('#' + (idx + 1)) })]),
            sel_m,
          ]));
          the_el.appendChild(hinh_box);
          the_el.appendChild(o_vt);
          the_el.appendChild(h('div', { class: 'hang-kt-lo' }, [o_r, h('span', { text: '×' }), o_c, h('span', { text: '×' }), o_sl]));
          the_el.appendChild(gia_lb_box);
          luoi_cua.appendChild(the_el);
        });
      };

      const napCombo = (gop) => {
        const ds_moi = ds_cfg.filter((x) => x._chon !== false);
        if (!ds_moi.length) return;
        if (!gop) self.ds = [];
        let tong_bo = 0, tong_m2 = 0;
        ds_moi.forEach((c) => {
          const ban_sao = JSON.parse(JSON.stringify(c));
          delete ban_sao._chon;
          tong_bo += ban_sao.so_luong || 1;
          tong_m2 += (ban_sao.rong * ban_sao.cao * (ban_sao.so_luong || 1)) / 1e6;
          const gia = M.uocTinhBo ? M.uocTinhBo(ban_sao, self.cd, ten_he) : null;
          self.ds.push({ id: self._idMoi(), cau_hinh: ban_sao, trang_thai: 'cho', gia: gia });
        });
        if (!self.cd.bao_gia_cong_trinh) self.cd.bao_gia_cong_trinh = cb.ten.replace(/^[^\w\u00C0-\u1EF9]+/, '');
        ghi(KHO.cd, self.cd);
        self._mo_combo = false;
        self.kq_lo = { loai: 'tot', html: 'Đã nạp <b>' + esc(cb.ten) + '</b> (' + ds_moi.length + ' hạng mục · ' + tong_bo + ' bộ cửa · ' + String(Math.round(tong_m2 * 100) / 100).replace('.', ',') + ' m²) chuẩn số Đỏ Lỗ Ban và tự tính giá nhanh!' };
        self.luuDs(); self.demDs(); self.veNut(); self.veDs();
      };

      nut_tao.addEventListener('click', () => napCombo(false));
      veLuoiCuaCb();
      capNhatTongCb();

      return h('div', { style: 'border:1px solid #86efac;border-radius:7px;padding:8px 10px;background:#fff;display:flex;flex-direction:column;gap:5px' }, [
        h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap' }, [
          h('div', { style: 'font-weight:800;font-size:13px;color:#0a2540', text: cb.ten }),
          h('button', { type: 'button', class: 'nut nho', title: 'Thêm 1 hạng mục cửa nữa vào gói Combo này trước khi tạo đơn', text: '➕ Thêm 1 cửa vào gói này', onclick: () => {
            const m_them = M.timMau('S2Q', self.cd.mau_rieng) || ds_mau_all[0];
            const c_them = M.apMau({ ky_hieu: 'S' + (ds_cfg.length + 1), rong: 1460, cao: 1460, so_luong: 1, vi_tri: 'Cửa bổ sung', mau_nhom: (self.f && self.f.mau_nhom) || 'xam_da' }, m_them, self.cd, true);
            c_them._chon = true;
            ds_cfg.push(c_them);
            veLuoiCuaCb();
            capNhatTongCb();
          } }),
        ]),
        tom_tat_cb,
        luoi_cua,
        h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:2px' }, [
          nut_tao,
          self.ds.length ? h('button', { type: 'button', class: 'nut nho', disabled: ban, text: '+ Gộp thêm vào đơn đang mở', onclick: () => napCombo(true) }) : null,
        ]),
      ]);
    });
    return h('div', { class: 'hop-tudon', style: 'border-color:#86efac;background:#f0fdf4' }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin-bottom:6px' }, [
        h('b', { style: 'color:#166534;font-size:12.5px', text: '🏠 Thư viện Combo Cửa Mẫu Theo Công Trình (Có Hình Vẽ CAD · Sửa Nhanh Rộng×Cao×SL Tại Chỗ)' }),
        h('button', { type: 'button', class: 'nut nho', text: 'Đóng', onclick: () => { self._mo_combo = false; self.veDs(); } }),
      ]),
      h('div', { style: 'display:grid;grid-template-columns:1fr;gap:8px' }, the),
    ]);
  };
  /** Gửi đơn cắt lên máy chủ xưởng (sxnhom…). Ảnh không gửi; máy chủ tự tạo file Excel từ số bóc tách. */
  U.guiMayCat = async function (bo, tt) {
    const sx = this.cd.san_xuat || {};
    const url = String(sx.may_chu || '').replace(/\/+$/, '') + '/api/don';
    this.kq_lo = { loai: 'hoi', html: 'Đang gửi lên ' + esc(sx.may_chu) + '…' }; this.veDs();
    try {
      const an = this.anVon();
      let ma_hd = Array.from(new Set(bo.map((b) => b.ma_don).filter(Boolean)));
      if (ma_hd.length !== 1) { let t = null; try { t = this.dr.trangThai(); } catch (e) { t = null; } ma_hd = t && t.ma_don ? [t.ma_don] : []; }
      const than = { nguon: 'mn-windoor ' + M.PHIEN_BAN, ma_hd: ma_hd.length === 1 ? ma_hd[0] : '', don: tt.don, cong_trinh: tt.cong_trinh, khach: this.cd.bao_gia_khach || '', may: { cay: tt.cay, hao_dau: tt.hao_dau, mach: tt.mach }, bo: bo.map((b) => ({ ky_hieu: b.ky_hieu, so_luong: b.so_luong, vi_tri: b.vi_tri, ghi_chu: b.ghi_chu, mo_ta: b.mo_ta, he_nhom: b.he_nhom, kinh: b.kinh, rong: b.rong, cao: b.cao, ma_don: b.ma_don, svg: b.svg, boc_tach: b.boc_tach, gia: an ? null : b.gia })) };
      const r = await G.fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Khoa': sx.khoa_may || '' }, body: JSON.stringify(than) });
      let j = null; try { j = await r.json(); } catch (e) { j = null; }
      if (!r.ok || !j || !j.ok) throw new Error((j && j.loi) || ('máy chủ trả mã ' + r.status));
      const cb = (j.canh_bao || []).map((c) => '<br>⚠ ' + esc(c)).join('');
      this.kq_lo = { loai: cb ? 'cb' : 'tot', html: (j.moi === false ? 'Đã cập nhật đơn xưởng <b>' + esc(j.ma) + '</b> — phiên bản ' + j.phien_ban : 'Đã gửi <b>' + esc(tt.don) + '</b> lên xưởng (mã <b>' + esc(j.ma) + '</b>') + ', ' + j.so_dong + ' dòng cắt). ' + (j.trang_thai === 'cho_duyet' ? 'Đơn đang <b>chờ Chủ duyệt</b> trên ' + esc(sx.may_chu) + ' rồi máy cắt mới nhận.' : 'Máy cắt nhận được ngay.') + cb };
    } catch (e) {
      this.kq_lo = { loai: 'loi', html: 'Chưa gửi được: ' + esc(e && e.message ? e.message : e) + '. Kiểm tra mạng, địa chỉ máy chủ và khoá ở Cài đặt → Sản xuất; vẫn tải được File cắt Excel để chép USB.' };
    }
    this.veDs();
  };
  U.moTrang = function (html, ten) {
    let w = null;
    try { w = G.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank'); } catch (e) { w = null; }
    if (w) return true;
    this.taiVe(ten, html, 'text/html;charset=utf-8');
    return false;
  };

  U.moDan = function () {
    const self = this;
    this._them_lo = null;
    const ta = h('textarea', { rows: '7', placeholder: 'Cách 1 — Dán thẳng tin nhắn Zalo / ghi chú khảo sát của khách:\nCửa chính 4 cánh 2m8 x 2m7, 3 cửa phòng ngủ 930x2200, 2 cửa vệ sinh 810x2150, 4 cửa sổ lùa 2 cánh 1400x1500\n\nCách 2 — Dán bảng Excel (Ký hiệu · Mẫu · Rộng · Cao · SL · Ô thoáng · Vị trí):\nD1\tD2QT\t1600\t2700\t1\t500\tPhòng khách' });
    const kq = h('div', { class: 'nho2', style: 'margin:4px 0' });
    let doc_ = null;
    const soat = () => {
      doc_ = M.docBang(ta.value, self.cd.mau_rieng);
      if (!ta.value.trim()) { kq.textContent = ''; return; }
      const thieu = doc_.dong.filter((d) => d.can_chon_mau).length;
      const t_bo = doc_.dong.reduce((a, d) => a + (Number(d.so_luong) || 1), 0);
      kq.innerHTML = 'Nhận <b>' + doc_.dong.length + '</b> dòng (<b>' + t_bo + ' bộ cửa</b>)' + (thieu ? ', <b>' + thieu + '</b> dòng chưa rõ mẫu (chọn sau trong bảng)' : '') + (doc_.bo_qua.length ? '. Bỏ qua ' + doc_.bo_qua.length + ' dòng: ' + doc_.bo_qua.map((b) => 'dòng ' + b.so_dong + ' (' + esc(b.ly_do) + ')').join(', ') : '') + '.';
    };
    ta.addEventListener('input', soat);
    this._dan = h('div', { class: 'tb hoi' }, [
      h('div', { html: '📋 <b>Dán từ Tin nhắn Zalo của khách hoặc Bảng Excel:</b><br>• <b>Dán tin nhắn Zalo tự nhiên:</b> Gõ/dán nguyên câu khách nhắn (VD: <i>"Cửa chính 4 cánh 2m8x2m7, 3 cửa phòng ngủ 930x2200, 2 cửa WC 810x2150"</i>) — tự đổi <code>2m8 → 2800</code>, tự đoán mẫu & tách vị trí.<br>• <b>Dán bảng Excel:</b> Cột theo thứ tự <b>Ký hiệu · Mẫu · Rộng · Cao · SL · Ô thoáng · Vị trí · Ghi chú · Kính</b>.' }),
      h('div', { style: 'margin-top:6px' }, [ta]), kq,
      h('div', { class: 'nuts' }, [
        h('button', { class: 'nut nho chinh', text: 'Thêm vào danh sách', onclick: () => {
          soat();
          if (!doc_ || !doc_.dong.length) { kq.textContent = 'Chưa có dòng nào hợp lệ.'; return; }
          self.ghiLichSuDs('Dán ' + doc_.dong.length + ' dòng cửa từ Zalo/Excel');
          doc_.dong.forEach((r) => {
            const goc = { ky_hieu: r.ky_hieu, so_luong: r.so_luong, vi_tri: r.vi_tri, ghi_chu: r.ghi_chu, kinh: r.kinh, rong: r.rong, cao: r.cao, kieu_so: self.cd.kieu_so };
            const c = r.mau ? M.apMau(goc, r.mau, self.cd, true) : M.chuanHoa(Object.assign({ ma_mau: '', ten: r.mau_goc || '' }, goc), self.cd);
            if (!c.ky_hieu) c.ky_hieu = self.kyHieuTuDong(c.loai);
            if (r.tren_cao) c.tren.cao = r.tren_cao;
            const d = { id: self._idMoi(), cau_hinh: c, trang_thai: 'cho' };
            if (r.can_chon_mau) { d.can_chon_mau = true; d.mau_goc = r.mau_goc; if (r.tren_cao) d.tren_cao = r.tren_cao; }
            else if (M.uocTinhBo) {
              const f = self.cauHinhDong(d);
              const ten_he = self.tenHe(f.he_nhom) || (self.tt && self.tt.he_nhom && self.tt.he_nhom.ten) || '';
              d.gia = M.uocTinhBo(f, self.cd, ten_he);
            }
            self.ds.push(d);
          });
          self._dan = null; self.luuDs(); self.demDs(); self.veNut(); self.veDs();
        } }),
        h('button', { class: 'nut nho', text: 'Đóng', onclick: () => { self._dan = null; self.veDs(); } }),
      ]),
    ]);
    this.veDs();
    ta.focus();
  };
  U.taiVe = function (ten, noi_dung, kieu) {
    const a = h('a', { href: URL.createObjectURL(new Blob([noi_dung], { type: kieu })), download: ten });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  U.xuatCsv = function () { this.taiVe('danh-sach-cua-' + new Date().toISOString().slice(0, 10) + '.csv', M.xuatCsv(this.ds, this.cd.gia_von, this.anVon(), this.cd), 'text/csv;charset=utf-8'); };

  // ------------------------------------------------------------------ THẺ CÀI ĐẶT
  U.dungCd = function () {
    const self = this, s = this.e.s.cd, cd = this.cd;
    try { this.he = this.dr.dsHeNhom(); } catch (e) { this.he = this.he || []; }
    s.textContent = '';
    const luu = () => { ghi(KHO.cd, cd); if (self._da_gan_in) self.vietHoaTatCaTrangIn(true); };
    const oSo = (lay, dat, tt) => { const i = h('input', Object.assign({ type: 'text', class: 'so', inputmode: 'decimal', value: String(lay()).replace('.', ',') }, tt || {})); i._lay = lay; i.addEventListener('change', () => { const n = M.so(i.value); let da = false; if (isFinite(n) && n >= 0) { dat(n); luu(); da = true; } i.value = String(lay()).replace('.', ','); i.classList.remove('sai'); if (da) { i.classList.add('da-luu'); G.setTimeout(() => i.classList.remove('da-luu'), 1500); } }); return i; };

    // 0. chế độ nhân viên
    const nv = cd.nhan_vien = Object.assign({ khoa: false, ma: '' }, cd.nhan_vien || {});
    const an_von = this.anVon();
    {
      const pin = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', 'data-pin': '1', placeholder: 'mã PIN 4–8 số', style: 'width:130px' });
      const bao = h('span', { class: 'nho2', style: 'color:#8a2219' });
      const lam = (fn) => () => { const l = fn(pin.value); pin.value = ''; if (l) bao.textContent = l; };
      pin.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') (an_von ? lam((v) => self.moKhoaNv(v)) : lam((v) => self.khoaNv(v)))(); });
      s.appendChild(h('h4', { text: an_von ? '🔒 Chế độ nhân viên báo giá' : 'Chế độ nhân viên báo giá' }));
      if (an_von) {
        s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Đang ẩn giá vốn, lãi và bảng giá vốn. Báo giá, bản vẽ, file cắt vẫn dùng bình thường.' }));
        s.appendChild(h('div', { class: 'hang' }, [pin, h('button', { class: 'nut nho chinh', text: 'Mở khoá', onclick: lam((v) => self.moKhoaNv(v)) }), bao]));
      } else {
        s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Máy của nhân viên báo giá: đặt mã PIN rồi khoá — giá vốn, lãi, bảng giá vốn bị ẩn; muốn xem lại phải nhập PIN. Nút 🔓/🔒 trên đầu bảng khoá nhanh.' }));
        s.appendChild(h('div', { class: 'hang' }, [pin, h('button', { class: 'nut nho chinh', text: nv.ma ? 'Đổi mã và khoá' : 'Đặt mã và khoá', onclick: lam((v) => self.khoaNv(v)) }), nv.ma ? h('button', { class: 'nut nho', text: 'Khoá ngay (mã cũ)', onclick: () => self.bamKhoa() }) : null, bao]));
      }
    }

    // 1. hệ nhôm theo mẫu
    s.appendChild(h('h4', { text: 'Hệ nhôm theo mẫu' }));
    s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Gán một lần: mẫu nào vẽ bằng hệ nhôm nào. Dòng trong danh sách không ghi hệ riêng sẽ theo bảng này. Để trống = dùng hệ đang chọn lúc vẽ.' }));
    if (!this.he.length) s.appendChild(h('div', { class: 'tb cb', text: 'Chưa đọc được danh mục hệ nhôm — mở trang Thiết kế của WindoorCraft rồi quay lại thẻ này.' }));
    else {
      const bang = h('div', { style: 'max-height:210px;overflow:auto;border:1px solid #dde3ec;border-radius:6px;padding:4px 6px' });
      this.dsMau().forEach((x) => {
        const c = h('select', { style: 'height:24px;font-size:12px' }, [h('option', { value: '', text: '— hệ đang chọn —' })].concat(self.he.map((p) => h('option', { value: String(p.id), text: p.ten }))));
        c.value = cd.he_nhom_theo_mau[x.ma] ? String(cd.he_nhom_theo_mau[x.ma]) : '';
        if (c.selectedIndex < 0) c.value = '';
        c.addEventListener('change', () => { if (c.value) cd.he_nhom_theo_mau[x.ma] = Number(c.value); else delete cd.he_nhom_theo_mau[x.ma]; luu(); self.apHeTheoMau(x.ma, true); });
        bang.appendChild(h('div', { class: 'hang', style: 'margin-bottom:3px' }, [h('span', { style: 'flex:none;width:150px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: x.ten, html: '<b>' + esc(x.ma) + '</b> ' + esc(x.ten) }), h('span', { class: 'o' }, [c])]));
      });
      s.appendChild(bang);
      s.appendChild(h('div', { class: 'viec', style: 'margin-top:6px' }, [
        h('button', { class: 'nut nho', text: 'Điền gợi ý cho mẫu còn trống', title: 'Đoán theo tên hệ nhôm trong tài khoản — anh xem lại từng dòng', onclick: () => { let n = 0; self.dsMau().forEach((x) => { if (!cd.he_nhom_theo_mau[x.ma]) { const g = M.goiYHeNhom(x, self.he); if (g) { cd.he_nhom_theo_mau[x.ma] = g; n += 1; } } }); luu(); self.apHeTheoMau(null, false); self.dungCd(); self.e.s.cd.insertBefore(h('div', { class: 'tb cb', text: 'Đã điền gợi ý cho ' + n + ' mẫu theo tên hệ nhôm. Đây là phỏng đoán — anh soát lại từng dòng trước khi vẽ hàng loạt.' }), self.e.s.cd.children[2]); } }),
      ]));
    }

    // 2. ô chờ
    s.appendChild(h('h4', { text: 'Ô chờ → phủ bì khung' }));
    const lk = h('div', { class: 'cd-luoi' }, [h('span', { class: 'tieu', text: 'Trừ tổng khe hở (mm)' }), h('span', { class: 'tieu', text: 'Rộng' }), h('span', { class: 'tieu', text: 'Cao' })]);
    [['cua_di', 'Cửa đi'], ['cua_so', 'Cửa sổ'], ['vach', 'Vách kính']].forEach((l) => {
      lk.appendChild(h('span', { text: l[1] }));
      lk.appendChild(oSo(() => cd.khe[l[0]].rong, (n) => { cd.khe[l[0]].rong = n; }));
      lk.appendChild(oSo(() => cd.khe[l[0]].cao, (n) => { cd.khe[l[0]].cao = n; }));
    });
    s.appendChild(lk);

    // 3. chia đều
    s.appendChild(h('h4', { text: 'Chia ô đều' }));
    let pm = '';
    try { pm = this.dr.chiaDeuTheoPm() === 'lot_long' ? 'kính đều' : 'kích thước đều (tim đố)'; } catch (e) { pm = ''; }
    const c1 = h('select', null, [h('option', { value: 'theo_pm', text: 'Theo cài đặt của WindoorCraft' + (pm ? ' (đang: ' + pm + ')' : '') }), h('option', { value: 'tim', text: 'Tim đố cách đều' }), h('option', { value: 'lot_long', text: 'Lọt lòng ô bằng nhau (cánh bằng nhau)' })]);
    c1.value = cd.chia_deu; c1.addEventListener('change', () => { cd.chia_deu = c1.value; luu(); });
    const c2 = h('select', null, [h('option', { value: '1', text: 'Làm tròn tim đố tới 1 mm' }), h('option', { value: '0.5', text: 'Làm tròn tới 0,5 mm' }), h('option', { value: '0', text: 'Không làm tròn' })]);
    c2.value = String(cd.lam_tron); c2.addEventListener('change', () => { cd.lam_tron = Number(c2.value); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o' }, [c1])]));
    s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o' }, [c2])]));

    // 4. giới hạn cảnh báo
    s.appendChild(h('h4', { text: 'Giới hạn cảnh báo (mm)' }));
    s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Số ban đầu là số tham khảo chung của ngành — xưởng chỉnh theo hệ nhôm và phụ kiện đang dùng. Vượt giới hạn chỉ cảnh báo, vẫn vẽ được.' }));
    const gh = h('div', { class: 'cd-luoi b4' }, [h('span', { class: 'tieu', text: 'Một cánh' }), h('span', { class: 'tieu', text: 'Rộng ≥' }), h('span', { class: 'tieu', text: 'Rộng ≤' }), h('span', { class: 'tieu', text: 'Cao ≥' }), h('span', { class: 'tieu', text: 'Cao ≤' })]);
    ['quay_so', 'hat', 'quay_di', 'lua', 'xep'].forEach((k) => {
      gh.appendChild(h('span', { text: M.TEN_GIOI_HAN[k], style: 'font-size:12px' }));
      ['rong_min', 'rong_max', 'cao_min', 'cao_max'].forEach((t) => gh.appendChild(oSo(() => cd.gioi_han[k][t], (n) => { cd.gioi_han[k][t] = n; })));
    });
    s.appendChild(gh);
    s.appendChild(h('div', { class: 'hang', style: 'margin-top:6px' }, [h('span', { class: 'o', text: 'Một tấm kính cố định tối đa (m²)', style: 'font-size:12px' }), h('span', { class: 'hep' }, [oSo(() => cd.gioi_han.fix.dien_tich_max, (n) => { cd.gioi_han.fix.dien_tich_max = n; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o', text: 'Chiều dài cây nhôm (mm)', style: 'font-size:12px' }), h('span', { class: 'hep' }, [oSo(() => cd.gioi_han.khung.dai_max, (n) => { cd.gioi_han.khung.dai_max = n; })])]));

    // 5. mẫu riêng
    if ((cd.mau_rieng || []).length) {
      s.appendChild(h('h4', { text: 'Mẫu của xưởng' }));
      cd.mau_rieng.forEach((x) => s.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'o', html: '<b>' + esc(x.ma) + '</b> ' + esc(x.ten) + ' <span class="nho2">' + M.ghi(x.rong) + ' × ' + M.ghi(x.cao) + '</span>' }), h('button', { class: 'lien xoa', text: 'Xoá', onclick: () => { cd.mau_rieng = cd.mau_rieng.filter((y) => y.ma !== x.ma); delete cd.he_nhom_theo_mau[x.ma]; luu(); self.veNhomMau(); self.dungCd(); } })])));
    }

    // 5a. giá vốn của xưởng (ẩn ở chế độ nhân viên)
    if (!an_von) {
    s.appendChild(h('h4', { text: 'Giá vốn (tính lãi — không in lên báo giá)' }));
    const gv = cd.gia_von = Object.assign({ nhom_kg: 0, theo_ma: {}, da_gap: {}, theo_he: {}, phu_kien: {}, theo_kinh: {} }, cd.gia_von || {});
    gv.theo_he = gv.theo_he || {}; gv.phu_kien = gv.phu_kien || {}; gv.theo_kinh = gv.theo_kinh || {};
    s.appendChild(h('div', { class: 'nho2', style: 'margin-bottom:6px', text: 'Tiện ích lấy số bóc tách của WindoorCraft (kg nhôm từng mã thanh, m² kính, số phụ kiện) hoặc định mức chuẩn bên dưới để tính giá vốn, giá bán và lãi ròng.' }));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Nhôm chung' }), h('span', { class: 'vua' }, [oSo(() => gv.nhom_kg || '', (n) => { gv.nhom_kg = n; })]), h('span', { class: 'nho2 o', text: 'đ/kg, áp cho mọi thanh nhôm (0 = dùng giá riêng từng hệ nhôm ở bảng dưới).' })]));

    // Bảng 1: Giá vốn & Định mức Nhôm các hệ
    if (Array.isArray(M.HE_NHOM_CHUAN) && M.HE_NHOM_CHUAN.length) {
      const luoi_he = h('div', { class: 'cd-luoi-he' }, [
        h('span', { class: 'tieu', text: 'Hệ nhôm' }),
        h('span', { class: 'tieu', text: 'Vốn (đ/kg)' }),
        h('span', { class: 'tieu', text: 'Kg/m²' }),
        h('span', { class: 'tieu', text: 'Bán (đ/m²)' }),
      ]);
      M.HE_NHOM_CHUAN.forEach((hn) => {
        const rh = () => gv.theo_he[hn.ma] || {};
        luoi_he.appendChild(h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: hn.ten, text: hn.ten }));
        luoi_he.appendChild(oSo(() => rh().gia_von_kg || hn.gia_von_kg, (n) => { gv.theo_he[hn.ma] = Object.assign({}, gv.theo_he[hn.ma] || {}, { gia_von_kg: n }); }));
        luoi_he.appendChild(oSo(() => rh().kg_m2 || hn.kg_m2, (n) => { gv.theo_he[hn.ma] = Object.assign({}, gv.theo_he[hn.ma] || {}, { kg_m2: n }); }));
        luoi_he.appendChild(oSo(() => rh().gia_ban_m2 || hn.gia_ban_m2, (n) => { gv.theo_he[hn.ma] = Object.assign({}, gv.theo_he[hn.ma] || {}, { gia_ban_m2: n }); }));
      });
      s.appendChild(h('details', { open: true }, [
        h('summary', { text: '📐 Bảng Giá vốn & Định mức Nhôm các hệ (' + M.HE_NHOM_CHUAN.length + ' hệ nhôm)' }),
        h('div', { class: 'trong' }, [h('div', { class: 'cd-bang-gia' }, [luoi_he])]),
      ]));
    }

    // Bảng 2: Giá vốn & Giá bán Phụ kiện Khoá · Bản lề · Chốt · Bánh xe
    if (Array.isArray(M.DANH_MUC_PK) && M.DANH_MUC_PK.length) {
      const luoi_pk = h('div', { class: 'cd-luoi-pk' }, [
        h('span', { class: 'tieu', text: 'Phụ kiện · Khoá · Bản lề' }),
        h('span', { class: 'tieu', text: 'ĐVT' }),
        h('span', { class: 'tieu', text: 'Giá vốn (đ)' }),
        h('span', { class: 'tieu', text: 'Giá bán (đ)' }),
      ]);
      M.DANH_MUC_PK.forEach((pk) => {
        const dg = () => M.layDonGiaPk(pk.ma, cd);
        luoi_pk.appendChild(h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: pk.ma + ' — ' + pk.ten, text: pk.ten }));
        luoi_pk.appendChild(h('span', { class: 'nho2', style: 'text-align:right', text: pk.dvt }));
        luoi_pk.appendChild(oSo(() => dg().gia_von, (n) => { gv.phu_kien[pk.ma] = Object.assign({}, gv.phu_kien[pk.ma] || {}, { gia_von: n }); }));
        luoi_pk.appendChild(oSo(() => dg().gia_ban, (n) => { gv.phu_kien[pk.ma] = Object.assign({}, gv.phu_kien[pk.ma] || {}, { gia_ban: n }); }));
      });
      s.appendChild(h('details', { open: true }, [
        h('summary', { text: '🔑 Bảng Giá vốn & Giá bán Phụ kiện Khoá · Bản lề (' + M.DANH_MUC_PK.length + ' hạng mục)' }),
        h('div', { class: 'trong' }, [h('div', { class: 'cd-bang-gia' }, [luoi_pk])]),
      ]));
    }

    // Bảng 3: Giá vốn & Giá bán Kính các loại
    if (Array.isArray(M.KINH_CHUAN) && M.KINH_CHUAN.length) {
      const luoi_k = h('div', { class: 'cd-luoi-pk' }, [
        h('span', { class: 'tieu', text: 'Loại kính' }),
        h('span', { class: 'tieu', text: 'ĐVT' }),
        h('span', { class: 'tieu', text: 'Giá vốn (đ)' }),
        h('span', { class: 'tieu', text: 'Giá bán (đ)' }),
      ]);
      M.KINH_CHUAN.forEach((kc, i) => {
        const rk = () => gv.theo_kinh[kc.ma] || {};
        if (kc.nhom && (i === 0 || M.KINH_CHUAN[i - 1].nhom !== kc.nhom)) luoi_k.appendChild(h('span', { class: 'nhom-k', text: (M.TEN_NHOM_KINH || {})[kc.nhom] || kc.nhom }));
        luoi_k.appendChild(h('span', { text: kc.ten }));
        luoi_k.appendChild(h('span', { class: 'nho2', style: 'text-align:right', text: 'm²' }));
        luoi_k.appendChild(oSo(() => rk().gia_von_m2 || kc.gia_von_m2, (n) => { gv.theo_kinh[kc.ma] = Object.assign({}, gv.theo_kinh[kc.ma] || {}, { gia_von_m2: n }); }));
        luoi_k.appendChild(oSo(() => rk().gia_ban_m2 || kc.gia_ban_m2, (n) => { gv.theo_kinh[kc.ma] = Object.assign({}, gv.theo_kinh[kc.ma] || {}, { gia_ban_m2: n }); }));
      });
      s.appendChild(h('details', { class: 'cd-kinh' }, [
        h('summary', { text: '🪟 Bảng Giá vốn & Giá bán Kính các loại (' + M.KINH_CHUAN.length + ' loại)' }),
        h('div', { class: 'trong' }, [h('div', { class: 'cd-bang-gia' }, [luoi_k])]),
      ]));
    }

    const ma = Object.keys(gv.da_gap || {});
    if (!ma.length) s.appendChild(h('div', { class: 'tb cb', text: 'Mã vật tư chi tiết từ WindoorCraft sẽ hiện thêm ở đây sau khi vẽ một bộ (hoặc bấm Tính giá ở thẻ Danh sách).' }));
    else {
      const bang = h('div', { style: 'max-height:260px;overflow:auto;border:1px solid #dde3ec;border-radius:6px;padding:4px 6px' });
      ['profile', 'glass', 'hardware', 'addon', 'poly'].forEach((loai) => {
        const cua = ma.filter((m) => (gv.da_gap[m].loai || 'addon') === loai).sort();
        if (!cua.length) return;
        bang.appendChild(h('div', { class: 'nho2', style: 'margin:6px 0 2px;font-weight:600', text: (M.TEN_LOAI_VON[loai] || loai) + (M.DVT_LOAI_VON[loai] ? ' (' + M.DVT_LOAI_VON[loai] + ')' : '') }));
        cua.forEach((m) => {
          const x = gv.da_gap[m];
          const i = h('input', { type: 'text', class: 'so', inputmode: 'decimal', placeholder: M.tien(x.gia_wc), value: gv.theo_ma[m] !== undefined ? M.tien(gv.theo_ma[m]) : '' });
          i.addEventListener('change', () => { const v = i.value.trim(); if (v === '') delete gv.theo_ma[m]; else { const n = M.so(v.replace(/\./g, '')); if (isFinite(n) && n >= 0) gv.theo_ma[m] = n; } i.value = gv.theo_ma[m] !== undefined ? M.tien(gv.theo_ma[m]) : ''; luu(); });
          bang.appendChild(h('div', { class: 'hang', style: 'margin-bottom:3px' }, [h('span', { class: 'o', style: 'font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: m + ' — ' + x.ten, html: '<b>' + esc(m) + '</b> ' + esc(x.ten) }), h('span', { class: 'vua' }, [i])]));
        });
      });
      s.appendChild(bang);
      s.appendChild(h('div', { class: 'nho2', style: 'margin-top:4px', text: 'Số mờ trong ô = giá vốn đang đặt trong WindoorCraft. Đổi giá xong, lãi trong Danh sách tự tính lại, không cần vẽ lại.' }));
    }
    }

    // 5c. sản xuất
    s.appendChild(h('h4', { text: 'Sản xuất · máy cắt' }));
    const sx = cd.san_xuat = Object.assign({}, M.CAI_DAT.san_xuat, cd.san_xuat || {});
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Cây nhôm' }), h('span', { class: 'vua' }, [oSo(() => sx.cay, (n) => { if (n >= 1000) sx.cay = n; })]), h('label', { style: 'width:auto', text: 'Hao đầu' }), h('span', { class: 'hep', style: 'width:52px' }, [oSo(() => sx.hao_dau, (n) => { sx.hao_dau = n; })]), h('label', { style: 'width:auto', text: 'Mạch cưa' }), h('span', { class: 'hep', style: 'width:52px' }, [oSo(() => sx.mach, (n) => { sx.mach = n; })])]));
    const oMc = h('input', { type: 'text', value: sx.may_chu || '', placeholder: 'https://sxnhom.motnha.vn' });
    oMc.addEventListener('change', () => { const v = oMc.value.trim().replace(/\/+$/, ''); if (!v || /^https?:\/\/[\w.-]+(:\d+)?(\/[\w./-]*)?$/.test(v)) { sx.may_chu = v; luu(); } oMc.value = sx.may_chu; });
    const oK = h('input', { type: 'password', autocomplete: 'off', value: sx.khoa_may || '', placeholder: 'khoá do máy chủ cấp' });
    oK.addEventListener('change', () => { sx.khoa_may = oK.value.trim(); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Máy chủ' }), h('span', { class: 'o' }, [oMc])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Khoá gửi' }), h('span', { class: 'o' }, [oK])]));
    s.appendChild(h('div', { class: 'nho2', text: 'Đơn vị mm. Cây, hao đầu, mạch cưa dùng cho bảng tối ưu cây trong file Excel. "Gửi xưởng" đẩy đơn lên phần mềm xưởng; máy cắt mở trang /may của máy chủ (hoặc chạy chương trình tự lấy) để nhận file.' }));
    // công thức cắt đã học
    const tv_ct = self.thuVienCt();
    const muc_ct = Object.keys(tv_ct.ds).map((k) => tv_ct.ds[k]).sort((a, b) => String(a.he_ten + a.mau).localeCompare(String(b.he_ten + b.mau)));
    s.appendChild(h('div', { class: 'hang' }, [
      h('label', { text: 'Công thức cắt' }),
      h('span', { class: 'o', html: muc_ct.length ? 'Đã học <b>' + muc_ct.length + '</b> kiểu cửa' : 'Chưa học kiểu nào' }),
      h('button', { class: 'nut nho chinh can-wc', disabled: !!self.lo, title: 'Vẽ thử trên WindoorCraft (không lưu) mọi mẫu đã gán hệ nhôm và mọi dòng trong Danh sách; kiểu đã học thì bỏ qua', text: 'Học hết', onclick: () => self.hocHet() }),
      h('button', { class: 'nut nho can-wc', disabled: !!self.lo, title: 'Vẽ thử các kiểu cửa trong Danh sách trên WindoorCraft (không lưu) để học công thức cắt', text: 'Học từ danh sách', onclick: () => { self.doiThe('ds'); self.hocCongThuc(self.ds); } }),
      muc_ct.length ? h('button', { class: 'nut nho', text: 'In bảng', title: 'Bảng công thức cắt để kỹ thuật duyệt', onclick: () => self.moCongThuc(muc_ct) }) : null,
    ]));
    if (muc_ct.length) {
      const ds_ct = h('div', { style: 'max-height:220px;overflow:auto' });
      const MO = { ngoai: ' · mở ngoài', trong: ' · mở trong' };
      muc_ct.forEach((x) => ds_ct.appendChild(h('div', { class: 'hang', style: 'margin-bottom:2px' }, [
        h('span', { class: 'o', style: 'font-size:12px', html: '<b>' + esc(x.mau || x.mo_ta) + '</b> · ' + esc(x.he_ten || ('hệ ' + x.he_nhom)) + (x.kinh ? ' · ' + esc(x.kinh) : '') + (MO[x.mo] || '') }),
        h('button', { class: 'nut nho', text: 'Xem', onclick: () => self.moCongThuc([x]) }),
        h('button', { class: 'nut nho nguy', title: 'Xoá công thức này (lần sau học lại)', text: '✕', onclick: () => { const t = self.thuVienCt(); delete t.ds[x.chu_ky]; self.luuThuVienCt(t); self.dungCd(); } }),
      ])));
      s.appendChild(h('details', {}, [h('summary', { text: 'Các kiểu cửa đã học' }), ds_ct]));
    }
    const chua_gan = self.mauChuaGanHe().length;
    s.appendChild(h('div', { class: 'nho2', text: 'Kiểu cửa đã học thì bản vẽ SX, file cắt, đặt kính lấy số ngay, không cần vẽ — cả ở Trang vẽ riêng. Học hết: học mọi mẫu đã gán hệ nhôm' + (chua_gan ? ' (còn ' + chua_gan + ' mẫu chưa gán hệ)' : '') + ', mỗi kiểu chừng 6 giây. Chép sang máy khác: Xuất cài đặt ở dưới (đã kèm công thức).' }));
    if (self.coTrangRieng()) s.appendChild(h('div', { class: 'viec' }, [h('button', { class: 'nut nho', text: '🖥 Mở Trang vẽ riêng (không cần WindoorCraft)', onclick: () => self.moTrangRieng() })]));

    // 5b. thông tin trên báo giá & khung tên bản vẽ
    s.appendChild(h('h4', { text: 'Báo giá & Khung tên bản vẽ' }));
    const bg = cd.bao_gia = Object.assign({}, M.CAI_DAT.bao_gia, cd.bao_gia || {});
    const kt = cd.khung_ten = Object.assign({}, M.CAI_DAT.khung_ten, cd.khung_ten || {});
    const oChu = (lay, dat, tt) => { const i = h('input', Object.assign({ type: 'text', value: lay() }, tt || {})); i.addEventListener('change', () => { dat(i.value.trim()); luu(); }); return i; };
    [['cong_ty', 'Công ty'], ['dia_chi', 'Địa chỉ'], ['dien_thoai', 'Điện thoại']].forEach((x) => s.appendChild(h('div', { class: 'hang' }, [h('label', { text: x[1] }), h('span', { class: 'o' }, [oChu(() => bg[x[0]], (v) => { bg[x[0]] = v; })])])));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Phụ đề cty' }), h('span', { class: 'o' }, [oChu(() => kt.phu_de || '', (v) => { kt.phu_de = v; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Website' }), h('span', { class: 'o' }, [oChu(() => kt.website || '', (v) => { kt.website = v; })]), h('label', { text: 'Màu nhôm' }), h('span', { class: 'o' }, [oChu(() => kt.mau_nhom || '', (v) => { kt.mau_nhom = v; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Người vẽ' }), h('span', { class: 'o' }, [oChu(() => kt.nguoi_ve || '', (v) => { kt.nguoi_ve = v; })]), h('label', { text: 'Kiểm duyệt' }), h('span', { class: 'o' }, [oChu(() => kt.nguoi_kiem || '', (v) => { kt.nguoi_kiem = v; })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Khách hàng' }), h('span', { class: 'o' }, [oChu(() => cd.bao_gia_khach || '', (v) => { cd.bao_gia_khach = v; }, { placeholder: 'tên khách / chủ đầu tư' })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Công trình' }), h('span', { class: 'o' }, [oChu(() => cd.bao_gia_cong_trinh || '', (v) => { cd.bao_gia_cong_trinh = v; }, { placeholder: 'địa chỉ / tên công trình' })])]));
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'VAT (%)' }), h('span', { class: 'hep' }, [oSo(() => bg.vat, (n) => { bg.vat = n; })]), h('span', { class: 'nho2 o', text: '0 = ghi "chưa gồm VAT"' })]));
    const gc = h('textarea', { rows: '2', style: 'font-family:inherit;font-size:12px' }); gc.value = bg.ghi_chu || '';
    gc.addEventListener('change', () => { bg.ghi_chu = gc.value.trim(); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Ghi chú cuối' }), h('span', { class: 'o' }, [gc])]));
    const ly = h('textarea', { rows: '2', style: 'font-family:inherit;font-size:12px' }); ly.value = kt.luu_y || '';
    ly.addEventListener('change', () => { kt.luu_y = ly.value.trim(); luu(); });
    s.appendChild(h('div', { class: 'hang' }, [h('label', { text: 'Lưu ý bản vẽ' }), h('span', { class: 'o' }, [ly])]));

    // 6. sao lưu
    s.appendChild(h('h4', { text: 'Sao lưu / chuyển sang máy khác' }));
    const tep = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
    tep.addEventListener('change', () => {
      const f = tep.files && tep.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const j = JSON.parse(String(r.result));
          if (!j || j.loai !== 'mn-windoor') throw new Error('Không phải file sao lưu của tiện ích này.');
          const giu_nv = self.anVon() ? { nhan_vien: self.cd.nhan_vien, gia_von: self.cd.gia_von } : null; // máy nhân viên: nạp file không mở được khoá, không đổi giá vốn
          self.cd = M.gopCaiDat(j.cai_dat); if (giu_nv) Object.assign(self.cd, giu_nv); ghi(KHO.cd, self.cd);
          if (Array.isArray(j.danh_sach)) { self.ds = j.danh_sach; self.luuDs(); }
          let n_ct = 0;
          const ct_moi = j.cong_thuc ? M.docThuVien(j.cong_thuc) : null;
          if (ct_moi) { const tv = self.thuVienCt(); n_ct = M.gopThuVien(tv, ct_moi); self.luuThuVienCt(tv); }
          self.veNhomMau(); self.dienForm(); self.demDs(); self.dungCd(); self.veKhoa();
          self.e.s.cd.insertBefore(h('div', { class: 'tb tot', text: 'Đã nạp cài đặt' + (Array.isArray(j.danh_sach) ? ', danh sách ' + j.danh_sach.length + ' dòng' : '') + (n_ct ? ', ' + n_ct + ' công thức cắt' : '') + '.' }), self.e.s.cd.firstChild);
        } catch (e) { self.e.s.cd.insertBefore(h('div', { class: 'tb loi', text: 'Không nạp được: ' + (e.message || e) }), self.e.s.cd.firstChild); }
        tep.value = '';
      };
      r.readAsText(f);
    });
    s.appendChild(h('div', { class: 'viec', style: 'margin-top:0' }, [
      h('button', { class: 'nut nho', text: 'Xuất cài đặt + danh sách', onclick: () => self.taiVe('mn-windoor-sao-luu-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ loai: 'mn-windoor', phien_ban: M.PHIEN_BAN, luc: new Date().toISOString(), cai_dat: an_von ? M.boGiaVon(cd, self.ds).cai_dat : cd, danh_sach: an_von ? M.boGiaVon(cd, self.ds).danh_sach : self.ds, cong_thuc: self.thuVienCt() }, null, 1), 'application/json') }),
      h('button', { class: 'nut nho', text: 'Nạp từ file…', onclick: () => tep.click() }), tep,
      h('span', { style: 'flex:1' }),
      h('button', { class: 'nut nho nguy', text: 'Đặt lại mặc định', onclick: () => { const giu = { he_nhom_theo_mau: cd.he_nhom_theo_mau, dong_he: cd.dong_he, he_theo_dong: cd.he_theo_dong, mau_rieng: cd.mau_rieng, nhan_vien: cd.nhan_vien, gia_von: cd.gia_von, san_xuat: cd.san_xuat }; self.cd = M.gopCaiDat(giu); ghi(KHO.cd, self.cd); self.dungCd(); self.capNhatXem(); } }),
    ]));
    s.appendChild(h('div', { class: 'nho2', style: 'margin-top:10px', html: 'Một Nhà · Vẽ cửa v' + M.PHIEN_BAN + (G.__mnwd_nguon && G.__mnwd_nguon.nguon !== 'goc' ? ' (tự cập nhật)' : '') + (G.__mnwd_ban_moi ? ' · <b>đã tải bản ' + esc(G.__mnwd_ban_moi) + ', F5 để dùng</b>' : '') + '. Cài đặt và danh sách lưu trong trình duyệt của máy này. Tiện ích chỉ vẽ và bấm <b>Lưu lại</b> giúp; không xoá, không sửa đơn hàng cũ.' }));
  };

  M.UI = UI;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);
