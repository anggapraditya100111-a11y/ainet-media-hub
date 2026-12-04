(function(){
  const originalShowApp = showApp;
  const key = 'media-hub-interface';
  const query = new URLSearchParams(location.search).get('view');
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = value => { try { localStorage.setItem(key,value); } catch {} };
  let choice = ['classic','new'].includes(query) ? query : read() === 'new' ? 'new' : 'classic';
  const selector = document.getElementById('interface-choice');
  function choose(value) {
    choice = value;
    save(value);
    selector.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.interface === value)));
  }
  selector.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.interface)));
  choose(choice);
  showApp = function(){
    if (isAxindoIdUser(state.user) && choice === 'new') { location.replace('/new/'); return; }
    originalShowApp();
    if (isAxindoIdUser(state.user) && !document.getElementById('switch-new')){
      const btn=document.createElement('a');
      btn.id='switch-new'; btn.className='btn btn-ghost btn-small'; btn.href='/new/'; btn.textContent='New';
      btn.addEventListener('click',()=>save('new'));
      document.querySelector('.topbar-actions').prepend(btn);
    }
  };
})();
