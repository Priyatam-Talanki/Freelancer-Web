import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Panel 1 (Top-Left of 2x2 Grid):
 * Exact frame-to-frame kinetic typography loop from reference video (00:17 - 00:20):
 * Types "HELLO" on crisp white with blinking cursor -> flips to dark navy strobe
 * with triple-stacked outline/solid/outline "TALANKI".
 */
export const KineticTypographyTile: React.FC = () => {
  const [phase, setPhase] = useState<'typing' | 'strobe'>('typing');
  const [typed, setTyped] = useState('');

  useEffect(() => {
    const word = 'HELLO.';
    let idx = 0;
    let timer: number;

    const runCycle = () => {
      setPhase('typing');
      setTyped('');
      idx = 0;

      const typeStep = () => {
        idx += 1;
        setTyped(word.slice(0, idx));
        if (idx < word.length) {
          timer = window.setTimeout(typeStep, 210);
        } else {
          timer = window.setTimeout(() => {
            setPhase('strobe');
            timer = window.setTimeout(runCycle, 2100);
          }, 550);
        }
      };

      timer = window.setTimeout(typeStep, 260);
    };

    runCycle();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`relative w-full aspect-[16/10] rounded-xl overflow-hidden border transition-colors duration-200 flex items-center justify-center select-none ${
        phase === 'typing'
          ? 'bg-white border-slate-200 text-[#050E22]'
          : 'bg-[#030A1A] border-sky-500/30 text-white'
      }`}
    >
      {phase === 'typing' ? (
        <div className="flex items-center font-sans font-black text-2xl sm:text-4xl tracking-tight">
          <span>{typed}</span>
          <span className="inline-block w-[3px] h-7 sm:h-9 bg-[#0B5CA8] ml-1 animate-pulse" />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center leading-[0.86] font-sans font-black text-2xl sm:text-4xl tracking-wider uppercase">
          <span
            className="text-transparent opacity-75"
            style={{ WebkitTextStroke: '1.3px rgba(125, 211, 252, 0.85)' }}
          >
            TALANKI
          </span>
          <span className="text-white drop-shadow-[0_0_16px_rgba(56,189,248,0.65)]">
            TALANKI
          </span>
          <span
            className="text-transparent opacity-75"
            style={{ WebkitTextStroke: '1.3px rgba(125, 211, 252, 0.85)' }}
          >
            TALANKI
          </span>
        </div>
      )}

      <span
        className={`absolute bottom-2.5 right-3 text-[10px] font-mono uppercase tracking-wider ${
          phase === 'typing' ? 'text-slate-400' : 'text-sky-400/80'
        }`}
      >
        Kinetic Motion • Loop
      </span>
    </div>
  );
};

/**
 * Panel 2 (Top-Right of 2x2 Grid):
 * Autonomous Aerial Horizon & Procedural Flight Telemetry (matches aerial wide shot in video + talanki.in aerial systems).
 */
export const AerialTelemetryTile: React.FC = () => {
  return (
    <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-[#04132C] select-none group">
      {/* Animated Sky-to-Ocean Aerial Horizon */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #07285A 0%, #1463A8 44%, #67C3F3 54%, #0B3A6E 56%, #051A3B 100%)',
        }}
      />

      {/* Moving Perspective Grid Lines on Ocean Floor */}
      <svg
        viewBox="0 0 400 250"
        className="absolute inset-0 w-full h-full opacity-55"
        preserveAspectRatio="none"
      >
        {/* Distant Mountain Coastline */}
        <path
          d="M0 138 L48 114 L96 130 L156 102 L212 128 L278 108 L342 126 L400 116 L400 138 Z"
          fill="#072044"
        />
        {/* Perspective Flight Corridor Lines */}
        {[-160, -90, -35, 0, 35, 90, 160].map((offset) => (
          <line
            key={offset}
            x1={200 + offset * 0.15}
            y1={138}
            x2={200 + offset * 1.9}
            y2={250}
            stroke="#7DD3FC"
            strokeOpacity="0.38"
            strokeWidth="1"
          />
        ))}
        {[152, 170, 194, 224].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="400"
            y2={y}
            stroke="#38BDF8"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Aerial Gimbal Crosshair HUD */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-24 h-16 border border-sky-300/45 rounded-md flex items-center justify-center relative">
          <div className="w-2 h-2 rounded-full bg-sky-300 shadow-[0_0_10px_#38BDF8]" />
          <span className="absolute -top-4 left-0 text-[9px] font-mono text-sky-200">
            UAV • PITCH +2.4°
          </span>
        </div>
      </div>

      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-sky-100/90">
        <span className="px-2 py-0.5 rounded bg-[#031026]/70 border border-sky-400/25">
          AERIAL SIM • 60 FPS
        </span>
        <span>ALT 142m • HDG 068°</span>
      </div>

      <span className="absolute bottom-2.5 left-3 text-[10px] font-mono text-sky-200/85">
        Autonomous Aerial &amp; Terrain View
      </span>
    </div>
  );
};

/**
 * Panel 3 (Bottom-Left of 2x2 Grid):
 * Real Three.js 3D Low-Poly Voxel Island & Cabin Diorama (Lit vs Clay Model Toggle —
 * matches the side-by-side shaded & white-clay low-poly island house in frame 00:18!).
 */
export const VoxelDioramaThreeTile: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [clayMode, setClayMode] = useState(false);
  const clayRef = useRef(false);

  useEffect(() => {
    clayRef.current = clayMode;
  }, [clayMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1.6, 0.1, 50);
    camera.position.set(5.2, 4.1, 6.2);
    camera.lookAt(0, 0.35, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    host.innerHTML = '';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xe0f2fe, 1.35);
    scene.add(amb);
    const dir = new THREE.DirectionalLight(0xffffff, 1.6);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    const island = new THREE.Group();
    scene.add(island);

    const coloredMats: { mesh: THREE.Mesh; colorMat: THREE.Material; clayMat: THREE.Material }[] = [];
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];

    const addBox = (
      w: number,
      h: number,
      d: number,
      hex: number,
      x: number,
      y: number,
      z: number
    ) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const colorMat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.55,
        metalness: 0.06,
      });
      const clayMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.75,
        metalness: 0.02,
      });
      const mesh = new THREE.Mesh(geo, colorMat);
      mesh.position.set(x, y, z);
      island.add(mesh);
      geos.push(geo);
      mats.push(colorMat, clayMat);
      coloredMats.push({ mesh, colorMat, clayMat });
      return mesh;
    };

    // Ocean Water Base + Island Grass + Sand + Cabin + Roof + Dock + Boat (Voxel Art)
    addBox(3.8, 0.28, 3.8, 0x0ea5e9, 0, -0.35, 0); // Ocean water
    addBox(2.5, 0.34, 2.5, 0x38bdf8, -0.15, -0.14, -0.15); // Shallow lagoon
    addBox(2.2, 0.38, 2.2, 0x22c55e, -0.2, 0.12, -0.2); // Island turf
    addBox(1.35, 0.95, 1.25, 0xf8fafc, -0.25, 0.76, -0.25); // Cabin walls
    addBox(1.58, 0.24, 1.48, 0x0b4f94, -0.25, 1.32, -0.25); // Navy roof tier 1
    addBox(1.12, 0.24, 1.06, 0x0284c7, -0.25, 1.54, -0.25); // Ocean roof peak
    addBox(0.28, 0.48, 0.08, 0x1e3a8a, -0.25, 0.55, 0.39); // Cabin door
    addBox(0.85, 0.1, 0.42, 0xd97706, 0.95, 0.02, 0.55); // Wooden dock
    addBox(0.55, 0.16, 0.32, 0xf97316, 1.25, -0.12, 1.15); // Little voxel boat
    // Voxel pine tree
    addBox(0.18, 0.45, 0.18, 0x78350f, -1.0, 0.52, 0.55);
    addBox(0.56, 0.55, 0.56, 0x15803d, -1.0, 0.95, 0.55);

    const resize = () => {
      if (!host) return;
      const w = host.clientWidth || 360;
      const h = host.clientHeight || 225;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let isDragging = false;
    let prevX = 0;
    let userYaw = 0.42;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      userYaw += (e.clientX - prevX) * 0.012;
      prevX = e.clientX;
    };
    const onUp = () => {
      isDragging = false;
    };

    host.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let lastClay = false;
    const tick = (t: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);

      if (clayRef.current !== lastClay) {
        lastClay = clayRef.current;
        for (const item of coloredMats) {
          item.mesh.material = lastClay ? item.clayMat : item.colorMat;
        }
      }

      if (!isDragging) {
        userYaw += 0.0055;
      }
      island.rotation.y = userYaw;
      island.position.y = Math.sin(t * 0.002) * 0.06;
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      host.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      renderer.dispose();
      host.innerHTML = '';
    };
  }, []);

  return (
    <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-[#EEF5FC] to-[#D6E8FA] select-none">
      <div
        ref={hostRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Voxel Diorama"
      />
      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between pointer-events-none">
        <span className="px-2 py-0.5 rounded bg-white/85 text-[#061A3A] text-[10px] font-mono font-bold shadow-sm">
          THREE.JS VOXEL • DRAG 360°
        </span>
        <button
          type="button"
          onClick={() => setClayMode((v) => !v)}
          className="pointer-events-auto px-2.5 py-1 rounded-full bg-[#061A3A] text-sky-200 text-[10px] font-mono font-semibold hover:bg-[#0B3B78] transition-colors cursor-pointer"
        >
          {clayMode ? 'Show Shaded Color' : 'Show Clay Mesh'}
        </button>
      </div>
    </div>
  );
};

/**
 * Panel 4 (Bottom-Right of 2x2 Grid):
 * Real Three.js 3D Metallic/Shader Sculpted Trio Showcase with signature watermark
 * (matches the 3 rotating 3D models lineup in frame 00:18!).
 */
export const ShaderTrioThreeTile: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1.6, 0.1, 40);
    camera.position.set(0, 0.2, 6.6);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    host.innerHTML = '';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0x93c5fd, 1.15);
    scene.add(amb);
    const key = new THREE.DirectionalLight(0x38bdf8, 2.1);
    key.position.set(4, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4);
    rim.position.set(-5, -2, 4);
    scene.add(rim);

    const g1 = new THREE.IcosahedronGeometry(0.88, 0);
    const m1 = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.18,
      metalness: 0.72,
    });
    const leftMesh = new THREE.Mesh(g1, m1);
    leftMesh.position.x = -2.05;

    const g2 = new THREE.TorusKnotGeometry(0.62, 0.2, 96, 16);
    const m2 = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.15,
      metalness: 0.84,
    });
    const midMesh = new THREE.Mesh(g2, m2);
    midMesh.position.x = 0;

    const g3 = new THREE.OctahedronGeometry(0.9, 0);
    const m3 = new THREE.MeshStandardMaterial({
      color: 0x1e40af,
      roughness: 0.22,
      metalness: 0.78,
    });
    const rightMesh = new THREE.Mesh(g3, m3);
    rightMesh.position.x = 2.05;

    scene.add(leftMesh, midMesh, rightMesh);

    const resize = () => {
      if (!host) return;
      const w = host.clientWidth || 360;
      const h = host.clientHeight || 225;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const tick = (t: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const s = t * 0.0011;
      leftMesh.rotation.set(s * 0.7, s, 0.2);
      midMesh.rotation.set(s * 0.9, s * 1.15, 0);
      rightMesh.rotation.set(s * 0.65, -s * 0.95, -0.2);
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      g1.dispose();
      g2.dispose();
      g3.dispose();
      m1.dispose();
      m2.dispose();
      m3.dispose();
      renderer.dispose();
      host.innerHTML = '';
    };
  }, []);

  return (
    <div
      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-sky-900/20 select-none"
      style={{
        background: 'linear-gradient(135deg, #040D21 0%, #092B5C 52%, #0D4F8B 100%)',
      }}
    >
      <div ref={hostRef} className="w-full h-full" aria-label="Three.js 3D Shader Trio" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="font-serif italic text-lg sm:text-xl text-white/80 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          Priyatam Talanki
        </span>
      </div>
      <span className="pointer-events-none absolute top-2.5 left-3 px-2 py-0.5 rounded bg-black/35 border border-sky-300/20 text-[10px] font-mono text-sky-200">
        REAL-TIME PBR MATERIALS
      </span>
    </div>
  );
};
