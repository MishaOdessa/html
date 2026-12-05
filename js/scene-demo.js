export function initSceneDemo() {
  const tree = document.querySelector('#scene-coins');
  const preview = document.querySelector('#scene-preview');
  const status = document.querySelector('#scene-status');
  const score = document.querySelector('#scene-score');
  const addButton = document.querySelector('#add-coin');
  const resetButton = document.querySelector('#reset-scene');
  if (!tree || !preview || !status || !score || !addButton || !resetButton) return;

  let nextId = 0;
  let collected = 0;

  preview.addEventListener('coin-collected', event => {
    collected += 1;
    score.textContent = `Собрано: ${collected}`;
    status.textContent = `Coin${event.detail} отправила сигнал collected.`;
  });

  addButton.addEventListener('click', () => {
    const id = ++nextId;
    const node = document.createElement('li');
    node.textContent = `Coin${id} `;
    const typeSpan = document.createElement('span');
    typeSpan.className = 'scene-tree__type';
    typeSpan.textContent = '(Area2D)';
    node.append(typeSpan);
    tree.append(node);
    tree.hidden = false;

    const coin = document.createElement('button');
    coin.type = 'button';
    coin.className = 'btn coin';
    coin.textContent = String(id);
    coin.setAttribute('aria-label', `Собрать монету ${id}`);

    coin.addEventListener('click', () => {
      coin.dispatchEvent(new CustomEvent('coin-collected', { bubbles: true, detail: id }));
      node.remove();
      coin.remove();
      tree.hidden = !tree.children.length;
      addButton.disabled = false;
      addButton.focus();
    });

    preview.append(coin);
    addButton.disabled = preview.children.length >= 8;
    status.textContent = addButton.disabled
      ? 'До восьми монет одновременно. Соберите одну, чтобы добавить новую.'
      : `Добавлен узел Coin${id}.`;
  });

  resetButton.addEventListener('click', () => {
    tree.replaceChildren();
    tree.hidden = true;
    preview.replaceChildren();
    collected = 0;
    nextId = 0;
    addButton.disabled = false;
    score.textContent = 'Собрано: 0';
    status.textContent = 'Сцена сброшена.';
  });
}
