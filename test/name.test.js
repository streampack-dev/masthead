import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Imported inside each test, so the file still loads while the module doesn't exist.
const load = () => import('../src/name.js');
const cases = JSON.parse(readFileSync(new URL('./name-cases.json', import.meta.url), 'utf8'));

describe("the name's area", () => {
  it('is an ellipse at the centre', async () => {
    const { nameArea } = await load();
    assert.deepEqual(nameArea(1200, 320), { cx: 600, cy: 160, rx: 324, ry: 96 });
    assert.deepEqual(nameArea(1200, 320, 0.5), { cx: 600, cy: 160, rx: 162, ry: 48 });
  });

  for (const c of cases.behind) {
    it(`point: ${c.why}`, async () => {
      const { behindName } = await load();
      assert.equal(behindName(c.x, c.y, 1200, 320, c.scale), c.behind);
    });
  }

  for (const c of cases.box) {
    it(`box: ${c.why}`, async () => {
      const { meetsName } = await load();
      assert.equal(meetsName(...c.box, 1200, 320, c.scale), c.meets);
    });
  }
});
