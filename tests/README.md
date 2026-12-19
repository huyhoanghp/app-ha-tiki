# Tests - App Tiết Kiệm

Test E2E bằng Playwright (Chrome thật, headless=false, chống automation flag).

## Chuẩn bị

```powershell
# 1. Server tĩnh (port 8123)
node tools\static-server.js .   # hoặc bất kỳ static server nào trỏ về thư mục gốc

# 2. Cài playwright (nơi khác đã cài sẵn: thư mục skill playwright)
```

## Chạy

```powershell
# Bắt buộc: đặt mật khẩu qua env — KHÔNG lưu mật khẩu trong repo (GĐ0.1)
$env:TEST_PASS = '<mật khẩu tài khoản test>'
$env:BASE_URL = 'http://localhost:8123'
node <thư-mục-playwright>\run.js tests\smoke.js     # đăng nhập + tổng tiền + 0 lỗi console
node <thư-mục-playwright>\run.js tests\test-gd1.js  # GĐ1 cũ: hero/skeleton/offline/theme (18 checks)
node <thư-mục-playwright>\run.js tests\test-gd2.js  # GĐ2: mục tiêu/heatmap/backup/khoá app (26 checks)
node <thư-mục-playwright>\run.js tests\test-gd1b.js # GĐ1 redesign: bottom nav/nhập nhanh/undo/thùng rác/onboarding (25 checks, user test)
node <thư-mục-playwright>\run.js tests\test-gd2c.js # GĐ2: Saving Game XP/dream board/pockets kế toán ảo (23 checks, user test)
node <thư-mục-playwright>\run.js tests\test-gd3.js # GĐ3: Money Coach/mô phỏng tương lai/Wrapped (19 checks, user test)
node <thư-mục-playwright>\run.js tests\test-audit.js # audit sâu: settings giữ goals, coerce số, double-submit, atomic trash, bell seen (13 checks, user test)
node <thư-mục-playwright>\run.js tests\test-accounting.js # bất biến kế toán (12 checks, user test, tự wipe đầu run)
node <thư-mục-playwright>\run.js tests\test-isolation.js  # phân quyền DB (cần TEST_PASS + TEST_PASS2)
```

Thiếu `TEST_PASS` → test tự SKIP, không lỗi.

## Database Rules

`database.rules.json` ở thư mục gốc là **bản tham chiếu** các rules đang chạy trên Firebase Console (đã xác minh bằng `test-isolation`: user thường không đọc được dữ liệu user khác, admin đọc được tất cả). Khi sửa rules: sửa trong Console là chính, cập nhật lại file này để đồng bộ.

## Tài khoản test

- Tests CRUD/accounting chạy trên **tài khoản test riêng** (`hatiki.test.bot@gmail.com`), không đụng dữ liệu thật của ND.
- Test chỉ đọc (smoke, tick biểu đồ) có thể chạy trên tài khoản thật.
- **Cấm** test ghi/sửa/xóa trên dữ liệu thật — sự cố 17/12/2026 đã mất 230.000₫ dữ liệu kiểm kê.

## Lưu ý QUAN TRỌNG

- **KHÔNG viết test CRUD giao dịch chạy trực tiếp trên Firebase thật** — đã từng làm hỏng dữ liệu (sai selector → sửa/xóa nhầm giao dịch kiểm kê). Nếu cần test CRUD: backup trước (`Cài đặt → Xuất dữ liệu`) hoặc chạy trên user test riêng.
- Test đăng nhập bằng tài khoản thật (`huyhoanghp@gmail.com`) — chỉ đọc, trừ test-gd2 tạo/xóa **mục tiêu** (có self-cleanup).
- Ngưỡng khóa app 2 giây: khi giả lập `visibilitychange` phải chờ > 2s giữa hidden → visible.
- Giao dịch dùng combo tự xây (`#tx-denom` là input readonly) — không dùng `selectOption`.
- GĐ1 redesign (v5.9): bottom nav 5 mục thay tabs; nhập liệu qua FAB ➕ (nhanh) + Chi tiết; tab Nhập liệu đã bỏ; dashboard = Tổng quan; Báo cáo = Phân tích; Mục tiêu/Cá nhân là tab riêng; xóa giao dịch vào thùng rác + undo 6s.
- Khi set cờ settings cho user test qua REST/SDK: **set xong đợi sync trước khi wipe transactions** (onboarding bật nếu tx rỗng + onboarded=false).
