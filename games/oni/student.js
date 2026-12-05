/* student.js ─ みんなで あそぶ（生徒）。自分の位置だけを Firebase に書き、判定は先生のブラウザが行う */
import * as F from './fb.js';

const STORE='fueoni-room';
fxInit();
let uid=null,code=null,joined=false,editing=false,unsubs=[],lastPhase=null,play=null,shownRes=-1;
let chara=loadChara();
const room={state:{phase:'lobby',round:0},players:{},game:{},pos:{},items:{},traps:{}};
const me={x:0,y:0,round:-1,wn:0};
const disp=new Map();

const show=id=>['s-code','s-make','s-lobby','s-game','s-result'].forEach(s=>$(s).hidden=s!==id);
const saveRoom=()=>localStorage.setItem(STORE,JSON.stringify({code:joined?code:null}));
function cardHTML(p,o={}){return `<div class="w${o.me?' me':''}${p.off?' off':''}">${avSVG(p.a||ME0,{eq:p.eq||{},crop:'bust'})}<b>${esc(p.name)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}</div>`}
$('item-list').innerHTML=Object.entries(ITEM_DEF).map(([k,d])=>`<div>${itemSVG(k)}<span><b>${d.n}</b><small>${d.d}</small></span></div>`).join('');

/* ---------- 1. 番号 ---------- */
const codeInput=$('code-input');
codeInput.value=new URLSearchParams(location.search).get('code')||'';
codeInput.addEventListener('input',()=>{codeInput.value=codeInput.value.replace(/\D/g,'').slice(0,4)});
codeInput.addEventListener('keydown',e=>{if(e.key==='Enter')checkCode()});
$('code-btn').onclick=checkCode;
async function checkCode(){
 ac();const err=$('code-err');
 if(!uid){err.textContent='Firebase に つながっていません';return}
 const c=codeInput.value.trim();
 if(!/^\d{4}$/.test(c)){err.textContent='4けたの 数字を 入れてね';return}
 err.textContent='しらべています…';
 try{
  const s=await F.get(F.roomRef(c,'createdAt'));
  if(!s.exists()){err.textContent='その番号の 部屋は ないみたい';return}
  if(F.isExpired(s.val())){err.textContent='その部屋は 時間切れで 使えません';return}
  if((await F.get(F.roomRef(c,'kicked/'+uid))).exists()){err.textContent='その部屋には 入れません';return}
 }catch(e){err.textContent='その部屋は 使えません（時間切れかも）';return}
 err.textContent='';code=c;sfx('door');openMk(false);
}

/* ---------- 2. アバター ---------- */
function openMk(isEdit){
 editing=isEdit;show('s-make');
 openMaker($('s-make'),chara,async c=>{
  if(!c){editing=false;if(joined)onState();else show('s-code');return}
  chara=c;
  try{
   if(joined)await F.update(F.roomRef(code,'players/'+uid),{name:c.a.name,a:c.a,eq:c.eq});
   else{await F.set(F.roomRef(code,'players/'+uid),{name:c.a.name,a:c.a,eq:c.eq,online:true,joinedAt:F.serverTimestamp()});enterRoom();saveRoom()}
   editing=false;onState();
  }catch(e){editing=false;show('s-code');$('code-err').textContent='参加できませんでした（部屋が なくなったかも）'}
 },{first:!chara,back:true,doneLabel:isEdit?'これで OK！':'これで さんか！'});
}

/* ---------- 3. 待機 ---------- */
$('edit-btn').onclick=()=>{ac();openMk(true)};
$('leave-btn').onclick=async()=>{
 if(!await uiConfirm('へやを 出ますか？',{icon:'🚪',ok:'出る',cancel:'もどる'}))return;
 const c=code;leaveRoom();
 await Promise.allSettled([F.remove(F.roomRef(c,'players/'+uid)),F.remove(F.roomRef(c,'pos/'+uid))]);
 show('s-code');
};
function renderLobby(){
 const mine=room.players[uid];
 $('lobby-code').textContent=code||'';
 $('lobby-me').innerHTML=avSVG(mine?mine.a:chara.a,{eq:mine?mine.eq:chara.eq,pose:'wave',mood:'happy'});
 $('lobby-name').textContent=mine?mine.name:chara.a.name;
 const list=Object.entries(room.players).filter(([,p])=>p.online!==false);
 $('lobby-count').textContent=list.length;
 $('lobby-who').innerHTML=list.map(([id,p])=>cardHTML(p,{me:id===uid})).join('');
}

/* ---------- 部屋とのつながり ---------- */
function enterRoom(){
 stopListening();joined=true;lastPhase=null;
 const L=(path,fn)=>unsubs.push(F.onValue(F.roomRef(code,path),s=>fn(s.val()),()=>{}));
 L('createdAt',v=>{if(v===null)closed('先生が 部屋を とじました')});
 L('kicked/'+uid,v=>{if(v)closed('部屋から 出されました')});
 L('players',v=>{room.players=v||{};if(room.state.phase==='lobby'&&!editing)renderLobby()});
 L('state',v=>{room.state=v||{phase:'lobby',round:0};onState()});
 L('game',v=>{room.game=v||{};checkRound()});
 L('pos',v=>{room.pos=v||{}});
 L('items',v=>{room.items=v||{}});
 L('traps',v=>{room.traps=v||{}});
 L('results',v=>{room.results=v;if(room.state.phase==='ended')renderResult()});
 unsubs.push(F.onChildAdded(F.roomRef(code,'events'),s=>{const ev=s.val();if(!ev||ev.round!==room.state.round||ev.at<F.serverNow()-4000||!play)return;play.event(ev,uid)}));
 goOnline();
}
function goOnline(){
 if(!joined)return;
 F.onDisconnect(F.roomRef(code,'players/'+uid+'/online')).set(false).catch(()=>{});
 F.update(F.roomRef(code,'players/'+uid),{online:true}).catch(()=>{});
}
function stopListening(){unsubs.forEach(u=>u());unsubs=[]}
function leaveRoom(){
 if(code&&uid)F.onDisconnect(F.roomRef(code,'players/'+uid+'/online')).cancel().catch(()=>{});
 stopListening();joined=false;editing=false;me.round=-1;saveRoom();
}
function closed(msg){leaveRoom();code=null;show('s-code');$('code-err').textContent=msg}

/* ---------- 進行 ---------- */
let loading3d=false;
function onState(){
 const st=room.state;
 if(editing)return;
 if(st.phase==='lobby'){renderLobby();show('s-lobby');bgm('menu')}
 else if(st.phase==='playing'){setField(st.field||'town');checkRound();
  let m3=getViewMode()==='3d'&&has3D();
  if(m3&&!window.THREE){if(!loading3d){loading3d=true;load3D().catch(()=>setViewMode('2d')).finally(()=>{loading3d=false;lastPhase=null;onState()})}return}
  m3=m3&&!!window.THREE;
  if(play&&play.mode3d!==m3){if(play.fv.dispose)play.fv.dispose();$('s-game').innerHTML='';play=null;lastPhase=null}
  if(lastPhase!=='playing'){bgm('game');show('s-game');if(!play){play=createPlay($('s-game'),{title:'みんなで 増え鬼',mode3d:m3});play.mode3d=m3}play.reset();play.fv.size()}}
 else if(st.phase==='ended'){if(lastPhase==='playing'){bgm(null);if((room.results||{}).reason==='time')sfx('gong')}renderResult();show('s-result')}
 lastPhase=st.phase;
}
const myGame=()=>{const g=room.game[uid];return g&&g.round===room.state.round?g:null};
function checkRound(){
 const st=room.state,g=myGame();
 if(st.phase!=='playing'||!g||me.round===st.round)return;
 me.round=st.round;me.x=g.sx;me.y=g.sy;me.wn=g.warp?g.warp.n:0;disp.clear();sendPos(true);
}
let lastSend=0,sx=null,sy=null;
function sendPos(force){
 if(!joined||me.round<0)return;const t=performance.now(),x=Math.round(me.x),y=Math.round(me.y),ch=x!==sx||y!==sy;
 if(!force&&(t-lastSend<GM.SEND_MS||(!ch&&t-lastSend<2000)))return;
 lastSend=t;sx=x;sy=y;F.set(F.roomRef(code,'pos/'+uid),{x,y,r:me.round}).catch(()=>{});
}

/* ---------- 毎フレーム ---------- */
let lastT=performance.now();
function frame(t){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,Math.max(0,(t-lastT)/1000));lastT=t;
 if($('s-game').hidden||!play)return;
 const st=room.state,now=F.serverNow(),g=myGame(),active=!!g&&me.round===st.round;
 const S={phase:st.phase,round:st.round,startAt:st.startAt||0,endsAt:st.endsAt||0,game:room.game,items:room.items,traps:room.traps};
 if(active){
  if(g.warp&&g.warp.n!==me.wn){me.wn=g.warp.n;play.fv.fx('warp',me.x,me.y);me.x=g.warp.x;me.y=g.warp.y;play.fv.fx('warp',me.x,me.y);sendPos(true)}
  moveMe(me,play.input(),g,S,now,dt);fieldPortal(me);sendPos(false);
 }
 const k=1-Math.exp(-dt*12),ents=[];
 for(const [id,gg] of Object.entries(room.game)){
  if(gg.round!==st.round)continue;const p=room.players[id]||{};
  const info={a:p.a||ME0,eq:p.eq||{},name:p.name||'？'};
  if(id===uid&&active){ents.push({id,x:me.x,y:me.y,kind:'av',info});continue}
  const ps=room.pos[id],tx=ps&&ps.r===st.round?ps.x:gg.sx,ty=ps&&ps.r===st.round?ps.y:gg.sy;
  let d=disp.get(id);if(!d){d={x:tx,y:ty};disp.set(id,d)}
  if(Math.hypot(tx-d.x,ty-d.y)>250){d.x=tx;d.y=ty}else{d.x+=(tx-d.x)*k;d.y+=(ty-d.y)*k}
  ents.push({id,x:d.x,y:d.y,kind:'av',info});
 }
 play.render({now,S,meId:uid,ents,dt});
}
requestAnimationFrame(frame);

/* ---------- 5. けっか ---------- */
function renderResult(){
 const r=room.results;if(!r)return;
 const ps=Object.values(r.players||{}),mine=ps.find(p=>p.id===uid),sv=ps.filter(p=>p.role==='survivor');
 const T=$('res-t'),sub=$('res-sub'),fan=shownRes!==room.state.round;shownRes=room.state.round;
 const fmt=ms=>{const s=Math.round((ms||0)/1000);return s>=60?`${Math.floor(s/60)}分${s%60}秒`:`${s}秒`};
 let win=false;
 if(!mine){T.className='res-t';T.textContent='ゲーム おわり！';sub.textContent='つぎの ゲームから いっしょに あそぼう！'}
 else if(mine.role==='survivor'){win=true;T.className='res-t win';T.textContent='🎉 にげきった！ きみの勝ち！';sub.textContent='さいごまで つかまらなかったよ！'}
 else if(r.winner==='oni'){T.className='res-t oni';T.textContent='👹 おにチームの 勝ち！';sub.textContent=mine.role==='oni'?`ぜんいん つかまえた！ きみは ${mine.tags}人 タッチ`:`${fmt(mine.survived)} にげたよ。おにで ${mine.tags}人 タッチ！`}
 else{T.className='res-t lose';T.textContent=mine.role==='oni'?'⏰ 時間切れ！':'😵 つかまっちゃった…';sub.textContent=mine.role==='oni'?`にげきった人が いたよ。きみは ${mine.tags}人 タッチ！`:`${fmt(mine.survived)} にげたよ。${mine.tags?`おにで ${mine.tags}人 タッチ！`:''}`}
 $('res-av').innerHTML=avSVG(chara?chara.a:ME0,{eq:chara?chara.eq:{},mood:win?'fever':mine?'sad':'normal',pose:win?'cheer':undefined});
 $('res-sv-t').textContent=r.reason==='stopped'?'🏃 のこっていた人':'🏆 にげきった人';
 $('res-sv').innerHTML=sv.length?sv.map(p=>cardHTML(p,{me:p.id===uid})).join(''):'<p class="note">だれも いなかった…！</p>';
 $('res-king').innerHTML=awardsHTML(ps);
 if(fan){if(win){rainConf(90);sfx('ssr')}else if(mine)sfx('mis')}
}

/* ---------- 起動 ---------- */
(async()=>{
 if(!F.isConfigured){$('code-err').textContent='Firebase の 設定が まだです（firebase-config.js）';return}
 try{uid=await F.start()}catch(e){$('code-err').textContent='Firebase に つながりません：'+e.message;return}
 F.onConnected(c=>{if(c)goOnline()});
 let saved={};try{saved=JSON.parse(localStorage.getItem(STORE))||{}}catch(e){}
 if(saved.code){
  try{const s=await F.get(F.roomRef(saved.code,'players/'+uid));if(s.exists()){code=saved.code;const v=s.val();if(v.a)chara={a:{...ME0,...v.a},eq:{...EQ0,...(v.eq||{})}};enterRoom();return}}catch(e){}
  if(!codeInput.value)codeInput.value=saved.code;
 }
 codeInput.focus();
})();
