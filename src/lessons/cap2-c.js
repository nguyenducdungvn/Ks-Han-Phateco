/* Bài giảng Cấp 2 – mô-đun 2.10 đến 2.14 */
(function () {
  const K = KSLesson, A = b => K.add(2, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.JUDGE.proc = {
    intro: 'Giám sát hiện trường: tình huống nào cần can thiệp (dừng / chỉnh / báo cáo)?', opts: ['Bình thường', 'Cần can thiệp'],
    rows: [
      { q: 'MAG ngoài boong, gió thổi mạnh, không che chắn', a: 1, why: 'Gió thổi mất khí bảo vệ → rỗ. Che chắn hoặc đổi quá trình được duyệt (FCAW tự bảo vệ, SMAW) theo WPS.' },
      { q: 'TIG thép không gỉ ống, có khí argon bảo vệ mặt sau, đo oxy trong ống trước khi hàn lót', a: 0, why: 'Đúng thực hành: khí bảo vệ mặt sau, kiểm tra hàm lượng oxy để tránh oxy hoá gốc.' },
      { q: 'SMAW E7018 lấy trực tiếp từ hộp đã mở 2 ngày để ngoài trời', a: 1, why: 'Que bazơ hút ẩm → hydro cao. Phải sấy lại theo hướng dẫn nhà sản xuất, giữ trong ống giữ nhiệt.' },
      { q: 'SAW: thuốc hàn thu hồi qua sàng và tách từ, trộn với thuốc mới theo tỷ lệ quy định', a: 0, why: 'Được phép nếu quy trình cho phép và loại bỏ xỉ, bụi, hạt sắt.' },
      { q: 'TIG: dòng 200 A với điện cực vonfram Ø1,6 mm, đầu điện cực bị chảy', a: 1, why: 'Dòng quá lớn so với cỡ điện cực → ngậm vonfram. Dùng điện cực lớn hơn hoặc giảm dòng theo WPS.' },
      { q: 'MAG chuyển dịch ngắn mạch cho lớp điền tấm 30 mm, WPS ghi chuyển dịch phun', a: 1, why: 'Kiểu chuyển dịch khác WPS (và ASME coi ngắn mạch là biến số riêng); nguy cơ không ngấu thành.' },
      { q: 'FCAW E71T-1C dùng khí 100% CO2 theo đúng WPS', a: 0, why: 'Chữ C trong ký hiệu là khí CO2 – đúng.' },
    ],
  };
  K.JUDGE.hydro = {
    intro: 'Kiểm soát que hàn ít hydro (E7018 / ISO 2560 B) theo quy trình của xưởng (giả định: sấy 350 °C × 2 h, giữ 120–150 °C, ra ngoài tối đa 4 h, sấy lại tối đa 1 lần).', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Que vừa sấy, chuyển sang lò giữ 130 °C, thợ lấy vào ống giữ nhiệt cắm điện', a: 0, why: 'Đúng chuỗi sấy – giữ – ống giữ nhiệt.' },
      { q: 'Que để trong ống giữ nhiệt không cắm điện từ sáng tới chiều (7 h)', a: 1, why: 'Quá thời gian ra ngoài cho phép; trả về, sấy lại hoặc loại theo quy định.' },
      { q: 'Que đã sấy lại 1 lần, hôm nay bị ẩm lại, đem sấy lần 2', a: 1, why: 'Vượt số lần sấy lại cho phép → loại bỏ.' },
      { q: 'Hộp que hút chân không (vacuum pack) còn nguyên, mở ra dùng ngay trong thời gian nhà sản xuất cho phép', a: 0, why: 'Loại đóng gói chân không có thể dùng không cần sấy trong thời hạn ghi trên bao bì.' },
      { q: 'Que rơi xuống nước, lau khô rồi dùng', a: 1, why: 'Loại bỏ – thuốc bọc đã hút nước, có thể bong nứt.' },
    ],
  };

  A({
    ma: '2.10', ten: 'Quá trình hàn chi tiết: SMAW, GTAW, GMAW/FCAW, SAW', gio: 5,
    muc_tieu: ['Kiểm tra thông số hàn thực tế so với WPS cho từng quá trình', 'Nhận biết lỗi đặc trưng và nguyên nhân theo quá trình'],
    phan: [
      { h: 'Ôn cấu tạo và thông số', html: `${wg('process_anim')}${wg('params_sim')}` },
      { h: 'Đặc tính nguồn và điều cần kiểm tra', html: `<table><tr><th>Quá trình</th><th>Đặc tính nguồn</th><th>Kiểm tra khi giám sát</th></tr>
        <tr><td>SMAW (111)</td><td>Dòng không đổi (CC) – dòng ít đổi khi chiều dài hồ quang thay đổi</td><td>Loại, cỡ que; dòng, cực tính; sấy/giữ nhiệt; làm sạch xỉ; chiều dài que tiêu hao/đường hàn (để ước tính tốc độ)</td></tr>
        <tr><td>GTAW (141)</td><td>CC; DCEN cho thép, AC cho nhôm</td><td>Loại, cỡ điện cực vonfram; khí và lưu lượng (cả mặt sau); que bù; dòng; dụng cụ chống gió</td></tr>
        <tr><td>GMAW/FCAW (135/136/138)</td><td>Áp không đổi (CV) – tốc độ cấp dây quyết định dòng</td><td>Tốc độ cấp dây, áp, kiểu chuyển dịch, khí và lưu lượng, chiều dài nhô dây (stick-out), góc súng</td></tr>
        <tr><td>SAW (121)</td><td>CC hoặc CV; một dây hoặc nhiều dây</td><td>Loại dây – thuốc (cặp phân loại), độ ẩm thuốc, độ cao lớp thuốc, dòng, áp, tốc độ, số dây</td></tr></table>` },
      { h: 'Kiểu chuyển dịch kim loại MIG/MAG', html: wg('transfer_modes') },
      { h: 'Tình huống tại hiện trường', html: wg('judge', { k: 'proc' }) },
    ],
    ghi_nho: ['SMAW/TIG dùng nguồn dòng không đổi; MIG/MAG/FCAW dùng nguồn áp không đổi.', 'Chuyển dịch ngắn mạch dễ không ngấu thành ở tấm dày.', 'Mỗi quá trình có lỗi đặc trưng: SMAW xỉ, MAG rỗ do gió/không ngấu, TIG ngậm vonfram, SAW nứt đông đặc.'],
    kiem_tra: [
      ['Với MAG nguồn áp không đổi, dòng điện chủ yếu được chỉnh bằng:', ['Núm dòng', 'Tốc độ cấp dây', 'Lưu lượng khí', 'Góc súng'], 1],
      ['Kiểu chuyển dịch cho phép hàn mọi tư thế với nhiệt trung bình thấp và ít bắn toé:', ['Giọt lớn', 'Phun', 'Xung', 'Không có'], 2],
      ['Ngậm vonfram thường do:', ['Dòng quá cao so với cỡ điện cực / điện cực chạm vũng hàn', 'Gió', 'Que ẩm', 'Tốc độ chậm'], 0],
    ],
    nguon: 'CSWIP 3.1 Sections "MMA, TIG, MIG/MAG/FCAW, SAW"; IWE 1.04–1.10; ISO 4063; ISO/TR 18491 (nhiệt đầu vào hàn xung).',
  });

  A({
    ma: '2.11', ten: 'Vật liệu hàn: phân loại AWS/ISO, bảo quản, kiểm soát hydro', gio: 2,
    muc_tieu: ['Đọc ký hiệu phân loại AWS A5.x và ISO', 'Kiểm soát sấy, giữ nhiệt, hoàn trả que hàn ít hydro'],
    phan: [
      { h: 'Ký hiệu AWS', html: wg('consumable_decoder') },
      { h: 'Ký hiệu ISO 2560-A', html: wg('iso2560') },
      { h: 'Kiểm soát hydro và quản lý vật liệu hàn', html: `<p>Hydro khuếch tán là một trong 4 yếu tố gây nứt nguội. Mức hydro ghi trên ký hiệu: H4, H5, H8, H10, H15 (ml/100 g kim loại hàn). Quy trình kho – xưởng thường gồm: nhận hàng (đối chiếu phân loại, lô, chứng chỉ 3.1 hoặc 2.2 theo yêu cầu), lưu kho khô (độ ẩm, nhiệt độ), sấy theo nhà sản xuất, lò giữ nhiệt, ống giữ nhiệt tại vị trí hàn, sổ cấp phát – hoàn trả, giới hạn số lần sấy lại.</p>${wg('judge', { k: 'hydro' })}` },
    ],
    ghi_nho: ['AWS A5.1 E7018: 70 ksi độ bền kéo; ISO 2560-A E 46…: 460 MPa giới hạn chảy.', 'H5 = hydro khuếch tán ≤ 5 ml/100 g.', 'Sấy – giữ nhiệt – ống giữ nhiệt – giới hạn thời gian ra ngoài – giới hạn số lần sấy lại.'],
    kiem_tra: [
      ['Trong "E 46 3 1Ni B 3 2 H5", số "3" sau 46 chỉ:', ['Tư thế', 'Nhiệt độ đạt 47 J là −30 °C', 'Hydro', 'Đường kính'], 1],
      ['"B" trong ký hiệu ISO 2560-A là:', ['Thuốc bọc bazơ', 'Bột sắt', 'Rutile', 'Cellulose'], 0],
      ['Que E7018 để ngoài lâu hơn thời gian cho phép:', ['Dùng tiếp', 'Trả về sấy lại hoặc loại theo quy định', 'Phơi nắng', 'Dùng cho lớp phủ'], 1],
    ],
    nguon: 'AWS A5.1/A5.1M; ISO 2560:2020; ISO 3690 (đo hydro); CSWIP 3.1 Section "Welding consumables".',
  });

  A({
    ma: '2.12', ten: 'Năng lượng hồ quang và nhiệt đầu vào', gio: 2,
    muc_tieu: ['Tính năng lượng hồ quang và nhiệt đầu vào từ số đo thực tế', 'So sánh với giới hạn trong WPS'],
    phan: [
      { h: 'Công thức và cách đo', html: `<p>Q (kJ/mm) = U × I × 60 / (1000 × v), v tính bằng mm/phút. HI = k × Q (ISO/TR 17671-1: k = 1,0 SAW; 0,8 SMAW, MAG, FCAW; 0,6 TIG, plasma). ASME IX QW-409.1 tính "heat input" theo J/in không nhân k (tương đương Q), và cho phép cách tính theo thể tích kim loại đắp. <b>Phải dùng cùng cách tính với PQR.</b></p>
        <p>Đo tốc độ: đo chiều dài một đường hàn và thời gian hàn bằng đồng hồ bấm giây; với SMAW có thể dùng chiều dài đường hàn trên một que (run-out length). Đo dòng/áp bằng ampe kìm, vôn kế đã hiệu chuẩn, đo áp gần hồ quang. Với nguồn xung/điều khiển số: dùng công suất tức thời trung bình hoặc năng lượng hiển thị của máy (ISO/TR 18491, ASME QW-409.1(c)).</p>` },
      { h: 'Phiếu tính tại hiện trường', html: wg('hi_calc') },
      { h: 'Ảnh hưởng của nhiệt đầu vào', html: `<table><tr><th>Nhiệt đầu vào cao</th><th>Nhiệt đầu vào thấp</th></tr><tr><td>Nguội chậm, HAZ hạt thô → <b>giảm độ dai</b> va đập; biến dạng lớn; năng suất cao</td><td>Nguội nhanh → HAZ <b>cứng</b>, nguy cơ <b>nứt nguội</b>; nguy cơ không ngấu</td></tr></table>${wg('params_sim')}` },
    ],
    ghi_nho: ['Q = U·I·60/(1000·v); HI = k·Q; dùng cùng cách tính với PQR.', 'Cao → giảm độ dai; thấp → tăng độ cứng, nứt nguội.', 'Xung: dùng công suất/năng lượng tức thời.'],
    kiem_tra: [
      ['MAG: U = 28 V, I = 250 A, đường hàn 300 mm trong 60 s. HI (k = 0,8) ≈', ['0,7 kJ/mm', '1,12 kJ/mm', '1,4 kJ/mm', '2,8 kJ/mm'], 1],
      ['Nhiệt đầu vào vượt giới hạn WPS ở kết cấu có yêu cầu va đập dễ làm:', ['Tăng độ dai', 'Giảm độ dai HAZ', 'Giảm biến dạng', 'Không ảnh hưởng'], 1],
    ],
    nguon: 'ISO/TR 17671-1 (trước đây EN 1011-1); ISO/TR 18491; ASME IX QW-409.1.',
  });

  A({
    ma: '2.13', ten: 'Tính hàn của thép; các dạng nứt', gio: 3,
    muc_tieu: ['Giải thích cơ chế nứt nguội (hydro), nứt nóng, rách tầng', 'Nêu biện pháp phòng ngừa ở hiện trường'],
    phan: [
      { h: 'Bốn dạng nứt chính', html: wg('crack_types') },
      { h: 'Đương lượng cacbon', html: `<p>Đương lượng cacbon (CE) gộp ảnh hưởng của các nguyên tố hợp kim tới độ tôi (độ cứng HAZ). CE càng cao, HAZ càng dễ cứng → càng cần gia nhiệt, kiểm soát hydro.</p>${wg('ce_calc')}<p class="mu">Một số tiêu chuẩn dùng công thức khác cho thép cacbon thấp: CET (EN 1011-2 phương pháp B), Pcm (AWS D1.1, API).</p>` },
      { h: 'Thép không gỉ và hàn khác loại (giới thiệu)', html: `<ul><li><b>Thép không gỉ austenit</b>: không cần gia nhiệt; giới hạn nhiệt độ giữa lớp (thường ≤ 150–175 °C) và nhiệt đầu vào để tránh nhạy hoá (kết tủa cacbit crom → ăn mòn giữa hạt) và biến dạng; khí bảo vệ mặt sau; dụng cụ riêng (bàn chải inox) tránh nhiễm sắt.</li><li><b>Hàn thép cacbon với thép không gỉ</b>: chọn vật liệu hàn hợp kim cao hơn (vd. loại 309) để vùng pha loãng không thành martensit; giản đồ Schaeffler/WRC giúp dự đoán tổ chức.</li></ul>` },
    ],
    ghi_nho: ['Nứt hydro cần đủ 4 yếu tố – loại bỏ một yếu tố là phòng được.', 'Nứt đông đặc ở tâm mối hàn sâu – hẹp.', 'Rách tầng: thép Z-quality (EN 10164), đổi thiết kế, buttering.', 'CE(IIW) = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15.'],
    kiem_tra: [
      ['Nứt xuất hiện sau 24 giờ ở chân mối hàn góc thép dày là dấu hiệu của:', ['Nứt đông đặc', 'Nứt hydro (nguội)', 'Rách tầng', 'Nứt tái nhiệt'], 1],
      ['Biện pháp KHÔNG giúp giảm nứt hydro:', ['Que ít hydro sấy đúng', 'Gia nhiệt sơ bộ', 'Hàn nhanh với nhiệt đầu vào rất thấp ở thép CE cao', 'Giữ nhiệt sau hàn'], 2],
      ['C = 0,18; Mn = 1,2; các nguyên tố khác bằng 0. CE(IIW) =', ['0,38', '0,30', '0,20', '1,38'], 0],
      ['Rách tầng xảy ra ở:', ['Tâm mối hàn', 'Kim loại cơ bản chịu kéo theo chiều dày', 'Lớp phủ', 'Ống mỏng'], 1],
    ],
    nguon: 'EN 1011-2 (thép ferit), EN 1011-3 (thép không gỉ); EN 10164 (thép Z); CSWIP 3.1 Sections "Weldability, cracking"; IWE 2.x.',
  });

  A({
    ma: '2.14', ten: 'Gia nhiệt sơ bộ, nhiệt độ giữa lớp, PWHT', gio: 2,
    muc_tieu: ['Kiểm tra gia nhiệt và nhiệt độ giữa lớp theo WPS', 'Đọc biểu đồ PWHT: tốc độ nung, nhiệt độ giữ, thời gian giữ, tốc độ nguội'],
    phan: [
      { h: 'Gia nhiệt và nhiệt độ giữa lớp', html: `${wg('preheat_sim')}<p>Ở Cấp 2 chú ý thêm: phương pháp gia nhiệt (khí, điện trở, cảm ứng) và độ đồng đều; nhiệt độ giữa lớp <b>tối đa</b> (quan trọng với thép yêu cầu va đập và thép không gỉ); <b>giữ nhiệt sau hàn / khử hydro</b> (vd. 200–300 °C trong vài giờ) khi WPS yêu cầu; không để nguội giữa chừng khi hàn dở dang thép nhạy nứt.</p>` },
      { h: 'Xử lý nhiệt sau hàn (PWHT)', html: `<p>Mục đích phổ biến: <b>khử ứng suất dư</b>, ram HAZ (giảm độ cứng), ổn định kích thước, đôi khi để đáp ứng yêu cầu chống ăn mòn ứng suất. Thông số kiểm soát: nhiệt độ bắt đầu kiểm soát, tốc độ nung, nhiệt độ và thời gian giữ, tốc độ nguội, chênh lệch nhiệt giữa các điểm, vị trí và số cặp nhiệt (TC), vùng nung, cách nhiệt. Biểu đồ ghi phải có ngày, mã chi tiết, số hiệu TC, máy ghi đã hiệu chuẩn.</p>${wg('pwht_chart')}` },
    ],
    ghi_nho: ['Nhiệt độ giữa lớp có thể có cả mức tối thiểu và tối đa.', 'PWHT: kiểm 5 thông số – bắt đầu kiểm soát, tốc độ nung, nhiệt độ giữ, thời gian giữ, tốc độ nguội – trên mọi cặp nhiệt.', 'Sai lệch → NCR, kỹ sư đánh giá.'],
    kiem_tra: [
      ['Mục đích phổ biến nhất của PWHT thép C-Mn:', ['Tăng độ cứng', 'Khử ứng suất dư, ram HAZ', 'Làm sạch', 'Tăng tốc độ'], 1],
      ['Biểu đồ PWHT cho thấy một cặp nhiệt giữ 640 °C khi spec 580–620 °C:', ['Chấp nhận vì trung bình đạt', 'Lập NCR, đánh giá ảnh hưởng', 'Xoá cặp nhiệt đó', 'Bỏ qua'], 1],
      ['Giữ nhiệt sau hàn ở 200–300 °C (post-heat) nhằm chủ yếu:', ['Khử ứng suất hoàn toàn', 'Giúp hydro thoát ra', 'Làm đẹp', 'Tăng độ cứng'], 1],
    ],
    nguon: 'ISO 13916; ISO 17663 (chất lượng xử lý nhiệt); ASME BPVC VIII-1 UCS-56 / B31.3 (ví dụ yêu cầu PWHT – tra bản dự án); CSWIP 3.1 Section "Heat treatment".',
  });
})();
