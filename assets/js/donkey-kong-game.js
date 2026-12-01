import { WIDTH, HEIGHT, TICK_RATE, playerGrounded, createMask, createGame, setControl, jump, tick, resetGame, setPaused } from './donkey-kong-engine.js';
import { createViewportLoop } from './viewport-loop.js';

import { FRAME_INTERVAL_MS } from './donkey-kong-sprite.js';

const canvas = document.querySelector('[data-donkey-kong-canvas]');
if (!canvas) throw new Error('Donkey Kong canvas is missing.');
const context = canvas.getContext('2d');
context.imageSmoothingEnabled = false;
const labels = JSON.parse(document.querySelector('#donkey-kong-content').textContent);
const elements = {
  status: document.querySelector('[data-dk-status]'),
  collisions: document.querySelector('[data-dk-collisions]'),
  barrels: document.querySelector('[data-dk-barrels]'),
  message: document.querySelector('[data-dk-message]'),
  pause: document.querySelector('[data-dk-pause]'),
  overlay: document.querySelector('[data-dk-overlay]'),
  pauseOverlay: document.querySelector('[data-dk-pause-overlay]'),
  resume: document.querySelector('[data-dk-resume]')
};
const assets = {};
let game;
let previousTime = performance.now();
let accumulator = 0;
let walkingMs = 0;

function loadImage(name, source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => { assets[name] = image; resolve(image); };
    image.onerror = reject;
    image.src = source;
  });
}

function maskFromBackground(image) {
  const buffer = document.createElement('canvas');
  buffer.width = WIDTH;
  buffer.height = HEIGHT;
  const bufferContext = buffer.getContext('2d', { willReadFrequently: true });
  bufferContext.drawImage(image, 0, 0);
  const rgba = bufferContext.getImageData(0, 0, WIDTH, HEIGHT).data;
  const values = new Uint8Array(WIDTH * HEIGHT);
  for (let index = 0; index < values.length; index += 1) {
    const offset = index * 4;
    values[index] = rgba[offset] > 200 && rgba[offset + 2] > 200 && rgba[offset + 1] < 80 ? 1 : 0;
  }
  return createMask(values);
}

function render() {
  if (!game) return;
  context.clearRect(0, 0, WIDTH, HEIGHT);
  context.drawImage(assets.background, 0, 0);
  game.barrels.forEach((barrel) => {
    if (!barrel.active) return;
    context.save();
    context.translate(Math.round(barrel.x) + 6, Math.round(barrel.y) + 6);
    context.rotate(barrel.rotation);
    context.drawImage(assets.barrel, -6, -6);
    context.restore();
  });
  context.save();
  if (game.player.facing < 0) {
    context.translate(Math.round(game.player.x) * 2 + 16, 0);
    context.scale(-1, 1);
  }
  const wideStride = !playerGrounded(game) || (walkingMs > 0 && Math.floor(walkingMs / FRAME_INTERVAL_MS) % 2 === 0);
  context.drawImage(wideStride ? assets.mario : assets.marioStep, Math.round(game.player.x), Math.round(game.player.y));
  context.restore();
  if (game.status === 'won') context.drawImage(assets.win, 202, 18);
}

// Screen readers hear only restarts and the win, not the live counters.
const announcer = document.querySelector('[data-game-announcer]');
let announced;
function announce() {
  const state = { collisions: game.collisions, status: game.status };
  if (announcer && announced) {
    const parts = [];
    if (state.collisions > announced.collisions) parts.push(`${labels.collisionsLabel}: ${state.collisions}`);
    if (state.status === 'won' && announced.status !== 'won') parts.push(labels.wonMessage);
    if (parts.length) announcer.textContent = parts.join('. ');
  }
  announced = state;
}

function updateInterface() {
  if (!game) return;
  announce();
  const status = game.status === 'won' ? labels.won : game.paused ? labels.paused : labels.running;
  elements.status.textContent = status;
  elements.collisions.textContent = String(game.collisions);
  elements.barrels.textContent = String(game.barrels.filter((barrel) => barrel.active).length);
  elements.message.textContent = game.status === 'won' ? labels.wonMessage : game.paused ? labels.pausedMessage : labels.ready;
  elements.pause.classList.toggle('is-paused', game.paused);
  elements.pause.setAttribute('aria-label', game.paused ? labels.resume : labels.pause);
  elements.pause.title = game.paused ? labels.resume : labels.pause;
  elements.overlay.hidden = game.status !== 'won';
  elements.pauseOverlay.hidden = !game.paused || game.status !== 'running';
}

function pause(paused) {
  if (!game || game.status !== 'running') return;
  setPaused(game, paused);
  accumulator = 0;
  previousTime = performance.now();
  updateInterface();
  if (paused) elements.resume.focus({ preventScroll: true });
  else canvas.focus({ preventScroll: true });
}

function reset() {
  if (!game) return;
  resetGame(game);
  walkingMs = 0;
  accumulator = 0;
  previousTime = performance.now();
  updateInterface();
  render();
  canvas.focus();
}

function animate(time) {
  const elapsed = Math.min((time - previousTime) / 1000, 0.1);
  previousTime = time;
  accumulator += elapsed;
  while (accumulator >= 1 / TICK_RATE) {
    const previousX = game.player.x;
    tick(game);
    const walking = game.status === 'running' && game.player.direction !== 0 &&
      game.player.x !== previousX && playerGrounded(game);
    walkingMs = walking ? walkingMs + 1000 / TICK_RATE : 0;
    accumulator -= 1 / TICK_RATE;
  }
  render();
  updateInterface();
}

function directionForKey(key) {
  if (key === 'a' || key === 'ArrowLeft') return 'left';
  if (key === 'd' || key === 'ArrowRight') return 'right';
  return null;
}

// Keys drive the game only while its canvas has focus, so Space and the arrows
// keep their normal meaning on buttons and the rest of the page.
canvas.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || !game) return;
  const direction = directionForKey(event.key);
  if (direction) { event.preventDefault(); setControl(game, direction, true); }
  if ((event.key === 'w' || event.key === 'ArrowUp') && !event.repeat) { event.preventDefault(); jump(game); }
  if (event.key === ' ' && !event.repeat && game.status === 'running') { event.preventDefault(); pause(!game.paused); }
  if (event.key.toLowerCase() === 'r') reset();
});
// Releases are global: a key let go after focus moves away must still stop Mario.
window.addEventListener('keyup', (event) => {
  if (!game) return;
  const direction = directionForKey(event.key);
  if (direction) setControl(game, direction, false);
});
canvas.addEventListener('blur', () => {
  if (!game) return;
  setControl(game, 'left', false);
  setControl(game, 'right', false);
});

document.querySelectorAll('[data-dk-direction]').forEach((button) => {
  const direction = button.dataset.dkDirection;
  const release = () => { if (game) setControl(game, direction, false); };
  button.addEventListener('pointerdown', (event) => {
    if (!game) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setControl(game, direction, true);
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});
document.querySelector('[data-dk-jump]').addEventListener('click', () => { if (game) jump(game); });
document.querySelectorAll('[data-dk-reset]').forEach((button) => button.addEventListener('click', reset));
elements.pause.addEventListener('click', () => { if (game?.status === 'running') pause(!game.paused); });
elements.resume.addEventListener('click', () => pause(false));

Promise.all([
  loadImage('background', labels.background), loadImage('mario', labels.mario),
  loadImage('marioStep', labels.marioStep), loadImage('barrel', labels.barrel), loadImage('win', labels.win)
]).then(() => {
  game = createGame(maskFromBackground(assets.background));
  updateInterface();
  createViewportLoop(canvas, animate, (time) => {
    previousTime = time;
    accumulator = 0;
  });
}).catch(() => { elements.message.textContent = labels.loadError; });
