export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakChinese(text, { rate = 1.0, onEnd } = {}) {
  if (!text || !isSpeechSynthesisSupported()) {
    onEnd?.();
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = rate;

  const voices = window.speechSynthesis.getVoices();
  const zhVoice =
    voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
  if (zhVoice) utterance.voice = zhVoice;

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export function speakSequence(lines, { rate = 1.0, onLine, onDone } = {}) {
  if (!isSpeechSynthesisSupported() || !lines.length) {
    onDone?.();
    return () => {};
  }
  let cancelled = false;
  let idx = 0;

  const next = () => {
    if (cancelled || idx >= lines.length) {
      onLine?.(-1);
      if (!cancelled) onDone?.();
      return;
    }
    const current = idx;
    onLine?.(current);
    idx += 1;
    speakChinese(lines[current], {
      rate,
      onEnd: () => {
        if (!cancelled) setTimeout(next, 260);
      },
    });
  };

  next();
  return () => {
    cancelled = true;
    stopSpeaking();
    onLine?.(-1);
  };
}

export function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

// Compare spoken Chinese text with target sentence character-by-character (ignoring punctuation/space)
export function compareChineseChars(target, spoken) {
  const clean = (s) => s.replace(/[\s，。！？、；：“”‘’（）().,!?;:'"-]/g, '');
  const tChars = Array.from(clean(target));
  const sChars = Array.from(clean(spoken));

  // Simple greedy forward window match so one skipped char doesn't mark all remaining chars red
  let sIdx = 0;
  return tChars.map((ch) => {
    const windowEnd = Math.min(sChars.length, sIdx + 3);
    let found = -1;
    for (let i = sIdx; i < windowEnd; i += 1) {
      if (sChars[i] === ch) {
        found = i;
        break;
      }
    }
    if (found !== -1) {
      sIdx = found + 1;
      return { char: ch, matched: true };
    }
    return { char: ch, matched: false };
  });
}
