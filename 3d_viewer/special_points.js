// Dữ liệu 8 nhóm Đặc hiệu huyệt chuẩn y lý YHCT — Chạy 100% offline không dính CORS
// Hệ mã chuẩn WHO: LU, LI, ST, SP, HT, SI, BL, KI, PC, TE, GB, LR, GV, CV
window.SPECIAL_POINTS_DATA = {
  colors: {
    wuxing: {
      moc: { label: 'Mộc', hex: 0x22c55e, css: '#22c55e' },
      hoa: { label: 'Hỏa', hex: 0xef4444, css: '#ef4444' },
      tho: { label: 'Thổ', hex: 0xfacc15, css: '#facc15' },
      kim: { label: 'Kim', hex: 0xe2e8f0, css: '#e2e8f0' },
      thuy: { label: 'Thủy', hex: 0x3b82f6, css: '#3b82f6' }
    },
    confluent_pairs: [
      { id: 'p1', label: 'Cặp 1: PC6 – SP4 (Ngực, tim, dạ dày)', hex: 0x00e5c3, css: '#00e5c3' },
      { id: 'p2', label: 'Cặp 2: SI3 – BL62 (Mắt trong, cổ gáy, lưng)', hex: 0xfbbf24, css: '#fbbf24' },
      { id: 'p3', label: 'Cặp 3: TE5 – GB41 (Mắt ngoài, sau tai, sườn)', hex: 0xff4d4f, css: '#ff4d4f' },
      { id: 'p4', label: 'Cặp 4: LU7 – KI6 (Phổi, họng, ngực, hoành)', hex: 0x60a5fa, css: '#60a5fa' }
    ],
    roles: {
      nguyen: { label: 'Nguyên', hex: 0x00e5c3, css: '#00e5c3' },
      lac: { label: 'Lạc', hex: 0x60a5fa, css: '#60a5fa' },
      du: { label: 'Bối du', hex: 0xfbbf24, css: '#fbbf24' },
      mo: { label: 'Mộ', hex: 0xf97316, css: '#f97316' },
      khich: { label: 'Khích', hex: 0xff4d4f, css: '#ff4d4f' },
      hahop: { label: 'Hạ hợp', hex: 0xc084fc, css: '#c084fc' }
    }
  },

  // 1. Lục tổng huyệt (6 huyệt)
  luc_tong: {
    title: 'Lục tổng huyệt (6 huyệt chủ trị theo vùng)',
    desc: 'Sáu huyệt trọng yếu chi phối 6 vùng cơ thể lớn, thường dùng làm huyệt chủ trong hầu hết các phác đồ lâm sàng.',
    items: [
      { id: 'ST36', name: 'Túc tam lý', region: 'Vùng bụng & Tiêu hóa', note: 'Đau dạ dày, đầy trướng, rối loạn tiêu hóa, bồi bổ khí huyết toàn thân.', badge: 'Lục tổng · Bụng', color: '#facc15' },
      { id: 'BL40', name: 'Ủy trung', region: 'Vùng lưng & Thắt lưng', note: 'Đau thắt lưng cấp/mạn, đau thần kinh tọa, cứng lưng khó cúi ngửa.', badge: 'Lục tổng · Lưng', color: '#3b82f6' },
      { id: 'LU7', name: 'Liệt khuyết', region: 'Vùng đầu & Cổ gáy', note: 'Đau đầu sau gáy, cứng cổ, cảm mạo phong hàn, ho suyễn.', badge: 'Lục tổng · Đầu gáy', color: '#e2e8f0' },
      { id: 'LI4', name: 'Hợp cốc', region: 'Vùng mặt & Miệng', note: 'Đau răng, liệt mặt, viêm mũi xoang, đau đầu vùng trán, hạ sốt.', badge: 'Lục tổng · Mặt miệng', color: '#00e5c3' },
      { id: 'PC6', name: 'Nội quan', region: 'Vùng ngực & Sườn', note: 'Đau tức ngực, hồi hộp đánh trống ngực, buồn nôn, đau dạ dày, mất ngủ.', badge: 'Lục tổng · Ngực sườn', color: '#ff4d4f' },
      { id: 'GV26', name: 'Thủy câu (Nhân trung)', region: 'Cấp cứu & Ngất xỉu', note: 'Hôn mê, choáng ngất, say nắng, co giật, đau cứng cột sống thắt lưng cấp.', badge: 'Lục tổng · Cấp cứu', color: '#c084fc' }
    ]
  },

  // 2. Bát hội huyệt (8 huyệt)
  bat_hoi: {
    title: 'Bát hội huyệt (8 huyệt hội tụ tinh khí của 8 tổ chức)',
    desc: 'Tám huyệt đặc hiệu tác động sâu vào 8 hệ thống cơ bản của cơ thể: Tạng, Phủ, Khí, Huyết, Cân, Mạch, Cốt, Tủy.',
    items: [
      { id: 'LR13', name: 'Chương môn', group: 'Tạng hội', note: 'Chủ trị bệnh mạn tính của Ngũ tạng, đặc biệt tỳ vị hư yếu, đau tức hạ sườn.', badge: 'Hội · Tạng', color: '#22c55e' },
      { id: 'CV12', name: 'Trung quản', group: 'Phủ hội', note: 'Chủ trị bệnh của Lục phủ, nhất là dạ dày, ruột, đầy bụng, ợ hơi, buồn nôn.', badge: 'Hội · Phủ', color: '#facc15' },
      { id: 'CV17', name: 'Đản trung', group: 'Khí hội', note: 'Điều hòa khí cơ toàn thân: tức ngực, khó thở, hen suyễn, nấc cụt, ít sữa.', badge: 'Hội · Khí', color: '#00e5c3' },
      { id: 'BL17', name: 'Cách du', group: 'Huyết hội', note: 'Bổ huyết, hoạt huyết hóa ứ, cầm máu: thiếu máu, rong kinh, đau do huyết ứ.', badge: 'Hội · Huyết', color: '#ff4d4f' },
      { id: 'GB34', name: 'Dương lăng tuyền', group: 'Cân hội', note: 'Thư cân giãn cơ: co rút gân cơ, chuột rút, đau khớp, yếu liệt chi dưới.', badge: 'Hội · Cân', color: '#4ade80' },
      { id: 'LU9', name: 'Thái uyên', group: 'Mạch hội', note: 'Thông mạch điều khí huyết: mạch yếu, bệnh tim mạch, tuần hoàn kém, ho suyễn.', badge: 'Hội · Mạch', color: '#e2e8f0' },
      { id: 'BL11', name: 'Đại trữ', group: 'Cốt hội', note: 'Chủ trị bệnh lý xương khớp: thoái hóa cột sống, đau nhức xương, loãng xương.', badge: 'Hội · Cốt', color: '#60a5fa' },
      { id: 'GB39', name: 'Huyền chung (Tuyệt cốt)', group: 'Tủy hội', note: 'Bổ tủy dưỡng não: đau đầu, chóng mặt, ù tai, di chứng tai biến, suy nhược.', badge: 'Hội · Tủy', color: '#c084fc' }
    ]
  },

  // 3. Bát mạch giao hội huyệt (4 cặp phối huyệt trên - dưới)
  bat_mach: {
    title: 'Bát mạch giao hội huyệt (4 cặp phối huyệt trên – dưới)',
    desc: 'Tám huyệt nằm ở vùng cổ tay và cổ chân thông trực tiếp với Kỳ kinh bát mạch, trên lâm sàng luôn phối theo 4 cặp Trên – Dưới cố định.',
    pairs: [
      {
        pairId: 'p1',
        color: '#00e5c3',
        upper: { id: 'PC6', name: 'Nội quan', vessel: 'Thông Âm duy mạch' },
        lower: { id: 'SP4', name: 'Công tôn', vessel: 'Thông Xung mạch' },
        region: 'Ngực, tim, dạ dày',
        note: 'Phối cặp chủ lực cho đau tức ngực, rối loạn nhịp tim, viêm loét dạ dày, buồn nôn, trào ngược.'
      },
      {
        pairId: 'p2',
        color: '#fbbf24',
        upper: { id: 'SI3', name: 'Hậu khê', vessel: 'Thông Đốc mạch' },
        lower: { id: 'BL62', name: 'Thân mạch', vessel: 'Thông Dương kiểu mạch' },
        region: 'Góc mắt trong, cổ gáy, vai lưng',
        note: 'Chuyên trị đau vai gáy, vẹo cổ cấp, đau dọc cột sống lưng, mất ngủ hay mở mắt trằn trọc.'
      },
      {
        pairId: 'p3',
        color: '#ff4d4f',
        upper: { id: 'TE5', name: 'Ngoại quan', vessel: 'Thông Dương duy mạch' },
        lower: { id: 'GB41', name: 'Túc lâm khấp', vessel: 'Thông Đới mạch' },
        region: 'Góc mắt ngoài, sau tai, vai, má, sườn',
        note: 'Chuyên trị đau nửa đầu (thiên đầu thống), ù tai điếc tai, đau mạng sườn, đau khớp vai, khí hư.'
      },
      {
        pairId: 'p4',
        color: '#60a5fa',
        upper: { id: 'LU7', name: 'Liệt khuyết', vessel: 'Thông Nhâm mạch' },
        lower: { id: 'KI6', name: 'Chiếu hải', vessel: 'Thông Âm kiểu mạch' },
        region: 'Phổi, họng, ngực, cơ hoành',
        note: 'Chuyên trị viêm họng mạn, khàn tiếng, ho hen kéo dài, đau tức ngực, rối loạn tiểu tiện và kinh nguyệt.'
      }
    ]
  },

  // 4. Ngũ du huyệt (60 huyệt trên 12 kinh chính)
  ngu_du: {
    title: 'Ngũ du huyệt (60 huyệt trên 12 kinh chính)',
    desc: 'Năm bậc huyệt phân bố từ đầu ngón tay/chân vào đến khuỷu tay/đầu gối, ví như dòng nước từ nhỏ đến lớn. Kinh Âm đi theo Mộc–Hỏa–Thổ–Kim–Thủy; Kinh Dương đi theo Kim–Thủy–Mộc–Hỏa–Thổ.',
    levels: [
      { key: 'tinh', name: 'Tỉnh', yinEl: 'moc', yangEl: 'kim', clinical: 'Cấp cứu hôn mê, sốt cao, đầy tức vùng dưới tim (tâm hạ mãn), thanh nhiệt đầu kinh.' },
      { key: 'huynh', name: 'Huỳnh', yinEl: 'hoa', yangEl: 'thuy', clinical: 'Thanh nhiệt hạ sốt, giảm nóng rát, sưng đau cấp tính do nhiệt tà (thân nhiệt).' },
      { key: 'du', name: 'Du', yinEl: 'tho', yangEl: 'moc', clinical: 'Trị nặng mình, đau nhức khớp xương (thể trọng tiết thống); ở kinh Âm kiêm luôn Nguyên huyệt.' },
      { key: 'kinh', name: 'Kinh', yinEl: 'kim', yangEl: 'hoa', clinical: 'Trị ho suyễn, sốt rét nóng lạnh qua lại, bệnh về giọng nói và gân cơ (suyễn khái hàn nhiệt).' },
      { key: 'hop', name: 'Hợp', yinEl: 'thuy', yangEl: 'tho', clinical: 'Trị khí nghịch, tiêu chảy, bệnh lý sâu ở Tạng Phủ bên trong (nghịch khí nhi tiết).' }
    ],
    meridians: [
      { mer: 'LU', name: 'Kinh Phế', type: 'yin', tinh: 'LU11', huynh: 'LU10', du: 'LU9', kinh: 'LU8', hop: 'LU5' },
      { mer: 'LI', name: 'Kinh Đại trường', type: 'yang', tinh: 'LI1', huynh: 'LI2', du: 'LI3', kinh: 'LI5', hop: 'LI11' },
      { mer: 'ST', name: 'Kinh Vị', type: 'yang', tinh: 'ST45', huynh: 'ST44', du: 'ST43', kinh: 'ST41', hop: 'ST36' },
      { mer: 'SP', name: 'Kinh Tỳ', type: 'yin', tinh: 'SP1', huynh: 'SP2', du: 'SP3', kinh: 'SP5', hop: 'SP9' },
      { mer: 'HT', name: 'Kinh Tâm', type: 'yin', tinh: 'HT9', huynh: 'HT8', du: 'HT7', kinh: 'HT4', hop: 'HT3' },
      { mer: 'SI', name: 'Kinh Tiểu trường', type: 'yang', tinh: 'SI1', huynh: 'SI2', du: 'SI3', kinh: 'SI5', hop: 'SI8' },
      { mer: 'BL', name: 'Kinh Bàng quang', type: 'yang', tinh: 'BL67', huynh: 'BL66', du: 'BL65', kinh: 'BL60', hop: 'BL40' },
      { mer: 'KI', name: 'Kinh Thận', type: 'yin', tinh: 'KI1', huynh: 'KI2', du: 'KI3', kinh: 'KI7', hop: 'KI10' },
      { mer: 'PC', name: 'Kinh Tâm bào', type: 'yin', tinh: 'PC9', huynh: 'PC8', du: 'PC7', kinh: 'PC5', hop: 'PC3' },
      { mer: 'TE', name: 'Kinh Tam tiêu', type: 'yang', tinh: 'TE1', huynh: 'TE2', du: 'TE3', kinh: 'TE6', hop: 'TE10' },
      { mer: 'GB', name: 'Kinh Đởm', type: 'yang', tinh: 'GB44', huynh: 'GB43', du: 'GB41', kinh: 'GB38', hop: 'GB34' },
      { mer: 'LR', name: 'Kinh Can', type: 'yin', tinh: 'LR1', huynh: 'LR2', du: 'LR3', kinh: 'LR4', hop: 'LR8' }
    ]
  },

  // 5, 6, 7, 8. Bảng tổng hợp 12 Tạng Phủ (Nguyên – Lạc – Bối du – Mộ – Khích – Hạ hợp)
  tang_phu: {
    title: 'Bảng tổng hợp 12 Tạng Phủ (Nguyên · Lạc · Bối du · Mộ · Khích · Hạ hợp)',
    desc: 'Tra cứu nhanh toàn bộ hệ thống huyệt đặc hiệu gắn với từng Tạng Phủ để phối hợp Nguyên–Lạc, Du–Mộ, Khích cấp cứu và Hạ hợp trị Phủ bệnh.',
    role_notes: {
      nguyen: 'Nguyên huyệt (12 huyệt): Nơi nguyên khí tạng phủ hội tụ; chủ trị bệnh hư tổn và mạn tính của chính tạng phủ đó.',
      lac: 'Lạc huyệt (15 huyệt): Nối liền 2 kinh biểu – lý; dùng phối Nguyên–Lạc trị bệnh đồng thời cả hai kinh tương ứng.',
      du: 'Bối du huyệt (12 huyệt): Nằm dọc kinh Bàng quang ở lưng; thiên về trị bệnh mạn tính, hư chứng của Ngũ tạng.',
      mo: 'Mộ huyệt (12 huyệt): Nằm ở ngực bụng gần tạng phủ; thiên về trị bệnh cấp tính, thực chứng của Lục phủ và ấn đau giúp chẩn đoán.',
      khich: 'Khích huyệt (16 huyệt): Nơi khí huyết tụ sâu; chuyên dùng cắt cơn đau cấp tính (kinh Dương) và cầm máu/cấp chứng huyết (kinh Âm).',
      hahop: 'Hạ hợp huyệt (6 huyệt của Lục phủ): Nằm quanh khớp gối cẳng chân; đặc trị bệnh lý của 6 Phủ (Vị, Đại trường, Tiểu trường, Đởm, Bàng quang, Tam tiêu).'
    },
    organs: [
      { mer: 'LU', organ: 'Phế', nguyen: 'LU9', lac: 'LU7', du: 'BL13', mo: 'LU1', khich: 'LU6', hahop: '' },
      { mer: 'LI', organ: 'Đại trường', nguyen: 'LI4', lac: 'LI6', du: 'BL25', mo: 'ST25', khich: 'LI7', hahop: 'ST37' },
      { mer: 'ST', organ: 'Vị', nguyen: 'ST42', lac: 'ST40', du: 'BL21', mo: 'CV12', khich: 'ST34', hahop: 'ST36' },
      { mer: 'SP', organ: 'Tỳ', nguyen: 'SP3', lac: 'SP4', du: 'BL20', mo: 'LR13', khich: 'SP8', hahop: '' },
      { mer: 'HT', organ: 'Tâm', nguyen: 'HT7', lac: 'HT5', du: 'BL15', mo: 'CV14', khich: 'HT6', hahop: '' },
      { mer: 'SI', organ: 'Tiểu trường', nguyen: 'SI4', lac: 'SI7', du: 'BL27', mo: 'CV4', khich: 'SI6', hahop: 'ST39' },
      { mer: 'BL', organ: 'Bàng quang', nguyen: 'BL64', lac: 'BL58', du: 'BL28', mo: 'CV3', khich: 'BL63', hahop: 'BL40' },
      { mer: 'KI', organ: 'Thận', nguyen: 'KI3', lac: 'KI4', du: 'BL23', mo: 'GB25', khich: 'KI5', hahop: '' },
      { mer: 'PC', organ: 'Tâm bào', nguyen: 'PC7', lac: 'PC6', du: 'BL14', mo: 'CV17', khich: 'PC4', hahop: '' },
      { mer: 'TE', organ: 'Tam tiêu', nguyen: 'TE4', lac: 'TE5', du: 'BL22', mo: 'CV5', khich: 'TE7', hahop: 'BL39' },
      { mer: 'GB', organ: 'Đởm', nguyen: 'GB40', lac: 'GB37', du: 'BL19', mo: 'GB24', khich: 'GB36', hahop: 'GB34' },
      { mer: 'LR', organ: 'Can', nguyen: 'LR3', lac: 'LR5', du: 'BL18', mo: 'LR14', khich: 'LR6', hahop: '' }
    ],
    extra_lac: [
      { id: 'CV15', name: 'Cưu vĩ', target: 'Lạc của mạch Nhâm', note: 'Trị đau tức vùng bụng ngực, tâm thần bất an, hồi hộp.' },
      { id: 'GV1', name: 'Trường cường', target: 'Lạc của mạch Đốc', note: 'Trị cứng nặng cột sống lưng, trĩ, sa trực tràng, đau đầu.' },
      { id: 'SP21', name: 'Đại bao', target: 'Đại lạc của Tỳ', note: 'Thống lĩnh các lạc mạch toàn thân; trị đau nhức khắp người hoặc toàn thân yếu mỏi.' }
    ],
    extra_khich: [
      { id: 'GB35', name: 'Dương giao', target: 'Khích của Dương duy mạch', note: 'Trị đau cấp mạng sườn, đau căng cẳng chân ngoài, lạnh run sốt cao.' },
      { id: 'KI9', name: 'Trúc tân', target: 'Khích của Âm duy mạch', note: 'Trị đau tức vùng tim ngực cấp, bứt rứt lo âu, chuột rút bắp chân.' },
      { id: 'BL59', name: 'Phụ dương', target: 'Khích của Dương kiểu mạch', note: 'Trị đau lưng cấp, đau đầu căng tức, sưng đau mắt cá ngoài.' },
      { id: 'KI8', name: 'Giao tín', target: 'Khích của Âm kiểu mạch', note: 'Trị rong kinh băng huyết cấp, bí tiểu, đau vùng bụng dưới và mắt cá trong.' }
    ]
  }
};
