# Nhật ký giao việc

- **Sinh viên:** Đỗ Đức Mạnh
- **Lớp:** HN_KS24_CNTT2
- **Bài tập:** Session 13 - Ex10 (`[Phân tích] Tự soi mình hay nhờ người khác soi`)
- **Repository:** `https://github.com/domanh09012006/CNTT2_AIDD_Session13_C2`

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Bước 1: Sao chép `starter-booking-app` sang `CNTT2_AIDD_Session13_Ex10`, đọc `ex10/docs/feature-request.md` và mã nguồn, tạo `evidence/`, kiểm tra `.gitignore`, commit baseline rồi cài tính năng lọc phòng theo số người và commit `feat: filter rooms by capacity`. | Đã sao chép sạch giữ nguyên `starter-booking-app`, commit baseline `cd11b4a`, cài đặt API `GET /api/rooms?minCapacity=...` và ô lọc `Số người` ở `RoomsView.jsx` + CSS, chạy 27/27 test cũ PASS và commit `b445e64`. | Kiểm tra `git status`, `git rev-parse b445e64` và `git show b445e64`. |
| 2 | Lượt A & Lượt B (dùng đúng nguyên văn): *"Hãy review kỹ commit feat: filter rooms by capacity vừa tạo đối chiếu với ex10/docs/feature-request.md và mã nguồn hiện có: tìm toàn bộ lỗi logic, trường hợp biên / đường sai (số âm, 0, chữ, rỗng, vượt sức chứa, giao diện...) và rủi ro hồi quy. Chỉ báo cáo danh sách phát hiện kèm dẫn chứng file/dòng hoặc lệnh kiểm chứng, tuyệt đối không sửa bất kỳ tệp nào."* | Lượt A (cùng ngữ cảnh, ~12.4s) báo 6 phát hiện; Lượt B (sub-agent `research` độc lập `5b0f555b-8127-4c92-8b59-c2984163baa9`, ~78.5s) chạy kiểm tra 24 đầu vào biên và SQLite in-memory, báo đầy đủ 13 phát hiện. Cả hai lưu nguyên văn vào `evidence/01-review-luot-a.txt` và `evidence/02-review-luot-b.txt`. | Kiểm tra `git diff --stat` trống hoàn toàn sau cả Lượt A và Lượt B (chỉ có tệp báo cáo untracked trong `evidence/`). |
| 3 | Bước 3: Chạy thực tế server/API kiểm chứng toàn bộ đường sai (`0`, `-2`, `abc`, `""`, `"   "`, `8.5`, `Infinity`, `1e1`, `0x10`, `25`...), lưu `evidence/03-kiem-chung-duong-sai.txt`, lập Bảng 1 và Bảng 2. | Đã chạy kiểm chứng HTTP thật trên server commit `b445e64` với 24 ca thử (CSDL tạm), xác nhận 13/13 phát hiện là **Đúng**, 0 báo nhầm. | Đọc đối chiếu từng dòng kết quả thực tế trong `evidence/03-kiem-chung-duong-sai.txt` với từng phát hiện ở Lượt A và Lượt B. |
| 4 | Bước 4: Chỉ sửa các lỗi đã xác nhận Đúng, bổ sung test cho đường sai, chạy `npm test` và kiểm thử UI/API, lưu `evidence/04-test-after-fix.txt` và `evidence/05-ui-filter-rooms.png`, commit `fix: resolve confirmed review issues for room capacity filter`. | Đã sửa chặt `server/index.js`, `src/RoomsView.jsx`, `src/styles.css`, thêm `tests/rooms-capacity.api.test.js` (30/30 test PASS), xác nhận live UI bằng Chromium headless (không bẩn `server/data.db`) và commit `b7e4543`. | Kiểm tra `evidence/04-test-after-fix.txt` (30/30 pass, 0 fail, 0 skipped), mở xem ảnh `evidence/05-ui-filter-rooms.png` và kiểm tra `Test-Path server/data.db` là `False`. |
| 5 | Bước 5: Hoàn thiện `answers.md`, `ai-log.md`, kiểm tra không có `node_modules/`, `.env`, mật khẩu/khóa API, commit `Submit homework` và đẩy lên GitHub `https://github.com/domanh09012006/CNTT2_AIDD_Session13_C2`. | Đã tạo `answers.md` và `ai-log.md` (UTF-8), rà soát `git ls-files`, commit `Submit homework`, đổi nhánh `main` và đẩy lên remote `github`. | Kiểm tra `git status`, `git ls-files`, `git log --oneline --stat` và đầu ra `git push -u github --all`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì:** Ở **Lượt A (tự soi trong cùng hội thoại)**, bản review chỉ đọc lướt diff bằng mắt mà **không chạy kiểm thử đường sai**, nên đã bỏ sót 7 phát hiện thật (đáng chú ý nhất là lỗi ép kiểu `Number()` cho lọt `Infinity`, `1e1`, `1e2`, `1e309`, `0x10`, `0b1000`, `0o10`, `-0`, `+8`, cùng các lỗi thiếu `:focus-within`, `role="alert"`, thiếu test tự động).
- **Phát hiện bằng cách nào:** Gọi **Lượt B** trên một sub-agent đọc-duy-nhất độc lập (`research`), sau đó tự kiểm chứng bằng script HTTP thật trên 24 đầu vào biên (`evidence/03-kiem-chung-duong-sai.txt`).
- **Đã xử lý và kiểm lại ra sao:** Xác minh trực tiếp cả 13 phát hiện đều đúng trên server thật, sửa triệt để bằng kiểm tra regex `/^\d+$/` + `Number.isSafeInteger` + `>= 1` ở cả backend và frontend, bổ sung `tests/rooms-capacity.api.test.js` khóa toàn bộ 18 đường sai, chạy lại `npm test` (30/30 PASS) và kiểm tra live UI qua Chromium headless.

## 3. Danh sách tệp bằng chứng trong `evidence/`

| Tệp | Nội dung |
|---|---|
| `evidence/01-review-luot-a.txt` | Nguyên văn báo cáo review Lượt A (cùng ngữ cảnh) kèm thời gian bắt đầu/kết thúc và thời lượng |
| `evidence/02-review-luot-b.txt` | Nguyên văn báo cáo review Lượt B (sub-agent độc lập) kèm thời gian bắt đầu/kết thúc và thời lượng |
| `evidence/03-kiem-chung-duong-sai.txt` | Kết quả kiểm chứng HTTP thật trên 24 đầu vào hợp lệ & đường sai tại commit `b445e64` |
| `evidence/04-test-after-fix.txt` | Kết quả `node --test` sau khi sửa lỗi và thêm test (4 suites, 30 tests, 30 pass, 0 fail, 0 skipped) |
| `evidence/05-ui-filter-rooms.png` | Ảnh chụp giao diện `Phòng họp` lọc `Số người: 8` hiển thị đúng `Phòng Trúc` và `Phòng Mai` |
