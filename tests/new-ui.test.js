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
  assert.match(code,/production_assistant_id/);
  assert.match(code,/classicOpenPage/);
});
