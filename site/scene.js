// The shelf: a rounded walnut cabinet that sizes itself to the games in games.js, with a dice tray in front.
// Knows nothing about filters or storage; app.js drives it through window.Table.
{
const stage=document.getElementById('stage'),cv=document.getElementById('scene'),tip=document.getElementById('tip');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const flat=()=>{stage.classList.add('flat');stage.insertAdjacentHTML('afterbegin',GAMES.map(g=>`<img src="${g.img}" alt="">`).join(''))};
const init=()=>{
const T=THREE,R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;
const S=new T.Scene();S.background=new T.Color('#1f5a34').convertSRGBToLinear();const C=new T.PerspectiveCamera(24,1,10,2000);
S.add(new T.HemisphereLight('#fff6e6','#5d6f66',.78));
const L=new T.SpotLight('#ffe8c4',.86,0,.6,.6,0);L.castShadow=true;L.shadow.mapSize.set(2048,2048);L.shadow.bias=-.0008;L.shadow.normalBias=.5;L.shadow.radius=5;S.add(L,L.target);
const col=c=>new T.Color(c).convertSRGBToLinear(),mat=(c,o)=>new T.MeshStandardMaterial({color:col(c),roughness:.75,...o});
// wood grain is drawn in code, so no extra texture has to load. Grain runs along u
const grain=(base,dark,light)=>{const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,1024,256);
 for(let i=0;i<150;i++){const y=Math.random()*256,k=(Math.random()-.5)*16;x.strokeStyle=Math.random()<.68?dark:light;x.globalAlpha=.08+Math.random()*.24;x.lineWidth=.6+Math.random()*3.2;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(340,y+k,680,y-k,1024,y);x.stroke()}
 for(let i=0;i<500;i++){x.globalAlpha=.12+Math.random()*.2;x.fillStyle=dark;x.fillRect(Math.random()*1024,Math.random()*256,6+Math.random()*30,.8)}return c};
const WALNUT=grain('#96562a','#4f2610','#c98a4e'),INNER=grain('#6f3d1d','#36190a','#94592e');
const tex=(c,u,v,rot)=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=8;if(rot)t.rotation=Math.PI/2;return t};
const wall=new T.Mesh(new T.PlaneGeometry(3000,1600),mat('#215f38',{roughness:1}));wall.receiveShadow=true;S.add(wall);
const floor=new T.Mesh(new T.PlaneGeometry(3000,900),mat('#26683e',{roughness:.9}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
const cab=new T.Group();S.add(cab);
// brass: a painted matcap, so it shines without an environment map
const brass=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,128,40);[[0,'#5a3a0c'],[.25,'#c98f2c'],[.42,'#fff0b8'],[.55,'#dca640'],[.8,'#8a5a16'],[1,'#3d2606']].forEach(p=>g.addColorStop(...p));x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return new T.MeshMatcapMaterial({matcap:t})})();
// meeple
const meeple=(()=>{const s=new T.Shape(),P=[[-9,0],[-3.2,0],[0,5],[3.2,0],[9,0],[5.6,8],[10.4,10.6],[10,13],[4.2,14.2]];s.moveTo(-9,0);P.slice(1).forEach(p=>s.lineTo(...p));s.absarc(0,17.2,4.3,-.75,Math.PI+.75,false);[[-10,13],[-10.4,10.6],[-5.6,8]].forEach(p=>s.lineTo(...p));s.closePath();
 const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:4,bevelThickness:.9,bevelSize:.9,bevelSegments:4,curveSegments:24}),mat('#ff6a4d',{roughness:.5}));m.scale.setScalar(.72);m.castShadow=true;S.add(m);return m})();
// pitjesbak
const tray=new T.Group();S.add(tray);
const felt=new T.Mesh(new T.CircleGeometry(20,64),mat('#e2543c',{roughness:1}));felt.rotation.x=-Math.PI/2;felt.position.y=.9;felt.receiveShadow=true;
const rim=new T.Mesh(new T.LatheGeometry([[19.6,.4],[19.6,4.2],[20.1,4.9],[21.6,4.9],[22.2,4.2],[22.6,0]].map(p=>new T.Vector2(...p)),72),mat('#fff',{map:tex(WALNUT,3,.3),side:T.DoubleSide,roughness:.5}));rim.castShadow=rim.receiveShadow=true;tray.add(felt,rim);
// dobbelstenen
const face=n=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#f8eed8';x.fillRect(0,0,128,128);x.fillStyle=n===1?'#e0452b':'#0c2f31';({1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]})[n].forEach(i=>{x.beginPath();x.arc(32+i%3*32,32+Math.floor(i/3)*32,n===1?17:12,0,7);x.fill()});const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return mat('#fff',{map:t,roughness:.35})};
// volgorde vlakken: +x -x +y -y +z -z
const FM=[2,5,1,6,3,4].map(face),UP={1:[0,0,0],6:[Math.PI,0,0],3:[-Math.PI/2,0,0],4:[Math.PI/2,0,0],2:[0,0,Math.PI/2],5:[0,0,-Math.PI/2]};
const dice=[0,1,2].map(i=>{const m=new T.Mesh(new T.BoxGeometry(5,5,5),FM);m.castShadow=true;tray.add(m);return m});
const Y=new T.Vector3(0,1,0),qFor=(n,a)=>new T.Quaternion().setFromAxisAngle(Y,a).multiply(new T.Quaternion().setFromEuler(new T.Euler(...UP[n])));
[[-7,2,6,.4],[4,-5,5,1.1],[6,7,1,-.3]].forEach(([x,z,n,a],i)=>{dice[i].position.set(x,3.4,z);dice[i].quaternion.copy(qFor(n,a))});
// boxes: height 1 row unit, width from the cover picture; the cabinet decides the real size
const TL=new T.TextureLoader(),ONE=new T.BoxGeometry(1,1,1),B=GAMES.map(g=>{const side=mat(g.c),front=mat('#fff',{roughness:.6});const m=new T.Mesh(ONE,[side,side,side,side,front,side]);m.castShadow=m.receiveShadow=true;m.userData={id:g.id,n:g.n,ar:g.box[0]/g.box[1],h:1,w:1,d:11,mats:[side,front],base:new T.Vector3(),lift:0,dim:0};S.add(m);
 TL.load(g.img,t=>{t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();front.map=t;front.needsUpdate=true;const a=t.image.width/t.image.height;if(Math.abs(a-m.userData.ar)>.01){m.userData.ar=a;clearTimeout(relay);relay=setTimeout(()=>{lay=null;resize()},60)}wake()});return m});
let relay=0;
// ---- cabinet layout ----
const ROW=30,GAP=2.6,PAD=2.2,EDGE=6,IN=2.4,LEG=11,DEPTH=17,TRAYZ=38;
// splits the games over r shelves so that every shelf is about equally full
const split=r=>{const a=B.map(b=>b.userData.ar),n=a.length,pre=[0];a.forEach(x=>pre.push(pre[pre.length-1]+x));const goal=pre[n]/r,cost=Array.from({length:r+1},()=>Array(n+1).fill(1/0)),from=Array.from({length:r+1},()=>Array(n+1).fill(0));cost[0][0]=0;
 for(let k=1;k<=r;k++)for(let e=k;e<=n;e++)for(let s=k-1;s<e;s++){const c=cost[k-1][s]+(pre[e]-pre[s]-goal)**2;if(c<cost[k][e]){cost[k][e]=c;from[k][e]=s}}
 const out=[];for(let k=r,e=n;k;k--){out.unshift([from[k][e],e]);e=from[k][e]}return out};
const plan=r=>{const parts=split(r),sum=parts.map(([s,e])=>B.slice(s,e).reduce((t,b)=>t+b.userData.ar,0)),W=Math.max(ROW*sum.reduce((a,b)=>a+b,0)/r+GAP*(B.length/r-1),40);
 // every shelf fills the full width, so its height follows from its covers
 const rows=parts.map(([s,e],i)=>({items:B.slice(s,e),h:Math.min(ROW*1.3,(W-(e-s-1)*GAP-(e-s)*PAD)/sum[i])}));return{r,rows,W,H:rows.reduce((t,x)=>t+x.h+PAD,0)+GAP*(r-1)}};
const view=p=>({w:p.W+(EDGE+IN)*2+14,top:LEG+p.H+(EDGE+IN)*2});
const MEEPLE=16.5;
let lay=null,dist=600,cy=50;
// walnut frame: a rounded section swept around the outline, so the grain follows the corners
const frame=(W,H)=>{const rad=12,pts=[],hw=W/2+IN+EDGE/2,hh=H/2+IN+EDGE/2;[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([sx,sy,q])=>{for(let i=0;i<=14;i++){const a=(q+i/14)*Math.PI/2;pts.push([sx*(hw-rad)+Math.cos(a)*rad,sy*(hh-rad)+Math.sin(a)*rad,Math.cos(a),Math.sin(a)])}});pts.push(pts[0]);
 const e=EDGE/2,b=1.5,prof=[];[[e,0,0],[-e,0,1],[-e,-DEPTH,2],[e,-DEPTH,3]].forEach(([n,z,q])=>{for(let i=0;i<=5;i++){const a=(q+i/5)*Math.PI/2;prof.push([n-Math.sign(n)*b+Math.cos(a)*b,(q<2?z-b:z+b)+Math.sin(a)*b])}});prof.push(prof[0]);
 const pos=[],uv=[],ix=[];let len=0;const pl=[0];for(let i=1;i<prof.length;i++)pl.push(pl[i-1]+Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]));
 pts.forEach((p,i)=>{if(i)len+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);prof.forEach(([n,z],j)=>{pos.push(p[0]+p[2]*n,p[1]+p[3]*n,z);uv.push(len/110,pl[j]/26);if(i&&j){const m=prof.length,a=(i-1)*m+j-1,c=i*m+j-1;ix.push(a,c,a+1,c,c+1,a+1)}})});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
const plank=(w,h,x,y,up)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,DEPTH-2.5),mat('#fff',{map:up?tex(WALNUT,h/110,w/26,true):tex(WALNUT,w/110,h/26),roughness:.6}));m.position.set(x,y,-DEPTH/2-.6);m.castShadow=m.receiveShadow=true;cab.add(m)};
const place=p=>{lay=p;cab.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose()});cab.clear();const y0=LEG+EDGE+IN,mid=y0+p.H/2;
 const f=new T.Mesh(frame(p.W,p.H),mat('#fff',{map:tex(WALNUT,1,1),roughness:.5,side:T.DoubleSide}));f.position.y=mid;f.castShadow=f.receiveShadow=true;cab.add(f);
 const back=new T.Mesh(new T.BoxGeometry(p.W+IN*2+2,p.H+IN*2+2,1),mat('#bdbdbd',{map:tex(INNER,p.W/110,p.H/50)}));back.position.set(0,mid,-DEPTH+1);back.receiveShadow=true;cab.add(back);
 let y=y0+p.H;p.rows.forEach((r,ri)=>{const ch=r.h+PAD;let tot=r.items.reduce((s,b)=>s+b.userData.ar*r.h+PAD,0)+GAP*(r.items.length-1),x=-tot/2;const free=p.W-tot>1;if(free)plank(GAP,ch,x-GAP/2,y-ch/2,true);
  r.items.forEach((b,i)=>{const u=b.userData;u.h=r.h;u.w=u.ar*r.h;const cw=u.w+PAD;u.base.set(x+cw/2,y-ch+u.h/2+.2,-u.d/2-2);b.scale.set(u.w,u.h,u.d);b.position.copy(u.base);x+=cw;if(i<r.items.length-1||free)plank(GAP,ch,x+GAP/2,y-ch/2,true);x+=GAP});
  y-=ch;if(ri<p.rows.length-1){plank(p.W+IN*2+1,GAP,0,y-GAP/2);y-=GAP}});
 const lx=p.W/2-12;for(const sx of[-1,1])for(const z of[-3.5,-DEPTH+4]){const m=new T.Mesh(new T.CylinderGeometry(2.1,1.2,LEG+1.5,24),brass);m.position.set(sx*(lx+1.6),LEG/2,z);m.rotation.z=sx*.24;m.castShadow=true;cab.add(m)}
 meeple.position.set(0,LEG+p.H+(EDGE+IN)*2+.5,-DEPTH/2-2);wall.position.set(0,500,-DEPTH-16);floor.position.z=300;tray.position.set(0,0,TRAYZ);
 const s=Math.max(p.W,p.H*1.6);L.position.set(-s*.42,LEG+p.H+s*.62,s*1.25);L.target.position.set(0,mid*.8,0);const d=L.position.distanceTo(L.target.position);L.angle=Math.atan(s*.86/d);L.shadow.camera.near=d*.3;L.shadow.camera.far=d*2;L.shadow.camera.updateProjectionMatrix()};
const mouse={x:0,y:0,tx:0,ty:0};
const cam=()=>{const a=mouse.x*.09,e=-mouse.y*.035,y=cy;C.position.set(Math.sin(a)*dist,y+Math.sin(e)*dist,Math.cos(a)*Math.cos(e)*dist);C.lookAt(0,y,0);C.updateMatrixWorld()};
// picks the number of shelves that shows the covers largest, then gives the stage the height the cabinet needs
let lastW=0,lastV=0;
const head=document.querySelector('.intro');
const resize=()=>{const w=stage.clientWidth;if(!w)return;const vh=innerHeight,narrow=w<760,pw=Math.min(w,1440),maxH=narrow?w*2.1:Math.max(520,Math.min(vh-54,w*.66)),hd=head.offsetHeight;
 // px above the cabinet (title, with the meeple between title and counter when there is room) and below the tray
 const above=s=>narrow?hd+MEEPLE*s:Math.max(hd+8,MEEPLE*s+14),below=narrow?84:16;
 if(!lay||w!==lastW||(!narrow&&vh!==lastV)){lastW=w;lastV=vh;let best=null;for(let r=1;r<=Math.min(B.length,14);r++){const p=plan(r),v=view(p),s=Math.min(pw/v.w,(maxH-hd-below-(narrow?40:8))/(v.top+7));if(!best||s>best.s)best={s,p}}
  place(best.p)}
 const v=view(lay),t=Math.tan(C.fov*Math.PI/360),want=pw/v.w,h=Math.round(Math.min(maxH,want*(v.top+7)+above(want)+below));if(Math.abs(stage.clientHeight-h)>1)stage.style.height=h+'px';
 R.setSize(w,h,false);C.aspect=w/h;dist=600;for(let i=0;i<14;i++){const px=h/(2*dist*t),k=dist/(dist-TRAYZ-24),up=v.top+above(px)/px,dn=below/px;cy=(up-dn)/(1+k);const half=Math.max(up-cy,cy*k+dn);dist=dist*.35+.65*Math.max(half/t,v.w*(w/pw)/2/t/C.aspect)}
 C.near=dist*.2;C.far=dist*4;C.updateProjectionMatrix();cam();wake()};
let sel=null,hover=null,allowed=null,rollA=null,raf=0,last=0;
const front=new T.Vector3(),q0=new T.Quaternion(),dark=col('#1d4446'),white=new T.Color('#fff'),sideC=B.map(b=>b.userData.mats[0].color.clone());
const tickF=now=>{raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;let busy=false;const k=calm?1:1-Math.exp(-dt*7);
 for(const a of['x','y']){const d=mouse['t'+a]-mouse[a];mouse[a]+=d*k*.6;if(Math.abs(d)>.002)busy=true}cam();
 if(rollA){const t=Math.min(1,(now-rollA.t0)/rollA.dur);rollA.d.forEach((d,i)=>{const s=Math.min(1,Math.max(0,(t-i*.05)/(1-.1))),e=1-(1-s)**3;const m=dice[i];m.position.lerpVectors(d.from,d.to,e);m.position.y=3.4+(1-e)*4+Math.abs(Math.cos(s*Math.PI*3.5))*24*(1-s)**2;m.quaternion.setFromAxisAngle(d.ax,(1-e)*17).multiply(d.q)});busy=true;if(t>=1){const f=rollA.done;rollA=null;sel=f.id;f.cb()}}
 C.getWorldDirection(front);const narrow=C.aspect<1.1;
 B.forEach((b,i)=>{const u=b.userData,on=sel===u.id,off=allowed&&!allowed.includes(u.id)&&!on;const lift=on?1:0;const d1=lift-u.lift,d2=(off?1:0)-u.dim;u.lift+=d1*k*.6;u.dim+=d2*k;if(Math.abs(d1)>.002||Math.abs(d2)>.002)busy=true;
  const h=hover===u.id&&!on?1:0,hv=u.hv||0,dh=h-hv;u.hv=hv+dh*k;if(Math.abs(dh)>.005)busy=true;
  const e=u.lift*u.lift*(3-2*u.lift);b.position.copy(u.base);b.position.z+=u.hv*5;
  const fd=Math.min(dist*.55,Math.max(u.h,u.w/C.aspect*(narrow?1.3:1))/2/Math.tan(C.fov*Math.PI/360)*1.55),tx=C.position.x+front.x*fd,ty=C.position.y+front.y*fd,tz=C.position.z+front.z*fd;
  b.position.x+=(tx-b.position.x)*e;b.position.y+=(ty-b.position.y)*e;b.position.z+=(tz-b.position.z)*Math.min(1,e*1.6);
  b.rotation.set(0,0,0);if(e>.001){q0.copy(C.quaternion);b.quaternion.slerp(q0,e);b.rotateY(Math.sin(e*Math.PI)*.9-.16*e)}
  u.mats[0].color.copy(sideC[i]).lerp(dark,u.dim*.85);u.mats[1].color.copy(white).lerp(dark,u.dim*.85)});
 R.render(S,C);if(busy)wake()};
const wake=()=>{if(lay&&!raf&&!document.body.classList.contains('noscene'))raf=requestAnimationFrame(tickF)};
const ray=new T.Raycaster(),v=new T.Vector2();
const hit=e=>{const r=cv.getBoundingClientRect();v.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(v,C);return ray.intersectObjects(B)[0]?.object.userData};
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=cv.getBoundingClientRect();if(!calm){mouse.tx=(e.clientX-r.left)/r.width*2-1;mouse.ty=(e.clientY-r.top)/r.height*2-1}const u=hit(e);hover=u?.id||null;cv.style.cursor=u?'pointer':'';tip.hidden=!u;if(u){tip.textContent=u.n;tip.style.left=Math.min(r.width-90,Math.max(90,e.clientX-r.left))+'px';tip.style.top=Math.max(50,e.clientY-r.top)+'px'}wake()});
cv.addEventListener('pointerleave',()=>{hover=null;tip.hidden=true;mouse.tx=mouse.ty=0;wake()});
cv.addEventListener('click',e=>{const u=hit(e);if(sel){const s=sel;sel=null;document.getElementById('result').hidden=true;wake();if(u?.id===s)App.focusGame(s);return}if(u)App.focusGame(u.id)});
window.Table={resize,filter(ids){allowed=ids.length===GAMES.length?null:ids;if(sel&&allowed&&!allowed.includes(sel)){sel=null;document.getElementById('result').hidden=true}wake()},
 roll(id,cb){sel=null;const a0=Math.random()*6.28;rollA={t0:performance.now(),dur:calm?1:1700,done:{id,cb},d:[0,1,2].map(i=>{const a=a0+i*2.09,r=7+Math.random()*4,n=1+Math.floor(Math.random()*6);return{from:new T.Vector3(46+i*7,0,20+i*5),to:new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r),q:qFor(n,Math.random()*6.28),ax:new T.Vector3(Math.random()-.5,Math.random()-.5,-1).normalize()}})};last=performance.now();wake()}};
const ro=new ResizeObserver(resize);ro.observe(stage);resize();window.Table.filter(App.ids())};
try{init()}catch(e){console.warn('3D not available',e);window.Table=undefined;flat()}
}
