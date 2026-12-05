/* chappy.js ─ ナビのチャッピー
   まなびコンパス（compass/src/components/chappy）のチャッピーを、HTMLの文字列でつくれるように移したもの。
   体はパーツ画像（assets/chappy/*.webp）を元の絵の座標のまま SVG で重ね、目と口は SVG で描くので表情を変えられる。
   うごきは style.css の「チャッピー」の部分。
     chappySVG({mood,skin,cls})  … SVG の文字列（mood: normal/happy/sleep/think/sad/shock/star/love/wink）
     cpMood(el,mood)             … 表情だけ変える（画像は作り直さない）
     cpMove(el,move)             … 1回だけの動き（jump/wave/ears/nod/oops/spin/dance/hop） */
const CP_IMG='assets/chappy/';
const CP_PARTS={tail:[566,298,377,572],apple:[759,86,198,249],body:[212,595,437,378],patch:[499,623,119,253],armR:[557,622,127,241],earL:[164,57,218,251],earR:[558,60,175,250],head:[141,179,619,462]};
const CP_EYES=[{cx:296.2,cy:409.5,rx:27,ry:46.6,rot:3.6,hx:288.5,hy:384,hrx:7.5,hry:10},{cx:544.5,cy:417.1,rx:28,ry:46,rot:3.1,hx:536,hy:391,hrx:6.2,hry:7.8}];
const CP_FACE='#3AB7C2';
const CP_MOUTH='M367,474 C371,494 383,499 393,498 C405,497 412,490 416,484 C421,491 428,499 440,500 C452,500 464,493 469,474';
/* きせかえ（チャッピータイピング／まなびコンパスと同じ絵）。layer: neck＝首まわり / front＝頭の前 */
const CP_SKINS={
 cp_none:{layer:null,svg:''},
 cp_sprout:{layer:'front',svg:'<path d="M452,215 C450,180 452,150 455,118" fill="none" stroke="#4A9628" stroke-width="11" stroke-linecap="round"/><ellipse cx="412" cy="112" rx="46" ry="22" transform="rotate(-28 412 112)" fill="#7CC75B" stroke="#4A9628" stroke-width="6"/><ellipse cx="498" cy="104" rx="50" ry="24" transform="rotate(24 498 104)" fill="#8ED46A" stroke="#4A9628" stroke-width="6"/>'},
 cp_glasses:{layer:'front',svg:'<g fill="rgba(255,255,255,.10)" stroke="#F2B63C" stroke-width="12"><rect x="222" y="350" width="148" height="120" rx="42"/><rect x="470" y="357" width="148" height="120" rx="42"/></g><path d="M370,405 Q420,384 470,410" fill="none" stroke="#F2B63C" stroke-width="10" stroke-linecap="round"/>'},
 cp_ribbon:{layer:'front',svg:'<g transform="translate(646,262) rotate(18)"><path d="M0,0 L-74,-44 Q-92,0 -74,44 Z" fill="#FF7A9C" stroke="#E2577D" stroke-width="6" stroke-linejoin="round"/><path d="M0,0 L74,-44 Q92,0 74,44 Z" fill="#FF7A9C" stroke="#E2577D" stroke-width="6" stroke-linejoin="round"/><circle r="22" fill="#E2577D"/></g>'},
 cp_scarf:{layer:'neck',svg:'<path d="M238,604 Q450,690 662,604 L668,664 Q450,748 232,664 Z" fill="#E2432F"/><path d="M300,632 L296,688 M380,654 L378,712 M460,662 L460,722 M540,652 L542,712 M610,630 L614,686" stroke="#fff" stroke-opacity=".55" stroke-width="12"/><path d="M520,672 L596,668 L606,812 L530,806 Z" fill="#C4311F"/><path d="M528,790 L604,796" stroke="#fff" stroke-opacity=".55" stroke-width="10"/>'},
 cp_headphones:{layer:'front',svg:'<path d="M170,430 C150,40 750,40 732,430" fill="none" stroke="#2B3A4A" stroke-width="30" stroke-linecap="round"/><path d="M170,430 C150,40 750,40 732,430" fill="none" stroke="#3AB7C2" stroke-width="9" stroke-linecap="round"/><rect x="116" y="356" width="84" height="156" rx="36" fill="#2B3A4A"/><rect x="131" y="374" width="54" height="120" rx="25" fill="#3AB7C2"/><rect x="702" y="356" width="84" height="156" rx="36" fill="#2B3A4A"/><rect x="717" y="374" width="54" height="120" rx="25" fill="#3AB7C2"/>'},
 cp_crown:{layer:'front',svg:'<g transform="translate(450,214)"><path d="M-86,0 L-86,-62 L-43,-26 L0,-86 L43,-26 L86,-62 L86,0 Z" fill="#F7C548" stroke="#D99A2B" stroke-width="7" stroke-linejoin="round"/><circle cx="-86" cy="-66" r="11" fill="#F7C548" stroke="#D99A2B" stroke-width="5"/><circle cx="0" cy="-90" r="12" fill="#F7C548" stroke="#D99A2B" stroke-width="5"/><circle cx="86" cy="-66" r="11" fill="#F7C548" stroke="#D99A2B" stroke-width="5"/><circle cx="0" cy="-26" r="13" fill="#E2432F"/><circle cx="-48" cy="-14" r="8" fill="#3AB7C2"/><circle cx="48" cy="-14" r="8" fill="#3AB7C2"/></g>'}
};
let CPU=0;
function cpPart(k){const[x,y,w,h]=CP_PARTS[k];return `<image href="${CP_IMG}${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`}
/* 目と口。画面の顔（黒いところ）に光る線で描く */
function cpFace(mood,g){
 const F=CP_FACE,ln=w=>`fill="none" stroke="${F}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
 const normal=e=>`<g transform="rotate(${e.rot} ${e.cx} ${e.cy})"><ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="url(#${g})"/><ellipse cx="${e.hx}" cy="${e.hy}" rx="${e.hrx}" ry="${e.hry}" transform="rotate(-18 ${e.hx} ${e.hy})" fill="#E8FCFD" opacity=".92"/></g>`;
 const arc=e=>`<path d="M${e.cx-25},${e.cy+10} Q${e.cx},${e.cy-40} ${e.cx+25},${e.cy+10}" ${ln(14)}/>`;
 const eye=(e,i)=>{switch(mood){
  case 'happy':return arc(e);
  case 'wink':return i?normal(e):arc(e);
  case 'sleep':return `<path d="M${e.cx-24},${e.cy+2} Q${e.cx},${e.cy+22} ${e.cx+24},${e.cy+2}" ${ln(12)}/>`;
  case 'star':return `<path d="${star5(e.cx,e.cy,40,18)}" fill="#FFE066" stroke="${F}" stroke-width="5" stroke-linejoin="round"/>`;
  case 'love':return `<path d="M${e.cx} ${e.cy+32}C${e.cx-50} ${e.cy+2} ${e.cx-36} ${e.cy-46} ${e.cx} ${e.cy-20}C${e.cx+36} ${e.cy-46} ${e.cx+50} ${e.cy+2} ${e.cx} ${e.cy+32}Z" fill="#FF6B9A"/>`;
  case 'shock':return `<circle cx="${e.cx}" cy="${e.cy}" r="30" ${ln(10)}/><circle cx="${e.cx}" cy="${e.cy+2}" r="9" fill="${F}"/>`;
  case 'sad':return `<ellipse cx="${e.cx}" cy="${e.cy+12}" rx="${e.rx*.9}" ry="${e.ry*.55}" fill="url(#${g})"/><path d="M${e.cx-30},${e.cy-30+(i?-10:10)} L${e.cx+30},${e.cy-30+(i?10:-10)}" ${ln(9)}/>${i?'':`<path d="M${e.cx-4} ${e.cy+40}c-10 16-12 26-2 32c10-6 8-16 2-32z" fill="#8FD8FF"/>`}`;
  default:return normal(e);
 }};
 const mouth=`<path d="${CP_MOUTH}" ${ln(12)}/>`; /* 口は まなびコンパスと同じ形（表情は目で出す） */
 const zz=mood==='sleep'?`<text x="640" y="250" font-family="Lilita One,sans-serif" font-size="90" fill="${F}">z</text>`:'';
 return `<g class="cp-look"><g class="cp-eyes">${CP_EYES.map(eye).join('')}</g></g><g class="cp-mouth">${mouth}</g>${zz}`;
}
function chappySVG(o={}){
 const id=++CPU,mood=o.mood||'normal',sk=CP_SKINS[o.skin]||CP_SKINS.cp_none,g='cpE'+id,sg='cpS'+id;
 return `<svg class="cp cp-${mood} ${o.cls||''}" viewBox="128 46 846 934" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FC5D0"/><stop offset="1" stop-color="#2EA6B3"/></linearGradient><radialGradient id="${sg}"><stop offset="0" stop-color="#1D3A36" stop-opacity=".22"/><stop offset="1" stop-color="#1D3A36" stop-opacity="0"/></radialGradient></defs>${o.noShadow?'':`<ellipse class="cp-shadow" cx="448" cy="966" rx="210" ry="18" fill="url(#${sg})"/>`}<g class="cp-all"><g class="cp-tail">${cpPart('tail')}<g class="cp-apple">${cpPart('apple')}</g></g>${cpPart('body')}<g class="cp-patch">${cpPart('patch')}</g><g class="cp-armR">${cpPart('armR')}</g><g class="cp-acc">${sk.layer==='neck'?sk.svg:''}</g><g class="cp-head"><g class="cp-earL">${cpPart('earL')}</g><g class="cp-earR">${cpPart('earR')}</g>${cpPart('head')}<g class="cp-face" data-g="${g}">${cpFace(mood,g)}</g><g class="cp-acc">${sk.layer==='front'?sk.svg:''}</g></g></g></svg>`;
}
function cpSvgOf(el){return !el?null:el.classList&&el.classList.contains('cp')?el:el.querySelector('svg.cp')}
function cpMood(el,mood){
 const s=cpSvgOf(el);if(!s)return;const f=s.querySelector('.cp-face');
 s.setAttribute('class',s.getAttribute('class').replace(/\bcp-(normal|happy|sleep|think|sad|shock|star|love|wink)\b/,'cp-'+mood));
 if(f)f.innerHTML=cpFace(mood,f.dataset.g);
}
const CP_MS={jump:900,wave:1650,ears:750,nod:750,oops:500,spin:900,dance:2400,hop:460};
function cpMove(el,mv,ms){
 const s=cpSvgOf(el);if(!s||RM)return;const c='is-'+mv;
 s.classList.remove(c);void s.getBoundingClientRect();s.classList.add(c);
 clearTimeout(s['_t'+mv]);s['_t'+mv]=setTimeout(()=>s.classList.remove(c),ms||CP_MS[mv]||1000);
}
/* おにごっこ用：鬼のチャッピー（つのを足すだけ。口・目はそのまま） */
CP_SKINS.cp_oni={layer:'front',svg:'<g stroke="#B8860B" stroke-width="10" stroke-linejoin="round"><path d="M322,222 Q300,120 352,58 Q366,150 412,206 Z" fill="#FFE066"/><path d="M578,222 Q600,120 548,58 Q534,150 488,206 Z" fill="#FFE066"/></g><path d="M338,170 Q336,120 352,92" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="10" stroke-linecap="round"/><path d="M562,170 Q564,120 548,92" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="10" stroke-linecap="round"/>'};
