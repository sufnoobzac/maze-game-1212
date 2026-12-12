export const BOARD_W = 1280;
export const BOARD_H = 720;

export function boardBoxes() {
  return {
    rail: { x: 0, y: 0, w: 236, h: BOARD_H },
    maze: { x: 236, y: 0, w: 724, h: BOARD_H },
    map: { x: 960, y: 0, w: 320, h: BOARD_H },
  };
}

export function cellGrid(gridW, gridH) {
  const area = { x: 250, y: 18, w: 696, h: 684 };
  const cell = Math.floor(Math.min(area.w / gridW, area.h / gridH));
  const mw = cell * gridW;
  const mh = cell * gridH;
  const x = area.x + Math.floor((area.w - mw) / 2);
  const y = area.y + Math.floor((area.h - mh) / 2);
  return { x, y, cell, mw, mh, gridW, gridH };
}

export function paperRect() {
  return { x: 978, y: 188, w: 284, h: 508 };
}

export function cellAt(grid, px, py) {
  const cx = Math.floor((px - grid.x) / grid.cell);
  const cy = Math.floor((py - grid.y) / grid.cell);
  if (cx < 0 || cy < 0 || cx >= grid.gridW || cy >= grid.gridH) return null;
  return { x: cx, y: cy };
}
