/* eslint-env node */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
// Reuse the same initial published content and route definitions as the app.
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, filename);
const { initialContent } = require('../src/data/initialContent.ts');
const { orderedProjects } = require('../src/data/portfolio.ts');
const { getWorkProfile, casePath } = require('../src/data/work.ts');
const { siteOrigin, studioName, personalTitle, personalDescription } = require('../src/data/siteBrand.ts');

const dist = path.join(__dirname, '../dist');
const indexFile = path.join(dist, 'index.html');
const previewUrl = process.env.CONTEXT === 'deploy-preview' ? process.env.DEPLOY_PRIME_URL : undefined;
const template = fs.readFileSync(indexFile, 'utf8').replaceAll(
  siteOrigin + '/brand/jf22-social.jpg',
  (previewUrl || siteOrigin) + '/brand/jf22-social.jpg'
);
if (previewUrl) fs.writeFileSync(indexFile, template);
const escapeHtml = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
function writePage(route, title, description, personal = false) {
  const fullTitle = escapeHtml(personal ? personalTitle : title + ' | ' + studioName);
  const desc = escapeHtml(description);
  const canonical = siteOrigin + route;
  let content = template
    .replace(/<title>[^<]*<\/title>/, '<title>' + fullTitle + '</title>')
    .replace(/(<meta name="description" content=")[^"]*(")/, '$1' + desc + '$2')
    .replace(/(<link rel="canonical" href=")[^"]*(")/, '$1' + canonical + '$2')
    .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + fullTitle + '$2')
    .replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + desc + '$2')
    .replace(/(<meta property="og:url" content=")[^"]*(")/, '$1' + canonical + '$2')
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, '$1' + fullTitle + '$2')
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, '$1' + desc + '$2');
  if (personal) {
    content = content
      .replace('property="og:site_name" content="JF22 Studios"', 'property="og:site_name" content="Joseph Fatoye"')
      .replaceAll('/brand/jf22-social.jpg', '/social-preview-v2.jpg')
      .replaceAll('JF22 Studios. Brand and web for specialist firms.', 'Joseph Fatoye, creative engineer.');
  }
  const dir = path.join(dist, route.slice(1));
  fs.mkdirSync(dir, { recursive:true });
  fs.writeFileSync(path.join(dir, 'index.html'), content);
}
writePage('/plan', 'Plan a project', 'Shape your idea into a project brief with Joseph Fatoye. Explore your goals, scope, timeline and budget.');
writePage('/work', 'Selected work', 'Explore client websites and independent projects by Joseph Fatoye, founder of JF22 Studios.');
writePage('/joseph', '', personalDescription, true);
for (const project of orderedProjects(initialContent.projects)) {
  const route=casePath(project);
  if (!/^\/work\/[a-z0-9-]+$/.test(route)) continue;
  writePage(route, getWorkProfile(project).name + ' – Case study', project.description);
}
console.log('Prepared share metadata for the published work pages.');
