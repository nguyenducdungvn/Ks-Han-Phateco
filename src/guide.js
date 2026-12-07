/* Hướng dẫn sử dụng + cây thư mục Drive dùng chung của phòng Công nghệ hàn (CNH). */
(function (root) {
  'use strict';
  const NAMING = 'Đặt tên: không dấu, nối bằng gạch ngang, ngày dạng YYYY-MM-DD, có Rev. Ví dụ: PQR-024_SMAW_P1-P1_T25, WPS-031_Rev1_2026-12-07.pdf, W015_Nguyen-Van-A.';
  const TREE = [
    { name: '00_Du-lieu-ung-dung', note: 'DÀNH RIÊNG CHO ỨNG DỤNG Ks Hàn PHATECO – KHÔNG sửa, đổi tên hay xoá tệp ở đây.\n- kshan-du-lieu.json: toàn bộ dữ liệu chung của phòng (PQR, WPS, yêu cầu dự án, xem xét, dự toán, người dùng, xác nhận quy tắc).\n- kho-tri-thuc/: kho tri thức cho mục Hỏi Ks Hàn PHATECO.\n- _sao-luu/: ứng dụng tự sao một bản mỗi ngày (kshan-du-lieu-YYYY-MM-DD.json). Khôi phục: Cài đặt → Khôi phục từ JSON.\nQuyền: chỉ thành viên phòng CNH.' ,
      children: [{ name: '_sao-luu' }, { name: 'kho-tri-thuc', note: 'Kho tri thức cho mục "Hỏi Ks Hàn PHATECO": các tệp kho-co-ban.json.gz, kho-mo-rong.json.gz (đóng gói từ tiêu chuẩn, giáo trình IWE, WPS hiện có). Có bản quyền – chỉ dùng nội bộ. Ứng dụng tự tải về máy khi có bản mới.' }] },
    { name: '01_PQR', note: 'Hồ sơ gốc của từng PQR – mỗi PQR một thư mục, tên trùng số PQR trong ứng dụng.\nVí dụ: PQR-024_SMAW_P1-P1_T25\nTrong mỗi thư mục để:\n- PQR đã ký (PDF scan) + bản Word/Excel nếu có\n- Biên bản thử cơ tính: kéo, uốn, va đập, độ cứng, macro\n- Kết quả NDT: VT, RT/UT, MT/PT\n- Chứng chỉ vật liệu cơ bản (MTR) và vật liệu hàn (CoC)\n- Biên bản chứng kiến của đăng kiểm/TPI (nếu có)\n- Ảnh mẫu thử\n' + NAMING },
    { name: '02_WPS', note: 'WPS và preWPS – mỗi WPS một thư mục, tên = số WPS trong ứng dụng.\nVí dụ: WPS-031\nTrong mỗi thư mục để:\n- WPS ban hành đã ký (PDF), mỗi lần sửa một tệp _RevN\n- Bản Word xuất từ ứng dụng\n- preWPS, phiếu duyệt, ý kiến khách hàng/đăng kiểm\nBản đã thay thế chuyển sang 09_Luu-tru.' },
    { name: '03_Tho-han_WPQ', note: 'Hồ sơ thợ hàn – mỗi thợ một thư mục: <Mã thợ>_<Họ-ten>. Ví dụ: W015_Nguyen-Van-A\nTrong mỗi thư mục để:\n- Chứng chỉ WPQ / ISO 9606 / W32 (PDF)\n- Biên bản thử tay nghề, kết quả RT/uốn\n- Nhật ký duy trì hiệu lực (continuity – ASME QW-322: 6 tháng)\n- CCCD/ảnh thẻ chỉ khi cần cho hồ sơ, hạn chế quyền xem.' },
    { name: '04_Du-an', note: 'Mỗi dự án một thư mục: <Năm>_<Mã-DA>_<Khach-hang>. Ví dụ: 2026_DA-015_Nha-may-dong-tau-X\nSao chép thư mục _MAU_Du-an để dùng cho dự án mới.',
      children: [{ name: '_MAU_Du-an', note: 'Thư mục mẫu – sao chép và đổi tên cho mỗi dự án mới.',
        children: [
          { name: '01_Yeu-cau-Spec', note: 'Spec/yêu cầu kỹ thuật hàn của khách hàng, bản vẽ mối nối, tiêu chuẩn áp dụng, yêu cầu đăng kiểm.' },
          { name: '02_WPS-ap-dung', note: 'Danh mục WPS/PQR dùng cho dự án (xuất từ ứng dụng), WPS đã được khách hàng/đăng kiểm chấp thuận.' },
          { name: '03_Tho-han', note: 'Danh sách thợ và chứng chỉ được duyệt cho dự án.' },
          { name: '04_Xem-xet-tai-lieu', note: 'Báo cáo xem xét tài liệu (Word) xuất từ ứng dụng, tài liệu nhận từ nhà thầu phụ.' },
          { name: '05_Du-toan-vat-tu', note: 'Dự toán vật tư hàn xuất từ ứng dụng (Excel/PDF), đề nghị mua.' },
          { name: '06_Trao-doi', note: 'Thư, biên bản họp, ý kiến khách hàng/đăng kiểm/TPI.' }
        ] }] },
    { name: '05_Tieu-chuan', note: 'Tiêu chuẩn có bản quyền (ASME, AWS, ISO, IACS, quy phạm DNV/ABS/NK/LR/BV/VR, API, DNV-ST). CHỈ dùng nội bộ, KHÔNG chia sẻ ra ngoài công ty. Ghi rõ năm ban hành trong tên tệp.',
      children: [{ name: '01_ASME' }, { name: '02_AWS' }, { name: '03_ISO-EN' }, { name: '04_IACS-Dang-kiem' }, { name: '05_API-DNV-Duong-ong' }] },
    { name: '06_Bieu-mau', note: 'Biểu mẫu công ty: mẫu PQR/WPS/WPQ, mẫu báo cáo, logo, chữ ký số (nếu dùng). Mỗi mẫu ghi mã + Rev.' },
    { name: '07_Vat-lieu-han', note: 'Catalogue que/dây/thuốc hàn, chứng chỉ phê duyệt đăng kiểm của vật liệu hàn, bảng tra F-No./A-No./SFA.' },
    { name: '08_Dao-tao', note: 'Tài liệu đào tạo nội bộ, IWE, hướng dẫn công việc, bài học kinh nghiệm.' },
    { name: '09_Luu-tru', note: 'Hồ sơ đã thay thế/hết hiệu lực (WPS Rev cũ, chứng chỉ thợ hết hạn, dự án đã đóng). Giữ nguyên cấu trúc thư mục gốc khi chuyển vào đây.' }
  ];
  const ROOT_NOTE = `THƯ MỤC CHUNG PHÒNG CÔNG NGHỆ HÀN – Ks Hàn PHATECO
Ứng dụng: https://cnh.phateco.vn (đăng nhập bằng email @phateco.com)

Cấu trúc:
${TREE.map(n => '- ' + n.name + ': ' + (n.note || '').split('\n')[0]).join('\n')}

Quy ước:
- Dữ liệu (số liệu PQR, WPS, dải chứng nhận…) nhập trong ứng dụng; tệp gốc (PDF ký, biên bản, chứng chỉ) để trong thư mục tương ứng, tên thư mục trùng số hiệu trong ứng dụng.
- ${NAMING}
- Không xoá tệp của người khác; bản cũ chuyển vào 09_Luu-tru.
- Quyền: Trưởng phòng CNH = Quản lý; Ks CNH = Quản lý nội dung; phòng khác = Người xem (nếu cần). 05_Tieu-chuan chỉ người trong phòng.
`;
  function treeHtml(nodes) { return '<ul>' + nodes.map(n => `<li><b>${n.name}</b>${n.note ? ' – ' + n.note.split('\n')[0] : ''}${n.children ? treeHtml(n.children) : ''}</li>`).join('') + '</ul>'; }

  function html(ctx) {
    ctx = ctx || {};
    return `<h1>Hướng dẫn sử dụng</h1>
<div class="box"><h2 style="margin-top:0">1. Bắt đầu</h2><ol>
<li>Mở <b>https://cnh.phateco.vn</b> bằng Chrome/Edge. Có thể cài như ứng dụng: biểu tượng "Cài đặt" trên thanh địa chỉ (máy tính) hoặc "Thêm vào màn hình chính" (điện thoại).</li>
<li>Bấm <b>Đăng nhập @phateco.com</b> ở góc trên (khi quản trị đã nhập Google Client ID). Ứng dụng nhận ra người dùng theo email; người mới được thêm với vai trò Ks CNH, Trưởng phòng CNH đổi vai trò trong Cài đặt → Người dùng.</li>
<li>Chưa đăng nhập vẫn dùng được: dữ liệu khi đó chỉ nằm trên trình duyệt của máy đang dùng.</li>
<li>Sau mỗi lần cập nhật ứng dụng, nếu chưa thấy bản mới: nhấn <b>Ctrl+F5</b>.</li></ol></div>

<div class="box"><h2 style="margin-top:0">2. Quy trình làm việc</h2><ol>
<li><b>PQR</b>: nhập tay hoặc nhập CSV các PQR đã có; ứng dụng tính dải chứng nhận (chiều dày, P-No., F-No., …) và ghi điều khoản. Tệp PQR gốc để ở Drive <i>01_PQR/&lt;số PQR&gt;</i>.</li>
<li><b>Yêu cầu dự án</b>: nhập vật liệu, chiều dày, quá trình, va đập, PWHT, tiêu chuẩn/đăng kiểm → ứng dụng tìm PQR đáp ứng và chỉ ra điểm không đạt.</li>
<li><b>preWPS/WPS</b>: lập từ PQR đáp ứng → Ks CNH gửi duyệt → Trưởng phòng CNH duyệt/trả lại (người duyệt phải khác người lập) → ban hành, xuất Word/PDF, lưu bản ký vào <i>02_WPS</i>.</li>
<li><b>Xem xét tài liệu</b>: tải PQR/WPS/chứng chỉ thợ (PDF, ảnh, Excel) → ứng dụng đọc chữ (OCR), đối chiếu quy tắc; có thể nhờ AI Claude nhận xét thêm. Xuất báo cáo Word vào <i>04_Du-an/…/04_Xem-xet-tai-lieu</i>.</li>
<li><b>Dự toán vật tư</b>: nhập danh mục mối hàn → khối lượng que/dây/thuốc cần mua.</li>
<li><b>Quy tắc</b>: mỗi kiểm tra ghi điều khoản và trang tài liệu đã đối chiếu. Quy tắc còn nhãn "Cần kỹ sư xác nhận" phải được kỹ sư xem lại trước khi dùng kết quả.</li></ol></div>

<div class="box"><h2 style="margin-top:0">3. Dữ liệu nằm ở đâu</h2><table>
<tr><th>Chế độ</th><th>Dữ liệu ở</th><th>Ai thấy</th></tr>
<tr><td>Chưa đăng nhập</td><td>Trình duyệt của máy đang dùng</td><td>Chỉ máy đó</td></tr>
<tr><td>Đăng nhập – cá nhân</td><td>Drive của người đăng nhập, thư mục "Ks Han PHATECO"</td><td>Chỉ người đó (mọi máy)</td></tr>
<tr><td><b>Đăng nhập – dùng chung</b></td><td>Thư mục chung của phòng: <i>00_Du-lieu-ung-dung/kshan-du-lieu.json</i></td><td>Mọi người được chia sẻ thư mục</td></tr></table>
<p>Ở chế độ dùng chung: ứng dụng tự lưu sau mỗi thay đổi, mỗi phút kiểm tra bản mới của người khác và tự gộp. Hai người cùng sửa <b>cùng một</b> PQR/WPS cùng lúc thì giữ bản của người lưu sau và báo cho người đó. Mỗi ngày tự sao lưu một bản vào <i>_sao-luu</i>. Khoá API Claude không bao giờ được lưu lên Drive.</p></div>

<div class="box"><h2 style="margin-top:0">4. Thiết lập dùng chung cho cả phòng</h2>
<p><b>Trưởng phòng CNH làm một lần:</b></p><ol>
<li>Trên Google Drive công ty tạo <b>Drive dùng chung</b> (Shared drive) tên <b>CNH – Ks Han PHATECO</b> (hoặc một thư mục trong Drive dùng chung sẵn có). Nên dùng Shared drive để tệp thuộc công ty, không mất khi nhân sự nghỉ.</li>
<li>Thêm thành viên: Trưởng phòng CNH = <b>Quản lý</b>; Ks CNH = <b>Quản lý nội dung</b>; người cần xem = <b>Người xem</b>.</li>
<li>Mở thư mục, sao chép đường dẫn trên thanh địa chỉ (dạng …/drive/folders/…).</li>
<li>Trong ứng dụng: đăng nhập → Cài đặt → <b>Thư mục dữ liệu chung</b> → dán đường dẫn → <b>Dùng thư mục chung</b>. Lần đầu Google hỏi quyền xem/sửa tệp Drive: chọn Cho phép.</li>
<li>Bấm <b>Tạo cây thư mục chuẩn</b>: ứng dụng tạo các thư mục dưới đây, mỗi thư mục có tệp 00_DOC-TRUOC.txt ghi cần để gì.</li>
<li>Bấm <b>Sao chép link mời</b> và gửi cho Ks CNH.</li></ol>
<p><b>Ks CNH:</b> mở link mời → đăng nhập @phateco.com → ứng dụng tự chuyển sang dữ liệu chung.</p>
${ctx.shared ? `<div class="okbox">Máy này đang dùng thư mục chung: ${ctx.sharedName || ctx.shared}</div>` : ''}</div>

<div class="box"><h2 style="margin-top:0">5. Cây thư mục trên Drive</h2>${treeHtml(TREE)}<p class="mu">${NAMING}</p>
<p>Nguyên tắc: <b>số liệu nhập trong ứng dụng, tệp gốc để trên Drive</b>; tên thư mục trùng số hiệu trong ứng dụng để tra nhanh. Không xoá – chuyển bản cũ vào 09_Luu-tru.</p></div>

<div class="box"><h2 style="margin-top:0">6. Lưu ý</h2><ul>
<li>Kết quả của ứng dụng là đề xuất có ghi điều khoản; kết luận chính thức thuộc người có thẩm quyền.</li>
<li>Tiêu chuẩn có bản quyền chỉ để trong 05_Tieu-chuan, không gửi ra ngoài.</li>
<li>Không đưa dữ liệu khách hàng vào nơi khác ngoài Drive công ty.</li>
<li>Góp ý, báo lỗi: xem trang Giới thiệu.</li></ul></div>`;
  }
  root.KSGuide = { TREE, ROOT_NOTE, html };
})(window);
