import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { TRANSLATIONS, type AuthMode, type Lang } from './data/translations';
import { BrandMark } from './components/BrandMark';
import { AuthForm, type AuthSession } from './components/AuthForm';
import { SupportWidget } from './components/SupportWidget';
import { LegalModal } from './components/LegalModal';
import { DashboardView } from './components/DashboardView';
import {
  getAccountById,
  getActiveAccountId,
  getMsUntilNextMidnight,
  parseInviteCodeFromUrl,
  setActiveAccountId,
} from './utils/referralStore';

const HERO_BACKDROP_SRC = '/src/assets/images/bst_hero_backdrop_1797646931159.jpg';
const LANG_KEY = 'bst_global_lang';

function readStoredLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

function readStoredSession(): AuthSession | null {
  return getAccountById(getActiveAccountId());
}

export default function App() {
  const hasInviteParam = parseInviteCodeFromUrl().length > 0;
  const [lang, setLang] = useState<Lang>(readStoredLang);
  const [session, setSession] = useState<AuthSession | null>(() =>
    hasInviteParam ? null : readStoredSession(),
  );
  const [view, setView] = useState<'auth' | 'home'>(() =>
    !hasInviteParam && readStoredSession() ? 'home' : 'auth',
  );
  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [legalType, setLegalType] = useState<'privacy' | 'terms' | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    const activeId = session?.id;
    if (!activeId) return;

    let timerId: number | undefined;
    const refreshAndReschedule = () => {
      const updated = getAccountById(activeId);
      if (updated) {
        setSession(updated);
      }
      const delay = getMsUntilNextMidnight() + 250;
      timerId = window.setTimeout(refreshAndReschedule, delay);
    };

    const delay = getMsUntilNextMidnight() + 250;
    timerId = window.setTimeout(refreshAndReschedule, delay);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const updated = getAccountById(activeId);
        if (updated) setSession(updated);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [session?.id]);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleAuthenticated = (nextSession: AuthSession) => {
    setSession(nextSession);
    setActiveAccountId(nextSession.id);
    setView('home');
  };

  const handleSignOut = () => {
    setSession(null);
    setActiveAccountId(null);
    setAuthMode('login');
    setView('auth');
  };

  return (
    <div className="min-h-svh bg-[#08080A] text-[#F5F1E6]">
      {view === 'home' && session ? (
        <DashboardView
          lang={lang}
          session={session}
          onAccountUpdated={setSession}
          onToggleLang={handleToggleLang}
          onOpenSupport={() => setSupportOpen(true)}
          onOpenLegal={setLegalType}
          onSignOut={handleSignOut}
        />
      ) : (
        <div className="bst-ambient-bg relative flex min-h-svh flex-col px-4 pb-16 pt-4 sm:px-6 sm:py-6 lg:justify-center lg:py-8">
          {/* Top corner language switcher (matches reference placement) */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-end pb-3 lg:pb-4">
            <button
              type="button"
              onClick={handleToggleLang}
              aria-label={`${t.langSwitch} / ${t.langAlt}`}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#141418] px-4 text-sm font-semibold text-[#F0D788] ring-1 ring-[#D4AF37]/35 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.8)] transition-colors hover:bg-[#1E1A11] hover:ring-[#D4AF37]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D788]"
            >
              <Globe className="h-[17px] w-[17px]" />
              <span>{t.langSwitch}</span>
            </button>
          </div>

          {/* Mobile stacked layout matching screenshots / Desktop 2-column luxury layout */}
          <main className="mx-auto grid w-full max-w-[440px] flex-1 items-center gap-8 lg:max-w-6xl lg:grid-cols-12 lg:items-stretch lg:gap-10">
            {/* Brand Showcase Column (Desktop only) */}
            <aside className="relative hidden overflow-hidden rounded-[32px] bg-[#101013] ring-1 ring-[#D4AF37]/20 lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
              {!backdropFailed ? (
                <img
                  src={HERO_BACKDROP_SRC}
                  alt="BST global luxury obsidian and brushed gold background"
                  referrerPolicy="no-referrer"
                  onError={() => setBackdropFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#1C170C] via-[#0B0A08] to-[#15120A]" />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#08080A]/95 via-[#08080A]/60 to-[#08080A]/45"
                aria-hidden="true"
              />

              <div className="relative z-10 p-10">
                <BrandMark size="md" orientation="inline" />
              </div>

              <div className="relative z-10 space-y-8 p-10">
                <div className="space-y-3">
                  <h2
                    className="max-w-lg text-balance text-3xl font-bold leading-snug text-[#F5F1E6] xl:text-[36px]"
                    style={
                      lang === 'en'
                        ? { fontFamily: 'var(--font-display)' }
                        : undefined
                    }
                  >
                    {t.showcaseTitle}
                  </h2>
                  <p className="max-w-md text-[15px] leading-7 text-[#C8C2B4]">
                    {t.showcaseDesc}
                  </p>
                </div>

                <div className="space-y-4 border-t border-[#D4AF37]/20 pt-6">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 text-xs font-bold tabular-nums text-[#E6C96D]">
                      01
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#F5F1E6]">
                        {t.pillarOneTitle}
                      </h3>
                      <p className="text-xs leading-6 text-[#A8A397]">
                        {t.pillarOneDesc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-1 text-xs font-bold tabular-nums text-[#E6C96D]">
                      02
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#F5F1E6]">
                        {t.pillarTwoTitle}
                      </h3>
                      <p className="text-xs leading-6 text-[#A8A397]">
                        {t.pillarTwoDesc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-1 text-xs font-bold tabular-nums text-[#E6C96D]">
                      03
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#F5F1E6]">
                        {t.pillarThreeTitle}
                      </h3>
                      <p className="text-xs leading-6 text-[#A8A397]">
                        {t.pillarThreeDesc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Auth Column */}
            <section
              className={`flex flex-col justify-center lg:col-span-6 ${
                isRtl ? 'lg:pr-2' : 'lg:pl-2'
              }`}
            >
              {/* Centered Logo + Wordmark above card (matches screenshot structure on mobile & keeps luxury balance on desktop) */}
              <div className="mb-6 flex flex-col items-center justify-center lg:mb-5">
                <BrandMark size="md" orientation="stacked" />
              </div>

              <div className="mx-auto w-full max-w-[460px]">
                <AuthForm
                  lang={lang}
                  mode={authMode}
                  onModeChange={setAuthMode}
                  onOpenLegal={setLegalType}
                  onAuthenticated={handleAuthenticated}
                />
              </div>
            </section>
          </main>
        </div>
      )}

      {/* Floating Customer Service Concierge Widget */}
      <SupportWidget
        lang={lang}
        isOpen={supportOpen}
        onToggle={setSupportOpen}
      />

      {/* Legal Modals */}
      <LegalModal
        lang={lang}
        type={legalType}
        onClose={() => setLegalType(null)}
      />
    </div>
  );
}
