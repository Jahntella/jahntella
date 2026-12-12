'use strict';
const $=id=>document.getElementById(id);
const groups={Beauty:[3,38,31,34],Fashion:[20,47,46],Dance:[16,14,24,56],Motivational:[56,47,54,9]};
const tips={Beauty:['Swipe a gloss wand across the lens for the reveal.','Cut between three shades on “lips, lips, lips.”','Turn from the mirror to the camera on the beat.','Reveal the eye look with one slow blink.'],Fashion:['Walk past the lens into a second look.','Match each step to a new power look.','Use a sleeve sweep for a quick outfit change.'],Dance:['Teach the heel-toe step, then bring in the group.','Switch from a solo to a full dance floor.','Try a slow partner turn on the hook.','Move from rehearsal to the stage.'],Motivational:['Show the early mornings behind the big moment.','Cut from a setback to the comeback.','Race your last personal best.','Start in shadow and finish in sunlight.']};
const eras=['Sweet','Shine','Sparkle','Siren','Surge','Synergy'],era=i=>eras[[10,23,31,42,54,63].findIndex(end=>i<end)];
const player=$('player'),query=new URLSearchParams(location.search);
let songs,group=Object.keys(groups).find(g=>g.toLowerCase()===query.get('list'))||'',current,seconds=Number(query.get('seconds')),visible=[],lyrics;
if(![10,30,60].includes(seconds))seconds=10;
function button(label,click){
 const el=document.createElement('button');el.textContent=label;el.onclick=click;return el;
}
function art(i){let img=new Image();img.alt='';img.loading='lazy';img.src='art/'+i+'.jpg';return img}
function link(i=current){
 const url=new URL('/creators/',location.origin);
 if(group)url.searchParams.set('list',group.toLowerCase());
 if(i!==null)url.searchParams.set('song',songs[i][0]);
 url.searchParams.set('seconds',seconds);return url.href;
}
async function copy(url,what){
 try{await navigator.clipboard.writeText(url);$('notice').textContent=what+' copied.'}
 catch{window.prompt('Copy this link',url)}
}
function refresh(){
 const q=$('search').value.toLowerCase().trim(),e=$('eras').value;
 visible=(groups[group]||songs.map((_,i)=>i)).filter(i=>(!e||era(i)===e)&&songs[i].slice(0,3).join(' ').toLowerCase().includes(q));
 $('heading').textContent=(group||e&&e+' Era'||'All songs')+' ('+visible.length+')';
 $('reset').hidden=!group&&!q&&!e;$('listShare').hidden=!group;
 [...$('picks').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.name===group));
 $('tracks').replaceChildren();
 for(const i of visible){
  const row=button('',()=>{choose(i,true);$('deck').scrollIntoView({block:'nearest'})});
  const label=document.createElement('span'),desc=document.createElement('small'),arrow=document.createElement('b');
  label.textContent=songs[i][1];desc.textContent=era(i)+' Era · '+songs[i][2];label.append(desc);
  arrow.textContent='▶︎';arrow.setAttribute('aria-hidden','true');row.append(art(i),label,arrow);
  row.dataset.i=i;row.setAttribute('aria-pressed',i===current);$('tracks').append(row)
 }
 if(!visible.length)$('tracks').textContent='No matches. Try another title or choose All songs.';
}
function clock(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
function draw(){
 const canvas=$('bars'),ctx=canvas.getContext('2d'),w=canvas.clientWidth;
 if(!w||current==null)return;
 canvas.width=w*2;canvas.height=96;ctx.scale(2,2);
 const ratio=Math.min(1,player.currentTime/seconds),v=songs[current][3];
 for(let x=0;x<w;x+=4){
  const height=Math.max(3,v[Math.floor(x/w*seconds*8)]*.46);
  ctx.fillStyle=x/w<=ratio?'#ff9dc8':'#b3a3cc';ctx.fillRect(x,(48-height)/2,2.6,height)
 }
 $('seek').value=player.currentTime;$('clock').textContent=clock(Math.min(seconds,player.currentTime))+' / '+clock(seconds)
}
function start(){player.play().catch(e=>{if(e.name!=='AbortError')$('notice').textContent='Tap play again or download the MP3.'})}
function choose(i,play=false){
 player.pause();current=i;const [key,title,desc]=songs[i];
 const src='audio/'+key+'-'+seconds+'.mp3';
 player.src=src;$('save').href=src;$('save').download='Jahntella-'+key+'-'+seconds+'s.mp3';
 $('deck').hidden=false;$('cover').src='art/'+i+'.jpg';$('title').textContent=title;
 $('tag').textContent=(group?group+' / ':'')+era(i)+' Era';
 const mood=group||Object.keys(groups).find(g=>groups[g].includes(i));
 $('tip').textContent=mood?tips[mood][groups[mood].indexOf(i)]:desc;
 $('seek').max=seconds;$('notice').textContent='';
 for(let b of $('lengths').children)b.setAttribute('aria-pressed',parseInt(b.textContent)===seconds);
 document.querySelectorAll('#tracks button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.i)===i));
 document.title=title+' | Jahntella Creator HQ';history.replaceState(null,'',link());draw();if(play)start()
}
function change(g){
 group=g;$('search').value='';$('eras').value='';refresh();
 choose(g?visible[0]:current,!!g)
}
async function init(){
 songs=await(await fetch('songs.json')).json();
 for(const e of eras)$('eras').add(new Option(e+' Era',e));
 Object.entries(groups).forEach(([name,ids],j)=>{
  const b=button('',()=>change(name));b.dataset.name=name;b.style.setProperty('--bg',['#702144','#472455','#203e63','#10534f'][j]);
  const span=document.createElement('span');span.textContent=name;const small=document.createElement('small');small.textContent=ids.length+' songs';span.append(small);b.append(art(ids[0]),span);$('picks').append(b)
 });
 let id=songs.findIndex(s=>s[0]===query.get('song'));if(id<0)id=groups[group]?.[0]??3;
 if(group&&!groups[group].includes(id))group='';
 choose(id);refresh();
 $('reset').onclick=()=>change('');
 $('search').oninput=$('eras').onchange=()=>{group='';refresh();history.replaceState(null,'',link())};
 $('share').onclick=()=>copy(link(),'Clip link');$('direct').onclick=()=>copy($('save').href,'MP3 link');
 $('listShare').onclick=()=>copy(link(null),'Playlist link');
 for(let b of $('lengths').children)b.onclick=()=>{seconds=parseInt(b.textContent);choose(current,!player.paused)};
 $('play').onclick=()=>{if(player.paused){if(player.ended)player.currentTime=0;start()}else player.pause()};
 player.onplay=player.onpause=()=>{$('play').textContent=player.paused?'▶︎':'Ⅱ';$('play').setAttribute('aria-label',player.paused?'Play preview':'Pause preview')};
 player.onended=()=>{if(group){let n=visible.indexOf(current);if(n>=0&&n<visible.length-1)choose(visible[n+1],true)}};
 player.ontimeupdate=draw;window.addEventListener('resize',draw);$('seek').oninput=()=>{player.currentTime=Number($('seek').value);draw()};
 $('words').onclick=async()=>{
  const [key,title]=songs[current];$('lt').textContent=title;$('lines').textContent='Loading lyrics…';$('lyrics').showModal();
  try{lyrics??=await(await fetch('/song-lyrics.json')).json();$('lines').replaceChildren();
   for(const [label,text] of lyrics[key]){const h=document.createElement('h3');h.textContent=label;$('lines').append(h,document.createTextNode(text))}
  }catch{$('lines').textContent='Lyrics unavailable. Please try again.'}
 };
 $('close').onclick=()=>$('lyrics').close()
}
init().catch(()=>{$('notice').textContent='Music could not load. Please refresh or open the Music Lounge.'})
