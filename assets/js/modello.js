// Orthographic solid with independently projected faces. Coordinates in model units.
function buildModel(canvas) {
 const g = canvas.getContext('2d');
 if (!g) return null;
 const TAU = Math.PI * 2;
 let seed = 314;
 function rand(){seed = seed*16807%2147483647;return seed/2147483647}
 function texture(side){
  const c=document.createElement('canvas');
  c.width=800;
  c.height=side?100:800;
  const t=c.getContext('2d'), h=c.height;
  const shade=t.createLinearGradient(0,0,800,side?0:800);
  const colors=side===1?['#6d7f8a','#253544','#0e1721','#152330','#0a1016']:
   side===2?['#06090c','#12151a','#25272a','#6a4e40','#ffc593']:
   ['#ffdaaf','#84929b','#4a5967','#23313c','#151a23'];
  colors.forEach((v,i)=>shade.addColorStop(i/4,v));
  t.fillStyle=shade;t.fillRect(0,0,800,h);
  for(let n=0;n<1500;n++){
   t.fillStyle=rand()<.5?'#00000012':'#fff8e807';
   t.fillRect(rand()*800,rand()*h,rand()*130,.8);
  }
  for(let n=0;n<35000;n++){
   t.fillStyle=rand()<.5?'#0002':'#fff1';
   t.fillRect(rand()*800,rand()*h,rand()*2,1.5);
  }
  if(side){
   for(let j=0;j<800;j+=6){
    t.fillStyle='#03060966';t.fillRect(j,1,1,98);
    if(rand()<.18){
     t.fillStyle=rand()<.2?'#ffbf6a':'#b8c2c391';
     t.fillRect(j,80,2,rand()*11);
    }
   }
   t.fillStyle='#0009';t.fillRect(0,95,800,5);
   t.fillStyle='#ffddb7aa';t.fillRect(0,0,800,1);
   return c;
  }
  for(let i=0;i<4;i++){
   t.translate(800,0);t.rotate(TAU/4);
   for(let j=0;j<90;j++){
    const x=40+j*8,dx=(400-x)*.37,y=20+rand()*65;
    t.beginPath();t.moveTo(x,10);t.lineTo(x,y);t.lineTo(x+dx,y+Math.abs(dx));t.lineTo(x+dx,242);
    t.strokeStyle=rand()<.13?'#ffc383ab':'#12172188';t.lineWidth=rand()*3+.5;t.stroke();
   }
   t.fillStyle='#ffcb95';t.fillRect(0,1,800,2);
  }
  for(let w=320;w>80;w-=12){
   t.strokeStyle=w===308?'#ffdb98':'#e0e6f140';t.strokeRect(400-w/2,400-w/2,w,w);
  }
  return c;
 }
 const surfaces=[0,1,2].map(texture);
 const hits=[];
 function face(a,b,c,material){
  g.save();
  g.transform((b[0]-a[0])/800,(b[1]-a[1])/800,(c[0]-a[0])/material.height,(c[1]-a[1])/material.height,...a);
  g.drawImage(material,0,0);g.restore();
 }
 function line(points,color,width,glow=0){
  g.beginPath();for(const p of points)g.lineTo(...p);
  if(glow>0){
   g.strokeStyle='#ff7e2322';
   for(const halo of [1,.5,.25]){g.lineWidth=width+glow*halo;g.stroke()}
  }
  g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function draw({size,ratio,turn,elevation,roll,spread,active,labels,time}){
  const pixels=Math.round(size*ratio);
  if(pixels!==canvas.width||canvas.height!==pixels){
   canvas.width=canvas.height=pixels;
  }
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,pixels,pixels);
  const unit=pixels/1000;
  g.setTransform(unit,0,0,unit,pixels/2,pixels/2);
  g.rotate(roll);
  hits.length=0;
  const {sin,cos}=Math;
  const side=440-spread*98;
  const lift=spread*11;
  for(let i=6;i>=0;i--){
   const angle=turn+(i-3)*spread*.045;
   const z=(i-3)*(60+spread*61);
   const selected=active===i;
   const shift=selected?-spread*44:0;
   function project(x,y,d){
    return [(x*cos(angle)-y*sin(angle))*side+shift,
     (x*sin(angle)+y*cos(angle))*side*sin(elevation)+(z+d)*cos(elevation)];
   }
   function corners(d){
    return [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>project(x,y,d));
   }
   const [a,b,c,d]=corners(-26), [,f,h,k]=corners(26);
   const outline=new Path2D();
   for(const p of [a,b,f,h,k,d])outline.lineTo(...p);
   outline.closePath();hits.push({i,outline});
   g.fillStyle='#090d12';g.fill(outline);
   face(a,b,d,surfaces[0]);face(d,c,k,surfaces[1]);face(c,b,h,surfaces[2]);
   line([d,c,b],'#c9e6f26e',1.25);
   line([c,h],'#ffdab985',1.3);
   line([b,f],'#ffdda0',2);
   if(i!==6 || selected){
    const lit=i===3 || selected;
    const power=lit?1:.4+.25*Math.sin(i+time);
    g.globalAlpha=power;
    const edge=[k,h,f].map(([x,y])=>[x,y+1.5]);
    line(edge,'#ff6303',lit?8:4,lit?42:16);
    line(edge,'#ffb554',lit?6:2,13);
    line(edge,'#fffed9',lit?3:1);
    g.globalAlpha=1;
   }
   if(selected && labels)line([d,c,b],'#ffd096',3,8);
   if(labels){
    g.globalAlpha=labels;
    const color=selected?'#ffb454':'#f4f3ef';
    const y=b[1]+24;
    line([[b[0]+lift,y],[347,y]],selected?color:'#f4f3ef88',1.5);
    g.fillStyle=color;g.fillRect(b[0]+lift,y-3,6,6);
    g.font='500 27px monospace';g.fillText('0'+(i+1),365,y+9);
    g.globalAlpha=1;
   }
  }
 }
 function hit(event){
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*canvas.width/rect.width,y=(event.clientY-rect.top)*canvas.height/rect.height;
  return hits.slice().reverse().find(h=>g.isPointInPath(h.outline,x,y))?.i;
 }
 return {draw,hit};
}
