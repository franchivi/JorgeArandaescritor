import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/archiveData';

export default function IntroCurtain({ onEnter }) {
  const containerRef = useRef(null);
  const contentRef = useRef(null);
  const sigilRef = useRef(null);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sigilRef.current,
        { opacity: 0, scale: 0.85, rotate: -12 },
        { opacity: 1, scale: 1, rotate: 0, duration: 1.5, ease: 'power3.out' }
      );

      gsap.fromTo(
        '.intro-stagger',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 1.15,
          stagger: 0.16,
          delay: 0.25,
          ease: 'power3.out',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleEnter = (withSound) => {
    if (isLeaving) return;
    setIsLeaving(true);

    // Desbloqueo inmediato dentro del gesto del usuario para Web Audio API
    onEnter({ withSound, immediateAudioOnly: true });

    const tl = gsap.timeline({
      onComplete: () => {
        onEnter({ withSound, completeTransition: true });
      },
    });

    tl.to(contentRef.current, {
      scale: 1.12,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.inOut',
    }).to(
      containerRef.current,
      {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
      },
      '-=0.45'
    );
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#070709]/82 px-6 backdrop-blur-[2px]"
    >
      {/* Capa sutil de niebla CSS adicional sobre la escena Three.js */}
      <div
        aria-hidden="true"
        className="animate-fog-slow pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(circle at 28% 35%, rgba(197, 160, 89, 0.08), transparent 46%), radial-gradient(circle at 72% 68%, rgba(122, 28, 28, 0.09), transparent 48%)',
        }}
      />

      {/* Líneas editoriales perimetrales */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-5 border border-[#c5a059]/12 sm:inset-8"
      />

      <div
        ref={contentRef}
        className="relative z-10 flex max-w-2xl flex-col items-center text-center"
      >
        {/* Sello geométrico superior */}
        <div
          ref={sigilRef}
          className="mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-[#c5a059]/35 bg-[#111115]/70 shadow-[0_0_45px_rgba(197,160,89,0.12)]"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-9 w-9 text-[#c5a059]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <circle cx="32" cy="32" r="24" strokeOpacity="0.45" />
            <circle cx="32" cy="32" r="14" strokeOpacity="0.25" strokeDasharray="2 3" />
            <path d="M32 6 L35 32 L32 58 L29 32 Z" fill="currentColor" fillOpacity="0.85" />
            <path d="M12 32 L52 32" strokeOpacity="0.45" />
          </svg>
        </div>

        <p className="intro-stagger mb-3 text-[10px] font-medium tracking-[0.38em] text-[#c5a059]/85 uppercase">
          Archivo Oficial · Expediente Literario
        </p>

        <h1 className="intro-stagger font-display text-4xl font-normal tracking-[0.22em] text-[#e6e2d8] sm:text-6xl md:text-7xl">
          {SITE_CONFIG.authorName}
        </h1>

        <div className="intro-stagger my-5 flex items-center gap-4">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#c5a059]/60" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#c5a059]" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#c5a059]/60" />
        </div>

        <p className="intro-stagger font-editorial mb-10 text-xl italic tracking-wide text-[#e6e2d8]/85 sm:text-2xl">
          {SITE_CONFIG.subtitle}
        </p>

        {/* CTA Principal */}
        <div className="intro-stagger flex flex-col items-center gap-5">
          <button
            type="button"
            disabled={isLeaving}
            onClick={() => handleEnter(true)}
            className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden border border-[#c5a059]/70 bg-[#111115]/80 px-7 py-4 text-[11px] font-medium tracking-[0.24em] text-[#e6e2d8] uppercase transition-all duration-500 hover:border-[#c5a059] hover:bg-[#c5a059]/12 hover:shadow-[0_0_32px_rgba(197,160,89,0.22)] focus:outline-none sm:px-9"
          >
            <Volume2
              strokeWidth={1.4}
              className="h-4 w-4 text-[#c5a059] transition-transform duration-300 group-hover:scale-110"
            />
            <span>ENTRAR AL ARCHIVO (Recomendado con sonido)</span>
          </button>

          <button
            type="button"
            disabled={isLeaving}
            onClick={() => handleEnter(false)}
            className="inline-flex cursor-pointer items-center gap-2 text-[10px] tracking-[0.26em] text-[#8a8880] uppercase transition-colors duration-300 hover:text-[#e6e2d8]"
          >
            <VolumeX strokeWidth={1.3} className="h-3.5 w-3.5 opacity-75" />
            <span>Entrar en silencio</span>
          </button>
        </div>

        <p className="intro-stagger mt-12 max-w-md text-[10px] leading-relaxed tracking-[0.18em] text-[#8a8880]/75 uppercase">
          {SITE_CONFIG.tagline}
        </p>
      </div>
    </div>
  );
}
