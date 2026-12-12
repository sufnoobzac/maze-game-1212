import { formatClock } from './tools.js';

export function drawHud(ctx, model) {
  const rail = model.boxes.rail;
  ctx.fillStyle = '#1a120e';
  ctx.fillRect(rail.x, rail.y, rail.w, rail.h);
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(rail.x + rail.w - 4, 0, 4, rail.h);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f0d7a2';
  ctx.font = '700 28px Georgia, "Liberation Serif", serif';
  ctx.fillText('WICKPATH', 22, 48);

  ctx.fillStyle = '#c4b09a';
  ctx.font = '600 18px Georgia, "Liberation Serif", serif';
  ctx.fillText('FLOOR ' + model.floor, 22, 84);

  drawCount(ctx, 118, 'TIME', model.clockText);
  drawCount(ctx, 250, 'STEPS', String(model.steps));
  drawCount(ctx, 382, 'COST', String(model.cost));

  ctx.fillStyle = '#c4b09a';
  ctx.font = '600 18px Georgia, "Liberation Serif", serif';
  ctx.fillText('LAMP', 22, 500);
  drawLamp(ctx, 22, 514, 190, 22, model.lamp);

  ctx.fillStyle = '#c4b09a';
  ctx.font = '600 18px Georgia, "Liberation Serif", serif';
  ctx.fillText('CHALK ' + model.chalkLeft, 22, 572);

  ctx.fillStyle = '#8d7b68';
  ctx.font = '16px Georgia, "Liberation Serif", serif';
  ctx.fillText('Arrows move.', 22, 640);
  ctx.fillText('Click spends chalk.', 22, 664);
  ctx.fillText('A cold cell adds cost.', 22, 688);
}

function drawCount(ctx, y, label, value) {
  ctx.fillStyle = '#c4b09a';
  ctx.font = '600 18px Georgia, "Liberation Serif", serif';
  ctx.fillText(label, 22, y);
  ctx.fillStyle = '#f6efe2';
  ctx.font = '700 64px "Liberation Mono", "DejaVu Sans Mono", monospace';
  ctx.fillText(value, 22, y + 68);
}

function drawLamp(ctx, x, y, w, h, lamp) {
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(x, y, w, h);
  const fill = Math.round((w - 4) * Math.max(0, Math.min(100, lamp)) / 100);
  ctx.fillStyle = lamp > 30 ? '#e7a63a' : '#c4563a';
  ctx.fillRect(x + 2, y + 2, fill, h - 4);
  ctx.strokeStyle = '#f0d7a2';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}
