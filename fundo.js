// Grandes encontros do fundo: cachalotes, lulas, tubarões e quem vem à luz do barco (GRANDES, veja grandes.js). O estudo com as fontes está em docs/bichos-grandes.md.
// Cada cena diz no começo de onde vieram os números. O que não tem fonte é ajuste do jogo.
(()=>{
 const PI=Math.PI,K=CENAS.kit,_=BICHOS._,F=_.fer,CENA=_.CENA,{X,Y,Z,H,P,R}=_.ind,AB=31,{DT,avisa:avisaB}=F,{rd,cl,gira,leva}=GRANDES;
 const CACHA='physeter-macrocephalus',ORCA='orcinus-orca',LULA='mesonychoteuthis-hamiltoni',LUGA='architeuthis-dux',BRANCO='carcharodon-carcharias';
 const larga=b=>{F.solta(b);F.nadando(b)},bem=b=>b&&!b.fim;
 // o que está parado na água vai com ela: só importa quando o barco também está solto
 const boia=(o,dt)=>{if(!NAV.solto)return;const c=NAV.corrente();o.x+=c[0]*dt;o.z+=c[1]*dt};
 // mexe: a pessoa usa o remo ou o acelerador. Bote solto que escorrega na ondulação não conta, senão ninguém ficaria quieto fora da baía. barulho: motor ligado ou remada forte
 const mexe=()=>!FB().remo?LEME.movel&&Math.abs(LEME.L.gas)>.08:NAV.remo&&NAV.remos.some(r=>r.act>.3),barulho=()=>!FB().remo?LEME.liga>.25:mexe()&&NAV.vel>1.1;
 // Todas as cenas daqui passam por esta porta, que cuida do que é igual nelas:
 //  o sol: um dia do jogo dura 330 s, e uma cena de 3 minutos começaria à tarde e acabaria de madrugada. Enquanto ela corre ele anda a um quinto (ajuste do jogo). Quem já mandou no sol (boletim.js) continua mandando
 //  o barco que muda de lugar de uma vez (rebocado, porque encheu) ou troca de casco em cima de um bicho: a cena se despede e eles afundam
 //  o.ca: 0 a 1, há quanto tempo a pessoa está quieta
 //  rente: a cena acontece colada ao barco, à noite. Barril e caixote novos esperam ela acabar, para não tapar o bicho
 //  o silêncio (SND.cala) e o sol voltam ao normal no fim, seja qual for o jeito de acabar
 const nova=(d,q)=>{const{ini,p,fim}=q;q.ini=o=>{o.bt=S.boat;if(!((G.lento||1)<.5)){o.l0=G.lento||1;G.lento=o.le=.2}ini(o)};
  q.p=(o,dt,i,u)=>{const m=o.ox!==undefined&&Math.hypot(OFF.x-o.ox,OFF.z-o.oz)>5,t=S.boat!=o.bt;o.bt=S.boat;if(m||t&&o.b.some(b=>!b.fim&&!b.ar&&BICHOS.doCasco(b.E[X],b.E[Z])<b.L*.5+2)){o.nao=1;return}o.ox=OFF.x;o.oz=OFF.z;if(d.rente&&FLOATS.t<4)FLOATS.t=4;const e=mexe();o.ca=cl((o.ca===undefined?Math.max(CENAS.quieto,e?0:.6):o.ca)+(e?-dt/14:dt/22),0,1);p(o,dt,i,u)};
  q.fim=o=>{if(o.le&&G.lento===o.le)G.lento=o.l0;o.le=0;SND.cala=0;fim&&fim(o)};GRANDES.nova(d,q)};
 // baleia e orca são sólidas: casco que encosta nelas é empurrado para fora, com uma força que cresce com o quanto entrou. Barco pesado (3 e 4) empurra a baleia
 let toque=-9;const aparta=(b,dt)=>{const k=B3[S.boat],x0=b.E[X]-OFF.x,z0=b.E[Z]-OFF.z;if(!bem(b)||b.T<.1||Math.hypot(x0,z0)>b.L*.6+Math.max(k.zf,-k.za)+1)return 0;const h=FP.st.yaw,C=Math.cos(h),n=Math.sin(h),B=FP.barco;let m=0,mu=0,mv=0,mx=0,mz=0;
  for(let j=0;j<7;j++){const i=j*3;if(b.nx[i+1]+b.rn[j]<-k.s0-.1)continue;const dx=b.nx[i]-OFF.x,dz=b.nx[i+2]-OFF.z,u=dx*C-dz*n,v=dx*n+dz*C,a=cl(u,-k.b,k.b),c=cl(v,k.za,k.zf),d=Math.hypot(u-a,v-c),e=b.wn[j]-d;if(e>m){m=e;mu=d>.01?(u-a)/d:Math.sign(u)||1;mv=d>.01?(v-c)/d:0;mx=a;mz=c}}
  if(m>.2&&Math.abs(G.t-toque)>3){toque=G.t;SND.oco(.6,mu);SND.creak();K.treme('x')}
  if(m>.02){const q=Math.min(1,m/.6),fx=-(mu*C+mv*n),fz=-(-mu*n+mv*C);if(FB().porte<4){const f=B.m*8*q*(FB().porte>2?.3:1),w=FP.casco([mx,0,mz]);B.forca(w[0],w[1]-B.y,w[2],fx*f,0,fz*f)}if(FB().porte>1){const g=(FB().porte>2?1.6:.5)*q*dt;b.E[X]-=fx*g;b.E[Z]-=fz*g;if(b.modo=='pose'){b.c.px-=fx*g;b.c.pz-=fz*g}}}return m};

 // no navio a borda esconde o que está colado ao casco, mesmo de quem vai até ela: lá tudo passa uns metros mais longe
 const borda=()=>FB().porte>3?9:0;

 // ---------- Movimentos ----------
 // vai até um lugar pela superfície e fica ali. em() devolve [x,z,rumo] a cada passo. b.bate: uma palmada de cauda; b.abana: cauda de um lado para o outro; b.ergue: cabeça para fora
 CENA.posto=function*(b,o){const{E,c,L,e}=b;larga(b);let t=0,s=rd(.5,4);while(t<(o.max||30)){t+=DT;const q=o.em(),x=q[0]-E[X],z=q[1]-E[Z],d=Math.hypot(x,z);if(d<L*.3)break;c.rumo=Math.atan2(x,z);c.vel=Math.min(o.vel||e.v*1.4,.5+d*.4);c.y=F.eixoTopo(b)*.4;if((s-=DT)<0){s=rd(7,11);b.quer=1}yield}
  F.naPose(b,3);b.preso=1;c.k=.45;c.incl=.7;c.onda=1;b.frq=.2;b.forca=.05;s=rd(1,7);let bt=0,ar=0;
  while(1){const q=o.em();c.px=q[0];c.pz=q[1];c.h=q[2];ar+=((b.ergue?1:0)-ar)*DT*.9;c.p=.03+ar*.3;c.dy=F.eixoTopo(b)*(1.35+ar*2);if((s-=DT)<0){s=rd(9,15);b.quer=1}
   if(b.bate){bt+=DT;const sb=b.bate>1?2.8:1.2;if(bt<sb){c.kd=2.2;b.dob=[0,-.05,-.42,-.95];b.leq=-.35}else{c.kd=5;b.dob=[0,0,.16,.5];b.leq=.3;if(bt>sb+.1&&b.nx[25]<b.ha[8]+.15||bt>sb+.8){b.bate=0;bt=0;F.pancada(b.nx[24],b.nx[26],E[H]+PI/2,L*.17,L*.04,4,.08);avisaB('aoImpacto','impacto',{b,x:b.nx[24],z:b.nx[26],parte:'cauda',forca:.15,energia:4e4,v:4,t:_.T})}}}
   else{c.kd=2.5;b.leq=0;b.dob=[0,0,0,0];b.dol=b.abana?[0,0,.12*Math.sin(b.T*1.9),.5*Math.sin(b.T*1.9-.6)]:[0,0,0,0];b.frq=b.abana?.35:.2}yield}};
 // orca que rodeia um grupo: fica num círculo e, com b.entra=1, corta para dentro até o.perto e desvia. o.costas: rumo do grupo, para nunca passar pela frente dele
 CENA.rodeia=function*(b,o){const{E,c,L,e}=b;larga(b);let l=o.lado||1,ar=rd(1,5),en=0;b.agil=1.4;while(1){const q=o.em,x=E[X]-q.x,z=E[Z]-q.z,d=Math.hypot(x,z)||1,a=Math.atan2(x,z);if(b.entra&&!en)en=.01;
   if(o.costas){const f=gira(a-o.costas());if(Math.abs(f)<1.1&&!en)l=Math.sign(f)||1}
   c.curva=.5;c.vel=(o.vel||e.v*.8)*(en?1.35:1);if(en){en+=DT;c.rumo=a+PI+l*.18;if(d<o.perto()||en>12){en=0;b.entra=0;b.virou=1;o.aoVirar&&o.aoVirar(b)}}else c.rumo=a+l*(PI/2+cl((d-o.r)/o.r*2,-1.1,1.3));
   c.y=-(o.fundo||.75);if((ar-=DT)<0){ar=rd(5,9);const r=c.rumo;yield*CENA.respira(b,{rumo:r,vel:c.vel,depois:0,fundo:1.1});larga(b)}yield}};

 // segue uma lista de pontos do mundo rente à superfície, soprando de vez em quando. pts: [[x,z],...]; em(): desvio [x,z] a somar, para quem vai ao lado de outro
 CENA.trilha=function*(b,o){const{E,c,L,e}=b;larga(b);b.agil=1.3;let s=rd(.5,3);for(const p of o.pts){let t=0;while(t<60){t+=DT;const x=p[0]-E[X],z=p[1]-E[Z],d=Math.hypot(x,z);if(d<L*.6+1)break;c.rumo=Math.atan2(x,z);c.vel=o.vel||e.v;c.curva=.6;c.y=-(o.fundo||0)+F.eixoTopo(b)*.5;if((s-=DT)<0){s=rd(7,11);b.quer=1}yield}}o.fim&&o.fim(b)};
 // passar ao lado do barco vindo de (x,z): três pontos, a s metros do costado
 const aoLado=(x,z,l,s,j=0)=>{const h=Math.atan2(x-OFF.x,z-OFF.z),S=Math.sin(h),C=Math.cos(h),k=s+Math.max(-B3[S0()].za,B3[S0()].zf)*.7+j,u=(a,q)=>[OFF.x+S*a+C*l*q,OFF.z+C*a-S*l*q];return[u(14+j,k*.95),u(-4,k),u(-60,k*1.25)]};
 const S0=()=>S.boat;

 // dorme em pé e vai com a corrente. em() devolve [x,z,rumo]; alto: metros de testa fora da água. b.sopra: um sopro lento. b.acorda: 1 devagar, 2 de susto (deita, bate a cauda e mergulha)
 CENA.empe=function*(b,o){const{E,c,L}=b;larga(b);F.naPose(b,3);b.preso=1;c.k=.7;c.kv=.35;c.p=1.52;c.r=0;c.onda=.8;c.dy=-L*.375+o.alto;b.frq=.12;b.forca=.01;b.fd=[-.35,0,-.25];b.fe=b.fd;{const q=o.em();E[X]=q[0];E[Z]=q[1];E[H]=q[2]+rd(-1,1);E[P]=1.52;E[Y]=c.dy-(o.sobe||0);b.corta=1}const f=rd(6.28);let s=0;
  while(!b.acorda){const q=o.em();c.px=q[0];c.pz=q[1];c.h=q[2];c.dy=-L*.375+o.alto+.22*Math.sin(b.T*.42+f);c.p=1.52+.07*Math.sin(b.T*.31+f);if(b.sopra){b.sopra=0;b.quer=1}yield}
  const g=b.acorda>1;let ru=c.h;
  // ao lado do barco deita no sentido do casco e sai para fora: o corpo tem 14 m e não pode varrer o convés
  {const x=E[X]-OFF.x,z=E[Z]-OFF.z;if(Math.hypot(x,z)<L+B3[S.boat].zf){const h=Math.abs(gira(FP.st.yaw-c.h))<PI/2?FP.st.yaw:FP.st.yaw+PI,l=Math.sign(x*Math.cos(h)-z*Math.sin(h))||1;c.h=h+l*.12;c.px+=Math.cos(h)*l*1.4;c.pz-=Math.sin(h)*l*1.4;ru=h+l*.35}}
  c.k=g?1.15:.45;c.kv=g?1.5:.35;c.p=.04;c.dy=F.eixoTopo(b)*1.3;b.quer=1;b.frq=0;b.forca=g?.3:.06;yield*F.esp(g?2.4:7);
  if(g){c.kd=2.6;b.dob=[0,-.05,-.42,-.95];b.leq=-.35;yield*F.esp(1);c.kd=5;b.dob=[0,0,.16,.5];b.leq=.3;for(let t=0;t<.9&&b.nx[25]>b.ha[8]+.15;t+=DT)yield;F.pancada(b.nx[24],b.nx[26],E[H]+PI/2,L*.22,L*.05,5,.18);avisaB('aoImpacto','impacto',{b,x:b.nx[24],z:b.nx[26],parte:'cauda',forca:.3,energia:9e4,v:5,t:_.T})}
  yield*CENA.respira(b,{rumo:ru,cauda:1,vel:g?3:1.5,fundo:22})};

 // mergulha com a cauda para cima e fica lá embaixo, em volta de o.em() ([x,z]), sem voltar para respirar
 CENA.caca=function*(b,o){const{E,c,e}=b;yield*CENA.respira(b,{rumo:o.rumo,vel:1.8,cauda:1,fundo:28});larga(b);while(1){const q=o.em(),x=q[0]-E[X],z=q[1]-E[Z];c.rumo=Math.atan2(x,z)+(Math.hypot(x,z)<14?1.4:0);c.vel=e.v*1.3;c.y=-28;yield}};
 // sobe do fundo, fica de lado à flor da água, sopra devagar e, com o.boca, mastiga com a cabeça meio erguida. depois(): o que faz a seguir
 CENA.olha=function*(b,o){const{E,c,L}=b;larga(b);F.naPose(b,3);b.preso=1;c.k=.42;c.kv=.4;c.incl=.7;c.onda=1;c.px=o.x;c.pz=o.z;c.h=o.rumo;c.p=.35;c.dy=F.eixoTopo(b)*1.3;b.frq=.22;b.forca=.05;for(let t=0;t<4;t+=DT)yield;c.k=.55;b.quer=1;
  for(let t=0;t<o.t;t+=DT){const q=Math.min(1,t/2,(o.t-t)/2);c.p=.05+(o.boca?.2+.05*Math.sin(t*1.3):.16)*q;c.dy=F.eixoTopo(b)*(1.35+q*.9);b.boca=o.boca?Math.max(0,Math.sin(t*1.5))*.22*q:0;c.px+=Math.sin(o.rumo)*.35*DT;c.pz+=Math.cos(o.rumo)*.35*DT;if(t>o.t*.5&&!o.s2){o.s2=1;b.quer=1}yield}b.boca=0;larga(b);o.depois?o.depois():yield*F.esp(2)};

 // lula abraçada a alguma coisa: os braços ficam em o.em() ([x,y,z] do mundo) e o manto pende para baixo; perto de cima ela deita, com a ponta do manto para longe do barco. b.larga=1 abre os braços e desce em jatos
 CENA.abraca=function*(b,o){const{E,c,L}=b,q0=o.em();larga(b);E[P]=-1.3;F.naPose(b,6);b.preso=1;b.mudo=1;c.k=1.1;c.kv=.8;c.onda=0;c.incl=0;E[X]=c.px=q0[0]+rd(-2,2);E[Z]=c.pz=q0[2]+rd(-2,2);E[Y]=c.dy=q0[1]-8;b.corta=1;E[AB]=.95;b.frq=.12;b.forca=.02;const f=rd(6.28);let q=q0,tn=0;
  while(!b.larga){q=o.em()||q;const y=q[1],t=b.T,r=cl((-y-1.2)/7,0,1),a=Math.atan2(q[0]-OFF.x,q[2]-OFF.z);c.k=t<4?.8:3.4;tn+=(cl((y+1.5)/1.1,0,1)-tn)*DT*.9;c.onda=tn;c.kv=.8+2.6*tn;c.px=q[0]+Math.sin(a)*tn*.35;c.pz=q[2]+Math.cos(a)*tn*.35;c.dy=(y+.1)*(1-tn)-.04*tn;c.h=a+.35*Math.sin(t*.17+f);c.p=(-.2-1.1*r)*(1-tn)+.055*tn+.05*Math.sin(t*.5+f);c.r=.12*Math.sin(t*.31);E[AB]+=((t<4?.95:.24+.2*tn+.12*Math.sin(t*.8+f))-E[AB])*DT*1.3;
   // os braços se enrolam no peixe e o corpo respira: o manto enche e esvazia devagar
   b.dob=[0,0,.16+.1*Math.sin(t*.6),.42+.16*Math.sin(t*.6-.8)];b.dol=[0,0,.12*Math.sin(t*.43),.3*Math.sin(t*.43-.7)];const w=.35+.3*Math.sin(t*1.1);b.fd=[w,-w*.5,0];b.fe=b.fd;yield}
  larga(b);c.curva=1.4;for(let t=0;t<40;t+=DT){const g=(t*.45)%1<.25;c.ac=g?4:.6;c.vel=g?2.4:.7;c.y=-24;c.pit=-.9;E[AB]+=((g?.04:.5)-E[AB])*DT*2.2;const w=Math.sin(t*3)*.5;b.fd=[w,-w*.6,0];b.fe=b.fd;yield}};

 // lula que vai atrás de um ponto claro na água, com a cabeça em cima dele. em() devolve [x,z,fundo,rumo de descanso,velocidade] (sem ela, 1,5 m/s em média: barco em marcha lenta cheia a deixa para trás); nada aos jatos, com o manto na frente, e sai de lado sem virar o corpo todo
 CENA.lume=function*(b,o){const{E,c,L}=b;larga(b);F.naPose(b,4);b.preso=1;c.k=5;c.kv=24;c.onda=1;c.incl=0;b.frq=.45;b.forca=.02;const f=rd(6.28),cab=L*.3;let hr=E[H],x=E[X]+Math.sin(hr)*cab,z=E[Z]+Math.cos(hr)*cab,vx=0,vz=0,y=E[Y];while(1){const q=o.em(),dx=q[0]-x,dz=q[1]-z,d=Math.hypot(dx,dz)||1,g=(b.T*.42+f)%1,j=g<.26,v=cl(d*.5,0,q[4]||1.6)*(j?1.45:.72),k=DT*(j?2.4:1);
   vx+=(dx/d*v-vx)*k;vz+=(dz/d*v-vz)*k;x+=vx*DT;z+=vz*DT;const h=d>2.6||q[3]===undefined?Math.atan2(dx,dz):q[3];hr+=cl(gira(h+.16*Math.sin(b.T*.5+f)-hr),-1,1)*DT*1.1;y+=(-q[2]-y)*DT*1.3;
   c.h=hr;c.px=x-Math.sin(hr)*cab;c.pz=z-Math.cos(hr)*cab;c.dy=y+.05*Math.sin(b.T*.7+f);c.p=cl((-q[2]-y)*.25,-.5,.4);c.r=.14*Math.sin(b.T*.37+f);b.cx=x;b.cz=z;E[AB]+=((j&&d>1.5?.03:d<1.6?.3+.12*Math.sin(b.T*.6):.2)-E[AB])*DT*2.2;
   b.dob=[0,0,-.05+.03*Math.sin(b.T*.8),-.12+.08*Math.sin(b.T*.8-.9)];b.dol=[0,0,.16*Math.sin(b.T*.5+f),.4*Math.sin(b.T*.5+f-.8)];const w=Math.sin(b.T*4.6)*.55;b.fd=[w,-w*.6,0];b.fe=b.fd;yield}};

 // tubarão que dá voltas no barco com a barbatana de fora. b.raio: metros até o costado; b.ld: lado da volta; b.anda: velocidade; b.fun: fundo. A cena muda esses números quando quer
 CENA.volteia=function*(b){const{E,c}=b,D=BICHOS.doCasco;larga(b);c.curva=.6;let n=0;for(;;){if(n--<=0){n=8;const x=E[X],z=E[Z],d=D(x,z),g=Math.atan2(D(x+1,z)-D(x-1,z),D(x,z+1)-D(x,z-1));c.rumo=g+b.ld*(PI/2+cl((d-b.raio)/b.raio*1.7,-1,1.35));c.y=F.alt(x,z)*.85-b.fun}c.vel=b.anda;yield}};
 // vem devagar pelo lado l, toca o casco com o focinho, vira rente ao costado e passa a cauda. z: metros para a proa. aoBater(b,v)
 CENA.encosta=function*(b,o){const{E,c}=b,l=o.lado,k=B3[S.boat],D=BICHOS.doCasco;larga(b);b.preso=1;c.curva=.4;let t=0,d=9;
  while(t<16){t+=DT;const h=FP.st.yaw,C=Math.cos(h),n=Math.sin(h);d=D(b.nx[0],b.nx[2]);c.rumo=Math.atan2(OFF.x+C*l*k.b*.3+n*o.z-E[X],OFF.z-n*l*k.b*.3+C*o.z-E[Z]);c.vel=d<3?1.15:1.9;c.ac=1.4;c.y=-(d<5?.5:.62);if(d<.16)break;yield}
  const v=b.U;o.aoBater&&o.aoBater(b,v);const h=FP.st.yaw,f=Math.cos(E[H]-h)<0?PI:0,s=f?-l:l;b.agil=2.6;c.curva=.13;c.vel=.45;c.ac=7;c.kr=2;c.rol=s*.35;
  for(t=0;t<1.7;t+=DT){c.rumo=FP.st.yaw+f+s*.22;yield}c.rol=0;c.curva=.4;c.vel=1.7;c.ac=1;for(t=0;t<3;t+=DT){c.rumo=FP.st.yaw+f+s*(.3+t*.25);c.y=-.9;yield}b.agil=1;b.preso=0};
 // chega por baixo, sobe devagar de pé e deixa a cabeça de fora ao lado do barco, sem barulho. o.x,o.z: onde (vai junto com o bote que escorrega, e abre se ele chegar perto demais); o.h: para onde vira a barriga; o.alto: metros de focinho fora
 CENA.espreita=function*(b,o){const{E,c,L}=b;let rx=o.x-OFF.x,rz=o.z-OFF.z;const vai=()=>{if(BICHOS.doCasco(OFF.x+rx,OFF.z+rz)<1.9){const a=Math.atan2(rx,rz);rx+=Math.sin(a)*DT*1.5;rz+=Math.cos(a)*DT*1.5}};larga(b);c.curva=.5;let t=0;while(t<14){t+=DT;vai();const x=OFF.x+rx-E[X],z=OFF.z+rz-E[Z],d=Math.hypot(x,z);if(d<L*.55)break;c.rumo=Math.atan2(x,z);c.vel=cl(d*.4,.9,2.2);c.y=-cl(L*.5-d*.05,1.3,2.6);yield}
  F.naPose(b,3);b.preso=1;c.k=.75;c.kv=.8;c.incl=0;c.onda=.7;c.p=1.18;c.dy=o.alto-L*.375*Math.sin(1.18);c.h=o.h;b.forca=.05;b.frq=.35;b.fd=[-.35,0,-.15];b.fe=b.fd;const T1=o.t||8;for(t=0;t<T1;t+=DT){vai();c.px=OFF.x+rx;c.pz=OFF.z+rz;c.h=o.h+(o.gira||0)*cl((t-2.5)/3.5,0,1);b.boca=t>3&&t<7?.16+.08*Math.sin(t*1.8):0;yield}
  b.boca=0;c.dy=-L*.95;c.kv=.7;yield*F.esp(3);larga(b);c.pit=-.3;c.y=-1.6;yield*F.esp(1);c.pit=null};

 // tubarão-baleia comendo de pé: chega por baixo, para com a boca na superfície e engole aos goles. em() devolve [x,z,rumo]; aoGole(b) a cada boca que fecha; de meio em meio minuto some por uns segundos no mesmo lugar; dura o.t segundos ou até b.larga
 CENA.goles=function*(b,o){const{E,c,L}=b;larga(b);c.curva=.55;let t=0;while(t<26&&!b.larga){t+=DT;const q=o.em(),x=q[0]-E[X],z=q[1]-E[Z],d=Math.hypot(x,z);if(d<L*.5)break;c.rumo=Math.atan2(x,z);c.vel=cl(d*.3,.9,1.7);c.y=-cl(1.6+d*.12,1.8,3.6);yield}
  F.naPose(b,1);b.preso=1;c.k=.35;c.kv=3;c.incl=0;c.onda=1;b.forca=.09;b.frq=.24;b.fd=[-.25,0,-.2];b.fe=b.fd;const T1=o.t||30,nz=L*.125*Math.sin(.92);let g=0;
  for(t=0;t<T1&&!b.larga;t+=DT){const q=o.em(),f=t%36,vai=f>29,w=t<3||vai||t>36&&f<3?0:Math.max(0,Math.sin((t-3)*o.pr));c.kv=vai||t>36&&f<3?.5:3;c.px=q[0];c.pz=q[1];c.k=cl(t*.12,.35,.55);c.h=q[2]+.6*Math.sin(t*.2);c.p=.92+.05*Math.sin(t*.4);c.dy=.62-nz-.15*w-(vai?3:0);b.boca=.8*w;if(w>.5)g=1;else if(g&&w<.12){g=0;o.aoGole&&o.aoGole(b)}yield}
  // afunda de costas, sem pressa, abrindo distância do casco, e só depois nada para fora
  b.boca=0;const fo=Math.atan2(E[X]-OFF.x,E[Z]-OFF.z);c.px+=Math.sin(fo)*5;c.pz+=Math.cos(fo)*5;c.k=.45;c.dy=-L*.5;c.kv=.35;yield*F.esp(4.5);larga(b);c.rumo=E[H]+cl(gira(fo-E[H]),-1.2,1.2);c.y=-5.5;c.pit=-.35;c.vel=1.3;yield*F.esp(2);c.pit=null;c.rumo=fo;yield*F.esp(30)};
 // manta dando cambalhotas para trás embaixo da luz: no alto de cada volta a barriga branca fica para cima. em() devolve [x,z,metros de água em cima]; r: raio da volta; n: voltas seguidas; aoVirar(b) no alto
 CENA.cambalhota=function*(b,o){const{E,c}=b,r=o.r||1.25;larga(b);b.preso=1;while(1){let t=0;c.curva=.5;c.R=2.2;
   while(t<30){t+=DT;const q=o.em(),x=q[0]-E[X],z=q[1]-E[Z],d=Math.hypot(x,z);F.bateAsas(b,.38,.5,.46);if(d<.7&&!b.larga)break;c.rumo=b.larga?b.larga:Math.atan2(x,z);c.vel=1.6;c.y=-(b.larga?3:2*r+q[2]);yield}
   if(b.larga)continue;const n=o.n||3,P0=E[P];let pa=0;c.R=r;c.ac=2;c.vel=1.5;for(t=0;t<n*8&&E[P]-P0<n*2*PI-.35;t+=DT){c.pit=E[P]+1.3;c.rumo=E[H];F.bateAsas(b,.15,.5,.4);b.fd=[b.fd[0]+.22,0,0];b.fe=b.fd;const a=(E[P]-P0)%(2*PI);if(pa<PI&&a>=PI)o.aoVirar&&o.aoVirar(b);pa=a;yield}
   // volta a contar o ângulo do zero, sem mexer no corpo
   const k=Math.round(E[P]/(2*PI))*2*PI;E[P]-=k;for(let i=0;i<b.hp.length;i++)b.hp[i]-=k;b.corta=1;c.pit=null;c.ac=null;const h=E[H]+rd(.5,1.1)*(rd()<.5?-1:1),T1=rd(3,6);for(t=0;t<T1&&!b.larga;t+=DT){F.bateAsas(b,.38,.5,.46);c.R=2.2;c.rumo=h;c.vel=1.7;c.y=-2.6;yield}}};

 // ---------- Estalos do cachalote ----------
 // Batidas secas que chegam pela madeira do casco, uma por animal que ainda fala (o.fala de 0 a 5). Com o hidrofone na água quem fala é ele (hidrofone.js); b.mudo cala
 function estala(o,dt,n,v=1){o.est=o.est||[];for(let i=0;i<n;i++){const q=o.est[i]=o.est[i]===undefined?rd(.7):o.est[i]-dt;if(q<0){o.est[i]=rd(.55,.8);if(!HIDRO.on){HIDRO._.clique(.1*v);SND.oco(.1*v,rd(-1,1));LEGENDA.diz('estalos no casco',undefined,undefined,20)}}}}

 // ---------- 1. A roda dos cachalotes ----------
 // Brasil (5 e 6): 16/12/2012, 19h55, 4 orcas contra 12 cachalotes com filhote; lado a lado, cabeças e caudas para fora, orcas por trás e pelos lados; depois de 14 minutos de observação elas se afastaram, sem ferimento visto (lajamjournal.org 1479).
 // Califórnia (12): a roda, cabeças juntas e caudas para fora (outubro de 1997; lá acabou mal, aqui o final é o do Brasil). Bremer (17): 19/3/2024, nuvem escura de fezes espalhada pelas caudas e as orcas foram embora; ninguém sabe se foi por isso.
 // Os estalos que param são dedução. Tempos, distâncias e o que o motor faz são ajuste do jogo.
 nova({id:'roda-dos-cachalotes',n:'A roda dos cachalotes',tam:'g',s:[16,32,62,30,44],onde:[5,6,12,17],mes:{5:[11,12,1,2,3],6:[11,12,1,2,3],12:[9,10,11],17:[2,3,4]},hora:16,h:2,arte:'sb physeter-macrocephalus',quando:c=>c.hora>5.8&&c.hora<16.8&&c.vento<9&&c.mar<(FB().porte?2.4:1)&&c.neblina<.4,pesca:{k:[.9,.3,.1,.4,1.5]}},{
  ini(o){K.chama(o,CACHA);K.chama(o,ORCA);o.fila=S.env<7;o.medo=0;o.tc=2;o.r=0;o.nk=0},
  f:[o=>{if(!K.frente(o,26+(FB().porte>3?14:FB().porte>2?3:0),30+(FB().porte>3?14:FB().porte>2?3:0),.5,40,24))return;o.g=o.fila?o.az+PI+(rd()<.5?-1:1)*rd(.75,1):rd(6.28);o.w=[];const h=o.az+(rd()<.5?-1:1)*rd(1.2,1.9);
    // espalhados do lado de lá: para se juntar, ninguém precisa passar pelo barco
    for(let i=0;i<5;i++){const a=o.az+(i-2.5)*.95+rd(-.2,.2),r=i?rd(15,24):6,b=K.bicho(o,CACHA,{x:o.x+Math.sin(a)*r,z:o.z+Math.cos(a)*r,rumo:h+rd(-.5,.5),fundo:2.5,escala:i?rd(.74,.82):.36});if(!b){o.nao=1;return}o.w.push(b);b.i=i;b.faz('respira',{rumo:h,depois:rd(1,4)})}o.fala=4},
   // juntam-se e as orcas aparecem do outro lado
   o=>{o.w.forEach((b,i)=>{b.mudo=1;b.faz('posto',{em:()=>o.q.lugar(o,i),vel:i?2.6:2})});const a=o.fila?o.g+PI+.5:o.az+rd(-.4,.4);o.k=[];for(let i=0;i<3;i++){const l=i%2?1:-1,b=K.bicho(o,ORCA,{x:o.x+Math.sin(a)*(46+i*5)+Math.cos(a)*(i-1)*6,z:o.z+Math.cos(a)*(46+i*5)-Math.sin(a)*(i-1)*6,rumo:a+PI,fundo:1.4,escala:[1.02,.84,.8][i]});if(!b)continue;o.k.push(b);b.faz('rodeia',{em:o,r:17.5+i*2,lado:l,vel:2.7,perto:()=>(o.fila?9:15)+o.nk*7,costas:o.fila?()=>o.g:null,aoVirar:b=>o.q.virou(o,b)})}o.tv=5},
   null,
   // a que está mais perto olha antes de ir, se houver água livre para ficar de pé fora do casco
   o=>{if(o.abriu)return;const a=o.sai=K.rumo(o.x,o.z)+rd(-.5,.5);o.k.sort((a,b)=>K.dist(a.E[X],a.E[Z])-K.dist(b.E[X],b.E[Z])).forEach((b,i)=>{b.entra=0;K.depois(i*3.5,()=>{if(bem(b)){if(!i&&BICHOS.doCasco(b.E[X],b.E[Z])>b.L)b.faz('espia',{quanto:.3,t:4});else b.faz('respira',{rumo:a,vel:4})}})})},
   o=>{if(o.abriu)return;o.k.forEach(b=>b.some());o.vai=[]}],
  // onde cada um fica: em fila, ombro com ombro e filhote no meio, ou em roda com as cabeças para dentro
  lugar(o,i){if(!i)return o.fila?[o.x-Math.sin(o.g)*2.5,o.z-Math.cos(o.g)*2.5,o.g]:[o.x,o.z,o.g+1];if(o.fila){const l=(i-2.5)*4.3+(i>2?1:-1)*.5;return[o.x+Math.cos(o.g)*l,o.z-Math.sin(o.g)*l,o.g+(i-2.5)*.05]}const a=o.g+i*PI/2+.35,r=2.6+o.w[i].L*.375;return[o.x+Math.sin(a)*r,o.z+Math.cos(a)*r,a+PI]},
  // a orca desviou: a mais próxima responde com a cauda
  virou(o,b){let m=1e9,q=null;for(const w of o.w){if(!w.i||w.nome!='posto')continue;const d=Math.hypot(w.nx[24]-b.E[X],w.nx[26]-b.E[Z]);if(d<m){m=d;q=w}}if(q)q.bate=1},
  p(o,dt,i,u){if(!o.w)return;boia(o,dt);for(const w of o.w)aparta(w,dt);if(o.k)for(const b of o.k)aparta(b,dt);if(!o.fila&&i>1)o.g+=dt*.012;const d=K.dist(o.x,o.z);
   // motor por perto: o grupo se desfaz. Quieto, a roda se fecha
   o.medo=cl(o.medo+(barulho()&&d<85?dt/10:-dt/18),0,1.01);if(o.medo>1&&!o.abriu&&(i==1||i==2)){o.abriu=1;for(const w of o.w){const a=K.rumo(w.E[X],w.E[Z])+rd(-.9,.9);K.depois(w.i*1.7,()=>bem(w)&&w.faz('respira',{rumo:a,cauda:w.i?1:0,vel:2.8,mergulha:.6,fundo:20}))}o.k&&o.k.forEach((b,j)=>K.depois(3+j,()=>bem(b)&&b.faz('respira',{rumo:Math.atan2(o.x-b.E[X],o.z-b.E[Z]),vel:5.5})));K.depois(13,()=>{o.k&&o.k.forEach(b=>b.some());o.w.forEach(w=>w.some());if(o.e.i<4)CENAS.diretor.pula(o.e,4)})}
   // os estalos param um a um, e voltam um a um
   if(i==0)o.fala=u<.35?4:Math.max(0,4-Math.floor((u-.35)*9));else if(i<4)o.fala=0;else o.fala=o.abriu?0:Math.min(4,Math.floor(u*6.5));o.w.forEach(w=>w.mudo=w.i>o.fala||!w.i);estala(o,dt,o.fala,cl(1.6-d/70,.4,1));
   if(o.abriu)return;
   if(i==2){if((o.tv-=dt)<0){o.tv=rd(6,9);const b=o.k[(o.ik=(o.ik||0)+1)%o.k.length];if(bem(b)&&b.nome=='rodeia')b.entra=1}if(o.fila&&(o.te=(o.te||2)-dt)<0){o.te=rd(3,5);const w=o.w[1+Math.floor(rd(4))];w.ergue=1;K.depois(3.4,()=>w.ergue=0)}
    if((o.tc-=dt)<0){o.tc=rd(1.8,3.4);const w=o.w[1+(o.ic=((o.ic||0)+1+Math.floor(rd(2)))%4)];if(!w.bate)w.bate=rd()<.7?2:1}
    // sopros curtos e nervosos
    if((o.ts=(o.ts||0)-dt)<0){o.ts=rd(1.6,3);const w=o.w[Math.floor(rd(5))];if(w.nome=='posto')w.quer=1}
    // a nuvem: começa no meio e as caudas espalham
    if(u>.34){if(!o.nuv){o.nuv=1;for(const w of o.w)if(w.i)w.abana=1}o.nk=Math.min(1,o.nk+dt/16)}}
   if(i==3&&u>.5)for(const w of o.w)w.abana=0;
   if(o.nk){const k=i==4?1-u*u:1,l=i<4?o.fila?-6:0:0;o.r+=((o.fila?17:18)+(i>2?3:0)-o.r)*dt*(o.r<7?.4:.12);K.mancha(o,o.x+Math.sin(o.g)*l,o.z+Math.cos(o.g)*l,o.r,k*Math.min(1,o.nk*2.5)*.95,[.19,.07,.035,.1]);
    // de longe a água só reflete o céu: a nuvem se lê pelas manchas escuras na superfície
    if(i<4&&(o.tn=(o.tn||0)-dt)<0){o.tn=.5;const a=rd(6.28),q=o.r*.85*Math.sqrt(rd());SIN.poe(SIN.SOMBRA,o.x+Math.sin(o.g)*l+Math.sin(a)*q,o.z+Math.cos(o.g)*l+Math.cos(a)*q,{r:rd(1.4,3.4),c:.12,along:rd(.5,.9),giro:rd(6.28),d:rd(20,34),a:.55,vx:Math.sin(a)*.08,vz:Math.cos(a)*.08})}
    // o que sobra junta peixe miúdo e ave
    if(i>2){K.ferve(o.x,o.z,6,(i==3?u*.4:.55*(1-u*.7)),dt,.1);if(i==4&&!o.av)o.av=K.aves(o,6,o.x,o.z,{r:8,alt:8});if(o.av)o.av.merg=.1}}
   // um por um eles sopram, mostram a cauda e descem. Para quem ficou quieto, a mãe e o filhote passam perto antes
   if(i==4&&o.vai){const ord=[3,4,2];ord.forEach((n,j)=>{const w=o.w[n];if(!o.vai[n]&&u>.12+j*.2){o.vai[n]=1;w.abana=0;w.faz('respira',{rumo:K.rumo(o.x,o.z)+rd(-1,1),cauda:1,vel:1.8})}});
    if(!o.vai[1]){o.vai[1]=1;const perto=!S.bl&&o.ca>.55&&o.medo<.2,l=rd()<.5?1:-1;o.w.slice(0,2).forEach((w,j)=>w.faz('trilha',{pts:aoLado(o.x,o.z,l,perto?12:46,j*-3.6+3.6),vel:2}))}}},
  fim(o){for(const w of o.w||[])w.mudo=0}});
 // ---------- 2. Cachalotes dormindo de pé ----------
 // Norte do Chile: seis cachalotes parados na vertical, cabeça na superfície ou logo abaixo; só acordaram quando o barco encostou em um sem querer (St Andrews, 2008). Dormem 7,1% do tempo, mais entre 18 h e meia-noite.
 // Sonecas de 10 a 15 minutos (fonte de segunda mão). Não respiram dormindo: o sopro é de quem está entre uma soneca e outra. A deriva, as distâncias e o quanto de barulho acorda são ajuste do jogo.
 nova({id:'cachalotes-dormindo-de-pe',n:'Cachalotes dormindo de pé',tam:'g',s:[18,42,58,30,42],onde:[5,6,8,9,10,11,12,14,17],hora:17,h:2,arte:'b physeter-macrocephalus',quando:c=>c.hora>15&&c.hora<22&&c.vento<7&&c.mar<(FB().porte?1.8:1)&&c.chuva<.3&&c.prof>18,pesca:{k:[.8,.4,.15,.5,1.2]}},{
  ini(o){K.chama(o,CACHA);o.ru=0;o.sp=6},
  f:[o=>{const s0=FB().porte>2,h0=FP.st.yaw;if(!K.frente(o,30+(FB().porte>3?14:0),34+(FB().porte>3?14:0),.5,16,8))return;
    // barco comprido: vêm no sentido do casco, para passar um de cada lado
    if(s0&&!S.bl){const a=Math.abs(gira(o.az-h0))<PI/2?h0:h0+PI,x=Math.sin(a)*o.d,z=Math.cos(a)*o.d;if(K.agua(x,z,16)){o.az=a;o.x=OFF.x+x;o.z=OFF.z+z}}
    const A=[[0,2.5],[5,-2.8],[-5,-6.5],[11,3.4],[15,-4.4]];o.w=o.q.meia(o);o.v=(o.d+4)/108;o.lg=0;
    // bichos grandes longe: a deriva passa a 46 m, do lado em que houver água o caminho todo
    if(S.bl){for(const l of[1,-1])if(!o.lg&&[-20,0,20,40].every(u=>{const S=Math.sin(o.az),C=Math.cos(o.az);return K.agua(S*u+C*l*50,C*u-S*l*50,16)}))o.lg=l*46;if(!o.lg){o.nao=1;return}}
    o.w5=[];for(let i=0;i<5;i++){const e=i==2?.62:rd(.76,.86),q=o.q.lugar(o,A[i]),b=K.bicho(o,CACHA,{x:q[0],z:q[1],rumo:q[2],fundo:14*e*.375+7,escala:e});if(!b){o.nao=1;return}b.i=i;b.mudo=1;o.w5.push(b);b.faz('empe',{em:()=>o.q.lugar(o,A[i]),alto:[1.7,1.3,.7,1.5,.3][i],sobe:i?6+i*2:2.5})}}],
  // metade do que o casco ocupa de lado a lado, visto da deriva
  meia(o){const b=B3[S.boat],r=o.az-FP.st.yaw;return Math.abs(Math.sin(r))*Math.max(-b.za,b.zf)+Math.abs(Math.cos(r))*b.b+(FB().porte==3?1.2:borda())},
  // u para a frente (de onde vêm), l para o lado, contado do costado. Deitam no sentido da deriva, nunca atravessados
  lugar(o,[u,l]){const S=Math.sin(o.az),C=Math.cos(o.az),g=l+Math.sign(l)*o.w+o.lg;return[o.x+S*u+C*g,o.z+C*u-S*g,o.az+(l>0?.12:-.12)]},
  acorda(o,q){if(o.ac)return;o.ac=1;o.w5.forEach((b,i)=>K.depois(q&&b==q?0:rd(.3,1.6),()=>{if(bem(b)&&b.nome=='empe'&&!b.acorda)b.acorda=2}));K.treme('S');if(o.e.i<3)K.depois(5,()=>{if(o.e.i<3)CENAS.diretor.pula(o.e,3)})},
  p(o,dt,i,u){if(!o.w5)return;boia(o,dt);for(const b of o.w5)aparta(b,dt);const S0=Math.sin(o.az),C=Math.cos(o.az),dx=o.x-OFF.x,dz=o.z-OFF.z,la=dx*C-dz*S0;
   if(!o.ac){o.x-=S0*o.v*dt;o.z-=C*o.v*dt;o.w+=cl(o.q.meia(o)-o.w,-dt*.5,dt*.5);
    // bote solto e parado: o vento não pode jogá-lo em cima delas sem a pessoa ter feito nada
    if(!o.lg&&o.ca>.7){const k=cl(-la*.2,-.25,.25)*dt;o.x+=C*k;o.z-=S0*k}}
   SND.cala=o.ac||i>2?Math.max(0,SND.cala-dt*.5):Math.min(.55,SND.cala+dt*.06);
   // barulho: primeiro uma se mexe e sopra, depois todas
   const d=Math.min(...o.w5.map(b=>K.dist(b.E[X],b.E[Z])));if(barulho()&&d<45)o.ru+=dt/(d<15?5:9);else o.ru=Math.max(0,o.ru-dt/30);if(G.st=='fly'&&!o.voo&&d<18)o.ru+=.3;o.voo=G.st=='fly';
   if(o.ru>.45&&!o.sus){o.sus=1;let m=o.w5[0];for(const b of o.w5)if(K.dist(b.E[X],b.E[Z])<K.dist(m.E[X],m.E[Z]))m=b;m.sopra=1}if(o.ru<.2)o.sus=0;
   if(o.ru>1&&i<4||S.bl&&!o.lg&&d<40)o.q.acorda(o);
   if((o.sp-=dt)<0){o.sp=rd(14,24);const b=o.w5[Math.floor(rd(4))];if(!b.acorda)b.sopra=1}
   // encostou no casco: acordam todas
   if(!o.ac)for(const b of o.w5){if(b.nome!='empe'||b.T<1)continue;const e=BICHOS.doCasco(b.nx[3],b.nx[5])-b.wn[1];if(e<.05){const h=FP.st.yaw,x=b.nx[3]-OFF.x,z=b.nx[5]-OFF.z,l=x*Math.cos(h)-z*Math.sin(h)>0?-1:1,f=2200*Math.sqrt(FB().mf);leva([-l*B3[S.boat].b,.2,cl(x*Math.sin(h)+z*Math.cos(h),-2,2)],Math.cos(h)*l*f,0,-Math.sin(h)*l*f,.7);SND.oco(.7,0);SND.creak();K.treme('x');o.q.acorda(o,b);break}}
   // passou sem encostar: uma acorda sozinha, sopra, mostra a cauda, e os estalos voltam
   if(!o.ac&&i==3&&u>.2&&!o.nat){o.nat=1;VIDA.ganha(6);let m=o.w5[0];for(const b of o.w5)if(K.dist(b.E[X],b.E[Z])>K.dist(m.E[X],m.E[Z]))m=b;m.acorda=1;m.mudo=0;o.um=m}
   if(i>2&&!o.ac)estala(o,dt,i==3?u>.75?1:0:u<.5?2:3,.8);
   if(i==4&&!o.ac)o.w5.forEach((b,j)=>{if(!b.acorda&&u>.15+j*.15){b.acorda=1;b.mudo=0}})},
  // a tentação: a testa passa ao alcance do croque
  alvo(o){if(o.ac||!o.w5||o.i<1)return null;let m=null,q=5.5+B3[S.boat].b;for(const b of o.w5){const d=K.dist(b.nx[0],b.nx[2]);if(b.nome=='empe'&&d<q+F.oCasco().zf*.2&&BICHOS.doCasco(b.nx[0],b.nx[2])<4.2&&b.nx[1]>b.ha[0]-.2){q=d;m=b}}return m?(o.al=m,{x:m.nx[0],z:m.nx[2],y:m.nx[1]+.2,t:!FB().remo?'Encostar o croque':'Encostar o remo'}):null},
  usa(o){if(!bem(o.al))return;SND.toc&&SND.toc(.25,0);o.al.sopra=1;K.depois(.9,()=>o.q.acorda(o,o.al))}});
 // ---------- 3. O motor chama o cachalote ----------
 // Golfo do Alasca: chegaram em até 4 min, a até 50 m do barco, depois do barulho da hélice engatando; toque de 5 a 10 s; o som vai a 5 km, 10 em dia calmo (escholarship.org qt28z8x7tb).
 // Crozet 61% e Kerguelen 41% das linhas atacadas; menos no inverno, e recolher rápido perde menos (fonte na ficha). São números de espinhel; no 14, no 11 e no 6 é suposição do jogo.
 // Só nasce se o motor andou há menos de 4 minutos (LEME.calado): quem pesca fundo com o motor quieto há tempo nunca é visitado. A baleia nunca é fisgada: a linha fica leve.
 const fundo=(o,y)=>{const B=PESCA.B;return B&&!B.fim&&B.p[1]<-y?B:null};
 // peixe fundo emprestado para quem abre a cena pelo atalho
 const FUNDOS=['dissostichus-mawsoni','dissostichus-eleginoides','gadus-morhua','seriola-dumerili','seriola-quinqueradiata'];
 const empresta=(o,kg,y)=>{if(PESCA.B||!G.prova||G.st!='idle')return;const l=ESPECIES.naAgua({env:S.env,fundo:true,modos:['pesca']}).map(q=>q[0]).filter(f=>f.kg&&f.kg[1]>kg),f=FUNDOS.map(i=>l.find(f=>f.id==i)).find(f=>f)||l[0];if(f&&PESCA.prende(f.id,kg,FP.st.yaw+FB().vira+.35,11))o.emp=y};
 const desce=o=>{const B=PESCA.B;if(o.emp&&B){B.p[1]=-Math.min(o.emp,B.fundo-1);B.L=Math.hypot(B.p[0],B.p[1]-2,B.p[2])+.4;o.emp=0}};
 // rangido de porta velha: os estalos se juntam até virar um som só. k de 0 a 1
 function range(o,dt,k,v=1){if((o.ra=(o.ra||0)-dt)<0){o.ra=.62*Math.pow(.05,k)*rd(.85,1.15);if(!HIDRO.on)HIDRO._.clique(.12*v);SND.oco((.06+.05*(1-k))*v,rd(-1,1));if(k>.8&&(o.rc=(o.rc||0)-.03)<0){o.rc=.5;SND.creak()}LEGENDA.diz(k>.6?'rangido de porta velha':'estalos no casco',undefined,undefined,9)}}
 nova({id:'cachalote-ouve-o-motor',n:'O motor chama o cachalote',tam:'m',s:[14,50,6,32,38],onde:[13,16,14,6,11],mes:{13:[4,5,6,7,8,9,10],16:[10,11,12,1,2,3,4],14:[4,5,6,7,8,9],6:[1,2,3,4,5,6,7,8,9,10,11,12],11:[1,2,3,4,5,6,7,8,9,10,11,12]},barco:3,hora:15,linha:.35,arte:'sb '+CACHA,quando:c=>c.briga&&!FB().remo&&!!fundo(0,6)&&PESCA.B.kg>1.5&&LEME.calado<240&&c.mar<3.5,pesca:{k:[1,1,.3,.4,.7]}},{
  ini(o){K.chama(o,CACHA);o.pr=0;empresta(o,16,16)},
  // lado da popa ou da proa em que a linha está: é para lá que se olha
  lado(){const B=PESCA.B;return B?Math.atan2(B.p[0],B.p[2]):FP.look.y+FP.st.yaw},
  // ponto do mundo a d metros do casco, no rumo a. Desvia se ali não houver água
  em(o,a,d){for(const g of[0,.35,-.35,.7,-.7,1.1,-1.1]){const x=Math.sin(a+g)*d,z=Math.cos(a+g)*d;if(K.agua(x,z,14))return[x+OFF.x,z+OFF.z,a+g]}return null},
  f:[o=>{const a=o.q.lado()+(rd()<.5?.38:-.38),q=o.q.em(o,a,S.bl?84:58);if(!q){o.nao=1;return}o.x=q[0];o.z=q[1];o.az=q[2];o.s=rd()<.5?1:-1;o.w=K.bicho(o,CACHA,{x:o.x,z:o.z,rumo:o.az+PI/2*o.s,fundo:3,escala:rd(.95,1.05)});if(!o.w){o.nao=1;return}o.w.mudo=1;o.w.faz('respira',{rumo:o.az+PI/2*o.s,vel:1.2,depois:2})},
   // vem: sopra duas vezes mais perto, mostra a cauda e desce em direção à linha
   o=>{if(o.sai)return;const w=o.w,q=o.q.em(o,o.az-o.s*.12,S.bl?62:34);if(!q)return;o.x=q[0];o.z=q[1];const h=o.az+(PI/2+.3)*o.s;w.faz('posto',{em:()=>[o.x,o.z,h],vel:2.8,max:22})},
   // achou o peixe: o tranco pesado, e a linha fica leve
   o=>{if(o.salvo){o.q.sobe(o);return}if(o.sai)return;const B=fundo(o,0);if(!B){o.q.larga(o);return}o.tk=1.5;B.v[1]-=3.5;B.vai&&B.vai('fundo');K.treme('P');SND.oco(.5,0);SND.creak();LEGENDA.diz('um tranco pesado')},
   o=>{if(o.rob)o.q.sobe(o)},
   null],
  // a linha acabou por outro motivo: ela perde o interesse e desce longe
  larga(o){if(o.sai)return;o.sai=1;o.segura=0;if(bem(o.w)&&o.i<3)o.w.faz('respira',{rumo:o.az,vel:2,cauda:1,fundo:20});if(o.e.i<4)CENAS.diretor.pula(o.e,4)},
  salva(o){if(o.sai)return;o.sai=o.salvo=1;o.segura=0;VIDA.ganha(4);CENAS.diretor.pula(o.e,2)},
  // sobe à vista, de lado. Com o peixe salvo, vem ver de perto quem ganhou dela; senão mastiga e só depois mostra a cauda
  sobe(o){const w=o.w;if(!bem(w))return;const p=o.q.em(o,o.q.lado()+(o.salvo?.25:.1)*o.s,(S.bl?50:o.salvo?15:19)+(FB().porte>3?7:0));if(!p)return;o.x=p[0];o.z=p[1];const h=p[2]+PI/2*o.s,r=w.L*.5;w.E[X]=o.x-Math.sin(h)*r;w.E[Z]=o.z-Math.cos(h)*r;w.E[Y]=-9;w.E[H]=h;
   w.faz('olha',{x:o.x,z:o.z,rumo:h,t:o.salvo?11:13,boca:o.rob,depois:()=>w.faz('respira',{rumo:h-o.s*(o.salvo?.3:.25),vel:1.5,cauda:1,fundo:22})})},
  p(o,dt,i,u){if(!o.w)return;desce(o);aparta(o.w,dt);const B=PESCA.B&&!PESCA.B.fim?PESCA.B:null;if(B)o.B=B;
   // motor ainda quente chama: ela vem mais depressa. Com peixe na linha não se liga o motor (remo.js); depois do roubo, ligar traz ela de volta
   const m=LEME.liga>.25;if(m)o.mt=(o.mt||0)+dt;
   if(i<2&&!o.sai){if(!B){if(o.B||o.t>4){if(/deck|mao/.test(G.st))o.q.salva(o);else o.q.larga(o)}return}
    // peixe já em cima: ela chegou tarde
    const y=-B.p[1];o.al=(o.al||0)+(y<3?dt:-dt*.5);if(o.al<0)o.al=0;if(o.al>1.4&&i==1){o.q.salva(o);return}}
   if(i==0)estala(o,dt,u>.3?1:0,.35+u*.35);
   // quanto mais fundo o peixe e mais recente o motor, mais depressa ela chega: subir a linha rápido ganha a corrida (ajuste do jogo, para caber numa briga de 2 minutos)
   if(i==1&&!o.sai){o.pr=Math.min(1,o.pr+dt/95*(m||LEME.calado<60?1.5:1)*cl(-B.p[1]/12,.5,1.3));o.segura=1;if(o.pr>=1){o.segura=0;CENAS.diretor.pula(o.e,2);return}const k=cl((o.pr-.6)/.38,0,1);range(o,dt,k,.6+o.pr*.4);
    // desce com a cauda para cima, virada para a linha
    if(!o.ds&&o.pr>.55){o.ds=1;o.w.faz('caca',{rumo:Math.atan2(B.p[0]+OFF.x-o.w.E[X],B.p[2]+OFF.z-o.w.E[Z]),em:()=>{const B=PESCA.B||o.B;return[B.p[0]+OFF.x,B.p[2]+OFF.z]}})}
    if(o.pr>.8&&(o.tb=(o.tb||0)-dt)<0){o.tb=rd(.5,1.2);SIN.bolhas(B.p[0]+OFF.x+rd(-1,1),B.p[2]+OFF.z+rd(-1,1),.5,.8);K.treme('t')}}
   if(i==2&&o.tk>0){if(B&&(o.tk-=dt)>0){B.v[1]-=9*dt;B.stam=Math.max(B.stam,.7);if((o.tt=(o.tt||0)-dt)<0){o.tt=.3;K.treme('c');SND.creak()}}else{o.tk=0;if(B){const x=B.p[0]+OFF.x,z=B.p[2]+OFF.z;o.lx=x;o.lz=z;PESCA.rouba();SIN.anel(x,z,2.5,2.2,.8);SIN.bolhas(x,z,1.6,1.4);K.ferve(x,z,1.6,.5,.3)}o.rob=1}}
   if(o.rob&&i==2&&o.lx!==undefined&&rd()<dt*5)SIN.bolhas(o.lx+rd(-1.5,1.5),o.lz+rd(-1.5,1.5),rd(.4,1.1),1);
   if(i==3){if(o.rob&&!o.fm&&u>.3){o.fm=1;VIDA.ganha(6)}
    // os restos na água chamam as aves
    if(o.rob&&u>.15&&!o.av&&o.lx!==undefined){o.av=K.aves(o,5,o.x,o.z,{r:7,alt:7});o.av.merg=.12}}
   // depois: o motor de novo e ela volta. Quieto, os estalos vão embora
   if(i==4){o.mc=cl((o.mc||0)+(m?dt/6:-dt/40),0,1);if(o.mc>=1&&!o.vol&&!o.salvo&&u<.6){o.vol=1;const q=o.q.em(o,K.rumo(o.x,o.z),26);if(q&&bem(o.w)){o.w.E[X]=q[0];o.w.E[Z]=q[1];o.w.E[Y]=-13;o.w.faz('olha',{x:q[0],z:q[1],rumo:q[2]+PI/2,t:9,depois:()=>o.w.faz('respira',{rumo:q[2]+PI/2,vel:1.6,cauda:1,fundo:22})})}}
    if(o.vol)range(o,dt,.25,.8);else estala(o,dt,u<.7?1:0,.6*(1-u))}},
  });
 // ---------- 4. A lula-colossal no peixe ----------
 // Mar de Ross (16), fevereiro de 2007: subiu abraçada a uma merluza-negra e não largou; 495 kg e 4,2 m no museu (Te Papa); quase 2 h para pôr a bordo; sobrou metade do peixe. Era mole e lenta: não houve ataque.
 // 71 de mais de 8.000 peixes (0,9%) tinham marca de ventosa. No 6 é suposição do jogo, com menos chance. Tempos, peso na linha e a hora em que ela larga são ajuste do jogo.
 // nuvem de tinta: manchas escuras que se abrem devagar
 const borrao=(x,z,k,n=12)=>{for(let i=0;i<n;i++){const a=i*2.4+rd(.8),d=k*.5*Math.sqrt(i);SIN.poe(SIN.SOMBRA,x+Math.sin(a)*d,z+Math.cos(a)*d,{r:k*rd(.45,.95),along:rd(.6,1),giro:a,c:.15*k,vx:Math.sin(a)*.08,vz:Math.cos(a)*.08,d:rd(7,13),a:rd(.28,.5)})}};
 // o primeiro peixe fundo que sobe ali no verão vem marcado: rodelas na pele. Só depois disso ela aparece
 const marcado=B=>{if(B.ven)return;B.ven=1;const a=B.acaba;B.acaba=function(m){const r=a.call(this,m);if(m=='pegou'){S.gra.ven=1;setTimeout(()=>PESCA.mostra('ventosa',3.4),900)}return r}};
 nova({id:'lula-colossal-no-peixe',n:'A lula abraçada ao peixe',tam:'g',s:[17,60,60,30,32],onde:[16,6],mes:{16:[12,1,2,3],6:[12,1,2,3]},barco:3,hora:13,linha:.14,h:3,arte:'nb mesonychoteuthis-hamiltoni',quando:c=>{if(S.bl||!c.briga||!fundo(0,7)||PESCA.B.kg<5||c.mar>3.2)return false;if(!S.gra||!S.gra.ven){if(S.gra&&c.env==16)marcado(PESCA.B);return false}return c.env==16||rd()<.3},pesca:{k:[1,.6,.3,.3,.9]}},{
  ini(o){K.chama(o,LULA);empresta(o,16,17)},
  f:[o=>{if(S.bl)o.nao=1},
   // o peso muda de uma vez: ela abraçou
   o=>{const B=o.B&&!o.B.fim&&o.B;if(!B||o.sai){o.q.acaba(o);return}o.l=K.bicho(o,LULA,{x:B.p[0]+OFF.x,z:B.p[2]+OFF.z,rumo:0,fundo:-B.p[1]+8,escala:1.24});if(!o.l){o.q.acaba(o);return}o.pt=o.t;o.pr=1;o.fr=0;o.l.faz('abraca',{em:()=>o.q.em(o)});B.passagua=()=>'longe';K.depois(3.6,()=>{if(o.sai||B.fim)return;SND.oco(.45,0);SND.creak();K.treme('P');LEGENDA.diz('a linha pesa e geme');B.ev.push('tinta')})},
   null,
   o=>{if(o.sai)return;VIDA.ganha(9);o.vista=1;LEGENDA.diz('ventosas estalando',o.l.nx[18],o.l.nx[20])},
   o=>{if(!o.sai)o.q.solta(o,1)}],
  // onde os braços estão: no peixe, ou no que ela levou, descendo
  em(o){const B=o.B;if(B&&!B.fim){o.u0=[B.p[0]+OFF.x,B.p[1]+(o.sobe||0),B.p[2]+OFF.z];return o.u0}if(o.u0)o.u0[1]-=.5*DT;return o.u0},
  // larga o peixe (metade volta no anzol) ou leva tudo
  solta(o,meio){if(o.sai)return;o.sai=1;o.segura=0;const B=o.B,p=o.u0||[OFF.x,0,OFF.z];if(B&&!B.fim){delete B.passagua;PESCA.rouba();PESCA.mostra(meio?'ventosa':'limpo',3.4)}SND.cala=0;
   if(bem(o.l)){const l=o.l;K.depois(meio?.3:2.5,()=>{if(bem(l))l.larga=1});if(p[1]>-7){borrao(p[0],p[2],meio?1.5:1.2,meio?13:9);SIN.bolhas(p[0],p[2],1.2,1);SIN.anel(p[0],p[2],3,2.2,.8);K.ouve(p[0],p[2],d=>SND.agua(K.vol(d,16)))}}
   o.lx=p[0];o.lz=p[2];if(o.e.i<4)CENAS.diretor.pula(o.e,4)},
  acaba(o){o.sai=1;o.segura=0;if(bem(o.l))o.l.larga=1;if(o.e.i<4)CENAS.diretor.pula(o.e,4)},
  p(o,dt,i,u){desce(o);const B=PESCA.B&&!PESCA.B.fim?PESCA.B:null;if(B&&!o.B)o.B=B;if(o.sai){if(i==4&&o.lx!==undefined&&u<.5&&rd()<dt*2)SIN.bolhas(o.lx+rd(-2,2),o.lz+rd(-2,2),rd(.3,.8),.8);return}
   if(!B||B!==o.B){if(o.B||o.t>4)o.q.acaba(o);return}
   const x=B.p[0]+OFF.x,z=B.p[2]+OFF.z;
   // antes: o peixe se encolhe, sobem fios de tinta e bolhas grandes e lentas
   if(i==0){if((o.tb=(o.tb||4)-dt)<0){o.tb=rd(1.6,3);SIN.bolhas(x+rd(-.8,.8),z+rd(-.8,.8),rd(.4,.8),1);if(u>.35){borrao(x+rd(-1.5,1.5),z+rd(-1.5,1.5),.7,4);K.treme('c')}}if(u>.6)B.sac*=1-dt*3;return}
   if(!o.pr||i>3)return;const g=cl((o.t-o.pt-3)/2.5,0,1);
   // peso morto: nenhuma corrida, nenhuma cabeçada, só o corpo dela puxando para baixo. O freio frouxo entrega linha
   if(g>0){B.plano='entregue';B.tp=9;B.sac*=1-g*.2;B.stam=Math.max(B.stam,.35);const W=Math.min(B.man*.62,B.lim*.5)*g*(1+.1*Math.sin(o.t*.7));B.v[1]-=W/B.m*dt;for(const j of[0,2])B.v[j]*=1-dt*.8;if((o.tg=(o.tg||0)-dt)<0){o.tg=rd(2.2,4);K.treme('c');if(rd()<.5)SND.creak()}
    // aliviou: ela percebe que nada segura e leva
    o.fr=cl(o.fr+(B.T<W*.55||B.sai>.12?dt:-dt*.8),0,9);if(o.fr>4.5||B.L>B.car*.8){o.q.solta(o,0);return}}
   const y=B.p[1];if(i==1){o.segura=1;if(g>=1&&y>-9.5){o.segura=0;CENAS.diretor.pula(o.e,2);return}if(o.t-o.pt>95)o.q.solta(o,1)}
   else if(i==2){o.segura=1;if((o.ts=(o.ts||0)-dt)<0){o.ts=rd(1.2,2.2);SIN.bolhas(x+rd(-1,1),z+rd(-1,1),.6,1)}if(y>-1.7){o.segura=0;CENAS.diretor.pula(o.e,3);return}if(o.t-o.pt>150)o.q.solta(o,1)}
   else if(i==3){// à flor da água: o peixe com a cabeça de fora e os braços em volta
    SND.cala=Math.min(.5,SND.cala+dt*.1);B.fora=Math.max(B.fora,.35);
    // fica a uns metros do casco, e o olhar desce até ela
    const e=(5.2-B.dh)*.9,n=Math.hypot(B.p[0],B.p[2])||1;if(e>0){B.v[0]+=B.p[0]/n*e*dt*2;B.v[2]+=B.p[2]/n*e*dt*2}{const l=o.l.nx,m=-Math.atan2(BORDO.olho(B3[S.boat])[1]+.3,Math.max(3,K.dist(l[12],l[14])));FP.look.tp+=(m-FP.look.tp)*Math.min(1,dt*7)}if((o.tv=(o.tv||1)-dt)<0){o.tv=rd(1.2,2.6);K.ouve(x,z,d=>SND.toc(K.vol(d,8)*.35));SIN.anel(x+rd(-1,1),z+rd(-1,1),rd(.8,1.6),1.8,.5);if(rd()<.4)SIN.espuma(x+rd(-.8,.8),z+rd(-.8,.8),.5,2,.6)}}},
  fim(o){if(o.B)delete o.B.passagua}});
 // ---------- 5. A lula-gigante e a luz do porto ----------
 // Toyama, Japão, 24/12/2015: viva, 3,7 m, horas nadando embaixo dos barcos de uma marina de 2,5 a 3 m de fundo; um mergulhador a guiou para fora. 57 lulas em 15 meses no mar do Japão; o normal é 1 ou 2 a cada 2 anos; de setembro a maio, mais de janeiro a abril.
 // Aqui a luz do barco faz o papel do mergulhador (ajuste do jogo). Ela tem 7 m com os tentáculos, como a que subiu na linha em Ogasawara em 2006, para dar para ver. Não há ataque, e o final bom é ela sumir no fundo.
 // ponto do mundo na água, do lado l do casco (1 é a direita), a s metros do costado, na altura do lampião mais dz
 const beira=(l,s,dz=0)=>{const b=B3[S.boat],h=FP.st.yaw,C=Math.cos(h),n=Math.sin(h),z=b.lamp[2]+dz;let x=0;while(x<16&&BICHOS.doCasco(OFF.x+l*x*C+z*n,OFF.z-l*x*n+z*C)<s)x+=.15;return[OFF.x+l*x*C+z*n,OFF.z-l*x*n+z*C]};
 // quanto a borda do barco esconde da água para quem está em pé no meio dele
 const vao=()=>{const b=B3[S.boat];return .3+b.b*b.s1/(b.eye[1]-b.s1)};
 const acesa=()=>!S.lampOff&&!G.remoto;
 nova({id:'lula-gigante-no-porto',n:'A lula-gigante e a luz do porto',tam:'g',rente:1,s:[17,24,64,26,32],onde:[13],mes:[12,1,2,3,4],barco:1,hora:22,h:3,arte:'nb '+LUGA,quando:c=>(c.hora>19.5||c.hora<2.2)&&!S.bl&&acesa()&&FB().porte<3&&c.mar<(FB().porte?1.4:.8)&&c.vento<8&&c.chuva<.5&&!barulho(),pesca:{k:[1,.6,.4,.6,1.7]}},{
  ini(o){K.chama(o,LUGA);o.and=0;o.esc=0},
  f:[o=>{if(S.bl){o.nao=1;return}o.l=gira(FP.look.y)>=0?1:-1;o.x0=OFF.x;o.z0=OFF.z;for(let k=0;k<2;k++,o.l*=-1){const q=beira(o.l,2);o.x=q[0];o.z=q[1];if(K.agua(o.x-OFF.x,o.z-OFF.z,3))return}o.nao=1},
   // vem do escuro, do outro lado do barco, e passa por baixo dele
   o=>{const h=FP.st.yaw-o.l*1.3,x=OFF.x+Math.sin(h)*19,z=OFF.z+Math.cos(h)*19;o.q1=K.bicho(o,LUGA,{x,z,rumo:h+PI,fundo:1.8,escala:.55});if(!o.q1){o.nao=1;return}o.q1.mudo=1;o.q1.faz('lume',{em:()=>o.q.vai(o)});borrao(OFF.x+Math.sin(h)*8,OFF.z+Math.cos(h)*8,1.3,9)},
   null,
   o=>{const w=o.q1;if(!bem(w)||o.fo)return;o.fo=1;if(o.sol){VIDA.ganha(10);o.fim3='fundo'}else if(o.apa)o.fim3='porto';else{VIDA.ganha(6);o.fim3='fundo'}o.t3=o.t},
   null],
  // para onde ela vai agora: a luz, de um lado e do outro do casco, passando por baixo. Sem luz, as lâmpadas da vila
  vai(o){const w=o.q1,h=FP.st.yaw,l=o.l*(o.lado||1);
   if(o.fim3=='fundo'){const k=o.t-o.t3;if(!o.fx){const q=beira(l,vao()+1.6);o.fx=[q[0],q[1],Math.sin(h+l*1.4),Math.cos(h+l*1.4)]}const n=Math.max(0,k-7)*.8;return[o.fx[0]+o.fx[2]*n,o.fx[1]+o.fx[3]*n,k<7?.3:Math.min(24,.4+(k-7)*1.5),k<5?h:undefined]}
   if(o.esc>2.5||o.fim3=='porto'){if(o.ap===undefined){o.ap=o.q.vila(o);o.vx=w.cx||w.E[X];o.vz=w.cz||w.E[Z]}o.vx+=Math.sin(o.ap)*.85*DT;o.vz+=Math.cos(o.ap)*.85*DT;return[o.vx,o.vz,.5]}
   o.ap=undefined;if((o.tl=(o.tl===undefined?22:o.tl)-DT)<0){o.lado=-(o.lado||1);o.tl=o.lado>0?rd(15,20):rd(10,14)}
   // embaixo do casco ela vai fundo o bastante para passar
   const q=beira(l,vao()+.3*Math.sin(o.t*.33),-.5+.7*Math.sin(o.t*.19)),x=w.cx||w.E[X],z=w.cz||w.E[Z],c=BICHOS.doCasco(x,z),B=F.oCasco(),longe=Math.hypot(q[0]-x,q[1]-z)>1.6;o.x=q[0];o.z=q[1];return[q[0],q[1],longe&&c<2.4?B.s0+1:o.tl%12<7?.05:1.3+.2*Math.sin(o.t*.4),h]},
  // rumo da lâmpada de terra mais perto
  vila(o){let m=1e9,a=o.az;const l=typeof CENARIO!='undefined'&&CENARIO.luzes||[];for(const q of l){const x=q.x-OFF.x,z=q.z-OFF.z,d=Math.hypot(x,z);if(d<m&&d>20){m=d;a=Math.atan2(x,z)}}return a},
  p(o,dt,i,u){const w=o.q1,luz=acesa();
   // antes: tinta na água, peixe miúdo na luz e um puxão que gruda em vez de morder
   if(i==0){const q=beira(o.l,vao()+.4);o.x=q[0];o.z=q[1];if(luz)K.ferve(q[0],q[1],1.8,.12,dt,.02);if(u>.3&&(o.tt=(o.tt||0)-dt)<0){o.tt=rd(2.4,4);const a=rd(6.28);borrao(q[0]+Math.sin(a)*2,q[1]+Math.cos(a)*2,.8,5);if(PESCA.I){K.treme('c');SND.creak()}else SND.toc(.12);SIN.bolhas(q[0]+rd(-1,1),q[1]+rd(-1,1),.35,.7)}return}
   if(!bem(w))return;o.d=K.dist(w.E[X],w.E[Z]);
   o.esc=luz?Math.max(0,o.esc-dt*3):Math.min(30,o.esc+dt);if(luz&&o.d<9){const a=Math.hypot(OFF.x-o.x0,OFF.z-o.z0);o.and=Math.max(o.and,a)}
   if(i==1||i==2){SND.cala=Math.min(.4,SND.cala+dt*.05);
    // braços no casco: as ventosas estalam ao soltar
    if(o.d<9&&(o.tv=(o.tv||4)-dt)<0){o.tv=rd(3,6.5);SND.oco(.12,rd(-1,1));for(let k=0;k<4;k++)K.depois(.5+k*.11,()=>SND.toc(.16));LEGENDA.diz('ventosas no casco',w.E[X],w.E[Z],14);if(rd()<.5)SIN.anel(w.E[X],w.E[Z],1.2,1.8,.5)}
    }
   if(i==2){
    // guiada: 40 m de caminho com ela atrás da luz. Apagada: 14 s e ela vai para as lâmpadas da vila
    if(o.and>40&&!o.sol){o.sol=1;CENAS.diretor.pula(o.e,3);return}if(o.esc>16&&!o.apa){o.apa=1;CENAS.diretor.pula(o.e,3);return}
    // perdeu a luz no caminho: o barco foi depressa demais
    if(o.d>26&&luz)o.lon=(o.lon||0)+dt;else o.lon=0;if(o.lon>9){o.apa=1;CENAS.diretor.pula(o.e,3)}}
   if(i==3&&o.fim3=='fundo'&&!o.tn&&o.t-o.t3>9){o.tn=1;borrao(w.E[X],w.E[Z],1.8,12);SIN.bolhas(w.E[X],w.E[Z],1,1);SIN.redemoinho(w.E[X],w.E[Z],1.2,.8)}
   if(i>2)SND.cala=Math.max(0,SND.cala-dt*.2);
   // depois: as lulas pequenas e o peixe miúdo encostam na luz
   if(i==4&&luz){const q=beira(o.l,2);K.ferve(q[0],q[1],2.6,.3*(1-u*.6),dt,.12)}}});
 // ---------- 6. O tubarão-branco em volta do barco ----------
 // Swansea, Austrália, 18/1/2015, 10h30: um de uns 5 m rodeou o barquinho, passou por baixo e bateu com a nadadeira, e o barco balançou (sbs.com.au). Relato de pescador, tamanho estimado.
 // A cabeça fora da água perto de barco com isca é de texto de divulgação, sem número. África do Sul no inverno. Voltas, tempos e a força do encosto são ajuste do jogo: quem balança o casco é a física dele.
 // o bicho leva a isca que está na água: a linha volta vazia
 const levaIsca=()=>{if(!PESCA.I||PESCA.B)return;useBait();SND.snap();PESCA.limpa();dock()};
 // quanto da água o costado esconde de quem está a bordo, contado a partir do costado
 const some=()=>{const b=B3[S.boat],y=BORDO.olho(b)[1];return cl(b.b*b.s0/Math.max(.3,y-b.s0),.2,9)};
 // dá para ir daqui até lá sem furar o casco
 const reto=(b,x,z)=>{for(let k=.05;k<.99;k+=.12)if(BICHOS.doCasco(b.E[X]+(x-b.E[X])*k,b.E[Z]+(z-b.E[Z])*k)<1.2)return false;return true};
 nova({id:'tubarao-branco-ronda-e-encosta',n:'O branco em volta do barco',tam:'g',s:[24,46,60,22,44],onde:[9,17],mes:{17:[12,1,2,3,4,5],9:[5,6,7,8,9]},barco:1,hora:10,h:1.5,arte:'b carcharodon-carcharias',quando:c=>c.hora>5.8&&c.hora<16.5&&c.mar<(FB().porte?1.8:1)&&c.vento<9&&c.neblina<.4&&c.chuva<.5,pesca:{k:[.9,.1,.04,.15,.7]}},{
  ini(o){K.chama(o,BRANCO);o.in=1;o.lg=S.bl?44:0},
  f:[o=>{if(!K.frente(o,15+B3[S.boat].zf*.5,20+B3[S.boat].zf*.5,.45,6,4))return;o.l=rd()<.5?1:-1;o.av=K.aves(o,6,o.x,o.z,{r:4.5,alt:4.5,perto:1});o.av.merg=.3},
   o=>{if(!o.w)o.q.nasce(o);if(!o.w)return;o.w.faz('volteia')},
   o=>{o.t2=o.t;o.ta=2;o.n=0},
   // perdeu o interesse: sai devagar, com a barbatana de fora, e afunda ao longe
   o=>{const w=o.w;if(!bem(w))return;const a=K.rumo(w.E[X],w.E[Z]);w.raio=70;w.anda=2;w.fun=.38;w.faz('volteia');K.depois(15,()=>bem(w)&&w.faz('nada',{rumo:a,vel:2.2,fundo:9}))},
   null],
  // aparece como sombra: cruza entre as aves e o barco, fundo o bastante para não furar a água
  nasce(o){const s=8+B3[S.boat].zf*.5+o.lg,C=Math.cos(o.az)*o.l,Sn=Math.sin(o.az)*o.l,w=o.w=K.bicho(o,BRANCO,{x:OFF.x+Math.sin(o.az)*s-C*19,z:OFF.z+Math.cos(o.az)*s+Sn*19,rumo:o.az+PI/2*o.l,fundo:1.9,escala:rd(.96,1.04)});if(!w){o.nao=1;return}w.ld=o.l;w.raio=14;w.anda=2.3;w.fun=.38;w.so=0;w.faz('nada',{rumo:o.az+PI/2*o.l,vel:2.1,fundo:1.7})},
  // o que ele faz agora, entre uma volta e outra
  age(o){const w=o.w,B=PESCA.B&&!PESCA.B.fim?PESCA.B:null,k=B3[S.boat],n=o.n++;
   if(o.lg)return;
   // comida na água vem antes de tudo
   if((B||PESCA.I)&&!o.com){const q=B?B.p:[PESCA.I.x,0,PESCA.I.z];if(!reto(w,q[0]+OFF.x,q[2]+OFF.z)){o.n--;o.ta=.8;return}o.com=1;w.faz('toma',{em:()=>{const q=PESCA.B||PESCA.I;return q?q.p?[q.p[0]+OFF.x,Math.min(-.3,q.p[1]),q.p[2]+OFF.z]:[q.x+OFF.x,-Math.min(2.2,q.dp||1),q.z+OFF.z]:null},aoPegar:b=>{const x=b.nx[0],z=b.nx[2];if(!PESCA.B&&!PESCA.I)return;SIN.redemoinho(x,z,1.5,1);SIN.espuma(x,z,1.1,3,.9);SIN.anel(x,z,3.5,2.2,.9);K.gotas(x,z,18,3.4);K.ouve(x,z,d=>SND.tapa(K.vol(d,22)*.7*K.alto()));K.treme('x');if(PESCA.B)PESCA.rouba();else levaIsca();o.in=Math.min(1,o.in+.15);K.depois(24,()=>o.com=0)}});return}
   const quer=['baixo','espia','bate','espia','baixo','bate'][n%6];
   if(quer=='espia'&&o.ca>.4&&!barulho()){// ao lado de quem olha, sem a proa e a lâmpada na frente
    const h=FP.st.yaw,e=BORDO.olho(k);let a=gira(K.olhar()-.18-h);if(Math.abs(a)<.75)a=-.75;a+=h;const ex=Math.cos(h)*e[0]+Math.sin(h)*e[2],ez=-Math.sin(h)*e[0]+Math.cos(h)*e[2],s=Math.max(2.7,some()*.85)+borda()*.4;let r=1;while(r<34&&BICHOS.doCasco(OFF.x+ex+Math.sin(a)*r,OFF.z+ez+Math.cos(a)*r)<s)r+=.3;const x=OFF.x+ex+Math.sin(a)*r,z=OFF.z+ez+Math.cos(a)*r;if(!K.agua(x-OFF.x,z-OFF.z,5))return;if(!reto(w,x,z)){if((o.te=(o.te||0)+1)<(FB().porte>3?80:30)){o.n--;o.ta=.8}return}o.te=0;
    const g=rd()<.5?1:-1;o.esp=1;w.faz('espreita',{x,z,h:a+PI+g*.5,gira:g*.75,alto:FB().espia,t:9});return}
   if(quer=='bate'&&(FB().remo||NAV.vel<1)){o.quer=1;o.tq=0;return}
   // casco fundo demais para mergulhar daqui: fica nas voltas
   if(FB().porte>2){o.ta=.5;return}
   K.treme('S');w.faz('debaixo',{fundo:k.s0+w.wn[3]+.75,vel:1.7,rol:.8*w.ld})},
  bateu(o,b){const l=o.lb,k=B3[S.boat],h=FP.st.yaw,x=b.nx[0]-OFF.x,z=b.nx[2]-OFF.z,f=FB().bate,a=K.alto();if(f)leva([l*k.b,-.05,cl(x*Math.sin(h)+z*Math.cos(h),k.za*.6,k.zf*.6)],-Math.cos(h)*l*f,f*.3,Math.sin(h)*l*f,.75);
   SND.oco((f?.95:.45)*a,l*.5);if(f){SND.creak();K.treme('x');K.treme('P')}else K.treme('c');LEGENDA.diz('baque surdo no casco');SIN.anel(b.nx[0],b.nx[2],2.4,2,.9);SIN.espuma(b.nx[0],b.nx[2],.6,2.4,.7);K.depois(2.6,()=>SND.oco((f?.4:.2)*a,l*.5))},
  p(o,dt,i,u){const w=o.w,B=PESCA.B&&!PESCA.B.fim,com=B||PESCA.I;
   o.lg=S.bl?44:0;if(i==0){if(u<.42)K.ferve(o.x,o.z,3.6,.55,dt,.25);else if(!o.cal){// tudo pula de uma vez, as aves saem e a água fica quieta
      o.cal=1;for(let k=0;k<7;k++)SIN.salto(o.x+rd(-3,3),o.z+rd(-3,3));K.gotas(o.x,o.z,16,2.6);K.solta(o.av);K.ouve(o.x,o.z,d=>SND.ave(K.vol(d,30)))}if(u>.55&&!o.w)o.q.nasce(o)}
   SND.cala=i>0&&i<4?Math.min(.5,SND.cala+dt*.05):Math.max(0,SND.cala-dt*.08);
   if(!bem(w)||i<1)return;
   // comida na água segura ele ali; sem nada, ou com o barco indo embora, ele se cansa
   if(i>0&&i<3)o.in=cl(o.in+dt*(com?.012:i==2?-.0155:0)-(mexe()&&o.ca<.45?dt/20:0)-(barulho()?dt/14:0),0,1.2);
   if(i==1){w.raio=o.lg+cl(15-u*11,5,15)+borda();w.anda=2.4-u*.5;if(o.in<=0)CENAS.diretor.pula(o.e,3);return}
   if(i==2){o.segura=1;if(w.livre)w.faz('volteia');if(w.nome!='volteia')return;w.raio=o.lg+(o.quer?5.5:4.6)+borda();w.anda=1.9;o.ta-=dt;
    if((o.in<=0&&o.n>1||o.t-o.t2>140||o.lg&&u>=1)&&!o.quer){o.segura=0;CENAS.diretor.pula(o.e,3);return}
    // para encostar espera estar de frente para o costado, de preferência do lado que a pessoa olha
    if(o.quer){o.tq+=dt;const h=FP.st.yaw,x=w.E[X]-OFF.x,z=w.E[Z]-OFF.z,f=x*Math.sin(h)+z*Math.cos(h),l=x*Math.cos(h)-z*Math.sin(h)>0?1:-1,k=B3[S.boat],m=(k.za+k.zf)/2+.3;if(Math.abs(f-m)<2+k.zf*.12&&(o.tq>16||l*Math.sin(FP.look.y)>-.3)){o.quer=0;o.lb=l;o.ta=rd(5,8);w.faz('encosta',{lado:l,z:m,aoBater:b=>o.q.bateu(o,b)})}else if(o.tq>34)o.quer=0;return}
    if(o.ta<0){o.ta=rd(5,8);o.q.age(o)}}
   if(i==3&&o.esp&&!o.fm){o.fm=1;VIDA.ganha(8)}
   // as aves e o peixe miúdo demoram, mas voltam
   if(i==4&&u>.35){if(!o.av2)o.av2=K.aves(o,5,o.x,o.z,{r:7,alt:8});K.ferve(o.x,o.z,3,.3*(u-.35),dt,.1)}}});
 // ---------- 7. Os gigantes na luz do barco ----------
 // Tubarão-baleia em São Pedro e São Paulo (5): visto comendo 5 vezes em 555 dias, 2 delas à noite, junto dos barcos, de fevereiro a junho (tese de B. Macena, UFPE). Parado de pé: 7 a 28 goles por minuto, média 17, em filhotes de La Paz;
 // para um adulto usamos 11 (estimado). À noite no 8 é suposição do jogo: lá o que se conhece é a manhã, de maio a setembro. Manta: em Kona (12) ela vem à luz em 90% das noites (Scientific American, blog convidado), o ano todo.
 // A manta de Kona e das Maldivas é a manta-de-recife (Mobula alfredi), menor. O jogo só tem o corpo da gigante: aqui ela tem uns 4 m de largura. Na hora nada diz o nome; no álbum ela conta como a manta do jogo. A âncora presa na manta ficou de fora: os relatos não abriram.
 const TUBA='rhincodon-typus',MANTA='mobula-birostris',ANO=[1,2,3,4,5,6,7,8,9,10,11,12];
 nova({id:'gigantes-na-luz',n:'Os gigantes na luz do barco',tam:'g',rente:1,s:[24,34,78,22,38],onde:[5,8,11,12,17],mes:{5:[2,3,4,5,6],8:[5,6,7,8,9],11:ANO,12:ANO,17:ANO},barco:1,hora:22,h:1.5,arte:'nb '+TUBA,quando:c=>(c.hora>19.4||c.hora<2)&&!S.bl&&acesa()&&FB().porte<4&&c.mar<(FB().porte?1.7:.9)&&c.vento<9&&c.chuva<.4&&c.prof>12&&!mexe(),pesca:{k:[1.4,.6,.3,.7,1.6]}},{
  ini(o){o.tb=S.env<9;K.chama(o,o.tb?TUBA:MANTA);o.esc=0;o.sus=0;o.s=3.4},
  f:[o=>{if(S.bl){o.nao=1;return}o.l=gira(FP.look.y)>=0?1:-1;for(let k=0;k<2;k++,o.l*=-1){const q=o.q.luz(o,2);o.x=q[0];o.z=q[1];if(K.agua(o.x-OFF.x,o.z-OFF.z,o.tb?11:5))return}o.nao=1},
   // vem do escuro: o tubarão-baleia passa ao comprido, com as pintas acesas; as mantas entram uma de cada vez
   o=>{const h=FP.st.yaw,w=[];o.w=w;if(o.tb){const b=K.bicho(o,TUBA,{x:OFF.x-Math.sin(h)*24,z:OFF.z-Math.cos(h)*24,rumo:h,fundo:2,escala:rd(.74,.8)});if(!b){o.nao=1;return}w.push(b);b.faz('lado',{lado:o.l,vel:1.15,af:some()+.9,fundo:1.7,longe:15,t:26});return}
    for(let i=0;i<2;i++){const a=h+o.l*(1.1+i*.9),b=K.bicho(o,MANTA,{x:OFF.x+Math.sin(a)*(17+i*7),z:OFF.z+Math.cos(a)*(17+i*7),rumo:a+PI,fundo:3,escala:i?.46:.54});if(!b){o.nao=1;return}w.push(b);b.i=i;b.faz('cambalhota',{em:()=>o.q.luz(o,o.s*.8+i*2.6+(FB().porte>2?1.6:0),i?1.9:-.3,.42),r:i?1.1:1.3,n:i?2:3,aoVirar:b=>{if(b.D<30&&b.nx[4]>-.9)SIN.anel(b.nx[3],b.nx[5],1.6,2.2,.6)}})}},
   null,
   o=>{const a=FP.st.yaw+o.l*PI/2+rd(-.5,.5);o.w.forEach((b,i)=>K.depois(i*2,()=>{if(bem(b))b.larga=a||.01}));if(!o.apa&&!o.foge)VIDA.ganha(8)},
   o=>o.w.forEach(b=>b.some())],
  // ponto da água a s metros da borda que ainda se vê, na altura da lâmpada
  luz(o,s,dz=0,y=0){const q=beira(o.l,some()+s,dz);return[q[0],q[1],y||FP.st.yaw+o.l*(PI/2+(o.vi||(o.vi=rd()<.5?1:-1))*(PI/2+.5))]},
  gole(o,b){const x=b.nx[0],z=b.nx[2];K.ouve(x,z,d=>{const v=K.vol(d,9);SND.borbulha(v*.7);SND.agua(v*.5)});SIN.anel(x,z,2.2,2.4,.85);SIN.bolhas(x,z,.7,1);K.gotas(x,z,5,1.1);if(b.D<9)K.treme('t');LEGENDA.diz('goles grossos na água',x,z,15)},
  // perto deles a linha enrosca no corpo e larga sozinha
  enrosca(o,X,Z){if(o.i<1||o.i>3||!o.w)return 0;for(const b of o.w)if(bem(b)&&Math.hypot(b.nx[9]-X,b.nx[11]-Z)<b.L*.3+1)return .35;return 0},
  p(o,dt,i,u){const on=acesa(),q=o.q.luz(o,1.6);o.x=q[0];o.z=q[1];
   // a nuvem viva na luz: pontinhos e peixe miúdo, que somem quando o grande chega
   const k=on?i==0?u<.8?Math.min(1,u*2.2):0:i==4?1-u*.5:i==1?.12:.3:0;if(k){K.ferve(q[0],q[1],2.2,k*.45,dt,.06);if(rd()<dt*14*k){const a=rd(6.28),r=2.4*Math.sqrt(rd());SIN.poe(SIN.LUZ,q[0]+Math.sin(a)*r,q[1]+Math.cos(a)*r,{cinza:1,r:rd(.05,.13),a:rd(.4,.8),d:rd(1.2,2.6),vx:rd(-.2,.2),vz:rd(-.2,.2)})}}
   if(!o.w||i>3)return;
   SND.cala=i<3?Math.min(.4,SND.cala+dt*.05):Math.max(0,SND.cala-dt*.1);
   // quieto, chegam mais perto da borda; barulho afasta, e o motor puxando manda embora
   const br=barulho();o.s=cl(o.s+(br?dt*.5:o.ca>.5?-dt*.05:dt*.03),1.5,6);o.sus=cl(o.sus+(br?dt/7:-dt/20),0,1);o.esc=on?Math.max(0,o.esc-dt*2):o.esc+dt;
   if(i<3&&(o.esc>8||o.sus>=1||S.bl)){o[o.esc>8?'apa':'foge']=1;CENAS.diretor.pula(o.e,3);return}
   if(o.tb){const w=o.w[0];if(!bem(w))return;if(i==1&&u>.7&&w.nome=='lado'&&w.D>w.L*.8||i<3&&w.livre||i==2&&w.nome=='lado')w.faz('goles',{em:()=>o.q.luz(o,o.s*(FB().porte>2?.4:.75)+1,-.4),pr:1.15,t:200,aoGole:b=>o.q.gole(o,b)});if(i==1&&w.D<w.L*.6&&!o.tr){o.tr=1;K.treme('S')}}
   if(i==3&&u>.5)for(const b of o.w)if(b.livre)b.nada(b.E[H],1.5,5)}});
})();
