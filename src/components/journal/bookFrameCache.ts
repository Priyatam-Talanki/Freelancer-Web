import { PortfolioProject } from '../../types';
import {
  BookFolioData,
  loadOptionalImage,
  createSurfaceBumpTexture,
  renderFrontCoverTexture,
  renderBackCoverTexture,
  renderLeftFolioTexture,
  renderRightFolioTexture,
  renderBlankCottonBackTexture,
  getRecommendedTextureScale,
} from './bookTextureRenderer';

export interface FolioSpread extends BookFolioData {
  project?: PortfolioProject;
}

export const WORKSHOP_FOLIOS: FolioSpread[] = [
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

export function buildFolioSpreads(projects: PortfolioProject[] = []): FolioSpread[] {
  if (projects.length === 0) return WORKSHOP_FOLIOS;
  return projects.map((project, idx) => ({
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
  }));
}

export interface SheetFramePair {
  isHard: boolean;
  frontCanvas: HTMLCanvasElement;
  backCanvas: HTMLCanvasElement;
}

export interface CachedBookFrames {
  key: string;
  scale: number;
  singlePage: boolean;
  leatherBumpCanvas: HTMLCanvasElement;
  paperBumpCanvas: HTMLCanvasElement;
  sheets: SheetFramePair[];
}

export interface FramePreloadProgress {
  completed: number;
  total: number;
  pct: number;
  label: string;
}

const frameCache = new Map<string, CachedBookFrames>();
const inflightPreloads = new Map<string, Promise<CachedBookFrames>>();

function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

export function isSinglePageViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

export function getBookCacheKey(
  spreads: FolioSpread[],
  scale: number,
  singlePage: boolean
): string {
  return `${scale.toFixed(2)}:${singlePage ? 'single' : 'spread'}:${spreads
    .map((s) => s.id)
    .join('|')}`;
}

export function getCachedBookFrames(
  projects: PortfolioProject[] = [],
  scale = getRecommendedTextureScale(),
  singlePage = isSinglePageViewport()
): CachedBookFrames | null {
  const spreads = buildFolioSpreads(projects);
  const key = getBookCacheKey(spreads, scale, singlePage);
  return frameCache.get(key) ?? null;
}

export function hasAnyCachedBookFrames(): boolean {
  return frameCache.size > 0;
}

/**
 * Pre-renders every single book frame (leather cover, cotton paper folios,
 * back cover, and surface bump maps) offscreen during the startup loading screen.
 * Yields one animation frame between draws so mobile UI stays smooth and responsive.
 */
export function preloadAllBookFrames(
  projects: PortfolioProject[] = [],
  onProgress?: (progress: FramePreloadProgress) => void,
  scale = getRecommendedTextureScale(),
  singlePage = isSinglePageViewport()
): Promise<CachedBookFrames> {
  const spreads = buildFolioSpreads(projects);
  const key = getBookCacheKey(spreads, scale, singlePage);

  const existing = frameCache.get(key);
  if (existing) {
    onProgress?.({ completed: 1, total: 1, pct: 100, label: 'All frames ready' });
    return Promise.resolve(existing);
  }

  const inflight = inflightPreloads.get(key);
  if (inflight) {
    return inflight.then((res) => {
      onProgress?.({ completed: 1, total: 1, pct: 100, label: 'All frames ready' });
      return res;
    });
  }

  const M = spreads.length;
  // Steps: 1 (fonts + textures) + 2 (bump maps) + page faces
  const totalSteps = singlePage ? 4 + (2 * M + 2) : 3 + (M + 1) * 2;
  let completed = 0;

  const report = (label: string) => {
    completed = Math.min(totalSteps, completed + 1);
    onProgress?.({
      completed,
      total: totalSteps,
      pct: Math.round((completed / totalSteps) * 100),
      label,
    });
  };

  const promise = (async (): Promise<CachedBookFrames> => {
    // 1. Wait for web fonts (with 1.5s cap so slow networks never stall) + load cover/paper images
    const fontWait =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.catch(() => undefined),
            new Promise((r) => setTimeout(r, 1500)),
          ])
        : Promise.resolve();

    const [, leatherImg, paperImg] = await Promise.all([
      fontWait,
      loadOptionalImage('/textures/leather-cover.jpg'),
      loadOptionalImage('/textures/cotton-paper.jpg'),
    ]);
    report('Preparing studio textures…');
    await nextPaint();

    // 2. Build surface bump maps
    const leatherBumpTex = createSurfaceBumpTexture('leather', scale);
    const leatherBumpCanvas = leatherBumpTex.image as HTMLCanvasElement;
    leatherBumpTex.dispose();
    report('Crafting leather grain…');
    await nextPaint();

    const paperBumpTex = createSurfaceBumpTexture('paper', scale);
    const paperBumpCanvas = paperBumpTex.image as HTMLCanvasElement;
    paperBumpTex.dispose();
    report('Crafting cotton paper…');
    await nextPaint();

    // 3. Render every single sheet face upfront
    const sheets: SheetFramePair[] = [];

    if (singlePage) {
      // Mobile Fixed-Camera Single-Page Stack:
      // Each sheet shows 1 full page on its front face and flips off to the left on scroll!
      const backPaperTex = renderBlankCottonBackTexture(paperImg, scale);
      const backPaperCanvas = backPaperTex.image as HTMLCanvasElement;
      backPaperTex.dispose();
      report('Preparing page backing…');
      await nextPaint();

      // Sheet 0 (Hard): Front Cover
      const frontCoverTex = renderFrontCoverTexture(leatherImg, scale);
      sheets.push({
        isHard: true,
        frontCanvas: frontCoverTex.image as HTMLCanvasElement,
        backCanvas: backPaperCanvas,
      });
      frontCoverTex.dispose();
      report('Rendering front cover…');
      await nextPaint();

      // Sheets 1..2M (Soft): Story + Specs pages for each Folio
      for (let f = 0; f < M; f++) {
        const storyTex = renderLeftFolioTexture(spreads[f], f * 2 + 1, paperImg, true, scale);
        sheets.push({
          isHard: false,
          frontCanvas: storyTex.image as HTMLCanvasElement,
          backCanvas: backPaperCanvas,
        });
        storyTex.dispose();
        report(`Rendering ${spreads[f].folioNumber} story…`);
        await nextPaint();

        const specsTex = renderRightFolioTexture(spreads[f], f * 2 + 2, paperImg, scale);
        sheets.push({
          isHard: false,
          frontCanvas: specsTex.image as HTMLCanvasElement,
          backCanvas: backPaperCanvas,
        });
        specsTex.dispose();
        report(`Rendering ${spreads[f].folioNumber} specs…`);
        await nextPaint();
      }

      // Final Sheet (Hard): Back Cover resting at bottom of stack
      const backCoverTex = renderBackCoverTexture(leatherImg, scale);
      sheets.push({
        isHard: true,
        frontCanvas: backCoverTex.image as HTMLCanvasElement,
        backCanvas: backPaperCanvas,
      });
      backCoverTex.dispose();
      report('Rendering back cover…');
      await nextPaint();
    } else {
      // Desktop 2-Page Open Book Spread
      for (let i = 0; i < M + 1; i++) {
        const isHard = i === 0 || i === M;

        let frontTex;
        if (i === 0) {
          frontTex = renderFrontCoverTexture(leatherImg, scale);
          report('Rendering front cover…');
        } else {
          frontTex = renderRightFolioTexture(spreads[i - 1], (i - 1) * 2 + 2, paperImg, scale);
          report(`Rendering ${spreads[i - 1].folioNumber} specs…`);
        }
        const frontCanvas = frontTex.image as HTMLCanvasElement;
        frontTex.dispose();
        await nextPaint();

        let backTex;
        if (i < M) {
          backTex = renderLeftFolioTexture(spreads[i], i * 2 + 1, paperImg, false, scale);
          report(`Rendering ${spreads[i].folioNumber} story…`);
        } else {
          backTex = renderBackCoverTexture(leatherImg, scale);
          report('Rendering back cover…');
        }
        const backCanvas = backTex.image as HTMLCanvasElement;
        backTex.dispose();
        await nextPaint();

        sheets.push({ isHard, frontCanvas, backCanvas });
      }
    }

    const result: CachedBookFrames = {
      key,
      scale,
      singlePage,
      leatherBumpCanvas,
      paperBumpCanvas,
      sheets,
    };

    frameCache.set(key, result);
    inflightPreloads.delete(key);
    return result;
  })();

  inflightPreloads.set(key, promise);
  return promise;
}
