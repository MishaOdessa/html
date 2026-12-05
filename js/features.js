function truncate(str, maxlength) {
  if (str.length <= maxlength) return str;
  if (maxlength <= 0) return '';
  return `${str.slice(0, maxlength - 1)}…`;
}

export function initFeatures() {
  document.querySelectorAll('.feature-card').forEach((card, index) => {
    const full = card.querySelector('.feature-card__summary');
    if (!full) return;

    const description = full.textContent.trim();
    const shortened = truncate(description, 100);
    if (shortened === description) return;

    const controls = document.createElement('div');
    controls.className = 'feature-card__actions';

    const short = document.createElement('p');
    short.className = 'feature-card__short';
    short.textContent = shortened;
    full.id = `full-description-${index}`;
    full.before(short);
    full.hidden = true;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'btn btn--secondary feature-card__toggle';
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
    card.append(controls);
  });
}
