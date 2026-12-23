# Đóng góp

Báo lỗi, góp ý và pull request đều được chào đón, bằng tiếng Việt hoặc tiếng Anh.

## Thêm một bài mẫu

1. Mở `public/samples.js`, chép một bài có sẵn và đổi `_id` (ví dụ `mau4`).
2. Tự viết nội dung và tự vẽ hình SVG. Không chép bài hay hình của người khác.
3. Mỗi bước cần một nhóm `<g data-step="k">`. Hình chỉ hiện ở một bước thì dùng `only(k, ...)`.
4. Ghi lưu ý an toàn, nhất là với kéo, keo nóng, lửa và chi tiết nhỏ.
5. Chạy `npm test`: bài kiểm tra sẽ báo nếu thiếu mục hoặc thiếu hình.

## Sửa code

- Chạy `npm ci`, `npm run build`, `npm start`, rồi mở http://localhost:3000.
- `npm test` dùng AI giả, không tốn tiền và không cần khóa.
- Không bao giờ đưa khóa API vào code, issue hay ảnh chụp màn hình.
