import { initTheme } from './theme.js';

initTheme();

const ACCESS_KEY = '8fed0be8-f7c1-4090-9fa2-4507b2cfc9a7';
const ENDPOINT = 'https://api.web3forms.com/submit';

const form = document.querySelector('#feedback-form');
const submitBtn = document.querySelector('#feedback-submit');
const status = document.querySelector('#feedback-status');

if (form && submitBtn && status) {
  form.addEventListener('submit', async event => {
    event.preventDefault();

    if (!form.reportValidity()) {
      status.textContent = 'Заполните все поля корректно.';
      return;
    }

    const formData = new FormData(form);
    formData.append('access_key', ACCESS_KEY);
    formData.append('subject', `Godot справочник: ${form.elements.topic.value}`);
    formData.append('from_name', form.elements.name.value.trim());
    formData.append('replyto', form.elements.email.value.trim());

    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправка...';
    submitBtn.disabled = true;
    status.textContent = '';

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (response.ok && data.success) {
        status.textContent = 'Сообщение отправлено!';
        form.reset();
      } else {
        status.textContent = `Ошибка: ${data.message || 'не удалось отправить.'}`;
      }
    } catch {
      status.textContent = 'Ошибка сети. Попробуйте ещё раз.';
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
}
