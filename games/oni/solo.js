/* solo.js ─ ひとりで あそぶ（おには チャッピー。まちの友だち NPC と いっしょに にげる） */
fxInit();
let chara=loadChara();
/* レベル：t＝時間(秒) cp＝さいしょの数 sp＝速さ from＝ふえはじめ(時間のなん割すぎたら) i0→i1＝ふえる間隔(秒。のこり時間が へるほど みじかく) max＝さいだい */
const LEVELS=[
 {n:'はじめて',t:60,cp:1,sp:196,from:.65,i0:20,i1:20,max:2},
 {n:'ふつう',t:75,cp:1,sp:206,from:.45,i0:14,i1:7,max:4},
 {n:'むずかしい',t:90,cp:2,sp:214,from:.3,i0:12,i1:4,max:7},
 {n:'げきむず',t:90,cp:2,sp:222,from:.15,i0:10,i1:2.5,max:10},
 {n:'チャッピー\n地獄',t:120,cp:3,sp:228,from:0,i0:9,i1:1.6,max:14}
];
const SAVE_KEY='fueoni.solo';
const save=(()=>{try{return JSON.parse(localStorage.getItem(SAVE_KEY))||{}}catch(e){return{}}})();save.clear=save.clear||{};save.lv=save.lv||1;save.field=save.field||'town';
const opt={lv:save.lv,field:save.field};
const EXTRA_NAMES=['ユウ','ミオ','タク','ナナ','ケン','リコ','ハル','モモ','ソラ','ルイ'];
const cpRule=L=>{const m=(FIELDS.find(f=>f.id===opt.field)||FIELDS[0]).cpMul;return{cp:Math.max(1,Math.round(L.cp*m)),max:Math.round(L.max*m)}};
let cpSerial=0,nextAdd=0;
let play=null,S=null,H=null,ents=[],raf=0,last=0,over=false;

function show(id){['s-make','s-menu','s-game','s-result'].forEach(s=>$(s).hidden=s!==id)}
function cardHTML(p,o={}){return `<div class="w${o.me?' me':''}">${p.cp?chappySVG({skin:'cp_oni',noShadow:true}):avSVG(p.a||ME0,{eq:p.eq||{},crop:'bust'})}<b>${esc(p.name)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}</div>`}

/* ---------- メニュー ---------- */
function selField(){
 const el=$('sel-field');
 el.innerHTML=FIELDS.map(f=>`<button data-v="${f.id}" class="${opt.field===f.id?'on':''}"><b>${f.n}</b><span>${f.size}</span><small>${f.d}</small></button>`).join('');
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;opt.field=save.field=b.dataset.v;localStorage.setItem(SAVE_KEY,JSON.stringify(save));sfx('tap');selField();selLv()};
}
function lvInfo(L){
 const add=cpRule(L).max>cpRule(L).cp?(L.from===0?'さいしょから どんどん ふえる！':L.from<.4?'とちゅうから どんどん ふえる！':'さいごに ふえる！'):'';
 const C=cpRule(L);return `⏱ ${L.t}秒 ／ チャッピー ${C.cp}ひき → さいだい ${C.max}ひき<br>${add}${L.i1<4?' のこり時間が へるほど ガンガン ふえるよ！':''}`;
}
function selLv(){
 const el=$('sel-lv');
 el.innerHTML=LEVELS.map((L,i)=>`<button data-v="${i+1}" class="${opt.lv===i+1?'on':''}"><b>Lv.${i+1}</b><span>${L.n}</span><i>${save.clear[i+1]?'★':''}</i></button>`).join('');
 $('lv-info').innerHTML=lvInfo(LEVELS[opt.lv-1]);
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;opt.lv=+b.dataset.v;save.lv=opt.lv;localStorage.setItem(SAVE_KEY,JSON.stringify(save));sfx('tap');selLv()};
}
function openMenu(){
 $('menu-av').innerHTML=avSVG(chara.a,{eq:chara.eq,pose:'wave',mood:'happy'});
 $('menu-name').textContent=chara.a.name;
 selField();selLv();
 $('item-list').innerHTML=Object.entries(ITEM_DEF).map(([k,d])=>`<div>${itemSVG(k)}<span><b>${d.n}</b><small>${d.d}</small></span></div>`).join('');
 show('s-menu');bgm('menu');
}
function openMk(first){show('s-make');openMaker($('s-make'),chara,c=>{if(c)chara=c;openMenu()},{first,back:!first})}
$('edit-btn').onclick=()=>{ac();openMk(false)};
$('start-btn').onclick=()=>{ac();startGame()};
$('again-btn').onclick=()=>{ac();startGame()};
$('next-btn').onclick=()=>{ac();opt.lv=Math.min(LEVELS.length,opt.lv+1);save.lv=opt.lv;localStorage.setItem(SAVE_KEY,JSON.stringify(save));startGame()};
$('menu-btn').onclick=()=>{ac();openMenu()};

/* ---------- ゲーム ---------- */
function infoOf(id){const e=ents.find(x=>x.id===id);if(!e)return null;return e.kind==='cp'?{name:e.info.name,cp:1}:{name:e.info.name,a:e.info.a,eq:e.info.eq}}
let starting=false;
async function startGame(){
 if(starting)return;starting=true;
 let m3=getViewMode()==='3d'&&has3D();
 if(m3){try{await load3D()}catch(e){m3=false;uiAlert('3Dを 読みこめませんでした。かんたんな 表示で あそびます',{icon:'⚠️'})}}
 starting=false;
 if(play&&play.mode3d!==m3){if(play.fv.dispose)play.fv.dispose();cancelAnimationFrame(raf);$('s-game').innerHTML='';play=null}
 show('s-game');
 if(!play){play=createPlay($('s-game'),{mode3d:m3,title:'ひとりで 増え鬼',quit:async()=>{if(over||paused)return;pauseGame();const ok=await uiConfirm('ゲームを やめる？',{icon:'⏸️',title:'いったん ストップ',ok:'やめる',cancel:'つづける',danger:true});if(ok){over=true;paused=0;cancelAnimationFrame(raf);openMenu()}else resumeGame()}});play.mode3d=m3}
 play.reset();over=false;bgm('game');
 setField(opt.field);
 const L=LEVELS[opt.lv-1],cpN=cpRule(L).cp;cpSerial=cpN;
 ents=[{id:'me',kind:'av',info:{a:chara.a,eq:chara.eq,name:chara.a.name},me:true}];
 NPCS.forEach((d,i)=>ents.push({id:'n'+i,kind:'av',info:{a:{...ME0,...d.a},eq:{...EQ0,...d.eq,fx:'none'},name:d.n},base:165+Math.random()*35}));
 for(let i=NPCS.length;i<FIELD.npc;i++){const nm=EXTRA_NAMES[(i-NPCS.length)%EXTRA_NAMES.length];ents.push({id:'n'+i,kind:'av',info:{a:avRandom(nm),eq:{...EQ0,fx:'none'},name:nm},base:165+Math.random()*35})}
 for(let i=0;i<cpN;i++)ents.push(newCp(i,L));
 ents.forEach(aiInit);
 const now=Date.now(),startAt=now+GM.CD;
 nextAdd=startAt+(L.t*L.from+(L.from?0:L.i0))*1000;
 S={phase:'playing',round:1,startAt,endsAt:startAt+L.t*1000,items:{},traps:{},
  game:newRoundGame(ents.map(e=>e.id),ents.filter(e=>e.cp).map(e=>e.id),1,startAt)};
 ents.forEach(e=>{const g=S.game[e.id];e.x=g.sx;e.y=g.sy});
 let n=0;H={key:()=>'k'+(++n)};
 play.msg(cpN>1?`おには チャッピー${cpN}ひき！ にげろ〜！`:'おには チャッピー！ にげろ〜！','oni');
 sfx('door');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}

/* 一時停止：とめていた 時間だけ、ゲームの 時こくを すべて うしろへ ずらす */
let paused=0;
function pauseGame(){if(!paused)paused=Date.now()}
function resumeGame(){if(!paused)return;const d=Date.now()-paused;paused=0;const sh=o=>{for(const k in o){const v=o[k];if(typeof v==='number'&&v>1e12)o[k]=v+d;else if(v&&typeof v==='object')sh(v)}};sh(S);nextAdd+=d;last=performance.now()}
function aiInit(e){Object.assign(e,{path:[],rp:0,ai:Math.random(),mode:'',tx:null,tg:null,see:false,stk:0,sp:e.base||GM.RUN,wn:0})}
function newCp(i,L){return{id:'cp'+i,kind:'cp',info:{skin:'cp_oni',name:i?`チャッピー${i+1}`:'チャッピー'},base:L.sp,cp:true}}
/** チャッピーが ふえる（のこり時間が へるほど 間隔が みじかく なる） */
function addChappy(now){
 const L=LEVELS[opt.lv-1],cps=ents.filter(e=>e.cp).length,MX=cpRule(L).max;
 const left=Math.max(0,S.endsAt-now),span=L.t*(1-L.from)*1000||1;
 nextAdd=now+(L.i1+(L.i0-L.i1)*Math.min(1,left/span))*1000;
 if(cps>=MX||left<2500)return;
 const runners=ents.filter(e=>!S.game[e.id].oni),p=landSpot(runners,360);
 const e=newCp(cpSerial++,L);aiInit(e);e.x=p.x;e.y=p.y;ents.push(e);
 S.game[e.id]={round:1,oni:true,init:true,tags:0,caughtAt:0,by:'',freeze:now+1200,life:0,inv:0,ghost:0,dash:0,slow:0,sx:p.x,sy:p.y};
 play.render({now,S,meId:'me',ents,dt:0});play.fv.fx('warp',p.x,p.y);
 const o=play.fv.movers.get(e.id);if(o)cpMove(o.el,'hop');
 sfx('spawn');play.msg(`チャッピーが ふえた！（${cps+1}ひき）`,'oni');play.feed(`🤖 ${e.info.name} が あらわれた！`);
}
function loop(t){
 raf=requestAnimationFrame(loop);
 const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;if(over||paused)return;
 const now=Date.now(),G=S.game,me=ents[0];
 // ワープ
 for(const e of ents){const g=G[e.id];if(g.warp&&g.warp.n!==e.wn){e.wn=g.warp.n;play.fv.fx('warp',e.x,e.y);e.x=g.warp.x;e.y=g.warp.y;e.path=[];e.tx=null;play.fv.fx('warp',e.x,e.y)}}
 // じぶん
 moveMe(me,play.input(),G.me,S,now,dt);
 const active=now>=S.startAt;
 if(active&&now>=nextAdd)addChappy(now);
 // AI
 const onis=ents.filter(e=>G[e.id].oni&&now>=(G[e.id].freeze||0));
 const runners=ents.filter(e=>!G[e.id].oni&&!(now<(G[e.id].ghost||0)));
 const items=Object.values(S.items);
 for(const e of ents){
  if(e.me)continue;const g=G[e.id];
  if(!active||now<(g.freeze||0))continue;
  const base=g.oni&&!e.cp?Math.max(e.base,196):e.base;e.sp=base*spK(g,now);
  if(g.oni)aiOni(e,dt,runners,'me');else aiRunner(e,dt,onis,items);
 }
 for(const e of ents)if(fieldPortal(e)&&!e.me){e.path=[];e.rp=0;if(e.mode==='flee'){e.tx=null;e.ai=0}} // かいだん
 // しんぱん
 const r=referee(S,id=>ents.find(e=>e.id===id),id=>(ents.find(e=>e.id===id)||{info:{}}).info.name,now,H);
 for(const ev of r.ev){
  play.event(ev,'me');
  if(ev.k==='tag'){const o=play.fv.movers.get(ev.by);if(o&&o.kind==='cp')cpMove(o.el,'hop')}
 }
 play.render({now,S,meId:'me',ents,dt});
 if(r.end)finish(r.end);
}

function finish(reason){
 over=true;cancelAnimationFrame(raf);
 const res=makeResults(S,reason,infoOf),mine=res.players.find(p=>p.id==='me'),sv=res.players.filter(p=>p.role==='survivor');
 const T=$('res-t'),sub=$('res-sub');
 let win=false;
 const L=LEVELS[opt.lv-1];
 if(mine.role==='survivor'){win=true;if(window.CGCBridge)CGCBridge.report({board:'main',boardName:'クリアしたレベル',score:opt.lv});const first=!save.clear[opt.lv];save.clear[opt.lv]=1;if(opt.lv<LEVELS.length&&first)save.lv=opt.lv+1;localStorage.setItem(SAVE_KEY,JSON.stringify(save));
  T.className='res-t win';T.textContent=`🎉 Lv.${opt.lv} クリア！`;sub.textContent=`さいごまで チャッピーに つかまらなかった！${opt.lv<LEVELS.length?` つぎは Lv.${opt.lv+1}「${LEVELS[opt.lv].n.replace(/\s/g,'')}」に ちょうせん！`:' チャッピー地獄を クリア！ すごすぎる！'}`}
 else if(res.winner==='oni'){T.className='res-t oni';T.textContent='👹 ぜんいん つかまった！';sub.textContent=`${fmtSec(mine.survived)} にげたよ。おにで ${mine.tags}人 タッチした！`}
 else{T.className='res-t lose';T.textContent='😵 つかまっちゃった…';sub.textContent=`${fmtSec(mine.survived)} にげたよ。${mine.tags?`おにで ${mine.tags}人 タッチ！`:'つぎは にげきろう！'}`}
 $('res-av').innerHTML=avSVG(chara.a,{eq:chara.eq,mood:win?'fever':'sad',pose:win?'cheer':undefined});
 $('res-sv-t').textContent=reason==='time'?'🏆 にげきった人':'にげきった人';
 $('res-sv').innerHTML=sv.length?sv.map(p=>cardHTML(p,{me:p.id==='me'})).join(''):'<p class="note">だれも いなかった…！</p>';
 const cpTot=ents.filter(e=>e.cp).length;if(cpTot>cpRule(L).cp)sub.textContent+=`（チャッピーは ${cpTot}ひきまで ふえた）`;
 $('res-king').innerHTML=awardsHTML(res.players);
 $('next-btn').hidden=!(win&&opt.lv<LEVELS.length);
 show('s-result');
 bgm(null);if(reason==='time')sfx('gong');
 setTimeout(()=>{if(win){rainConf(90);sfx('ssr')}else sfx('mis')},reason==='time'?700:0);
}
const fmtSec=ms=>{const s=Math.round(ms/1000);return s>=60?`${Math.floor(s/60)}分${s%60}秒`:`${s}秒`};

if(chara)openMenu();else openMk(true);
