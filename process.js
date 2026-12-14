(() => {
  const section = document.querySelector('#process.journey');
  if (!section) return;
  const steps = Array.from(section.querySelectorAll('.journey__steps li'));
  const index = section.querySelector('[data-journey-current]');
  const nodes = section.querySelectorAll('.journey__nodes circle');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let frames = 0, active = -1;
  function paint() {
    frames = 0;
    const center = innerHeight * 0.53;
    const points = steps.map(item => {
      const r = item.getBoundingClientRect(); return r.top + r.height * .45;
    });
    let nearest = 0;
    for (let i=1;i<points.length;i++) if (Math.abs(points[i]-center) < Math.abs(points[nearest]-center)) nearest=i;
    if (active !== nearest) {
      active = nearest; index.textContent = String(active+1).padStart(2,'0');
      steps.forEach((s,i)=>s.classList.toggle('is-on',i===active));
      nodes.forEach((s,i)=>s.classList.toggle('is-on',i<=active));
    }
    const p = Math.min(1, Math.max(0, (center-points[0])/(points[points.length-1]-points[0] || 1)));
    section.style.setProperty('--route-progress',media.matches?'1':String(p));
  }
  function queue() { if (!frames) frames=requestAnimationFrame(paint); }
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
  media.addEventListener('change',queue); queue();
})();
