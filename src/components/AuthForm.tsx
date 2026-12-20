import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  COUNTRY_CODES,
  TRANSLATIONS,
  type AuthMethod,
  type AuthMode,
  type Lang,
} from '../data/translations';
import {
  parseInviteCodeFromUrl,
  upsertAccountOnAuth,
  type StoredAccount,
} from '../utils/referralStore';

export type AuthSession = StoredAccount;

interface AuthFormProps {
  lang: Lang;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
  onAuthenticated: (session: AuthSession) => void;
}

export function AuthForm({
  lang,
  mode,
  onModeChange,
  onOpenLegal,
  onAuthenticated,
}: AuthFormProps) {
  const t = TRANSLATIONS[lang];
  const isRegister = mode === 'register';

  const [method, setMethod] = useState<AuthMethod>('email');
  const [countryCode, setCountryCode] = useState<string>(COUNTRY_CODES[0].code);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [securityPassword, setSecurityPassword] = useState('');
  const [inviteCode, setInviteCode] = useState(() => parseInviteCodeFromUrl());
  const [agreed, setAgreed] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showSecurityPassword, setShowSecurityPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError(null);
    setStatusMessage(null);
  }, [mode, method]);

  const handleModeSwitch = (nextMode: AuthMode) => {
    onModeChange(nextMode);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (isRegister && !agreed) {
      setError(t.validationAgree);
      return;
    }

    if (method === 'email') {
      const trimmed = email.trim();
      if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        setError(t.validationEmail);
        return;
      }
    } else {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 7) {
        setError(t.validationPhone);
        return;
      }
    }

    if (password.length < 6) {
      setError(t.validationPassword);
      return;
    }

    if (isRegister && securityPassword.length < 4) {
      setError(t.validationSecurity);
      return;
    }

    setSubmitting(true);
    const identifier =
      method === 'email' ? email.trim() : `${countryCode} ${phone.trim()}`;

    window.setTimeout(() => {
      const account = upsertAccountOnAuth({
        mode,
        method,
        identifier,
        inviteCodeInput: isRegister ? inviteCode.trim() : undefined,
      });
      setSubmitting(false);
      setStatusMessage(isRegister ? t.successRegister : t.successLogin);
      onAuthenticated(account);
    }, 260);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-[28px] bg-[#111114]/95 p-6 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.92)] ring-1 ring-[#D4AF37]/25 backdrop-blur-xl sm:p-8">
      {/* Subtle gold rim along top edge */}
      <div
        className="bst-gold-rim pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-85"
        aria-hidden="true"
      />

      {/* Card Header */}
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1
          className="text-[28px] font-bold tracking-tight text-[#F5F1E6] sm:text-[32px]"
          style={lang === 'en' ? { fontFamily: 'var(--font-display)' } : undefined}
        >
          {isRegister ? t.registerTitle : t.loginTitle}
        </h1>
        <p className="text-sm text-[#9F9A8E]">
          {isRegister ? t.alreadyHaveAccount : t.noAccountYet}{' '}
          <button
            type="button"
            onClick={() => handleModeSwitch(isRegister ? 'login' : 'register')}
            className="cursor-pointer font-bold text-[#E6C96D] underline-offset-4 transition-colors hover:text-[#F5E29C] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
          >
            {isRegister ? t.goToLogin : t.goToRegister}
          </button>
        </p>
      </div>

      {/* Segmented Email / Phone Switcher */}
      <div
        role="tablist"
        aria-label={isRegister ? t.registerTitle : t.loginTitle}
        className="mb-6 grid grid-cols-2 rounded-2xl bg-[#09090C] p-1 ring-1 ring-white/[0.06]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={method === 'email'}
          onClick={() => setMethod('email')}
          className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
            method === 'email'
              ? 'bg-[#1B1811] text-[#F0D788] ring-1 ring-[#D4AF37]/45 shadow-[0_6px_18px_-8px_rgba(212,175,55,0.45)]'
              : 'text-[#8E897E] hover:text-[#D5CFC2]'
          }`}
        >
          <Mail className="h-4 w-4" />
          <span>{isRegister ? t.emailRegisterTab : t.emailLoginTab}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={method === 'phone'}
          onClick={() => setMethod('phone')}
          className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
            method === 'phone'
              ? 'bg-[#1B1811] text-[#F0D788] ring-1 ring-[#D4AF37]/45 shadow-[0_6px_18px_-8px_rgba(212,175,55,0.45)]'
              : 'text-[#8E897E] hover:text-[#D5CFC2]'
          }`}
        >
          <Phone className="h-4 w-4" />
          <span>{isRegister ? t.phoneRegisterTab : t.phoneLoginTab}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email or Phone input */}
        {method === 'email' ? (
          <div className="relative flex h-[54px] items-center rounded-2xl bg-[#09090C] ring-1 ring-white/[0.08] transition-all focus-within:ring-2 focus-within:ring-[#D4AF37]/75">
            <span className="pointer-events-none flex w-12 shrink-0 items-center justify-center text-[#9F9A8E]">
              <Mail className="h-[18px] w-[18px]" />
            </span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              aria-label={t.emailPlaceholder}
              className="h-full w-full bg-transparent pe-4 text-[15px] text-[#F5F1E6] placeholder:text-[#6E6A60] focus:outline-none"
            />
          </div>
        ) : (
          <div className="flex h-[54px] items-center rounded-2xl bg-[#09090C] ring-1 ring-white/[0.08] transition-all focus-within:ring-2 focus-within:ring-[#D4AF37]/75">
            <div className="relative flex h-full shrink-0 items-center">
              <select
                aria-label="Country code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="h-full cursor-pointer appearance-none bg-transparent ps-3.5 pe-7 text-sm font-semibold text-[#E6C96D] focus:outline-none"
              >
                {COUNTRY_CODES.map((c) => (
                  <option
                    key={c.code}
                    value={c.code}
                    className="bg-[#111114] text-[#F5F1E6]"
                  >
                    {c.flag} {c.code}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute end-2 h-4 w-4 text-[#9F9A8E]" />
            </div>
            <span className="h-6 w-px bg-white/10" aria-hidden="true" />
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.phonePlaceholder}
              aria-label={t.phonePlaceholder}
              className="h-full w-full bg-transparent px-3.5 text-[15px] text-[#F5F1E6] placeholder:text-[#6E6A60] focus:outline-none"
            />
          </div>
        )}

        {/* Password */}
        <div className="relative flex h-[54px] items-center rounded-2xl bg-[#09090C] ring-1 ring-white/[0.08] transition-all focus-within:ring-2 focus-within:ring-[#D4AF37]/75">
          <span className="pointer-events-none flex w-12 shrink-0 items-center justify-center text-[#9F9A8E]">
            <Lock className="h-[18px] w-[18px]" />
          </span>
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.passwordPlaceholder}
            aria-label={t.passwordPlaceholder}
            className="h-full w-full bg-transparent pe-2 text-[15px] text-[#F5F1E6] placeholder:text-[#6E6A60] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t.hidePassword : t.showPassword}
            className="flex h-full w-11 shrink-0 cursor-pointer items-center justify-center text-[#8E897E] transition-colors hover:text-[#E6C96D] focus:outline-none"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" />
            ) : (
              <Eye className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>

        {/* Security Password (Registration only, matching reference) */}
        {isRegister && (
          <div className="relative flex h-[54px] items-center rounded-2xl bg-[#09090C] ring-1 ring-white/[0.08] transition-all focus-within:ring-2 focus-within:ring-[#D4AF37]/75">
            <span className="pointer-events-none flex w-12 shrink-0 items-center justify-center text-[#9F9A8E]">
              <ShieldCheck className="h-[18px] w-[18px]" />
            </span>
            <input
              type={showSecurityPassword ? 'text' : 'password'}
              autoComplete="off"
              value={securityPassword}
              onChange={(e) => setSecurityPassword(e.target.value)}
              placeholder={t.securityPasswordPlaceholder}
              aria-label={t.securityPasswordPlaceholder}
              className="h-full w-full bg-transparent pe-2 text-[15px] text-[#F5F1E6] placeholder:text-[#6E6A60] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowSecurityPassword((prev) => !prev)}
              aria-label={showSecurityPassword ? t.hidePassword : t.showPassword}
              className="flex h-full w-11 shrink-0 cursor-pointer items-center justify-center text-[#8E897E] transition-colors hover:text-[#E6C96D] focus:outline-none"
            >
              {showSecurityPassword ? (
                <EyeOff className="h-[18px] w-[18px]" />
              ) : (
                <Eye className="h-[18px] w-[18px]" />
              )}
            </button>
          </div>
        )}

        {/* Invitation Code (Registration only, matching reference) */}
        {isRegister && (
          <div className="relative flex h-[54px] items-center rounded-2xl bg-[#09090C] ring-1 ring-white/[0.08] transition-all focus-within:ring-2 focus-within:ring-[#D4AF37]/75">
            <span className="pointer-events-none flex w-12 shrink-0 items-center justify-center text-[#9F9A8E]">
              <Gift className="h-[18px] w-[18px]" />
            </span>
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder={t.inviteCodePlaceholder}
              aria-label={t.inviteCodePlaceholder}
              className="h-full w-full bg-transparent pe-4 text-[15px] text-[#F5F1E6] placeholder:text-[#6E6A60] focus:outline-none"
            />
          </div>
        )}

        {/* Terms Agreement (Registration only) */}
        {isRegister && (
          <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-[13px] text-[#A8A397] select-none">
            <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="peer sr-only"
              />
              <span className="flex h-5 w-5 items-center justify-center rounded-md border border-[#D4AF37]/50 bg-[#09090C] transition-colors peer-checked:border-[#D4AF37] peer-checked:bg-[#D4AF37] peer-focus-visible:ring-2 peer-focus-visible:ring-[#F0D788]">
                {agreed && <Check className="h-3.5 w-3.5 stroke-[3] text-[#0B0A07]" />}
              </span>
            </span>
            <span className="leading-snug">
              {t.agreePrefix}{' '}
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="cursor-pointer font-semibold text-[#E6C96D] hover:underline focus:outline-none"
              >
                {t.privacyPolicy}
              </button>{' '}
              {t.andWord}{' '}
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="cursor-pointer font-semibold text-[#E6C96D] hover:underline focus:outline-none"
              >
                {t.termsOfUse}
              </button>
            </span>
          </label>
        )}

        {/* Validation or Status Feedback */}
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-950/55 px-4 py-3 text-xs font-medium text-red-200 ring-1 ring-red-500/35"
          >
            {error}
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="rounded-xl bg-[#1D180B] px-4 py-3 text-xs font-medium text-[#F0D788] ring-1 ring-[#D4AF37]/40"
          >
            {statusMessage}
          </div>
        )}

        {/* Primary Gold CTA */}
        <button
          type="submit"
          disabled={submitting}
          className="bst-gold-btn mt-2 flex h-[54px] w-full cursor-pointer items-center justify-center rounded-2xl text-base font-bold tracking-wide disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E29C]"
        >
          {submitting
            ? '...'
            : isRegister
              ? t.submitRegister
              : t.submitLogin}
        </button>
      </form>
    </div>
  );
}
