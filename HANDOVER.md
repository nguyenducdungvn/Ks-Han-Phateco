# HANDOVER – Ks Hàn PHATECO (Trợ lý Kỹ sư hàn)

Cập nhật: 07/12/2026 · Mốc: **Giai đoạn 1 + Xem xét tài liệu (ảnh/PDF/Word/Excel)**

Bản mẫu: https://nguyenducdungvn.github.io/ks-han-phateco/ (dự kiến gắn cnh.phateco.vn khi có bản ghi DNS CNAME `cnh` → `nguyenducdungvn.github.io`).

## 1. Mở ứng dụng
- Cách nhanh: mở `index.html` bằng Chrome/Edge (bấm đúp). Dữ liệu lưu trong trình duyệt của máy đó.
- Cách có offline/cài lên điện thoại (PWA): chạy qua máy chủ web, ví dụ trong thư mục này `npx http-server -p 8080` rồi mở http://localhost:8080, hoặc đưa lên Netlify/GitHub Pages (GitHub Pages của kho này).
- Lần đầu mở có sẵn **DỮ LIỆU MẪU** (5 PQR giả định, 1 yêu cầu dự án, 1 dự toán). Xoá ở Cài đặt khi dùng thật.
- Người dùng mặc định: "Kỹ sư hàn (mẫu)" và "Trưởng phòng QA/QC (mẫu)" – đổi ở góc trên phải. Đặt tên thật và PIN ở Cài đặt.

## 2. Đã có (giai đoạn 1)
| Chức năng | Ở đâu |
|---|---|
| Kho PQR: nhập tay, nhập CSV/Excel hàng loạt (báo dòng lỗi), lọc theo quá trình/P-No./F-No./chiều dày cần hàn/va đập/PWHT/trạng thái, đính kèm tệp, dải áp dụng suy ra | Kho PQR |
| Yêu cầu dự án → so khớp toàn kho, lý do không đạt kèm điều khoản, kết hợp nhiều quá trình (QW-200.4), đề xuất PQR mới khi không có PQR đạt | Yêu cầu dự án |
| preWPS → WPS, kiểm tra dải tự động, chặn gửi duyệt khi ngoài dải/thiếu biến số | preWPS / WPS |
| Luồng duyệt 2 cấp: Nháp → Gửi duyệt → Ban hành/Trả lại (bắt buộc lý do); người duyệt ≠ người lập; ban hành khoá sửa; sửa đổi tạo Rev mới, bản cũ "Đã thay thế"; lịch sử phiên bản có "đổi gì" | PQR, WPS |
| Xuất WPS/PQR ra Word (.docx) và In/PDF theo bố cục QW-482/QW-483 (mẫu tạm) | Nút trên trang PQR/WPS |
| Dự toán vật tư: vát V/X/nửa V/I/mối góc, mối thẳng hoặc mối vòng ống, hiệu suất đắp, dự phòng, làm tròn theo quy cách, thuốc SAW, khí; xuất CSV mở bằng Excel; in | Vật tư hàn |
| Bảng quy tắc ASME IX (15 quy tắc) + bảng QW-451.1 + hệ số vật tư, có nguồn và nút "Đã xác nhận" cho người duyệt | Quy tắc & hệ số |
| Sao lưu/khôi phục JSON, nhắc sao lưu, xoá dữ liệu | Cài đặt |
| **Xem xét tài liệu**: thả/chụp ảnh, PDF (có chữ hoặc scan), Word .docx, Excel → đọc chữ trong trình duyệt (Tesseract OCR vie+eng, pdf.js, SheetJS đóng gói trong `lib/`), tự nhận diện PQR/WPS/WPQ, trích thông số, **người dùng kiểm tra từng số**, rồi nhận xét Lỗi/Cảnh báo/Phù hợp/Thông tin kèm điều khoản; lưu kết quả, xuất báo cáo Word, tạo PQR nháp từ tài liệu | Xem xét tài liệu |
| **Đăng kiểm tàu và đường ống** (7/12/2026): chọn tiêu chuẩn IACS UR W28 (nền chung DNV, ABS, NK, LR, BV; VR qua QCVN 21), API 1104, DNV-ST-F101; trường đăng kiểm, cấp thép (AH36…FH40, D420…), hàn một lượt. Kiểm dải theo UR W28: chiều dày §5 Table 2, cấp thép §5.2.1, tư thế §5.4, nhiệt lượng 0,75–1,25× §5.7, preheat/giữa lớp §5.8, vật liệu hàn §5.6, thử nghiệm §4.2.2 (uốn cạnh khi t ≥ 12, Charpy, HV10 ≤ 350). PQR khác tiêu chuẩn dự án → không đạt; khác đăng kiểm → cần đăng kiểm dự án chấp nhận. API 1104/F101: chỉ nhắc bảng biến số cốt yếu (chưa có dải số). Xem xét tài liệu nhận ra WPQR đăng kiểm/ống | Mọi trang; Quy tắc & hệ số có danh mục tiêu chuẩn |

### Bản 0.3 (7/12/2026)
- Logo mới (mũ hàn, nền vàng), trang **Giới thiệu** (© PHATECO, liên hệ nddung@phateco.com).
- Vai trò đổi thành **Ks CNH** (lập) và **Trưởng phòng CNH** (duyệt); người dùng có thêm cột email.
- **Đăng nhập Google chỉ @phateco.com** và **tự lưu dữ liệu lên Google Drive** của người đăng nhập (thư mục "Ks Han PHATECO", tệp kshan-du-lieu.json; quyền drive.file). Cần Google OAuth Client ID (xem mục 3).
- **AI Claude**: nhập khoá API trong Cài đặt (chỉ lưu trên máy, không đồng bộ); nút "Nhận xét bằng AI Claude" ở trang Xem xét tài liệu; mô hình claude-opus-5-5. Văn bản tài liệu được gửi tới Anthropic khi bấm nút.

## 3. Việc anh Dũng / kỹ sư PHATECO cần làm trước khi dùng thật
1. **Đối chiếu bảng quy tắc** (trang Quy tắc & hệ số) với bản ASME IX PHATECO đang dùng, tích "Đã xác nhận" từng dòng. Đến khi đó mọi kết quả mang nhãn vàng "Cần kỹ sư xác nhận".
2. **Đối chiếu hệ số vật tư** (hiệu suất đắp: SMAW 0,60; GTAW 0,97; GMAW 0,93; FCAW 0,85…; khối lượng riêng; dự phòng 10%) – đây là giá trị tham khảo phổ biến do AI soạn.
3. Xác nhận/sửa giả định GĐ-1…GĐ-7 trong `docs/DAC-TA.md`.
4. Gửi mẫu PQR/WPS/WPQ PHATECO (nếu có) để thay mẫu xuất tạm.
5. Gửi danh sách PQR thật (Excel) để nhập qua tệp mẫu CSV.
7. **Google Client ID** (quản trị Google Workspace phateco.com): Google Cloud Console → tạo dự án → bật Google Drive API → OAuth consent screen loại **Internal** → Credentials → OAuth client ID loại Web application, Authorized JavaScript origins: `https://cnh.phateco.vn` → dán Client ID vào Cài đặt (đăng nhập bằng Trưởng phòng CNH) hoặc vào `src/config.js`.
8. **Khoá API Claude**: console.anthropic.com (tài khoản Console, khác Claude Team) → Billing nạp tín dụng, đặt giới hạn chi tiêu → API keys → Create key → dán vào Cài đặt.
6. **Đăng kiểm/đường ống**: đối chiếu quy tắc W-*, C-*, P-* với bản UR W28 hiện hành và quy phạm từng đăng kiểm (DNV-RU-SHIP Pt.2 Ch.4, ABS Part 2, ClassNK Part M, LR Materials Rules, BV NR216, QCVN 21 Phần 6). Bộ quy tắc trong ứng dụng lấy từ Classification Notes của IRS (7/2026, dựa trên UR W28, áp dụng thử nghiệm mới từ 01/01/2027) – yêu cầu riêng của từng đăng kiểm có thể khác. API 1104 (22nd ed.) và DNV-ST-F101 App.C cần bộ dải số khi có bản tiêu chuẩn. DNV-RP-F118 là chuẩn chứng nhận hệ thống AUT cho mối hàn vòng, không phải chuẩn quy trình hàn.

## 4. Kết quả kiểm tra (Agent kiểm tra)
- Kiểm thử tự động lõi: `node tests/core.test.js` (36 ca) và `node tests/io.test.js` (8 ca) – **44/44 đạt**.
- Kiểm tra giao diện bằng trình duyệt thật (Playwright, `tests/e2e/qa*.js`, đường dẫn trong script trỏ tới môi trường dựng, cần sửa nếu chạy lại): lần 1 đạt 12/13 tiêu chí, trả lại NT-12 (vỡ khung 360 px ở form PQR) và 8 lỗi khác (lưu sửa không quay về trang xem, lọc chiều dày dấu phẩy, quyền rút/duyệt, bộ nhớ đệm offline không cập nhật, WPS thiếu dải chiều dày và chức danh người lập trên bản in, số dòng CSV khi ô nhiều dòng, nhãn "fail" tiếng Anh, thiếu nhãn xác nhận ở vài bảng). **Đã sửa hết, chạy lại: 13/13 đạt, không lỗi console.**
- NT-9 đối chiếu tệp SoloWeld 136: tiết diện rãnh 227,1 mm², kim loại đắp 1,993 kg/m – khớp.

Đăng kiểm/đường ống (7/12): core 55 ca, io 8 ca, review 31 ca – **94/94 đạt**; kiểm tra giao diện: dự án tàu mẫu DNV/AH36 → PQR-MAU-006 đạt, lập preWPS hiển thị điều khoản UR W28, không lỗi console, không tràn khung 360 px.

Xem xét tài liệu: `node tests/review.test.js` (23 ca ban đầu). Chạy thử trình duyệt: ảnh PQR đọc OCR ~5 giây, trích đúng các thông số và bắt lỗi UTS 470 < 485 MPa, thiếu uốn cạnh khi T ≥ 19 mm; PDF chứng chỉ thợ và Word WPS đọc đúng, WPS vượt dải PQR-MAU-001 bị báo lỗi.

Quy tắc xem xét mới (RV-483, RV-482, RV-484, RV-TEN, RV-BEND, RV-UTS, RV-POS, RV-WT, RV-OD, RV-CONT) hiển thị ở trang Quy tắc, chưa xác nhận.

## 5. Giới hạn đã biết
- Xem xét tài liệu đọc bằng mẫu chữ (regex) theo bố cục mẫu ASME QW-482/483/484 tiếng Anh/Việt; mẫu biểu khác thường hoặc ảnh mờ/nghiêng sẽ trích thiếu – người dùng phải kiểm tra, sửa từng ô. Chưa có AI phân tích tự do (có thể thêm bằng khoá API Claude riêng).
- Đọc ảnh/PDF scan cần mở qua trang web (GitHub Pages hoặc máy chủ cục bộ), không chạy khi bấm đúp index.html. Ảnh HEIC của iPhone cần lưu dạng JPG (iPhone thường tự chuyển khi tải lên trình duyệt).
- Bản offline: PIN chỉ để ghi tên, **không phải bảo mật**; ai dùng máy cũng chọn được người duyệt. Cần máy chủ + đăng nhập (Supabase) nếu dùng chung, ký chính thức.
- Mỗi máy một kho dữ liệu riêng; trao đổi bằng tệp sao lưu JSON.
- Quy tắc mới có ASME IX ở mức biến số cốt yếu chính; chưa có: QW-403.10 (GMAW ngắn mạch), QW-424 mở rộng, biến số thợ hàn, AWS D1.1, ISO 15614-1.
- Đăng kiểm: mới có UR W28 cho thép thân tàu giáp mối (chưa có mối góc T, thép không gỉ/nhôm, hàn một phía có lót, chứng chỉ thợ UR W32/ISO 9606). API 1104 và DNV-ST-F101 chỉ có danh sách nhắc, chưa có dải số.
- Xuất Excel là CSV (Excel mở được); chưa xuất .xlsx có định dạng.
- Không tính chế độ hàn (dòng/áp/số đường) – theo GĐ-7.

## 6. Giai đoạn 2 (đề xuất thứ tự)
1. Ghi thông số khi hàn PQR theo từng lớp, cảnh báo vượt dải (có dải từ pWPS).
2. Phiếu yêu cầu thử nghiệm PQR (số mẫu, vị trí, tiêu chí theo QW-150…QW-190).
3. Nhập kết quả thử từ ảnh/PDF/Word/Excel → người dùng xác nhận số trích xuất → đánh giá → ban hành PQR.
4. Thợ hàn: yêu cầu đánh giá theo WPS, ghi thông số, phiếu thử, chứng nhận WPQ và thẻ thợ.
5. Bộ quy tắc AWS D1.1 / ISO; nâng lên máy chủ nếu > 3 người dùng chung.

## 7. Cấu trúc
`index.html` · `src/core.js` (quy tắc, kiểm tra dải, vật tư – không phụ thuộc giao diện) · `src/io.js` (CSV) · `src/docx.js` (Word) · `src/store.js` (IndexedDB) · `src/app.js` (giao diện) · `data/sample.js` (dữ liệu mẫu) · `sw.js`, `manifest.webmanifest` (PWA) · `tests/` · `docs/DAC-TA.md`.

## 8. Ngân sách
Dùng trong hạn mức sẵn có của phiên, không mua thêm. Ước tính đến mốc này khoảng 20 USD / 100 USD (ước lượng, không có đồng hồ đo chính xác).

## Bản 0.3.1 (07/12/2026) – Đối chiếu quy tắc với tài liệu gốc
- Đã đối chiếu và gỡ cờ "Cần kỹ sư xác nhận" cho 14 quy tắc ASME IX (bản 2025), 9 quy tắc xem xét RV-* (ASME IX 2025) và 7 quy tắc W-* (IACS UR W28 Rev.3, 9/2025). Mỗi quy tắc ghi nguồn + trang PDF trong trường `src`, hiện ở trang Quy tắc ("Đã đối chiếu: ...").
- Sửa theo tài liệu: QW-405.2 (hàn đứng lên) không còn trong ASME IX 2025 → bỏ R-UPHILL; QW-404.5: A-No. 1 và 2 chứng nhận lẫn nhau; QW-461.9: 3G+4G chỉ F,V,O, 2G+3G+4G mới là mọi tư thế; W28 §4.2.2.4: uốn cạnh khi t ≥ 12 là được phép thay thế, không bắt buộc; W28 §4.2.2.7: độ cứng chỉ bắt buộc khi ReH ≥ 355, giới hạn 350 HV10 (ReH ≤ 420) / 420 HV10 (420–690); W28 §5.7: cận nhiệt lượng QT 38,5 kJ/cm, cấp 890/960 ±10%.
- P-API (API 1104 22nd §5.4 Table 1, tr. 29–30) và P-F101 (DNV-ST-F101 2021 Table C-3, tr. 350–352) đã đối chiếu, viết lại nội dung theo bảng gốc (bản cũ liệt kê biến số của ấn bản trước).
- Còn cờ (chưa có tài liệu đối chiếu): C-STD, C-SOC, quy phạm riêng DNV/ABS/NK/LR/BV, RV-UTS (cần đối chiếu ASME II-A), hệ số vật tư. Bộ tri thức IWE ở Tai-lieu-nguon/10_IWE-tri-thuc (có CHO_APP_KS_HAN.md) – chưa dùng.
- Service worker kshan-v8: tải mạng với cache:'no-cache' để bản mới hiện ngay (GitHub Pages để max-age 600).

## Bản 0.4 (07/12/2026) – Dùng chung dữ liệu cả phòng trên Drive công ty
- src/sync.js: gộp 3 chiều (base/local/remote) theo id bản ghi; cùng sửa một trường → giữ bản người lưu sau, báo xung đột; currentUser/savedAt/lastBackup là của từng máy.
- src/cloud.js: chế độ dùng chung (thư mục gốc trên Drive công ty, nên là Shared drive), dữ liệu ở 00_Du-lieu-ung-dung/kshan-du-lieu.json, sao lưu mỗi ngày ở _sao-luu; quyền OAuth `drive` (app Internal không cần thẩm định). Trước khi lưu kiểm phiên bản tệp, ai vừa lưu thì gộp trước; mỗi phút và khi quay lại cửa sổ thì lấy bản mới.
- Cài đặt → Thư mục dữ liệu chung: dán đường dẫn, Tạo cây thư mục chuẩn (Trưởng phòng), Sao chép link mời (?drive=<id>), Về chế độ cá nhân.
- src/guide.js + trang #/help: hướng dẫn sử dụng, chế độ dữ liệu, thiết lập dùng chung, cây thư mục Drive (01_PQR … 09_Luu-tru, mẫu dự án), quy ước đặt tên.
- Kiểm thử: tests/sync.test.js (9), tests/e2e/shared.js (14, giả lập Google/Drive, 2 người dùng).
- Vẫn cần Google OAuth Client ID (Internal, origin https://cnh.phateco.vn) để dùng thực tế.

## Bản 0.5 (07/12/2026) – Tổng quan + lưu đồ, Hỏi Ks Hàn PHATECO, cài điện thoại
- Tổng quan (pageHome): thẻ số liệu, "Việc của bạn" (chờ duyệt / bị trả lại / nháp), hoạt động gần đây, lưu đồ bấm được (A. lập WPS 8 bước theo vai trò Ks CNH / Trưởng phòng CNH / ứng dụng; B. xem xét tài liệu; C. khi lăn tăn).
- Nút "?" (src/ask.js) – Hỏi Ks Hàn PHATECO: Claude claude-opus-5-5 gọi thẳng từ trình duyệt bằng khoá trên máy; công cụ client `tra_kho_tri_thuc` (tìm trong kho trên máy + quy tắc + PQR/WPS của ứng dụng) và `web_search_20260318`; xử lý tool_use/pause_turn (tối đa 10 vòng). Gửi kèm ngữ cảnh màn hình đang mở (KSApp.context). Đính kèm: chụp ảnh (camera), ảnh (thu ≤1568 px), PDF (document), Excel/Word/văn bản (đọc chữ trên máy). Lịch sử gửi gọn (câu hỏi + câu trả lời).
- Kho tri thức (src/kb.js): gói .json.gz đóng gói bằng tools/dung_kho_tri_thuc.py (bản chạy trên máy: Tai-lieu-nguon/_md_log/), kết quả ở Tai-lieu-nguon/_kho-tri-thuc (kho-co-ban 1,8 MB/5.782 đoạn; kho-mo-rong 6,4 MB/17.017 đoạn). KHÔNG đưa lên GitHub (bản quyền). Nạp ở Cài đặt → Kho tri thức; chế độ dùng chung: Trưởng phòng nạp thì tự tải lên Drive 00_Du-lieu-ung-dung/kho-tri-thuc, máy khác tự tải về khi đăng nhập. Tìm kiếm: bỏ dấu, mã điều khoản nặng ký, từ điển Việt→Anh.
- PWA: manifest có id/scope/maskable icon; nút "Cài đặt ứng dụng" (beforeinstallprompt); chào mừng 4 bước lần đầu vào (tự nhận iPhone/Android/máy tính), xem lại ở Hướng dẫn.
- Kiểm thử: tests/e2e/ask.js (16, giả lập API Anthropic), tests/e2e/shared.js (14).
- Chưa thử với API thật từ container (không có khoá) – lần đầu anh Dũng hỏi thật nên kiểm tra.

## Bản 0.6 (08/12/2026) – Lưu đồ dịch vụ hàn cho khách hàng
- Tổng quan: thêm serviceFlows() dưới lưu đồ A–C: D. Đánh giá và chứng nhận thợ hàn (11 bước); E. Tư vấn, lập WPS/PQR và giám sát (16 bước); F. Đào tạo thợ hàn (7 bước + lộ trình tư thế 5 bậc 1F → 6G, ký hiệu AWS/ISO 6947, bảng SMAW/MIG-MAG/FCAW/SAW/TIG). Thu gọn bằng <details>. Thêm vai trò "Khách / Đăng kiểm / PTN" (.fstep.ext).
- Nội dung gốc (bản đầy đủ, có lưu đồ Mermaid và ghi chú tiêu chuẩn) nằm trong kho tri thức trên máy, không đưa lên GitHub. Vai trò, thời lượng là giả định, chờ cập nhật.

## Bản 0.7 (09/12/2026) – Trang Đào tạo giám sát hàn
- Menu "Đào tạo" (#/training/1..3, src/training.js): khung 3 cấp (đối chiếu CSWIP / AWS / IIW), bảng mô-đun – mục tiêu – chủ đề GS – giờ từng cấp (data/training.js, sinh từ dung_giao_an.py ở kho tri thức trên máy).
- Ôn tập trắc nghiệm: 600 câu tự soạn (data/quiz.js: Cấp 1 150, Cấp 2 300, Cấp 3 150), lọc theo cấp/chủ đề, xáo câu và phương án, chấm điểm, ngưỡng 70%. Anh Dũng đồng ý công khai đáp án (09/12); đề thi chính thức nên dùng câu riêng.
- Không đưa lên: giáo án chi tiết (có trích dàn ý CSWIP/IWE), tình huống Cấp 3, đề mẫu, bộ mẫu VT.
- Cập nhật data/quiz.js khi ngân hàng trên máy đổi: chạy lại đoạn chuyển trong thread (đọc NGAN_HANG_CAU_HOI*.md theo mẫu dòng "N. (GSxx) … A. … B. … C. … D. … — **X**").

## Bản 0.8 (10/12/2026) – Bài giảng tương tác Cấp 1
- Đào tạo › Cấp 1 › "Vào học bài giảng tương tác": 14 bài (1.1–1.13 và TH-1), mỗi bài có mục tiêu, nội dung, hình tương tác, ghi nhớ, câu hỏi kiểm tra nhanh tự chấm, nguồn tham khảo. Đường dẫn `#/training/1/<mã>`.
- Khung: `src/lesson.js` (KSLesson.add / widget / scene3d). Nội dung: `src/lessons/cap1-a..d.js`; hình tương tác: `src/lessons/w-cap1a..e.js`. Thư viện 3D: three.js 0.160 (`lib/three/`, giấy phép MIT), chỉ tải khi trang có hình 3D.
- Hình 3D: liên kết hàn, tư thế 1F–4F/1G–4G/ống 1G–6G, mẫu khuyết tật bề mặt. Mô phỏng: quá trình hàn động, thông số → mặt cắt + nhiệt đầu vào, giải mã ký hiệu que/dây AWS, đối chiếu chứng chỉ vật liệu, thư viện khuyết tật ISO 6520-1 + mô phỏng nguyên nhân, gia nhiệt và đo nhiệt độ (ISO 13916), thước hàn ảo, điều kiện quan sát (ISO 17637), kiểm hạn hiệu chuẩn, đối chiếu WPS minh hoạ, phạm vi chứng chỉ thợ (ASME IX), PT 6 bước, MT hướng từ trường, UT đầu dò góc + A-scan, đọc phim RT, trình tự sửa chữa, khoét bỏ khuyết tật, thẻ từ vựng Anh–Việt (74 từ), câu báo cáo song ngữ, bài kiểm tra VT ảo có chấm điểm và in báo cáo.
- Mô phỏng là giản lược để học nguyên lý, không dùng tính toán thật. WPS, chứng chỉ thợ, tiêu chí trong bài tập là minh hoạ/giả định, có ghi rõ trên trang. Trị số ISO 13916, ISO 17637 tóm tắt từ bản tiêu chuẩn đã nêu; cần kỹ sư đối chiếu bản hiện hành trước khi dùng trong quy trình.
- Kiểm thử: 14 bài hiển thị không lỗi JS (Playwright, có WebGL phần mềm), không tràn ngang trên iPhone 13; unit test 61/8/35/9 đạt. SW cache kshan-v13.

## Bản 0.10 (10/12/2026) – Bài giảng tương tác Cấp 2 (bản 0.9 là Hồ sơ WPS/PQR, PR riêng)
- Đào tạo › Cấp 2 › "Vào học bài giảng tương tác": 20 bài (2.1–2.19 và TH-2), cùng khuôn Cấp 1. Nội dung: `src/lessons/cap2-a..d.js`; hình tương tác mới: `src/lessons/w-cap2a..d.js`; dùng lại nhiều hình của Cấp 1.
- Hình/mô phỏng mới: bài tập phán đoán dạng bảng (`judge`, dữ liệu `K.JUDGE`) và sắp xếp trình tự (`order_game`, `K.ORDER`); rãnh hàn 3D (I/V/X/HV/K/U/J); dựng và đọc ký hiệu hàn ISO 2553 / AWS A2.4; giới hạn ISO 5817 B/C/D; thử kéo, uốn, va đập Charpy, độ cứng Vickers, macro; đọc báo cáo RT; truyền nhiệt; kiểu chuyển dịch MIG/MAG; ký hiệu ISO 2560-A; nhiệt đầu vào; CE(IIW); các dạng nứt; biểu đồ PWHT; biến dạng hàn 3D (góc, co ngang, cong dọc + biện pháp); viết NCR song ngữ; kiểm tra VT ống 3D định vị theo giờ có chấm điểm.
- Tình huống WPS/PQR/thẻ thợ dẫn điều khoản ASME IX (QW-451.1, QW-461.9, QW-406.1, QW-322.1, QW-404.15…); dung sai xác nhận máy hàn ±10% là GIẢ ĐỊNH, cần đối chiếu ISO 17662/EN IEC 60974-14 và quy trình xưởng. Thời lượng/ngưỡng đạt TH-2 là [GĐ].
- Kiểm thử: 20 bài hiển thị không lỗi JS, không tràn ngang trên iPhone 13; unit test 61/8/35/9 đạt. SW cache kshan-v15.

## Bản 0.11 (10/12/2026) – Bài giảng tương tác Cấp 3
- Đào tạo › Cấp 3 › "Vào học bài giảng tương tác": 17 bài (3.1–3.16 và TH-3, 84 giờ). Nội dung: `src/lessons/cap3-a..d.js`; hình tương tác mới: `src/lessons/w-cap3a..d.js`; dùng lại hình của Cấp 1–2.
- Hình/mô phỏng mới: lập ITP (H/W/R/M, dữ liệu `K.ITP`), rà soát hồ sơ bấm đánh dấu sai sót (`doc_review`, dữ liệu `K.REVIEW`: WPS/PQR, báo cáo UT, bộ hồ sơ ống TH-3), chọn phương pháp NDT, bề mặt gãy 3D (dẻo/giòn/mỏi), đường cong chuyển tiếp Charpy, đường cong mỏi S–N dạng IIW, t8/5 và tổ chức HAZ (EN 1011-2 Phụ lục D), hàn khác loại (Cr/Ni tương đương, pha loãng), gia nhiệt theo CET (EN 1011-2 Phụ lục C), đánh giá biểu đồ PWHT (yêu cầu kiểu ASME VIII-1 UCS-56), trình tự hàn tấm có gân, nhật ký thông số lượt hàn, ma trận rủi ro 5×5, xương cá nguyên nhân, viết TQ song ngữ.
- Số liệu (đường cong, FAT, thành phần, chu kỳ hiệu chuẩn, yêu cầu PWHT, thời lượng/ngưỡng TH-3) là ví dụ/giả định, có ghi trên trang; công thức EN 1011-2, IIW, UCS-56 tóm tắt – cần đối chiếu bản gốc trước khi dùng thật.
- Kiểm thử: 17 bài hiển thị không lỗi JS, không tràn ngang trên iPhone 13; unit test 61/8/35/9 đạt. SW cache kshan-v16.

## Bản 0.12 (09/12/2026) – Đào tạo thợ hàn
- Đào tạo › tab "Thợ hàn" (`#/training/T`): 13 mô-đun T.1–T.12 và TH-T theo lưu đồ C (SMAW, MIG/MAG, FCAW, TIG, vận hành SAW; tư thế 1F→6G; bậc 0–4). Khung: `data/training-tho.js`; nội dung: `src/lessons/tho-a.js`, `tho-b.js`; hình mới: `src/lessons/w-tho.js`.
- Hình/mô phỏng mới: tập kéo đường hàn trên màn hình (chấm điểm tốc độ, độ lệch, khuyết tật), góc que 3D theo 8 tư thế 1F–4G, mài điện cực vonfram (màu ISO 6848), vị trí hàn ống theo giờ đồng hồ 5G/6G, sổ theo dõi tay nghề bậc 0–4 (lưu trên máy, in được). Dùng lại nhiều hình của Cấp 1–3.
- Thời lượng, góc que, thông số ví dụ và ngưỡng đạt là giả định [GĐ]; bảng phạm vi chiều dày ISO 9606-1, ASME QW-461.9/QW-322.1 tóm tắt – đối chiếu bản gốc.
- Kiểm thử: 13 bài hiển thị không lỗi JS, không tràn ngang trên iPhone 13; unit test 61/8/35/9 đạt. SW cache kshan-v17.
## Bản 0.13 (9/12/2026) – Hồ sơ WPS/PQR theo DNV-ST-F101
- Menu "Hồ sơ WPS/PQR" (`#/dossier`; logic `src/dossier.js`, giao diện trong `src/app.js`): danh mục hồ sơ mục 0–12 (số tự sinh từ số WPS), thợ theo mã (báo lỗi số dạng CMND/CCCD), nhật ký lượt hàn → tốc độ, nhiệt lượng theo nhóm lượt, bảng tính thông số (PCS) → phạm vi WPS (F101 Table C-3 so với spec dự án, lấy phạm vi hẹp hơn), đánh giá kết quả thử theo App.C [C.6.3.2]–[C.6.3.12], Table C-4, Table 7-5, Table 7-6; xuất cả bộ Word.
- Biểu mẫu PHATECO GIẢ ĐỊNH BM-CNH-01..05 (bìa + danh mục, PCS, PQR, nhật ký lượt hàn trống để in, đánh giá kết quả thử) – thay khi anh Dũng gửi mẫu Word/Excel gốc.
- "Tạo PQR trong kho" từ hồ sơ (141→GTAW, 136→FCAW…); từ PQR lập WPS như cũ. P-No., F-No., A-No. kỹ sư nhập thêm.
- Xem xét tài liệu thêm loại "Báo cáo VT/NDT/thử cơ lý" (quy tắc RV-RPT-*): thiếu số quy trình NDT, tiêu chuẩn chấp nhận, nhân viên NDT; phương pháp thử chỉ ghi "DNV Rules"; thiếu vị trí đứt, sơ đồ độ cứng, căn cứ macro; mã mẫu dùng lại; số CMND/CCCD; chính tả; lỗi Excel. RV-RPT-METHOD và RV-RPT-NDT chưa đối chiếu điều khoản cụ thể (cần kỹ sư xác nhận).
- Lưu đồ Tổng quan: nhánh B "Chứng nhận quy trình mới"; lưu đồ dịch vụ E bước 5–7 dẫn tới hồ sơ.
- Cần kỹ sư xác nhận: hệ số k nhiệt lượng (đang = 1); phạm vi chiều dày khi có H2S; [C.6.3.3] là "should". Hồ sơ mẫu là số liệu bịa; dữ liệu thật dự án không đưa vào kho.
- Kiểm thử: dossier 24, review 41, core 61, io 8, sync 9; e2e dossier 15, shared 14, ask 16.
