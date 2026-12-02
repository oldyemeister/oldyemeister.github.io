// Upgraded CRT television drive bay, slot-mounted CD/floppy trigger, and
// CRT beam power-on for the three playable Golden game pages.
(function () {
  const television = document.querySelector('.golden-tv-screen .golden-tv');
  const stage = television?.querySelector('[data-game-wrap], [data-imu-scene]');
  const hardware = television?.querySelector('.tv-frame-hardware');
  const feet = television?.querySelector('.tv-frame-feet');
  if (!television || !stage || !feet || television.querySelector('.tv-drive-bay')) return;

  const isImu = stage.matches('[data-imu-scene]');
  const isDonkey = Boolean(stage.querySelector('[data-donkey-kong-canvas]'));
  const medium = isImu || isDonkey ? 'floppy' : 'cd';
  const label = isImu ? 'IMU Sandbox' : isDonkey ? 'Donkey Kong' : 'LaserGame';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  if (hardware) {
    // Replace the 7 stepped bars with 12 vertically aligned parallel speaker slots.
    const grilleGroup = hardware.querySelector('.tv-frame-grille g');
    if (grilleGroup) {
      grilleGroup.innerHTML = Array.from({ length: 12 }, (_, index) =>
        `<rect x="8" y="${8 + index * 16}" width="114" height="7.5" rx="3.75"/>`
      ).join('');
    }
    if (!hardware.querySelector('.tv-power-led')) {
      const led = document.createElement('span');
      led.className = 'tv-power-led';
      led.setAttribute('aria-hidden', 'true');
      hardware.append(led);
    }
  }

  television.dataset.bootState = 'idle';

  const bay = document.createElement('div');
  bay.className = 'tv-drive-bay';
  bay.innerHTML = `
    <div class="tv-drive-indicator" aria-hidden="true">
      <span class="tv-drive-lamp"></span>
    </div>
    <div class="tv-drive-deck">
      <div class="tv-drive-tray" aria-hidden="true"></div>
      <div class="tv-drive-mouth">
        <button class="tv-media-eject" type="button" data-medium="${medium}" aria-label="Insert ${label} and start">
          <span class="tv-media-face" aria-hidden="true"><span class="tv-media-label">${label}</span></span>
        </button>
      </div>
    </div>
    <span class="tv-drive-cue" aria-hidden="true">Insert ▶</span>`;
  feet.before(bay);

  const beam = document.createElement('div');
  beam.className = 'tv-crt-power-beam';
  beam.setAttribute('aria-hidden', 'true');
  stage.append(beam);

  const ejectButton = bay.querySelector('.tv-media-eject');
  let activeAnimations = [];

  ejectButton.addEventListener('click', () => {
    const startButton = stage.querySelector('.golden-game-start .game-start-button');
    if (startButton && !startButton.disabled) startButton.click();
  });

  window.goldenTvDiscBootReset = (tv = television) => {
    activeAnimations.forEach(animation => animation.cancel());
    activeAnimations = [];
    tv.dataset.bootState = 'idle';
    ejectButton.disabled = false;
    ejectButton.hidden = false;
  };

  window.goldenTvDiscBoot = async (tv = television) => {
    activeAnimations.forEach(animation => animation.cancel());
    activeAnimations = [];
    tv.dataset.bootState = 'booting';
    ejectButton.disabled = true;

    if (reduced.matches || !Element.prototype.animate) {
      ejectButton.hidden = true;
      tv.dataset.bootState = 'running';
      return;
    }

    const insertAnim = ejectButton.animate([
      { transform: 'translate(-50%, 0) rotate(-1.5deg)', opacity: 1 },
      { transform: 'translate(-50%, 5px) rotate(0deg)', opacity: 1, offset: 0.2 },
      { transform: 'translate(-50%, -115%) rotate(0deg)', opacity: 0.9 },
    ], { duration: 360, easing: 'cubic-bezier(.32, 0, .22, 1)', fill: 'forwards' });
    activeAnimations.push(insertAnim);

    await insertAnim.finished.catch(() => {});
    ejectButton.hidden = true;

    const beamAnim = beam.animate([
      { opacity: 0.9, transform: 'scale(0.12, 0.025)' },
      { opacity: 0.95, transform: 'scale(1, 0.04)', offset: 0.35 },
      { opacity: 0.45, transform: 'scale(1, 1)', offset: 0.72 },
      { opacity: 0, transform: 'scale(1, 1)' },
    ], { duration: 340, easing: 'cubic-bezier(.22, .8, .25, 1)', fill: 'forwards' });
    activeAnimations.push(beamAnim);

    await beamAnim.finished.catch(() => {});
    tv.dataset.bootState = 'running';
  };
}());
