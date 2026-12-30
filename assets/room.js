/* Heristone 59B • millimetres, local x east, +z south, +y up. */
(function(){
'use strict';
window.mountRoom3D=function(container,room,lang='en'){
 const T=window.THREE,ko=lang==='ko',W=room.w,D=room.d,H=2380;
 const V=(a,b,c)=>new T.Vector3(a,b,c),PI=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const root=document.createElement('div');
 root.style.cssText='position:relative;width:100%;height:100%;min-height:0;display:block;overflow:hidden;isolation:isolate;user-select:none;-webkit-user-select:none;background:radial-gradient(ellipse at 52% 36%,#f8f7f2 12%,#eeeae2 73%,#e9e6df)';
 root.className='room3d-root';container.appendChild(root);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,8,65000);
 let renderer;
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}
 catch(e){root.remove();throw e}
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;
 canvas.tabIndex=0;canvas.setAttribute('aria-label',ko?'3D 보기. 방향키를 이용해 회전하세요.':'3D view. Use the arrow keys to rotate.');
 canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline-offset:-4px';root.appendChild(canvas);
 const materials=new Map(),geos=new Map(),textures=new Set();
 let seed=4165; const rnd=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
 const floorTile=room.id.startsWith('bath')||['balcony','entry','ac','utility'].includes(room.id);
 function paint(size,draw){
  const c=document.createElement('canvas'); c.width=c.height=size;
  draw(c.getContext('2d'),size);
  const tx=new T.CanvasTexture(c);tx.anisotropy=4;tx.colorSpace=T.SRGBColorSpace;textures.add(tx);return tx;
 }
 const woodMap=paint(512,(c,s)=>{
  c.fillStyle='#ddc7a7';c.fillRect(0,0,s,s);
  for(let i=0;i<680;i++){
   let x=rnd()*s,y=rnd()*s,len=rnd()*400+70;
   c.lineWidth=rnd()*1.6+.5;c.strokeStyle=i%3?'rgba(89,50,8,.059)':'rgba(255,248,211,.21)';
   for(const dx of [0,-s]){c.beginPath();c.moveTo(x+dx,y);c.quadraticCurveTo(x+dx+len*.45,y+(rnd()-.5)*6,x+dx+len,y);c.stroke()}
  }
 });
 const linenMap=paint(256,(c,s)=>{
  c.fillStyle='#faf9f6';c.fillRect(0,0,s,s);
  for(let k=0;k<s;k+=2){c.fillStyle='rgba(90,64,35,.026)';c.fillRect(k,0,1,s);c.fillRect(0,k,s,1)}
  for(let i=0;i<12000;i++){c.fillStyle='rgba(56,46,39,'+rnd()*.073+')';c.fillRect(rnd()*s,rnd()*s,1,1)}
 });
 const floorMap=paint(1024,(c,s)=>{
  c.fillStyle='#b4a89b';c.fillRect(0,0,s,s);
  const hx=s/(floorTile?Math.round(W/490):Math.max(2,Math.round(W/1570))),hy=s/(floorTile?Math.round(D/490):Math.max(6,Math.round(D/158)));
  const gap=floorTile?1.8:1.1;
  for(let j=0;j<s-1;j+=hy){
   let start=floorTile?0:-rnd()*hx;
   for(let i=start;i<s-1;i+=hx){
    c.fillStyle=floorTile?'hsl(37,11%,'+(79+rnd()*4)+'%)':'hsl('+(33+rnd()*3)+',36%,'+(76+rnd()*5)+'%)';c.fillRect(i,j,hx-gap,hy-gap);
    if(!floorTile){
      c.globalAlpha=.42;c.drawImage(woodMap.image,i,j,hx-gap,hy-gap);c.globalAlpha=1;
      c.fillStyle='#ffffff47'; c.fillRect(i,j,hx-gap,1);
    }
   }
  }
  for(const v of [0,1]){
   let g=v?c.createLinearGradient(0,0,s,0):c.createLinearGradient(0,0,0,s);
   for(const [p,a] of [[0,.42],[.02,.18],[.05,.08],[.18,0],[.8,0],[.95,.09],[.98,.18],[1,.38]])g.addColorStop(p,'rgba(67,48,29,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,s,s);
  }
 });
 const vista=paint(384,(c,s)=>{
  const sky=c.createLinearGradient(0,0,0,s);
  sky.addColorStop(0,'#cedfe8');sky.addColorStop(.62,'#fffef6');sky.addColorStop(1,'#d5dccc');c.fillStyle=sky;c.fillRect(0,0,s,s);
  for(let l=0;l<2;l++){for(let j=0;j<s;j+=45){
   const h=40+Math.floor(80*rnd()+l*26);
   c.fillStyle=l?'#d9ded9':'#e6e8e5';c.fillRect(j,s-h,39+16*rnd(),h);
   c.fillStyle='#bbcfcf88';for(let k=6;k<h;k+=11)for(let o=5;o<40;o+=10)c.fillRect(j+o,s-h+k,5,5)
  }}
  c.fillStyle='#fffcf444';c.fillRect(0,0,s,s);
 });
 const soft=paint(128,(c,s)=>{
  let grad=c.createRadialGradient(64,64,3,64,64,63);
  grad.addColorStop(0,'#ffffffbe');grad.addColorStop(.5,'#ffffff78');grad.addColorStop(1,'#ffffff00');c.fillStyle=grad;c.fillRect(0,0,s,s)
 });
 const wallMap=paint(192,(c,s)=>{
  c.fillStyle='#fffefa';c.fillRect(0,0,s,s);
  let side=c.createLinearGradient(0,0,s,0);side.addColorStop(0,'#7155391a');side.addColorStop(.12,'#76604700');side.addColorStop(.84,'#6d584400');side.addColorStop(1,'#73594118');
  c.fillStyle=side;c.fillRect(0,0,s,s);
  let low=c.createLinearGradient(0,0,0,s);low.addColorStop(0,'#5144310c');low.addColorStop(.19,'#55453400');low.addColorStop(.73,'#57493307');low.addColorStop(.94,'#54453321');low.addColorStop(1,'#53422d42');
  c.fillStyle=low;c.fillRect(0,0,s,s)
 });
 const material=(color,kind='flat')=>{
  if(color&&color.isMaterial)return color;
  let k=color+'-'+kind;
  if(!materials.has(k)){
   let map=kind==='wood'?woodMap:kind==='fabric'?linenMap:kind==='floor'?floorMap:kind==='wall'?wallMap:null;
   let m=kind==='sky'?new T.MeshBasicMaterial({map:vista}):kind==='shade'?new T.MeshBasicMaterial({map:soft,color:0x49392a,transparent:true,depthWrite:false,opacity:color}):
      new T.MeshStandardMaterial({color,map,roughness:kind==='metal'?.39:.86,metalness:kind==='metal'?.23:0});
   materials.set(k,m)
  }
  return materials.get(k)
 };
 const cloth=color=>material(color,'fabric');
 const oak=material(0xfffcf5,'wood'),honey=material(0xe8d0b9,'wood'),darkWood=material(0xc0987e,'wood'),cream=0xf9f6ee,white=0xfffefb,slate=0x464846,bronze=material(0xa68359,'metal'),stone=0xd4cfc3,navy=0x4e6973;
 const sage=room.id==='b3'?0xcb8876:room.id==='primary'?0xaba398:room.id==='living'?0x828f7a:0x87a292;
 const linen=cloth(0xf7f4ec),taupe=cloth(0xcdc6b9),accent=cloth(sage);
 function group(parent,x=0,y=0,z=0,turn=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=turn;parent.add(g);return g
 }
 function boxGeo(w,h,d,r){
  r=clamp(r||0,0,Math.min(w,h,d)*.49);
  const key=[w,h,d,r].join(':');
  if(geos.has(key))return geos.get(key);
  let n=r?5:1;
  const g=new T.BoxGeometry(w,h,d,n,n,n);
  if(r){
   let {position:p,normal:nm}=g.attributes;
   for(let i=0;i<p.count;i++){
    const v=V(p.getX(i),p.getY(i),p.getZ(i)),axes=['x','y','z'],origin=V(0,0,0),dir=V(0,0,0);
    for(let a=0;a<3;a++){let k=axes[a],m=[w,h,d][a]/2;
     origin[k]=Math.sign(v[k])*(m-r);dir[k]=Math.sign(v[k])*Math.max(0,(Math.abs(v[k])/m-.2)*1.25);
    }
    dir.normalize();origin.addScaledVector(dir,r);p.setXYZ(i,origin.x,origin.y,origin.z);nm.setXYZ(i,dir.x,dir.y,dir.z);
   }
  }
  geos.set(key,g);return g
 }
 function mesh(parent,geo,m,x,y,z,cast=true){
  const o=new T.Mesh(geo,material(m));o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;
 }
 // Furniture sits on the local origin, faces local +Z. All vertical dimensions start at the base.
 function box(g,x,z,y,w,d,h,m,r=0,cast=true){
  if(!(w>0&&d>0&&h>0))return;
  return mesh(g,boxGeo(w,h,d,r),m,x,y+h*.5,z,cast)
 }
 function primitive(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key)}
 function cyl(g,x,z,y,r,h,m,r2=r){
  const geom=primitive([r,h,r2,'cyl'].join('_'),()=>new T.CylinderGeometry(r2,r,h,24));
  return mesh(g,geom,m,x,y+h/2,z);
 }
 function blob(g,x,z,y,w,d,h,m){
  const o=mesh(g,primitive('sphere',()=>new T.SphereGeometry(1,16,12)),m,x,y,z);o.scale.set(w/2,h/2,d/2);return o
 }
 function rod(g,x,y,z,u,v,k,r,m){
  const dir=V(u-x,v-y,k-z),len=dir.length();
  const o=mesh(g,primitive('stick',()=>new T.CylinderGeometry(1,1,1,10)),m,(u+x)/2,(v+y)/2,(k+z)/2);
  o.scale.set(r,len,r);o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return o
 }
 function contact(g,x,z,y,w,d,op=.42){
  const o=mesh(g,primitive('plane',()=>new T.PlaneGeometry(1,1)),material(op,'shade'),x,y,z,false);
  o.scale.set(w,d,1);o.rotation.x=-PI/2;o.receiveShadow=false;return o
 }
 const cut=room.cut&&room.cut[0];
 const floorSlab=(x,z,w,d)=>{
  box(scene,x+w/2,z+d/2,-102,w,d,100,0xc2b49e,0,false);
  const g=new T.BoxGeometry(w,4,d);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+uv.getX(i)*w)/W,1-(z+(1-uv.getY(i))*d)/D);
  geos.set('floor'+x+'-'+z,g);mesh(scene,g,material(0xffffff,'floor'),x+w/2,-2,z+d/2,false)
 };
 if(cut){
  const [x,z,w,d]=cut;
  floorSlab(w,0,W-w,D);floorSlab(0,z===0?d:0,w,D-d);
 }else floorSlab(0,0,W,D);
 contact(scene,W/2,D/2,-110,W*1.73,D*1.73,.44);
 const edges={N:[W/2,0,0,W],E:[W,D/2,-PI/2,D],S:[W/2,D,PI,W],W:[0,D/2,PI/2,D]};
 const wallGroups={},open=room.open||({living:['N'],kitchen:['S','E'],hall:['N','S'],entry:['W']}[room.id]||[]);
 const toSide=(x,y,X,Y)=>Math.abs(x-X)<1?(x<W/2?'W':'E'):(y<D/2?'N':'S');
 for(const [side,[x,z,a,len]] of Object.entries(edges)){
  if(open.includes(side))continue;
  const wall=wallGroups[side]=group(scene,x,0,z,a),gaps=[];
  for(const arr of [...(room.doors||[]),...(room.windows||[])]){
   const [x0,y0,x1,y1,sill]=arr;
   if(toSide(x0,y0,x1,y1)!==side)continue;
   let center=side==='N'?(x0+x1-W)/2:side==='S'?(W-x0-x1)/2:side==='E'?(y0+y1-D)/2:(D-y0-y1)/2;
   const span=Math.hypot(x1-x0,y1-y0);
   const l=clamp(center-span/2,-len/2,len/2),r=clamp(center+span/2,-len/2,len/2);
   if(r>l)gaps.push({l,r,sill,door:arr.length>=6});
  }
  let last=-len/2,end=len/2;
  if(cut){
    const [x,z,w,d]=cut;
    if(side==='N'&&!z||side==='S'&&z){
      // Near wall returns on the stepped service rooms.
      const a=side==='N'?-len/2:len/2-w;
      if(side==='N')last+=w;else end-=w;
      box(wall,a+w/2,d-38,0,w,76,H,0xeceae5,0,false);
      box(wall,a+w/2,d+5,0,w,10,62,0xd5d0c4,0,false)
    }
    if(side==='W'){
      const a=!z?len/2-d:-len/2;
      if(!z)end-=d;else last+=d;
      box(wall,a+d/2,w-38,0,d,76,H,0xeceae5,0,false);
      box(wall,a+d/2,w+5,0,d,10,62,0xd5d0c4,0,false)
    }
  }
  function plaster(l,r,b,h){
   if(r-l<1||h<1)return;
   box(wall,(l+r)/2,-38,b,r-l,76,h,material(floorTile?0xeceae5:0xf8f5ef,'wall'),0,false);
   if(!b)box(wall,(l+r)/2,6,1,r-l,14,62,0xd5d0c4,0,false);
  }
  const start=last;
  for(const {l,r,sill,door} of gaps.sort((a,b)=>a.l-b.l)){
   plaster(last,l,0,H);
   const top=door?2090:2170,low=door?0:sill,span=r-l,cx=(l+r)/2;
   plaster(l,r,top,H-top);if(low>0)plaster(l,r,0,low);
   if(door){
    box(wall,cx,-41,0,span,28,2090,0xdbcfc0,0,false);
    box(wall,cx,-22,14,span-60,19,2040,0xeee5d7,0,false);
    for(const xx of [l,r])box(wall,xx,-27,0,46,85,2130,cream,0,false);
    box(wall,cx,-27,2080,span+46,85,50,cream,0,false);
    rod(wall,r-116,950,8,r-116,950,52,14,bronze);rod(wall,r-115,950,52,r-238,950,52,10,bronze)
   }else{
    box(wall,cx,-52,low,span,12,top-low,material(white,'sky'),0,false);
    for(const xx of [l+18,r-18,cx])box(wall,xx,-8,low,37,65,top-low,cream,0,false);
    for(const zz of [low,top-36])box(wall,cx,-8,zz,span,70,36,white,0,false);
    if(low>0)box(wall,cx,0,low-25,span+66,150,30,cream,0,false);
    if(!floorTile){
      box(wall,cx,10,top+25,span+52,88,46,stone,4,false);
      for(let j=0;j<7;j++)box(wall,cx,22,top-19-j*15,span-8,55,13,0xeee8da,3,false);
    }
   }
   last=r;
  }
  plaster(last,end,0,H);
  box(wall,(start+end)/2,-38,H,end-start,76,7,0xd9d4c9,0,false)
 }
 const ceiling=box(scene,W/2,D/2,H+5,W+30,D+30,10,0xf8f7f4,0,false);
 const palette=[0xc2b59c,0x8d9d90,0xc38268,0xb7c2c9,0xf5e8d4,0x526474,0x697968];
 function books(g,left,z,base,amount,factor=1){
  if(room.opt==='D'&&room.id==='b3'){
    for(let j=0;j<4;j++)box(g,left+162,z,base+j*48,315,214,47,cloth(palette[(j+2)%palette.length]),19);
    return
  }
  let pos=left;
  for(let j=0;j<amount;j++){
   const w=(23+rnd()*21)*factor,h=(135+rnd()*90)*factor,d=135*factor;
   box(g,pos+w/2,z,base,w,d,h,palette[j%palette.length],3);
   if(j%3!==1)box(g,pos+w/2,z+d/2,base+31,w*.72,2,6,cream);
   pos+=w+3
  }
 }
 function plant(g,x,z,y,s=1){
  cyl(g,x,z,y,61*s,114*s,0xb46f4f,84*s);cyl(g,x,z,y+113*s,75*s,8*s,darkWood);
  for(let i=0;i<11;i++){
    const a=i*2.41,r=(35+rnd()*67)*s,h=(80+rnd()*145)*s;
    const u=x+r*Math.sin(a),v=z+r*Math.cos(a);
    rod(g,x,y+108*s,z,u,y+113*s+h,v,2.6*s,0x53613d);
    let leaf=blob(g,u,v,y+110*s+h,58*s,22*s,127*s,[0x6c814e,0x425f48,0x93a572][i%3]);leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.46+rnd()*.72;
  }
 }
 function cabinet(g,w,d,h,drawers,woodfront=false){
  const pl=Math.min(86,h*.16),front=woodfront?oak:cream;
  box(g,0,0,0,w-50,d-50,pl,honey);
  box(g,0,-10,pl,w,d-20,h-pl-12,0xcfc7b5,4);
  const n=drawers?Math.max(1,Math.round(h/245)):Math.max(1,Math.round(w/490));
  for(let i=0;i<n;i++){
   const u=drawers?w:w/n,b=drawers?(h-pl-18)/n:h-pl-18,x=drawers?0:(i+.5)*u-w/2,y=drawers?pl+i*b:pl;
   box(g,x,d/2-9,y+2,u-5,21,b-5,front,3);
   if(drawers||h<1100)box(g,x,d/2+12,y+b-45,Math.min(w*.24,120),18,11,bronze,3);
   else box(g,x+(i%2?-1:1)*(u/2-47),d/2+13,y+b*.37,16,26,Math.min(315,b*.41),honey,6)
  }
  box(g,0,0,h-15,w,d,15,oak,3)
 }
 // Two-tone botanical prints are decorative wall finishes only.
 function printAt(wall,x,y,w,h,tone){
   const g=wallGroups[wall];if(!g)return;
   const img=paint(256,(c,s)=>{
    c.fillStyle='#f3eee3';c.fillRect(0,0,s,s);
    c.fillStyle=tone?'#ca8262':'#b69f73';c.beginPath();c.arc(tone?167:93,90,39,0,PI*2);c.fill();
    c.fillStyle=tone?'#b5beaa':'#e1c2ab';c.beginPath();c.moveTo(0,141);c.bezierCurveTo(70,65,172,214,256,85);c.lineTo(256,256);c.lineTo(0,256);c.fill();
    c.fillStyle=tone?'#5b7368':'#876d61';c.beginPath();c.moveTo(0,209);c.bezierCurveTo(79,124,186,210,256,143);c.lineTo(256,256);c.lineTo(0,256);c.fill()
   });
   const mat=new T.MeshStandardMaterial({map:img,roughness:1});materials.set(img.uuid,mat);
   box(g,x,4,y,w,8,h,honey,1,false);box(g,x,10,y+12,w-24,8,h-24,white,1,false);box(g,x,15,y+52,w-104,4,h-104,mat,0,false)
 }
 const opt=room.opt;
 if(room.id==='primary'){
   if(opt==='B')printAt('N',250,1120,635,580,true);
   else if(opt!=='D')for(let s of [-1,1])printAt('E',s*277,1110,480,564,s<0)
 }
 if((room.id==='b2'||room.id==='b3')&&opt==='A')printAt(room.id==='b2'?'N':'S',room.id==='b2'?-610:610,1135,520,577,room.id==='b2');
 if(room.id==='b2'&&opt==='B'){printAt('N',-680,1150,505,559,true);printAt('S',680,1150,505,559,false)}
 if((room.id==='b2'||room.id==='b3')&&opt==='C')printAt(room.id==='b2'?'N':'S',room.id==='b2'?665:-665,1120,610,590,room.id==='b2');
 if(room.id==='living'&&opt==='A')printAt('W',300,1200,790,654,false);
 if(room.id==='living'&&opt==='D')printAt('E',100,1230,850,671,true);
 const items=room.items||[],targets=[];
 const angle={S:0,E:PI/2,W:-PI/2,N:PI};
 for(const item of items){
  const {x,y,z=0,front='S',type}=item,turn=angle[front]||0,swap=front==='E'||front==='W';
  const w=swap?item.d:item.w,d=swap?item.w:item.d,h=item.h||750;
  const g=group(scene,x+item.w/2,z,y+item.d/2,turn);g.userData.proposal=item;targets.push(g);
  if(z<70&&type!=='rug')contact(g,0,0,2,w*1.48,d*1.5,.5);
  const feet=(base,size=39,gap=35,m=honey)=>{
   for(const s of [-1,1])for(const t of [-1,1])box(g,s*(w/2-gap),t*(d/2-gap),0,size,size,base,m,3)
  };
  if(type==='bed'&&h===390){
   box(g,0,0,22,w-52,d-52,103,honey,11);
   box(g,0,0,98,w,d,79,oak,12);
   box(g,0,-d/2+19,0,w,38,388,oak,12);
   box(g,0,21,175,w-26,d-75,115,linen,32);
   box(g,0,d*.11,285,w-19,d*.7,22,accent,9);
  }else if(type==='bed'){
   const b=Math.min(h*.5,305);
   box(g,0,0,38,w-66,d-58,b-38,honey,15);
   box(g,0,0,b-42,w,d,58,oak,11);
   box(g,0,-d/2+26,0,w,52,Math.max(635,h+78),oak,19);
   box(g,0,20,b+12,w-50,d-110,160,linen,39);
   box(g,0,145,b+120,w-18,d-330,109,cloth(0xf9f5ef),45);
   box(g,0,-d/2+480,b+198,w-24,173,67,taupe,28);
   const n=w>=1370?2:1;
   for(let j=0;j<n;j++){
    const x=(j+.5)*w/n-w/2;
    box(g,x,-d/2+257,b+168,w/n*.79,366,136,linen,67).rotation.x=.12;
    box(g,x,-d/2+356,b+211,w/n*.55,229,108,accent,48).rotation.x=.24
   }
   box(g,0,d/2-307,b+225,w-8,398,45,accent,19);
   for(let s of [-1,1])for(let k=0;k<3;k++)box(g,0,d/2-307+s*(118+k*11),b+270,w-47,3,1,cloth(0xd6d0bc),0,false);
   for(const s of [-1,1]){
    box(g,s*(w/2-12),d/2-306,b+126,24,400,133,accent,11);
    for(const t of [-1,1]){
     box(g,s*(w/2-24),t*d/4,53,26,d/2-61,b-108,cream,4);
     box(g,s*(w/2-8),t*d/4,b-101,15,150,13,honey,4)
    }
   }
  }else if(type==='sofa'||type==='armchair'){
   let n=type==='armchair'?1:Math.max(2,Math.round(w/815));
   let c=type==='armchair'?accent:taupe;
   feet(140,44,95);box(g,0,0,101,w,d,189,c,48);
   box(g,0,-d*.38,170,w,d*.235,h-170,c,58);
   const a=Math.min(139,w*.135);
   for(let s of [-1,1])box(g,s*(w-a)/2,d*.023,205,a,d*.91,h*.69-205,c,49);
   let u=(w-a*2)/n;
   for(let j=0;j<n;j++){
    let tx=(j+.5-n/2)*u;
    box(g,tx,d*.115,264,u-8,d*.75,158,c,52);
    box(g,tx,-d*.208,368,u-7,d*.26,h-328,c,60).rotation.x=-.15;
   }
   if(n>1)for(let s of [-1,1]){
    let k=box(g,s*(w*.5-a-176),-d*.02,408,321,149,310,s<0?accent:cloth(0xc78e6d),62);k.rotation.z=s*.24;k.rotation.x=-.21
   }
  }else if(type==='chair'){
   const ht=Math.min(450,h*.58);feet(ht,30,51);box(g,0,0,ht-25,w,d,36,oak,17);box(g,0,5,ht+5,w-21,d-35,42,taupe,19);
   for(let s of [-1,1])box(g,s*(w*.5-41),-d*.5+24,ht-22,27,35,h-ht,oak,7);
   box(g,0,-d*.5+24,h-133,w-16,38,128,oak,15)
  }else if(type==='table'||type==='desk'||type==='bench'){
   if(z===0)feet(h-32,Math.min(57,w*.1),Math.min(63,d*.14));
   else for(const s of [-1,1])rod(g,s*w*.36,0,d*.32,s*w*.36,-Math.min(280,z*.66),-d*.45,14,bronze);
   box(g,0,0,h-36,w,d,36,oak,14);
   if(type==='desk'){
    box(g,-w*.05,0,h,Math.min(w*.46,305),Math.min(d*.65,232),9,0xfafbfa,3).rotation.y=.11;
    box(g,-w*.07,4,h+10,5,117,5,slate).rotation.y=.11;
    cyl(g,w*.36,-d*.24,h,45,103,stone);
    for(let i=0;i<6;i++)rod(g,w*.36,h+60,-d*.24,w*.36-34+rnd()*74,h+139+rnd()*59,-d*.24-24+rnd()*44,4,palette[i]);
    const X=-w*.37,Z=-d*.24;
    cyl(g,X,Z,h,69,15,slate);rod(g,X,h+15,Z,X-17,h+321,Z,8,slate);
    rod(g,X-17,h+321,Z,X+115,h+411,Z+45,8,slate);cyl(g,X+122,Z+55,h+304,73,118,0xbb8060,28)
   }else if(type==='bench')box(g,0,0,h-3,w-20,d-18,50,accent,20);
   else if(w>870&&room.id==='living'){
    plant(g,0,0,h,.83);for(const s of [-1,1])for(const t of [-1,1]){
     const a=group(g,s*w*.26,h,t*d*.27,s*1.57);
     box(a,0,0,0,290,218,11,t<0?cream:0x7a937e,3).rotation.y=.09;
     box(a,0,3,12,275,205,5,white,1).rotation.y=.09;
     box(a,0,0,18,5,140,5,slate).rotation.y=.84;cyl(a,169,-60,0,32,81,0xb48269)
    }
   }
   else if(w>870){plant(g,0,0,h,.63); for(const s of [-1,1])for(const t of [-1,1]){
    cyl(g,s*w*.26,t*d*.27,h+1,92,8,cream,103);cyl(g,s*w*.26,t*d*.27,h+8,73,5,0xe3e0d8)
   }}
   else {box(g,0,0,h,194,145,20,0x657785,4).rotation.y=.17;cyl(g,52,0,h+20,33,64,white)}
  }else if(type==='robe'||type==='shoe'||type==='drawers'||type==='media'){
   cabinet(g,w,d,h,type==='drawers',type==='media'||type==='shoe');
   if(type==='media'){
    let tw=Math.min(1370,w*.96),th=tw*.56;
    box(g,0,-d*.26,h+97,tw,44,th,slate,8);
    box(g,0,-d*.26+23,h+111,tw-28,5,th-28,0x2e373d,2);
    for(let s of [-1,1])box(g,s*tw*.32,-d*.26,h,28,80,105,slate)
   }else if(h<945&&!items.some(a=>a.type==='rail'&&a.x<x+item.w&&a.y<y+item.d&&x<a.x+a.w&&y<a.y+a.d))plant(g,-w*.29,0,h,.78)
  }else if(type==='rail'){
   let u=Math.min(416,d*.86),v=h-80;
   box(g,0,-d*.4,h-57,w,29,53,oak,3);
   box(g,0,0,h-28,w,d,28,oak,5);
   rod(g,-w/2,v,0,w/2,v,0,13,bronze);
   for(const s of [-1,1]){
    rod(g,s*(w/2-34),v,0,s*(w/2-34),v,-d*.42,10,bronze);
    rod(g,s*(w/2-34),v,-d*.42,s*(w/2-34),v-157,-d*.42,10,bronze)
   }
   const count=clamp(Math.floor(w/102),4,21);
   for(let i=0;i<count;i++){
    let x=-w*.39+w*.78*i/(count-1);
    let a=group(g,x,0,0,rnd()*.16+.12),len=Math.max(135,(h-178)*(.59+rnd()*.38));
    rod(a,0,v,0,0,v-54,0,5,slate);
    for(let s of [-1,1])rod(a,0,v-52,0,0,v-121,s*u*.48,8,oak);
    const m=cloth(palette[i%palette.length]);
    box(a,0,0,v-105-len,53,u*.78,len,m,24);
    for(let s of [-1,1])box(a,0,s*u*.39,v-137-len*.43,52,u*.26,len*.48,m,24).rotation.x=-s*.11;
   }
  }else if(type==='bookcase'||type==='shelf'){
   const n=type==='bookcase'?Math.max(2,Math.round(h/342)):Math.max(1,Math.floor(h/318));
   if(type==='bookcase'||n>1){
    for(const s of [-1,1])box(g,s*(w/2-10),0,0,20,d,h,oak);
    box(g,0,-d/2+5,0,w,10,h,cream);box(g,0,0,h-26,w,d,26,oak);
   }
   for(let j=0;j<n;j++){
    let b=j*h/n;
    box(g,0,0,b,w,d,26,oak,4);
    if(w>280&&h>89)books(g,-w*.46,0,b+26,Math.min(Math.floor(w*.014),14),Math.min(1,d/180,h>160?h/n/251:1));
    if(w>1350&&type==='bookcase'){
      const bays=Math.ceil(w/970),u=w/bays;
      for(let k=1;k<bays;k++){
        const start=-w/2+k*u;
        box(g,start,0,b,18,d,h/n,oak,3);
        if(k<bays-1){
          if((k+j)%3===0){
            box(g,start+u*.57,0,b+26,u*.63,d*.78,156,taupe,6);
            box(g,start+u*.57,d*.39+1,b+132,68,4,16,honey,1)
          }else books(g,start+u*.1,0,b+26,Math.floor(u*.019),.92);
        }else if((k+j)%2===0)books(g,start+26,0,b+26,4,.87);
      }
    }
    if(w>1500&&type==='shelf')books(g,-w*.12,0,b+26,11,.91);
    if(w>580&&h>100&&j%2===0)plant(g,w>1350?w*.376:w*.29,0,b+26,.56);
    else if(w>640&&h>100)box(g,w>1350?w*.37:w*.26,0,b+26,Math.min(424,w*.31),d*.82,Math.min(155,h/n*.62),taupe,7);
   }
  }else if(type==='peg'){
   box(g,0,-d/2+15,0,w,26,h,oak,8);
   for(let xx=-w/2+42;xx<w/2-12;xx+=87)for(let yy=46;yy<h;yy+=88)box(g,xx,-d/2+29,yy,8,4,16,0x846748,1,false);
   for(let j=0;j<3;j++){
    const u=(j-1)*w*.31,v=h*(j===1?.64:.38);
    rod(g,u,v,-d/2+26,u,v,Math.max(d/2,64),11,honey);
    if(j===1){box(g,u,0,v-211,151,18,186,white,3).rotation.z=.1;box(g,u,14,v-156,115,4,89,sage)}
    else{box(g,u,14,v-262,179,65,202,j?accent:taupe,25);for(let s of [-1,1])rod(g,u,v,19,u+s*47,v-68,19,7,bronze)}
   }
  }else if(type==='rug'){
   const rug=cloth(0xdfd4bf);
   box(g,0,0,2,w,d,Math.min(h,18),rug,7,false);
   for(const s of [-1,1])for(let t=0;t<3;t++)box(g,0,s*(d/2-62-t*26),Math.min(h,18)+2,w-21,t===1?12:5,2,0x9f9e85,0,false)
  }else if(type==='counter'&&room.id==='ac'){
   box(g,0,0,24,w,d,h-24,0xe3e4de,23);
   for(let i=0;i<22;i++)box(g,-w*.1,d/2,h*.15+i*24,w*.66,12,12,0x969f9e,3);
   box(g,w*.325,d/2,h*.68,93,8,50,0xb5c8cf,3);
  }else if(type==='counter'||type==='sink'){
   if(h>130)cabinet(g,w,d,h-38,false,true);
   box(g,0,0,Math.max(0,h-38),w,d,Math.min(h,38),white,7);
   if(type==='sink'){
    if(room.id.startsWith('bath')){
      box(g,0,-d/2+8,h+232,w-42,17,773,0x8f9390,7);
      box(g,0,-d/2+18,h+242,w-62,11,752,0xc3d2d3,4);
    }
    const sw=Math.min(510,w*.68);
    box(g,0,0,h,sw,d*.65,6,0xa7adad,3);
    box(g,0,0,h+5,sw-26,d*.65-28,5,0xc3c5c3,2);
    rod(g,0,h,-d*.4,0,h+214,-d*.4,13,slate);rod(g,0,h+214,-d*.4,0,h+214,-d*.12,13,slate)
   }else if(front==='S'){
    const x=w*.175;
    box(g,x,0,h,670,473,14,slate,6);
    for(let s of [-1,1])for(let j of [-1,1])cyl(g,x+s*156,j*105,h+14,91,4,0x656667);
    box(g,-w*.24,2,h,412,275,28,honey,11).rotation.y=.15;
    plant(g,-w*.36,-85,h,.8)
   }
  }else if(type==='washer'){
   box(g,0,0,0,w,d,h,cream,20);
   for(let i=0;i<3;i++)cyl(g,0,d/2+i*12,h*.45-6,w*(.38-i*.04),14,[stone,slate,navy][i]).rotation.x=PI/2;
   box(g,w*.21,d/2, h*.83,w*.35,8,65,slate,3)
  }else if(type==='fridge'){
   box(g,0,0,0,w,d,h,stone,13);for(let s of [-1,1])for(let t of [0,1])box(g,s*w*.25,d*.5,t?h*.39+8:0,w*.49,24,t?h*.61-9:h*.39,cream,6)
  }else if(type==='tub'){
   box(g,0,0,0,w,d,h-2,white,38);box(g,0,0,h-2,w-130,d-140,22,0xced9d5,11)
  }else if(type==='wc'){
   box(g,0,-d*.32,0,w*.95,d*.31,h,white,32);cyl(g,0,d*.11,0,w*.33,h*.46,white,w*.43);
   blob(g,0,d*.08,h*.44,w,d*.75,h*.31,white);blob(g,0,d*.08,h*.57,w,d*.78,70,cream)
  }else if(type==='plant')plant(g,0,0,0,Math.min(w/295,h/329));
  else box(g,0,0,0,w,d,h,cream,10)
 }
 // Broad daylight and a soft directional source. Walls disappear on the near side.
 scene.add(new T.HemisphereLight(0xfffefc,0xede9e1,2.15));
 const sky=room.windows?.[0],side=sky?toSide(...sky):'W';
 const daylight=new T.DirectionalLight(0xfff7ea,1.54);
 const incoming={W:[-1,.41],E:[1,.35],N:[-.41,-1],S:[-.58,1]}[side];
 const L=Math.hypot(W,D),span=L*.76;
 daylight.position.set(W/2+L*incoming[0],L*1.45,D/2+L*incoming[1]);
 daylight.target.position.set(W/2,500,D/2);
 daylight.castShadow=true;daylight.shadow.mapSize.set(1536,1536);
 Object.assign(daylight.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:10,far:L*4.5});
 daylight.shadow.camera.updateProjectionMatrix();
 daylight.shadow.normalBias=4.2;daylight.shadow.bias=-.00027;daylight.shadow.radius=3.1;
 scene.add(daylight,daylight.target);
 const fill=new T.DirectionalLight(0xdce9ff,.73);fill.position.set(4,6,-3);scene.add(fill);
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 let stopped=false,scheduled=0,cw=0,ch=0,inside=false;
 const defaultAngles=({
  A:{b2:-2.56,b3:-.61,primary:.74,living:-2.67},
  B:{b2:-.88,b3:1.37,primary:-.54,living:-2.75},
  C:{b2:-2.51,b3:-.62,primary:.72,living:-2.67},
  D:{b2:-.54,b3:-1.77,primary:-.79,living:2.51}
 }[room.opt]||{});
 const homeAngle=defaultAngles[room.id]??({kitchen:.52,entry:-.62,bath1:.34,bath2:.37,hall:1.04,utility:2.62,ac:-.62,balcony:-.72}[room.id]??-.62);
 let orbitYaw=homeAngle,tilt=.795,mag=1,eyeX=W/2,eyeZ=D/2,eyeYaw=0,eyeTilt=-.19,eyeFov=62;
 let a11y='',floorPoint=new T.Plane(V(0,1,0),0),ray=new T.Raycaster();
 const noWalk=[...items.filter(k=>k.type!=='rug'&&k.h+k.z>56&&k.z<1810).map(k=>[k.x,k.y,k.w,k.d]),...(room.cut||[])];
 const clear=(x,z,pad=92)=>x>pad&&z>pad&&x<W-pad&&z<D-pad&&!noWalk.some(([a,b,w,d])=>x>a-pad&&x<a+w+pad&&z>b-pad&&z<b+d+pad);
 function placeInside(){
  const doors=room.doors||[],a=doors[0],door=a?[(a[0]+a[2])/2,(a[1]+a[3])/2]:[W/2,0];
  if(room.id==='hall'){door[0]=W/2;door[1]=D}
  if(room.id==='kitchen'){door[0]=W;door[1]=D}
  const focus=V(W/2,840,D/2);
  const tall=items.filter(k=>k.h+k.z>1180&&k.z<1530);
  function sight(x,z){
    let clearRays=0;
    for(let j=-4;j<=4;j++){
      const a=Math.atan2(W/2-x,z-D/2)+j*.141;
      let steps=0;
      for(let i=120;i<2400;i+=140){
        const u=x+Math.sin(a)*i,v=z-Math.cos(a)*i;
        if(u<0||u>W||v<0||v>D||tall.some(s=>u>s.x&&u<s.x+s.w&&v>s.y&&v<s.y+s.d))break;
        steps++
      }
      clearRays+=steps
    }
    return clearRays
  }
  let score=-Infinity;
  for(let x=182;x<W-105;x+=93)for(let z=182;z<D-105;z+=93){
   if(!clear(x,z,125))continue;
   const m=Math.hypot(x-W/2,z-D/2),n=Math.hypot(x-door[0],z-door[1]);
   const value=m*.74-n*.68+(clear(x,z,190)?95:0)+sight(x,z)*10;
   if(value>score){score=value;eyeX=x;eyeZ=z}
  }
  if(room.opt==='A'&&['b2','b3'].includes(room.id)){
    eyeX=2695;eyeZ=room.id==='b2'?1780:D-1780;
    focus.x=735;focus.z=D/2;
  }
  eyeYaw=Math.atan2(focus.x-eyeX,eyeZ-focus.z);eyeTilt=-.28;
  if(room.id==='hall')eyeTilt=-.1;
  eyeFov=69
 }
 const controls=document.createElement('div'),hint=document.createElement('div');
 controls.style.cssText='position:absolute;bottom:12px;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:3px;background:#fffefbee;border:1px solid #ffffff96;box-shadow:0 2px 16px #2b231a18;border-radius:9px;max-width:calc(100% - 16px);padding:3px;white-space:nowrap;z-index:4';
 hint.style.cssText='position:absolute;top:10px;left:50%;transform:translateX(-50%);width:max-content;max-width:95%;text-align:center;pointer-events:none;font-size:12px;line-height:1.5;font-weight:500;letter-spacing:0;color:#3d413d;background:#faf9f1d9;border-radius:4px;padding:2px 8px;z-index:1';
 root.append(controls,hint);
 // Keep board-level navigation keys from changing layouts while manipulating the model.
 root.addEventListener('keydown',e=>{if(e.key!=='Escape'&&e.key!=='Tab')e.stopPropagation()});
 const makeButton=(text,title,onClick)=>{
  const b=document.createElement('button');b.type='button';b.className='r3d-control';b.textContent=text;b.title=title;b.setAttribute('aria-label',title);
  b.style.cssText='position:static;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;background:transparent;color:#303e40;min-width:30px;width:auto;flex-shrink:1;height:34px;min-height:0;margin:0;padding:0 10px;border-radius:6px;border:0;cursor:pointer;letter-spacing:0;text-transform:none;line-height:1.12;font-size:13px;font-weight:600;font-family:inherit';
  b.onclick=e=>{e.stopPropagation();onClick();sync();draw()};controls.appendChild(b);return b
 };
 const outer=makeButton(ko?'입체도':'Orbit',ko?'입체도 보기':'Orbit the room',()=>inside=false);
 const inner=makeButton(ko?'실내':'Inside',ko?'실내 둘러보기':'Explore at eye level',()=>{if(!inside)placeInside();inside=true});
 const minus=makeButton('−',ko?'축소':'Zoom out',()=>zoom(.806));
 const plus=makeButton('+',ko?'확대':'Zoom in',()=>zoom(1.24));
 const home=makeButton(ko?'초기화':'Reset',ko?'기본 시점으로':'Reset view',reset);
 for(let b of [minus,plus]){b.style.fontSize='21px';b.style.padding='0 5px';b.style.fontWeight='400'}
 function sync(){
  if(hint.dataset.type)clearItem();
  for(let b of [outer,inner]){
   let active=(b===inner)===inside;
   b.setAttribute('aria-pressed',active?'true':'false');
   b.style.background=active?'var(--accent,#244e9c)':'transparent';b.style.color=active?'white':'#2d373a'
  }
  a11y=inside?(ko?'드래그로 시선 이동 · 바닥을 눌러 이동':'Drag to look · Tap the floor to move'):(ko?'드래그로 회전 · 스크롤 또는 두 손가락으로 확대':'Drag to rotate · Scroll or pinch to zoom');
  hint.textContent=a11y;hint.style.display=ch<300?'none':'';
  for(const b of [outer,inner,home])b.style.padding=cw<342?'0 5px':'0 10px'
 }
 function reset(){orbitYaw=homeAngle;tilt=.795;mag=1;inside=false}
 function setCamera(){
  const aspect=cw/ch;camera.aspect=aspect;
  if(inside){
   const t=Math.cos(eyeTilt);
   camera.position.set(eyeX,1490,eyeZ);camera.lookAt(eyeX+Math.sin(eyeYaw)*t,1490+Math.sin(eyeTilt),eyeZ-Math.cos(eyeYaw)*t);
   camera.fov=clamp(eyeFov+(aspect<.9?11:0),33,97);camera.setViewOffset(cw,ch,0,0,cw,ch)
  }else{
   const look=V(W/2,H*.426,D/2),dir=V(Math.sin(orbitYaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(orbitYaw)*Math.cos(tilt));
   camera.fov=30;
   const left=V(0,1,0).cross(dir).normalize(),up=dir.clone().cross(left).normalize();
   const verts=[];let range=0;
   const tan=Math.tan(camera.fov*PI/360),padX=.965,padY=Math.max(.58,1-(ch>299?105:70)/ch);
   for(let a of [-1,1])for(let b of [-1,1])for(let c of [-1,1]){
     let v=V((W/2+61)*a,b===1?H-look.y:-look.y-94,(D/2+61)*c);
     let d=dir.dot(v),u=up.dot(v),x=left.dot(v);
     verts.push([x,u,d]);range=Math.max(range,d+Math.max(Math.abs(x)/(tan*aspect*padX),Math.abs(u)/(tan*padY)));
   }
   const scale=range/mag;
   camera.position.copy(look).addScaledVector(dir,scale);camera.lookAt(look);
   const ys=verts.map(([x,u,d])=>u/((range-d)*tan)),xs=verts.map(([x,u,d])=>x/((range-d)*tan*aspect));
   let shiftX=(Math.max(...xs)+Math.min(...xs))*cw*.25,shiftY=-(Math.max(...ys)+Math.min(...ys))*ch*.25+(ch<300?22:12);
   camera.setViewOffset(cw,ch,shiftX,shiftY,cw,ch)
  }
  const p=camera.position;
  const visible={N:p.z>=-1,S:p.z<=D+1,W:p.x>=-1,E:p.x<=W+1};
  for(const [side,wall] of Object.entries(wallGroups))wall.visible=inside||visible[side];
  ceiling.visible=inside;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function repaint(){
  scheduled=0;if(stopped||cw<2||ch<2)return;setCamera();renderer.render(scene,camera);projectPins()
 }
 function draw(){if(!scheduled&&!stopped){window.clearFurnish?.();scheduled=requestAnimationFrame(repaint)}}
 function resize(){
  let w=Math.round(root.clientWidth),h=Math.round(root.clientHeight);
  if(!w||!h||w===cw&&h===ch)return;
  cw=w;ch=h;renderer.setPixelRatio(Math.max(.86,Math.min(window.devicePixelRatio||1,1.7,Math.sqrt(1900000/(cw*ch)))));
  renderer.setSize(cw,ch,false);sync();draw()
 }
 function rotate(dx,dy){
  if(inside){eyeYaw-=dx*.005;eyeTilt=clamp(eyeTilt+dy*.0045,-1.43,1.28)}
  else{orbitYaw-=dx*.0072;tilt=clamp(tilt+dy*.0054,.11,1.555)}
 }
 function zoom(f){if(inside)eyeFov=clamp(eyeFov/f,34,85);else mag=clamp(mag*f,.66,3.3)}
 function walk(x,z){
  let dist=Math.hypot(x-eyeX,z-eyeZ),n=Math.max(1,Math.ceil(dist/64)),ox=eyeX,oz=eyeZ;
  for(let i=1;i<=n;i++){
   let a=ox+(x-ox)*i/n,b=oz+(z-oz)*i/n;
   if(!clear(a,b))break;eyeX=a;eyeZ=b
  }
 }
 const labels={
   bed:['Bed','침대'],chair:['Chair','의자'],desk:['Desk','책상'],robe:['Wardrobe','옷장'],rail:['Clothes rail','벽걸이 옷봉'],peg:['Pegboard','타공판'],shelf:['Shelf','선반'],bookcase:['Bookcase','책장'],drawers:['Drawers','서랍장'],bench:['Bench','벤치'],armchair:['Armchair','안락의자'],table:['Table','테이블'],sofa:['Sofa','소파'],media:['Media console','거실장'],rug:['Rug','러그'],shoe:['Shoe cabinet','신발장'],fridge:['Refrigerator','냉장고'],counter:room.id==='ac'?['Outdoor unit','실외기']:['Counter','조리대'],sink:room.id==='kitchen'?['Sink','싱크대']:['Basin','세면대'],wc:['Toilet','변기'],tub:['Bathtub','욕조'],washer:['Washer','세탁기'],plant:['Plant','화분']
 };
 const probe=new T.Raycaster();
 // Screen-space markers follow visible furniture surfaces, with a fixed hit area for touch.
 let pinsOn=true;
 const layer=document.createElement('div');
 layer.className='r3d-markers';layer.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none';root.appendChild(layer);
 const pinStyle=document.createElement('style');pinStyle.textContent=`
 .room3d-root .r3d-pin{display:flex;align-items:center;justify-content:center;pointer-events:auto;position:absolute;transform:translate(-50%,-50%);border:0;padding:0;margin:0;width:32px;height:32px;cursor:pointer;touch-action:manipulation;background:transparent;border-radius:50%;outline-offset:0}
 .room3d-root .r3d-pin[hidden]{display:none!important}
 .room3d-root .r3d-pin::before{content:"";display:block;width:19px;height:19px;border-radius:50%;box-sizing:border-box;background:radial-gradient(circle,#fff 0 33%,transparent 37%),#23251fc4;border:1px solid #fffc;box-shadow:0 2px 6px #302c2544;transition:transform .16s}
 .room3d-root .r3d-pin:is(:hover,:focus-visible,[aria-expanded=true])::before{background:radial-gradient(circle,#fff 0 27%,transparent 31%),var(--accent,#244e9c);border-color:white;transform:scale(1.24)}
 .room3d-root .r3d-pin:focus-visible{outline:2px solid var(--accent,#244e9c)}
 .room3d-root .r3d-toggle svg{width:18px;height:18px;display:block;pointer-events:none}
 `;root.appendChild(pinStyle);
 const markerButtons=items.map((a,i)=>{
   const b=document.createElement('button');
   b.type='button';b.className='r3d-pin';b.dataset.type=a.type;b.dataset.index=i;b.hidden=true;
   const name=(labels[a.type]||['Furniture','가구'])[ko?1:0];
   b.setAttribute('aria-label',name+(ko?' · 평면 가로 × 세로 ':' · Plan W × D ')+a.w+' × '+a.d+' mm');
   b.setAttribute('aria-expanded','false');
   const show=hold=>{
     if(stopped||b.hidden||!pinsOn)return;
     clearItem();
     if(typeof window.showFurnish==='function')window.showFurnish(b,a,room,hold);
     else showSize(a);
   };
   const leave=()=>{window.leaveFurnish?.();clearItem()};
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!e.buttons)show(false)};
   b.onpointerleave=leave;b.onblur=leave;
   b.onfocus=()=>{if(b.matches(':focus-visible'))show(false)};
   b.onclick=e=>{e.stopPropagation();show(true)};
   b.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();zoom(Math.exp(-clamp(e.deltaY,-190,190)*.0023));draw()},{passive:false});
   layer.appendChild(b);return b
 });
 const toggle=makeButton('',ko?'가구 표시 숨기기':'Hide furniture markers',()=>{pinsOn=!pinsOn;updateToggle()});
 toggle.classList.add('r3d-toggle');toggle.style.padding='0 6px';
 toggle.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="3.5" fill="currentColor" stroke="none"/><path d="M3 3l14 14" stroke-width="2"/></svg>';
 function updateToggle(){
  const text=pinsOn?(ko?'가구 표시 숨기기':'Hide furniture markers'):(ko?'가구 표시 보기':'Show furniture markers');
  toggle.setAttribute('aria-pressed',String(pinsOn));toggle.title=text;toggle.setAttribute('aria-label',text);
  toggle.querySelector('path').style.display=pinsOn?'none':'';
  toggle.style.color=pinsOn?'var(--accent,#244e9c)':'#73736c';layer.style.display=pinsOn?'':'none';
  if(!items.length)toggle.style.display='none'
 }
 updateToggle();
 const pinRay=new T.Raycaster();
 // Test a few projected points per item. Reject any hidden by another article or crowded by an earlier marker.
 function projectPins(){
   if(!pinsOn||!items.length)return;
   const used=[],gap=cw<=405?28:32;
   const sorted=markerButtons.map((_,i)=>i).sort((a,b)=>Number(items[a].type==='rug')-Number(items[b].type==='rug'));
   for(const i of sorted){
    const a=items[i],b=markerButtons[i],g=targets[i];
    let found=false;
    const top=['bed','table','desk','bench','rug','counter','sink','drawers','tub','wc','media'].includes(a.type);
    const level=top?.92:a.type==='chair'?.53:.62;
    const candidates=[[.5,.5,level],[.5,.5,.91],[.5,.5,.42],[.26,.5,level],[.74,.5,level],[.5,.25,level],[.5,.75,level],[.24,.24,level],[.76,.76,level],[.24,.76,level],[.76,.24,level],[.5,.5,.14]];
    for(const [u,v,h] of candidates){
     const point=V(a.x+u*a.w,(a.z||0)+h*a.h,a.y+v*a.d).project(camera);
     if(point.z>1||point.z< -1)continue;
     const x=cw*(point.x+1)/2,y=ch*(1-point.y)/2;
     if(x<15||x>cw-15||y<(ch<300?15:45)||y>ch-15||(y>ch-76&&Math.abs(x-cw/2)<164))continue;
     if(used.some(([u,v])=>Math.hypot(u-x,v-y)<gap))continue;
     pinRay.setFromCamera(point,camera);
     const hit=pinRay.intersectObjects(targets,true).find(k=>!k.object.material.transparent);
     if(!hit)continue;
     let parent=hit.object;
     while(parent&&parent!==g)parent=parent.parent;
     if(!parent)continue;
     used.push([x,y]);b.style.left=x+'px';b.style.top=y+'px';b.style.width=b.style.height=gap+'px';found=true;break
    }
    b.hidden=!found
   }
 }
 hint.className='r3d-hint';
 function clearItem(){
   if(hint.dataset.type){delete hint.dataset.type;hint.textContent=a11y;hint.style.display=ch<300?'none':'';hint.style.background='#faf9f1d9';hint.style.color='#3d413d';hint.style.fontWeight='500'}
   canvas.style.cursor='grab'
 }
 function inspect(e){
   if(stopped||!cw||!ch)return;
   const r=canvas.getBoundingClientRect();
   probe.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
   const hit=probe.intersectObjects(targets,true).find(a=>!a.object.material.transparent);
   if(!hit){clearItem();return}
   let node=hit.object;
   while(node&&!node.userData.proposal)node=node.parent;
   if(!node){clearItem();return}
   return showSize(node.userData.proposal)
 }
 function showSize(k){
   const name=(labels[k.type]||['Furniture','가구'])[ko?1:0];
   const str=name+(ko?' · 평면 가로 × 세로 ':' · Plan W × D ')+k.w.toLocaleString('en-US')+' × '+k.d.toLocaleString('en-US')+' mm';
   if(hint.textContent!==str){
     hint.dataset.type=k.type;hint.textContent=str;hint.style.display='';hint.style.background='var(--accent,#244e9c)';hint.style.color='#fff';hint.style.fontWeight='600'
   }
   canvas.style.cursor='pointer';return k
 }
 canvas.onpointerleave=e=>{if(e.pointerType==='mouse')clearItem()};
 const pointers=new Map(),distance=()=>{const [a,b]=Array.from(pointers.values());return Math.hypot(a[0]-b[0],a[1]-b[1])};
 let travel=0;
 canvas.onpointerdown=e=>{
  window.clearFurnish?.();clearItem();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.style.cursor='grabbing';travel=pointers.size>1?200:0
 };
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId)){if(e.pointerType==='mouse')inspect(e);return}
  const [x,y]=pointers.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
  const before=pointers.size===2?distance():0;travel+=Math.hypot(dx,dy);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===1)rotate(dx,dy);else if(before>5)zoom(distance()/before);draw()
 };
 canvas.onpointerup=e=>{
  const tap=travel<6&&pointers.size===1,selected=tap?inspect(e):null;
  if(tap&&inside&&(!selected||selected.type==='rug')){
   const r=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
   let hit=ray.ray.intersectPlane(floorPoint,V(0,0,0));if(hit&&hit.x>0&&hit.x<W&&hit.z>0&&hit.z<D){walk(hit.x,hit.z);draw()}
  }
  pointers.delete(e.pointerId);canvas.style.cursor='grab'
 };
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);canvas.style.cursor='grab'};
 canvas.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();clearItem();zoom(Math.exp(-clamp(e.deltaY,-190,190)*.0023));draw()},{passive:false});
 canvas.onkeydown=e=>{
  const key=e.key.toLowerCase();
  if(['arrowleft','arrowright','arrowup','arrowdown'].includes(key))rotate((key==='arrowleft'?1:key==='arrowright'?-1:0)*23,(key==='arrowup'?1:key==='arrowdown'?-1:0)*21);
  else if(key==='+'||key==='=')zoom(1.13);
  else if(key==='-')zoom(.882);
  else if(key==='home'){reset();sync()}
  else if(inside&&['w','a','s','d'].includes(key)){
   const a=eyeYaw+({w:0,a:-PI*.5,s:PI,d:PI*.5})[key];walk(eyeX+Math.sin(a)*160,eyeZ-Math.cos(a)*160)
  }else return;
  e.preventDefault();e.stopPropagation();clearItem();draw()
 };
 const ro=new ResizeObserver(resize);ro.observe(root);resize();sync();
 return function dispose(){
   if(stopped)return;stopped=true;window.clearFurnish?.();ro.disconnect();if(scheduled)cancelAnimationFrame(scheduled);
   for(const g of geos.values())g.dispose();for(const m of materials.values())m.dispose();for(const tx of textures)tx.dispose();
   daylight.shadow.dispose();renderer.dispose();renderer.forceContextLoss();root.remove()
 }
};
})();
