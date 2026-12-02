import test from 'node:test';
import assert from 'node:assert/strict';
import { educationExitMotion as motion } from '../assets/js/education-exit.js';

const desktop = { educationHeight: 1216, viewportHeight: 900, contentClearance: 387 };
test('Education exits slower while Skills stays on its natural scroll path', () => {
  const start = motion({ ...desktop, incomingTop: 900 });
  const middle = motion({ ...desktop, incomingTop: 450 });
  const end = motion({ ...desktop, incomingTop: 0 });
  assert.equal(start.offset, 0);
  assert.equal(middle.progress, .5);
  assert.ok(Math.abs(end.offset - 194.56) < 1e-8);
  assert.equal(middle.offset, end.offset / 2);
  const delta = motion({ ...desktop, incomingTop: 400 }).offset - motion({ ...desktop, incomingTop: 600 }).offset;
  assert.ok(delta > 40 && delta < 45, 'about 157px outgoing movement per 200px scroll');
});
test('mobile travel uses its real section height and smaller multiplier', () => {
  const end = motion({ educationHeight: 949, viewportHeight: 844, contentClearance: 192, mobile: true, incomingTop: 0 });
  assert.equal(end.offset, 63.3);
});
test('travel protects copy and short or very tall section geometry', () => {
  assert.equal(motion({ ...desktop, incomingTop: 0, contentClearance: 48 }).offset, 16);
  assert.equal(motion({ ...desktop, incomingTop: 0, contentClearance: 12 }).offset, 0);
  assert.equal(motion({ ...desktop, incomingTop: 0, educationHeight: 600 }).offset, 0);
  assert.equal(motion({ ...desktop, incomingTop: 0, educationHeight: 5000 }).offset, 225);
  assert.equal(motion({ ...desktop, incomingTop: 0, viewportHeight: 400 }).offset, 100);
});
test('scroll reversal, anchor jumps and out-of-range positions are deterministic', () => {
  const positions = [1100, 900, 450, 0, -200];
  const forward = positions.map(incomingTop => motion({ ...desktop, incomingTop }));
  const backward = positions.toReversed().map(incomingTop => motion({ ...desktop, incomingTop })).reverse();
  assert.deepEqual(forward, backward);
  assert.equal(forward[0].offset, 0);
  assert.equal(forward.at(-1).offset, forward.at(-2).offset);
  assert.deepEqual(motion({ ...desktop, incomingTop: NaN }), { progress: 0, travel: 0, offset: 0 });
});
