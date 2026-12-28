/* eslint-env node */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
// Reuse the same initial published content and route definitions as the app.
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, filename);
const { initialContent } = require('../src/data/initialContent.ts');
const { careersDescription, founderDescription, shareCard, workDescription } = require('../src/data/studio.ts');
const { orderedProjects } = require('../src/data/portfolio.ts');
const { getWorkProfile, casePath } = require('../src/data/work.ts');

const dist = path.join(__dirname, '../dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const escapeHtml = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const origin = 'https://j22studios.com';
function renderPage(route, title, description) {
  const fullTitle = escapeHtml(title + ' | J22 Studios');
  const desc = escapeHtml(description);
  const canonical = origin + route;
  const card = shareCard(route);
  return template
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g, '$1' + origin + card.image + '$2')
    .replace(/(<meta (?:property="og:image:alt"|name="twitter:image:alt") content=")[^"]*(")/g, '$1' + escapeHtml(card.alt) + '$2')
    .replace(/<title>[^<]*<\/title>/, '<title>' + fullTitle + '</title>')
    .replace(/(<meta name="description" content=")[^"]*(")/, '$1' + desc + '$2')
    .replace(/(<link rel="canonical" href=")[^"]*(")/, '$1' + canonical + '$2')
    .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + fullTitle + '$2')
    .replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + desc + '$2')
    .replace(/(<meta property="og:url" content=")[^"]*(")/, '$1' + canonical + '$2')
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, '$1' + fullTitle + '$2')
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, '$1' + desc + '$2');
}
function writePage(route, title, description) {
  const content = renderPage(route, title, description);
  const dir = path.join(dist, route.slice(1));
  fs.mkdirSync(dir, { recursive:true });
  fs.writeFileSync(path.join(dir, 'index.html'), content);
}
// Netlify serves this document at the original missing URL with HTTP status 404.
const missing = renderPage('/404', '404 – Page not found', 'Return to J22 Studios or explore our work.')
  .replace(/<noscript>.*?<\/noscript>/, '<noscript>404 – Page not found. <a href="/">Back home</a> or <a href="/work">explore our work</a>.</noscript>');
fs.writeFileSync(path.join(dist, '404.html'), missing);
writePage('/careers', 'Freelance with J22', careersDescription);
writePage('/joseph', 'Joseph Fatoye, Founder', founderDescription);
writePage('/plan', 'Plan a project', 'Shape your idea into a project brief with Joseph Fatoye. Explore your goals, scope, timeline and budget.');
writePage('/work', 'Selected work', workDescription);
for (const project of orderedProjects(initialContent.projects)) {
  const route=casePath(project);
  if (!/^\/work\/[a-z0-9-]+$/.test(route)) continue;
  writePage(route, getWorkProfile(project).name + ' – Case study', project.description);
}
console.log('Prepared share metadata for the published work pages.');
