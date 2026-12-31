// Grandes encontros da costa e do gelo: botos, golfinhos, focas, morsas e a corrida da sardinha (GRANDES, veja grandes.js). O estudo com as fontes está em docs/bichos-grandes.md.
// Distâncias, velocidades, tempos e forças sem fonte ao lado são ajuste do jogo.
(()=>{
 if(typeof GRANDES=='undefined'||typeof CENAS=='undefined')return;
 const{nova,leva,anelBolhas,rd,cl,gira}=GRANDES,K=CENAS.kit,PI=Math.PI,sv=CLIMA.sv,S_=Math.sin,C_=Math.cos;
 const dia=c=>c.hora>6&&c.hora<18.2,dBarco=b=>K.dist(b.E[0],b.E[2]);
 // o barco correndo: na remada são uns 1,2 m/s, no motor em marcha lenta até 3
 const corre=(v=1)=>NAV.movel&&NAV.vel>v;
 // a reta que passa por (x,z) no rumo h é toda de água entre a e b metros?
 const rota=(x,z,h,a,b,f=4)=>{for(let u=a;u<=b;u+=9)if(!K.agua(x+S_(h)*u-OFF.x,z+C_(h)*u-OFF.z,f))return false;return true};
 // aves voando baixo em fila, todas para o mesmo lado. Depois roda(g) solta cada uma para girar em volta do ponto
 function fila(o,n,x,z,h,q={}){const g=K.aves(o,n,x,z,{r:5,alt:3.4,...q});g.l.forEach((b,i)=>{b.a=PI/2-h;b.w=0;b.e=(i-(n-1)/2)*.85+rd(-.15,.15);b.h=rd(-.7,1);b.x=x+S_(h)*b.e*5;b.z=z+C_(h)*b.e*5;b.y=g.alt});return g}
 const roda=(g,r,alt)=>{g.r=r;g.alt=alt;g.l.forEach((b,i)=>{b.a=rd(6.283);b.w=rd(.45,.8)*(i%2?1:-1);b.e=rd(.4,1.3);b.h=rd(-1.5,4)})};
 // peixe de um tipo só pulando fora d'água, q: chance neste passo
 const pulo=(x,z,r,q,re)=>{if(rd()>q||K.dist(x,z)>45)return;const l=FISH.filter(f=>f.es.includes(S.env)&&f.modo=='pesca'&&re.test(f.n));if(!l.length)return;const a=rd(6.283),k=r*Math.sqrt(rd());SIN.salto(x+S_(a)*k,z+C_(a)*k,l[rd(l.length)|0])};
 const vao=(g,h)=>{if(!g||!g.fica)return;K.solta(g);g.vx=S_(h)*9;g.vz=C_(h)*9};

 const{fer:F,CENA,ind}=BICHOS._,{X,Y,Z,H,P}=ind,DT=1/120;
 // rompe inclinada, de boca aberta, com a cabeça e a garganta fora da água, cai para a frente e desliza (Bryde no cardume). x,z: onde a cabeça rompe
 CENA.abocanha=function*(b,o){const{E,c,L,e}=b,h=o.rumo===undefined?E[H]:o.rumo,S=S_(h),C=C_(h),x=o.x===undefined?E[X]+S*L:o.x,z=o.z===undefined?E[Z]+C*L:o.z,v=o.vel||4.2,ab=o.boca||.7;F.solta(b);b.preso=1;F.apoia(b,3);b.modo='pose';b.vy=0;
  let d=-L*.95,t=0,rom=0;c.p=.74;c.r=0;c.h=h;c.k=1.6;c.onda=.5;c.incl=0;c.kv=1.7;c.dy=-L*.2;if(!b.vis||b.T<.05){E[X]=x+S*d;E[Z]=z+C*d;E[H]=h;E[P]=.6;E[Y]=-L*.62;b.corta=1;F.zeraRastro(b)}b.forca=.5;b.frq=.7;b.fd=[-.2,0,-.3];b.fe=b.fd;
  F.marca(1,x,z,L*.12,2,{c:L*.08,h:.35});
  while(t<9){t+=DT;const u=rom?t-rom:0,q=rom?Math.max(.6,v*(1-u*.24)):v;d+=q*DT;c.px=x+S*(d-L*.375*C_(E[P]));c.pz=z+C*(d-L*.375*C_(E[P]));
   if(!rom){if(d>-L*.3){c.dy=L*.02;b.boca=Math.min(ab,b.boca+DT*1.5)}if(b.nx[1]>b.ha[0]){rom=t;F.pancada(b.nx[0],b.nx[2],h,L*.24,b.wn[2]*1.5,3.6,.34);F.avisa('aoRomper','romper',{b,x:b.nx[0],z:b.nx[2],v,ang:40,t:BICHOS._.T,boca:1})}}
   else{if(u<1.5)b.boca=Math.min(ab,b.boca+DT*1.5);else{c.p=.02;c.dy=-b.wn[2]*.35;c.k=1.5;if(!b.cb&&E[P]<.22){b.cb=1;F.pancada(b.nx[0],b.nx[2],h,L*.34,b.wn[2]*1.7,3.2,.4)}b.boca=Math.max(0,b.boca-DT*.3)}
    if(u<3.4&&rd()<DT*30){const a=rd(-1,1),r=b.wn[2]*1.25;F.gota(2,b.nx[3]+C*a*r,b.nx[4]-b.wn[1]*.3,b.nx[5]-S*a*r,S*q*.7+C*a*1.4,rd(.1,1.2),C*q*.7-S*a*1.4,rd(.6,1.3),.1,.36)}if(u>4.6)break}yield}
  b.cb=0;b.boca=0;F.solta(b);F.nadando(b);c.rol=0;c.pit=null;c.vel=e.v;c.y=-L*.3;yield*F.esp(1.4)};

 // ---------- 1. A corrida da sardinha ----------
 // Costa leste da África do Sul, junho e julho. Golfinhos-comuns em grupos de 50 a 3.000, aves às centenas e tubarões acompanham o cardume (O'Donoghue e outros, 2010); a baleia-de-Bryde é a parte rara do fim.
 // A ave de lá é o atobá-do-cabo: aqui são as aves pequenas do kit, brancas de ponta preta. É uma procissão: anda numa linha, passa ao largo do barco e vai embora, e quem segue encontra de novo
 nova({id:'corrida-da-sardinha',n:'A corrida da sardinha',tam:'g',s:[18,34,58,34,34],onde:[9],mes:[6,7],hora:9,h:1.4,arte:'fvb delphinus-delphis',quando:c=>dia(c)&&c.vento<11&&c.mar<2.6&&c.prof>12,
  pesca:{k:[1.1,1.5,1.8,.9,.45],so:sp=>/foguete|acrobata|trem|cardume/.test(sp.briga)&&(sp.cm?sp.cm[0]:0)>35,x:2.6}},{
  ini(o){K.chama(o,'delphinus-delphis');K.chama(o,'carcharodon-carcharias');K.chama(o,'balaenoptera-edeni')},
  f:[o=>{const q=o.dist;let ok=0;for(let k=0;k<40&&!ok;k++){o.dist=q;o.nao=0;if(!K.frente(o,15,18.5,.4,10))return;const d=o.d+(S.boat==4?9:S.boat==3?4:0),l=k%2?1:-1,af=o.az+l*.45;o.F=[OFF.x+S_(af)*d,OFF.z+C_(af)*d];o.h=af+l*PI/2;if(rota(...o.F,o.h,-64,60,10))ok=1}
    if(!ok){o.nao=1;return}o.s=-60;o.v=.85;o.medo=0;o.anda=dt=>{o.s+=o.v*dt;o.x=o.F[0]+S_(o.h)*o.s;o.z=o.F[1]+C_(o.h)*o.s};o.anda(0);
    o.av=fila(o,9,o.x-S_(o.h)*30,o.z-C_(o.h)*30,o.h,{asa:.95,ponta:'#1d2226'});
    o.g=BICHOS.grupo('delphinus-delphis',5,{x:o.x-S_(o.h)*10,z:o.z-C_(o.h)*10,rumo:o.h,fundo:1.5,raio:2.6}).lista;o.b.push(...o.g)},
   // a nuvem para em cima do cardume e as primeiras caem
   o=>{roda(o.av,7,12);o.av.merg=.1;o.av2=K.aves(o,11,o.x,o.z,{r:9,alt:14,asa:.95,ponta:'#1d2226',perto:1})},
   o=>{o.av.merg=o.av2.merg=.34;const a=o.h+PI/2,l=K.dist(o.x+S_(a)*9,o.z+C_(a)*9)>K.dist(o.x,o.z)?1:-1;o.sh=K.bicho(o,'carcharodon-carcharias',{x:o.x+S_(a)*l*16,z:o.z+C_(a)*l*16,rumo:a+(l>0?PI:0),fundo:2,escala:.55});o.sh.so=1;o.ts=0;o.bol=0},
   o=>{o.av.merg=.08;o.av2.merg=0;vao(o.av2,o.h);o.sh&&o.sh.nada(o.h,4,3);
    // o que sobrou: sardinha tonta boiando
    for(let k=0;k<12;k++){const a=rd(6.283),r=rd(.5,7);SIN.poe(SIN.PEIXE,o.x+S_(a)*r,o.z+C_(a)*r,{r:rd(.09,.14),along:.42,d:rd(26,60),a:.95,giro:rd(6.28),...K.deriva()})}},
   o=>{vao(o.av,o.h);for(const b of o.g)b.nada(o.h+rd(-.2,.2),4,1.2)}],
  p(o,dt,i,u){if(!o.g)return;o.anda(dt);const d=K.dist(o.x,o.z),av=o.av;
   // barco correndo para cima: a sardinha afunda e os golfinhos se afastam. Quem para, vê voltar mais adiante
   o.medo=cl(o.medo+(corre()&&d<19?dt/3.5:-dt/22),0,1.4);const f=1-.75*sv(.4,1,o.medo),k=K.rampa(o,[.16,.55,1,.22,0])*f;
   if(i<4)for(const[a,r,q]of[[0,5,1],[-12,4,.6],[-24,3.2,.38]])K.ferve(o.x+S_(o.h)*a,o.z+C_(o.h)*a,r*(.7+.3*k),k*q,dt,.12);
   K.mancha(o,o.x-S_(o.h)*4,o.z-C_(o.h)*4,8.5,Math.min(1,k*1.15),o.w?[.12,.2,.2,.3]:[.045,.05,.08,.14]);
   if(i<1){const q=o.s+mi(-30,2,u);av.x=o.F[0]+S_(o.h)*q;av.z=o.F[1]+C_(o.h)*q}else for(const g of[av,o.av2])if(g&&g.fica){g.x=o.x;g.z=o.z}
   // golfinhos: em linha para a frente, depois em volta, soltando bolha
   if(i<4)for(const[j,b]of o.g.entries())if(b.livre){const a=o.t*.3+j*1.257,r=o.medo>.8?26:i<1?5:i==3?13:8.5,X=o.x+S_(o.h)*(i<1?12:0)+S_(a)*r,Z=o.z+C_(o.h)*(i<1?12:0)+C_(a)*r,h=Math.atan2(X-b.E[0],Z-b.E[2]),n=Math.hypot(X-b.E[0],Z-b.E[2]);
     if(rd()<(i<1?.65:i==2?.45:.3)&&o.medo<.6&&n>3&&b.salta({rumo:h}));else b.respira({rumo:h,depois:.1,fundo:.9})}
   if((i==1&&u>.35||i==2&&u<.4)&&o.medo<.6){o.bu=(o.bu||0)+dt/11;if(o.bu>1){o.bu=0;o.bol=0}anelBolhas(o,o.x,o.z,7.5,o.bu,dt)}
   // o tubarão corta por dentro e a água abre
   if(i==2&&o.sh){if((o.ts-=dt)<0){o.ts=rd(4,7);const a=rd(6.283),X=o.x+S_(a)*3,Z=o.z+C_(a)*3;o.sh.nada(Math.atan2(X-o.sh.E[0],Z-o.sh.E[2]),4.6,.32);o.cc=0}if(!o.cc&&Math.hypot(o.sh.E[0]-o.x,o.sh.E[2]-o.z)<4.5){o.cc=1;const x=o.sh.E[0],z=o.sh.E[2];SIN.redemoinho(x,z,1.5,1);K.gotas(x,z,18,4);SIN.espuma(x,z,1,3,1);K.ouve(x,z,d=>SND.tapa(K.vol(d,22)))}
    // peixe na linha no meio do cardume é do tubarão; na borda ele fica com quem pescou
    const B=PESCA.B;if(B&&Math.hypot(B.p[0]+OFF.x-o.x,B.p[2]+OFF.z-o.z)<5){o.lb=(o.lb||0)+dt;if(o.lb>4){const x=B.p[0]+OFF.x,z=B.p[2]+OFF.z;o.sh.nada(Math.atan2(x-o.sh.E[0],z-o.sh.E[2]),5,.4);if(o.lb>7||Math.hypot(x-o.sh.E[0],z-o.sh.E[2])<2.5){o.lb=-30;K.gotas(x,z,24,4);PESCA.rouba()}}}}
   // a baleia: a água estufa e clareia, as aves sobem, e a boca passa rasante pelo meio
   if(i==2&&u>.4&&!o.w){const n=o.h+PI/2,l=K.dist(o.F[0]+S_(n)*5,o.F[1]+C_(n)*5)>K.dist(...o.F)?1:-1,e=Math.max(0,(S.boat==4?26:S.boat==3?19:15.5)-d);o.wx=o.x+S_(o.h)*6+S_(n)*l*e;o.wz=o.z+C_(o.h)*6+C_(n)*l*e;o.w=FP.oc.solta({tipo:3,x:o.wx,z:o.wz,H:0,r0:6,dura:60});o.tw=0;av.merg=o.av2.merg=.05;K.ouve(o.wx,o.wz,d=>SND.borbulha(K.vol(d,26)))}
   if(o.w&&!o.foi){o.tw+=dt;o.w.A=Math.min(.38,o.tw*.075);if(rd()<dt*12){const a=rd(6.283),r=rd(4.5);SIN.bolhas(o.wx+S_(a)*r,o.wz+C_(a)*r,rd(.4,1.1),1)}
    if(o.tw>3.2&&!o.W){const L=12.4;o.W=K.bicho(o,'balaenoptera-edeni',{x:o.wx-S_(o.h)*L*1.5,z:o.wz-C_(o.h)*L*1.5,rumo:o.h,fundo:7});o.W.faz('abocanha',{x:o.wx,z:o.wz,rumo:o.h})}
    o.segura=o.tw<16&&u>.9?1:0}
   if(o.foi&&o.W&&o.W.livre&&!o.foi2){o.foi2=1;o.W.respira({rumo:o.h,cauda:0})}else if(o.foi2&&o.W.livre&&i>2){if((o.rw=(o.rw===undefined?7:o.rw)-dt)<0){o.rw=12;o.W.respira({rumo:o.h})}}},
  rompe(o,q){if(q.b!=o.W)return;o.foi=1;o.segura=0;if(o.w)o.w.t=o.w.dura-7.9;FP.oc.solta({x:q.x,z:q.z,H:.75,fr:6,fi:.9});K.ouve(q.x,q.z,d=>{SND.rompe(K.vol(d,40)*K.alto()*.8);SND.queda(.25,K.vol(d,34)*K.alto());if(d<60)K.treme('O')});K.gotas(q.x,q.z,26,4)},
  // a boca leva o que estiver na frente, linha também: pesa e solta
  enrosca:(o,x,z)=>o.foi&&o.i==2&&Math.hypot(x-o.wx,z-o.wz)<5?1:0,
  fim(o){if(o.w)o.w.t=o.w.dura}});
 // leva um bicho até um ponto sem refazer a cena dele a cada passo
 function guia(b,X_,Z_,v,f){if(b.nome=='respira'&&!b.livre||b.nome=='salta'&&!b.livre)return;const q=b.gu||(b.gu={});q.rumo=Math.atan2(X_-b.E[X],Z_-b.E[Z]);q.fundo=f;if(b.nome!='nada'||b.livre||b.meu!=q){q.vel=v;b.faz('nada',q);b.meu=q}b.c.vel=v}

 // ---------- 2. O boto-cinza na beira ----------
 // De 2 a 9 botos encurralam o cardume no raso e um fica de tocaia a 1 m da terra por até 10 s (Cananéia, estuário vizinho; nunca se jogam na praia). Aves junto: média de 5 botos e 17 aves na Ilha das Peças, mais na enchente.
 // No jogo: a beira de verdade da baía. Vem do canal, ataca, vira em U, descansa e repete. Remar depressa para cima acaba com tudo
 // O barranco: onde a lama acaba e a água fica funda, no mapa de verdade. No mangue sem mapa vale a ilha de raízes (pontos.js). longe: até onde procura
 let bar=null,barT=-99;
 function barranco(longe=0){if(!MARGEM.on)return ilhota(longe||46);if(G.t-barT<12&&G.t>=barT&&bar&&Math.hypot(bar.ox-OFF.x,bar.oz-OFF.z)<4)return bar.x?bar:null;barT=G.t;bar={ox:OFF.x,oz:OFF.z};if(BAIA.dist(OFF.x,OFF.z)>75)return null;
  let m=1e9;const q=S.boat?20:11,h0=K.olhar(),fu=(x,z)=>MARGEM.fundo(x-OFF.x,z-OFF.z);
  for(let r=S.boat>2?17:9.5;r<52;r+=1.5)for(let k=0;k<32;k++){const a=k*PI/16,x=OFF.x+S_(a)*r,z=OFF.z+C_(a)*r,n=Math.abs(r-q)+Math.abs(gira(a-h0))*5;if(n>=m||BAIA.dist(x,z)>27)continue;const f=fu(x,z);if(f<.55||f>1.5)continue;
   let nx=BAIA.dist(x+3,z)-BAIA.dist(x-3,z),nz=BAIA.dist(x,z+3)-BAIA.dist(x,z-3);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(fu(x-nx*13,z-nz*13)>f-.4||fu(x+nx*12,z+nz*12)<f+.25||fu(x+nz*5+nx,z-nx*5+nz)<.4||fu(x-nz*5+nx,z+nx*5+nz)<.4)continue;
   let ok=1;for(let u=.15;u<.95;u+=.12)if(MARGEM.fundo(S_(a)*r*u,C_(a)*r*u)<.3)ok=0;if(!ok)continue;m=n;bar.x=x;bar.z=z;bar.n=[nx,nz];bar.r=r;bar.a=a}
  return bar.x?bar:null}
 function ilhota(L){let m=null,r=L;for(const c of LUGAR.coisas||[])if(c.k=='mangue'){const d=K.dist(c.x,c.z);if(d<r&&d>10){r=d;m=c}}if(!m)return null;const a=K.rumo(m.x,m.z);return{x:m.x-S_(a)*3.4,z:m.z-C_(a)*3.4,n:[-S_(a),-C_(a)],r:r-3.4,a,ilha:1}}
 const daBeira=sp=>/^(tainha|parati|robalo|peva)/.test(sp.id)||/tainha|parati|robalo/i.test(sp.n);
 nova({id:'boto-cinza-na-beira',n:'Boto-cinza na beira',tam:'m',s:[18,20,66,22,22],onde:[0,1],hora:9,h:1,arte:'fvb sotalia-guianensis',quando:c=>dia(c)&&!c.vaza&&c.vento<9&&!!barranco(),pesca:{k:[1,1.2,1.4,1.2,1],so:daBeira,x:2.4}},{
  ini(o){K.chama(o,'sotalia-guianensis')},
  f:[o=>{const q=barranco(75);if(!q){o.nao=1;return}o.P=[q.x,q.z];o.n=q.n;o.x=q.x+q.n[0]*2;o.z=q.z+q.n[1]*2;o.az=q.a;o.d=q.r;o.medo=0;o.cal=0;{// o canal fica do lado: o caminho deles entorta para não passar por dentro do barco
     const l=(OFF.x-q.x)*q.n[1]-(OFF.z-q.z)*q.n[0]>0?-1:1;o.em=(t,u)=>{u+=l*Math.max(0,t-7)*.75;return[o.P[0]+o.n[0]*t+o.n[1]*u,o.P[1]+o.n[1]*t-o.n[0]*u]}}
    // o descanso é no fundo, entre o barranco e o barco: ali se vê cada um deles
     const fd=l=>K.agua(S_(o.az+l*.65)*11,C_(o.az+l*.65)*11,1)?MARGEM.fundo(S_(o.az+l)*14,C_(o.az+l)*14):0;o.ld=fd(1)>fd(-1)?1:-1;o.re=(j,k=.62,r=8.2)=>{const a=o.az+o.ld*(k+(j-2)*.09),q=r+(j%3)*1.3+(S.boat==4?14:S.boat==3?5:0);return[OFF.x+S_(a)*q,OFF.z+C_(a)*q]};
    // atobá-pardo perto das ilhas de fora, biguá preto lá para dentro
    const pr=OFF.z>1100||OFF.x<-1500||S.env==1;o.av=fila(o,7,...o.em(6,-46),Math.atan2(o.n[1],-o.n[0]),pr?{cor:'#23262b',ponta:'#15171b',asa:.8,alt:4}:{cor:'#5b4637',ponta:'#33261d',asa:.85,alt:4});o.h0=Math.atan2(o.n[1],-o.n[0]);
    // um já está de tocaia, quase na terra
    const t=o.em(.9,1.5);o.g=[K.bicho(o,'sotalia-guianensis',{x:t[0],z:t[1],rumo:o.h0,fundo:.4})];o.g[0].faz('fica',{x:t[0],z:t[1],h:o.h0,t:15,funda:1.1})},
   o=>{roda(o.av,5,6);for(let j=1;j<5;j++){const p=o.re(j,1.5,25),b=K.bicho(o,'sotalia-guianensis',{x:p[0],z:p[1],rumo:o.az-o.ld*1.6,fundo:.8,...(j==4?{escala:.62}:{})});o.g.push(b)}},
   o=>{o.av.merg=.3;o.cy=0},o=>{o.av.merg=.04},o=>{if(o.av.fica){K.solta(o.av)}for(const b of o.g){const p=o.re(0,1.4,70);b.nada(Math.atan2(p[0]-b.E[X],p[1]-b.E[Z]),1.8,.8)}}],
  p(o,dt,i,u){if(!o.g)return;const d=K.dist(o.x,o.z),e=o.em,vem=corre(.75)||S.boat&&NAV.movel&&NAV.vel>1.2;
   if(vem&&d<(S.boat?36:26)&&!o.foi)o.medo+=dt*(S.boat?.4:.3);else o.medo=Math.max(0,o.medo-dt*.08);if(!vem)o.cal+=dt;
   // assustou: para tudo de uma vez, as aves sobem e a água fica lisa
   if(o.medo>1&&!o.foi){o.foi=1;o.av.merg=0;o.av.alt=16;for(const b of o.g){const p=o.re(rd(5)|0,1.5,50);b.nada(Math.atan2(p[0]-b.E[X],p[1]-b.E[Z]),4.2,1.1)}K.depois(5,()=>{K.solta(o.av);if(o.e.i<4)CENAS.diretor.pula(o.e,4)})}
   if(o.foi)return;
   if(i<1){const q=mi(-46,0,u);[o.av.x,o.av.z]=e(6,q)}
   // cada volta: junta no canal, encosta, dá o bote no barranco, vira em U e descansa
   const T=22,c=i==2?(o.cy+=dt)%T:0,vo=i==2?Math.floor(o.cy/T):0,bote=i==2&&c>7&&c<12.5;
   if(i==1||i==2)for(const[j,b]of o.g.entries()){const w=(j-2)*1.7+S_(vo*2.1)*2.5,cria=j==4;let out=0,v,f=-.08,p;
     if(i==1){if(j&&u<.62)p=o.re(j,u<.45?.8:.4);else out=j?5:4;v=j?2.6:1;f=-.06}else if(c<7){out=mi(8,4.4,c/7);v=2.6}else if(c<10.2){out=cria?6:.8+j%2*.7;v=4.4;f=cria?.05:-.17}else{p=o.re(j,.6+.2*S_(o.t*.25+j));v=c<15?3.4:1.3;f=c<15?-.12:-.05}
     p=p||e(out,w);const n=Math.hypot(p[0]-b.E[X],p[1]-b.E[Z]),fu=K.agua(b.nx[0]-OFF.x,b.nx[2]-OFF.z,.42);
     if(!fu){const q=o.re(j);guia(b,q[0],q[1],2.4,.1)}else guia(b,p[0],p[1],cl(n*1.1,.5,v),f);b.c.rol=bote&&!cria&&c<10&&n<4?(j%2?1.2:-1.2):0;
     // na volta para o canal um deles salta
     if(i==2&&c>12&&c<16&&j==1+vo%3&&b.sv!=vo){b.sv=vo;b.salta({rumo:b.gu.rumo})}
     if(b.U>1.6&&(b.es0=(b.es0||0)-dt)<0){b.es0=.2;const s=b.nx[24],q=b.nx[26];SIN.espuma(s,q,rd(.14,.28)*(1+b.U*.15),rd(1,1.8),.7);if(b.U>3)K.gotas(b.nx[3],b.nx[5],4,1.8)}
     b.sop=(b.sop===undefined?rd(2,6):b.sop)-dt;if(b.sop<0&&!bote&&b.nome!='respira'){b.sop=rd(4,8);b.respira({rumo:b.gu?b.gu.rumo:b.E[H],vel:Math.min(v,1.8),depois:.05,fundo:.45})}}
   else if(i==3){const b=o.g;for(const[j,q]of b.entries()){
     // quem ficou quieto vê a mãe e o filhote passarem perto, a caminho do canal
     const per=o.cal>40&&(j==3||j==4),l=o.l||(o.l=rd()<.5?1:-1),a=o.az+PI/2*l,pp=B3[S.boat].zf*.6+6.5,Q=per?(u<.55?[OFF.x+S_(a)*pp,OFF.z+C_(a)*pp]:[OFF.x+S_(a)*pp-S_(o.az)*40,OFF.z+C_(a)*pp-C_(o.az)*40]):o.re(j,1.3,24);
     guia(q,Q[0]+(j==4?1.1:0),Q[1]+(j==4?.8:0),per?2.3:1.4,.3);q.sop-=dt;if(q.sop<0&&q.nome!='respira'){q.sop=rd(3,6);q.respira({rumo:q.gu.rumo,vel:per?2.2:1.4,depois:.05,fundo:.5})}}}
   // o cardume na frente deles: um arrepio que anda para a beira, e na hora do bote a água estoura
   const fo=i==1?mi(20,5,u):i==2?(c<7?mi(7,2.2,c/7):c<12.5?1.6:3.5):2.5,k=[.1,.3,bote?1:c<7?.4:.16,.14,0][i],[X_,Z_]=e(fo,i==2?S_(vo*2.1)*2.5:0);K.ferve(X_,Z_,bote?3.4:2,k,dt,0);pulo(X_,Z_,bote?3:1.8,dt*k*(bote?3:.8),/tainha|parati/i);o.av.merg=i==2?(bote?.75:.12):i==3?.04:0;
   if(bote){if(rd()<dt*(c<11?11:3)){const a=rd(-3.5,3.5),[x,z]=e(rd(-.2,2),a+S_(vo*2.1)*2.5);SIN.espuma(x,z,rd(.7,1.5),rd(1.8,3.4),1);K.gotas(x,z,12,rd(3,5.2));if(rd()<.5)NEVOA.sopra(x,.2,z,{vy:rd(1,2.4),r:rd(.25,.5),dr:.9,d:rd(.5,.9),a:.8,c:[1,1,1],g:3,ar:.2})}if(o.vb!=vo){o.vb=vo;const[x,z]=e(1.6,0);K.ouve(x,z,v=>SND.tapa(K.vol(v,16)*.8));if(d<34)FP.oc.solta({x,z,H:.12,fr:2.4,fi:.6})}}
   if(i>=2)K.mancha(o,...e(1.4,0),5.5,K.rampa(o,[0,0,.75,.6,0])*(o.cy>8?1:0),[.42,.34,.2,.05]);
   // na borda do lado do canal o peixe de boca que veio atrás pega; no meio do rebuliço a isca só leva pancada
   if((i==1||i==2||i==3)&&PESCA.I&&!PESCA.B){const I=PESCA.I,x=I.x+OFF.x-o.P[0],z=I.z+OFF.z-o.P[1],t=x*o.n[0]+z*o.n[1],l=Math.abs(x*o.n[1]-z*o.n[0]);if(t>3.6&&t<13&&l<9){o.pe=(o.pe||0)+dt;if(o.pe>3.5){o.pe=-7;if(rd()<.7)morde(daBeira)}}}},
  enrosca:(o,x,z)=>o.i==2&&!o.foi&&Math.hypot(x-o.x,z-o.z)<2.4?.4:0}); // põe um peixe da casa, já com vontade, na isca que está na água
 function morde(so,k=1){const l=ESPECIES.naAgua({env:S.env}).filter(q=>so(q[0]));if(!l.length)return 0;const sp=ESPECIES.escolhe(l);PESCA.oferece([{sp,kg:ESPECIES.peso(sp,ESPECIES.sorteia())*k,env:S.env,fuga:null}]);return 1}
 // o aviso do boto: ergue a cabeça e bate na água, arqueia o lombo e some fundo (Laguna: lombo em arco e mergulho; Tramandaí: batida de cabeça)
 CENA.aviso=function*(b,o){const{E,c,L,e}=b;F.solta(b);F.naPose(b,3);b.preso=1;c.h=o.rumo===undefined?E[H]:o.rumo;c.k=3;c.kv=3;c.onda=.6;c.incl=0;c.r=0;c.p=.98;c.dy=-L*.02;b.forca=.25;b.frq=1;yield*F.esp(.95);
  c.p=-.1;c.k=6;c.dy=L*.05;yield*F.esp(.3);F.pancada(b.nx[0],b.nx[2],E[H],L*.32,b.wn[2]*1.7,3.6,.34);o.bateu&&o.bateu(b.nx[0],b.nx[2]);yield*F.esp(.35);
  c.k=2.2;c.p=-1.05;c.dy=-L*.04;b.dob=[0,-.1,-.3,-.3];yield*F.esp(1);c.dy=-L*1.1;c.kv=1.7;yield*F.esp(1.3);b.dob=[0,0,0,0];F.solta(b);F.nadando(b);c.vel=e.v;c.y=-L*1.1;c.rumo=E[H]+PI;c.pit=null;yield*F.esp(2)};

 // ---------- 3. O boto que avisa a hora ----------
 // Pesca com botos de Laguna (SC) e da barra do Tramandaí (RS), de abril a agosto, com pico em maio e junho. Não é costume da Baía de Paranaguá: por isso só acontece no lugar 7.
 // Lá a rede é a tarrafa, da praia ou da canoa; com vara é adaptação do jogo. Tarrafa certa: 7,8 s depois do aviso e a 12 m em média; a errada, 21 s ou 21 m; com o aviso certo a chance é 17 vezes maior (Cantor e outros, 2023).
 const tainha=sp=>/tainha/i.test(sp.n)&&sp.modo=='pesca';
 nova({id:'boto-avisa-a-hora',n:'O boto que avisa a hora',tam:'m',s:[18,16,118,16,14],onde:[7],mes:[4,5,6,7,8],hora:9,h:1.3,arte:'fb tursiops-truncatus',quando:c=>dia(c)&&c.vento<7.5&&c.mar<1.5&&PESCA.on,pesca:{k:[1,.5,.16,.8,1]}},{
  ini(o){K.chama(o,'tursiops-truncatus')},
  f:[o=>{if(!K.frente(o,6.8,8.4,.4,2.5))return;o.d+=S.boat==4?10:S.boat==3?3:0;o.lon=17;o.vez=0;o.pt=-1;o.pegou=0;o.bra=0;o.I=PESCA.I;const l=rd()<.5?1:-1,a=o.az+l*.75;o.b0=K.bicho(o,'tursiops-truncatus',{x:OFF.x+S_(a)*(o.d+20),z:OFF.z+C_(a)*(o.d+20),rumo:a-l*2,fundo:1});o.la=l;o.vd=2.6;
     o.M=(k=0)=>[OFF.x+S_(o.az+o.la*.22)*(o.d+k),OFF.z+C_(o.az+o.la*.22)*(o.d+k)]},
   null,o=>{o.pt=0},o=>{const b=o.b0;if(!o.bra){const a=o.az+o.la*.9;b.respira({rumo:a,vel:2.4,cauda:1,depois:3})}},o=>{o.b0.nada(o.az,3,2.5)}],
  p(o,dt,i,u){const b=o.b0;if(!b)return;const br=G.st=='fight',I=PESCA.I,m=o.M(),[x,z]=m;o.x=x;o.z=z;b.sop=(b.sop===undefined?3:b.sop)-dt;
   const sopra=(t=6)=>{if(b.sop<0&&b.nome!='respira'){b.sop=t+rd(3);b.respira({rumo:b.gu?b.gu.rumo:b.E[H],vel:1.9,depois:.1,fundo:.6})}};
   // correr atrás dele ou jogar em cima encerra a visita: ele mergulha e não volta
   if(!o.bra&&i<3){if(corre(.9)&&dBarco(b)<24)o.sus=(o.sus||0)+dt;if(o.sus>3.5)o.bra=1;
    if(I&&I!==o.I){o.I=I;const X_=I.x+OFF.x,Z_=I.z+OFF.z;if(b.E[Y]>-1.1&&Math.hypot(X_-b.E[X],Z_-b.E[Z])<2)o.bra=1;
     else if(o.tb&&o.t-o.tb<8.5&&Math.hypot(X_-o.mx,Z_-o.mz)<7.5&&o.deu!=o.vez){o.deu=o.vez;K.depois(rd(.5,1.5),()=>{if(PESCA.I&&!PESCA.B&&rd()<.94)morde(tainha,1.2)})}}else if(!I)o.I=null;
    if(o.bra){b.respira({rumo:Math.atan2(b.E[X]-OFF.x,b.E[Z]-OFF.z),vel:3.4,depois:4,fundo:2});o.segura=0;K.depois(3,()=>{if(o.e.i<4)CENAS.diretor.pula(o.e,4)})}}
   if(o.bra)return;
   // sinal: uma nadadeira só, passando de um lado para o outro, com respiração comum. Ainda não quer dizer nada
   if(i<2){const a=o.az+o.la*mi(.75,.1,sv(0,1,(o.t)/34)),r=o.d+mi(19,o.lon-2,o.t/34);guia(b,OFF.x+S_(a)*r,OFF.z+C_(a)*r,1.9,.2);sopra(4.5);return}
   if(i==2){o.pt+=dt;const T=27,t=o.pt;o.segura=o.e.tf>112&&o.vez<5&&o.e.tf<175?1:0;
    if(br&&t>13){// peixe na linha: ele espera rondando ao largo
     o.pt=Math.min(o.pt,20);const a=o.az+o.la*.22+S_(o.t*.12)*.7;guia(b,OFF.x+S_(a)*(o.d+15),OFF.z+C_(a)*(o.d+15),1.6,.3);sopra(7);o.tb=0;return}
    if(t<12){// vem do largo empurrando o cardume para o barco: a marola de peixe anda na frente dele
     const[X_,Z_]=o.M(1.5),D=Math.hypot(b.E[X]-X_,b.E[Z]-Z_),f=cl((D-4)/Math.max(1,D),0,1),fx=mi(X_,b.E[X],f*.75),fz=mi(Z_,b.E[Z],f*.75);guia(b,X_,Z_,D>9?3.6:2.4,.12);if(D>8)sopra(3.4);if(D<2.6)o.pt=12;else if(t>10.5)o.pt=Math.max(10.5,o.pt-dt*.93);if(t>1.5){K.ferve(fx,fz,1.7,.12+.3*sv(2,11,t),dt,0);pulo(fx,fz,1.6,dt*.8,/tainha/i)}o.av1=0}
    else if(!o.av1){o.av1=1;o.vez++;const r=Math.atan2(OFF.x-b.E[X],OFF.z-b.E[Z]);b.faz('aviso',{rumo:r,bateu:(X_,Z_)=>{o.tb=o.t;[o.mx,o.mz]=o.M();K.ouve(X_,Z_,v=>SND.tapa(K.vol(v,24)));SIN.anel(X_,Z_,4.5,2.4,1);K.gotas(X_,Z_,16,3.4);if(dBarco(b)<24)FP.oc.solta({x:X_,z:Z_,H:.1,fr:1.8,fi:.5})}})}
    else if(o.tb&&o.t-o.tb<9){// a hora: o cardume espremido entre ele e o barco
     const q=o.t-o.tb,k=sv(0,.8,q)*(1-sv(6,9,q));K.ferve(o.mx,o.mz,3,k*.85,dt,0);pulo(o.mx,o.mz,2.6,dt*k*2.4,/tainha/i)}
    if(t>16.5){const a=o.az+o.la*mi(.9,.3,(t-16.5)/10);guia(b,OFF.x+S_(a)*(o.d+o.lon-3),OFF.z+C_(a)*(o.d+o.lon-3),3.2,.4);sopra(5)}
    if(t>T)o.pt=0,o.av1=0;return}
   if(i==3&&b.livre)b.respira({rumo:o.az+o.la*.9,vel:2.2,depois:.5})}});
 function mi(a,b,t){return a+(b-a)*t}
})();
