import { useState } from 'react';
import { Star, RotateCcw, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import type { QuizQuestion } from '../types/curriculum';
import { playFanfare, playSuccessChime, playTryAgainTone } from '../lib/audio';

interface MiniQuizTabProps {
  unitId: number;
  questions: QuizQuestion[];
  onComplete?: (stars: number) => void;
  onGoToParentCorner?: () => void;
}

const PRAISE_MESSAGES = [
  'Tuyệt vời quá! Con giỏi lắm! 🌟',
  'Đúng rồi bé ơi! Tặng con 1 ngôi sao vàng! ⭐',
  'Xuất sắc luôn! Tiếp tục nào con! 🎉',
  'Hoan hô! Con nhớ bài rất chắc đấy! 👏',
  'Siêu đỉnh! Con thật là chăm chỉ! 🏆',
];

export function MiniQuizTab({
  unitId,
  questions,
  onComplete,
  onGoToParentCorner,
}: MiniQuizTabProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [earnedStars, setEarnedStars] = useState<boolean[]>(() =>
    Array(questions.length).fill(false)
  );
  const [firstTryCorrect, setFirstTryCorrect] = useState<boolean[]>(() =>
    Array(questions.length).fill(false)
  );
  const [wrongAttempts, setWrongAttempts] = useState<string[]>([]);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[currentIdx];
  const totalStars = earnedStars.filter(Boolean).length;
  const firstTryCount = firstTryCorrect.filter(Boolean).length;

  const handleSelectOption = (key: string) => {
    if (solvedCurrent) return;

    if (key === currentQ.answer) {
      playSuccessChime();
      setSolvedCurrent(true);

      const nextEarned = [...earnedStars];
      nextEarned[currentIdx] = true;
      setEarnedStars(nextEarned);

      if (wrongAttempts.length === 0) {
        const nextFirst = [...firstTryCorrect];
        nextFirst[currentIdx] = true;
        setFirstTryCorrect(nextFirst);
      }

      const newTotal = nextEarned.filter(Boolean).length;
      if (newTotal === questions.length) {
        onComplete?.(newTotal);
      }
    } else {
      playTryAgainTone();
      if (!wrongAttempts.includes(key)) {
        setWrongAttempts((prev) => [...prev, key]);
      }
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setWrongAttempts([]);
      setSolvedCurrent(false);
    } else {
      playFanfare();
      setFinished(true);
      onComplete?.(earnedStars.filter(Boolean).length);
    }
  };

  const handleReplay = () => {
    setCurrentIdx(0);
    setEarnedStars(Array(questions.length).fill(false));
    setFirstTryCorrect(Array(questions.length).fill(false));
    setWrongAttempts([]);
    setSolvedCurrent(false);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="bg-gradient-to-br from-amber-50 via-yellow-50 to-emerald-50 rounded-3xl border-2 border-amber-300 shadow-md p-6 sm:p-8 text-center space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-400 text-white shadow-md mx-auto animate-star-pop">
          <Sparkles size={40} />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Chúc mừng con đã hoàn thành! 🎉
          </h2>
          <p className="text-lg font-bold text-amber-900">
            Con đã sưu tầm đủ {totalStars}/{questions.length} ngôi sao khen thưởng!
          </p>
          <p className="text-base font-semibold text-slate-600">
            {firstTryCount === questions.length
              ? 'Quá siêu! Con trả lời đúng tất cả ngay từ lần đầu tiên!'
              : `Con trả lời đúng ngay lần đầu ${firstTryCount}/${questions.length} câu và rất kiên trì hoàn thành trọn vẹn bài chơi!`}
          </p>
        </div>

        {/* Big celebratory star row */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 py-2">
          {questions.map((_, i) => (
            <Star
              key={i}
              size={44}
              style={{ animationDelay: `${i * 90}ms` }}
              className="fill-amber-400 text-amber-500 drop-shadow-sm animate-star-pop"
            />
          ))}
        </div>

        <div className="bg-white/90 rounded-2xl p-4 border border-amber-200 text-base font-bold text-slate-700">
          💛 Ba mẹ hãy khen ngợi và thưởng cho con một cái ôm thật chặt nhé!
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleReplay}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 font-extrabold text-base cursor-pointer active:scale-95 transition-all"
          >
            <RotateCcw size={20} />
            <span>Chơi lại lần nữa</span>
          </button>

          {onGoToParentCorner && (
            <button
              type="button"
              onClick={onGoToParentCorner}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base shadow-sm cursor-pointer active:scale-95 transition-all"
            >
              <span>Mở Góc phụ huynh & Luyện nói AI</span>
              <ArrowRight size={20} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Friendly Star Progress Bar (No fail score!) */}
      <div className="bg-white rounded-3xl border-2 border-amber-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-base sm:text-lg font-black text-slate-800">
            🎮 Câu hỏi {currentIdx + 1} / {questions.length}
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 font-extrabold text-sm">
            <Star size={16} className="fill-amber-400 text-amber-500" />
            <span>Đã nhận: {totalStars} sao</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          {questions.map((q, i) => {
            const earned = earnedStars[i];
            const isCurrent = i === currentIdx;
            return (
              <div
                key={`${unitId}-star-${q.id}`}
                className={`flex-1 flex flex-col items-center justify-center py-2 rounded-2xl border-2 transition-all ${
                  earned
                    ? 'bg-amber-50 border-amber-300'
                    : isCurrent
                    ? 'bg-sky-50 border-sky-400'
                    : 'bg-slate-50 border-slate-100'
                }`}
              >
                <Star
                  size={26}
                  className={`transition-all ${
                    earned
                      ? 'fill-amber-400 text-amber-500 animate-star-pop'
                      : isCurrent
                      ? 'text-sky-400'
                      : 'text-slate-300'
                  }`}
                />
                <span className="text-xs font-extrabold text-slate-600 mt-0.5">Câu {i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl border-2 border-sky-200 shadow-sm p-5 sm:p-7 space-y-5">
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
          {currentQ.question}
        </h3>

        <div className="space-y-3">
          {currentQ.options.map((opt) => {
            const isCorrectAndSolved = solvedCurrent && opt.key === currentQ.answer;
            const isTriedWrong = wrongAttempts.includes(opt.key);

            let btnStyle =
              'bg-slate-50 hover:bg-sky-50 border-slate-200 hover:border-sky-400 text-slate-800';
            if (isCorrectAndSolved) {
              btnStyle =
                'bg-emerald-50 border-emerald-500 text-emerald-950 ring-4 ring-emerald-100';
            } else if (isTriedWrong) {
              btnStyle = 'bg-amber-50/70 border-amber-300 text-slate-500 opacity-80';
            }

            return (
              <button
                key={opt.key}
                type="button"
                disabled={solvedCurrent || isTriedWrong}
                onClick={() => handleSelectOption(opt.key)}
                className={`w-full text-left flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer active:scale-[0.99] disabled:cursor-default ${btnStyle}`}
              >
                <span
                  className={`shrink-0 w-10 h-10 rounded-xl font-black text-lg flex items-center justify-center ${
                    isCorrectAndSolved
                      ? 'bg-emerald-500 text-white'
                      : isTriedWrong
                      ? 'bg-amber-200 text-amber-900'
                      : 'bg-sky-500 text-white'
                  }`}
                >
                  {opt.key}
                </span>
                <span className="text-lg sm:text-xl font-extrabold flex-1 leading-snug">
                  {opt.text}
                </span>
                {isCorrectAndSolved && (
                  <CheckCircle2 size={26} className="text-emerald-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Gentle encouragement if child picked another option */}
        {!solvedCurrent && wrongAttempts.length > 0 && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-4 text-base font-bold text-amber-900">
            💛 Gần đúng rồi bé ơi! Không sao cả, con hãy thử chọn lại đáp án khác nhé!
          </div>
        )}

        {/* Celebratory explanation when solved */}
        {solvedCurrent && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 sm:p-5 space-y-3 animate-star-pop">
            <div className="text-lg sm:text-xl font-black text-emerald-900">
              {PRAISE_MESSAGES[currentIdx % PRAISE_MESSAGES.length]}
            </div>
            <p className="text-base font-bold text-emerald-800 leading-relaxed">
              💡 <span className="underline decoration-emerald-300">Giải thích:</span>{' '}
              {currentQ.explanation}
            </p>

            <button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg shadow-sm cursor-pointer active:scale-95 transition-all"
            >
              <span>
                {currentIdx + 1 < questions.length ? 'Câu tiếp theo' : 'Xem huy chương sao!'}
              </span>
              <ArrowRight size={20} />
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-sm font-semibold text-slate-500">
        🌟 Trò chơi tính sao khích lệ, không chấm điểm rớt theo Thông tư 27/2020/TT-BGDĐT.
      </p>
    </div>
  );
}
