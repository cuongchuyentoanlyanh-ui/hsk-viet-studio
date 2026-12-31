import { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { Eye, EyeOff, PenTool, Play, RotateCcw } from 'lucide-react';

export default function HanziPad({ word, onQuizComplete }) {
  const chars = Array.from(word || '').filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  const [charIdx, setCharIdx] = useState(0);
  const [mode, setMode] = useState('animate'); // 'animate' | 'quiz'
  const [showOutline, setShowOutline] = useState(true);
  const [statusMsg, setStatusMsg] = useState('Nhấn "Xem thứ tự nét" hoặc chuyển sang "Tự viết".');
  const [mistakes, setMistakes] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const containerRef = useRef(null);
  const writerRef = useRef(null);

  const activeChar = chars[charIdx] || chars[0];

  useEffect(() => {
    setCharIdx(0);
  }, [word]);

  useEffect(() => {
    if (!activeChar || !containerRef.current) return;
    containerRef.current.innerHTML = '';
    setLoadError(false);
    setMistakes(0);

    const isDark = document.documentElement.classList.contains('dark');
    let writer;
    try {
      writer = HanziWriter.create(containerRef.current, activeChar, {
        width: 240,
        height: 240,
        padding: 14,
        showOutline,
        showCharacter: mode === 'animate',
        strokeAnimationSpeed: 1.2,
        delayBetweenStrokes: 180,
        strokeColor: isDark ? '#f5f5f4' : '#1c1917',
        radicalColor: '#dc2626',
        outlineColor: isDark ? '#44403c' : '#d6d3d1',
        drawingColor: '#b91c1c',
        highlightColor: '#0f766e',
        drawingWidth: 16,
        onLoadCharDataError: () => setLoadError(true),
      });
      writerRef.current = writer;

      if (mode === 'quiz') {
        setStatusMsg('Hãy kéo chuột hoặc chạm để viết nét đầu tiên.');
        writer.quiz({
          onMistake: (strokeData) => {
            setMistakes(strokeData.totalMistakes);
            setStatusMsg(`Chưa đúng nét (${strokeData.mistakesOnStroke} lần sai ở nét này). Thử lại nhé!`);
          },
          onCorrectStroke: (strokeData) => {
            setStatusMsg(`Đúng nét! Còn ${strokeData.strokesRemaining} nét nữa.`);
          },
          onComplete: (summaryData) => {
            setMistakes(summaryData.totalMistakes);
            setStatusMsg(`Hoàn thành chữ "${activeChar}"! Tổng số lỗi: ${summaryData.totalMistakes}.`);
            onQuizComplete?.(activeChar, summaryData.totalMistakes);
          },
        });
      } else {
        setStatusMsg(`Đang hiển thị mẫu chữ "${activeChar}".`);
      }
    } catch {
      setLoadError(true);
    }

    return () => {
      writerRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, [activeChar, mode, showOutline]);

  if (!chars.length) {
    return (
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 p-6 text-center text-stone-500">
        Từ này không chứa ký tự Hán để luyện viết.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {chars.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {chars.map((ch, idx) => (
            <button
              key={`${ch}-${idx}`}
              type="button"
              onClick={() => setCharIdx(idx)}
              className={`font-hanzi h-11 w-11 rounded-xl border text-xl font-bold transition ${
                idx === charIdx
                  ? 'border-red-600 bg-red-600 text-white shadow-sm'
                  : 'border-stone-300 bg-white text-stone-800 hover:border-red-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setMode('animate')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            mode === 'animate'
              ? 'bg-red-700 text-white'
              : 'bg-stone-200 text-stone-700 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-200'
          }`}
        >
          <Play className="h-4 w-4" /> Mẫu nét
        </button>
        <button
          type="button"
          onClick={() => setMode('quiz')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            mode === 'quiz'
              ? 'bg-teal-700 text-white'
              : 'bg-stone-200 text-stone-700 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-200'
          }`}
        >
          <PenTool className="h-4 w-4" /> Tự viết (Quiz)
        </button>
        <button
          type="button"
          onClick={() => setShowOutline((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
        >
          {showOutline ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          {showOutline ? 'Ẩn khung mờ' : 'Hiện khung mờ'}
        </button>
      </div>

      <div className="relative rounded-2xl border-2 border-red-700/40 p-2 shadow-inner tian-grid">
        <div ref={containerRef} className="h-[240px] w-[240px] touch-none select-none" />
        {loadError && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/90 p-4 text-center text-sm text-stone-600 dark:bg-stone-900/90 dark:text-stone-300">
            Không tải được dữ liệu nét chữ (cần kết nối mạng cho CDN hanzi-writer).
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {mode === 'animate' ? (
          <button
            type="button"
            onClick={() => writerRef.current?.animateCharacter()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
          >
            <Play className="h-4 w-4" /> Xem thứ tự nét
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMistakes(0);
              setMode('animate');
              setTimeout(() => setMode('quiz'), 10);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
          >
            <RotateCcw className="h-4 w-4" /> Viết lại
          </button>
        )}
      </div>

      <p className="min-h-[20px] text-center text-sm text-stone-600 dark:text-stone-300">
        {statusMsg}
        {mode === 'quiz' && mistakes > 0 && (
          <span className="ml-2 rounded bg-rose-100 px-1.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            Lỗi: {mistakes}
          </span>
        )}
      </p>
    </div>
  );
}
