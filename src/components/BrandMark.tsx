interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'stacked' | 'inline';
  showWordmark?: boolean;
}

const LOGO_SRC = '/src/assets/images/bst_logo_emblem_1797646931159.jpg';

export function BrandMark({
  size = 'md',
  orientation = 'stacked',
  showWordmark = true,
}: BrandMarkProps) {
  const frameClasses = {
    sm: 'h-9 w-9 rounded-lg',
    md: 'h-16 w-16 rounded-2xl',
    lg: 'h-20 w-20 rounded-3xl',
  }[size];

  const textClasses = {
    sm: 'text-sm tracking-[0.14em]',
    md: 'text-xl tracking-[0.18em]',
    lg: 'text-2xl tracking-[0.2em]',
  }[size];

  return (
    <div
      className={`flex select-none items-center ${
        orientation === 'stacked' ? 'flex-col gap-3 text-center' : 'flex-row gap-3'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-[#0E0E12] ring-1 ring-[#D4AF37]/45 shadow-[0_12px_32px_-12px_rgba(212,175,55,0.45)] ${frameClasses}`}
      >
        <img
          src={LOGO_SRC}
          alt="BST global emblem"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
      {showWordmark && (
        <span
          className={`font-semibold text-[#F5F1E6] ${textClasses}`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          BST global
        </span>
      )}
    </div>
  );
}
