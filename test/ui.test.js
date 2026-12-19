/* Thử bảng điều khiển trên trang giả lập bằng trình duyệt thật (Playwright + Chromium). */
const path = require('path');
const { chromium } = require('playwright');
const { T, eq, ok, co, chay } = require('./khung-thu.js');
const TRANG = 'file://' + path.resolve(__dirname, '../tools/trang-gia-lap.html');
let br;
const mo = async (tuy) => {
  tuy = tuy || {};
  const cx = await br.newContext({ viewport: { width: tuy.rong || 1900, height: tuy.cao || 1000 } });
  const pg = await cx.newPage();
  pg.setDefaultTimeout(10000);
  pg.loi = [];
  pg.on('pageerror', (e) => pg.loi.push(e.message));
  await pg.goto(TRANG + (tuy.q || ''));
  await pg.waitForTimeout(250);
  const h = pg.locator('#mnwd-host');
  if (!tuy.dong) { await h.locator('button.mo').click(); await pg.waitForTimeout(150); }
  pg.h = h;
  pg.go = async (sel, v) => { await h.locator(sel).fill(String(v)); };
  pg.bam = async (ten, trong) => { await (trong ? h.locator(trong) : h).getByRole('button', { name: ten, exact: true }).first().click(); };
  pg.the = async (t) => { await h.locator('.the button[data-the="' + t + '"]').click(); await pg.waitForTimeout(80); };
  pg.K = (f) => pg.evaluate(f);
  pg.o = (i) => h.locator('.cot-trai input[type=text]').nth(i); // 0 rộng, 1 cao
  return pg;
};
const O = { rong: 0, cao: 1 };

T('Mở bảng, vẽ mẫu mặc định, đối chiếu khớp', async () => {
  const pg = await mo();
  ok(await pg.h.locator('.bang').isVisible(), 'bảng hiện');
  ok(!(await pg.h.locator('button.mo').isVisible()), 'nút mở ẩn khi bảng đang mở');
  await pg.o(O.rong).fill('1.600'); await pg.o(O.cao).fill('2700');
  ok(/Khung 1600 × 2700 · 3 cạnh · 2 ô · 2 cánh/.test(await pg.h.locator('.xem .mt').innerText()), 'xem trước cập nhật theo số gõ kiểu Việt', await pg.h.locator('.xem .mt').innerText());
  await pg.bam('Vẽ vào WindoorCraft');
  await pg.waitForTimeout(250);
  const kq = await pg.h.locator('.cot-phai .tb.tot').innerText();
  ok(/Đã vẽ .* 1600 × 2700 — 1 đố, 2 cánh, kính KINH 6\.38TS\. Đối chiếu với bản vẽ: khớp\./.test(kq), 'báo kết quả, nêu loại kính sẽ lưu', kq);
  eq(await pg.K(() => K.nk.lenh.filter((l) => !/^script/.test(l))), ['clear', 'khung door', 'do ngang 500', 'canh doi di'], 'lệnh xuống WindoorCraft');
  await pg.bam('Hoàn tác lần vẽ này');
  ok(await pg.K(() => webcc.shapeManager.isEmpty), 'hoàn tác → trống');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Gõ trong bảng không lọt xuống phím tắt của WindoorCraft', async () => {
  const pg = await mo();
  await pg.K(() => { window.__phim = []; document.addEventListener('keydown', (e) => window.__phim.push(e.key), true); });
  await pg.h.locator('input[placeholder="D1"]').click();
  await pg.keyboard.type('DS1F');
  eq(await pg.K(() => window.__phim), [], 'phím trong bảng bị chặn');
  eq(await pg.h.locator('input[placeholder="D1"]').inputValue(), 'DS1F', 'chữ vẫn vào ô');
  await pg.mouse.click(1500, 600);
  await pg.keyboard.press('f');
  eq(await pg.K(() => window.__phim), ['f'], 'phím ngoài bảng vẫn tới WindoorCraft');
  await pg.context().close();
});

T('Hỏi lại khi bản vẽ chưa lưu không phải do bảng vẽ', async () => {
  const pg = await mo();
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(200);
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(200);
  eq(await pg.h.locator('.cot-phai .tb.hoi').count(), 0, 'vẽ lại ngay trên bản vẽ của chính bảng → không hỏi');
  await pg.K(() => { webcc.shapeManager.addMullion(new K.Line(new K.Pt(700, 1500), new K.Vec(0, 1))); }); // người dùng sửa tay
  await pg.bam('Vẽ vào WindoorCraft');
  ok(/chưa lưu.*sẽ bị xoá/.test(await pg.h.locator('.cot-phai .tb.hoi').innerText()), 'bản vẽ đã bị sửa tay → hỏi');
  const truoc = await pg.K(() => webcc.shapeManager.serialize());
  await pg.bam('Thôi');
  eq(await pg.K(() => webcc.shapeManager.serialize()), truoc, 'Thôi → giữ nguyên');
  await pg.bam('Vẽ vào WindoorCraft'); await pg.bam('Xoá và vẽ'); await pg.waitForTimeout(200);
  ok((await pg.K(() => webcc.shapeManager.serialize())) !== truoc, 'Xoá và vẽ → vẽ lại');
  await pg.context().close();
});

T('Đang mở bộ đã lưu: vẽ bộ mới hoặc vẽ đè', async () => {
  const pg = await mo();
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(200);
  await pg.locator('#nut-luu').click(); await pg.waitForTimeout(1500); // thanh trạng thái đọc lại mỗi 1,2 giây
  const q1 = await pg.K(() => K.draw.$route.query);
  ok(q1.order_id && q1.contract_id, 'đã lưu, có mã bộ');
  ok(/đã lưu/.test(await pg.h.locator('.chan .chu').innerText()), 'thanh trạng thái báo đã lưu', await pg.h.locator('.chan .chu').innerText());
  await pg.bam('Vẽ vào WindoorCraft');
  ok(/đã lưu trong đơn #/.test(await pg.h.locator('.cot-phai .tb.hoi').innerText()), 'hỏi 3 lựa chọn');
  await pg.bam('Vẽ đè lên bộ đang mở'); await pg.waitForTimeout(250);
  eq((await pg.K(() => K.draw.$route.query)).order_id, q1.order_id, 'vẽ đè giữ mã bộ');
  await pg.bam('Vẽ vào WindoorCraft'); await pg.bam('Vẽ bộ mới, thêm vào đơn này'); await pg.waitForTimeout(300);
  const q2 = await pg.K(() => K.draw.$route.query);
  eq([q2.order_id, q2.contract_id], [undefined, q1.contract_id], 'vẽ bộ mới: bỏ mã bộ, giữ đơn');
  await pg.context().close();
});

T('Chọn mẫu, đổi cấu tạo, ô chờ, cảnh báo', async () => {
  const pg = await mo();
  await pg.bam('Cửa sổ', '.nhom');
  await pg.h.locator('.mau[data-ma="S2L"]').click();
  ok(/Cửa sổ lùa 2 cánh/.test(await pg.h.locator('.xem .mt').innerText()), 'mẫu S2L');
  eq([await pg.o(O.rong).inputValue(), await pg.o(O.cao).inputValue()], ['1400', '1200'], 'kích thước mặc định của mẫu');
  ok(await pg.h.locator('.cot-trai .hang:has(> label:text-is("Phần chính")) input').nth(1).isVisible(), 'ô số cánh hiện với kiểu lùa');
  await pg.o(O.rong).fill('3400');
  ok(/Cánh lùa phần chính rộng khoảng \d+ > 1500/.test(await pg.h.locator('.cot-phai .tb.cb').innerText()), 'cảnh báo cánh quá rộng');
  await pg.bam('Ô chờ');
  ok(/trừ khe 10 \(rộng\), 10 \(cao\) → khung 3390 × 1190/.test(await pg.h.locator('.cot-trai .nho2', { hasText: 'trừ khe' }).first().innerText()), 'ô chờ trừ khe', await pg.h.locator('.cot-trai .nho2').allInnerTexts());
  await pg.o(O.cao).fill('');
  ok(/Chưa nhập chiều cao/.test(await pg.h.locator('.cot-phai .tb.loi').innerText()), 'thiếu cao → lỗi');
  ok(await pg.h.getByRole('button', { name: 'Vẽ vào WindoorCraft' }).isDisabled(), 'nút vẽ khoá khi lỗi');
  await pg.context().close();
});

T('Danh sách: thêm từ form, ký hiệu tự tăng, lưu qua lần tải lại', async () => {
  const pg = await mo();
  await pg.h.locator('input[placeholder="D1"]').fill('D01');
  await pg.bam('+ Danh sách'); await pg.bam('+ Danh sách');
  eq(await pg.h.locator('input[placeholder="D1"]').inputValue(), 'D03', 'ký hiệu tự tăng D01 → D02 → D03');
  eq(await pg.h.locator('.the button[data-the="ds"]').innerText(), 'Danh sách · 2/2', 'đếm trên thẻ');
  await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click(); await pg.the('ds');
  eq(await pg.h.locator('section[data-s="ds"] tbody tr').count(), 2, 'tải lại trang vẫn còn 2 dòng');
  eq(await pg.h.locator('section[data-s="ds"] tbody tr td:first-child b').allInnerTexts(), ['D01', 'D02'], 'đúng ký hiệu');
  await pg.context().close();
});

T('Dán từ Excel → vẽ và lưu cả danh sách vào một đơn', async () => {
  const pg = await mo();
  await pg.the('cd');
  await pg.h.locator('section[data-s="cd"] .hang:has(b:text-is("D2QT")) select').selectOption('151076');
  await pg.the('ds');
  await pg.bam('📋 Dán từ Zalo / Excel');
  await pg.h.locator('section[data-s="ds"] textarea').fill('Ký hiệu\tMẫu\tRộng\tCao\tSL\tÔ thoáng\tVị trí\nD1\tD2QT\t1600\t2700\t2\t550\tPhòng khách\nS1\tS2L\t1400\t1200\t4\t\tPhòng ngủ\nS2\tkiểu lạ\t800\t1000\t1\nX\tV1\t\t500');
  ok(/Nhận 3 dòng \(7 bộ cửa\), 1 dòng chưa rõ mẫu.*Bỏ qua 1 dòng: dòng 5 \(thiếu rộng hoặc cao\)/.test(await pg.h.locator('.tb.hoi .nho2').innerText()), 'báo kết quả đọc', await pg.h.locator('.tb.hoi .nho2').innerText());
  await pg.bam('Thêm vào danh sách');
  eq(await pg.h.locator('section[data-s="ds"] tbody tr').count(), 3, '3 dòng');
  ok(await pg.h.getByRole('button', { name: 'Vẽ và lưu cả 2 dòng vào một đơn hàng' }).isVisible(), 'dòng chưa chọn mẫu không tính');
  await pg.h.locator('section[data-s="ds"] tbody select').selectOption('S1H');
  await pg.bam('Vẽ và lưu cả 3 dòng vào một đơn hàng');
  const hoi = await pg.h.locator('section[data-s="ds"] .tb.hoi').innerText();
  ok(/1 dòng — XINGFA-55 Cửa đi mở quay/.test(hoi) && /2 dòng chưa gán hệ nhôm/.test(hoi) && /đơn hàng mới/.test(hoi), 'tóm tắt trước khi chạy: hệ nhôm, dòng chưa gán, đơn mới', hoi);
  await pg.bam('Bắt đầu');
  await pg.h.locator('section[data-s="ds"] .tb.tot').waitFor({ timeout: 15000 });
  const luu = await pg.K(() => K.da_luu.map((x) => [x.ma_don, x.ky_hieu, x.so_luong, x.vi_tri, x.he_nhom, JSON.parse(x.ban_ve).sm[0].fenes.map((f) => f.type).join()]));
  eq(luu.map((x) => x.slice(1)), [['D1', 2, 'Phòng khách', 151076, 'DoubleSash'], ['S1', 4, 'Phòng ngủ', 151076, 'Slide'], ['S2', 1, '', 151076, 'Sash']], '3 bộ đã lưu đúng ký hiệu, số lượng, vị trí');
  ok(luu[0][0] === luu[1][0] && luu[1][0] === luu[2][0], 'cùng một đơn hàng');
  eq(await pg.K(() => JSON.parse(K.da_luu[0].ban_ve).sm[0].do_[0].y), 550, 'ô thoáng lấy theo cột Ô thoáng');
  eq(await pg.h.locator('section[data-s="ds"] .tt').allInnerTexts(), ['Đã lưu', 'Đã lưu', 'Đã lưu'], 'trạng thái từng dòng');
  ok(/Đã vẽ và lưu 3 \/ 3 dòng vào đơn hàng #\d+/.test(await pg.h.locator('section[data-s="ds"] .tb.tot').innerText()), 'tổng kết');
  // đi tiếp sau khi lưu: trang In (thẻ mới), Tối ưu cắt, trang đơn hàng
  await pg.K(() => { window.__mo = []; window.open = (dc, dich) => { window.__mo.push([dc, dich]); return null; }; });
  await pg.bam('In báo giá · bản vẽ');
  const mo_ = await pg.K(() => window.__mo);
  const bo = await pg.K(() => K.da_luu.map((x) => x.ma_bo));
  ok(mo_.length === 1 && mo_[0][1] === '_blank' && mo_[0][0].indexOf('/printer?contract_id=' + luu[0][0] + '&order_id=' + bo.join(',') + '&company_id=31&lang=vi-VN&son_account_type=2&user_id=7001') >= 0, 'In: mở trang In của WindoorCraft ở thẻ mới, đủ 3 bộ', mo_);
  eq(await pg.K(() => K.draw.$route.name), 'draw', 'In không rời trang Thiết kế');
  await pg.bam('Tối ưu cắt');
  eq(await pg.K(() => [K.draw.$route.name, K.draw.$route.query]), ['orders.cutOptimizer', { contract_ids: luu[0][0], count: 7 }], 'Tối ưu cắt: đúng trang, đúng đơn, tổng 7 bộ');
  await pg.bam('Mở đơn hàng #' + luu[0][0]);
  eq(await pg.K(() => K.router.nk[K.router.nk.length - 1]), 'orders.group-detail', 'mở trang đơn hàng');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Kính: gõ ở form có gợi ý theo hệ đang mở, sai tên thì cảnh báo; dán cột Kính rồi lưu đúng từng bộ', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  const o_kinh = pg.h.locator('input[list="mnwd-ds-kinh"]');
  eq(await pg.h.locator('#mnwd-ds-kinh option').evaluateAll((ds) => ds.map((o) => o.value)), ['KINH 6.38TS', 'KINH 8.38TS', 'KINH HOP 19MM'], 'gợi ý lấy theo danh mục kính của hệ đang mở');
  await o_kinh.fill('kinh la');
  ok(/không có loại kính "kinh la"/.test(await pg.h.locator('.cot-phai .tb.cb').innerText()), 'tên không có trong danh mục → cảnh báo ngay');
  await o_kinh.fill('kinh 8.38ts');
  eq(await pg.h.locator('.cot-phai .tb.cb', { hasText: 'không có loại kính' }).count(), 0, 'gõ thường vẫn nhận, hết cảnh báo kính');
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(250);
  ok(/kính KINH 8\.38TS\. Đối chiếu với bản vẽ: khớp/.test(await pg.h.locator('.cot-phai .tb.tot').innerText()), 'vẽ xong báo đúng loại kính', await pg.h.locator('.cot-phai .tb').first().innerText());
  eq(await pg.K(() => [K.oi.order_info.guigelabel, webcc.shapeManager.shapem[0].kinh]), ['KINH 8.38TS', 'KINH 8.38TS'], 'ô Kính của WindoorCraft và bản vẽ cùng đổi');
  await pg.the('ds');
  await pg.bam('📋 Dán từ Zalo / Excel');
  await pg.h.locator('section[data-s="ds"] textarea').fill('Ký hiệu;Mẫu;Rộng;Cao;SL;Kính\nS1;S2Q;1200;1400;1;KINH HOP 19MM\nS2;S2Q;1200;1400;1;\nS3;S2Q;1200;1400;1;kính tự chế');
  await pg.bam('Thêm vào danh sách');
  ok(/KINH HOP 19MM/.test(await pg.h.locator('section[data-s="ds"] tbody tr').first().innerText()), 'dòng có ghi kính hiện tên kính');
  await pg.bam('Vẽ và lưu cả 3 dòng vào một đơn hàng');
  ok(/Kính: 2 dòng ghi loại kính riêng, 1 dòng còn lại dùng loại mặc định/.test(await pg.h.locator('section[data-s="ds"] .tb.hoi').innerText()), 'tóm tắt nêu kính', await pg.h.locator('section[data-s="ds"] .tb.hoi').innerText());
  await pg.bam('Xoá và vẽ').catch(() => {});
  await pg.bam('Bắt đầu');
  await pg.h.locator('section[data-s="ds"] .tb.loi').waitFor({ timeout: 15000 });
  eq(await pg.K(() => K.da_luu.map((x) => [x.ky_hieu, x.kinh, x.kinh_ban_ve])), [['S1', 'KINH HOP 19MM', 'KINH HOP 19MM'], ['S2', 'KINH 6.38TS', 'KINH 6.38TS']], 'S1 kính hộp, S2 không ghi → về mặc định (không dính kính của S1)');
  ok(/Dừng ở S3[\s\S]*không có loại kính "kính tự chế"/.test(await pg.h.locator('section[data-s="ds"] .tb.loi').innerText()), 'S3 sai tên kính → dừng, chưa lưu', await pg.h.locator('section[data-s="ds"] .tb.loi').innerText());
  eq(await pg.h.locator('section[data-s="ds"] .tt').allInnerTexts(), ['Đã lưu', 'Đã lưu', 'Lỗi'], 'trạng thái từng dòng');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Bảng hệ nhôm theo mẫu đổi → ô Hệ nhôm của form lấy theo', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  const o_he = pg.h.locator('.cot-trai .hang:has(> label:text-is("Loại thanh")) select');
  eq(await o_he.inputValue(), '', 'lúc đầu: giữ hệ đang chọn');
  await pg.the('cd');
  await pg.bam('Điền gợi ý cho mẫu còn trống');
  await pg.the('ve');
  eq(await o_he.inputValue(), '151076', 'điền gợi ý xong, form đang ở mẫu D2QT → lấy hệ cửa đi');
  await pg.the('cd');
  await pg.h.locator('section[data-s="cd"] .hang:has(b:text-is("D2QT")) select').selectOption('155849');
  await pg.the('ve');
  eq(await o_he.inputValue(), '155849', 'đổi tay trong bảng → form theo');
  await pg.bam('đổi loại'); await o_he.selectOption('71881'); // người dùng tự chọn hệ khác ngay trên form
  await pg.the('cd');
  await pg.bam('Điền gợi ý cho mẫu còn trống');
  await pg.the('ve');
  eq(await o_he.inputValue(), '71881', 'điền gợi ý lần nữa không đè lựa chọn trên form');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Tự chia ô: bật từ mẫu đang có, bấm ô trên hình, chia, đổi kiểu, nhập kích thước, vẽ, lưu thành mẫu xưởng', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.bam('Tự chia ô');
  eq(await pg.h.locator('.xem svg rect[data-o]').count(), 2, 'mẫu D2QT đổi sang tự chia: giữ đủ 2 ô (ô thoáng + ô 2 cánh)');
  ok(!(await pg.h.locator('.cot-trai .hang:has(> label:text-is("Phần chính"))').isVisible()), 'ẩn các ô nhập theo vùng');
  await pg.h.locator('.xem svg rect[data-o="0"]').click({ force: true });
  ok(/Đang chọn ô 1/.test(await pg.h.locator('.tudo').innerText()), 'bấm ô trên hình → chọn ô 1');
  await pg.bam('Chia đứng 3', '.tudo');
  eq(await pg.h.locator('.xem svg rect[data-o]').count(), 4, 'ô thoáng chia 3 → 4 ô');
  await pg.h.locator('.tudo select').selectOption('hat');
  await pg.h.locator('.xem svg rect[data-o="2"]').click({ force: true });
  await pg.h.locator('.tudo select').selectOption('fix');
  await pg.h.locator('.xem svg rect[data-o="0"]').click({ force: true });
  await pg.h.locator('.tudo input.so').fill('400'); await pg.h.locator('.tudo input.so').press('Enter');
  await pg.h.locator('.tudo input.so').blur();
  await pg.waitForTimeout(100);
  const cay = await pg.K(() => JSON.parse(localStorage.getItem('mnwd.form')).tu_do);
  eq([cay.chia, cay.phan[0].n.chia, cay.phan[0].n.phan[0].kt, cay.phan[0].n.phan[0].n.kieu, cay.phan[0].n.phan[2].n.kieu], ['ngang', 'dung', 400, 'hat', 'fix'], 'cây lưu đúng: ô thoáng chia 3, ô đầu rộng 400 kiểu hất, ô thứ 3 đổi lại fix', cay);
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(300);
  ok(/Đối chiếu với bản vẽ: khớp/.test(await pg.h.locator('.cot-phai .tb').first().innerText()), 'vẽ được, đối chiếu khớp', await pg.h.locator('.cot-phai .tb').first().innerText());
  ok((await pg.K(() => K.nk.lenh)).filter((l) => /^do /.test(l)).length === 3, '3 đố: 1 ngang + 2 đứng trong ô thoáng');
  await pg.bam('Lưu mẫu');
  await pg.h.locator('.cot-phai .tb.hoi input').first().fill('TX1');
  await pg.bam('Lưu mẫu', '.tb.hoi');
  await pg.bam('Cửa đi', '.nhom'); await pg.h.locator('.mau[data-ma="D2Q"]').click();
  ok(!(await pg.h.locator('.tudo').isVisible()), 'chọn mẫu sẵn → về Theo mẫu');
  await pg.bam('Mẫu của xưởng', '.nhom'); await pg.h.locator('.mau[data-ma="TX1"]').click();
  eq(await pg.h.locator('.xem svg rect[data-o]').count(), 4, 'mẫu xưởng TX1 giữ nguyên hình thái tự chia');
  eq(pg.loi, [], 'không lỗi script');
  await pg.screenshot({ path: '/tmp/claude-0/-home-claude/f67750d6-7096-54a7-9c14-4d44a6ad1bfa/scratchpad/tudo.png' });
  await pg.context().close();
});

T('Giá: vẽ xong hiện giá; tính giá cả danh sách không lưu; mở báo giá', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.bam('Vẽ vào WindoorCraft');
  await pg.h.locator('.gia b').first().waitFor({ timeout: 5000 });
  ok(/Giá theo WindoorCraft: [\d.]+ đ · 1 bộ · 3,78 m²/.test(await pg.h.locator('.gia').innerText()), 'giá hiện ngay dưới kết quả vẽ', await pg.h.locator('.gia').innerText());
  await pg.h.locator('input[placeholder="D1"]').fill('D1');
  await pg.bam('+ Danh sách');
  await pg.bam('Cửa sổ', '.nhom'); await pg.h.locator('.mau[data-ma="S2L"]').click();
  await pg.h.locator('.cot-trai input.so').nth(2).fill('2').catch(() => {});
  await pg.bam('+ Danh sách');
  await pg.the('ds');
  await pg.bam('Tính giá 2 dòng');
  ok(/Không lưu/.test(await pg.h.locator('section[data-s="ds"] .tb.hoi').innerText()), 'nói rõ không lưu');
  await pg.bam('Tính giá', 'section[data-s="ds"] .tb.hoi');
  await pg.h.locator('section[data-s="ds"] .tb.tot').waitFor({ timeout: 15000 });
  const cot = await pg.h.locator('section[data-s="ds"] tbody tr td:nth-child(5)').allInnerTexts();
  ok(cot.length === 2 && cot.every((x) => /^\d{1,3}(\.\d{3})+$/.test(x)), 'cột Thành tiền có số', cot);
  eq(await pg.K(() => K.da_luu.length), 0, 'không lưu gì vào WindoorCraft');
  eq(await pg.h.locator('section[data-s="ds"] .tt').allInnerTexts(), ['Chưa vẽ', 'Chưa vẽ'], 'trạng thái vẫn chưa lưu');
  ok(/Tổng 2 dòng có giá: [\d.]+ đ/.test(await pg.h.locator('.tong-gia:not(.sx)').innerText()), 'tổng cộng');
  ok(/Giá vốn [\d.]+ đ \([\d,]+ kg nhôm\) · lãi -?[\d.]+ đ \(-?[\d,]+%\)/.test(await pg.h.locator('.tong-gia:not(.sx)').innerText()), 'tổng có giá vốn, kg nhôm, lãi', await pg.h.locator('.tong-gia:not(.sx)').innerText());
  const lai0 = await pg.h.locator('section[data-s="ds"] tbody tr td:nth-child(6)').first().innerText();
  await pg.the('cd');
  const o_nhom = pg.h.locator('section[data-s="cd"] .hang:has(> label:text-is("Nhôm chung")) input');
  await o_nhom.fill('100000'); await o_nhom.press('Tab');
  ok(await pg.h.locator('section[data-s="cd"] b:text-is("XF-1")').count() === 1, 'bảng giá vốn hiện mã nhôm đã gặp');
  await pg.the('ds');
  const lai1 = await pg.h.locator('section[data-s="ds"] tbody tr td:nth-child(6)').first().innerText();
  ok(lai0 !== lai1 && /^-?[\d.]+ · -?[\d,]+%\*?$/.test(lai1), 'đặt giá nhôm 100.000 đ/kg → lãi tự tính lại, không cần vẽ lại', [lai0, lai1]);
  ok(/\*$/.test(lai1) && /phụ kiện .*tiện ích tính/.test(await pg.h.locator('section[data-s="ds"] tbody tr td:nth-child(6)').first().getAttribute('title')), 'WindoorCraft giả lập không khai phụ kiện → cột Lãi có dấu * và ghi rõ phụ kiện do tiện ích tính');
  ok(/\* phụ kiện 2 dòng do tiện ích tính/.test(await pg.h.locator('.tong-gia:not(.sx)').innerText()), 'dòng tổng ghi chú phụ kiện tiện ích tính');
  await pg.K(() => { window.__bg = null; window.open = (u) => { window.__bg = u; return {}; }; });
  await pg.bam('Báo giá', '.tong-gia');
  const html = await pg.K(async () => (await fetch(window.__bg)).text());
  ok(html && /BÁO GIÁ CỬA NHÔM KÍNH/.test(html) && (html.replace(/<script>[\s\S]*?<\/script>/g, '').match(/<svg/g) || []).length === 2 && /CTG WINDOWS &(?:amp;)? DOOR/.test(html) && /Ctgdoors\.vn/.test(html), 'trang báo giá có 2 dòng kèm hình + CTG WINDOWS & DOOR');
  eq(pg.loi, [], 'không lỗi script');
  await pg.setContent(html); await pg.waitForTimeout(200);
  await pg.screenshot({ path: '/tmp/claude-0/-home-claude/f67750d6-7096-54a7-9c14-4d44a6ad1bfa/scratchpad/baogia.png', fullPage: true });
  await pg.context().close();
});

T('Rời trang Thiết kế khi bản vẽ còn dở: hỏi trước', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.bam('+ Danh sách'); await pg.the('ds');
  await pg.bam('Vẽ và lưu cả 1 dòng vào một đơn hàng'); await pg.bam('Bắt đầu');
  await pg.h.locator('section[data-s="ds"] .tb.tot').waitFor({ timeout: 15000 });
  await pg.K(() => { webcc.shapeManager.addMullion(new K.Line(new K.Pt(700, 1500), new K.Vec(0, 1))); webcc.shapeManager._ban = true; }); // người dùng sửa tay sau khi lưu
  await pg.bam('Tối ưu cắt');
  ok(/chưa lưu.*sẽ mất khi rời trang Thiết kế/.test(await pg.h.locator('section[data-s="ds"] .tb.hoi').innerText()), 'hỏi trước khi rời trang');
  eq(await pg.K(() => K.draw.$route.name), 'draw', 'chưa rời trang');
  await pg.bam('Thôi');
  eq(await pg.K(() => K.draw.$route.name), 'draw', 'Thôi → ở lại');
  await pg.bam('Tối ưu cắt'); await pg.bam('Vẫn mở');
  eq(await pg.K(() => K.draw.$route.name), 'orders.cutOptimizer', 'Vẫn mở → sang trang tối ưu');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Hàng loạt gặp lỗi lưu: dừng ở dòng lỗi, không lưu bừa', async () => {
  const pg = await mo({ q: '?loi_luu=1' });
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.bam('+ Danh sách'); await pg.bam('+ Danh sách');
  await pg.the('ds');
  await pg.bam('Vẽ và lưu cả 2 dòng vào một đơn hàng'); await pg.bam('Bắt đầu');
  await pg.h.locator('section[data-s="ds"] .tb.loi').waitFor({ timeout: 15000 });
  ok(/Đã vẽ và lưu 0 \/ 2 dòng[\s\S]*WindoorCraft báo: Lưu thất bại/.test(await pg.h.locator('section[data-s="ds"] .tb.loi').innerText()), 'nêu lỗi của WindoorCraft', await pg.h.locator('section[data-s="ds"] .tb.loi').innerText());
  eq(await pg.h.locator('section[data-s="ds"] .tt').allInnerTexts(), ['Lỗi', 'Chưa vẽ'], 'dòng 1 lỗi, dòng 2 chưa đụng tới');
  eq(await pg.K(() => K.da_luu.length), 0, 'không có gì được lưu');
  await pg.context().close();
});

T('Vẽ từng dòng, tự bấm Lưu lại → dòng chuyển Đã lưu', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.bam('+ Danh sách'); await pg.the('ds');
  await pg.bam('Vẽ dòng kế'); await pg.waitForTimeout(300);
  eq(await pg.h.locator('section[data-s="ds"] .tt').allInnerTexts(), ['Đã vẽ'], 'đã vẽ');
  await pg.locator('#nut-luu').click();
  await pg.h.locator('section[data-s="ds"] .tt.da_luu').waitFor({ timeout: 5000 });
  eq(await pg.h.locator('section[data-s="ds"] .tt').allInnerTexts(), ['Đã lưu'], 'tự nhận biết đã lưu');
  await pg.context().close();
});

T('Chỉ chọn "Xingfa 55": loại thanh tự theo mẫu, vẽ đúng hệ', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  const dong = pg.h.locator('.cot-trai .hang:has(> label:text-is("Hệ nhôm")) select'), loai = pg.h.locator('.cot-trai .hang:has(> label:text-is("Loại thanh")) select');
  eq(await dong.locator('option').allInnerTexts(), ['Theo hệ đang mở trong WindoorCraft', 'Xingfa 55', 'Xingfa 93', 'Xingfa 63'], 'ô Hệ nhôm chỉ còn tên dòng');
  ok(!(await loai.isVisible()), 'danh mục dài được giấu');
  await dong.selectOption('Xingfa 55');
  eq(await loai.inputValue(), '151076', 'cửa đi 2 cánh → hệ cửa đi của dòng 55');
  ok(/Cửa đi mở quay - sử dụng đố chân cánh to 3304/.test(await pg.h.locator('.cot-trai').innerText()), 'ghi rõ loại đang dùng');
  const mau = async (nhom, ma) => { await pg.h.locator('.nhom button', { hasText: nhom }).first().click(); await pg.h.locator('[data-ma="' + ma + '"]').first().click(); return [await dong.inputValue(), await loai.inputValue()]; };
  eq([await mau('Cửa sổ', 'S2L'), await mau('Vách', 'V1'), await mau('Cửa đi', 'D4L')], [['Xingfa 55', '152612'], ['Xingfa 55', '155849'], ['Xingfa 93', '71881']], 'đổi mẫu: tự đổi loại; cửa đi lùa thì sang 93');
  await dong.selectOption('Xingfa 55');
  ok(/Xingfa 55 không có loại cho mẫu này/.test(await pg.h.locator('.cot-trai').innerText()), 'ép 55 cho cửa đi lùa → nói rõ'); eq(await dong.inputValue(), 'Xingfa 93');
  await mau('Cửa đi', 'D2QT'); await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(500);
  eq(await pg.K(() => K.oi.order_info.product_id), 151076, 'vẽ bằng hệ cửa đi 55');
  eq(pg.loi, [], 'không lỗi script'); await pg.context().close();
});

T('Hệ đã nhớ không có trong tài khoản đang mở: tự thay, báo rõ, vẫn vẽ được', async () => {
  const pg = await mo();
  await pg.K(() => { localStorage.clear(); localStorage.setItem('mnwd.caidat', JSON.stringify({ he_nhom_theo_mau: { D4LT: 156247, D2QT: 999001 } })); localStorage.setItem('mnwd.he_luu', JSON.stringify([{ id: 156247, nhom: 'XF-CLASS A115', ten: 'CLASS-A115 - CỬA LÙA 2 CÁNH- 4 CÁNH KHUNG ĐƠN' }, { id: 999001, nhom: 'XINGFA 55', ten: 'XINGFA-55 Cửa đi mở quay - sử dụng đố chân cánh to 3304' }])); });
  await pg.reload(); await pg.waitForTimeout(300); await pg.h.locator('button.mo').click();
  await pg.h.locator('[data-ma="D4LT"]').first().click();
  const loai = pg.h.locator('.cot-trai .hang:has(> label:text-is("Loại thanh")) select');
  eq(await loai.inputValue(), '71881', 'lùa A115 không có → lùa 93 của tài khoản này');
  await pg.h.locator('[data-ma="D2QT"]').first().click(); eq(await loai.inputValue(), '151076', 'mã khác nhưng cùng tên → đúng hệ đó');
  // danh mục đổi ngay trước khi vẽ (đúng lỗi "Tài khoản không có hệ nhôm mã…")
  await pg.h.locator('[data-ma="D4LT"]').first().click();
  await pg.K(() => { const ui = MNWD.ui; ui.f.he_nhom = 156247; ui.f.he_nhom_ten = 'CLASS-A115 - CỬA LÙA 2 CÁNH- 4 CÁNH KHUNG ĐƠN'; return ui.ve(ui.f); }); await pg.waitForTimeout(300);
  const tb = await pg.h.locator('.cot-phai').innerText(); ok(/Đã vẽ/.test(tb) && /không có hệ CLASS-A115.*nên vẽ bằng XINGFA-93/.test(tb) && !/Không vẽ được/.test(tb), 'vẽ được, có báo', tb.slice(0, 400));
  eq(pg.loi, [], 'không lỗi script'); await pg.context().close();
});

T('Mẫu của xưởng, sửa dòng, hệ nhôm nhớ theo mẫu, gợi ý', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.bam('đổi loại'); await pg.h.locator('.cot-trai .hang:has(> label:text-is("Loại thanh")) select').selectOption('151076');
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(400);
  eq(await pg.K(() => K.oi.order_info.product_id), 151076, 'vẽ bằng hệ đã chọn');
  eq(await pg.K(() => JSON.parse(localStorage.getItem('mnwd.caidat')).he_nhom_theo_mau.D2QT), 151076, 'nhớ hệ nhôm theo mẫu sau khi vẽ');
  await pg.bam('Lưu mẫu');
  await pg.h.locator('.cot-phai .tb.hoi input').first().fill('x1');
  await pg.bam('Lưu mẫu', '.tb.hoi');
  ok(/Đã lưu mẫu X1/.test(await pg.h.locator('.cot-phai .tb.tot').innerText()), 'lưu mẫu riêng');
  eq(await pg.h.locator('.nhom button').first().innerText(), 'Mẫu của xưởng', 'có nhóm Mẫu của xưởng');
  await pg.bam('+ Danh sách'); await pg.the('ds');
  await pg.bam('Sửa');
  await pg.o(O.rong).fill('1500');
  await pg.h.getByRole('button', { name: /Cập nhật dòng/ }).click();
  ok(/1500 × 2700/.test(await pg.h.locator('section[data-s="ds"] tbody tr').first().innerText()), 'sửa dòng rồi cập nhật');
  await pg.the('cd');
  await pg.bam('Điền gợi ý cho mẫu còn trống');
  const g = await pg.K(() => JSON.parse(localStorage.getItem('mnwd.caidat')).he_nhom_theo_mau);
  eq([g.D2QT, g.X1, g.D2Q, g.S2L, g.D2L, g.DX4, g.V1], [151076, 151076, 151076, 152612, 71881, 71888, 155849], 'gợi ý theo tên hệ nhôm, giữ cái đã gán');
  ok(/phỏng đoán/.test(await pg.h.locator('section[data-s="cd"] .tb.cb').innerText()), 'nói rõ là phỏng đoán');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Màn hình hẹp: một cột, vẫn vẽ được; chưa mở trang vẽ thì báo', async () => {
  const pg = await mo({ rong: 1366, cao: 768 });
  ok(!(await pg.h.locator('.bang').getAttribute('class')).includes('haicot'), 'một cột ở 1366');
  const r = await pg.h.locator('.bang').boundingBox();
  ok(r.x + r.width <= 1366 && r.y + r.height <= 768, 'bảng nằm trong màn hình', r);
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(250);
  ok(!(await pg.K(() => webcc.shapeManager.isEmpty)), 'vẽ được');
  await pg.K(() => { K.draw.$route.name = 'home'; });
  await pg.waitForTimeout(1400);
  ok(/không phải trang Thiết kế/.test(await pg.h.locator('.chan .chu').innerText()), 'thanh trạng thái báo chưa ở trang vẽ', await pg.h.locator('.chan .chu').innerText());
  ok(await pg.h.getByRole('button', { name: 'Mở Thiết kế' }).isVisible(), 'có nút Mở Thiết kế');
  // nút mở bảng: luôn hiện ở cả trang chủ / đơn hàng, chỉ ẩn ở trang In
  await pg.bam('×'); await pg.waitForTimeout(1400);
  ok(await pg.h.locator('button.mo').isVisible(), 'đang ở trang chủ / đơn hàng → nút mở vẫn luôn hiện');
  await pg.K(() => { K.draw.$route.name = 'printer'; K.goc.$route = K.draw.$route; });
  await pg.waitForTimeout(1400);
  ok(!(await pg.h.locator('button.mo').isVisible()), 'trang In → ẩn nút mở');
  await pg.K(() => { K.draw.$route.name = 'draw'; K.goc.$route = K.draw.$route; });
  await pg.waitForTimeout(1400);
  ok(await pg.h.locator('button.mo').isVisible(), 'về trang Thiết kế → nút mở hiện lại');
  const b = await pg.h.locator('button.mo').boundingBox();
  ok(b.y < 40 && b.x > 130 && b.x + b.width < 330, 'nút nằm trên thanh trên cùng, cạnh logo', b);
  await pg.context().close();
});

T('Mở lại bộ đã lưu: thanh trạng thái vẫn ghi tên hệ nhôm', async () => {
  const pg = await mo();
  await pg.K(() => { K.oi.order_info.product_name = ''; }); // WindoorCraft để trống tên khi mở bộ đã lưu
  await pg.waitForTimeout(1400);
  ok(/XINGFA-55-Vách kính cố định/.test(await pg.h.locator('.chan .chu').innerText()), 'tra tên theo mã trong danh mục', await pg.h.locator('.chan .chu').innerText());
  await pg.context().close();
});

T('Nhân viên: khoá PIN ẩn giá vốn, lãi; mở lại bằng PIN', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.bam('Vẽ vào WindoorCraft');
  await pg.h.locator('.gia b').first().waitFor({ timeout: 5000 });
  ok(/Giá vốn/.test(await pg.h.locator('.gia').innerText()), 'chủ: thấy giá vốn');
  await pg.bam('+ Danh sách');
  await pg.h.locator('.dau button.khoa').click(); // chưa có PIN → sang Cài đặt
  ok(await pg.h.locator('section[data-s="cd"]').isVisible(), 'chưa có PIN → mở Cài đặt');
  await pg.h.locator('input[data-pin]').fill('12');
  await pg.bam('Đặt mã và khoá');
  ok(/4–8 chữ số/.test(await pg.h.locator('section[data-s="cd"]').innerText()), 'PIN ngắn bị từ chối');
  await pg.h.locator('input[data-pin]').fill('2468');
  await pg.bam('Đặt mã và khoá');
  eq(await pg.h.locator('.dau button.khoa').innerText(), '🔒');
  const cd = await pg.h.locator('section[data-s="cd"]').innerText();
  ok(!/Giá vốn \(tính lãi/i.test(cd) && /Mở khoá/.test(cd), 'ẩn bảng giá vốn, hiện ô mở khoá');
  ok(!/2468/.test(await pg.K(() => JSON.stringify(localStorage))), 'không lưu PIN dạng chữ');
  await pg.the('ds');
  const ths = await pg.h.locator('section[data-s="ds"] thead th').allInnerTexts();
  ok(ths.indexOf('Lãi') < 0, 'ẩn cột Lãi', ths);
  await pg.the('ve'); await pg.bam('Vẽ vào WindoorCraft');
  await pg.waitForTimeout(150);
  await pg.bam('Vẽ đè', '.cot-phai').catch(() => {});
  await pg.h.locator('.gia b').first().waitFor({ timeout: 5000 });
  ok(!/Giá vốn|lãi/.test(await pg.h.locator('.gia').innerText()), 'giá sau vẽ không có giá vốn', await pg.h.locator('.gia').innerText());
  await pg.h.locator('.dau button.khoa').click();
  await pg.h.locator('input[data-pin]').fill('1111'); await pg.bam('Mở khoá');
  ok(/Sai mã PIN/.test(await pg.h.locator('section[data-s="cd"]').innerText()), 'sai PIN');
  await pg.h.locator('input[data-pin]').fill('2468'); await pg.bam('Mở khoá');
  eq(await pg.h.locator('.dau button.khoa').innerText(), '🔓');
  ok(/Giá vốn \(tính lãi/i.test(await pg.h.locator('section[data-s="cd"]').innerText()), 'mở khoá → hiện lại');
  await pg.h.locator('.dau button.khoa').click(); // đã có PIN → khoá ngay
  eq(await pg.h.locator('.dau button.khoa').innerText(), '🔒', 'khoá nhanh bằng nút');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Sản xuất: bản vẽ SX tiếng Việt, file cắt Excel, gửi máy cắt — không lưu đơn', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.h.locator('input[placeholder="D1"]').fill('D1');
  await pg.bam('+ Danh sách');
  await pg.bam('Cửa sổ', '.nhom'); await pg.h.locator('.mau[data-ma="S2L"]').click();
  await pg.bam('+ Danh sách');
  await pg.the('ds');
  await pg.bam('File cắt Excel');
  ok(/2 dòng.*chưa có số bóc tách.*không lưu/is.test(await pg.h.locator('section[data-s="ds"] .tb.hoi').innerText()), 'hỏi trước khi vẽ để bóc tách');
  const [tai] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.bam('Vẽ từng dòng', 'section[data-s="ds"] .tb.hoi')]);
  ok(/^cat-nhom-.*\.xlsx$/.test(tai.suggestedFilename()), 'tên file', tai.suggestedFilename());
  const f = path.join(require('os').tmpdir(), 'mnwd-ui-cat-thu.xlsx');
  await tai.saveAs(f);
  let r = '';
  for (const py of ['python', 'python3']) {
    try { r = require('child_process').execFileSync(py, ['-c', "import zipfile,xml.etree.ElementTree as ET,sys;z=zipfile.ZipFile(sys.argv[1]);ns={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'};root=ET.fromstring(z.read('xl/worksheets/sheet1.xml'));rows=root.findall('.//s:row',ns);c2=rows[1].findall('s:c',ns);print(len(rows),''.join(c2[1].itertext()),'int' if c2[4].get('t')!='inlineStr' else 'str')", f], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); if (r) break; } catch (e) {}
  }
  ok(/^7 XF55-0\d (int|float)$/.test(r), 'Excel: 6 dòng cắt, chiều dài là số', r);
  eq(await pg.K(() => K.da_luu.length), 0, 'không lưu gì vào WindoorCraft');
  // bản vẽ SX: đã có bóc tách → mở ngay, có ảnh WindoorCraft
  await pg.K(() => { window.__bv = null; window.open = (u) => { window.__bv = u; return {}; }; });
  await pg.bam('Bản vẽ SX');
  const html = await pg.K(async () => (await fetch(window.__bv)).text());
  ok(/BẢN VẼ SẢN XUẤT/.test(html) && (html.match(/class="trang"/g) || []).length === 2 && (html.match(/<img src="data:image\/png/g) || []).length === 2 && /Khung bao/.test(html), 'bản vẽ 2 trang có hình + thanh nhôm');
  // gửi máy cắt
  let nhan = null;
  await pg.route('https://sxnhom.motnha.vn/api/don', async (rt) => { nhan = { h: rt.request().headers(), b: JSON.parse(rt.request().postData()) }; await rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, ma: 'C0001', moi: true, so_dong: 6, trang_thai: 'san_xuat', canh_bao: [] }) }); });
  await pg.bam('Gửi xưởng');
  await pg.h.locator('section[data-s="ds"] .tb.tot:has-text("Đã gửi")').waitFor({ timeout: 5000 });
  ok(nhan && nhan.b.bo.length === 2 && nhan.b.bo[0].boc_tach.nhom.length === 3 && !('anh' in nhan.b.bo[0]) && nhan.b.bo[0].gia && nhan.b.bo[0].gia.tong > 0, 'gửi số bóc tách + giá, không gửi ảnh');
  await pg.unroute('https://sxnhom.motnha.vn/api/don');
  await pg.route('https://sxnhom.motnha.vn/api/don', (rt) => rt.fulfill({ status: 401, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"ok":false,"loi":"Sai khoá"}' }));
  await pg.bam('Gửi xưởng');
  await pg.h.locator('section[data-s="ds"] .tb.loi').waitFor({ timeout: 5000 });
  ok(/Sai khoá/.test(await pg.h.locator('section[data-s="ds"] .tb.loi').innerText()), 'báo lỗi máy chủ');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Học công thức cắt: vẽ thử không lưu, lần sau bóc tách ngay; tính giá so khớp WindoorCraft; xem / xoá ở Cài đặt', async () => {
  const pg = await mo();
  await pg.K(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.h.locator('button.mo').click();
  await pg.h.locator('input[placeholder="D1"]').fill('D1');
  await pg.bam('+ Danh sách');
  await pg.bam('Cửa sổ', '.nhom'); await pg.h.locator('.mau[data-ma="S2L"]').click();
  await pg.bam('+ Danh sách');
  await pg.o(O.rong).fill('1700'); await pg.o(O.cao).fill('1300');
  await pg.bam('+ Danh sách');
  await pg.the('ds');
  await pg.bam('File cắt Excel');
  const hoi = await pg.h.locator('section[data-s="ds"] .tb.hoi').innerText();
  ok(/3 dòng.*chưa có số bóc tách.*vẽ thử 2 kiểu cửa.*không lưu/is.test(hoi), 'hỏi: 3 dòng, chỉ 2 kiểu cửa cần học', hoi);
  const ve0 = await pg.K(() => K.nk.lenh.filter((l) => l === 'clear').length);
  const [tai] = await Promise.all([pg.waitForEvent('download', { timeout: 30000 }), pg.bam('Học công thức', 'section[data-s="ds"] .tb.hoi')]);
  ok(/^cat-nhom-.*\.xlsx$/.test(tai.suggestedFilename()), 'học xong tự tải file cắt', tai.suggestedFilename());
  ok(/Đã học 2 \/ 2 kiểu cửa/.test(await pg.h.locator('section[data-s="ds"]').innerText()), 'báo đã học 2 kiểu');
  const so_ve = (await pg.K(() => K.nk.lenh.filter((l) => l === 'clear').length)) - ve0;
  ok(so_ve >= 12 && so_ve <= 16, 'mỗi kiểu vẽ thử 5–7 mẫu + 1 lần kiểm', so_ve);
  eq(await pg.K(() => K.da_luu.length), 0, 'không lưu gì vào WindoorCraft');
  eq(await pg.K(() => Object.keys(JSON.parse(localStorage.getItem('mnwd.congthuc')).ds).length), 2, 'cất 2 công thức trên máy');
  eq(await pg.K(() => MNWD.ui.boSanXuat().map((b) => b.boc_tach && b.boc_tach.nguon)), ['cong_thuc', 'cong_thuc', 'cong_thuc'], 'cả 3 dòng bóc tách bằng công thức');
  eq(await pg.K(() => { const b = MNWD.ui.boSanXuat()[2]; return [b.rong, b.boc_tach.nhom[0].dai, b.boc_tach.kinh[0].rong + '×' + b.boc_tach.kinh[0].cao]; }), [1700, 1700, '1610×1210'], 'số đúng kích thước dòng thật (khung R, kính R−90 × C−90)');
  // dòng mới cùng kiểu: không hỏi, không vẽ
  await pg.the('ve');
  await pg.o(O.rong).fill('1500'); await pg.o(O.cao).fill('1100');
  await pg.bam('+ Danh sách');
  await pg.the('ds');
  const ve1 = await pg.K(() => K.nk.lenh.filter((l) => l === 'clear').length);
  const [tai2] = await Promise.all([pg.waitForEvent('download', { timeout: 10000 }), pg.bam('File cắt Excel')]);
  ok(/\.xlsx$/.test(tai2.suggestedFilename()), 'tải ngay');
  eq((await pg.K(() => K.nk.lenh.filter((l) => l === 'clear').length)) - ve1, 0, 'không vẽ gì thêm');
  // tính giá: chạy song song, so công thức với WindoorCraft
  await pg.bam('Tính giá 4 dòng');
  await pg.bam('Tính giá', 'section[data-s="ds"] .tb.hoi');
  await pg.h.locator('section[data-s="ds"] .tb.tot').waitFor({ timeout: 20000 });
  ok(/Công thức riêng: 4 \/ 4 dòng khớp WindoorCraft/.test(await pg.h.locator('section[data-s="ds"] .tb.tot').innerText()), 'so khớp cả 4 dòng', await pg.h.locator('section[data-s="ds"] .tb.tot').innerText());
  // Cài đặt: xem, xoá
  await pg.the('cd');
  ok(/Đã học 2 kiểu cửa/.test(await pg.h.locator('section[data-s="cd"]').innerText()), 'Cài đặt: đã học 2');
  await pg.K(() => { window.__bv = null; window.open = (u) => { window.__bv = u; return {}; }; });
  await pg.bam('In bảng');
  const bang = await pg.K(async () => (await fetch(window.__bv)).text());
  ok(/Bảng công thức cắt/.test(bang) && /R − 90/.test(bang) && /☐ Duyệt/.test(bang), 'bảng công thức để duyệt');
  await pg.h.locator('section[data-s="cd"] details summary:text-is("Các kiểu cửa đã học")').click();
  await pg.h.locator('section[data-s="cd"] details button.nguy').first().click();
  ok(/Đã học 1 kiểu cửa/.test(await pg.h.locator('section[data-s="cd"]').innerText()), 'xoá 1 → còn 1');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Thẻ Danh sách tự mở rộng để thấy đủ cột, không tràn khỏi màn hình', async () => {
  const pg = await mo({ rong: 1366, cao: 768 });
  const rong = () => pg.K(() => Math.round(document.querySelector('#mnwd-host').shadowRoot.querySelector('.bang').getBoundingClientRect().width));
  const phai = () => pg.K(() => Math.round(document.querySelector('#mnwd-host').shadowRoot.querySelector('.bang').getBoundingClientRect().right));
  eq(await rong(), 436, 'Vẽ nhanh: bảng hẹp');
  await pg.the('ds');
  eq(await rong(), 880, 'Danh sách: tự rộng 880');
  ok(await phai() <= 1366, 'không tràn khỏi màn hình');
  await pg.h.locator('.dau button[title="Đổi bảng hẹp / rộng"]').click();
  eq(await rong(), 436, 'nút ◫ trên thẻ Danh sách thu hẹp lại');
  await pg.h.locator('.dau button[title="Đổi bảng hẹp / rộng"]').click();
  await pg.the('ve');
  eq(await rong(), 436, 'về Vẽ nhanh: hẹp như cũ');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Danh sách gọn: việc ít dùng nằm trong menu Khác, giấy tờ chia 3 hàng', async () => {
  const pg = await mo({ rong: 1366, cao: 900 });
  await pg.bam('+ Danh sách'); await pg.bam('+ Danh sách');
  await pg.the('ds');
  const sr = (f) => pg.K(f);
  eq(await sr(() => Array.from(document.querySelector('#mnwd-host').shadowRoot.querySelectorAll('section[data-s="ds"] > .viec')[0].children).filter((x) => x.tagName === 'BUTTON').map((b) => b.textContent).filter((t) => !/^↩ Hoàn tác/.test(t))),
    ['+ Thêm loạt cửa', '📋 Dán từ Zalo / Excel', '🏠 Combo mẫu', '🔄 Đồng bộ từ Windoor'], 'hàng trên chỉ còn 4 nút thêm cửa (+ Hoàn tác khi có)');
  ok(!(await pg.h.getByRole('button', { name: 'Xoá hết', exact: true }).isVisible()), 'Xoá hết ẩn trong menu');
  await pg.h.locator('.menu-ds > summary').click();
  ok(await pg.h.getByRole('button', { name: 'Xoá hết', exact: true }).isVisible(), 'mở menu Khác thấy Xoá hết');
  ok(await pg.h.getByRole('button', { name: 'Xuất CSV', exact: true }).isVisible() && await pg.h.getByRole('button', { name: '⚙️ Đổi đồng loạt', exact: true }).isVisible(), 'menu có Xuất CSV, Đổi đồng loạt');
  await pg.bam('Xoá hết');
  ok(await pg.h.locator('section[data-s="ds"] .tb.hoi').filter({ hasText: 'Xoá cả' }).isVisible(), 'bấm Xoá hết vẫn hỏi lại trước khi xoá');
  eq(await sr(() => document.querySelector('#mnwd-host').shadowRoot.querySelector('.menu-ds').open), false, 'menu tự đóng sau khi chọn');
  eq(await sr(() => MNWD.ui.ds.length), 2, 'chưa xoá khi chưa xác nhận');
  eq(await sr(() => Array.from(document.querySelector('#mnwd-host').shadowRoot.querySelectorAll('.nhom-sx-hang .nhan-sx')).map((b) => b.textContent)), ['💼 Khách', '📋 Công trình', '🏭 Xưởng'], 'giấy tờ chia 3 hàng: Khách, Công trình, Xưởng');
  eq(await sr(() => document.querySelector('#mnwd-host').shadowRoot.querySelectorAll('.nhom-sx-hang button').length), 16, 'đủ 16 loại giấy tờ');
  eq(await pg.h.getByRole('button', { name: /Vẽ & lưu ngay cả loạt/ }).count(), 0, 'bỏ nút lưu cả loạt thứ ba (đã có trên thanh đơn WindoorCraft)');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Kính hộp nan hoa khi hệ nhôm chỉ có KINH HOP 19MM: vẫn vẽ, tính giá được, có bù giá kính', async () => {
  const pg = await mo();
  const o_kinh = pg.h.locator('input[list="mnwd-ds-kinh"]');
  await o_kinh.fill('Kính hộp nan hoa 5-9-5mm');
  ok(/vẽ bằng "KINH HOP 19MM" \(cùng độ dày/.test(await pg.h.locator('.cot-phai .tb.cb').innerText()), 'báo trước sẽ vẽ bằng KINH HOP 19MM, không chặn');
  await pg.bam('Vẽ vào WindoorCraft'); await pg.waitForTimeout(300);
  eq(await pg.K(() => K.oi.order_info.guigelabel), 'KINH HOP 19MM', 'đã vẽ, ô Kính WindoorCraft là KINH HOP 19MM');
  await pg.h.locator('.cot-phai .gia details.ct-gia').waitFor({ timeout: 5000 });
  ok(/Bù giá kính Kính hộp nan hoa 5-9-5mm/.test(await pg.h.locator('.cot-phai .gia details.ct-gia').evaluate((el) => el.textContent)), 'giá sau khi vẽ có dòng bù giá kính nan hoa');
  // Danh sách: tính giá cả loạt không còn báo thiếu kính cho loại cùng độ dày
  await pg.the('ds');
  await pg.bam('📋 Dán từ Zalo / Excel');
  await pg.h.locator('section[data-s="ds"] textarea').fill('Ký hiệu;Mẫu;Rộng;Cao;SL;Kính\nS1;S2Q;1200;1400;1;Kính hộp nan hoa 5-9-5mm\nS2;S2Q;1200;1400;1;Kính hộp 5-9-5mm\nS3;S2Q;1200;1400;1;Kính hộp 16mm (5-6-5)');
  await pg.bam('Thêm vào danh sách');
  await pg.bam('Tính giá 3 dòng');
  await pg.bam('Tính giá', 'section[data-s="ds"] .tb.hoi');
  for (let i = 0; i < 100 && await pg.K(() => !!MNWD.ui.lo); i++) await pg.waitForTimeout(150);
  const g = await pg.K(() => MNWD.ui.ds.map((d) => [d.cau_hinh.ky_hieu, !!(d.gia && !d.gia.uoc_tinh), d.gia && d.gia.bu_kinh ? d.gia.bu_kinh.ban > 0 : false]));
  eq(g, [['S1', true, true], ['S2', true, false], ['S3', false, false]], 'S1 nan hoa có giá WindoorCraft + bù; S2 kính hộp trơn không bù; S3 kính hộp 16mm (hệ chưa có độ dày này) chưa tính được');
  const tb = await pg.h.locator('section[data-s="ds"] .tb').first().innerText();
  ok(/Kính hộp 16mm \(5-6-5\)/.test(tb) && !/Kính hộp nan hoa/.test(tb), 'chỉ còn báo thiếu kính hộp 16mm', tb);
  const [s1, s2] = await pg.K(() => MNWD.ui.ds.slice(0, 2).map((d) => d.gia.tong));
  ok(s1 > s2, 'cùng kích thước: kính hộp nan hoa đắt hơn kính hộp trơn', [s1, s2]);
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Cài đặt: sửa bảng giá nhôm / phụ kiện / kính → ô hiện số mới, báo đã lưu, F5 vẫn còn', async () => {
  const pg = await mo();
  await pg.the('cd');
  await pg.K(() => document.querySelector('#mnwd-host').shadowRoot.querySelectorAll('section[data-s="cd"] details').forEach((d) => { d.open = true; }));
  const o = [pg.h.locator('.cd-luoi-he input.so').nth(0), pg.h.locator('.cd-luoi-pk input.so').nth(0), pg.h.locator('details.cd-kinh input.so').nth(0)];
  const moi = ['120000', '999000', '222000'];
  for (let i = 0; i < 3; i++) { await o[i].fill(moi[i]); await o[i].press('Tab'); }
  eq(await Promise.all(o.map((x) => x.inputValue())), moi, 'ô giữ số vừa gõ (trước đây nhảy về số cũ)');
  ok(await o[2].evaluate((el) => el.classList.contains('da-luu')), 'ô chớp xanh: đã lưu');
  const kho = await pg.K(() => JSON.parse(localStorage.getItem('mnwd.caidat')).gia_von);
  eq([kho.theo_he['XF55-DI'].gia_von_kg, kho.theo_kinh.K638.gia_von_m2], [120000, 222000], 'đã ghi vào trình duyệt');
  await o[0].fill('121000'); await o[0].press('Tab');
  eq(await pg.K(() => JSON.parse(localStorage.getItem('mnwd.caidat')).gia_von.theo_he['XF55-DI']), { gia_von_kg: 121000 }, 'sửa lần 2 cùng ô vẫn lưu');
  await pg.reload(); await pg.waitForTimeout(250);
  await pg.h.locator('button.mo').click(); await pg.waitForTimeout(100);
  await pg.the('cd');
  await pg.K(() => document.querySelector('#mnwd-host').shadowRoot.querySelectorAll('section[data-s="cd"] details').forEach((d) => { d.open = true; }));
  eq(await Promise.all(o.map((x) => x.inputValue())), ['121000', '999000', '222000'], 'F5 xong vẫn đúng số đã sửa');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Mở WindoorCraft 2 tab: tab kia ghi cài đặt không làm mất giá vừa sửa', async () => {
  const a = await mo();
  const b = await a.context().newPage();
  b.loi = []; b.on('pageerror', (e) => b.loi.push(e.message));
  await b.goto(TRANG); await b.waitForTimeout(250);
  const hb = b.locator('#mnwd-host'); await hb.locator('button.mo').click(); await b.waitForTimeout(100);
  await hb.locator('.the button[data-the="ds"]').click(); await b.waitForTimeout(80);
  // tab A sửa giá kính
  await a.the('cd');
  await a.K(() => document.querySelector('#mnwd-host').shadowRoot.querySelectorAll('section[data-s="cd"] details').forEach((d) => { d.open = true; }));
  const oa = a.h.locator('details.cd-kinh input.so').nth(0);
  await oa.fill('222000'); await oa.press('Tab'); await a.waitForTimeout(150);
  eq(await b.evaluate(() => (MNWD.ui.cd.gia_von.theo_kinh.K638 || {}).gia_von_m2), 222000, 'tab B tự nhận giá mới');
  // tab B ghi cài đặt (gõ tên khách ở Danh sách)
  await hb.locator('input.o-khach-ds').fill('Anh Ba'); await hb.locator('input.o-khach-ds').press('Tab'); await b.waitForTimeout(100);
  const kho = await a.K(() => JSON.parse(localStorage.getItem('mnwd.caidat')));
  eq([kho.gia_von.theo_kinh.K638.gia_von_m2, kho.bao_gia_khach], [222000, 'Anh Ba'], 'giữ cả giá kính tab A lẫn tên khách tab B');
  ok(await oa.isVisible(), 'tab A: bảng giá kính đang mở không bị gập lại khi tab B lưu');
  // tab B đang mở thẻ Cài đặt, tab A sửa tiếp → ô ở tab B hiện số mới, sửa ô khác ở tab B không đè
  await hb.locator('.the button[data-the="cd"]').click(); await b.waitForTimeout(80);
  await b.evaluate(() => document.querySelector('#mnwd-host').shadowRoot.querySelectorAll('section[data-s="cd"] details').forEach((d) => { d.open = true; }));
  await oa.fill('230000'); await oa.press('Tab'); await a.waitForTimeout(150);
  eq(await hb.locator('details.cd-kinh input.so').nth(0).inputValue(), '230000', 'ô ở tab B cập nhật theo tab A');
  const ob = hb.locator('details.cd-kinh input.so').nth(1);
  await ob.fill('300000'); await ob.press('Tab'); await b.waitForTimeout(100);
  eq(await a.K(() => JSON.parse(localStorage.getItem('mnwd.caidat')).gia_von.theo_kinh.K638), { gia_von_m2: 230000, gia_ban_m2: 300000 }, 'hai tab sửa hai ô cùng loại kính → giữ cả hai');
  eq([a.loi, b.loi], [[], []], 'không lỗi script');
  await a.context().close();
});

T('Có bản mới: tải sẵn (kiểm chữ ký) rồi hiện nút cập nhật; sai chữ ký thì bỏ qua', async () => {
  const cr = require('crypto');
  const { privateKey, publicKey } = cr.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const ma = '/* Một Nhà · Vẽ cửa v9.9.9 thử */\n';
  const ky = cr.sign('sha256', Buffer.from(ma), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64');
  const pg = await mo();
  const tep = 'https://raw.githubusercontent.com/thanhmotnha/sxnhom/main/dist/mn-windoor.js';
  let chu_ky = 'sai' + ky.slice(3), hoi = 0;
  await pg.context().route('https://raw.githubusercontent.com/thanhmotnha/sxnhom/main/dist/phat-hanh.json*', (r) => { hoi++; r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ban: '9.9.9', tep: tep, chu_ky: chu_ky, ghi_chu: 'thử' }) }); });
  await pg.context().route(tep, (r) => r.fulfill({ status: 200, contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' }, body: ma }));
  eq(await pg.K(() => MNWD.ui.xemBanMoi()), null, 'bản chạy thẳng (không qua bộ nạp tiện ích) → không xem');
  await pg.evaluate((k) => { window.__mnwd_nguon = { nguon: 'goc', ban: MNWD.PHIEN_BAN }; MNWD.KHOA_CONG = k; }, publicKey.export({ format: 'jwk' }));
  eq(await pg.K(() => MNWD.ui.xemBanMoi()), null, 'sai chữ ký → bỏ qua');
  ok(!(await pg.h.locator('.dau button.ban-moi').isVisible()) && !(await pg.K(() => localStorage.getItem('mnwd.ban_tai'))), 'không hiện nút, không ghi mã lạ');
  chu_ky = ky;
  eq(await pg.K(() => MNWD.ui.xemBanMoi()), '9.9.9', 'đúng chữ ký → nhận bản 9.9.9');
  eq(await pg.h.locator('.dau button.ban-moi').innerText(), '🔄 Có bản 9.9.9', 'hiện nút trên đầu bảng');
  eq(await pg.K(() => { const k = JSON.parse(localStorage.getItem('mnwd.ban_tai')); return [k.ban, k.ma, k.chu_ky]; }), ['9.9.9', ma, ky], 'đã tải sẵn mã cho bộ nạp (F5 là chạy, không chờ mạng)');
  let hoi_xn = '';
  pg.once('dialog', (d) => { hoi_xn = d.message(); d.dismiss(); });
  await pg.h.locator('.dau button.ban-moi').click(); await pg.waitForTimeout(150);
  ok(/Cập nhật lên bản 9\.9\.9\?/.test(hoi_xn) && await pg.K(() => !!window.MNWD.ui), 'bấm nút hỏi trước, chọn Huỷ thì không tải lại trang', hoi_xn);
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Học hết: học mọi mẫu đã gán hệ nhôm + dòng danh sách, kiểu đã học thì bỏ qua, không lưu gì vào WindoorCraft', async () => {
  const pg = await mo();
  await pg.K(() => { localStorage.clear(); localStorage.setItem('mnwd.caidat', JSON.stringify({ he_nhom_theo_mau: { D1Q: 151076, S2L: 152612, V1: 155849 } })); });
  await pg.reload(); await pg.waitForTimeout(400);
  await pg.h.locator('button.mo').click();
  await pg.bam('Cửa đi', '.nhom'); await pg.h.locator('.mau[data-ma="D1Q"]').click();
  await pg.bam('+ Danh sách'); // cùng kiểu với mẫu D1Q đã gán hệ → học một lần
  await pg.the('cd');
  ok(/còn 26 mẫu chưa gán hệ/.test(await pg.h.locator('section[data-s="cd"]').innerText()), 'Cài đặt báo số mẫu chưa gán hệ');
  await pg.bam('Học hết');
  await pg.h.locator('section[data-s="ds"] .tb:has-text("Đã học")').waitFor({ timeout: 60000 });
  const tb = await pg.h.locator('section[data-s="ds"] .tb:has-text("Đã học")').innerText();
  ok(/Đã học 3 \/ 3 kiểu cửa/.test(tb), 'học 3 mẫu đã gán hệ, dòng D1Q trùng kiểu không học lại', tb);
  ok(/26 mẫu chưa gán hệ nhôm nên chưa học/.test(tb), 'nói rõ mẫu chưa gán hệ', tb);
  eq(await pg.K(() => Object.keys(JSON.parse(localStorage.getItem('mnwd.congthuc')).ds).length), 3, 'cất 3 công thức');
  eq(await pg.K(() => K.da_luu.length), 0, 'không lưu gì vào WindoorCraft');
  eq(await pg.K(() => MNWD.ui.ds.length), 1, 'danh sách không thêm dòng học thử');
  const ve0 = await pg.K(() => K.nk.lenh.filter((l) => l === 'clear').length);
  await pg.the('cd'); await pg.bam('Học hết');
  await pg.waitForTimeout(300);
  ok(/đều đã có công thức/.test(await pg.h.locator('section[data-s="ds"]').innerText()), 'bấm lại: không còn gì để học');
  eq((await pg.K(() => K.nk.lenh.filter((l) => l === 'clear').length)) - ve0, 0, 'không vẽ thêm');
  ok(await pg.K(() => !!JSON.parse(localStorage.getItem('mnwd.he_luu') || '[]').length), 'nhớ danh mục hệ nhôm cho Trang vẽ riêng');
  eq(pg.loi, [], 'không lỗi script');
  await pg.context().close();
});

T('Trang vẽ riêng: chạy không cần WindoorCraft, ẩn việc cần WindoorCraft, có số cắt từ công thức đã học', async () => {
  const cx = await br.newContext({ viewport: { width: 1500, height: 950 }, acceptDownloads: true });
  const pg = await cx.newPage();
  pg.loi = []; pg.on('pageerror', (e) => pg.loi.push(e.message));
  const TR = 'file://' + path.resolve(__dirname, '../tools/trang-rieng.html');
  await pg.goto(TR); await pg.waitForTimeout(200);
  await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('mnwd.he_luu', JSON.stringify([{ id: 151076, nhom: 'XINGFA 55', ten: 'XF55 cửa đi' }, { id: 152612, nhom: 'XINGFA 55', ten: 'XF55 lùa' }])); });
  await pg.reload(); await pg.waitForTimeout(400);
  const h = pg.locator('#mnwd-host');
  const bam = (ten, trong) => (trong ? h.locator(trong) : h).getByRole('button', { name: ten, exact: true }).first().click();
  ok(await h.locator('.bang').isVisible(), 'bảng mở sẵn, chiếm cả trang');
  ok(/Trang vẽ riêng — không cần WindoorCraft · 0 kiểu cửa/.test(await h.locator('.chan').innerText()), 'thanh dưới báo trang riêng');
  ok(!(await h.getByRole('button', { name: 'Vẽ vào WindoorCraft', exact: true }).isVisible()), 'ẩn nút vẽ vào WindoorCraft');
  ok(!(await h.locator('button.mo').isVisible()) && !(await h.getByRole('button', { name: '×', exact: true }).isVisible()), 'không có nút đóng / mở bảng');
  // dòng D1Q trên hệ 151076 (danh mục nhớ từ WindoorCraft), dòng S2L chưa học
  await bam('Cửa đi', '.nhom'); await h.locator('.mau[data-ma="D1Q"]').click();
  await bam('đổi loại'); await h.locator('select').filter({ has: pg.locator('option[value="151076"]') }).first().selectOption('151076');
  await h.locator('input[placeholder="D1"]').fill('D1');
  await bam('+ Danh sách');
  await bam('Cửa sổ', '.nhom'); await h.locator('.mau[data-ma="S2L"]').click();
  await bam('+ Danh sách');
  eq(await pg.evaluate(() => MNWD.ui.ds.length), 2, 'thêm được 2 dòng');
  // học giả một công thức cho dòng D1Q (như vừa học trên WindoorCraft rồi chép sang)
  await pg.evaluate(() => {
    const M = MNWD, u = M.ui, f = u.fCongThuc(u.ds[0]);
    const bt = (s) => ({ rong: s.rong, cao: s.cao, bien: s.bien, nhom: [{ ma: 'K-01', ten: 'KHUNG', loai: 'frame', vi_tri: 'a', goc1: '45', goc2: '45', sl: 2, dai: s.cao }, { ma: 'K-01', ten: 'KHUNG', loai: 'frame', vi_tri: 'b', goc1: '45', goc2: '45', sl: 2, dai: s.rong }], kinh: [{ ten: 'K-A1', kieu: 'sashGlass', ky: 'A1', sl: 1, rong: s.rong - 120, cao: s.cao - 130 }], pk: [{ ma: 'BL', ten: 'BAN LE', sl: 3, dai: '' }] });
    const ct = M.hocCongThuc(M.mauHoc(f).map(bt));
    const tv = u.thuVienCt(); M.ghiCongThuc(tv, f, ct, { he_ten: 'XF55 cửa đi', deu: u.cd.chia_deu });
    localStorage.setItem('mnwd.congthuc', JSON.stringify(tv));
    window.dispatchEvent(new CustomEvent('mnwd-kho-doi', { detail: ['mnwd.congthuc'] }));
  });
  await h.locator('.the button[data-the="ds"]').click(); await pg.waitForTimeout(150);
  const ds_chu = await h.locator('section[data-s="ds"]').innerText();
  ok(/Có số cắt/.test(ds_chu) && /Chưa học/.test(ds_chu), 'cột trạng thái: có số cắt / chưa học', ds_chu.slice(0, 400));
  ok(!(await h.getByRole('button', { name: 'Vẽ', exact: true }).first().isVisible()) && !(await h.getByRole('button', { name: /^Tính giá \d/ }).count()) || !(await h.getByRole('button', { name: /^Tính giá \d/ }).first().isVisible()), 'ẩn Vẽ / Tính giá WindoorCraft ở Danh sách');
  eq(await pg.evaluate(() => MNWD.ui.boSanXuat().map((b) => b.boc_tach && b.boc_tach.nguon)), ['cong_thuc', null], 'dòng đã học có bóc tách từ công thức');
  // file cắt: dòng chưa học → chỉ hỏi Ước nhanh, không đòi mở WindoorCraft
  await bam('File cắt Excel');
  const hoi = await h.locator('section[data-s="ds"] .tb.hoi').innerText();
  ok(/1 dòng.*chưa có công thức cắt/s.test(hoi) && /Học hết/.test(hoi), 'hỏi gọn: dòng chưa học, chỉ cách học', hoi);
  ok(!(await h.locator('section[data-s="ds"] .tb.hoi').getByRole('button', { name: 'Vẽ từng dòng', exact: true }).count()), 'không có nút cần WindoorCraft');
  const [tai] = await Promise.all([pg.waitForEvent('download', { timeout: 10000 }), bam('⚡ Ước nhanh', 'section[data-s="ds"] .tb.hoi')]);
  ok(/^cat-nhom-.*\.xlsx$/.test(tai.suggestedFilename()), 'tải file cắt không cần WindoorCraft', tai.suggestedFilename());
  // dữ liệu đổi ở nơi khác (trang WindoorCraft) → nạp lại
  await pg.evaluate(() => { const ds = JSON.parse(localStorage.getItem('mnwd.danhsach')); localStorage.setItem('mnwd.danhsach', JSON.stringify(ds.slice(0, 1))); window.dispatchEvent(new CustomEvent('mnwd-kho-doi', { detail: ['mnwd.danhsach'] })); });
  await pg.waitForTimeout(150);
  eq(await pg.evaluate(() => MNWD.ui.ds.length), 1, 'nhận danh sách mới từ nơi khác');
  // Cài đặt: không có nút học (cần WindoorCraft), vẫn xem / in bảng công thức
  await h.locator('.the button[data-the="cd"]').click(); await pg.waitForTimeout(150);
  ok(!(await h.getByRole('button', { name: 'Học hết', exact: true }).isVisible()), 'ẩn Học hết');
  ok(/Đã học 1 kiểu cửa/.test(await h.locator('section[data-s="cd"]').innerText()), 'thấy công thức đã học');
  ok(/1 kiểu cửa đã học/.test(await h.locator('.chan').innerText()), 'thanh dưới đếm công thức');
  eq(pg.loi, [], 'không lỗi script');
  await cx.close();
});

(async () => { br = await chromium.launch(); await chay('bảng điều khiển'); await br.close(); })();
