// Pontos de pesca: lugares invisíveis de qualidade diferente em volta do barco a remo, e o cenário que os explica
// (ilha de mangue, pedras, juncos). Nada marca o ponto: o jogador lê marola, bolhas, saltos, sombras e gaivotas.
const LUGAR=(()=>{
 const TEM=['baia','mangue','lago'],CANAL=1.32;                   // CANAL: direção em que o fundo corre, a mesma da maré (remo.js)
 const ESFRIA=.15,VOLTA=420;                                      // quanto cada peixe esfria o ponto e segundos para ele se refazer
 const sv=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 let P=[],C=[],guarda={},chave='',q=0,melhor=null,ult=null,antes='',bobo=6;

 // ---------- Onde ficam ----------
 // O desenho é sorteado por ambiente e ponto da baía, sempre igual: quem descobre um lugar pode voltar nele.
 function monta(){const k=MARGEM.on?'real':S.env+'/'+S.spot;if(k==chave)return;if(chave)guarda[chave]=P.map(p=>p.frio);chave=k;P=[];C=[];if(MARGEM.on){tv=0;return}if(!TEM.includes(E.id))return;
  const R=rng(1009*(S.env+1)+331*(S.env?0:S.spot)+17);for(let i=0;i<5;i++)R();const r=(a,b)=>a+R()*(b-a),pt=(tipo,x,z,b,r=8)=>P.push({tipo,x,z,b,r,frio:0,s:rnd(2),f:R()*9}),em=(a,d)=>[Math.sin(a)*d,Math.cos(a)*d];
  pt('largada',...em(r(-.5,.5),10),.5,9);
  const ilha=(a,d,n,b1,b2)=>{const[cx,cz]=em(a,d),raio=n*1.7;for(let i=0;i<n;i++){const t=a+Math.PI+(i/(n-1)-.5)*2.5,x=cx+Math.sin(t)*raio+r(-1,1),z=cz+Math.cos(t)*raio+r(-1,1);C.push({k:E.id=='lago'?'junco':'mangue',i:i%2,x,z,g:r(0,6),e:r(.85,1.25),rc:E.id=='lago'?.9:1.9})}
   for(const[o,b]of[[-.62,b1],[.55,b2]]){const t=a+Math.PI+o;pt('mangue',cx+Math.sin(t)*(raio+6),cz+Math.cos(t)*(raio+6),b)}};
  const pedras=(a,d,n,b)=>{const[cx,cz]=em(a,d);for(let i=0;i<n;i++){const t=i*2.4+r(0,1),m=i?r(1.6,3.6):0,e=i?r(.55,1.1):r(1.2,1.6);C.push({k:'pedra',i:i%3,x:cx+Math.sin(t)*m*1.3,z:cz+Math.cos(t)*m,g:r(0,6),e,rc:1.15*e})}const t=a+Math.PI+r(-.9,.9);pt('pedra',cx+Math.sin(t)*7,cz+Math.cos(t)*7,b,7)};
  const a=r(-1,1);ilha(a,r(56,72),6,.95,.7);pedras(a+r(1.8,2.3),r(38,52),5,.85);
  if(E.id=='mangue')ilha(a-r(1.9,2.4),r(80,98),7,.8,1);else pedras(a-r(1.7,2.2),r(82,102),6,1);
  // canal: dois pontos na mesma linha, fora da rota das ilhas
  const lado=r(24,32)*(R()<.5?-1:1);for(const[s,b]of[[-34,.8],[30,.92]])pt('canal',Math.sin(CANAL)*s+Math.cos(CANAL)*lado,Math.cos(CANAL)*s-Math.sin(CANAL)*lado,b,11);
  const g=guarda[k];if(g)P.forEach((p,i)=>p.frio=g[i]||0)}

 // no mapa de verdade só contam os pontos em volta do barco. Quem ficou longe esquenta enquanto isso
 let tv=0;function volta(){tv=1;const v=new Set(P);P=MARGEM.perto();for(const p of P)if(!v.has(p)&&p.v)p.frio=Math.max(0,p.frio-(G.t-p.v)/VOLTA);for(const p of P)p.v=G.t;C=MARGEM.coisas()}
 const canal=()=>MARGEM.on?MARGEM.rumoCorrente():CANAL;

 // ---------- Quando prestam ----------
 function hora(tipo){const h=S.hour,sol=Math.max(1-Math.abs(h-6.3)/1.7,1-Math.abs(h-18.2)/1.7,0),dia=sv(8,11,h)*(1-sv(15,17.5,h));if(tipo=='largada')return .85;
  if(!TIDE[E.id])return tipo=='mangue'?.4+.6*sol+.25*sky.night:tipo=='pedra'?.45+.55*sv(5,7,h)*(1-sv(11,14,h)):.4+.6*dia;
  const alt=tide.h/1.3,corre=Math.abs(tide.cur);
  // mangue: água alta entre as raízes. Pedra: água correndo. Canal: maré baixa junta o peixe no fundo
  return tipo=='mangue'?clamp(.18+.72*sv(-.25,.5,alt)+.1*(tide.cur>0)+.15*sol,0,1):tipo=='pedra'?.3+.7*sv(.2,.7,corre):clamp(.25+.75*(1-sv(-.45,.35,alt))+.1*dia,0,1)}
 const forca=p=>p.b*hora(p.tipo)*(1-p.frio);
 function mede(x,z){let m=0,w=null;for(const p of P){const k=forca(p)*(1-sv(p.r*.8,p.r*1.9,Math.hypot(x-p.x,z-p.z)));if(k>m){m=k;w=p}}
  if(G.hs&&NAV.pode()){const k=.9*(1-sv(3,8,Math.hypot(x-OFF.x-Math.sin(G.hs.az)*G.hs.d,z-OFF.z-Math.cos(G.hs.az)*G.hs.d)));if(k>m){m=k;w=G.hs}}melhor=w;return m}
 const vale=()=>NAV.pode()&&P.length>0,naAgua=()=>['sink','nibble','bite','fight','haul'].includes(G.st);
 // quanto o lugar muda a pesca: n quantidade de peixe, v vontade de morder, r raros. Fora do barco a remo tudo fica como era
 const k={n:1,v:1,r:1};
 const peso=sp=>!vale()||!melhor||!melhor.tipo?1:melhor.tipo=='canal'?(sp.d[1]>.72?1.6:.8):melhor.tipo=='mangue'?(sp.d[0]<.35?1.5:.8):melhor.tipo=='pedra'?(sp.r?1.35:1):1;
 function pescou(n=1){if(!vale()||!melhor)return;if(melhor==G.hs)G.hs.t-=14*n;else melhor.frio=Math.min(1,melhor.frio+ESFRIA*n)}

 // ---------- Sinais ----------
 function sinal(p,f,D){const a=rnd(6.3),m=Math.sqrt(Math.random())*p.r*.8,x=p.x+Math.sin(a)*m,z=p.z+Math.cos(a)*m,s=Math.random();if(!MARGEM.livre(x-OFF.x,z-OFF.z,.25))return;
  if(s<.2*f+.04)SIN.salto(x,z);
  else if(p.tipo=='canal'&&s<.6){const l=rnd(1.2,2.6),c=canal(),f=MARGEM.on?Math.abs(tide.cur):tide.cur;SIN.espuma(x,z,l,rnd(4,7),.42,{along:.12,giro:Math.PI/2-c,c:0,vx:Math.sin(c)*f*.25,vz:Math.cos(c)*f*.25})}
  else if(s<.55&&D<34)SIN.bolhas(x,z,rnd(.25,.55),.9);
  else if(s<.75&&D<26){const g=rnd(6.3),v=rnd(.35,.8);SIN.poe(SIN.SOMBRA,x,z,{r:rnd(.5,1),along:.5,giro:Math.PI/2-g,vx:Math.sin(g)*v,vz:Math.cos(g)*v,d:rnd(3,6),a:.75})}
  else{const r=rnd(.7,1.5)*(1+D*.008);SIN.anel(x,z,r,rnd(1.6,2.4),.75);if(Math.random()<.5)SIN.anel(x,z,r*.6,1.5,.6)}}
 function step(dt){if(MARGEM.on){if((tv-=dt)<0)volta();MARGEM.espuma(dt);MARGEM.agua(dt)}mAbrigo(dt);const v=vale();for(const p of P)p.frio=Math.max(0,p.frio-dt/VOLTA);
  if(v){for(const p of P){const D=Math.hypot(p.x-OFF.x,p.z-OFF.z);p.s-=dt;if(p.s<0){const f=forca(p);p.s=f<.12?2:rnd(.35,1.3)/(.12+f);if(f>=.12&&D<90)sinal(p,f,D)}}
   // marola sem peixe: nem todo sinal é promessa
   if((bobo-=dt)<0){bobo=rnd(5,13);const a=rnd(6.3),d=rnd(12,60);if(MARGEM.livre(Math.sin(a)*d,Math.cos(a)*d,.25))SIN.anel(OFF.x+Math.sin(a)*d,OFF.z+Math.cos(a)*d,rnd(.5,1.1),1.8,.55)}
   // espuma onde a onda bate na pedra e na raiz
   if(!MARGEM.on)for(const c of C)if(Math.random()<dt*(.35+WIND.sp*.05)*(c.k=='junco'?.2:1)){const D=Math.hypot(c.x-OFF.x,c.z-OFF.z);if(D<70){const a=rnd(6.3);SIN.espuma(c.x+Math.sin(a)*c.rc,c.z+Math.cos(a)*c.rc,rnd(.3,.7),rnd(1.4,2.6),.7)}}}
  const na=naAgua(),x=OFF.x+(na?Math.sin(G.az)*G.D:0),z=OFF.z+(na?Math.cos(G.az)*G.D:0);q=v?mede(x,z):0;
  if(v){k.n=.36+1.05*q;k.v=.26+1.15*q;k.r=.6+1.3*q}else k.n=k.v=k.r=1;
  // a isca caiu num lugar novo: quem está por ali é o peixe daquele lugar
  if(v&&antes=='fly'&&na){if(!ult||Math.abs(ult.q-q)>.12||Math.hypot(ult.x-x,ult.z-z)>6){const n=maxFish();while(fish.length>n)fish.splice(rnd(fish.length)|0,1);for(let i=0;fish.length<n&&i<30;i++)spawn(true)}ult={x,z,q}}antes=G.st}

 // atrás do mangue ou das pedras, do lado protegido do vento, a onda e o vento chegam mais fracos (0 a 1)
 let abrigo=0,ta=0,ma=0;function mAbrigo(dt){let m=0;if(MARGEM.on){if((ta-=dt)<0){ta=.5;ma=MARGEM.abrigo()}m=ma}else if(vale()){const n=WIND.sp||1,vx=WIND.x/n,vz=WIND.z/n;for(const c of C){const dx=OFF.x-c.x,dz=OFF.z-c.z,a=dx*vx+dz*vz,l=Math.abs(dx*vz-dz*vx),L=c.k=='junco'?12:26;if(a>-3&&a<L)m+=(1-sv(L*.4,L,a))*(1-sv(3,7.5,l))*(c.k=='mangue'?.8:.55)}}abrigo+=(Math.min(m,1)-abrigo)*Math.min(1,dt*.5)}

 // ---------- Barco contra pedra e raiz ----------
 // x,z: para onde o barco vai; devolve o quanto ele precisa voltar, ou nada
 function bate(x,z,h){if(MARGEM.on)return MARGEM.bate(x,z,h);let bx=0,bz=0;const s=Math.sin(h),c=Math.cos(h);for(const o of C)for(const f of[1.8,.6,-1.1]){const dx=x+bx+s*f-o.x,dz=z+bz+c*f-o.z,d=Math.hypot(dx,dz)||.01,m=o.rc+.6;if(d<m){bx+=dx/d*(m-d);bz+=dz/d*(m-d)}}
  // ilha, pedra e gelo do cenário: os mesmos círculos do barco a motor (leme.js), no máximo 5 cm por passo, para nunca dar salto
  if(typeof CENARIO!='undefined')for(const o of CENARIO.batidas)for(const f of[1.8,.6,-1.1]){const dx=x+bx+s*f-o.x,dz=z+bz+c*f-o.z,d=Math.hypot(dx,dz)||.01,e=Math.min(.05,o.r+.6-d);if(e>0){bx+=dx/d*e;bz+=dz/d*e}}return bx||bz?[bx,bz]:null}

 // ---------- Malhas do cenário ----------
 let M=null;
 function malhas(vao){const R=rng(77),r=(a,b)=>a+R()*(b-a),fim=k=>{const d=new Float32Array(k.V);return{v:vao(d),n:d.length/12}};
  const bola=(k,cx,cy,cz,rx,ry,rz,cor,nl=5,no=8,am=.22)=>{const g=[];for(let i=0;i<=nl;i++){const a=i/nl*Math.PI,L=[];for(let j=0;j<no;j++){const b=j/no*6.2832+i*.4,e=i==0||i==nl?1:1+r(-am,am);L.push([cx+Math.sin(a)*Math.cos(b)*rx*e,cy+Math.cos(a)*ry*(1+r(-am,am)*.6),cz+Math.sin(a)*Math.sin(b)*rz*e])}g.push(i==0||i==nl?L.map(()=>L[0]):L)}
   for(let i=0;i<nl;i++)for(let j=0;j<no;j++){const A=g[i][j],B=g[i][(j+1)%no],D=g[i+1][j],F=g[i+1][(j+1)%no];for(const t of[[A,B,F],[A,F,D]]){const y=(t[0][1]+t[1][1]+t[2][1])/3;k.tri(...t,cor(y,r).map(v=>v*r(.9,1.08)),0,[[0,0],[1,0],[1,1]])}}};
  const h=c=>hex(c).map(v=>v/255),pe=[h('#2f352f'),h('#4f5d3f'),h('#77746a'),h('#918c7f'),h('#d6d3c6')],fo=[h('#2f5a35'),h('#3f7340'),h('#568a45'),h('#74a052')];
  M={pedra:[0,1,2].map(i=>{const k=meshKit();bola(k,0,-.1,0,1.25,[1.25,.85,1.6][i],1.05,(y,r)=>y<.12?pe[0]:y<.4?pe[1]:y>.95&&r(0,1)<.4?pe[4]:r(0,1)<.5?pe[2]:pe[3],6,9);return fim(k)}),
   mangue:[0,1].map(()=>{const k=meshKit();bola(k,0,-.62,0,3.1,.55,3.1,()=>h('#54483a'),4,9,.12);for(let i=0;i<4;i++){const a=i*1.6+r(0,.8),x=Math.cos(a)*r(.3,1),z=Math.sin(a)*r(.3,1),t=r(2,2.9);k.tube([x,.7,z],[x*1.3,t,z*1.3],.09,'#6b5240',0,6);
     for(let j=0;j<4;j++){const b=a+j*1.57+r(-.4,.4),d=r(.8,1.5),m=[x+Math.cos(b)*d*.7,r(.35,.6),z+Math.sin(b)*d*.7];k.tube([x,r(.8,1.25),z],m,.045,'#7a5f49',0,5);k.tube(m,[x+Math.cos(b)*d,-1.1,z+Math.sin(b)*d],.04,'#5a4636',0,5)}}
    for(let i=0;i<6;i++){const a=i*1.05,d=i?r(.8,1.6):0,y=r(2.4,3.2)+(i?0:.7);bola(k,Math.cos(a)*d,y,Math.sin(a)*d,r(1,1.5),r(.65,.95),r(1,1.5),(Y,r)=>fo[clamp((Y-y+.7)*2.2+r(-.7,.7),0,3)|0],5,8,.2)}return fim(k)}),
   junco:[0,1].map(()=>{const k=meshKit();for(let i=0;i<34;i++){const a=r(0,6.3),d=Math.sqrt(R())*1.3,x=Math.cos(a)*d,z=Math.sin(a)*d,t=r(1,2),b=[x+r(-.25,.25),t,z+r(-.25,.25)];k.tube([x,-.8,z],b,.022,['#6f8f45','#88a556','#5b7a3a'][i%3],0,4);if(i%3==0)k.tube(b,[b[0],b[1]+.2,b[2]],.045,'#6b4a30',0,5)}return fim(k)})}}
 function desenha(t){if(!C.length||MARGEM.on)return;if(!M)malhas(t.vao);const y=-(tide.h||0)*.45;for(const c of C){const x=c.x-OFF.x,z=c.z-OFF.z,m=t.ry(c.g).map(v=>v*c.e);if(c.k!='pedra'){const b=Math.sin(G.t*1.3+c.g)*.006*WIND.sp;m[3]+=b*c.e}t.pinta(M[c.k][c.i],m,[x,y,z])}}
 // gaivotas que rondam os pontos mais fortes da hora
 const aves=()=>vale()?P.filter(p=>p.tipo!='largada'&&forca(p)>.62).map(p=>({az:Math.atan2(p.x-OFF.x,p.z-OFF.z),d:Math.hypot(p.x-OFF.x,p.z-OFF.z),n:2,f:p.f})):[];
 return{monta,step,bate,desenha,aves,peso,pescou,k,get q(){return q},get abrigo(){return abrigo},get pontos(){return P},get coisas(){return C},forca,mede}})();
