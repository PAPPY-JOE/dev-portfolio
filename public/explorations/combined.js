(() => {
  const root = document.documentElement;
  const body = document.body;
  const toggle = document.querySelector('.theme-toggle');
  const setTheme = (theme) => {
    root.dataset.theme = theme;
    const next = theme === 'light' ? 'dark' : 'light';
    toggle.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    toggle.querySelector('.theme-text').textContent = next === 'light' ? 'Light' : 'Dark';
  };
  setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    setTheme(theme);
    try { localStorage.setItem('jf-portfolio-theme', theme); } catch {}
  });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stripToggle = document.querySelector('.strip-toggle');
  stripToggle.hidden = false;
  stripToggle.addEventListener('click', () => {
    const paused = stripToggle.parentElement.classList.toggle('is-paused');
    stripToggle.textContent = paused ? '▶' : 'Ⅱ';
    stripToggle.setAttribute('aria-label', paused ? 'Resume moving text' : 'Pause moving text');
  });
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  let observer;
  function configureMotion() {
    observer?.disconnect();
    body.classList.remove('motion-ready');
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.07, rootMargin: '0px 0px -16px 0px' });
    reveals.forEach(el => {
      if (!el.classList.contains('is-visible')) observer.observe(el);
    });
    body.classList.add('motion-ready');
  }
  configureMotion();
  reduced.addEventListener?.('change', configureMotion);

  // Keep the native pointer, including focus/selection, and add a contextual label only on work images.
  const cursor = document.querySelector('.studio-cursor');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let pointerFrame = 0, x = 0, y = 0;
  function hideCursor() { cancelAnimationFrame(pointerFrame); pointerFrame = 0; cursor.classList.remove('is-active'); }
  document.addEventListener('pointermove', event => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') { hideCursor(); return; }
    const target = event.target.closest?.('[data-cursor]');
    if (!target) { hideCursor(); return; }
    cursor.textContent = target.dataset.cursor;
    x = Math.min(event.clientX, innerWidth - 105);
    y = Math.min(event.clientY, innerHeight - 105);
    if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
      cursor.style.setProperty('--cx', x + 'px');
      cursor.style.setProperty('--cy', y + 'px');
      cursor.classList.add('is-active');
      pointerFrame = 0;
    });
  }, { passive: true });
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget || !event.relatedTarget.closest?.('[data-cursor]')) {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      hideCursor();
    }
  });
  window.addEventListener('blur', hideCursor);
  window.addEventListener('scroll', hideCursor, { passive: true });

  const filters = document.querySelector('.work-filter');
  const projects = [...document.querySelectorAll('[data-category]')];
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    const type = button.dataset.filter;
    filters.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    let count = 0;
    projects.forEach(project => {
      project.hidden = type !== 'all' && project.dataset.category !== type;
      if (!project.hidden) {
        project.classList.add('is-visible');
        count++;
      }
    });
    document.getElementById('work-status').textContent = count + ' matching projects.';
  });

  const form = document.querySelector('#enquiry-form');
  const status = document.getElementById('enquiry-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    status.textContent = 'Your enquiry is ready. This is a design preview, so no message has been sent or saved.';
    status.hidden = false;
  });
  form.querySelector('button[type=submit]').disabled = false;
  form.addEventListener('input', () => { status.hidden = true; });
  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      const choice = [...form.querySelectorAll('input[name=service]')].find(input => input.value === link.dataset.service);
      if (choice) choice.checked = true;
      status.hidden = true;
    });
  });
})();
