export function initGameLauncher() {
  const launchLink = document.querySelector('#launch-godot-game');
  const status = document.querySelector('#game-launch-status');
  if (!launchLink || !status) return;

  launchLink.addEventListener('click', event => {
    const gameUrl = launchLink.getAttribute('href');
    if (!gameUrl) return;

    const features = 'width=1152,height=648,resizable=yes,scrollbars=no';
    const popup = window.open(gameUrl, 'godot3dDemo', features);

    if (popup) {
      event.preventDefault();
      popup.focus();
      status.textContent = 'Игра открыта в отдельном окне. Кликните по сцене для управления мышью.';
    } else {
      status.textContent = 'Браузер ограничил всплывающее окно — игра откроется в новой вкладке.';
    }
  });
}
