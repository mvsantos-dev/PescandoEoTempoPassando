// A avó das lulas (COLOSSO): o maior acontecimento do jogo. Cinco minutos, do mar que se cala ao silêncio do fim. Roteiro inteiro no fim deste cabeçalho.
// O corpo e os braços são de colosso3d.js; a água que sobe e some é FP.queda (QUEDA, oceano.js); aqui está só a história: o que acontece, quando, e o que a pessoa faz.
//   ?grande=avo-das-lulas  (com &barco= &regiao= &t=segundo &fim=calmo|tenso|duas)    ?cena=avo  a cena pronta do Boletim
//   COLOSSO.sorteia(h,c)  a chance rara no jogo comum, uma vez por noite     COLOSSO.o  a cena que está correndo     COLOSSO.desenha(fer,U)  o que ela põe dentro do barco
// 0 a 76 s   sinais: o vento morre, uma mancha lisa chega, os cachalotes param, o peixe foge para cima, o fundo sobe no sonar, a névoa deita
// 76 a 148   uma sombra que demora 14 s; o olho; o barco sobe sem onda nenhuma
// 148 a 197  os braços; três pegam na borda e deitam o barco; ele sobe preso, eles soltam, e a água some (primeira queda)
// 197 a 252  uma ave descansa na proa e foge; o barco sobe de novo, mais alto, e cai no buraco (segunda queda); a neta salta inteira; e o braço continua na borda
// 252 a 300  um de três finais, conforme o que a pessoa fez, e o mar volta
// É lenda do jogo. Tempos, forças, distâncias e luzes são ajuste do jogo. Nada quebra, nada comprado se perde, e tudo que a cena liga ela desliga em fim(o), por qualquer saída.
const COLOSSO=(()=>{
 const K=CENAS.kit,{ferve,ouve,depois,treme,vol,gotas,dist,rumo,olhar,mancha,aves,solta,deriva,bicho,chama,alto}=K,{rd,cl}=GRANDES,PI=Math.PI,ID='avo-das-lulas',CACH='physeter-macrocephalus';
 const mi=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},vira=a=>Math.atan2(Math.sin(a),Math.cos(a)),FASE=[0,76,148,197,252,300];
 // por barco (0 a 4). mar: a maior onda com que o evento corre (m). F: força dos braços (N). fo: borda a esta altura da água, o braço solta; e inteiro (m)
 const VO=[2.3,2.3,2.4,2.8,4.6],MAR_=[.2,.5,.7,1.1,1.6],FM=[520,950,1600,11700,112000],FO=[[.2,.36],[.2,.44],[.2,.6],[.3,1],[.5,2]],LONGE=[19,19,20,24,33],SALTO=[[1.9,20],[1.9,20],[2,20.5],[2.3,22],[3.4,27.5]];// SALTO: tamanho da neta e velocidade ao sair (m/s), para ela tomar o céu também de cima do barco alto
 let cur=null,marcas=[],hist=null;

 // ---------- Lugares ----------
 // l metros para a direita e z para a frente do barco, só pelo rumo: no mundo
 const lugar=(l,z)=>{const h=FP.st.yaw,s=Math.sin(h),c=Math.cos(h);return[OFF.x+l*c+z*s,OFF.z+z*c-l*s]},a_=(az,d)=>[OFF.x+Math.sin(az)*d,OFF.z+Math.cos(az)*d];
 // da posição no mundo (a partir do barco) para os eixos do barco
 const noBarco=p=>{const o=FP.casco([0,0,0]),d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]];return[[1,0,0],[0,1,0],[0,0,1]].map(e=>{const q=FP.casco(e);return d[0]*(q[0]-o[0])+d[1]*(q[1]-o[1])+d[2]*(q[2]-o[2])})};
 const B_=()=>B3[S.boat],olhos=()=>noBarco(FP.campo.olho),naVista=(x,z,a=.6)=>Math.abs(vira(rumo(x,z)-olhar()))<a,vivo=b=>!!b&&!b.fim;
 const luz=(x,z,r,a,d,o)=>SIN.poe(SIN.LUZ,x,z,{r,a,d,...o});

 // luz na água, menos dentro do barco: o fundo do bote fica rente à água
 const aqui=(x,z,r,a,d,o)=>{const h=FP.st.yaw,X=x-OFF.x,Z=z-OFF.z,l=X*Math.cos(h)-Z*Math.sin(h),f=X*Math.sin(h)+Z*Math.cos(h),b=B_();if(Math.abs(l)<b.b+r+.1&&f>b.za-r&&f<b.zf+r)return;luz(x,z,r,a,d,{c:.1,...o})};
 // ---------- Sons, todos por código ----------
 const TJ=SND.tijolo,{N,R}=TJ;
 // o que se sente mais do que se ouve: dois graves que batem devagar. O tom de cima existe para a caixa pequena, que não toca 40 Hz
 TJ.FAZ.fundo=g=>{TJ.osc('sine',38,.7).connect(g);TJ.osc('sine',41,.7).connect(g);TJ.osc('triangle',79,.07).connect(g);TJ.rui('lowpass',90,.5).connect(g);return(k,t)=>k*.42*(.85+.15*Math.sin(t*.9))};
 const SOM={respira:v=>{R('lowpass',180,70,5,.9*v,2.2);R('bandpass',420,150,4.4,.1*v,2)},
  escorre:v=>{for(let i=0;i<34;i++){const q=i<16?i/12:1.33+Math.pow((i-16)/17,1.5)*5;N(rd(900,2400),rd(.03,.07),'sine',.035*v*(1-i/44),rd(500,900),q+rd(.05))}R('bandpass',1500,500,2.6,.16*v,.3)},
  // k: a ordem da ventosa. O tom sobe a cada uma
  ventosa:(v,k=0)=>{const f=240*Math.pow(1.09,k%8);N(f,.06,'triangle',.16*v,f*.38);R('bandpass',900+k*90,300,.05,.3*v,.004)},
  couro:v=>{for(let i=0;i<7;i++)R('bandpass',rd(210,340),rd(210,340),.13,.42*v,.02,i*.16+rd(.05),7)},
  jato:v=>{R('bandpass',400,3000,.5,.6*v,.2);R('bandpass',2400,700,2,.26*v,.1,.42);R('lowpass',260,120,1.2,.5*v,.1)},
  nota:v=>{for(const[i,f]of[73,110,146].entries())N(f,6,'sine',[.26,.13,.08][i]*v,0,0,2)},
  asas:v=>{for(let i=0;i<6;i++)R('bandpass',700,300,.1,.16*v*(1-i*.12),.03,i*.13)},
  pio:v=>{N(1180,.16,'triangle',.04*v,820,0,.02);N(1010,.2,'triangle',.03*v,700,.22,.02)}};
 const no=(x,z,m,f)=>ouve(x,z,d=>f(vol(d,m)*alto())),range=(k,z)=>{SND.oco(k*alto(),z);SND.creak();if(k>.3)SND.madeira(k*.8*alto())};

 // ---------- Os braços ----------
 const cada=(o,f)=>o.bra.forEach(b=>vivo(b)&&f(b)),AL=[7,7.4,8.4,11,18];
 const sobe=(o,q,t=5)=>{const b=COLOSSO3D.braco({alt:AL[S.boat],grosso:1.35,dobra:1.5,inclina:.16,...q});b.sobe({t}).cor('repouso').luz('pulsa',.9);b.lg=0;o.bra.push(b);const p=b.noBarco?lugar(b.lado*(B_().b+2),q.z||0):[b.x,b.z];depois(t*.25,()=>{if(o.vai)no(p[0],p[1],24,v=>{SOM.escorre(v);LEGENDA.diz('água escorrendo',p[0]-OFF.x,p[1]-OFF.z,6)})});SIN.anel(p[0],p[1],3,4,.8);return b};
 // deita na borda: couro, e as ventosas pegam uma por uma
 const deita=(o,b,lado,z,k,t=3.4)=>{if(!vivo(b))return;b.pose({alt:[3.5,4,5,8,14][S.boat],inclina:.12}).pega({lado,z,t});b.na=1;depois(t*.62,()=>{if(!o.vai)return;SND.oco(.45*alto(),z);SOM.couro(.8*alto());treme(k);for(let i=0;i<7;i++)depois(.25+i*.17,()=>o.vai&&SOM.ventosa(.8*alto(),i));if(!o.fraco)range(.5,z)})};
 const larga=(o,b,t)=>{if(vivo(b)){b.desce({t});b.na=0}},pegos=o=>o.bra.filter(b=>vivo(b)&&b.na&&b.pega_>.55);
 // o anel que a ventosa deixa na madeira, por dentro da borda. Seca sozinho
 const marca=(b,d,r=.12)=>{if(b&&b.toque)marcas.push({x:b.lado,z:cl(b.toque[2],B_().za+.4,B_().zf*.8),t:0,d,r,b:S.boat})};

 // ela ao lado do barco. No barco baixo encosta deitada, com o olho na flor d'água; no alto, onde a borda tapa a água, ergue-se de pé e o olho fica na altura de quem olha
 const TORRE={3:[4.7,4.6,2.9,.95],4:[10.4,13.6,7.6,1.3]};
 const encosta_=(o,e,q)=>{const b=S.boat,n=COLOSSO3D.nasce({escala:e}),k=TORRE[b];if(!k)return n.mostra({lado:o.l,...q});const h=FP.st.yaw,p=lugar(o.l*k[0],k[1]);n.fica({x:p[0],y:-9*e/2.8,z:p[1],h,p:k[3]*.6,r:0,ja:1}).fica({x:p[0],y:k[2],z:p[1],h,p:k[3],r:0,t:q.t*1.25});n.pe=1;return n};
 const mergulha=n=>{if(n.pe)n.fica({y:-34,p:1.5,t:13});else n.afunda({vel:1.7})};
 // ---------- As cinco fases, batida por batida: [segundo, o que acontece] ----------
 const BAT=[
  [1,o=>{SND.madeira(.25)}],
  [15,o=>{const a=olhar()+rd(-.25,.25);o.li={a,d:62};const p=a_(a,60);no(p[0],p[1],60,v=>SOM.respira(v))}],
  // os cachalotes sobem e ficam quietos, juntos
  [28,o=>{const a=olhar()+rd(-.12,.12),d=o.bl?95:44;for(let i=0;i<3;i++){const p=a_(a+(i-1)*.2,d+i*7),b=bicho(o,CACH,{x:p[0],z:p[1],rumo:a+PI*.5+.25*(i-1),fundo:4,escala:rd(.75,1)});if(b){b.faz('fica',{t:26,funda:.7});o.ca.push(b);depois(3+i*3.4,()=>vivo(b)&&(b.quer=1))}}}],
  [34,o=>{const p=a_(rd(6.28),40);no(p[0],p[1],60,v=>SOM.respira(v*.8))}],
  [40,o=>{o.foge=1;for(let i=0;i<3;i++)depois(i*1.6,()=>treme('t'))}],
  [50,o=>{o.foge=0;o.ca.forEach((b,i)=>depois(i*.8,()=>vivo(b)&&(b.nada(b.E[3]+.4,3,9),depois(9,()=>vivo(b)&&b.some()))))}],
  [55,o=>{o.cardume={x:OFF.x,z:OFF.z,p:300,r:16,q:1}}],
  [65,o=>{o.nev=1;range(.25,.5);SND.madeira(.4)}],
  [68,o=>{if(PESCA.I&&G.st=='sink'){o.anda=5;treme('g');for(let i=0;i<6;i++)depois(i*.7,()=>SND.dente(.25))}}],
  // ---- a sombra. Aqui o lado fica decidido: o de quem olha
  [73,o=>{const s=Math.sin(vira(FP.look.y));o.l=Math.abs(s)>.12?Math.sign(s):rd()<.5?1:-1;if(o.bl)return;const h=FP.st.yaw+o.l*.1;o.neta=COLOSSO3D.nasce({escala:VO[S.boat]}).passa({rumo:h,vel:3.1,fundo:[2.9,2.9,3.1,3.6,4.2][S.boat]+B_().s0,desvio:o.l*(B_().b+[3.4,3.4,3.6,7,34][S.boat]),longe:24}).pose({tent:1}).luz('corre',2.4)}],
  [76,o=>{treme('S');o.som=1;o.vem=0}],
  [82,o=>{SND.oco(.3*alto(),0);range(.35,1)}],
  [90,o=>{o.som=0;if(o.neta){o.neta.luz('nada')}}],
  // ---- o olho. Espera a pessoa olhar para lá, ou cinco segundos. É o da avó: um olho de um metro
  [90.4,o=>{if(o.bl)return;if(vivo(o.neta))o.neta.tira();const b=S.boat,n=o.neta=encosta_(o,VO[b],{z:[1.9,2.6,3.2][b],dist:[1.9,2,3][b],fundo:.12,t:2.6}).pose({palpebra:0,pupila:.12,tent:.5}).cor('repouso').luz('nada');const p=lugar(o.l*4,2);no(p[0],p[1],24,v=>SOM.escorre(v));o.cala=1;o.olho=0}],
  [94.4,o=>{if(o.bl)return;o.olho=1}],
  [95.6,o=>{if(!o.neta||o.bl)return;treme('P');o.neta.pr=3;o.neta.pose({palpebra:1}).olha(o.lamp());SND.oco(.18*alto(),1);R('bandpass',500,240,.7,.14*alto(),.1)}],
  [97.6,o=>{o.neta&&o.neta.olha('voce').pose({pupila:.55})}],
  [100.4,o=>{if(o.neta&&!o.bl){o.neta.pr=9;o.neta.pose({palpebra:0});depois(.34,()=>vivo(o.neta)&&o.neta.pose({palpebra:1,pupila:.8}))}}],
  [102.4,o=>{o.cala=0;SOM.respira(.5*alto());if(o.neta&&!o.bl)o.neta.luz('pisca',1.3)}],
  [104.4,o=>{if(o.neta&&!o.bl){mergulha(o.neta.pose({palpebra:0}).luz('nada'))}}],
  // ---- o barco sobe sem onda
  [108,o=>{o.qd=FP.queda({n:0,lado:o.l,avisa:x=>x=='para'&&treme('O')});range(.3,.6)}],
  [112,o=>range(.4,-.6)],
  [124,o=>{const p=lugar(o.l*6,5);SIN.salto(p[0],p[1])}],
  [129,o=>brilho(o,38)],[134,o=>brilho(o,34)],
  // ---- os braços
  [148,o=>{if(o.bl)return;const g=olhar()-o.l*.42,p=a_(g,[17,17,18,22,34][S.boat]);sobe(o,{x:p[0],z:p[1],alt:AL[S.boat]*1.25,grosso:1.7,torce:.3},6)}],
  [154,o=>{if(o.bl)return;const p=lugar(o.l*[8,8.5,9.5,12,19][S.boat],[7,7.5,8,10,22][S.boat]);o.b2=sobe(o,{x:p[0],z:p[1],dobra:2.2},5);SOM.nota(.5*alto());o.som=.6}],
  [159,o=>{if(o.bl)return;const p=lugar(-o.l*[7,7.5,8,10,15][S.boat],[5,5.4,6,8,18][S.boat]);o.b3=sobe(o,{x:p[0],z:p[1]},4.4)}],
  [163.4,o=>{if(o.bl)return;const g=GAN(o);o.b4=sobe(o,{lado:g[1][0],z:g[1][1],alt:[4.2,4.6,5.6,8.6,14][S.boat]},3.4);if(S.boat>2){const p=lugar(o.l*[0,0,0,9,14][S.boat],[0,0,0,-3,2][S.boat]);sobe(o,{x:p[0],z:p[1]},4)}}],
  [166,o=>{if(o.bl)return;o.preso=1;o.tp=0;const g=GAN(o);deita(o,o.b2,g[0][0],g[0][1],'d')}],
  [168.5,o=>{if(o.bl)return;const g=GAN(o);deita(o,o.b4,g[1][0],g[1][1],'d')}],
  [171,o=>{if(o.bl)return;const g=GAN(o);deita(o,o.b3,g[2][0],g[2][1],'P')}],
  [187,o=>{o.qd=FP.queda({n:1,lado:o.l,avisa:x=>{if(x=='enche')treme('O')}});treme('U');if(!o.bl&&PESCA.I&&G.st=='sink')corta(o);if(!S.boat&&NAV.anc){o.ferro=1;NAV.ancora()}}],
  // soltam juntos. Meio segundo de nada
  [191.45,o=>{o.preso=0;pegos(o).forEach(b=>marca(b,42));cada(o,b=>{b.luz('nada');larga(o,b,2.4)});treme('z')}],
  [197,o=>{for(let i=0;i<9;i++)depois(.4+i*rd(.5,.9),()=>o.vai&&SND.em(...lugar(o.l,1),()=>N(rd(900,1700),.05,'sine',.03,600)))}],
  // ---- a ave
  [202,o=>{const p=a_(FP.st.yaw+o.l*.5,46);o.ave={m:0,t:0,x:p[0]-OFF.x,y:7,z:p[1]-OFF.z}}],
  // a chama que a ponta abafou pega de novo sozinha
  [204.2,o=>{if(o.apagou&&S.lampOff){S.lampOff=0;depois(.12,()=>S.lampOff=o.vai?1:0);depois(.6,()=>{S.lampOff=0;o.apagou=2})}}],
  [209.4,o=>{SOM.pio(.7);SOM.asas(.4)}],[216,o=>SOM.pio(.4)],
  [224.6,o=>{if(o.ave){o.ave.m=3;o.ave.t=0;SOM.asas(.9);const p=lugar(0,B_().zf);LEGENDA.diz('asas',p[0]-OFF.x,p[1]-OFF.z)}}],
  // ---- um braço só, do outro lado, e as luzes acendem embaixo
  [226,o=>{treme('S');SOM.nota(1*alto());o.som=1;o.anel=1;if(o.bl)return;o.fraco=1;const g=COLOSSO3D.MEDIDA.pega[S.boat][0],b=o.fica=COLOSSO3D.braco({lado:-o.l,z:g[1]+.15,alt:[3,3.4,4.2,7,12][S.boat]});b.sobe({t:2.4}).cor('curiosa').luz('acesa',.7);o.bra.push(b);depois(1.2,()=>o.vai&&deita(o,b,-o.l,g[1]+.15,'d',2.6))}],
  [230,o=>{o.qd=FP.queda({n:2,lado:o.l,avisa:x=>{if(x=='cai'){o.som=0;treme('z')}else if(x=='enche')treme('O')}});treme('U');depois(3.4,()=>o.vai&&treme('U'))}],
  [236,o=>{o.final=o.pede2||(o.bl?'duas':o.briga>=3&&o.briga>o.paz?'tenso':o.presente?'duas':'calmo')}],
  // ---- a neta inteira fora d'água, atravessando a vista
  [243.4,o=>{const D=o.bl?115:LONGE[S.boat],g=olhar(),a=g-o.l*.1,h=a+o.l*PI*.5+o.l*.12,[es,ve]=SALTO[S.boat],p=a_(a-o.l*Math.atan2(o.bl?12.5:7+es*4.2,D),D);o.anel=0;if(vivo(o.neta))o.neta.tira();const n=o.neta=COLOSSO3D.nasce({escala:o.bl?1.5:es}).cor('palida').luz('acesa',3);o.sa=p;
    n.aoRomper=()=>{if(!o.vai)return;treme('x');no(p[0],p[1],60,v=>{SOM.jato(v);SND.rompe(v*.8)})};n.aoCair=()=>{const x=n.E[0],z=n.E[2],d=dist(x,z);if(!o.vai)return;no(x,z,60,v=>SND.queda(.9,v*(S.susto===0?.7:1)));treme('Q');const w=FP.oc.solta({x,z,H:(o.bl?.3:1.15)*Math.min(1,[.8,.85,1,1,1][S.boat]),fr:9,fi:.9});depois(Math.max(.4,(d-3)/w.v),()=>treme('O'));if(d<34&&S.agua!==0)depois(1.1,()=>FP.molha(10,1));luz(x,z,6,1,3,{c:3})};
    n.salta({x:p[0],z:p[1],rumo:h,v:o.bl?18.5:ve,ang:62,giro:o.l*.9})}],
  // ---- a virada: o braço continua na borda
  [250,o=>{if(vivo(o.fica)){o.fica.aperta(1).luz('pulsa',1);treme('P');SOM.ventosa(alto(),3);range(.45,1);depois(1.6,()=>vivo(o.fica)&&o.fica.aperta(.1))}}],
  [252,o=>{if(o.final!='duas'&&vivo(o.neta))o.neta.luz('nada');if(o.ferro){o.ferro=0;if(!NAV.anc&&!S.boat)NAV.ancora()}FIM[o.final||'calmo'](o)}],
  [277,o=>{if(vivo(o.fica)){marca(o.fica,180,.17);o.fica.luz('nada').escorrega({t:4});SOM.couro(.6*alto());depois(3.6,()=>larga(o,o.fica,4))}o.volta=1;o.som=0}],
  [285,o=>{const p=a_(olhar()+rd(-.5,.5),190);no(p[0],p[1],120,v=>SND.sopro(15,v));NEVOA.sopra(p[0],1.5,p[1],{vy:2.4,r:1.2,dr:1.1,d:4,a:.5,c:[.8,.87,.95]});conta(o)}]];
 // onde os três seguram: o mais perto da vista fica do lado de o.l
 const GAN=o=>{const m=COLOSSO3D.MEDIDA.pega[S.boat];return m.map(([l,z])=>[-l*o.l,z])};
 const brilho=(o,d)=>{const p=lugar(o.l*d*.6,d*.8);for(let i=0;i<9;i++){const a=i*.7,r=i?rd(2,5.5):0;luz(p[0]+Math.sin(a)*r,p[1]+Math.cos(a)*r,rd(1.2,2.2),.75,3.2,{c:-.35})}};
 // a linha na água se solta e a isca volta
 const corta=o=>{PESCA.limpa();SND.solta();treme('e');o.cortou=1};

 // ---------- Os três finais ----------
 // lugar de cada dedo: um anel em volta do casco, comprido como ele. Gira devagar com o,ro
 const mao5=(a,r)=>{const b=B_(),k=[5.6,5.8,6.2,7.4,10][S.boat]+r;return lugar(Math.sin(a)*(b.b+k),(b.zf+b.za)*.35+b.eye[2]*.3+Math.cos(a)*(Math.min(b.zf-b.za,26)*.42+k*.8))};
 const FIM={
  // ela solta: a ponta passa pela madeira, como quem lê; em volta sobem outros cinco, todos juntos, e se fecham por cima do barco como dedos. A mão levanta o barco um palmo, para, e desce sem tocar em nada
  calmo(o){if(o.fica){o.fica.cor('curiosa').luz('pulsa',1);o.le=1}o.arco=1;SOM.nota(.7*alto());if(o.bl)return;o.roda=[];const b=S.boat,h0=vira(olhar()-FP.st.yaw);
   for(let i=0;i<5;i++)depois(1+i*.55,()=>{if(!o.vai)return;const a=h0+[.12,.82,-.62,2.1,-1.9][i],p=mao5(a,0),x=sobe(o,{x:p[0],z:p[1],alt:AL[b]*1.12,grosso:[1.7,1.7,1.8,2,2.2][b],inclina:.04,dobra:.5},6);x.ra=a;x.cor('curiosa').luz('acesa',.8);o.roda.push(x)});
   depois(8,()=>{if(!o.vai)return;SOM.nota(1.1*alto());treme('U');range(.5,0);o.som=1;o.qd=FP.queda({n:0,lado:o.l,avisa:x=>x=='para'&&treme('O')});for(const x of o.roda)if(vivo(x))x.pose({alt:AL[b]*.66,inclina:.34,dobra:2.5}).luz('pulsa',1.6)});
   depois(16.4,()=>{if(!o.vai)return;o.som=0;SOM.respira(.8*alto());treme('S');for(const x of o.roda)if(vivo(x)){x.luz('nada');larga(o,x,4.5)}})},
  // cabo de guerra: um tapa na água, tinta, e o barco gira devagar
  tenso(o){const p=lugar(-o.l*[4.6,5,6,8,14][S.boat],B_().eye[2]+[4.5,5,5.5,7,16][S.boat]);if(!o.bl){if(vivo(o.fica))o.fica.cor('irritada',{t:.7}).aperta(1);const b=o.bate=sobe(o,{x:p[0],z:p[1],alt:AL[S.boat]*1.1,grosso:1.7,dobra:.9},1.9);b.az=FP.st.yaw+o.l*.3;b.cor('irritada',{t:.6}).luz('nada')}
   depois(3.6,()=>{if(vivo(o.bate)){o.bate.W.fill(3.4);o.bate.pose({alt:AL[S.boat]*.33,inclina:2.7,dobra:0,torce:0,onda:.25})}treme('d')});depois(4.95,()=>{if(!o.vai)return;const L=AL[S.boat]*.62,a=FP.st.yaw+o.l*.3,e=[p[0]+Math.sin(a)*L,p[1]+Math.cos(a)*L];BICHOS._.fer.pancada(e[0],e[1],FP.st.yaw,6,1.2,6,.5);no(e[0],e[1],40,v=>SND.queda(.5,v));treme('Q');FP.oc.solta({x:e[0],z:e[1],H:.35,fr:4,fi:.9});if(S.agua!==0)FP.molha(24,1);o.tinta={x:p[0],z:p[1],k:0};o.gira=1});
   depois(7,()=>{if(vivo(o.bate))larga(o,o.bate,3);if(vivo(o.fica)){marca(o.fica,180,.17);larga(o,o.fica,2.6)}})},
  // as duas: a neta passa e abre o olho; embaixo dela, do barco e muito além, acendem as luzes da avó
  duas(o){const b=S.boat;if(vivo(o.neta))o.neta.tira();if(!o.bl){const n=o.neta=encosta_(o,[1.5,1.5,1.6,2,3.2][b],{z:[2.5,3,4][b],dist:[2,2.1,3][b],fundo:.14,t:3.5}).pose({palpebra:1,pupila:.6}).cor('palida').luz('acesa',.8).olha('voce');SOM.respira(.6*alto())}
   depois(4,()=>{if(!o.vai)return;const v=o.avo=COLOSSO3D.nasce({escala:S.boat>3&&!o.bl?5:COLOSSO3D.AVO});if(o.bl){const p=a_(olhar(),90);v.fica({x:p[0],y:-19,z:p[1],h:0,p:-PI/2*.98,r:0,ja:1}).pose({abre:1,enrola:-.25,tent:0})}else if(b>3){const p=lugar(o.l*31,9);v.fica({x:p[0],y:-15,z:p[1],h:FP.st.yaw,p:-PI/2*.98,r:0,ja:1}).pose({enrola:-.2,tent:0});v.modo='leque'}else{v.leque({fundo:[11,11,12,5,6.5][b],ja:1,t:20});}if(!o.bl){v.pose({abre:.5});v.E[6]=v.A[6]=.5}v.luz('acesa',1.6);SOM.nota(1.1*alto());o.som=1;treme('S')});
   depois(14,()=>{if(vivo(o.avo)){o.avo.luz('pulsa',2.2);treme('S')}if(vivo(o.neta)&&!o.bl)mergulha(o.neta.pose({palpebra:0}))});depois(20,()=>{if(vivo(o.avo))o.avo.pose({abre:.05}).luz('nada').afunda({vel:1.4})})}};
 // o que a cena vale: igual nos três finais, e só no fim, para nenhuma moeda tocar no meio
 function conta(o){if(o.pago)return;o.pago=1;RITMO.viu(S.saida,ID);const v=S.viu[ID];S.viu[ID]={n:(v?v.n:0)+1,d:v?v.d:Date.now(),l:v?v.l:VIDA.lugar()};if(o.final&&S.gra)S.gra.f=(S.gra.f|0)|{calmo:1,tenso:2,duas:4}[o.final];VIDA.ganha(12);ECON.cena(ID,'g');if(!G.prova)save()}

 // ---------- O que a pessoa faz ----------
 const mexe=()=>S.boat?LEME.liga>.1&&Math.abs(LEME.L.gas)>.12:NAV.remo&&NAV.remos.some(r=>Math.abs(r.act||0)>.1||r.na>.4),janela=T=>T>=160&&T<191||T>=227&&T<235.5;
 function acoes(o,T){const l=[],p=pegos(o),e=olhos(),b=B_();if(!janela(T)||!p.length&&T>173)return l;const em=(q,t,f)=>l.push({p:q,t,f});
  // o braço que se olha: do lado de dentro da borda é para encostar ou, na ponta, dar o peixe; do lado de fora, para bater
  const v=[FP.look.y+FP.st.yaw,FP.look.p||0],E_=FP.campo.olho;let m=null,k=.5;for(const x of p)for(let i=4;i<x.P.length/4-1;i++){const q=[x.P[i*4],x.P[i*4+1],x.P[i*4+2]],X=q[0]-E_[0],Z=q[2]-E_[2];if(q[1]<FP.agua(q[0],q[2]).y+.05)continue;const c=noBarco(q),den=c[0]*x.lado<Math.abs(x.toque[0])+.1,w=Math.hypot(vira(Math.atan2(X,Z)-v[0]),Math.atan2(q[1]-E_[1],Math.hypot(X,Z))-v[1])*(den&&!o.presente?.45:1);if(w<k){k=w;m={x,q,c,den}}}
  if(m){const c=m.c,t=m.x.toque,ponta=Math.hypot(c[0]-t[0],c[2]-t[2])>.45*Math.hypot(...noBarco(m.x.ponta).map((v,i)=>i==1?0:v-t[i]));if(m.den){if(!o.presente)ponta&&S.balde.length?em(m.q,'Dar o peixe',()=>da(o,m.x)):em(m.q,'Encostar a mão',()=>encosta(o,m.x))}else if(!(o.hit>0))em(m.q,S.boat?'Bater com o gancho':'Bater com o remo',()=>bate(o,m.x))}
  if(PESCA.I&&G.st=='sink'&&T<187){const h=FP.look.y+FP.st.yaw;em([FP.campo.olho[0]+Math.sin(h)*1.5,FP.campo.olho[1]+.1,FP.campo.olho[2]+Math.cos(h)*1.5],'Cortar a linha',()=>{corta(o);o.paz+=2})}
  if(!o.firme){let q=null,k=9;for(let z=-.3;z<1.3;z+=.2){const c=FP.casco([-o.l*hbf(b,e[2]+z)*.97,shf(b,e[2]+z)+.05,e[2]+z]),d=Math.abs(vira(Math.atan2(c[0]-E_[0],c[2]-E_[2])-v[0]));if(d<k){k=d;q=c}}em(q,'Segurar firme',()=>{o.firme=1;SND.grab();o.mao={t:0,k:'firme',l:-o.l};for(const q of LOOSE.list)if(!q.fixo){q.fixo=2;q.vx=q.vz=0;o.fixos.push(q)}})}return l}
 // o peixe mais barato do balde, um só. A ponta vem buscar, enrola e leva por cima da borda
 function da(o,b){let k=0;S.balde.forEach((f,i)=>{if(BALDE.vale(f)<BALDE.vale(S.balde[k]))k=i});const f=BALDE.tira(S,k);if(!f)return;o.presente=1;SND.grab();treme('c');const e=olhos();o.pe={f,t:0,b,sp:SP[f.id]};b.aponta([mi(e[0],b.toque[0],.35),e[1]-.45,mi(e[2],b.toque[2],.45)]).cor('curiosa',{t:2.4,de:1}).luz('corre',1.4)}
 function encosta(o,b){o.presente=1;const e=olhos();o.mao={t:0,k:'toca',b};b.aponta([mi(e[0],b.toque[0],.4),e[1]-.42,e[2]+.62]);SND.grab();depois(1.7,()=>{if(!o.vai||!vivo(b))return;b.cor('curiosa',{t:3.4,de:1}).luz('acesa',1.6);treme('c');SOM.ventosa(.5*alto(),5);SOM.nota(.5*alto());cada(o,x=>x!=b&&depois(rd(1,3),()=>vivo(x)&&x.cor('curiosa',{t:3}).luz('pulsa',1.3)))});depois(6.5,()=>vivo(b)&&b.aponta(null))}
 function bate(o,b){o.hit=2.6;o.briga+=2;o.paz*=.6;o.bravo=7;SND.bate(1);SND.pancada();treme('P');b.cor('irritada',{t:.9,de:.6}).aperta(1).luz('nada').pose({onda:2.6});const p=FP.casco(b.toque);gotas(p[0]+OFF.x,p[2]+OFF.z,14,2.6);GRANDES.leva([b.toque[0],b.toque[1],b.toque[2]],0,-FP.barco.m*2.2,0,.5);depois(.5,()=>o.vai&&range(.7,b.toque[2]));depois(2.2,()=>vivo(b)&&b.pose({onda:1}))}

 // ---------- A força ----------
 // para baixo, na borda, onde o braço encosta. Mole: a borda chega perto da água e ele cede (o.ce), senão o bote encheria. Com água no barco também
 function puxa(o,dt,T){const p=pegos(o);if(!p.length||!(o.preso||o.fraco))return;o.tp+=dt;const b=S.boat,B=FP.barco,k=o.preso?1:.06,z=p.reduce((s,q)=>s+q.toque[2],0)/p.length,w=FP.casco([o.l*(o.preso?1:-1)*B_().b*.98,B_().s0,cl(z,B_().za*.5,B_().zf*.45)]),h=w[1]-FP.agua(w[0],w[2]).y;
  o.ce+=(cl((h-FO[b][0])/(FO[b][1]-FO[b][0]),0,1)-o.ce)*Math.min(1,dt*12);const F=FM[b]*k*sv(0,7,o.tp)*(1+.15*Math.sin(o.tp*2.2))*o.ce*Math.max(0,1-(G.bail||0)/.25);o.F=F;B.forca(w[0],w[1]-B.y,w[2],0,-F,0);
  // motor ou remo: ela puxa de lado, e o casco treme. Parou, ela para também
  if(o.preso&&T<187){o.arr=cl(o.arr+(o.mx?dt*.8:-dt/1.5),0,1);if(o.arr>.01){const h=FP.st.yaw,X=Math.cos(h)*o.l,Z=-Math.sin(h)*o.l,v=(B.vx-B.wx)*X+(B.vz-B.wz)*Z,f=B.m*cl((1.5*o.arr-v)*1.4,-.8,1.1),t=S.trem===0?0:B.m*.5*o.arr*Math.sin(o.t*31);B.forca(0,0,0,X*f,t,Z*f)}}}

 // ---------- Cada passo ----------
 function passo(o,dt){const T=o.T=o.i>4?300:FASE[o.i]+Math.min(o.e.tf,o.e.s[o.i]),e=FP.EFE,b=S.boat;
  // trocou de barco, foi rebocado, saiu da primeira pessoa: ela se despede ali mesmo
  if(b!=o.bt||o.ox!==undefined&&Math.hypot(OFF.x-o.ox,OFF.z-o.oz)>5||!fpOn()||!PESCA.on||S!==o.s){o.nao=1;return}o.ox=OFF.x;o.oz=OFF.z;RITMO.A.fase='emerg';RITMO.A.dura=90;// nada mais começa agora, nem nos 90 s depois
  // um peixe entrou na linha antes de tudo: fica para outra noite
  if(T<76&&/^(bite|fight|haul|deck|mao)$/.test(G.st)&&T>3&&!o.jogo){o.nao=1;return}
  o.segura=o.olho==1&&T>94.9&&T<95.35&&(o.esp+=dt)<5&&!naVista(...lugar(o.l*4,4))?1:0;
  while(o.n<BAT.length&&BAT[o.n][0]<=T)BAT[o.n++][1](o);if(FLOATS.t<4)FLOATS.t=4;
  // o vento morre e o mar baixa até o que o barco aguenta. No fim volta
  const vd=o.volta?mi(2.5,o.v1,sv(277,291,T)):mi(o.v1,2.5,sv(0,14,T));CLIMA.forca.V=o.vx=vd;if(!o.volta){const m=MAR.m,M=MAR.total(),q=MAR_[b];if(M>q){const k=1-dt*Math.min(.2,.08*M/q);m.H0*=k;m.h*=k;m.h2*=k}K.fora.h=q*.8;K.fora.m=q;K.fora.k=sv(0,8,T)}else K.fora.k=Math.max(0,1-(T-277)/18);
  // o silêncio
  const ca=o.cala?1:T<15?.75*T/15:T<117?.75:T<148?mi(.75,.45,sv(117,126,T)):T<277?.7:.7*(1-sv(277,296,T));o.ca_+=(ca-o.ca_)*Math.min(1,dt*(o.cala?2.5:1.2));SND.cala=o.ca_;
  if(o.som)o.so_=mi(o.so_,o.som,Math.min(1,dt*.7));else o.so_*=1-dt*.9;if(o.so_>.01)SND.laco('fundo',o.so_*alto());
  // a água acende quando ela está perto
  const bi=(T<70?0:T<92?.75:T<107?.35:T<118?.85:T<148?.3:T<197?.6:T<226?.3:T<252?.85:T<277?.22:.22*(1-sv(277,290,T)))*(o.bl?.6:1);o.bio+=(bi-o.bio)*dt*.45;e.bio=o.bio*(sky.night||0);
  if(o.li&&T<76){// a mancha lisa que vem, passa por baixo e fica
   o.li.d=Math.max(0,o.li.d-dt*1.9);const p=a_(o.li.a,Math.max(0,o.li.d));mancha(o,p[0],p[1],mi(5,12,sv(60,8,o.li.d)),.75*sv(15,20,T)*(1-sv(66,76,T)),[.02,.05,.08,0],[0,1,0,0]);if(o.li.d>8&&Math.random()<dt*.5)SIN.anel(p[0]+rd(-2,2),p[1]+rd(-2,2),rd(.6,1.4),3,.35)}
  o.ca.forEach(b=>{if(vivo(b)&&Math.random()<dt*.02)b.quer=1});
  if(o.foge){for(let i=0;i<3;i++){const a=o.t*.9+i*2.1,r=6+2.5*Math.sin(o.t*.7+i*2),p=a_(a,r+B_().b);ferve(p[0],p[1],2.4,.8,dt,.09)}}
  if(o.cardume){const q=o.cardume;q.x=OFF.x;q.z=OFF.z;q.p=T<70?mi(300,40,sv(55,69,T)):T<92?40-sv(74,82,T)*31:q.p+dt*30;if(q.p>300)o.cardume=null}
  // névoa deitada de água fria
  const nk=o.nev?sv(65,72,T)*(1-sv(118,140,T))+.6*sv(150,160,T)*(1-sv(188,192,T))+.5*sv(200,215,T)*(1-sv(229,236,T)):0;if(nk>.05&&Math.random()<dt*9*nk){const a=rd(6.283),r=rd(3,26)+B_().b,p=a_(a,r);NEVOA.sopra(p[0],.18,p[1],{r:rd(1.6,3.4),dr:.25,d:rd(6,10),a:.3*nk,c:[.42,.5,.62],ach:.13,ar:.05,vx:Math.sin(a+1.6)*.2,vz:Math.cos(a+1.6)*.2})}
  if(o.anda>0&&PESCA.I){o.anda-=dt;const h=FP.st.yaw,v=.55*Math.sin(Math.min(1,o.anda/5)*PI);PESCA.I.x+=Math.cos(h)*(o.l||1)*v*dt;PESCA.I.z-=Math.sin(h)*(o.l||1)*v*dt;if(Math.random()<dt*2)SIN.anel(PESCA.I.x+OFF.x,PESCA.I.z+OFF.z,.6,1.4,.7)}
  // a sombra acende o plâncton por onde passa
  if(T>74&&T<96&&vivo(o.neta)&&o.neta.modo=='passa'){const n=o.neta,s=Math.sin(n.E[3]),c=Math.cos(n.E[3]),q=n.esc;for(let k=dt*80;k>0;k--){if(Math.random()>k)continue;const u=rd(-9,6)*q,l=(rd()<.5?1:-1)*(u>4*q?(6*q-u)*.45+.1:u>-1?.78*q:.5*q)*rd(.9,1.15);aqui(n.E[0]+s*u+c*l,n.E[2]+c*u-s*l,rd(.05,.15)*[1,1,1,1.6,4][b],rd(.3,.7),rd(.9,1.6))}mancha(o,n.E[0]+s*2*q,n.E[2]+c*2*q,3.4*q,.9*sv(74,77,T)*(1-sv(87,90,T)),[.002,.004,.01,0],[0,0,0,0])}
  // conta do que a pessoa faz
  o.mx=mexe();o.hit=Math.max(0,o.hit-dt);o.bravo=Math.max(0,o.bravo-dt);if(janela(T)&&!o.bl){if(o.mx){o.briga+=dt;o.bravo=2}else if(!o.bravo)o.paz+=dt*(S.lampOff?1:.5);
   const hu=o.bravo?'irritada':S.lampOff||o.presente?'curiosa':'repouso';if(hu!=o.hu){o.hu=hu;cada(o,b=>b.na&&!(o.presente&&hu=='repouso')&&b.cor(hu,{t:hu=='irritada'?1:3.5}).luz(hu=='irritada'?'nada':'pulsa',S.lampOff?1.5:1))}}
  // a cena molha o fundo do barco, e só: o que entrar além disso escorre (ajuste do jogo)
  if((G.bail||0)>.1)G.bail=Math.max(.1,G.bail-dt*(G.bail>.16?.09:.012));
  puxa(o,dt,T);if(o.preso&&T>173&&(o.ra-=dt)<0){o.ra=3;range(.55*(T<187?1:.5),rd(-1,1.5));treme('g')}
  // a ponta passeia: lampião, balde, borda. Aos 184 s, se a luz ainda está acesa e ninguém brigou, ela a apaga
  const pt=o.b4&&vivo(o.b4)&&o.b4.na?o.b4:o.b2;if(o.preso&&vivo(pt)&&pt.pega_>.8&&!o.mao&&!o.pe){const bl=LOOSE.list.find(q=>q.k=='balde'),L=B_().lamp,e=olhos(),alvo=T<176?null:T<180?bl&&[bl.x,B_().fy+.42,bl.z]:T<186?[L[0]+.06,L[1]-.05,L[2]]:null;if(alvo!==o.al&&(!alvo||!o.al||alvo[2]!=o.al[2])){o.al=alvo;pt.aponta(alvo)}
   if(T>184&&!o.apagou&&!S.lampOff&&!o.bravo&&o.briga<2){o.apagou=1;S.lampOff=1;SND.click();SND.toc(.2);o.hu=''}}
  if(o.le&&vivo(o.fica)){const t=T-252,e=olhos(),z=o.fica.toque[2];if(t<18)o.fica.aponta([o.fica.toque[0]*mi(.86,.55,sv(0,14,t)),B_().s0+.06+.05*Math.sin(t*1.3),mi(z+.2,e[2]+.9,sv(1,15,t))]);else{o.le=0;o.fica.aponta(null)}if(Math.random()<dt*1.1)SOM.ventosa(.22*alto(),t|0)}
  // luzes embaixo: um anel antes da segunda queda; no fundo dela, na parede
  if(o.anel){const k=sv(226,231,T)*(1-sv(241,244,T)),R=T<238?14*[.75,.8,.9,1.1,2][b]:o.qd&&o.qd.raio?o.qd.raio*1.12:9;for(let m=dt*46*k;m>0;m--){if(Math.random()>m)continue;const a=rd(6.283)+o.t*.1,r=R*rd(.92,1.1),p=a_(a,r);luz(p[0],p[1],rd(.7,1.4)*(b>3?1.8:1),rd(.6,1)*k,rd(1,2),{c:-.2,vx:Math.cos(a)*.8,vz:-Math.sin(a)*.8})}}
  if(o.sa&&T>243.6&&T<246&&Math.random()<dt*34){const r=rd(5)*(1-(T-243.6)/3.2)+.6,a=rd(6.28);luz(o.sa[0]+Math.sin(a)*r,o.sa[1]+Math.cos(a)*r,rd(.4,1.1),1,1.1,{c:.4})}
  if(o.arco){const t=T-252;if(t<17){const k=1-sv(9,17,t),R=mi(22,4.2,sv(2,16,t))*[1,1,1.1,1.4,2.4][b];for(let m=dt*70*k;m>0;m--){if(Math.random()>m)continue;const a=olhar()+rd(-1.4,1.4),r=R*rd(.94,1.05),p=a_(a,r);aqui(p[0],p[1],rd(.7,1.4)*(.4+R/16),k*rd(.6,1),rd(1.4,2.4))}}}
  if(o.roda)for(const x of o.roda)if(vivo(x)){x.ra+=dt*.035*o.l;const p=mao5(x.ra,0);x.x=p[0];x.z=p[1]}
  if(o.tinta){const q=o.tinta,t=T-256.3;q.k=sv(0,2.5,t)*(1-sv(13,20,t));mancha(o,q.x,q.z,mi(3,[15,15,17,20,30][b],sv(0,7,t)),q.k,[.004,.005,.012,0],[0,.8,0,0]);if(o.gira&&t<12){const B=FP.barco;const w=.75/12*o.l*sv(0,2,t)*(1-sv(9,12,t));if(!(b&&LEME.preso)){B.w+=(w-B.w)*Math.min(1,dt*1.6)}}if(q.k<=0&&t>14)o.tinta=null}
  if(o.avo&&vivo(o.avo)&&o.avo.modo=='leque'){o.avo.alvo.abre=mi(.5,[1,1,1,.8,.62][b],sv(256,264,T))}
  if(o.ave)voa(o,dt,T);if(o.mao&&(o.mao.t+=dt)>(o.mao.k=='toca'?6.6:T<191.5||T>227?1e3:2))o.mao=null;if(o.mao&&o.mao.k=='firme'&&T>197&&T<226)o.mao=null;
  if(o.pe){const q=o.pe;q.t+=dt;if(q.t>1.9&&!q.tem){q.tem=1;treme('c');SOM.ventosa(.7*alto(),2)}if(q.t>2.6&&!q.vai){q.vai=1;const t=q.b.toque;q.b.aponta([t[0]*1.5,t[1]+.55,t[2]+.1])}if(q.t>5.4){const p=FP.casco([q.b.toque[0]*1.7,0,q.b.toque[2]]);SND.plop();SIN.anel(p[0]+OFF.x,p[2]+OFF.z,1.4,2,.9);gotas(p[0]+OFF.x,p[2]+OFF.z,6,1.6);q.b.aponta(null);o.pe=null}}}
 // a ave cansada: chega, pousa na proa, ajeita as penas, olha para baixo e vai embora para o lado de onde a coisa vem
 function voa(o,dt,T){const a=o.ave,b=B_(),P=FP.casco([0,b.s1+.03,b.zf+.03]);a.t+=dt;if(a.m==0){const u=sv(0,7,a.t);if(a.x0===undefined){a.x0=a.x;a.y0=a.y;a.z0=a.z}a.x=mi(a.x0,P[0],u);a.z=mi(a.z0,P[2],u);a.y=mi(a.y0,P[1]+.45*(1-u),u);if(a.t>7)a.m=1}else if(a.m==1){a.x=P[0];a.y=P[1];a.z=P[2]}
  else{const h=FP.st.yaw+o.l*1.1,v=2+a.t*2.4;a.x+=Math.sin(h)*v*dt;a.z+=Math.cos(h)*v*dt;a.y+=dt*(1.6+a.t*.25);if(a.t>9)o.ave=null}}

 // tudo que foi ligado se desliga aqui: a cena acabou, a pessoa viajou, trocou de barco, voltou ao porto
 function fim(o){o.vai=0;if(o.i>=2&&o.T>240)conta(o);if(o.qd&&o.qd.vivo)o.qd.corta();if(CLIMA.forca.V===o.vx){if(o.v0===undefined)delete CLIMA.forca.V;else CLIMA.forca.V=o.v0}K.fora.k=0;K.fora.m=0;SND.cala=0;FP.EFE.bio=0;if(o.l_&&G.lento===o.l_)G.lento=o.l0;
  if(o.s===S){if(o.apagou==1&&S.lampOff)S.lampOff=0;if(o.ferro&&!S.boat&&!NAV.anc)NAV.ancora()}for(const q of o.fixos)if(q.fixo==2&&!(S.casa&&S.casa.p))delete q.fixo;
  for(const b of o.bra)if(vivo(b))b.desce({t:2});for(const n of[o.neta,o.avo])if(vivo(n)&&n.modo!='afunda')n.pe?n.tira():n.afunda({vel:3});if(cur==o)cur=null;hist={final:o.final,briga:o.briga,paz:o.paz,presente:o.presente,T:o.T}}

 GRANDES.nova({id:ID,n:'A avó das lulas',tam:'g',longo:1,s:[76,72,49,55,48],onde:[6,5,16,13,14,9,12,10],hora:22,lua:14.8,h:6,arte:'nBK',pesca:{k:[.6,0,0,0,.3]},
  quando:c=>fpOn()&&PESCA.on&&!S.bl&&(c.hora>=20||c.hora<4)&&c.prof>200&&c.vento<=9&&c.chuva<.3&&!(TEMPORAL.agora.k>.2)&&S.catches>=25&&(S.boat>0||(G.bail||0)<.2)&&!/^(nibble|bite|fight|haul|deck|mao|covo)$/.test(G.st),
  texto:'É lenda: do polvo gigante do Cretáceo do Japão e do Canadá (Nanaimoteuthis) só sobraram os bicos, e o maior tamanho já calculado, 18,6 m, ainda é discutido.'},
 {ini(o){o.s=S;o.bt=S.boat;o.conta=1;if(!fpOn()||!PESCA.on){o.nao=1;o.bra=[];o.fixos=[];o.vai=0;return}COLOSSO3D.chama();chama(o,CACH);cur=o;Object.assign(o,{vai:1,n:0,T:0,bra:[],ca:[],fixos:[],ce:0,tp:0,arr:0,ra:1,ca_:0,so_:0,bio:0,esp:0,paz:0,briga:0,presente:0,hit:0,bravo:0,hu:'',bl:!!S.bl,l:1});o.lamp=()=>FP.casco(B_().lamp).map((v,i)=>v+(i==0?OFF.x:i==2?OFF.z:0));
   o.v0=CLIMA.forca.V;o.v1=Math.max(2.5,o.v0===undefined?CLIMA.ja('V'):o.v0);if(!((G.lento||1)<.5)){o.l0=G.lento||1;G.lento=o.l_=.12}},
  p:passo,fim,alvo(o){if(!o.vai||o.bl||o.T===undefined)return null;const l=acoes(o,o.T);let m=null,k=.5;const e=FP.campo.olho,h=olhar(),p=FP.look.p||0;for(const a of l){const x=a.p[0]-e[0],y=a.p[1]-e[1],z=a.p[2]-e[2],d=Math.hypot(vira(Math.atan2(x,z)-h),Math.atan2(y,Math.hypot(x,z))-p);if(d<k){k=d;m=a}}o.ac=m;if(!m)return m;
   // a marca fica a meio caminho entre a coisa e o olhar: não se exige pontaria, e o braço ganha dos remos e da âncora
   const x=m.p[0]-e[0],y=m.p[1]-e[1],z=m.p[2]-e[2],R=Math.hypot(x,z),A=h+vira(Math.atan2(x,z)-h)*.35,P=p+(Math.atan2(y,R)-p)*.35;return{x:e[0]+Math.sin(A)*R+OFF.x,y:e[1]+Math.tan(P)*R,z:e[2]+Math.cos(A)*R+OFF.z,t:m.t}},usa(o){const a=o.ac;if(a){o.ac=null;a.f()}},
  pousos:o=>{const a=o.ave;return a?[{x:a.x,y:a.y,z:a.z,f:a.m==1?0:Math.sin(a.t*9),fe:false,agua:0,ps:a.m==1&&(o.T<224||1)?(Math.sin(o.T*.8)>-.2?1:-1):0,asa:.62,cor:'#eef0ea',ponta:'#2b3238'}]:[]}});

 // ---------- Quando ele vem no jogo comum ----------
 // Fora da fila dos outros. Uma vez por noite, num lugar da lista, com a semente do mundo: 4%, ou 12% depois de 8 noites sem vir. Nunca duas vezes em 6 horas jogadas
 const acaso=n=>{const s=Math.sin((S.clima&&S.clima.s||7)*12.9898+n*78.233)*43758.5453;return s-Math.floor(s)};
 function sorteia(h,c){const A=S.gra;A.cj=(A.cj||0)+h;if(!GRANDES.pode(ID,c))return false;const n=Math.floor((CLIMA.agora+(4-S.hour<0?24-S.hour+4:0))/24);if(A.cn===n&&A.cv!==1)return false;if(A.cn!==n){A.cn=n;A.cv=0;if(A.cu!==undefined&&A.cj-A.cu<21600)return false;A.cs=(A.cs|0)+1;if(acaso(n)<(A.cs>8?.12:.04))A.cv=1}
  if(!A.cv||c.briga||CENAS.visita||CENAS.ativas.length||ENCONTROS.A.f>0||c.cabe&&!c.cabe('g'))return false;const o=GRANDES.chama(ID);if(o&&!o.nao){A.cv=0;A.cs=0;A.cu=A.cj;return true}return false}

 // ---------- Dentro do barco ----------
 let mv_=null;function malha(fer){const g=FP.ctx.gl;if(mv_&&mv_.gl==g)return mv_;const k=meshKit();for(const[r,w,c]of[[1,.085,'#d9d4c4'],[.62,.03,'#c3b9a4']]){const n=20;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,P=(q,t)=>[0,Math.cos(t)*q,Math.sin(t)*q];k.quad(P(r-w,a),P(r+w,a),P(r+w,b),P(r-w,b),c);k.quad(P(r-w,b),P(r+w,b),P(r+w,a),P(r-w,a),c)}}for(let i=0;i<14;i++){const a=i/14*2*PI,y=Math.cos(a)*1.17,z=Math.sin(a)*1.17;k.box(-.012,y-.035,z-.035,.012,y+.035,z+.035,'#e9e4d6')}const d=new Float32Array(k.V);return mv_={v:fer.vao(d),n:d.length/12,gl:g}}
 function desenha(fer,U){for(const m of marcas){if(m.b!=S.boat)continue;const b=B_(),r=m.r*(1-.0*m.t),x=m.x*(hbf(b,m.z)-.075),y=mi(b.fy,shf(b,m.z),.6),s=r*(m.t>m.d*.8?1-(m.t-m.d*.8)/(m.d*.2)*.7:1);fer.pinta(malha(fer),fer.Rb.map(v=>v*s),FP.casco([x,y,m.z]))}
  const o=cur;if(!o)return;const M=o.mao;if(M&&BORDO.maos){const F=BORDO.maos(fer,U);if(M.k=='toca'&&vivo(M.b)){const k=sv(.5,1.6,M.t)*(1-sv(5.6,6.5,M.t)),a=F.w(.34,-.62,.4),p=M.b.ponta,e=U.cp,d=V.sub(p,e),l=Math.hypot(...d)||1,q=V.add(e,d,Math.min(1,.62/l)),P=V.add(a.map((v,i)=>mi(v,q[i],k)),[0,1,0],.05*k);F.mao(P,[1,.1,.2],[-.1,-.25,1],-1,.03,.03,[.42,-.55,.1])}
   else if(M.k=='firme'){const k=sv(0,.5,M.t);for(const s of[1,-1]){const P=F.w(s*-.3,mi(-.75,-.3,k),.5);F.mao(P,[1,0,.15*s],[0,-.5,.8],s,.022,.03,[-.42*s,-.6,.12])}}}
  const q=o.pe;if(q&&q.sp&&PEIXE3D.apronta(q.sp,!!q.f.sh)){const m=PEIXE3D.de(q.sp,!!q.f.sh),e=U.cp,C=U.C,F=[e[0]+C[0]*.12-C[3]*.24-C[6]*.6,e[1]+C[1]*.12-C[4]*.24-C[7]*.6,e[2]+C[2]*.12-C[5]*.24-C[8]*.6],k=q.tem?1:sv(1.1,1.9,q.t),p=q.b.ponta,P=F.map((v,i)=>mi(v,p[i],k)),c=cl(ESPECIES.cm?ESPECIES.cm(q.sp,q.f.q||.3)/100:.3,.16,.7),R=fer.mul(fer.ry(FP.st.yaw+1.2),fer.rz(q.tem?1.1:.15));PEIXE3D.desenha(FP.ctx,U,m,R,P,c,undefined,{mol:1,fr:1})}}
 const anda=dt=>{for(const m of marcas)m.t+=dt;if(marcas.length)marcas=marcas.filter(m=>m.t<m.d&&m.b==S.boat)};
 // para fotos e testes: corre o jogo sem desenhar até o segundo pedido
 function ate(t,feito){const o=cur;if(!o)return;let n=0;const vai=()=>{const f=performance.now()+45;while(performance.now()<f&&cur==o&&(o.T||0)<t&&n++<6e4)globalThis.passo?globalThis.passo(TIQUE):FP.passo(TIQUE);if(cur==o&&(o.T||0)<t&&n<6e4)setTimeout(vai,0);else feito&&feito()};vai()}
 return{sorteia,desenha,anda,ate,SOM,ID,FM,FO,MAR_,BAT,acoes,get o(){return cur},get hist(){return hist},get marcas(){return marcas},limpa(){marcas=[]}}})();
