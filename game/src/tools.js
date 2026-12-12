import { cellKey, isDeadEnd } from './walk.js';

export const CHALK_MAX = 3;

export function measureWalk(wall, cells, start, exit) {
  let cost = 0;
  let lamp = 100;
  for (let i = 0; i < cells.length; i++) {
    if (i > 0) lamp = Math.max(0, lamp - 1);
    const cell = cells[i];
    if (isDeadEnd(wall, cell.x, cell.y, start, exit)) {
      cost += 1;
      lamp = Math.max(0, lamp - 8);
    }
  }
  return {
    steps: Math.max(0, cells.length - 1),
    cost,
    lamp,
  };
}

export function clockFromSteps(steps) {
  return 14000 + steps * 1650;
}

export function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  const mm = minutes < 10 ? '0' + minutes : String(minutes);
  const ss = seconds < 10 ? '0' + seconds : String(seconds);
  return mm + ':' + ss;
}

export function exploredKeys(cells) {
  const keys = [];
  const seen = new Set();
  for (const cell of cells) {
    const key = cellKey(cell.x, cell.y);
    if (seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
  }
  return seen;
}

export function chalkMarks(walk, index) {
  if (!walk.junction) return [];
  const seen = exploredKeys(walk.cells.slice(0, index + 1));
  const key = cellKey(walk.junction.x, walk.junction.y);
  if (!seen.has(key)) return [];
  return [{ x: walk.junction.x, y: walk.junction.y }];
}
