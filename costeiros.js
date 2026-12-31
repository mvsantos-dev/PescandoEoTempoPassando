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
 function mi(a,b,t){return a+(b-a)*t}
})();
