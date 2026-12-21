const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const root = read('public/index.html');
const modern = read('public/new/index.html');
const edge = read('public/edge-light.css');
const css = read('public/new/liquid-glass.css');
const login = read('public/login-cinematic.css');
const js = read('public/new/new.js');

test('cinematic login keeps authentication controls and responsive local artwork', () => {
  for (const id of ['login-form','login-description','oidc-login','oidc-login-button','popup-login-status','interface-choice','local-login-toggle','local-login-fields','login-username','login-password','local-login-button','local-login-note']) assert.ok(root.includes('id="'+id+'"'), id);
  assert.match(root, /class="login-card mh-edge-light"/);
  assert.match(root, /<source media="\(max-width: 860px\)" srcset="\/branding\/media-studio-mobile.webp"/);
  assert.match(root, /src="\/branding\/media-studio-desktop.webp"/);
  assert.match(login, /@media \(max-width: 860px\)/);
  assert.ok(!root.includes('liquid-glass.css'));
});
test('mobile dock and login share a noninteractive reduced-motion-safe edge effect', () => {
  assert.match(modern, /id="mobile-navigation" class="mobile-navigation mh-edge-light"/);
  assert.match(edge, /animation: mh-edge-orbit 6s linear infinite/);
  assert.match(edge, /pointer-events: none/);
  assert.match(edge, /mask-composite: exclude/);
  assert.match(edge, /prefers-reduced-motion: reduce[\s\S]*animation: none/);
  assert.match(css, /grid-auto-columns: minmax\(0, 1fr\)/);
  assert.match(css, /bottom: max\(8px, env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /padding: 18px 12px calc\(112px \+ env\(safe-area-inset-bottom\)\)/);
  assert.ok(css.includes('backdrop-filter: blur(6px)'));
});
test('work format icons resolve to real existing light and dark assets', () => {
  const snippet = js.slice(js.indexOf('  function workCardIcon('), js.indexOf('  function card('));
  const pick = vm.runInNewContext(snippet+'\nworkCardIcon');
  for (const [type,expected] of Object.entries({REELS:'video',LONG_VIDEO:'video',SOCIAL_POST:'image',CAROUSEL:'image',BANNER:'image',ARTICLE:'file',WHATSAPP:'discussion',STORY:'media',UNKNOWN:'contents'})) {
    assert.equal(pick(type),expected);
    for (const variant of ['svg','svg-dark']) assert.ok(fs.existsSync(path.resolve(__dirname,'../public/new/icons',variant,expected+'.svg')));
  }
  assert.match(js, /data-content-id/);
  assert.match(js, /escapeHtml\(preciseStatus\)/);
  assert.match(js, /escapeHtml\(channels\)/);
});
test('the New theme uses dark by default but preserves the saved selection', () => {
  const snippet = js.slice(js.indexOf('  applySavedTheme = function'), js.indexOf('  const main ='));
  for (const [saved,expected] of [[null,true],['dark',true],['light',false]]) {
    let dark;
    vm.runInNewContext('let applySavedTheme;'+snippet+'applySavedTheme();',{
      localStorage:{getItem:()=>saved},
      document:{body:{classList:{toggle:(name,value)=>{assert.equal(name,'dark');dark=value;}}}}
    });
    assert.equal(dark, expected);
  }
});

test('login artwork has feathered edges, native ratio and motion on both viewport sizes', () => {
  assert.match(root, /href="\/login-cinematic\.css\?v=10"/);
  assert.match(root, /class="login-art" aria-hidden="true"/);
  assert.match(root, /class="login-art-picture"/);
  assert.match(login, /mask-image: radial-gradient\(ellipse 50% 50%[^;]*transparent 100%\)/);
  assert.match(login, /animation: mh-login-studio-float 6\.8s ease-in-out infinite/);
  assert.match(login, /animation: mh-login-studio-glow 4\.8s ease-in-out infinite/);
  assert.match(login, /animation: mh-login-brand-float 4\.5s ease-in-out infinite/);
  assert.match(login, /animation: mh-login-brand-shine 5\.4s ease-in-out infinite/);
  assert.match(login, /aspect-ratio: 4 \/ 3/);
  assert.match(login, /--login-art-height: clamp\(166px, 27svh, 236px\)/);
  assert.doesNotMatch(login, /object-fit: cover/);
  assert.match(login, /prefers-reduced-motion: reduce[\s\S]*\.login-art-picture img,[\s\S]*\.brand-mark::after \{ animation: none; \}/);
});
