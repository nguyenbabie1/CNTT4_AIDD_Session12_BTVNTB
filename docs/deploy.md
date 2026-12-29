# Hướng dẫn triển khai (Deploy) — Ứng dụng Đặt phòng họp

## 1. Yêu cầu môi trường

- **Node.js:** `>= 22.13.0` (ứng dụng dùng `node:sqlite` tích hợp sẵn trong Node.js 22.13+, không cần cài driver SQLite rời).
- **Lệnh build frontend:** `npm run build` (tạo thư mục `dist/`).
- **Lệnh chạy server (phục vụ cả API lẫn frontend `dist/`):** `npm start` (đọc biến môi trường `PORT`, mặc định `5191`).
- **Health check:** `GET /api/health` trả về `200 {"ok":true}`.

---

## 2. Triển khai lên Render (Khuyến nghị — Gói miễn phí)

1. Đẩy mã nguồn lên GitHub (nhánh `main`).
2. Đăng nhập [render.com](https://render.com) → chọn **New +** → **Web Service**.
3. Kết nối repository GitHub của bạn và cấu hình:
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Trong mục **Environment Variables**, thêm:
   - `NODE_VERSION` = `22.18.0` *(bắt buộc để Render dùng Node.js >= 22.13)*
   - *(Tùy chọn)* `TZ` = `Asia/Ho_Chi_Minh` *(để mốc giờ hệ thống khớp giờ Việt Nam khi so sánh lịch đã bắt đầu)*
   - *(Không đưa bất kỳ mật khẩu, token hay khóa bí mật nào vào repo hoặc log)*
5. Bấm **Create Web Service** và đợi build hoàn tất.

---

## 3. Kiểm tra sau khi triển khai

1. Mở `<URL-bản-chạy>/api/health` → thấy `{"ok":true}`.
2. Mở `<URL-bản-chạy>` trên trình duyệt:
   - Kiểm tra tab `Lịch của tôi` hiển thị dữ liệu mẫu đúng định dạng `DD/MM/YYYY`.
   - Thử bấm `Hủy lịch` → `Xác nhận hủy` với lịch đã bắt đầu (`14/12/2026`) → thấy thông báo `Không thể hủy lịch đã bắt đầu` và thẻ vẫn giữ trạng thái `Đã đặt`.
   - Đặt một lịch ở ngày tương lai (ví dụ `01/07/2099`), sang `Lịch của tôi` hủy thành công → thẻ chuyển `Đã hủy`, tải lại trang vẫn còn, khung giờ trên `Phòng họp` trống trở lại.
3. Ghi `<URL-bản-chạy>` vào dòng đầu của `README.md` và `docs/evidence/verification.md`.

---

## 4. Lưu ý về dữ liệu SQLite trên Free Tier

- Ứng dụng lưu dữ liệu vào `server/data.db` (hoặc đường dẫn biến môi trường `DB_PATH`).
- Trên gói miễn phí của Render, ổ đĩa là ephemeral (dữ liệu sẽ khởi tạo lại về dữ liệu mẫu khi service sleep/redeploy). Nếu muốn lưu bền vững lâu dài, gắn Persistent Disk và đặt `DB_PATH=/var/data/data.db`.

---

## 5. Cách quay lại bản 0.1 (Rollback)

Nếu bản `v0.2` phát sinh lỗi trên môi trường chạy thật:

```bash
git checkout v0.1
npm install
npm run build
npm start
```

Hoặc trên GitHub/Render: chọn **Rollback** về commit của tag `v0.1` (hoặc `git revert <commit-v0.2> && git push`). Do bản `v0.2` không thay đổi cấu trúc bảng SQLite, dữ liệu trong `server/data.db` hoàn toàn tương thích khi quay về `v0.1`.
