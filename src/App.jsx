import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import AtmosphereCanvas from './scene/AtmosphereCanvas';
import IntroCurtain from './components/IntroCurtain';
import Hud from './components/Hud';
import SpatialMap from './components/SpatialMap';
import DossierPanel from './components/DossierPanel';
import IndexView from './components/IndexView';
import RelicShelfView from './components/RelicShelfView';
import TrailerModal from './components/TrailerModal';
import { ARCHIVE_NODES, SHELF_RELICS, SITE_CONFIG, getNodeById } from './data/archiveData';
import { audioEngine } from './utils/audio';

const DEFAULT_TITLE = 'Jorge Aranda — Relatos Oscuros y Archivo de Reliquias';
const DEFAULT_DESCRIPTION =
  'Web oficial de Jorge Aranda, escritor de terror y misterio en Córdoba, España. Explora el archivo interactivo de El Tenderete de las Reliquias, libros, relatos oscuros y booktrailers.';

function getInitialRoute() {
  const defaultView =
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'index' : 'map';

  if (typeof window === 'undefined') {
    return {
      hasEntered: false,
      view: defaultView,
      nodeId: null,
      shelfRelicId: null,
      defaultView,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const nodoParam = params.get('nodo');
  const vistaParam = params.get('vista');
  const reliquiaParam = params.get('reliquia');

  if (reliquiaParam && SHELF_RELICS.some((r) => r.id === reliquiaParam)) {
    return {
      hasEntered: true,
      view: 'shelf',
      nodeId: null,
      shelfRelicId: reliquiaParam,
      defaultView,
    };
  }

  if (vistaParam === 'estanteria' || vistaParam === 'shelf') {
    return {
      hasEntered: true,
      view: 'shelf',
      nodeId: null,
      shelfRelicId: null,
      defaultView,
    };
  }

  if (nodoParam && getNodeById(nodoParam)) {
    return {
      hasEntered: true,
      view: 'map',
      nodeId: nodoParam,
      shelfRelicId: null,
      defaultView,
    };
  }

  if (vistaParam === 'indice' || vistaParam === 'index') {
    return { hasEntered: true, view: 'index', nodeId: null, shelfRelicId: null, defaultView };
  }

  if (vistaParam === 'mapa' || vistaParam === 'map') {
    return { hasEntered: true, view: 'map', nodeId: null, shelfRelicId: null, defaultView };
  }

  return { hasEntered: false, view: defaultView, nodeId: null, shelfRelicId: null, defaultView };
}

export default function App() {
  const initialRouteRef = useRef(null);
  if (!initialRouteRef.current) {
    initialRouteRef.current = getInitialRoute();
  }

  const [hasEntered, setHasEntered] = useState(() => initialRouteRef.current.hasEntered);
  const [isAudioOn, setIsAudioOn] = useState(false);
  // En móviles (< 768px) activamos "Libros e Índice" por defecto para máxima usabilidad táctil
  const initialViewRef = useRef(initialRouteRef.current.defaultView);
  const [view, setView] = useState(() => initialRouteRef.current.view);
  const [selectedNodeId, setSelectedNodeId] = useState(() => initialRouteRef.current.nodeId);
  const [selectedShelfRelicId, setSelectedShelfRelicId] = useState(
    () => initialRouteRef.current.shelfRelicId
  );
  const [activeTrailer, setActiveTrailer] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [exitToastVisible, setExitToastVisible] = useState(false);

  const mapRef = useRef(null);
  const uiStateRef = useRef({
    view,
    selectedNodeId,
    selectedShelfRelicId,
    activeTrailer,
    lightboxImage,
  });
  const historyGuardActiveRef = useRef(false);
  const lastBackAttemptRef = useRef(0);
  const exitToastTimerRef = useRef(null);

  uiStateRef.current = {
    view,
    selectedNodeId,
    selectedShelfRelicId,
    activeTrailer,
    lightboxImage,
  };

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
        selectedShelfRelicId: curShelfRelic,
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

      if (curView === 'shelf' && curShelfRelic) {
        audioEngine.playClick();
        setSelectedShelfRelicId(null);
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

  // Cerrar lightbox o zoom de estantería con tecla Escape
  useEffect(() => {
    if (!lightboxImage && !(view === 'shelf' && selectedShelfRelicId)) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        audioEngine.playClick();
        if (lightboxImage) {
          setLightboxImage(null);
        } else if (view === 'shelf' && selectedShelfRelicId) {
          setSelectedShelfRelicId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImage, view, selectedShelfRelicId]);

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
    setSelectedShelfRelicId(null);
    setView('map');
    setSelectedNodeId(nodeId);
    // Permite montar SpatialMap si veníamos de la vista Índice o Estantería
    requestAnimationFrame(() => {
      mapRef.current?.focusNode(nodeId);
    });
  }, []);

  const handleOpenShelf = useCallback((relicId = null) => {
    setSelectedNodeId(null);
    setSelectedShelfRelicId(relicId);
    setView('shelf');
  }, []);

  const selectedNode = selectedNodeId ? getNodeById(selectedNodeId) : null;
  const selectedShelfRelic = selectedShelfRelicId
    ? SHELF_RELICS.find((r) => r.id === selectedShelfRelicId) || null
    : null;

  // Deep linking (?nodo=... / ?vista=indice / ?vista=estanteria / ?reliquia=...) y título dinámico
  useEffect(() => {
    if (!hasEntered) return;

    const url = new URL(window.location.href);
    if (view === 'shelf') {
      url.searchParams.delete('nodo');
      if (selectedShelfRelic) {
        url.searchParams.delete('vista');
        url.searchParams.set('reliquia', selectedShelfRelic.id);
        document.title = `${selectedShelfRelic.name} — Estantería de Reliquias · Jorge Aranda`;
      } else {
        url.searchParams.delete('reliquia');
        url.searchParams.set('vista', 'estanteria');
        document.title = 'La Estantería de las Reliquias (3D) — Jorge Aranda';
      }
    } else if (selectedNode) {
      url.searchParams.set('nodo', selectedNode.id);
      url.searchParams.delete('vista');
      url.searchParams.delete('reliquia');
      document.title = `${selectedNode.title} — Jorge Aranda`;
    } else if (view === 'index') {
      url.searchParams.delete('nodo');
      url.searchParams.delete('reliquia');
      url.searchParams.set('vista', 'indice');
      document.title = 'Libros e Índice — Jorge Aranda';
    } else {
      url.searchParams.delete('nodo');
      url.searchParams.delete('vista');
      url.searchParams.delete('reliquia');
      document.title = DEFAULT_TITLE;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      const descText =
        view === 'shelf' && selectedShelfRelic
          ? selectedShelfRelic.description.slice(0, 158)
          : selectedNode?.synopsis
            ? selectedNode.synopsis.slice(0, 158)
            : DEFAULT_DESCRIPTION;
      metaDesc.setAttribute('content', descText);
    }

    window.history.replaceState(window.history.state, '', url.pathname + url.search);
  }, [hasEntered, view, selectedNode, selectedShelfRelic]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070709] text-[#e6e2d8]">
      {/* Fondo 3D WebGL interactivo (niebla, polvo y luz de farol reactiva al cursor) */}
      <AtmosphereCanvas intensity={view === 'shelf' ? 0.32 : view === 'index' ? 0.75 : 1} />

      {/* Capas fijas de textura: grano cinematográfico y viñeta oscura */}
      <div aria-hidden="true" className="film-grain-overlay" />
      <div aria-hidden="true" className="vignette-overlay" />

      {/* Cortinilla de entrada atmosférica */}
      {!hasEntered && (
        <>
          <IntroCurtain onEnter={handleEnterArchive} />
          {/* Contenido semántico accesible para lectores de pantalla y rastreadores antes de pulsar "Entrar" */}
          <section className="sr-only" aria-label="Archivo literario de Jorge Aranda">
            <h2>{SITE_CONFIG.authorName} — {SITE_CONFIG.subtitle}</h2>
            <p>{SITE_CONFIG.tagline}</p>
            {ARCHIVE_NODES.map((node) => (
              <article key={node.id}>
                <h3>{node.title}</h3>
                {node.subtitle && <p>{node.subtitle}</p>}
                {node.synopsis && <p>{node.synopsis}</p>}
                {node.stories?.map((story) => (
                  <div key={story.title}>
                    <h4>{story.part}. {story.title}</h4>
                    <p>{story.summary}</p>
                  </div>
                ))}
              </article>
            ))}
            {SHELF_RELICS.map((relic) => (
              <article key={relic.id}>
                <h3>{relic.name} — {relic.subtitle}</h3>
                <p>{relic.description}</p>
              </article>
            ))}
            <a href={SITE_CONFIG.instagramUrl}>Instagram oficial de Jorge Aranda</a>
          </section>
        </>
      )}

      {/* Experiencia principal tras entrar */}
      {hasEntered && (
        <>
          <Hud
            view={view}
            onChangeView={(nextView) => {
              setView(nextView);
              if (nextView !== 'map') {
                setSelectedNodeId(null);
              }
              if (nextView !== 'shelf') {
                setSelectedShelfRelicId(null);
              }
            }}
            onResetMap={handleResetMap}
            onResetShelf={() => setSelectedShelfRelicId(null)}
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
          ) : view === 'shelf' ? (
            <RelicShelfView
              selectedRelicId={selectedShelfRelicId}
              onSelectRelic={(id) => setSelectedShelfRelicId(id)}
              onExploreNodeInMap={handleExploreNodeInMap}
              onOpenLightbox={(img) => setLightboxImage(img)}
            />
          ) : (
            <IndexView
              onExploreNodeInMap={handleExploreNodeInMap}
              onOpenTrailer={(trailer) => setActiveTrailer(trailer)}
              onSwitchToMap={() => setView('map')}
              onOpenShelf={handleOpenShelf}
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
              onOpenShelf={handleOpenShelf}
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
