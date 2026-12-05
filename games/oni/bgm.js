/* bgm.js ─ BGM と 追加の効果音（すべて その場で 合成。音楽ファイルは つかわない）
   bgm('menu') / bgm('game') / bgm(null)、bgmSpeed(0〜1)＝のこり時間が すくないと 曲が はやくなる */
const SND_KEY='fueoni.snd';
const SND=(()=>{try{return{bgm:true,sfx:true,...JSON.parse(localStorage.getItem(SND_KEY)||'{}')}}catch(e){return{bgm:true,sfx:true}}})();
st.sound=SND.bgm||SND.sfx;
const midi=m=>440*Math.pow(2,(m-69)/12);

/* ---------- 追加の 効果音 ---------- */
const SFX2={
 whistle:()=>{tone(1900,0,.16,'square',.035,2300);tone(2300,.17,.38,'square',.035,2000)},            // スタートの ふえ
 gong:()=>{tone(196,0,1.6,'sine',.28,190);tone(392,0,1.2,'triangle',.06);noise(0,.5,900,300,.8,.12,'bandpass')}, // 時間切れ
 heart:()=>{tone(70,0,.12,'sine',.5,45);tone(66,.16,.14,'sine',.38,42)},                            // おにが ちかい（ドクンドクン）
 tagged:()=>{tone(523,0,.12,'square',.05,262);tone(330,.12,.3,'square',.05,165);noise(.02,.2,1500,400,.8,.12)}, // つかまった
 catch:()=>{[0,4,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),i*.045,.18,'square',.035))},          // つかまえた
 role:()=>{[0,7,12].forEach((s,i)=>tone(392*Math.pow(2,s/12),i*.09,.35,'triangle',.08));noise(0,.3,3000,6000,.8,.06,'highpass')},
 spawn:()=>{tone(180,0,.3,'sawtooth',.05,90);tone(90,.25,.4,'square',.05,60)},                        // チャッピー登場
 beam:()=>{tone(900,0,.35,'sine',.08,200);tone(1400,0,.2,'triangle',.04,500)},
 fall:()=>{tone(700,0,.5,'sine',.14,90);noise(.45,.2,600,200,.8,.2,'lowpass')},
 dash:()=>{noise(0,.28,500,3200,.7,.2,'bandpass');tone(260,0,.22,'sine',.08,620)},
 reveal:()=>{[0,7,12,19].forEach((s,i)=>tone(659*Math.pow(2,s/12),i*.06,.22,'square',.03))}
};
const _sfx=sfx;
sfx=function(k,n){if(!SND.sfx)return;if(SFX2[k])return SFX2[k](n);return _sfx(k,n)};

/* ---------- BGM ---------- */
const R_=0;
const SONGS={
 // のんびり（メニュー・ロビー）C - Am - F - G
 menu:{bpm:100,root:[48,45,41,43],ch:[[0,4,7],[0,3,7],[0,4,7],[0,4,7]],lead:'triangle',lv:.05,drum:0,
  mel:[72,R_,R_,76,R_,R_,79,R_,77,R_,76,R_,74,R_,R_,R_, 72,R_,R_,76,R_,R_,81,R_,79,R_,76,R_,72,R_,R_,R_, 69,R_,R_,72,R_,R_,77,R_,76,R_,74,R_,72,R_,R_,R_, 71,R_,74,R_,79,R_,77,R_,76,R_,74,R_,71,R_,R_,R_]},
 // ノリノリ（ゲーム中）Am - F - C - G
 game:{bpm:140,root:[45,41,48,43],ch:[[0,3,7],[0,4,7],[0,4,7],[0,4,7]],lead:'square',lv:.026,drum:1,
  mel:[69,R_,72,R_,76,R_,74,72,R_,69,R_,67,69,R_,R_,R_, 65,R_,69,R_,72,R_,71,69,R_,65,R_,64,65,R_,R_,R_, 67,R_,72,R_,76,R_,79,76,R_,74,R_,72,74,R_,R_,R_, 71,R_,74,R_,79,R_,77,76,74,R_,72,R_,71,R_,74,R_]}
};
const BGM={song:null,step:0,next:0,speed:0,timer:0};
function bgm(name){
 if(BGM.song===name)return;BGM.song=name;BGM.step=0;BGM.next=0;BGM.speed=0;
 if(name&&!BGM.timer)BGM.timer=setInterval(bgmTick,30);
}
function bgmSpeed(k){BGM.speed=Math.max(0,Math.min(1,k))}
function bgmTick(){
 const S=SONGS[BGM.song];if(!S||!SND.bgm||!AC||AC.state!=='running')return;
 const a=AC,stepD=60/(S.bpm*(1+.22*BGM.speed))/4;
 if(BGM.next<a.currentTime-.2)BGM.next=a.currentTime+.05;
 while(BGM.next<a.currentTime+.15){bgmStep(S,BGM.step,BGM.next-a.currentTime,stepD);BGM.next+=stepD;BGM.step++}
}
function bgmStep(S,i,t0,d){
 const bar=Math.floor(i/16)%4,s=i%16,root=S.root[bar],ch=S.ch[bar],m=S.mel[bar*16+s],nx=S.mel[(bar*16+s+1)%64];
 if(m)tone(midi(m),t0,d*(nx?0.9:1.8),S.lead,S.lv);
 if(S.drum){
  if(s%2===0)tone(midi(root+(s%4===2?12:0)),t0,d*.9,'triangle',.11);
  if(s%4===0)tone(140,t0,.12,'sine',.32,45);
  if(s%8===4)noise(t0,.12,1800,900,.7,.13);
  if(s%2===0)noise(t0,.03,7000,9000,.8,.035,'highpass');
  if(BGM.speed>.5){const n=root+24+ch[s%3];tone(midi(n),t0,d*.8,'sine',.022)} // のこりわずか：キラキラ
 }else{
  if(s%4===0)tone(midi(root),t0,d*3.6,'triangle',.09);
  if(s===0)ch.forEach(c=>tone(midi(root+12+c),t0,d*15,'sine',.018));
  if(s%4===2)noise(t0,.025,7000,9000,.8,.018,'highpass');
 }
}

/* ---------- 音の きりかえボタン（全部ON → BGMだけOFF → 全部OFF） ---------- */
function sndLabel(){return SND.bgm&&SND.sfx?'🔊 音楽ON':SND.sfx?'🔉 効果音だけ':'🔇 音なし'}
function sndToggle(){
 if(SND.bgm&&SND.sfx)SND.bgm=false;else if(SND.sfx)SND.sfx=false;else{SND.bgm=true;SND.sfx=true}
 st.sound=SND.bgm||SND.sfx;localStorage.setItem(SND_KEY,JSON.stringify(SND));
 if(AC){if(st.sound)AC.resume&&AC.resume();}
 document.querySelectorAll('.snd-btn').forEach(b=>b.textContent=sndLabel());
 if(st.sound){ac();sfx('tap')}
}
addEventListener('DOMContentLoaded',()=>{
 const b=document.createElement('button');b.type='button';b.className='snd-btn';b.textContent=sndLabel();
 b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();sndToggle()});document.body.appendChild(b);
 // さいしょの タップで 音を 出せるように する（ブラウザの きまり）
 const wake=()=>{if(st.sound){const a=ac();if(a&&a.state==='suspended')a.resume()}};addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);
});
