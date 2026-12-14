(() => {
  'use strict';
  const note = document.querySelector('#scroll-inquiry');
  const end = document.querySelector('#contact');
  const hero = document.querySelector('.hero');
  const price = document.querySelector('#cost');
  if (!note || !end || !hero) return;
  let frame;
  note.hidden = false;
  function refresh() {
    frame = undefined;
    const viewport = window.visualViewport?.height || innerHeight;
    const costBounds = !price?.hidden ? price?.getBoundingClientRect() : null;
    const costInView = Boolean(costBounds && costBounds.top < viewport && costBounds.bottom > Math.min(96, viewport * .15) && costBounds.height > 0);
    const eligible = !costInView && !end.hidden
      && hero.getBoundingClientRect().bottom < viewport * .18
      && end.getBoundingClientRect().top > viewport - 25;
    note.toggleAttribute('data-visible', eligible);
    note.inert = !eligible;
  }
  function queue() { if (frame === undefined) frame = requestAnimationFrame(refresh); }
  window.addEventListener('scroll', queue, {passive: true});
  window.addEventListener('resize', queue);
  window.visualViewport?.addEventListener('resize', queue);
  window.addEventListener('pageshow', queue);
  queue();
})();
