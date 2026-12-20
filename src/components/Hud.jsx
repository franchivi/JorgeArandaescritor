import { Archive, BookOpen, Compass, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/archiveData';
import { audioEngine } from '../utils/audio';

export default function Hud({
  view,
  onChangeView,
  onResetMap,
  onResetShelf,
  isAudioOn,
  onToggleAudio,
}) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-45 flex items-center justify-between px-4 py-4 sm:px-7 sm:py-5">
      {/* Logotipo tipográfico */}
      <button
        type="button"
        onClick={() => {
          audioEngine.playClick();
          if (view === 'map') {
            onResetMap();
          } else {
            onChangeView('map');
          }
        }}
        className="pointer-events-auto group flex cursor-pointer items-center gap-3 bg-[#070709]/65 px-3 py-2 text-left backdrop-blur-md border border-[#c5a059]/16 transition-colors hover:border-[#c5a059]/45"
      >
        <span className="h-2 w-2 rotate-45 border border-[#c5a059] bg-[#c5a059]/30 transition-transform duration-300 group-hover:rotate-90" />
        <div>
          <span className="font-display block text-xs font-medium tracking-[0.26em] text-[#e6e2d8] sm:text-sm">
            {SITE_CONFIG.authorName}
          </span>
          <span className="hidden text-[8px] tracking-[0.28em] text-[#8a8880] uppercase sm:block">
            Archivo de Reliquias
          </span>
        </div>
      </button>

      {/* Conmutador central [ MAPA ] / [ ESTANTERÍA 3D ] / [ LIBROS E ÍNDICE ] */}
      <nav
        aria-label="Cambiar vista"
        className="pointer-events-auto flex items-center border border-[#c5a059]/24 bg-[#111115]/82 p-1 backdrop-blur-md"
      >
        <button
          type="button"
          onMouseEnter={() => audioEngine.playHover()}
          onClick={() => {
            audioEngine.playClick();
            onChangeView('map');
          }}
          className={`flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-[9px] font-medium tracking-[0.2em] uppercase transition-all sm:px-3.5 sm:text-[10px] ${
            view === 'map'
              ? 'bg-[#c5a059]/18 text-[#c5a059] shadow-[inset_0_0_0_1px_rgba(197,160,89,0.45)]'
              : 'text-[#8a8880] hover:text-[#e6e2d8]'
          }`}
        >
          <Compass strokeWidth={1.4} className="h-3.5 w-3.5 shrink-0" />
          <span>Mapa</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => audioEngine.playHover()}
          onClick={() => {
            audioEngine.playClick();
            onChangeView('shelf');
          }}
          className={`flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-[9px] font-medium tracking-[0.2em] uppercase transition-all sm:px-3.5 sm:text-[10px] ${
            view === 'shelf'
              ? 'bg-[#c5a059]/18 text-[#c5a059] shadow-[inset_0_0_0_1px_rgba(197,160,89,0.45)]'
              : 'text-[#8a8880] hover:text-[#e6e2d8]'
          }`}
        >
          <Archive strokeWidth={1.4} className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden md:inline">La Vieja Vitrina</span>
          <span className="md:hidden">Vitrina</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => audioEngine.playHover()}
          onClick={() => {
            audioEngine.playClick();
            onChangeView('index');
          }}
          className={`flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-[9px] font-medium tracking-[0.2em] uppercase transition-all sm:px-3.5 sm:text-[10px] ${
            view === 'index'
              ? 'bg-[#c5a059]/18 text-[#c5a059] shadow-[inset_0_0_0_1px_rgba(197,160,89,0.45)]'
              : 'text-[#8a8880] hover:text-[#e6e2d8]'
          }`}
        >
          <BookOpen strokeWidth={1.4} className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Libros e Índice</span>
          <span className="sm:hidden">Índice</span>
        </button>
      </nav>

      {/* Acciones derechas: Resetear mapa/estantería y Sonido */}
      <div className="pointer-events-auto flex items-center gap-2">
        {(view === 'map' || view === 'shelf') && (
          <button
            type="button"
            onMouseEnter={() => audioEngine.playHover()}
            onClick={() => {
              audioEngine.playClick();
              if (view === 'shelf') {
                onResetShelf?.();
              } else {
                onResetMap();
              }
            }}
            title={view === 'shelf' ? 'Vista general de La Vieja Vitrina' : 'Centrar mapa'}
            aria-label={view === 'shelf' ? 'Vista general de La Vieja Vitrina' : 'Centrar mapa'}
            className="hidden h-9 w-9 cursor-pointer items-center justify-center border border-[#c5a059]/22 bg-[#111115]/80 text-[#8a8880] backdrop-blur-md transition-colors hover:border-[#c5a059]/60 hover:text-[#c5a059] sm:flex"
          >
            <RotateCcw strokeWidth={1.4} className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleAudio}
          title={isAudioOn ? 'Silenciar sonido ambiental' : 'Activar sonido ambiental'}
          aria-label={isAudioOn ? 'Silenciar sonido ambiental' : 'Activar sonido ambiental'}
          className={`flex h-9 cursor-pointer items-center gap-2 border px-3 backdrop-blur-md transition-colors ${
            isAudioOn
              ? 'border-[#c5a059]/50 bg-[#111115]/85 text-[#c5a059]'
              : 'border-[#c5a059]/20 bg-[#111115]/75 text-[#8a8880] hover:text-[#e6e2d8]'
          }`}
        >
          {isAudioOn ? (
            <>
              <Volume2 strokeWidth={1.4} className="h-3.5 w-3.5" />
              <span className="hidden items-end gap-0.5 h-3 sm:flex" aria-hidden="true">
                <span className="animate-audio-bar-1 w-0.5 h-full bg-[#c5a059] origin-bottom" />
                <span className="animate-audio-bar-2 w-0.5 h-full bg-[#c5a059] origin-bottom" />
                <span className="animate-audio-bar-3 w-0.5 h-full bg-[#c5a059] origin-bottom" />
              </span>
            </>
          ) : (
            <VolumeX strokeWidth={1.4} className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
