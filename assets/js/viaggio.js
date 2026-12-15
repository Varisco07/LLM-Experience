const $ = selector => document.querySelector(selector);
const scenes = [...document.querySelectorAll('section')];
const body = document.body;
const menu = $('dialog');
let current = 0, mode = 'explore', saved = 0;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
const quality = $('#quality');
try {
 if(['Balanced','Lightweight','Cinematic'].includes(localStorage.journeyQuality))
  quality.value=localStorage.journeyQuality;
} catch {}
const bars=scenes.map((scene,i)=>{
 const link=document.createElement('a');
 link.href='#'+scene.id;
 link.title=scene.dataset.act;
 link.setAttribute('aria-label',scene.dataset.act);
 $('#scale').append(link);
 return link;
});
let panel,clock=0;
function updatePanel(){
 if(!panel||panel.closed)return;
 const doc=panel.document;
 doc.querySelector('h1').textContent=scenes[current].dataset.act;
 doc.querySelector('p').textContent=scenes[current].querySelector('details p')?.textContent||'Chiedi alla classe di completare una frase.';
 doc.querySelector('h2').textContent='Poi · '+(scenes[current+1]?.querySelector('h2').textContent||'Fine');
 doc.querySelector('select').selectedIndex=current;
}
function mark(i){
 scenes[current].classList.remove('current');
 current=i;
 scenes[i].classList.add('current');
 body.classList.toggle('home',!i&&!document.hidden);
 $('#status').textContent=String(i).padStart(2,'0')+' / '+scenes[i].dataset.act;
 $('#prev').disabled=!i;
 $('#next').disabled=i===scenes.length-1;
 bars.forEach((bar,j)=>{
  bar.classList.toggle('past',j<=i);
  if(i===j)bar.setAttribute('aria-current','step');
  else bar.removeAttribute('aria-current');
 });
 updatePanel();
}
function go(i,push=true){
 if(!scenes[i])return;
 mark(i);
 if(push&&location.hash!=='#'+scenes[i].id)history.pushState(null,'','#'+scenes[i].id);
 scenes[i].scrollIntoView();
 cancelAnimationFrame(frame);track();
}
function fromLocation(){
 const i=scenes.findIndex(s=>'#'+s.id===location.hash);
 go(Math.max(i,0),false);
}
window.onpopstate=fromLocation;
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(!link)return;
 event.preventDefault();
 if(menu.open)menu.close();
 const i=scenes.findIndex(scene=>scene.id===link.hash.slice(1));
 if(link.matches('.cta')&&mode==='explore'&&!body.classList.contains('still')){
  history.pushState(null,'',link.hash);
  scenes[i].scrollIntoView({behavior:'smooth'});
 }else go(i);
 if(i>=0){scenes[i].tabIndex=-1;scenes[i].focus({preventScroll:true})}
});
$('#menu').onclick=()=>menu.showModal();
$('#next').onclick=()=>go(current+1);
$('#prev').onclick=()=>go(current-1);
function changeMode(next){
 const leaving=mode==='show'&&next!=='show';
 if(mode!=='show'&&next==='show')saved=current;
 mode=next;
 body.classList.toggle('present',mode==='show');
 body.classList.toggle('reading',mode==='read');
 body.classList.remove('black');
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',mode===b.id);
 document.querySelectorAll('details').forEach(el=>el.open=mode==='read');
 if(mode==='show')document.documentElement.requestFullscreen?.().catch(()=>{});
 else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 applyMotion();
 go(leaving?saved:current);
 if(mode==='show')document.activeElement.blur();
}
for(const button of document.querySelectorAll('nav button')){
 button.onclick=()=>changeMode(button.id===mode?'explore':button.id);
}
document.onfullscreenchange=()=>{
 if(!document.fullscreenElement&&mode==='show')changeMode('explore');
};
document.onkeydown=e=>{
 if(menu.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){
  if(body.classList.contains('black'))body.classList.remove('black');
  else if(mode!=='explore')changeMode('explore');
  return;
 }
 if(mode!=='show'||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key===' '&&e.target.closest('button,summary,a'))return;
 const delta={' ':1,ArrowRight:1,ArrowLeft:-1}[e.key];
 if(delta){e.preventDefault();go(current+delta)}
};
function applyMotion(){
 body.classList.toggle('still',paused||quality.value==='Lightweight'||mode==='read');
 requestFrame();
 const still=body.classList.contains('still');
 $('#pause').disabled=mode==='read';
 $('#pause').textContent=still?'▷':'II';
 $('#pause').setAttribute('aria-label',still?'Riprendi animazioni':'Pausa animazioni');
}
$('#pause').onclick=()=>{
 if(quality.value==='Lightweight'){
  quality.value='Balanced';
  try{localStorage.journeyQuality=quality.value}catch{}
 }
 paused=!body.classList.contains('still');
 applyMotion();go(current,false);
};
quality.onchange=()=>{
 try{localStorage.journeyQuality=quality.value}catch{}
 applyMotion();go(current,false);
};
const figure=$('figure'), canvas=$('canvas');
let model;
try { model=buildModel(canvas) } catch { model=null }
body.classList.toggle('no-model',!model);
if(!model)paused=true;
const lake=$('.lake'),mist=$('.mist'),intro=$('#origine article'),dock=$('.dock');
const passages=[...document.querySelectorAll('.sequence')];
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>x*x*(3-2*x);
const mix=(x,y,n)=>x+(y-x)*n;
let frame=0,lastTime=0,pointer=0,elapsed=0;
function requestFrame(){
 if(!frame&&!document.hidden)frame=requestAnimationFrame(track);
}
function opening(bounds,still,time){
 const end=bounds[1];
 const height=innerHeight,width=innerWidth;
 const first=bounds[0],solo=mode==='show';
 if(mode==='read'){
  intro.style.removeProperty('opacity');
  intro.style.removeProperty('pointer-events');
  intro.style.removeProperty('transform');
 }
 const inside=mode!=='read'&&(solo?current<2:end.bottom>0);
 figure.hidden=!model||!inside;
 if(!inside)return;
 const small=width<=900&&!(width>height&&height<=540);
 const scroll=solo||still?(current>=1?1:0):clamp(1-end.top/first.height);
 const spread=still?scroll:ease(clamp((scroll-.12)/.84));
 const focus=still?scroll:ease(clamp((scroll-.34)/.6));
 const exit=solo||still?0:clamp((height-end.bottom-2)/height);
 const fade=still?1:1-ease(clamp((scroll-.1)*(small?3.5:2.1)));
 const t=still?0:time;
 const p=still?0:pointer;
 intro.style.opacity=fade;
 intro.style.pointerEvents=fade<.15?'none':'';
 intro.style.transform=still?'':'translateY('+(-scroll*height*.22)+'px)';
 lake.style.transform='scale('+(1+focus*.85+scroll*.36)+')';
 mist.style.opacity=focus;
 if(!model)return;
 const target=dock.getBoundingClientRect();
 const heroSize=small?Math.min(width*1.04,height*.54):Math.min(width*.47,height*.83);
 const dockSize=Math.min(target.width*1.07,target.height);
 const progress=solo&&current===0?0:spread;
 const size=mix(heroSize,dockSize,progress)*(1+exit*1.35);
 const x=mix(width*(small?.51:.723),target.left+target.width/2,progress);
 const y0=height*(small?.287:.457)+Math.sin(t)*heroSize*.012;
 const y=mix(y0,Math.min(height*(small?.39:.5),target.top+target.height/2),progress);
 // Follow the physical slot on tall pages and in a single slide.
 const lock=solo||still?progress:ease(clamp((scroll-(small?.62:.84))/(small?.23:.16)));
 const shift=target.top+target.height/2;
 const cy=still&&!current?y0+first.top:mix(y,shift,lock);
 figure.style.width=figure.style.height=size+'px';
 figure.style.transform='translate3d('+(x-size/2)+'px,'+(cy-size/2)+'px,0)';
 figure.style.opacity=1-ease(clamp((exit-.18)*3.2));
 figure.classList.toggle('pick',progress>.96&&exit<.12);
 const ratio=Math.min(quality.value==='Cinematic'?2.2:quality.value==='Lightweight'?1:1.4,(quality.value==='Cinematic'?1500:920)/size);
 model.draw({size,ratio,turn:.64+Math.sin(t*.51)*.12+p*.14+.25*spread+exit*.32,
  elevation:.34+.05*Math.sin(t*.7)-.16*spread,roll:-.205*(1-spread)+.035*Math.sin(t*.52),
  spread:spread*(1-ease(clamp(exit*2.9))),active:spread>.88?Number(scenes[1].dataset.phase):-1,
  labels:clamp((progress-.8)*5)*(1-exit),time:t});
}
function track(now=performance.now()){
 frame=0;
 const height=innerHeight;
 const bounds=scenes.map(scene=>scene.getBoundingClientRect());
 const still=body.classList.contains('still');
 let interlude=false;
 if(mode!=='show'){
  const i=bounds.findIndex(rect=>rect.top<=height*.45&&rect.bottom>height*.45);
  if(i>=0&&i!==current)mark(i);
  for(const passage of passages){
   const rect=passage.getBoundingClientRect();
   if(still||rect.bottom<=0||rect.top>=height)continue;
   const chapter=passage.querySelector("section");
   if(rect.top<height*.45&&chapter.getBoundingClientRect().top>height*.45){
    interlude=true;
    const before=scenes.indexOf(chapter)-1;
    if(current!==before)mark(before);
   }
   const progress=clamp((height-rect.top)/(3*height));
   passage.style.setProperty('--shade',ease(clamp((progress-.52)/.36))*.66);
   passage.querySelector('img').style.transform='scale('+(1+progress**2*.96)+')';
   const text=passage.querySelector('.caption');
   text.style.opacity=clamp((progress-.1)*4)*clamp((.72-progress)*6);
   text.style.transform='translateY('+((.4-progress)*height*.54)+'px)';
  }
 }
 body.classList.toggle('light',!interlude&&[2,5,8].includes(current));
 for(let j=2;j<scenes.length;j++){
  const rect=bounds[j];
  if(!rect.height||rect.bottom<0||rect.top>height)continue;
  const distance=still||mode==='show'?0:Math.min(1,rect.top/height);
  const scene=scenes[j],image=scene.querySelector('img');
  if(image)image.style.transform='scale('+(1+Math.abs(distance)*.32)+')';
  scene.querySelector('aside').style.transform='translateY('+distance*height*.08+'px)';
  scene.querySelector('article').style.transform='translateY('+distance*height*.035+'px)';
 }
 if(!still)elapsed+=Math.min(50,now-lastTime)*.00072;
 lastTime=now;
 opening(bounds,still,elapsed);

 if(!still&&current<2&&!figure.hidden&&!menu.open)requestFrame();
}
canvas.onpointermove=e=>canvas.style.cursor=model?.hit(e)!==undefined?'pointer':'default';
canvas.onclick=e=>{
 const i=model?.hit(e);
 if(i===undefined)return;
 scenes[1].querySelectorAll('.lab button')[i]?.click();
 if(innerWidth<=900){
  const out=scenes[1].querySelector('output');
  if(out.getBoundingClientRect().bottom>innerHeight-65)
   out.scrollIntoView({block:'end',behavior:body.classList.contains('still')?'instant':'smooth'});
 }
};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')pointer=e.clientX/innerWidth-.5},{passive:true});
menu.addEventListener('close',requestFrame);
scenes[1].addEventListener('layerchange',requestFrame);
addEventListener('scroll',requestFrame,{passive:true});
addEventListener('resize',requestFrame);
if(window.ResizeObserver)new ResizeObserver(requestFrame).observe($('main'));
motion.addEventListener?.('change',e=>{
 paused=e.matches;
 applyMotion();
 go(current,false);
});
document.onvisibilitychange=requestFrame;
$('#director').onclick=()=>{
 menu.close();
 panel=window.open('','regia','popup,width=600,height=660');
 if(!panel)return;
 const doc=panel.document;
 doc.body.innerHTML='<h1></h1><p></p><h2></h2><select aria-label="Scena"></select><hr><time></time><br>';
 doc.body.style='font:20px/1.5 system-ui;margin:6%;background:#eef1ff';
 scenes.forEach(s=>doc.querySelector('select').add(new Option(s.dataset.act)));
 doc.querySelector('select').onchange=e=>go(e.target.selectedIndex);
 for(const [text,fn] of Object.entries({
  Indietro:()=>go(current-1),Avanti:()=>go(current+1),
  'Oscura / mostra':()=>body.classList.toggle('black'),
  'Pausa / riprendi':()=>$('#pause').click(),
  'Ripeti':()=>scenes[current].querySelector('.reset')?.click()
 })){
  const b=doc.createElement('button');b.textContent=text;b.style='padding:12px;font:inherit';b.onclick=fn;doc.body.append(b);
 }
 clearInterval(clock);
 const start=Date.now();
 clock=setInterval(()=>{
  if(panel.closed){clearInterval(clock);body.classList.remove('black');return}
  doc.querySelector('time').textContent=new Date(Date.now()-start).toISOString().slice(11,19);
 },500);
 updatePanel();
};
for(const section of scenes.slice(1)){
 const notes=section.querySelector('details');
 notes.addEventListener('toggle',()=>{
  if(!notes.open||mode==='read'||section!==scenes[current])return;
  const panel=notes.getBoundingClientRect();
  const bar=$('footer').offsetHeight;
  const extra=Math.min(panel.bottom+bar+16-innerHeight,panel.top-bar-12);
  if(extra>0)window.scrollBy({top:extra,behavior:body.classList.contains('still')?'instant':'smooth'});
 });
 try{setupLab(section)}catch{section.querySelector('aside').hidden=true;section.querySelector('details').open=true}
}
body.classList.add('live');
applyMotion();
fromLocation();
