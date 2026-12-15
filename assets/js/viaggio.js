const $ = selector => document.querySelector(selector);
const scenes = [...document.querySelectorAll('section[data-act]')];
const body = document.body;
const menu = $('dialog[aria-label="Indice"]');
const notesDialog = $('#notes');
let current = 0, mode = 'explore', saved = 0;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
const quality = $('#quality');
try {
 if(['Balanced','Lightweight','Cinematic'].includes(localStorage.journeyQuality))
  quality.value=localStorage.journeyQuality;
} catch {}
const images=['lago','model-1',...scenes.slice(2).map(s=>s.dataset.scene)];
const entries=[...menu.querySelectorAll('.chapters a')];
const format=i=>String(i).padStart(2,'0');
function preview(i){
 const picture=$('.previewPhoto');
 picture.style.backgroundImage='url("assets/images/viaggio/'+images[i]+'.webp")';
 picture.classList.toggle('solid',images[i].startsWith('model'));
 $('.preview small').textContent=i?'Atto '+format(i)+'  /  '+scenes[i].dataset.act:'The Intelligence Journey';
 $('.preview strong').textContent=i?scenes[i].querySelector('h2').textContent:'Dentro un LLM';
}
entries.forEach((link,i)=>{
 link.onmouseenter=link.onfocus=()=>preview(i);
});
const bars=scenes.map((scene,i)=>{
 const link=document.createElement('a');
 link.href='#'+scene.id;
 link.dataset.title=format(i)+' · '+scene.dataset.act;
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
 $('#status span').textContent=format(i)+' / 10';
 $('#status b').textContent=scenes[i].dataset.act;
 entries.forEach((a,j)=>j===i?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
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
 const note=location.hash.startsWith('#note-');
 const i=scenes.findIndex(s=>(note?'#note-':'#')+s.id===location.hash);
 if(notesDialog.open)notesDialog.close();
 go(Math.max(i,0),false);
 if(note&&i>0)openNotes(i);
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
$('#menu').onclick=$('#status').onclick=()=>{
 menu.showModal();
 preview(current);
 entries[current].scrollIntoView({block:'nearest'});
};
menu.onclick=e=>{if(e.target===menu)menu.close()};
let unfolded=false,expansion=0;
const toggle=$('#unfold');
toggle.onclick=()=>{
 unfolded=!unfolded;
 toggle.setAttribute('aria-pressed',unfolded);
 toggle.querySelector('b').textContent=unfolded?'Ricomponi':'Scomponi';
 requestFrame();
};
function advance(delta){
 const destination=scenes[current+delta];
 if(!destination)return;
 if(mode!=='explore'||body.classList.contains('still'))return go(current+delta);
 history.pushState(null,'','#'+destination.id);
 destination.scrollIntoView({behavior:'smooth'});
}
$('#next').onclick=()=>advance(1);
$('#prev').onclick=()=>advance(-1);
function changeMode(next){
 const leaving=mode==='show'&&next!=='show';
 if(mode!=='show'&&next==='show')saved=current;
 mode=next;
 body.classList.toggle('present',mode==='show');
 body.classList.toggle('reading',mode==='read');
 body.classList.remove('black');
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',mode===b.id);
 document.querySelectorAll('main details').forEach(el=>el.open=mode==='read');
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
 if(notesDialog.open||menu.open||e.altKey||e.ctrlKey||e.metaKey)return;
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
 $('#pause').classList.toggle('paused',still);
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
const figure=$('figure'), canvas=$('#core');
let model;
try { model=buildModel(canvas) } catch { model=null }
body.classList.toggle('no-model',!model);
if(!model){paused=true;toggle.remove()}
const lake=$('.lake'),mist=$('.mist'),intro=$('#origine article'),dock=$('.dock');
const renderEnvironment=environment(scenes);
const grip=$('#grip');
let drag=null,yaw=0,pitch=0,shiftX=0,shiftY=0;
function rotate(x,y){
 yaw+=x;
 pitch=Math.max(-.27,Math.min(.62,pitch+y));
 requestFrame();
}
grip.ondblclick=()=>{
 shiftX=shiftY=yaw=pitch=0;
 requestFrame();
};
grip.onpointerdown=e=>{
 grip.setPointerCapture(e.pointerId);
 drag=[e.clientX,e.clientY];
};
grip.onlostpointercapture=()=>drag=null;
grip.onpointermove=e=>{
 if(!drag||!grip.hasPointerCapture(e.pointerId))return;
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
 shiftX=Math.min(.055,Math.max(-.055,shiftX+.5*dx/innerWidth));
 shiftY=Math.min(.042,Math.max(-.042,shiftY+.4*dy/innerHeight));
 rotate(dx*.009,-dy*.006);
 drag=[e.clientX,e.clientY];
};
grip.onkeydown=e=>{
 const move={ArrowRight:[.16,0],ArrowLeft:[-.16,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
 if(move){e.preventDefault();e.stopPropagation();rotate(...move)}
};
grip.onclick=e=>{if(e.detail===0)rotate(.4,0)};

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
 expansion=still?Number(unfolded):mix(expansion,Number(unfolded),.12);
 const opened=mix(.11,.94,expansion)*(1-spread)+spread;
 const focus=still?scroll:ease(clamp((scroll-.34)/.6));
 const exit=solo||still?0:clamp((height-end.bottom-2)/height);
 const fade=still?(current?0:1):1-ease(clamp((scroll-.1)*(small?3.5:2.1)));
 const t=still?0:time;
 const p=still?0:pointer;
 toggle.style.opacity=fade;
 toggle.inert=grip.inert=fade<.3||!model;
 grip.style.pointerEvents=grip.inert?'none':'auto';
 intro.style.opacity=fade;
 intro.style.pointerEvents=fade<.15?'none':'';
 intro.style.transform=still?'':'translateY('+(-scroll*height*.22)+'px)';
 lake.style.transform='scale('+(1+focus*.85+scroll*.36)+')';
 mist.style.opacity=focus;
 if(!model)return;
 const target=dock.getBoundingClientRect();
 const heroSize=(small?Math.min(width*1.06,height*(height<720?.39:.46)):Math.min(width*.5,height*.88))*(1-expansion*.18);
 const centerHeight=small?(height<720?.247:.258):.47;
 const dockSize=Math.min(target.width*1.18,target.height);
 const compact=width<=900;
 const centerX=target.left+target.width*(compact ? .29 : .38);
 const progress=solo&&current===0?0:spread;
 const size=mix(heroSize,dockSize,progress)*(1+exit*1.35);
 const heroX=width*((small?.5:.716)+shiftX*(1-expansion));
 const heroY=height*(centerHeight+shiftY*(1-expansion));
 const x=mix(heroX,centerX,progress);
 const y0=heroY+Math.sin(t)*heroSize*.009;
 const gripWidth=heroSize*(.63-expansion*.14);
 grip.style.width=gripWidth+'px';
 grip.style.height=heroSize*(.57+expansion*.25)+'px';
 grip.style.left=heroX+'px';
 grip.style.top=heroY+'px';
 const y=mix(y0,Math.min(height*(small?.39:.5),target.top+target.height/2),progress);
 // Follow the physical slot on tall pages and in a single slide.
 const lock=solo||still?progress:ease(clamp((scroll-(small?.62:.84))/(small?.23:.16)));
 const shift=target.top+target.height/2;
 const cy=still&&!current?y0+first.top:mix(y,shift,lock);
 figure.style.width=figure.style.height=size+'px';
 // Keep the text attached to its leader even on wide, shallow displays.
 const stageWidth=compact?Math.min(target.width*.43,180):target.width*.31;
 const labelStart=Math.min(target.width-stageWidth,centerX-target.left+dockSize*.47);
 dock.style.setProperty('--stage-left',labelStart+'px');
 dock.style.setProperty('--stage-width',stageWidth+'px');
 dock.style.setProperty('--step',dockSize*.119+'px');
 const guide=dockSize?(target.left+labelStart-centerX)/dockSize*1000:0;
 figure.style.transform='translate3d('+(x-size/2)+'px,'+(cy-size/2)+'px,0)';
 figure.style.opacity=1-ease(clamp((exit-.18)*3.2));
 figure.classList.toggle('pick',progress>.96&&exit<.12);
 const ratio=Math.min(quality.value==='Cinematic'?2.2:quality.value==='Lightweight'?1:1.4,(quality.value==='Cinematic'?1500:920)/size);
 model.draw({size,ratio,still,turn:yaw*(1-spread)+.64+Math.sin(t*.51)*.12+p*.16+.25*spread+exit*.32,
  elevation:Math.max(.05,.34+pitch*(1-spread)+.05*Math.sin(t*.7)-.16*opened),roll:-.24*(1-spread)*(1-expansion*.9)+.028*Math.sin(t*.52),guide,
  spread:opened*(1-ease(clamp(exit*2.9))),active:spread>.88?Number(scenes[1].dataset.phase):-1,
  labels:clamp((progress-.8)*5)*(1-exit),time:t});
}
function track(now=performance.now()){
 frame=0;
 const height=innerHeight;
 const bounds=scenes.map(scene=>scene.getBoundingClientRect());
 const still=body.classList.contains('still');
 if(mode!=='show'){
  const i=bounds.findIndex(rect=>rect.top<=height*.5&&rect.bottom>height*.5);
  if(i>=0&&i!==current)mark(i);
 }
 renderEnvironment(bounds,current,still||mode==='show',mode==='show',pointer);
 if(!still)elapsed+=Math.min(50,now-lastTime)*.00072;
 lastTime=now;
 opening(bounds,still,elapsed);

 if(!still&&current<2&&!figure.hidden&&!menu.open&&!notesDialog.open&&canvas.getBoundingClientRect().bottom>0)requestFrame();
}
canvas.onpointermove=e=>canvas.style.cursor=model?.hit(e)!==undefined?'pointer':'default';
canvas.onclick=e=>{
 const i=model?.hit(e);
 if(i===undefined)return;
 scenes[1].querySelectorAll('.stages button')[i]?.click();

};
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 pointer=e.clientX/innerWidth-.5;
 if(current>1&&!body.classList.contains('still')&&!menu.open&&!notesDialog.open){
  const world=$('#world');
  world.style.setProperty('--camera-x',(-pointer*1.6)+'vw');
  world.style.setProperty('--camera-y',(.5-e.clientY/innerHeight)*1.6+'vh');
 }
},{passive:true});
menu.addEventListener('close',requestFrame);
scenes[1].addEventListener('layerchange',requestFrame);
$('.stages').addEventListener('click',()=>{
 if(innerWidth>900)return;
 const out=scenes[1].querySelector('output');
 const delta=out.getBoundingClientRect().bottom+78-innerHeight;
 if(delta>0)window.scrollBy({top:delta,behavior:body.classList.contains('still')?'instant':'smooth'});
});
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
const picker=$('#notes select');
const reader=$('.note-body');
const topics=['Modello, AGI e ASI','Token e linguaggio','Significato e coscienza','Contesto e ragionamento','Generazione del testo','Memoria e privacy','Addestramento ed energia','Sicurezza, fonti e glossario','Diritti, lavoro ed economia','Futuro e conclusioni'];
function openNotes(i){
 if(menu.open)menu.close();
 const scene=scenes[i];
 picker.value=String(i);
 const title=scene.querySelector('h2').cloneNode(true);
 const content=scene.querySelector('.notes').cloneNode(true);
 content.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
 reader.replaceChildren(title,content);
 const headings=content.querySelectorAll(".topic > h3");
 if(headings.length>4){
  const jump=document.createElement("select");
  jump.setAttribute("aria-label","Vai a una sezione");
  jump.add(new Option("Vai a una sezione…",""));
  headings.forEach((h,n)=>jump.add(new Option(h.textContent,n)));
  jump.onchange=()=>{
   if(!jump.value)return;
   const heading=headings[jump.value];
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
   heading.scrollIntoView({block:"start"});
   jump.selectedIndex=0;
  };
  content.querySelector(".abstract").after(jump);
 }
 if(!notesDialog.open)notesDialog.showModal();
 reader.scrollTop=0;
}
picker.onchange=()=>openNotes(Number(picker.value));
notesDialog.onclose=()=>{
 if(notesDialog.open)return;
 reader.replaceChildren();
 if(location.hash.startsWith('#note-'))history.replaceState(null,'','#'+scenes[current].id);
 requestFrame();
};
notesDialog.onclick=e=>{
 if(e.clientX<notesDialog.getBoundingClientRect().left&&e.target===notesDialog)notesDialog.close();
};
document.querySelectorAll('.open-notes').forEach(button=>{
 button.onclick=()=>openNotes(current||1);
});
for(const [i,section] of scenes.entries()){
 if(!i)continue;
 picker.add(new Option(format(i)+'  /  '+topics[i-1],i));
 section.querySelector('summary').onclick=e=>{
  if(mode==='read')return;
  e.preventDefault();
  openNotes(i);
 };
 try{setupLab(section)}catch{section.querySelector('aside').hidden=true;section.querySelector('details').open=true}
}
body.classList.add('live');
applyMotion();
fromLocation();
