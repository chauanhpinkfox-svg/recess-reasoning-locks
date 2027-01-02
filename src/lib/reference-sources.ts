// Curated, externally checked links only. Never generate URLs or claim live search.
export type ReferenceSource = {
  title: string;
  publisher: string;
  year: string;
  language: string;
  url: string;
  summary: string;
  limitation: string;
};

const sources = {
  phone: {
    title: "Điện thoại trong trường học: cấm hay không?",
    publisher: "UNESCO", year: "2023 · cập nhật 2025", language: "Tiếng Anh",
    url: "https://www.unesco.org/en/articles/smartphones-school-only-when-they-clearly-support-learning",
    summary: "Tổng hợp chính sách về điện thoại ở trường và các ngoại lệ, như nhu cầu y tế hoặc hỗ trợ học tập.",
    limitation: "Chính sách ở trường nói chung không chứng minh tác động riêng của việc dùng điện thoại trong giờ ra chơi.",
  },
  technology: {
    title: "Công nghệ trong giáo dục: lợi ích và giới hạn",
    publisher: "UNESCO · GEM", year: "2023", language: "Tiếng Anh",
    url: "https://gem-report-2023.unesco.org/",
    summary: "Báo cáo xem xét cơ hội tiếp cận học tập, sự bất bình đẳng và chất lượng bằng chứng về công nghệ giáo dục.",
    limitation: "Hiệu quả phụ thuộc bối cảnh; không thể suy ra mọi công nghệ đều có ích hoặc có hại.",
  },
  assessment: {
    title: "Đánh giá để hỗ trợ quá trình học",
    publisher: "UNESCO · NEQMAP", year: "Không hiển thị năm trong phần đã đối chiếu", language: "Tiếng Anh",
    url: "https://neqmap.bangkok.unesco.org/assessment-for-learning-bringing-the-attention-back-to-learning/",
    summary: "Phân biệt việc đo kết quả bằng điểm với phản hồi giúp học sinh tiến bộ trong quá trình học.",
    limitation: "Bài giới thiệu một cách đánh giá; không phủ nhận toàn bộ vai trò của điểm số.",
  },
  group: {
    title: "Học tập hợp tác trong nhóm nhỏ",
    publisher: "Education Endowment Foundation (EEF)", year: "2021", language: "Tiếng Anh",
    url: "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/collaborative-learning-approaches",
    summary: "Nhóm cần nhiệm vụ rõ ràng và cơ hội để mọi thành viên tham gia; làm việc nhóm không tự động hiệu quả.",
    limitation: "Nguồn bàn về cách học hợp tác, không quy định phải chia điểm nhóm thế nào.",
  },
  ai: {
    title: "Hướng dẫn sử dụng AI tạo sinh trong giáo dục",
    publisher: "UNESCO", year: "2023", language: "Tiếng Anh",
    url: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    summary: "Đề xuất sử dụng AI lấy con người làm trung tâm, chú ý độ tuổi, quyền riêng tư và giá trị học tập.",
    limitation: "Đây là hướng dẫn, không thay thế quy định về gian lận của trường bạn.",
  },
  trend: {
    title: "Mạng xã hội và sức khỏe tinh thần tuổi teen",
    publisher: "UNICEF", year: "2018", language: "Tiếng Anh",
    url: "https://www.unicef.org/stories/social-media-bad-teens-mental-health",
    summary: "Nêu trải nghiệm tích cực lẫn rủi ro của mạng xã hội, trong đó có nhu cầu được công nhận và sợ bị từ chối.",
    limitation: "Bài viết cũ và nhấn mạnh cần thêm bằng chứng; không chứng minh mọi trend đều gây hại.",
  },
  uniform: {
    title: "Đồng phục và kết quả học tập",
    publisher: "Education Endowment Foundation (EEF)", year: "2025", language: "Tiếng Anh",
    url: "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/school-uniform",
    summary: "Bằng chứng về ảnh hưởng của đồng phục tới học tập còn yếu; cần cân nhắc cả chi phí với gia đình.",
    limitation: "Thiếu bằng chứng không đồng nghĩa đã chứng minh đồng phục vô ích.",
  },
  feedback: {
    title: "Phản hồi giúp người học tiến bộ",
    publisher: "Education Endowment Foundation (EEF)", year: "2021", language: "Tiếng Anh",
    url: "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/feedback",
    summary: "Phản hồi hiệu quả cung cấp thông tin cụ thể để người học điều chỉnh cách làm và tiến tới mục tiêu.",
    limitation: "Không kết luận thất bại luôn dẫn đến thành công; cần xem người học thay đổi điều gì.",
  },
  history: {
    title: "Bối cảnh trận Điện Biên Phủ",
    publisher: "Britannica Kids · Students", year: "Không hiển thị năm trong phần đã đối chiếu", language: "Tiếng Anh",
    url: "https://kids.britannica.com/students/article/Battle-of-Dien-Bien-Phu/274000",
    summary: "Giới thiệu trận Điện Biên Phủ trong bối cảnh Chiến tranh Đông Dương lần thứ nhất.",
    limitation: "Bài bách khoa ngắn; nên đối chiếu sách giáo khoa về diễn biến và tác động ngoại giao. Có thể cần tài khoản để đọc toàn bộ.",
  },
  urban: {
    title: "Đô thị hóa ở Việt Nam: cơ hội và thách thức",
    publisher: "World Bank", year: "2012", language: "Tiếng Anh",
    url: "https://www.worldbank.org/en/news/press-release/2012/04/05/vietnam-needs-to-seize-its-urbanization-opportunities-to-become-a-middle-income-country",
    summary: "Nêu vai trò của đô thị với tăng trưởng và giảm nghèo, đồng thời chỉ ra áp lực giao thông, hạ tầng và thị trường đất.",
    limitation: "Nguồn lịch sử, không dùng số liệu trong bài như số liệu hiện nay của Việt Nam.",
  },
  expression: {
    title: "Quyền tự do biểu đạt · Điều 19",
    publisher: "OHCHR · Liên Hợp Quốc", year: "1966", language: "Tiếng Anh",
    url: "https://www.ohchr.org/en/instruments-mechanisms/instruments/international-covenant-civil-and-political-rights",
    summary: "Điều 19 nêu quyền biểu đạt cùng trách nhiệm và điều kiện hạn chế để bảo vệ quyền của người khác, trật tự hoặc sức khỏe công cộng.",
    limitation: "Đây là văn kiện quốc tế; không thay thế việc tra cứu pháp luật Việt Nam cho một tình huống cụ thể.",
  },
  literature: {
    title: "Chí Phèo · đọc tác phẩm gốc",
    publisher: "Bảo tàng Văn học Việt Nam · Nam Cao", year: "Tác phẩm 1941", language: "Tiếng Việt",
    url: "https://baotangvanhoc.vn/tac-pham/truyen/chi-pheo/",
    summary: "Đọc lời kể và hành động của nhân vật để chọn dẫn chứng, thay vì chỉ dựa vào một bài văn mẫu.",
    limitation: "Tác phẩm là nguồn dẫn chứng, không đưa ra một kết luận duy nhất về việc nhân vật đáng thương hay đáng trách.",
  },
  bags: {
    title: "So sánh vòng đời túi nhựa và các lựa chọn thay thế",
    publisher: "Journal of Cleaner Production · Ahamed và cộng sự", year: "2020", language: "Tiếng Anh",
    url: "https://doi.org/10.1016/j.jclepro.2020.123956",
    summary: "Nghiên cứu xem xét nguyên liệu, sản xuất, khả năng tái sử dụng và xử lý rác khi so sánh các loại túi.",
    limitation: "Nghiên cứu theo bối cảnh Singapore, không áp dụng nguyên kết quả cho Việt Nam. Toàn văn có thể cần trả phí; phần tóm tắt dùng để tham khảo.",
  },
} satisfies Record<string, ReferenceSource>;

const byTopic: Record<string, readonly ReferenceSource[]> = {
  "Có nên cấm học sinh dùng điện thoại trong giờ ra chơi?": [sources.phone, sources.technology],
  "Điểm số cao có phải là thước đo của một học sinh giỏi?": [sources.assessment],
  "Bạn làm ít trong nhóm có nên nhận cùng điểm với cả nhóm?": [sources.group],
  "Dùng AI để làm bài tập có phải là gian lận?": [sources.ai, sources.technology],
  "Có nên đu theo mọi trend trên mạng để không bị lạc lõng?": [sources.trend],
  "Học sinh có nên được tự chọn trang phục đến trường?": [sources.uniform],
  "Thất bại có thật sự là mẹ thành công?": [sources.feedback],
  "Vì sao chiến thắng Điện Biên Phủ 1954 được coi là bước ngoặt lịch sử?": [sources.history],
  "Đô thị hóa nhanh mang lại lợi ích hay gánh nặng nhiều hơn cho Việt Nam?": [sources.urban],
  "Tự do ngôn luận trên mạng có nghĩa là muốn nói gì thì nói?": [sources.expression],
  "Chí Phèo đáng thương hay đáng trách?": [sources.literature],
  "Có nên thay hoàn toàn túi nylon bằng túi giấy?": [sources.bags],
};

export function referencesForTopic(topic: string): readonly ReferenceSource[] {
  return byTopic[topic.trim()] ?? [];
}

export function referenceReadingPrompt(level: number): string {
  if (level <= 0) return "Khởi Động: chọn một chi tiết trong nguồn. Chi tiết đó hỗ trợ lý do của bạn như thế nào?";
  if (level === 1) return "Đảo Chiều: tìm một giới hạn hoặc chi tiết có thể khiến bạn cần xem lại quan điểm ban đầu.";
  return "Trùm Cuối: dẫn chứng nào giúp bạn kết luận có điều kiện? Điều gì vẫn cần kiểm chứng thêm?";
}