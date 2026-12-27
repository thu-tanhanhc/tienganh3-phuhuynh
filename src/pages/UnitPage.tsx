import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  MessageSquareText,
  Gamepad2,
  HeartHandshake,
  ChevronLeft,
  ChevronRight,
  Star,
  Target,
} from 'lucide-react';
import { getUnitById, getUnitPalette } from '../data';
import { FlashcardsTab } from '../components/FlashcardsTab';
import { PatternsPhonicsTab } from '../components/PatternsPhonicsTab';
import { MiniQuizTab } from '../components/MiniQuizTab';
import { ParentCornerTab } from '../components/ParentCornerTab';
import { AudioButtons } from '../components/AudioButtons';
import { stopAudio } from '../lib/audio';
import { getUnitStars, saveUnitStars } from '../lib/storage';

type TabKey = 'vocab' | 'patterns' | 'quiz' | 'parent';

interface UnitPageProps {
  unitId: number;
}

export function UnitPage({ unitId }: UnitPageProps) {
  const navigate = useNavigate();
  const unit = getUnitById(unitId);
  const [activeTab, setActiveTab] = useState<TabKey>('vocab');
  const [bestStars, setBestStars] = useState<number>(() => getUnitStars()[unitId] ?? 0);

  useEffect(() => {
    stopAudio();
    setActiveTab('vocab');
    setBestStars(getUnitStars()[unitId] ?? 0);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    if (unit) {
      document.title = `Unit ${unit.id}: ${unit.titleEn} (${unit.titleVi}) — Tiếng Anh 3`;
    }
    return () => {
      stopAudio();
    };
  }, [unitId, unit]);

  if (!unit) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="text-5xl">🔎</div>
        <h1 className="text-2xl font-black text-slate-900">Không tìm thấy bài học này</h1>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 text-white font-bold"
        >
          <ArrowLeft size={18} /> Quay về trang chủ
        </Link>
      </div>
    );
  }

  const palette = getUnitPalette(unit.color);

  const tabs: { key: TabKey; label: string; shortDesc: string; icon: typeof BookOpen; activeClass: string }[] = [
    {
      key: 'vocab',
      label: 'Thẻ từ vựng',
      shortDesc: `${unit.vocabulary.length} thẻ lật`,
      icon: BookOpen,
      activeClass: 'bg-sky-600 text-white border-sky-600 shadow-md',
    },
    {
      key: 'patterns',
      label: 'Mẫu câu & Phát âm',
      shortDesc: 'Hội thoại & Chant',
      icon: MessageSquareText,
      activeClass: 'bg-violet-600 text-white border-violet-600 shadow-md',
    },
    {
      key: 'quiz',
      label: 'Trò chơi 5 câu',
      shortDesc: bestStars > 0 ? `Đạt ${bestStars}/5 ⭐` : 'Nhận 5 sao vàng',
      icon: Gamepad2,
      activeClass: 'bg-amber-500 text-white border-amber-500 shadow-md',
    },
    {
      key: 'parent',
      label: 'Góc phụ huynh',
      shortDesc: '10 phút & Voice AI',
      icon: HeartHandshake,
      activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-md',
    },
  ];

  const handleQuizComplete = (stars: number) => {
    const updated = saveUnitStars(unit.id, stars);
    setBestStars(updated[unit.id] ?? stars);
  };

  return (
    <div className="min-h-dvh pb-14">
      {/* Unit Header */}
      <header className={`bg-gradient-to-br ${palette.gradient} text-white rounded-b-[2rem] shadow-md`}>
        <div className="max-w-3xl mx-auto px-4 pt-4 pb-6 space-y-4">
          {/* Top navigation row */}
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-xs font-extrabold text-sm transition-colors"
            >
              <ArrowLeft size={18} />
              <span>Danh sách bài</span>
            </Link>

            <div className="flex items-center gap-2">
              {bestStars > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-amber-400 text-slate-900 font-black text-sm shadow-xs">
                  <Star size={15} className="fill-slate-900" />
                  {bestStars}/5 sao
                </span>
              )}
              <span className="px-3 py-1.5 rounded-2xl bg-white/20 font-extrabold text-xs sm:text-sm">
                Tập {unit.book} • Tr. {unit.pages}
              </span>
            </div>
          </div>

          {/* Title block */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-4xl sm:text-5xl shrink-0 shadow-inner">
              {unit.emoji}
            </div>
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white/85">
                Unit {unit.id} • {unit.theme}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black leading-tight">{unit.titleEn}</h1>
              <p className="text-base sm:text-lg font-bold text-white/90">{unit.titleVi}</p>
            </div>
          </div>

          {/* Listen to Unit title */}
          <div className="pt-1">
            <AudioButtons
              text={unit.titleEn}
              idPrefix={`unit-title-${unit.id}`}
              size="sm"
              normalLabel="Nghe tên bài 1.0x"
              slowLabel="Chậm 0.7x"
            />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-5 space-y-5">
        {/* Compact Objectives Card */}
        <details className="bg-white rounded-2xl border border-slate-200/80 shadow-xs group">
          <summary className="px-4 py-3 flex items-center justify-between cursor-pointer list-none font-extrabold text-slate-800 text-base">
            <span className="inline-flex items-center gap-2">
              <Target size={19} className="text-sky-600" />
              <span>Mục tiêu bài học (Unit {unit.id})</span>
            </span>
            <span className="text-xs font-bold text-sky-600 group-open:hidden">Xem</span>
            <span className="text-xs font-bold text-slate-400 hidden group-open:inline">Thu gọn</span>
          </summary>
          <ul className="px-4 pb-4 pt-1 space-y-1.5 text-sm sm:text-base font-bold text-slate-600 border-t border-slate-100">
            {unit.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-500 mt-0.5">✓</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </details>

        {/* 4 BIG, KID-FRIENDLY TABS */}
        <nav aria-label="Chuyển mục học tập" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab(tab.key);
                }}
                className={`flex flex-col items-center justify-center text-center p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer active:scale-95 ${
                  isActive
                    ? tab.activeClass
                    : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/50'
                }`}
              >
                <Icon size={24} className="mb-1.5" />
                <span className="text-base font-black leading-tight">{tab.label}</span>
                <span
                  className={`text-xs font-bold mt-0.5 ${
                    isActive ? 'text-white/90' : 'text-slate-400'
                  }`}
                >
                  {tab.shortDesc}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Active Tab Content */}
        <div className="pt-1">
          {activeTab === 'vocab' && <FlashcardsTab unit={unit} />}
          {activeTab === 'patterns' && <PatternsPhonicsTab unit={unit} />}
          {activeTab === 'quiz' && (
            <MiniQuizTab
              key={unit.id}
              unitId={unit.id}
              questions={unit.quiz}
              onComplete={handleQuizComplete}
              onGoToParentCorner={() => setActiveTab('parent')}
            />
          )}
          {activeTab === 'parent' && <ParentCornerTab unit={unit} />}
        </div>

        {/* Bottom Prev / Next Unit Navigation */}
        <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-3">
          {unit.id > 1 ? (
            <button
              type="button"
              onClick={() => navigate(`/unit-${unit.id - 1}`)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 font-extrabold text-base cursor-pointer active:scale-95 transition-all"
            >
              <ChevronLeft size={20} />
              <span>Unit {unit.id - 1}</span>
            </button>
          ) : (
            <div className="flex-1" />
          )}

          {unit.id % 5 === 0 && (
            <Link
              to={`/review-${unit.id / 5}`}
              className="px-4 py-3.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 font-black text-sm sm:text-base transition-all"
            >
              🌟 Review {unit.id / 5}
            </Link>
          )}

          {unit.id < 20 ? (
            <button
              type="button"
              onClick={() => navigate(`/unit-${unit.id + 1}`)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-base shadow-sm cursor-pointer active:scale-95 transition-all"
            >
              <span>Unit {unit.id + 1}</span>
              <ChevronRight size={20} />
            </button>
          ) : (
            <div className="flex-1" />
          )}
        </div>
      </main>
    </div>
  );
}
