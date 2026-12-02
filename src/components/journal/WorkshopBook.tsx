import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  BookOpen,
  Bookmark,
  ArrowUpRight,
  Clock,
  ChevronsDown,
} from 'lucide-react';
import { PortfolioProject } from '../../types';
import { smoothScrollTo } from '../../lib/smoothScroll';
import {
  BookFolioData,
  loadOptionalImage,
  createSurfaceBumpTexture,
  renderFrontCoverTexture,
  renderBackCoverTexture,
  renderLeftFolioTexture,
  renderRightFolioTexture,
} from './bookTextureRenderer';

interface FolioSpread extends BookFolioData {
  project?: PortfolioProject;
}

const WORKSHOP_FOLIOS: FolioSpread[] = [
  {
    id: 'folio-local-business',
    folioNumber: 'Folio I',
    tabLabel: 'Business Site',
    category: 'Workshop Blueprint • Business',
    title: 'Warm Local Business & Service Website',
    subtitle: 'Clear, welcoming pages built so customers trust you in seconds.',
    summary:
      'Designed for clinics, bakeries, architects, consultants, and family businesses who want a website that feels human, loads quickly on mobile phones, and turns visitors into WhatsApp inquiries.',
    idealFor: 'Growing businesses & service firms',
    timeline: '7–10 days',
    packageRef: 'Business (₹8,000)',
    highlights: [
      '5–7 thoughtfully written, easy-to-read pages',
      'Direct WhatsApp & phone inquiry buttons on every screen',
      'Google-friendly local SEO & fast mobile loading',
      '1 full year of friendly post-launch support',
    ],
    craftNote:
      'No confusing animations or tiny dark text—just honest layout, warm contrast, and effortless navigation for every age group.',
    badgeText: 'Most Requested',
  },
  {
    id: 'folio-personal-launch',
    folioNumber: 'Folio II',
    tabLabel: 'Launch & Portfolio',
    category: 'Workshop Blueprint • Starter',
    title: 'Personal Portfolio & Studio Launchpad',
    subtitle: 'A crisp 1–3 page digital calling card that introduces your work with pride.',
    summary:
      'Perfect for freelancers, tutors, photographers, writers, and new founders who need a clean, trustworthy online home without paying agency prices.',
    idealFor: 'Creators, freelancers & first-time websites',
    timeline: '4–6 days',
    packageRef: 'Launch (₹5,000)',
    highlights: [
      '1–3 handcrafted responsive pages',
      'Simple gallery or work showcase layout',
      'Pre-filled WhatsApp inquiry form',
      'Deployed live on fast global hosting',
    ],
    craftNote:
      'We keep the structure simple so you can share one link on WhatsApp, Instagram, or your visiting card and look established immediately.',
    badgeText: 'Quick Start',
  },
  {
    id: 'folio-online-shop',
    folioNumber: 'Folio III',
    tabLabel: 'Online Store',
    category: 'Workshop Blueprint • E-Commerce',
    title: 'Artisan Storefront & Online Catalog',
    subtitle: 'An inviting shop where browsing and checking out feels effortless.',
    summary:
      'Built for clothing brands, handmade goods, specialty foods, and local retailers ready to sell online with clean product pages, shopping cart, order tracking, and Indian payment gateways.',
    idealFor: 'Retailers, makers & D2C brands',
    timeline: '2–4 weeks',
    packageRef: 'E-Commerce (Starting at ₹30,000)',
    highlights: [
      'Organized product catalog with filters & search',
      'UPI, card & net-banking payment gateway integration',
      'Easy dashboard to add products & track orders',
      'Mobile-first checkout built for everyday shoppers',
    ],
    craftNote:
      'Every button, price tag, and cart step is sized generously so customers never get stuck halfway through an order.',
    badgeText: 'Merchant Ready',
  },
  {
    id: 'folio-custom-app',
    folioNumber: 'Folio IV',
    tabLabel: 'Custom App',
    category: 'Workshop Blueprint • Web App',
    title: 'Tailored Web Application & Client Portal',
    subtitle: 'Practical everyday software shaped around how your team actually works.',
    summary:
      'From booking calendars and student portals to inventory dashboards and SaaS tools, we engineer reliable React & Next.js web apps with clean interfaces your staff can learn in five minutes.',
    idealFor: 'Startups, teams & custom workflows',
    timeline: '4–8 weeks',
    packageRef: 'Custom Web App (Starting at ₹60,000)',
    highlights: [
      'Custom user roles, logins & secure database',
      'Clear dashboards without cluttered jargon',
      'Automated emails, WhatsApp alerts & reports',
      '100% source code ownership & documentation',
    ],
    craftNote:
      'We prototype on paper-simple layouts first, test with real users, and write maintainable code you own outright.',
    badgeText: 'Bespoke Craft',
  },
];

export interface WorkshopBookProps {
  projects?: PortfolioProject[];
  onViewProject?: (project: PortfolioProject) => void;
  onRequestSimilar: (planOrTitle: string) => void;
}

const PAGE_W = 3.15;
const PAGE_H = 4.18;
const SEG_X = 42;
const SEG_Y = 28;

interface PhysicsSheet {
  index: number;
  isHard: boolean;
  progress: number;
  grabY: number;
  group: THREE.Group;
  geometry: THREE.BufferGeometry;
  lastRenderedP: number;
}

interface ScrollStop {
  openSheets: number;
  camX: number;
  folioIndex: number; // -1 for front cover, -2 for back cover, 0..M-1 for Folios
  label: string;
}

function smoothstep01(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

/**
 * Applies a comfortable reading pause around each stop before smoothly turning the page.
 */
function dwellEase(f: number, isCoverEdge: boolean): number {
  const dwell = isCoverEdge ? 0.14 : 0.30;
  const half = dwell * 0.5;
  if (f <= half) return 0;
  if (f >= 1 - half) return 1;
  return smoothstep01((f - half) / (1 - dwell));
}

function createSheetMeshes(
  frontTex: THREE.Texture,
  backTex: THREE.Texture,
  bumpTex: THREE.Texture,
  isHard: boolean
): { group: THREE.Group; geometry: THREE.BufferGeometry } {
  const cols = SEG_X + 1;
  const rows = SEG_Y + 1;
  const vertCount = cols * rows;

  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvsFront = new Float32Array(vertCount * 2);
  const uvsBack = new Float32Array(vertCount * 2);

  for (let j = 0; j < rows; j++) {
    const v = j / SEG_Y;
    const y = (v - 0.5) * PAGE_H;
    for (let i = 0; i < cols; i++) {
      const u = i / SEG_X;
      const idx = j * cols + i;

      positions[idx * 3] = u * PAGE_W;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = 0;

      normals[idx * 3] = 0;
      normals[idx * 3 + 1] = 0;
      normals[idx * 3 + 2] = 1;

      uvsFront[idx * 2] = u;
      uvsFront[idx * 2 + 1] = v;

      uvsBack[idx * 2] = 1 - u;
      uvsBack[idx * 2 + 1] = v;
    }
  }

  const indices: number[] = [];
  for (let j = 0; j < SEG_Y; j++) {
    for (let i = 0; i < SEG_X; i++) {
      const a = j * cols + i;
      const b = a + 1;
      const c = (j + 1) * cols + i;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geoFront = new THREE.BufferGeometry();
  geoFront.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geoFront.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geoFront.setAttribute('uv', new THREE.BufferAttribute(uvsFront, 2));
  geoFront.setIndex(indices);

  const geoBack = new THREE.BufferGeometry();
  geoBack.setAttribute('position', geoFront.getAttribute('position'));
  geoBack.setAttribute('normal', geoFront.getAttribute('normal'));
  geoBack.setAttribute('uv', new THREE.BufferAttribute(uvsBack, 2));
  geoBack.setIndex(indices);

  const frontMat = new THREE.MeshStandardMaterial({
    map: frontTex,
    bumpMap: bumpTex,
    bumpScale: isHard ? 0.022 : 0.008,
    roughness: isHard ? 0.62 : 0.86,
    metalness: isHard ? 0.06 : 0.0,
    side: THREE.FrontSide,
  });

  const backMat = new THREE.MeshStandardMaterial({
    map: backTex,
    bumpMap: bumpTex,
    bumpScale: isHard ? 0.018 : 0.008,
    roughness: isHard ? 0.68 : 0.86,
    metalness: isHard ? 0.04 : 0.0,
    side: THREE.BackSide,
  });

  const frontMesh = new THREE.Mesh(geoFront, frontMat);
  const backMesh = new THREE.Mesh(geoBack, backMat);

  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;

  const group = new THREE.Group();
  group.add(frontMesh);
  group.add(backMesh);

  return { group, geometry: geoFront };
}

function deformSheetGeometry(sheet: PhysicsSheet, totalSheets: number) {
  const effectiveP = Math.max(0, Math.min(1, sheet.progress));
  const grabY = sheet.grabY;

  const posAttr = sheet.geometry.getAttribute('position') as THREE.BufferAttribute;
  const pos = posAttr.array as Float32Array;

  const cols = SEG_X + 1;
  const rows = SEG_Y + 1;
  const du = PAGE_W / SEG_X;

  const layerGap = 0.015;
  const rightStackZ = (totalSheets - 1 - sheet.index) * layerGap;
  const leftStackZ = sheet.index * layerGap;
  const baseSpineZ = rightStackZ * (1 - effectiveP) + leftStackZ * effectiveP;

  if (sheet.isHard) {
    // Heavy rigid leather hardcover board swing
    const theta = Math.PI * effectiveP;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const liftZ = Math.sin(Math.PI * effectiveP) * 0.06;

    for (let j = 0; j < rows; j++) {
      const y = (j / SEG_Y - 0.5) * PAGE_H;
      for (let i = 0; i < cols; i++) {
        const r = (i / SEG_X) * PAGE_W;
        const idx = (j * cols + i) * 3;
        pos[idx] = r * cosT;
        pos[idx + 1] = y;
        pos[idx + 2] = baseSpineZ + liftZ + r * sinT;
      }
    }
  } else {
    // Soft cotton paper inextensible curve with bottom-corner human curl
    const sinGlobal = Math.sin(Math.PI * effectiveP);

    for (let j = 0; j < rows; j++) {
      const vNorm = (j / SEG_Y) * 2 - 1;
      const y = (j / SEG_Y - 0.5) * PAGE_H;

      const distFromThumb = Math.abs(vNorm - grabY);
      const diagonalOffset = (0.86 - distFromThumb * 0.72) * 0.17 * sinGlobal;
      const rowP = Math.max(0, Math.min(1, effectiveP + diagonalOffset));
      const sinRow = Math.sin(Math.PI * rowP);

      let curX = 0;
      let curZ = baseSpineZ;

      for (let i = 0; i < cols; i++) {
        const idx = (j * cols + i) * 3;
        pos[idx] = curX;
        pos[idx + 1] = y;
        pos[idx + 2] = curZ;

        if (i < SEG_X) {
          const uMid = (i + 0.5) / SEG_X;
          const edgeCurl = (uMid - 0.28) * (1 - 1.35 * rowP) * 0.94 * sinRow;
          const bellyArch = Math.sin(Math.PI * uMid) * 0.36 * sinRow;
          const localTheta = Math.max(
            0,
            Math.min(Math.PI, Math.PI * rowP + edgeCurl + bellyArch)
          );

          curX += du * Math.cos(localTheta);
          curZ += du * Math.sin(localTheta);
        }
      }
    }
  }

  posAttr.needsUpdate = true;
  sheet.geometry.computeVertexNormals();
  sheet.lastRenderedP = effectiveP;
}

/**
 * Scroll-Driven Sticky 3D Book:
 * - Enters as a closed Pebbled Leather Front Cover.
 * - Opens as you scroll down, turns every Cotton Paper page with 3D curved physics,
 *   and closes onto its Pebbled Leather Back Cover at the end of the section!
 * - On Mobile (< 768px): zooms cleanly to full-screen single-page framing, gliding
 *   across the real center spine from Left Page -> Right Page -> 3D Page Turn -> Close!
 */
export const WorkshopBook: React.FC<WorkshopBookProps> = ({
  projects = [],
  onViewProject,
  onRequestSimilar,
}) => {
  const spreads: FolioSpread[] =
    projects.length > 0
      ? projects.map((project, idx) => ({
          id: project.id,
          folioNumber: `Folio ${idx + 1}`,
          tabLabel: project.title.slice(0, 18),
          category: project.category,
          title: project.title,
          subtitle: project.client?.company
            ? `Crafted for ${project.client.company}`
            : 'Delivered Studio Project',
          summary: project.description,
          idealFor: `${project.experienceLevel} Scope`,
          timeline: project.duration,
          packageRef: `₹${project.budget.min.toLocaleString('en-IN')} – ₹${project.budget.max.toLocaleString('en-IN')}`,
          highlights: project.requiredSkills.map((s) => `Engineered with ${s}`),
          craftNote:
            'Delivered with clean documentation, responsive testing, and full source ownership.',
          badgeText: 'Client Work',
          project,
        }))
      : WORKSHOP_FOLIOS;

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const isMobileRef = useRef<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const [isMobile, setIsMobile] = useState<boolean>(isMobileRef.current);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [activeStageInfo, setActiveStageInfo] = useState<{
    folioIndex: number;
    label: string;
    pct: number;
  }>({
    folioIndex: -1,
    label: 'Front Cover',
    pct: 0,
  });

  useEffect(() => {
    const onResize = () => {
      const m = window.innerWidth < 768;
      isMobileRef.current = m;
      setIsMobile((prev) => (prev !== m ? m : prev));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Build scroll stops dynamically for Desktop (2-page spread) vs Mobile (full-screen page pan + turn)
  const buildStops = useCallback(
    (mobile: boolean): ScrollStop[] => {
      const M = spreads.length;
      if (!mobile) {
        const list: ScrollStop[] = [
          { openSheets: 0, camX: PAGE_W * 0.5, folioIndex: -1, label: 'Front Cover' },
        ];
        for (let f = 0; f < M; f++) {
          list.push({
            openSheets: f + 1,
            camX: 0,
            folioIndex: f,
            label: `${spreads[f].folioNumber} of ${M}`,
          });
        }
        list.push({
          openSheets: M + 1,
          camX: -PAGE_W * 0.5,
          folioIndex: -2,
          label: 'Back Cover',
        });
        return list;
      } else {
        // Mobile: zooms in so each page fills ~88% of phone width, panning Left -> Right -> Turn!
        const list: ScrollStop[] = [
          { openSheets: 0, camX: PAGE_W * 0.5, folioIndex: -1, label: 'Front Cover' },
        ];
        for (let f = 0; f < M; f++) {
          list.push({
            openSheets: f + 1,
            camX: -PAGE_W * 0.48,
            folioIndex: f,
            label: `${spreads[f].folioNumber} • Story`,
          });
          list.push({
            openSheets: f + 1,
            camX: PAGE_W * 0.48,
            folioIndex: f,
            label: `${spreads[f].folioNumber} • Specs`,
          });
        }
        list.push({
          openSheets: M + 1,
          camX: -PAGE_W * 0.5,
          folioIndex: -2,
          label: 'Back Cover',
        });
        return list;
      }
    },
    [spreads]
  );

  // Clicking a bookmark smoothly scrolls the window to that exact stop on the scroll runway!
  const scrollToBookmark = (targetFolioIndex: number) => {
    const track = scrollTrackRef.current;
    if (!track) return;
    const stops = buildStops(isMobileRef.current);
    const maxSeg = Math.max(1, stops.length - 1);

    let stopIdx = 0;
    if (targetFolioIndex === -1) {
      stopIdx = 0;
    } else if (targetFolioIndex === -2) {
      stopIdx = maxSeg;
    } else {
      const found = stops.findIndex((s) => s.folioIndex === targetFolioIndex);
      if (found >= 0) stopIdx = found;
    }

    const rect = track.getBoundingClientRect();
    const trackTopAbs = window.scrollY + rect.top;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = trackTopAbs + (stopIdx / maxSeg) * scrollable;

    smoothScrollTo(targetY);
  };

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;

    // 1. Transparent WebGL Scene (graceful fallback if WebGL is blocked on older devices)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1.5, 0.5, 45);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    host.innerHTML = '';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none'; // Pure natural scroll on PC & Mobile!
    host.appendChild(renderer.domElement);

    // 2. Studio Lighting + Natural Drop Shadow Onto Page
    const ambient = new THREE.AmbientLight(0xfff6e8, 1.48);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff2dc, 1.42);
    keyLight.position.set(2.8, -2.2, 8.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 16;
    const d = 5.0;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0012;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf5e2c8, 0.55);
    fillLight.position.set(-4.0, 2.5, 6.0);
    scene.add(fillLight);

    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    const deskGeo = new THREE.PlaneGeometry(16, 12);
    const deskMat = new THREE.ShadowMaterial({ opacity: 0.17 });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.position.z = -0.06;
    deskMesh.receiveShadow = true;
    bookGroup.add(deskMesh);

    const spineGeo = new THREE.CylinderGeometry(
      0.09,
      0.09,
      PAGE_H + 0.06,
      20,
      1,
      false,
      0,
      Math.PI
    );
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0x432614,
      roughness: 0.65,
      metalness: 0.05,
    });
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineMesh.rotation.y = -Math.PI / 2;
    spineMesh.position.set(0, 0, -0.01);
    bookGroup.add(spineMesh);

    const disposableTextures: THREE.Texture[] = [];
    const disposableGeos: THREE.BufferGeometry[] = [deskGeo, spineGeo];
    let builtSheets: PhysicsSheet[] = [];

    let targetCamZ = 11.4;
    let currentCamZ = 11.4;

    const updateCameraFraming = () => {
      if (!host) return;
      const w = host.clientWidth || 800;
      const h = host.clientHeight || 520;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;

      const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
      const mobileNow = w < 768;

      if (mobileNow) {
        // Mobile: fill ~96% of available width/height so the book feels bold & easy to read
        const desiredWidth = PAGE_W * 1.04;
        const fitHeightZ = (PAGE_H * 0.53) / Math.tan(halfFovRad);
        const fitWidthZ = (desiredWidth * 0.5) / (Math.tan(halfFovRad) * aspect);
        targetCamZ = Math.max(fitHeightZ, fitWidthZ);
      } else {
        // Desktop/Tablet: larger, more commanding 2-page open book spread
        const desiredWidth = PAGE_W * 2.06;
        const fitHeightZ = (PAGE_H * 0.535) / Math.tan(halfFovRad);
        const fitWidthZ = (desiredWidth * 0.5) / (Math.tan(halfFovRad) * aspect);
        targetCamZ = Math.max(fitHeightZ, fitWidthZ);
      }
      camera.updateProjectionMatrix();
    };

    let isBookNearViewport = true;
    let needsInitialDraw = true;

    const resizeObserver = new ResizeObserver(() => {
      updateCameraFraming();
      needsInitialDraw = true;
    });
    resizeObserver.observe(host);
    updateCameraFraming();

    // 3. Load Real Leather & Cotton Paper Textures -> Build M + 1 Physical Sheets
    // Sheet 0 (Hard): Front = Outer Front Leather Cover, Back = Folio I Left
    // Sheet 1..M-1 (Soft): Front = Folio k Right, Back = Folio k+1 Left
    // Sheet M (Hard): Front = Folio M Right, Back = Outer Back Leather Cover!
    (async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Ignore
        }
      }

      const [leatherImg, paperImg] = await Promise.all([
        loadOptionalImage('/textures/leather-cover.jpg'),
        loadOptionalImage('/textures/cotton-paper.jpg'),
      ]);

      if (disposed) return;

      const leatherBump = createSurfaceBumpTexture('leather');
      const paperBump = createSurfaceBumpTexture('paper');
      disposableTextures.push(leatherBump, paperBump);

      const M = spreads.length;
      const sheets: PhysicsSheet[] = [];

      for (let i = 0; i < M + 1; i++) {
        let frontTex: THREE.Texture;
        let backTex: THREE.Texture;
        const isHard = i === 0 || i === M;

        if (i === 0) {
          frontTex = renderFrontCoverTexture(leatherImg);
          backTex = renderLeftFolioTexture(spreads[0], 1, paperImg, false);
        } else if (i < M) {
          frontTex = renderRightFolioTexture(spreads[i - 1], (i - 1) * 2 + 2, paperImg);
          backTex = renderLeftFolioTexture(spreads[i], i * 2 + 1, paperImg, false);
        } else {
          frontTex = renderRightFolioTexture(spreads[M - 1], (M - 1) * 2 + 2, paperImg);
          backTex = renderBackCoverTexture(leatherImg);
        }

        disposableTextures.push(frontTex, backTex);

        const bump = isHard ? leatherBump : paperBump;
        const { group, geometry } = createSheetMeshes(frontTex, backTex, bump, isHard);
        disposableGeos.push(geometry);

        const sheetObj: PhysicsSheet = {
          index: i,
          isHard,
          progress: 0, // Starts completely closed on Front Leather Cover!
          grabY: -0.58, // Natural bottom-corner curl lift
          group,
          geometry,
          lastRenderedP: -1,
        };

        deformSheetGeometry(sheetObj, M + 1);
        bookGroup.add(group);
        sheets.push(sheetObj);
      }

      builtSheets = sheets;
      currentCamZ = targetCamZ;
      needsInitialDraw = true;
    })();

    // Track visibility so WebGL sleeps with 0% GPU load when user scrolls far past the book
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          isBookNearViewport = entry.isIntersecting;
          if (isBookNearViewport) needsInitialDraw = true;
        }
      },
      { rootMargin: '320px 0px' }
    );
    if (scrollTrackRef.current) {
      io.observe(scrollTrackRef.current);
    }

    // 4. Critically-Damped 60/120fps Spring Scroll-Driven Physics Loop
    let smoothScroll = 0;
    let scrollVel = 0;
    let initializedScroll = false;
    let currentCamX = PAGE_W * 0.5;
    let camVelX = 0;
    let prevClock = performance.now();
    let lastReportedLabel = '';
    let lastReportedPct = -1;

    const tick = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);

      const dt = Math.min(0.035, Math.max(0.001, (now - prevClock) / 1000));
      prevClock = now;

      if (!isBookNearViewport && !needsInitialDraw) {
        return;
      }

      const trackEl = scrollTrackRef.current;
      let rawScroll = 0;
      if (trackEl) {
        const rect = trackEl.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        rawScroll = Math.max(0, Math.min(1, -rect.top / scrollable));
      }

      if (!initializedScroll) {
        smoothScroll = rawScroll;
        initializedScroll = true;
      } else {
        // Critically-damped spring (omega = 13.5) for ultra-fluid acceleration & settling
        const omega = 13.5;
        const accel = omega * omega * (rawScroll - smoothScroll) - 2 * omega * scrollVel;
        scrollVel += accel * dt;
        smoothScroll += scrollVel * dt;
        smoothScroll = Math.max(0, Math.min(1, smoothScroll));
      }

      const stops = buildStops(isMobileRef.current);
      const maxSeg = Math.max(1, stops.length - 1);
      const scaled = smoothScroll * maxSeg;
      const segIdx = Math.min(maxSeg - 1, Math.floor(scaled));
      const segFrac = scaled - segIdx;

      const stopA = stops[segIdx];
      const stopB = stops[segIdx + 1];
      const isCoverTransition = segIdx === 0 || segIdx === maxSeg - 1;
      const easedF = dwellEase(segFrac, isCoverTransition);

      // Update each physical sheet's progress from scroll choreography
      for (let i = 0; i < builtSheets.length; i++) {
        const sh = builtSheets[i];
        let desiredP = 0;

        if (i < stopA.openSheets) {
          desiredP = 1;
        } else if (i >= stopB.openSheets) {
          desiredP = 0;
        } else {
          // This exact sheet is turning during the current scroll segment!
          desiredP = easedF;
        }

        sh.progress = desiredP;
        if (Math.abs(sh.progress - sh.lastRenderedP) > 0.0003) {
          deformSheetGeometry(sh, builtSheets.length);
        }
      }

      // Critically-damped spring camera pan across spine
      const desiredCamX = stopA.camX + (stopB.camX - stopA.camX) * easedF;
      const camOmega = 15;
      const camAccel = camOmega * camOmega * (desiredCamX - currentCamX) - 2 * camOmega * camVelX;
      camVelX += camAccel * dt;
      currentCamX += camVelX * dt;
      currentCamZ += (targetCamZ - currentCamZ) * Math.min(1, dt * 10);

      // Gentle 3D reading tilt while open, settling flat when closed
      const openness = Math.sin(Math.PI * smoothScroll);
      bookGroup.rotation.x = -0.055 * openness;

      camera.position.set(currentCamX, -0.18, currentCamZ);
      camera.lookAt(currentCamX, 0, 0);

      // Only issue GPU draw when scrolling/settling or on initial/resize draw
      const isSettled =
        !needsInitialDraw &&
        Math.abs(rawScroll - smoothScroll) < 0.00015 &&
        Math.abs(scrollVel) < 0.0003 &&
        Math.abs(desiredCamX - currentCamX) < 0.0004 &&
        Math.abs(targetCamZ - currentCamZ) < 0.0004;

      if (!isSettled) {
        renderer.render(scene, camera);
        needsInitialDraw = false;
      }

      // Sync lightweight UI status bar only when stage or rounded % changes
      const nearestStop = segFrac < 0.5 ? stopA : stopB;
      const roundedPct = Math.round(smoothScroll * 100);
      if (nearestStop.label !== lastReportedLabel || Math.abs(roundedPct - lastReportedPct) >= 2) {
        lastReportedLabel = nearestStop.label;
        lastReportedPct = roundedPct;
        setActiveStageInfo({
          folioIndex: nearestStop.folioIndex,
          label: nearestStop.label,
          pct: roundedPct,
        });
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      disposableTextures.forEach((t) => t.dispose());
      disposableGeos.forEach((g) => g.dispose());
      deskMat.dispose();
      spineMat.dispose();
      renderer.dispose();
      host.innerHTML = '';
    };
  }, [spreads.length, buildStops]);

  const activeFolio =
    activeStageInfo.folioIndex >= 0 ? spreads[activeStageInfo.folioIndex] : null;

  // Clean 2D Static Fallback if visitor's browser has WebGL disabled
  if (webglUnavailable) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {spreads.map((sp) => (
          <div key={sp.id} className="journal-sheet rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold block mb-2">
                {sp.folioNumber} • {sp.timeline}
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#2B231D] mb-2">{sp.title}</h3>
              <p className="text-sm text-[#5E5146] leading-relaxed mb-4">{sp.summary}</p>
            </div>
            <div className="pt-4 border-t border-dashed border-[#D8CCB8] flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-[#2F5233]">{sp.packageRef}</span>
              <button
                type="button"
                onClick={() => onRequestSimilar(sp.packageRef)}
                className="btn-workshop-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Inquire</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    /* Tall Scroll Runway: scrolling vertically opens the book, turns all pages, and closes it! */
    <div
      ref={scrollTrackRef}
      className="relative w-full"
      style={{ height: isMobile ? '540vh' : '440vh' }}
    >
      {/* Sticky Viewport Stage — sits cleanly below compact Dynamic Island capsule */}
      <div className="sticky top-[4.4rem] sm:top-[4.6rem] h-[calc(100dvh-4.6rem)] sm:h-[calc(100vh-4.8rem)] flex flex-col justify-between py-1">
        {/* Top Chapter Bookmark Strip (Click any bookmark to scroll smoothly to that page) */}
        <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar px-2 py-1 shrink-0">
          <button
            type="button"
            onClick={() => scrollToBookmark(-1)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-mono whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
              activeStageInfo.folioIndex === -1
                ? 'bg-[#5A361F] text-[#FBF8F1] border-[#3F2412] shadow-sm'
                : 'warm-glass-pill text-[#5E5146] hover:text-[#2B231D]'
            }`}
          >
            <BookOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Front Cover</span>
          </button>

          {spreads.map((spread, idx) => {
            const active = activeStageInfo.folioIndex === idx;
            return (
              <button
                key={spread.id}
                type="button"
                onClick={() => scrollToBookmark(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-mono whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#A64B2A] text-[#FBF8F1] border-[#863A1F] shadow-sm'
                    : 'warm-glass-pill text-[#5E5146] hover:text-[#2B231D]'
                }`}
              >
                <Bookmark className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${active ? 'fill-current' : ''}`} />
                <span>{spread.folioNumber}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => scrollToBookmark(-2)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-mono whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
              activeStageInfo.folioIndex === -2
                ? 'bg-[#5A361F] text-[#FBF8F1] border-[#3F2412] shadow-sm'
                : 'warm-glass-pill text-[#5E5146] hover:text-[#2B231D]'
            }`}
          >
            <span>Back Cover</span>
          </button>
        </div>

        {/* Free-Standing 3D Book Stage (Wider & Taller so the book renders larger) */}
        <div className="relative flex-1 min-h-0 w-full max-w-[1400px] mx-auto flex items-center justify-center">
          <div
            ref={canvasHostRef}
            className="w-full h-full"
            aria-label="Scroll-driven 3D Workshop Book"
          />
        </div>

        {/* Bottom Floating Glass Progress & Action Pill */}
        <div className="max-w-2xl w-full mx-auto px-2 shrink-0">
          <div className="warm-glass-island rounded-2xl px-4 py-2.5 sm:py-3 flex flex-col gap-2">
            {/* Thin Book Scroll Progress Bar */}
            <div className="w-full h-1 bg-[#E3D7C3] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#A64B2A] via-[#C28B37] to-[#2F5233] transition-all duration-150"
                style={{ width: `${activeStageInfo.pct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ChevronsDown className="w-4 h-4 text-[#A64B2A] shrink-0 animate-bounce" />
                <span className="text-xs font-mono font-bold text-[#2B231D] truncate">
                  {activeStageInfo.label}
                </span>
                {activeFolio && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-[#2F5233] font-bold">
                    • <Clock className="w-3 h-3 text-[#A64B2A]" /> {activeFolio.packageRef}
                  </span>
                )}
              </div>

              {activeFolio ? (
                <div className="flex items-center gap-2 shrink-0">
                  {activeFolio.project && onViewProject && (
                    <button
                      type="button"
                      onClick={() => onViewProject(activeFolio.project!)}
                      className="btn-workshop-secondary px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      Details
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRequestSimilar(activeFolio.packageRef)}
                    className="btn-workshop-primary px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Inquire ({activeFolio.folioNumber})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <span className="text-[11px] font-editorial italic text-[#5E5146] shrink-0">
                  {activeStageInfo.folioIndex === -1
                    ? 'Scroll down to open book'
                    : 'Book closed • Keep scrolling ↓'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
