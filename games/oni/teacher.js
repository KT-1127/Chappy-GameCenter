/* teacher.js ─ 先生。部屋を つくり、ゲーム中は 先生のブラウザが 審判（タッチ・アイテム・時間）をする */
import * as F from './fb.js';

const STORE='fueoni-host';
fxInit();
let uid=null,code=null,unsubs=[],play=null,lastPhase=null,ending=false,fanfare=-1;
const room={createdAt:0,settings:{duration:120,oniCount:1},state:{phase:'lobby',round:0},players:{},game:{},pos:{},items:{},traps:{},results:null};
const disp=new Map();
let H=null;

const show=id=>['t-start','t-lobby','t-game','t-result'].forEach(s=>$(s).hidden=s!==id);
function cardHTML(p,o={}){return `<div class="w${p.off?' off':''}">${avSVG(p.a||ME0,{eq:p.eq||{},crop:'bust'})}<b>${esc(p.name)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}${o.kick?`<button class="kick" data-kick="${esc(o.kick)}" aria-label="部屋から 出す">×</button>`:''}</div>`}
$('item-list').innerHTML=Object.entries(ITEM_DEF).map(([k,d])=>`<div>${itemSVG(k)}<span><b>${d.n}</b><small>${d.d}</small></span></div>`).join('');
$('join-url').textContent=location.host+location.pathname.replace(/teacher\.html$/,'');

/* ---------- 部屋づくり ---------- */
$('create-btn').onclick=async()=>{
 ac();if(!uid)return;const btn=$('create-btn');btn.disabled=true;$('start-err').textContent='';
 for(let i=0;i<30&&!code;i++){
  const c=String(1000+Math.floor(Math.random()*9000));
  try{await F.set(F.roomRef(c),{hostUid:uid,createdAt:F.serverTimestamp(),settings:{duration:120,oniCount:1},state:{phase:'lobby',round:0}});code=c}catch(e){/* 使われている番号 */}
 }
 btn.disabled=false;
 if(!code){$('start-err').textContent='部屋を つくれませんでした。Firebase の設定と ルールを 確認してください';return}
 localStorage.setItem(STORE,JSON.stringify({code}));sfx('door');enterRoom();
};

function enterRoom(){
 unsubs.forEach(u=>u());unsubs=[];ending=false;lastPhase=null;
 $('room-code').textContent=code;
 const L=(path,fn)=>unsubs.push(F.onValue(F.roomRef(code,path),s=>fn(s.val()),()=>{}));
 L('createdAt',v=>{if(v===null){if(code)gone('部屋が なくなりました');return}room.createdAt=v;const e=new Date(v+F.ROOM_TTL);$('expire-note').textContent=`この部屋は ${e.getMonth()+1}/${e.getDate()} ${e.getHours()}:${String(e.getMinutes()).padStart(2,'0')} に 自動で 消えます（24時間）`});
 L('settings',v=>{room.settings=v||room.settings;renderSettings();if(room.state.phase==='lobby')renderLobby()});
 L('players',v=>{room.players=v||{};if(room.state.phase==='lobby')renderLobby()});
 L('state',v=>{room.state=v||{phase:'lobby',round:0};onState()});
 L('game',v=>{room.game=v||{}});
 L('pos',v=>{room.pos=v||{}});
 L('items',v=>{room.items=v||{}});
 L('traps',v=>{room.traps=v||{}});
 L('results',v=>{room.results=v;if(room.state.phase==='ended')renderResult()});
 unsubs.push(F.onChildAdded(F.roomRef(code,'events'),s=>{const ev=s.val();if(!ev||ev.round!==room.state.round||!play)return;if(ev.at>F.serverNow()-4000)play.event(ev,null);log(ev)}));
}
function gone(msg){unsubs.forEach(u=>u());unsubs=[];code=null;localStorage.removeItem(STORE);show('t-start');$('start-err').textContent=msg}

/* ---------- 設定・待機 ---------- */
function renderSettings(){
 const s=room.settings,sel=(id,list,key,fmt)=>{const el=$(id);el.innerHTML=list.map(v=>`<button data-v="${v}" class="${s[key]===v?'on':''}">${fmt(v)}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('button');if(!b||!code)return;sfx('tap');F.set(F.roomRef(code,'settings'),{...room.settings,[key]:+b.dataset.v})}};
 sel('sel-time',GM.DURATIONS,'duration',v=>v%60?`${Math.floor(v/60)}分${v%60}秒`:`${v/60}分`);
 sel('sel-oni',[1,2,3,4,5],'oniCount',v=>v+'人');
 const fe=$('sel-field'),cur=s.field||'town';
 fe.innerHTML=FIELDS.map(f=>`<button data-v="${f.id}" class="${cur===f.id?'on':''}"><b>${f.n}</b><span>${f.size}</span><small>${f.d}</small></button>`).join('');
 fe.onclick=e=>{const b=e.target.closest('button');if(!b||!code)return;sfx('tap');F.set(F.roomRef(code,'settings'),{...room.settings,field:b.dataset.v})};
}
function renderLobby(){
 const list=Object.entries(room.players).filter(([,p])=>p.online!==false);
 $('player-count').textContent=list.length;
 $('t-who').innerHTML=list.length?list.map(([id,p])=>cardHTML(p,{kick:id})).join(''):'<p class="note">まだ だれも いません。番号を 伝えてね！</p>';
 const ok=list.length>=2,n=Math.min(room.settings.oniCount,Math.max(1,list.length-1));
 $('start-btn').disabled=!ok;
 $('start-note').textContent=ok?`おに ${n}人 ／ にげる人 ${list.length-n}人 で スタート`:'2人以上 あつまったら スタートできます';
}
$('t-who').onclick=e=>{const b=e.target.closest('[data-kick]');if(!b)return;const id=b.dataset.kick,p=room.players[id];
 uiConfirm(`${p?p.name:'この人'} を 部屋から 出しますか？`,{icon:'🚪',ok:'出す',cancel:'やめる',danger:true}).then(ok=>ok&&F.update(F.roomRef(code),{[`players/${id}`]:null,[`pos/${id}`]:null,[`game/${id}`]:null,[`kicked/${id}`]:true}))};
$('start-btn').onclick=startGame;
$('again-btn').onclick=()=>F.update(F.roomRef(code),{state:{phase:'lobby',round:room.state.round||0},game:null,pos:null,events:null,results:null,items:null,traps:null});
const closeRoom=async()=>{if(!await uiConfirm('生徒は みんな 部屋から 出ます。',{icon:'🔒',title:'部屋を とじますか？',ok:'とじる',cancel:'もどる',danger:true}))return;const c=code;gone('');await F.remove(F.roomRef(c)).catch(()=>{})};
$('close-btn').onclick=closeRoom;$('close2-btn').onclick=closeRoom;

/* ---------- ゲーム進行（審判） ---------- */
async function startGame(){
 ac();
 const ids=Object.entries(room.players).filter(([,p])=>p.online!==false).map(([id])=>id);
 if(ids.length<2){$('start-note').textContent='2人以上 参加していないと スタートできません';return}
 shuffleIds(ids);
 const oniN=Math.max(1,Math.min(room.settings.oniCount,ids.length-1)),round=(room.state.round||0)+1;
 const startAt=Math.round(F.serverNow()+GM.CD),endsAt=startAt+room.settings.duration*1000;
 const field=setField(room.settings.field||'town').id;
 const game=newRoundGame(ids,ids.slice(0,oniN),round,startAt);
 ending=false;H={key:()=>F.push(F.roomRef(code,'items')).key};
 await F.update(F.roomRef(code),{state:{phase:'playing',round,startAt,endsAt,field},game,pos:null,events:null,results:null,items:null,traps:null});
}
function shuffleIds(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}
const nameOf=id=>(room.players[id]&&room.players[id].name)||'？';
function posOf(id){const g=room.game[id],p=room.pos[id];return p&&g&&p.r===g.round?p:{x:g?g.sx:0,y:g?g.sy:0}}
function S(){const st=room.state;return{phase:st.phase,round:st.round,startAt:st.startAt||0,endsAt:st.endsAt||0,game:room.game,items:room.items,traps:room.traps}}

function hostTick(){
 const st=room.state;if(!code||st.phase!=='playing'||ending)return;setField(st.field||'town');
 if(!H)H={key:()=>F.push(F.roomRef(code,'items')).key};
 const now=F.serverNow(),s=S();
 const r=referee(s,posOf,nameOf,now,H);
 room.items=s.items;room.traps=s.traps;
 const upd=r.upd;
 for(const ev of r.ev)upd['events/'+F.push(F.roomRef(code,'events')).key]={...ev,at:Math.round(now),round:st.round};
 if(Object.keys(upd).length)F.update(F.roomRef(code),upd).catch(()=>{});
 if(r.end)endGame(r.end);
}
setInterval(hostTick,100);

function endGame(reason){
 const st=room.state;if(st.phase!=='playing'||ending)return;ending=true;
 const res=makeResults(S(),reason,id=>{const p=room.players[id]||{};return{name:p.name||'？',a:p.a||ME0,eq:p.eq||EQ0}});
 F.update(F.roomRef(code),{'state/phase':'ended',results:res,items:null,traps:null}).catch(()=>{ending=false});
}

/* ---------- 画面 ---------- */
let loading3d=false;
function onState(){
 const st=room.state;
 if(st.phase==='lobby'){renderSettings();renderLobby();show('t-lobby');bgm('menu')}
 else if(st.phase==='playing'){setField(st.field||'town');
  if(has3D()&&!window.THREE){if(!loading3d){loading3d=true;load3D().catch(()=>{}).finally(()=>{loading3d=false;lastPhase=null;onState()})}return}
  if(lastPhase!=='playing'){bgm('game');show('t-game');if(!play){play=createPlay($('t-game'),{overview:true,mode3d:!!window.THREE,title:'増え鬼',quit:async()=>{if(await uiConfirm('いま 残っている人が 勝ちに なります。',{icon:'🏁',title:'ゲームを 終わりにしますか？',ok:'終わる',cancel:'つづける',danger:true}))endGame('stopped')}});$('t-game').insertAdjacentHTML('beforeend','<div class="t-side"><h4>できごと</h4><div id="t-log"></div></div>');$('t-game').querySelector('.gh-x').textContent='ゲームを 終わる'}
  play.reset();play.fv.size();disp.clear();$('t-log').innerHTML=''}}
 else if(st.phase==='ended'){renderResult();show('t-result')}
 lastPhase=st.phase;
}
function log(ev){
 const el=$('t-log');if(!el)return;const t={tag:`👹 ${ev.bn} が ${ev.n} を タッチ`,block:`💖 ${ev.n} が ライフで セーフ`,zap:`⚡ ${ev.n} の でんげき（${ev.hit||0}人）`,slip:`🍌 ${ev.n} が すべった`,fall:`🕳 ${ev.n} が おとしあなに おちた`,beam:ev.to?`🐌 ${ev.n} → ${ev.tn} に のろのろビーム`:`🐌 ${ev.n} の ビームは はずれた`,pick:`🎁 ${ev.n} が ${(ITEM_DEF[ev.t]||{}).n||''} を ゲット`}[ev.k];
 if(!t)return;const d=document.createElement('div');d.textContent=t;el.prepend(d);
}
let lastT=performance.now();
function frame(t){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,Math.max(0,(t-lastT)/1000));lastT=t;
 if($('t-game').hidden||!play)return;
 const st=room.state,k=1-Math.exp(-dt*12),ents=[];
 for(const [id,g] of Object.entries(room.game)){
  if(g.round!==st.round)continue;const p=room.players[id]||{},q=posOf(id);
  let d=disp.get(id);if(!d){d={x:q.x,y:q.y};disp.set(id,d)}
  if(Math.hypot(q.x-d.x,q.y-d.y)>250){d.x=q.x;d.y=q.y}else{d.x+=(q.x-d.x)*k;d.y+=(q.y-d.y)*k}
  ents.push({id,x:d.x,y:d.y,kind:'av',info:{a:p.a||ME0,eq:p.eq||{},name:p.name||'？'}});
 }
 play.render({now:F.serverNow(),S:S(),meId:null,ents,dt});
}
requestAnimationFrame(frame);

function renderResult(){
 const r=room.results;if(!r)return;
 const ps=Object.values(r.players||{}),sv=ps.filter(p=>p.role==='survivor'),T=$('tr-t');
 const fmt=ms=>{const s=Math.round((ms||0)/1000);return s>=60?`${Math.floor(s/60)}分${s%60}秒`:`${s}秒`};
 if(r.reason==='stopped'){T.className='res-t';T.textContent='ゲームを 終わりました';$('tr-sv-t').textContent='🏃 のこっていた人'}
 else if(r.winner==='runners'){T.className='res-t win';T.textContent=`⏰ 時間切れ！ ${sv.length}人が にげきった！`;$('tr-sv-t').textContent='🏆 にげきった人（勝ち！）'}
 else{T.className='res-t oni';T.textContent='👹 ぜんいん つかまった！ おにチームの 勝ち！';$('tr-sv-t').textContent='🏆 にげきった人'}
 $('tr-sv').innerHTML=sv.length?sv.map(p=>cardHTML(p)).join(''):'<p class="note">だれも いませんでした</p>';
 $('tr-king').innerHTML=awardsHTML(ps);
 $('tr-order').innerHTML=[...ps.filter(p=>p.role==='oni').map(p=>`<li>👹 ${esc(p.name)}（さいしょの おに・${p.tags}人 タッチ）</li>`),
  ...ps.filter(p=>p.role==='caught').sort((a,b)=>a.survived-b.survived).map(p=>`<li>${esc(p.name)} … ${fmt(p.survived)} で つかまる（${esc(p.byName||'?')} が タッチ）${p.tags?`・${p.tags}人 タッチ`:''}</li>`)].join('');
 if(fanfare!==room.state.round){fanfare=room.state.round;bgm(null);if(r.reason==='time')sfx('gong');setTimeout(()=>{rainConf(70);sfx('ssr')},r.reason==='time'?700:0)}
}

/* ---------- 起動 ---------- */
(async()=>{
 const err=$('start-err');
 if(!F.isConfigured){err.textContent='Firebase の 設定が まだです（public/firebase-config.js に 設定を 貼り付けてください）';$('create-btn').disabled=true;return}
 try{uid=await F.start()}catch(e){err.textContent='Firebase に つながりません：'+e.message;$('create-btn').disabled=true;return}
 F.cleanupExpired().then(n=>{if(n)console.log(`期限切れの部屋を ${n} 件 削除しました`)}).catch(e=>console.warn('cleanup',e));
 let s={};try{s=JSON.parse(localStorage.getItem(STORE))||{}}catch(e){}
 if(s.code){
  try{const h=await F.get(F.roomRef(s.code,'hostUid')),ca=await F.get(F.roomRef(s.code,'createdAt'));if(h.val()===uid&&!F.isExpired(ca.val())){code=s.code;enterRoom();return}}catch(e){}
  localStorage.removeItem(STORE);
 }
})();
