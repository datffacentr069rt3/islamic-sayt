// Unified script: устанавливает текст hero при заходе, управляет темой, поиском (overlay только по кнопке),
// details toggle и надёжное управление меню (aria, Esc, overlay, блокировка скролла).
// Подключать внизу body или после DOM.

document.addEventListener('DOMContentLoaded', () => {
  /* ===== Hero: установить текст при заходе ===== */
  const heroTitleEl = document.querySelector('.hero .hero-content h1');
  const heroSubEl = document.querySelector('.hero .hero-content p');
  if (heroTitleEl) heroTitleEl.textContent = 'Исламский сайт';
  if (heroSubEl) heroSubEl.textContent = 'Узнайте больше о важных аспектах Ислама, включая пост, закят и молитвы.';

  /* ===== Theme toggle ===== */
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  if (themeToggle) {
    if (themeIcon) themeIcon.textContent = document.body.classList.contains('dark') ? '💡' : '🌙';
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      if (themeIcon) themeIcon.textContent = document.body.classList.contains('dark') ? '💡' : '🌙';
    });
  }

  /* ===== Search: live filter on input, but "not found" overlay only on button click ===== */
  const searchInput = document.getElementById('searchInput');
  const searchButton = document.getElementById('searchIcon');
  const cards = Array.from(document.querySelectorAll('.card'));
  const notFoundOverlay = document.getElementById('notFoundOverlay');

  function filterCards(query) {
    const q = (query || '').toLowerCase().trim();
    let found = false;
    cards.forEach(card => {
      const titleSource =
        (card.dataset && card.dataset.title) ? card.dataset.title :
        (card.querySelector('.card-title') && card.querySelector('.card-title').textContent) ?
          card.querySelector('.card-title').textContent :
        card.textContent || '';
      const title = titleSource.toLowerCase();
      if (!q || title.includes(q)) {
        card.style.display = '';
        found = true;
      } else {
        card.style.display = 'none';
      }
    });
    return found;
  }

  // Live filter on typing (no overlay)
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filterCards(searchInput.value);
      // hide overlay while typing to avoid flashing
      if (notFoundOverlay) {
        notFoundOverlay.classList.remove('active');
        notFoundOverlay.style.display = 'none';
        notFoundOverlay.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // Button click: filter + show overlay only if nothing found
  if (searchButton) {
    searchButton.addEventListener('click', (e) => {
      e.preventDefault();
      const query = searchInput ? searchInput.value : '';
      const found = filterCards(query);
      if (!found && query.trim()) {
        if (notFoundOverlay) {
          notFoundOverlay.style.display = 'flex';
          notFoundOverlay.classList.add('active');
          notFoundOverlay.setAttribute('aria-hidden', 'false');
        }
      } else {
        if (notFoundOverlay) {
          notFoundOverlay.classList.remove('active');
          notFoundOverlay.style.display = 'none';
          notFoundOverlay.setAttribute('aria-hidden', 'true');
        }
      }
    });
  }

  if (notFoundOverlay) {
    notFoundOverlay.addEventListener('click', () => {
      notFoundOverlay.classList.remove('active');
      notFoundOverlay.style.display = 'none';
      notFoundOverlay.setAttribute('aria-hidden', 'true');
    });
    notFoundOverlay.setAttribute('aria-hidden', 'true');
  }

  /* ===== Details toggle ===== */
  document.querySelectorAll('.details-btn').forEach(button => {
    button.addEventListener('click', () => {
      const card = button.closest('.card');
      let details = null;
      if (button.nextElementSibling && button.nextElementSibling.classList.contains('details')) {
        details = button.nextElementSibling;
      } else if (card) {
        details = card.querySelector('.details');
      }
      if (!details) return;
      const isOpen = details.classList.toggle('open');
      const hideText = button.dataset.hideText || 'Скрыть';
      const showText = button.dataset.showText || 'Подробнее';
      button.textContent = isOpen ? hideText : showText;
      details.setAttribute('aria-hidden', String(!isOpen));
    });
  });

  /* ===== Menu handling ===== */
  const menuButton = document.getElementById('menuButton') || document.querySelector('.menuButton') || document.querySelector('.menu-button');
  const menu = document.getElementById('menu') || document.querySelector('.modal-menu') || document.querySelector('.menu');
  const overlay = document.getElementById('overlay') || document.querySelector('.overlay');
  const closeMenuBtn = document.getElementById('closeMenu') || document.querySelector('.close-menu');

  if (menu) {
    // ensure closed on load
    menu.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.classList.remove('no-scroll');
    try { if (menu.style) { menu.style.left = ''; menu.style.visibility = ''; menu.style.opacity = ''; } } catch (e) {}
    menu.setAttribute('aria-hidden', 'true');

    const openMenu = (fromBtn) => {
      menu.classList.add('active');
      if (overlay) overlay.classList.add('active');
      document.body.classList.add('no-scroll');
      menu.setAttribute('aria-hidden', 'false');
      if (menuButton) menuButton.setAttribute('aria-expanded', 'true');
      const focusable = menu.querySelector('button, [href], input, [tabindex]:not([tabindex="-1"])');
      if (focusable) focusable.focus();
    };

    const closeMenu = () => {
      menu.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.classList.remove('no-scroll');
      menu.setAttribute('aria-hidden', 'true');
      if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
      if (menuButton) menuButton.focus();
    };

    const toggleMenu = (evt) => {
      evt && evt.preventDefault && evt.preventDefault();
      if (menu.classList.contains('active')) closeMenu();
      else openMenu(menuButton);
    };

    if (menuButton) {
      if (!menuButton.hasAttribute('aria-expanded')) menuButton.setAttribute('aria-expanded', 'false');
      menuButton.addEventListener('click', toggleMenu);
    }
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', (e) => { e.preventDefault(); closeMenu(); });
    if (overlay) overlay.addEventListener('click', (e) => { e.preventDefault(); closeMenu(); });

    // Esc to close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (menu.classList.contains('active')) closeMenu();
      }
    });

    // close on clicking menu links
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu()));

    // close on resize when moving to desktop
    const DESKTOP_BREAKPOINT = 900;
    window.addEventListener('resize', () => {
      if (window.innerWidth > DESKTOP_BREAKPOINT && menu.classList.contains('active')) closeMenu();
    });
  }
});