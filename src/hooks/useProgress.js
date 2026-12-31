import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'hsk_viet_progress_v1';

function todayKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_STATE = {
  // wordStatus: { [hanzi]: { status: 'mastered' | 'review', level, pinyin, meaning, updatedAt, nextReviewAt, interval } }
  wordStatus: {},
  savedWords: {}, // { [hanzi]: { hanzi, pinyin, meaning, level, savedAt } }
  pinyinPracticed: [], // array of symbols clicked
  skills: {
    listening: 0, // count of completed listening items
    speaking: 0,
    reading: 0,
    writing: 0,
  },
  streak: {
    count: 0,
    lastStudyDate: null,
  },
  lastMockScore: null,
  completedTests: 0,
};

function readInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      skills: { ...DEFAULT_STATE.skills, ...(parsed.skills || {}) },
      streak: { ...DEFAULT_STATE.streak, ...(parsed.streak || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useProgress() {
  const [state, setState] = useState(readInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const touchStreak = useCallback((prevStreak) => {
    const today = todayKey();
    if (prevStreak.lastStudyDate === today) return prevStreak;
    const yesterday = todayKey(-1);
    const nextCount = prevStreak.lastStudyDate === yesterday ? prevStreak.count + 1 : 1;
    return { count: nextCount, lastStudyDate: today };
  }, []);

  const setWordStatus = useCallback(
    (word, status) => {
      setState((prev) => {
        const existing = prev.wordStatus[word.hanzi];
        const prevInterval = existing?.interval ?? 1;
        const interval = status === 'mastered' ? Math.min(prevInterval * 2, 30) : 1;
        const nextReviewAt = todayKey(status === 'mastered' ? interval : 0);
        return {
          ...prev,
          wordStatus: {
            ...prev.wordStatus,
            [word.hanzi]: {
              hanzi: word.hanzi,
              pinyin: word.pinyin,
              meaning: word.meaning,
              level: word.level,
              status,
              interval,
              updatedAt: Date.now(),
              nextReviewAt,
            },
          },
          streak: touchStreak(prev.streak),
        };
      });
    },
    [touchStreak]
  );

  const toggleSaveWord = useCallback(
    (word) => {
      setState((prev) => {
        const next = { ...prev.savedWords };
        if (next[word.hanzi]) {
          delete next[word.hanzi];
        } else {
          next[word.hanzi] = {
            hanzi: word.hanzi,
            pinyin: word.pinyin,
            meaning: word.meaning,
            level: word.level,
            savedAt: Date.now(),
          };
        }
        return { ...prev, savedWords: next, streak: touchStreak(prev.streak) };
      });
    },
    [touchStreak]
  );

  const markPinyinPracticed = useCallback(
    (symbol) => {
      setState((prev) => {
        if (prev.pinyinPracticed.includes(symbol)) {
          return { ...prev, streak: touchStreak(prev.streak) };
        }
        return {
          ...prev,
          pinyinPracticed: [...prev.pinyinPracticed, symbol],
          streak: touchStreak(prev.streak),
        };
      });
    },
    [touchStreak]
  );

  const bumpSkill = useCallback(
    (skill, delta = 1) => {
      setState((prev) => ({
        ...prev,
        skills: {
          ...prev.skills,
          [skill]: (prev.skills[skill] || 0) + delta,
        },
        streak: touchStreak(prev.streak),
      }));
    },
    [touchStreak]
  );

  const recordMockResult = useCallback(
    (score, total) => {
      setState((prev) => ({
        ...prev,
        lastMockScore: { score, total, date: todayKey() },
        completedTests: (prev.completedTests || 0) + 1,
        streak: touchStreak(prev.streak),
      }));
    },
    [touchStreak]
  );

  const exportProgress = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `han-ngu-3-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importProgress = useCallback((file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || typeof parsed !== 'object' || !parsed.wordStatus) {
            throw new Error('File sao lưu không hợp lệ.');
          }
          setState({
            ...DEFAULT_STATE,
            ...parsed,
            skills: { ...DEFAULT_STATE.skills, ...(parsed.skills || {}) },
            streak: { ...DEFAULT_STATE.streak, ...(parsed.streak || {}) },
          });
          resolve(true);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Không thể đọc file.'));
      reader.readAsText(file);
    });
  }, []);

  const dueReviews = Object.values(state.wordStatus).filter(
    (w) => w.status === 'review' || (w.nextReviewAt && w.nextReviewAt <= todayKey())
  );

  return {
    state,
    dueReviews,
    setWordStatus,
    toggleSaveWord,
    markPinyinPracticed,
    bumpSkill,
    recordMockResult,
    exportProgress,
    importProgress,
  };
}
