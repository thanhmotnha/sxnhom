/* Trang vẽ riêng — phần vỏ: giữ dữ liệu trong chrome.storage của tiện ích, đưa vào khung chạy mã (khung.html, chạy cách ly)
 * và chép thay đổi qua lại với trang WindoorCraft (qua cầu nối cau.js). Dữ liệu chỉ nằm trong máy này. */
(() => {
  const DONG_BO = ["mnwd.caidat","mnwd.danhsach","mnwd.tudon","mnwd.congthuc","mnwd.he_luu","mnwd.he_chon"];
  const fr = document.getElementById('khung');
  const gui = (m) => { try { fr.contentWindow.postMessage(m, '*'); } catch (e) { /* khung đang tải lại */ } };
  const khoa = (k) => (DONG_BO.indexOf(k) >= 0 ? 'kho:' + k : 'rieng:' + k);
  window.addEventListener('message', (ev) => {
    if (ev.source !== fr.contentWindow) return;
    const m = ev.data || {};
    if (m.mnwd === 'xin_kho') {
      chrome.storage.local.get(null, (o) => {
        const ds = {};
        Object.keys(o || {}).forEach((key) => {
          if (key.indexOf('kho:') === 0) { const x = o[key]; if (x && x.v !== null && x.v !== undefined) ds[key.slice(4)] = x.v; }
          else if (key.indexOf('rieng:') === 0 && typeof o[key] === 'string') ds[key.slice(6)] = o[key];
        });
        gui({ mnwd: 'kho', ds: ds });
      });
    } else if (m.mnwd === 'ghi' && typeof m.k === 'string' && /^mnwd[._]/.test(m.k)) {
      const key = khoa(m.k);
      if (key.indexOf('kho:') === 0) chrome.storage.local.set({ [key]: { v: typeof m.v === 'string' ? m.v : null, luc: Date.now() } });
      else if (typeof m.v === 'string') chrome.storage.local.set({ [key]: m.v });
      else chrome.storage.local.remove(key);
    }
  });
  chrome.storage.onChanged.addListener((ch, vung) => {
    if (vung !== 'local') return;
    Object.keys(ch).forEach((key) => {
      if (key.indexOf('kho:') !== 0) return;
      const nv = ch[key].newValue;
      gui({ mnwd: 'doi', k: key.slice(4), v: nv && typeof nv.v === 'string' ? nv.v : null });
    });
  });
})();
