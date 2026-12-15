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
  const colors=side===1?['#93a7b3','#233242','#07131f','#19242e','#070b12']:
   side===2?['#05090f','#1a1618','#392622','#8a5942','#ffe0b9']:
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
   const rim=t.createLinearGradient(0,0,0,100);
   for(const [at,color] of [[0,'#fff6dba6'],[.045,'#5f738377'],[.1,'#0d131c00'],[.64,'#090e1666'],[.87,'#ffb36622'],[.93,'#000a'],[1,'#000c']])rim.addColorStop(at,color);
   t.fillStyle=rim;t.fillRect(0,0,800,100);
   for(let j=40;j<755;j+=24){
    if(rand()>.36)continue;
    t.fillStyle='#ffbf88';t.fillRect(j,64,5,3);
   }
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
 const sparks=Array.from({length:220},()=>[rand()*TAU,rand()*105+316,rand()*490-245,rand()*1.8+.4]);
 function particles(t,front,opacity){
  g.fillStyle='#ffe0b0';
  for(const [a,r,y,size] of sparks){
   const angle=a+.16*t;
   if(front!==(Math.sin(angle)>0))continue;
   const x=r*Math.cos(angle);
   const h=y+Math.sin(angle*2)*64+Math.sin(t+a)*8;
   if(front&&Math.abs(x)<265&&Math.abs(h)<185)continue;
   g.globalAlpha=opacity*(.55+.38*Math.cos(2*t+r));
   g.fillRect(x,h,size,size);
  }
  g.globalAlpha=1;
 }
 const hits=[];
 const depths=Array(7).fill(0);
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
 function draw({size,ratio,turn,elevation,roll,spread,active,labels,time,guide,still}){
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
  if(spread<.8)particles(time,false,1-spread);
  const lift=spread*11;
  for(let i=6;i>=0;i--){
   // Fourfold symmetry keeps the two front faces visible through any rotation.
   const angle=((turn+(i-3)*spread*.045)%(Math.PI/2)+Math.PI/2)%(Math.PI/2);
   const z=(i-3)*(60+spread*61);
   const selected=active===i;
   const depth=selected?1:0;
   depths[i]+= (depth-depths[i])*(still?1:.19);
   const shift=-spread*44*depths[i];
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
    const lit=(!labels&&i===3) || selected;
    const power=lit?1:.59+.21*Math.sin(i+time);
    g.globalAlpha=power;
    const edge=[k,h,f].map(([x,y])=>[x,y+1.5]);
    line(edge,'#ff6303',lit?10:4,lit?62:18);
    if(lit){
     const glow=g.createRadialGradient(...h,1,...h,106);
     glow.addColorStop(0,'#fffbe6');
     glow.addColorStop(.09,'#ffb245ba');
     glow.addColorStop(1,'#ff641500');
     g.fillStyle=glow;
     g.fillRect(h[0]-106,h[1]-106,212,212);
    }
    line(edge,'#ffb554',lit?6:2,13);
    line(edge,'#fffed9',lit?3:1);
    g.globalAlpha=1;
   }
   if(selected && labels)line([d,c,b],'#ffd096',3,8);
   if(labels){
    g.globalAlpha=labels;
    const color=selected?'#ffb454':'#f4f3ef';
    const y=(i-3)*119;
    const start=b[0]+lift;
    line([[start,y],[Math.min(guide-14,495),y]],selected?color:'#f4f3ef66',1.45);
    g.fillStyle=color;
    g.beginPath();g.arc(start,y,selected?6:3,0,TAU);g.fill();
    g.globalAlpha=1;
   }
  }
  if(spread<.8)particles(time,true,1-spread);
 }
 function hit(event){
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*canvas.width/rect.width,y=(event.clientY-rect.top)*canvas.height/rect.height;
  return hits.slice().reverse().find(h=>g.isPointInPath(h.outline,x,y))?.i;
 }
 return {draw,hit};
}
