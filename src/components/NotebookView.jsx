import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Search, Trash2, Volume2 } from 'lucide-react';
import { radicals } from '../data';
import { speakChinese } from '../utils/speech';

export default function NotebookView({ progress, onToggleSave, onSetWordStatus, onJumpToWord }) {
  const [tab, setTab] = useState('saved'); // 'saved' | 'radicals'
  const [filterLevel, setFilterLevel] = useState(0);
  const [query, setQuery] = useState('');
  const [radicalQuery, setRadicalQuery] = useState('');

  const savedList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.values(progress.savedWords)
      .filter((w) => (filterLevel === 0 ? true : w.level === filterLevel))
      .filter(
        (w) =>
          !q ||
          w.hanzi.includes(q) ||
          w.pinyin.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q)
      )
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  }, [progress.savedWords, filterLevel, query]);

  const filteredRadicals = useMemo(() => {
    const q = radicalQuery.trim().toLowerCase();
    if (!q) return radicals;
    return radicals.filter(
      (r) =>
        r.radical.includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.meaning.toLowerCase().includes(q) ||
        r.examples.some((e) => e.includes(q))
    );
  }, [radicalQuery]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-50">Sổ tay &amp; Bộ thủ</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Quản lý từ vựng đã lưu và tra cứu {radicals.length} bộ thủ tiếng Trung thông dụng nhất.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'saved'
                ? 'bg-red-700 text-white'
                : 'border border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200'
            }`}
          >
            Sổ tay ({Object.keys(progress.savedWords).length})
          </button>
          <button
            type="button"
            onClick={() => setTab('radicals')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'radicals'
                ? 'bg-red-700 text-white'
                : 'border border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200'
            }`}
          >
            50+ Bộ thủ ({radicals.length})
          </button>
        </div>
      </div>

      {tab === 'saved' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Lọc theo chữ Hán, Pinyin hoặc nghĩa..."
                className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3, 4].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFilterLevel(lvl)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    filterLevel === lvl
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                      : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'
                  }`}
                >
                  {lvl === 0 ? 'Tất cả' : `HSK ${lvl}`}
                </button>
              ))}
            </div>
          </div>

          {!savedList.length ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-stone-700 dark:bg-stone-900">
              <Bookmark className="mx-auto h-9 w-9 text-stone-400" />
              <p className="mt-2 font-semibold text-stone-700 dark:text-stone-200">
                Chưa có từ vựng nào phù hợp.
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Nhấn biểu tượng Lưu trong Flashcard hoặc thanh tìm kiếm toàn cục để thêm từ vào sổ tay.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {savedList.map((w) => {
                const st = progress.wordStatus[w.hanzi]?.status;
                return (
                  <div
                    key={w.hanzi}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900"
                  >
                    <button
                      type="button"
                      onClick={() => onJumpToWord(w)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="font-hanzi text-2xl font-bold text-stone-900 dark:text-stone-50">{w.hanzi}</span>
                        <span className="text-sm font-semibold text-red-700 dark:text-red-400">{w.pinyin}</span>
                        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold text-stone-500 dark:bg-stone-800">
                          HSK {w.level}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-stone-600 dark:text-stone-400">{w.meaning}</div>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakChinese(w.hanzi, { rate: 0.9 })}
                        className="rounded-lg bg-stone-100 p-2 text-stone-700 hover:text-red-700 dark:bg-stone-800 dark:text-stone-200"
                        aria-label="Nghe"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetWordStatus(w, st === 'mastered' ? 'review' : 'mastered')}
                        className={`rounded-lg p-2 ${
                          st === 'mastered'
                            ? 'bg-teal-700 text-white'
                            : 'bg-stone-100 text-stone-500 hover:text-teal-700 dark:bg-stone-800'
                        }`}
                        aria-label="Đánh dấu đã thuộc"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(w)}
                        className="rounded-lg bg-stone-100 p-2 text-stone-500 hover:text-rose-600 dark:bg-stone-800"
                        aria-label="Xóa khỏi sổ tay"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'radicals' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={radicalQuery}
              onChange={(e) => setRadicalQuery(e.target.value)}
              placeholder="Tìm bộ thủ theo tên Hán-Việt, nghĩa, ví dụ..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500 dark:border-stone-800 dark:bg-stone-800/60">
                <tr>
                  <th className="px-4 py-3">Bộ thủ</th>
                  <th className="px-4 py-3">Tên Hán-Việt</th>
                  <th className="px-4 py-3">Ý nghĩa</th>
                  <th className="px-4 py-3 text-center">Số nét</th>
                  <th className="px-4 py-3">Ví dụ (nhấn để nghe)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {filteredRadicals.map((r) => (
                  <tr key={r.radical} className="hover:bg-stone-50 dark:hover:bg-stone-800/40">
                    <td className="font-hanzi px-4 py-2.5 text-2xl font-bold text-red-700 dark:text-red-400">
                      {r.radical}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-stone-900 dark:text-stone-100">{r.name}</td>
                    <td className="px-4 py-2.5 text-stone-600 dark:text-stone-300">{r.meaning}</td>
                    <td className="px-4 py-2.5 text-center text-stone-500">{r.strokes}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {r.examples.map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => speakChinese(ex, { rate: 0.85 })}
                            className="font-hanzi rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-base font-medium hover:border-red-500 hover:text-red-700 dark:border-stone-700 dark:bg-stone-800"
                          >
                            {ex}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
