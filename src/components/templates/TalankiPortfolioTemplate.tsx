import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion';
import {
  Globe,
  ArrowUpRight,
  Play,
  Square,
  Box,
  Cpu,
  Code2,
  Layers,
} from 'lucide-react';
import { TemplateExperienceBar } from './TemplateExperienceBar';
import { smoothScrollTo } from '../../lib/smoothScroll';
import {
  KineticTypographyTile,
  AerialTelemetryTile,
  VoxelDioramaThreeTile,
  ShaderTrioThreeTile,
} from './PortfolioThreeShowcase';

export interface TalankiPortfolioTemplateProps {
  onRequestTemplate: (name: string) => void;
}

const PORTFOLIO_LETTERS = ['P', 'O', 'R', 'T', 'F', 'O', 'L', 'I', 'O'];

const STAR_SKILLS = [
  { label: 'Three.js & WebGL', color: '#2563EB', bar: '#3B82F6', glow: 'rgba(59,130,246,0.85)' },
  { label: 'Shaders & Motion', color: '#38BDF8', bar: '#38BDF8', glow: 'rgba(56,189,248,0.85)' },
  { label: 'Full-Stack & AI', color: '#F97316', bar: '#F97316', glow: 'rgba(249,115,22,0.85)' },
  { label: '3D Modeling', color: '#A3E635', bar: '#A3E635', glow: 'rgba(163,230,53,0.85)' },
];

const FEATURED_POSTERS = [
  {
    badge: 'VOXEL • WEBGL',
    title: '3D Portfolio Universe',
    subtitle: 'Procedural voxel world, custom GLSL shaders & spatial web audio',
    bg: 'from-[#041533] via-[#0B438C] to-[#22A6E8]',
    accent: '#7DD3FC',
    icon: <Box className="w-5 h-5" />,
  },
  {
    badge: 'SAAS • FINTECH',
    title: 'Orion Project & Client OS',
    subtitle: 'Full-stack milestones, flowchart journey & OCR payment verification',
    bg: 'from-[#061E45] via-[#0E5AA7] to-[#38BDF8]',
    accent: '#BAE6FD',
    icon: <Layers className="w-5 h-5" />,
  },
  {
    badge: 'AI • LEGAL TECH',
    title: 'AI Knowledge Engine',
    subtitle: 'Intelligent document analysis, structured retrieval & clean ergonomics',
    bg: 'from-[#03122B] via-[#0A3A75] to-[#1382C9]',
    accent: '#93C5FD',
    icon: <Cpu className="w-5 h-5" />,
  },
  {
    badge: 'WEBRTC • P2P',
    title: 'Browser P2P Workspace',
    subtitle: 'Zero-server real-time peer sync & experimental browser computing',
    bg: 'from-[#052044] via-[#0C669E] to-[#2DD4BF]',
    accent: '#99F6E4',
    icon: <Code2 className="w-5 h-5" />,
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export const TalankiPortfolioTemplate: React.FC<TalankiPortfolioTemplateProps> = ({
  onRequestTemplate,
}) => {
  const heroRunwayRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [introP, setIntroP] = useState(0);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const [autoPlaying, setAutoPlaying] = useState(false);

  // Single clean opening print of P-O-R-T-F-O-L-I-O on mount (never shows "PO" first, never double-prints!)
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1450;

    const tick = (now: number) => {
      const t = clamp01((now - start) / duration);
      setIntroP(t);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRunwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothP = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.38,
  });

  useMotionValueEvent(smoothP, 'change', (latest) => {
    setP(latest);
  });

  // Optional Auto-Play Cinema Reel button: works harmoniously with Lenis & pauses on manual wheel/touch!
  useEffect(() => {
    if (!autoPlaying) return;

    const maxScrollInitial = document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY >= maxScrollInitial - 16) {
      smoothScrollTo(0, { immediate: true });
    }

    let raf = 0;
    let prevTime = performance.now();
    const stopOnManual = () => setAutoPlaying(false);

    window.addEventListener('wheel', stopOnManual, { passive: true });
    window.addEventListener('touchstart', stopOnManual, { passive: true });

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - prevTime) / 1000));
      prevTime = now;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 4) {
        setAutoPlaying(false);
        return;
      }
      smoothScrollTo(window.scrollY + 220 * dt, { immediate: true });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', stopOnManual);
      window.removeEventListener('touchstart', stopOnManual);
    };
  }, [autoPlaying]);

  // ── EXACT FRAME-TO-FRAME KEYFRAMED CAMERA RIG (00:00 -> 00:10) ──
  // 0.00 - 0.20 (00:00-00:02): Wide reveal of sequential stroke->fill PORTFOLIO + diagonal gloss beam
  // 0.20 - 0.42 (00:03-00:05): Portrait rises; camera pushes in & pans LEFT to "Hi I am Priyatam Talanki"
  // 0.42 - 0.60 (00:06):       Camera pans UP-RIGHT onto floating split glass "3+ years | Experience" pill
  // 0.60 - 0.82 (00:07-00:08): Camera pans DOWN-RIGHT onto 4 glowing stars + horizontal bar wipe
  // 0.82 - 1.00 (00:09-00:10): Smooth pull-back to balanced master poster composition
  const rigScale = useTransform(
    smoothP,
    [0, 0.18, 0.34, 0.52, 0.72, 0.92, 1],
    isMobile
      ? [1.0, 1.0, 1.12, 1.16, 1.12, 1.0, 1.0]
      : [1.0, 1.02, 1.3, 1.38, 1.3, 1.0, 1.0]
  );
  const rigX = useTransform(
    smoothP,
    [0, 0.18, 0.34, 0.52, 0.72, 0.92, 1],
    isMobile
      ? ['0%', '0%', '4%', '-3%', '-5%', '0%', '0%']
      : ['0%', '0%', '15%', '-5%', '-16%', '0%', '0%']
  );
  const rigY = useTransform(
    smoothP,
    [0, 0.18, 0.34, 0.52, 0.72, 0.92, 1],
    isMobile
      ? ['0%', '0%', '2%', '4%', '-4%', '0%', '0%']
      : ['0%', '0%', '5%', '12%', '-6%', '0%', '0%']
  );

  // Cutout portrait rises cleanly right after PORTFOLIO finishes its opening print
  const portraitIntroReady = clamp01((introP - 0.52) / 0.48);
  const glintIntroLeft = `${Math.round(-35 + clamp01((introP - 0.55) / 0.45) * 160)}%`;
  const glintIntroOpacity =
    introP > 0.55 && introP < 0.98 ? Math.sin(((introP - 0.55) / 0.43) * Math.PI) : 0;

  // Floating split glass badge ("3+ years | Experience") pops in at 00:05-00:06 (p = 0.36 -> 0.48)
  const badgeOpacity = useTransform(smoothP, [0.34, 0.45], [0, 1]);
  const badgeScale = useTransform(smoothP, [0.34, 0.46], [0.84, 1]);
  const badgeY = useTransform(smoothP, [0.34, 0.46], [18, 0]);

  // Typewriter computation for "Hi I am" + "Priyatam Talanki" (p = 0.14 -> 0.36)
  const hiText = 'Hi I am';
  const nameText = 'Priyatam Talanki';
  const hiProgress = clamp01((p - 0.12) / 0.08);
  const nameProgress = clamp01((p - 0.2) / 0.14);
  const hiShown = hiText.slice(0, Math.round(hiText.length * hiProgress));
  const nameShown = nameText.slice(0, Math.round(nameText.length * nameProgress));
  const showTypeCursor = p >= 0.12 && p <= 0.38;

  return (
    <div
      className="min-h-screen text-white"
      style={{
        background:
          'linear-gradient(180deg, #030917 0%, #051836 35%, #093567 70%, #041229 100%)',
      }}
    >
      <TemplateExperienceBar
        activeSlug="portfolio"
        title="Priyatam Talanki Signature Portfolio"
        dark
        onRequestTemplate={onRequestTemplate}
      />

      {/* ══════════════════════════════════════════════════════════════════
          PART 1 — FRAME-TO-FRAME MULTI-CAMERA HERO (00:00 -> 00:10)
         ══════════════════════════════════════════════════════════════════ */}
      <div ref={heroRunwayRef} className="relative h-[430vh]">
        <section className="sticky top-[7.3rem] h-[calc(100dvh-7.3rem)] overflow-hidden flex flex-col justify-between">
          {/* Exact Video Lighting: Deep Navy Base + Top-Right Ocean-Cyan Atmospheric Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 65% 52% at 72% 18%, rgba(14, 145, 212, 0.34) 0%, rgba(7, 45, 96, 0.48) 42%, rgba(3, 9, 23, 0.96) 82%)',
            }}
          />
          {/* Top Ocean Rim Line (exact top cyan edge from frame 00:00) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-sky-300/40 shadow-[0_0_18px_#38BDF8]"
          />

          {/* Minimal Auto-Play Toggle (Zero stage tags) */}
          <div className="relative z-30 max-w-6xl mx-auto w-full px-4 sm:px-8 pt-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setAutoPlaying((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-500/20 hover:bg-sky-500/30 border border-sky-300/35 text-xs font-semibold text-sky-100 backdrop-blur-sm transition-colors cursor-pointer shrink-0"
            >
              {autoPlaying ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  <span>Pause Reel</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Auto-Play Reel</span>
                </>
              )}
            </button>
          </div>

          {/* 3D Camera Stage Driven by Exact Video Keyframes */}
          <motion.div
            style={{
              scale: rigScale,
              x: rigX,
              y: rigY,
              willChange: 'transform',
            }}
            className="relative z-10 max-w-6xl mx-auto w-full flex-1 flex items-center justify-center px-3 sm:px-8"
          >
            <div className="relative w-full h-full max-h-[610px] flex flex-col justify-between py-2">
              {/* ── BACKGROUND LAYER: GIANT CONDENSED STROKE-TO-FILL "PORTFOLIO" ── */}
              <div className="relative w-full mt-2 sm:mt-4 select-none pointer-events-none">
                <svg
                  viewBox="0 0 1120 310"
                  className="w-full h-auto overflow-visible"
                  aria-label="PORTFOLIO"
                >
                  <defs>
                    <linearGradient id="oceanChromeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#67D4FF" />
                      <stop offset="38%" stopColor="#1488E0" />
                      <stop offset="76%" stopColor="#0A4595" />
                      <stop offset="100%" stopColor="#051E4D" />
                    </linearGradient>
                  </defs>

                  {PORTFOLIO_LETTERS.map((ch, idx) => {
                    // Single sequential stroke -> ocean-chrome fill driven once by introP (0 -> 0.72)
                    const start = idx * 0.058;
                    const strokeAlpha = clamp01((introP - start) / 0.085);
                    const fillAlpha = clamp01((introP - (start + 0.055)) / 0.095);
                    const xPos = 66 + idx * 123;

                    return (
                      <g
                        key={`${ch}-${idx}`}
                        transform={`translate(${xPos}, 258) scale(0.76, 1.38)`}
                      >
                        {/* Filled Ocean-to-Navy Chrome Letter */}
                        <text
                          x="0"
                          y="0"
                          textAnchor="middle"
                          fill="url(#oceanChromeGrad)"
                          fillOpacity={fillAlpha}
                          fontFamily="Impact, 'Arial Black', Inter, sans-serif"
                          fontWeight="900"
                          fontSize="218"
                          style={{
                            filter: 'drop-shadow(0 14px 28px rgba(10, 92, 190, 0.35))',
                          }}
                        >
                          {ch}
                        </text>

                        {/* Crisp White Outline Stroke Preceding the Fill */}
                        <text
                          x="0"
                          y="0"
                          textAnchor="middle"
                          fill="none"
                          stroke="#E0F2FE"
                          strokeWidth="2.4"
                          strokeOpacity={strokeAlpha * (1 - fillAlpha * 0.88)}
                          fontFamily="Impact, 'Arial Black', Inter, sans-serif"
                          fontWeight="900"
                          fontSize="218"
                        >
                          {ch}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Diagonal Specular Light Glint Sweeping Once Across PORTFOLIO */}
                <div
                  aria-hidden="true"
                  style={{ left: glintIntroLeft, opacity: glintIntroOpacity }}
                  className="pointer-events-none absolute top-0 bottom-0 w-36 -skew-x-[24deg] bg-gradient-to-r from-transparent via-sky-100/75 to-transparent mix-blend-screen blur-[2px]"
                />

                {/* Right-Side Domain Handle Floating Over Lettering (exact @handle spot in video) */}
                <a
                  href="https://talanki.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto hidden sm:flex flex-col items-center gap-1 absolute right-[4%] top-[44%] text-white/90 hover:text-sky-300 transition-colors z-30"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#0B4F94] to-[#38BDF8] p-[1.5px] shadow-[0_0_18px_rgba(56,189,248,0.45)]">
                    <div className="w-full h-full rounded-[10px] bg-[#05132B] flex items-center justify-center">
                      <Globe className="w-4 h-4 text-sky-300" />
                    </div>
                  </div>
                  <span className="font-mono text-[11px] tracking-wider font-semibold drop-shadow">
                    @TALANKI.IN
                  </span>
                </a>
              </div>

              {/* ── FOREGROUND LAYER: FREE-STANDING CUTOUT PORTRAIT + SPLIT PILL + LEFT/RIGHT COLS ── */}
              <div className="relative z-20 -mt-12 sm:-mt-32 lg:-mt-44 flex-1 grid grid-cols-1 lg:grid-cols-12 items-end gap-3 lg:gap-4">
                {/* Bottom-Left: Typewriter "Hi I am" + Glowing Ocean "Priyatam Talanki" */}
                <div className="lg:col-span-4 text-center lg:text-left order-2 lg:order-1 pb-1 sm:pb-6 z-30">
                  <div className="min-h-[26px]">
                    <span className="font-serif italic text-lg sm:text-2xl text-sky-100/95 tracking-wide">
                      {p < 0.12 ? '' : hiShown}
                    </span>
                  </div>

                  <div className="min-h-[38px] sm:min-h-[48px] flex items-center justify-center lg:justify-start">
                    <h2
                      className="text-2xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-transparent bg-clip-text leading-tight"
                      style={{
                        backgroundImage:
                          'linear-gradient(90deg, #93C5FD 0%, #38BDF8 52%, #0EA5E9 100%)',
                        filter: 'drop-shadow(0 0 22px rgba(14, 165, 233, 0.45))',
                      }}
                    >
                      {p < 0.2 ? '' : nameShown}
                    </h2>
                    {showTypeCursor && (
                      <span className="inline-block w-[2.5px] h-7 sm:h-9 bg-sky-300 ml-1 animate-pulse" />
                    )}
                  </div>

                  <motion.div
                    animate={{ opacity: p >= 0.82 ? 1 : 0.65 }}
                    className="mt-1.5 flex items-center justify-center lg:justify-start gap-2 text-xs sm:text-sm font-mono text-sky-200/90"
                  >
                    <span>@TALANKI.IN</span>
                    <span className="text-sky-400">•</span>
                    <span className="text-sky-300/80">CSE &amp; Creative Dev</span>
                  </motion.div>
                </div>

                {/* Center: Transparent Background-Removed Cutout Portrait + Split Glass Pill */}
                <div
                  style={{
                    transform: `translateY(${Math.round((1 - portraitIntroReady) * 140)}px)`,
                    opacity: portraitIntroReady,
                  }}
                  className="lg:col-span-4 relative flex justify-center items-end order-1 lg:order-2 z-20"
                >
                  {/* Exact Split White / Ocean-Glass Pill Badge Over Right Shoulder (frame 00:06) */}
                  <motion.div
                    style={{ opacity: badgeOpacity, scale: badgeScale, y: badgeY }}
                    className="absolute -top-3 sm:top-2 right-2 sm:-right-8 z-30 flex items-stretch rounded-2xl overflow-hidden shadow-[0_14px_38px_rgba(14,148,214,0.5)] border border-white/75"
                  >
                    <div className="bg-white text-[#061836] px-3.5 py-2 flex flex-col justify-center items-center leading-tight">
                      <span className="font-extrabold text-sm sm:text-base">3+</span>
                      <span className="text-[10px] font-medium text-slate-600">years</span>
                    </div>
                    <div className="w-[1.5px] bg-[#061836]/20" />
                    <div
                      className="px-3.5 py-2 flex items-center text-xs sm:text-sm font-semibold text-white backdrop-blur-md"
                      style={{
                        background:
                          'linear-gradient(135deg, rgba(255,255,255,0.88) 0%, rgba(56,189,248,0.82) 48%, rgba(11,78,156,0.94) 100%)',
                      }}
                    >
                      <span className="drop-shadow-[0_1px_2px_rgba(3,12,30,0.45)]">
                        Experience
                      </span>
                    </div>
                  </motion.div>

                  {/* Seamless Cutout Portrait Rising Directly Over Giant PORTFOLIO Letters */}
                  <img
                    src="/images/talanki-cutout.png"
                    alt="Priyatam Talanki cutout portrait"
                    className="w-52 sm:w-68 lg:w-[330px] max-h-[42vh] sm:max-h-[54vh] object-contain object-bottom select-none pointer-events-none"
                    style={{
                      filter:
                        'drop-shadow(0 -8px 26px rgba(34, 166, 232, 0.28)) drop-shadow(0 18px 36px rgba(2, 8, 22, 0.85))',
                    }}
                  />
                </div>

                {/* Bottom-Right: 4 Glowing Concave Stars + Horizontal Bar Wipe Reveal (frame 00:07-00:08) */}
                <div className="lg:col-span-4 order-3 pb-1 sm:pb-6 space-y-2.5 max-w-[260px] mx-auto lg:ml-auto lg:mr-0 w-full z-30">
                  {STAR_SKILLS.map((skill, idx) => {
                    const rowStart = 0.56 + idx * 0.055;
                    const wipe = clamp01((p - rowStart) / 0.085);

                    return (
                      <div
                        key={skill.label}
                        style={{ opacity: wipe > 0.02 ? 1 : 0 }}
                        className="flex items-center gap-3"
                      >
                        {/* Glowing 4-Point Concave Star */}
                        <svg
                          viewBox="0 0 24 24"
                          className="w-5 h-5 shrink-0 transition-transform duration-200"
                          style={{
                            transform: `scale(${0.6 + wipe * 0.4})`,
                            filter: `drop-shadow(0 0 9px ${skill.glow})`,
                          }}
                        >
                          <path
                            d="M12 0 C13.6 8.4 15.6 10.4 24 12 C15.6 13.6 13.6 15.6 12 24 C10.4 15.6 8.4 13.6 0 12 C8.4 10.4 10.4 8.4 12 0 Z"
                            fill={skill.color}
                          />
                        </svg>

                        {/* Horizontal Wipe Container Led by the Colored Vertical Bar */}
                        <div className="relative flex-1 flex items-center">
                          <div
                            className="overflow-hidden whitespace-nowrap"
                            style={{ width: `${Math.round(wipe * 100)}%` }}
                          >
                            <span className="text-xs sm:text-[15px] font-medium text-white/95 tracking-wide pr-2">
                              {skill.label}
                            </span>
                          </div>
                          <span
                            className="inline-block w-[2px] h-4 sm:h-5 rounded-full shrink-0"
                            style={{
                              backgroundColor: skill.bar,
                              boxShadow: `0 0 8px ${skill.glow}`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          PART 2 — CURVED DOME WIPE -> 4 SQUARE SHOWCASE CARDS & 2x2 3D GRID
          (Exact frames 00:11 -> 00:21)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="relative z-20 -mt-10 bg-[#E6ECF3] text-[#07162E] rounded-t-[50%_44px] sm:rounded-t-[50%_88px] pt-16 sm:pt-24 pb-20 px-4 sm:px-6 lg:px-10 shadow-[0_-24px_60px_rgba(2,10,28,0.65)]">
        <div className="max-w-6xl mx-auto">
          {/* Scene 00:12 — 4 Square Cards Fanning Out Horizontally */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="text-center mb-10 sm:mb-12"
          >
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B192E]">
              Featured Web &amp; AI Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
              Production platforms &amp; interactive WebGL builds from talanki.in
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-20">
            {FEATURED_POSTERS.map((card, idx) => (
              <motion.a
                key={card.title}
                href="https://talanki.in"
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, x: (1.5 - idx) * 45, scale: 0.92 }}
                whileInView={{ opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6 }}
                className={`group aspect-square rounded-2xl bg-gradient-to-br ${card.bg} p-5 text-white shadow-[0_18px_38px_rgba(6,28,68,0.22)] flex flex-col justify-between relative overflow-hidden`}
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-25 blur-xl"
                  style={{ backgroundColor: card.accent }}
                />
                <div className="flex items-center justify-between relative z-10">
                  <span className="px-2.5 py-1 rounded-full bg-black/25 backdrop-blur-sm text-[10px] font-mono tracking-wider">
                    {card.badge}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                    {card.icon}
                  </div>
                </div>

                <div className="relative z-10">
                  <h3 className="text-lg sm:text-xl font-extrabold leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs text-sky-100/85 mt-1.5 leading-relaxed">
                    {card.subtitle}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-mono font-bold text-sky-200 group-hover:text-white">
                    <span>talanki.in</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.a>
            ))}
          </div>

          {/* Scene 00:16 - 00:21 — Exact 2x2 Motion & Real Three.js 3D Work Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="text-center mb-10 sm:mb-12"
          >
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B192E]">
              Motion Graphics &amp; 3D Work
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
              Real-time Three.js WebGL models, clay/shaded voxel toggle, aerial telemetry &amp; kinetic type
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            <KineticTypographyTile />
            <AerialTelemetryTile />
            <VoxelDioramaThreeTile />
            <ShaderTrioThreeTile />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          PART 3 — NAVY-TO-OCEAN EMBLEM OUTRO (Exact frames 00:22 -> 00:25)
         ══════════════════════════════════════════════════════════════════ */}
      <section
        className="py-20 px-4 text-center"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, #0B3F7C 0%, #051B3B 55%, #030917 100%)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.88 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md mx-auto flex flex-col items-center"
        >
          <a
            href="https://talanki.in"
            target="_blank"
            rel="noopener noreferrer"
            className="w-20 h-20 rounded-[22px] bg-gradient-to-tr from-[#0A4D96] via-[#1488E0] to-[#67D4FF] p-[3px] shadow-[0_12px_40px_rgba(20,136,224,0.45)] hover:scale-105 transition-transform"
          >
            <div className="w-full h-full rounded-[19px] bg-[#041126] flex items-center justify-center">
              <Globe className="w-9 h-9 text-sky-300" />
            </div>
          </a>

          <a
            href="https://talanki.in"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 font-mono text-lg sm:text-xl font-bold tracking-wider text-white hover:text-sky-300 transition-colors"
          >
            @TALANKI.IN
          </a>
          <p className="text-xs sm:text-sm text-sky-200/75 mt-1">
            Priyatam Talanki • Creative Developer &amp; 3D Web Engineer
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://talanki.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-sky-300/25 text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <span>Visit talanki.in</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => onRequestTemplate('Navy-to-Ocean Motion Portfolio Template')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0B5CA8] to-[#1496E6] hover:opacity-95 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-sky-500/30 transition-opacity cursor-pointer"
            >
              <span>Get This Portfolio Template</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
