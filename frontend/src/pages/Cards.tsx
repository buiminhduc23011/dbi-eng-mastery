import { useEffect, useState } from 'react';
import { api, emptyCard, type UpsertCard, type VocabCard } from '../lib/api';
import { Pencil, Trash2, Plus, Download, Upload, X, Search, BookOpen, SlidersHorizontal, Check } from 'lucide-react';

interface Props {
  onCardsChanged?: () => void;
}

export default function Cards({ onCardsChanged }: Props) {
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(48);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState<(UpsertCard & { id?: number }) | null>(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const editingOpen = editing !== null;

  useEffect(() => {
    if (!editingOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog?.querySelector<HTMLInputElement>('input')?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing) { event.preventDefault(); setEditing(null); }
      if (event.key !== 'Tab' || !dialog) return;
      const focusable = [...dialog.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled)')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', handleKey); previousFocus?.focus(); };
  }, [editingOpen]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const load = async (pageToLoad = page, size = pageSize, q = query, cat = category) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {
        take: String(size),
        skip: String(Math.max(0, pageToLoad - 1) * size),
      };
      if (q) params.q = q;
      if (cat) params.category = cat;
      const r = await api.get<VocabCard[]>('/cards', { params });
      const totalCount = Number(r.headers?.['x-total-count'] ?? r.data.length);
      const safeTotal = Number.isFinite(totalCount) ? totalCount : r.data.length;
      setTotal(safeTotal);
      // Trang hiện tại trống (vd. vừa xoá thẻ cuối cùng của trang) → lùi về trang cuối còn dữ liệu.
      if (r.data.length === 0 && safeTotal > 0 && pageToLoad > 1) {
        const last = Math.max(1, Math.ceil(safeTotal / size));
        await load(last, size, q, cat);
        return;
      }
      setCards(r.data);
      setPage(pageToLoad);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setMsg('Không thể kết nối đến máy chủ backend.');
    } finally {
      setLoading(false);
    }
  };

  // Dãy số trang gọn: 1 … p-1 p p+1 … N
  const pageItems = (): (number | 'ellipsis')[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const keep = new Set(
      [1, 2, page - 1, page, page + 1, totalPages - 1, totalPages].filter((n) => n >= 1 && n <= totalPages),
    );
    const out: (number | 'ellipsis')[] = [];
    let prev = 0;
    for (let n = 1; n <= totalPages; n++) {
      if (!keep.has(n)) continue;
      if (n - prev > 1) out.push('ellipsis');
      out.push(n);
      prev = n;
    }
    return out;
  };

  useEffect(() => {
    api.get<string[]>('/cards/categories').then((r) => setCategories(r.data)).catch(() => undefined);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    if (!editing || !editing.term.trim()) return;
    try {
      if (editing.id) await api.put(`/cards/${editing.id}`, editing);
      else await api.post('/cards', editing);
      setEditing(null);
      setMsg('Đã lưu thẻ từ vựng thành công! ✅');
      setTimeout(() => setMsg(''), 3000);
      await load(page);
      onCardsChanged?.();
      api.get<string[]>('/cards/categories').then((r) => setCategories(r.data)).catch(() => undefined);
    } catch {
      setMsg('Lỗi khi lưu thẻ.');
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xoá thẻ từ vựng này?')) return;
    try {
      await api.delete(`/cards/${id}`);
      await load(page);
      onCardsChanged?.();
    } catch {
      setMsg('Lỗi khi xoá thẻ.');
    }
  };

  const exportJson = async () => {
    try {
      const r = await api.get('/backup/export');
      const blob = new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `engmastery-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch {
      setMsg('Không thể xuất file sao lưu.');
    }
  };

  const importJson = async (f: File) => {
    try {
      const payload = JSON.parse(await f.text());
      const r = await api.post('/backup/import', payload);
      setMsg(`Đã thêm ${r.data.cardsAdded} thẻ, ${r.data.drillsAdded} câu, ${r.data.studyLogsAdded ?? 0} ngày học và ${r.data.progressAdded ?? 0} tiến độ bài học. Dữ liệu đã có được giữ nguyên.`);
      await load(1);
      onCardsChanged?.();
    } catch {
      setMsg('Nhập file thất bại: Định dạng file không hợp lệ.');
    }
  };

  return (
    <div className="tool-page cards-workbench space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <BookOpen size={20} className="text-indigo-600 dark:text-indigo-400" />
          Quản lý thẻ từ vựng ({total})
        </h2>

        <button
          onClick={() => setEditing({ ...emptyCard })}
          className="flex items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700 active:scale-95"
        >
          <Plus size={16} />
          <span>Tạo thẻ mới</span>
        </button>
      </div>

      {/* Filter and Actions Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <input
            aria-label="Tìm kiếm từ hoặc nghĩa"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.repeat && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) void load(1); }}
            placeholder="Tìm kiếm từ hoặc nghĩa…"
            className="w-full rounded-2xl border border-slate-200/80 bg-white py-2 pl-9 pr-3 text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-[#111827]"
          />
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>

        <div className="relative">
          <select
            aria-label="Lọc thẻ theo chủ đề"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              void load(1, pageSize, query, e.target.value);
            }}
            className="appearance-none rounded-2xl border border-slate-200/80 bg-white py-2 pl-3 pr-8 text-xs font-semibold shadow-sm dark:border-slate-800 dark:bg-[#111827]"
          >
            <option value="">Tất cả chủ đề</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <SlidersHorizontal size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>

        <button
          onClick={() => load(1)}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-bold text-white dark:bg-slate-700"
        >
          Tìm
        </button>

        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={exportJson}
            className="flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300"
            title="Xuất file backup JSON"
          >
            <Download size={14} />
            <span className="hidden sm:inline">Xuất</span>
          </button>

          <label className="file-upload flex cursor-pointer items-center gap-1 rounded-2xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
            <Upload size={14} />
            <span className="hidden sm:inline">Nhập</span>
            <input type="file" aria-label="Nhập thẻ từ file JSON" accept=".json" className="sr-only" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
          </label>
        </div>
      </div>

      {msg && (
        <div role="status" className="rounded-2xl bg-slate-200 p-3 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Check size={14} />
          <span>{msg}</span>
        </div>
      )}

      {/* Cards List Grid */}
      <div className="library-grid grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <div
            key={c.id}
            className="library-card group min-w-0 flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-[background-color,color,border-color,box-shadow,opacity,transform] hover:border-slate-300 dark:border-slate-800/80 dark:bg-[#111827]"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  {c.term}
                </span>
                {c.phonetic && <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">{c.phonetic}</span>}
                <span className="rounded-full bg-slate-100 px-2 py-0.2 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {c.category}
                </span>
              </div>

              <div className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 truncate">
                {c.meaningVi}
              </div>

              {c.exampleSentence && (
                <div className="mt-1 text-[11px] text-slate-400 truncate italic">
                  &ldquo;{c.exampleSentence}&rdquo;
                </div>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">{c.status}</span>
                <span>•</span>
                <span>Lặp {c.repetition}</span>
                <span>•</span>
                <span>Khoảng cách: {c.intervalDays}d</span>
                {c.mistakeCount > 0 && <span className="text-red-500 font-bold">❌ {c.mistakeCount}</span>}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => setEditing({ ...c })}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                title="Chỉnh sửa"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => remove(c.id)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300"
                title="Xoá"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {cards.length === 0 && !loading && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:bg-[#111827]">
          Không tìm thấy thẻ từ vựng nào khớp với bộ lọc.
        </div>
      )}

      {/* Pagination */}
      {total > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              onClick={() => load(page - 1)}
              disabled={page <= 1 || loading}
              className="rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300"
            >
              ‹ Trước
            </button>
            {pageItems().map((p, i) =>
              p === 'ellipsis' ? (
                <span key={`e${i}`} className="px-1 text-xs text-slate-400">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => load(p)}
                  disabled={loading}
                  className={`min-w-[2rem] rounded-xl px-2 py-1.5 text-xs font-bold shadow-sm transition ${
                    p === page
                      ? 'bg-indigo-600 text-white shadow-indigo-600/25'
                      : 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'
                  }`}
                >
                  {p}
                </button>
              ),
            )}
            <button
              onClick={() => load(page + 1)}
              disabled={page >= totalPages || loading}
              className="rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300"
            >
              Sau ›
            </button>
            <select
              value={pageSize}
              onChange={(e) => {
                const size = Number(e.target.value);
                setPageSize(size);
                void load(1, size);
              }}
              title="Số thẻ mỗi trang"
              className="rounded-xl border border-slate-200/80 bg-white px-2 py-1.5 text-xs font-semibold shadow-sm dark:border-slate-800 dark:bg-[#111827]"
            >
              {[24, 48, 96].map((n) => (
                <option key={n} value={n}>
                  {n}/trang
                </option>
              ))}
            </select>
          </div>
          <div className="text-center text-[11px] text-slate-400">
            Trang {page}/{totalPages} · Tổng {total} thẻ
            {category ? ` · Chủ đề "${category}"` : ''}
            {query ? ` · Tìm "${query}"` : ''}
          </div>
        </div>
      )}

      {/* Edit / New Card Modal Drawer */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label={editing.id ? 'Chỉnh sửa thẻ' : 'Thêm thẻ từ mới'} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="font-bold text-base">{editing.id ? 'Chỉnh sửa thẻ' : 'Thêm thẻ từ mới'}</h3>
              <button
                aria-label="Đóng cửa sổ thẻ"
                onClick={() => setEditing(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onKeyDown={e => {
                if (e.key === 'Enter' && (e.repeat || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)) e.preventDefault();
              }}
              onSubmit={(e) => {
                e.preventDefault();
                void save();
              }}
              className="space-y-3"
            >
              {(
                [
                  ['term', 'Từ vựng tiếng Anh (Term) *'],
                  ['phonetic', 'Phiên âm (Phonetic)'],
                  ['partOfSpeech', 'Từ loại (noun, verb, adj, phrase...)'],
                  ['meaningVi', 'Nghĩa tiếng Việt (Meaning VI) *'],
                  ['definitionEn', 'Định nghĩa tiếng Anh (Definition EN)'],
                  ['exampleSentence', 'Câu ví dụ tiếng Anh (Example sentence)'],
                  ['clozeSentence', 'Câu điền từ khuyết (dùng ___ để che từ)'],
                  ['clozeHint', 'Gợi ý khi điền từ (Hint)'],
                  ['category', 'Chủ đề (Category)'],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="block text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">{label}</span>
                  <input
                    value={editing[k] ?? ''}
                    onChange={(e) => setEditing({ ...editing, [k]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              ))}

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex-1 rounded-2xl border border-slate-200 bg-slate-100 py-3 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700 active:scale-95"
                >
                  Lưu thẻ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
