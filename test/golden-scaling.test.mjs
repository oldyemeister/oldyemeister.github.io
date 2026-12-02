import test from 'node:test';
import assert from 'node:assert/strict';
import { goldenPreview } from '../templates/golden/render.mjs';

test('only the active Golden renderer opts the document into root scaling', () => {
  const source = '<!doctype html><html lang="en"><head></head><body class="page-test"><h1>Title</h1></body></html>';
  const scaled = goldenPreview(source, '', true, { hud: {} });
  assert.match(scaled, /<html lang="en" class="golden-root">/);
  assert.match(scaled, /desktop-scaling\.css/);
  const rollback = goldenPreview(source, '', false, { hud: {} });
  assert.doesNotMatch(rollback, /golden-root|desktop-scaling\.css/);
  assert.match(rollback, /<html lang="en">/);
});
