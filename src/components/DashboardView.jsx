import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Flame,
  Headphones,
  Mic,
  PenTool,
  RotateCw,
  Upload,
  Volume2,
} from 'lucide-react';
import { HSK_LEVELS } from '../data';
import { speakChinese } from '../utils/speech';

export default function DashboardView({
  progress,
  dueReviews,
  onNavigate,
  onOpenLevel,
  onSetWordStatus,
  onExport,
  onImport,
}) {
  const fileRef = useRef(null);
  const [importMsg, setImportMsg] = useState('');
  const [reviewIdx, setReviewIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const wordStatusValues = Object.values(progress.wordStatus);
  const masteredCount = wordStatusValues.filter((w) => w.status === 'mastered').length;
  const totalVocab = [1, 2, 3, 4].reduce((sum, lvl) => sum + HSK_LEVELS[lvl].totalWords, 0);

  const roadmap = [
    {
      id: 'pinyin',
      label: 'Pinyin',
      sub: `${progress.pinyinPracticed.length}/57 âm đã thử`,
      pct: Math.min(100, Math.round((progress.pinyinPracticed.length / 57) * 100)),
      onClick: () => onNavigate('pinyin'),
    },
    ...[1, 2, 3, 4].map((lvl) => {
      const total = HSK_LEVELS[lvl].totalWords;
      const done = wordStatusValues.filter((w) => w.level === lvl && w.status === 'mastered').length;
      return {
        id: `hsk${lvl}`,
        label: `HSK ${lvl}`,
        sub: `${done}/${total} từ đã thuộc`,
        pct: total ? Math.round((done / total) * 100) : 0,
        onClick: () => onOpenLevel(lvl),
      };
    }),
  ];

  const skillBars = [
    { key: 'listening', label: 'Nghe hiểu', icon: Headphones, val: progress.skills.listening, target: 30, color: 'bg-sky-600' },
    { key: 'speaking', label: 'Luyện nói', icon: Mic, val: progress.skills.speaking, target: 20, color: 'bg-emerald-600' },
    { key: 'reading', label: 'Đọc hiểu', icon: BookOpen, val: progress.skills.reading, target: 30, color: 'bg-amber-600' },
    { key: 'writing', label: 'Tập viết', icon: PenTool, val: progress.skills.writing, target: 30, color: 'bg-red-700' },
  ];

  const activeReview = dueReviews[reviewIdx % Math.max(dueReviews.length, 1)];

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImport(file);
      setImportMsg('Đã khôi phục tiến độ thành công!');
    } catch (err) {
      setImportMsg(err.message || 'Lỗi nhập file JSON.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Welcome / Streak Hero */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-700 dark:text-red-400">
            Chuẩn HSK 3.0 · Lộ trình 0 → HSK 4
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Bảng điều khiển tự học tiếng Trung
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Đã thuộc <span className="font-semibold text-stone-900 dark:text-stone-100">{masteredCount}</span> / {totalVocab} từ ·{' '}
            {Object.keys(progress.savedWords).length} từ trong sổ tay
            {progress.lastMockScore && ` · Đề gần nhất: ${progress.lastMockScore.score}/${progress.lastMockScore.total}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 dark:border-amber-900/50 dark:bg-amber-950/40">
            <Flame className="h-6 w-6 text-amber-600" />
            <div>
              <div className="text-xl font-extrabold leading-none text-amber-800 dark:text-amber-300">
                {progress.streak.count} ngày
              </div>
              <div className="text-[11px] font-medium text-amber-700/80 dark:text-amber-400/80">Chuỗi học liên tiếp</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Download className="h-4 w-4" /> Xuất JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Upload className="h-4 w-4" /> Nhập JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleFileChange} />
        </div>
      </div>

      {importMsg && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200">
          {importMsg}
        </div>
      )}

      {/* Visual Roadmap */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <h2 className="mb-4 text-base font-bold text-stone-900 dark:text-stone-100">Lộ trình học tập</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {roadmap.map((step, i) => (
            <button
              key={step.id}
              type="button"
              onClick={step.onClick}
              className="group relative flex flex-col rounded-xl border border-stone-200 bg-stone-50 p-4 text-left transition hover:border-red-500 hover:bg-red-50/40 dark:border-stone-700 dark:bg-stone-800/60 dark:hover:border-red-500"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-700 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <ArrowRight className="h-4 w-4 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-red-600" />
              </div>
              <div className="mt-3 text-lg font-bold text-stone-900 dark:text-stone-50">{step.label}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">{step.sub}</div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
                <div className="h-full rounded-full bg-red-700 transition-all" style={{ width: `${step.pct}%` }} />
              </div>
              <div className="mt-1 text-right text-[11px] font-semibold text-red-700 dark:text-red-400">{step.pct}%</div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 4 Skills Progress */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">Tiến độ 4 kỹ năng</h2>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="text-xs font-semibold text-red-700 hover:underline dark:text-red-400"
            >
              Luyện ngay →
            </button>
          </div>
          <div className="space-y-4">
            {skillBars.map(({ key, label, icon: Icon, val, target, color }) => {
              const pct = Math.min(100, Math.round((val / target) * 100));
              return (
                <div key={key}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 font-medium text-stone-700 dark:text-stone-200">
                      <Icon className="h-4 w-4 text-stone-500" /> {label}
                    </span>
                    <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {val} / {target} lượt ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                    <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Daily SRS Queue */}
        <section className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">Ôn tập hôm nay (SRS)</h2>
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">
              {dueReviews.length} từ cần ôn
            </span>
          </div>

          {!activeReview ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 p-6 text-center dark:border-stone-700">
              <CheckCircle2 className="h-9 w-9 text-teal-600" />
              <p className="mt-2 text-sm font-semibold text-stone-800 dark:text-stone-100">
                Chưa có từ nào đến hạn ôn tập!
              </p>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                Vào mục Bài học và đánh dấu &ldquo;Cần ôn&rdquo; hoặc học từ mới để xếp lịch SRS.
              </p>
              <button
                type="button"
                onClick={() => onOpenLevel(1)}
                className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
              >
                Bắt đầu học HSK 1
              </button>
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-4 rounded-xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-700 dark:bg-stone-800/60">
              <div className="text-center">
                <div className="font-hanzi text-5xl font-bold text-stone-900 dark:text-stone-50">
                  {activeReview.hanzi}
                </div>
                <button
                  type="button"
                  onClick={() => speakChinese(activeReview.hanzi, { rate: 0.9 })}
                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-700 shadow-sm hover:text-red-700 dark:bg-stone-900 dark:text-stone-200"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Nghe phát âm
                </button>
                {revealed ? (
                  <div className="mt-3 space-y-1">
                    <div className="text-base font-semibold text-red-700 dark:text-red-400">{activeReview.pinyin}</div>
                    <div className="text-sm text-stone-600 dark:text-stone-300">{activeReview.meaning}</div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
                  >
                    <RotateCw className="h-4 w-4" /> Hiện Pinyin &amp; nghĩa
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onSetWordStatus(activeReview, 'review');
                    setRevealed(false);
                    setReviewIdx((i) => i + 1);
                  }}
                  className="rounded-lg border border-amber-300 bg-amber-50 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                >
                  Cần ôn lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetWordStatus(activeReview, 'mastered');
                    setRevealed(false);
                    setReviewIdx((i) => i + 1);
                  }}
                  className="rounded-lg bg-teal-700 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Đã thuộc
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
