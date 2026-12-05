/* world3d.js ─ 3Dの まち（建物は 箱＋屋根＋正面の絵、木・しげみ・街灯・ベンチ・ヤシは 立体）
   当たり判定（TW.solid）と 同じ 位置・大きさで 作るので、見た目どおりに ぶつかる。
   木などは InstancedMesh で まとめて 描く（森の 600本でも かるい）。 */
const B3={
 school:{h:110,c:'#FFF3DE',roof:'flat',rc:'#2FB0FF',tower:{w:84,h:190,c:'#FFF8EC',rc:'#FF5C8A'}},
 boutique:{h:112,c:'#FFE4EC',roof:'flat',rc:'#FF8FB1'},
 gacha:{h:100,c:'#FFF8F2',roof:'flat',rc:'#5CCB4A'},
 museum:{h:118,c:'#F1EBFA',roof:'gable',rc:'#8E6BFF',rh:46},
 house:{h:88,c:'#FFF1D6',roof:'gable',rc:'#FF9466',rh:56},
 stage:{h:46,c:'#C98A50',roof:'flat',rc:'#A86F3A'},
 box:{h:104,c:'#9CC8F0',roof:'flat',rc:'#2B5C9E'},
 tower:{h:230,c:'#FFF8EC',roof:'cone',rc:'#FFB020',rh:64,wk:.72}
};
function toonGrad(){const d=new Uint8Array([150,150,150,255,205,205,205,255,255,255,255,255]),t=new THREE.DataTexture(d,3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t}

function build3DWorld(sc,artTex){
 const GR=toonGrad(),inkC=new THREE.Color(INK);
 const toon=c=>new THREE.MeshToonMaterial({color:c,gradientMap:GR});
 const inkMat=new THREE.MeshBasicMaterial({color:inkC,side:THREE.BackSide});
 const lineMat=new THREE.LineBasicMaterial({color:inkC});
 sc.add(new THREE.HemisphereLight('#FFFFFF','#9BD27E',1.15));
 const sun=new THREE.DirectionalLight('#FFFFFF',1.35);sun.position.set(-.5,1,.65);sc.add(sun);

 // ---- まとめ描き（InstancedMesh）の いれもの ----
 const G={sph:new THREE.SphereGeometry(1,14,10),cyl:new THREE.CylinderGeometry(1,1,1,10),cone:new THREE.ConeGeometry(1,1,12),box:new THREE.BoxGeometry(1,1,1),disc:new THREE.CircleGeometry(1,18).rotateX(-Math.PI/2)};
 const bins={},E=new THREE.Euler(),Q=new THREE.Quaternion();
 function put(g,x,y,z,sx,sy,sz,col,o){o=o||{};const key=g+(o.basic?'|b':'')+(o.ol===false?'|n':'');
  const b=bins[key]||(bins[key]={g,basic:!!o.basic,ol:o.ol!==false&&g!=='disc',list:[]});
  E.set(o.rx||0,o.ry||0,o.rz||0);Q.setFromEuler(E);
  b.list.push({p:new THREE.Vector3(x,y,z),q:Q.clone(),s:new THREE.Vector3(sx,sy,sz),c:new THREE.Color(col)});return[key,b.list.length-1]}
 const occ=[];
 const shadow=(x,z,r)=>put('disc',x,.7,z,r,1,r*.8,INK);

 // ---- 木・しげみ・街灯・ベンチ・ヤシ ----
 const decor=twDecor();
 for(const [k,x,y,v,bw,bd] of decor){
  const P=[];
  if(BOXH[k]){const h=BOXH[k],C=boxCol(k,v);shadow(x+8,y+6,Math.max(bw,bd)*.5);
   P.push(put('box',x,h/2,y,bw,h,bd,C[1]),put('box',x,h+2.5,y,bw+3,5,bd+3,C[0]));
   if(k==='crate'){const L=Math.max(bw,bd),n=Math.max(2,Math.round(L/26));for(let i=1;i<n;i++){const t=-.5+i/n;P.push(bw>bd?put('box',x+t*bw,h/2,y,4,h-10,bd+2,C[2],{ol:false}):put('box',x,h/2,y+t*bd,bw+2,h-10,4,C[2],{ol:false}))}}
   else if(k==='wall'){const L=Math.max(bw,bd);for(let yy=16;yy<h;yy+=16)P.push(put('box',x,yy,y,bw+1.5,2,bd+1.5,C[2],{ol:false}))}
   occ.push({x,z:y,P,b:[[x-bw/2,x+bw/2,y-bd/2,y+bd/2,h+5]]});continue}
  if(k==='tree'){const g=['#4CBF5A','#41B356','#5DC968'][v%3],h=['#74DA7E','#63CB70','#86E28F'][v%3];
   shadow(x,y,34);P.push(put('cyl',x,48,y,10,96,10,'#9A6440'),put('sph',x,132,y,42,40,42,g),put('sph',x-23,120,y+6,30,28,30,g),put('sph',x+23,120,y-4,30,28,30,g),put('sph',x-12,150,y+24,13,11,13,h,{ol:false}));
   if(v%4===0)for(let i=0;i<4;i++){const a=i*1.7+v;P.push(put('sph',x+Math.cos(a)*34,118+i*6,y+Math.sin(a)*28+12,6,6,6,i===2?'#FFC62E':'#FF4D5E'))}
   occ.push({x,z:y,P,b:[[x-55,x+55,y-46,y+50,175]]})}
  else if(k==='pine'){shadow(x,y,30);P.push(put('cyl',x,16,y,8,32,8,'#8A5A34'),put('cone',x,62,y,40,68,40,'#2E9B5A'),put('cone',x,100,y,31,56,31,'#38AE66'),put('cone',x,134,y,21,42,21,'#38AE66'));occ.push({x,z:y,P,b:[[x-40,x+40,y-40,y+40,155]]})}
  else if(k==='bush'){shadow(x,y,28);P.push(put('sph',x-14,15,y,18,16,17,'#4CBF5A'),put('sph',x,22,y-2,21,19,20,'#4CBF5A'),put('sph',x+14,15,y,18,16,17,'#4CBF5A'));occ.push({x,z:y,P,b:[[x-33,x+33,y-22,y+22,42]]});
   if(v%3===0){put('sph',x+12,30,y+12,4,4,4,'#FF8FB1',{ol:false});put('sph',x-10,24,y+14,4,4,4,'#FFFFFF',{ol:false})}}
  else if(k==='lamp'){shadow(x,y,12);P.push(put('cyl',x,52,y,3.2,104,3.2,'#4A4560'),put('box',x,104,y,16,6,16,'#4A4560'),put('sph',x,113,y,9,9,9,'#FFE98A',{basic:true}));occ.push({x,z:y,P,b:[[x-9,x+9,y-9,y+9,122]]})}
  else if(k==='bench'){shadow(x,y-14,34);P.push(put('box',x,18,y-12,64,6,18,'#E2934E'),put('box',x,34,y-22,64,14,4,'#E2934E'));for(const dx of[-26,26])P.push(put('cyl',x+dx,8,y-12,2.4,16,2.4,'#4A4560'));occ.push({x,z:y-14,P,b:[[x-34,x+34,y-26,y-2,42]]})}
  else if(k==='palm'){shadow(x+4,y,26);P.push(put('cyl',x+5,40,y,7,82,7,'#B07A45',{rz:-.1}),put('cyl',x+15,112,y,6,70,6,'#B07A45',{rz:-.2}));
   for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;P.push(put('sph',x+20+Math.cos(a)*30,146,y+Math.sin(a)*30,40,5,12,'#3DBE6B',{ry:-a,rz:-.35}))}
   P.push(put('sph',x+20,140,y,7,7,7,'#7A4A22'));occ.push({x,z:y,P,b:[[x-14,x+54,y-34,y+34,152]]})}
 }

 // ---- 建物など ----
 for(const p of PLACES){
  const kd=p.k||p.id,b=BLD[kd],grp=new THREE.Group();
  if(kd==='fountain'){const x=p.cx,z=p.cy-4;
   const ring=new THREE.Mesh(G.cyl,toon('#EDE6F7'));ring.scale.set(112,24,50);ring.position.set(x,12,z);grp.add(ring,edges(ring));
   const w=new THREE.Mesh(G.cyl,new THREE.MeshBasicMaterial({color:'#7FDBFF'}));w.scale.set(100,2,42);w.position.set(x,24.5,z);grp.add(w);
   const col=new THREE.Mesh(G.cyl,toon('#EDE6F7'));col.scale.set(12,70,12);col.position.set(x,35,z);grp.add(col,edges(col));
   const bowl=new THREE.Mesh(G.cyl,toon('#EDE6F7'));bowl.scale.set(38,10,38);bowl.position.set(x,72,z);grp.add(bowl,edges(bowl));
   const w2=new THREE.Mesh(G.cyl,new THREE.MeshBasicMaterial({color:'#7FDBFF'}));w2.scale.set(32,2,32);w2.position.set(x,77.5,z);grp.add(w2);
   const jet=new THREE.Mesh(G.cone,new THREE.MeshBasicMaterial({color:'#D4F6FF',transparent:true,opacity:.5}));jet.scale.set(7,28,7);jet.position.set(x,96,z);grp.add(jet);
   sc.add(grp);continue}
  if(kd==='pool'){const t=artTex(BART[kd](),512);const m=new THREE.Mesh(new THREE.PlaneGeometry(b.w,b.w*t.asp).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t.tex,transparent:true,alphaTest:.3}));m.position.set(p.cx,1.2,p.cy);grp.add(m);
   const rim=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,40,1,true),toon('#FFFFFF'));rim.material.side=THREE.DoubleSide;rim.scale.set(164,14,74);rim.position.set(p.cx,7,p.cy);grp.add(rim);sc.add(grp);continue}
  if(kd==='tree'){const x=p.x,z=p.y-6;
   const tr=new THREE.Mesh(G.cyl,toon('#9A6440'));tr.scale.set(18,140,18);tr.position.set(x,70,z);grp.add(tr,edges(tr));
   for(const [dx,dy,dz,r] of[[0,200,0,72],[-58,168,10,54],[58,168,-6,54],[0,170,40,50]]){const s=new THREE.Mesh(G.sph,toon('#4CBF5A'));s.scale.set(r,r*.92,r);s.position.set(x+dx,dy,z+dz);grp.add(s,olOf(s))}
   for(let i=0;i<14;i++){const a=i*2.4,yy=150+(i%5)*16,ap=new THREE.Mesh(G.sph,toon(i%5===2?'#FFC62E':'#FF4D5E'));ap.scale.setScalar(9);ap.position.set(x+Math.cos(a)*66,yy,z+Math.sin(a)*52+8);grp.add(ap)}
   const sh=new THREE.Mesh(G.disc,new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.16,depthWrite:false}));sh.scale.set(80,1,60);sh.position.set(x,.7,z);grp.add(sh);
   sc.add(grp);occ.push({x,z,grp,b:[[x-130,x+130,z-62,z+100,272]]});continue}
  const s=B3[kd];if(!s)continue;
  const W=(p.fw||b.w*.8)*(s.wk||1),D=p.fd||60,H=s.h,cz=p.y-D/2;
  const body=new THREE.Mesh(G.box,toon(s.c));body.scale.set(W,H,D);body.position.set(p.x,H/2,cz);grp.add(body,edges(body));
  if(s.roof==='flat'){const r=new THREE.Mesh(G.box,toon(s.rc));r.scale.set(W+12,9,D+12);r.position.set(p.x,H+4.5,cz);grp.add(r,edges(r))}
  else if(s.roof==='gable'){const sh=new THREE.Shape();sh.moveTo(-W/2-10,0);sh.lineTo(W/2+10,0);sh.lineTo(0,s.rh);sh.lineTo(-W/2-10,0);
   const g=new THREE.ExtrudeGeometry(sh,{depth:D+14,bevelEnabled:false});g.translate(0,0,-(D+14)/2);const r=new THREE.Mesh(g,toon(s.rc));r.position.set(p.x,H,cz);grp.add(r,edges(r))}
  else if(s.roof==='cone'){const r=new THREE.Mesh(new THREE.ConeGeometry(Math.max(W,D)*.62,s.rh,16),toon(s.rc));r.position.set(p.x,H+s.rh/2,cz);grp.add(r,olOf(r))}
  if(s.tower){const T=s.tower,td=D*.75,tw=new THREE.Mesh(G.box,toon(T.c));tw.scale.set(T.w,T.h,td);tw.position.set(p.x,T.h/2,p.y-td/2-2);grp.add(tw,edges(tw));
   const pr=new THREE.Mesh(new THREE.ConeGeometry(T.w*.78,64,4),toon(T.rc));pr.rotation.y=Math.PI/4;pr.position.set(p.x,T.h+32,p.y-td/2-2);grp.add(pr,olOf(pr))}
  // 正面に もとの絵（窓・ドア・かんばん）
  const t=artTex(BART[kd](),1024),AW=b.w,AH=AW*t.asp,ay=b.ay||b.h-10;
  const art=new THREE.Mesh(new THREE.PlaneGeometry(AW,AH),new THREE.MeshBasicMaterial({map:t.tex,alphaTest:.5}));art.position.set(p.x,AH/2-(AH-ay),p.y+2.5);grp.add(art); // 絵の 地面の線（ay）を 高さ0に あわせる
  const sh=new THREE.Mesh(G.disc,new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.14,depthWrite:false}));sh.scale.set(W*.62,1,D*.9);sh.position.set(p.x+10,.6,cz+8);grp.add(sh);
  const bx=[[p.x-W/2-10,p.x+W/2+10,p.y-D-10,p.y+4,H+(s.roof==='cone'?s.rh:s.roof==='gable'?s.rh*.6:9)]];
  if(s.tower){const T=s.tower;bx.push([p.x-T.w/2,p.x+T.w/2,p.y-D*.75-2,p.y,T.h+50])}
  sc.add(grp);occ.push({x:p.x,z:cz,grp,b:bx});
 }
 function olOf(m){const o=new THREE.Mesh(m.geometry,inkMat);o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.copy(m.scale);if(o.scale.x>6)o.scale.addScalar(3);else o.scale.multiplyScalar(1.05);return o} // 大きさ1で作った部品は かけ算で ふとらせる
 function edges(m){const l=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),lineMat);l.position.copy(m.position);l.rotation.copy(m.rotation);l.scale.copy(m.scale);return l}

 // ---- まとめ描きを 作る（りんかくせんも） ----
 const meshes={},M=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),tmp=new THREE.Vector3();
 for(const key in bins){const b=bins[key],n=b.list.length;
  const mat=b.g==='disc'?new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.15,depthWrite:false}):b.basic?new THREE.MeshBasicMaterial({color:'#FFFFFF'}):new THREE.MeshToonMaterial({color:'#FFFFFF',gradientMap:GR});
  const im=new THREE.InstancedMesh(G[b.g],mat,n);let ol=null;if(b.ol)ol=new THREE.InstancedMesh(G[b.g],inkMat,n);
  b.list.forEach((it,i)=>{M.compose(it.p,it.q,it.s);im.setMatrixAt(i,M);im.setColorAt(i,it.c);if(ol){tmp.copy(it.s).addScalar(3.2);M.compose(it.p,it.q,tmp);ol.setMatrixAt(i,M)}});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;sc.add(im);if(ol)sc.add(ol);meshes[key]={im,ol,b};
 }
 /** カメラの じゃまに なる ものを かくす／もどす */
 function setHidden(o,h){if(o.hid===h)return;o.hid=h;
  if(o.grp){o.grp.visible=!h;return}
  for(const[key,i] of o.P){const m=meshes[key];if(!m)continue;const it=m.b.list[i];
   if(h){m.im.setMatrixAt(i,Z);if(m.ol)m.ol.setMatrixAt(i,Z)}else{M.compose(it.p,it.q,it.s);m.im.setMatrixAt(i,M);if(m.ol){tmp.copy(it.s).addScalar(3.2);M.compose(it.p,it.q,tmp);m.ol.setMatrixAt(i,M)}}
   m.im.instanceMatrix.needsUpdate=true;if(m.ol)m.ol.instanceMatrix.needsUpdate=true}}
 return{occ,setHidden,decor};
}

/* ===================== 4かいだての ビル（3D） =====================
   フロアごとに Group を 作る（上の フロアを かくせるように）。flat＝先生用：フロアを ならべて 表示 */
function build3DBldg(sc,flat){
 const F=FIELD.floors,GR=toonGrad(),inkC=new THREE.Color(INK),occ=[],groups=[],mats={};
 const M=c=>mats[c]||(mats[c]=new THREE.MeshToonMaterial({color:c,gradientMap:GR})),lineMat=new THREE.LineBasicMaterial({color:inkC}),BX=new THREE.BoxGeometry(1,1,1),EG=new THREE.EdgesGeometry(BX);
 sc.add(new THREE.HemisphereLight('#FFFFFF','#9BD27E',1.15));const sun=new THREE.DirectionalLight('#FFFFFF',1.35);sun.position.set(-.5,1,.65);sc.add(sun);
 const box=(g,x,y,z,w,h,d,c,ol=true)=>{const m=new THREE.Mesh(BX,M(c));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);if(ol){const l=new THREE.LineSegments(EG,lineMat);l.scale.copy(m.scale);l.position.copy(m.position);g.add(l)}return m};
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(30000,30000).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#8CD86A'}));gr.position.set(TWW/2,-2,TWH/2);sc.add(gr);
 const FC=['#FFF1D6','#DDF5E4','#E9E1FA','#FFE2D6'],X0=F.M,Z0=F.M,L=F.L,D=F.D,H=F.H,decor=twDecor();
 const tileTex=c=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.fillStyle=c;x.fillRect(0,0,64,64);x.strokeStyle='rgba(43,37,64,.13)';x.lineWidth=3;x.strokeRect(0,0,64,64);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/100,1/100);return t};
 for(let f=0;f<F.n;f++){
  const g=new THREE.Group(),y=f*H;groups.push(g);sc.add(g);
  const hole=F.stairs.find(st=>st.f===f-1),hx1=hole?hole.ax:0,hx2=hole?hole.ax+F.SW:0;
  // ゆか（上の面＝タイル、穴あき）
  const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(L,0);sh.lineTo(L,-D);sh.lineTo(0,-D);sh.lineTo(0,0);
  if(hole){const hp=new THREE.Path();hp.moveTo(hx1,-F.R0);hp.lineTo(hx2,-F.R0);hp.lineTo(hx2,-F.R1);hp.lineTo(hx1,-F.R1);hp.lineTo(hx1,-F.R0);sh.holes.push(hp)}
  const top=new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI/2),new THREE.MeshToonMaterial({map:tileTex(FC[f%4]),gradientMap:GR}));top.position.set(X0,y+.5,Z0);g.add(top);
  const sd=shade(FC[f%4],-.25),T=14;
  if(!hole)box(g,X0+L/2,y-T/2,Z0+D/2,L,T,D,sd);
  else{box(g,X0+hx1/2,y-T/2,Z0+D/2,hx1,T,D,sd);box(g,X0+(hx2+L)/2,y-T/2,Z0+D/2,L-hx2,T,D,sd);box(g,X0+(hx1+hx2)/2,y-T/2,Z0+F.R0/2,F.SW,T,F.R0,sd);box(g,X0+(hx1+hx2)/2,y-T/2,Z0+(F.R1+D)/2,F.SW,T,D-F.R1,sd);
   // 穴の まわりの 手すり（入口の がわは あける）
   box(g,X0+hx1-6,y+17,Z0+(F.R0+F.R1)/2,10,34,F.R1-F.R0+12,'#FFFFFF');box(g,X0+hx2+6,y+17,Z0+(F.R0+F.R1)/2,10,34,F.R1-F.R0+12,'#FFFFFF');box(g,X0+(hx1+hx2)/2,y+17,Z0+F.R0-6,F.SW+22,34,10,'#FFFFFF')}
  // そとの 手すり（2かい いじょう）
  if(f>0){const c='#FFFFFF';box(g,X0+L/2,y+18,Z0+5,L,36,10,c);box(g,X0+L/2,y+18,Z0+D-5,L,36,10,c);box(g,X0+5,y+18,Z0+D/2,10,36,D,c);box(g,X0+L-5,y+18,Z0+D/2,10,36,D,c)}
  // フロアの 番号
  {const t=svgTex(`<svg viewBox="0 0 240 140"><text x="120" y="112" text-anchor="middle" font-family="Mochiy Pop One,sans-serif" font-size="120" fill="${INK}" opacity=".28">${f+1}F</text></svg>`,256);
   const m=new THREE.Mesh(new THREE.PlaneGeometry(240,140).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t.tex,transparent:true,depthWrite:false}));m.position.set(X0+L/2,y+1.2,Z0+D/2);g.add(m)}
  // かいだん（この フロアから 上へ）
  const st=F.stairs.find(q=>q.f===f);
  if(st){const n=10,len=F.R1-F.R0,ax=st.ax,cx=X0+ax+F.SW/2;
   for(let k=0;k<n;k++){const hh=(k+1)*H/n;box(g,cx,y+hh/2,Z0+F.R0+(k+.5)*len/n,F.SW,hh,len/n,k%2?'#FFC94D':'#FFB020')}
   for(let k=0;k<n;k++){const hh=(k+1)*H/n+30;if(F.R0+k*len/n<F.R0+60)continue;for(const sx of[ax-8,ax+F.SW+8])box(g,X0+sx,y+hh/2,Z0+F.R0+(k+.5)*len/n,12,hh,len/n,'#FFFFFF',false)}
   box(g,cx,y+H/2,Z0+F.R1+9,F.SW+32,H,18,'#E8DFF5');
   occ.push({x:cx,z:Z0+(F.R0+F.R1)/2,grp:new THREE.Group(),b:[[X0+ax-16,X0+ax+F.SW+16,Z0+F.R1,Z0+F.R1+18,y+H,y]]})}
  // つくえ・かべ・ロッカー（障害物）
  for(const [k,x,yy,v,bw,bd] of decor){if(!BOXH[k]||fieldFloor(x,yy)!==f)continue;const h=BOXH[k],C=boxCol(k,v),lx=x-F.ox(f),lz=yy-F.oy(f),bg=new THREE.Group();
   box(bg,X0+lx,y+h/2,Z0+lz,bw,h,bd,C[1]);box(bg,X0+lx,y+h+2.5,Z0+lz,bw+3,5,bd+3,C[0]);g.add(bg);
   occ.push({x:X0+lx,z:Z0+lz,grp:bg,b:[[X0+lx-bw/2,X0+lx+bw/2,Z0+lz-bd/2,Z0+lz+bd/2,y+h+5,y]]})}
  if(flat)g.position.set(F.ox(f)-F.M,-f*H,F.oy(f)-F.M);
 }
 // まわりの 木（見た目だけ）
 if(!flat){const tg=new THREE.Group(),R=rng(3);for(let i=0;i<26;i++){const a=i/26*Math.PI*2,r=1.0+R()*.25,x=X0+L/2+Math.cos(a)*L*.62*r,z=Z0+D/2+Math.sin(a)*D*.75*r;
  const tr=new THREE.Mesh(BX,M('#9A6440'));tr.scale.set(14,80,14);tr.position.set(x,40,z);tg.add(tr);const sp=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),M(['#4CBF5A','#41B356','#5DC968'][i%3]));sp.scale.set(52,48,52);sp.position.set(x,110,z);tg.add(sp)}sc.add(tg)}
 function setHidden(o,h){if(o.hid===h)return;o.hid=h;o.grp.visible=!h}
 return{occ,setHidden,decor,floorGroups:groups};
}
