/* Bài giảng Cấp 1 – mô-đun 1.10 đến 1.13 và thực hành TH-1 */
(function () {
  const A = (cap, b) => KSLesson.add(cap, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  A(1, {
    ma: '1.10', ten: 'Nhập môn WPS và chứng chỉ thợ hàn', gio: 2,
    muc_tieu: ['Phân biệt WPS, PQR, WPQ', 'Đọc thông số chính trên WPS và đối chiếu với số đo thực tế', 'Kiểm tra chứng chỉ thợ còn hiệu lực và đúng phạm vi công việc'],
    phan: [
      { h: 'Ba loại hồ sơ cần phân biệt', html: `
        <div class="cols3"><div><h3>WPS</h3><b>Đặc tính quy trình hàn</b> (Welding Procedure Specification): "công thức" hướng dẫn thợ hàn – quá trình, vật liệu, rãnh, tư thế, vật liệu hàn, dải dòng/áp/tốc độ, gia nhiệt. Treo/phát tại vị trí hàn.</div>
        <div><h3>PQR / WPQR</h3><b>Biên bản chứng nhận quy trình</b>: ghi thông số <b>thực tế</b> khi hàn mẫu và kết quả thử cơ tính, NDT. Là bằng chứng để WPS được phép dùng. Thường không phát cho thợ.</div>
        <div><h3>WPQ / chứng chỉ thợ</h3><b>Chứng nhận kỹ năng thợ hàn</b> (ASME IX: WPQ; ISO 9606-1; AWS D1.1; quy phạm đăng kiểm). Xác định thợ được hàn trong <b>phạm vi</b> nào.</div></div>
        <div class="callout">Giám sát viên cấp 1 không lập hay duyệt WPS. Nhiệm vụ: <b>kiểm tra thợ đang làm đúng WPS đã duyệt</b> và <b>thợ có chứng chỉ phù hợp</b>; thấy sai thì dừng, ghi nhận và báo cáo.</div>` },
      { h: 'Đọc WPS và đối chiếu số đo', html: `<p>Các mục cần nắm: số WPS và lần sửa đổi, PQR hỗ trợ, quá trình, kim loại cơ bản và dải chiều dày, thiết kế rãnh và dung sai lắp ghép, tư thế và hướng hàn, vật liệu hàn (phân loại, đường kính), khí, dòng – cực tính, dải dòng/áp/tốc độ cho từng lớp, gia nhiệt và nhiệt độ giữa lớp, xử lý nhiệt sau hàn.</p>${wg('wps_check')}` },
      { h: 'Kiểm tra chứng chỉ thợ hàn', html: `
        <ol><li><b>Đúng người:</b> mã thợ / ảnh trên chứng chỉ khớp với người đang hàn.</li>
        <li><b>Còn hiệu lực:</b> ngày cấp; hồ sơ duy trì (ASME IX: không quá 6 tháng không hàn bằng quá trình đó; ISO 9606-1: xác nhận mỗi 6 tháng và gia hạn định kỳ theo phương án ghi trên chứng chỉ).</li>
        <li><b>Đúng phạm vi:</b> quá trình, loại vật liệu hàn (F-No. / nhóm), loại mối hàn (rãnh / góc), chiều dày, đường kính ống, tư thế, có/không đệm lót, hướng hàn đứng.</li></ol>${wg('welder_card')}` },
    ],
    ghi_nho: ['WPS = hướng dẫn; PQR = bằng chứng; WPQ = kỹ năng thợ.', 'Mọi số đo phải nằm trong dải của WPS; vật liệu hàn không được tự thay.', 'Chứng chỉ thợ: đúng người – còn hiệu lực – đúng phạm vi.'],
    kiem_tra: [
      ['Tài liệu ghi thông số thực tế khi hàn mẫu và kết quả thử là:', ['WPS', 'PQR', 'WPQ', 'ITP'], 1],
      ['Thợ hàn được chứng nhận ASME IX ở tư thế 3G (tấm, rãnh) được hàn rãnh tư thế:', ['Chỉ 3G', 'F và V', 'Mọi tư thế', 'F và H'], 1],
      ['Theo ASME IX QW-322.1, chứng chỉ thợ hết hiệu lực khi thợ không hàn bằng quá trình đó trong:', ['1 tháng', '3 tháng', '6 tháng', '2 năm'], 2],
      ['Dòng đo được nằm ngoài dải WPS, giám sát viên cấp 1:', ['Tự sửa WPS', 'Yêu cầu chỉnh lại, ghi nhận và báo cáo', 'Bỏ qua nếu mối hàn đẹp', 'Ký chấp nhận'], 1],
    ],
    nguon: 'ASME BPVC Section IX 2025 (QW-200, QW-300, QW-322.1, QW-452.1(b), QW-461.9); ISO 15609-1 (WPS), ISO 15614-1 (WPQR), ISO 9606-1 (thợ hàn); CSWIP 3.0 Section "Welding procedures and welder qualification".',
  });

  A(1, {
    ma: '1.11', ten: 'Nhập môn NDT (PT, MT, UT, RT)', gio: 2,
    muc_tieu: ['Nêu nguyên lý, ưu – nhược và phạm vi dùng của PT, MT, UT, RT', 'Biết VT là bước bắt buộc trước các phương pháp NDT khác', 'Đọc được thông tin chính trên báo cáo NDT'],
    phan: [
      { h: 'Vị trí của NDT trong kiểm tra mối hàn', html: `
        <p><b>Kiểm tra bằng mắt (VT) luôn làm trước</b>: phát hiện khuyết tật bề mặt, xác nhận bề mặt đủ sạch, đủ phẳng cho NDT tiếp theo. Sau đó dự án chỉ định phương pháp, phạm vi (% mối hàn), thời điểm (vd. sau 24/48 giờ với thép cường độ cao) và tiêu chí chấp nhận.</p>
        <table><tr><th>Phương pháp</th><th>Phát hiện</th><th>Vật liệu</th><th>Ưu</th><th>Hạn chế</th></tr>
        <tr><td>PT – thẩm thấu</td><td>Khuyết tật <b>hở ra bề mặt</b></td><td>Mọi vật liệu không xốp</td><td>Rẻ, đơn giản, cả thép không gỉ, nhôm</td><td>Chỉ bề mặt hở, cần sạch, mất thời gian chờ</td></tr>
        <tr><td>MT – bột từ</td><td>Bề mặt và <b>sát bề mặt</b></td><td>Chỉ <b>sắt từ</b></td><td>Nhanh, nhạy với nứt</td><td>Không dùng cho austenit, nhôm; phụ thuộc hướng từ trường</td></tr>
        <tr><td>UT – siêu âm</td><td><b>Bên trong</b>, tốt với khuyết tật <b>phẳng</b> (nứt, không ngấu)</td><td>Hầu hết kim loại</td><td>Biết độ sâu, không bức xạ, tấm dày</td><td>Cần người có kỹ năng cao, khó với vật mỏng/hạt thô</td></tr>
        <tr><td>RT – chụp ảnh bức xạ</td><td><b>Bên trong</b>, tốt với khuyết tật <b>thể tích</b> (rỗ, xỉ)</td><td>Hầu hết vật liệu</td><td>Có phim/ảnh lưu hồ sơ</td><td>An toàn bức xạ, khó phát hiện nứt nằm lệch tia, chậm</td></tr></table>
        <p>Người thực hiện và ký báo cáo NDT phải có chứng chỉ theo <b>ISO 9712</b> (hoặc hệ được hợp đồng chỉ định như ASNT SNT-TC-1A). Giám sát viên cấp 1 không thực hiện NDT nếu không có chứng chỉ đó.</p>` },
      { h: 'PT – kiểm tra thẩm thấu: 6 bước', html: wg('pt_steps') },
      { h: 'MT – kiểm tra bột từ: hướng từ trường', html: wg('mt_sim') },
      { h: 'UT – siêu âm đầu dò góc', html: `<p>Đầu dò phát sóng siêu âm đi vào thép theo góc (45°, 60°, 70°). Khi sóng gặp mặt phản xạ (nứt, không ngấu), tiếng vọng quay về và hiện thành "xung" trên màn hình A-scan. Vị trí xung theo trục ngang cho biết <b>quãng đường âm</b>, từ đó tính độ sâu và khoảng cách. Di chuyển đầu dò để tìm khuyết tật:</p>${wg('ut_sim')}
        <p class="mu">Mô phỏng giản lược: tia coi như một đường có độ rộng nhỏ, không tính suy giảm, góc khúc xạ thực, hiệu chuẩn thang đo. Đủ để hiểu nguyên lý chân 1 – chân 2 (skip).</p>` },
      { h: 'RT – đọc phim cơ bản', html: `<p>Tia X hoặc gamma xuyên qua mối hàn; chỗ có lỗ hổng (rỗ, xỉ, không ngấu) cản tia ít hơn nên phim <b>tối hơn</b>; vật liệu đặc hơn thép (vonfram) làm phim <b>sáng hơn</b>. Giám sát viên cấp 1 cần nhận ra hình dạng chỉ thị cơ bản; việc đánh giá phim do người có chứng chỉ RT cấp 2 trở lên thực hiện.</p>${wg('rt_film')}` },
      { h: 'Đọc báo cáo NDT', html: `<p>Kiểm tra: số mối hàn và vị trí/khoảng đã kiểm tra khớp yêu cầu; quy trình NDT và kỹ thuật; thiết bị, độ nhạy (vật chỉ thị chất lượng ảnh – IQI với RT, mức chuẩn với UT); tiêu chí chấp nhận được dẫn; kết luận; tên, cấp, số chứng chỉ người thực hiện; ngày kiểm tra (đúng thời gian chờ nếu có).</p>` },
    ],
    ghi_nho: ['VT trước, NDT sau.', 'PT: hở bề mặt, mọi vật liệu không xốp. MT: sắt từ, bề mặt và sát bề mặt, từ hoá hai hướng.', 'UT: tốt cho khuyết tật phẳng, biết độ sâu. RT: tốt cho khuyết tật thể tích, có phim lưu.', 'Người làm và ký NDT phải có chứng chỉ (ISO 9712 hoặc tương đương).'],
    kiem_tra: [
      ['Kiểm tra nứt bề mặt mối hàn thép không gỉ austenit, chọn:', ['MT', 'PT', 'Chỉ RT', 'Đo độ cứng'], 1],
      ['Với MT dùng gông từ, vết nứt dễ bị bỏ sót khi:', ['Vuông góc với từ trường', 'Song song với từ trường', 'Nằm ở bề mặt', 'Dài'], 1],
      ['Trên phim RT, ngậm vonfram hiện ra:', ['Đốm tối', 'Đốm sáng', 'Đường tối thẳng', 'Không thấy'], 1],
      ['Phương pháp phát hiện tốt nhất không ngấu thành trong mối hàn dày:', ['VT', 'PT', 'UT', 'MT'], 2],
      ['Ở bước lau chất thấm thừa trong PT nên:', ['Xịt dung môi trực tiếp lên bề mặt', 'Lau bằng giẻ sạch, rồi giẻ thấm dung môi', 'Rửa bằng nước áp lực cao', 'Không cần lau'], 1],
    ],
    nguon: 'ISO 17635 (chọn phương pháp NDT mối hàn); ISO 3452-1 (PT); ISO 17638 (MT); ISO 17640 (UT); ISO 17636-1 (RT); ISO 9712 (chứng nhận nhân sự NDT); CSWIP 3.0 Section "NDT".',
  });

  A(1, {
    ma: '1.12', ten: 'Hàn sửa chữa: nhận biết, đánh dấu, ghi nhận', gio: 1.5,
    muc_tieu: ['Đánh dấu vị trí khuyết tật cần sửa đúng quy định', 'Nắm trình tự sửa chữa chuẩn', 'Ghi nhận và báo cáo; không tự cho phép sửa khi chưa có quy trình'],
    phan: [
      { h: 'Vai trò giám sát viên cấp 1', html: `
        <ul><li><b>Phát hiện và đánh dấu</b>: bút sơn chịu nhiệt (không chứa chất có hại cho vật liệu, vd. không dùng bút chứa clo/lưu huỳnh trên thép không gỉ), ký hiệu theo quy ước dự án: mũi tên, giới hạn đầu – cuối, mã khuyết tật, số lần sửa (R1, R2…).</li>
        <li><b>Ghi nhận</b>: báo cáo VT/NDT, NCR nếu dự án yêu cầu; cập nhật bản đồ mối hàn.</li>
        <li><b>Không tự quyết</b> phương án sửa, không cho thợ "hàn đè lên" che khuyết tật. Quyết định sửa thuộc người có thẩm quyền (giám sát cấp 2, kỹ sư hàn, đại diện khách hàng/đăng kiểm tuỳ dự án).</li></ul>
        <div class="callout warnc">Nhiều dự án giới hạn <b>số lần sửa tại cùng một vị trí</b> (thường 1–2 lần); vượt quá phải có đánh giá kỹ thuật riêng. Hãy hỏi quy định của dự án.</div>` },
      { h: 'Trình tự sửa chữa', html: wg('repair_order') },
      { h: 'Khoét bỏ khuyết tật và xác nhận', html: `<p>Khuyết tật bên trong được khoét bằng mài hoặc khoét hồ quang khí – than (sau đó mài sạch lớp thấm cacbon). Rãnh khoét phải đủ rộng, đáy tròn để hàn lại ngấu tốt. Trước khi hàn lại phải xác nhận đã loại hết khuyết tật bằng VT và MT/PT.</p>${wg('excavate')}` },
    ],
    ghi_nho: ['Đánh dấu rõ vị trí, chiều dài, mã sửa chữa.', 'Sửa theo quy trình được duyệt, thợ có chứng chỉ; không hàn đè che khuyết tật.', 'Xác nhận đã loại hết khuyết tật trước khi hàn lại; kiểm tra lại sau sửa như ban đầu.'],
    kiem_tra: [
      ['Thợ hàn muốn hàn đè lên vết cháy chân cho nhanh, giám sát viên cấp 1:', ['Đồng ý', 'Không cho tự sửa; ghi nhận, báo cáo để có quyết định và quy trình sửa', 'Tự mài giúp', 'Bỏ qua'], 1],
      ['Trước khi hàn lại rãnh khoét cần:', ['Sơn lót', 'Xác nhận đã loại hết khuyết tật bằng VT và MT/PT', 'Chụp ảnh là đủ', 'Không cần gì'], 1],
      ['Sau khi sửa, mối hàn:', ['Không cần kiểm tra lại', 'Kiểm tra lại bằng các phương pháp như ban đầu (hoặc theo yêu cầu tăng thêm)', 'Chỉ cần VT', 'Chỉ cần thợ cam kết'], 1],
    ],
    nguon: 'CSWIP 3.0/3.1 Section "Repairs"; ISO 3834-2 mục sửa chữa và không phù hợp; quy định sửa chữa của dự án/khách hàng.',
  });

  A(1, {
    ma: '1.13', ten: 'Tiếng Anh chuyên ngành hàn', gio: 4,
    muc_tieu: ['Đọc hiểu thuật ngữ tiếng Anh trên WPS, báo cáo VT/NDT, chứng chỉ vật liệu', 'Viết câu báo cáo VT song ngữ Anh – Việt'],
    phan: [
      { h: 'Từ vựng theo nhóm (thẻ lật, trắc nghiệm, bảng)', html: wg('flashcards') },
      { h: 'Viết câu báo cáo song ngữ', html: `<p>Mẫu câu chuẩn: <i>Weld [số]: [khuyết tật] on [cap/root] side, [x] mm from datum A, [L] mm long, [kích thước] – accepted / rejected, repair required.</i></p>${wg('report_phrase')}` },
      { h: 'Các cụm từ thường gặp trên hồ sơ', html: `
        <table><tr><th>Tiếng Anh</th><th>Nghĩa</th></tr>
        <tr><td>As per WPS No. …</td><td>Theo WPS số …</td></tr><tr><td>Not to exceed (NTE)</td><td>Không vượt quá</td></tr><tr><td>Minimum / maximum</td><td>Tối thiểu / tối đa</td></tr>
        <tr><td>Range qualified</td><td>Phạm vi được chứng nhận</td></tr><tr><td>Subject to approval</td><td>Phải được phê duyệt</td></tr><tr><td>To be witnessed by …</td><td>Phải được … chứng kiến</td></tr>
        <tr><td>No recordable indications</td><td>Không có chỉ thị cần ghi</td></tr><tr><td>Remarks</td><td>Ghi chú</td></tr><tr><td>Inspected by / Reviewed by / Approved by</td><td>Kiểm tra / Xem xét / Phê duyệt bởi</td></tr></table>` },
    ],
    ghi_nho: ['Học theo nhóm: chung – quá trình – liên kết – khuyết tật – kiểm tra – hồ sơ.', 'Báo cáo song ngữ dùng câu ngắn, có số đo và kết luận accept/reject.'],
    kiem_tra: [
      ['"Undercut" là:', ['Chảy tràn', 'Cháy chân', 'Lõm gốc', 'Nứt'], 1],
      ['"Interpass temperature" là:', ['Nhiệt độ gia nhiệt sơ bộ', 'Nhiệt độ giữa các lớp', 'Nhiệt độ ủ', 'Nhiệt độ môi trường'], 1],
      ['"Hold point" trong ITP nghĩa là:', ['Điểm chứng kiến', 'Điểm dừng chờ kiểm tra', 'Điểm xem hồ sơ', 'Điểm bỏ qua'], 1],
      ['"No recordable indications" nghĩa là:', ['Không kiểm tra', 'Không có chỉ thị cần ghi', 'Có khuyết tật', 'Không ghi được'], 1],
    ],
    nguon: 'ISO/TR 25901-1 (thuật ngữ hàn); ISO 6520-1 (tên khuyết tật); AWS A3.0 (thuật ngữ và định nghĩa hàn).',
  });

  A(1, {
    ma: 'TH-1', ten: 'Thực hành: VT mẫu tấm giáp mối + mẫu hàn góc; lập báo cáo VT', gio: 16,
    muc_tieu: ['Kiểm tra bằng mắt, đo kích thước, phát hiện và định vị khuyết tật trên mẫu', 'Lập báo cáo VT đúng mẫu, đối chiếu tiêu chí cho sẵn'],
    phan: [
      { h: 'Chuẩn bị', html: `
        <ul><li>Đọc yêu cầu: tiêu chuẩn kiểm tra (ISO 17637), tiêu chí chấp nhận (do giảng viên cho), bản vẽ mẫu.</li>
        <li>Dụng cụ: thước hàn đa năng, thước lá, đèn, kính lúp, gương, bút đánh dấu; kiểm hạn hiệu chuẩn (mô-đun 1.9).</li>
        <li>Xác định <b>mốc A</b> và chiều đo trên mẫu; chia vùng kiểm tra.</li></ul>
        <p>Phần thực hành thật làm trên bộ mẫu của xưởng (danh sách mẫu ở tài liệu "Bộ mẫu VT thực hành"). Bài ảo dưới đây giúp luyện quy trình trước khi lên xưởng.</p>` },
      { h: 'Bài kiểm tra VT ảo: tìm, định vị và phân loại khuyết tật', html: `<p>Bấm lên mẫu tại chỗ thấy khuyết tật, chọn loại, rồi "Nộp và chấm điểm". Hệ thống sinh báo cáo VT song ngữ và so với bản đồ khuyết tật thật của mẫu. Mỗi lần "Mẫu mới" là một bộ khuyết tật khác.</p>
        <table><tr><th>Tiêu chí bài tập (giả định cho luyện tập)</th><th>Giới hạn</th></tr><tr><td>Nứt, rỗ bề mặt, chảy tràn, lõm miệng hàn, vết gây hồ quang</td><td>Không cho phép</td></tr><tr><td>Cháy chân</td><td>Sâu ≤ 0,5 mm</td></tr><tr><td>Phần nhô</td><td>Cao ≤ 3 mm</td></tr><tr><td>Bắn toé</td><td>Làm sạch, ghi nhận</td></tr></table>
        ${wg('vt_practice')}` },
      { h: 'Mẫu hàn góc: nhắc lại cách đo', html: `<p>Với mẫu hàn góc, đo cạnh z1, z2 và chiều cao tính toán a tại nhiều điểm, ghi giá trị nhỏ nhất (thiếu kích thước) và lớn nhất (thừa); kiểm tra lồi/lõm, cháy chân, chảy tràn ở chân. Ôn lại hình tương tác ở mô-đun 1.3:</p>${wg('fillet2d')}` },
      { h: 'Chấm điểm thực hành trên xưởng', html: `
        <table><tr><th>Tiêu chí</th><th>Điểm</th></tr><tr><td>Chuẩn bị, kiểm tra dụng cụ, điều kiện quan sát</td><td>10</td></tr><tr><td>Phát hiện đúng khuyết tật theo bản đồ mẫu</td><td>40</td></tr><tr><td>Đo kích thước, định vị đúng (sai số cho phép do giảng viên quy định)</td><td>20</td></tr><tr><td>Đánh giá chấp nhận/không đúng tiêu chí</td><td>15</td></tr><tr><td>Báo cáo đầy đủ, rõ, song ngữ, ký đúng</td><td>15</td></tr></table>
        <p class="mu">Ngưỡng đạt đề xuất 70/100 [GĐ – theo khung đào tạo đã thống nhất, có thể điều chỉnh].</p>` },
    ],
    ghi_nho: ['Mốc A, chiều đo, vùng kiểm tra xác định trước.', 'Đo nhiều điểm; ghi vị trí – loại – kích thước – kết luận.', 'Báo cáo phải đủ để người khác tìm lại đúng chỗ.'],
    kiem_tra: [
      ['Trong báo cáo VT, vị trí khuyết tật nên ghi theo:', ['Cảm nhận', 'Khoảng cách từ mốc A theo chiều đã quy ước', 'Màu sơn', 'Tên thợ'], 1],
      ['Mối hàn góc yêu cầu cạnh 8 mm, đo được 7, 8, 9 mm tại 3 điểm. Ghi nhận:', ['Trung bình 8 mm – đạt', 'Có điểm 7 mm nhỏ hơn yêu cầu – đối chiếu dung sai tiêu chí', 'Bỏ điểm 7 mm', 'Chỉ ghi 9 mm'], 1],
    ],
    nguon: 'ISO 17637:2016; tài liệu "Bộ mẫu VT thực hành" và khung đào tạo PHATECO (kho tri thức nội bộ).',
  });
})();
