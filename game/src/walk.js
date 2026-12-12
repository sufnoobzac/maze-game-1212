export function cellKey(x, y) {
  return x + ',' + y;
}

export function neighbors(wall, x, y) {
  const found = [];
  const steps = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];
  for (const step of steps) {
    const nx = x + step.x;
    const ny = y + step.y;
    if (ny < 0 || nx < 0 || ny >= wall.length || nx >= wall[0].length) continue;
    if (wall[ny][nx] !== 0) continue;
    found.push({ x: nx, y: ny });
  }
  return found;
}

export function isOpen(wall, x, y) {
  if (y < 0 || x < 0 || y >= wall.length || x >= wall[0].length) return false;
  return wall[y][x] === 0;
}

export function isDeadEnd(wall, x, y, start, exit) {
  if (!isOpen(wall, x, y)) return false;
  if (x === start.x && y === start.y) return false;
  if (x === exit.x && y === exit.y) return false;
  return neighbors(wall, x, y).length === 1;
}

export function shortestPath(wall, start, goal) {
  const height = wall.length;
  const width = wall[0].length;
  const prev = [];
  for (let y = 0; y < height; y++) {
    const row = [];
    for (let x = 0; x < width; x++) row.push(null);
    prev.push(row);
  }
  const queue = [{ x: start.x, y: start.y }];
  prev[start.y][start.x] = { x: start.x, y: start.y };
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    if (cur.x === goal.x && cur.y === goal.y) break;
    const next = neighbors(wall, cur.x, cur.y);
    for (const step of next) {
      if (prev[step.y][step.x]) continue;
      prev[step.y][step.x] = cur;
      queue.push(step);
    }
  }
  if (!prev[goal.y][goal.x]) return [{ x: start.x, y: start.y }];
  const path = [];
  let cur = { x: goal.x, y: goal.y };
  while (!(cur.x === start.x && cur.y === start.y)) {
    path.push(cur);
    cur = prev[cur.y][cur.x];
  }
  path.push({ x: start.x, y: start.y });
  path.reverse();
  return path;
}

export function coldPaint(wall, start, exit) {
  const rank = new Map();
  for (let y = 0; y < wall.length; y++) {
    for (let x = 0; x < wall[0].length; x++) {
      if (!isDeadEnd(wall, x, y, start, exit)) continue;
      let cx = x;
      let cy = y;
      const seen = new Set();
      for (let depth = 0; depth < 4; depth++) {
        const here = cellKey(cx, cy);
        if (seen.has(here)) break;
        seen.add(here);
        const strength = 3 - depth;
        if (strength > 0) rank.set(here, Math.max(rank.get(here) || 0, strength));
        const next = neighbors(wall, cx, cy).filter((cell) => !seen.has(cellKey(cell.x, cell.y)));
        if (next.length === 0) break;
        const step = next[0];
        const degree = neighbors(wall, step.x, step.y).length;
        if (degree > 2) {
          rank.set(cellKey(step.x, step.y), Math.max(rank.get(cellKey(step.x, step.y)) || 0, 1));
          break;
        }
        cx = step.x;
        cy = step.y;
      }
    }
  }
  return rank;
}

export function buildWalk(wall, start, exit) {
  const solution = shortestPath(wall, start, exit);
  const onSolution = new Set(solution.map((cell) => cellKey(cell.x, cell.y)));
  let chosen = null;
  for (let y = 0; y < wall.length; y++) {
    for (let x = 0; x < wall[0].length; x++) {
      if (!isDeadEnd(wall, x, y, start, exit)) continue;
      if (onSolution.has(cellKey(x, y))) continue;
      const spur = shortestPath(wall, start, { x, y });
      let share = 0;
      while (
        share < solution.length &&
        share < spur.length &&
        solution[share].x === spur[share].x &&
        solution[share].y === spur[share].y
      ) {
        share++;
      }
      const branch = spur.length - share;
      if (branch < 2 || share < 1) continue;
      const score = branchScore(branch, share, solution.length);
      if (!chosen || score < chosen.score) chosen = { x, y, spur, share, branch, score };
    }
  }
  if (!chosen) {
    return {
      cells: solution,
      junction: solution[0],
      deadEnd: null,
      deadIndex: 0,
    };
  }
  const prefix = solution.slice(0, chosen.share - 1);
  const into = chosen.spur.slice(chosen.share - 1);
  const returnMid = into.slice(1, -1).reverse();
  const rest = solution.slice(chosen.share - 1);
  const cells = prefix.concat(into, returnMid, rest);
  const deadIndex = prefix.length + into.length - 1;
  return {
    cells,
    junction: { x: solution[chosen.share - 1].x, y: solution[chosen.share - 1].y },
    deadEnd: { x: chosen.x, y: chosen.y },
    deadIndex,
  };
}

function branchScore(branch, share, solutionLength) {
  const band = branch >= 3 && branch <= 6 ? 0 : 8;
  const early = solutionLength === 0 ? 1 : share / solutionLength;
  return band + Math.abs(branch - 4) + early * 24;
}

export function facingOf(cells, index) {
  if (index <= 0) return { x: 1, y: 0 };
  const prev = cells[index - 1];
  const here = cells[index];
  const dx = Math.sign(here.x - prev.x);
  const dy = Math.sign(here.y - prev.y);
  if (dx === 0 && dy === 0) return { x: 1, y: 0 };
  return { x: dx, y: dy };
}

export function cutIndex(walk, shot) {
  const last = walk.cells.length - 1;
  const dead = Math.min(walk.deadIndex, last);
  if (shot === 'end') return last;
  if (shot === 'play') return Math.max(0, dead - 1);
  if (shot === 'cover') {
    const afterDead = Math.min(last, dead + 3);
    const target = Math.round(last * 0.46);
    return Math.max(afterDead, Math.min(last - 1, target));
  }
  if (shot === 'map') {
    const target = Math.round(last * 0.8);
    return Math.max(Math.min(last, dead + 3), Math.min(last - 1, target));
  }
  return 0;
}
