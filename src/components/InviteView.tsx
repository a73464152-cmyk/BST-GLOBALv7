import React, { useState } from 'react';

interface InviteViewProps {
  lang?: 'ar' | 'en';
  inviteCode?: string;
  inviteUrl?: string;
  teamCount?: number;
  commissionSummary?: string;
}

export const InviteView: React.FC<InviteViewProps> = ({
  lang = 'ar',
  inviteCode = 'BST-INVITE',
  inviteUrl = '',
  teamCount = 0,
  commissionSummary = '15% (12% + 2% + 1%)',
}) => {
  const isAr = lang === 'ar';
  const [copied, setCopied] = useState<'code' | 'url' | null>(null);

  const resolvedUrl =
    inviteUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(inviteCode)}`
      : `?ref=${inviteCode}`);

  const copyValue = async (type: 'code' | 'url', value: string) => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  return (
    <section
      dir={isAr ? 'rtl' : 'ltr'}
      className="space-y-5 rounded-2xl border border-amber-500/30 bg-zinc-950 p-5 text-zinc-100"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-amber-400">
            {isAr ? 'نظام الإحالات' : 'Referral Program'}
          </p>
          <h2 className="text-xl font-bold text-white">
            {isAr ? 'دعوة الأصدقاء' : 'Invite Friends'}
          </h2>
        </div>
        <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
          {commissionSummary}
        </span>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
        <p className="text-xs text-zinc-400">
          {isAr ? 'عدد أعضاء الفريق' : 'Team Members'}
        </p>
        <p className="mt-1 text-2xl font-bold text-amber-400">{teamCount}</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900 p-3">
          <div className="min-w-0">
            <p className="text-[11px] text-zinc-400">
              {isAr ? 'رمز الدعوة' : 'Invite Code'}
            </p>
            <p className="truncate font-mono text-sm font-semibold text-white">
              {inviteCode}
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyValue('code', inviteCode)}
            className="shrink-0 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-black hover:bg-amber-400"
          >
            {copied === 'code'
              ? isAr ? 'تم النسخ' : 'Copied'
              : isAr ? 'نسخ الرمز' : 'Copy Code'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900 p-3">
          <div className="min-w-0">
            <p className="text-[11px] text-zinc-400">
              {isAr ? 'رابط الدعوة' : 'Invite Link'}
            </p>
            <p className="truncate text-xs text-zinc-200">{resolvedUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => copyValue('url', resolvedUrl)}
            className="shrink-0 rounded-lg border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            {copied === 'url'
              ? isAr ? 'تم النسخ' : 'Copied'
              : isAr ? 'نسخ الرابط' : 'Copy Link'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default InviteView;
