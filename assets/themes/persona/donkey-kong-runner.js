import { FRAME_INTERVAL_MS } from '../../js/donkey-kong-sprite.js';

// Decorative scene only. All actors share a clock and the same girder coordinates.
const track = document.querySelector('.dk-girder-divider');
const runner = track?.querySelector('.dk-runner');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let animations = [];
let lastWidth = 0;

function animateLevel() {
  for (const animation of animations) animation.cancel();
  animations = [];
  const width = track.clientWidth;
  lastWidth = width;
  if (reducedMotion.matches || !width) return;

  const movement = [];
  const sprites = [];
  const encounters = [];
  let time = 0;
  let x = -32;
  let foot = 134;
  let walkTime = 0;
  const speed = width / 14500;

  function frame(duration, nextX, nextFoot) {
    time += duration;
    x = nextX;
    foot = nextFoot;
    movement.push({ time, transform: `translate(${x}px, ${foot}px)` });
  }
  function sprite(at, wide) {
    sprites.push({ time: at, transform: `translateY(${wide ? -16 : 0}px)`, easing: 'steps(1, end)' });
  }
  function walk(nextX, nextFoot = foot) {
    const duration = (nextX - x) / speed;
    let phase = Math.floor(walkTime / FRAME_INTERVAL_MS);
    sprite(time, phase % 2 === 0);
    while (++phase * FRAME_INTERVAL_MS < walkTime + duration) {
      sprite(time + phase * FRAME_INTERVAL_MS - walkTime, phase % 2 === 0);
    }
    walkTime += duration;
    frame(duration, nextX, nextFoot);
  }
  function leap(landingX, landingFoot, lift, duration) {
    const startX = x;
    const startFoot = foot;
    sprite(time, true);
    walkTime = 0;
    for (let step = 1; step <= 12; step++) {
      const t = step / 12;
      frame(duration / 12, startX + (landingX - startX) * t,
        startFoot + (landingFoot - startFoot) * t - 4 * lift * t * (1 - t));
    }
  }
  function climb(edge, height) {
    walk(edge - 52);
    leap(edge - 2, height, 26, 660);
  }
  function clearBarrel(center) {
    walk(center - 20);
    encounters.push({ center, start: time });
    leap(center + 20, foot, 52, 760);
  }

  frame(0, x, foot);
  walk(width * .2 - 12);
  walk(width * .2 + 6, 131);
  climb(width * .4, 117);
  clearBarrel(width * .5);
  walk(width * .6 - 7);
  walk(width * .6 + 6, 113);
  climb(width * .8, 98);
  clearBarrel(width * .91);
  walk(width + 32);
  sprite(time, false);
  const cooldown = 6000;
  frame(cooldown, x, foot);
  sprite(time, false);

  const clock = document.timeline.currentTime;
  function play(target, keys, delay = 0) {
    const animation = target.animate(keys.map(({ time: at, ...key }) => ({ ...key, offset: at / time })),
      { duration: time, delay, iterations: Infinity, easing: 'linear' });
    animation.startTime = clock;
    animations.push(animation);
  }
  play(runner, movement);
  play(runner.querySelector('.dk-run-frames'), sprites);

  const terrain = [
    [width + 32, 98], [width * .8 - 18, 98], [width * .8 - 27, 113],
    [width * .6, 113], [width * .6 - 5, 117], [width * .4 - 18, 117],
    [width * .4 - 27, 131], [width * .2, 131], [width * .2 - 5, 134], [-32, 134]
  ];
  // Time each segment by its length so rolling and descending have the same speed.
  const barrelSpeed = Math.max(.08, (width + 64) / cooldown);
  let distance = 0;
  const route = terrain.map(([x, y], i) => {
    if (i) distance += Math.hypot(x - terrain[i - 1][0], y - terrain[i - 1][1]);
    return { x, time: distance / barrelSpeed, transform: `translate(${x}px, ${y}px)` };
  });
  const travel = route.map(({ time, transform }) => ({ time, transform }));
  travel.push({ ...travel.at(-1), time }); // Wait beyond the left edge.
  const turns = [];
  for (let n = 0; n * 19 <= distance; n++) {
    turns.push({ time: n * 19 / barrelSpeed, transform: `rotate(${-90 * n}deg)`, easing: 'steps(1, end)' });
  }
  turns.push({ ...turns.at(-1), time });

  track.querySelectorAll('.dk-rolling-barrel').forEach((barrel, i) => {
    const { center, start } = encounters[i];
    const segment = route.findIndex(point => point.x <= center);
    const from = route[segment - 1], to = route[segment];
    const fraction = (from.x - center) / (from.x - to.x);
    const arrival = from.time + fraction * (to.time - from.time);
    // Shift the whole pass so the barrel reaches Mario at the apex of his jump.
    const delay = start + 380 - arrival - time;
    play(barrel, travel, delay);
    play(barrel.querySelector('image'), turns, delay);
  });
}

if (runner) {
  animateLevel();
  new ResizeObserver(() => { if (track.clientWidth !== lastWidth) animateLevel(); }).observe(track);
  reducedMotion.addEventListener('change', animateLevel);
}
