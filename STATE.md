# Trạng thái dự án: Một Nhà · Xưởng nhôm (`sxnhom`)

- **Trạng thái**: Hoàn thành nâng cấp **Phần mềm web xưởng v0.6.0** + **Tiện ích Chrome v0.3.2**
- **Done**:
  - **Theo dõi Tạm ứng · Công nợ & Chi phí phát sinh theo đơn (`POST /api/w/don/<ma>/thu-chi`, `D.doiThuChi`)**: Ghi nhận tiền khách đã thanh toán (`da_thu`), tự tính công nợ còn phải thu (`con_no`), chi phí phát sinh phụ (`chi_phu` — vận chuyển, keo, vật tư phụ) và lãi ròng thực tế (`lai_rong`) trong chi tiết đơn & Báo cáo tháng.
  - **Kho nhôm dư / Tận dụng đề-xê ≥ 600mm (`M.toiUuCay` với `tuy.de_xe`, `/api/w/de-xe`, `/luu-de-xe`, `/ap-de-xe`)**: Thuật toán tối ưu cắt ưu tiên khớp thanh nhôm dư (Best-Fit) cùng mã & màu trước khi cắt cây nguyên 5.8m; tổ cắt/kho lưu đề-xê ≥ 600mm từ đơn đã cắt và áp dụng tự động cho đơn mới.
  - **Khôi phục dữ liệu 1-click từ file sao lưu JSON (`POST /api/w/khoi-phuc`)**: Chủ xưởng tải lên file `.json` sao lưu ngay trong trang Cài đặt để khôi phục toàn bộ đơn hàng, lịch sử, kho đề-xê và cài đặt khi chuyển máy chủ.
  - **Tự làm mới (Auto-refresh 25s) bảng Việc của tôi**: Tự động cập nhật danh sách việc cho thợ trên điện thoại/màn hình xưởng mỗi 25 giây + nút `↻ Làm mới` tức thì.
  - **Deep-link bộ cửa từ Tem nhãn (`/don/<ma>?bo=<id>`)**: Liên kết trực tiếp từng bộ cửa trên tem nhãn; khi mở `/don/<ma>?bo=<id>` tự động tô sáng (`.bo.chon-bo`) và cuộn tới đúng bộ cửa cần thao tác.
  - **Bản v0.5.0 & v0.3.2 trước đó**: In Tem nhãn thành phẩm (`/tem/<ma>`), Biên bản bàn giao (`/phieu-giao/<ma>`), Quản lý tiến độ Phụ kiện kho (`/api/w/don/<ma>/pk`, `/tai/<ma>-pk.xlsx`), Bảng việc Kho (`viec_kho`), Sơ đồ cắt thanh nhôm trực quan, Đổi mã PIN (`/api/w/doi-pin`), Xuất Báo cáo tháng Excel.
- **In progress**:
  - Không còn.
- **Next**:
  - Đẩy commit `v0.6.0` lên GitHub `thanhmotnha/sxnhom` và triển khai lên máy chủ xưởng `sxnhom.motnha.vn`.
- **Commit**: Cập nhật v0.6.0 (server) & v0.3.2 (extension).
