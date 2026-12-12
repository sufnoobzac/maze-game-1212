import { carveFloor, FLOORS } from './carve.js';
import { boardBoxes, cellAt, cellGrid } from './layout.js';
import { drawMaze } from './draw.js';
import { drawHud } from './hud.js';
import { drawMap } from './map-panel.js';
import { bindInput } from './input.js';
import { CHALK_MAX, chalkMarks, clockFromSteps, exploredKeys, formatClock, measureWalk } from './tools.js';
import { buildWalk, cellKey, coldPaint, cutIndex, facingOf, isOpen } from './walk.js';

const canvas = document.querySelector('#board');
const ctx = canvas.getContext('2d');

export function readQuery() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || '1');
  return {
    shot: params.get('shot'),
    seed: Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : 1,
  };
}

export function makeModel(run) {
  const slice = run.trail.slice(0, run.index + 1);
  const measured = measureWalk(run.wall, slice, run.start, run.exit);
  const player = slice[slice.length - 1];
  return {
    boxes: boardBoxes(),
    grid: cellGrid(run.gridW, run.gridH),
    wall: run.wall,
    gridW: run.gridW,
    gridH: run.gridH,
    start: run.start,
    exit: run.exit,
    cold: run.cold,
    explored: exploredKeys(slice),
    player,
    facing: run.facing,
    chalk: run.chalk,
    chalkLeft: run.chalkLeft,
    phase: run.phase,
    floor: run.floor,
    steps: measured.steps,
    cost: measured.cost,
    lamp: measured.lamp,
    clockText: formatClock(run.clockMs),
  };
}

export function render(run) {
  const model = makeModel(run);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawHud(ctx, model);
  drawMaze(ctx, model);
  drawMap(ctx, model);
}

export function boot() {
  const query = readQuery();
  const startFloor = query.shot ? 2 : 1;
  const run = createRun(query.seed, startFloor);
  if (query.shot) {
    applyShot(run, query.shot);
    render(run);
    return;
  }
  run.started = performance.now();
  bindInput(canvas, {
    move(dir) {
      stepLive(run, dir);
      render(run);
    },
    chalkAt(x, y) {
      dropChalk(run, x, y);
      render(run);
    },
    nextFloor() {
      advanceFloor(run);
      render(run);
    },
  });
  const tick = () => {
    if (run.phase === 'play') run.clockMs = performance.now() - run.started;
    render(run);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function createRun(seed, floor) {
  const carved = carveFloor(seed, floor - 1);
  const walk = buildWalk(carved.wall, carved.start, carved.exit);
  return {
    seed,
    floor,
    wall: carved.wall,
    gridW: carved.gridW,
    gridH: carved.gridH,
    start: carved.start,
    exit: carved.exit,
    cold: coldPaint(carved.wall, carved.start, carved.exit),
    walk,
    trail: [{ x: carved.start.x, y: carved.start.y }],
    index: 0,
    facing: { x: 1, y: 0 },
    chalk: [],
    chalkLeft: CHALK_MAX,
    phase: 'play',
    clockMs: 0,
    started: 0,
  };
}

function applyShot(run, shot) {
  const index = cutIndex(run.walk, shot);
  run.trail = run.walk.cells.slice(0, index + 1);
  run.index = run.trail.length - 1;
  run.facing = facingOf(run.trail, run.index);
  run.chalk = chalkMarks(run.walk, run.index);
  run.chalkLeft = CHALK_MAX - run.chalk.length;
  run.clockMs = clockFromSteps(run.index);
  run.phase = shot === 'end' ? 'out' : 'play';
}

function stepLive(run, dir) {
  if (run.phase !== 'play') return;
  const here = run.trail[run.index];
  const nx = here.x + dir.x;
  const ny = here.y + dir.y;
  if (!isOpen(run.wall, nx, ny)) return;
  run.trail.push({ x: nx, y: ny });
  run.index = run.trail.length - 1;
  run.facing = { x: dir.x, y: dir.y };
  if (nx === run.exit.x && ny === run.exit.y) {
    run.phase = 'out';
    run.clockMs = performance.now() - run.started;
  }
}

function dropChalk(run, x, y) {
  if (run.chalkLeft <= 0) return;
  const grid = cellGrid(run.gridW, run.gridH);
  const cell = cellAt(grid, x, y);
  if (!cell) return;
  if (run.wall[cell.y][cell.x] !== 0) return;
  const seen = exploredKeys(run.trail.slice(0, run.index + 1));
  if (!seen.has(cellKey(cell.x, cell.y))) return;
  if (run.chalk.some((mark) => mark.x === cell.x && mark.y === cell.y)) return;
  run.chalk.push({ x: cell.x, y: cell.y });
  run.chalkLeft -= 1;
}

function advanceFloor(run) {
  if (run.phase !== 'out') return;
  const next = run.floor >= FLOORS.length ? 1 : run.floor + 1;
  const keptClock = run.clockMs;
  const keptSeed = run.seed;
  const fresh = createRun(keptSeed, next);
  run.wall = fresh.wall;
  run.gridW = fresh.gridW;
  run.gridH = fresh.gridH;
  run.start = fresh.start;
  run.exit = fresh.exit;
  run.cold = fresh.cold;
  run.walk = fresh.walk;
  run.trail = fresh.trail;
  run.index = 0;
  run.facing = { x: 1, y: 0 };
  run.chalk = [];
  run.chalkLeft = CHALK_MAX;
  run.floor = next;
  run.phase = 'play';
  run.started = performance.now() - keptClock;
  run.clockMs = keptClock;
}

boot();
