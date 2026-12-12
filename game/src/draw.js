import { cellKey } from './walk.js';

export function drawMaze(ctx, model) {
  const grid = model.grid;
  ctx.fillStyle = '#100c0a';
  ctx.fillRect(model.boxes.maze.x, 0, model.boxes.maze.w, model.boxes.maze.h);
  paintFloors(ctx, model);
  paintWalls(ctx, model);
  paintIn(ctx, model);
  paintExit(ctx, model);
  paintChalk(ctx, model);
  paintPlayer(ctx, model);
  if (model.phase === 'out') paintOut(ctx, model);
}

function paintFloors(ctx, model) {
  const grid = model.grid;
  for (let y = 0; y < model.gridH; y++) {
    for (let x = 0; x < model.gridW; x++) {
      if (model.wall[y][x] !== 0) continue;
      const px = grid.x + x * grid.cell;
      const py = grid.y + y * grid.cell;
      const key = cellKey(x, y);
      const walked = model.explored.has(key);
      const cold = model.cold.get(key) || 0;
      let color = walked ? '#e4c99a' : '#6e543c';
      if (cold >= 3) color = '#8eafc4';
      else if (cold === 2) color = '#b7c3c4';
      else if (cold === 1) color = '#cbb892';
      ctx.fillStyle = color;
      ctx.fillRect(px, py, grid.cell, grid.cell);
      const fleck = speckle(x, y, 3);
      ctx.fillStyle = walked ? 'rgba(80, 48, 24, 0.18)' : 'rgba(20, 12, 8, 0.22)';
      ctx.fillRect(px + 3, py + 3 + Math.floor(fleck * 6), Math.max(4, grid.cell * 0.18), 2);
    }
  }
}

function paintWalls(ctx, model) {
  const grid = model.grid;
  for (let y = 0; y < model.gridH; y++) {
    for (let x = 0; x < model.gridW; x++) {
      if (model.wall[y][x] === 0) continue;
      const px = grid.x + x * grid.cell;
      const py = grid.y + y * grid.cell;
      ctx.fillStyle = '#1c1410';
      ctx.fillRect(px, py, grid.cell, grid.cell);
      const courses = 3;
      const brickH = grid.cell / courses;
      for (let row = 0; row < courses; row++) {
        const shift = row % 2 === 0 ? 0 : grid.cell * 0.35;
        ctx.strokeStyle = '#3a2a22';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + shift, py + row * brickH, grid.cell * 0.62, brickH - 1);
      }
    }
  }
}

function paintIn(ctx, model) {
  const grid = model.grid;
  const x = grid.x + model.start.x * grid.cell;
  const y = grid.y + model.start.y * grid.cell;
  ctx.fillStyle = '#d7d3cc';
  ctx.fillRect(x + grid.cell * 0.22, y + grid.cell * 0.22, grid.cell * 0.56, grid.cell * 0.56);
  ctx.fillStyle = '#1c1410';
  ctx.font = '700 ' + Math.max(12, Math.floor(grid.cell * 0.34)) + 'px Georgia, "Liberation Serif", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IN', x + grid.cell / 2, y + grid.cell / 2);
}

export function paintExit(ctx, model) {
  const grid = model.grid;
  const x = grid.x + model.exit.x * grid.cell;
  const y = grid.y + model.exit.y * grid.cell;
  const pad = Math.max(2, Math.floor(grid.cell * 0.08));
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(x + pad, y + pad, grid.cell - pad * 2, grid.cell - pad * 2);
  ctx.fillStyle = '#fff4d2';
  const core = Math.floor(grid.cell * 0.28);
  ctx.fillRect(x + (grid.cell - core) / 2, y + (grid.cell - core) / 2, core, core);
  ctx.fillStyle = '#1c1410';
  ctx.font = '700 ' + Math.max(11, Math.floor(grid.cell * 0.28)) + 'px Georgia, "Liberation Serif", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', x + grid.cell / 2, y + grid.cell * 0.72);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 2, y + 2, grid.cell - 4, grid.cell - 4);
}

function paintChalk(ctx, model) {
  const grid = model.grid;
  ctx.strokeStyle = '#f7f4ee';
  ctx.lineWidth = 3;
  for (const mark of model.chalk) {
    const x = grid.x + mark.x * grid.cell + grid.cell / 2;
    const y = grid.y + mark.y * grid.cell + grid.cell / 2;
    ctx.beginPath();
    ctx.arc(x, y, grid.cell * 0.28, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintPlayer(ctx, model) {
  const grid = model.grid;
  const shift = model.phase === 'out' ? 0 : 0.18;
  const px = grid.x + (model.player.x + 0.5 + model.facing.x * shift) * grid.cell;
  const py = grid.y + (model.player.y + 0.5 + model.facing.y * shift) * grid.cell;
  const glow = ctx.createRadialGradient(px, py, 2, px, py, grid.cell * 1.15);
  glow.addColorStop(0, 'rgba(255, 196, 80, 0.55)');
  glow.addColorStop(1, 'rgba(255, 196, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(px, py, grid.cell * 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1d14';
  ctx.beginPath();
  ctx.arc(px, py, grid.cell * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.fillRect(px - grid.cell * 0.08, py - grid.cell * 0.08, grid.cell * 0.16, grid.cell * 0.16);
}

export function paintOut(ctx, model) {
  const grid = model.grid;
  const bandY = grid.y + grid.mh - Math.min(96, grid.mh * 0.22);
  ctx.fillStyle = 'rgba(16, 12, 10, 0.9)';
  ctx.fillRect(grid.x + 8, bandY, grid.mw - 16, Math.min(84, grid.mh * 0.2));
  ctx.fillStyle = '#ffb703';
  ctx.font = '700 54px Georgia, "Liberation Serif", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('OUT', grid.x + 24, bandY + 42);
  ctx.fillStyle = '#f6efe2';
  ctx.font = '700 32px "Liberation Mono", "DejaVu Sans Mono", monospace';
  ctx.fillText('TIME ' + model.clockText + '  STEPS ' + model.steps, grid.x + 150, bandY + 42);
}

function speckle(x, y, salt) {
  let n = (x * 374761393 + y * 668265263 + salt * 1442695041) >>> 0;
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return n / 4294967296;
}
