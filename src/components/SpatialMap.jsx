import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import {
  Archive,
  BookOpen,
  Compass,
  Feather,
  Film,
  Minus,
  PenTool,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  ARCHIVE_CONNECTIONS,
  ARCHIVE_NODES,
  MAP_CONFIG,
  getConnectedNodeIds,
} from '../data/archiveData';
import { audioEngine } from '../utils/audio';

const NODE_ICONS = {
  hub: Compass,
  book: BookOpen,
  relic: Sparkles,
  media: Film,
  author: Feather,
  reviews: Star,
  guestbook: PenTool,
  shelf: Archive,
};

const NODE_TYPE_LABELS = {
  hub: 'UNIVERSO',
  book: 'LIBRO',
  relic: 'RELIQUIA',
  media: 'PROYECCIÓN',
  author: 'AUTOR',
  reviews: 'RESEÑAS',
  guestbook: 'FIRMAS',
  shelf: 'VITRINA 3D',
};

function getCurvePath(fromNode, toNode) {
  const dx = toNode.x - fromNode.x;
  const dy = toNode.y - fromNode.y;
  const mx = (fromNode.x + toNode.x) / 2;
  const my = (fromNode.y + toNode.y) / 2;
  // Ligera curvatura orgánica tipo hilo tensado
  const curveOffset = Math.min(Math.hypot(dx, dy) * 0.08, 42);
  const nx = -dy / (Math.hypot(dx, dy) || 1);
  const ny = dx / (Math.hypot(dx, dy) || 1);
  const cx = mx + nx * curveOffset;
  const cy = my + ny * curveOffset;
  return `M ${fromNode.x} ${fromNode.y} Q ${cx} ${cy} ${toNode.x} ${toNode.y}`;
}

const SpatialMap = forwardRef(function SpatialMap(
  { selectedNodeId, onSelectNode, isDossierOpen },
  ref
) {
  const viewportRef = useRef(null);
  const worldRef = useRef(null);

  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const [zoomPercent, setZoomPercent] = useState(Math.round(MAP_CONFIG.initialZoom * 100));
  const [isDragging, setIsDragging] = useState(false);

  // Estado mutable de cámara para animación fluida a 60fps sin re-renders en cada frame
  const camRef = useRef({
    x: 0,
    y: 0,
    scale: MAP_CONFIG.initialZoom,
    vx: 0,
    vy: 0,
    isPointerDown: false,
    hasMoved: false,
    lastX: 0,
    lastY: 0,
    activeTween: null,
  });

  const nodesMap = useMemo(() => {
    const map = {};
    ARCHIVE_NODES.forEach((n) => {
      map[n.id] = n;
    });
    return map;
  }, []);

  const applyTransform = useCallback(() => {
    const world = worldRef.current;
    if (!world) return;
    const { x, y, scale } = camRef.current;
    world.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
  }, []);

  const clampCamera = useCallback((x, y, scale) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const marginX = vw * 0.55;
    const marginY = vh * 0.55;

    const minX = vw - MAP_CONFIG.width * scale - marginX;
    const maxX = marginX;
    const minY = vh - MAP_CONFIG.height * scale - marginY;
    const maxY = marginY;

    return {
      x: Math.min(maxX, Math.max(minX, x)),
      y: Math.min(maxY, Math.max(minY, y)),
    };
  }, []);

  const focusOnPoint = useCallback(
    (worldX, worldY, targetScale = 1.08, { offsetForPanel = false, duration = 0.95 } = {}) => {
      const cam = camRef.current;
      if (cam.activeTween) cam.activeTween.kill();
      cam.vx = 0;
      cam.vy = 0;

      const clampedScale = Math.min(
        MAP_CONFIG.maxZoom,
        Math.max(MAP_CONFIG.minZoom, targetScale)
      );
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // En escritorio, si se abre el panel lateral derecho, desplazamos el foco a la izquierda
      const panelOffset = offsetForPanel && vw >= 1024 ? -Math.min(vw * 0.17, 210) : 0;

      const rawX = vw / 2 + panelOffset - worldX * clampedScale;
      const rawY = vh / 2 - worldY * clampedScale;
      const clamped = clampCamera(rawX, rawY, clampedScale);

      cam.activeTween = gsap.to(cam, {
        x: clamped.x,
        y: clamped.y,
        scale: clampedScale,
        duration,
        ease: 'power3.out',
        onUpdate: () => {
          applyTransform();
          setZoomPercent(Math.round(cam.scale * 100));
        },
      });
    },
    [applyTransform, clampCamera]
  );

  const resetView = useCallback(() => {
    const vw = window.innerWidth;
    const defaultScale = vw < 768 ? 0.62 : vw < 1200 ? 0.78 : MAP_CONFIG.initialZoom;
    focusOnPoint(MAP_CONFIG.centerX, MAP_CONFIG.centerY, defaultScale, {
      offsetForPanel: false,
      duration: 1.0,
    });
  }, [focusOnPoint]);

  const zoomBy = useCallback(
    (factor) => {
      const cam = camRef.current;
      if (cam.activeTween) cam.activeTween.kill();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const currentCenterWorldX = (vw / 2 - cam.x) / cam.scale;
      const currentCenterWorldY = (vh / 2 - cam.y) / cam.scale;
      const nextScale = Math.min(
        MAP_CONFIG.maxZoom,
        Math.max(MAP_CONFIG.minZoom, cam.scale * factor)
      );

      const rawX = vw / 2 - currentCenterWorldX * nextScale;
      const rawY = vh / 2 - currentCenterWorldY * nextScale;
      const clamped = clampCamera(rawX, rawY, nextScale);

      cam.activeTween = gsap.to(cam, {
        x: clamped.x,
        y: clamped.y,
        scale: nextScale,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          applyTransform();
          setZoomPercent(Math.round(cam.scale * 100));
        },
      });
    },
    [applyTransform, clampCamera]
  );

  useImperativeHandle(
    ref,
    () => ({
      resetView,
      zoomIn: () => zoomBy(1.22),
      zoomOut: () => zoomBy(0.82),
      focusNode: (nodeId) => {
        const node = nodesMap[nodeId];
        if (!node) return;
        focusOnPoint(node.x, node.y, node.type === 'hub' ? 1.02 : 1.15, {
          offsetForPanel: true,
        });
      },
    }),
    [focusOnPoint, nodesMap, resetView, zoomBy]
  );

  // Posición inicial centrada en el Hub
  useEffect(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const initScale = vw < 768 ? 0.62 : vw < 1200 ? 0.78 : MAP_CONFIG.initialZoom;
    camRef.current.scale = initScale;
    camRef.current.x = vw / 2 - MAP_CONFIG.centerX * initScale;
    camRef.current.y = vh / 2 - MAP_CONFIG.centerY * initScale;
    applyTransform();
    setZoomPercent(Math.round(initScale * 100));
  }, [applyTransform]);

  // Centrar automáticamente cuando cambia el nodo seleccionado
  useEffect(() => {
    if (!selectedNodeId) return;
    const node = nodesMap[selectedNodeId];
    if (!node) return;
    focusOnPoint(node.x, node.y, node.type === 'hub' ? 1.02 : 1.14, {
      offsetForPanel: isDossierOpen,
      duration: 0.95,
    });
  }, [selectedNodeId, isDossierOpen, nodesMap, focusOnPoint]);

  // Bucle de inercia (pan suave al soltar)
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const cam = camRef.current;

      if (!cam.isPointerDown && (Math.abs(cam.vx) > 0.15 || Math.abs(cam.vy) > 0.15)) {
        const nextX = cam.x + cam.vx;
        const nextY = cam.y + cam.vy;
        const clamped = clampCamera(nextX, nextY, cam.scale);
        cam.x = clamped.x;
        cam.y = clamped.y;
        cam.vx *= 0.92;
        cam.vy *= 0.92;
        applyTransform();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applyTransform, clampCamera]);

  // Eventos de arrastre, pellizco táctil (pinch-to-zoom) y rueda de ratón
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const activePointers = new Map();
    let prevPinchDist = 0;
    let prevPinchMid = { x: 0, y: 0 };

    const getPinchMetrics = () => {
      const pts = Array.from(activePointers.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      return {
        dist: Math.hypot(dx, dy),
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
    };

    const onPointerDown = (e) => {
      // No iniciar drag/zoom si se pulsa sobre un botón de control
      if (e.target.closest('[data-map-control="true"]')) return;
      const cam = camRef.current;
      if (cam.activeTween) cam.activeTween.kill();

      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      cam.isPointerDown = true;
      cam.vx = 0;
      cam.vy = 0;

      if (activePointers.size === 1) {
        cam.hasMoved = false;
        cam.lastX = e.clientX;
        cam.lastY = e.clientY;
        setIsDragging(true);
      } else if (activePointers.size === 2) {
        cam.hasMoved = true;
        const { dist, midX, midY } = getPinchMetrics();
        prevPinchDist = dist;
        prevPinchMid = { x: midX, y: midY };
        setIsDragging(false);
      }
    };

    const onPointerMove = (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const cam = camRef.current;

      // Zoom con dos dedos (pinch-to-zoom) + desplazamiento simultáneo del punto medio
      if (activePointers.size === 2) {
        const { dist, midX, midY } = getPinchMetrics();
        if (prevPinchDist > 0 && dist > 0) {
          const rect = viewport.getBoundingClientRect();
          const localPrevMidX = prevPinchMid.x - rect.left;
          const localPrevMidY = prevPinchMid.y - rect.top;
          const localMidX = midX - rect.left;
          const localMidY = midY - rect.top;

          const worldX = (localPrevMidX - cam.x) / cam.scale;
          const worldY = (localPrevMidY - cam.y) / cam.scale;

          const zoomFactor = dist / prevPinchDist;
          const nextScale = Math.min(
            MAP_CONFIG.maxZoom,
            Math.max(MAP_CONFIG.minZoom, cam.scale * zoomFactor)
          );

          const rawX = localMidX - worldX * nextScale;
          const rawY = localMidY - worldY * nextScale;
          const clamped = clampCamera(rawX, rawY, nextScale);

          cam.scale = nextScale;
          cam.x = clamped.x;
          cam.y = clamped.y;
          cam.vx = 0;
          cam.vy = 0;
          applyTransform();
          setZoomPercent(Math.round(nextScale * 100));
        }

        prevPinchDist = dist;
        prevPinchMid = { x: midX, y: midY };
        return;
      }

      // Arrastre con un dedo o ratón
      if (!cam.isPointerDown || activePointers.size !== 1) return;

      const dx = e.clientX - cam.lastX;
      const dy = e.clientY - cam.lastY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        cam.hasMoved = true;
      }

      cam.lastX = e.clientX;
      cam.lastY = e.clientY;

      const clamped = clampCamera(cam.x + dx, cam.y + dy, cam.scale);
      cam.x = clamped.x;
      cam.y = clamped.y;
      cam.vx = dx * 0.85;
      cam.vy = dy * 0.85;
      applyTransform();
    };

    const onPointerUp = (e) => {
      activePointers.delete(e.pointerId);
      const cam = camRef.current;

      if (activePointers.size === 1) {
        // Al soltar un dedo tras el zoom, reanclamos el dedo restante sin saltos
        const [remaining] = activePointers.values();
        cam.lastX = remaining.x;
        cam.lastY = remaining.y;
        cam.vx = 0;
        cam.vy = 0;
        prevPinchDist = 0;
        setIsDragging(true);
      } else if (activePointers.size === 0) {
        cam.isPointerDown = false;
        prevPinchDist = 0;
        setIsDragging(false);
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      const cam = camRef.current;
      if (cam.activeTween) cam.activeTween.kill();
      cam.vx = 0;
      cam.vy = 0;

      const rect = viewport.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const worldX = (mouseX - cam.x) / cam.scale;
      const worldY = (mouseY - cam.y) / cam.scale;

      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.91;
      const nextScale = Math.min(
        MAP_CONFIG.maxZoom,
        Math.max(MAP_CONFIG.minZoom, cam.scale * zoomFactor)
      );

      const rawX = mouseX - worldX * nextScale;
      const rawY = mouseY - worldY * nextScale;
      const clamped = clampCamera(rawX, rawY, nextScale);

      cam.scale = nextScale;
      cam.x = clamped.x;
      cam.y = clamped.y;
      applyTransform();
      setZoomPercent(Math.round(nextScale * 100));
    };

    const preventSafariGesture = (e) => e.preventDefault();

    viewport.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    viewport.addEventListener('wheel', onWheel, { passive: false });
    viewport.addEventListener('gesturestart', preventSafariGesture);
    viewport.addEventListener('gesturechange', preventSafariGesture);

    return () => {
      viewport.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      viewport.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('gesturestart', preventSafariGesture);
      viewport.removeEventListener('gesturechange', preventSafariGesture);
    };
  }, [applyTransform, clampCamera]);

  // Nodos iluminados al hacer hover o tener un nodo activo
  const activeFocusId = hoveredNodeId || selectedNodeId;
  const relatedNodeIds = useMemo(() => {
    if (!activeFocusId) return new Set();
    return new Set([activeFocusId, ...getConnectedNodeIds(activeFocusId)]);
  }, [activeFocusId]);

  const handleNodeClick = (node) => {
    if (camRef.current.hasMoved) return;
    audioEngine.playClick();
    onSelectNode(node.id);
  };

  return (
    <div
      ref={viewportRef}
      className={`relative h-full w-full overflow-hidden select-none touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Mundo transformable (Pan + Zoom) */}
      <div
        ref={worldRef}
        style={{
          width: MAP_CONFIG.width,
          height: MAP_CONFIG.height,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
        className="relative"
      >
        {/* Anillos cartográficos sutiles en torno al Hub */}
        <svg
          width={MAP_CONFIG.width}
          height={MAP_CONFIG.height}
          viewBox={`0 0 ${MAP_CONFIG.width} ${MAP_CONFIG.height}`}
          className="pointer-events-none absolute inset-0"
        >
          <defs>
            <filter id="gold-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Círculos concéntricos de constelación */}
          <g stroke="#c5a059" fill="none" strokeOpacity="0.09">
            <circle cx={MAP_CONFIG.centerX} cy={MAP_CONFIG.centerY} r="250" strokeDasharray="3 7" />
            <circle cx={MAP_CONFIG.centerX} cy={MAP_CONFIG.centerY} r="460" />
            <circle cx={MAP_CONFIG.centerX} cy={MAP_CONFIG.centerY} r="720" strokeDasharray="2 10" />
          </g>

          {/* Ejes cardinales de archivo */}
          <g stroke="#c5a059" strokeOpacity="0.06" strokeWidth="1">
            <line x1={MAP_CONFIG.centerX} y1="120" x2={MAP_CONFIG.centerX} y2={MAP_CONFIG.height - 120} />
            <line x1="160" y1={MAP_CONFIG.centerY} x2={MAP_CONFIG.width - 160} y2={MAP_CONFIG.centerY} />
          </g>

          {/* Hilos de conexión entre nodos */}
          {ARCHIVE_CONNECTIONS.map((edge) => {
            const fromNode = nodesMap[edge.from];
            const toNode = nodesMap[edge.to];
            if (!fromNode || !toNode) return null;

            const isEdgeHighlighted =
              activeFocusId && (edge.from === activeFocusId || edge.to === activeFocusId);
            const isDimmed = activeFocusId && !isEdgeHighlighted;

            const pathD = getCurvePath(fromNode, toNode);

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isEdgeHighlighted ? '#c5a059' : edge.subtle ? '#8a8880' : '#c5a059'}
                  strokeWidth={isEdgeHighlighted ? 1.8 : edge.primary ? 1.15 : 0.9}
                  strokeDasharray={edge.subtle ? '4 6' : undefined}
                  strokeOpacity={
                    isEdgeHighlighted ? 0.92 : isDimmed ? 0.1 : edge.subtle ? 0.18 : 0.34
                  }
                  filter={isEdgeHighlighted ? 'url(#gold-glow)' : undefined}
                  style={{ transition: 'stroke-opacity 350ms ease, stroke-width 350ms ease' }}
                />
              </g>
            );
          })}
        </svg>

        {/* Nodos interactivos */}
        {ARCHIVE_NODES.map((node) => {
          const Icon = NODE_ICONS[node.type] || Sparkles;
          const isSelected = selectedNodeId === node.id;
          const isHovered = hoveredNodeId === node.id;
          const isRelated = !activeFocusId || relatedNodeIds.has(node.id);
          const isHub = Boolean(node.isCenter);
          const isBook = node.type === 'book';
          const isRelic = node.type === 'relic';

          const sizeClasses = isHub
            ? 'h-28 w-28'
            : isBook
              ? 'h-18 w-18'
              : isRelic
                ? 'h-12 w-12'
                : 'h-15 w-15';

          return (
            <div
              key={node.id}
              style={{
                left: node.x,
                top: node.y,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute flex flex-col items-center transition-opacity duration-400 ${
                isRelated ? 'opacity-100' : 'opacity-28'
              }`}
            >
              <button
                type="button"
                onClick={() => handleNodeClick(node)}
                onMouseEnter={() => {
                  setHoveredNodeId(node.id);
                  audioEngine.playHover();
                }}
                onMouseLeave={() => setHoveredNodeId(null)}
                className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
                aria-label={`${node.title} — ${NODE_TYPE_LABELS[node.type]}`}
              >
                {/* Halo pulsante para Hub o nodo seleccionado */}
                {(isHub || isSelected) && (
                  <span
                    aria-hidden="true"
                    className={`animate-pulse-ring pointer-events-none absolute top-0 rounded-full border ${
                      isSelected ? 'border-[#c5a059]/75' : 'border-[#c5a059]/35'
                    } ${sizeClasses}`}
                  />
                )}

                {/* Medallón del nodo */}
                <div
                  className={`relative flex items-center justify-center rounded-full border backdrop-blur-md transition-all duration-400 ${sizeClasses} ${
                    isSelected
                      ? 'border-[#c5a059] bg-[#161412]/95 text-[#c5a059] shadow-[0_0_38px_rgba(197,160,89,0.38)] scale-108'
                      : isHovered
                        ? 'border-[#c5a059]/90 bg-[#141317]/92 text-[#c5a059] shadow-[0_0_28px_rgba(197,160,89,0.26)] scale-106'
                        : isHub
                          ? 'border-[#c5a059]/60 bg-[#111115]/88 text-[#c5a059] shadow-[0_0_26px_rgba(197,160,89,0.16)]'
                          : isBook
                            ? 'border-[#c5a059]/42 bg-[#111115]/85 text-[#e6e2d8]'
                            : 'border-[#8a8880]/35 bg-[#111115]/82 text-[#e6e2d8]/85'
                  }`}
                >
                  {/* Anillo interior fino */}
                  <span
                    className={`pointer-events-none absolute inset-1.5 rounded-full border transition-colors duration-300 ${
                      isSelected || isHovered ? 'border-[#c5a059]/45' : 'border-[#c5a059]/14'
                    }`}
                  />

                  {/* Punto rojo sangre seco discreto para reliquias con advertencia */}
                  {isRelic && (
                    <span
                      className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-[#070709] bg-[#7a1c1c] shadow-[0_0_8px_rgba(122,28,28,0.85)]"
                      title="Reliquia clasificada"
                    />
                  )}

                  {node.cover ? (
                    <img
                      src={node.cover}
                      alt={node.title}
                      style={{ objectPosition: node.coverPosition || '50% 50%' }}
                      className="h-full w-full rounded-full object-cover p-1 opacity-90 contrast-110 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  ) : (
                    <Icon
                      strokeWidth={1.3}
                      className={
                        isHub ? 'h-8 w-8' : isBook ? 'h-6 w-6' : isRelic ? 'h-4 w-4' : 'h-5 w-5'
                      }
                    />
                  )}
                </div>

                {/* Etiqueta tipográfica bajo el nodo */}
                <div className="mt-3 flex flex-col items-center text-center">
                  <span
                    className={`text-[8px] font-medium tracking-[0.28em] uppercase transition-colors duration-300 ${
                      isSelected || isHovered ? 'text-[#c5a059]' : 'text-[#8a8880]/80'
                    }`}
                  >
                    {NODE_TYPE_LABELS[node.type]}
                  </span>
                  <span
                    className={`font-display mt-0.5 max-w-[210px] leading-snug tracking-[0.09em] transition-colors duration-300 ${
                      isHub
                        ? 'text-sm font-medium text-[#e6e2d8] sm:text-base'
                        : isBook
                          ? 'text-xs font-medium text-[#e6e2d8] sm:text-[13px]'
                          : 'text-[11px] text-[#e6e2d8]/90'
                    } ${isSelected || isHovered ? 'text-[#f3efe6]' : ''}`}
                  >
                    {node.shortLabel || node.title}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Controles flotantes de Zoom y Centrado (esquina inferior izquierda) */}
      <div
        data-map-control="true"
        className="fixed bottom-6 left-5 z-30 flex items-center gap-1.5 border border-[#c5a059]/22 bg-[#111115]/82 p-1.5 backdrop-blur-md sm:left-7"
      >
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            zoomBy(0.82);
          }}
          className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#8a8880] transition-colors hover:bg-[#c5a059]/12 hover:text-[#c5a059]"
          title="Alejar mapa"
          aria-label="Alejar mapa"
        >
          <Minus strokeWidth={1.4} className="h-3.5 w-3.5" />
        </button>

        <span className="min-w-[44px] text-center text-[10px] tracking-[0.18em] text-[#8a8880]">
          {zoomPercent}%
        </span>

        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            zoomBy(1.22);
          }}
          className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#8a8880] transition-colors hover:bg-[#c5a059]/12 hover:text-[#c5a059]"
          title="Acercar mapa"
          aria-label="Acercar mapa"
        >
          <Plus strokeWidth={1.4} className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-[#c5a059]/20" />

        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            resetView();
          }}
          className="flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-[9px] tracking-[0.22em] text-[#8a8880] uppercase transition-colors hover:bg-[#c5a059]/12 hover:text-[#c5a059]"
          title="Centrar mapa"
        >
          <RotateCcw strokeWidth={1.4} className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Centrar</span>
        </button>
      </div>

      {/* Pista discreta de navegación */}
      {!selectedNodeId && (
        <div className="pointer-events-none fixed bottom-7 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2.5 border border-[#c5a059]/15 bg-[#070709]/65 px-4 py-1.5 text-[9px] tracking-[0.26em] text-[#8a8880] uppercase backdrop-blur-sm md:flex">
          <span>Arrastra para explorar</span>
          <span className="text-[#c5a059]/60">·</span>
          <span>Rueda para zoom</span>
          <span className="text-[#c5a059]/60">·</span>
          <span>Pulsa un nodo para abrir expediente</span>
        </div>
      )}
    </div>
  );
});

export default SpatialMap;
