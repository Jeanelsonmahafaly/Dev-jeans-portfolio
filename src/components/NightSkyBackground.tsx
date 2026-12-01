import { useEffect, useRef, type CSSProperties } from 'react';
import './NightSkyBackground.css';
import {
  createSnake,
  drawSnake,
  poseSnake,
  stretchSnake,
  updateSnake,
  type Snake,
  type SnakeWorld,
} from './nightSkySnake';

/**
 * Fond animé « ciel de nuit IA » : aurore + brume (CSS), étoiles, particules,
 * serpent lumineux et étoiles filantes (un seul canvas 2D), puis un voile de lisibilité.
 *
 * À placer en premier enfant d'une section `relative overflow-hidden`.
 * Dans cette section :
 * - `data-sky-quiet` marque une zone de lecture : les particules y sont
 *   atténuées et les étoiles filantes l'évitent ;
 * - `data-sky-cover` marque un bloc qui masque le ciel : les étoiles filantes
 *   privilégient les trajectoires dégagées.
 * Les couleurs sont attendues au format hexadécimal.
 */
export interface NightSkyBackgroundProps {
  starColor?: string;
  greenColor?: string;
  blueColor?: string;
  trailColor?: string;
  hazeColor?: string;
  /** Intensité de la brume du bas, de 0 à 1. */
  haze?: number;
  starDensity?: number;
  particleDensity?: number;
  /** Multiplicateur de vitesse (dérive, scintillement, étoiles filantes). */
  speed?: number;
  /** Angle des étoiles filantes, en degrés sous l'horizontale. */
  angle?: number;
  /** Multiplicateur de fréquence des étoiles filantes. */
  frequency?: number;
  /** Parallaxe et répulsion à la souris (jamais sur écran tactile). */
  interactive?: boolean;
  shootingStars?: boolean;
  /** Serpent lumineux qui circule entre les blocs. */
  snake?: boolean;
  /** 1 (vert) ou 2 (avec un second serpent bleu, plus petit). */
  snakeCount?: number;
  /** Multiplicateur de la vitesse du serpent. */
  snakeSpeed?: number;
  /** Nombre de segments de la queue. */
  snakeLength?: number;
}

const LIME = '#a3e635';
const MINT_TRAIL = '#6ee7b7';
const MOBILE_BREAKPOINT = 768;
const REPEL_RADIUS = 120;
const REPEL_STRENGTH = 42;
const QUIET_FEATHER = 70;
const MAX_SHOOTING = 2;
const FRAME_MS = 1000 / 60;
const TAU = Math.PI * 2;

/** Profondeurs du champ d'étoiles, de la plus lointaine à la plus proche. */
const STAR_LAYERS = [
  { share: 0.5, minR: 0.3, maxR: 0.6, alpha: 0.7, parallax: 3 },
  { share: 0.3, minR: 0.5, maxR: 0.9, alpha: 0.85, parallax: 6 },
  { share: 0.2, minR: 0.8, maxR: 1.2, alpha: 1, parallax: 10 },
];

interface Star {
  /** Position relative (0..1) : un changement de hauteur ne redistribue rien. */
  u: number;
  v: number;
  r: number;
  layer: number;
  phase: number;
  twinkle: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  glow: number; // index du sprite de halo, -1 = sans halo
  color: string;
  phase: number;
  twinkle: number;
  wavePhase: number;
  waveSpeed: number;
  waveAmp: number;
  age: number;
  life: number;
  pushX: number;
  pushY: number;
}

interface ShootingStar {
  x: number;
  y: number;
  velocity: number; // px par seconde
  age: number;
  life: number;
  length: number;
  width: number;
  color: string;
}

interface Zone {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const toRgb = (hex: string): string => {
  let value = hex.replace('#', '');
  if (value.length === 3) value = value.split('').map((c) => c + c).join('');
  const int = parseInt(value.slice(0, 6), 16);
  if (Number.isNaN(int)) return '255, 255, 255';
  return `${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}`;
};

/**
 * Halo pré-rendu : bien moins coûteux que `shadowBlur` appliqué à chaque
 * particule à chaque image.
 */
const createGlowSprite = (color: string): HTMLCanvasElement => {
  const size = 64;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const context = sprite.getContext('2d');
  if (!context) return sprite;
  const rgb = toRgb(color);
  const half = size / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, `rgba(${rgb}, 0.9)`);
  gradient.addColorStop(0.2, `rgba(${rgb}, 0.55)`);
  gradient.addColorStop(0.45, `rgba(${rgb}, 0.16)`);
  gradient.addColorStop(1, `rgba(${rgb}, 0)`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return sprite;
};

/** Position dans la section sans tenir compte des transformations d'animation. */
const layoutZone = (element: HTMLElement, container: HTMLElement): Zone => {
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = element;
  while (node && node !== container) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { left, top, right: left + element.offsetWidth, bottom: top + element.offsetHeight };
};

const NightSkyBackground = ({
  starColor = '#e0e6ff',
  greenColor = '#4ade80',
  blueColor = '#7dd3fc',
  trailColor = '#7cc4ff',
  hazeColor = '#0e7490',
  haze = 0.5,
  starDensity = 1,
  particleDensity = 1,
  speed = 1,
  angle = 32,
  frequency = 1,
  interactive = true,
  shootingStars = true,
  snake = true,
  snakeCount = 1,
  snakeSpeed = 1,
  snakeLength = 50,
}: NightSkyBackgroundProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!root || !canvas || !context) return;
    const section = root.parentElement ?? root;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    let reduced = motionQuery.matches;

    const direction = { x: Math.cos((angle * Math.PI) / 180), y: Math.sin((angle * Math.PI) / 180) };
    const greens = [greenColor, LIME];
    const sprites = [createGlowSprite(greenColor), createGlowSprite(LIME)];
    const headSprite = createGlowSprite('#ffffff');
    const starSprite = createGlowSprite(starColor);
    const snakeSprites = [createGlowSprite('#10b981'), createGlowSprite('#38bdf8')];

    let width = 0;
    let height = 0;
    let generatedHeight = 0;
    let stars: Star[] = [];
    let particles: Particle[] = [];
    let shooting: ShootingStar[] = [];
    let snakes: Snake[] = [];
    let pixelRatio = 1;
    let zones: Zone[] = [];
    let covers: Zone[] = [];
    let time = 0;
    let lastFrame = 0;
    let frame = 0;
    let nextShooting = 900;
    let shootingCount = 0;
    let inView = true;
    let resizeTimer = 0;
    const mouse = { x: 0, y: 0, active: false };
    const parallax = { x: 0, y: 0 };

    const canInteract = () => interactive && !reduced && pointerQuery.matches;

    /** Forte densité en haut à droite (zone d'aurore), décroissante ensuite. */
    const placeParticle = (particle: Particle) => {
      particle.x = width - Math.pow(Math.random(), 1.8) * width;
      particle.y = Math.pow(Math.random(), 1.8) * height;
      particle.age = 0;
      particle.life = rand(10, 22);
      particle.pushX = 0;
      particle.pushY = 0;
    };

    const createParticle = (): Particle => {
      const isGreen = Math.random() < 0.7;
      const colorIndex = Math.random() < 0.65 ? 0 : 1;
      const heading = rand(200, 250) * (Math.PI / 180); // vers le haut-gauche
      const velocity = rand(0.05, 0.25);
      const particle: Particle = {
        x: 0,
        y: 0,
        vx: Math.cos(heading) * velocity,
        vy: Math.sin(heading) * velocity,
        r: isGreen ? rand(0.8, 2.2) : rand(0.5, 1.4),
        glow: isGreen ? colorIndex : -1,
        color: isGreen ? greens[colorIndex] : blueColor,
        phase: rand(0, TAU),
        twinkle: rand(0.6, 2.2),
        wavePhase: rand(0, TAU),
        waveSpeed: rand(0.3, 0.9),
        waveAmp: rand(3, 11),
        age: 0,
        life: 0,
        pushX: 0,
        pushY: 0,
      };
      placeParticle(particle);
      particle.age = rand(0, particle.life);
      return particle;
    };

    const snakeWorld = (): SnakeWorld => ({
      width,
      height,
      viewportHeight: window.innerHeight,
      textZones: zones,
      coverZones: covers,
      mouse: mouse.active && canInteract() ? mouse : null,
    });

    const generate = () => {
      const mobile = width < MOBILE_BREAKPOINT;
      const starCount = Math.round(Math.min((width * height) / 4000, mobile ? 120 : 300) * starDensity);
      const particleCount = Math.round((mobile ? 50 : 120) * particleDensity);

      stars = Array.from({ length: starCount }, (_, index) => {
        const ratio = index / starCount;
        const layer =
          ratio < STAR_LAYERS[0].share ? 0 : ratio < STAR_LAYERS[0].share + STAR_LAYERS[1].share ? 1 : 2;
        return {
          u: Math.random(),
          v: Math.random(),
          r: rand(STAR_LAYERS[layer].minR, STAR_LAYERS[layer].maxR),
          layer,
          phase: rand(0, TAU),
          twinkle: rand(0.5, 2.4),
        };
      });
      particles = Array.from({ length: particleCount }, createParticle);
      shooting = [];
      const total = snake ? Math.min(Math.max(Math.round(snakeCount), 0), 2) : 0;
      snakes = Array.from({ length: total }, (_, index) => createSnake(snakeWorld(), index, snakeLength));
      generatedHeight = height;
    };

    const measureZones = () => {
      const collect = (selector: string) =>
        Array.from(section.querySelectorAll<HTMLElement>(selector)).map((element) => layoutZone(element, section));
      zones = collect('[data-sky-quiet]');
      covers = collect('[data-sky-cover]');
      // Le voile CSS suit le bloc de texte réel, quel que soit l'écran.
      const zone = zones[0];
      if (!zone) return;
      const zoneWidth = zone.right - zone.left;
      const zoneHeight = zone.bottom - zone.top;
      root.style.setProperty('--ns-veil-x', `${zone.left + zoneWidth / 2}px`);
      root.style.setProperty('--ns-veil-y', `${zone.top + zoneHeight / 2}px`);
      root.style.setProperty('--ns-veil-rx', `${zoneWidth * 0.95}px`);
      root.style.setProperty('--ns-veil-ry', `${zoneHeight * 1.7}px`);
    };

    /** 0,5 dans une zone de lecture, 1 au-delà de la marge de transition. */
    const readabilityFactor = (x: number, y: number) => {
      let factor = 1;
      for (const zone of zones) {
        const dx = Math.max(zone.left - x, 0, x - zone.right);
        const dy = Math.max(zone.top - y, 0, y - zone.bottom);
        factor = Math.min(factor, 0.5 + 0.5 * clamp01(Math.hypot(dx, dy) / QUIET_FEATHER));
      }
      return factor;
    };

    const isInside = (x: number, y: number, list: Zone[], margin: number) =>
      list.some(
        (z) => x > z.left - margin && x < z.right + margin && y > z.top - margin && y < z.bottom + margin,
      );

    /** Gêne d'une trajectoire : le texte pèse bien plus lourd qu'un bloc opaque. */
    const pathPenalty = (x: number, y: number, distance: number) => {
      let penalty = 0;
      for (let step = 0; step <= 24; step++) {
        const px = x + direction.x * distance * (step / 24);
        const py = y + direction.y * distance * (step / 24);
        if (isInside(px, py, zones, 24)) penalty += 5;
        if (isInside(px, py, covers, 0)) penalty += 1;
        if (px > width || py > height) penalty += 1;
      }
      return penalty;
    };

    const createShootingStar = (): ShootingStar => {
      const velocity = rand(8, 14) * 60 * speed;
      const life = rand(0.8, 1.4);
      let best = { x: 0, y: 0, penalty: Infinity };
      // Plusieurs essais pour retenir la trajectoire la plus dégagée.
      for (let attempt = 0; attempt < 16 && best.penalty > 0; attempt++) {
        const x = rand(-0.05, 0.75) * width;
        const y = rand(0.02, 0.33) * Math.min(height, window.innerHeight);
        const penalty = pathPenalty(x, y, velocity * life);
        if (penalty < best.penalty) best = { x, y, penalty };
      }
      return {
        x: best.x,
        y: best.y,
        velocity,
        age: 0,
        life,
        length: rand(80, 160),
        width: rand(1, 1.5),
        color: shootingCount++ % 2 === 0 ? trailColor : MINT_TRAIL,
      };
    };

    const update = (dt: number) => {
      const seconds = dt / 1000;
      const frames = dt / FRAME_MS;
      time += seconds * speed;

      const targetX = mouse.active && canInteract() ? (mouse.x / width - 0.5) * 2 : 0;
      const targetY = mouse.active && canInteract() ? (mouse.y / height - 0.5) * 2 : 0;
      const ease = 1 - Math.pow(0.95, frames);
      parallax.x += (targetX - parallax.x) * ease;
      parallax.y += (targetY - parallax.y) * ease;

      const repelEase = 1 - Math.pow(0.92, frames);
      for (const p of particles) {
        p.x += p.vx * speed * frames;
        p.y += p.vy * speed * frames;
        p.age += seconds;
        if (p.age > p.life || p.x < -20 || p.y < -20 || p.x > width + 20 || p.y > height + 20) {
          placeParticle(p);
        }

        let pushX = 0;
        let pushY = 0;
        if (mouse.active && canInteract()) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distance = Math.hypot(dx, dy);
          if (distance < REPEL_RADIUS && distance > 0.01) {
            const force = Math.pow(1 - distance / REPEL_RADIUS, 2) * REPEL_STRENGTH;
            pushX = (dx / distance) * force;
            pushY = (dy / distance) * force;
          }
        }
        p.pushX += (pushX - p.pushX) * repelEase;
        p.pushY += (pushY - p.pushY) * repelEase;
      }

      const world = snakeWorld();
      snakes.forEach((item) => updateSnake(item, world, dt, snakeSpeed));

      for (const s of shooting) s.age += seconds;
      shooting = shooting.filter((s) => s.age < s.life);

      if (shootingStars && frequency > 0) {
        nextShooting -= dt;
        if (nextShooting <= 0 && shooting.length < MAX_SHOOTING) {
          shooting.push(createShootingStar());
          nextShooting = rand(2500, 6000) / frequency;
        }
      }
    };

    const drawStars = () => {
      context.fillStyle = starColor;
      for (const star of stars) {
        const layer = STAR_LAYERS[star.layer];
        const wave = 0.5 + 0.5 * Math.sin(time * star.twinkle + star.phase);
        const alpha = (0.15 + 0.75 * wave) * layer.alpha;
        const x = star.u * (width + 24) - 12 - parallax.x * layer.parallax;
        const y = star.v * (height + 24) - 12 - parallax.y * layer.parallax;
        if (star.layer === 2) {
          const halo = star.r * 5;
          context.globalAlpha = alpha * 0.45;
          context.drawImage(starSprite, x - halo, y - halo, halo * 2, halo * 2);
        }
        context.globalAlpha = alpha;
        context.beginPath();
        context.arc(x, y, star.r, 0, TAU);
        context.fill();
      }
    };

    const drawParticles = () => {
      for (const p of particles) {
        const wave = Math.sin(time * p.waveSpeed + p.wavePhase) * p.waveAmp;
        const x = p.x + wave * 0.7 + p.pushX;
        const y = p.y - wave * 0.7 + p.pushY;
        const fade = reduced ? 1 : clamp01(Math.min(p.age, p.life - p.age) / 1.5);
        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * p.twinkle + p.phase));
        const alpha = twinkle * fade * readabilityFactor(x, y);
        if (alpha <= 0.01) continue;

        context.globalAlpha = alpha;
        if (p.glow >= 0) {
          const halo = p.r + 5 + p.r * 3;
          context.drawImage(sprites[p.glow], x - halo, y - halo, halo * 2, halo * 2);
        }
        context.fillStyle = p.color;
        context.beginPath();
        context.arc(x, y, p.r, 0, TAU);
        context.fill();
      }
    };

    const drawShootingStars = () => {
      context.lineCap = 'round';
      for (const s of shooting) {
        const progress = s.age / s.life;
        const fadeIn = Math.pow(clamp01(progress / 0.2), 2);
        const fadeOut = 1 - Math.pow(clamp01((progress - 0.55) / 0.45), 2);
        const alpha = fadeIn * fadeOut;
        const travelled = s.velocity * s.age;
        const headX = s.x + direction.x * travelled;
        const headY = s.y + direction.y * travelled;
        const length = Math.max(1, Math.min(s.length, travelled));
        const tailX = headX - direction.x * length;
        const tailY = headY - direction.y * length;

        const rgb = toRgb(s.color);
        const gradient = context.createLinearGradient(headX, headY, tailX, tailY);
        gradient.addColorStop(0, `rgba(255, 255, 255, 1)`);
        gradient.addColorStop(0.12, `rgba(${rgb}, 0.95)`);
        gradient.addColorStop(1, `rgba(${rgb}, 0)`);
        context.strokeStyle = gradient;

        context.beginPath();
        context.moveTo(headX, headY);
        context.lineTo(tailX, tailY);
        context.globalAlpha = alpha * 0.22; // diffusion autour de la traînée
        context.lineWidth = s.width * 4;
        context.stroke();
        context.globalAlpha = alpha;
        context.lineWidth = s.width;
        context.stroke();

        context.drawImage(headSprite, headX - 10, headY - 10, 20, 20);
        context.fillStyle = '#ffffff';
        context.beginPath();
        context.arc(headX, headY, s.width * 1.1, 0, TAU);
        context.fill();
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = 'lighter';
      drawStars();
      drawParticles();
      const world = snakeWorld();
      snakes.forEach((item, index) => drawSnake(context, item, world, snakeSprites[index], pixelRatio));
      drawShootingStars();
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
    };

    /** Image figée : une étoile filante arrêtée en plein vol. */
    const drawStatic = () => {
      parallax.x = 0;
      parallax.y = 0;
      shooting = [];
      snakes.forEach((item) => poseSnake(item, snakeWorld()));
      if (shootingStars) {
        // On choisit d'abord où figer la tête, pour que l'étoile reste visible
        // même quand le ciel dégagé est étroit (mobile).
        const star = createShootingStar();
        star.age = star.life * 0.45;
        star.length = 90;
        const travelled = star.velocity * star.age;
        for (let attempt = 0; attempt < 200; attempt++) {
          const headX = rand(0.15, 0.97) * width;
          const headY = rand(16, Math.min(height, window.innerHeight) * 0.55);
          star.x = headX - direction.x * travelled;
          star.y = headY - direction.y * travelled;
          const clear = [0, 0.5, 1].every((part) => {
            const x = headX - direction.x * star.length * part;
            const y = headY - direction.y * star.length * part;
            return !isInside(x, y, zones, 0) && !isInside(x, y, covers, 0);
          });
          if (clear) break;
        }
        shooting.push(star);
      }
      draw();
    };

    const loop = (now: number) => {
      const dt = lastFrame ? Math.min(now - lastFrame, 50) : FRAME_MS;
      lastFrame = now;
      update(dt);
      draw();
      frame = requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      const shouldRun = inView && !document.hidden && !reduced;
      root.classList.toggle('night-sky--paused', !inView || document.hidden);
      if (shouldRun && !frame) {
        lastFrame = 0;
        frame = requestAnimationFrame(loop);
      } else if (!shouldRun && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const resize = () => {
      const nextWidth = root.clientWidth;
      const nextHeight = root.clientHeight;
      if (!nextWidth || !nextHeight) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(nextWidth * dpr);
      const pixelHeight = Math.round(nextHeight * dpr);
      measureZones();
      if (canvas.width === pixelWidth && canvas.height === pixelHeight && nextWidth === width) return;

      // Un petit changement de hauteur (onglet, langue, barre mobile) étire le
      // ciel au lieu de le redessiner entièrement.
      const regenerate =
        nextWidth !== width || Math.abs(nextHeight - generatedHeight) > generatedHeight * 0.2;
      const stretch = height ? nextHeight / height : 1;
      width = nextWidth;
      height = nextHeight;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      pixelRatio = dpr;

      if (regenerate) generate();
      else {
        particles.forEach((p) => (p.y *= stretch));
        snakes.forEach((item) => stretchSnake(item, stretch));
      }

      if (reduced) drawStatic();
      else draw();
    };

    const scheduleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 200);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      mouse.active = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= rect.width && mouse.y <= rect.height;
    };
    const handlePointerLeave = () => {
      mouse.active = false;
    };
    const handleMotionChange = () => {
      reduced = motionQuery.matches;
      shooting = [];
      syncLoop();
      if (reduced) drawStatic();
    };

    resize();

    const resizeObserver = new ResizeObserver(scheduleResize);
    resizeObserver.observe(root);
    section
      .querySelectorAll('[data-sky-quiet], [data-sky-cover]')
      .forEach((element) => resizeObserver.observe(element));

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncLoop();
    });
    intersectionObserver.observe(root);

    window.addEventListener('resize', scheduleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', syncLoop);
    motionQuery.addEventListener('change', handleMotionChange);
    syncLoop();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('resize', scheduleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', syncLoop);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [
    starColor,
    greenColor,
    blueColor,
    trailColor,
    starDensity,
    particleDensity,
    speed,
    angle,
    frequency,
    interactive,
    shootingStars,
    snake,
    snakeCount,
    snakeSpeed,
    snakeLength,
  ]);

  const style = {
    '--ns-haze-rgb': toRgb(hazeColor),
    '--ns-haze': clamp01(haze),
  } as CSSProperties;

  return (
    <div ref={rootRef} className="night-sky" style={style} aria-hidden="true">
      <div className="night-sky__aurora" />
      <div className="night-sky__haze" />
      <canvas ref={canvasRef} className="night-sky__canvas" aria-hidden="true" />
      <div className="night-sky__veil" />
    </div>
  );
};

export default NightSkyBackground;
