/* Sản xuất: bóc tách, tối ưu cây, xlsx, bản vẽ SX */
require('../src/mnwd-core.js');
const M = require('../src/mnwd-sanxuat.js');
const { T, eq, ok, chay } = require('./khung-thu.js');
const fs = require('fs'), path = require('path'), cp = require('child_process');

const R = { order_bar: [
  { code: 'XF55-01', name: 'Khung bao', color: 'Ghi', type: 'frame', length: 1200, count: 2, angle_one: '45', angle_two: '45', position: 'bk1:up bk3:down', meter_weight: 0.98 },
  { code: 'XF55-01', name: 'Khung bao', color: 'Ghi', type: 'frame', length: 1500, count: 2, angle_one: '45', angle_two: '45', position: 'bk2:left bk4:right', meter_weight: 0.98, is_optimize: 1 },
  { code: 'XF55-03', name: 'Đố', color: 'Ghi', type: 'mullion', length: 1405.6, count: 1, angle_one: '90', angle_two: '90', position: 'zt1:0', meter_weight: 0.7 },
  { code: 'XF55-09', name: 'Không dùng', color: 'Ghi', type: 'frame', length: 0, count: 1 },
], order_glass: [{ name: 'Kính 6.38', specs: 'K638', width: 1100, height: 1400, count: 2, serial: 'G1', type: 'fixedGlass' }],
order_addon: [{ code: 'GK', name: 'Gioăng <kính>', count: 12.5, length: '' }] };

T('Bóc tách gọn + tên tiếng Việt', () => {
  const b = M.gonBocTach(R);
  eq(b.nhom.length, 3, 'bỏ thanh dài 0');
  eq([b.nhom[0].ma, b.nhom[0].dai, b.nhom[0].sl, b.nhom[0].toi_uu], ['XF55-01', 1200, 2, 1]);
  eq(M.viTriVN('bk1:up bk3:down'), 'trên, dưới');
  eq(M.viTriVN('zt1:0'), 'giữa');
  eq(M.tenThanh('mullion'), 'Đố');
  eq(b.kinh[0].rong, 1100); eq(b.pk[0].sl, 12.5);
  eq(M.gonBocTach(null), { nhom: [], kinh: [], pk: [] });
});

T('Tối ưu cây: đủ đoạn, không vượt cây, đoạn quá dài báo riêng', () => {
  const cat = [{ ma: 'A', ten: 'a', mau: 'x', dai: 2800, sl: 5, ky_hieu: 'D1', goc1: '45', goc2: '45' }, { ma: 'A', ten: 'a', mau: 'x', dai: 900, sl: 3, ky_hieu: 'D2', goc1: '90', goc2: '90' }, { ma: 'B', ten: 'b', mau: 'x', dai: 6000, sl: 1, ky_hieu: 'D3' }];
  const tu = M.toiUuCay(cat, { cay: 5800, hao_dau: 10, mach: 12 });
  const a = tu.filter((c) => c.ma === 'A');
  eq(a.reduce((s, c) => s + c.doan.length, 0), 8, 'đủ 8 đoạn');
  a.forEach((c) => { const dung = c.doan.reduce((s, d) => s + d.dai, 0) + 12 * (c.doan.length - 1); ok(dung <= 5780, 'cây ' + c.so_cay + ' không vượt'); eq(Math.round(c.du), 5780 - dung); });
  eq(a.length, 3, '2800×5 + 900×3 → 3 cây');
  const b = tu.filter((c) => c.ma === 'B'); eq([b.length, b[0].qua_dai], [1, true]);
  eq(M.toiUuCay([{ ma: 'C', dai: 100, sl: 2, toi_uu: 0 }]).length, 0, 'thanh không tối ưu bỏ qua');
  const tuDx = M.toiUuCay([{ ma: 'XF55-01', ten: 'Khung', mau: 'Ghi', dai: 1200, sl: 2, ky_hieu: 'D1' }], { cay: 5800, hao_dau: 10, mach: 12, de_xe: [{ id: 'dx-1', ma: 'XF55-01', mau: 'Ghi', dai: 900 }, { id: 'dx-2', ma: 'XF55-01', mau: 'Ghi', dai: 2600 }] });
  eq([tuDx.length, tuDx[0].de_xe, tuDx[0].cay, tuDx[0].doan.length], [1, 'dx-2', 2600, 2], 'ưu tiên thanh đề-xê vừa khít 2 đoạn 1200mm thay vì mở cây mới 5800mm');
});

const chayPy = (code, args) => {
  for (const cmd of ['python3', 'python']) {
    try { return cp.execFileSync(cmd, ['-X', 'utf8', '-c', code, ...(args || [])], { stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch (e) { /* thử lệnh kế */ }
  }
  return null;
};

T('File Excel mở được bằng openpyxl/zipfile, đúng cột + số là kiểu số', () => {
  const bo = [{ ky_hieu: 'D1', so_luong: 1, boc_tach: M.gonBocTach(R) }, { ky_hieu: 'S&2', so_luong: 1, boc_tach: M.gonBocTach(R) }];
  const u8 = M.xlsxCat(bo, { don: 'FG001' });
  const f = path.join(require('os').tmpdir(), 'mnwd-thu.xlsx');
  fs.writeFileSync(f, Buffer.from(u8));
  const py = [
    'import json,sys,zipfile,xml.etree.ElementTree as ET',
    'try:',
    '  import openpyxl',
    '  wb=openpyxl.load_workbook(sys.argv[1])',
    '  out={n:[[c for c in r] for r in wb[n].iter_rows(values_only=True)] for n in wb.sheetnames}',
    'except Exception:',
    '  z=zipfile.ZipFile(sys.argv[1]); ns={"s":"http://schemas.openxmlformats.org/spreadsheetml/2006/main"}',
    '  wb=ET.fromstring(z.read("xl/workbook.xml")); out={}',
    '  for i,sh in enumerate(wb.findall(".//s:sheet",ns),1):',
    '    root=ET.fromstring(z.read(f"xl/worksheets/sheet{i}.xml")); rows=[]',
    '    for r in root.findall(".//s:row",ns):',
    '      vals=[]',
    '      for c in r.findall("s:c",ns):',
    '        if c.get("t")=="inlineStr": vals.append("".join(c.itertext()))',
    '        else:',
    '          v=c.find("s:v",ns); s=v.text if v is not None else ""; vals.append(float(s) if "." in s else (int(s) if s!="" else None))',
    '      rows.append(vals)',
    '    out[sh.get("name")]=rows',
    'print(json.dumps(out,ensure_ascii=False,default=str))',
  ].join('\n');
  const raw = chayPy(py, [f]);
  if (raw) {
    const kq = JSON.parse(raw);
    eq(Object.keys(kq), ['Cat nhom', 'Toi uu cay', 'Kinh', 'Phu kien']);
    const c = kq['Cat nhom'];
    eq(c[0].slice(0, 6), ['STT', 'Mã thanh', 'Tên thanh', 'Màu', 'Chiều dài cắt (mm)', 'Số lượng']);
    eq(c.length, 7, 'tiêu đề + 6 dòng');
    eq(typeof c[1][4], 'number'); eq(c[1][4], 1500, 'dài nhất trước trong cùng mã');
    ok(c.some((r) => r[8] === 'S&2'), 'ký tự đặc biệt giữ nguyên');
    eq(kq['Phu kien'][1][2], 'Gioăng <kính>');
    eq(kq['Kinh'][1][7], 3.08);
  } else {
    const s = Buffer.from(u8).toString('utf8');
    ok(s.includes('Cat nhom') && s.includes('S&amp;2') && s.includes('Gioăng &lt;kính&gt;'), 'nội dung XML đúng');
  }
  fs.unlinkSync(f);
});

T('ZIP có CRC đúng (python zipfile testzip)', () => {
  const u8 = M.zip([{ ten: 'a.txt', noi_dung: 'xin chào' }, { ten: 'b/c.txt', noi_dung: 'ok' }]);
  const f = path.join(require('os').tmpdir(), 'mnwd-thu.zip'); fs.writeFileSync(f, Buffer.from(u8));
  const raw = chayPy("import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);print(z.testzip(),z.read('a.txt').decode('utf-8'))", [f]);
  if (raw) eq(raw.trim(), 'None xin chào');
  else ok(u8[0] === 0x50 && u8[1] === 0x4b, 'đầu file PK');
  fs.unlinkSync(f);
});

T('Bản vẽ SX & Khung tên: mỗi bộ một trang, dịch màu nhôm tiếng Trung, khung tên tiếng Việt CTG WINDOWS & DOOR, thoát ký tự', () => {
  eq(M.dichMauNhom('闪光砂灰'), 'Xám đá (Ghi sần)', 'dịch màu nhôm tiếng Trung sang tiếng Việt');
  ok(M.logoDataUrl().startsWith('data:image/png;base64,') && M.LOGO_CTG_DATA.length > 1000, 'logoDataUrl trả về ảnh Logo chính thức CTG WINDOWS & DOORS');
  const h = M.htmlBanVe([{ ky_hieu: 'D1', mo_ta: 'Cửa đi 2 cánh', rong: 1200, cao: 2200, so_luong: 2, cau_hinh: M.apMau({ ky_hieu: 'D1', so_luong: 2 }, M.timMau('D2Q')), anh: 'data:image/png;base64,AA', boc_tach: M.gonBocTach(R) }, { ky_hieu: '<S2>', boc_tach: null }], { don: 'FG001' });
  eq((h.match(/class="trang"/g) || []).length, 2);
  ok(h.includes('BẢN VẼ SẢN XUẤT') && h.includes('Khung') && h.includes('trên, dưới') && h.includes('Trang 2/2'));
  ok(h.includes('BẢN VẼ KỸ THUẬT') && /CTG WINDOWS &(?:amp;)? DOOR/.test(h) && h.includes('Ctgdoors.vn') && h.includes('KHÁCH HÀNG DUYỆT') && h.includes('Khung tên trình ký (A4 Ngang)'), 'có Khung tên kỹ thuật tiếng Việt CTG WINDOWS & DOOR');
  ok(h.includes('Bộ khoá tay gạt đa điểm') && h.includes('Bản lề 4D'), 'Bản vẽ hiển thị đầy đủ Phụ kiện Khoá & Bản lề');
  const tc = M.trangCat([{ ky_hieu: 'D1', cau_hinh: M.apMau({ ky_hieu: 'D1', so_luong: 2 }, M.timMau('D2Q')), boc_tach: M.gonBocTach(R) }]);
  const shPk = tc.find((x) => x.ten === 'Phu kien');
  ok(shPk && shPk.dong.some((r) => r[1] === 'PK-KDD' && r[3] === 2) && shPk.dong.some((r) => r[1] === 'PK-BL4D' && r[3] === 12), 'Sheet Phu kien tự động gộp Khoá đa điểm và Bản lề 4D');
  ok(h.includes('&lt;S2&gt;') && !h.includes('<S2>'));
  ok(h.includes('<img src="data:image/png'));
});

T('Tem nhãn & Phiếu bàn giao: tách đủ SL chiếc (1/2, 2/2), tính đúng m², thoát ký tự', () => {
  const bo = [{ id: 'b1', ky_hieu: 'D1', mo_ta: 'Cửa đi 2 cánh', he_nhom: 'XINGFA 55', kinh: 'Kính 8.38', vi_tri: 'Tầng 1', rong: 1200, cao: 2000, so_luong: 2 }, { id: 'b2', ky_hieu: '<S2>', rong: 1000, cao: 1000, so_luong: 1 }];
  const tem = M.htmlTem(bo, { ma: '261015-001', don: 'FG001', cong_trinh: 'Nhà anh Hùng', khach: 'Anh Hùng' });
  eq((tem.match(/class="tem"/g) || []).length, 3, '2 chiếc D1 + 1 chiếc S2 = 3 tem');
  ok(tem.includes('1/2') && tem.includes('2/2'), 'đánh số thứ tự từng chiếc');
  ok(tem.includes('/don/261015-001?bo=b1'), 'tem có liên kết mở đúng bộ cửa');
  ok(tem.includes('&lt;S2&gt;') && !tem.includes('<S2>'), 'thoát HTML trong tem');
  const pg = M.htmlPhieuGiao(bo, { don: 'FG001', cong_trinh: 'Nhà anh Hùng', khach: 'Anh Hùng' });
  ok(pg.includes('BIÊN BẢN BÀN GIAO') && pg.includes('5,8') && pg.includes('KHÁCH HÀNG NGHIỆM THU'), 'tổng 2*(1.2*2)+1*(1*1) = 5,8 m² + chữ ký 3 bên');
  ok(pg.includes('&lt;S2&gt;') && !pg.includes('<S2>'), 'thoát HTML trong phiếu giao');
  const dsBg = [{ cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 2 }, M.timMau('D2QT')), gia: { tong: 18500000, dien_tich: 8.64, so_luong: 2, he_nhom: 'XINGFA-55 Cửa đi mở quay', kinh: 'KINH 8.38TS' } }];
  const tbBg = M.trangBaoGia(dsBg, { cong_ty: 'CTG WINDOWS & DOOR', vat: 10 }, { khach: 'Anh Minh', cong_trinh: 'Mộc Châu' });
  eq(tbBg.map((s) => s.ten), ['Bao gia cua nhom', 'Bang ke phu kien'], 'Excel báo giá có đủ 2 sheet');
  ok(tbBg[0].dong.some((r) => r[1] === 'D1' && r[13] === 18500000), 'Sheet Báo giá có dòng cửa D1 và thành tiền kiểu số');
  ok(Array.isArray(tbBg[0].gop_o) && tbBg[0].gop_o.includes('A1:B2') && Array.isArray(tbBg[0].anh_o) && tbBg[0].anh_o.length >= 2, 'Excel báo giá v0.5.7 có gộp ô tiêu đề và nhúng trực tiếp ảnh PNG Logo CTG + Hình vẽ CAD từng bộ cửa');
  eq(M.lamDepTenKinh('KINH 6.38TT'), 'Kính dán an toàn 6.38mm', 'làm đẹp mã kính KINH 6.38TT');
  ok(M.lamDepTenHe('CLASS-A115 - CỬA LÙA 2 CÁNH', { loai: 'cua_di', chinh: { kieu: 'lua', canh: 4 } }).includes('Nhôm Xingfa Class A hệ 115'), 'làm đẹp tên hệ CLASS-A115');
  ok(M.xlsxBaoGia(dsBg, {}, { khach: 'Anh Minh' }).length > 500, 'xlsxBaoGia sinh mảng byte hợp lệ');
  const hd = M.htmlHopDong(dsBg, { cong_ty: 'CTG WINDOWS & DOOR' }, { khach: 'Anh Minh', cong_trinh: 'Biệt thự Mộc Châu', ty_le_coc: 40 });
  ok(hd.includes('HỢP ĐỒNG THI CÔNG') && hd.includes('Anh Minh') && hd.includes('Biệt thự Mộc Châu') && hd.includes('7.400.000 đ') && hd.includes('doiTyLeCocHd'), 'M.htmlHopDong sinh hợp đồng thi công & đặt cọc 40% chính xác');
  const btNhanh = M.bocTachTuKeHoach({ ky_hieu: 'D1', so_luong: 2, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 2 }, M.timMau('D2QT')) });
  ok(btNhanh.uoc_tinh && btNhanh.nhom.length >= 4 && btNhanh.kinh.length >= 2 && btNhanh.pk.length >= 2, 'M.bocTachTuKeHoach tự bóc tách Nhôm, Kính, Phụ kiện từ hình học cửa');
  const tkKinh = M.tongHopDatKinh([{ ky_hieu: 'D1', so_luong: 2, kinh: 'Kính cường lực 8mm', cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 2 }, M.timMau('D2QT')) }]);
  ok(tkKinh.tong_tam >= 6 && tkKinh.tong_m2 > 4 && tkKinh.tin_zalo.includes('ĐƠN ĐẶT HÀNG GIA CÔNG KÍNH') && tkKinh.gop[0].ghi_chu_gc.includes('Cường lực'), 'M.tongHopDatKinh gộp tấm kính và tạo tin nhắn Zalo nhà máy');
  const dk = (kinh) => M.tongHopDatKinh([{ ky_hieu: 'S1', so_luong: 1, kinh: kinh, cau_hinh: M.apMau({ ky_hieu: 'S1', rong: 1200, cao: 1400, so_luong: 1, kinh: kinh }, M.timMau('S2Q')) }]).chi_tiet[0];
  const dkn = dk('Kính hộp cường lực nan hoa vàng hồng 5-9-5mm'), dkh = dk('Kính hộp 5-9-5mm');
  eq([dkn.don_gia_von, dkh.don_gia_von, dk('Kính cường lực 10mm').don_gia_von], [M.timKinhChuan('Kính hộp cường lực nan hoa 5-9-5mm', {}).gia_von_m2, M.timKinhChuan('Kính hộp 5-9-5mm', {}).gia_von_m2, M.timKinhChuan('Kính cường lực 10mm', {}).gia_von_m2], 'đơn đặt kính tính giá vốn theo đúng loại kính (trước đây luôn 210.000 đ/m²)');
  ok(/^Kính hộp cường lực/.test(dkn.ghi_chu_gc) && /nan hoa/.test(dkn.ghi_chu_gc) && /^Kính hộp/.test(dkh.ghi_chu_gc), 'ghi chú gia công: kính hộp cường lực / nan hoa không bị ghi như kính cường lực đơn');
  const htmlDk = M.htmlPhieuDatKinh([{ ky_hieu: 'D1', so_luong: 2, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 2 }, M.timMau('D2QT')) }], { khach: 'Anh Minh', cong_trinh: 'Sơn La' });
  ok(htmlDk.includes('PHIẾU ĐẶT HÀNG GIA CÔNG KÍNH NHÀ MÁY') && htmlDk.includes('copyZaloKinh') && M.xlsxDatKinh([{ ky_hieu: 'D1', so_luong: 1, cau_hinh: M.apMau({ ky_hieu: 'D1' }, M.timMau('D2Q')) }]).length > 500, 'M.htmlPhieuDatKinh & M.xlsxDatKinh hoạt động chuẩn');
  const htmlKs = M.htmlPhieuKhaoSat([{ ky_hieu: 'D1', so_luong: 1, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700 }, M.timMau('D2QT')) }], { khach: 'Anh Minh' });
  ok(htmlKs.includes('BIÊN BẢN KHẢO SÁT') && htmlKs.includes('Rộng ô chờ') && htmlKs.includes('themDongKs'), 'M.htmlPhieuKhaoSat xuất biên bản khảo sát công trình kèm Lỗ Ban');
  const htmlMd = M.htmlBangMatDung([{ ky_hieu: 'D1', vi_tri: 'Tầng 1 — Mặt tiền', rong: 2800, cao: 2700, so_luong: 1, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 2800, cao: 2700 }, M.timMau('D4QT')) }], { khach: 'Anh Minh', cong_trinh: 'Biệt thự Sơn La' });
  ok(htmlMd.includes('BẢNG PHỐI CẢNH MẶT ĐỨNG') && htmlMd.includes('1.70m') && htmlMd.includes('Tầng 1'), 'M.htmlBangMatDung vẽ phối cảnh mặt đứng toàn công trình theo tỷ lệ kèm người mẫu 1.70m');
  const htmlQt = M.htmlQuyetToan(dsBg, { cong_ty: 'CTG WINDOWS & DOOR' }, { khach: 'Anh Minh', da_tam_ung: 7000000 });
  ok(htmlQt.includes('QUYẾT TOÁN') && htmlQt.includes('CÒN PHẢI THANH TOÁN') && htmlQt.includes('11.500.000 đ') && htmlQt.includes('tinhLaiQuyetToan'), 'M.htmlQuyetToan tính đúng chênh lệch nghiệm thu thực tế và trừ tiền đặt cọc');
  const temCad = M.htmlTem([{ id: 'b1', ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 1, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700 }, M.timMau('D2QT')) }], { ma: '261015-001', don: 'FG001' });
  ok(temCad.includes('hinh-tem') && temCad.includes('qr-tem') && temCad.includes('TT:'), 'Tem nhãn v0.5.3 tích hợp hình vẽ CAD thu nhỏ, mã QR và thông thủy Lỗ Ban');
  const htmlVt = M.htmlBangVatTu([{ ky_hieu: 'D1', so_luong: 2, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 2 }, M.timMau('D2QT')), gia: { tong: 18500000, dien_tich: 8.64 } }], { khach: 'Anh Minh' });
  ok(htmlVt.includes('PHIẾU TỔNG HỢP VẬT TƯ SẢN XUẤT') && htmlVt.includes('thanh-cay') && htmlVt.includes('doan-cat'), 'M.htmlBangVatTu vẽ sơ đồ cắt thanh nhôm trực quan và phiếu soạn kho');
  const html3D = M.htmlPhoiCanh3D([{ ky_hieu: 'D1', vi_tri: 'Mặt tiền Tầng 1', rong: 1600, cao: 2600, so_luong: 1, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2600, mau_nhom: 'nau_cafe' }, M.timMau('D2QT')) }], { khach: 'Anh Minh', cong_trinh: 'Biệt thự Sơn La' });
  ok(html3D.includes('PHỐI CẢNH 3D ĐÓNG/MỞ CÁNH') && html3D.includes('capNhat3D') && html3D.includes('napAnhNha') && html3D.includes('rotateY'), 'M.htmlPhoiCanh3D tạo phòng trưng bày 3D đóng/mở cánh và ướm ảnh chụp nhà thật');
  const htmlBh = M.htmlSoBaoHanh([{ ky_hieu: 'D1', vi_tri: 'Tầng 1', rong: 1600, cao: 2600, so_luong: 2, cau_hinh: M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2600 }, M.timMau('D2QT')) }], { khach: 'Anh Minh', cong_trinh: 'Biệt thự Sơn La' });
  ok(htmlBh.includes('SỔ BẢO HÀNH ĐIỆN TỬ') && htmlBh.includes('10 NĂM') && htmlBh.includes('QUÉT QR BẢO HÀNH') && htmlBh.includes('BH-CTG-'), 'M.htmlSoBaoHanh xuất Sổ bảo hành điện tử & Chứng nhận chất lượng kèm mã QR');
});

T('Mã QR vẽ ngay tại chỗ (không gửi nội dung ra trang ngoài): đúng cấu trúc chuẩn QR, mức sửa lỗi M', () => {
  ok(typeof M.qrSvg === 'function', 'có M.qrSvg');
  const crypto = require('crypto');
  // đọc lại bit định dạng 2 bản sao, kiểm mã BCH — cách máy đọc QR thật làm
  const kiem = (txt) => {
    const m = M.qrSvg(txt, { ma_tran: true }), n = m.length, v = (n - 17) / 4;
    const loi = [];
    if (!(Number.isInteger(v) && v >= 1 && v <= 40) || m.some((h) => h.length !== n)) return ['kích thước ' + n];
    for (const [cx, cy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      for (let y = -1; y <= 7; y++) for (let x = -1; x <= 7; x++) {
        const X = cx + x, Y = cy + y; if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
        const d = Math.max(Math.abs(x - 3), Math.abs(y - 3));
        if (m[Y][X] !== (d !== 2 && d !== 4)) loi.push('ô định vị ' + cx + ',' + cy);
      }
    }
    for (let i = 8; i < n - 8; i++) if (m[6][i] !== (i % 2 === 0) || m[i][6] !== (i % 2 === 0)) loi.push('vạch thời gian ' + i);
    if (!m[n - 8][8]) loi.push('ô tối cố định');
    let a = 0, b = 0;
    const bit = (x, y) => (m[y][x] ? 1 : 0);
    for (let i = 0; i <= 5; i++) a |= bit(8, i) << i;
    a |= bit(8, 7) << 6; a |= bit(8, 8) << 7; a |= bit(7, 8) << 8;
    for (let i = 9; i < 15; i++) a |= bit(14 - i, 8) << i;
    for (let i = 0; i < 8; i++) b |= bit(n - 1 - i, 8) << i;
    for (let i = 8; i < 15; i++) b |= bit(8, n - 15 + i) << i;
    if (a !== b) loi.push('2 bản bit định dạng khác nhau');
    const f = a ^ 0x5412, du = f >> 10;
    let r = du; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537);
    if ((((du << 10) | r) & 0x7fff) !== f) loi.push('mã BCH bit định dạng sai');
    if ((du >> 3) !== 0) loi.push('mức sửa lỗi không phải M');
    return { loi, n, bam: crypto.createHash('sha256').update(m.map((h) => h.map((o) => (o ? 1 : 0)).join('')).join('\n')).digest('hex').slice(0, 16) };
  };
  const mau = ['https://sxnhom.motnha.vn/bg/BG261216-abc123', 'https://Ctgdoors.vn/don/261015-001?bo=b1',
    'BAO HANH CTG WINDOWS & DOOR | Ma: BH-CTG-261216-3 | Khach: Anh Bảo | CT: Biệt thự Sơn La | Hotline: 0912345678 | Web: Ctgdoors.vn', 'x'.repeat(400)];
  const kq = mau.map(kiem);
  eq(kq.map((k) => k.loi), [[], [], [], []], 'cấu trúc đúng chuẩn với mọi độ dài (ngắn → phiên bản nhỏ, dài → phiên bản lớn có ô căn chỉnh, ô phiên bản)');
  eq(kq.map((k) => k.n), [33, 29, 49, 77], 'chọn phiên bản nhỏ nhất đủ chứa ở mức M (43 byte → bản 4, 400 byte → bản 15)');
  // dấu vân tay các ma trận đã đối chiếu từng ô với thư viện qrcode 1.5.4 (cùng mặt nạ) và đọc lại đúng bằng jsQR 1.4.0
  eq(kq.map((k) => k.bam), ['04452f89ad14d27f', 'ddf3d87f0403ea5b', 'ca994d4b3d969cb0', '3ed4282a72f331b1'], 'trùng ma trận đã đối chiếu bằng thư viện QR độc lập');
  const svg = M.qrSvg('https://sxnhom.motnha.vn/bg/BG1');
  ok(/^<svg[^>]+viewBox="0 0 \d+ \d+"/.test(svg) && /<path d="M/.test(svg), 'xuất SVG');
  // tem & sổ bảo hành: ảnh QR nhúng sẵn, không gọi trang tạo QR bên ngoài (tem có mã đơn, sổ bảo hành có tên khách, công trình)
  const tem = M.htmlTem([{ id: 'b1', ky_hieu: 'D1', rong: 1200, cao: 2000, so_luong: 1 }], { ma: '261015-001', don: 'FG001', khach: 'Anh Hùng' });
  const bh = M.htmlSoBaoHanh([{ ky_hieu: 'D1', rong: 1600, cao: 2600, so_luong: 1 }], { khach: 'Anh Minh', cong_trinh: 'Biệt thự Sơn La' });
  ok(!/qrserver/.test(tem) && /<img class="qr-tem" src="data:image\/svg\+xml/.test(tem), 'tem: QR nhúng sẵn');
  ok(!/qrserver/.test(bh) && /src="data:image\/svg\+xml/.test(bh), 'sổ bảo hành: QR nhúng sẵn');
});

T('Trang in: chiều mở, Lỗ Ban, lãi/lỗ, thanh nút không che tiêu đề', () => {
  const cau_hinh = M.apMau({ ky_hieu: 'D1', rong: 1600, cao: 2700 }, M.timMau('D2QT'));
  const b = { id: 'b1', ky_hieu: 'D1', vi_tri: 'Tầng 1', rong: 1600, cao: 2700, so_luong: 1, cau_hinh: cau_hinh, he_nhom: 'XINGFA-55-Vách kính cố định (kết hợp khung đảo chiều-Cánh mở ra ngoài)', kinh: 'KINH 6.38TS' };
  const tem = M.htmlTem([b], { don: 'FG001' }), ks = M.htmlPhieuKhaoSat([b], {}), md = M.htmlBangMatDung([b], {});
  [['tem', tem], ['khảo sát', ks], ['mặt đứng', md]].forEach(([ten, x]) => ok(!/object Object/.test(x) && /Mở quay ra ngoài/.test(x), ten + ': in chữ chiều mở, không "[object Object]"'));
  ok(/(★ Đỏ: |R: )(Quý Nhân|Hiểm Họa|Thiên Tai|Thiên Tài|Nhân Lộc|Cô Độc|Thiên Tặc|Tể Tướng)/.test(ks) && !/R: \/ C:/.test(ks), 'khảo sát: có tên cung Lỗ Ban');
  const pg = M.htmlPhieuGiao([b], {});
  ok(/Nhôm Xingfa hệ 55/.test(pg) && /Kính dán an toàn 6\.38mm/.test(pg) && !/KINH 6\.38TS/.test(pg), 'phiếu giao: tên hệ, tên kính dễ đọc');
  const lo = M.htmlBangVatTu([Object.assign({}, b, { gia: { tong: 1000, dien_tich: 4.32 } })], { cai_dat: M.CAI_DAT });
  ok(/Lỗ dự kiến/.test(lo) && !/\+-/.test(lo), 'vật tư: bán dưới vốn → ghi Lỗ, không "+-"');
  [['báo giá', M.htmlBaoGia([{ id: 'a', cau_hinh: cau_hinh, gia: M.uocTinhBo(cau_hinh, M.CAI_DAT, 'XINGFA-55') }], {}, { cai_dat: M.CAI_DAT })], ['bản vẽ', M.htmlBanVe([b], {})], ['tem', tem], ['vật tư', lo]].forEach(([ten, x]) => {
    ok(x.split('id="dem-thanh"').length === 2 && x.lastIndexOf('id="dem-thanh"') < x.lastIndexOf('</body>'), ten + ': có đoạn đẩy nội dung xuống dưới thanh nút (một lần)');
  });
  ok(/doiCheDo\("sx"\)/.test(M.htmlBanVe([b], { che_do: 'sx' })) && !/doiCheDo\("sx"\);<\/script>/.test(M.htmlBanVe([b], {})), 'Bản vẽ SX mở thẳng trang bóc tách; Khung tên mở trang trình ký');
});

T('Bản vẽ SX: bộ vẽ thay bằng KINH CL 19MM vẫn in kính hộp khách chọn', () => {
  const bt = { nhom: [{ ma: 'XF-C3225', ten: 'NEP KHUNG', mau: 'Ghi', dai: 396.5, sl: 2, loai: 'fixedBead' }], pk: [],
    kinh: [{ ten: 'KINH CL 19MM-F1', loai: 'KINH CL 19MM', rong: 1497.6, cao: 426.1, sl: 1, ky: 'F1', kieu: 'fixedGlass' }] };
  const h = M.htmlBanVe([{ ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 1, kinh: 'Kính hộp nan hoa 5-9-5mm', boc_tach: bt }], {});
  const bang = h.slice(h.indexOf('KINH CL 19MM') >= 0 ? h.indexOf('KINH CL 19MM') - 200 : 0);
  ok(!/KINH CL 19MM/.test(h), 'không còn tên KINH CL 19MM trên bản vẽ', bang.slice(0, 400));
  ok(/<td>Kính-F1<\/td><td>Kính hộp nan hoa/.test(h), 'dòng kính ghi kính hộp khách chọn');
  const h2 = M.htmlBanVe([{ ky_hieu: 'D1', rong: 1600, cao: 2700, so_luong: 1, kinh: 'KINH CL 19MM', boc_tach: bt }], {});
  ok(/<td>KINH CL 19MM-F1<\/td>/.test(h2), 'chọn đúng CL 19MM thì giữ nguyên');
});

T('Học công thức cắt từ bóc tách nhiều kích thước, áp lại ra đúng số', () => {
  // cửa đi 2 cánh giả: khung R, C; cánh (R − 120)/2; nẹp C − 58,5 (2 dòng cùng mã, khác dài); kính; gioăng theo chu vi, keo theo m²
  const bt = (R, C) => ({ rong: R, cao: C,
    nhom: [
      { ma: 'K-01', ten: 'KHUNG', loai: 'frame', vi_tri: 'bk1:up bk3:down', goc1: '45', goc2: '45', sl: 2, dai: R, kg_m: 1.3, toi_uu: 1 },
      { ma: 'K-01', ten: 'KHUNG', loai: 'frame', vi_tri: 'bk2:left bk4:right', goc1: '45', goc2: '45', sl: 2, dai: C, kg_m: 1.3, toi_uu: 1 },
      { ma: 'C-01', ten: 'CANH', loai: 'sash', vi_tri: 'bk1:up', goc1: '45', goc2: '45', sl: 4, dai: (R - 120) / 2, kg_m: 1.4, toi_uu: 1 },
      { ma: 'N-01', ten: 'NEP', loai: 'sashBead', vi_tri: 'zt1:0', goc1: '90', goc2: '90', sl: 4, dai: C - 58.5, kg_m: 0.2, toi_uu: 1 },
      { ma: 'N-01', ten: 'NEP', loai: 'sashBead', vi_tri: 'zt1:0', goc1: '90', goc2: '90', sl: 4, dai: Math.round(((R - 120) / 2 - 77.9) * 10) / 10, kg_m: 0.2, toi_uu: 1 },
    ],
    kinh: [{ ten: 'K-A1', loai: 'K638', kieu: 'sashGlass', ky: 'A1,A2', sl: 2, rong: Math.round(((R - 120) / 2 - 87.9) * 10) / 10, cao: C - 120 }],
    pk: [{ ma: 'GK', ten: 'GIOANG', sl: Math.round((2 * (R + C) / 1000) * 100) / 100, dai: '' }, { ma: 'BL', ten: 'BAN LE', sl: 6, dai: '' }, { ma: 'KEO', ten: 'KEO', sl: Math.round((R * C / 1e6 * 4 + 0.5) * 100) / 100, dai: '' }] });
  const mau = [[1400, 2300], [1800, 2300], [1400, 2700], [1800, 2700], [1600, 2500]].map((x) => bt(x[0], x[1]));
  const ct = M.hocCongThuc(mau);
  eq(ct.loi, [], 'không lỗi');
  eq(ct.nhom.map((x) => x.ten + ' ' + M.chuCongThuc(x.dai)), ['KHUNG R', 'KHUNG C', 'CANH (R − 120) / 2', 'NEP (R − 275,8) / 2', 'NEP C − 58,5'], 'đọc ra công thức gọn');
  ok(ct.nhom.every((x) => x.lech <= 0.1), 'mọi thanh khớp ≤ 0,1mm', ct.nhom.map((x) => x.lech));
  eq(ct.kinh.map((x) => M.chuCongThuc(x.rong) + ' | ' + M.chuCongThuc(x.cao)), ['(R − 295,8) / 2 | C − 120'], 'kính');
  eq(ct.pk.map((x) => x.ma + ':' + x.lech).sort(), ['BL:0', 'GK:0', 'KEO:0'], 'phụ kiện theo chu vi / m² / cố định');
  const ap = M.apCongThuc(ct, 2000, 2400, 2), that = bt(2000, 2400);
  eq(ap.nhom.map((x) => x.ma + ' ' + x.dai + ' x' + x.sl).sort(), that.nhom.map((x) => x.ma + ' ' + x.dai + ' x' + x.sl * 2).sort(), 'kích thước mới (chưa học) ra đúng dài, nhân 2 bộ');
  eq(ap.kinh[0].rong + '×' + ap.kinh[0].cao, that.kinh[0].rong + '×' + that.kinh[0].cao, 'kính kích thước mới đúng');
  eq(ap.pk.map((x) => x.ma + ' ' + x.sl).sort(), that.pk.map((x) => x.ma + ' ' + Math.round(x.sl * 2 * 100) / 100).sort(), 'phụ kiện kích thước mới đúng');
  const thieu = M.hocCongThuc(mau.slice(0, 4).concat([Object.assign(bt(1600, 2500), { nhom: bt(1600, 2500).nhom.slice(1) })]));
  ok(thieu.loi.length > 0, 'số thanh đổi theo kích thước → báo lỗi, không đoán', thieu.loi);
  eq(M.hocCongThuc(mau.slice(0, 3)).loi, ['Cần ít nhất 4 kích thước khác nhau.'], 'ít mẫu quá → báo');
});

T('Học công thức: công/vật tư tính theo m² cửa (WindoorCraft làm tròn 0,1 m²)', () => {
  // công lắp: m² cửa làm tròn 0,1 (800×2100 → 1,7; 1000×2100 → 2,1…); gioăng: R + 2C − 0,3 m; vít cố định
  const so = [[800, 2100, 1.7, 4.7], [1000, 2100, 2.1, 4.9], [800, 2400, 1.9, 5.3], [1000, 2400, 2.4, 5.5], [900, 2250, 2, 5.1]];
  const mau = so.map((x) => ({ rong: x[0], cao: x[1], nhom: [{ ma: 'K-01', ten: 'KHUNG', loai: 'frame', vi_tri: 'bk3:up', goc1: '45', goc2: '45', sl: 1, dai: x[0] }], kinh: [],
    pk: [{ ma: 'CONG', ten: 'CONG LAP', sl: x[2], dai: '' }, { ma: 'GK', ten: 'GIOANG', sl: x[3], dai: '' }, { ma: 'VIT', ten: 'VIT', sl: 8, dai: '' }] }));
  const ct = M.hocCongThuc(mau);
  const sx = ct.pk.filter((x) => x.ma === 'CONG')[0];
  eq(sx.sl, { r: 0, c: 0, rc: 1, k: 0, tron: 0.1 }, 'nhận ra m² cửa làm tròn 0,1');
  eq(ct.pk.map((x) => x.ma + ': ' + M.chuSlPk(x.sl)), ['CONG: R × C (m², làm tròn 0,1)', 'GK: R + 2 × C − 0,3', 'VIT: 8'], 'đọc ra dễ hiểu (R, C tính bằng m)');
  const ap = M.apCongThuc(ct, 1537, 2377, 2);
  eq(ap.pk.filter((x) => x.ma === 'CONG')[0].sl, 7.4, '1,537 × 2,377 = 3,65 → 3,7 m²/bộ × 2 bộ');
});

// cửa đi 1 cánh + ô thoáng giả: T = cao ô thoáng
const btD1QT = (R, C, T) => ({ rong: R, cao: C, bien: { t: T },
  nhom: [
    { ma: 'K-01', ten: 'KHUNG', loai: 'frame', vi_tri: 'bk2:left bk4:right', goc1: '45', goc2: '90', sl: 2, dai: C },
    { ma: 'K-01', ten: 'KHUNG', loai: 'frame', vi_tri: 'bk1:up', goc1: '45', goc2: '45', sl: 1, dai: R },
    { ma: 'D-01', ten: 'DO TREN', loai: 'mullion', vi_tri: 'zt1:0', goc1: '90', goc2: '90', sl: 1, dai: R - 70 },
    { ma: 'C-01', ten: 'CANH', loai: 'sash', vi_tri: 'bk2:left bk4:right', goc1: '45', goc2: '45', sl: 2, dai: C - T - 15 },
    { ma: 'C-01', ten: 'CANH', loai: 'sash', vi_tri: 'bk1:up bk3:down', goc1: '45', goc2: '45', sl: 2, dai: R - 80 },
  ],
  kinh: [{ ten: 'K-F1', loai: 'K638', kieu: 'fixedGlass', ky: 'F1', sl: 1, rong: R - 100.6, cao: T - 75.2 }, { ten: 'K-A1', loai: 'K638', kieu: 'sashGlass', ky: 'A1', sl: 1, rong: R - 230.2, cao: C - T - 210.3 }],
  pk: [{ ma: 'CONG', ten: 'CONG LAP', sl: Math.round(R * C / 1e5) / 10, dai: '' }, { ma: 'BL', ten: 'BAN LE', sl: 3, dai: '' }] });

T('Học công thức: cao ô thoáng là một biến T — cửa ô thoáng 400 hay 500 dùng chung một công thức', () => {
  const mau = [[800, 2600, 500], [1000, 2600, 500], [800, 2900, 500], [1000, 2900, 500], [900, 2750, 500], [950, 2700, 400], [850, 2800, 600]].map((x) => btD1QT(x[0], x[1], x[2]));
  const ct = M.hocCongThuc(mau);
  eq(ct.loi, [], 'không lỗi');
  eq(ct.nhom.map((x) => M.chuCongThuc(x.dai)), ['C', 'R', 'R − 70', 'C − T − 15', 'R − 80'], 'cánh = C − T − 15');
  eq(ct.kinh.map((x) => M.chuCongThuc(x.rong) + ' × ' + M.chuCongThuc(x.cao)), ['R − 100,6 × T − 75,2', 'R − 230,2 × C − T − 210,3'], 'kính ô thoáng cao T − 75,2');
  ok(ct.nhom.concat(ct.kinh).every((x) => x.lech <= 0.1), 'khớp mọi mẫu', ct.nhom.map((x) => x.lech));
  const ap = M.apCongThuc(ct, 1100, 2500, 2, { t: 450 }), that = btD1QT(1100, 2500, 450);
  eq(ap.nhom.map((x) => x.dai), that.nhom.map((x) => x.dai), 'kích thước + ô thoáng mới ra đúng');
  eq(ap.kinh.map((x) => x.rong + '×' + x.cao), that.kinh.map((x) => x.rong + '×' + x.cao), 'kính đúng');
  eq(ap.nhom[3].sl, 4, '2 bộ');
  eq(M.hocCongThuc(mau.slice(2, 7)).loi, [], '5 mẫu (R, C, T, hằng số + 1 để kiểm) là đủ');
  eq(M.hocCongThuc(mau.slice(3, 7)).loi, ['Cần ít nhất 5 kích thước khác nhau.'], 'có T thì cần 5 mẫu');
});

T('Thư viện công thức: khoá theo kết cấu cửa (hệ, kính, chiều mở, có ô thoáng) — không theo mã mẫu, kích thước, ô thoáng cao bao nhiêu', () => {
  const ap = (ma, them) => Object.assign(M.apMau({ ky_hieu: 'D01', rong: 900, cao: 2700, so_luong: 1, he_nhom: 1001, kinh: '' }, M.timMau(ma), null, true), them || {});
  const f = ap('D1QT');
  const k = M.chuKyCongThuc(f, 'tim');
  ok(typeof k === 'string' && k.length > 10, 'có khoá', k);
  const f2 = ap('D1QT', { ky_hieu: 'D02', rong: 1000, cao: 2650, so_luong: 3, tren: Object.assign({}, f.tren, { cao: 450 }) });
  eq(M.chuKyCongThuc(f2, 'tim'), k, 'khác kích thước, khác ô thoáng cao → cùng khoá');
  eq(M.chuKyCongThuc(Object.assign({}, f, { ma_mau: '', ten: '' }), 'tim'), k, 'không cần mã mẫu');
  ok(M.chuKyCongThuc(Object.assign({}, f, { mo: 'ngoai' }), 'tim') !== k, 'chiều mở khác → khoá khác');
  ok(M.chuKyCongThuc(Object.assign({}, f, { kinh: 'KINH HOP 24MM' }), 'tim') !== k, 'kính khác → khoá khác (nẹp kính đổi theo độ dày)');
  ok(M.chuKyCongThuc(Object.assign({}, f, { he_nhom: 1002 }), 'tim') !== k, 'hệ khác → khoá khác');
  ok(M.chuKyCongThuc(ap('D1Q'), 'tim') !== k, 'không ô thoáng → khoá khác');
  ok(M.chuKyCongThuc(f, 'lot_long') !== k, 'cách chia đều khác → khoá khác');
  eq(M.chuKyCongThuc(Object.assign({}, f, { he_nhom: null }), 'tim'), null, 'chưa chọn hệ → không có khoá');
  eq(M.bienCua(f), { t: 500 }, 'biến: ô thoáng cao');
  eq(M.bienCua(ap('D1Q')), {}, 'không ô thoáng → không biến');
  eq(M.bienCua(ap('D2QF')), { t: 500, l: 500, p: 500 }, 'ô thoáng + 2 vách bên');
});

T('Mẫu vẽ thử để học: đổi R, C và từng ô phụ đủ để suy công thức; chẵn 24mm cho chia ô không lẻ', () => {
  const ap = (ma, r, c) => M.apMau({ ky_hieu: 'D01', rong: r, cao: c, so_luong: 4, he_nhom: 1001, kieu_so: 'o_cho' }, M.timMau(ma), null, true);
  const f = ap('D1QT', 913, 2687);
  const ds = M.mauHoc(f);
  eq(ds.length, 7, '5 mẫu R, C + 2 mẫu đổi ô thoáng');
  ok(ds.every((s) => s.rong % 24 === 0 && s.cao % 24 === 0), 'chẵn 24mm', ds);
  eq(new Set(ds.map((s) => s.bien.t)).size, 3, 'ô thoáng có 3 giá trị');
  eq(new Set(ds.map((s) => s.rong + 'x' + s.cao + 'x' + s.bien.t)).size, 7, 'không trùng');
  eq(M.hocCongThuc(ds.map((s) => btD1QT(s.rong, s.cao, s.bien.t))).loi, [], 'đủ để suy');
  const f2 = M.cauHinhHoc(f, ds[6]);
  eq([f2.rong, f2.cao, f2.tren.cao, f2.so_luong, f2.kieu_so, f2.ky_hieu], [ds[6].rong, ds[6].cao, ds[6].bien.t, 1, 'phu_bi', 'HOC'], 'cấu hình vẽ thử: đúng kích thước, 1 bộ, không trừ khe');
  eq(f.tren.cao, 500, 'không đổi cấu hình gốc');
  eq(M.chuKyCongThuc(f2, 'tim'), M.chuKyCongThuc(f, 'tim'), 'vẽ thử cùng kết cấu');
  eq(M.mauHoc(ap('D1Q', 900, 2200)).length, 5, 'không ô phụ → 5 mẫu');
  eq(M.mauHoc(ap('D2QF', 2400, 2700)).length, 11, '3 ô phụ → 11 mẫu');
  eq(M.kichThuocVe(f), { R: 913 - f.khe_rong, C: 2687 - f.khe_cao }, 'kích thước vẽ = ô chờ trừ khe');
});

T('Bóc tách bằng công thức đã học: lưu thư viện, tra theo dòng, so với WindoorCraft, xuất/nạp file', () => {
  const ap = (them) => Object.assign(M.apMau({ ky_hieu: 'D01', rong: 1000, cao: 2600, so_luong: 2, he_nhom: 1001, kinh: '' }, M.timMau('D1QT'), null, true), them || {});
  const f = ap();
  const ct = M.hocCongThuc([[800, 2600, 500], [1000, 2600, 500], [800, 2900, 500], [1000, 2900, 500], [900, 2750, 500], [950, 2700, 400], [850, 2800, 600]].map((x) => btD1QT(x[0], x[1], x[2])));
  eq(M.congThucDat(ct), '', 'công thức đạt');
  const tv = M.docThuVien(null);
  eq(Object.keys(tv.ds).length, 0, 'thư viện trống');
  const e = M.ghiCongThuc(tv, f, ct, { he_ten: 'XINGFA 55', deu: 'tim' });
  eq([e.mau, e.he_ten, e.so_mau], ['D1QT', 'XINGFA 55', 7], 'ghi nhãn để người đọc');
  const g = ap({ ky_hieu: 'D07', rong: 1100, cao: 2500, tren: Object.assign({}, f.tren, { cao: 450 }) });
  const bt = M.bocTachCongThuc(tv, g, 'tim');
  ok(bt && bt.nguon === 'cong_thuc', 'có bóc tách từ công thức', bt);
  const wc = btD1QT(1100, 2500, 450);
  eq(bt.nhom.map((x) => x.dai + ' x' + x.sl), wc.nhom.map((x) => x.dai + ' x' + x.sl * 2), 'đúng dài, 2 bộ');
  eq(M.bocTachCongThuc(tv, Object.assign({}, g, { mo: 'ngoai' }), 'tim'), null, 'kết cấu chưa học → không có');
  // so với WindoorCraft
  const wc2 = { nhom: wc.nhom.map((x) => Object.assign({}, x, { sl: x.sl * 2 })), kinh: wc.kinh.map((x) => Object.assign({}, x, { sl: 2 })), pk: wc.pk.map((x) => Object.assign({}, x, { sl: x.sl * 2 })) };
  const s = M.soBocTach(bt, wc2);
  eq([s.khop, s.lech], [true, 0], 'khớp WindoorCraft', s);
  wc2.nhom[3] = Object.assign({}, wc2.nhom[3], { dai: wc2.nhom[3].dai + 3 });
  const s2 = M.soBocTach(bt, wc2);
  eq([s2.khop, s2.lech], [false, 3], 'lệch 3mm → báo', s2);
  ok(/CANH/.test(s2.khac.join(' ')), 'chỉ ra thanh lệch', s2.khac);
  ok(!M.soBocTach(bt, Object.assign({}, wc2, { nhom: wc2.nhom.slice(1) })).khop, 'thiếu thanh → không khớp');
  // công thức hỏng không được lưu
  ok(M.congThucDat({ loi: ['x'], nhom: [], kinh: [], pk: [] }) !== '', 'có lỗi → không đạt');
  ok(M.congThucDat({ loi: [], nhom: [{ ten: 'A', dai: { r: 1, c: 0, k: 0 }, lech: 2 }], kinh: [], pk: [] }) !== '', 'lệch 2mm → không đạt');
  ok(M.congThucDat({ loi: [], nhom: [], kinh: [], pk: [] }) !== '', 'không có thanh nào → không đạt');
  // xuất / nạp file sang máy khác
  const tep = JSON.parse(JSON.stringify(tv));
  eq(tep.loai, 'mn-cong-thuc', 'file có loại');
  const may2 = M.docThuVien(null);
  eq(M.gopThuVien(may2, M.docThuVien(tep)), 1, 'nạp 1 kiểu cửa');
  ok(M.bocTachCongThuc(may2, g, 'tim'), 'máy kia bóc tách được');
  const cu = M.docThuVien(JSON.parse(JSON.stringify(tep)));
  Object.keys(cu.ds).forEach((k) => { cu.ds[k].luc -= 1000; cu.ds[k].he_ten = 'CU'; });
  eq(M.gopThuVien(may2, cu), 0, 'bản cũ hơn không đè');
  eq(M.docThuVien({ loai: 'khac', ds: { a: 1 } }), null, 'file lạ → null');
});

T('Bản vẽ chưa có khung tên riêng thì in slogan mặc định của công ty', () => {
  const ve = M.htmlBanVe([{ ky_hieu: 'D1', so_luong: 1, rong: 900, cao: 2200, svg: '' }], {});
  ok(ve.indexOf('CỬA CHUẨN · NHÀ SANG') >= 0 && ve.indexOf('KIẾN TẠO KHÔNG GIAN') < 0, 'câu mới, không còn câu cũ');
});

T('Mọi phiếu in dùng chung một slogan: mặc định câu mới, có câu riêng thì theo câu riêng', () => {
  const cd = (c) => M.gopCaiDat(c ? { khung_ten: { phu_de: c } } : {}), bg = (c) => Object.assign({}, cd(c).bao_gia);
  const in_ra = { htmlPhieuDatKinh: (c) => M.htmlPhieuDatKinh([], { cai_dat: cd(c) }), htmlPhieuKhaoSat: (c) => M.htmlPhieuKhaoSat([], { cai_dat: cd(c) }), htmlBangVatTu: (c) => M.htmlBangVatTu([], { cai_dat: cd(c) }),
    htmlBangMatDung: (c) => M.htmlBangMatDung([], { cai_dat: cd(c) }), htmlSoBaoHanh: (c) => M.htmlSoBaoHanh([], { cai_dat: cd(c) }), htmlQuyetToan: (c) => M.htmlQuyetToan([], bg(c), { cai_dat: cd(c) }), htmlHopDong: (c) => M.htmlHopDong([], bg(c), { cai_dat: cd(c) }) };
  Object.keys(in_ra).forEach((k) => {
    const md = in_ra[k](''), rieng = in_ra[k]('CÂU <RIÊNG>');
    ok(md.indexOf('CỬA CHUẨN · NHÀ SANG') >= 0 && md.indexOf('KIẾN TẠO KHÔNG GIAN') < 0, k + ': câu mới');
    ok(rieng.indexOf('CÂU &lt;RIÊNG&gt;') >= 0 && rieng.indexOf('CỬA CHUẨN · NHÀ SANG') < 0, k + ': câu riêng');
  });
});

chay('Sản xuất');
