/* Trang vẽ riêng — khung chạy mã (trang cách ly của tiện ích, được phép chạy bản cập nhật có chữ ký như trên WindoorCraft).
 * Khung cách ly không có bộ nhớ trình duyệt riêng → dùng bộ nhớ tạm này, đầu vào/ra qua trang vỏ (ve.js) giữ trong chrome.storage. */
(function (G) {
  'use strict';
  G.__mnwd_rieng = true;
  const kho = new Map(), tam = new Map();
  const gui = (m) => { try { G.parent.postMessage(m, '*'); } catch (e) { /* bỏ qua */ } };
  const tao = (m, luu) => ({
    getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => { k = String(k); v = String(v); m.set(k, v); if (luu) gui({ mnwd: 'ghi', k: k, v: v }); },
    removeItem: (k) => { k = String(k); m.delete(k); if (luu) gui({ mnwd: 'ghi', k: k, v: null }); },
    key: (i) => { const a = Array.from(m.keys()); return i >= 0 && i < a.length ? a[i] : null; },
    clear: () => { Array.from(m.keys()).forEach((k) => { m.delete(k); if (luu) gui({ mnwd: 'ghi', k: k, v: null }); }); },
    get length() { return m.size; },
  });
  try { Object.defineProperty(G, 'localStorage', { value: tao(kho, true), configurable: true }); } catch (e) { /* bỏ qua */ }
  try { Object.defineProperty(G, 'sessionStorage', { value: tao(tam, false), configurable: true }); } catch (e) { /* bỏ qua */ }
  let da_nap = false;
  G.addEventListener('message', (ev) => {
    if (ev.source !== G.parent) return;
    const m = ev.data || {};
    if (m.mnwd === 'kho' && !da_nap) {
      da_nap = true;
      Object.keys(m.ds || {}).forEach((k) => { if (typeof m.ds[k] === 'string') kho.set(k, m.ds[k]); });
      const nap = () => { const s = G.document.createElement('script'); s.src = 'nap.js'; G.document.body.appendChild(s); };
      if (G.__mnwd_goc && G.document.readyState !== 'loading') nap(); else G.addEventListener('DOMContentLoaded', nap); // goc.js nạp xong trước bộ nạp
    } else if (m.mnwd === 'doi' && typeof m.k === 'string') {
      const cu = kho.has(m.k) ? kho.get(m.k) : null;
      if (cu === m.v) return;
      if (m.v === null) kho.delete(m.k); else kho.set(m.k, m.v);
      G.dispatchEvent(new CustomEvent('mnwd-kho-doi', { detail: [m.k] }));
    }
  });
  gui({ mnwd: 'xin_kho' });
})(window);
