(function(){
  'use strict';
  const classicOpenPage = openPage, classicShowLogin = showLogin,
        classicShowApp = showApp, classicDetail = showContentDetail, classicModal = openModal;
  const iconHtml = window.MediaHubIcons?.html || (()=>'');
  // First-time New users see the proposed dark theme. Preserve saved light/dark choice.
  applySavedTheme = function(){
    let saved = null;
    try { saved = localStorage.getItem('media-hub-theme'); } catch {}
    document.body.classList.toggle('dark', saved !== 'light');
  };
  const main = [
    ['work','Pekerjaan','work'],['contents','Konten','contents'],['calendar','Kalender','calendar'],['media','Media','media'],['account','Akun','account']
  ];
  const groups = [
    ['Produksi',['REQUESTED','BRIEFED','ASSIGNED','IN_PRODUCTION']],
    ['Review',['DRAFT_SUBMITTED','IN_REVIEW','APPROVAL_PENDING']],
    ['Revisi',['REVISION_REQUIRED']],['Final',['APPROVED']],['Terjadwal',['SCHEDULED']],['Tayang',['PUBLISHED']],['Dibatalkan',['CANCELLED']]
  ];
  const custom = new Set(['work','contents','media','account']);
  const groupFor = status => groups.find(g=>g[1].includes(status))?.[0] || status;
  const current = () => {
    const id = state.currentPage;
    if (id === 'calendar' || id === 'work' || id === 'contents') return id;
    if (['library','raw-footage','media'].includes(id)) return 'media';
    return 'account';
  };
  const available = () => main.filter(([id]) => id !== 'calendar' || has('calendar.view'));
  const roleMenu = () => (ROLE_MENUS[state.user.role]||[]).filter(([,id])=>id !== 'review-queue' || state.user.role !== 'ASSISTANT_COORDINATOR' || hasAssistantDelegation('REVIEW_VENDOR'));
  const allowed = id => roleMenu().some(row=>row[1]===id);
  const saveChoice = value=>{try{localStorage.setItem('media-hub-interface',value);}catch{}};
  homePage = ()=> 'work';
  showLogin = function(){ classicShowLogin(); location.replace('/?view=new'); };
  showApp = function(){
    if (!isAxindoIdUser(state.user)) { location.replace('/?view=classic'); return; }
    saveChoice('new'); classicShowApp();
  };
  renderNavigation = function(){
    if (!state.user) return;
    const list=available();
    const nav=document.getElementById('navigation');
    nav.innerHTML='<section class="nav-group">'+list.map(([id,label,icon])=>'<button class="nav-btn '+(current()===id?'active':'')+'" data-new-nav="'+id+'" '+(current()===id?'aria-current="page"':'')+'><span class="nav-icon">'+iconHtml(icon)+'</span><span>'+label+'</span></button>').join('')+'</section>';
    const mobile=document.getElementById('mobile-navigation');
    mobile.innerHTML=list.map(([id,label,icon])=>'<button class="mobile-nav-btn '+(current()===id?'active':'')+'" data-new-nav="'+id+'" '+(current()===id?'aria-current="page"':'')+'><span>'+iconHtml(icon)+'</span><small>'+label+'</small></button>').join('');
    document.querySelectorAll('[data-new-nav]').forEach(b=>b.addEventListener('click',()=>openPage(b.dataset.newNav)));
  };
  openPage = async function(id){
    if (!custom.has(id)) {
      if (id==='dashboard') return openPage('work');
      if (!allowed(id)) return;
      await classicOpenPage(id);
      if(['library','raw-footage'].includes(id)) {
        const tabs=document.createElement('div'); tabs.className='new-tabs';
        tabs.innerHTML='<button class="btn btn-ghost" data-new-back>← Media</button>';
        tabs.firstElementChild.addEventListener('click',()=>openPage('media')); page.prepend(tabs);
      }
      return;
    }
    state.currentPage=id; renderNavigation(); closeNavigation();
    document.getElementById('page-title').textContent=main.find(m=>m[0]===id)[1];
    document.getElementById('page-eyebrow').textContent='Media Hub New';
    setLoading(true);
    try {
      if(id==='work') await renderWork();
      if(id==='contents') await renderNewContents();
      if(id==='media') renderMedia();
      if(id==='account') await renderAccount();
    } catch(e){page.innerHTML=errorState(e.message);toast(e.message,true);}
    finally{setLoading(false);}
  };
  function canCreate(){return has('content.simple_create')||has('content.create')||hasAssistantDelegation('CREATE_REQUEST')||['COORDINATOR','SUPER_ADMIN'].includes(state.user.role);}
  function newCreate(){
    const buttons=[];
    if(['COORDINATOR','SUPER_ADMIN'].includes(state.user.role))buttons.push(['task','Buat tugas produksi','Tugaskan Vendor atau Asisten Koordinator',showVendorTaskForm]);
    if(has('content.simple_create'))buttons.push(['upload','Upload hasil jadi','Kirim hasil untuk review',showSimpleContentForm]);
    if(has('content.create')||hasAssistantDelegation('CREATE_REQUEST'))buttons.push(['brief','Usulan ide / brief lengkap','Alur produksi lanjutan',()=>showContentForm()]);
    openModal('Buat Konten', '<div class="new-choice-list">'+buttons.map(([id,t,d])=>'<button class="new-choice" data-create-kind="'+id+'"><strong>'+t+'</strong><small>'+d+'</small><span>›</span></button>').join('')+'</div>');
    document.querySelectorAll('[data-create-kind]').forEach(b=>b.addEventListener('click',()=>buttons.find(x=>x[0]===b.dataset.createKind)[3]()));
  }
  function createButton(){return canCreate()?'<button class="btn btn-primary new-create" data-new-create>＋ Buat Konten</button>':'';}
  function bindCreate(){page.querySelectorAll('[data-new-create]').forEach(b=>b.addEventListener('click',newCreate));}
  // Brand labels must not depend on inline styles (blocked by the app CSP).
  function brandDisplay(item,brands=[]){
    const master=brands.find(b=>b.id===item.brand_id);
    const code=String(item.brand_code||master?.code||'').trim().toUpperCase();
    const name=String(item.brand_name||master?.name||'').trim();
    return {label:name||code||'—',tone:code==='AINET'?'ainet':code==='IMAS'?'imas':'other'};
  }
  function newBrandChip(item){
    const brand=brandDisplay(item,state.brands||[]);
    return '<span class="brand-chip" data-brand-tone="'+brand.tone+'">'+escapeHtml(brand.label)+'</span>';
  }
  function decorateBrandTable(items){
    const byId=new Map(items.map(item=>[String(item.id),item]));
    for(const row of page.querySelectorAll('.new-classic-table tr[data-content-id]')){
      const item=byId.get(row.dataset.contentId);
      const chip=row.querySelector('td:nth-child(2) .brand-chip');
      if(!item||!chip)continue;
      const brand=brandDisplay(item,state.brands||[]);
      chip.removeAttribute('style');
      chip.dataset.brandTone=brand.tone;
      chip.textContent=brand.label;
    }
  }
  function workCardIcon(type){
    switch(type){
      case 'REELS': case 'LONG_VIDEO': return 'video';
      case 'SOCIAL_POST': case 'CAROUSEL': case 'BANNER': return 'image';
      case 'ARTICLE': return 'file';
      case 'WHATSAPP': return 'discussion';
      case 'STORY': return 'media';
      default: return 'contents';
    }
  }
  function card(item){
    const title=escapeHtml(item.title), group=groupFor(item.status);
    const brand=brandDisplay(item,state.brands||[]);
    const preciseStatus=String(item.statusLabel||item.status||'');
    const assignee=item.production_assistant_name||item.vendor_name||item.coordinator_name||'';
    const channels=(item.channels||[]).join(', ');
    return '<button type="button" class="new-content-card" data-content-id="'+attr(item.id)+'" data-brand-tone="'+brand.tone+'">'+
      '<span class="new-card-meta">'+newBrandChip(item)+'<span class="new-card-number">'+escapeHtml(item.content_no)+'</span><span class="new-state" data-state="'+attr(group)+'">'+escapeHtml(group)+'</span></span>'+
      '<span class="new-card-body"><span class="new-card-art">'+iconHtml(workCardIcon(item.content_type))+'</span><span class="new-card-copy"><strong>'+title+'</strong>'+
      (channels?'<small>'+escapeHtml(channels)+'</small>':'')+
      (preciseStatus&&preciseStatus!==group?'<small>'+escapeHtml(preciseStatus)+'</small>':'')+
      (assignee?'<small>'+escapeHtml(assignee)+'</small>':'')+
      '</span></span><span class="new-card-foot"><span class="new-card-deadline">'+(item.due_date?iconHtml('calendar')+escapeHtml('Tenggat: '+dateOnly(item.due_date)):'Tanpa tenggat')+'</span><span class="new-card-arrow" aria-hidden="true">›</span></span></button>';
  }
  function cards(items){return items.length?'<div class="new-cards">'+items.map(card).join('')+'</div>':emptyState('Tidak ada konten','Belum ada pekerjaan yang sesuai.');}
  function bindCards(root=page){bindContentOpeners(root);}
  let workTab='all', workOffset=0, contentOffset=0, requestSerial=0;
  let filters={q:'',brandId:'',channelId:'',status:'',sort:''};
  const limit=40;
  const tabMarkup=(tabs,selected,kind)=>'<div class="new-status-tabs" role="group" aria-label="'+(kind==='work'?'Kategori pekerjaan':'Status konten')+'">'+tabs.map(t=>'<button type="button" class="new-status-tab" data-'+kind+'-tab="'+attr(t.key)+'" aria-pressed="'+String(t.key===selected)+'">'+escapeHtml(t.label)+(typeof t.count==='number'?'<span class="new-tab-count">'+number(t.count)+'</span>':'')+'</button>').join('')+'</div>';
  function pager(data,kind){
    const start=data.total?data.offset+1:0,end=Math.min(data.offset+data.items.length,data.total);
    return '<div class="new-pager"><span>'+number(start)+'–'+number(end)+' dari '+number(data.total)+'</span><div><button type="button" class="btn btn-ghost" data-'+kind+'-page="prev" '+(data.offset===0?'disabled':'')+'>‹ Sebelumnya</button><button type="button" class="btn btn-ghost" data-'+kind+'-page="next" '+(end>=data.total?'disabled':'')+'>Berikutnya ›</button></div></div>';
  }
  function keepTabVisible(root){
    const active=root.querySelector('[aria-pressed="true"]');
    if(!active)return;
    const tabs=active.parentElement;
    if(active.offsetLeft<tabs.scrollLeft||active.offsetLeft+active.offsetWidth>tabs.scrollLeft+tabs.clientWidth)tabs.scrollLeft=Math.max(0,active.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2);
  }
  async function renderWork(){
    const serial=++requestSerial;
    const data=await api('/api/new/work?'+new URLSearchParams({tab:workTab,offset:String(workOffset),limit:String(limit)}));
    if(state.currentPage!=='work'||serial!==requestSerial)return;
    workTab=data.tab; workOffset=data.offset;
    page.innerHTML='<div class="new-heading"><div><h2>Pekerjaan Saya</h2></div>'+createButton()+'</div>'+
      '<div id="work-tabs">'+tabMarkup(data.tabs,workTab,'work')+'</div><div id="work-results">'+cards(data.items)+pager(data,'work')+'</div><button class="btn btn-ghost" data-all-content>Lihat semua konten →</button>';
    bindCreate();bindCards();keepTabVisible(document.getElementById('work-tabs'));
    page.querySelectorAll('[data-work-tab]').forEach(b=>b.addEventListener('click',()=>{workTab=b.dataset.workTab;workOffset=0;refreshList('work');}));
    page.querySelectorAll('[data-work-page]').forEach(b=>b.addEventListener('click',()=>{workOffset=Math.max(0,workOffset+(b.dataset.workPage==='next'?limit:-limit));refreshList('work');}));
    page.querySelector('[data-all-content]').addEventListener('click',()=>openPage('contents'));
  }
  function mobileRows(items){
    return '<div class="new-mobile-list">'+items.map(item=>'<div class="new-mobile-item"><button type="button" class="new-mobile-row" data-content-id="'+attr(item.id)+'"><span class="new-row-main"><strong>'+escapeHtml(item.title)+'</strong><small>'+escapeHtml(item.content_no)+'</small><span>'+newBrandChip(item)+' '+escapeHtml((item.channels||[]).join(', ')||'—')+'</span><small>'+escapeHtml(item.production_assistant_name||item.vendor_name||'—')+'</small></span><span class="new-row-side">'+statusHtml(item.status,item.statusLabel)+'<small>'+escapeHtml(dateOnly(item.due_date))+'</small>'+(item.publish_at?'<small>Tayang '+escapeHtml(dateTime(item.publish_at))+'</small>':'')+'</span><span aria-hidden="true">›</span></button>'+(has('content.trash')?'<button type="button" class="btn btn-danger btn-small new-mobile-trash" data-trash-content="'+attr(item.id)+'" data-content-no="'+attr(item.content_no)+'" data-content-title="'+attr(item.title)+'">Hapus</button>':'')+'</div>').join('')+'</div>';
  }
  function contentResults(data){
    if(!data.items.length)return emptyState('Belum ada konten','Data yang sesuai filter belum tersedia.')+pager(data,'content');
    return '<div class="card new-classic-table">'+contentTable(data.items,has('content.trash'))+'</div>'+mobileRows(data.items)+pager(data,'content');
  }
  function readFilters(){
    const form=document.getElementById('new-filter');
    if(form)filters={...filters,...Object.fromEntries(new FormData(form))};
  }
  async function renderNewContents(){
    const serial=++requestSerial;
    const params=new URLSearchParams({new:'1',limit:String(limit),offset:String(contentOffset)});
    Object.entries(filters).forEach(([k,v])=>{if(v)params.set(k,v);});
    const data=await api('/api/contents?'+params);
    if(state.currentPage!=='contents'||serial!==requestSerial)return;
    contentOffset=data.offset;
    const tabs=[{key:'',label:'Semua'},...groups.map(([label,statuses])=>({key:statuses.join(','),label}))];
    page.innerHTML='<div class="new-heading"><div><h2>Daftar Konten</h2></div>'+createButton()+'</div>'+
      '<div id="content-tabs">'+tabMarkup(tabs,filters.status,'content')+'</div>'+
      '<form id="new-filter" class="new-filter new-table-filter"><label class="field"><span>Cari konten</span><input name="q" value="'+attr(filters.q)+'" placeholder="Judul, nomor atau brand"></label><div class="new-filter-grid"><label class="field"><span>Brand</span><select name="brandId"><option value="">Semua brand</option>'+brandOptions(filters.brandId)+'</select></label><label class="field"><span>Channel</span><select name="channelId"><option value="">Semua channel</option>'+optionsHtml(state.channels.map(c=>[c.id,c.name]),filters.channelId)+'</select></label></div><label class="field"><span>Urutkan</span><select name="sort">'+optionsHtml([['','Terbaru'],['brandAsc','Brand A–Z'],['brandDesc','Brand Z–A']],filters.sort)+'</select></label><button class="btn btn-primary">Cari / Terapkan</button></form>'+
      '<div id="content-list-results"><p class="new-hint">'+number(data.total)+' konten</p>'+contentResults(data)+'</div>';
    decorateBrandTable(data.items);
    bindCreate();bindCards();if(has('content.trash'))bindTrashActions(page);keepTabVisible(document.getElementById('content-tabs'));
    page.querySelectorAll('[data-content-tab]').forEach(b=>b.addEventListener('click',()=>{readFilters();filters.status=b.dataset.contentTab;contentOffset=0;refreshList('contents');}));
    page.querySelectorAll('[data-content-page]').forEach(b=>b.addEventListener('click',()=>{contentOffset=Math.max(0,contentOffset+(b.dataset.contentPage==='next'?limit:-limit));refreshList('contents');}));
    document.getElementById('new-filter').addEventListener('submit',e=>{e.preventDefault();readFilters();contentOffset=0;refreshList('contents');});
  }
  async function refreshList(id){
    if(state.currentPage!==id)return;
    try { if(id==='work')await renderWork();else if(id==='contents')await renderNewContents(); }
    catch(e){toast(e.message,true);}
  }
  const oldCloseModal=closeModal;
  closeModal=function(){
    const wasOpen=!document.getElementById('modal').hidden;
    oldCloseModal();
    if(wasOpen&&state.user&&['work','contents'].includes(state.currentPage))void refreshList(state.currentPage);
  };
  // Sticky tabs sit under the actual header height, including mobile safe-area.
  const topbar=document.querySelector('.topbar');
  if(topbar&&typeof ResizeObserver!=='undefined')new ResizeObserver(()=>document.documentElement.style.setProperty('--new-header-height',topbar.getBoundingClientRect().height+'px')).observe(topbar);
  // New only: one queue, one metadata form, one existing API request per file.
  function appendFootageFiles(queue,files){
    let added=0;
    for(const file of files){
      if(queue.some(row=>row.file.name===file.name&&row.file.size===file.size&&row.file.lastModified===file.lastModified))continue;
      queue.push({file,status:'pending',message:''});added++;
    }
    return added;
  }
  async function uploadFootageQueue(queue,send,onChange){
    for(const row of queue){
      if(!['pending','failed'].includes(row.status))continue;
      row.status='uploading';row.message='';onChange();
      try {
        const result=await send(row.file);
        row.status='done';row.message=result?.code||'Tersimpan';onChange();
      } catch(error){
        // Network and server errors may mean the server saved the file before the response was lost.
        // Never silently resend an ambiguous request.
        row.status=error.status>=400&&error.status<500?'failed':'uncertain';
        row.message=error.message||'Upload gagal.';
        onChange();break;
      }
    }
  }
  showRawFootageForm=function(){
    if(!has('footage.manage')&&!has('footage.upload'))return;
    openModal('Tambah Raw Footage', '<form id="new-footage-form"><div class="form-grid">'+
      '<label class="field full"><span>Judul footage *</span><input name="title" maxlength="200" required placeholder="Contoh: Aktivitas teknisi pemasangan ODP"></label>'+
      '<label class="field"><span>Kategori *</span><select name="category" required>'+rawFootageCategoryOptions('VIDEO_RAW')+'</select></label>'+
      '<label class="field"><span>Brand</span><select name="brandId"><option value="">Umum / semua brand</option>'+brandOptions()+'</select></label>'+
      '<label class="field"><span>Tanggal pengambilan</span><input type="date" name="capturedAt"></label>'+
      '<label class="field"><span>Lokasi</span><input name="location" maxlength="200" placeholder="Contoh: POP Pringsewu"></label>'+
      '<label class="field full"><span>Tag</span><input name="tags" maxlength="500" placeholder="teknisi, odp, instalasi"></label>'+
      '<label class="field full"><span>Deskripsi</span><textarea name="description" maxlength="2000"></textarea></label></div>'+
      '<section class="new-footage-queue"><h3>File foto / video *</h3><p class="muted">Metadata di atas dipakai untuk setiap file. Setiap file menjadi satu Raw Footage tersendiri.</p>'+
      '<input type="file" id="new-footage-picker" accept="image/*,video/*" multiple hidden>'+
      '<button type="button" class="btn btn-ghost new-footage-add" data-add-footage>＋ Tambah File</button>'+
      '<div data-footage-files class="new-footage-files"></div><p data-footage-summary class="new-footage-summary" role="status" aria-live="polite"></p></section>'+
      '<div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary" data-save-footage>Simpan Footage</button></div></form>', 'Raw Footage');
    const form=document.getElementById('new-footage-form'),picker=form.querySelector('#new-footage-picker'),list=form.querySelector('[data-footage-files]'),summary=form.querySelector('[data-footage-summary]'),save=form.querySelector('[data-save-footage]'),add=form.querySelector('[data-add-footage]');
    const modal=document.getElementById('modal'),queue=[];
    let busy=false;
    const statuses={pending:'Siap upload',uploading:'Mengunggah…',done:'Berhasil',failed:'Gagal',uncertain:'Status belum pasti'};
    function render(){
      const done=queue.filter(row=>row.status==='done').length;
      list.innerHTML=queue.length?queue.map((row,index)=>'<div class="new-footage-file"><span class="new-footage-file-icon" aria-hidden="true">'+iconHtml(row.file.type.startsWith('video/')?'video':'image')+'</span><div class="new-footage-file-copy"><strong>'+escapeHtml(row.file.name)+'</strong><small>'+fileSize(row.file.size)+' · <span data-upload-state="'+row.status+'">'+statuses[row.status]+'</span></small>'+(row.message?'<small>'+escapeHtml(row.message)+'</small>':'')+(row.status==='uncertain'?'<small>Periksa galeri sebelum memilih ulang file ini agar tidak terjadi duplikasi.</small>':'')+'</div>'+(!busy&&['pending','failed','uncertain'].includes(row.status)?'<button type="button" class="btn btn-ghost btn-small" data-remove-footage="'+index+'" aria-label="Hapus '+attr(row.file.name)+'">Hapus</button>':'')+'</div>').join(''):'<p class="muted">Belum ada file yang dipilih.</p>';
      summary.textContent=queue.length?number(queue.length)+' file dipilih · '+number(done)+' berhasil · '+fileSize(queue.reduce((total,row)=>total+row.file.size,0)):'';
      const pending=queue.filter(row=>['pending','failed'].includes(row.status)).length;
      save.textContent=busy?'Mengunggah…':pending?'Upload '+number(pending)+' File':'Simpan Footage';
      save.disabled=busy||!pending;
      add.disabled=busy;picker.disabled=busy;
      list.querySelectorAll('[data-remove-footage]').forEach(btn=>btn.addEventListener('click',()=>{if(!busy){queue.splice(Number(btn.dataset.removeFootage),1);render();}}));
    }
    add.addEventListener('click',()=>picker.click());
    picker.addEventListener('change',()=>{
      const selected=[...picker.files];
      appendFootageFiles(queue,selected);
      picker.value='';render();
    });
    const protectClose=event=>{
      if(!busy||!form.isConnected)return;
      if(event.type==='keydown'&&event.key!=='Escape')return;
      if(event.type==='click'&&!event.target.closest('[data-close-modal]'))return;
      event.preventDefault();event.stopImmediatePropagation();
    };
    const warnUnload=event=>{if(busy){event.preventDefault();event.returnValue='';}};
    form.querySelector('[data-close-modal]').addEventListener('click',closeModal);
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(busy||!queue.some(row=>['pending','failed'].includes(row.status)))return;
      const metadata=new FormData(form);
      const fields=[...form.querySelectorAll('.form-grid input,.form-grid select,.form-grid textarea')];
      busy=true;fields.forEach(field=>field.disabled=true);
      modal.addEventListener('click',protectClose,true);document.addEventListener('keydown',protectClose,true);window.addEventListener('beforeunload',warnUnload);
      render();
      try{
        await uploadFootageQueue(queue,async file=>{
          const body=new FormData();
          for(const [key,value] of metadata)body.append(key,value);
          body.append('file',file);
          return api('/api/raw-footage',{method:'POST',body});
        },render);
      }finally{
        busy=false;fields.forEach(field=>field.disabled=false);
        modal.removeEventListener('click',protectClose,true);document.removeEventListener('keydown',protectClose,true);window.removeEventListener('beforeunload',warnUnload);
        if(form.isConnected)render();
      }
      if(!form.isConnected)return;
      if(queue.every(row=>row.status==='done')){
        toast(number(queue.length)+' Raw Footage berhasil ditambahkan.');
        closeModal();await openPage('raw-footage');
      }else{
        toast('Upload belum selesai. Periksa status file; file berhasil tidak akan diunggah ulang.',true);
      }
    });
    render();
  };
  function renderMedia(){
    const choices=[['library','Media Library','Foto, video dan aset final'],['raw-footage','Raw Footage','Bahan produksi mentah']].filter(([id])=>allowed(id));
    page.innerHTML='<div class="new-heading"><h2>Penyimpanan media</h2></div><div class="new-choice-list">'+choices.map(([id,t,d])=>'<button class="new-choice" data-section="'+id+'"><strong>'+t+'</strong><small>'+d+'</small><span>›</span></button>').join('')+'</div>';
    page.querySelectorAll('[data-section]').forEach(b=>b.addEventListener('click',()=>openPage(b.dataset.section)));
  }
  async function renderAccount(){
    const items=roleMenu().filter(([,id])=>!['contents','calendar','library','raw-footage','review-queue','ready','approval-queue','progress'].includes(id));
    page.innerHTML='<div class="new-heading"><div><h2>'+escapeHtml(state.user.name)+'</h2><p>'+escapeHtml(state.roleLabels[state.user.role]||state.user.role)+'</p></div></div><div class="new-choice-list">'+items.map(([,id,label])=>'<button class="new-choice" data-account="'+id+'"><strong>'+escapeHtml(label)+'</strong><span>›</span></button>').join('')+
      (state.user.role==='COORDINATOR'?'<button class="new-choice" data-delegation><strong>Delegasi Asisten</strong><small>Atur izin review dan pembuatan permintaan</small><span>›</span></button>':'')+
      '<a class="new-choice" href="/?view=classic"><strong>Kembali ke Classic</strong><small>Gunakan tampilan lama</small><span>›</span></a><button class="new-choice" data-sign-out><strong>Keluar</strong><span>›</span></button></div>';
    page.querySelectorAll('[data-account]').forEach(b=>b.addEventListener('click',()=>openPage(b.dataset.account)));
    page.querySelector('[data-sign-out]').addEventListener('click',openLogoutChoices);
    page.querySelector('[data-delegation]')?.addEventListener('click',async()=>{try{
      const data=await api('/api/assistant-delegations');openModal('Delegasi Asisten',assistantDelegationSection(data));
      document.getElementById('assistant-delegation-create')?.addEventListener('click',()=>showAssistantDelegationForm(data));
      document.querySelectorAll('[data-edit-delegation]').forEach(b=>b.addEventListener('click',()=>showAssistantDelegationForm(data,data.items.find(i=>i.id===b.dataset.editDelegation))));
    }catch(e){toast(e.message,true);}});
  }
  // Reuse proven form handlers and backend validation. Hide optional fields in disclosure only.
  function foldOptional(formId,names){
    const form=document.getElementById(formId);if(!form)return;
    const grid=form.querySelector('.form-grid');if(!grid)return;
    const nodes=[...grid.children].filter(n=>[...n.querySelectorAll('input,select,textarea')].some(f=>names.includes(f.name))&&!n.querySelector('[required]'));
    if(!nodes.length)return;
    const details=document.createElement('details');details.className='new-optional full';const summary=document.createElement('summary');summary.textContent='Informasi tambahan (opsional)';details.append(summary);
    const inner=document.createElement('div');inner.className='form-grid';details.append(inner);nodes.forEach(n=>inner.append(n));grid.append(details);
  }
  // Decorate the existing review form before Classic binds its listeners.
  // Preserve the original radio inputs, names, values, checked state and submit handler.
  function enhanceReviewForm(){
    const form=document.getElementById('coordinator-review-form');
    if(!form)return;
    const choices={
      APPROVED:{icon:'approved',tone:'final',description:'Setujui dan simpan ke Media Library.'},
      DIRECTOR:{icon:'director',tone:'director',description:'Ajukan persetujuan kepada Direksi.'},
      REVISION:{icon:'revision',tone:'revision',description:'Kembalikan hasil untuk diperbaiki dengan catatan.'}
    };
    const radios=[...form.querySelectorAll('input[type="radio"][name="decision"]')];
    if(!radios.length)return;
    const group=radios[0].closest('.check-row');
    if(!group)return;
    group.classList.add('new-review-options');
    group.setAttribute('role','group');
    group.setAttribute('aria-label','Pilih keputusan review');
    const heading=document.createElement('p');
    heading.className='new-review-heading';
    heading.textContent='Pilih keputusan review';
    group.before(heading);
    const notice=form.querySelector('.notice');
    if(notice){
      notice.classList.add('new-review-notice');
      notice.textContent='Keputusan tidak memerlukan PIN. Link review Koordinator otomatis dinonaktifkan.';
    }
    for(const radio of radios){
      const label=radio.closest('label'), choice=choices[radio.value];
      if(!label||!choice)continue;
      label.classList.add('new-review-choice');
      label.dataset.tone=choice.tone;
      const copy=label.querySelector('span');
      if(copy){
        copy.classList.add('new-review-copy');
        const description=copy.querySelector('small');
        if(description)description.textContent=choice.description;
      }
      const icon=document.createElement('span');
      icon.className='new-review-icon';
      icon.setAttribute('aria-hidden','true');
      icon.innerHTML=iconHtml(choice.icon);
      label.prepend(icon);
    }
    form.querySelector('.form-section .check-row')?.classList.add('new-review-files');
  }
  // Fill only the date/time fields of available platform rows.
  // The Classic submit handler still sends each selected platform's own schedule.
  function applySharedScheduleTime(form,value){
    if(!value)return 0;
    const fields=[...form.querySelectorAll('.platform-plan [data-plan-time]')];
    for(const field of fields)field.value=value;
    return fields.length;
  }
  function enhanceScheduleForm(){
    const form=document.getElementById('schedule-form');
    const plans=form?.querySelector('.platform-plans');
    if(!plans||form.querySelector('.new-shared-schedule'))return;
    const panel=document.createElement('section');
    panel.className='new-shared-schedule';
    panel.innerHTML='<h3>Waktu tayang bersama</h3><p>Isi sekali untuk semua platform yang tersedia di form ini. Jadwal yang sudah disimpan tidak berubah.</p><div class="new-shared-schedule-controls"><label class="field"><span>Tanggal &amp; jam tayang</span><input type="datetime-local" data-shared-time></label><button type="button" class="btn btn-primary" data-apply-shared-time>Terapkan ke Semua Platform</button></div><small>Setelah diterapkan, waktu setiap platform tetap bisa diubah. Pilih platform dan petugas upload seperti biasa.</small><p class="new-shared-schedule-result" role="status" aria-live="polite"></p>';
    plans.before(panel);
    const shared=panel.querySelector('[data-shared-time]');
    const button=panel.querySelector('[data-apply-shared-time]');
    const result=panel.querySelector('.new-shared-schedule-result');
    shared.value=plans.querySelector('[data-plan-time]')?.value||'';
    button.disabled=!shared.value;
    shared.addEventListener('input',()=>{button.disabled=!shared.value;result.textContent='';});
    button.addEventListener('click',()=>{
      if(!shared.value||!shared.checkValidity())return;
      const count=applySharedScheduleTime(form,shared.value);
      result.textContent='Waktu tayang diterapkan ke '+count+' platform.';
    });
  }
  openModal=function(title,body,eyebrow){
    classicModal(title,body,eyebrow);
    enhanceReviewForm();
    enhanceScheduleForm();
    const card=document.querySelector('.modal-card');card.classList.toggle('new-detail-modal',title==='Detail Konten');
    foldOptional('simple-content-form',['channelIds','coverFile','description','caption','hashtags','reviewNote','publishAt','uploaderId']);
    foldOptional('vendor-task-form',['referenceUrls','referenceFile']);
  };
  showContentDetail=async function(id){
    await classicDetail(id);
    const root=document.getElementById('modal-body'),hero=root.querySelector('.detail-hero'),grid=root.querySelector('.detail-grid');
    if(!hero||!grid)return;
    const sections=[...grid.querySelectorAll(':scope > div > section')];
    if(!sections.length)return;
    const buckets={Ringkasan:[],File:[],Diskusi:[],Jadwal:[],Riwayat:[]};
    for(const section of sections){
      const title=(section.querySelector('h3')?.textContent||'').toLowerCase();
      let bucket='Ringkasan';
      if(/diskusi|usulan/.test(title))bucket='Diskusi';
      else if(/jadwal|tayang|publikasi/.test(title))bucket='Jadwal';
      else if(/riwayat|jejak|approval|versi|review/.test(title))bucket='Riwayat';
      if(/file|berkas|lampiran|hasil|aset|footage/.test(title)&&!/review|approval/.test(title))bucket='File';
      buckets[bucket].push(section);
    }
    const tabs=document.createElement('div');tabs.className='new-tabs';tabs.setAttribute('role','tablist');
    const panels=document.createElement('div');panels.className='new-detail-panels';
    const visible = Object.entries(buckets).filter(([,items])=>items.length);
    const initial = state.user.role==='UPLOADER' ? 'File' : 'Ringkasan';
    const initialIndex=Math.max(0,visible.findIndex(([name])=>name===initial));
    visible.forEach(([name,items],i)=>{
      const btn=document.createElement('button');btn.type='button';btn.className='new-tab';btn.textContent=name;btn.setAttribute('role','tab');
      const panel=document.createElement('section');panel.setAttribute('role','tabpanel');items.forEach(s=>panel.append(s));panel.hidden=i!==initialIndex;
      btn.setAttribute('aria-selected',String(i===initialIndex));btn.addEventListener('click',()=>{[...tabs.children].forEach(b=>b.setAttribute('aria-selected','false'));[...panels.children].forEach(p=>p.hidden=true);btn.setAttribute('aria-selected','true');panel.hidden=false;});
      tabs.append(btn);panels.append(panel);
    });
    // Move existing DOM nodes, not HTML: their original click handlers remain attached.
    grid.replaceWith(tabs,panels);
  };
  // Always return to the common login after the existing logout routine.
  const classicLogout=logout;
  logout=async function(scope){await classicLogout(scope);};
})();
