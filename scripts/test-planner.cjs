/* eslint-env node */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,filename);
const {emptyBrief, validateBriefStep, briefMessage, briefSummary, plannerBudgetStates, plannerServices, plannerStages, plannerTimelines, plannerHref}=require('../src/data/planner.ts');
const {services}=require('../src/data/studio.ts');
for (const {name} of services) {
  const entry = new URL(plannerHref(name), 'https://example.com');
  assert.deepEqual(emptyBrief(entry.searchParams.get('service')).services, [name]);
}
assert.equal(plannerHref(),'/plan');
assert.equal(plannerHref('unknown'),'/plan');
const service=plannerServices[0].title;
const url=new URL(plannerHref(service),'https://example.com');
assert.deepEqual(emptyBrief(url.searchParams.get('service')).services,[service]);
assert.deepEqual(emptyBrief('Digital products').services,['Development']);
assert.deepEqual(emptyBrief('unknown').services,[]);
const brief=emptyBrief();
for(let step=0;step<4;step++)assert.ok(validateBriefStep(brief,step));
Object.assign(brief,{services:[plannerServices[0].title,plannerServices[1].title],stage:plannerStages[1],goal:'Build a brand and online shop',timeline:plannerTimelines[2],budgetState:plannerBudgetStates[0],budget:'NGN 900000',name:'Jane',email:'jane@example.com'});
for(let step=0;step<4;step++)assert.equal(validateBriefStep(brief,step),'');
assert.match(briefMessage(brief),/Brand strategy, Visual identity/);
assert.match(briefMessage(brief),/NGN 900000/);
assert.doesNotMatch(briefMessage(brief),/jane@example\.com/);
brief.budgetState=plannerBudgetStates[1];
assert.doesNotMatch(briefMessage(brief),/NGN 900000/);
assert.equal(briefSummary(brief).find(row=>row.label==='Audience / users').value,'Not provided');
assert.ok(validateBriefStep({...brief,email:'invalid'},3));
const html=fs.readFileSync('dist/plan/index.html','utf8');
assert.match(html,/<title>Plan a project \| JF22 Studios<\/title>/);
assert.match(html,/https:\/\/josephfatoye\.netlify\.app\/plan/);
console.log('Planner validation, summary, budget handling and route metadata passed.');
