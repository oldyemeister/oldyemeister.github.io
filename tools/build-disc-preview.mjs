// Run after npm run build. The experiment lives only in the local build output.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const output = new URL('_site/previews/projects-console/', root);
const home = await readFile(new URL('_site/index.html', root), 'utf8');
const data = JSON.parse(execFileSync('ruby', ['-ryaml', '-rjson', '-e',
  'puts JSON.generate(YAML.load_file(ARGV[0]).fetch("projects"))',
  new URL('_data/content.yml', root).pathname], { encoding: 'utf8' }));
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);
const projects = data.filter(project => project.live_url);
const laserIndex = projects.findIndex(project => project.live_url === '/projects/laser/');
if (laserIndex < 0) throw Error('Laser Puzzle project is missing');
// Keep the catalogue's order around the wheel, with Laser at the pickup slot.
const ordered = [...projects.slice(laserIndex), ...projects.slice(0, laserIndex)];
const discNotes = {
  '/projects/laser/': {
    title: 'Laser Game',
    description: 'Rotate mirrors to hit all six targets before the timer runs out.'
  },
  '/projects/donkey-kong/': {
    title: 'Donkey Kong',
    description: 'Jump from platform to platform and dodge barrels on your way to the top.'
  },
  '/projects/imu-sandbox/': {
    description: 'Tilt the board and watch grains of sand tumble as gravity shifts.'
  },
  '/projects/aps380/': {
    title: 'Adaptive Cruise',
    description: 'A model car uses ultrasound to keep its distance from the car ahead.'
  },
  '/projects/rf-receiver/': {
    title: 'RF Receiver',
    description: 'Trace a 10 MHz radio signal through a mixer that shifts it down to about 100 kHz.'
  },
  'https://space.bilibili.com/302146460': {
    title: 'F1 Engineering',
    description: 'A Mandarin video series explores the engineering behind Formula 1 cars.'
  }
};
const media = ordered.map(project => {
  const note = discNotes[project.live_url];
  const title = note?.title || project.title;
  const laser = project.live_url === '/projects/laser/';
  return {
    title,
    description: note?.description || project.summary,
    label: laser ? 'LaserGame' : title,
    href: project.live_url,
    action: project.live_label || `Open ${title}`,
    kind: project.playable ? 'playable' : 'project',
    medium: project.playable && !laser ? 'floppy' : 'cd',
    poster: project.image.poster || project.image.path,
    alt: project.image.alt,
    video: project.image.video || '',
    external: project.external
  };
});
const selected = media[0];
// Each blade is measured in disc radii and leaves the spindle on its own beat.
const splinters = [
  [-157, 1.95, 14, 0], [-135, .86, 5, 32], [-77, 1.38, 8, 16],
  [-27, 1.78, 10.6, 28], [18, .92, 5.2, 48], [56, 1.57, 11, 4],
  [121, 1.14, 6.5, 38], [152, 2.08, 16, 12],
].map(([angle, reach, width, delay]) =>
  `<i style="--ray-angle:${angle}deg;--ray-reach:${reach};--ray-width:${width}%;--ray-delay:${delay}ms"></i>`
).join('');
const flare = `<span class="deck-flare" aria-hidden="true"><span class="deck-splinters">${splinters}</span></span>`;
const items = media.map((item, index) => {
  const slot = index === 0 ? 'current' : index === 1 ? 'next' : index === media.length - 1 ? 'prev' : 'away';
  const accessibleName = slot === 'current' ? item.action : `Preview ${item.title}`;
  const laser = item.href === '/projects/laser/';
  const discClass = ['deck-disc', item.medium === 'floppy' && 'deck-floppy', laser && 'deck-laser'].filter(Boolean).join(' ');
  return `<a class="deck-item" href="${esc(item.href)}" data-slot="${slot}" data-title="${esc(item.title)}" data-description="${esc(item.description)}" data-kind="${item.kind}" data-medium="${item.medium}" data-poster="${esc(item.poster)}" data-video="${esc(item.video)}" data-alt="${esc(item.alt)}" data-action="${esc(item.action)}" aria-label="${esc(accessibleName)}"${slot === 'current' ? ' aria-current="true"' : ''}${slot === 'away' ? ' inert' : ''}>
    ${laser ? flare : ''}
    <span class="${discClass}"><span class="deck-face"><span class="deck-label${item.label.length > 12 ? ' deck-label-long' : ''}">${esc(item.label)}</span></span></span>
  </a>`;
}).join('\n');
const directLinks = media.map(item =>
  `<li><a href="${esc(item.href)}"${item.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(item.action)}</a></li>`
).join('');
const section = `<section id="projects" class="page-section deck" aria-labelledby="deck-heading">
<div class="deck-stage">
  <header class="deck-head section-header"><div><h2 id="deck-heading">Projects</h2></div></header>
  <div class="deck-art">
    <nav class="deck-carousel" aria-label="Choose a project">
      <div class="deck-wheel" aria-hidden="true"><span class="deck-index"></span></div>
      <div class="deck-impact" aria-hidden="true"></div>
      <div class="deck-rack">${items}</div>
    </nav>
  </div>
  <div class="deck-console">
    <h3 class="deck-title" aria-live="polite">${esc(selected.title)}</h3>
    <div class="deck-cabinet"><div class="deck-glass"><img src="${esc(selected.poster)}" alt="${esc(selected.alt)}"><video muted loop playsinline preload="none" data-src="${esc(selected.video)}" aria-hidden="true"></video></div><div class="deck-speaker" aria-hidden="true"><i></i><i></i></div></div>
    <div class="deck-machine" aria-hidden="true"><div class="deck-slot"><div class="deck-tray"></div></div></div>
    <div class="deck-remote">
      <a class="deck-start" href="${esc(selected.href)}" aria-label="Start ${esc(selected.title)}"><span class="deck-remote-key">Start ▶</span></a>
    </div>
    <p class="deck-description">${esc(selected.description)}</p>
  </div>
</div>
<noscript><nav class="content-shell" aria-label="Open a project directly"><ul>${directLinks}</ul></nav></noscript>
</section>`;
const pattern = /<section\b[^>]*\bid="projects"[^>]*>[\s\S]*?<\/section>/g;
if ([...home.matchAll(pattern)].length !== 1) throw Error('Expected one homepage Projects section');
const html = home.replace(pattern, () => section).replace('</head>',
  '<meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/themes/golden/disc-deck/deck.css"></head>')
  .replace('</body>', `<div class="deck-wave-screen" aria-hidden="true" hidden><div class="deck-wave"></div></div>
<script type="module" src="/assets/themes/golden/disc-deck/deck.js"></script></body>`);
await mkdir(output, { recursive: true });
await writeFile(new URL('index.html', output), html);
console.log(output.pathname);
