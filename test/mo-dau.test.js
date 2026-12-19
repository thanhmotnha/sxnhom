/* Link mở một lần: Chủ tự tạo tài khoản đầu tiên trên điện thoại mà không phải gõ KHOA. */
const path = require('path'), fs = require('fs'), os = require('os');
const tm = fs.mkdtempSync(path.join(os.tmpdir(), 'mnmo-'));
process.env.DU_LIEU = tm; process.env.KHOA = 'khoa-thu-123';
const { may_chu, taoMaMoDau } = require('../server/may-chu.js');
const { T, eq, ok, chay } = require('./khung-thu.js');
let goc = '';
const goi = async (p, than) => {
  const r = await fetch(goc + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(than) });
  return { st: r.status, j: await r.json().catch(() => null) };
};
const tep = path.join(tm, 'ma-mo-dau.json');

T('Mã mở một lần: sai / hết hạn bị chặn, đúng thì tạo Chủ rồi mã mất hiệu lực', async () => {
  await new Promise((r) => may_chu.listen(0, '127.0.0.1', r)); goc = 'http://127.0.0.1:' + may_chu.address().port;
  ok(typeof taoMaMoDau === 'function', 'có hàm tạo mã');
  const ma = taoMaMoDau();
  ok(/^[\w-]{20,}$/.test(ma), 'mã dài, không đoán được', ma);
  ok(fs.existsSync(tep), 'mã lưu trong thư mục dữ liệu');
  ok(!new RegExp(ma).test(JSON.stringify(process.env)), 'mã không phải KHOA');
  eq((await goi('/api/cai-dat-dau', { khoa: ma + 'x', ten: 'A', sdt: '0912345678', pin: '246810' })).st, 401, 'mã sai');
  // hết hạn
  const o = JSON.parse(fs.readFileSync(tep, 'utf8'));
  fs.writeFileSync(tep, JSON.stringify(Object.assign({}, o, { het: Date.now() - 1000 })));
  eq((await goi('/api/cai-dat-dau', { khoa: ma, ten: 'A', sdt: '0912345678', pin: '246810' })).st, 401, 'mã hết hạn');
  fs.writeFileSync(tep, JSON.stringify(o));
  const r = await goi('/api/cai-dat-dau', { khoa: ma, ten: 'Chủ xưởng', sdt: '0912345678', pin: '246810' });
  ok(r.j && r.j.ok, 'mã đúng → tạo được Chủ', r.j);
  ok(!fs.existsSync(tep), 'dùng xong thì xoá mã');
});

T('Mã mới không mở được khi đã có tài khoản', async () => {
  const ma = taoMaMoDau();
  eq((await goi('/api/cai-dat-dau', { khoa: ma, ten: 'B', sdt: '0900000009', pin: '135790' })).st, 409, 'đã có Chủ → không tạo thêm');
});

T('Giao diện: mở link #mo=… thì ẩn ô khoá, tạo Chủ xong xoá mã khỏi địa chỉ', async () => {
  let pw; try { pw = require('playwright'); } catch (e) { ok(true, 'không có Playwright — bỏ qua'); return; }
  // làm lại từ đầu: chưa có ai
  fs.rmSync(path.join(tm, 'nguoi-dung.json'), { force: true }); fs.rmSync(path.join(tm, 'phien.json'), { force: true });
  const ma = taoMaMoDau();
  const br = await pw.chromium.launch();
  try {
  const loi = [];
  const pg = await br.newPage({ viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true });
  pg.on('pageerror', (e) => loi.push(e.message));
  await pg.goto(goc + '/#mo=' + ma);
  await pg.waitForSelector('text=Tạo tài khoản Chủ');
  eq(await pg.locator('input[placeholder*="KHOA"]').isVisible(), false, 'không hỏi khoá');
  ok(!/KHOA/.test(await pg.innerText('form')), 'không nhắc tới KHOA');
  await pg.fill('input[placeholder="Họ tên"]', 'Chủ xưởng');
  await pg.fill('input[type=tel]', '0911111111');
  await pg.fill('input[type=password]', '135790');
  await pg.click('button[type=submit]');
  await pg.waitForSelector('text=Việc của tôi');
  eq(new URL(pg.url()).hash, '', 'mã không còn trên thanh địa chỉ');
  ok(!fs.existsSync(tep), 'mã đã dùng xong');
  eq(loi, [], 'không lỗi script');
  // trang đã mở sẵn (đang hỏi KHOA) rồi mới mở link: chỉ đổi phần #, trang phải tự ẩn ô khoá
  const lamLai = () => { fs.rmSync(path.join(tm, 'nguoi-dung.json'), { force: true }); fs.rmSync(path.join(tm, 'phien.json'), { force: true }); return taoMaMoDau(); };
  let ma2 = lamLai();
  await pg.goto(goc + '/');
  await pg.waitForSelector('input[placeholder*="KHOA"]');
  await pg.evaluate((m) => { location.hash = 'mo=' + m; }, ma2);
  await pg.waitForFunction(() => !document.querySelector('input[placeholder*="KHOA"]'));
  // hoặc dán nguyên link vào ô khoá
  ma2 = lamLai();
  await pg.goto('about:blank'); await pg.goto(goc + '/');
  await pg.fill('input[placeholder*="KHOA"]', ' https://sxnhom.motnha.vn/#mo=' + ma2 + ' ');
  await pg.fill('input[placeholder="Họ tên"]', 'Chủ xưởng');
  await pg.fill('input[type=tel]', '0911111111');
  await pg.fill('input[placeholder="6–8 số"]', '135790');
  await pg.click('button[type=submit]');
  await pg.waitForSelector('text=Việc của tôi');
  eq(loi, [], 'không lỗi script');
  } finally { await br.close(); }
});

T('Trang gắn số phiên bản vào app.js / app.css để Cloudflare không giữ bản cũ', async () => {
  const html = await (await fetch(goc + '/')).text();
  const ban = (await (await fetch(goc + '/suc-khoe')).json()).ban;
  ok(html.indexOf('/web/app.js?v=' + ban) > 0 && html.indexOf('/web/app.css?v=' + ban) > 0, 'có ?v=' + ban, html.slice(0, 600));
  eq((await fetch(goc + '/web/app.js?v=' + ban)).status, 200, 'tải được kèm ?v=');
});

T('Dọn', async () => { may_chu.close(); fs.rmSync(tm, { recursive: true, force: true }); });
chay('link mở một lần');
