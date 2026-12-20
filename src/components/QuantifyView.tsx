import React, { useState } from 'react';

interface QuantifyViewProps {
  lang?: 'ar' | 'en';
  balance?: number;
  vipLevel?: string;
  onCompleteTask?: (reward: number) => void;
}

export const QuantifyView: React.FC<QuantifyViewProps> = ({
  lang = 'ar',
  balance = 0,
  vipLevel = 'VIP 0',
  onCompleteTask,
}) => {
  const isAr = lang === 'ar';
  const [running, setRunning] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [lastReward, setLastReward] = useState<number | null>(null);

  const handleRunQuantify = () => {
    if (running) return;
    setRunning(true);
    const reward = 0.1;

    setTimeout(() => {
      setCompletedCount((prev) => prev + 1);
      setLastReward(reward);
      onCompleteTask?.(reward);
      setRunning(false);
    }, 900);
  };

  return (
    <section
      dir={isAr ? 'rtl' : 'ltr'}
      className="space-y-5 rounded-2xl border border-amber-500/30 bg-zinc-950 p-5 text-zinc-100"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-amber-400">
            {isAr ? 'وحدة العمليات الكمية' : 'Quantification Module'}
          </p>
          <h2 className="text-xl font-bold text-white">
            {isAr ? 'تنفيذ المهام (Quantify)' : 'Quantify Tasks'}
          </h2>
        </div>
        <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
          {vipLevel}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
          <p className="text-xs text-zinc-400">
            {isAr ? 'الرصيد الظاهر' : 'Displayed Balance'}
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-400">
            {Number(balance).toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
          <p className="text-xs text-zinc-400">
            {isAr ? 'المهام المنفذة في الجلسة' : 'Completed This Session'}
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">
            {completedCount}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleRunQuantify}
        disabled={running}
        className="w-full rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-400 disabled:opacity-60"
      >
        {running
          ? isAr
            ? 'جاري التنفيذ...'
            : 'Processing...'
          : isAr
            ? 'بدء مهمة Quantify'
            : 'Start Quantify Task'}
      </button>

      {lastReward !== null && (
        <p className="text-xs text-emerald-300">
          {isAr
            ? `تم تسجيل نتيجة الجلسة التجريبية (+${lastReward.toFixed(2)}).`
            : `Demo session result recorded (+${lastReward.toFixed(2)}).`}
        </p>
      )}
    </section>
  );
};

export default QuantifyView;
