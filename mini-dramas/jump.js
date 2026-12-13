(() => {
 const b=document.getElementById('takeoff'), v=document.getElementById('jump'), label=b.querySelector('span');
 b.onclick=async()=>{
  b.disabled=true;
  label.textContent='Loading video…';
  try {
   const parts=await Promise.all(['aa','ab','ac','ad','ae','af'].map(async key=>{
    const r=await fetch('/mini-dramas/media/untouchable-'+key+'.bin');
    if(!r.ok) throw Error();
    return r.arrayBuffer();
   }));
   const movie=new Blob(parts,{type:'video/mp4'});
   if(movie.size!==15404421) throw Error();
   v.src=URL.createObjectURL(movie);
   v.hidden=false; v.style.display='block'; b.style.display='none';
   v.play().catch(()=>{v.controls=true});
  } catch(e) {b.disabled=false;label.textContent='Tap to retry';}
 };
})();