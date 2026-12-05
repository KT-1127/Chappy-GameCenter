/* avatar.js ─ じぶんでつくるキャラ（トモダチコレクションみたいに、パーツを組み合わせてつくる）
   avSVG(a,{eq,mood,pose,back,crop}) … キャラの SVG。a＝顔や体のデータ（data.js の ME0 と同じ形）、eq＝きているもの
     mood: normal/happy/fever/sad/shock/wink/sleep  pose: wave/cheer  back: 後ろすがた  crop: head/bust/eyes/mouth
   openMaker() … キャラづくり画面 */
const AVB='-20 -50 240 310';
const AK=`stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
/* 顔の形（中心 100,88。W＝顔の横はば半分） */
const AVSH={
 round:{W:56,d:'M44 88a56 54 0 1 0 112 0a56 54 0 1 0 -112 0Z'},
 oval:{W:50,d:'M50 88a50 58 0 1 0 100 0a50 58 0 1 0 -100 0Z'},
 wide:{W:62,d:'M38 90a62 50 0 1 0 124 0a62 50 0 1 0 -124 0Z'},
 square:{W:54,d:'M46 64Q46 34 76 34H124Q154 34 154 64V112Q154 142 124 142H76Q46 142 46 112Z'},
 sharp:{W:56,d:'M100 32C138 32 156 58 156 86C156 114 136 134 114 143Q100 148 86 143C64 134 44 114 44 86C44 58 62 32 100 32Z'}
};
/* かみがた。b＝頭のうしろ、f＝前がみ、bk＝後ろすがたで上に描くもの */
function avHair(id,c){
 const P=d=>`<path d="${d}" fill="${c}" ${AK}/>`,sh='<path d="M66 44Q80 33 97 31" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="5" stroke-linecap="round"/>';
 const blob=cs=>cs.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+3.5}" fill="${INK}"/>`).join('')+cs.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
 const BANG='M40 94C36 48 64 26 100 26C136 26 164 48 160 94C156 84 152 74 148 66C128 70 72 70 52 66C48 74 44 84 40 94Z',CAP='M40 92C36 46 64 22 100 22C136 22 164 46 160 92Z';
 const tie=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#FF5C8A" stroke="${INK}" stroke-width="3"/>`;
 const SPIKY='M40 96L30 66L50 66L44 38L68 46L72 18L92 36L102 10L114 36L134 18L136 46L160 40L152 66L170 68L160 96C154 82 146 72 134 66C118 74 84 74 66 66C54 72 46 82 40 96Z';
 switch(id){
  case 'bob':return{b:P('M36 92C32 44 62 20 100 20C138 20 168 44 164 92L166 140C154 150 142 146 138 136L62 136C58 146 46 150 34 140Z'),f:P(BANG)+sh};
  case 'long':return{b:P('M38 90C30 40 64 18 100 18C136 18 170 40 162 90L172 204C152 214 132 208 124 198L76 198C68 208 48 214 28 204Z'),f:P('M40 98C34 48 66 24 100 24C134 24 166 48 160 98C152 78 140 64 122 58C106 72 80 76 62 72C54 80 46 88 40 98Z')+sh};
  case 'twin':return{b:P(CAP)+P('M50 64C20 62 6 100 12 142C16 170 30 186 42 180C34 156 34 124 54 96Z')+P('M150 64C180 62 194 100 188 142C184 170 170 186 158 180C166 156 166 124 146 96Z'),f:P(BANG)+tie(48,70)+tie(152,70)+sh,bk:tie(48,70)+tie(152,70)};
  case 'pony':return{b:P(CAP)+P('M126 34C174 24 194 76 182 126C176 152 160 164 150 156C164 126 162 86 136 62Z'),f:P('M40 96C36 50 66 26 100 26C134 26 164 50 160 96C154 80 146 70 138 62C122 70 100 70 84 60C72 68 58 72 50 70C46 78 42 86 40 96Z')+tie(134,40)+sh,bk:tie(134,40)};
  case 'spiky':return{b:'',f:P(SPIKY),bk:P(SPIKY)};
  case 'bun':return{b:`<circle cx="100" cy="20" r="21" fill="${c}" ${AK}/>`+P(CAP),f:P('M40 96C36 52 64 28 100 28C136 28 164 52 160 96C152 76 136 62 116 58C100 64 80 64 64 58C52 66 44 80 40 96Z')+sh};
  case 'center':return{b:P('M38 96C32 46 64 22 100 22C136 22 168 46 162 96L164 122C156 128 150 126 148 120L52 120C50 126 44 128 36 122Z'),f:P('M40 100C34 50 64 26 100 26C136 26 166 50 160 100C156 80 146 64 128 58C116 56 104 62 100 74C96 62 84 56 72 58C54 64 44 80 40 100Z')+sh};
  case 'afro':return{b:blob([[56,58,30],[100,40,36],[144,58,30],[38,94,22],[162,94,22],[72,30,22],[128,30,22]]),f:blob([[62,58,13],[81,52,14],[100,50,14],[119,52,14],[138,58,13]])};
  case 'sports':return{b:'',f:P('M42 90C38 50 64 30 100 30C136 30 162 50 158 90C155 78 151 70 146 64L54 64C49 70 45 78 42 90Z')+'<path d="M70 42Q86 35 100 34" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>'}; // スポーツがり
  case 'side':return{b:'',f:P('M40 98C34 50 64 24 100 24C136 24 166 50 160 98C157 84 153 74 148 66C134 58 116 56 98 60C84 54 66 56 54 66C48 74 44 86 40 98Z')+`<path d="M98 60C110 48 128 42 140 44" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>`+sh}; // よこわけ
  case 'mash':return{b:P('M36 100C30 46 62 20 100 20C138 20 170 46 164 100L162 112C154 115 150 110 150 104L50 104C50 110 46 115 38 112Z'),f:P('M38 100C32 50 62 22 100 22C138 22 168 50 162 100C160 90 158 82 156 76C140 71 60 71 44 76C42 82 40 90 38 100Z')+sh}; // マッシュ
  case 'up':return{b:'',f:P('M40 96C34 52 58 30 82 24C86 10 110 0 130 8C122 12 118 18 120 26C148 34 166 56 160 96C156 84 150 74 142 66C120 72 84 72 62 66C52 72 46 82 40 96Z')+sh}; // アップバング
  case 'messy':return{b:'',f:P('M40 98C34 50 64 24 100 24C136 24 166 50 160 98L151 80L145 90L137 68L125 82L117 66L105 80L97 64L87 80L79 66L69 84L61 70L53 88L47 76Z')+sh}; // くせっ毛
  case 'bozu':return{b:'',f:`<path d="M44 84C42 50 66 30 100 30C134 30 158 50 156 84C150 64 128 50 100 50C72 50 50 64 44 84Z" fill="${c}" fill-opacity=".85" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`};
  default:return{b:'',f:P('M40 98C34 52 62 24 100 24C138 24 166 52 160 98C156 86 150 74 142 66C126 72 106 72 90 64C80 72 64 74 56 68C50 76 44 86 40 98Z')+sh};
 }
}
/* 目。side＝-1 左目 / 1 右目 */
function avEye(t,x,y,s,col,side){
 const X=v=>f1(x+v*s),Y=v=>f1(y+v*s),hl=(dx=2.4,dy=-3)=>`<circle cx="${X(dx)}" cy="${Y(dy)}" r="${f1(2.1*s)}" fill="#fff"/>`;
 switch(t){
  case 'big':return `<ellipse cx="${x}" cy="${y}" rx="${f1(8.8*s)}" ry="${f1(10.8*s)}" fill="${INK}"/><ellipse cx="${x}" cy="${Y(1.8)}" rx="${f1(6.4*s)}" ry="${f1(7.8*s)}" fill="${col}"/><circle cx="${x}" cy="${Y(2.2)}" r="${f1(3.2*s)}" fill="${INK}"/><circle cx="${X(3)}" cy="${Y(-4)}" r="${f1(3.2*s)}" fill="#fff"/><circle cx="${X(-2.8)}" cy="${Y(4.6)}" r="${f1(1.7*s)}" fill="#fff"/>`;
  case 'maru':return `<circle cx="${x}" cy="${y}" r="${f1(9*s)}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${Y(1)}" r="${f1(4.4*s)}" fill="${col}"/><circle cx="${X(1.6)}" cy="${Y(-.6)}" r="${f1(1.5*s)}" fill="#fff"/>`;
  case 'tare':return `<ellipse cx="${x}" cy="${Y(1)}" rx="${f1(5.8*s)}" ry="${f1(7*s)}" fill="${col}"/>${hl(2,-2)}<path d="M${X(-8*side)} ${Y(-8)}Q${x} ${Y(-12)} ${X(9*side)} ${Y(-2)}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
  case 'tsuri':return `<ellipse cx="${x}" cy="${y}" rx="${f1(5.6*s)}" ry="${f1(7.2*s)}" fill="${col}" transform="rotate(${-14*side} ${x} ${y})"/>${hl(2,-2.4)}<path d="M${X(-8*side)} ${Y(-4)}Q${x} ${Y(-12)} ${X(9*side)} ${Y(-11)}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
  case 'sharp':return `<path d="M${X(-9)} ${y}Q${x} ${Y(-9)} ${X(9)} ${y}Q${x} ${Y(7)} ${X(-9)} ${y}Z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${hl(2,-1.6)}`;
  case 'sleepy':return `<path d="M${X(-8)} ${Y(-1)}H${X(8)}A${f1(8*s)} ${f1(7*s)} 0 0 1 ${X(-8)} ${Y(-1)}Z" fill="${col}"/><path d="M${X(-9.5)} ${Y(-1)}H${X(9.5)}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  case 'line':return `<path d="M${X(-8)} ${Y(1)}Q${x} ${Y(-3)} ${X(8)} ${Y(1)}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
  default:return `<ellipse cx="${x}" cy="${y}" rx="${f1(5.8*s)}" ry="${f1(7.6*s)}" fill="${col}"/>${hl()}<circle cx="${X(-2)}" cy="${Y(3.2)}" r="${f1(1.2*s)}" fill="#fff"/>`;
 }
}
function avMoodEye(m,x,y,s,side,base){
 switch(m){
  case 'happy':return `<path d="M${f1(x-8*s)} ${f1(y+2)}Q${x} ${f1(y-9*s)} ${f1(x+8*s)} ${f1(y+2)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  case 'fever':return `<path d="${star5(x,y,11*s,5*s)}" fill="#FFD23F" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  case 'shock':return `<circle cx="${x}" cy="${y}" r="${f1(9*s)}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${f1(2.6*s)}" fill="${INK}"/>`;
  case 'sleep':return `<path d="M${f1(x-8*s)} ${y}Q${x} ${f1(y+5*s)} ${f1(x+8*s)} ${y}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  case 'wink':return side<0?avMoodEye('happy',x,y,s,side,base):base;
  default:return base;
 }
}
function avBrow(t,x,y,s,col,side){
 if(t==='none')return '';const w=t==='thick'?5.8:t==='thin'?2:3.4,ix=f1(x-8*side*s),ox=f1(x+8*side*s);
 let iy=y+1,oy=y+1,cy=y-4;if(t==='up'){iy=y+3;oy=y-4;cy=y-2}else if(t==='down'){iy=y-4;oy=y+2;cy=y-4}
 return `<path d="M${ix} ${f1(iy)}Q${x} ${f1(cy)} ${ox} ${f1(oy)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
}
function avMouth(t){
 const R='#8A2F45';
 switch(t){
  case 'open':return `<path d="M88 115Q100 133 112 115Z" fill="${R}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M93 124Q100 129 107 124" fill="#FF8FAB"/>`;
  case 'big':return `<path d="M85 113Q100 139 115 113Z" fill="${R}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M92 127Q100 133 108 127" fill="#FF8FAB"/>`;
  case 'cat':return `<path d="M88 117Q94 124 100 118Q106 124 112 117" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  case 'teeth':return `<path d="M86 114Q100 132 114 114Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M89 118H111" stroke="${INK}" stroke-width="1.6"/>`;
  case 'line':return `<path d="M92 120H108" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  case 'o':return `<ellipse cx="100" cy="120" rx="4.5" ry="5.5" fill="${R}" stroke="${INK}" stroke-width="2.8"/>`;
  case 'tehe':return `<path d="M90 117Q100 126 110 117" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M103 121q3 7 8 2" fill="#FF8FAB" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  case 'frown':return `<path d="M92 124Q100 116 108 124" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
  default:return `<path d="M90 117Q100 127 110 117" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
 }
}
function avNose(t,sk){
 const c=shade(sk,-.3);
 if(t==='dot')return `<ellipse cx="100" cy="106" rx="2.6" ry="2" fill="${c}"/>`;
 if(t==='line')return `<path d="M101 100Q97 107 102 109" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
 if(t==='round')return `<path d="M95 107Q100 112 105 107" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
 return '';
}
function avCheek(t,W,sk){
 const L=100-(W-19),R=100+(W-19),y=111;
 if(t==='pink'||t==='red'){const o=t==='red'?.85:.55;return `<ellipse cx="${L}" cy="${y}" rx="9" ry="5.5" fill="#FF8FAB" opacity="${o}"/><ellipse cx="${R}" cy="${y}" rx="9" ry="5.5" fill="#FF8FAB" opacity="${o}"/>`+(t==='red'?`<path d="M${L-4} ${y-1}l3-3M${L+1} ${y-1}l3-3M${R-4} ${y-1}l3-3M${R+1} ${y-1}l3-3" stroke="#E2577D" stroke-width="1.6" stroke-linecap="round"/>`:'')}
 if(t==='freckle'){const c=shade(sk,-.35);return [[-4,-2],[2,1],[-1,4]].map(([dx,dy])=>`<circle cx="${L+dx}" cy="${y+dy}" r="1.6" fill="${c}"/><circle cx="${R-dx}" cy="${y+dy}" r="1.6" fill="${c}"/>`).join('')}
 return '';
}
function avEars(W,sk){return [-1,1].map(s=>{const x=100+s*(W+1);return `<circle cx="${x}" cy="97" r="9.5" fill="${sk}" ${AK}/><path d="M${x-s} 92q${s*4} 5 0 10" fill="none" stroke="${shade(sk,-.25)}" stroke-width="2.2" stroke-linecap="round"/>`}).join('')}
/* あたまのアイテム。b＝頭のうしろ、f＝前 */
function avHat(id,hc){
 const k=AK;
 switch(id){
  case 'ribbon':return{b:'',f:`<g transform="translate(140 42) rotate(16)"><path d="M0 0C-8-15-31-17-31 0C-31 15-8 15 0 0Z" fill="#FF4D7D" ${k}/><path d="M0 0C8-15 31-17 31 0C31 15 8 15 0 0Z" fill="#FF4D7D" ${k}/><circle r="7.5" fill="#FF86A6" ${k}/><path d="M-23-5C-19-10-12-10-8-6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.5" stroke-linecap="round"/></g>`};
  case 'cap':return{b:'',f:`<ellipse cx="100" cy="62" rx="64" ry="11" fill="#E8435E" ${k}/><path d="M44 62C44 18 156 18 156 62Z" fill="#FF5C8A" ${k}/><path d="M100 22V60" stroke="${INK}" stroke-width="2" opacity=".3"/><circle cx="100" cy="22" r="5" fill="#FF5C8A" ${k}/><path d="${star5(124,44,8,3.6)}" fill="#fff"/><path d="M58 50Q66 32 84 26" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`};
  case 'hachimaki':return{b:'',f:`<path d="M38 70C60 54 140 54 162 70L164 84C140 68 60 68 36 84Z" fill="#fff" ${k}/><circle cx="100" cy="64" r="7" fill="#FF3B6B"/><path d="M163 76C178 70 188 78 198 72M163 81C176 85 185 93 195 91" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`};
  case 'beret':return{b:'',f:`<path d="M40 58C44 20 154 12 162 48C140 62 70 66 40 58Z" fill="#8E6BFF" ${k}/><path d="M106 18l2.5-11" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/><path d="M60 42C76 30 102 26 122 28" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`};
  case 'neko':return{b:`<path d="M46 66L50 10L94 44Z" fill="${hc}" ${k}/><path d="M56 56L58 28L80 46Z" fill="#FF9DB8"/><path d="M154 66L150 10L106 44Z" fill="${hc}" ${k}/><path d="M144 56L142 28L120 46Z" fill="#FF9DB8"/>`,f:''};
  case 'usagi':return{b:`<g transform="rotate(-12 76 40)"><ellipse cx="76" cy="0" rx="14" ry="40" fill="#fff" ${k}/><ellipse cx="76" cy="2" rx="6.5" ry="28" fill="#FFB3C6"/></g><g transform="rotate(12 124 40)"><ellipse cx="124" cy="0" rx="14" ry="40" fill="#fff" ${k}/><ellipse cx="124" cy="2" rx="6.5" ry="28" fill="#FFB3C6"/></g>`,f:''};
  case 'crown':return{b:'',f:`<path d="M66 44L70 8L88 26L100 0L112 26L130 8L134 44Z" fill="#FFD23F" ${k}/><path d="M68 44H132" stroke="${INK}" stroke-width="4"/><circle cx="100" cy="32" r="5.5" fill="#FF3B6B" stroke="${INK}" stroke-width="2.5"/><circle cx="81" cy="36" r="3.5" fill="#34B7FF"/><circle cx="119" cy="36" r="3.5" fill="#2CCB6C"/>`};
  case 'halo':return{b:'',f:`<g class="halo"><ellipse cx="100" cy="2" rx="38" ry="10" fill="none" stroke="${INK}" stroke-width="10"/><ellipse cx="100" cy="2" rx="38" ry="10" fill="none" stroke="#FFD23F" stroke-width="5.5"/><ellipse cx="96" cy="-1" rx="26" ry="5" fill="none" stroke="#FFF6C8" stroke-width="2"/></g>`};
  case 'flower':{const P=[[50,66,'#FF8FB1'],[72,46,'#FFFFFF'],[100,40,'#FFD23F'],[128,46,'#FFFFFF'],[150,66,'#FF8FB1']];return{b:'',f:`<path d="M44 72C66 46 134 46 156 72" fill="none" stroke="#5E9A4A" stroke-width="4" stroke-linecap="round"/>`+P.map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${f1(Math.cos(a*Math.PI/180)*6.2)}" cy="${f1(Math.sin(a*Math.PI/180)*6.2)}" r="5.8" fill="${c}" stroke="${INK}" stroke-width="2.4"/>`).join('')}<circle r="3.8" fill="#FFB020" stroke="${INK}" stroke-width="2"/></g>`).join('')}}
 }
 return{b:'',f:''};
}
function avFaceAcc(id,ex,ey){
 const L=100-ex,R=100+ex;
 if(id==='megane')return `<circle cx="${L}" cy="${ey}" r="14" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="3.5"/><circle cx="${R}" cy="${ey}" r="14" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="3.5"/><path d="M${f1(L+14)} ${ey-2}Q100 ${ey-7} ${f1(R-14)} ${ey-2}" fill="none" stroke="${INK}" stroke-width="3.5"/><path d="M${f1(L-8)} ${ey-6}l5-4M${f1(R-8)} ${ey-6}l5-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
 if(id==='sun')return [L,R].map(x=>`<path d="M${f1(x-17)} ${ey-9}h34v7a12 12 0 0 1-12 12h-10a12 12 0 0 1-12-12z" fill="${INK}"/><path d="M${f1(x-11)} ${ey-5}h8" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>`).join('')+`<path d="M${f1(L+17)} ${ey-6}H${f1(R-17)}" stroke="${INK}" stroke-width="4"/>`;
 if(id==='star')return `<path d="M${f1(L+12)} ${ey-3}H${f1(R-12)}" stroke="${INK}" stroke-width="3.5"/>`+[L,R].map(x=>`<path d="${star5(x,ey,17,8.5)}" fill="#FFE066" fill-opacity=".92" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x}" cy="${ey}" r="3" fill="#FF5C8A"/>`).join('');
 if(id==='hige')return `<path d="M100 111C94 105 82 105 76 114C84 112 92 115 100 115C108 115 116 112 124 114C118 105 106 105 100 111Z" fill="${INK}"/>`;
 return '';
}
function avFx(id,lite){
 if(id==='kira')return `<g>${[[-6,30,9],[204,50,11],[210,160,7],[-12,140,7],[176,-14,7]].map(([x,y,z],i)=>`<path d="${star4(x,y,z)}" fill="#FFE066" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"${lite?'':` class="tw" style="animation-delay:${(i*.35).toFixed(2)}s"`}/>`).join('')}</g>`;
 if(id==='onpu')return `<g${lite?'':' class="flo"'}><path d="M186 58V30l18-5v25" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="181" cy="59" rx="6.5" ry="5" fill="${INK}"/><ellipse cx="199" cy="51" rx="6.5" ry="5" fill="${INK}"/><path d="M-2 120V96q9 2 11 11" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><ellipse cx="-7" cy="121" rx="6.5" ry="5" fill="${INK}"/></g>`;
 if(id==='heart')return `<g${lite?'':' class="flo"'}>${[[196,50,1],[-6,100,.8],[190,170,.7]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 10C-9 3-14-3-14-9C-14-15-9-18-5-18C-2-18 0-16 0-13C0-16 2-18 5-18C9-18 14-15 14-9C14-3 9 3 0 10Z" fill="#FF5C8A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`).join('')}</g>`;
 return '';
}
/* ふく。col＝決まった色（なければ「すきな色」）、sl＝そでの長さ（0〜1） */
const FUKU={
 tee:{sl:.36,det:c=>`<path d="M89 137Q100 148 111 137" fill="${shade(c,-.15)}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`},
 parka:{sl:.86,pre:c=>`<path d="M74 148Q100 116 126 148Q100 156 74 148Z" fill="${shade(c,-.2)}" ${AK}/>`,det:c=>`<path d="M95 141V161M105 141V161" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="95" cy="163" r="2.6" fill="#fff"/><circle cx="105" cy="163" r="2.6" fill="#fff"/><path d="M84 180H116L119 199H81Z" fill="${shade(c,-.12)}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`},
 seifuku:{col:'#34406E',sl:.86,det:()=>`<path d="M90 136L100 160L110 136Z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M100 146L104 150L102 170L100 174L98 170L96 150Z" fill="#E2434F" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M87 139L96 170M113 139L104 170" stroke="#4B5A92" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="186" r="2.6" fill="#FFD23F"/><circle cx="100" cy="197" r="2.6" fill="#FFD23F"/>`},
 jersey:{col:'#2E62D9',sl:.88,line:'#fff',det:()=>`<path d="M100 140V207" stroke="#fff" stroke-width="2.6"/><path d="M89 137L100 147L111 137" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`},
 border:{col:'#FFFFFF',sl:.86,stripes:1,det:()=>`<path d="M90 137Q100 145 110 137" fill="none" stroke="#2E3A66" stroke-width="3"/>`},
 overall:{sl:.36,det:()=>`<path d="M84 162H116L120 206Q100 212 80 206Z" fill="#4A78C8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M86 163L84 139M114 163L116 139" stroke="#4A78C8" stroke-width="5" stroke-linecap="round"/><circle cx="87" cy="168" r="2.6" fill="#FFD23F"/><circle cx="113" cy="168" r="2.6" fill="#FFD23F"/><path d="M92 178H108V190H92Z" fill="#5B89D9" stroke="${INK}" stroke-width="2"/>`},
 yukata:{col:'#FF8FB1',sl:.66,sw:17,robe:c=>`<path d="M71 200H129L127 238H73Z" fill="${c}" ${AK}/><path d="M100 204V238" stroke="${INK}" stroke-width="2"/>`,det:()=>`${[[84,150],[114,158],[92,194],[118,190],[80,190]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#fff"/>`).join('')}<path d="M90 136L100 158L110 136" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><rect x="73" y="170" width="54" height="15" fill="#FFD23F" stroke="${INK}" stroke-width="2.8"/><path d="M108 184l9 13-13-2z" fill="#FFD23F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`},
 hero:{col:'#E2434F',sl:.88,behind:()=>`<path d="M80 140H120L144 238Q100 248 56 238Z" fill="#2F6BD8" ${AK}/>`,det:()=>`<path d="${star5(100,166,11,5)}" fill="#FFD23F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="72" y="194" width="56" height="9" fill="#FFD23F" stroke="${INK}" stroke-width="2.4"/>`},
 dress:{col:'#C9A6FF',sl:0,puff:1,robe:()=>`<path d="M78 186H122L148 236Q100 250 52 236Z" fill="#E4D2FF" ${AK}/><path d="M58 236Q67 244 76 238Q86 247 96 240Q106 247 116 240Q126 247 134 238Q141 243 146 236" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,det:()=>`<path d="${star4(88,160,5)}" fill="#fff"/><path d="${star4(112,176,4)}" fill="#fff"/><path d="M90 137Q100 146 110 137" fill="none" stroke="#fff" stroke-width="3"/><path d="M74 186H126" stroke="${INK}" stroke-width="2.6"/>`},
 astro:{col:'#F2F5FA',sl:.88,cuff:'#FF9466',helmet:1,det:()=>`<rect x="87" y="154" width="26" height="20" rx="5" fill="#2FB0FF" stroke="${INK}" stroke-width="2.6"/><circle cx="94" cy="164" r="2.6" fill="#FFD23F"/><circle cx="106" cy="164" r="2.6" fill="#FF5C8A"/><rect x="72" y="192" width="56" height="9" fill="#FF9466" stroke="${INK}" stroke-width="2.4"/>`}
};
const TORSO='M76 150Q76 137 89 136H111Q124 137 124 150L128 206Q100 212 72 206Z';
function avBody(a,fk,sk,fav,pc,o){
 const F=FUKU[fk]||FUKU.tee,col=F.col||fav,w=a.w||1,h=a.h||1,u='b'+(++UID),pants=a.bottom==='pants'||!a.bottom,shorts=a.bottom==='shorts';
 const leg=(x,cls)=>`<g class="${cls}"><rect x="${x}" y="198" width="14" height="46" rx="6" fill="${pants?pc:sk}" ${AK}/>${shorts?`<rect x="${x}" y="198" width="14" height="20" rx="5" fill="${pc}" ${AK}/>`:''}<ellipse cx="${x+7}" cy="245" rx="11" ry="6.5" fill="#4A3F5C" ${AK}/><ellipse cx="${x+4}" cy="243" rx="4" ry="2" fill="#fff" opacity=".45"/></g>`;
 const hips=a.bottom==='skirt'?`<path d="M72 190H128L139 224Q100 233 61 224Z" fill="${pc}" ${AK}/>`:`<path d="M73 190H127L128 214H72Z" fill="${pc}" ${AK}/>`;
 const up=o.pose==='cheer',AL=up?[79,146,56,104]:[79,146,66,194],AR=up||o.pose==='wave'?[121,146,144,104]:[121,146,134,194];
 const arm=([x1,y1,x2,y2],cls)=>{
  const fr=F.sl,mx=f1(x1+(x2-x1)*fr),my=f1(y1+(y2-y1)*fr),sw=F.sw||10.5,L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/L*(sw/2+1),ny=(x2-x1)/L*(sw/2+1);
  let sl='';if(fr>0){sl=`<path d="M${x1} ${y1}L${mx} ${my}" stroke="${INK}" stroke-width="${f1(sw+5.5)}"/><path d="M${x1} ${y1}L${mx} ${my}" stroke="${col}" stroke-width="${sw}"/>`;if(F.line)sl+=`<path d="M${f1(x1+nx*.45)} ${f1(y1+ny*.45)}L${f1(+mx+nx*.45)} ${f1(+my+ny*.45)}" stroke="${F.line}" stroke-width="2.4"/>`;sl+=`<path d="M${f1(+mx-nx)} ${f1(+my-ny)}L${f1(+mx+nx)} ${f1(+my+ny)}" stroke="${F.cuff||INK}" stroke-width="${F.cuff?5:2.6}" stroke-linecap="round"/>`}
  return `<g class="${cls}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${sk}" stroke-width="9.5" stroke-linecap="round"/>${sl}<circle cx="${x2}" cy="${y2+1}" r="7.5" fill="${sk}" ${AK}/></g>`;
 };
 let s='';
 if(F.behind)s+=F.behind(col);
 s+=leg(85,'lgL')+leg(101,'lgR')+hips;
 if(F.robe)s+=F.robe(col);
 if(F.pre)s+=F.pre(col);
 s+=`<rect x="93" y="126" width="14" height="14" fill="${sk}" ${AK}/><path d="${TORSO}" fill="${col}" ${AK}/>`;
 if(F.stripes)s+=`<clipPath id="${u}t"><path d="${TORSO}"/></clipPath><g clip-path="url(#${u}t)">${[148,160,172,184,196].map(y=>`<rect x="60" y="${y}" width="80" height="6" fill="#2E3A66"/>`).join('')}</g><path d="${TORSO}" fill="none" ${AK}/>`;
 if(F.det&&!o.back)s+=F.det(col);
 s+=arm(AL,'amL')+arm(AR,'amR');
 if(F.puff)s+=`<circle cx="80" cy="146" r="9" fill="${col}" ${AK}/><circle cx="120" cy="146" r="9" fill="${col}" ${AK}/>`;
 return `<g transform="translate(100 252) scale(${w} ${h}) translate(-100 -252)">${s}</g>`;
}
function avSVG(a,o={}){
 a=a||ME0;const eq=o.eq||{},sk=AV.skin[a.skin]||AV.skin[0],hc=AV.hc[a.hc]||AV.hc[0],ec=AV.ec[a.ec]||AV.ec[0],fav=AV.fav[a.fav]||AV.fav[0],pc=AV.pc[a.pc]||AV.pc[0];
 const S=AVSH[a.shape]||AVSH.round,W=S.W,dy=+f1(114*(1-(a.h||1))),back=!!o.back,m=o.mood||'normal',es=a.es||1,ex=+f1(W*.375*(a.ed||1)),ey=95;
 const H=avHair(a.hair,hc),hT=W===56?'':`transform="translate(100 0) scale(${(W/56).toFixed(3)} 1) translate(-100 0)"`,hat=avHat(eq.head,hc),bc=a.hc===8?'#8E88A0':shade(hc,-.25);
 let hd=hat.b;
 if(back){
  hd+=avEars(W,sk)+`<path d="${S.d}" fill="${a.hair==='bozu'?sk:hc}" ${AK}/><g ${hT}>${a.hair==='bozu'?H.f:''}${H.b}${H.bk||''}</g>`;
 }else{
  hd+=`<g ${hT}>${H.b}</g>`+avEars(W,sk)+`<path d="${S.d}" fill="${sk}" ${AK}/>`;
  const brow=m==='sad'?'down':a.brow,by=ey-17*es+(m==='shock'?-4:0);let fc=avCheek((m==='happy'||m==='fever')&&a.cheek==='none'?'pink':a.cheek,W,sk),eyes='';
  [-1,1].forEach(side=>{const x=+f1(100+side*ex);fc+=avBrow(brow,x,by,es,bc,side);eyes+=avMoodEye(m,x,ey,es,side,avEye(a.eye,x,ey,es,ec,side))});
  fc+=`<g class="ave${m==='normal'?'':' nb'}">${eyes}</g>`+avNose(a.nose,sk)+avMouth(m==='happy'?'open':m==='fever'?'big':m==='sad'?'frown':m==='shock'?'o':m==='wink'?'tehe':m==='sleep'?'o':a.mouth);
  if(m==='sad')fc+=`<path d="M${f1(100-ex-1)} ${ey+11}c-3 6-3 10 0 12c3-2 3-6 0-12z" fill="#8FD8FF" stroke="${INK}" stroke-width="2"/>`;
  hd+=`<g class="avf">${fc}</g>`;
  if(m==='shock')hd+=`<path d="M152 40C158 50 161 56 156 61C152 65 145 62 147 55C148 50 150 46 152 40Z" fill="#8FD8FF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
  hd+=`<g ${hT}><g class="avhf">${H.f}</g></g><g class="avf">${avFaceAcc(eq.face,ex,ey)}</g>`;
 }
 hd+=hat.f;
 if(eq.fuku==='astro')hd+=`<circle cx="100" cy="86" r="76" fill="#CFEFFF" fill-opacity=".18" stroke="${INK}" stroke-width="3.5"/><path d="M46 60Q60 26 100 15" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>`;
 const vb=o.crop==='head'?`25 ${f1(8+dy)} 150 150`:o.crop==='bust'?`0 ${f1(2+dy)} 200 200`:o.crop==='eyes'?`50 ${f1(68+dy)} 100 52`:o.crop==='mouth'?`66 ${f1(96+dy)} 68 42`:AVB;
 return `<svg class="av${o.cls?' '+o.cls:''}" viewBox="${vb}" aria-hidden="true">${o.noShadow||o.crop?'':`<ellipse cx="100" cy="250" rx="${f1(46*(a.w||1))}" ry="8" fill="${INK}" opacity=".15"/>`}<g class="avb">${avBody(a,eq.fuku||'tee',sk,fav,pc,o)}<g transform="translate(0 ${dy})"><g class="avh">${hd}</g></g></g>${o.crop?'':avFx(eq.fx,o.lite)}</svg>`;
}
function avRandom(name){
 const R=Math.random,P=l=>l[Math.floor(R()*l.length)][0],N=n=>Math.floor(R()*n),F=(a,b)=>+(a+R()*(b-a)).toFixed(2);
 return{name:name||'',shape:P(AV.shape),skin:N(4),hair:P(AV.hair),hc:N(AV.hc.length),eye:P(AV.eye),ec:N(AV.ec.length),brow:P(AV.brow.slice(0,5)),nose:P(AV.nose),mouth:P(AV.mouth),cheek:P(AV.cheek),es:F(.9,1.2),ed:F(.9,1.15),h:F(.9,1.1),w:F(.92,1.1),bottom:P(AV.bottom),pc:N(AV.pc.length),fav:N(AV.fav.length),vp:F(-.5,.6),vs:F(.85,1.25)};
}
const cleanName=s=>String(s||'').replace(/[<>&"'`\\]/g,'').trim().slice(0,8);
