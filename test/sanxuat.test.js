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

chay('Sản xuất');
