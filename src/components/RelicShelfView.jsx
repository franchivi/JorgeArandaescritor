import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Maximize2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { SHELF_RELICS } from '../data/archiveData';
import { audioEngine } from '../utils/audio';

/**
 * Genera una textura procedural de madera vieja oscura (nogal envejecido con vetas y pátina).
 */
function createAgedWoodTexture() {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Base nogal oscuro
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#22140c');
  baseGrad.addColorStop(0.5, '#2d1b10');
  baseGrad.addColorStop(1, '#1a0f09');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Vetas longitudinales orgánicas
  for (let i = 0; i < 220; i++) {
    const y = Math.random() * h;
    const thickness = 0.6 + Math.random() * 2.4;
    const dark = Math.random() > 0.35;
    ctx.strokeStyle = dark
      ? `rgba(10, 5, 2, ${0.14 + Math.random() * 0.26})`
      : `rgba(88, 54, 30, ${0.08 + Math.random() * 0.14})`;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (Math.random() - 0.5) * 14;
    ctx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y - wave, w, y + (Math.random() - 0.5) * 6);
    ctx.stroke();
  }

  // Nudos y marcas de desgaste antiguo
  for (let k = 0; k < 7; k++) {
    const kx = Math.random() * w;
    const ky = Math.random() * h;
    const rx = 14 + Math.random() * 26;
    const ry = 5 + Math.random() * 9;
    const g = ctx.createRadialGradient(kx, ky, 1, kx, ky, rx);
    g.addColorStop(0, 'rgba(8, 4, 2, 0.55)');
    g.addColorStop(0.6, 'rgba(32, 18, 9, 0.22)');
    g.addColorStop(1, 'rgba(32, 18, 9, 0)');
    ctx.save();
    ctx.translate(kx, ky);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Pátina oscura en bordes
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,3,2,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Mapa de rugosidad/relieve (bump) para que la madera reaccione a la luz del farol.
 */
function createWoodBumpTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const y = Math.random() * size;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(210,210,210,0.35)' : 'rgba(40,40,40,0.45)';
    ctx.lineWidth = 0.7 + Math.random() * 1.8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (Math.random() - 0.5) * 4);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Placa de latón envejecido grabada con el nombre de cada reliquia.
 */
function createBrassPlaqueTexture(label, width = 512, height = 112) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#7a5c29');
  grad.addColorStop(0.35, '#c5a059');
  grad.addColorStop(0.65, '#a8843f');
  grad.addColorStop(1, '#61471d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Marco interior oscuro grabado
  ctx.strokeStyle = 'rgba(20, 13, 6, 0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  // Remaches en las 4 esquinas
  const rivets = [
    [20, 20],
    [width - 20, 20],
    [20, height - 20],
    [width - 20, height - 20],
  ];
  rivets.forEach(([rx, ry]) => {
    ctx.fillStyle = '#2a1c0b';
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Texto grabado
  ctx.fillStyle = '#181006';
  ctx.font = '600 28px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, width / 2, height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Textura suave para motas de polvo flotando frente a la estantería.
 */
function createDustMoteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(235, 214, 168, 0.95)');
  g.addColorStop(0.45, 'rgba(197, 160, 89, 0.4)');
  g.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function getOverviewCameraZ(aspect) {
  if (aspect < 0.56) return 15.6; // Móvil vertical estrecho
  if (aspect < 0.8) return 13.4;  // Móvil / Tablet vertical
  if (aspect < 1.15) return 11.2; // Tablet
  return 9.15;                    // Escritorio
}

export default function RelicShelfView({
  selectedRelicId,
  onSelectRelic,
  onExploreNodeInMap,
  onOpenLightbox,
}) {
  const mountRef = useRef(null);
  const cardRef = useRef(null);
  const [hoveredRelicId, setHoveredRelicId] = useState(null);

  const selectedRelic = SHELF_RELICS.find((r) => r.id === selectedRelicId) || null;
  const selectedIndex = SHELF_RELICS.findIndex((r) => r.id === selectedRelicId);

  const onSelectRelicRef = useRef(onSelectRelic);
  onSelectRelicRef.current = onSelectRelic;

  const selectedRelicIdRef = useRef(selectedRelicId);
  selectedRelicIdRef.current = selectedRelicId;

  // Referencia al controlador de cámara Three.js para animar con GSAP al cambiar selección
  const sceneApiRef = useRef(null);

  // Animar aparición de la tarjeta lateral/inferior cuando se selecciona un objeto
  useEffect(() => {
    if (!selectedRelic || !cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
      );
    }, cardRef);
    return () => ctx.revert();
  }, [selectedRelic]);

  // Escena Three.js de la vieja estantería
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070709, 0.036);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    const initialZ = getOverviewCameraZ(width / height);
    const camRig = {
      x: 0,
      y: 0.05,
      z: initialZ,
      lookX: 0,
      lookY: 0.02,
      lookZ: 0,
      panOffsetX: 0,
      panOffsetY: 0,
    };
    camera.position.set(camRig.x, camRig.y, camRig.z);
    camera.lookAt(camRig.lookX, camRig.lookY, camRig.lookZ);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const disposables = [];
    const track = (item) => {
      if (item) disposables.push(item);
      return item;
    };

    // Texturas base
    const woodTex = track(createAgedWoodTexture());
    const woodBump = track(createWoodBumpTexture());
    const dustTex = track(createDustMoteTexture());

    const woodMat = track(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        bumpMap: woodBump,
        bumpScale: 0.035,
        roughness: 0.84,
        metalness: 0.06,
      })
    );

    const darkBackWoodMat = track(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        bumpMap: woodBump,
        bumpScale: 0.04,
        color: 0x8c7362,
        roughness: 0.92,
        metalness: 0.04,
      })
    );

    const brassTrimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc5a059,
        roughness: 0.36,
        metalness: 0.82,
      })
    );

    const darkFrameMat = track(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        color: 0x6b5344,
        roughness: 0.72,
        metalness: 0.12,
      })
    );

    // =========================================================================
    // CONSTRUCCIÓN DE LA VIEJA ESTANTERÍA EN 3D
    // =========================================================================
    const bookcaseGroup = new THREE.Group();
    scene.add(bookcaseGroup);

    const shelfWidth = 10.6;
    const shelfDepth = 1.85;
    const totalHeight = 7.4;

    // 1. Tablones traseros envejecidos (9 tablones verticales con hendidura entre ellos)
    const plankCount = 9;
    const plankSpan = shelfWidth - 0.4;
    const plankW = plankSpan / plankCount - 0.03;
    const plankGeo = track(new THREE.BoxGeometry(plankW, totalHeight - 0.2, 0.14));

    for (let i = 0; i < plankCount; i++) {
      const px = -plankSpan / 2 + plankW / 2 + i * (plankSpan / plankCount) + 0.015;
      const plank = new THREE.Mesh(plankGeo, darkBackWoodMat);
      plank.position.set(px, 0, -shelfDepth / 2 + 0.05);
      plank.receiveShadow = true;
      bookcaseGroup.add(plank);
    }

    // 2. Costados verticales gruesos + pilastras talladas frontales
    const sideWallGeo = track(new THREE.BoxGeometry(0.32, totalHeight, shelfDepth));
    const pilasterGeo = track(new THREE.BoxGeometry(0.42, totalHeight + 0.1, 0.22));
    const capGeo = track(new THREE.BoxGeometry(0.54, 0.22, 0.32));

    [-1, 1].forEach((dir) => {
      const wall = new THREE.Mesh(sideWallGeo, woodMat);
      wall.position.set(dir * (shelfWidth / 2 - 0.16), 0, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      bookcaseGroup.add(wall);

      const pilaster = new THREE.Mesh(pilasterGeo, woodMat);
      pilaster.position.set(dir * (shelfWidth / 2 - 0.16), 0, shelfDepth / 2 + 0.06);
      pilaster.castShadow = true;
      bookcaseGroup.add(pilaster);

      // Capiteles tallados arriba, centro y abajo
      [3.35, 0.22, -3.12].forEach((cy) => {
        const cap = new THREE.Mesh(capGeo, darkFrameMat);
        cap.position.set(dir * (shelfWidth / 2 - 0.16), cy, shelfDepth / 2 + 0.1);
        bookcaseGroup.add(cap);
      });
    });

    // 3. Cornisa superior escalonada + placa maestra de latón
    const topBoardGeo = track(new THREE.BoxGeometry(shelfWidth + 0.36, 0.28, shelfDepth + 0.28));
    const topBoard = new THREE.Mesh(topBoardGeo, woodMat);
    topBoard.position.set(0, totalHeight / 2 + 0.05, 0.06);
    topBoard.castShadow = true;
    bookcaseGroup.add(topBoard);

    const crownGeo = track(new THREE.BoxGeometry(shelfWidth + 0.72, 0.34, shelfDepth + 0.48));
    const crown = new THREE.Mesh(crownGeo, woodMat);
    crown.position.set(0, totalHeight / 2 + 0.34, 0.14);
    crown.castShadow = true;
    bookcaseGroup.add(crown);

    const headerPlaqueTex = track(
      createBrassPlaqueTexture('EL TENDERETE DE LAS RELIQUIAS · VITRINA', 768, 96)
    );
    const headerPlaqueMat = track(
      new THREE.MeshStandardMaterial({
        map: headerPlaqueTex,
        roughness: 0.4,
        metalness: 0.75,
      })
    );
    const headerPlaqueGeo = track(new THREE.BoxGeometry(4.3, 0.42, 0.06));
    const headerPlaque = new THREE.Mesh(headerPlaqueGeo, headerPlaqueMat);
    headerPlaque.position.set(0, totalHeight / 2 + 0.34, shelfDepth / 2 + 0.4);
    bookcaseGroup.add(headerPlaque);

    // 4. Baldas horizontales (Balda Superior y = 0.22, Balda Inferior y = -3.12, Zócalo base)
    const shelfPlankGeo = track(new THREE.BoxGeometry(shelfWidth - 0.3, 0.24, shelfDepth + 0.12));
    const lipTrimGeo = track(new THREE.BoxGeometry(shelfWidth - 0.24, 0.08, 0.08));

    const shelfYPositions = [0.22, -3.12];
    shelfYPositions.forEach((sy) => {
      const plank = new THREE.Mesh(shelfPlankGeo, woodMat);
      plank.position.set(0, sy, 0.04);
      plank.castShadow = true;
      plank.receiveShadow = true;
      bookcaseGroup.add(plank);

      const trim = new THREE.Mesh(lipTrimGeo, darkFrameMat);
      trim.position.set(0, sy + 0.1, shelfDepth / 2 + 0.11);
      bookcaseGroup.add(trim);
    });

    // Zócalo inferior pesado
    const plinthGeo = track(new THREE.BoxGeometry(shelfWidth + 0.5, 0.48, shelfDepth + 0.36));
    const plinth = new THREE.Mesh(plinthGeo, woodMat);
    plinth.position.set(0, -totalHeight / 2 + 0.2, 0.08);
    plinth.receiveShadow = true;
    bookcaseGroup.add(plinth);

    // 5. Divisores verticales internos creando los 6 nichos de la estantería
    const dividerH = 3.18;
    const dividerGeo = track(new THREE.BoxGeometry(0.18, dividerH, shelfDepth - 0.12));
    const rowCentersY = [1.92, -1.45];
    const dividerXs = [-1.72, 1.72];

    rowCentersY.forEach((ry) => {
      dividerXs.forEach((dx) => {
        const div = new THREE.Mesh(dividerGeo, woodMat);
        div.position.set(dx, ry, -0.02);
        div.castShadow = true;
        div.receiveShadow = true;
        bookcaseGroup.add(div);
      });
    });

    // Pequeños libros viejos decorativos apilados en las esquinas de los nichos
    const oldTomeGeo = track(new THREE.BoxGeometry(0.22, 0.95, 0.68));
    const tomeColors = [0x361915, 0x222924, 0x2e2318, 0x3b2219];
    const tomeMats = tomeColors.map((c) =>
      track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0.08 }))
    );
    [
      { x: -4.82, y: 0.82, z: -0.25, rot: 0.08, m: 0 },
      { x: -4.58, y: 0.8, z: -0.25, rot: 0.04, m: 2 },
      { x: 4.82, y: -2.52, z: -0.25, rot: -0.07, m: 1 },
      { x: 4.58, y: -2.54, z: -0.25, rot: -0.02, m: 3 },
    ].forEach((t) => {
      const tome = new THREE.Mesh(oldTomeGeo, tomeMats[t.m]);
      tome.position.set(t.x, t.y, t.z);
      tome.rotation.z = t.rot;
      tome.castShadow = true;
      bookcaseGroup.add(tome);
    });

    // =========================================================================
    // ILUMINACIÓN ATMOSFÉRICA DE ANTICUARIO (FAROL CÁLIDO + VELAS EN ESTANTES)
    // =========================================================================
    const ambientLight = new THREE.AmbientLight(0x302620, 1.35);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xd9b37c, 0x120d0a, 0.65);
    scene.add(hemiLight);

    // Luz principal cálida que proyecta sombras suaves en los nichos
    const keyLight = new THREE.DirectionalLight(0xf3d49b, 1.45);
    keyLight.position.set(2.5, 4.5, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0015;
    scene.add(keyLight);

    // Farol interactivo que sigue suavemente al cursor/dedo
    const lanternLight = new THREE.PointLight(0xe0a952, 9.5, 13, 1.5);
    lanternLight.position.set(0, 0.5, 3.8);
    scene.add(lanternLight);

    // Dos luces tenues cálidas de vela en los extremos para dar volumen a las molduras
    const candleLeft = new THREE.PointLight(0xc96f28, 3.2, 8, 1.8);
    candleLeft.position.set(-4.6, 2.2, 1.8);
    scene.add(candleLeft);

    const candleRight = new THREE.PointLight(0xc96f28, 3.2, 8, 1.8);
    candleRight.position.set(4.6, -1.1, 1.8);
    scene.add(candleRight);

    // =========================================================================
    // LOS 6 OBJETOS MISTERIOSOS EN SUS NICHOS 3D
    // =========================================================================
    const textureLoader = new THREE.TextureLoader();
    const colXs = [-3.42, 0, 3.42];
    const shelfFloorYs = [0.34, -3.0];

    const interactiveMeshes = [];
    const relicEntries = {};

    const pedestalGeo = track(new THREE.BoxGeometry(2.15, 0.14, 1.05));
    const plaqueGeo = track(new THREE.BoxGeometry(1.75, 0.24, 0.06));
    const pegGeo = track(new THREE.CylinderGeometry(0.035, 0.045, 0.18, 10));

    SHELF_RELICS.forEach((relic) => {
      const cx = colXs[relic.shelfCol] ?? 0;
      const floorY = shelfFloorYs[relic.shelfRow] ?? 0.34;
      const shelfLipY = shelfYPositions[relic.shelfRow] ?? 0.22;

      // Dimensiones del relicario/cuadro adaptadas al aspect ratio real de cada imagen
      const maxH = 2.22;
      const maxW = 2.25;
      let artH = maxH;
      let artW = artH * relic.aspect;
      if (artW > maxW) {
        artW = maxW;
        artH = artW / relic.aspect;
      }

      const holderGroup = new THREE.Group();
      const baseZ = -0.04;
      const centerY = floorY + 0.18 + artH / 2;
      holderGroup.position.set(cx, centerY, baseZ);
      // Ligera inclinación natural apoyado en caballete de anticuario
      holderGroup.rotation.x = -0.045;
      bookcaseGroup.add(holderGroup);

      // Pedestal de madera oscura apoyado físicamente en la balda
      const pedestal = new THREE.Mesh(pedestalGeo, darkFrameMat);
      pedestal.position.set(cx, floorY + 0.07, 0.02);
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      bookcaseGroup.add(pedestal);

      // Dos soportes de latón (caballete inferior)
      [-0.55, 0.55].forEach((px) => {
        const peg = new THREE.Mesh(pegGeo, brassTrimMat);
        peg.position.set(cx + px, floorY + 0.16, 0.36);
        peg.rotation.x = Math.PI / 5;
        bookcaseGroup.add(peg);
      });

      // Caja/marco tridimensional tallado del objeto
      const frameThickness = 0.11;
      const frameDepth = 0.18;
      const backingGeo = track(
        new THREE.BoxGeometry(artW + frameThickness * 1.6, artH + frameThickness * 1.6, 0.08)
      );
      const backing = new THREE.Mesh(backingGeo, darkFrameMat);
      backing.position.z = -0.05;
      backing.castShadow = true;
      holderGroup.add(backing);

      // Listones 3D del marco (arriba, abajo, izquierda, derecha)
      const hBarGeo = track(
        new THREE.BoxGeometry(artW + frameThickness * 2, frameThickness, frameDepth)
      );
      const vBarGeo = track(new THREE.BoxGeometry(frameThickness, artH, frameDepth));

      const topBar = new THREE.Mesh(hBarGeo, darkFrameMat);
      topBar.position.set(0, artH / 2 + frameThickness / 2, 0);
      holderGroup.add(topBar);

      const botBar = new THREE.Mesh(hBarGeo, darkFrameMat);
      botBar.position.set(0, -artH / 2 - frameThickness / 2, 0);
      holderGroup.add(botBar);

      const leftBar = new THREE.Mesh(vBarGeo, darkFrameMat);
      leftBar.position.set(-artW / 2 - frameThickness / 2, 0, 0);
      holderGroup.add(leftBar);

      const rightBar = new THREE.Mesh(vBarGeo, darkFrameMat);
      rightBar.position.set(artW / 2 + frameThickness / 2, 0, 0);
      holderGroup.add(rightBar);

      // Filete interior dorado envejecido que brilla al hacer hover/selección
      const rimMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xc5a059,
          emissive: 0xc5a059,
          emissiveIntensity: 0.06,
          roughness: 0.32,
          metalness: 0.85,
        })
      );
      const rimHGeo = track(new THREE.BoxGeometry(artW + 0.05, 0.03, frameDepth + 0.02));
      const rimVGeo = track(new THREE.BoxGeometry(0.03, artH + 0.05, frameDepth + 0.02));

      const rTop = new THREE.Mesh(rimHGeo, rimMat);
      rTop.position.set(0, artH / 2 + 0.012, 0.01);
      const rBot = new THREE.Mesh(rimHGeo, rimMat);
      rBot.position.set(0, -artH / 2 - 0.012, 0.01);
      const rLeft = new THREE.Mesh(rimVGeo, rimMat);
      rLeft.position.set(-artW / 2 - 0.012, 0, 0.01);
      const rRight = new THREE.Mesh(rimVGeo, rimMat);
      rRight.position.set(artW / 2 + 0.012, 0, 0.01);
      holderGroup.add(rTop, rBot, rLeft, rRight);

      // Imagen de alta resolución de la reliquia
      const imgTex = track(textureLoader.load(relic.image));
      imgTex.colorSpace = THREE.SRGBColorSpace;
      imgTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

      const artMat = track(
        new THREE.MeshStandardMaterial({
          map: imgTex,
          roughness: 0.42,
          metalness: 0.05,
          emissive: 0xffffff,
          emissiveMap: imgTex,
          emissiveIntensity: 0.16,
        })
      );
      const artGeo = track(new THREE.PlaneGeometry(artW, artH));
      const artMesh = new THREE.Mesh(artGeo, artMat);
      artMesh.position.z = 0.02;
      artMesh.userData = { relicId: relic.id };
      holderGroup.add(artMesh);

      // Hitbox invisible ligeramente más amplio para facilitar el toque en móvil
      const hitGeo = track(new THREE.BoxGeometry(artW + 0.35, artH + 0.35, 0.35));
      const hitMat = track(
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { relicId: relic.id };
      holderGroup.add(hitMesh);
      interactiveMeshes.push(hitMesh);

      // Placa de latón grabada en el canto frontal de la balda
      const plaqueTex = track(createBrassPlaqueTexture(relic.plaque));
      const plaqueMat = track(
        new THREE.MeshStandardMaterial({
          map: plaqueTex,
          roughness: 0.38,
          metalness: 0.78,
          emissive: 0xc5a059,
          emissiveIntensity: 0.02,
        })
      );
      const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaqueMesh.position.set(cx, shelfLipY, shelfDepth / 2 + 0.14);
      plaqueMesh.userData = { relicId: relic.id };
      bookcaseGroup.add(plaqueMesh);
      interactiveMeshes.push(plaqueMesh);

      // Luz puntual dedicada dentro del nicho
      const cubbyLight = new THREE.PointLight(0xe6b464, 1.35, 4.2, 1.8);
      cubbyLight.position.set(cx, centerY + 0.55, 1.15);
      bookcaseGroup.add(cubbyLight);

      relicEntries[relic.id] = {
        relic,
        holderGroup,
        rimMat,
        artMat,
        plaqueMat,
        cubbyLight,
        baseZ,
        cx,
        centerY,
      };
    });

    // =========================================================================
    // PARTÍCULAS DE POLVO FLOTANDO FRENTE A LA ESTANTERÍA
    // =========================================================================
    const dustCount = 110;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustPhases = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 12;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPositions[i * 3 + 2] = 0.4 + Math.random() * 4.5;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = track(
      new THREE.PointsMaterial({
        size: 0.13,
        map: dustTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // =========================================================================
    // ANIMACIÓN DE CÁMARA GSAP (VISTA GENERAL <-> ZOOM AL OBJETO)
    // =========================================================================
    let camTween = null;

    const focusRelicCamera = (relicId, immediate = false) => {
      if (camTween) camTween.kill();
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / h;
      const isDesktop = w >= 1024;

      if (!relicId || !relicEntries[relicId]) {
        const targetZ = getOverviewCameraZ(aspect);
        camTween = gsap.to(camRig, {
          x: 0,
          y: 0.05,
          z: targetZ,
          lookX: 0,
          lookY: 0.02,
          lookZ: 0,
          panOffsetX: 0,
          panOffsetY: 0,
          duration: immediate ? 0 : 1.0,
          ease: 'power3.inOut',
        });
        return;
      }

      const entry = relicEntries[relicId];
      // En escritorio desplazamos el encuadre ligeramente a la derecha para dejar el objeto
      // en el área izquierda/central mientras la ficha se abre a la derecha.
      // En móvil subimos un poco la cámara para que el objeto quede visible arriba y la ficha abajo.
      const desktopShiftX = isDesktop ? 1.18 : 0;
      const mobileShiftY = isDesktop ? 0 : -0.68;
      const zoomZ = isDesktop ? 3.85 : aspect < 0.6 ? 5.15 : 4.55;

      camTween = gsap.to(camRig, {
        x: entry.cx + desktopShiftX,
        y: entry.centerY + mobileShiftY,
        z: zoomZ,
        lookX: entry.cx + desktopShiftX * 0.82,
        lookY: entry.centerY + mobileShiftY * 0.85,
        lookZ: 0,
        panOffsetX: 0,
        panOffsetY: 0,
        duration: immediate ? 0 : 1.05,
        ease: 'power3.inOut',
      });
    };

    sceneApiRef.current = { focusRelicCamera };

    if (selectedRelicIdRef.current) {
      focusRelicCamera(selectedRelicIdRef.current, true);
    }

    // =========================================================================
    // INTERACCIÓN: RAYCASTER (HOVER + CLIC) Y PARALAJE / ARRASTRE SUAVE
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    const pointerSmooth = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let currentHovered = null;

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

    const getPanBounds = (z) => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const overviewZ = getOverviewCameraZ(w / h);
      const zoomRatio = THREE.MathUtils.clamp(overviewZ / Math.max(z, 3.2), 1, 4.2);
      return {
        maxX: Math.min(5.2, 2.0 + (zoomRatio - 1) * 1.45),
        maxY: Math.min(3.4, 1.3 + (zoomRatio - 1) * 1.0),
      };
    };

    const getMaxZoomOut = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      return getOverviewCameraZ(w / h) + 1.2;
    };

    const dragState = {
      isDown: false,
      hasMoved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
    };

    const updateRaycasterFromEvent = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerSmooth.targetX = pointerNdc.x;
      pointerSmooth.targetY = pointerNdc.y;
    };

    const pickRelic = (clientX, clientY) => {
      updateRaycasterFromEvent(clientX, clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.relicId : null;
    };

    const onPointerDown = (e) => {
      if (e.target !== domEl) return;
      if (camTween) camTween.kill();
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragState.isDown = true;

      if (activePointers.size === 1) {
        dragState.hasMoved = false;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.lastX = e.clientX;
        dragState.lastY = e.clientY;
        updateRaycasterFromEvent(e.clientX, e.clientY);
      } else if (activePointers.size === 2) {
        dragState.hasMoved = true;
        const { dist, midX, midY } = getPinchMetrics();
        prevPinchDist = dist;
        prevPinchMid = { x: midX, y: midY };
      }
    };

    const onPointerMove = (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // Zoom con dos dedos (pinch-to-zoom) + desplazamiento simultáneo
      if (activePointers.size === 2) {
        const { dist, midX, midY } = getPinchMetrics();
        if (prevPinchDist > 0 && dist > 0) {
          const pinchFactor = dist / prevPinchDist;
          const nextZ = THREE.MathUtils.clamp(
            camRig.z / pinchFactor,
            3.35,
            getMaxZoomOut()
          );
          camRig.z = nextZ;

          if (!selectedRelicIdRef.current) {
            const dx = midX - prevPinchMid.x;
            const dy = midY - prevPinchMid.y;
            const panScale = Math.max(0.0045, nextZ * 0.00095);
            const { maxX, maxY } = getPanBounds(nextZ);
            camRig.panOffsetX = THREE.MathUtils.clamp(camRig.panOffsetX - dx * panScale, -maxX, maxX);
            camRig.panOffsetY = THREE.MathUtils.clamp(camRig.panOffsetY + dy * panScale, -maxY, maxY);
          }
        }
        prevPinchDist = dist;
        prevPinchMid = { x: midX, y: midY };
        return;
      }

      updateRaycasterFromEvent(e.clientX, e.clientY);

      if (dragState.isDown && activePointers.size === 1) {
        const dx = e.clientX - dragState.lastX;
        const dy = e.clientY - dragState.lastY;
        if (
          Math.abs(e.clientX - dragState.startX) > 6 ||
          Math.abs(e.clientY - dragState.startY) > 6
        ) {
          dragState.hasMoved = true;
        }
        dragState.lastX = e.clientX;
        dragState.lastY = e.clientY;

        // Permitir desplazar suavemente la vitrina en móvil/escritorio
        if (!selectedRelicIdRef.current) {
          const panScale = Math.max(0.0045, camRig.z * 0.0009);
          const { maxX, maxY } = getPanBounds(camRig.z);
          camRig.panOffsetX = THREE.MathUtils.clamp(camRig.panOffsetX - dx * panScale, -maxX, maxX);
          camRig.panOffsetY = THREE.MathUtils.clamp(camRig.panOffsetY + dy * panScale, -maxY, maxY);
        }
        return;
      }

      if (e.pointerType === 'mouse') {
        const hitId = pickRelic(e.clientX, e.clientY);
        if (hitId !== currentHovered) {
          currentHovered = hitId;
          setHoveredRelicId(hitId);
          renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
          if (hitId) {
            audioEngine.playHover();
          }
        }
      }
    };

    const onPointerUp = (e) => {
      // Ignorar si el toque no comenzó sobre el lienzo 3D (p.ej. al tocar/hacer scroll en la ficha)
      if (!activePointers.has(e.pointerId)) return;

      const wasMultiTouch = activePointers.size > 1;
      activePointers.delete(e.pointerId);

      if (activePointers.size === 1) {
        // Reanclar dedo restante sin saltos tras soltar uno
        const [remaining] = activePointers.values();
        dragState.lastX = remaining.x;
        dragState.lastY = remaining.y;
        prevPinchDist = 0;
        return;
      }

      if (activePointers.size === 0) {
        const wasMoved = dragState.hasMoved;
        dragState.isDown = false;
        prevPinchDist = 0;
        if (wasMoved || wasMultiTouch || e.target !== domEl) return;

        const hitId = pickRelic(e.clientX, e.clientY);
        if (hitId) {
          audioEngine.playClick();
          onSelectRelicRef.current(hitId);
        } else if (selectedRelicIdRef.current) {
          // Pulsar en el fondo vacío de la vitrina vuelve a la vista completa
          audioEngine.playClick();
          onSelectRelicRef.current(null);
        }
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      if (camTween) camTween.kill();
      const zoomFactor = e.deltaY < 0 ? 0.9 : 1.11;
      camRig.z = THREE.MathUtils.clamp(camRig.z * zoomFactor, 3.35, getMaxZoomOut());
      const { maxX, maxY } = getPanBounds(camRig.z);
      camRig.panOffsetX = THREE.MathUtils.clamp(camRig.panOffsetX, -maxX, maxX);
      camRig.panOffsetY = THREE.MathUtils.clamp(camRig.panOffsetY, -maxY, maxY);
    };

    const preventSafariGesture = (e) => e.preventDefault();

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      focusRelicCamera(selectedRelicIdRef.current, true);
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });
    domEl.addEventListener('gesturestart', preventSafariGesture);
    domEl.addEventListener('gesturechange', preventSafariGesture);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      pointerSmooth.x += (pointerSmooth.targetX - pointerSmooth.x) * 0.06;
      pointerSmooth.y += (pointerSmooth.targetY - pointerSmooth.y) * 0.06;

      const isZoomed = Boolean(selectedRelicIdRef.current);
      const parallaxAmp = isZoomed ? 0.12 : 0.36;

      camera.position.set(
        camRig.x + camRig.panOffsetX + pointerSmooth.x * parallaxAmp,
        camRig.y + camRig.panOffsetY + pointerSmooth.y * (parallaxAmp * 0.65),
        camRig.z
      );
      camera.lookAt(
        camRig.lookX + camRig.panOffsetX * 0.85,
        camRig.lookY + camRig.panOffsetY * 0.85,
        camRig.lookZ
      );

      // Farol cálido siguiendo al puntero + ligero parpadeo de llama
      const flicker = Math.sin(elapsed * 5.2) * 0.25 + Math.cos(elapsed * 8.7) * 0.15;
      lanternLight.position.x = pointerSmooth.x * 5.2 + camRig.panOffsetX;
      lanternLight.position.y = pointerSmooth.y * 3.4 + 0.3 + camRig.panOffsetY;
      lanternLight.intensity = 9.2 + flicker;

      candleLeft.intensity = 3.0 + Math.sin(elapsed * 6.5) * 0.35;
      candleRight.intensity = 3.0 + Math.cos(elapsed * 5.9) * 0.35;

      // Animar resaltado y leve levitación del objeto activo / hover
      Object.values(relicEntries).forEach((entry) => {
        const isSelected = selectedRelicIdRef.current === entry.relic.id;
        const isHovered = currentHovered === entry.relic.id;
        const active = isSelected || isHovered;

        const targetZ = entry.baseZ + (isSelected ? 0.24 : isHovered ? 0.15 : 0);
        entry.holderGroup.position.z += (targetZ - entry.holderGroup.position.z) * 0.12;

        const targetRimEmissive = isSelected ? 0.62 : isHovered ? 0.38 : 0.06;
        entry.rimMat.emissiveIntensity +=
          (targetRimEmissive - entry.rimMat.emissiveIntensity) * 0.12;

        const targetArtEmissive = isSelected ? 0.32 : isHovered ? 0.24 : 0.14;
        entry.artMat.emissiveIntensity +=
          (targetArtEmissive - entry.artMat.emissiveIntensity) * 0.12;

        entry.plaqueMat.emissiveIntensity +=
          ((active ? 0.22 : 0.02) - entry.plaqueMat.emissiveIntensity) * 0.12;

        const targetLight = isSelected ? 3.4 : isHovered ? 2.5 : isZoomed ? 0.65 : 1.35;
        entry.cubbyLight.intensity += (targetLight - entry.cubbyLight.intensity) * 0.1;
      });

      // Flotación orgánica de las partículas de polvo
      const posAttr = dustGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < dustCount; i++) {
        const i3 = i * 3;
        arr[i3 + 1] += 0.0028;
        arr[i3] += Math.sin(elapsed * 0.5 + dustPhases[i]) * 0.0015;
        if (arr[i3 + 1] > 4.2) arr[i3 + 1] = -4.2;
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      if (camTween) camTween.kill();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      domEl.removeEventListener('gesturestart', preventSafariGesture);
      domEl.removeEventListener('gesturechange', preventSafariGesture);
      window.removeEventListener('resize', onResize);

      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  // Sincronizar cámara 3D cuando cambia `selectedRelicId` desde UI o gesto atrás
  useEffect(() => {
    sceneApiRef.current?.focusRelicCamera(selectedRelicId, false);
  }, [selectedRelicId]);

  const handleStepRelic = useCallback(
    (dir) => {
      audioEngine.playClick();
      const total = SHELF_RELICS.length;
      const nextIdx =
        selectedIndex === -1 ? 0 : (selectedIndex + dir + total) % total;
      onSelectRelic(SHELF_RELICS[nextIdx].id);
    },
    [selectedIndex, onSelectRelic]
  );

  const hoveredRelic = SHELF_RELICS.find((r) => r.id === hoveredRelicId) || null;

  return (
    <section
      aria-label="La Vieja Vitrina de reliquias"
      className="relative z-20 h-full w-full overflow-hidden select-none"
    >
      {/* Lienzo WebGL 3D de la vieja estantería */}
      <div ref={mountRef} className="h-full w-full touch-none" />

      {/* Encabezado sutil cuando no hay ningún objeto ampliado */}
      {!selectedRelic && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-30 w-full max-w-xl -translate-x-1/2 px-4 text-center sm:top-22">
          <p className="text-[9px] font-medium tracking-[0.32em] text-[#c5a059] uppercase">
            Vitrina Tridimensional · 6 Objetos Catalogados
          </p>
          <h1 className="font-display mt-1 text-lg tracking-[0.14em] text-[#e6e2d8] sm:text-2xl">
            La Vieja Vitrina
          </h1>
          <p className="font-editorial mt-0.5 text-sm italic text-[#e6e2d8]/75 sm:text-base">
            Pulsa sobre cualquier objeto en los estantes para inspeccionar su historia
          </p>
        </div>
      )}

      {/* Etiqueta flotante discreta al pasar el ratón en escritorio */}
      {!selectedRelic && hoveredRelic && (
        <div className="pointer-events-none fixed bottom-22 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-2.5 border border-[#c5a059]/45 bg-[#111115]/92 px-4 py-2 backdrop-blur-md md:flex">
          <Sparkles strokeWidth={1.4} className="h-3.5 w-3.5 text-[#c5a059]" />
          <span className="font-display text-xs tracking-[0.14em] text-[#e6e2d8] uppercase">
            {hoveredRelic.name}
          </span>
          <span className="text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
            · Pulsar para inspeccionar
          </span>
        </div>
      )}

      {/* Selector rápido inferior de placas de latón (ideal en móvil y escritorio) */}
      {!selectedRelic && (
        <div className="fixed inset-x-0 bottom-5 z-30 flex justify-center px-3">
          <div className="archive-scroll flex max-w-full items-center gap-1.5 overflow-x-auto border border-[#c5a059]/25 bg-[#111115]/88 p-1.5 backdrop-blur-md">
            {SHELF_RELICS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => audioEngine.playHover()}
                onClick={() => {
                  audioEngine.playClick();
                  onSelectRelic(item.id);
                }}
                className={`shrink-0 cursor-pointer border px-3 py-1.5 text-[9px] font-medium tracking-[0.2em] uppercase transition-all sm:text-[10px] ${
                  hoveredRelicId === item.id
                    ? 'border-[#c5a059] bg-[#c5a059]/20 text-[#e6e2d8]'
                    : 'border-[#c5a059]/18 bg-[#0b0b0f]/80 text-[#c5a059]/90 hover:border-[#c5a059]/60 hover:text-[#e6e2d8]'
                }`}
              >
                <span className="mr-1.5 text-[#8a8880]">0{idx + 1}</span>
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Ficha de inspección cuando el usuario pulsa un objeto de la vitrina */}
      {selectedRelic && (
        <aside
          ref={cardRef}
          aria-label={`Reliquia: ${selectedRelic.name}`}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-x-3 bottom-3 z-40 flex max-h-[56vh] flex-col border border-[#c5a059]/35 bg-[#111115]/94 shadow-[0_20px_70px_rgba(0,0,0,0.88)] backdrop-blur-xl sm:inset-x-6 sm:bottom-5 lg:top-22 lg:right-7 lg:bottom-7 lg:left-auto lg:max-h-none lg:w-[440px]"
        >
          {/* Cabecera */}
          <div className="flex items-center justify-between border-b border-[#c5a059]/18 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rotate-45 bg-[#c5a059]" />
              <span className="text-[9px] font-medium tracking-[0.26em] text-[#c5a059] uppercase">
                {selectedRelic.code}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStepRelic(-1)}
                title="Objeto anterior"
                aria-label="Objeto anterior"
                className="flex h-7 w-7 cursor-pointer items-center justify-center border border-[#c5a059]/22 text-[#8a8880] transition-colors hover:border-[#c5a059] hover:text-[#e6e2d8]"
              >
                <ChevronLeft strokeWidth={1.5} className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStepRelic(1)}
                title="Siguiente objeto"
                aria-label="Siguiente objeto"
                className="flex h-7 w-7 cursor-pointer items-center justify-center border border-[#c5a059]/22 text-[#8a8880] transition-colors hover:border-[#c5a059] hover:text-[#e6e2d8]"
              >
                <ChevronRight strokeWidth={1.5} className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onSelectRelic(null);
                }}
                title="Alejar cámara y volver a La Vieja Vitrina"
                aria-label="Volver a La Vieja Vitrina"
                className="ml-1 flex h-7 w-7 cursor-pointer items-center justify-center border border-[#c5a059]/25 text-[#8a8880] transition-colors hover:border-[#c5a059] hover:text-[#e6e2d8]"
              >
                <X strokeWidth={1.5} className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Contenido desplazable */}
          <div className="archive-scroll flex-1 space-y-4 overflow-y-auto p-5">
            {/* Imagen de la pieza con botón de ampliar a pantalla completa */}
            <div className="group relative flex items-center justify-center overflow-hidden border border-[#c5a059]/24 bg-[#09090c] p-3">
              <img
                src={selectedRelic.image}
                alt={selectedRelic.name}
                onClick={() => {
                  audioEngine.playClick();
                  onOpenLightbox?.({
                    src: selectedRelic.image,
                    caption: `${selectedRelic.name} — ${selectedRelic.subtitle}`,
                  });
                }}
                className="max-h-36 w-auto cursor-zoom-in object-contain shadow-[0_12px_35px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-[1.03] lg:max-h-56"
              />
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onOpenLightbox?.({
                    src: selectedRelic.image,
                    caption: `${selectedRelic.name} — ${selectedRelic.subtitle}`,
                  });
                }}
                className="absolute right-2.5 bottom-2.5 inline-flex cursor-pointer items-center gap-1.5 border border-[#c5a059]/35 bg-[#070709]/85 px-2.5 py-1 text-[9px] tracking-[0.18em] text-[#c5a059] uppercase backdrop-blur-sm transition-colors hover:bg-[#c5a059] hover:text-[#070709]"
              >
                <Maximize2 strokeWidth={1.4} className="h-3 w-3" />
                <span>Ampliar</span>
              </button>
            </div>

            <div>
              <h2 className="font-display text-xl tracking-[0.08em] text-[#e6e2d8] sm:text-2xl">
                {selectedRelic.name}
              </h2>
              <p className="mt-1 text-[10px] tracking-[0.2em] text-[#c5a059] uppercase">
                {selectedRelic.subtitle}
              </p>
            </div>

            {/* Descripción oficial del objeto escrita por el autor */}
            <p className="font-editorial border-l-2 border-[#c5a059]/55 pl-4 text-lg leading-relaxed text-[#e6e2d8]/92">
              {selectedRelic.description}
            </p>

            {/* Vinculación literaria */}
            <div className="border border-[#c5a059]/18 bg-[#0b0b0f]/85 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-[9px] tracking-[0.22em] text-[#8a8880] uppercase">
                  Relato
                </span>
                <span className="font-display text-xs tracking-[0.06em] text-[#e6e2d8]">
                  {selectedRelic.storyTitle}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 border-t border-[#c5a059]/12 pt-1.5">
                <span className="text-[9px] tracking-[0.22em] text-[#8a8880] uppercase">
                  Volumen
                </span>
                <span className="text-[11px] text-[#c5a059]">{selectedRelic.bookTitle}</span>
              </div>
            </div>

            {/* Acciones */}
            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <a
                href={selectedRelic.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => audioEngine.playClick()}
                className="inline-flex items-center justify-center gap-2 border border-[#c5a059] bg-[#c5a059]/16 px-3.5 py-2.5 text-[10px] font-medium tracking-[0.2em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
              >
                <ShoppingBag strokeWidth={1.4} className="h-3.5 w-3.5" />
                <span>Comprar libro</span>
                <ExternalLink strokeWidth={1.4} className="h-3 w-3 opacity-75" />
              </a>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onExploreNodeInMap?.(selectedRelic.storyNodeId);
                }}
                className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#c5a059]/28 bg-[#0b0b0f]/80 px-3.5 py-2.5 text-[10px] tracking-[0.2em] text-[#e6e2d8]/85 uppercase transition-colors hover:border-[#c5a059] hover:text-[#c5a059]"
              >
                <Compass strokeWidth={1.4} className="h-3.5 w-3.5 text-[#c5a059]" />
                <span>Ver en el mapa</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onSelectRelic(null);
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#c5a059]/16 py-2 text-[9px] tracking-[0.24em] text-[#8a8880] uppercase transition-colors hover:border-[#c5a059]/45 hover:text-[#e6e2d8]"
            >
              <RotateCcw strokeWidth={1.4} className="h-3 w-3" />
              <span>Alejar vista · Volver a La Vieja Vitrina</span>
            </button>
          </div>
        </aside>
      )}
    </section>
  );
}
