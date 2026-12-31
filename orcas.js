// Grandes encontros com orcas (GRANDES, veja grandes.js). O estudo com as fontes está em docs/bichos-grandes.md.
// O que elas fazem vem do estudo; tempos, distâncias, forças e quanto o barco gira são ajuste do jogo.
//   ORCAS.folga  o leme que ficou com jogo depois da orca: puxa para um lado até a próxima viagem ou a troca de barco. Nunca vai para o save
const ORCAS=(()=>{
 const PI=Math.PI,X=0,Y=1,Z=2,H=3,ORCA='orcinus-orca',{nova,leva,rd,cl,gira}=GRANDES,K=()=>CENAS.kit,D=()=>CENAS.diretor,vivo=b=>!!b&&!b.fim&&!b.morre,mi=(a,b,t)=>a+(b-a)*t;
 const barco={get x(){return OFF.x},get z(){return OFF.z}};
 // ponto do barco no mundo: l para a direita, f para a proa
 const doBarco=(l,f,y=0)=>{const p=FP.casco([l,y,f]);return[p[0]+OFF.x,p[2]+OFF.z]};
 // onde o bicho está visto do barco: [direita, frente]
 const noBarco=b=>{const s=Math.sin(FP.st.yaw),c=Math.cos(FP.st.yaw),x=b.E[X]-OFF.x,z=b.E[Z]-OFF.z;return[x*c-z*s,x*s+z*c]};
 // a que distância do meio do barco a água (com uma barbatana de 1 m) aparece por cima da borda. Na traineira e no navio a borda tapa quem passa colado
 const borda=()=>{const b=B3[S.boat];return Math.min(28,b.b+Math.max(0,b.s0-1)*b.b/(b.eye[1]-b.s0+(S.boat?0:.46)))};
 // sopro de quem não se vê: só a nuvem e o som
 function bufo(x,z,L,h=2.4,v=1){const{ouve,vol}=K();for(let i=0;i<16;i++)NEVOA.sopra(x+rd(-.15,.15),.2,z+rd(-.15,.15),{vx:rd(-.35,.35),vz:rd(-.35,.35),vy:h*rd(1.1,2.1),g:2.2,r:.14,dr:.55,d:rd(1,1.9),a:.55,c:[.93,.96,.98]});SIN.anel(x,z,1.4,1.8,.8);ouve(x,z,d=>SND.sopro(L,vol(d,30)*v))}

 // ---------- Quem mexe no leme e na proa sem ser a pessoa ----------
 // Fundeado, o casco não vira com força nenhuma (casco.js, solto falso): a guinada anda aqui, com a mesma inércia e o mesmo atrito de lá
 let gw=0;const GUINA=[0,.26,.21,.15,.022];                            // rad/s que uma batida comum dá em cada barco. No navio quase nada
 function guina(k,f=1){const B=FP.barco,w=GUINA[S.boat]*f*k,d=.9;if(LEME.movel){const b=B3[S.boat],h=B.h,N=-w*(B.I6+B.A6)/(-b.za*.637*d);leva([0,-.2,b.za],Math.cos(h)*N,0,-Math.sin(h)*N,d)}else gw=cl(gw+w,-.7,.7)}
 function proa(dt){if(!gw)return;const B=FP.barco;if(!S.boat||LEME.movel){gw=0;return}B.h+=gw*dt;gw-=gw*(.2+.4*Math.abs(gw))*dt*1.6;if(Math.abs(gw)<.002)gw=0}
 // a roda vai para onde a orca manda. Quem segura sente a mão ser levada
 const roda=(l,dt,k=9)=>{const L=LEME.L;L.leme+=(cl(l,-1,1)-L.leme)*Math.min(1,dt*k);L.roda=L.leme*2.4};

 // ---------- O leme com folga ----------
 let folga=null;
 function puxa(dt){const f=folga;if(!f)return;if(f.b!=S.boat||f.e!=S.env||f.s!=S.saida){folga=null;return}if(!NAV.remo||!LEME.movel)return;const B=FP.barco,s=Math.sin(B.h),c=Math.cos(B.h),u=(B.vx-B.wx)*s+(B.vz-B.wz)*c,N=-f.l*f.k*B.m0*(.30*u*Math.abs(u)+.25*Math.max(0,LEME.gas)),p=FP.casco([0,-B.T*.5,B3[S.boat].za]);
  B.forca(p[0],p[1]-B.y,p[2],N*c,0,-N*s);LEME.L.roda+=Math.sin(G.t*2.3)*.09*Math.min(1,u)*f.k;f.r-=dt*Math.min(1,Math.abs(u));if(f.r<0){f.r=rd(7,15);SND.creak()}}
 const passo0=GRANDES.passo;GRANDES.passo=dt=>{passo0(dt);if(G.st!='menu'){proa(dt);puxa(dt)}};

 // ---------- A orca que segura o leme ----------
 // Golfo de Cádiz e Gibraltar de abril a agosto; depois elas sobem para Portugal e a Galícia, até o outono (GTOA; MITECO). Quase sempre com veleiro andando a uns 6 nós; parado é raro. No Brasil não há registro.
 // O nome certo é brincadeira ou costume do grupo: ninguém sabe o motivo. Duas autoridades dão conselhos contrários (parar e soltar o leme; seguir devagar para o raso): o jogo deixa as duas valerem e não diz qual é a certa.
 nova({id:'orca-no-leme',n:'Orcas no leme',tam:'g',s:[15,24,64,30,46],onde:[10,14],mes:{10:[4,5,6,7,8],14:[8,9,10]},hora:12,barco:1,h:1.2,quando:c=>S.boat>0&&!S.bl&&c.mar<2.6&&c.hora>6.5&&c.hora<20,pesca:{k:[.7,.3,.1,.5,.9]},arte:'Sb '+ORCA},{
  ini(o){K().chama(o,ORCA);o.q1=1;o.forte=1;o.bat=0;o.teve=0;o.lento=rd()<.55;o.lado=rd()<.5?1:-1;o.vez=0;o.x=OFF.x;o.z=OFF.z},
  f:[o=>{},
   // passam caladas dos dois lados, de trás para a frente, e uma por baixo, de barriga para cima
   o=>{const{bicho,depois,agua}=K(),n=S.boat>2?4:3,h=FP.st.yaw,b3=B3[S.boat];for(let i=0;i<n;i++){const[x,z]=doBarco((i%2?-1:1)*o.lado*(b3.b+3+i*2),b3.za-26-i*7);const b=bicho(o,ORCA,{x,z,rumo:h,fundo:4,escala:i==1?.86:rd(.94,1.02),macho:i==0});if(b){b.o0=i;b.nada(h,4.2+NAV.vel,3)}}if(!o.b.length){o.nao=1;return}
    const v=()=>3.1+NAV.vel;const af=Math.max(2.4,borda()-b3.b+.6);o.b[0].faz('lado',{lado:o.lado,af,longe:0,vel:v()+.7,t:15});if(o.b[1])depois(4,()=>vivo(o.b[1])&&o.b[1].faz('lado',{lado:-o.lado,af:af+.8,vel:v(),t:15}));if(o.b[2])depois(7.5,()=>{if(vivo(o.b[2])&&BICHOS.doCasco(o.b[2].E[X],o.b[2].E[Z])>3+b3.s0*2.4){o.b[2].faz('debaixo',{rumo:FP.st.yaw,rol:o.lado*2.6,vel:2.6+NAV.vel})}})},
   null,
   // perderam a graça: uma ainda olha, e todas vão embora pela frente de quem olha
   o=>{const{olhar,pelo,rumo,dist,depois}=K(),L=o.b.filter(vivo);LEME.L.leme*=.5;if(!L.length)return;const a=olhar(),h=a+o.lado*.55,c=L.reduce((p,b)=>{const g=q=>Math.abs(gira(rumo(q.E[X],q.E[Z])-a));return g(b)<g(p)?b:p});o.h=h;
    L.forEach((b,i)=>{const p=pelo(o,a+o.lado*(-.3+i*.16),Math.max(19,borda()+4)+i*3.5);if(b==c&&dist(b.E[X],b.E[Z])>B3[S.boat].b+7){b.faz('espia',{quanto:.27,t:5});depois(10,()=>vivo(b)&&b.nada(h,2.6,1.2))}else{const g=Math.atan2(p[0]-b.E[X],p[1]-b.E[Z]);b.nada(g,3.3,1.6);b.para=p}});
    // o que fica no leme: quem soltou tem metade da chance de sair sem nada (GTOA: só metade dos barcos sofre algum estrago)
    if(o.bat&&(o.teve>6||rd()<.5))folga={k:o.teve>6?.4:.24,l:o.lado*(rd()<.5?1:-1),b:S.boat,e:S.env,s:S.saida,r:4}},
   o=>{for(const b of o.b)if(vivo(b))b.respira({rumo:o.h+rd(-.1,.1),vel:2.6})}],
  // a batida: o som vem pelo casco, a popa vai para o lado e a roda gira sozinha
  bate(o,k,i){const{treme,gotas,alto,ouve}=K(),b=B3[S.boat],f=o.forte*(i==1?1.15:1)*rd(.85,1.1),g=Math.min(1,f*.7),[x,z]=doBarco(-k*.4,b.za-.4),B=FP.barco;o.bat++;o.ult=o.t;
   guina(-k,f);const N=B.m0*(S.boat>3?.25:1.5)*f;leva([-k*b.b*.7,0,b.za],0,N,0,.32);
   SND.oco(.75*g*alto()+.15,b.za);SND.toc(.7*g*alto(),b.za);LEGENDA.diz('pancada no leme',x-OFF.x,z-OFF.z,3);K().depois(.18,()=>{SND.creak();SND.raspa&&S.boat<4&&f>1.1&&SND.raspa()});treme(f>1.25?'Q':'P');
   SIN.redemoinho(x,z,1.1+b.b*.3,1);SIN.espuma(x,z,.7+b.b*.2,3,.8);SIN.anel(x,z,1.6+b.b*.4,2.2,1);gotas(x,z,8+g*10,2.4,.9);
   o.lm=k*cl(.6*f,.5,1);o.seg=rd(1.3,2.4)},
  p(o,dt,i,u){const{treme,olhar,dist,rumo,alto,depois}=K(),b3=B3[S.boat];if(!S.boat){if(i<3)D().pula(o.e,4);return}
   // sinal: um sopro curto e forte colado na popa, sem barbatana; depois a roda treme uma vez sozinha
   if(!i){if(o.t>2&&!o.s1){o.s1=1;const[x,z]=doBarco(-o.lado*(b3.b*.4+1.2),b3.za-4.5);bufo(x,z,7.8,2.2,1.15)}
    if(o.t>8.5&&!o.s2){o.s2=1;o.tr=1.1;SND.oco(.3*alto(),b3.za);SND.creak();treme('c')}
    if(o.tr>0){o.tr-=dt;roda(Math.sin(o.t*31)*.22*o.tr,dt,16)}
    if(o.t>12&&!o.s3){o.s3=1;const[x,z]=doBarco(o.lado*(b3.b*.5+1.5),b3.za-7);bufo(x,z,7.8,2,.8)}return}
   for(const b of o.b)if(vivo(b)&&Math.random()<dt*.5&&dist(b.E[X],b.E[Z])<26&&b.E[Y]>-2.6)SIN.espuma(b.nx[24],b.nx[26],rd(.4,.8),rd(1.6,2.8),.22,{c:.2});
   if(i==1)for(const b of o.b)if(vivo(b)&&b.nome!='cerca'&&noBarco(b)[1]>b3.zf+9){const q=noBarco(b)[0];b.faz('cerca',{em:barco,r:Math.max(b3.zf+b3.b+6,borda()+3)+b.o0*2,lado:q>0?1:-1,vel:3.6,fundo:1,rol:.4,t:14})}
   if(i==2){// quem segura firme ou acelera vira o jogo mais divertido
    const giro=NAV.remo&&(keys.a||keys.d||Math.abs(G.giro||0)>.3),segura=NAV.remo&&(giro||LEME.gas>.55),solto=!NAV.remo;
    if(o.bat){if(segura){o.q1=Math.min(1.25,o.q1+dt*.012);o.teve+=dt}else if(solto)o.q1-=dt*(.031+.008*CENAS.quieto);else o.q1-=dt*(o.lento?.024:.006)}
    o.forte+=((segura?1.75:solto?.8:1.1)-o.forte)*dt*.35;
    if(o.ti>18&&o.q1<=0&&!(o.b.some(b=>b.nome=='leme'&&!b.livre)))D().pula(o.e,3);o.segura=o.q1>.05&&o.ti<104&&o.ti>60?1:0;
    // a roda na mão da orca: vai de batente a batente e fica
    if(o.seg>0){o.seg-=dt;roda(o.lm+Math.sin(o.t*23)*.05,dt,10);if(o.seg<=0&&rd()<.5){o.lm*=-.7;o.seg=rd(.5,1.1)}}
    // uma no leme por vez; as outras rodam perto, respiram e passam por baixo
    const L=o.b.filter(vivo),bate=L.find(b=>b.nome=='leme'&&!b.livre);
    if(!bate&&o.q1>0&&(o.pausa=(o.pausa||0)-dt)<0){
     // a próxima dá a volta por fora do barco e chega por trás
     let b=o.prox;if(!vivo(b)){b=o.prox=L.slice().sort((a,b)=>(a.foi||0)-(b.foi||0)+(dist(a.E[X],a.E[Z])-dist(b.E[X],b.E[Z]))*.2)[0];if(b){const q=noBarco(b);b.faz('cerca',{em:barco,r:-b3.za*.7+b3.b+6,lado:q[0]>0?1:-1,vel:4.6+NAV.vel,fundo:1.1,seco:1,t:30})}}
     if(b){const q=noBarco(b);if(q[1]<b3.za-1.5&&Math.abs(q[0])<b3.b+9&&q[1]>b3.za-24){b.foi=o.t;o.prox=null;o.pausa=rd(1.5,4);b.faz('leme',{lado:rd()<.8?o.lado:-o.lado,n:o.q1>.6?3:2,aoBater:(q,k,j)=>o.q.bate(o,k,j)})}}}
    L.forEach((b,j)=>{if(b==o.prox||(b.nome=='leme'||b.nome=='cerca'||b.nome=='debaixo')&&!b.livre)return;const e=BICHOS.doCasco(b.E[X],b.E[Z]),baixo=b.nome=='cerca'&&e<28&&e>4+b3.s0*2.4&&rd()<.35,q=noBarco(b);
     if(b.nome=='leme'&&b3.za-q[1]<9){b.nada(FP.st.yaw+PI+(q[0]>0?-.7:.7),4,2.4);b.nome='leme';b.livre=false;depois(2.6,()=>{if(vivo(b))b.livre=true;b.nome='saiu'});return}
     b.faz(baixo?'debaixo':'cerca',{em:barco,r:Math.max(Math.max(-b3.za,b3.zf)*.55+b3.b+7,borda()+3)+j*2.4,lado:q[0]*(q[1]>0?1:-1)>0?1:-1,vel:2.8+NAV.vel*.6,fundo:.9,rol:baixo?2.6:.5,t:rd(12,20)})});
    // a mão da pessoa sente o leme mesmo entre uma batida e outra
    if(bate&&o.seg<=0&&Math.random()<dt*.35){o.seg=.5;o.lm=rd(-.3,.3)+LEME.L.leme*.6;SND.creak();treme('c')}}
   if(i==3){for(const b of o.b)if(vivo(b)&&b.para&&(Math.hypot(b.para[0]-b.E[X],b.para[1]-b.E[Z])<4||o.ti>13)){b.para=0;b.respira({rumo:o.h,vel:1.6})}else if(vivo(b)&&b.livre)b.respira({rumo:o.h+rd(-.12,.12),vel:1.7})}
   if(i==4){for(const b of o.b)if(vivo(b)&&b.livre)b.respira({rumo:o.h+rd(-.12,.12),vel:2.8});if(folga&&!o.s4&&o.ti>6){o.s4=1;SND.creak();treme('c')}}},
  fim(o){gw*=.5}});

 // ---------- A orca que rouba da linha ----------
 // busca o peixe da linha: some, vem por baixo ao longo do costado e sobe atrás dele de boca aberta. em(): o peixe no mundo [x,y,z], ou nada se acabou. desiste(): mudou de ideia
 BICHOS._.CENA.ladra=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,e,L}=b;let q=o.em(),t=0,pegou=0;if(!q)return;F.solta(b);F.nadando(b);b.preso=1;c.curva=.5;c.ac=1.3;const a=Math.atan2(q[0]-OFF.x,q[2]-OFF.z),sa=Math.sin(a),ca=Math.cos(a),l=(E[X]-q[0])*ca-(E[Z]-q[2])*sa>=0?1:-1;
  while(t<12&&(q=o.em())&&!o.desiste()){t+=DT;const dx=q[0]+ca*l*14+sa*4-E[X],dz=q[2]-sa*l*14+ca*4-E[Z];c.rumo=Math.atan2(dx,dz);c.vel=e.v*1.5;c.y=q[1]-4;if(Math.hypot(dx,dz)<5)break;yield}
  t=0;while(t<8&&(q=o.em())&&!o.desiste()){t+=DT;const dx=q[0]-b.nx[0],dz=q[2]-b.nx[2],d=Math.hypot(dx,dz);c.rumo=Math.atan2(q[0]-E[X],q[2]-E[Z]);c.vel=e.v*(d<L*1.6?2:1.5);c.y=d>L*1.1?q[1]-3:q[1]-.3;b.boca=d<L?Math.min(.5,b.boca+DT*1.8):0;if(d<1.1&&Math.abs(q[1]-b.nx[1])<1.6){pegou=1;break}yield}
  if(!pegou){b.boca=0;b.preso=0;c.vel=e.v;c.y=-3;yield*F.esp(1.5);return}
  // leva: boca fechada em cima dele, a cabeça sacode, e segue por fora, com as costas de fora
  o.aoPegar(b);b.boca=.13;c.rumo=Math.atan2(-ca*l+sa*.55,sa*l+ca*.55);c.vel=e.v*1.25;c.y=-1;for(t=0;t<2;t+=DT){b.dol=[Math.sin(t*15)*.28,0,0,-Math.sin(t*15)*.18];yield}b.dol=[0,0,0,0];b.boca=.06;b.preso=0;c.vel=e.v*.7;c.y=-.9;yield*F.esp(3);b.boca=0};
 const daBoca=b=>{const h=b.E[H];return[b.nx[0]-OFF.x-Math.sin(h)*.5,b.nx[1]-.25,b.nx[2]-OFF.z-Math.cos(h)*.5]};
 const briga=()=>{const B=PESCA.on&&G.st=='fight'?PESCA.B:null;return B&&!B.fim?B:null};
 // o susto: o peixe dispara para cima
 function assusta(B){B.vai(B.A?'dispara':'corre');B.pit=.7;B.tp=Math.max(B.tp,1.6);B.imp=1.2;K().treme('x')}

 // Barco parado é peixe subindo de graça. Em Gibraltar elas mordiam 11,7% dos atuns de julho na linha de mão (1998 a 2007; quase nada depois de 2005: hoje é raro). No Sul e Sudeste do Brasil, espinhel de Santos, de junho a fevereiro, mais até outubro (1993 a 1995).
 // No Mar de Bering os pescadores esperam horas ou mudam de lugar. Perto da Antártida é merluza-negra. 45% dos barcos vistos num estudo tinham orcas rodando à espera (Rosero, 2011, citado por outro). Aqui a fundura é o abrigo: elas só pegam perto da superfície
 const RASO=3.4,FUNDO=5;
 nova({id:'orca-ladra-de-linha',n:'Orcas à espera da linha',tam:'g',s:[13,15,74,18,40],onde:[5,7,10,13,16],mes:{5:[6,7,8,9,10,11,12,1,2],7:[6,7,8,9,10,11,12,1,2],10:[6,7,8],13:[1,2,3,4,5,6,7,8,9,10,11,12],16:[11,12,1,2,3,4]},hora:10,barco:3,linha:.22,quando:c=>S.boat>0&&!S.bl&&c.mar<3.2&&(!c.briga||!!briga()&&PESCA.B.kg>4&&!PESCA.treinando),pesca:{k:[.6,.3,.35,.2,.45]},arte:'fb '+ORCA},{
  ini(o){K().chama(o,ORCA);o.pac=1;o.raso=0;o.vez=0;o.tinha=0},
  f:[o=>{const{frente,bicho,olhar}=K();if(!frente(o,84,104,.45,6,0)){o.nao=1;return}const h=o.az+PI,s=Math.sin(h),c=Math.cos(h);o.lado=rd()<.5?1:-1;
    // a da frente é um macho de barbatana alta; vem reto, sem desviar
    [[0,0,1.08],[-5,-11,.95],[6,-15,.92],[1,-21,.7]].slice(0,S.boat<2?3:4).forEach(([l,f,e],i)=>{const b=bicho(o,ORCA,{x:o.x+c*l+s*f,z:o.z-s*l+c*f,rumo:h,fundo:1,escala:e,macho:i==0});if(b){b.o0=i;b.nada(h,6.3,.85)}})},
   // reduzem e passam a rodar largo, com calma
   o=>{const B=briga();o.b.forEach((b,i)=>vivo(b)&&o.q.roda(o,b,i));if(B)K().depois(2.5,()=>{const B=briga();if(B)assusta(B)})},
   null,
   o=>{const{olhar,pelo,dist,aves,depois}=K(),L=o.b.filter(vivo),a=olhar();
    if(o.pego){// as outras chegam para dividir, e as gaivotas também
      const l=o.ladra;o.av=aves(o,5,o.px,o.pz,{r:6,alt:5,perto:1});L.forEach((b,i)=>{if(b!=l)depois(.8+i,()=>vivo(b)&&vivo(l)&&b.faz('cerca',{em:{get x(){return l.E[X]},get z(){return l.E[Z]}},r:7+i*1.5,lado:i%2?1:-1,vel:3.4,fundo:.9,t:9}))})}
    else if(o.venceu&&L.length){const b=L.reduce((p,q)=>dist(q.E[X],q.E[Z])<dist(p.E[X],p.E[Z])?q:p);b.faz('espia',{quanto:.26,t:5.5})}
    o.h=a+o.lado*rd(.3,.6)},
   o=>{for(const b of o.b)if(vivo(b))b.respira({rumo:o.h+rd(-.1,.1),vel:3})}],
  roda(o,b,i){const B=briga(),r=Math.max(borda()+4,B3[S.boat].zf*.6+B3[S.boat].b+9)+(B&&-B.p[1]>FUNDO?5:0)+i*3.2;b.faz('cerca',{em:barco,r,lado:o.lado,vel:2.5+NAV.vel*.6,fundo:.85,rol:.25,t:rd(9,14)})},
  p(o,dt,i,u){const{dist,rumo,treme,vol,ouve,gotas,alto}=K(),L=o.b.filter(vivo);if(i>2)o.segura=0;if(!L.length)return;const B=briga();
   // o peixe subiu ao barco: a pessoa ganhou a corrida
   if(o.tinha&&!B){o.tinha=0;if(PESCA.conves||G.st=='mao')o.venceu=1}if(B)o.tinha=1;
   if(!i){for(const b of L){if(b.livre||b.nome=='nada')b.c.rumo=rumo(b.E[X],b.E[Z])+PI;if(b.o0==0&&o.t>4&&!o.s1){o.s1=1;b.respira({rumo:rumo(b.E[X],b.E[Z])+PI,vel:6,fundo:.9})}else if(b.livre)b.nada(rumo(b.E[X],b.E[Z])+PI,6.3,.85)}
    const d=Math.min(...L.map(b=>dist(b.E[X],b.E[Z])));o.segura=d>34&&o.ti<24?1:0;if(d<30&&o.ti>7)D().pula(o.e,1);return}
   if(i<3)for(const b of L)if(b.livre)o.q.roda(o,b,b.o0);
   if(i==2){
    if(o.pego){// a linha pesa como nunca e sacode; depois volta leve
      const l=o.ladra;if(B&&vivo(l)&&o.tp<1.8){o.tp+=dt;const p=daBoca(l),h=l.E[H];for(let k=0;k<3;k++)B.p[k]=p[k];B.v[0]=Math.sin(h)*l.U;B.v[1]=0;B.v[2]=Math.cos(h)*l.U;if(Math.random()<dt*7)treme('c');if(Math.random()<dt*9)gotas(p[0]+OFF.x,p[2]+OFF.z,4,2.6,.6)}
      else{if(B&&o.tp>=1.8)PESCA.rouba('orca');o.px=l.E[X];o.pz=l.E[Z];D().pula(o.e,3)}return}
    if(!B){o.pac-=dt/(o.venceu?16:46);if(o.pac<=0&&o.ti>8)D().pula(o.e,3);return}
    const f=-B.p[1],bote=o.ladra&&vivo(o.ladra)&&o.ladra.nome=='ladra'&&!o.ladra.livre;
    // com medo e com linha para levar, ele desce
    if(B.T<B.lo*.45&&!B.ar&&f<14)B.v[1]-=1.3*dt;
    if(f<RASO)o.raso+=B.dh<31?dt:-Math.min(o.raso,dt);else if(f>FUNDO){o.raso=0;o.pac-=dt/(B.dh>45?85:46)}else o.raso=Math.max(0,o.raso-dt*.4);
    if((o.med=(o.med===undefined?rd(5,9):o.med)-dt)<0){o.med=rd(8,15);if(f<8)assusta(B)}
    if(!bote&&o.raso>2.4&&o.ti>4&&(o.calma=(o.calma||0)-dt)<0){const P=[B.p[0]+OFF.x,B.p[2]+OFF.z],b=o.ladra=L.filter(b=>b.o0<3).sort((a,b)=>Math.hypot(a.E[X]-P[0],a.E[Z]-P[1])-Math.hypot(b.E[X]-P[0],b.E[Z]-P[1]))[0];if(b){o.vez++;o.calma=4;assusta(B);
     b.faz('ladra',{em:()=>{const B=briga();return B?[B.p[0]+OFF.x,B.p[1],B.p[2]+OFF.z]:null},desiste:()=>{const B=briga();return!B||B.p[1]<-FUNDO-.5||B.dh>40},aoPegar:b=>{o.pego=1;o.tp=0;const x=b.nx[0],z=b.nx[2];SIN.redemoinho(x,z,1.9,1);SIN.espuma(x,z,1.4,4,1);SIN.anel(x,z,3.4,2.4,1);gotas(x,z,30,4.2,1.2);ouve(x,z,d=>SND.tapa(vol(d,30)*alto()));treme('P');SND.creak()}})}}
    if(o.pac<=0&&!bote){o.largou=1;D().pula(o.e,3)}
    o.segura=o.ti>66&&o.ti<150&&o.pac>0?1:0}
   if(i>=3)for(const b of L)if(b.livre)b.respira({rumo:o.h+rd(-.12,.12),vel:i>3?3:2.2})}});
 return{get folga(){return folga},set folga(v){folga=v},guina,doBarco}})();
