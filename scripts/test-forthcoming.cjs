/* eslint-env node */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, file);
const { initialContent } = require('../src/data/initialContent.ts');
const { refreshPortfolioContent, orderedProjects } = require('../src/data/portfolio.ts');

const released = orderedProjects(initialContent.projects);
const withheld = { ...released[0], id: ['anu', 'awotunde'].join('-'), title: 'Unreleased project', published: true };
const oldCMS = { ...initialContent, projects: [...initialContent.projects, withheld] };
assert.deepEqual(orderedProjects(oldCMS.projects), released);
assert.deepEqual(orderedProjects(refreshPortfolioContent(oldCMS).projects), released);
assert(!initialContent.projects.some(project => project.id === withheld.id));
assert(orderedProjects([...initialContent.projects, { ...released[0], id: 'other-new', title: 'Another project', published: true }]).some(project => project.id === 'other-new'));
const linked = { ...withheld, id: 'legacy-id', links: { ...withheld.links, demo: 'https://' + ['anu', 'awotunde'].join('') + '.netlify.app/' } };
assert.deepEqual(orderedProjects([...initialContent.projects, linked]), released);
console.log('PASS: the forthcoming project cannot return through legacy CMS content; released and new projects remain visible.');
