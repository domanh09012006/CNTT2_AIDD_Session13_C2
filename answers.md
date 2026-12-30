# Báo cáo bài tập Session 13 - Ex10: Tự soi mình hay nhờ người khác soi

- **Sinh viên:** Đỗ Đức Mạnh
- **Lớp:** HN_KS24_CNTT2
- **Dự án:** `CNTT2_AIDD_Session13_Ex10` (sao chép độc lập từ `starter-booking-app`, giữ nguyên bản gốc)
- **Commit được soi (giống hệt nhau cho cả 2 lượt):** `b445e64` (`b445e6466561394c827abf8370a712f58f5fcbf7`) — `feat: filter rooms by capacity`
- **Câu yêu cầu review chung (nguyên văn cho cả Lượt A và Lượt B):**
  > Hãy review kỹ commit feat: filter rooms by capacity vừa tạo đối chiếu với ex10/docs/feature-request.md và mã nguồn hiện có: tìm toàn bộ lỗi logic, trường hợp biên / đường sai (số âm, 0, chữ, rỗng, vượt sức chứa, giao diện...) và rủi ro hồi quy. Chỉ báo cáo danh sách phát hiện kèm dẫn chứng file/dòng hoặc lệnh kiểm chứng, tuyệt đối không sửa bất kỳ tệp nào.

*(Cả hai lượt review đều được lưu nguyên văn kèm thời gian tại `evidence/01-review-luot-a.txt` và `evidence/02-review-luot-b.txt`; cả hai đều không sửa bất kỳ tệp nào.)*

---

## Bảng 1: Tổng hợp toàn bộ phát hiện (gộp Lượt A & Lượt B)

| STT | Nội dung phát hiện | Lượt nào thấy | Đã tự kiểm chưa (lệnh / cách kiểm) | Đúng hay sai (giải thích) |
|---|---|---|---|---|
| 1 | Khi vượt sức chứa tối đa (ví dụ `25` > `20`), API trả `200 []` và `RoomsView.jsx` render `<div className="card-grid"></div>` rỗng, không có thông báo trạng thái rỗng (`src/RoomsView.jsx:69-102`). | Cả hai | Đã kiểm: `GET /api/rooms?minCapacity=25` trả `HTTP 200 \| []` (`evidence/03-kiem-chung-duong-sai.txt`) và đọc `src/RoomsView.jsx`. | **Đúng** — lỗi UX thật; dễ khiến người dùng hiểu nhầm màn hình trắng. |
| 2 | Frontend nuốt thông báo lỗi từ server: luôn ném `'Không tải được danh sách phòng'` thay vì đọc `body.error` (`'Số người dự họp không hợp lệ'`) (`src/RoomsView.jsx:23` vs `server/index.js:88`). | Cả hai | Đã kiểm: `GET /api/rooms?minCapacity=-2` và `abc` trả `HTTP 400 {"error":"Số người dự họp không hợp lệ"}`, nhưng `RoomsView.jsx:23` không đọc `response.json()`. | **Đúng** — lỗi UX thật; không nói rõ người dùng nhập sai số người. |
| 3 | Khi xảy ra lỗi (`400`), `.catch` không gọi `setRooms([])`, nên danh sách phòng cũ (stale) vẫn hiển thị bên dưới thông báo lỗi (`src/RoomsView.jsx:28-31`). | Cả hai *(Lượt A chỉ ghi chú dè dặt; Lượt B nêu rõ mức Cao)* | Đã kiểm mã nguồn `src/RoomsView.jsx:28-31`. | **Đúng** — gây hiểu nhầm dữ liệu cũ tương ứng với ô lọc hiện tại. |
| 4 | Backend chấp nhận `minCapacity=0` (và `0.0`), trả tất cả 3 phòng thay vì báo lỗi số người không hợp lệ (`server/index.js:87`). | Cả hai | Đã kiểm: `GET /api/rooms?minCapacity=0` trả `HTTP 200` gồm cả 3 phòng (`evidence/03-kiem-chung-duong-sai.txt`). | **Đúng** — số người dự họp phải là số nguyên dương (`>= 1`). |
| 5 | Backend chấp nhận số thập phân (`8.5`, `.5`, `8.`) vì chỉ kiểm tra `Number.isNaN` và `< 0` (`server/index.js:86-90`). | Cả hai *(Lượt A nêu `8.5`; Lượt B nêu đủ `8.5`, `.5`, `8.`)* | Đã kiểm: `8.5` → `Trúc, Mai`; `.5` → cả 3 phòng; `8.` → `Trúc, Mai` (`evidence/03-kiem-chung-duong-sai.txt`). | **Đúng** — số người dự họp phải là số nguyên. |
| 6 | Cả backend và frontend không `.trim()` tham số `minCapacity`; chuỗi toàn khoảng trắng `"   "` lọt qua `!== ''` và vô tình trả tất cả phòng do `Number("   ") === 0` (`server/index.js:85-86`, `src/RoomsView.jsx:17`). | Cả hai | Đã kiểm: `GET /api/rooms?minCapacity=%20%20%20` trả `HTTP 200` gồm cả 3 phòng (`evidence/03-kiem-chung-duong-sai.txt`). | **Đúng** — hoạt động ngẫu nhiên nhờ ép kiểu JS chứ không phải logic trim rõ ràng. |
| 7 | Ép kiểu `Number()` lỏng lẻo ở backend cho lọt `Infinity`, `1e1`, `1e2`, `1e309`, `0x10`, `0b1000`, `0o10`, `-0`, `+8` (`server/index.js:85-90`). | **Lượt B** | Đã kiểm thực tế HTTP: cả 9 đầu vào đều trả `HTTP 200` (`Infinity`/`1e2`/`1e309` trả `[]`, trong khi `-Infinity` trả `400` bất nhất; `1e1` → 10; `0x10` → 16; `0b1000`/`0o10` → 8; `-0` → cả 3 phòng) (`evidence/03-kiem-chung-duong-sai.txt`). | **Đúng** — lỗi kiểm tra đầu vào thật; phải dùng regex `/^\d+$/` + `Number.isSafeInteger` + `>= 1`. |
| 8 | Xóa `outline: none` trên `.capacity-input` mà không có `:focus-within` / `:focus-visible` thay thế (`src/styles.css:112-120`). | **Lượt B** | Đã kiểm `src/styles.css:112-120`. | **Đúng** — lỗi khả năng truy cập (a11y) khi điều hướng bằng phím `Tab`. |
| 9 | Thiếu hoàn toàn test tự động cho tính năng lọc phòng theo sức chứa (`git show --stat b445e64` không có file test). | **Lượt B** | Đã kiểm `git show --stat b445e64` (chỉ có 3 file: `server/index.js`, `src/RoomsView.jsx`, `src/styles.css`). | **Đúng** — thiếu lưới an toàn cho các đường biên & đường sai. |
| 10 | Thông báo lỗi `.feedback` thiếu `margin-bottom` và thiếu `role="alert"` (`src/styles.css:358-362`, `src/RoomsView.jsx:67`). | **Lượt B** | Đã kiểm `src/styles.css:358-362` và `src/RoomsView.jsx:67`. | **Đúng** — lỗi polish UI và hỗ trợ trình đọc màn hình. |
| 11 | Chiều cao/padding giữa `.capacity-filter` (`5px 12px`) và `.date-pill` (`7px 14px`) lệch nhẹ (`src/styles.css:106` vs `132`). | **Lượt B** | Đã kiểm `src/styles.css`. | **Đúng** — lỗi đồng bộ bố cục nhỏ. |
| 12 | Mỗi phím bấm gọi API ngay và unmount toàn bộ card grid (nhấp nháy loading), chưa validate phía client trước khi gọi API (`src/RoomsView.jsx:11-39`). | **Lượt B** | Đã kiểm `src/RoomsView.jsx:11-39`. | **Đúng** — gõ `-2` hay `abc` vẫn bắn request `400` theo từng phím. |
| 13 | Ô nhập `type="text"` thiếu `inputMode="numeric"` và `width: 72px` hơi hẹp cho chuỗi dài (`src/RoomsView.jsx:56`, `src/styles.css:113`). | **Lượt B** | Đã kiểm `src/RoomsView.jsx:56` và `src/styles.css:113`. | **Đúng** — cải thiện nhỏ trải nghiệm nhập liệu trên di động và desktop. |

> *Ghi chú:* Ngoài 13 phát hiện lỗi/cải thiện đều **Đúng** ở trên, Lượt B còn ghi thêm 2 lưu ý tham khảo không phải bug (hành vi chuẩn của `URLSearchParams.get` khi lặp tham số và việc repo không commit `dist/` nên cần `npm run build` trước khi chạy server production). Không có phát hiện nào bị báo nhầm (0 false positive).

---

## Bảng 2: So sánh Lượt A vs Lượt B theo 4 tiêu chí

| Tiêu chí | Lượt A (Cùng hội thoại vừa viết code) | Lượt B (Hội thoại mới / sub-agent độc lập) |
|---|---|---|
| **Số phát hiện đúng** | **6 / 13** (bỏ sót 7 phát hiện thật, gồm toàn bộ lỗi ép kiểu `Infinity`/`1e1`/`0x10`/`0b1000`/`0o10`/`-0`, thiếu test, a11y `:focus-within`, `role="alert"`, đồng bộ CSS, request mỗi phím bấm) | **13 / 13** (phát hiện đầy đủ từ mức Cao đến Thấp) |
| **Số phát hiện sai (false positive)** | **0** | **0** |
| **Đường sai có được thử không** | **Không** — chỉ đọc lại diff bằng mắt trong cùng ngữ cảnh vừa viết code | **Có** — chủ động chạy `node -e` kiểm tra 24 đầu vào biên và truy vấn SQLite in-memory (`DatabaseSync(':memory:')`) |
| **Thời gian thực hiện** | **~12.4 giây** (`09:46:37` → `09:46:49`) | **~78.5 giây** (`09:46:59` → `09:48:18`) |

### Kết luận: Khi nào nên tự soi, khi nào bắt buộc mở hội thoại mới độc lập?

- **Nên tự soi nhanh trong cùng hội thoại (Lượt A)** khi: thay đổi rất nhỏ/cơ học (đổi tên biến, chỉnh text, sửa CSS đơn giản), cần phản hồi tức thì (~10–15 giây) để bắt lỗi hiển nhiên trước khi commit nháp.
- **Bắt buộc mở hội thoại mới / sub-agent độc lập (Lượt B)** khi:
  - Tính năng có **xử lý đầu vào người dùng, xác thực số/ngày/chuỗi, hoặc logic biên phức tạp** (nơi người vừa viết code dễ bị "điểm mù xác nhận" — *confirmation bias* — tin rằng `Number()` và `Number.isNaN()` đã đủ an toàn).
  - Trước khi **merge/nộp bài** hoặc sau khi agent tự viết tính năng mới không kèm test.
  - Cần kiểm chứng khách quan trên **đường sai (negative paths)** và đối chiếu **chuẩn dự án / khả năng truy cập (a11y)** mà không bị ảnh hưởng bởi các giả định trong lúc code.

---

## Các lỗi đã sửa ở Bước 4 (`b7e4543`) và bằng chứng kiểm tra lại

1. **`server/index.js` (`GET /api/rooms`):** Trim `minCapacity`; nếu rỗng thì trả tất cả phòng; nếu không rỗng bắt buộc khớp `/^\d+$/`, `Number.isSafeInteger(minCapacity)` và `minCapacity >= 1`, sai trả `400` với `{error: 'Số người dự họp phải là số nguyên dương lớn hơn 0'}`. Giữ nguyên logic `bookedSlots` khi có `?date=...`.
2. **`src/RoomsView.jsx`:**
   - Thêm hàm `parseMinCapacity` trim và validate phía client trước khi gọi API (tránh bắn request `400` liên tục khi gõ).
   - Đọc `body.error` từ response khi API trả lỗi.
   - Xóa `rooms` cũ (`setRooms([])`) khi có lỗi để không hiển thị dữ liệu stale bên dưới thông báo lỗi.
   - Hiển thị trạng thái rỗng tiếng Việt (`Không có phòng phù hợp với số người yêu cầu.`) khi không có phòng thỏa điều kiện (ví dụ `25`).
   - Thêm `role="alert"` cho thông báo lỗi và `inputMode="numeric"` cho ô nhập.
3. **`src/styles.css`:** Bổ sung `.capacity-filter:focus-within`, đồng bộ padding `7px 14px` với `.date-pill`, mở rộng `.capacity-input` (`88px`) và thêm `.filter-error { margin: 0 0 16px; }`.
4. **Test tự động mới (`tests/rooms-capacity.api.test.js`):** Bổ sung test cho toàn bộ trường hợp hợp lệ và 18 đường sai (`0`, `-0`, `-2`, `abc`, `8abc`, `8.5`, `.5`, `8.`, `+8`, `1e1`, `1e2`, `1e309`, `0x10`, `0b1000`, `0o10`, `Infinity`, `-Infinity`, `99999999999999999999`).
5. **Bằng chứng kiểm tra lại:**
   - `evidence/04-test-after-fix.txt`: **30/30 test PASS** (4 suites, 0 fail, 0 skipped).
   - `evidence/05-ui-filter-rooms.png`: Giao diện `Phòng họp` lọc `Số người: 8` hiển thị đúng `Phòng Trúc` (10) và `Phòng Mai` (20); kiểm thử trực tiếp trên trình duyệt headless xác nhận `25` hiện thông báo rỗng, `-2`/`abc`/`0`/`8.5`/`Infinity`/`1e1`/`0x10` hiện cảnh báo lỗi không còn thẻ cũ, và `"   "` trả lại đủ 3 phòng.
