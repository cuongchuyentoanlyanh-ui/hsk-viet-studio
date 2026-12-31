import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
  Youtube,
} from 'lucide-react';
import { content } from '../data';
import { speakChinese } from '../utils/speech';

const TEST_SECONDS = 300; // 5 minutes

export default function MockTestView({ onRecordMockResult }) {
  const [tab, setTab] = useState('test'); // 'test' | 'resources'
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TEST_SECONDS);
  const [started, setStarted] = useState(false);

  const questions = content.mockTest;

  useEffect(() => {
    if (!started || submitted) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, submitted]);

  useEffect(() => {
    if (started && !submitted && secondsLeft === 0) {
      finishTest();
    }
  }, [secondsLeft, started, submitted]);

  const finishTest = () => {
    if (submitted) return;
    setSubmitted(true);
    const score = questions.reduce((acc, q, idx) => acc + (answers[idx] === q.answer ? 1 : 0), 0);
    onRecordMockResult(score, questions.length);
  };

  const resetTest = () => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(TEST_SECONDS);
    setStarted(true);
  };

  const score = questions.reduce((acc, q, idx) => acc + (answers[idx] === q.answer ? 1 : 0), 0);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-50">Mock Test &amp; Tài nguyên</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Đề thi thử 10 câu có tính giờ kèm giải thích chi tiết và kho tài nguyên học HSK miễn phí.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('test')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'test'
                ? 'bg-red-700 text-white'
                : 'border border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200'
            }`}
          >
            Đề thi thử (10 câu)
          </button>
          <button
            type="button"
            onClick={() => setTab('resources')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'resources'
                ? 'bg-red-700 text-white'
                : 'border border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200'
            }`}
          >
            Tài nguyên &amp; YouTube
          </button>
        </div>
      </div>

      {tab === 'test' && (
        <div className="space-y-4">
          {!started ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
              <Trophy className="mx-auto h-12 w-12 text-amber-500" />
              <h2 className="mt-3 text-xl font-bold text-stone-900 dark:text-stone-50">
                Kiểm tra nhanh HSK 1–4 (10 câu · 5 phút)
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-stone-600 dark:text-stone-400">
                Gồm các câu hỏi nghe hiểu, từ vựng, ngữ pháp và đọc hiểu có kèm giải thích tiếng Việt sau khi nộp bài.
              </p>
              <button
                type="button"
                onClick={resetTest}
                className="mt-5 rounded-xl bg-red-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-red-800"
              >
                Bắt đầu làm bài
              </button>
            </div>
          ) : (
            <>
              <div className="sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur dark:border-stone-800 dark:bg-stone-900/95">
                <div className="inline-flex items-center gap-2 text-sm font-bold">
                  <Clock className={`h-4 w-4 ${secondsLeft < 60 ? 'text-rose-600' : 'text-stone-500'}`} />
                  <span className={secondsLeft < 60 ? 'text-rose-600' : 'text-stone-900 dark:text-stone-100'}>
                    {mins}:{secs}
                  </span>
                  <span className="text-xs font-normal text-stone-500">
                    · Đã chọn {Object.keys(answers).length}/{questions.length}
                  </span>
                </div>

                {submitted ? (
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-teal-100 px-3 py-1 text-sm font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                      Kết quả: {score}/{questions.length} ({score * 10}%)
                    </span>
                    <button
                      type="button"
                      onClick={resetTest}
                      className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-stone-100 dark:text-stone-900"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Làm lại
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={finishTest}
                    className="rounded-lg bg-red-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-800"
                  >
                    Nộp bài
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {questions.map((q, idx) => {
                  const picked = answers[idx];
                  const isCorrect = picked === q.answer;
                  return (
                    <div
                      key={q.question}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="mr-2 rounded bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                            Câu {idx + 1} · HSK {q.level} · {q.type}
                          </span>
                          <p className="mt-2 font-semibold text-stone-900 dark:text-stone-50">{q.question}</p>
                        </div>
                        {q.audioText && (
                          <button
                            type="button"
                            onClick={() => speakChinese(q.audioText, { rate: 0.9 })}
                            className="shrink-0 rounded-lg border border-stone-200 bg-stone-50 p-2 text-red-700 hover:bg-red-50 dark:border-stone-700 dark:bg-stone-800 dark:text-red-400"
                            aria-label="Nghe câu hỏi"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          let style =
                            picked === optIdx
                              ? 'border-red-600 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'
                              : 'border-stone-200 hover:border-stone-400 dark:border-stone-700';
                          if (submitted) {
                            if (optIdx === q.answer) {
                              style = 'border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-950/50 dark:text-teal-200';
                            } else if (picked === optIdx) {
                              style = 'border-rose-600 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200';
                            } else {
                              style = 'border-stone-200 opacity-60 dark:border-stone-800';
                            }
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={submitted}
                              onClick={() => setAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${style}`}
                            >
                              <span className="font-bold opacity-60">{String.fromCharCode(65 + optIdx)}.</span>
                              <span className="font-hanzi">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          className={`mt-3 flex items-start gap-2 rounded-xl p-3 text-xs font-medium ${
                            isCorrect
                              ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/40 dark:text-teal-200'
                              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                          <div>
                            <strong>{isCorrect ? 'Đúng!' : `Sai (Đáp án ${String.fromCharCode(65 + q.answer)}).`}</strong>{' '}
                            {q.explain}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'resources' && (
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-base font-bold text-stone-900 dark:text-stone-100">Website &amp; công cụ khuyên dùng</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {content.resources.map((r) => (
                <a
                  key={r.name}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-red-500 hover:shadow-md dark:border-stone-800 dark:bg-stone-900"
                >
                  <div>
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                      {r.tag}
                    </span>
                    <h3 className="mt-2.5 flex items-center gap-1.5 text-base font-bold text-stone-900 group-hover:text-red-700 dark:text-stone-50">
                      {r.name} <ExternalLink className="h-4 w-4 opacity-50" />
                    </h3>
                    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{r.desc}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-stone-900 dark:text-stone-100">
              <Youtube className="h-5 w-5 text-red-600" /> Playlist YouTube luyện nghe HSK 1–4
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {content.playlists.map((pl) => (
                <div
                  key={pl.listId}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900"
                >
                  <div className="aspect-video w-full bg-stone-900">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/videoseries?list=${pl.listId}`}
                      title={pl.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex items-start justify-between gap-2 p-4">
                    <div>
                      <h3 className="font-bold text-stone-900 dark:text-stone-50">{pl.title}</h3>
                      <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">{pl.desc}</p>
                    </div>
                    <a
                      href={pl.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-stone-700 dark:text-red-400"
                    >
                      Mở YouTube
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
