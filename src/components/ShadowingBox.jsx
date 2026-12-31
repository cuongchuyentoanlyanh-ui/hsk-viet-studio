import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2 } from 'lucide-react';
import { compareChineseChars, getSpeechRecognitionCtor, speakChinese } from '../utils/speech';

export default function ShadowingBox({ target, pinyin, meaning, onSpoken }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  const supported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    setTranscript('');
    setError('');
    setListening(false);
    recognitionRef.current?.stop();
  }, [target]);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const toggleRecord = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError('Trình duyệt không hỗ trợ SpeechRecognition. Hãy dùng Chrome hoặc Edge mới nhất.');
      return;
    }
    setError('');
    setTranscript('');
    const rec = new Ctor();
    rec.lang = 'zh-CN';
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const text = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join('');
      setTranscript(text);
    };
    rec.onerror = (e) => {
      setError(
        e.error === 'not-allowed'
          ? 'Bạn cần cấp quyền micro cho trình duyệt.'
          : `Lỗi nhận diện giọng nói: ${e.error}`
      );
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
      onSpoken?.();
    };

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const diff = transcript ? compareChineseChars(target, transcript) : [];
  const accuracy = diff.length
    ? Math.round((diff.filter((d) => d.matched).length / diff.length) * 100)
    : null;

  return (
    <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="text-center">
        <div className="font-hanzi text-2xl font-bold leading-relaxed text-stone-900 dark:text-stone-50 sm:text-3xl">
          {diff.length > 0
            ? diff.map((item, idx) => (
                <span
                  key={`${item.char}-${idx}`}
                  className={
                    item.matched
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 underline decoration-rose-400 decoration-2 dark:text-rose-400'
                  }
                >
                  {item.char}
                </span>
              ))
            : target}
        </div>
        {pinyin && <div className="mt-1.5 text-sm font-medium text-red-700 dark:text-red-400">{pinyin}</div>}
        {meaning && <div className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{meaning}</div>}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => speakChinese(target, { rate: 0.85 })}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
        >
          <Volume2 className="h-4 w-4 text-red-700" /> Nghe mẫu (0.85x)
        </button>

        <button
          type="button"
          onClick={toggleRecord}
          className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition ${
            listening
              ? 'animate-pulse bg-rose-600 hover:bg-rose-700'
              : 'bg-teal-700 hover:bg-teal-800'
          }`}
        >
          {listening ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-4 w-4" />}
          {listening ? 'Đang nghe... Nhấn dừng' : 'Bắt đầu đọc nhại'}
        </button>
      </div>

      {!supported && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          Trình duyệt hiện tại chưa hỗ trợ SpeechRecognition (zh-CN). Khuyến nghị dùng Google Chrome hoặc Microsoft Edge.
        </p>
      )}

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-center text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}

      {transcript && (
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-center text-sm dark:border-stone-700 dark:bg-stone-800/60">
          <div className="text-xs font-semibold uppercase text-stone-500 dark:text-stone-400">Máy nghe được:</div>
          <div className="font-hanzi mt-1 text-lg font-medium text-stone-800 dark:text-stone-100">{transcript}</div>
          {accuracy !== null && (
            <div className="mt-1.5 text-xs font-bold">
              Độ khớp:{' '}
              <span className={accuracy >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                {accuracy}%
              </span>{' '}
              <span className="font-normal text-stone-500">(Xanh = đúng · Đỏ = chưa khớp)</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
