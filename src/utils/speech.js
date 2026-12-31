let cachedVoices = [];
let activeAudio = null;
let speakTimer = null;
let watchdogTimer = null;

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function refreshVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}

if (isSpeechSynthesisSupported()) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

function pickChineseVoice() {
  const voices = cachedVoices.length ? cachedVoices : refreshVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
    voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'zh-cn') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('zh'))
  );
}

export function stopSpeaking() {
  if (speakTimer) {
    clearTimeout(speakTimer);
    speakTimer = null;
  }
  if (watchdogTimer) {
    clearTimeout(watchdogTimer);
    watchdogTimer = null;
  }
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

function playOnlineChinese(text, { rate = 1.0, onEnd } = {}) {
  const q = encodeURIComponent(text);
  const urls = [
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&q=${q}`,
    `https://fanyi.baidu.com/gettts?lan=zh&text=${q}&spd=3&source=web`,
  ];

  let idx = 0;
  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    onEnd?.();
  };

  const tryNext = () => {
    if (idx >= urls.length) {
      done();
      return;
    }
    const audio = new Audio(urls[idx]);
    idx += 1;
    audio.playbackRate = Math.min(2, Math.max(0.5, rate));
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      done();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      tryNext();
    };
    activeAudio = audio;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (activeAudio === audio) activeAudio = null;
        tryNext();
      });
    }
  };

  tryNext();
  return true;
}

export function speakChinese(text, { rate = 1.0, onEnd } = {}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    onEnd?.();
    return false;
  }

  stopSpeaking();

  const zhVoice = pickChineseVoice();
  if (!isSpeechSynthesisSupported() || !zhVoice) {
    return playOnlineChinese(cleanText, { rate, onEnd });
  }

  let settled = false;
  let started = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (watchdogTimer) {
      clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
    onEnd?.();
  };

  const fallback = () => {
    if (settled) return;
    settled = true;
    if (watchdogTimer) {
      clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
    if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel();
    playOnlineChinese(cleanText, { rate, onEnd });
  };

  speakTimer = setTimeout(() => {
    speakTimer = null;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'zh-CN';
    utterance.voice = zhVoice;
    utterance.rate = rate;

    utterance.onstart = () => {
      started = true;
      if (watchdogTimer) {
        clearTimeout(watchdogTimer);
        watchdogTimer = null;
      }
    };
    utterance.onend = finish;
    utterance.onerror = fallback;

    window.speechSynthesis.resume?.();
    window.speechSynthesis.speak(utterance);

    // Fallback to online audio if browser TTS hangs silently without firing onstart
    watchdogTimer = setTimeout(() => {
      if (!started && !settled) fallback();
    }, 800);
  }, 40);

  return true;
}

export function speakSequence(lines, { rate = 1.0, onLine, onDone } = {}) {
  if (!lines.length) {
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
