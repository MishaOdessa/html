'use strict';

// Практика 12.4. Уведомление удаляется через 1,5 секунды.
function showNotification(options) {
  const toast = document.createElement('div');
  toast.className = 'notification';
  toast.textContent = options.message;
  document.querySelector('#toast-stack').append(toast);
  setTimeout(() => toast.remove(), 1500);
}

// Практика 12.2. Обёртка откладывает последний вызов функции.
function delay(fn, ms) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      timeoutId = undefined;
      fn.apply(this, args);
    }, ms);
  };
}

(() => {
  const tips = [
    'Сохраните повторяющийся объект как отдельную сцену.',
    'Используйте сигналы для связи интерфейса и игровой логики.',
    'Назначьте клавиши и кнопки геймпада через Input Map.',
    'Проверьте слои и маски, если столкновения не срабатывают.',
    'Используйте контейнеры, чтобы интерфейс подстраивался под окно.',
    'Храните историю проекта в Git и исключите каталог .godot/.',
    'Проверьте активную камеру перед запуском 3D-сцены.',
    'Вынесите общий материал в ресурс, чтобы переиспользовать его.',
    'Движение физического тела обычно обновляют в _physics_process().',
    'Проверьте экспорт на устройстве, для которого собираете проект.',
  ];
  const counter = document.querySelector('#notice-count');
  const status = document.querySelector('#notice-status');
  const history = document.querySelector('#notice-history');
  const empty = document.querySelector('#notice-empty');
  const button = document.querySelector('#notice-button');
  const historyLimit = 8;
  let intervalId;
  let count = 0;

  // Практика 12.1. Счётчик хранит число подсказок с открытия страницы.
  function addTip() {
    const item = document.createElement('li');
    item.textContent = tips[count % tips.length];
    history.prepend(item);
    if (history.childElementCount > historyLimit) history.lastElementChild.remove();
    empty.hidden = true;
    count += 1;
    counter.textContent = count > 99 ? '99+' : count;
    button.setAttribute('aria-label', 'Учебные уведомления. Получено с открытия страницы: ' + count);
  }

  function startTips() {
    if (intervalId !== undefined) return;
    intervalId = setInterval(addTip, 3000);
    status.textContent = 'Подсказки появляются каждые 3 секунды.';
  }

  const resumeTips = delay(startTips, 10000);

  button.addEventListener('click', () => {
    clearInterval(intervalId);
    intervalId = undefined;
    status.textContent = 'Пауза 10 секунд после нажатия.';
    resumeTips();
  });

  startTips();

  document.addEventListener('captcha-passed', () => {
    showNotification({ message: 'CAPTCHA пройдена.' });
  });
})();

// Практика 12.3. Исходный ввод добавляется именно как текст.
(() => {
  const list = document.querySelector('#my-tasks');
  const empty = document.querySelector('#task-list-empty');
  document.querySelector('#make-list').addEventListener('click', () => {
    let count = 0;
    while (true) {
      const entry = prompt('Введите пункт списка задач');
      if (entry === null || !entry.trim()) break;
      const item = document.createElement('li');
      item.textContent = entry.trim();
      list.append(item);
      count += 1;
    }
    if (count) {
      empty.hidden = true;
      showNotification({ message: 'Добавлено пунктов: ' + count + '.' });
    }
  });
})();
