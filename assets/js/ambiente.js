// The same vertices are reprojected as a wave, a tunnel and a landscape.
function environment(sections) {
 const world=document.querySelector('#world'), canvas=world.querySelector('canvas');
 const title=world.querySelector('#intertitle'), context=canvas.getContext('2d');
 const photos=sections.map(section=>{
  if(!section.dataset.scene)return null;
  const image=new Image();
  image.alt='';
  image.decoding='async';
  world.insertBefore(image,canvas);
  return image;
 });
 const words=['','','Token','Embedding','Attention','Previsione','Contesto','Addestramento','Verifica','Responsabilità','Futuro'];
 const opening=document.querySelector('.opening');
 let meshVisible=false;
 function mesh(progress,strength,x){
  if(!context)return;
  if(strength<.01){
   if(meshVisible)context.clearRect(0,0,innerWidth,innerHeight);
   meshVisible=false;
   return;
  }
  meshVisible=true;
  const width=innerWidth,height=innerHeight;
  const factor=Math.min(devicePixelRatio,1.25,1500/width);
  if(canvas.width!==Math.round(width*factor)||canvas.height!==Math.round(height*factor)){
   canvas.width=Math.round(width*factor);
   canvas.height=Math.round(height*factor);
  }
  const g=context;
  g.setTransform(factor,0,0,factor,0,0);
  g.clearRect(0,0,width,height);

  const {sin,cos,PI}=Math;
  const columns=width<700?24:46,rows=17;
  const phase=progress*PI;
  const tunnel=(1+cos(phase*1.35))/2;
  const radius=Math.max(width,height)*.58;
  let previous=[];
  g.lineWidth=.72;
  for(let j=rows;j>=0;j--){
   const row=[];
   const z=j/rows;
   const scale=1/(.55+z*2.7);
   const v=z+progress;
   g.beginPath();
   for(let i=0;i<=columns;i++){
    const u=i/columns;
    const a=2*PI*u+phase*.36+z;
    const r=radius*scale*(.86+.11*sin(5*a+v*6));
    const wave=sin(u*10+v*4)+.48*cos(u*21-v*9);
    const px=width*(.5+.09*x*z)+(1-tunnel)*(u-.5)*width*(2.1-z)+tunnel*r*cos(a);
    const py=height*.5+(1-tunnel)*height*(.45-z*.54+.13*wave)+tunnel*r*sin(a)*.67;
    row.push([px,py]);
    if(i)g.lineTo(px,py);
    else g.moveTo(px,py);
    if(previous[i]){g.lineTo(...previous[i]);g.moveTo(px,py)}
   }
   g.strokeStyle='rgba(210,234,255,'+strength*(.12+.22*(1-z))+')';
   g.stroke();
   g.fillStyle='rgba(249,231,201,'+strength*.9+')';
   for(const [a,b] of row)g.fillRect(a,b,1.65,1.65);
   previous=row;
  }
 }
 return function render(bounds,current,still,slide,pointer){
  const h=innerHeight;
  let next=sections.findIndex((s,i)=>i>=2&&bounds[i].top>0);
  if(next<0)next=sections.length;
  const p=slide?current:next-1+(next<sections.length?Math.max(0,1-bounds[next].top/h):0);
  const position=still?current:p;
  const index=Math.max(2,Math.ceil(position));
  const mix=position-Math.floor(position);
  const transition=still?0:Math.pow(Math.sin(Math.PI*mix),3);
  if(world.hidden!==(position<1))world.hidden=position<1;
  for(let i=2;i<sections.length;i++){
   const area=bounds[i],img=photos[i],section=sections[i];
   const offset=i-position;
   if(still){
    section.style.removeProperty('opacity');
    section.style.removeProperty('pointer-events');
    section.style.removeProperty('--lift');
   }
   if(!img.hasAttribute('src')&&(Math.abs(offset)<2.1||current===i))
    img.src='assets/images/viaggio/'+section.dataset.scene+'.webp';
   if(Math.abs(offset)>=1){
    if(!img.hidden)img.hidden=true;
    continue;
   }
   if(img.hidden)img.hidden=false;
   const distance=Math.abs(offset);
   img.style.opacity=offset<=0||i===2?1:1-distance;
   img.style.transform=still?'none':'translateX('+offset*(i%2?3:-3)+'%) scale('+(1+distance*.115)+')';
   const visibility=still?1:Math.max(0,Math.min(1,(.47-distance)*4.4));
   section.style.opacity=visibility;
   section.style.pointerEvents=visibility<.2?'none':'';
   section.style.setProperty('--lift',still?'0px':(-offset*h*.56)+'px');
  }
  opening.style.opacity=position<2&&!still?Math.max(0,Math.min(1,(1.48-position)*3)):1;
  if(position<=1||position>=sections.length){
   title.style.opacity=0;
   mesh(0,0,0);
   return;
  }
  if(title.dataset.index!==String(index)){
   title.dataset.index=index;
   title.querySelector('small').textContent='ATTO '+String(index).padStart(2,'0');
   title.querySelector('em').textContent=words[index];
  }
  title.style.opacity=Math.max(0,(transition-.47)*1.89);
  title.style.transform='translateY('+((.5-mix)*h*.38)+'px)';
  mesh(position,transition,pointer);
 };
}
