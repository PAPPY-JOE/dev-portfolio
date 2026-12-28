/* eslint-env node */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, filename);
const { initialContent } = require('../src/data/initialContent.ts');
const { orderedProjects } = require('../src/data/portfolio.ts');
const { getWorkProfile, casePath, findPublicCase } = require('../src/data/work.ts');
const {artwork}=require('../src/data/studio.ts');
for (const image of Object.values(artwork)) assert(fs.existsSync('dist'+image), image);
const careers = fs.readFileSync('dist/careers/index.html','utf8');
assert(careers.includes('https://j22studios.com/careers'));
assert(careers.includes('future paid freelance projects'));
const founder=fs.readFileSync('dist/joseph/index.html','utf8');
assert(founder.includes('Joseph Fatoye, Founder | J22 Studios'));
assert(founder.includes('Work directly with Joseph on your brand identity and website'));
assert(!/mechatronics/i.test(founder));
assert(!/graduate/i.test(founder));
assert(founder.includes('https://j22studios.com/joseph'));
const shareImage = '/brand/joseph-j22-preview.jpg';
assert(fs.existsSync('dist' + shareImage));
for (const property of ['og:image', 'twitter:image']) {
  assert(founder.includes(property + '" content="https://j22studios.com' + shareImage + '"'));
  assert(founder.includes(property + ':alt" content="Joseph Fatoye, founder of J22 Studios'));
}
assert(!fs.readFileSync('dist/work/index.html', 'utf8').includes(shareImage));
const projects=orderedProjects(initialContent.projects);
assert.equal(new Set(projects.map(casePath)).size, projects.length);
for(const project of projects) {
  const profile=getWorkProfile(project);
  assert.equal(findPublicCase(projects,profile.slug),project);
  assert.equal(findPublicCase([{...project,published:false}],profile.slug),undefined);
  assert(profile.approach.length>0);
  const html=fs.readFileSync('dist'+casePath(project)+'/index.html','utf8');
  assert(html.includes('https://j22studios.com'+casePath(project)));
  assert(html.includes(profile.name));
}
for (const slug of ['bxpense', 'nursenaija']) {
  assert(!fs.existsSync('dist/work/' + slug));
  const archived = initialContent.projects.find(project => project.title.toLowerCase() === slug);
  assert.equal(archived.published, false);
  for (const record of [archived, { ...archived, id: 'legacy' }, { ...archived, title: 'Renamed' }]) {
    const stale = { ...record, published: true };
    assert.deepEqual(orderedProjects([...projects, stale]), projects);
    assert.equal(findPublicCase([stale], slug), undefined);
  }
}
const withheld={...projects[0],id:['anu','awotunde'].join('-'),title:'Unreleased brand',published:true};
assert.equal(findPublicCase([...projects,withheld],getWorkProfile(withheld).slug),undefined);
assert.equal(findPublicCase(projects,'missing'),undefined);
const future={...projects[0],id:'later-id',title:'New project'};
assert.equal(findPublicCase([...projects,future],getWorkProfile(future).slug),future);
console.log('PASS: published case paths, unique routes, metadata and unpublished/withheld-project protection.');

const missing = fs.readFileSync('dist/404.html', 'utf8');
assert(missing.includes('<title>404 – Page not found | J22 Studios</title>'));
assert(missing.includes('id="root"'));
assert(missing.includes('href="/work"'));
assert.match(missing, /<script[^>]+src="\/assets\//);
const redirects = fs.readFileSync('dist/_redirects', 'utf8');
assert.doesNotMatch(redirects, /^\/\*\s+\/index\.html\s+200/m);
for (const route of ['/login', '/admin']) {
  assert(redirects.split('\n').some(line => line.trim().split(/\s+/).join(' ') === route + ' /index.html 200'));
}
console.log('PASS: standalone Netlify error document and admin routes.');
