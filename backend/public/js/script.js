window.addEventListener("DOMContentLoaded", () => {
  const el = document.getElementById("scoreNum");
  if (!el) return;

  const target = 87.52;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    el.textContent = target.toFixed(2);
    return;
  }

  let start = null;
  const duration = 1400;

  function step(ts) {
    if (!start) start = ts;

    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    el.textContent = (eased * target).toFixed(2);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
});

const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));
