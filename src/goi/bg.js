/* Bấm biểu tượng tiện ích trên thanh Chrome:
 *  - ở trang WindoorCraft → bật/tắt bảng Một Nhà · Vẽ cửa (tab mở trước khi cài thì tải lại rồi mở bảng);
 *  - ở trang khác → mở Trang vẽ riêng (không cần WindoorCraft). */
const choMo = new Set();
const WC = /^https:\/\/ln\.windoorcraft\.com\//;
const moRieng = () => chrome.tabs.create({ url: chrome.runtime.getURL('ve.html') });
chrome.action.onClicked.addListener((tab) => {
  if (!tab || !tab.id) return moRieng();
  chrome.tabs.sendMessage(tab.id, { mnwd: 'bat_tat' }, (res) => {
    if (!chrome.runtime.lastError && res && res.ok) return;
    if (tab.url && WC.test(tab.url)) { choMo.add(tab.id); chrome.tabs.reload(tab.id); } else moRieng();
  });
  return undefined;
});
chrome.tabs.onUpdated.addListener((id, info) => {
  if (info.status === 'complete' && choMo.has(id)) {
    choMo.delete(id);
    setTimeout(() => chrome.tabs.sendMessage(id, { mnwd: 'bat_tat' }, () => { void chrome.runtime.lastError; }), 600);
  }
});
chrome.runtime.onMessage.addListener((msg) => { if (msg && msg.mnwd === 'mo_rieng') moRieng(); });
