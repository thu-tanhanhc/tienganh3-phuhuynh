import { MessageCircle, Sparkles, Music, Lightbulb } from 'lucide-react';
import type { UnitData } from '../types/curriculum';
import { AudioButtons } from './AudioButtons';

interface PatternsPhonicsTabProps {
  unit: UnitData;
}

export function PatternsPhonicsTab({ unit }: PatternsPhonicsTabProps) {
  return (
    <div className="space-y-6">
      {/* Section 1: Sentence Patterns */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <MessageCircle size={22} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Mẫu câu giao tiếp
            </h2>
            <p className="text-sm font-semibold text-slate-500">
              Bấm nút loa để nghe từng câu hoặc nghe cả đoạn hội thoại
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {unit.sentencePatterns.map((sp, idx) => {
            const dialogueTexts = sp.dialogue.map((d) => d.text);
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border-2 border-sky-100 shadow-xs p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="space-y-1">
                    <div className="text-lg sm:text-xl font-black text-sky-900">
                      {sp.pattern}
                    </div>
                    <div className="text-base font-bold text-slate-600">
                      👉 {sp.meaning}
                    </div>
                  </div>
                  {dialogueTexts.length > 1 && (
                    <AudioButtons
                      sequence={dialogueTexts}
                      idPrefix={`pattern-all-${unit.id}-${idx}`}
                      size="sm"
                      normalLabel="Cả hội thoại"
                      slowLabel="Chậm 0.7x"
                      className="shrink-0"
                    />
                  )}
                </div>

                {/* Chat bubbles */}
                <div className="space-y-3">
                  {sp.dialogue.map((line, lineIdx) => {
                    const isB = line.speaker === 'B';
                    return (
                      <div
                        key={lineIdx}
                        className={`flex flex-col ${isB ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`w-full sm:max-w-[90%] rounded-2xl p-4 space-y-2.5 border ${
                            isB
                              ? 'bg-emerald-50 border-emerald-200 rounded-tr-sm'
                              : 'bg-sky-50 border-sky-200 rounded-tl-sm'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {line.speaker && (
                              <span
                                className={`shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full font-black text-sm text-white ${
                                  isB ? 'bg-emerald-500' : 'bg-sky-500'
                                }`}
                              >
                                {line.speaker}
                              </span>
                            )}
                            <p className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug pt-0.5">
                              {line.text}
                            </p>
                          </div>
                          <div className={line.speaker ? 'pl-10' : ''}>
                            <AudioButtons
                              text={line.text}
                              idPrefix={`pattern-line-${unit.id}-${idx}-${lineIdx}`}
                              size="sm"
                              normalLabel="Nghe 1.0x"
                              slowLabel="Chậm 0.7x"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Phonics */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center">
            <Sparkles size={22} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Luyện phát âm (Phonics)
            </h2>
            <p className="text-sm font-semibold text-slate-500">
              Nghe rõ âm đầu / nguyên âm và đọc to theo mẫu
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {unit.phonics.items.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border-2 border-violet-100 shadow-xs p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="min-w-[56px] h-14 px-3 rounded-2xl bg-violet-600 text-white font-black text-2xl flex items-center justify-center shadow-xs">
                  {item.sound}
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900">{item.word}</div>
                  <div className="text-base font-mono font-bold text-violet-700">{item.ipa}</div>
                </div>
              </div>

              <AudioButtons
                text={item.word}
                idPrefix={`phonics-word-${unit.id}-${idx}`}
                size="sm"
                normalLabel="Nghe từ 1.0x"
                slowLabel="Chậm 0.7x"
              />

              <div className="bg-violet-50/80 rounded-2xl p-3.5 border border-violet-100 space-y-2.5">
                <div className="text-base sm:text-lg font-extrabold text-slate-800">
                  “{item.sentence}”
                </div>
                <AudioButtons
                  text={item.sentence}
                  idPrefix={`phonics-sent-${unit.id}-${idx}`}
                  size="sm"
                  normalLabel="Nghe câu 1.0x"
                  slowLabel="Chậm 0.7x"
                />
              </div>
            </div>
          ))}
        </div>

        {unit.phonics.tip && (
          <div className="bg-amber-50 rounded-3xl border-2 border-amber-200 p-4 sm:p-5 flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0">
              <Lightbulb size={22} />
            </div>
            <div>
              <div className="text-base font-black text-amber-950 mb-1">
                Mẹo phát âm dành cho phụ huynh
              </div>
              <p className="text-base font-semibold text-amber-900 leading-relaxed">
                {unit.phonics.tip}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Section 3: Chant / Song */}
      <section className="bg-gradient-to-br from-rose-50 via-amber-50 to-orange-50 rounded-3xl border-2 border-orange-200 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Music size={22} />
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wide text-orange-700">
                Khởi động vui • Đọc nhịp / Hát theo
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                {unit.chant.title}
              </h3>
            </div>
          </div>

          <AudioButtons
            text={unit.chant.ttsText}
            idPrefix={`chant-${unit.id}`}
            size="md"
            normalLabel="Nghe bài 1.0x"
            slowLabel="Chậm 0.7x"
          />
        </div>

        <div className="bg-white/90 rounded-2xl p-4 sm:p-5 border border-orange-100 space-y-2">
          {unit.chant.lines.map((line, i) => (
            <p
              key={i}
              className="text-base sm:text-lg font-extrabold text-slate-800 leading-relaxed"
            >
              {line}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
