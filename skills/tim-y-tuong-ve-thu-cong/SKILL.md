---
name: tim-y-tuong-ve-thu-cong
description: Tìm và tổng hợp tài liệu, nguồn, ý tưởng để vẽ và làm đồ thủ công (handmade, DIY) từ nhiều nguồn web, sách, video, cộng đồng. Dùng khi người dùng hỏi "tìm ý tưởng vẽ", "gợi ý đồ handmade", "tổng hợp nguồn thủ công", "hôm nay vẽ gì", hoặc cần dữ liệu nguồn cho phần mềm tổng hợp ý tưởng vẽ/thủ công.
---

# Tìm & tổng hợp ý tưởng vẽ, làm đồ thủ công

Mục tiêu: trả về một bộ tài liệu/ý tưởng đã được lọc, có link nguồn thật, chia theo nhóm, để người dùng (hoặc phần mềm tổng hợp ý tưởng) dùng ngay. Người dùng chủ yếu nói tiếng Việt, nên viết kết quả bằng tiếng Việt, giữ tên nguồn gốc.

## 1. Hiểu yêu cầu (không hỏi lại nếu đã đủ rõ)

Xác định nhanh, đoán hợp lý nếu thiếu và ghi rõ giả định ở đầu kết quả:
- **Loại**: vẽ (chì, màu nước, digital, sketchbook, doodle...) hay thủ công (giấy, len/móc, vải, đất sét, gỗ, tái chế, resin...) hay cả hai.
- **Đối tượng/trình độ**: trẻ em, người mới, nâng cao, kinh doanh handmade.
- **Mục đích**: luyện tập, quà tặng, trang trí, dịp lễ (Tết, Trung thu, Noel, 20/11...), bán hàng.
- **Dạng đầu ra mong muốn**: danh sách nguồn, danh sách ý tưởng, hay dữ liệu có cấu trúc cho phần mềm.

## 2. Tìm kiếm theo nhiều nhóm nguồn

Luôn tìm web (thông tin thay đổi theo thời gian, đừng chỉ dựa vào trí nhớ). Chạy song song nhiều truy vấn, cả tiếng Việt lẫn tiếng Anh, vì kho ý tưởng tiếng Anh lớn hơn nhiều còn nguồn tiếng Việt sát nguyên liệu và dịp lễ ở Việt Nam hơn.

Phủ các nhóm nguồn sau (chọn nhóm phù hợp với yêu cầu):

| Nhóm | Ví dụ nguồn để kiểm tra | Dùng cho |
|---|---|---|
| Trang hướng dẫn DIY/thủ công | Instructables, Craftsy, Mr Printables, First Palette, Red Ted Art, Craft Gossip | Hướng dẫn từng bước |
| Ý tưởng vẽ / prompt | artincontext.org (sketchbook prompts), blog XP-Pen, Skillshare blog, thử thách Inktober / #onedoodleaday | Đề bài vẽ, thử thách 30 ngày |
| Nguồn tiếng Việt | toplist.vn, blog Sapo (handmade & kinh doanh), Quản Trị Mạng mục DIY, Lemon8 VN | Ý tưởng theo dịp lễ VN, nguyên liệu dễ mua |
| Hình ảnh / cảm hứng | Pinterest, Behance, Dribbble, Canva (mẫu thủ công) | Moodboard, phong cách |
| Video | YouTube (kênh thủ công/vẽ), TikTok | Học trực quan |
| Cộng đồng | Reddit (r/crafts, r/learnart, r/somethingimade), nhóm Facebook handmade VN | Ý tưởng thực tế, phản hồi |
| Mẫu & file | Ravelry (móc len), mẫu in miễn phí, AllFreeCrochet, AllFreeSewing | Pattern tải về |

Mẹo truy vấn: kết hợp "chủ đề + chất liệu + trình độ + dịp", ví dụ `"ý tưởng thiệp handmade Tết giấy cho trẻ em"`, `"easy watercolor ideas beginners"`, `"recycled bottle craft tutorial"`.

## 3. Lọc và kiểm tra

- Chỉ giữ link đã thấy trong kết quả tìm kiếm hoặc đã mở được; không bịa URL.
- Ưu tiên nguồn miễn phí, có hướng dẫn cụ thể, còn hoạt động; ghi chú nếu cần trả phí hoặc đăng nhập.
- Bỏ trùng lặp (nhiều bài "top 10" chép nhau), bỏ trang chỉ toàn quảng cáo.
- Tôn trọng bản quyền: tóm tắt ý tưởng bằng lời của mình, không chép nguyên văn hướng dẫn hay tải lại hình của người khác.

## 4. Trình bày kết quả

Mặc định dùng cấu trúc sau:

```
# Ý tưởng/tài liệu: <chủ đề>
Giả định: <loại, trình độ, mục đích nếu người dùng không nói rõ>

## Ý tưởng nổi bật (5–15)
| # | Ý tưởng | Loại | Độ khó | Nguyên liệu chính | Thời gian | Nguồn |

## Nguồn tham khảo theo nhóm
### Hướng dẫn DIY / thủ công
- [Tên nguồn](url) – 1 dòng: có gì, phù hợp ai
### Đề bài / thử thách vẽ
### Nguồn tiếng Việt
### Video & cộng đồng

## Gợi ý bước tiếp theo (1–2 dòng)
```

Nếu người dùng đang xây **phần mềm tổng hợp ý tưởng**, thêm (hoặc thay bằng) dữ liệu có cấu trúc, mỗi ý tưởng một bản ghi JSON để nhập thẳng vào app:

```json
{"tieu_de": "", "loai": "ve|thu_cong", "chat_lieu": [], "do_kho": "de|trung_binh|kho",
 "doi_tuong": "", "dip": "", "thoi_gian_phut": 0, "mo_ta_ngan": "", "nguon_url": "", "ngon_ngu_nguon": "vi|en"}
```

Ghi chú thêm cho người làm phần mềm khi phù hợp: nguồn nào có RSS/API công khai, nguồn nào cấm thu thập tự động (xem điều khoản/robots.txt trước khi crawl), và nên lưu link + tóm tắt thay vì sao chép nội dung.

## 5. Kết thúc

Cuối câu trả lời liệt kê "Nguồn:" với các link đã dùng. Giữ phần chữ gọn; phần lớn giá trị nằm ở bảng ý tưởng và danh sách nguồn có chú thích.
