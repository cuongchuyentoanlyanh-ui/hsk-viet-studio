import { useState } from 'react';
import { CheckCircle2, Headphones, RefreshCw, Volume2, XCircle } from 'lucide-react';
import { pinyinData } from '../data';
import { speakChinese } from '../utils/speech';

function pickRandomQuestion(prevHanzi) {
  const sets = pinyinData.toneQuizSets;
  const set = sets[Math.floor(Math.random() * sets.length)];
  const candidates = set.filter((item) => item.hanzi !== prevHanzi);
  const target = candidates[Math.floor(Math.random() * candidates.length)] || set[0];
  return { set, target };
}

export default function PinyinView({ practiced, onPractice, onListeningDone }) {
  const [section, setSection] = useState('initials'); // 'initials' | 'finals' | 'tones' | 'quiz'
  const [selectedTip, setSelectedTip] = useState(null);

  const [quiz, setQuiz] = useState(() => pickRandomQuestion(null));
  const [chosenTone, setChosenTone] = useState(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const handlePlayItem = (item) => {
    setSelectedTip(item);
    speakChinese(item.sample, { rate: 0.85 });
    onPractice(item.symbol);
  };

  const handleAnswerTone = (toneNum) => {
    if (chosenTone !== null) return;
    setChosenTone(toneNum);
    const isRight = toneNum === quiz.target.tone;
    setScore((s) => ({ right: s.right + (isRight ? 1 : 0), total: s.total + 1 }));
    if (isRight) onListeningDone();
  };

  const nextQuestion = () => {
    const next = pickRandomQuestion(quiz.target.hanzi);
    setQuiz(next);
    setChosenTone(null);
    speakChinese(next.target.hanzi, { rate: 0.85 });
  };

  const toneBadge = {
    1: 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200',
    2: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200',
    3: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200',
    4: 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-50">Nhập môn Pinyin</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Chạm vào từng âm để nghe phát âm chuẩn (zh-CN) và luyện phân biệt 4 thanh điệu.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'initials', label: 'Thanh mẫu (23)' },
            { id: 'finals', label: 'Vận mẫu (34)' },
            { id: 'tones', label: '4 Thanh & Biến điệu' },
            { id: 'quiz', label: 'Mini-game nghe thanh' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                section === tab.id
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {selectedTip && (section === 'initials' || section === 'finals') && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-red-700 px-3 py-1 text-xl font-bold text-white">{selectedTip.symbol}</span>
            <div>
              <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Mẫu: <span className="font-hanzi text-base">{selectedTip.sample}</span> ({selectedTip.pinyin})
              </div>
              <div className="text-xs text-stone-600 dark:text-stone-300">{selectedTip.tip}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => speakChinese(selectedTip.sample, { rate: 0.8 })}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm hover:bg-red-50 dark:bg-stone-900 dark:text-red-300"
          >
            <Volume2 className="h-3.5 w-3.5" /> Nghe lại
          </button>
        </div>
      )}

      {section === 'initials' && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {pinyinData.initials.map((item) => {
            const done = practiced.includes(item.symbol);
            return (
              <button
                key={item.symbol}
                type="button"
                onClick={() => handlePlayItem(item)}
                className={`flex flex-col items-center rounded-xl border p-3 transition hover:-translate-y-0.5 hover:border-red-500 ${
                  done
                    ? 'border-teal-300 bg-teal-50/50 dark:border-teal-800 dark:bg-teal-950/30'
                    : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900'
                }`}
              >
                <span className="text-xl font-extrabold text-stone-900 dark:text-stone-50">{item.symbol}</span>
                <span className="font-hanzi mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                  {item.sample} · {item.pinyin}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {section === 'finals' && (
        <div className="space-y-5">
          {['Đơn', 'Kép', 'Mũi', 'Đặc biệt'].map((group) => (
            <div key={group}>
              <h2 className="mb-2.5 text-sm font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                Vận mẫu {group}
              </h2>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                {pinyinData.finals
                  .filter((f) => f.group === group)
                  .map((item) => {
                    const done = practiced.includes(item.symbol);
                    return (
                      <button
                        key={item.symbol}
                        type="button"
                        onClick={() => handlePlayItem(item)}
                        className={`flex flex-col items-center rounded-xl border p-3 transition hover:-translate-y-0.5 hover:border-red-500 ${
                          done
                            ? 'border-teal-300 bg-teal-50/50 dark:border-teal-800 dark:bg-teal-950/30'
                            : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900'
                        }`}
                      >
                        <span className="text-lg font-extrabold text-stone-900 dark:text-stone-50">{item.symbol}</span>
                        <span className="font-hanzi mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                          {item.sample} · {item.pinyin}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'tones' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pinyinData.tones.map((t) => (
              <button
                key={t.number}
                type="button"
                onClick={() => speakChinese(t.example, { rate: 0.75 })}
                className={`flex flex-col items-start rounded-2xl border p-5 text-left transition hover:shadow-md ${toneBadge[t.number]}`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-3xl font-extrabold">{t.mark}</span>
                  <Volume2 className="h-5 w-5 opacity-70" />
                </div>
                <div className="mt-2 font-bold">{t.name}</div>
                <div className="text-xs opacity-80">{t.contour}</div>
                <div className="mt-3 flex items-baseline gap-2 border-t border-current/15 pt-2.5">
                  <span className="font-hanzi text-2xl font-bold">{t.example}</span>
                  <span className="text-sm font-semibold">{t.pinyin}</span>
                  <span className="text-xs opacity-75">— {t.meaning}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <h2 className="mb-3 text-base font-bold text-stone-900 dark:text-stone-100">Quy tắc biến điệu &amp; đặt dấu</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {pinyinData.toneRules.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-800/60"
                >
                  <div className="font-semibold text-stone-900 dark:text-stone-100">{rule.title}</div>
                  <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">{rule.desc}</p>
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-1.5 text-sm dark:bg-stone-900">
                    <span className="font-hanzi font-medium text-red-700 dark:text-red-400">{rule.example}</span>
                    <span className="text-xs text-stone-500">{rule.meaning}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'quiz' && (
        <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-stone-400">
            <span className="inline-flex items-center gap-1">
              <Headphones className="h-4 w-4 text-red-700" /> Mini-game nghe 4 thanh điệu
            </span>
            <span>
              Điểm: <strong className="text-stone-900 dark:text-stone-100">{score.right}</strong> / {score.total}
            </span>
          </div>

          <button
            type="button"
            onClick={() => speakChinese(quiz.target.hanzi, { rate: 0.85 })}
            className="mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-700 text-white shadow-lg transition hover:scale-105 hover:bg-red-800"
          >
            <Volume2 className="h-10 w-10" />
          </button>
          <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
            Nhấn để nghe âm tiết, sau đó chọn đúng thanh điệu tương ứng:
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {quiz.set.map((item) => {
              const isSelected = chosenTone === item.tone;
              const isCorrect = item.tone === quiz.target.tone;
              let style =
                'border-stone-200 bg-stone-50 hover:border-red-500 dark:border-stone-700 dark:bg-stone-800';
              if (chosenTone !== null) {
                if (isCorrect) style = 'border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-950/60 dark:text-teal-200';
                else if (isSelected) style = 'border-rose-600 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                else style = 'border-stone-200 opacity-50 dark:border-stone-700';
              }

              return (
                <button
                  key={item.tone}
                  type="button"
                  onClick={() => handleAnswerTone(item.tone)}
                  className={`flex flex-col items-center rounded-xl border p-4 transition ${style}`}
                >
                  <span className="text-xs font-bold uppercase opacity-70">Thanh {item.tone}</span>
                  <span className="font-hanzi mt-1 text-2xl font-bold">
                    {chosenTone !== null ? item.hanzi : '？'}
                  </span>
                  <span className="text-sm font-semibold">{item.pinyin}</span>
                  {chosenTone !== null && <span className="mt-0.5 text-xs opacity-75">{item.meaning}</span>}
                </button>
              );
            })}
          </div>

          {chosenTone !== null && (
            <div className="mt-5 flex flex-col items-center gap-3">
              <div
                className={`inline-flex items-center gap-2 text-sm font-semibold ${
                  chosenTone === quiz.target.tone ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {chosenTone === quiz.target.tone ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" /> Chính xác! {quiz.target.hanzi} ({quiz.target.pinyin}) — {quiz.target.meaning}
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5" /> Chưa đúng. Đáp án là Thanh {quiz.target.tone}: {quiz.target.hanzi} ({quiz.target.pinyin})
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={nextQuestion}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900"
              >
                <RefreshCw className="h-4 w-4" /> Câu tiếp theo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
