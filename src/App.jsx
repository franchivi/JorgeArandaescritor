import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [view, setView] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'index' : 'map'
  );
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [activeTrailer, setActiveTrailer] = useState(null);

  const mapRef = useRef(null);

  useEffect(() => {
    return () => {
      audioEngine.dispose();
    };
  }, []);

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
            />
          )}

          {/* Panel lateral tipo Expediente */}
          {view === 'map' && selectedNode && (
            <DossierPanel
              node={selectedNode}
              onClose={() => setSelectedNodeId(null)}
              onSelectNode={(id) => setSelectedNodeId(id)}
              onOpenTrailer={(trailer) => setActiveTrailer(trailer)}
            />
          )}

          {/* Modal limpio para Booktrailers */}
          <TrailerModal
            trailer={activeTrailer}
            onClose={() => setActiveTrailer(null)}
          />
        </>
      )}
    </div>
  );
}
