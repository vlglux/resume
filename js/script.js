(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.site-nav');
  const menuBackdrop = document.querySelector('.menu-backdrop');
  const links = [...document.querySelectorAll('.site-nav a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const hero = document.getElementById('top');
  const header = document.querySelector('.site-header');
  const menuLabel = menuButton.querySelector('.visually-hidden');
  const desktop = window.matchMedia('(min-width: 761px)');
  let pointerY = null;
  let currentSectionIndex = null;
  const timelineEntries = [...document.querySelectorAll('.timeline-toggle')].map((toggle, index) => ({
    toggle,
    tasks: document.getElementById(toggle.getAttribute('aria-controls')),
    expanded: index === 0,
  }));

  const closeMenu = () => {
    menu.classList.remove('open');
    menuBackdrop.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuLabel.textContent = 'Открыть меню';
  };

  menuButton.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    menuBackdrop.classList.toggle('open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuLabel.textContent = isOpen ? 'Закрыть меню' : 'Открыть меню';
  });

  links.forEach(link => link.addEventListener('click', closeMenu));
  const dismissMenu = () => {
    closeMenu();
    menuButton.focus();
  };

  menuBackdrop.addEventListener('click', dismissMenu);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) dismissMenu();
  });
  document.addEventListener('focusin', event => {
    if (menu.classList.contains('open') && !header.contains(event.target)) closeMenu();
  });
  desktop.addEventListener('change', () => {
    if (desktop.matches) closeMenu();
  });

  const updateActiveSection = () => {
    const headerHeight = header.offsetHeight;
    const pointerInContent = pointerY !== null && pointerY >= headerHeight && pointerY < window.innerHeight;
    const readingLine = pointerInContent ? pointerY : headerHeight + 24;
    let activeIndex = -1;
    let activeTop = -Infinity;

    sections.forEach((section, index) => {
      if (!section) return;
      const top = section.getBoundingClientRect().top;
      if (top <= readingLine && top > activeTop) {
        activeIndex = index;
        activeTop = top;
      }
    });

    if (!pointerInContent && window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      activeIndex = links.length - 1;
    }

    if (activeIndex === currentSectionIndex) return;
    currentSectionIndex = activeIndex;
    hero.classList.toggle('is-current', activeIndex === -1);
    links.forEach((link, index) => {
      const isActive = index === activeIndex;
      sections[index]?.classList.toggle('is-current', isActive);
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  const clearPointer = () => {
    if (pointerY === null) return;
    pointerY = null;
    updateActiveSection();
  };

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || event.clientY === pointerY) return;
    pointerY = event.clientY;
    updateActiveSection();
  }, { passive: true });
  window.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') clearPointer();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', clearPointer);
  window.addEventListener('blur', clearPointer);
  document.addEventListener('keydown', clearPointer);

  const syncTimelineEntry = entry => {
    const showTasks = desktop.matches || entry.expanded;
    entry.tasks.hidden = !showTasks;
    entry.toggle.setAttribute('aria-expanded', String(showTasks));
    entry.toggle.hidden = desktop.matches;
  };

  timelineEntries.forEach(entry => {
    entry.toggle.addEventListener('click', () => {
      entry.expanded = !entry.expanded;
      syncTimelineEntry(entry);
      updateActiveSection();
    });
    syncTimelineEntry(entry);
  });
  desktop.addEventListener('change', () => timelineEntries.forEach(syncTimelineEntry));

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  window.addEventListener('resize', updateActiveSection);
  window.addEventListener('hashchange', updateActiveSection);
  updateActiveSection();
})();
