const canvas=document.querySelector('.cover canvas');
const model=buildModel(canvas);
let turn=.64,start;
function draw(){
 const size=canvas.clientWidth;
 if(!size||!model)return;
 model.draw({size,ratio:Math.min(devicePixelRatio,1400/size),turn,elevation:.32,
  roll:-.2,spread:.45,active:-1,labels:0,time:0,guide:0,still:true});
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 start=e.clientX;
};
canvas.onpointermove=e=>{
 if(!canvas.hasPointerCapture(e.pointerId))return;
 turn+=(e.clientX-start)*.009;
 start=e.clientX;
 draw();
};
canvas.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 turn+=e.key==='ArrowRight'?.2:-.2;
 draw();
};
new ResizeObserver(draw).observe(canvas);

for(const chapter of document.querySelectorAll('.chapter')){
 const headings=chapter.querySelectorAll('.topic > h3');
 if(headings.length<=4)continue;
 const jump=document.createElement('select');
 jump.setAttribute('aria-label','Vai a una sezione');
 jump.add(new Option('Vai a una sezione…',''));
 headings.forEach((h,n)=>jump.add(new Option(h.textContent,n)));
 jump.onchange=()=>{
  if(!jump.value)return;
  const heading=headings[jump.value];
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  heading.scrollIntoView();
  jump.selectedIndex=0;
 };
 chapter.querySelector('.abstract').after(jump);
}
function showPage(){
 const target=document.querySelector(':target');
 document.title=target?.matches('.chapter')?target.querySelector('h2').textContent+' · Dispense':'Dispense · LLM Experience';
 if(target)target.scrollIntoView();
}
window.addEventListener('hashchange',showPage);
showPage();
