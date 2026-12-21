/* eslint-env node */
/* eslint-disable @typescript-eslint/no-var-requires -- TypeScript test harness */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020 } }).outputText,file);
const { galleryFrame, galleryLiquid, stepHeight, dwell, lastHold } = require('../src/components/showcase-geometry.ts');

for (const viewport of [620, 768, 929, 1080]) {
  const step = viewport * stepHeight;
  for (const count of [1, 2, 5, 8]) {
    for (let i=0;i<count;i++) {
      const settled = galleryFrame(-i*step-.001,viewport,count);
      assert.equal(settled.current,i);
      assert.equal(settled.next,-1);
      assert.equal(settled.active,i);
      const middle = galleryFrame(-(i+dwell*.5)*step,viewport,count);
      assert.equal(middle.next,-1);
      if(i<count-1) {
        const transition = galleryFrame(-(i+dwell+(1-dwell)*.5)*step,viewport,count);
        assert.equal(transition.current,i);
        assert.equal(transition.next,i+1);
        assert(Math.abs(transition.melt-.5)<.001);
        assert(transition.incomingScale > .82 && transition.incomingScale < 1);
      }
    }
    const end = galleryFrame(-((count-1)*step+lastHold*viewport),viewport,count);
    assert.equal(end.current,count-1);
    assert.equal(end.next,-1);
  }
}
for(let i=0;i<=100;i++) for(const path of Object.values(galleryLiquid(i/100))) assert(!/NaN|Infinity|undefined/.test(path));
assert.deepEqual(galleryLiquid(-1),galleryLiquid(0));
assert.deepEqual(galleryLiquid(2),galleryLiquid(1));
// Check the actual silhouette (all coordinates before the closing polygon).
const edgeY = p => galleryLiquid(p).clip.split(' L ')[0].match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number).filter((_,i)=>i%2===1);
assert(Math.max(...edgeY(0)) < 0, 'outgoing project starts fully visible');
assert(Math.min(...edgeY(.01)) > 0, 'incoming project starts revealing immediately');
assert(Math.max(...edgeY(.5)) > Math.min(...edgeY(.5)) + 100, 'middle retains the liquid silhouette');
assert(Math.min(...edgeY(1)) > 600, 'outgoing project has completely melted away');
for(let i=1;i<=100;i++) assert(Math.min(...edgeY(i/100)) >= Math.min(...edgeY((i-1)/100)), 'liquid baseline advances continuously');
console.log('PASS: gallery navigation, immediate direct reveal, irregular liquid silhouette and clean endpoints.');
