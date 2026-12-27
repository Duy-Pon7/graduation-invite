\# SPEC: Graduation Invitation Landing Page (Static Web + GSAP + RSVP Form)



\## 1. Phạm vi \& Ràng buộc công nghệ

\- Xây dựng web tĩnh thuần gồm đúng 3 file chính ở thư mục gốc: `index.html`, `style.css`, `main.js`.

\- KHÔNG dùng React, Next.js, Vite, Tailwind CLI hay bất kỳ bước build nào. Phải mở và deploy trực tiếp thư mục lên Cloudflare Pages (Direct Upload) được ngay.

\- Animation: Chỉ dùng \*\*GSAP 3 + ScrollTrigger\*\* qua CDN (jsDelivr/cdnjs). KHÔNG trộn thêm thư viện animation khác (không AOS, không Framer Motion).

\- Dùng đúng ảnh trong `./assets/` và tham khảo thẩm mỹ/bảng màu từ `./references/`. Không tự ý thay bằng ảnh stock hay tự vẽ lại ảnh nhân vật.



\## 2. Hệ thống thiết kế (Design System)

\- Tông màu chủ đạo bám theo ảnh tham khảo trong `./references/`:

&#x20; - Nền đỏ rượu đậm: `#3B0F14` / `#4A1216`

&#x20; - Giấy kem: `#F6EFE2`

&#x20; - Hồng pastel (thẻ form / nút): `#F5D6CC`

&#x20; - Chữ đậm trên nền sáng: `#3B0F14` và xanh mực `#1E1B8B` (ở thư mời)

&#x20; - Chữ sáng trên nền tối: `#FDF8F5`

\- Google Fonts (BẮT BUỘC hỗ trợ đầy đủ dấu tiếng Việt, load `subset=vietnamese` hoặc font hỗ trợ sẵn):

&#x20; - Tiêu đề Serif: `Playfair Display`

&#x20; - Chữ viết tay (Màn 2 \& Màn 3): `Dancing Script` hoặc `Charm`

&#x20; - UI \& Form: `Be Vietnam Pro`

\- Responsive (QUAN TRỌNG):

&#x20; - Ưu tiên trải nghiệm điện thoại (`360px` – `430px`) vì khách mở link chủ yếu từ Zalo/Messenger.

&#x20; - Mọi section dùng `min-height: 100dvh` (KHÔNG dùng `100vh` để tránh nhảy khung trên in-app browser).

&#x20; - Bố cục 2 cột trên Desktop (16:9) phải chuyển sang xếp dọc hợp lý trên Mobile, tuyệt đối không để ảnh tách nền che chữ hoặc che nút bấm, và không gây cuộn ngang (`overflow-x: clip`).

&#x20; - \*\*Nối liền mạch giữa các trang (Seamless continuity trên Mobile):\*\* Mọi thành phần/họa tiết tràn qua ranh giới giữa 2 trang liên tiếp trong Canva bắt buộc phải được tự động chỉnh sao cho nối liền thành một chuỗi dọc thống nhất, không bị cắt rời hay tạo khe hở (không dùng `overflow: hidden` cắt ngang ở mép section). Cụ thể:

&#x20;   - Dải lụa nền (`silk`) nối lật dọc liên tục qua các trang.

&#x20;   - Nhánh lá trắng (`leaves`) nối liền giữa mép dưới Trang 2 ↔ mép trên Trang 3 (và mép dưới Trang 4 ↔ mép trên Trang 5).

&#x20;   - Góc tờ lịch trắng + phần đuôi váy tốt nghiệp nối liền mạch từ mép dưới Trang 3 tràn sang mép trên Trang 4.

&#x20;   - Bất kỳ chi tiết trang trí/ảnh nào tràn qua mép giữa 2 trang liên tiếp trong Canva đều phải được ghép thành một phần tử liền khối hoặc căn khớp chính xác trên bản Mobile.



\## 3. Cấu trúc từng Section (Từ trên xuống dưới)



\### Section 1: Cover (Tham khảo `references/ref-01.jpg`)

\- Tài nguyên: `assets/s1-bg.webp`, `assets/s1-silk-top.png`, `assets/s1-silk-bottom.png`.

\- Nội dung chữ dựng bằng HTML:

&#x20; - Góc trên trái: `HCMUTE - 9/1/2027`

&#x20; - Nhãn phụ: `Graduation Invitation from`

&#x20; - Tiêu đề chính: `Nguyen Tran Khanh Van`

&#x20; - Dòng phụ: `- With love -`

\- Hiệu ứng: Vào trang tự chạy animation mở màn (không chờ scroll) — nền zoom nhẹ `1.06 -> 1`, chữ hiện lần lượt, 2 dải lụa trôi nhẹ theo scroll (parallax biên độ nhỏ `<= 40px`).



\### Section 2: Lời mời (Tham khảo `references/ref-02.jpg`)

\- Tài nguyên: `assets/s2-avatar.png`, `assets/s2-confetti.png`.

\- Tờ giấy kem xoay nghiêng nhẹ (`-2deg` trên desktop, giảm góc nghiêng trên mobile) dựng bằng CSS.

\- Nội dung chữ (font viết tay):

&#x20; - Tiêu đề: `Xin chúc mừng!!!`

&#x20; - Đoạn 1: `Bạn là một trong "số ít" người được mời đến chụp hình cùng Khánh Vân (Yarsh, it's me!) nhân dịp cổ tốt nghiệp <3`

&#x20; - Đoạn 2: `Và chắc chắn rồi, bạn chính là một phần kí ức đẹp trong khoảng thời gian đại học của cô ấy. Nên là, hãy gáng có mặt để lưu giữ khoảnh khắc đáng nhớ này với cổ nha!!!!`



\### Section 3: Thời gian \& Địa điểm (Tham khảo `references/ref-03.jpg`)

\- Tài nguyên: `assets/s3-person.png`.

\- Bên trái là ô lịch màu trắng nghiêng nhẹ dựng bằng HTML/CSS + SVG vòng tròn đỏ khoanh ngày và các mũi tên chỉ vào ngày 9.

\- Nội dung chữ:

&#x20; - `Thứ 7 - 9.1.2027`

&#x20; - `10:30 - 13h00`

&#x20; - `Đại học Công nghệ Kỹ thuật - Khu D`

\- Hiệu ứng riêng: Khi cuộn tới section này, nét vòng tròn đỏ (SVG `stroke-dashoffset`) tự vẽ khoanh lấy ngày, sau đó hiện chữ và ảnh nhân vật trượt nhẹ lên.



\### \[TODO: Các trang bổ sung - Điền nội dung \& tên ảnh nếu muốn làm đủ 8 trang, hoặc XÓA hẳn khối này nếu chỉ làm 4 trang]

\- Section 4 (Liên hệ / Bản đồ): \[Điền text + link Google Maps + tên ảnh]

\- Section 5 (Đoạn văn nền đỏ): \[Điền text]

\- Section 7 (Gallery ảnh Polaroid): \[Liệt kê tên file ảnh trong assets/]

\- Section 8 (Trang kết): \[Điền text + tên ảnh]



\### Section cuối: Form xác nhận tham dự RSVP (Tham khảo `references/ref-06.jpg`)

\- Tài nguyên: `assets/s6-face.png`, `assets/s6-silk-bg.png`.

\- Dòng chữ uốn cong phía trên ảnh mặt: `I'm watching u...` (dựng bằng SVG `<textPath>`).

\- Thẻ form gồm đúng các thành phần (KHÔNG hiển thị dòng cảnh báo Canva):

&#x20; - Tiêu đề: `It's your turn!`

&#x20; - Input text (bắt buộc): `Your name` -> key `name`

&#x20; - 2 nút chọn dạng radio card (bắt buộc chọn 1): `Are you coming?` -> key `attending`

&#x20;   - Option 1: `Absolutely <3`

&#x20;   - Option 2: `Can't make it this time =((`

&#x20; - Input/Textarea (tùy chọn): `Say something to Khanh Van?` -> key `message`

&#x20; - 1 input ẩn honeypot chống bot: `name="website"` (ẩn bằng CSS off-screen, `tabindex="-1"`, `autocomplete="off"`).

&#x20; - Nút gửi: `Thanks, fen!`



\## 4. Quy tắc Motion (Bắt buộc đồng đều toàn trang)

\- \*\*Điều kiện chung bắt buộc (scroll-triggered entrance cho mọi thành phần):\*\* Mọi thành phần trực quan trên từng trang (nền giấy/lịch, dải lụa, ảnh nhân vật, pháo giấy, vòng tròn SVG, và toàn bộ chữ) đều phải ẩn ban đầu (khi JS chạy và không bật `prefers-reduced-motion`) và chỉ xuất hiện bằng animation theo trình tự khi người dùng cuộn tới đúng trang đó — không để thành phần hiển thị tĩnh sẵn.

\- \*\*Hiệu ứng chữ tự gõ (Typewriter):\*\* Toàn bộ các dòng chữ/đoạn văn đều dùng animation tự gõ lần lượt từng ký tự (có con trỏ nháy theo màu chữ hiện tại, không gây nhảy dòng/reflow layout) ngay khi người dùng đang ở trang đó.

\- Dùng DUY NHẤT 1 easing cho toàn bộ trang: `power3.out`.

\- Thời lượng thống nhất: `0.7s` (stagger các phần tử con `0.1s`), vẽ nét SVG cho vòng tròn lịch, và fade + dịch chuyển nhẹ cho ảnh/nền.

\- Trigger chuẩn: `start: 'top 55%'`, `once: true` (riêng Trang 1 tự chạy ngay khi mở trang) để hiệu ứng thực sự diễn ra trước mắt người xem khi cuộn vào trang, thay vì chạy xong quá sớm ở mép dưới màn hình.

\- KHÔNG dùng CSS `scroll-snap-type` toàn trang (gây lỗi nhảy màn hình khi bật bàn phím ảo nhập form trên điện thoại).

\- Hỗ trợ `@media (prefers-reduced-motion: reduce)` để tắt animation với người dùng bật giảm chuyển động.



\## 5. Quy tắc kỹ thuật Form RSVP (Chống mất dữ liệu)

\- Hằng số endpoint đặt ngay đầu `main.js`:

&#x20; `const FORM\_ENDPOINT = '\[TODO: DÁN\_URL\_APPS\_SCRIPT\_EXEC\_VÀO\_ĐÂY]';`

\- Gửi `fetch(FORM\_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ name, attending, message, website }) })`.

\- TUYỆT ĐỐI KHÔNG dùng `mode: 'no-cors'`. Phải đọc response JSON và chỉ báo thành công khi `res.ok \&\& data.ok === true`.

\- Chống gửi đúp: Khóa nút gửi (`disabled`) ngay khi bấm, đổi chữ nút thành `Đang gửi...`, đặt timeout `15s`.

\- Nếu thành công: Hiển thị thông báo xác nhận rõ ràng (ghi lại tên + lựa chọn khách vừa chọn), lưu cờ vào `localStorage` để báo khách đã xác nhận rồi nếu tải lại trang (vẫn cho phép một nút nhỏ "Gửi phản hồi khác" nếu muốn sửa).

\- Nếu lỗi mạng hoặc `data.ok !== true`: Mở khóa nút, giữ nguyên nội dung khách đã nhập và hiện thông báo lỗi kèm hướng dẫn bấm thử lại.



\## 6. Kiểm tra bắt buộc trước khi bàn giao

Sau khi viết code, tự mở trang trên trình duyệt cục bộ và kiểm tra đủ 5 mục sau trước khi báo hoàn thành:

1\. Viewport Mobile (`390x844`) và Desktop (`1440x900`): `document.documentElement.scrollWidth <= window.innerWidth` (không tràn ngang).

2\. Toàn bộ ảnh trong `./assets/` đều load thành công (`naturalWidth > 0`), không vỡ ảnh, không có lỗi trong Console.

3\. Cuộn hết trang từ trên xuống: không có phần tử nào bị kẹt ở `opacity: 0`.

4\. Kiểm tra font tiếng Việt (đặc biệt dấu ở chữ `chúc mừng`, `kí ức`, `đáng nhớ`, `Công nghệ Kỹ thuật`) không bị nhảy sang font hệ thống.

5\. Kiểm tra luồng validation form (bỏ trống tên/lựa chọn phải báo lỗi; bấm gửi phải khóa nút và gửi đúng JSON payload).

