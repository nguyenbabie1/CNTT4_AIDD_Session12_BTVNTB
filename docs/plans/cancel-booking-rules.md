# Kế hoạch tính năng: Quy tắc từ chối khi hủy lịch (`cancel-booking-rules`)

## 1. Mục tiêu (Bản 0.2)

Bổ sung quy tắc từ chối ở nghiệp vụ hủy lịch đặt phòng (`PATCH /api/bookings/:id/cancel` và giao diện `Lịch của tôi`) để ngăn hủy các lịch không hợp lệ:
- **Không hủy lịch đã hủy** (từ chối hủy lần 2).
- **Không hủy lịch đã bắt đầu** (từ chối khi thời điểm bắt đầu `<=` thời điểm hiện tại).

Tuân thủ toàn bộ quy ước trong `AGENTS.md`: hủy lịch chỉ đổi trạng thái thành `Đã hủy` (không xóa dòng), ngày hiển thị `DD/MM/YYYY`, danh sách dùng thẻ (card), màu chủ đạo `#b3121b`.

---

## 2. Tiêu chí nghiệm thu (5 tiêu chí — 3 trường hợp từ chối)

1. **AC1 — Hủy thành công lịch chưa bắt đầu (hợp lệ):**
   - *Làm gì:* Đặt một lịch tương lai cho `Nam` (ví dụ `2099-07-01`, `09:00–10:00`, `Phòng Sen`), mở `Lịch của tôi`, bấm `Hủy lịch` → `Xác nhận hủy`.
   - *Thấy gì:* API trả `200`, thẻ đổi nhãn sang `Đã hủy` (không bị xóa, tải lại trang vẫn còn), nút `Hủy lịch` biến mất; trên `Phòng họp` ngày `01/07/2099`, khung `09:00–10:00` trống trở lại và đặt mới được.
2. **AC2 — Từ chối hủy lịch đã hủy (từ chối #1):**
   - *Làm gì:* Sau khi đã hủy thành công lịch `2099-07-02 09:00–10:00`, gửi lại `PATCH /api/bookings/:id/cancel` lần thứ 2.
   - *Thấy gì:* API trả `409` với thông báo tiếng Việt `Lịch này đã được hủy trước đó`, dữ liệu bản ghi không thay đổi; trên trình duyệt thẻ `Đã hủy` không có nút `Hủy lịch`.
3. **AC3 — Từ chối hủy lịch đã bắt đầu (từ chối #2):**
   - *Làm gì:* Gọi hủy (hoặc bấm `Hủy lịch` → `Xác nhận hủy` trên trình duyệt) đối với lịch có thời điểm bắt đầu ở quá khứ hoặc đúng bằng thời điểm hiện tại (ví dụ lịch mẫu `14/12/2026 · 09:00–10:00` khi hiện tại là `29/12/2026`).
   - *Thấy gì:* API trả `409` với thông báo `Không thể hủy lịch đã bắt đầu`, giao diện hiển thị rõ thông báo từ chối này và lịch vẫn giữ nguyên trạng thái `Đã đặt`.
4. **AC4 — Từ chối hủy chuỗi lặp (`scope: "following"`) nếu buổi đang chọn đã hủy hoặc đã bắt đầu (từ chối #3):**
   - *Làm gì:* Gửi `PATCH /api/bookings/:id/cancel` với `{scope: "following"}` cho một buổi trong chuỗi lặp đã ở trạng thái `cancelled` hoặc đã bắt đầu.
   - *Thấy gì:* API trả `409` với đúng lý do từ chối và không làm thay đổi trạng thái các buổi còn lại trong chuỗi.
5. **AC5 — Giữ nguyên dữ liệu bản 0.1:**
   - *Làm gì:* Khởi động bản 0.2 trên cơ sở dữ liệu `server/data.db` của bản 0.1.
   - *Thấy gì:* Toàn bộ 3 phòng và các lịch tạo từ bản 0.1 (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`) vẫn tồn tại, hiển thị đúng định dạng `DD/MM/YYYY` và hoạt động bình thường.

---

## 3. Cách giữ nguyên dữ liệu đang có từ bản 0.1

- Không thay đổi cấu trúc bảng `rooms` và `bookings` trong `server/db.js` (các cột `date`, `start_time`, `status`, `series_id` đã có sẵn từ `v0.1`).
- Không xóa bản ghi khi hủy (`UPDATE bookings SET status = 'cancelled'`).
- Toàn bộ test tự động chạy trên file SQLite tạm trong `os.tmpdir()` thông qua `tests/support/app-server.js`, không chạm vào `server/data.db`.

---

## 4. Danh sách task theo TDD

### Task 1 — Từ chối hủy lịch đã hủy (Đỏ → Xanh)
- **Test cần viết (`tests/cancel-rules.test.js`):**
  1. Hủy một lịch đơn lần 2 trả `409` kèm lỗi `Lịch này đã được hủy trước đó`, trạng thái vẫn là `cancelled`.
  2. Hủy chuỗi lặp (`scope: "following"`) từ một buổi đã hủy trả `409` và giữ nguyên các buổi chưa hủy phía sau.
- **Triển khai sau khi Đỏ:**
  - Tách module `server/cancel-rules.js` chứa hàm kiểm tra điều kiện hủy (`evaluateCancelEligibility`).
  - Áp dụng trong `PATCH /api/bookings/:id/cancel` tại `server/index.js`.
- **Cách kiểm trên trình duyệt:**
  - Hủy một lịch tương lai trên `Lịch của tôi` → xác nhận thẻ chuyển `Đã hủy`, nút `Hủy lịch` biến mất; tải lại trang thẻ vẫn ở trạng thái `Đã hủy`.

### Task 2 — Từ chối hủy lịch đã bắt đầu (Đỏ → Xanh)
- **Test cần viết (`tests/cancel-rules.test.js`):**
  1. Hủy lịch có thời điểm bắt đầu trước `now` (đã qua) trả `409` kèm lỗi `Không thể hủy lịch đã bắt đầu`, trạng thái vẫn là `booked`.
  2. Hủy lịch có thời điểm bắt đầu đúng bằng `now` (mốc biên) trả `409` kèm lỗi `Không thể hủy lịch đã bắt đầu`.
  3. Hủy chuỗi lặp (`scope: "following"`) tại buổi đã bắt đầu trả `409` và không hủy các buổi tương lai phía sau.
  4. Hủy lịch có thời điểm bắt đầu sau `now` (ví dụ sau 1 phút) vẫn thành công `200`.
  *(Dùng biến môi trường `APP_NOW` truyền qua `startTestServer({APP_NOW: ...})` để test mốc biên chính xác, không phụ thuộc đồng hồ máy; khi chạy thật không đặt `APP_NOW` thì dùng `new Date()`).*
- **Triển khai sau khi Đỏ:**
  - Bổ sung kiểm tra thời điểm bắt đầu trong `server/cancel-rules.js` và nối vào `server/index.js`.
- **Cách kiểm trên trình duyệt:**
  - Mở `Lịch của tôi`, bấm `Hủy lịch` → `Xác nhận hủy` ở lịch quá khứ (`14/12/2026 · 09:00–10:00`) → thấy báo lỗi từ chối, lịch vẫn `Đã đặt`.

### Task 3 — Hiển thị thông báo từ chối rõ ràng trên giao diện `Lịch của tôi`
- **Kiểm tra & cải tiến (`src/MyBookingsView.jsx`):**
  - Khi API trả `409` lúc xác nhận hủy trong modal, đóng modal xác nhận để người dùng nhìn thấy ngay thanh thông báo lỗi tiếng Việt (`.feedback.error`) phía trên danh sách lịch và giữ nguyên trạng thái `Đã đặt`.
- **Cách kiểm trên trình duyệt:**
  - Kiểm tra đầy đủ AC1–AC5 trên bản build thật (`npm run build && npm start`), kiểm tra cả desktop và kích thước điện thoại, xác nhận không có lỗi console.
