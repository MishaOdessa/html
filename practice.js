'use strict';

// Практика 9.1–9.2. Диалоги доступны по кнопкам учебной панели.
(() => {
  const status = document.querySelector('#account-status');
  const account = document.querySelector('#active-account');
  const login = document.querySelector('#login');

  document.querySelector('#register').addEventListener('click', () => {
    const answer = prompt('Желаете пройти регистрацию на сайте?');
    if (answer?.trim() === 'Да') {
      status.textContent = 'Круто!';
    } else {
      status.textContent = 'Попробуй ещё раз';
    }
  });

  login.addEventListener('click', () => {
    const name = prompt('Введите логин')?.trim();
    account.hidden = true;
    if (name === 'Админ') {
      const password = prompt('Введите пароль');
      if (password === 'Я главный') {
        status.textContent = 'Здравствуйте!';
        account.hidden = false;
      } else if (password === null) {
        status.textContent = 'Отменено';
      } else {
        status.textContent = 'Неверный пароль';
      }
    } else if (!name) {
      status.textContent = 'Отменено';
    } else {
      status.textContent = 'Я вас не знаю';
    }
  });

  document.querySelector('#logout').addEventListener('click', () => {
    account.hidden = true;
    status.textContent = 'Вы вышли из учебной панели.';
    login.focus();
  });
})();

// Практика 10.3. Многоточие входит в заданную длину.
function truncate(str, maxlength) {
  if (str.length <= maxlength) return str;
  if (maxlength <= 0) return '';
  return str.slice(0, maxlength - 1) + '…';
}

// Практика 9.3. Переключаем CSS-класс и состояние кнопки.
document.querySelectorAll('.feature').forEach((feature, index) => {
  const title = feature.querySelector('h3').textContent;
  const full = feature.querySelector('.feature-summary');
  const description = full.textContent.trim();
  const shortened = truncate(description, 100);
  const controls = document.createElement('div');
  controls.className = 'feature-actions';

  const like = document.createElement('button');
  like.type = 'button';
  like.className = 'secondary like-button';
  like.textContent = 'Нравится';
  like.setAttribute('aria-label', 'Нравится: ' + title);
  like.setAttribute('aria-pressed', 'false');
  like.addEventListener('click', () => {
    const liked = like.classList.toggle('is-liked');
    like.setAttribute('aria-pressed', String(liked));
  });
  controls.append(like);

  if (shortened !== description) {
    const short = document.createElement('p');
    short.className = 'feature-short';
    short.textContent = shortened;
    full.id = 'full-description-' + index;
    full.before(short);
    full.hidden = true;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'secondary description-toggle';
    toggle.textContent = 'Подробнее';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', full.id);
    toggle.addEventListener('click', () => {
      const expanded = full.hidden;
      full.hidden = !expanded;
      short.hidden = expanded;
      toggle.textContent = expanded ? 'Свернуть' : 'Подробнее';
      toggle.setAttribute('aria-expanded', String(expanded));
    });
    controls.append(toggle);
  }

  feature.append(controls);
});

// Практика 9.4. Только движение внутри рабочей области оставляет след.
(() => {
  const pad = document.querySelector('#draw-pad');
  const toggle = document.querySelector('#draw-toggle');
  const status = document.querySelector('#draw-status');
  let drawing = false;
  let previous = null;

  toggle.addEventListener('click', () => {
    drawing = pad.classList.toggle('is-drawing');
    toggle.setAttribute('aria-pressed', String(drawing));
    toggle.textContent = drawing ? 'Остановить рисование' : 'Включить рисование';
    status.textContent = drawing ? 'Рисование включено.' : 'Рисование остановлено.';
    previous = null;
  });
  document.querySelector('#draw-clear').addEventListener('click', () => {
    pad.replaceChildren();
    previous = null;
    status.textContent = 'Рисунок очищен.';
  });
  pad.addEventListener('pointerleave', () => { previous = null; });
  pad.addEventListener('pointerup', () => { previous = null; });
  pad.addEventListener('pointermove', event => {
    if (!drawing) return;
    const rect = pad.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    if (previous && Math.hypot(x - previous.x, y - previous.y) < 6) return;
    previous = { x, y };
    const dot = document.createElement('span');
    dot.className = 'draw-dot';
    dot.style.left = 100 * x / rect.width + '%';
    dot.style.top = 100 * y / rect.height + '%';
    if (pad.childElementCount >= 1000) pad.firstElementChild.remove();
    pad.append(dot);
  });
})();

// Практика 10.1. Объект содержит только заполненные поля.
function isEmpty(obj) {
  return Object.keys(obj).length === 0;
}

(() => {
  const form = document.querySelector('#feedback-form');
  const challenge = document.querySelector('#captcha-challenge');
  const instruction = document.querySelector('#captcha-instruction');
  const answer = document.querySelector('#captcha-answer');
  const check = document.querySelector('#captcha-check');
  const refresh = document.querySelector('#captcha-refresh');
  const submit = document.querySelector('#feedback-submit');
  const captchaStatus = document.querySelector('#captcha-status');
  const formStatus = document.querySelector('#feedback-status');
  let expected;
  let numeric = false;
  let verified = false;

  function filledFields(names) {
    return Object.fromEntries(names
      .map(name => [name, form.elements[name].value.trim()])
      .filter(([, value]) => value !== ''));
  }

  function randomInteger(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function randomLetter(alphabet) {
    return alphabet[randomInteger(0, alphabet.length - 1)];
  }

  function newChallenge(useNumbers = false) {
    numeric = useNumbers;
    verified = false;
    submit.disabled = true;
    answer.readOnly = false;
    check.disabled = false;
    answer.value = '';
    if (numeric) {
      const n = randomInteger(1, 9);
      const m = randomInteger(1, 9);
      expected = String(n + m);
      instruction.textContent = 'Введите сумму двух чисел.';
      challenge.textContent = n + ' + ' + m;
      answer.inputMode = 'numeric';
    } else {
      const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      const lower = 'abcdefghijkmnpqrstuvwxyz';
      const alphabets = [upper, lower, upper + lower];
      expected = Array.from({ length: 5 }, (_, i) =>
        randomLetter(alphabets[i] || alphabets[2])).join('');
      if (Math.random() < 0.5) expected = [...expected].reverse().join('');
      instruction.textContent = 'Перепишите буквы с учётом регистра.';
      challenge.textContent = expected;
      answer.inputMode = 'text';
    }
  }

  function checkAnswer() {
    if (verified) return;
    const data = filledFields(['captcha']);
    if (isEmpty(data)) {
      captchaStatus.textContent = 'Введите ответ.';
      answer.focus();
    } else if (data.captcha === expected) {
      verified = true;
      answer.readOnly = true;
      submit.disabled = false;
      captchaStatus.textContent = 'Проверка пройдена. Можно проверить форму.';
      submit.focus();
      check.disabled = true;
      form.dispatchEvent(new Event('captcha-passed', { bubbles: true }));
    } else if (!numeric) {
      newChallenge(true);
      captchaStatus.textContent = 'Буквы введены неверно. Введите сумму двух чисел.';
      answer.focus();
    } else {
      captchaStatus.textContent = 'Неверная сумма. Попробуйте ещё раз.';
      answer.focus();
    }
  }

  check.addEventListener('click', checkAnswer);
  answer.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !verified) {
      event.preventDefault();
      checkAnswer();
    }
  });
  refresh.addEventListener('click', () => {
    newChallenge();
    captchaStatus.textContent = 'Новое задание готово.';
    formStatus.textContent = '';
    answer.focus();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!verified) return;
    const names = ['name', 'email', 'topic', 'message'];
    const data = filledFields(names);
    if (isEmpty(data)) {
      formStatus.textContent = 'Заполните поля формы.';
      form.elements.name.focus();
      return;
    }
    const missing = names.find(name => !Object.hasOwn(data, name));
    if (missing) {
      formStatus.textContent = 'Заполните все поля формы.';
      form.elements[missing].focus();
      return;
    }
    if (!form.elements.email.reportValidity()) {
      formStatus.textContent = 'Проверьте адрес электронной почты.';
      return;
    }
    formStatus.textContent = 'Поля заполнены. Проверка выполнена в браузере.';
    form.reset();
    captchaStatus.textContent = '';
    newChallenge();
  });

  newChallenge();
})();

// Практика 10.2. value хранит сумму с учётом начального значения.
function Accumulator(startingValue) {
  this.value = startingValue;
  this.read = function () {
    const input = prompt('Сколько часов добавить к плану?');
    if (input === null) return 'Ввод отменён.';
    const value = input.trim().replace(',', '.');
    if (!value) return 'Введите число часов.';
    const hours = Number(value);
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) || hours <= 0 || !Number.isFinite(this.value + hours)) {
      return 'Введите корректное число часов больше нуля.';
    }
    this.value += hours;
    return 'Добавлено: ' + formatHours(hours) + '.';
  };
}

function formatHours(hours) {
  return new Intl.NumberFormat('ru', { maximumFractionDigits: 3 }).format(hours) + ' ч';
}

(() => {
  const effort = new Accumulator(0);
  const output = document.querySelector('#effort-hours');
  document.querySelector('#add-hours').addEventListener('click', () => {
    document.querySelector('#effort-status').textContent = effort.read();
    output.value = formatHours(effort.value);
    output.dispatchEvent(new CustomEvent('hours-updated', { detail: effort.value }));
  });
})();

(() => {
  const notices = document.querySelector('#notices');
  document.addEventListener('keydown', event => {
    if (notices.open && event.key === 'Escape') {
      notices.open = false;
      document.querySelector('#notice-button').focus();
    }
  });
  document.addEventListener('click', event => {
    if (notices.open && !notices.contains(event.target)) notices.open = false;
  });
})();
