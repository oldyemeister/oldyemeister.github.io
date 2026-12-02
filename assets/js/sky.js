// Keep the seven-row profile on the device grid after the SVG is scaled.
export function skyTextureGeometry(viewport, scale, dpr = 1, origin = 0) {
  const ratio = Math.max(1, dpr);
  const target = Math.max(viewport < 900 ? 3.5 : 0, viewport * 7 / 1920);
  const pixels = Math.max(1, Math.round(target * ratio));
  const unit = 1 / (ratio * scale);
  return {
    period: pixels * unit,
    rows: Array.from({ length: 6 }, (_, i) => Math.round((i + 1) * pixels / 7) * unit),
    offset: (Math.round(origin * ratio) / ratio - origin) / scale,
  };
}

// Each scrolling SVG clips the same viewport-anchored cloud field; individual clouds drift horizontally.
// Cancel its parent's screen transform without moving the yellow/CRT artwork.
export function pinSkyToViewport(nodes) {
  const fields = [...nodes];
  const lastTransforms = new Array(fields.length);
  let frame = 0;
  function paint() {
    frame = 0;
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const scale = Math.max(viewW / 1000, viewH / 700);
    const x = (viewW - 1000 * scale) / 2;
    const y = (viewH - 700 * scale) / 2;
    const projection = new DOMMatrix([scale, 0, 0, scale, x, y]);
    // Batch visibility reads before SVG matrix queries and transform writes.
    const boxes = fields.map(field => (field.ownerSVGElement || field.parentElement)?.getBoundingClientRect?.());
    const transforms = fields.map((field, index) => {
      const box = boxes[index];
      if (box && box.height > 0 && (box.top > viewH + 200 || box.bottom < -200)) return null;
      const parent = field.parentElement.getScreenCTM();
      return parent ? new DOMMatrix([parent.a, parent.b, parent.c, parent.d, parent.e, parent.f])
        .inverse().multiply(projection) : null;
    });
    fields.forEach((field, index) => {
      const matrix = transforms[index];
      if (!matrix) return;
      const value = `matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e} ${matrix.f})`;
      if (lastTransforms[index] === value) return;
      lastTransforms[index] = value;
      field.setAttribute('transform', value);
    });
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
  // Also active under reduced motion: compensating scroll keeps the sky still.
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  document.fonts?.ready.then(schedule);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
  fields.forEach(field => observer?.observe(field.ownerSVGElement));
  paint();
}
