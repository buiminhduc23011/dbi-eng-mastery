import { useEffect, useState } from 'react';
import { api, type SentenceDrill, type VocabCard } from '../lib/api';
import { useRef } from 'react';
import { useCallback } from 'react';
import { canUsePracticeShortcut } from '../lib/keyboard';
import { listenOnce, markWords, speak, speechSupported, stopSpeak, type WordMark } from '../lib/speech';
import { Volume2, Mic, Turtle, ArrowLeft, ArrowRight, Award, Headphones } from 'lucide-react';

interface Item {
  text: string;
  sub: string;
  isMistake?: boolean;
}

export default function Shadowing() {
  const [items, setItems] = useState<Item[]>([]);
  const [mistakeOnlyCount, setMistakeOnlyCount] = useState(0);
  const [index, setIndex] = useState(0);
  const [marks, setMarks] = useState<WordMark[]>([]);
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const practiceRef = useRef<HTMLDivElement>(null);
  const changeItem = useCallback((offset: number) => {
    setIndex(i => items.length ? (i + offset + items.length) % items.length : i);
    setMarks([]); setTranscript('');
  }, [items.length]);

  useEffect(() => {
    Promise.all([
      api.get<VocabCard[]>('/cards', { params: { take: 50 } }),
      api.get<SentenceDrill[]>('/drills', { params: { take: 50 } }),
    ])
      .then(([c, d]) => {
        const mistakeCards = c.data
          .filter((x) => x.exampleSentence && x.mistakeCount > 0)
          .map((x) => ({ text: x.exampleSentence, sub: `${x.term} — ${x.meaningVi} (×${x.mistakeCount} lỗi)`, isMistake: true }));
        const weakDrills = d.data
          .filter((x) => x.practiceCount > 0 && x.lastScore < 80)
          .map((x) => ({ text: x.targetEn, sub: `${x.promptVi} (${x.lastScore}đ)`, isMistake: true }));

        const mistakeItems = [...mistakeCards, ...weakDrills];
        if (mistakeItems.length > 0) {
          setMistakeOnlyCount(mistakeItems.length);
          setItems(mistakeItems);
        } else {
          const list: Item[] = [
            ...c.data.filter((x) => x.exampleSentence).map((x) => ({ text: x.exampleSentence, sub: `${x.term} — ${x.meaningVi}` })),
            ...d.data.map((x) => ({ text: x.targetEn, sub: x.promptVi })),
          ];
          setMistakeOnlyCount(0);
          setItems(list);
        }
      })
      .catch(() => setError('Không thể kết nối đến máy chủ backend.'))
      .finally(() => setLoading(false));

    return () => stopSpeak();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (listening || !canUsePracticeShortcut(e, practiceRef.current)) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') e.preventDefault();
      if (e.key === 'ArrowRight') changeItem(1);
      else if (e.key === 'ArrowLeft') changeItem(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [changeItem, listening]);

  const item = items[index];
  useEffect(() => {
    practiceRef.current?.focus();
  }, [index, item]);

  const record = async () => {
    setListening(true);
    setError('');
    try {
      const text = await listenOnce('en-US');
      setTranscript(text);
      if (item) setMarks(markWords(item.text, text));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Microphone gặp sự cố hoặc bị từ chối.');
    } finally {
      setListening(false);
    }
  };

  const hitCount = marks.filter((m) => m.hit).length;
  const pct = marks.length ? Math.round((hitCount / marks.length) * 100) : 0;

  return (
    <div className="tool-page shadowing-workbench space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Headphones size={20} className="text-indigo-600 dark:text-indigo-400" />
          Phòng luyện nói
        </h2>
        {mistakeOnlyCount > 0 && (
          <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            Ưu tiên {mistakeOnlyCount} câu từ lỗi
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-2xl bg-red-100 p-3 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && !item && (
        <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white p-8 text-center dark:border-slate-800/80 dark:bg-[#111827]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <div className="mt-3 text-sm font-semibold text-slate-500">Đang chuẩn bị câu luyện phát âm…</div>
        </div>
      )}

      {!loading && !item && !error && <div className="study-surface empty-studio"><Headphones size={36} /><h3>Chưa có câu để luyện nói</h3><p>Thêm thẻ có câu ví dụ hoặc lưu một câu trong “Câu của tôi” để bắt đầu.</p></div>}
      {item && (
        <div ref={practiceRef} tabIndex={-1} aria-label="Luyện nghe nói. Mũi tên trái, phải để đổi câu" className="voice-studio">
          {/* Sentence Display Card */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 landscape-sm:p-4 text-center shadow-md dark:border-slate-800/80 dark:bg-[#111827]">
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300 max-w-full truncate">
              {item.sub}
            </span>

            <div className="my-5 landscape-sm:my-2.5 text-xl sm:text-2xl landscape-sm:text-lg font-extrabold leading-relaxed text-slate-900 dark:text-white px-2">
              &ldquo;{item.text}&rdquo;
            </div>

            {/* Audio Controls */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => speak(item.text, rate)}
                className="flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-95"
              >
                <Volume2 size={16} />
                <span>Nghe mẫu ({rate.toFixed(1)}x)</span>
              </button>

              <button
                onClick={() => setRate((r) => (r === 1 ? 0.8 : 1))}
                className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                title="Đổi tốc độ nói"
              >
                <Turtle size={16} />
                <span>{rate === 1 ? '0.8x Chậm' : '1.0x Chuẩn'}</span>
              </button>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-400 dark:border-slate-800">
              <button
                disabled={listening}
                onClick={() => changeItem(-1)}
                className="flex items-center gap-1 rounded-xl px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ArrowLeft size={14} /> Trước
              </button>
              <span>
                {index + 1} / {items.length}
              </span>
              <button
                disabled={listening}
                onClick={() => changeItem(1)}
                className="flex items-center gap-1 rounded-xl px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Sau <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Voice Record & Matching Studio */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 landscape-sm:p-4 shadow-md dark:border-slate-800/80 dark:bg-[#111827]">
            <div className="studio-heading"><span className="guide-kicker">ĐẾN LƯỢT BẠN</span><h3>Nghe. Nhắc lại. Tự tin hơn.</h3><p>Đọc câu bên cạnh sau khi nghe mẫu. Kết quả khớp từ chỉ mang tính tham khảo, không phải điểm phát âm.</p></div>
            {speechSupported() ? (
              <button
                onClick={record}
                disabled={listening}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-bold text-sm text-white shadow-md transition active:scale-98 disabled:opacity-60 ${
                  listening
                    ? 'bg-rose-600 shadow-rose-600/30 animate-pulse'
                    : 'bg-emerald-600 shadow-emerald-600/25 hover:bg-emerald-700'
                }`}
              >
                <Mic size={18} className={listening ? 'animate-bounce' : ''} />
                <span>{listening ? 'Đang lắng nghe… Hãy đọc ngay!' : 'Bắt đầu nói'}</span>
              </button>
            ) : (
              <div className="rounded-2xl bg-amber-50 p-4 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                Tính năng nhận diện giọng nói cần trình duyệt Chrome hoặc Edge để hoạt động.
              </div>
            )}

            {/* Analysis Result */}
            {transcript && (
              <div className="mt-5 space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="text-xs text-slate-500">
                  Hệ thống nhận diện được: <i className="text-slate-800 dark:text-slate-200 font-semibold">&ldquo;{transcript}&rdquo;</i>
                </div>

                <div className="text-base sm:text-lg leading-relaxed pt-1">
                  {marks.map((m, i) => (
                    <span
                      key={i}
                      className={`mr-1.5 inline-block rounded-lg px-2 py-0.5 text-xs sm:text-sm font-bold ${
                        m.hit
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 line-through dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {m.word}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-slate-200/60 pt-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-1">
                    <Award size={15} className="text-amber-500" />
                    <span>Độ chuẩn xác: {pct}%</span>
                  </div>
                  <span className="text-slate-400">
                    ({hitCount}/{marks.length} từ khớp)
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
