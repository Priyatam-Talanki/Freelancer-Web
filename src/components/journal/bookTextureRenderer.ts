import * as THREE from 'three';

export interface BookFolioData {
  id: string;
  folioNumber: string;
  tabLabel: string;
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  idealFor: string;
  timeline: string;
  packageRef: string;
  highlights: string[];
  craftNote: string;
  badgeText: string;
}

const TEX_W = 1024;
const TEX_H = 1360;

/**
 * Loads an image safely, resolving null if unavailable so procedural grain always works.
 */
export function loadOptionalImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function getRecommendedTextureScale(): number {
  if (typeof window === 'undefined') return 1;
  return window.innerWidth < 768 ? 0.72 : 1;
}

function createScaledCanvas(scale = getRecommendedTextureScale()): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(TEX_W * scale);
  canvas.height = Math.round(TEX_H * scale);
  const ctx = canvas.getContext('2d')!;
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }
  return { canvas, ctx };
}

/**
 * Creates a procedural bump/grain texture (leather pebble or fine cotton paper fiber)
 * so 3D directional lighting catches real physical surface relief as pages bend.
 */
export function createSurfaceBumpTexture(
  kind: 'leather' | 'paper',
  scale = getRecommendedTextureScale()
): THREE.CanvasTexture {
  const size = scale < 1 ? 256 : 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if (kind === 'leather') {
        // Organic pebble cell modulation + fine grain
        const cell =
          Math.sin(x * 0.19 + Math.cos(y * 0.14) * 2.2) *
          Math.cos(y * 0.19 + Math.sin(x * 0.15) * 2.2);
        const fine = (Math.random() - 0.5) * 38;
        const v = Math.max(0, Math.min(255, 128 + cell * 58 + fine));
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      } else {
        // Fine cotton rag paper fibers
        const fiberH = Math.sin(y * 0.65 + Math.sin(x * 0.08) * 3) * 10;
        const fiberV = Math.cos(x * 0.55 + Math.cos(y * 0.08) * 3) * 8;
        const grain = (Math.random() - 0.5) * 28;
        const v = Math.max(0, Math.min(255, 132 + fiberH + fiberV + grain));
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(kind === 'leather' ? 2.5 : 2, kind === 'leather' ? 3.2 : 2.6);
  return tex;
}

/**
 * Word-wraps text onto a 2D canvas context and returns the final Y coordinate.
 */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[n];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawCottonPaperBase(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  paperImg: HTMLImageElement | null
) {
  // Base warm cream cotton tone
  ctx.fillStyle = side === 'left' ? '#FBF7EE' : '#FAF5E8';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Blend real cotton paper photograph if loaded
  if (paperImg) {
    ctx.save();
    ctx.globalAlpha = 0.52;
    ctx.drawImage(paperImg, 0, 0, TEX_W, TEX_H);
    ctx.restore();
    // Soften slightly so dark ink text stays ultra-crisp
    ctx.fillStyle = 'rgba(251, 247, 238, 0.38)';
    ctx.fillRect(0, 0, TEX_W, TEX_H);
  } else {
    // Procedural subtle paper fibers
    ctx.save();
    ctx.strokeStyle = 'rgba(138, 123, 109, 0.045)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 360; i++) {
      const rx = (i * 173) % TEX_W;
      const ry = (i * 293) % TEX_H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + ((i % 7) - 3) * 6, ry + ((i % 5) - 2) * 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Warm organic aged vignette around outer paper edges
  const vignette = ctx.createRadialGradient(
    TEX_W * 0.5,
    TEX_H * 0.5,
    TEX_W * 0.32,
    TEX_W * 0.5,
    TEX_H * 0.5,
    TEX_W * 0.85
  );
  vignette.addColorStop(0, 'rgba(216, 198, 170, 0)');
  vignette.addColorStop(1, 'rgba(186, 164, 132, 0.24)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Authentic deep center-spine gutter shadow
  const spineGrad =
    side === 'left'
      ? ctx.createLinearGradient(TEX_W, 0, TEX_W - 135, 0)
      : ctx.createLinearGradient(0, 0, 135, 0);
  spineGrad.addColorStop(0, 'rgba(43, 35, 29, 0.24)');
  spineGrad.addColorStop(0.32, 'rgba(43, 35, 29, 0.08)');
  spineGrad.addColorStop(1, 'rgba(43, 35, 29, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Subtle ruled notebook lines in background
  ctx.strokeStyle = 'rgba(166, 148, 126, 0.11)';
  ctx.lineWidth = 1.5;
  for (let y = 170; y < TEX_H - 110; y += 46) {
    ctx.beginPath();
    ctx.moveTo(76, y);
    ctx.lineTo(TEX_W - 76, y);
    ctx.stroke();
  }

  // Crisp outer paper trim border
  ctx.strokeStyle = 'rgba(185, 167, 140, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, TEX_W - 3, TEX_H - 3);
}

function drawLeatherCoverBase(
  ctx: CanvasRenderingContext2D,
  leatherImg: HTMLImageElement | null,
  isFront: boolean
) {
  // Deep espresso leather base
  ctx.fillStyle = '#4B2E1B';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  if (leatherImg) {
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.drawImage(leatherImg, 0, 0, TEX_W, TEX_H);
    ctx.restore();
    // Rich espresso glaze for contrast with gold foil
    const glaze = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
    glaze.addColorStop(0, 'rgba(58, 34, 19, 0.38)');
    glaze.addColorStop(0.5, 'rgba(42, 24, 13, 0.28)');
    glaze.addColorStop(1, 'rgba(30, 16, 8, 0.48)');
    ctx.fillStyle = glaze;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
  } else {
    const grad = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
    grad.addColorStop(0, '#5C3922');
    grad.addColorStop(1, '#3B2212');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
  }

  // Book spine hinge groove
  const grooveX = isFront ? 54 : TEX_W - 54;
  ctx.fillStyle = 'rgba(18, 9, 4, 0.55)';
  ctx.fillRect(grooveX - 5, 0, 10, TEX_H);
  ctx.fillStyle = 'rgba(255, 225, 185, 0.12)';
  ctx.fillRect(grooveX + 5, 0, 3, TEX_H);

  // Stitched saddle-thread border
  ctx.save();
  ctx.strokeStyle = 'rgba(218, 182, 124, 0.42)';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  const insetLeft = isFront ? 84 : 44;
  const insetRight = isFront ? 44 : 84;
  ctx.strokeRect(insetLeft, 44, TEX_W - insetLeft - insetRight, TEX_H - 88);
  ctx.restore();

  // Recessed Gold-Foil Double Frame
  const frameLeft = isFront ? 108 : 68;
  const frameRight = isFront ? 68 : 108;
  const frameW = TEX_W - frameLeft - frameRight;
  const frameH = TEX_H - 136;

  ctx.strokeStyle = '#D8AE64';
  ctx.lineWidth = 4;
  ctx.strokeRect(frameLeft, 68, frameW, frameH);
  ctx.strokeStyle = 'rgba(216, 174, 100, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(frameLeft + 14, 82, frameW - 28, frameH - 28);
}

export function createTextureFromCanvas(
  canvas: HTMLCanvasElement,
  isLowMem = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = isLowMem ? 2 : 8;
  tex.generateMipmaps = !isLowMem;
  tex.minFilter = isLowMem ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function finalizeTexture(canvas: HTMLCanvasElement, scale = 1): THREE.CanvasTexture {
  return createTextureFromCanvas(canvas, scale < 1);
}

/**
 * Renders Front Hardcover (Leather + Gold Foil Stamping)
 */
export function renderFrontCoverTexture(
  leatherImg: HTMLImageElement | null,
  scale = getRecommendedTextureScale()
): THREE.CanvasTexture {
  const { canvas, ctx } = createScaledCanvas(scale);

  drawLeatherCoverBase(ctx, leatherImg, true);

  const cx = TEX_W * 0.52;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5C384';
  ctx.font = '700 24px "Courier Prime", monospace';
  ctx.fillText('EST. INDIA  •  EDITION 2026', cx, 175);

  // Wax Seal Medallion
  ctx.beginPath();
  ctx.arc(cx, 445, 78, 0, Math.PI * 2);
  ctx.fillStyle = '#9E3F20';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#E5C384';
  ctx.stroke();

  ctx.fillStyle = '#FBF7EE';
  ctx.font = '700 54px "Playfair Display", Georgia, serif';
  ctx.fillText('O', cx, 464);

  // Gold-Foil Title
  ctx.shadowColor = 'rgba(15, 7, 2, 0.65)';
  ctx.shadowOffsetY = 3;
  ctx.shadowBlur = 4;
  ctx.fillStyle = '#F7E7C4';
  ctx.font = '700 84px "Playfair Display", Georgia, serif';
  ctx.fillText('Orion', cx, 675);
  ctx.shadowColor = 'transparent';

  // Gold Flourish Rule
  ctx.strokeStyle = '#D8AE64';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 170, 778);
  ctx.lineTo(cx + 170, 778);
  ctx.stroke();

  ctx.fillStyle = '#E5C384';
  ctx.font = 'italic 32px "Lora", Georgia, serif';
  ctx.fillText('The Artisan Workshop Work Book', cx, 845);

  ctx.fillStyle = 'rgba(247, 231, 196, 0.82)';
  ctx.font = '400 25px "Lora", Georgia, serif';
  ctx.fillText('Handcrafted Websites, Online Stores & Custom Apps', cx, 905);

  // Bottom prompt
  ctx.fillStyle = '#E5C384';
  ctx.font = '700 24px "Courier Prime", monospace';
  ctx.fillText('SCROLL DOWN TO OPEN JOURNAL ↓', cx, TEX_H - 140);

  return finalizeTexture(canvas, scale);
}

/**
 * Renders Inside Endpaper / Ex-Libris Bookplate
 */
export function renderEndpaperTexture(
  paperImg: HTMLImageElement | null,
  side: 'front-inside' | 'back-inside'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d')!;

  // Woven warm linen endpaper base
  ctx.fillStyle = '#E6DBC8';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  if (paperImg) {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.drawImage(paperImg, 0, 0, TEX_W, TEX_H);
    ctx.restore();
  }

  // Fine crosshatch linen weave
  ctx.strokeStyle = 'rgba(94, 81, 70, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < TEX_W; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, TEX_H);
    ctx.stroke();
  }
  for (let y = 0; y < TEX_H; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(TEX_W, y);
    ctx.stroke();
  }

  // Pasted Cream Ex-Libris Card in Center
  const cardW = 620;
  const cardH = 440;
  const cx = (TEX_W - cardW) / 2;
  const cy = (TEX_H - cardH) / 2;

  ctx.fillStyle = '#FBF7EE';
  ctx.shadowColor = 'rgba(43, 35, 29, 0.14)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillRect(cx, cy, cardW, cardH);
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = '#C28B37';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx + 22, cy + 22, cardW - 44, cardH - 44);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 22px "Courier Prime", monospace';
  ctx.fillText(
    side === 'front-inside' ? 'EX LIBRIS  •  BOOKPLATE' : 'WORKSHOP COLOPHON',
    TEX_W / 2,
    cy + 105
  );

  ctx.fillStyle = '#2B231D';
  ctx.font = '700 46px "Playfair Display", Georgia, serif';
  ctx.fillText('Orion', TEX_W / 2, cy + 195);

  ctx.fillStyle = '#A64B2A';
  ctx.font = 'italic 28px "Lora", Georgia, serif';
  ctx.fillText(
    side === 'front-inside'
      ? '“Made to feel clear, calm, and welcoming.”'
      : '“100% Code Ownership • 1-Year Support”',
    TEX_W / 2,
    cy + 265
  );

  ctx.fillStyle = '#5E5146';
  ctx.font = '400 22px "Courier Prime", monospace';
  ctx.fillText('+91 89774 42978  •  INDIA', TEX_W / 2, cy + 355);

  return finalizeTexture(canvas);
}

/**
 * Renders Back Hardcover (Leather + Gold Colophon)
 */
export function renderBackCoverTexture(
  leatherImg: HTMLImageElement | null,
  scale = getRecommendedTextureScale()
): THREE.CanvasTexture {
  const { canvas, ctx } = createScaledCanvas(scale);

  drawLeatherCoverBase(ctx, leatherImg, false);

  const cx = TEX_W * 0.48;
  ctx.textAlign = 'center';

  ctx.fillStyle = '#F7E7C4';
  ctx.font = '700 50px "Playfair Display", Georgia, serif';
  ctx.fillText('Ready to Begin', cx, 540);
  ctx.fillText('Your Chapter?', cx, 608);

  ctx.fillStyle = '#E5C384';
  ctx.font = 'italic 28px "Lora", Georgia, serif';
  ctx.fillText('Packages starting from ₹5,000 INR', cx, 690);
  ctx.fillText('with 1 Full Year of Friendly Support', cx, 734);

  ctx.fillStyle = 'rgba(247, 231, 196, 0.78)';
  ctx.font = '700 22px "Courier Prime", monospace';
  ctx.fillText('ORION  •  HANDCRAFTED IN INDIA', cx, TEX_H - 145);

  return finalizeTexture(canvas, scale);
}

/**
 * Renders Left Cotton Paper Page of a Folio
 */
export function renderLeftFolioTexture(
  folio: BookFolioData,
  pageNumber: number,
  paperImg: HTMLImageElement | null,
  singlePageMode = false,
  scale = getRecommendedTextureScale()
): THREE.CanvasTexture {
  const { canvas, ctx } = createScaledCanvas(scale);

  // In single-page portrait mode, the binding hinge is on the left (same side as 'right' spread page)
  drawCottonPaperBase(ctx, singlePageMode ? 'right' : 'left', paperImg);

  const padX = singlePageMode ? 104 : 88;
  const contentW = TEX_W - padX - 88;

  // Header Category & Stamp
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 22px "Courier Prime", monospace';
  ctx.fillText(folio.category.toUpperCase(), padX, 112);

  // Dashed Stamp Pill on Right
  const stampText = folio.badgeText.toUpperCase();
  ctx.font = '700 20px "Courier Prime", monospace';
  const sw = ctx.measureText(stampText).width + 36;
  const sx = TEX_W - padX - sw - 16;
  ctx.fillStyle = 'rgba(166, 75, 42, 0.09)';
  ctx.fillRect(sx, 82, sw, 42);
  ctx.save();
  ctx.strokeStyle = '#A64B2A';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(sx, 82, sw, 42);
  ctx.restore();
  ctx.fillStyle = '#A64B2A';
  ctx.fillText(stampText, sx + 18, 110);

  // Header Divider
  ctx.strokeStyle = '#D5C5AE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 146);
  ctx.lineTo(TEX_W - padX - 16, 146);
  ctx.stroke();

  // Title
  ctx.fillStyle = '#2B231D';
  ctx.font = '700 52px "Playfair Display", Georgia, serif';
  let curY = drawWrappedText(ctx, folio.title, padX, 232, contentW, 64);

  // Italic Subtitle Quote
  curY += 20;
  ctx.fillStyle = '#A64B2A';
  ctx.font = 'italic 30px "Lora", Georgia, serif';
  curY = drawWrappedText(ctx, `“${folio.subtitle}”`, padX, curY, contentW, 44);

  // Summary Paragraph
  curY += 28;
  ctx.fillStyle = '#4B3F35';
  ctx.font = '400 28px "Inter", sans-serif';
  curY = drawWrappedText(ctx, folio.summary, padX, curY, contentW, 44);

  // Workshop Margin Note Callout Box near bottom
  const noteY = Math.max(curY + 46, 930);
  const noteH = 225;
  ctx.fillStyle = 'rgba(237, 229, 213, 0.82)';
  ctx.fillRect(padX, noteY, contentW, noteH);
  ctx.fillStyle = '#C28B37';
  ctx.fillRect(padX, noteY, 8, noteH);

  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 21px "Courier Prime", monospace';
  ctx.fillText('WORKSHOP MARGIN NOTE', padX + 30, noteY + 46);

  ctx.fillStyle = '#4B3F35';
  ctx.font = 'italic 26px "Lora", Georgia, serif';
  drawWrappedText(ctx, folio.craftNote, padX + 30, noteY + 94, contentW - 54, 38);

  // Footer Page Number & Hint
  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 21px "Courier Prime", monospace';
  ctx.fillText(folio.folioNumber.toUpperCase(), padX, TEX_H - 64);
  ctx.textAlign = 'right';
  ctx.fillText(`PAGE ${pageNumber}`, TEX_W - 88, TEX_H - 64);

  return finalizeTexture(canvas, scale);
}

/**
 * Renders Right Cotton Paper Page of a Folio
 */
export function renderRightFolioTexture(
  folio: BookFolioData,
  pageNumber: number,
  paperImg: HTMLImageElement | null,
  scale = getRecommendedTextureScale()
): THREE.CanvasTexture {
  const { canvas, ctx } = createScaledCanvas(scale);

  drawCottonPaperBase(ctx, 'right', paperImg);

  const padX = 104;
  const contentW = TEX_W - padX - 84;

  // Header
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 22px "Courier Prime", monospace';
  ctx.fillText('SPECIFICATIONS & INCLUDED CRAFT', padX, 112);
  ctx.textAlign = 'right';
  ctx.fillText(`PAGE ${pageNumber}`, TEX_W - 84, 112);

  ctx.strokeStyle = '#D5C5AE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 146);
  ctx.lineTo(TEX_W - 84, 146);
  ctx.stroke();

  // Two Specification Boxes (Timeline & Reference Rate)
  const boxW = (contentW - 26) / 2;
  const boxY = 184;
  const boxH = 148;

  // Box 1: Timeline
  ctx.fillStyle = 'rgba(255, 253, 248, 0.86)';
  ctx.fillRect(padX, boxY, boxW, boxH);
  ctx.strokeStyle = '#D2C2AA';
  ctx.lineWidth = 2;
  ctx.strokeRect(padX, boxY, boxW, boxH);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 19px "Courier Prime", monospace';
  ctx.fillText('TYPICAL TIMELINE', padX + 24, boxY + 46);
  ctx.fillStyle = '#2B231D';
  ctx.font = '700 32px "Playfair Display", Georgia, serif';
  ctx.fillText(folio.timeline, padX + 24, boxY + 104);

  // Box 2: Reference Rate
  const box2X = padX + boxW + 26;
  ctx.fillStyle = 'rgba(255, 253, 248, 0.86)';
  ctx.fillRect(box2X, boxY, boxW, boxH);
  ctx.strokeStyle = '#D2C2AA';
  ctx.strokeRect(box2X, boxY, boxW, boxH);

  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 19px "Courier Prime", monospace';
  ctx.fillText('REFERENCE RATE', box2X + 24, boxY + 46);
  ctx.fillStyle = '#2F5233';
  ctx.font = '700 27px "Playfair Display", Georgia, serif';
  drawWrappedText(ctx, folio.packageRef, box2X + 24, boxY + 96, boxW - 40, 34);

  // Section Label
  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 22px "Courier Prime", monospace';
  ctx.fillText('WHAT WE CRAFT INSIDE:', padX, 405);

  // Checklist Items
  let itemY = 468;
  folio.highlights.forEach((item) => {
    // Botanical Green Check Circle
    ctx.beginPath();
    ctx.arc(padX + 18, itemY - 10, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#E3EFE4';
    ctx.fill();
    ctx.strokeStyle = '#2F5233';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Checkmark tick
    ctx.beginPath();
    ctx.moveTo(padX + 10, itemY - 10);
    ctx.lineTo(padX + 16, itemY - 4);
    ctx.lineTo(padX + 27, itemY - 17);
    ctx.strokeStyle = '#2F5233';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.fillStyle = '#2B231D';
    ctx.font = '500 28px "Inter", sans-serif';
    itemY = drawWrappedText(ctx, item, padX + 52, itemY, contentW - 56, 40) + 26;
  });

  // Best For Stamp Box near bottom
  const footBoxY = 1040;
  ctx.strokeStyle = '#D5C5AE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footBoxY);
  ctx.lineTo(TEX_W - 84, footBoxY);
  ctx.stroke();

  ctx.fillStyle = '#8A7B6D';
  ctx.font = '700 21px "Courier Prime", monospace';
  ctx.fillText('IDEAL FOR:', padX, footBoxY + 48);

  ctx.fillStyle = '#2B231D';
  ctx.font = '700 28px "Playfair Display", Georgia, serif';
  ctx.fillText(folio.idealFor, padX, footBoxY + 92);

  // Bottom Turn Prompt
  ctx.textAlign = 'right';
  ctx.fillStyle = '#A64B2A';
  ctx.font = '700 21px "Courier Prime", monospace';
  ctx.fillText('SCROLL TO TURN PAGE ↓', TEX_W - 84, TEX_H - 64);

  return finalizeTexture(canvas, scale);
}

/**
 * Renders a warm cotton paper backing for single-page mobile sheet turns
 * (reused across all soft sheets so zero extra RAM is allocated).
 */
export function renderBlankCottonBackTexture(
  paperImg: HTMLImageElement | null,
  scale = getRecommendedTextureScale()
): THREE.CanvasTexture {
  const { canvas, ctx } = createScaledCanvas(scale);
  drawCottonPaperBase(ctx, 'left', paperImg);
  return finalizeTexture(canvas, scale);
}
