const deck = document.querySelector('#projects.deck');
const stage = deck.querySelector('.deck-stage');
const rack = deck.querySelector('.deck-rack');
const items = [...rack.querySelectorAll('.deck-item')];
const laserItem = rack.querySelector('.deck-laser').closest('.deck-item');
const cabinet = deck.querySelector('.deck-console');
const tray = cabinet.querySelector('.deck-tray');
const start = cabinet.querySelector('.deck-start');
const remoteKey = start.querySelector('.deck-remote-key');
const title = cabinet.querySelector('.deck-title');
const description = cabinet.querySelector('.deck-description');
const poster = cabinet.querySelector('.deck-glass img');
const video = cabinet.querySelector('video');
const impact = deck.querySelector('.deck-impact');
const waveScreen = document.querySelector('.deck-wave-screen');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = x => Math.min(1, Math.max(0, x));
const animations = new Set();

let selected = items[0];
let activeTurn;
let launching = false;
let forwarding = false;
let version = 0;
let recoveryTimer;
let ghost;
let frame = 0;
let visible = false;
let cabinetVisible = false;
let expanded = false;
let armed = deck.getBoundingClientRect().top > 0;
let lastY = scrollY;
let impactReady = false;
let scrolled = false;

// Only the metal housing fractures. The disc and its handwriting stay in front.
const wheel = deck.querySelector('.deck-wheel');
for (const polygon of [
  '0 4%, var(--impact-x) var(--impact-y), 0 29%', 'var(--impact-x) var(--impact-y), 100% 4%, 100% 27%',
  'var(--impact-x) var(--impact-y), 100% 66%, 100% 91%', 'var(--impact-x) var(--impact-y), 55% 100%, 36% 100%',
]) {
  const shard = document.createElement('div');
  shard.className = 'deck-shard';
  shard.style.clipPath = 'polygon(' + polygon + ')';
  shard.append(wheel.cloneNode(true));
  impact.append(shard);
}

function stopWave() {
  stage.classList.remove('deck-hit');
  waveScreen.hidden = true;
}
function settleImpact() {
  stopWave();
  laserItem.classList.remove('is-bursting');
}
function finishRetraction() {
  laserItem.classList.remove('is-retracting', 'is-bursting', 'is-lit');
}
function clearImpact() {
  stopWave();
  finishRetraction();
}
function retractImpact() {
  if (!laserItem.classList.contains('is-lit')) return;
  if (reduced.matches) finishRetraction();
  else laserItem.classList.add('is-retracting');
}
waveScreen.addEventListener('animationend', event => {
  if (event.animationName !== 'deck-wave' || waveScreen.hidden) return;
  stopWave();
});
laserItem.addEventListener('animationend', event => {
  if (event.animationName === 'deck-flare-retract') finishRetraction();
  if (event.animationName === 'deck-crystal-reveal' && !laserItem.classList.contains('is-retracting')) {
    laserItem.classList.remove('is-bursting');
  }
});

function positionImpact() {
  // The spindle sits at the center of the tilted face's bounding box.
  const face = selected.querySelector('.deck-face').getBoundingClientRect();
  waveScreen.dataset.medium = selected.dataset.medium;
  const x = face.left + face.width / 2;
  const y = face.top + face.height / 2;
  const layer = impact.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = innerHeight;
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 2;
  const aperture = .17 * Math.max(width, height);
  impact.style.setProperty('--impact-x', (x - layer.left) + 'px');
  impact.style.setProperty('--impact-y', (y - layer.top) + 'px');
  waveScreen.style.setProperty('--wave-x', x + 'px');
  waveScreen.style.setProperty('--wave-y', y + 'px');
  waveScreen.style.setProperty('--wave-diameter', reach * 2 + 'px');
  waveScreen.style.setProperty('--wave-aperture', aperture + 'px');
  waveScreen.style.setProperty('--wave-exit-scale', reach / aperture);
}

function syncVideo() {
  if (!cabinetVisible || !expanded || reduced.matches || document.hidden || !video.dataset.src) {
    video.pause();
    return;
  }
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  if (video.paused) video.play().catch(() => {});
}

function updatePreview() {
  activeTurn = undefined;
  rack.removeAttribute('aria-busy');
  const media = selected.dataset;
  title.textContent = media.title;
  description.textContent = media.description;
  poster.src = media.poster;
  poster.alt = media.alt;
  if (video.dataset.src !== media.video) {
    video.removeAttribute('src');
    video.load();
    video.dataset.src = media.video;
  }
  video.poster = media.poster;
  const verb = media.kind === 'playable' ? 'Start' : 'Open';
  start.href = selected.href;
  remoteKey.textContent = verb + ' ▶';
  start.setAttribute('aria-label', verb + ' ' + media.title);
  const href = selected.getAttribute('href');
  if (href !== (history.state?.deckProject ?? items[0].getAttribute('href'))) {
    history.replaceState({...history.state, deckProject: href}, '');
  }
  syncVideo();
}

function select(item, animate) {
  if (item !== selected && item !== laserItem) retractImpact();
  selected = item;
  if (!waveScreen.hidden) schedule();
  const index = items.indexOf(item);
  items.forEach((link, i) => {
    const offset = (i - index + items.length) % items.length;
    const slot = offset === 0 ? 'current' : offset === 1 ? 'next' : offset === items.length - 1 ? 'prev' : 'away';
    link.dataset.slot = slot;
    link.dataset.side = offset > items.length / 2 ? 'prev' : 'next';
    link.inert = slot === 'away';
    link.setAttribute('aria-label', offset === 0 ? link.dataset.action : 'Preview ' + link.dataset.title);
    if (offset === 0) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  const turn = animate && !reduced.matches &&
    item.getAnimations?.().find(animation => animation.transitionProperty === 'transform');
  if (!turn) {
    updatePreview();
    return;
  }
  activeTurn = turn;
  rack.setAttribute('aria-busy', 'true');
  const settle = () => { if (activeTurn === turn) updatePreview(); };
  turn.finished.then(settle, settle);
}

function paint() {
  frame = 0;
  const {top, bottom} = deck.getBoundingClientRect();
  const height = innerHeight;
  const descending = scrolled && scrollY > lastY;
  if (scrolled && scrollY < lastY) retractImpact();
  lastY = scrollY;
  scrolled = false;
  if (top >= height || bottom <= 0) {
    armed = top >= height;
    impactReady = false;
    if (top >= height || laserItem.classList.contains('is-retracting')) clearImpact();
    else settleImpact();
    return;
  }
  // The rack keeps the original single-disc scroll reference; the wheel can
  // extend beyond the stage without changing the entry or replay threshold.
  const bounds = rack.getBoundingClientRect();
  const stageInset = stage.getBoundingClientRect().top - top;
  const open = reduced.matches ? 1 : clamp((height - bounds.top + stageInset) / bounds.height);
  const ready = (height - bounds.top + stageInset) >= bounds.height * .88;
  if (ready && !impactReady && armed && descending && !launching && !document.hidden) {
    armed = false;
    clearImpact();
    if (reduced.matches) {
      if (selected === laserItem) laserItem.classList.add('is-lit');
    } else {
      stage.classList.add('deck-hit');
      waveScreen.hidden = false;
      if (selected === laserItem) laserItem.classList.add('is-lit', 'is-bursting');
    }
  }
  impactReady = ready;
  if (launching) return;
  const machine = clamp((open - .36) / .55);
  stage.style.setProperty('--entry-x', (1 - open) * .95 * bounds.width + 'px');
  stage.style.setProperty('--glint-x', (open * 85 - 65) + '%');
  cabinet.style.opacity = machine;
  cabinet.style.transform = 'translateY(' + (1 - machine) * 18 + 'px)';
  cabinet.inert = machine < .1;
  const nextExpanded = machine > .85;
  const expandedChanged = nextExpanded !== expanded;
  expanded = nextExpanded;
  if (!waveScreen.hidden) {
    positionImpact();
    if (activeTurn) schedule();
  }
  if (expandedChanged) syncVideo();
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}
function motion(element, keyframes, options) {
  const animation = element.animate(keyframes, {fill:'forwards', ...options});
  animations.add(animation);
  return animation.finished;
}
function reset() {
  version++;
  clearTimeout(recoveryTimer);
  scrolled = false;
  settleImpact();
  for (const animation of animations) animation.cancel();
  animations.clear();
  ghost?.remove();
  selected.classList.remove('is-extracted');
  launching = false;
  forwarding = false;
  if (activeTurn) updatePreview();
}
async function launch(link) {
  clearImpact();
  launching = true;
  const run = ++version;
  const disc = selected.querySelector('.deck-disc');
  const from = disc.getBoundingClientRect();
  const to = tray.getBoundingClientRect();
  const box = stage.getBoundingClientRect();
  const dx = to.left + to.width / 2 - from.left - from.width / 2;
  const dy = to.top + to.height / 2 - from.top - from.height / 2;
  const sx = to.width * .84 / from.width;
  const sy = to.height * .84 / from.height;
  const landed = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
  ghost = disc.cloneNode(true);
  ghost.classList.add('deck-flying');
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {left:from.left-box.left+'px',top:from.top-box.top+'px',width:from.width+'px',height:from.height+'px'});
  stage.append(ghost);
  selected.classList.add('is-extracted');
  try {
    const lift = Math.min(38, from.height * .23);
    await motion(ghost, [
      {transform:'none'},
      {offset:.28, transform:'translate(' + (-lift * .6) + 'px,' + (-lift) + 'px) scale(1.04)'},
      {transform:landed}
    ], {duration:490, easing:'cubic-bezier(.32,0,.22,1)'});
    await Promise.all([
      motion(tray, [{transform:'scaleY(1)'},{transform:'scaleY(0)'}], {delay:100, duration:310, easing:'ease-in-out'}),
      motion(ghost, [{transform:landed, opacity:1},{transform:'translate('+dx+'px,'+(dy-to.height/2)+'px) scale('+sx+',0)', opacity:0}], {delay:100, duration:310, easing:'ease-in-out'})
    ]);
  } catch { /* History restoration and reduced motion can cancel the run. */ }
  if (version !== run) return;
  // The completed insertion uses the same real link and site transition as a
  // native activation. The synthetic click bypasses only this local handler.
  forwarding = true;
  link.click();
  forwarding = false;
  // A cancelled document load leaves the old page active. Release the tray
  // so the visitor can choose or retry once the site's wipe has recovered.
  recoveryTimer = setTimeout(() => { reset(); schedule(); }, 6500);
}

deck.addEventListener('click', event => {
  const link = event.target.closest('.deck-item, .deck-start');
  if (!link || forwarding || event.defaultPrevented || event.button !== 0 || event.altKey) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey) {
    clearImpact();
    return;
  }
  if (launching) {
    event.preventDefault();
    return;
  }
  if (link !== start && link !== selected) {
    event.preventDefault();
    select(link, true);
    return;
  }
  if (activeTurn) {
    event.preventDefault();
    return;
  }
  if (reduced.matches || !Element.prototype.animate) {
    clearImpact();
    return;
  }
  event.preventDefault();
  launch(link);
});
deck.addEventListener('auxclick', event => {
  if (event.button === 1 && !event.defaultPrevented && event.target.closest('.deck-item, .deck-start')) clearImpact();
});
rack.addEventListener('keydown', event => {
  if (!event.target.closest('.deck-item') || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const step = {'ArrowLeft':-1, 'ArrowUp':-1, 'ArrowRight':1, 'ArrowDown':1}[event.key];
  if (!step) return;
  event.preventDefault();
  if (launching) return;
  const next = (items.indexOf(selected) + step + items.length) % items.length;
  select(items[next], true);
  selected.focus({preventScroll:true});
});

addEventListener('scroll', () => { scrolled = true; schedule(); }, {passive:true});
addEventListener('resize', schedule);
addEventListener('pagehide', reset);
addEventListener('pageshow', event => {
  if (event.persisted) reset();
  schedule();
});
function visibilityChanged() {
  stage.classList.toggle('is-visible', visible && !document.hidden);
  if (document.hidden) settleImpact();
  syncVideo();
}
document.addEventListener('visibilitychange', visibilityChanged);
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    if (laserItem.classList.contains('is-retracting')) finishRetraction();
    else settleImpact();
    if (activeTurn) updatePreview();
    if (launching && ghost) {
      for (const animation of animations) animation.cancel();
    }
  }
  schedule();
});
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === stage) visible = entry.isIntersecting;
    if (entry.target === cabinet) cabinetVisible = entry.isIntersecting;
  }
  visibilityChanged();
});
observer.observe(stage);
observer.observe(cabinet);

select(items.find(link => link.getAttribute('href') === history.state?.deckProject) || selected, false);
paint();
