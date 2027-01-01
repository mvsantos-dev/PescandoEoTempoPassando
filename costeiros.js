// Grandes encontros da costa e do gelo: botos, golfinhos, focas, morsas e a corrida da sardinha (GRANDES, veja grandes.js). O estudo com as fontes está em docs/bichos-grandes.md.
// Distâncias, velocidades, tempos e forças sem fonte ao lado são ajuste do jogo.
(()=>{
 if(typeof GRANDES=='undefined'||typeof CENAS=='undefined')return;
 const{leva,anelBolhas,rd,cl,gira}=GRANDES,K=CENAS.kit,PI=Math.PI,sv=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},S_=Math.sin,C_=Math.cos;
 // começa com folga até o fim da tarde, para o auge ser visto com luz
 const dia=c=>c.hora>5&&c.hora<14.5,dBarco=b=>K.dist(b.E[0],b.E[2]);
 // Todas as cenas daqui passam por esta porta, que cuida do que é igual nelas:
 //  o sol: o dia do jogo passa em 5 minutos e meio, e uma cena leva a metade dele. Enquanto ela corre o sol anda a um quarto (ajuste do jogo). Quem já mandou no sol (boletim.js) continua mandando
 //  o barco que muda de lugar de uma vez (rebocado, porque encheu) ou troca de casco em cima de um bicho: a cena se despede
 const nova=(d,q)=>{const{ini,p,fim}=q;q.ini=o=>{o.bt=S.boat;if(!((G.lento||1)<.5)){o.l0=G.lento||1;G.lento=o.le=.25}ini(o)};
  q.p=(o,dt,i,u)=>{const m=o.ox!==undefined&&Math.hypot(OFF.x-o.ox,OFF.z-o.oz)>5,t=S.boat!=o.bt;o.bt=S.boat;if(m||t&&o.b.some(b=>!b.fim&&!b.ar&&BICHOS.doCasco(b.E[0],b.E[2])<b.L*.5+1.5)){o.nao=1;return}o.ox=OFF.x;o.oz=OFF.z;p(o,dt,i,u)};
  q.fim=o=>{if(o.le&&G.lento===o.le)G.lento=o.l0;o.le=0;fim&&fim(o)};GRANDES.nova(d,q)};
 // o barco correndo por vontade da pessoa: média de um segundo e pouco, e a remo só conta com a pá trabalhando. A onda que empurra o barco solto não assusta ninguém.
 // m e r: metros por segundo a motor e a remo. A remada cheia dá perto de 1, a marcha lenta vai até 3
 let vm=0,vt=0,pa=0;const corre=(m,r)=>{const h=G.t-vt;if(h){const k=cl(h*.8,0,1);vm+=(NAV.vel-vm)*k;pa+=((NAV.remo&&NAV.remos.some(q=>q.act>.3)?1:0)-pa)*k;vt=G.t}return NAV.movel&&(!FB().remo?vm>m:pa>.4&&vm>r)};
 // a reta que passa por (x,z) no rumo h é toda de água entre a e b metros?
 const rota=(x,z,h,a,b,f=4)=>{for(let u=a;u<=b;u+=9)if(!K.agua(x+S_(h)*u-OFF.x,z+C_(h)*u-OFF.z,f))return false;return true};
 // ponto do mundo no rumo a que fica a r metros do casco, qualquer que seja o barco
 const aolado=(a,r)=>{let d=1;while(d<60&&BICHOS.doCasco(OFF.x+S_(a)*d,OFF.z+C_(a)*d)<r)d+=.4;return[OFF.x+S_(a)*d,OFF.z+C_(a)*d]};
 // aves voando baixo em fila, todas para o mesmo lado. Depois roda(g) solta cada uma para girar em volta do ponto
 function fila(o,n,x,z,h,q={}){const g=K.aves(o,n,x,z,{r:5,alt:3.4,...q});g.l.forEach((b,i)=>{b.a=PI/2-h;b.w=0;b.e=(i-(n-1)/2)*.85+rd(-.15,.15);b.h=rd(-.7,1);b.x=x+S_(h)*b.e*5;b.z=z+C_(h)*b.e*5;b.y=g.alt});return g}
 const roda=(g,r,alt)=>{g.r=r;g.alt=alt;g.l.forEach((b,i)=>{b.a=rd(6.283);b.w=rd(.45,.8)*(i%2?1:-1);b.e=rd(.4,1.3);b.h=rd(-1.5,4)})};
 // peixe de um tipo só pulando fora d'água, q: chance neste passo. Menor que o salto comum do jogo, para não parecer do tamanho do boto
 const pulo=(x,z,r,q,re)=>{if(rd()>q||K.dist(x,z)>45)return;const l=FISH.filter(f=>f.es.includes(S.env)&&f.modo=='pesca'&&re.test(f.n));if(!l.length)return;const a=rd(6.283),k=r*Math.sqrt(rd()),e=l[rd(l.length)|0];SIN.salto(x+S_(a)*k,z+C_(a)*k,e,cl(e.L*.6/26,.45,1.6))};
 const vao=(g,h)=>{if(!g||!g.fica)return;K.solta(g);g.vx=S_(h)*9;g.vz=C_(h)*9};

 const{fer:F,CENA,ind}=BICHOS._,{X,Y,Z,H,P}=ind,DT=1/120,ROMPE='aoRomper';
 // rompe inclinada, de boca aberta, com a cabeça e a garganta fora da água, cai para a frente e desliza (Bryde no cardume). x,z: onde a cabeça rompe
 // sobe por baixo até a cabeça sair, segura a boca aberta no ar enquanto anda, e só depois deita e fecha
 CENA.abocanha=function*(b,o){const{E,c,L,e}=b,h=o.rumo===undefined?E[H]:o.rumo,S=S_(h),C=C_(h),x=o.x===undefined?E[X]+S*L:o.x,z=o.z===undefined?E[Z]+C*L:o.z,v=o.vel||4.2,ab=o.boca||.8;F.solta(b);b.preso=1;F.apoia(b,3);b.modo='pose';b.vy=0;
  let d=-L*.95,t=0,rom=0,sobe=0;c.p=.62;c.r=0;c.h=h;c.k=2.2;c.onda=.6;c.incl=0;c.kv=1.7;c.dy=-L*.34;if(!b.vis||b.T<.05){E[X]=x+S*d;E[Z]=z+C*d;E[H]=h;E[P]=.55;E[Y]=-L*.62;b.corta=1;F.zeraRastro(b)}b.forca=.5;b.frq=.7;b.fd=[-.2,0,-.3];b.fe=b.fd;
  F.marca(1,x,z,L*.12,2,{c:L*.08,h:.35});
  while(t<11){t+=DT;const u=rom?t-rom:0,q=rom?Math.max(.6,v*(1-u*.24)):v;d+=q*DT;c.px=x+S*(d-L*.375*C_(E[P]));c.pz=z+C*(d-L*.375*C_(E[P]));
   if(!sobe&&d>-L*.5){sobe=1;c.dy=L*.05;c.kv=5;c.p=.82}if(sobe&&u<2.4)b.boca=Math.min(ab,b.boca+DT*1.4);
   if(!rom){if(b.nx[1]>b.ha[0]+.5){rom=t;F.pancada(b.nx[0],b.nx[2],h,L*.24,b.wn[2]*1.5,3.6,.34);F.avisa(ROMPE,'romper',{b,x:b.nx[0],z:b.nx[2],v,ang:40,t:BICHOS._.T,boca:1})}}
   else{if(u>.5)b.papo=1;if(u>2.4){c.p=.03;c.dy=-b.wn[2]*.3;c.k=1.7;c.kv=2.6;if(!b.cb&&E[P]<.24){b.cb=1;F.pancada(b.nx[0],b.nx[2],h,L*.34,b.wn[2]*1.7,3.2,.4)}if(u>2.9)b.boca=Math.max(0,b.boca-DT*.34)}
    if(u<4.4&&rd()<DT*30){const a=rd(-1,1),r=b.wn[2]*1.25;F.gota(2,b.nx[3]+C*a*r,b.nx[4]-b.wn[1]*.3,b.nx[5]-S*a*r,S*q*.7+C*a*1.4,rd(.1,1.2),C*q*.7-S*a*1.4,rd(.6,1.3),.1,.36)}if(u>6.2)break}yield}
  b.cb=0;b.boca=0;F.solta(b);F.nadando(b);c.rol=0;c.pit=null;c.vel=e.v;c.y=-L*.3;yield*F.esp(1.4)};

 // ---------- 1. A corrida da sardinha ----------
 // Costa leste da África do Sul, junho e julho. Golfinhos-comuns em grupos de 50 a 3.000, aves às centenas e tubarões acompanham o cardume (O'Donoghue e outros, 2010); a baleia-de-Bryde é a parte rara do fim.
 // A ave de lá é o atobá-do-cabo: aqui são as aves pequenas do kit, brancas de ponta preta. É uma procissão: anda numa linha, passa ao largo do barco e vai embora, e quem segue encontra de novo
 nova({id:'corrida-da-sardinha',n:'A corrida da sardinha',tam:'g',s:[18,34,58,34,34],onde:[9],mes:[6,7],hora:8,h:1.4,arte:'fvb delphinus-delphis',quando:c=>dia(c)&&c.vento<11&&c.mar<2.6&&c.prof>12,
  pesca:{k:[1.1,1.5,1.8,.9,.45],so:sp=>/foguete|acrobata|trem|cardume/.test(sp.briga)&&(sp.cm?sp.cm[0]:0)>35,x:2.6}},{
  ini(o){K.chama(o,'delphinus-delphis');K.chama(o,'carcharodon-carcharias');K.chama(o,'balaenoptera-edeni')},
  f:[o=>{const q=o.dist;let ok=0;for(let k=0;k<40&&!ok;k++){o.dist=q;o.nao=0;if(!K.frente(o,15,18.5,.4,10))return;const d=o.d+(FB().porte==4?9:FB().porte==3?4:0),l=k%2?1:-1,af=o.az+l*.45;o.F=[OFF.x+S_(af)*d,OFF.z+C_(af)*d];o.h=af+l*PI/2;if(rota(...o.F,o.h,-64,56,10))ok=1}
    if(!ok){o.nao=1;return}o.s=-60;o.v=.75;o.medo=0;o.anda=dt=>{o.s+=o.v*dt;o.x=o.F[0]+S_(o.h)*o.s;o.z=o.F[1]+C_(o.h)*o.s};o.anda(0);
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
   // barco correndo para cima (motor acima de 1,6 m/s, ou remada cheia): a sardinha afunda e os golfinhos se afastam. Quem para, vê voltar mais adiante
   o.medo=cl(o.medo+(corre(1.6,.75)&&d<19?dt/3.5:-dt/22),0,1.4);const f=1-.75*sv(.4,1,o.medo),k=K.rampa(o,[.16,.55,1,.22,0])*f;
   if(i<4)for(const[a,r,q]of[[0,5,1],[-12,4,.6],[-24,3.2,.38]])K.ferve(o.x+S_(o.h)*a,o.z+C_(o.h)*a,r*(.7+.3*k),k*q,dt,.12);
   K.mancha(o,o.x-S_(o.h)*4,o.z-C_(o.h)*4,8.5,Math.min(1,k*1.15),o.w?[.12,.2,.2,.3]:[.045,.05,.08,.14]);
   if(i<1){const q=o.s+mi(-30,2,u);av.x=o.F[0]+S_(o.h)*q;av.z=o.F[1]+C_(o.h)*q}else for(const g of[av,o.av2])if(g&&g.fica){g.x=o.x;g.z=o.z}
   // golfinhos: em linha para a frente, depois em volta, soltando bolha
   if(i<4)for(const[j,b]of o.g.entries())if(b.livre){const a=o.t*.3+j*1.257,r=o.medo>.8?26:i<1?5:i==3?13:8.5,X=o.x+S_(o.h)*(i<1?12:0)+S_(a)*r,Z=o.z+C_(o.h)*(i<1?12:0)+C_(a)*r,h=Math.atan2(X-b.E[0],Z-b.E[2]),n=Math.hypot(X-b.E[0],Z-b.E[2]);
     if(rd()<(i<1?.65:i==2?.45:.3)&&o.medo<.6&&n>3&&pula(b,h));else b.respira({rumo:h,depois:.1,fundo:.9})}
   if((i==1&&u>.35||i==2&&u<.4)&&o.medo<.6){o.bu=(o.bu||0)+dt/11;if(o.bu>1){o.bu=0;o.bol=0}anelBolhas(o,o.x,o.z,7.5,o.bu,dt)}
   // o tubarão corta por dentro e a água abre
   if(i==2&&o.sh){if((o.ts-=dt)<0||o.ts<3.4&&Math.hypot(o.sh.E[0]-o.x,o.sh.E[2]-o.z)>11){// passou reto: vira e volta, sem chegar ao barco
     o.ts=rd(4,7);const a=rd(6.283),X=o.x+S_(a)*3,Z=o.z+C_(a)*3;o.sh.nada(Math.atan2(X-o.sh.E[0],Z-o.sh.E[2]),4.6,.32);o.cc=0}if(!o.cc&&Math.hypot(o.sh.E[0]-o.x,o.sh.E[2]-o.z)<4.5){o.cc=1;const x=o.sh.E[0],z=o.sh.E[2];SIN.redemoinho(x,z,1.5,1);K.gotas(x,z,18,4);SIN.espuma(x,z,1,3,1);K.ouve(x,z,d=>SND.tapa(K.vol(d,22)))}
    // peixe na linha no meio do cardume é do tubarão; na borda ele fica com quem pescou
    const B=PESCA.B;if(B&&Math.hypot(B.p[0]+OFF.x-o.x,B.p[2]+OFF.z-o.z)<5){o.lb=(o.lb||0)+dt;if(o.lb>4){const x=B.p[0]+OFF.x,z=B.p[2]+OFF.z;o.sh.nada(Math.atan2(x-o.sh.E[0],z-o.sh.E[2]),5,.4);if(o.lb>7||Math.hypot(x-o.sh.E[0],z-o.sh.E[2])<2.5){o.lb=-30;K.gotas(x,z,24,4);PESCA.rouba()}}}}
   // a baleia: a água estufa e clareia, as aves sobem, e a boca passa rasante pelo meio
   if(i==2&&u>.4&&!o.w){// a reta dela nunca passa a menos disto do barco, esteja ele onde estiver. Quem espantou o cardume vê a boca de longe
    const n=o.h+PI/2,la=(o.x-OFF.x)*S_(n)+(o.z-OFF.z)*C_(n),l=la<0?-1:1,e=Math.max(0,(FB().porte==4?26:FB().porte==3?19:15.5)+(o.medo>.5?16:0)-Math.abs(la));o.wx=o.x+S_(o.h)*6+S_(n)*l*e;o.wz=o.z+C_(o.h)*6+C_(n)*l*e;if(!K.agua(o.wx-OFF.x,o.wz-OFF.z,8)){o.wx-=S_(n)*l*2*(Math.abs(la)+e);o.wz-=C_(n)*l*2*(Math.abs(la)+e)}o.w=FP.oc.solta({tipo:3,x:o.wx,z:o.wz,H:0,r0:6,dura:60});o.tw=0;av.merg=o.av2.merg=.05;K.ouve(o.wx,o.wz,d=>SND.borbulha(K.vol(d,26)))}
   if(o.w&&!o.foi){o.tw+=dt;o.w.A=Math.min(.38,o.tw*.075);if(rd()<dt*12){const a=rd(6.283),r=rd(4.5);SIN.bolhas(o.wx+S_(a)*r,o.wz+C_(a)*r,rd(.4,1.1),1)}
    if(o.tw>3.2&&!o.W){const L=12.4;o.W=K.bicho(o,'balaenoptera-edeni',{x:o.wx-S_(o.h)*L*1.5,z:o.wz-C_(o.h)*L*1.5,rumo:o.h,fundo:7});o.W.faz('abocanha',{x:o.wx,z:o.wz,rumo:o.h})}
    o.segura=o.tw<16&&u>.9?1:0}
   if(o.foi&&o.W&&o.W.livre&&!o.foi2){o.foi2=1;o.W.respira({rumo:o.h,cauda:0})}else if(o.foi2&&o.W.livre&&i>2){if((o.rw=(o.rw===undefined?7:o.rw)-dt)<0){o.rw=12;o.W.respira({rumo:o.h})}}},
  rompe(o,q){if(q.b!=o.W)return;o.foi=1;o.segura=0;if(o.w)o.w.t=o.w.dura-7.9;FP.oc.solta({x:q.x,z:q.z,H:.75,fr:6,fi:.9});K.ouve(q.x,q.z,d=>{LEGENDA.diz('água pesada caindo',q.x,q.z,8);SND.rompe(K.vol(d,40)*K.alto()*.8);SND.queda(.25,K.vol(d,34)*K.alto());if(d<60)K.treme('O')});K.gotas(q.x,q.z,26,4)},
  // a boca leva o que estiver na frente, linha também: pesa e solta
  enrosca:(o,x,z)=>o.foi&&o.i==2&&Math.hypot(x-o.wx,z-o.wz)<5?1:0,
  fim(o){if(o.w)o.w.t=o.w.dura}});
 // quem está parado de cabeça em pé se afasta se o casco vem para cima dele
 const folga=(b,m,dt)=>{const c=b.c;if(b.modo!='pose')return;const d=BICHOS.doCasco(b.E[X],b.E[Z]);if(d<m){const a=Math.atan2(b.E[X]-OFF.x,b.E[Z]-OFF.z),v=cl((m-d)*1.6,.2,2.4)*dt;c.px+=S_(a)*v;c.pz+=C_(a)*v}};
 // salta de onde está, no rumo pedido, e só com o caminho todo longe do casco. Recém-nascido não salta: o salto de estreia (bichos.js) escolhe sozinho um lugar perto do barco
 const pula=(b,h)=>{if(b.T<.3||Math.abs(gira(b.E[H]-h))>.6)return 0;for(let d=0;d<16;d+=3)if(BICHOS.doCasco(b.E[X]+S_(h)*d,b.E[Z]+C_(h)*d)<4)return 0;return b.salta({rumo:h})};
 // leva um bicho até um ponto sem refazer a cena dele a cada passo
 // firme: corrige o rumo a cada passo (sem isso ele só acerta quando volta a respirar, mais solto)
 function guia(b,X_,Z_,v,f,firme){if(b.nome=='respira'&&!b.livre||b.nome=='salta'&&!b.livre)return;const q=b.gu||(b.gu={});q.rumo=Math.atan2(X_-b.E[X],Z_-b.E[Z]);q.fundo=f;if(b.nome!='nada'||b.livre||b.meu!=q){q.vel=v;b.faz('nada',q);b.meu=q}if(firme){b.c.rumo=q.rumo;b.c.y=-f}b.c.vel=v}

 // ---------- 2. O boto-cinza na beira ----------
 // De 2 a 9 botos encurralam o cardume no raso e um fica de tocaia a 1 m da terra por até 10 s (Cananéia, estuário vizinho; nunca se jogam na praia). Aves junto: média de 5 botos e 17 aves na Ilha das Peças, mais na enchente.
 // No jogo: a beira de verdade da baía. Vem do canal, ataca, vira em U, descansa e repete. Remar depressa para cima acaba com tudo
 // O barranco: onde a lama acaba e a água fica funda, no mapa de verdade. No mangue sem mapa vale a ilha de raízes (pontos.js). longe: até onde procura. Além de 30 m um boto de 1,8 m não se vê, então a cena só chama quem pesca perto da beira
 let bar=null,barT=-99;
 function barranco(longe=0){if(!MARGEM.on)return ilhota(longe||30);if(G.t-barT<12&&G.t>=barT&&bar&&bar.l==longe&&Math.hypot(bar.ox-OFF.x,bar.oz-OFF.z)<4)return bar.x?bar:null;barT=G.t;bar={ox:OFF.x,oz:OFF.z,l:longe};if(BAIA.dist(OFF.x,OFF.z)>75)return null;
  let m=1e9;const q=!FB().remo?20:11,h0=K.olhar(),fu=(x,z)=>MARGEM.fundo(x-OFF.x,z-OFF.z);
  for(let r=FB().porte>2?17:9.5;r<(longe?75:34);r+=1.5)for(let k=0;k<32;k++){const a=k*PI/16,x=OFF.x+S_(a)*r,z=OFF.z+C_(a)*r,n=Math.abs(r-q)+Math.abs(gira(a-h0))*5;if(n>=m||BAIA.dist(x,z)>27)continue;const f=fu(x,z);if(f<.55||f>1.5)continue;
   let nx=BAIA.dist(x+3,z)-BAIA.dist(x-3,z),nz=BAIA.dist(x,z+3)-BAIA.dist(x,z-3);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(fu(x-nx*13,z-nz*13)>f-.4||fu(x+nx*12,z+nz*12)<f+.25||fu(x+nz*5+nx,z-nx*5+nz)<.4||fu(x-nz*5+nx,z+nx*5+nz)<.4)continue;
   let ok=1;for(let u=.15;u<.95;u+=.12)if(MARGEM.fundo(S_(a)*r*u,C_(a)*r*u)<.3)ok=0;if(!ok)continue;m=n;bar.x=x;bar.z=z;bar.n=[nx,nz];bar.r=r;bar.a=a}
  return bar.x?bar:null}
 function ilhota(L){let m=null,r=L;for(const c of LUGAR.coisas||[])if(c.k=='mangue'){const d=K.dist(c.x,c.z);if(d<r&&d>10){r=d;m=c}}if(!m)return null;const a=K.rumo(m.x,m.z);return{x:m.x-S_(a)*3.4,z:m.z-C_(a)*3.4,n:[-S_(a),-C_(a)],r:r-3.4,a,ilha:1}}
 const daBeira=sp=>/^(tainha|parati|robalo|peva)/.test(sp.id)||/tainha|parati|robalo/i.test(sp.n);
 nova({id:'boto-cinza-na-beira',n:'Boto-cinza na beira',tam:'m',s:[18,20,66,22,22],onde:[0,1],barco:0,hora:8,h:1,arte:'fvb sotalia-guianensis',quando:c=>dia(c)&&!c.vaza&&c.vento<9&&!!barranco(),pesca:{k:[1,1.2,1.4,1.2,1],so:daBeira,x:2.4}},{
  ini(o){K.chama(o,'sotalia-guianensis')},
  f:[o=>{let q=barranco();if(!q){// pedida pelo endereço, longe da beira: o barco já começa perto dela
     q=barranco(75);if(G.prova){if(q){const k=q.r-(FB().porte>2?22:!FB().remo&&!q.ilha?18:12);NAV.poe(OFF.x+S_(q.a)*k,OFF.z+C_(q.a)*k)}else if(MARGEM.on)NAV.poe(...MARGEM.comeco(!FB().remo?1:0));o.ox=undefined;q=barranco()||q}}if(!q){o.nao=1;return}o.P=[q.x,q.z];o.n=q.n;o.x=q.x+q.n[0]*2;o.z=q.z+q.n[1]*2;o.az=q.a;o.d=q.r;o.medo=0;o.cal=0;{// o canal fica do lado: o caminho deles entorta para não passar por dentro do barco
     const l=(OFF.x-q.x)*q.n[1]-(OFF.z-q.z)*q.n[0]>0?-1:1;o.em=(t,u)=>{u+=l*Math.max(0,t-7)*.75;return[o.P[0]+o.n[0]*t+o.n[1]*u,o.P[1]+o.n[1]*t-o.n[0]*u]}}
    // o descanso é no fundo, entre o barranco e o barco: ali se vê cada um deles
     const fd=l=>K.agua(S_(o.az+l*.65)*11,C_(o.az+l*.65)*11,1)?MARGEM.fundo(S_(o.az+l)*14,C_(o.az+l)*14):0;o.ld=fd(1)>fd(-1)?1:-1;o.re=(j,k=.62,r=8.2)=>{const a=o.az+o.ld*(k+(j-2)*.09),q=r+(j%3)*1.3+(FB().porte==4?14:FB().porte==3?5:0);return[OFF.x+S_(a)*q,OFF.z+C_(a)*q]};
    // atobá-pardo perto das ilhas de fora, biguá preto lá para dentro
    const pr=OFF.z>1100||OFF.x<-1500||S.env==1;o.av=fila(o,7,...o.em(6,-46),Math.atan2(o.n[1],-o.n[0]),pr?{cor:'#23262b',ponta:'#15171b',asa:.8,alt:4}:{cor:'#5b4637',ponta:'#33261d',asa:.85,alt:4});o.h0=Math.atan2(o.n[1],-o.n[0]);
    // um já está de tocaia, quase na terra
    const t=o.em(.9,1.5);o.g=[K.bicho(o,'sotalia-guianensis',{x:t[0],z:t[1],rumo:o.h0,fundo:.4})];o.g[0].faz('fica',{x:t[0],z:t[1],h:o.h0,t:15,funda:1.1})},
   o=>{roda(o.av,5,6);for(let j=1;j<5;j++){const p=o.re(j,1.5,25),b=K.bicho(o,'sotalia-guianensis',{x:p[0],z:p[1],rumo:o.az-o.ld*1.6,fundo:.8,...(j==4?{escala:.62}:{})});o.g.push(b)}},
   o=>{o.av.merg=.3;o.cy=0},o=>{o.av.merg=.04},o=>{if(o.av.fica){K.solta(o.av)}for(const b of o.g){const p=o.re(0,1.4,70);b.nada(Math.atan2(p[0]-b.E[X],p[1]-b.E[Z]),1.8,.8)}}],
  p(o,dt,i,u){if(!o.g)return;const d=K.dist(o.x,o.z),e=o.em,vem=corre(1,.55);
   if(vem&&d<(!FB().remo?36:26)&&!o.foi)o.medo+=dt*(!FB().remo?.4:.3);else o.medo=Math.max(0,o.medo-dt*.08);if(!vem)o.cal+=dt;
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
     if(i==2&&c>12&&c<16&&j==1+vo%3&&b.sv!=vo){b.sv=vo;pula(b,b.gu.rumo)}
     if(b.U>1.6&&(b.es0=(b.es0||0)-dt)<0){b.es0=.2;const s=b.nx[24],q=b.nx[26];SIN.espuma(s,q,rd(.14,.28)*(1+b.U*.15),rd(1,1.8),.7);if(b.U>3)K.gotas(b.nx[3],b.nx[5],4,1.8)}
     b.sop=(b.sop===undefined?rd(2,6):b.sop)-dt;if(b.sop<0&&!bote&&b.nome!='respira'){b.sop=rd(4,8);b.respira({rumo:b.gu?b.gu.rumo:b.E[H],vel:Math.min(v,1.8),depois:.05,fundo:.45})}}
   else if(i==3){const b=o.g;for(const[j,q]of b.entries()){
     // quem ficou quieto vê a mãe e o filhote passarem perto, a caminho do canal
     const per=o.cal>40&&(j==3||j==4),l=o.l||(o.l=rd()<.5?1:-1),a=o.az+PI/2*l,pp=B3[S.boat].zf*.6+6.5,Q=per?(u<.55?[OFF.x+S_(a)*pp,OFF.z+C_(a)*pp]:[OFF.x+S_(a)*pp-S_(o.az)*40,OFF.z+C_(a)*pp-C_(o.az)*40]):o.re(j,1.3,24);
     guia(q,Q[0]+(j==4?1.1:0),Q[1]+(j==4?.8:0),per?2.3:1.4,.3);q.sop-=dt;if(q.sop<0&&q.nome!='respira'){q.sop=rd(3,6);q.respira({rumo:q.gu.rumo,vel:per?2.2:1.4,depois:.05,fundo:.5})}}}
   // o cardume na frente deles: um arrepio que anda para a beira, e na hora do bote a água estoura
   const fo=i==1?mi(20,5,u):i==2?(c<7?mi(7,2.2,c/7):c<12.5?1.6:3.5):2.5,k=[.1,.3,bote?1:c<7?.4:.16,.14,0][i],[X_,Z_]=e(fo,i==2?S_(vo*2.1)*2.5:0);K.ferve(X_,Z_,bote?3.4:2,k,dt,0);pulo(X_,Z_,bote?3:1.8,dt*k*(bote?3:.8),/tainha|parati/i);o.av.merg=i==2?(bote?.75:.12):i==3?.04:0;
   if(bote){if(rd()<dt*(c<11?11:3)){const a=rd(-3.5,3.5),[x,z]=e(rd(-.2,2),a+S_(vo*2.1)*2.5);SIN.espuma(x,z,rd(.7,1.5),rd(1.8,3.4),1);K.gotas(x,z,12,rd(3,5.2));if(rd()<.5)NEVOA.sopra(x,.2,z,{vy:rd(1,2.4),r:rd(.25,.5),dr:.9,d:rd(.5,.9),a:.8,c:[1,1,1],g:3,ar:.2})}if(o.vb!=vo){o.vb=vo;const[x,z]=e(1.6,0);K.ouve(x,z,v=>{LEGENDA.diz('água batendo no barranco',x,z,15);SND.tapa(K.vol(v,16)*.8)});if(d<34)FP.oc.solta({x,z,H:.12,fr:2.4,fi:.6})}}
   if(i>=2)K.mancha(o,...e(1.4,0),5.5,K.rampa(o,[0,0,.75,.6,0])*(o.cy>8?1:0),[.42,.34,.2,.05]);
   // na borda do lado do canal o peixe de boca que veio atrás pega; no meio do rebuliço a isca só leva pancada
   if((i==1||i==2||i==3)&&PESCA.I&&!PESCA.B){const I=PESCA.I,x=I.x+OFF.x-o.P[0],z=I.z+OFF.z-o.P[1],t=x*o.n[0]+z*o.n[1],l=Math.abs(x*o.n[1]-z*o.n[0]);if(t>3.6&&t<13&&l<9){o.pe=(o.pe||0)+dt;if(o.pe>3.5){o.pe=-7;if(rd()<.7)morde(daBeira)}}}},
  enrosca:(o,x,z)=>o.i==2&&!o.foi&&Math.hypot(x-o.x,z-o.z)<2.4?.4:0}); // põe um peixe da casa, já com vontade, na isca que está na água
 function morde(so,k=1){const l=ESPECIES.naAgua({env:S.env}).filter(q=>so(q[0]));if(!l.length)return 0;const sp=ESPECIES.escolhe(l);PESCA.oferece([{sp:sp.id,kg:ESPECIES.peso(sp,ESPECIES.sorteia())*k,env:S.env,fuga:null}]);return 1}
 // o aviso do boto: ergue a cabeça e bate na água, arqueia o lombo e some fundo (Laguna: lombo em arco e mergulho; Tramandaí: batida de cabeça)
 CENA.aviso=function*(b,o){const{E,c,L,e}=b;F.solta(b);F.naPose(b,3);b.preso=1;c.h=o.rumo===undefined?E[H]:o.rumo;c.k=3;c.kv=3;c.onda=.6;c.incl=0;c.r=0;c.p=.98;c.dy=-L*.02;b.forca=.25;b.frq=1;yield*F.esp(.95);
  c.p=-.1;c.k=6;c.dy=L*.05;yield*F.esp(.3);F.pancada(b.nx[0],b.nx[2],E[H],L*.32,b.wn[2]*1.7,3.6,.34);o.bateu&&o.bateu(b.nx[0],b.nx[2]);yield*F.esp(.35);
  c.k=2.2;c.p=-1.05;c.dy=-L*.04;b.dob=[0,-.1,-.3,-.3];yield*F.esp(1);c.dy=-L*1.1;c.kv=1.7;yield*F.esp(1.3);b.dob=[0,0,0,0];F.solta(b);F.nadando(b);c.vel=e.v;c.y=-L*1.1;c.rumo=E[H]+PI;c.pit=null;yield*F.esp(2)};

 // ---------- 3. O boto que avisa a hora ----------
 // Pesca com botos de Laguna (SC) e da barra do Tramandaí (RS), de abril a agosto, com pico em maio e junho. Não é costume da Baía de Paranaguá: por isso só acontece no lugar 7.
 // Lá a rede é a tarrafa, da praia ou da canoa; com vara é adaptação do jogo. Tarrafa em sincronia: 7,8 s depois do aviso e a 12 m do boto, em média; fora dela, 21 s ou 21 m. Com boto por perto a chance de pegar tainha é 17 vezes a de quando não há boto (Cantor e outros, 2023).
 const tainha=sp=>/tainha/i.test(sp.n)&&sp.modo=='pesca';
 nova({id:'boto-avisa-a-hora',n:'O boto que avisa a hora',tam:'m',s:[18,16,118,16,14],onde:[7],mes:[4,5,6,7,8],hora:7,h:1.3,arte:'fb tursiops-truncatus',quando:c=>dia(c)&&c.vento<7.5&&c.mar<1.5&&PESCA.on,pesca:{k:[1,.5,.1,.8,1]}},{
  ini(o){K.chama(o,'tursiops-truncatus')},
  f:[o=>{if(!K.frente(o,6.8,8.4,.4,2.5))return;o.d+=FB().porte==4?10:FB().porte==3?3:0;o.lon=17;o.vez=0;o.pt=-1;o.pegou=0;o.bra=0;o.I=PESCA.I;const l=rd()<.5?1:-1,a=o.az+l*.75;o.b0=K.bicho(o,'tursiops-truncatus',{x:OFF.x+S_(a)*(o.d+20),z:OFF.z+C_(a)*(o.d+20),rumo:a-l*2,fundo:1});o.la=l;o.vd=2.6;
     o.M=(k=0)=>[OFF.x+S_(o.az+o.la*.22)*(o.d+k),OFF.z+C_(o.az+o.la*.22)*(o.d+k)]},
   null,o=>{o.pt=0},o=>{const b=o.b0;if(!o.bra){const a=o.az+o.la*.9;b.respira({rumo:a,vel:2.4,cauda:1,depois:3})}},o=>{o.b0.nada(o.az,3,2.5)}],
  p(o,dt,i,u){const b=o.b0;if(!b)return;const br=G.st=='fight',I=PESCA.I,m=o.M(),[x,z]=m;o.x=x;o.z=z;b.sop=(b.sop===undefined?3:b.sop)-dt;
   const sopra=(t=6)=>{if(b.sop<0&&b.nome!='respira'){b.sop=t+rd(3);b.respira({rumo:b.gu?b.gu.rumo:b.E[H],vel:1.9,depois:.1,fundo:.6})}};
   // correr atrás dele ou jogar em cima encerra a visita: ele mergulha e não volta
   if(!o.bra&&i<3){o.sus=corre(1.1,.5)&&dBarco(b)<24?(o.sus||0)+dt:Math.max(0,(o.sus||0)-dt*.4);if(o.sus>3.5)o.bra=1;
    if(I&&I!==o.I){o.I=I;const X_=I.x+OFF.x,Z_=I.z+OFF.z;if(b.E[Y]>-1.1&&Math.hypot(X_-b.E[X],Z_-b.E[Z])<2)o.bra=1;
     else if(o.tb&&o.t-o.tb<8.5&&Math.hypot(X_-o.mx,Z_-o.mz)<7.5&&o.deu!=o.vez){o.deu=o.vez;K.depois(rd(.5,1.5),()=>{if(PESCA.I&&!PESCA.B&&rd()<.94)morde(tainha,1.2)})}}else if(!I)o.I=null;
    if(o.bra){b.respira({rumo:Math.atan2(b.E[X]-OFF.x,b.E[Z]-OFF.z),vel:3.4,depois:4,fundo:2});o.segura=0;K.depois(3,()=>{if(o.e.i<4)CENAS.diretor.pula(o.e,4)})}}
   if(o.bra)return;
   // sinal: uma nadadeira só, passando de um lado para o outro, com respiração comum. Ainda não quer dizer nada
   if(i<2){const a=o.az+o.la*mi(.75,.1,sv(0,1,(o.t)/34)),r=o.d+mi(19,o.lon-2,o.t/34);guia(b,OFF.x+S_(a)*r,OFF.z+C_(a)*r,1.9,.2);sopra(4.5);return}
   if(i==2){o.pt+=dt;const T=27,t=o.pt;o.segura=o.ti>112&&o.vez<5&&o.ti<175?1:0;
    if(br&&t>13){// peixe na linha: ele espera rondando ao largo
     o.pt=Math.min(o.pt,20);const a=o.az+o.la*.22+S_(o.t*.12)*.7;guia(b,OFF.x+S_(a)*(o.d+15),OFF.z+C_(a)*(o.d+15),1.6,.3);sopra(7);o.tb=0;return}
    if(t<12){// vem do largo empurrando o cardume para o barco: a marola de peixe anda na frente dele
     const[X_,Z_]=o.M(1.5),D=Math.hypot(b.E[X]-X_,b.E[Z]-Z_),f=cl((D-4)/Math.max(1,D),0,1),fx=mi(X_,b.E[X],f*.75),fz=mi(Z_,b.E[Z],f*.75);guia(b,X_,Z_,D>9?3.6:2.4,.12,1);if(D>8)sopra(3.4);if(D<2.6)o.pt=12;else if(t>10.5)o.pt=Math.max(10.5,o.pt-dt*.93);if(t>1.5){K.ferve(fx,fz,1.7,.12+.3*sv(2,11,t),dt,0);pulo(fx,fz,1.6,dt*.8,/tainha/i)}o.av1=0}
    else if(!o.av1){o.av1=1;o.vez++;const r=Math.atan2(OFF.x-b.E[X],OFF.z-b.E[Z]);b.faz('aviso',{rumo:r,bateu:(X_,Z_)=>{o.tb=o.t;[o.mx,o.mz]=o.M();K.ouve(X_,Z_,v=>{LEGENDA.diz('um tapa seco na água',X_,Z_);SND.tapa(K.vol(v,24))});SIN.anel(X_,Z_,4.5,2.4,1);K.gotas(X_,Z_,16,3.4);if(dBarco(b)<24)FP.oc.solta({x:X_,z:Z_,H:.1,fr:1.8,fi:.5})}})}
    else if(o.tb&&o.t-o.tb<9){// a hora: o cardume espremido entre ele e o barco
     const q=o.t-o.tb,k=sv(0,.8,q)*(1-sv(6,9,q));K.ferve(o.mx,o.mz,3,k*.85,dt,0);pulo(o.mx,o.mz,2.6,dt*k*2.4,/tainha/i)}
    if(t>16.5){const a=o.az+o.la*mi(.9,.3,(t-16.5)/10);guia(b,OFF.x+S_(a)*(o.d+o.lon-3),OFF.z+C_(a)*(o.d+o.lon-3),3.2,.4);sopra(5)}
    if(t>T)o.pt=0,o.av1=0;return}
   if(i==3&&b.livre)b.respira({rumo:o.az+o.la*.9,vel:2.2,depois:.5})}});
 // malhas próprias daqui, para as duas imagens (COISAS.malhas)
 const MALHA=COISAS.malhas;
 // golfinho de longe, em arco: um corpo simples que só aparece no ar. O de perto é o de bichos.js
 function golfinho(k,x0=0,y0=0,z0=0,e=1){const N=[[1.05,-.2,.02],[.9,-.12,.05],[.72,0,.13],[.35,.12,.19],[-.05,.15,.2],[-.45,.05,.14],[-.8,-.12,.06],[-1,-.25,.03]],T=[[0,0],[1,0],[1,1]],v=(x,y,z)=>[x0+x*e,y0+y*e,z0+z*e],P=(i,x,y)=>v(N[i][2]*x*.85,N[i][1]+N[i][2]*y,N[i][0]);for(let i=0;i<7;i++)for(const s of[-1,1]){k.quad(P(i,0,1),P(i+1,0,1),P(i+1,s,.25),P(i,s,.25),'#26303a');k.quad(P(i,s,.25),P(i+1,s,.25),P(i+1,s*.7,-.7),P(i,s*.7,-.7),i<4?'#b9aa7c':'#7f8d97');k.quad(P(i,s*.7,-.7),P(i+1,s*.7,-.7),P(i+1,0,-1),P(i,0,-1),'#eef1ee')}
  for(const s of[-.012,.012])k.tri(v(s,.33,.12),v(s,.33,-.2),v(s,.58,-.2),k.C('#1f282f'),0,T);for(const s of[-1,1]){k.tri(v(0,-.25,-.96),v(s*.27,-.28,-1.2),v(0,-.27,-1.08),k.C('#1f282f'),0,T);k.tri(v(s*.12,-.02,.5),v(s*.34,-.2,.25),v(s*.14,-.06,.3),k.C('#26303a'),0,T)}}
 MALHA.golfo=k=>golfinho(k);
 // três saindo juntos, ombro a ombro, como eles fazem: a multidão com um terço dos desenhos
 MALHA.golfo3=k=>{golfinho(k);golfinho(k,1.5,-.12,-.55,.92);golfinho(k,-1.8,-.2,.35,.78)};

 // ---------- 4. O mar de golfinhos ----------
 // Golfinho-comum: grupos de centenas e, às vezes, de 10.000 (NOAA), em blocos de 20 a 30. Uma faixa branca no horizonte que não segue o vento, a passagem, os últimos na proa e o silêncio.
 // De perto são bichos inteiros; o resto é um corpo simples no ar, salpico e som. Na passagem ninguém morde; depois sobra atum lá de onde eles vieram
 const atum=sp=>/atum|bonito|albacora|cavala|cavalinha|olhete|serra|anchova|dourado/i.test(sp.n);
 nova({id:'mar-de-golfinhos',n:'O mar de golfinhos',tam:'g',s:[24,20,46,22,28],onde:[5,7,9,10,12,13,14,17],mes:{5:TODOS(),7:TODOS(),9:[6,7],10:TODOS(),12:TODOS(),13:TODOS(),14:[5,6,7,8,9],17:TODOS()},hora:8,h:1.1,arte:'fb delphinus-delphis',quando:c=>dia(c)&&c.vento<10&&c.mar<2.4&&c.neblina<.4,pesca:{k:[1,.7,.08,.8,1.3],so:atum,x:2.4}},{
  ini(o){K.chama(o,'delphinus-delphis')},
  f:[o=>{const h0=K.olhar();let a=null;for(let k=0;k<26&&a===null;k++){const q=h0+(k%2?1:-1)*(k>>1)*.24+rd(-.1,.1);if(rota(OFF.x,OFF.z,q,16,170,8)&&rota(OFF.x,OFF.z,q+PI,16,70,6)&&rota(OFF.x+C_(q)*30,OFF.z-S_(q)*30,q,10,110,6)&&rota(OFF.x-C_(q)*30,OFF.z+S_(q)*30,q,10,110,6))a=q}if(a===null){o.nao=1;return}
    o.az=a;o.h=a+PI;o.fr=175;o.x=OFF.x;o.z=OFF.z;o.d=0;o.O=[OFF.x,OFF.z];o.v=4.6;o.l=[];o.sp=0;o.bi=[];o.cv=0;
    // cada um da multidão: u de lado (mais juntos perto do barco), w atrás da frente
    for(let j=0;j<72;j++)o.l.push({u:rd(-1,1)*rd(14,56),w:rd()<.42?rd(0,18):rd(12,100),t:rd(2),T:rd(1.3,2),A:rd(.6,1.4),c:K.coisa(o,j%5<3?'golfo3':'golfo',0,0,{y:-9,longe:.01})})},
   o=>{o.av=K.aves(o,8,OFF.x+S_(o.az)*o.fr,OFF.z+C_(o.az)*o.fr,{r:16,alt:13,asa:.8})},
   null,
   o=>{o.av&&K.solta(o.av)},o=>{for(const b of o.bi)if(!b.fim)b.nada(o.h,4.4,2)}],
  p(o,dt,i,u){if(!o.l)return;
   // u e w no mundo: a frente anda no rumo o.h e passa pelo barco
   o.fr-=o.v*dt;const S1=S_(o.az),C1=C_(o.az),ox=o.O[0]+(OFF.x-o.O[0])*.5,oz=o.O[1]+(OFF.z-o.O[1])*.5;const em=(U,W)=>[ox+S1*(o.fr+W)+C1*U,oz+C1*(o.fr+W)-S1*U];
   const lib=B3[S.boat].b+2.6+(FB().porte>2?3:0),segue=i<3?1:0,S0=B3[S.boat];let per=0;
   for(const q of o.l){q.t+=dt;if(q.t>q.T){q.t-=q.T;q.T=rd(1.3,2);q.A=rd(.6,1.4);q.no=0;
      if(segue&&o.fr+q.w<-40){q.w=rd(24,94)-o.fr;q.u=rd(-1,1)*rd(14,56)}}
     let[x,z]=em(q.u,q.w);const dx=x-OFF.x,dz=z-OFF.z,D=Math.hypot(dx,dz);
     // ninguém passa por dentro do barco nem da terra
     const c=q.c,ar=q.t<q.T*.5;if(BICHOS.doCasco(x,z)<lib){q.u+=Math.sign(q.u||1)*dt*5}
     if(!ar||D>240||D<13||!K.agua(dx,dz,2)){if(q.no==1&&D<240){q.no=2;respinga(o,x,z,D)}c.longe=.01;continue}
     if(!q.no){q.no=1;respinga(o,x,z,D)}
     const k=q.t/(q.T*.5),y=FP.height(dx,dz);c.x=x;c.z=z;c.g=o.h;c.longe=260;c.y=y-.18+S_(k*PI)*q.A;c.pe=(k-.5)*1.5;if(D<60)per++}
   // a faixa branca: salpico baixo ao longo da frente inteira
   if(i<3&&o.fr>-30){o.sp+=dt*(o.fr>60?110:50);while(o.sp>1){o.sp--;const U=rd(-75,75),[x,z]=em(U,rd(0,1)*rd(0,22)),D=K.dist(x,z);if(D>34&&K.agua(x-OFF.x,z-OFF.z,2))NEVOA.sopra(x,rd(.1,.5),z,{vy:rd(.8,2.2),r:rd(.45,.95)*(1+D/150),dr:.9,d:rd(.6,1.2),a:.85,c:[1,1,1],g:2,ar:.2})}}
   // no meio da multidão a água fica branca por toda parte, e não só na frente dela
   else if(i<3){o.sp+=dt*42*(i<2?1:1-sv(.86,1,u));while(o.sp>1){o.sp--;const a=rd(6.283),D=rd(20,95),x=OFF.x+S_(a)*D,z=OFF.z+C_(a)*D;if(K.agua(x-OFF.x,z-OFF.z,2))NEVOA.sopra(x,rd(.05,.3),z,{vy:rd(.7,1.8),vx:S_(o.h)*2,vz:C_(o.h)*2,r:rd(.3,.65)*(1+D/140),dr:.8,d:rd(.5,1),a:.85,c:[1,1,1],g:2.4,ar:.2})}}
   if(o.av&&o.av.fica)[o.av.x,o.av.z]=em(0,14);
   // chuva que cresce, sopros e estalos
   const lo=o.fr>0?o.fr:Math.max(0,-o.fr-110),k=[.35,.7,1,.35,0][i]*Math.exp(-lo/85);{const[x,z]=em(0,Math.max(0,-o.fr));SND.laco('ferve',k*1.1,x,z);if(k>.12)LEGENDA.diz('chiado de água, como chuva',x,z,30);if(i>0&&i<3)SND.laco('corre',k*.35,x,z)}
   if(i<3&&rd()<dt*k*3.4){const[x,z]=em(rd(-22,22),rd(0,30));K.ouve(x,z,d=>rd()<.6?SND.sopro(2.1,K.vol(d,20)*.8):SND.tapa(K.vol(d,14)*.5))}
   // os de perto: levas de três, dos dois lados do barco
   if(i==2&&o.fr<34||i==1&&o.fr<34){if((o.cv-=dt)<0&&o.bi.filter(b=>!b.fim).length<6){o.cv=3.7;const l=(o.lv=-(o.lv||1)),q=NAV.h-o.az,meia=Math.max(S0.zf,-S0.za)*Math.abs(S_(q))+S0.b*Math.abs(C_(q));for(let j=0;j<3;j++){const U=l*(meia+2.8+j*2.2),W=Math.max(24,-S0.za+8)+j*2.4,x=OFF.x+S1*W+C1*U,z=OFF.z+C1*W-S1*U;if(!K.agua(x-OFF.x,z-OFF.z,3))continue;const b=K.bicho(o,'delphinus-delphis',{x,z,rumo:o.h,fundo:1.4});b.sa=rd(.2,1.2);o.bi.push(b)}}}
   for(const b of o.bi){if(b.fim)continue;const w=(b.E[X]-OFF.x)*S1+(b.E[Z]-OFF.z)*C1;if(w<-52||K.dist(b.E[X],b.E[Z])>75){b.tira();continue}
     if(b.pr||i>3)continue;b.sa-=dt;if(b.sa<0&&(b.livre||b.nome=='nada')){b.sa=rd(.4,1.4);if(!(rd()<.62&&pula(b,o.h+rd(-.05,.05))))b.respira({rumo:o.h,vel:4.6,depois:.05,fundo:.8})}else if(b.livre)b.nada(o.h,4.6,.5)}
   // os últimos: dois param na proa. Com o barco andando para o lado deles, ficam mais
   if(i==3){if(!o.ul){o.ul=[];for(const l of[-1,1]){const a=NAV.h,X_=OFF.x+S_(a)*(S0.zf+24)+C_(a)*l*3,Z_=OFF.z+C_(a)*(S0.zf+24)-S_(a)*l*3;const b=K.bicho(o,'delphinus-delphis',{x:X_,z:Z_,rumo:a+PI,fundo:1.2});b.pr=l;b.sop=rd(1,3);o.ul.push(b);o.bi.push(b)}}
     const s=S_(NAV.h),c=C_(NAV.h),va=NAV.vel;o.segura=va>.6&&o.ti<48?1:0;for(const b of o.ul){if(b.fim)continue;const t=S0.zf+3.2+b.pr*.8+S_(o.t*.5+b.pr)*1.2,l=b.pr*(1.7+S0.b*.5)+S_(o.t*.7+b.pr*2)*.9;b.sop-=dt;if(b.sop<0&&b.nome!='respira'){b.sop=rd(2.4,5);b.respira({rumo:b.gu?b.gu.rumo:o.h,vel:Math.max(1.6,va+1),depois:.05,fundo:.5})}guia(b,OFF.x+s*t+c*l,OFF.z+c*t-s*l,cl(Math.hypot(OFF.x+s*t+c*l-b.E[X],OFF.z+c*t-s*l-b.E[Z])*.9,.8,4.4),.25,1);if(rd()<dt*.12)b.c.rol=b.pr*1.3;else if(rd()<dt*.6)b.c.rol=0}}
   // depois o mar fica calado, e quem joga a isca para o lado de onde vieram acha o atum
   SND.cala=i==4?.75*K.rampa(o,[0,0,0,0,1])*(1-sv(.75,1,u)):0;
   if(i>2&&PESCA.I&&!PESCA.B){const I=PESCA.I;if(Math.hypot(I.x,I.z)>7&&Math.abs(gira(Math.atan2(I.x,I.z)-o.az))<.75){o.pe=(o.pe||0)+dt;if(o.pe>4){o.pe=-9;if(rd()<.75)morde(atum)}}}},
  enrosca:(o,x,z)=>o.i==2&&o.fr<20?.35:0,fim(o){SND.cala=0;o.c.forEach(COISAS.tira);o.c=[]}});
 function respinga(o,x,z,D){if(D<62){SIN.anel(x,z,.9,1.2,.8);K.gotas(x,z,D<30?7:4,2.4);if(rd()<.6)SIN.espuma(x,z,rd(.4,.8),rd(1.2,2.2),.85)}else if(rd()<.7)NEVOA.sopra(x,.3,z,{vy:rd(.8,1.6),r:rd(.4,.7),dr:.8,d:rd(.5,.9),a:.8,c:[1,1,1],g:2,ar:.2})}
 function TODOS(){return[1,2,3,4,5,6,7,8,9,10,11,12]}

 // laje de gelo novo, de um palmo: hexágono torto, para encaixar nos vizinhos. A cor de cima vai de cinza-azulado a branco
 MALHA.lamina=(k,R)=>{const P=(j,y,q)=>{const a=j*PI/3;return[S_(a)*q,y,C_(a)*q]},T=['#cfe2ea','#c2d8e3','#dbe9ef','#c9dde7'];for(let j=0;j<6;j++){const e=(j+1)%6;k.quad(P(j,-.24,.95),P(e,-.24,.95),P(e,.17,.985),P(j,.17,.985),j%2?'#6fa9bf':'#86bccf');k.tri([0,.19,0],P(j,.17,.985),P(e,.17,.985),k.C(T[(j*7+3)%4]),0,[[0,0],[1,0],[1,1]])}};
 // lasca que solta da laje quando a cabeça passa
 MALHA.lasca=(k,R)=>{const a=[[-.6,-.5],[.3,-.7],[.75,.05],[.2,.6],[-.55,.45]];for(let j=0;j<5;j++){const p=a[j],q=a[(j+1)%5];k.quad([p[0],-.2,p[1]],[q[0],-.2,q[1]],[q[0],.13,q[1]],[p[0],.13,p[1]],'#79b2c7');k.tri([0,.15,0],[p[0],.13,p[1]],[q[0],.13,q[1]],k.C(j%2?'#e4f0f5':'#d3e5ec'),0,[[0,0],[1,0],[1,1]])}};
 // a cabeça sobe por dentro do gelo, respira parada e desce no mesmo buraco. x,z: onde fica o respiradouro
 CENA.fura=function*(b,o){const{E,c,L}=b,h=o.rumo===undefined?E[H]:o.rumo,x=o.x-S_(h)*L*.2,z=o.z-C_(h)*L*.2;F.solta(b);F.naPose(b,3);b.preso=1;c.px=x;c.pz=z;c.h=h;c.r=0;c.p=.5;c.k=1.1;c.kv=.9;c.onda=.3;c.incl=0;c.dy=-L*.34;b.forca=.04;b.frq=.25;if(b.T<.1){E[X]=x;E[Z]=z;E[H]=h;E[P]=.3;E[Y]=-L*.62;b.corta=1;F.zeraRastro(b)}
  // o.sai: desceu antes da hora, porque tem barco em cima
  for(let t=0;t<(o.antes||6)&&!o.sai;t+=DT)yield;c.kv=1.5;c.dy=-L*.08;c.p=.52;let s=0;for(let t=0;t<(o.t||34)&&!o.sai;t+=DT){if((s-=DT)<0){s=o.cada||8.5;b.quer=1}c.dy=-L*(.088+.026*S_(t*.74));yield}
  c.dy=-L*.6;c.p=-.2;c.kv=o.sai?2.6:.6;yield*F.esp(4.5);F.solta(b);F.nadando(b);c.y=-L*.7;c.vel=b.e.v;yield*F.esp(2)};

 // ---------- 5. A baleia-da-groenlândia quebra o gelo ----------
 // Abril e maio, na migração da primavera: ela racha de baixo gelo de até 18 cm, erguendo-o num calombo, e respira ali. Em 665 passagens com gelo, só 117 baleias foram vistas (George e outros, 1989): por isso o primeiro sopro sai do gelo sem baleia nenhuma.
 // Pescar no furo é invenção do jogo
 const deGelo=()=>true;
 nova({id:'groenlandia-quebra-gelo',n:'A baleia que quebra o gelo',tam:'g',s:[20,24,48,18,40],onde:[15],mes:[4,5],hora:8,h:1.5,arte:'gsb balaena-mysticetus',quando:c=>dia(c)&&c.vento<9&&c.mar<1.4,pesca:{k:[.8,.7,.5,1,1.3]}},{
  ini(o){K.chama(o,'balaena-mysticetus')},
  f:[o=>{const g=FB().porte==4?11:FB().porte==3?4:0,R=2.75;if(!K.frente(o,15,17,.45,12))return;o.x+=S_(o.az)*g;o.z+=C_(o.az)*g;o.R=R;o.l=[];o.la=rd()<.5?1:-1;o.medo=0;
     // o gelo novo sobe à tona e fecha a água: três voltas de lajes, com a beira roída
     for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++){if(Math.abs(q+r)>3)continue;const v=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));if(v==3&&rd()<.3)continue;const x=o.x+R*1.732*(q+r/2),z=o.z+R*1.5*r;if(BICHOS.doCasco(x,z)<3.2||!K.agua(x-OFF.x,z-OFF.z,3))continue;const c=K.coisa(o,'lamina',x,z,{g:PI/3*(rd(6)|0),e:R*rd(.97,1),ey:rd(.8,1.3),y:-.6,raio:.8});o.l.push({c,x,z,v,s:rd(4),dx:0,dz:0,rot:0})}
     // por onde o calombo anda: entra pela borda do lado e vai até o meio
     o.cam=[[o.x+C_(o.az)*o.la*15,o.z-S_(o.az)*o.la*15],[o.x,o.z]];o.cb=[...o.cam[0],0]},
   null,
   o=>{const a=o.az+PI/2*o.la;o.W=K.bicho(o,'balaena-mysticetus',{x:o.x,z:o.z,rumo:a,fundo:9});o.W.faz('fura',o.fa={x:o.x,z:o.z,rumo:a,antes:7.5,t:29});o.fu=0},
   o=>{o.cb=[o.x,o.z,0];o.sai=0},null],
  p(o,dt,i,u){if(!o.l)return;const d=K.dist(o.x,o.z),cb=o.cb;let alt=0;
   // barco batendo no gelo, ou já em cima do furo: ela ouve e desiste daqui, vai respirar longe
   if(i<3&&!o.foi){o.medo=cl(o.medo+(BICHOS.doCasco(o.x,o.z)<(NAV.vel>.5?7:4)?dt/.7:corre(1,.55)&&d<24?dt/5:-dt/15),0,1.2);if(o.medo>1){o.foi=1;if(o.fa)o.fa.sai=1;K.depois(4,()=>{if(o.e.i<3)CENAS.diretor.pula(o.e,3)})}}
   if(!o.foi){
    if(i==1){// uma fila de calombos baixos que para, estala, e recomeça mais perto
     const q=u*3,n=Math.min(2,q|0),f=q-n,t=(n+sv(0,.45,f))/3;cb[0]=mi(o.cam[0][0],o.x,t);cb[1]=mi(o.cam[0][1],o.z,t);alt=.85*sv(.3,.6,f)*(1-sv(.82,1,f));if(o.nb!=n&&f>.4){o.nb=n;racha(o,cb[0],cb[1],.55)}}
    else if(i==2){const t=o.ti;cb[0]=o.x;cb[1]=o.z;
     // sobe, e o sopro sai pelas frestas antes de aparecer qualquer coisa
     alt=1.3*sv(.3,2.6,t)*(1-.45*sv(3.6,4.6,t))+.5*sv(6.4,8,t);alt*=1-.55*sv(9,12,t);if(t>39)alt*=1-sv(39,43,t);
     if(!o.s1&&t>.9){o.s1=1;racha(o,o.x,o.z,.8)}if(!o.s2&&t>2.7){o.s2=1;soproGelo(o.x,o.z,14);K.ouve(o.x,o.z,v=>{LEGENDA.diz('sopro forte de dentro do gelo',o.x,o.z);SND.sopro(14,K.vol(v,60))})}
     if(!o.s3&&t>8.2){o.s3=1;racha(o,o.x,o.z,1.1);if(d<40)K.treme('O');FP.oc.solta({x:o.x,z:o.z,H:.28,fr:4,fi:.8});K.gotas(o.x,o.z,22,3.4);for(const q of o.l)if(q.v<1)q.c.longe=.01;for(let k=0;k<13;k++){const a=rd(6.283),r=rd(1.7,3.2);o.la2=o.la2||[];o.la2.push(K.coisa(o,'lasca',o.x+S_(a)*r,o.z+C_(a)*r,{g:rd(6),e:rd(.6,1.4),ey:rd(.7,1.4),tomba:rd(-.3,.3),vx:S_(a)*rd(.05,.2),vz:C_(a)*rd(.05,.2),vg:rd(-.2,.2),mole:1}))}}
     o.fu=sv(7.6,9.2,t);if(rd()<dt*.35)racha(o,o.x+rd(-6,6),o.z+rd(-6,6),.3)}
    else if(i==3){// segue por baixo: o calombo atravessa a outra metade, e o último sopro sai já em água aberta
     const t=sv(0,.8,u);cb[0]=mi(o.x,o.x-(o.cam[0][0]-o.x)*1.25,t);cb[1]=mi(o.z,o.z-(o.cam[0][1]-o.z)*1.25,t);alt=.5*sv(.05,.2,u)*(1-sv(.6,.8,u));if(!o.s4&&u>.3){o.s4=1;racha(o,cb[0],cb[1],.4)}
     if(!o.s5&&u>.72&&o.W&&!o.W.fim){o.s5=1;const a=o.az-PI/2*o.la,X_=o.x+S_(a)*26,Z_=o.z+C_(a)*26,b=o.W;b.E[X]=X_;b.E[Z]=Z_;b.E[Y]=-8;b.E[H]=a;b.corta=1;F.zeraRastro(b);b.respira({rumo:a,vel:1.6,cauda:1,depois:6})}}}
   // cada laje sente o calombo pela distância e deita para fora dele; as do meio abrem o furo
   const sobe=i<1?sv(.1,.95,u):i>3?1-.0*u:1;o.nw=((o.nw||0)+1)%4;for(const[jj,q]of o.l.entries()){const c=q.c,x=q.x+q.dx-cb[0],z=q.z+q.dz-cb[1],r2=x*x+z*z,b=alt*Math.exp(-r2/15),sx=-2*x/15*b+(q.ix||0),sz=-2*z/15*b+(q.iz||0),k=C_(c.g),s=S_(c.g);c.tomba=-Math.atan(sx*k-sz*s)+q.rot*k;c.pe=sx*s+sz*k+q.rot*s;
     const w=q.v<1?1:q.v<2?.5:.1,ab=(o.fu||0)*w*(i>3?1-.35*sv(.3,1,u):1),a=q.v?Math.atan2(q.x-o.x,q.z-o.z):o.az+PI/2;q.dx=S_(a)*ab*(q.v?2:4.6);q.dz=C_(a)*ab*(q.v?2:4.6);c.x=q.x+q.dx;c.z=q.z+q.dz;if(q.wy===undefined||(jj&3)==o.nw){const w=FP.agua(c.x-OFF.x,c.z-OFF.z);q.wy=w.y;q.ix=w.ix;q.iz=w.iz}c.y=q.wy+b+(sobe-1)*.5-(q.v<1?ab*.12:0);if(q.v<1)q.rot=ab*.3}
   if(o.la2)for(const c of o.la2){c.y=FP.height(c.x-OFF.x,c.z-OFF.z);c.tomba*=1-dt*.3;const k=1-dt*.12;c.vx*=k;c.vz*=k}
   if(o.fu>.5)K.mancha(o,o.x,o.z,3.4,o.fu,[.01,.04,.07,.5]);
   // o furo: água preta, bolha, e peixe que veio atrás do ar e da luz
   if(o.fu>.9){if(rd()<dt*(i>2?1.6:3)){const a=rd(6.283),r=rd(1.8);SIN.bolhas(o.x+S_(a)*r,o.z+C_(a)*r,rd(.2,.6),.8)}
    if(i>2&&PESCA.I&&!PESCA.B&&Math.hypot(PESCA.I.x+OFF.x-o.x,PESCA.I.z+OFF.z-o.z)<3.6){o.pe=(o.pe||0)+dt;if(o.pe>3){o.pe=-6;if(rd()<.8)morde(deGelo)}}}},
  // linha embaixo da laje prende na quina do gelo; no furo corre livre
  enrosca:(o,x,z)=>o.l&&Math.hypot(x-o.x,z-o.z)>4&&o.l.some(q=>Math.hypot(q.c.x-x,q.c.z-z)<2.2)?.35:0,
  // o que fica: as lajes e as lascas seguem boiando sozinhas até saírem de vista
  fim(o){for(const q of o.l||[])Object.assign(q.c,{T:3,y:0,tomba:0,pe:0});for(const c of o.la2||[])Object.assign(c,{T:.8,y:0})}});
 // estalo com lasca e pó de gelo
 function racha(o,x,z,f){K.ouve(x,z,d=>{LEGENDA.diz('gelo estalando',x,z,9);SND.gelo(K.vol(d,34)*Math.min(1,f*1.2)*(f>.7?K.alto():1));if(d<45&&f>.7)SND.madeira&&SND.oco&&SND.oco(K.vol(d,18)*.25,0)});for(let k=0;k<8*f+2;k++){const a=rd(6.283),r=rd(1.8);NEVOA.sopra(x+S_(a)*r,.3,z+C_(a)*r,{vx:S_(a)*.6,vz:C_(a)*.6,vy:rd(.5,1.8)*f,r:rd(.12,.3),dr:.5,d:rd(.6,1.3),a:.6,c:[.96,.98,1],g:1.6,ar:.4})}K.gotas(x,z,6*f|0,2.4)}
 // o sopro em V sem baleia: sai baixo, pelas frestas
 function soproGelo(x,z,n){for(let k=0;k<n*4;k++){const l=k%2?1:-1,v=rd(2.6,6.4);NEVOA.sopra(x+l*.25+rd(-.3,.3),.5,z+rd(-.3,.3),{vx:l*rd(.5,1.3),vz:rd(-.3,.3),vy:v,r:rd(.3,.55),dr:rd(.6,1.1),d:rd(1.8,3.4),a:.92,c:[.97,.98,1],g:1.3,ar:.35})}}

 // bicho deitado em cima de uma placa que balança. o: c placa (com c.sy, a altura do topo), lx e lz lugar nela, g rumo, al 0 dormindo a 1 de cabeça em pé, cai 1 e ele corre para a beira e mergulha
 CENA.deita=function*(b,o){const{E,c,L}=b,h0=L*(o.alto||.115);F.solta(b);F.naPose(b,4);b.preso=1;b.solto=1;c.solto=1;c.onda=0;c.k=9;c.kv=90;b.corta=1;let x=o.lx,z=o.lz,h=o.g,t=0,me=rd(9),y=0,vy=0,v=0;b.forca=.02;b.frq=.35;
  const poe=(p,r)=>{E[X]=c.px=o.c.x+x;E[Z]=c.pz=o.c.z+z;E[Y]=c.dy=y;b.vy=0;c.p=p;c.r=r;E[H]=c.h=h};
  while(!o.cai){t+=DT;const a=o.al||0;y=o.c.sy+(o.c.ix||0)*x+(o.c.iz||0)*z+h0+(o.so||0);// respira devagar; em alerta o peito sobe nas nadadeiras
   b.dob=[.12+.72*a,.05+.3*a,0,-.06];b.dol=[S_(t*.31+me)*(.12+.5*a),0,0,0];b.fd=[-.35-.45*a,0,-.5];b.fe=b.fd;b.boca=o.boca||0;poe(.015*S_(t*1.3+me)+.1*a,o.r||0);yield}
  yield*F.esp(o.cai*.01);
  // corre aos trancos até a beira, no rumo que tem mais perto dela
  const R_=o.R,s=o.sai===undefined?h:o.sai;b.forca=.5;b.frq=1.6;b.dob=[.35,.1,0,0];let q=0;while(Math.hypot(x,z)<R_&&q<5){q+=DT;v+=(1.9-v)*DT*3;h+=cl(gira(s-h),-1.9*DT,1.9*DT);const p=S_(q*8.5);x+=S_(h)*v*DT*(1+.6*p);z+=C_(h)*v*DT*(1+.6*p);y=o.c.sy+(o.c.ix||0)*x+(o.c.iz||0)*z+h0+Math.max(0,p)*.12;poe(.13*C_(q*8.5),.09*S_(q*4.2));yield}
  // barriga na beira, e cai de cabeça
  vy=.3;b.dob=[-.3,-.1,0,0];c.solto=1;let ag=0;for(let k=0;k<1.6;k+=DT){vy-=7*DT;y+=vy*DT;x+=S_(h)*2.2*DT;z+=C_(h)*2.2*DT;poe(Math.max(-.75,-k*2.2),0);if(!ag&&y<.05){ag=1;const X_=b.nx[0],Z_=b.nx[2];K.gotas(X_,Z_,22,3.6);SIN.espuma(X_,Z_,1.1,4,1);SIN.anel(X_,Z_,2.6,1.4,.8);FP.oc.solta({x:X_,z:Z_,H:.1,fr:2.4,fi:.7});K.ouve(X_,Z_,d=>SND.tapa(K.vol(d,24)))}if(y<-1.1)break;yield}
  F.solta(b);F.nadando(b);b.U=1.6;c.vel=2;c.y=-1.6;yield*F.esp(1)};

 // ---------- 6. As morsas na placa ----------
 // Svalbard, maio a setembro, de dia. A regra de lá: no máximo 5 nós a menos de 300 m e 150 m de distância com motor (AECO). Barco depressa põe o rebanho todo na água e as curiosas cercam o bote; devagar e com o vento vindo delas, ficam.
 // Distâncias do jogo são cinco a dez vezes menores que as de verdade. Espantar nunca rende: o fundo turva e o peixe some
 let turva=0;
 // altura do topo da placa e quanto ela inclina, com a mesma média de quatro pontos do desenho (coisas.js)
 const topo=c=>{const X=c.x-OFF.x,Z=c.z-OFF.z,T=2.5*c.e*.3*2,a=FP.agua(X+T/2,Z).y,b=FP.agua(X-T/2,Z).y,d=FP.agua(X,Z+T/2).y,e=FP.agua(X,Z-T/2).y;c.ix=(a-b)/T;c.iz=(d-e)/T;c.sy=(a+b+d+e)/4+c.y+.42*c.ey};
 // quem não foi assustado continua dormindo na placa depois da cena, até sair de vista
 function ficam(pl,g){let t=0;const v=()=>{const d=K.dist(pl.x,pl.z),a=Math.abs(gira(K.rumo(pl.x,pl.z)-K.olhar()));if(!COISAS.lista.includes(pl))return;if((t+=DT)>3&&(d>150||a>1.4&&(d>24||t>90))){for(const b of g)b.tira();COISAS.tira(pl);return}topo(pl);K.depois(0,v)};v()}
 nova({id:'morsa-na-placa',n:'As morsas na placa',tam:'m',s:[26,30,46,30,28],onde:[15],mes:[5,6,7,8,9],hora:8,h:1.5,arte:'gb odobenus-rosmarus',quando:c=>dia(c)&&c.vento<10&&c.mar<1.5,pesca:{get k(){return turva?[1,.8,.35,.3,.3]:[1,1,1.15,1.2,1.1]}}},{
  ini(o){turva=0;K.chama(o,'odobenus-rosmarus')},
  f:[o=>{// a placa nasce do lado de onde o vento vem: o ronco e o cheiro chegam antes
     let m=null;for(let k=0;k<14;k++){o.nao=0;if(!K.frente(o,15.5,17.5,.7,9,4))continue;const c=C_(o.az-WIND.az);if(!m||c>m.c)m={c,x:o.x,z:o.z,az:o.az,d:o.d}}if(!m){o.nao=1;return}o.nao=0;const g=FB().porte==4?8:FB().porte==3?3:0;Object.assign(o,{x:m.x+S_(m.az)*g,z:m.z+C_(m.az)*g,az:m.az,d:m.d+g,g0:g});
     const dv=K.deriva(.25);o.pl=K.coisa(o,'placa',o.x,o.z,{e:5.6,ey:1.05,g:rd(6),...dv,vg:0,longe:900});o.pl.sy=.4;
     for(let k=0;k<7;k++){const a=o.az+rd(-1.5,1.5),r=rd(11,26),x=o.x+S_(a)*r,z=o.z+C_(a)*r;if(K.agua(x-OFF.x,z-OFF.z,3))K.coisa(o,'placa',x,z,{e:rd(1.2,3.2),ey:rd(.8,1.3),g:rd(6),...dv,vg:rd(-.01,.01)})}
     // amontoadas de través: quatro na frente, três atrás, uma quase em cima da outra
     const v=o.az+PI;o.g=[];for(let j=0;j<7;j++){const f=j<4,u=f?(j-1.5)*1.5:(j-5)*1.75,w=f?1.35:-1.5,h=v+(f?[.75,-.35,.3,-.85][j]:[1.3,-1.45,1.2][j-4]),b=BICHOS.nasce('odobenus-rosmarus',{x:o.x,z:o.z,rumo:h,fundo:0,escala:f?rd(.93,1.04):rd(.8,1)});if(!b)continue;o.b.push(b);const q=b.po={c:o.pl,lx:C_(v)*u+S_(v)*w,lz:-S_(v)*u+C_(v)*w,g:h,al:0,so:f?0:.1,R:5.3,sai:v+(j%2?1:-1)*(f?.5+j*.25:1.5+j*.12)};b.faz('deita',q);o.g.push(b)}
     o.sus=0;o.tr=2;o.olha=-1},
   null,null,
   o=>{if(!o.foi&&o.g[1]){// ninguém assustou: uma escorrega sozinha para a água e vem ver quem é
      o.vem=o.g[1];o.vem.po.cai=1;o.vv=0}},
   o=>{if(o.foi){for(const b of o.g)if(!b.fim)b.nada(K.rumo(b.E[X],b.E[Z])+rd(-.3,.3),2.4,4)}else if(o.vem&&!o.vem.fim)o.vem.nada(K.rumo(o.vem.E[X],o.vem.E[Z]),1.8,1.8)}],
  p(o,dt,i,u){const pl=o.pl;if(!pl||!o.g)return;
   // o peso no gelo: a placa boia mais alta depois que elas saem, e balança
   o.lev=(o.lev||0)+((o.foi?1:0)-(o.lev||0))*dt*.8;pl.y=.22*o.lev;if(pl.tomba){o.ba=(o.ba||0)+dt;pl.tomba=.13*Math.exp(-o.ba*.16)*S_(o.ba*1.9)}topo(pl);
   const d=K.dist(pl.x,pl.z),fr=K.rumo(pl.x,pl.z)+PI,chei=C_(fr-WIND.az),v=NAV.movel?NAV.vel:0;o.x=pl.x;o.z=pl.z;
   // barco parado e placa derivam quase juntos: o gelo não some da vista de quem só espera
   if(!o.dv0)o.dv0=[pl.vx,pl.vz];{const k=v<.3&&i<4?cl((d-17-o.g0)*.07,0,.3):0;pl.vx=o.dv0[0]-S_(fr+PI)*k;pl.vz=o.dv0[1]-C_(fr+PI)*k}
   // ronco e bufo enquanto dormem; em alerta, latido curto
   if((o.tr-=dt)<0&&!o.foi){o.tr=rd(3,6.5)-o.sus*1.6;const b=o.g[rd(o.g.length)|0];if(!b.fim){K.ouve(pl.x,pl.z,q=>{LEGENDA.diz(o.sus>.4?'urros curtos':'roncos e bufos',pl.x,pl.z,14);SND.foca(K.vol(q,26)*(o.sus>.4?1:.7),1)});b.po.boca=.35;K.depois(.8,()=>b.po&&(b.po.boca=0));NEVOA.sopra(b.nx[0],b.nx[1]+.15,b.nx[2],{vy:.5,vx:S_(b.E[H])*.7,vz:C_(b.E[H])*.7,r:.12,dr:.4,d:1.3,a:.35,c:[.95,.97,1],ar:.5})}}
   if(!o.foi){// depressa, perto demais, ou com o vento levando o cheiro do barco: as cabeças sobem uma a uma
    const r=(v>1.05&&d<30?v/7.5:0)+(chei>.25&&d<34?.022:0)+(d<9.2?.05:0);o.sus=cl(o.sus+(r?r*dt:-dt/26),0,1.3);
    for(const[j,b]of o.g.entries()){const q=b.po;if(q.cai)continue;const a=o.sus>.16+j*.09?1:j==((o.t/7)|0)%7?.55:0;q.al+=(a-q.al)*dt*1.4}
    if(o.sus>1&&i<4){o.foi=1;turva=1;pl.tomba=.001;for(const[j,b]of o.g.entries()){const q=b.po,l=gira(q.sai-fr);if(Math.abs(l)<1.05)q.sai=fr+(l<0?-1:1)*rd(1.05,1.35);q.cai=1+j*22+rd(12)}K.ouve(pl.x,pl.z,q=>SND.foca(K.vol(q,40),1));if(i<2)CENAS.diretor.pula(o.e,2);o.tc=0;o.cu=0}}
   else{o.tc+=dt;K.mancha(o,pl.x,pl.z,8,Math.min(.62,o.tc/14),[.3,.29,.24,.08]);
    // as três curiosas dão a volta no barco, levantam a cabeça de presas brancas, e passam por baixo
    if(o.tc>5&&i<4){const N=S.bl?0:3,L_=!FB().remo?FP.barco.b.zf:0;o.segura=o.tc<44?1:0;for(const[j,b]of o.g.entries()){if(b.fim||b.nome=='deita'&&!b.livre)continue;if(j>=N){if(b.livre)b.nada(o.az+(j-4)*.4,2.2,2);continue}
      // cada uma escolhe um lugar em volta, nada até lá por baixo d'água, e fica de cabeça em pé olhando para o barco
      if(!b.lu||b.lu.f==2){const n=b.vz=(b.vz||0)+1,a=j*2.094+n*(n%2?2.5:.9);b.lu={f:0,t:0,a,r:(FB().porte>2?4:3)+(n+j)%3*.8,fu:B3[S.boat].s0+(n%2?1.7:.6)}}
      const q=b.lu;q.t+=dt;if(q.f==0){const[x,z]=aolado(FP.st.yaw+q.a,q.r),D=Math.hypot(x-b.E[X],z-b.E[Z]);guia(b,x,z,cl(D*.9,.9,3),D>3?q.fu:.6,1);if(D<1.3||q.t>16){q.f=1;q.t=0;q.T=rd(6,10);b.faz('flutua',{t:q.T})}}
      else{b.c.h=Math.atan2(OFF.x-b.E[X],OFF.z-b.E[Z]);b.c.dy=b.L*.015;folga(b,2,dt);if(q.t>q.T||b.livre)q.f=2;if(rd()<dt*.16&&b.E[Y]>-1.6)K.ouve(b.E[X],b.E[Z],v=>SND.foca(K.vol(v,20),1))}
      // passou embaixo do casco: a pancada
      if(b.nome=='nada'&&o.tc>o.cu&&BICHOS.doCasco(b.E[X],b.E[Z])<.9&&b.E[Y]<-.7){o.cu=o.tc+11;leva([rd(-.4,.4),-.3,rd(-.6,.8)],0,FB().porte==4?0:FB().porte==3?5200:FB().porte?2600:900,0,.32);SND.oco(FB().porte==4?.4:1,rd(-1,1));LEGENDA.diz('pancada surda no fundo do barco');K.treme('O');SIN.bolhas(b.E[X],b.E[Z],.7,1);if(!FB().porte&&G.bail<.3)G.bail+=.05}}}else o.segura=0}
   // a que veio sozinha: cabeça fora d'água a poucos metros, olha, bufa e volta
   const b=o.vem;if(b&&!b.fim&&i==3&&!o.foi&&(b.nome!='deita'||b.livre)){const h=K.olhar(),a=h+cl(gira(K.rumo(b.E[X],b.E[Z])-h),-.6,.6),[x,z]=aolado(a,S.bl?22:FB().porte>2?5.6:FB().porte?5:4.2),D=Math.hypot(x-b.E[X],z-b.E[Z]);
     if(!o.vv){guia(b,x,z,cl(D*.8,.8,2.2),D>4?B3[S.boat].s0+1.1:.5,1);if(D<1.3){o.vv=1;b.faz('flutua',{t:60});K.depois(1.4,()=>K.ouve(b.E[X],b.E[Z],q=>SND.sopro(2,K.vol(q,20))))}}else{b.c.h=Math.atan2(OFF.x-b.E[X],OFF.z-b.E[Z]);b.c.dy=b.L*.015;folga(b,3,dt);o.segura=o.ti<40?1:0}}},
  enrosca:(o,x,z)=>o.foi&&o.g.some(b=>!b.fim&&Math.hypot(b.E[X]-x,b.E[Z]-z)<1.6)?.5:0,
  fim(o){turva=0;const g=(o.g||[]).filter(b=>!b.fim&&b.nome=='deita'&&!b.po.cai);if(g.length&&!o.foi&&!o.nao){o.b=o.b.filter(b=>!g.includes(b));o.c=o.c.filter(c=>c!=o.pl);ficam(o.pl,g)}}});

 // peixe atravessado na boca do ladrão: 1 m de comprido, de lado
 MALHA.presa=k=>{const N=[[-.5,.012,.012],[-.38,.055,.03],[-.16,.11,.055],[.1,.1,.05],[.3,.045,.022],[.38,.022,.012]],P=(i,y,z)=>[N[i][0],N[i][1]*y,N[i][2]*z],T=[[0,0],[1,0],[1,1]];for(let i=0;i<5;i++)for(const s of[-1,1]){k.quad(P(i,1,0),P(i+1,1,0),P(i+1,.3,s),P(i,.3,s),'#4d6a78');k.quad(P(i,.3,s),P(i+1,.3,s),P(i+1,-.5,s*.8),P(i,-.5,s*.8),i?'#cfdbe0':'#b4c4cc');k.quad(P(i,-.5,s*.8),P(i+1,-.5,s*.8),P(i+1,-1,0),P(i,-1,0),'#f1f5f4')}
  for(const s of[-.008,.008]){k.tri([.36,0,s],[.54,.13,s],[.46,0,s],k.C('#5d7a86'),0,T);k.tri([.36,0,s],[.54,-.13,s],[.46,0,s],k.C('#5d7a86'),0,T);k.tri([-.12,.1,s],[.1,.17,s],[.14,.09,s],k.C('#4d6a78'),0,T)}for(const s of[-1,1])k.tri([-.41,.03,s*.034],[-.37,.03,s*.036],[-.39,.055,s*.032],k.C('#10181c'),0,T)};
 // ergue a cabeça com o peixe na boca, sacode de um lado para o outro e engole. o.e: 1 enquanto o peixe está inteiro
 CENA.devora=function*(b,o){const{E,c,L}=b;F.solta(b);F.naPose(b,3);b.preso=1;c.k=2.6;c.kv=2.6;c.incl=.2;c.r=0;c.p=1.05;c.dy=-L*.02;c.kd=14;b.fd=[-.9,0,-.4];b.fe=b.fd;b.forca=.06;b.frq=.5;b.boca=.45;
  for(let t=0;t<(o.t||13);t+=DT){c.h=K.rumo(E[X],E[Z])+PI+.5*S_(t*.4);const s=t>1.6&&t%2.7<1.15?1:0;b.dob=[-.8+.35*s*S_(t*9),-.25,.1,.2];b.dol=[s*S_(t*15)*.8,0,0,0];c.p=1.05+.12*s;if(s&&rd()<DT*16)K.gotas(b.nx[0],b.nx[2],2,2.6);o.e=1-sv(.72,.95,t/(o.t||13));yield}
  c.kd=null;b.boca=0;b.dol=[0,0,0,0];c.dy=-L*.9;b.dob=[-.2,0,0,0];yield*F.esp(1);F.solta(b);F.nadando(b)};
 // com o peixe do outro preso nos dentes: quem manda no lugar é a cena (o.x,o.y,o.z,o.g)
 CENA.reboca=function*(b,o){const{E,c}=b;F.solta(b);F.naPose(b,3);b.preso=1;c.k=5;c.kv=16;c.onda=0;b.forca=.45;b.frq=1.5;b.boca=.4;while(!o.larga){c.px=o.x;c.pz=o.z;c.dy=o.y;c.h=o.g;c.p=-.12;b.dol=[S_(b.T*6)*.35,0,0,0];yield}F.solta(b);F.nadando(b)};
 // sobe na borda do barco baixo e fica debruçado, com a cara do lado de dentro. o: l lado, y borda, m meia boca, z lugar ao longo do barco
 CENA.abordo=function*(b,o){const{E,c,L}=b,l=o.l;F.solta(b);F.naPose(b,4);b.preso=1;c.solto=1;c.onda=0;c.k=12;c.kv=140;let u=0,t=0,me=rd(9);const poe=(x,y,p,r)=>{const w=FP.casco([x,y,o.z]),s=FP.st;E[X]=c.px=w[0]+OFF.x;E[Z]=c.pz=w[2]+OFF.z;E[Y]=c.dy=w[1];b.vy=0;E[H]=c.h=s.yaw-l*PI/2+.18*l;c.p=p+l*o.rol();E[P]+=(c.p-E[P])*.2;c.r=r||0};
  b.corta=1;b.forca=.4;b.frq=1.6;
  // o impulso: sai da água colado no casco e deita o peito na borda
  while(u<1){u=Math.min(1,u+DT/1.15);const q=sv(0,1,u);poe(l*(o.m+mi(1.15,L*.17,q)),mi(-.95,o.y+L*.03,sv(0,.8,u)),mi(1.15,.5,q));o.k=sv(.55,1,u);if(!o.b1&&u>.75){o.b1=1;SND.pancada();SND.oco(1,o.z);K.treme('o');K.gotas(E[X],E[Z],20,3)}yield}
  o.on=1;b.forca=.03;b.frq=.5;b.fd=[-.5,0,-.6];b.fe=b.fd;c.kd=4;while(!o.sai){t+=DT;b.dob=[-.42+.16*S_(t*.9+me),-.18,.05,0];b.dol=[.5*S_(t*.55+me)*(1+.6*S_(t*1.7)),0,0,0];b.boca=o.fala>0?.6:.05;if(o.fala>0)o.fala-=DT;poe(l*(o.m+L*.17),o.y+L*.03+.012*S_(t*1.8),.5);yield}
  // escorrega de costas para a água
  o.on=0;u=0;while(u<1){u+=DT/.9;const q=sv(0,1,u);o.k=1-q;poe(l*(o.m+mi(L*.17,1.3,q)),mi(o.y+L*.03,-.9,q*q),mi(.5,.9,q));if(!o.b2&&u>.8){o.b2=1;K.gotas(E[X],E[Z],26,3.4);SIN.anel(E[X],E[Z],3,1.6,.9);K.ouve(E[X],E[Z],d=>SND.tapa(K.vol(d,20)))}yield}
  o.k=0;c.kd=null;F.solta(b);F.nadando(b);c.vel=2.4;c.y=-1.4;c.rumo=E[H]+PI;yield*F.esp(2)};

 // ---------- 7. O leão-marinho ladrão ----------
 // Sul do Brasil, de junho a novembro (Otaria flavescens): de 1 a 8 acompanharam o barco em 68 de 161 pescarias profissionais, em boa parte de rede, com perda medida de só 3%. Na Califórnia (Zalophus), o roubo em barco de pesca esportiva sobe 41% na primavera e 28% no verão.
 // Ele aprende o barco: enquanto se insiste no mesmo ponto, volta a cada peixe. Dar linha quando o peso muda, trazer depressa ou ir pescar longe são as saídas. Subir em barco é coisa vista na Califórnia; no Sul do Brasil é ajuste do jogo. Ferir o bicho não existe aqui
 const LADRAO=()=>S.env==12?'zalophus-californianus':'otaria-flavescens';let conhece=null;
 nova({id:'leao-marinho-ladrao',n:'O leão-marinho ladrão',tam:'m',s:[13,16,14,64,18],onde:[7,12],mes:{7:[6,7,8,9,10,11],12:[3,4,5,6,7,8,9]},hora:10,h:1,linha:.2,arte:'fvb otaria-flavescens',quando:c=>c.hora>5.5&&c.hora<19&&c.mar<2.6&&PESCA.on,pesca:{k:1}},{
  ini(o){o.id2=LADRAO();K.chama(o,o.id2)},
  f:[o=>{if(!K.frente(o,13,17,.5,3))return;if(FB().porte>2)[o.x,o.z]=aolado(o.az,11);o.b0=K.bicho(o,o.id2,{x:o.x,z:o.z,rumo:rd(6.283),fundo:1,escala:FB().porte<2?.8:.95});o.b0.faz('flutua',{t:7});o.av=K.aves(o,3,o.x,o.z,{r:3.5,alt:4,asa:.7});o.L0=[OFF.x,OFF.z];o.est='ronda';o.te=0;o.esp=0;o.rou=0;o.la=rd()<.5?1:-1;o.ti2=1.5;o.R=FB().porte>2?9:10.5;o.pr=K.coisa(o,'presa',o.x,o.z,{y:-9,longe:.01})},
   o=>{if(o.est=='ronda'&&PESCA.B)o.est='vai',o.te=0},null,null,
   o=>{const b=o.b0;if(o.ab)o.ab.sai=1;o.est='fora';o.av&&vao(o.av,o.az);K.depois(1.6,()=>{if(!b.fim)b.nada(K.rumo(b.E[X],b.E[Z]),2.6,1.6)})}],
  p(o,dt,i,u){const b=o.b0;if(!b||b.fim)return;const B=PESCA.B,e=b.E,db=dBarco(b),muda=s=>{o.est=s;o.te=0};o.te+=dt;o.x=e[X];o.z=e[Z];if(o.av&&o.av.fica&&i<4){o.av.x+=(e[X]-o.av.x)*dt*.7;o.av.z+=(e[Z]-o.av.z)*dt*.7}
   // latido enquanto a cabeça está de fora
   if((o.ti2-=dt)<0&&i<4){o.ti2=rd(3.5,8);if(e[Y]>-.9&&o.est!='come'){K.ouve(e[X],e[Z],d=>{LEGENDA.diz('latido rouco',e[X],e[Z],12);SND.foca(K.vol(d,26)*(o.ab&&o.ab.on?.8:1),0)});if(o.ab)o.ab.fala=.7}}
   if(i>3)return;const longe=K.dist(...o.L0)>38,d2=B?Math.hypot(B.p[0]+OFF.x-e[X],B.p[2]+OFF.z-e[Z]):0;
   if(o.est=='ronda'){// guarda sempre a mesma distância do barco, com a cabeça em pé
    o.esp-=dt;o.an=o.an===undefined?K.rumo(e[X],e[Z]):o.an+o.la*dt*.05;if(b.livre||b.nome=='nada'){const R=o.R+(S.bl?6:0),[X_,Z_]=aolado(o.an,R),D=Math.hypot(X_-e[X],Z_-e[Z]);if(D<2.6)b.faz('flutua',{t:rd(6,10)});else guia(b,X_,Z_,D>8?3:1.8,.5,1)}
    if(B&&!B.fim&&i>0&&o.esp<0&&o.te>1&&!longe){muda('vai');return}
    if(longe&&i>2&&!o.ido){o.ido=1;CENAS.diretor.pula(o.e,4);return}
    // o barco parado e baixo: ele acha que ali em cima é bom
    if(i==3&&o.rou&&!B&&FB().porte<2&&!S.bl&&(G.bail||0)<.2&&NAV.vel<.35&&!o.ja&&o.te>7&&G.st!='mao'){o.ja=1;const h=FP.st.yaw;o.la=(e[X]-OFF.x)*C_(h)-(e[Z]-OFF.z)*S_(h)>0?1:-1;muda('chega')}}
   else if(o.est=='vai'){// a cabeça afunda sem barulho e vem por baixo
    if(!B||B.fim){muda('ronda');o.esp=2;return}
    if(o.te<.05){b.meu=null;SIN.anel(e[X],e[Z],1.2,1.2,.8)}guia(b,B.p[0]+OFF.x,B.p[2]+OFF.z,Math.min(4.8,1.6+d2*.8),cl(-B.p[1],.7,5),1);o.segura=1;
    if(o.te>3&&(d2<1.5||o.te>13&&d2<5)){// pelo menos 3 s entre a cabeça sumir e o puxão: dá tempo de quem reparou
     const a=Math.atan2(B.p[0],B.p[2])+o.la*1.25;o.gp={x:B.p[0]+OFF.x,y:B.p[1],z:B.p[2]+OFF.z,g:a,v:0};b.faz('reboca',o.gp);o.fo=o.du=0;o.bo=[B.ras,B.sol];muda('leva');SIN.redemoinho(o.gp.x,o.gp.z,1.3,1);K.gotas(o.gp.x,o.gp.z,10,2.6);K.ouve(o.gp.x,o.gp.z,d=>SND.agua(K.vol(d,20)));if(i<2)CENAS.diretor.pula(o.e,2)}else if(o.te>20){muda('ronda');o.esp=9;o.segura=0}}
   else if(o.est=='leva'){const q=o.gp;o.segura=1;
    if(!B||B.fim){q.larga=1;o.segura=0;muda('ronda');o.esp=6;if(i<3)CENAS.diretor.pula(o.e,3);return}
    // o peso muda: um puxão grande, constante e de lado. O peixe vai para onde ele quer
    q.v+=(1.55-q.v)*dt*2;q.g+=o.la*dt*.07;const vx=S_(q.g)*q.v,vz=C_(q.g)*q.v;if(K.agua(q.x+vx*2-OFF.x,q.z+vz*2-OFF.z,2)){q.x+=vx*dt;q.z+=vz*dt}else q.g+=o.la*dt;q.y+=(-1.25-q.y)*dt*.8;B.p[0]=q.x-OFF.x;B.p[1]=q.y;B.p[2]=q.z-OFF.z;B.v[0]=vx;B.v[1]=0;B.v[2]=vz;
    // o peixe está preso nos dentes dele: o anzol não rasga nem solta por isso. Linha esticada demais ainda arrebenta
    B.ras=Math.min(B.ras,o.bo[0]);B.sol=Math.min(B.sol,o.bo[1]);if(rd()<dt*5)SIN.espuma(q.x,q.z,rd(.3,.6),1.6,.7);
    if(B.T<Math.max(3,.13*B.lim0))o.fo+=dt;else if(B.T>.62*B.lim0)o.du+=dt;
    // linha solta não segura nada: ele abre a boca para morder melhor e o peixe escapa quase sempre, mas ele volta
    if(o.te>3.5&&o.fo>2&&rd()<dt*.4){q.larga=1;o.segura=0;muda('ronda');o.esp=15;SIN.redemoinho(q.x,q.z,1,1);if(i<3)CENAS.diretor.pula(o.e,3);return}
    if(o.te>8.5||o.du>3.4){const kg=B.kg;q.larga=1;SIN.redemoinho(q.x,q.z,1.5,1);K.gotas(q.x,q.z,14,3);SND.agua(1);
     if(PESCA.toma(o.du>3.4)){o.rou++;conhece={x:OFF.x,z:OFF.z,env:S.env,t:G.t};o.kp=cl(Math.cbrt(kg/11),.34,1)*(o.du>3.4?.7:1);muda('leve');o.L0=[OFF.x,OFF.z]}else{muda('ronda');o.esp=20}if(i<3)CENAS.diretor.pula(o.e,3)}}
   else if(o.est=='leve'||o.est=='come'){o.segura=1;// aparece do lado, com o peixe atravessado
    if(o.est=='leve'){if(!o.pc){const v=K.olhar(),a=v+cl(gira(K.rumo(e[X],e[Z])-v),-.42,.42),r=FB().porte>3?4.4:3.1;let q=aolado(a,r);if(!K.agua(q[0]-OFF.x,q[1]-OFF.z,1.5))q=aolado(v,r);o.pc=[q[0]-OFF.x,q[1]-OFF.z]}
     const X_=OFF.x+o.pc[0],Z_=OFF.z+o.pc[1],D=Math.hypot(X_-e[X],Z_-e[Z]);guia(b,X_,Z_,D>5?4:2.2,D>4?1.6:.7,1);if(D<1.4||o.te>11){o.dv={t:14,e:1};b.faz('devora',o.dv);o.pc=null;muda('come');K.ouve(e[X],e[Z],d=>SND.sopro(2,K.vol(d,22)))}}
    else{if(o.av&&o.av.fica)o.av.merg=.12;const k=o.dv.e;if(k<=.02||b.livre){o.pr.longe=.01;if(o.te>13){o.segura=0;if(o.av)o.av.merg=0;muda('ronda');o.esp=4}}else{const n=b.nx,h=e[H];o.pr.x=n[0]+S_(h)*.04;o.pr.z=n[2]+C_(h)*.04;o.pr.y=n[1]-.03;o.pr.g=h+b.E[12]*1.2;o.pr.e=o.kp*(.35+.65*k);o.pr.tomba=.25*S_(o.te*2.3);o.pr.longe=300}}}
   else if(o.est=='chega'){// a cabeça encosta no barco, e ele se joga na borda
    o.segura=1;const n=B3[S.boat],l=o.la,z=FB().porte?1.5:.75,w=FP.casco([l*(n.b+1.3),0,z]),X_=w[0]+OFF.x,Z_=w[2]+OFF.z,D=Math.hypot(X_-e[X],Z_-e[Z]);guia(b,X_,Z_,D>5?2.6:1.5,.8,1);b.preso=1;if(B||NAV.vel>.6||o.te>22){b.preso=0;o.segura=0;muda('ronda');return}
    if(D<1){o.ab={l,z,m:n.b,y:n.s0,k:0,fala:0,rol:()=>FP.st.r||0};b.faz('abordo',o.ab);muda('bordo')}}
   else if(o.est=='bordo'){const q=o.ab,w=FP.casco([q.l*(q.m+.12),q.y,q.z]),N=FB().porte?760:210;FP.barco.forca(w[0],w[1]-FP.barco.y,w[2],0,-N*q.k,0);o.segura=1;
    // barco andando, ou o tempo dele: escorrega sozinho
    if(q.on){o.an2=(o.an2||0)+(NAV.vel>.6?dt:0);if(o.an2>2.2||o.te>38||G.bail>.4)q.sai=1}if(q.b2&&(b.livre||b.nome!='abordo')){o.ab=null;o.segura=0;b.fug=1;muda('ronda');o.esp=8;o.an=undefined;if(i==3)K.depois(5,()=>{if(o.e.i==3&&!PESCA.B)CENAS.diretor.pula(o.e,4)})}}},
  alvo:o=>o.ab&&o.ab.on&&!o.ab.sai?{x:o.b0.nx[0],y:o.b0.nx[1],z:o.b0.nx[2],t:'Jogar água nele'}:null,
  // balde de água na cara: ele reclama e volta para o mar. Não machuca e não rende nada
  usa(o){const q=o.ab;if(!q)return;const n=o.b0.nx;for(let k=0;k<26;k++)NEVOA.sopra(n[0]+rd(-.2,.2),n[1]+rd(-.1,.3),n[2]+rd(-.2,.2),{vx:rd(-1,1),vz:rd(-1,1),vy:rd(.6,2.2),r:rd(.08,.2),dr:.4,d:rd(.5,1),a:.8,c:[.85,.95,1],g:6,ar:.2});SND.agua(1);q.fala=.8;SND.foca(.8,0);K.depois(.7,()=>{q.sai=1})},
  fim(o){if(o.gp)o.gp.larga=1;if(o.ab)o.ab.sai=1;o.c.forEach(COISAS.tira);o.c=[]}});
 // quem já perdeu peixe ali encontra o mesmo ladrão mais vezes, por uns 20 minutos
 Object.defineProperty(GRANDES.POR['leao-marinho-ladrao'],'linha',{get:()=>conhece&&conhece.env==S.env&&G.t-conhece.t<1200&&G.t>=conhece.t&&K.dist(conhece.x,conhece.z)<60?.6:.2});
 function mi(a,b,t){return a+(b-a)*t}
})();
