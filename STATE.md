# Trạng thái dự án: Một Nhà · Xưởng nhôm (`sxnhom`)

- **Trạng thái**: Hoàn thành nâng cấp **Phần mềm web xưởng v0.5.0** + **Tiện ích Chrome v0.3.2**
- **Done**:
  - **In Tem nhãn thành phẩm (`/tem/<ma>`, `M.htmlTem`)**: In tem A4 2 cột dán từng cánh/khung cửa (`1/SL`, `2/SL`…), ghi mã đơn, ký hiệu, kích thước `R × C mm`, hệ nhôm, loại kính, vị trí lắp, khách hàng & công trình. Hỗ trợ in cả đơn hoặc từng bộ (`?bo=<id>`).
  - **Biên bản bàn giao & nghiệm thu (`/phieu-giao/<ma>`, `M.htmlPhieuGiao`)**: In phiếu bàn giao A4 chuẩn công trình (bảng quy cách, SL, diện tích m², tổng cộng, cam kết nghiệm thu và chữ ký 3 bên: Bên giao, Kỹ thuật lắp đặt, Chủ đầu tư).
  - **Quản lý tiến độ Phụ kiện kho (`POST /api/w/don/<ma>/pk`, `GET /tai/<ma>-pk.xlsx`)**: Theo dõi trạng thái từng mã phụ kiện (`Chưa soạn` / `Đã soạn` / `Thiếu vật tư`), lọc theo trạng thái, xuất phiếu kho phụ kiện ra Excel.
  - **Bảng việc Kho trên trang Việc của tôi (`viec_kho`)**: Tự động nhắc việc cho Thủ kho, Điều phối và Chủ khi đơn đang sản xuất còn kính chưa đặt/chưa về hoặc phụ kiện chưa soạn/thiếu.
  - **Sơ đồ cắt thanh nhôm trực quan (`tabCat`)**: Hiển thị thanh tỷ lệ trực quan (`.thanh-cay`, `.doan-cay`) cho từng cây nhôm nguyên (các đoạn cắt + phần dư mm).
  - **Lọc nhanh bộ cửa theo bước sản xuất (`tabBo`)**: Các nút lọc nhanh theo từng công đoạn (`Chờ cắt`, `Đã cắt`, `Đang lắp`, `Chờ KCS`, `KCS đạt`, `Đã giao`, `Đã lắp`) ngay trong chi tiết đơn.
  - **Nhân viên tự đổi mã PIN (`POST /api/w/doi-pin`)**: Hộp thoại đổi PIN ngay trên thanh đầu trang.
  - **Xuất Báo cáo tháng ra Excel (`GET /tai/bao-cao-<YYYY-MM>.xlsx`)** & **Sao lưu toàn bộ dữ liệu xưởng (`GET /tai/sao-luu.json`)** dành cho Chủ xưởng.
  - **Tiện ích Chrome v0.3.2**: Bổ sung nút **Tem nhãn** và **Phiếu giao** trực tiếp trên thanh Sản xuất của tiện ích WindoorCraft.
- **In progress**:
  - Không còn.
- **Next**:
  - Triển khai bản cập nhật `v0.5.0` lên máy chủ xưởng `sxnhom.motnha.vn` hoặc bổ sung tính năng theo yêu cầu thực tế của xưởng.
- **Commit**: Cập nhật v0.5.0 (server) & v0.3.2 (extension).
