// O viajante que ficou para trás (PINGUIM): um bando de pinguins-de-magalhães pesca, vai embora e um fica perto do barco. Uma cena de GRANDES (grandes.js) e a volta do grupo solto, semanas depois.
// O estudo com as fontes está em docs/bichos-grandes.md. Tempos, distâncias e chances sem fonte no comentário são ajuste do jogo.
//   passo(dt)  a notícia que ainda vai chegar     conserta(p)  S.pin do save: null ou {t hora do mundo em que a notícia chega, b 1 voltou ao mar, 0 não resistiu}
//   volta()    a cena da volta, agora (para testar)     sina(forca)  chance de ele resistir
const PINGUIM=(()=>{
 const{cena,chama,ouve,depois,rampa,vol,gotas,dist,rumo,ferve,aves,solta,mancha,coisa,agua,bicho}=CENAS.kit,{rd,cl,gira}=GRANDES,PI=Math.PI,_=BICHOS._,F=_.fer,{X,Y,Z,H,P,R}=_.ind,{DT}=F,C=_.CENA,vivo=b=>!!b&&!b.fim&&!b.morre,mi=(a,b,t)=>a+(b-a)*t;
 const PIN='spheniscus-magellanicus',pega=l=>l[Math.random()*l.length|0];
 // caçador que vem atrás do peixe miúdo: anchova, sororoca e parecidos (a mesma regra de eventos.js)
 const pred=sp=>['foguete','acrobata','trem','cardume'].includes(sp.briga)&&(sp.cm?sp.cm[0]:0)>40;
 // na baía, só perto do mar aberto e em volta de Superagui, onde apareceram os primeiros de 2026
 const boca=()=>{if(!MARGEM.on)return false;const p=BAIA.PARTIDA.superagui,E1=BAIA.ESCALA;return BAIA.doMar(OFF.x,OFF.z)<8||Math.hypot(OFF.x-p[0]*E1,OFF.z-p[1]*E1)<420};

 // ---------- Voz ----------
 // zurro de jumento em dois tons, também usado para chamar os outros (Aquarium of the Pacific). fraco: um só, curto e baixo
 function zurro(v,fraco){if(v<.012)return;const{N,R:ar}=SND.tijolo,f=rd(.93,1.07);let t=0;const nota=(a,b,d,k,s)=>{for(const u of[1,1.085])N(a*f*u,d,'sawtooth',.055*k*v,b*f*u,t,s);ar('bandpass',a*3.1,b*2.6,d,.25*k*v,s,t,1.5);t+=d*.92};
  if(fraco){nota(300,235,.42,.8,.09);return}for(let i=0;i<3;i++){nota(455,390,.13,.55+i*.1,.03);nota(265,232,.2,.75+i*.1,.03)}nota(285,205,.95,1.25,.12)}
 const chamaDe=(x,z,fraco)=>ouve(x,z,d=>{zurro(vol(d,fraco?12:34)*(fraco?.8:1),fraco);LEGENDA.diz(fraco?'zurro fraco na água':'zurro rouco vindo da água',x,z,5)});

 // ---------- Deriva ----------
 // Quem boia ou segura o cardume perde pouco para a corrente (até 8 cm/s). Se o bote está solto e deriva, vai junto com ele: senão a corrente da baía levaria a cena embora. Remando não: ninguém segue o barco
 const BA=[0,0,0,0],V={vx:0,vz:0};
 function deriva(dt){const x=(OFF.x-BA[2])/dt,z=(OFF.z-BA[3])/dt,v=Math.hypot(x,z),k=v>9?0:cl(1.6-NAV.vel*2,0,1),a=cl(dt/2,0,1);BA[2]=OFF.x;BA[3]=OFF.z;BA[0]+=(x*k-BA[0])*a;BA[1]+=(z*k-BA[1])*a;const c=CENAS.kit.deriva(.5),n=Math.min(1,.08/(Math.hypot(c.vx,c.vz)||1));V.vx=c.vx*n+BA[0];V.vz=c.vz*n+BA[1];V.cx=c.vx*n;V.cz=c.vz*n}

 // ---------- Movimentos ----------
 const rastro=(b,q)=>{if((b.ra=(b.ra||0)-DT)<0){b.ra=q;if(b.nx[13]>-2.4)SIN.bolhas(b.nx[12]+rd(-.06,.06),b.nx[14]+rd(-.06,.06),rd(.1,.2),.85)}};
 // ninguém nada nem salta por dentro do barco: o casco logo à frente faz virar para fora
 const bate=(b,h,m)=>BICHOS.doCasco(b.E[X]+Math.sin(h)*m,b.E[Z]+Math.cos(h)*m)<2.3,fora=(b,h)=>{const c=b.c;if(bate(b,h,3.6)||bate(b,b.E[H],2)||bate(b,b.E[H],3.8)||bate(b,h,.2)){c.curva=3.4;c.ac=9;c.vel=Math.min(c.vel,3.6);return rumo(b.E[X],b.E[Z])}if(c.curva==3.4){c.curva=1.1;c.ac=3}return h},pode=(b,h)=>[1.5,3,4.5,6,7.5,9].every(m=>!bate(b,h,m)&&!bate(b,b.E[H],m));
 // da superfície para o fundo: a cauda sobe, o corpo entra e fica o anel
 function*afunda(b,h){const{E,c,L}=b;SIN.anel(E[X],E[Z],.75,1.5,.95);gotas(E[X],E[Z],2,1);F.solta(b);F.nadando(b);c.rumo=h;c.pit=-1.05;c.R=L*.5;c.vel=2.7;c.ac=5;for(let t=0;t<.75;t+=DT){F.bateAsas(b,.6,.2,2.8);yield}c.pit=null;c.R=null;b.ra=0}
 // sobe e fica boiando como um pato, escuro e de pescoço em pé. baixo 1: só a cabeça e o pescoço de fora. Quem está bem vira a cabeça e se ergue para sacudir as asas
 function*pousa(b,o){const{E,c,L}=b,k=o.baixo||0;let t=0;if(b.modo!='pose'){F.solta(b);F.nadando(b);c.y=-L*.12;c.vel=1.7;c.ac=2.5;while(t<6&&E[Y]<-L*.3){t+=DT;F.bateAsas(b,.4,.2,2.2);yield}SIN.anel(E[X],E[Z],.8,1.6,.95)}
  F.naPose(b,3);b.preso=1;c.k=2.4;c.kv=9;c.incl=.9;c.h=null;c.p=.42-.2*k;c.r=0;c.dy=L*(.18-.2*k);b.dob=[.9+.3*k,0,0,-.1];b.forca=.02;b.frq=.5;const T1=o.t||rd(5,8);let vira=rd(.5,1.5),sac=rd(2,5);
  for(t=0;t<T1;t+=DT){if((vira-=DT)<0){vira=rd(.7,1.8);b.dol=[rd(-.9,.9),0,0,0];if(o.olha&&rd()<.5)c.h=rumo(E[X],E[Z])+PI+rd(-.5,.5)}
   if((sac-=DT)<0&&!k){if(sac<-1.3){sac=rd(4,8);c.p=.42;c.dy=L*.18;b.dob=[.9,0,0,-.1]}else{c.p=1;c.dy=L*.3;b.dob=[.3,0,0,0];F.bateAsas(b,1,.4,3.2);if(rd()<DT*14)gotas(E[X],E[Z],2,1.5)}}else{b.fd=[-.45,0,-.6];b.fe=b.fd;b.fk=4}
   c.px+=V.vx*DT;c.pz+=V.vz*DT;yield}b.dol=[0,0,0,0]}
 C.pousa=function*(b,o){yield*pousa(b,o)};
 // em roda do cardume, por baixo, e salto curto para respirar. q.vez: de quem é a vez de disparar para dentro
 C.arrebanha=function*(b,o){const{E,c}=b,q=o.em;if(b.modo=='pose')yield*afunda(b,rumoDe(b,q)+q.l*1.2);const nada=()=>{F.solta(b);F.nadando(b);c.curva=.9;c.ac=3};nada();let ar=rd(1,4.5);
  for(;;){const dx=E[X]-q.x,dz=E[Z]-q.z,d=Math.hypot(dx,dz)||1,r=q.raio;
   if(q.vez==b){q.vez=null;// mais de 24 km/h quando caça (Aquarium of the Pacific)
    c.rumo=rumoDe(b,q)+rd(-.12,.12);c.vel=6.8;c.ac=8;c.curva=2.2;c.rol=rd(-1.1,1.1);c.y=-.45;let furou=0;for(let t=0;t<2.4;t+=DT){F.bateAsas(b,.75,.2,4.4);rastro(b,.045);const D=Math.hypot(E[X]-q.x,E[Z]-q.z);if(!furou){c.rumo=fora(b,rumoDe(b,q));if(D<.9){furou=1;q.fura(b)}}else if(D>r*.9||bate(b,E[H],4.6))break;yield}
    if(rd()<.45&&pode(b,E[H]))yield*C.salta(b,{rumo:E[H]});nada();ar=rd(2,4);continue}
   c.vel=d>r*1.8?4.2:3.3;c.rumo=fora(b,Math.atan2(dx,dz)+q.l*(PI/2+cl((d-r)/r*1.5,-1,1.15)));c.y=-(.32+.22*Math.sin(b.T*.9+b.sem));c.rol=-q.l*.35;F.bateAsas(b,.55,.2,2.8);rastro(b,.17);
   if((ar-=DT)<0){ar=rd(2.6,5.5);if(pode(b,c.rumo))yield*C.salta(b,{rumo:c.rumo});nada()}yield}};
 const rumoDe=(b,q)=>Math.atan2(q.x-b.E[X],q.z-b.E[Z]);
 // o rumo mais perto de h que tem água à frente
 const RUMOS=[0,.25,-.25,.5,-.5,.8,-.8,1.2,-1.2,1.7,-1.7,2.3,-2.3,3],mar=(x,z,h,l)=>{const k=RUMOS.find(k=>l.every(m=>agua(x-OFF.x+Math.sin(h+k)*m,z-OFF.z+Math.cos(h+k)*m,.8)));return k===undefined?null:h+k};
 // viagem: nada um pouco, salta, nada um pouco, salta. No fim some. Terra à frente: acompanha a margem
 C.viaja=function*(b,o){const{E,c}=b,T0=b.T;if(b.modo=='pose')yield*afunda(b,o.rumo);while(b.T-T0<(o.t||16)){F.solta(b);F.nadando(b);c.y=-.5;c.vel=o.vel||3.4;c.ac=2.5;const m=mar(E[X],E[Z],o.rumo,[2,6,11,17]);if(m===null)break;const h=m+rd(-.1,.1),n=rd(.6,1.4)*(o.pula||1);for(let t=0;t<n;t+=DT){c.rumo=fora(b,h);F.bateAsas(b,.55,.2,2.8);rastro(b,.16);yield}if(pode(b,c.rumo))yield*C.salta(b,{rumo:c.rumo})}b.some();yield};
 // quem está bem: boia alto, olha, mergulha, persegue peixe por baixo e aparece em outro lugar. q.lugar(): o próximo ponto
 C.esperto=function*(b,o){const{E,c}=b,q=o.em;for(let n=0;;n++){const p=q.lugar(n);if(b.modo=='pose')yield*afunda(b,Math.atan2(p[0]-E[X],p[1]-E[Z]));F.solta(b);F.nadando(b);c.curva=.8;c.ac=3;let t=0,pe=rd(1,2.4);
   while(t<9){t+=DT;const dx=p[0]-E[X],dz=p[1]-E[Z],d=Math.hypot(dx,dz);if(d<1.1&&t>2.6)break;c.rumo=fora(b,Math.atan2(dx,dz)+(d>2?.7*Math.sin(t*2.1+b.sem):t*1.3));c.vel=d>2?3.6:2.4;c.y=-(d<2?.6:1.05);F.bateAsas(b,.6,.2,3);rastro(b,.09);if((pe-=DT)<0&&n){pe=9;const h=E[H];for(let i=0;i<3;i++)SIN.salto(E[X]+Math.sin(h)*(1+i*.3)+rd(-.4,.4),E[Z]+Math.cos(h)*(1+i*.3)+rd(-.4,.4));c.vel=6}yield}
   yield*pousa(b,{t:n?rd(5,8):7,olha:1})}};
 // quem está fraco: boia baixo e deitado de lado, com a barriga clara virada para quem olha. Segura o pescoço escuro fora da água, cansa e a cabeça cai; quanto menos força, menos segura. Nunca mergulha: a corrente leva
 C.fraco=function*(b,o){const{E,c,L}=b,q=o.em,l=-1;F.solta(b);F.naPose(b,3);b.preso=1;b.forca=.01;b.frq=.3;if(o.h!==undefined)E[H]=o.h;c.h=null;let up=-.01,t=0,ga=0;
  for(;;){t+=DT;const f=q.forca;c.incl=.9;c.k=2;c.kv=14;
   if(q.foge>0){q.foge-=DT;// susto: bate as asas na superfície, sem conseguir afundar, e gasta o que tinha
    const a=Math.atan2(E[X]-OFF.x,E[Z]-OFF.z);c.h=a+.3*Math.sin(t*3);c.r=l*.3;c.p=.2;c.dy=L*.08;b.dob=[.35,0,0,0];F.bateAsas(b,1.05,.5,2.6);c.px+=Math.sin(a)*1.5*DT;c.pz+=Math.cos(a)*1.5*DT;if((ga-=DT)<0){ga=.11;gotas(E[X]+rd(-.4,.4),E[Z]+rd(-.4,.4),3,1.5);if(rd()<.4)SIN.espuma(E[X]+rd(-.4,.4),E[Z]+rd(-.4,.4),rd(.2,.4),1.6,.8)}if(q.foge<=0)up=4;yield;continue}
   up-=DT;if(up<-(2.5+5*f))up=rd(1.8,3.2);const erg=up<0,sg=erg?1-.35*cl(-up/(2.5+5*f),0,1):0;c.h=rumo(E[X],E[Z])+PI/2+.3*Math.sin(t*.23);c.r=l*(1.45+.25*(1-f)-(erg?.2:0));c.p=erg?.16*sg:-.04;c.dy=L*(.15-.05*(1-f));b.dob=erg?[.58*sg,0,0,0]:[-.05,0,0,.1];b.dol=[erg?.75:.15,0,0,0];b.fd=[-.9,0,-.4];b.fe=[.75+(up<0&&up>-1.2?.4*Math.sin(t*7):.06*Math.sin(t*1.3)),0,-.4];b.fk=3;c.px+=(q.vx+BA[0])*DT;c.pz+=(q.vz+BA[1])*DT;yield}};
 // na rede da equipe: da água para cima da borda e daí para dentro da caixa
 C.naRede=function*(b,o){const{c,L}=b,q=o.em;F.solta(b);F.naPose(b,3);b.preso=1;b.fk=3;b.fd=b.fe=[-.8,0,-.6];c.k=5;c.kv=26;c.incl=.3;c.p=.1;c.r=.3;for(let t=0;;t+=DT){const[x,y,z]=q.rede();c.px=x;c.pz=z;c.dy=y;yield}};

 // ---------- O barco da equipe ----------
 // As orientações lidas (R3 Animal, Iema) são para pinguim na areia: não tocar, nada de gelo, chamar a equipe. Buscar o fraco na água, de barco, é ideia do jogo.
 // Aberto, com faixa laranja e caixa de transporte a bordo. Desenho próprio, sem nome nem marca. l: de que lado está o puçá; p: 0 parado, 1 rede na água, 2 rede no alto, 3 braço levantado, 4 rede a meio caminho
 const na=p=>p==1||p==2||p==4;
 function barco(k,l,p){const est=[[-2.5,.92],[-1.4,1],[.8,.98],[1.9,.66],[2.6,.2],[2.75,.04]],s=z=>z>.8?(z-.8)*.17:0,lado=(y0,y1,a,b,cor)=>{for(let i=0;i<est.length-1;i++){const[z,u]=est[i],[w,v]=est[i+1];for(const q of[-1,1])k.quad([q*u*a,y0+s(z)*(y0>.3?1:.3),z],[q*v*a,y0+s(w)*(y0>.3?1:.3),w],[q*v*b,y1+s(w),w],[q*u*b,y1+s(z),z],cor)}};
  lado(-.35,.28,.86,.98,'#e6eae6');lado(.28,.5,.98,1,'#f0702a');lado(.5,.62,1,1.02,'#f4f5ee');k.quad([-.92,-.3,-2.5],[.92,-.3,-2.5],[.92,.62,-2.5],[-.92,.62,-2.5],'#dfe4e0');
  for(let i=0;i<est.length-1;i++){const[z,u]=est[i],[w,v]=est[i+1];k.quad([-u*.95,.16,z],[u*.95,.16,z],[v*.95,.16+s(w)*.8,w],[-v*.95,.16+s(w)*.8,w],'#b9c4c0')}
  k.box(-.2,.4,-2.95,.2,1.05,-2.5,'#30383c');k.box(-.07,-.5,-2.85,.07,.4,-2.6,'#30383c');
  // caixa de transporte, com a porta de grade
  k.box(-.36,.16,.25,.36,.74,1.05,'#7fa9b8');k.box(-.38,.74,.23,.38,.8,1.07,'#e8ece6');for(let i=0;i<4;i++)k.box(-.27+i*.16,.26,1.05,-.21+i*.16,.66,1.07,'#26323a');
  const gente=(x,z,br)=>{k.box(x-.15,.16,z-.12,x+.15,.82,z+.12,'#2c4456');k.box(x-.21,.82,z-.15,x+.21,1.42,z+.15,'#f0702a');k.box(x-.215,1.05,z-.155,x+.215,1.12,z+.155,'#f2f4ea');k.box(x-.1,1.45,z-.11,x+.1,1.68,z+.11,'#9a6242');k.box(x-.13,1.66,z-.15,x+.13,1.76,z+.17,'#22384a');for(const[q,a]of br)k.tube([x+q*.22,1.34,z],a,.06,'#f0702a')};
  gente(-l*.25,-1.7,p==3?[[-1,[-l*.25-.55,1.98,-1.65]],[1,[-l*.25+.3,.95,-1.75]]]:[[-1,[-l*.25-.2,.95,-2.05]],[1,[-l*.25+.3,.95,-1.75]]]);
  const x=l*.5,z=-.25,m=p==1?[l*1.55,.02,-.25]:p==2?[l*1.05,1.12,-.1]:p==4?[l*1.32,.55,-.18]:[l*.62,.3,.7];gente(x,z,na(p)?[[-1,mid([x,1.1,z],m,.35)],[1,mid([x,1.1,z],m,.55)]]:p==3?[[-l,[x-l*.1,.95,z+.2]],[l,[x+l*.45,1.98,z]]]:[[-1,[x-.26,.92,z+.12]],[1,[x+.26,.92,z+.12]]]);
  const cabo=na(p)?[x-l*.35,1.35,z]:[l*.62,.62,-1.2];k.tube(cabo,m,.025,'#d8c9a0');if(na(p)){let a0=null;for(let i=0;i<=8;i++){const a=i/8*2*PI,q=[m[0]+Math.cos(a)*.34,m[1]+.12,m[2]+Math.sin(a)*.34];if(a0){k.tube(a0,q,.025,'#e8ece6');k.tube(q,[m[0]+Math.cos(a)*.12,m[1]-.22,m[2]+Math.sin(a)*.12],.012,'#c9d2c8')}a0=q}}}
 const mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 for(const l of[1,-1])for(let p=0;p<5;p++){COISAS.malhas['equipe'+(l>0?'d':'e')+p]=k=>barco(k,l,p);COISAS.TAM['equipe'+(l>0?'d':'e')+p]=3.6}
 // uma reta de água que passe pelo pinguim, de lado para quem olha, sem cruzar o barco da pessoa nem terra. l: de que lado do barco deles o pinguim fica
 function caminho(o){const b=o.s,az=rumo(b.E[X],b.E[Z]),x=b.E[X]-OFF.x+Math.sin(az)*1.6,z=b.E[Z]-OFF.z+Math.cos(az)*1.6;
  for(const D of[120,90,62,42])for(const k of[0,.3,-.3,.6,-.6,.9,-.9])for(const s of o.l>0?[1,-1]:[-1,1]){const h=az+s*PI/2+k,S_=Math.sin(h),C_=Math.cos(h);let bom=true;for(let u=-D;u<=D*.55&&bom;u+=4)bom=agua(x+S_*u,z+C_*u,1.1)&&BICHOS.doCasco(x+S_*u+OFF.x,z+C_*u+OFF.z)>2.6;if(bom)return{h,D,l:s,az}}return null}
 // o barco deles não passa por cima de terra nem do barco da pessoa: olha à frente e vira para o lado que tem água
 const aberto=(c,h,l)=>l.every(m=>{const x=c.x+Math.sin(h)*m,z=c.z+Math.cos(h)*m;return agua(x-OFF.x,z-OFF.z,.8)&&BICHOS.doCasco(x,z)>2.6});
 function vaiEmbora(q,dt){const c=q.c;if((q.ol=(q.ol||0)-dt)<0){q.ol=.4;const s=q.vr||1;let k;for(const L of[[5,11,18,27,38],[5,11,18]])if((k=RUMOS.find(k=>aberto(c,q.h+k*s,L)))!==undefined)break;q.a=k===undefined?null:q.h+k*s;if(k)q.vr=k*s>0?1:-1}
  const g=q.a===null?0:gira(q.a-q.h),v=q.a===null?0:Math.abs(g)>.6?2.6:6.5;q.h+=cl(g,-.55,.55)*dt*1.3;q.v=q.v>v?Math.max(v,q.v-3*dt):Math.min(v,q.v+dt*(q.v<2?.7:1.5));c.g=q.h;c.vx=Math.sin(q.h)*q.v;c.vz=Math.cos(q.h)*q.v;if(dist(c.x,c.z)>150){c.fora=1;COISAS.tira(c)}}
 const espuma=(q,dt)=>{const c=q.c,S_=Math.sin(q.h),C_=Math.cos(q.h);SND.laco('motor',vol(dist(c.x,c.z),22)*(.35+.65*Math.min(1,q.v/5)),c.x,c.z,{rpm:780+q.v*330,cil:2});c.pe=-.012*q.v;
  if(q.v>.8&&(q.es=(q.es||0)-dt)<0){q.es=.09;SIN.espuma(c.x-S_*2.9+rd(-.3,.3),c.z-C_*2.9+rd(-.3,.3),rd(.35,.7),rd(1.6,3),.85);if(q.v>3)for(const l of[-1,1])SIN.espuma(c.x+S_*1.4+C_*l*1.1,c.z+C_*1.4-S_*l*1.1,rd(.25,.45),1.3,.7)}};
 function equipe(o,dt){const q=o.eq,b=o.s;if(!q)return;q.t+=dt;
  if(q.est=='longe'){if(q.t<q.falta)return;if(dist(b.E[X],b.E[Z])>55)return;const w=caminho(o);
   // não há por onde vir de barco: esperam na praia, e a corrente o leva até lá
   if(!w){if((q.areia=(q.areia||0)+dt)>40)recolhe(o);return}
   Object.assign(q,w,{est:'vem',t:0,v:7});const x=b.E[X]+Math.sin(q.az)*1.6-Math.sin(q.h)*q.D,z=b.E[Z]+Math.cos(q.az)*1.6-Math.cos(q.h)*q.D;q.c=coisa(o,'equipe'+(q.l>0?'d':'e')+0,x,z,{g:q.h,vx:0,vz:0,vg:0,raio:1.6});return}
  const c=q.c;if(!c||c.fora)return;const S_=Math.sin(q.h),C_=Math.cos(q.h),pose=p=>{c.k='equipe'+(q.l>0?'d':'e')+p};espuma(q,dt);
  if(q.est=='vem'||q.est=='para'){const tx=b.E[X]+Math.sin(q.az)*1.6,tz=b.E[Z]+Math.cos(q.az)*1.6,dx=tx-c.x,dz=tz-c.z,s=dx*S_+dz*C_,w=dx*C_-dz*S_,k=cl(w*1.2,-1.2,1.2);// alguém parado no caminho: esperam que saia da frente
   const tapa=q.est=='vem'&&[3.2,3.2+q.v*.7,3.2+q.v*1.5].some(m=>m<s+3&&BICHOS.doCasco(c.x+S_*m,c.z+C_*m)<1.4);q.v=tapa?Math.max(0,q.v-5*dt):q.est=='vem'?Math.min(Math.max(q.v,Math.min(7,q.v+dt)),Math.sqrt(1.1*Math.max(0,s))+.12):0;const f=q.est=='para'?cl(s,-.6,.6):q.v,k1=tapa?0:k;c.vx=S_*f+C_*k1;c.vz=C_*f-S_*k1;
   if(q.est=='vem'){if(s<.35){q.est='para';q.t=0}return}
   if(q.t>1.2&&!q.pe){q.pe=1;pose(1);SND.em(c.x,c.z,()=>SND.agua(.25*vol(dist(c.x,c.z),10)));b.faz('naRede',{em:{rede:()=>{const j=q.t<3.4?0:q.t<4?1:2,y=[-.02,.6,1.2][j],u=cl((q.t-4.8)/.7,0,1),l=q.l*mi([1.55,1.32,1.05][j],0,u),f=mi([-.25,-.18,-.1][j],.65,u);return[c.x+C_*l+S_*f,y-u*.7,c.z-S_*l+C_*f]}}})}
   if(q.t>4&&q.pe>1&&q.pe<3)pose(2);if(q.t>3.4&&q.pe==1){q.pe=2;pose(4);for(let i=0;i<4;i++)depois(i*.25,()=>gotas(b.E[X],b.E[Z],2,.6))}
   if(q.t>5.6&&q.pe==2){q.pe=3;pose(0);b.tira();recolhe(o)}
   if(q.t>7.2&&q.pe==3){q.pe=4;pose(3)}if(q.t>10.5){q.est='vai';q.t=0;pose(0);if(o.i==3)CENAS.diretor.pula(o.e,4)}return}
  vaiEmbora(q,dt)}
 // já está com eles. A notícia vem depois
 function recolhe(o){if(o.salvo)return;o.salvo=1;VIDA.ganha(12);ECON.ajuda(10);const n={t:Math.round(CLIMA.agora),b:Math.random()<sina(o.forca)?1:0};
  // meses do jogo têm cinco dias. O grupo solto volta ainda na época; a notícia ruim vem antes
  if(n.b){n.t+=Math.round(rd(110,200));for(let k=0;k<6&&!volta1(EVENTOS.mes(n.t));k++)n.t-=24}else n.t+=Math.round(rd(30,72));if(!S.pin||!S.pin.b)S.pin=n;save()}
 const volta1=m=>m>4&&m<11;
 // De 198 encalhados no Paraná até 31 de julho de 2026, 165 estavam mortos; dos 33 vivos, nove voltavam ao mar naquela notícia (Bem Paraná). Quem se cansou fugindo chega pior
 const sina=f=>cl(.12+.3*f,.12,.42);

 // ---------- A cena ----------
 // Do convés do navio a borda tapa a água até uns 35 m, e pinguim a essa distância não se vê: com ele a cena não é chamada
 const motor=()=>!FB().remo&&LEME.liga>.1&&Math.abs(LEME.L.gas)>.12;
 GRANDES.nova({id:'pinguim-cansado',n:'O viajante que ficou para trás',tam:'m',s:[19,18,42,104,30],onde:[7,0],mes:[5,6,7,8,9],hora:7.5,h:1.3,arte:'Nb '+PIN,quando:c=>c.hora>5.6&&c.hora<10.8&&c.vento<9&&c.chuva<.3&&c.mar<1.8&&FB().porte<4&&(c.env||boca()),
  pesca:{k:[1,1.1,1.3,1.35,1.25],so:pred,x:2.6}},{
  ini(o){chama(o,PIN);if(o.bem===undefined)o.bem=rd()<.5;o.l=rd()<.5?1:-1;o.R0=5.4;o.forca=1;o.foge=0;o.medo=0;o.vx=o.vz=0;o.lugar=lugarBem(o);o.fura=b=>{for(let i=0;i<3;i++)SIN.salto(o.x+rd(-.9,.9),o.z+rd(-.9,.9));gotas(o.x,o.z,8,2.4);SIN.espuma(o.x,o.z,rd(.3,.6),1.4,.85);o.golpe=.5;ouve(o.x,o.z,d=>SND.tapa(vol(d,14)*.28))};if(CLIMA.ja('F')<.2&&S.hour<9.5)CLIMA.evento('neblina',{d:75,f:.36})},
  f:[o=>{if(!roda(o))return;o.bo=[];const n=o.bem?7:6,x=o.x+Math.cos(o.az)*o.l*3,z=o.z-Math.sin(o.az)*o.l*3;
    for(let i=0;i<n;i++){const a=i*2.4,r=.55*Math.sqrt(i)+.1,p=bicho(o,PIN,{x:x+Math.sin(a)*r*1.5,z:z+Math.cos(a)*r*1.5,rumo:rd(6.28),fundo:1.7,escala:rd(1.05,1.23)});if(p){o.bo.push(p);p.so=i>0;p.c.vel=.4;p.nada(p.E[H],.3,1.7)}}// so: o bando paga uma observação só
    depois(.4,()=>chamaDe(x,z));depois(8.2,()=>chamaDe(x,z));o.bo.forEach((p,i)=>depois(5+i*.22,()=>vivo(p)&&o.i<1&&p.faz('pousa',{baixo:.25,t:60})))},
   null,o=>{if(sky.night<.5)o.av=aves(o,3,o.x,o.z,{r:5,alt:7})},
   // o bando vai embora saltando, todos para o mesmo lado, e não passa por baixo do barco
   o=>{const h=o.az+o.l*rd(.8,1.3),l=[8,18,30,44,60];o.h=mar(o.x,o.z,h,l);if(o.h===null)o.h=mar(o.x,o.z,h,l.slice(0,3));if(o.h===null)o.h=h;const v=o.bo.filter(vivo);if(o.bem&&!o.s)o.s=v.pop();v.forEach((p,i)=>depois(i*.35,()=>vivo(p)&&p.faz('viaja',{rumo:o.h,t:rd(15,19)})));if(o.bem){o.as=posto(o);o.s.faz('esperto',{em:o})}else if(!o.s)surge(o);if(o.av)o.av.merg=.05},
   o=>{if(o.av)solta(o.av)}],
  p(o,dt,i,u){if(o.x===undefined)return;deriva(dt);o.x+=V.vx*dt;o.z+=V.vz*dt;{const f=o.R0+1.6-BICHOS.doCasco(o.x,o.z);if(f>0&&i<4){const a=rumo(o.x,o.z),k=Math.min(.5,f*.4)*dt;o.x+=Math.sin(a)*k;o.z+=Math.cos(a)*k}}if(o.av){o.av.x=o.x;o.av.z=o.z}
   if(i==0){if(u>.84&&!o.desceu){o.desceu=1;for(const p of o.bo)if(vivo(p))p.faz('arrebanha',{em:o})}}
   // o peixe miúdo: apertado pela roda, e depois solto, com caçador maior embaixo
   const k=o.quebrou?Math.max(0,(o.qk=(o.qk===undefined?.6:o.qk)-dt*.2)):rampa(o,[.06,.5,.95,.42,.2]);o.raio=o.R0*(i<1?1:i<2?1-.28*u:i<3?.72-.3*u:.7);const r=o.raio*.55+(i>2?.8:0);ferve(o.x,o.z,r,k,dt,.05);mancha(o,o.x,o.z,r+1.2,k*.75,[.05,.09,.12,.1]);o.cardume=o.cardume||{p:2.2};Object.assign(o.cardume,{x:o.x,z:o.z,r:r+.8,q:k*.9});
   if(i==2&&(o.dis=(o.dis===undefined?1.5:o.dis)-dt)<0){o.dis=rd(.9,1.7);const l=o.bo.filter(p=>vivo(p)&&p.nome=='arrebanha'&&p.modo=='nado'&&BICHOS.doCasco(2*o.x-p.E[X],2*o.z-p.E[Z])>2.6);if(l.length)o.vez=pega(l)}
   if(i>1&&i<5&&!o.quebrou&&Math.random()<dt*(i==2?.06:.17)){const a=rd(6.28),q=rd(r+1),x=o.x+Math.sin(a)*q,z=o.z+Math.cos(a)*q;SIN.redemoinho(x,z,rd(.5,.9),1);gotas(x,z,9,2.8);ouve(x,z,d=>SND.tapa(vol(d,16)*.3))}
   // barco em cima do cardume: o bando desiste e o peixe se espalha
   const mexe=motor()||NAV.vel>.8;if(i>0&&i<3&&dist(o.x,o.z)<(motor()?15:8)+B3[S.boat].zf*.5&&mexe){if((o.per=(o.per||0)+dt)>2.5&&!o.quebrou){o.quebrou=1;CENAS.diretor.pula(o.e,3)}}else o.per=0;
   if(!o.bem&&!o.s&&i==2&&u>.45)surge(o);if(o.s&&vivo(o.s)&&i>1)o.bem?bem(o,dt,i,u,mexe):fraco(o,dt,i,mexe);equipe(o,dt);
   // a cena espera por eles, mesmo chamados na última hora, e enquanto o rádio está na mão
   const R_=BORDO.ritual;o.segura=i>2&&o.t<360&&(!!R_&&!!o.fala&&R_.o.eq==o.fala||!!o.eq&&(o.eq.est!='longe'||dist(o.s.E[X],o.s.E[Z])<55)&&!(o.salvo&&o.eq.est!='para'))},
  rompe(o,q){if(o.b.includes(q.b)){gotas(q.x,q.z,5,1.7);SIN.anel(q.x,q.z,.6,1.2,.9)}},cai(o,q){if(o.b.includes(q.b)&&q.parte!='cauda'){gotas(q.x,q.z,6,1.9);SIN.espuma(q.x,q.z,rd(.2,.35),1.3,.85)}},
  // perto do cardume morde bem, enquanto ele estiver junto
  isca:(o,x,z)=>o.x===undefined||o.i<1?1:Math.hypot(x-o.x,z-o.z)<10?o.quebrou?.8:1.65:1,
  // a mesma pergunta para os dois: quem olha é que sabe
  alvo:o=>{const b=o.s;return!b||o.av1||BORDO.ritual||o.i<2||!vivo(b)||b.modo!='pose'||dist(b.E[X],b.E[Z])>32?null:{x:b.E[X],z:b.E[Z],y:b.E[Y]+.05,t:'Avisar a equipe'}},
  usa(o){const fala=()=>{if(o.av1)return;o.av1=1;if(o.bem||!vivo(o.s)){SND.radio(.45);return}o.eq={est:'longe',t:0,falta:rd(13,19)};BORDO.recado(0)};o.fala=fala;if(!BORDO.comeca('radio',{eq:fala}))fala()},
  // o fraco que ninguém buscou não mergulha nem some: a corrente o leva
  fim(o){const b=o.s;if(vivo(b)&&!o.bem){o.b=o.b.filter(p=>p!=b);sobra.push({b,o,t:0})}if(o.eq&&o.eq.c&&!o.eq.c.fora){indo.push(o.eq);if(o.eq.est!='vai')o.eq.c.k=o.eq.c.k.slice(0,-1)+0}}});
 // o ponto na água a uns metros do casco, no rumo az
 const junto=(az,m)=>{let d=1.5;while(d<40&&BICHOS.doCasco(OFF.x+Math.sin(az)*d,OFF.z+Math.cos(az)*d)<m)d+=.4;return[OFF.x+Math.sin(az)*d,OFF.z+Math.cos(az)*d]};
 const cabe=(x,z)=>agua(x-OFF.x,z-OFF.z,.8);
 const visto=(x,z)=>!FP.tapa([x-OFF.x,0,z-OFF.z]);
 // o mesmo ponto, mais longe se a borda do barco o esconde: no barco alto, a água junto do casco não se vê. A folga é o balanço
 const livre=(az,p)=>{const f=.15*dist(...p);return visto(p[0]-Math.sin(az)*f,p[1]-Math.cos(az)*f)},claro=(az,m)=>{let p=junto(az,m);for(let k=1;k<9&&!livre(az,p);k++)p=junto(az,m+k*.6);return p};
 // onde o bando roda: na vista, com água em volta e sem a borda do próprio barco na frente
 function roda(o){const a=CENAS.kit.olhar();for(const[R,f]of[[5.4,2],[4.2,1.3]]){let v=1e9;for(let i=0;i<22;i++){const k=(i%2?1:-1)*(i>>1)*.1+rd(-.05,.05),az=a+k,[x,z]=junto(az,R+1.7+rd(1.6)),n=Math.abs(k)*7+dist(x,z)*.6+(visto(x,z)&&visto(x-Math.sin(az)*2.5,z-Math.cos(az)*2.5)?0:12);if(n<v&&[0,1,2,3,4,5,6].every(q=>agua(x-OFF.x+(q<6?Math.sin(q*1.05)*R:0),z-OFF.z+(q<6?Math.cos(q*1.05)*R:0),f))){v=n;o.az=az;o.x=x;o.z=z}}if(v<1e9){o.R0=R;o.d=dist(o.x,o.z);return true}}o.nao=1;return false}
 // para que lado: dentro da vista, fora da proa, onde a água fica mais perto dos olhos, e não em cima do cardume nem do outro lado do barco
 const posto=o=>{const a=CENAS.kit.olhar();let m=a,v=1e9;for(const k of[.55,-.55,.75,-.75,.3,-.3,0,1.2,-1.2]){const p=claro(a+k,3.2),g=Math.abs(gira(a+k-rumo(o.x,o.z))),n=dist(...p)+(cabe(...p)?0:99)+(visto(...p)?0:14)+Math.abs(k)+(g<.4?2:0)+Math.max(0,g-.9)*7;if(n<v){v=n;m=a+k}}return m};
 // o fraco aparece rio acima da corrente, para passar devagar diante do barco
 function surge(o){const p=claro(o.as=posto(o),3.2),v=Math.hypot(V.cx,V.cz),k=v>.01?.09/v:0;o.vx=k?V.cx*k:.09;o.vz=V.cz*k;let x=p[0],z=p[1];for(const T of[52,40,28,14,0]){x=p[0]-o.vx*T;z=p[1]-o.vz*T;if(cabe(x,z)&&BICHOS.doCasco(x,z)>3)break}
  const h=rumo(x,z)+PI/2;o.s=bicho(o,PIN,{x,z,rumo:h,fundo:.5,escala:1.2});if(!o.s){o.nao=1;return}o.s.so=1;o.s.faz('fraco',{em:o,h})}
 // onde o que está bem aparece da próxima vez: em volta do barco, mais perto se a pessoa estiver quieta
 const lugarBem=o=>n=>{let r=[o.s.E[X],o.s.E[Z]],v=60;for(let k=0;k<8;k++){const az=o.as+rd(-.5,.5)*(1+k*.1),p=claro(az,n?mi(6.5,2.4,CENAS.quieto)+rd(0,1.4):3),w=dist(...p)*.7+(cabe(...p)?0:99)+(livre(az,p)?0:20)+rd(0,2);if(w<v){v=w;r=p}}return r};
 function bem(o,dt,i,u,mexe){const b=o.s,d=BICHOS.doCasco(b.E[X],b.E[Z]);if(o.foi)return;if(b.nome!='esperto'&&i>2)b.faz('esperto',{em:o});
  // chamado de longe, e ele vai atrás dos outros. Assustado, vai antes
  o.medo=cl(o.medo+(mexe&&d<(motor()?16:7)?dt:-dt*.3),0,9);if(o.medo>1.4){o.foi=1;o.quebrou=1;b.faz('viaja',{rumo:rumo(b.E[X],b.E[Z])+o.l*.5,vel:4.6,t:14});return}
  if(i==3&&u>.66&&!o.cham){o.cham=1;const x=o.x+Math.sin(o.h)*60,z=o.z+Math.cos(o.h)*60;chamaDe(x,z);depois(3.4,()=>vivo(b)&&chamaDe(b.E[X],b.E[Z]));depois(5.6,()=>{if(vivo(b)&&!o.foi){o.foi=1;b.faz('viaja',{rumo:o.h,t:18});if(!o.av1)VIDA.ganha(4)}})}}
 function fraco(o,dt,i,mexe){const b=o.s,d=BICHOS.doCasco(b.E[X],b.E[Z]);if(o.eq&&o.eq.pe)return;
  // ninguém atropela: a corrente contorna o casco
  if(d<2.8&&!(o.foge>0)){const a=rumo(b.E[X],b.E[Z]),v=Math.sin(a)*o.vx+Math.cos(a)*o.vz,k=(2.8-d)*.12-Math.min(0,v);b.c.px+=Math.sin(a)*k*dt;b.c.pz+=Math.cos(a)*k*dt}
  // barco em cima: a água da proa o empurra para o lado, e ele nunca entra no casco
  if(d<1.3){const a=rumo(b.E[X],b.E[Z]),k=Math.min(4,(1.3-d)*7)*dt;b.c.px+=Math.sin(a)*k;b.c.pz+=Math.cos(a)*k}
  // terra perto: para na beirada
  if(!cabe(b.c.px+o.vx*9,b.c.pz+o.vz*9)){o.vx*=1-dt;o.vz*=1-dt}
  o.medo=cl(o.medo+(o.foge>0?0:mexe&&d<(motor()?14:4.5)||d<1.4?dt:-dt*.3),0,9);if(o.medo>1.1){o.medo=0;o.foge=2.6;o.forca=Math.max(0,o.forca-.34);ouve(b.E[X],b.E[Z],d=>SND.mergulho(vol(d,14)*.5))}
  if((o.zu=(o.zu===undefined?9:o.zu)-dt)<0){o.zu=rd(17,30);chamaDe(b.E[X],b.E[Z],1)}}

 // ---------- A volta ----------
 // Semanas depois, na mesma época, o grupo solto passa pelo barco. Só para quem avisou, e uma vez
 const VOLTA={id:'pinguins-de-volta',n:'O grupo de volta ao mar',tam:'p',s:[10,16,18,8,8],onde:[7,0],pesca:{k:1}};
 const daVolta={ini(o){chama(o,PIN)},f:[o=>{const v=CENAS.kit.olhar();o.az=posto({x:OFF.x-Math.sin(v)*9,z:OFF.z-Math.cos(v)*9});[o.x,o.z]=junto(o.az,4);if(!cabe(o.x,o.z)){o.nao=1;return}o.l=rd()<.5?1:-1;let h=0,ok=0;for(let k=0;k<14&&!ok;k++){h=o.az+o.l*PI/2+rd(-.3,.3);o.l*=-1;ok=[-34,-24,-14,14,28].every(u=>cabe(o.x+Math.sin(h)*u,o.z+Math.cos(h)*u))}if(!ok){o.nao=1;return}o.h=h;o.bo=[];
    for(let i=0;i<7;i++){const s=-34-i*1.5,w=(i%3-1)*1.5,p=bicho(o,PIN,{x:o.x+Math.sin(h)*s+Math.cos(h)*w,z:o.z+Math.cos(h)*s-Math.sin(h)*w,rumo:h,fundo:.9,escala:rd(1.05,1.23)});if(p){p.i=i;p.so=i>0;p.faz('viaja',{rumo:h,vel:3.2,t:24,pula:.55});o.bo.push(p)}}depois(1,()=>chamaDe(o.x-Math.sin(h)*34,o.z-Math.cos(h)*34))},null,null,null,null],
  // param todos perto do barco, como na primeira manhã, um zurra, e mergulham juntos
  p(o,dt,i){if(!o.bo)return;deriva(dt);o.x+=V.vx*dt;o.z+=V.vz*dt;const S_=Math.sin(o.h),C_=Math.cos(o.h);for(const b of o.bo)if(vivo(b)&&!b.parou&&b.modo=='nado'&&(b.E[X]-o.x)*S_+(b.E[Z]-o.z)*C_>(3-b.i)*.8-.8){b.parou=1;b.faz('pousa',{t:30,olha:1});if(!o.pa)o.pa=o.t}
   if(!o.pa)return;const t=o.t-o.pa,l=o.bo[3];if(t>4.5&&!o.z1){o.z1=1;if(vivo(l))chamaDe(l.E[X],l.E[Z])}
   if(t>12.5&&!o.z2){o.z2=1;for(const b of o.bo)if(vivo(b)){b.parou=1;depois(rd(.25),()=>vivo(b)&&b.faz('viaja',{rumo:o.h+rd(-.12,.12),vel:3.6,t:18,pula:.6}))}}},
  rompe(o,q){if(o.b.includes(q.b)){gotas(q.x,q.z,5,1.7);SIN.anel(q.x,q.z,.6,1.2,.9)}},cai(o,q){if(o.b.includes(q.b)&&q.parte!='cauda'){gotas(q.x,q.z,6,1.9);SIN.espuma(q.x,q.z,rd(.2,.35),1.3,.85)}}};
 let montou=0;const volta=()=>{if(!FP.ok||!CENAS.diretor)return null;if(!montou){montou=1;cena(VOLTA.id,daVolta)}const o=CENAS.encontro(VOLTA,{});return o};

 // ---------- A notícia ----------
 const conserta=p=>p&&typeof p=='object'&&!Array.isArray(p)&&isFinite(p.t)&&p.t!==null?{t:+p.t,b:p.b?1:0}:null;
 let sobra=[],indo=[],acc=0,vem=null;
 function passo(dt){if(G.st=='menu'||!FP.ok)return;if(indo.length){for(const q of indo)if(!q.c.fora&&COISAS.lista.includes(q.c)){espuma(q,dt);vaiEmbora(q,dt)}else q.c.fora=1;indo=indo.filter(q=>!q.c.fora)}
  if((acc+=dt)<.5)return;const h=acc;acc=0;
  for(const q of sobra){q.t+=h;const b=q.b,E=b.E,a=Math.abs(gira(rumo(E[X],E[Z])-CENAS.kit.olhar())),d=dist(E[X],E[Z]);if(d>45||a>1.3&&q.t>6||q.t>200)b.tira();if(b.fim||!BICHOS.lista.includes(b))q.f=1}if(sobra.length)sobra=sobra.filter(q=>!q.f);
  if(vem){if(!CENAS.ativas.includes(vem)){if(vem.i>1&&!vem.nao)S.pin=null;else if(S.pin)S.pin.t=CLIMA.agora+2;vem=null;save()}return}
  const n=S.pin;if(!n||G.prova||G.remoto||!(CLIMA.agora>=n.t))return;const c=CENAS.contexto();if(c.ocupado||c.briga||CENAS.visita||CENAS.ativas.length||ENCONTROS.A.f>0)return;
  if(!n.b){if(!['idle','sink'].includes(G.st)||BORDO.ritual||c.cabe&&!c.cabe('p'))return;S.pin=null;BORDO.recado(1);save();return}
  if(FB().porte<4&&volta1(c.mes)&&c.hora>6&&c.hora<17.5&&c.vento<10&&c.chuva<.5&&c.neblina<.6&&(c.env==7||!c.env&&boca())&&(!c.cabe||c.cabe('m')))vem=volta()}
 return{passo,conserta,volta,sina,boca,zurro,get sobra(){return sobra},get vem(){return vem},get indo(){return indo}}})();
