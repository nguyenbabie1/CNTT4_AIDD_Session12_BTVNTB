# Đặt phòng họp (`meeting-room-booking`)

- **Địa chỉ bản chạy thật (v0.2):** `https://<dien-url-ban-chay-render-cua-ban>.onrender.com` *(cập nhật link thật sau khi deploy theo `docs/deploy.md`)*

---

## Tổng quan

Ứng dụng web đặt phòng họp (Node.js `>= 22.13` với `node:sqlite`, React 19 + Vite 7).  
Bản **0.2** bổ sung các quy tắc từ chối khi hủy lịch theo quy trình **Plan → TDD (Đỏ → Xanh) → Mutation check → Phát hành**:

- Không cho hủy lịch **đã hủy** (`409 Conflict`).
- Không cho hủy lịch **đã bắt đầu** (`409 Conflict`).
- Hiển thị thông báo từ chối rõ ràng trên giao diện `Lịch của tôi` và bảo toàn toàn bộ dữ liệu từ bản `v0.1`.

## Chạy tại máy

```bash
npm install
npm test
npm run build
npm start
```

Sau khi chạy `npm start`, mở trình duyệt tại `http://localhost:5191`.

## Tài liệu & Bằng chứng (Session 12)

- Kế hoạch tính năng & tiêu chí nghiệm thu: `docs/plans/cancel-booking-rules.md`
- Nhật ký giao việc cho AI: `docs/delegation-log.md`
- Bằng chứng TDD (Đỏ / Xanh) và bảng kiểm: `docs/evidence/red-1.txt`, `docs/evidence/green-1.txt`, `docs/evidence/red-2.txt`, `docs/evidence/green-2.txt`, `docs/evidence/verification.md`
- Hướng dẫn đưa lên mạng & rollback: `docs/deploy.md`
- Release notes: `CHANGELOG.md`
