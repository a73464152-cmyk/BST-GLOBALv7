import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft, ArrowUpRight, Bell, Check, ChevronLeft, ChevronRight,
  Clock, Copy, Crown, Download, FileText, Gift, Globe, Headphones,
  Home, Layers, LogOut, Megaphone, Receipt, RefreshCw, Shield,
  Sparkles, Upload, User, Users, Wallet, X,
} from 'lucide-react';
import type { Lang } from '../data/translations';
import {
  DASHBOARD_COPY, SAMPLE_WITHDRAWALS, type DashboardTab, type ModalKind,
} from '../data/dashboardData';
import { VIP_PACKAGES, formatCurrency } from '../data/vipPackages';
import {
  buildInviteShareUrl, depositToAccount, getAccountById, getTeamStats,
  purchaseVipPackage, withdrawFromAccount, type StoredAccount,
} from '../utils/referralStore';
import { BrandMark } from './BrandMark';

interface DashboardViewProps {
  lang: Lang;
  session: StoredAccount;
  onAccountUpdated: (next: StoredAccount) => void;
  onToggleLang: () => void;
  onOpenSupport: () => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
  onSignOut: () => void;
}

function formatRemainingTime(expiresAtIso: string, nowMs: number, lang: Lang): string {
  const diff = Math.max(0, new Date(expiresAtIso).getTime() - nowMs);
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return lang === 'ar' ? `${days}ي ${hours}س` : `${days}d ${hours}h`;
}

export function DashboardView({
  lang, session, onAccountUpdated, onToggleLang, onOpenSupport, onOpenLegal, onSignOut,
}: DashboardViewProps) {
  const copy = DASHBOARD_COPY[lang];
  const isRtl = lang === 'ar';

  const [tab, setTab] = useState<DashboardTab>('home');
  const [bannerIndex, setBannerIndex] = useState(0);
  const [activeModal, setActiveModal] = useState<ModalKind>(null);
  const [copiedKey, setCopiedKey] = useState<'code' | 'link' | null>(null);
  const [teamTierFilter, setTeamTierFilter] = useState<0 | 1 | 2 | 3>(0);
  const [walletNotice, setWalletNotice] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('500');
  const [depositMethod, setDepositMethod] = useState<'BaridiMob' | 'CCP' | 'USDT (TRC20)'>('BaridiMob');
  const [depositTxRef, setDepositTxRef] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('100');
  const [withdrawMethod, setWithdrawMethod] = useState<'BaridiMob' | 'CCP' | 'USDT (TRC20)'>('BaridiMob');
  const [withdrawDest, setWithdrawDest] = useState('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installNotice, setInstallNotice] = useState<string | null>(null);
  const receiptInputRef = useRef<HTMLInputElement | null>(null);

  const banners = copy.banners;
  const activeBanner = banners[bannerIndex % banners.length];
  const inviteShareUrl = useMemo(() => buildInviteShareUrl(session.inviteCode), [session.inviteCode]);
  const teamStats = useMemo(() => getTeamStats(session), [session]);
  const filteredTeam = useMemo(
    () => (teamTierFilter === 0 ? session.teamMembers : session.teamMembers.filter((m) => m.tier === teamTierFilter)),
    [session.teamMembers, teamTierFilter],
  );

  const activeSub = session.activeSubscription;
  const hasActiveVip = activeSub && activeSub.status === 'active' && session.vipLevel > 0;
  const currentVipCode = hasActiveVip ? activeSub.code : 'VIP0';

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const handleCopy = async (value: string, key: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const openWalletModal = (kind: 'deposit' | 'withdraw') => {
    setWalletNotice(null);
    setWalletError(null);
    setActiveModal(kind);
  };

  const handleReceiptSelected = (file: File | undefined) => {
    if (file) setReceiptFileName(file.name);
  };

  const handleDepositSubmit = (amountToAdd: number) => {
    setWalletError(null);
    setWalletNotice(null);
    const trimmedRef = depositTxRef.trim();
    if (!trimmedRef && !receiptFileName) {
      setWalletError(
        lang === 'ar'
          ? 'يرجى إدخال رقم العملية/المرجع أو إرفاق صورة وصل التحويل.'
          : 'Please enter a transaction reference or attach a transfer receipt.',
      );
      return;
    }
    const isManualReceipt = Boolean(receiptFileName);
    const updated = depositToAccount(session.id, amountToAdd, {
      method: depositMethod,
      txRef: trimmedRef || undefined,
      receiptName: receiptFileName || undefined,
      status: isManualReceipt ? 'pending' : 'completed',
    });
    if (updated) {
      onAccountUpdated(updated);
      setDepositTxRef('');
      setReceiptFileName('');
      setWalletNotice(
        isManualReceipt
          ? lang === 'ar'
            ? `تم تسجيل طلب شحن ${formatCurrency(amountToAdd, lang)} عبر ${depositMethod} وبانتظار مراجعة الوصل.`
            : `Submitted ${formatCurrency(amountToAdd, lang)} via ${depositMethod} — receipt pending review.`
          : lang === 'ar'
            ? `تمت إضافة ${formatCurrency(amountToAdd, lang)} إلى رصيدك.`
            : `Added ${formatCurrency(amountToAdd, lang)} to your balance.`,
      );
    }
  };

  const handleWithdrawSubmit = () => {
    setWalletError(null);
    setWalletNotice(null);
    const amount = Number(withdrawAmount);
    const trimmedDest = withdrawDest.trim();
    if (!trimmedDest) {
      setWalletError(
        lang === 'ar'
          ? 'يرجى إدخال رقم الحساب أو عنوان المحفظة للاستلام.'
          : 'Please enter a receiving account or wallet address.',
      );
      return;
    }
    const result = withdrawFromAccount(session.id, amount, {
      method: withdrawMethod,
      destination: trimmedDest,
    });
    if (!result.ok) {
      setWalletError(
        result.error === 'insufficient'
          ? lang === 'ar' ? 'الرصيد المتاح غير كافٍ لإتمام طلب السحب.' : 'Insufficient available balance.'
          : lang === 'ar' ? 'يرجى إدخال مبلغ صحيح أكبر من 0.' : 'Enter a valid amount greater than 0.',
      );
      return;
    }
    onAccountUpdated(result.account);
    setWithdrawDest('');
    setWalletNotice(
      lang === 'ar'
        ? `تم تسجيل طلب سحب ${formatCurrency(amount, lang)} عبر ${withdrawMethod} (قيد المراجعة).`
        : `Withdrawal request for ${formatCurrency(amount, lang)} via ${withdrawMethod} submitted.`,
    );
  };

  const handlePurchaseVip = (level: number) => {
    setWalletError(null);
    setWalletNotice(null);
    const result = purchaseVipPackage(session.id, level);
    if (!result.ok) {
      setWalletError(
        lang === 'ar'
          ? 'رصيدك الحالي غير كافٍ لتفعيل هذه الباقة. يمكنك شحن الحساب أولاً.'
          : 'Insufficient balance for this package. Please recharge first.',
      );
      setActiveModal('deposit');
      return;
    }
    onAccountUpdated(result.account);
    setWalletNotice(
      lang === 'ar'
        ? `تم تفعيل باقة VIP${level} لمدة 30 يوماً بمعدل ربح يومي 10%.`
        : `VIP${level} activated for 30 days at 10% daily profit.`,
    );
  };

  const handleRefreshBalance = () => {
    const fresh = getAccountById(session.id);
    if (fresh) {
      onAccountUpdated(fresh);
      setNowMs(Date.now());
    }
  };

  const handleInstallAppClick = async () => {
    setInstallNotice(null);
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
        setInstallNotice(lang === 'ar' ? 'تم بدء تثبيت التطبيق.' : 'Installation started.');
      }
      return;
    }
    setActiveModal('app');
  };

  const withdrawalStream = useMemo(() => [...SAMPLE_WITHDRAWALS, ...SAMPLE_WITHDRAWALS], []);
  const modalContent = activeModal ? copy.modals[activeModal] : null;
    return (
    <div className="bst-ambient-bg min-h-svh pb-24 text-[#F5F1E6]">
      <div className="mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6">
        <header className="mb-3 flex items-center justify-between gap-3">
          <BrandMark size="sm" orientation="inline" />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstallAppClick}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#151410] px-3.5 text-xs font-bold text-[#F0D788] ring-1 ring-[#D4AF37]/40 transition-colors hover:bg-[#221D12]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{copy.appButton}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('notifications')}
              aria-label={copy.modals.notifications.title}
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#141418] text-[#E6C96D] ring-1 ring-white/10 transition-colors hover:ring-[#D4AF37]/50"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute end-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F0D788]" />
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#141418] px-3 text-xs font-semibold text-[#F0D788] ring-1 ring-[#D4AF37]/35 transition-colors hover:bg-[#1E1A11]"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'AR'}</span>
            </button>
          </div>
        </header>

        {installNotice && (
          <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#19150B] px-4 py-2.5 text-xs text-[#F0D788] ring-1 ring-[#D4AF37]/35">
            <span>{installNotice}</span>
            <button
              type="button"
              onClick={() => setInstallNotice(null)}
              className="cursor-pointer text-[#9F9A8E] hover:text-[#F5F1E6]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {tab === 'home' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#121216]/95 px-3.5 py-2.5 ring-1 ring-[#D4AF37]/25">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/15 text-[#F0D788]">
                <Megaphone className="h-3.5 w-3.5" />
              </span>
              <span className="shrink-0 text-xs font-bold text-[#F0D788]">{copy.noticeLabel}:</span>
              <div className="bst-marquee relative flex-1 overflow-hidden">
                <div
                  className={`inline-block whitespace-nowrap text-xs text-[#D8D2C5] ${
                    isRtl ? 'bst-marquee-track-rtl' : 'bst-marquee-track-ltr'
                  }`}
                >
                  {copy.noticeText}
                </div>
              </div>
            </div>

            <section className="relative overflow-hidden rounded-3xl bg-[#111115] ring-1 ring-[#D4AF37]/30 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.9)]">
              <div className="relative h-48 w-full sm:h-60">
                <img
                  src={activeBanner.image}
                  alt={activeBanner.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/55 to-transparent" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-4 sm:p-6">
                  <span className="mb-1 inline-flex w-fit items-center rounded-full bg-[#D4AF37]/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F0D788] ring-1 ring-[#D4AF37]/40">
                    {activeBanner.kicker}
                  </span>
                  <h2 className="text-lg font-bold text-[#F5F1E6] sm:text-2xl">{activeBanner.title}</h2>
                  <p className="mt-0.5 text-xs text-[#D4CEC0] sm:text-sm">{activeBanner.subtitle}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {activeBanner.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-[#F0D788] ring-1 ring-[#D4AF37]/30 backdrop-blur-sm"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBannerIndex((prev) => (prev - 1 + banners.length) % banners.length)}
                  aria-label="Previous banner"
                  className="absolute start-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-[#F0D788] ring-1 ring-white/15 backdrop-blur-sm hover:bg-black/80"
                >
                  {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setBannerIndex((prev) => (prev + 1) % banners.length)}
                  aria-label="Next banner"
                  className="absolute end-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-[#F0D788] ring-1 ring-white/15 backdrop-blur-sm hover:bg-black/80"
                >
                  {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex items-center justify-center gap-1.5 bg-[#0D0D11] py-2.5">
                {banners.map((b, idx) => (
                  <button
                    key={b.title}
                    type="button"
                    onClick={() => setBannerIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-1.5 cursor-pointer rounded-full transition-all ${
                      idx === bannerIndex % banners.length ? 'w-6 bg-[#D4AF37]' : 'w-1.5 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </section>

            <section className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {[
                { key: 'deposit' as const, label: copy.actions.deposit, icon: ArrowDownLeft },
                { key: 'withdraw' as const, label: copy.actions.withdraw, icon: ArrowUpRight },
                { key: 'agents' as const, label: copy.actions.agents, icon: Crown },
                { key: 'team' as const, label: copy.actions.team, icon: Users },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (key === 'team') setTab('invite');
                    else if (key === 'deposit' || key === 'withdraw') openWalletModal(key);
                    else setActiveModal(key);
                  }}
                  className="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-[#121216] px-2 py-3.5 ring-1 ring-[#D4AF37]/20 transition-all hover:-translate-y-0.5 hover:bg-[#191711] hover:ring-[#D4AF37]/55"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D4AF37]/12 text-[#F0D788] ring-1 ring-[#D4AF37]/35 transition-colors group-hover:bg-[#D4AF37] group-hover:text-[#0B0A07]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-center text-[11px] font-bold text-[#EFECE3] sm:text-xs">{label}</span>
                </button>
              ))}
            </section>

            <section className="bst-balance-card relative overflow-hidden rounded-3xl p-5 ring-1 ring-[#D4AF37]/35 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#F0D788] ring-1 ring-[#D4AF37]/40">
                      <Wallet className="h-3 w-3" />
                      {currentVipCode}
                    </span>
                    <span className="text-xs text-[#B5AFA2]">{session.identifier}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5">
                    <p className="text-2xl font-bold tabular-nums text-[#F5F1E6] sm:text-3xl">
                      {formatCurrency(session.balance, lang)}
                    </p>
                    <button
                      type="button"
                      onClick={handleRefreshBalance}
                      aria-label="Refresh balance"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-white/5 text-[#E6C96D] ring-1 ring-white/10 transition-colors hover:bg-white/10"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {hasActiveVip && activeSub && (
                    <p className="mt-1.5 text-xs text-[#C8C2B4]">
                      {lang === 'ar'
                        ? `الربح اليومي: ${formatCurrency(activeSub.dailyProfit, lang)} · المتبقي: ${formatRemainingTime(activeSub.expiresAt, nowMs, lang)}`
                        : `Daily profit: ${formatCurrency(activeSub.dailyProfit, lang)} · Remaining: ${formatRemainingTime(activeSub.expiresAt, nowMs, lang)}`}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openWalletModal('deposit')}
                    className="bst-gold-btn h-10 cursor-pointer rounded-xl px-4 text-xs font-bold"
                  >
                    {copy.actions.deposit}
                  </button>
                  <button
                    type="button"
                    onClick={() => openWalletModal('withdraw')}
                    className="h-10 cursor-pointer rounded-xl bg-[#18181D] px-4 text-xs font-bold text-[#F0D788] ring-1 ring-[#D4AF37]/40 hover:bg-[#222018]"
                  >
                    {copy.actions.withdraw}
                  </button>
                </div>
              </div>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-sm font-bold text-[#F5F1E6]">{copy.servicesHeading}</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setActiveModal('activity')}
                  className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#121216] p-4 text-start ring-1 ring-white/[0.07] transition-colors hover:ring-[#D4AF37]/45"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#F0D788]">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#F5F1E6]">{copy.activityTitle}</p>
                      <p className="text-xs text-[#9F9A8E]">{copy.activityDesc}</p>
                    </div>
                  </div>
                  {isRtl ? <ChevronLeft className="h-4 w-4 text-[#9F9A8E]" /> : <ChevronRight className="h-4 w-4 text-[#9F9A8E]" />}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('invite')}
                  className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#121216] p-4 text-start ring-1 ring-white/[0.07] transition-colors hover:ring-[#D4AF37]/45"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#F0D788]">
                      <Gift className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#F5F1E6]">{copy.inviteTitle}</p>
                      <p className="text-xs text-[#9F9A8E]">{copy.inviteDesc}</p>
                    </div>
                  </div>
                  {isRtl ? <ChevronLeft className="h-4 w-4 text-[#9F9A8E]" /> : <ChevronRight className="h-4 w-4 text-[#9F9A8E]" />}
                </button>
              </div>
            </section>

            <section className="overflow-hidden rounded-3xl bg-[#121216] p-4 ring-1 ring-white/[0.07] sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#F5F1E6]">{copy.withdrawalHeading}</h3>
                <span className="rounded-full bg-[#D4AF37]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#F0D788]">
                  {copy.completedLabel}
                </span>
              </div>
              <div className="max-h-60 overflow-hidden">
                <div className="space-y-2">
                  {withdrawalStream.slice(0, 6).map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="flex items-center justify-between rounded-2xl bg-[#0C0C10] px-3.5 py-2.5 ring-1 ring-white/[0.04]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37]/15 text-xs font-bold text-[#F0D788]">
                          {item.initial}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[#F5F1E6]">{item.account}</p>
                          <p className="text-[10px] text-[#8E897E]">
                            {item.vipCode} · {item.payoutType === 'total30' ? '30D' : 'Daily'}
                          </p>
                        </div>
                      </div>
                      <div className="text-end">
                        <p className="text-xs font-bold tabular-nums text-[#F0D788]">
                          {item.amount} {item.currency}
                        </p>
                        <p className="text-[10px] text-emerald-400">{copy.completedLabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === 'quantify' && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#121216] p-5 ring-1 ring-[#D4AF37]/30">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#F5F1E6]">{copy.quantifyTitle}</h2>
                  <p className="mt-1 text-xs text-[#A8A397]">{copy.quantifySub}</p>
                </div>
                <div className="rounded-2xl bg-[#0B0B0E] px-4 py-2.5 text-end ring-1 ring-[#D4AF37]/35">
                  <p className="text-[10px] text-[#9F9A8E]">
                    {lang === 'ar' ? 'الرصيد المتاح' : 'Available Balance'}
                  </p>
                  <p className="text-base font-bold tabular-nums text-[#F0D788]">
                    {formatCurrency(session.balance, lang)}
                  </p>
                </div>
              </div>
              {walletNotice && (
                <div className="mt-3 rounded-xl bg-[#1A160B] px-4 py-2.5 text-xs text-[#F0D788] ring-1 ring-[#D4AF37]/40">
                  {walletNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {VIP_PACKAGES.map((pkg) => {
                const isCurrent = hasActiveVip && activeSub?.level === pkg.level;
                return (
                  <div
                    key={pkg.code}
                    className={`relative flex flex-col justify-between rounded-3xl bg-[#121216] p-4 ring-1 ${
                      isCurrent ? 'ring-[#F0D788]' : 'ring-[#D4AF37]/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-xs font-bold text-[#F0D788]">
                          <Crown className="h-3.5 w-3.5" />
                          {pkg.code}
                        </span>
                        {isCurrent && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            {lang === 'ar' ? 'نشط' : 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-2xl font-bold tabular-nums text-[#F5F1E6]">
                        {formatCurrency(pkg.price, lang)}
                      </p>
                      <ul className="mt-3 space-y-1.5 text-xs text-[#C8C2B4]">
                        <li>{lang === 'ar' ? `الربح اليومي: ${formatCurrency(pkg.dailyProfit, lang)} (${pkg.dailyRatePercent}%)` : `Daily: ${formatCurrency(pkg.dailyProfit, lang)} (${pkg.dailyRatePercent}%)`}</li>
                        <li>{lang === 'ar' ? `المدة: ${pkg.durationDays} يوماً` : `Duration: ${pkg.durationDays} days`}</li>
                        <li>{lang === 'ar' ? `الإجمالي المتوقع: ${formatCurrency(pkg.totalProfit, lang)}` : `Total est.: ${formatCurrency(pkg.totalProfit, lang)}`}</li>
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePurchaseVip(pkg.level)}
                      className="bst-gold-btn mt-4 h-10 w-full cursor-pointer rounded-xl text-xs font-bold"
                    >
                      {lang === 'ar' ? `تفعيل ${pkg.code}` : `Activate ${pkg.code}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'invite' && (
          <div className="space-y-4">
            <section className="rounded-3xl bg-[#121216] p-5 ring-1 ring-[#D4AF37]/30 sm:p-6">
              <h2 className="text-xl font-bold text-[#F5F1E6]">{copy.inviteHeading}</h2>
              <p className="mt-1 text-xs text-[#A8A397]">{copy.inviteSub}</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#0B0B0E] p-3.5 ring-1 ring-white/10">
                  <p className="text-[11px] text-[#9F9A8E]">{copy.inviteCodeLabel}</p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-bold text-[#F0D788]">{session.inviteCode}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(session.inviteCode, 'code')}
                      className="flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#D4AF37]/15 px-3 text-xs font-bold text-[#F0D788]"
                    >
                      {copiedKey === 'code' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedKey === 'code' ? copy.copiedLabel : copy.copyButton}</span>
                    </button>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#0B0B0E] p-3.5 ring-1 ring-white/10">
                  <p className="text-[11px] text-[#9F9A8E]">{copy.inviteLinkLabel}</p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-[#EFECE3]">{inviteShareUrl}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(inviteShareUrl, 'link')}
                      className="flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#D4AF37]/15 px-3 text-xs font-bold text-[#F0D788]"
                    >
                      {copiedKey === 'link' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedKey === 'link' ? copy.copiedLabel : copy.copyButton}</span>
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#0B0B0E] p-3 text-center ring-1 ring-white/[0.06]">
                  <p className="text-[11px] text-[#9F9A8E]">{copy.teamSummary[0].label}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#F5F1E6]">{teamStats.totalCount}</p>
                </div>
                <div className="rounded-2xl bg-[#0B0B0E] p-3 text-center ring-1 ring-white/[0.06]">
                  <p className="text-[11px] text-[#9F9A8E]">{copy.teamSummary[1].label}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#F5F1E6]">{teamStats.tier1Count}</p>
                </div>
                <div className="rounded-2xl bg-[#0B0B0E] p-3 text-center ring-1 ring-white/[0.06]">
                  <p className="text-[11px] text-[#9F9A8E]">{copy.teamSummary[2].label}</p>
                  <p className="mt-1 text-sm font-bold tabular-nums text-[#F0D788]">
                    {formatCurrency(teamStats.totalCommission, lang)}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-3xl bg-[#121216] p-5 ring-1 ring-white/[0.07]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#F5F1E6]">
                  {lang === 'ar' ? 'أعضاء الفريق (15%: 12% + 2% + 1%)' : 'Team Members (15%: 12% + 2% + 1%)'}
                </h3>
                <div className="flex gap-1.5">
                  {[
                    { value: 0 as const, label: lang === 'ar' ? 'الكل' : 'All' },
                    { value: 1 as const, label: 'T1 (12%)' },
                    { value: 2 as const, label: 'T2 (2%)' },
                    { value: 3 as const, label: 'T3 (1%)' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTeamTierFilter(item.value)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        teamTierFilter === item.value ? 'bg-[#D4AF37] text-[#0B0A07]' : 'bg-[#0B0B0E] text-[#A8A397]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              {filteredTeam.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#8E897E]">
                  {lang === 'ar' ? 'لا يوجد أعضاء في هذا المستوى بعد.' : 'No team members in this tier yet.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredTeam.map((member) => (
                    <div
                      key={`${member.id}-${member.tier}`}
                      className="flex items-center justify-between rounded-2xl bg-[#0B0B0E] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#F5F1E6]">{member.identifier}</p>
                        <p className="text-[11px] text-[#9F9A8E]">Tier {member.tier} · VIP{member.activeVip}</p>
                      </div>
                      <p className="font-bold tabular-nums text-[#F0D788]">
                        +{formatCurrency(member.totalCommissionEarned, lang)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === 'me' && (
          <div className="space-y-4">
            <section className="bst-balance-card rounded-3xl p-5 ring-1 ring-[#D4AF37]/35">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#C8C2B4]">{copy.profileTitle}</p>
                  <h2 className="mt-1 text-lg font-bold text-[#F5F1E6]">{session.identifier}</h2>
                  <p className="mt-1 text-xs text-[#F0D788]">
                    {currentVipCode} · {formatCurrency(session.balance, lang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-red-950/60 px-4 text-xs font-bold text-red-200 ring-1 ring-red-500/35 hover:bg-red-900/60"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{copy.profileSignOut}</span>
                </button>
              </div>
            </section>

            <section className="divide-y divide-white/[0.06] overflow-hidden rounded-3xl bg-[#121216] ring-1 ring-white/[0.07]">
              <button
                type="button"
                onClick={onOpenSupport}
                className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-start text-sm hover:bg-white/[0.02]"
              >
                <span className="flex items-center gap-3">
                  <Headphones className="h-4 w-4 text-[#F0D788]" />
                  <span>{copy.profileSupport}</span>
                </span>
                {isRtl ? <ChevronLeft className="h-4 w-4 text-[#9F9A8E]" /> : <ChevronRight className="h-4 w-4 text-[#9F9A8E]" />}
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-start text-sm hover:bg-white/[0.02]"
              >
                <span className="flex items-center gap-3">
                  <Shield className="h-4 w-4 text-[#F0D788]" />
                  <span>{copy.profilePrivacy}</span>
                </span>
                {isRtl ? <ChevronLeft className="h-4 w-4 text-[#9F9A8E]" /> : <ChevronRight className="h-4 w-4 text-[#9F9A8E]" />}
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-start text-sm hover:bg-white/[0.02]"
              >
                <span className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-[#F0D788]" />
                  <span>{copy.profileTerms}</span>
                </span>
                {isRtl ? <ChevronLeft className="h-4 w-4 text-[#9F9A8E]" /> : <ChevronRight className="h-4 w-4 text-[#9F9A8E]" />}
              </button>
            </section>

            <section className="rounded-3xl bg-[#121216] p-5 ring-1 ring-white/[0.07]">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#F5F1E6]">
                <Clock className="h-4 w-4 text-[#F0D788]" />
                <span>{lang === 'ar' ? 'سجل العمليات' : 'Transaction History'}</span>
              </h3>
              {session.transactions.length === 0 ? (
                <p className="text-xs text-[#8E897E]">
                  {lang === 'ar' ? 'لا توجد عمليات مسجلة بعد.' : 'No transactions recorded yet.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {session.transactions.slice(0, 12).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between rounded-2xl bg-[#0B0B0E] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#F5F1E6]">{tx.note}</p>
                        <p className="text-[10px] text-[#8E897E]">
                          {tx.status === 'pending'
                            ? lang === 'ar' ? 'قيد المراجعة' : 'Pending'
                            : lang === 'ar' ? 'مكتمل' : 'Completed'}
                        </p>
                      </div>
                      <p className="font-bold tabular-nums text-[#F0D788]">
                        {formatCurrency(tx.amount, lang)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0C0C10]/95 backdrop-blur-xl"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-4 px-2 py-1.5">
          {[
            { id: 'home' as const, label: copy.tabs.home, icon: Home },
            { id: 'quantify' as const, label: copy.tabs.quantify, icon: Layers },
            { id: 'invite' as const, label: copy.tabs.invite, icon: Users },
            { id: 'me' as const, label: copy.tabs.me, icon: User },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-bold transition-colors ${
                  active ? 'text-[#F0D788]' : 'text-[#8E897E] hover:text-[#D5CFC2]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {activeModal && modalContent && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="relative max-h-[90svh] w-full max-w-md overflow-y-auto rounded-3xl bg-[#111114] p-6 ring-1 ring-[#D4AF37]/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#F5F1E6]">{modalContent.title}</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#9F9A8E] hover:bg-white/5 hover:text-[#F5F1E6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs leading-6 text-[#C8C2B4]">
              {modalContent.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {walletError && (
              <div className="mt-3 rounded-xl bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200 ring-1 ring-red-500/35">
                {walletError}
              </div>
            )}

            {walletNotice && (
              <div className="mt-3 rounded-xl bg-[#1A160B] px-3.5 py-2.5 text-xs text-[#F0D788] ring-1 ring-[#D4AF37]/40">
                {walletNotice}
              </div>
            )}

            {activeModal === 'deposit' && (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['BaridiMob', 'CCP', 'USDT (TRC20)'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDepositMethod(m)}
                      className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold ${
                        depositMethod === m ? 'bg-[#D4AF37] text-[#0B0A07]' : 'bg-[#0B0B0E] text-[#A8A397]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="1"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="h-11 w-full rounded-xl bg-[#0B0B0E] px-3.5 text-sm text-[#F5F1E6] ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
                <input
                  type="text"
                  value={depositTxRef}
                  onChange={(e) => setDepositTxRef(e.target.value)}
                  placeholder={lang === 'ar' ? 'رقم المرجع / العملية' : 'Transaction reference'}
                  className="h-11 w-full rounded-xl bg-[#0B0B0E] px-3.5 text-xs text-[#F5F1E6] ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
                <input
                  ref={receiptInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleReceiptSelected(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => receiptInputRef.current?.click()}
                  className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#18181D] text-xs font-semibold text-[#F0D788] ring-1 ring-[#D4AF37]/30"
                >
                  <Upload className="h-4 w-4" />
                  <span>{receiptFileName || (lang === 'ar' ? 'إرفاق صورة الوصل' : 'Upload receipt image')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDepositSubmit(Number(depositAmount))}
                  className="bst-gold-btn h-11 w-full cursor-pointer rounded-xl text-sm font-bold"
                >
                  {lang === 'ar' ? 'تأكيد الإيداع' : 'Confirm Deposit'}
                </button>
              </div>
            )}

            {activeModal === 'withdraw' && (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['BaridiMob', 'CCP', 'USDT (TRC20)'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setWithdrawMethod(m)}
                      className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold ${
                        withdrawMethod === m ? 'bg-[#D4AF37] text-[#0B0A07]' : 'bg-[#0B0B0E] text-[#A8A397]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="1"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="h-11 w-full rounded-xl bg-[#0B0B0E] px-3.5 text-sm text-[#F5F1E6] ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
                <input
                  type="text"
                  value={withdrawDest}
                  onChange={(e) => setWithdrawDest(e.target.value)}
                  placeholder={lang === 'ar' ? 'RIP / CCP أو عنوان المحفظة' : 'RIP / CCP or wallet address'}
                  className="h-11 w-full rounded-xl bg-[#0B0B0E] px-3.5 text-xs text-[#F5F1E6] ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={handleWithdrawSubmit}
                  className="bst-gold-btn h-11 w-full cursor-pointer rounded-xl text-sm font-bold"
                >
                  {lang === 'ar' ? 'إرسال طلب السحب' : 'Submit Withdrawal'}
                </button>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C1C22] px-4 text-xs font-semibold text-[#EFECE3]"
              >
                <Receipt className="h-3.5 w-3.5 text-[#F0D788]" />
                <span>{lang === 'ar' ? 'إغلاق' : 'Close'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
