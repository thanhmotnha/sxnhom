/* Một Nhà · Phần mềm xưởng nhôm (sxnhom.motnha.vn)
 * - Nhận đơn từ tiện ích "Một Nhà · Vẽ cửa" (WindoorCraft), có phiên bản khi gửi lại.
 * - Phần mềm web cho xưởng: đăng nhập SĐT + PIN theo vai trò, duyệt đơn, tiến độ từng bộ, cắt, kính, KCS, lắp đặt, báo cáo.
 * - Trang /may + chương trình tự lấy file cho máy cắt Haffner (Windows 7).
 * Node.js ≥ 18, dữ liệu là file JSON trong thư mục DU_LIEU. Thư viện duy nhất: @anthropic-ai/sdk (chỉ cho "Nhờ AI vẽ"; thiếu thì phần khác vẫn chạy).
 *
 * Biến môi trường:
 *   CONG=8080                  cổng
 *   DU_LIEU=./du-lieu          thư mục dữ liệu
 *   KHOA=…                     khoá cho tiện ích gửi đơn + chương trình lấy file máy cắt (bắt buộc; dùng cả để tạo tài khoản Chủ đầu tiên)
 *   KHOA_XEM=…                 (tuỳ chọn) khoá chỉ xem / tải cho trang /may
 *   NGUON=https://ln.windoorcraft.com   trang được gọi API từ trình duyệt
 *   BAO_MAT=1                  cookie chỉ gửi qua HTTPS (bật khi đã có HTTPS)
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const M = require('./lib/mnwd-sanxuat.js');
const Kho = require('./lib/kho.js');
const XacThuc = require('./lib/xac-thuc.js');
const D = require('./lib/don.js');
const V = require('./lib/ve-cat.js');
const LC = require('./lib/lan-can.js');
const PK = require('./lib/phu-kien.js');
const TN = require('./lib/tay-nam.js');
const HUB = require('./lib/hub.js');
const AI = require('./lib/ai-ve.js');
const TIEN = require('./lib/tien.js');
require('./lib/mnwd-core.js'); require('./lib/mnwd-preview.js'); // mẫu cửa + hình vẽ (cùng đối tượng M)

const PHIEN_BAN = '0.7.7';
const CONG = Number(process.env.CONG || 8080);
const KHOA = String(process.env.KHOA || '').split(',').map((x) => x.trim()).filter(Boolean);
const KHOA_XEM = String(process.env.KHOA_XEM || '').split(',').map((x) => x.trim()).filter(Boolean);
const KHOA_HUB = String(process.env.KHOA_HUB || '').trim(); // khoá riêng của hub công ty: chỉ mở được /api/hub/*, trống thì phần nối với hub tắt
const NGUON = String(process.env.NGUON || 'https://ln.windoorcraft.com').split(',').map((x) => x.trim());
const TOI_DA = 8 * 1024 * 1024;
const WEB = path.join(__dirname, 'web');
const kho = new Kho(process.env.DU_LIEU || path.join(__dirname, 'du-lieu'));
const xt = new XacThuc(kho);

const bang = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const dungKhoa = (k, ca_xem) => !!k && (KHOA.some((x) => bang(x, k)) || (!!ca_xem && KHOA_XEM.some((x) => bang(x, k))));
/* Link mở một lần cho tài khoản Chủ đầu tiên: Chủ mở https://…/#mo=<mã> trên điện thoại, tự đặt SĐT + PIN, không phải gõ KHOA.
 * Mã ngẫu nhiên, sống 24 giờ, chỉ dùng được khi chưa có ai; dùng xong thì xoá. Tạo bằng:  node may-chu.js --link-dau */
const TEP_MO = 'ma-mo-dau.json';
function taoMaMoDau() { const ma = crypto.randomBytes(18).toString('base64url'); kho.ghi(TEP_MO, { ma: ma, het: Date.now() + 24 * 3600e3 }); return ma; }
function dungMaMo(k) { let o = null; try { o = kho.doc(TEP_MO, null); } catch (x) { return false; } return !!(k && o && o.ma && Date.now() < Number(o.het) && bang(o.ma, k)); }
function xoaMaMo() { try { fs.unlinkSync(kho.tep(TEP_MO)); } catch (x) { /* chưa có */ } }
const e = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gioVN = (iso) => new Date(new Date(iso).getTime() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const tenTep = (d) => (d.ma + '-' + String(d.ten || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')).slice(0, 60);
const caiDat = () => Object.assign({ can_duyet: false, cong_ty: 'MỘT NHÀ DESIGN & BUILD' }, kho.doc('cai-dat.json', {}));
const docDon = (ma) => D.chuanDon(kho.docDon(ma));
const dsDon = () => kho.dsDon().map(D.chuanDon);
const ttCat = (d) => ({ ma: d.ma, don: d.ten + ' · ' + d.ma, cong_trinh: d.cong_trinh, khach: d.khach, ngay_hen: d.ngay_hen, cay: d.may.cay, hao_dau: d.may.hao_dau, mach: d.may.mach, de_xe: d.may.de_xe || [], cong_ty: caiDat().cong_ty });
/** CSV danh sách cắt (dấu ; , UTF-8 có BOM) — cho phần mềm máy cắt không đọc .xlsx */
function csvCat(d) {
  const t = M.trangCat(d.bo, ttCat(d))[0].dong;
  const q = (v) => { const s = String(v === undefined || v === null ? '' : v); return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '﻿' + t.map((r) => r.map(q).join(';')).join('\r\n') + '\r\n';
}
/** Phiếu đặt kính (.xlsx) gom theo loại kính */
function xlsxKinh(d) {
  const dong = [['Loại kính', 'Tên', 'Rộng (mm)', 'Cao (mm)', 'Số tấm', 'm²', 'Ký hiệu cửa', 'Vị trí', 'Trạng thái', 'Hình / lỗ khoan']];
  const ds = [];
  d.bo.forEach((b) => b.boc_tach.kinh.forEach((k, i) => ds.push([k.loai, k.ten, k.rong, k.cao, k.sl, Math.round((k.rong * k.cao * k.sl) / 1e4) / 100, b.ky_hieu, M.TEN_KINH[k.kieu] || (k.kieu === 'lanCan' ? 'Lan can' : k.kieu), D.TT_KINH[d.kinh_tt[b.id + ':' + i] || 'chua_dat'], k.hinh || ''])));
  ds.sort((a, b) => String(a[0]).localeCompare(String(b[0])) || b[2] - a[2]);
  return M.xlsx([{ ten: 'Dat kinh', dong: dong.concat(ds), rong: [18, 24, 11, 11, 8, 8, 12, 14, 12, 70] }]);
}
/** Phiếu xuất kho phụ kiện (.xlsx) gom theo mã phụ kiện */
function xlsxPk(d, nguoi) {
  const o = kemGia({ pk: D.gomPk(d) }, nguoi), g = o.gia_pk;
  const dong = [['Mã phụ kiện', 'Tên phụ kiện / vật tư', 'ĐVT', 'Tổng SL', 'Các bộ cửa', 'Trạng thái'].concat(g ? ['Đơn giá (đ)', 'Thành tiền (đ)'] : [])];
  const ds = o.pk.map((p) => [p.ma, p.ten, p.dvt, p.sl, p.bo.join(', '), D.TT_PK[p.tt] || p.tt].concat(g ? [p.gia || '', p.gia ? p.gia * p.sl : ''] : []));
  if (g) ds.push(['Cộng, chưa VAT', '', '', '', '', '', '', g.tong]);
  return M.xlsx([{ ten: 'Phu kien', dong: dong.concat(ds), rong: [16, 46, 8, 10, 26, 14].concat(g ? [14, 16] : []) }]);
}
/** Tiền cả công trình (.xlsx): tổng hợp + từng mã nhôm. Chỉ Chủ tải được. */
function xlsxTien(t) {
  const v = (x) => (x === null || x === undefined ? '' : x);
  const tong = [['Khoản', 'Khối lượng', 'ĐVT', 'Đơn giá (đ)', 'Thành tiền (đ)'], ['Nhôm, ' + t.nhom.cay + ' cây', t.nhom.kg_mua, 'kg', t.nhom.gia || '', v(t.nhom.tien)]]
    .concat(t.kinh.map((k) => [k.ten + ', ' + k.tam + ' tấm', k.m2, 'm²', k.gia || '', v(k.tien)]))
    .concat(t.pk ? [['Phụ kiện ' + t.pk.hang, t.pk.so_ma, 'mã', '', t.pk.tien]] : []).concat([[t.nhan_tong, '', '', '', t.tong]], t.thieu.length ? [[]] : [], t.thieu.map((x) => ['Chú ý: ' + x]));
  const nhom = [['Mã', 'Tên thanh', 'kg/m', 'Dài trên cửa (m)', 'Số cây mua', 'Kg mua', 'Thành tiền (đ)']].concat(t.nhom.ds.map((n) => [n.ma, n.ten, n.kg_m || '', n.m, n.cay, n.kg_m ? n.kg : '', v(n.tien)]));
  return M.xlsx([{ ten: 'Tong tien', dong: tong, rong: [44, 14, 8, 16, 18] }, { ten: 'Nhom', dong: nhom, rong: [14, 34, 10, 16, 12, 12, 18] }]);
}
/** Xuất báo cáo tháng (.xlsx) */
function xlsxBaoCao(bc) {
  const xg = bc.doanh_thu !== undefined;
  const dau = ['Mã đơn', 'Tên đơn', 'Trạng thái', 'Số bộ', 'Diện tích (m²)', 'Nhôm TP (kg)', 'Nhôm cây (kg)', 'Hao hụt (%)'].concat(xg ? ['Doanh thu (đ)', 'Giá vốn (đ)', 'Lãi (đ)'] : []);
  const dong = [dau].concat(bc.don.map((x) => [x.ma, x.ten, x.trang_thai + (x.tre ? ' (Trễ)' : ''), x.so_bo, x.m2, x.kg_tp, x.kg_cay, x.hao_hut === null ? '' : x.hao_hut].concat(xg ? [x.gia ? x.gia.tong : '', x.gia && x.gia.von !== null ? x.gia.von : '', x.gia && x.gia.lai !== null ? x.gia.lai : ''] : [])));
  dong.push(['TỔNG CỘNG (' + bc.thang + ')', bc.so_don + ' đơn', '', bc.so_bo, bc.m2, bc.kg_tp, bc.kg_cay, bc.hao_hut === null ? '' : bc.hao_hut].concat(xg ? [bc.doanh_thu, bc.von, bc.lai] : []));
  return M.xlsx([{ ten: 'Bao cao ' + bc.thang, dong: dong, rong: [14, 28, 16, 8, 12, 12, 12, 10].concat(xg ? [16, 16, 16] : []) }]);
}

// ------------------------------------------------------------------ trang máy cắt (không cần JavaScript, chạy trên trình duyệt cũ)
const KHUNG = (tieu_de, than, lam_moi) => '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta http-equiv="X-UA-Compatible" content="IE=edge">' + (lam_moi ? '<meta http-equiv="refresh" content="60">' : '') + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(tieu_de) + '</title><style>' +
  'body{font-family:"Segoe UI",Arial,sans-serif;margin:0;background:#f2f5f9;color:#1c2733;font-size:16px}.dau{background:#17365d;color:#fff;padding:12px 18px;font-size:20px}.dau small{opacity:.75;font-size:14px;margin-left:10px}.than{padding:14px 18px}' +
  'table{border-collapse:collapse;width:100%;background:#fff}th,td{padding:10px 8px;border-bottom:1px solid #dde3ec;text-align:left;vertical-align:middle}th{background:#dce6f1;font-size:14px}' +
  'a.nut,button.nut{display:inline-block;padding:12px 18px;margin:2px;border-radius:6px;background:#17365d;color:#fff;text-decoration:none;font-size:17px;border:0;cursor:pointer}a.nut.phu,button.nut.phu{background:#6b7c93}a.nut.xanh,button.nut.xanh{background:#1d6b3a}' +
  '.tt{padding:3px 8px;border-radius:10px;font-size:13px;background:#e3e8ef}.tt.cho{background:#fde9b7}.tt.da_lay{background:#d6e6fb}.tt.xong{background:#cfead8}form{display:inline}.nho{color:#5b6b80;font-size:13px}' +
  '</style></head><body><div class="dau">MỘT NHÀ · XƯỞNG NHÔM<small>' + e(tieu_de) + '</small></div><div class="than">' + than + '</div></body></html>';
function trangMay(k, loc) {
  const ds = dsDon().filter((d) => d.trang_thai === 'san_xuat' || (loc === 'het' && d.trang_thai === 'xong')).filter((d) => loc === 'het' || d.cat.tt !== 'xong');
  const kq = encodeURIComponent(k), sua = dungKhoa(k);
  const hang = ds.map((d) => '<tr><td><b>' + e(d.ma) + '</b><br><span class="nho">' + e(gioVN(d.luc)) + (d.phien_ban > 1 ? ' · bản ' + d.phien_ban : '') + '</span></td><td><b>' + e(d.ten) + '</b>' + (d.cong_trinh ? '<br><span class="nho">' + e(d.cong_trinh) + '</span>' : '') + '</td><td>' + d.bo.length + ' bộ · ' + d.so_dong + ' dòng cắt · ' + d.so_cay + ' cây</td><td><span class="tt ' + e(d.cat.tt) + '">' + e(D.TT_CAT[d.cat.tt]) + '</span></td><td>' +
    '<a class="nut" href="/tai/' + e(d.ma) + '.xlsx?k=' + kq + '">Excel</a><a class="nut phu" href="/tai/' + e(d.ma) + '.csv?k=' + kq + '">CSV</a><a class="nut phu" href="/ban-ve/' + e(d.ma) + '?k=' + kq + '" target="_blank">Bản vẽ</a>' +
    (sua && d.cat.tt !== 'xong' ? '<form method="post" action="/doi/' + e(d.ma) + '/xong?k=' + kq + '"><button class="nut xanh">Cắt xong</button></form>' : '') + '</td></tr>').join('');
  return KHUNG('Máy cắt — đơn chờ cắt', '<p><a class="nut phu" href="/may?k=' + kq + '">Làm mới</a> <a class="nut phu" href="/may?k=' + kq + (loc === 'het' ? '' : '&loc=het') + '">' + (loc === 'het' ? 'Chỉ đơn chưa cắt xong' : 'Xem cả đơn đã cắt') + '</a></p>' +
    (ds.length ? '<table><tr><th>Mã</th><th>Đơn</th><th>Khối lượng</th><th>Máy cắt</th><th></th></tr>' + hang + '</table>' : '<p>Chưa có đơn nào chờ cắt.</p>') +
    '<p class="nho">Bấm Excel/CSV để tải file rồi nhập vào phần mềm máy cắt (chế độ nhập dữ liệu). Trang tự làm mới mỗi 60 giây.' + (sua ? '' : ' Khoá chỉ xem: không bấm Cắt xong được.') + '</p>', true);
}
const trangVao = (sai) => KHUNG('Máy cắt', (sai ? '<p style="color:#b03a2e">Sai khoá.</p>' : '') + '<form method="get" action="/may"><p>Khoá xưởng:</p><input name="k" type="password" style="font-size:20px;padding:8px;width:260px"> <button class="nut">Vào</button></form>');

// ------------------------------------------------------------------ tiện ích HTTP
const BAO_MAT_WEB = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY' };
function guiJson(res, ma, o, them) { res.writeHead(ma, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, BAO_MAT_WEB, them || {})); res.end(JSON.stringify(o)); }
const CSP_TRANG = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";
function guiHtml(res, ma, html, them) { res.writeHead(ma, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': CSP_TRANG }, BAO_MAT_WEB, them || {})); res.end(html); }
function cors(req) {
  const o = req.headers.origin;
  // Link báo giá: ngoài WindoorCraft còn nhận "null" = trang báo giá của tiện ích mở từ file đã tải về
  const la_bg = String(req.url || '').split('?')[0] === '/api/bao-gia';
  if (!o || !(NGUON.indexOf(o) >= 0 || (la_bg && o === 'null'))) return {};
  return { 'Access-Control-Allow-Origin': o, 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Khoa', 'Access-Control-Max-Age': '600' };
}
function docThan(req, toi_da) {
  return new Promise((ok, loi) => {
    let n = 0; const p = [];
    req.on('data', (c) => { n += c.length; if (n > (toi_da || TOI_DA)) { loi(new Error('Dữ liệu quá lớn.')); req.destroy(); } else p.push(c); });
    req.on('end', () => ok(Buffer.concat(p).toString('utf8')));
    req.on('error', loi);
  });
}
const docJson = async (req, toi_da) => {
  if (!/^application\/json\b/i.test(String(req.headers['content-type'] || ''))) throw new Loi(415, 'Cần gửi dữ liệu dạng JSON.'); // chặn biểu mẫu giả mạo từ trang khác
  const s = await docThan(req, toi_da); if (!s) return {}; try { return JSON.parse(s); } catch (x) { throw new Error('Dữ liệu gửi lên không đúng dạng.'); } };
const cookie = (req, ten) => { const m = String(req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + ten + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : ''; };
// Sau nginx (SAU_PROXY=1): nginx NỐI IP thật vào CUỐI X-Forwarded-For; phần đầu do người gửi tự đặt được (giả IP để lách khoá dò PIN)
// → lấy phần cuối. Nếu đặt thêm một lớp proxy trước nginx (VD Cloudflare) thì phải xem lại chỗ này.
const ipCua = (req) => (process.env.SAU_PROXY === '1' ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : '') || req.socket.remoteAddress || '';
// Link báo giá (khách mở không cần đăng nhập): trang chạy trong HỘP CÁT — khác nguồn với phần mềm xưởng nên mã trong trang
// không đọc được phiên đăng nhập / đơn hàng; vẫn in, mở cửa sổ, tải file được. Ảnh ngoài chỉ từ dịch vụ mã QR.
const CSP_BAO_GIA = "sandbox allow-scripts allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads; default-src 'self'; img-src 'self' data: blob: https://img.vietqr.io; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";
// chống lạm dụng tạo link báo giá KHÔNG kèm khoá xưởng: mỗi máy 30 link / 10 phút, tất cả link không khoá 300 / giờ (giữ ổ đĩa).
// Gửi kèm khoá xưởng (X-Khoa, như Gửi xưởng) thì không bị giới hạn — kẻ lạ làm cạn giới hạn chung cũng không chặn được xưởng.
const GIOI_HAN_BG = { ip: { toi_da: 30, ms: 10 * 60e3 }, tong: { toi_da: 300, ms: 60 * 60e3 } };
const dem_bg = { ip: new Map(), tong: [], bao_luc: 0 };
function choTaoBaoGia(ip) {
  const bay = Date.now();
  dem_bg.tong = dem_bg.tong.filter((t) => bay - t < GIOI_HAN_BG.tong.ms);
  const ds = (dem_bg.ip.get(ip) || []).filter((t) => bay - t < GIOI_HAN_BG.ip.ms);
  if (dem_bg.tong.length >= GIOI_HAN_BG.tong.toi_da) {
    if (bay - dem_bg.bao_luc > GIOI_HAN_BG.tong.ms) { dem_bg.bao_luc = bay; console.warn('[sxnhom] ' + new Date(bay).toISOString() + ' cạn giới hạn ' + GIOI_HAN_BG.tong.toi_da + ' link báo giá không khoá / giờ — có thể đang bị lạm dụng. Link kèm khoá xưởng vẫn tạo được.'); }
    return false;
  }
  if (ds.length >= GIOI_HAN_BG.ip.toi_da) return false;
  ds.push(bay); dem_bg.ip.set(ip, ds); dem_bg.tong.push(bay);
  if (dem_bg.ip.size > 5000) dem_bg.ip.forEach((v, k) => { if (!v.length || bay - v[v.length - 1] > GIOI_HAN_BG.ip.ms) dem_bg.ip.delete(k); });
  return true;
}
const quaHttps = (req) => process.env.BAO_MAT === '1' || req.headers['x-forwarded-proto'] === 'https';
const datCookie = (req, gt, giay) => 'mn_phien=' + encodeURIComponent(gt) + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + giay + (quaHttps(req) ? '; Secure' : '');
const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
function guiTinh(res, ten) {
  const f = path.join(WEB, ten);
  if (f.indexOf(WEB + path.sep) !== 0 || !fs.existsSync(f) || !fs.statSync(f).isFile()) return false;
  res.writeHead(200, Object.assign({ 'Content-Type': LOAI[path.extname(f)] || 'application/octet-stream', 'Cache-Control': ten === 'index.html' ? 'no-store' : 'public, max-age=300', 'Content-Security-Policy': CSP }, BAO_MAT_WEB));
  // trang chính gắn số phiên bản vào /web/*.js|css → cập nhật máy chủ là trình duyệt / Cloudflare lấy file mới ngay
  res.end(ten === 'index.html' ? fs.readFileSync(f, 'utf8').replace(/(\/web\/[\w-]+\.(?:js|css))"/g, '$1?v=' + PHIEN_BAN + '"') : fs.readFileSync(f));
  return true;
}
// ------------------------------------------------------------------ vẽ riêng: hệ nhôm (mã + số trừ) chỉ nằm ở DU_LIEU/he/*.json, không lên GitHub
const VAI_VE = ['chu', 'kinh_doanh', 'dieu_phoi'];
function dsHe() {
  const dir = kho.tep('he'), he = [], loi = [];
  let ten = [];
  try { ten = fs.readdirSync(dir).filter((f) => /\.json$/.test(f)).sort(); } catch (x) { return { he: he, loi: loi }; }
  ten.forEach((f) => {
    let o = null;
    try { o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (x) { loi.push(f + ': không đọc được JSON.'); return; }
    const l = V.kiemHe(o);
    if (l.length) loi.push(f + ': ' + l[0]); else he.push(o);
  });
  he.sort((a, b) => (Number(a.thu_tu) || 50) - (Number(b.thu_tu) || 50));
  return { he: he, loi: loi };
}
// ------------------------------------------------------------------ phụ kiện theo hãng: bảng giá riêng chỉ nằm ở DU_LIEU/phu-kien.json, không lên GitHub
const TEP_PK = 'phu-kien.json';
let nho_pk = { luc: -1, bang: null, loi: [] };
/** Đọc bảng giá phụ kiện (nhớ lại tới khi file đổi); file hỏng → coi như chưa có bảng giá, Chủ thấy lỗi ở trang Vẽ */
function bangPk() {
  let luc = 0;
  try { luc = fs.statSync(kho.tep(TEP_PK)).mtimeMs; } catch (x) { /* chưa nạp bảng giá */ }
  if (luc !== nho_pk.luc) {
    nho_pk = { luc: luc, bang: null, loi: [] };
    if (luc) try { const b = JSON.parse(fs.readFileSync(kho.tep(TEP_PK), 'utf8')), l = PK.kiem(b); if (l.length) nho_pk.loi = [TEP_PK + ': ' + l[0]]; else nho_pk.bang = b; } catch (x) { nho_pk.loi = [TEP_PK + ': không đọc được JSON.']; }
  }
  return nho_pk;
}
/** Chi tiết đơn để xem: hình cửa kèm ảnh tay nắm; thêm đơn giá + tổng tiền phụ kiện nếu là Chủ */
function kemGia(o, nguoi) {
  const b = bangPk().bang;
  (o.bo || []).forEach((x) => { x.svg = TN.anh(b, x.svg); });
  if (!b || !o.pk || !nguoi || !D.co(nguoi, 'chu')) return o;
  let tong = 0, thieu = 0;
  o.pk.forEach((p) => { const g = b.gia[p.ma]; if (g) { p.gia = g[2]; tong += g[2] * p.sl; } else thieu += 1; });
  if (thieu < o.pk.length) o.gia_pk = { hang: b.hang, ngay: b.ngay, tong: tong, thieu: thieu };
  return o;
}
/** Giá nhôm, kính: file riêng, không nằm trong cài đặt vì cài đặt ai đăng nhập cũng đọc được */
const TEP_GIA = 'gia.json', MAY_CHUNG = { cay: 5800, hao_dau: 10, mach: 12 };
/** Tiền của một đơn (hoặc danh sách bộ đang vẽ). Chỉ gọi khi người xem là Chủ. */
function tinhTien(d, nguoi, gia) {
  const o = kemGia({ pk: D.gomPk(d) }, nguoi), n = o.pk.length, g = o.gia_pk;
  return TIEN.tinh(M, d.bo, { gia: gia || kho.doc(TEP_GIA, {}), may: d.may || MAY_CHUNG, pk: n ? { hang: g ? g.hang : '', tong: g ? g.tong : 0, thieu: g ? g.thieu : n, so_ma: n } : null });
}
/** Tính một dòng vẽ: cửa hoặc lan can → kết quả + tên hệ */
function tinhVe(ds, o) {
  if (o.loai !== 'lan_can') {
    const he = ds.filter((h) => h.id === o.he)[0], r = Object.assign(V.tinhBo(M, ds, o), { ten_he: he ? he.ten : '' }), b = bangPk().bang;
    if (!b || !he || r.loi.length || ['cua_di', 'cua_so'].indexOf(r.nhom) < 0) return r;
    const x = PK.tinh(b, { dong: dongHe(ds.filter((h) => h.kieu !== 'lan_can'))[he.id], nhom: r.nhom, o: PK.doCanh(r.o_mo, r.bang.thanh.map((t, i) => ({ loai: r.boc_tach.nhom[i].loai, huong: t.huong, dai: t.dai }))), kinh: o.kinh, so_luong: o.so_luong, id: o.pk_bo });
    r.bang.pk = PK.ghep(b, r.bang.pk, x); r.boc_tach.pk = r.bang.pk.map((p) => ({ ma: p.ma, ten: p.ten, dvt: p.dvt || '', sl: p.sl, dai: '' }));
    r.luu_y = r.luu_y.concat(x.luu_y);
    TN.dat(b, x.bo_o, r);
    if (x.pk.length) r.pk = { hang: x.hang, ngay: x.ngay, chon: x.chon, id: x.id, tong: x.tong };
    return r;
  }
  const lc = LC.dsHe(ds), he = lc.filter((h) => h.id === o.he)[0];
  return Object.assign(LC.tinh(lc, o, M), { ten_he: he ? he.ten : '' });
}
/** Số lỗ / trụ / khe sửa tay của lan can: chỉ giữ số ≥ 0 */
const oChinh = (c) => { const kq = {}; if (c && typeof c === 'object') Object.keys(c).slice(0, 20).forEach((k) => { const v = Number(c[k]); if (/^[a-z_]{1,20}$/.test(k) && c[k] !== '' && c[k] !== null && isFinite(v) && v >= 0 && v <= 20000) kq[k] = v; }); return kq; };
/** Một dòng vẽ gửi lên → chỉ giữ các ô nhập (không nhận bóc tách từ trình duyệt) */
const oVe = (b) => {
  b = b && typeof b === 'object' ? b : {};
  const so = (v) => (v === undefined || v === null || v === '' || !isFinite(Number(v)) ? undefined : Number(v));
  const chu = (v, n) => String(v === undefined || v === null ? '' : v).slice(0, n || 80);
  return { loai: b.loai === 'lan_can' ? 'lan_can' : undefined, dai: so(b.dai), chenh: so(b.chenh), so_tam: so(b.so_tam), chinh: b.loai === 'lan_can' ? oChinh(b.chinh) : undefined, ma_mau: chu(b.ma_mau, 20), he: chu(b.he, 60), rong: so(b.rong), cao: so(b.cao), cao_tren: so(b.cao_tren), so_tren: so(b.so_tren), so_o: so(b.so_o), b1: so(b.b1), cao_do: so(b.cao_do), hc: so(b.hc),
    mo: b.mo === 'trong' || b.mo === 'ngoai' ? b.mo : undefined, so_luong: Math.max(1, Math.min(999, Math.round(so(b.so_luong) || 1))), kinh: chu(b.kinh), mau_nhom: chu(b.mau_nhom, 20) || undefined,
    ky_hieu: chu(b.ky_hieu, 40), vi_tri: chu(b.vi_tri), ghi_chu: chu(b.ghi_chu, 500), pk_bo: chu(b.pk_bo, 20) || undefined };
};
/** Tính cả danh sách bộ đang vẽ; một bộ lỗi thì dừng và nói rõ bộ nào */
function tinhDs(bo, ra) {
  if (!Array.isArray(bo) || !bo.length) throw new Error('Chưa có bộ nào.');
  if (bo.length > 200) throw new Error('Quá 200 bộ trong một đơn.');
  const ds = dsHe().he;
  return bo.map((x, i) => {
    const o = oVe(x), r = tinhVe(ds, o);
    if (r.loi.length) throw new Error('Bộ ' + (o.ky_hieu || 'thứ ' + (i + 1)) + ': ' + r.loi[0]);
    return ra({ o: o, r: r, i: i });
  });
}
/** Dòng nhôm của từng hệ: phần trước " · " trong tên ("Xingfa 55 · cửa đi mở quay" → "Xingfa 55"). Người vẽ chỉ chọn dòng, loại thanh tự chọn theo mẫu.
 *  Tên không ghi số ("Xingfa · …") thì xếp chung với dòng cùng hãng có cùng mẫu. */
function dongHe(cua) {
  const ten = (x) => String(x.dong || String(x.ten).split(' · ')[0]).trim(), kq = {};
  cua.forEach((x) => { const t = ten(x), y = String(x.ten).indexOf(' · ') > 0 && cua.filter((z) => ten(z).indexOf(t + ' ') === 0 && z.mau.some((m) => x.mau.indexOf(m) >= 0))[0]; kq[x.id] = y ? ten(y) : t; });
  return kq;
}
/** Mẫu, hệ, lan can đang vẽ được — cho trang Vẽ và cho AI (không kèm mã thanh, số trừ) */
function nguCanhVe(h) {
  const cua = h.filter((x) => x.kieu !== 'lan_can'), dong = dongHe(cua);
  return { lan_can: LC.dsChon(LC.dsHe(h)), he: cua.map((x) => Object.assign({ id: x.id, ten: x.ten, dong: dong[x.id], kieu: x.kieu, mau: x.mau }, V.kha(x))), mau: V.dsMau(M, cua), mau_nhom: (M.BANG_MAU_NHOM || []).map((x) => ({ ma: x.ma, ten: x.ten })) };
}

// ------------------------------------------------------------------ nhờ AI vẽ (chạy nền, trang hỏi lại mỗi 2 giây vì Cloudflare cắt yêu cầu quá 100 giây)
const viecAI = new Map(), TEP_AI = 'ai-dung.json';
/** Đếm số lần + tiền ước tính theo tháng, số lần theo ngày */
function demAI(them) {
  const ngay = D.ngayVN(), thang = ngay.slice(0, 7), o = kho.doc(TEP_AI, {});
  const kq = { thang: thang, lan: o.thang === thang ? o.lan : 0, usd: o.thang === thang ? o.usd : 0, ngay: ngay, lan_ngay: o.ngay === ngay ? o.lan_ngay : 0 };
  if (them) { kq.lan += them.lan || 0; kq.lan_ngay += them.lan || 0; kq.usd = Math.round((kq.usd + (them.usd || 0)) * 1e4) / 1e4; kho.ghi(TEP_AI, kq); }
  return kq;
}
/** Một dòng AI đọc được → chọn hệ tính được (khách nói hệ nào thì chỉ dùng hệ đó, không thì hệ máy này hay dùng), vẽ và tính thử */
function xetBo(ds, nc, x, nho) {
  const b = AI.doiBo(x, nc, nho); if (!b) return null;
  const xem = (Array.isArray(x.can_xem) ? x.can_xem : []).map((s) => String(s).trim().slice(0, 200)).filter(Boolean).slice(0, 8);
  const thu = (he) => { const o = oVe(Object.assign({}, b, { he: he })); return { bo: o, r: tinhVe(ds, o), he: ds.filter((h) => h.id === he)[0] }; };
  let chon;
  if (b.loai === 'lan_can') chon = thu(b.he);
  else {
    const co = nc.mau.filter((m) => m.ma === b.ma_mau)[0].he, nhoHe = nho && nho.he && nho.he[b.ma_mau];
    const dongCua = (id) => nc.he.filter((h) => h.id === id)[0].dong, trong = (d) => co.filter((id) => dongCua(id) === d);
    let dong = b.dong; delete b.dong;
    if (dong && !trong(dong).length) { xem.push(dong + ' không có mẫu này, đang tính bằng ' + dongCua(co[0]) + '.'); dong = ''; }
    // thứ tự thử: loại máy này đã chọn cho mẫu → dòng nhôm hay dùng → còn lại
    const uu = (id) => (id === nhoHe ? 0 : nho && dongCua(id) === nho.dong ? 1 : 2), thu_he = (dong ? trong(dong) : co.slice()).map((id, i) => [uu(id), i, id]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((p) => p[2]);
    const soTren = (h) => (h && h.kieu === 'cong_thuc' && b.cao_tren ? ((h.ct || {})[String(b.ma_mau).replace(/T$/, '') + 'T'] || {}).so_tren : 0);
    const khop = (t) => !t.r.loi.length && !(b.so_tren && soTren(t.he) && soTren(t.he) !== b.so_tren);
    const ds_thu = thu_he.map(thu);
    chon = ds_thu.filter(khop)[0] || ds_thu.filter((t) => !t.r.loi.length)[0] || ds_thu[0];
    if (!chon.r.loi.length && !khop(chon)) xem.push('Hệ này chỉ có ô trên chia ' + soTren(chon.he) + ' ô.');
    if (chon.bo.mo === 'trong' && chon.he.kieu !== 'cua_di_quay') { chon.bo.mo = undefined; xem.push('Hệ này tính theo mở ra ngoài, khách muốn mở vào trong.'); }
  }
  return { bo: chon.bo, xem: xem, loi: chon.r.loi, luu_y: chon.r.luu_y || [], svg: TN.anh(bangPk().bang, chon.r.svg), mo_ta: chon.r.mo_ta, ten_he: chon.r.ten_he };
}
function chayAI(nguoi, b) {
  const khoa = AI.docKhoa(kho); if (!khoa) throw new Loi(400, 'Chưa bật AI. Chủ nhập khoá AI trong Cài đặt.');
  const ds = dsHe().he, nc = nguCanhVe(ds), nho = b.nho && typeof b.nho === 'object' ? b.nho : {};
  const nd = AI.noiDung({ loi_ta: b.loi_ta, anh: b.anh, truoc: (Array.isArray(b.truoc) ? b.truoc : []).map((x) => AI.raBo(oVe(x), nc)) });
  const gio = Date.now(); viecAI.forEach((v, k) => { if (gio - v.luc > 10 * 60e3) { v.dung.abort(); viecAI.delete(k); } });
  const dang = Array.from(viecAI.values()).filter((v) => !v.xong);
  if (dang.some((v) => v.nguoi === nguoi.id)) throw new Loi(429, 'AI đang làm yêu cầu trước của bạn, chờ xong đã.');
  if (dang.length >= 4) throw new Loi(429, 'AI đang bận, thử lại sau 1 phút.');
  if (demAI().lan_ngay >= AI.TOI_DA_LAN_NGAY) throw new Loi(429, 'Hôm nay đã nhờ AI ' + AI.TOI_DA_LAN_NGAY + ' lần, mai dùng tiếp.');
  demAI({ lan: 1 });
  const id = crypto.randomBytes(12).toString('hex'), v = { nguoi: nguoi.id, luc: gio, dung: new AbortController(), xong: false, kq: null, loi: '' };
  viecAI.set(id, v);
  AI.hoi(khoa, nc, nd, v.dung.signal).then((j) => {
    demAI({ usd: j.usd });
    const chu = (s, n) => String(s || '').trim().slice(0, n);
    v.kq = { bo: j.bo.slice(0, 200).map((x) => xetBo(ds, nc, x, nho)).filter(Boolean), khach: chu(j.khach, 120), cong_trinh: chu(j.cong_trinh, 200), chua_ve_duoc: (j.chua_ve_duoc || []).map((s) => chu(s, 300)).filter(Boolean).slice(0, 20), tra_loi: chu(j.tra_loi, 600) };
  }).catch((x) => { if (x && x.usd) demAI({ usd: x.usd }); v.loi = AI.cauLoi(x); console.error('[AI] ' + ((x && x.status) || '') + ' ' + ((x && x.name) || '') + ' ' + v.loi); }).finally(() => { v.xong = true; });
  return id;
}
class Loi extends Error { constructor(ma, msg) { super(msg); this.ma = ma; } }

// ------------------------------------------------------------------ API phần mềm web (đăng nhập bằng cookie)
async function apiWeb(req, res, u, p, nguoi) {
  const tim = (ma) => { const d = docDon(ma); if (!d) throw new Loi(404, 'Không có đơn ' + ma); return d; };
  const chi = (vai) => { if (!D.co(nguoi, vai)) throw new Loi(403, 'Không có quyền.'); };
  const lay = req.method === 'GET';
  let m;
  if (p === '/api/w/toi' && lay) return { nguoi: nguoi, vai: XacThuc.VAI, buoc: D.BUOC, cai_dat: caiDat(), phien_ban: PHIEN_BAN };
  if (p === '/api/w/bang-viec' && lay) {
    const ds = dsDon();
    const hom_nay = D.ngayVN();
    const tt = ds.map((d) => D.tomTat(d, nguoi));
    const dem = { cho_duyet: 0, san_xuat: 0, xong: 0, tre: 0, canh_bao: 0, cho_may: 0 };
    tt.forEach((t) => { if (dem[t.trang_thai] !== undefined) dem[t.trang_thai] += 1; if (t.tre) dem.tre += 1; if (t.trang_thai === 'san_xuat') dem.canh_bao += t.canh_bao; if (t.trang_thai === 'san_xuat' && t.cat.tt === 'cho') dem.cho_may += 1; });
    return { dem: dem, viec: D.viecCua(ds, nguoi).slice(0, 200), viec_kho: D.co(nguoi, ['chu', 'dieu_phoi', 'kho']) ? D.viecKho(ds).slice(0, 100) : [], tre: tt.filter((t) => t.tre), cho_duyet: tt.filter((t) => t.trang_thai === 'cho_duyet'), canh_bao: tt.filter((t) => t.canh_bao && t.trang_thai !== 'huy'), hen_tuan: tt.filter((t) => t.trang_thai === 'san_xuat' && t.ngay_hen && t.ngay_hen >= hom_nay && t.ngay_hen <= D.ngayVN(new Date(Date.now() + 7 * 864e5).toISOString())) };
  }
  if (p === '/api/w/don' && lay) {
    const tt = u.searchParams.get('tt') || '', q = String(u.searchParams.get('q') || '').toLowerCase().trim();
    let ds = dsDon().map((d) => D.tomTat(d, nguoi));
    if (tt === 'tre') ds = ds.filter((d) => d.tre); else if (tt) ds = ds.filter((d) => d.trang_thai === tt); else ds = ds.filter((d) => d.trang_thai !== 'huy');
    if (q) ds = ds.filter((d) => [d.ma, d.ten, d.khach, d.cong_trinh, d.ma_hd].join(' ').toLowerCase().indexOf(q) >= 0);
    return { don: ds.slice(0, 500) };
  }
  if ((m = p.match(/^\/api\/w\/don\/(C\d{6}-\d+)$/)) && lay) return kemGia(D.chiTiet(tim(m[1]), nguoi), nguoi);
  if ((m = p.match(/^\/api\/w\/don\/(C\d{6}-\d+)\/([\w-]+)$/)) && req.method === 'POST') {
    const b = await docJson(req, 64 * 1024), d = tim(m[1]), viec = m[2]; // đọc xong dữ liệu gửi lên rồi mới mở đơn: không đè lên thay đổi của người khác
    if (viec === 'bo') D.doiBo(d, Array.isArray(b.ids) ? b.ids : [], String(b.toi || ''), nguoi, b.ly_do);
    else if (viec === 'duyet') D.duyet(d, nguoi);
    else if (viec === 'huy') D.huy(d, nguoi, b.ly_do);
    else if (viec === 'mo-lai') D.moLai(d, nguoi);
    else if (viec === 'thong-tin') D.doiThongTin(d, b, nguoi);
    else if (viec === 'kinh') D.doiKinh(d, b.khoa, b.tt, nguoi);
    else if (viec === 'pk') D.doiPk(d, b.khoa, b.tt, nguoi);
    else if (viec === 'thu-chi') D.doiThuChi(d, b, nguoi);
    else if (viec === 'luu-de-xe') {
      chi(['chu', 'dieu_phoi', 'kho', 'to_cat']);
      const du = M.toiUuCay(M.dsCat(d.bo), d.may).filter((c) => c.du >= 600 && !c.qua_dai);
      if (!du.length) throw new Error('Không có đoạn nhôm dư nào ≥ 600 mm.');
      const kho_dx = kho.doc('de-xe.json', []).filter((x) => x.tu_don !== d.ma);
      const moi = du.map((c, i) => ({ id: 'dx_' + d.ma + '_' + (i + 1), ma: c.ma, ten: c.ten, mau: c.mau || '', dai: Math.floor(c.du), tu_don: d.ma, luc: new Date().toISOString() }));
      kho.ghi('de-xe.json', kho_dx.concat(moi));
      (d.nhat_ky = d.nhat_ky || []).push({ luc: new Date().toISOString(), ai: nguoi.ten, viec: 'Cất ' + moi.length + ' đoạn nhôm dư (≥ 600 mm) vào kho đề-xê' });
    } else if (viec === 'ap-de-xe') {
      chi(['chu', 'dieu_phoi', 'kho', 'to_cat']);
      const kho_dx = kho.doc('de-xe.json', []);
      const gop = (d.may.de_xe || []).concat(kho_dx);
      if (!gop.length) throw new Error('Kho đề-xê đang trống.');
      const kq = M.toiUuCay(M.dsCat(d.bo), Object.assign({}, d.may, { de_xe: gop }));
      const id_dung = new Set(kq.filter((c) => c.de_xe).map((c) => c.de_xe));
      if (!id_dung.size) throw new Error('Không có thanh đề-xê nào trong kho khớp mã & đủ dài cho đơn này.');
      d.may.de_xe = gop.filter((x) => id_dung.has(x.id));
      kho.ghi('de-xe.json', gop.filter((x) => !id_dung.has(x.id)));
      D.tinhCat(d);
      (d.nhat_ky = d.nhat_ky || []).push({ luc: new Date().toISOString(), ai: nguoi.ten, viec: 'Áp dụng ' + d.may.de_xe.length + ' thanh nhôm đề-xê từ kho' });
    } else if (viec === 'canh-bao') D.xongCanhBao(d, Number(b.i), nguoi);
    else if (viec === 'cat') { chi(['chu', 'dieu_phoi', 'to_cat']); D.doiCat(d, String(b.tt || ''), nguoi.ten); }
    else throw new Loi(404, 'Không có việc này.');
    kho.ghiDon(d);
    return kemGia(D.chiTiet(d, nguoi), nguoi);
  }
  if (p === '/api/w/de-xe' && lay) {
    chi(['chu', 'dieu_phoi', 'kho', 'to_cat']);
    return { de_xe: kho.doc('de-xe.json', []) };
  }
  if (p === '/api/w/khoi-phuc' && req.method === 'POST') {
    chi('chu');
    const b = await docJson(req, 20 * 1024 * 1024);
    if (!b || b.loai !== 'sxnhom-sao-luu' || !Array.isArray(b.don)) throw new Error('File sao lưu không hợp lệ.');
    const gia = b.gia && typeof b.gia === 'object' ? TIEN.gopGia({}, b.gia) : null;
    let dem = 0;
    b.don.forEach((x) => { if (x && /^C\d{6}-\d+$/.test(x.ma)) { kho.ghiDon(D.chuanDon(x)); dem += 1; } });
    if (b.cai_dat && typeof b.cai_dat === 'object') kho.ghi('cai-dat.json', Object.assign(caiDat(), b.cai_dat));
    if (Array.isArray(b.de_xe)) kho.ghi('de-xe.json', b.de_xe);
    if (gia) kho.ghi(TEP_GIA, gia);
    return { so_don: dem };
  }
  if (p === '/api/w/bao-cao' && lay) {
    const thang = /^\d{4}-\d{2}$/.test(u.searchParams.get('thang') || '') ? u.searchParams.get('thang') : D.ngayVN().slice(0, 7);
    chi(['chu', 'dieu_phoi']);
    return D.baoCao(dsDon(), thang, nguoi);
  }
  if (p === '/api/w/nguoi' && lay) { chi('chu'); return { nguoi: xt.dsNguoi().map((n) => xt.congKhai(n)), vai: XacThuc.VAI }; }
  if (p === '/api/w/nguoi' && req.method === 'POST') {
    chi('chu');
    const b = await docJson(req);
    const n = xt.luuNguoi({ id: b.id || undefined, ten: b.ten, sdt: b.sdt, vai: b.vai, pin: b.pin, khoa: b.khoa });
    if (b.id && (b.khoa || b.pin)) xt.huyPhienCua(b.id);
    return { nguoi: n };
  }
  if (p === '/api/w/doi-pin' && req.method === 'POST') {
    const b = await docJson(req, 16 * 1024);
    return { nguoi: xt.doiPin(nguoi.id, b.pin_cu, b.pin_moi) };
  }
  if (p === '/api/w/cai-dat' && req.method === 'POST') {
    chi('chu');
    const b = await docJson(req), c = caiDat();
    if (b.can_duyet !== undefined) c.can_duyet = !!b.can_duyet;
    if (b.cong_ty !== undefined) c.cong_ty = String(b.cong_ty).slice(0, 80);
    kho.ghi('cai-dat.json', c);
    return { cai_dat: c };
  }
  if (p === '/api/w/ve' && lay) {
    chi(VAI_VE);
    const h = dsHe(), kq = Object.assign(nguCanhVe(h.he), { ai: !!AI.docKhoa(kho) });
    if (D.co(nguoi, 'chu')) kq.loi_he = h.loi.concat(bangPk().loi);
    return kq;
  }
  if (p === '/api/w/ve/he' && req.method === 'POST') {
    chi('chu');
    const b = await docJson(req, 256 * 1024);
    const l = V.kiemHe(b && b.he);
    if (l.length) throw new Error(l[0]);
    fs.mkdirSync(kho.tep('he'), { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(kho.tep('he'), b.he.id + '.json'), JSON.stringify(b.he, null, 1));
    return { id: b.he.id };
  }
  if (p === '/api/w/ve/ai' && req.method === 'POST') { chi(VAI_VE); return { viec: chayAI(nguoi, await docJson(req)) }; }
  if ((m = p.match(/^\/api\/w\/ve\/ai\/([0-9a-f]{24})(\/dung)?$/))) {
    chi(VAI_VE);
    const v = viecAI.get(m[1]); if (!v || v.nguoi !== nguoi.id) throw new Loi(404, 'Yêu cầu AI này đã hết hạn, gửi lại.');
    if (m[2] && req.method === 'POST') { v.dung.abort(); return {}; }
    if (!m[2] && lay) return v.xong ? Object.assign({ xong: true, hong: v.loi }, v.kq) : { xong: false };
  }
  if (p === '/api/w/ai' && lay) { chi('chu'); const k = AI.docKhoa(kho); return { co_khoa: !!k, duoi: k.slice(-4), dung: demAI(), toi_da_ngay: AI.TOI_DA_LAN_NGAY }; }
  if (p === '/api/w/ai' && req.method === 'POST') {
    chi('chu');
    const k = String((await docJson(req, 4096)).khoa || '').trim();
    if (k) {
      if (!/^sk-ant-[\w-]{16,200}$/.test(k) || /^sk-ant-admin/.test(k)) throw new Error('Khoá AI phải bắt đầu bằng sk-ant-api…');
      try { await AI.thuKhoa(k); } catch (x) { throw new Error(AI.cauLoi(x)); }
    }
    AI.ghiKhoa(kho, k);
    return { co_khoa: !!k, duoi: k.slice(-4) };
  }
  if (p === '/api/w/ve/tinh' && req.method === 'POST') {
    chi(VAI_VE);
    const b = await docJson(req, 64 * 1024);
    const r = tinhVe(dsHe().he, oVe(b.bo));
    if (!D.co(nguoi, 'chu')) { (r.bang.pk || []).forEach((p) => { delete p.gia; }); if (r.pk) delete r.pk.tong; }
    return { loi: r.loi, luu_y: r.luu_y || [], svg: TN.anh(bangPk().bang, r.svg), mo_ta: r.mo_ta, bang: r.bang, kg_kinh: r.kg_kinh, pk: r.pk };
  }
  if (p === '/api/w/ve/gui' && req.method === 'POST') {
    chi(VAI_VE);
    const b = await docJson(req, 512 * 1024);
    const bo = tinhDs(b.bo, ({ o, r, i }) => {
      const lc = o.loai === 'lan_can';
      return { ky_hieu: o.ky_hieu || 'B' + (i + 1), so_luong: o.so_luong, vi_tri: o.vi_tri, ghi_chu: o.ghi_chu, mo_ta: r.mo_ta + (o.mo === 'trong' ? ' · mở trong' : ''), he_nhom: r.ten_he, kinh: o.kinh, rong: lc ? o.dai : o.rong, cao: lc ? r.bang.kinh[0].canh_dung : o.cao, svg: r.svg, boc_tach: r.boc_tach };
    });
    const kq = D.nhanDon(kho, { don: b.don, cong_trinh: b.cong_trinh, khach: b.khach, nguon: 'Vẽ riêng', bo: bo }, caiDat(), nguoi.ten);
    return { ma: kq.don.ma };
  }
  if ((m = p.match(/^\/api\/w\/hub\/([a-z0-9]{10,40})(?:\/(luu|gui))?$/))) {
    chi(VAI_VE);
    const b = m[2] && req.method === 'POST' ? await docJson(req, 512 * 1024) : null;
    const o = HUB.doc(kho, m[1]); // đọc sau khi nhận xong dữ liệu: từ đây tới lúc ghi không có chỗ nào chờ, nên không ai chen vào giữa
    if (!o) throw new Loi(404, 'Không tìm thấy bản vẽ này. Mở lại từ hub.');
    if (!m[2] && lay) return HUB.mo(o);
    if (b) {
      if (!HUB.khopLan(o, b)) throw new Loi(409, 'Người khác vừa sửa bản vẽ này. Tải lại trang rồi vẽ tiếp.');
      if (m[2] === 'luu') { HUB.cat(kho, o, b, oVe); return { sua: o.sua }; }
      const mau = (ma) => { const x = (M.BANG_MAU_NHOM || []).filter((y) => y.ma === ma)[0]; return x ? x.ten : ''; };
      const kq = tinhDs(b.bo, ({ o: x, r, i }) => {
        const lc = x.loai === 'lan_can';
        return { tu: o.cua.some((c) => c.id === b.bo[i].tu) ? b.bo[i].tu : undefined, loai: lc ? 'lan_can' : r.nhom, ky_hieu: x.ky_hieu || 'B' + (i + 1), vi_tri: x.vi_tri, so_luong: x.so_luong, mo_ta: r.mo_ta + (x.mo === 'trong' ? ' · mở trong' : ''), he: r.ten_he, kinh: x.kinh, mau: mau(x.mau_nhom),
          rong: lc ? undefined : x.rong, cao: lc ? r.bang.kinh[0].canh_dung : x.cao, dai: lc ? x.dai : undefined, svg: r.svg };
      });
      HUB.cat(kho, o, b, oVe); HUB.gui(kho, o, kq, nguoi.ten);
      return { sua: o.sua, ban: o.ban, gui_luc: o.gui_luc, gui_boi: o.gui_boi };
    }
  }
  if (p === '/api/w/tien' && req.method === 'POST') { // {ma: đơn đã gửi} hoặc {bo: các bộ đang vẽ}, kèm gia nếu vừa sửa giá
    chi('chu');
    const b = await docJson(req, 512 * 1024);
    const d = b.ma ? tim(String(b.ma)) : { bo: tinhDs(b.bo, ({ o, r, i }) => ({ ky_hieu: o.ky_hieu || 'B' + (i + 1), so_luong: o.so_luong, boc_tach: r.boc_tach })) };
    const gia = b.gia ? TIEN.gopGia(kho.doc(TEP_GIA, {}), b.gia) : null, kq = tinhTien(d, nguoi, gia);
    if (gia) kho.ghi(TEP_GIA, gia);
    return kq;
  }
  if (p === '/api/w/nguoi-gon' && lay) return { nguoi: xt.dsNguoi().filter((n) => !n.khoa).map((n) => ({ id: n.id, ten: n.ten })) };
  throw new Loi(404, 'Không có đường này.');
}

// ------------------------------------------------------------------ máy chủ
const may_chu = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const p = u.pathname;
  const ch = cors(req);
  const k = req.headers['x-khoa'] || u.searchParams.get('k') || '';
  try {
    if (req.method === 'OPTIONS') { res.writeHead(204, ch); return res.end(); }
    if (p === '/suc-khoe') return guiJson(res, 200, { ok: true, ban: PHIEN_BAN });

    // ---- đăng nhập phần mềm web
    if (p === '/api/trang-thai') return guiJson(res, 200, { ok: true, co_nguoi: xt.coAi(), nguoi: xt.nguoiTuToken(cookie(req, 'mn_phien')), ban: PHIEN_BAN });
    if (p === '/api/cai-dat-dau' && req.method === 'POST') {
      const b = await docJson(req, 16 * 1024);
      if (xt.coAi()) throw new Loi(409, 'Đã có tài khoản — đăng nhập bình thường.');
      if (!dungKhoa(b.khoa) && !dungMaMo(b.khoa)) throw new Loi(401, 'Sai khoá máy chủ hoặc link đã hết hạn.');
      xt.luuNguoi({ ten: b.ten, sdt: b.sdt, pin: b.pin, vai: ['chu'] });
      xoaMaMo();
      const r = xt.dangNhap(b.sdt, b.pin);
      return guiJson(res, 200, { ok: true, nguoi: r.nguoi }, { 'Set-Cookie': datCookie(req, r.token, r.het_giay) });
    }
    if (p === '/api/dang-nhap' && req.method === 'POST') {
      const b = await docJson(req, 16 * 1024);
      let r;
      try { r = xt.dangNhap(b.sdt, b.pin, ipCua(req)); } catch (x) { throw new Loi(401, x.message); }
      return guiJson(res, 200, { ok: true, nguoi: r.nguoi }, { 'Set-Cookie': datCookie(req, r.token, r.het_giay) });
    }
    if (p === '/api/dang-xuat' && req.method === 'POST') {
      if (req.headers['x-mn'] !== '1') throw new Loi(403, 'Yêu cầu không hợp lệ.'); xt.dangXuat(cookie(req, 'mn_phien')); return guiJson(res, 200, { ok: true }, { 'Set-Cookie': datCookie(req, '', 0) }); }
    if (p.indexOf('/api/w/') === 0) {
      const nguoi = xt.nguoiTuToken(cookie(req, 'mn_phien'));
      if (!nguoi) throw new Loi(401, 'Phiên đăng nhập đã hết — đăng nhập lại.');
      // chống giả mạo yêu cầu từ trang khác: mọi thao tác ghi phải kèm tiêu đề riêng (trang lạ không gửi được qua cookie)
      if (req.method !== 'GET' && req.headers['x-mn'] !== '1') throw new Loi(403, 'Yêu cầu không hợp lệ.');
      const kq = await apiWeb(req, res, u, p, nguoi);
      return guiJson(res, 200, Object.assign({ ok: true }, kq));
    }

    // ---- tạo & xem Link Báo giá Online gửi khách (không cần mật khẩu để khách mở trực tiếp trên Zalo)
    if (p === '/api/bao-gia' && req.method === 'POST') {
      if (!dungKhoa(k) && !choTaoBaoGia(ipCua(req))) throw new Loi(429, 'Tạo quá nhiều link báo giá — thử lại sau ít phút.');
      const b = await docJson(req, 4 * 1024 * 1024);
      const html_bg = String((b && b.html) || '');
      if (!html_bg || html_bg.length < 50 || html_bg.indexOf('BÁO GIÁ') < 0) throw new Loi(400, 'Nội dung báo giá không hợp lệ.');
      const id = 'BG' + D.ngayVN().slice(2).replace(/-/g, '') + '-' + crypto.randomBytes(3).toString('hex');
      kho.ghi('bao-gia/' + id + '.json', { id: id, html: html_bg, khach: String(b.khach || '').slice(0, 120), cong_trinh: String(b.cong_trinh || '').slice(0, 120), tong: String(b.tong || '').slice(0, 40), luc: new Date().toISOString() });
      const proto = quaHttps(req) ? 'https' : 'http';
      const host = req.headers.host || ('localhost:' + CONG);
      return guiJson(res, 200, { ok: true, id: id, duong_dan: '/bg/' + id, url: proto + '://' + host + '/bg/' + id }, ch);
    }
    const m_bg = p.match(/^\/bg\/(BG\d{6}-[0-9a-f]{6})$/);
    if (m_bg && req.method === 'GET') {
      const bg_doc = kho.doc('bao-gia/' + m_bg[1] + '.json', null);
      if (!bg_doc || !bg_doc.html) return guiHtml(res, 404, KHUNG('Không tìm thấy báo giá', '<p>Link báo giá không tồn tại hoặc đã hết hạn.</p>'));
      return guiHtml(res, 200, bg_doc.html, { 'Content-Security-Policy': CSP_BAO_GIA });
    }

    // ---- hub công ty gọi sang (khoá riêng, chỉ nhận ở tiêu đề, không nhận trên đường dẫn)
    if (p.indexOf('/api/hub/') === 0) {
      if (!KHOA_HUB || !bang(KHOA_HUB, req.headers['x-khoa-hub'] || '')) throw new Loi(401, 'Sai khoá nối với hub.');
      if (p === '/api/hub/ve' && req.method === 'POST') return guiJson(res, 200, Object.assign({ ok: true }, HUB.nhan(kho, await docJson(req, 512 * 1024))));
      const m = p.match(/^\/api\/hub\/ve\/([a-z0-9]{10,40})$/);
      const o = m && req.method === 'GET' ? HUB.doc(kho, m[1]) : null;
      if (!o) throw new Loi(404, 'Không có bản vẽ này bên xưởng.');
      return guiJson(res, 200, { ok: true, ban: o.ban, luc: o.gui_luc, nguoi: o.gui_boi, bo: o.kq.map((x) => Object.assign({}, x, { svg: TN.anh(bangPk().bang, x.svg) })) });
    }

    // ---- API cho tiện ích + chương trình lấy file của máy cắt (khoá)
    if (p.indexOf('/api/') === 0) {
      if (!dungKhoa(k, req.method === 'GET')) return guiJson(res, 401, { ok: false, loi: 'Sai khoá gửi — xem Cài đặt → Sản xuất trong tiện ích.' }, ch);
      if (p === '/api/don' && req.method === 'POST') {
        const r = D.nhanDon(kho, await docJson(req), caiDat(), 'Tiện ích');
        const d = r.don;
        return guiJson(res, 200, { ok: true, ma: d.ma, moi: r.moi, phien_ban: d.phien_ban, trang_thai: d.trang_thai, so_dong: d.so_dong, so_cay: d.so_cay, canh_bao: r.canh_bao }, ch);
      }
      if (p === '/api/don' && req.method === 'GET') {
        const moi = u.searchParams.get('moi') === '1';
        return guiJson(res, 200, { ok: true, don: dsDon().filter((d) => d.trang_thai === 'san_xuat' && (!moi || d.cat.tt === 'cho')).map((d) => ({ ma: d.ma, don: d.ten, cong_trinh: d.cong_trinh, luc: d.luc, phien_ban: d.phien_ban, trang_thai: d.cat.tt, so_bo: d.bo.length, so_dong: d.so_dong, so_cay: d.so_cay, tep: tenTep(d) + (d.phien_ban > 1 ? '-b' + d.phien_ban : '') })) }, ch);
      }
      const m = p.match(/^\/api\/don\/(C\d{6}-\d+)\/(da-lay|xong)$/);
      if (m && req.method === 'POST') {
        const d = docDon(m[1]); if (!d) return guiJson(res, 404, { ok: false, loi: 'Không có đơn ' + m[1] }, ch);
        D.doiCat(d, m[2].replace('-', '_'), 'Máy cắt'); kho.ghiDon(d);
        return guiJson(res, 200, { ok: true, trang_thai: d.cat.tt }, ch);
      }
      return guiJson(res, 404, { ok: false, loi: 'Không có đường này.' }, ch);
    }

    // ---- trang máy cắt + tải file (khoá hoặc đăng nhập)
    const nguoi_web = () => xt.nguoiTuToken(cookie(req, 'mn_phien'));
    const vao_web = () => !!nguoi_web();
    if (p === '/may') {
      if (!k) return guiHtml(res, 200, trangVao(false));
      if (!dungKhoa(k, true)) return guiHtml(res, 401, trangVao(true));
      return guiHtml(res, 200, trangMay(k, u.searchParams.get('loc')));
    }
    let m = p.match(/^\/tai\/(C\d{6}-\d+)(-kinh|-pk|-tien)?\.(xlsx|csv)$/);
    if (m) {
      if (!dungKhoa(k, true) && !vao_web()) { res.writeHead(401); return res.end('Sai khoá'); }
      if (m[2] === '-tien' && !D.co(nguoi_web(), 'chu')) { res.writeHead(403); return res.end('Chỉ Chủ xem tiền'); }
      const d = docDon(m[1]); if (!d) { res.writeHead(404); return res.end('Không có đơn'); }
      const phu = m[2] || '';
      const noi = phu === '-kinh' ? Buffer.from(xlsxKinh(d)) : phu === '-pk' ? Buffer.from(xlsxPk(d, nguoi_web())) : phu === '-tien' ? Buffer.from(xlsxTien(tinhTien(d, nguoi_web()))) : m[3] === 'xlsx' ? Buffer.from(M.xlsxCat(d.bo, ttCat(d))) : Buffer.from(csvCat(d), 'utf8');
      if (!phu && d.cat.tt === 'cho' && dungKhoa(k)) { D.doiCat(d, 'da_lay', 'Máy cắt (tải ' + m[3] + ')'); kho.ghiDon(d); }
      res.writeHead(200, { 'Content-Type': m[3] === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="' + tenTep(d) + phu + '.' + m[3] + '"', 'Content-Length': noi.length, 'Cache-Control': 'no-store' });
      return res.end(noi);
    }
    m = p.match(/^\/tai\/bao-cao-(\d{4}-\d{2})\.xlsx$/);
    if (m) {
      const ng = nguoi_web();
      if (!ng || !D.co(ng, ['chu', 'dieu_phoi'])) { res.writeHead(403); return res.end('Không có quyền'); }
      const noi = Buffer.from(xlsxBaoCao(D.baoCao(dsDon(), m[1], ng)));
      res.writeHead(200, { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="bao-cao-' + m[1] + '.xlsx"', 'Content-Length': noi.length, 'Cache-Control': 'no-store' });
      return res.end(noi);
    }
    if (p === '/tai/sao-luu.json') {
      const ng = nguoi_web();
      if (!ng || !D.co(ng, 'chu')) { res.writeHead(403); return res.end('Chỉ Chủ tải sao lưu'); }
      const noi = Buffer.from(JSON.stringify({ loai: 'sxnhom-sao-luu', ban: PHIEN_BAN, luc: new Date().toISOString(), cai_dat: caiDat(), gia: kho.doc(TEP_GIA, {}), de_xe: kho.doc('de-xe.json', []), don: dsDon() }, null, 2), 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="sxnhom-sao-luu-' + D.ngayVN() + '.json"', 'Content-Length': noi.length, 'Cache-Control': 'no-store' });
      return res.end(noi);
    }
    m = p.match(/^\/(ban-ve|tem|phieu-giao)\/(C\d{6}-\d+)$/);
    if (m) {
      if (!dungKhoa(k, true) && !vao_web()) { res.writeHead(401); return res.end('Sai khoá'); }
      const d = docDon(m[2]); if (!d) { res.writeHead(404); return res.end('Không có đơn'); }
      const chon = u.searchParams.get('bo');
      const bo = chon ? d.bo.filter((b) => b.id === chon) : d.bo;
      const fn = m[1] === 'tem' ? M.htmlTem : m[1] === 'phieu-giao' ? M.htmlPhieuGiao : M.htmlBanVe;
      const b_pk = bangPk().bang, bo_in = bo.map((b) => Object.assign({}, b, { svg: TN.anh(b_pk, b.svg), he_nhom: String(b.he_nhom || '').replace(' · ', ' '), phu_kien: TN.tomTat(b_pk, b.boc_tach && b.boc_tach.pk) || b.phu_kien })), to = fn(bo_in, ttCat(d));
      const html = (fn === M.htmlBanVe ? TN.inThem(b_pk, to, bo).replace('</head>', () => '<style>body.che-do-cad .hinh img.anh-svg{width:100%;height:100%;max-height:none}</style></head>') : to).replace(/ onclick="print\(\)"/g, '').replace('</body>', '<script src="/web/in.js"></script></body>');
      return guiHtml(res, 200, html, { 'Content-Security-Policy': CSP_TRANG + "; script-src 'self'" });
    }
    m = p.match(/^\/doi\/(C\d{6}-\d+)\/xong$/);
    if (m && req.method === 'POST') {
      if (!dungKhoa(k)) { res.writeHead(401); return res.end('Khoá chỉ xem không đổi được trạng thái'); }
      const d = docDon(m[1]); if (d) { D.doiCat(d, 'xong', 'Máy cắt (trang /may)'); kho.ghiDon(d); }
      res.writeHead(303, { Location: '/may?k=' + encodeURIComponent(k) }); return res.end();
    }

    // ---- phần mềm web (một trang)
    if (req.method === 'GET' && (p === '/' || /^\/(don|viec|ve|bao-cao|nguoi|cai-dat)(\/[\w-]*)?$/.test(p))) { if (guiTinh(res, 'index.html')) return undefined; }
    if (req.method === 'GET' && /^\/web\/[\w.-]+$/.test(p) && guiTinh(res, p.slice(5))) return undefined;
    guiHtml(res, 404, KHUNG('Không có trang này', '<p>Không có trang này. <a href="/">Về trang chính</a></p>'));
  } catch (x) {
    const ma = x instanceof Loi ? x.ma : 400;
    guiJson(res, ma, { ok: false, loi: x && x.message ? x.message : String(x) }, ch);
  }
});

if (require.main === module && process.argv.indexOf('--link-dau') > 0) {
  if (xt.coAi()) { console.error('Đã có tài khoản — không cần link mở đầu.'); process.exit(1); }
  console.log((process.env.DIA_CHI || 'https://sxnhom.motnha.vn') + '/#mo=' + taoMaMoDau());
} else if (require.main === module) {
  if (!KHOA.length) { console.error('Thiếu biến KHOA (khoá gửi đơn). Ví dụ: KHOA=chuoi-bi-mat-dai node may-chu.js'); process.exit(1); }
  may_chu.requestTimeout = 60000; may_chu.headersTimeout = 20000;
  may_chu.listen(CONG, () => console.log('Phần mềm xưởng nhôm v' + PHIEN_BAN + ' chạy ở cổng ' + CONG + ', dữ liệu: ' + kho.goc + (xt.coAi() ? '' : '\nChưa có tài khoản: mở trang web, nhập KHOA để tạo tài khoản Chủ.')));
}
module.exports = { may_chu, csvCat, kho, xt, taoMaMoDau };
