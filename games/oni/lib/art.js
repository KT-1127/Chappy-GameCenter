/* art.js ─ 背景・クリームソーダ・りんごガチャ機・シール・アイコン・紙ふぶき・効果音 */
let UID=0;
const INK='#2B2540';
const f1=v=>(+v).toFixed(1);
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shade(h,a){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=a<0?0:255,p=Math.abs(a);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function star4(x,y,z){const k=z*.24;return `M${f1(x)} ${f1(y-z)}C${f1(x+k)} ${f1(y-k)} ${f1(x+k)} ${f1(y-k)} ${f1(x+z)} ${f1(y)}C${f1(x+k)} ${f1(y+k)} ${f1(x+k)} ${f1(y+k)} ${f1(x)} ${f1(y+z)}C${f1(x-k)} ${f1(y+k)} ${f1(x-k)} ${f1(y+k)} ${f1(x-z)} ${f1(y)}C${f1(x-k)} ${f1(y-k)} ${f1(x-k)} ${f1(y-k)} ${f1(x)} ${f1(y-z)}Z`}
function star5(x,y,r,ri){let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?(ri||r*.47):r;p+=(i?'L':'M')+f1(x+Math.cos(a)*q)+' '+f1(y+Math.sin(a)*q)}return p+'Z'}
const ALL=[];Object.keys(ITEMS).forEach(c=>ITEMS[c].forEach(x=>ALL.push({...x,cat:c})));
function item(c,id){return ITEMS[c].find(x=>x.id===id)||ITEMS[c][0]}


/* ---------- 背景 ---------- */
function bgSVG(id,cls){
 const u='g'+(++UID),r=rng(id.length*11);let d='',s='';
 if(id==='class'){s=`<rect width="400" height="300" fill="#2F6B52"/><g fill="none" stroke="#EAF6EE" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"><path d="M40 60l14 14M54 60l-14 14"/><path d="M296 52q20-20 40 0t40 0"/><path d="M60 200h40M80 180v40"/><circle cx="332" cy="196" r="18"/><path d="${star4(170,190,10)}"/></g><text x="200" y="78" fill="#EAF6EE" fill-opacity=".5" font-size="30" text-anchor="middle" font-family="Lilita One,sans-serif">x + 3 = 7</text>`}
 else if(id==='matsuri'){d=`<linearGradient id="${u}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A4BD8"/><stop offset=".7" stop-color="#FF7A8C"/><stop offset="1" stop-color="#FFB36B"/></linearGradient>`;s=`<rect width="400" height="300" fill="url(#${u}m)"/><path d="M0 40Q200 90 400 40" fill="none" stroke="${INK}" stroke-width="3"/>${[30,90,150,210,270,330,390].map((x,i)=>{const y=40+Math.sin(x/400*Math.PI)*25+6;return `<g transform="translate(${x} ${f1(y)})"><rect x="-12" y="0" width="24" height="30" rx="11" fill="${i%2?'#fff':'#FF3B6B'}" stroke="${INK}" stroke-width="3"/><path d="M-8 9h16M-8 21h16" stroke="${INK}" stroke-width="2" opacity=".35"/></g>`}).join('')}${[[80,120,'#FFE066'],[300,110,'#7FDBFF']].map(([x,y,c])=>`<g stroke="${c}" stroke-width="3" stroke-linecap="round">${Array.from({length:12},(_,k)=>{const a=k*Math.PI/6;return `<path d="M${f1(x+Math.cos(a)*10)} ${f1(y+Math.sin(a)*10)}L${f1(x+Math.cos(a)*24)} ${f1(y+Math.sin(a)*24)}"/>`}).join('')}</g>`).join('')}`}
 else if(id==='yozora'){d=`<linearGradient id="${u}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2A63"/><stop offset="1" stop-color="#4B4BA8"/></linearGradient>`;s=`<rect width="400" height="300" fill="url(#${u}n)"/>`;for(let i=0;i<40;i++)s+=`<circle cx="${f1(r()*400)}" cy="${f1(r()*230)}" r="${f1(.8+r()*1.6)}" fill="#fff" opacity="${f1(.4+r()*.6)}"/>`;s+=`<path d="M340 40a28 28 0 1 0 22 46a22 22 0 1 1 -22 -46z" fill="#FFE98A" stroke="${INK}" stroke-width="3"/><path d="${star4(80,60,9)}" fill="#FFE98A"/><path d="${star4(250,40,6)}" fill="#fff"/>`}
 else if(id==='uchu'){d=`<radialGradient id="${u}s" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#5B3BB8"/><stop offset="1" stop-color="#1B1240"/></radialGradient>`;s=`<rect width="400" height="300" fill="url(#${u}s)"/>`;for(let i=0;i<46;i++)s+=`<circle cx="${f1(r()*400)}" cy="${f1(r()*250)}" r="${f1(.6+r()*1.6)}" fill="#fff" opacity="${f1(.4+r()*.6)}"/>`;s+=`<g transform="translate(320 70)"><circle r="30" fill="#FFB86B" stroke="${INK}" stroke-width="3.5"/><ellipse rx="52" ry="12" fill="none" stroke="#FFE066" stroke-width="6" transform="rotate(-18)"/><path d="M-16-14q8-8 18-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g><circle cx="70" cy="80" r="14" fill="#FF8FB1" stroke="${INK}" stroke-width="3"/><path d="${star4(200,40,9)}" fill="#FFE066"/>`}
 else{d=`<pattern id="${u}d" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="4" fill="#fff"/><circle cx="23" cy="23" r="4" fill="#fff"/></pattern>`;s=`<rect width="400" height="300" fill="#BBA6FF"/><rect width="400" height="300" fill="url(#${u}d)" opacity=".38"/>`}
 return `<svg class="${cls||'bgs'}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${d}</defs>${s}</svg>`;
}

/* ---------- クリームソーダ（今日の進み具合） ---------- */
function glassSVG(p,cls){
 const u='s'+(++UID),q=Math.max(0,Math.min(1,p)),lv=160-q*112,full=q>=1;let b='';
 for(let i=0;i<6;i++)b+=`<circle cx="${32+i*7}" cy="${150-i*3}" r="${2+i%3}" fill="#fff" opacity=".8" class="gb" style="animation-delay:${(i*.45).toFixed(2)}s"/>`;
 return `<svg class="${cls||''}" viewBox="0 0 100 196" aria-hidden="true"><defs><clipPath id="${u}c"><path d="M22 46H78L72 160Q71 170 61 170H39Q29 170 28 160Z"/></clipPath><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8BF0A8"/><stop offset="1" stop-color="#1FBF63"/></linearGradient></defs>
 <path d="M64 6L50 64" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M64 6L50 64" stroke="#FF7FA0" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 5"/>
 <g clip-path="url(#${u}c)">${q>0?`<rect x="0" y="${f1(lv)}" width="100" height="200" fill="url(#${u}s)"/><rect x="0" y="${f1(lv)}" width="100" height="5" fill="#fff" opacity=".55"/><rect x="34" y="${f1(Math.min(150,lv+12))}" width="17" height="15" rx="4" fill="#fff" opacity=".5" transform="rotate(14 42 ${f1(Math.min(150,lv+12)+8)})"/>${b}`:''}</g>
 <path d="M22 46H78L72 160Q71 170 61 170H39Q29 170 28 160Z" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M31 58L34 150" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/>
 ${full?`<path d="M22 50C16 30 32 18 50 20C68 18 84 30 78 50C66 57 34 57 22 50Z" fill="#FFFDF4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M33 34q6-6 14-7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M60 20q4-12 13-14" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="22" r="7.5" fill="#FF3B6B" stroke="${INK}" stroke-width="3"/><circle cx="57.5" cy="19.5" r="2" fill="#fff"/>`:''}
 <path d="M34 170h32v9a5 5 0 0 1-5 5H39a5 5 0 0 1-5-5z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
}

/* ---------- りんごガチャ（大きなりんごの形のガチャ機） ---------- */
const APPLE_D='M120 46C98 24 50 20 30 54C10 88 16 140 36 172C54 200 82 214 104 212C111 212 115 208 120 208C125 208 129 212 136 212C158 214 186 200 204 172C224 140 230 88 210 54C190 20 142 24 120 46Z';
function miniApple(x,y,c,s=1,rot=0){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0-9C-3-12-10-13-13-8C-16-3-14 6-10 11C-7 14-3 14 0 12C3 14 7 14 10 11C14 6 16-3 13-8C10-13 3-12 0-9Z" fill="${c}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M0-9C0-12 1-15 3-17" stroke="#6B3E1E" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M1-13C4-18 9-18 11-16C8-12 4-12 1-13Z" fill="#5CCB4A"/><circle cx="-6" cy="-3" r="2.4" fill="#fff" opacity=".7"/></g>`}
function machineSVG(cls){
 const u='h'+(++UID),r=rng(8),cols=['#FF4D5E','#5CCB4A','#FFC62E','#FF8FB1','#B79CFF','#FF4D5E'];
 const caps=[[86,140],[110,150],[136,144],[154,126],[96,118],[122,124],[146,104],[78,108],[104,94],[130,90],[88,74],[114,70],[150,80],[70,86],[136,60],[100,50]];
 return `<svg class="${cls||'mach'}" viewBox="0 0 240 320" aria-hidden="true"><defs><radialGradient id="${u}a" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF8A94"/><stop offset=".6" stop-color="#F23A4E"/><stop offset="1" stop-color="#C81E36"/></radialGradient><radialGradient id="${u}d" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#FFF4F4" stop-opacity=".2"/><stop offset="1" stop-color="#FFD0D6" stop-opacity=".4"/></radialGradient><clipPath id="${u}c"><circle cx="120" cy="104" r="64"/></clipPath><linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E6"/><stop offset="1" stop-color="#FFE1C2"/></linearGradient></defs>
 <path d="M120 48C118 30 124 14 136 4" fill="none" stroke="#6B3E1E" stroke-width="9" stroke-linecap="round"/>
 <path d="M128 20C144-4 182-4 196 10C180 32 148 36 128 20Z" fill="#5CCB4A" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M134 18Q162 8 190 10" fill="none" stroke="#3E9A32" stroke-width="3"/>
 <path d="${APPLE_D}" fill="url(#${u}a)" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
 <circle cx="120" cy="104" r="68" fill="#FFF8F2" stroke="${INK}" stroke-width="4.5"/>
 <g clip-path="url(#${u}c)"><g class="mcaps">${caps.map(([x,y],i)=>miniApple(x,y,cols[i%6],1.25,(r()*60-30)|0)).join('')}</g></g>
 <circle cx="120" cy="104" r="68" fill="url(#${u}d)" stroke="${INK}" stroke-width="4.5"/><path d="M72 76C82 56 100 44 120 42" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
 <ellipse cx="46" cy="96" rx="9" ry="22" transform="rotate(-20 46 96)" fill="#fff" opacity=".4"/>
 <rect x="40" y="176" width="160" height="16" rx="8" fill="#5CCB4A" stroke="${INK}" stroke-width="4"/>
 <path d="M44 190H196V294Q196 310 180 310H60Q44 310 44 294Z" fill="url(#${u}b)" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M58 202V290" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>
 <rect x="62" y="204" width="116" height="40" rx="12" fill="#F23A4E" stroke="${INK}" stroke-width="3.5"/><text x="120" y="231" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="17" fill="#fff">RINGO GACHA</text>
 <rect x="66" y="256" width="46" height="38" rx="11" fill="#3B2E4A" stroke="${INK}" stroke-width="4"/>
 <g class="hdl" style="transform-origin:152px 274px"><circle cx="152" cy="274" r="21" fill="#fff" stroke="${INK}" stroke-width="4.5"/><rect x="145.5" y="257" width="13" height="34" rx="6.5" fill="#FFD23F" stroke="${INK}" stroke-width="3.5"/></g></svg>`;
}
/* 出てくるりんご。左右にぱかっと割れる（.ct＝左、.cb＝右） */
const RCOL={N:'#FF4D5E',R:'#5CCB4A',SR:'#FFC62E'};
function capsuleSVG(rar){
 const u='c'+(++UID),c=rar==='SSR'?`url(#${u}r)`:RCOL[rar]||RCOL.N;
 return `<svg class="cap" viewBox="-44 -48 88 92" aria-hidden="true"><defs><linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8FB1"/><stop offset=".33" stop-color="#FFE066"/><stop offset=".66" stop-color="#7FDBFF"/><stop offset="1" stop-color="#B79CFF"/></linearGradient></defs>
 <g class="ct"><path d="M0-22C-8-30-24-32-32-20C-40-8-36 14-26 26C-18 36-8 36 0 32Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-20-20Q-28-14-28-2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>
 <g class="cb"><path d="M0-22C8-30 24-32 32-20C40-8 36 14 26 26C18 36 8 36 0 32Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M0-22C0-30 3-38 9-44" fill="none" stroke="#6B3E1E" stroke-width="4.5" stroke-linecap="round"/><path d="M4-34C10-44 22-44 26-38C20-30 10-30 4-34Z" fill="#5CCB4A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></g>
 <path d="M0-22V32" stroke="${INK}" stroke-width="3" stroke-dasharray="4 4"/></svg>`;
}

/* ---------- ぷっくりシール ---------- */
const SHP={circle:'M50 8A42 42 0 1 1 50 92A42 42 0 1 1 50 8Z',heart:'M50 88C22 70 8 54 8 34C8 18 20 8 34 8C42 8 47 12 50 18C53 12 58 8 66 8C80 8 92 18 92 34C92 54 78 70 50 88Z',cloud:'M27 80C12 80 5 67 10 56C3 45 12 31 27 34C29 19 46 13 56 22C66 12 84 18 84 33C96 35 100 50 91 59C97 71 87 81 74 80Z',square:'M24 10H76A14 14 0 0 1 90 24V76A14 14 0 0 1 76 90H24A14 14 0 0 1 10 76V24A14 14 0 0 1 24 10Z',diamond:'M50 6L92 50L50 94L8 50Z',star:star5(50,54,46,24)};
function stickerSVG(shape,col,p,g){
 const u='k'+(++UID),d=SHP[shape]||SHP.circle;
 if(!p)return `<svg viewBox="-4 -4 108 108" aria-hidden="true"><path d="${d}" fill="#FFFDF8" stroke="#D8CBB5" stroke-width="3.5" stroke-dasharray="7 6" stroke-linejoin="round"/><text x="50" y="63" text-anchor="middle" font-size="30" font-family="Lilita One,sans-serif" fill="#D8CBB5">?</text></svg>`;
 const flat=p<40,holo=p>=100,puffy=p>=75,c1=flat?shade(col,.5):shade(col,.28),c2=flat?shade(col,.25):col,fs=g.length>2?22:g.length>1?28:36;
 return `<svg viewBox="-4 -4 108 108" aria-hidden="true"><defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>${holo?`<linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB3D1"/><stop offset=".35" stop-color="#FFF3A6"/><stop offset=".65" stop-color="#A6F0FF"/><stop offset="1" stop-color="#D4B3FF"/></linearGradient>`:''}<clipPath id="${u}c"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${INK}" opacity=".16" transform="translate(2 5)"/><path d="${d}" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="${d}" fill="url(#${u}g)"/>${holo?`<path d="${d}" fill="url(#${u}h)" opacity=".75"/>`:''}${puffy?`<g clip-path="url(#${u}c)"><ellipse cx="50" cy="98" rx="62" ry="26" fill="${shade(col,-.3)}" opacity=".3"/></g>`:''}${flat?'':`<ellipse cx="34" cy="29" rx="17" ry="9" transform="rotate(-24 34 29)" fill="#fff" opacity="${puffy?.9:.55}"/><circle cx="51" cy="21" r="3.2" fill="#fff" opacity=".85"/>`}<text x="50" y="${f1(53+fs*.36)}" text-anchor="middle" font-size="${fs}" font-family="Mochiy Pop One,Lilita One,sans-serif" fill="#fff" stroke="${shade(col,-.4)}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${g}</text>${holo?`<path d="${star4(80,22,9)}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`:''}</svg>`;
}
function boxSVG(){return `<svg viewBox="0 0 120 110" aria-hidden="true"><path d="M14 40L60 22L106 40V88L60 104L14 88Z" fill="#FFB98A" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M14 40L60 58L106 40M60 58V104" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M14 40L4 26L50 8L60 22M106 40L116 26L70 8L60 22" fill="#FFD3B3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M30 66l14 5M30 76l10 3.5" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".4"/><text x="84" y="84" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="22" fill="#fff" stroke="${INK}" stroke-width="4" paint-order="stroke">?</text></svg>`}

/* ---------- アイコン ---------- */
const SV=(d,ex='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${ex}>${d}</svg>`;
const I={
 home:SV('<path d="M4 11.5L12 4.5l8 7"/><path d="M6.5 10v9.5h11V10"/><path d="M10 19.5v-5h4v5"/>'),
 sticker:SV('<path d="M5.5 4.5h9l5 5v9.5a.8.8 0 0 1-.8.8H5.5a.8.8 0 0 1-.8-.8V5.3a.8.8 0 0 1 .8-.8z"/><path d="M14.5 4.5v5h5"/><path d="M8.8 13.6l1.8 1.8 3.8-3.8"/>'),
 capsule:SV('<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><circle cx="12" cy="12" r="2.2"/>'),
 shirt:SV('<path d="M8.5 4.5l-4.5 3 2.2 3.6 2-1v9.4h7.6V10.1l2 1 2.2-3.6-4.5-3c-.6 1.5-1.9 2.4-3.5 2.4s-2.9-.9-3.5-2.4z"/>'),
 friends:SV('<circle cx="9" cy="9" r="3.2"/><circle cx="16.5" cy="10" r="2.6"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M14.6 14.6c2.6-.4 4.8 1.1 5.5 4.4"/>'),
 box:SV('<path d="M4 8.5l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8.5l8 4 8-4M12 12.5v8"/>'),
 bubble:SV('<circle cx="9" cy="14" r="5"/><circle cx="17" cy="7.5" r="3"/><circle cx="17.5" cy="16.5" r="1.8"/>'),
 x:SV('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',' style="stroke-width:2.8"'),
 chev:SV('<path d="M6 9l6 6 6-6"/>'),
 book:SV('<path d="M4 5.5c2.7-1.2 5.3-1.2 8 .5v13c-2.7-1.6-5.3-1.6-8-.5zM20 5.5c-2.7-1.2-5.3-1.2-8 .5v13c2.7-1.6 5.3-1.6 8-.5z"/>'),
 bulb:SV('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>'),
 share:SV('<path d="M12 3.5v11M7.5 8L12 3.5 16.5 8"/><path d="M5 12.5v7h14v-7"/>'),
 snd1:SV('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/>'),
 snd0:SV('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
 heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C6.5 16.6 3 13.3 3 9.2 3 6.3 5.2 4 8 4c1.7 0 3.1.9 4 2.2C12.9 4.9 14.3 4 16 4c2.8 0 5 2.3 5 5.2 0 4.1-3.5 7.4-9 11.3z" fill="currentColor"/></svg>',
 star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+star5(12,12.8,10.5)+'" fill="currentColor"/></svg>',
 ticket:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5h18v3a1.8 1.8 0 0 0 0 3.6v3.4H3v-3.4a1.8 1.8 0 0 0 0-3.6z" fill="currentColor"/><path d="M14.5 8v9" stroke="#fff" stroke-width="1.6" stroke-dasharray="1.6 1.8"/></svg>',
 flame:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1.4 3.6 5.5 5.6 5.5 10.6a5.5 5.5 0 0 1-11 0c0-3.3 2-4.8 2.6-7.3.9 1 1.5 2.3 1.6 3.8C12.6 7 12.6 4.6 12 2z" fill="currentColor"/></svg>',
 check:SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>',' style="stroke-width:3.2"'),
 apple:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.6C10.5 6.2 8.4 5.8 6.8 6.6 4.2 7.9 3.6 11.5 4.7 14.6 5.8 17.8 8 20.6 10 20.6c.8 0 1.2-.4 2-.4s1.2.4 2 .4c2 0 4.2-2.8 5.3-6 1.1-3.1.5-6.7-2.1-8-1.6-.8-3.7-.4-5.2 1z" fill="#FF4D5E"/><path d="M12 7.4V4.6" stroke="#6B3E1E" stroke-width="1.9" stroke-linecap="round"/><path d="M12.6 5.4c.7-2 2.4-2.9 4.3-2.6-.5 1.9-2.2 3-4.3 2.6z" fill="#4CB050"/><ellipse cx="8.3" cy="10.4" rx="1.3" ry="2" fill="#fff" opacity=".6"/></svg>',
 ringo:SV('<path d="M12 7.6C10.5 6.2 8.4 5.8 6.8 6.6 4.2 7.9 3.6 11.5 4.7 14.6 5.8 17.8 8 20.6 10 20.6c.8 0 1.2-.4 2-.4s1.2.4 2 .4c2 0 4.2-2.8 5.3-6 1.1-3.1.5-6.7-2.1-8-1.6-.8-3.7-.4-5.2 1z"/><path d="M12 7.4V4.4M12.6 5.4c.7-2 2.4-2.9 4.3-2.6-.5 1.9-2.2 3-4.3 2.6z"/>'),
 map:SV('<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>'),
 dice:SV('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" style="stroke-width:3.4"/>'),
 hand:SV('<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5V5a1.5 1.5 0 0 1 3 0v5.5M14 10.5V6.5a1.5 1.5 0 0 1 3 0V14c0 3.6-2.4 6-6 6-2.6 0-4.2-1.3-5.4-3.4L3.8 13.4a1.4 1.4 0 0 1 2.3-1.6L8 14"/>'),
 jump:SV('<path d="M12 3.5v11M7.5 8L12 3.5 16.5 8"/><path d="M5 20.5h14"/>'),
 music:SV('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
 mic:SV('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3"/>'),
 tree:SV('<path d="M12 21v-6"/><path d="M12 15c-4.4 0-7-2.6-7-5.8C5 6 8 3.5 12 3.5s7 2.5 7 5.7c0 3.2-2.6 5.8-7 5.8z"/>'),
 trophy:SV('<path d="M7.5 4.5h9v4a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/>'),
 school:SV('<path d="M3.5 10L12 5l8.5 5"/><path d="M5.5 9v10h13V9"/><path d="M10 19v-4.5h4V19M12 5V2.5l3 1"/>'),
 drop:SV('<path d="M12 3.5c3 4.2 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 3-6.4 6-10.6z"/>'),
 pin:SV('<path d="M12 21s-6.5-6.3-6.5-11a6.5 6.5 0 0 1 13 0c0 4.7-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
 talk:SV('<path d="M4.5 5.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4.5 3.5v-3.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" style="stroke-width:3"/>'),
 q:SV('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 16.6h.01"/>')
};

/* ---------- 紙ふぶき・泡・星（canvas） ---------- */
const POPC=['#FF5C8A','#FFD23F','#2FB0FF','#2CCB6C','#8E6BFF','#FF9466','#FFFFFF'];
const FX={c:null,x:null,ps:[],on:false,t:0,W:0,H:0};
function fxInit(){FX.c=document.getElementById('fxc');try{FX.x=FX.c&&FX.c.getContext?FX.c.getContext('2d'):null}catch(e){FX.x=null}fxSize();addEventListener('resize',fxSize)}
function fxSize(){if(!FX.x)return;const d=Math.min(2,window.devicePixelRatio||1);FX.W=innerWidth;FX.H=innerHeight;FX.c.width=Math.round(FX.W*d);FX.c.height=Math.round(FX.H*d);FX.c.style.width=FX.W+'px';FX.c.style.height=FX.H+'px';FX.x.setTransform(d,0,0,d,0,0)}
function fxAdd(p){if(!FX.x||RM)return;p.age=0;FX.ps.push(p);if(!FX.on){FX.on=true;FX.t=performance.now();requestAnimationFrame(fxTick)}}
function fxTick(t){const dt=Math.min(.05,Math.max(0,(t-FX.t)/1000)),c=FX.x;FX.t=t;c.clearRect(0,0,FX.W,FX.H);
 for(let i=FX.ps.length-1;i>=0;i--){const p=FX.ps[i];if(p.delay>0){p.delay-=dt;continue}p.age+=dt;if(p.age>=p.life){FX.ps.splice(i,1);if(p.end)p.end();continue}DRAW[p.k](c,p,dt,p.age/p.life)}
 c.globalAlpha=1;if(FX.ps.length)requestAnimationFrame(fxTick);else{FX.on=false;c.clearRect(0,0,FX.W,FX.H)}}
const DRAW={
 conf(c,p,dt,k){p.vy+=p.g*dt;p.vx*=1-1.6*dt;p.vy*=1-.7*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.fl+=p.vf*dt;c.globalAlpha=k>.75?(1-k)/.25:1;c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.scale(1,Math.cos(p.fl));c.fillStyle=p.c;if(p.sh){c.beginPath();c.arc(0,0,p.s*.45,0,7);c.fill()}else c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);c.restore()},
 star(c,p,dt,k){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-3*dt;p.vy*=1-3*dt;const s=p.s*(k<.25?k/.25:1-(k-.25)/.75*.85);c.globalAlpha=1;c.save();c.translate(p.x,p.y);c.rotate(p.rot+k*2.5);c.fillStyle=p.c;c.strokeStyle=INK;c.lineWidth=2;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?s*.34:s;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.stroke();c.restore()},
 ring(c,p,dt,k){const e=1-Math.pow(1-k,3),r=p.r0+(p.r1-p.r0)*e;c.globalAlpha=1-k;c.strokeStyle=p.c;c.lineWidth=p.w*(1-k)+1;c.beginPath();c.arc(p.x,p.y,r,0,7);c.stroke()},
 drop(c,p,dt,k){p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=1-k;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,Math.max(.5,p.s*(1-k*.5)),0,7);c.fill()},
 apl(c,p,dt,k){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;c.globalAlpha=k>.8?(1-k)/.2:1;c.save();c.translate(p.x,p.y);c.rotate(p.rot);const s=p.s;c.fillStyle=p.c;c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(0,-s*.55);c.bezierCurveTo(-s*.35,-s*.85,-s,-s*.7,-s,-s*.05);c.bezierCurveTo(-s,s*.6,-s*.45,s,0,s*.8);c.bezierCurveTo(s*.45,s,s,s*.6,s,-s*.05);c.bezierCurveTo(s,-s*.7,s*.35,-s*.85,0,-s*.55);c.closePath();c.fill();c.stroke();c.fillStyle='#4CB050';c.beginPath();c.ellipse(s*.3,-s*.85,s*.32,s*.15,-.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(-s*.45,-s*.15,s*.14,s*.26,0,0,7);c.fill();c.restore()},
 fly(c,p,dt,k){const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,x=(1-e)*(1-e)*p.x0+2*(1-e)*e*p.qx+e*e*p.tx,y=(1-e)*(1-e)*p.y0+2*(1-e)*e*p.qy+e*e*p.ty;c.globalAlpha=1;c.save();c.translate(x,y);c.rotate(k*6);c.fillStyle=p.c;c.strokeStyle=INK;c.lineWidth=1.8;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?p.s*.45:p.s;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.stroke();c.restore()}
};
function confetti(x,y,n=60,sp=560){for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.4,v=sp*(.35+Math.random()*.75);fxAdd({k:'conf',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:900,rot:Math.random()*6,vr:(Math.random()-.5)*12,fl:Math.random()*6,vf:8+Math.random()*10,s:7+Math.random()*7,c:POPC[Math.floor(Math.random()*POPC.length)],sh:Math.random()<.3,life:1.1+Math.random()*.8})}}
function rainConf(n=90){for(let i=0;i<n;i++)fxAdd({k:'conf',x:Math.random()*FX.W,y:-20-Math.random()*200,vx:(Math.random()-.5)*80,vy:80+Math.random()*120,g:260,rot:Math.random()*6,vr:(Math.random()-.5)*8,fl:Math.random()*6,vf:6+Math.random()*8,s:8+Math.random()*6,c:POPC[Math.floor(Math.random()*POPC.length)],sh:Math.random()<.3,life:2.4+Math.random()*1.2,delay:Math.random()*.6})}
function starsAt(x,y,n=8,sp=300){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=sp*(.4+Math.random()*.7);fxAdd({k:'star',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:Math.random()*3,s:7+Math.random()*8,c:['#FFE066','#FFFFFF','#FF8FB1','#7FDBFF'][i%4],life:.7+Math.random()*.3})}}
function ringAt(x,y,c,r0=10,r1=120,life=.5,w=5){fxAdd({k:'ring',x,y,c,r0,r1,life,w})}
function splash(x,y,c='#fff',n=16){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=120+Math.random()*320;fxAdd({k:'drop',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,s:2+Math.random()*4,c,life:.5+Math.random()*.4})}}
const APC=['#FF4D5E','#FF4D5E','#FF4D5E','#5CCB4A','#FFC62E'];
function appleRain(n=40){for(let i=0;i<n;i++)fxAdd({k:'apl',x:Math.random()*FX.W,y:-30-Math.random()*220,vx:(Math.random()-.5)*60,vy:60+Math.random()*120,g:420,rot:Math.random()*6,vr:(Math.random()-.5)*5,s:9+Math.random()*6,c:APC[i%APC.length],life:2.2+Math.random(),delay:Math.random()*.5})}
function appleBurst(x,y,n=12,sp=420){for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.3,v=sp*(.4+Math.random()*.7);fxAdd({k:'apl',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:900,rot:Math.random()*6,vr:(Math.random()-.5)*10,s:8+Math.random()*5,c:APC[i%APC.length],life:1+Math.random()*.6})}}
function flyStars(x,y,tx,ty,n=6,end){for(let i=0;i<n;i++)fxAdd({k:'fly',x0:x+(Math.random()-.5)*40,y0:y+(Math.random()-.5)*20,tx,ty,qx:x+(Math.random()-.5)*200,qy:Math.min(y,ty)-60-Math.random()*100,c:'#FFD23F',s:7,life:.65+i*.05,end:i===n-1?end:null})}

/* ---------- 効果音（その場で合成） ---------- */
let AC=null,MG=null,NB=null;
function ac(){if(typeof st==='undefined'||!st.sound)return null;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();MG=AC.createGain();MG.gain.value=.75;MG.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,t0,d,type='sine',v=.1,f2){const a=ac();if(!a)return;try{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.9);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.05)}catch(e){}}
function noise(t0,d,fa,fb,q=1,v=.2,type='bandpass'){const a=ac();if(!a)return;try{const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+t0;s.buffer=NB;fl.type=type;fl.frequency.setValueAtTime(fa,t);fl.frequency.exponentialRampToValueAtTime(fb,t+d);fl.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(MG);s.start(t);s.stop(t+d+.05)}catch(e){}}
const PEN=[0,2,4,7,9,12,14,16,19,21,24];
function sfx(k,n=0){
 const p=b=>b*Math.pow(2,PEN[Math.max(0,Math.min(n,PEN.length-1))]/12);
 switch(k){
 case 'pop':tone(p(900),0,.11,'sine',.32,p(260));noise(0,.04,4000,2500,.8,.12,'highpass');tone(p(1318),.05,.22,'triangle',.09);tone(p(1976),.1,.3,'sine',.05);break;
 case 'boing':tone(260,0,.12,'sine',.22,560);tone(560,.11,.14,'sine',.14,420);break;
 case 'squish':tone(190,0,.09,'sine',.26,340);tone(340,.08,.14,'sine',.16,250);break;
 case 'pshh':noise(0,.55,2200,260,.6,.2,'lowpass');tone(360,0,.42,'triangle',.08,150);break;
 case 'fever':[0,4,7,12,16,19].forEach((s,i)=>tone(523.25*Math.pow(2,s/12),i*.05,.3,'triangle',.08));break;
 case 'super':noise(0,.8,300,6000,1.4,.18);[0,4,7,12].forEach((s,i)=>tone(523.25*Math.pow(2,s/12),.75+i*.03,.9,'triangle',.09));tone(130,.78,.5,'sine',.5,60);break;
 case 'tap':tone(1600,0,.035,'sine',.04);break;
 case 'coin':tone(1568,0,.07,'square',.03);tone(2093,.06,.2,'square',.03);break;
 case 'mis':tone(988,0,.12,'triangle',.1);tone(1480,.09,.35,'triangle',.1);break;
 case 'lv':[0,4,7,12,16,19,24].forEach((s,i)=>tone(523.25*Math.pow(2,s/12),i*.07,.6,'triangle',.08));break;
 case 'evolve':[0,2,4,5,7,9,11,12].forEach((s,i)=>tone(392*Math.pow(2,s/12),i*.06,.4,'triangle',.06));[0,4,7,12].forEach((s,i)=>tone(784*Math.pow(2,s/12),.6+i*.02,1.4,'sine',.06));break;
 case 'crank':[0,.13,.26,.39].forEach(t=>{tone(1900,t,.03,'square',.03);noise(t,.03,3000,2000,2,.06)});break;
 case 'drop':tone(170,0,.18,'sine',.4,70);tone(120,.22,.12,'sine',.2,60);break;
 case 'open':tone(700,0,.1,'sine',.3,220);noise(0,.05,5000,3000,.8,.12,'highpass');[1568,2093,2637].forEach((f,i)=>tone(f,.1+i*.06,.4,'sine',.05));break;
 case 'ssr':[0,4,7,11,14].forEach((s,i)=>tone(523.25*Math.pow(2,s/12),i*.05,1.4,'triangle',.07));[2637,3136,3951].forEach((f,i)=>tone(f,.3+i*.1,.8,'sine',.035));break;
 case 'equip':[1318,1568,1976,2637].forEach((f,i)=>tone(f,i*.05,.35,'sine',.05));break;
 case 'laser':tone(1300,0,.1,'square',.04,360);break;
 case 'miss':tone(220,0,.25,'triangle',.12,120);break;
 case 'tick':tone(2200,0,.03,'square',.02);break;
 case 'cheer':tone(880,0,.1,'sine',.08,1320);tone(1320,.09,.2,'sine',.06);break;
 case 'apple':tone(1175,0,.06,'square',.03);tone(1760,.05,.18,'triangle',.08);tone(2349,.1,.2,'sine',.04);break;
 case 'gold':[0,4,7,12,16].forEach((s,i)=>tone(1046*Math.pow(2,s/12),i*.04,.3,'triangle',.06));break;
 case 'shake':noise(0,.55,2400,700,.7,.2,'bandpass');noise(.18,.4,1800,500,.7,.14,'bandpass');break;
 case 'splash':noise(0,.45,1600,300,.6,.24,'lowpass');tone(620,0,.14,'sine',.1,240);break;
 case 'door':tone(660,0,.08,'sine',.12);tone(990,.07,.16,'sine',.1);break;
 case 'thud':tone(140,0,.12,'sine',.25,70);break;
 case 'pick':tone(1568,0,.05,'sine',.06);tone(2093,.04,.12,'sine',.05);break;
 }
}
/* キャラの声（どうぶつの森みたいな ぴこぴこ声）。a.vp＝声の高さ、a.vs＝はやさ */
function voice(a,text,vol=1){
 if(!ac()||!a)return;const s=[...String(text).replace(/[、。！？!?〜…「」『』\s・♪♡ー]/g,'')].slice(0,12),base=300*Math.pow(2,(a.vp||0)*1.1),sp=.085/(a.vs||1);
 s.forEach((ch,i)=>{const c=ch.charCodeAt(0),f=base*Math.pow(2,((c*7)%9-4)/12);tone(f,i*sp,sp*.85,'triangle',.08*vol);tone(f*2,i*sp,sp*.5,'square',.012*vol)});
}
/* ステージのライブの曲（約11秒） */
function liveMusic(){
 if(!ac())return;const b=60/176,C=523.25,n=s=>C*Math.pow(2,s/12);
 const prog=[[0,4,7],[-5,-1,2],[-3,0,4],[-7,-3,0]],mel=[12,11,12,16,14,12,9,7, 7,9,11,14,12,11,7,4, 9,12,16,19,16,14,12,9, 5,9,12,14,12,9,7,12];
 for(let bar=0;bar<8;bar++){const ch=prog[bar%4],t0=bar*4*b;
  for(let k=0;k<4;k++){tone(n(ch[0]-24),t0+k*b,b*.9,'triangle',.11);tone(120,t0+k*b,.1,'sine',.22,55);noise(t0+k*b+b/2,.05,8000,6000,1,.05,'highpass');ch.forEach(s=>tone(n(s),t0+k*b+b/2,b*.35,'square',.012))}
  for(let k=0;k<8;k++)tone(n(mel[(bar%4)*8+k]),t0+k*b/2,b*.45,'triangle',.06);
 }
 [0,4,7,12].forEach((s,i)=>tone(n(s),32*b+i*.04,1.2,'triangle',.07));
}
