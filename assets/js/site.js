/* Dansville Catering — progressive enhancement only.
   The page is complete and usable with this file blocked: everything below
   adds polish to markup that already works. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* — header gains a shadow once the page has scrolled off the top — */
  const header = document.querySelector('.site-header');
  if (header) {
    const sync = () => header.setAttribute('data-scrolled', String(window.scrollY > 8));
    sync();
    window.addEventListener('scroll', sync, { passive: true });
  }

  /* — sections fade up as they come into view — */
  const revealables = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealables.forEach((el) => observer.observe(el));
  }

  /* — gallery lightbox —————————————————————————————————————————
     The figures ship as plain images; the button wrapper and the dialog are
     built here so a no-script visitor is never handed a dead control. */
  const figures = [...document.querySelectorAll('.gallery figure')];
  if (!figures.length || typeof HTMLDialogElement === 'undefined') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="Close">&#10005;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(dialog);

  const dialogImg = dialog.querySelector('img');
  const dialogCaption = dialog.querySelector('figcaption');

  /* Prefer the widest source we generated; fall back to whatever is on screen. */
  const largestSrc = (img) => {
    const candidates = (img.getAttribute('srcset') || '')
      .split(',')
      .map((part) => part.trim().split(/\s+/))
      .filter((pair) => pair.length === 2)
      .map(([url, width]) => ({ url, width: parseInt(width, 10) }))
      .sort((a, b) => b.width - a.width);
    return candidates.length ? candidates[0].url : img.currentSrc || img.src;
  };

  figures.forEach((figure) => {
    const frame = figure.querySelector('.frame');
    const img = figure.querySelector('img');
    const caption = figure.querySelector('figcaption');
    if (!frame || !img) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'frame-btn';
    button.setAttribute('aria-label', `View larger: ${caption ? caption.textContent.trim() : img.alt}`);
    frame.parentNode.insertBefore(button, frame);
    button.appendChild(frame);

    button.addEventListener('click', () => {
      dialogImg.src = largestSrc(img);
      dialogImg.alt = img.alt;
      dialogCaption.textContent = caption ? caption.textContent.trim() : '';
      dialog.showModal();
    });
  });

  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());

  /* Clicking the darkened area — anything that is not the image — closes it. */
  dialog.addEventListener('click', (event) => {
    if (!event.target.closest('figure')) dialog.close();
  });

  /* Release the image so a large file is not held in memory between views. */
  dialog.addEventListener('close', () => { dialogImg.removeAttribute('src'); });
})();
