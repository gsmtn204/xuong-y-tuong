# Xưởng ý tưởng vẽ và thủ công

Ứng dụng web tiếng Việt: chọn một chủ đề, AI gợi ý ý tưởng vẽ hoặc làm đồ thủ công, rồi viết hướng dẫn chi tiết từng bước kèm ảnh minh họa.

## Tính năng

- Chọn chủ đề có sẵn (Tết, Trung thu, quà tặng...) hoặc tự gõ, chọn Vẽ hay Thủ công.
- Lọc theo độ tuổi, trình độ, độ khó, thời gian và nguyên liệu sẵn có.
- Mô tả ý tưởng riêng và làm hướng dẫn ngay.
- Mỗi ý tưởng có ảnh mẫu do AI vẽ (SVG) và ghi rõ điểm khác biệt so với các mẫu quen thuộc.
- Tải thêm ý tưởng, đổi hoặc chỉnh từng mẫu.
- Hướng dẫn có nguyên liệu, dụng cụ, lưu ý an toàn và ảnh cho từng bước.
- Đánh dấu bước đã xong, lưu và sao chép hướng dẫn.

## Cách chạy

**Phần AI chỉ hoạt động khi trang được mở trong claude.ai**, vì trang gọi AI qua `window.claude`. Không cần khóa API.

- Bản đang chạy: https://claude.ai/artifact/BjvAADMB2KcemM4FYy54zU (hiện chỉ chủ sở hữu mở được).
- Mở `index.html` trực tiếp trên máy hoặc qua GitHub Pages: xem được giao diện, nhưng không tạo được ý tưởng hay hướng dẫn.

Muốn chạy độc lập ngoài claude.ai thì cần thêm một máy chủ nhỏ giữ khóa API và thay các lệnh gọi `sample(...)` trong `index.html`. Không đặt khóa API trong `index.html`.

Ý tưởng và hướng dẫn đã lưu nằm trong `localStorage` của trình duyệt, nên không chuyển sang máy hay trình duyệt khác.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Toàn bộ ứng dụng (HTML, CSS, JavaScript), không cần cài đặt hay build |
| `skills/tim-y-tuong-ve-thu-cong/SKILL.md` | Skill cho Claude: tìm và tổng hợp nguồn ý tưởng vẽ, thủ công |

Khi đăng `index.html` thành một artifact mới, đổi hằng số `ART` trong file sang link của artifact đó để nút mở tab mới trỏ đúng chỗ.
