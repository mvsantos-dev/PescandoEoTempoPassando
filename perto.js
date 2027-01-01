// Grandes encontros da noite, em volta do barco (GRANDES, veja grandes.js): a roda dos golfinhos e os filhotes de tartaruga que vêm para a luz.
// O estudo com as fontes está em docs/bichos-grandes.md. Tempos, distâncias e tamanhos sem fonte no comentário são ajuste do jogo.
{const{cena,chama,ouve,depois,treme,rampa,vol,gotas,dist,rumo,ferve,agua,bicho,alto}=CENAS.kit,{rd,cl}=GRANDES,PI=Math.PI,NOITE=c=>c.hora>19.5||c.hora<4.5;
 const motor=()=>!FB().remo&&LEME.liga>.1&&Math.abs(LEME.L.gas)>.12,mexe=()=>motor()||NAV.vel>.7,isca=()=>['sink','nibble','bite'].includes(G.st)&&PESCA.on?PESCA.alvo:null;

 // ---------- A roda da noite ----------
 // De noite os rotadores cercam o peixe miúdo que subiu, 16 a 28 juntos, e o apertam até 200 vezes (Benoit-Bird e Au, 2009, Havaí). A cada 5 minutos sobem todos ao mesmo tempo, em roda, e respiram uma vez.
 // Aqui o ciclo dura meio minuto e só oito têm corpo: o resto é sopro, anel e luz. Barco no meio e peixe grande na borda são ideia do jogo.
 const ROT='stenella-longirostris',N=20;
 // o meio da roda é o meio do casco: o navio tem 24 m para trás da origem e só 13 para a frente
 const meioDoCasco=()=>{const b=B3[S.boat],p=FP.casco([0,0,(b.za+b.zf)/2]);return[OFF.x+p[0],OFF.z+p[2]]};
 GRANDES.nova({id:'roda-da-noite',n:'A roda da noite',tam:'m',s:[26,24,62,34,24],onde:[4,8,11,12],hora:22,h:1.4,arte:'NBsb '+ROT,quando:c=>NOITE(c)&&c.vento<9&&c.chuva<.4&&c.prof>9,pesca:{k:[1.1,1.25,1.35,1.2,1]}},{
  ini(o){chama(o,ROT);[o.x,o.z]=meioDoCasco();o.az=rd(2*PI);o.r=Math.max(13,(B3[S.boat].zf-B3[S.boat].za)*.58+8.5);o.l=1;o.foi=0;o.luz=0;o.cardume={x:o.x,z:o.z,p:5,r:8,q:.35}},
  f:[o=>{if(![0,1,2,3,4,5,6,7].every(i=>agua(o.x-OFF.x+Math.sin(i*.785)*o.r*1.25,o.z-OFF.z+Math.cos(i*.785)*o.r*1.25,4)))o.nao=1},
   // chegam de um lado só e fecham a volta
   o=>{for(let i=0;i<8;i++){const a=o.az+(i-3.5)*.2,d=o.r+16+i%3*3,b=bicho(o,ROT,{x:o.x+Math.sin(a)*d,z:o.z+Math.cos(a)*d,rumo:a+PI/2,fundo:1.7});if(!b)continue;b.i=i;roda(o,b,2.6)}},
   null,null,o=>{if(!o.foi)parte(o,0)}],
  p(o,dt,i,u){const m0=meioDoCasco();for(const b of o.b)if(b.bufou===0&&b.nx[4]>.05){b.bufou=1;nuvem(b.nx[3],b.nx[4],b.nx[5])}o.x+=(m0[0]-o.x)*dt*.12;o.z+=(m0[1]-o.z)*dt*.12;const Q=o.cardume;Q.x=o.x;Q.z=o.z;
   if(!o.foi){Q.r=i<1?8-3*u:i<2?5-2*u:3;Q.q=i<1?.35+.25*u:.6+.4*Math.min(1,i-1+u);Q.p=i<2?5-1.5*u:3.2}else Q.r=Math.min(14,Q.r+dt*.8),Q.q=Math.max(0,Q.q-dt*.03);
   o.luz+=((i<4&&!o.foi?.55:0)-o.luz)*dt*.25;FP.EFE.bio=o.luz;
   if(!o.foi)ferve(o.x+Math.sin(o.t*.3)*2.5,o.z+Math.cos(o.t*.3)*2.5,4,rampa(o,[.12,.35,.6,.45,.1]),dt,.02);
   // espalham-se até ficarem à mesma distância um do outro
   if(i>0&&!o.foi){const g=o.b.filter(b=>!b.fim),A=b=>Math.atan2(b.E[0]-o.x,b.E[2]-o.z),a0=g.length?A(g[0]):0;g.forEach((b,j)=>{if(b.nome=='cerca')b.c.vel=3*(1+cl(GRANDES.gira(a0-o.l*j*2*PI/g.length-A(b))*o.l*.35,-.4,.75))})}
   // o rastro de cada um acende na água: é assim que se vê a roda
   for(const b of o.b){if(b.fim||b.ar)continue;b.lt=(b.lt||0)-dt;const y=b.nx[13];if(b.lt<0&&y>-3.8){b.lt=.18;SIN.poe(SIN.LUZ,b.nx[15]+rd(-.12,.12),b.nx[17]+rd(-.12,.12),{r:rd(.5,.7),along:rd(.45,.65),giro:PI/2-b.E[3]+rd(-.1,.1),c:.1,d:2.7,a:cl(1.25+y*.16,.5,1)*sky.night});if(rd()<.3)SIN.poe(SIN.LUZ,b.nx[12]+rd(-.7,.7),b.nx[14]+rd(-.7,.7),{r:rd(.1,.2),d:rd(.6,1.2),a:.9*sky.night})}}
   if(i<1||i>3||o.foi)return;
   // o ciclo: todos embaixo, silêncio, e de repente a roda inteira respira
   o.ci=(o.ci===undefined?i==1?24:9:o.ci)-dt;if(o.ci<0){o.ci=rd(24,27);todos(o)}
   // motor, remada ou linha no meio da roda desmancham tudo
   const q=isca(),m=q&&Math.hypot(q[0]+OFF.x-o.x,q[2]+OFF.z-o.z)<o.r*.5;o.mau=cl((o.mau||0)+(mexe()?dt:m?dt*.35:-dt*.3),0,9);if(o.mau>3.5)parte(o,1)},
  // na borda morde bem; no meio, onde eles comem, nada
  isca(o,X,Z){if(o.i<1||o.i>3||o.foi)return 1;const d=Math.hypot(X-o.x,Z-o.z)/o.r;return d<.5?.15:d<1.5?1.7:1},
  fim(){FP.EFE.bio=0}});
 function roda(o,b,v){b.faz('cerca',{em:o,r:o.r*(b.i%2?1:.86),lado:o.l,vel:v,fundo:1.3+b.i%3*.35,t:90,seco:1})}
 // o sopro de cada um, claro o bastante para se ver à luz da Lua
 const nuvem=(x,y,z)=>{for(let n=0;n<5;n++)NEVOA.sopra(x+rd(-.1,.1),y+.25+n*.2,z+rd(-.1,.1),{vy:rd(1.4,2.4),r:.13+n*.06,dr:.55,d:rd(.9,1.5),a:.85,ar:1.4})};
 function todos(o){o.vezes=(o.vezes||0)+1;const k=o.b.filter(b=>!b.fim),a0=rd(2*PI);k.forEach((b,j)=>depois(rd(0,.5),()=>{if(b.fim||o.foi)return;const h=b.E[3];b.respira({rumo:h+o.l*.5,vel:3.4,depois:0});b.bufou=0;depois(4,()=>{if(!b.fim&&!o.foi)roda(o,b,3)})}));
  // os outros da roda: sopro, anel e um brilho
  for(let j=0;j<N-k.length;j++)depois(1.1+rd(0,.75),()=>{if(o.foi)return;const a=a0+j/(N-k.length)*2*PI,x=o.x+Math.sin(a)*o.r*rd(.85,1.1),z=o.z+Math.cos(a)*o.r*rd(.85,1.1);if(!agua(x-OFF.x,z-OFF.z,.5))return;
   ouve(x,z,d=>SND.sopro(1.9,vol(d,17)*alto()));SIN.anel(x,z,1.1,1.8,.9);SIN.poe(SIN.LUZ,x,z,{r:.6,c:.55,d:2,a:sky.night});nuvem(x,0,z);gotas(x,z,3,1.6)});
  depois(1.3,()=>{treme('S');LEGENDA.diz('muitos sopros em volta',undefined,undefined,8)})}
 // vão embora para o mesmo lado, e quem está do outro lado do barco sai de banda, sem passar por baixo do casco. susto: desfeita antes da hora
 function parte(o,susto){if(o.foi)return;o.foi=1;const h=o.az+PI+rd(-.5,.5);for(const b of o.b)depois(rd(0,susto?.5:3),()=>{if(b.fim)return;const a=Math.atan2(b.E[0]-o.x,b.E[2]-o.z);b.nada(a+cl(GRANDES.gira(h-a),-1.35,1.35)+rd(-.15,.15),susto?5.5:3.2,susto?1.6:1.1);depois(rd(5,9),()=>{if(!b.fim)b.some()})});if(susto)CENAS.diretor.pula(o.e,4)}

 // ---------- Os pequenos que vieram para a sua luz ----------
 // 88% dos filhotes nadaram para a lâmpada de um barco fundeado, a uns 49 cm por segundo (Thums e outros, 2016, Ningaloo, Austrália: luz de 400 W, bem mais forte que um lampião). Sem Lua erram mais (Heron Island).
 // No Atol das Rocas a temporada vai de dezembro a maio; o ninho leva de 45 a 60 dias (Tamar). Na Austrália os meses são estimados. O filhote tem uns 5 cm: aqui ele aparece maior, para dar para ver.
 const VERDE='chelonia-mydas',MES=[12,1,2,3,4,5],lampada=()=>{const h=B3[S.boat].lamp,p=FP.casco([h[0],0,h[2]]);return[p[0]+OFF.x,p[2]+OFF.z]};
 GRANDES.nova({id:'filhotes-na-luz',n:'Os pequenos que vieram para a luz',tam:'p',s:[22,34,48,46,30],onde:[4,7,17],mes:MES,hora:20.5,lua:1,h:1.4,arte:'Nb '+VERDE,quando:c=>NOITE(c)&&!S.lampOff&&c.lua<.35&&c.vento<8&&c.chuva<.3&&!mexe(),pesca:{k:[1,1.15,1.45,1.45,1]}},{
  ini(o){chama(o,VERDE);o.l=[];o.az=rd(2*PI);o.n=0;o.so=[]},
  f:[null,null,null,null,o=>{if(!o.solto)for(const f of o.l)f.h1=o.az+PI+rd(-.5,.5);o.tarde=1}],
  p(o,dt,i,u){const[lx,lz]=lampada(),on=!S.lampOff;
   // vêm do lado da praia, um a um
   const q=[5,16,26,26,26][i];if(on&&!o.solto&&i<4&&o.n<q&&(o.pt=(o.pt||0)-dt)<0){o.pt=i?.9:3.2;o.n++;const a=o.az+rd(-.5,.5),d=rd(9,13)+B3[S.boat].zf*.4;o.l.push(SIN.poe(SIN.FILHOTE,lx+Math.sin(a)*d,lz+Math.cos(a)*d,{r:rd(.1,.13),along:1,d:999,a:.95,t:rd(5),h:a+PI,v:rd(.55,.8),q:rd(.55,1.5),s:rd()<.5?1:-1,giro:0}))}
   if(!on&&o.l.length>3&&i>0&&!o.solto&&(o.esc=(o.esc||0)+dt)>1.6){o.solto=1;o.bons=o.l.length/Math.max(1,o.n);for(const f of o.l)f.esp=rd(0,9);if(o.bons>.6)depois(14,()=>VIDA.ganha(8))}if(on&&!o.solto)o.esc=0;
   let fora=0;for(const f of o.l){if(f.morto)continue;const dx=lx-f.x,dz=lz-f.z,d=Math.hypot(dx,dz)||1;let h;
    if(o.solto&&(f.esp-=dt)<0||o.tarde)h=o.az+PI+(f.q-1)*.5;else if(!on&&!o.solto)h=f.h+Math.sin(f.t*.4+f.q*9)*.4;else{const r=1.5+f.q*1.7,k=cl((d-r)/1.6,-1,1);h=Math.atan2(dx,dz)+f.s*(1-k)*PI/2}
    h+=Math.sin(f.t*1.7+f.q*20)*.25;const c=BICHOS.doCasco(f.x,f.z);if(c<.4){h=Math.atan2(f.x-OFF.x,f.z-OFF.z);if(c<.12&&Math.random()<dt*.5)SND.oco(.05,rd(-1,1)*B3[S.boat].zf)}
    const g=Math.atan2(Math.sin(h-f.h),Math.cos(h-f.h));f.h+=cl(g,-1,1)*dt*2.4;f.x+=Math.sin(f.h)*f.v*dt;f.z+=Math.cos(f.h)*f.v*dt;f.giro=PI/2-f.h;if(d>22)f.d=Math.min(f.d,f.t+1.5),f.morto=1,fora++}
   // quem também veio para a luz: vultos que rodam por baixo e, de vez em quando, um redemoinho
   if(i>1&&i<4&&on&&!o.solto){if(o.so.length<3&&(o.st=(o.st||2)-dt)<0){o.st=7;o.so.push(SIN.poe(SIN.SOMBRA,lx+9,lz+9,{r:rd(.7,1.1),along:.5,d:200,a:.8,t:.01,q:rd(6),v:rd(.35,.5)*(rd()<.5?1:-1),R:rd(3.2,5.5)}));}
    if((o.rt=(o.rt||13)-dt)<0){o.rt=rd(7,11);const v=o.l.filter(f=>!f.morto&&Math.hypot(f.x-lx,f.z-lz)>2);if(v.length>6){const f=v[rd(v.length)|0];f.morto=1;f.d=f.t+.2;SIN.redemoinho(f.x,f.z,.45,.9);SIN.anel(f.x,f.z,.7,1.3,.7);ouve(f.x,f.z,d=>SND.tapa(vol(d,9)*.12))}}}
   for(const s of o.so){s.q+=s.v*dt;const R=s.R+(on&&!o.solto?0:(s.vai=(s.vai||0)+dt*1.4)),x=lx+Math.sin(s.q)*(R+B3[S.boat].b),z=lz+Math.cos(s.q)*(R+B3[S.boat].b);s.giro=Math.atan2(z-s.z,x-s.x);s.x=x;s.z=z;if(R>12)s.d=Math.min(s.d,s.t+.5)}
   // com o escuro de volta, uma grande sobe para respirar ali perto
   if(i==4&&o.solto&&!o.mae&&u>.25){o.mae=1;const b=bicho(o,VERDE,{x:OFF.x+Math.sin(o.az)*9,z:OFF.z+Math.cos(o.az)*9,rumo:o.az+PI/2,fundo:1.6});b&&b.faz('sobe',{t:16})}},
  fim(o){for(const f of[...o.l,...o.so])f.d=Math.min(f.d,f.t+1.5)}});
}
