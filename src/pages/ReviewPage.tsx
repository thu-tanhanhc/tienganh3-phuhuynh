import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  Square,
  Sparkles,
  ChevronRight,
  Gamepad2,
} from 'lucide-react';
import { getReviewById, getUnitById, getUnitPalette } from '../data';
import { getReviewChecklist, saveReviewChecklist } from '../lib/storage';
import { MiniQuizTab } from '../components/MiniQuizTab';
import { stopAudio } from '../lib/audio';
import type { QuizQuestion } from '../types/curriculum';

interface ReviewPageProps {
  reviewId: number;
}

export function ReviewPage({ reviewId }: ReviewPageProps) {
  const review = getReviewById(reviewId);
  const [checked, setChecked] = useState<Record<number, boolean>>(() =>
    getReviewChecklist(reviewId)
  );
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    stopAudio();
    setChecked(getReviewChecklist(reviewId));
    setShowQuiz(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (review) {
      document.title = `Review ${review.id}: ${review.title} — Tiếng Anh 3`;
    }
    return () => stopAudio();
  }, [reviewId, review]);

  const coveredUnits = useMemo(() => {
    if (!review) return [];
    return review.units
      .map((id) => getUnitById(id))
      .filter((u): u is NonNullable<typeof u> => Boolean(u));
  }, [review]);

  // Combined 5-question review game: 1 question from each of the 5 covered units
  const reviewQuizQuestions: QuizQuestion[] = useMemo(() => {
    return coveredUnits
      .map((u, idx) => {
        const q = u.quiz[idx % u.quiz.length];
        if (!q) return null;
        return {
          ...q,
          id: idx + 1,
          question: `[Unit ${u.id}] ${q.question}`,
        };
      })
      .filter((q): q is QuizQuestion => Boolean(q));
  }, [coveredUnits]);

  if (!review) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-900">Không tìm thấy bài Review</h1>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 text-white font-bold"
        >
          <ArrowLeft size={18} /> Quay về trang chủ
        </Link>
      </div>
    );
  }

  const toggleItem = (idx: number) => {
    const updated = { ...checked, [idx]: !checked[idx] };
    setChecked(updated);
    saveReviewChecklist(review.id, updated);
  };

  const checkedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="min-h-dvh pb-14">
      <header className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white rounded-b-[2rem] shadow-md">
        <div className="max-w-3xl mx-auto px-4 pt-4 pb-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-xs font-extrabold text-sm"
            >
              <ArrowLeft size={18} />
              <span>Danh sách bài</span>
            </Link>
            <span className="px-3 py-1.5 rounded-2xl bg-white/20 font-extrabold text-xs sm:text-sm">
              {review.textbookInfo}
            </span>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/20 flex items-center justify-center text-4xl sm:text-5xl shrink-0">
              {review.emoji}
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-100">
                <Sparkles size={14} /> Bài Tổng Ôn • Review {review.id}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black leading-tight">{review.title}</h1>
              <p className="text-base font-bold text-white/90">📖 Truyện ngắn: {review.story}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-6 space-y-6">
        {/* Focus summary */}
        <section className="bg-white rounded-3xl border-2 border-amber-100 shadow-xs p-5 space-y-2">
          <div className="flex items-center gap-2 text-lg font-black text-amber-900">
            <BookOpen size={20} className="text-amber-600" />
            <span>Trọng tâm ôn tập</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-slate-700 leading-relaxed">
            {review.focus}
          </p>
        </section>

        {/* Interactive Parent + Kid Checklist */}
        <section className="bg-white rounded-3xl border-2 border-sky-100 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                ✅ Phiếu kiểm tra cùng con (Phụ huynh tick)
              </h2>
              <p className="text-sm font-semibold text-slate-500">
                Chạm từng dòng khi con đã nhớ và nói trôi chảy mẫu câu
              </p>
            </div>
            <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-black">
              {checkedCount}/{review.checklist.length} mục
            </span>
          </div>

          <div className="space-y-3">
            {review.checklist.map((item, idx) => {
              const isDone = !!checked[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleItem(idx)}
                  className={`w-full text-left flex items-start gap-3.5 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    isDone
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-slate-50 hover:bg-sky-50 border-slate-200'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckSquare size={24} className="text-emerald-600" />
                    ) : (
                      <Square size={24} className="text-slate-400" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="text-base sm:text-lg font-black text-slate-900">
                      {item.label}
                    </div>
                    <div className="text-sm sm:text-base font-bold text-slate-600 leading-relaxed">
                      {item.detail}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Combined Review Mini-Quiz */}
        <section className="space-y-4">
          <div className="bg-gradient-to-r from-amber-50 to-sky-50 rounded-3xl border-2 border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <Gamepad2 size={22} className="text-amber-600" />
                <span>Thử thách 5 câu tổng ôn Review {review.id}</span>
              </h2>
              <p className="text-sm sm:text-base font-bold text-slate-600">
                Tổng hợp 5 câu hỏi vui từ Units {review.units[0]}–{review.units[review.units.length - 1]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowQuiz((s) => !s)}
              className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-sm cursor-pointer active:scale-95 transition-all shrink-0"
            >
              {showQuiz ? 'Ẩn trò chơi' : 'Chơi ngay 5 câu! ⭐'}
            </button>
          </div>

          {showQuiz && (
            <MiniQuizTab
              key={`review-quiz-${review.id}`}
              unitId={100 + review.id}
              questions={reviewQuizQuestions}
            />
          )}
        </section>

        {/* Links to the 5 covered units */}
        <section className="space-y-3">
          <h2 className="text-xl font-black text-slate-900 px-1">
            📚 Các bài học trong Review {review.id}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {coveredUnits.map((u) => {
              const palette = getUnitPalette(u.color);
              return (
                <Link
                  key={u.id}
                  to={u.route}
                  className="bg-white rounded-2xl border-2 border-slate-100 hover:border-sky-300 p-4 flex items-center gap-3.5 shadow-xs transition-all"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${palette.gradient} text-white text-2xl flex items-center justify-center shrink-0`}
                  >
                    {u.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black text-sky-700">Unit {u.id}</div>
                    <div className="text-base font-black text-slate-900 truncate">{u.titleEn}</div>
                    <div className="text-sm font-bold text-slate-500 truncate">{u.titleVi}</div>
                  </div>
                  <ChevronRight size={20} className="text-slate-400 shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
