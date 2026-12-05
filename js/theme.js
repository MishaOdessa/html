const STORAGE_KEY = 'godot-theme';

export function initTheme() {
  const root = document.documentElement;
  const button = document.querySelector('#theme-toggle');

  function applyTheme(theme) {
    const isLight = theme === 'light';
    if (isLight) {
      root.dataset.theme = 'light';
    } else {
      delete root.dataset.theme;
    }

    if (button) {
      button.setAttribute('aria-pressed', String(isLight));
      button.setAttribute('aria-label', isLight ? 'Включить тёмную тему' : 'Включить светлую тему');
    }
  }

  let saved = 'dark';
  try {
    saved = localStorage.getItem(STORAGE_KEY) || 'dark';
  } catch {
    saved = 'dark';
  }

  applyTheme(saved);

  if (!button) return;

  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Игнорируем ошибку записи, если хранилище недоступно
    }
    applyTheme(next);
  });
}
