/* data.js ─ キャラのパーツ・アイテム・まちのデータ（勉強アプリ data.js から、おにごっこで使うものだけ） */
const st={sound:true};
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- きせかえアイテム（見た目だけ。りんごガチャで出る） ---------- */
const ITEMS={
 fuku:[{id:'tee',n:'Tシャツ',r:'N'},{id:'parka',n:'パーカー',r:'N'},{id:'seifuku',n:'ブレザー',r:'N'},{id:'jersey',n:'ジャージ',r:'R'},{id:'border',n:'ボーダー',r:'R'},{id:'overall',n:'オーバーオール',r:'R'},{id:'yukata',n:'ゆかた',r:'SR'},{id:'hero',n:'ヒーロースーツ',r:'SR'},{id:'dress',n:'プリンセスドレス',r:'SR'},{id:'astro',n:'うちゅう服',r:'SSR'}],
 head:[{id:'none',n:'なし',r:'N'},{id:'ribbon',n:'リボン',r:'N'},{id:'cap',n:'キャップ',r:'N'},{id:'hachimaki',n:'必勝はちまき',r:'R'},{id:'beret',n:'ベレー帽',r:'R'},{id:'neko',n:'ねこみみ',r:'SR'},{id:'usagi',n:'うさみみ',r:'SR'},{id:'flower',n:'花かんむり',r:'SR'},{id:'crown',n:'王冠',r:'SR'},{id:'halo',n:'天使のわっか',r:'SSR'}],
 face:[{id:'none',n:'なし',r:'N'},{id:'megane',n:'まるメガネ',r:'N'},{id:'sun',n:'サングラス',r:'R'},{id:'hige',n:'ちょびひげ',r:'R'},{id:'star',n:'スターめがね',r:'SR'}],
 fx:[{id:'none',n:'なし',r:'N'},{id:'kira',n:'キラキラ',r:'R'},{id:'onpu',n:'おんぷ',r:'R'},{id:'heart',n:'ハート',r:'SR'}],
 bg:[{id:'kissa',n:'きっさてん',r:'N'},{id:'class',n:'きょうしつ',r:'R'},{id:'matsuri',n:'なつまつり',r:'R'},{id:'yozora',n:'よぞら',r:'SR'},{id:'uchu',n:'うちゅう',r:'SSR'}],
 cp:[{id:'cp_none',n:'なし',r:'N'},{id:'cp_glasses',n:'メガネ',r:'N'},{id:'cp_ribbon',n:'リボン',r:'N'},{id:'cp_sprout',n:'ふたば',r:'R'},{id:'cp_scarf',n:'マフラー',r:'R'},{id:'cp_headphones',n:'ヘッドホン',r:'SR'},{id:'cp_crown',n:'王冠',r:'SSR'}]
};
/* ---------- キャラづくりのパーツ（トモダチコレクションみたいに組み合わせる） ---------- */
const AV={
 skin:['#FFE6D4','#FFD7B9','#F3C29B','#DDA27A','#B9794F','#86532F'],
 hc:['#2B2540','#4A3426','#8A5A34','#E0B04A','#F08A3C','#F27BA8','#5C7CF0','#3DBE8B','#CFCADB','#9B6BFF'],
 ec:['#2B2540','#6B4428','#2F86E0','#25A866','#8E6BFF','#E0457B'],
 fav:['#FF5C8A','#FF9466','#FFD23F','#9BE15D','#2CCB6C','#2FB0FF','#7FDBFF','#8E6BFF','#FF8FB1','#FFFFFF','#8A8FA8','#3A3355'],
 pc:['#3A4A7A','#2B2540','#7A5A44','#8FB0D8','#F27BA8','#2CA46C','#A9A9BC','#F5F0E6'],
 shape:[['round','まる'],['oval','たまご'],['wide','よこなが'],['square','しかく'],['sharp','シュッ']],
 hair:[['short','ショート'],['bob','ボブ'],['long','ロング'],['twin','ツイン'],['pony','ポニー'],['spiky','ツンツン'],['bun','おだんご'],['center','センター分け'],['afro','もこもこ'],['bozu','ぼうず'],['sports','スポーツがり'],['side','よこわけ'],['mash','マッシュ'],['up','アップバング'],['messy','くせっ毛']],
 eye:[['dot','つぶら'],['big','キラキラ'],['maru','まんまる'],['tare','たれ目'],['tsuri','つり目'],['sharp','きりっ'],['sleepy','ねむそう'],['line','ほそ目']],
 brow:[['normal','ふつう'],['thick','ふとめ'],['thin','ほそめ'],['up','きりっ'],['down','こまり'],['none','なし']],
 nose:[['none','なし'],['dot','ちょん'],['line','すっ'],['round','まる']],
 mouth:[['smile','にっこり'],['open','わらう'],['cat','ねこ口'],['teeth','にかっ'],['line','むっ'],['o','おっ'],['tehe','てへ']],
 cheek:[['none','なし'],['pink','ピンク'],['red','まっか'],['freckle','そばかす']],
 bottom:[['pants','ズボン'],['shorts','半ズボン'],['skirt','スカート']]
};
const ME0={name:'ユウ',shape:'round',skin:1,hair:'short',hc:1,eye:'dot',ec:0,brow:'normal',nose:'dot',mouth:'smile',cheek:'pink',es:1,ed:1,h:1,w:1,bottom:'pants',pc:0,fav:5,vp:0,vs:1};
const CP_MAKER=['いいね！','にあってる！','かわいい〜','かっこいい！','それ好き！','センスある〜','おお〜！'];
/* クラスの友だち（まちを歩いている。キャラもそれぞれ自分でつくった設定） */
const NPCS=[
 {n:'ミナト',xp:1840,type:2,fr:2,a:{shape:'oval',skin:1,hair:'spiky',hc:0,eye:'tsuri',ec:2,brow:'up',nose:'line',mouth:'teeth',cheek:'none',es:1,ed:1,h:1.12,w:1,bottom:'pants',pc:1,fav:5,vp:-.15,vs:1.25},eq:{fuku:'jersey',head:'crown',face:'sun',fx:'none'}},
 {n:'さくら',xp:1610,type:1,fr:3,a:{shape:'round',skin:0,hair:'long',hc:5,eye:'big',ec:5,brow:'thin',nose:'dot',mouth:'open',cheek:'pink',es:1.1,ed:1,h:.96,w:.95,bottom:'skirt',pc:4,fav:8,vp:.5,vs:1},eq:{fuku:'yukata',head:'flower',face:'none',fx:'none'}},
 {n:'レン',xp:1260,type:0,fr:1,a:{shape:'square',skin:2,hair:'center',hc:1,eye:'dot',ec:0,brow:'normal',nose:'line',mouth:'smile',cheek:'none',es:.95,ed:1,h:1.05,w:1,bottom:'pants',pc:0,fav:7,vp:-.35,vs:.9},eq:{fuku:'seifuku',head:'beret',face:'megane',fx:'none'}},
 {n:'ハル',xp:1090,type:3,fr:2,a:{shape:'round',skin:1,hair:'bob',hc:3,eye:'maru',ec:3,brow:'down',nose:'none',mouth:'cat',cheek:'pink',es:1.05,ed:1.1,h:.9,w:1.06,bottom:'shorts',pc:2,fav:3,vp:.3,vs:.8},eq:{fuku:'parka',head:'neko',face:'none',fx:'none'}},
 {n:'ユイ',xp:980,type:1,fr:1,a:{shape:'sharp',skin:0,hair:'twin',hc:9,eye:'big',ec:4,brow:'thin',nose:'dot',mouth:'tehe',cheek:'red',es:1.15,ed:1,h:.94,w:.95,bottom:'skirt',pc:4,fav:8,vp:.65,vs:1.15},eq:{fuku:'dress',head:'ribbon',face:'none',fx:'kira'}},
 {n:'ソウタ',xp:860,type:2,fr:1,a:{shape:'wide',skin:3,hair:'bozu',hc:0,eye:'line',ec:0,brow:'thick',nose:'round',mouth:'open',cheek:'freckle',es:1,ed:1.05,h:1.02,w:1.15,bottom:'shorts',pc:0,fav:1,vp:-.5,vs:1.1},eq:{fuku:'border',head:'hachimaki',face:'none',fx:'none'}},
 {n:'アオイ',xp:720,type:0,fr:2,a:{shape:'oval',skin:2,hair:'pony',hc:2,eye:'sleepy',ec:1,brow:'normal',nose:'line',mouth:'smile',cheek:'pink',es:1,ed:.95,h:1,w:.96,bottom:'pants',pc:3,fav:4,vp:.2,vs:.85},eq:{fuku:'overall',head:'none',face:'megane',fx:'none'}},
 {n:'カイ',xp:540,type:3,fr:1,a:{shape:'square',skin:4,hair:'afro',hc:4,eye:'sharp',ec:0,brow:'up',nose:'round',mouth:'teeth',cheek:'none',es:.95,ed:1.05,h:1.08,w:1.04,bottom:'pants',pc:1,fav:0,vp:-.2,vs:1.3},eq:{fuku:'hero',head:'cap',face:'hige',fx:'none'}}
];
/* まなびタウンの場所。x,y＝建物の足もと、dx,dy＝入口、node＝道の分かれ目 */
let PLACES=[
 {id:'school',n:'まなびがっこう',x:1000,y:510,dx:1000,dy:562,node:'AC',fw:300,fd:92,c:'#2FB0FF',v:'はいる'},
 {id:'boutique',n:'きせかえブティック',x:560,y:520,dx:560,dy:562,node:'AW',fw:196,fd:82,c:'#FF8FB1',v:'はいる'},
 {id:'gacha',n:'りんごガチャ屋',x:1440,y:520,dx:1440,dy:562,node:'AE',fw:206,fd:84,c:'#FF3B6B',v:'はいる'},
 {id:'museum',n:'シール美術館',x:330,y:920,dx:330,dy:962,node:'B0',fw:226,fd:82,c:'#8E6BFF',v:'はいる'},
 {id:'house',n:'マイハウス',x:780,y:920,dx:780,dy:962,node:'BH',fw:170,fd:72,c:'#FF9466',v:'かえる'},
 {id:'stage',n:'ほしぞらステージ',x:1220,y:920,dx:1220,dy:962,node:'BS',fw:236,fd:66,c:'#FFB020',v:'みる'},
 {id:'pool',n:'バブルプール',x:1680,y:860,dx:1680,dy:962,node:'BP',c:'#2FB0FF',v:'あそぶ',r:190,cx:1680,cy:860},
 {id:'tree',n:'りんごの木',x:340,y:1300,dx:340,dy:1342,node:'C0',fw:48,fd:26,c:'#2CCB6C',v:'しらべる',r:150,cx:340,cy:1300},
 {id:'box',n:'わすれもの交番',x:780,y:1300,dx:780,dy:1342,node:'CX',fw:150,fd:64,c:'#FF9466',v:'はいる'},
 {id:'tower',n:'ランキングタワー',x:1220,y:1300,dx:1220,dy:1342,node:'CT',fw:124,fd:60,c:'#FFB020',v:'はいる'},
 {id:'fountain',n:'おみくじの噴水',x:1000,y:760,dx:1000,dy:880,node:'PB',c:'#7FDBFF',v:'しらべる',r:170,cx:1000,cy:760}
];
let PL=Object.fromEntries(PLACES.map(p=>[p.id,p]));

/* ---------- モーダル（ブラウザの ポップアップの かわり） ----------
   uiConfirm(本文,{title,ok,cancel,danger,icon}) → Promise<true/false>
   uiAlert(本文,{title,ok,icon}) → Promise */
function uiModal(o){return new Promise(res=>{
 const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const d=document.createElement('div');d.className='ui-modal';
 d.innerHTML=`<div class="um-box" role="dialog" aria-modal="true">${o.icon?`<div class="um-ic">${o.icon}</div>`:''}${o.title?`<h3>${E(o.title)}</h3>`:''}<p>${E(o.msg)}</p><div class="um-bt">${o.cancel!==false?`<button type="button" class="um-no">${E(o.cancel||'キャンセル')}</button>`:''}<button type="button" class="um-ok${o.danger?' dng':''}">${E(o.ok||'OK')}</button></div></div>`;
 let done=false;const end=v=>{if(done)return;done=true;removeEventListener('keydown',key,true);d.classList.add('out');setTimeout(()=>d.remove(),160);res(v)};
 const key=e=>{e.stopPropagation();if(e.key==='Escape'&&o.cancel!==false){e.preventDefault();end(false)}else if(e.key==='Enter'&&!o.danger){e.preventDefault();end(true)}};
 d.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===d&&o.cancel!==false)end(false)});
 d.querySelector('.um-ok').onclick=()=>{if(typeof sfx==='function')sfx('tap');end(true)};const n=d.querySelector('.um-no');if(n)n.onclick=()=>{if(typeof sfx==='function')sfx('tap');end(false)};
 addEventListener('keydown',key,true);document.body.appendChild(d);(o.danger&&d.querySelector('.um-no')||d.querySelector('.um-ok')).focus();
})}
const uiConfirm=(msg,o={})=>uiModal({...o,msg});
const uiAlert=(msg,o={})=>uiModal({ok:'OK',...o,msg,cancel:false});
