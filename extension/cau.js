/* Cầu nối nhận lệnh từ biểu tượng tiện ích trên thanh Chrome sang trang chính */
chrome.runtime.onMessage.addListener((msg, _s, gui) => {
  if (msg && msg.mnwd === 'bat_tat') {
    window.dispatchEvent(new CustomEvent('mnwd-bat-tat'));
    gui({ ok: true });
  }
});
