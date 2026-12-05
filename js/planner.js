import { initTheme } from './theme.js';

initTheme();

const STORAGE_KEY = 'godot-planner-tasks';

const FALLBACK_TEMPLATES = [
  { id: 'prototype', title: 'Прототип главной механики', hours: 4, priority: 'high' },
  { id: 'controls', title: 'Управление персонажем (Input Map)', hours: 6, priority: 'high' },
  { id: 'level', title: 'Сборка игрового уровня', hours: 8, priority: 'medium' },
  { id: 'ui', title: 'Интерфейс на узлах Control', hours: 5, priority: 'medium' },
  { id: 'physics', title: 'Настройка физики и коллизий', hours: 4, priority: 'medium' },
  { id: 'animation', title: 'Анимация (AnimationPlayer)', hours: 6, priority: 'low' },
  { id: 'testing', title: 'Тестирование уровня', hours: 3, priority: 'medium' },
  { id: 'export', title: 'Экспорт и проверка сборки', hours: 2, priority: 'high' },
];

const PRIORITY_LABELS = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

const form = document.querySelector('#task-form');
const formStatus = document.querySelector('#task-form-status');
const filterSelect = document.querySelector('#task-filter');
const listEl = document.querySelector('#planner-list');
const emptyEl = document.querySelector('#planner-empty');
const clearDoneBtn = document.querySelector('#clear-done');
const clearAllBtn = document.querySelector('#clear-all');
const summaryDone = document.querySelector('#summary-done');
const summaryTotalHours = document.querySelector('#summary-total-hours');
const summaryLeftHours = document.querySelector('#summary-left-hours');
const templatesList = document.querySelector('#templates-list');

if (form && listEl && filterSelect && templatesList) {
  let tasks = loadTasks();

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Игнорируем ошибку записи, если хранилище недоступно
    }
  }

  function formatHours(hours) {
    return `${new Intl.NumberFormat('ru', { maximumFractionDigits: 2 }).format(hours)} ч`;
  }

  function addTask({ title, hours = 0, priority = 'medium' }) {
    tasks.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      hours: Number(hours) || 0,
      priority,
      done: false,
    });
    saveTasks();
    render();
  }

  function renderSummary() {
    const doneCount = tasks.filter(t => t.done).length;
    const totalHours = tasks.reduce((sum, t) => sum + t.hours, 0);
    const leftHours = tasks.filter(t => !t.done).reduce((sum, t) => sum + t.hours, 0);

    summaryDone.value = `${doneCount} из ${tasks.length}`;
    summaryTotalHours.value = formatHours(totalHours);
    summaryLeftHours.value = formatHours(leftHours);

    clearDoneBtn.disabled = doneCount === 0;
    clearAllBtn.disabled = tasks.length === 0;
  }

  function render() {
    renderSummary();
    listEl.replaceChildren();

    const filter = filterSelect.value;
    const visible = tasks.filter(task => {
      if (filter === 'active') return !task.done;
      if (filter === 'done') return task.done;
      return true;
    });

    emptyEl.hidden = visible.length > 0;
    if (tasks.length > 0 && visible.length === 0) {
      emptyEl.textContent = 'Нет задач под выбранный фильтр.';
    } else {
      emptyEl.textContent = 'Список пока пуст. Добавьте задачу через форму выше или выберите шаблон ниже.';
    }

    visible.forEach(task => {
      const realIndex = tasks.indexOf(task);
      const li = document.createElement('li');
      li.className = task.done ? 'planner-item planner-item--done' : 'planner-item';

      const check = document.createElement('input');
      check.type = 'checkbox';
      check.className = 'planner-item__check';
      check.checked = task.done;
      check.setAttribute('aria-label', `Отметить выполнение: ${task.title}`);
      check.addEventListener('change', () => {
        task.done = check.checked;
        saveTasks();
        render();
      });

      const body = document.createElement('div');
      body.className = 'planner-item__body';

      const title = document.createElement('span');
      title.className = 'planner-item__title';
      title.textContent = task.title;

      const meta = document.createElement('div');
      meta.className = 'planner-item__meta';

      const badge = document.createElement('span');
      badge.className = `priority-badge priority-badge--${task.priority}`;
      badge.textContent = PRIORITY_LABELS[task.priority] || 'Средний';
      meta.append(badge);

      if (task.hours > 0) {
        const hours = document.createElement('span');
        hours.className = 'planner-item__hours';
        hours.textContent = formatHours(task.hours);
        meta.append(hours);
      }

      body.append(title, meta);

      const actions = document.createElement('div');
      actions.className = 'planner-item__actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'btn btn--secondary btn--compact';
      upBtn.textContent = '↑';
      upBtn.title = 'Переместить вверх';
      upBtn.setAttribute('aria-label', `Переместить вверх: ${task.title}`);
      upBtn.disabled = realIndex === 0;
      upBtn.addEventListener('click', () => {
        [tasks[realIndex - 1], tasks[realIndex]] = [tasks[realIndex], tasks[realIndex - 1]];
        saveTasks();
        render();
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'btn btn--secondary btn--compact';
      downBtn.textContent = '↓';
      downBtn.title = 'Переместить вниз';
      downBtn.setAttribute('aria-label', `Переместить вниз: ${task.title}`);
      downBtn.disabled = realIndex === tasks.length - 1;
      downBtn.addEventListener('click', () => {
        [tasks[realIndex], tasks[realIndex + 1]] = [tasks[realIndex + 1], tasks[realIndex]];
        saveTasks();
        render();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn--secondary btn--compact';
      delBtn.textContent = '✕';
      delBtn.title = 'Удалить задачу';
      delBtn.setAttribute('aria-label', `Удалить: ${task.title}`);
      delBtn.addEventListener('click', () => {
        tasks.splice(realIndex, 1);
        saveTasks();
        render();
      });

      actions.append(upBtn, downBtn, delBtn);
      li.append(check, body, actions);
      listEl.append(li);
    });
  }

  async function loadTemplates() {
    let templates = FALLBACK_TEMPLATES;
    try {
      const res = await fetch('tasks.json');
      if (res.ok) templates = await res.json();
    } catch {
      // Запасной список используется при локальном открытии без сервера
    }

    templatesList.replaceChildren();
    templates.forEach(tpl => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--secondary btn--compact';
      btn.textContent = `+ ${tpl.title}${tpl.hours ? ` (${formatHours(tpl.hours)})` : ''}`;
      btn.addEventListener('click', () => addTask(tpl));
      templatesList.append(btn);
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const title = form.elements.title.value.trim();
    const hoursRaw = form.elements.hours.value.trim();
    const hours = hoursRaw === '' ? 0 : Number(hoursRaw);
    const priority = form.elements.priority.value;

    if (!title) {
      formStatus.textContent = 'Введите название задачи.';
      form.elements.title.focus();
      return;
    }
    if (Number.isNaN(hours) || hours < 0) {
      formStatus.textContent = 'Часы не могут быть отрицательными.';
      form.elements.hours.focus();
      return;
    }

    addTask({ title, hours, priority });
    form.reset();
    form.elements.priority.value = 'medium';
    formStatus.textContent = 'Задача добавлена.';
    form.elements.title.focus();
  });

  filterSelect.addEventListener('change', render);

  clearDoneBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.done);
    saveTasks();
    render();
  });

  clearAllBtn.addEventListener('click', () => {
    tasks = [];
    saveTasks();
    render();
  });

  render();
  loadTemplates();
}
