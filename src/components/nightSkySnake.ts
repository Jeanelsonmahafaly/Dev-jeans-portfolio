/**
 * « Serpent lumineux » du ciel de nuit : une comète qui circule dans le hero en
 * contournant les blocs de contenu. Aucun canvas ni boucle propre : le fond
 * appelle `updateSnake` puis `drawSnake` à chaque image.
 */

export interface SkyZone {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SnakeWorld {
  width: number;
  height: number;
  viewportHeight: number;
  /** Zones de lecture : fortement évitées, serpent atténué s'il les traverse. */
  textZones: SkyZone[];
  /** Blocs opaques (photo, carte, boutons) : contournés. */
  coverZones: SkyZone[];
  /** Curseur dans les coordonnées du canvas, ou `null` (absent, tactile). */
  mouse: { x: number; y: number } | null;
}

interface Point {
  x: number;
  y: number;
}

interface Dust extends Point {
  vx: number;
  vy: number;
  r: number;
  age: number;
}

interface Palette {
  head: string;
  shadow: string;
  stops: [string, string, string];
}

export interface Snake {
  x: number;
  y: number;
  heading: number;
  time: number;
  scale: number;
  palette: Palette;
  /** Couleur de chaque segment, calculée une fois. */
  colors: string[];
  points: Point[];
  dust: Dust[];
  dustClock: number;
  phases: number[];
  target: Point;
  targetAge: number;
  attraction: number;
  cooldown: number;
}

const FRAME_MS = 1000 / 60;
const TAU = Math.PI * 2;
const FOLLOW = 0.3;
const LOOK_AHEAD = 55;
const AVOID_RADIUS = 70;
const MOUSE_RADIUS = 150;

const PALETTES: Palette[] = [
  { head: '#6ee7b7', shadow: '#10b981', stops: ['#6ee7b7', '#10b981', '#0ea5e9'] },
  { head: '#7dd3fc', shadow: '#38bdf8', stops: ['#7dd3fc', '#38bdf8', '#6366f1'] },
];

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const mix = (from: string, to: string, amount: number) => {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const channel = (shift: number) =>
    Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * amount);
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
};

const isNarrow = (world: SnakeWorld) => world.width < 768;
const edgeMargin = (world: SnakeWorld) => (isNarrow(world) ? 24 : 60);

const inside = (x: number, y: number, zones: SkyZone[], margin: number) =>
  zones.some((z) => x > z.left - margin && x < z.right + margin && y > z.top - margin && y < z.bottom + margin);

/** Destination dégagée, assez loin pour faire explorer tout le hero. */
const pickTarget = (world: SnakeWorld, from: Point): Point => {
  const margin = edgeMargin(world);
  let target = { x: rand(margin, world.width - margin), y: rand(margin, world.height - margin) };
  for (let attempt = 0; attempt < 40; attempt++) {
    const free =
      !inside(target.x, target.y, world.textZones, 30) && !inside(target.x, target.y, world.coverZones, 20);
    if (free && Math.hypot(target.x - from.x, target.y - from.y) > 220) break;
    target = { x: rand(margin, world.width - margin), y: rand(margin, world.height - margin) };
  }
  return target;
};

export const createSnake = (world: SnakeWorld, index: number, length: number): Snake => {
  const palette = PALETTES[index % PALETTES.length];
  const scale = index === 0 ? 1 : 0.72;
  const count = Math.round(clamp(length * scale, 8, 90));
  const start = pickTarget(world, { x: -1000, y: -1000 });
  const colors = Array.from({ length: count }, (_, i) => {
    const u = i / (count - 1);
    return u < 0.55
      ? mix(palette.stops[0], palette.stops[1], u / 0.55)
      : mix(palette.stops[1], palette.stops[2], (u - 0.55) / 0.45);
  });
  return {
    x: start.x,
    y: start.y,
    heading: rand(0, TAU),
    time: rand(0, 20),
    scale,
    palette,
    colors,
    points: Array.from({ length: count }, () => ({ ...start })),
    dust: [],
    dustClock: 0,
    phases: [rand(0, TAU), rand(0, TAU), rand(0, TAU), rand(0, TAU)],
    target: pickTarget(world, start),
    targetAge: 0,
    attraction: 0,
    cooldown: 0,
  };
};

/** Recale le serpent quand la hauteur du hero change. */
export const stretchSnake = (snake: Snake, ratio: number) => {
  snake.y *= ratio;
  snake.target.y *= ratio;
  snake.points.forEach((p) => (p.y *= ratio));
  snake.dust.forEach((p) => (p.y *= ratio));
};

/** Force qui écarte d'un rectangle tout en glissant le long de son bord. */
const avoidZone = (px: number, py: number, zone: SkyZone, dirX: number, dirY: number) => {
  const nearestX = clamp(px, zone.left, zone.right);
  const nearestY = clamp(py, zone.top, zone.bottom);
  let normalX = px - nearestX;
  let normalY = py - nearestY;
  const distance = Math.hypot(normalX, normalY);
  let strength: number;

  if (distance > 0.01) {
    if (distance >= AVOID_RADIUS) return null;
    normalX /= distance;
    normalY /= distance;
    strength = Math.pow(1 - distance / AVOID_RADIUS, 2) * 3;
  } else {
    // Déjà à l'intérieur : on sort par le bord le plus proche.
    const exits = [
      { d: px - zone.left, x: -1, y: 0 },
      { d: zone.right - px, x: 1, y: 0 },
      { d: py - zone.top, x: 0, y: -1 },
      { d: zone.bottom - py, x: 0, y: 1 },
    ].sort((a, b) => a.d - b.d);
    normalX = exits[0].x;
    normalY = exits[0].y;
    strength = 3.5;
  }

  const side = -normalY * dirX + normalX * dirY >= 0 ? 1 : -1;
  return {
    x: (normalX - normalY * side * 0.7) * strength,
    y: (normalY + normalX * side * 0.7) * strength,
    strength,
  };
};

export const updateSnake = (snake: Snake, world: SnakeWorld, dt: number, speed: number) => {
  const frames = dt / FRAME_MS;
  const seconds = dt / 1000;
  snake.time += seconds;
  snake.targetAge += seconds;

  const { time, phases } = snake;
  const dirX = Math.cos(snake.heading);
  const dirY = Math.sin(snake.heading);

  // Errance organique : somme de sinus de fréquences incommensurables.
  const noise =
    0.5 * Math.sin(time * 0.73 + phases[0]) +
    0.3 * Math.sin(time * 1.37 + phases[1]) +
    0.2 * Math.sin(time * 2.29 + phases[2]);
  let steerX = dirX - dirY * noise * 0.6;
  let steerY = dirY + dirX * noise * 0.6;

  const toTargetX = snake.target.x - snake.x;
  const toTargetY = snake.target.y - snake.y;
  const targetDistance = Math.hypot(toTargetX, toTargetY);
  if (targetDistance < 60 || snake.targetAge > 8) {
    snake.target = pickTarget(world, snake);
    snake.targetAge = 0;
  } else {
    steerX += (toTargetX / targetDistance) * 0.5;
    steerY += (toTargetY / targetDistance) * 0.5;
  }

  let urgency = 0;

  // Virage progressif près des bords.
  const margin = edgeMargin(world);
  const soft = margin + 80;
  const push = (gap: number) => (gap < soft ? Math.pow((soft - gap) / 80, 2) * 2.2 : 0);
  const edgeX = push(snake.x) - push(world.width - snake.x);
  const edgeY = push(snake.y) - push(world.height - snake.y);
  steerX += edgeX;
  steerY += edgeY;
  urgency = Math.max(urgency, Math.abs(edgeX), Math.abs(edgeY));

  // Zones de contenu, testées sous la tête et un peu en avant.
  const narrowFactor = isNarrow(world) ? 0.45 : 1;
  const probes = [
    { x: snake.x, y: snake.y },
    { x: snake.x + dirX * LOOK_AHEAD, y: snake.y + dirY * LOOK_AHEAD },
  ];
  const zones = [
    ...world.textZones.map((zone) => ({ zone, weight: 1.5 })),
    ...world.coverZones.map((zone) => ({ zone, weight: 1 })),
  ];
  for (const probe of probes) {
    for (const { zone, weight } of zones) {
      const force = avoidZone(probe.x, probe.y, zone, dirX, dirY);
      if (!force) continue;
      steerX += force.x * weight * narrowFactor;
      steerY += force.y * weight * narrowFactor;
      urgency = Math.max(urgency, force.strength * weight * narrowFactor);
    }
  }

  // Curiosité brève pour le curseur, puis il repart.
  snake.cooldown = Math.max(0, snake.cooldown - seconds);
  if (world.mouse && snake.cooldown === 0) {
    const dx = world.mouse.x - snake.x;
    const dy = world.mouse.y - snake.y;
    const distance = Math.hypot(dx, dy);
    if (distance < MOUSE_RADIUS && distance > 20) {
      steerX += (dx / distance) * 0.9;
      steerY += (dy / distance) * 0.9;
      snake.attraction += seconds;
      if (snake.attraction > 1.4) {
        snake.attraction = 0;
        snake.cooldown = 3;
      }
    }
  }

  const wanted = Math.atan2(steerY, steerX);
  const delta = Math.atan2(Math.sin(wanted - snake.heading), Math.cos(wanted - snake.heading));
  const maxTurn = (urgency > 0.8 ? 0.09 : 0.042) * frames;
  snake.heading += clamp(delta, -maxTurn, maxTurn);

  const velocity = (1.6 + 0.4 * Math.sin(time * 0.5 + phases[3])) * speed;
  snake.x = clamp(snake.x + Math.cos(snake.heading) * velocity * frames, 6, world.width - 6);
  snake.y = clamp(snake.y + Math.sin(snake.heading) * velocity * frames, 6, world.height - 6);

  // Chaque point rejoint le précédent avec un lissage.
  const follow = 1 - Math.pow(1 - FOLLOW, frames);
  snake.points[0].x = snake.x;
  snake.points[0].y = snake.y;
  for (let i = 1; i < snake.points.length; i++) {
    snake.points[i].x += (snake.points[i - 1].x - snake.points[i].x) * follow;
    snake.points[i].y += (snake.points[i - 1].y - snake.points[i].y) * follow;
  }

  // Poussière de comète lâchée par la queue.
  snake.dustClock += frames;
  if (snake.dustClock >= 6) {
    snake.dustClock %= 6;
    const source = snake.points[Math.floor(rand(0.4, 1) * (snake.points.length - 1))];
    snake.dust.push({
      x: source.x,
      y: source.y,
      vx: rand(-0.3, 0.3),
      vy: rand(-0.25, 0.35),
      r: rand(0.6, 1.4) * snake.scale,
      age: 0,
    });
  }
  for (const p of snake.dust) {
    p.age += seconds;
    p.x += p.vx * frames;
    p.y += p.vy * frames;
  }
  snake.dust = snake.dust.filter((p) => p.age < 1);
};

/** Pose figée (mouvement réduit) : une courbe ample dans un espace dégagé. */
export const poseSnake = (snake: Snake, world: SnakeWorld) => {
  const margin = edgeMargin(world);
  const spacing = 4;
  const count = snake.points.length;
  let best: Point[] = snake.points;
  let bestPenalty = Infinity;

  for (let attempt = 0; attempt < 500 && bestPenalty > 0; attempt++) {
    const headX = rand(margin, world.width - margin);
    const headY = rand(margin + 20, Math.min(world.height, world.viewportHeight) - 40);
    const angle = rand(0, TAU);
    const amplitude = rand(26, 44);
    let penalty = 0;
    const points = Array.from({ length: count }, (_, i) => {
      const u = i / (count - 1);
      const back = i * spacing;
      const wave = Math.sin(u * Math.PI * 1.7) * amplitude;
      const x = headX - Math.cos(angle) * back - Math.sin(angle) * wave;
      const y = headY - Math.sin(angle) * back + Math.cos(angle) * wave;
      if (inside(x, y, world.textZones, 12)) penalty += 4;
      if (inside(x, y, world.coverZones, 6)) penalty += 2;
      if (x < 8 || y < 8 || x > world.width - 8 || y > world.height - 8) penalty += 3;
      return { x, y };
    });
    if (penalty < bestPenalty) {
      best = points;
      bestPenalty = penalty;
    }
  }

  snake.points = best;
  snake.x = best[0].x;
  snake.y = best[0].y;
  snake.heading = Math.atan2(best[0].y - best[1].y, best[0].x - best[1].x);
  snake.dust = [];
};

/** 0,25 dans une zone de lecture, 1 au-delà de la marge de transition. */
const visibility = (x: number, y: number, zones: SkyZone[]) => {
  let factor = 1;
  for (const zone of zones) {
    const dx = Math.max(zone.left - x, 0, x - zone.right);
    const dy = Math.max(zone.top - y, 0, y - zone.bottom);
    factor = Math.min(factor, 0.25 + 0.75 * clamp(Math.hypot(dx, dy) / 36, 0, 1));
  }
  return factor;
};

export const drawSnake = (
  context: CanvasRenderingContext2D,
  snake: Snake,
  world: SnakeWorld,
  glow: HTMLCanvasElement,
  pixelRatio: number,
) => {
  const { points, colors, scale, time, palette } = snake;
  const count = points.length;

  for (const p of snake.dust) {
    context.globalAlpha = (1 - p.age) * 0.85 * visibility(p.x, p.y, world.textZones);
    context.fillStyle = palette.head;
    context.beginPath();
    context.arc(p.x, p.y, p.r, 0, TAU);
    context.fill();
  }

  // Ondulation perpendiculaire, nulle à la tête et croissante vers la queue.
  const body = points.map((point, i) => {
    const previous = points[Math.max(0, i - 1)];
    const next = points[Math.min(count - 1, i + 1)];
    const length = Math.hypot(next.x - previous.x, next.y - previous.y) || 1;
    const offset = Math.sin(time * 5 - i * 0.28) * 3 * Math.min(1, i / 14) * scale;
    return {
      x: point.x - ((next.y - previous.y) / length) * offset,
      y: point.y + ((next.x - previous.x) / length) * offset,
    };
  });

  // Extrémités carrées : les segments se raccordent sans surépaisseur lumineuse.
  context.lineCap = 'butt';
  for (let i = count - 2; i >= 0; i--) {
    const u = i / (count - 1);
    const previous = body[Math.max(0, i - 1)];
    const point = body[i];
    const next = body[i + 1];
    const alpha = (1 - u) * visibility(point.x, point.y, world.textZones);
    const width = (3 - 2.5 * u) * scale;

    context.strokeStyle = colors[i];
    context.beginPath();
    if (i === 0) {
      context.moveTo(point.x, point.y);
      context.lineTo((point.x + next.x) / 2, (point.y + next.y) / 2);
    } else {
      context.moveTo((previous.x + point.x) / 2, (previous.y + point.y) / 2);
      context.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
    }
    context.globalAlpha = alpha * 0.18;
    context.lineWidth = width * 3.4;
    context.stroke();
    context.globalAlpha = alpha;
    context.lineWidth = width;
    context.stroke();
  }

  // Tête : halo fort et léger battement (période de 2 s).
  const head = body[0];
  const pulse = Math.sin((time * TAU) / 2);
  const radius = 2.5 * scale * (1 + 0.15 * pulse);
  const alpha = visibility(head.x, head.y, world.textZones);
  const halo = 16 * scale;

  context.globalAlpha = alpha * 0.7;
  context.drawImage(glow, head.x - halo, head.y - halo, halo * 2, halo * 2);

  context.save();
  context.globalAlpha = alpha;
  context.shadowColor = palette.shadow;
  context.shadowBlur = (21 + 3 * pulse) * scale * pixelRatio;
  context.fillStyle = palette.head;
  context.beginPath();
  context.arc(head.x, head.y, radius, 0, TAU);
  context.fill();
  context.fill();
  context.restore();

  context.globalAlpha = alpha * 0.85;
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.arc(head.x, head.y, radius * 0.45, 0, TAU);
  context.fill();
};
