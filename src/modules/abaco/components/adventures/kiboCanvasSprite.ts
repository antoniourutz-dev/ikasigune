import { GUARDIANS } from '../../../../guardians/guardianCatalog';

let kuSprite: HTMLImageElement | undefined;
let kuSpriteFailed = false;
let fallbackMotionQuery: MediaQueryList | undefined;

/**
 * One cached image for every adventure. A pending image is left to load; the
 * legacy vector renderer below is used only if the guardian asset fails.
 * The contact point follows the transparent margins of the approved Ku art.
 */
function drawKuSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  figureHeight: number,
  timeSec = 0,
  mood: 'idle' | 'happy' | 'cheer' | 'oops' = 'idle'
): boolean {
  if (!kuSprite && typeof Image !== 'undefined') {
    kuSprite = new Image();
    kuSprite.decoding = 'async';
    kuSprite.onerror = () => { kuSpriteFailed = true; };
    kuSprite.src = GUARDIANS.ku.image;
  }
  if (kuSpriteFailed || !kuSprite) return false;
  if (!kuSprite.complete || kuSprite.naturalWidth === 0) return true;

  const animT = fallbackAnimationTime(timeSec);
  const hopOffset =
    mood === 'cheer'
      ? Math.abs(Math.sin(animT * 7.5)) * 7 * scale
      : mood === 'happy'
        ? Math.sin(animT * 3.2) * 1.8 * scale
        : 0;
  const tilt = mood === 'oops' ? Math.sin(animT * 14) * 0.06 : 0;

  const imageHeight = (figureHeight * scale) / 0.8684;
  const imageWidth = (imageHeight * kuSprite.naturalWidth) / kuSprite.naturalHeight;

  ctx.save();
  // Grounded contact shadow anchoring Ku onto stone ledges, counters, and tiles
  ctx.fillStyle = 'rgba(30, 27, 46, 0.24)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * scale, 22 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y - hopOffset);
  if (tilt !== 0) ctx.rotate(tilt);
  ctx.drawImage(
    kuSprite,
    -imageWidth * 0.529,
    -imageHeight * 0.9234,
    imageWidth,
    imageHeight
  );
  ctx.restore();
  return true;
}

function fallbackAnimationTime(timeSec: number): number {
  if (!fallbackMotionQuery && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    fallbackMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  }
  return fallbackMotionQuery?.matches ? 0 : timeSec;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export function spawnBurst(
  particles: SparkParticle[],
  x: number,
  y: number,
  colors: string[],
  count = 18
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 1.6 + Math.random() * 3.6;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.4,
      life: 1,
      maxLife: 24 + Math.floor(Math.random() * 18),
      size: 3 + Math.random() * 3.5,
      color: colors[i % colors.length],
    });
  }
}

export function spawnFloatingText(
  popups: FloatingPopup[],
  x: number,
  y: number,
  text: string,
  color = '#FDE047'
): void {
  popups.push({
    x,
    y,
    text,
    color,
    life: 0,
    maxLife: 54,
  });
}

export function updateAndDrawParticles(
  ctx: CanvasRenderingContext2D,
  particles: SparkParticle[],
  gravity = 0.09
): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += gravity;
    p.life += 1;
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
      continue;
    }
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function updateAndDrawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  popups: FloatingPopup[]
): void {
  for (let i = popups.length - 1; i >= 0; i--) {
    const pop = popups[i];
    pop.y -= 0.75;
    pop.life += 1;
    if (pop.life >= pop.maxLife) {
      popups.splice(i, 1);
      continue;
    }
    const alpha = Math.max(0, 1 - pop.life / pop.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Legacy entry point for the explorer games; renders Ku with the same anchor.
 */
export function drawKiboMini(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  timeSec = 0,
  mood: 'idle' | 'happy' | 'cheer' | 'oops' = 'idle'
): void {
  if (drawKuSprite(ctx, x, y, scale, 74, timeSec, mood)) return;
  timeSec = fallbackAnimationTime(timeSec);
  const bob = mood === 'cheer' ? Math.abs(Math.sin(timeSec * 9)) * 7 : Math.sin(timeSec * 3.5) * 2.2;

  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(scale, scale);

  // Soft ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Stubby rubbery legs
  ctx.fillStyle = '#0F766E';
  drawRoundedRect(ctx, -12, -10, 9, 10, 4);
  ctx.fill();
  drawRoundedRect(ctx, 3, -10, 9, 10, 4);
  ctx.fill();

  // Twin side arms
  const armWave = mood === 'cheer' ? -12 + Math.sin(timeSec * 14) * 5 : Math.sin(timeSec * 3.5) * 2;
  ctx.strokeStyle = '#0D9488';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -26);
  ctx.lineTo(-30, -18 + armWave);
  ctx.moveTo(22, -26);
  ctx.lineTo(30, -18 + (mood === 'cheer' ? -armWave - 18 : -armWave));
  ctx.stroke();

  // Twin brass antennas with glowing amber tips
  const antSway = Math.sin(timeSec * 4.5) * 2;
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -56);
  ctx.lineTo(-14 + antSway, -69);
  ctx.moveTo(10, -56);
  ctx.lineTo(14 + antSway, -69);
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(-14 + antSway, -70, 4.2, 0, Math.PI * 2);
  ctx.arc(14 + antSway, -70, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Main rounded sky-teal chassis
  const grad = ctx.createLinearGradient(0, -58, 0, -8);
  grad.addColorStop(0, '#5EEAD4');
  grad.addColorStop(0.55, '#14B8A6');
  grad.addColorStop(1, '#0F766E');
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, -24, -58, 48, 48, 15);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // Explorer yellow-orange bandana
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(-20, -18);
  ctx.lineTo(20, -18);
  ctx.lineTo(0, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Dark rounded screen face
  ctx.fillStyle = '#0F172A';
  drawRoundedRect(ctx, -18, -51, 36, 26, 9);
  ctx.fill();

  // Expressive eyes
  const isBlink = mood === 'idle' && Math.sin(timeSec * 1.9) > 0.96;
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';

  if (mood === 'cheer' || mood === 'happy') {
    ctx.beginPath();
    ctx.arc(-7, -39, 4.2, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7, -39, 4.2, Math.PI, 0);
    ctx.stroke();
  } else if (mood === 'oops') {
    ctx.beginPath();
    ctx.arc(-7, -39, 3.8, 0, Math.PI * 2);
    ctx.arc(7, -39, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (isBlink) {
    ctx.beginPath();
    ctx.moveTo(-11, -39);
    ctx.lineTo(-3, -39);
    ctx.moveTo(3, -39);
    ctx.lineTo(11, -39);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-7, -39, 4, 0, Math.PI * 2);
    ctx.arc(7, -39, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-5.6, -40.5, 1.4, 0, Math.PI * 2);
    ctx.arc(8.4, -40.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Friendly mouth
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (mood === 'oops') {
    ctx.arc(0, -30, 3, 0, Math.PI * 2);
  } else {
    ctx.arc(0, -33, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  ctx.restore();
}

/**
 * Legacy entry point for the workshop games, preserving their player geometry.
 */
export function drawKiboTaller(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  timeSec = 0,
  mood: 'idle' | 'happy' | 'cheer' | 'oops' = 'idle'
): void {
  if (drawKuSprite(ctx, x, y, scale, 86, timeSec, mood)) return;
  timeSec = fallbackAnimationTime(timeSec);
  const bob = mood === 'cheer' ? Math.abs(Math.sin(timeSec * 8.5)) * 7 : Math.sin(timeSec * 3.1) * 2;

  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Articulated legs
  ctx.fillStyle = '#1E293B';
  drawRoundedRect(ctx, -13, -15, 10, 15, 4);
  ctx.fill();
  drawRoundedRect(ctx, 3, -15, 10, 15, 4);
  ctx.fill();

  // Torso (brushed slate + copper belt)
  const bodyGrad = ctx.createLinearGradient(0, -40, 0, -14);
  bodyGrad.addColorStop(0, '#0F766E');
  bodyGrad.addColorStop(1, '#1E293B');
  ctx.fillStyle = bodyGrad;
  drawRoundedRect(ctx, -19, -40, 38, 27, 9);
  ctx.fill();
  ctx.strokeStyle = '#99F6E4';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Copper workshop utility strap
  ctx.fillStyle = '#D97706';
  ctx.fillRect(-18, -24, 36, 5);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(-5, -25, 10, 7);

  // Articulated arms
  const armLift = mood === 'cheer' ? -15 + Math.sin(timeSec * 12) * 4 : Math.sin(timeSec * 3) * 2;
  ctx.strokeStyle = '#0F766E';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, -33);
  ctx.lineTo(-29, -22 + armLift);
  ctx.moveTo(20, -33);
  ctx.lineTo(29, -22 + (mood === 'cheer' ? armLift : -armLift));
  ctx.stroke();

  // Copper antenna spire
  const sway = Math.sin(timeSec * 4) * 1.5;
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.lineTo(sway, -84);
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(sway, -85, 4, 0, Math.PI * 2);
  ctx.fill();

  // Sleek rectangular-rounded head
  const headGrad = ctx.createLinearGradient(0, -73, 0, -39);
  headGrad.addColorStop(0, '#2DD4BF');
  headGrad.addColorStop(1, '#0F766E');
  ctx.fillStyle = headGrad;
  drawRoundedRect(ctx, -23, -73, 46, 35, 12);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  // Workshop brass goggles resting on forehead
  ctx.fillStyle = '#B45309';
  ctx.fillRect(-22, -73, 44, 6);
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(-9, -71, 6.5, 0, Math.PI * 2);
  ctx.arc(9, -71, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.beginPath();
  ctx.arc(-9, -71, 4, 0, Math.PI * 2);
  ctx.arc(9, -71, 4, 0, Math.PI * 2);
  ctx.fill();

  // Visor screen
  ctx.fillStyle = '#0F172A';
  drawRoundedRect(ctx, -18, -63, 36, 20, 7);
  ctx.fill();

  // Eyes (cool cyan-amber)
  ctx.fillStyle = '#38BDF8';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  if (mood === 'cheer' || mood === 'happy') {
    ctx.beginPath();
    ctx.arc(-7, -53, 4, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7, -53, 4, Math.PI, 0);
    ctx.stroke();
  } else if (mood === 'oops') {
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(-7, -53, 3.6, 0, Math.PI * 2);
    ctx.arc(7, -53, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawRoundedRect(ctx, -11, -56, 7, 5, 2);
    ctx.fill();
    drawRoundedRect(ctx, 4, -56, 7, 5, 2);
    ctx.fill();
  }

  // Confident subtle grin
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -48, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

export interface ShockwaveRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

export function spawnShockwave(
  rings: ShockwaveRing[],
  x: number,
  y: number,
  color = '#38BDF8',
  maxR = 68
): void {
  rings.push({ x, y, r: 8, maxR, color, alpha: 0.95 });
}

export function updateAndDrawShockwaves(
  ctx: CanvasRenderingContext2D,
  rings: ShockwaveRing[]
): void {
  for (let i = rings.length - 1; i >= 0; i--) {
    const ring = rings[i];
    ring.r += (ring.maxR - ring.r) * 0.16 + 1.4;
    ring.alpha -= 0.038;
    if (ring.alpha <= 0) {
      rings.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, ring.alpha);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Legacy entry point for the strategy games. The guardian has no idle loop.
 */
export function drawKiboPro(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  timeSec = 0,
  mood: 'idle' | 'happy' | 'cheer' | 'oops' = 'idle'
): void {
  if (drawKuSprite(ctx, x, y, scale, 82, timeSec, mood)) return;
  timeSec = fallbackAnimationTime(timeSec);
  const hover =
    mood === 'cheer'
      ? 6 + Math.abs(Math.sin(timeSec * 9)) * 7
      : 4 + Math.sin(timeSec * 3.4) * 3;

  ctx.save();
  ctx.translate(x, y - hover * scale);
  ctx.scale(scale, scale);

  // Subtle plasma hover glow beneath thruster
  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, hover + 3, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Thruster base + blue hover jet
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(-9, -6);
  ctx.lineTo(9, -6);
  ctx.lineTo(0, 4 + Math.sin(timeSec * 22) * 2.5);
  ctx.closePath();
  ctx.fill();

  // Sleek tapered orbital torso
  const torsoGrad = ctx.createLinearGradient(0, -44, 0, -6);
  torsoGrad.addColorStop(0, '#1D4ED8');
  torsoGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = torsoGrad;
  drawRoundedRect(ctx, -18, -44, 36, 38, 12);
  ctx.fill();
  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Gold telemetry core emblem on chest
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(7, -26);
  ctx.lineTo(0, -18);
  ctx.lineTo(-7, -26);
  ctx.closePath();
  ctx.fill();

  // Floating side wing-arms
  const armWave = mood === 'cheer' ? -14 + Math.sin(timeSec * 12) * 4 : Math.sin(timeSec * 3) * 2.5;
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-21, -34);
  ctx.lineTo(-30, -21 + armWave);
  ctx.moveTo(21, -34);
  ctx.lineTo(30, -21 + (mood === 'cheer' ? armWave : -armWave));
  ctx.stroke();

  // Rotating orbital halo ring behind head
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -63, 28, 7, Math.sin(timeSec * 1.4) * 0.16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Aerodynamic head shell
  const headGrad = ctx.createLinearGradient(0, -78, 0, -43);
  headGrad.addColorStop(0, '#E2E8F0');
  headGrad.addColorStop(1, '#94A3B8');
  ctx.fillStyle = headGrad;
  drawRoundedRect(ctx, -22, -78, 44, 34, 14);
  ctx.fill();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Wraparound dark sapphire visor
  ctx.fillStyle = '#020617';
  drawRoundedRect(ctx, -18, -70, 36, 18, 8);
  ctx.fill();

  // Expressive cyan-gold visor eyes
  ctx.strokeStyle = mood === 'oops' ? '#FBBF24' : '#38BDF8';
  ctx.fillStyle = mood === 'oops' ? '#FBBF24' : '#38BDF8';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  if (mood === 'cheer' || mood === 'happy') {
    ctx.beginPath();
    ctx.arc(-7, -60, 4.2, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7, -60, 4.2, Math.PI, 0);
    ctx.stroke();
  } else if (mood === 'oops') {
    ctx.beginPath();
    ctx.arc(-7, -61, 3.6, 0, Math.PI * 2);
    ctx.arc(7, -61, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawRoundedRect(ctx, -12, -63, 8, 4.5, 2);
    ctx.fill();
    drawRoundedRect(ctx, 4, -63, 8, 4.5, 2);
    ctx.fill();
  }

  ctx.restore();
}

