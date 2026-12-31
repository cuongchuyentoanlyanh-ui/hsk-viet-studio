import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Dumbbell,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  NotebookText,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { ALL_WORDS } from './data';
import { useProgress } from './hooks/useProgress';
import { speakChinese } from './utils/speech';
import DashboardView from './components/DashboardView';
import PinyinView from './components/PinyinView';
import LessonsView from './components/LessonsView';
import SkillsView from './components/SkillsView';
import NotebookView from './components/NotebookView';
import MockTestView from './components/MockTestView';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'pinyin', label: 'Nhập môn Pinyin', icon: Sparkles },
  { id: 'lessons', label: 'Bài học (HSK 1–4)', icon: BookOpen },
  { id: 'skills', label: 'Luyện 4 kỹ năng', icon: Dumbbell },
  { id: 'notebook', label: 'Sổ tay & Bộ thủ', icon: NotebookText },
  { id: 'mocktest', label: 'Mock Test & Tài nguyên', icon: GraduationCap },
];

export default function App() {
  const [view, setView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  // Lessons navigation state
  const [level, setLevel] = useState(1);
  const [lessonNum, setLessonNum] = useState(1);
  const [lessonTab, setLessonTab] = useState('vocab');
  const [targetHanzi, setTargetHanzi] = useState(null);

  // Global search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);

  const {
    state: progress,
    dueReviews,
    setWordStatus,
    toggleSaveWord,
    markPinyinPracticed,
    bumpSkill,
    recordMockResult,
    exportProgress,
    importProgress,
  } = useProgress();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('hsk_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const w of ALL_WORDS) {
      if (
        w.hanzi.includes(q) ||
        w.pinyin.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q)
      ) {
        results.push(w);
        if (results.length >= 10) break;
      }
    }
    return results;
  }, [searchQuery]);

  const jumpToWord = (word) => {
    const match = ALL_WORDS.find((w) => w.hanzi === word.hanzi) || word;
    setLevel(match.level || 1);
    setLessonNum(match.lesson || 1);
    setLessonTab('vocab');
    setTargetHanzi(match.hanzi);
    setView('lessons');
    setSearchOpen(false);
    setSearchQuery('');
    setMobileMenuOpen(false);
  };

  const openLevel = (lvl) => {
    setLevel(lvl);
    setLessonNum(1);
    setLessonTab('vocab');
    setTargetHanzi(null);
    setView('lessons');
  };

  const handleNav = (id) => {
    setView(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-stone-200 bg-white transition-all duration-200 dark:border-stone-800 dark:bg-stone-900 lg:sticky lg:top-0 lg:h-screen ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        } ${mobileMenuOpen ? 'w-64 translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-stone-200 px-4 dark:border-stone-800">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 overflow-hidden text-left"
          >
            <span className="font-hanzi flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-700 text-lg font-bold text-white shadow-sm">
              汉
            </span>
            {!sidebarCollapsed && (
              <div className="truncate">
                <div className="text-sm font-extrabold leading-tight">Hán Ngữ 3.0</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                  Zero → HSK 4
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                title={sidebarCollapsed ? label : undefined}
                onClick={() => handleNav(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-red-700 text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-stone-50'
                } ${sidebarCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className={sidebarCollapsed ? 'lg:hidden' : 'truncate'}>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Collapse Button */}
        <div className="hidden border-t border-stone-200 p-3 dark:border-stone-800 lg:block">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!sidebarCollapsed && <span>Thu gọn menu</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-stone-200 bg-white/90 px-4 backdrop-blur dark:border-stone-800 dark:bg-stone-900/90 lg:px-6">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 lg:hidden"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Global Search */}
          <div ref={searchRef} className="relative max-w-lg flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Tìm từ HSK 1–4 (Hán tự, Pinyin, nghĩa)..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-sm focus:border-red-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:focus:bg-stone-900"
            />
            {searchOpen && searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto rounded-2xl border border-stone-200 bg-white p-2 shadow-xl dark:border-stone-700 dark:bg-stone-900">
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-sm text-stone-500">Không tìm thấy từ phù hợp.</div>
                ) : (
                  searchResults.map((w) => {
                    const saved = Boolean(progress.savedWords[w.hanzi]);
                    return (
                      <div
                        key={`${w.level}-${w.hanzi}`}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 hover:bg-stone-100 dark:hover:bg-stone-800"
                      >
                        <button
                          type="button"
                          onClick={() => jumpToWord(w)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-baseline gap-2">
                            <span className="font-hanzi text-lg font-bold text-stone-900 dark:text-stone-50">
                              {w.hanzi}
                            </span>
                            <span className="text-xs font-semibold text-red-700 dark:text-red-400">{w.pinyin}</span>
                            <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-bold text-stone-600 dark:bg-stone-700 dark:text-stone-300">
                              HSK {w.level} · Bài {w.lesson}
                            </span>
                          </div>
                          <div className="truncate text-xs text-stone-500 dark:text-stone-400">{w.meaning}</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => speakChinese(w.hanzi, { rate: 0.9 })}
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-white hover:text-red-700 dark:hover:bg-stone-700"
                          aria-label="Nghe"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaveWord(w)}
                          className={`rounded-lg p-1.5 ${
                            saved ? 'text-amber-500' : 'text-stone-400 hover:text-amber-500'
                          }`}
                          aria-label="Lưu sổ tay"
                        >
                          <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-300 dark:hover:bg-stone-700"
            aria-label={dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </header>

        {/* Active View */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 lg:p-6">
          {view === 'dashboard' && (
            <DashboardView
              progress={progress}
              dueReviews={dueReviews}
              onNavigate={handleNav}
              onOpenLevel={openLevel}
              onSetWordStatus={setWordStatus}
              onExport={exportProgress}
              onImport={importProgress}
            />
          )}
          {view === 'pinyin' && (
            <PinyinView
              practiced={progress.pinyinPracticed}
              onPractice={markPinyinPracticed}
              onListeningDone={() => bumpSkill('listening')}
            />
          )}
          {view === 'lessons' && (
            <LessonsView
              level={level}
              lessonNum={lessonNum}
              initialTab={lessonTab}
              initialWordHanzi={targetHanzi}
              onSelectLevel={(lvl) => {
                setLevel(lvl);
                setLessonNum(1);
                setTargetHanzi(null);
              }}
              onSelectLesson={(num) => {
                setLessonNum(num);
                setTargetHanzi(null);
              }}
              progress={progress}
              onSetWordStatus={setWordStatus}
              onToggleSave={toggleSaveWord}
              onBumpSkill={bumpSkill}
            />
          )}
          {view === 'skills' && <SkillsView onBumpSkill={bumpSkill} />}
          {view === 'notebook' && (
            <NotebookView
              progress={progress}
              onToggleSave={toggleSaveWord}
              onSetWordStatus={setWordStatus}
              onJumpToWord={jumpToWord}
            />
          )}
          {view === 'mocktest' && <MockTestView onRecordMockResult={recordMockResult} />}
        </main>

        <footer className="border-t border-stone-200 px-6 py-3 text-center text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
          Dữ liệu từ vựng chuẩn HSK 3.0 từ drkameleon/complete-hsk-vocabulary · Tiến độ lưu cục bộ trên trình duyệt (localStorage).
        </footer>
      </div>
    </div>
  );
}
