# Đặc tả Ks Hàn PHATECO – Trợ lý Kỹ sư hàn (giai đoạn 1)

Phiên bản: 0.1 (nháp, dựa trên giả định) · Ngày: 07/12/2026 · Người lập: Agent chủ · Người duyệt: anh Dũng (chưa duyệt)

---

## 0. Giả định tạm thời (anh Dũng sửa khi có thông tin thật)

Anh Dũng đồng ý làm trên giả định. Mỗi giả định có mã **GĐ-x**; khi đổi, chỉ cần sửa bảng này và các mục được tham chiếu.

| Mã | Câu hỏi (mục 3.2 bước 1) | Giả định đang dùng | Ảnh hưởng nếu đổi |
|---|---|---|---|
| GĐ-1 | Tiêu chuẩn ưu tiên | **ASME IX** làm trước (biến số cốt yếu, dải áp dụng). Mô hình dữ liệu để sẵn trường cho **AWS D1.1** và **ISO 15614-1 / ISO 9606-1**; quy tắc của chúng làm ở giai đoạn sau. | Thêm bộ quy tắc mới (mục 5), không phải viết lại ứng dụng. |
| GĐ-2 | Mẫu PQR/WPS/WPQ | Chưa có mẫu PHATECO: dùng bố cục theo mẫu gợi ý của ASME IX (QW-482 cho WPS, QW-483 cho PQR, QW-484 cho WPQ), thêm logo/tiêu đề PHATECO. | Khi có mẫu thật, chỉ thay tệp mẫu xuất (mục 6.6). |
| GĐ-3 | Dạng dữ liệu PQR hiện có | Lẫn lộn Excel/PDF/giấy. Giai đoạn 1 nhập tay qua biểu mẫu và nhập hàng loạt từ **Excel/CSV theo mẫu cột của app**. Dữ liệu chạy thử là **PQR giả định**, ghi rõ chữ "DỮ LIỆU MẪU". | Có dữ liệu thật thì nhập qua tệp mẫu cột. |
| GĐ-4 | Nền tảng | **Web chạy trên trình duyệt, offline (PWA)**, dữ liệu lưu trong máy (IndexedDB), sao lưu/khôi phục bằng tệp JSON. Chạy được trên máy tính và điện thoại tại xưởng. Đưa lên mạng bằng Netlify hoặc GitHub Pages. | Giai đoạn sau nâng lên máy chủ + đăng nhập (ví dụ Supabase) nếu nhiều người dùng chung. |
| GĐ-5 | Người duyệt ban hành | **Hai cấp**: Kỹ sư hàn lập → Trưởng phòng QA/QC (Welding Coordinator) duyệt. Tên, chức danh cấu hình trong mục Cài đặt. | Thêm cấp ký thứ ba (khách hàng/TPI) chỉ là thêm một bước trong luồng duyệt. |
| GĐ-6 | Người dùng cùng lúc | **1 đến 3 người**, mỗi người dữ liệu trên máy mình, trao đổi bằng tệp xuất/nhập. | Trên 3 người dùng chung dữ liệu thì cần GĐ-4 phương án máy chủ. |
| GĐ-7 | Tính chế độ hàn (dòng, áp, số đường như SoloWeld) | **Không làm** trong giai đoạn 1; chỉ tính **vật tư hàn**. Thông số điện lấy từ PQR/WPS do kỹ sư nhập. | Thêm module ở giai đoạn sau. |

Lưu ý quyền riêng tư: không đưa dữ liệu khách hàng thật vào bản chạy thử công khai.

---

## 1. Mục tiêu giai đoạn 1 (24 giờ)

1. **Kho PQR**: nhập, tra cứu, lọc; kiểm tra dải áp dụng cho yêu cầu mới.
2. **preWPS**: từ yêu cầu dự án, tìm PQR đáp ứng; nêu rõ PQR nào đạt, biến số nào thiếu hoặc vượt dải.
3. **WPS**: lập từ PQR, kiểm tra dải, qua duyệt, xuất PDF/Word.
4. **Tính vật tư hàn** theo danh mục mối hàn, có hệ số hao hụt.

Giai đoạn 2 (ngoài 24 giờ này): ghi thông số khi hàn PQR/thợ, phiếu yêu cầu thử, đọc kết quả từ ảnh/PDF/Word/Excel, đánh giá thợ hàn, chứng nhận và thẻ thợ.

Ngoài phạm vi: ERP, ký số tự động, lương/nhân sự thợ.

---

## 2. Nguyên tắc bắt buộc (áp dụng mọi màn hình)

- **N1 – Không bịa số liệu.** Mọi giới hạn kỹ thuật (dải chiều dày, nhóm vật liệu, biến số cốt yếu, hệ số hao hụt, khối lượng riêng) nằm trong **bảng quy tắc có trường nguồn** (tiêu chuẩn, phiên bản, điều khoản). App không tự sinh giới hạn nào ngoài bảng này.
- **N2 – Truy được nguồn.** Mỗi kết luận "đạt/không đạt" hiển thị: điều khoản (ví dụ "ASME IX QW-451.1"), PQR gốc, giá trị so sánh.
- **N3 – "Cần kỹ sư xác nhận".** Quy tắc nào chưa được kỹ sư kiểm lại với bản tiêu chuẩn đang dùng mang cờ `chua_xac_nhan` và hiển thị nhãn vàng **"Cần kỹ sư xác nhận"** ở mọi kết quả dùng đến nó. Toàn bộ bảng quy tắc ban đầu do AI soạn đều mang cờ này cho đến khi kỹ sư tích xác nhận.
- **N4 – Con người duyệt.** PQR chính thức, WPS, chứng nhận chỉ đổi sang trạng thái "Ban hành" khi người có quyền duyệt bấm duyệt. AI/app chỉ ở trạng thái "Đề xuất".
- **N5 – Lịch sử phiên bản.** Mỗi lần lưu tạo phiên bản mới: số phiên bản, người tạo, thời gian, người duyệt, ghi chú thay đổi. Tài liệu đã ban hành không sửa đè; muốn sửa phải tạo bản sửa đổi (Rev).
- **N6 – Ngôn ngữ.** Giao diện tiếng Việt, giữ thuật ngữ tiếng Anh trong ngoặc (ví dụ "Nhiệt độ gia nhiệt (Preheat)").

---

## 3. Người dùng và quyền

| Vai trò | Quyền |
|---|---|
| Kỹ sư hàn | Tạo/sửa PQR nháp, preWPS, WPS nháp, bảng vật tư; gửi duyệt |
| Người duyệt (Trưởng phòng QA/QC – GĐ-5) | Duyệt/từ chối kèm lý do; xác nhận quy tắc kỹ thuật (bỏ cờ N3) |
| Quản trị | Cài đặt công ty, danh sách người dùng, sao lưu/khôi phục |

Giai đoạn 1 offline nên "đăng nhập" là chọn người dùng + mã PIN cục bộ (chỉ để ghi tên vào lịch sử, **không phải bảo mật thật**; ghi rõ điều này trong màn hình Cài đặt).

---

## 4. Mô hình dữ liệu (rút gọn)

- **PQR**: số PQR, Rev, tiêu chuẩn + phiên bản, ngày, WPS hỗ trợ; quá trình hàn (ISO 4063 + mã ASME/AWS: SMAW 111, GTAW 141, GMAW 135, FCAW 136, SAW 121…); loại mối (giáp mối/góc), dạng (tấm/ống), đường kính ống; vật liệu cơ bản 1 và 2 (mác, P-No., Group No.); chiều dày mẫu T; chiều dày kim loại đắp t theo từng quá trình; vật liệu hàn (SFA, AWS class, F-No., A-No., đường kính); khí bảo vệ; vị trí hàn và chiều hàn; preheat, nhiệt độ giữa lớp tối đa; PWHT (nhiệt độ, thời gian); đặc tính điện (loại dòng, cực tính, dải I, U, tốc độ, nhiệt lượng); kỹ thuật (lắc/không, nhiều/một đường); có yêu cầu va đập không; kết quả thử (kéo, uốn, va đập, độ cứng, macro, NDT) + tệp đính kèm; trạng thái; lịch sử.
- **Yêu cầu dự án**: tên dự án, khách hàng, tiêu chuẩn, spec khách hàng, vật liệu 1/2, chiều dày, đường kính, loại mối, vị trí, yêu cầu va đập/độ cứng, PWHT, điều kiện làm việc, ghi chú.
- **preWPS / WPS**: tham chiếu yêu cầu dự án, danh sách PQR hỗ trợ, các biến số và dải được chọn, kết quả kiểm tra dải, trạng thái, lịch sử.
- **Quy tắc (rule)**: mã, tiêu chuẩn, phiên bản, điều khoản, mô tả, loại biến số (cốt yếu / cốt yếu bổ sung / không cốt yếu), dữ liệu dải, cờ xác nhận, người xác nhận, ngày.
- **Danh mục mối hàn** và **bảng vật tư** (mục 7).

---

## 5. Kiểm tra dải áp dụng (lõi kỹ thuật)

### 5.1 Cách làm
So từng biến số của yêu cầu (hoặc WPS) với dải mà PQR chứng nhận, theo bảng quy tắc. Kết quả mỗi biến số: **Đạt / Không đạt / Thiếu dữ liệu / Cần kỹ sư xác nhận**, kèm điều khoản.

### 5.2 Bộ quy tắc ASME IX ban đầu (tất cả mang cờ "Cần kỹ sư xác nhận" đến khi duyệt)

Các nhóm biến số giai đoạn 1 kiểm tra:

| Nhóm | Điều khoản tham chiếu | Nội dung kiểm tra |
|---|---|---|
| Chiều dày kim loại cơ bản và kim loại đắp | QW-451.1 (giáp mối, thử kéo/uốn ngang), QW-403.8, QW-404.30 | T, t của yêu cầu nằm trong dải min–max suy ra từ T, t của PQR |
| Nhóm vật liệu cơ bản | QW-403.11, QW-422, QW-424 | P-No. (và Group No. khi có va đập) trùng hoặc được phép theo QW-424 |
| Vật liệu hàn | QW-404.4 (F-No.), QW-404.5 (A-No.), QW-432, QW-442 | F-No., A-No. trùng PQR |
| Quá trình hàn | QW-401, QW-250 | Quá trình yêu cầu có trong PQR |
| Preheat | QW-406.1 | Giảm quá giới hạn cho phép so với PQR → không đạt |
| PWHT | QW-407.1, QW-407.2 | Điều kiện PWHT trùng loại với PQR |
| Va đập (khi có yêu cầu) | QW-403.6, QW-405.2, QW-409.1, QW-406.3 | Biến số cốt yếu bổ sung: dải chiều dày nhỏ nhất, vị trí đứng lên, nhiệt lượng, nhiệt độ giữa lớp |
| Khí bảo vệ | QW-408.2 | Loại khí đơn/hỗn hợp trùng PQR |

Dải chiều dày theo QW-451.1 sẽ được nhập thành bảng dữ liệu (theo khoảng T của mẫu thử → min/max được chứng nhận) **từ bản ASME IX PHATECO đang dùng**; Agent triển khai soạn bảng từ hiểu biết chung, gắn cờ N3, kỹ sư đối chiếu lại bản gốc trước khi dùng thật. Ghi chú các ngoại lệ (ví dụ giới hạn khi có va đập, ngắn mạch GMAW) là quy tắc riêng.

### 5.3 Ba lỗi cố tình phải bắt được (tiêu chí 1.8)
1. **Vượt dải chiều dày**: yêu cầu T lớn hơn max suy từ PQR → "Không đạt – QW-451.1".
2. **Sai nhóm vật liệu**: P-No. yêu cầu khác P-No. PQR, không có quy tắc cho phép → "Không đạt – QW-403.11/QW-424".
3. **Thiếu thông số cốt yếu**: PQR hoặc WPS thiếu một biến số cốt yếu bắt buộc (ví dụ F-No., PWHT) → "Thiếu dữ liệu" và chặn không cho gửi duyệt.

---

## 6. Chức năng chi tiết và tiêu chí nghiệm thu

Mã tiêu chí **NT-x** dùng cho Agent kiểm tra.

### 6.1 Kho PQR
- Biểu mẫu nhập theo nhóm (Chung / Vật liệu / Vật liệu hàn / Vị trí / Nhiệt / Điện / Kết quả thử / Đính kèm), kiểm tra trường bắt buộc.
- Nhập hàng loạt từ Excel/CSV theo tệp mẫu tải về từ app; báo dòng lỗi.
- Danh sách có tìm kiếm và lọc theo tiêu chuẩn, quá trình, P-No., khoảng chiều dày, F-No., có va đập, PWHT, trạng thái.
- Chi tiết PQR hiển thị dải áp dụng suy ra (kèm điều khoản, nhãn N3).

**NT-1** Nhập 1 PQR mẫu bằng tay, lưu, tìm lại được bằng từng bộ lọc vật liệu / chiều dày / quá trình.
**NT-2** Nhập tệp CSV 5 PQR mẫu, đủ 5 bản; một dòng lỗi cố tình bị báo đúng số dòng.
**NT-3** Thiếu trường bắt buộc thì không lưu được ở trạng thái "Hoàn chỉnh" (chỉ lưu nháp).

### 6.2 Yêu cầu dự án và preWPS
- Nhập yêu cầu dự án (mục 4).
- Bấm "Tìm PQR phù hợp": bảng xếp hạng PQR, mỗi PQR có bảng so sánh biến số (Đạt/Không đạt/Thiếu/Cần xác nhận + điều khoản).
- Chọn một hoặc nhiều PQR (ví dụ lót GTAW + điền SMAW) → sinh preWPS nháp.
- Nếu không PQR nào đạt: liệt kê biến số còn thiếu và **đề xuất thông số cần có của PQR mới** (chỉ ghi các biến cần đạt, không bịa giá trị dòng/áp).

**NT-4** Với yêu cầu mẫu, app chỉ đúng PQR đáp ứng và nêu đúng lý do các PQR không đạt.
**NT-5** Ba lỗi cố tình mục 5.3 đều bị phát hiện, mỗi lỗi có điều khoản.

### 6.3 WPS
- Lập từ preWPS hoặc trực tiếp từ PQR; mọi trường lấy từ PQR có liên kết nguồn.
- Sửa giá trị ngoài dải → cảnh báo đỏ, không gửi duyệt được.
- Luồng: Nháp → Gửi duyệt → Ban hành / Trả lại (bắt buộc lý do). Ban hành khoá sửa; sửa phải tạo Rev mới.
- Xuất **PDF** (in từ trình duyệt theo khổ A4) và **Word (.docx)** theo mẫu GĐ-2; có ô ký Lập/Duyệt, số Rev, ngày, PQR hỗ trợ, nhãn "Cần kỹ sư xác nhận" nếu còn.

**NT-6** Tạo WPS từ PQR mẫu, xuất PDF và Word mở được, đủ các mục theo mẫu QW-482.
**NT-7** WPS chưa duyệt không có chữ "Ban hành"; sau duyệt có tên người duyệt, ngày; sửa đổi tạo Rev 1, giữ Rev 0.

### 6.4 Tính vật tư hàn
Xem mục 7.

**NT-8** Danh mục mối hàn mẫu: kết quả khớp tính tay (sai số ≤ 1%).
**NT-9** Ca đối chiếu với tệp tham khảo `ParamApp_136_2026-12-06.csv`: vát V một phía, t = 20 mm, b = 2 mm, c = 2 mm, α = 60°, phần nhô 26,8 mm² → diện tích rãnh 227,1 mm², kim loại đắp ≈ 1,99 kg/m (tính tay: 20×2 + 18²×tan30° = 227,06 mm²; (227,06 + 26,8) mm² × 7,85 g/cm³ ≈ 1,993 kg/m).

### 6.5 Cài đặt, sao lưu, lịch sử
- Thông tin công ty, logo, người dùng, người duyệt.
- Bảng quy tắc: xem, sửa, xác nhận (bỏ cờ N3) – chỉ người duyệt.
- Bảng hệ số vật tư (hiệu suất đắp, khối lượng riêng) – có nguồn, có cờ N3.
- Sao lưu toàn bộ dữ liệu ra JSON, khôi phục từ JSON.

**NT-10** Sao lưu → xoá dữ liệu trình duyệt → khôi phục: dữ liệu và lịch sử đầy đủ.
**NT-11** Mỗi tài liệu xem được lịch sử phiên bản (ai, khi nào, đổi gì).

### 6.6 Giao diện
- Tiếng Việt + thuật ngữ Anh; dùng được trên điện thoại (màn 360 px) và máy tính.
- Bố cục theo trang chủ demo hiện có trong thư mục.

**NT-12** Các màn chính dùng được trên màn hình rộng 360 px, không vỡ bố cục.
**NT-13** Chạy offline sau lần tải đầu (PWA).

---

## 7. Tính vật tư hàn

### 7.1 Đầu vào – danh mục mối hàn
Mỗi dòng: mã mối, WPS áp dụng, kiểu liên kết (vát V 1 phía, X 2 phía, chữ I, mối góc…), chiều dày t, khe hở b, mép cùn c, góc vát α, cạnh mối góc a/z, chiều dài (m) hoặc đường kính ống × số mối, số lượng, quá trình cho lót/điền/phủ.

### 7.2 Công thức
- Diện tích rãnh theo hình học (ví dụ vát V 1 phía: A = b·t + (t − c)²·tan(α/2); mối góc cạnh z: A = z²/2), cộng phần nhô (nhập tay hoặc hệ số theo bảng có nguồn).
- Khối lượng kim loại đắp = A × L × ρ (ρ theo vật liệu, có nguồn).
- Vật liệu hàn cần mua = kim loại đắp ÷ hiệu suất đắp của quá trình × (1 + hệ số hao hụt dự phòng).
- Khí bảo vệ = lưu lượng × thời gian hồ quang (thời gian hồ quang từ tốc độ đắp kỹ sư nhập; không có thì để trống, không đoán).
- Thuốc hàn SAW = tỉ lệ thuốc/dây theo bảng có nguồn.
- Mọi hệ số (hiệu suất đắp, hao hụt, tỉ lệ thuốc) lấy từ bảng hệ số có cờ N3; người dùng sửa được từng dự án.

### 7.3 Đầu ra
Bảng theo mối, tổng theo loại vật liệu hàn (AWS class + đường kính), số kg làm tròn lên theo quy cách đóng gói (nhập quy cách), xuất Excel và PDF; mỗi số có ghi công thức và hệ số đã dùng.

---

## 7A. Đăng kiểm tàu và đường ống (bổ sung 07/12/2026)
Yêu cầu của anh Dũng: khách hàng đóng tàu làm theo DNV, ABS, NK, LR, BV, VR; đường ống theo API 1104; ống ngầm theo DNV F101/F118.

| Tiêu chuẩn | Dùng cho | Ứng dụng kiểm | Nguồn đã xem |
|---|---|---|---|
| IACS UR W28 | Thép thân tàu, công trình biển. Nền chung của DNV, ABS, NK, LR, BV (thành viên IACS) | Chiều dày §5 Table 2; cấp thép §5.2.1; tư thế §5.4; nhiệt lượng §5.7; preheat/giữa lớp §5.8; vật liệu hàn §5.6; thử nghiệm §4.2.2 | IRS Classification Notes "Welding procedure qualification tests of steels for hull construction and marine structures", 7/2026 (dựa trên UR W28) |
| Quy phạm từng đăng kiểm | DNV-RU-SHIP Pt.2 Ch.4; ABS Rules for Materials and Welding Part 2; ClassNK Part M; LR Rules for Materials; BV NR216 (01/2025); VR: QCVN 21:2015/BGTVT Phần 6 | Trường "Đăng kiểm"; khác đăng kiểm → cần đăng kiểm dự án chấp nhận | Trang/PDF chính thức của ABS, LR, BV; DNV, NK, VR: chưa mở được bản gốc |
| API 1104 (22nd ed., 2021) | Đường ống dẫn | Nhắc bảng biến số cốt yếu; so quá trình, mác ống, preheat, PWHT | Trang thông báo API 1104 |
| DNV-ST-F101 App.C | Ống ngầm biển | Như trên | — |
| DNV-RP-F118 | AUT mối hàn vòng ống | Chỉ ghi chú: chứng nhận hệ thống siêu âm tự động, không phải quy trình hàn | Trang DNV-RP-F118 |

Giả định GĐ-8: VR (không là thành viên IACS) tạm kiểm theo nền UR W28 – cần kỹ sư xác nhận với QCVN 21. Mọi quy tắc W-*, C-*, P-* ở trạng thái "Cần kỹ sư xác nhận".

## 8. Kỹ thuật triển khai

- Ứng dụng web một trang, HTML/CSS/JavaScript thuần (không cần máy chủ), thư viện đóng gói sẵn trong thư mục để chạy offline: tạo .docx, đọc/ghi Excel.
- Lưu IndexedDB; PWA (service worker + manifest).
- Cấu trúc thư mục theo đầu bài: `docs/`, `data/` (quy tắc, hệ số, PQR mẫu), `templates/`, `src/`, `tests/`, `HANDOVER.md`.
- Kiểm thử tự động cho phần lõi (kiểm tra dải, tính vật tư) bằng tệp test chạy trên Node; kiểm thử giao diện theo kịch bản tay của Agent kiểm tra.
- Mã nguồn lưu trong thư mục máy anh Dũng; đưa lên GitHub/Netlify khi anh đồng ý.

---

## 9. Kế hoạch, thời gian và ngân sách

| Bước | Vai trò | Thời gian | Ngân sách (USD) |
|---|---|---|---|
| Chốt phạm vi, đặc tả (xong) | Agent chủ | 2 h | ~5 (đã dùng ước tính ~3) |
| Dữ liệu quy tắc + PQR mẫu, lõi kiểm tra dải, tính vật tư | Triển khai | 6 h | 25 |
| Giao diện, WPS, xuất PDF/Word, PWA | Triển khai | 8 h | 30 |
| Kiểm tra theo NT-1 → NT-13, trả lại sửa | Kiểm tra | 6 h | 25 |
| Bàn giao, HANDOVER.md | Agent chủ | 2 h | 5 |
| Dự phòng | | | 10 |
| **Tổng** | | **24 h** | **100** |

Mức dùng token là **ước tính** (không có đồng hồ đo chính xác trong phiên này); báo lại ở mỗi mốc và hỏi anh trước khi vượt 100 USD.

---

## 10. Rủi ro

- Sai dải áp dụng → WPS không hợp lệ: quy tắc có nguồn + cờ N3 + người duyệt (N4).
- Bảng quy tắc do AI soạn có thể sai so với phiên bản tiêu chuẩn PHATECO đang dùng → bắt buộc kỹ sư xác nhận trước khi dùng thật.
- Dữ liệu chỉ nằm trên một máy (GĐ-4) → nhắc sao lưu JSON định kỳ.
- Mẫu xuất chưa phải mẫu PHATECO (GĐ-2) → cần thay khi có mẫu.

## 11. Việc anh Dũng cần làm sau (không chặn tiến độ)

1. Xác nhận hoặc sửa các giả định GĐ-1 đến GĐ-7.
2. Gửi mẫu PQR/WPS/WPQ PHATECO (nếu có) và vài PQR thật vào thư mục.
3. Chỉ định người duyệt bảng quy tắc kỹ thuật.
