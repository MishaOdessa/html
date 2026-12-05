export function initNavigation() {
  const tabs = [...document.querySelectorAll('.doc-section')];
  const links = [...document.querySelectorAll('.sidebar__link')];
  const sidebar = document.querySelector('.sidebar');
  const menuToggle = document.querySelector('.sidebar-toggle');
  const overlay = document.querySelector('.sidebar-overlay');
  if (!tabs.length || !sidebar || !menuToggle || !overlay) return;

  const mobile = window.matchMedia('(max-width: 768px)');
  const tabLinks = links.filter(link => link.getAttribute('href')?.startsWith('#'));

  function closeSidebar(restoreFocus = false) {
    sidebar.classList.remove('is-open');
    document.body.classList.remove('is-sidebar-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus && mobile.matches) menuToggle.focus();
  }

  function showTab(moveFocus = false) {
    const target =
      tabs.find(tab => `#${tab.id}` === location.hash) ||
      (location.hash === '#content' && tabs.find(tab => !tab.hidden)) ||
      tabs[0];

    tabs.forEach(tab => {
      tab.hidden = tab !== target;
    });

    tabLinks.forEach(link => {
      if (link.hash === `#${target.id}`) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    closeSidebar();

    if (moveFocus) {
      window.scrollTo(0, 0);
      const heading = target.querySelector('h1, h2');
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  showTab();
  document.documentElement.classList.remove('no-js');

  window.addEventListener('hashchange', () => showTab(location.hash !== '#content'));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash && link.hash !== '#content') {
      showTab(true);
    }
  });

  menuToggle.addEventListener('click', () => {
    if (sidebar.classList.contains('is-open')) {
      closeSidebar(true);
      return;
    }
    sidebar.classList.add('is-open');
    document.body.classList.add('is-sidebar-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    (sidebar.querySelector('[aria-current]') || links[0])?.focus();
  });

  overlay.addEventListener('click', () => closeSidebar(true));

  document.addEventListener('keydown', event => {
    if (!sidebar.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeSidebar(true);
    if (event.key === 'Tab') {
      const currentIndex = links.indexOf(document.activeElement);
      if (
        currentIndex === -1 ||
        (!event.shiftKey && currentIndex === links.length - 1) ||
        (event.shiftKey && currentIndex === 0)
      ) {
        event.preventDefault();
        (event.shiftKey ? links.at(-1) : links[0])?.focus();
      }
    }
  });

  mobile.addEventListener('change', () => closeSidebar());
}
