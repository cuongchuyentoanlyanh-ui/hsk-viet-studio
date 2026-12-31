import { useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Languages,
  Mic,
  PenTool,
  Play,
  RotateCw,
  Square,
  Volume2,
} from 'lucide-react';
import { HSK_LEVELS, content } from '../data';
import { speakChinese, speakSequence, stopSpeaking } from '../utils/speech';
import HanziPad from './HanziPad';
import ShadowingBox from './ShadowingBox';

const TABS = [
  { id: 'vocab', label: 'Từ vựng', icon: BookOpen },
  { id: 'write', label: 'Tập viết', icon: PenTool },
  { id: 'grammar', label: 'Ngữ pháp', icon: Languages },
  { id: 'reading', label: 'Đọc & Nghe', icon: Play },
  { id: 'speaking', label: 'Luyện nói', icon: Mic },
];

export default function LessonsView({
  level,
  lessonNum,
  initialTab,
  initialWordHanzi,
  onSelectLevel,
  onSelectLesson,
  progress,
  onSetWordStatus,
  onToggleSave,
  onBumpSkill,
}) {
  const [tab, setTab] = useState(initialTab || 'vocab');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [ttsRate, setTtsRate] = useState(1.0);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [activeDialogueIdx, setActiveDialogueIdx] = useState(0);
  const [speakingLineIdx, setSpeakingLineIdx] = useState(-1);
  const [playingAll, setPlayingAll] = useState(false);
  const [shadowIdx, setShadowIdx] = useState(0);

  const levelData = HSK_LEVELS[level];
  const lessonData = levelData.lessons.find((l) => l.lesson === lessonNum) || levelData.lessons[0];
  const words = lessonData.words;
  const levelContent = content.byLevel[String(level)] || content.byLevel['1'];
  const dialogues = levelContent.dialogues || [];
  const activeDialogue = dialogues[activeDialogueIdx % Math.max(dialogues.length, 1)];

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialWordHanzi) {
      const idx = words.findIndex((w) => w.hanzi === initialWordHanzi);
      if (idx !== -1) setCardIdx(idx);
    } else {
      setCardIdx(0);
    }
    setFlipped(false);
    setShadowIdx(0);
  }, [level, lessonNum, initialWordHanzi]);

  useEffect(() => {
    return () => stopSpeaking();
  }, [level, lessonNum, tab]);

  const currentWord = words[cardIdx] || words[0];
  const wordState = progress.wordStatus[currentWord?.hanzi]?.status;
  const isSaved = Boolean(progress.savedWords[currentWord?.hanzi]);

  const shadowItems = [
    ...(activeDialogue?.lines.map((l) => ({ target: l.hanzi, pinyin: l.pinyin, meaning: l.meaning })) || []),
    ...words.slice(0, 6).map((w) => ({ target: w.hanzi, pinyin: w.pinyin, meaning: w.meaning })),
  ];
  const activeShadow = shadowItems[shadowIdx % Math.max(shadowItems.length, 1)];

  const handlePlayDialogue = () => {
    if (playingAll) {
      stopSpeaking();
      setPlayingAll(false);
      setSpeakingLineIdx(-1);
      return;
    }
    if (!activeDialogue) return;
    setPlayingAll(true);
    speakSequence(
      activeDialogue.lines.map((l) => l.hanzi),
      {
        rate: ttsRate,
        onLine: (idx) => setSpeakingLineIdx(idx),
        onDone: () => {
          setPlayingAll(false);
          setSpeakingLineIdx(-1);
          onBumpSkill('listening');
          onBumpSkill('reading');
        },
      }
    );
  };

  return (
    <div className="space-y-5">
      {/* Level & Lesson Selector */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[1, 2, 3, 4].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onSelectLevel(lvl)}
              className={`rounded-xl px-3.5 py-1.5 text-sm font-bold transition ${
                lvl === level
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200'
              }`}
            >
              HSK {lvl}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2 font-medium text-stone-600 dark:text-stone-300">
            Chọn bài:
            <select
              value={lessonData.lesson}
              onChange={(e) => onSelectLesson(Number(e.target.value))}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            >
              {levelData.lessons.map((l) => (
                <option key={l.lesson} value={l.lesson}>
                  {l.title} ({l.words.length} từ)
                </option>
              ))}
            </select>
          </label>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Tổng HSK {level}: {levelData.totalWords} từ
          </span>
        </div>
      </div>

      {/* 5 Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === id
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: VOCABULARY FLASHCARDS */}
      {tab === 'vocab' && currentWord && (
        <div className="space-y-5">
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>
                Thẻ {cardIdx + 1} / {words.length}
              </span>
              <div className="flex items-center gap-1.5">
                <span>Tốc độ đọc:</span>
                {[0.7, 1.0, 1.2].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setTtsRate(rate)}
                    className={`rounded-md px-2 py-1 font-semibold transition ${
                      ttsRate === rate
                        ? 'bg-red-700 text-white'
                        : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            {/* 3D Flip Card */}
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="perspective-1000 cursor-pointer"
            >
              <div
                className={`preserve-3d relative h-64 w-full transition-transform duration-500 ${
                  flipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front */}
                <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                  <span className="absolute left-4 top-4 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                    HSK {currentWord.level} · Bài {lessonData.lesson}
                  </span>
                  <div className="font-hanzi text-6xl font-bold text-stone-900 dark:text-stone-50">
                    {currentWord.hanzi}
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-stone-400">
                    <RotateCw className="h-3.5 w-3.5" /> Nhấn để lật xem Pinyin &amp; nghĩa
                  </div>
                </div>

                {/* Back */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/40 p-6 text-center shadow-sm dark:border-red-900/50 dark:bg-stone-900">
                  <div className="font-hanzi text-4xl font-bold text-stone-900 dark:text-stone-50">
                    {currentWord.hanzi}
                  </div>
                  <div className="mt-2 text-2xl font-bold text-red-700 dark:text-red-400">{currentWord.pinyin}</div>
                  <div className="mt-2 max-w-md text-base font-medium text-stone-700 dark:text-stone-200">
                    {currentWord.meaning}
                  </div>
                  <div className="mt-4 text-xs text-stone-400">Nghĩa gốc từ bộ dữ liệu HSK 3.0</div>
                </div>
              </div>
            </div>

            {/* Card Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => (i - 1 + words.length) % words.length);
                    setFlipped(false);
                  }}
                  className="rounded-xl border border-stone-300 bg-white p-2.5 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900"
                  aria-label="Từ trước"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => speakChinese(currentWord.hanzi, { rate: ttsRate })}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900"
                >
                  <Volume2 className="h-4 w-4" /> Nghe ({ttsRate}x)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => (i + 1) % words.length);
                    setFlipped(false);
                  }}
                  className="rounded-xl border border-stone-300 bg-white p-2.5 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900"
                  aria-label="Từ tiếp theo"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSave(currentWord)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isSaved
                      ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'border-stone-300 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Đã lưu' : 'Lưu'}
                </button>
                <button
                  type="button"
                  onClick={() => onSetWordStatus(currentWord, 'review')}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    wordState === 'review'
                      ? 'border-amber-500 bg-amber-500 text-white'
                      : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                  }`}
                >
                  Cần ôn
                </button>
                <button
                  type="button"
                  onClick={() => onSetWordStatus(currentWord, 'mastered')}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    wordState === 'mastered'
                      ? 'bg-teal-700 text-white'
                      : 'border border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Đã thuộc
                </button>
              </div>
            </div>
          </div>

          {/* Lesson Word Grid */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <h3 className="mb-3 text-sm font-bold text-stone-900 dark:text-stone-100">
              Danh sách từ trong bài ({words.length} từ)
            </h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {words.map((w, idx) => {
                const st = progress.wordStatus[w.hanzi]?.status;
                return (
                  <button
                    key={w.hanzi}
                    type="button"
                    onClick={() => {
                      setCardIdx(idx);
                      setFlipped(false);
                      speakChinese(w.hanzi, { rate: ttsRate });
                    }}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-left transition ${
                      idx === cardIdx
                        ? 'border-red-500 bg-red-50/50 dark:bg-red-950/25'
                        : 'border-stone-200 hover:border-stone-400 dark:border-stone-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-hanzi text-lg font-bold text-stone-900 dark:text-stone-50">{w.hanzi}</span>
                        <span className="text-xs font-medium text-red-700 dark:text-red-400">{w.pinyin}</span>
                      </div>
                      <div className="truncate text-xs text-stone-500 dark:text-stone-400">{w.meaning}</div>
                    </div>
                    {st === 'mastered' && <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />}
                    {st === 'review' && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WRITING (hanzi-writer) */}
      {tab === 'write' && currentWord && (
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <div className="max-h-[460px] space-y-1.5 overflow-y-auto rounded-2xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
            <div className="px-2 pb-1 text-xs font-bold uppercase text-stone-500">Chọn từ để tập viết</div>
            {words.map((w, idx) => (
              <button
                key={w.hanzi}
                type="button"
                onClick={() => setCardIdx(idx)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                  idx === cardIdx
                    ? 'bg-red-700 font-semibold text-white'
                    : 'hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <span className="font-hanzi text-base">{w.hanzi}</span>
                <span className={`text-xs ${idx === cardIdx ? 'text-red-100' : 'text-stone-500'}`}>{w.pinyin}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <div className="mb-4 text-center">
              <div className="text-lg font-bold text-stone-900 dark:text-stone-50">
                {currentWord.pinyin} — <span className="font-normal text-stone-600 dark:text-stone-300">{currentWord.meaning}</span>
              </div>
            </div>
            <HanziPad word={currentWord.hanzi} onQuizComplete={() => onBumpSkill('writing')} />
          </div>
        </div>
      )}

      {/* TAB 3: GRAMMAR */}
      {tab === 'grammar' && (
        <div className="space-y-4">
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Ngữ pháp trọng tâm cấp độ HSK {level} (dùng chung cho các bài học trong cấp độ này).
          </p>
          {levelContent.grammar.map((g) => (
            <div
              key={g.title}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">{g.title}</h3>
              <div className="mt-2 inline-block rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-red-800 dark:bg-red-950/50 dark:text-red-300">
                {g.structure}
              </div>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">{g.note}</p>
              <div className="mt-3 space-y-2">
                {g.examples.map((ex) => (
                  <div
                    key={ex.hanzi}
                    className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-800/60"
                  >
                    <div>
                      <div className="font-hanzi text-base font-semibold text-stone-900 dark:text-stone-50">{ex.hanzi}</div>
                      <div className="text-xs font-medium text-red-700 dark:text-red-400">{ex.pinyin}</div>
                      <div className="text-xs text-stone-600 dark:text-stone-300">{ex.meaning}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        speakChinese(ex.hanzi, { rate: ttsRate });
                        onBumpSkill('reading');
                      }}
                      className="rounded-lg bg-white p-2 text-stone-700 shadow-sm hover:text-red-700 dark:bg-stone-900 dark:text-stone-200"
                      aria-label="Nghe ví dụ"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: READING & LISTENING DIALOGUES */}
      {tab === 'reading' && activeDialogue && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
            <div className="flex flex-wrap items-center gap-2">
              {dialogues.map((d, idx) => (
                <button
                  key={d.title}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setPlayingAll(false);
                    setSpeakingLineIdx(-1);
                    setActiveDialogueIdx(idx);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                    idx === activeDialogueIdx
                      ? 'bg-red-700 text-white'
                      : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                  }`}
                >
                  {d.title}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPinyin((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold dark:border-stone-700"
              >
                {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />} Pinyin
              </button>
              <button
                type="button"
                onClick={() => setShowMeaning((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold dark:border-stone-700"
              >
                {showMeaning ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />} Dịch Việt
              </button>
              <button
                type="button"
                onClick={handlePlayDialogue}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                {playingAll ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5" />}
                {playingAll ? 'Dừng phát' : 'Phát toàn bộ'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {activeDialogue.lines.map((line, idx) => (
              <div
                key={`${line.hanzi}-${idx}`}
                className={`flex items-start gap-3 rounded-2xl border p-4 transition ${
                  speakingLineIdx === idx
                    ? 'border-red-500 bg-red-50/60 dark:bg-red-950/30'
                    : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900'
                }`}
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900">
                  {line.speaker}
                </span>
                <div className="flex-1">
                  <div className="font-hanzi text-xl font-medium text-stone-900 dark:text-stone-50">{line.hanzi}</div>
                  {showPinyin && <div className="mt-1 text-sm font-medium text-red-700 dark:text-red-400">{line.pinyin}</div>}
                  {showMeaning && <div className="mt-0.5 text-sm text-stone-600 dark:text-stone-300">{line.meaning}</div>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSpeakingLineIdx(idx);
                    speakChinese(line.hanzi, {
                      rate: ttsRate,
                      onEnd: () => {
                        setSpeakingLineIdx(-1);
                        onBumpSkill('listening');
                      },
                    });
                  }}
                  className="rounded-lg bg-stone-100 p-2 text-stone-700 hover:bg-red-100 hover:text-red-700 dark:bg-stone-800 dark:text-stone-200"
                  aria-label="Nghe câu này"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SPEAKING SHADOWING */}
      {tab === 'speaking' && activeShadow && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-stone-700 dark:text-stone-300">
              Câu {shadowIdx + 1} / {shadowItems.length}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShadowIdx((i) => (i - 1 + shadowItems.length) % shadowItems.length)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-stone-700 dark:bg-stone-900"
              >
                ← Trước
              </button>
              <button
                type="button"
                onClick={() => setShadowIdx((i) => (i + 1) % shadowItems.length)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-stone-700 dark:bg-stone-900"
              >
                Tiếp →
              </button>
            </div>
          </div>

          <ShadowingBox
            target={activeShadow.target}
            pinyin={activeShadow.pinyin}
            meaning={activeShadow.meaning}
            onSpoken={() => onBumpSkill('speaking')}
          />
        </div>
      )}
    </div>
  );
}
