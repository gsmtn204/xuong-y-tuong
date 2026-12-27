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

Cần Node.js 22 trở lên.

```bash
npm ci
npm run build
npm start        # mở http://localhost:3000
npm test         # chạy thử với AI giả, không tốn tiền
```

## Bản Windows (.exe)

```bash
cd desktop
npm ci
npm run exe      # tạo desktop/dist/XuongYTuong.exe
npm start        # mở thử bản desktop, không đóng gói
```

File `.exe` chạy ngay, không cần cài đặt. File chưa có chữ ký số nên Windows SmartScreen có thể cảnh báo ở lần mở đầu. Bản này luôn dùng khóa API do người dùng nhập; không nhúng khóa vào file `.exe`, vì ai cũng lấy ra được.

## Các AI dùng được

| AI | Chi phí | Ghi chú |
|---|---|---|
| Gemini | Có gói miễn phí | Điều khoản của Google yêu cầu người dùng từ 18 tuổi và **không cho dùng trong ứng dụng hướng tới hoặc có khả năng được người dưới 18 tuổi dùng**. Nội dung ở gói miễn phí có thể được Google sử dụng. |
| OpenRouter | Miễn phí khoảng 50 lượt mỗi ngày | Mỗi lần chọn ngẫu nhiên một AI miễn phí. |
| ChatGPT | Trả tiền | Dùng khóa API của OpenAI, khác với gói ChatGPT Plus. |
| Claude | Trả tiền | Dùng khóa API của Anthropic, khác với gói Claude Pro. |

Danh sách AI và model nằm trong `src/providers.js`. Tên model và gói miễn phí hay thay đổi; trong app có mục "Model khác…" để tự nhập tên model.

## Ai trả tiền AI?

Có hai cách, chọn bằng một biến môi trường (khóa chung chỉ dùng được với Claude):

| Cách | Thiết lập | Người dùng cần làm gì |
|---|---|---|
| Mỗi người tự nhập khóa | Không đặt `ANTHROPIC_API_KEY` | Nhập khóa API của mình ở đầu trang. Khóa đi thẳng từ trình duyệt tới nhà cung cấp AI, không qua máy chủ của app. |
| Chủ app trả chung | Đặt `ANTHROPIC_API_KEY` trên máy chủ | Không cần gì. Ai muốn dùng nhiều hơn vẫn có thể nhập khóa riêng. |

### Biến môi trường

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `ANTHROPIC_API_KEY` | trống | Khóa chung. Chỉ đặt trong phần cài đặt của máy chủ, không ghi vào code. |
| `MODEL` | `claude-opus-5-6` | Model dùng với khóa chung. Rẻ hơn: `claude-sonnet-5-6`, `claude-haiku-5-5`. |
| `DAILY_LIMIT_PER_IP` | `40` | Số lần gọi AI mỗi ngày cho một địa chỉ mạng (chỉ tính khóa chung). |
| `DAILY_LIMIT_TOTAL` | `300` | Tổng số lần gọi AI mỗi ngày của cả app (chỉ tính khóa chung). |
| `TRUST_PROXY` | trống | Đặt `1` khi app chạy sau đúng một lớp proxy của nhà cung cấp, để đếm lượt theo người dùng thật. |
| `PORT` | `3000` | Cổng của máy chủ. |

Một lượt gợi ý 6 ý tưởng dùng 7 lần gọi AI (1 lần nghĩ ý tưởng, 6 lần vẽ ảnh); mở một hướng dẫn dùng thêm 2 lần.

**Trước khi mở cho cộng đồng bằng khóa chung**, đặt thêm hạn mức chi tiêu trong Claude Console. Bộ đếm lượt của app nằm trong bộ nhớ nên về 0 khi máy chủ khởi động lại, và người dùng có thể gửi câu hỏi khác với câu app soạn sẵn.

## Đưa lên mạng

Chạy được trên mọi nơi nhận ứng dụng Node.js: lệnh build là `npm ci && npm run build`, lệnh chạy là `npm start`. Nơi đó phải cho một yêu cầu kéo dài vài phút.

Nếu chỉ dùng cách mỗi người tự nhập khóa, sau khi build có thể đăng riêng thư mục `public/` lên bất kỳ dịch vụ web tĩnh nào.

`public/index.html` vẫn dùng được làm artifact trong claude.ai như trước: https://claude.ai/artifact/BjvAADMB2KcemM4FYy54zU (hiện chỉ chủ sở hữu mở được).

Ý tưởng và hướng dẫn đã lưu nằm trong `localStorage` của trình duyệt, nên không chuyển sang máy hay trình duyệt khác.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `public/index.html` | Giao diện và toàn bộ câu lệnh gửi cho AI |
| `src/claude.js` | Phần gọi Claude dùng chung |
| `src/providers.js` | Các AI để chọn: Gemini, OpenRouter, ChatGPT, Claude |
| `desktop/` | Vỏ Windows và cách đóng gói `.exe` |
| `src/browser.js` | Gọi AI từ trình duyệt; build thành `public/ai.js` |
| `src/server.js` | Máy chủ và giới hạn lượt dùng |
| `test/` | Kiểm tra máy chủ với AI giả |
| `skills/tim-y-tuong-ve-thu-cong/SKILL.md` | Skill cho Claude: tìm và tổng hợp nguồn ý tưởng |
