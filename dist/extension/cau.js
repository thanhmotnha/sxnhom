/* Cầu nối của tiện ích (chạy riêng, không chung mã với trang WindoorCraft):
 *  - bấm biểu tượng tiện ích → bật/tắt bảng trong trang;
 *  - chép dữ liệu dùng chung (danh sách, cài đặt, công thức cắt, danh mục hệ nhôm) qua lại với Trang vẽ riêng.
 *    Bản ghi sau thắng. Dữ liệu chỉ nằm trong trình duyệt của máy này (chrome.storage của tiện ích), không gửi đi đâu.
 */
(() => {
  const DONG_BO = ["mnwd.caidat","mnwd.danhsach","mnwd.tudon","mnwd.congthuc","mnwd.he_luu","mnwd.he_chon"];
  const LUC = 'mnwd.luc';
  const de = document.documentElement;
  de.setAttribute('data-mnwd-cau', '2');
  chrome.runtime.onMessage.addListener((msg, _s, gui) => {
    if (msg && msg.mnwd === 'bat_tat') {
      window.dispatchEvent(new CustomEvent('mnwd-bat-tat'));
      gui({ ok: true });
    }
  });
  window.addEventListener('mnwd-mo-rieng', () => { try { chrome.runtime.sendMessage({ mnwd: 'mo_rieng' }); } catch (e) { /* tiện ích vừa cập nhật: tải lại trang */ } });

  const lay = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const docLuc = () => { try { return JSON.parse(lay(LUC) || '{}') || {}; } catch (e) { return {}; } };
  const ghiLuc = (k, t) => { const l = docLuc(); l[k] = t; try { localStorage.setItem(LUC, JSON.stringify(l)); } catch (e) { /* bỏ qua */ } };
  const bao = (ds) => { if (ds.length) window.dispatchEvent(new CustomEvent('mnwd-kho-doi', { detail: ds })); };
  const da = {}; // giá trị đã khớp với kho chung
  const day = (k, v, t) => { da[k] = v; try { chrome.storage.local.set({ ['kho:' + k]: { v: v, luc: t } }); } catch (e) { /* tiện ích vừa cập nhật */ } };
  const dat = (k, v, t) => {
    try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return false; }
    da[k] = v === undefined ? null : v; ghiLuc(k, t); return true;
  };
  /** Lần đầu gặp nhau (trang này chưa từng chép): gộp thay vì đè — danh sách thêm dòng chưa có, công thức lấy bản mới hơn từng kiểu */
  const gop = (k, a, b) => {
    try {
      const x = JSON.parse(a), y = JSON.parse(b);
      if (k === 'mnwd.danhsach' && Array.isArray(x) && Array.isArray(y)) {
        const co = new Set(x.map((d) => d && d.id));
        return JSON.stringify(x.concat(y.filter((d) => d && !co.has(d.id))));
      }
      if (k === 'mnwd.congthuc' && x && y && x.ds && y.ds) {
        const ds = Object.assign({}, y.ds);
        Object.keys(x.ds).forEach((c) => { if (!ds[c] || (x.ds[c].luc || 0) >= (ds[c].luc || 0)) ds[c] = x.ds[c]; });
        return JSON.stringify(Object.assign({}, x, { ds: ds }));
      }
    } catch (e) { /* không đọc được thì giữ bản trên trang */ }
    return a;
  };
  /** Trang này vừa đổi dữ liệu (bảng ghi, trang báo giá, tab khác…) → đẩy lên kho chung */
  const kiem = () => {
    DONG_BO.forEach((k) => {
      if (!(k in da)) return;
      const v = lay(k);
      if (v === da[k]) return;
      const l = docLuc()[k] || 0;
      const t = Date.now() - l < 5000 ? l : Date.now();
      if (t !== l) ghiLuc(k, t);
      day(k, v, t);
    });
  };
  chrome.storage.local.get(DONG_BO.map((k) => 'kho:' + k), (o) => {
    const l = docLuc(), doi = [];
    DONG_BO.forEach((k) => {
      const c = o && o['kho:' + k], lk = l[k] || 0, co = lay(k);
      if (c && lk === 0 && co !== null && c.v !== null && c.v !== co) { // lần đầu: gộp
        const v = gop(k, co, c.v), t = Date.now();
        if (v !== co && dat(k, v, t)) doi.push(k); else ghiLuc(k, t);
        day(k, v, t);
      } else if (c && c.luc > lk && !(lk === 0 && co !== null)) { // kho chung mới hơn
        if (c.v !== co) { if (dat(k, c.v, c.luc)) doi.push(k); } else { da[k] = co; ghiLuc(k, c.luc); }
      } else if (co !== null && (!c || lk > c.luc || c.v !== co)) { // trang này mới hơn
        const t = lk || Date.now();
        if (!lk) ghiLuc(k, t);
        day(k, co, t);
      } else da[k] = co;
    });
    de.setAttribute('data-mnwd-kho', '1');
    bao(doi);
    window.addEventListener('mnwd-ghi', kiem);
    window.addEventListener('storage', (ev) => { // tab WindoorCraft khác / trang báo giá vừa ghi
      if (!ev || DONG_BO.indexOf(ev.key) < 0) return;
      kiem();
      if (ev.key !== 'mnwd.caidat') bao([ev.key]); // cài đặt: bảng tự nghe
    });
    setInterval(kiem, 2000);
    chrome.storage.onChanged.addListener((ch, vung) => {
      if (vung !== 'local') return;
      const doi2 = [];
      Object.keys(ch).forEach((key) => {
        if (key.indexOf('kho:') !== 0) return;
        const k = key.slice(4), nv = ch[key].newValue;
        if (DONG_BO.indexOf(k) < 0 || !nv) return;
        const co = lay(k);
        if (nv.v === co) { da[k] = co; return; }
        if (nv.luc > (docLuc()[k] || 0) && dat(k, nv.v, nv.luc)) doi2.push(k);
      });
      bao(doi2);
    });
  });
})();
