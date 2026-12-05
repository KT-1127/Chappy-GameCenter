/* maker.js ─ アバターづくり（勉強アプリの「キャラづくり」と同じ作り。きせかえも えらべる） */
const CHARA_KEY='fueoni.chara';
const EQ0={fuku:'tee',head:'none',face:'none',fx:'none'};
function loadChara(){try{const d=JSON.parse(localStorage.getItem(CHARA_KEY)||'null');if(d&&d.a)return{a:{...ME0,...d.a,name:cleanName(d.a.name)},eq:{...EQ0,...(d.eq||{})}}}catch(e){}return null}
function saveChara(c){try{localStorage.setItem(CHARA_KEY,JSON.stringify({a:c.a,eq:c.eq}))}catch(e){}}
/** サーバーに送ってもいい形にする（知らない値は消す） */
function cleanChara(c){
 const a={},src=(c&&c.a)||ME0,pick=(k,list)=>list.some(x=>x[0]===src[k])?src[k]:ME0[k],num=(k,lo,hi)=>Math.max(lo,Math.min(hi,+src[k]||ME0[k]));
 a.name=cleanName(src.name)||'ななし';
 for(const k of['shape','hair','eye','brow','nose','mouth','cheek','bottom'])a[k]=pick(k,AV[k]);
 a.skin=Math.floor(num('skin',0,AV.skin.length-1));a.hc=Math.floor(num('hc',0,AV.hc.length-1));a.ec=Math.floor(num('ec',0,AV.ec.length-1));a.fav=Math.floor(num('fav',0,AV.fav.length-1));a.pc=Math.floor(num('pc',0,AV.pc.length-1));
 a.es=+num('es',.75,1.3).toFixed(2);a.ed=+num('ed',.8,1.25).toFixed(2);a.h=+num('h',.85,1.18).toFixed(2);a.w=+num('w',.88,1.2).toFixed(2);
 const e=(c&&c.eq)||{},eq={};for(const k of['fuku','head','face'])eq[k]=ITEMS[k].some(x=>x.id===e[k])?e[k]:EQ0[k];eq.fx='none';
 return{a,eq};
}

const MKT=[['kao','かお'],['kami','かみ'],['me','め'],['mayu','まゆ'],['kuchi','くち・はな'],['karada','からだ'],['iro','すきな色'],['kise','きせかえ'],['name','なまえ']];
let MK=null;
function openMaker(root,init,done,o={}){
 const c=init||{a:{...avRandom(),name:''},eq:{...EQ0}};
 MK={root,a:JSON.parse(JSON.stringify(c.a)),eq:{...EQ0,...c.eq},tab:'kao',done,n:0};
 root.innerHTML=`<div class="mk"><header class="mk-top">${o.back?`<button class="xb" data-a="mkx" aria-label="もどる">${I.x}</button>`:'<span></span>'}<h2>アバターづくり</h2><button class="mk-rnd" data-a="mkrnd">${I.dice}<span>おまかせ</span></button></header>
 <div class="mk-stage"><div class="mk-av" data-a="mkpoke" role="button" aria-label="キャラ">${avSVG(MK.a,{eq:MK.eq})}</div><div class="mk-cp">${chappySVG({mood:'happy'})}</div><p class="mk-say">${o.first?'きみの 分身を つくろう！':'どこを かえる？'}</p></div>
 <div class="mk-tabs" role="tablist">${MKT.map(([k,n])=>`<button class="mk-t${k===MK.tab?' on':''}" role="tab" data-a="mktab" data-t="${k}">${n}</button>`).join('')}</div>
 <div class="mk-body"></div>
 <div class="mk-foot"><button class="pb big" data-a="mkdone">${esc(o.doneLabel||'これで けってい！')}</button></div></div>`;
 root.onclick=mkClick;root.oninput=mkInput;
 mkBody();
 setTimeout(()=>cpMove(root.querySelector('.mk-cp'),'wave'),400);
}
function mkQ(s){return MK.root.querySelector(s)}
function mkBody(){
 const a=MK.a,eq=MK.eq;let h='';
 const opt=(k,list,pv,on)=>`<div class="mk-g">${list.map(([id,n])=>`<button class="mk-o${on(id)?' on':''}" data-a="mkset" data-k="${k}" data-v="${id}"><span class="mk-pv">${pv(id)}</span><b>${n}</b></button>`).join('')}</div>`;
 const A=(k,list,pv)=>opt(k,list,pv,id=>a[k]===id);
 const pal=(k,cols)=>`<div class="mk-pal">${cols.map((c,i)=>`<button class="mk-c${a[k]===i?' on':''}" data-a="mkset" data-k="${k}" data-v="${i}" data-n="1" style="--c:${c}" aria-label="${i+1}ばんめの色"></button>`).join('')}</div>`;
 const sl=(k,lab,min,max,l,r)=>`<label class="mk-sl"><span>${lab}</span><small>${l}</small><input type="range" min="${min}" max="${max}" step="0.01" value="${a[k]}" data-k="${k}"><small>${r}</small></label>`;
 const P=(o,crop)=>avSVG({...a,...o},{crop:crop||'head',eq:{}});
 const E=(cat)=>opt('eq.'+cat,ITEMS[cat].map(x=>[x.id,x.n]),id=>avSVG(a,{eq:{...eq,[cat]:id},crop:cat==='fuku'?undefined:'head',noShadow:true}),id=>eq[cat]===id);
 switch(MK.tab){
  case 'kao':h=`<h4>りんかく</h4>${A('shape',AV.shape,v=>P({shape:v}))}<h4>はだの色</h4>${pal('skin',AV.skin)}`;break;
  case 'kami':h=`<h4>かみがた</h4>${A('hair',AV.hair,v=>P({hair:v}))}<h4>かみの色</h4>${pal('hc',AV.hc)}`;break;
  case 'me':h=`<h4>め</h4>${A('eye',AV.eye,v=>P({eye:v},'eyes'))}<h4>めの色</h4>${pal('ec',AV.ec)}<h4>ちょうせい</h4>${sl('es','大きさ',.75,1.3,'小','大')}${sl('ed','はなれぐあい',.8,1.25,'近い','遠い')}`;break;
  case 'mayu':h=`<h4>まゆ</h4>${A('brow',AV.brow,v=>P({brow:v},'eyes'))}`;break;
  case 'kuchi':h=`<h4>くち</h4>${A('mouth',AV.mouth,v=>P({mouth:v},'mouth'))}<h4>はな</h4>${A('nose',AV.nose,v=>P({nose:v},'mouth'))}<h4>ほっぺ</h4>${A('cheek',AV.cheek,v=>P({cheek:v}))}`;break;
  case 'karada':h=`<h4>からだ</h4>${sl('h','身長',.85,1.18,'ひくい','たかい')}${sl('w','体型',.88,1.2,'ほっそり','がっしり')}<h4>した</h4>${A('bottom',AV.bottom,v=>avSVG({...a,bottom:v},{eq,noShadow:true}))}<h4>ズボン・スカートの色</h4>${pal('pc',AV.pc)}`;break;
  case 'iro':h=`<h4>すきな色</h4><p class="mk-note">Tシャツや パーカーの色になるよ</p>${pal('fav',AV.fav)}`;break;
  case 'kise':h=`<h4>ふく</h4>${E('fuku')}<h4>あたま</h4>${E('head')}<h4>かお</h4>${E('face')}`;break;
  case 'name':h=`<h4>なまえ（8文字まで）</h4><input class="mk-in" maxlength="8" value="${esc(cleanName(a.name))}" placeholder="ニックネーム" autocomplete="off" enterkeyhint="done" data-k="name"><p class="mk-note">本名じゃなくて、ニックネームが おすすめ</p>`;break;
 }
 mkQ('.mk-body').innerHTML=h;
}
function mkPrev(react){
 const el=mkQ('.mk-av');el.innerHTML=avSVG(MK.a,{eq:MK.eq,mood:react?'happy':'normal'});
 if(!react)return;el.classList.remove('jump');void el.offsetWidth;el.classList.add('jump');MK.n++;
 if(MK.n%3===1){cpMove(mkQ('.mk-cp'),'hop');const s=mkQ('.mk-say');s.textContent=rnd(CP_MAKER)}
 clearTimeout(MK.t);MK.t=setTimeout(()=>{if(MK)mkQ('.mk-av').innerHTML=avSVG(MK.a,{eq:MK.eq})},900);
}
function mkClick(e){
 const b=e.target.closest('[data-a]');if(!b||!MK)return;const A=b.dataset.a;ac();
 if(A==='mktab'){MK.tab=b.dataset.t;MK.root.querySelectorAll('.mk-t').forEach(x=>x.classList.toggle('on',x.dataset.t===MK.tab));mkBody();mkQ('.mk-body').scrollTop=0;sfx('tap');if(MK.tab==='name')setTimeout(()=>{const i=mkQ('.mk-in');if(i)i.focus()},60)}
 else if(A==='mkset'){const k=b.dataset.k,v=b.dataset.n?+b.dataset.v:b.dataset.v;if(k.startsWith('eq.'))MK.eq[k.slice(3)]=v;else MK.a[k]=v;mkBody();mkPrev(true);sfx('pop',2+(MK.n%5))}
 else if(A==='mkrnd'){MK.a={...avRandom(),name:MK.a.name};mkBody();mkPrev(true);sfx('equip');cpMove(mkQ('.mk-cp'),'spin')}
 else if(A==='mkpoke'){mkPrev(true);voice(MK.a,rnd(['やっほー！','にげるぞ〜','つかまらないよ！','よろしくね！']))}
 else if(A==='mkx'){const d=MK.done;MK=null;d(null)}
 else if(A==='mkdone'){
  const n=cleanName(MK.a.name);
  if(!n){MK.tab='name';MK.root.querySelectorAll('.mk-t').forEach(x=>x.classList.toggle('on',x.dataset.t==='name'));mkBody();const s=mkQ('.mk-say');s.textContent='なまえを 入れてね！';cpMove(mkQ('.mk-cp'),'jump');setTimeout(()=>{const i=mkQ('.mk-in');if(i)i.focus()},60);return}
  MK.a.name=n;const c=cleanChara({a:MK.a,eq:MK.eq});saveChara(c);sfx('ssr');const d=MK.done;MK=null;d(c);
 }
}
function mkInput(e){
 const t=e.target;if(!MK||!t.dataset.k)return;
 if(t.dataset.k==='name'){MK.a.name=t.value;return}
 MK.a[t.dataset.k]=+t.value;mkPrev(false);
}
