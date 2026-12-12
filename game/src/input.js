export function bindInput(canvas, api) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    let dir = null;
    if (key === 'ArrowUp' || key === 'w' || key === 'W') dir = { x: 0, y: -1 };
    else if (key === 'ArrowDown' || key === 's' || key === 'S') dir = { x: 0, y: 1 };
    else if (key === 'ArrowLeft' || key === 'a' || key === 'A') dir = { x: -1, y: 0 };
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') dir = { x: 1, y: 0 };
    if (dir) {
      event.preventDefault();
      api.move(dir);
      return;
    }
    if (key === 'Enter') {
      event.preventDefault();
      api.nextFloor();
    }
  });

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    api.chalkAt(x, y);
  });
}
