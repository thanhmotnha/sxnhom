/* Hình tay nắm trên bản vẽ. Ảnh + chỗ lắp lấy từ bảng phụ kiện riêng của xưởng (DU_LIEU/phu-kien.json), KHÔNG để trong mã nguồn:
 *   anh: { tên: 'data:image/png;base64,…' }
 *   tay: { mã: { ten, ve: tên ảnh đặt lên hình, co: [ngang, cao] mm, lech?: tâm ảnh lệch vào kính bao nhiêu mm so với mặt ốp, ngang?: tên ảnh khi lắp nằm, anh: tên ảnh lớn trên phiếu } }
 *   kem: { mã: [tên ảnh, tên gọi] }  — phụ kiện chính in cạnh tay nắm
 *   bo[].dat: [[mã, chỗ lắp, hạ xuống bao nhiêu mm?]]  — chỗ lắp: duoi | khoa | trai | phai | giua
 * Hình lưu trong đơn chỉ có khung tay nhỏ <rect class="tay-nam" data-tay="tên ảnh">; lúc xem hoặc in mới thay bằng ảnh. */
'use strict';
const CAO_TAY = 1050; // cửa đi: tim tay nắm cách đáy cánh (mm)
const lam = (v) => Math.round(v * 100) / 100;
const chu = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const co = (o, k) => (o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const layAnh = (b, ten) => { const a = co(b && b.anh, ten); return /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(a || '')) ? a : ''; };

/** Tim tay nắm trong một ô mở → { x, y, lat } (mm); lat = cạnh phải, lật gương để tay gạt quay vào kính */
function cho(o, nhom, noi) {
  const n = Math.max(1, o.canh || 1), r = o.rong / n, le = Math.min(55, r * 0.16, o.cao * 0.16) / 2, p = o.x + o.rong;
  const y = nhom === 'cua_di' ? o.y + o.cao - Math.min(CAO_TAY, o.cao / 2) : o.y + o.cao / 2;
  const trai = { x: o.x + le, y: y, lat: false }, phai = { x: p - le, y: y, lat: true };
  if (noi === 'duoi') return { x: o.x + o.rong / 2, y: o.y + o.cao - le, lat: false };
  if (noi === 'trai') return trai;
  if (noi === 'phai') return phai;
  if (noi === 'khoa' && o.kieu === 'xep') { const t = Math.min(n, Math.max(0, o.trai || 0)); return t === n ? phai : { x: o.x + t * r + le, y: y, lat: false }; }
  if (noi === 'khoa' && n === 1) return o.huong === 'trai' ? phai : trai;
  return { x: o.x + Math.floor(n / 2) * r + le, y: y, lat: false }; // khoá / giữa của cửa nhiều cánh: cánh chính ngay bên phải tim cửa
}
/** Vẽ khung tay theo bộ phụ kiện của từng ô mở (ids[i] = mã bộ của r.o_mo[i]), bỏ ký hiệu tay cũ. Ô nào chưa rõ chỗ lắp thì giữ nguyên hình. */
function dat(b, ids, r) {
  if (!b || !b.tay || !r.ty_le || !ids.length) return;
  const t = r.ty_le, dsDat = ids.map((id) => (b.bo.filter((x) => x.id === id)[0] || {}).dat);
  if (dsDat.some((d) => !d || !d.length || d.some((x) => !co(b.tay, x[0])))) return;
  let x = '';
  dsDat.forEach((d, i) => d.forEach((v) => {
    const h = b.tay[v[0]], nam = v[1] === 'duoi' && h.ngang, p = cho(r.o_mo[i], r.nhom, v[1]), lech = h.lech || 0, w = (nam ? h.co[1] : h.co[0]) * t.s, c = (nam ? h.co[0] : h.co[1]) * t.s;
    x += '<rect class="tay-nam" data-tay="' + chu(nam ? h.ngang : h.ve) + '"' + (p.lat ? ' data-lat="1"' : '') + ' x="' + lam(t.ox + (p.x + (nam ? 0 : p.lat ? -lech : lech)) * t.s - w / 2) + '" y="' + lam(t.oy + (p.y + (v[2] || 0)) * t.s - c / 2) + '" width="' + lam(w) + '" height="' + lam(c) + '" rx="1" fill="#0f172a" stroke="#ffffff" stroke-width="0.4"/>';
  }));
  r.svg = r.svg.replace(/<rect [^>]*fill="#0f172a"[^>]*\/>/g, '').replace(/<\/svg>\s*$/, () => x + '</svg>');
}
/** Thay khung tay bằng ảnh thật để xem / in */
function anh(b, svg) {
  return String(svg || '').replace(/<rect class="tay-nam" data-tay="([\w-]{1,40})"( data-lat="1")? x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)"[^>]*\/>/g, (cu, ten, lat, x, y, w, h) => {
    const a = layAnh(b, ten);
    return a ? '<image class="tay-nam" href="' + a + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"' + (lat ? ' transform="matrix(-1 0 0 1 ' + lam(2 * Number(x) + Number(w)) + ' 0)"' : '') + '/>' : cu;
  });
}
/** Tay nắm + phụ kiện chính có ảnh trong danh sách phụ kiện của bộ cửa (mỗi tên một lần) */
function loc(b, pk) {
  const gom = (ds) => ds.filter((x, i) => x && layAnh(b, x.anh) && ds.findIndex((y) => y && y.ten === x.ten) === i);
  const tay = gom((pk || []).map((p) => co(b && b.tay, p.ma))).slice(0, 2), kem = gom((pk || []).map((p) => { const k = co(b && b.kem, p.ma); return k && { anh: k[0], ten: k[1] }; })).slice(0, 4);
  return { tay: tay, kem: kem };
}
/** Dòng "Phụ kiện" trên phiếu: "Hãng: tay nắm, phụ kiện chính" */
function tomTat(b, pk) { const x = loc(b, pk); return x.tay.length ? (b.hang ? b.hang + ': ' : '') + x.tay.map((t) => t.ten).concat(x.kem.map((k) => k.ten.charAt(0).toLowerCase() + k.ten.slice(1))).join(', ') : ''; }
/** Ô "TAY NẮM" trên phiếu gửi khách: ảnh lớn + phụ kiện chính; không ghi mã, không ghi giá */
function o(b, pk) {
  const x = loc(b, pk), tay = x.tay, kem = x.kem;
  if (!tay.length) return '';
  const img = (x) => '<figure><img src="' + layAnh(b, x.anh) + '" alt=""><figcaption>' + chu(x.ten) + '</figcaption></figure>';
  return '<div class="o-tay"><div class="kt-nhan">TAY NẮM ' + chu(String(b.hang || '').toUpperCase()) + ' <i>(ảnh minh hoạ)</i></div><div class="o-tay-to">' + tay.map(img).join('') + '</div>' + (kem.length ? '<div class="o-tay-kem">' + kem.map(img).join('') + '</div>' : '') + '</div>';
}
const CSS = '<style>.o-tay{background:#fff;border-bottom:1px solid #c3d0e0;padding:4px 8px}.o-tay .kt-nhan i{font-weight:400;text-transform:none}.o-tay figure{margin:0;text-align:center;min-width:0}.o-tay-to{display:flex;justify-content:center;gap:6mm;margin-top:3px}.o-tay-to img{height:24mm;max-width:34mm;object-fit:contain}.o-tay-to figcaption{font-size:10.5px;font-weight:700;color:#0a2540}.o-tay-kem{display:flex;gap:2mm;border-top:1px dashed #d5deea;margin-top:3px;padding-top:3px}.o-tay-kem figure{flex:1}.o-tay-kem img{height:8mm;max-width:100%;object-fit:contain}.o-tay-kem figcaption{font-size:8.6px;line-height:1.2;color:#42526a}</style>';
/** Chèn ô tay nắm vào từng tờ bản vẽ, trên ô ký */
function inThem(b, html, bo) {
  const KY = '<div class="kt-ky">', phan = html.split(KY), oTay = bo.map((x) => o(b, x.boc_tach && x.boc_tach.pk));
  if (phan.length !== bo.length + 1 || !oTay.some(Boolean)) return html;
  return phan.map((p, i) => (i < bo.length ? p + oTay[i] + KY : p)).join('').replace('</head>', () => CSS + '</head>');
}
module.exports = { dat, anh, o, tomTat, inThem };
