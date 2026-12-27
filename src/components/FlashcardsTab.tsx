import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, LayoutGrid, Layers } from 'lucide-react';
import type { UnitData } from '../types/curriculum';
import { AudioButtons } from './AudioButtons';
import { stopAudio } from '../lib/audio';

interface FlashcardsTabProps {
  unit: UnitData;
}

export function FlashcardsTab({ unit }: FlashcardsTabProps) {
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flippedDeck, setFlippedDeck] = useState(false);
  const [flippedGrid, setFlippedGrid] = useState<Record<number, boolean>>({});

  const cards = unit.vocabulary;
  const currentCard = cards[currentIndex];

  const goToCard = (nextIdx: number) => {
    stopAudio();
    const bounded = (nextIdx + cards.length) % cards.length;
    setCurrentIndex(bounded);
    setFlippedDeck(false);
  };

  const toggleGridCard = (idx: number) => {
    setFlippedGrid((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-5">
      {/* Top bar: count + mode toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-3.5 border border-sky-100 shadow-xs">
        <div className="text-base sm:text-lg font-extrabold text-slate-800">
          📚 Tổng cộng <span className="text-sky-600">{cards.length} thẻ từ vựng</span>
        </div>
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setViewMode('deck')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold cursor-pointer transition-all ${
              viewMode === 'deck'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers size={16} />
            <span>Từng thẻ lớn</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold cursor-pointer transition-all ${
              viewMode === 'grid'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid size={16} />
            <span>Xem tất cả</span>
          </button>
        </div>
      </div>

      {viewMode === 'deck' && currentCard ? (
        <div className="space-y-4">
          {/* Card progress indicator */}
          <div className="flex items-center justify-between px-1 text-sm font-bold text-slate-600">
            <span>
              Thẻ {currentIndex + 1} / {cards.length}
            </span>
            <span className="text-sky-700">Chạm vào thẻ để lật xem nghĩa 👆</span>
          </div>

          {/* Interactive 3D Flippable Flashcard */}
          <div
            onClick={() => setFlippedDeck((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlippedDeck((f) => !f);
              }
            }}
            aria-label="Lật thẻ từ vựng"
            className="perspective-1000 w-full cursor-pointer select-none"
          >
            <div
              className={`relative w-full min-h-[340px] sm:min-h-[360px] transition-transform duration-500 transform-style-3d ${
                flippedDeck ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT SIDE */}
              <div className="absolute inset-0 backface-hidden bg-white rounded-3xl border-2 border-sky-200 shadow-md p-6 sm:p-8 flex flex-col items-center justify-between text-center">
                <div className="w-full flex items-center justify-between">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide bg-sky-100 text-sky-800">
                    Mặt trước • Tiếng Anh
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                    <RotateCw size={14} /> Lật thẻ
                  </span>
                </div>

                <div className="my-4 space-y-3">
                  <div className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight break-words">
                    {currentCard.word}
                  </div>
                  <div className="inline-block px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 text-lg sm:text-xl font-bold font-mono">
                    {currentCard.ipa}
                  </div>
                </div>

                <div className="w-full flex flex-col items-center gap-3">
                  <AudioButtons
                    text={currentCard.ttsWord}
                    idPrefix={`deck-word-${unit.id}-${currentIndex}`}
                    size="lg"
                    normalLabel="Nghe chuẩn 1.0x"
                    slowLabel="Nghe chậm 0.7x"
                    className="justify-center"
                  />
                  <p className="text-sm font-bold text-sky-600">
                    👆 Chạm khoảng trống để xem nghĩa tiếng Việt & câu ví dụ
                  </p>
                </div>
              </div>

              {/* BACK SIDE */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl border-2 border-emerald-300 shadow-md p-6 sm:p-8 flex flex-col items-center justify-between text-center">
                <div className="w-full flex items-center justify-between">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide bg-emerald-200 text-emerald-900">
                    Mặt sau • Nghĩa & Ví dụ
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <RotateCw size={14} /> Lật lại
                  </span>
                </div>

                <div className="my-3 space-y-4 w-full">
                  <div>
                    <div className="text-sm font-bold text-slate-500 mb-1">
                      {currentCard.word} <span className="font-mono">{currentCard.ipa}</span>
                    </div>
                    <div className="text-2xl sm:text-4xl font-black text-emerald-900">
                      {currentCard.meaning}
                    </div>
                  </div>

                  <div className="bg-white/90 rounded-2xl p-4 border border-emerald-200 shadow-xs space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                      Câu ví dụ chuẩn SGK
                    </div>
                    <div className="text-lg sm:text-2xl font-extrabold text-slate-800">
                      “{currentCard.example}”
                    </div>
                    <AudioButtons
                      text={currentCard.example}
                      idPrefix={`deck-ex-${unit.id}-${currentIndex}`}
                      size="md"
                      normalLabel="Nghe câu 1.0x"
                      slowLabel="Chậm 0.7x"
                      className="justify-center"
                    />
                  </div>
                </div>

                <p className="text-sm font-bold text-emerald-700">
                  👆 Chạm vào thẻ để quay lại mặt tiếng Anh
                </p>
              </div>
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goToCard(currentIndex - 1)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 font-extrabold text-base sm:text-lg shadow-xs cursor-pointer active:scale-95 transition-all"
            >
              <ChevronLeft size={22} />
              <span>Thẻ trước</span>
            </button>
            <button
              type="button"
              onClick={() => goToCard(currentIndex + 1)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-base sm:text-lg shadow-sm cursor-pointer active:scale-95 transition-all"
            >
              <span>Thẻ tiếp theo</span>
              <ChevronRight size={22} />
            </button>
          </div>

          {/* Quick word pill jumper */}
          <div className="flex flex-wrap gap-2 justify-center pt-1">
            {cards.map((c, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToCard(idx)}
                className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  idx === currentIndex
                    ? 'bg-sky-600 text-white shadow-xs scale-105'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
                }`}
              >
                {idx + 1}. {c.word}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* GRID MODE: All flashcards visible & flippable individually */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((card, idx) => {
            const isFlipped = !!flippedGrid[idx];
            return (
              <div
                key={idx}
                onClick={() => toggleGridCard(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleGridCard(idx);
                  }
                }}
                className={`rounded-3xl p-5 border-2 shadow-xs cursor-pointer transition-all ${
                  isFlipped
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-white border-sky-100 hover:border-sky-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-sky-100 text-sky-800 text-xs font-black">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-400 inline-flex items-center gap-1">
                    <RotateCw size={13} />
                    {isFlipped ? 'Lật lại' : 'Xem nghĩa'}
                  </span>
                </div>

                {!isFlipped ? (
                  <div className="space-y-3">
                    <div>
                      <div className="text-2xl font-black text-slate-900">{card.word}</div>
                      <div className="text-base font-mono font-bold text-slate-500 mt-0.5">
                        {card.ipa}
                      </div>
                    </div>
                    <AudioButtons
                      text={card.ttsWord}
                      idPrefix={`grid-word-${unit.id}-${idx}`}
                      size="sm"
                      normalLabel="1.0x"
                      slowLabel="0.7x"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm font-bold text-emerald-700">{card.word}</div>
                      <div className="text-xl font-black text-emerald-950">{card.meaning}</div>
                    </div>
                    <div className="bg-white/90 rounded-2xl p-3 border border-emerald-200 space-y-2">
                      <div className="text-base font-bold text-slate-800">“{card.example}”</div>
                      <AudioButtons
                        text={card.example}
                        idPrefix={`grid-ex-${unit.id}-${idx}`}
                        size="sm"
                        normalLabel="Câu 1.0x"
                        slowLabel="0.7x"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
