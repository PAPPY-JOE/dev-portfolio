/* eslint-env node */
/* eslint-disable @typescript-eslint/no-var-requires -- matches the repository’s existing TypeScript test harness */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { projectProgress, contactProgress, meltPaths } = require('../src/components/scroll-scene-geometry.ts');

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
