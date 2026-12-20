const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

const css = read('public/new/polish.css');
test('polish is an external New-only layer loaded after the existing theme and original icon assets', () => {
  const modern = read('public/new/index.html');
  const classic = read('public/index.html');
  assert.match(modern, /href="\/new\/polish\.css\?v=8"/);
  assert.ok(modern.indexOf('/new/new.css') < modern.indexOf('/new/polish.css'));
  assert.ok(modern.indexOf('/new/icons/assets.css') < modern.indexOf('/new/polish.css'));
  assert.doesNotMatch(classic, /polish\.css/);
  assert.doesNotMatch(css, /@import|url\(|<script|:root\s*\{/i);
  // Every selector in the separate cascade must be scoped, including media rules.
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const entries = [...src.matchAll(/(?:^|[{}])\s*([^{}]+?)\s*\{/g)];
  // This parser checks the stylesheet shape, not computed browser styles.
  assert.ok(entries.length > 60);
  for (const [, selector] of entries) {
    if (selector.startsWith('@media')) continue;
    for (const part of selector.split(',')) assert.match(part.trim(), /^(?:body)?\.mh-new\b/, selector);
  }
  assert.equal((src.match(/\{/g) || []).length, (src.match(/\}/g) || []).length);
});
test('polish retains accessible actions, coherent status labels and original icon variants', () => {
  const modern = read('public/new/index.html');
  const code = read('public/new/new.js');
  assert.match(modern, /id="logout-button"[^>]+aria-label="Keluar"/);
  assert.match(modern, /data-mh-icon="logout"/);
  assert.match(code, /<h2>Pekerjaan Saya<\/h2>/);
  assert.doesNotMatch(code, /<p>Halo,/);
  assert.match(code, /<h2>Daftar Konten<\/h2>/);
  assert.match(css, /\.mh-new:not\(\.dark\) \.new-status-tab\[aria-pressed=true\][\s\S]*?background-image: var\(--mh-icon-light, none\)/);
  assert.match(css, /\.mh-new\.dark \.new-state/);
  assert.match(css, /\.mh-new button:focus-visible/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /grid-auto-columns: minmax\(0, 1fr\)/);
  assert.match(css, /88px \+ env\(safe-area-inset-bottom\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.doesNotMatch(css, /\.content-calendar-event\s*\{|\.calendar-event-brand\s*\{/);
});

function rgb(hex) { return hex.slice(1).match(/../g).map(v => parseInt(v,16)); }
function light(hex) {
  const [r,g,b] = rgb(hex).map(v => { const n = v/255; return n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4; });
  return .2126*r + .7152*g + .0722*b;
}
function contrast(fg,bg) {
  const values = [light(fg),light(bg)].sort((a,b)=>b-a);
  return (values[0]+.05)/(values[1]+.05);
}
test('polish core text and accent tokens meet WCAG AA contrast for normal-sized text', () => {
  for (const selector of ['body.mh-new', 'body.mh-new.dark']) {
    const block = css.slice(css.indexOf(selector+' {')).split('}')[0];
    const token = name => block.match(new RegExp('--'+name+': (#[0-9a-f]{6});','i'))?.[1];
    for (const surface of ['surface','canvas']) {
      for (const text of ['ink','muted','mh-accent-ink']) {
        assert.ok(contrast(token(text),token(surface)) >= 4.5, selector+' '+text+' on '+surface);
      }
    }
    assert.ok(contrast(token('mh-accent-ink'),token('mh-selection')) >= 4.5);
  }
  assert.ok(contrast('#ffffff','#ad3443') >= 4.5);
  assert.ok(contrast('#ffffff','#146b4a') >= 4.5);
});
