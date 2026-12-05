import { useEffect, useState } from 'react';
import { speak, stopSpeak } from '../lib/speech';
import { useRef } from 'react';
import { canUsePracticeShortcut, isPlainKey } from '../lib/keyboard';
import { extraQuestions, extraDictations, type Question } from '../data/toeic';
import { practiceExams } from '../data/toeic-exams';
import { toeicParts, toeicResources } from '../data/toeic-resources';

const questions: Question[] = extraQuestions;
const dictations = extraDictations;

type Stat = { correct: number; total: number };
type Stats = Record<string, Stat>;
const key = 'toeic-practice-stats-v1';
function readStats(): Stats { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; } }
const normalize = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
const makeMixed = () => [1, 2, 3, 4, 5, 6, 7].flatMap(part =>
  questions.filter(q => q.part === part).sort(() => Math.random() - 0.5).slice(0, part === 5 || part === 7 ? 4 : 2));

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
  const practiceRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const list: Question[] = mode === 'exam' ? practiceExams[examId - 1].questions : mode === 'mixed' ? mixed : questions.filter(q => q.part === part);
  const q = list[index];
  const d = dictations[index % dictations.length];
  const partInfo = toeicParts.find(item => item.part === q?.part);
  useEffect(() => { const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000); return () => window.clearInterval(timer); }, [started]);
  useEffect(() => () => stopSpeak(), []);
  const reset = () => { setIndex(0); setSessionScore(0); setSelected(null); setText(''); setRevealed(false); setStarted(Date.now()); setElapsed(0); stopSpeak(); };
  const record = (name: string, correct: boolean) => { setStats(old => { const previous = old[name] || { correct: 0, total: 0 }; const next = { ...old, [name]: { correct: previous.correct + Number(correct), total: previous.total + 1 } }; localStorage.setItem(key, JSON.stringify(next)); return next; }); };
  const next = () => { setIndex(i => i + 1); setSelected(null); setText(''); setRevealed(false); stopSpeak(); };
  const done = mode === 'dictation' ? index >= dictations.length : index >= list.length;
  const questionTitle = mode === 'exam' ? `Đề ${examId} · Part ${q?.part}` : mode === 'mixed' ? `Mini test · Part ${q?.part}` : `Part ${q?.part}`;

  useEffect(() => {
    if (selected !== null || revealed) nextRef.current?.focus();
    else if (mode === 'dictation' && !done) answerRef.current?.focus();
    else practiceRef.current?.focus();
  }, [index, mode, part, examId, selected, revealed, done]);

  const checkDictation = () => {
    if (revealed || !text.trim()) return;
    setRevealed(true);
    record('Chính tả', normalize(text) === normalize(d.en));
  };

  return <div className="toeic-layout" onKeyDown={event => {
    if (done || !canUsePracticeShortcut(event.nativeEvent, practiceRef.current)) return;
    const choice = Number(event.key) - 1;
    if (mode !== 'dictation' && selected === null && choice >= 0 && choice < q.options.length) {
      event.preventDefault();
      practiceRef.current?.querySelector<HTMLButtonElement>(`[data-choice="${choice}"]`)?.click();
    }
  }}>
    <section className="study-surface toeic-practice space-y-4">
      <h2 className="text-xl font-bold">Chọn cách luyện</h2>
      <div className="toeic-tabs">
        {Array.from({ length: 7 }, (_, i) => i + 1).map(n => <button key={n} aria-pressed={mode === 'parts' && part === n} className="quiet-button" onClick={() => { setMode('parts'); setPart(n); reset(); }}>Part {n}</button>)}
        <button aria-pressed={mode === 'mixed'} className="quiet-button" onClick={() => { setMixed(makeMixed()); setMode('mixed'); reset(); }}>Mini test</button>
        <button aria-pressed={mode === 'exam'} className="quiet-button" onClick={() => { setMode('exam'); setExamId(1); reset(); }}>Đề đọc hiểu</button>
        <button aria-pressed={mode === 'dictation'} className="quiet-button" onClick={() => { setMode('dictation'); reset(); }}>Nghe chép chính tả</button>
      </div>
      {mode === 'exam' && <div className="toeic-tabs">
        {practiceExams.map(e => <button key={e.id} className="quiet-button" aria-pressed={examId === e.id} onClick={() => { setExamId(e.id); reset(); }}>Đề {e.id}</button>)}
        <span className="text-sm">10 câu · Part 5 và 7 · có giải thích ngay</span>
      </div>}
      <p className="text-sm">Bài tự biên soạn theo cấu trúc 7 phần của TOEIC, không sao chép đề thi. Giọng đọc do thiết bị tạo; hình minh họa và bài ngắn chỉ giúp làm quen.</p>
      <p className="text-sm">{questions.length} câu luyện · {practiceExams.length} đề đọc hiểu · {dictations.length} câu nghe chép chính tả.</p>
      <p className="text-sm">Thời gian phiên: {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</p>

      {done ? <div ref={practiceRef} tabIndex={-1} className="space-y-3">
        {mode !== 'dictation' && <p>{sessionScore}/{list.length}</p>}
        <p>Đã hoàn thành lượt luyện. Xem kết quả theo dạng bên dưới hoặc luyện lại.</p>
        <button className="quiet-button" onClick={reset}>Luyện lại</button>
      </div> : mode !== 'dictation' ? <div ref={practiceRef} tabIndex={-1} aria-label="Câu hỏi TOEIC" className="space-y-4">
        <p className="font-bold">{questionTitle} · Câu {index + 1}/{list.length}</p>
        {partInfo && <p className="text-sm">{partInfo.vi} — {partInfo.tip}</p>}
        <p>{q.prompt}</p>
        {q.audio && <button className="quiet-button" onClick={() => speak(q.audio!)}>▶ Nghe {selected !== null ? 'lại' : 'câu hỏi'}</button>}
        <div className="toeic-options">
          {q.options.map((option, i) => <button key={option} data-choice={i} aria-keyshortcuts={String(i + 1)} disabled={selected !== null} className={`toeic-option ${selected === i ? (i === q.answer ? 'correct' : 'incorrect') : selected !== null && i === q.answer ? 'correct' : ''}`} onClick={() => { setSelected(i); if (i === q.answer) setSessionScore(n => n + 1); record(`Part ${q.part}`, i === q.answer); }}><kbd className="em-kbd">{i + 1}</kbd> {q.part === 1 && selected === null ? String.fromCharCode(65 + i) : `${String.fromCharCode(65 + i)}. ${option}`}</button>)}
        </div>
        {selected !== null && <div className="toeic-feedback space-y-2" role="status">
          <p className="font-bold">{selected === q.answer ? 'Đúng rồi!' : `Chưa đúng. Đáp án: ${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`}</p>
          <p>{q.explain}</p>
          <p>{q.vi}</p>
          {q.audio && q.part !== 1 && <p className="text-sm">Nội dung nghe: {q.audio}</p>}
          <button ref={nextRef} className="quiet-button" onClick={next}>Câu tiếp theo · Enter →</button>
        </div>}
      </div> : <div ref={practiceRef} className="space-y-3">
        <p className="font-bold">Nghe và gõ · Câu {index + 1}/{dictations.length}</p>
        <div className="flex gap-2">
          <button className="quiet-button" onClick={() => speak(d.en)}>▶ Nghe</button>
          <button className="quiet-button" onClick={() => speak(d.en, 0.8)}>▶ Nghe chậm</button>
        </div>
        <input ref={answerRef} onKeyDown={e => { if (e.key === 'Enter' && isPlainKey(e.nativeEvent)) { e.preventDefault(); checkDictation(); } }} className="w-full rounded-xl border p-3 dark:bg-slate-900" aria-label="Gõ câu bạn nghe được" value={text} disabled={revealed} onChange={e => setText(e.target.value)} placeholder="Gõ câu tiếng Anh bạn nghe được…" />
        {!revealed ? <button className="quiet-button" disabled={!text.trim()} onClick={checkDictation}>Kiểm tra · Enter</button> : <div className="space-y-2" role="status">
          <p>{normalize(text) === normalize(d.en) ? 'Đúng rồi!' : 'Hãy so sánh từng từ:'}</p>
          <p>Đáp án: <b>{d.en}</b></p>
          <p>{d.vi}</p>
          <button ref={nextRef} className="quiet-button" onClick={next}>Câu tiếp theo · Enter →</button>
        </div>}
      </div>}
    </section>

    <section className="study-surface toeic-stats space-y-3">
      <h2 className="text-xl font-bold">Kết quả luyện tập</h2>
      <p className="text-sm">Lưu trên trình duyệt này, gồm cả các lượt làm lại; không phải điểm thi. Ưu tiên luyện những phần có tỷ lệ đúng thấp.</p>
      {Object.keys(stats).length ? <div className="space-y-1">{Object.entries(stats).map(([name, s]) => <p key={name}>{name}: {s.correct}/{s.total} lượt đúng ({Math.round(s.correct / s.total * 100)}%)</p>)}</div> : <p>Chưa có kết quả. Hãy bắt đầu bằng Part 5 hoặc nghe chép chính tả.</p>}
    </section>

    <section className="study-surface toeic-resources space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Nguồn luyện TOEIC uy tín</h2>
        <span className="eyebrow">Mở trong tab mới</span>
      </div>
      <p className="text-sm">Các câu trong app được biên soạn lại theo đúng 7 phần để bạn luyện nhanh mỗi ngày. Khi cần đề đầy đủ, audio thi thật và kiểm tra trình độ, hãy dùng các trang dưới đây.</p>
      <div className="toeic-resource-grid">
        {toeicResources.map(resource => <a key={resource.url} className="toeic-resource" href={resource.url} target="_blank" rel="noreferrer noopener">
          <span className={`toeic-resource-badge ${resource.kind}`}>{resource.badge}</span>
          <strong>{resource.name}</strong>
          <span>{resource.description}</span>
        </a>)}
      </div>
    </section>
  </div>;
}
