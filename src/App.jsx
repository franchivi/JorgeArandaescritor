import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import AtmosphereCanvas from './scene/AtmosphereCanvas';
import IntroCurtain from './components/IntroCurtain';
import Hud from './components/Hud';
import SpatialMap from './components/SpatialMap';
import DossierPanel from './components/DossierPanel';
import IndexView from './components/IndexView';
import TrailerModal from './components/TrailerModal';
import { getNodeById } from './data/archiveData';
import { audioEngine } from './utils/audio';

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [isAudioOn, setIsAudioOn] = useState(false);
  // En móviles (< 768px) activamos "Libros e Índice" por defecto para máxima usabilidad táctil
  const initialViewRef = useRef(
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'index' : 'map'
  );
  const [view, setView] = useState(() => initialViewRef.current);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [activeTrailer, setActiveTrailer] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [exitToastVisible, setExitToastVisible] = useState(false);

  const mapRef = useRef(null);
  const uiStateRef = useRef({ view, selectedNodeId, activeTrailer, lightboxImage });
  const historyGuardActiveRef = useRef(false);
  const lastBackAttemptRef = useRef(0);
  const exitToastTimerRef = useRef(null);

  uiStateRef.current = { view, selectedNodeId, activeTrailer, lightboxImage };

  useEffect(() => {
    return () => {
      audioEngine.dispose();
    };
  }, []);

  // Gestión del gesto "Atrás" en móvil mediante History API
  useEffect(() => {
    if (!hasEntered) return undefined;

    if (!historyGuardActiveRef.current) {
      window.history.pushState({ archiveGuard: true }, '');
      historyGuardActiveRef.current = true;
    }

    const handlePopState = () => {
      const {
        view: curView,
        selectedNodeId: curNode,
        activeTrailer: curTrailer,
        lightboxImage: curLightbox,
      } = uiStateRef.current;

      if (curLightbox) {
        audioEngine.playClick();
        setLightboxImage(null);
        window.history.pushState({ archiveGuard: true }, '');
        return;
      }

      if (curTrailer) {
        audioEngine.playClick();
        setActiveTrailer(null);
        window.history.pushState({ archiveGuard: true }, '');
        return;
      }

      if (curNode) {
        audioEngine.playClick();
        setSelectedNodeId(null);
        window.history.pushState({ archiveGuard: true }, '');
        return;
      }

      if (curView !== initialViewRef.current) {
        audioEngine.playClick();
        setView(initialViewRef.current);
        window.history.pushState({ archiveGuard: true }, '');
        return;
      }

      const now = Date.now();
      if (now - lastBackAttemptRef.current < 2600) {
        if (exitToastTimerRef.current) {
          clearTimeout(exitToastTimerRef.current);
          exitToastTimerRef.current = null;
        }
        setExitToastVisible(false);
        historyGuardActiveRef.current = false;
        window.history.back();
        return;
      }

      lastBackAttemptRef.current = now;
      setExitToastVisible(true);
      if (exitToastTimerRef.current) {
        clearTimeout(exitToastTimerRef.current);
      }
      exitToastTimerRef.current = setTimeout(() => {
        setExitToastVisible(false);
      }, 2600);
      window.history.pushState({ archiveGuard: true }, '');
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (exitToastTimerRef.current) {
        clearTimeout(exitToastTimerRef.current);
        exitToastTimerRef.current = null;
      }
    };
  }, [hasEntered]);

  // Cerrar lightbox con tecla Escape
  useEffect(() => {
    if (!lightboxImage) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        audioEngine.playClick();
        setLightboxImage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImage]);

  const handleEnterArchive = useCallback(async ({ withSound, immediateAudioOnly, completeTransition }) => {
    if (immediateAudioOnly) {
      const playing = await audioEngine.unlockAndStart({ muted: !withSound });
      setIsAudioOn(Boolean(playing));
      if (withSound) {
        audioEngine.playClick();
      }
      return;
    }

    if (completeTransition) {
      setHasEntered(true);
    }
  }, []);

  const handleToggleAudio = useCallback(() => {
    const nextOn = audioEngine.toggleMute();
    setIsAudioOn(nextOn);
    if (nextOn) {
      audioEngine.playClick();
    }
  }, []);

  const handleResetMap = useCallback(() => {
    setSelectedNodeId(null);
    mapRef.current?.resetView();
  }, []);

  const handleExploreNodeInMap = useCallback((nodeId) => {
    setView('map');
    setSelectedNodeId(nodeId);
    // Permite montar SpatialMap si veníamos de la vista Índice
    requestAnimationFrame(() => {
      mapRef.current?.focusNode(nodeId);
    });
  }, []);

  const selectedNode = selectedNodeId ? getNodeById(selectedNodeId) : null;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070709] text-[#e6e2d8]">
      {/* Fondo 3D WebGL interactivo (niebla, polvo y luz de farol reactiva al cursor) */}
      <AtmosphereCanvas intensity={view === 'index' ? 0.75 : 1} />

      {/* Capas fijas de textura: grano cinematográfico y viñeta oscura */}
      <div aria-hidden="true" className="film-grain-overlay" />
      <div aria-hidden="true" className="vignette-overlay" />

      {/* Cortinilla de entrada atmosférica */}
      {!hasEntered && <IntroCurtain onEnter={handleEnterArchive} />}

      {/* Experiencia principal tras entrar */}
      {hasEntered && (
        <>
          <Hud
            view={view}
            onChangeView={(nextView) => {
              setView(nextView);
              if (nextView === 'index') {
                setSelectedNodeId(null);
              }
            }}
            onResetMap={handleResetMap}
            isAudioOn={isAudioOn}
            onToggleAudio={handleToggleAudio}
          />

          {view === 'map' ? (
            <SpatialMap
              ref={mapRef}
              selectedNodeId={selectedNodeId}
              onSelectNode={(id) => setSelectedNodeId(id)}
              isDossierOpen={Boolean(selectedNode)}
            />
          ) : (
            <IndexView
              onExploreNodeInMap={handleExploreNodeInMap}
              onOpenTrailer={(trailer) => setActiveTrailer(trailer)}
              onSwitchToMap={() => setView('map')}
              onOpenLightbox={(img) => setLightboxImage(img)}
            />
          )}

          {/* Panel lateral tipo Expediente */}
          {view === 'map' && selectedNode && (
            <DossierPanel
              node={selectedNode}
              onClose={() => setSelectedNodeId(null)}
              onSelectNode={(id) => setSelectedNodeId(id)}
              onOpenTrailer={(trailer) => setActiveTrailer(trailer)}
              onOpenLightbox={(img) => setLightboxImage(img)}
            />
          )}

          {/* Modal limpio para Booktrailers */}
          <TrailerModal
            trailer={activeTrailer}
            onClose={() => setActiveTrailer(null)}
          />

          {/* Lightbox global para ampliar ilustraciones */}
          {lightboxImage && (
            <div
              role="dialog"
              aria-modal="true"
              onClick={() => setLightboxImage(null)}
              className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040406]/92 p-4 backdrop-blur-md sm:p-8"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center border border-[#c5a059]/35 bg-[#111115]/90 text-[#e6e2d8] hover:border-[#c5a059]"
                aria-label="Cerrar imagen"
              >
                <X strokeWidth={1.4} className="h-4 w-4" />
              </button>
              <img
                src={lightboxImage.src}
                alt={lightboxImage.caption}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[82vh] max-w-[92vw] border border-[#c5a059]/30 bg-[#0b0b0e] object-contain shadow-[0_24px_80px_rgba(0,0,0,0.9)]"
              />
              <p className="font-display mt-4 text-center text-xs tracking-[0.16em] text-[#c5a059] uppercase">
                {lightboxImage.caption}
              </p>
            </div>
          )}

          {/* Aviso discreto para salir con doble gesto atrás */}
          {exitToastVisible && (
            <div className="pointer-events-none fixed bottom-7 left-1/2 z-50 -translate-x-1/2 border border-[#c5a059]/35 bg-[#111115]/92 px-4 py-2 text-center text-[10px] tracking-[0.2em] text-[#e6e2d8] uppercase shadow-[0_10px_30px_rgba(0,0,0,0.75)] backdrop-blur-md">
              Desliza atrás de nuevo para salir del archivo
            </div>
          )}
        </>
      )}
    </div>
  );
}
