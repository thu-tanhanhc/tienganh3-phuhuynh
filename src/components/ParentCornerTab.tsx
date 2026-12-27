import { useEffect, useState } from 'react';
import { Clock, Copy, Check, Bot, Heart, CheckSquare, Square } from 'lucide-react';
import type { UnitData } from '../types/curriculum';
import { copyToClipboard } from '../lib/clipboard';
import { getParentStepDone, saveParentStepDone } from '../lib/storage';

interface ParentCornerTabProps {
  unit: UnitData;
}

export function ParentCornerTab({ unit }: ParentCornerTabProps) {
  const [copied, setCopied] = useState(false);
  const [doneSteps, setDoneSteps] = useState<Record<number, boolean>>(() =>
    getParentStepDone(unit.id)
  );

  useEffect(() => {
    setDoneSteps(getParentStepDone(unit.id));
  }, [unit.id]);

  const toggleStep = (idx: number) => {
    const updated = { ...doneSteps, [idx]: !doneSteps[idx] };
    setDoneSteps(updated);
    saveParentStepDone(unit.id, updated);
  };

  const handleCopyPrompt = async () => {
    const ok = await copyToClipboard(unit.parentGuide.aiPrompt);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3200);
    }
  };

  const completedCount = Object.values(doneSteps).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Warm reassurance banner for non-English-speaking parents */}
      <div className="bg-gradient-to-r from-rose-50 to-amber-50 rounded-3xl border-2 border-rose-200 p-5 flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Heart size={22} className="fill-current" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            Ba mẹ không cần biết tiếng Anh vẫn kèm con được!
          </h2>
          <p className="text-base font-semibold text-slate-700 leading-relaxed">
            Chỉ cần dành 10 phút mỗi tối, bấm nút loa trên trang web để phát giọng mẫu chuẩn và động viên con đọc to theo nhé.
          </p>
        </div>
      </div>

      {/* 10-minute nightly guide */}
      <section className="bg-white rounded-3xl border-2 border-sky-100 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">
                Lộ trình 10 phút mỗi tối
              </h3>
              <p className="text-sm font-semibold text-slate-500">
                Chạm để đánh dấu các bước đã hoàn thành cùng con
              </p>
            </div>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-extrabold">
            {completedCount}/{unit.parentGuide.steps.length} bước
          </span>
        </div>

        <div className="space-y-3">
          {unit.parentGuide.steps.map((step, idx) => {
            const isDone = !!doneSteps[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleStep(idx)}
                className={`w-full text-left flex items-start gap-3.5 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                  isDone
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-slate-50 hover:bg-sky-50/70 border-slate-200'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckSquare size={24} className="text-emerald-600" />
                  ) : (
                    <Square size={24} className="text-slate-400" />
                  )}
                </div>
                <p
                  className={`text-base sm:text-lg font-bold leading-relaxed ${
                    isDone ? 'text-emerald-950 line-through decoration-emerald-400/70' : 'text-slate-800'
                  }`}
                >
                  {step}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1-Tap Copy Voice AI Prompt */}
      <section className="bg-gradient-to-br from-indigo-50 via-violet-50 to-sky-50 rounded-3xl border-2 border-indigo-200 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Bot size={26} />
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-indigo-700">
              Trợ lý luyện nói tiếng Anh miễn phí
            </div>
            <h3 className="text-xl font-black text-slate-900">
              Mẫu lệnh Voice AI (ChatGPT / Gemini)
            </h3>
          </div>
        </div>

        {/* Prompt preview box */}
        <div className="bg-white rounded-2xl border-2 border-indigo-100 p-4 sm:p-5 text-base sm:text-lg font-bold text-slate-800 leading-relaxed shadow-inner">
          “{unit.parentGuide.aiPrompt}”
        </div>

        {/* Huge 1-tap copy button */}
        <button
          type="button"
          onClick={handleCopyPrompt}
          className={`w-full py-4 px-5 rounded-2xl font-black text-lg sm:text-xl flex items-center justify-center gap-2.5 shadow-md cursor-pointer active:scale-[0.98] transition-all ${
            copied
              ? 'bg-emerald-600 text-white ring-4 ring-emerald-200'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {copied ? (
            <>
              <Check size={24} />
              <span>Đã sao chép! Dán vào ChatGPT / Gemini nhé ✅</span>
            </>
          ) : (
            <>
              <Copy size={24} />
              <span>Sao chép mẫu lệnh AI (1 chạm)</span>
            </>
          )}
        </button>

        {/* Simple 3-step visual how-to for parents */}
        <div className="bg-white/80 rounded-2xl p-4 border border-indigo-100 space-y-2">
          <div className="text-sm font-black text-indigo-900 uppercase tracking-wide">
            Cách dùng cực dễ cho ba mẹ:
          </div>
          <ol className="space-y-1.5 text-sm sm:text-base font-bold text-slate-700 list-decimal list-inside">
            <li>Bấm nút <span className="text-indigo-700">“Sao chép mẫu lệnh AI”</span> ở trên.</li>
            <li>Mở ứng dụng <strong>Gemini</strong> hoặc <strong>ChatGPT</strong> trên điện thoại rồi dán vào khung chat.</li>
            <li>Bấm nút <strong>Micro / Chế độ thoại (Voice Mode)</strong> để con trò chuyện tiếng Anh 5–10 phút!</li>
          </ol>
        </div>
      </section>
    </div>
  );
}
