/* Nhờ AI vẽ: máy chủ gọi Claude qua thư viện chính thức tới một "Claude giả" chạy tại máy (không tốn tiền, không cần khoá thật). Hệ nhôm THỬ. */
const path = require('path'), fs = require('fs'), os = require('os'), http = require('http');
const tm = fs.mkdtempSync(path.join(os.tmpdir(), 'mnai-'));
process.env.DU_LIEU = tm; process.env.KHOA = 'khoa-thu-123'; delete process.env.ANTHROPIC_API_KEY; delete process.env.ANTHROPIC_AUTH_TOKEN;
const { T, eq, ok, chay } = require('./khung-thu.js');

// ---- Claude giả: trả lời theo chữ trong yêu cầu
const KHOA_THU = 'sk-ant-api-thu-0123456789abcdef', nhan = [];
let tra_loi = null, dong_lau = null;
const bo = (o) => Object.assign({ ma_mau: 'D2Q', rong: 0, cao: 0, cao_tren: 0, so_tren: 0, so_o: 0, b1: 0, cao_do: 0, dai: 0, chenh: 0, so_tam: 0, he: 'tu_chon', mo: 'tu_chon', mau_nhom: 'tu_chon', so_luong: 1, ky_hieu: '', vi_tri: '', kinh: '', can_xem: [] }, o);
const KQ = (ds, them) => Object.assign({ bo: ds, khach: '', cong_trinh: '', chua_ve_duoc: [], tra_loi: 'Xong.' }, them);
const gia = http.createServer((q, s) => {
  let t = ''; q.on('data', (c) => { t += c; }); q.on('end', () => {
    const json = (ma, o) => { s.writeHead(ma, { 'content-type': 'application/json' }); s.end(JSON.stringify(o)); };
    const loi = (ma, type, message) => json(ma, { type: 'error', error: { type: type, message: message } });
    if (q.headers.authorization !== 'Bearer ' + KHOA_THU && q.headers['x-api-key'] !== KHOA_THU) return loi(401, 'authentication_error', 'invalid x-api-key');
    if (q.method === 'GET') return json(200, { type: 'model', id: 'claude-opus-5-5', display_name: 'Claude Opus 5.5', created_at: '2026-01-01T00:00:00Z' });
    const b = JSON.parse(t); nhan.push({ body: b, beta: q.headers['anthropic-beta'], url: q.url });
    const chu = b.messages[0].content.map((x) => x.text || '').join('\n');
    if (/HET TIEN/.test(chu)) return loi(400, 'invalid_request_error', 'Your credit balance is too low to access the Anthropic API.');
    const gui = (j, dung) => {
      s.writeHead(200, { 'content-type': 'text/event-stream' });
      const ev = (type, o) => s.write('event: ' + type + '\ndata: ' + JSON.stringify(Object.assign({ type: type }, o)) + '\n\n');
      ev('message_start', { message: { id: 'msg_1', type: 'message', role: 'assistant', model: b.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 5000, output_tokens: 1 } } });
      ev('content_block_start', { index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } }); ev('content_block_stop', { index: 0 });
      ev('content_block_start', { index: 1, content_block: { type: 'text', text: '' } });
      const c = typeof j === 'string' ? j : JSON.stringify(j); for (let i = 0; i < c.length; i += 200) ev('content_block_delta', { index: 1, delta: { type: 'text_delta', text: c.slice(i, i + 200) } });
      ev('content_block_stop', { index: 1 }); ev('message_delta', { delta: { stop_reason: dung || 'end_turn', stop_sequence: null }, usage: { output_tokens: 1000 } }); ev('message_stop', {}); s.end();
    };
    if (/CHAM/.test(chu)) { dong_lau = s; s.writeHead(200, { 'content-type': 'text/event-stream' }); s.write(': cho\n\n'); return undefined; }
    if (/TU CHOI/.test(chu)) return gui('', 'refusal');
    if (/QUA DAI/.test(chu)) return gui('{"bo":[', 'max_tokens');
    return gui(tra_loi);
  });
});

const g = (ma, ten, goc) => ({ ma: ma, ten: ten, goc: goc || '90-90' });
const HE = { id: 'thu-di', ten: 'Hệ thử cửa đi', kieu: 'cua_di_quay', mau: ['D1Q', 'D2Q', 'D2QT'],
  ma: { khung: g('TK-1', 'Khung', '45-45'), canh_ngoai: g('TC-1', 'Cánh ngoài', '45-45'), canh_trong: g('TC-2', 'Cánh trong', '45-45'), nep: g('TN-1', 'Nẹp'), op_chan: g('TO-1', 'Ốp chân'), do_dong: g('TD-1', 'Đố động'), do_khung: g('TD-2', 'Đố khung'), nep_vach: g('TN-2', 'Nẹp vách') },
  so: { s_khung: 40, nua_do: 12, khe: 4, nep_ngang: 130, nep_dung: 170, op_chan: 60, do_dong: 30, do_khung: 70, nep_vach_ngang: 90, nep_vach_dung: 100, kinh_canh: 140, kinh_vach_rong: 100, kinh_vach_cao: 70, k: 6 } };
const HE_B = { id: 'thu-hoc', ten: 'Hệ thử đã học', kieu: 'cong_thuc', thu_tu: 60, mau: ['D2Q', 'DX6'], ma: { 'A-1': { ten: 'Ray thử', kg_m: 3 } },
  ct: { D2Q: { so_tren: 0, nhom: [['A-1', 'frame', '45/45', 1, [1, 0, 0, 0]]], kinh: [], pk: [] }, D2QT: { so_tren: 2, nhom: [['A-1', 'frame', '45/45', 1, [1, 0, 0, 0]]], kinh: [], pk: [] }, DX6: { so_tren: 0, nhom: [['A-1', 'upTrack', '90/90', 1, [1, 0, 0, 0]]], kinh: [], pk: [] } } };

let goc = '', may_chu = null;
function Ai() { this.ck = ''; }
Ai.prototype.goi = async function (p, than) {
  const o = { headers: { cookie: this.ck }, redirect: 'manual' };
  if (than !== undefined) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.headers['X-MN'] = '1'; o.body = JSON.stringify(than); }
  const r = await fetch(goc + p, o), sc = r.headers.get('set-cookie'); if (sc) this.ck = sc.split(';')[0];
  return { st: r.status, j: await r.json().catch(() => null) };
};
const chu = new Ai(), kd = new Ai(), cat = new Ai(), cho = (ms) => new Promise((x) => setTimeout(x, ms));
const nho = async (ai, than) => { const r = await ai.goi('/api/w/ve/ai', than); if (r.st !== 200) return { st: r.st, loi: r.j.loi }; for (let i = 0; i < 100; i++) { const k = await ai.goi('/api/w/ve/ai/' + r.j.viec); if (k.j.xong) return k.j; await cho(40); } throw new Error('quá lâu'); };

T('Khởi động; chưa có khoá thì AI tắt', async () => {
  await new Promise((r) => gia.listen(0, '127.0.0.1', r)); process.env.ANTHROPIC_BASE_URL = 'http://127.0.0.1:' + gia.address().port;
  may_chu = require('../server/may-chu.js').may_chu; await new Promise((r) => may_chu.listen(0, '127.0.0.1', r)); goc = 'http://127.0.0.1:' + may_chu.address().port;
  eq((await chu.goi('/api/cai-dat-dau', { khoa: 'khoa-thu-123', ten: 'Chủ', sdt: '0912345678', pin: '246810' })).st, 200);
  await chu.goi('/api/w/nguoi', { ten: 'Kinh doanh', sdt: '0900000004', vai: ['kinh_doanh'], pin: '1357' });
  await chu.goi('/api/w/nguoi', { ten: 'Tổ cắt', sdt: '0900000001', vai: ['to_cat'], pin: '1357' });
  await kd.goi('/api/dang-nhap', { sdt: '0900000004', pin: '1357' }); await cat.goi('/api/dang-nhap', { sdt: '0900000001', pin: '1357' });
  eq((await chu.goi('/api/w/ve/he', { he: HE })).st, 200); eq((await chu.goi('/api/w/ve/he', { he: HE_B })).st, 200);
  eq((await kd.goi('/api/w/ve')).j.ai, false);
  const r = await kd.goi('/api/w/ve/ai', { loi_ta: 'một cửa' }); eq(r.st, 400); ok(/Chưa bật AI/.test(r.j.loi));
});

T('Khoá AI: chỉ Chủ nhập, thử trước khi lưu, không bao giờ trả lại khoá', async () => {
  eq([(await kd.goi('/api/w/ai')).st, (await kd.goi('/api/w/ai', { khoa: KHOA_THU })).st], [403, 403]);
  ok(/sk-ant-api/.test((await chu.goi('/api/w/ai', { khoa: 'linh tinh' })).j.loi), 'sai dạng');
  ok(/sk-ant-api/.test((await chu.goi('/api/w/ai', { khoa: 'sk-ant-admin01-0123456789abcdef' })).j.loi), 'khoá quản trị không nhận');
  let r = await chu.goi('/api/w/ai', { khoa: 'sk-ant-api-sai-0123456789abcdef' }); ok(/không đúng/.test(r.j.loi), r.j.loi);
  eq((await chu.goi('/api/w/ai')).j.co_khoa, false, 'khoá sai không được lưu');
  eq((await chu.goi('/api/w/ai', { khoa: KHOA_THU })).st, 200);
  r = await chu.goi('/api/w/ai'); eq([r.j.co_khoa, r.j.duoi], [true, 'cdef']); ok(JSON.stringify(r.j).indexOf(KHOA_THU) < 0);
  if (process.platform !== 'win32') eq(fs.statSync(path.join(tm, '.khoa-ai')).mode & 0o777, 0o600);
  const sl = await fetch(goc + '/tai/sao-luu.json', { headers: { cookie: chu.ck } }); ok((await sl.text()).indexOf(KHOA_THU) < 0, 'bản sao lưu không chứa khoá');
  ok(JSON.stringify((await chu.goi('/api/w/toi')).j).indexOf(KHOA_THU) < 0);
  eq((await kd.goi('/api/w/ve')).j.ai, true);
});

const ANH = '/9j/4AAQSkZJRgABAQ==';
T('Yêu cầu gửi đi: đúng mô hình, khuôn trả lời, không kèm mã thanh hay số trừ', async () => {
  tra_loi = KQ([bo({ rong: 1400, cao: 2200, ky_hieu: 'D1', so_luong: 2, vi_tri: 'Phòng khách', kinh: 'CL 8mm' })], { khach: 'Anh Tùng' });
  const k = await nho(kd, { loi_ta: '2 cửa đi 2 cánh 1400x2200', anh: ['data:image/jpeg;base64,' + ANH] });
  eq([k.hong, k.khach, k.bo.length], ['', 'Anh Tùng', 1]);
  const x = k.bo[0]; eq([x.bo.ma_mau, x.bo.he, x.bo.rong, x.bo.so_luong, x.bo.vi_tri, x.loi, x.xem], ['D2Q', 'thu-di', 1400, 2, 'Phòng khách', [], []]); ok(/^<svg/.test(x.svg)); eq(x.ten_he, 'Hệ thử cửa đi');
  const { body: b, beta } = nhan[nhan.length - 1];
  eq([b.model, b.stream, b.fallbacks, b.output_config.effort, b.output_config.format.type], ['claude-opus-5-5', true, 'default', 'medium', 'json_schema']); ok(/server-side-fallback-2026-07-01/.test(beta));
  eq([b.temperature, b.thinking, b.tool_choice], [undefined, undefined, undefined], 'không gửi tham số mô hình không nhận');
  const pt = b.output_config.format.schema.properties.bo.items;
  eq(pt.properties.ma_mau.enum.slice(0, 3), ['D1Q', 'D2Q', 'D2QT']); ok(pt.properties.ma_mau.enum.some((s) => /^lc:/.test(s)), 'có lan can');
  eq(pt.required.slice().sort(), Object.keys(pt.properties).sort()); eq(pt.additionalProperties, false);
  eq(b.messages[0].content.map((c) => c.type), ['image', 'text']); eq(b.messages[0].content[0].source.media_type, 'image/jpeg');
  ok(!/TK-1|TC-1|s_khung|130|A-1/.test(JSON.stringify(b.system)), 'không lộ công thức'); ok(/D2QT: /.test(b.system));
  ok(JSON.stringify(nhan).indexOf(KHOA_THU) < 0);
});

T('Thiếu số, sai hệ, ô trên lệch: báo từng bộ, không tự điền', async () => {
  tra_loi = KQ([
    bo({ ma_mau: 'D1Q', rong: 900, can_xem: ['Thiếu chiều cao'] }), // thiếu cao
    bo({ ma_mau: 'D2Q', rong: 1400, cao: 2700, cao_tren: 500, so_tren: 2, he: 'Hệ thử đã học' }), bo({ ma_mau: 'D2Q', rong: 1400, cao: 2700, cao_tren: 500, so_tren: 1, he: 'Hệ thử đã học' }),
    bo({ ma_mau: 'D1Q', rong: 900, cao: 2200, he: 'Hệ thử đã học' }), bo({ ma_mau: 'DX6', rong: 4800, cao: 2400, mo: 'trong' }),
    bo({ ma_mau: 'lc:lan-can-kep-ong', dai: 3200 }), bo({ ma_mau: 'khong-co', rong: 1, cao: 1 }), bo({ rong: -5, cao: 99999 }),
  ], { chua_ve_duoc: ['Cửa vòm 1200x2400'] });
  const k = await nho(kd, { loi_ta: 'nhiều bộ', nho: { he: { D2Q: 'thu-hoc' }, lan_can: { 'lan-can-kep-ong': { lo_canh: 80 } } } });
  eq(k.bo.length, 7, 'mẫu lạ bị bỏ'); eq(k.chua_ve_duoc, ['Cửa vòm 1200x2400']);
  ok(k.bo[0].loi.length && k.bo[0].bo.cao === undefined); eq(k.bo[0].xem, ['Thiếu chiều cao']);
  eq([k.bo[1].bo.he, k.bo[1].loi, k.bo[1].xem], ['thu-hoc', [], []]); ok(/chia 2 ô/.test(k.bo[2].xem.join()), 'ô trên lệch với hệ');
  ok(/Hệ thử đã học không có mẫu này, đang tính bằng Hệ thử cửa đi/.test(k.bo[3].xem.join()), k.bo[3].xem); eq(k.bo[3].bo.he, 'thu-di');
  ok(/mở ra ngoài/.test(k.bo[4].xem.join())); eq(k.bo[4].bo.mo, undefined);
  eq([k.bo[5].bo.loai, k.bo[5].bo.cao, k.bo[5].bo.chinh, k.bo[5].loi], ['lan_can', 900, { lo_canh: 80 }, []]);
  ok(k.bo[6].loi.length, 'số vô lý không lọt');
  tra_loi = KQ([bo({ rong: 1400, cao: 2200 })]); eq((await nho(kd, { loi_ta: 'x', nho: { he: { D2Q: 'thu-hoc' } } })).bo[0].bo.he, 'thu-hoc', 'theo hệ máy này hay dùng');
  eq((await nho(kd, { loi_ta: 'x', nho: { dong: 'Hệ thử đã học' } })).bo[0].bo.he, 'thu-hoc', 'theo dòng nhôm chọn gần nhất');
  ok(nhan[nhan.length - 1].body.output_config.format.schema.properties.bo.items.properties.he.enum.join() === 'tu_chon,Hệ thử cửa đi,Hệ thử đã học', 'AI chỉ chọn dòng nhôm');
});

T('Sửa tiếp: gửi kèm danh sách đang có', async () => {
  tra_loi = KQ([bo({ rong: 1500, cao: 2200, ky_hieu: 'D1' })]);
  await nho(kd, { loi_ta: 'D1 rộng 1500', truoc: [{ ma_mau: 'D2Q', he: 'thu-di', rong: 1400, cao: 2200, ky_hieu: 'D1', so_luong: 1 }, { loai: 'lan_can', he: 'lan-can-kep-ong', dai: 3000, cao: 900 }] });
  const t = nhan[nhan.length - 1].body.messages[0].content.map((c) => c.text).join('\n');
  ok(/Danh sách đang có/.test(t) && /"rong":1400/.test(t) && /"he":"Hệ thử cửa đi"/.test(t) && /"lc:lan-can-kep-ong"/.test(t) && /D1 rộng 1500/.test(t), t);
});

T('Lỗi của AI thành câu dễ hiểu; chặn người lạ, ảnh sai, gửi trùng; dừng được', async () => {
  ok(/hết tiền/.test((await nho(kd, { loi_ta: 'HET TIEN' })).hong)); ok(/không nhận đọc/.test((await nho(kd, { loi_ta: 'TU CHOI' })).hong)); ok(/Chia làm 2/.test((await nho(kd, { loi_ta: 'QUA DAI' })).hong));
  eq((await cat.goi('/api/w/ve/ai', { loi_ta: 'x' })).st, 403);
  ok(/Gõ yêu cầu/.test((await nho(kd, { loi_ta: '  ' })).loi)); ok(/không đúng dạng/.test((await nho(kd, { anh: ['PHN2Zz48L3N2Zz4='] })).loi)); ok(/tối đa 4/.test((await nho(kd, { anh: [ANH, ANH, ANH, ANH, ANH] })).loi));
  const r = await kd.goi('/api/w/ve/ai', { loi_ta: 'CHAM' }); eq(r.st, 200);
  eq((await kd.goi('/api/w/ve/ai', { loi_ta: 'nữa' })).st, 429, 'mỗi người một yêu cầu');
  eq((await chu.goi('/api/w/ve/ai/' + r.j.viec)).st, 404, 'không xem việc của người khác');
  eq((await kd.goi('/api/w/ve/ai/' + r.j.viec)).j.xong, false);
  await kd.goi('/api/w/ve/ai/' + r.j.viec + '/dung', {}); await cho(150);
  eq((await kd.goi('/api/w/ve/ai/' + r.j.viec)).j.hong, 'Đã dừng.'); if (dong_lau) dong_lau.destroy();
  const d = (await chu.goi('/api/w/ai')).j.dung; ok(d.lan >= 8 && d.usd > 0.1, 'đếm lần + tiền', d);
  const nay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  fs.writeFileSync(path.join(tm, 'ai-dung.json'), JSON.stringify({ thang: nay.slice(0, 7), lan: 100, usd: 1, ngay: nay, lan_ngay: 100 }));
  ok(/mai dùng tiếp/.test((await nho(kd, { loi_ta: 'x' })).loi), 'chặn theo ngày'); fs.unlinkSync(path.join(tm, 'ai-dung.json'));
});

// ---- bấm thử giao diện thật (cần Playwright)
let pw = null; try { pw = require('playwright'); } catch (x) { /* máy không có trình duyệt thử */ }
if (pw) T('Giao diện: nhập khoá, gõ + ảnh, xem kết quả, sửa bộ thiếu, thêm vào đơn, gửi xưởng', async () => {
  await chu.goi('/api/w/ai', { khoa: '' });
  const td = await pw.chromium.launch();
  try {
    const c = await td.newContext({ viewport: { width: 390, height: 900 } }), t = await c.newPage(), loi = []; t.setDefaultTimeout(8000); t.on('pageerror', (e) => loi.push(String(e)));
    await c.addCookies([{ name: chu.ck.split('=')[0], value: chu.ck.split('=').slice(1).join('='), url: goc }]);
    await t.goto(goc + '/ve'); await t.click('text=nhập khoá AI trong Cài đặt');
    await t.fill('input[name=khoa_ai]', 'sk-ant-api-sai-0123456789abcdef'); await t.click('text=Lưu khoá'); await t.waitForSelector('text=Khoá AI không đúng');
    await t.fill('input[name=khoa_ai]', KHOA_THU); await t.click('text=Lưu khoá'); await t.waitForSelector('text=Đang bật, khoá …cdef');
    await t.goto(goc + '/ve'); await t.waitForSelector('textarea[name=ai_loi]');
    const png = path.join(tm, 'phac.png'); await t.screenshot({ path: png });
    await t.setInputFiles('input[name=ai_anh]', png); await t.waitForSelector('.ve-ai-a img');
    await t.fill('textarea[name=ai_loi]', 'tin nhắn khách');
    tra_loi = KQ([bo({ rong: 1400, cao: 2200, ky_hieu: 'D1', can_xem: ['Chưa rõ hướng mở'] }), bo({ ma_mau: 'D1Q', rong: 900, can_xem: ['Thiếu chiều cao'] })], { khach: 'Chị Lan', tra_loi: 'Đã lập 2 bộ.', chua_ve_duoc: ['Cửa vòm'] });
    await t.click('button[name=ai_gui]'); await t.waitForSelector('.ve-ai-bo');
    const gui = nhan[nhan.length - 1].body.messages[0].content; eq([gui[0].type, gui[0].source.media_type], ['image', 'image/jpeg'], 'ảnh PNG được thu nhỏ thành JPG');
    const chu_kq = await t.textContent('.ve-ai-kq'); ok(/Đã lập 2 bộ/.test(chu_kq) && /Chưa vẽ được: Cửa vòm/.test(chu_kq) && /Thiếu chiều cao/.test(chu_kq) && /1 bộ thiếu số/.test(chu_kq), chu_kq);
    eq([await t.locator('.ve-ai-h svg').count() >= 1, await t.inputValue('input[name=khach]'), await t.textContent('button[name=ai_gui]'), await t.textContent('button[name=ai_them]')], [true, 'Chị Lan', 'Nhờ AI sửa', 'Thêm 1 bộ vào đơn']);
    if (process.env.CHUP) await t.screenshot({ path: process.env.CHUP, fullPage: true });
    await t.click('button[name=ai_them]'); await t.waitForFunction(() => document.querySelectorAll('.ve-ai-bo').length === 1 && /Chưa rõ hướng mở/.test(document.querySelector('.ve-ds').textContent));
    await t.click('.ve-ai-bo >> text=Sửa'); eq([await t.inputValue('select[name=mau]'), await t.inputValue('input[name=rong]'), await t.inputValue('input[name=cao]'), await t.inputValue('input[name=ky_hieu]')], ['D1Q', '900', '', 'D2']);
    await t.fill('input[name=cao]', '2200'); await t.click('text=Thêm vào đơn'); await t.waitForFunction(() => !document.querySelector('.ve-ai-bo') && document.querySelectorAll('.ve-ds li').length === 2);
    await t.fill('input[name=don]', 'Nhà chị Lan'); await t.click('button:has-text("Gửi xưởng")'); await t.waitForSelector('text=Còn 1 bộ AI dặn xem lại'); await t.click('.hop >> text=Thôi');
    await t.click('.ve-ds li:has-text("D1") >> text=Sửa'); await t.click('text=Lưu bộ D1'); await t.waitForFunction(() => !/Chưa rõ/.test(document.querySelector('.ve-ds').textContent));
    await t.click('button:has-text("Gửi xưởng")'); await t.waitForURL(/\/don\/C/);
    eq(loi, [], 'không lỗi JS');
  } finally { await td.close(); }
});

T('Tắt', async () => { may_chu.close(); gia.close(); gia.closeAllConnections(); });
chay('nhờ AI vẽ').then(() => process.exit(process.exitCode));
