/* eslint-env node */
/* eslint-disable @typescript-eslint/no-var-requires -- matches the repository’s existing TypeScript test harness */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { archProgress, projectProgress, contactProgress, meltPaths } = require('../src/components/scroll-scene-geometry.ts');

for (const [origin, height, viewport] of [[140, 600, 900], [420, 390, 844], [405, 325, 568]]) {
  const start = Math.min(origin, viewport * .45);
  const at = (fraction) => {
    const scroll = origin - start + fraction * (start + height * .16);
    return archProgress(origin - scroll, height, scroll, viewport);
  };
  const rest = { drift: 0, opening: 0, lift: 0 };
  assert.deepEqual(archProgress(origin, height, 0, viewport), rest);
  assert.deepEqual(at(-.1), rest);
  assert(at(.2).drift > 0 && at(.2).opening === 0);
  assert(at(.4).opening > 0 && at(.4).opening < 1 && at(.4).lift === 0);
  assert(at(.7).opening === 1 && at(.7).lift > 0 && at(.7).lift < 1);
  assert.equal(at(.86).lift, 1);
  assert.deepEqual(at(1.5), { drift: 1, opening: 1, lift: 1 });
}
console.log('PASS: the arch opens in stages on desktop and stacked layouts.');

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
