/* field.js ─ おにごっこのフィールド（勉強アプリ「まなびタウン」town.js から地面・建物・木・当たり判定・キャラの動きを移したもの） */
const TW={solid:[]};
let TWW=2000,TWH=1700,ISL={x:1000,y:940,a:870,b:660};
const AVF=92,AVX=37,CPF=63,CPX=22,SPD=230;
const TK4=`stroke="${INK}" stroke-width="4" stroke-linejoin="round"`,TK3=`stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
/* 道（分かれ目と、それをつなぐ道） */
let NODES={AW:[560,560],AC:[1000,560],AE:[1440,560],PT:[1000,640],PL:[860,760],PR:[1140,760],PB:[1000,880],B0:[330,960],BW:[560,960],BH:[780,960],BC:[1000,960],BS:[1220,960],BE:[1440,960],BP:[1680,960],C0:[340,1340],CW:[560,1340],CX:[780,1340],CC:[1000,1340],CT:[1220,1340],CE:[1440,1340],C1:[1660,1340]};
let EDGES='AW-AC AC-AE AW-BW AC-PT PT-PL PT-PR PL-PB PR-PB PB-BC AE-BE B0-BW BW-BH BH-BC BC-BS BS-BE BE-BP BW-CW BC-CC BE-CE C0-CW CW-CX CX-CC CC-CT CT-CE CE-C1'.split(' ').map(e=>e.split('-'));
let PLAZA=new Set(['PT-PL','PT-PR','PL-PB','PR-PB']);
let ADJ={};const mkAdj=()=>{ADJ={};EDGES.forEach(([a,b])=>{(ADJ[a]=ADJ[a]||[]).push(b);(ADJ[b]=ADJ[b]||[]).push(a)})};mkAdj();
function bfs(a,b){if(a===b)return[a];const pv={[a]:null},q=[a];while(q.length){const n=q.shift();if(n===b)break;for(const m of ADJ[n]||[])if(!(m in pv)){pv[m]=n;q.push(m)}}if(!(b in pv))return[a];const p=[];for(let n=b;n!=null;n=pv[n])p.unshift(n);return p}
/* 建物の絵の大きさ（ay があるものは その高さが地面の中心。ないものは 下から10pxが地面） */
const BLD={school:{w:330,h:250},boutique:{w:220,h:190},gacha:{w:230,h:236},museum:{w:250,h:200},house:{w:190,h:180},stage:{w:270,h:200},box:{w:170,h:186},tower:{w:140,h:330},tree:{w:280,h:300},fountain:{w:240,h:200,ay:150},pool:{w:340,h:160,ay:80}};
const DOOR={gacha:'gacha',boutique:'wear',museum:'sticker',house:'home',box:'box',tower:'friends'};
function islPt(t,da,wob){const c=Math.cos(t),s=Math.sin(t),k=1+(wob?.012*Math.sin(5*t)+.008*Math.sin(11*t+1):0);return[ISL.x+(ISL.a+da)*k*Math.sign(c)*Math.pow(Math.abs(c),.4),ISL.y+(ISL.b+da)*k*Math.sign(s)*Math.pow(Math.abs(s),.4)]}
function islPath(da,wob,n=144){let d='';for(let i=0;i<n;i++){const[x,y]=islPt(i/n*Math.PI*2,da,wob);d+=(i?'L':'M')+x.toFixed(0)+' '+y.toFixed(0)}return d+'Z'}
const landOK=(x,y,d)=>FIELD&&FIELD.land?FIELD.land(x,y,d):inIsl(x,y,d);
const inIsl=(x,y,da)=>(Math.abs(x-ISL.x)/(ISL.a+da))**5+(Math.abs(y-ISL.y)/(ISL.b+da))**5<=1;
function onLand(x,y){if(FIELD&&FIELD.land)return FIELD.land(x,y,-18);const P=FIELD&&FIELD.pier;if(P&&x>P[0]-26&&x<P[0]+26&&y>P[1]-24&&y<P[1]+92)return true;return inIsl(x,y,26)}
function segD(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/l)):0;return Math.hypot(px-x1-t*dx,py-y1-t*dy)}
function twStreetD(x,y){let m=1e9;for(const[a,b]of EDGES){const A=NODES[a],B=NODES[b];m=Math.min(m,segD(x,y,A[0],A[1],B[0],B[1]))}return m}
/** 当たり判定を 128px の区画に分けて 速くする（ひろいフィールド用） */
function solidIndex(){const G=new Map(),C=128;for(const b of TW.solid){const r=b.t==='r',x1=r?b.x1:b.x-b.rx,x2=r?b.x2:b.x+b.rx,y1=r?b.y1:b.y-b.ry,y2=r?b.y2:b.y+b.ry;
 for(let i=Math.floor(x1/C);i<=Math.floor(x2/C);i++)for(let j=Math.floor(y1/C);j<=Math.floor(y2/C);j++){const k=i*8192+j;let a=G.get(k);if(!a)G.set(k,a=[]);a.push(b)}}TW.grid=G}
function blocked(x,y){
 if(!onLand(x,y))return true;
 const list=TW.grid?TW.grid.get(Math.floor(x/128)*8192+Math.floor(y/128)):TW.solid;if(!list)return false;
 for(const b of list){if(b.t==='r'){if(x>b.x1&&x<b.x2&&y>b.y1&&y<b.y2)return true}else{const dx=(x-b.x)/b.rx,dy=(y-b.y)/b.ry;if(dx*dx+dy*dy<1)return true}}
 return false;
}
function clearLine(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/10);for(let i=1;i<=n;i++){const t=i/n;if(blocked(x0+(x1-x0)*t,y0+(y1-y0)*t))return false}return true}
function freeNear(x,y){if(!blocked(x,y))return[x,y];for(let r=12;r<260;r+=12)for(let k=0;k<16;k++){const a=k/16*Math.PI*2,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!blocked(px,py))return[px,py]}return[x,y]}
/** まっすぐ 見える 近くの 交差点（なければ null） */
function nodeSeen(x,y,m=7){const L=Object.keys(NODES).map(k=>[Math.hypot(NODES[k][0]-x,NODES[k][1]-y),k]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<Math.min(m,L.length);i++)if(clearLine(x,y,NODES[L[i][1]][0],NODES[L[i][1]][1]))return L[i][1];return null}
function nearNode(x,y){const k=nodeSeen(x,y);if(k!=null)return k;let b=null,bd=1e9;for(const n in NODES){const d=Math.hypot(NODES[n][0]-x,NODES[n][1]-y);if(d<bd){bd=d;b=n}}return b}
/** 建物の うらなど 道が 見えない 場所から、道が 見える 場所までの 小さな 道すじ（36pxの ます目で さがす） */
function escPath(x,y){const C=36,D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],seen=new Set(['0,0']),q=[[0,0,null]];
 for(let h=0;h<q.length&&h<700;h++){const[i,j,pv]=q[h],cx=x+i*C,cy=y+j*C;
  if(h&&nodeSeen(cx,cy,3)!=null){const P=[];for(let c=q[h];c;c=c[2])P.unshift([x+c[0]*C,y+c[1]*C]);P.shift();return P}
  for(const[a,b]of D){const ni=i+a,nj=j+b,k=ni+','+nj;if(seen.has(k))continue;seen.add(k);const nx=x+ni*C,ny=y+nj*C;if(!blocked(nx,ny)&&clearLine(cx,cy,nx,ny))q.push([ni,nj,q[h]])}}
 return null}
function route(x0,y0,x1,y1){
 if(clearLine(x0,y0,x1,y1))return[[x1,y1]];
 if(nodeSeen(x0,y0)==null){const e=escPath(x0,y0);if(e&&e.length)return e} // まず 道に もどる
 const ns=bfs(nearNode(x0,y0),nearNode(x1,y1)).map(k=>NODES[k].slice());
 if(nodeSeen(x1,y1)==null){const e=escPath(x1,y1);if(e&&e.length){ns.push(...e.reverse())}}
 while(ns.length>1&&clearLine(x0,y0,ns[1][0],ns[1][1]))ns.shift();
 while(ns.length>1&&clearLine(ns[ns.length-2][0],ns[ns.length-2][1],x1,y1))ns.pop();
 ns.push([x1,y1]);return ns;
}
function twBusy(x,y,m=30){
 for(const p of PLACES){const b=BLD[p.k||p.id];if(b.ay){if(Math.hypot(x-p.cx,y-p.cy)<p.r+m)return true}else if(x>p.x-b.w/2-m&&x<p.x+b.w/2+m&&y>p.y-b.h+10-m&&y<p.y+60)return true}
 return (FIELD.busy||[]).some(([x1,y1,x2,y2])=>x>x1&&x<x2&&y>y1&&y<y2);
}
function twGround(){
 if(FIELD.floors)return bldgGround();
 const R=rng(11),seg=f=>(FIELD.noRoadDraw?[]:EDGES).filter(([a,b])=>f(a+'-'+b)).map(([a,b])=>`M${NODES[a][0]} ${NODES[a][1]}L${NODES[b][0]} ${NODES[b][1]}`).join(''),all=seg(()=>1),main=seg(e=>!PLAZA.has(e));
 let tuft='',fl='',wv='',tile='';const PZ=FIELD.plaza,K=TWW*TWH/3.4e6;
 for(let i=0;i<260*K;i++){const x=ISL.x-ISL.a+R()*ISL.a*2,y=ISL.y-ISL.b+R()*ISL.b*2;if(!inIsl(x,y,-14)||twStreetD(x,y)<46||(PZ&&Math.hypot(x-PZ.x,y-PZ.y)<215))continue;
  if(i%3)tuft+=`M${x.toFixed(0)} ${y.toFixed(0)}l-5-10m5 10l1-12m-1 12l6-9`;
  else{const c=['#FF8FB1','#FFFFFF','#FFD23F','#B79CFF'][i%4];fl+=`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle cx="-4" r="4.6" fill="${c}"/><circle cx="4" r="4.6" fill="${c}"/><circle cy="-4" r="4.6" fill="${c}"/><circle cy="4" r="4.6" fill="${c}"/><circle r="3" fill="#FFB020"/></g>`}}
 for(let i=0;i<120*K;i++){const x=R()*TWW,y=R()*TWH;if(inIsl(x,y,120))continue;wv+=`M${x.toFixed(0)} ${y.toFixed(0)}q9-7 18 0t18 0`}
 if(PZ)for(let k=0;k<12;k++){const a=k/12*Math.PI*2;tile+=`M${(PZ.x+Math.cos(a)*112).toFixed(0)} ${(PZ.y+Math.sin(a)*112).toFixed(0)}L${(PZ.x+Math.cos(a)*190).toFixed(0)} ${(PZ.y+Math.sin(a)*190).toFixed(0)}`}
 return `<svg class="tw-gr" viewBox="0 0 ${TWW} ${TWH}" width="${TWW}" height="${TWH}" aria-hidden="true">
 <path class="wv" d="${wv}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
 <path d="${islPath(120,1)}" fill="#8FDCF8"/><path d="${islPath(86,1)}" fill="#B5EBFB"/><path d="${islPath(52,1)}" fill="#FFE7B0"/>
 <path d="${islPath(0,1)}" fill="${FIELD.grass||'#8CD86A'}" stroke="${FIELD.grassEdge||'#76C657'}" stroke-width="10"/>
 <path d="${tuft}" stroke="#62B64A" stroke-width="3" stroke-linecap="round" fill="none"/>${fl}
 <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${all}" stroke="#DCC59A" stroke-width="78"/>${PZ?`<circle cx="${PZ.x}" cy="${PZ.y}" r="206" fill="#DCC59A"/>`:''}
 <path d="${all}" stroke="#F7E9CB" stroke-width="64"/>${PZ?`<circle cx="${PZ.x}" cy="${PZ.y}" r="196" fill="#F7E9CB"/>
 <circle cx="${PZ.x}" cy="${PZ.y}" r="150" stroke="#EAD3A8" stroke-width="5"/><circle cx="${PZ.x}" cy="${PZ.y}" r="190" stroke="#EAD3A8" stroke-width="4"/>`:''}<path d="${tile}" stroke="#EAD3A8" stroke-width="4"/>
 <path d="${main}" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-dasharray="16 18"/></g>
 ${FIELD.pier?(([px,py])=>`<rect x="${px-32}" y="${py}" width="64" height="106" rx="4" fill="#C98A50" stroke="${INK}" stroke-width="3"/><path d="M${px-32} ${py+22}h64M${px-32} ${py+44}h64M${px-32} ${py+66}h64M${px-32} ${py+88}h64" stroke="#A86F3A" stroke-width="3"/>`)(FIELD.pier):''}
 </svg>`;
}
const twWin=(x,y,w,h,c='#BFE8FF')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" ${TK3}/><path d="M${x+w/2} ${y}V${y+h}M${x} ${y+h/2}H${x+w}" stroke="${INK}" stroke-width="2.2"/><path d="M${x+5} ${y+6}h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const twTx=(x,y,s,c,t)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Mochiy Pop One,sans-serif" font-size="${s}" fill="${c}">${t}</text>`;
const twSh=(cx,cy,rx,ry=12)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".13"/>`;
function bSchool(){const W=[40,82,220,262];return `<svg viewBox="0 0 330 250">${twSh(165,240,158)}
 <path d="M22 132H308V240H22Z" fill="#FFF3DE" ${TK4}/>${W.map(x=>twWin(x,148,28,30)+twWin(x,194,28,30)).join('')}
 <path d="M12 118H318V136H12Z" fill="#2FB0FF" ${TK4}/><path d="M34 118V70" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M36 72H66L58 82L66 92H36Z" fill="#FFD23F" ${TK3}/>
 <path d="M124 240V60H206V240Z" fill="#FFF8EC" ${TK4}/><path d="M112 64L165 10L218 64Z" fill="#FF5C8A" ${TK4}/><path d="M132 50L165 22" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
 <circle cx="165" cy="96" r="22" fill="#fff" ${TK4}/><path d="M165 96V82M165 96L176 102" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
 <rect x="132" y="128" width="66" height="24" rx="7" fill="#2FB0FF" ${TK3}/>${twTx(165,145,12,'#fff','がっこう')}
 <path d="M143 240V192a22 22 0 0 1 44 0V240Z" fill="#8A5A34" ${TK4}/><path d="M165 170V240" stroke="${INK}" stroke-width="3"/><circle cx="158" cy="212" r="2.8" fill="#FFD23F"/><circle cx="172" cy="212" r="2.8" fill="#FFD23F"/></svg>`}
function bGacha(){const u='g'+(++UID);return `<svg viewBox="0 0 230 236">${twSh(115,226,104)}<defs><clipPath id="${u}"><circle cx="115" cy="98" r="30"/></clipPath></defs>
 <g transform="translate(-5 12)"><path d="M120 48C118 30 124 14 136 4" fill="none" stroke="#6B3E1E" stroke-width="9" stroke-linecap="round"/><path d="M128 20C144-4 182-4 196 10C180 32 148 36 128 20Z" fill="#5CCB4A" ${TK4}/><path d="${APPLE_D}" fill="#F23A4E" ${TK4}/><path d="M58 76C66 56 84 44 104 42" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/></g>
 <circle cx="115" cy="98" r="33" fill="#FFF8F2" ${TK4}/><g clip-path="url(#${u})">${miniApple(102,104,'#FF4D5E',1.3,-12)}${miniApple(126,96,'#5CCB4A',1.3,14)}${miniApple(114,122,'#FFC62E',1.3)}${miniApple(98,80,'#FF8FB1',1.2,8)}${miniApple(130,120,'#FF4D5E',1.2)}</g><path d="M92 82Q100 70 114 68" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>
 <path d="M34 140H196L188 153L196 166H34L42 153Z" fill="#5CCB4A" ${TK3}/>${twTx(115,158,13,'#fff','りんごガチャ')}
 <path d="M95 226V194a20 20 0 0 1 40 0V226Z" fill="#FFE1C2" ${TK4}/><circle cx="126" cy="212" r="3" fill="${INK}"/></svg>`}
function bBoutique(){let aw='';for(let i=0;i<6;i++){const x=20+i*30;aw+=`<path d="M${x} 76h30v13a15 11 0 0 1-30 0z" fill="${i%2?'#fff':'#FF5C8A'}" ${TK3}/>`}
 return `<svg viewBox="0 0 220 190">${twSh(110,180,104)}<path d="M20 70H200V180H20Z" fill="#FFE4EC" ${TK4}/><path d="M12 58H208V78H12Z" fill="#FF8FB1" ${TK4}/>${aw}
 <rect x="52" y="16" width="116" height="38" rx="12" fill="#fff" ${TK4}/>${twTx(110,41,14,'#FF5C8A','ブティック')}
 <rect x="30" y="106" width="100" height="62" rx="6" fill="#DFF3FF" ${TK4}/><path d="M40 122l8-6h10q2 6 8 6t8-6h10l8 6-5 8-5-3v26H54v-26l-5 3z" fill="#2FB0FF" ${TK3}/><path d="M106 120h10l2 10 8 28H96l8-28z" fill="#C9A6FF" ${TK3}/><path d="M36 112h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
 <rect x="146" y="106" width="42" height="74" rx="6" fill="#FF8FB1" ${TK4}/><rect x="153" y="114" width="28" height="26" rx="4" fill="#DFF3FF" ${TK3}/><circle cx="180" cy="148" r="3" fill="${INK}"/></svg>`}
function bMuseum(){return `<svg viewBox="0 0 250 200">${twSh(125,190,120)}<path d="M14 190V180H236V190Z" fill="#E6DDF5" ${TK3}/><path d="M24 180V170H226V180Z" fill="#F1EBFA" ${TK3}/>
 <path d="M36 96H214V170H36Z" fill="#F7F2FF" ${TK4}/>${[50,88,146,184].map(x=>`<rect x="${x}" y="104" width="16" height="66" fill="#fff" ${TK3}/>`).join('')}
 <path d="M110 170V134a15 15 0 0 1 30 0V170Z" fill="#8E6BFF" ${TK4}/><path d="M26 92H224V106H26Z" fill="#8E6BFF" ${TK4}/><path d="M22 94L125 30L228 94Z" fill="#B79CFF" ${TK4}/>
 <circle cx="125" cy="70" r="17" fill="#fff" ${TK3}/><path d="${star5(125,71,12,5.4)}" fill="#FFD23F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="74" cy="84" r="6" fill="#FF5C8A" stroke="${INK}" stroke-width="2.4"/><circle cx="176" cy="84" r="6" fill="#2CCB6C" stroke="${INK}" stroke-width="2.4"/></svg>`}
function bHouse(){const l='みんなのいえ',fs=Math.min(11,104/l.length).toFixed(1);return `<svg viewBox="0 0 190 180">${twSh(95,170,88)}
 <rect x="126" y="26" width="22" height="44" fill="#C46A4A" ${TK4}/><g class="smk"><circle cx="137" cy="14" r="7" fill="#fff"/><circle cx="148" cy="2" r="5" fill="#fff"/></g>
 <path d="M24 82H166V170H24Z" fill="#FFF6E6" ${TK4}/><path d="M8 88L95 24L182 88Z" fill="#FF9466" ${TK4}/><path d="M34 76H156M52 62H138M70 48H120" stroke="#E2683A" stroke-width="3" stroke-linecap="round"/>
 <rect x="40" y="92" width="110" height="20" rx="6" fill="#fff" stroke="${INK}" stroke-width="2.6"/>${twTx(95,106.5,fs,INK,l)}
 ${twWin(34,120,30,28,'#FFF1B8')}${twWin(126,120,30,28,'#FFF1B8')}<rect x="80" y="120" width="30" height="50" rx="6" fill="#8A5A34" ${TK4}/><circle cx="102" cy="146" r="3" fill="#FFD23F"/></svg>`}
function bStage(){
 const open=true,q=t=>[(1-t)*(1-t)*34+2*(1-t)*t*135+t*t*236,(1-t)*(1-t)*52+2*(1-t)*t*-4+t*t*52];
 let bl='';for(let i=0;i<=10;i++){const[x,y]=q(i/10);bl+=`<circle class="bl" cx="${x.toFixed(0)}" cy="${(y+6).toFixed(0)}" r="5" fill="${open?'#FFE066':'#BDB5CC'}" stroke="${INK}" stroke-width="2" style="animation-delay:${(i*.12).toFixed(2)}s"/>`}
 const spk=x=>`<rect x="${x}" y="102" width="28" height="44" rx="5" fill="#3B3550" ${TK3}/><circle cx="${x+14}" cy="117" r="7" fill="#6E6684"/><circle cx="${x+14}" cy="135" r="5" fill="#6E6684"/>`;
 return `<svg viewBox="0 0 270 200">${twSh(135,190,130)}
 <path d="M34 150V52Q135 -4 236 52V150Z" fill="${open?'#2E2560':'#5A4A7A'}" ${TK4}/>
 ${open?`<g class="spt"><path d="M80 40L40 150H120Z" fill="#FFF6B0" opacity=".35"/><path d="M190 40L150 150H230Z" fill="#B0E8FF" opacity=".35"/></g>${[[90,70],[180,64],[135,46],[110,104],[166,100]].map(([x,y],i)=>`<path class="tw" style="animation-delay:${i*.3}s" d="${star4(x,y,7)}" fill="#FFE066"/>`).join('')}
 <path d="M40 54Q52 40 70 34Q60 90 76 150H40Z" fill="#E2434F" ${TK3}/><path d="M230 54Q218 40 200 34Q210 90 194 150H230Z" fill="#E2434F" ${TK3}/>`
 :`<path d="M40 54Q88 26 135 22V150H40Z" fill="#E2434F" ${TK3}/><path d="M230 54Q182 26 135 22V150H230Z" fill="#E2434F" ${TK3}/><path d="M70 40V150M102 28V150M168 28V150M200 40V150" stroke="#B82E3B" stroke-width="3"/>`}
 ${bl}<path d="M8 146H262V190H8Z" fill="#C98A50" ${TK4}/><path d="M8 160H262" stroke="${INK}" stroke-width="3"/><path d="M50 160V190M100 160V190M150 160V190M200 160V190" stroke="#A86F3A" stroke-width="3"/>${spk(12)}${spk(230)}
 ${open?`<path d="${star5(135,24,15,6.5)}" fill="#FFD23F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`:`<g transform="rotate(-4 135 100)"><rect x="66" y="84" width="138" height="34" rx="6" fill="#F7E3C0" ${TK3}/>${twTx(135,107,13,INK,'Lv10で オープン')}</g>`}</svg>`;
}
function bBox(){return `<svg viewBox="0 0 170 186">${twSh(85,176,80)}<rect x="0" y="150" width="30" height="26" rx="3" fill="#D9A066" ${TK3}/>${twTx(15,170,14,'#fff','?')}<rect x="4" y="128" width="22" height="22" rx="3" fill="#E5B47A" ${TK3}/>
 <path d="M24 74H146V176H24Z" fill="#FFF3DE" ${TK4}/><path d="M12 78L85 38L158 78Z" fill="#2F86E0" ${TK4}/><path d="M85 38V28" stroke="${INK}" stroke-width="4"/><circle class="lamp" cx="85" cy="20" r="10" fill="#FF3B6B" ${TK3}/>
 <rect x="34" y="84" width="102" height="22" rx="6" fill="#2F86E0" ${TK3}/>${twTx(85,100,12,'#fff','わすれもの')}${twWin(34,116,26,26)}${twWin(110,116,26,26)}
 <rect x="66" y="118" width="38" height="58" rx="6" fill="#8FB0D8" ${TK4}/><circle cx="96" cy="150" r="3" fill="${INK}"/></svg>`}
function bTower(){const u='t'+(++UID),P='M34 320L46 96H94L106 320Z';return `<svg viewBox="0 0 140 330">${twSh(70,320,60,10)}<defs><clipPath id="${u}"><path d="${P}"/></clipPath></defs>
 <path d="${P}" fill="#FFF3DE"/><g clip-path="url(#${u})">${[140,200,260].map(y=>`<rect x="20" y="${y}" width="100" height="14" fill="#FFD23F"/>`).join('')}</g><path d="${P}" fill="none" ${TK4}/>
 ${[112,164,220].map(y=>twWin(60,y,20,20)).join('')}<path d="M58 320V292a12 12 0 0 1 24 0V320Z" fill="#8A5A34" ${TK3}/><path d="M36 98H104V84H36Z" fill="#FFB020" ${TK4}/>
 <path d="M48 36H38a8 8 0 0 0 10 14M92 36h10a8 8 0 0 1-10 14" fill="none" stroke="${INK}" stroke-width="4"/><path d="M48 28H92V42A22 22 0 0 1 48 42Z" fill="#FFD23F" ${TK4}/><path d="${star5(70,42,9,4)}" fill="#fff"/>
 <rect x="64" y="62" width="12" height="12" fill="#FFD23F" ${TK3}/><rect x="52" y="72" width="36" height="12" rx="3" fill="#FFB020" ${TK3}/>
 <path class="tw" d="${star4(30,24,7)}" fill="#FFE066" stroke="${INK}" stroke-width="2"/><path class="tw" style="animation-delay:.6s" d="${star4(112,40,6)}" fill="#FFE066" stroke="${INK}" stroke-width="2"/></svg>`}
function bTree(){
 const n=9,A=[[100,118],[180,104],[140,62],[206,160],[74,166],[150,140],[118,182],[184,194],[62,128]],C=[[140,112,84],[76,152,58],[204,152,58],[100,72,54],[180,74,54],[140,176,62]];
 return `<svg viewBox="0 0 280 300">${twSh(140,290,70)}<path d="M122 290C128 250 126 214 116 186L164 186C154 214 152 250 158 290Z" fill="#9A6440" ${TK4}/><path d="M124 290q-14-2-22 6M156 290q14-2 22 6" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
 <g class="cn">${C.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+4}" fill="${INK}"/>`).join('')}${C.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#4CBF5A"/>`).join('')}${C.map(([x,y,r])=>`<circle cx="${(x-r*.3).toFixed(0)}" cy="${(y-r*.32).toFixed(0)}" r="${(r*.42).toFixed(0)}" fill="#6FD879"/>`).join('')}
 ${A.slice(0,n).map(([x,y],i)=>miniApple(x,y,i===4?'#FFC62E':'#FF4D5E',1.7,(i*23)%40-20)).join('')}</g></svg>`;
}
function bFountain(){return `<svg viewBox="0 0 240 200"><ellipse cx="120" cy="158" rx="112" ry="44" fill="${INK}" opacity=".1"/>
 <ellipse cx="120" cy="150" rx="106" ry="44" fill="#E6DDCF" ${TK4}/><ellipse cx="120" cy="146" rx="90" ry="33" fill="#7FDBFF" ${TK3}/><ellipse class="rip" cx="120" cy="146" rx="40" ry="14" fill="none" stroke="#fff" stroke-width="3"/>
 <circle cx="84" cy="152" r="4" fill="#FFD23F" stroke="${INK}" stroke-width="1.6"/><circle cx="160" cy="140" r="4" fill="#FFD23F" stroke="${INK}" stroke-width="1.6"/><circle cx="146" cy="160" r="4" fill="#FFD23F" stroke="${INK}" stroke-width="1.6"/>
 <path d="M108 146V78H132V146Z" fill="#E6DDCF" ${TK4}/><ellipse cx="120" cy="78" rx="42" ry="13" fill="#E6DDCF" ${TK4}/><ellipse cx="120" cy="76" rx="32" ry="8" fill="#7FDBFF"/>
 <g class="spr" fill="none" stroke="#C9F2FF" stroke-linecap="round"><path d="M120 74V26" stroke-width="8"/><path d="M120 30C104 16 88 40 84 72M120 30C136 16 152 40 156 72" stroke-width="5"/><path d="M80 82Q72 110 70 140M160 82Q168 110 170 140" stroke-width="5"/></g>
 <circle cx="120" cy="22" r="7" fill="#E8FAFF"/></svg>`}
function bPool(){const B=[[110,70,'#FF5C8A'],[160,94,'#FFD23F'],[214,64,'#2CCB6C'],[250,92,'#8E6BFF'],[84,96,'#2FB0FF']];return `<svg viewBox="0 0 340 160">
 <ellipse cx="170" cy="84" rx="166" ry="74" fill="${INK}" opacity=".1"/><ellipse cx="170" cy="80" rx="164" ry="72" fill="#F2E6CF" ${TK4}/><ellipse cx="170" cy="80" rx="146" ry="58" fill="#3FB8F0" ${TK3}/><ellipse cx="170" cy="86" rx="128" ry="44" fill="#5CCBF7"/>
 <path class="wv" d="M70 70q12-6 24 0t24 0M200 104q12-6 24 0t24 0M150 52q12-6 24 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
 ${B.map(([x,y,c],i)=>`<g class="bob" style="animation-delay:${-i*.45}s"><circle cx="${x}" cy="${y}" r="13" fill="${c}" stroke="${INK}" stroke-width="3"/><ellipse cx="${x-4}" cy="${y-5}" rx="4.5" ry="3" fill="#fff" opacity=".85"/></g>`).join('')}
 <path d="M290 54v32M304 52v32M290 62h14M290 76h14" stroke="#A9A9BC" stroke-width="4" stroke-linecap="round"/></svg>`}
const BART={school:bSchool,boutique:bBoutique,gacha:bGacha,museum:bMuseum,house:bHouse,stage:bStage,box:bBox,tower:bTower,tree:bTree,fountain:bFountain,pool:bPool};
function dSVG(k,v,bw,bd){
 if(BOXH[k])return boxSVG(k,v,bw,bd);
 const blob=(C,g)=>C.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+3}" fill="${INK}"/>`).join('')+C.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${g}"/>`).join('');
 switch(k){
  case 'tree':{const g=['#4CBF5A','#41B356','#5DC968'][v%3],h=['#74DA7E','#63CB70','#86E28F'][v%3];return{w:90,h:112,ax:45,ay:104,s:`<svg viewBox="0 0 90 112"><ellipse cx="45" cy="104" rx="25" ry="7" fill="${INK}" opacity=".14"/><path d="M39 104V70h12v34z" fill="#9A6440" ${TK3}/>${blob([[45,40,28],[27,58,21],[63,58,21]],g)}<circle cx="36" cy="30" r="11" fill="${h}"/>${v%4===1?`<circle cx="58" cy="52" r="4.5" fill="#FF8FB1" stroke="${INK}" stroke-width="2"/><circle cx="30" cy="64" r="4.5" fill="#fff" stroke="${INK}" stroke-width="2"/>`:''}</svg>`}}
  case 'pine':return{w:80,h:120,ax:40,ay:112,s:`<svg viewBox="0 0 80 120"><ellipse cx="40" cy="112" rx="22" ry="6" fill="${INK}" opacity=".14"/><path d="M35 112V86h10v26z" fill="#8A5A34" ${TK3}/><path d="M40 30L72 92H8Z" fill="#2E9B5A" ${TK3}/><path d="M40 10L64 62H16Z" fill="#38AE66" ${TK3}/><path d="M40 12L50 34" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/></svg>`};
  case 'bush':return{w:70,h:46,ax:35,ay:40,s:`<svg viewBox="0 0 70 46"><ellipse cx="35" cy="40" rx="28" ry="6" fill="${INK}" opacity=".13"/>${blob([[21,28,13],[35,21,15],[49,28,13]],'#4CBF5A')}<circle cx="30" cy="17" r="5" fill="#74DA7E"/>${v%3===0?`<circle cx="46" cy="24" r="3.6" fill="#FF8FB1"/><circle cx="24" cy="30" r="3.6" fill="#FFD23F"/>`:''}</svg>`};
  case 'lamp':return{w:34,h:112,ax:17,ay:106,s:`<svg viewBox="0 0 34 112"><circle class="lg" cx="17" cy="19" r="17" fill="#FFE98A"/><ellipse cx="17" cy="106" rx="9" ry="3" fill="${INK}" opacity=".15"/><rect x="14.5" y="24" width="5" height="82" rx="2" fill="#4A4560"/><path d="M9 106h16" stroke="#4A4560" stroke-width="5" stroke-linecap="round"/><path d="M7 26h20l-4-14H11z" fill="#FFF4C2" ${TK3}/><path d="M9 12h16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></svg>`};
  case 'bench':return{w:72,h:46,ax:36,ay:42,s:`<svg viewBox="0 0 72 46"><ellipse cx="36" cy="42" rx="30" ry="4" fill="${INK}" opacity=".13"/><rect x="6" y="6" width="60" height="12" rx="3" fill="#E2934E" ${TK3}/><path d="M12 32v10M60 32v10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><rect x="4" y="22" width="64" height="10" rx="3" fill="#F0A860" ${TK3}/></svg>`};
  case 'palm':{const F=[[-58,-2],[-40,-30],[0,-42],[40,-28],[54,8]].map(([dx,dy])=>`<path d="M70 48Q${70+dx/2} ${48+dy-20} ${70+dx} ${48+dy}Q${70+dx/2} ${48+dy/2+4} 70 48Z" fill="#3DBE6B" ${TK3}/>`).join('');return{w:130,h:160,ax:58,ay:152,s:`<svg viewBox="0 0 130 160"><ellipse cx="58" cy="152" rx="22" ry="6" fill="${INK}" opacity=".14"/><path d="M50 152C52 118 58 84 66 52L76 54C70 86 64 120 64 152Z" fill="#B98552" ${TK3}/>${F}<circle cx="64" cy="56" r="6" fill="#8A5A34" ${TK3}/><circle cx="76" cy="58" r="6" fill="#8A5A34" ${TK3}/></svg>`}}
  case 'boat':return{w:120,h:90,ax:60,ay:74,cls:'bob',s:`<svg viewBox="0 0 120 90"><path d="M14 58H106L94 80H26Z" fill="#FF5C8A" ${TK3}/><path d="M20 66H100" stroke="#fff" stroke-width="4"/><path d="M60 58V8" stroke="${INK}" stroke-width="4"/><path d="M62 10L96 52H62Z" fill="#fff" ${TK3}/><path d="M58 18L32 52H58Z" fill="#FFD23F" ${TK3}/></svg>`};
 }
}
/* ---------- ひろびろ フィールド：大きな 障害物を まばらに おく ----------
   かべ（wall）・コンテナ（crate）・ブロック（block）・木の かたまり・しげみ。
   [種類, x, y, v, はば, おくゆき]（x,y は 足もとの まんなか） */
const BOXH={wall:66,crate:78,block:58,hedge:124};
function boxCol(k,v){return k==='hedge'?['#8EDD84','#4CB85A','#36994A']:k==='wall'?['#F7C29C','#E39466','#C9744A']:k==='crate'?[['#7FD3FF','#2FB0FF','#1C8FD6'],['#FFC2D6','#FF7FA8','#E25A88'],['#FFE68A','#FFC21A','#E0A200'],['#8AE5A8','#2CCB6C','#1FA556'],['#C9B6FF','#8E6BFF','#6E4FE0']][v%5]:[['#FFFFFF','#E4DDF0','#C7BEDA'],['#FFF3C9','#FFD966','#E8B830'],['#D6F5FF','#9ADFF7','#6CC4E6']][v%3]}
function boxSVG(k,v,w,d){
 const h=BOXH[k],W=w+8,H=d+h+10,C=boxCol(k,v),x0=4,y0=4;let det='';
 if(k==='wall'){for(let yy=y0+d+16;yy<y0+d+h;yy+=16)det+=`<path d="M${x0} ${yy}h${w}" stroke="${C[2]}" stroke-width="2.5"/>`;
  let r=0;for(let yy=y0+d;yy<y0+d+h-2;yy+=16,r++)for(let xx=x0+(r%2?14:28);xx<x0+w-6;xx+=28)det+=`<path d="M${xx} ${yy}v16" stroke="${C[2]}" stroke-width="2.5"/>`}
 else if(k==='crate'){const n=Math.max(2,Math.round(w/26));for(let i=1;i<n;i++){const xx=x0+w*i/n;det+=`<path d="M${xx.toFixed(1)} ${y0+d+6}v${h-12}" stroke="${C[2]}" stroke-width="4" stroke-linecap="round"/>`}
  det+=`<path d="M${x0+8} ${y0+8}h${w-16}v${d-16}h${-(w-16)}z" fill="none" stroke="${C[2]}" stroke-width="3" opacity=".6"/>`}
 else if(k==='hedge'){for(let i=0;i<Math.round(w*h/700);i++){const xx=x0+6+((i*53+v*17)%Math.max(1,w-12)),yy=y0+d+6+((i*29+v*7)%Math.max(1,h-12));det+=`<circle cx="${xx}" cy="${yy}" r="6" fill="${C[0]}" opacity=".7"/>`}}
 else det=`<path d="M${x0+w/2} ${y0+d+h*.25}l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff" opacity=".8"/>`;
 return{w:W,h:H,ax:W/2,ay:H-6,s:`<svg viewBox="0 0 ${W} ${H}"><rect x="${x0+6}" y="${y0+d+h-6}" width="${w}" height="12" rx="6" fill="${INK}" opacity=".13"/><rect x="${x0}" y="${y0+d}" width="${w}" height="${h}" rx="5" fill="${C[1]}" ${TK3}/>${det}<rect x="${x0}" y="${y0}" width="${w}" height="${d}" rx="5" fill="${C[0]}" ${TK3}/></svg>`};
}
function openDecor(R,o){
 if(!o)return[];
 const K=FIELD.k||1,PZ=FIELD.plaza,st=(o.step||240)*K,SM=o.sm||58,D=[],tot=o.mix.reduce((a,m)=>a+m[1],0);
 const okPt=(x,y,m)=>landOK(x,y,-60)&&!(FIELD.keep||[]).some(r=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3])&&twStreetD(x,y)>m&&!twBusy(x,y,o.bm==null?40:o.bm)&&!(PZ&&Math.hypot(x-PZ.x,y-PZ.y)<270);
 const okBox=(x,y,w,d)=>[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].every(([a,b])=>okPt(x+a*w/2,y+b*d/2,SM));
 for(let gy=ISL.y-ISL.b+st*.5;gy<ISL.y+ISL.b;gy+=st)for(let gx=ISL.x-ISL.a+st*.5;gx<ISL.x+ISL.a;gx+=st){
  const x=Math.round(gx+(R()-.5)*st*.5),y=Math.round(gy+(R()-.5)*st*.5),r=R(),v=(R()*9)|0,hz=R()<.5;let q=R()*tot,k=o.mix[0][0];for(const[m,w]of o.mix){if((q-=w)<0){k=m;break}}
  if(r>o.fill)continue;
  if(k==='wall'){const L=Math.round(150+R()*150),w=hz?L:28,d=hz?28:L;if(okBox(x,y,w,d))D.push(['wall',x,y,v,w,d])}
  else if(k==='crate'){const w=hz?140:68,d=hz?68:140;if(okBox(x,y,w,d))D.push(['crate',x,y,v,w,d])}
  else if(k==='block'){const n=2+(v%2);for(let i=0;i<n;i++){const t=(i-(n-1)/2)*66,bx=Math.round(x+(hz?t:(R()-.5)*16)),by=Math.round(y+(hz?(R()-.5)*16:t));if(okBox(bx,by,58,58))D.push(['block',bx,by,v+i,58,58])}}
  else if(k==='trees'){const n=2+(v%3);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R(),tx=x+Math.cos(a)*72,ty=y+Math.sin(a)*58;if(okPt(tx,ty,SM+34))D.push([R()<o.pine?'pine':'tree',tx|0,ty|0,(R()*9)|0])}}
  else{const n=2+(v%2);for(let i=0;i<n;i++){const bx=x+(i-(n-1)/2)*92;if(okPt(bx,y,SM+26))D.push(['bush',bx|0,y,v])}}
 }
 return D;
}
function twDecor(){
 if(FIELD.walls)return FIELD.walls.slice();
 if(FIELD.floors)return openDecor(rng(41),FIELD.open);
 if(FIELD.gen)return genDecor();
 const R=rng(23),D=[['lamp',770,512],['lamp',1230,512],['lamp',446,1008],['lamp',896,1008],['lamp',1556,1008],['lamp',446,1390],['lamp',1104,1390],['lamp',1556,1390],['lamp',612,760],['lamp',1388,760],
  ['bench',880,646],['bench',1120,646],['bench',660,1404],['palm',196,436],['palm',1806,436],['palm',178,1450],['palm',1828,1460],['palm',880,1612],['palm',1128,1608],['boat',1092,1672]];
 const K=FIELD.k||1,PZ=FIELD.plaza;D.forEach(d=>{d[1]=Math.round(d[1]*K);d[2]=Math.round(d[2]*K)});
 D.push(...openDecor(R,FIELD.open));
 return D;
}
const avPair=(a,eq,o)=>`<div class="mv-f">${avSVG(a,{eq,...(o||{})})}</div><div class="mv-k">${avSVG(a,{eq,back:true})}</div>`;
const mvHTML=(id,cls,inner,name)=>`<div class="mv ${cls}" id="${id}"><div class="mv-b">${inner}</div>${name?`<span class="mv-n">${name}</span>`:''}<p class="mv-s"></p></div>`;
function setSprite(o,opt){const f=o.el&&o.el.querySelector('.mv-f');if(f)f.innerHTML=avSVG(o.a,{eq:o.eq,...(opt||{})})}
function setMv(o,vx,vy,w){
 const el=o.el,sd=w&&Math.abs(vx)>Math.abs(vy)*.35?(vx<0?'lf':'rt'):(o.look||''),up=!!(w&&vy<-Math.abs(vx)*.8);
 if(o._w!==w){el.classList.toggle('walk',w);o._w=w}
 if(o._u!==up){el.classList.toggle('up',up);o._u=up}
 if(o._s!==sd){el.classList.remove('lf','rt');if(sd)el.classList.add(sd);o._s=sd}
 el.style.transform=`translate3d(${(o.x-o.cx).toFixed(1)}px,${(o.y-o.fo).toFixed(1)}px,0)`;
 el.style.zIndex=o.z||Math.round(o.y);
}

/* ================= フィールドえらび =================
   town＝まなびタウン（もとの町）。city / forest は 道の あみめ と ブロックから 作る（乱数は固定＝どの端末でも 同じ）。 */
const TOWN_SRC={NODES,EDGES,PLAZA,PLACES,ISL:{...ISL}};
const FIELDS=[
 {id:'town',n:'まなびタウン',size:'ふつう',d:'いつもの 町。道も ひろびろ',k:1.5,W:2000,H:1700,pier:true,plaza:{x:1000,y:760},center:[1000,900],busy:[[1060,980,1380,1130]],items:8,pits:3,npc:8,cpMul:1,open:{fill:.9,step:160,sm:40,bm:10,pine:.25,mix:[['wall',.26],['crate',.22],['block',.2],['trees',.22],['bush',.1]]}},
 {id:'city',n:'まなびシティ',size:'ひろい',d:'町が 大きく なった！ 道が いっぱい',k:1.35,W:3000,H:2550,gen:{seed:31,ISL:{x:1500,y:1300,a:1330,b:1000},
   xs:[400,860,1300,1700,2140,2600],ys:[520,940,1360,1780,2160],drop:.12,step:66,keep:.42,pine:.2,bush:.25,lamps:.55,
   places:[['school',2,0],['boutique',1,0],['gacha',3,0],['museum',0,1],['house',1,1],['fountain',2,1],['stage',3,1],['pool',4,1],['tree',0,2],['box',1,2],['tower',3,2],['house',4,2,'みんなのいえ'],['gacha',2,2,'りんごガチャ2号店'],['house',2,3,'となりのいえ']]},
   center:[1500,1360],items:12,pits:5,npc:12,cpMul:1.5,open:{fill:.75,step:200,sm:50,bm:30,pine:.2,mix:[['wall',.3],['crate',.3],['block',.2],['trees',.14],['bush',.06]]}},
 {id:'forest',n:'もりの公園',size:'とてもひろい',d:'木が いっぱい。かくれんぼ みたいに にげろ！',k:1.3,W:3600,H:3060,grass:'#7FCF5E',grassEdge:'#62B64A',gen:{seed:57,ISL:{x:1800,y:1560,a:1620,b:1240},
   xs:[380,840,1300,1800,2300,2760,3220],ys:[560,1020,1480,1940,2420],drop:.3,step:70,keep:.56,pine:.45,bush:.25,lamps:.15,
   places:[['house',2,0,'もりの小屋'],['tower',4,0,'みはらし台'],['pool',1,1,'みずうみ'],['tree',3,1,'おおきな りんごの木'],['stage',4,1,'もりのステージ'],['pool',5,2,'しずかな池'],['museum',2,2,'しぜん博物館'],['box',3,3,'こうばん'],['fountain',1,3,'わきみず'],['house',4,3,'きこりの いえ']]},
   center:[1800,1480],items:14,pits:6,npc:14,cpMul:1.8,open:{fill:.62,pine:.45,mix:[['wall',.12],['crate',.06],['block',.1],['trees',.52],['bush',.2]]}},
 {id:'open',n:'まっさら広場',size:'ひろい',d:'障害物 なし！ 足の はやさと ダッシュで 勝負',k:1,W:3000,H:2400,grass:'#9BDD72',grassEdge:'#7CC85A',
   gen:{seed:71,ISL:{x:1500,y:1200,a:1320,b:1000},xs:[500,1000,1500,2000,2500],ys:[500,900,1300,1700],drop:0,places:[],noRoads:true,noDecor:true},
   center:[1500,1200],items:12,pits:4,npc:12,cpMul:1.4},
 {id:'maze',n:'めいろの庭',size:'ひろい',d:'いけがきの めいろ。まがり角で ばったり！',k:1,W:3600,H:3000,noRoadDraw:true,
   maze:{seed:88,cols:9,rows:7,cell:290,loop:.14},center:[1800,1500],items:12,pits:2,npc:12,cpMul:1.4},
 {id:'bldg',n:'まなびビル',size:'4かいだて',d:'かいだんで 上へ 下へ！ 4かいだての ビル',k:1,W:3440,H:2640,floors:{},
   center:[860,660],items:12,pits:2,npc:12,cpMul:1.5,open:{fill:.62,step:230,sm:46,bm:0,pine:0,mix:[['wall',.4],['crate',.3],['block',.3]]}}
];
let FIELD=null;
function genField(f){
 const c=f.gen,R=rng(c.seed),N={},key=(i,j)=>'g'+i+'_'+j,I=c.ISL;
 const inI=(x,y,da)=>(Math.abs(x-I.x)/(I.a+da))**5+(Math.abs(y-I.y)/(I.b+da))**5<=1;
 c.xs.forEach((x,i)=>c.ys.forEach((y,j)=>{if(inI(x,y,-110))N[key(i,j)]=[x,y]}));
 const cand=[];c.xs.forEach((x,i)=>c.ys.forEach((y,j)=>{const a=key(i,j);if(!N[a])return;for(const b of[key(i+1,j),key(i,j+1)])if(N[b])cand.push([a,b])}));
 const conn=es=>{const adj={};es.forEach(([a,b])=>{(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)});const ks=Object.keys(N),seen=new Set([ks[0]]),q=[ks[0]];while(q.length){const n=q.shift();for(const m of adj[n]||[])if(!seen.has(m)){seen.add(m);q.push(m)}}return seen.size===ks.length};
 let E=cand.slice(),drop=Math.round(cand.length*c.drop);
 for(const e of cand.map(e=>[R(),e]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])){if(drop<=0)break;const t=E.filter(x=>x!==e);if(conn(t)){E=t;drop--}}
 const T=Object.fromEntries(TOWN_SRC.PLACES.map(p=>[p.id,p])),P=[];let plaza=null;
 c.places.forEach(([k,i,j,n],idx)=>{
  const t=T[k],x=Math.round((c.xs[i]+c.xs[i+1])/2),cy=Math.round((c.ys[j]+c.ys[j+1])/2),round=!!t.r;
  const y=round?cy:c.ys[j+1]-48,nk=N[key(i,j+1)]?key(i,j+1):Object.keys(N)[0];
  P.push({...t,id:k+idx,k,n:n||t.n,x,y,dx:x,dy:c.ys[j+1]+2,node:nk,...(round?{cx:x,cy}:{})});
  if(k==='fountain'&&!plaza)plaza={x,y:cy};
 });
 if(c.noRoads)E=[];
 return{NODES:N,EDGES:E,PLAZA:new Set(),PLACES:P,ISL:I,plaza};
}
/** 位置だけを k 倍に 広げる（建物・木の 大きさは そのまま ＝ 間かくが ひろがる） */
function scaleSrc(b,k){
 const r=v=>Math.round(v*k),N={};for(const key in b.NODES)N[key]=[r(b.NODES[key][0]),r(b.NODES[key][1])];
 const P=b.PLACES.map(p=>{const q={...p,x:r(p.x),y:r(p.y),dx:r(p.dx),dy:r(p.dy)};if(p.cx!=null){q.cx=r(p.cx);q.cy=r(p.cy)}return q});
 return{NODES:N,EDGES:b.EDGES,PLAZA:b.PLAZA,PLACES:P,ISL:{x:r(b.ISL.x),y:r(b.ISL.y),a:r(b.ISL.a),b:r(b.ISL.b)},plaza:b.plaza?{x:r(b.plaza.x),y:r(b.plaza.y)}:null};
}
/** フィールドを きりかえる（つぎに buildFieldHTML / ensureSolid で 作りなおされる） */
function setField(id){
 const f=FIELDS.find(x=>x.id===id)||FIELDS[0];if(FIELD&&FIELD.id===f.id)return FIELD;
 const k=f.k||1,base=f.maze?(f._g||(f._g=genMaze(f))):f.floors?(f._g||(f._g=genBldg(f))):f.gen?(f._g||(f._g=genField(f))):{...TOWN_SRC,plaza:f.plaza},src=f._s||(f._s=scaleSrc(base,k));
 TWW=Math.round(f.W*k);TWH=Math.round(f.H*k);ISL=src.ISL;NODES=src.NODES;EDGES=src.EDGES;PLAZA=src.PLAZA;PLACES=src.PLACES;PL=Object.fromEntries(PLACES.map(p=>[p.id,p]));mkAdj();
 FIELD={...f,k,center:[Math.round(f.center[0]*k),Math.round(f.center[1]*k)],busy:(f.busy||[]).map(r=>r.map(v=>Math.round(v*k))),plaza:src.plaza,pier:f.pier?[Math.round(1000*k),Math.round(1584*k)]:null};
 {const X=base.extra||{};FIELD.walls=X.walls||null;FIELD.floors=X.floors||null;FIELD.land=X.land||null;FIELD.solids=X.solids||null;FIELD.portals=X.portals||null;FIELD.keep=X.keep||null}
 TW.solid=[];TW.grid=null;
 return FIELD;
}
/** 広いフィールドの 木・街灯・ヤシの木・ボート */
function genDecor(){
 const c=FIELD.gen,R=rng(c.seed+7),D=[],PZ=FIELD.plaza;
 for(const k in NODES){if(c.noDecor||R()>(c.lamps||0))continue;const[nx,ny]=NODES[k],x=nx+(R()<.5?-50:50),y=ny-46;if(twStreetD(x,y)>40&&!twBusy(x,y,10)&&inIsl(x,y,-30))D.push(['lamp',x,y])}
 for(let i=0;i<26;i++){const t=i/26*Math.PI*2+R()*.1,[x,y]=islPt(t,-60,0);if(R()<.55&&twStreetD(x,y)>70)D.push(['palm',x|0,y|0])}
 for(let i=0;i<3;i++){const[x,y]=islPt(R()*Math.PI*2,150,0);D.push(['boat',x|0,y|0])}
 D.push(...openDecor(R,FIELD.open));
 return D;
}
setField('town');

/* ===================== めいろ ===================== */
function genMaze(f){
 const c=f.maze,R=rng(c.seed),C=c.cols,Rw=c.rows,S=c.cell,ox=Math.round((f.W-C*S)/2),oy=Math.round((f.H-Rw*S)/2),T=26;
 const key=(i,j)=>'m'+i+'_'+j,N={},E=[],walls=[],k2=(a,b,c2,d)=>(a<c2||(a===c2&&b<d))?a+','+b+'|'+c2+','+d:c2+','+d+'|'+a+','+b;
 for(let i=0;i<C;i++)for(let j=0;j<Rw;j++)N[key(i,j)]=[ox+i*S+S/2,oy+j*S+S/2];
 const open=new Set(),seen=new Set(['0,0']),st=[[0,0]];
 while(st.length){const[i,j]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[i+a,j+b]).filter(([a,b])=>a>=0&&b>=0&&a<C&&b<Rw&&!seen.has(a+','+b));
  if(!nb.length){st.pop();continue}const[a,b]=nb[Math.floor(R()*nb.length)];open.add(k2(i,j,a,b));seen.add(a+','+b);st.push([a,b])}
 for(let i=0;i<C;i++)for(let j=0;j<Rw;j++){if(i<C-1&&R()<c.loop)open.add(k2(i,j,i+1,j));if(j<Rw-1&&R()<c.loop)open.add(k2(i,j,i,j+1))} // ぐるっと まわれる 道も すこし
 for(let i=0;i<C;i++)for(let j=0;j<Rw;j++){
  if(i<C-1){if(open.has(k2(i,j,i+1,j)))E.push([key(i,j),key(i+1,j)]);else walls.push(['hedge',ox+(i+1)*S,oy+j*S+S/2,i+j,T,S+T])}
  if(j<Rw-1){if(open.has(k2(i,j,i,j+1)))E.push([key(i,j),key(i,j+1)]);else walls.push(['hedge',ox+i*S+S/2,oy+(j+1)*S,i+j,S+T,T])}}
 const mi=Math.floor(C/2),mj=Math.floor(Rw/2);
 for(let i=0;i<C;i++)if(i!==mi){walls.push(['hedge',ox+i*S+S/2,oy,i,S+T,T]);walls.push(['hedge',ox+i*S+S/2,oy+Rw*S,i,S+T,T])}
 for(let j=0;j<Rw;j++)if(j!==mj){walls.push(['hedge',ox,oy+j*S+S/2,j,T,S+T]);walls.push(['hedge',ox+C*S,oy+j*S+S/2,j,T,S+T])}
 const g=150,X1=ox-g,X2=ox+C*S+g,Y1=oy-g,Y2=oy+Rw*S+g,XM=ox+mi*S+S/2,YM=oy+mj*S+S/2;
 const ring=[['rTL',X1,Y1],['rT',XM,Y1],['rTR',X2,Y1],['rR',X2,YM],['rBR',X2,Y2],['rB',XM,Y2],['rBL',X1,Y2],['rL',X1,YM]];
 ring.forEach(([k,x,y])=>N[k]=[x,y]);ring.forEach(([k],i)=>E.push([k,ring[(i+1)%8][0]]));
 E.push(['rT',key(mi,0)],['rB',key(mi,Rw-1)],['rL',key(0,mj)],['rR',key(C-1,mj)]);
 return{NODES:N,EDGES:E,PLAZA:new Set(),PLACES:[],ISL:{x:f.W/2,y:f.H/2,a:C*S/2+g+260,b:Rw*S/2+g+260},plaza:null,extra:{walls}};
}

/* ===================== 4かいだての ビル =====================
   あそぶ 座標では 4つの フロアを 2×2 に ならべて おく（ルール・通信は いつもと 同じ）。
   3Dでは かさねて 表示し、かいだんの 上の はしで 上の フロアへ（下りは 穴の ふちで 下へ）うつる。 */
function genBldg(f){
 const F={n:4,L:1400,D:1000,G:320,M:160,H:150,SW:150,R0:300,R1:700};
 F.ox=i=>F.M+(i%2)*(F.L+F.G);F.oy=i=>F.M+Math.floor(i/2)*(F.D+F.G);
 F.stairs=[];for(let i=0;i<F.n-1;i++)F.stairs.push({f:i,ax:i%2?110:F.L-260});
 const N={},E=[],solids=[],portals=[],keep=[],W=(i,lx,ly)=>[F.ox(i)+lx,F.oy(i)+ly];
 const cols=[360,700,1040],rows=[160,500,840];
 for(let i=0;i<F.n;i++){cols.forEach((x,c)=>rows.forEach((y,r)=>{N[`f${i}_${c}${r}`]=W(i,x,y)}));
  cols.forEach((x,c)=>rows.forEach((y,r)=>{if(c<2)E.push([`f${i}_${c}${r}`,`f${i}_${c+1}${r}`]);if(r<2)E.push([`f${i}_${c}${r}`,`f${i}_${c}${r+1}`])}))}
 const near2=(i,x,y)=>Object.keys(N).filter(k=>k.startsWith(`f${i}_`)).sort((a,b)=>Math.hypot(N[a][0]-x,N[a][1]-y)-Math.hypot(N[b][0]-x,N[b][1]-y)).slice(0,2);
 const rect=(fl,x1,y1,x2,y2)=>{const[X,Y]=W(fl,0,0);return{t:'r',x1:X+x1,y1:Y+y1,x2:X+x2,y2:Y+y2}};
 for(const st of F.stairs){const i=st.f,j=i+1,ax=st.ax,cx=ax+F.SW/2,{R0,R1,SW}=F,[X0,Y0]=W(i,0,0),[X1,Y1]=W(j,0,0);
  const b=`s${i}b`,t=`s${i}t`,a=`s${i}a`;N[b]=W(i,cx,R0-90);N[t]=W(i,cx,R1-55);N[a]=W(j,cx,R1+90);
  near2(i,N[b][0],N[b][1]).forEach(k=>E.push([b,k]));E.push([b,t],[t,a]);near2(j,N[a][0],N[a][1]).forEach(k=>E.push([a,k]));
  solids.push(rect(i,ax-16,R0+60,ax,R1+18),rect(i,ax+SW,R0+60,ax+SW+16,R1+18),rect(i,ax-16,R1,ax+SW+16,R1+18)); // かいだんの 手すりと うら
  solids.push(rect(j,ax-12,R0-12,ax+SW+12,R1-18)); // 上の フロアの 穴
  portals.push({x1:X0+ax,x2:X0+ax+SW,y1:Y0+R1-22,y2:Y0+R1,dx:X1-X0,ty:Y1+R1+30,from:i,to:j});  // のぼる
  portals.push({x1:X1+ax,x2:X1+ax+SW,y1:Y1+R1-18,y2:Y1+R1+4,dx:X0-X1,ty:Y0+R1-40,from:j,to:i}); // おりる
  keep.push([X0+ax-70,Y0+R0-180,X0+ax+SW+70,Y0+R1+70],[X1+ax-70,Y1+R0-70,X1+ax+SW+70,Y1+R1+170]);
 }
 const land=(x,y,d=0)=>{for(let i=0;i<F.n;i++){const X=F.ox(i),Y=F.oy(i);if(x>X-d&&x<X+F.L+d&&y>Y-d&&y<Y+F.D+d)return true}return false};
 const TW_=2*F.M+2*F.L+F.G,TH_=2*F.M+2*F.D+F.G;
 return{NODES:N,EDGES:E,PLAZA:new Set(),PLACES:[],ISL:{x:TW_/2,y:TH_/2,a:TW_/2,b:TH_/2},plaza:null,extra:{floors:F,land,solids,portals,keep}};
}
/** いま 何かい？（0〜） */
function fieldFloor(x,y){const F=FIELD&&FIELD.floors;if(!F)return 0;const c=x>F.M+F.L+F.G/2?1:0,r=y>F.M+F.D+F.G/2?1:0;return Math.min(F.n-1,r*2+c)}
/** あそぶ 座標 → 3Dの 位置 [x, 高さ, z]（flat＝先生の 全体ビューは ならべた まま） */
function to3D(x,y,flat){const F=FIELD&&FIELD.floors;if(!F||flat)return[x,0,y];const f=fieldFloor(x,y),lx=x-F.ox(f),ly=y-F.oy(f);let h=f*F.H;
 for(const s of F.stairs)if(s.f===f&&lx>=s.ax&&lx<=s.ax+F.SW&&ly>=F.R0&&ly<=F.R1){h+=(ly-F.R0)/(F.R1-F.R0)*F.H;break}
 return[F.M+lx,h,F.M+ly]}
/** かいだんの はしに きたら 上・下の フロアへ */
function fieldPortal(e){const P=FIELD&&FIELD.portals;if(!P)return false;for(const p of P)if(e.x>p.x1&&e.x<p.x2&&e.y>p.y1&&e.y<p.y2){e.x+=p.dx;e.y=p.ty;return true}return false}
/** AI：ちがう フロアの 目的地なら、近くの かいだんの はしを めざす */
function portalAim(x,y,tx,ty){const P=FIELD&&FIELD.portals;if(!P)return null;const a=fieldFloor(x,y),b=fieldFloor(tx,ty);if(a===b)return null;const w=b>a?a+1:a-1;
 for(const p of P)if(p.from===a&&p.to===w){const cx=(p.x1+p.x2)/2,cy=(p.y1+p.y2)/2;if(Math.hypot(cx-x,cy-y)<260)return[cx,cy]}return null}
/** 2D・ミニマップ用の ビルの 絵 */
function bldgGround(){const F=FIELD.floors,FC=['#FFF1D6','#DDF5E4','#E9E1FA','#FFE2D6'];let s='';
 for(let i=0;i<F.n;i++){const X=F.ox(i),Y=F.oy(i);s+=`<rect x="${X}" y="${Y}" width="${F.L}" height="${F.D}" rx="18" fill="${FC[i%4]}" stroke="${INK}" stroke-width="8"/><text x="${X+40}" y="${Y+100}" font-family="Mochiy Pop One,sans-serif" font-size="90" fill="${INK}" opacity=".35">${i+1}F</text>`}
 for(const st of F.stairs)for(const fl of[st.f,st.f+1])s+=`<rect x="${F.ox(fl)+st.ax}" y="${F.oy(fl)+F.R0}" width="${F.SW}" height="${F.R1-F.R0}" fill="${fl===st.f?'#FFC94D':'#6E6684'}" stroke="${INK}" stroke-width="5"/>`;
 return `<svg class="tw-gr" viewBox="0 0 ${TWW} ${TWH}" width="${TWW}" height="${TWH}" aria-hidden="true"><rect width="${TWW}" height="${TWH}" fill="#8CD86A"/>${s}</svg>`}
