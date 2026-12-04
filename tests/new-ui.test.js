const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
test('New uses the existing Classic API/runtime and same-origin routes',()=>{
  const html=read('public/new/index.html');
  assert.match(html,/src="\/app\.js/);
  assert.match(html,/src="\/new\/new\.js/);
  assert.match(html,/href="\/new\/new\.css/);
  assert.match(read('public/index.html'),/data-interface="classic"/);
  assert.match(read('public/index.html'),/data-interface="new"/);
  assert.match(read('src/server.js'),/\['OIDC', 'ACCESS'\]\.includes\(req\.user\.authSource\)/);
  new vm.Script(read('public/new/new.js'));
  new vm.Script(read('public/interface-choice.js'));
});
test('New preserves production, review and upload action handlers',()=>{
  const code=read('public/new/new.js');
  assert.match(code,/showVendorTaskForm/);
  assert.match(code,/showSimpleContentForm/);
  assert.match(code,/classicDetail/);
  assert.match(code,/hasAssistantDelegation/);
  assert.match(read('src/new-work.js'),/production_assistant_id/);
  assert.match(code,/classicOpenPage/);
});

test('New uses backend work tabs and paginated Classic-style content list',()=>{
 const code=read('public/new/new.js');
 assert.match(code,/\/api\/new\/work/);
 assert.match(code,/contentTable\(data\.items/);
 assert.match(code,/mobileRows/);
 assert.match(code,/data-content-tab/);
 assert.match(code,/data-work-tab/);
 assert.match(code,/brandAsc/);
 const {workTabs,workCategory}=require('../src/new-work');
 const assistant={id:'a',role:'ASSISTANT_COORDINATOR'};
 const delegated=new Set(['c']);
 assert.equal(workTabs(assistant).some(([key])=>key==='review'),false);
 assert.equal(workTabs(assistant,delegated).some(([key])=>key==='review'),true);
 assert.equal(workCategory(assistant,{status:'IN_PRODUCTION',production_assistant_id:'a'}),'production');
 assert.equal(workCategory(assistant,{status:'SCHEDULED',pendingUploadsForMe:0}),null);
 assert.equal(workCategory(assistant,{status:'SCHEDULED',pendingUploadsForMe:1}),'publication');
 assert.equal(workCategory(assistant,{status:'DRAFT_SUBMITTED',production_mode:'VENDOR',coordinator_id:'c',created_by:'v'},delegated),'review');
 assert.equal(workCategory({id:'m',role:'MANAGEMENT'},{status:'APPROVAL_PENDING',approver_id:'other'}),null);
});

test('New review choice styling preserves original review controls and handler',()=>{
 const code=read('public/new/new.js'),css=read('public/new/new.css'),classic=read('public/app.js');
 assert.match(code,/function enhanceReviewForm\(/);
 assert.match(code,/classicModal\(title,body,eyebrow\);\s*enhanceReviewForm\(\)/);
 for(const decision of ['APPROVED','DIRECTOR','REVISION']) {
   assert.ok(code.includes(decision+':{icon:'));
   assert.ok(classic.includes('name="decision" value="'+decision+'"'));
 }
 assert.match(code,/input\[type="radio"\]\[name="decision"\]/);
 assert.match(css,/\.mh-new \.new-review-choice/);
 assert.match(css,/grid-template-columns:38px minmax\(0,1fr\) 20px/);
 assert.match(css,/\.mh-new \.check input\[type="radio"\]/);
 assert.match(css,/\.mh-new \.modal-body \.form-actions/);
 assert.match(classic,/coordinator-decision/);
});
