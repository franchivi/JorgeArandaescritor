import {
  Compass,
  Flame,
  KeyRound,
  Frame,
  Clock,
  Film,
  Feather,
  Sparkles,
  Star,
} from 'lucide-react';

const MOTIF_ICONS = {
  compass: Compass,
  lantern: Flame,
  key: KeyRound,
  frame: Frame,
  clock: Clock,
  reel: Film,
  author: Feather,
  thread: Sparkles,
  star: Star,
};

/**
 * Muestra la imagen real si existe `cover` en archiveData.js, o una lámina
 * editorial oscura con iconografía de archivo como placeholder elegante.
 */
export default function ArtifactVisual({
  cover,
  coverPosition = '50% 50%',
  fit = 'cover',
  motif = 'compass',
  title,
  code,
  badge,
  aspect = 'aspect-[16/10]',
  compact = false,
}) {
  const Icon = MOTIF_ICONS[motif] || Compass;

  if (cover) {
    const isBookShowcase = fit === 'contain';
    return (
      <div
        className={`relative w-full ${aspect} overflow-hidden border border-[#c5a059]/25 bg-[#0b0b0e] ${
          isBookShowcase ? 'flex items-center justify-center p-4 sm:p-5' : ''
        }`}
      >
        {isBookShowcase && (
          <img
            src={cover}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-22 blur-xl"
          />
        )}
        <img
          src={cover}
          alt={title}
          style={{ objectPosition: coverPosition }}
          className={
            isBookShowcase
              ? 'relative z-10 max-h-full max-w-full object-contain shadow-[0_18px_45px_rgba(0,0,0,0.85)] ring-1 ring-[#c5a059]/30 transition-transform duration-700 hover:scale-[1.03]'
              : 'h-full w-full object-cover contrast-110 brightness-95 transition-transform duration-700 hover:scale-105'
          }
        />
        {!isBookShowcase && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-[#070709]/30" />
        )}
        <div className="pointer-events-none absolute inset-2.5 z-20 border border-[#c5a059]/18" />
        {badge && (
          <span className="absolute top-3 left-3 z-20 border border-[#c5a059]/40 bg-[#070709]/85 px-2.5 py-1 text-[9px] tracking-[0.24em] text-[#c5a059] uppercase backdrop-blur-sm">
            {badge}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspect} overflow-hidden border border-[#c5a059]/20 bg-[#0c0c10] select-none`}
    >
      {/* Fondo atmosférico oscuro */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(197, 160, 89, 0.14) 0%, rgba(122, 28, 28, 0.08) 42%, rgba(7, 7, 9, 0.96) 85%)',
        }}
      />

      {/* Retícula geométrica sutil de archivo */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(197,160,89,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(197,160,89,0.2) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Marco interior doble */}
      <div className="absolute inset-3 border border-[#c5a059]/18 pointer-events-none" />
      <div className="absolute top-2 left-2 h-3 w-3 border-t border-l border-[#c5a059]/60" />
      <div className="absolute top-2 right-2 h-3 w-3 border-t border-r border-[#c5a059]/60" />
      <div className="absolute bottom-2 left-2 h-3 w-3 border-b border-l border-[#c5a059]/60" />
      <div className="absolute bottom-2 right-2 h-3 w-3 border-b border-r border-[#c5a059]/60" />

      {/* Emblema central */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-5 text-center">
        <div className="relative mb-3 flex items-center justify-center">
          <div className="absolute h-16 w-16 rounded-full border border-[#c5a059]/20" />
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#c5a059]/45 bg-[#070709]/80 text-[#c5a059] shadow-[0_0_24px_rgba(197,160,89,0.2)]">
            <Icon strokeWidth={1.25} className="h-5 w-5" />
          </div>
        </div>

        {!compact && (
          <>
            {code && (
              <span className="mb-1 text-[9px] font-medium tracking-[0.28em] text-[#c5a059]/80 uppercase">
                {code}
              </span>
            )}
            <p className="font-display max-w-[85%] text-sm leading-snug tracking-[0.1em] text-[#e6e2d8] uppercase sm:text-base">
              {title}
            </p>
          </>
        )}
      </div>

      {badge && (
        <span className="absolute top-4 left-4 z-20 border border-[#c5a059]/40 bg-[#070709]/85 px-2.5 py-1 text-[9px] tracking-[0.24em] text-[#c5a059] uppercase">
          {badge}
        </span>
      )}

      <span className="absolute right-4 bottom-3 z-20 text-[8px] tracking-[0.24em] text-[#8a8880]/70 uppercase">
        ARCHIVO // J. ARANDA
      </span>
    </div>
  );
}
