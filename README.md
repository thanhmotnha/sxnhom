# sxnhom — Một Nhà · Xưởng nhôm

Hai phần dùng chung một bộ logic sản xuất (`src/mnwd-sanxuat.js`):

| Thư mục | Là gì |
| --- | --- |
| `dist/extension/` | Tiện ích Chrome **Một Nhà · Vẽ cửa** cho WindoorCraft (ln.windoorcraft.com): vẽ cửa theo mẫu, báo giá, giá vốn/lãi (ẩn bằng PIN cho nhân viên), bản vẽ sản xuất tiếng Việt, tem nhãn thành phẩm, phiếu bàn giao, file cắt nhôm Excel, gửi máy cắt. |
| `server/` | **Phần mềm xưởng sxnhom.motnha.vn (v0.6.1)**: nhận đơn từ tiện ích (có phiên bản), đăng nhập SĐT + PIN theo vai trò, duyệt đơn, tiến độ từng bộ (cắt → lắp ráp → KCS → giao → lắp đặt), quản lý kho kính & phụ kiện, tận dụng nhôm dư (đề-xê ≥ 600mm), theo dõi tạm ứng / công nợ / chi phí phụ theo đơn, báo cáo doanh thu / lãi ròng / hao hụt nhôm, sao lưu & khôi phục JSON 1-click, trang `/may` + chương trình tự lấy file cho máy cắt Haffner. Hướng dẫn cài: `server/HUONG_DAN_MAY_CHU.txt`. |

## Cài tiện ích (một lần mỗi máy)
1. Tải file `MN-Ve-cua-vX.Y.Z.zip` ở mục **Releases** của kho này, giải nén, chép thư mục `MN-Ve-cua` vào chỗ cố định (VD `C:\MotNha\MN-Ve-cua`). Hướng dẫn từng bước cho nhân viên: `HUONG_DAN.txt` trong thư mục đó.
2. Chrome → `chrome://extensions` → bật *Developer mode* → *Load unpacked* → chọn thư mục `MN-Ve-cua` (cùng nội dung với `dist/extension`).
3. Từ đó tiện ích **tự cập nhật**: mỗi lần mở WindoorCraft nó hỏi `dist/phat-hanh.json` trên kho này, tải bản mới, **kiểm chữ ký** rồi mới chạy. Mất mạng thì dùng bản đã tải lần trước, hoặc bản đi kèm tiện ích.

## Phát hành bản mới
```
npm test                                   # dựng + chạy toàn bộ phép thử
MNWD_KHOA=/duong/dan/khoa-ky-phat-hanh.pem node phat-hanh.js "ghi chú"
git add -A && git commit -m "vX.Y.Z" && git push origin main
# gói cài cho máy mới: nén dist/extension thành thư mục MN-Ve-cua → MN-Ve-cua-vX.Y.Z.zip, đính vào GitHub Release vX.Y.Z
```
Khoá riêng `khoa-ky-phat-hanh.pem` **không** nằm trong kho (giữ ở máy của công ty). Bản không có chữ ký đúng sẽ không bao giờ chạy trên máy nào, kể cả khi kho GitHub bị sửa. Đổi khoá thì phải cài lại tiện ích một lần trên mỗi máy.

## Mã nguồn
`src/` (lõi, xem trước, sản xuất, điều khiển WindoorCraft, giao diện, bộ nạp), `test/` (Node + Playwright), `build.js`.
