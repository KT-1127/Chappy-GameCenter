/* engine.js ─ 増え鬼のルール（一人モード と みんなモードの先生側で 同じものを使う）
   状態 S = { round, startAt, endsAt, game:{id:{...}}, items:{id:{t,x,y}}, traps:{id:{x,y,o,at}} }
   referee() は「どこを どう変えるか」を  'game/ID/oni' のような パスで返す。
   一人モードは そのまま自分の S に、みんなモードは Firebase に まとめて書きこむ。 */
const GM={
 RUN:230,ONI:238,CHAPPY:[0,200,212,224],CD:3000,ONI_WAIT:3000,TAG_FREEZE:1600,TAG_DIST:38,INV:2000,
 ITEM_MAX:8,ITEM_EVERY:4500,ITEM_FIRST:1200,PICK:36,ZAP_R:330,ZAP_MS:2600,GHOST_MS:6000,DASH_MS:5000,DASH_K:1.55,SLIP_MS:1800,LIFE_MAX:3,
 SLOW_MS:4500,SLOW_K:.5,BEAM_R:520,PIT_MAX:3,PIT_FIRST:6000,PIT_EVERY:8000,PIT_MS:2800,PIT_R:30,
 SEND_MS:110,DURATIONS:[60,90,120,180,240,300]
};

/* ---------- アイテム ---------- */
const ITEM_DEF={
 life:{n:'ライフ',d:'1回だけ タッチを ふせぐ',c:'#FF5C8A',w:3},
 ghost:{n:'とうめい',d:'6秒 すがたが 見えなくなる',c:'#B79CFF',w:2},
 zap:{n:'でんげき',d:'まわりの あいてを しびれさせる',c:'#FFD23F',w:2},
 dash:{n:'ダッシュ',d:'5秒 はやく 走れる',c:'#2FB0FF',w:3},
 banana:{n:'バナナ',d:'足もとに しかける。ふんだ人は すべる',c:'#FFC62E',w:2},
 warp:{n:'ワープ',d:'どこかへ 飛んでいく',c:'#2CCB6C',w:1},
 beam:{n:'のろのろビーム',d:'いちばん近くの人を のろのろに！（おにでも 仲間でも）',c:'#3FD0C0',w:3}
};
function pickItemType(){let s=0;for(const k in ITEM_DEF)s+=ITEM_DEF[k].w;let r=Math.random()*s;for(const k in ITEM_DEF){r-=ITEM_DEF[k].w;if(r<=0)return k}return 'life'}
const ITEM_ICON={
 life:`<path d="M0 10C-9 3-14-3-14-9C-14-15-9-18-5-18C-2-18 0-16 0-13C0-16 2-18 5-18C9-18 14-15 14-9C14-3 9 3 0 10Z" transform="translate(0 4)" fill="#FF5C8A" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="-6" cy="-6" rx="3" ry="2" fill="#fff" opacity=".8"/>`,
 ghost:`<path d="M-11 13V-1a11 11 0 0 1 22 0V13l-3.7-3-3.6 3-3.7-3-3.7 3-3.6-3z" fill="#F4EFFF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="-4" cy="-1" rx="2.2" ry="3" fill="${INK}"/><ellipse cx="4" cy="-1" rx="2.2" ry="3" fill="${INK}"/><ellipse cx="0" cy="5" rx="2" ry="1.6" fill="#FF8FB1"/>`,
 zap:`<path d="M3-16L-10 3H-1L-4 16L10-4H1Z" fill="#FFD23F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M1-9L-4-1" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
 dash:`<path d="M-13 7C-13 1-9-5-3-7L2-1C6 1 11 3 13 7V11H-13Z" fill="#2FB0FF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M-13 11H13" stroke="${INK}" stroke-width="2.8"/><path d="M-5-3L-1 1M-2-5L2-1" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M-18-6h-4M-17 0h-5M-18 6h-3" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
 banana:`<path d="M-14-5C-11 11 8 14 15 2C9 6-3 4-9-9Z" fill="#FFE066" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M-9-9L-12-13" stroke="#6B3E1E" stroke-width="3" stroke-linecap="round"/><path d="M-8 2C-3 6 4 7 9 4" fill="none" stroke="#E0A800" stroke-width="2" stroke-linecap="round"/>`,
 beam:`<path d="M-15 7a9 9 0 1 1 15-2" fill="#3FD0C0" stroke="${INK}" stroke-width="2.6"/><path d="M-8 2a3.5 3.5 0 1 1 5 1" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M-17 9H6c4 0 6-3 6-6" fill="#C9F3EC" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 3l3-8M12 3l6-5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><circle cx="13" cy="-6" r="2" fill="${INK}"/><circle cx="18.5" cy="-3" r="2" fill="${INK}"/>`,
 warp:`<circle r="12" fill="#2CCB6C" stroke="${INK}" stroke-width="2.8"/><path d="M0 0c3-1 3-5 0-5c-5 0-6 7-1 9c6 2 11-4 8-10c-3-6-11-6-15-1" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`
};
function itemSVG(t){const d=ITEM_DEF[t]||ITEM_DEF.life;return `<svg viewBox="-24 -24 48 48" aria-hidden="true"><circle r="21" fill="#fff" stroke="${INK}" stroke-width="3"/><circle r="17" fill="${d.c}" opacity=".22"/>${ITEM_ICON[t]||''}</svg>`}
function pitSVG(){return `<svg viewBox="-30 -18 60 36" aria-hidden="true"><ellipse rx="28" ry="15" fill="#8B6B43" stroke="${INK}" stroke-width="2.6"/><ellipse cy="2" rx="22" ry="11" fill="#2B2540"/><ellipse cy="5" rx="14" ry="6" fill="#000" opacity=".55"/><path d="M-27-3l-4-5M-14-14l-2-5M10-14l3-5M26-4l5-4" stroke="#6FBF4A" stroke-width="3" stroke-linecap="round"/></svg>`}
function trapSVG(t){if(t==='pit')return pitSVG();return `<svg viewBox="-24 -16 48 32" aria-hidden="true"><ellipse cy="9" rx="20" ry="5" fill="${INK}" opacity=".15"/><path d="M-3 4C-14 6-20 0-18-6C-12-2-6-1-2 0M3 4C14 6 20 0 18-6C12-2 6-1 2 0M-2 2C-4-8-1-14 3-15C2-9 3-3 2 2Z" fill="#FFE066" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><circle cy="3" r="3.5" fill="#F5D24A" stroke="${INK}" stroke-width="2"/></svg>`}

/* ---------- 便利 ---------- */
function setPath(obj,path,val){
 const ks=path.split('/');let o=obj;
 for(let i=0;i<ks.length-1;i++){if(o[ks[i]]==null||typeof o[ks[i]]!=='object'){if(val===null)return;o[ks[i]]={}}o=o[ks[i]]}
 const k=ks[ks.length-1];if(val===null)delete o[k];else o[k]=val;
}
function ensureSolid(){if(!TW.solid.length)buildFieldHTML()}
/** 島の上の、ふさがっていない場所（avoid から minD 以上はなれる） */
function landSpot(avoid,minD){
 ensureSolid();avoid=avoid||[];minD=minD||0;
 for(let i=0;i<400;i++){
  const x=ISL.x-ISL.a+120+Math.random()*(ISL.a*2-240),y=ISL.y-ISL.b+60+Math.random()*(ISL.b*2-120);
  if(!landOK(x,y,-50)||blocked(x,y))continue;
  if(i<300&&avoid.some(a=>Math.hypot(a.x-x,a.y-y)<minD))continue;
  return{x:Math.round(x),y:Math.round(y)};
 }
 const[x,y]=freeNear(FIELD.center[0],FIELD.center[1]);return{x:Math.round(x),y:Math.round(y)};
}
/** 速さの かけ算（ダッシュ・のろのろ） */
const spK=(g,now)=>(now<(g.dash||0)?GM.DASH_K:1)*(now<(g.slow||0)?GM.SLOW_K:1);
const curRound=S=>Object.keys(S.game||{}).filter(id=>S.game[id].round===S.round);

/** 新しいゲームの役わりとスタート位置 */
function newRoundGame(ids,oniIds,round,startAt){
 ensureSolid();const game={},oniPts=[];
 oniIds.forEach((id,i)=>{const a=i/Math.max(1,oniIds.length)*Math.PI*2,[x,y]=freeNear(FIELD.center[0]+Math.cos(a)*70*(oniIds.length>1),FIELD.center[1]+Math.sin(a)*40*(oniIds.length>1));oniPts.push({x,y});
  game[id]={round,oni:true,init:true,tags:0,caughtAt:0,by:'',freeze:startAt+GM.ONI_WAIT,life:0,inv:0,ghost:0,dash:0,slow:0,sx:Math.round(x),sy:Math.round(y)}});
 const runPts=[];
 ids.filter(id=>!oniIds.includes(id)).forEach(id=>{
  let q=null;
  for(let i=0;i<300&&!q;i++){const p=landSpot();const far=oniPts.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>=430),apart=i>200||runPts.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>=110);if(far&&apart)q=p}
  q=q||landSpot(oniPts,430);runPts.push(q);
  game[id]={round,oni:false,init:false,tags:0,caughtAt:0,by:'',freeze:0,life:0,inv:0,ghost:0,dash:0,slow:0,sx:q.x,sy:q.y}});
 return game;
}

/* ---------- 審判（タッチ・アイテム・おわり） ----------
   posOf(id) → {x,y}、H は審判だけが持つメモ（つぎのアイテムの時刻・キー作り） */
function referee(S,posOf,nameOf,now,H){
 const upd={},ev=[],G=S.game||{};
 const set=(p,v)=>{upd[p]=v;setPath(S,p,v)};
 if(now<S.startAt)return{upd,ev,end:null};
 const ids=curRound(S);
 S.items=S.items||{};S.traps=S.traps||{};
 // アイテムを おく
 if(H.nextItem==null)H.nextItem=S.startAt+GM.ITEM_FIRST;
 if(now>=H.nextItem){
  const IM=FIELD.items||GM.ITEM_MAX;H.nextItem=now+GM.ITEM_EVERY*GM.ITEM_MAX/IM;
  const n=Object.keys(S.items).length;
  for(let k=0;k<(n<3?2:1)&&n+k<IM;k++){const avoid=[...ids.map(posOf),...Object.values(S.items)];const p=landSpot(avoid,140);set('items/'+H.key(),{t:pickItemType(),x:p.x,y:p.y})}
 }
 // おとしあなが あらわれる（だれでも おちる。チャッピーも！）
 if(H.nextPit==null)H.nextPit=S.startAt+GM.PIT_FIRST;
 if(now>=H.nextPit){
  const PM=FIELD.pits||GM.PIT_MAX;H.nextPit=now+GM.PIT_EVERY*GM.PIT_MAX/PM;
  if(Object.values(S.traps).filter(t=>t.t==='pit').length<PM){const p=landSpot([...ids.map(posOf),...Object.values(S.items),...Object.values(S.traps)],160);set('traps/'+H.key(),{t:'pit',x:p.x,y:p.y,o:'',at:now})}
 }
 // ひろう
 for(const id of ids){
  const p=posOf(id),g=G[id];
  if(!p||p.cp)continue; // チャッピー（CPUのおに）は アイテムを ひろわない＝きえない
  for(const [k,it] of Object.entries(S.items)){
   if(Math.hypot(p.x-it.x,p.y-it.y)>GM.PICK)continue;
   set('items/'+k,null);
   const t=it.t;ev.push({k:'pick',id,t,x:it.x,y:it.y,n:nameOf(id)});set(`game/${id}/picks`,(g.picks||0)+1);
   if(t==='life')set(`game/${id}/life`,Math.min(GM.LIFE_MAX,(g.life||0)+1));
   else if(t==='ghost')set(`game/${id}/ghost`,now+GM.GHOST_MS);
   else if(t==='dash')set(`game/${id}/dash`,now+GM.DASH_MS);
   else if(t==='banana')set('traps/'+H.key(),{x:Math.round(p.x),y:Math.round(p.y),o:id,at:now});
   else if(t==='warp'){const q=landSpot(ids.filter(j=>G[j].oni!==g.oni).map(posOf),400);set(`game/${id}/warp`,{x:q.x,y:q.y,n:((g.warp&&g.warp.n)||0)+1})}
   else if(t==='beam'){let to=null,td=GM.BEAM_R;for(const j of ids){if(j===id||now<(G[j].ghost||0))continue;const q=posOf(j);const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<td){td=d;to=j}}
    const q=to?posOf(to):null;if(to)set(`game/${to}/slow`,now+GM.SLOW_MS);
    ev.push({k:'beam',id,to:to||'',x:Math.round(p.x),y:Math.round(p.y),tx:q?Math.round(q.x):0,ty:q?Math.round(q.y):0,n:nameOf(id),tn:to?nameOf(to):''})}
   else if(t==='zap'){let hit=0;for(const j of ids){if(j===id||G[j].oni===g.oni)continue;const q=posOf(j);if(Math.hypot(q.x-p.x,q.y-p.y)<GM.ZAP_R){set(`game/${j}/freeze`,Math.max(G[j].freeze||0,now+GM.ZAP_MS));hit++}}ev.push({k:'zap',id,x:Math.round(p.x),y:Math.round(p.y),hit,n:nameOf(id)})}
   break;
  }
 }
 // バナナ・おとしあな
 for(const [k,tr] of Object.entries(S.traps)){
  const pit=tr.t==='pit';if(now-tr.at<(pit?900:600))continue;
  for(const id of ids){if(id===tr.o)continue;const p=posOf(id);if(!p||now<(G[id].freeze||0))continue;
   if(Math.hypot(p.x-tr.x,p.y-tr.y)<(pit?GM.PIT_R:30)){set('traps/'+k,null);set(`game/${id}/freeze`,Math.max(G[id].freeze||0,now+(pit?GM.PIT_MS:GM.SLIP_MS)));
    if(pit)set(`game/${id}/fall`,now+GM.PIT_MS);
    ev.push({k:pit?'fall':'slip',id,x:tr.x,y:tr.y,n:nameOf(id)});break}}
 }
 // タッチ
 const onis=ids.filter(id=>G[id].oni&&now>=(G[id].freeze||0));
 for(const r of ids){
  const gr=G[r];if(gr.oni||now<(gr.inv||0))continue;const rp=posOf(r);
  for(const o of onis){
   const op=posOf(o);if(Math.hypot(rp.x-op.x,rp.y-op.y)>=GM.TAG_DIST)continue;
   if((gr.life||0)>0){set(`game/${r}/life`,gr.life-1);set(`game/${r}/inv`,now+GM.INV);set(`game/${o}/freeze`,now+700);ev.push({k:'block',id:r,by:o,x:Math.round(rp.x),y:Math.round(rp.y),n:nameOf(r),bn:nameOf(o)})}
   else{set(`game/${r}/oni`,true);set(`game/${r}/caughtAt`,now);set(`game/${r}/by`,o);set(`game/${r}/freeze`,now+GM.TAG_FREEZE);set(`game/${r}/ghost`,0);set(`game/${r}/dash`,0);set(`game/${r}/slow`,0);set(`game/${r}/life`,0);
    set(`game/${o}/tags`,(G[o].tags||0)+1);ev.push({k:'tag',id:r,by:o,x:Math.round(rp.x),y:Math.round(rp.y),n:nameOf(r),bn:nameOf(o)})}
   break;
  }
 }
 const left=ids.filter(id=>!G[id].oni).length;
 const end=left===0?'allcaught':now>=S.endsAt?'time':null;
 return{upd,ev,end};
}

/** けっか。info(id) → {name, a, eq, cp} */
function makeResults(S,reason,info){
 const ids=curRound(S),G=S.game;
 const players=ids.map(id=>{const g=G[id],i=info(id)||{};return{id,name:i.name||'？',a:i.a||null,eq:i.eq||null,cp:i.cp?1:0,
  role:g.init?'oni':g.caughtAt?'caught':'survivor',picks:g.picks||0,survived:g.caughtAt?Math.max(0,g.caughtAt-S.startAt):0,byName:g.by?((info(g.by)||{}).name||''):'',tags:g.tags||0}});
 const surv=players.filter(p=>p.role==='survivor').length;
 return{reason,winner:surv>0?'runners':'oni',players};
}

/* ---------- 自分の移動（ぶつかったら横にすべる） ---------- */
function slideMove(o,mx,my){
 const nx=o.x+mx,ny=o.y+my;
 if(blocked(o.x,o.y)||!blocked(nx,ny)){o.x=nx;o.y=ny;return true}
 if(!blocked(nx,o.y)){o.x=nx;return true}
 if(!blocked(o.x,ny)){o.y=ny;return true}
 return false;
}

/* ---------- 一人モードのAI（勉強アプリ game.js のAIを このゲーム用に） ---------- */
function aiStep(o,tx,ty,sp,dt){
 const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d<2||!dt)return[0,0,true];
 const k=Math.min(d,sp*dt);let mx=dx/d*k,my=dy/d*k;const nx=o.x+mx,ny=o.y+my;
 if(!blocked(nx,ny)||blocked(o.x,o.y)){o.x=nx;o.y=ny}
 else if(!blocked(nx,o.y)){o.x=nx;my=0}
 else if(!blocked(o.x,ny)){o.y=ny;mx=0}
 else{mx=0;my=0}
 return[mx/dt,my/dt,d<=k+.5];
}
function aiGo(o,tx,ty,sp,dt){
 o.rp-=dt;if(o.rp<=0||!o.path.length){o.rp=.55+Math.random()*.25;o.path=route(o.x,o.y,tx,ty)}
 if(!o.path.length)return[0,0];
 let[px,py]=o.path[0];const pa=portalAim(o.x,o.y,px,py);if(pa){px=pa[0];py=pa[1]}const r=aiStep(o,px,py,sp,dt);if(r[2])o.path.shift();
 if(Math.hypot(r[0],r[1])<sp*.2){o.stk=(o.stk||0)+dt;if(o.stk>.5){o.stk=0;o.rp=.7;const a=Math.random()*Math.PI*2;o.path=[freeNear(o.x+Math.cos(a)*60,o.y+Math.sin(a)*40)]}}else o.stk=0;
 return r;
}
function aiFleePt(o,th){
 const a0=Math.atan2(o.y-th.y,o.x-th.x);
 for(const da of[0,.45,-.45,.9,-.9,1.4,-1.4,2,-2]){const a=a0+da,x=o.x+Math.cos(a)*130,y=o.y+Math.sin(a)*130;if(!blocked(x,y)&&clearLine(o.x,o.y,x,y))return[x,y,0]}
 let best=null,bd=-1e9;for(const k in NODES){const[x,y]=NODES[k],d=Math.hypot(x-th.x,y-th.y)-Math.hypot(x-o.x,y-o.y)*.5;if(d>bd){bd=d;best=[x,y,1]}}return best;
}
/** にげる人のAI。ch＝うごける鬼、items＝落ちているアイテム */
function aiRunner(o,dt,ch,items){
 let th=null,td=1e9;for(const c of ch){const d=Math.hypot(c.x-o.x,c.y-o.y);if(d<td){td=d;th=c}}
 o.ai-=dt;
 if(th&&td<300){
  if(o.mode!=='flee'||o.ai<=0||!o.tx){o.ai=.3;o.mode='flee';o.tx=aiFleePt(o,th);o.rp=0}
  if(o.tx[2])return aiGo(o,o.tx[0],o.tx[1],o.sp,dt);
  const r=aiStep(o,o.tx[0],o.tx[1],o.sp,dt);if(r[2])o.ai=0;return r;
 }
 // ちかくの アイテムを ひろいに行く
 let it=null,id=260;for(const v of items){const d=Math.hypot(v.x-o.x,v.y-o.y);if(d<id){id=d;it=v}}
 if(it){o.mode='item';return aiGo(o,it.x,it.y,o.sp*.8,dt)}
 if(o.mode!=='wan'){o.mode='wan';o.tx=null;o.ai=Math.random()}
 if(!o.tx){if(o.ai>0)return[0,0];
  const ks=Object.keys(NODES);let best=null,bd=-1;for(let i=0;i<4;i++){const p=NODES[ks[Math.floor(Math.random()*ks.length)]];let m=1e9;ch.forEach(c=>m=Math.min(m,Math.hypot(p[0]-c.x,p[1]-c.y)));if(m>bd){bd=m;best=p}}
  o.tx=[best[0]+(Math.random()-.5)*40,best[1]+(Math.random()-.5)*30];o.rp=0}
 const r=aiGo(o,o.tx[0],o.tx[1],o.sp*.55,dt);
 if(Math.hypot(o.tx[0]-o.x,o.tx[1]-o.y)<16){o.tx=null;o.ai=1+Math.random()*1.5}
 return r;
}
/** 鬼のAI。run＝見えている にげる人 */
function aiOni(o,dt,run,meId){
 o.ai-=dt;
 if(o.ai<=0||!o.tg||!run.includes(o.tg)){o.ai=.4;let b=null,bd=1e9;for(const r of run){const d=Math.hypot(r.x-o.x,r.y-o.y)*(r.id===meId?.85:1);if(d<bd){bd=d;b=r}}
  o.tg=b;o.see=!!b&&bd<420&&clearLine(o.x,o.y,b.x,b.y)}
 const t=o.tg;if(!t){o.tg=null;return[0,0]}
 return o.see?aiStep(o,t.x,t.y,o.sp,dt):aiGo(o,t.x,t.y,o.sp,dt);
}
