/* view.js ─ フィールドの表示（まなびタウンと同じ DOM＋SVG。y が大きいほど手前）と、ゲーム画面の HUD・操作 */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function twObj(html,x,y,w,ax,ay,z,cls){return `<div class="tw-o ${cls||''}" style="left:${(x-ax).toFixed(0)}px;top:${(y-ay).toFixed(0)}px;width:${w}px;z-index:${z}">${html}</div>`}
function fieldLabel(p){const b=BLD[p.k||p.id],top=b.ay?p.y-b.ay-6:p.y-b.h-3;return `<div class="tw-lb" style="left:${p.x}px;top:${top}px;--c:${p.c};z-index:${Math.round(top)+2}"><span>${p.n}</span></div>`}

/** フィールドの HTML（同時に 当たり判定 TW.solid も作る。乱数は固定なので どの端末でも同じ） */
function buildFieldHTML(){
 TW.solid=[];
 const kd=p=>p.k||p.id;
 PLACES.forEach(p=>{const k=kd(p);
  if(k==='tree')TW.solid.push({t:'e',x:p.x,y:p.y-6,rx:46,ry:34});
  else if(k==='fountain')TW.solid.push({t:'e',x:p.cx,y:p.cy-4,rx:126,ry:64});
  else if(k==='pool')TW.solid.push({t:'e',x:p.cx,y:p.cy,rx:174,ry:84});
  else if(p.fw)TW.solid.push({t:'r',x1:p.x-p.fw/2-22,y1:p.y-p.fd-14,x2:p.x+p.fw/2+22,y2:p.y+20})});
 let w=`<div class="tw-gw">${twGround()}</div>`;
 PLACES.forEach(p=>{const k=kd(p),b=BLD[k],ay=b.ay||b.h-10;w+=twObj(BART[k](),p.x,p.y,b.w,b.w/2,ay,k==='pool'?2:p.y,'bld b-'+k)+fieldLabel(p)});
 twDecor().forEach(([k,x,y,v,bw,bd])=>{const d=dSVG(k,v||0,bw,bd),bx=!!BOXH[k],Y=bx?y+bd/2:y;w+=twObj(d.s,x,Y,d.w,d.ax,d.ay,k==='boat'?1:Math.round(Y),'dc d-'+k+' '+(d.cls||''));
  if(bx)TW.solid.push({t:'r',x1:x-bw/2-14,y1:y-bd/2-14,x2:x+bw/2+14,y2:y+bd/2+14});else if(k==='tree')TW.solid.push({t:'e',x,y,rx:36,ry:30});else if(k==='pine')TW.solid.push({t:'e',x,y,rx:44,ry:40});else if(k==='bush')TW.solid.push({t:'e',x,y:y-2,rx:44,ry:28});else if(k==='lamp')TW.solid.push({t:'e',x,y,rx:16,ry:14});else if(k==='palm')TW.solid.push({t:'e',x:x+6,y,rx:22,ry:18});else if(k==='bench')TW.solid.push({t:'r',x1:x-44,y1:y-34,x2:x+44,y2:y+6})});
 const fx=TWW/2000,fy=TWH/1700;
 [[300,520,0],[1300,380,-24],[820,1180,-46],[1700,1400,-12],[600,1500,-34]].slice(0,TWW>2000?5:3).forEach(([x,y,d])=>{x*=fx;y*=fy;w+=`<div class="tw-cl" style="left:${x|0}px;top:${y|0}px;animation-delay:${d}s"><i></i><i></i><i></i></div>`});
 [[700,700],[1300,1150],[450,1180],[1560,700]].forEach(([x,y],i)=>w+=`<div class="tw-bf" style="left:${x*fx|0}px;top:${y*fy|0}px;animation-delay:${-i*1.7}s;--c:${['#FF8FB1','#FFD23F','#B79CFF','#7FDBFF'][i]}"><i></i><i></i></div>`);
 (FIELD.solids||[]).forEach(r=>TW.solid.push(r));
 solidIndex();
 return w;
}

/* ---------- フィールド ---------- */
class FieldView{
 constructor(root,o={}){
  this.o=o;this.root=root;
  root.insertAdjacentHTML('afterbegin',`<div class="tw-view"><div class="tw-world"></div></div>`);
  this.view=root.querySelector('.tw-view');this.world=this.view.firstElementChild;
  this.movers=new Map();this.its=new Map();this.trs=new Map();
  this.cam={x:1000,y:900};this.s=1;this.build();
  addEventListener('resize',()=>this.size());
 }
 /** いまの FIELD で 地面・建物を 作りなおす */
 build(){this.field=FIELD.id;this.world.style.width=TWW+'px';this.world.style.height=TWH+'px';this.world.innerHTML=buildFieldHTML();
  this.movers.clear();this.its.clear();this.trs.clear();this.cam={x:FIELD.center[0],y:FIELD.center[1]};
  this.objs=[...this.world.querySelectorAll('.tw-o,.tw-lb')].map(el=>{const x=parseFloat(el.style.left),y=parseFloat(el.style.top);return{el,x1:x,y1:y,x2:x+(el.offsetWidth||el.style.width&&parseFloat(el.style.width)||300),y2:y+400,on:true}});
  this.cullAt=null;this.size()}
 /** 画面の外の 木や建物は かくす（描く量を へらして かるくする） */
 cull(){if(!this.objs)return;const m=260,hw=this.vw/2/this.s+m,hh=this.vh/2/this.s+m,cx=this.cam.x,cy=this.cam.y,all=!!this.o.overview;
  if(!all&&this.cullAt&&Math.abs(this.cullAt[0]-cx)<120&&Math.abs(this.cullAt[1]-cy)<120&&this.cullAt[2]===this.s)return;this.cullAt=[cx,cy,this.s];
  for(const o of this.objs){const on=all||(o.x2>cx-hw&&o.x1<cx+hw&&o.y2>cy-hh&&o.y1<cy+hh);if(on!==o.on){o.on=on;o.el.style.display=on?'':'none'}}}
 size(){const v=this.view;this.vw=v.clientWidth||innerWidth;this.vh=v.clientHeight||innerHeight;
  this.s=this.o.overview?Math.min(this.vw/(TWW-200),this.vh/(TWH-260)):Math.max(.62,Math.min(1.05,this.vw/520,this.vh/720));this.apply()}
 overview(){this.cam.x=ISL.x;this.cam.y=ISL.y+20;this.s=Math.min(this.vw/(TWW-200),this.vh/(TWH-260));this.apply()}
 follow(x,y,dt){const k=dt?1-Math.exp(-dt*7):1;this.cam.x+=(x-this.cam.x)*k;this.cam.y+=(y-50-this.cam.y)*k;this.apply()}
 apply(){const tx=this.vw/2-this.cam.x*this.s,ty=this.vh/2-this.cam.y*this.s;this.world.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${this.s.toFixed(4)})`;this.cull()}
 w2s(x,y){const r=this.view.getBoundingClientRect();return[r.left+this.vw/2+(x-this.cam.x)*this.s,r.top+this.vh/2+(y-this.cam.y)*this.s]}
 /** キャラ（kind: av＝アバター / cp＝チャッピー） */
 mover(id,kind,info){
  let o=this.movers.get(id);const sig=kind+'|'+JSON.stringify(info);
  if(o&&o.sig===sig)return o;
  const keep=o?{x:o.x,y:o.y}:null;if(o)o.el.remove();
  const html=kind==='cp'?mvHTML('mv-'+id,'mvc boss',`<div class="mv-f">${chappySVG({skin:info.skin||'cp_oni'})}</div>`,esc(info.name))
   :mvHTML('mv-'+id,'mva',avPair(info.a||ME0,info.eq||{}),esc(info.name));
  this.world.insertAdjacentHTML('beforeend',html);
  const el=this.world.lastElementChild;el.insertAdjacentHTML('beforeend','<span class="mv-l"></span><span class="mv-z"></span>');
  o={id,el,kind,sig,x:keep?keep.x:0,y:keep?keep.y:0,cx:kind==='cp'?46:AVX,fo:kind==='cp'?98:AVF,life:-1,cls:''};
  this.movers.set(id,o);return o;
 }
 place(o,x,y,dt,flags){
  const vx=dt?(x-o.x)/dt:0,vy=dt?(y-o.y)/dt:0,w=Math.hypot(vx,vy)>25;
  o.x=x;o.y=y;
  const c=flags.cls||'';if(c!==o.cls){['oni','ghost','hide','stun','inv','dash','me','slow','fall'].forEach(k=>o.el.classList.toggle(k,(' '+c+' ').includes(' '+k+' ')));o.cls=c}
  if(o.life!==flags.life){o.life=flags.life;o.el.querySelector('.mv-l').innerHTML=flags.life>0?'<i></i>'.repeat(flags.life):''}
  setMv(o,vx,vy,w);
 }
 prune(keep){for(const [id,o] of this.movers)if(!keep.has(id)){o.el.remove();this.movers.delete(id)}}
 items(items){
  items=items||{};
  for(const [k,it] of Object.entries(items))if(!this.its.has(k)){
   this.world.insertAdjacentHTML('beforeend',`<div class="tw-it drop" style="left:${it.x-21}px;top:${it.y-46}px;z-index:${it.y}">${itemSVG(it.t)}</div>`);
   this.its.set(k,this.world.lastElementChild)}
  for(const [k,el] of this.its)if(!items[k]){el.classList.add('got');setTimeout(()=>el.remove(),320);this.its.delete(k)}
 }
 traps(traps){
  traps=traps||{};
  for(const [k,t] of Object.entries(traps))if(!this.trs.has(k)){
   const pit=t.t==='pit';this.world.insertAdjacentHTML('beforeend',pit?`<div class="tw-tr pit" style="left:${t.x-30}px;top:${t.y-18}px;z-index:1">${trapSVG('pit')}</div>`:`<div class="tw-tr" style="left:${t.x-20}px;top:${t.y-16}px;z-index:${t.y-1}">${trapSVG()}</div>`);
   this.trs.set(k,this.world.lastElementChild)}
  for(const [k,el] of this.trs)if(!traps[k]){el.remove();this.trs.delete(k)}
 }
 clearAll(){this.items({});this.traps({});}
 /** 演出（タッチ・でんげき・アイテム） */
 fx(k,x,y,text){
  const[sx,sy]=this.w2s(x,y-40);
  if(k==='tag'){starsAt(sx,sy,9,260);ringAt(sx,sy,'#FF5C5C',10,80,.45,6)}
  else if(k==='zap'){ringAt(sx,sy+30,'#FFD23F',20,GM.ZAP_R*this.s,.55,10);ringAt(sx,sy+30,'#fff',10,GM.ZAP_R*this.s*.7,.45,5);this.bolt(x,y)}
  else if(k==='block'){ringAt(sx,sy,'#FF8FB1',10,90,.5,8);starsAt(sx,sy,6,200)}
  else if(k==='slip'){splash(sx,sy+30,'#FFE066',14)}
  else if(k==='pick'){ringAt(sx,sy,'#fff',8,60,.4,5)}
  else if(k==='fall'){splash(sx,sy+40,'#8B6B43',16);ringAt(sx,sy+40,'#2B2540',8,50,.4,6)}
  else if(k==='slow'){ringAt(sx,sy,'#3FD0C0',10,80,.5,7)}
  else if(k==='warp'){ringAt(sx,sy,'#2CCB6C',10,90,.5,7);starsAt(sx,sy,6,220)}
  if(text)this.float(x,y,text,k);
 }
 float(x,y,text,k){const d=document.createElement('div');d.className='fx-tx '+(k||'');d.textContent=text;d.style.cssText=`left:${x}px;top:${y-110}px;z-index:9000`;this.world.appendChild(d);setTimeout(()=>d.remove(),1300)}
 /** のろのろビーム（x,y → tx,ty） */
 beam(x,y,tx,ty){const dx=tx-x,dy=ty-y,L=Math.hypot(dx,dy)||1;const d=document.createElement('div');d.className='fx-beam';
  d.style.cssText=`left:${x}px;top:${y-40}px;width:${L}px;transform:rotate(${Math.atan2(dy,dx)}rad);z-index:9000`;this.world.appendChild(d);setTimeout(()=>d.remove(),700)}
 bolt(x,y){const d=document.createElement('div');d.className='fx-bolt';d.style.cssText=`left:${x-60}px;top:${y-200}px;z-index:9000`;d.innerHTML=`<svg viewBox="0 0 120 200"><path d="M70 0L28 96H60L40 200L96 80H62L84 0Z" fill="#FFE066" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>`;this.world.appendChild(d);setTimeout(()=>d.remove(),600)}
}

/* ---------- ミニマップ ---------- */
function miniMapHTML(){if(FIELD.floors)return bldgGround()+'<div class="mm-dots"></div>';return `<svg viewBox="0 0 ${TWW} ${TWH}" aria-hidden="true"><rect width="${TWW}" height="${TWH}" fill="#7FD3F7"/><path d="${islPath(52,0,64)}" fill="#FFE7B0"/><path d="${islPath(0,0,64)}" fill="#8CD86A"/><path d="${EDGES.map(([a,b])=>`M${NODES[a][0]} ${NODES[a][1]}L${NODES[b][0]} ${NODES[b][1]}`).join('')}" stroke="#F7E9CB" stroke-width="60" stroke-linecap="round" fill="none"/>${PLACES.map(p=>`<circle cx="${p.x}" cy="${p.y-30}" r="46" fill="${p.c}" opacity=".55"/>`).join('')}</svg><div class="mm-dots"></div>`}

/* ---------- ゲーム画面（HUD・スティック・キー） ---------- */
function createPlay(root,opt={}){
 root.classList.add('play');
 const fv=opt.mode3d&&window.THREE?new FieldView3D(root,{overview:!!opt.overview}):new FieldView(root,{overview:!!opt.overview});
 root.insertAdjacentHTML('beforeend',`
 <div class="pl-hud"><div class="ph-mode"><b class="gh-m">${esc(opt.title||'増え鬼')}</b><span class="gh-c"></span></div><span class="gh-t">0:00</span><span class="ph-role" hidden></span></div>${opt.quit?'<button class="gh-x" data-q>やめる</button>':''}
 <div class="pl-st" hidden></div><div class="pl-fx"></div><div class="pl-faces"></div><div class="pl-arrows"></div><div class="pl-role" hidden></div><div class="pl-ban" hidden></div>
 ${opt.overview?'':'<button type="button" class="pl-dash" aria-label="ダッシュ"><i></i><b>⚡</b><small>ダッシュ</small></button>'}
 <div class="pl-mini"></div>
 <div class="pl-feed"></div>
 <p class="tw-gmsg"></p><div class="tw-cd"></div><div class="tw-dng"></div>
 <div class="pl-joy" hidden><i></i></div>
 ${opt.overview?'':`<p class="pl-help">${opt.mode3d?'ひだり半分を ドラッグ：いどう ／ みぎ半分を ドラッグ：カメラ<br>WASD・やじるし：いどう ／ Shift・スペース：ダッシュ':'ドラッグ・WASD・やじるしで うごく ／ Shift・スペース：ダッシュ'}</p>`}`);
 const q=s=>root.querySelector(s);
 const E={rp:q('.ph-role'),ban:q('.pl-ban'),dash:q('.pl-dash'),faces:q('.pl-faces'),arrows:q('.pl-arrows'),role:q('.pl-role'),t:q('.gh-t'),c:q('.gh-c'),st:q('.pl-st'),fx:q('.pl-fx'),dots:null,feed:q('.pl-feed'),msg:q('.tw-gmsg'),cd:q('.tw-cd'),dng:q('.tw-dng'),joy:q('.pl-joy'),help:q('.pl-help')};
 /** フィールドが かわったら 作りなおす（ミニマップも） */
 function setMini(){if(fv.field!==FIELD.id)fv.build();const mm=q('.pl-mini');mm.style.aspectRatio=TWW+'/'+TWH;mm.innerHTML=miniMapHTML();E.dots=q('.mm-dots')}
 setMini();
 if(opt.quit)q('[data-q]').addEventListener('click',opt.quit);
 // 入力
 const keys={};let joy=null,ptr=null,camP=null;const dash={until:0,ready:0};
 const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',KeyQ:'q',KeyE:'e'};fv.keys=keys;
 /** ダッシュ（4びょうに 1回、0.38びょう はやく なる） */
 const doDash=()=>{const t=performance.now();if(t<dash.ready)return;dash.until=t+380;dash.ready=t+4000;sfx('dash');if(E.dash){E.dash.classList.remove('go');void E.dash.offsetWidth;E.dash.classList.add('go')}};
 const camOK=()=>fv.is3d&&(fv.eye||fv.mode!=='top');
 if(!opt.overview){
  E.dash.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();ac();doDash()});
  fv.view.addEventListener('contextmenu',e=>e.preventDefault());
  fv.view.addEventListener('pointerdown',e=>{ac();const r=root.getBoundingClientRect();
   if(camOK()&&(e.button===2||e.clientX-r.left>r.width*.5)){if(camP)return;camP={id:e.pointerId,x:e.clientX};try{fv.view.setPointerCapture(e.pointerId)}catch(x){}if(E.help)E.help.hidden=true;return} // みぎ半分は カメラを まわす
   if(ptr)return;try{fv.view.setPointerCapture(e.pointerId)}catch(x){}ptr={id:e.pointerId,x:e.clientX,y:e.clientY};joy={x:0,y:0};E.joy.hidden=false;E.joy.style.left=(e.clientX-r.left)+'px';E.joy.style.top=(e.clientY-r.top)+'px';E.joy.firstElementChild.style.transform='';if(E.help)E.help.hidden=true});
  fv.view.addEventListener('pointermove',e=>{
   if(camP&&camP.id===e.pointerId){const dx=e.clientX-camP.x;camP.x=e.clientX;fv.yaw+=dx*.0065;if(fv.yawGoal!=null)fv.yawGoal+=dx*.0065;fv.camHold=performance.now();return}
   if(!ptr||ptr.id!==e.pointerId)return;let dx=e.clientX-ptr.x,dy=e.clientY-ptr.y,d=Math.hypot(dx,dy);
   if(d>70){const r=root.getBoundingClientRect();ptr.x=e.clientX-dx/d*70;ptr.y=e.clientY-dy/d*70;E.joy.style.left=(ptr.x-r.left)+'px';E.joy.style.top=(ptr.y-r.top)+'px';dx=e.clientX-ptr.x;dy=e.clientY-ptr.y;d=70}
   const k=d<8?0:Math.min(1,d/60);joy.x=d?dx/d*k:0;joy.y=d?dy/d*k:0;E.joy.firstElementChild.style.transform=`translate(${(joy.x*40).toFixed(0)}px,${(joy.y*40).toFixed(0)}px)`});
  const up=e=>{if(camP&&camP.id===e.pointerId){camP=null;return}if(!ptr||ptr.id!==e.pointerId)return;ptr=null;joy=null;E.joy.hidden=true};
  fv.view.addEventListener('pointerup',up);fv.view.addEventListener('pointercancel',up);
  addEventListener('keydown',e=>{if(root.closest('[hidden]'))return;if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='Space'){doDash();e.preventDefault();return}const k=KM[e.code];if(!k)return;keys[k]=true;e.preventDefault();if(E.help)E.help.hidden=true});
  addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=false});
  addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joy=null;ptr=null;camP=null;E.joy.hidden=true});
 }
 const input0=()=>{if(joy)return{x:joy.x,y:joy.y};let x=(keys.r?1:0)-(keys.l?1:0),y=(keys.d?1:0)-(keys.u?1:0);const m=Math.hypot(x,y);return m?{x:x/m,y:y/m}:{x:0,y:0}};
 const input=()=>{const v=input0(),o=fv.rot?fv.rot(v):v;return{x:o.x,y:o.y,k:performance.now()<dash.until?1.9:1}};
 let msgT=0,lastCd=null,lastSec=null,dngT=0,stTxt='',roleShown=null,facesSig='',lastBig=null,roleT=0,banT=0,lastRev='';const heads=new Map();
 const headOf=e=>{const k=e.id+'|'+JSON.stringify(e.info);let h=heads.get(k);if(!h){h=e.kind==='cp'?chappySVG({skin:(e.info&&e.info.skin)||'cp_oni',noShadow:true}):avSVG(e.info.a||ME0,{eq:e.info.eq||{},crop:'head'});heads.set(k,h)}return h};
 for(let i=0;i<12;i++)E.arrows.insertAdjacentHTML('beforeend','<div class="pl-ar" hidden><i></i><b></b></div>');
 const ARS=[...E.arrows.children];
 const P={fv,input,
  msg(t,cls){E.msg.textContent=t;E.msg.className='tw-gmsg '+(cls||'');void E.msg.offsetWidth;E.msg.classList.add('on');clearTimeout(msgT);msgT=setTimeout(()=>E.msg.classList.remove('on'),2200)},
  /** 画面 まんなかの 大きな 文字（c＝'o' おに／'r' にげる） */
  banner(c,t,sub,ms=2400){E.ban.className='pl-ban '+c;E.ban.innerHTML=`<b>${t}</b>${sub?`<span>${sub}</span>`:''}`;E.ban.hidden=false;void E.ban.offsetWidth;E.ban.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>E.ban.hidden=true,ms)},
  cd(t){E.cd.textContent=t;E.cd.classList.remove('on');void E.cd.offsetWidth;E.cd.classList.add('on')},
  feed(t){const d=document.createElement('div');d.textContent=t;E.feed.prepend(d);while(E.feed.children.length>3)E.feed.lastChild.remove();setTimeout(()=>d.remove(),4000)},
  reset(){lastCd=null;lastSec=null;lastBig=null;roleShown=null;facesSig='';lastRev='';E.role.hidden=true;E.ban.hidden=true;ARS.forEach(a=>a.hidden=true);E.feed.innerHTML='';fv.clearAll();if(E.help)E.help.hidden=false},
  /** 毎フレーム。ents＝[{id,x,y,kind,info}]（自分も入れる） */
  render(m){
   if(fv.field!==FIELD.id||!E.dots)setMini();
   const{now,S,meId,ents,dt}=m,G=S.game||{},round=S.round;
   const gOf=id=>{const g=G[id];return g&&g.round===round?g:null};
   const myG=gOf(meId),keep=new Set();
   const cdMs=(S.startAt||0)-now,left=Math.max(0,(S.endsAt||0)-now);
   // キャラ
   for(const e of ents){
    const g=gOf(e.id);if(!g)continue;keep.add(e.id);
    const o=fv.mover(e.id,e.kind,e.info),me=e.id===meId,gh=now<(g.ghost||0);
    let cls=(me?'me ':'')+(g.oni&&e.kind!=='cp'?'oni ':'')+(now<(g.freeze||0)?'stun ':'')+(now<(g.inv||0)?'inv ':'')+(now<(g.dash||0)||(me&&performance.now()<dash.until)?'dash ':'')+(now<(g.slow||0)?'slow ':'')+(now<(g.fall||0)?'fall ':'');
    if(gh)cls+=(me||opt.overview)?'ghost ':'hide ';
    fv.place(o,e.x,e.y,dt,{cls:cls.trim(),life:g.oni?0:(g.life||0)});
   }
   fv.prune(keep);fv.items(S.items);fv.traps(S.traps);
   const meE=ents.find(e=>e.id===meId);
   if(opt.overview||!myG||!meE)fv.overview();else fv.follow(meE.x,meE.y,dt);
   // カウントダウン・タイマー
   if(S.phase==='playing'&&cdMs>0){const n=Math.ceil(cdMs/1000);if(n!==lastCd){lastCd=n;P.cd(n);sfx('tick')}}
   else if(lastCd>0){lastCd=0;P.cd('スタート！');sfx('whistle');sfx('fever');E.role.hidden=true}
   const sec=Math.ceil((cdMs>0?S.endsAt-S.startAt:left)/1000);
   const ts=Math.floor(Math.max(0,sec)/60)+':'+String(Math.max(0,sec)%60).padStart(2,'0');if(E.t.textContent!==ts){E.t.textContent=ts;E.t.classList.toggle('hurry',cdMs<=0&&sec<=10);if(cdMs<=0&&sec<=5&&sec>0&&sec!==lastSec){lastSec=sec;sfx('tick')}}
   // のこり5秒は 画面の まんなかに 大きく
   if(S.phase==='playing'&&cdMs<=0&&sec<=5&&sec>0&&sec!==lastBig){lastBig=sec;E.cd.textContent=sec;E.cd.className='tw-cd end';void E.cd.offsetWidth;E.cd.classList.add('on')}
   if(typeof bgmSpeed==='function')bgmSpeed(S.phase==='playing'&&cdMs<=0&&left<15000?1:0);
   // 役わり はっぴょう（スタート前）
   if(myG&&meE&&cdMs>0&&roleShown!==round){roleShown=round;const oni=!!myG.oni;
    P.banner(oni?'o':'r',oni?'おいかけろ！':'にげろ！',oni?'にげる人を タッチして おにを ふやそう':'おにに タッチされずに 時間まで にげきろう',2600);sfx('role')}
   // みんなの 顔（にげている人 → おに）
   {const list=ents.filter(e=>gOf(e.id)),sig=list.map(e=>e.id+(gOf(e.id).oni?'o':'r')).join(',')+'|'+meId;
    if(sig!==facesSig){facesSig=sig;const so=[...list].sort((a,b)=>(gOf(a.id).oni?1:0)-(gOf(b.id).oni?1:0));
     E.faces.classList.toggle('many',so.length>16);E.faces.innerHTML=so.map(e=>`<i class="${gOf(e.id).oni?'o':''}${e.id===meId?' me':''}" title="${esc((e.info&&e.info.name)||'')}">${headOf(e)}</i>`).join('')}}
   // 画面の そとに いる あいての 方向（にげる人→おに／おに→にげる人）
   {let tg=[];const revW=S.phase==='playing'&&cdMs<=0&&((left<=30000&&left>28000)||(left<=15000&&left>13000)),rev=revW&&!!(myG&&myG.oni); // のこり30秒・15秒：おにに にげる人の 場所を 2びょう 見せる
    if(revW&&myG&&meE){const rk=round+'|'+(left>20000?30:15);if(lastRev!==rk){lastRev=rk;if(myG.oni){P.banner('o','みつけた！','にげる人の いばしょが 2びょう わかるよ',1800);sfx('reveal')}else{P.msg('いばしょが おにに ばれた！ にげて！','dng');sfx('reveal')}}}
    if(!opt.overview&&myG&&meE&&cdMs<=0){const hunt=!!myG.oni;
     for(const e of ents){if(e.id===meId)continue;const g=gOf(e.id);if(!g||now<(g.ghost||0)||(hunt?g.oni:!g.oni))continue;const d=Math.hypot(e.x-meE.x,e.y-meE.y);if(d<1000||rev)tg.push([d,e])}
     tg.sort((a,b)=>a[0]-b[0]);tg=tg.slice(0,rev?12:3)}
    const R=root.getBoundingClientRect(),W=R.width,Hh=R.height;
    ARS.forEach((a,i)=>{const t=tg[i];if(!t){if(!a.hidden)a.hidden=true;return}
     const[sx,sy,fr]=fv.w2s(t[1].x,t[1].y);let px=sx-R.left,py=sy-R.top;const on=fr!==false&&px>40&&px<W-40&&py>90&&py<Hh-40;
     if(on){if(!a.hidden)a.hidden=true;return}
     let dx=px-W/2,dy=py-Hh/2;if(fr===false){dx=-dx;dy=-dy;if(Math.abs(dy)<1)dy=1}
     const k=Math.min((W/2-46)/Math.max(1,Math.abs(dx)),(Hh/2-70)/Math.max(1,Math.abs(dy)));
     a.hidden=false;a.className='pl-ar '+(myG.oni?'hunt':'flee');a.style.transform=`translate(${(W/2+dx*k).toFixed(0)}px,${(Hh/2+dy*k).toFixed(0)}px)`;
     a.firstChild.style.transform=`rotate(${Math.atan2(dy,dx).toFixed(2)}rad)`;a.lastChild.textContent=Math.round(t[0]/30)+'m'})}
   let run=0,oni=0;for(const id in G)if(G[id].round===round)G[id].oni?oni++:run++;
   const ch=`${FIELD.floors&&meE?`<span>🏢 <b>${fieldFloor(meE.x,meE.y)+1}</b>F</span>`:''}<span>にげ <b>${run}</b>人</span><span class="o">おに <b>${oni}</b>人</span>`;if(E.c._h!==ch){E.c._h=ch;E.c.innerHTML=ch}
   const rp=opt.overview||!myG?'':myG.oni?`<b class="o">おいかけろ${myG.tags?` 👑${myG.tags}`:''}</b>`:'<b class="r">にげろ</b>';if(E.rp._h!==rp){E.rp._h=rp;E.rp.innerHTML=rp;E.rp.hidden=!rp}
   if(E.dash){const p=Math.max(0,(dash.ready-performance.now())/4000);if(Math.abs((E.dash._p||0)-p)>.01||(p===0&&E.dash._p)){E.dash._p=p;E.dash.style.setProperty('--p',p.toFixed(3));E.dash.classList.toggle('cd',p>0)}}
   // じぶんの ようす
   let st='';
   if(!opt.overview){
    if(!myG)st='<b class="w">👀 みているよ（つぎのゲームから 参加）</b>';
    else if(now<(myG.freeze||0)&&cdMs<=0)st=myG.oni&&!myG.caughtAt&&now<S.startAt+GM.ONI_WAIT+100?'<b class="o">おにだ！ 3びょう まってね…</b>':'<b class="z">⚡ しびれて うごけない！</b>';
   }
   if(st!==stTxt){stTxt=st;E.st.innerHTML=st;E.st.hidden=!st}
   const fx=[];if(myG){if((myG.life||0)>0&&!myG.oni)fx.push(['life',`×${myG.life}`]);for(const k of['ghost','dash','slow'])if(now<(myG[k]||0))fx.push([k,Math.ceil((myG[k]-now)/1000)+'秒'])}
   const fh=fx.map(([k,t])=>`<span style="--c:${ITEM_DEF[k==='slow'?'beam':k].c}">${itemSVG(k==='slow'?'beam':k)}<b>${t}</b></span>`).join('');if(E.fx._h!==fh){E.fx._h=fh;E.fx.innerHTML=fh}
   // あぶない！
   let d=1e9;if(myG&&!myG.oni&&meE)for(const e of ents){const g=gOf(e.id);if(g&&g.oni&&e.id!==meId&&!(now<(g.ghost||0)))d=Math.min(d,Math.hypot(e.x-meE.x,e.y-meE.y))}
   const op=Math.max(0,Math.min(.85,(300-d)/220)),io=!!(myG&&myG.oni&&cdMs<=0);E.dng.style.opacity=(io?.32:op).toFixed(2);if(E.dng._o!==io){E.dng._o=io;E.dng.classList.toggle('oni',io)}
   if(op>.35){dngT-=dt;if(dngT<=0){dngT=.32+Math.min(1,d/300)*.5;sfx('heart')}}
   // ミニマップ
   if(now-(E.dots._t||0)>150||opt.overview){E.dots._t=now;
   let dh='';for(const e of ents){const g=gOf(e.id);if(!g)continue;const me=e.id===meId;if(!me&&!opt.overview&&now<(g.ghost||0))continue;
    dh+=`<i class="${me?'me':g.oni?'o':'r'}" style="left:${(e.x/TWW*100).toFixed(1)}%;top:${(e.y/TWH*100).toFixed(1)}%"></i>`}
   for(const it of Object.values(S.items||{}))dh+=`<i class="it" style="left:${(it.x/TWW*100).toFixed(1)}%;top:${(it.y/TWH*100).toFixed(1)}%;--c:${ITEM_DEF[it.t]?ITEM_DEF[it.t].c:'#fff'}"></i>`;
   E.dots.innerHTML=dh;}
   if(fv.draw)fv.draw(now,dt);
  },
  /** できごとの演出と文字 */
  event(ev,meId){
   const fv2=fv,me=meId;
   if(ev.k==='tag'){fv2.fx('tag',ev.x,ev.y,'タッチ！');
    if(ev.id===me){sfx('tagged');P.banner('o','つかまった！','こんどは きみが おに！ おいかけろ！',2400);if(navigator.vibrate)navigator.vibrate([150,60,150])}
    else if(ev.by===me){sfx('catch');P.msg(`${ev.n} を つかまえた！`,'oni')}else sfx('pop',2);
    P.feed(`👹 ${ev.bn} が ${ev.n} を タッチ`)}
   else if(ev.k==='block'){fv2.fx('block',ev.x,ev.y,'ライフで セーフ！');sfx('boing');if(ev.id===me)P.msg('ライフで ふせいだ！ 2びょう むてき','ok');P.feed(`💖 ${ev.n} が ライフで セーフ`)}
   else if(ev.k==='zap'){fv2.fx('zap',ev.x,ev.y);sfx('laser');sfx('shake');if(ev.id===me)P.msg(ev.hit?`でんげき！ ${ev.hit}人 しびれた！`:'でんげき！ …だれも いなかった','mis');P.feed(`⚡ ${ev.n} の でんげき！`)}
   else if(ev.k==='slip'){fv2.fx('slip',ev.x,ev.y,'すべった！');sfx('boing');if(ev.id===me)P.msg('バナナで すべった〜！','dng')}
   else if(ev.k==='fall'){fv2.fx('fall',ev.x,ev.y,'おとしあな！');sfx('fall');if(ev.id===me){P.msg('おとしあなに おちた〜！','dng');if(navigator.vibrate)navigator.vibrate(200)}P.feed(`🕳 ${ev.n} が おとしあなに おちた`)}
   else if(ev.k==='beam'){sfx('beam');if(ev.to){fv2.beam(ev.x,ev.y,ev.tx,ev.ty);fv2.fx('slow',ev.tx,ev.ty,'のろのろ〜');
     if(ev.to===me)P.msg(`${ev.n} の のろのろビーム！ おそくなった…`,'dng');else if(ev.id===me)P.msg(`${ev.tn} を のろのろに した！`,'ok');P.feed(`🐌 ${ev.n} → ${ev.tn} に のろのろビーム`)}
    else if(ev.id===me)P.msg('のろのろビーム！ …ちかくに だれも いなかった','mis')}
   else if(ev.k==='pick'){const d=ITEM_DEF[ev.t];fv2.fx('pick',ev.x,ev.y,d?d.n:'');sfx('pick');if(ev.id===me&&ev.t!=='zap'&&ev.t!=='beam'){sfx('equip');P.msg(`${d.n}！ ${d.d}`,'ok')}}
  }
 };
 return P;
}

/** 自分を うごかす（しびれ中・カウントダウン中は うごけない） */
function moveMe(me,inp,g,S,now,dt){
 if(!g||S.phase!=='playing'||now<S.startAt||now<(g.freeze||0)||now>=S.endsAt)return;
 let{x,y}=inp;const m=Math.hypot(x,y);if(m<.08)return;if(m>1){x/=m;y/=m}
 const sp=(g.oni?GM.ONI:GM.RUN)*spK(g,now)*(inp.k||1);
 slideMove(me,x*sp*dt,y*sp*dt);
}

/** ひょうしょう（MVP）。players＝makeResults の players */
function awardsHTML(ps){
 ps=ps||[];const A=[],img=p=>p.cp?chappySVG({skin:'cp_oni',noShadow:true}):avSVG(p.a||ME0,{eq:p.eq||{},crop:'head'});
 const top=(f,min)=>{let b=null;for(const p of ps){const v=f(p);if(v>=min&&(!b||v>f(b)))b=p}return b};
 const fs=ms=>{const s=Math.round((ms||0)/1000);return s>=60?`${Math.floor(s/60)}分${s%60}秒`:`${s}秒`};
 const t=top(p=>p.tags||0,1);if(t)A.push(['👑','タッチ王',t,`${t.tags}人 タッチ`,'k']);
 const c=top(p=>p.role==='caught'?p.survived:-1,0);if(c)A.push(['🏃','ねばり王',c,`${fs(c.survived)} にげた`,'n']);
 const i=top(p=>p.picks||0,1);if(i)A.push(['🎁','アイテム名人',i,`${i.picks}こ ゲット`,'i']);
 if(!A.length)return'';
 return `<h3>🏅 ひょうしょう</h3><div class="awards">${A.map(([e,tt,p,v,k],n)=>`<div class="aw aw-${k}" style="animation-delay:${n*.15}s"><span class="aw-e">${e}</span><div class="aw-i">${img(p)}</div><b>${tt}</b><span class="aw-n">${esc(p.name)}</span><small>${v}</small></div>`).join('')}</div>`;
}
