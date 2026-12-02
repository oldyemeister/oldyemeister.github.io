import { SCROLL_ANIMATION as settings } from './scroll-animation-config.js';

const vh = (value, viewport) => value * viewport / 100;

export function aboutScrollProgress(top, height, viewport, anchorToBottom = false) {
  const start = viewport - Math.min(height, viewport) * settings.about.circlesStartFraction;
  const progress = Math.max(0, Math.min(1, (start - top) / Math.max(1, vh(settings.about.circlesTravelVh, viewport))));
  const artTop = top + (anchorToBottom ? Math.max(0, height - viewport) : 0);
  const artProgress = Math.max(0, Math.min(1, (start - artTop) / Math.max(1, vh(settings.about.circlesTravelVh, viewport))));
  return { progress: artProgress, text: Math.min(1, progress / settings.about.textCompleteAt) };
}

// Inner ring is 840 - 700 = 140 units thick; outer thickness is 1.2 × 140 = 168.
// Keep its inner edge at 864 SVG units and grow thickness with the reveal.
export function aboutOuterRing(progress) {
  const p = Math.max(0, Math.min(1, progress));
  const width = 16 + (168 - 16) * p ** 1.8;
  return { width, radius: 864 + width / 2 };
}

// Right-edge stripes rise while the ring grows, finishing before the shockwave.
export function aboutStripesProgress(progress) {
  const { startAt, completeAt } = settings.stripes;
  const p = Math.max(0, Math.min(1, (progress - startAt) / Math.max(.0001, completeAt - startAt)));
  return 1 - (1 - p) ** 3;
}

// The settings file controls entrance offsets and scroll travel.
export function aboutRibbonProgress(bottom, viewport, height) {
  const start = aboutRibbonStart(viewport, height);
  const p = Math.max(0, Math.min(1, (start - bottom) / Math.max(1, vh(settings.about.barsTravelVh, viewport))));
  return 1 - (1 - p) ** 3;
}

function aboutRibbonStart(viewport, height) {
  const originalStart = Math.min(height, viewport) + viewport * .94 - Math.min(height, viewport) * .5;
  return (originalStart + viewport * .95) / 2 - vh(settings.about.barsDelayVh, viewport) - settings.about.barsDelayPx;
}

// Education overlaps the settling About fan; pills trail its horizontal bars.
export function educationDecorProgress(top, aboutBottom, aboutHeight, viewport) {
  const afterAbout = aboutRibbonStart(viewport, aboutHeight) - vh(settings.education.afterAboutBarsStartVh, viewport) - aboutBottom;
  const distance = Math.min(vh(settings.education.enterAtVh, viewport) - top, afterAbout)
    - vh(settings.education.barsDelayVh, viewport) - settings.education.barsDelayPx;
  const ease = (distance, travelVh) => {
    const p = Math.max(0, Math.min(1, distance / Math.max(1, vh(travelVh, viewport))));
    return 1 - (1 - p) ** 3;
  };
  return {
    bars: ease(distance, settings.education.barsTravelVh),
    pills: ease(distance - vh(settings.education.pillsDelayVh, viewport), settings.education.pillsTravelVh),
  };
}

// Work in an isotropic SVG coordinate system so .4 degrees stays .4 degrees
// on both narrow phones and tall desktop sections. Overlap grows with height.
export function stripeFanGeometry(widths, height, step, kick, overlap = 8) {
  const total = widths.reduce((sum, width) => sum + width, 0);
  const radians = step * Math.PI / 180;
  const seam = overlap + height * Math.tan(Math.abs(radians));
  let edge = 0;
  return widths.map((width, index) => {
    edge += width;
    const angle = (index - (widths.length - 1) / 2) * step;
    const cosine = Math.cos(angle * Math.PI / 180);
    const extra = kick / cosine;
    // Rightmost band covers the outer edge even as the preceding bars kick.
    const paintedWidth = width + seam + (index === widths.length - 1 ? extra : 0);
    const right = edge + (index === widths.length - 1 ? extra : 0);
    return { x: right - paintedWidth, width: paintedWidth, right, angle,
      scaleX: 1 + extra / paintedWidth, center: edge - width / 2, total };
  });
}

// SVG widths are user units; convert the configured CSS-pixel expansion once
// during layout. A right-anchored expansion only adds coverage, never gaps.
export function stripeKickGeometry(widths, svgWidth, kickPx, viewBoxWidth = 288) {
  if (!(svgWidth > 0)) return [];
  const extra = Math.max(0, kickPx) * viewBoxWidth / svgWidth;
  return widths.map((baseWidth, index) => {
    const width = baseWidth + (index === widths.length - 1 ? extra : 0);
    return { width, scaleX: 1 + extra / width };
  });
}

// Invert the existing shockwave's scale keyframes and cubic-bezier easing.
// The band is reached before the fade-out, at or before the .65 scale keyframe.
export function shockwaveArrivalDelay(distance, radius, duration) {
  const scale = Math.max(0, Math.min(.65, distance / radius));
  const progress = scale <= .24 ? scale / .24 * .2 : .2 + (scale - .24) / .41 * .35;
  const bezier = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  let low = 0, high = 1;
  for (let i = 0; i < 32; i++) {
    const mid = (low + high) / 2;
    if (bezier(mid, .7, 1) < progress) low = mid;
    else high = mid;
  }
  return bezier((low + high) / 2, .22, .36) * duration;
}
