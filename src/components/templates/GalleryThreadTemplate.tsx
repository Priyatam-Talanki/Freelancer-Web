import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
  AnimatePresence,
} from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Aperture,
} from 'lucide-react';
import { TemplateExperienceBar } from './TemplateExperienceBar';
import { setSmoothScrollPaused } from '../../lib/smoothScroll';

export interface GalleryThreadTemplateProps {
  onRequestTemplate: (name: string) => void;
}

interface ThreadPhoto {
  id: string;
  frameNo: string;
  evidenceCode: string;
  title: string;
  location: string;
  date: string;
  cameraSpec: string;
  caption: string;
  imageUrl: string;
  aspectRatio: string; // exact native W/H so 100% of the photo fits inside its print frame without cropping!
  orientation: 'wide' | 'standard' | 'portrait';
  tiltDeg: number;
  noteBetween?: string;
}

const THREAD_PHOTOS: ThreadPhoto[] = [
  {
    id: 'frame-01',
    frameNo: '01 / 06',
    evidenceCode: 'THREAD-01 • CONVOCATION',
    title: 'Convocation 2026 Squad',
    location: 'HITS Campus Courtyard',
    date: '2026 ARCHIVE',
    cameraSpec: '35mm • Natural Daylight',
    caption: 'Celebrating Convocation 2026 together on campus—red stoles, proud smiles, and lifelong batchmates.',
    imageUrl: '/images/gallery/memory-03.jpg',
    aspectRatio: '1600 / 900',
    orientation: 'wide',
    tiltDeg: -1.6,
    noteBetween: 'ARCHIVE #101\nCONVOCATION DAY',
  },
  {
    id: 'frame-02',
    frameNo: '02 / 06',
    evidenceCode: 'THREAD-02 • REPUBLIC DAY',
    title: '77th Republic Day Parade',
    location: 'Cadet Corps Parade Ground',
    date: '26 JAN 2026',
    cameraSpec: '28mm • Morning Parade',
    caption: 'Standing proud in crisp ceremonial uniform during the 77th Republic Day celebration.',
    imageUrl: '/images/gallery/memory-01.jpg',
    aspectRatio: '1600 / 1201',
    orientation: 'standard',
    tiltDeg: 1.9,
    noteBetween: 'NCC PARADE\n26 JAN 2026',
  },
  {
    id: 'frame-03',
    frameNo: '03 / 06',
    evidenceCode: 'THREAD-03 • LECTURE HALL',
    title: 'Classroom Session Live',
    location: 'Academic Block • Room 204',
    date: 'SEMESTER ARCHIVE',
    cameraSpec: '50mm • Candid Frame',
    caption: 'Leading an interactive session at the whiteboard—turning ideas into clear discussions.',
    imageUrl: '/images/gallery/memory-02.jpg',
    aspectRatio: '900 / 1600',
    orientation: 'portrait',
    tiltDeg: -1.8,
    noteBetween: 'LECTURE LOG\nWHITEBOARD TALK',
  },
  {
    id: 'frame-04',
    frameNo: '04 / 06',
    evidenceCode: 'THREAD-04 • COMMAND CENTRE',
    title: 'Cadet Command Brotherhood',
    location: 'NCC Command Centre',
    date: 'DISCIPLINE & DUTY',
    cameraSpec: '35mm • Indoor Portrait',
    caption: 'Sharp ties, shared discipline, and camaraderie inside the Cadet Corps Command Centre.',
    imageUrl: '/images/gallery/memory-04.jpg',
    aspectRatio: '900 / 1600',
    orientation: 'portrait',
    tiltDeg: 1.5,
    noteBetween: 'WING LOG #04\nNAVY & ARMY',
  },
  {
    id: 'frame-05',
    frameNo: '05 / 06',
    evidenceCode: 'THREAD-05 • CAMPUS CREW',
    title: 'Courtyard Thumbs-Up Crew',
    location: 'Main Academic Quadrangle',
    date: 'CAMPUS CHRONICLES',
    cameraSpec: '24mm • Wide Group Frame',
    caption: 'All thumbs up after wrapping a milestone day together with the whole crew.',
    imageUrl: '/images/gallery/memory-06.jpg',
    aspectRatio: '1600 / 900',
    orientation: 'wide',
    tiltDeg: -1.6,
    noteBetween: 'QUAD ROLL #05\nFULL SQUAD',
  },
  {
    id: 'frame-06',
    frameNo: '06 / 06',
    evidenceCode: 'THREAD-06 • GOLDEN DAYS',
    title: 'Golden Campus Memories',
    location: 'HITS Veranda',
    date: 'FINAL FRAME',
    cameraSpec: '26mm • Wide Angle',
    caption: 'Unfiltered laughter and close friendships captured between classes.',
    imageUrl: '/images/gallery/memory-05.jpg',
    aspectRatio: '1600 / 900',
    orientation: 'wide',
    tiltDeg: 1.7,
  },
];

// ── SINGLE CONTINUOUS 3D THREAD WORLD GEOMETRY ──
const FOCAL_LEN = 560;
const STEP_Z = 440;

/**
 * Evaluates a point `u` along the ONE continuous 3D red thread snaking into the room.
 * Photos sit at integer `u = 0, 1, 2, 3, 4, 5, 6`; paper clippings sit at `u = 0.5, 1.5, ...`.
 */
function threadPoint3D(u: number): { x: number; y: number; z: number } {
  const x = Math.sin(u * 1.18) * 235;
  // Natural gravity sag between anchor points so the thread droops realistically between clips
  const sag = Math.abs(Math.sin(u * Math.PI)) * 16;
  const y = -132 + sag - u * 10;
  const z = u * STEP_Z;
  return { x, y, z };
}

function projectPoint3D(
  pt: { x: number; y: number; z: number },
  cam: { x: number; y: number; z: number },
  vw: number,
  vh: number
): { sx: number; sy: number; scale: number; dz: number } | null {
  const dz = pt.z - cam.z;
  if (dz < 55) return null;
  const scale = FOCAL_LEN / dz;
  return {
    sx: vw * 0.5 + (pt.x - cam.x) * scale,
    sy: vh * 0.5 + (pt.y - cam.y) * scale,
    scale,
    dz,
  };
}

const PhotoArtwork: React.FC<{ photo: ThreadPhoto }> = ({ photo }) => (
  <div
    style={{ aspectRatio: photo.aspectRatio }}
    className="relative w-full bg-[#151210] overflow-hidden"
  >
    <img
      src={photo.imageUrl}
      alt={photo.title}
      loading="eager"
      draggable={false}
      className="w-full h-full object-contain block select-none"
    />
    {/* Subtle archival warm darkroom inner border */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 shadow-[inset_0_0_18px_rgba(0,0,0,0.28)]"
    />
  </div>
);

/** Realistic Steel Binder Clip whose top loop sits directly at (0,0) on the continuous red thread */
const MetalBinderClip: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex flex-col items-center select-none pointer-events-none ${className}`}>
    <div className="w-3.5 h-3.5 rounded-t-full border-2 border-slate-300/95 -mt-1.5 -mb-1" />
    <div className="w-6 h-4 rounded-[2px] bg-gradient-to-b from-slate-700 via-slate-900 to-black border border-slate-500/50 shadow-md flex items-center justify-center">
      <div className="w-4 h-[1.5px] bg-slate-400/55 rounded-full" />
    </div>
  </div>
);

/**
 * Interactive 4-Layer 3D Exploded View Modal on Click
 */
const ExplodedPhotoModal: React.FC<{
  photo: ThreadPhoto;
  onClose: () => void;
  onAdjacent: (dir: -1 | 1) => void;
}> = ({ photo, onClose, onAdjacent }) => {
  const [rot, setRot] = useState<{ x: number; y: number }>({ x: 12, y: -24 });
  const [explodeFactor, setExplodeFactor] = useState<number>(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onAdjacent(-1);
      if (e.key === 'ArrowRight') onAdjacent(1);
    };
    document.body.style.overflow = 'hidden';
    setSmoothScrollPaused(true);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      setSmoothScrollPaused(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, onAdjacent]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setRot({
      x: Math.round(-ny * 32),
      y: Math.round(nx * 48),
    });
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[130] bg-[#070A0E]/94 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 overflow-y-auto overscroll-contain"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-5xl mx-auto w-full flex flex-wrap items-center justify-between gap-3 z-20"
      >
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-400 block">
            3D Exploded Layer Inspection • {photo.frameNo}
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
            {photo.title}{' '}
            <span className="text-xs font-mono text-slate-400 font-normal">
              ({photo.evidenceCode})
            </span>
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExplodeFactor((f) => (f > 0.5 ? 0 : 1))}
            className="px-3.5 py-1.5 rounded-full bg-red-600/20 hover:bg-red-600/35 border border-red-400/40 text-xs font-mono font-semibold text-red-200 cursor-pointer"
          >
            {explodeFactor > 0.5 ? 'Collapse Layers' : 'Explode Layers'}
          </button>

          <button
            type="button"
            onClick={() => setRot({ x: 14, y: -26 })}
            className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-mono text-slate-200 cursor-pointer"
          >
            Reset Angle
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            aria-label="Close exploded view"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        onPointerMove={handlePointerMove}
        className="relative flex-1 min-h-[370px] sm:min-h-[450px] w-full max-w-5xl mx-auto flex items-center justify-center my-2 select-none"
        style={{ perspective: '1300px' }}
      >
        <motion.div
          animate={{
            rotateX: rot.x,
            rotateY: rot.y,
          }}
          transition={{ type: 'spring', stiffness: 150, damping: 22 }}
          style={{ transformStyle: 'preserve-3d' }}
          className={`relative ${
            photo.orientation === 'portrait'
              ? 'w-[205px] sm:w-[248px]'
              : photo.orientation === 'wide'
                ? 'w-[300px] sm:w-[440px]'
                : 'w-[280px] sm:w-[390px]'
          }`}
        >
          {/* LAYER 0 (BACK, Z = -95px) */}
          <motion.div
            animate={{ z: -95 * explodeFactor }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="absolute -inset-4 rounded-xl bg-[#1A222B] border-2 border-dashed border-red-500/45 p-4 flex flex-col justify-between shadow-2xl"
          >
            <div className="flex items-center justify-between text-[10px] font-mono text-red-300/85">
              <span>LAYER 01 • ARCHIVE BACKING</span>
              <span>{photo.date}</span>
            </div>
            <div className="border-t border-white/10 pt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>RED-THREAD NODE #{photo.frameNo}</span>
              <span>VERIFIED ORIGINAL</span>
            </div>
          </motion.div>

          {/* LAYER 1 (MID-BACK, Z = -30px) */}
          <motion.div
            animate={{ z: -30 * explodeFactor }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="absolute inset-0 rounded-md bg-[#FAF6EE] border border-[#D8CCB8] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.65)] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-[9px] font-mono text-[#8A7B6D]">
              <span>LAYER 02 • SILVER GELATIN MOUNT</span>
              <span>+ REG MARK</span>
            </div>
            <div className="text-[10px] font-mono text-[#5E5146]">
              {photo.evidenceCode}
            </div>
          </motion.div>

          {/* LAYER 2 (MID-FRONT, Z = +38px): Full Uncropped Native Aspect Photograph */}
          <motion.div
            animate={{ z: 38 * explodeFactor }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="relative m-3 mb-9 rounded-[3px] overflow-hidden shadow-[0_26px_60px_rgba(0,0,0,0.75)] border border-white/30"
          >
            <PhotoArtwork photo={photo} />
          </motion.div>

          {/* LAYER 3 (FRONT FLOATING HUD, Z = +105px) */}
          <motion.div
            animate={{ z: 105 * explodeFactor }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="absolute inset-0 pointer-events-none flex flex-col justify-between"
          >
            <div className="flex items-start justify-between -mt-7 -mx-3">
              <span className="px-2.5 py-1 rounded-lg bg-black/80 border border-red-400/45 text-[10px] font-mono text-red-200 shadow-lg inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-red-400" />
                {photo.location}
              </span>

              <MetalBinderClip className="scale-110" />

              <span className="px-2.5 py-1 rounded-lg bg-black/80 border border-sky-400/40 text-[10px] font-mono text-sky-200 shadow-lg inline-flex items-center gap-1">
                <Aperture className="w-3 h-3 text-sky-300" />
                {photo.cameraSpec}
              </span>
            </div>

            <div className="-mb-10 -mx-3 p-3 rounded-xl bg-[#0D131A]/90 backdrop-blur-md border border-white/20 shadow-2xl">
              <span className="text-[9px] font-mono uppercase tracking-widest text-red-400 block mb-0.5">
                LAYER 04 • FIELD CAPTION
              </span>
              <p className="text-xs text-slate-100 leading-relaxed">{photo.caption}</p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-3xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 z-20"
      >
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="text-[11px] font-mono text-slate-400 shrink-0">
            3D Angle (Move cursor or drag):
          </span>
          <input
            type="range"
            min={-38}
            max={38}
            value={rot.y}
            onChange={(e) => setRot((prev) => ({ ...prev, y: Number(e.target.value) }))}
            className="w-32 accent-red-500 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAdjacent(-1)}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Print</span>
          </button>
          <button
            type="button"
            onClick={() => onAdjacent(1)}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <span>Next Print</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>,
    document.body
  );
};

export const GalleryThreadTemplate: React.FC<GalleryThreadTemplateProps> = ({
  onRequestTemplate,
}) => {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 1200, h: 620 });
  const [camU, setCamU] = useState<number>(0);
  const [explodedPhoto, setExplodedPhoto] = useState<ThreadPhoto | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      setStageSize({
        w: el.clientWidth || 1200,
        h: el.clientHeight || 620,
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.4,
  });

  const maxIdx = THREAD_PHOTOS.length - 1;

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    setCamU(latest * maxIdx);
  });

  const activeIndex = Math.min(maxIdx, Math.max(0, Math.round(camU)));

  const topHeadroom = Math.max(130, stageSize.h * 0.33);
  const cam = {
    x: Math.sin(camU * 1.18) * 235,
    y: -132 - camU * 10 + topHeadroom,
    z: camU * STEP_Z - FOCAL_LEN,
  };

  // Project the ONE SINGLE CONTINUOUS RED THREAD from just in front of camera lens all the way to back wall pin!
  const uStart = camU - 1.1;
  const uEnd = maxIdx + 0.75;
  const pathParts: string[] = [];
  let endPinProj: { sx: number; sy: number; scale: number } | null = null;

  for (let s = 0; s <= 150; s++) {
    const u = uStart + ((uEnd - uStart) * s) / 150;
    const pt = threadPoint3D(u);
    const proj = projectPoint3D(pt, cam, stageSize.w, stageSize.h);
    if (proj) {
      pathParts.push(
        `${pathParts.length === 0 ? 'M' : 'L'} ${proj.sx.toFixed(1)} ${proj.sy.toFixed(1)}`
      );
      if (s === 150) {
        endPinProj = proj;
      }
    }
  }
  const continuousThreadPath = pathParts.join(' ');

  const openAdjacent = (dir: -1 | 1) => {
    if (!explodedPhoto) return;
    const idx = THREAD_PHOTOS.findIndex((p) => p.id === explodedPhoto.id);
    const nextIdx = (idx + dir + THREAD_PHOTOS.length) % THREAD_PHOTOS.length;
    setExplodedPhoto(THREAD_PHOTOS[nextIdx]);
  };

  return (
    <div className="min-h-screen bg-[#0D1318] text-[#FBF8F1]">
      <TemplateExperienceBar
        activeSlug="gallery"
        title="Red-Thread Depth & Exploded Gallery"
        dark
        onRequestTemplate={onRequestTemplate}
      />

      {/* Scroll Runway: Camera Travels Along ONE Continuous Red Thread Through All 7 Clipped Prints */}
      <div ref={runwayRef} className="relative h-[560vh]">
        <div className="sticky top-[7.3rem] h-[calc(100dvh-7.3rem)] overflow-hidden flex flex-col justify-between">
          {/* Dhruva Investigation Room Atmosphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 86% 14%, rgba(235,148,72,0.18) 0%, transparent 38%), radial-gradient(ellipse 80% 70% at 50% 48%, #1A2630 0%, #0E151B 68%, #080C10 100%)',
            }}
          />

          {/* Deep Background Framed Evidence Board */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[8%] top-[10%] bottom-[14%] rounded-lg border-4 border-[#2A3742]/60 bg-[#121B22]/70 blur-[3px] overflow-hidden opacity-60"
          >
            <div className="absolute top-8 left-12 w-20 h-14 bg-[#D8D0C0]/20 rotate-[-7deg]" />
            <div className="absolute top-16 right-20 w-24 h-16 bg-[#D8D0C0]/15 rotate-[5deg]" />
            <div className="absolute bottom-14 left-1/4 w-20 h-20 bg-[#C2B49E]/15 rotate-[4deg]" />
            <div className="absolute bottom-16 right-1/4 w-28 h-14 bg-[#D8D0C0]/15 rotate-[-5deg]" />
          </div>

          {/* ── 3D PROJECTED CONTINUOUS THREAD STAGE ── */}
          <div ref={stageRef} className="relative flex-1 w-full overflow-hidden">
            {/* 1. ONE SINGLE UNBROKEN CONTINUOUS RED THREAD SVG */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
            >
              {continuousThreadPath && (
                <>
                  {/* Thread Drop Shadow */}
                  <path
                    d={continuousThreadPath}
                    fill="none"
                    stroke="rgba(0,0,0,0.72)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    transform="translate(0, 5)"
                  />
                  {/* Main Continuous Crimson Twine */}
                  <path
                    d={continuousThreadPath}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  {/* Fine Twisted Fiber Highlight */}
                  <path
                    d={continuousThreadPath}
                    fill="none"
                    stroke="#FCA5A5"
                    strokeWidth="0.9"
                    strokeDasharray="6 5"
                    strokeOpacity="0.6"
                  />
                </>
              )}

              {/* Back-Wall Brass Push-Pin where the Continuous Thread Anchors */}
              {endPinProj && (
                <g transform={`translate(${endPinProj.sx.toFixed(1)}, ${endPinProj.sy.toFixed(1)})`}>
                  <circle r="5" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
                  <circle r="2" fill="#FDE68A" />
                </g>
              )}
            </svg>

            {/* 2. INTERMEDIATE PAPER FIELD-NOTE CLIPPINGS ATTACHED TO THE EXACT SAME THREAD (u = i + 0.5) */}
            {THREAD_PHOTOS.map((photo, idx) => {
              if (!photo.noteBetween || idx >= maxIdx) return null;
              const noteU = idx + 0.5;
              const relD = noteU - camU;
              if (relD < -0.55 || relD > 4.5) return null;

              const proj = projectPoint3D(threadPoint3D(noteU), cam, stageSize.w, stageSize.h);
              if (!proj) return null;

              const absD = Math.abs(relD);
              const blurPx = Math.min(11, Math.max(0.8, absD * 4.5));
              const opacity =
                relD < 0
                  ? Math.max(0, 1 + relD * 1.9)
                  : Math.max(0.18, 0.88 - relD * 0.16);

              return (
                <div
                  key={`note-${photo.id}`}
                  style={{
                    left: `${proj.sx}px`,
                    top: `${proj.sy}px`,
                    transform: `translateX(-50%) scale(${proj.scale.toFixed(4)}) rotate(${
                      idx % 2 === 0 ? -5.5 : 5.5
                    }deg)`,
                    transformOrigin: 'top center',
                    opacity,
                    filter: `blur(${blurPx.toFixed(1)}px) brightness(0.82)`,
                    zIndex: Math.round(100 - idx * 10 - 5),
                  }}
                  className="pointer-events-none select-none absolute flex flex-col items-center"
                >
                  <MetalBinderClip />
                  <div className="w-28 bg-[#E5DEC9] text-[#231F1C] p-2.5 rounded-[2px] shadow-xl border border-[#C5BAA4] -mt-1">
                    <div className="h-1.5 w-12 bg-red-800/75 mb-1.5" />
                    <p className="font-mono text-[8px] leading-tight whitespace-pre-line text-[#3A332C]">
                      {photo.noteBetween}
                    </p>
                    <div className="mt-2 space-y-1">
                      <div className="h-1 bg-stone-400/60 w-full" />
                      <div className="h-1 bg-stone-400/60 w-3/4" />
                    </div>
                  </div>
                </div>
              );
            })}

            {/* 3. ALL 7 PHOTOS CLIPPED DIRECTLY ONTO THAT EXACT SAME CONTINUOUS THREAD (u = 0..6) */}
            {THREAD_PHOTOS.map((photo, index) => {
              const relD = index - camU;
              if (relD < -0.78 || relD > 6.2) return null;

              const proj = projectPoint3D(threadPoint3D(index), cam, stageSize.w, stageSize.h);
              if (!proj) return null;

              const absD = Math.abs(relD);
              const isSharp = absD < 0.15;
              const blurPx = isSharp ? 0 : Math.min(13, (absD - 0.15) * 5.6);
              const bright = isSharp ? 1 : Math.max(0.5, 1 - absD * 0.13);
              const opacity =
                relD < 0
                  ? Math.max(0, 1 + relD * 1.35)
                  : Math.max(0.22, 1 - relD * 0.11);

              return (
                <div
                  key={photo.id}
                  style={{
                    left: `${proj.sx}px`,
                    top: `${proj.sy}px`,
                    transform: `translateX(-50%) scale(${proj.scale.toFixed(4)}) rotate(${photo.tiltDeg}deg)`,
                    transformOrigin: 'top center',
                    opacity,
                    filter: isSharp
                      ? 'none'
                      : `blur(${blurPx.toFixed(1)}px) brightness(${bright.toFixed(2)})`,
                    zIndex: Math.round(110 - index * 10),
                    willChange: 'transform, opacity, filter',
                  }}
                  className={`absolute flex flex-col items-center ${
                    index === activeIndex ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  {/* Steel Binder Clip Locked onto the Continuous Red Thread at (sx, sy) */}
                  <MetalBinderClip className="z-30" />

                  <button
                    type="button"
                    onClick={() => setExplodedPhoto(photo)}
                    className={`group relative -mt-1 bg-[#F5F0E6] p-2.5 sm:p-3 pb-3 rounded-[3px] shadow-[0_26px_70px_rgba(0,0,0,0.85)] border border-[#DDD3C0] text-left transition-transform duration-200 hover:scale-[1.03] cursor-pointer focus:outline-none ${
                      photo.orientation === 'portrait'
                        ? 'w-[168px] sm:w-[194px] lg:w-[208px]'
                        : photo.orientation === 'wide'
                          ? 'w-[276px] sm:w-[372px] lg:w-[424px]'
                          : 'w-[252px] sm:w-[332px] lg:w-[372px]'
                    }`}
                    aria-label={`Open 3D exploded view for ${photo.title}`}
                  >
                    <div className="w-full overflow-hidden rounded-[2px] bg-[#14110F]">
                      <PhotoArtwork photo={photo} />
                    </div>

                    <div className="pt-2">
                      <h2 className="font-serif text-sm sm:text-base font-bold text-[#1E1A17] truncate">
                        {photo.title}
                      </h2>
                      <p className="font-mono text-[10px] text-[#6E6256] truncate">
                        {photo.location}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Evidence Contact Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-red-400">
              Evidence Archive
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
              Click any print for 3D Exploded Inspection
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Each photograph separates into 4 interactive 3D depth planes—backing board, gelatin
            mount, optical print, and floating EXIF telemetry.
          </p>
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {THREAD_PHOTOS.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setExplodedPhoto(photo)}
              className="break-inside-avoid w-full block group bg-[#F5F0E6] p-2.5 pb-3.5 rounded-[3px] text-left hover:-translate-y-1 transition-transform cursor-pointer shadow-lg"
            >
              <div className="w-full rounded-[2px] overflow-hidden">
                <PhotoArtwork photo={photo} />
              </div>
              <p className="font-serif font-bold text-sm text-[#1E1A17] mt-2 truncate">
                {photo.title}
              </p>
              <p className="font-mono text-[10px] text-[#6E6256] truncate">
                {photo.location}
              </p>
            </button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {explodedPhoto && (
          <ExplodedPhotoModal
            photo={explodedPhoto}
            onClose={() => setExplodedPhoto(null)}
            onAdjacent={openAdjacent}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
