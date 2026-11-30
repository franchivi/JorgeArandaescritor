import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Crea una textura procedural suave para partículas de polvo en suspensión.
 */
function createDustTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(230, 226, 216, 0.95)');
  grad.addColorStop(0.35, 'rgba(197, 160, 89, 0.45)');
  grad.addColorStop(1, 'rgba(7, 7, 9, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Crea una textura orgánica de niebla oscura mediante manchas radiales superpuestas.
 */
function createFogTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  const puffs = [
    { x: 0.5, y: 0.5, r: 0.46, a: 0.28 },
    { x: 0.36, y: 0.44, r: 0.32, a: 0.22 },
    { x: 0.64, y: 0.56, r: 0.34, a: 0.2 },
    { x: 0.44, y: 0.62, r: 0.28, a: 0.18 },
    { x: 0.58, y: 0.36, r: 0.26, a: 0.16 },
  ];

  puffs.forEach(({ x, y, r, a }) => {
    const cx = x * size;
    const cy = y * size;
    const rad = r * size;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    g.addColorStop(0, `rgba(180, 174, 162, ${a})`);
    g.addColorStop(0.5, `rgba(90, 86, 82, ${a * 0.42})`);
    g.addColorStop(1, 'rgba(7, 7, 9, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Crea una textura radial cálida para el halo sutil de linterna de farol.
 */
function createLanternGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(197, 160, 89, 0.24)');
  g.addColorStop(0.35, 'rgba(197, 160, 89, 0.09)');
  g.addColorStop(0.7, 'rgba(122, 28, 28, 0.03)');
  g.addColorStop(1, 'rgba(7, 7, 9, 0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function AtmosphereCanvas({ intensity = 1 }) {
  const containerRef = useRef(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070709);
    scene.fog = new THREE.FogExp2(0x070709, 0.042);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
    camera.position.set(0, 0, 14);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      // Fallback silencioso si WebGL no está disponible
      return undefined;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // Iluminación ambiental mínima + luz puntual cálida tipo farol que sigue al ratón
    const ambientLight = new THREE.AmbientLight(0x1b1a1f, 0.9);
    scene.add(ambientLight);

    const lanternLight = new THREE.PointLight(0xc5a059, 6.5, 22, 1.6);
    lanternLight.position.set(0, 0, 6);
    scene.add(lanternLight);

    const rimLight = new THREE.DirectionalLight(0x7a1c1c, 0.35);
    rimLight.position.set(-8, -6, 4);
    scene.add(rimLight);

    // Texturas procedurales
    const dustTexture = createDustTexture();
    const fogTexture = createFogTexture();
    const lanternTexture = createLanternGlowTexture();

    // 1. Halo de linterna sutil siguiendo el puntero
    const lanternMat = new THREE.SpriteMaterial({
      map: lanternTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.72,
    });
    const lanternSprite = new THREE.Sprite(lanternMat);
    lanternSprite.scale.set(14, 14, 1);
    lanternSprite.position.set(0, 0, 2.5);
    scene.add(lanternSprite);

    // 2. Capas de niebla oscura en movimiento orgánico
    const fogGeo = new THREE.PlaneGeometry(18, 18);
    const fogLayers = [];
    const fogLayerCount = 9;

    for (let i = 0; i < fogLayerCount; i++) {
      const mat = new THREE.MeshLambertMaterial({
        map: fogTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.11 + (i % 3) * 0.035,
        color: i % 3 === 0 ? 0x262328 : 0x18181f,
      });
      const mesh = new THREE.Mesh(fogGeo, mat);
      const baseX = (Math.random() - 0.5) * 18;
      const baseY = (Math.random() - 0.5) * 11;
      const baseZ = -7 + i * 1.45;
      mesh.position.set(baseX, baseY, baseZ);
      mesh.rotation.z = Math.random() * Math.PI * 2;
      const scale = 1.0 + Math.random() * 0.95;
      mesh.scale.set(scale, scale, 1);

      scene.add(mesh);
      fogLayers.push({
        mesh,
        mat,
        baseX,
        baseY,
        rotSpeed: (Math.random() - 0.5) * 0.035,
        driftSpeed: 0.12 + Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 3. Partículas de polvo flotando lentamente en profundidad
    const dustCount = 240;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount * 3);

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      dustPositions[i3] = (Math.random() - 0.5) * 28;
      dustPositions[i3 + 1] = (Math.random() - 0.5) * 18;
      dustPositions[i3 + 2] = (Math.random() - 0.5) * 16;

      dustSeeds[i3] = Math.random() * Math.PI * 2; // fase
      dustSeeds[i3 + 1] = 0.06 + Math.random() * 0.18; // velocidad vertical
      dustSeeds[i3 + 2] = 0.25 + Math.random() * 0.45; // amplitud lateral
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

    const dustMat = new THREE.PointsMaterial({
      size: 0.22,
      map: dustTexture,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xe6d8be,
      sizeAttenuation: true,
    });

    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Estado del puntero para efecto linterna y paralaje suave
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handlePointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.targetX = nx;
      pointer.targetY = ny;
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const delta = Math.min(clock.getDelta(), 0.05);

      // Suavizado (lerp) del puntero
      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      // Paralaje sutil de cámara
      camera.position.x = pointer.x * 0.85;
      camera.position.y = pointer.y * 0.55;
      camera.lookAt(0, 0, -2);

      // Luz de farol y halo siguiendo al cursor
      const lightX = pointer.x * 8.5;
      const lightY = pointer.y * 5.0;
      lanternLight.position.x = lightX;
      lanternLight.position.y = lightY;
      lanternLight.intensity = (5.6 + Math.sin(elapsed * 2.1) * 0.45) * intensityRef.current;

      lanternSprite.position.x = lightX * 0.92;
      lanternSprite.position.y = lightY * 0.92;
      lanternMat.opacity = (0.62 + Math.sin(elapsed * 1.4) * 0.06) * intensityRef.current;

      // Movimiento orgánico de la niebla
      for (let i = 0; i < fogLayers.length; i++) {
        const layer = fogLayers[i];
        layer.mesh.rotation.z += layer.rotSpeed * delta;
        layer.mesh.position.x = layer.baseX + Math.sin(elapsed * layer.driftSpeed + layer.phase) * 1.8;
        layer.mesh.position.y = layer.baseY + Math.cos(elapsed * (layer.driftSpeed * 0.7) + layer.phase) * 0.9;
      }

      // Flotación suave del polvo en suspensión
      const posAttr = dustGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < dustCount; i++) {
        const i3 = i * 3;
        const phase = dustSeeds[i3];
        const speedY = dustSeeds[i3 + 1];
        const ampX = dustSeeds[i3 + 2];

        arr[i3] += Math.sin(elapsed * 0.35 + phase) * 0.0022 * ampX;
        arr[i3 + 1] += speedY * delta * 0.42;

        if (arr[i3 + 1] > 9.5) {
          arr[i3 + 1] = -9.5;
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      fogGeo.dispose();
      fogLayers.forEach(({ mat }) => mat.dispose());
      dustGeo.dispose();
      dustMat.dispose();
      lanternMat.dispose();
      dustTexture.dispose();
      fogTexture.dispose();
      lanternTexture.dispose();

      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
    />
  );
}
