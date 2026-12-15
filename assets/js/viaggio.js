const $ = selector => document.querySelector(selector);
const scenes = [...document.querySelectorAll('section[data-act]')];
const body = document.body;
const menu = $('dialog[aria-label="Indice"]');
let current = 0, mode = 'explore', saved = 0;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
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
}
function go(i,push=true){
 if(!scenes[i])return;
 mark(i);
 if(push&&location.hash!=='#'+scenes[i].id)history.pushState(null,'','#'+scenes[i].id);
 scenes[i].scrollIntoView();
 cancelAnimationFrame(frame);track();
}
function fromLocation(){
 const id=location.hash.slice(1).replace(/^note-/,'');
 const i=scenes.findIndex(scene=>scene.id===id);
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
const showButton=$('#show');
const fullscreenElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
function changeMode(next){
 const presenting=next==='show';
 if(presenting)saved=current;
 mode=next;
 body.classList.toggle('present',presenting);
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',mode===b.id);
 showButton.querySelector('span').textContent=presenting?'Esci':'Presentazione';
 showButton.setAttribute('aria-label',presenting?'Esci dalla presentazione':'Presentazione');
 // The first click should show a slide even without the Fullscreen API.
 go(presenting?Math.max(1,current):saved);
 showButton.blur();
 try{
  if(presenting){
   const root=document.documentElement;
   const enter=root.requestFullscreen||root.webkitRequestFullscreen;
   enter?.call(root)?.catch?.(()=>{});
  }else if(fullscreenElement()){
   const exit=document.exitFullscreen||document.webkitExitFullscreen;
   exit?.call(document)?.catch?.(()=>{});
  }
 }catch{
  // Keep the in-page presentation on browsers that reject fullscreen.
 }
}
showButton.onclick=()=>changeMode(mode==='show'?'explore':'show');
$('#explore').onclick=()=>{if(mode==='show')changeMode('explore')};
function fullscreenChanged(){
 if(!fullscreenElement()&&mode==='show')changeMode('explore');
}
document.addEventListener('fullscreenchange',fullscreenChanged);
document.addEventListener('webkitfullscreenchange',fullscreenChanged);
document.onkeydown=e=>{
 if(menu.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){
  if(mode!=='explore')changeMode('explore');
  return;
 }
 if(mode!=='show'||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key===' '&&e.target.closest('button,summary,a'))return;
 const delta={' ':1,ArrowRight:1,ArrowLeft:-1}[e.key];
 if(delta){e.preventDefault();go(current+delta)}
};
function applyMotion(){
 body.classList.toggle('still',paused);
 $('#pause').classList.toggle('paused',paused);
 $('#pause').setAttribute('aria-label',paused?'Riprendi animazioni':'Pausa animazioni');
 requestFrame();
}
$('#pause').onclick=()=>{
 paused=!paused;
 applyMotion();
 go(current,false);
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
let frame=0,lastTime=0,pointer=0,elapsed=0,lastLayerChange=-Infinity;
function requestFrame(){
 if(!frame&&!document.hidden)frame=requestAnimationFrame(track);
}
function opening(bounds,still,time){
 const end=bounds[1];
 const height=innerHeight,width=innerWidth;
 const first=bounds[0],solo=mode==='show';
 const inside=solo?current<2:end.bottom>0;
 const target=inside&&model?dock.getBoundingClientRect():null;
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
 // Keep the backing store stable while the model moves between scenes.
 const pixels=Math.min(920,Math.round((small?width:Math.min(width*.5,height*.88))*1.4));
 if(!size)return;
 const ratio=pixels/size;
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

 // Once the model is docked, only draw again on input or scroll.
 if(!still&&!figure.hidden&&!menu.open&&current<2&&
    (current===0||bounds[1].top>0||now-lastLayerChange<450))requestFrame();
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
 if(current>1&&!body.classList.contains('still')&&!menu.open){
  const world=$('#world');
  world.style.setProperty('--camera-x',(-pointer*1.6)+'vw');
  world.style.setProperty('--camera-y',(.5-e.clientY/innerHeight)*1.6+'vh');
 }
},{passive:true});
menu.addEventListener('close',requestFrame);
scenes[1].addEventListener('layerchange',()=>{lastLayerChange=performance.now();requestFrame()});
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
for(const section of scenes.slice(1)){
 try{setupLab(section)}catch{section.querySelector('aside').hidden=true;section.querySelector('.brief').style.display='block'}
}
body.classList.add('live');
applyMotion();
fromLocation();
