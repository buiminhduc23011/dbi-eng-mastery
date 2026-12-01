// Curated TOEIC study resources. Links open in a new tab; content is not copied
// into this app, so learners always see the latest material from each provider.
export type ToeicResource = {
  name: string;
  url: string;
  description: string;
  kind: 'official' | 'free' | 'listening';
  badge: string;
};

export const toeicResources: ToeicResource[] = [
  {
    name: 'ETS – TOEIC Test Preparation',
    url: 'https://www.ets.org/toeic/test-takers/prepare.html',
    description: 'Sách hướng dẫn, đề mẫu và giải thích đáp án chính thức từ ETS. Nên đọc kỹ cấu trúc đề trước khi luyện.',
    kind: 'official',
    badge: 'Chính thức',
  },
  {
    name: 'ETS – TOEIC Resources',
    url: 'https://www.ets.org/toeic/resources.html',
    description: 'Thang điểm, hướng dẫn dành cho thí sinh và các tài liệu ôn thi chính thức.',
    kind: 'official',
    badge: 'Chính thức',
  },
  {
    name: 'IIG Việt Nam – TOEIC',
    url: 'https://toeic.iigvietnam.edu.vn/vi',
    description: 'Đơn vị tổ chức thi TOEIC tại Việt Nam: lịch thi, lệ phí, địa điểm và thông tin chứng chỉ.',
    kind: 'official',
    badge: 'Tại Việt Nam',
  },
  {
    name: 'IIG – Ôn thi TOEIC',
    url: 'https://onthi.iigvietnam.com/',
    description: 'Nền tảng luyện đề của IIG với ngân hàng câu hỏi và lộ trình học; một số nội dung cần tài khoản.',
    kind: 'official',
    badge: 'Luyện đề',
  },
  {
    name: 'Exam English – TOEIC',
    url: 'https://www.examenglish.com/TOEIC/index.html',
    description: 'Đề luyện miễn phí theo từng phần, bài kiểm tra trình độ và giải thích thang điểm 10–990.',
    kind: 'free',
    badge: 'Miễn phí',
  },
  {
    name: 'EnglishClub – TOEIC Practice',
    url: 'https://www.englishclub.com/esl-exams/ets-toeic-practice.php',
    description: 'Bài luyện ngắn cho từng Part kèm đáp án giải thích, chỉ ra bẫy thường gặp và mẹo làm bài.',
    kind: 'free',
    badge: 'Miễn phí',
  },
  {
    name: 'TOEIC Training',
    url: 'https://www.toeic-training.com/',
    description: 'Đề full 200 câu có audio, hẹn giờ như thi thật và quy đổi điểm 10–990; không cần tài khoản.',
    kind: 'free',
    badge: 'Miễn phí',
  },
  {
    name: 'BBC Learning English',
    url: 'https://www.bbc.co.uk/learningenglish/',
    description: 'Luyện nghe giọng Anh-Anh qua 6 Minute English; hữu ích cho nền tảng nghe Part 3–4.',
    kind: 'listening',
    badge: 'Luyện nghe',
  },
  {
    name: 'VOA Learning English',
    url: 'https://learningenglish.voanews.com/',
    description: 'Tin tức đọc chậm, rõ ràng, có transcript; phù hợp để luyện nghe chép chính tả.',
    kind: 'listening',
    badge: 'Luyện nghe',
  },
  {
    name: 'TED Talks',
    url: 'https://www.ted.com/talks',
    description: 'Bài nói có phụ đề; luyện nghe hiểu ý chính và mở rộng từ vựng về công việc.',
    kind: 'listening',
    badge: 'Luyện nghe',
  },
];

// Short description of each part so learners know what they are practising.
export const toeicParts = [
  { part: 1, name: 'Photographs', vi: 'Mô tả tranh', tip: 'Nghe 4 câu mô tả và chọn câu đúng với hình.' },
  { part: 2, name: 'Question-Response', vi: 'Hỏi – đáp', tip: 'Nghe câu hỏi, chọn câu trả lời phù hợp trong 3 lựa chọn.' },
  { part: 3, name: 'Conversations', vi: 'Hội thoại', tip: 'Nghe đoạn hội thoại ngắn và trả lời câu hỏi.' },
  { part: 4, name: 'Short Talks', vi: 'Bài nói ngắn', tip: 'Nghe thông báo, quảng cáo hoặc tin nhắn.' },
  { part: 5, name: 'Incomplete Sentences', vi: 'Điền câu', tip: 'Chọn từ đúng để hoàn thành câu.' },
  { part: 6, name: 'Text Completion', vi: 'Điền đoạn văn', tip: 'Chọn từ phù hợp cho chỗ trống trong đoạn ngắn.' },
  { part: 7, name: 'Reading Comprehension', vi: 'Đọc hiểu', tip: 'Đọc thông báo, email, quảng cáo và trả lời câu hỏi.' },
] as const;
