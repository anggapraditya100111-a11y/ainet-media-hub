const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const icons = require('../public/new/icons-ui.js');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const pkg = 'public/new/icons';
test('every original icon has both theme assets and CSP-safe mapping',()=>{
  const source = JSON.parse(read(pkg+'/icons.json'));
  const manifest = JSON.parse(read(pkg+'/manifest.json'));
  const assets = read(pkg+'/assets.css');
  assert.equal(source.icons.length,58);
  assert.deepEqual(manifest.icons.map(i=>i.name),source.icons.map(i=>i.name));
  for(const {name} of source.icons){
    assert.equal(icons.valid(name),name);
    for(const dir of ['svg','svg-dark']){
      const svg=read(pkg+'/'+dir+'/'+name+'.svg');
      assert.match(svg,/<svg[^>]*viewBox="0 0 24 24"/);
      assert.match(svg,/<linearGradient/);
      assert.doesNotMatch(svg,/<script|<foreignObject|\bstyle=|\bonload=/i);
      const absoluteIconURL='/new/icons/'+dir+'/'+name+'.svg';
      // var() references are resolved against new.css, not the declaration stylesheet.
      const iconRule=assets.split('\n').find(line=>line.includes('data-mh-icon="'+name+'"'));
      const theme=dir==='svg'?'light':'dark';
      assert.ok(iconRule.includes('--mh-icon-'+theme+':url("'+absoluteIconURL+'")'),iconRule);
      assert.equal(new URL(absoluteIconURL,'https://mediahub.example/new/new.css').pathname,absoluteIconURL);
    }
    assert.match(icons.html(name),/aria-hidden="true"/);
  }
  assert.notEqual(read(pkg+'/svg/work.svg'),read(pkg+'/svg-dark/work.svg'));
  assert.equal(icons.html('constructor'),'');
  assert.equal(icons.html('"><script>'),'');
  assert.doesNotMatch(icons.html('work','" onclick="evil"'),/onclick/);
  assert.equal(icons.statusName('__proto__'),'');
});
test('New only loads assets and covers navigation, workflow, file and action semantics',()=>{
  const classic=read('public/index.html'), modern=read('public/new/index.html');
  assert.doesNotMatch(classic,/icons-ui\.js|icons\/assets\.css|mh3d-icon/);
  assert.match(modern,/href="\/new\/icons\/assets\.css\?v=2"/);
  assert.ok(modern.indexOf('/new/icons-ui.js')<modern.indexOf('/new/new.js'));
  for(const [label,expected] of Object.entries({
    '＋ Tambah File':'upload','＋ Buat Konten':'add','Hapus Permanen':'trash','Unduh File Asli':'download','Simpan Footage':'save','Cari / Terapkan':'search',
    'Kirim ke Direksi':'director','Minta Revisi':'revision','Setujui sebagai Final':'approved','Simpan Jadwal':'save','Berikutnya ›':'chevron-right','‹ Sebelumnya':'chevron-left','Keluar':'logout'
  })) assert.equal(icons.actionIcon(label),expected,label);
  for(const [status,expected] of Object.entries({APPROVAL_PENDING:'director',REVISION_REQUIRED:'revision',SCHEDULED:'calendar',PUBLISHED:'published',done:'approved',failed:'error'})) assert.equal(icons.statusName(status),expected);
  for(const icon of Object.values(icons.navIcons))assert.ok(icons.valid(icon));
  assert.match(read('public/new/new.css'),/\.mh-new\.dark \.mh3d-icon/);
  assert.match(read('public/new/new.css'),/\.mh-new \.sidebar \.mh3d-icon/);
  assert.match(modern,/aria-label="Notifikasi"[\s\S]*id="notification-count"/);
});
test('renderer preserves original elements, text, controls, and dynamically added glyphs',()=>{
  // Minimal fixture for our renderer contract (not a layout/browser test).
  function Element(classes='',txt=''){
    this.nodeType=1;this.className=classes;this.dataset={};this.attrs={};this.childNodes=[];
    this.classList={
      contains:c=>this.className.split(' ').includes(c),
      add:c=>{if(!this.classList.contains(c))this.className+=' '+c},
      remove:c=>{this.className=this.className.split(' ').filter(x=>x!==c).join('')},
      [Symbol.iterator]:()=>this.className.split(' ')[Symbol.iterator]()
    };
    Object.defineProperty(this,'children',{get:()=>this.childNodes.filter(n=>n.nodeType===1)});
    this.prepend=n=>this.childNodes.unshift(n);
    this.setAttribute=(k,v)=>{this.attrs[k]=v};
    this.hasAttribute=k=>Object.hasOwn(this.attrs,k);
    this.getAttribute=k=>this.attrs[k]||null;
    this.matches=s=>s.split(',').some(c=>c[0]==='.'&&this.classList.contains(c.slice(1)));
    this.querySelectorAll=s=>this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);
    if(txt){const n={nodeType:3,nodeValue:txt,remove:()=>{this.childNodes=this.childNodes.filter(c=>c!==n)}};this.childNodes.push(n)}
  }
  const body=new Element('mh-new'), add=new Element('btn','＋ Tambah File'), bell=new Element('icon-btn','♢'), count=new Element('notification-count','7'), hidden=new Element('status approved','Final');
  bell.id='notifications-button';bell.setAttribute('aria-label','Notifikasi');bell.childNodes.push(count);
  body.childNodes.push(add,bell,hidden);
  let listenerCalls=0;add.click=()=>listenerCalls++;
  let observerCallback;
  const doc={body,createElement:()=>new Element(),defaultView:{MutationObserver:class {constructor(cb){observerCallback=cb}observe(){}}}};
  icons.install(doc);
  assert.equal(add.children[0].dataset.mhIcon,'upload');
  assert.equal(add.childNodes.find(n=>n.nodeType===3).nodeValue,'Tambah File');
  add.click();assert.equal(listenerCalls,1);
  assert.equal(bell.children[0].dataset.mhIcon,'notifications');
  assert.ok(bell.children.includes(count));
  assert.equal(bell.getAttribute('aria-label'),'Notifikasi');
  assert.equal(hidden.children[0].dataset.mhIcon,'approved');
  const close=new Element('icon-btn','×');
  body.childNodes.push(close);
  observerCallback([{target:body,addedNodes:[close]}]);
  observerCallback([{target:close,addedNodes:[close.children[0]]}]);
  assert.equal(close.children.length,1);
  assert.equal(close.children[0].dataset.mhIcon,'close');
  assert.equal(close.getAttribute('aria-label'),'Tutup');
  const other=new Element('classic'), btn=new Element('btn','＋ Tambah File');other.childNodes.push(btn);
  assert.equal(icons.install({...doc,body:other}),null);assert.equal(btn.children.length,0);
});
