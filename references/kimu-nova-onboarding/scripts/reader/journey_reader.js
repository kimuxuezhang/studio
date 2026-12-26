// The document works offline. All reader text and target IDs are emitted by Python.
(() => {
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const entries = all('details.entry');
  const stories = all('dialog.story'), letters = all('dialog.letter');
  const canOpen = typeof document.createElement('dialog').showModal === 'function';
  const expand = one('[data-expand]'), sort = one('[data-sort]');
  const root = document.documentElement;
  root.classList.add('enhanced');
  if (canOpen) root.classList.add('dialogs');

  function expansionState() {
    if (!expand) return;
    const full = entries.every(e => e.open);
    expand.textContent = full ? '全部收起' : '全部展开';
    expand.setAttribute('aria-expanded', String(full));
  }
  if (expand) {
    expand.onclick = () => {
      const show = !entries.every(e => e.open);
      entries.forEach(e => {e.open = show});
      expansionState();
    };
    entries.forEach(e => e.addEventListener('toggle', expansionState));
    expansionState();
  }
  if (sort) {
    const days = all('.days > .day');
    function order(early) {
      const parent = one('.days');
      const label = early ? '最早在前' : '最新在前';
      sort.querySelector('span').textContent = label;
      sort.dataset.order = early ? 'early' : 'late';
      sort.setAttribute('aria-label', label + (early ? '，切换到最新在前' : '，切换到最早在前'));
      for (const day of (early ? days : days.slice().reverse())) parent.append(day);
    }
    sort.onclick = () => order(sort.dataset.order !== 'early');
    order(false);
  }

  let returnTo = null;
  function present(next, opener) {
    const current = one('dialog[open]');
    if (current) current.close();
    if (opener && !current) returnTo = opener;
    root.classList.add('reading');
    next.showModal();
    next.scrollTop = 0;
  }
  function turn(dialog, step) {
    const n = stories.indexOf(dialog);
    if (n >= 0 && stories.length > 1) present(stories[(n + step + stories.length) % stories.length]);
  }
  function activate(hash) {
    if (!hash || hash[0] !== '#') return;
    let target;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))) }
    catch { return }
    if (!target) return;
    const dialog = one('dialog[open]');
    if (dialog) {
      returnTo = null;
      dialog.close();
      root.classList.remove('reading');
    }
    if (target.matches('details.entry')) {
      target.open = true;
      target.querySelector('summary').focus({preventScroll:true});
      expansionState();
    }
    target.scrollIntoView({block:'start'});
  }
  document.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const opener = e.target.closest('[data-story],[data-letter]');
    if (canOpen && opener) {
      e.preventDefault();
      const next = opener.hasAttribute('data-story')
        ? stories[Number(opener.dataset.story)] : letters[Number(opener.dataset.letter)];
      present(next, opener);
      return;
    }
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    e.preventDefault();
    const hash = link.getAttribute('href');
    // Feishu's isolated frame can disallow pushState. Scrolling stays local.
    if (location.hash !== hash) {
      try { history.pushState(null, '', hash) } catch {}
    }
    activate(hash);
  });
  window.addEventListener('hashchange', () => activate(location.hash));
  if (location.hash) activate(location.hash);

  for (const dialog of [...stories, ...letters]) {
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (one('dialog[open]')) return;
      root.classList.remove('reading');
      if (returnTo) returnTo.focus({preventScroll:true});
      returnTo = null;
    });
    if (!dialog.classList.contains('story') || stories.length < 2) continue;
    dialog.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      turn(dialog, e.key === 'ArrowLeft' ? -1 : 1);
    });
    // Never cancel native vertical scroll, text selection, or zoom.
    let start = null;
    dialog.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) { start = null; return }
      const t = e.touches[0];
      start = {x:t.clientX, y:t.clientY, scroll:dialog.scrollTop};
    }, {passive:true});
    dialog.addEventListener('touchcancel', () => { start = null }, {passive:true});
    dialog.addEventListener('touchend', e => {
      const a = start;
      start = null;
      if (!a || e.touches.length || !e.changedTouches.length || !dialog.open) return;
      const t = e.changedTouches[0], dx = t.clientX - a.x, dy = t.clientY - a.y;
      // Finish taps on the fixed turn controls here. Chrome may suppress
      // the synthetic click when a previous panel was still scrolling.
      const control = e.target.closest('.turn button[data-story]');
      if (control && e.cancelable && Math.hypot(dx, dy) < 9
          && Math.abs(dialog.scrollTop - a.scroll) < 8) {
        e.preventDefault();
        control.click();
        return;
      }
      if (Math.abs(dx) >= 46 && Math.abs(dx) > Math.abs(dy) * 1.6
          && Math.abs(dialog.scrollTop - a.scroll) < 8 && !window.getSelection()?.toString()) {
        turn(dialog, dx < 0 ? 1 : -1);
      }
    }, {passive:false});
  }
  let printState;
  window.addEventListener('beforeprint', () => {
    printState = entries.map(e => e.open);
    entries.forEach(e => {e.open = true});
  });
  window.addEventListener('afterprint', () => {
    if (printState) entries.forEach((e,i) => {e.open = printState[i]});
    printState = null;
    expansionState();
  });
})();
