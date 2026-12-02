---
name: creative-3d-web-experience
description: Blueprint and prompt-driven engineering system for building high-impact 3D, scroll-driven, and spatial web experiences using Three.js, React Three Fiber, GSAP, and AI coding agents, captured from Alagappan SP (@genz.webdeveloper / alagappan567).
---

# Creative 3D Web Experience Engineering

This skill captures the complete architecture, interaction patterns, performance strategies, and AI agent prompting methodology pioneered by **Alagappan SP** ([@alagappan567](https://github.com/alagappan567) / `@genz.webdeveloper` / Moon Films).

It provides a repeatable blueprint for building viral, studio-grade 3D and scroll-driven websites (e.g. *Matchday Arena 3D*, *Cineverse*, *ÉCORCE Parfums*, *NOOLAM Silk*, *Vinara Infra*, *Roselle Lip Lab*) using standard browser technologies and AI coding agents.

---

## 1. Core Architecture & Tech Stack

The architecture avoids monolithic game engines (like Unity/Unreal WebGL exports) in favor of lightweight, static, edge-deployable web stacks with instant load times:

| Layer | Recommended Technology | Purpose |
|---|---|---|
| **Framework** | Next.js 15 (App Router) / React 19, TypeScript | Server components, static routing, edge deployment |
| **3D Engine** | Three.js + React Three Fiber (R3F) + Drei | Scene graph, GPU instancing, PBR materials, custom shaders |
| **Motion & Scroll** | GSAP + ScrollTrigger + Lenis Smooth Scroll | Kinetic animations, scroll scrubbing, inertial drag |
| **Styling** | Tailwind CSS + Motion (Framer Motion) | Responsive glassmorphism, mobile layout states, HUD overlays |
| **3D / Video Overlays** | CSS3DRenderer + Alpha-masked WebGL Canvas | Embedding real DOM/YouTube video players inside 3D space |
| **Assets & Lighting** | WebP textures, Poly Haven CC0 HDRIs, GLB models | PBR photorealism with minimal payload (~7MB - 12MB total) |

---

## 2. The AI Agent Pair-Programming Loop ("The Alagappan Loop")

Showcase builds are built not with sprawling 10-page prompts, but through rapid, iterative visual feedback loops with AI coding agents (Claude Code, Antigravity, etc.):

```mermaid
flowchart LR
    A["1. Reference Video / Breakdown"] --> B["2. Scaffold Section"]
    B --> C["3. Browser Screenshot"]
    C --> D["4. 1-Sentence Directive Prompt"]
    D --> E["5. Code Edit & Verify"]
    E --> C
    E --> F["6. Global Rules & Optimization"]
```

### Key Principles of the Prompt Loop:
1. **The Screenshot-Driven Directive**:
   - Don't write abstract paragraphs. Attach a screenshot of the current build and write a single, precise sentence:
     - *"Remove the empty white space between the hero and the arc."*
     - *"Tilt these cards toward the cursor with a soft shadow."*
     - *"On mobile, turn this grid into a horizontal swipe row with snap points."*
2. **Section-by-Section Staging**:
   - Build one visual landmark at a time (Preloader → Hero Ring → Draggable Arc → 3D Detail View → Sound/HUD).
3. **Site-Wide Architectural Directives**:
   - Establish cross-cutting constraints early:
     - *"The camera must never clip through walls or floors; clamp position to hall interior bounds along straight-line trajectories."*
     - *"One single animation clock: GSAP ticker drives Lenis, ScrollTrigger, and Three.js."*

---

## 3. Signature Interaction Archetypes & Architectural Patterns

### Pattern A: The Unified Animation Clock (Zero 1-Frame Jitter)
Desynchronization between smooth scroll (Lenis), scroll triggers (GSAP), and WebGL rendering (Three.js) causes subtle 1-frame micro-stutters. Solve this by driving everything through a single master clock:

```typescript
// Single master clock pattern
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export function setupUnifiedClock(lenis: Lenis, renderScene: (time: number) => void) {
  // Turn off Lenis and Three.js default requestAnimationFrame loops
  lenis.stop();
  
  gsap.ticker.add((time: number) => {
    // 1. Advance smooth scroll
    lenis.raf(time * 1000);
    // 2. Update scroll-dependent triggers
    ScrollTrigger.update();
    // 3. Render 3D frame at exact synced timestamp
    renderScene(time);
  });
  
  gsap.ticker.lagSmoothing(0); // Prevent lag jumps on tab focus switch
}
```

---

### Pattern B: The Cylindrical 3D Arc / Ring Carousel
Used in *Cineverse* (curved ring of screens), *ÉCORCE* (diagonal extrait arc), and *NOOLAM* (fanned saree cards):

```typescript
// Math for positioning items along a 3D cylindrical arc with drag momentum
function calculateArcPosition(index: number, activeOffset: number, totalItems: number) {
  const d = index - activeOffset; // Distance from active center item
  const angleStep = (Math.PI * 2) / 12; // Angular spacing
  const angle = d * angleStep;
  
  const radius = 6.5; // Radius of 3D cylinder
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius - radius; // Curve away from camera
  const y = -Math.abs(d) * 0.15; // Optional subtle bow / elevation drop
  
  const rotationY = -angle; // Face toward circle center
  const scale = Math.max(0.65, 1 - Math.abs(d) * 0.12);
  const opacity = Math.max(0, 1 - Math.abs(d) * 0.28);
  
  return { x, y, z, rotationY, scale, opacity, isCenter: Math.abs(d) < 0.5 };
}
```

---

### Pattern C: Spatial Camera Flights & Anti-Clip Physics
Used in *Matchday Arena* (aerial → stand → block → seat view) and *Cineverse* (hall overview → seat view):

```text
Flight Camera Algorithm:
1. Target Camera Pose = (targetPosition, targetLookAt)
2. Always move camera along a DIRECT STRAIGHT LINE between current pose and target.
   (Curved bezier paths cut through roofs, stands, and theatre walls).
3. Every frame clamp:
   position.x = clamp(position.x, minX + margin, maxX - margin)
   position.y = clamp(position.y, minY + margin, maxY - margin)
   position.z = clamp(position.z, minZ + margin, maxZ - margin)
4. Smooth ease: easeInOutCubic with duration scaled by distance (1.2s - 2.4s).
5. When arriving at seat: lock position, enable first-person yaw/pitch look controls only.
```

---

### Pattern D: Single Persistent 3D Object Across Scroll Sections
In *ÉCORCE Maison de Parfum*, a single 3D perfume bottle stays alive across the entire experience, smoothly travelling and docking into placeholder DOM elements across different page sections:

```typescript
// Mapping DOM element screen coordinates to 3D Three.js World Space
function sync3DObjectToDOMElement(element: HTMLElement, object3D: THREE.Object3D, camera: THREE.Camera) {
  const rect = element.getBoundingClientRect();
  
  // Normalized Device Coordinates (-1 to +1)
  const ndcX = ((rect.left + rect.width / 2) / window.innerWidth) * 2 - 1;
  const ndcY = -(((rect.top + rect.height / 2) / window.innerHeight) * 2 - 1);
  
  const vector = new THREE.Vector3(ndcX, ndcY, 0.5);
  vector.unproject(camera);
  
  const dir = vector.sub(camera.position).normalize();
  const distance = -camera.position.z / dir.z; // Project to Z=0 plane
  const worldPos = camera.position.clone().add(dir.multiplyScalar(distance));
  
  object3D.position.copy(worldPos);
}
```

---

### Pattern E: Ultra-Scale GPU Instancing + Focused LOD
Rendering 50,000+ stadium seats or thousands of items at 60fps on mobile:

```typescript
// 1. Far Detail: All seats rendered via InstancedMesh (1 single draw call for 50,000 seats)
const seatMatrix = new THREE.Matrix4();
const instancedSeats = new THREE.InstancedMesh(lowPolySeatGeometry, seatMaterial, 50000);

for (let i = 0; i < 50000; i++) {
  seatMatrix.setPosition(seats[i].x, seats[i].y, seats[i].z);
  instancedSeats.setMatrixAt(i, seatMatrix);
  instancedSeats.setColorAt(i, seats[i].isTaken ? blueColor : redColor);
}
instancedSeats.instanceMatrix.needsUpdate = true;
instancedSeats.instanceColor.needsUpdate = true;

// 2. Near Detail: When user zooms into a Block, swap that single block to high-poly geometry
function activateBlockLOD(blockId: string) {
  hideInstancedBlockSlice(blockId);
  highPolyBlockGroup.visible = true;
  highPolyBlockGroup.loadBlock(blockId);
}
```

---

### Pattern F: Hybrid WebGL + Real Video / DOM Holes (CSS3DRenderer)
Embedding responsive YouTube players or live video within 3D architecture (*Matchday Arena* live screens / *Cineverse* trailer screen):

```text
Layer Stacking (Z-Index):
┌────────────────────────────────────────────────────────┐
│  CSS3DRenderer DOM Plane (Video / YouTube IFrame)     │ (z-index: 1)
├────────────────────────────────────────────────────────┤
│  WebGL Canvas with Transparent Mask Punch-Through     │ (z-index: 2)
│  (Stadium geometry draws normally; screen plane has   │
│   material.colorWrite = false or transparent hole)     │
├────────────────────────────────────────────────────────┤
│  Glass HUD, Floating Badges, Navigation               │ (z-index: 3)
└────────────────────────────────────────────────────────┘
Result: 3D stadium pillars and roof physically occlude the YouTube video in real 3D perspective!
```

---

### Pattern G: Scroll-Scrubbed High-Res Frame Sequence
Used in *Vinara Infra* (4K drone flyover of warehouse):
- Rather than lagging with `<video>` playback scrubbing (which drops keyframes), convert video into an optimized WebP sequence.
- Pre-draw frames into an HTML `<canvas>` linked to GSAP ScrollTrigger `onUpdate(self.progress)`.

---

## 4. Production Performance & Mobile Optimization Rules

### 1. Render-on-Demand (Dirty-Flag Architecture)
Never let `requestAnimationFrame` run wild when the scene is static:
```typescript
let isDirty = true;
let lastRenderTime = 0;

function markDirty() { isDirty = true; }

function onFrame(time: number) {
  const needsHeartbeat = (time - lastRenderTime) > 1.0; // Redraw at least 1Hz as fallback
  
  if (isDirty || isFlightInProgress || isPointerDown || needsHeartbeat) {
    renderer.render(scene, camera);
    lastRenderTime = time;
    isDirty = false;
  }
}
```

### 2. Device Quality Presets & Low Power Mode Detection
```typescript
export function getDeviceTier() {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
  const memory = (navigator as any).deviceMemory || 4; // GB
  const cores = navigator.hardwareConcurrency || 4;
  
  const isWeakDevice = isMobile && (memory < 3 || cores < 4);
  
  return {
    isMobile,
    pixelRatio: isMobile ? Math.min(window.devicePixelRatio, 2.0) : Math.min(window.devicePixelRatio, 1.5),
    shadowMapSize: isWeakDevice ? 1024 : 2048,
    maxLiveScreens: isMobile ? 2 : 6,
    enablePostProcessing: !isMobile,
    useRoundedGeometry: !isWeakDevice
  };
}
```
> [!IMPORTANT]
> **Never penalize iPhones for 30fps caps**: iOS devices in Low Power Mode automatically cap display refresh at 30Hz. A cadence-aware frame monitor tests interval variance ($|\Delta t - 33.3\text{ms}| < 3\text{ms}$) rather than blindly demoting quality below 60fps.

### 3. Preloader Asset & Shader Warm-Up
Avoid stutter during the first camera flight:
- **Compile Shaders**: Call `renderer.compile(scene, camera)` while the preloader is visible.
- **Upload Textures**: Pre-bind textures into GPU memory before dismissing the load screen.

---

## 5. Master Prompt Playbook for AI Coding Agents

When building a 3D showcase from scratch with an AI agent (Claude Code / Antigravity), use this sequential 8-stage prompting sequence:

### Stage 1: The Core Scene & Scaffold
```text
Build a Next.js (App Router) project with TypeScript, Tailwind CSS, Three.js, React Three Fiber, GSAP, and Lenis.
Create a full-screen 3D viewport with an aerial camera perspective framing [Target Scene: e.g. football stadium / perfume pedestal / luxury showroom].
Set up a single animation clock where gsap.ticker drives Lenis smooth scroll, ScrollTrigger, and Three.js rendering in one unified tick.
```

### Stage 2: Instancing & Spatial Hierarchy
```text
Load the 3D model for [Subject]. Replace individual repeated items with GPU InstancedMesh [e.g. 50,000 seats / 64 showroom racks] so the entire scene draws in under 15 draw calls.
Group items into [Sectors/Categories] and assign color attributes (free, reserved, active).
Ensure the camera can smoothly fly between presets without clipping through walls.
```

### Stage 3: Photorealism, Lighting & Materials
```text
Add a high-quality photographic studio HDRI from Poly Haven for environmental lighting and PBR reflections.
Align a directional sunlight shadow-caster with the HDRI sun.
Add real-time soft shadows with a 2048 shadow map.
Apply a custom tone-mapping shader curve with a contrast S-curve and rich saturation (1.25) so colors are vibrant, not washed-out grey.
```

### Stage 4: Cinematic Camera Flights & Interaction
```text
Implement smooth eased camera flights between viewpoints:
1. Aerial overview
2. Section/Stand fly-in
3. Close-up item view
4. First-person / Eye-level view
When dragging, clamp camera positions strictly inside room/hall bounds using straight-line target interpolation.
Add an interactive hover chip showing item details and price.
```

### Stage 5: Mobile & Desktop Quality Divergence
```text
Split the experience cleanly for mobile and laptop:
- Laptop: Hover previews, cursor magnetic parallax, glassmorphism backdrop-blur panels, 2× shadow maps.
- Mobile: Tap to preview, second tap to select, pinch-to-zoom, opaque solid panels (no heavy blur), horizontal swipe rows for card grids, and notch/safe-area padding.
```

### Stage 6: Kinetic 3D UI & Carousels
```text
Add a 3D cylindrical arc carousel for featured items:
Cards sit on a curved circle arc with drag momentum and inertial glide.
Center card scales up (1.0) with gold border; side cards tilt backward and fade opacity.
Clicking a side card rotates it to front; clicking the center card opens full detail.
```

### Stage 7: Performance Polish (Zero Lag, No Black Screens)
```text
Enforce render-on-demand: render frames only when the camera moves, items are clicked, or flights are active.
During the initial preloader, call renderer.compile() to warm up all shaders and upload textures.
Handle resize, tab visibility changes, and WebGL context restoration gracefully with zero black screen flashes.
```

### Stage 8: Brand Kinetic Preloader & Sound HUD
```text
Create a kinetic SVG / physics preloader with squash-and-stretch gravity easing.
When loading reaches 100%, transition smoothly into the 3D aerial camera fly-in.
Add a minimal glass HUD with Sound toggle, View Modes, and a Refresh button that reloads the experience seamlessly.
```

---

## 6. Verification & Quality Checklist

Before shipping any creative 3D web experience, verify against this production matrix:

- [ ] **Unified Clock:** Is `gsap.ticker` driving Lenis and Three.js together? (Verify no 1-frame micro-lag).
- [ ] **Camera Bounds:** Does dragging or flying the camera ever clip through geometry/walls?
- [ ] **Mobile Frame Rate:** Does the scene maintain smooth 60fps (or locked 30fps on iOS Low Power Mode)?
- [ ] **Draw Call Budget:** Are repeated items using GPU `InstancedMesh`? Total draw calls should be $< 50$.
- [ ] **Asset Footprint:** Are textures compressed to WebP? Is initial payload $< 12\text{ MB}$?
- [ ] **No Black Screens:** Does resizing the window or switching browser tabs cause visual glitches?
- [ ] **Touch Usability:** Are touch targets on mobile at least $44 \times 44\text{px}$ with safe-area padding?
