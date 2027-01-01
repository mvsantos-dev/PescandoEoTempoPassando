// Grandes encontros raros (GRANDES, veja grandes.js). O estudo com as fontes está em docs/bichos-grandes.md.
// Tempos, distâncias e forças são ajuste do jogo.
{const{cena,chama,ouve,depois,treme,rampa,vol,gotas,dist,rumo,frente,bicho,aves,mancha,deriva,alto}=CENAS.kit,{rd,cl,gira}=GRANDES,PI=Math.PI,_=BICHOS._,F=_.fer,{X,Y,Z,H,P,R}=_.ind,{DT}=F,vivo=b=>!!b&&!b.fim&&!b.morre,mistura=(a,b,t)=>a+(b-a)*t;

 // ---------- As orcas viram o gigante ----------
 // Quatro caçadas filmadas de 2018 a 2024 no sul do Golfo da Califórnia, todas entre abril e junho: orcas em roda num ponto só, tubarão-baleia jovem de uns 5 m (Frontiers in Marine Science, 2024).
 // Batem nele por baixo para não deixá-lo mergulhar, que é a defesa dele, e o viram: de barriga para cima o tubarão fica parado (NPR, 2024). Sem sangue: vê-se a barriga clara, a água mais escura e as aves.
 const ORCA='orcinus-orca',TUB='rhincodon-typus';
 // parado na superfície, virando (com a barriga para o lado do barco) conforme o.em.vira (0 de pé, 1 de barriga para cima) e afundando conforme o.em.afunda (m)
 _.CENA.virado=function*(b,o){const{E,c,L}=b,q=o.em;F.solta(b);F.naPose(b,3);b.preso=1;c.k=.7;c.kv=1.1;c.p=0;c.incl=.7;c.onda=.7;const y0=E[Y];for(let t=0;;t+=DT){const k=cl(t/5,0,1),v=q.vira;c.r=-v*2.1;c.dy=y0*(1-k)+k*b.wn[3]*mistura(-.45,.42,v)-q.afunda;c.px=q.x;c.pz=q.z;c.p=.05-q.afunda*.05;b.forca=.02+.3*(1-v)*q.forca;b.frq=.35+.5*q.forca;b.fd=[-.25-.3*v,.1,-.3];b.fe=b.fd;yield}};
 // vem de longe, bate por baixo ou de lado e passa. aoBater(b)
 _.CENA.investe=function*(b,o){const{E,c,e,L}=b,q=o.em;F.solta(b);F.nadando(b);b.preso=1;c.curva=.7;let t=0;while(t<9){t+=DT;const dx=q.x-E[X],dz=q.z-E[Z],d=Math.hypot(dx,dz);c.rumo=Math.atan2(dx,dz);c.vel=e.v*(d<L*2.2?2.1:1.4);c.y=-L*.24;if(d<L*.5+q.larg){o.aoBater&&o.aoBater(b);break}yield}
  c.vel=e.v*.9;c.y=-L*.8;c.pit=-.35;c.rumo=E[H]+(o.lado||1)*.9;for(t=0;t<1.6;t+=DT)yield;c.pit=null;b.preso=0};
 GRANDES.nova({id:'orcas-viram-o-gigante',n:'As orcas viram o gigante',tam:'g',s:[26,34,48,30,34],onde:[12],mes:[4,5,6],hora:13,barco:1,h:2,arte:'Sb '+ORCA,quando:c=>c.hora>8&&c.hora<17.5&&c.vento<7.5&&c.chuva<.2&&c.mar<1.8&&c.prof>12,
  pesca:{k:[.7,.25,.08,.2,1.5],so:sp=>(sp.cm?sp.cm[0]:40)<32}},{
  ini(o){chama(o,ORCA);chama(o,TUB);o.vira=0;o.afunda=0;o.forca=1;o.larg=.7;o.ro=0;o.nb=0;o.lado=rd()<.5?1:-1},
  f:[o=>{if(!frente(o,21,29,.45,9,12))return;o.a=bicho(o,TUB,{x:o.x,z:o.z,rumo:o.az+PI/2,fundo:1.5,escala:.52});if(!o.a){o.nao=1;return}o.a.nada(o.az+PI/2,.5,1.5);
    // o sinal: barbatanas em roda, sempre no mesmo lugar
    o.g=[];for(let j=0;j<5;j++){const a=j*2*PI/5+rd(-.2,.2),r=11+j%2*2,b=bicho(o,ORCA,{x:o.x+Math.sin(a)*r,z:o.z+Math.cos(a)*r,rumo:a+o.lado*PI/2,fundo:1.8,escala:j?j==4?.68:rd(.84,.92):1.02,macho:j==0});if(b){b.ro=j;o.g.push(b);roda(o,b)}}},
   null,null,
   // elas o seguram um pouco e tudo desce
   o=>{o.forca=0;o.g.forEach((b,j)=>depois(j*1.6+rd(0,1),()=>{if(vivo(b))b.respira({rumo:Math.atan2(o.x-b.E[X],o.z-b.E[Z]),vel:2.4,depois:0});depois(6,()=>vivo(b)&&roda(o,b,.6))}));
    // de repente tem ave: gaivotas e fragatas (o artigo cita as duas)
    aves(o,5,o.x,o.z,{r:8,alt:8});aves(o,2,o.x,o.z,{r:13,alt:17,cor:'#23262b',ponta:'#15171a',asa:1.05})},
   o=>{const h=o.az+o.lado*.7;o.g.forEach((b,j)=>depois(j*1.2,()=>vivo(b)&&(b.nada(h+rd(-.1,.1),2.8,1.6),depois(4+j,()=>vivo(b)&&b.respira({rumo:h,vel:2.8,depois:0})),depois(17+j*1.5,()=>vivo(b)&&b.some()))))}],
  p(o,dt,i,u){if(!o.a)return;const d=deriva(.5);if(i>0){o.x+=d.vx*dt;o.z+=d.vz*dt}else if(vivo(o.a)){o.x=o.a.E[X];o.z=o.a.E[Z]}
   if(i==1&&o.a.nome!='virado'){o.x=o.a.E[X];o.z=o.a.E[Z];o.a.faz('virado',{em:o})}
   // uma por vez sai da roda e bate; depois do terceiro baque ele já não consegue descer
   if((i==1||i==2&&o.vira<.98)&&(o.bt=(o.bt===undefined?3:o.bt)-dt)<0){const l=o.g.filter(b=>vivo(b)&&b.nome=='cerca');if(l.length){o.bt=i==1?rd(5.5,7.5):rd(6,9);const b=l[o.ro++%l.length];b.faz('investe',{em:o,lado:o.lado,aoBater:b=>baque(o,b)});depois(10,()=>vivo(b)&&!o.fora&&roda(o,b))}}
   for(const b of o.g)if(vivo(b)&&b.livre&&i<3)roda(o,b);
   // vira aos poucos, e a cauda vai parando
   const alvo=i<1?0:i<2?Math.min(.34,o.nb*.11):cl(.34+(o.nb-3)*.2+u*1.5,.34,1);o.vira+=(alvo-o.vira)*dt*.45;if(i==2)o.forca=Math.max(0,1-u*1.6);
   if(i==1&&o.forca>.5&&Math.random()<dt*.5&&vivo(o.a)){gotas(o.a.nx[24],o.a.nx[26],5,1.8);SIN.espuma(o.a.nx[24],o.a.nx[26],rd(.4,.8),2,.6);ouve(o.a.nx[24],o.a.nx[26],d=>SND.tapa(vol(d,24)*.4))}
   if(i>=3){o.afunda=Math.min(14,o.afunda+dt*(o.afunda<1?.12:.5));if(o.afunda>9&&vivo(o.a))o.a.some()}
   // a água escurece um pouco, e só isso
   if(i>=2)mancha(o,o.x,o.z,5+Math.min(4,(i-2+u)*2.5),rampa(o,[0,0,.28,.4,0]),[.03,.06,.09,0]);
   if(i==3&&u>.3&&Math.random()<dt*.35)SIN.anel(o.x+rd(-5,5),o.z+rd(-5,5),rd(.5,1.1),1.8,.6);
   // sobra comida: o peixe miúdo aparece, e as aves descem
   if(i==4){o.cardume=o.cardume||{x:o.x,z:o.z,p:3,r:5,q:0};o.cardume.x=o.x;o.cardume.z=o.z;o.cardume.q=Math.min(.7,o.cardume.q+dt*.05);if(Math.random()<dt*1.2)SIN.anel(o.x+rd(-4,4),o.z+rd(-4,4),rd(.2,.4),1.2,.6)}
   // quem chega perto com motor faz as orcas levarem a caça para o fundo
   if(i<3&&i>0){const q=dist(o.x,o.z);o.perto=cl((o.perto||0)+(q<20&&(LEME.liga>.1&&!FB().remo||NAV.vel>.7)?dt:-dt*.4),0,9);if(o.perto>3&&!o.fora){o.fora=1;CENAS.diretor.pula(o.e,3);o.afunda=Math.max(o.afunda,1)}}}});
 function roda(o,b,k=1){b.faz('cerca',{em:o,r:(8.5+b.ro%2*2.2)*k+(o.i<1?2.5:0),lado:o.lado,vel:o.i<1?2.6:3.1,fundo:1.6,t:60})}
 function baque(o,b){o.nb++;const f=o.nb<4?1:.75,x=o.x+rd(-.8,.8),z=o.z+rd(-.8,.8);F.pancada(x,z,b.E[H],3.4*f,1.8,3.6*f,.34*f);SIN.espuma(x,z,1.6,4.5,.85);SIN.anel(x,z,2.4,2.6,1);o.vira=Math.min(1,o.vira+.05);
  // o baque chega primeiro pelo casco, depois pelo ar
  const q=dist(x,z);SND.oco(cl(9/q,.06,.5)*alto(),0);treme('c');ouve(x,z,d=>SND.queda(.16*f,vol(d,42)*alto()));LEGENDA.diz('baque surdo na água',x-OFF.x,z-OFF.z,4);if(q<45)FP.oc.solta({tipo:0,x,z,H:.22*f,T:1.7,L:4.5,r0:2.5,dura:10})}
}
