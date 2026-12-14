(() => {
  'use strict';
  const note = document.querySelector('#scroll-inquiry');
  const end = document.querySelector('#contact');
  const hero = document.querySelector('.hero');
  const price = document.querySelector('#cost');
  const banner = document.querySelector('#process .journey__end');
  const posterMode = matchMedia('(max-width:720px) and (orientation:portrait)');
  if (!note || !end || !hero) return;
  let frame;
  note.hidden = false;
  function refresh() {
    frame = undefined;
    const viewport = window.visualViewport?.height || innerHeight;
    const costBounds = !price?.hidden ? price?.getBoundingClientRect() : null;
    const costInView = Boolean(costBounds && costBounds.top < viewport && costBounds.bottom > Math.min(96, viewport * .15) && costBounds.height > 0);
    // The full-height mobile poster has its own action. Keep its portrait clear.
    const poster = banner && posterMode.matches ? banner.getBoundingClientRect() : null;
    const posterInView = poster && poster.height > 0 && poster.top < viewport && poster.bottom > 0;
    const eligible = !costInView && !posterInView && !end.hidden
      && hero.getBoundingClientRect().bottom < viewport * .18
      && end.getBoundingClientRect().top > viewport - 25;
    note.toggleAttribute('data-visible', eligible);
    note.inert = !eligible;
  }
  function queue() { if (frame === undefined) frame = requestAnimationFrame(refresh); }
  window.addEventListener('scroll', queue, {passive: true});
  window.addEventListener('resize', queue);
  posterMode.addEventListener('change', queue);
  window.visualViewport?.addEventListener('resize', queue);
  window.addEventListener('pageshow', queue);
  queue();
})();
