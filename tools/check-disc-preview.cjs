// Serve _site after running build-disc-preview.mjs. Requires Playwright and Chrome.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { chromium } = require('playwright');
const url = new URL('/previews/projects-console/#projects', process.argv[2] || 'http://127.0.0.1:8000');
const target = new URL('/projects/laser/', url).href;
const carousel = '.deck-stage > .deck-art .deck-carousel';
const remoteStart = '.deck-console > .deck-remote > a.deck-start';
const glowingItems = carousel + ' .deck-item:is(.is-lit, .is-bursting)';
const projectFile = path.resolve(__dirname, '../_data/content.yml');
const projects = JSON.parse(execFileSync('ruby', ['-ryaml', '-rjson', '-e',
  'puts JSON.generate(YAML.load_file(ARGV.first).fetch("projects"))', projectFile], {encoding:'utf8'}))
  .filter(project => project.live_url);
const item = (page, slot) => page.locator(carousel).locator('.deck-item[data-slot="' + slot + '"]');

async function scrollToBeat(page, offset) {
  await page.evaluate(async offset => {
    const deck = document.querySelector('#projects.deck');
    const top = scrollY + deck.getBoundingClientRect().top;
    scrollTo({ top: top + innerHeight * offset, behavior: 'instant' });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, offset);
}

async function wheelAndCheckFlow(page, delta) {
  const before = await page.locator('.deck-stage').boundingBox();
  const startY = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, delta);
  await page.waitForFunction(({startY,delta}) => Math.abs(scrollY - startY - delta) <= 2,
    {startY,delta}, {timeout: 3000});
  const after = await page.locator('.deck-stage').boundingBox();
  assert.ok(Math.abs(before.y - after.y - delta) <= 2, 'Projects must move with native scrolling');
}

async function sampleScreenshot(page, size, options) {
  const png = await page.screenshot(options);
  return page.evaluate(async ({base64, size}) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + base64;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 0, 0, size, size);
    return Array.from(ctx.getImageData(0, 0, size, size).data);
  }, {base64:png.toString('base64'), size});
}

async function verifyBackground(page) {
  const field = el => [getComputedStyle(el).backgroundColor, getComputedStyle(el).backgroundImage];
  const [color, image] = await page.locator('#education').evaluate(field);
  assert.equal(image, 'none', 'Expected Education’s solid background');
  assert.deepEqual(await page.locator('#projects').evaluate(field), [color, 'none'],
    'Projects should use the same solid yellow as Education');

  const {height} = page.viewportSize();
  const [r,g,b] = await sampleScreenshot(page, 1, {animations:'disabled', clip:{x:4,y:Math.floor(height/2),width:1,height:1}});
  assert.equal(`rgb(${r}, ${g}, ${b})`, color, 'Visible Projects field should match Education');
}

async function verifyDiscSurface(disc) {
  const face = disc.locator('.deck-face');
  const label = face.locator('.deck-label');
  assert.equal(await label.textContent(), 'LaserGame');
  const lettering = await label.evaluate(async el => {
    await document.fonts.ready;
    const family = getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim();
    const loaded = [...document.fonts].some(font =>
      font.family.replace(/["']/g, '') === family && font.status === 'loaded');
    return {
      family, loaded,
      left: el.offsetLeft + el.offsetWidth/2,
      baseline: el.offsetTop + el.offsetHeight,
      width: el.parentElement.clientWidth, height: el.parentElement.clientHeight,
    };
  });
  assert.equal(lettering.family, 'Permanent Marker');
  assert.ok(lettering.loaded, 'The marker face should load rather than fall back to cursive');
  assert.ok(lettering.left < lettering.width/2 && lettering.baseline < lettering.height/2,
    'The handwriting should sit above and left of the spindle');
  const surface = await face.evaluate(el => {
    const style = getComputedStyle(el);
    const matrix = new DOMMatrixReadOnly(style.transform);
    return {
      angle: Math.atan2(matrix.b, matrix.a) * 180 / Math.PI,
      reflection: getComputedStyle(el, '::before').backgroundImage,
      background: style.backgroundImage,
      faceShadow: style.boxShadow,
      slotShadow: getComputedStyle(el.closest('.deck-item'), '::before').boxShadow,
      crossLine: getComputedStyle(el.closest('.deck-art'), '::after').content,
    };
  });
  assert.ok(surface.angle < -2 && surface.angle > -25, 'Right edge of CD should be gently raised');
  assert.equal(surface.crossLine, 'none', 'Horizontal center decoration should be absent');
  assert.equal(surface.faceShadow, 'none', 'The LaserGame face should have a clean silver edge');
  assert.equal(surface.slotShadow, 'none', 'The seated LaserGame disc should not cast a dark oval underneath');
  assert.equal(await disc.locator('.deck-emitter').count(), 0);
  assert.ok(surface.background.includes('gradient') && !surface.background.includes('repeating-'),
    'Silver surface should have a smooth finish');
  assert.ok(surface.reflection.includes('gradient'), 'CD should carry a soft band of light');
}

async function discCenter(page) {
  const box = await item(page, 'current').locator('.deck-face').boundingBox();
  const {width,height} = page.viewportSize();
  return {x:(box.x + box.width / 2) / width, y:(box.y + box.height / 2) / height};
}

async function sampleWave(page, progress, center) {
  await page.evaluate(progress => {
    const wave = window.heldWave.find(animation => animation.animationName === 'deck-wave');
    const time = wave.effect.getTiming().duration * progress;
    for (const animation of window.heldWave) animation.currentTime = time;
  }, progress);
  const size = 64;
  const pixels = await sampleScreenshot(page, size);
  const {width,height} = page.viewportSize();
  const corners = [false,false,false,false];
  let aperture = 2;
  let count = 0, sumX = 0, sumY = 0;
  for (let i = 0; i < size * size; i++) {
    const p = i * 4;
    // Count the shaded blue and ice-cyan faces as one wave.
    const [r, g, b] = pixels.slice(p, p + 3);
    if (b < 150 || g < 100 || b - r < 50 || g - r < 30 || b < g - 8) continue;
    const x = (i % size + .5) / size;
    const y = (Math.floor(i / size) + .5) / size;
    sumX += x;
    sumY += y;
    count++;
    if (Math.min(x, 1-x) < .1 && Math.min(y, 1-y) < .12) {
      corners[(y >= .5 ? 2 : 0) + (x >= .5 ? 1 : 0)] = true;
    }
    // Measure the clear opening along the viewport's long axis through the spindle.
    const along = width >= height ? x-center.x : y-center.y;
    const across = width >= height ? y-center.y : x-center.x;
    if (Math.abs(across) < 1/size) aperture = Math.min(aperture, 2*Math.abs(along));
  }
  return {x:sumX/count, y:sumY/count, coverage:count/(size*size), aperture, corners};
}

async function verifySplinters(page, flare, disc) {
  await page.waitForFunction(() => window.heldFlare?.length);
  const seek = time => page.evaluate(time => {
    for (const animation of window.heldFlare) animation.currentTime = time;
  }, time);
  await seek(155);
  const box = await disc.boundingBox();
  // A rim-only effect cannot paint the silver face next to the spindle.
  const inner = {x:box.x + box.width * .34, y:box.y + box.height * .34,
    width:box.width * .32, height:box.height * .32};
  const pixels = await sampleScreenshot(page, 80, {clip:inner});
  let cyan = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] < 90 && pixels[i + 1] > 145 && pixels[i + 2] > 180) cyan++;
  }
  assert.ok(cyan > 12, 'The early burst should place visible sky-blue shards near the spindle');

  const tipsAtCurrentFrame = () => flare.locator('.deck-splinters i').evaluateAll(rays => rays.map(ray => {
    const shard = getComputedStyle(ray, '::before');
    const transform = new DOMMatrixReadOnly(shard.transform);
    return (parseFloat(shard.left) + transform.e + parseFloat(shard.width) * transform.a) / ray.clientWidth;
  }));
  await seek(285);
  const tips = await tipsAtCurrentFrame();
  const furthest = Math.max(...tips);
  assert.ok(tips.length >= 3 && furthest > 1.5 && furthest - Math.min(...tips) > .45,
    'The burst should throw distinct short and long shard tips well past the rim');
  await page.evaluate(() => { for (const animation of window.heldFlare) animation.play(); });
}

async function verifyHeldCrystals(page) {
  const lit = page.locator(glowingItems);
  assert.equal(await lit.count(), 1, 'Only LaserGame should carry the crystal burst');
  assert.equal(await lit.evaluate(el => el.href), target);
  assert.ok(await lit.evaluate(el => el.classList.contains('is-lit')));
  if (await lit.getAttribute('data-slot') === 'away') return;
  const crystals = lit.locator('.deck-splinters');
  assert.ok(await crystals.isVisible(), 'Crystals must follow LaserGame into the neighboring slots');
  const facets = await crystals.locator('i').evaluateAll(rays => rays.map(ray => {
    const style = getComputedStyle(ray, '::before');
    const matrix = new DOMMatrixReadOnly(style.transform);
    return {
      tip: (parseFloat(style.left) + matrix.e + parseFloat(style.width) * matrix.a) / ray.clientWidth,
      opacity: parseFloat(style.opacity), gradient: style.backgroundImage.includes('gradient'),
    };
  }));
  assert.ok(facets.filter(face => face.tip > 1 && face.opacity > .2 && face.gradient).length >= 3,
    'Several shaded crystal tips must stay extended past the rim');
  assert.ok(await crystals.evaluate(el => !el.getAnimations({subtree:true}).some(a => a.playState === 'running')),
    'The burst should settle into a static design');
}

async function verifyWaveFrames(page) {
  async function verifyOrigin() {
    const center = await discCenter(page);
    const first = await sampleWave(page, .15, center);
    assert.ok(first.coverage > .004 && first.coverage < .4, 'The burst should begin with a small visible sky-blue shape');
    assert.ok(Math.abs(first.x-center.x) < .035 && Math.abs(first.y-center.y) < .035,
      `The sky-blue burst should originate at the spindle (${center.x}, ${center.y}), observed ${first.x}, ${first.y}`);
  }
  await verifyOrigin();
  const delta = Math.round(page.viewportSize().height * .1);
  await wheelAndCheckFlow(page, delta);
  await verifyOrigin();

  const center = await discCenter(page);
  const peak = await sampleWave(page, .5, center);
  assert.ok(peak.coverage >= .7, `The crest should cover most of the screen (covered ${Math.round(100 * peak.coverage)}%)`);
  assert.ok(peak.aperture >= .15, 'The scene must remain visible through the center of the blue ring');
  const trailing = await sampleWave(page, .7, center);
  assert.ok(peak.corners.every((reached, i) => reached || trailing.corners[i]),
    'The crest should sweep across all four corners');
  assert.ok(trailing.aperture > peak.aperture + .15 && trailing.coverage > .15,
    'The inner rim must sweep outward while the outer field is still blue');
  await page.waitForFunction(() => window.heldFlare?.length);
  const overlap = await page.evaluate(() => {
    const wave = window.heldWave[0];
    const reveal = window.heldFlare.find(a => a.animationName === 'deck-crystal-reveal');
    return reveal.effect.getTiming().delay / wave.effect.getTiming().duration;
  });
  assert.ok(Math.abs(overlap - .14) < .01, 'Crystals start when the central aperture opens');
  await page.evaluate(() => { for (const a of window.heldFlare) a.currentTime = 215; });
  await item(page, 'next').click({trial:true, timeout:1500});
  const clear = await sampleWave(page, 1, center);
  assert.ok(clear.coverage < .05, 'The sky-blue field should clear at the end of the burst');
  await page.evaluate(() => {
    for (const animation of window.heldWave) animation.finish();
  });
  const current = item(page, 'current');
  const burst = page.locator(carousel + ' .deck-item[data-slot="current"].is-bursting');
  await burst.waitFor({state:'attached'});
  const flare = current.locator('.deck-flare');
  assert.ok(await flare.isVisible(), 'The selected disc must show a rim flare after the full-screen wave');
  assert.ok(await flare.evaluate(el => el.getAnimations({subtree:true}).length > 0),
    'The rim should emit an animated burst');
  await verifySplinters(page, flare, current.locator('.deck-disc'));
  await burst.waitFor({state:'detached'});
  await verifyHeldCrystals(page);
}

async function verifyWave(page) {
  const {width,height} = page.viewportSize();
  const section = page.locator('#projects.deck');
  const disc = item(page, 'current').locator('.deck-disc');
  const face = disc.locator('.deck-face');
  const glint = () => face.evaluate(el => getComputedStyle(el, '::before').transform);

  // Measure the settled artwork first. The disc size, section height and anchor
  // position can vary independently between desktop and mobile layouts.
  await scrollToBeat(page,.45);
  const finalDisc = await disc.boundingBox();
  const finalReflection = await glint();
  await verifyDiscSurface(disc);
  const finalSection = await section.boundingBox();
  const finalStage = await page.locator('.deck-stage').boundingBox();
  const topInset = finalStage.y - finalSection.y;
  const bottomBorder = await section.evaluate(el => parseFloat(getComputedStyle(el).borderBottomWidth));
  const bottomInset = finalSection.y + finalSection.height - bottomBorder - finalStage.y - finalStage.height;
  assert.ok(topInset > 0 && Math.abs(topInset - bottomInset) <= 1,
    'The full composition should have equal space above and below');
  // The timing contract was set by the previous round artwork, measured from
  // the section top before its stage was centered. Reshaping the disc must
  // leave those scroll positions intact.
  const mobile = width <= 720;
  const originalDiameter = mobile ? Math.min(width*.82,height*.45) : Math.min(width*.66,height*.82);
  const originalCenter = mobile ? height * .36 : finalStage.height * .46;
  const lowerTangent = (originalCenter + originalDiameter/2 - height) / height;
  assert.ok(finalDisc.width < originalDiameter && Math.abs(finalDisc.width/finalDisc.height - 1.6) < .01,
    'The smaller disc should have a 1.6:1 unrotated aspect ratio');
  assert.ok(finalDisc.x >= -1 && finalDisc.x + finalDisc.width <= width + 1,
    'The full settled disc must fit inside the viewport');
  const wheel = await page.locator(carousel + ' > .deck-wheel').boundingBox();
  assert.ok(Math.abs(wheel.x + wheel.width / 2 - width) <= 2,
    'Half of the circular housing must be visible against the right edge');
  const upper = await item(page, 'prev').boundingBox();
  const lower = await item(page, 'next').boundingBox();
  const centerY = finalDisc.y + finalDisc.height / 2;
  assert.ok(upper.y + upper.height / 2 < centerY && lower.y + lower.height / 2 > centerY,
    'The two neighboring discs must flank the pickup position on the arc');
  const projects = await section.getByRole('heading',{name:'Projects',exact:true}).boundingBox();
  const title = section.getByRole('heading',{name:'Laser Game',exact:true});
  const game = await title.boundingBox();
  const cabinet = await section.locator('.deck-cabinet').boundingBox();
  const drive = await section.locator('.deck-machine').boundingBox();
  const glass = await section.locator('.deck-glass').boundingBox();
  const copySize = await section.locator('.deck-description').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  // Baselines measured on these same two viewports with the Start button on the drive.
  const previous = mobile ? {glassWidth:158, copySize:14} : {glassWidth:335, copySize:15.84};
  assert.ok(glass.width > previous.glassWidth + 1 && copySize > previous.copySize,
    'The preview screen and its description text should both be larger than the in-drive Start layout');
  assert.ok(projects.y + projects.height <= Math.min(game.y,finalDisc.y) + 1,
    'Projects must appear above the game and the disc');
  if (mobile) {
    // The earlier phone layout anchored the drive bottom 18% above the stage edge.
    assert.ok(drive.y + drive.height < finalStage.y + finalStage.height * .82 - 1,
      'The mobile console should move up to leave room for the introduction');
  } else {
    assert.ok(game.y < finalStage.y + finalStage.height * .25 - 1,
      'The desktop title and cabinet should move above their previous quarter-height anchor');
  }
  const titleGap = cabinet.y - game.y - game.height;
  assert.ok(titleGap >= -1 && titleGap < game.height,
    'The game title should sit just above the cabinet');
  assert.ok(game.x < cabinet.x + cabinet.width && game.x + game.width > cabinet.x,
    'The game title should align with the cabinet');
  const formerTitleSize = mobile ? Math.min(90,Math.max(46,.14*width)) : Math.min(167,Math.max(54,.09*width));
  assert.ok(await title.evaluate(el => parseFloat(getComputedStyle(el).fontSize)) < formerTitleSize,
    'The game title should be smaller than its original poster size');

  // Measure the first entry on a fresh document, starting above Projects.
  await page.goto('about:blank');
  await page.goto(new URL('#experience', url).href);
  await page.evaluate(() => document.fonts.ready);
  await scrollToBeat(page,-1.1);
  await page.evaluate(() => {
    window.waveCount = 0;
    window.flareCount = 0;
    document.addEventListener('animationstart', event => {
      if (event.animationName === 'deck-crystal-reveal') {
        window.flareCount++;
        if (window.flareCount !== 1) return;
        window.heldFlare = event.target.getAnimations({subtree:true});
        for (const animation of window.heldFlare) animation.pause();
      }
      if (event.animationName !== 'deck-wave') return;
      window.waveCount++;
      const face = document.querySelector('.deck-item[data-slot=current] .deck-face').getBoundingClientRect();
      const wave = getComputedStyle(event.target);
      window.originError = Math.hypot(parseFloat(wave.left) - face.x - face.width / 2,
        parseFloat(wave.top) - face.y - face.height / 2);
      if (window.waveCount === 1) {
        window.heldWave = event.target.parentElement.getAnimations({subtree:true});
        for (const animation of window.heldWave) animation.pause();
      }
    });
  });
  await scrollToBeat(page,lowerTangent - .24);
  await page.mouse.move(Math.round(width/2), Math.round(height*.9));
  await wheelAndCheckFlow(page, Math.round(height*.1));
  await wheelAndCheckFlow(page, -Math.round(height*.04));
  await scrollToBeat(page,lowerTangent - .14 * originalDiameter / height);
  const approaching = await disc.boundingBox();
  assert.ok(approaching.x > finalDisc.x + .5, 'Disc should still be moving before the lower tangent');
  assert.notEqual(await glint(), finalReflection, 'The silver highlight should travel during entry');
  assert.equal(await page.evaluate(() => window.waveCount), 0);

  await scrollToBeat(page, lowerTangent - .10 * originalDiameter / height);
  await page.waitForFunction(() => window.waveCount === 1);
  await scrollToBeat(page,lowerTangent);
  const atTangent = await disc.boundingBox();
  assert.ok(Math.abs(atTangent.x - finalDisc.x) <= 1,
    'The disc should finish moving at the original scroll position');
  await scrollToBeat(page,0);
  await verifyWaveFrames(page);
  await wheelAndCheckFlow(page, -Math.round(height * .07));
  const retract = page.locator('.deck-item.is-retracting .deck-splinters');
  await retract.waitFor({state:'visible'});
  const widths = await retract.evaluate(shards => {
    const motion = shards.getAnimations().find(a => a.animationName === 'deck-flare-retract');
    motion.pause();
    const ratios = [.1, .5, .85].map(t => {
      motion.currentTime = t * motion.effect.getTiming().duration;
      return shards.getBoundingClientRect().width / shards.parentElement.getBoundingClientRect().width;
    });
    motion.play();
    return ratios;
  });
  assert.ok(widths[0] > widths[1] && widths[1] > widths[2] * 2, 'Shard tips should move inward relative to the stationary rim');
  await page.locator(glowingItems).waitFor({state:'detached'});
  assert.ok(await page.locator('.deck-laser').evaluate(el => getComputedStyle(el.parentElement.querySelector('.deck-flare'), '::after').content === 'none'));
  await scrollToBeat(page,0);
  assert.equal(await page.evaluate(() => window.waveCount), 1);
  await scrollToBeat(page,-1.1);
  await scrollToBeat(page,0);
  await page.locator('.deck-item.is-bursting').waitFor();
  await turn(page, 'next');
  await scrollToBeat(page,-1.1);
  await scrollToBeat(page,0);
  await page.waitForFunction(() => window.waveCount === 3);
  assert.equal(await page.locator('.deck-wave-screen').getAttribute('data-medium'), 'floppy');
  assert.equal(await page.locator('.deck-wave').evaluate(el => getComputedStyle(el).maskComposite.split(',')[0]), 'exclude');
  assert.ok(await page.evaluate(() => window.originError < 1), 'The wave should originate at the selected floppy');
  await page.locator('.deck-wave-screen').waitFor({state:'hidden'});
  await turn(page, 'prev');
  assert.equal(await page.locator(glowingItems).count(), 0);

}

async function verifyLibrary(page) {
  const media = await page.locator(carousel).locator('.deck-item').evaluateAll(links => links.map(el => ({
    href:el.getAttribute('href'), poster:el.dataset.poster, video:el.dataset.video, title:el.dataset.title,
    alt:el.dataset.alt, description:el.dataset.description,
  })));
  assert.deepEqual(media.map(m => m.href).sort(), projects.map(p => p.live_url).sort(),
    'Every disc must lead to a real project from the portfolio, with one disc per project');
  assert.equal(new Set(media.map(m => m.description)).size, media.length,
    'Every project should have its own introduction');
  for (const record of media) {
    const project = projects.find(p => p.live_url === record.href);
    assert.ok(record.title.trim());
    assert.ok(record.description?.trim(), 'Missing project introduction for ' + record.title);
    assert.equal(record.poster, project.image.poster || project.image.path);
    assert.equal(record.video, project.image.video || '');
    assert.equal(record.alt, project.image.alt);
  }
}

async function selection(page, slot) {
  return item(page, slot).evaluate(el => ({href:el.href, ...el.dataset}));
}

async function verifySelection(page, expected) {
  await page.waitForFunction(({selector, expected}) => {
    const link = document.querySelector(selector + ' .deck-item[data-slot="current"]');
    const image = document.querySelector('.deck-glass img');
    const start = document.querySelector('.deck-remote .deck-start');
    const action = expected.kind === 'playable' ? 'Start' : 'Open';
    return link?.href === expected.href && link.getAttribute('aria-current') === 'true' &&
      document.querySelector('.deck-title').textContent.trim() === expected.title &&
      document.querySelector('.deck-description')?.textContent.trim() === expected.description &&
      start?.href === expected.href && start.getAttribute('aria-label') === action + ' ' + expected.title &&
      start.textContent.trim().startsWith(action) && image.alt === expected.alt &&
      image.getAttribute('src') === expected.poster && image.complete && image.naturalWidth > 0;
  }, {selector:carousel, expected});
  assert.equal(new URL(page.url()).pathname, url.pathname, 'Selecting must stay on the preview');
  assert.equal(await page.locator('.deck-flying').count(), 0);
  const [drive, tray, description, stage, start] = await Promise.all(
    ['.deck-machine', '.deck-tray', '.deck-description', '.deck-stage', remoteStart].map(selector => page.locator(selector).boundingBox()));
  assert.ok(description && description.width > 0 && description.height > 0,
    'The selected project introduction must be visible');
  assert.ok(description.y >= Math.max(drive.y + drive.height, tray.y + tray.height) - 1,
    'The project introduction must sit below the drive and its open tray');
  assert.ok(description.y + description.height <= stage.y + stage.height + 1,
    'The stage must contain the entire project introduction');
  const separate = (a, b) => a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 ||
    a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;
  assert.ok(start && separate(start, drive) && separate(start, tray) && separate(start, description),
    'The remote control should sit clear of the drive, tray and description');
  const discs = await Promise.all(['prev','current','next'].map(slot => item(page, slot).locator('.deck-face').boundingBox()));
  for (const disc of discs) {
    assert.ok(separate(start, disc) && separate(description, disc),
      'The remote and the description must leave each visible disc available');
  }
  const video = page.locator('.deck-glass video');
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (expected.video && !reduced) {
    await page.waitForFunction(src => document.querySelector('.deck-glass video')?.getAttribute('src') === src, expected.video);
  } else if (!expected.video) {
    assert.equal(await video.getAttribute('src'), null, 'Still-image projects must release the previous video');
  }
}

async function turn(page, slot, method = 'click') {
  const hasCrystals = await page.locator(glowingItems).count() > 0;
  const link = item(page, slot);
  const expected = await selection(page, slot);
  if (method === 'keyboard') await link.press('Enter');
  else if (method === 'tap') await link.tap();
  else await link.click();
  await verifySelection(page, expected);
  if (hasCrystals) {
    await page.locator(glowingItems).waitFor({state:'detached'});
    assert.ok(await page.locator('.deck-laser').evaluate(el => getComputedStyle(el.parentElement.querySelector('.deck-flare'), '::after').content === 'none'));
    assert.ok(await page.locator('.deck-splinters').isHidden());
  }
  return expected;
}

async function settle(page) {
  await page.locator(carousel + ' .deck-rack[aria-busy="true"]').waitFor({state:'detached'});
}

async function verifyFastRotation(page) {
  const previous = await selection(page, 'current');
  const next = await selection(page, 'next');
  // Synchronous native anchor activation puts all three inputs inside one turn.
  const during = await page.locator(carousel).evaluate(el => {
    const find = slot => el.querySelector('.deck-item[data-slot="' + slot + '"]');
    const forward = find('next');
    forward.click();
    forward.click();
    const flying = document.querySelectorAll('.deck-flying').length;
    find('prev').click();
    return {flying, href:forward.href};
  });
  assert.equal(during.href, next.href);
  assert.equal(during.flying, 0, 'A repeated tap mid-turn must not extract a moving disc');
  await verifySelection(page, previous);
  await settle(page);
}

async function launch(page, trigger, destination, method = 'click') {
  const previewUrl = page.url();
  if (method === 'keyboard') await trigger.press('Enter');
  else if (method === 'tap') await trigger.tap();
  else await trigger.click();
  await page.locator('.deck-flying').waitFor({state:'attached'});
  assert.equal(await page.locator(carousel).locator('.is-extracted').count(), 1);
  if (destination === target) {
    assert.notEqual(await item(page, 'current').evaluate(el => getComputedStyle(el, '::before').boxShadow), 'none',
      'Removing the LaserGame disc should reveal its empty slot');
  }
  assert.equal(await page.locator(glowingItems + ', .deck-flying .deck-flare').count(), 0,
    'The extracted disc and its empty slot should be free of the rim effect');
  assert.equal(page.url(), previewUrl, 'Navigation must wait for insertion');
  await page.waitForFunction(() => {
    const disc = document.querySelector('.deck-flying')?.getBoundingClientRect();
    const tray = document.querySelector('.deck-tray').getBoundingClientRect();
    return disc && Math.abs(disc.x + disc.width / 2 - tray.x - tray.width / 2) < tray.width / 4 &&
      Math.abs(disc.y + disc.height / 2 - tray.y - tray.height / 2) < 36;
  });
  await page.waitForURL(destination);
}

async function runScenario(page, scenario) {
  await page.goto(url.href);
  await scrollToBeat(page, 0);
  const start = page.locator(remoteStart);
  assert.equal(await start.count(), 1, 'The console must have one external remote link');
  assert.equal(await page.locator('#projects .deck-start').count(), 1, 'The drive should not retain a duplicate Start');
  const initial = await selection(page, 'current');
  assert.equal(initial.href, target);
  await verifySelection(page, initial);
  if (scenario === 'desktop' || scenario === 'mobile') {
    await verifyBackground(page);
    await verifyWave(page);
    await scrollToBeat(page, -.05);
    await verifyLibrary(page);
    if (scenario === 'desktop') {
      // A whole revolution covers still images, video, and the external project's preview.
      for (let i = 0; i < projects.length; i++) {
        await turn(page, 'next');
        await settle(page);
      }
      await verifySelection(page, initial);
      await verifyFastRotation(page);
    }
    const method = scenario === 'mobile' ? 'tap' : 'click';
    const selected = await turn(page, scenario === 'desktop' ? 'prev' : 'next', method);
    await settle(page);
    assert.equal(await page.evaluate(() => window.waveCount), 3, 'Choosing a disc must not replay the entry wave');
    await launch(page, item(page, 'current'), selected.href, method);
    await page.goBack();
    assert.equal(await page.locator(glowingItems).count(), 0, 'Back must not restore the discarded crystals');
    await scrollToBeat(page, 0);
    await verifySelection(page, selected);
    await launch(page, start, selected.href, method);
  } else if (scenario === 'modified') {
    await scrollToBeat(page,-1.1);
    await scrollToBeat(page,0);
    await page.locator(carousel + ' .deck-item.is-lit:not(.is-bursting)').waitFor();
    await verifyHeldCrystals(page);
    const popup = page.context().waitForEvent('page');
    await start.click({modifiers:[process.platform === 'darwin' ? 'Meta' : 'Control']});
    await (await popup).waitForURL(target);
    assert.equal(page.url(), url.href);
    assert.equal(await page.locator(glowingItems).count(), 0, 'Opening a disc in a new tab should clear LaserGame');
  } else if (scenario === 'reduced') {
    await scrollToBeat(page, -1.1);
    await scrollToBeat(page, 0);
    assert.equal(await page.evaluate(() => document.getAnimations().some(a => a.animationName === 'deck-wave')), false,
      'Reduced-motion entrance should skip the full-screen wave');
    await verifyHeldCrystals(page);
    await turn(page, 'next', 'keyboard');
    assert.equal(await page.locator('.deck-hit').count(), 0);
    assert.ok(await page.locator('.deck-glass video').evaluate(el => el.paused));
    const reducedTarget = await selection(page, 'current');
    await item(page, 'current').press('Enter');
    await page.waitForURL(reducedTarget.href);
  } else {
    await turn(page, 'prev', 'keyboard');
    await settle(page);
    await item(page, 'current').press('ArrowDown');
    await verifySelection(page, initial);
    assert.ok(await item(page, 'current').evaluate(el => el === document.activeElement),
      'Arrow navigation must carry focus to the newly selected project');
    await settle(page);
    await scrollToBeat(page,-1.1);
    await scrollToBeat(page,0);
    await page.locator(glowingItems).waitFor({state:'attached'});
    await launch(page, start, target, 'keyboard');
  }
}

async function main() {
  const browser = await chromium.launch({ channel:'chrome' });
  try {
    for (const scenario of ['desktop', 'mobile', 'keyboard', 'modified', 'reduced']) {
      const mobile = scenario === 'mobile';
      const context = await browser.newContext({
        viewport:mobile ? {width:390,height:844} : {width:1440,height:900},
        hasTouch:mobile, isMobile:mobile,
        reducedMotion:scenario === 'reduced' ? 'reduce' : 'no-preference',
      });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(7000);
        page.on('pageerror', error => console.error('Browser error:', error.message));
        await runScenario(page, scenario);
        console.log('PASS', scenario);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
