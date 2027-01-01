// Grandes encontros com orcas (GRANDES, veja grandes.js). O estudo com as fontes está em docs/bichos-grandes.md.
// O que elas fazem vem do estudo; tempos, distâncias, forças e quanto o barco gira são ajuste do jogo.
// Cada cena entra por GRANDES.nova({...ficha},{...cena}).
//   ORCAS.folga  o leme que ficou com jogo depois da orca: puxa para um lado até a próxima viagem ou a troca de barco. Nunca vai para o save
const ORCAS=(()=>{
 const PI=Math.PI,X=0,Y=1,Z=2,H=3,P=4,R=5,ORCA='orcinus-orca',{nova,leva,rd,cl,gira}=GRANDES,K=()=>CENAS.kit,D=()=>CENAS.diretor,vivo=b=>!!b&&!b.fim&&!b.morre,mi=(a,b,t)=>a+(b-a)*t;
 // o meio do casco, para quem roda em volta: no navio a pessoa fica bem à frente dele
 const meioB=()=>(B3[S.boat].za+B3[S.boat].zf)/2,barco={get x(){return OFF.x+Math.sin(FP.st.yaw)*meioB()},get z(){return OFF.z+Math.cos(FP.st.yaw)*meioB()}},volta0=()=>(B3[S.boat].zf-B3[S.boat].za)/2+5.5;
 // ponto do barco no mundo: l para a direita, f para a proa
 const doBarco=(l,f,y=0)=>{const p=FP.casco([l,y,f]);return[p[0]+OFF.x,p[2]+OFF.z]};
 // onde o bicho está visto do barco: [direita, frente]
 const noBarco=b=>{const s=Math.sin(FP.st.yaw),c=Math.cos(FP.st.yaw),x=b.E[X]-OFF.x,z=b.E[Z]-OFF.z;return[x*c-z*s,x*s+z*c]};
 // a que distância do meio do barco a água (com uma barbatana de 1 m) aparece por cima da borda. Na traineira e no navio a borda tapa quem passa colado
 const borda=()=>{const b=B3[S.boat];return Math.min(28,b.b+Math.max(0,b.s0-1)*b.b/(b.eye[1]-b.s0+FB().pe))};
 // o mesmo para o que boia rente à água: a que distância do meio do barco um peixe morto aparece por cima da borda, com folga para o balanço
 const tona=()=>{const b=B3[S.boat];return Math.min(28,b.b*b.eye[1]/(b.eye[1]-b.s0)+FB().tona)};
 // na traineira e no navio a proa alta tapa a água da frente até longe (na traineira, uns 37 m): o que é para ser visto fica de lado. Quem pesca virado para a popa vê bem atrás
 const vista=az=>{if(!FB().cego)return az;const v=gira(az-FP.st.yaw);return FP.st.yaw+(v<0?-1:1)*cl(Math.abs(v),.8,FB().vira?PI:1.9)};
 // quanto de casco há debaixo d'água, com sobra: nos barcos pequenos a altura da borda; o navio tem a borda alta demais para servir de medida
 const calado=()=>FB().porte>3?FP.barco.T+.6:B3[S.boat].s0;
 // o rumo mais perto de h que não passa por cima do barco: o casco com g metros de folga, até d metros à frente. Já dentro da folga, sai pelo lado mais próximo
 const porFora=(b,h,g=4.5,d=70)=>{const B=B3[S.boat],[x,z]=noBarco(b),y=FP.st.yaw,l=B.b+g,z0=B.za-g,z1=B.zf+g,f=[z1-z,l-x,z-z0,l+x],m=Math.min(...f);
  if(m>0){const a=y+f.indexOf(m)*PI/2;return a+cl(gira(h-a),-1.2,1.2)}
  for(let i=0;i<46;i++){const a=h+(i%2?1:-1)*Math.ceil(i/2)*.14,s=Math.sin(a-y)||1e-9,c=Math.cos(a-y)||1e-9,u=(-l-x)/s,v=(l-x)/s,p=(z0-z)/c,q=(z1-z)/c,e=Math.max(Math.min(u,v),Math.min(p,q));if(e<0||e>d||e>Math.min(Math.max(u,v),Math.max(p,q)))return a}
  return h};
 // o rumo mais perto de h com água livre até longe: pedra e ilha no caminho empurrariam o grupo de volta para o barco
 const saida=h=>{const{agua}=K();for(let i=0;i<24;i++){const a=h+(i%2?1:-1)*Math.ceil(i/2)*.26,s=Math.sin(a),c=Math.cos(a);if([12,24,36,50].every(r=>[-11,0,11].every(l=>agua(s*r+c*l,c*r-s*l,3))))return a}return h};
 // sopro de quem não se vê: só a nuvem e o som
 function bufo(x,z,L,h=2.4,v=1){const{ouve,vol}=K();for(let i=0;i<16;i++)NEVOA.sopra(x+rd(-.15,.15),.2,z+rd(-.15,.15),{vx:rd(-.35,.35),vz:rd(-.35,.35),vy:h*rd(1.1,2.1),g:2.2,r:.14,dr:.55,d:rd(1,1.9),a:.55,c:[.93,.96,.98]});SIN.anel(x,z,1.4,1.8,.8);ouve(x,z,d=>SND.sopro(L,vol(d,30)*v))}

 // ir embora de quem está de pé na água: primeiro afunda e se deita. Mandar nadar direto a jogaria metros para fora
 BICHOS._.CENA.baixa=function*(b,o){const F=BICHOS._.fer,c=b.c;F.naPose(b,3);b.preso=1;c.k=1.3;c.kv=2;c.incl=0;c.p=-.15;c.dy=-b.L*.55;b.boca=0;b.dob=[0,0,0,0];b.dol=[0,0,0,0];b.leq=0;yield*F.esp(2);yield*BICHOS._.CENA.nada(b,o)};
 const larga=(b,rumo,vel,fundo)=>{if(b.modo=='pose'&&b.E[P]>.35){b.faz('baixa',{rumo,vel,fundo});b.nome='nada'}else b.nada(rumo,vel,fundo)};
 // quem põe a cabeça para fora no fim: a mais perto que esteja nadando, a mais de m metros do casco. Se uma já está de pé, basta ela
 const olheiro=(L,m,q)=>{if(L.some(b=>b.nome=='espia'&&!b.livre))return;const d=b=>BICHOS.doCasco(b.E[X],b.E[Z]),b=L.filter(b=>b.modo=='nado'&&d(b)>m).sort((a,b)=>d(a)-d(b))[0];if(b)b.faz('espia',q)};
 // passa de lado, ao comprido do barco, vindo de onde estiver: primeiro acha a ponta de onde vem, por fora, depois segue rente (o 'lado' de bichos.js sozinho corta o casco se ela não estiver já ao lado)
 BICHOS._.CENA.passa=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,L}=b,B=B3[S.boat],q=noBarco(b),y=FP.st.yaw,s=q[0]>0?1:-1,f=Math.abs(q[1])>B.zf?Math.sign(q[1]):Math.cos(b.E[H]-y)>0?-1:1,af=B.b+b.wn[3]+(o.af||1.6)+L*.06;F.solta(b);F.nadando(b);b.preso=1;c.ac=1.4;
  const vai=()=>FP.st.yaw+(f>0?PI:0),lon=(f>0?B.zf:-B.za)+L*.55;
  for(let t=0;t<18;t+=DT){const p=doBarco(s*(af+1),f*lon),dx=p[0]-E[X],dz=p[1]-E[Z],n=noBarco(b),a=Math.abs(n[0]);if(Math.hypot(dx,dz)<L*.4||a>af-.6&&a<af+2.5&&Math.abs(gira(E[H]-vai()))<.45)break;c.rumo=porFora(b,Math.atan2(dx,dz),af-B.b+.5,Math.hypot(dx,dz));{const e=BICHOS.doCasco(E[X],E[Z]);const v=e<11&&Math.abs(gira(porFora(b,E[H],1.6,12)-E[H]))>.01;c.curva=v?.2:e<14?.3:.6;c.vel=o.vel*(v?.6:e<14?.85:1.1)}c.y=-(o.fundo||.4)-.6;yield}
  // a volta final é fechada: com o raio comum a barriga dela entraria no casco
  const g=BICHOS._.CENA.lado(b,{...o,rumo:vai(),lado:f>0?-s:s});let t=0;while(!g.next().done){if((t+=DT)<5)c.curva=.4;yield}};

 // ---------- Quem mexe no leme e na proa sem ser a pessoa ----------
 // Fundeado, o casco não vira com força nenhuma (casco.js, solto falso): a guinada anda aqui, com a mesma inércia e o mesmo atrito de lá
 let gw=0;                                                             // f.guina: rad/s que uma batida comum dá em cada barco. No navio quase nada
 function guina(k,f=1){const B=FP.barco,w=FB().guina*f*k,d=.9;if(LEME.movel){const b=B3[S.boat],h=B.h,N=-w*(B.I6+B.A6)/(-b.za*.637*d);leva([0,-.2,b.za],Math.cos(h)*N,0,-Math.sin(h)*N,d)}else gw=cl(gw+w,-.7,.7)}
 function proa(dt){if(!gw)return;const B=FP.barco;if(FB().remo||LEME.movel){gw=0;return}B.h+=gw*dt;gw-=gw*(.2+.4*Math.abs(gw))*dt*1.6;if(Math.abs(gw)<.002)gw=0}
 // a roda vai para onde a orca manda. Quem segura sente a mão ser levada
 const roda=(l,dt,k=9)=>{const L=LEME.L;L.leme+=(cl(l,-1,1)-L.leme)*Math.min(1,dt*k);L.roda=L.leme*2.4};

 // ---------- O leme com folga ----------
 let folga=null;
 function puxa(dt){const f=folga;if(!f)return;if(f.b!=S.boat||f.e!=S.env||f.s!=S.saida){folga=null;return}if(!NAV.remo||!LEME.movel)return;const B=FP.barco,s=Math.sin(B.h),c=Math.cos(B.h),u=(B.vx-B.wx)*s+(B.vz-B.wz)*c,N=-f.l*f.k*B.m0*(.30*u*Math.abs(u)+.25*Math.max(0,LEME.gas)),p=FP.casco([0,-B.T*.5,B3[S.boat].za]);
  B.forca(p[0],p[1]-B.y,p[2],N*c,0,-N*s);LEME.L.roda+=Math.sin(G.t*2.3)*.09*Math.min(1,u)*f.k;f.r-=dt*Math.min(1,Math.abs(u));if(f.r<0){f.r=rd(7,15);SND.creak()}}
 const passo0=GRANDES.passo;GRANDES.passo=dt=>{passo0(dt);if(G.st!='menu'){proa(dt);puxa(dt)}};

 // ---------- A orca que segura o leme ----------
 // Golfo de Cádiz e Gibraltar de abril a agosto; depois elas sobem para Portugal e a Galícia, até o outono (GTOA; MITECO). Quase sempre com veleiro andando a uns 6 nós; parado é raro. O 14 do jogo é o Atlântico Norte inteiro: aqui vale pela Galícia. No Brasil não achei registro.
 // O nome certo é brincadeira ou costume do grupo: ninguém sabe o motivo. Duas autoridades dão conselhos contrários (parar e soltar o leme; seguir devagar para o raso): o jogo deixa as duas valerem e não diz qual é a certa.
 nova({id:'orca-no-leme',n:'Orcas no leme',tam:'g',s:[15,24,64,30,46],onde:[10,14],mes:{10:[4,5,6,7,8],14:[8,9,10]},hora:12,barco:1,h:1.2,quando:c=>!FB().remo&&!S.bl&&c.mar<2.6&&c.hora>6.5&&c.hora<20,pesca:{k:[.7,.3,.1,.5,.9]},arte:'Sb '+ORCA},{
  ini(o){K().chama(o,ORCA);o.q1=1;o.forte=1;o.bat=0;o.teve=0;o.lento=rd()<.55;o.lado=rd()<.5?1:-1;o.vez=0;o.x=OFF.x;o.z=OFF.z},
  f:[o=>{},
   // passam caladas dos dois lados, de trás para a frente, e uma por baixo, de barriga para cima
   o=>{const{bicho,depois,agua}=K(),n=FB().porte>2?4:3,h=FP.st.yaw,b3=B3[S.boat];for(let i=0;i<n;i++){const[x,z]=doBarco((i%2?-1:1)*o.lado*(b3.b+3+i*2),b3.za-26-i*7);const b=bicho(o,ORCA,{x,z,rumo:h,fundo:4,escala:i==1?.86:rd(.94,1.02),macho:i==0});if(b){b.o0=i;b.nada(h,4.2+NAV.vel,3)}}if(!o.b.length){o.nao=1;return}
    const v=()=>3.1+NAV.vel;const af=Math.max(2.4,borda()-b3.b+.6);o.b[0].faz('lado',{lado:o.lado,af,longe:0,vel:v()+.7,t:15});if(o.b[1])depois(4,()=>vivo(o.b[1])&&o.b[1].faz('lado',{lado:-o.lado,af:af+.8,vel:v(),t:15}));if(o.b[2])depois(7.5,()=>{if(vivo(o.b[2])&&BICHOS.doCasco(o.b[2].E[X],o.b[2].E[Z])>3+b3.s0*2.4){o.b[2].faz('debaixo',{rumo:FP.st.yaw,rol:o.lado*2.6,vel:2.6+NAV.vel})}})},
   null,
   // perderam a graça: uma ainda olha, e todas vão embora pela frente de quem olha
   o=>{const{olhar,pelo}=K(),L=o.b.filter(vivo);LEME.L.leme*=.5;if(!L.length)return;const a=vista(olhar());o.h=saida(a+o.lado*.55);
    L.forEach((b,i)=>{b.para=pelo(o,a+o.lado*(-.3+i*.16),Math.max(19,borda()+4)+i*3.5);b.nada(porFora(b,Math.atan2(b.para[0]-b.E[X],b.para[1]-b.E[Z])),3.3,1.6)});
    // o que fica no leme: quem soltou tem metade da chance de sair sem nada (GTOA: só metade dos barcos sofre algum estrago)
    if(o.bat&&(o.teve>6||rd()<.5))folga={k:o.teve>6?.4:.24,l:o.lado*(rd()<.5?1:-1),b:S.boat,e:S.env,s:S.saida,r:4}},
   o=>{for(const b of o.b)if(vivo(b)&&b.modo!='pose')b.respira({rumo:porFora(b,o.h+rd(-.1,.1)),vel:2.6})}],
  // a batida: o som vem pelo casco, a popa vai para o lado e a roda gira sozinha
  bate(o,k,i){const{treme,gotas,alto,ouve}=K(),b=B3[S.boat],f=o.forte*(i==1?1.15:1)*rd(.85,1.1),g=Math.min(1,f*.7),[x,z]=doBarco(-k*.4,b.za-.4),B=FP.barco;o.bat++;o.ult=o.t;
   guina(-k,f);const N=B.m0*(FB().porte>3?.25:1.5)*f;leva([-k*b.b*.7,0,b.za],0,N,0,.32);
   SND.oco(.75*g*alto()+.15,b.za);SND.toc(.7*g*alto(),b.za);LEGENDA.diz('pancada no leme',x-OFF.x,z-OFF.z,3);K().depois(.18,()=>{SND.creak();SND.raspa&&FB().porte<4&&f>1.1&&SND.raspa()});treme(f>1.25?'Q':'P');
   SIN.redemoinho(x,z,1.1+b.b*.3,1);SIN.espuma(x,z,.7+b.b*.2,3,.8);SIN.anel(x,z,1.6+b.b*.4,2.2,1);gotas(x,z,8+g*10,2.4,.9);
   o.lm=k*cl(.6*f,.5,1);o.seg=rd(1.3,2.4)},
  p(o,dt,i,u){const{treme,olhar,dist,rumo,alto,depois}=K(),b3=B3[S.boat];if(FB().remo){if(i<3)D().pula(o.e,4);return}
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
    L.forEach((b,j)=>{if(b==o.prox||/^(leme|cerca|debaixo|rente)$/.test(b.nome)&&!b.livre)return;const e=BICHOS.doCasco(b.E[X],b.E[Z]),baixo=b.nome=='cerca'&&e<28&&e>4+b3.s0*2.4&&rd()<.35,q=noBarco(b);
     if(b.nome=='leme'&&b3.za-q[1]<9){b.nada(FP.st.yaw+PI+(q[0]>0?-.7:.7),4,2.4);b.nome='leme';b.livre=false;depois(2.6,()=>{if(vivo(b))b.livre=true;b.nome='saiu'});return}
     // passa por baixo, no fundo de verdade: com a fundura da roda ela atravessaria o casco
     if(baixo)b.faz('rente',{rol:rd()<.5?2.4:-2.4,vel:2.8+NAV.vel*.8});else b.faz('cerca',{em:barco,r:Math.max(Math.max(-b3.za,b3.zf)*.55+b3.b+7,borda()+3)+j*2.4,lado:q[0]*(q[1]>0?1:-1)>0?1:-1,vel:2.8+NAV.vel*.6,fundo:.9,rol:.5,t:rd(12,20)})});
    // a mão da pessoa sente o leme mesmo entre uma batida e outra
    if(bate&&o.seg<=0&&Math.random()<dt*.35){o.seg=.5;o.lm=rd(-.3,.3)+LEME.L.leme*.6;SND.creak();treme('c')}}
   if(i==3)for(const b of o.b)if(vivo(b)){if(!b.para){if(b.livre)b.respira({rumo:porFora(b,o.h+rd(-.12,.12)),vel:1.7});continue}
    const dx=b.para[0]-b.E[X],dz=b.para[1]-b.E[Z],d=Math.hypot(dx,dz);b.c.rumo=porFora(b,Math.atan2(dx,dz));
    // a primeira que chega à vista põe a cabeça para fora e olha; as outras passam respirando
    if(!o.olhou&&o.ti>3&&BICHOS.doCasco(b.E[X],b.E[Z])>Math.max(7,borda()-b3.b)&&Math.abs(gira(rumo(b.E[X],b.E[Z])-olhar()))<.75){o.olhou=1;b.para=0;b.faz('espia',{quanto:.27,t:5})}
    else if(d<4||o.ti>13){b.para=0;b.respira({rumo:porFora(b,o.h),vel:1.6})}}
   if(i==4){for(const b of o.b)if(vivo(b)&&b.livre)b.respira({rumo:porFora(b,o.h+rd(-.12,.12)),vel:2.8});if(folga&&!o.s4&&o.ti>6){o.s4=1;SND.creak();treme('c')}}},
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
 // No Mar de Bering os pescadores esperam horas ou mudam de lugar. Perto da Antártida é merluza-negra. Num estudo de lá, 45% delas rodavam os barcos à espera da fisgada (Rosero, 2011, citado pelo relatório do IEO). Aqui a fundura é o abrigo: elas só pegam perto da superfície
 const RASO=3.4,FUNDO=5;
 nova({id:'orca-ladra-de-linha',n:'Orcas à espera da linha',tam:'g',s:[13,15,74,18,40],onde:[5,7,10,13,16],mes:{5:[6,7,8,9,10,11,12,1,2],7:[6,7,8,9,10,11,12,1,2],10:[6,7,8],13:[1,2,3,4,5,6,7,8,9,10,11,12],16:[11,12,1,2,3,4]},hora:10,barco:3,linha:.22,quando:c=>FB().porte>0&&!S.bl&&c.mar<3.2&&(!c.briga||!!briga()&&PESCA.B.kg>4&&!PESCA.treinando),pesca:{k:[.6,.3,.35,.2,.45]},arte:'fb '+ORCA},{
  ini(o){K().chama(o,ORCA);o.pac=1;o.raso=0;o.vez=0;o.tinha=0},
  f:[o=>{const{frente,bicho,olhar}=K();if(!frente(o,84,104,.45,6,0)){o.nao=1;return}const h=o.az+PI,s=Math.sin(h),c=Math.cos(h);o.lado=rd()<.5?1:-1;
    // a da frente é um macho de barbatana alta; vem reto, sem desviar
    [[0,0,1.08],[-5,-11,.95],[6,-15,.92],[1,-21,.7]].slice(0,FB().porte<2?3:4).forEach(([l,f,e],i)=>{const b=bicho(o,ORCA,{x:o.x+c*l+s*f,z:o.z-s*l+c*f,rumo:h,fundo:1,escala:e,macho:i==0});if(b){b.o0=i;b.nada(h,6.3,.85)}})},
   // reduzem e passam a rodar largo, com calma
   o=>{const B=briga();o.b.forEach((b,i)=>vivo(b)&&o.q.roda(o,b,i));if(B)K().depois(2.5,()=>{const B=briga();if(B)assusta(B)})},
   null,
   o=>{const{olhar,pelo,dist,aves,depois}=K(),L=o.b.filter(vivo),a=olhar();
    if(o.pego){// as outras chegam para dividir, e as gaivotas também
      const l=o.ladra;o.av=aves(o,5,o.px,o.pz,{r:6,alt:5,perto:1});L.forEach((b,i)=>{if(b!=l)depois(.8+i,()=>vivo(b)&&vivo(l)&&b.faz('cerca',{em:{get x(){return l.E[X]},get z(){return l.E[Z]}},r:7+i*1.5,lado:i%2?1:-1,vel:3.4,fundo:.9,t:9}))})}
    else if(o.venceu)olheiro(L,Math.max(5,borda()-B3[S.boat].b),{quanto:.26,t:5.5});
    o.h=saida(a+o.lado*rd(.3,.6))},
   o=>{for(const b of o.b)if(vivo(b)&&b.modo!='pose')b.respira({rumo:porFora(b,o.h+rd(-.1,.1)),vel:3})}],
  roda(o,b,i){const B=briga(),r=Math.max(borda()+4,B3[S.boat].zf*.6+B3[S.boat].b+9,volta0())+(B&&-B.p[1]>FUNDO?5:0)+i*3.2;b.faz('cerca',{em:barco,r,lado:o.lado,vel:2.5+NAV.vel*.6,fundo:.85,rol:.25,t:rd(9,14)})},
  p(o,dt,i,u){const{dist,rumo,treme,vol,ouve,gotas,alto}=K(),L=o.b.filter(vivo);if(i>2)o.segura=0;if(!L.length)return;const B=briga();
   // o peixe subiu ao barco: a pessoa ganhou a corrida
   if(o.tinha&&!B&&!(G.st=='fight'&&PESCA.B)){o.tinha=0;if(PESCA.conves||G.st=='mao')o.venceu=1}if(B)o.tinha=1;
   if(!i){for(const b of L){if(b.livre||b.nome=='nada')b.c.rumo=rumo(b.E[X],b.E[Z])+PI;if(b.o0==0&&o.t>4&&!o.s1){o.s1=1;b.respira({rumo:rumo(b.E[X],b.E[Z])+PI,vel:6,fundo:.9})}else if(b.livre)b.nada(rumo(b.E[X],b.E[Z])+PI,6.3,.85)}
    const d=Math.min(...L.map(b=>dist(b.E[X],b.E[Z])));o.segura=d>34&&o.ti<24?1:0;if(d<30&&o.ti>7)D().pula(o.e,1);return}
   if(i<3)for(const b of L)if(b.livre)o.q.roda(o,b,b.o0);
   if(i==2){
    if(o.pego){// a linha pesa como nunca e sacode; depois volta leve
      const l=o.ladra;if(B&&vivo(l)&&o.tp<1.8){o.tp+=dt;const p=daBoca(l),h=l.E[H];for(let k=0;k<3;k++)B.p[k]=p[k];B.v[0]=Math.sin(h)*l.U;B.v[1]=0;B.v[2]=Math.cos(h)*l.U;for(const k of['ras','sol','abre'])if(B[k]>.9)B[k]=.9;/* quem tira o anzol é ela */if(Math.random()<dt*7)treme('c');if(Math.random()<dt*9)gotas(p[0]+OFF.x,p[2]+OFF.z,4,2.6,.6)}
      else{if(B&&o.tp>=1.8)PESCA.rouba('orca');o.px=l.E[X];o.pz=l.E[Z];D().pula(o.e,3)}return}
    if(!B){o.pac-=dt/(o.venceu?16:46);if(o.pac<=0&&o.ti>8)D().pula(o.e,3);return}
    const f=-B.p[1],bote=o.ladra&&vivo(o.ladra)&&o.ladra.nome=='ladra'&&!o.ladra.livre;
    // com medo ele quer o fundo. Quem para de recolher deixa: ele mergulha quase reto e, lá embaixo, sossega
    o.larga=G.held?0:(o.larga||0)+dt;
    if(o.larga>.8&&!B.ar&&!B.preso){if(f<FUNDO+3){B.pit=Math.min(B.pit,-1.1);B.v[1]-=1.6*dt}else if(!/descansa|entregue/.test(B.plano)&&(o.sos=(o.sos||0)-dt)<0){o.sos=rd(3,6);B.vai('descansa');B.tp=rd(3,5)}}
    if(f<RASO)o.raso+=B.dh<31?dt:-Math.min(o.raso,dt);else if(f>FUNDO){o.raso=0;o.pac-=dt/48}else o.raso=Math.max(0,o.raso-dt*.4);
    if((o.med=(o.med===undefined?rd(5,9):o.med)-dt)<0){o.med=rd(8,15);if(f<8)assusta(B)}
    if(!bote&&o.raso>2.4&&o.ti>4&&(o.calma=(o.calma||0)-dt)<0){const P=[B.p[0]+OFF.x,B.p[2]+OFF.z],b=o.ladra=L.filter(b=>b.o0<3).sort((a,b)=>Math.hypot(a.E[X]-P[0],a.E[Z]-P[1])-Math.hypot(b.E[X]-P[0],b.E[Z]-P[1]))[0];if(b){o.vez++;o.calma=4;assusta(B);
     b.faz('ladra',{em:()=>{const B=briga();return B?[B.p[0]+OFF.x,B.p[1],B.p[2]+OFF.z]:null},desiste:()=>{const B=briga();return!B||B.p[1]<-FUNDO-.5||B.dh>40},aoPegar:b=>{o.pego=1;o.tp=0;const x=b.nx[0],z=b.nx[2];SIN.redemoinho(x,z,1.9,1);SIN.espuma(x,z,1.4,4,1);SIN.anel(x,z,3.4,2.4,1);gotas(x,z,30,4.2,1.2);ouve(x,z,d=>SND.tapa(vol(d,30)*alto()));treme('P');SND.creak()}})}}
    if(o.pac<=0&&!bote){o.largou=1;D().pula(o.e,3)}
    o.segura=o.ti>66&&o.ti<150&&o.pac>0?1:0}
   if(i>=3)for(const b of L)if(b.livre)b.respira({rumo:porFora(b,o.h+rd(-.12,.12)),vel:i>3?3:2.2})}});

 // ---------- Formas simples ----------
 // corpo de seções ovais ao longo de z (focinho em +): [z, meia largura, altura para cima, altura para baixo, cor de cima, cor de baixo]
 const corpo=(k,S,n=10)=>{const P=(s,j)=>{const a=j/n*2*PI,y=Math.cos(a);return[Math.sin(a)*s[1],y*(y>0?s[2]:s[3]),s[0]]};for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const y=Math.cos((j+.5)/n*2*PI);k.quad(P(S[i],j),P(S[i],j+1),P(S[i+1],j+1),P(S[i+1],j),y>-.15?S[i][4]:S[i][5])}};
 const lamina=(k,l,h)=>{for(let i=1;i<l.length-1;i++){const[a,b,c]=[l[0],l[i],l[i+1]];k.quad(a,b,c,c,h);k.quad(c,c,b,a,h)}};
 // baleia-piloto vista de longe: cabeça redonda, dorsal baixa, larga e bem na frente. 5,4 m
 COISAS.malhas.dorso=k=>{const p='#15181c',q='#262b31';corpo(k,[[2.7,.1,.12,.16,p,p],[2.5,.3,.34,.3,p,p],[2.1,.4,.42,.34,p,p],[1.3,.46,.44,.42,p,p],[.3,.46,.42,.44,q,p],[-.8,.32,.32,.36,q,p],[-1.8,.15,.22,.24,p,p],[-2.5,.05,.12,.12,p,p]],9);lamina(k,[[0,.36,1.15],[0,.66,.75],[0,.86,.25],[0,.82,.02],[0,.6,.02],[0,.36,-.1]],p);lamina(k,[[0,.02,-2.35],[-.62,.03,-2.85],[0,.03,-2.72],[.62,.03,-2.85]],p)};

 // nado de corrida: o corpo faz arcos rente à superfície e sai inteiro ou só o dorso. rumo() e vel() mandam a cada passo; alto: o arco, em corpos; tom: quanto tempo dura cada um; t: por quanto tempo
 BICHOS._.CENA.corre=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,L}=b;F.solta(b);F.nadando(b);const B3s=B3[S.boat],livra=h=>{const x=E[X]-OFF.x,z=E[Z]-OFF.z,a=Math.atan2(x,z),g=gira(h-a);return Math.hypot(x,z)<Math.max(B3s.zf*.7,B3s.b+2)+L*.75+3&&Math.abs(g)>1.25?a+Math.sign(g)*1.2:h};let t=0,h=o.rumo(),v=o.vel();c.rumo=h;c.vel=v;c.ac=1.5;c.y=-L*.1;while(t<5&&(E[Y]<-L*.22||Math.abs(gira(E[H]-h))>.5)){t+=DT;h=o.rumo();c.rumo=livra(o.volta!==undefined&&Math.abs(gira(E[H]-h))>1.4?o.volta:h);c.vel=o.vel();yield}
  F.naPose(b,2);b.preso=1;c.k=4;c.kv=26;c.incl=0;c.px=E[X]+Math.sin(E[H])*v/4;c.pz=E[Z]+Math.cos(E[H])*v/4;b.forca=.28;b.fk=2;const A=L*(o.alto||.12),P=o.tom||2.5;let f=-PI/2,n=0,q=0;
  for(t=0;t<(o.t||1e9);t+=DT){h=livra(o.rumo());v+=(o.vel()-v)*DT*1.5;f+=2*PI/P*DT;b.U=v;c.h=h;c.px+=Math.sin(E[H])*v*DT;c.pz+=Math.cos(E[H])*v*DT;const y=Math.sin(f),a=A*cl(Math.pow(v/4,1.5),.2,1);c.dy=-L*(o.base===undefined?.045:o.base)+a*y;c.p=Math.atan(a*2*PI/P*Math.cos(f)/v)*1.1;
   const g=Math.floor((f-.2)/(2*PI));if(g>n){n=g;b.quer=1}const e=Math.floor((f-2.2)/(2*PI));if(e>q){q=e;if(b.D<120){const x=b.nx[3],z=b.nx[5];SIN.espuma(x,z,L*.13,rd(2,3.2),.7);if(A>L*.1&&b.D<70)K().gotas(x,z,8,2.6,b.wn[2])}}
   if((b.olh=(b.olh||0)-DT)<0){b.olh=.3;if(!F.limpo(E[X]+Math.sin(E[H])*L*2.6,E[Z]+Math.cos(E[H])*L*2.6,3)){b.barrou=1;break}}yield}
  F.solta(b);F.nadando(b);b.U=v};

 // ---------- As baleias-piloto que mandam as orcas embora ----------
 // Islândia, verão: as pilotos chegam em frente larga e as orcas param tudo e saem. Em 68% das vezes saem com calma; em 28% vira corrida, os dois grupos aos saltos baixos (orcas a 8 a 13,5 nós, medido uma vez). Na corrida, 85 pilotos em média (40 a 150, só 5 casos). Também visto em Gibraltar (o mês de lá é suposição). Ninguém sabe o motivo.
 // Muita gente na água pesa na TV: cinco têm o corpo inteiro e nadam na ponta de cá; o resto da fileira é a forma simples de cima
 const PILOTO='globicephala-melas';
 nova({id:'piloto-expulsa-orca',n:'Baleias-piloto contra orcas',tam:'g',s:[15,19,30,20,24],onde:[14,10],mes:{14:[6,7,8,9],10:[6,7,8]},hora:11,barco:3,quando:c=>c.mar<2.8&&c.hora>5&&c.hora<21.5&&c.neblina<.4,pesca:{k:[.7,.4,.15,.3,.5]},arte:'fb '+PILOTO},{
  ini(o){const{chama}=K();chama(o,ORCA);chama(o,PILOTO)},
  f:[o=>{const{agua,olhar,bicho}=K(),q=S.bl?34:0,W=o.W=15;let ok=0;
    // por onde a fileira passa: na frente de quem olha, com a ponta de cá a uns 14 m do barco
    for(let i=0;i<60&&!ok;i++){const l=o.lado=(i%2?-1:1)*(rd()<.5?1:-1),a=vista(olhar())+rd(-.2,.2)*(1+i*.05),h=o.h=a+l*(PI/2+rd(.12,.35)),d=Math.max(14,borda()+3)+W+q,s=Math.sin(h),c=Math.cos(h),x=Math.sin(a)*d,z=Math.cos(a)*d;o.px=x+OFF.x;o.pz=z+OFF.z;o.az=a;ok=(i<40?[-190,-150,-90,-45,0,45,90,140]:[-150,-90,-45,0,45,90]).every(u=>[-W,0,W].every(w=>agua(x+s*u+c*w,z+c*u-s*w,5)||Math.abs(u)>95&&w))}
    if(!ok){o.nao=1;return}o.x=o.px;o.z=o.pz;o.corrida=rd()<.32;o.v=o.corrida?5:3.6;o.F=-o.v*46;o.va=o.v;o.dv=0;
    // as orcas já rodam por ali, comendo
    for(let i=0;i<3;i++){const p=K().pelo(o,o.az+(i-1)*.16,borda()+20+i*3+q),b=bicho(o,ORCA,{x:p[0],z:p[1],rumo:o.az+PI/2*o.lado,fundo:1.4,escala:[1.06,.94,.8][i],macho:i==0});if(b){b.o0=i;b.cen=p;o.q.come(o,b)}}},
   null,null,null,null],
  come(o,b){b.faz('cerca',{x:b.cen[0],z:b.cen[1],r:7.5,lado:o.lado,vel:2.6,fundo:.9,rol:.3,t:20})},
  // uma piloto no lugar dela da fileira: l para o lado (negativo é o de cá), r para trás
  fila(o,b){const s=Math.sin(o.h),c=Math.cos(o.h),m=-o.lado,F=()=>(b.E[X]-o.px)*s+(b.E[Z]-o.pz)*c,W=()=>m*((b.E[X]-o.px)*c-(b.E[Z]-o.pz)*s);b.faz('corre',{rumo:()=>o.h+m*cl((b.l0+o.dv-W())*.07,-.4,.4),vel:()=>cl(o.va+(o.F+b.r0-F())*.4,1.4,o.v*1.5),alto:o.corrida?.15:.055,base:o.corrida?.06:.045,tom:o.corrida?rd(2.2,2.7):rd(3.2,4.2)})},
  p(o,dt,i,u){const{dist,rumo,ouve,vol,treme,bicho,gotas,alto}=K();if(o.v===undefined)return;const h=o.h,s=Math.sin(h),c=Math.cos(h),m=-o.lado,ORC=o.b.filter(b=>b.o0!==undefined&&vivo(b)),PIL=o.b.filter(b=>b.l0!==undefined&&vivo(b)),B=briga();
   // onde a frente está agora, em metros para adiante do ponto de passagem. Depois de passar, elas sossegam
   if(o.F>22)o.va+=(2.1-o.va)*dt*.12;const f0=o.F+=o.va*dt;
   // junta e vira para o mesmo lado: de lá é que elas vêm
   const junta=(b,j)=>{const g=o.g0;b.faz('fica',{x:g[0]+c*(j-1)*3.4-s*(j%2)*1.6,z:g[1]-s*(j-1)*3.4-c*(j%2)*1.6,h:h+PI,t:60,funda:1})};
   if(!i&&o.t>8&&!o.s1){o.s1=1;o.g0=K().pelo(o,o.az,borda()+22+(S.bl?34:0));ORC.forEach(junta)}
   // o barco em cima delas: abrem caminho e, com ele longe, voltam ao que faziam
   if(i<3)for(const b of ORC){if((b.nome=='cerca'||b.nome=='fica')&&!b.foge&&BICHOS.doCasco(b.E[X],b.E[Z])<6.5)b.faz('nada',{rumo:rumo(b.E[X],b.E[Z]),vel:4.2,fundo:3,t:3});else if(b.livre&&!b.foge)o.s1?dist(...o.g0)>B3[S.boat].zf+9?junta(b,b.o0):b.respira({rumo:porFora(b,h+PI),vel:1.6}):o.q.come(o,b)}
   // assobios de muita gente, fracos, pelo casco
   if(o.t>7&&i<4){const k=cl(1-Math.abs(f0)/190,.12,1)*(i==3?1-u*.7:1);if((o.as=(o.as||0)-dt)<0){o.as=rd(.25,.9)/k;HIDRO._.assobio((.1+.32*k)*alto(),false);if(k>.3)LEGENDA.diz('assobios pelo casco',undefined,undefined,25)}}
   if(o.t>5&&!o.fila){o.fila=[];for(let j=0;j<30;j++){const w=j<8?2+j*3.1:rd(-o.W+1,o.W+12),r=j<8?rd(-1.5,1.5):-rd(5,24);o.fila.push({w,r,f:rd(9),T:rd(3,4.2),q:0,c:COISAS.poe('dorso',o.px,o.pz,{g:h,y:-4,e:rd(.74,1.08),mole:1,longe:420})})}for(const l of o.fila)o.c.push(l.c)}
   if(o.fila){const K0=o.corrida;for(const l of o.fila){l.f+=dt;const F=f0+l.r+Math.sin(o.t*.21+l.w)*1.2,w=l.w+o.dv*(1-(l.w+o.W)/60),x=o.px+s*F+m*c*w,z=o.pz+c*F-m*s*w,C=l.c,T=K0?l.T*.62:l.T,n=(l.f%T)/T;C.x=x;C.z=z;C.g=h+Math.sin(o.t*.3+l.w)*.06;if((l.te=(l.te||rd(.5))-dt)<0){l.te=.5;l.seco=!BICHOS._.fer.limpo(x,z,2)}const y=Math.sin(n*2*PI-PI/2),A=(K0?.62:.2)*cl(o.va/o.v,.4,1);
      C.y=l.seco?-9:FP.agua(x-OFF.x,z-OFF.z).y-(K0?.42:.44)+y*A;C.pe=Math.atan(A*2*PI/T*Math.cos(n*2*PI-PI/2)/o.va)*1.1;if(l.seco)continue;
      if(n<.3)l.q=0;else if(l.q==0&&n>.42){l.q=1;const d=dist(x,z);if(K0||rd()<.5)for(let j=0;j<3;j++)NEVOA.sopra(x+s*2.2,C.y+.6,z+c*2.2,{vx:rd(-.3,.3),vz:rd(-.3,.3),vy:rd(1.2,2.3),g:1.6,r:.2,dr:.6,d:rd(.8,1.5),a:.5,c:[.92,.95,.97]});if(d<70&&rd()<.5)ouve(x,z,d=>SND.sopro(4.4,vol(d,16)*.6))}
      else if(l.q==1&&n>.74){l.q=2;const d=dist(x,z);if(d<130)SIN.espuma(x+s*1.8,z+c*1.8,rd(.4,.7)*(K0?1.7:1),rd(1.8,3),K0?.8:.4);if(K0&&d<55)gotas(x+s*2.4,z+c*2.4,5,2.4,.7)}}
    SND.laco('ferve',vol(Math.hypot(f0,22),26)*(K0?.75:.4)*alto(),o.px+s*f0,o.pz+c*f0)}
   // as cinco da ponta de cá, de corpo inteiro
   if(f0>-78&&!o.cinco){o.cinco=1;for(let j=0;j<5;j++){const w=-o.W+j*3.4+rd(-.4,.4),r=-(j%2)*2.6-rd(1.4),F=f0+r,b=bicho(o,PILOTO,{x:o.px+s*F+m*c*w,z:o.pz+c*F-m*s*w,rumo:h,fundo:1.1,escala:rd(.88,1.1),macho:j==1});if(b){b.l0=w;b.r0=r;o.q.fila(o,b)}}}
   for(const b of PIL)if(!b.fora_&&b.livre){if(b.barrou)b.respira({rumo:h,vel:o.va});else o.q.fila(o,b)}
   // motor no caminho delas: a ponta de cá abre a volta. Desligou, volta
   o.dv=cl((o.dv||0)+(NAV.movel&&LEME.gas>.15&&f0<20?dt*1.6:-dt*.5),0,14);
   // as orcas largam tudo. Com calma, ou aos saltos baixos com a fileira atrás
   if(f0>(o.corrida?-46:-62)||i>1)for(const b of ORC){if(!b.foge){b.foge=1;b.livre=true;if(!b.o0)ouve(b.E[X],b.E[Z],d=>HIDRO._.orca(vol(d,30)*.5*alto()))}
     if(b.livre){if(o.corrida&&i<4&&!b.barrou)b.faz('corre',{rumo:()=>h+(b.o0-1)*.05,volta:o.az,vel:()=>6.3-b.o0*.25,alto:.13,base:.05,tom:2.7+b.o0*.2,t:rd(14,20)});else b.respira({rumo:porFora(b,h+(b.o0-1)*.09+rd(-.05,.05)),vel:i>2?3.6:4.4,depois:0})}}
   // a esteira de tanta gente bate no casco em ondas curtas, e o peixe da linha se assusta uma vez
   if(Math.abs(f0)<34&&(o.ba=(o.ba||0)-dt)<0){o.ba=rd(.7,1.3);const B=FP.barco,b3=B3[S.boat],k=1-Math.abs(f0)/34;leva([Math.sin(o.az-FP.st.yaw)>0?b3.b:-b3.b,0,rd(-1,1)],0,B.m0*.7*k*(FB().porte>3?.3:1),0,.6);if(rd()<.6)SND.slap(.18+.25*k);if(rd()<.25)treme('c')}
   if(B&&f0>-14&&!o.sus){o.sus=1;B.vai(B.A?'dispara':'corre');B.imp=1.2;treme('x')}
   // parado e calado, duas saem da fileira para olhar quem está ali. Com motor ligado, ninguém para
   if(f0>-26&&!o.s3){o.s3=1;if(CENAS.quieto>.4&&!NAV.movel&&!S.bl)PIL.sort((a,b)=>dist(a.E[X],a.E[Z])-dist(b.E[X],b.E[Z])).slice(0,2).forEach((b,j)=>{b.fora_=1;b.et=0;b.j=j})}
   for(const b of PIL)if(b.fora_){const a=rumo(b.E[X],b.E[Z]);
     if(!b.et){b.et=1;b.al=rumo(o.px,o.pz)+(b.j?.2:-.16);b.lim=o.t+13;b.livre=true}
     if(b.et==1){const p=K().pelo(o,b.al,Math.max(10.5,borda()+2)+b.j*3),dx=p[0]-b.E[X],dz=p[1]-b.E[Z];if(b.livre)b.nada(0,2,1.1);b.c.rumo=Math.atan2(dx,dz);b.c.vel=cl(Math.hypot(dx,dz)*.45,1.2,o.v);if(Math.hypot(dx,dz)<5||o.t>b.lim){b.et=2;b.faz('espia',{quanto:.27,t:6.5+b.j*2})}}
     else if(b.et==2&&b.livre){b.et=3;b.respira({rumo:porFora(b,a+PI/2*o.lado),vel:2.2})}
     else if(b.et==3&&b.livre)b.respira({rumo:porFora(b,h+rd(-.1,.1)),vel:3.2})}
   o.x=o.px+s*cl(f0,-70,70);o.z=o.pz+c*cl(f0,-70,70)},
  fim(o){for(const c of o.c)c.vai=2}});

 // peixes soltos, deitados de lado: um prateado de 75 cm e um dourado de 95 cm
 COISAS.malhas.presente=k=>{const a='#e8f0f2',b='#b9c8d0',c='#4d6678';corpo(k,[[.36,.012,.012,.012,b,b],[.3,.045,.03,.03,b,b],[.18,.088,.045,.045,a,b],[0,.1,.05,.05,a,b],[-.16,.072,.036,.036,a,b],[-.29,.022,.014,.014,a,b],[-.31,.02,.012,.012,c,c]],8);lamina(k,[[0,0,-.29],[.12,.004,-.42],[0,.004,-.36],[-.12,.004,-.42]],c);lamina(k,[[.09,.004,.06],[.165,.004,-.03],[.08,.004,-.1]],c);k.quad([.035,.044,.2],[.078,.03,.16],[.078,.03,-.12],[.035,.04,-.14],c);k.quad([-.012,.036,.29],[.012,.036,.29],[.012,.036,.265],[-.012,.036,.265],'#0c1014')};
 COISAS.malhas.dourado=k=>{const a='#d9c93a',b='#e8e2a0',c='#2f7fa0';corpo(k,[[.47,.05,.02,.02,c,b],[.42,.11,.045,.045,a,b],[.26,.125,.055,.055,a,b],[0,.1,.05,.05,a,b],[-.24,.055,.03,.03,a,b],[-.38,.022,.014,.014,a,b],[-.4,.02,.012,.012,c,c]],8);lamina(k,[[0,0,-.38],[.17,.004,-.58],[.01,.004,-.46],[-.17,.004,-.58]],a);lamina(k,[[.11,.004,.36],[.2,.004,.26],[.17,.004,0],[.05,.004,-.3]],c);k.quad([-.02,.05,.39],[.012,.05,.39],[.012,.05,.36],[-.02,.05,.36],'#0c1014')};

 // traz uma coisa na boca, solta ao lado do barco, recua e fica olhando. em(): [x,z,rumo da cara]; solta(b), pega(b): avisos; quer(): 'espera', 'busca' ou 'vai'. longe: até onde recua
 BICHOS._.CENA.oferece=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,L}=b,A=.6,f=L*.375;F.solta(b);F.nadando(b);c.curva=.5;c.ac=.8;let t=0;
  while(t<22){t+=DT;const[x,z,h]=o.em(),dx=x-Math.sin(h)*L*1.25-E[X],dz=z-Math.cos(h)*L*1.25-E[Z],d=Math.hypot(dx,dz);if(d<L*.4)break;c.rumo=Math.atan2(dx,dz);c.vel=cl(d*.4,1,2.6);c.y=-L*.15;yield}
  F.naPose(b,3);b.preso=1;c.k=.8;c.kv=2.6;c.incl=.2;b.forca=.07;b.fk=1.4;b.fd=[-.2,0,-.35];b.fe=[-.2,0,-.35];const p=(rec,a,alto)=>{const[x,z,h]=o.em(),d=f*Math.cos(a)+rec;c.px=x-Math.sin(h)*d;c.pz=z-Math.cos(h)*d;c.h=h;c.p=a;c.dy=alto-Math.sin(a)*f};
  for(t=0;t<4.6;t+=DT){p(.25,A,.72);yield}b.boca=.4;yield*F.esp(.7);o.solta(b);yield*F.esp(.9);b.boca=.05;
  for(t=0;t<4.5;t+=DT){p(mi(.3,o.longe,t/4.5),.5,.6);yield}
  // o olho da orca fica do lado: ela vira a cara um pouco e mostra a mancha branca
  const l=o.lado||1;let g=0;while(o.quer()=='espera'){t+=DT;g=Math.min(1,g+DT*.5);p(o.longe,.6,1+Math.sin(t*.7)*.1);c.h+=l*g*(.8+.14*Math.sin(t*.45));c.r=-l*g*.12+Math.sin(t*.37)*.14;yield}
  c.r=0;if(o.quer()=='busca'){for(t=0;t<9;t+=DT){const[x,z]=o.em();p(-.1,.2,.02);if(t>1.5)b.boca=Math.min(.42,b.boca+DT*.6);if(t>2&&Math.hypot(x-b.nx[0],z-b.nx[2])<.5)break;yield}o.pega(b);b.boca=.12;yield*F.esp(1)}
  // vira de lado e recua enquanto afunda, para não sair por baixo do casco
  c.p=-.35;c.dy=-L*.4;c.kv=1;c.h=E[H]+1.5*(E[R]<0?-1:1);c.px-=Math.sin(E[H])*2.4;c.pz-=Math.cos(E[H])*2.4;yield*F.esp(3);F.solta(b);F.nadando(b);b.U=.6;c.y=-L*.4};

 // ---------- O presente ----------
 // 34 casos entre 2004 e 2024, 21 deles com gente em barco: a orca solta um bicho ou uma alga na frente da pessoa e, em todos menos um, espera para ver o que ela faz. Em 7 ofereceu de novo. Um caso de 2018 diz que ela buscou de volta em 10 a 15 s.
 // Lugares lidos: Colúmbia Britânica, Alasca, Califórnia, Nova Zelândia, Argentina e Noruega (12, 13 e 14 aqui). Falsa-orca: um caso só, no Havaí, em 1984: parou a uns 2 m e deixou o pesquisador pegar o atum, que ele devolveu. Em 5, 8 e 11 ela mora, mas fazer isso ali é suposição.
 // Os autores pedem que ninguém aceite. Por isso o peixe não rende moeda, e não há resposta certa. Aqui é sempre peixe
 const FALSA='pseudorca-crassidens',DADO={12:['sarda-chiliensis',.5],13:['seriola-quinqueradiata',.15],14:['pollachius-virens',.55]};
 const ocupada=()=>/fight|bite|haul|deck|mao|covo|trip/.test(G.st);
 nova({id:'presente-da-orca',n:'Presente de orca',tam:'m',s:[16,24,24,18,20],onde:[12,13,14,5,8,11],hora:10,barco:2,quando:c=>!S.bl&&FB().porte<4&&c.mar<1.9&&c.hora>6&&c.hora<18.5&&!c.briga&&!NAV.movel,pesca:{k:[.8,.3,.12,.3,.6]},arte:'fb '+ORCA},{
  ini(o){o.falsa=!DADO[S.env]||S.env==12&&rd()<.35;o.e=o.e;K().chama(o,o.falsa?FALSA:ORCA);o.dado=o.falsa?['mahi',.12]:DADO[S.env];o.n=0},
  f:[o=>{const{frente,bicho,rumo,coisa}=K(),F=o.falsa;if(S.bl||!(F?frente(o,26,34,.5,5):frente(o,44,56,.5,5))){o.nao=1;return}const h=rumo(o.x,o.z)+PI,s=Math.sin(h),c=Math.cos(h);
    (F?[[-2.4,0,1.05],[2.6,-1,.95],[7,-6,.85]]:[[0,0,.94]]).forEach(([l,f,e],i)=>{const b=bicho(o,F?FALSA:ORCA,{x:o.x+c*l+s*f,z:o.z-s*l+c*f,rumo:h,fundo:1,escala:e,macho:false});if(b){b.o0=i;if(F&&i<2)b.faz('flutua',{t:11});else b.respira({rumo:h+(i?1.3:0),vel:2.2})}});if(!o.b.length){o.nao=1;return}
    o.k=coisa(o,F?'dourado':'presente',o.x,o.z,{y:-3,g:h,mole:1});o.na=o.b[0]},
   // vem devagar e passa uma vez de lado, com o olho para cima
   o=>{const b=o.b[0];if(!vivo(b))return;o.lado=noBarco(b)[0]>0?1:-1;b.faz('passa',{af:Math.max(4.2,borda()-B3[S.boat].b+1.5),vel:2,fundo:.35,t:16})},
   o=>{const b=o.b[0];if(!vivo(b)){D().pula(o.e,3);return}o.q.traz(o,b)},
   o=>{const b=o.b[0];if(!vivo(b))return;if(o.assusta){larga(b,K().rumo(b.E[X],b.E[Z]),3.2,3);return}b.respira({rumo:K().rumo(b.E[X],b.E[Z])+o.lado*.8,vel:1.9,depois:0})},
   o=>{const h=saida(K().olhar()+rd(.35,.6)*(o.lado||1));o.h=h;for(const b of o.b)if(vivo(b)&&b.modo!='pose')b.respira({rumo:porFora(b,h),vel:2.2})}],
  // ao lado do barco, para onde a pessoa olha, mas não atrás da proa nem da popa
  traz(o,b){const l=K().olhar()-FP.st.yaw,B=B3[S.boat],v=gira(l),s=Math.abs(v)<.3?o.lado:Math.sign(v),a=s*cl(Math.abs(v),1,2),r=1/Math.hypot(Math.sin(a)/B.b,Math.cos(a)/B.zf),d=Math.max(r+1.7,tona()+.7)-(o.n?.4:0);o.lado=s;o.n++;o.gf=0;o.quer='espera';o.na=b;o.pt=[Math.sin(a)*d,Math.cos(a)*d+(FB().vira?BORDO.olho(B)[2]*.8:0)]/* quem pesca na popa está longe do meio do barco */;
   b.faz('oferece',{longe:4.2,lado:o.lado,em:()=>{if(o.gf)return[o.k.x,o.k.z,K().rumo(o.k.x,o.k.z)+PI];const p=doBarco(o.pt[0],o.pt[1]);return[p[0],p[1],K().rumo(p[0],p[1])+PI]},quer:()=>o.quer,
    solta:b=>{const{gotas,ouve,vol}=K();o.na=null;o.gf=1;o.tg=0;const c=o.k,h=b.E[H];c.x=b.nx[0]+Math.sin(h)*.25;c.z=b.nx[2]+Math.cos(h)*.25;o.vy=0;o.y0=b.nx[1];SIN.anel(c.x,c.z,1.6,2.2,.8);gotas(c.x,c.z,6,1.3,.2);ouve(c.x,c.z,d=>SND.agua(vol(d,14)*.5))},
    pega:b=>{o.na=b;o.gf=0;o.foi=1;SIN.anel(o.k.x,o.k.z,1.4,2,.7)}})},
  p(o,dt,i,u){const{dist,rumo,treme,gotas,ouve,vol}=K(),b=o.b[0],c=o.k;if(!b||!c)return;SND.cala=i>0&&i<4?.6:0;if(i>2)o.segura=0;
   // o peixe na boca, no ar ou na água
   if(o.na&&vivo(o.na)){const n=o.na,h=n.E[H];c.x=n.nx[0]-Math.sin(h)*.12;c.z=n.nx[2]-Math.cos(h)*.12;c.y=n.nx[1]-.03;c.g=h+PI/2;c.pe=0}
   else if(o.voa){const v=o.voa;v.t+=dt;v.vy-=9.8*dt;c.x+=v.vx*dt;c.z+=v.vz*dt;c.y+=v.vy*dt;c.pe=v.t*7;c.g+=dt*2;if(c.y<FP.agua(c.x-OFF.x,c.z-OFF.z).y&&v.vy<0){gotas(c.x,c.z,16,3,.4);SIN.anel(c.x,c.z,2.2,2,.9);SIN.espuma(c.x,c.z,.7,2,.8);ouve(c.x,c.z,d=>SND.tapa(vol(d,20)*.35));o.voa=null;v.fim()}}
   else if(o.gf){o.tg+=dt;const w=FP.agua(c.x-OFF.x,c.z-OFF.z),V=K().deriva(.12);c.x+=V.vx*dt;c.z+=V.vz*dt;{const B=B3[S.boat],h=FP.st.yaw,x=c.x-OFF.x,z=c.z-OFF.z,l=x*Math.cos(h)-z*Math.sin(h),f=x*Math.sin(h)+z*Math.cos(h),m=Math.max(B.b+1.3,tona());if(Math.abs(l)<m&&f<B.zf+.6&&f>B.za-.6){const p=doBarco(l<0?-m:m,f);c.x+=(p[0]-c.x)*Math.min(1,dt*2);c.z+=(p[1]-c.z)*Math.min(1,dt*2)}}o.y0+=((w.y+.05)-o.y0)*Math.min(1,dt*16);c.y=o.y0-Math.max(0,o.tg-24)*.05;c.pe=0;c.g+=dt*.05}
   else c.y=-9;
   if(!i){// falsa-orca: o dourado voa de uma para a outra
    if(o.falsa&&o.b[1]&&(o.jg=o.jg||0)<2&&o.t>4.5+o.jg*4.5&&o.na){const a=o.na,q=o.b[a==b?1:0];o.jg++;if(vivo(q)){const T=1.5,x=q.nx[0]+Math.sin(q.E[H])*.8,z=q.nx[2]+Math.cos(q.E[H])*.8;o.na=null;c.y=Math.max(c.y,.3);o.voa={t:0,vx:(x-c.x)/T,vz:(z-c.z)/T,vy:7.2,fim:()=>o.na=q};gotas(c.x,c.z,10,2.6,.3)}}
    if(o.t>14){if(o.na!=b)o.na=b}if(b.livre)b.respira({rumo:rumo(b.E[X],b.E[Z])+PI+.12,vel:2.2});o.segura=!o.falsa&&dist(b.E[X],b.E[Z])>26&&o.t<30?1:0}
   for(const q of o.b)if(q!=b&&vivo(q)&&q.livre)q.faz('cerca',{em:barco,r:26+q.o0*4,lado:q.o0%2?1:-1,vel:1.7,fundo:1,t:16});
   if(i==1){o.segura=!b.livre&&o.ti<34?1:0;if(b.livre&&o.ti>6)D().pula(o.e,2)}
   if(i==2){o.segura=o.ti<95?1:0;
    // motor ligado: ela larga tudo e vai
    if(NAV.movel&&LEME.gas>.12&&!o.assusta){o.assusta=1;o.quer='vai';D().pula(o.e,3);return}
    if(o.pego==1&&G.st!='mao'&&!G.modal){// ficou com ele, ou devolveu
     if(S.balde.length>o.ant[0]||S.tank.length>o.ant[1]){o.pego=2;o.tq=o.t}else{o.pego=3;const p=doBarco(o.pt[0],o.pt[1]),e=doBarco(Math.sign(o.pt[0])*B3[S.boat].b*.6,o.pt[1]*.5),T=.9;c.x=e[0];c.z=e[1];c.y=B3[S.boat].s0+.7;o.voa={t:0,vx:(p[0]-c.x)/T,vz:(p[1]-c.z)/T,vy:(9.8*T*T/2-c.y)/T,fim:()=>{o.gf=1;o.tg=0;o.y0=0;o.quer='busca'}}}}
    if(o.pego==2&&o.t-o.tq>5)o.quer='vai';
    if(o.gf&&!o.pego&&o.tg>14+CENAS.quieto*4)o.quer='busca';
    if(b.livre&&(o.foi||o.quer=='vai')&&o.ti>6){// às vezes oferece de novo
     if(o.foi&&!o.pego&&o.n<2&&CENAS.quieto>.35&&rd()<.6){o.foi=0;o.q.traz(o,b)}else D().pula(o.e,3)}}
   if(i==3&&b.livre)b.respira({rumo:rumo(b.E[X],b.E[Z])+o.lado*(dist(b.E[X],b.E[Z])<12?.9:1.6),vel:1.8,depois:.2});if(i==4&&b.livre)b.respira({rumo:porFora(b,o.h+rd(-.1,.1)),vel:2.4})},
  alvo:o=>o.gf&&!o.pego&&!ocupada()&&K().dist(o.k.x,o.k.z)<(FB().porte>2?14:8)?{x:o.k.x,z:o.k.z,y:o.k.y+.1,t:'Pegar o peixe'}:null,
  usa(o){if(!o.gf||o.pego||ocupada())return;const sp=SP[o.dado[0]],q=o.dado[1];if(!sp)return;if(G.st!='idle')reset();o.gf=0;o.pego=1;o.ant=[S.balde.length,S.tank.length];SND.agua(.4);SND.grab();SIN.anel(o.k.x,o.k.z,1.3,2,.8);o.k.y=-9;NAMAO.pega({sp,q,kg:+ESPECIES.peso(sp,q).toPrecision(3),p:1,cb:1,sh:false,dado:1})},
  fim(o){SND.cala=0;if(o.k)o.k.vai=2}});

 // ---------- Arraia no raso ----------
 // meia arraia: a asa do lado l (1 direita), com metade do corpo e do rabo. As duas metades dobram pelo meio do corpo e batem. 1,9 m de ponta a ponta
 const meiaRaia=(k,l)=>{const a='#6e553a',b='#5a442e',w='#fff8e6',C=[[0,.05,.72],[0,.13,.36],[0,.14,-.05],[0,.08,-.46],[0,.03,-.62]],B=[[l*.05,.02,.74],[l*.5,.03,.42],[l*.95,.0,.06],[l*.52,.02,-.38],[l*.1,.02,-.62]],D=[[0,-.03,.72],[0,-.07,.36],[0,-.07,-.05],[0,-.05,-.46],[0,-.02,-.62]];
  for(let i=0;i<4;i++){const q=l<0?(P,c,m)=>k.quad(...P,c,m):(P,c,m)=>k.quad(P[1],P[0],P[3],P[2],c,m);q([C[i+1],B[i+1],B[i],C[i]],i==1?b:a);q([D[i],B[i],B[i+1],D[i+1]],w)}
  for(const s of[0,1])k.quad([0,s?.06:-.02,-.55],[l*.07,.02,-.55],[l*.022,.02,-2],[0,s?.04:0,-2],b);k.box(l>0?.1:-.15,.1,.36,l>0?.15:-.1,.17,.42,'#15120e')};
 COISAS.malhas.raiaD=k=>meiaRaia(k,1);COISAS.malhas.raiaE=k=>meiaRaia(k,-1);
 // desce de cabeça, fica com a cauda inteira para fora batendo no ar, e volta de cara para cima. x,z: o lugar; t: quanto tempo; alto: quanto do corpo fica fora
 // aoBolha: soltou a nuvem de bolhas; aoSubir: já virou, vai aparecer; aoFim: afundou de novo
 BICHOS._.CENA.planta=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,L}=b;F.solta(b);F.nadando(b);c.curva=.6;let t=0;while(t<16){t+=DT;const dx=o.x-E[X],dz=o.z-E[Z],d=Math.hypot(dx,dz);c.rumo=Math.atan2(dx,dz);c.vel=cl(d*.45,1.3,4);c.y=-L*.2;if(d<L*.4)break;yield}
  b.quer=1;c.y=-L*.5;c.vel=1.1;c.pit=-1.2;c.R=L*.3;t=0;while(t<4.5&&E[P]>-.95){t+=DT;yield}
  F.naPose(b,4);b.preso=1;c.k=1;c.kv=2.2;c.px=o.x;c.pz=o.z;c.p=-1.36;c.r=0;c.onda=.4;c.incl=0;c.wh=.12;b.forca=.02;b.fk=2;b.fd=[.15,0,-.2];b.fe=[.15,0,-.2];const al=-L*(.5-(o.alto||.26));let f=0,n=0;
  for(t=0;t<(o.t||9);t+=DT){f+=DT*2*PI*(.5+.22*Math.sin(t*.8));const a=Math.sin(f);c.dy=al+Math.sin(t*1.1)*L*.018;b.dob=[0,.04*a,.24*a,.7*a];b.leq=.3*Math.sin(f-.7);
   if(b.D<80&&Math.random()<DT*9)F.gota(0,b.nx[24]+rd(-.7,.7),b.nx[25]-.1,b.nx[26]+rd(-.7,.7),rd(-1,1),rd(-.2,1.2),rd(-1,1),rd(.6,1.2),.06,.05);
   if(Math.floor(f/(2*PI))>n){n=Math.floor(f/(2*PI));o.aoBater&&o.aoBater(b)}yield}
  b.dob=[0,0,-.05,-.1];b.leq=0;o.aoBolha&&o.aoBolha(b);c.dy=al-L*.06;yield*F.esp(1.6);c.kv=1.3;c.dy=-L*.95;yield*F.esp(2.4);b.dob=[0,0,0,0];
  // lá embaixo ela se dobra e aponta para cima
  if(o.sai){solto(b,F);c.y=-L*.45;return}
  c.k=1.5;c.p=1.1;c.h=o.cara?o.cara():undefined;if(c.h===undefined)c.h=null;yield*F.esp(2.1);o.aoSubir&&o.aoSubir(b);c.kv=2;c.dy=-L*.375*Math.sin(1.1)+L*.2;c.wh=0;b.forca=.07;b.fd=[-.2,0,-.35];b.fe=b.fd;yield*F.esp(1.6);
  for(t=0;t<4.6;t+=DT){b.dol=[Math.sin(t*9)*.13*Math.max(0,Math.sin(t*1.7)),0,0,0];yield}b.dol=[0,0,0,0];c.kv=1.1;c.p=.5;c.dy=-L*.5;yield*F.esp(1.5);o.aoFim&&o.aoFim(b);yield*F.esp(.8);solto(b,F);c.y=-L*.3};
 const solto=(b,F)=>{F.solta(b);F.nadando(b);b.U=.8};
 // Ilhabela e Arraial do Cabo: quatro caças de arraia contadas (julho, novembro e dezembro), com atobá-pardo e fragata por cima, e uma grande nuvem de bolhas antes de tirar a arraia do fundo. Grupos de 1 a 11 no Brasil, média de 5,6; quase nada no outono (57 avistamentos, 2023).
 // A orca de cabeça para baixo com a cauda batendo no ar está descrita na Nova Zelândia, em 3 m de água. No Brasil essa pose é suposição do jogo. A fragata não tem corpo em 3D: é a ave pequena, escura e de asa comprida.
 // Chegar de motor ou remando forte faz o grupo mudar de lugar uma vez, e depois ir embora. Quem fica parado vê a segunda caça bem mais perto. Depois o fundo remexido junta peixe (ideia de jogo)
 nova({id:'arraia-em-ilhabela',n:'Orcas atrás de arraia',tam:'g',s:[17,17,60,24,44],onde:[7],mes:{7:[6,7,8,9,10,11,12,1,2]},hora:10,barco:3,quando:c=>c.mar<2.2&&c.hora>6.3&&c.hora<18.2&&c.neblina<.5,pesca:{k:[.8,.4,.15,.7,1.2]},arte:'fb '+ORCA},{
  ini(o){const{chama}=K();chama(o,ORCA);chama(o,'sula-leucogaster');o.k=o.mk=0;o.med=0;o.vez=0},
  f:[o=>{const{aves,coisa}=K();if(!o.q.lugar(o,Math.max(13,borda()+10),Math.max(17,borda()+14),0)){o.nao=1;return}o.lado=rd()<.5?1:-1;
    // as fragatas rodam baixo num ponto sem cardume nenhum à vista
    o.av=aves(o,6,o.x,o.z,{r:5.5,alt:7,perto:.4,asa:1.05,cor:'#2a2c31',ponta:'#15171b'});o.at=[0,1].map(i=>{const b=K().bicho(o,'sula-leucogaster',{x:o.x+rd(-20,20),z:o.z+rd(-20,20),rumo:rd(6.28)});if(b)b.faz('ronda',{raio:o.d+(i?3:-2),lado:i?1:-1,alto:7+i*1.5});return b});
    o.rD=coisa(o,'raiaD',o.x,o.z,{y:-9,vx:0,vz:0,vg:0,mole:1,longe:160});o.rE=coisa(o,'raiaE',o.x,o.z,{y:-9,vx:0,vz:0,vg:0,mole:1,longe:160});o.fa=0},
   // primeiro uma, já no lugar; depois o grupo, com o macho da barbatana enorme
   o=>{const{bicho}=K(),h=o.az+PI/2*o.lado,s=Math.sin(h),c=Math.cos(h);const b=bicho(o,ORCA,{x:o.x-s*7,z:o.z-c*7,rumo:h,fundo:3,escala:.94,macho:false});if(b){b.o0=0;b.respira({rumo:h,vel:1.8,depois:0})}
    [[-2,-38,1.08,1],[4,-44,.9,0],[6.5,-47,.62,0]].forEach(([l,f,e,m],i)=>{const b=bicho(o,ORCA,{x:o.x+c*l+s*f,z:o.z-s*l+c*f,rumo:h,fundo:1.5,escala:e,macho:!!m});if(b){b.o0=i+1;b.respira({rumo:h,vel:4.2,depois:0})}})},
   o=>{o.et='pausa';o.te=0},
   // saem em fila, com calma, e o fundo mexido fica
   o=>{const L=o.b.filter(b=>b.o0!==undefined&&vivo(b)),{olhar}=K();o.h=saida(olhar()+o.lado*rd(.5,.8));if(!o.foge&&CENAS.quieto>.4)olheiro(L,8,{quanto:.26,t:4.5});if(o.av){o.av.merg=.12;o.av.alt=5}},
   o=>{if(o.av)o.av.merg=0}],
  // o lugar mais raso que couber, a tantos metros. vai: para que lado, a partir do olhar
  lugar(o,a,b,vai){const{agua,olhar}=K(),q=S.bl?Math.max(0,48-a):0;let m=null;for(let i=0;i<70;i++){const e=.4+Math.max(0,i-24)*.05,az=vista(olhar())+(vai||0)+rd(-e,e),d=rd(a,b)+q,x=Math.sin(az)*d,z=Math.cos(az)*d;if(!agua(x,z,3.2)||![0,1,2,3,4,5].every(k=>agua(x+Math.sin(k*1.05)*9,z+Math.cos(k*1.05)*9,2.6)))continue;const f=CENARIO.fundo(x+OFF.x,z+OFF.z),p=(f===null?20:f)+Math.abs(gira(az-vista(olhar())))*3;if(!m||p<m.p)m={p,x:x+OFF.x,z:z+OFF.z,az,d,f}}if(!m)return false;o.x=m.x;o.z=m.z;o.az=m.az;o.d=m.d;o.f=m.f;return true},
  // roda em volta de um ponto. Perto do barco o meio da roda vai para o lado de lá, senão ela cortaria o casco
  volta(o,b,x,z,q){const k=q.r+3.2-BICHOS.doCasco(x,z);if(k>0){const a=K().rumo(x,z);x+=Math.sin(a)*k;z+=Math.cos(a)*k}
   // a que ficou do outro lado do barco dá a volta nele antes
   const dx=x-b.E[X],dz=z-b.E[Z],h=Math.atan2(dx,dz),p=porFora(b,h,3,Math.hypot(dx,dz));if(Math.abs(gira(p-h))>.05){b.nada({rumo:p,vel:q.vel+.9,fundo:.9,t:1.6});return}
   b.faz('cerca',{x,z,lado:o.lado,...q})},
  // nuvem de bolhas e lodo que sobe do fundo
  bolha(o,x,z,k=1){const{ouve,vol,depois,gotas}=K();for(let i=0;i<9*k;i++)depois(i*.16,()=>{const a=rd(6.283),r=rd(.2,2.2);SIN.bolhas(x+Math.sin(a)*r,z+Math.cos(a)*r,rd(.7,1.3),1);SIN.espuma(x+Math.sin(a)*r,z+Math.cos(a)*r,rd(.5,1),rd(2,3.4),.8);gotas(x+Math.sin(a)*r,z+Math.cos(a)*r,3,1.6,.3)});SIN.anel(x,z,3,2.4,.8);ouve(x,z,d=>{SND.borbulha(vol(d,26));LEGENDA.diz('bolhas estourando',x-OFF.x,z-OFF.z,4)})},
  caca(o,b,q={}){const{gotas,ouve,vol,alto,treme}=K();o.et='caca';o.te=0;o.cz=b;o.vez++;b.faz('planta',{x:o.x,z:o.z,t:q.t||9,sai:q.sai,cara:()=>K().rumo(b.E[X],b.E[Z])+PI*.5*o.lado,aoBater:b=>{if(rd()<.55){SIN.espuma(o.x+rd(-1.4,1.4),o.z+rd(-1.4,1.4),rd(.5,.9),rd(1.6,2.6),.6);ouve(b.E[X],b.E[Z],d=>SND.agua(vol(d,16)*.35))}},
    aoBolha:b=>{o.q.bolha(o,o.x,o.z,1.6);o.et='bolha';o.te=0;if(o.av)o.av.merg=.25;if(q.sai)o.q.solta(o)},
    aoSubir:b=>{o.na=b;ouve(b.E[X],b.E[Z],d=>SND.rompe(vol(d,26)*alto()*.5));gotas(b.E[X],b.E[Z],22,3.4,.9);SIN.anel(b.E[X],b.E[Z],3,2.2,1);SIN.espuma(b.E[X],b.E[Z],1.4,3,.9)},
    aoFim:b=>{o.na=null;o.et='divide';o.te=0;SIN.redemoinho(b.E[X],b.E[Z],1.7,1);SIN.espuma(b.E[X],b.E[Z],1.2,4,.8);
     // juntam-se em volta dela e dividem. As aves descem para as sobras
     const x=b.E[X],z=b.E[Z];for(const q of o.b)if(q!=b&&q.o0!==undefined&&vivo(q)&&!(q.nome=='planta'&&!q.livre))o.q.volta(o,q,x,z,{r:5+q.o0*1.3,vel:2.6,fundo:.8,rol:.5,t:8});if(o.av){o.av.merg=.5;o.av.x=x;o.av.z=z}for(const a of o.at||[])if(vivo(a)&&a.ar)a.faz('mergulha',{x:x+rd(-4,4),z:z+rd(-4,4)})}})},
  // a arraia que escapa: rente à superfície, para debaixo do barco se ele está quieto; senão, para longe
  solta(o){const q=CENAS.quieto>.35&&!S.bl&&!NAV.movel,a=q?0:rd(6.283);o.ra={x:o.x,z:o.z,y:-2.4,h:K().rumo(o.x,o.z)+PI+(q?0:rd(-.6,.6)+PI),v:3.2,q,t:0,passou:0}},
  p(o,dt,i,u){const{dist,rumo,mancha,treme,ouve,vol,gotas,agua}=K();if(o.x===undefined||!o.rD)return;const L=o.b.filter(b=>b.o0!==undefined&&vivo(b)),ra=o.ra;if(i>2)o.segura=0;
   // o lodo sobe do fundo: a água ali fica cor de barro
   const quer=i==0?cl((o.t-5)/9,0,.8):i<3?1:i==3?.85:.6*(1-u);o.mk+=(cl((o.troca?0:quer)-o.mk,-dt*.5,dt*.4));o.rm=Math.min(5,(o.rm||1)+dt*.07);mancha(o,o.mx===undefined?o.x:o.mx,o.mz===undefined?o.z:o.mz,o.rm,o.mk*.9,[.56,.43,.25,.05]);
   if(o.troca&&o.mk<.03){o.troca=0;o.rm=2;o.mx=o.x;o.mz=o.z}else if(o.mx===undefined){o.mx=o.x;o.mz=o.z}
   if(o.av&&o.et!='divide'){o.av.x+=(o.x-o.av.x)*dt*.4;o.av.z+=(o.z-o.av.z)*dt*.4}
   if(i<3&&o.t>5.5&&(o.bo=(o.bo||0)-dt)<0){o.bo=rd(.5,1.6)*(i?1.6:1);const a=rd(6.283),r=rd(.2,1.8),x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r;SIN.bolhas(x,z,rd(.5,1),1);SIN.anel(x,z,rd(.8,1.6),1.6,.7);if(rd()<.5)gotas(x,z,3,1.5,.2);if(rd()<.35)ouve(x,z,d=>SND.borbulha(vol(d,16)*.4))}
   for(const a of o.at||[])if(vivo(a)&&a.livre)a.ar?rd()<.4&&i==2?a.faz('mergulha',{x:o.x+rd(-5,5),z:o.z+rd(-5,5)}):a.faz('ronda',{raio:dist(o.x,o.z)+rd(-3,3),alto:rd(6,9),t:rd(9,16)}):a.faz('decola',{});
   // motor ou remada forte por perto: param, juntam-se e vão caçar mais longe. De novo, vão embora
   if(i>0&&i<3){const d=dist(o.x,o.z),mau=o.t>(o.calma||0)&&NAV.movel&&(!FB().remo?LEME.gas>.22&&d<46:NAV.vel>1.15&&d<20);o.med=cl(o.med+(mau?dt:-dt*.25),0,3);
    if(o.med>2.2){o.med=0;o.foge=(o.foge||0)+1;o.na=null;for(const b of L)larga(b,rumo(o.x,o.z)+rd(-.3,.3),4.4,2);if(o.foge<2&&o.q.lugar(o,Math.max(38,borda()+22),Math.max(52,borda()+34),0)){o.troca=1;o.et='pausa';o.te=-5;o.calma=o.t+12}else{D().pula(o.e,3);return}}}
   // quem não está caçando roda em volta do lugar
   if(i==1||i==2)for(const b of L)if(b.livre){const r=8.5+b.o0*1.7;if(i==1&&Math.hypot(b.E[X]-o.x,b.E[Z]-o.z)>16)b.respira({rumo:Math.atan2(o.x-b.E[X],o.z-b.E[Z]),vel:4,depois:0});else o.q.volta(o,b,o.x,o.z,{r,vel:2.2+b.o0*.15,fundo:.9,rol:.3,t:rd(7,12)})}
   if(i==2){o.te+=dt;o.segura=o.ti>50&&o.ti<128&&!o.pronto?1:0;const cz=o.cz,perto=b=>Math.hypot(b.E[X]-o.x,b.E[Z]-o.z);
    if(o.et=='pausa'&&o.te>(o.vez?3.5:.5)&&!o.troca){const b=L.filter(b=>b.o0==0||b.o0==2).sort((a,b)=>(a==cz)-(b==cz)||perto(a)-perto(b))[0];if(!b){D().pula(o.e,3);return}
     if(o.vez==0)o.q.caca(o,b,{t:9});else if(o.vez==1)o.q.caca(o,b,{t:6,sai:1});else if(o.vez==2)o.q.caca(o,b,{t:10});else o.pronto=1}
    if(o.et=='divide'&&o.te>9){o.et='pausa';o.te=0;if(o.av)o.av.merg=.06;if(o.vez>2)o.pronto=1}
    if(o.et=='bolha'&&o.vez==2&&(!o.ra||o.ra.fim)&&o.te>6){o.et='pausa';o.te=0;
     // gente quieta: a próxima caça é bem mais perto do barco
     if(CENAS.quieto>.4&&!NAV.movel&&!S.bl&&!o.foge){const x=o.x,z=o.z,az=o.az;if(o.q.lugar(o,Math.max(10.5,borda()+7),Math.max(13,borda()+10),0)&&Math.hypot(o.x-x,o.z-z)>3){o.troca=1}else{o.x=x;o.z=z;o.az=az}}}
    if(o.pronto&&o.ti>30)D().pula(o.e,3);if(cz&&!vivo(cz)&&o.et=='caca'){o.et='pausa';o.te=0}}
   // a arraia solta
   if(ra&&!ra.fim){ra.t+=dt;const bx=OFF.x,bz=OFF.z,d=Math.hypot(ra.x-bx,ra.z-bz),fun=-(FP.barco.T||.6)-1.1;if(ra.q&&!ra.passou&&NAV.movel&&LEME.gas>.1){ra.q=0;ra.h+=PI*.7}
    if(ra.q&&!ra.passou){const h=Math.atan2(bx-ra.x,bz-ra.z);ra.h+=cl(gira(h-ra.h),-dt*2,dt*2);if(d<1.6)ra.passou=1}
    ra.v+=((ra.t<8?3.9:3)-ra.v)*dt;const c=BICHOS.doCasco(ra.x,ra.z),y=ra.q&&c<3.2?Math.min(fun,-c*.1+fun):ra.passou&&d>9?-3.5:ra.t<1.2?-1:-.03;ra.y+=cl(y-ra.y,-dt*2.2,dt*1.6);ra.x+=Math.sin(ra.h)*ra.v*dt;ra.z+=Math.cos(ra.h)*ra.v*dt;
    if(ra.y>-.6&&(ra.e=(ra.e||0)-dt)<0){ra.e=.16;SIN.espuma(ra.x-Math.sin(ra.h)*.8,ra.z-Math.cos(ra.h)*.8,rd(.3,.55),rd(1.4,2.2),.6);if(rd()<.4)gotas(ra.x,ra.z,3,1.6,.7)}
    // raspa a linha e o casco no caminho
    if(ra.q&&c<.6&&!ra.ras){ra.ras=1;SND.oco(.22,0);if(/sink|nibble|fight/.test(G.st)){treme('x');SND.raspa()}else treme('c')}
    if(ra.t>(ra.q?17:7)||!agua(ra.x-OFF.x,ra.z-OFF.z,1))ra.fim=1;
    // outra orca, das que rodavam, vem atrás dela até perto do barco, passa ao lado e desiste
    if(ra.q&&!ra.cor&&ra.t>.3){const b=ra.b=L.filter(b=>b!=o.cz&&(b.livre||b.nome=='cerca'||b.nome=='respira')).sort((a,b)=>Math.hypot(a.E[X]-ra.x,a.E[Z]-ra.z)-Math.hypot(b.E[X]-ra.x,b.E[Z]-ra.z))[0];ra.cor=1;if(b)b.faz('nada',{rumo:Math.atan2(ra.x-b.E[X],ra.z-b.E[Z]),vel:5,fundo:.9,t:12})}
    const b=ra.b;if(ra.cor==1&&vivo(b)){if(!ra.passou)b.c.rumo=Math.atan2(ra.x-b.E[X],ra.z-b.E[Z]);if(BICHOS.doCasco(b.E[X],b.E[Z])<12){ra.cor=2;b.faz('passa',{af:Math.max(4,borda()-B3[S.boat].b+1.6),vel:2.8,fundo:.5,t:8})}}}
   // as duas asas: na boca, na água ou guardadas
   {const D=o.rD,E0=o.rE;o.fa+=dt*(o.na?2.4:6.5);let g=0,y=-9,pe=0,x=o.x,z=o.z,a=Math.sin(o.fa)*(o.na?.3:.5);if(o.na&&vivo(o.na)){const b=o.na,h=b.E[H],p=b.E[4]||1;x=b.nx[0]+Math.sin(h)*.1;z=b.nx[2]+Math.cos(h)*.1;y=b.nx[1]+.5;g=rumo(x,z)+PI+.35;a=-.24+a*.8;pe=1.42}else if(ra&&!ra.fim){x=ra.x;z=ra.z;y=FP.agua(x-OFF.x,z-OFF.z).y+ra.y;g=ra.h}
    for(const[c,s]of[[D,1],[E0,-1]]){c.x=x;c.z=z;c.y=y;c.g=pe?g+a*s:g;c.pe=pe;c.tomba=pe?0:a*s}}
   if(i==3)L.forEach((b,j)=>{if(b.livre)b.respira({rumo:porFora(b,o.h+rd(-.08,.08)),vel:2.2+j*.1,depois:0})});if(i==4)for(const b of L)if(b.livre)b.respira({rumo:porFora(b,o.h+rd(-.08,.08)),vel:2.6})},
  isca:(o,x,z)=>o.i>2&&!o.foge&&Math.hypot(x-o.x,z-o.z)<11?1.7:1,
  fim(o){o.rD&&(o.rD.vai=o.rE.vai=2)}});

 // ---------- Quem pede abrigo ----------
 // cola no barco: chega nadando, bate no casco por baixo, põe a cabeça para fora e fica imóvel. em(): [x,z,rumo]; medo(): 0 respirando com a cabeça alta, 1 encolhida; olha(): para onde vira a cara; fim(): larga
 BICHOS._.CENA.cola=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,L}=b;F.solta(b);F.nadando(b);b.preso=1;c.curva=.4;c.ac=2;let t=0;while(t<14){t+=DT;const[x,z]=o.em(),dx=x-E[X],dz=z-E[Z],d=Math.hypot(dx,dz);c.rumo=Math.atan2(dx,dz);c.vel=cl(d*1.4,1.2,5);c.y=d>4?-.7:-1.1;if(d<1)break;yield}
  o.aoEncostar&&o.aoEncostar(b);F.naPose(b,3);b.preso=1;c.k=2.6;c.kv=9;c.incl=.25;c.wh=0;b.forca=.03;b.frq=.4;b.fk=2;let m=0,v=0;
  for(t=0;!o.fim();t+=DT){const[x,z,h]=o.em();m+=(o.medo()-m)*DT*2.2;v+=(cl(gira(o.olha()-h),-1.1,1.1)-v)*DT*2.5;c.px=x;c.pz=z;c.h=h+v*.45;c.p=1.12-m*.34;c.r=0;c.dy=-L*(.05+m*.085)+Math.sin(t*2.4)*.012;b.dob=[-.95+m*.3,-.25,.1,.2];b.dol=[v*.75,0,0,0];b.fd=[-.9+.25*Math.sin(t*1.6)*(1-m),0,-.4];b.fe=[-.9-.25*Math.sin(t*1.6)*(1-m),0,-.4];yield}
  // desgruda antes de nadar
  {const a=K().rumo(E[X],E[Z]);c.px+=Math.sin(a)*1.1;c.pz+=Math.cos(a)*1.1;c.h=a}b.dol=[0,0,0,0];c.dy=-L*.9;b.dob=[-.2,0,0,0];yield*F.esp(.8);F.solta(b);F.nadando(b)};
 // vem reta para o barco, mergulha e passa bem por baixo dele, de lado, com o olho para cima (o 'debaixo' da base passa a uns metros se ela já vinha rodando)
 BICHOS._.CENA.rente=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,L}=b,f=calado()+b.wn[3]*1.6+1.1;F.solta(b);F.nadando(b);b.preso=1;c.curva=.55;c.vel=o.vel||2.8;let t=0,h=null;while(t<28){t+=DT;const dx=OFF.x-E[X],dz=OFF.z-E[Z],d=Math.hypot(dx,dz),e=BICHOS.doCasco(E[X],E[Z]);if(h===null){c.rumo=Math.atan2(dx,dz);if(d<2.5){h=E[H];o.aoPassar&&o.aoPassar(b)}}else{c.rumo=h;if(d>L*1.2+5&&e>L*.5+2)break}c.y=e<L+6||h!==null?-f:-1;c.rol=d<L+3?o.rol||0:0;yield}c.rol=0;b.preso=0;c.y=-1.5};
 // as orcas em linha: vão para o lugar, esperam as outras e arrancam juntas; mergulham rente ao barco e passam por baixo. de(): [x,z] da largada; vai(): já?
 BICHOS._.CENA.arranca=function*(b,o){const F=BICHOS._.fer,DT=F.DT,{E,c,L}=b;F.solta(b);F.nadando(b);c.curva=.6;let t=0;while(t<16&&!o.vai()){t+=DT;const[x,z]=o.de(),dx=x-E[X],dz=z-E[Z],d=Math.hypot(dx,dz);if(d<L*.6){b.pronta=1;c.rumo=o.h;c.vel=.5}else{c.rumo=porFora(b,Math.atan2(dx,dz),3.5,d);c.vel=cl(d*.5,1,4.4)}c.y=b.pronta?-.62:-.85;yield}
  b.pronta=0;b.preso=1;c.ac=3;c.kr=1.4;c.rumo=o.h;c.vel=7;c.y=-.5;b.quer=1;t=0;let e=0;const f=-(calado()+b.wn[3]*1.6+1.6),s=Math.sin(o.h),k=Math.cos(o.h);while(t<9){t+=DT;const O=F.oCasco(),dx=E[X]-OFF.x,dz=E[Z]-OFF.z,u=dx*s+dz*k;c.y=u>-(L*.5+O.b+(FB().porte>3?13:7.5))?f:-.5;
   // a testa empurra água: um bigode de espuma de cada lado
   if(c.y>-1&&b.U>3&&(e-=DT)<0){e=.09;for(const l of[-1,1])SIN.espuma(b.nx[0]+k*l*.5,b.nx[2]-s*l*.5,rd(.35,.6),rd(1.2,2),.75,{vx:k*l*.8,vz:-s*l*.8});if(rd()<.4)K().gotas(b.nx[0],b.nx[2],3,1.8,.4)}c.vel=u>-6?4.2:7;if(u>L+O.zf+3)break;yield}F.solta(b);c.y=-1.2};
 // Saratoga, Washington, 2 de novembro de 2025 (vale para o 13): ao menos 8 orcas, barco de 6 m; elas mergulhavam alinhadas para fazer onda, e foram embora em uns 15 minutos. Em Monterey (12) os leões-marinhos ficam imóveis junto do casco dos barcos de observação; lá não se contou onda contra barco, então aqui também não há.
 // No Japão a foca-comum pede o mesmo abrigo por suposição. Aqui ela nunca sobe a bordo e não há resposta certa: as orcas também precisam comer. Se for pega, só se vê um redemoinho; às vezes a foca volta a aparecer adiante, fugindo. Em Monterey nenhum leão-marinho atacado escapou, e aqui também não. O tempo é ajuste do jogo
 const FOCA='phoca-vitulina',LEAO='zalophus-californianus';
 nova({id:'foca-pede-abrigo',n:'Abrigo no casco',tam:'g',s:[14,17,74,24,42],onde:[13,12],hora:10,barco:3,quando:c=>!S.bl&&FB().porte<4&&c.mar<1.9&&c.hora>6.3&&c.hora<18.2&&!c.briga&&!NAV.movel,pesca:{k:[.6,.25,.08,.2,.8]},arte:'Sb '+ORCA},{
  ini(o){o.leao=S.env==12;const{chama}=K();chama(o,ORCA);chama(o,o.leao?LEAO:FOCA);o.pac=1;o.fora=0;o.fo=0;o.ps=0;o.et=''},
  f:[o=>{const{bicho,agua,olhar}=K(),B=B3[S.boat];let ok=0;const v=gira(olhar()-FP.st.yaw);o.ls=Math.abs(v)<.25?(rd()<.5?1:-1):Math.sign(v);
    // vem do largo aos arcos, do lado para onde a pessoa olha
    for(let i=0;i<40&&!ok;i++){const a=FP.st.yaw+o.ls*cl(Math.abs(v),.5,1.9)+rd(-.3,.3)*(1+i*.05),x=Math.sin(a)*36,z=Math.cos(a)*36;ok=[.3,.6,1].every(k=>agua(x*k,z*k,3));if(ok){o.az=a;o.x=x+OFF.x;o.z=z+OFF.z}}if(!ok){o.nao=1;return}
    const b=o.f=bicho(o,o.leao?LEAO:FOCA,{x:o.x-Math.sin(o.az)*5,z:o.z-Math.cos(o.az)*5,rumo:o.az+PI,fundo:.6,macho:false});if(!b){o.nao=1;return}b.presa=1;b.faz('corre',{rumo:()=>K().rumo(b.E[X],b.E[Z])+PI,vel:()=>4.4,alto:.3,base:.1,tom:1.15,t:6})},
   // só então as barbatanas, uns 20 a 40 m atrás
   o=>{const{bicho}=K(),h=o.az+PI,s=Math.sin(h),c=Math.cos(h);[[0,-6,1.06,1],[-6,0,.93,0],[6,-2,.9,0],[1,-15,.74,0]].slice(0,FB().porte<2?3:4).forEach(([l,f,e,m],i)=>{const b=bicho(o,ORCA,{x:o.x+c*l+s*f,z:o.z-s*l+c*f,rumo:h,fundo:1.2,escala:e,macho:!!m});if(b){b.o0=i;b.respira({rumo:h,vel:4.4,depois:0})}})},
   o=>{o.te=0;o.et='roda'},
   // desistem, ou seguem com a presa. Uma ainda põe a cabeça para fora e olha para o casco
   o=>{const L=o.b.filter(b=>b.o0!==undefined&&vivo(b));o.h=saida(o.az+rd(.5,.9)*(rd()<.5?1:-1));o.et='';if(!o.fora)olheiro(L,7,{quanto:.27,t:4.5})},
   null],
  // onde a presa fica, junto do casco. Do meio do convés a borda tapa quem está colado: ela sai o bastante para ser vista quando pode, e volta a encostar quando uma orca chega perto
  em(o){const B=B3[S.boat],e=BORDO.olho(B),g=Math.max(.3,B.b-o.ls*e[0]),ver=g*(e[1]-.28)/Math.max(.3,e[1]-B.s0-.11)-g+(FB().porte>2?1.3:.2),a=mi(.42,cl(ver,.42,6.2),o.fo)+(o.lava||0),z=cl(e[2]+(o.zz||0),B.za*(FB().vira?.9:.55),B.zf*.45),p=doBarco(o.ls*(B.b+a),z);return[p[0],p[1],FP.st.yaw+(o.zl||1)*.35]},
  cola(o){const b=o.f;o.medo=1;b.faz('cola',{em:()=>o.q.em(o),medo:()=>o.medo,fim:()=>o.solta,olha:()=>o.vira===undefined?o.az:o.vira,aoEncostar:b=>{const{treme,alto}=K();SND.oco(.5*alto(),0);SND.toc(.35);treme('P');SIN.anel(b.E[X],b.E[Z],1.5,1.8,.9);SIN.bolhas(b.E[X],b.E[Z],.5,1);o.col=1;LEGENDA.diz('batida por baixo do casco',b.E[X]-OFF.x,b.E[Z]-OFF.z,3)}})},
  p(o,dt,i,u){const{dist,rumo,treme,ouve,vol,gotas,alto,depois,olhar}=K(),f=o.f,B=B3[S.boat];if(!f)return;const L=o.b.filter(b=>b.o0!==undefined&&vivo(b)),tem=vivo(f)&&!o.solta;if(i>2)o.segura=0;
   // a presa: chega, encosta, respira curto e olha para trás
   if(tem&&f.nome!='cola'&&!o.fora&&(f.livre||BICHOS.doCasco(f.E[X],f.E[Z])<9)){o.q.cola(o)}
   if(!i){o.segura=o.col||o.ti>26?0:1;if(o.col&&o.ti>13)o.segura=0}
   const perto=L.reduce((m,b)=>{const q=noBarco(b),d=q[0]*o.ls>-B.b?BICHOS.doCasco(b.E[X],b.E[Z]):40;return d<m.d?{d,b}:m},{d:99,b:null});
   if(o.col&&tem){const m=i>2?0:perto.d<9.5?1:perto.d<15?.45:.1;o.medo+=(m-o.medo)*dt*2;o.fo+=cl((perto.d<6.5&&i<3?0:1)-o.fo,-dt*.8,dt*.3);o.zl=o.zl||(rd()<.5?1:-1);o.vira=i>3?rumo(f.E[X],f.E[Z])+PI:perto.b&&perto.d<34?rumo(perto.b.E[X],perto.b.E[Z]):Math.sin(o.t*.5)>.2?rumo(f.E[X],f.E[Z])+PI:o.az;
    if((o.ar=(o.ar===undefined?.8:o.ar)-dt)<0){o.ar=(i>2?rd(3.2,4.6):rd(1.1,1.7))*(o.medo>.8?1.6:1);ouve(f.E[X],f.E[Z],d=>SND.sopro(o.leao?2.6:1.7,vol(d,9)*.55*alto()));const h=f.E[H];for(let k=0;k<3;k++)NEVOA.sopra(f.nx[0]+Math.sin(h)*.12,f.nx[1]+.05,f.nx[2]+Math.cos(h)*.12,{vx:Math.sin(h)*.7+rd(-.15,.15),vz:Math.cos(h)*.7+rd(-.15,.15),vy:rd(.2,.5),g:.4,r:.05,dr:.22,d:rd(.4,.8),a:.4,c:[.93,.95,.97]})}
    // as unhas e o corpo raspando no casco quando uma passa perto
    if(o.medo>.7&&Math.random()<dt*.5){SND.raspa();SND.oco(.12,0)}}
   // motor andando ou remada: o casco vai embora e leva o abrigo
   const anda=NAV.movel&&(!FB().remo?LEME.gas>.12||NAV.vel>.75:NAV.vel>.8);
   if(i>0&&i<3&&o.col&&!o.fora){o.ps=cl(o.ps+(anda?dt:-dt*.5),0,3);if(o.ps>1.6){o.fora=1;o.tf=0;o.solta=1;o.et='aberto';{const y=FP.st.yaw,a=perto.b?rumo(perto.b.E[X],perto.b.E[Z]):o.az,n=[[.5,.5],[1.3,.8],[2.6,0]].map(([v,k])=>[y+o.ls*v,k+Math.abs(gira(y+o.ls*v-a))]).sort((a,b)=>b[1]-a[1]);o.ha=n[0][0]}depois(.9,()=>{if(!vivo(f))return;o.solta=0;f.faz('corre',{rumo:()=>o.ha,vel:()=>3.7,alto:.3,base:.1,tom:1.05,t:30})})}}
   if(o.et=='aberto'){o.tf+=dt;o.segura=o.tf<17&&i==2?1:0;
    // parou de novo a tempo: ela volta
    if(o.tf<7&&o.tf>1.6&&!anda&&NAV.vel<.6&&vivo(f)&&dist(f.E[X],f.E[Z])<30){o.fora=0;o.ps=0;o.col=0;o.solta=0;o.et='roda';o.te=0;for(const b of L){b.cac=0;if(b.nome=='nada')b.livre=true}o.q.cola(o)}
    else if(!o.peg){for(const b of L)if(!b.cac||b.livre||b.nome=='nada'){if(!b.cac){b.cac=1;larga(b,rumo(b.E[X],b.E[Z])+PI,6.2,1)}const dx=f.E[X]-b.E[X]+(b.o0-1)*3,dz=f.E[Z]-b.E[Z],d=Math.hypot(dx,dz);if(b.livre)b.nada(0,6.2,1);const g=Math.atan2(dx,dz);b.c.rumo=porFora(b,g,2.5,d);b.c.vel=d>9?7:4.6;if(o.tf>5&&d<5.5&&!o.fimc)o.fimc=1}
     if(o.fimc||o.tf>12){o.peg=1;const x=f.E[X],z=f.E[Z];o.px=x;o.pz=z;o.esc=!o.leao&&rd()<.35;SIN.redemoinho(x,z,2.4,1);SIN.espuma(x,z,1.8,5,1);SIN.anel(x,z,3.6,2.6,1);gotas(x,z,26,3.6,1);ouve(x,z,d=>SND.tapa(vol(d,34)*alto()));if(o.esc){f.nada(o.ha,4.6,2.4);depois(3.4,()=>vivo(f)&&f.faz('corre',{rumo:()=>o.ha,vel:()=>4.4,alto:.3,base:.1,tom:1,t:12}))}else f.tira();for(const b of L){b.cac=0;b.faz('cerca',{x,z,r:6+b.o0*2,lado:o.ls,vel:2.6,fundo:1.1,t:14})}depois(5,()=>{if(o.i==2)D().pula(o.e,3)})}}
    return}
   if(i<3)for(const b of L)if(b.livre&&(i==2||dist(b.E[X],b.E[Z])<26))o.q.roda(o,b);else if(b.livre)b.respira({rumo:rumo(b.E[X],b.E[Z])+PI,vel:4.2,depois:0});
   if(i==1)for(const b of L)if(b.nome=='respira'&&dist(b.E[X],b.E[Z])<Math.max(15,borda()+8))o.q.roda(o,b);
   if(i==2){o.te+=dt;const cola=o.col;
    // gente parada: elas perdem o interesse. Quem mexe o barco as mantém por perto
    if(cola)o.pac-=dt/(anda?160:mi(105,68,CENAS.quieto));o.segura=o.pac>0&&o.ti>66&&o.ti<128?1:0;if(o.pac<=0&&o.ti>30&&o.et=='roda'){D().pula(o.e,3);return}
    const N=o.nf=o.nf||0,HO=[7,17,30,48,60],junto=L.filter(b=>b.nome=='arranca'&&!b.livre);
    if(o.et=='roda'&&N<HO.length&&o.ti>HO[N]&&(N<4||o.pac>.35)){o.nf++;const q=L.slice().sort((a,b)=>BICHOS.doCasco(a.E[X],a.E[Z])-BICHOS.doCasco(b.E[X],b.E[Z])),longe=q.filter(b=>(b.livre||b.nome=='cerca')&&BICHOS.doCasco(b.E[X],b.E[Z])>7);      // quem está de pé olhando não é chamado: sairia voando
    
     // quem olha e quem passa por baixo vem do lado da presa, que é o que a pessoa vê; espera até 9 s por uma que esteja ali
     const vem=longe.find(b=>{const q=noBarco(b);return q[0]*o.ls>B.b+4&&(FB().vira?q[1]<0:q[1]>(FB().porte>2?-3:-9)&&q[1]<10)})||(o.ti>HO[N]+9?longe[0]:null);
     if(N==0||N==3||N==1||o.leao){if(!vem)o.nf--;else if(N==0||N==3)vem.faz('espia',{quanto:.27,t:6});else vem.faz('rente',{rol:2.3*(rd()<.5?1:-1),aoPassar:()=>{treme('S');SND.oco(.2,0);SND.creak()}})}
     else o.q.linha(o,L)}
    if(o.et=='linha'){o.tl+=dt;const j=junto.filter(b=>b.pronta).length;if(!o.ja&&(j>=Math.min(3,junto.length)&&o.tl>4||o.tl>13)){o.ja=1;o.tj=0;o.on=null}
     if(o.ja&&!o.on){const h=o.hl,s=Math.sin(h),c=Math.cos(h),d=Math.max(...junto.map(b=>(b.nx[0]-OFF.x)*s+(b.nx[2]-OFF.z)*c),-99);
      // a onda nasce na frente delas, onde mergulham
      if(d>-(B.b+12)){const D0=B.b+10,x=OFF.x-s*D0,z=OFF.z-c*D0;o.tj=0;o.t0=D0/3.2;o.on=FP.oc.solta({tipo:2,x,z,dir:h,H:FB().onO,T:2.2,L:14,r0:6,dura:12,fi:.5});ouve(x,z,d=>SND.queda(.14,vol(d,30)*alto()));for(let j=-3;j<4;j++)SIN.espuma(x+c*j*1.6,z-s*j*1.6,rd(.6,1.1),rd(2,3.2),.7)}else if((o.tj+=dt)>9){o.ja=0;o.et='roda'}}
     else if(o.ja){o.tj+=dt;const t0=o.t0;
      // a onda chega: o barco sobe e desce, e ela é levada um pouco para longe do casco
      if(!o.bat&&o.tj>t0){o.bat=1;const b3=B3[S.boat],h=o.hl,l=Math.sin(h-FP.st.yaw)>0?-1:1,B1=FP.barco;leva([l*b3.b,0,0],Math.sin(h)*B1.m0*.9,B1.m0*1.7,Math.cos(h)*B1.m0*.9,.9);SND.slap(.7*alto());SND.oco(.5*alto(),0);treme('O');gotas(...doBarco(l*(b3.b+.4),.4),26,3.2,.8);if(S.agua!==0)FP.molha(6,.8);if(tem){gotas(f.E[X],f.E[Z],10,2.4,.3)}o.lt=0}
      if(o.bat){o.lt+=dt;o.lava=1.9*Math.sin(Math.min(1,o.lt/4.5)*PI);if(o.lt>4.5){o.lava=0;o.bat=o.ja=0;o.et='roda'}}if(o.tj>14){o.lava=0;o.bat=o.ja=0;o.et='roda'}}}}
   if(i>2){for(const b of L)if(b.livre)b.respira({rumo:porFora(b,o.h+rd(-.1,.1)),vel:i>3?3:2.4});
    // ela ainda espera um bom tempo; depois se afasta sem pressa, para, olha para trás e some
    if(tem&&!o.fora&&i==4&&o.ti>13&&!o.foi){o.foi=1;o.solta=1;const a=FP.st.yaw+o.ls*PI/2+rd(-.15,.15);depois(1,()=>{if(vivo(f)){o.solta=2;f.nada(a,1.5,.8);depois(6.5,()=>vivo(f)&&f.faz('flutua',{t:11}))}})}}},
  roda(o,b){const B=B3[S.boat];b.faz('cerca',{em:barco,r:Math.max(12.5,B.b+12.5,volta0())+b.o0*2.1,lado:o.lr=o.lr||(rd()<.5?1:-1),vel:2.5,fundo:.85,rol:.3,t:rd(9,14)})},
  // no lado da presa, a uns 28 m, três ou quatro ombro a ombro, apontadas para o casco
  linha(o,L){const h=o.hl=FP.st.yaw-o.ls*PI/2+rd(-.25,.25),s=Math.sin(h),c=Math.cos(h);if(!K().agua(-s*28,-c*28,4))return;L=L.filter(b=>b.livre||b.nome!='espia'&&b.nome!='rente');if(L.length<2){o.nf--;return}o.et='linha';o.tl=0;o.ja=o.bat=0;const m=(L.length-1)/2;L.forEach((b,j)=>{b.pronta=0;b.faz('arranca',{h,de:()=>[OFF.x-s*28+c*(j-m)*3.4,OFF.z-c*28-s*(j-m)*3.4],vai:()=>o.ja})})},
  fim(o){o.lava=0}});
 return{get folga(){return folga},set folga(v){folga=v},guina,doBarco}})();
