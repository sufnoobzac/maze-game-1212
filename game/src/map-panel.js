import { cellKey } from './walk.js';
import { paperRect } from './layout.js';

export function drawMap(ctx, model) {
  const panel = model.boxes.map;
  ctx.fillStyle = '#241910';
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h);

  ctx.fillStyle = '#f0d7a2';
  ctx.font = '700 36px Georgia, "Liberation Serif", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('MAP', panel.x + 22, 56);

  ctx.font = '600 18px Georgia, "Liberation Serif", serif';
  ctx.fillStyle = '#d7c4a4';
  ctx.fillText('Fills as you walk.',  panel.x + 22, 92);

  drawSwatch(ctx, panel.x + 22, 118, '#2a2118', 'Walked');
  drawSwatch(ctx, panel.x + 150, 118, '#ffb703', 'Exit');

  const paper = paperRect();
  ctx.fillStyle = '#efe6d4';
  ctx.fillRect(paper.x, paper.y, paper.w, paper.h);
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 3;
  ctx.strokeRect(paper.x + 1.5, paper.y + 1.5, paper.w - 3, paper.h - 3);

  const pad = 14;
  const innerW = paper.w - pad * 2;
  const innerH = paper.h - pad * 2;
  const cell = Math.floor(Math.min(innerW / model.gridW, innerH / model.gridH));
  const originX = paper.x + pad + Math.floor((innerW - cell * model.gridW) / 2);
  const originY = paper.y + pad + Math.floor((innerH - cell * model.gridH) / 2);

  for (let y = 0; y < model.gridH; y++) {
    for (let x = 0; x < model.gridW; x++) {
      if (model.wall[y][x] !== 0) continue;
      const key = cellKey(x, y);
      const walked = model.explored.has(key);
      const px = originX + x * cell;
      const py = originY + y * cell;
      if (!walked) {
        ctx.fillStyle = '#e4d8c2';
        ctx.fillRect(px, py, cell, cell);
        continue;
      }
      const cold = model.cold.get(key) || 0;
      ctx.fillStyle = cold >= 2 ? '#8e93a0' : '#2a2118';
      ctx.fillRect(px, py, cell, cell);
    }
  }

  const exitX = originX + model.exit.x * cell;
  const exitY = originY + model.exit.y * cell;
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(exitX, exitY, cell, cell);

  for (const mark of model.chalk) {
    const mx = originX + mark.x * cell + cell / 2;
    const my = originY + mark.y * cell + cell / 2;
    ctx.strokeStyle = '#f7f4ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx, my, Math.max(2, cell * 0.34), 0, Math.PI * 2);
    ctx.stroke();
  }

  const player = model.player;
  ctx.fillStyle = '#f6efe2';
  ctx.beginPath();
  ctx.arc(
    originX + player.x * cell + cell / 2,
    originY + player.y * cell + cell / 2,
    Math.max(2, cell * 0.28),
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

function drawSwatch(ctx, x, y, color, label) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 18, 18);
  ctx.strokeStyle = '#f0d7a2';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, 17, 17);
  ctx.fillStyle = '#d7c4a4';
  ctx.font = '16px Georgia, "Liberation Serif", serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 24, y + 15);
}
