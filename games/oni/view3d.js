/* view3d.js ─ 3Dの 見え方（紙人形スタイル）
   2Dの FieldView と おなじ メソッド（build / mover / place / items / traps / fx …）を もつので、
   ルール・HUD・ミニマップ・Firebase は そのまま つかえる。
   せかいの (x, y) → three.js の (x, 0, y)。高さが three の y。 */
const V3={loaded:null,img:{},tex:new Map(),mat:new Map()};
const VIEW_KEY='fueoni.view',CAM_KEY='fueoni.cam';
const CAMS=[['back','うしろ'],['top','うえ']];const EYE_KEY='fueoni.eye';
function getViewMode(){return has3D()?'3d':'2d'} // いつも 3D（WebGL が ない 端末だけ 2D）
function setViewMode(m){localStorage.setItem(VIEW_KEY,m==='3d'?'3d':'2d')}
let _has3D=null;function has3D(){if(_has3D==null){try{const c=document.createElement('canvas');_has3D=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){_has3D=false}}return _has3D}

/** 見え方（2D／3D）の ボタン。どの画面でも つかう */
function viewSelHTML(){const ok=typeof has3D==='function'&&has3D(),m=getViewMode();
 return `<button data-v="2d" class="${m==='2d'||!ok?'on':''}"><b>2D</b><small>うえから 見る</small></button><button data-v="3d" class="${m==='3d'&&ok?'on':''}" ${ok?'':'disabled'}><b>3D</b><small>${ok?'キャラの うしろから 見る':'この 端末では つかえません'}</small></button>`}
function bindViewSel(el,cb){el.innerHTML=viewSelHTML();el.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;setViewMode(b.dataset.v);if(typeof sfx==='function')sfx('tap');el.innerHTML=viewSelHTML();if(b.dataset.v==='3d')load3D().catch(()=>{});cb&&cb()}}
/** three.js と チャッピーの画像を 読みこむ（3Dを えらんだ ときだけ） */
function load3D(){
 if(V3.loaded)return V3.loaded;
 V3.loaded=new Promise((ok,ng)=>{if(window.THREE)return ok();const s=document.createElement('script');s.src='lib/three.min.js';s.onload=ok;s.onerror=()=>{V3.loaded=null;ng(new Error('three'))};document.head.appendChild(s)})
  .then(()=>new Promise(ok=>{if(typeof CP_DATA!=='undefined')return ok();const s=document.createElement('script');s.src='lib/chappy_img.js';s.onload=ok;s.onerror=ok;document.head.appendChild(s)})) // ファイルを 直接 ひらいても 読める（fetch を つかわない）
  .then(()=>{if(typeof CP_DATA!=='undefined')Object.assign(V3.img,CP_DATA)});
 return V3.loaded;
}

/** SVG の文字列 → テクスチャ（{tex, asp}）。同じ絵は 使いまわす */
function svgTex(svg,px,bg){
 const key=px+'|'+(bg||'')+svg;let t=V3.tex.get(key);if(t)return t;
 let s=String(svg).trim().replace(/href="(assets\/chappy\/[^"]+)"/g,(m,u)=>'href="'+(V3.img[u]||u)+'"');
 const vb=(s.match(/viewBox="([^"]+)"/)||[])[1],v=vb?vb.split(/[\s,]+/).map(Number):[0,0,100,100],asp=v[3]/v[2];
 const w=px,h=Math.max(2,Math.round(px*asp));
 s=s.replace(/^<svg([^>]*)>/,(m,a)=>{a=a.replace(/\s(width|height)="[^"]*"/g,'');if(!/xmlns=/.test(a))a+=' xmlns="http://www.w3.org/2000/svg"';if(!/xmlns:xlink=/.test(a))a+=' xmlns:xlink="http://www.w3.org/1999/xlink"';return `<svg${a} width="${w}" height="${h}">`});
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const img=new Image(),draw=()=>{const c=cv.getContext('2d');c.clearRect(0,0,w,h);if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}c.drawImage(img,0,0,w,h);tex.needsUpdate=true};img.onload=()=>{draw();if(s.includes('data:image')){setTimeout(draw,300);setTimeout(draw,1200)}}; // 中の 画像が おくれて 出る ブラウザ（iPadなど）用に もう一度 かく
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
 t={tex,asp};V3.tex.set(key,t);return t;
}
function spriteMat(t,o){const k=t.tex.uuid+(o?'|'+JSON.stringify(o):'');let m=V3.mat.get(k);if(!m){m=new THREE.SpriteMaterial({map:t.tex,alphaTest:.5,...(o||{})});V3.mat.set(k,m)}return m}
/** 絵を 立てる（ax,ay＝絵の中の 足もとの位置。w＝せかいでの はば） */
function standee(t,w,ax,ay,shared){
 const sp=new THREE.Sprite(shared?spriteMat(t):new THREE.SpriteMaterial({map:t.tex,alphaTest:.5,transparent:true}));
 const h=w*t.asp;sp.center.set(ax/w,1-ay/h);sp.scale.set(w,h,1);return sp;
}

/* りんかく用：絵の かたちを すこし ふとらせて 1色で ぬる */
const OLV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const OLF='uniform sampler2D map;uniform vec3 col;uniform float op;uniform vec2 px;varying vec2 vUv;void main(){if(op<0.01)discard;float a=0.0;for(int i=0;i<16;i++){float t=float(i)*0.3927;vec2 d=vec2(cos(t),sin(t))*px;a=max(a,texture2D(map,vUv+d).a);a=max(a,texture2D(map,vUv+d*0.5).a);}if(a<0.5)discard;gl_FragColor=vec4(col,op);}';
class FieldView3D{
 constructor(root,o={}){
  this.o=o;this.root=root;this.is3d=true;
  root.insertAdjacentHTML('afterbegin',`<div class="tw-view v3${o.overview?' ov':''}"><canvas class="v3c"></canvas><div class="v3l"></div>
   <div class="v3ui"><button type="button" class="v3b" data-t="-1" aria-label="ひだりを むく">↺</button><button type="button" class="v3b v3eye"></button><button type="button" class="v3b v3cam"></button><button type="button" class="v3b" data-t="1" aria-label="みぎを むく">↻</button></div></div>`);
  this.view=root.querySelector('.tw-view');this.cv=this.view.querySelector('canvas');this.lw=this.view.querySelector('.v3l');
  this.R=new THREE.WebGLRenderer({canvas:this.cv,antialias:true,powerPreference:'high-performance'});
  this.R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.R.outputColorSpace=THREE.SRGBColorSpace;
  this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(62,1,4,3200);
  this.movers=new Map();this.its=new Map();this.trs=new Map();this.s=1;this.cam={x:0,y:0};this.keys=null;
  this.yaw=-Math.PI/2;this.turnBtn=0;this.tgt=null;this.camPos=null;this.t0=performance.now();
  this.mode=CAMS.some(c=>c[0]===localStorage.getItem(CAM_KEY))?localStorage.getItem(CAM_KEY):'back';
  this.eye=localStorage.getItem(EYE_KEY)==='1';this.turnIn=0;
  const ui=this.view.querySelector('.v3ui'),cb=ui.querySelector('.v3cam'),eb=ui.querySelector('.v3eye');
  const setCam=()=>{cb.innerHTML='📷<span class="tx"> '+CAMS.find(c=>c[0]===this.mode)[1]+'</span>';cb.hidden=this.eye;eb.innerHTML=this.eye?'🎥<span class="tx"> カメラに もどす</span>':'👀<span class="tx"> アバター目線</span>';eb.classList.toggle('on',this.eye);this.root.classList.toggle('eyev',this.eye)};setCam();
  eb.addEventListener('click',e=>{e.stopPropagation();this.eye=!this.eye;localStorage.setItem(EYE_KEY,this.eye?'1':'0');this.camPos=null;setCam();if(typeof sfx==='function')sfx('tap')});
  ui.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('[data-t]');if(b){this.turnBtn=+b.dataset.t;try{b.setPointerCapture(e.pointerId)}catch(x){}}});
  const stop=()=>{this.turnBtn=0};ui.addEventListener('pointerup',stop);ui.addEventListener('pointercancel',stop);ui.addEventListener('pointerleave',stop);
  cb.addEventListener('click',e=>{e.stopPropagation();const i=Math.max(0,CAMS.findIndex(c=>c[0]===this.mode));this.mode=CAMS[(i+1)%CAMS.length][0];localStorage.setItem(CAM_KEY,this.mode);this.camPos=null;setCam();if(typeof sfx==='function')sfx('tap')});
  this.shGeo=new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2);this.shMat=new THREE.MeshBasicMaterial({color:0x2B2540,transparent:true,opacity:.2,depthWrite:false});
  this.build();addEventListener('resize',()=>this.size());
 }
 /** いまの FIELD で つくりなおす */
 build(){
  this.field=FIELD.id;const sc=this.scene;
  for(const o of this.movers.values())o.el.remove();
  while(sc.children.length)sc.remove(sc.children[0]);
  this.movers.clear();this.its.clear();this.trs.clear();this.lw.innerHTML='';
  buildFieldHTML(); // 当たり判定（TW.solid）を つくる
  sc.background=new THREE.Color('#A8E0F8');sc.fog=new THREE.Fog('#C4EBFA',1000,2900);
  this.flat=!!(FIELD.floors&&this.o.overview);
  if(FIELD.floors){this.w3=build3DBldg(sc,this.flat);this.occ=this.w3.occ}else{
  // 海と 地面（2Dの 地面の絵を そのまま テクスチャに）
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(TWW*6,TWH*6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#62C6F0'}));sea.position.set(TWW/2,-3,TWH/2);sc.add(sea);
  const k=Math.min(1,Math.min(4096,this.R.capabilities.maxTextureSize||2560)/Math.max(TWW,TWH)),gt=svgTex(twGround(),Math.round(TWW*k),'#62C6F0');gt.tex.anisotropy=this.R.capabilities.getMaxAnisotropy();
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(TWW,TWH).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:gt.tex}));gr.position.set(TWW/2,0,TWH/2);sc.add(gr);
  // 立体の まち（建物・木など。当たり判定と 同じ 大きさ）
  this.w3=build3DWorld(sc,(svg,px)=>svgTex(svg,px));this.occ=this.w3.occ;
  this.w3.decor.forEach(([kd,x,y,v])=>{if(kd!=='boat')return;const d=dSVG(kd,v||0),sp=standee(svgTex(d.s,128),d.w*1.25,d.ax*1.25,d.ay*1.25,true);sp.position.set(x,-4,y);sc.add(sp)});
  }
  // 雲
  const ct=svgTex('<svg viewBox="0 0 200 90"><g fill="#fff"><circle cx="60" cy="56" r="32"/><circle cx="100" cy="40" r="40"/><circle cx="144" cy="58" r="30"/><rect x="40" y="56" width="124" height="32" rx="16"/></g></svg>',256);
  const R=rng(5);this.clouds=[];for(let i=0;i<10;i++){const c=new THREE.Sprite(new THREE.SpriteMaterial({map:ct.tex,transparent:true,opacity:.9,fog:false,depthWrite:false}));c.scale.set(420,190,1);c.position.set(R()*TWW,520+R()*260,R()*TWH);sc.add(c);this.clouds.push(c)}
  this.cam={x:FIELD.center[0],y:FIELD.center[1]};this.tgt=null;this.camPos=null;this.size();
 }
 size(){const r=this.view.getBoundingClientRect();this.vw=r.width||innerWidth;this.vh=r.height||innerHeight;this.R.setSize(this.vw,this.vh,false);this.camera.aspect=this.vw/this.vh;this.camera.updateProjectionMatrix()}
 dispose(){this.R.dispose();try{this.R.forceContextLoss()}catch(e){}}
 /** 入力（画面の上＝カメラの むいている方）を せかいの 向きに */
 rot(v){
  if(this.mode==='top'&&!this.eye)return v;
  // うしろ（下）を おしたら くるっと うしろを むいて、そのまま 前へ すすむ（あとずさりは しない）
  const back=v.y>.45&&v.y>=Math.abs(v.x)*.8;
  if(back&&!this.backHold){this.backHold=true;this.yawGoal=(this.yawGoal!=null?this.yawGoal:this.yaw)+Math.PI}
  else if(!back&&v.y<.25)this.backHold=false;
  if(this.backHold)v={x:-v.x,y:-v.y};
  const Y=this.yawGoal!=null?this.yawGoal:this.yaw,c=Math.cos(Y),s=Math.sin(Y);
  if(this.eye){this.turnIn=Math.abs(v.x)>.15&&this.yawGoal==null?v.x:0;const f=Math.max(0,-v.y);if(f<.1)return{x:0,y:0};return{x:c*f,y:s*f}} // アバター目線：左右で むきを かえ、上で 前へ（下は うしろを むく）
  if(!v.x&&!v.y)return v;return{x:c*(-v.y)+(-s)*v.x,y:s*(-v.y)+c*v.x}}
 overview(){this.tgt={x:ISL.x,y:ISL.y+20,over:true}}
 follow(x,y,dt){
  const p=this.tgt&&!this.tgt.over?this.tgt:null;
  if(p&&dt&&this.mode!=='top'&&!this.eye&&this.yawGoal==null&&performance.now()-(this.camHold||0)>1600){const vx=(x-p.x)/dt,vy=(y-p.y)/dt,sp=Math.hypot(vx,vy);
   if(sp>60&&sp<3000){const fx=Math.cos(this.yaw),fy=Math.sin(this.yaw);if((vx*fx+vy*fy)/sp>-.35){let d=Math.atan2(vy,vx)-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*(1-Math.exp(-dt*1.8))}}}
  if(p&&dt){const sp=Math.hypot(x-p.x,y-p.y)/dt;this.walkT=(this.walkT||0)+dt*(sp>40?1:0);this.moving=sp>40}
  this.tgt={x,y};this.cam={x,y};
 }
 /** キャラ */
 mover(id,kind,info){
  let o=this.movers.get(id);const sig=kind+'|'+JSON.stringify(info);if(o&&o.sig===sig)return o;
  if(o){this.scene.remove(o.g);o.el.remove()}
  let front,back,w;
  if(kind==='cp'){front=back=svgTex(chappySVG({skin:info.skin||'cp_oni',noShadow:true}),256);w=104}
  else{front=svgTex(avSVG(info.a||ME0,{eq:info.eq||{}}),256);back=svgTex(avSVG(info.a||ME0,{eq:info.eq||{},back:true}),256);w=82}
  const g=new THREE.Group(),pv=new THREE.Group(),H=w*front.asp,sp=new THREE.Mesh(new THREE.PlaneGeometry(w,H).translate(0,H/2-H*.04,0),new THREE.MeshBasicMaterial({map:front.tex,alphaTest:.5,transparent:true,side:THREE.DoubleSide})),sh=new THREE.Mesh(this.shGeo,this.shMat);sh.scale.set(w*.32,1,w*.14);sh.position.y=.6;pv.add(sp);g.add(sh,pv);this.scene.add(g);
  const om=new THREE.ShaderMaterial({uniforms:{map:{value:front.tex},col:{value:new THREE.Color().setStyle('#FFFFFF',THREE.LinearSRGBColorSpace)},op:{value:1},px:{value:new THREE.Vector2(8/256,8/(256*front.asp))}},vertexShader:OLV,fragmentShader:OLF,transparent:true,side:THREE.DoubleSide,depthWrite:false}),ol=new THREE.Mesh(sp.geometry,om);ol.position.z=-.8;sp.add(ol); // いつも まっすぐ 立つ 紙人形（左右だけ カメラに むける）
  const el=document.createElement('div');el.className='l3'+(kind==='cp'?' boss':'');el.innerHTML=`<b>${esc(info.name||'')}</b><i></i>`;this.lw.appendChild(el);
  o={id,kind,sig,g,pv,sp,ol,nm:info.name||'',front,back,el,lh:el.querySelector('i'),h:w*front.asp,x:0,y:0,dir:Math.PI/2,walk:false,cls:'',life:-1,ph:Math.random()*6};
  this.movers.set(id,o);return o;
 }
 place(o,x,y,dt,flags){
  const vx=dt?(x-o.x)/dt:0,vy=dt?(y-o.y)/dt:0;o.walk=Math.hypot(vx,vy)>25;if(o.walk)o.dir=Math.atan2(vy,vx);
  o.x=x;o.y=y;const P3=to3D(x,y,this.flat);o.X=P3[0];o.Y=P3[1];o.Z=P3[2];o.g.position.set(P3[0],P3[1],P3[2]);
  const c=flags.cls||'';if(c!==o.cls){o.cls=c;const has=k=>(' '+c+' ').includes(' '+k+' ');o.st={me:has('me'),oni:has('oni'),ghost:has('ghost'),hide:has('hide'),stun:has('stun'),inv:has('inv'),slow:has('slow'),fall:has('fall'),dash:has('dash')};
   o.el.classList.toggle('me',o.st.me);o.el.classList.toggle('oni',o.st.oni);o.el.firstChild.textContent=o.st.me?'じぶん':o.nm;}
  const l=flags.life||0;if(o.life!==l){o.life=l;o.lh.textContent='❤'.repeat(l)}
 }
 prune(keep){for(const [id,o] of this.movers)if(!keep.has(id)){this.scene.remove(o.g);o.el.remove();this.movers.delete(id)}}
 items(items){
  items=items||{};
  for(const [k,it] of Object.entries(items))if(!this.its.has(k)){const sp=standee(svgTex(itemSVG(it.t),128),46,23,46,true);sp.position.set(0,14,0);const g=new THREE.Group();g.add(sp);const sh=new THREE.Mesh(this.shGeo,this.shMat);sh.scale.set(16,1,7);sh.position.y=.6;g.add(sh);const P3=to3D(it.x,it.y,this.flat);g.position.set(P3[0],P3[1],P3[2]);this.scene.add(g);this.its.set(k,{g,sp,ph:Math.random()*6,wx:it.x,wy:it.y})}
  for(const [k,o] of this.its)if(!items[k]){this.scene.remove(o.g);this.its.delete(k)}
 }
 traps(traps){
  traps=traps||{};
  for(const [k,t] of Object.entries(traps))if(!this.trs.has(k)){let m;
   if(t.t==='pit'){const tx=svgTex(trapSVG('pit'),128);m=new THREE.Mesh(new THREE.PlaneGeometry(64,64*tx.asp).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tx.tex,transparent:true,alphaTest:.3,depthWrite:false}));{const P3=to3D(t.x,t.y,this.flat);m.position.set(P3[0],P3[1]+.9,P3[2])}}
   else{m=standee(svgTex(trapSVG(),128),40,20,26,true);const P3=to3D(t.x,t.y,this.flat);m.position.set(P3[0],P3[1],P3[2])}
   this.scene.add(m);this.trs.set(k,m)}
  for(const [k,m] of this.trs)if(!traps[k]){this.scene.remove(m);this.trs.delete(k)}
 }
 clearAll(){this.items({});this.traps({})}
 /** せかいの点 → 画面（ページ）の点。h＝高さ */
 w2s(x,y,h){const P3=to3D(x,y,this.flat),v=new THREE.Vector3(P3[0],P3[1]+(h==null?40:h),P3[2]).project(this.camera),r=this.view.getBoundingClientRect();return[r.left+(v.x+1)/2*this.vw,r.top+(1-v.y)/2*this.vh,v.z<1]}
 fx(k,x,y,text){
  const[sx,sy,ok]=this.w2s(x,y,46);if(ok){const s=this.s;
   if(k==='tag'){starsAt(sx,sy,9,260);ringAt(sx,sy,'#FF5C5C',10,80,.45,6)}
   else if(k==='zap'){ringAt(sx,sy,'#FFD23F',20,Math.min(600,GM.ZAP_R*s),.55,10);ringAt(sx,sy,'#fff',10,Math.min(420,GM.ZAP_R*s*.7),.45,5);this.bolt(x,y)}
   else if(k==='block'){ringAt(sx,sy,'#FF8FB1',10,90,.5,8);starsAt(sx,sy,6,200)}
   else if(k==='slip'){splash(sx,sy+30,'#FFE066',14)}
   else if(k==='pick'){ringAt(sx,sy,'#fff',8,60,.4,5)}
   else if(k==='fall'){splash(sx,sy+30,'#8B6B43',16)}
   else if(k==='slow'){ringAt(sx,sy,'#3FD0C0',10,80,.5,7)}
   else if(k==='warp'){ringAt(sx,sy,'#2CCB6C',10,90,.5,7);starsAt(sx,sy,6,220)}}
  if(text)this.float(x,y,text,k);
 }
 float(x,y,text,k){const d=document.createElement('div');d.className='fx-tx v3f '+(k||'');d.textContent=text;this.lw.appendChild(d);const o={el:d,x,y,h:130};(this.floats=this.floats||[]).push(o);setTimeout(()=>{d.remove();this.floats=this.floats.filter(f=>f!==o)},1300)}
 bolt(x,y){const[sx,sy,ok]=this.w2s(x,y,90);if(!ok)return;const r=this.view.getBoundingClientRect(),d=document.createElement('div');d.className='fx-bolt v3f';d.style.cssText=`left:${sx-r.left-60}px;top:${sy-r.top-120}px`;d.innerHTML=`<svg viewBox="0 0 120 200"><path d="M70 0L28 96H60L40 200L96 80H62L84 0Z" fill="#FFE066" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>`;this.lw.appendChild(d);setTimeout(()=>d.remove(),600)}
 beam(x0,y0,tx0,ty0){const A3=to3D(x0,y0,this.flat),B3_=to3D(tx0,ty0,this.flat),x=A3[0],y=A3[2],tx=B3_[0],ty=B3_[2],L=Math.hypot(tx-x,ty-y)||1,m=new THREE.Mesh(new THREE.CylinderGeometry(5,5,L,8,1,true).rotateZ(Math.PI/2),new THREE.MeshBasicMaterial({color:'#3FD0C0',transparent:true,opacity:.85}));
  m.position.set((x+tx)/2,44+(A3[1]+B3_[1])/2,(y+ty)/2);m.rotation.y=-Math.atan2(ty-y,tx-x);this.scene.add(m);const t0=performance.now();const fade=()=>{const k=(performance.now()-t0)/700;if(k>=1){this.scene.remove(m);m.geometry.dispose();m.material.dispose();return}m.material.opacity=.85*(1-k);requestAnimationFrame(fade)};requestAnimationFrame(fade)}
 /** 毎フレーム：カメラ・キャラの見た目・名前・描画 */
 draw(now,dt){
  const t=(performance.now()-this.t0)/1000,K=this.keys||{},turn=((K.e?1:0)-(K.q?1:0))||this.turnBtn||(this.eye?this.turnIn:0);
  if(turn&&(this.mode!=='top'||this.eye)){this.yaw+=turn*dt*2.4;if(this.yawGoal!=null)this.yawGoal+=turn*dt*2.4}
  if(this.yawGoal!=null){const d=this.yawGoal-this.yaw;if(Math.abs(d)<.03){this.yaw=this.yawGoal=Math.atan2(Math.sin(this.yawGoal),Math.cos(this.yawGoal));this.yawGoal=null}else this.yaw+=d*Math.min(1,dt*11)} // くるっと ふりむく
  const MODE=this.eye?'eye':this.mode;
  const T0=this.tgt||{x:FIELD.center[0],y:FIELD.center[1]},P0=to3D(T0.x,T0.y,this.flat),T={x:P0[0],y:P0[2],over:T0.over},TH=T0.over?0:P0[1],cm=this.camera,fx=Math.cos(this.yaw),fy=Math.sin(this.yaw);
  let pos,look;
  if(T.over){const D=Math.max(TWW/Math.max(1,this.camera.aspect)*1.05,TWH*.95);pos=[ISL.x,D*.8,ISL.y+D*.62];look=[ISL.x,0,ISL.y+40]}
  else if(MODE==='top'){pos=[T.x,560+TH,T.y+430];look=[T.x,TH,T.y-20]}
  else if(MODE==='eye'){const bob=this.moving?Math.sin(this.walkT*13)*2.5:0;pos=[T.x-fx*4,80+bob+TH,T.y-fy*4];look=[T.x+fx*300,70+bob*.5+TH,T.y+fy*300]}
  else{const d=175;pos=[T.x-fx*d,112+TH,T.y-fy*d];look=[T.x+fx*150,62+TH,T.y+fy*150]} // ひくい カメラで キャラの すぐ うしろ
  if(!this.camPos||!dt)this.camPos=pos.slice();else{const k=MODE==='eye'?1:1-Math.exp(-dt*10);for(let i=0;i<3;i++)this.camPos[i]+=(pos[i]-this.camPos[i])*k}
  const fov=T.over?55:MODE==='eye'?74:MODE==='back'?70:62,far=T.over?16000:3200;if(cm.fov!==fov||cm.far!==far){cm.fov=fov;cm.far=far;cm.near=T.over?20:4;cm.updateProjectionMatrix()}
  if(this.scene.fog){const fa=T.over?1e6:2900;if(this.scene.fog.far!==fa){this.scene.fog.far=fa;this.scene.fog.near=T.over?1e6:1000}}
  cm.position.set(this.camPos[0],this.camPos[1],this.camPos[2]);cm.lookAt(look[0],look[1],look[2]);
  const dist=Math.hypot(this.camPos[0]-look[0],this.camPos[1]-look[1],this.camPos[2]-look[2]);this.s=(this.vh/2)/(Math.tan(cm.fov*Math.PI/360)*Math.max(60,dist));
  // カメラと 自分の あいだ・カメラの すぐ近くの 木・建物は かくす
  if(this.occ){const hideOn=!T.over&&MODE==='back',A=this.camPos,ql=Math.hypot(T.x-A[0],T.y-A[2])||1,ex=T.x-(T.x-A[0])/ql*30,ez=T.y-(T.y-A[2])/ql*30; // 自分の すぐ そばは のぞく
   for(const o of this.occ){let h=false;
    if(hideOn&&Math.abs(o.x-T.x)<700&&Math.abs(o.z-T.y)<700)for(const b of o.b){const qx=Math.max(b[0]-A[0],0,A[0]-b[1]),qz=Math.max(b[2]-A[2],0,A[2]-b[3]);if(qx*qx+qz*qz<48*48&&A[1]<b[4]+60&&A[1]>(b[5]||0)-40){h=true;break}if(segBox(A[0],A[1],A[2],ex,50+TH,ez,b)||segBox(A[0],A[1],A[2],ex,90+TH,ez,b)){h=true;break}}
    this.w3.setHidden(o,h)}}
  // ビル：自分より 上の フロアは かくす
  const MF=FIELD.floors&&!this.flat&&!T0.over?fieldFloor(T0.x,T0.y):null;
  if(this.w3.floorGroups&&MF!=null)this.w3.floorGroups.forEach((g,i)=>{g.visible=i<=MF});
  // キャラ
  const vr=this.view.getBoundingClientRect(),cfx=look[0]-this.camPos[0],cfz=look[2]-this.camPos[2],cl=Math.hypot(cfx,cfz)||1;
  // カメラと 自分の あいだに 入った キャラ・アイテムは すける（前が 見えなくならないように）
  const fadeOn=!T.over&&MODE==='back',CX=this.camPos[0],CZ=this.camPos[2],dep=(x,z)=>((x-CX)*cfx+(z-CZ)*cfz)/cl,PD=dep(T.x,T.y),FN=PD-18;
  const fadeK=(x,z)=>{if(!fadeOn)return 1;const d=dep(x,z);if(d>=FN)return 1;if(d<30)return 0;return .15+.4*Math.max(0,(d-30)/Math.max(1,FN-30))};
  for(const o of this.movers.values()){
   const st=o.st||{},sp=o.sp,m=sp.material;let vis=!st.hide&&!(st.me&&MODE==='eye'&&!T.over)&&!(MF!=null&&fieldFloor(o.x,o.y)>MF);
   const fk=st.me?1:fadeK(o.X,o.Z);if(fk<=0)vis=false;
   m.opacity=(st.ghost?.35:(st.inv&&Math.floor(t*10)%2?.4:1))*fk;m.alphaTest=.5*m.opacity;m.depthWrite=m.opacity>=1;
   o.g.visible=vis;
   const away=o.walk&&(Math.cos(o.dir)*cfx+Math.sin(o.dir)*cfz)/cl>.35,tx=away?o.back:o.front;if(m.map!==tx.tex){m.map=tx.tex;m.needsUpdate=true}
   {const U=o.ol.material.uniforms,oc=st.oni||o.kind==='cp'?'#FF2E88':'#FFFFFF';U.map.value=tx.tex;U.op.value=st.ghost?0:fk<1?m.opacity*.5:m.opacity;if(o.olc!==oc){o.olc=oc;U.col.value.setStyle(oc,THREE.LinearSRGBColorSpace)}}
   sp.position.y=st.fall?-o.h*.5:(o.walk&&!st.stun?Math.abs(Math.sin(t*11+o.ph))*7:0);
   sp.rotation.z=st.stun?Math.sin(t*14)*.18:(o.walk?Math.sin(t*11+o.ph)*.05:0);o.pv.rotation.y=Math.atan2(this.camPos[0]-o.X,this.camPos[2]-o.Z);
   m.color.set(st.slow?'#8FEFE2':'#ffffff');
   // 名前
   const el=o.el;if(!vis){if(!el.hidden)el.hidden=true;continue}
   const v=new THREE.Vector3(o.X,o.Y+o.h*(o.kind==='cp'?.92:.8)+(st.fall?-o.h*.5:0),o.Z).project(cm),dd=Math.hypot(o.X-this.camPos[0],o.Z-this.camPos[2]);
   const show=v.z<1&&v.z>-1&&(dd<1300||T.over)&&!(st.me&&MODE==='eye');if(el.hidden===show)el.hidden=!show;
   if(show){const lo=fk<1?'.45':'';if(el.style.opacity!==lo)el.style.opacity=lo;el.style.transform=`translate(${((v.x+1)/2*this.vw).toFixed(0)}px,${((1-v.y)/2*this.vh).toFixed(0)}px) translate(-50%,-100%) scale(${T.over?'.85':Math.max(.6,Math.min(1.15,320/dd)).toFixed(2)})`;
    const ic=(st.stun?'⚡':'')+(st.slow?'🐌':'')+(st.ghost?'👻':'')+(st.dash?'💨':'');if(el._ic!==ic){el._ic=ic;el.dataset.ic=ic}}
  }
  for(const o of this.its.values()){o.sp.position.y=14+Math.sin(t*3+o.ph)*5;o.g.visible=(MF==null||fieldFloor(o.wx,o.wy)<=MF)&&fadeK(o.g.position.x,o.g.position.z)>=1}
  for(const f of this.floats||[]){const P3=to3D(f.x,f.y,this.flat),v=new THREE.Vector3(P3[0],P3[1]+f.h,P3[2]).project(cm);f.el.style.left=((v.x+1)/2*this.vw).toFixed(0)+'px';f.el.style.top=((1-v.y)/2*this.vh).toFixed(0)+'px';f.el.hidden=v.z>1}
  for(const c of this.clouds){c.position.x=(c.position.x+dt*12)%TWW;c.visible=!T.over}
  this.R.render(this.scene,cm);
 }
}

/** 線分（カメラ→キャラ）が 箱 [x1,x2,z1,z2,高さ] を 通るか（スラブ法） */
function segBox(ax,ay,az,bx,by,bz,b){
 let t0=0,t1=1;const d=[bx-ax,by-ay,bz-az],o=[ax,ay,az],lo=[b[0],b[5]||0,b[2]],hi=[b[1],b[4],b[3]];
 for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-6){if(o[i]<lo[i]||o[i]>hi[i])return false;continue}
  let u=(lo[i]-o[i])/d[i],v=(hi[i]-o[i])/d[i];if(u>v){const w=u;u=v;v=w}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return false}
 return true;
}
