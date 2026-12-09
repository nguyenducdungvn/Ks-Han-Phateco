/* Bài giảng đào tạo thợ hàn – T.7 đến T.12 và TH-T */
(function () {
  const K = KSLesson, A = b => K.add('T', b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.JUDGE.mag = {
    intro: 'Cài đặt và thao tác MIG/MAG – đúng hay sai?', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Tầm với dây (stick-out) khoảng 10–15 mm cho dây 1,2 mm hàn ngắn mạch', a: 0, why: 'Giá trị thường dùng; tầm với dài làm dòng giảm, hồ quang kém ổn định (theo WPS/nhà sản xuất).' },
      { q: 'Hàn ngoài trời gió mạnh, tăng lưu lượng khí lên tối đa là đủ', a: 1, why: 'Lưu lượng quá lớn gây xoáy hút khí trời. Phải che chắn gió.' },
      { q: 'Bép (contact tip) mòn rộng lỗ, dây chạy giật – vẫn dùng tiếp', a: 1, why: 'Thay bép: tiếp điện kém gây hồ quang chập chờn, không ngấu.' },
      { q: 'Lớp điền tấm dày dùng chuyển dịch ngắn mạch dòng thấp cho dễ', a: 1, why: 'Dễ không ngấu thành (cold lap). Dùng thông số theo WPS (phun/xung cho tấm dày ở tư thế sấp).' },
      { q: 'Làm sạch chụp khí (nozzle) khỏi bắn toé thường xuyên', a: 0, why: 'Bắn toé bám chụp khí làm khí bảo vệ kém, gây rỗ.' },
      { q: 'Khí 100% CO2 dùng cho dây đặc ER70S-6 theo WPS', a: 0, why: 'Được nếu WPS ghi (CO2 bắn toé nhiều hơn hỗn hợp Ar/CO2).' },
    ],
  };
  K.JUDGE.fcaw = {
    intro: 'Hàn FCAW giáp mối một phía trên đệm sứ (đóng tàu) – đúng hay sai?', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Dán đệm sứ áp sát, kín đều sau khe hở, rãnh đệm nằm giữa khe hở', a: 0, why: 'Đệm lệch hoặc hở làm chân mối hàn lệch, chảy xệ, rỗ.' },
      { q: 'Lớp lót đi nhanh, không cần ngấu vào hai mép gốc', a: 1, why: 'Lớp lót phải ngấu hai mép gốc và tạo chân đều trên đệm sứ.' },
      { q: 'Gõ xỉ sạch giữa các lớp FCAW (dây có thuốc tạo xỉ)', a: 0, why: 'Dây rutile tạo xỉ – phải làm sạch như hàn que.' },
      { q: 'Hàn 3G lên với dây rutile all-position, dao động ngang, dừng ở mép', a: 0, why: 'Kỹ thuật phổ biến cho hàn đứng lên.' },
      { q: 'Dây lõi thuốc để trên sàn ẩm qua đêm, không bọc', a: 1, why: 'Dây hút ẩm, rỉ: rỗ và hydro cao. Bảo quản theo nhà sản xuất.' },
      { q: 'Gỡ đệm sứ xong, kiểm tra mặt chân mối hàn', a: 0, why: 'Tự kiểm chân mối: lõm chân, không ngấu, rỗ, lồi chân quá mức.' },
    ],
  };
  K.JUDGE.tig = {
    intro: 'Thao tác TIG – đúng hay sai?', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Chạm điện cực vào vũng hàn, tiếp tục hàn không mài lại', a: 1, why: 'Điện cực bị nhiễm bẩn → hồ quang kém, ngậm vonfram. Dừng, mài lại điện cực, làm sạch chỗ nhiễm.' },
      { q: 'Đầu que bù luôn nằm trong vùng khí bảo vệ', a: 0, why: 'Rút que ra khỏi vùng khí sẽ bị ôxi hoá, đưa ôxit vào mối hàn.' },
      { q: 'Hàn lót ống inox không thổi khí bảo vệ mặt sau', a: 1, why: 'Mặt chân bị ôxi hoá nặng (cháy đường). Phải thổi khí mặt sau (purge) theo WPS.' },
      { q: 'Sau khi tắt hồ quang, giữ mỏ tại chỗ vài giây cho khí thổi sau (post-flow)', a: 0, why: 'Bảo vệ miệng hàn và điện cực khi nguội.' },
      { q: 'Lau sạch dầu mỡ bằng dung môi phù hợp, chải bằng bàn chải inox riêng', a: 0, why: 'Không dùng bàn chải thép cacbon cho inox (nhiễm sắt).' },
      { q: 'Hàn nhôm bằng DCEN, không làm sạch ôxit', a: 1, why: 'Nhôm thường hàn AC (hoặc theo WPS), phải làm sạch ôxit ngay trước khi hàn.' },
    ],
  };
  K.ORDER.saw = {
    intro: 'Sắp xếp các bước chuẩn bị và vận hành SAW cho một đường hàn giáp mối dài.',
    steps: ['Kiểm tra WPS, rãnh hàn, làm sạch rãnh và vùng hai bên', 'Gá tấm dẫn hồ quang (run-on) và tấm thoát (run-off)', 'Kiểm tra thuốc hàn đã sấy, phễu đủ thuốc; dây đúng loại', 'Căn dẫn hướng, chỉnh đầu hàn đúng giữa rãnh, tầm với dây', 'Cài dòng, áp, tốc độ theo WPS, hàn thử trên tấm dẫn', 'Hàn, theo dõi thông số và dẫn hướng; thu hồi thuốc, gõ xỉ', 'Tự kiểm VT, ghi nhật ký thông số'],
  };
  K.JUDGE.saw = {
    intro: 'Lỗi khi vận hành SAW – nguyên nhân hợp lý?', opts: ['Hợp lý', 'Không hợp lý'],
    rows: [
      { q: 'Hồ quang lộ ra, chớp sáng → lớp thuốc quá mỏng', a: 0, why: 'Thuốc phải phủ kín hồ quang.' },
      { q: 'Rỗ khí → thuốc ẩm hoặc rãnh có dầu, rỉ', a: 0, why: 'Sấy thuốc, làm sạch rãnh.' },
      { q: 'Đường hàn lệch khỏi rãnh → dẫn hướng/căn đầu hàn sai', a: 0, why: 'Kiểm tra và chỉnh dẫn hướng trước và trong khi hàn.' },
      { q: 'Nứt dọc giữa mối hàn hẹp sâu → tốc độ quá chậm', a: 1, why: 'Nứt đông đặc thường do mối hàn quá hẹp sâu (tỷ lệ sâu/rộng lớn: dòng cao, áp thấp, tốc độ nhanh) hoặc tạp chất. Chỉnh thông số theo WPS.' },
      { q: 'Lỗi ở đầu và cuối đường hàn → không dùng tấm dẫn, tấm thoát', a: 0, why: 'Đầu và cuối đường hàn SAW nhiều khuyết tật, phải nằm trên tấm dẫn/thoát rồi cắt bỏ.' },
    ],
  };
  K.ORDER.pipe = {
    intro: 'Sắp xếp các bước hàn mối ống 5G bằng TIG lót + SMAW điền phủ (thực hành chung).',
    steps: ['Kiểm tra vát mép, làm sạch trong ngoài 25 mm, lắp ghép, kiểm khe hở và lệch mép', 'Hàn đính (hoặc dùng cầu đính) theo WPS, mài vát đầu mối đính', 'Thổi khí bảo vệ mặt sau nếu WPS yêu cầu (inox, hợp kim)', 'Hàn lót TIG hai nửa từ 6 giờ lên 12 giờ, chồng điểm đầu và cuối', 'Kiểm tra lớp lót, hàn lớp nóng (hot pass)', 'Hàn điền và phủ SMAW, so le điểm dừng giữa các lớp, làm sạch xỉ', 'Tự kiểm VT, ghi số thợ và giao giám sát'],
  };
  K.JUDGE.cert = {
    intro: 'Phạm vi tư thế theo ASME IX QW-461.9 (giáp mối rãnh). Chứng chỉ có đủ cho công việc không?', opts: ['Đủ', 'Không đủ'],
    rows: [
      { q: 'Thi 3G tấm → hàn giáp mối tấm tư thế đứng và sấp', a: 0, why: '3G tấm cho F và V.' },
      { q: 'Thi 2G tấm → hàn giáp mối tấm tư thế trần', a: 1, why: '2G cho F và H, không có O.' },
      { q: 'Thi 3G + 4G tấm → hàn giáp mối tấm mọi tư thế', a: 0, why: '3G và 4G kết hợp cho mọi tư thế tấm.' },
      { q: 'Thi 6G ống → hàn giáp mối ống cố định ngang (5G)', a: 0, why: '6G ống cho mọi tư thế (trong giới hạn đường kính và chiều dày).' },
      { q: 'Thi 1G tấm → hàn ống cố định 5G', a: 1, why: '1G chỉ cho tư thế sấp.' },
      { q: 'Chứng chỉ SMAW, nhưng 7 tháng chưa hàn SMAW, không có ghi nhận', a: 1, why: 'QW-322.1: không dùng quá trình trong 6 tháng → hết hiệu lực.' },
    ],
  };

  A({
    ma: 'T.7', ten: 'Hàn bán tự động MIG/MAG (GMAW)', gio: 4,
    muc_tieu: ['Cài đặt máy, dây, khí, tầm với dây', 'Chọn kiểu chuyển dịch theo tư thế, tránh không ngấu'],
    phan: [
      { h: 'Kiểu chuyển dịch kim loại', html: wg('transfer_modes') },
      { h: 'Thông số và hình dạng mối hàn', html: wg('params_sim') },
      { h: 'Cài đặt và thao tác', html: `<ul><li>Kiểm tra: con lăn đúng cỡ dây, bép đúng cỡ, chụp khí sạch, ống dẫn dây không gập.</li><li>Khí: đúng loại theo WPS, lưu lượng theo WPS, kiểm tra rò rỉ; che gió.</li><li>Súng: đẩy hoặc kéo 10–15° tuỳ WPS/giảng viên; giữ tầm với dây ổn định.</li><li>Nguy cơ lớn nhất của MAG ngắn mạch: <b>không ngấu</b> nhưng bề mặt vẫn đẹp.</li></ul>${wg('judge', { k: 'mag' })}` },
      { h: 'Luyện tay (chế độ MIG/MAG)', html: wg('weld_practice') },
    ],
    ghi_nho: ['Máy áp không đổi: tốc độ dây quyết định dòng.', 'Che gió, giữ chụp khí sạch.', 'Ngắn mạch dễ không ngấu ở tấm dày.'],
    kiem_tra: [
      ['Khi tăng tốc độ cấp dây (MAG) thì:', ['Dòng điện tăng', 'Dòng giảm', 'Áp giảm về 0', 'Không đổi'], 0],
      ['Rỗ khí khi hàn MAG ngoài trời thường do:', ['Gió thổi mất khí bảo vệ', 'Dòng cao', 'Que ẩm', 'Tấm dày'], 0],
    ],
    nguon: 'ISO 14341 (dây đặc); hướng dẫn nhà sản xuất máy/dây – diễn giải lại.',
  });

  A({
    ma: 'T.8', ten: 'Hàn dây lõi thuốc FCAW (đóng tàu, đệm sứ)', gio: 3,
    muc_tieu: ['Hàn giáp mối một phía trên đệm sứ', 'Hàn đứng lên 3G, 3F; xử lý xỉ giữa lớp'],
    phan: [
      { h: 'Đặc điểm FCAW', html: `<p>Dây lõi thuốc (ví dụ E71T-1C/M) cho năng suất cao, hàn được mọi tư thế, xỉ đỡ vũng hàn khi hàn đứng – rất phổ biến trong đóng tàu cho hàn góc và giáp mối trên đệm sứ. Loại tự bảo vệ (không khí) dùng ngoài trời theo WPS.</p>${wg('consumable_decoder')}` },
      { h: 'Hàn trên đệm sứ', html: wg('judge', { k: 'fcaw' }) },
      { h: 'Góc mỏ theo tư thế', html: wg('angle3d') },
    ],
    ghi_nho: ['Đệm sứ áp sát, giữa khe hở.', 'Gõ xỉ giữa lớp như hàn que.', 'Bảo quản dây khô ráo.'],
    kiem_tra: [
      ['Chữ C trong E71T-1C chỉ:', ['Khí bảo vệ CO2', 'Dây đồng', 'Dòng xoay chiều', 'Tư thế'], 0],
    ],
    nguon: 'AWS A5.20 / ISO 17632; thực hành đóng tàu – diễn giải lại.',
  });

  A({
    ma: 'T.9', ten: 'Hàn TIG (GTAW)', gio: 5,
    muc_tieu: ['Chọn và mài điện cực vonfram, chọn khí, bảo vệ mặt sau', 'Phối hợp tay mỏ – tay que, hàn lót ống'],
    phan: [
      { h: 'Điện cực vonfram', html: wg('tungsten_prep') },
      { h: 'Thao tác TIG', html: `<ul><li>Mỏ nghiêng 10–20° theo chiều hàn, que bù 15–20° so với mặt tấm (tham khảo).</li><li>Cấp que vào mép trước vũng hàn, không vào hồ quang; đầu que luôn trong vùng khí.</li><li>Khoảng cách điện cực – vũng hàn ngắn và đều (khoảng 1–3 mm tuỳ dòng).</li><li>Inox, hợp kim: thổi khí mặt sau, đo ôxy nếu WPS yêu cầu.</li></ul>${wg('judge', { k: 'tig' })}` },
      { h: 'Luyện tay (chế độ TIG)', html: wg('weld_practice') },
    ],
    ghi_nho: ['Điện cực chạm vũng hàn → dừng, mài lại.', 'Đầu que bù luôn trong vùng khí.', 'Inox: thổi khí mặt sau, bàn chải riêng.'],
    kiem_tra: [
      ['Điện cực vonfram chứa lantan 2% (WLa20) có màu đầu:', ['Xanh dương', 'Đỏ', 'Xanh lá', 'Trắng'], 0],
      ['Khí thổi sau (post-flow) để:', ['Bảo vệ miệng hàn và điện cực khi nguội', 'Làm mát máy', 'Tăng ngấu', 'Tiết kiệm khí'], 0],
    ],
    nguon: 'ISO 6848 (điện cực vonfram); AWS A5.18 / ISO 636 – diễn giải lại.',
  });

  A({
    ma: 'T.10', ten: 'Thợ vận hành hàn tự động SAW', gio: 3,
    muc_tieu: ['Chuẩn bị xe hàn, thuốc hàn, tấm dẫn/thoát', 'Chỉnh thông số theo WPS, xử lý lỗi thường gặp'],
    phan: [
      { h: 'Thông số và hình dạng mối hàn (chọn SAW)', html: wg('params_sim') },
      { h: 'Trình tự vận hành', html: wg('order_game', { k: 'saw' }) },
      { h: 'Lỗi và nguyên nhân', html: wg('judge', { k: 'saw' }) },
    ],
    ghi_nho: ['Thuốc khô, phủ kín hồ quang.', 'Luôn có tấm dẫn và tấm thoát.', 'Thợ vận hành được chứng nhận theo ISO 14732 / ASME IX QW-361.'],
    kiem_tra: [
      ['Tấm dẫn và tấm thoát dùng để:', ['Đưa phần đầu/cuối đường hàn nhiều khuyết tật ra ngoài chi tiết', 'Trang trí', 'Tăng tốc độ', 'Làm mát'], 0],
    ],
    nguon: 'ISO 14732; ASME IX QW-361; ISO 14171/14174 (dây và thuốc SAW) – diễn giải lại.',
  });

  A({
    ma: 'T.11', ten: 'Hàn ống cố định 5G/6G', gio: 4,
    muc_tieu: ['Hiểu vị trí theo giờ và thay đổi góc que quanh ống', 'Kỹ thuật lót, nối, điểm dừng, lớp phủ'],
    phan: [
      { h: 'Vị trí theo giờ', html: wg('pipe_clock') },
      { h: 'Tư thế ống 1G, 2G, 5G, 6G (3D)', html: wg('pos3d') },
      { h: 'Trình tự hàn mối ống', html: wg('order_game', { k: 'pipe' }) },
    ],
    ghi_nho: ['Hàn hai nửa từ 6 giờ lên 12 giờ, chồng điểm đầu – cuối.', 'So le điểm dừng giữa các lớp.', '6G: xoay cổ tay theo mặt vát nghiêng.'],
    kiem_tra: [
      ['Ống 5G là:', ['Ống nằm ngang cố định', 'Ống đứng', 'Ống nghiêng 45°', 'Ống xoay'], 0],
      ['Vùng khó nhất khi hàn lót ống 5G thường là:', ['Vùng trần (5–7 giờ)', 'Vùng đỉnh 12 giờ', 'Không có', 'Vùng 3 giờ'], 0],
    ],
    nguon: 'ASME IX QW-461.4; thực hành hàn ống – diễn giải lại.',
  });

  A({
    ma: 'T.12', ten: 'Thi chứng chỉ thợ hàn và giữ hiệu lực', gio: 2,
    muc_tieu: ['Biết quy trình thi, cách thử mẫu', 'Hiểu phạm vi chứng chỉ và điều kiện giữ hiệu lực'],
    phan: [
      { h: 'Quy trình thi', html: `<ol><li>Đăng ký, kiểm tra giấy tờ; nhận WPS dùng để thi.</li><li>Kiểm tra vật liệu mẫu, đánh dấu mẫu có chứng kiến của giám sát/đăng kiểm.</li><li>Hàn mẫu đúng tư thế, không được xoay mẫu khi đã cố định (trừ ống xoay 1G).</li><li>VT mẫu, sau đó NDT (RT/UT) và/hoặc thử phá huỷ (uốn, gãy, macro) theo tiêu chuẩn.</li><li>Cấp chứng chỉ ghi rõ phạm vi: quá trình, vật liệu hàn, tư thế, chiều dày, đường kính.</li></ol>
        <table><tr><th>ISO 9606-1 (tóm tắt – đối chiếu bản gốc)</th><th>Phạm vi chiều dày đắp</th></tr><tr><td>Mẫu t &lt; 3 mm</td><td>t đến 2t</td></tr><tr><td>3 ≤ t &lt; 12 mm</td><td>3 mm đến 2t</td></tr><tr><td>t ≥ 12 mm</td><td>từ 5 mm trở lên</td></tr></table>` },
      { h: 'Đọc chứng chỉ thợ', html: wg('welder_card') },
      { h: 'Thử uốn mẫu', html: wg('bend_sim') },
      { h: 'Phạm vi tư thế (ASME IX)', html: wg('judge', { k: 'cert' }) },
    ],
    ghi_nho: ['Thi theo tư thế sản xuất thực tế để chứng chỉ có ích.', 'Giữ hiệu lực: hàn thường xuyên bằng quá trình đó, có ghi nhận (ASME: 6 tháng).', 'ISO 9606-1 có cách xác nhận/gia hạn riêng – theo dõi ngày hết hạn.'],
    kiem_tra: [
      ['Thi 2G ống + 5G ống theo ASME IX cho phạm vi:', ['Mọi tư thế', 'Chỉ sấp', 'Chỉ ngang', 'Chỉ đứng'], 0],
      ['Mẫu uốn có vết hở dài 4 mm (ASME IX QW-163):', ['Không đạt', 'Đạt', 'Đạt nếu ở mép', 'Tuỳ thợ'], 0],
    ],
    nguon: 'ISO 9606-1; ASME IX QW-163, QW-322, QW-461.9; AWS D1.1 – diễn giải lại, đối chiếu bản hiện hành.',
  });

  A({
    ma: 'TH-T', ten: 'Lộ trình thực hành bậc 0–4 và sổ theo dõi tay nghề', gio: 0,
    muc_tieu: ['Luyện theo bậc, tự đánh giá và được giảng viên xác nhận', 'Thi thử theo WPS thật trước khi thi chính thức'],
    phan: [
      { h: 'Lộ trình bậc', html: `<table><tr><th>Bậc</th><th>Nội dung</th><th>SMAW</th><th>MIG/MAG, FCAW</th><th>TIG</th><th>SAW (vận hành)</th></tr>
        <tr><td>0</td><td>Nền: gây hồ quang, đường hàn trên tấm</td><td>1 tuần</td><td>1 tuần</td><td>1 tuần</td><td>3 ngày</td></tr>
        <tr><td>1</td><td>Hàn góc 1F → 4F</td><td>2 tuần</td><td>1–2 tuần</td><td>2 tuần</td><td>1 tuần</td></tr>
        <tr><td>2–3</td><td>Giáp mối tấm có đệm → không đệm, 1G → 4G</td><td>4 tuần</td><td>3–4 tuần</td><td>4 tuần</td><td>1 tuần</td></tr>
        <tr><td>4</td><td>Ống 1G xoay → 2G → 5G → 6G</td><td>4–6 tuần</td><td>4 tuần</td><td>4–6 tuần</td><td>–</td></tr></table>
        <p class="mu">Thời lượng là giả định [GĐ] theo lưu đồ C, giảng viên chốt theo đầu vào học viên. Điều kiện lên bậc [GĐ]: đạt VT theo mức dùng trong khoá (đề xuất ISO 5817 mức C hoặc tiêu chí của khách) và thử gãy/uốn/macro nội bộ đạt ở 2 mẫu liên tiếp.</p>` },
      { h: 'Sổ theo dõi tay nghề', html: wg('welder_log') },
      { h: 'Luyện tay hằng ngày (khởi động)', html: wg('weld_practice') },
    ],
    ghi_nho: ['Đạt bậc mới lên bậc.', 'Thi thử theo WPS thật của khách trước khi thi chính thức.', 'Ghi sổ đều đặn để giảng viên theo dõi.'],
    kiem_tra: [
      ['Điều kiện lên bậc trong khoá (giả định):', ['Đạt VT và thử nội bộ ở 2 mẫu liên tiếp', 'Học đủ số ngày', 'Tự cảm thấy được', 'Giảng viên quen'], 0],
    ],
    nguon: 'Lưu đồ C – đào tạo thợ hàn PHATECO (LUU_DO_CONG_VIEC_DICH_VU_HAN.md) [GĐ].',
  });
})();
