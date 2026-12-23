// Keep the player and all six original album sections mounted across views.
(() => {
  const setup = () => {
    const byId = id => document.getElementById(id);
    const main = document.querySelector('main');
    const lounge = byId('sweetieLounge');
    const battles = byId('sweetieSongBattles');
    const hub = byId('jahntellaVideoHub');
    if (!main || !lounge || !battles || !hub) return;
    const eras = ['Sweet','Shine','Sparkle','Siren','Surge','Synergy'];
    const colors = ['#ff9ecf','#cfacff','#76efff','#89ebc9','#ffb06d','#ff8797'];
    const targets = ['sweetEraAlbum','shineEraSneakPeek','sparkleEraAlbum','sirenEraAlbum','surgeEraAlbum','synergyEraPreview'];
    const jumps = targets.map((id,i)=>'<a style="--ink:'+colors[i]+'" href="#'+id+'">'+eras[i]+'</a>').join('');
    const shortcuts = document.createElement('div');
    shortcuts.id='eraShortcuts';
    shortcuts.innerHTML='<div class="jn-links"><a href="#sweetieLounge">Music Lounge</a><a href="#musicMenu">Song Menu</a><a href="/creators/">Creator HQ</a><a href="#gallery">Cover Gallery</a></div><div class="jn-eras" role="navigation" aria-label="Jump to an era">'+jumps+'</div>';
    hub.after(battles,shortcuts);
    const gift=byId('christmasChemistryGift');
    if(gift) byId('synergyEraPreview').after(gift);

    const nav=byId('siteNav');
    const dropdown=(label,content)=>{
      const d=document.createElement('details');
      d.className='jn-dropdown';
      d.innerHTML='<summary>'+label+' ▾</summary><div>'+content+'</div>';
      d.addEventListener('toggle',()=>{if(d.open)nav.querySelectorAll('details').forEach(el=>{if(el!==d)el.open=false})});
      return d;
    };
    const eraList=dropdown('Six Eras',jumps);
    nav.querySelector('a[href="#sweetEraAlbum"]').replaceWith(eraList);
    const explore=dropdown('Explore','');
    nav.append(explore);
    for(const href of ['/World/','#sweetieSongBattles','#mySweetieSpace','#gallery','#sweetiesSpotlight','/creators/']){
      const item=nav.querySelector(':scope > a[href="'+href+'"]');
      if(item)explore.lastElementChild.append(item);
    }
    explore.lastElementChild.insertAdjacentHTML('beforeend','<a href="/creators/">Creator HQ</a>');
    const more=dropdown('More','<a href="#home">Home</a><a href="#musicMenu">Song Menu</a>');
    nav.append(more);
    for(const el of nav.querySelectorAll(':scope > a:is([href="#gallery"],[href="#sweetiesSpotlight"],[href="#connect"],.nav-feature),:scope > #jahntellaAppOpen')){
      more.lastElementChild.append(el);
    }
    if(gift)more.lastElementChild.insertAdjacentHTML('beforeend','<a href="#christmasChemistryGift">Christmas Chemistry</a>');
    const playlists=byId('sweetiePlaylistsMenu');
    nav.addEventListener('toggle',e=>{
      if(e.target.open && e.target.parentElement===nav){
        if(e.target===playlists)nav.querySelectorAll('.jn-dropdown').forEach(d=>d.open=false);
        else if(playlists)playlists.open=false;
      }
    },true);
    const close=()=>nav.querySelectorAll('.jn-dropdown').forEach(d=>d.open=false);
    document.addEventListener('click',e=>{if(!e.target.closest('.jn-dropdown summary'))close()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
    const menu=document.createElement('section');
    menu.id='musicMenu';
    menu.innerHTML='<h2>The Jahntella Menu</h2><p>What are you in the mood for, Sweetie?</p><div class="jn-links" style="margin-bottom:18px"><a href="/creators/">Creator HQ</a><a href="/music-lounge/Jahntella-Menu.pdf" download>Download PDF</a><a target="_blank" rel="noopener" href="https://open.spotify.com/artist/49N5q7aQ2NOM68dZwdU9jK">Spotify</a><a target="_blank" rel="noopener" href="https://music.apple.com/us/artist/jahntella/6801612665">Apple Music</a><a target="_blank" rel="noopener" href="https://www.youtube.com/@Jahntella">YouTube</a></div><div class="jn-tools"><input type="search" aria-label="Find a song or mood" placeholder="Search songs or moods"><button type="button" id="jnShare">Share menu</button></div><div role="status" id="jnStatus"></div><div id="jnSongs"></div>';
    lounge.after(menu);
    const bar=document.createElement('div');
    bar.id='jnReturn';
    bar.innerHTML='<a href="#home">← Home</a><a href="#sweetieSongBattles">Song Battles</a><a href="#sweetieLounge">Lounge</a><a href="#musicMenu">Song Menu</a><a href="/creators/">Creator HQ</a><a href="#eraShortcuts">Six Eras</a>';
    main.prepend(bar);
    const status=byId('jnStatus');
    byId('jnShare').onclick=async()=>{
      const url=location.origin+'/menu/';
      try{
        if(navigator.share)await navigator.share({title:'Jahntella Music Menu',url});
        else {await navigator.clipboard.writeText(url);status.textContent='Menu link copied!'}
      }catch(e){if(e.name!=='AbortError')status.textContent=url}
    };
    const search=menu.querySelector('input');
    const songs=byId('jnSongs');
    function filter(){
      const q=search.value.trim().toLowerCase();
      let count=0;
      for(const group of songs.children){
        let shown=0;
        for(const row of group.querySelectorAll('button')){
          row.hidden=!row.dataset.search.includes(q);
          if(!row.hidden)shown++;
        }
        group.hidden=!shown;count+=shown;
      }
      status.textContent=count?count+' songs · Tap a cover to play':'No matches. Try another song or mood.';
    }
    search.oninput=filter;
    let loaded=false;
    async function populate(){
      if(loaded)return;
      loaded=true;
      try{
        const response=await fetch('/music-lounge/menu.json?v=1');
        const info=await response.json();
        const extras=new Map(window.JAHNTELLA_EXTRA_TRACKS.map(t=>[t.key,t]));
        const groups=eras.map((era,i)=>{
          const group=document.createElement('div');
          group.style.setProperty('--ink',colors[i]);
          group.innerHTML='<h3>The '+era+' Era</h3><div class="jn-grid"></div>';
          songs.append(group);return group.lastElementChild;
        });
        let era=0;
        for(const key of window.JAHNTELLA_TRACK_ORDER){
          const track=extras.get(key);
          const boundary=['fun-dipp','sweet-dreams','come-here-come-close','obsessed-with-me','tik-tok','keep-up-with-me'].indexOf(key);
          if(boundary>=0)era=boundary;
          const [name,art,caption]=info[key]||[track?.title,track?.artwork,'New on the menu'];
          if(!name||!art)continue;
          const row=document.createElement('button');
          row.type='button';row.dataset.search=[name,caption,eras[era]].join(' ').toLowerCase();
          row.innerHTML='<img alt="" loading="lazy" width="66" height="66"><span><strong></strong><small></small></span>';
          const img=row.firstChild;
          img.src=art.replace(/(obsessed-with-me|read-my-lips)-cover.webp$/,'$1-cover-thumb.webp');
          row.querySelector('strong').textContent=name;
          row.querySelector('small').textContent=caption;
          row.onclick=()=>window.jahntellaSelectSiteTrack(key,true);
          groups[era].append(row);
        }
        filter();
      }catch(e){loaded=false;songs.replaceChildren();status.textContent='Menu unavailable. Choose an era in the Lounge.'}
    }
    const routes={sweetieLounge:'lounge',musicMenu:'lounge',gallery:'gallery',mySweetieSpace:'space',sweetieDashboard:'space'};
    const originalTitle=document.title;
    function show(id,scroll){
      const view=Object.hasOwn(routes,id)?routes[id]:'home';
      main.dataset.jn=view;
      document.title=view==='home'?originalTitle:({lounge:'Music Lounge',gallery:'Cover Gallery',space:'My Sweetie Space'})[view]+' | Jahntella';
      if(view==='lounge')populate();
      if(view!=='home')hub.querySelectorAll('video').forEach(v=>{if(!v.paused)v.pause()});
      const active={lounge:'lounge',space:'space',home:(targets.includes(id)||id==="eraShortcuts")?'eras':'radio'}[view];
      document.querySelectorAll('[data-ss-nav]').forEach(b=>{
        if(b.dataset.ssNav===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
      });
      if(scroll){
        const dest=id==="mySweetieSpace"&&location.hash==="#mySweetieSpace"?byId(id):view!=='home'&&id!=='musicMenu'?bar:byId(id||'home');
        dest?.scrollIntoView({behavior:'instant',block:'start'});
      }
    }
    function go(id){
      if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
      show(id,true);
      nav.classList.remove('open');byId('navToggle').setAttribute('aria-expanded','false');
    }
    document.addEventListener('click',e=>{
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      const button=e.target.closest('[data-ss-nav]');
      const anchor=e.target.closest('a[href^="#"]');
      const id=button?({radio:'home',space:'mySweetieSpace',eras:'eraShortcuts',lounge:'sweetieLounge'})[button.dataset.ssNav]:anchor?.hash.slice(1);
      if(!id||!byId(id))return;
      if(button||Object.hasOwn(routes,id)||main.dataset.jn!=='home'||anchor?.closest('.jn-dropdown,#eraShortcuts,#jnReturn')){
        e.preventDefault();go(id);
      }
    });
    window.addEventListener('hashchange',()=>show(location.hash.slice(1),true));
    show(location.hash.slice(1),!!location.hash);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
