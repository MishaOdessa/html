(() => {
  const tabs = [...document.querySelectorAll('.tab-content')];
  const links = [...document.querySelectorAll('.nav-item')];
  const sidebar = document.querySelector('.sidebar');
  const menuToggle = document.querySelector('.sidebar-toggle');
  const overlay = document.querySelector('.sidebar-overlay');
  const mobile = window.matchMedia('(max-width: 768px)');

  function closeSidebar(restoreFocus = false) {
    sidebar.classList.remove('open');
    document.body.classList.remove('sidebar-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus && mobile.matches) menuToggle.focus();
  }

  // Практика 7. Сохраняем переключение разделов и выдвижное меню.
  function showTab(moveFocus = false) {
    const target = tabs.find(tab => '#' + tab.id === location.hash) ||
      (location.hash === '#content' && tabs.find(tab => !tab.hidden)) || tabs[0];
    tabs.forEach(tab => { tab.hidden = tab !== target; });
    links.forEach(link => {
      if (link.hash === '#' + target.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    closeSidebar();
    if (moveFocus) {
      window.scrollTo(0, 0);
      target.querySelector('h1, h2').focus({ preventScroll: true });
    }
  }

  showTab();
  document.documentElement.classList.remove('no-js');
  window.addEventListener('hashchange', () => showTab(location.hash !== '#content'));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash && link.hash !== '#content') showTab(true);
  });

  menuToggle.addEventListener('click', () => {
    if (sidebar.classList.contains('open')) {
      closeSidebar(true);
      return;
    }
    sidebar.classList.add('open');
    document.body.classList.add('sidebar-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    (sidebar.querySelector('[aria-current]') || links[0]).focus();
  });
  overlay.addEventListener('click', () => closeSidebar(true));
  document.addEventListener('keydown', event => {
    if (!sidebar.classList.contains('open')) return;
    if (event.key === 'Escape') closeSidebar(true);
    if (event.key === 'Tab') {
      const currentIndex = links.indexOf(document.activeElement);
      if (currentIndex === -1 ||
          (!event.shiftKey && currentIndex === links.length - 1) ||
          (event.shiftKey && currentIndex === 0)) {
        event.preventDefault();
        (event.shiftKey ? links.at(-1) : links[0]).focus();
      }
    }
  });
  mobile.addEventListener('change', () => closeSidebar());
})();

(() => {
  const tree = document.querySelector('#scene-coins');
  const preview = document.querySelector('#scene-preview');
  const status = document.querySelector('#scene-status');
  const score = document.querySelector('#scene-score');
  const addButton = document.querySelector('#add-coin');
  let nextId = 0;
  let collected = 0;

  // Счётчик реагирует на событие монеты, как подписчик на сигнал.
  preview.addEventListener('coin-collected', event => {
    collected += 1;
    score.textContent = 'Собрано: ' + collected;
    status.textContent = 'Coin' + event.detail + ' отправила сигнал collected.';
  });

  addButton.addEventListener('click', () => {
    const id = ++nextId;
    const node = document.createElement('li');
    node.textContent = 'Coin' + id + ' (Area2D)';
    tree.append(node);
    tree.hidden = false;

    const coin = document.createElement('button');
    coin.type = 'button';
    coin.className = 'coin';
    coin.textContent = id;
    coin.setAttribute('aria-label', 'Собрать монету ' + id);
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
      : 'Добавлен узел Coin' + id + '.';
  });

  document.querySelector('#reset-scene').addEventListener('click', () => {
    tree.replaceChildren();
    tree.hidden = true;
    preview.replaceChildren();
    collected = 0;
    nextId = 0;
    addButton.disabled = false;
    score.textContent = 'Собрано: 0';
    status.textContent = 'Сцена сброшена.';
  });
})();
