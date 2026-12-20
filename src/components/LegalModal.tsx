import { useEffect } from 'react';
import { Shield, X } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../data/translations';

interface LegalModalProps {
  lang: Lang;
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ lang, type, onClose }: LegalModalProps) {
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!type) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [type, onClose]);

  if (!type) return null;

  const title = type === 'privacy' ? t.privacyPolicy : t.termsOfUse;
  const paragraphs = type === 'privacy' ? t.privacyContent : t.termsContent;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-[#111114] p-6 ring-1 ring-[#D4AF37]/40 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="bst-gold-rim pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
          aria-hidden="true"
        />

        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F0D788] ring-1 ring-[#D4AF37]/40">
              <Shield className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-bold text-[#F5F1E6]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#9F9A8E] transition-colors hover:bg-white/5 hover:text-[#F5F1E6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 text-sm leading-7 text-[#C8C2B4]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bst-gold-btn h-10 cursor-pointer rounded-xl px-6 text-sm font-bold"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
