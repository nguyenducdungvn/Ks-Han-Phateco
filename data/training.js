/* Khung đào tạo giám sát hàn 3 cấp PHATECO (v0.2 – 08/12/2026). Sinh từ dung_giao_an.py; nội dung tự soạn. */
window.KS_TRAINING = {
"gs": {
"GS01": "Nhiệm vụ, đạo đức, lập kế hoạch",
"GS02": "QA/QC, ISO 3834",
"GS03": "Thuật ngữ, liên kết, chuẩn bị mép",
"GS04": "Ký hiệu hàn",
"GS05": "Quy phạm, tiêu chuẩn",
"GS06": "Khuyết tật, tiêu chí chấp nhận",
"GS07": "Thực hành VT",
"GS08": "Thử phá huỷ",
"GS09": "Bề mặt gãy",
"GS10": "NDT",
"GS11": "WPS/PQR, chứng chỉ thợ",
"GS12": "Kiểm tra vật liệu",
"GS13": "Thép và vật liệu khác",
"GS14": "Quá trình hàn",
"GS15": "SMAW",
"GS16": "TIG",
"GS17": "MIG/MAG, FCAW",
"GS18": "SAW",
"GS19": "Cắt nhiệt",
"GS20": "Vật liệu hàn",
"GS21": "Nhiệt đầu vào",
"GS22": "Tính hàn, nứt",
"GS23": "Gia nhiệt, giữa lớp",
"GS24": "Nhiệt luyện, PWHT",
"GS25": "Ứng suất dư, biến dạng",
"GS26": "Hàn sửa chữa",
"GS27": "An toàn",
"GS28": "Hiệu chuẩn, dụng cụ đo",
"GS29": "Ôn thi"
},
"levels": {
"1": {
"ten": "Cấp 1 – Giám sát viên hàn sơ cấp (kiểm tra bằng mắt)",
"gio": "44 giờ (24 LT + 4 tiếng Anh + 16 TH)",
"tuong_duong": "CSWIP 3.0 / AWS CAWI / IIW IWI-B",
"mods": [
{
"ma": "1.1",
"ten": "Nhiệm vụ giám sát viên hàn; đạo đức; trước–trong–sau hàn",
"gs": [
"GS01"
],
"gio": 2,
"mt": [
"Nêu được nhiệm vụ của giám sát viên hàn ở 3 giai đoạn trước, trong, sau hàn",
"Nêu được các nguyên tắc đạo đức: trung thực, khách quan, chỉ ký điều đã chứng kiến"
]
},
{
"ma": "1.2",
"ten": "An toàn hàn hồ quang, an toàn khi kiểm tra",
"gs": [
"GS27"
],
"gio": 1,
"mt": [
"Nhận biết mối nguy điện, bức xạ hồ quang, khói hàn, cháy nổ, không gian kín",
"Chọn đúng bảo hộ khi vào khu vực hàn để kiểm tra"
]
},
{
"ma": "1.3",
"ten": "Thuật ngữ, loại liên kết, loại mối hàn, kích thước mối hàn",
"gs": [
"GS03"
],
"gio": 3,
"mt": [
"Gọi đúng tên các loại liên kết và mối hàn (giáp mối, góc, chữ T, chồng)",
"Đo và phân biệt chiều dài cạnh, chiều cao tính toán mối hàn góc; phần nhô, chân mối hàn"
]
},
{
"ma": "1.4",
"ten": "Nhập môn quá trình hàn (SMAW, GMAW/FCAW, GTAW, SAW)",
"gs": [
"GS14"
],
"gio": 2,
"mt": [
"Nhận biết 4 quá trình hàn chính tại xưởng, số hiệu ISO 4063 và ký hiệu AWS",
"Nêu ưu nhược và lỗi đặc trưng của từng quá trình ở mức nhận biết"
]
},
{
"ma": "1.5",
"ten": "Vật liệu hàn: nhận biết, bảo quản và sấy",
"gs": [
"GS20"
],
"gio": 2,
"mt": [
"Đọc được ký hiệu que/dây/thuốc thông dụng",
"Kiểm tra việc bảo quản, sấy, giữ nhiệt que hàn theo hướng dẫn nhà sản xuất/WPS"
]
},
{
"ma": "1.6",
"ten": "Kiểm tra vật liệu cơ bản: nhận dạng, truy xuất, chứng chỉ vật liệu",
"gs": [
"GS12"
],
"gio": 1.5,
"mt": [
"Đối chiếu mác, số mẻ (heat), kích thước vật liệu với chứng chỉ",
"Nhận biết khuyết tật bề mặt vật liệu (tách lớp, rỗ, vết cán)"
]
},
{
"ma": "1.7",
"ten": "Khuyết tật hàn: phân loại, nguyên nhân, nhận biết bằng mắt",
"gs": [
"GS06"
],
"gio": 4,
"mt": [
"Nhận biết và gọi tên khuyết tật bề mặt theo ISO 6520-1",
"Nêu nguyên nhân chính của từng khuyết tật để ghi báo cáo"
]
},
{
"ma": "1.8",
"ten": "Gia nhiệt sơ bộ: đo và ghi nhiệt độ",
"gs": [
"GS23"
],
"gio": 1,
"mt": [
"Đo nhiệt độ gia nhiệt/giữa lớp đúng vị trí và đúng dụng cụ (bút nhiệt, nhiệt kế tiếp xúc)",
"Ghi kết quả vào biên bản"
]
},
{
"ma": "1.9",
"ten": "Dụng cụ đo và chiếu sáng khi kiểm tra bằng mắt",
"gs": [
"GS28",
"GS07"
],
"gio": 2,
"mt": [
"Sử dụng thước hàn đa năng, thước lá, đèn, gương, kính lúp",
"Kiểm tra hạn hiệu chuẩn của dụng cụ trước khi dùng"
]
},
{
"ma": "1.10",
"ten": "Nhập môn WPS và chứng chỉ thợ hàn",
"gs": [
"GS11"
],
"gio": 2,
"mt": [
"Đọc các thông số chính trên WPS (quá trình, vật liệu, tư thế, dòng/áp, gia nhiệt)",
"Kiểm tra thẻ thợ hàn còn hiệu lực và đúng phạm vi công việc"
]
},
{
"ma": "1.11",
"ten": "Nhập môn NDT (PT, MT, UT, RT)",
"gs": [
"GS10"
],
"gio": 2,
"mt": [
"Nêu được nguyên lý và phạm vi dùng của 4 phương pháp NDT",
"Biết VT là bước bắt buộc trước NDT khác"
]
},
{
"ma": "1.12",
"ten": "Hàn sửa chữa: nhận biết, đánh dấu, ghi nhận",
"gs": [
"GS26"
],
"gio": 1.5,
"mt": [
"Đánh dấu vị trí khuyết tật cần sửa đúng quy định",
"Ghi nhận và báo cáo; không tự cho phép sửa khi chưa có quy trình"
]
},
{
"ma": "1.13",
"ten": "Tiếng Anh chuyên ngành hàn",
"gs": [
"GS03"
],
"gio": 4,
"mt": [
"Đọc hiểu thuật ngữ tiếng Anh trên WPS, báo cáo VT/NDT, chứng chỉ vật liệu",
"Ghi báo cáo VT bằng song ngữ Anh – Việt"
]
},
{
"ma": "TH-1",
"ten": "Thực hành: VT mẫu tấm giáp mối + mẫu hàn góc; lập báo cáo VT",
"gs": [
"GS07"
],
"gio": 16,
"mt": [
"Kiểm tra bằng mắt, đo kích thước, phát hiện và định vị khuyết tật trên mẫu",
"Lập báo cáo VT đúng mẫu, đối chiếu tiêu chí cho sẵn"
]
}
]
},
"2": {
"ten": "Cấp 2 – Giám sát viên hàn",
"gio": "84 giờ (50 LT + 4 tiếng Anh + 30 TH)",
"tuong_duong": "CSWIP 3.1 / AWS CWI / IIW IWI-S",
"mods": [
{
"ma": "2.1",
"ten": "Nhiệm vụ giám sát viên hàn: điểm kiểm soát, ITP, hồ sơ",
"gs": [
"GS01"
],
"gio": 2,
"mt": [
"Lập danh mục kiểm tra trước–trong–sau hàn cho một hạng mục",
"Hiểu điểm dừng (H), chứng kiến (W), xem xét (R) trong ITP"
]
},
{
"ma": "2.2",
"ten": "Thuật ngữ nâng cao; chuẩn bị mép; cắt nhiệt",
"gs": [
"GS03",
"GS19"
],
"gio": 3,
"mt": [
"Kiểm tra góc vát, mặt cùn, khe hở, lệch mép so với WPS/bản vẽ",
"Nhận biết ảnh hưởng của cắt nhiệt tới mép hàn"
]
},
{
"ma": "2.3",
"ten": "Ký hiệu hàn trên bản vẽ ISO 2553 và AWS A2.4",
"gs": [
"GS04"
],
"gio": 4,
"mt": [
"Đọc ký hiệu hàn theo hệ ISO (đường chuẩn kép) và AWS (mũi tên/phía bên kia)",
"Chuyển đổi ký hiệu giữa hai hệ trên bản vẽ thật"
]
},
{
"ma": "2.4",
"ten": "Quy phạm và tiêu chuẩn; đọc specification",
"gs": [
"GS05"
],
"gio": 3,
"mt": [
"Phân biệt hợp đồng – quy phạm – tiêu chuẩn – specification và thứ bậc áp dụng",
"Tìm điều khoản tiêu chí chấp nhận trong ISO 5817, AWS D1.1, quy phạm đăng kiểm"
]
},
{
"ma": "2.5",
"ten": "Khuyết tật hàn và tiêu chí chấp nhận",
"gs": [
"GS06"
],
"gio": 4,
"mt": [
"Áp dụng tiêu chí chấp nhận của tiêu chuẩn được chỉ định để chấp nhận/loại",
"Phân biệt khuyết tật bề mặt và bên trong, nguyên nhân và biện pháp"
]
},
{
"ma": "2.6",
"ten": "Thử phá huỷ: kéo, uốn, va đập, độ cứng, macro",
"gs": [
"GS08"
],
"gio": 4,
"mt": [
"Chứng kiến cắt mẫu và thử, đối chiếu kết quả với yêu cầu",
"Đọc báo cáo thử cơ tính của PTN"
]
},
{
"ma": "2.7",
"ten": "NDT: nguyên lý RT, UT, MT, PT; đọc báo cáo NDT",
"gs": [
"GS10"
],
"gio": 4,
"mt": [
"Đọc và đánh giá báo cáo NDT: phạm vi, kỹ thuật, độ nhạy, kết luận",
"Nêu giới hạn phát hiện của từng phương pháp"
]
},
{
"ma": "2.8",
"ten": "WPS/PQR và chứng chỉ thợ hàn",
"gs": [
"GS11"
],
"gio": 5,
"mt": [
"Đối chiếu WPS với PQR, kiểm tra biến số và phạm vi chấp nhận",
"Chứng kiến thi thợ hàn và lập hồ sơ theo ASME IX / ISO 9606-1"
]
},
{
"ma": "2.9",
"ten": "Kiểm tra vật liệu, truy xuất, chứng chỉ EN 10204",
"gs": [
"GS12"
],
"gio": 2,
"mt": [
"Kiểm tra chứng chỉ 3.1/3.2 với vật liệu thật",
"Duy trì truy xuất khi cắt chuyển số mẻ"
]
},
{
"ma": "2.10",
"ten": "Quá trình hàn chi tiết: SMAW, GTAW, GMAW/FCAW, SAW",
"gs": [
"GS14",
"GS15",
"GS16",
"GS17",
"GS18"
],
"gio": 5,
"mt": [
"Kiểm tra thông số hàn thực tế so với WPS cho từng quá trình",
"Nhận biết lỗi đặc trưng và nguyên nhân theo quá trình"
]
},
{
"ma": "2.11",
"ten": "Vật liệu hàn: phân loại AWS/ISO, bảo quản, kiểm soát hydro",
"gs": [
"GS20"
],
"gio": 2,
"mt": [
"Đọc ký hiệu phân loại AWS A5.x và ISO",
"Kiểm soát sấy, giữ nhiệt, hoàn trả que hàn ít hydro"
]
},
{
"ma": "2.12",
"ten": "Năng lượng hồ quang và nhiệt đầu vào",
"gs": [
"GS21"
],
"gio": 2,
"mt": [
"Tính năng lượng hồ quang và nhiệt đầu vào từ số đo thực tế",
"So sánh với giới hạn trong WPS"
]
},
{
"ma": "2.13",
"ten": "Tính hàn của thép; các dạng nứt",
"gs": [
"GS22",
"GS13"
],
"gio": 3,
"mt": [
"Giải thích cơ chế nứt nguội (hydro), nứt nóng, rách tầng",
"Nêu biện pháp phòng ngừa ở hiện trường"
]
},
{
"ma": "2.14",
"ten": "Gia nhiệt sơ bộ, nhiệt độ giữa lớp, PWHT",
"gs": [
"GS23",
"GS24"
],
"gio": 2,
"mt": [
"Kiểm tra gia nhiệt và nhiệt độ giữa lớp theo WPS",
"Đọc biểu đồ PWHT: tốc độ nung, nhiệt độ giữ, thời gian giữ, tốc độ nguội"
]
},
{
"ma": "2.15",
"ten": "Ứng suất dư và biến dạng",
"gs": [
"GS25"
],
"gio": 2,
"mt": [
"Nhận biết các dạng biến dạng và biện pháp kiểm soát trong chế tạo"
]
},
{
"ma": "2.16",
"ten": "Hàn sửa chữa",
"gs": [
"GS26"
],
"gio": 1,
"mt": [
"Kiểm tra việc khoét, NDT xác nhận, hàn lại theo quy trình sửa chữa được duyệt"
]
},
{
"ma": "2.17",
"ten": "Hiệu chuẩn thiết bị hàn và dụng cụ đo",
"gs": [
"GS28"
],
"gio": 1,
"mt": [
"Kiểm tra hiệu chuẩn/xác nhận máy hàn và dụng cụ đo"
]
},
{
"ma": "2.18",
"ten": "An toàn hàn hồ quang",
"gs": [
"GS27"
],
"gio": 1,
"mt": [
"Nhận diện mối nguy và yêu cầu biện pháp kiểm soát khi giám sát"
]
},
{
"ma": "2.19",
"ten": "Tiếng Anh chuyên ngành hàn",
"gs": [
"GS03"
],
"gio": 4,
"mt": [
"Đọc điều khoản tiêu chuẩn (ISO 5817, ASME IX, AWS D1.1) và quy phạm đăng kiểm bằng tiếng Anh",
"Viết NCR, báo cáo giám sát ngắn bằng tiếng Anh"
]
},
{
"ma": "TH-2",
"ten": "Thực hành: VT tấm + ống, macro, đọc WPS/PQR, đối chiếu thẻ thợ; ôn trắc nghiệm",
"gs": [
"GS07",
"GS29"
],
"gio": 30,
"mt": [
"Lập báo cáo VT tấm và ống, đánh giá theo tiêu chuẩn chỉ định",
"Đánh giá mẫu macro; phát hiện sai lệch giữa WPS–PQR–thẻ thợ"
]
}
]
},
"3": {
"ten": "Cấp 3 – Giám sát hàn cao cấp / Trưởng nhóm QC hàn",
"gio": "84 giờ (50 LT + 4 tiếng Anh + 30 tình huống/hồ sơ)",
"tuong_duong": "CSWIP 3.2 / AWS SCWI / IIW IWI-C (+ kiến thức IWE)",
"mods": [
{
"ma": "3.1",
"ten": "Nhiệm vụ giám sát hàn cao cấp; quản lý đội giám sát",
"gs": [
"GS01"
],
"gio": 2,
"mt": [
"Phân công, giám sát và đánh giá năng lực giám sát viên cấp dưới"
]
},
{
"ma": "3.2",
"ten": "Lập kế hoạch giám sát: ITP, điểm dừng/chứng kiến",
"gs": [
"GS01"
],
"gio": 4,
"mt": [
"Lập kế hoạch giám sát và ITP cho một dự án đóng tàu/kết cấu",
"Xác định nguồn lực, hồ sơ và mốc kiểm tra"
]
},
{
"ma": "3.3",
"ten": "QA/QC và ISO 3834; ISO 14731",
"gs": [
"GS02"
],
"gio": 4,
"mt": [
"Giải thích các yêu cầu ISO 3834 và vai trò điều phối hàn theo ISO 14731",
"Thực hiện xem xét yêu cầu và xem xét kỹ thuật"
]
},
{
"ma": "3.4",
"ten": "Quy phạm, tiêu chuẩn, specification khách hàng",
"gs": [
"GS05"
],
"gio": 4,
"mt": [
"Giải quyết mâu thuẫn giữa specification, quy phạm và tiêu chuẩn",
"Trả lời câu hỏi specification có dẫn điều khoản"
]
},
{
"ma": "3.5",
"ten": "Xem xét và duyệt WPS/PQR/WPQ",
"gs": [
"GS11"
],
"gio": 6,
"mt": [
"Duyệt kỹ thuật WPS/PQR theo ASME IX, ISO 15614-1, AWS D1.1, IACS UR W28",
"Phát hiện biến số vượt phạm vi, kết quả thử không đạt, sai sót hồ sơ"
]
},
{
"ma": "3.6",
"ten": "Thiết kế liên kết và ký hiệu hàn nâng cao",
"gs": [
"GS03",
"GS04"
],
"gio": 3,
"mt": [
"Đánh giá chi tiết liên kết trên bản vẽ chế tạo, đề xuất sửa"
]
},
{
"ma": "3.7",
"ten": "Thử phá huỷ nâng cao; bề mặt gãy; mỏi; cơ học phá huỷ",
"gs": [
"GS08",
"GS09"
],
"gio": 4,
"mt": [
"Đọc bề mặt gãy (dẻo, giòn, mỏi) và liên hệ nguyên nhân",
"Đánh giá kết quả CTOD/Charpy ở mức nhận định"
]
},
{
"ma": "3.8",
"ten": "Đánh giá báo cáo NDT phức tạp; chọn phương pháp và mức kiểm tra",
"gs": [
"GS10"
],
"gio": 4,
"mt": [
"Đánh giá báo cáo NDT, phát hiện thiếu sót kỹ thuật",
"Chọn phương pháp và mức kiểm tra phù hợp vật liệu/chiều dày"
]
},
{
"ma": "3.9",
"ten": "Luyện kim hàn: thép C–Mn, độ bền cao, không gỉ, nhôm, khác loại",
"gs": [
"GS13",
"GS22"
],
"gio": 5,
"mt": [
"Giải thích biến đổi tổ chức vùng ảnh hưởng nhiệt và hệ quả",
"Chọn biện pháp công nghệ cho vật liệu khó hàn"
]
},
{
"ma": "3.10",
"ten": "Nhiệt đầu vào, gia nhiệt, PWHT – quyết định kỹ thuật",
"gs": [
"GS21",
"GS23",
"GS24"
],
"gio": 3,
"mt": [
"Xác định gia nhiệt theo phương pháp CE/EN 1011-2 ở mức nguyên tắc",
"Quyết định chấp nhận sai lệch chu trình PWHT"
]
},
{
"ma": "3.11",
"ten": "Ứng suất dư và biến dạng – biện pháp kỹ thuật",
"gs": [
"GS25"
],
"gio": 2,
"mt": [
"Đề xuất trình tự hàn và biện pháp chống biến dạng"
]
},
{
"ma": "3.12",
"ten": "Hàn sửa chữa: lập quy trình, phê duyệt",
"gs": [
"GS26"
],
"gio": 3,
"mt": [
"Lập và duyệt quy trình hàn sửa chữa; giới hạn số lần sửa"
]
},
{
"ma": "3.13",
"ten": "Hiệu chuẩn, đo lường, giám sát thông số hàn",
"gs": [
"GS28"
],
"gio": 2,
"mt": [
"Thiết lập chương trình hiệu chuẩn/xác nhận thiết bị hàn (ISO 17662)"
]
},
{
"ma": "3.14",
"ten": "An toàn và sức khoẻ: đánh giá rủi ro",
"gs": [
"GS27"
],
"gio": 1,
"mt": [
"Đánh giá rủi ro công việc hàn, không gian kín, khói hàn"
]
},
{
"ma": "3.15",
"ten": "Xử lý không phù hợp (NCR), phân tích nguyên nhân",
"gs": [
"GS06",
"GS26"
],
"gio": 3,
"mt": [
"Lập NCR, phân tích nguyên nhân gốc, đề xuất khắc phục/phòng ngừa"
]
},
{
"ma": "3.16",
"ten": "Tiếng Anh chuyên ngành hàn",
"gs": [
"GS03"
],
"gio": 4,
"mt": [
"Trao đổi kỹ thuật với đăng kiểm/khách bằng tiếng Anh (email, biên bản họp)",
"Viết TQ (technical query) và trả lời specification bằng tiếng Anh"
]
},
{
"ma": "TH-3",
"ten": "Tình huống: đánh giá hồ sơ WPS/PQR, báo cáo NDT, bản vẽ ký hiệu, câu hỏi specification",
"gs": [
"GS04",
"GS05",
"GS10",
"GS11",
"GS29"
],
"gio": 30,
"mt": [
"Đánh giá bộ hồ sơ thật và lập nhận xét có dẫn điều khoản",
"Viết báo cáo tình huống"
]
}
]
}
}
};
