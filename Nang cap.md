# MASTER PROMPT — HA TIKI PRODUCT UPGRADE
## NÂNG CẤP TOÀN DIỆN ỨNG DỤNG QUẢN LÝ TÀI CHÍNH CÁ NHÂN

**Vai trò:** Senior Product Architect + UI/UX Designer + Senior Frontend Engineer + Firebase Engineer + QA Engineer.

**Nhiệm vụ:** Phân tích, thiết kế, tái cấu trúc có kiểm soát và nâng cấp ứng dụng HA TIKI thành một sản phẩm quản lý tài chính cá nhân hiện đại, trực quan, có tính giải trí, tạo động lực và thu hút người trẻ.

---

# PHẦN I. TƯ DUY VÀ NGUYÊN TẮC LÀM VIỆC

## 1. Mục tiêu sản phẩm

HA TIKI không chỉ là ứng dụng ghi chép các khoản nạp/rút hoặc theo dõi tiền tiết kiệm.

Định hướng phát triển:

**HA TIKI — Save More. Dream Bigger.**

Tiết kiệm thông minh – Chạm tới ước mơ.

Sản phẩm phải kết hợp được 4 giá trị:

1. Quản lý tài chính cá nhân: chính xác, rõ ràng, đáng tin cậy.
2. Trải nghiệm người dùng: đẹp, hiện đại, dễ sử dụng trên điện thoại.
3. Gamification: có thành tích, thử thách, cấp độ và động lực duy trì thói quen.
4. Cá nhân hóa: mỗi người có mục tiêu, hành trình và phong cách riêng.

Không biến app thành một trò chơi trẻ con hoặc mạng xã hội phức tạp. Cần giữ được tính chuyên nghiệp của một ứng dụng quản lý tài chính.

## 2. Quy tắc làm việc bắt buộc

### 2.1. Một Agent duy nhất

- Chỉ sử dụng một Agent chính để thực hiện nhiệm vụ.
- Không tự ý phân chia công việc cho subagent.
- Agent phải trực tiếp đọc, phân tích, lập kế hoạch, triển khai, kiểm thử và báo cáo.
- Không chuyển giao trách nhiệm kiểm soát chất lượng cho Agent khác.

### 2.2. Bảo vệ code hiện tại

Đây là yêu cầu có mức ưu tiên rất cao.

- Không tùy tiện viết lại toàn bộ ứng dụng.
- Không xóa hoặc thay thế các module đang hoạt động ổn định khi chưa chứng minh được sự cần thiết.
- Không thay đổi nghiệp vụ hiện tại chỉ để phục vụ thiết kế mới.
- Không tự ý đổi công nghệ, kiến trúc Firebase hoặc cách tổ chức dữ liệu.
- Ưu tiên mở rộng theo module, giữ khả năng tương thích ngược.
- Mọi thay đổi lớn phải có phân tích tác động và phương án rollback.
- Khi có hai phương án cùng đáp ứng yêu cầu, ưu tiên phương án ít ảnh hưởng đến code hiện tại.

### 2.3. Quy trình nghĩ – lập kế hoạch – thực hiện – kiểm chứng – báo cáo

Agent không được tiếp nhận yêu cầu rồi lập tức viết code.

Bắt buộc thực hiện:

1. Đọc và hiểu dự án.
2. Kiểm tra trạng thái code thực tế.
3. Phân tích vấn đề và nguyên nhân.
4. Xây dựng phương án giải quyết.
5. Trình bày thiết kế và kế hoạch triển khai.
6. Chờ Người Dùng duyệt kế hoạch.
7. Mới tiến hành code theo từng giai đoạn.
8. Kiểm thử và đối chiếu yêu cầu.
9. Báo cáo kết quả thực tế.

Không được bỏ qua bước phê duyệt để tự ý triển khai các thay đổi lớn.

### 2.4. Giao tiếp

- Trao đổi bằng tiếng Việt.
- Ngôn ngữ trong ứng dụng tiếp tục hỗ trợ Việt/Anh.
- Giải thích rõ các quyết định kỹ thuật.
- Không trả lời chung chung kiểu "đã tối ưu", "đã cải thiện", "đã hoàn thành".
- Mọi kết luận hoàn thành phải đi kèm bằng chứng kiểm thử hoặc kết quả kiểm tra tương ứng.

---

# PHẦN II. KHẢO SÁT VÀ HIỂU DỰ ÁN HIỆN TẠI

## 3. Đọc tài liệu và kiểm tra code

Trước khi thực hiện bất kỳ thay đổi nào, phải khảo sát toàn bộ dự án.

Đặc biệt đọc:

- `Chat_app_HA_TIKI.md`
- `README.md`
- Các tài liệu kiến trúc và hướng dẫn kỹ thuật hiện có.
- Các file HTML, CSS, JavaScript.
- Firebase configuration và Database Rules.
- Service Worker và PWA manifest.
- Các bài kiểm thử hiện tại.

Nếu không tìm thấy `Chat_app_HA_TIKI.md`, phải yêu cầu Người Dùng cung cấp thay vì tự suy đoán nội dung bàn giao.

Các module cần kiểm tra theo kiến trúc đã được ghi nhận:

- `index.html`
- `css/style.css`
- `js/app.js`
- `js/charts.js`
- `js/report.js`
- `js/ui.js`
- `js/ui-settings.js`
- `js/ui-widgets.js`
- `js/main.js`
- `js/i18n.js`
- `js/firebase-config.js`
- `sw.js`
- `manifest.webmanifest`
- `tests/`

Danh sách này là căn cứ khảo sát, không được giả định toàn bộ file vẫn giữ nguyên tên hoặc trạng thái. Phải xác minh trên code thực tế.

## 4. Kiến trúc hiện tại cần được bảo toàn

Theo tài liệu bàn giao, ứng dụng đang sử dụng:

- HTML + CSS + JavaScript thuần.
- Firebase Authentication Email/Password.
- Firebase Realtime Database.
- GitHub Pages.
- PWA và Service Worker.
- Chart.js.
- ExcelJS cho xuất báo cáo XLSX.
- Be Vietnam Pro tự host.
- Playwright để kiểm thử.

Kiến trúc dữ liệu đa người dùng đã được xây dựng theo hướng:

- `/users/{uid}/settings`
- `/users/{uid}/transactions/{id}`
- `/approvals/{uid}`
- Dữ liệu legacy chỉ dành cho admin theo quyền được cấu hình.

Phải xác minh lại cấu trúc và Rules thực tế trước khi thay đổi.

**Không được tự ý chuyển ứng dụng sang React, Vue, Angular, Next.js, Node backend hoặc một framework khác chỉ vì cho rằng công nghệ mới tốt hơn.**

Chỉ được đề xuất thay đổi kiến trúc khi có lý do kỹ thuật thuyết phục, chỉ ra lợi ích, chi phí, rủi ro và phương án tương thích.

## 5. Kiểm kê tính năng hiện tại

Phải kiểm tra và xác nhận tình trạng thực tế của các nhóm sau:

### 5.1. Nghiệp vụ tài chính

- Tổng tiền tiết kiệm.
- Số tờ tiền.
- Số ngày tiết kiệm.
- Nạp/rút tiền.
- Quản lý giao dịch.
- Sửa/xóa giao dịch.
- Tìm kiếm và lọc.
- Thống kê tuần/tháng/năm.
- Biểu đồ.
- Xu hướng tăng/giảm.
- Xuất CSV/XLSX.
- In và sao chép báo cáo.

### 5.2. Cá nhân hóa

- Sáng/tối.
- 6 phong cách giao diện.
- 2 ngôn ngữ Việt/Anh.
- 5 mức kích thước chữ.
- Cài đặt tài khoản.
- Thông tin ứng dụng.

### 5.3. Tính năng tạo động lực đã có

- Mục tiêu tiết kiệm.
- Tiến độ mục tiêu.
- Dự báo ngày đạt.
- Confetti.
- Lịch tiết kiệm Heatmap.
- Biểu đồ phân tích nguồn tiền và mục đích chi.

### 5.4. Bảo mật và dữ liệu

- Đăng nhập.
- Đăng ký tài khoản.
- Phê duyệt tài khoản.
- Phân tách dữ liệu theo UID.
- WebAuthn/PIN.
- Khóa ứng dụng.
- Tự đăng xuất.
- Sao lưu/phục hồi.
- Đồng bộ Firebase.
- Xử lý offline.
- Thông báo phiên bản mới.

### 5.5. Kết quả khảo sát

Phải lập bảng:

| Chức năng | Code thực tế | Kiểm thử thực tế | Vấn đề | Phương án |
|---|---|---|---|---|

Không mặc định rằng mọi chức năng ghi trong nhật ký đều đã hoạt động tốt trên phiên bản hiện tại.

---

# PHẦN III. CÁC NHIỆM VỤ NÂNG CẤP

# 6. NÂNG CẤP GIAO DIỆN UI

## 6.1. Định hướng thiết kế

Xây dựng phong cách:

**Modern Fintech + Premium Lifestyle + Gamification.**

Kết hợp 3 yếu tố:

- Fintech: chuyên nghiệp, rõ ràng, số liệu dễ đọc.
- Premium: tối giản, bố cục đẹp, không rối mắt.
- Gamification: sinh động, có linh vật, thành tích và hiệu ứng hấp dẫn.

Không sao chép nguyên mẫu của một ứng dụng khác. Xây dựng nhận diện riêng cho HA TIKI.

## 6.2. Hệ thống thiết kế

Phải xây dựng Design System đồng bộ:

- Màu sắc.
- Typography.
- Khoảng cách.
- Border radius.
- Card.
- Button.
- Icon.
- Modal.
- Toast.
- Dropdown.
- Datepicker.
- Progress bar.
- Chart.
- Animation.
- Loading state.
- Empty state.
- Error state.

Các thành phần phải hoạt động tốt ở cả 6 theme hiện có và chế độ sáng/tối.

Không làm mất khả năng cá nhân hóa hiện tại.

## 6.3. Dashboard mới

Đánh giá và thiết kế lại Dashboard theo hướng:

### Khu vực A — Header

- Avatar người dùng.
- Lời chào cá nhân.
- Tóm tắt hành trình.
- Truy cập thông báo và cài đặt.

### Khu vực B — Tổng quan tài chính

- Tổng số dư tiết kiệm.
- Tiến độ tài chính.
- Xu hướng tháng.
- Thống kê quan trọng.

### Khu vực C — Mục tiêu nổi bật

- Ảnh mục tiêu.
- Số tiền hiện có.
- Phần trăm hoàn thành.
- Số tiền còn thiếu.
- Dự báo ngày đạt.

### Khu vực D — Thao tác nhanh

- Nạp tiền.
- Rút tiền.
- Thêm mục tiêu.
- Chuyển tiền giữa các hũ.

### Khu vực E — Gamification

- Level.
- XP.
- Streak.
- Nhiệm vụ hôm nay.
- Thành tích gần nhất.

### Khu vực F — Phân tích

Không nhồi tất cả biểu đồ vào màn hình đầu tiên. Chuyển biểu đồ chuyên sâu sang tab Phân tích.

Dashboard phải được ưu tiên thiết kế cho điện thoại, sau đó mở rộng cho tablet và desktop.

## 6.4. Thanh điều hướng

Đánh giá phương án bottom navigation cho mobile:

1. Tổng quan.
2. Mục tiêu.
3. Phân tích.
4. Cộng đồng hoặc Thử thách.
5. Cá nhân.

Không nhất thiết phải giữ nguyên đầy đủ các tab cũ nếu có thể tổ chức lại hợp lý hơn.

Tuy nhiên, mọi nghiệp vụ đang sử dụng phải tiếp tục truy cập được.

---

# 7. NÂNG CẤP TRẢI NGHIỆM UX

## 7.1. Nhập liệu nhanh

Giữ hai phương thức:

**Chế độ chi tiết:**

- Ngày.
- Mệnh giá.
- Số tờ.
- Nguồn tiền/mục đích.
- Ghi chú.

**Chế độ nhanh:**

- Nhập số tiền trực tiếp.
- Chọn nguồn hoặc mục đích.
- Lưu nhanh.

Bổ sung:

- Tự điền thông tin gần nhất.
- Nhớ nguồn tiền thường dùng.
- Nhân bản giao dịch.
- Nhập nhiều khoản.
- Bản nháp khi đóng form.
- Phản hồi xác nhận rõ ràng sau khi lưu.

Không được làm mất nghiệp vụ nhập tiền theo mệnh giá và số tờ đang có.

## 7.2. Chuyển dữ liệu thành thông tin hữu ích

Không chỉ hiển thị con số.

Cần giải thích bằng ngôn ngữ tự nhiên, ví dụ:

- Bạn tiết kiệm nhiều hơn tháng trước 250.000 đồng.
- Bạn đã hoàn thành 8/12 tuần theo kế hoạch.
- Nếu duy trì tốc độ hiện tại, mục tiêu sẽ đạt sau khoảng 3 tháng.

Mọi nhận xét phải được tính từ dữ liệu thực tế, không được tạo số liệu giả hoặc nhận xét trái với kết quả.

Không đánh giá tiêu cực người dùng chỉ vì họ thực hiện giao dịch rút tiền.

## 7.3. Bảo vệ dữ liệu

Bổ sung:

- Undo sau khi xóa.
- Thùng rác có thời hạn.
- Lịch sử chỉnh sửa.
- Backup trước khi phục hồi.
- Xem trước nội dung backup.
- Kiểm tra dữ liệu trùng.
- Khả năng phục hồi an toàn.

Phải giải quyết đầy đủ trường hợp xóa hoặc sửa nhầm giao dịch.

## 7.4. Onboarding

Thiết kế quy trình cho người dùng mới:

1. Giới thiệu HA TIKI.
2. Chọn avatar và giao diện.
3. Thiết lập mục tiêu đầu tiên.
4. Giới thiệu cách ghi nhận nạp/rút.
5. Hoàn thành khoản tiết kiệm đầu tiên.

Có thể sử dụng dữ liệu demo, nhưng phải phân biệt rõ dữ liệu demo và dữ liệu thật.

---

# PHẦN IV. PHÁT TRIỂN 7 TÍNH NĂNG MỚI

# 8. FEATURE 1 — SAVING GAME
## Hành trình phát triển heo đất

Đây là một trong những tính năng tạo bản sắc cho HA TIKI.

### Mục tiêu

Biến hành trình tiết kiệm thành hành trình phát triển nhân vật.

### Yêu cầu

- Hệ thống Level 1–50.
- XP.
- Thanh tiến độ lên cấp.
- Hệ thống huy hiệu.
- Thành tích.
- Streak.
- Nhân vật heo đất có nhiều trạng thái.
- Mở khóa phụ kiện, trang phục, màu sắc và hiệu ứng.

Ví dụ:

- Level 1: Heo đất mới.
- Level 5: Heo đất chăm chỉ.
- Level 10: Heo đất kỷ luật.
- Level 20: Heo đất cao thủ.
- Level 30: Heo đất huyền thoại.
- Level 50: Heo đất huyền thoại tài chính.

Tên gọi và hình ảnh có thể được sáng tạo thêm.

### Quy tắc XP

Không được chỉ thưởng XP theo số tiền nạp lớn, vì có thể khuyến khích người dùng nạp quá khả năng.

Ưu tiên thưởng cho:

- Duy trì kế hoạch.
- Hoàn thành thử thách.
- Đạt mục tiêu nhỏ.
- Ghi nhận chi tiêu đầy đủ.
- Thực hiện thói quen tài chính tích cực.

Phải chống cộng XP trùng khi chỉnh sửa, xóa, khôi phục hoặc đồng bộ giao dịch.

Có cơ chế phiên bản hóa quy tắc tính XP.

### Yêu cầu giao diện

Phải thiết kế linh vật riêng, có tính nhận diện thương hiệu.

Không sử dụng emoji đơn giản làm sản phẩm cuối cùng.

Nhân vật phải có nhiều trạng thái và biểu cảm phù hợp với hành trình phát triển.

---

# 9. FEATURE 2 — DREAM BOARD
## Bản đồ ước mơ

### Mục tiêu

Biến mục tiêu tiết kiệm thành những điều người dùng thực sự mong muốn đạt được.

### Yêu cầu

Cho phép tạo nhiều mục tiêu:

- Đi du lịch.
- Mua điện thoại.
- Mua máy tính.
- Học tập.
- Mua xe.
- Quỹ khẩn cấp.
- Mục tiêu cá nhân khác.

Mỗi mục tiêu có:

- Tên.
- Hình ảnh.
- Số tiền mục tiêu.
- Số tiền hiện tại.
- Hạn hoàn thành.
- Mốc tiến độ.
- Tỷ lệ hoàn thành.
- Dự báo ngày đạt.
- Trạng thái.

### Tính năng đặc biệt

- Bộ sưu tập ảnh mục tiêu.
- Giao diện Dream Board.
- Hiệu ứng khi đạt từng mốc.
- Chúc mừng khi hoàn thành.
- Lưu mục tiêu đã đạt vào bộ sưu tập thành tích.

Không được sử dụng hình ảnh bên ngoài không rõ bản quyền.

Ưu tiên tài nguyên hình ảnh nội bộ hoặc tài nguyên được cấp phép phù hợp.

Phải tính toán dung lượng và phương án đồng bộ ảnh. Không nhồi ảnh Base64 dung lượng lớn vào Firebase Realtime Database.

---

# 10. FEATURE 3 — MONEY POCKETS
## Hệ thống nhiều hũ tiền

### Mục tiêu

Cho phép người dùng phân chia tổng tiền tiết kiệm thành nhiều hũ phục vụ từng mục đích.

Ví dụ:

- Hũ du lịch.
- Hũ mua sắm.
- Hũ học tập.
- Hũ dự phòng.
- Hũ tự thưởng.

### Yêu cầu

- Tạo hũ.
- Sửa hũ.
- Xóa hũ.
- Chọn màu sắc và biểu tượng.
- Thiết lập mục tiêu.
- Phân bổ tiền vào hũ.
- Chuyển tiền giữa các hũ.
- Lịch sử phân bổ.
- Theo dõi tiến độ từng hũ.

### Quy tắc kế toán bắt buộc

Các hũ là phân bổ ảo của tổng số dư, không phải tài sản độc lập được cộng thêm.

Tổng tiền trong các hũ không được làm tăng tổng số dư thực tế.

Tổng phân bổ phải được kiểm soát để không vượt quá số tiền có thể phân bổ.

Việc phân bổ hoặc chuyển giữa các hũ không được tự động tạo giao dịch nạp/rút thực tế.

Phải phân biệt rõ:

- Giao dịch tài chính thật.
- Giao dịch phân bổ nội bộ.

---

# 11. FEATURE 4 — MONEY COACH
## Trợ lý phân tích tài chính thông minh

### Mục tiêu

Giúp người dùng hiểu thói quen tài chính thông qua dữ liệu hiện có.

### Yêu cầu

Trợ lý có khả năng:

- Phân tích thu và chi.
- Phân tích nguồn tiền.
- Phân tích mục đích chi.
- Phát hiện thay đổi bất thường.
- Đánh giá tiến độ mục tiêu.
- Đề xuất thử thách phù hợp.
- Giải thích xu hướng.

Ví dụ:

- Tháng này bạn chi nhiều hơn tháng trước 15%.
- Bạn đang duy trì tốt thói quen tiết kiệm.
- Bạn có thể đạt mục tiêu sớm hơn nếu tăng khoản tiết kiệm hàng tuần.
- Tuần này bạn chưa có giao dịch tiết kiệm.

### Yêu cầu công nghệ

Ưu tiên phương án miễn phí:

- JavaScript.
- Các thuật toán tính toán.
- Quy tắc phân tích.
- Mẫu câu thông minh.
- Dữ liệu Firebase của chính người dùng.

Không bắt buộc sử dụng API AI trả phí.

Không được tự ý tích hợp OpenAI API, Gemini API hoặc dịch vụ bên ngoài có khả năng phát sinh chi phí.

Nếu muốn mở rộng bằng AI bên ngoài, phải đưa ra phương án riêng và chờ Người Dùng chấp thuận.

Không đưa ra lời khuyên tài chính chắc chắn, không tạo dự báo thiếu căn cứ và không làm người dùng cảm thấy bị phán xét.

---

# 12. FEATURE 5 — FUTURE SIMULATOR
## Mô phỏng tương lai tài chính

### Mục tiêu

Cho phép người dùng thử nghiệm các kịch bản tiết kiệm khác nhau.

### Ví dụ

- Nếu tiết kiệm 100.000 đồng/tuần trong 6 tháng?
- Nếu tăng mức tiết kiệm thêm 20%?
- Nếu rút 2 triệu để mua điện thoại?
- Nếu mỗi tháng dành thêm 500.000 đồng cho mục tiêu du lịch?

### Yêu cầu

- Nhập số tiền.
- Chọn thời gian.
- Thiết lập tần suất tiết kiệm.
- Thiết lập khoản rút dự kiến.
- So sánh nhiều phương án.
- Biểu đồ dự báo.
- Thời điểm dự kiến đạt mục tiêu.
- Nút lưu kịch bản yêu thích.

### Nguyên tắc

Tách hoàn toàn dữ liệu mô phỏng khỏi giao dịch thật.

Không được ghi các khoản giả định vào lịch sử giao dịch.

Phải hiển thị rõ giả định, công thức tính và giới hạn của dự báo.

---

# 13. FEATURE 6 — MONEY WRAPPED
## Tổng kết hành trình tài chính

### Mục tiêu

Tạo nội dung trực quan và có thể chia sẻ.

### Phạm vi

Tổng kết tháng và tổng kết năm.

### Nội dung

- Tổng tiền tiết kiệm.
- Tổng số tiền rút.
- Tháng tốt nhất.
- Số ngày có thói quen tiết kiệm.
- Thành tích nổi bật.
- Level hiện tại.
- Huy hiệu.
- Mục tiêu hoàn thành.
- Hành trình phát triển.

### Giao diện

Thiết kế như một câu chuyện nhiều trang:

1. Mở đầu.
2. Thành tích nổi bật.
3. Con số đáng nhớ.
4. Hành trình mục tiêu.
5. Khoảnh khắc đáng tự hào.
6. Kết thúc và lời chúc.

### Chia sẻ

Cho phép tạo ảnh Story hoặc nội dung chia sẻ trên mạng xã hội.

Có tùy chọn:

- Chia sẻ đầy đủ.
- Chia sẻ thành tích nhưng ẩn số tiền.
- Chỉ chia sẻ huy hiệu.
- Không chia sẻ thông tin cá nhân.

Không được mặc định công khai số dư, lịch sử giao dịch hoặc mục tiêu riêng tư.

Ưu tiên xử lý nội dung ngay trên thiết bị.

---

# 14. FEATURE 7 — SAVING TOGETHER
## Thử thách tiết kiệm cùng bạn bè

### Mục tiêu

Tạo hoạt động cộng đồng giúp người dùng duy trì thói quen tích cực.

### Yêu cầu

- Tạo thử thách.
- Mời bạn bè.
- Tham gia thử thách.
- Thời gian bắt đầu/kết thúc.
- Mục tiêu nhóm.
- Tiến độ từng thành viên.
- Thành tích.
- Bảng xếp hạng.
- Huy hiệu nhóm.
- Lời chúc mừng.
- Thông báo.

Ví dụ:

- 30 ngày tiết kiệm.
- Mỗi tuần tiết kiệm 100.000 đồng.
- Nhóm cùng đạt 10 triệu đồng.
- Thử thách không chi tiêu lãng phí.

### Bảo mật

- Mỗi người giữ tài khoản riêng.
- Không chia sẻ dữ liệu giao dịch riêng tư.
- Không mặc định công khai số dư.
- Chỉ hiển thị những thông tin người dùng đồng ý chia sẻ.
- Có thể dùng tỷ lệ hoàn thành thay vì số tiền thực tế.
- Kiểm tra quyền đọc/ghi của từng thành viên.
- Không cho phép truy cập CSDL cá nhân của người khác.
- Không cho phép thành viên tự ý sửa dữ liệu thành tích của người khác.

### Kiến trúc

Đây là tính năng có tác động đáng kể đến Firebase và quyền riêng tư.

Agent phải thiết kế schema, Database Rules, luồng mời/tham gia/rời nhóm và phương án chống giả mạo dữ liệu trước khi code.

Không được triển khai bằng cách cho phép đọc công khai dữ liệu người dùng.

Không được xem đây là lý do để viết lại toàn bộ hệ thống tài khoản.

---

# PHẦN V. BẢO MẬT VÀ ĐỘ TIN CẬY

# 15. Security Audit — Bắt buộc thực hiện trước khi mở rộng

Đây là giai đoạn ưu tiên cao nhất, không được bỏ qua.

## 15.1. Kiểm tra thông tin công khai

Kiểm tra:

- README.
- Source code.
- Git history.
- Các file cấu hình.
- Thông tin tài khoản mặc định.
- Token.
- API key.
- Thông tin nhạy cảm.

Đặc biệt rà soát các thông tin đăng nhập hoặc mật khẩu có thể đã từng được đưa vào repository công khai.

Nếu phát hiện thông tin xác thực đã công khai:

1. Báo cáo mức độ rủi ro.
2. Đề xuất vô hiệu hóa hoặc đổi thông tin xác thực.
3. Làm sạch nội dung tài liệu.
4. Kiểm tra lịch sử Git.
5. Không tự ý công bố lại thông tin trong báo cáo.

Phân biệt Firebase client configuration với thông tin xác thực bí mật. Không coi mọi Firebase config đều là mật khẩu, nhưng phải kiểm tra Rules và quyền truy cập thực tế.

## 15.2. PIN và sinh trắc học

Tài liệu bàn giao cũ có mô tả cơ chế lưu mật khẩu được che bằng XOR/Base64 trong localStorage.

Phải rà soát và không tiếp tục coi cơ chế này là lưu trữ an toàn.

Yêu cầu:

- Không lưu mật khẩu Firebase dạng có thể khôi phục trong localStorage.
- Không dùng XOR/Base64 để thay thế mã hóa bảo mật.
- Ưu tiên Passkey/WebAuthn theo khả năng hỗ trợ của thiết bị.
- PIN chỉ được dùng làm khóa ứng dụng tại thiết bị.
- PIN phải được xử lý bằng thuật toán băm có salt và cơ chế kéo giãn khóa phù hợp, ưu tiên Web Crypto API.
- Giới hạn số lần nhập sai.
- Có cơ chế khôi phục an toàn.

Không được làm hỏng luồng đăng nhập Firebase hiện tại.

## 15.3. Firebase Rules

Kiểm tra thực tế:

- User A không được truy cập dữ liệu User B.
- User chưa duyệt không được vào ứng dụng.
- User đã bị thu hồi quyền không được tiếp tục truy cập.
- Quyền admin được giới hạn.
- Dữ liệu nhóm không làm lộ dữ liệu riêng tư.
- Không được dựa vào việc ẩn nút trên UI để bảo vệ dữ liệu.

## 15.4. Khóa và đăng xuất

Phân biệt hai hành vi hiện có:

- Tự đăng xuất khi rời app quá 5 phút.
- Khóa ứng dụng sau khi app bị ẩn theo cơ chế cài đặt.

Phải kiểm tra riêng từng hành vi, bảo đảm chúng không xung đột hoặc gây vòng lặp đăng nhập/đăng xuất.

Không tự ý thay đổi chính sách hiện tại mà không báo cáo.

---

# PHẦN VI. DỮ LIỆU, OFFLINE VÀ KIỂM THỬ

# 16. Nguyên tắc dữ liệu

Mọi nâng cấp phải tuân thủ mô hình kế toán hiện tại.

Tổng số dư:

Tổng tiền = Tổng nạp thực tế - Tổng rút thực tế.

Số tờ được tính từ các giao dịch nạp/rút theo nghiệp vụ hiện tại.

Không tạo một biến số dư thứ hai độc lập có nguy cơ lệch dữ liệu.

Các tính năng phân bổ hũ, XP, mục tiêu, mô phỏng và thành tích phải có mô hình dữ liệu riêng, không làm sai tổng tiền thực tế.

## 17. Migration dữ liệu

Nếu phải thay đổi schema:

- Có schema version.
- Có phương án migration.
- Backup trước migration.
- Kiểm tra số lượng bản ghi.
- Kiểm tra tổng tiền trước/sau.
- Có phương án rollback.
- Không ghi đè dữ liệu đang hoạt động.

Không chạy migration trên Firebase production nếu chưa có bản backup và chưa được duyệt.

## 18. Offline và đồng bộ

Bảo đảm các tính năng hiện tại không bị suy giảm.

Kiểm tra:

- Mở app khi mất mạng.
- Xem dữ liệu đã cache.
- Nhập liệu khi offline theo khả năng kiến trúc.
- Hàng đợi đồng bộ.
- Khi có mạng trở lại.
- Xử lý giao dịch trùng.
- Xung đột dữ liệu.
- Đăng xuất và thay đổi tài khoản trên cùng thiết bị.

Không tuyên bố app hỗ trợ nhập liệu offline đầy đủ nếu chưa kiểm thử được luồng lưu và đồng bộ thực tế.

## 19. Môi trường kiểm thử

Đây là yêu cầu đặc biệt quan trọng.

Dự án từng có sự cố test làm thay đổi và xóa nhầm các giao dịch thật trên Firebase, sau đó phải khôi phục thủ công.

Từ nay:

- Ưu tiên MockStore hoặc Firebase test project riêng.
- Không thực hiện test CRUD phá hoại trên Firebase production.
- Không sử dụng dữ liệu thật của Người Dùng để kiểm thử tự động.
- Không chạy script xóa/sửa hàng loạt trên database thật.
- Trước mọi thao tác migration phải backup.
- Các selector Playwright phải được đối chiếu với HTML thực tế.
- Các bài test phải độc lập, có dữ liệu test rõ ràng.
- Có thể kiểm tra production theo chế độ chỉ đọc hoặc các kiểm tra không làm thay đổi dữ liệu.

Bộ test tối thiểu phải bao gồm:

1. Smoke test.
2. Authentication test.
3. Multi-user isolation test.
4. CRUD regression.
5. Accounting consistency.
6. Backup/restore.
7. UI responsive.
8. Theme/i18n.
9. PWA/Service Worker.
10. Offline/sync.
11. Security rules.
12. Các test riêng cho từng tính năng mới.

Không tự tạo test giả chỉ để báo PASS.

---

# PHẦN VII. LỘ TRÌNH THỰC HIỆN

# 20. Phân chia thành 5 giai đoạn triển khai

Không làm tất cả trong một lần.

## GIAI ĐOẠN 0 — AUDIT VÀ ỔN ĐỊNH NỀN TẢNG

Nhiệm vụ:

- Khảo sát toàn bộ dự án.
- Xác minh tài liệu và code.
- Audit bảo mật.
- Kiểm tra Firebase Rules.
- Kiểm tra PIN/WebAuthn.
- Kiểm tra vấn đề thông tin đăng nhập công khai.
- Kiểm tra sao lưu/phục hồi.
- Xây dựng môi trường test riêng.
- Xác định các vấn đề kỹ thuật cần sửa.

Kết quả cần có:

- Báo cáo hiện trạng.
- Danh sách rủi ro.
- Danh sách lỗi.
- Phương án sửa.
- Danh sách file bị ảnh hưởng.
- Bộ kiểm thử nền.

Không triển khai các tính năng sản phẩm mới trước khi giải quyết các rủi ro nghiêm trọng.

## GIAI ĐOẠN 1 — THIẾT KẾ LẠI UI/UX

Nhiệm vụ:

- Xây dựng Design System.
- Thiết kế Dashboard mới.
- Đề xuất thanh điều hướng.
- Tối ưu nhập liệu.
- Thiết kế Onboarding.
- Thiết kế trạng thái loading/empty/error.
- Kiểm tra cả 6 theme, sáng/tối và hai ngôn ngữ.

Yêu cầu:

- Có wireframe mobile.
- Có wireframe desktop.
- Có thiết kế chi tiết các màn hình quan trọng.
- Có prototype HTML/CSS nếu phù hợp.
- Phải thể hiện được thiết kế trước/sau.

Chờ Người Dùng duyệt thiết kế trước khi triển khai giao diện diện rộng.

## GIAI ĐOẠN 2 — CÁC TÍNH NĂNG CÁ NHÂN

Triển khai theo thứ tự:

1. Saving Game.
2. Dream Board.
3. Money Pockets.

Đây là nhóm có giá trị cao và tác động cộng đồng thấp hơn.

Mỗi tính năng phải có:

- Thiết kế.
- Schema dữ liệu.
- Logic nghiệp vụ.
- UI.
- Tương thích responsive.
- Kiểm thử.
- Hướng dẫn sử dụng.

## GIAI ĐOẠN 3 — TRỢ LÝ VÀ PHÂN TÍCH THÔNG MINH

Triển khai:

1. Money Coach.
2. Future Simulator.
3. Money Wrapped.

Ưu tiên chạy độc lập, không cần API AI trả phí, không cần backend mới nếu không thực sự cần thiết.

## GIAI ĐOẠN 4 — CỘNG ĐỒNG VÀ THỬ THÁCH

Triển khai Saving Together.

Phải thiết kế kỹ:

- Database schema.
- Security Rules.
- Invitation flow.
- Group management.
- Sharing permissions.
- Progress tracking.
- Privacy.
- Abuse prevention.

Chỉ triển khai sau khi các giai đoạn trước ổn định.

---

# PHẦN VIII. TIÊU CHUẨN CHẤT LƯỢNG

# 21. UI/UX Acceptance Criteria

Kiểm thử tối thiểu:

- Mobile 360px.
- Mobile 390px.
- Mobile 430px.
- Tablet.
- Desktop.

Yêu cầu:

- Không tràn ngang.
- Không chồng lấn.
- Không mất nội dung.
- Không che nút quan trọng.
- Vùng chạm dễ sử dụng.
- Chữ dễ đọc.
- Thao tác trên điện thoại tự nhiên.
- Theme sáng/tối đồng bộ.
- Không có thành phần giao diện lỗi thời hoặc lệch phong cách.

## 22. Performance

Kiểm tra:

- Thời gian mở app.
- Tốc độ render Dashboard.
- Số lần render không cần thiết.
- Dung lượng asset.
- Dung lượng Service Worker cache.
- Hiệu suất trên điện thoại cấu hình trung bình.
- Tải tài nguyên bên ngoài.

Không thêm thư viện lớn nếu JavaScript hiện tại xử lý đủ tốt.

Không làm tăng đáng kể dung lượng ứng dụng mà không có lý do.

## 23. Accessibility

- Đủ độ tương phản.
- Có trạng thái focus.
- Có nhãn cho form.
- Icon có tên hỗ trợ.
- Không chỉ dùng màu sắc để diễn tả trạng thái.
- Hỗ trợ thao tác bàn phím ở các khu vực phù hợp.
- Hiệu ứng chuyển động có phương án giảm chuyển động.

## 24. Acceptance Criteria cho tính năng

Một tính năng chỉ được xem là hoàn thành khi:

1. Có UI hoàn chỉnh.
2. Có logic nghiệp vụ thật.
3. Có dữ liệu thật và lưu trữ đúng.
4. Có xử lý lỗi.
5. Có trạng thái loading và empty.
6. Có kiểm tra quyền truy cập nếu cần.
7. Có kiểm thử hoạt động.
8. Không làm hỏng nghiệp vụ cũ.
9. Có hướng dẫn sử dụng.
10. Có báo cáo kết quả.

Không chấp nhận tình trạng chỉ dựng giao diện đẹp nhưng nút không hoạt động hoặc dữ liệu không được lưu.

---

# PHẦN IX. TÀI LIỆU VÀ QUẢN LÝ DỰ ÁN

# 25. Cập nhật tài liệu

Phải duy trì và cập nhật `Chat_app_HA_TIKI.md`.

Giữ cấu trúc bốn phần hiện tại:

- PHẦN A: Tổng hợp yêu cầu và trạng thái.
- PHẦN B: Lịch sử các phiên đã hoàn thành.
- PHẦN C: Phiên hiện tại.
- PHẦN D: Ghi chú kỹ thuật và quy ước.

Sau mỗi giai đoạn:

- Cập nhật trạng thái.
- Ghi tính năng mới.
- Ghi file thay đổi.
- Ghi schema mới.
- Ghi bài kiểm thử.
- Ghi lỗi và cách sửa.
- Ghi commit nếu có.
- Ghi phiên bản app.
- Ghi phiên bản Service Worker.

Đồng thời cập nhật:

- README.md.
- CHANGELOG.md nếu có.
- Hướng dẫn sử dụng.
- Tài liệu kiến trúc.
- Tài liệu Database Schema.
- Hướng dẫn chạy test.

Không được để README hướng dẫn sử dụng kiến trúc cũ.

Không đưa mật khẩu, token, thông tin xác thực nhạy cảm vào tài liệu hoặc Git.

---

# PHẦN X. QUY TRÌNH PHÊ DUYỆT VÀ BÁO CÁO

# 26. BƯỚC ĐẦU TIÊN — CHỈ ĐƯỢC KHẢO SÁT VÀ LẬP KẾ HOẠCH

Ngay sau khi nhận prompt, Agent phải thực hiện:

### Bước 1: Khảo sát

Đọc tài liệu, kiểm tra code và xác minh trạng thái ứng dụng.

### Bước 2: Báo cáo hiện trạng

Trình bày:

- Kiến trúc hiện tại.
- Các module quan trọng.
- Tính năng đã có.
- Tính năng còn thiếu.
- Lỗi phát hiện.
- Rủi ro bảo mật.
- Những phần code cần bảo vệ.

### Bước 3: Thiết kế tổng thể

Trình bày:

- Định hướng UI.
- Wireframe Dashboard.
- Cấu trúc điều hướng.
- Luồng nhập liệu.
- Cách bố trí 7 tính năng mới.
- Trải nghiệm mobile và desktop.

### Bước 4: Kế hoạch kỹ thuật

Lập bảng:

| Hạng mục | Giải pháp | File ảnh hưởng | Rủi ro | Kiểm thử |
|---|---|---|---|---|

Phải có sơ đồ kiến trúc và schema dữ liệu dự kiến cho những tính năng cần dữ liệu mới.

### Bước 5: Kế hoạch triển khai

Phải phân chia rõ Giai đoạn 0–4.

Mỗi giai đoạn phải có:

- Mục tiêu.
- Phạm vi.
- Các task nhỏ.
- Thứ tự thực hiện.
- Tiêu chí nghiệm thu.
- Phụ thuộc.
- Phương án rollback.

### Bước 6: Xác nhận

Agent phải đưa ra tối thiểu 3 câu hỏi xác nhận thực sự có ảnh hưởng đến quyết định sản phẩm hoặc kỹ thuật, tránh hỏi những điều đã được quy định rõ trong prompt.

Sau đó lập bảng các quyết định đã rõ và các quyết định còn chờ Người Dùng.

**DỪNG TẠI ĐÂY. KHÔNG TỰ Ý CODE.**

Chỉ tiếp tục sau khi Người Dùng duyệt kế hoạch.

---

# PHẦN XI. QUY TRÌNH SAU KHI ĐƯỢC DUYỆT

# 27. Triển khai theo từng giai đoạn

Khi Người Dùng chấp thuận, Agent:

1. Chuyển task đã duyệt thành checklist.
2. Xác định chính xác file sẽ sửa.
3. Kiểm tra trạng thái Git và tạo điểm khôi phục.
4. Thực hiện từng module.
5. Kiểm thử ngay sau mỗi thay đổi.
6. Chạy regression test trước khi chuyển task.
7. Đối chiếu với kế hoạch đã duyệt.
8. Cập nhật tài liệu.
9. Báo cáo Người Dùng.

Nếu phát sinh thay đổi làm ảnh hưởng kiến trúc hoặc dữ liệu ngoài phạm vi đã duyệt, phải dừng và xin phê duyệt bổ sung.

Không tự ý mở rộng phạm vi.

# 28. Mẫu báo cáo cuối mỗi giai đoạn

## BÁO CÁO HOÀN THÀNH GIAI ĐOẠN [X]

**1. Mục tiêu:**  
Nêu mục tiêu đã thực hiện.

**2. Kết quả:**  
Liệt kê từng yêu cầu và trạng thái.

**3. File thay đổi:**  
Đường dẫn file và mục đích thay đổi.

**4. Giao diện:**  
Mô tả và cung cấp ảnh chụp thực tế nếu có.

**5. Kiểm thử:**

| Test | Kết quả | Bằng chứng |
|---|---|---|
| ... | PASS/FAIL | ... |

**6. Regression:**  
Xác nhận các chức năng cũ còn hoạt động.

**7. Dữ liệu:**  
Xác nhận không có thay đổi ngoài dự kiến.

**8. Rủi ro và tồn tại:**  
Ghi những vấn đề chưa xử lý.

**9. Tài liệu:**  
Liệt kê tài liệu đã cập nhật.

**10. Trạng thái:**  
Hoàn thành / Hoàn thành một phần / Chưa hoàn thành.

Không sử dụng từ PASS nếu chưa thực sự chạy kiểm thử.

Không ghi "đã triển khai thành công" chỉ dựa trên việc sửa code hoặc không xuất hiện lỗi cú pháp.

---

# PHẦN XII. CÁC ĐIỀU CẤM

Agent tuyệt đối không:

1. Xóa hoặc viết lại toàn bộ dự án khi chưa được duyệt.
2. Làm mất dữ liệu Firebase.
3. Chạy test phá hoại trên database production.
4. Tự ý thay đổi cấu trúc xác thực.
5. Công khai mật khẩu hoặc thông tin nhạy cảm.
6. Tự ý sử dụng API trả phí.
7. Làm hỏng 6 theme hoặc hai ngôn ngữ.
8. Bỏ qua responsive mobile.
9. Tạo giao diện giả mà không có logic.
10. Khai báo hoàn thành khi chưa kiểm thử.
11. Chuyển giao công việc cho subagent.
12. Tự ý deploy production khi chưa có sự chấp thuận.
13. Tự ý thay đổi nghiệp vụ kế toán.
14. Ghi dữ liệu mô phỏng vào lịch sử giao dịch thực.
15. Công khai dữ liệu tài chính cá nhân qua tính năng cộng đồng.

---

# PHẦN XIII. YÊU CẦU KẾT QUẢ CUỐI CÙNG

HA TIKI sau nâng cấp phải đạt được các mục tiêu:

### Sản phẩm

- Một ứng dụng tài chính cá nhân hoàn chỉnh.
- Có giao diện hiện đại, chuyên nghiệp và có bản sắc.
- Mobile-first.
- PWA.
- Hoạt động ổn định.
- Dữ liệu riêng biệt cho từng người dùng.

### Trải nghiệm

- Nhập liệu nhanh.
- Dashboard dễ hiểu.
- Cá nhân hóa cao.
- Có động lực sử dụng hàng ngày.
- Có mục tiêu và thử thách.
- Có trải nghiệm chia sẻ thành tích.

### Tính năng

- Toàn bộ chức năng hiện tại được bảo toàn.
- Bảy tính năng mới được triển khai theo lộ trình.
- Các module hoạt động thực tế.
- Dữ liệu đồng bộ chính xác.

### Công nghệ

- Giữ kiến trúc đơn giản, phù hợp quy mô.
- Hạn chế phụ thuộc bên ngoài.
- Ưu tiên miễn phí.
- Không phát sinh chi phí dịch vụ nếu chưa được duyệt.
- Bảo mật dữ liệu.
- Kiểm thử được.
- Có tài liệu đầy đủ.

### Tiêu chuẩn cuối cùng

Không chỉ xây dựng một ứng dụng trông đẹp hơn.

Phải tạo ra một sản phẩm thực sự tốt hơn về:

- Chất lượng.
- Tính hữu ích.
- Tính dễ sử dụng.
- Độ an toàn.
- Độ ổn định.
- Khả năng mở rộng.
- Khả năng thu hút và giữ chân người dùng.

---

# LỆNH BẮT ĐẦU

Bây giờ hãy bắt đầu **GIAI ĐOẠN 0 — AUDIT VÀ LẬP KẾ HOẠCH NÂNG CẤP HA TIKI**.

Đọc toàn bộ tài liệu và khảo sát code thực tế.

Hãy làm việc như một Product Architect và Senior Engineer chịu trách nhiệm cho toàn bộ sản phẩm.

**Ưu tiên hiểu đúng trước khi làm, thiết kế kỹ trước khi code, bảo vệ dữ liệu trước khi nâng cấp và kiểm chứng trước khi báo cáo.**

Trong lượt đầu tiên, chỉ báo cáo hiện trạng, phương án thiết kế và Master Implementation Plan.

**CHƯA ĐƯỢC SỬA CODE HOẶC DEPLOY.**

Chờ Người Dùng xem xét và phê duyệt.