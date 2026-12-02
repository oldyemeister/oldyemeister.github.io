const runway = document.querySelector('.console-runway');
const spread = runway.querySelector('.console-spread');
const scene = runway.querySelector('.disc-scene');
const video = scene.querySelector('video');
const start = runway.querySelector('.disc-start');
const flight = scene.querySelector('.disc-flight');
const tilt = scene.querySelector('.disc-tilt');
const hardware = scene.querySelectorAll('.disc-machine, .disc-tv, .disc-tray, .disc-slot');
const hint = runway.querySelector('.disc-hint');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
let frame = 0;
let loading = false;
let inView = false;
let navigateTimer;

function updateVideo() {
  if (inView && !document.hidden && !reduced.matches && scene.classList.contains('disc-ready')) {
    if (video.paused) video.play().catch(() => {});
  } else if (!video.paused) video.pause();
}

function draw(progress) {
  const travel = clamp(progress / .76);
  const reveal = clamp((progress - .76) / .24);
  const landing = clamp((travel - .62) / .38);
  flight.style.transform = 'translate(' + ((1 - travel) * 150) + '%, ' +
    ((1 - landing) * -49) + '%) scale(' + (.78 + .64 * travel - .42 * landing) + ')';
  tilt.style.transform = 'scaleY(' + (1 - .61 * landing) + ') rotate(' + ((1 - travel) * -155) + 'deg)';
  // A damped overshoot keeps the disc hub fixed as the cabinet springs into place.
  const pop = reveal === 1 ? 1 : 1 - Math.exp(-5 * reveal) * Math.cos(8 * reveal);
  for (const part of hardware) {
    part.style.opacity = clamp(reveal * 3);
    part.style.transform = 'scale(' + (.72 + .28 * pop) + ')';
  }
  hint.style.visibility = progress === 1 ? 'hidden' : 'visible';
  scene.classList.toggle('disc-ready', progress === 1);
  updateVideo();
}

function paint() {
  frame = 0;
  if (loading) return;
  runway.classList.toggle('disc-run-active', !reduced.matches);
  const header = document.querySelector('.site-header');
  const top = Math.max(0, header?.getBoundingClientRect().bottom || 0);
  const pin = Math.min(top, innerHeight - spread.offsetHeight);
  spread.style.setProperty('--pin', pin + 'px');
  const distance = runway.offsetHeight - spread.offsetHeight;
  draw(reduced.matches || distance <= 0 ? 1 : clamp((pin - runway.getBoundingClientRect().top) / distance));
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
new ResizeObserver(schedule).observe(spread);
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateVideo(); }).observe(scene);
document.addEventListener('visibilitychange', updateVideo);
reduced.addEventListener('change', schedule);

// Handle this anchor before the site's project-page exit wipe.
window.addEventListener('click', event => {
  if (!start.contains(event.target) || event.button !== 0 || event.defaultPrevented ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduced.matches) return;
  event.preventDefault();
  event.stopPropagation();
  if (loading) return;
  loading = true;
  draw(1);
  scene.classList.add('disc-loading');
  navigateTimer = setTimeout(() => location.assign(start.href), 580);
}, true);
addEventListener('pagehide', () => clearTimeout(navigateTimer));
addEventListener('pageshow', () => {
  loading = false;
  scene.classList.remove('disc-loading');
  schedule();
});
paint();
