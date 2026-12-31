function drawPlan(shell,rooms,selected='',camera=null,accent='#235548',labels={},zoom=false){
 const shapes=shell.rooms, dim=shapes[selected],full=!zoom||!dim,marker=Object.keys(labels).length>0;
 const points=dim?[...dim.outline,...(camera?[camera.slice(0,2)]:[])]:[[0,0]];
 const xx=points.map(p=>p[0]),yy=points.map(p=>p[1]),x0=Math.min(...xx),y0=Math.min(...yy);
 const view=full?'-125 -125 10175 15150':[dim.x+x0-330,dim.y+y0-330,Math.max(...xx)-x0+660,Math.max(...yy)-y0+660].join(' ');
 const R=(x,y,w,h,fill,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+attr+'/>',
 rect=([x,y,u,v],color,attr)=>R(x,y,u-x,v-y,color,attr),
 line=(x,y,u,v,s=14,c='#867966')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke-width="'+s+'" stroke="'+c+'"/>',
 group=(a,b,h)=>'<g transform="translate('+a+','+b+')">'+h+'</g>',
 poly=r=>r.outline.map(([x,y])=>[x+r.x,y+r.y].join(',')).join(' ');
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" class="floorplan" width="100%" height="100%" style="display:block">';
 for(const [i,z] of shell.zones.entries())svg+=rect(z,shell.floorTypes[i]==='tile'?'#eae8e4':'#f5f2ec');
 if(dim)svg+='<polygon points="'+poly(dim)+'" fill="'+accent+'" fill-opacity="0.19"/>';
 for(const core of shell.cores)svg+=rect(core,'#c7c7c1');
 for(const v of shell.fixtures)svg+=R(v.x,v.y,v.w,v.d,'#dddcd6','stroke="#8c867a" stroke-width="15"');
 for(const [id,r] of Object.entries(rooms)){
  let interior='';
  for(const [i,p] of r.items.map((a,i)=>[i,a]).sort((a,b)=>(a[1].type==='rug'?-1:a[1].z)-(b[1].type==='rug'?-1:b[1].z))){
   const {x,y,w,d,front:f,type:t}=p,ns='NS'.includes(f),W=ns?w:d,D=ns?d:w;
   const transform={S:[x,y,0],N:[x+w,y+d,180],W:[x+w,y,90],E:[x,y+d,-90]}[f],unit='translate('+transform[0]+' '+transform[1]+') rotate('+transform[2]+')';
   const upholstered=['armchair','sofa','chair'].includes(t),cab=['robe','drawers','shoe','bookcase','media','rail','peg','shelf'].includes(t);
   const color=t==='bed'?'#fffcf7':t==='rug'?'#e4dbcc':upholstered?'#b2bdb5':cab?'#d4bfa2':'#faf9f5';
   let body=R(0,0,W,D,color,'rx="'+(upholstered?68:12)+'"');
   if(t==='bed'){
    const count=W>1200?2:1;
    if(p.model==='toddler'){
     const rail=28,edge=f==='E'?W-rail:0,back=f==='E'?0:W-rail;
     body+=R(rail,rail,W-2*rail,D-2*rail,'#f3eee7','rx="35"');
     body+=R(W*.17,85,W*.66,D*.2,'#fffcf7','rx="44"');
     body+=R(rail,D*.60,W-2*rail,D*.20,accent,'fill-opacity=".28" stroke="none"');
     body+=R(back,0,rail,D,'#d4bfa2')+R(edge,D*.257,rail,D*.486,'#d4bfa2');
     body+=R(rail,0,W-2*rail,rail,'#d4bfa2')+R(rail,D-rail,W-2*rail,rail,'#d4bfa2');
    }else{
     for(let j=0;j<count;j++)body+=R(j*W/count+60,70,W/count-120,Math.min(365,D*.21),'#ede6da','rx="56"');
     body+=R(12,D*.62,W-24,D*.21,accent,'fill-opacity=".28" stroke="none"')+line(0,23,W,23,38)
    }
   }
   if(upholstered){body+=R(45,36,W-90,D*.22,'#8f9f95','rx="40"');if(t==='sofa'){
     const split=p.model==='906.185.02', backs=split?2:3;
     for(let j=1;j<backs;j++){const bx=45+j*(W-90)/backs;body+=line(bx,36,bx,36+D*.22,13,'#65776e')}
     if(split)body+=line(W*.5,D*.27,W*.5,D-24);
    }}
   if(cab){
    if(['rail','shelf','peg'].includes(t))body+=R(0,0,W,D,accent,'stroke="none" fill-opacity=".68"');
    if(t==='rail')for(let j=50;j<W-10;j+=90)body+=line(j,24,j,D-28,15,'#ecece9');
    else if(D>40){body+=line(0,D-25,W,D-25,23);for(let j=1;j<Math.round(W/480);j++){const u=j*W/Math.round(W/480);body+=line(u,5,u,D-5)}}
   }
   if(t==='sink'||t==='tub'||t==='wc')body+=R(45,62,W-90,D-109,'#e4e7e4','rx="95"');
   if(t==='table'&&W===D&&['505.865.60','alt-liv-bichon'].includes(p.model))body='<circle cx="'+W/2+'" cy="'+D/2+'" r="'+W/2+'" fill="#eddcc2"/>';
   interior+='<g transform="'+unit+'" stroke="#746c5f" stroke-width="'+(full?17:9)+'" data-foot="'+id+'-'+i+'">'+body+'</g>';
  }
  svg+=group(r.x,r.y,interior)
 }
 for(const b of shell.walls)svg+=rect(b,'#333632');
 for(const [x,y,u,v] of shell.windows){
  svg+=rect([x,y,u,v],'#eef5f5','stroke="#789193" stroke-width="14"');
  if(u-x>v-y)svg+=line(x,(y+v)/2,u,(y+v)/2,21,'#81999b');
  else svg+=line((x+u)/2,y,(x+u)/2,v,21,'#81999b');
 }
 for(const [x,y,u,v,m,n] of shell.doors){
  const radius=Math.hypot(u-x,v-y),cross=(u-x)*(n-y)-(v-y)*(m-x);
  svg+=line(x,y,m,n,28,'#736955')+'<path d="M'+u+' '+v+' A'+radius+' '+radius+' 0 0 '+(cross>0?1:0)+' '+m+' '+n+'" stroke-width="15" stroke="#948673" stroke-dasharray="52 23" fill="none"/>'
 }
 const pts={b2:[4210,1640],b3:[3000,4480],primary:[7950,10900],living:[4080,12330],kitchen:[1790,9110],hall:[5310,5200],entry:[6710,6150],bath1:[3690,6820],bath2:[7610,8620],utility:[1210,11240],balcony:[6990,13510],ac:[8800,13460]};
 if(marker&&full)for(const [i,[name,label]] of Object.entries(labels).entries()){
  const [cx,cy]=pts[name],active=selected===name;
  svg+='<g role="button" tabindex="0" data-room="'+name+'" aria-label="'+label+'"><title>'+label+'</title><polygon class="pick" points="'+poly(shapes[name])+'" fill="transparent"/>';
  svg+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(active?443:i<4?365:323)+'" stroke="#fff" stroke-width="47" fill="'+(active?accent:'#505951')+'"/><text x="'+cx+'" y="'+(cy+147)+'" font-family="Arial,sans-serif" font-size="416" font-weight="bold" fill="#fff" text-anchor="middle">'+(i+1)+'</text>';
  svg+='</g>'
 }
 if(camera&&dim){
  const [a,b,,tx,ty,,lens]=camera,X=dim.x+a,Y=dim.y+b,theta=Math.atan2(ty-b,tx-a),rad=Math.atan(18/lens),
   reach=full?1070:1320,at=t=>[X+Math.cos(t)*reach,Y+Math.sin(t)*reach].join(' ');
  svg+='<g pointer-events="none"><path d="M'+X+' '+Y+'L'+at(theta-rad)+'A'+reach+' '+reach+' 0 0 1 '+at(theta+rad)+'Z" stroke="'+accent+'" stroke-width="15" fill="'+accent+'" fill-opacity=".28"/><circle cx="'+X+'" cy="'+Y+'" r="'+(full?164:80)+'" fill="'+accent+'" stroke="white" stroke-width="28"/></g>';
 }
 return svg+'</svg>';
}
if(typeof module!=='undefined')module.exports=drawPlan;

/* One shared indexed surface per product part. Coordinates use plan X,Y,Z in mm. */
const RoomView=(()=>{
 let renderer;
 const toV=(x,y,z)=>new THREE.Vector3(x,z,y);
 async function raw(id) {
   const source=typeof packed!=='undefined'&&packed[id];
   let a=source?Uint8Array.from(atob(source),c=>c.charCodeAt(0)):new Uint8Array(await (await fetch('models/'+id+'.bin')).arrayBuffer());
   if(a[0]===31&&a[1]===139)a=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
   return a;
 }
 function parse(buffer,world,x,y,local){
  const byte=new DataView(buffer.buffer);
  let cur=0;
  const read=()=>{let val=byte.getInt32(cur,true);cur+=4;return val};
  while(cur<buffer.length){
   const owner=read(),tint=read(),flag=read(),count=read(),faces=read();
   if(!count||count>2000000||faces>3000000)throw new Error('Invalid model');
   const co=new Float32Array(count*3),no=new Float32Array(count*3),arr=count<65536?Uint16Array:Uint32Array,indices=new arr(faces*3);
   for(let j=0;j<count*3;j+=3){
    co[j]=byte.getInt16(cur,true)/4;co[j+2]=byte.getInt16(cur+2,true)/4;co[j+1]=byte.getInt16(cur+4,true)/4;cur+=6;
   }
   for(let j=0;j<count*3;j+=3){no[j]=byte.getInt8(cur)/126;no[j+2]=byte.getInt8(cur+1)/126;no[j+1]=byte.getInt8(cur+2)/126;cur+=3}
   const get=()=>{const val=arr===Uint16Array?byte.getUint16(cur,true):byte.getUint32(cur,true);cur+=arr.BYTES_PER_ELEMENT;return val};
   for(let j=0;j<faces*3;j+=3){indices[j]=get();indices[j+2]=get();indices[j+1]=get()}
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.BufferAttribute(co,3));
   g.setAttribute('normal',new THREE.BufferAttribute(no,3));g.setIndex(new THREE.BufferAttribute(indices,1));
   g.computeBoundingBox();g.computeBoundingSphere();
   const mat=new THREE.MeshStandardMaterial({color:tint,metalness:flag===2?.36:.015,roughness:flag===2?.28:.77,side:THREE.DoubleSide,transparent:flag===1,opacity:flag===1?.17:1,depthWrite:flag!==1});
   const obj=new THREE.Mesh(g,mat);
   obj.userData={owner,local};obj.position.set(x,0,y);obj.receiveShadow=true;obj.castShadow=flag!==1&&owner!==-2;
   world.add(obj)
  }
 }
 async function show(host,r,info,camera,cut,onHover,onHit,update,session){
  const world=new THREE.Scene(),width=r.w,depth=r.d,edges=shell.rooms[r.id].edges;
  if(!renderer){
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
   renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.outputColorSpace=THREE.SRGBColorSpace;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  }
  const gl=renderer,cv=gl.domElement;cv.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';
  world.background=new THREE.Color(cut?0xf1f0eb:0xd7e4e7);
  const ids=[[info.mesh,0,0]];
  if(!cut)for(const other of neighbors[r.id]||[]){
   const s=shell.rooms[other];ids.push([modelFor(other).mesh,s.x-r.x,s.y-r.y]);
  }
  const buf=await Promise.all(ids.map(([id])=>raw(id)));
  if(session.cancelled)return;
  ids.forEach(([,x,y],i)=>parse(buf[i],world,x,y,i===0));
  host.replaceChildren(cv);cv.setAttribute('aria-label',L('Drag to rotate the room. Use arrow keys to turn.','드래그하거나 방향키를 눌러 공간을 돌려 보세요.'));cv.tabIndex=0;
  const mesh=world.children.slice(),all=mesh.filter(m=>m.userData.local&&m.userData.owner>=0);
  const byId=r.items.map((_,i)=>all.filter(m=>m.userData.owner===i));
  const ray=new THREE.Raycaster();
  const light=new THREE.HemisphereLight(0xfffaf1,0xe8dccc,1.7);world.add(light);
  const sun=new THREE.DirectionalLight(0xfff4e2,1.55);
  sun.position.set(-2100,5450,4740);sun.target.position.set(width*.5,100,depth*.4);world.add(sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-3900,right:3900,top:4100,bottom:-4100,near:10,far:15500});sun.shadow.bias=-.00012;sun.shadow.normalBias=3;sun.shadow.camera.updateProjectionMatrix();
  const fill=new THREE.PointLight(0xffefda,1450000,4900,2);fill.position.set(width*.5,2100,depth*.5);world.add(fill);
  const cam=cut?new THREE.OrthographicCamera(-1,1,1,-1,15,46000):new THREE.PerspectiveCamera(61,1.4,20,46000);
  const [x,y,z,tx,ty,tz,lens]=camera;
  const look=toV(tx-x,ty-y,tz-z).normalize(),pos=toV(x,y,z);
  let yaw,pitch,zoom,raf=0,drag=null,spin=false;
  function reset(){yaw=cut?-.47:Math.atan2(look.x,look.z);pitch=cut?.96:Math.asin(look.y);zoom=1;request()}
  const xy=(u,v)=>{const b=cv.getBoundingClientRect();return new THREE.Vector2((u-b.left)/b.width*2-1,1-(v-b.top)/b.height*2)};
  let visible=[];
  function pick(ndc){ray.setFromCamera(ndc,cam);return ray.intersectObjects(visible,false)[0]?.object}
  function localHit(ev){const o=pick(xy(ev.clientX,ev.clientY));return o?.userData.local&&o.userData.owner>=0?o.userData.owner:-1}
  function anchors(){
   if(session.cancelled)return;
   if(!cut&&!spin&&zoom===1)return update(info.pins);
   const dots={},used=[];
   for(const [idx,objs] of byId.entries()){
    if(!objs.length)continue;
    const box=new THREE.Box3();for(const ob of objs)box.union(ob.geometry.boundingBox);
    const p=box.getCenter(new THREE.Vector3()),half=box.getSize(new THREE.Vector3()).multiplyScalar(.5);
    const a=r.items[idx];
    let best=0,where;
    for(const [dx,dy,dz] of [[0,0,.55],[0,0,0],[0,0,.92],[-.6,0,.7],[.6,0,.7],[0,.6,.7],[0,-.6,.7],[-.67,-.65,.7],[.67,.65,.7],[-.77,.66,.7],[.77,-.66,.7],[.76,0,-.2],[-.7,0,-.2]]){
     const u=toV(dx,dy,dz).multiply(half).add(p).project(cam);
     if(Math.abs(u.x)>.96||Math.abs(u.y)>.94||u.z>1||u.z< -1)continue;
     const score=Math.min(.42,...used.map(v=>Math.hypot((u.x-v.x)*1.4,u.y-v.y)))-.035*(dx*dx+dy*dy+dz*dz);
     if(score<=Math.max(best,.077))continue;
     const o=pick(u);
     if(!o?.userData.local||o.userData.owner!==idx)continue;
     best=score;where=u;
    }
    if(where){used.push(where);dots[idx]=[(where.x+1)*50,(1-where.y)*50]}
   }
   update(dots);
  }
  let idle;
  function draw(){
   raf=0;if(session.cancelled)return;
   const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
   const aspect=w/h;
   if(cv.width!==Math.floor(w*gl.getPixelRatio())||cv.height!==Math.floor(h*gl.getPixelRatio()))gl.setSize(w,h,false);
   const dir=toV(Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch));
   if(cut){
    const target=toV(width*.5,(r.id==='hall'?7025:depth)*.5,720);
    cam.position.copy(target).addScaledVector(dir,12000);cam.lookAt(target);
    const dh=r.id==='hall'?7025:depth;
    const ax=Math.abs(Math.cos(yaw)),az=Math.abs(Math.sin(yaw));
    const size=Math.max((ax*width+az*dh)/aspect,(az*width+ax*dh)*Math.sin(pitch)+2380*Math.cos(pitch))*1.12/zoom;
    Object.assign(cam,{left:-size*aspect*.5,right:size*aspect*.5,top:size*.5+310*Math.cos(pitch),bottom:-size*.5+310*Math.cos(pitch)});
    for(const ob of mesh){
     const owner=ob.userData.owner;
     if(owner===-2)ob.visible=false;
     if(owner<=-10){
      const [a,b,c,d]=edges[-10-owner];ob.visible=dir.x*(d-b)-dir.z*(c-a)<-0.01&&pitch<1.52;
     }
    }
   }else{
    cam.aspect=aspect;cam.fov=2*Math.atan(18/(lens*aspect*zoom))*180/Math.PI;
    cam.position.copy(pos);cam.lookAt(pos.clone().add(dir))
   }
   cam.updateProjectionMatrix();gl.render(world,cam);
   visible=mesh.filter(m=>m.visible&&!m.material.transparent);
   clearTimeout(idle);idle=setTimeout(anchors,60)
  }
  function request(){if(!raf)raf=requestAnimationFrame(draw)}
  const bind=(tag,fn)=>cv.addEventListener(tag,fn,{signal:session.signal,passive:false});
  function change(a,b){spin=true;yaw+=a;pitch=Math.max(cut?.14:-1.42,Math.min(cut?1.568:1.42,pitch+b));update({});request()}
  function scale(d){zoom=Math.min(2.4,Math.max(.68,zoom*d));update({});request()}
  bind('pointerdown',e=>{drag=[e.clientX,e.clientY,0];cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
  bind('pointermove',e=>{
   if(!drag){if(e.pointerType==='mouse'){const id=localHit(e);cv.style.cursor=id>=0?'pointer':'grab';onHover(id,e)}return}
   const a=e.clientX-drag[0],b=e.clientY-drag[1];drag=[e.clientX,e.clientY,drag[2]+Math.abs(a)+Math.abs(b)];
   if(drag[2]>4)change(a*(-.008)*(cut?1:-1),b*.007)
  });
  bind('pointerup',e=>{if(drag&&drag[2]<=4){const i=localHit(e);if(i>=0)onHit(i)}drag=null;cv.style.cursor='grab'});
  bind('pointercancel',()=>drag=null);bind('pointerleave',()=>onHover(-1));
  bind('wheel',e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))});
  bind('keydown',e=>{if(/^Arrow/.test(e.key)){e.preventDefault();change(({ArrowLeft:-.18,ArrowRight:.18})[e.key]||0,({ArrowUp:.12,ArrowDown:-.12})[e.key]||0)}});
  const observer=new ResizeObserver(request);observer.observe(host);
  session.highlight=i=>{for(const o of all)o.material.emissive.setHex(o.userData.owner===i?0x503a15:0);gl.render(world,cam)};
  session.dispose=()=>{observer.disconnect();cancelAnimationFrame(raf);clearTimeout(idle);for(const ob of mesh){ob.material.dispose();ob.geometry.dispose()}sun.shadow.dispose();gl.renderLists.dispose()};
  session.refresh=anchors;
  session.command=k=>{if(k==='reset'){spin=false;reset()}else if(k==='top'){yaw=0;pitch=1.566;spin=true;zoom=1;request()}else scale(k==='in'?1.16:1/1.16)};
  reset();host.dataset.loaded=info.mesh
 }
 return {mount(...args){const ac=new AbortController(),session={signal:ac.signal,stop(){this.cancelled=true;ac.abort();this.dispose?.()}};session.ready=show(...args,session);return session}}
})();

'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], fmt=n=>Number(n).toLocaleString('en-US'), won=n=>'₩'+fmt(n), L=(en,ko)=>lang==='ko'?ko:en, T=p=>p?L(p[0],p[1]):'';
const types={bed:['Bed','침대'],sofa:['Sofa','소파'],armchair:['Armchair','암체어'],shelf:['Wall shelf','벽선반'],robe:['Wardrobe','옷장'],rail:['Hanging storage','벽걸이 옷장'],desk:['Desk','책상'],rug:['Rug','러그'],table:['Table','테이블'],bench:['Bench','벤치'],chair:['Chair','의자'],drawers:['Wall drawers','벽걸이 서랍'],bookcase:['Bookcase','책장'],media:['TV unit','TV 장식장'],peg:['Pegboard','타공판'],counter:['Counter','조리대'],fridge:['Fridge','냉장고'],tub:['Bathtub','욕조'],sink:['Basin','세면대'],wc:['Toilet','변기'],washer:['Laundry','세탁기'],shoe:['Shoe cabinet','신발장']};
const places={b2:['Bedroom 2','침실 2'],b3:['Bedroom 3','침실 3'],primary:['Main bedroom','안방'],living:['Living room','거실'],kitchen:['Kitchen & dining','주방 · 식당'],entry:['Entry','현관'],bath1:['Hall bath','공용 욕실'],bath2:['En-suite','부부 욕실'],utility:['Utility room','다용도실'],hall:['Hall','복도'],balcony:['Balcony','발코니'],ac:['Service bay','실외기실']};
const rooms=Object.keys(places),opts=['A','B','C'],accent={A:'#694835',B:'#734032',C:'#515341'},seed=new URLSearchParams(location.search);
let opt=opts.includes(seed.get('option'))?seed.get('option'):'A',stage=seed.get('stage')==='later'?'later':'now',lang=seed.get('lang')==='ko'?'ko':'en',level=['0','1','2'].includes(seed.get('tier'))?+seed.get('tier'):1,rid=rooms.includes(seed.get('room'))?seed.get('room'):(seed.has('item')?'b2':'living'),mode=['cut','live','reverse'].includes(seed.get('view'))?seed.get('view'):'render',angle=mode==='reverse'?1:0;
let locked=(!seed.has("option")||opts.includes(seed.get("option")))&&seed.has("item")&&/^\d+$/.test(seed.get("item"))&&fit[stage][level][opt][rid].items[+seed.get("item")]?+seed.get("item"):-1,markers=true,zoomPlan=false,scene=null,anchor=-1,modal=null,wide=false,activeMedia='',selectedShop='all';
const sceneKey=(room=rid,o=opt,n=level,a=stage)=>cases[a+'-'+n+'-'+o+'-'+room],modelFor=room=>models[sceneKey(room)],plan=(o=opt,n=level,s=stage)=>fit[s][n][o],room=()=>plan()[rid],story=(o=opt)=>stories[stage][o];
const amount=p=>p.ids.reduce((n,id)=>n+catalog[id].price,0),sum=r=>r.items.reduce((n,a)=>n+amount(a),0),total=(o=opt,n=level)=>Object.values(plan(o,n)).reduce((v,r)=>v+sum(r),0);
const itemName=(p,r=room())=>p.model==='toddler'?L('Toddler bed','저상형 침대'):p.type==='robe'&&r.id==='kitchen'?L('Tall cabinet','키큰장'):p.type==='sink'&&r.id==='kitchen'?L('Kitchen sink','싱크대'):r.id==='ac'&&p.type==='counter'?L('Outdoor unit','실외기'):T(types[p.type]),prod=p=>p&&catalog[p.model],pname=c=>L(c.name,c.ko||c.name),brand=c=>L(c.brand,c.brandKo||c.brand);
const names=(id,o=opt)=>rooms.indexOf(id)<4?T(story(o).rooms[rooms.indexOf(id)]):T(places[id]),tier=n=>L(['Budget','Medium','High-end'][n],['실속형','중급형','고급형'][n]);
const photo=k=>media[k]||'rooms/'+k+'.webp',thumb=k=>thumbs[k]||photo(k);
const photoTag=k=>'<img data-photo="'+k+'" src="'+photo(k)+'" alt="">';
const ft=mm=>{const q=Math.round(mm/25.4*8),e=q%8;return Math.floor(q/96)+'′ '+Math.floor(q%96/8)+['','⅛','¼','⅜','½','⅝','¾','⅞'][e]+'″'},metric=p=>fmt(p.w)+' × '+fmt(p.d)+' mm',feet=p=>ft(p.w)+' × '+ft(p.d),area=r=>(r.areaMM2/1e6).toFixed(2)+' m² · '+(r.areaMM2/92903.04).toFixed(1)+' ft²';
const goods=()=>L('Furniture subtotal','가구 소계'),excl=()=>L((stage==='now'?'Children’s beds and optional rugs are excluded. ':'')+'Goods only. Allow separately for delivery, mounting, installation, décor and finishes.',(stage==='now'?'아이 침대와 선택 러그는 제외했습니다. ':'')+'상품가 기준입니다. 배송비, 고정 자재, 조립비, 소품과 마감 비용은 별도입니다.');
const estimate=()=>L('Estimated from the sales plan. Confirm dimensions and opening positions on site.','분양 평면도 기준 추정치입니다. 실제 치수와 문·창호 위치를 현장에서 확인하세요.');
const label=p=>p.model==='toddler'?L('Priced separately','별도 비용'):p.fit==='fixture'?L('Existing · verify','기존 · 확인 필요'):p.fit==='included'?L('Part of set','세트 포함'):p.fit==='placeholder'?L('Excluded','금액 제외'):won(amount(p));
const icon=(id,size=18)=>'<svg width="'+size+'" height="'+size+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+({cost:'M4 3H20V21H4ZM8 8H16M8 12H9M12 12H13M16 12H17M8 16H9M12 16H13M16 16H17',share:'M10 14L14 10M13 6L15 4A4 4 0 0121 10L17 14A4 4 0 0111 14M11 18L9 20A4 4 0 013 14L7 10A4 4 0 0113 10',left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',info:'M12 11V17M12 7V7.4M2 12A10 10 0 1022 12A10 10 0 102 12',off:'M3 3L21 21M9 4.6A8 8 0 0119.4 15M15 19.4A8 8 0 014.6 9',plan:'M3 3H21V21H3ZM3 13H10V3M15 12H21M15 16V21',close:'M5 5L19 19M5 19L19 5',bag:'M4 7H20L21 21H3ZM8 9V6A4 4 0 018 6M8 7V5A4 4 0 0116 5V9',compare:'M3 4H10V20H3ZM14 4H21V20H14Z',cube:'M12 2L22 7V17L12 22L2 17V7ZM2 7L12 12L22 7M12 12V22',out:'M9 5H4V20H19V15M13 4H20V11M20 4L10 14',arrow:'M5 12H19M13 6L19 12L13 18',prev:'M19 12H5M11 6L5 12L11 18',down:'M5 9L12 16L19 9',files:'M12 3V16M7 11L12 16L17 11M4 16V21H20V16',max:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12',rotate:'M21 12A9 9 0 1 1 18 5L21 8M21 3V8H16',photo:'M3 5H21V19H3ZM3 16L9 10L13 14L16 11L21 16',pin:'M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12',plus:'M6 12H18M12 6V18',minus:'M6 12H18'}[id]||'')+'"/></svg>';
const btn=(k,v,inside,on=false,title='',cls='')=>'<button data-'+k+'="'+v+'" class="'+cls+'" '+(on?'aria-pressed="true" ':'')+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+inside+'</button>';
const releaseId=document.currentScript?.src ? new URL(document.currentScript.src).searchParams.get('v') : '';
function link(href,label){
 const versioned=releaseId && /^[A-Za-z0-9_.-]+\.(?:csv|html|pdf|zip)(?:\?|$)/.test(href);
 const url=versioned?href+(href.includes('?')?'&':'?')+'v='+releaseId:href;
 return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+icon('out',15)+'</a>'
}

function renderHeader(){
 const go=(kind,sym,title,label=true)=>btn('dialog',kind,icon(sym,19)+(label?'<span>'+title+'</span>':''),false,title);
 $('header').innerHTML='<div class="brand"><svg viewBox="0 0 34 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M2 34V8L11 3V32L2 34ZM32 2V28L23 33V4L32 2ZM11 16L23 10M11 26L23 20M6.5 5.5V33M27.5 3V30.5"/></svg><span>Heristone</span><b>59B</b></div><nav>'+
   go('compare','compare',L('Compare','배치 비교'))+go('shop','cost',L('Budget','예산'))+go('files','files',L('Plans & downloads','도면 및 자료'),false)+cartNav()+
   '</nav><div class="lang">'+btn('lang','en','EN',lang==='en','English')+btn('lang','ko','한국어',lang==='ko','한국어')+'</div>';
 const tabs=document.createElement('div');tabs.id='layouts';tabs.setAttribute('role','group');tabs.setAttribute('aria-label',L('Layout','배치'));
 tabs.innerHTML=opts.map(o=>btn('layout',o,'<b>'+o+'</b><span>'+T(story(o).title)+'</span>',o===opt)).join('');
 $('header').insertBefore(tabs,$('nav'));
}
function planPanel(info){
 const labels=Object.fromEntries(rooms.map(id=>[id,T(places[id])]));
 $('#plan').innerHTML='<div class="map">'+drawPlan(shell,plan(),rid,mode==='cut'||mode==='live'?null:info.cam,accent[opt],labels,zoomPlan)+'</div><div class="map-controls">'+
  btn('zoom',0,icon('plan',17),!zoomPlan,L('Whole plan','전체 평면도'))+btn('zoom',1,icon('plus',17),zoomPlan,L('Room detail','공간 확대'))+btn('fullplan',1,icon('max',16),false,L('Full-screen floor plan','전체 화면 평면도'))+'</div>'+
  '<div class="mapTarget"><button data-enlarge="1" class="map-foot">'+(zoomPlan?L('Room index','공간 목록'):L('Choose a room','공간 선택'))+icon('down',14)+'</button></div>';
 if(zoomPlan)for(const el of $$('#plan [data-foot]')){
  const [k,n]=el.dataset.foot.split('-');
  if(k===rid){el.dataset.item=n;el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',itemName(room().items[n]))}
 }
}
function bar(){
 const s=shell.rooms[rid],i=rooms.indexOf(rid),name=T(places[rid]),role=i<4?names(rid):T(story().title);
 document.title='Heristone 59B · '+opt+' · '+name+' · '+tier(level);
 $('#sub').innerHTML='<div class="spread"><div class="cap"><b>'+String(i+1).padStart(2,'0')+' / 12</b><em></em>'+role+'</div><div class="actions">'+(location.protocol.startsWith('http')?btn('share',1,icon('share',18),false,L('Copy link to this view','이 화면 링크 복사')):'')+btn('fullplan',1,icon('plan',17)+'<span>'+L('Full plan','평면도')+'</span>',false,L('Full-screen floor plan','전체 화면 평면도'),'quickPlan')+'</div></div>'+
  '<h1 class="choose"><span>'+name+'</span>'+icon('down',20)+'<select aria-label="'+L('Room','공간')+'" id="select">'+rooms.map((k,j)=>'<option value="'+k+'" '+(k===rid?'selected':'')+'>'+T(places[k])+(j<4?' · '+names(k):'')+'</option>').join('')+'</select></h1>'+
  '<button class="measure" data-dialog="dimensions" title="'+L('Estimated room sizes','공간별 예상 치수')+' · '+area(s)+'">≈ '+metric(s)+' <i></i> '+feet(s)+' '+icon('out',13)+'</button>'+
  '<p class="synopsis">'+(i<4?T(story().note[i]):roomNote(rid))+'</p>';
 $('#tiers').innerHTML='<div class="settings"><div class="age segment" role="group" aria-label="'+L('Ages','연령')+'">'+
   btn('age','now',L('Ages 4 & 2','4세 · 2세'),stage==='now')+btn('age','later',L('School years','학령기'),stage==='later')+
   '</div><div class="segment levels" role="group" aria-label="'+L('Budget level','예산 수준')+'">'+[0,1,2].map(n=>btn('tier',n,tier(n),n===level)).join('')+'</div></div>'+
   btn('dialog','shop','<span>'+L('Plan ','배치 ')+opt+' · '+goods()+'</span><b>'+won(total())+'</b>'+icon('arrow',18),false,'','sum');
 $('#imageActions').innerHTML=btn('pins','toggle',icon(markers?'pin':'off',20),markers,markers?L('Hide product dots','제품 표시 숨기기'):L('Show product dots','제품 표시 보기'))+btn('wide','toggle',icon(wide?'close':'max',19),false,wide?L('Exit presentation','발표 모드 종료'):L('Presentation view','발표 모드'));
 $('#theatreTitle').innerHTML='<div><b>'+T(story().title)+'</b><strong>'+name+'</strong></div><div class="quickLayouts" role="group" aria-label="'+L('Layout','배치')+'">'+opts.map(o=>btn('switch',o,o,opt===o,o+' · '+T(story(o).title))).join('')+'</div>';
}

function focusTitle(i){
 if(i<0||i>3)return T(places[rid]);
 const now=stage==='now',english={
 A:now?['A first bed and an open rail','A low bed beside the play mat','A bench beside the balcony','A sofa facing the TV wall']:['A desk opposite the bed','A desk beside the wardrobe','A bench beside the balcony','A sofa facing the TV wall'],
 B:now?['Two beds, one clear aisle','Play on one side, clothes on the other','A queen bed beside the balcony','A reading chair on each side']:['Twin beds across a central aisle','Two desks along one wall','A queen bed beside the balcony','A reading chair on each side'],
 C:now?['Open space by the window','Clothes storage opposite the low bed','Storage beside the en-suite','One table for books and meals']:['A reading seat by the window','A chair at the foot of the bed','Storage beside the en-suite','One table for books and meals'],
 },korean={
 A:now?['첫 침대와 열린 옷장','놀이 매트 옆 저상형 침대','발코니 문 옆 벤치','TV 벽을 바라보는 소파']:['침대 맞은편 책상','옷장 옆의 책상','발코니 문 옆 벤치','TV 벽을 바라보는 소파'],
 B:now?['두 침대 사이의 통로','놀이 공간과 옷 수납을 양쪽으로','발코니 옆 퀸 침대','대화를 위한 두 개의 암체어']:['통로 양쪽의 싱글 침대','한쪽 벽에 나란히 둔 책상','발코니 옆 퀸 침대','대화를 위한 두 개의 암체어'],
 C:now?['창가를 비운 아이 방','저상형 침대 맞은편 옷 수납','욕실 옆 벽면 수납','독서와 식사를 한자리에서']:['창가의 독서 의자','침대 발치의 독서 의자','욕실 옆 벽면 수납','독서와 식사를 한자리에서'],
 };
 return L(english[opt][i],korean[opt][i])
}

function storyPanel(){
 const r=room(),c=story(),i=rooms.indexOf(rid);
 $('#tabs').setAttribute('aria-label',L('Room information','공간 정보'));
 $('#tabs').innerHTML=btn('panel','plan',icon('plan',17)+L('Floor plan','평면도'),panel==='plan')+
   btn('panel','items',L('Furniture','제품 목록')+(r.items.length?'<sup>'+r.items.length+'</sup>':''),panel==='items')+btn('panel','notes',L('Notes','설명'),panel==='notes');
 $('#details').innerHTML='<div class="listActions">'+btn('dialog','catalog',L('Browse products','제품 검색')+icon('arrow',15))+(sum(r)?batchButton('room',rid,L('Add room','이 방 제품 담기'),rid):'')+'</div><div class="lineitems">'+r.items.map((p,i)=>itemRow(p,i)).join('')+(!r.items.length?'<p>'+L('No movable furniture proposed.','이동식 가구를 두지 않습니다.')+'</p>':'')+'</div><div class="spread titleline"><strong>'+L('Room subtotal','공간별 소계')+'</strong><b>'+(sum(r)?won(sum(r)):L('No items priced','산정 금액 없음'))+'</b></div><p class="micro">'+excl()+'</p>';
 $('#notes').innerHTML='<h2>'+focusTitle(i)+'</h2><p>'+(i<4?T(c.note[i]):roomNote(rid))+'</p><h3>'+L('Plan ','배치 ')+opt+' · '+T(c.title)+'</h3><p>'+T(c.pitch)+' '+T(c.move)+'</p><h3>'+L('Before ordering','주문 전 확인')+'</h3><p>'+T(c.check)+'</p><p>'+estimate()+'</p>'+btn('dialog','dimensions',area(shell.rooms[rid])+' '+icon('out',15),false,L('Estimated room sizes','공간별 예상 치수'),'outline');
 showPanel(panel);
}

function roomNote(k){
 const table=plan().kitchen.items.find(a=>a.type==='table'),overhang=table?(table.y+table.d-shell.rooms.kitchen.d):0;
 const notes={kitchen:opt==='C'?['Dining moves to the library. The kitchen stays open for prep.','식사 공간은 서재에 두고 주방은 조리 공간으로 비워 둡니다.']:['The table crosses the open edge by '+(overhang)+' mm. Four chairs are included in the set.','식탁이 거실 쪽으로 '+(overhang)+' mm 나옵니다. 의자 네 개가 세트에 포함됩니다.'],entry:['1,175 mm clear in front of the shoe cabinet recess.','신발장 앞 깊이는 약 1,175 mm입니다.'],bath1:['Confirm fixture positions and door clearance.','욕실 기기와 문 여유 공간을 확인하세요.'],bath2:['The shower occupies the short, recessed side of this stepped room.','안쪽으로 꺾인 짧은 벽에 샤워 공간이 있습니다.'],utility:['Check water and drain connections before choosing an appliance.','세탁기 구매 전 급수 및 배수 위치를 확인하세요.'],hall:['The 6,300 mm nominal run ends at the bedroom jamb. A further 725 mm connects to the living room.','복도 6,300 mm는 침실 문틀까지이며 거실 경계까지 725 mm가 더 이어집니다.'],balcony:['The main bedroom opens onto a separate glazed balcony.','안방 창호 너머에는 별도의 발코니가 있습니다.'],ac:['Keep the service hatch and louver clear. Confirm the equipment on site.','점검구와 루버를 막지 마세요. 설비 위치를 확인하세요.']};
 return T(notes[k])
}
function itemRow(p,i,id=rid){
 const c=prod(p);
 return btn('item',i,'<span class="sq">'+(c?'<img alt="" src="'+c.img+'">':icon('plan'))+'</span><span class="cell"><b>'+(c?pname(c):itemName(p,plan()[id]))+'</b><small>'+itemName(p,plan()[id])+' · '+metric(p)+'</small></span><span class="charge">'+label(p)+'</span>',false,'','row item'+i).replace('data-item','data-id="'+id+'" data-item')
}
function linkedItem(){
 const i=locked,a=room().items[i];
 $$('.marked').forEach(e=>e.classList.remove('marked'));
 if(!a)return;
 $$('.item'+i+',[data-foot="'+rid+'-'+i+'"]').forEach(e=>e.classList.add('marked'));
 scene?.highlight?.(i);
}
function updatePins(pins){
 $('#dots').innerHTML=markers?Object.entries(pins||{}).map(([i,[x,y]])=>{
  const a=room().items[i],c=prod(a);
  if(!a)return '';
  return '<button class="dot item'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+(c?pname(c):itemName(a))+'" data-item="'+i+'"><i></i></button>'
 }).join(''):'';linkedItem();
}
function hover(i,event){
 if(modal)return;
 if(i!==anchor){
  anchor=i;$$('.hot').forEach(e=>e.classList.remove('hot'));
  scene?.highlight?.(i<0?locked:i);
  if(i>=0)$$('.item'+i+',[data-foot="'+rid+'-'+i+'"]').forEach(e=>e.classList.add('hot'));
 }
 const tip=$('#tip'),a=room().items[i];
 if(i<0||!a||!event){tip.hidden=true;return}
 const c=prod(a),v=event.target?.closest?.('button,[data-item]')?.getBoundingClientRect();
 tip.hidden=false;
 tip.innerHTML=(c?'<img alt="" src="'+c.img+'">':'')+'<div><small>'+(c?productSource(c)+' · '+c.sku:T(places[rid]))+'</small><strong>'+(c?pname(c):itemName(a))+'</strong><span>'+(c?L(c.dims,c.dimsKo||c.dims):metric(a))+'</span><b>'+(a.model==='toddler'?won(c.listedPrice)+' · ':'')+label(a)+'</b></div>';
 const x=v?v.left+v.width*.5:event.clientX,y=v?v.top+v.height*.5:event.clientY,w=tip.offsetWidth,h=tip.offsetHeight;
 tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x+18+w>innerWidth?x-18-w:x+18))+'px';tip.style.top=Math.max(6,Math.min(innerHeight-6-h,y-h*.5))+'px'
}
function render(){
 if(!models[sceneKey()+'-r']){if(mode==='reverse')mode='render';angle=0}
 hover(-1);scene?.stop();scene=null;
 const base=sceneKey(),key=base+(angle?'-r':''),info=models[key],r=room();
 const changed=activeMedia!==key;
 activeMedia=key;
 document.body.classList.toggle('wide',wide);for(const el of [$('#inspector'),$('header'),$('#bottom')])el.inert=wide;document.documentElement.lang=lang;document.documentElement.style.setProperty('--accent',accent[opt]);
 document.body.classList.remove('modelError');document.body.classList.toggle('model',mode==='live'||mode==='cut');
 document.body.classList.toggle('has-selection',locked>=0);
 renderHeader();bar();planPanel(info);storyPanel();
 const host=$('#view'),vs=$('#camera'),is3=mode==='live'||mode==='cut';
 (is3?$('#modelActions'):$('#viewport')).append($('#viewTools'),$('#imageActions'));
 $('#dots').innerHTML='';
 host.replaceChildren();delete host.dataset.loaded;
 const image=new Image();image.alt=opt+' · '+T(places[rid])+(rid!==names(rid)&&names(rid)!==T(places[rid])?' · '+names(rid):'')+(angle?L(' · Reverse',' · 반대편'):'');image.dataset.photo=key;image.fetchPriority='high';image.src=photo(key);host.append(image);
 if(changed&&!is3)image.className='enter';
 $('#viewport').classList.toggle('edge-pin',!is3&&Object.values(info.pins||{}).some(([x,y])=>x>74&&y<22));
 vs.innerHTML='<div class="modes">'+btn('mode','render',icon('photo')+L('Interior','실내'),mode==='render')+(models[base+'-r']?btn('mode','reverse',icon('rotate')+L('Reverse','반대편'),mode==='reverse'):'')+btn('mode','cut',icon('cube')+L('Cutaway','입체도'),mode==='cut')+btn('mode','live',icon('eye')+L('Live 3D','3D 보기'),mode==='live')+'</div>';
 $('#viewTools').innerHTML=is3?btn('tool','out',icon('minus'),false,L('Zoom out','축소'))+btn('tool','in',icon('plus'),false,L('Zoom in','확대'))+(mode==='cut'?btn('tool','top',icon('plan'),false,L('Top','위에서 보기')):'')+btn('tool','reset',icon('rotate'),false,L('Reset','초기화')):'';
 $('#caption').innerText=is3?L('Drag to turn · Use + and − to zoom','드래그하여 회전 · +, −로 확대 및 축소'):(r.items.length?L('Select a dot to check a product. The room list includes items outside the view.','점을 눌러 제품을 확인하세요. 화면 밖 가구도 목록에서 볼 수 있습니다.'):L('Existing features shown for reference.','기존 시설을 참고용으로 표시했습니다.'));
 if(is3){
  const here=scene=RoomView.mount(host,r,info,info.cam,mode==='cut',hover,i=>openSheet('item',i),updatePins);
  here.ready.catch(e=>{if(here.cancelled)return;console.warn(e);document.body.classList.add("modelError");host.replaceChildren(image);updatePins(info.pins);$('#viewTools').innerHTML='';$('#caption').innerText=L('3D unavailable on this device. Showing the matched interior.','3D를 사용할 수 없어 같은 실내 투시도를 표시합니다.')});
 }else updatePins(info.pins);
 if(locked>=0&&r.items[locked]){
  const a=r.items[locked],c=prod(a),seen=Object.hasOwn(info.pins,locked);
  $('#caption').innerHTML='<div class="tracking">'+btn('item',locked,icon('pin',16)+(c?pname(c):itemName(a)))+'<span>'+(!seen&&mode!=='cut'?L('Outside this view','이 시점에서는 보이지 않음'):metric(a))+'</span>'+btn('clear',1,icon('close',17),false,L('Clear highlight','선택 해제'))+'</div>'
 }
 $('#film').innerHTML=rooms.map((k,i)=>btn('room',k,'<img alt="" src="'+(thumb(sceneKey(k)))+'"><span>'+T(places[k])+'</span>',k===rid,T(places[k]))).join('');


 alignFilm();
 for(const e of $$('.inspector-content'))e.scrollTop=0;
 const row=$('#details .marked');if(row)$('#details').scrollTop=Math.max(0,row.offsetTop-$('#details').clientHeight*.42);
 $('#bottom').innerHTML='<span>'+estimate()+'</span>'+btn('dialog','method',L('How to read these views','도면과 이미지 안내')+' '+icon('out',14));
 for(const dir of [-1,1]){
   const n=(rooms.indexOf(rid)+dir+rooms.length)%rooms.length;
   const next=T(places[rooms[n]]),title=(dir===1?L('Next room','다음 공간'):L('Previous room','이전 공간'))+' · '+next;
   const button=$('[data-step="'+dir+'"]');button.title=title;button.setAttribute('aria-label',title);
 }
 $('#liveRoom').textContent=opt+' · '+T(places[rid])+' · '+tier(level);
 saveView();
}

function saveView(){
 const url=new URL(location.href);url.search=new URLSearchParams({option:opt,room:rid,tier:level,stage,view:mode,lang});if(angle&&mode==='live')url.searchParams.set('angle','1');if(locked>=0)url.searchParams.set('item',locked);try{history.replaceState({},'',url)}catch(e){}
}

// Structure the same study data for a gallery and a room inspector.
let theatreScroll=0;
let panel=matchMedia('(max-width: 900px)').matches?'items':'plan';
$('#layouts').remove();
$('#center').insertAdjacentHTML('beforeend','<div id="ribbon">'+btn('step',-1,icon('left',19))+'<div id="strip"></div>'+btn('step',1,icon('right',19))+'</div>');
$('#strip').append($('#film'));
$('#viewport').insertAdjacentHTML('beforeend','<div id="imageActions"></div>');
$('#viewport').insertAdjacentHTML('afterend','<div id="modelBar"><div id="modelActions"></div></div>');
$('#modelBar').prepend($('#camera'));
$('#center').insertAdjacentHTML('afterbegin','<div id="theatreTitle"></div>');
$('main').insertAdjacentHTML('beforeend','<aside id="inspector"><div id="tabs" role="group"></div><div id="panels"></div></aside>');
$('#inspector').prepend($('#sub'));$('#inspector').append($('#tiers'));
$('#panels').append($('#plan'),$('#details'));$('#panels').insertAdjacentHTML('beforeend','<section id="notes"></section>');
for(const el of $$('#panels > *'))el.classList.add('inspector-content');
document.body.insertAdjacentHTML('beforeend','<div id="liveRoom" class="sr" aria-live="polite"></div><div id="toast" role="status" hidden></div>');
function showPanel(k){
 panel=k;
 for(const button of $$('#tabs button')){
  const on=button.dataset.panel===k;
  if(on)button.setAttribute('aria-pressed','true');else button.removeAttribute('aria-pressed');
  const target=button.dataset.panel==='items'?'details':button.dataset.panel;
  button.setAttribute('aria-controls',target);$('#'+target).hidden=!on;
 }
}
function browse(dir){
 const n=(rooms.indexOf(rid)+dir+rooms.length)%rooms.length;
 locked=-1;selectRoom(rooms[n]);render();
}
function notifyView(message){
 const t=$('#toast');t.textContent=message;t.hidden=false;
 clearTimeout(notifyView.t);notifyView.t=setTimeout(()=>t.hidden=true,2300)
}
async function copyView(){
 const url=location.href;
 try{await navigator.clipboard.writeText(url)}
 catch(e){
  const prev=document.activeElement,field=document.createElement('textarea');field.value=url;field.className='sr';document.body.append(field);field.focus();field.select();
  let done=false;try{done=document.execCommand('copy')}catch{}
  field.remove();prev.focus({preventScroll:true});
  if(!done){window.prompt(L('Copy this link','이 링크를 복사하세요'),url);return}
 }
 notifyView(L('Link copied for ','링크 복사 완료 · ')+T(places[rid]));
}
function focusControl(el){
 if(!el?.isConnected)return;
 el.focus({preventScroll:true});
}
function keepFocus(b){
 if(!b.matches(':focus-visible'))return;
 const key=['layout','age','tier','lang','mode','wide','pins','zoom','goto','clear','pick','select','room','switch'].find(t=>t in b.dataset);
 if(!key)return;
 const scope=b.closest('dialog')?'dialog ':b.closest('#plan')?'#plan ':b.closest('#film')?'#film ':'';
 queueMicrotask(()=>focusControl($(scope+'[data-'+key+'="'+b.dataset[key]+'"]')||$('#select')));
}
function guide(){
 return '<h3>'+L('Tour the apartment','공간 둘러보기')+'</h3><p>'+L('Swipe across a room photo or use the left and right arrow keys to move between rooms. Select a white dot to see the product, price and plan position. The room list includes items beyond the camera’s view.','실내 이미지를 좌우로 밀거나 방향키를 눌러 공간을 이동하세요. 흰색 점을 선택하면 제품 정보와 가격, 배치 위치를 확인할 수 있습니다. 화면에 보이지 않는 가구도 제품 목록에서 확인하세요.')+'</p><p>'+L('Use the expand icon on the photo to present. Choose A, B or C on screen or on the keyboard to switch layouts in the same room. Press Esc to return.','이미지의 확대 버튼을 누르면 발표 모드가 열립니다. 화면이나 키보드에서 A, B, C를 선택해 같은 공간의 배치를 바꿔 보세요. Esc 키를 누르면 돌아갑니다.')+'</p>'
}
function returnToImage(){
 if(!wide&&innerWidth<=900&&$('#sub').getBoundingClientRect().top<-16)$('#sub').scrollIntoView({block:'start'});
}
let swipeStart;
$('#viewport').addEventListener('touchstart',e=>{
 swipeStart=(!scene&&e.touches.length===1&&!e.target.closest('button'))?e.touches[0]:null;
},{passive:true});
$('#viewport').addEventListener('touchcancel',()=>swipeStart=null);
$('#viewport').addEventListener('touchend',e=>{
 const start=swipeStart;swipeStart=null;if(!start||scene||modal||e.touches.length)return;
 const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
 if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.7)browse(dx<0?1:-1);
},{passive:true});
for(const kind of ['pointerover','focusin'])$('#plan').addEventListener(kind,e=>{
 const node=e.target.closest('[data-room]');if(!node)return;
 const foot=$('.map-foot');foot.textContent=T(places[node.dataset.room])+' · '+area(shell.rooms[node.dataset.room]);foot.classList.add('hover');
});
for(const kind of ['pointerout','focusout'])$('#plan').addEventListener(kind,e=>{
 if(!e.target.closest('[data-room]'))return;
 const foot=$('.map-foot');foot.innerHTML=L('Choose a room','공간 선택')+icon('down',14);foot.classList.remove('hover');
});
function alignFilm(){
 const film=$('#film'),focus=film.querySelector('[aria-pressed]');
 if(!focus||!focus.offsetWidth)return;
 const step=focus.offsetWidth+parseFloat(getComputedStyle(film).gap);
 const count=Math.round((film.clientWidth+parseFloat(getComputedStyle(film).gap)-6)/step);
 film.scrollLeft=Math.max(0,focus.offsetLeft-3-Math.floor(count/2)*step);
}
new ResizeObserver(alignFilm).observe($('#film'));
function expandPlan(){
 const dlg=$('dialog'),labels=Object.fromEntries(rooms.map(id=>[id,T(places[id])]));
 hover(-1);modal='map';dlg.className='planDialog';
 dlg.innerHTML='<div class="modalhead spread"><h2 id="dlgTitle">'+L('Choose a room','공간 선택')+'</h2>'+btn('fullplan',1,icon('max',17)+L('Full plan','평면도'),false,'','goFull')+btn('close',1,icon('close',22),false,L('Close','닫기'))+'</div><div class="planPick"><div class="mapLarge">'+drawPlan(shell,plan(),rid,mode==='cut'||mode==='live'?null:models[activeMedia].cam,accent[opt],labels,false)+'</div><div class="roomList">'+rooms.map((k,n)=>btn('room',k,'<small>'+String(n+1).padStart(2,'0')+'</small>'+T(places[k])+'<span>'+(shell.rooms[k].areaMM2/1e6).toFixed(2)+' m²</span>',rid===k)).join('')+'</div></div>';
 dlg.showModal();dlg.scrollTop=0;
}

function cartNav(){
 const count=typeof cartCount==='function'?cartCount():0;
 const title=L('My list','내 목록');
 return btn('dialog','cart',icon('bag',19)+'<span>'+title+'</span><b class="qtyBadge" '+(count?'':'hidden')+'>'+count+'</b>',false,title+' ('+count+')','cartLink')
}
function refreshCartBadge(){
 const count=cartCount();
 for(const b of $$('.cartLink')){
  const badge=b.querySelector('.qtyBadge');
  badge.textContent=count;badge.hidden=!count;
  const title=L('My list','내 목록')+' ('+count+')';
  b.title=title;b.setAttribute('aria-label',title);
 }
}
const productCart=(id,r)=>typeof cartButton==='function'?cartButton(id,r):'';
function batchButton(kind,index,label,origin){
 return '<button class="batch" data-batch="'+kind+'" data-index="'+index+'" data-origin="'+origin+'">'+icon('plus',16)+label+'</button>'
}

function quickProduct(id,r){
 const c=catalog[id],price=c.listedPrice||c.price||c.sourcePriceKRW;
 return '<div class="purchaseLead"><img src="'+c.img+'" alt=""><div><small>'+productSource(c)+' · '+c.sku+'</small>'+
   link(c.url,pname(c))+'<strong>'+won(price)+'</strong>'+productCart(id,r)+'</div></div>'
}

// An isolated plan study. Keep the camera in drawing units between variations.
function openPlanViewer(){
 if(document.querySelector('dialog.planView[open]'))return;
 const previous=modal,viewer=document.createElement('dialog');
 const find=q=>viewer.querySelector(q);
 let o=opt,n=level,s=stage,svg,box,cx,cy,zoom=1;
 const maxZoom=12,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const title=L('Floor plan','평면도'),budget=L('Budget tier','예산 등급'),age=L('Ages','연령');
 const ageLabels={now:L('Ages 4 & 2','4세 · 2세'),later:L('School years','학령기')};
 const icon=path=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
 const button=(id,path,hint,text='')=>'<button type="button" data-pv="'+id+'" title="'+hint+'" aria-label="'+hint+'">'+icon(path)+(text?'<span>'+text+'</span>':'')+'</button>';
 const select=(id,hint,entries,value)=>'<div class="pv-select"><select data-pv="'+id+'" aria-label="'+hint+'" title="'+hint+'">'+entries.map(([key,label])=>'<option value="'+key+'"'+(key===value?' selected':'')+'>'+label+'</option>').join('')+'</select>'+icon('M6 9l6 6 6-6')+'</div>';
 const reveal=L('Tap the plan or press H to show controls','평면도를 누르거나 H 키를 눌러 도구 표시');
 const hide=L('Plan only','도면만 보기');
 const panHelp=L('Drag to pan. Pinch or scroll to zoom. Use arrow keys, + and −, or 0 to fit. H hides controls. Escape closes the plan.','드래그 또는 방향키로 이동하고 두 손가락이나 스크롤, +, − 키로 확대·축소하세요. 0은 화면 맞춤, H는 도구 숨김, Esc는 닫기입니다.');
 viewer.className='planView';
 viewer.setAttribute('aria-label',title+' · 59B');
 viewer.innerHTML='<div class="pv-head">'+
  '<div class="pv-name"><b>59B</b><span aria-live="polite"></span></div>'+
  '<div class="pv-options"><div class="pv-layouts" role="group" aria-label="'+L('Layout','배치')+'">'+
  opts.map(key=>'<button type="button" data-pv-layout="'+key+'">'+key+'</button>').join('')+'</div>'+
  select('age',age,Object.entries(ageLabels),s)+select('tier',budget,[0,1,2].map(k=>[k,tier(k)]),n)+'</div>'+
  button('close','M6 6l12 12M18 6L6 18',L('Close floor plan','평면도 닫기')+' (Esc)')+'</div>'+
  '<div class="pv-board" tabindex="0" autofocus role="group" aria-label="'+panHelp+'"></div>'+
  '<div class="pv-tools" role="group" aria-label="'+L('View controls','보기 도구')+'">'+
  button('out','M5 12h14',L('Zoom out','축소')+' (−)')+'<span class="pv-percent" aria-live="polite"></span>'+
  button('in','M5 12h14M12 5v14',L('Zoom in','확대')+' (+)')+
  button('fit','M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5M9 8h6v8H9Z',L('Fit to screen','화면에 맞추기')+' (0)',L('Fit','맞춤'))+
  button('hide','M3 3l18 18M10.4 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.3 4.3M15 18.6a11 11 0 0 1-3 .4C5.5 19 2 12 2 12a18 18 0 0 1 4-5M9.9 9.9a3 3 0 0 0 4.2 4.2',hide+' (H) · '+reveal,hide)+'</div>';
 const board=find('.pv-board'),percent=find('.pv-percent'),plus=find('[data-pv="in"]'),minus=find('[data-pv="out"]');
 const scale=rect=>Math.min(rect.width/box.width,rect.height/box.height)*zoom;
 function draw(){
  if(!svg)return;
  const rect=board.getBoundingClientRect(),k=scale(rect);
  if(!k)return;
  if(zoom===1){
   cx=box.x+box.width/2;cy=box.y+box.height/2;
  }else{
   // Allow a margin around the drawing, but never pan the entire plan away.
   cx=clamp(cx,box.x,box.x+box.width);cy=clamp(cy,box.y,box.y+box.height);
  }
  const w=rect.width/k,h=rect.height/k;
  svg.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));
  const text=Math.round(100*zoom)+'%';
  if(percent.textContent!==text)percent.textContent=text;
  minus.disabled=zoom===1;plus.disabled=zoom===maxZoom;
 }
 function render(){
  board.innerHTML=drawPlan(shell,plan(o,n,s),'',null,accent[o],{},false);
  svg=board.firstElementChild;
  if(!box){
   const {x,y,width,height}=svg.viewBox.baseVal;
   box={x,y,width,height};
  }
  const label=T(stories[s][o].title);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',[title,o,label,ageLabels[s],tier(n)].join(' · '));
  find('.pv-name span').textContent=label;
  for(const b of viewer.querySelectorAll('[data-pv-layout]')){
   const key=b.dataset.pvLayout;
   b.title=key+' · '+T(stories[s][key].title);
   b.setAttribute('aria-label',b.title);
   b.setAttribute('aria-pressed',String(key===o));
  }
  draw();
 }
 // Align the same world point with the cursor, or the moving pinch midpoint.
 function move(factor,from,to=from){
  const rect=board.getBoundingClientRect(),old=scale(rect);
  if(!old)return;
  zoom=clamp(zoom*factor,1,maxZoom);
  if(from){
   const k=scale(rect),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
   cx+=(from.x-x)/old-(to.x-x)/k;cy+=(from.y-y)/old-(to.y-y)/k;
  }
  draw();
 }
 function toggleTools(){
  const hidden=viewer.classList.toggle('pv-clean');
  board.setAttribute('aria-label',hidden?reveal:panHelp);
  board.focus({preventScroll:true});draw();
 }
 const observer=new ResizeObserver(draw);
 function dispose(){
  observer.disconnect();
  if(viewer.isConnected){
   viewer.remove();
   if(modal==='planView')modal=previous;
  }
 }
 function close(){viewer.close();dispose()}
 const actions={in:()=>move(1.4),out:()=>move(1/1.4),fit:()=>{zoom=1;draw()},hide:toggleTools,close};
 viewer.addEventListener('close',dispose);
 viewer.addEventListener('cancel',e=>{e.preventDefault();close()});
 for(const name of ['click','dblclick','change','input','keydown','pointerover','pointerout','focusin','focusout','wheel']){
  viewer.addEventListener(name,e=>e.stopPropagation());
 }
 viewer.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.pvLayout){o=b.dataset.pvLayout;render()}
  else actions[b.dataset.pv]();
 });
 viewer.addEventListener('change',e=>{
  if(e.target.dataset.pv==='tier')n=+e.target.value;
  else if(e.target.dataset.pv==='age')s=e.target.value;
  else return;
  render();
 });
 viewer.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const key=e.key.toLowerCase();
  if(key==='escape'){e.preventDefault();close();return}
  if(viewer.classList.contains('pv-clean')&&(key==='enter'||key===' ')){
   e.preventDefault();toggleTools();return;
  }
  if(e.target.tagName==='SELECT'&&key!=='h')return;
  const shortcuts={'+':'in','=':'in','-':'out','0':'fit','h':'hide'};
  if(shortcuts[key]){
   e.preventDefault();
   if(key!=='h'||!e.repeat)actions[shortcuts[key]]();
  }else if(opts.includes(key.toUpperCase())){
   e.preventDefault();o=key.toUpperCase();render();
  }else if(key.startsWith('arrow')){
   e.preventDefault();
   const step=(e.shiftKey?150:50)/scale(board.getBoundingClientRect());
   cx+=step*((key==='arrowright')-(key==='arrowleft'));
   cy+=step*((key==='arrowdown')-(key==='arrowup'));draw();
  }
 });
 board.addEventListener('wheel',e=>{
  e.preventDefault();
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?board.clientHeight:1);
  move(Math.exp(-delta*(e.ctrlKey ? .009 : .002)),{x:e.clientX,y:e.clientY});
 },{passive:false});
 board.addEventListener('dblclick',e=>{
  e.preventDefault();move(zoom===maxZoom?1/maxZoom:2,{x:e.clientX,y:e.clientY});
 });
 const pointers=new Map();
 let origin;
 function gesture(){
  const [a,b]=pointers.values();
  if(!b)return a;
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
 }
 board.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size>=2)return;
  board.setPointerCapture(e.pointerId);
  const point={x:e.clientX,y:e.clientY};
  origin=pointers.size?null:point;
  pointers.set(e.pointerId,point);
  board.classList.add('pv-moving');
  board.focus({preventScroll:true});
 });
 board.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const before=gesture(),point={x:e.clientX,y:e.clientY};
  pointers.set(e.pointerId,point);
  if(origin&&Math.hypot(point.x-origin.x,point.y-origin.y)>4)origin=null;
  const after=gesture();
  move(before.d&&after.d?after.d/before.d:1,before,after);
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture']){
  board.addEventListener(name,e=>{
   if(!pointers.delete(e.pointerId))return;
   if(!pointers.size)board.classList.remove('pv-moving');
   if(origin&&name==='pointerup'&&viewer.classList.contains('pv-clean'))toggleTools();
   origin=null;
  });
 }
 document.body.append(viewer);modal='planView';
 try{viewer.showModal();render();observer.observe(board)}
 catch(error){dispose();throw error}
}

/* Local purchase list. Each SKU has a quantity and a set of covered placements.
   A placement is a specific component in item.ids, never the model or alternatives.
   The same unit can satisfy one placement per scheme when the buyer elects to merge. */
const cartUI=(()=>{
 const key='heristone59b.cart.v1';
 const known=id=>typeof id==='string'&&Object.hasOwn(catalog,id);
 const unit=id=>Number(catalog[id].listedPrice||catalog[id].price||catalog[id].sourcePriceKRW);
 const scope=()=>[stage,opt,level].join('-');
 const scheme=s=>{const [age,o,n]=s.split('-');return o+' · '+tier(+n)+' · '+(age==='now'?L('Ages 4 & 2','4세 · 2세'):L('School years','학령기'))};
 const labelCount=n=>L(fmt(n)+(n===1?' item':' items'),fmt(n)+'개');
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const unique=arr=>[...new Set(arr)];
 const fresh=id=>({id,qty:0,bought:0,slots:[],room:''});
 const slotScope=slot=>slot.split(':')[0];
 const slotRoom=slot=>slot.split(':')[1];
 function validSlot(slot,id){
  if(typeof slot!=='string'||!/^(now|later)-[ABC]-[012]:[a-z0-9]+:\d+:\d+$/.test(slot))return false;
  const [s,r,i,j]=slot.split(':'),[age,o,t]=s.split('-');
  return rooms.includes(r)&&fit[age][t][o][r]?.items[i]?.ids[j]===id;
 }
 function read(text){
  const list=new Map();
  if(!text)return list;
  try{
   const rows=JSON.parse(text);
   if(Array.isArray(rows))for(const row of rows){
    if(!row||!known(row.id)||!Number.isSafeInteger(row.qty)||row.qty<1||row.qty>999)continue;
    const line=fresh(row.id);line.qty=row.qty;
    if(Number.isInteger(row.bought))line.bought=Math.max(0,Math.min(line.qty,row.bought));
    if(rooms.includes(row.room))line.room=row.room;
    if(Array.isArray(row.slots))line.slots=unique(row.slots.filter(slot=>validSlot(slot,line.id)));
    list.set(line.id,line);
   }
  }catch{}
  return list;
 }
 let saved=true,list=new Map(),prompt=null,feedback='';
 try{list=read(localStorage.getItem(key))}catch{saved=false}
 const entries=(src=list)=>Array.from(src.values());
 const count=(src=list)=>entries(src).reduce((n,r)=>n+r.qty,0);
 const totalOf=(rows=entries())=>rows.reduce((n,r)=>n+r.qty*unit(r.id),0);
 const groupsOf=rows=>{
  const groups=new Map();
  for(const r of rows){
   const name=storeName(catalog[r.id]);
   if(!groups.has(name))groups.set(name,[]);
   groups.get(name).push(r);
  }
  return [...groups];
 };
 const schemesOf=rows=>unique(rows.flatMap(r=>r.slots.map(slotScope)));
 const roomsOf=r=>unique([...r.slots.map(slotRoom),r.room].filter(Boolean)).map(k=>T(places[k])).join(' · ');
 function budgetUnits(r){
  const used=new Map();
  for(const slot of r.slots)used.set(slotScope(slot),(used.get(slotScope(slot))||0)+1);
  return Math.min(r.qty,Math.max(0,...used.values()));
 }
 function role(r){
  const priced=budgetUnits(r);
  if(priced>0&&priced<r.qty)return L(priced+' budgeted · '+(r.qty-priced)+' extra','예산 포함 '+priced+'개 · 추가 '+(r.qty-priced)+'개');
  return r.slots.length?L('Budget item','예산 포함'):r.id==='mat'||catalog[r.id].referenceOnly||catalog[r.id].listedPrice?
   L('Priced separately','별도 비용'):L('Added individually','개별 선택');
 }
 function save(){
  try{
   if(list.size)localStorage.setItem(key,JSON.stringify(entries()));
   else localStorage.removeItem(key);
   saved=true;
  }catch{saved=false}
  if(typeof refreshCartBadge==='function')refreshCartBadge();
 }
 function controls(r){
  const name=safe(pname(catalog[r.id]));
  const minus=r.qty===1?L('Remove ','삭제 · '):L('Decrease quantity of ','수량 줄이기 · ');
  return '<div class="cart-step" role="group" aria-label="'+name+'"><button type="button" data-cart-minus="'+r.id+'" aria-label="'+minus+name+'">'+icon('minus',15)+'</button><output aria-live="polite">'+r.qty+'</output><button type="button" data-cart-plus="'+r.id+'" aria-label="'+L('Increase quantity of ','수량 늘리기 · ')+name+'"'+(r.qty>=999?' disabled':'')+'>'+icon('plus',15)+'</button></div>';
 }
 function button(id,roomId=''){
  if(!known(id)||!(unit(id)>0))return '';
  const r=list.get(id),room=rooms.includes(roomId)?roomId:'';
  const action=r?controls(r):'<button type="button" data-cart-add="'+id+'" aria-label="'+L('Add to cart','장바구니 담기')+' · '+safe(pname(catalog[id]))+'">'+icon('plus',16)+L('Add to cart','장바구니 담기')+'</button>';
  return '<div class="cart-inline" data-cart-id="'+id+'" data-cart-room="'+room+'">'+action+'<button type="button" data-dialog="cart">'+L('My list','내 목록')+icon('right',15)+'</button></div>';
 }
 function refresh(){
  if(typeof refreshCartBadge==='function')refreshCartBadge();
  const dlg=$('dialog');
  if(dlg?.open&&dlg.classList.contains('cart')){
   const paper=dlg.querySelector('.paper');
   if(paper)paper.innerHTML=sheet();
  }
  for(const widget of $$('.cart-inline')){
   const {cartId,cartRoom}=widget.dataset;
   widget.outerHTML=button(cartId,cartRoom);
  }
 }
 // Allocate distinct placements to repeated products such as chairs and slats.
 function placements(kind,id,roomId=rid){
  const s=scope(),requests=[];
  for(const k of rooms){
   if(kind==='room'&&k!==id||kind==='item'&&k!==roomId)continue;
   plan()[k].items.forEach((a,i)=>{
    if(kind==='item'&&i!==Number(id))return;
    a.ids.forEach((sku,j)=>{
     if(known(sku)&&catalog[sku].price>0)requests.push([sku,[s,k,i,j].join(':')]);
    });
   });
  }
  return requests;
 }
 function apply(source,requests){
  const next=new Map(entries(source).map(r=>[r.id,{...r,slots:r.slots.slice()}]));
  for(const [sku,slot] of requests){
   const line=next.get(sku)||fresh(sku);
   if(!line.slots.includes(slot))line.slots.push(slot);
   const n=line.slots.filter(v=>slotScope(v)===slotScope(slot)).length;
   line.qty=Math.max(line.qty,n);
   next.set(sku,line);
  }
  return next;
 }
 function show(){
  if($('dialog')?.open&&$('dialog').classList.contains('cart')){refresh();$('dialog').scrollTop=0}
  else openSheet('cart');
 }
 function commit(requests,label){
  const before=count(),after=apply(list,requests),increase=count(after)-before;
  list=after;prompt=null;
  save();
  const result=increase?L('Added '+labelCount(increase)+' to your cart.',labelCount(increase)+'를 장바구니에 담았습니다.'):L('These quantities are already in your cart.','필요한 수량이 이미 장바구니에 있습니다.');
  feedback=label+' · '+result;
  show();
  return increase;
 }
 function batch(kind,id,roomId=rid){
  if(!['item','room','plan'].includes(kind))return 0;
  const requests=placements(kind,id,roomId),other=schemesOf(entries()).some(s=>s!==scope());
  const tag=kind==='plan'?scheme(scope()):T(places[kind==='item'?roomId:id])+' · '+scheme(scope());
  prompt=null;
  if(!requests.length){
   feedback=L('No priced components here. Add separately priced products from their listings.','예산에 포함된 제품이 없습니다. 별도 비용 제품은 개별 상품에서 담으세요.');
   show();return 0;
  }
  if(other&&requests.some(([sku,slot])=>!list.get(sku)?.slots.includes(slot))){
   prompt={type:'merge',tag,requests};
   show();return 0;
  }
  return commit(requests,tag);
 }
 function confirmPanel(){
  if(!prompt)return '';
  const cancel='<button type="button" data-cart-cancel>'+L('Cancel','취소')+'</button>';
  if(prompt.type==='clear')return '<div class="cart-confirm" role="group"><h3>'+L('Clear the whole cart?','장바구니를 비울까요?')+'</h3><p>'+L('This also clears purchase marks on this device.','이 기기에서 구매 완료 표시도 함께 지워집니다.')+'</p><div>'+cancel+'<button type="button" data-cart-reset>'+L('Clear cart','모두 삭제')+'</button></div></div>';
  const next=apply(list,prompt.requests),extra=count(next)-count();
  return '<div class="cart-confirm" role="group"><h3>'+L('Combine selections?','기존 목록에 추가할까요?')+'</h3><p>'+safe(prompt.tag)+' · '+L('Your cart includes another layout, budget or stage. Keep existing products and add only the quantities still needed. Matching items count once.','다른 배치, 예산 또는 시기의 제품이 있습니다. 기존 제품을 유지하고 필요한 수량만 추가합니다. 중복 제품은 한 번만 계산합니다.')+'</p><strong>'+L('After combining','추가 후')+' · '+labelCount(count(next))+' · '+won(totalOf(entries(next)))+'</strong><div>'+cancel+'<button type="button" data-cart-merge>'+L('Combine','목록 합치기')+' (+'+extra+')</button></div></div>';
 }
 function article(c){
  const sku=String(c.sku).replace(/[.\s-]/g,'');
  return c.brand==='IKEA'&&/^\d{8}$/.test(sku)?sku:'';
 }
 const copyMark='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="1"/><path d="M15 5V3H4v13h2"/></svg>';
 const checkMark='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
 function row(r){
  const c=catalog[r.id],title=safe(pname(c)),sku=article(c),shop=storeName(c),origin=roomsOf(r),done=r.bought===r.qty;
  const number=sku?'<button type="button" data-cart-copy="'+r.id+'" aria-label="'+L('Copy article number ','제품번호 복사 ')+sku+'">'+copyMark+'<span>'+c.sku+'</span></button>':'<span>'+safe(c.sku)+'</span>';
  const data='<div class="cart-line-info"><h3>'+link(c.url,title)+'</h3><div>'+safe(formatDims(c))+'</div><div>'+role(r)+(origin?' · '+origin:'')+'</div><div class="cart-availability">'+stateText(c.status)+' · '+safe(c.checked||c.listingCheckedKST)+' KST</div></div>';
  const money='<div class="cart-amount"><b>'+won(unit(r.id)*r.qty)+'</b>'+(r.qty>1?'<span>'+won(unit(r.id))+' × '+r.qty+'</span>':'')+'</div>';
  const image='<a class="cart-photo" href="'+c.url+'" target="_blank" rel="noopener noreferrer" aria-label="'+title+' · '+shop+'"><img src="'+c.img+'" alt="" loading="lazy"></a>';
  const purchased='<button type="button" data-cart-bought="'+r.id+'" aria-pressed="'+done+'" aria-label="'+L('Mark purchased','구매 완료 표시')+' · '+title+'">'+checkMark+L('Bought','구매 완료')+(r.bought&&!done?' '+r.bought+'/'+r.qty:'')+'</button>';
  const remove='<button type="button" data-cart-remove="'+r.id+'" aria-label="'+L('Remove ','삭제 · ')+title+'">'+L('Remove','삭제')+'</button>';
  return '<article class="cart-line" data-cart-line="'+r.id+'">'+image+data+money+'<div class="cart-actions">'+controls(r)+'<div class="cart-article">'+number+'</div>'+purchased+remove+'</div></article>';
 }
 function storeSection([name,rows]){
  const ikea=catalog[rows[0].id].brand==='IKEA';
  const href='https://www.ikea.com/kr/'+lang+'/shoppingcart/';
  const text=L('Choose “Add by article number” on IKEA Korea. Copy each number below, paste it there and enter the quantity.','이케아 코리아 장바구니에서 ‘제품번호로 추가’를 선택하세요. 아래 제품번호를 하나씩 복사해 붙여 넣고 수량을 입력하세요.');
  const directions=ikea?'<div class="cart-handoff"><p>'+text+'</p>'+link(href,L('Open IKEA cart','이케아 장바구니 열기'))+'</div>':'';
  return '<section class="cart-store"><div class="cart-store-title"><h3>'+name+'</h3><span>'+labelCount(rows.reduce((n,r)=>n+r.qty,0))+'</span><b>'+won(totalOf(rows))+'</b></div>'+directions+rows.map(row).join('')+'</section>';
 }
 // Share a snapshot of product keys and quantities. The fragment stays in the browser.
 // The recipient always reviews it before an explicit merge.
 let incoming=null;
 function readShared(fragment){
  if(!fragment.startsWith('#picks=')||fragment.length>6000)return false;
  const result=new Map();
  for(const token of fragment.substring(7).split(',')){
   const cut=token.lastIndexOf('~'),id=token.slice(0,cut),qty=token.slice(cut+1);
   if(cut<1||!known(id)||result.has(id)||!/^\d{1,3}$/.test(qty)||+qty<1||unit(id)<=0)return false;
   result.set(id,{...fresh(id),qty:+qty});
  }
  incoming=result;
  return result.size>0;
 }
 function previewShared(){
  if(!incoming)return '';
  const rows=entries(incoming);
  return '<div class="sharedList"><div class="spread"><h3>'+L('Shared selection','공유받은 목록')+'</h3><strong>'+won(totalOf(rows))+'</strong></div><p>'+
   L('Review these quantities before adding them. Items already on your list keep the higher quantity.','수량을 확인하고 내 목록에 추가하세요. 중복 제품은 수량이 더 많은 쪽으로 유지합니다.')+'</p><div class="shareOps">'+
   btn('cart-import',1,icon('plus',16)+L('Add to my list','내 목록에 담기'),false,'','solid')+btn('cart-leave',1,L('Skip','건너뛰기'))+'</div>'+
   rows.map(r=>'<div class="shareRow"><img alt="" src="'+catalog[r.id].img+'"><div><small>'+safe(storeName(catalog[r.id]))+' · '+safe(catalog[r.id].sku)+'</small><br>'+link(catalog[r.id].url,safe(pname(catalog[r.id])))+'</div><span>× '+r.qty+'</span><b>'+won(unit(r.id)*r.qty)+'</b></div>').join('')+'</div>'
 }
 async function shareLink(button){
  const url=new URL(location.origin+location.pathname);
  url.searchParams.set('lang',lang);
  url.hash='picks='+entries().map(r=>r.id+'~'+r.qty).join(',');
  try{await navigator.clipboard.writeText(url.href)}
  catch(e){window.prompt(L('Copy shopping list link','쇼핑 목록 링크 복사'),url.href);return}
  button.innerHTML=checkMark+L('List link copied','목록 링크 복사 완료');
  setTimeout(()=>{if(button.isConnected)button.innerHTML=icon('share',17)+L('Copy list link','목록 링크 복사')},2000);
 }
 function sharedAction(action){
  if(action==='import'&&incoming){
   for(const row of incoming.values()){
    const original=list.get(row.id);
    if(original)original.qty=Math.max(original.qty,row.qty);
    else list.set(row.id,row);
   }
   save();feedback=L('Shared items added to your list.','공유 제품을 내 목록에 추가했습니다.')
  }
  incoming=null;show()
 }

 function sheet(){
  if(incoming)return previewShared();
  const rows=entries(),groups=groupsOf(rows),schemes=schemesOf(rows);
  const chosen=count(),bought=rows.reduce((n,r)=>n+r.bought,0),left=rows.reduce((n,r)=>n+(r.qty-r.bought)*unit(r.id),0);
  const notice=feedback?'<div class="cart-notice" role="status">'+safe(feedback)+'</div>':'';
  feedback='';
  const review=confirmPanel();
  const shop=btn('dialog','shop',L('Room budgets','공간별 예산')+icon('arrow',15));
  const library=btn('dialog','catalog',L('Browse products','제품 둘러보기')+icon('arrow',15));
  const storage=saved?L('Saved in this browser. No orders have been placed.','이 브라우저에만 저장됩니다. 주문은 각 판매처에서 진행하세요.'):L('Storage unavailable. Save a CSV before closing this tab.','저장이 차단되었습니다. 탭을 닫기 전에 CSV 파일을 저장하세요.');
  if(!rows.length)return notice+'<div class="cart-empty">'+icon('bag',36)+'<h3>'+L('Your list is empty','아직 담은 제품이 없습니다')+'</h3><p>'+L('Select a product, or add an entire room from the budget. You can adjust quantities here before visiting each retailer.','원하는 제품을 선택하거나 예산표에서 방별로 담으세요. 수량을 조정한 후 각 판매처에서 구매할 수 있습니다.')+'</p><div>'+library+shop+'</div></div>';
  const extra=rows.reduce((value,r)=>value+(r.qty-budgetUnits(r))*unit(r.id),0);
  const manual=extra?'<div><span>'+L('Individual additions','개별 추가 금액')+'</span><b>'+won(extra)+'</b></div>':'';
  const costs=manual?'<div class="cart-costs"><div><span>'+L('From budgets','예산에서 추가')+'</span><b>'+won(totalOf(rows)-extra)+'</b></div>'+manual+'</div>':'';
  const labels=schemes.length?'<div class="cart-origin">'+schemes.map(s=>'<span>'+L('Plan ','배치 ')+scheme(s)+'</span>').join('')+'</div>':'';
  const status='<div class="cart-progress"><span>'+L('Bought '+bought+' of '+chosen,chosen+'개 중 '+bought+'개 구매 완료')+'</span><b>'+L('Remaining ','남은 금액 ')+won(left)+'</b></div>';
  const download='<button type="button" data-cart-export>'+icon('files',17)+L('Download list · CSV','쇼핑 목록 저장 · CSV')+'</button>';
  const share=location.protocol.startsWith('http')?btn('cart-share',1,icon('share',17)+L('Copy list link','목록 링크 복사'),false,L('Share products and quantities only','제품과 수량만 공유')):'';
  const clear='<button type="button" data-cart-clear>'+L('Clear list','목록 비우기')+'</button>';
  const heading='<div class="cart-grand"><div><span>'+L('Selected total','선택한 상품 합계')+'</span><strong>'+won(totalOf(rows))+'</strong></div><span>'+labelCount(chosen)+' · '+L(groups.length+(groups.length===1?' store':' stores'),groups.length+'개 판매처')+'</span></div>';
  const summary='<aside class="cart-summary">'+heading+labels+costs+status+'<div class="shareTools">'+download+share+'</div><p>'+storage+'</p><div class="cart-shopping">'+library+shop+'</div><p class="cart-scope">'+L('Prices exclude delivery and installation. Stock is a dated snapshot. Check quantity and availability before ordering.','배송비와 설치비는 별도입니다. 재고는 조회 시점 기준이며 구매 전에 수량과 주문 가능 여부를 확인하세요.')+'</p>'+clear+'</aside>';
  return review+notice+'<div class="cart-grid">'+summary+'<div class="cart-stores">'+groups.map(storeSection).join('')+'</div></div>';
 }
 function csv(){
  const cols=L(['Retailer','Brand','Article number','Product','Quantity','Unit price KRW','Line total KRW','Bought','Remaining KRW','Source','Room','Layout · tier · stage','Dimensions','Stock snapshot','Checked KST','Product URL','Notes'],
   ['판매처','브랜드','제품번호','제품명','수량','단가 KRW','합계 KRW','구매 완료 수량','남은 금액 KRW','선택 경로','공간','배치 · 예산 · 시기','크기','조회 시점 재고','확인 시각 KST','상품 링크','참고']);
  const rows=[cols];
  for(const [store,items] of groupsOf(entries()))for(const r of items){
   const c=catalog[r.id],price=unit(r.id);
   rows.push([store,brand(c),c.sku,pname(c),r.qty,price,r.qty*price,r.bought,(r.qty-r.bought)*price,role(r),roomsOf(r),schemesOf([r]).map(scheme).join(' / '),formatDims(c),stateText(c.status),c.checked||c.listingCheckedKST,c.url,L(c.caution,c.cautionKo||c.caution)]);
  }
  const quote=v=>{
   if(typeof v==='number')return String(v);
   let s=String(v??'');
   if(/^\s*[=+\-@]/.test(s))s="'"+s;
   return '"'+s.replaceAll('"','""')+'"';
  };
  return '\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
 }
 function download(){
  const url=URL.createObjectURL(new Blob([csv()],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Heristone-59B-'+L('Shopping-list','쇼핑목록')+'.csv';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 async function copy(b,id){
  const value=article(catalog[id]);
  if(!value)return;
  try{await navigator.clipboard.writeText(value)}
  catch{
   const input=document.createElement('input');
   input.value=value;input.readOnly=true;input.className='cart-copy-buffer';
   b.parentElement.append(input);input.select();input.setSelectionRange(0,value.length);
   let ok=false;try{ok=document.execCommand('copy')}catch{}
   input.remove();b.focus({preventScroll:true});
   if(!ok){window.prompt(L('Copy this article number','제품번호를 복사하세요'),value);return}
  }
  if(!b.isConnected)return;
  clearTimeout(b.resetLabel);
  b.innerHTML=checkMark+L('Copied','복사 완료');
  b.resetLabel=setTimeout(()=>b.innerHTML=copyMark+'<span>'+catalog[id].sku+'</span>',1900);
 }
 function changeQty(id,room,action){
  const line=list.get(id)||fresh(id);
  if(action==='remove'||action==='minus'&&line.qty<2){
   list.delete(id);return;
  }
  if(action==='bought'){
   line.bought=line.bought===line.qty?0:line.qty;
  }else if(action==='minus'){
   line.qty--;line.bought=Math.min(line.qty,line.bought);
   const used=new Map();
   line.slots=line.slots.filter(slot=>{
    const s=slotScope(slot),v=(used.get(s)||0)+1;
    used.set(s,v);return v<=line.qty;
   });
  }else{
   if(line.qty>=999)return;
   line.qty++;
   if(rooms.includes(room)){
    const selected=placements('room',room).find(([sku,slot])=>sku===id&&!line.slots.includes(slot));
    if(selected)line.slots.push(selected[1]);
    else line.room=room;
   }
  }
  list.set(id,line);
 }
 const actions=['share','import','leave','add','plus','minus','bought','remove','copy','export','clear','reset','merge','cancel'];
 const selectors=actions.map(k=>'button[data-cart-'+k+']').join(',');
 document.addEventListener('click',event=>{
  const b=event.target.closest(selectors);if(!b)return;
  event.stopImmediatePropagation();
  const action=actions.find(k=>b.hasAttribute('data-cart-'+k)),id=b.getAttribute('data-cart-'+action);
  if(action==='share'){shareLink(b);return}
  if(action==='import'||action==='leave'){sharedAction(action);return}
  if(action==='copy'){if(known(id))copy(b,id);return}
  if(action==='export'){download();return}
  if(action==='clear'){prompt={type:'clear'};show();return}
  if(action==='cancel'){prompt=null;show();return}
  if(action==='merge'){if(prompt?.type==='merge')commit(prompt.requests,prompt.tag);return}
  if(action==='reset'){
   if(prompt?.type!=='clear')return;
   prompt=null;list.clear();save();show();return;
  }
  if(!known(id))return;
  const widget=b.closest('.cart-inline'),index=$$('.cart-inline').indexOf(widget);
  const keyboard=event.detail===0||b.matches(':focus-visible'),dialog=$('dialog'),scroll=dialog?.scrollTop;
  const lineIndex=$$('[data-cart-line]').indexOf(b.closest('[data-cart-line]'));
  changeQty(id,widget?.dataset.cartRoom||'',action);
  save();refresh();
  if(dialog?.open)dialog.scrollTop=scroll;
  const scope=widget?$$('.cart-inline')[index]:$$('[data-cart-line]')[lineIndex];
  const target=scope?.querySelector('[data-cart-'+(action==='add'?'plus':action)+']')||scope?.querySelector('button')||$('dialog [data-cart-export]')||$('dialog [data-close]');
  if(keyboard&&target)target.focus({preventScroll:true});
 });
 window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  prompt=null;list=read(e.newValue);refresh();
 });
 $('dialog')?.addEventListener('close',()=>{prompt=null;feedback='';incoming=null});
 return {button,count,batch,sheet,readShared};
})();
function cartButton(id,roomId=''){return cartUI.button(id,roomId)}
function cartCount(){return cartUI.count()}
function cartBatch(kind,id,roomId=rid){return cartUI.batch(kind,id,roomId)}
function cartSheet(){return cartUI.sheet()}


const stateText=s=>L(s,({'In stock':'재고 있음','Order enabled':'주문 가능 · 수량 미확인','Unconfirmed':'미확인','Out of stock':'재고 없음','Low stock':'재고 부족','None reported':'수량 정보 없음','Not sold':'미판매','Outside range':'미취급','Unknown':'정보 없음'})[s]||s);
const formatDims=c=>L(c.dims,c.dimsKo||c.dims);
const coverage=()=>L('Retailer checks are a snapshot. Confirm the chosen finish, quantity, delivery address and mounting requirements before ordering.','조회 시점의 판매처 정보입니다. 구매 전 색상과 수량, 배송지 및 설치 조건을 확인하세요.');
const storeId=c=>c.brand==='Oeuf'?'Yalloong':c.brand;
const storeName=c=>c.brand==='Oeuf'?L('Yalloong','얄룽'):brand(c);
const productSource=c=>c.brand==='Oeuf'?brand(c)+' · '+storeName(c):brand(c);
function product(id,style='',roomId=''){
 const c=catalog[id];if(!c)return '';
 const storeRows=(c.stores||[]).map(s=>'<tr><td>'+ (s.length===4?L(s[0],s[1]):s[0])+'</td><td>'+stateText(s.at(-2))+'</td><td>'+(s.at(-1)||'—')+'</td></tr>').join('');
 const inventory=storeRows?'<table><thead><tr><th>'+L('Store','매장')+'</th><th>'+L('Report','재고')+'</th><th>'+(c.brand.startsWith('MUJI')?L('Checked · KST','조회 시각 · 한국 시간'):L('Reported · KST','보고 시각 · 한국 시간'))+'</th></tr></thead><tbody>'+storeRows+'</tbody></table>':'';
 const details='<details><summary>'+L('Inventory & listing checks','재고와 제품 확인 정보')+'</summary><p>'+L(c.sourceCheck,c.sourceCheckKo)+'</p><p>'+L(c.branches,c.branchesKo||c.branches)+'</p>'+inventory+'</details>';
 const picture='<a target="_blank" rel="noopener noreferrer" href="'+c.url+'"><img loading="lazy" alt="'+pname(c)+'" src="'+c.img+'"></a>';
 const identity='<div class="cap">'+productSource(c)+' · '+c.sku+'</div><h3>'+pname(c)+'</h3><div class="product-size">'+formatDims(c)+'</div>';
 const included=style==='selected-product'?'<span class="included">'+L('In subtotal','소계 포함')+'</span>':'';
 const price='<div class="money">'+won(c.listedPrice||c.price||c.sourcePriceKRW)+included+'</div>';
 const stock='<div class="available">'+stateText(c.status)+' · '+(c.checked||c.listingCheckedKST)+' KST</div>';
 const member=c.familyPriceKRW?'<p>'+L('Member price','회원가')+' '+won(c.familyPriceKRW)+' · '+c.familyFrom+' – '+c.familyThrough+'</p>':'';
 const note='<p>'+L(c.caution,c.cautionKo||c.caution)+'</p>';
 return '<article class="product '+style+'">'+picture+'<div>'+identity+price+stock+note+member+'<div class="cardBuy">'+(style==='lead-product'?'':productCart(id,roomId))+link(c.url,L('View listing','판매처 보기'))+'</div>'+'</div>'+details+'</article>';
}
function itemSheet(i,id){
 const r=plan()[id],a=r.items[i],c=prod(a),f=a.front,key=sceneKey(id),frame=models[key],view2=models[key+'-r'],al=a.alts.filter(v=>!a.ids.includes(v)&&v!==a.model),chosen=a.ids.length?a.ids:c?[a.model]:[];
 const match=mb=>mb&&Object.hasOwn(mb.pins,i),views=[match(frame)?'render':'',match(view2)?'reverse':'','cut'].filter(Boolean);
 const chips=views.map(v=>btn('goto',id+'|'+v+'|'+i,v==='cut'?L('Cutaway','입체도'):v==='reverse'?L('Reverse','반대편'):L('Interior','실내'),false,'','outline')).join('');
 const best=match(frame)&&(!match(view2)||(frame.pins[i][2]??0)>=(view2.pins[i][2]??0))?'':match(view2)?'-r':null;
 const pin=best!==null?models[key+best].pins[i]:null;
 const proof=pin?'<button class="proof" data-goto="'+id+'|'+(best?'reverse':'render')+'|'+i+'" aria-label="'+L('Locate in the interior','실내 위치 확인')+'">'+photoTag(key+best)+'<span class="dot" style="left:'+pin[0]+'%;top:'+pin[1]+'%"><i></i></span></button>':'';
 const front=({N:L('Up','위'),S:L('Down','아래'),E:L('Right','오른쪽'),W:L('Left','왼쪽')})[f];
 const placementNote=a.model==='toddler'?L('The two-year-old’s low birch bed has a short guard facing the aisle, with an opening at each end. The price includes the mattress.','두 살 아이를 위한 낮은 자작나무 침대입니다. 통로 쪽 중앙에만 짧은 가드가 있어 양쪽 끝이 열려 있습니다. 매트리스 포함 가격입니다.'):[a.note,notes[a.model]].filter(Boolean).map(T).join('</p><p>');
 const coords=(name,v)=>'<span>'+name+'</span><b>'+fmt(v)+' mm · '+ft(v)+'</b>';
 const quickBuy=chosen.length===1&&c&&catalog[chosen[0]]?quickProduct(chosen[0],id):a.ids.length>1?batchButton('item',i,L('Add set · ','세트 담기 · ')+won(amount(a)),id):'';
 return '<div class="placement"><div class="pair">'+proof+'<div class="locate">'+drawPlan(shell,plan(),id,best===null?null:models[key+best].cam,accent[opt],{},true)+'</div></div><div><div class="cap">'+T(places[id])+(T(places[id])===names(id)?'':' / '+names(id))+'</div><h2>'+itemName(a,r)+' · '+label(a)+'</h2>'+quickBuy+'<details class="placementInfo" '+(!chosen.length?'open':'')+'><summary>'+L('Position & dimensions','위치 및 치수')+' · '+metric(a)+'</summary><div class="coords">'+coords(L('From plan left','왼쪽 기준선에서'),a.x)+coords(L('From plan top','위쪽 기준선에서'),a.y)+coords(L('Base above floor','바닥에서 높이'),a.z)+'<span>'+L('Plan footprint','평면상 크기')+'</span><b>'+metric(a)+'</b><span>'+L('Facing','정면 방향')+'</span><b>'+front+(a.type==='bed'?' · '+L('toward foot','발치 기준'):'')+'</b></div><p class="micro">'+L('Offsets use the upper-left corner of the room envelope and of the item on the plan.','공간 외곽과 가구의 평면상 왼쪽 위 모서리 사이의 거리입니다.')+'</p></details><p>'+(placementNote||'')+'</p><div class="chips">'+chips+'</div></div></div>'+(chosen.length?'<h3 class="rule">'+(a.model==='toddler'?L('Bed and mattress · outside the subtotal','침대와 매트리스 · 소계 제외'):a.fit==='placeholder'?L('Size reference only · excluded','치수 참고용 · 비용 제외'):a.fit==='included'?L('Included in this set','세트에 포함된 제품'):L('Shown in this layout','이 배치에 적용한 제품'))+'</h3><div class="products">'+chosen.map(k=>product(k,quickBuy&&chosen.length===1?'lead-product':'',id)).join('')+'</div>':'')+(al.length?'<h3 class="rule">'+L('Alternatives · excluded from the model and cost','대안 · 모델과 금액에서 제외')+'</h3><p>'+L('A different size or mounting system may require a new layout.','치수나 고정 방식이 다르면 새로 배치해야 할 수 있습니다.')+'</p><div class="products">'+al.map(k=>product(k,'',id)).join('')+'</div>':'')+'<p class="micro">'+coverage()+'</p>';
}
function toolbar(compare=false){
 const layout=L('Layout','배치'),space=L('Room','공간'),budget=L('Budget tier','예산 등급'),age=L('Stage','시기');
 const group=(tag,buttons,kind)=>'<div class="sheet-field '+kind+'" role="group" aria-label="'+tag+'"><span>'+tag+'</span><div class="segment">'+buttons+'</div></div>';
 const roomSelect='<label class="sheet-field room-field" for="comparison-room"><span>'+space+'</span><select id="comparison-room" aria-label="'+space+'">'+rooms.map(id=>'<option value="'+id+'"'+(id===rid?' selected':'')+'>'+(id==='kitchen'?L('Kitchen','주방'):T(places[id]))+'</option>').join('')+'</select></label>';
 const layoutSelect=group(layout,opts.map(o=>btn('layout',o,o,o===opt,o+' · '+T(story(o).title))).join(''),'option-field');
 const tiers=group(budget,[0,1,2].map(n=>btn('tier',n,tier(n),level===n)).join(''),'tier-field');
 const ages=group(age,btn('age','now',L('Ages 4 & 2','4세 · 2세'),stage==='now')+btn('age','later',L('School years','학령기'),stage==='later'),'age-field');
 return '<div class="toolbar">'+(compare?roomSelect:layoutSelect)+tiers+ages+'</div>';
}
const urls=()=>'<div class="links">'+link('fit-prices-'+stage+'-'+lang+'.csv',L('Items · CSV','쇼핑 목록 · CSV'))+link('fit-budgets-'+stage+'-'+lang+'.csv',L('Budgets · CSV','방별 예산 · CSV'))+link('catalog-evidence.html?lang='+lang,L('Stock report','재고 확인서'))+'</div>';
function shopSheet(){
 const count=Object.keys(catalog).length,levels=[0,1,2];
 const current=n=>n===level?' class="tier-current"':'';
 const comparison=rooms.filter(id=>levels.some(n=>sum(plan(opt,n)[id]))).map(id=>{
  const jump=btn('jump',id,'<span>'+T(places[id])+'</span>'+icon('arrow',14),false,L('View items in ','제품 보기 · ')+T(places[id]));
  return '<tr><th scope="row">'+jump+'</th>'+levels.map(n=>'<td'+current(n)+'>'+won(sum(plan(opt,n)[id]))+'</td>').join('')+'</tr>';
 }).join('');
 const headers=levels.map(n=>'<th scope="col"'+current(n)+'>'+tier(n)+'</th>').join('');
 const totals=levels.map(n=>'<th'+current(n)+'>'+won(total(opt,n))+'</th>').join('');
 const table='<table><thead><tr><th scope="col">'+L('Room','공간')+'</th>'+headers+'</tr></thead><tbody>'+comparison+'<tr class="totals"><th scope="row">'+L('Total','합계')+'</th>'+totals+'</tr></tbody></table>';
 const summary='<div class="sumtotal"><div><span>'+L('Layout ','배치 ')+opt+' · '+tier(level)+'</span><strong>'+T(story().title)+'</strong></div><div><span>'+goods()+'</span><b>'+won(total())+'</b></div></div>';
 const budget='<aside>'+summary+'<p class="scope-note">'+excl()+'</p><h3>'+L('Budget by room','공간별 예산')+'</h3>'+table+batchButton('plan',opt,L('Add priced items from plan ','배치 상품 담기 · ')+opt,rid)+urls()+'</aside>';
 const browse=btn('dialog','catalog',L('Explore all '+count+' products','전체 '+count+'개 제품 보기')+icon('arrow',16),false,'','solid');
 const list=rooms.map(id=>{
  const r=plan()[id],value=sum(r),name=T(places[id]);
  const heading='<h3 class="spread"><span>'+name+(name!==names(id)?'<small>'+names(id)+'</small>':'')+'</span><b>'+(value?won(value):'—')+'</b></h3>';
  const items=r.items.length?r.items.map((p,i)=>itemRow(p,i,id)).join(''):'<p>'+L('No purchases included.','구매 항목이 없습니다.')+'</p>';
  return '<section id="basket-'+id+'" tabindex="-1">'+heading+items+(value?batchButton('room',id,L('Add room · ','공간별 담기 · ')+won(value),id):'')+'</section>';
 }).join('');
 const products='<div class="basket"><div class="basket-title spread"><h3>'+L('By room','공간별 제품')+'</h3>'+browse+'</div><p>'+T(story().check)+'</p>'+list+'<p>'+coverage()+'</p></div>';
 return toolbar()+'<div class="shop-grid">'+budget+products+'</div>';
}
function catalogSheet(){
 const articles=Object.entries(catalog),stores=[...new Map(articles.map(([,p])=>[storeId(p),storeName(p)]))];
 const included=new Set(Object.values(plan()).flatMap(r=>r.items.flatMap(a=>a.ids)));
 const retail=L('Retailer','판매처'),search=L('Search by name or SKU','제품명 또는 품번 검색');
 const filters='<div class="toolbar"><select id="store" aria-label="'+retail+'"><option value="">'+L('All retailers','전체 판매처')+'</option>'+stores.map(([key,name])=>'<option value="'+key+'">'+name+'</option>').join('')+'</select><input type="search" id="find" placeholder="'+search+'" aria-label="'+search+'"></div>';
 const context=L('Items in the subtotal appear first. Other products are for reference.','소계에 포함된 제품을 먼저 표시합니다. 나머지 제품은 참고용입니다.');
 const synopsis='<div class="catalog-note"><strong>'+opt+' · '+T(story().title)+' · '+tier(level)+'</strong><p>'+context+' '+coverage()+'</p></div>';
 const cards=articles.sort((a,b)=>Number(included.has(b[0]))-Number(included.has(a[0]))).map(([k,c])=>'<section data-retailer="'+storeId(c)+'" data-key="'+k+'">'+product(k,included.has(k)?'selected-product':'')+'</section>').join('');
 return filters+synopsis+'<div class="products inventory">'+cards+'</div><p id="noHits" role="status" hidden>'+L('No matches. Try another name, article number or retailer.','검색 결과가 없습니다. 다른 제품명이나 품번, 판매처로 검색해 보세요.')+'</p>';
}
function compareSheet(){
 const options=opts.map(o=>{
  const layout=story(o),index=rooms.indexOf(rid),roomSum=sum(plan(o)[rid]),selected=o===opt;
  const frontKey=sceneKey(rid,o),key=angle&&models[frontKey+'-r']?frontKey+'-r':frontKey;
  const title=o+' · '+T(layout.title),open=L('Open layout ','배치 보기 · ')+title;
  const heading='<strong><span>'+o+'</span>'+T(layout.title)+icon('arrow',18)+'</strong>';
  const preview='<button data-select="'+o+'" aria-label="'+open+'"'+(selected?' aria-current="true"':'')+'>'+heading+photoTag(key)+'</button>';
  const planImage='<div class="comp-plan" role="img" aria-label="'+T(places[rid])+' · '+title+'">'+drawPlan(shell,plan(o),rid,null,accent[o],{},true)+'</div>';
  const roomName=names(rid,o);
  const kitchenNote=o==='C'?L('Meals move to the library table, leaving the kitchen clear for prep.','서재의 테이블에서 식사하고 주방은 조리 공간으로 비워 둡니다.'):L('A four-seat dining table meets the living room at the open edge of the kitchen.','주방과 거실이 만나는 경계에 4인용 식탁을 놓습니다.');
  const roomDetail=index<4?T(layout.note[index]):rid==='kitchen'?kitchenNote:roomNote(rid);
  const caption='<div class="comp-caption"><h3>'+roomName+'</h3><p>'+roomDetail+'</p>'+(roomSum?'<span>'+L('Room subtotal','공간 소계')+' <b>'+won(roomSum)+'</b></span>':'')+'</div>';
  const amounts=[0,1,2].map(n=>btn('pick',o+n,'<span>'+tier(n)+'</span><b>'+won(total(o,n))+'</b>',level===n,open+' · '+tier(n)+' · '+won(total(o,n)))).join('');
  return '<section id="basket-compare-'+o+'" tabindex="-1" style="--option-color:'+accent[o]+'">'+preview+'<div class="comp-detail">'+planImage+caption+'</div><small>'+L('Apartment subtotal','집 전체 소계')+'</small>'+amounts+'</section>';
 }).join('');
 const jumps=opts.map(o=>btn('jump','compare-'+o,'<strong style="color:'+accent[o]+'">'+o+'</strong><span>'+won(total(o))+'</span>',false,L('Jump to layout ','배치로 이동 · ')+o+' · '+T(story(o).title)+' · '+won(total(o)))).join('');
 const index='<div class="comp-index" role="group" aria-label="'+L('Apartment subtotals','집 전체 소계')+'">'+jumps+'</div>';
 return toolbar(true)+index+'<div class="compare">'+options+'</div><p class="scope-note">'+excl()+'</p>';
}
function infoSheet(k){
 if(k==='dimensions')return '<p>'+estimate()+'</p><div class="scroll"><table><thead><tr><th>'+L('Space','공간')+'</th><th>mm</th><th>ft / in</th><th>m² / ft²</th></tr></thead>'+rooms.map(id=>{const r=shell.rooms[id];return '<tr><td>'+btn('room',id,T(places[id]))+'</td><td>'+metric(r)+'</td><td>'+feet(r)+'</td><td>'+area(r)+'</td></tr>'}).join('')+'</table></div><p>'+L('Stepped rooms use their widest spans. Areas follow clear floor outlines. The nominal hall run ends at the living connection. The expanded floor is different from the registered 59.85 m².','꺾인 방은 최대 폭과 깊이로 표시하고 면적은 바닥 윤곽을 따라 계산했습니다. 복도 길이는 거실 연결부 앞까지입니다. 확장형 바닥 면적과 전용면적 59.85 m²는 다릅니다.')+'</p>'+link('fit-rooms-'+lang+'.csv',L('Room sizes · CSV','공간별 치수 · CSV'));
 if(k==='files')return '<div class="files">'+[[L('Layout study','배치 검토서'),'59B-'+(stage==='later'?'Later-':'')+lang.toUpperCase()+'.pdf'],[L('All budgets','예산별 선택지'),'59B-Choices-'+lang.toUpperCase()+'.pdf'],[L('Product schedule','제품 명세'),'fit-prices-'+stage+'-'+lang+'.csv'],[L('Room budgets','공간별 예산'),'fit-budgets-'+stage+'-'+lang+'.csv'],[L('Room dimensions','공간별 치수'),'fit-rooms-'+lang+'.csv'],[L('Rhino 8 · 18 plans','라이노 8 · 평면도 18종'),'fit-rhino8.zip'],[L('Retailer evidence','판매처별 자료'),'catalog-evidence.html?lang='+lang],[L('Find each item in the views','가구별 위치와 화면 링크'),'view-register.csv'],[L('Model and product references','모델과 제품 비교'),'catalog-models.csv'],[L('Stock by branch','매장별 재고'),'catalog-stores.csv'],[L('Whole basket by branch','일괄 구매 재고'),'catalog-layouts.csv']].map(([a,b])=>link(b,a+' <small>'+b.split('.').at(-1).split('?')[0].toUpperCase()+'</small>')).join('')+'</div><p>'+estimate()+'</p>';
 return '<div class="textpage"><h3>'+L('One plan, two camera angles','같은 도면, 두 시점')+'</h3><p>'+L('Select a room on the floor plan. The colored fan indicates the camera position and direction. Interior and Reverse look across the same model. Live 3D starts at the chosen camera. Cutaway removes the ceiling and near walls so you can see the layout from above.','평면도에서 공간을 선택하세요. 부채꼴은 카메라 위치와 방향입니다. 실내와 반대편 보기는 같은 모델을 양쪽에서 보여줍니다. 3D 보기는 선택한 시점에서 시작합니다. 입체도에서는 천장과 앞쪽 벽을 숨깁니다.')+'</p><h3>'+L('Lighting and finishes','조명과 마감')+'</h3><p>'+L('Use the floor plan and cutaway to check where furniture sits. The finished views suggest lighting, fabrics and décor. These details are outside the furniture budget.','가구 위치는 평면도와 입체도에서 확인하세요. 실내 이미지에 보이는 조명, 패브릭, 소품은 연출 예시로 가구 예산에 포함되지 않습니다.')+'</p><h3>'+L('What the dots show','표시된 제품')+'</h3><p>'+L('The dots identify visible objects. Use the room list to find anything behind the camera or hidden by another piece. Each placement links to the selected product, its parts and separately labeled alternatives. Repeated items are counted by quantity.','화면에 보이는 가구에 점이 표시됩니다. 가려지거나 뒤쪽에 있는 가구는 공간별 목록에서 찾으세요. 선택 제품과 구성품, 대체 상품은 따로 표시하며 반복되는 제품은 수량별로 계산합니다.')+'</p><h3>'+L('Accuracy and scope','치수와 범위')+'</h3><p>'+estimate()+' '+L('The expanded 59B drawing has no room dimension strings. Ceiling height is assumed at 2,380 mm. Window heights, finishes, exterior views, fixtures, accessories and textile styling are illustrative. Furniture geometry follows product envelopes and interpreted details. Retailer photographs show product finishes.','59B 확장형 분양도에는 실별 치수가 없습니다. 천장고는 2,380 mm로 가정했습니다. 창호 높이, 마감, 외부 전망, 설비와 소품 및 침구는 예시입니다. 제품 외형 치수로 모델링하고 세부 형태는 사진을 참고했습니다. 실제 색상과 마감은 상품 사진을 확인하세요.')+'</p><p>'+excl()+' '+coverage()+'</p>'+link('https://azmicx.tistory.com/3802',L('Project reference','단지 참고 자료'))+btn('dialog','dimensions',L('Room dimensions','공간별 치수')+icon('arrow'),false,'','outline')+'</div>';
}
let previous=null;
function openSheet(k,i=0,id=rid){
 const dlg=$('dialog'),back=(k==='item'||k==='catalog'||k==='cart')&&modal==='shop',scroll=dlg.scrollTop;
 if(back)previous=scroll;
 hover(-1);modal=k;
 const title=({cart:L('My shopping list','내 쇼핑 목록'),item:L('Product & placement','제품 및 배치'),shop:L('Products & costs','제품과 비용'),compare:L('Compare layouts','배치 비교'),catalog:L('Product library','제품 목록'),dimensions:L('Estimated room sizes','공간별 예상 치수'),files:L('Plans & downloads','도면 및 자료'),method:L('Reading the study','도면과 이미지 안내')})[k];
 dlg.className=k==='compare'?'comparison':k;
 dlg.innerHTML='<div class="modalhead spread"><div class="right">'+(back?btn('back',1,icon('prev'),false,L('Back','뒤로')):'')+'<h2 id="dlgTitle">'+title+'</h2></div>'+(['item','shop','catalog'].includes(k)?cartNav():'')+btn('close',1,icon('close',23),false,L('Close','닫기'))+'</div><div class="paper">'+(k==='cart'?cartSheet():k==='item'?itemSheet(i,id):k==='compare'?compareSheet():k==='shop'?shopSheet():k==='catalog'?catalogSheet():infoSheet(k))+'</div>';
 if(k==='item')$('dialog [data-foot="'+id+'-'+i+'"]')?.classList.add('hot');
 if(k==='method')dlg.querySelector('.textpage')?.insertAdjacentHTML('afterbegin',guide());
 const titleNode=dlg.querySelector('#dlgTitle');
 titleNode.tabIndex=-1;
 if(!dlg.open)dlg.showModal();
 titleNode.focus({preventScroll:true});
 dlg.scrollTop=0;
 if(k==='catalog'){
  const filter=()=>{const term=$('#find').value.trim().toLowerCase(),store=$('#store').value;let any=false;
   for(const el of $$('.inventory section')){const p=catalog[el.dataset.key];el.hidden=(store&&store!==storeId(p))||![p.name,p.ko,p.sku,String(p.sku).replace(/[^0-9a-z]/gi,''),p.brand,p.brandKo,storeId(p),storeName(p),p.brand==='Oeuf'?'얄룽':''].join(' ').toLowerCase().includes(term);any||=!el.hidden}
   $('#noHits').hidden=any;
  };$('#find').oninput=filter;$('#store').onchange=filter
 }
}
function closeSheet(){$('dialog').close();modal=null}
function selectRoom(id){rid=id;if(mode==='reverse'&&!models[sceneKey()+'-r']){mode='render';angle=0}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-room],[data-item]');if(!b)return;
 const d=b.dataset;
 keepFocus(b);
 if(d.batch){cartBatch(d.batch,d.batch==='item'?+d.index:d.index,d.origin);return}
 if(d.jump){document.getElementById('basket-'+d.jump)?.scrollIntoView({block:'start'});return}
 if(d.panel){
  showPanel(d.panel);
  if(innerWidth<=900&&$('#tabs').getBoundingClientRect().top>innerHeight*.42)$('#tabs').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  return
 }
 if(d.switch){opt=d.switch;locked=-1;render();return}
 if(d.step){browse(Number(d.step));return}
 if(d.fullplan){if(modal)closeSheet();openPlanViewer();return}
 if(d.enlarge){expandPlan();return}
 if(d.share){copyView();return}
 if(d.close){closeSheet();return}
 if(d.back){openSheet('shop');$('dialog').scrollTop=previous;return}
 if(d.dialog){openSheet(d.dialog);return}
 if(d.item!==undefined){openSheet('item',+d.item,d.id||rid);return}
 if(d.tool){scene?.command?.(d.tool);return}
 if(d.layout||d.tier!==undefined||d.age||d.room||d.pick||d.select||d.clear)locked=-1;
 if(d.layout||d.tier!==undefined||d.age){
  opt=d.layout||opt;level=+(d.tier??level);stage=d.age||stage;
  render();if(modal)openSheet(modal);return;
 }
 if(d.pins!==undefined){markers=!markers;bar();if(scene)scene.refresh?.();else updatePins(models[activeMedia].pins);return}
 if(d.zoom!==undefined){zoomPlan=!!(+d.zoom);planPanel(models[activeMedia]);linkedItem();return}
 if(d.goto){const [id,view,idx]=d.goto.split('|');selectRoom(id);locked=+idx;markers=true;mode=view;angle=+(mode==='reverse')}
 if(d.wide){wide=!wide;if(wide)theatreScroll=scrollY}
 if(d.goto)panel='items';
 if(d.select)opt=d.select;
 if(d.pick){opt=d.pick[0];level=+d.pick[1]}
 if(d.mode){mode=d.mode;if(mode==='render'||mode==='reverse')angle=+(mode==='reverse')}
 if(d.room)selectRoom(d.room);
 if(d.lang)lang=d.lang;
 if(modal)closeSheet();
 render();
 if(d.wide)window.scrollTo(0,wide?0:theatreScroll);
 if(d.room||d.goto||d.pick||d.select)returnToImage()
});
document.addEventListener('change',e=>{
 const id=e.target.id;
 if(id!=='select'&&id!=='comparison-room')return;
 locked=-1;selectRoom(e.target.value);render();
 if(id==='comparison-room')openSheet('compare');
 focusControl($('#'+id))
});
document.addEventListener('keydown',e=>{
 if(modal||e.target.matches('input,select,textarea,[contenteditable]')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&wide){wide=false;render();window.scrollTo(0,theatreScroll);focusControl($('[data-wide]'));return}
 if(wide&&opts.includes(e.key.toUpperCase())){e.preventDefault();opt=e.key.toUpperCase();locked=-1;render();focusControl($('[data-switch="'+opt+'"]'));return}
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&!e.target.matches('canvas')){
  e.preventDefault();keepFocus(e.target);browse(e.key==='ArrowLeft'?-1:1);return
 }
 if(e.target.matches('[role=button][data-room],[role=button][data-item]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
});
for(const kind of ['pointerover','focusin'])document.addEventListener(kind,e=>{
 const el=e.target.closest('[data-item]');
 if(el&&!modal&&(e.pointerType==='mouse'||kind==='focusin'&&el.matches(':focus-visible')))hover(+el.dataset.item,e);
});
for(const kind of ['pointerout','focusout'])document.addEventListener(kind,e=>{if(e.target.closest('[data-item]')&&!modal)hover(-1)});
$('dialog').onclose=()=>{if(!$('dialog').open&&modal!=='planView')modal=null};
$('dialog').onclick=e=>{if(e.target===$('dialog'))closeSheet()};
if(mode==='live'&&seed.get('angle')==='1')angle=1;
render();
if(cartUI.readShared(location.hash)){
 try{history.replaceState({},'',location.pathname+location.search)}catch{}
 openSheet('cart')
}else if(seed.get('view')==='plan'&&typeof openPlanViewer==='function')openPlanViewer();
else if(['catalog','shop','compare','cart'].includes(seed.get('view')))openSheet(seed.get('view'));
