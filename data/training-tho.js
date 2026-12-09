/* Chương trình đào tạo thợ hàn PHATECO (v0.1 – 09/12/2026), theo lưu đồ C. Thời lượng lý thuyết và tuần thực hành là giả định [GĐ], giảng viên chốt sau. */
(function () {
  const T = window.KS_TRAINING = window.KS_TRAINING || { levels: {}, gs: {} };
  T.levels = T.levels || {};
  T.levels.T = {
    ten: 'Đào tạo thợ hàn – SMAW, MIG/MAG, FCAW, TIG, vận hành SAW (1F → 6G)',
    gio: '50 giờ lý thuyết chung và theo quá trình + thực hành tại xưởng theo bậc (2–14 tuần tuỳ quá trình và bậc mục tiêu) [GĐ]',
    tuong_duong: 'Chuẩn bị thi chứng chỉ thợ hàn theo ISO 9606-1, ASME IX, AWS D1.1, quy phạm đăng kiểm; thợ vận hành theo ISO 14732',
    mods: [
      { ma: 'T.1', ten: 'An toàn lao động khi hàn và cắt', gs: ['GS27'], gio: 4, mt: ['Nhận biết mối nguy ở chỗ hàn, dùng đúng phương tiện bảo vệ', 'Biết khi nào phải dừng việc và báo cáo'] },
      { ma: 'T.2', ten: 'Kiến thức chung: liên kết, tư thế, ký hiệu, đọc WPS', gs: ['GS03', 'GS04', 'GS11'], gio: 6, mt: ['Gọi đúng tên liên kết và tư thế (ASME/AWS và ISO 6947)', 'Đọc thẻ WPS tại chỗ hàn và làm đúng thông số'] },
      { ma: 'T.3', ten: 'Chuẩn bị mép, lắp ghép, hàn đính, gia nhiệt', gs: ['GS03', 'GS23'], gio: 4, mt: ['Kiểm tra góc vát, mặt gốc, khe hở, lệch mép trước khi hàn', 'Hàn đính đúng cách, gia nhiệt và đo nhiệt độ theo WPS'] },
      { ma: 'T.4', ten: 'Khuyết tật hàn và tự kiểm tra bằng mắt', gs: ['GS06', 'GS07'], gio: 6, mt: ['Nhận biết khuyết tật, biết nguyên nhân từ tay nghề và thông số', 'Tự kiểm VT mối hàn của mình trước khi giao'] },
      { ma: 'T.5', ten: 'Kỹ thuật cơ bản: tốc độ, chiều dài hồ quang, góc que/mỏ (bậc 0)', gs: ['GS14'], gio: 4, mt: ['Giữ tốc độ và vị trí đều', 'Hiểu ảnh hưởng của góc và chiều dài hồ quang tới hình dạng đường hàn'] },
      { ma: 'T.6', ten: 'Hàn tay SMAW (que hàn)', gs: ['GS15', 'GS20'], gio: 5, mt: ['Chọn, sấy, giữ que đúng cách', 'Hàn góc và giáp mối các tư thế, nối que, đổi lớp, làm sạch xỉ'] },
      { ma: 'T.7', ten: 'Hàn bán tự động MIG/MAG (GMAW)', gs: ['GS17'], gio: 4, mt: ['Cài đặt máy, dây, khí, tầm với dây', 'Chọn kiểu chuyển dịch theo tư thế, tránh không ngấu'] },
      { ma: 'T.8', ten: 'Hàn dây lõi thuốc FCAW (đóng tàu, đệm sứ)', gs: ['GS17'], gio: 3, mt: ['Hàn giáp mối một phía trên đệm sứ', 'Hàn đứng lên 3G, 3F; xử lý xỉ giữa lớp'] },
      { ma: 'T.9', ten: 'Hàn TIG (GTAW)', gs: ['GS16'], gio: 5, mt: ['Chọn và mài điện cực vonfram, chọn khí, bảo vệ mặt sau', 'Phối hợp tay mỏ – tay que, hàn lót ống'] },
      { ma: 'T.10', ten: 'Thợ vận hành hàn tự động SAW', gs: ['GS18'], gio: 3, mt: ['Chuẩn bị xe hàn, thuốc hàn, tấm dẫn/thoát', 'Chỉnh thông số theo WPS, xử lý lỗi thường gặp'] },
      { ma: 'T.11', ten: 'Hàn ống cố định 5G/6G', gs: ['GS15', 'GS16'], gio: 4, mt: ['Hiểu vị trí theo giờ và thay đổi góc que quanh ống', 'Kỹ thuật lót, nối, điểm dừng, lớp phủ'] },
      { ma: 'T.12', ten: 'Thi chứng chỉ thợ hàn và giữ hiệu lực', gs: ['GS11'], gio: 2, mt: ['Biết quy trình thi, cách thử mẫu', 'Hiểu phạm vi chứng chỉ và điều kiện giữ hiệu lực'] },
      { ma: 'TH-T', ten: 'Lộ trình thực hành bậc 0–4 và sổ theo dõi tay nghề', gs: ['GS07'], gio: 0, mt: ['Luyện theo bậc, tự đánh giá và được giảng viên xác nhận', 'Thi thử theo WPS thật trước khi thi chính thức'] },
    ],
  };
})();
