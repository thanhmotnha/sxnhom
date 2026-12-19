/* Hình tay nắm trên bản vẽ: đặt đúng chỗ theo bộ phụ kiện, thay bằng ảnh khi xem / in. Ảnh THỬ 1 điểm, mã tự đặt. */
'use strict';
const { T, eq, ok, chay } = require('./khung-thu.js');
const TN = require('../server/lib/tay-nam.js');
const D = require('../server/lib/don.js');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const B = {
  hang: 'Hãng thử',
  anh: { dung: PNG, nam: PNG, keo: PNG, op: PNG, to: PNG, 'to-keo': PNG, le: PNG },
  tay: { TN: { ten: 'Tay gạt thử', ve: 'dung', co: [40, 170], ngang: 'nam', anh: 'to' }, KE: { ten: 'Tay kéo thử', ve: 'keo', co: [30, 250], anh: 'to-keo' }, OP: { ten: 'Ốp thử', ve: 'op', co: [40, 80], anh: 'to' }, LA: { ten: 'Không có ảnh', ve: 'mat', co: [30, 200], anh: 'mat' } },
  kem: { BL12: ['le', 'Bản lề thử'], BL16: ['le', 'Bản lề thử'], CP: ['mat', 'Chốt thử'] },
  bo: [{ id: 'hat', dat: [['TN', 'duoi']] }, { id: 'q', dat: [['TN', 'khoa']] }, { id: 'l2', dat: [['KE', 'trai'], ['KE', 'phai']] }, { id: 'l4', dat: [['KE', 'trai'], ['KE', 'phai'], ['KE', 'giua'], ['OP', 'giua', 190]] }, { id: 'khong' }],
};
const TL = { s: 0.1, ox: 30, oy: 26 };
const CU = '<svg viewBox="0 0 360 300"><rect class="svg-canh" fill="#fff"/><rect x="1" y="1" width="3" height="11" rx="1" fill="#0f172a" stroke="#ffffff"/></svg>';
const lam = (v) => Math.round(v * 10) / 10;
const so = (s, t) => Number(s.match(new RegExp(' ' + t + '="([-\\d.]+)"'))[1]);
const tay = (id, nhom, o) => { const r = { svg: CU, nhom: nhom, o_mo: [].concat(o), ty_le: TL }; TN.dat(B, [].concat(o).map(() => id), r); return (r.svg.match(/<rect class="tay-nam"[^>]*>/g) || []).map((s) => ({ ten: s.match(/data-tay="([^"]+)"/)[1], lat: /data-lat/.test(s), x: lam((so(s, 'x') + so(s, 'width') / 2 - TL.ox) / TL.s), y: lam((so(s, 'y') + so(s, 'height') / 2 - TL.oy) / TL.s), w: Math.round(so(s, 'width') / TL.s), h: Math.round(so(s, 'height') / TL.s) })); };

T('cửa hất: một tay nằm ngang giữa cạnh dưới cánh', () => {
  eq(tay('hat', 'cua_so', { kieu: 'hat', canh: 1, x: 100, y: 200, rong: 800, cao: 900 }), [{ ten: 'nam', lat: false, x: 500, y: 1072.5, w: 170, h: 40 }]);
});
T('cửa quay 1 cánh: tay ở phía không có bản lề, quay vào trong kính', () => {
  eq(tay('q', 'cua_so', { kieu: 'quay', canh: 1, huong: 'trai', x: 0, y: 0, rong: 700, cao: 1200 }), [{ ten: 'dung', lat: true, x: 672.5, y: 600, w: 40, h: 170 }]);
  eq(tay('q', 'cua_so', { kieu: 'quay', canh: 1, huong: 'phai', x: 0, y: 0, rong: 700, cao: 1200 }).map((t) => [t.x, t.lat]), [[27.5, false]]);
});
T('cửa quay 2 và 4 cánh: chỉ cánh chính có tay, ở giữa bộ cửa', () => {
  [2, 4].forEach((n) => eq(tay('q', 'cua_di', { kieu: 'quay', canh: n, x: 0, y: 0, rong: 2800, cao: 2400 }).map((t) => [t.x, t.y]), [[1427.5, 1350]], n + ' cánh'));
});
T('tay gạt ngang: mặt ốp nằm trên đố cánh, cần gạt vươn vào kính', () => {
  const b = Object.assign({}, B, { tay: { TN: { ten: 'Gạt', ve: 'dung', co: [180, 240], lech: 70, anh: 'to' } } }), x = (o) => { const r = { svg: CU, nhom: 'cua_di', o_mo: [o], ty_le: TL }; TN.dat(b, ['q'], r); const s = r.svg.match(/<rect class="tay-nam"[^>]*>/)[0]; return lam((so(s, 'x') + so(s, 'width') / 2 - TL.ox) / TL.s); };
  const o = { kieu: 'quay', canh: 1, x: 0, y: 0, rong: 900, cao: 2200 };
  eq([x(Object.assign({ huong: 'phai' }, o)), x(Object.assign({ huong: 'trai' }, o))], [97.5, 802.5]);
});
T('cửa đi: tay cách đáy 1050 mm; cánh thấp thì ở giữa cánh', () => {
  eq(tay('l2', 'cua_di', { kieu: 'lua', canh: 2, x: 0, y: 0, rong: 3000, cao: 2700 }).map((t) => [t.x, t.y, t.lat]), [[27.5, 1650, false], [2972.5, 1650, true]]);
  eq(tay('l2', 'cua_di', { kieu: 'lua', canh: 2, x: 0, y: 0, rong: 3000, cao: 1600 })[0].y, 800);
  eq(tay('l2', 'cua_so', { kieu: 'lua', canh: 2, x: 0, y: 0, rong: 3000, cao: 2700 })[0].y, 1350, 'cửa sổ: giữa cánh');
});
T('lùa 4 cánh: hai biên và cánh giữa, ổ khoá nằm dưới tay giữa', () => {
  eq(tay('l4', 'cua_di', { kieu: 'lua', canh: 4, x: 0, y: 0, rong: 4000, cao: 2700 }).map((t) => [t.ten, t.x, t.y]), [['keo', 27.5, 1650], ['keo', 3972.5, 1650], ['keo', 2027.5, 1650], ['op', 2027.5, 1840]]);
});
T('xếp trượt: tay ở cánh cuối của dàn, chỗ khép lại', () => {
  const x = (trai) => tay('q', 'cua_di', { kieu: 'xep', canh: 4, trai: trai, x: 0, y: 0, rong: 2800, cao: 2400 }).map((t) => [t.x, t.lat])[0];
  eq([x(4), x(0), x(3)], [[2772.5, true], [27.5, false], [2127.5, false]]);
});
T('có tay theo bộ thì bỏ ký hiệu cũ; thiếu dữ liệu thì giữ nguyên hình', () => {
  const o = { kieu: 'quay', canh: 1, huong: 'trai', x: 0, y: 0, rong: 700, cao: 1200 }, chay1 = (ids, oo, b) => { const r = { svg: CU, nhom: 'cua_so', o_mo: oo, ty_le: TL }; TN.dat(b || B, ids, r); return r.svg; };
  eq((chay1(['q'], [o]).match(/#0f172a/g) || []).length, 1, 'chỉ còn tay mới');
  eq(chay1(['khong'], [o]), CU); eq(chay1(['q', ''], [o, o]), CU, 'một ô chưa có bộ thì giữ ký hiệu cũ cho cả bộ cửa'); eq(chay1([], []), CU); eq(chay1(['q'], [o], { bo: B.bo }), CU, 'bảng giá chưa có ảnh');
});
T('hình lưu vào đơn chỉ có khung tay nhỏ, qua được bước làm sạch; xem mới thay ảnh', () => {
  const r = { svg: CU, nhom: 'cua_di', o_mo: [{ kieu: 'lua', canh: 2, x: 0, y: 0, rong: 3000, cao: 2700 }], ty_le: TL }; TN.dat(B, ['l2'], r);
  const sach = D.lamSach({ bo: [{ ky_hieu: 'A', rong: 1, cao: 1, so_luong: 1, svg: r.svg, boc_tach: { nhom: [], kinh: [{ ten: 'K', rong: 1, cao: 1, sl: 1 }] } }] }).bo[0].svg;
  eq(sach, r.svg); ok(sach.indexOf('data:image') < 0);
  const a = TN.anh(B, sach);
  eq((a.match(/<image class="tay-nam" href="data:image\/png;base64,/g) || []).length, 2); ok(!/data-tay/.test(a)); ok(/<\/svg>$/.test(a));
  ok(/matrix\(-1 0 0 1 /.test(a), 'tay bên phải lật gương');
});
T('không có ảnh, ảnh sai kiểu, hoặc hình của tiện ích: giữ nguyên', () => {
  const k = '<svg><rect class="tay-nam" data-tay="mat" x="1" y="2" width="3" height="4"/></svg>';
  eq(TN.anh(B, k), k); eq(TN.anh(null, k), k); eq(TN.anh(B, CU), CU); eq(TN.anh(B, ''), ''); eq(TN.anh(B, undefined), '');
  const xau = k.replace('mat', 'x'); eq(TN.anh({ anh: { x: '"><script>' } }, xau), xau); eq(TN.anh(B, k.replace('mat', 'constructor')), k.replace('mat', 'constructor'));
});
T('ô tay nắm trên phiếu: ảnh lớn + phụ kiện chính, không mã, không giá', () => {
  const h = TN.o(B, [{ ma: 'KE', sl: 4 }, { ma: 'BL12', sl: 1 }, { ma: 'BL16', sl: 1 }, { ma: 'CP', sl: 2 }, { ma: 'QQ', sl: 1 }]);
  ok(/TAY NẮM HÃNG THỬ/.test(h)); ok(/Tay kéo thử/.test(h)); eq((h.match(/Bản lề thử/g) || []).length, 1, 'hai cỡ bản lề chỉ ghi một lần'); ok(!/Chốt thử/.test(h), 'không có ảnh thì bỏ');
  ok(!/BL12|KE"|QQ|\d{4,}₫/.test(h.replace(/base64,[^"]+/g, '')));
  eq(TN.o(B, [{ ma: 'QQ', sl: 1 }]), '', 'bộ không có tay thì không có ô'); eq(TN.o(null, []), '');
  eq(TN.o({ hang: '<b>', anh: B.anh, tay: { X: { ten: '<i>x', anh: 'to' } } }, [{ ma: 'X' }]).match(/<i>x|<b>/i), null, 'chữ được mã hoá');
});
T('dòng Phụ kiện trên phiếu: chỉ ghi tay nắm và phụ kiện chính', () => {
  eq(TN.tomTat(B, [{ ma: 'VIT', ten: 'Vít' }, { ma: 'KE' }, { ma: 'BL12' }, { ma: 'BL16' }]), 'Hãng thử: Tay kéo thử, bản lề thử'); eq(TN.tomTat(B, [{ ma: 'VIT' }]), ''); eq(TN.tomTat(null, [{ ma: 'KE' }]), '');
});
T('chèn ô tay nắm đúng tờ', () => {
  const KY = '<div class="kt-ky">', html = '<html><head></head><body><section>A' + KY + '</div></section><section>B' + KY + '</div></section></body></html>';
  const r = TN.inThem(B, html, [{ boc_tach: { pk: [] } }, { boc_tach: { pk: [{ ma: 'KE' }] } }]), to = r.split('<section>');
  ok(!/o-tay/.test(to[1])); ok(/B<div class="o-tay">/.test(to[2])); ok(/<style>[^<]*\.o-tay/.test(to[0]));
  eq(TN.inThem(null, html, [{}, {}]), html); eq(TN.inThem(B, html, [{ boc_tach: { pk: [] } }, {}]), html);
});
chay('tay nắm');
