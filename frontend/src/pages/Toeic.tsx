import { useEffect, useState } from 'react';
import { speak, stopSpeak } from '../lib/speech';
import { extraQuestions, extraDictations } from '../data/toeic';
import { practiceExams } from '../data/toeic-exams';

type Question = { part: number; prompt: string; audio?: string; options: string[]; answer: number; explain: string; vi: string };
const questions: Question[] = [...extraQuestions,
 { part: 1, prompt: 'Quan sát hình minh họa: 👩‍💻 🪑 — Chọn câu mô tả phù hợp.', audio: 'A. A woman is sitting at a computer. B. A woman is driving a car. C. A man is cooking dinner. D. A woman is standing outside.', options: ['A', 'B', 'C', 'D'], answer: 0, explain: 'Sitting at a computer: đang ngồi trước máy tính.', vi: 'Một phụ nữ đang ngồi trước máy tính.' },
 { part: 2, prompt: 'Nghe câu hỏi và chọn câu trả lời phù hợp.', audio: 'When will the meeting start?', options: ['At nine thirty.', 'In the meeting room.', 'Yes, I met her.'], answer: 0, explain: 'When hỏi thời gian; at nine thirty là lúc 9 giờ 30.', vi: 'Cuộc họp bắt đầu lúc nào? — Lúc 9 giờ 30.' },
 { part: 2, prompt: 'Nghe câu hỏi và chọn câu trả lời phù hợp.', audio: 'Where can I find the printer?', options: ['On the second floor.', 'At three o’clock.', 'Yes, I can print.'], answer: 0, explain: 'Where hỏi địa điểm; on the second floor là ở tầng hai.', vi: 'Tôi tìm máy in ở đâu? — Ở tầng hai.' },
 { part: 3, prompt: 'Nghe hội thoại. Why will the woman be late?', audio: 'Man: Are you coming to the meeting? Woman: Yes, but my train is delayed. I will arrive ten minutes late.', options: ['Her train is delayed.', 'She forgot the meeting.', 'She is preparing a report.', 'Her car needs repairs.'], answer: 0, explain: 'My train is delayed nghĩa là chuyến tàu của tôi bị trễ.', vi: 'Tàu bị trễ nên cô ấy sẽ đến muộn mười phút.' },
 { part: 4, prompt: 'Nghe thông báo. Where should passengers go?', audio: 'Attention passengers. The flight to Hanoi will now depart from gate twelve instead of gate eight. Please proceed to gate twelve.', options: ['Gate eight', 'Gate twelve', 'The ticket office', 'The baggage claim'], answer: 1, explain: 'Thông báo đổi từ cửa số 8 sang cửa số 12.', vi: 'Hành khách vui lòng đến cửa số 12.' },
 { part: 5, prompt: 'Please ___ the report before Friday.', options: ['finish', 'finishes', 'finished', 'finishing'], answer: 0, explain: 'Sau please dùng động từ nguyên mẫu.', vi: 'Vui lòng hoàn thành báo cáo trước thứ Sáu.' },
 { part: 5, prompt: 'The meeting will begin ___ 9 a.m.', options: ['in', 'on', 'at', 'for'], answer: 2, explain: 'Dùng at trước giờ cụ thể.', vi: 'Cuộc họp sẽ bắt đầu lúc 9 giờ sáng.' },
 { part: 5, prompt: 'All employees must submit ___ forms today.', options: ['they', 'them', 'their', 'theirs'], answer: 2, explain: 'Trước danh từ forms cần tính từ sở hữu their.', vi: 'Tất cả nhân viên phải nộp mẫu đơn của họ hôm nay.' },
 { part: 5, prompt: 'We postponed the event ___ the heavy rain.', options: ['because', 'because of', 'although', 'unless'], answer: 1, explain: 'Because of đi trước cụm danh từ the heavy rain.', vi: 'Chúng tôi hoãn sự kiện vì mưa lớn.' },
 { part: 6, prompt: 'Dear staff, The office will be closed on Monday. Please ___ your work before Friday. Thank you.', options: ['complete', 'completes', 'completed', 'completion'], answer: 0, explain: 'Sau please dùng động từ nguyên mẫu complete.', vi: 'Văn phòng đóng cửa thứ Hai. Vui lòng hoàn thành công việc trước thứ Sáu.' },
 { part: 7, prompt: 'The store is closed today. It will reopen tomorrow. When can customers visit?', options: ['Today', 'Tomorrow', 'Next week', 'Yesterday'], answer: 1, explain: 'Reopen tomorrow nghĩa là mở cửa trở lại vào ngày mai.', vi: 'Cửa hàng đóng cửa hôm nay và sẽ mở lại ngày mai.' },
 { part: 7, prompt: 'NOTICE: The library closes at 5 p.m. on Friday for maintenance. Why does the library close early?', options: ['For maintenance', 'For a meeting', 'For a holiday', 'For a delivery'], answer: 0, explain: 'For maintenance nghĩa là để bảo trì.', vi: 'Thư viện đóng cửa lúc 5 giờ thứ Sáu để bảo trì.' },
];
const dictations = [...extraDictations,
 { en: 'The meeting starts at nine.', vi: 'Cuộc họp bắt đầu lúc chín giờ.' },
 { en: 'Please send me the report tomorrow.', vi: 'Vui lòng gửi báo cáo cho tôi vào ngày mai.' },
 { en: 'The train is delayed by ten minutes.', vi: 'Chuyến tàu bị trễ mười phút.' },
 { en: 'We need to change the delivery date.', vi: 'Chúng ta cần thay đổi ngày giao hàng.' },
];
type Stat = { correct: number; total: number };
type Stats = Record<string, Stat>;
const key = 'toeic-practice-stats-v1';
function readStats(): Stats { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; } }
const normalize = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
const makeMixed = () => [2, 3, 4, 5, 6, 7].flatMap(part =>
 questions.filter(q => q.part === part).sort(() => Math.random() - 0.5).slice(0, part === 5 || part === 7 ? 4 : 3));

export default function Toeic() {
 const [part, setPart] = useState(5);
 const [index, setIndex] = useState(0);
 const [selected, setSelected] = useState<number | null>(null);
 const [stats, setStats] = useState<Stats>(readStats);
 const [mode, setMode] = useState<'parts' | 'dictation' | 'mixed' | 'exam'>('parts');
 const [examId, setExamId] = useState(1);
 const [mixed, setMixed] = useState<Question[]>([]);
 const [sessionScore, setSessionScore] = useState(0);
 const [text, setText] = useState('');
 const [revealed, setRevealed] = useState(false);
 const [started, setStarted] = useState(() => Date.now());
 const [elapsed, setElapsed] = useState(0);
 const list: Question[] = mode === 'exam' ? practiceExams[examId - 1].questions : mode === 'mixed' ? mixed : questions.filter(q => q.part === part);
 const q = list[index];
 const d = dictations[index % dictations.length];
 useEffect(() => { const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000); return () => window.clearInterval(timer); }, [started]);
 useEffect(() => () => stopSpeak(), []);
 const reset = () => { setIndex(0); setSessionScore(0); setSelected(null); setText(''); setRevealed(false); setStarted(Date.now()); setElapsed(0); stopSpeak(); };
 const record = (name: string, correct: boolean) => { setStats(old => { const previous = old[name] || { correct: 0, total: 0 }; const next = { ...old, [name]: { correct: previous.correct + Number(correct), total: previous.total + 1 } }; localStorage.setItem(key, JSON.stringify(next)); return next; }); };
 const next = () => { setIndex(i => i + 1); setSelected(null); setText(''); setRevealed(false); stopSpeak(); };
 const done = mode === 'dictation' ? index >= dictations.length : index >= list.length;
 return <div className="toeic-layout">
  <section className="study-surface toeic-practice space-y-4"><h2 className="text-xl font-bold">Chọn cách luyện</h2><div className="toeic-tabs">{Array.from({length: 7}, (_, i) => i + 1).map(n => <button key={n} aria-pressed={mode === 'parts' && part === n} className="quiet-button" onClick={() => { setMode('parts'); setPart(n); reset(); }}>Part {n}</button>)}<button aria-pressed={mode === 'mixed'} className="quiet-button" onClick={() => { setMixed(makeMixed()); setMode('mixed'); reset(); }}>Mini test</button><button aria-pressed={mode === 'exam'} className="quiet-button" onClick={() => { setMode('exam'); setExamId(1); reset(); }}>Đề đọc hiểu</button><button aria-pressed={mode === 'dictation'} className="quiet-button" onClick={() => { setMode('dictation'); reset(); }}>Nghe chép chính tả</button></div>{mode === 'exam' && <div className="toeic-tabs">{practiceExams.map(e => <button key={e.id} className="quiet-button" aria-pressed={examId === e.id} onClick={() => { setExamId(e.id); reset(); }}>Đề {e.id}</button>)}<span className="text-sm">10 câu · Part 5 và 7 · có giải thích ngay</span></div>}<p className="text-sm">Bài tự biên soạn cho người mới bắt đầu. Giọng đọc do thiết bị tạo; hình minh họa và bài ngắn chỉ giúp làm quen, không mô phỏng đầy đủ đề thi.</p><p className="text-sm">Thời gian phiên: {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</p>
  {done ? <div className="space-y-3">{mode !== 'dictation' && <p>{sessionScore}/{list.length}</p>}<p>Đã hoàn thành lượt luyện. Xem kết quả theo dạng bên dưới hoặc luyện lại.</p><button className="quiet-button" onClick={reset}>Luyện lại</button></div> : mode !== 'dictation' ? <div className="space-y-4"><p className="font-bold">Part {part} · Câu {index + 1}/{list.length}</p><p>{q.prompt}</p>{q.audio && <button className="quiet-button" onClick={() => speak(q.audio!)}>▶ Nghe {selected !== null ? 'lại' : 'câu hỏi'}</button>}<div className="toeic-options">{q.options.map((option, i) => <button key={option} disabled={selected !== null} className={`toeic-option ${selected === i ? (i === q.answer ? "correct" : "incorrect") : selected !== null && i === q.answer ? "correct" : ""}`} onClick={() => { setSelected(i); if (i === q.answer) setSessionScore(n => n + 1); record(`Part ${q.part}`, i === q.answer); }}>{String.fromCharCode(65+i)}. {option}</button>)}</div>{selected !== null && <div className="toeic-feedback space-y-2" role="status"><p className="font-bold">{selected === q.answer ? 'Đúng rồi!' : `Chưa đúng. Đáp án: ${String.fromCharCode(65+q.answer)}. ${q.options[q.answer]}`}</p><p>{q.explain}</p><p>{q.vi}</p>{q.audio && <p className="text-sm">Nội dung nghe: {q.audio}</p>}<button className="quiet-button" onClick={next}>Câu tiếp theo →</button></div>}</div> : <div className="space-y-3"><p className="font-bold">Nghe và gõ · Câu {index + 1}/{dictations.length}</p><div className="flex gap-2"><button className="quiet-button" onClick={() => speak(d.en)}>▶ Nghe</button><button className="quiet-button" onClick={() => speak(d.en, 0.8)}>▶ Nghe chậm</button></div><input className="w-full rounded-xl border p-3 dark:bg-slate-900" aria-label="Gõ câu bạn nghe được" value={text} disabled={revealed} onChange={e => setText(e.target.value)} placeholder="Gõ câu tiếng Anh bạn nghe được…" />{!revealed ? <button className="quiet-button" disabled={!text.trim()} onClick={() => { setRevealed(true); record('Chính tả', normalize(text) === normalize(d.en)); }}>Kiểm tra</button> : <div className="space-y-2" role="status"><p>{normalize(text) === normalize(d.en) ? 'Đúng rồi!' : 'Hãy so sánh từng từ:'}</p><p>Đáp án: <b>{d.en}</b></p><p>{d.vi}</p><button className="quiet-button" onClick={next}>Câu tiếp theo →</button></div>}</div>}
  </section><section className="study-surface toeic-stats space-y-3"><h2 className="text-xl font-bold">Kết quả luyện tập</h2><p className="text-sm">Lưu trên trình duyệt này, gồm cả các lượt làm lại; không phải điểm thi. Ưu tiên luyện những phần có tỷ lệ đúng thấp.</p>{Object.keys(stats).length ? <div className="space-y-1">{Object.entries(stats).map(([name, s]) => <p key={name}>{name}: {s.correct}/{s.total} lượt đúng ({Math.round(s.correct / s.total * 100)}%)</p>)}</div> : <p>Chưa có kết quả. Hãy bắt đầu bằng Part 5 hoặc nghe chép chính tả.</p>}</section>
 </div>;
}
