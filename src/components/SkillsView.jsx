import { useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Keyboard,
  ListOrdered,
  Mic,
  RefreshCw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ALL_WORDS, content } from '../data';
import { speakChinese } from '../utils/speech';
import ShadowingBox from './ShadowingBox';

function makeListeningQuestion(levelFilter) {
  const pool = levelFilter === 0 ? ALL_WORDS : ALL_WORDS.filter((w) => w.level === levelFilter);
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const distractors = [];
  while (distractors.length < 3) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick.hanzi !== answer.hanzi && !distractors.some((d) => d.hanzi === pick.hanzi)) {
      distractors.push(pick);
    }
  }
  const options = [...distractors, answer].sort(() => Math.random() - 0.5);
  return { answer, options };
}

function makeTypingQuestion(levelFilter) {
  const pool = levelFilter === 0 ? ALL_WORDS : ALL_WORDS.filter((w) => w.level === levelFilter);
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function SkillsView({ onBumpSkill }) {
  const [drill, setDrill] = useState('listening'); // 'listening' | 'reorder' | 'typing' | 'speaking'
  const [levelFilter, setLevelFilter] = useState(1);

  // Listening state
  const [lQuiz, setLQuiz] = useState(() => makeListeningQuestion(1));
  const [lPick, setLPick] = useState(null);
  const [lScore, setLScore] = useState({ right: 0, total: 0 });

  // Reorder state
  const [rIdx, setRIdx] = useState(0);
  const reorderItem = content.reorderDrills[rIdx % content.reorderDrills.length];
  const [selectedChips, setSelectedChips] = useState([]);
  const [rChecked, setRChecked] = useState(null);

  // Typing state
  const [tWord, setTWord] = useState(() => makeTypingQuestion(1));
  const [tInput, setTInput] = useState('');
  const [tChecked, setTChecked] = useState(null);
  const [showHint, setShowHint] = useState(false);

  // Speaking state
  const [sIdx, setSIdx] = useState(0);
  const speakingPrompt = content.speakingPrompts[sIdx % content.speakingPrompts.length];

  const availableChips = reorderItem.words
    .map((word, idx) => ({ word, id: `${word}-${idx}` }))
    .filter((item) => !selectedChips.some((s) => s.id === item.id));

  const switchLevel = (lvl) => {
    setLevelFilter(lvl);
    setLQuiz(makeListeningQuestion(lvl));
    setLPick(null);
    setTWord(makeTypingQuestion(lvl));
    setTInput('');
    setTChecked(null);
    setShowHint(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-50">Luyện tập 4 kỹ năng</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Bài tập phản xạ tách biệt: Nghe hiểu, Sắp xếp câu, Gõ Pinyin → Hán, và Nói ngẫu nhiên.
          </p>
        </div>

        {(drill === 'listening' || drill === 'typing') && (
          <div className="flex flex-wrap gap-1.5">
            {[0, 1, 2, 3, 4].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => switchLevel(lvl)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  levelFilter === lvl
                    ? 'bg-red-700 text-white'
                    : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                }`}
              >
                {lvl === 0 ? 'Tất cả' : `HSK ${lvl}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Drill Selector */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { id: 'listening', label: 'Nghe hiểu', icon: Headphones },
          { id: 'reorder', label: 'Sắp xếp câu', icon: ListOrdered },
          { id: 'typing', label: 'Pinyin → Hán', icon: Keyboard },
          { id: 'speaking', label: 'Nói ngẫu nhiên', icon: Mic },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setDrill(id)}
            className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
              drill === id
                ? 'border-red-700 bg-red-700 text-white shadow-sm'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* 1. LISTENING QUIZ */}
      {drill === 'listening' && (
        <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="text-xs font-semibold text-stone-500">
            Điểm nghe: <strong className="text-stone-900 dark:text-stone-100">{lScore.right}</strong> / {lScore.total}
          </div>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => speakChinese(lQuiz.answer.hanzi, { rate: 0.7 })}
              className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold hover:bg-stone-100 dark:border-stone-700"
            >
              Chậm (0.7x)
            </button>
            <button
              type="button"
              onClick={() => speakChinese(lQuiz.answer.hanzi, { rate: 1.0 })}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-red-700 text-white shadow-md hover:bg-red-800"
            >
              <Volume2 className="h-9 w-9" />
            </button>
            <button
              type="button"
              onClick={() => speakChinese(lQuiz.answer.hanzi, { rate: 1.2 })}
              className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold hover:bg-stone-100 dark:border-stone-700"
            >
              Nhanh (1.2x)
            </button>
          </div>
          <p className="mt-3 text-sm text-stone-500">Nghe âm thanh và chọn đúng chữ Hán + nghĩa:</p>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {lQuiz.options.map((opt) => {
              const isCorrect = opt.hanzi === lQuiz.answer.hanzi;
              const isSelected = lPick === opt.hanzi;
              let cls = 'border-stone-200 bg-stone-50 hover:border-red-500 dark:border-stone-700 dark:bg-stone-800';
              if (lPick) {
                if (isCorrect) cls = 'border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-950/60 dark:text-teal-200';
                else if (isSelected) cls = 'border-rose-600 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                else cls = 'border-stone-200 opacity-50 dark:border-stone-700';
              }
              return (
                <button
                  key={opt.hanzi}
                  type="button"
                  onClick={() => {
                    if (lPick) return;
                    setLPick(opt.hanzi);
                    const right = opt.hanzi === lQuiz.answer.hanzi;
                    setLScore((s) => ({ right: s.right + (right ? 1 : 0), total: s.total + 1 }));
                    if (right) onBumpSkill('listening');
                  }}
                  className={`rounded-xl border p-3.5 text-left transition ${cls}`}
                >
                  <div className="font-hanzi text-xl font-bold">{opt.hanzi}</div>
                  {lPick && <div className="text-xs font-semibold text-red-700 dark:text-red-400">{opt.pinyin}</div>}
                  <div className="truncate text-xs text-stone-600 dark:text-stone-300">{opt.meaning}</div>
                </button>
              );
            })}
          </div>

          {lPick && (
            <button
              type="button"
              onClick={() => {
                const next = makeListeningQuestion(levelFilter);
                setLQuiz(next);
                setLPick(null);
                speakChinese(next.answer.hanzi, { rate: 1.0 });
              }}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white dark:bg-stone-100 dark:text-stone-900"
            >
              <RefreshCw className="h-4 w-4" /> Câu tiếp theo
            </button>
          )}
        </div>
      )}

      {/* 2. SENTENCE REORDER */}
      {drill === 'reorder' && (
        <div className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>HSK {reorderItem.level} · Câu {(rIdx % content.reorderDrills.length) + 1} / {content.reorderDrills.length}</span>
            <span>Nghĩa: <strong className="text-stone-800 dark:text-stone-100">{reorderItem.meaning}</strong></span>
          </div>

          <div className="min-h-[68px] flex flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-800/50">
            {selectedChips.length === 0 && (
              <span className="text-sm text-stone-400">Nhấn vào các mảnh từ bên dưới để ghép thành câu đúng...</span>
            )}
            {selectedChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setSelectedChips((prev) => prev.filter((c) => c.id !== chip.id));
                  setRChecked(null);
                }}
                className="font-hanzi rounded-lg bg-red-700 px-3.5 py-2 text-lg font-semibold text-white shadow-sm"
              >
                {chip.word}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {availableChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setSelectedChips((prev) => [...prev, chip]);
                  setRChecked(null);
                }}
                className="font-hanzi rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-lg font-semibold hover:border-red-500 dark:border-stone-700 dark:bg-stone-800"
              >
                {chip.word}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const attempt = selectedChips.map((c) => c.word).join('');
                const valid = reorderItem.acceptedAnswers || [reorderItem.answer];
                const ok = valid.includes(attempt);
                setRChecked(ok);
                if (ok) {
                  onBumpSkill('reading');
                  speakChinese(reorderItem.answer, { rate: 0.9 });
                }
              }}
              className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Kiểm tra
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedChips([]);
                setRChecked(null);
              }}
              className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold dark:border-stone-700"
            >
              Xếp lại
            </button>
            <button
              type="button"
              onClick={() => {
                setRIdx((i) => i + 1);
                setSelectedChips([]);
                setRChecked(null);
              }}
              className="ml-auto inline-flex items-center gap-1 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white dark:bg-stone-100 dark:text-stone-900"
            >
              Câu tiếp →
            </button>
          </div>

          {rChecked !== null && (
            <div
              className={`flex items-start gap-2 rounded-xl p-3 text-sm font-medium ${
                rChecked
                  ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-200'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
            >
              {rChecked ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <XCircle className="h-5 w-5 shrink-0" />}
              <div>
                {rChecked ? 'Chính xác!' : `Chưa đúng. Đáp án chuẩn: ${reorderItem.answer}`}
                <div className="text-xs opacity-80">{reorderItem.pinyin}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. PINYIN TO HANZI TYPING */}
      {drill === 'typing' && tWord && (
        <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
            HSK {tWord.level}
          </span>
          <div className="text-4xl font-extrabold text-red-700 dark:text-red-400">{tWord.pinyin}</div>
          <div className="text-sm text-stone-600 dark:text-stone-300">{tWord.meaning}</div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => speakChinese(tWord.hanzi, { rate: 0.9 })}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold dark:border-stone-700"
            >
              <Volume2 className="h-3.5 w-3.5" /> Nghe phát âm
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold dark:border-stone-700"
            >
              {showHint ? `Gợi ý: ${tWord.hanzi[0]}… (${tWord.hanzi.length} chữ)` : 'Xem gợi ý'}
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const ok = tInput.trim() === tWord.hanzi;
              setTChecked(ok);
              if (ok) onBumpSkill('writing');
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={tInput}
              onChange={(e) => {
                setTInput(e.target.value);
                setTChecked(null);
              }}
              placeholder="Gõ chữ Hán bằng bộ gõ Pinyin (vd: 你好)..."
              className="font-hanzi flex-1 rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-center text-xl focus:border-red-600 focus:outline-none dark:border-stone-700 dark:bg-stone-800"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Kiểm tra
            </button>
          </form>

          {tChecked !== null && (
            <div className="space-y-2">
              <div
                className={`text-sm font-semibold ${
                  tChecked ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {tChecked ? `Tuyệt vời! Đáp án: ${tWord.hanzi}` : `Chưa khớp. Đáp án đúng là: ${tWord.hanzi}`}
              </div>
              <button
                type="button"
                onClick={() => {
                  setTWord(makeTypingQuestion(levelFilter));
                  setTInput('');
                  setTChecked(null);
                  setShowHint(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white dark:bg-stone-100 dark:text-stone-900"
              >
                <RefreshCw className="h-4 w-4" /> Từ tiếp theo
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. RANDOM SPEAKING PROMPTS */}
      {drill === 'speaking' && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/50 dark:bg-amber-950/30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-amber-800 dark:text-amber-300">
                Đề luyện nói · HSK {speakingPrompt.level}
              </span>
              <button
                type="button"
                onClick={() => setSIdx((i) => Math.floor(Math.random() * content.speakingPrompts.length) || (i + 1))}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-sm dark:bg-stone-900 dark:text-amber-300"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Đổi đề ngẫu nhiên
              </button>
            </div>
            <p className="mt-2 text-base font-bold text-stone-900 dark:text-stone-50">{speakingPrompt.prompt}</p>
          </div>

          <ShadowingBox
            target={speakingPrompt.target}
            pinyin={speakingPrompt.pinyin}
            meaning="Câu mẫu tham khảo (bạn có thể đọc theo hoặc tự diễn đạt)."
            onSpoken={() => onBumpSkill('speaking')}
          />
        </div>
      )}
    </div>
  );
}
