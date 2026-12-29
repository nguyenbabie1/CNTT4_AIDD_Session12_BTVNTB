# Bảng kiểm bản 0.2 (lưu thành docs/evidence/verification.md)

Link chạy: `https://<dien-url-ban-chay-render-cua-ban>.onrender.com`                          Commit gắn tag v0.2: `(cập nhật sau khi gắn tag v0.2)`

## Đỏ rồi xanh

| Task | Test trượt lúc đỏ (tên, lý do) | Kết quả lúc xanh | `git diff` tệp test trống? |
|---|---|---|---|
| Task 1: Từ chối lịch đã hủy | `rejects cancelling an already cancelled single booking with 409`, `rejects cancelling following occurrences when target booking is already cancelled` — trượt vì API trả `200` thay vì `409` (`docs/evidence/red-1.txt`) | 10/10 pass (`docs/evidence/green-1.txt`, commit `276e512`) | Có (trống) |
| Task 2: Từ chối lịch đã bắt đầu | `rejects cancelling a booking that already started in the past`, `rejects cancelling at exact start time boundary while allowing 1 minute later`, `rejects cancelling following occurrences when target occurrence already started` — trượt vì API trả `200` thay vì `409` (`docs/evidence/red-2.txt`) | 13/13 pass (`docs/evidence/green-2.txt`, commit `c962beb`) | Có (trống) |

## Thử bỏ quy tắc

| Quy tắc tạm bỏ | Test nào trượt | Đã khôi phục? |
|---|---|---|
| Tạm bỏ kiểm tra `startAt.getTime() <= now.getTime()` trong `server/cancel-rules.js` (không sửa test, không commit) | 3 test đều trượt (`expected: 409, actual: 200`): `rejects cancelling a booking that already started in the past`, `rejects cancelling at exact start time boundary while allowing 1 minute later`, `rejects cancelling following occurrences when target occurrence already started` | Có (`git restore server/cancel-rules.js`, `npm test` xanh lại 13/13) |

## Thử trên trình duyệt

| Tiêu chí | Ở máy (`http://localhost:5191`) | Trên mạng |
|---|---|---|
| AC1: Hủy lịch chưa bắt đầu thành công, thẻ chuyển `Đã hủy`, tải lại trang vẫn còn, khung giờ trên `Phòng họp` mở lại | [ ] Chờ kiểm tra tay trên trình duyệt | [ ] Chờ kiểm tra sau deploy |
| AC2: Từ chối hủy lịch đã hủy (API trả `409`, thẻ `Đã hủy` không còn nút `Hủy lịch`) | [ ] Chờ kiểm tra tay trên trình duyệt | [ ] Chờ kiểm tra sau deploy |
| AC3: Từ chối hủy lịch đã bắt đầu (`14/12/2026`), modal đóng, hiện lỗi `Không thể hủy lịch đã bắt đầu`, thẻ giữ nguyên `Đã đặt` | [ ] Chờ kiểm tra tay trên trình duyệt | [ ] Chờ kiểm tra sau deploy |
| AC4: Từ chối hủy chuỗi lặp (`scope: "following"`) khi buổi chọn đã hủy/đã bắt đầu | [ ] Chờ kiểm tra tay trên trình duyệt | [ ] Chờ kiểm tra sau deploy |
| AC5: Dữ liệu bản 0.1 còn nguyên (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`), định dạng `DD/MM/YYYY`, dạng thẻ, màu `#b3121b` | [ ] Chờ kiểm tra tay trên trình duyệt | [ ] Chờ kiểm tra sau deploy |

## Dữ liệu từ bản 0.1

- Schema SQLite (`rooms`, `bookings`) trong `server/db.js` giữ nguyên hoàn toàn từ bản `v0.1`, không chạy migration phá hủy dữ liệu.
- Các lịch mẫu tạo từ `v0.1` (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`) vẫn tồn tại nguyên vẹn trong `server/data.db` khi khởi động bản `v0.2`.
- Toàn bộ test tự động chạy trên file SQLite tạm trong `os.tmpdir()`, không chạm vào `server/data.db`.

## Cách quay lại bản 0.1

```bash
git checkout v0.1
npm install
npm run build
npm start
```

Hoặc trên dịch vụ deploy (Render): chọn **Rollback** về commit gắn tag `v0.1`. Do không đổi schema CSDL, dữ liệu `server/data.db` tương thích ngược hoàn toàn với bản `v0.1`.
