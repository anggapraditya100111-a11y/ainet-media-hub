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

test('New shared schedule fills date/time without changing channel or uploader selection',()=>{
 const code=read('public/new/new.js');
 const start=code.indexOf('  function applySharedScheduleTime(');
 const end=code.indexOf('  function enhanceScheduleForm(',start);
 assert.ok(start>=0&&end>start);
 const apply=vm.runInNewContext(code.slice(start,end)+'; applySharedScheduleTime');
 const rows=[{value:'2026-12-04T12:00'},{value:'2026-12-05T12:00'}];
 const channels=[{checked:true},{checked:false}];
 const uploaders=[{value:'user-a'},{value:'user-b'}];
 const form={querySelectorAll(selector){assert.equal(selector,'.platform-plan [data-plan-time]');return rows;}};
 assert.equal(apply(form,''),0);
 assert.equal(rows[0].value,'2026-12-04T12:00');
 assert.equal(apply(form,'2026-12-06T19:30'),2);
 assert.deepEqual(rows.map(r=>r.value),['2026-12-06T19:30','2026-12-06T19:30']);
 rows[1].value='2026-12-06T20:00';
 assert.equal(rows[0].value,'2026-12-06T19:30');
 assert.deepEqual(channels.map(r=>r.checked),[true,false]);
 assert.deepEqual(uploaders.map(r=>r.value),['user-a','user-b']);
 assert.match(code,/enhanceScheduleForm\(\);/);
 assert.match(code,/data-apply-shared-time/);
 assert.match(read('public/app.js'),/scheduledAt: row\.querySelector\('\[data-plan-time\]'\)\.value/);
});

test('New brand labels have CSP-safe colors and readable master fallback',()=>{
 const code=read('public/new/new.js'),css=read('public/new/new.css');
 const start=code.indexOf('  function brandDisplay(');
 const end=code.indexOf('  function newBrandChip(',start);
 assert.ok(start>=0&&end>start);
 const display=vm.runInNewContext(code.slice(start,end)+';brandDisplay');
 assert.equal(display({brand_code:'IMAS',brand_name:'IMAS'}).label,'IMAS');
 assert.equal(display({brand_code:'IMAS'}).tone,'imas');
 assert.equal(display({brand_id:'brand-ainet'},[{id:'brand-ainet',code:'AINET',name:'AINET'}]).label,'AINET');
 assert.equal(display({brand_name:'Other'}).tone,'other');
 assert.equal(display({}).label,'—');
 assert.match(code,/decorateBrandTable\(data\.items\)/);
 assert.match(code,/chip\.removeAttribute\('style'\)/);
 assert.match(code,/chip\.textContent=brand\.label/);
 assert.match(css,/\.mh-new \.brand-chip\{background-color:#475569;color:#fff/);
 assert.match(css,/data-brand-tone="imas"\]\{background-color:#b45309;color:#fff/);
 assert.match(read('src/server.js'),/styleSrc: \["'self'"\]/);
});

test('New raw footage queue accumulates selections and retries only unfinished confirmed failures',async()=>{
 const code=read('public/new/new.js');
 const start=code.indexOf('  function appendFootageFiles(');
 const end=code.indexOf('  showRawFootageForm=function()',start);
 assert.ok(start>=0&&end>start);
 const {appendFootageFiles,uploadFootageQueue}=vm.runInNewContext(code.slice(start,end)+';({appendFootageFiles,uploadFootageQueue})');
 const a={name:'a.jpg',size:10,lastModified:1},b={name:'b.mp4',size:20,lastModified:2},c={name:'c.jpg',size:30,lastModified:3};
 const queue=[];
 assert.equal(appendFootageFiles(queue,[a]),1);
 assert.equal(appendFootageFiles(queue,[a,b,c]),2);
 assert.equal(queue.length,3);
 const calls=[];
 await uploadFootageQueue(queue,async file=>{calls.push(file.name);if(file===b)throw Object.assign(new Error('invalid'),{status:400});return {code:'OK'}},()=>{});
 assert.deepEqual(queue.map(row=>row.status),['done','failed','pending']);
 await uploadFootageQueue(queue,async file=>{calls.push(file.name);if(file===c)throw new Error('network');return {code:'OK'}},()=>{});
 assert.deepEqual(queue.map(row=>row.status),['done','done','uncertain']);
 await uploadFootageQueue(queue,async file=>{calls.push(file.name);return {}},()=>{});
 assert.deepEqual(calls,['a.jpg','b.mp4','b.mp4','c.jpg']);
 assert.match(code,/body\.append\('file',file\)/);
 assert.match(code,/api\('\/api\/raw-footage'/);
 assert.match(code,/data-add-footage/);
 assert.match(read('src/server.js'),/rawFootageUpload\.single\('file'\)/);
});
