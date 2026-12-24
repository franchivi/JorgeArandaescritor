import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Film, Play, X } from 'lucide-react';
import { audioEngine } from '../utils/audio';

export default function TrailerModal({ trailer, onClose }) {
  const overlayRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!trailer) return undefined;

    // Atenúa suavemente el dark drone mientras el usuario reproduce un vídeo
    audioEngine.setDucked(true);

    const ctx = gsap.context(() => {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 });
      gsap.fromTo(
        boxRef.current,
        { opacity: 0, scale: 0.96, y: 14 },
        { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power3.out' }
      );
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        audioEngine.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      audioEngine.setDucked(false);
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
    };
  }, [trailer, onClose]);

  if (!trailer) return null;

  const hasEmbed = Boolean(trailer.embedUrl);
  const hasLocal = Boolean(trailer.localVideoUrl);
  const isVertical = Boolean(trailer.isVertical);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={trailer.title}
      onClick={(e) => {
        if (e.target === overlayRef.current) {
          audioEngine.playClick();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040406]/88 p-4 backdrop-blur-md sm:p-8"
    >
      <div
        ref={boxRef}
        className={`relative w-full border border-[#c5a059]/30 bg-[#111115] shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
          isVertical ? 'max-w-[430px]' : 'max-w-4xl'
        }`}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-[#c5a059]/18 px-5 py-4">
          <div className="flex items-center gap-3">
            <Film strokeWidth={1.4} className="h-4 w-4 text-[#c5a059]" />
            <div>
              <p className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
                Sala de Proyección · {trailer.duration}
              </p>
              <h3 className="font-display text-sm tracking-[0.06em] text-[#e6e2d8] sm:text-base">
                {trailer.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#c5a059]/22 text-[#8a8880] transition-colors hover:border-[#c5a059] hover:text-[#e6e2d8]"
            aria-label="Cerrar reproductor"
          >
            <X strokeWidth={1.4} className="h-4 w-4" />
          </button>
        </div>

        {/* Área de vídeo (16:9 horizontal o 9:16 vertical) */}
        <div
          className={`relative w-full bg-[#070709] ${
            isVertical ? 'mx-auto aspect-[9/16] max-h-[72vh]' : 'aspect-video'
          }`}
        >
          {hasEmbed ? (
            <iframe
              src={trailer.embedUrl}
              title={trailer.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : hasLocal ? (
            <video
              src={trailer.localVideoUrl}
              poster={trailer.poster}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="h-full w-full bg-[#070709] object-contain"
            />
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(197, 160, 89, 0.14), rgba(122, 28, 28, 0.08) 45%, rgba(7, 7, 9, 0.98) 80%)',
                }}
              />
              <div className="relative z-10 flex max-w-lg flex-col items-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#c5a059]/50 bg-[#0b0b0e]/85 text-[#c5a059]">
                  <Play strokeWidth={1.3} className="ml-0.5 h-6 w-6" />
                </div>
                <p className="text-[10px] tracking-[0.28em] text-[#c5a059] uppercase">
                  Reproductor preparado para vídeo oficial
                </p>
                <p className="font-editorial mt-3 text-xl italic text-[#e6e2d8]/90">
                  {trailer.description}
                </p>
                <p className="mt-5 border border-[#c5a059]/20 bg-[#0b0b0e]/80 px-4 py-2 text-[10px] tracking-[0.14em] text-[#8a8880]">
                  Añade la URL de YouTube/Vimeo en <code className="text-[#c5a059]">embedUrl</code>{' '}
                  o un archivo en <code className="text-[#c5a059]">localVideoUrl</code> dentro de{' '}
                  <code className="text-[#c5a059]">src/data/archiveData.js</code>.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Pie */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c5a059]/14 px-5 py-3 text-[10px] tracking-[0.18em] text-[#8a8880] uppercase">
          <span>Audio ambiental atenuado automáticamente</span>
          <span>Pulsa ESC para volver al archivo</span>
        </div>
      </div>
    </div>
  );
}
