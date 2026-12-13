/* tap a glass video card → the full video plays with sound in a popup (close: X, Esc or outside) */
(() => {
  const m = document.createElement('div'); m.className = 'vp-modal'; m.hidden = true;
  m.innerHTML = '<div class="vp-scrim" data-close></div><div class="vp-box" role="dialog" aria-modal="true" aria-label="' + (document.documentElement.lang === 'en' ? 'Video' : 'فيديو') + '"><button class="vp-x" type="button" data-close aria-label="' + (document.documentElement.lang === 'en' ? 'Close' : 'إغلاق') + '">×</button><video class="vp-video" controls playsinline preload="auto"></video></div>';
  document.body.appendChild(m);
  const v = m.querySelector('video'); let last = null;
  const lenis = () => window.__rb && __rb.lenis;
  function open(src) {
    last = document.activeElement; v.src = src; v.muted = false; v.currentTime = 0;
    m.hidden = false; requestAnimationFrame(() => m.classList.add('on'));
    document.documentElement.classList.add('bk-lock'); try { lenis() && lenis().stop(); } catch (_) {}
    v.play().catch(() => {}); m.querySelector('.vp-x').focus({ preventScroll: true });
  }
  function close() {
    v.pause(); m.classList.remove('on'); document.documentElement.classList.remove('bk-lock');
    try { lenis() && lenis().start(); } catch (_) {}
    setTimeout(() => { m.hidden = true; v.removeAttribute('src'); v.load(); }, 300);
    if (last && last.focus) last.focus({ preventScroll: true });
  }
  m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) close(); });
  const pick = (e) => e.target.closest('.bfx-st[data-full], .cl-card[data-full]');
  document.addEventListener('click', (e) => { const c = pick(e); if (c) { e.preventDefault(); open(c.dataset.full); } });
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && pick(e)) { e.preventDefault(); open(pick(e).dataset.full); } });
})();
