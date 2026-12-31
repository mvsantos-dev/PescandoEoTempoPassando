// Grandes encontros com baleias de barbatana (GRANDES, veja grandes.js). O estudo com as fontes está em docs/bichos-grandes.md.
// Números com fonte vão no comentário de cada cena; o resto (distâncias, tempos encurtados, volumes) é ajuste do jogo.
(()=>{
 const PI=Math.PI,{rd,cl,gira,leva}=GRANDES,F=BICHOS._.fer,JU='megaptera-novaeangliae',LINHA=['sink','nibble','bite'],{CENA}=BICHOS._,{DT}=F;
 const pick=l=>l[Math.random()*l.length|0],sv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 // o peixe miúdo que vive em cardume em cada lugar
 const MIUDO={9:'sardinella-aurita',12:'sardinops-melanostictus',13:'sardinops-melanostictus',14:'clupea-harengus',15:'clupea-harengus'},pula=(x,z)=>BICHOS.doCasco(x,z)>.35&&SIN.salto(x,z,SP[MIUDO[S.env]]||SP['sardinella-brasiliensis']||SP.sardinha,rd(.22,.33));
 // peixe miúdo fervendo, com os saltos da espécie certa
 const ferve=(K,x,z,r,k,dt,peixe=0)=>{K.ferve(x,z,r,k,dt,0);if(k>0&&K.dist(x,z)<90&&Math.random()<k*dt*(5+r*7)*peixe){const a=rd(6.283),q=r*Math.sqrt(Math.random());pula(x+Math.sin(a)*q,z+Math.cos(a)*q)}};
 // quanto o barco anda por vontade da pessoa. No bote só vale com os remos na mão: a onda sozinha já o empurra
 const anda=()=>S.boat?NAV.movel?NAV.vel:0:NAV.remo?NAV.vel:0;
 // barulho da pessoa: remando depressa ou com o motor empurrando. o.bar sobe em 3 s e desce em 20
 const barulho=(o,dt)=>{const v=anda(),m=LEME.liga>.5&&S.boat>0;return o.bar=cl((o.bar||0)+(v>.7||m?dt/3:-dt/20),0,1)};
 // barco andando em cima de quem nada, ou quem vem respirando perto demais do casco parado: ela afunda e abre para o lado. Devolve true enquanto foge. parada: 1 vale também para quem está na pose, 2 deixa o filhote curioso encostar
 const cede=(w,dt,parada)=>{if((w.ced=(w.ced||0)-dt)>0)return true;if(w.fim||(parada?w.modo!='nado'&&w.modo!='pose':w.modo!='nado'||w.preso))return false;const v=anda(),s0=B3[S.boat].s0;if(v<.6&&(parada==2||w.nome!='respira'||w.nx[10]<-s0-w.rn[3]))return false;
  const d=Math.min(...[0,3,6].map(i=>BICHOS.doCasco(w.nx[i*3],w.nx[i*3+2])))-w.wn[3];if(d>(v<.6?1.2:11+v*5))return false;const a=CENAS.kit.rumo(w.E[0],w.E[2]);w.ced=5;w.nada(a+cl(gira(w.E[3]-a),-1,1),w.e.v*1.5,Math.max(8,s0+w.wn[3]*2+2));return true};
 // quem já está subindo de boca aberta não atravessa o casco: a de pé sobe mais para lá, a deitada desiste e afunda
 const guarda=(w,dt)=>{if(!w||w.fim||w.nome!='engole')return;const c=w.c,a=CENAS.kit.rumo(w.E[0],w.E[2]);if(w.modo=='pose'){const nd=BICHOS.doCasco(w.E[0],w.E[2])-w.wn[3];if(nd<2.4&&c.px!==undefined){const v=Math.min(4.5,(2.4-nd)*4)*dt;c.px+=Math.sin(a)*v;c.pz+=Math.cos(a)*v;w.E[0]+=Math.sin(a)*v;w.E[2]+=Math.cos(a)*v}}
  else if(anda()>.6&&Math.min(...[0,3,5].map(i=>BICHOS.doCasco(w.nx[i*3],w.nx[i*3+2])))-w.wn[3]<17){w.ced=7;w.nada(a+cl(gira(w.E[3]-a),-.9,.9),w.e.v*1.7,12)}};
 // do meio do barco até a borda, no rumo az do mundo: as distâncias das cenas contam a partir dela
 const borda=az=>{const b=B3[S.boat],a=az-FP.st.yaw,c=Math.cos(a),s=Math.sin(a);return 1/Math.hypot(c/(c>0?b.zf:-b.za),s/b.b)};
 // lugar à frente de quem olha, a tantos metros da borda. Em barco grande foge da proa, e na traineira também do mastro, que taparia a vista
 function acha(o,K,a,b,esp,f,raio){const q=o.dist;for(let i=0;i<14;i++){if(!K.frente(o,a,b,esp+i*.03,f,raio))return false;if(q)return true;const r=Math.abs(gira(o.az-FP.st.yaw)),e=borda(o.az);if(S.bl)return true;if(S.boat>2&&r<.4&&i<10||S.boat==3&&Math.abs(gira(o.az-FP.st.yaw)+.47)<.2&&i<12)continue;const p=K.pelo(o,o.az,o.d+e);if(!K.agua(p[0]-OFF.x,p[1]-OFF.z,f)||raio&&![0,1,2,3,4,5].every(q=>K.agua(p[0]-OFF.x+Math.sin(q*1.05)*raio,p[1]-OFF.z+Math.cos(q*1.05)*raio,f)))continue;o.x=p[0];o.z=p[1];o.d+=e;return true}o.nao=1;return false}
 // a linha está dentro do lugar? devolve a distância ao centro ou null
 const linha=(x,z)=>{const a=PESCA.on&&PESCA.alvo;return a?Math.hypot(a[0]+OFF.x-x,a[2]+OFF.z-z):null};
 // a baleia passa pela linha: leva o peixe da briga ou só a isca. Nada comprado se perde
 function enrosca(x,z,r,K){const d=linha(x,z);if(d===null||d>r)return false;if(PESCA.B)PESCA.rouba();else if(LINHA.includes(G.st)){SND.snap();useBait();PESCA.limpa();PESCA.mostra('cortou',1.9);G.hot=false}else return false;K.treme('Q');return true}
 // quem acabou o que fazia respira e vai embora para o lado de fora, nunca na direção do barco
 const parte=(o,K,id)=>{for(const w of o.b)if(!w.fim&&w.livre&&!w.sb&&(!id||w.id==id)){w.sb=1;w.respira({rumo:K.rumo(w.E[0],w.E[2])+rd(-.8,.8),cauda:1})}};
 // a água que uma baleia de boca aberta levanta: coroa de espuma, cortina que sobe com ela e cai aos poucos, onda curta
 function explode(o,b,x,z,f,K){const{ouve,vol,alto,treme,gotas,dist,depois}=K,d0=dist(x,z),L=b.L;
  ouve(x,z,d=>{SND.rompe(vol(d,42)*alto());if(d<70)treme('x')});for(const[t,k]of[[.7,1],[1.3,.8],[2,.6],[2.9,.4],[4.6,.25]])depois(t+d0/340,()=>SND.em(x,z,()=>SND.chuvisco(vol(dist(x,z),26)*k*f)));
  depois(2.7+d0/340,()=>SND.em(x,z,()=>{SND.tapa(vol(dist(x,z),30)*.8*alto());SND.queda(.22*f,vol(dist(x,z),36)*alto())}));
  for(let i=0;i<22;i++){const a=rd(6.283),r=L*.13*rd(.8,1.7);SIN.espuma(x+Math.sin(a)*r,z+Math.cos(a)*r,rd(.7,1.6),rd(5,10),.9)}
  for(let i=0;i<16;i++){const a=i*.393+rd(.3),r=L*.12;NEVOA.sopra(x+Math.sin(a)*r,.3,z+Math.cos(a)*r,{vx:Math.sin(a)*rd(1,2.6),vy:rd(2.5,6)*f,vz:Math.cos(a)*rd(1,2.6),r:.3,dr:.7,d:rd(.8,1.6),a:.34,g:6,ar:.7})}
  for(let i=0;i<3;i++)depois(i*.25,()=>{for(let j=0;j<6;j++){const a=rd(6.283),r=L*.14;gotas(x+Math.sin(a)*r,z+Math.cos(a)*r,3,rd(2,4.2))}});
  FP.oc.solta({x,z,H:.34*f,fr:L*.4,fi:.5})}
 // peixe tonto que sobrou: de lado, boiando com a corrente
 const tonto=(o,x,z,n,r,K)=>{for(let i=0;i<n;i++)K.depois(rd(0,5),()=>{const a=rd(6.283),q=r*Math.sqrt(Math.random()),X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;if(K.agua(X-OFF.x,Z-OFF.z,.4))SIN.poe(SIN.PEIXE,X,Z,{r:rd(.14,.26),along:.45,giro:rd(6.283),d:rd(18,40),a:.9,...K.deriva()})})};
 // anel de bolhas largo, que fica na água: q={x,z,r,az,l,bol,d}. u de 0 a 1 fecha a volta. As bolhas saem em pulsos
 function anel(q,u,K){const a1=u*2*PI*1.02;q.bol=q.bol||0;while(q.bol<a1){const n=q.n=(q.n||0)+1;q.bol+=1.55/q.r;const a=q.az+q.bol*q.l,R=q.r*(1-.07*q.bol/6.28)+rd(-.2,.2),X=q.x+Math.sin(a)*R,Z=q.z+Math.cos(a)*R;SIN.bolhas(X,Z,rd(.9,1.4),1);if(n%2)F.marca(1,X,Z,rd(1.3,1.6),q.d*rd(.6,.8),{h:rd(.3,.5)});F.marca(0,X,Z,rd(1.4,1.8),q.d*rd(1.1,1.3),{c:.015,a:1.4});for(let i=0;i<3;i++)K.gotas(X+rd(-.6,.6),Z+rd(-.6,.6),2,rd(1.6,2.6));SIN.anel(X,Z,rd(1.6,2.6),1.8,.7);if(rd()<.4)K.ouve(X,Z,d=>SND.borbulha(K.vol(d,16)*.6))}}
 // o anel já desenhado continua chiando: bolhas novas em cima dele
 const chia=(o,x,z,r,n,dt,K)=>{if(!o.bol)return;for(let i=0;i<n;i++)if(Math.random()<dt*20){const a=o.az+Math.random()*o.bol*(o.l||1),q=r*(1-.1*(a-o.az)*(o.l||1)/6.28)+rd(-.4,.4);SIN.bolhas(x+Math.sin(a)*q,z+Math.cos(a)*q,rd(.5,1),1);if(rd()<.5)K.gotas(x+Math.sin(a)*q,z+Math.cos(a)*q,2,rd(1.2,2.2))}SND.laco('chiado',K.vol(K.dist(x,z),13)*.35*Math.min(1,o.bol/4),x,z)};

 // ---------- 1. Rede de bolhas ----------
 // Kosma et al., escholarship qt0mf625bb (Alasca, julho, baleia sozinha): 1 a 6 anéis, em média 3; o de dentro com 37 m² (7 m de largura, conta nossa) e o de fora umas 7 vezes a área (18 m);
 // 80 s para fazer a rede, 10 s da última bolha até a subida. Aqui a rede leva 40 s e a espera 7. Comendo krill ela fechava a boca antes de chegar em cima: na Antártida a boca aberta fora da água é licença do jogo. NOAA (boletim 3a96d00, Nova Inglaterra): apareceu nuvem de bolha, recolha a linha.
 const REDE={n:'Rede de bolhas',tam:'g',s:[24,46,13,36,32],onde:[13,14,16],mes:{13:[5,6,7,8,9],14:[5,6,7,8,9],16:[12,1,2,3]},quando:c=>c.hora>5&&c.hora<11&&c.vento<9&&c.mar<2.4&&c.chuva<.4&&c.neblina<.4,pesca:{k:[1.15,1.4,.35,1.1,1.7]},h:1.4,hora:7,arte:'fSb '+JU};
 // k baleias sobem juntas em volta de x,z, cada uma com a garganta virada para um lado; a da frente mostra a boca para quem olha
 function sobem(o,x,z,n,az,K){const V=[[-1.9,.0,1],[2.1,2.3,-1],[.6,-1.6,1]];o.sobe=[];const l=o.l0||1;for(let i=0;i<n;i++){const[f,s]=V[i],X=x+Math.sin(az)*f+Math.cos(az)*s*l*(i?1:.6),Z=z+Math.cos(az)*f-Math.sin(az)*s*l*(i?1:.6),h=i==0?az+PI-l*rd(.75,1):i==1?az+PI/2*l+rd(-.2,.4)*l:az-PI/2*l-rd(-.2,.4)*l;
   const b=K.bicho(o,JU,{x:X,z:Z,rumo:h,fundo:16,escala:i?rd(.78,.95):rd(.95,1.04)});if(!b)continue;b.faz('engole',{jeito:'pe',x:X,z:Z,rumo:h,quanto:rd(.31,.36)-i*.03,boca:.66,espera:.3+i*rd(.35,.7)});o.sobe.push(b)}}
 // uma rede: o anel de fora, o de dentro, o peixe que ferve cada vez mais apertado
 function rede(o,q,u,dt,K){const{x,z}=q;anel(q,cl(u/q.m,0,1),K);chia(q,x,z,q.r,2,dt,K);if(q.b2){const w=q.b2;w.x=x;w.z=z;w.d=q.d*.7;anel(w,cl((u-q.m)/(1-q.m),0,1),K);chia(w,x,z,w.r,3,dt,K)}}
 GRANDES.nova({id:'rede-de-bolhas',...REDE},{
  ini(o){K_();o.kit.chama(o,JU);function K_(){o.kit=CENAS.kit}},
  f:[o=>{const K=o.kit,q=Math.sqrt(CENAS.quieto);if(!acha(o,K,mi(25,13.5,q),mi(31,16.5,q),.4,20,11))return;o.l0=rd()<.5?1:-1;o.n=o.id&&S.env==16?pick([2,2,1]):pick([3,3,2]);
    // ela mostra as costas e a cauda ao lado de onde vai trabalhar
    const p=K.pelo(o,o.az+o.l0*.34,o.d*1.12),a=o.a=K.bicho(o,JU,{x:p[0],z:p[1],rumo:o.az-o.l0*(PI/2-.3),fundo:4});if(a)a.respira({rumo:o.az-o.l0*(PI/2-.3),cauda:1});
    o.rede={az:rd(6.283),l:o.l0,r:8,m:.62,d:38,b2:{az:rd(6.283),l:o.l0,r:4.3}};o.rede.x=o.x;o.rede.z=o.z;o.av=K.aves(o,9,o.x,o.z,{r:5,alt:8.5,perto:1})},
   o=>{if(o.a)o.a.some()},
   o=>{const K=o.kit;if(o.foge){for(const s of[-1,1]){const p=K.pelo(o,K.rumo(o.x,o.z)+s*.5,K.dist(o.x,o.z)+30),b=K.bicho(o,JU,{x:p[0],z:p[1],rumo:o.az+s*.6,fundo:5});if(b){b.respira({rumo:o.az+s*.6,cauda:1});o.va=1}}}else sobem(o,o.x,o.z,o.n,K.rumo(o.x,o.z),K)},
   // quieto: elas fazem outra rede, menor e mais perto. Com barulho, vão embora respirando
   o=>{const K=o.kit;if(o.av)o.av.merg=.2;if(o.foge||o.bar>.35)return;const x=o.x,z=o.z,d=K.dist(x,z),a=K.rumo(x,z)-o.l0*rd(.3,.5);for(const e of[Math.max(14+borda(a),d*.78),d,d*1.2]){const p=K.pelo(o,a,e);if([0,1,2,3,4,5].every(q=>K.agua(p[0]-OFF.x+Math.sin(q*1.05)*9,p[1]-OFF.z+Math.cos(q*1.05)*9,20))){o.r2={x:p[0],z:p[1],az:rd(6.283),l:-o.l0,r:5.2,m:1,d:18};break}}},
   o=>{const K=o.kit;K.solta(o.av);for(const b of o.b)if(!b.fim&&b.livre)b.respira({rumo:K.rumo(b.E[0],b.E[2])+rd(-.5,.5),cauda:1})}],
  p(o,dt,i,u){const K=o.kit,q=o.rede;if(!q)return;if(o.sobe)for(const w of o.sobe)guarda(w,dt);const b=barulho(o,dt),kr=S.env==16;let{x,z}=o;
   if(i==0){// as primeiras bolhas, uma a uma, fazendo a curva
    if(o.t>9)anel(q,(o.t-9)/(o.e.s[0]-9)*.2,K)}
   if(i==1){rede(o,q,.12+.88*cl(u/.84,0,1),dt,K);
    // o barco entrou no círculo: elas param. A rede se desfaz e o grupo respira mais longe
    if(u>.3&&!o.foge&&K.dist(x,z)<q.r+borda(K.rumo(x,z))+(b>.6?11:3)){o.foge=1;if(o.av)K.solta(o.av)}
    if(u>.85&&!o.foge){if(!o.morro){o.morro=FP.oc.solta({tipo:3,x,z,H:0,r0:6,dura:40});for(let j=0;j<9;j++)K.depois(rd(0,5),()=>pula(x+rd(-4,4),z+rd(-4,4)))}o.morro.A=Math.min(.42,o.morro.A+dt*.09);SND.cala=Math.max(SND.cala,sv(.85,.92,u)*.8)}
    const ln=linha(x,z);if(ln!==null&&ln<q.r&&Math.random()<dt*.9)K.treme('c')}
   if(i<3){const k=o.foge?Math.max(0,.5-o.ti*.05):K.rampa(o,[.25,1,.5]);ferve(K,x,z,5.6-(i==1?u*2.6:i?2:0),k,dt,kr?0:.14);K.mancha(o,x,z,i?6.5:8,o.foge?0:K.rampa(o,[.25,.6,.1]),kr?[.62,.27,.2,.1]:[.36,.66,.64,.1])}
   if(i==2&&o.morro&&o.sobe&&o.sobe.length)o.morro.t=Math.max(o.morro.t,o.morro.dura-6);
   SND.cala=i==1?SND.cala:Math.max(0,SND.cala-dt*.7);
   if(i==3){const r=o.r2;if(r&&!r.foi){const v=o.ti-6;if(v>0){if(K.dist(r.x,r.z)<r.r+borda(K.rumo(r.x,r.z))+5||b>.5)r.foi=o.foge=1;rede(o,r,v/13,dt,K);ferve(K,r.x,r.z,4-v*.12,Math.min(1,v/9),dt,kr?0:.14);K.mancha(o,r.x,r.z,6,Math.min(.6,v/12),kr?[.62,.27,.2,.1]:[.36,.66,.64,.1]);if(o.av){o.av.x+=(r.x-o.av.x)*dt*.4;o.av.z+=(r.z-o.av.z)*dt*.4}
       if(v>16.5&&!r.foi){r.foi=1;for(const w of o.b)if(!w.fim)w.some();o.x=r.x;o.z=r.z;o.az=K.rumo(r.x,r.z);o.l0=-o.l0;sobem(o,r.x,r.z,Math.min(2,o.n),o.az,K)}}}
     // o que sobrou da primeira subida: elas respiram de lado, papo cheio
     for(const w of o.b)if(!w.fim&&w.livre&&!w.sb){w.sb=1;w.respira({rumo:K.rumo(w.E[0],w.E[2])+rd(-.9,.9)})}}
   if(i==4){K.mancha(o,x,z,5,.1*(1-u),[.36,.66,.64,.1]);if(Math.random()<dt*.8)SIN.anel(x+rd(-7,7),z+rd(-7,7),rd(.4,.9),1.3,.7)}},
  // perto do cardume apertado morde mais, e é ali que elas sobem
  isca(o,X,Z){return o.rede&&o.i<4&&o.i!=2&&Math.hypot(X-o.x,Z-o.z)<11?1.5:1},
  rompe(o,q){const K=o.kit;if(!o.sobe||!o.sobe.includes(q.b)){K.ouve(q.x,q.z,d=>SND.rompe(K.vol(d,40)*K.alto()*.6));return}explode(o,q.b,q.x,q.z,1,K);if(q.b==o.sobe[0]){const f=o.i<3?1:0;enrosca(o.x,o.z,f?8:6,K);if(S.env!=16){for(let j=0;j<14;j++)K.depois(rd(0,1.6),()=>pula(q.x+rd(-5,5),q.z+rd(-5,5)));tonto(o,o.x,o.z,f?9:6,8,K)}else K.gotas(q.x,q.z,12,3);if(K.dist(q.x,q.z)<40)LEGENDA.diz('água caindo da boca da baleia',q.x,q.z)}},
  fim(o){SND.cala=0;const e=FP.EFE;if(e.nod&&o.rede)e.nod[3]=0;if(o.morro)o.morro.t=Math.max(o.morro.t,o.morro.dura-2)}});
 // ---------- 2. O cardume foge para baixo do barco ----------
 // New Hampshire, 23/07/2024, perto das 8 h: jubarte caiu na popa de um barco parado, de motor desligado (Maritime Executive, National Geographic). Califórnia, novembro de 2020, de manhã:
 // "o peixinho apareceu de repente em toda a volta" (cbc.ca/lite/story/1.5791001). Ela não ataca: está comendo e não liga para o barco. Quem sai da mancha a tempo vê a subida onde estava.
 // ponto do barco (lado, frente) no mundo, e para que lado fica o mar dali
 const doBarco=(l,f)=>{const w=FP.casco([l,0,f]);return[w[0]+OFF.x,w[2]+OFF.z]};
 // peixe miúdo colado no casco, por toda a volta. k de 0 a 1
 function cerco(o,k,dt,K){if(k<=0)return;let n=k*dt*70;for(;n>0;n--){if(Math.random()>n)continue;const az=rd(6.283),r=borda(az)+.25+3.4*Math.random()**1.6,X=OFF.x+Math.sin(az)*r,Z=OFF.z+Math.cos(az)*r,u=Math.random();if(!K.agua(X-OFF.x,Z-OFF.z,.4))continue;if(u<.4)SIN.anel(X,Z,rd(.25,.6),rd(.8,1.2),.85);else if(u<.8)K.gotas(X,Z,3,rd(1.3,2.6));else SIN.espuma(X,Z,rd(.2,.5),rd(1,2),.85);if(rd()<.13)pula(X,Z);
   // o vulto do cardume, apertado contra o casco, todo virado para o mesmo lado
   if(rd()<.18){const r3=borda(az)+rd(.3,2);SIN.poe(SIN.LUZ,OFF.x+Math.sin(az)*r3,OFF.z+Math.cos(az)*r3,{cinza:1,r:rd(.1,.2),giro:-az,a:.75,d:rd(.35,.8),vx:Math.cos(az),vz:-Math.sin(az)})}if(rd()<.6){const r2=borda(az)+.2+rd(2.2);SIN.poe(SIN.SOMBRA,OFF.x+Math.sin(az)*r2,OFF.z+Math.cos(az)*r2,{r:rd(.16,.3),along:.42,giro:-az+(o.gi||0)+rd(-.3,.3),d:rd(1.2,2.4),a:.8,vx:Math.cos(az)*.7,vz:-Math.sin(az)*.7})}
   // batidinhas no casco
   if(rd()<.06)SND.oco(rd(.08,.24),rd(-1,1)*B3[S.boat].zf*.6)}SND.laco('ferve',k*.62,OFF.x,OFF.z)}
 GRANDES.nova({id:'cardume-em-volta-do-barco',n:'O cardume embaixo do barco',tam:'g',s:[26,38,24,22,40],onde:[14,9,12],mes:{14:[5,6,7,8,9],9:[9,10,11],12:[9,10,11]},quando:c=>!S.bl&&c.hora>5.5&&c.hora<12&&c.vento<9&&c.mar<2.8&&c.prof>25&&c.chuva<.4,pesca:{k:[1.1,1.9,.15,.35,1]},h:2.6,hora:7.6,barco:1,arte:'fvSb '+JU},{
  ini(o){o.kit=CENAS.kit;if(S.bl)o.nao=1;else o.kit.chama(o,JU)},
  f:[o=>{const K=o.kit;if(!acha(o,K,38,50,.4,20,8))return;o.A=[o.x,o.z];o.av=K.aves(o,8,o.x,o.z,{r:6,alt:8,perto:1});o.av.merg=.12;
    // longe, ela já está comendo desse jeito: é o que vai acontecer
    K.depois(10,()=>{if(o.e.fim||o.i>1)return;const h=K.rumo(...o.A)+PI-.9,b=K.bicho(o,JU,{x:o.A[0],z:o.A[1],rumo:h,fundo:16,escala:.92});if(b)b.faz('engole',{jeito:'pe',x:o.A[0],z:o.A[1],rumo:h,quanto:.3,boca:.66,espera:.4});o.longe=b})},
   // o cardume foge dela na direção do barco
   o=>{o.pc=o.A.slice()},
   // silêncio, o clarão embaixo, e a subida
   o=>{SND.cala=.9;const K=o.kit,b3=B3[S.boat],saiu=o.p&&Math.hypot(OFF.x-o.p[0],OFF.z-o.p[1])>7+b3.b;let l=Math.sin(K.olhar()-FP.st.yaw)<0?-1:1,x,z,h;o.lado=l;
     if(saiu){[x,z]=o.p;h=K.rumo(x,z)+PI-.8*l;o.saiu=1}else{const f=cl(b3.eye[2]+(S.boat>2?2.5:1.3),b3.za*.6,b3.zf*.55);[x,z]=doBarco(l*(hbf(b3,f)+3.6),f);if(anda()>.6)[x,z]=doBarco(l*3,b3.za-8);h=K.rumo(x,z)+PI-l*rd(.95,1.2)}
     if(!K.agua(x-OFF.x,z-OFF.z,18)){o.nada=1;o.e.s[2]=6;return}
     o.x=x;o.z=z;const b=o.b2=K.bicho(o,JU,{x,z,rumo:h,fundo:16,escala:.97});o.tw=4.2;if(b)b.faz('engole',{jeito:'pe',x,z,rumo:h,quanto:.36,boca:.68,espera:o.tw,recua:-1.2});o.morro=FP.oc.solta({tipo:3,x,z,H:0,r0:4.5,dura:30})},
   o=>{const K=o.kit;if(o.av)o.av.merg=.25;if(o.b2)tonto(o,o.x,o.z,7,6,K);
     // ela respira logo ali e o bafo passa por cima
     const a=K.rumo(o.x,o.z)+rd(-.4,.4),p=K.pelo(o,a,borda(a)+rd(13,17));K.depois(7,()=>{if(o.e.fim||!K.agua(p[0]-OFF.x,p[1]-OFF.z,8))return;const b=K.bicho(o,JU,{x:p[0],z:p[1],rumo:a+PI/2*o.lado,fundo:5});if(b)b.respira({rumo:a+PI/2*o.lado,cauda:1})})},
   // o cardume se junta longe e ela continua comendo por lá
   o=>{const K=o.kit;for(let k=0;k<20;k++){const p=K.pelo(o,K.olhar()+rd(-.7,.7),rd(50,66));if(!K.agua(p[0]-OFF.x,p[1]-OFF.z,20))continue;o.pc=p;if(o.av){o.av.x=p[0];o.av.z=p[1];o.av.merg=.12}K.depois(12,()=>{if(o.e.fim)return;const h=K.rumo(...p)+PI+.9,b=K.bicho(o,JU,{x:p[0],z:p[1],rumo:h,fundo:16});if(b)b.faz('engole',{jeito:'pe',x:p[0],z:p[1],rumo:h,quanto:.3,boca:.66})});return}o.pc=null}],
  p(o,dt,i,u){const K=o.kit;if(!o.A)return;parte(o,K);
   if(i==0){ferve(K,o.A[0],o.A[1],5,sv(0,.3,u)*(o.t>13&&o.t<20?.3:1),dt,.15)}
   if(i==1){const c=o.pc,d=K.dist(c[0],c[1]),e=borda(K.rumo(c[0],c[1]))+1.5;
     if(!o.chegou){const v=Math.min(4.6,.8+d*.16)*dt;c[0]-=(c[0]-OFF.x)/d*v;c[1]-=(c[1]-OFF.z)/d*v;ferve(K,c[0],c[1],Math.min(4.5,2+d*.1),1,dt,.22);if(d<e+2){o.chegou=1;o.ti=0;o.p=[OFF.x,OFF.z];o.k=0}o.x=c[0];o.z=c[1];
       // cardume correndo empurra a água na frente
       if(Math.random()<dt*7)SIN.anel(c[0]+rd(-2,2),c[1]+rd(-2,2),rd(.8,1.6),1.2,.8);o.segura=u>.45&&o.t<95?1:0}
     else{o.segura=0;
       // o peixe acompanha a sombra do barco devagar; quem anda deixa o cardume para trás
       const D=Math.hypot(OFF.x-o.p[0],OFF.z-o.p[1]);o.k=Math.min(1,o.k+dt*.3);if(D>7+B3[S.boat].b){ferve(K,o.p[0],o.p[1],4,o.k,dt,.25);o.x=o.p[0];o.z=o.p[1]}else{cerco(o,o.k*(u>.96?.4:1),dt,K);o.x=OFF.x;o.z=OFF.z;if(linha(OFF.x,OFF.z)!==null&&LINHA.includes(G.st)&&Math.random()<dt*1.1){FP.nib();K.treme('n')}}
       // barco solto que só deriva leva o cardume junto
       if(anda()<.6&&D>.1&&D<9){const q=Math.min(1,dt*1.4/D);o.p[0]+=(OFF.x-o.p[0])*q;o.p[1]+=(OFF.z-o.p[1])*q}}
     if(o.av){const q=o.chegou?o.p:c;o.av.x+=(q[0]-o.av.x)*dt*.7;o.av.z+=(q[1]-o.av.z)*dt*.7;o.av.merg=o.chegou?.05:.2}}
   if(i==2){if(o.nada)return;const b=o.b2;if(!b)return;
     // o peixe some de uma vez; embaixo clareia e a água estufa
     if(!o.foi){SND.cala=Math.max(SND.cala,.85);const w=o.ti/(o.tw+1);K.mancha(o,o.x,o.z,3.4+w*1.6,Math.min(.8,w*.9),[.5,.8,.7,.05]);if(o.morro)o.morro.A=Math.min(.4,o.morro.A+dt*.07);if(Math.random()<dt*(4+w*16)){const a=rd(6.283),r=rd(2.8);SIN.bolhas(o.x+Math.sin(a)*r,o.z+Math.cos(a)*r,rd(.4,1),1)}if(w>.35&&!o.bo){o.bo=1;SND.em(o.x,o.z,()=>SND.borbulha(.8*K.alto()));SND.oco(.5);K.treme('S')}
       // barco andando para cima dela: ela sobe um pouco mais para lá
       }else SND.cala=Math.max(0,SND.cala-dt*.8);
     const nd=BICHOS.doCasco(b.E[0],b.E[2]),q=b.wn[3]+.9;if(!o.saiu&&nd<q+1.2&&b.c.px!==undefined){const a=K.rumo(b.c.px,b.c.pz);b.c.px+=Math.sin(a)*(q+1.2-nd)*dt*3;b.c.pz+=Math.cos(a)*(q+1.2-nd)*dt*3}
     // com ela de fora, a água que sobra continua empurrando o barco
     o.segura=u>.9&&!b.fim&&!b.livre&&o.ti<27?1:0}
   else if(i>2)SND.cala=Math.max(0,SND.cala-dt*.8);
   if(i>2&&o.b2){const v=i>3?0:.7*(1-sv(0,.8,u));if(v>0||o.mc){o.mc=v;K.mancha(o,o.x,o.z,5+u*3,v,[.5,.8,.7,.05])}}
   if(i==4&&o.pc){ferve(K,o.pc[0],o.pc[1],5,.9*(1-sv(.8,1,u)),dt,.12);o.x=o.pc[0];o.z=o.pc[1]}},
  rompe(o,q){const K=o.kit,b=q.b;if(b!=o.b2){explode(o,b,q.x,q.z,.8,K);return}o.foi=1;if(o.morro)o.morro.t=Math.max(o.morro.t,o.morro.dura-5);explode(o,b,q.x,q.z,1.15,K);enrosca(q.x,q.z,7,K);for(let j=0;j<16;j++)K.depois(rd(0,1.5),()=>pula(q.x+rd(-4,4),q.z+rd(-4,4)));
   const d=BICHOS.doCasco(q.x,q.z);if(d>9)return;
   // perto: o casco sobe do lado dela, é jogado para o outro e a água entra. Metros por segundo ao quadrado vezes a massa, ajuste do jogo
   const b3=B3[S.boat],m=FP.barco.m0,l=o.lado,k=1-d/14,g=[1,1,.85,.55,.3][S.boat]*k*K.alto(),h=K.rumo(q.x,q.z);leva([l*b3.b*.8,0,b3.eye[2]*.5],-Math.sin(h)*m*1.5*g,m*3.6*g,-Math.cos(h)*m*1.5*g,1.3);K.depois(1.5,()=>leva([l*b3.b*.7,0,b3.eye[2]*.5],-Math.sin(h)*m*.6*g,-m*1.8*g,-Math.cos(h)*m*.6*g,1.2));
   K.treme('O');K.depois(.5,()=>{if(S.agua!==0)FP.molha(22,1);SND.agua(1);if(S.boat<3)G.bail=cl((G.bail||0)+[.15,.12,.05][S.boat],0,1);for(let i=0;i<46;i++)FP.pinga([rd(-2,2),rd(3,6),rd(-1,4)],[rd(-1,1),rd(-3,0),rd(-1,1)],1.2)});K.depois(3,()=>{if(S.agua!==0)FP.molha(10,1);SND.tapa(.7*K.alto())})},
  fim(o){SND.cala=0;if(o.morro)o.morro.t=Math.max(o.morro.t,o.morro.dura-2)}});
 // ---------- 3. O carrossel no escuro e a jubarte que rouba ----------
 // Fiordes do norte da Noruega, novembro a janeiro (Domenici et al. 2000, Simon et al. 2005; DAN, National Geographic: relato de fotógrafos). O golpe de cauda atordoa o arenque e se ouve embaixo;
 // o relógio do jogo anda uma hora a cada 15 s: começando antes das 13 h, a jubarte sobe no lusco-fusco. 61% dos golpes vêm depois de uma investida. A jubarte sobe por dentro da bola e as orcas vão embora sem comer. O baque chega pelo casco: volume e frequência são ajuste do jogo.
 const ORCA='orcinus-orca';
 function baque(o,x,z,f,K){const d=K.dist(x,z),v=f*K.vol(d,30);SND.oco(.75*v);SND.em(x,z,()=>SND.tijolo.N(74,.34,'sine',.3*v*K.alto(),31,0,.006));SND.dentro(x,z,()=>SND.tijolo.N(120,.2,'sine',.4*f,40));if(d<45)K.treme('c');LEGENDA.diz('pancada surda debaixo do barco',undefined,undefined,20)}
 // escama solta: brilho que pisca e desce
 const escama=(x,z,r,n,dt)=>{for(let i=0;i<n;i++)if(Math.random()<dt*7){const a=rd(6.283),q=r*Math.sqrt(Math.random());SIN.poe(SIN.LUZ,x+Math.sin(a)*q,z+Math.cos(a)*q,{cinza:1,r:rd(.09,.2),giro:rd(6.283),a:.85,d:rd(.4,1.1),vx:rd(-.2,.2),vz:rd(-.2,.2)})}};
 // cada orca na sua roda. Ora corre com a dorsal de fora, ora vira a barriga branca para a bola
 // ir embora para um lado sem nunca cruzar o barco
 const sai=(K,b,h)=>{const a=K.rumo(b.E[0],b.E[2]);return a+cl(gira(h-a),-.9,.9)+rd(-.1,.1)};
 const roda=(o,b,j)=>{if(b.fim)return;b.q0={em:o.pc,r:5.6+(j%2)*2.1,lado:o.lado,fundo:.95,rol:0,vel:3.6+j*.15,t:200};b.faz('cerca',b.q0)};
 GRANDES.nova({id:'carrossel-com-jubarte-ladra',n:'A jubarte que rouba as orcas',tam:'g',s:[26,34,46,28,36],onde:[14,15],mes:[11,12,1,2],quando:c=>c.hora>10&&c.hora<13&&c.vento<9&&c.mar<2.2&&c.neblina<.4&&(c.mes!=2||c.lua>.5),pesca:{k:[1.1,1.2,.9,1.1,1.75]},h:2.2,hora:11.4,barco:3,arte:'nfb '+ORCA},{
  ini(o){o.kit=CENAS.kit;o.kit.chama(o,ORCA);o.kit.chama(o,JU)},
  f:[o=>{const K=o.kit,q=CENAS.quieto;if(!acha(o,K,mi(29,23,q),mi(34,26,q),.45,20,10))return;o.pc={x:o.x,z:o.z};o.lado=rd()<.5?1:-1;const p=K.pelo(o,o.az+o.lado*.5,o.d+26),h=K.rumo(o.x,o.z)+PI;o.g=BICHOS.grupo(ORCA,5,{x:p[0],z:p[1],rumo:Math.atan2(o.x-p[0],o.z-p[1]),fundo:3,raio:7});o.b.push(...o.g.lista);o.g.lista.forEach((b,j)=>K.depois(j*1.6,()=>b.fim||b.respira({rumo:Math.atan2(o.pc.x-b.E[0],o.pc.z-b.E[2])})))},
   // uma a uma elas entram na roda
   o=>{const K=o.kit;o.av=K.aves(o,8,o.pc.x,o.pc.z,{r:4.5,alt:5.5,perto:1});o.av.merg=.12;o.g.lista.forEach((b,j)=>{b.tr=j*1.7;if(!b.q0)roda(o,b,j)})},
   o=>{o.ba=2},
   // sem peixe não há festa: elas se juntam adiante e vão embora respirando
   o=>{const K=o.kit;K.solta(o.av);o.fora=K.rumo(o.pc.x,o.pc.z)+o.lado*rd(.5,.9);for(const[j,b]of o.g.lista.entries())if(!b.fim)K.depois(j*.7,()=>b.fim||b.respira({rumo:sai(K,b,o.fora),vel:4}))},
   o=>{const K=o.kit;for(const b of o.b)if(!b.fim&&b.id==JU)b.respira({rumo:K.rumo(b.E[0],b.E[2])+rd(-.4,.4),cauda:1})}],
  p(o,dt,i,u){const K=o.kit,c=o.pc;if(!c)return;if(!i&&o.g)o.g.lista.forEach((w,j)=>{if(!w.fim&&w.livre&&!w.q0&&w.soprou!==undefined&&o.ti>j*1.6+3){w.tr=0;roda(o,w,j)}});const b=barulho(o,dt),d=K.dist(c.x,c.z),e=borda(K.rumo(c.x,c.z));
   // quieto, a roda deriva para perto do barco; com motor ou remada forte elas levam a bola para longe
   if(i>0&&i<3&&!o.jb){const a=K.rumo(c.x,c.z),hd=BICHOS.doCasco(c.x,c.z),v=b>.35?1.6:hd>19?-.32:hd<17?.7:0,x=c.x+Math.sin(a)*v*dt,z=c.z+Math.cos(a)*v*dt;if(K.agua(x-OFF.x,z-OFF.z,20)&&d<70){c.x=x;c.z=z}o.x=c.x;o.z=c.z}
   if(i<3&&!o.foi){const k=i==0?sv(.2,1,u)*.35:i==1?.35+.5*u:.9;ferve(K,c.x,c.z,i?3.2:6,k,dt,.24);if(i)ferve(K,c.x,c.z,2.4,k,dt,.24);if(o.av){o.av.x=c.x;o.av.z=c.z}for(const w of o.g.lista)if(w.q0&&!w.fim&&i){w.tr=(w.tr||0)+dt;const v=w.tr%10>5.6;w.q0.rol+=((v?1.45:0)-w.q0.rol)*dt*2;w.q0.fundo=v?.62:.95}escama(c.x,c.z,i?4.6:8,i?3:1,dt);if(i)K.mancha(o,c.x,c.z,4.2,.55*(i==1?sv(0,.5,u):1),[.42,.52,.54,.12])}
   // barco andando para cima da roda: as orcas afundam e abrem, e só voltam quando ele para
   if(i<3&&!o.jb&&o.g)o.g.lista.forEach((w,j)=>{if(!w.q0||w.fim)return;if(cede(w,dt))w.vo=1;else if(w.vo){w.vo=0;roda(o,w,j)}});
   // pancadas de cauda: longe no começo, depois na bola, com clarão de bolha e peixe tonto
   o.ba=(o.ba===undefined?5:o.ba)-dt;if(o.ba<0&&i<3&&!o.jb){o.ba=i==2?rd(3.4,6):rd(5,9);const a=rd(6.283),r=i?rd(1.5,4):6,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;baque(o,x,z,i==2?1:i?.8:.55,K);if(i){F.marca(1,x,z,rd(1.4,2),1.9,{h:.34});F.pancada(x,z,a,2.6,.5,i==2?4.4:3.2,.08);SIN.bolhas(x,z,1.1,1);SIN.espuma(x,z,rd(.8,1.3),rd(2.5,4),.9);tonto(o,x,z,2,2,K);if(i==2)for(let j=0;j<8;j++)K.depois(rd(0,.5),()=>pula(x+rd(-1.6,1.6),z+rd(-1.6,1.6)));
     // de vez em quando a cauda aparece
     if(i==2&&rd()<.3){const q=o.g.lista.find(b=>!b.fim&&b.vis&&b.nome=='cerca');if(q){q.faz('cauda',{n:1});K.depois(5,()=>{if(!o.jb)roda(o,q,1)})}}}}
   if(i==2&&u>.6&&!o.jb){// embaixo da bola a água estufa; o cardume inteiro pula e as orcas abrem
     o.jb=1;o.tj=0;if(o.av)o.av.merg=.3;if(d<e+10){const a=K.rumo(c.x,c.z);for(const m of[15,11])if(K.agua(Math.sin(a)*(e+m),Math.cos(a)*(e+m),14)){c.x=OFF.x+Math.sin(a)*(e+m);c.z=OFF.z+Math.cos(a)*(e+m);break}}const h=K.rumo(c.x,c.z)+PI-o.lado*.85,w=o.w=K.bicho(o,JU,{x:c.x,z:c.z,rumo:h,fundo:16});if(w)w.faz('engole',{jeito:'pe',x:c.x,z:c.z,rumo:h,quanto:.36,boca:.68,espera:3.4});o.morro=FP.oc.solta({tipo:3,x:c.x,z:c.z,H:0,r0:5.5,dura:30});SND.cala=.6}
   if(o.jb)guarda(o.w,dt);
   if(o.jb&&!o.foi){o.tj+=dt;o.morro.A=Math.min(.45,o.morro.A+dt*.13);if(o.tj>2&&!o.abre){o.abre=1;for(let j=0;j<26;j++)K.depois(rd(0,1.3),()=>pula(c.x+rd(-4,4),c.z+rd(-4,4)));for(const b of o.g.lista)if(!b.fim){let h=Math.atan2(b.E[0]-c.x,b.E[2]-c.z);const r=K.rumo(b.E[0],b.E[2]),q=gira(h-r);
      // quem está do lado do barco abre para fora dele, e por baixo do casco
      if(K.dist(b.E[0],b.E[2])<e+34)h=r+cl(q,-1.2,1.2);b.nada(h,5.5,Math.max(3,B3[S.boat].s0+b.wn[3]*1.5+1.2));b.c.curva=.8}K.treme('S')}}
   if(o.jb&&i==2){o.tj+=o.foi?dt:0;o.segura=u>.93&&o.w&&!o.w.fim&&!o.w.livre&&o.tj<16?1:0}
   if(o.foi||!o.jb)SND.cala=Math.max(0,SND.cala-dt*.6);
   if(i==3){for(const b of o.g.lista)if(!b.fim&&b.livre)b.respira({rumo:sai(K,b,o.fora),vel:4});const w=o.w;if(w&&!w.fim&&w.livre&&!o.sp){o.sp=1;w.respira({rumo:K.rumo(w.E[0],w.E[2])+o.lado*1.2})}}
   if(i>2){escama(c.x,c.z,8,i==3?2:1,dt*(1-(i==4?u:0)));K.mancha(o,c.x,c.z,5,.25*(i==3?1-u:0),[.42,.52,.54,.12])}},
  // o peixe tonto que sobrou chama os outros
  isca(o,X,Z){return o.pc&&o.i>2&&Math.hypot(X-o.pc.x,Z-o.pc.z)<11?1.6:1},
  rompe(o,q){const K=o.kit;if(q.b!=o.w)return;o.foi=1;if(o.morro)o.morro.t=Math.max(o.morro.t,o.morro.dura-5);explode(o,q.b,q.x,q.z,1.1,K);enrosca(q.x,q.z,6.5,K);tonto(o,q.x,q.z,12,8,K);
   // a água que ela empurrou chega ao casco
   const d=K.dist(q.x,q.z);if(d<34){const h=K.rumo(q.x,q.z),m=FP.barco.m0,k=(1-d/34)*[1.6,1.5,1.2,.9,.5][S.boat]*K.alto();K.depois(d/9,()=>{leva([0,0,0],-Math.sin(h)*m*k,m*k*.9,-Math.cos(h)*m*k,1.6);K.treme('O')})}},
  fim(o){SND.cala=0;if(o.morro)o.morro.t=Math.max(o.morro.t,o.morro.dura-2)}});
 // ---------- 4. Corrida de machos atrás da fêmea ----------
 // Grupo competitivo de jubartes (Equador: 3 a 17, em média 8; Havaí e Brasil iguais no jeito): fêmea na frente, o acompanhante principal colado nela, os outros atrás. 5 nós em média (2,6 m/s) e até 10 a 12;
 // zigue-zague, cortina de bolha, cabeça para fora com a garganta cheia, cauda chicoteando de lado, sopros que soam "como trens passando". Aqui cabem 4 ou 5. Barco parado: elas desviam sozinhas.
 // rota: um caminho reto que passa a D metros da borda, com água em toda a volta. Devolve o ponto mais perto e o rumo
 function rota(K,D,a,b,f,esp=.7){for(let k=0;k<70;k++){const az=K.olhar()+rd(-esp,esp)*(1+k*.03),d=D+borda(az),s=rd()<.5?1:-1,h=az+PI/2*s,x=Math.sin(az)*d,z=Math.cos(az)*d;let ok=1;for(let u=-a;u<=b&&ok;u+=14)if(!K.agua(x+Math.sin(h)*u,z+Math.cos(h)*u,f))ok=0;if(ok)return{az,h,s,x:x+OFF.x,z:z+OFF.z}}return null}
 // a garganta cheia e a cabeça alta: o macho se faz maior, alcança o outro (o.em) e joga o corpo em cima dele
 CENA.cabeca=function*(b,o){const{E,c,L}=b,m=o.em,h=o.rumo;F.solta(b);F.nadando(b);F.naPose(b,4);b.preso=1;c.k=2.4;c.kv=2.6;c.onda=.8;c.h=h;b.forca=.3;b.frq=.75;b.papo=1;b.fd=[.1,0,-.2];b.fe=b.fd;const l=(E[0]-m.E[0])*Math.cos(h)-(E[2]-m.E[2])*Math.sin(h)>0?1:-1;let bt=0;
  for(let t=0;t<5.4;t+=DT){const cai=t>2.9,g=(b.wn[3]+m.wn[3])*(cai?.55:1.15)*l,q=cai?1.5:L*.12,x=m.E[0]+Math.cos(h)*g+Math.sin(h)*q,z=m.E[2]-Math.sin(h)*g+Math.cos(h)*q,dx=x-c.px,dz=z-c.pz,d=Math.hypot(dx,dz)||1,v=Math.min(6.6,m.U+d*1.4)*DT;if(d>v){c.px+=dx/d*v;c.pz+=dz/d*v}
   c.p=t<.5?.25:cai?-.06:.72;c.dy=cai?-.1:.35;c.r=cai?-l*.55*cl((4.4-t)*2,0,1):0;b.papo=t<4?1:0;if(t>.6&&!cai&&rd()<DT*26){const s=rd()<.5?1:-1;F.gota(2,b.nx[6]+Math.cos(h)*s*b.wn[1],b.ha[2]+.3,b.nx[8]-Math.sin(h)*s*b.wn[1],Math.cos(h)*s*2+Math.sin(h)*3,rd(1,2.6),-Math.sin(h)*s*2+Math.cos(h)*3,rd(.6,1.2),.1,.3)}
   if(cai&&!bt&&b.nx[1]<b.ha[0]+1){bt=1;F.pancada(b.nx[3],b.nx[5],h,L*.3,b.wn[2]*1.6,5.4,.4);o.bate&&o.bate(b.nx[3],b.nx[5])}yield}
  F.solta(b);F.nadando(b);b.U=o.vel||3;c.vel=b.U;c.y=-2.5;yield*F.esp(.8)};
 GRANDES.nova({id:'corrida-de-machos',n:'Corrida das jubartes',tam:'g',s:[26,34,32,34,42],onde:[7,4,8,11,12,17],mes:{7:[6,7,8,9,10,11],4:[7,8,9,10,11],8:[1,2,3,4],11:[7,8,9,10],12:[12,1,2,3,4],17:[6,7,8,9,10,11]},quando:c=>c.hora>5&&c.hora<11.5&&c.vento<11&&c.mar<2.8&&c.chuva<.5&&c.neblina<.4&&c.prof>12,pesca:{k:[1,.75,.3,.6,1.1]},h:1.6,hora:6.5,arte:'Sb '+JU},{
  ini(o){o.kit=CENAS.kit;o.kit.chama(o,JU)},
  f:[o=>{const K=o.kit,q=CENAS.quieto,D=S.bl?52:mi(25,14,q),v=o.v=2.5,a=v*(o.e.s[0]+o.e.s[1])+22;let r=null;for(const[l,f]of[[a,12],[a*.8,11],[a*.6,9]])if(r=rota(K,D,l,70,f)){o.s0=-l;break}if(!r){o.nao=1;return}Object.assign(o,{az:r.az,h:r.h,X:r.x,Z:r.z,sg:r.s,x:r.x,z:r.z,s:o.s0,la:0});
    // quanto atrás da fêmea e quanto para o lado (para longe do barco é positivo)
    o.V=[[0,0,.95],[-9,4.2,1.04],[-18,-3.4,1],[-27,5,.97]];if(S.env!=4&&rd()<.6)o.V.push([-37,-.5,.93]);
    o.l=o.V.map(([u,w,e],j)=>{const p=onde(o,o.s+u,w),b=K.bicho(o,JU,{x:p[0],z:p[1],rumo:o.h,fundo:4,escala:e});if(b){b.j=j;b.ta=j*1.3;b.nada(o.h,o.v,4)}return b}).filter(Boolean)},
   null,o=>{o.te=1},
   // o grupo segue embora; o último cansa e para perto, respirando devagar
   o=>{const K=o.kit;o.v=3.2;cansa(o)
     // o que cada esteira empurrou chega cruzado, de dois lados
     if(K.dist(o.x,o.z)<48){const L=[[-26,-.5],[22,.55]];L.forEach(([u,g],j)=>K.depois(j*3.5,()=>{const x=o.X+Math.sin(o.h)*u,z=o.Z+Math.cos(o.h)*u,d=K.rumo(x,z)+PI+g*.3;FP.oc.solta({tipo:2,x,z,dir:d,H:.62,T:3.1,L:13,r0:9,dura:26,fi:.5,sobe:1.2});K.depois(6,()=>K.treme('O'))}))}},
   o=>{const K=o.kit;if(o.so&&!o.so.fim)K.depois(16,()=>{if(o.so&&!o.so.fim)o.so.respira({rumo:o.h+o.sg*.5,cauda:1})})}],
  p(o,dt,i,u){const K=o.kit;if(!o.l)return;const b=barulho(o,dt),B=o.l;o.s+=o.v*dt;
   // com motor ou remada elas abrem caminho para longe; parado, passam onde iam passar
   o.la+=((b>.3?26:0)-o.la)*dt*.12;const zg=Math.sin(o.s*.055)*3.4,c=onde(o,o.s-12,o.la+zg);o.x=c[0];o.z=c[1];const dg=K.dist(c[0],c[1]);
   if(i==2&&u>.4&&!o.so){const w=B[B.length-1];if(w&&w.nome!='cabeca'&&(w.E[0]-o.X)*Math.sin(o.h)+(w.E[2]-o.Z)*Math.cos(o.h)>2)cansa(o)}
   SND.laco('corre',K.vol(dg,26)*.75*(i>3?1-u:1),c[0],c[1]);
   for(const w of B){if(w.fim)continue;const[q,l]=o.V[w.j],sw=(w.E[0]-o.X)*Math.sin(o.h)+(w.E[2]-o.Z)*Math.cos(o.h),p=onde(o,sw+15,o.la+Math.sin((sw+12)*.055)*3.4+l),h=Math.atan2(p[0]-w.E[0],p[1]-w.E[2]);w.ta-=dt;
    if(cede(w,dt)){w.ta=1;continue}
    if(w.livre||w.nome=='nada'){if(w.ta<0){w.ta=rd(2.5,5.5);w.respira({rumo:h,vel:o.v,depois:0,fundo:3.2,mergulha:.26})}}
    if(w.c&&w.modo=='nado'){w.c.rumo=h;w.c.vel=cl(o.v+(o.s+q-sw)*.16,1.4,5.4)
     // a cauda varre de lado e joga água para trás
     if(w.j&&w.nx[25]>-1.7&&i==2){w.dol=[0,0,.14*Math.sin(w.T*5.2),.55*Math.sin(w.T*5.2)];if((w.tc=(w.tc||0)-dt)<0){w.tc=.42;const x=w.nx[24],z=w.nx[26];F.pancada(x,z,o.h+PI/2,w.L*.2,w.L*.05,rd(3,4.6),.1);SIN.espuma(x,z,rd(1,1.8),rd(3,6),.9);if(rd()<.4)K.ouve(x,z,d=>SND.tapa(K.vol(d,22)*.6))}}else if(w.dol[3])w.dol=[0,0,0,0]}}
   // o principal solta uma cortina de bolha entre a fêmea e quem vem atrás
   const pr=B.find(w=>w.j==1);if(pr&&!pr.fim&&i>0&&i<4&&(o.tb=(o.tb||0)-pr.U*dt)<0){o.tb=1.3;const x=pr.nx[9],z=pr.nx[11];if(Math.sin(o.s*.09)>-.35){F.marca(1,x,z,rd(1.1,1.7),rd(7,10),{h:.22});SIN.bolhas(x+rd(-1,1),z+rd(-1,1),1,1)}}
   // linha esticada no caminho delas vai junto
   if(!o.en&&i>0&&i<4)for(const w of B)if(!w.fim&&w.nx[13]>-5&&enrosca(w.nx[9],w.nx[11],3.4,K)){o.en=1;break}
   // as disputas: dois machos sobem juntos, um cai em cima do outro
   if((o.te=(o.te===undefined?9:o.te)-dt)<0&&i<4){o.te=i==2?rd(4.5,6.5):rd(9,13);const l=B.filter(w=>w.j&&!w.fim&&w.nome!='cabeca'),k=1+rd(l.length-1)|0,w=l[k],m=l[k-1];if(w&&m&&w.modo=='nado'&&Math.hypot(w.E[0]-m.E[0],w.E[2]-m.E[2])<24&&K.dist(m.E[0],m.E[2])>borda(K.rumo(m.E[0],m.E[2]))+11)w.faz('cabeca',{em:m,rumo:o.h,vel:o.v+.6,bate(x,z){
     for(let q=0;q<8;q++)NEVOA.sopra(x+rd(-2.4,2.4),.6,z+rd(-2.4,2.4),{vx:rd(-1.8,1.8),vy:rd(2,5),vz:rd(-1.8,1.8),r:.4,dr:.9,d:rd(1,1.8),a:.4,g:5,ar:.8});FP.oc.solta({x,z,H:.34,fr:7,fi:.6});if(m.modo=='nado')m.c.rol=rd()<.5?.6:-.6;m.ta=.8;const d0=K.dist(x,z);K.ouve(x,z,d=>{SND.queda(.2,K.vol(d,40)*K.alto());SND.tapa(K.vol(d,30))});if(d0<45)K.depois(d0/340,()=>K.treme('c'))}})}
   // quem ficou para trás respira devagar, a uns 20 m se o barco está quieto. Barulho o manda embora
   const a=o.so;if(a&&!a.fim){if(cede(a,dt)){o.ts=1;return}const ra=K.rumo(a.E[0],a.E[2]),D=(S.bl?56:b>.3?46:17)+borda(ra)+a.wn[3],da=K.dist(a.E[0],a.E[2]);if((o.ts-=dt)<0&&(a.livre||a.nome=='nada')&&i<4){if(da<D+7&&b<.3){o.ts=1;a.faz('fica',{t:12,funda:1.15})}else{o.ts=rd(5,7);a.respira({rumo:b>.3?ra:passa(K,a,D,o.sg),vel:b>.3?2.6:1.5,depois:0,fundo:2.5})}}
    else if(a.modo=='nado'&&a.nome!='mergulha'&&i<4&&b<.3&&!(a.ced>0))a.c.rumo=passa(K,a,D,o.sg)}}});
 // o último macho desiste da corrida: perde velocidade e fica por ali, soprando
 function cansa(o){const b=o.l[o.l.length-1];if(o.so||!b||b.fim||o.l.length<4)return;o.so=b;o.l.pop();b.dol=[0,0,0,0];b.papo=0;b.respira({rumo:o.h+o.sg*.25,vel:1.3,depois:0,fundo:2.5});o.ts=5}
 // ponto do caminho: s metros além do mais perto, l para longe do barco
 function onde(o,s,l){const a=o.az;return[o.X+Math.sin(o.h)*s+Math.sin(a)*l,o.Z+Math.cos(o.h)*s+Math.cos(a)*l]}
 // ---------- 5. A baleia-azul comendo de lado ----------
 // Borrifo de 6 a 12 m, 8 a 15 sopros a cada 10 a 20 s e um mergulho (10 a 20 min de verdade, encurtado). Perto da superfície ela vira mais para a ESQUERDA (Current Biology 2017, 10.1016/j.cub.2017.10.023): a barriga fica à direita dela.
 // Até 110 t de água numa bocada, e depois ela quase para. Os meses são estimativa: verão e outono de cada lado.
 const AZUL='balaenoptera-musculus',LADO=-1;
 // rumo para passar a D metros do meio do barco sem virar para ele. s: 1 se passa da esquerda para a direita de quem olha. Barco comprido: olha o caminho à frente e abre até ele livrar proa e popa
 const passa=(K,b,D,s)=>{if(b.pt0!==undefined&&b.T-b.pt0<.25&&b.ps==s)return b.ph;const X=b.E[0],Z=b.E[2],a=K.rumo(X,Z),g=D-borda(a),d=BICHOS.doCasco(X,Z),n=(K.dist(X,Z)+45)/18,q=Math.min(g,d)-.6;let h=0;
  for(;h<PI-.2;h+=.09){const w=a+PI-s*h;let k=1;while(k<19&&BICHOS.doCasco(X+Math.sin(w)*n*k,Z+Math.cos(w)*n*k)>=q)k++;if(k>18)break}
  b.pt0=b.T;b.ps=s;return b.ph=a+PI-s*(h+cl((g-d)/g*1.6,0,.8))};
 GRANDES.nova({id:'azul-de-lado',n:'Baleia-azul comendo de lado',tam:'g',s:[38,32,25,46,34],onde:[11,12,16,17],mes:{11:[12,1,2,3,4],12:[1,2,3,7,8,9],16:[12,1,2,3],17:[11,12,1,2,3,4,5]},quando:c=>c.hora>5&&c.hora<10.5&&c.vento<10&&c.mar<2.8&&c.chuva<.4&&c.neblina<.35,pesca:{k:[1.15,1.3,.7,1.05,1]},h:1.7,hora:6.6,arte:'sb '+AZUL},{
  ini(o){o.kit=CENAS.kit;o.kit.chama(o,AZUL)},
  f:[o=>{const K=o.kit,q=CENAS.quieto,D=S.bl?64:mi(34,22,q);let ok=0;for(let k=0;k<40&&!ok;k++){if(!acha(o,K,D,D+5,.4+k*.02,16,14)){return}o.nao=0;const h=o.az+PI/2;ok=1;for(let u=-70;u<=50;u+=15)if(!K.agua(o.x-OFF.x+Math.sin(h)*u,o.z-OFF.z+Math.cos(h)*u,16)){ok=0;break}}if(!ok){o.nao=1;return}
    // o caminho dela: vem da esquerda, para a barriga ficar do lado do barco
    o.h=o.az+PI/2;o.pc={x:o.x,z:o.z};const v=2.4,l=v*o.e.s[0]+44,p=K.pelo(o,o.az,o.d+10);o.p0=[p[0]-Math.sin(o.h)*l,p[1]-Math.cos(o.h)*l];const b=o.w=K.bicho(o,AZUL,{x:o.p0[0],z:o.p0[1],rumo:o.h,fundo:7});if(b)b.nada(o.h,v,7);o.ts=2;o.av=K.aves(o,7,o.pc.x,o.pc.z,{r:9,alt:6,perto:1});o.av.merg=.05},
   // o último sopro e a cauda: ela sumiu
   o=>{const b=o.w;if(b&&!b.fim)b.respira({rumo:o.h,vel:2.4,cauda:1})},
   o=>{const K=o.kit,b=o.w;if(!b||b.fim)return;const D=S.bl?60:o.bar>.3?54:17+b.wn[3];
     // se o barco entrou na mancha ou fez barulho, ela sobe mais para fora
     const a=K.rumo(o.pc.x,o.pc.z),d=K.dist(o.pc.x,o.pc.z),m=D+borda(a);if(d<m){const p=[Math.sin(a)*m,Math.cos(a)*m];if(K.agua(p[0],p[1],16)){o.pc.x=p[0]+OFF.x;o.pc.z=p[1]+OFF.z}}o.az=a;o.h=a+PI/2;
     if(!b.vis){const L=b.L*1.42;b.E[0]=o.pc.x-Math.sin(o.h)*L;b.E[2]=o.pc.z-Math.cos(o.h)*L;b.E[1]=-9;b.E[3]=o.h;b.E[4]=.1;b.E[5]=0;b.novo=1;F.zeraRastro(b)}b.faz('engole',{jeito:'lado',x:o.pc.x,z:o.pc.z,rumo:o.h,lado:LADO,vel:4.2,boca:.55,fica:9.5,resta:.42,tira:-.2});if(o.av)o.av.merg=.35},
   o=>{o.ts=0;const K=o.kit;if(o.av)K.solta(o.av)},
   o=>{o.ts=0}],
  p(o,dt,i,u){const K=o.kit,c=o.pc,b=o.w;if(!c||!b)return;barulho(o,dt);
   // com o barco quieto a mancha chega devagar, com a corrente, até onde o tamanho dela não cabe na vista
   if(i<2&&!S.bl){const a=K.rumo(c.x,c.z),d=K.dist(c.x,c.z)-borda(a)-17-b.wn[3],v=o.bar>.3?.5:-cl(d*.12,0,.6),x=c.x+Math.sin(a)*v*dt,z=c.z+Math.cos(a)*v*dt;if((d>0||v>0)&&d<50&&K.agua(x-OFF.x,z-OFF.z,16)){c.x=x;c.z=z}if(o.av){o.av.x=c.x;o.av.z=c.z}}
   // a mancha de krill: avermelhada, e depois clareia por baixo quando o azul dela sobe
   const s=i==1?sv(.45,1,u):i==2?1:0,k=i==0?sv(.05,.5,u):i<3?1:i==3?1-u*.8:.2*(1-u);K.mancha(o,c.x,c.z,mi(11,17,s)*(i>2?1.3:1),k*mi(.72,.88,s),[mi(.78,.46,s),mi(.27,.95,s),mi(.17,.98,s),.03]);
   if(i<3&&Math.random()<dt*7){const a=rd(6.283),r=rd(9);SIN.espuma(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r,rd(.1,.25),rd(.6,1.4),.7)}
   if(i==1&&u>.45||i==2&&o.ti<8){if((o.tb=(o.tb||0)-dt)<0){o.tb=.5;const l=i==1?rd(-1,.4)*16*s:rd(-26,0);F.marca(1,c.x+Math.sin(o.h)*l+rd(-2,2),c.z+Math.cos(o.h)*l+rd(-2,2),rd(2.2,3.6),4,{h:.16})}}
   if(b.fim)return;if(b.nome=='engole')guarda(b,dt);if((i!=2||b.nome!='engole')&&cede(b,dt)){o.ts=2;o.segura=0;return}
   if(i==2){o.segura=u>.93&&!b.livre&&o.ti<34?1:0;if(o.eng&&(o.eng+=dt)<9&&Math.random()<dt*14){const l=rd(0,.5)*b.L;SIN.espuma(b.nx[0]-Math.sin(o.h)*l,b.nx[2]-Math.cos(o.h)*l,rd(.6,1.5),rd(3,6),.85);K.gotas(b.nx[6]+rd(-2,2),b.nx[8]+rd(-2,2),2,rd(1,2.4))}}
   // antes e depois: um sopro a cada 10 s, e no fim ela passa inteira ao lado de quem esperou quieto
   if(i!=1&&(b.livre||b.nome=='nada')&&(i!=2||b.livre)){if((o.ts-=dt)<0){o.ts=i==0?rd(3,4.5):rd(1.6,2.6);const D=(S.bl?62:o.bar>.3?52:12)+borda(K.rumo(b.E[0],b.E[2]))+b.wn[3];b.respira({rumo:i==0?o.h:passa(K,b,D,1),vel:i==0?2.4:2.7,depois:0,fundo:4})}}
   if(i>2&&b.modo=='nado'){const D=(S.bl?62:o.bar>.3?52:12)+borda(K.rumo(b.E[0],b.E[2]))+b.wn[3];b.c.curva=.55;b.c.rumo=i==3?passa(K,b,D,1):K.rumo(b.E[0],b.E[2])+.5;const d=K.dist(b.E[0],b.E[2]);if(d<D+14&&!o.sb){o.sb=1;K.treme('S')}}
   o.x=c.x;o.z=c.z},
  // o krill junta peixe: na beira da mancha morde mais, e é ali que ela sobe
  isca(o,X,Z){return o.pc&&o.i<4&&Math.hypot(X-o.pc.x,Z-o.pc.z)<14?1.6:1},
  rompe(o,q){const K=o.kit,b=q.b,d0=K.dist(q.x,q.z);if(b!=o.w||!q.boca)return;o.eng=.01;const x=q.x,z=q.z;enrosca(x,z,11,K);K.ouve(x,z,d=>{SND.queda(.5,K.vol(d,60)*K.alto());SND.rompe(K.vol(d,50)*.8*K.alto())});for(const t of[1,2.2,3.6,5.4])K.depois(t+d0/340,()=>SND.em(b.nx[0],b.nx[2],()=>SND.chuvisco(K.vol(d0,34))));
   for(let j=0;j<20;j++){const l=rd(-.05,.45)*b.L,g=rd(-3.5,3.5);NEVOA.sopra(x-Math.sin(o.h)*l+Math.cos(o.h)*g,.4,z-Math.cos(o.h)*l-Math.sin(o.h)*g,{vx:Math.sin(o.h)*2+rd(-1,1),vy:rd(1.5,4),vz:Math.cos(o.h)*2+rd(-1,1),r:.5,dr:1,d:rd(1,1.8),a:.36,g:5,ar:.8})}
   // cem toneladas de água mudaram de lugar: a onda abre em anel e levanta o barco
   FP.oc.solta({x,z,H:.62,fr:16,fi:.6});K.depois(d0/7,()=>K.treme('O'));K.gotas(x,z,8,3)}});
 // ---------- 6. O canto que entra pelo casco ----------
 // O macho fica parado de cabeça para baixo. Cada volta da canção dura de 6 a 35 min (Abrolhos); a frase se repete e a de um ano é quase igual o ano todo. Pelo casco, sem aparelho, é relato de quem estava no Banco da Prata e no Havaí;
 // o canto fica picado 1 min antes de ele subir. Navio a 1.200 m cala por mais de 30 min (Ogasawara); para motor pequeno e nos tempos daqui é ajuste do jogo.
 // O relógio do jogo anda uma hora a cada 14 s: quem começa a ouvir no escurecer atravessa a noite e vê o dorso subir na luz da manhã.
 // a canção sai da semente do mundo e do ano: três temas, cada um repetido
 function cancao(){let n=((CLIMA.e.s||1)*2654435761+Math.floor(CLIMA.e.t/1440)*97531)>>>0;const r=(a,b)=>{n=(n*1664525+1013904223)>>>0;return a+n/4294967296*(b-a)},U=[()=>[r(88,120),r(70,92),r(1.8,3),1],()=>[r(130,190),r(260,420),r(1.2,2),0],()=>[r(420,620),r(170,250),r(1.4,2.4),0],()=>[r(110,150),r(98,130),r(.8,1.4),.6],()=>[r(560,760),r(900,1250),r(.45,.8),0],()=>[r(240,330),r(200,280),r(1.6,2.6),.25]],L=[];
  for(let q=0;q<3;q++){const f=[];for(let i=0,k=3+r(0,3)|0;i<k;i++)f.push(U[q||i?r(0,U.length)|0:0]());for(let v=0;v<(q?2:3);v++)for(const x of f)L.push([...x,r(.35,.9)]);L[L.length-1][4]+=1.1}return L}
 // a voz contínua: três senoides, um tremor que faz o ranger e o eco do fundo. q: {f,e volume da nota,a ranger}
 if(typeof SND!='undefined')SND.tijolo.FAZ.canto=g=>{const{osc}=SND.tijolo,A=SND.ac,a=osc('sine',120,.8),b=osc('triangle',240,.2),c=osc('sine',361,.09),m=A.createGain(),l=osc('sawtooth',21,0),e=A.createDelay(1),h=A.createGain();for(const n of[a,b,c])n.connect(m);m.gain.value=0;l.connect(m.gain);m.connect(g);m.connect(e);e.delayTime.value=.47;e.connect(h);h.gain.value=.38;h.connect(g);
  return(k,t,o)=>{const q=o.q||{},f=q.f||120,v=q.e||0;a.o.frequency.setTargetAtTime(f,t,.04);b.o.frequency.setTargetAtTime(f*2.01,t,.04);c.o.frequency.setTargetAtTime(f*3.02,t,.04);l.o.frequency.setTargetAtTime(14+f*.09,t,.1);l.gain.setTargetAtTime(v*(q.a||0)*.55,t,.05);m.gain.setTargetAtTime(v,t,.045);return k*.62}};
 // noite calma para cada lugar: onde venta mais por natureza o limite sobe, senão ela nunca viria (ajuste do jogo)
 const VC={4:7.4,12:6.6,17:6.9};
 GRANDES.nova({id:'canto-pelo-casco',n:'O canto que entra pelo casco',tam:'m',s:[38,58,46,46,40],onde:[7,4,8,12,17],mes:{7:[6,7,8,9,10,11],4:[7,8,9,10,11],8:[1,2,3,4],12:[12,1,2,3,4],17:[6,7,8,9,10,11]},quando:c=>(c.hora>18||c.hora<1||c.hora>4&&c.hora<6.5&&c.vento<3.5)&&c.vento<(VC[S.env]||6)&&c.mar<2.2&&c.chuva<.15,pesca:{k:[1,1,1,1,1]},h:1.6,hora:18.6,arte:'nb '+JU},{
  ini(o){o.kit=CENAS.kit;o.kit.chama(o,JU)},
  f:[o=>{const K=o.kit;if(!acha(o,K,40,46,.8,14,12))return;o.pc={x:o.x,z:o.z};o.L=cancao();o.n=0;o.tn=-2.5;o.k=0;o.cal=0;o.ru=0;
    // parado de cabeça para baixo, com a cauda alguns metros abaixo da superfície
    const b=o.w=K.bicho(o,JU,{x:o.x,z:o.z,rumo:rd(6.283),fundo:12});if(b){b.calado=1;b.faz('vela',{alto:-.55,t:400})}},
   null,null,
   // ele sobe para respirar no mesmo ponto
   o=>{const K=o.kit,b=o.w;if(!b||b.fim)return;const x=o.pc.x,z=o.pc.z;o.sil=1;for(let j=0;j<4;j++)K.depois(j*1.2,()=>F.marca(3,x+rd(-1.5,1.5),z+rd(-1.5,1.5),rd(2,3.4),13,{c:.12}));K.depois(4.5,()=>{if(b.fim)return;const h=K.rumo(b.E[0],b.E[2])+PI/2*(rd()<.5?1:-1);b.E[3]=h;o.h=h;o.sob=1;b.nada(h,2.8,4)})},
   o=>{const b=o.w;if(b&&!b.fim)b.respira({rumo:o.h===undefined?b.E[3]:o.h,vel:1.5,cauda:1,fundo:16})}],
  p(o,dt,i,u){const K=o.kit,c=o.pc,b=o.w;if(!c||!b)return;const r=barulho(o,dt),d=K.dist(c.x,c.z),a=K.rumo(c.x,c.z),e=borda(a);
   // barulho cala. Só volta depois de um bom tempo quieto, e mais longe
   if(r>.34)o.cal=26;else if(o.cal>0)o.cal-=dt;if(r>.34)o.ru=Math.min(1,o.ru+dt/30);
   // barco por cima dele: o canto acaba, ele sai dali e só depois para de novo
   if(i<3&&!b.fim){if(cede(b,dt,1)){b.vo=1;o.cal=26;c.x=b.E[0];c.z=b.E[2];o.x=c.x;o.z=c.z}else if(b.vo){b.vo=0;b.faz('vela',{alto:-.55,t:400})}}
   if(i<3&&b.nome=='vela'){const v=o.cal>0?.55:d>e+(S.bl?42:i>1?7:15)?-(d>e+30?.42:.26):d<e+(i>1?5.5:11)?.4:0,x=c.x+Math.sin(a)*v*dt,z=c.z+Math.cos(a)*v*dt;if(d<74&&K.agua(x-OFF.x,z-OFF.z,9)){c.x=x;c.z=z;b.c.px=x;b.c.pz=z}o.x=c.x;o.z=c.z}
   const voz=i<3?1:i==4?sv(.45,.7,u)*(1-sv(.82,1,u))*.5:0;o.k+=((o.cal>0?0:voz)-o.k)*dt*(o.cal>0?3:.5);
   if((o.tn+=dt)>=0&&o.k>.01){const n=o.L[o.n%o.L.length],q=o.tn/n[2];if(q>=1){o.tn=-n[4]*(o.n%9==8?2:1);o.n++;if(o.n%6==2)LEGENDA.diz(i?'canto de baleia, pelo casco':'gemido comprido no casco',undefined,undefined,24)}
     else{// quase subindo, o canto fica picado
      const pic=i==2&&u>.68?(Math.sin(o.tn*19)>.1?1:.06):1,ev=Math.pow(Math.sin(PI*Math.min(1,q*(q<.3?1:1))),.55)*pic,f=n[0]+(n[1]-n[0])*sv(0,1,q)+Math.sin(o.tn*31)*1.4;const l=o.k*K.vol(d,26)*1.8*K.alto()*mi(.45,1,Math.min(1,o.ti/20+(i>0?1:0)));o.f={f,e:ev,a:i==0?Math.max(n[3],.5):n[3]};
      SND.laco('canto:casco',l*(HIDRO.on?.35:1),undefined,undefined,{via:'casco',...o.f});if(HIDRO.on)SND.laco('canto:agua',l*1.3,c.x,c.z,{via:'agua',...o.f});
      // de perto treme na mão e na vara
      if(d<e+22&&i>0&&f<330&&ev>.5&&(o.tr=(o.tr||0)-dt)<0){o.tr=rd(2.2,3.4);K.treme('S');FP.vibra&&FP.vibra(.3)}}}
   // a água em cima dele fica lisa
   if(i==2&&(o.tb=(o.tb||0)-dt)<0){o.tb=2.6;F.marca(3,c.x+rd(-1,1),c.z+rd(-1,1),rd(2,3),6,{c:.07})}
   if(b.fim)return;if(i>2&&cede(b,dt)){o.t3=3;o.h=b.c.rumo;return}
   // sobe de uma vez, em pé, e só sopra em cima
   if(o.sob&&b.modo=='nado'){if(b.E[1]<-b.L*.45)b.c.pit=.85;else{o.sob=0;o.t3=7;b.respira({rumo:o.h,vel:1.7,depois:0,fundo:3})}}
   if(i==3&&o.t3!==undefined&&(o.t3-=dt)<0&&b.livre){o.t3=rd(6,8);b.respira({rumo:o.h,vel:1.3,depois:0,fundo:3})}
   if(i==3&&b.modo=='nado'&&o.h!==undefined){const D=(S.bl?44:15)+borda(K.rumo(b.E[0],b.E[2]))+b.wn[3];b.c.rumo=o.h=passa(K,b,D,Math.sign(Math.sin(o.h-K.rumo(b.E[0],b.E[2])))||1)}}});
 // ---------- 7. Baleia-franca, o filhote e a vela ----------
 // Santa Catarina: julho a novembro, pico em setembro. Mãe e filhote falam menos de uma vez por mergulho (medido no sul da Austrália), e o chamado só chegaria a 59 m no meio da arrebentação (conta de modelo, praia da Ribanceira): o silêncio é da cena.
 // Vela: cauda de lado para o vento por vários minutos, medida com 20 a 24 nós (Antártida, 1986); aqui basta um vento que se sinta. A mãe muda o filhote de lado e, se o barco respeitou, passa perto por conta própria.
 const FRANCA='eubalaena-australis';
 // o filhote sobe nas costas da mãe, descansa de barriga para cima com as nadadeiras no ar e escorrega do outro lado. A mancha branca da barriga fica virada para o barco
 CENA.rola=function*(b,o){const{E,c,L}=b,m=o.em,l=o.lado||1;F.solta(b);F.nadando(b);let t=0;const W=()=>m.wn[3]*.9+b.wn[3]*.8,la=k=>[m.E[0]+Math.cos(m.E[3])*k,m.E[2]-Math.sin(m.E[3])*k];c.vel=b.e.v*1.9;c.y=-L*.2;while(t<8){t+=DT;const p=la(l*W()*1.25);c.rumo=Math.atan2(p[0]-E[0],p[1]-E[2]);if(Math.hypot(p[0]-E[0],p[1]-E[2])<L*.45)break;yield}
  F.naPose(b,3);b.preso=1;c.k=2.2;c.kv=4;c.onda=.9;const T1=o.t||9.5,r0=E[5];c.h=m.E[3]+rd(-.25,.25);const vi=Math.atan2(OFF.x-E[0],OFF.z-E[2]),A=l*PI-.75*(Math.sin(c.h-vi)>0?1:-1),alto=m.rn[3]*.95+b.rn[3]*.85;b.fd=[.1,.1,-.1];b.fe=[.1,.1,-.1];let bt=0;for(t=0;t<T1;t+=DT){const u=t/T1,s1=sv(.04,.34,u),s2=sv(.7,.96,u),p=la(l*W()*1.25*(1-s1-s2));c.px=p[0];c.pz=p[1];c.dy=-b.rn[3]*.5+(alto+b.rn[3]*.5)*sv(.02,.3,u)*(1-sv(.74,.95,u));c.r=r0+A*s1+(l*2*PI-A)*s2;b.forca=u>.34&&u<.7?.22:.12;b.frq=.7;
   // de barriga para cima ele bate as nadadeiras no ar
   if(u>.3&&u<.72){const g=Math.sin(t*3.1)*.35;b.fd=[.35+g,.1,-.1];b.fe=[.35-g,.1,-.1];if(rd()<DT*9)F.gota(2,b.nx[12]+rd(-1,1),b.nx[13]+.3,b.nx[14]+rd(-1,1),rd(-1,1),rd(.4,1.6),rd(-1,1),rd(.5,1),.08,.22)}else b.fd=b.fe=[.2,.1,-.2];if(u>.84&&!bt){bt=1;F.pancada(E[0],E[2],E[3],L*.34,b.wn[3]*1.3,3.4,.16);o.bate&&o.bate(E[0],E[2])}yield}
  E[5]=gira(E[5]);F.solta(b);F.nadando(b);c.y=-L*.35;yield*F.esp(1.2)};
 // rumo h, desviado o quanto precisa para o corpo não raspar no casco; quem já está perto demais abre
 const livra=(w,h)=>{const X=w.E[0],Z=w.E[2],m=w.wn[3]+2.2,d=BICHOS.doCasco(X,Z);if(d>18)return h;for(let k=0;k<11;k++){const a=h+(k&1?1:-1)*Math.ceil(k/2)*.32;if([1.5,3,6,10,15].every(l=>BICHOS.doCasco(X+Math.sin(a)*l,Z+Math.cos(a)*l)>=Math.min(m,d+l*.3)))return a}return CENAS.kit.rumo(X,Z)};
 // o filhote nada colado na mãe: l metros para o lado, q para a frente
 const junto=(w,m,l,q=0,v=1.5)=>{if(w.modo!='nado')return;w.preso=0;const s=Math.sin(m.E[3]),k=Math.cos(m.E[3]),x=m.E[0]+k*l+s*(q+5),z=m.E[2]-s*l+k*(q+5),f=(x-w.E[0])*s+(z-w.E[2])*k-5;w.c.rumo=livra(w,Math.atan2(x-w.E[0],z-w.E[2]));w.c.vel=cl(v+f*.16,.7,3.4);if(BICHOS.doCasco(w.E[0],w.E[2])<8){w.c.curva=.5;w.c.vel=Math.max(w.c.vel,1.4)}};
 // onda quebrando na praia mais perto: sempre se ouve, e a fila de espuma que anda para a areia só aparece se der para ver
 function quebra(o,dt,K){if(o.pr===undefined||(o.tq=(o.tq===undefined?1:o.tq)-dt)>0)return;o.tq=rd(6,8.5);const S1=Math.sin(o.pr),C1=Math.cos(o.pr),d=o.pe-rd(3,13),n0=rd(-9,9),X=o.X+S1*d,Z=o.Z+C1*d;K.ouve(X,Z,e=>{SND.chuvisco(K.vol(e,45)*.8);SND.agua(.4*K.vol(e,45))});if(K.dist(X,Z)>92)return;for(let i=-8;i<9;i++)K.depois(Math.abs(i)*.14+rd(.2),()=>{const x=X+C1*(i*2.3+n0)+S1*Math.cos(i*.3)*1.5,z=Z-S1*(i*2.3+n0)+C1*Math.cos(i*.3)*1.5;if(!K.agua(x-OFF.x,z-OFF.z,.5))return;SIN.espuma(x,z,rd(1.1,1.9),rd(5,7.5),.85,{vx:S1*1.7,vz:C1*1.7,along:.6,giro:-o.pr});if(i%2==0)K.gotas(x,z,2,rd(1.4,2.6))})}
 // a cauda fica atravessada para o vento (o artigo diz 90 graus). Dentro do que ainda pega vento, vira a face para quem olha
 const face=(K,m)=>{const v=Math.atan2(WIND.x,WIND.z);let d=gira(K.rumo(m.E[0],m.E[2])-v);if(d>PI/2)d-=PI;if(d<-PI/2)d+=PI;return v+cl(d,-.8,.8)};
 GRANDES.nova({id:'franca-na-arrebentacao',n:'Baleia-franca e filhote',tam:'g',s:[30,42,48,42,34],onde:[7,9,17],mes:{7:[7,8,9,10,11],9:[7,8,9,10,11],17:[6,7,8,9,10]},quando:c=>c.hora>5&&c.hora<8.5&&c.vento<14&&c.mar<2.9&&c.chuva<.4&&c.neblina<.35,pesca:{k:[1,.95,.9,.9,1]},h:1.9,hora:5.8,barco:1,arte:'Wb '+FRANCA},{
  ini(o){o.kit=CENAS.kit;o.kit.chama(o,FRANCA)},
  f:[o=>{const K=o.kit,q=CENAS.quieto,D=S.bl?50:mi(27,16,q);let m=null;
     // entre os lugares que cabem, o mais raso: elas ficam do lado da praia
     for(let k=0;k<7;k++){o.nao=0;if(!acha(o,K,D,D+4,.75,9,12))continue;const f=typeof CENARIO!='undefined'?CENARIO.fundo(o.x+Math.sin(o.az)*30,o.z+Math.cos(o.az)*30):0;if(!m||f<m.f)m={f,x:o.x,z:o.z,az:o.az,d:o.d}}if(!m){o.nao=1;return}o.nao=0;Object.assign(o,{x:m.x,z:m.z,az:m.az,d:m.d,X:m.x,Z:m.z});
     if(typeof CENARIO!='undefined'){let b=1e9;for(let j=0;j<16;j++){const a=j*PI/8;for(let e=30;e<150;e+=15){const f=CENARIO.fundo(m.x+Math.sin(a)*e,m.z+Math.cos(a)*e);if(f!==null&&f<2.5){if(e<b){b=o.pe=e;o.pr=a}break}}}}
     o.sg=rd()<.5?1:-1;o.h=o.az+PI/2*o.sg;const s=Math.sin(o.h),k=Math.cos(o.h);o.m=K.bicho(o,FRANCA,{x:o.x-s*16,z:o.z-k*16,rumo:o.h,fundo:6});o.w=K.bicho(o,FRANCA,{x:o.x-s*22+Math.sin(o.az)*6,z:o.z-k*22+Math.cos(o.az)*6,rumo:o.h,fundo:4,escala:.44});if(o.m)o.m.respira({rumo:o.h,vel:1.5});if(o.w)o.w.nada(o.h,1.6,2.5);o.tw=5;o.nr=0},
   o=>{o.tw=1},
   // com vento ela afunda a cabeça e põe a cauda no ar; sem vento, acena com a nadadeira. É a hora em que o filhote escapa
   o=>{const K=o.kit,m=o.m;o.ve=WIND.sp>5.5;if(m&&!m.fim&&!(m.ced>0))m.faz(o.ve?'vela':'nadadeira',{t:36,alto:.12,anda:1,rumo:face(K,m)});o.vi=!S.bl&&o.bar<.2?1:0;o.tw=2},
   o=>{o.tm=0;o.vi=0},o=>{o.tm=0}],
  p(o,dt,i,u){const K=o.kit,m=o.m,w=o.w;if(!m||!w)return;quebra(o,dt,K);const r=barulho(o,dt),fm=cede(m,dt,1),fw=cede(w,dt,2);if(fm||fw){if(anda()>.6)o.ru=1;o.vi=0;for(const[b,f]of[[m,fm],[w,fw]])if(f)b.vo=1;o.x=m.E[0];o.z=m.E[2];return}
   // passado o susto, elas param de novo mais adiante
   if(m.vo){m.vo=0;if(i<3)m.faz('fica',{x:m.E[0],z:m.E[2],h:m.E[3],t:80,funda:1.15,emp:.15})}if(w.vo){w.vo=0;w.respira({rumo:w.E[3],vel:2})}
   const e=borda(K.rumo(m.E[0],m.E[2])),dm=K.dist(m.E[0],m.E[2]);
   if(r>.3)o.ru=1;// quem chegou em cima delas com motor ou remada não ganha a visita
   if(!m.fim){o.x=m.E[0];o.z=m.E[2];
    if(i<3){if(m.livre&&(i||o.ti>7)){m.faz('fica',{x:i?m.E[0]:o.x,z:i?m.E[2]:o.z,h:o.h,t:i==2&&!o.ve?14:80,funda:1.15,emp:.15});if(i==2&&!o.ve)o.ac=1}else if(m.nome=='fica'&&o.ac&&i==2&&o.ti>18){o.ac=0;m.faz('nadadeira',{})}}
    else{const D=(i==4?60:S.bl?46:o.ru?30:7.5)+e+m.wn[3];if((o.tm-=dt)<0&&(m.livre||i==3&&m.nome!='respira'||m.nome=='fica')){o.tm=rd(7,10);m.respira({rumo:passa(K,m,D,o.sg),vel:o.ru?2.1:1.6,depois:0,fundo:3})}if(m.modo=='nado')m.c.rumo=i==4?K.rumo(m.E[0],m.E[2])+o.sg*.6:passa(K,m,D,o.sg);
     if(i==3&&dm<e+m.wn[3]+11&&!o.sb){o.sb=1;K.treme('S');enrosca(m.E[0],m.E[2],4,K)}}}
   if(w.fim)return;const fora=o.sg;
   if(o.vi&&r>.2){o.vi=0;w.nada(K.rumo(w.E[0],w.E[2]),2.4,2)}
   if(i==2&&o.vi){// ele vem até a borda, encosta o olho e espia
    const a=K.rumo(w.E[0],w.E[2]),q=borda(a)+w.wn[3]+1.7,x=Math.sin(a)*q+OFF.x,z=Math.cos(a)*q+OFF.z,d=K.dist(w.E[0],w.E[2]);
    if(o.vi==1){if(w.livre||w.nome!='nada')w.nada(a+PI,1.9,1.4);if(w.modo=='nado'){w.c.rumo=a+PI;w.c.vel=d>q+8?2.2:1.2;w.preso=d<q+8?1:0}if(d<q+2.4){o.vi=2;o.tv=0;w.faz('fica',{h:a+PI/2*o.sg,t:9,funda:.95})}}
    else if(o.vi==2&&(o.tv+=dt)>9){o.vi=3;w.faz('espia',{quanto:.3,t:7.5});K.treme('n')}
    else if(o.vi==3&&w.livre){o.vi=0;w.respira({rumo:a})}}
   else if(i==1||i==2&&!o.vi&&m.nome=='fica'){if(w.livre||w.nome=='nada'){if((o.tw-=dt)<0&&m.nome=='fica'){o.tw=rd(1.5,3);o.nr++;w.faz(o.nr%4==3?'nadadeira':'rola',{em:m,bate:(x,z)=>K.ouve(x,z,d=>SND.tapa(K.vol(d,24)*.8)),lado:(w.E[0]-m.E[0])*Math.cos(m.E[3])-(w.E[2]-m.E[2])*Math.sin(m.E[3])>0?1:-1})}else junto(w,m,-fora*5,1,.8)}}
   else{if((o.tw-=dt)<0&&(w.livre||w.nome=='nada')){o.tw=rd(6,9);w.respira({rumo:w.E[3],depois:0,fundo:2})}junto(w,m,-fora*(m.wn[3]+w.wn[3]+1.6),1.5,i<1?1.4:m.c.vel||1.5);if(w.livre)w.nada(w.E[3],1.5,2)}}});
 function mi(a,b,t){return a+(b-a)*t}
})();
