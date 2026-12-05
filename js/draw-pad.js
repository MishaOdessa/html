export function initDrawPad() {
  const pad = document.querySelector('#draw-pad');
  const toggle = document.querySelector('#draw-toggle');
  const clearButton = document.querySelector('#draw-clear');
  const status = document.querySelector('#draw-status');
  if (!pad || !toggle || !clearButton || !status) return;

  let drawing = false;
  let previous = null;

  toggle.addEventListener('click', () => {
    drawing = pad.classList.toggle('draw-pad--active');
    toggle.setAttribute('aria-pressed', String(drawing));
    toggle.textContent = drawing ? 'Остановить рисование' : 'Включить рисование';
    status.textContent = drawing ? 'Рисование включено.' : 'Рисование остановлено.';
    previous = null;
  });

  clearButton.addEventListener('click', () => {
    pad.replaceChildren();
    previous = null;
    status.textContent = 'Рисунок очищен.';
  });

  pad.addEventListener('pointerleave', () => {
    previous = null;
  });

  pad.addEventListener('pointerup', () => {
    previous = null;
  });

  pad.addEventListener('pointermove', event => {
    if (!drawing) return;
    const rect = pad.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    if (previous && Math.hypot(x - previous.x, y - previous.y) < 6) return;

    previous = { x, y };
    const dot = document.createElement('span');
    dot.className = 'draw-pad__dot';
    dot.style.left = `${(100 * x) / rect.width}%`;
    dot.style.top = `${(100 * y) / rect.height}%`;
    if (pad.childElementCount >= 1000) pad.firstElementChild.remove();
    pad.append(dot);
  });
}
