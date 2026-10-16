/* Bấm biểu tượng tiện ích trên thanh Chrome → bật/tắt bảng Một Nhà · Vẽ cửa ngay trong trang (hoặc tải lại rồi mở bảng nếu tab mở trước khi cài) */
const choMo = new Set();
chrome.action.onClicked.addListener((tab) => {
  if (!tab || !tab.id) return;
  chrome.tabs.sendMessage(tab.id, { mnwd: 'bat_tat' }, (res) => {
    if (chrome.runtime.lastError || !res || !res.ok) {
      choMo.add(tab.id);
      chrome.tabs.reload(tab.id);
    }
  });
});
chrome.tabs.onUpdated.addListener((id, info) => {
  if (info.status === 'complete' && choMo.has(id)) {
    choMo.delete(id);
    setTimeout(() => chrome.tabs.sendMessage(id, { mnwd: 'bat_tat' }, () => { void chrome.runtime.lastError; }), 600);
  }
});
