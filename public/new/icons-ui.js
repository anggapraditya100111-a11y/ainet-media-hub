/* New-only icon rendering. No inline styles, libraries, or changes to Classic handlers. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.MediaHubIcons = api;
    api.install(root.document);
  }
})(globalThis, function () {
  'use strict';
  const names = new Set('work contents calendar media account notifications upload approved library footage settings users vendor report audit backup history trash review director revision published cancelled production request progress clock unread add search edit save download close chevron-right chevron-left arrow-right arrow-left menu theme logout switch-view link copy refresh filter fullscreen info image video audio pdf file folder discussion play lock error'.split(' '));
  const fileGlyphs = { '▧':'image', '▶':'video', '▷':'video', '♫':'audio', PDF:'pdf', '⇩':'file', '◇':'folder', 'A':'file', '▤':'contents', '▦':'calendar', '♙':'users' };
  const metricGlyphs = { '⌂':'work','▦':'calendar','⌘':'progress','＋':'add','✓':'approved','◎':'review','◆':'progress','↑':'upload','▣':'media','◇':'vendor','▤':'report','♙':'users','≡':'audit','⚙':'settings','↻':'refresh','○':'account','↺':'history','↗':'report','◫':'progress','♲':'trash','▶':'video','▷':'video',Rp:'report' };
  const controlGlyphs = { '☰':'menu','◐':'theme','♢':'notifications','×':'close','‹':'chevron-left','›':'chevron-right','←':'arrow-left','→':'arrow-right' };
  const navIcons = {work:'work',contents:'contents',calendar:'calendar',media:'media',account:'account'};
  const accountIcons = { profile:'account', users:'users', vendors:'vendor', reports:'report', audit:'audit', settings:'settings', backups:'backup', trash:'trash', 'publication-history':'history', 'review-history':'history', 'approval-history':'history', 'content-history':'history' };
  const createIcons = { task:'work', upload:'upload', brief:'request', request:'request' };
  const statusIcons = {
    requested:'request',briefed:'contents',assigned:'work','in-production':'production','draft-submitted':'review','in-review':'review','approval-pending':'director','revision-required':'revision',approved:'approved',scheduled:'calendar',published:'published',cancelled:'cancelled',active:'approved',expired:'clock',archived:'folder',inactive:'cancelled',
    produksi:'production',review:'review',revisi:'revision',final:'approved',terjadwal:'calendar',tayang:'published',dibatalkan:'cancelled',
    pending:'clock',uploading:'upload',done:'approved',failed:'error',uncertain:'info'
  };
  const tabIcons = { ringkasan:'contents',file:'file',diskusi:'discussion',jadwal:'calendar',riwayat:'history',semua:'folder',produksi:'production',review:'review',revisi:'revision',final:'approved',terjadwal:'calendar',tayang:'published',dibatalkan:'cancelled' };
  // Null-prototype lookup is important even for DOM text derived from untrusted data.
  function lookup(map, key) { return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : ''; }
  function valid(name) { return names.has(name) ? name : ''; }
  function html(name, extraClass = '') {
    const safe = valid(name);
    // Only our fixed names and fixed, whitelisted classes enter HTML.
    if (!safe) return '';
    return '<span class="mh3d-icon'+(extraClass==='mh-choice-icon'?' mh-choice-icon':'')+'" data-mh-icon="'+safe+'" aria-hidden="true"></span>';
  }
  function actionIcon(label) {
    const l = String(label || '').trim().replace(/^[＋+↓↑←‹]\s*/, '').replace(/\s*[›→]$/, '').trim().toLowerCase();
    if (!l) return '';
    if (/^(upload|tambah file|tambah footage|pilih raw footage|pesan \/ file)/.test(l)) return l.startsWith('pesan')?'discussion':'upload';
    if (/^unduh|^download|^ekspor/.test(l)) return 'download';
    if (/^hapus|^buang/.test(l)) return 'trash';
    if (/^batal(kan)?$|^tutup$/.test(l)) return 'close';
    if (/^tolak/.test(l)) return 'cancelled';
    if (/^(setujui|terima|konfirmasi|aktifkan|tandai semua dibaca|jadikan aset resmi)/.test(l)) return 'approved';
    if (/^kirim .*revisi|^minta revisi/.test(l)) return 'revision';
    if (/^kirim (ke direksi|untuk persetujuan)/.test(l)) return 'director';
    if (/^kirim .*review|^tindak lanjut review/.test(l)) return 'review';
    if (/^kirim|^catat tayang/.test(l)) return 'published';
    if (/^buat .*link|^buat ulang link|^bagikan/.test(l)) return 'link';
    if (/^salin/.test(l)) return 'copy';
    if (/^buat res|^buat backup/.test(l)) return 'backup';
    if (/^buat jadwal|^lihat kalender|^hari ini$/.test(l)) return 'calendar';
    if (/^buat tugas/.test(l)) return 'work';
    if (/^buat|^tambah|^atur asisten/.test(l)) return 'add';
    if (/^simpan/.test(l)) return 'save';
    if (/^ubah password/.test(l)) return 'lock';
    if (/^edit|^ubah|^ganti cover|^perbarui/.test(l)) return 'edit';
    if (/^cari/.test(l)) return 'search';
    if (/^filter|^terapkan/.test(l)) return 'filter';
    if (/^pulihkan|^muat ulang|^segarkan/.test(l)) return 'refresh';
    if (/^arsipkan|^aset referensi|^buka$/.test(l)) return 'folder';
    if (/^buka pipeline/.test(l)) return 'progress';
    if (/^layar penuh/.test(l)) return 'fullscreen';
    if (/^kembali ke classic/.test(l)) return 'switch-view';
    if (/^kembali|^media$/.test(l)) return 'arrow-left';
    if (/^sebelumnya/.test(l)) return 'chevron-left';
    if (/^berikutnya/.test(l)) return 'chevron-right';
    if (/^lanjutkan|^lihat semua konten/.test(l)) return 'arrow-right';
    if (/^keluar/.test(l)) return 'logout';
    if (/^tandai kedaluwarsa/.test(l)) return 'clock';
    if (/^atur$/.test(l)) return 'settings';
    if (/^selesaikan produksi/.test(l)) return 'production';
    return '';
  }
  function statusName(value) { return lookup(statusIcons, String(value||'').toLowerCase().replace(/_/g,'-')); }
  const glyphTargets = '.file-icon,.asset-thumbnail-fallback,.asset-thumbnail-play,.empty-icon,.metric-icon,.logout-choice-icon,.new-footage-file-icon,.new-review-icon,.new-card-arrow,.new-choice>span:last-child,.new-mobile-row>span:last-child,.success-mark,[data-notification-link]>.avatar';
  const candidates = glyphTargets+',.icon-btn,.btn,.new-choice,.new-state,.status,[data-upload-state],.new-status-tab,.new-tab,.vendor-edit-badge,.toast';
  const labels = {'chevron-left':'Sebelumnya','chevron-right':'Berikutnya','arrow-left':'Kembali','arrow-right':'Berikutnya','close':'Tutup','menu':'Buka menu','theme':'Ganti tema','notifications':'Notifikasi'};
  function install(doc) {
    if (!doc?.body?.classList.contains('mh-new')) return null;
    const make = (name, extra) => {
      if (!valid(name)) return null;
      const node=doc.createElement('span');
      node.className='mh3d-icon'+(extra?' '+extra:'');
      node.dataset.mhIcon=name;
      node.setAttribute('aria-hidden','true');
      return node;
    };
    function directText(el) {
      return Array.from(el.childNodes).filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('').trim();
    }
    function hasIcon(el) { return Array.from(el.children).some(n=>n.classList.contains('mh3d-icon')); }
    function prepend(el,name,extra) {
      if (!valid(name)||hasIcon(el)) return;
      el.prepend(make(name,extra));
    }
    function replaceGlyph(el,name,accessibleLabel) {
      if (!valid(name)||hasIcon(el)) return;
      // Only replace the original direct glyph; never replace markup or detach handlers/badges.
      for (const n of Array.from(el.childNodes)) if (n.nodeType===3) n.remove();
      el.prepend(make(name));
      if(el.matches('.btn,.icon-btn'))el.classList.add('mh-icon-only');
      if (accessibleLabel&&!el.hasAttribute('aria-label')) el.setAttribute('aria-label',accessibleLabel);
    }
    function stripDecorativeGlyph(el) {
      for (const n of Array.from(el.childNodes)) {
        if (n.nodeType!==3) continue;
        n.nodeValue=n.nodeValue.replace(/^\s*[＋+↓↑←‹]\s*/, '').replace(/\s*[›→]\s*$/, '');
      }
    }
    function decorate(el) {
      if (el.nodeType!==1||el.classList.contains('mh3d-icon')) return;
      const t=directText(el);
      if (el.matches('.new-choice')) {
        const name=lookup(createIcons,el.dataset.createKind)||lookup(accountIcons,el.dataset.account)||
          (el.dataset.section==='raw-footage'?'footage':el.dataset.section==='library'?'library':'')||
          (el.hasAttribute('data-delegation')?'users':el.hasAttribute('data-sign-out')?'logout':el.getAttribute('href')==='/?view=classic'?'switch-view':'');
        if(name&&!hasIcon(el)) {el.classList.add('has-mh-choice-icon');prepend(el,name,'mh-choice-icon');}
        return;
      }
      if(el.matches('.icon-btn')||el.matches('.btn')) {
        if(hasIcon(el))return;
        if(lookup(controlGlyphs,t)){replaceGlyph(el,controlGlyphs[t],labels[controlGlyphs[t]]);return;}
        // Bell has a live notification count child, which must remain intact.
        if(el.id==='notifications-button'){replaceGlyph(el,'notifications','Notifikasi');return;}
        if(!t)return;
        const name=actionIcon(t);
        if(name){el.classList.remove('mh-icon-only');stripDecorativeGlyph(el);prepend(el,name);}
        return;
      }
      if(el.matches('.new-state,.status,[data-upload-state]')) {
        let name=statusName(el.dataset.state||el.dataset.uploadState);
        if(!name)for(const c of el.classList){name=statusName(c);if(name)break;}
        if(name)prepend(el,name);
        return;
      }
      if(el.matches('.new-status-tab,.new-tab')){prepend(el,lookup(tabIcons,t.toLowerCase()));return;}
      if(el.matches('.toast')){prepend(el,el.classList.contains('error')?'error':'approved');return;}
      if(el.matches('.vendor-edit-badge')){if(!hasIcon(el)){for(const n of Array.from(el.childNodes))if(n.nodeType===3)n.nodeValue=n.nodeValue.replace(/^\s*✓\s*/,'');prepend(el,'approved');}return;}
      if(el.matches(glyphTargets)){
        if(hasIcon(el))return;
        let name='';
        if(el.matches('.file-icon,.asset-thumbnail-fallback,.new-footage-file-icon'))name=lookup(fileGlyphs,t);
        else if(el.matches('.asset-thumbnail-play'))name='play';
        else if(el.matches('.empty-icon'))name='folder';
        else if(el.matches('.success-mark'))name='approved';
        else if(el.matches('.metric-icon'))name=lookup(metricGlyphs,t);
        else if(el.matches('.logout-choice-icon'))name=t==='⇥'?'logout':t==='↪'?'switch-view':'';
        else if(el.matches('.new-review-icon'))name=t==='✓'?'approved':t==='↗'?'director':t==='↻'?'revision':'';
        else if(el.matches('[data-notification-link]>.avatar')){name=t==='✓'?'approved':t==='•'?'unread':'';if(name){el.setAttribute('role','img');el.setAttribute('aria-label',name==='approved'?'Dibaca':'Belum dibaca');}}
        else if(t==='›')name='chevron-right';
        if(name)replaceGlyph(el,name);
      }
    }
    function scan(node) {
      if(node.nodeType!==1||node.classList.contains('mh3d-icon'))return;
      if(node.matches(candidates))decorate(node);
      node.querySelectorAll(candidates).forEach(decorate);
    }
    scan(doc.body);
    // Shared Classic renderers insert markup dynamically; enhance only newly rendered subtrees.
    // No innerHTML rewrites: forms, checkbox selections, listeners and user-entered text survive.
    const Observer=doc.defaultView?.MutationObserver;
    if(!Observer)return null;
    const observer=new Observer(records=>{
      for(const record of records){
        if(record.target.nodeType===1&&record.target.matches(candidates))decorate(record.target);
        for(const node of record.addedNodes)if(node.nodeType===1)scan(node);
      }
    });
    observer.observe(doc.body,{childList:true,subtree:true});
    return observer;
  }
  return {html,valid,actionIcon,statusName,navIcons,accountIcons,install};
});
