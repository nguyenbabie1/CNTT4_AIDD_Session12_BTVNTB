# Changelog

Mọi thay đổi đáng chú ý của dự án **Đặt phòng họp** được ghi nhận tại đây.

## [0.2.0] - 2026-12-29

### Thêm mới (Added)
- **Quy tắc từ chối khi hủy lịch (`server/cancel-rules.js`):**
  - Từ chối hủy lịch **đã hủy** với mã `409 Conflict` (`Lịch này đã được hủy trước đó`), áp dụng cho cả lịch đơn và chuỗi lặp (`scope: "following"`).
  - Từ chối hủy lịch **đã bắt đầu** (`startAt <= now`, bao gồm đúng mốc giờ bắt đầu) với mã `409 Conflict` (`Không thể hủy lịch đã bắt đầu`), áp dụng cho cả lịch đơn và chuỗi lặp.
  - Hỗ trợ kiểm soát mốc thời gian `APP_NOW` khi chạy test tự động (`tests/cancel-rules.test.js`).
- **Tài liệu triển khai & bằng chứng TDD:**
  - Thêm `docs/deploy.md` hướng dẫn triển khai lên Render (Node.js >= 22.13) và quy trình rollback về `v0.1`.
  - Thêm `docs/plans/cancel-booking-rules.md`, `docs/delegation-log.md` và bằng chứng Đỏ/Xanh tại `docs/evidence/`.

### Cải tiến & Sửa lỗi (Changed / Fixed)
- Đóng modal xác nhận hủy trong `src/MyBookingsView.jsx` khi API trả lỗi `409` để hiển thị rõ thông báo từ chối trên giao diện `Lịch của tôi`.
- Bọc `JSON.parse` trong `try/catch` tại `PATCH /api/bookings/:id/cancel` (`400 Bad Request` thay vì crash tiến trình khi nhận JSON lỗi).
- Chặn fail-open trong `parseBookingStart` / `evaluateCancelEligibility` khi ngày hoặc giờ không đúng định dạng.

### Tương thích dữ liệu
- Giữ nguyên hoàn toàn schema và dữ liệu `server/data.db` từ bản `v0.1`.

## [0.1.0] - 2026-12-29

### Khởi tạo
- Bản nền `starter-booking-app` gồm 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`), hỗ trợ đặt lịch đơn, đặt lịch lặp hằng tuần, hủy lịch đổi trạng thái và 8 test cơ bản.
