(function(){
  'use strict';
  const classicOpenPage = openPage, classicShowLogin = showLogin,
        classicShowApp = showApp, classicDetail = showContentDetail, classicModal = openModal;
  const main = [
    ['work','Pekerjaan','✓'],['contents','Konten','▤'],['calendar','Kalender','▦'],['media','Media','▣'],['account','Akun','○']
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
    nav.innerHTML='<section class="nav-group">'+list.map(([id,label,icon])=>'<button class="nav-btn '+(current()===id?'active':'')+'" data-new-nav="'+id+'"><span class="nav-icon">'+icon+'</span><span>'+label+'</span></button>').join('')+'</section>';
    const mobile=document.getElementById('mobile-navigation');
    mobile.innerHTML=list.map(([id,label,icon])=>'<button class="mobile-nav-btn '+(current()===id?'active':'')+'" data-new-nav="'+id+'" '+(current()===id?'aria-current="page"':'')+'><span>'+icon+'</span><small>'+label+'</small></button>').join('');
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
  function card(item){
    const title=escapeHtml(item.title), group=groupFor(item.status);
    return '<button type="button" class="new-content-card" data-content-id="'+attr(item.id)+'"><span class="new-card-meta"><span class="brand-chip" style="background:'+safeColor(item.brand_color)+'">'+escapeHtml(item.brand_code)+'</span><span class="new-state" data-state="'+attr(group)+'">'+escapeHtml(group)+'</span></span><strong>'+title+'</strong><small>'+escapeHtml(item.content_no)+' · '+escapeHtml(item.statusLabel||item.status)+'</small><small>'+escapeHtml(item.production_assistant_name||item.vendor_name||item.coordinator_name||'')+'</small><small>'+escapeHtml((item.channels||[]).join(', '))+(item.due_date?' · Deadline '+escapeHtml(dateOnly(item.due_date)):'')+'</small><span class="new-card-arrow" aria-hidden="true">›</span></button>';
  }
  function cards(items){return items.length?'<div class="new-cards">'+items.map(card).join('')+'</div>':emptyState('Tidak ada konten','Belum ada pekerjaan yang sesuai.');}
  function bindCards(root=page){bindContentOpeners(root);}
  function workGroup(item){
    const u=state.user, role=u.role, s=item.status;
    const assigned=item.production_assistant_id===u.id||item.created_by===u.id||(role==='VENDOR'&&item.vendor_id===u.vendorId);
    const coordinator=role==='SUPER_ADMIN'||(role==='COORDINATOR'&&item.coordinator_id===u.id);
    const delegate=item.production_mode==='VENDOR'&&item.created_by!==u.id&&hasAssistantDelegation('REVIEW_VENDOR',item.coordinator_id);
    if((coordinator||delegate)&&(['DRAFT_SUBMITTED','IN_REVIEW'].includes(s)||(s==='REQUESTED'&&item.proposal_origin==='VENDOR'&&item.brief_review_status==='SUBMITTED')))return 'Perlu review';
    if(role==='MANAGEMENT'&&s==='APPROVAL_PENDING'&&item.approver_id===u.id)return 'Perlu persetujuan';
    if(role==='SUPER_ADMIN'&&s==='APPROVAL_PENDING')return 'Pantau persetujuan';
    if((role==='ASSISTANT_COORDINATOR'||role==='VENDOR'||coordinator)&&assigned&&s==='REVISION_REQUIRED')return 'Perlu revisi';
    if((role==='ASSISTANT_COORDINATOR'||role==='VENDOR')&&assigned&&['REQUESTED','BRIEFED','ASSIGNED','IN_PRODUCTION'].includes(s))return 'Tugas produksi';
    if(coordinator&&s==='APPROVED')return 'Konten final';
    if(coordinator&&['REQUESTED','BRIEFED','ASSIGNED','IN_PRODUCTION'].includes(s))return 'Pantau produksi';
    if((role==='UPLOADER'||role==='ASSISTANT_COORDINATOR')&&s==='SCHEDULED'&&item.pendingUploadsForMe>0)return 'Jadwal publikasi';
    if(coordinator&&s==='SCHEDULED')return 'Pantau publikasi';
    return null;
  }
  async function renderWork(){
    const data=await api('/api/contents?work=1&limit=250&status='+encodeURIComponent(activeStatuses().join(',')));
    if(state.currentPage!=='work')return;
    const buckets=new Map();
    const order=['Perlu review','Perlu persetujuan','Perlu revisi','Tugas produksi','Jadwal publikasi','Konten final','Pantau produksi','Pantau persetujuan','Pantau publikasi'];
    data.items.forEach(item=>{const k=workGroup(item);if(k){if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(item);}});
    page.innerHTML='<div class="new-heading"><div><h2>Pekerjaan Saya</h2><p>Halo, '+escapeHtml(firstName(state.user.name))+' · '+escapeHtml(state.roleLabels[state.user.role]||state.user.role)+'</p></div>'+createButton()+'</div>'+
      '<p class="new-hint">Buka konten untuk melihat tindakan sesuai kewenangan. Konten final tidak selalu memerlukan publikasi.</p>'+
      (buckets.size?order.filter(k=>buckets.has(k)).map(k=>'<section class="new-work-section"><h3>'+k+' <span>'+buckets.get(k).length+'</span></h3>'+cards(buckets.get(k))+'</section>').join(''):emptyState('Pekerjaan kosong','Tidak ada pekerjaan aktif yang tampil. Buka Konten untuk melihat riwayat.'))+
      (data.items.length===250?'<p class="new-hint">Menampilkan maksimal 250 konten aktif terbaru. Gunakan filter di Konten.</p>':'')+'<button class="btn btn-ghost" data-all-content>Lihat semua konten →</button>';
    bindCreate();bindCards();page.querySelector('[data-all-content]').addEventListener('click',()=>openPage('contents'));
  }
  let filters={q:'',brandId:'',channelId:'',status:''};
  async function renderNewContents(){
    const params=new URLSearchParams({limit:'250'});
    Object.entries(filters).forEach(([k,v])=>{if(v)params.set(k,v);});
    const data=await api('/api/contents?'+params);
    if(state.currentPage!=='contents')return;
    page.innerHTML='<div class="new-heading"><div><h2>Konten</h2><p>Seluruh konten sesuai hak akses.</p></div>'+createButton()+'</div>'+
      '<form id="new-filter" class="new-filter"><label class="field"><span>Cari konten</span><input name="q" value="'+attr(filters.q)+'" placeholder="Judul, nomor atau brand"></label><div class="new-filter-grid"><label class="field"><span>Brand</span><select name="brandId"><option value="">Semua brand</option>'+brandOptions(filters.brandId)+'</select></label><label class="field"><span>Channel</span><select name="channelId"><option value="">Semua channel</option>'+optionsHtml(state.channels.map(c=>[c.id,c.name]),filters.channelId)+'</select></label></div><label class="field"><span>Tahap</span><select name="status"><option value="">Semua tahap</option>'+optionsHtml(groups.map(g=>[g[1].join(','),g[0]]),filters.status)+'</select></label><button class="btn btn-primary">Cari / Terapkan</button></form>'+
      '<p class="new-hint">'+data.items.length+' konten'+(data.items.length===250?' · batas 250 terbaru, gunakan pencarian':'')+'</p>'+cards(data.items);
    bindCreate();bindCards();
    document.getElementById('new-filter').addEventListener('submit',async e=>{e.preventDefault();filters=Object.fromEntries(new FormData(e.currentTarget));await openPage('contents');});
  }
  function renderMedia(){
    const choices=[['library','Media Library','Foto, video dan aset final'],['raw-footage','Raw Footage','Bahan produksi mentah']].filter(([id])=>allowed(id));
    page.innerHTML='<div class="new-heading"><h2>Media</h2></div><div class="new-choice-list">'+choices.map(([id,t,d])=>'<button class="new-choice" data-section="'+id+'"><strong>'+t+'</strong><small>'+d+'</small><span>›</span></button>').join('')+'</div>';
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
  openModal=function(title,body,eyebrow){
    classicModal(title,body,eyebrow);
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
