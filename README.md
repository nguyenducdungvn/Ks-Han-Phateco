# Ks Hàn PHATECO – Trợ lý Kỹ sư hàn

Ứng dụng web (chạy offline) giúp kỹ sư hàn: quản lý PQR, so khớp yêu cầu dự án với kho PQR theo ASME IX, đăng kiểm tàu (DNV, ABS, NK, LR, BV, VR – nền IACS UR W28), API 1104 và DNV-ST-F101, lập preWPS/WPS có kiểm tra dải áp dụng và luồng duyệt, xuất Word/PDF, dự toán vật tư hàn, **xem xét tài liệu PQR/WPS/chứng chỉ thợ từ ảnh chụp, PDF, Word, Excel** (OCR chạy trong trình duyệt).

**Bản mẫu:** https://cnh.phateco.vn/ (dữ liệu giả định; mỗi người xem có dữ liệu riêng trong trình duyệt của mình).

- Chạy trên máy: mở `index.html` bằng Chrome/Edge, hoặc `npx http-server` trong thư mục này.
- Kiểm thử: `node tests/core.test.js` và `node tests/io.test.js`, `node tests/review.test.js`.
- Thư viện bên thứ ba trong `lib/`: Tesseract.js (Apache-2.0), pdf.js (Apache-2.0), SheetJS CE (Apache-2.0).
- Đặc tả: [docs/DAC-TA.md](docs/DAC-TA.md) · Bàn giao: [HANDOVER.md](HANDOVER.md).

> Quy tắc kỹ thuật và hệ số trong ứng dụng do AI soạn, **cần kỹ sư xác nhận** trước khi dùng thật. Mọi PQR/WPS chỉ có hiệu lực khi người có thẩm quyền duyệt ban hành.
