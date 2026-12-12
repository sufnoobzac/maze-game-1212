import { mulberry32, mixSeed } from './seed.js';

export const FLOORS = [
  { roomsX: 7, roomsY: 5 },
  { roomsX: 9, roomsY: 6 },
  { roomsX: 11, roomsY: 8 },
];

export function carveFloor(seed, floorIndex) {
  const plan = FLOORS[floorIndex] ?? FLOORS[0];
  const rng = mulberry32(mixSeed(seed, floorIndex + 1));
  const gridW = plan.roomsX * 2 + 1;
  const gridH = plan.roomsY * 2 + 1;
  const wall = [];
  for (let y = 0; y < gridH; y++) {
    const row = [];
    for (let x = 0; x < gridW; x++) row.push(1);
    wall.push(row);
  }
  const rooms = [];
  for (let ry = 0; ry < plan.roomsY; ry++) {
    for (let rx = 0; rx < plan.roomsX; rx++) rooms.push({ x: rx * 2 + 1, y: ry * 2 + 1 });
  }
  carveFrom(wall, rooms[0].x, rooms[0].y, rng);
  const start = { x: 1, y: 1 };
  const exit = { x: gridW - 2, y: gridH - 2 };
  return { wall, gridW, gridH, start, exit, roomsX: plan.roomsX, roomsY: plan.roomsY };
}

function carveFrom(wall, x, y, rng) {
  wall[y][x] = 0;
  const dirs = [
    { x: 2, y: 0 },
    { x: -2, y: 0 },
    { x: 0, y: 2 },
    { x: 0, y: -2 },
  ];
  shuffle(dirs, rng);
  for (const dir of dirs) {
    const nx = x + dir.x;
    const ny = y + dir.y;
    if (ny <= 0 || nx <= 0 || ny >= wall.length - 1 || nx >= wall[0].length - 1) continue;
    if (wall[ny][nx] === 0) continue;
    wall[y + dir.y / 2][x + dir.x / 2] = 0;
    carveFrom(wall, nx, ny, rng);
  }
}

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const swap = list[i];
    list[i] = list[j];
    list[j] = swap;
  }
}
