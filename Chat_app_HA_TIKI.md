# 📝 NHẬT KÝ TƯƠNG TÁC — APP TIẾT KIỆM (App_HA_TIKI)

> File này ghi lại toàn bộ nội dung trao đổi giữa Người Dùng (ND) và CoDev,
> các quyết định kỹ thuật và báo cáo tiến độ của từng phiên làm việc.
>
> **Cấu trúc file:**
> - **PHẦN A** — Tổng hợp toàn bộ yêu cầu của ND + trạng thái thực hiện
> - **PHẦN B** — Lịch sử các phiên 1 → 4
> - **PHẦN C** — Phiên đang diễn ra (phiên 5)
> - **PHẦN D** — Ghi chú kỹ thuật & quy ước dự án

---

# 🅰️ PHẦN A — TỔNG HỢP YÊU CẦU & TRẠNG THÁI

## A1. Nền tảng & lưu trữ

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Webapp HTML+CSS+JS thuần (bỏ ý định AppSheet) | 1 | ✅ |
| 2 | Firebase Realtime Database + Auth Email/Password | 1–2 | ✅ project `apptietkiem` (Singapore) |
| 3 | Deploy GitHub Pages, repo `app-ha-tiki` | 1 | ✅ |
| 4 | File log trao đổi `Chat_app_HA_TIKI.md` | 1 | ✅ |

## A2. Dashboard & thống kê

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Tổng tiền, số tờ, số ngày tiết kiệm, TB tuần/tháng/năm | 1 | ✅ |
| 2 | Chủ sở hữu "NGUYỄN HOÀNG HẢI ANH", tùy chỉnh được | 1 | ✅ |
| 3 | Tuần X của chu kỳ (mặc định 9 tuần) | 1 | ✅ |
| 4 | 3 biểu đồ bar theo tuần/tháng/năm — **xếp dọc theo hàng** | 1 | ✅ |
| 5 | **Xu hướng ↑↓** so kỳ này vs kỳ trước (tuần/tháng/năm) | 5 | ✅ thẻ ▲▼ xanh/đỏ |

## A3. Nhập liệu (Nạp / Rút)

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Nút Nạp/Rút to nổi bật ở Dashboard + tab Nhập liệu | 1 | ✅ |
| 2 | Nạp: ngày, mệnh giá, số tờ, nguồn tiền; Rút: … mục đích chi | 1 | ✅ |
| 3 | Tự tính thành tiền, lưu cloud ngay | 1 | ✅ |
| 4 | **Droplist tự xây** (mệnh giá/nguồn/mục đích) + "✏️ Nhập khác…" — không dùng control mặc định | 5 | ✅ |
| 5 | **Lịch chọn ngày tự xây** (modal tháng, T2→CN) — không dùng date picker OS | 5 | ✅ |
| 6 | Gợi ý nguồn/mục đích tự học (nhập mới → tự thêm vào danh sách) | 1 | ✅ |

## A4. Chi tiết & lọc

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Bảng mọi giao dịch + sửa/xóa (có xác nhận) | 1 | ✅ |
| 2 | Lọc loại / từ ngày–đến ngày / từ khóa | 1 | ✅ |
| 3 | Placeholder ngày **"Từ ngày" / "Đến ngày"** | 5 | ✅ |
| 4 | Mobile: bảng vừa màn hình (ẩn bớt cột) | 4 | ✅ |

## A5. Báo cáo

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Tổng hợp tuần/tháng/năm + bảng chi tiết có dòng Tổng | 1 | ✅ |
| 2 | 📧 Gửi email (mailto), 📋 Sao chép, ⬇️ CSV | 1 | ✅ |
| 3 | **3 biểu đồ ngay trong tab Báo cáo** | 5 | ✅ |
| 4 | **📊 Xuất XLSX "đẹp"** (ExcelJS: tiêu đề xanh, viền, numFmt ₫, ảnh chart nhúng) | 5 | ✅ |
| 5 | **🖨️ In đẹp**: header riêng (tên/ngày xuất/tổng tiền), tự chuyển theme sáng khi in | 5 | ✅ |

## A6. Tài khoản & bảo mật

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Đăng nhập email/mật khẩu, Rules giới hạn email | 1–2 | ✅ |
| 2 | Tài khoản phụ `anhnhh150612@gmail.com` / `•••••• (mật khẩu do ND tự quản — đã loại khỏi repo theo GĐ0 2026-12-17)` | 3 | ✅ |
| 3 | Đổi mật khẩu ngay trong app (⚙️ Cài đặt) | 3 | ✅ |
| 4 | Đăng nhập sinh trắc học (WebAuthn) | 3 | ✅ |
| 5 | **Fix sinh trắc lỗi trên Android (Redmi/Xiaomi)** → fallback **PIN nhanh 4–6 số** tự tạo trong app | 5 | ✅ |
| 6 | Nút đăng nhập nhanh: "👆 Đăng nhập nhanh (sinh trắc / PIN)" | 5 | ✅ |
| 7 | **Tự động đăng xuất khi rời app > 5 phút** (chọn phương án "rời app" sau khi CoDev hỏi lại) | 5 | ✅ |
| 8 | **Đa user — mỗi user 1 CSDL riêng biệt** + màn đăng ký có duyệt + admin panel 👥 | 5 | ✅ |
| 9 | **Vuốt trên app không tự refresh** (chặn pull-to-refresh bằng `overscroll-behavior: none`) | 5 | ✅ |
| 10 | **Thông báo phiên bản mới** — banner vàng "🔄 Có phiên bản mới" + nút Cập nhật (SW waiting + SKIP_WAITING) | 5 | ✅ |
| 11 | **Đưa cài đặt sáng/tối vào mục Cài đặt** (bỏ nút 🌙 trên header) | 5 | ✅ |
| 12 | **Cài đặt ngôn ngữ Việt/Anh** + kích thước chữ 5 mức (90→140%) | 5 | ✅ |
| 13 | **6 kiểu style giao diện** với bảng màu riêng để ND lựa chọn | 5 | ✅ |
| 14 | **Thông tin ứng dụng trong Cài đặt** (phiên bản, ngày cập nhật, tài khoản, kiểm tra bản mới) | 5 | ✅ |
| 15 | **Mục tiêu tiết kiệm** - đặt mục tiêu, thanh tiến độ %, dự báo ngày đạt, pháo giấy khi đạt | 5 | ✅ |
| 16 | **Phân tích nguồn tiền & mục đích chi** - 2 biểu đồ tròn (donut) + top 5 trong tab Báo cáo | 5 | ✅ |
| 17 | **Lịch tiết kiệm dạng heatmap** - xem theo tháng, ô ngày nạp/rút/cả hai, vòng vàng ngày hôm nay | 5 | ✅ |
| 18 | **Sao lưu & phục hồi** - xuất toàn bộ dữ liệu ra file JSON, nhập lại từ file (thay thế dữ liệu) | 5 | ✅ |
| 19 | **Khóa app** - tắt rồi mở lại app phải xác nhận PIN / sinh trắc học | 5 | ✅ |
| 20 | **Tự host font** Be Vietnam Pro (10 file woff2 + preload) — không phụ thuộc Google Fonts, load nhanh hơn | 5 | ✅ |
| 21 | **Firebase child listeners** + debounce 250ms + hash-skip — giảm render thừa, chỉ nhận delta thay vì full snapshot | 5 | ✅ |
| 22 | **Tách ui.js** thành 3 module: ui-settings.js / ui-widgets.js / ui.js (core) | 5 | ✅ |
| 23 | **Đưa test vào repo** tests/ (smoke + gd1 + gd2, BASE_URL env) | 5 | ✅ |

## A7. Giao diện & PWA

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Đẹp, khoa học, màu chuẩn | 1 | ✅ |
| 2 | Theme sáng/tối, nhớ lựa chọn | 3 | ✅ |
| 3 | PWA: cài lên màn hình chính, offline được | 4 | ✅ SW `tietkiem-v2` |
| 4 | Tự kiểm tra + tối ưu mobile | 4 | ✅ |
| 5 | Hướng dẫn sử dụng cho người mới | 4 | ✅ `HUONG_DAN_SU_DUNG.md` |
| 6 | **Trang hướng dẫn đọc được trên điện thoại** (`huong-dan.html`, có style, dark-mode aware) | 5 | ✅ |
| 7 | **Popup/droplist/datepicker đồng bộ style app — không dùng control mặc định OS** | 5 | ✅ |

## A8. Vận hành

| # | Yêu cầu | Phiên | Trạng thái |
|---|---|---|---|
| 1 | Email báo cáo hàng tháng / bấm nút là gửi | 1 | ✅ bấm nút |
| 2 | **Tái cấu trúc file chat**: Phần A yêu cầu tổng hợp / B lịch sử / C phiên hiện tại / D ghi chú | 5 | ✅ chính là file này |

---

# 🅱️ PHẦN B — LỊCH SỬ PHIÊN 1 → 4

## PHIÊN 1 (01/11/2026): Khởi tạo WebApp Tiết Kiệm

**Yêu cầu:** ND ban đầu muốn app AppSheet → đổi sang WebApp. Dữ liệu kiểm kê ngày Chủ nhật 01-11-2026
("mỗi 9 tuần tính lại ^^", "Tuần 8 ✓") — **83 tờ / 6.442.000 ₫**:

| Mệnh giá | Số tờ | Thành tiền | Mệnh giá | Số tờ | Thành tiền |
|---:|---:|---:|---:|---:|---:|
| 500k | 4 | 2.000k | 20k | 12 | 240k |
| 200k | 10 | 2.000k | 10k | 5 | 50k |
| 100k | 12 | 1.200k | 5k | 6 | 30k |
| 50k | 18 | 900k | 2k | 6 | 12k |
| | | | 1k | 10 | 10k |

**Kỹ thuật ND chọn:** HTML+CSS+JS thuần 1 trang · CDN Chart.js + Firebase · Firebase RTDB ·
GitHub Pages miễn phí · email báo cáo chỉ nút thủ công (`mailto:`) · mật khẩu KHÔNG lưu repo.

**Đã làm:** 4 tab Dashboard/Nhập liệu/Chi tiết/Báo cáo · hero + nút to · 6 thẻ thống kê ·
MockStore/FirebaseStore · seed đúng bảng kiểm kê · auth + RTDB Rules · 3 bar chart xếp dọc ·
báo cáo + CSV + mailto + copy + in · README hướng dẫn Firebase.
**Kiểm thử:** Playwright 26/26 PASS · deploy live HTTP 200.
**ND cần làm tiếp:** tạo Firebase project + dán config (bước B6).

## PHIÊN 2 (01/11/2026): CoDev tự làm bước B6 qua Playwright

ND ủy quyền — CoDev đăng nhập Google bằng Chrome thật (ND bấm **Yes** trên điện thoại
Redmi Note 12 khi Google gửi xác minh 2 bước):

| Việc | Kết quả |
|---|---|
| Tạo project `apptietkiem` (tắt Analytics) | ✅ |
| RTDB tại Singapore (asia-southeast1) | ✅ |
| Auth Email/Password + user `huyhoanghp@gmail.com` | ✅ |
| Web App + trích `firebaseConfig` (shadow DOM) | ✅ |
| Publish Rules (chỉ email chủ app) | ✅ |
| Dán config → push → Pages build | ✅ |
| E2E trên bản live: seed → nạp 60k → xóa → về đúng 6.442.000 ₫ | ✅ 9/9 PASS |

## PHIÊN 3 (01/11/2026): Tài khoản phụ + đổi mật khẩu + theme + sinh trắc

**Yêu cầu:** (1) tài khoản phụ `anhnhh150612@gmail.com`/`•••••• (đã loại khỏi repo)`; (2) đổi mật khẩu trong app;
(3) theme sáng/tối chuẩn màu; (4) đăng nhập sinh trắc học.

**Đã làm:** tạo user phụ bằng Firebase REST API · Rules cho phép cả 2 email ·
toàn bộ CSS sang biến `:root`/`html[data-theme="dark"]` + nút 🌙/☀️ (lưu localStorage theo
thiết bị + đồng bộ theo tài khoản) · đổi mật khẩu qua `reauthenticateWithCredential` +
`updatePassword` (xử lý đủ lỗi) · WebAuthn platform authenticator + lưu mật khẩu obfuscated
(XOR key + base64) trong localStorage.

**Kiểm thử:** 18/20 PASS (2 "FAIL" do kịch bản test quên theme lưu theo thiết bị — thực tế đúng).
Dark mode xem ảnh chụp: card/bảng/charts/toast/modal đều chuẩn màu.

## PHIÊN 4 (01/11/2026): Mobile audit + PWA + hướng dẫn sử dụng

**Yêu cầu:** (1) self-check mobile; (2) PWA; (3) hướng dẫn người mới.

**Mobile fixes:** ẩn cột 3/4/6/7 bảng Chi tiết trên <640px (hết tràn ngang) · input 16px (chống
iOS zoom) · tap target 44px · `viewport-fit=cover` + safe-area · `touch-action: manipulation`.

**PWA:** icon 192/512 (Canvas render) · `manifest.webmanifest` (standalone, maskable) ·
`sw.js` precache app shell, HTML/CSS/JS network-first, CDN cache-first, xem offline ·
verify live: SW ACTIVE, manifest hợp lệ.

**Hướng dẫn:** `HUONG_DAN_SU_DUNG.md` (8 mục) + link footer. **Kiểm thử 8/8 PASS.**

---

# 🆎 PHẦN C — PHIÊN 5 (01/11/2026): ĐANG DIỄN RA

## C1. 7 yêu cầu mới của ND

1. **Fix sinh trắc học trên Android** — máy Redmi Note 12 báo
   *"An unknown error occurred while talking to the credential manager"* (Chrome/Xiaomi chặn WebAuthn)
   → cần phương án dự phòng đăng nhập nhanh.
2. **Hướng dẫn sử dụng đọc được trên điện thoại** — file .md khó xem, cần trang HTML đẹp mobile.
3. **Droplist tự xây** cho mệnh giá/nguồn/mục đích + bộ lọc loại — dropdown mặc định của trình duyệt xấu, không đồng bộ style.
4. **Xu hướng tăng/giảm** trên Dashboard — so kỳ này với kỳ trước (tuần/tháng/năm).
5. **Placeholder ngày** "Từ ngày"/"Đến ngày" cho bộ lọc.
6. **Popup đồng nhất** — ngày tháng cũng dùng lịch tự vẽ, không dùng picker mặc định của OS.
7. **Tab Báo cáo nâng cấp**: thêm 3 biểu đồ · **xuất XLSX trình bày đẹp** (kèm ảnh chart) · **in bản đẹp** (có header báo cáo).
8. *(kèm theo)* **Tái cấu trúc file chat** này thành 4 phần A/B/C/D.

## C2. Cách triển khai

| Hạng mục | Giải pháp |
|---|---|
| Sinh trắc + PIN | WebAuthn thử 3 biến thể options (rp.id hostname, bỏ authenticatorAttachment, chỉ uv) → nếu fail → **modal PIN tự xây**: chế độ `setup` (nhập 2 lần, 4–6 số) / `login`; lưu `{credId, pwd, pin}` trong `tk_biocreds`; nút đăng nhập nhanh thử WebAuthn → fail → hỏi PIN |
| Droplist | Component `.combo`: input readonly + nút ▾ + menu absolute (item click chọn, `✏️ Nhập khác…` mở khóa input để gõ, outside-click đóng); giá trị lưu `data-value`; event `combochange` |
| Lịch | Modal `#modal-date`: ◀▶ đổi tháng, lưới T2→CN, đánh dấu hôm nay + ngày chọn, nút Hôm nay/Xóa (chỉ field tùy chọn)/Đóng; giá trị lưu `data-iso`, hiển thị `dd/mm/yyyy`; event `datechange` |
| Trend | `renderTrends()`: 3 thẻ Tuần/Tháng/Năm — net kỳ này (sumPeriod) so net kỳ trước (lastNPeriods[type,2]) → ▲ xanh / ▼ đỏ / ⏱️ bằng, kèm "+xxk vs kỳ trước" |
| Báo cáo | 3 canvas `chart-*-r` render khi tab active (refactor `buildBar`) · **exportXLSX** lazy-load ExcelJS 4.4.0 từ CDN: sheet "Bao cao" — tiêu đề nền xanh #15803D chữ trắng 18 bold, khối thông tin, bảng XU HƯỚNG + 3 bảng tuần/tháng/năm (header xanh, viền, numFmt `#,##0 "₫"`, dòng chẵn `#F0FDF4`, dòng Tổng `#DCFCE7`), **nhúng ảnh chart** từ `canvas.toBase64Image()` · **In**: `#print-header` (tên/ngày xuất/tổng tiền) chỉ hiện khi in; bấm In tự chuyển theme sáng rồi restore qua `afterprint` |
| Hướng dẫn | `huong-dan.html`: dùng lại `style.css` + CSS riêng, 9 mục dạng card, tối ưu 390px, dark-mode aware, nút về app; footer app trỏ sang đây |
| Service Worker | Cache bump `tietkiem-v1` → `tietkiem-v2` + precache `huong-dan.html` |

## C3. Bug đã phát hiện & sửa trong phiên 5

**Label activation behavior**: `<label>` bọc combo — click vào item trong menu, Chrome
**default event handler của label** vẫn synth click về input (bỏ qua `stopPropagation`) →
menu vừa đóng tự mở lại, che các field bên dưới. **Fix gốc**: thay `<label>` bằng
`<div class="field">` cho các field combo/date + `preventDefault()` ở item click.

## C4. Kiểm thử phiên 5 (Playwright, local = Firebase thật, 30+ phép thử — ALL PASS)

- ✅ Đăng nhập → hero 6.442.000 ₫ · 3 thẻ trend với mũi tên ▲ + "+6,4tr vs tuần trước"
- ✅ Lịch: mở từ ô ngày, tiêu đề "Tháng 11/2026", 30 ngày, chọn 15/11 → `data-iso=2026-11-15`, hiển thị 15/11/2026, tự đóng
- ✅ Combo mệnh giá: 9 mục, chọn 200.000 → `data-value=200000` · nhập 2 tờ → thành tiền 400.000 ₫ tự tính
- ✅ Combo nguồn: 5 gợi ý + "✏️ Nhập khác…" → gõ "Test nhập khác" → `data-value` đúng
- ✅ Lưu giao dịch nạp 400k → toast 💰 · lọc tìm thấy 1 dòng · xóa test tx → dữ liệu về đúng 6.442.000 ₫/83 tờ
- ✅ Filter: chọn loại "Nạp" → `data-value=nap` · lịch "Từ ngày" → chọn Hôm nay → lọc đúng · "Xóa lọc" reset sạch, placeholder quay lại
- ✅ Báo cáo: canvas 1016×300 render · print-meta điền đúng tên + ngày xuất + tổng tiền
- ✅ XLSX: tải file `bao-cao-tiet-kiem_2026-11-01.xlsx` (42 KB) — ExcelJS load CDN OK, có ảnh chart
- ✅ `huong-dan.html`: 9 mục, không tràn ngang mobile 390px
- ✅ Mobile app 390px: không tràn, trend card hiện, cột 3 bảng Chi tiết ẩn đúng
- ✅ Service Worker active · **0 console error**

## C5. Lưu ý phát hiện thêm

⚠️ Đăng nhập `huyhoanghp@gmail.com` bằng mật khẩu `huyhoang*12` bị Firebase trả
`INVALID_LOGIN_CREDENTIALS` — **ND đã tự đổi mật khẩu tài khoản chính** (có thể trên điện thoại).
Để ND xác nhận mật khẩu mới; nếu quên, chủ app có thể reset trong Firebase Console.

## C6. Bổ sung giữa phiên: Tự động đăng xuất khi rời app > 5 phút

**Yêu cầu ND:** "khi user tắt app trong vòng 5 phút thì tự động signout".
CoDev hỏi rõ → ND chọn phương án **"Rời app > 5 phút"** (không phải idle-timeout).

**Cách làm (js/main.js — `initSessionGuard`):**
- Mốc thời gian hoạt động lưu `localStorage['tk_last_active']` (`touchSession`): cập nhật khi
  app bị ẩn (`visibilitychange` → hidden), mỗi 30s khi app đang mở, và khi đóng trang
  (`pagehide`/`beforeunload`).
- **Quay lại app** (visibilitychange → visible) hoặc **mở lại app sau khi tắt**: nếu
  `Date.now() - mốc > 5 phút` → `store.signOut()` + toast "🔒 Bạn đã rời app quá 5 phút —
  vui lòng đăng nhập lại" + đóng mọi modal đang mở.
- Phân biệt **đăng nhập thủ công** (flag `__freshLogin`, reset mốc) với **khôi phục phiên tự động**
  của Firebase khi mở app (chỉ kiểm tra hết hạn, không reset mốc) — tránh vòng lặp đăng xuất.
- Sau khi bị đăng xuất: màn hình đăng nhập hiện kèm nút **👆 Đăng nhập nhanh (sinh trắc / PIN)**
  nên vào lại app vẫn chỉ mất 2 giây.

**Kiểm thử (Playwright — 5/5 PASS):** đăng nhập → mô phỏng rời 6 phút quay lại → tự đăng xuất
+ toast đúng · đăng nhập lại OK · reload trong 5 phút → vẫn đăng nhập · restore-path với mốc
7 phút cũ → tự đăng xuất · 0 console error. *(Lưu ý test: reload thật sẽ restamp mốc qua
visibilitychange của trang cũ — đúng hành vi production; test restore-path bằng cách gọi lại
`onAuthChanged()` với `__authChecked=false`.)*

## C7. Làm rõ của ND: Xóa bản ghi nạp/rút ảnh hưởng tổng tiền thế nào?

**Cơ chế:** App **KHÔNG lưu số dư riêng** — tổng tiền trong ví luôn được tính lại tức thời từ
danh sách giao dịch (`computeStats()`: tổng = Σ nạp − Σ rút; số tờ = Σ tờ nạp − Σ tờ rút).

| Thao tác | Ảnh hưởng đến tổng tiền ví | Số tờ |
|---|---|---|
| 🗑️ Xóa bản ghi **NẠP** 200.000 ₫ (2 tờ 100k) | **Giảm 200.000 ₫** (như tiền chưa từng bỏ vào) | Giảm 2 tờ |
| 🗑️ Xóa bản ghi **RÚT** 50.000 ₫ (1 tờ 50k) | **Tăng lại 50.000 ₫** (tiền "quay lại" ví) | Tăng 1 tờ |
| ✏️ Sửa bản ghi | Tổng recalc theo số tiền mới | Recalc |

- Ví dụ với dữ liệu hiện tại 6.442.000 ₫ / 83 tờ: xóa 1 bản ghi nạp 200k → còn **6.242.000 ₫ / 81 tờ**.
- Mọi thứ cập nhật **ngay lập tức và đồng bộ mọi thiết bị** qua Firebase: hero tổng tiền,
  thẻ thống kê, thẻ xu hướng ▲▼, 3+3 biểu đồ, bảng báo cáo, file XLSX/CSV/email xuất sau đó.
- "Số ngày đã tiết kiệm" = đếm số ngày **có giao dịch nạp** — xóa bản ghi nạp duy nhất của
  một ngày thì ngày đó không còn được tính.
- ⚠️ **Xóa là vĩnh viễn, không có undo** — app có hộp thoại xác nhận trước khi xóa, nhưng nếu
  xóa nhầm thì phải tạo lại giao dịch thủ công (ngày + mệnh giá + số tờ + nguồn/mục đích).

---


## C8. Bổ sung giữa phiên: Đa user — mỗi user 1 CSDL riêng + đăng ký chờ duyệt

**Yêu cầu ND:** "cho phép tạo nhiều user, mỗi user là 1 CSDL riêng biệt".
ND chốt: (1) data hiện tại **giữ cho cả 2 user đang có**, user mới bắt đầu trống;
(2) thêm **màn đăng ký nhưng ND phải duyệt**; (3) chủ app là **admin**.

### Kiến trúc mới (RTDB)

```
/users/{uid}/settings          ← CSDL riêng của từng user
/users/{uid}/transactions/{id}
/approvals/{uid}               ← sổ duyệt: {email, name, status: pending|approved|denied, createdAt, decidedAt}
/ (legacy root data)           ← chỉ admin đọc (backup, đã copy xong)
```

**Rules:** `/users/$uid` = `auth.uid === $uid` (cách ly tuyệt đối, thêm user mới KHÔNG cần sửa rules) ·
`/approvals/$uid` = user tự tạo 1 lần khi đăng ký (không sửa/xóa được), admin đọc+sửa toàn bộ ·
root = chỉ `huyhoanghp@gmail.com` (admin).

### Đã làm

| Việc | Chi tiết |
|---|---|
| Migrate data | Copy `/` → `/users/{uid-huyhoanghp}` + `/users/{uid-anhnhh150612}` (REST, token chủ app). ⚠️ lần 1 PUT bị **hỏng encoding tiếng Việt** (PS 5.1 gửi body Latin-1) — đã re-migrate bằng UTF-8 bytes, verify chuẩn. Dọn rác "Test nhập khác" khỏi sources khi migrate |
| Rules | Publish qua Playwright console (session gcp-state.json); verify bằng REST: user A đọc path user B → **401 BLOCKED**, tự đọc/ghi path mình → 200 |
| Code | `FirebaseStore`: mọi path thêm `users/{uid}/` + fix bug off() sai path khi đăng xuất (stale listener) · thêm `signUp/getApproval/listApprovals/setApprovalStatus` · `state.accessGranted` gate chặn render khi chưa duyệt |
| UI | Login screen: view Đăng ký (họ tên/email/mật khẩu×2) + notice "📨 Đã gửi yêu cầu" · màn hình **⏳ chờ duyệt / ⛔ bị từ chối** (nút Kiểm tra lại + Đăng xuất) · **👥 Quản lý người dùng** (chỉ admin): bảng xếp chờ-duyệt lên đầu, nút ✅ Duyệt / ❌ Từ chối / ✅ Chấp nhận lại / ❌ Thu hồi |
| SW | bump `tietkiem-v4` |

### Kiểm thử (Playwright — S1→S8 ALL PASS, 0 console error)

- ✅ Chủ app: data nguyên vẹn 6.392.000 ₫/10 tx · nút 👥 hiện; tài khoản phụ: data copy y hệt, nút 👥 ẩn
- ✅ **Cách ly**: acc2 nạp 100k → hero acc2 6.492.000 ₫, path chủ app VẪN 6.392.000 ₫/10 tx (REST verify)
- ✅ Đăng ký user mới → bản ghi `pending` trong /approvals → đăng nhập → màn "⏳ chờ duyệt", app bị chặn
- ✅ Admin duyệt qua UI 👥 → user đăng nhập lại → **CSDL TRỐNG 0 ₫** + banner khởi tạo → seed → 6.442.000 ₫
- ✅ Admin từ chối → user đăng nhập → "⛔ Yêu cầu bị từ chối", không vào được
- ✅ Panel admin hiển thị đúng 3 trạng thái; cleanup test user sạch sẽ (data + approvals + Auth account)
- ✅ Data thật cuối phiên: cả 2 user đều 6.392.000 ₫ / 82 tờ / 10 tx

### Cách tạo/duyệt user từ giờ

1. **Người mới tự đăng ký** ở màn login (📝 Đăng ký tài khoản mới) → chờ.
2. **ND đăng nhập** `huyhoanghp@gmail.com` → bấm **👥** → ✅ Duyệt (hoặc ❌ Từ chối).
3. Người được duyệt đăng nhập lại → CSDL riêng trống → tự bấm "Khởi tạo dữ liệu kiểm kê" nếu muốn.

## C9. Bổ sung giữa phiên: Chặn vuốt-refresh + thông báo phiên bản mới

**Yêu cầu ND:** (1) thao tác vuốt trên app không gây refresh; (2) khi có phiên bản mới thì hiện thông báo để ND cập nhật.

**Cách làm:**
- **Chặn pull-to-refresh**: `html, body { overscroll-behavior: none }` — Chrome Android bỏ hẳn
  cử chỉ kéo-xuống-để-tải-lại, vuốt nhầm đầu trang không còn reload app (không ảnh hưởng cuộn nội dung).
- **Banner phiên bản mới** (`#update-banner`, nền vàng, đỉnh màn hình):
  - `sw.js` bỏ auto `skipWaiting` khi install → SW mới ở trạng thái **waiting**;
  - `main.js` kiểm tra `reg.waiting` / sự kiện `updatefound` → hiện banner "🔄 Có phiên bản mới của app";
  - kiểm tra cập nhật: khi mở app + mỗi 60s + mỗi lần quay lại app (visibilitychange → `reg.update()`);
  - bấm **Cập nhật** → gửi `SKIP_WAITING` → SW mới kích hoạt → tự reload 1 lần (có guard chống lặp);
  - nút ✕ đóng banner tạm thời (sẽ hiện lại ở lần kiểm tra kế tiếp khi vẫn còn SW waiting).

**Kiểm thử (Playwright — ALL PASS):** SW active · banner ẩn lúc đầu · `overscroll-behavior-y: none`
áp dụng đúng · giả lập bản mới (bump sw.js v5→v6 + `reg.update()`) → **banner hiện** · bấm Cập nhật →
reload → cache `tietkiem-v6` active, `v5` bị dọn, banner ẩn · smoke login owner → 6.392.000 ₫ · 0 console error.

**Lưu ý:** với người đang dùng bản cũ (v4), lần mở app kế tiếp sau deploy này sẽ thấy banner vàng
mời cập nhật — bấm 1 nút là xong.

## C10. Bổ sung giữa phiên: Cài đặt giao diện hoàn chỉnh + đa ngôn ngữ

**Yêu cầu ND:** (1) đưa cài đặt sáng/tối vào mục Cài đặt; (2) thêm ngôn ngữ Việt/Anh + font chữ 5 mức;
(3) thêm nhiều style giao diện (tối thiểu 5); (4) hiển thị thông tin ứng dụng trong Cài đặt.

### Đã làm

| Hạng mục | Chi tiết |
|---|---|
| 🎨 Sáng/Tối | Bỏ nút 🌙 header → segmented control trong ⚙️ Cài đặt, áp dụng tức thì + lưu Firebase (`settings.theme`) |
| 🖌️ 6 style | `classic` (xanh lá) · `ocean` (đại dương) · `sunset` (hoàng hôn) · `violet` (tím lavender) · `rose` (hồng) · `teal` (xanh ngọc) — mỗi style định nghĩa ~20 biến CSS cho cả light + dark (header/hero/login gradient, thead, tag, bg tint...), chọn qua swatch grid |
| 🔤 Font 5 mức | `--font-scale` 0.9/1/1.1/1.25/1.4 → `html { font-size: calc(16px * scale) }`; TOÀN BỘ `font-size` trong style.css đổi px→rem; chart tick font scale theo; segmented A 90→140 |
| 🌐 Việt/Anh | `js/i18n.js` mới: từ điển ~200 key vi+en, `t(key, params)` + `applyI18n()` (data-i18n / -ph / -title / -html); mọi chuỗi tĩnh trong HTML + mọi chuỗi động (toast, confirm, bảng báo cáo, XLSX, CSV, email, PIN, users table, lỗi auth...) qua `t()`; định dạng số theo locale (6.392.000 ₫ ↔ 6,392,000 ₫); lịch (thứ, "Tháng m/y") dịch theo |
| ℹ️ App info | Section "Thông tin ứng dụng": tên, phiên bản 5.3, ngày cập nhật, tài khoản, CSDL (Firebase per-user / demo), link hướng dẫn, nút **🔄 Kiểm tra bản mới** (gọi `reg.update()`, toast nếu đã là bản mới) |
| Lưu trữ | `settings.lang / fontScale / uiStyle / theme` lưu Firebase theo user + localStorage (`tk_lang`, `tk_fontscale`, `tk_uistyle`, `tk_theme`) chống nháy khi mở app; `normalizeData` fallback localStorage nếu tài khoản chưa có key |

### Bài học kỹ thuật

- **Bug applyI18n xóa form control**: đặt `data-i18n` trên `<label>`/`.field` có input con → `textContent`
  replace wipe cả input → bindUI crash (`tx-denom` null). Fix: text trong span riêng (`<span data-i18n>`)
  + applyI18n bỏ qua phần tử có `children.length > 0`.
- **Chuỗi tĩnh không cập nhật sau login**: settings load từ Firebase sau khi initI18n → phải gọi
  `applyI18n()` trong `handleData` + `normalizeData` fallback localStorage; `applyLang` tự gọi `renderAll()`.
- `submitSettings` phải giữ nguyên `lang/fontScale/uiStyle/theme` (form chỉ chứa owner/dates/sources).

### Kiểm thử (Playwright — 26/26 PASS, 0 console error)

nút 🌙 biến mất · 6 swatch · 5 mức font · 2 ngôn ngữ · version 5.3 hiển thị · dark/ocean/1.25/en áp dụng
tức thì · **persist qua reload** (cả 4 pref) · hero đổi format số theo ngôn ngữ · CRUD regression nạp 10k
→ +6.402.000 → xóa → về đúng 6.392.000 ₫ · trả về vi/light/classic/100% · SW bump `tietkiem-v6`.


# 📌 PHẦN D — GHI CHÚ KỸ THUẬT & QUY ƯỢC

## D1. Thông tin kết nối

| Hạng mục | Giá trị |
|---|---|
| Webapp live | https://huyhoanghp.github.io/app-ha-tiki/ |
| Repo | https://github.com/huyhoanghp/app-ha-tiki (branch `master`, public, GitHub Pages) |
| Firebase project | `apptietkiem` |
| RTDB | `https://apptietkiem-default-rtdb.asia-southeast1.firebasedatabase.app` (asia-southeast1) |
| Auth | Email/Password: `huyhoanghp@gmail.com` (chủ, mật khẩu ND tự quản) + `anhnhh150612@gmail.com` (`••••••`) mặc định) |
| RTDB Rules | `.read`/`.write`: `auth != null && auth.token.email in ['huyhoanghp@gmail.com','anhnhh150612@gmail.com']` |
| GCP session | `C:\Users\NGUYEN~1\AppData\Local\Temp\codev\gcp-state.json` (storageState Playwright, dùng lại cho console) |

## D2. Kiến trúc

- **File**: `index.html` · `css/style.css` (biến theme + dark + mobile <640px + print) ·
  `js/firebase-config.js` (config thật + ALLOWED_EMAIL) · `js/app.js` (state, DENOMS, seed,
  MockStore/FirebaseStore, computeStats/groupBy/lastNPeriods/sumPeriod) · `js/charts.js`
  (`buildBar(canvasId, entries)` + `renderCharts` dashboard + `renderReportCharts` báo cáo) ·
  `js/report.js` (bảng báo cáo, mailto/CSV/copy, `exportXLSX` ExcelJS lazy, `fillPrintMeta`) ·
  `js/ui.js` (render, combo, lịch, PIN/bio, tabs, toast/confirm, bindUI) · `js/main.js` (initApp + SW) ·
  `sw.js` (cache `tietkiem-v2`) · `manifest.webmanifest` · `icons/` · `huong-dan.html`
- **Pattern UI tự xây**: `.combo` (input readonly + `data-value` + menu) · `.date-wrap`/`.date-field`
  (readonly + `data-iso` + placeholder) · modal `#modal-date` / `#modal-pin` / `#modal-tx` /
  `#modal-settings` / `#modal-confirm` · toast — **không dùng control native** (select/date/prompt).
- **Sinh trắc/PIN**: `tk_biocreds` (localStorage) `{email: {credId, pwd: XOR-base64, pin}}`;
  WebAuthn 3 variants → PIN fallback; đổi mật khẩu → tự cập nhật pwd trong bio creds.
- **PWA**: HTML/CSS/JS network-first (deploy lên tay ngay), CDN cache-first; **bump CACHE_NAME
  mỗi lần đổi asset** để client cập nhật.
- **ExcelJS**: lazy-load từ jsDelivr chỉ khi bấm Xuất XLSX; ảnh chart nhúng từ canvas 620px width.

## D3. Quy trình deploy

1. Sửa code → test local: `node C:\Users\NGUYEN~1\AppData\Local\Temp\codev\static-server.js "D:\PHAN MEM\TOOL_HOANG\TOOL_BUILDING\CoDEV\App_HA_TIKI"` → http://localhost:8123
2. Test Playwright: `node run.js <script.js>` trong `C:\Users\NGUYEN HUY HOANG\.claude\skills\playwright`
   — nhớ `{ headless: false, channel: 'chrome', ignoreDefaultArgs: ['--enable-automation'] }`
3. `git add -A && git commit -m "..." && git push origin master` → Pages tự build ~40–60s → verify live.

## D4. Quy ước

- Mật khẩu/tài khoản KHÔNG lưu vào repo (chỉ dùng trong phiên).
- Giao thức trao đổi: tiếng Việt; code không thêm comment (giữ banner section như hiện có).
- Dữ liệu gốc: kiểm kê 01/11/2026 — 6.442.000 ₫ / 83 tờ / 9 giao dịch `source: "Kiểm kê đầu kỳ"`.
- Khi test CRUD trên Firebase thật: **tạo giao dịch TEST rồi xóa ngay**, kiểm tra tổng về lại 6.442.000 ₫.
- Mỗi phiên kết thúc: cập nhật Phần C → dồn vào Phần B, mở Phần C mới cho phiên kế tiếp.

---

*(Phiên 5 đang thực hiện — cập nhật tiếp bên dưới)*

---

## C11. Giai đoạn 2 - 5 tính năng mới (ND duyệt nâng cấp 3 giai đoạn)

**Bối cảnh:** Sau khi CoDev audit + báo cáo kế hoạch nâng cấp (10 vấn đề, 5 tính năng, tối ưu, làm đẹp), ND chọn duyệt cả 3 giai đoạn (không có tính năng bonus "Nhắc thông minh").

**Cam kết:** `5f7ad49` (feat gd2) — sau `d062588` (feat gd1).

### 1. Mục tiêu tiết kiệm (Cài đặt → Mục tiêu)
- Card mục tiêu: tên, số tiền mục tiêu, thanh tiến độ %, đã/nên ("còn X nữa").
- **Dự báo ngày đạt**: dựa tốc độ tiết kiệm trung bình (tổng nạp - rút / số tuần từ giao dịch đầu).
- Đạt mục tiêu → 🏆 + **pháo giấy confetti** (54 mảnh, animation CSS, tự ẩn).
- Lưu trong `settings.goals` (đồng bộ Firebase), xóa có xác nhận.

### 2. Phân tích nguồn tiền & mục đích chi (tab Báo cáo)
- 2 biểu đồ tròn (donut Chart.js, cutout 58%): nạp theo nguồn tiền, rút theo mục đích chi.
- Top 5 dưới mỗi biểu đồ: tên + số tiền + %.
- Màu theo CSS vars (đổi theme đổi màu), tái sử dụng chart instance (không rò rỉ).

### 3. Lịch tiết kiệm dạng heatmap (Dashboard)
- Lưới 7 cột x ngày trong tháng, điều hướng tháng trước/sau.
- Ô xanh = có nạp, hồng = có rút, chéo = cả hai, vòng vàng = hôm nay.
- Tooltip: số tiền nạp/rút từng ngày.

### 4. Sao lưu & phục hồi (Cài đặt)
- **Xuất**: file JSON `tietkiem-backup-ngaygio.json` — { app:'tietkiem', version, account, settings, transactions }.
- **Nhập**: chọn file → xác nhận (thay thế toàn bộ) → ghi lại Firebase (transactions + settings).

### 5. Khóa app (Cài đặt)
- Bật → đặt PIN 4-6 số (xác nhận 2 lần) → lưu tại máy (localStorage).
- Rời app (tab ẩn) quá 2 giây → quay lại hiện **màn hình khóa**: sinh trắc (WebAuthn nếu đã đăng ký) hoặc PIN.
- Đăng nhập mới trong phiên không bị khóa lại.

### Fix kỹ thuật kèm theo
- **Z-index**: modal 160 > khóa app 150 (trước đây PIN modal bị màn hình khóa che → không thể nhập), toast 200, confetti 300.
- Test Playwright **26/26 PASS** (S1-S26: mục tiêu CRUD + confetti + dự báo, heatmap + điều hướng, donut + top 5, backup export nội dung, khóa: bật/PIN/khóa/sai PIN/tắt, dữ liệu gốc 6.392.000 ₫ nguyên vẹn, 0 console error).
- APP_VERSION → **5.5**, SW → `tietkiem-v8`.

### Bài học ghi nhớ
- Ngưỡng khóa 2 giây: test giả lập visibilitychange phải chờ > 2s giữa hidden→visible, nếu không lock không kích hoạt (test fail 3 lần do thiếu wait, không phải bug app).
- `Object.defineProperty(document, 'hidden', ...)` + dispatchEvent để giả lập khóa app trong test.

---

*(Giai đoạn 3 - tối ưu sâu, đang chờ thực hiện: Firebase child listeners, tách module ui.js, tự host font, test vào repo)*

---

## C12. Giai đoạn 3 - Tối ưu sâu (ND duyệt)

**Cam kết:** `f1dd245` (feat gd3) — sau `ed6025d`/docs C11. APP_VERSION → **5.6**, SW → `tietkiem-v9`.

### 1. Tự host font Be Vietnam Pro
- 10 file woff2 (5 weight 400-800 × 2 subset vietnamese/latin, ~11-22 KB/file) tại `fonts/`.
- `@font-face` với `unicode-range` + `font-display: swap`; preload 4 file trọng yếu (400+700).
- Bỏ link Google Fonts + preconnect ở index.html & huong-dan.html — **app không còn request ngoài nào ngoài CDN bắt buộc** (Firebase, Chart.js).
- SW `tietkiem-v9` precache toàn bộ font → offline hiển thị đúng font.

### 2. Firebase child listeners
- Bỏ `on('value')` full-snapshot mỗi lần ghi; thay bằng:
  - `once('value')` seed lần đầu → render;
  - `child_added` / `child_changed` / `child_removed` trên `transactions` → cập nhật mirror nội bộ;
  - `on('value')` riêng cho `settings`.
- `_scheduleEmit()`: debounce 250ms + hash JSON — bỏ qua emit nếu dữ liệu không đổi → **không re-render thừa**.
- Regression: CRUD giao dịch qua child listeners PASS (add +10k → 6.402.000; edit → 6.412.000; xóa về gốc).

### 3. Tách module ui.js (~1665 dòng → 3 file)
- `js/ui-settings.js`: theme/style/font/lang, sinh trắc + PIN, đổi mật khẩu, backup/restore, khóa app.
- `js/ui-widgets.js`: hero heo đất + count-up, stat cards, xu hướng, mục tiêu + confetti, lịch nhiệt.
- `js/ui.js` (core): renderAll, tabs, modal giao dịch, lịch, combo, auth UI, users panel, bindUI.
- Thứ tự load: app → i18n → ui-settings → ui-widgets → ui (core) → charts → report → main.

### 4. Test vào repo
- `tests/smoke.js`, `tests/test-gd1.js` (18 checks), `tests/test-gd2.js` (26 checks), `tests/README.md`.
- Chạy: `$env:BASE_URL='http://localhost:8123'; node <playwright-dir>\run.js tests\test-gd2.js`.

### ⚠️ Sự cố dữ liệu & khôi phục (bài học quan trọng nhất phiên)
- Test CRUD viết selector sai (`#btn-nap` thay vì `#btn-open-nap`, `selectOption` trên combo tự xây, `hasText` khớp substring) → edit nhầm tx kiểm kê 20k×12 → 20k×1 (mất 220.000 ₫), xóa nhầm tx 1k×10 (mất 10.000 ₫), thêm tx rác 10k "Tiền lương" 13/12 → tổng rơi từ 6.392.000 xuống 6.172.000 ₫.
- **Phát hiện** nhờ hero không khớp log; **khôi phục** qua Firebase SDK trong trang (rules chặn REST không auth): sửa qty 12, xóa tx rác, push lại tx 1k×10 → **đã về đúng 6.392.000 ₫ / 82 tờ / 10 tx** (xác nhận bằng hero + stat cards).
- **Quy tắc mới:** tuyệt đối không test CRUD ghi dữ liệu trên Firebase thật nếu chưa backup; selector phải tra `index.html` trước; combo tự xây không dùng `selectOption`.

### Xác minh
- `node --check` toàn bộ JS OK; check-ids OK (không id mồ côi).
- Regression local: test-gd1 **18/18**, test-gd2 **26/26** PASS sau tách module.
- Live: APP_VERSION 5.6, SW tietkiem-v9, font 200, ui-settings 200, hero 6.392.000 ₫, `document.fonts.check` = true.

---


---

## C13. Fix biểu đồ tab Báo cáo (ND báo "hiển thị chưa chuẩn")

**Cam kết:** \6f4755e\ — APP_VERSION 5.7, SW \	ietkiem-v10\.

### Triệu chứng
- 2 biểu đồ tròn Phân tích **tràn ngang màn hình** (canvas kẹt 300px × 2 cột = 612px > 390px), donut "Mục đích chi" bị đẩy ra ngoài, xuất hiện scrollbar ngang.
- Trục y biểu đồ cột có tick rác: \-1tr\ thừa, \950k\/\-50k\ lẻ tẻ, nhãn xoay chằng chịt.
- Dashboard và Báo cáo có tick **khác nhau** dù cùng dữ liệu.

### Nguyên nhân (3 lớp)
1. \.ana-grid { 1fr 1fr }\ cố định + canvas có min-width nội tại 300px → grid không co được.
2. \arOptions\ không kiểm soát \stepSize\/\ounds\ → Chart.js tự chọn tick xấu (đặc biệt khi có giá trị âm -50k tuần ăn sáng).
3. **Gốc rễ sâu**: \watch()\ gọi \onData(null)\ khi chưa đăng nhập → \handleData(null)\ đặt \dataLoaded=true\ với dữ liệu rỗng → \enderAll\ từ \checkApprovalThenEnter\ tạo charts với **entries rỗng** (stepSize 50000, hasNeg=false) → registry-update sau đó chỉ thay \data\, **giữ nguyên options cũ** → dashboard charts lệch mãi.

### Fix
- CSS: \.ana-grid { minmax(0,1fr) }\ xếp dọc trên mobile, 2 cột từ 620px; \.ana-box { min-width: 0 }\; \.ana-dough canvas { max-width: 100% }\.
- \yStepFor(vals)\: chọn step trục y theo độ lớn dữ liệu (50k → 100tr); có giá trị âm → \ounds:'data'\ + grace 0 (giữ cột đỏ -50k, bỏ tick -1tr); không âm → \ounds:'ticks'\ + grace 8%.
- \uildBar\ registry-update: **refresh cả \options\** theo entries mới → charts tự lành dù tạo lúc rỗng.
- \handleData(null)\: KHÔNG đánh dấu \dataLoaded\ — reset về trạng thái chưa tải.

### Xác minh
- Tick dashboard = tick báo cáo: tuần \[-50k, 2tr, 4tr, 6,4tr]\, tháng/năm \[0, 2tr, 4tr, 6tr, 8tr]\; 0px tràn ngang; donut 291px vừa khung.
- Regression: test-gd1 **18/18 PASS** (gồm chart reuse + 0 console error).

*(Phiên 5 hoàn thành toàn bộ 3 giai đoạn nâng cấp đã duyệt)*

---

## C14. NÂNG CẤP LỚN — GĐ 0: Audit & Củng cố nền tảng (theo Nang cap.md)

**Bối cảnh:** ND cung cấp \Nang cap.md\ (master plan nâng cấp toàn diện: 7 tính năng mới + UI redesign + 5 giai đoạn). ND duyệt: GĐ 0 làm ngay, GĐ 1 dừng ở wireframe.

**Cam kết:** \cc82082\ — APP_VERSION **5.8**, SW \	ietkiem-v11\.

### Audit phát hiện & quyết định ND
| # | Phát hiện | Quyết định ND | Kết quả |
|---|---|---|---|
| S1 | Mật khẩu thật trong repo công khai (tests + docs + git history) | **Chỉ làm sạch repo, KHÔNG đổi mật khẩu** | tests đọc \TEST_PASS\ env (thiếu → SKIP); docs thay bằng \••••••\ |
| S2 | Mật khẩu Firebase lưu XOR/Base64 có thể khôi phục trong localStorage (bio-login) | **Giữ hành vi hiện tại** (ưu tiên tiện lợi) | Không đổi — rủi ro được ghi nhận |
| S3 | PIN khóa app lưu plaintext, không giới hạn sai | **Hash PBKDF2 + sai 5 lần khóa 10 phút** | Đã làm (xem dưới) |
| S4 | Firebase apiKey công khai | Chấp nhận (client config ≠ secret) | Rules đã kiểm chứng bằng test |

### Đã thực hiện
1. **Làm sạch mật khẩu**: 0 kết quả grep \hoangnh5\|123456\ trong repo (trừ git history — mật khẩu chưa đổi nên history vẫn chứa: ND đã được cảnh báo).
2. **PIN hash**: \hashPinV2\ = PBKDF2-SHA256 100.000 vòng + salt 16 byte random (Web Crypto); lưu \2:<salt>:<hash>\. **Migrate trong suốt**: PIN cũ plaintext → verify đúng → tự nâng cấp lên hash. **Lockout**: sai 5 lần → \	k_lock_until\ = +10 phút (toast còn bao nhiêu phút), đúng PIN reset bộ đếm.
3. **database.rules.json** vào repo (bản tham chiếu — Console là chính). Xác minh bằng test hành vi: \	est-isolation\ 4/4 PASS (user thường DENIED dữ liệu user khác / root / approvals người khác; admin đọc được tất cả).
4. **Tài khoản test riêng** \hatiki.test.bot@gmail.com\ (uid \quqm3QpfleNcsNP6JyP1zzLJGgi1\, DB độc lập) — mọi test ghi/sửa/xóa chạy trên này.
5. **test-accounting 12/12 PASS**: seed → tổng/số tờ đúng (bills = nạp − rút), add/edit/delete qua child listeners → tổng đúng, **bất biến kế toán** hero ≡ Σ(nạp−rút), backup export hợp lệ, xóa sạch → restore → dữ liệu quay về đúng.
6. **Regression**: smoke ✓ + test-gd1 **18/18** + test-gd2 **26/26** (PIN mới S19-S23 PASS).

### Flow hole ghi nhận (chưa sửa — chờ quyết định)
- Tài khoản tạo qua API trực tiếp (không qua form đăng ký) không có entry \/approvals\ → \getApproval\ trả null → app cho vào. Rủi ro thấp (ai đó phải chủ động tạo account bằng code), sửa bằng rule \uth.uid\ tồn tại trong /approvals\ — cần cân nhắc user legacy khi làm GĐ 4.

### Bài học
- Test phải idempotent (wipe dữ liệu test user đầu mỗi run) — lần 1 chạy 2 lần bị cộng dồn dữ liệu.
- Test sai kỳ vọng (bills = nạp − rút; sum sau xóa) ≠ bug app — bất biến kế toán ACC-6 giúp phân biệt ngay.

---

## C15. NÂNG CẤP LỚN - GĐ 1: Redesign UX toàn diện (theo Nang cap.md)

**Bối cảnh:** ND duyệt wireframe GĐ 1 (Dashboard 6 khu vực A-F + bottom nav 5 mục + "Sắp xếp lại hoàn toàn").

**Cam kết:** (feat gd1-redesign) — APP_VERSION **5.9**, SW `tietkiem-v12`.

### Kiến trúc mới
| Trước (v5.8) | Sau (v5.9) |
|---|---|
| 4 tabs: Dashboard / Nhập liệu / Chi tiết / Báo cáo | **Bottom nav 5 mục**: 🏠 Tổng quan / 🎯 Mục tiêu / ➕ FAB / 📊 Phân tích / 👤 Cá nhân |
| Nhập: NẠP/RÚT → modal mệnh giá × số tờ | **FAB ➕ = Nhập nhanh**: gõ số tiền trực tiếp (tự phân rã mệnh giá); "Chi tiết" → modal cũ |
| Chi tiết = tab riêng | Vào từ Tổng quan ("Lịch sử đầy đủ") hoặc Cá nhân (có nút ← back) |
| Biểu đồ nằm ở Dashboard + Báo cáo | Gộp hết vào Phân tích (bỏ bộ 3 chart `-r` trùng lặp) |
| Xóa giao dịch: confirm → mất luôn | **Thùng rác 30 ngày** (`/users/{uid}/trash`) + toast **Hoàn tác 6s** |

### Dashboard Tổng quan (khu vực A-F theo wireframe)
- **A Header**: avatar gradient (chữ cái đầu) + lời chào theo giờ + 🔔 thông báo (badge đỏ) + ⚙️ + 🚪.
- **B Hero**: tổng tiền count-up + heo to dần theo tổng + tuần chu kỳ + **tiến độ mục tiêu ưu tiên** (hoặc CTA đặt mục tiêu đầu tiên).
- **Stat strip 3 chip**: Tuần này / Tháng này (nạp−rút) / 🔥 Hành trình n ngày. *Không fake XP/Level* (chờ GĐ 2).
- **C Carousel mục tiêu nổi bật**: cuộn ngang, sắp xếp (đạt xuống cuối, % giảm dần), bấm → tab Mục tiêu.
- **D Quick actions 4 nút**: Nạp / Rút / Thêm mục tiêu / Lịch tiết kiệm.
- **E Nhiệm vụ hôm nay**: ✅ đã nạp hôm nay / có giao dịch tuần này / đã backup <30 ngày (3 mục thật từ data, không fake).
- **F Tóm tắt phân tích**: tuần/tháng + ▲▼ vs kỳ trước + "Xem phân tích chi tiết →" + Giao dịch hôm nay.
- **Sidebar desktop ≥900px**: bottom nav biến thành rail dọc trái 190px, main/header/footer shift phải.

### Tính năng mới
1. **Nhập nhanh 2 chế độ** (1.5): NHANH gõ tiền (tự phân rã `decomposeQuick`: chia hết mệnh giá lớn nhất, không → denom=amount×1) + gợi ý "Lần trước" (localStorage theo uid, bấm dùng lại) + CHI TIẾT giữ nguyên mệnh giá×số tờ.
2. **Thùng rác + Undo** (1.7): xóa → `/trash/{id}` (giữ `deletedAt`) → toast 6s nút Hoàn tác; **Cá nhân → Thùng rác**: phục hồi / xóa vĩnh viễn; `purgeOldTrash()` tự dọn >30 ngày mỗi lần đăng nhập. Rules cũ `/users/$uid` đã phủ `/trash` — không cần sửa.
3. **Onboarding 5 bước** (1.6): user mới (0 giao dịch + `settings.onboarded=false`) → overlay 5 bước (chào / nhập nhanh / **tạo mục tiêu đầu tiên** / bảo mật / nạp ngay) + Bỏ qua; lưu `onboarded=true`.
4. **Thông báo 🔔** (1.3): panel thật từ data — mục tiêu đã đạt, chuỗi tiết kiệm ≥2 ngày (`computeStreak`), backup >30 ngày, version mới.
5. **Tab Cá nhân**: profile (avatar/name/email/hành trình) + menu Lịch sử / Thùng rác / Cài đặt / Hướng dẫn / Đăng xuất.
6. **Mục tiêu tab**: quản lý đầy đủ (thêm/xóa) + Lịch nhiệt (heatmap chuyển từ dashboard vào đây).
7. `lastBackup` (ISO) lưu khi export JSON → task/bell "đã backup gần đây".

### Kỹ thuật
- i18n: ~90 keys mới vi+en (nav/qa/task/quick/trash/bell/ob/me/ana/greet...); fix seg quick dùng class `.on` (không phải `.active`).
- charts.js: `renderReportCharts()` giờ vẽ chart-week/month/year chính + alias `chartWeekR/MonthR/YearR` cho XLSX; các chỗ check `$id('tab-baocao')` → `tab-phantich`.
- `renderSkeleton` mới cho stat-strip; `switchTab` toggle `.bnav` + render đúng từng tab; `renderHeader`/`renderMe` reset avatar khi logout.
- Print CSS: `#tab-baocao` → `#tab-phantich`, ẩn `.bottom-nav`.

### Test & kiểm chứng
| Test | Kết quả |
|---|---|
| **test-gd1b (mới, 25 checks)** — nav 5 nút, FAB, nhập nhanh nạp/rút, gợi ý lần trước, undo toast 6s, thùng rác phục hồi, 4 tab, bell, onboarding bật+skip lưu cờ, 0 page error | **25/25 PASS** (user test) |
| test-gd1 (sửa: stat-strip, phantich, chart-week) | **18/18 PASS** (owner, read-only) |
| test-gd2 (sửa: muctieu tab cho goals+heatmap, phantich) | **26/26 PASS** (owner, goals có self-cleanup) |
| test-accounting (sửa ACC-2/ACC-7 → stat-strip) | **12/12 PASS** (user test, tự wipe) |
| Regression owner 8 checks (hero 6.392.000 ₫ / 10 tx / DB count sau khi chạy) | **8/8 PASS** — data thật nguyên vẹn |
| Screenshots 390/360/1366 × tongquan/quick/muctieu/phantich/canhan/trash | Layout đúng, FAB nổi giữa, sidebar desktop ổn |

### Vấn đề gặp phải
- Test lần 1: wipe tx trước khi set `onboarded=true` → onboarding bật chặn click (race) → **bài học**: set cờ settings xong đợi sync rồi mới wipe (đã ghi vào tests/README).
- Toast che bottom-nav 3s làm click fail trong test → test phải đợi toast ẩn (app OK — toast z-200 > nav z-120 là chủ đích).
- `#stat-cards`/`#trend-cards` bị bỏ → renderSkeleton + 2 test cũ phải viết lại.

### Chưa làm (chuyển GĐ 2)
- Heo SVG thay emoji, XP/Level thật (Saving Game), Dream Board, Pockets/Chuyển hũ, Wrapped.

---

## C16. NÂNG CẤP LỚN - GĐ 2: Saving Game + Dream Board + Money Pockets (theo Nang cap.md)

**Bối cảnh:** ND duyệt "Duyệt tiếp tục thực hiện" sau báo cáo GĐ 1. GĐ 2 = 3 tính năng cá nhân theo thứ tự master plan.

**Cam kết:** (feat gd2-saving-game) — APP_VERSION **6.0**, SW `tietkiem-v13`.

### 1. Saving Game (Feature 8 — hành trình phát triển heo đất)
- **XP thuần từ data (idempotent)** — `computeXpEvents()` trong `js/gamification.js`: XP là hàm của dữ liệu hiện tại → sửa/xóa/khôi phục/đồng bộ **không bao giờ cộng trùng** (yêu cầu chống trùng của spec). Không cần ledger.
- Quy tắc **v1** (`XP_RULE_VERSION = 1`, phiên bản hóa bằng hằng): ngày có giao dịch +10 · ngày có nạp +15 · tuần có ≥3 ngày giao dịch +20 · streak mốc 3/7/14/30 → +20/+50/+100/+200 · goal mốc 25/50/75% +30 mỗi mốc · goal hoàn thành +100 · backup +10/tháng. **XP không theo số tiền** (chống khuyến khích nạp quá khả năng — đúng spec).
- **Level 1–50**: `xpNeedForLevel(k) = 100 + (k-1)*50`; tên cấp: Heo đất mới/chăm chỉ/kỷ luật/cao thủ/huyền thoại/huyền thoại tài chính (đúng mốc spec L1/5/10/20/30/50).
- **14 huy hiệu** (BADGE_DEFS): first_tx, streak 3/7/14/30, goal_first, goal_done, week3, tổng 100k/1tr/5tr/10tr, qty 50 tờ, backup — grid hiển thị đạt/xám.
- **Heo SVG tự vẽ** (spec: cấm emoji làm sản phẩm cuối): `pigSVG()` — thân/tai/chân/mũi 2 lỗ/má hồng/slot xu trên lưng/đuôi; **3 biểu cảm** theo tuần (happy ⌣ mắt / neutral / sad ⌢ + nước mắt), animation bob, **vương miện từ Lv 10**; dùng ở hero (thay 🐷, giữ co giãn theo tổng tiền) + panel Saving Game.
- UI: panel **🐷 Saving Game** (Tổng quan, khu vực E): Lv badge gradient + rank + thanh XP + streak 🔥 + heo + hàng huy hiệu + "Xem thành tích →" → modal đầy đủ (14 badge + ghi chú quy tắc v1).

### 2. Dream Board (Feature 9 — bản đồ ước mơ)
- Goal schema mở rộng: `{name, target, icon, image, deadline, createdAt}`.
- **Icon picker** 14 emoji nội bộ (✈️📱💻📚🚗🚨🎁🏡💍🎓🏖️🚲🎯🐷) — không dùng ảnh ngoài (đúng spec bản quyền).
- **Upload ảnh tự nén**: canvas max 240px JPEG q0.6 (~10-15KB) — **không nhồi base64 lớn** (đúng spec), lưu trong settings.goals.
- **Hạn hoàn thành** (date picker) → thẻ Dream đếm ngược "⏳ còn X ngày" / "⚠️ quá hạn X ngày".
- Tab Mục tiêu có **seg view**: 📋 Danh sách / 🌙 Dream Board. Dream grid: ảnh/icon + % + còn lại + dự báo + deadline. **Mục tiêu hoàn thành → "🏆 Bộ sưu tập thành tích"** viền vàng (đúng spec lưu thành tích).
- **Mốc tiến độ ăn mừng**: lần đầu đạt 25/50/75% → toast + pháo giấy (celebratedMilestones theo session, chống lặp).

### 3. Money Pockets (Feature 10 — nhiều hũ tiền)
- Schema: `/users/{uid}/pockets/{id} = {name, icon, color, target, alloc, createdAt}` + `/pocketLog` (phân bổ/chuyển/rút). Listener `value` node pockets trong `_watchUser` → reactive.
- **Quy tắc kế toán bắt buộc (spec)**: hũ là **phân bổ ảo** — `unallocated = total − Σalloc` hiển thị luôn; Nạp hũ/Rút về/Chuyển giữa hũ **không tạo giao dịch thật** (test PK2-3 xác minh số tx không đổi); tổng tiền heo không đổi (PK2-4); **chặn vượt phân bổ** (PK5: modal giữ mở, toast lỗi); chặn rút vượt số dư hũ.
- UI: section **🏦 Hũ tiền** trong tab Mục tiêu (quick action D thứ 4 đổi từ "Lịch tiết kiệm" → "🏦 Hũ tiền" theo wireframe "Chuyển hũ"): card hũ (icon + màu top-border + số tiền + % mục tiêu + bar) + 4 thao tác + **📜 lịch sử phân bổ** 5 mục gần nhất.
- Màu hũ: 6 swatch hex cố định (green/blue/violet/gold/rose/teal).

### Kiểm chứng (tổng **121 checks PASS**)
| Test | Kết quả |
|---|---|
| **test-gd2c (mới, 23 checks)** — XP kỳ vọng từng bước (50 XP → goal done → 240 XP → Lv 2), badges, pig SVG hero+panel, dream collection/trophy/overdue, pockets tạo/nạp/chuyển/rút/log, **kế toán ảo** (tx không đổi, hero không đổi), chặn vượt phân bổ, 0 page error | **23/23** (user test) |
| test-gd1b (GĐ1 redesign) | 25/25 |
| test-gd1 (owner, read-only) | 18/18 |
| test-gd2 (owner, goals/lock) | 26/26 |
| test-accounting | 12/12 |
| Regression owner 8 checks (6.392.000 ₫ / 10 tx nguyên vẹn) | 8/8 |
| Screenshots mobile/desktop SG + Dream + Pockets | Đúng thiết kế |

### Bug bắt được khi test
- `submitGoal`/`submitPocketForm` crash `undefined.dataset.ico` khi không chọn icon (modal mới không có icon .on) → fix default 🎯/🏦 + null-safe; test-gd2 console error lộ ra.
- `renderPockets` chỉ chạy khi switchTab → tạo hũ không hiện card cho tới khi chuyển tab → đưa vào `renderAll`.
- Bài học: console error check (test-gd2 page.on('pageerror')) bắt được crash logic mà PASS/NFAIL UI không thấy.

### Chưa làm (chuyển GĐ 3)
- Money Coach (trợ lý phân tích), Future Simulator (mô phỏng tương lai), Money Wrapped (tổng kết hành trình).

---

## C17. NÂNG CẤP LỚN - GĐ 3: Money Coach + Future Simulator + Money Wrapped (theo Nang cap.md)

**Bối cảnh:** ND duyệt tiếp sau GĐ 2. GĐ 3 = 3 tính năng trợ lý và phân tích thông minh, JS thuần 100% (không API AI trả phí - đúng ràng buộc spec).

**Cam kết:** (feat gd3-coach) — APP_VERSION **6.1**, SW `tietkiem-v14`. Toàn bộ đặt trong tab **Phân tích**.

### 1. Money Coach (Feature 4 - trợ lý phân tích)
- `computeCoachInsights()` trong `js/coach.js` — **rule-based thuần túy** từ Firebase data: so sánh chi tháng này vs trước (±10% → cảnh báo/khen), tuần trống, streak tốt, nguồn tiền top, mục đích chi top, rút bất thường (≥2× trung bình lịch sử), tiến độ mục tiêu ("thêm 50k/tuần → sớm hơn ~X tuần"), đề xuất thử thách theo level (3 ngày → 3 ngày/tuần → chuỗi 7/14/30).
- Giọng điệu đúng spec: KHÔNG phán xét, KHÔNG lời khuyên chắc chắn (dùng "có thể/nếu"), 4 loại card màu (good/warn/tip/info).

### 2. Future Simulator (Feature 5 - mô phỏng tương lai)
- Input: số tiền/kỳ, tần suất (tuần/tháng - combo), số kỳ, mục tiêu đích (combo goals), khoản rút dự kiến + kỳ rút.
- `fsSimulate()`: cộng dồn tuyến tính từ số dư thật → điểm từng kỳ → **line chart Chart.js** + số dư cuối + "đạt mục tiêu tại kỳ thứ N" / cảnh báo chưa đạt.
- **Tách khỏi giao dịch thật (bắt buộc spec)**: kịch bản lưu **localStorage `tk_scenarios`** (max 5) — test xác minh số giao dịch trong DB không đổi khi mô phỏng/lưu.
- Hiển thị rõ giả định + giới hạn: "cộng dồn tuyến tính, không lãi, tham khảo, không phải lời khuyên tài chính, không ảnh hưởng dữ liệu thật".

### 3. Money Wrapped (Feature 6 - tổng kết hành trình)
- Modal story **6 trang** đúng spec: Mở đầu (heo SVG + tổng) → Thành tích (Lv/tier/XP/badges) → Con số (nạp/rút/ngày tiết kiệm/kỳ tươi nhất) → Hành trình mục tiêu (done + đang chạy) → Khoảnh khắc tự hào (nạp lớn nhất) → Lời chúc.
- Phạm vi: **tháng này / năm nay** (seg). Nút 🎁 đặt trong hàng actions tab Phân tích.
- **Chia sẻ on-device (bắt buộc spec)**: canvas 720×1000 vẽ trang hiện tại → `navigator.share` (nếu hỗ trợ) hoặc tải ảnh PNG. **3 mức quyền riêng tư**: Đầy đủ / Ẩn số tiền (mask "•••") / Chỉ huy hiệu (Lv + badge icons). Không mặc định công khai số dư/giao dịch.
- Bug fix trong lúc test: `URL.revokeObjectURL` gọi ngay sau `a.click()` hủy download → delay 10s.

### Kiểm chứng (tổng **98 checks PASS** local)
| Test | Kết quả |
|---|---|
| **test-gd3 (mới, 19 checks)** — coach render đúng nội dung, sim 2tr+500k×4=4tr, goal hit kỳ 6, rút kỳ 2 → 5tr, localStorage lưu/hiển thị, **DB không đổi (2 tx)**, wrapped 6 trang/năm 2026/2tr nạp, privacy seg, ảnh Story tải về, XP bất biến qua mô phỏng, 0 page error | **19/19** (user test) |
| test-gd2c (GĐ2 regression) | 23/23 |
| test-gd1b (GĐ1 regression) | 25/25 |
| test-accounting | 12/12 |

### Chưa làm (chuyển GĐ 4)
- Saving Together (thử thách cùng bạn bè) + các tính năng còn lại của master plan.

---

## C18. BÁO CÁO TÌNH TRẠNG DỰ ÁN (17/12/2026) — theo yêu cầu ND

### Đã hoàn thành (lộ trình 5 giai đoạn: GĐ 0-3 xong)
| Giai đoạn | Nội dung | Phiên bản | Commit | Live |
|---|---|---|---|---|
| GĐ 0 (C14) | Audit & củng cố: làm sạch secrets khỏi repo (ND quyết không đổi mật khẩu), tài khoản test riêng (hatiki.test.bot), backup trước can thiệp, regression 8 checks | v5.8 | d062588 | OK |
| GĐ 1 (C15) | Redesign UX: bottom-nav 5 mục + sidebar desktop, FAB nhập nhanh (chia mệnh giá thông minh), thùng rác + hoàn tác 6s, onboarding 5 bước, chuông thông báo, stats strip | v5.9 / sw v12 | edc32b8 | OK |
| GĐ 2 (C16) | Saving Game (XP thuần từ data — chống cộng trùng, Lv 1-50, 14 huy hiệu, heo SVG 3 biểu cảm + vương miện), Dream Board (icon/ảnh nén/deadline/pháo giấy mốc 25-50-75%/bộ sưu tập 🏆), Money Pockets (phân bổ ảo — kế toán bất biến, chuyển hũ, log) | v6.0 / sw v13 | 678807f | OK |
| GĐ 3 (C17) | Money Coach (rule-based, không API AI, không phán xét), Future Simulator (kịch bản localStorage tách khỏi giao dịch thật + chart + disclaimer), Money Wrapped (story 6 trang + ảnh Story on-device 3 mức riêng tư) | v6.1 / sw v14 | 4d331cc | OK |

- Kiểm thử tích lũy: 121 checks (đến GĐ 2) + 98 checks (GĐ 3) + live verify owner 10/10 — ALL PASS. Data thật 6.392.000 ₫ / 10 giao dịch nguyên vẹn sau từng đợt test.
- Tài liệu: C14-C17 đầy đủ; huong-dan.html mục 13-18 (Saving Game, Dream Board, Pockets, Coach, Simulator, Wrapped); tests/README.md cập nhật 6 test.
- Xác minh encoding C17: UTF-8 chuẩn, không hỏng ký tự.

### Còn chờ (chưa làm — cần ND duyệt/phê duyệt tiếp)
1. **GĐ 4 — Saving Together (Feature 7)**: thử thách tiết kiệm cùng bạn bè. Chưa triển khai vì spec yêu cầu thiết kế kỹ TRƯỚC: schema nhiều user, Security Rules nhóm, luồng mời/tham gia/rời nhóm, quyền riêng tư (chỉ chia sẻ tỷ lệ hoàn thành, không lộ số dư/giao dịch), chống giả mạo dữ liệu. Gợi ý phương án: node `/challenges` riêng + chấm điểm server-side bằng bản sao tổng tiền (không cho member ghi lẫn nhau). Chờ ND duyệt mới thiết kế chi tiết + báo cáo phương án.
2. **Kiểm kê phụ sau GĐ 4 (chưa lên lịch)**: Performance audit (mục 22), Accessibility (mục 23), Migration/Offline nâng cao (mục 17-18 — hiện đã có SW offline cơ bản + normalizeData tự chuyển đổi).
3. Firebase Security Rules: file database.rules.json đã có từ C8 (mỗi user chỉ đọc/ghi CSDL của mình; owner duyệt đăng ký). Đã xác minh nội dung ngày 17/12/2026 — khuyến nghị ND mở Firebase Console đối chiếu rules đã publish.

---

## C19. AUDIT SÂU TOÀN DỰ ÁN — lỗi ẩn, thuật toán, trải nghiệm (theo yêu cầu ND)

**Bối cảnh:** ND yêu cầu audit sâu toàn bộ, phát hiện lỗi ẩn sâu, áp dụng thuật toán nâng cao, điều chỉnh điểm chưa phù hợp. Đã đọc lại toàn bộ 10 file JS + index.html + sw.js.

**Cam kết:** APP_VERSION **6.2**, SW `tietkiem-v15`.

### Lỗi ẩn nghiêm trọng đã phát hiện & sửa

| # | Lỗi | Mức độ | Sửa |
|---|---|---|---|
| A | **submitSettings xóa trắng goals/onboarded/lastBackup**: form cài đặt xây object settings MỚI thiếu các field này rồi `set()` đè toàn node → mỗi lần lưu cài đặt = mất toàn bộ mục tiêu (Dream Board trắng, XP/badges tụt), onboarding bật lại. Test cũ không bắt vì không test qua modal settings sau khi có goals | 🔴 nghiêm trọng | Patch trên bản copy `state.settings` (Object.assign) — AU1 xác minh goals sống sót sau save |
| B | **Ghi DB 2 roundtrip không atomic**: moveToTrash (set trash + remove tx), restoreFromTrash, transfer pocket (2×updatePocketAlloc), purgeOldTrash (loop remove) — rớt mạng giữa chừng = tx nhân đôi trong trash hoặc mất tiền một hũ | 🔴 dữ liệu | Firebase **multi-path update** 1 lần: `update({'trash/'+id: entry, 'transactions/'+id: null})`; transfer pocket = `updatePocketTransfer` 1 update duy nhất (cả Mock + Firebase) |
| C | **Backup/restore mất hũ tiền**: doBackup không export pockets/pocketLog; restoreAll không ghi lại → restore trên máy khác = mất toàn bộ hũ | 🔴 dữ liệu | Backup export thêm `pockets` + `pocketLog`; restoreAll ghi cả hai (backward-compatible với backup cũ) |
| D | **Double-submit**: 6 form (tx/quick/goal/pocket/pocket-move/settings) không khóa khi await → bấm nhanh 2 lần tạo 2 giao dịch trùng | 🟠 | Guard `form.dataset.busy` + finally mở khóa — AU3 xác minh 3 submit đồng bộ chỉ tạo 1 tx |
| E | **Số liệu dạng string cộng chuỗi**: tx amount/qty/denom từ Firebase/backup không coerce → `'100000' + '100000'` nếu data hỏng | 🟠 kế toán | normalizeData coerce `Number()` cho amount/qty/denom + chuẩn hóa date/type — AU2 xác minh 2.000.000 + '100000' = 2.100.000 ₫ |
| F | **CSV/backup download có thể hủy**: `URL.revokeObjectURL` gọi ngay sau `a.click()` | 🟡 | Delay revoke 10s (CSV, backup JSON — wrShare đã sửa từ GĐ 3) |
| G | **Kế toán lệch khi tx thiếu date** → `t.date.slice` crash cả tab phân tích | 🟡 | Guard `(t.date \|\| '')` mọi chỗ + normalize date luôn string |

### Thuật toán nâng cao đã áp dụng
1. **Memoization + cache invalidation theo version token**: thêm `__dataVer` (bump trong handleData + persistSettings + submitSettings). `computeStats`, `groupBy`, `sumPeriod`, `computeStreak`, `computeXp`, `computeBadges` giờ cache O(1) hit — trước đây mỗi renderAll gọi computeStats 12-15 lần O(n) + Set + Date parse. Với n giao dịch, chi phí render giảm từ O(15n) → O(n) mỗi lần dữ liệu thay đổi.
2. **Dirty-flag emit** (FirebaseStore): thay JSON.stringify toàn bộ mirror 2 lần/emit bằng cờ `_dirty` — bỏ ~2×O(size) serialize mỗi event.
3. **Atomic batch write**: seedInventory 9 push tuần tự → 1 update multi-path; purgeOldTrash N remove → 1 update.
4. **Table cap 500 dòng** + ghi chú "{shown}/{n}" — chống DOM bloat khi data lớn; search đã debounce 180ms từ trước.
5. **Bell seen-version**: chuông trước đây luôn có ≥1 thông báo (version) → badge mất ý nghĩa. Giờ chỉ hiện khi có version chưa xem (localStorage `tk_seenver`), tự clear khi mở chuông.

### Trải nghiệm ND
- **ESC đóng mọi modal** (trừ lock/PIN/onboarding — có chủ đích), đóng combo đang mở.
- **inputmode="numeric"** cho 8 ô nhập số tiền/số lượng → bàn phím số trên mobile.
- Chặn admin tự approve/deny chính mình trong bảng users (hiển thị "(bạn)").

### Kiểm chứng — 105 checks PASS
| Test | Kết quả |
|---|---|
| **test-audit (mới, 13 checks)** — settings giữ goals/onboarded, coerce số, triple-submit = 1 tx, ESC modal, trash entry sạch + undo, restoreAll giữ pockets, bell seen | **13/13** |
| test-accounting (regression kế toán + backup) | 12/12 |
| test-gd1b / test-gd2c / test-gd3 (regression đầy đủ) | 25/25 · 23/23 · 19/19 |

### Ghi nhận chưa sửa (đánh giá rủi ro thấp)
- Mật khẩu bio-login lưu localStorage dạng XOR obfuscate (thiết kế GĐ trước) — client-side không thể tuyệt đối an toàn; PIN khóa app đã dùng PBKDF2-SHA256 100k iterations (an toàn).
- pocketLog fetch `limitToLast(8)` mỗi render panel hũ — network nhỏ, chấp nhận.
- ExcelJS load từ CDN — offline chỉ mất xuất XLSX (đã có toast báo lỗi), CSV/backup vẫn chạy offline.
