/* eslint-env node */
/* eslint-disable @typescript-eslint/no-var-requires -- matches the repository’s existing TypeScript test harness */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { archFrame, projectProgress, contactProgress, meltPaths } = require('../src/components/scroll-scene-geometry.ts');

for (const [width, height, x, y, artWidth] of [
  [1440, 900, 823, 125, 538], [390, 844, 30, 395, 340], [844, 390, 480, -38, 334],
]) {
  const at = (p) => archFrame(p, { x, y, width: artWidth }, { width, height });
  const close = (a, b) => assert(Math.abs(a - b) < .001);
  const rest = at(0);
  assert.deepEqual(at(-1), rest);
  assert.equal(rest.width, artWidth);
  close(rest.x, 0);
  close(rest.y, 0);
  assert.equal(at(.26).copy, 1);
  assert.equal(at(.26).seal, 0);
  const middle = at(.48);
  close(x + middle.x + middle.width / 2, width / 2);
  close(y + middle.y + middle.height / 2, height / 2);
  assert.equal(middle.corners, 0);
  assert.equal(middle.controls, 1);
  assert.equal(at(.55).seal, 1);
  let prev = rest;
  for (let i = 1; i <= 100; i++) {
    const current = at(i / 100);
    assert(current.width >= prev.width && current.width <= width);
    assert(current.corners >= prev.corners && current.corners <= 1);
    prev = current;
  }
  const full = at(1);
  close(x + full.x, 0);
  close(y + full.y, 0);
  close(full.width, width);
  close(full.height, height);
  assert.equal(full.corners, 1);
  assert.deepEqual(at(1.2), full);
  assert.deepEqual(at(.48), middle);
}
console.log('PASS: the arch centres, fills the viewport and reverses across screen shapes.');

for (const [viewport, height] of [[900,390],[600,290],[844,250],[400,215]]) {
  const middle = (viewport-height)/2;
  assert.equal(projectProgress(viewport+height,height,viewport).enter, 0);
  assert.equal(projectProgress(middle,height,viewport).enter, 1);
  assert.equal(projectProgress(middle,height,viewport).melt, 0);
  assert.equal(projectProgress(viewport,height,viewport).melt, 0);
  assert.equal(projectProgress(-height,height,viewport).melt, 1);
  assert.equal(contactProgress(viewport,viewport), 0);
  assert.equal(contactProgress(viewport*.25,viewport), 1);
  let previous = {enter:0,melt:0};
  for(let top=viewport+height; top>=-height; top-=5) {
    const current=projectProgress(top,height,viewport);
    assert(current.enter>=previous.enter && current.melt>=previous.melt);
    previous=current;
  }
}
for (let i=0;i<=100;i++) {
  const paths=meltPaths(i/100);
  for (const d of Object.values(paths)) assert(!/NaN|Infinity|undefined/.test(d));
  assert(paths.clip.endsWith('L 1000 720 H 0 Z'));
  assert(paths.ribbon.endsWith(' Z'));
}
assert.deepEqual(meltPaths(-1),meltPaths(0));
assert.deepEqual(meltPaths(2),meltPaths(1));
assert.notEqual(meltPaths(.25).clip,meltPaths(.75).clip);
console.log('PASS: project and contact motion progress is bounded, reversible and monotonic; melt paths remain finite throughout the scroll range.');
