'use strict';

// Практика 11.3. Фильтр включает обе границы и возвращает новый массив.
function filterByHours(tasks, a, b) {
  return tasks.filter(task => task.hours >= a && task.hours <= b);
}

(() => {
  // Задачи каталога и выбранные экземпляры хранятся отдельно.
  const catalog = [
    { id: 'prototype', name: 'Прототип', category: 'Проектирование', hours: 4, description: 'Проверить главную механику на простой сцене.' },
    { id: 'controls', name: 'Управление персонажем', category: 'Программирование', hours: 6, description: 'Задать действия в Input Map и движение персонажа.' },
    { id: 'level', name: 'Игровой уровень', category: 'Сцены', hours: 8, description: 'Собрать геометрию, точки входа и препятствия.' },
    { id: 'ui', name: 'Интерфейс', category: 'Интерфейсы', hours: 5, description: 'Собрать меню и индикаторы из узлов Control.' },
    { id: 'physics', name: 'Настройка физики', category: 'Механики', hours: 4, description: 'Проверить формы, слои и маски столкновений.' },
    { id: 'animation', name: 'Анимация', category: 'Графика', hours: 6, description: 'Подготовить анимации и настроить переходы.' },
    { id: 'testing', name: 'Тестирование', category: 'Проверка', hours: 3, description: 'Пройти уровень и зафиксировать проблемы.' },
    { id: 'export', name: 'Экспорт проекта', category: 'Сборка', hours: 2, description: 'Подготовить профиль и запустить готовую сборку.' },
  ];
  const plan = [];
  let manualHours = 0;
  let catalogHours = 0;
  const minInput = document.querySelector('#hours-min');
  const maxInput = document.querySelector('#hours-max');
  const orderInput = document.querySelector('#task-sort');
  const catalogList = document.querySelector('#task-catalog');
  const catalogStatus = document.querySelector('#catalog-status');
  const planList = document.querySelector('#plan-list');
  const planEmpty = document.querySelector('#plan-empty');
  const clearButton = document.querySelector('#clear-plan');
  const planHours = document.querySelector('#plan-hours');
  const planTotal = document.querySelector('#plan-total');
  const catalogTemplate = document.querySelector('#catalog-item-template');
  const planTemplate = document.querySelector('#plan-item-template');

  function renderCatalog() {
    catalogList.replaceChildren();
    const a = minInput.value === '' ? 0 : Number(minInput.value);
    const b = maxInput.value === '' ? Infinity : Number(maxInput.value);
    const invalid = minInput.validity.badInput || maxInput.validity.badInput || a < 0 || b < 0;
    minInput.setAttribute('aria-invalid', String(invalid || a > b));
    maxInput.setAttribute('aria-invalid', String(invalid || a > b));
    if (invalid) {
      catalogStatus.textContent = 'Укажите неотрицательные границы.';
      return;
    }
    if (a > b) {
      catalogStatus.textContent = 'Нижняя граница больше верхней.';
      return;
    }

    const tasks = filterByHours(catalog, a, b);
    // Практика 11.4. Сортируем результат фильтрации, а каталог сохраняет порядок.
    if (orderInput.value === 'asc') tasks.sort((x, y) => x.hours - y.hours);
    if (orderInput.value === 'desc') tasks.sort((x, y) => y.hours - x.hours);

    catalogStatus.textContent = tasks.length ? 'Показано: ' + tasks.length + ' из ' + catalog.length : 'В диапазоне нет задач.';
    tasks.forEach(task => {
      const row = catalogTemplate.content.firstElementChild.cloneNode(true);
      row.dataset.task = task.id;
      row.dataset.hours = task.hours;
      row.querySelector('.task-name').textContent = task.name;
      row.querySelector('.task-meta').textContent = task.category + ' · ' + formatHours(task.hours);
      row.querySelector('.task-description').textContent = task.description;
      const add = row.querySelector('.add-task');
      add.setAttribute('aria-label', 'Добавить задачу: ' + task.name);
      add.addEventListener('click', () => {
        const existing = plan.find(item => item.task.id === task.id);
        if (existing) existing.quantity += 1;
        else plan.push({ task, quantity: 1 });
        renderPlan();
        showNotification({ message: (existing ? 'Добавлен ещё один экземпляр: ' : 'Добавлено в план: ') + task.name + '.' });
      });
      catalogList.append(row);
    });
  }

  function renderTotals() {
    planHours.value = formatHours(catalogHours);
    planTotal.value = formatHours(manualHours + catalogHours);
  }

  function focusRow(id, selector) {
    const row = planList.querySelector('[data-task="' + id + '"]');
    (row?.querySelector(selector + ':enabled') || row?.querySelector('.increase-task'))?.focus();
  }

  function renderPlan() {
    // Практики 11.1–11.2. Перерисовываем план после изменения массива.
    planList.replaceChildren();
    planEmpty.hidden = plan.length !== 0;
    clearButton.disabled = plan.length === 0;
    catalogHours = plan.reduce((sum, item) => sum + item.task.hours * item.quantity, 0);
    renderTotals();

    plan.forEach(({ task, quantity }, index) => {
      const row = planTemplate.content.firstElementChild.cloneNode(true);
      row.dataset.task = task.id;
      row.querySelector('.task-name').textContent = task.name;
      row.querySelector('.task-meta').textContent = formatHours(task.hours) + ' за задачу · ' + formatHours(task.hours * quantity) + ' всего';
      const count = row.querySelector('.task-quantity');
      count.value = quantity;
      count.setAttribute('aria-label', 'Количество: ' + task.name);

      const increase = row.querySelector('.increase-task');
      const decrease = row.querySelector('.decrease-task');
      increase.setAttribute('aria-label', 'Увеличить количество: ' + task.name);
      decrease.setAttribute('aria-label', 'Уменьшить количество: ' + task.name);
      decrease.disabled = quantity <= 1;
      increase.addEventListener('click', () => {
        plan[index].quantity += 1;
        renderPlan();
        focusRow(task.id, '.increase-task');
      });
      decrease.addEventListener('click', () => {
        plan[index].quantity -= 1;
        renderPlan();
        focusRow(task.id, '.decrease-task');
      });

      const remove = row.querySelector('.remove-task');
      remove.setAttribute('aria-label', 'Удалить задачу: ' + task.name);
      remove.addEventListener('click', () => {
        plan.splice(index, 1);
        renderPlan();
        const neighbor = plan[index] || plan[index - 1];
        if (neighbor) focusRow(neighbor.task.id, '.remove-task');
        else document.querySelector('#catalog-title').focus();
      });

      const replacement = row.querySelector('.replacement');
      const replace = row.querySelector('.replace-task');
      replacement.setAttribute('aria-label', 'Заменить задачу: ' + task.name);
      const alternatives = catalog.filter(option => option.id !== task.id);
      replacement.add(new Option('Выберите задачу', ''));
      alternatives.forEach(option => replacement.add(new Option(option.name, option.id)));
      replacement.addEventListener('change', () => { replace.disabled = !replacement.value; });
      replace.addEventListener('click', () => {
        const next = alternatives.find(option => option.id === replacement.value);
        if (!next) return;
        const existing = plan.find(item => item.task.id === next.id);
        if (existing) {
          existing.quantity += quantity;
          plan.splice(index, 1);
        } else {
          plan.splice(index, 1, { task: next, quantity });
        }
        renderPlan();
        focusRow(next.id, '.replacement');
        showNotification({ message: 'Замена: ' + next.name + '.' });
      });
      planList.append(row);
    });
  }

  [minInput, maxInput].forEach(input => input.addEventListener('input', renderCatalog));
  orderInput.addEventListener('change', renderCatalog);
  document.querySelector('#reset-filters').addEventListener('click', () => {
    minInput.value = '';
    maxInput.value = '';
    orderInput.value = 'original';
    renderCatalog();
  });
  document.querySelector('#effort-hours').addEventListener('hours-updated', event => {
    manualHours = event.detail;
    renderTotals();
  });
  clearButton.addEventListener('click', () => {
    plan.length = 0;
    renderPlan();
    document.querySelector('#catalog-title').focus();
    showNotification({ message: 'Задачи удалены из плана.' });
  });

  renderCatalog();
  renderPlan();
})();
