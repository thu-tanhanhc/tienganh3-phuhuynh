import { useEffect, useState } from 'react';
import { Volume2, Snail, Square } from 'lucide-react';
import { playSequence, playText, subscribeAudioState } from '../lib/audio';

interface AudioButtonsProps {
  text?: string;
  sequence?: string[];
  idPrefix: string;
  size?: 'sm' | 'md' | 'lg';
  normalLabel?: string;
  slowLabel?: string;
  className?: string;
}

export function AudioButtons({
  text,
  sequence,
  idPrefix,
  size = 'md',
  normalLabel = 'Nghe 1.0x',
  slowLabel = 'Chậm 0.7x',
  className = '',
}: AudioButtonsProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeAudioState(setActiveId);
  }, []);

  const normalId = `${idPrefix}::1`;
  const slowId = `${idPrefix}::0.7`;
  const isNormalPlaying = activeId === normalId;
  const isSlowPlaying = activeId === slowId;

  const handlePlay = (e: React.MouseEvent, rate: 1 | 0.7) => {
    e.stopPropagation();
    const id = rate === 1 ? normalId : slowId;
    if (sequence && sequence.length > 0) {
      void playSequence(sequence, rate, id);
    } else if (text) {
      void playText(text, rate, id);
    }
  };

  const sizeStyles =
    size === 'lg'
      ? 'px-4 py-3 text-base sm:text-lg gap-2 rounded-2xl min-h-[48px]'
      : size === 'sm'
      ? 'px-3 py-1.5 text-sm gap-1.5 rounded-xl min-h-[36px]'
      : 'px-3.5 py-2.5 text-sm sm:text-base gap-1.5 rounded-xl min-h-[44px]';

  const iconSize = size === 'lg' ? 20 : size === 'sm' ? 16 : 18;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={(e) => handlePlay(e, 1)}
        aria-label={`Nghe tốc độ chuẩn ${normalLabel}`}
        className={`inline-flex items-center justify-center font-bold transition-all cursor-pointer active:scale-95 shadow-sm ${sizeStyles} ${
          isNormalPlaying
            ? 'bg-sky-600 text-white ring-4 ring-sky-200 animate-pulse'
            : 'bg-sky-500 hover:bg-sky-600 text-white'
        }`}
      >
        {isNormalPlaying ? <Square size={iconSize - 2} className="fill-current" /> : <Volume2 size={iconSize} />}
        <span>{isNormalPlaying ? 'Đang đọc...' : normalLabel}</span>
      </button>

      <button
        type="button"
        onClick={(e) => handlePlay(e, 0.7)}
        aria-label={`Nghe tốc độ chậm ${slowLabel}`}
        className={`inline-flex items-center justify-center font-bold transition-all cursor-pointer active:scale-95 border-2 ${sizeStyles} ${
          isSlowPlaying
            ? 'bg-amber-500 border-amber-500 text-white ring-4 ring-amber-200 animate-pulse'
            : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
        }`}
      >
        {isSlowPlaying ? <Square size={iconSize - 2} className="fill-current" /> : <Snail size={iconSize} />}
        <span>{isSlowPlaying ? 'Đang đọc...' : slowLabel}</span>
      </button>
    </div>
  );
}
