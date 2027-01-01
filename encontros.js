// Encontros com o tempo (ENCONTROS): os 14 de docs/oceano-mundial.md e as 4 cenas prontas (a do eco está em misterio.js). Cada um tem sinal, auge, escolha e um resto que fica no mar.
// Usam as cinco fases e as ferramentas de cenas.js (CENAS.kit) e as tempestades de temporal.js. Não entram na conta dos 48 acontecimentos.
//   passo(dt)      a agenda: quando o próximo encontro aparece        chama(id,q)  começa um agora
//   aceita(c)      um contrato do boletim (boletim.js)                 pode(id,cx)  se cabe aqui e agora
// Nada de texto avisando: quem quiser saber antes olha o boletim. Tempos, forças e prêmios: ajuste do jogo.
const ENCONTROS=(()=>{
 const PI=Math.PI,sv=CLIMA.sv,mi=(a,b,t)=>a+(b-a)*t,K=()=>CENAS.kit;
 const ABERTO=[4,5,6,7,8,9,10,11,12,13,14,15,16,17],FRIO=[13,14,9,10,16,6],QUENTE=[0,3,4,7,8,11,12,17],FURA=[8,11,12,13,17];
 const noite=c=>c.hora>19||c.hora<5,calmo=c=>c.vento<9&&c.chuva<.3;
 // sorteio próprio: numa sessão com semente (boletim.js) a mesma cena volta igual
 let r0=null;const sorte=()=>{if(r0===null)return Math.random();r0=(r0+0x6D2B79F5)|0;let t=Math.imul(r0^r0>>>15,1|r0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rd=(a,b)=>b===undefined?sorte()*a:a+(b-a)*sorte();
 // tipo: l mudança local (vem sozinha de tempos em tempos), s mar severo (só por escolha), f do furacão, r resto de tempestade, c cena pronta
 const LISTA=[
  {id:'rajada-na-baia',n:'Rajada na baía',tipo:'l',tam:'m',s:[16,14,26,22,20],onde:[0,1,2,3,7],quando:calmo,pesca:{k:[1,1.1,.6,.8,1]}},
  {id:'cortina-de-chuva',n:'Cortina de chuva tropical',tipo:'l',tam:'m',s:[34,28,64,36,34],onde:QUENTE,quando:c=>calmo(c)&&c.hora>7&&c.hora<18.5,pesca:{k:[1.1,1.2,.9,1,1.1]}},
  {id:'trovoada-noturna',n:'Trovoada noturna',tipo:'l',tam:'m',s:[34,34,62,42,34],onde:[0,...ABERTO.filter(e=>e<15)],quando:c=>calmo(c)&&noite(c),pesca:{k:[1,.7,.3,.6,1]}},
  {id:'tromba-no-arquipelago',n:"Tromba-d'água no arquipélago",tipo:'l',tam:'g',s:[15,30,35,40,35],onde:[4,8,10,11,12,17,7],quando:c=>calmo(c)&&c.hora>6.5&&c.hora<17.5,pesca:{k:[.9,.6,.2,.4,.8]}},
  {id:'ondulacao-distante',n:'Ondulação de tempestade distante',tipo:'l',tam:'m',s:[45,50,90,60,50],onde:[4,5,6,7,8,9,11,12,13,14,16,17],quando:c=>c.vento<9,pesca:{k:[1,.9,.75,.85,1]}},
  {id:'mar-cruzado',n:'Mar cruzado',tipo:'l',tam:'m',s:[40,45,95,50,55],onde:[5,6,9,10,13,14,16,17],quando:c=>c.vento<12,pesca:{k:[1,.9,.8,.9,1]}},
  {id:'mar-contra-corrente',n:'Mar contra a corrente na barra',tipo:'l',tam:'m',s:[25,30,60,40,35],onde:[0,13,14,17],quando:c=>c.env?Math.abs(c.corrente)>.45:c.barra&&c.vaza,pesca:{k:[1,1.1,1.2,1.1,1]}},
  {id:'onda-anomala',n:'Onda anômala',tipo:'s',tam:'g',s:[22,8,8,14,24],onde:FRIO,quando:c=>c.prof>60,pesca:{k:[.9,.6,.1,.4,.8]}},
  {id:'banda-externa',n:'Banda externa de furacão',tipo:'f',tam:'g',s:[40,50,110,45,40],onde:FURA,quando:()=>true,pesca:{k:[1,.8,.3,.7,1]}},
  {id:'parede-do-olho',n:'Parede do olho, com veículo remoto',tipo:'f',tam:'g',s:[14,20,46,20,14],onde:FURA,quando:()=>!!G.remoto,pesca:{k:0}},
  {id:'olho-e-segunda-parede',n:'Olho e segunda parede',tipo:'f',tam:'g',s:[14,40,70,34,20],onde:FURA,quando:()=>!!G.remoto,pesca:{k:0}},
  {id:'ressaca',n:'Ressaca depois da passagem',tipo:'r',tam:'m',s:[30,40,130,60,40],onde:[0,...ABERTO],quando:c=>c.vento<10,pesca:{k:[1,1,1.1,1.2,1.1]}},
  {id:'nevoeiro-com-trafego',n:'Nevoeiro com tráfego',tipo:'l',tam:'m',s:[30,36,34,46,40],onde:[0,7,10,13,14],quando:c=>c.vento<6&&(c.env||c.canal),pesca:{k:1}},
  {id:'carga-a-deriva',n:'Temporal com carga à deriva',tipo:'s',tam:'g',s:[36,40,100,50,40],onde:[5,6,7,9,10,13,14,16,17],quando:()=>true,pesca:{k:[.9,.7,.4,.7,1]}},
  {id:'busca-da-carga',n:'Busca da carga perdida',tipo:'r',tam:'p',s:[20,30,150,20,20],onde:[5,6,7,9,10,13,14,16,17],quando:c=>c.vento<11,pesca:{k:1},resto:1},
  {id:'cena-susto',n:'Primeiro susto na baía',tipo:'c',tam:'g',s:[15,20,20,20,15],onde:[0],quando:()=>true,pesca:{k:1}},
  {id:'cena-onda',n:'A onda que esconde o horizonte',tipo:'c',tam:'g',s:[12,6,7,10,10],onde:ABERTO,quando:()=>true,pesca:{k:1}},
  {id:'cena-furacao',n:'Furacão em expedição',tipo:'c',tam:'g',s:[90,120,90,120,60],onde:FURA,quando:()=>true,pesca:{k:.3}},
  {id:'cena-eco',n:'O que o eco guarda',tipo:'c',tam:'g',s:[30,35,30,35,50],onde:[7],quando:()=>true,pesca:{k:1}}],
  POR=Object.fromEntries(LISTA.map(e=>[e.id,e]));
 // os 14 do plano, para o álbum, o boletim e os testes. A busca da carga é o resto do décimo quarto
 const OS14=LISTA.filter(e=>e.tipo!='c'&&!e.resto);

 // ---------- Ferramentas ----------
 // legenda com seta (imersão), só para quem ligou
 const diz=(t,x,z)=>typeof LEGENDA!='undefined'&&LEGENDA.diz(t,x,z);
 // pancada que chega ao barco no fim da aproximação, vinda do rumo az, passando a "lado" metros
 function chega(o,az,v,q,lado=0){const T=o.e.s[0]+o.e.s[1],d=v*T+q.r*.8,p=[OFF.x+Math.sin(az)*d+Math.cos(az)*lado,OFF.z+Math.cos(az)*d-Math.sin(az)*lado];o.az=az;o.v=v;o.lado=lado;return o.cel=TEMPORAL.celula({x:p[0],z:p[1],vx:-Math.sin(az)*v,vz:-Math.cos(az)*v,de:az,dura:T+(d+q.r*3)/v+20,...q})}
 // rumo do lugar aberto de onde o tempo vem: perto do vento de agora e com água na frente
 function deOnde(esp=.7){const{olhar}=K();for(let i=0;i<24;i++){const az=(i<12?CLIMA.e.D:olhar())+rd(-esp,esp)*(1+i*.12);if(!MARGEM.on||MARGEM.alcance(az,60)>44)return az}return CLIMA.e.D}
 // folhas, gravetos e espuma que o vento leva pela água
 function folhas(dt,n,vel=.16){const{agua}=K();for(let c=dt*n;c>0;c--)if(Math.random()<c){const a=rnd(6.283),r=rnd(4,40),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r;if(!agua(x-OFF.x,z-OFF.z,.2))continue;const w={vx:WIND.x*vel,vz:WIND.z*vel};if(Math.random()<.45)SIN.poe(SIN.ALGA,x,z,{r:rnd(.1,.24),d:rnd(9,18),a:.95,giro:rnd(6.28),...w});else SIN.espuma(x,z,rnd(.4,1),rnd(4,9),.6,{along:.2,giro:PI/2-Math.atan2(WIND.x,WIND.z),c:.04,...w})}}
 // o lado mais perto com terra: de lá vem o som das folhas
 function margem(){if(!MARGEM.on)return null;let b=null,m=70;for(let i=0;i<16;i++){const a=i*PI/8,d=MARGEM.alcance(a,70);if(d<m){m=d;b=a}}return b===null?null:[OFF.x+Math.sin(b)*m,OFF.z+Math.cos(b)*m,m]}
 // linha de ondas quebrando num banco: a mesma cena que já existe, usada como pedaço de outra
 const parte=(o,id,i,...a)=>{const q=CENAS.C[id];if(typeof i=='number')q.f[i]&&q.f[i](o);else q[i]&&q[i](o,...a);if(o.nao){o.nao=0;return false}return true};
 // fora da baía há ilha e gelo: se o lugar pedido ou o caminho de 80 s não for água, procura o mais perto que seja
 const barcoDe=(o,az,d,h,v,q={})=>{const{agua}=K();if(!MARGEM.on)for(let k=0;k<80;k++){const a=az+(k%2?-1:1)*k*.03,e=d*(1-(k%3)*.12);if([0,20,40,60,80].every(t=>agua(Math.sin(a)*e+Math.sin(h)*v*t,Math.cos(a)*e+Math.cos(h)*v*t,2))){az=a;d=e;break}}return K().coisa(o,'barco',OFF.x+Math.sin(az)*d,OFF.z+Math.cos(az)*d,{g:h,vx:Math.sin(h)*v,vz:Math.cos(h)*v,vg:0,luz:[{p:[0,3,0],f:9,c:[1,.86,.6]}],...q})};
 // o que está solto no barco pode ser amarrado: menos coisa escorrega e o equipamento chega inteiro
 const ja=()=>CLIMA.e?CLIMA.e.t:0;

 // ---------- Os 14 ----------
 function monta(){const{cena,frente,coisa,ouve,depois,treme,rampa,vol,dist,rumo,olhar,agua,mancha,solta,aves,deriva,fora,vento}=K();
 // 1. a faixa escura anda na água, e dá para sair da frente dela
 cena('rajada-na-baia',{f:[o=>{const longe=o.longe,az=deOnde();chega(o,az,7,{r:70,V:o.forte||10,R:.14,F:0,N:.42,T:0,entra:6,alto:60},longe?(sorte()<.5?-1:1)*150:rd(-30,30));o.m=margem()},null,o=>{if(!o.longe)treme('c')}],
  p(o,dt,i){const c=o.cel,d=dist(c.x,c.z),k=rampa(o,[.75,1,1,.5,0]),w=FP.EFE;const cor=MARGEM.on?MARGEM.cor.c1:hex(E.w[1]);mancha(o,c.x,c.z,c.r*.92,k*.8,[cor[0]*.42,cor[1]*.5,cor[2]*.58,.35]);
   // borda da frente: espuma arrancada e um véu de água baixa
   for(let q=dt*26*k;q>0;q--)if(Math.random()<q){const a=o.az+PI+rnd(-1.1,1.1),x=c.x+Math.sin(a)*c.r*.86,z=c.z+Math.cos(a)*c.r*.86;if(dist(x,z)<130&&agua(x-OFF.x,z-OFF.z,.3)){SIN.espuma(x,z,rnd(.5,1.4),rnd(2,4),.85,{along:.25,giro:PI/2-o.az,vx:c.vx*.3,vz:c.vz*.3,c:.1});if(Math.random()<.4)NEVOA.sopra(x,.25,z,{vx:c.vx*1.1,vz:c.vz*1.1,vy:rnd(.2,.7),r:rnd(.5,1.2),dr:.9,d:rnd(.8,1.6),a:.4,ar:.2})}}
   const den=sv(c.r*1.25,c.r*.8,d)*k;vento.k=Math.max(vento.k,den);if(den>.05){vento.a=(o.forte||10)*den;vento.az=o.az}
   SND.laco('fole',k*vol(Math.max(0,d-c.r),40)*1.1,c.x-Math.sin(o.az)*c.r,c.z-Math.cos(o.az)*c.r);if(o.m&&i<4)SND.laco('chiado',k*vol(o.m[2],34)*(i?.9:.45),o.m[0],o.m[1]);
   if(i>=2)folhas(dt,i==2?7:4)}});
 // 2. a costa some por partes atrás da chuva
 cena('cortina-de-chuva',{f:[o=>{o.longe?chega(o,deOnde(.4),9,{r:150,V:6,R:.9,F:.3,N:.7,T:.02,entra:12,alto:170},330):chega(o,deOnde(.4),8,{r:175,V:7,R:1,F:.55,N:.92,T:.04,entra:12,alto:170},rd(-40,40))}],
  p(o,dt,i){const c=o.cel,d=Math.max(0,dist(c.x,c.z)-c.r);SND.laco('ferve',rampa(o,[.3,.8,1,.4,0])*vol(d,60)*.9,c.x-Math.sin(o.az)*c.r*.9,c.z-Math.cos(o.az)*c.r*.9)}});
 // 3. o clarão vem antes do trovão, e o farol e o porto somem até a chuva passar
 cena('trovoada-noturna',{f:[o=>{const v=10;chega(o,deOnde(.6),v,{r:240,V:o.longe?6:10.5,R:.72,F:.2,N:1,T:o.longe?.5:.85,entra:10,alto:260},o.longe?420:rd(-60,60))}],p(o,dt,i){if(i==1&&!o.a1&&o.u>.6){o.a1=1;SND.ronca(.4)}}});
 // 4. a tromba passa longe, e a chuva que ela deixa ainda esconde o caminho
 cena('tromba-no-arquipelago',{f:[o=>{parte(o,'tromba-d-agua',0)},null,null,o=>{if(o.x!==undefined){const a=rumo(o.x,o.z)+PI/2;TEMPORAL.celula({x:o.x,z:o.z,vx:Math.sin(a)*3-Math.sin(rumo(o.x,o.z))*2.4,vz:Math.cos(a)*3-Math.cos(rumo(o.x,o.z))*2.4,r:120,V:5,de:a+PI,R:.8,F:.3,N:.7,dura:95,entra:9,sai:30,alto:140})}}],p(o,dt,i,u){CENAS.C['tromba-d-agua'].p(o,dt,i,u)},fim(o){CENAS.C['tromba-d-agua'].fim(o)}});
 // 5. mar comprido debaixo de céu limpo. O banco tranquilo começa a quebrar
 cena('ondulacao-distante',{f:[o=>{const m=MAR.m;CLIMA.evento('limpo',{d:o.e.s.reduce((a,b)=>a+b)});fora.h=rd(2,2.9);fora.t=rd(14.5,17);fora.d=m.d+rd(-.3,.3);fora.h2=0},o=>{o.ba=parte(o,'arrebentacao-em-barra',0)}],p(o,dt,i,u){fora.k=rampa(o,[.5,1,1,.6,0]);if(o.ba&&i)CENAS.C['arrebentacao-em-barra'].p(o,dt,i,u);SND.laco('ronco',fora.k*.1)},fim(){fora.k=0}});
 // 6. duas direções de crista. A que já estava fica por baixo do vento novo
 cena('mar-cruzado',{f:[o=>{const l=sorte()<.5?1:-1;fora.h=rd(1.3,1.8);fora.t=rd(11,13);fora.d=MAR.m.d;fora.h2=rd(1.7,2.4);fora.t2=rd(8,9.5);fora.d2=fora.d+l*rd(1.25,1.6)}],
  p(o,dt,i){fora.k=rampa(o,[.5,.9,1,.6,0]);
   // onde duas cristas se encontram a água sobe em ponta e espirra
   if(i>0&&i<4&&Math.random()<dt*1.6*fora.k){const a=rnd(6.283),r=rnd(7,30),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r,w=FP.agua(x-OFF.x,z-OFF.z);if(w.y>MAR.total()*.32){SIN.espuma(x,z,rnd(.8,1.7),rnd(2,4),.9,{c:.3});NEVOA.sopra(x,w.y+.3,z,{vy:rnd(1.5,3.4),g:5,r:rnd(.5,1),dr:.8,d:rnd(.7,1.2),a:.8,ar:.3});if(r<16)ouve(x,z,d=>SND.tapa(vol(d,9)*.5))}}},fim(){fora.k=0}});
 // 7. as cristas se apertam numa faixa da passagem. A hora da maré decide
 cena('mar-contra-corrente',{f:[o=>{fora.h=rd(.8,1.1);fora.t=rd(8,9.5);fora.h2=0;const c=NAV.corrente();fora.d=Math.atan2(c[0],c[1])||MAR.m.d;o.ba=parte(o,'arrebentacao-em-barra',0);if(o.ba){o.dir=Math.atan2(-c[0],-c[1])||o.dir}}],
  p(o,dt,i,u){const k=rampa(o,[.4,.9,1,.6,0]);fora.k=k;K().corre=1+.9*k;if(o.ba){CENAS.C['arrebentacao-em-barra'].p(o,dt,i,u);
    // faixa eriçada: ondinha curta em pé, que não sai do lugar
    for(let q=dt*20*k;q>0;q--)if(Math.random()<q){const s=Math.sin(o.dir),c=Math.cos(o.dir),a=rnd(-26,26),b=rnd(-7,7),x=o.x+c*a+s*b,z=o.z-s*a+c*b;if(agua(x-OFF.x,z-OFF.z,.6)){SIN.espuma(x,z,rnd(.3,.8),rnd(1,2),.8,{along:.3,giro:PI/2-o.dir});if(Math.random()<.2)K().gotas(x,z,2,1.6)}}}SND.laco('ronco',k*.2,o.x,o.z)},fim(){fora.k=0;K().corre=1}});
 // 8. o barco da frente some atrás da crista. Depois, o convés precisa de arrumação
 cena('onda-anomala',{f:[o=>{const m=MAR.m;o.am=m.h*m.ser>m.H?m.d:m.D;o.ba=barcoDe(o,o.am+rd(-.12,.12),rd(120,150),o.am+PI*.5,.5);o.alt=clamp(MAR.total()*2.15,FB().porte<2?3.6:5,FB().porte<2?4.6:FB().porte<4?9:12)},o=>{const e=o.e.s,s=[...e];o.t0=o.t;const x={...o,t:0,e:{s:[s[1]*.4,s[1]*.6,s[2],s[3],s[4]]}};parte(x,'onda-excepcional-rogue',0);o.sub=x;diz('onda grande vindo',OFF.x+Math.sin(x.az||0)*60,OFF.z+Math.cos(x.az||0)*60)}],
  p(o,dt,i,u){const x=o.sub;if(x){x.t+=dt;CENAS.C['onda-excepcional-rogue'].p(x,dt,i,u);
    // o barco some atrás dela quando ela passa por ele
    if(o.ba&&x.w&&!o.sumiu&&Math.abs((x.D0-x.v*x.t)-dist(o.ba.x,o.ba.z))<20)o.sumiu=1}}});
 // 9. faixas de chuva com aberturas de céu no meio. As boias precisam voltar antes
 cena('banda-externa',{ini(o){const t=TEMPORAL.agora.quem,c=t&&TEMPORAL.POR[t.b].k=='ciclone';if(!c&&!o.sem)TEMPORAL.nasce(TEMPORAL.BACIA.find(b=>b.k=='ciclone'&&b.em.includes(S.env)).id,{em:S.env,d:(sorte()<.5?-1:1)*rd(210,260),falta:7.5,vm:rd(42,58),rm:32,p:20,id:'enc'})},
  f:[o=>{o.az=TEMPORAL.agora.ban?Math.atan2(TEMPORAL.agora.ban.x,TEMPORAL.agora.ban.z):deOnde(.3);if(C&&C.t=='boias'&&C.n<3)boias(o)},o=>{const v=9,T=o.e.s[1];for(let k=0;k<3;k++){const d=v*(T+k*42)+150,a=o.az+rd(-.12,.12);TEMPORAL.celula({x:OFF.x+Math.sin(a)*d,z:OFF.z+Math.cos(a)*d,vx:-Math.sin(a)*v,vz:-Math.cos(a)*v,de:TEMPORAL.agora.V>6?TEMPORAL.agora.D:a+.9,r:140,V:12+k*2,R:1,F:.5,N:1,T:.2,dura:(d+420)/v,entra:10,alto:260})}SND.ronca(.5)}],
  p(o,dt,i){if(i>=1&&i<4&&WIND.sp>15)borrifo(dt,clamp((WIND.sp-14)/12,0,1))},alvo:o=>boiaPerto(o),usa:pegaBoia});
 // 10 e 11 só existem com o veículo remoto no mar. A câmera é dele (G.remoto)
 cena('parede-do-olho',{p(o,dt,i){lente(dt,i==2?1:.6);borrifo(dt,i==2?1:.55)}});
 cena('olho-e-segunda-parede',{p(o,dt,i){lente(dt,i==1||i==2?.12:.7);if(i==0||i>2)borrifo(dt,.8)}});
 // 12. céu limpo e arrebentação maior que na ida
 cena('ressaca',{f:[o=>{const r=S.res||{};CLIMA.evento('limpo',{d:300});fora.h=clamp(r.h||2.4,1.6,3.4);fora.t=rd(13,15.5);fora.d=r.d!==undefined?r.d:MAR.m.d;fora.h2=0;o.ba=parte(o,'arrebentacao-em-barra',0);o.l=[];for(let k=0;k<5;k++){const a=olhar()+rd(-1.2,1.2),d=rd(14,46),x=Math.sin(a)*d,z=Math.cos(a)*d;if(agua(x,z,.8))coisa(o,k%3?'toras':'bolinha',x+OFF.x,z+OFF.z,{e:k%3?rd(.5,1):1.8})}}],
  p(o,dt,i,u){fora.k=rampa(o,[.85,1,1,.7,0]);if(o.ba)CENAS.C['arrebentacao-em-barra'].p(o,dt,i,u);if(i<3)folhas(dt,2,.05)},fim(){fora.k=0}});
 // 13. o navio some antes do som. A esteira chega quando ele já foi. Tocar a buzina faz ele responder e abrir o caminho
 cena('nevoeiro-com-trafego',{f:[o=>{CLIMA.evento('neblina',{d:o.e.s.reduce((a,b)=>a+b)*.94,f:1});o.dist=rd(110,140);parte(o,'navio-mercante-e-esteira',0);if(o.N){o.N.so=1}o.bz=6;o.meu=0}],
  p(o,dt,i){const N=o.N;if(!N)return;const d=dist(N.x,N.z);SND.laco('motor',vol(d,85)*1.2,N.x,N.z,{rpm:620,cil:6,red:4,pas:5,corte:190});if((o.bz-=dt)<0&&i<4&&d<460){o.bz=20;ouve(N.x,N.z,D=>{SND.buzina(vol(D,170),1);diz('buzina de navio',N.x,N.z)})}
    if(o.desvia&&o.ds<1){o.ds+=dt*.05;const h=o.h,s=o.lado0;N.x+=Math.cos(h)*s*dt*1.6;N.z-=Math.sin(h)*s*dt*1.6;if(o.w){o.w.x+=Math.cos(h)*s*dt*1.6;o.w.z-=Math.sin(h)*s*dt*1.6}}if(!o.es&&o.w&&d>200&&i>2){o.es=1}},
  alvo:o=>o.N&&!o.meu&&dist(o.N.x,o.N.z)<420?naProa():null,
  usa(o){o.meu=1;SND.buzina(.5,FB().porte>2?1:0);depois(2+dist(o.N.x,o.N.z)/340,()=>{ouve(o.N.x,o.N.z,d=>SND.buzina(vol(d,170),1));o.bz=22;o.desvia=1;o.ds=0;const dx=o.N.x-OFF.x,dz=o.N.z-OFF.z;o.lado0=dx*Math.cos(o.h)-dz*Math.sin(o.h)>0?1:-1})},fim(o){if(o.N)o.N.vai=1}});
 // 14. caixas, cordas e um contêiner em fila com o vento, aparecendo e sumindo entre as cristas
 cena('carga-a-deriva',{f:[o=>{CLIMA.evento('frente',{s:o.e.s[0],d:o.e.s[1]+o.e.s[2]+o.e.s[3]*.6,f:.95,dir:CLIMA.e.D});fora.h=rd(1.6,2.4);fora.t=rd(9,11);fora.d=CLIMA.e.D;fora.h2=0;o.l=[];o.n=0},o=>{const a0=WIND.az===undefined?CLIMA.e.D:WIND.az;for(let k=0;k<9;k++){const d=26+k*13+rd(-4,4),w=rd(-9,9),x=Math.sin(a0)*d+Math.cos(a0)*w,z=Math.cos(a0)*d-Math.sin(a0)*w;if(!agua(x,z,1))continue;const t=k==5?'conteiner':k%3==2?'toras':'caixa',c=coisa(o,t,x+OFF.x,z+OFF.z,{vx:-Math.sin(a0)*.75,vz:-Math.cos(a0)*.75,...(t=='conteiner'?{y:-.75,vg:.01,tomba:.1}:{})});o.l.push(c);if(t=='conteiner')o.k=c}}],
  p(o,dt,i){fora.k=rampa(o,[.4,1,1,.7,.2]);if(o.k&&Math.random()<dt*.2)ouve(o.k.x,o.k.z,d=>SND.metal(vol(d,26)));
   for(const c of o.l)if(c.k=='caixa'){const d=dist(c.x,c.z);if(d>6&&d<40&&FB().remo){}else if(d<34&&!FB().remo){c.x+=(OFF.x-c.x)/d*dt*.3;c.z+=(OFF.z-c.z)/d*dt*.3}}},
  enrosca:(o,x,z)=>o.l.some(c=>c.k!='conteiner'&&c.vai!=2&&Math.hypot(c.x-x,c.z-z)<1.4)?.7:0,
  alvo(o){if(o.k&&!o.marcado&&dist(o.k.x,o.k.z)<70)return{x:o.k.x,z:o.k.z,y:1.4,t:'Marcar a posição'};const c=o.l.filter(c=>c.k=='caixa'&&c.vai!=2).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0];return c&&dist(c.x,c.z)<(!FB().remo?16:5)?{x:c.x,z:c.z,y:.4,t:'Puxar a caixa',c}:null},
  usa(o){const a=this.alvo(o);if(!a)return;SND.grab();if(!a.c){o.marcado=1;SND.radio(.4);S.marca={e:S.env,h:ja()};VIDA.ganha(5);registra('marca');return}a.c.vai=2;SND.agua(1);o.n++;toast('Uma caixa a bordo: '+fmt(ganhou(vale(40,S.env)))+' moedas pelo resgate.','hot')},fim(){fora.k=0}});
 // na saída seguinte, quem marcou pode procurar
 cena('busca-da-carga',{f:[o=>{o.dist=0;for(let k=0;k<40;k++){const a=rd(6.283),d=rd(34,58),x=Math.sin(a)*d,z=Math.cos(a)*d;if(!agua(x,z,3))continue;o.k=coisa(o,'conteiner',x+OFF.x,z+OFF.z,{y:-.8,vg:.01,tomba:.14});S.marca=null;return}o.nao=1}],
  p(o,dt){if(o.k&&Math.random()<dt*.25)ouve(o.k.x,o.k.z,d=>SND.metal(vol(d,24)))},alvo:o=>o.k&&!o.ok&&dist(o.k.x,o.k.z)<(!FB().remo?62:11)?{x:o.k.x,z:o.k.z,y:1.4,t:'Prender um cabo'}:null,
  usa(o){o.ok=1;SND.grab();SND.metal(.6);SND.radio(.5);VIDA.ganha(10);toast('Carga encontrada. O rebocador vem buscar: '+fmt(ganhou(vale(260,S.env)))+' moedas e fama +10.','hot')}});

 // ---------- Cenas prontas ----------
 // tempos de docs/oceano-mundial.md. Elas rodam numa sessão à parte (boletim.js): repetir não mexe no progresso
 cena('cena-susto',{f:[o=>{const m=margem();o.m=m;const az=m?Math.atan2(m[0]-OFF.x,m[1]-OFF.z)+PI:deOnde();chega(o,az+rd(-.2,.2),8,{r:190,V:12.5,R:.95,F:.5,N:.95,T:.05,entra:8,sai:14,alto:170});o.cel.dura=80;PESCA.prende&&PESCA.prende('robalo',5.2,olhar(),13);o.ab=0;o.tn=0},
   o=>{const a=o.az+rd(-.35,.35);o.bc=barcoDe(o,a,75,a+PI+.35,3.2)},o=>{treme('c')},null,o=>{const a=(o.m?Math.atan2(o.m[0]-OFF.x,o.m[1]-OFF.z):o.az)+1.1;o.b2=[OFF.x+Math.sin(a)*90,OFF.z+Math.cos(a)*90,a]}],
  p(o,dt,i){const k=rampa(o,[.4,.8,1,.7,.2]);if(o.m)SND.laco('chiado',k*.7*vol(o.m[2],40),o.m[0],o.m[1]);const w=[0,.5,1,.8,.1][i]*(1-.8*LUGAR.abrigo);vento.k=Math.max(vento.k,w);vento.a=12*w;vento.az=o.az;K().corre=1+(i==2?.9:i==3?.4:0);
   if(o.bc){SND.laco('motor',vol(dist(o.bc.x,o.bc.z),26),o.bc.x,o.bc.z,{rpm:2600,cil:3,red:2,pas:3})}if(o.b2){const v=dt*2.4;o.b2[0]-=Math.cos(o.b2[2])*v;o.b2[1]+=Math.sin(o.b2[2])*v;SND.laco('motor',.5*vol(dist(o.b2[0],o.b2[1]),50),o.b2[0],o.b2[1],{rpm:1800,cil:2,red:2,pas:3})}
   if(i==3){o.tn+=dt;o.ab+=dt*LUGAR.abrigo}if(i>=2)folhas(dt,i==4?9:6);if(o.m&&i==4&&Math.random()<dt*5){const a=rnd(6.283),x=o.m[0]+Math.sin(a)*rnd(9),z=o.m[1]+Math.cos(a)*rnd(9);SIN.espuma(x,z,rnd(.5,1.2),rnd(5,9),.8,{...deriva(1.4),c:.05})}
   if(!o.fg)o.fg=G.st=='fight'?1:0;if(o.fg==1&&G.st=='deck')o.fg=3;else if(o.fg==1&&G.st!='fight')o.fg=2;o.nota=()=>({abrigo:o.tn?o.ab/o.tn:0,peixe:o.fg})},fim(){K().corre=1}});
 cena('cena-onda',{f:[o=>{const m=MAR.m;o.am=m.h*m.ser>m.H?m.d:m.D;const longe=FB().porte<2;o.bd=longe?95:115;o.ba=barcoDe(o,o.am+.1,o.bd,o.am+1.2,.4);o.ba.luz.push({p:[0,3.2,0],f:14,c:[1,.8,.5]});o.alt=longe?5.2:FB().porte<4?9.5:12.5;FP.look.base=o.am-FP.st.yaw;FP.look.ty=0},
   o=>{const e=o.e.s,x={...o,b:[],c:[],t:0,q:0,e:{s:[e[1],e[2]*.35,e[2]*.45,e[3],e[4]]}};parte(x,'onda-excepcional-rogue',0);o.sub=x;if(FB().porte<2&&x.w){// no barco pequeno ela quebra ao largo: vê-se a crista cortar o céu, mas o que passa por baixo é o ombro dela
     const g=x.dir+PI/2;x.w.x+=Math.sin(g)*60;x.w.z+=Math.cos(g)*60;x.w.r0=52}diz('onda grande vindo',OFF.x+Math.sin(x.az)*60,OFF.z+Math.cos(x.az)*60)},null,null],
  p(o,dt,i,u){const x=o.sub;if(x){x.t+=dt;CENAS.C['onda-excepcional-rogue'].p(x,dt,i,u)}},alvo:o=>o.e.i>2&&!o.rad?naProa('Pedir ajuda pelo rádio'):null,usa(o){o.rad=1;SND.radio(.7);depois(4,()=>SND.radio(.5));const h=rumo(o.ba.x,o.ba.z)+PI;o.ba.g=h;o.ba.vx=Math.sin(h)*2.4;o.ba.vz=Math.cos(h)*2.4}});
 // a expedição inteira: boletim, primeira faixa, parede, olho e a volta do vento. Quem decide o que se vê é a missão (boletim.js), por o.miss
 cena('cena-furacao',{p(o,dt,i,u){const M=MISSAO;if(M)M.passo(o,dt,i,u);const v=WIND.sp;if(v>15)borrifo(dt,clamp((v-14)/16,0,1)*(G.remoto?1:.8));if(G.remoto)lente(dt,i==2?1:i==3?(TEMPORAL.agora.fase=='olho'?.1:.7):.5)},alvo:o=>MISSAO&&MISSAO.alvo?MISSAO.alvo(o):null,usa(o){MISSAO&&MISSAO.usa(o)},fim(o){MISSAO&&MISSAO.fim(o)}});
 // a caixa fica na proa: um lugar fácil de olhar para o que se faz no próprio barco
 function naProa(t='Tocar a buzina'){const y=FP.st.yaw,v=BORDO.ali,z=v?v[0]:B3[S.boat].zf*.62;return{x:OFF.x+Math.sin(y)*z,z:OFF.z+Math.cos(y)*z,y:(v?v[1]:B3[S.boat].s1)+FP.st.y+.1,t}}
 // vento forte arranca a crista e leva rente à água
 function borrifo(dt,k){if(NEVOA.lista.length>380)return;for(let q=dt*60*k;q>0;q--)if(Math.random()<q){const a=rnd(6.283),r=rnd(6,58),x=OFF.x+Math.sin(a)*r-WIND.x*.5,z=OFF.z+Math.cos(a)*r-WIND.z*.5,w=FP.agua(x-OFF.x,z-OFF.z);if(w.y<MAR.total()*.12&&Math.random()<.7)continue;NEVOA.sopra(x,w.y+.25,z,{vx:WIND.x*.75,vz:WIND.z*.75,vy:rnd(.1,.9),r:rnd(.5,1.3),dr:1.5,d:rnd(.7,1.6),a:.5*k+.1,ar:.7});if(Math.random()<.35)SIN.espuma(x,z,rnd(.6,2),rnd(3,6),.7*k,{along:.12,giro:PI/2-Math.atan2(WIND.x,WIND.z),vx:WIND.x*.1,vz:WIND.z*.1,c:.05})}SND.laco('fole',k*.8)}
 // água na lente da câmera do veículo
 function lente(dt,k){if(S.agua!==0&&Math.random()<dt*1.6*k)FP.molha(3+Math.random()*9*k|0,.8)}
 // boias de medição do contrato: ficam em volta e vão embora com a corrente
 function boias(o){o.bo=[];for(let k=C.n;k<3;k++)for(let q=0;q<30;q++){const a=olhar()+rd(-1,1)+k*.9,d=!FB().remo?rd(16,24):rd(18,34),x=Math.sin(a)*d,z=Math.cos(a)*d;if(!agua(x,z,1.5))continue;o.bo.push(coisa(o,'boiaP',x+OFF.x,z+OFF.z,{e:.5,vx:0,vz:0,luz:[{p:[0,1.5,0],f:10,c:[1,.86,.4],pisca:1.3}]}));break}}
 function boiaPerto(o){const b=(o.bo||[]).filter(b=>b.vai!=2).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0];return b&&dist(b.x,b.z)<(!FB().remo?27:6.5)?{x:b.x,z:b.z,y:1.1,t:'Recolher a boia',b}:null}
 function pegaBoia(o){const a=boiaPerto(o);if(!a)return;a.b.vai=2;SND.agua(1);SND.grab();if(C&&C.t=='boias')C.n++}
 }
 let MISSAO=null;

 // ---------- Dentro do olho ----------
 // Vale em qualquer travessia (missão, tempestade livre, cena ou furacão do mundo). s vai de -1 (parede que passou) a 1 (a que vem): sai do lugar da pessoa dentro do olho, não de um relógio: vale passando fora do meio e também para quem abre o jogo já lá dentro.
 // Primeiro o rugido se afasta e tudo cala; o céu abre, o mar continua grande e bate de frente, e as aves cansadas descem. Depois o rugido nasce do outro lado, sobe, e as aves vão embora antes do vento. Ajuste do jogo
 let vivo=null;const suave=t=>t*t*(3-2*t);
 // onde uma ave cansada pousa: no veículo sem gente, em cima dele; no barco da pessoa, no bico da proa e na borda
 const pouso=()=>{if(G.remoto)return[[0,1.12,2.4],[-.2,.52,1.35],[.17,.52,.95],[.24,1.64,.28],[-.16,.5,-1.7]];const b=B3[S.boat];return[[.95,0],[.68,1],[.6,-1],[.4,1],[.34,-1]].map(([k,l])=>{const z=b.zm+(b.zf-b.zm)*k;return[l*hbf(b,z)*.97,shf(b,z)+.03,z]})};
 function acabaOlho(){if(!vivo)return;const v=vivo;vivo=null;SND.cala=0;CENAS.fora.k=0;if(v.av)K().solta(v.av)}
 function vive(dt){const q=TEMPORAL.agora,t=q.quem,u=t&&q.dist/t.rm;if(!t||t.vm*q.dist==0||u>1.15||TEMPORAL.POR[t.b].k!='ciclone'){acabaOlho();return}
  if(vivo&&vivo.t!=t)acabaOlho();if(!vivo){if(u>.98||q.lat>.5)return;vivo={t,seg:q.seg,p:[],n:0,r:4,b:0,g:0}}
  const v=vivo,{ouve,agua,vol,aves}=K(),fora=CENAS.fora,s=v.s=clamp(q.ao/Math.sqrt(1-Math.min(.6,q.lat*q.lat)),-1.2,1.2),X=Math.sin(v.seg),Z=Math.cos(v.seg),lado=d=>[OFF.x+X*d,OFF.z+Z*d];
  SND.cala=.8*sv(-.66,-.34,s)*(1-sv(.06,.36,s));
  // a parede que vai e a que vem, cada uma do seu lado
  const a=1-sv(-.85,-.22,s),b=sv(.12,.92,s);if(a>.02)SND.laco('ronco:vai',a*.55,...lado(-26));if(b>.02){SND.laco('ronco:vem',b*.95,...lado(26));SND.laco('fole:vem',b*b*.7,...lado(26));if(!v.dito&&b>.12){v.dito=1;typeof LEGENDA!='undefined'&&LEGENDA.diz('rugido crescendo',...lado(60))}}
  if((v.r-=dt)<0){v.r=rnd(7,15);if(s>.02&&s<.85)CLIMA.raios.push({km:rnd(4,7)*(1.25-s),a:v.seg+rnd(-.5,.5),x:Math.random()})}
  // mar de dois lados: a ondulação da parede que vem cruza a que já estava aqui
  fora.h=clamp(q.h*.42,1.5,3.6);fora.t=10.5;fora.d=v.seg+1.3;fora.h2=0;fora.k=sv(-.75,-.25,s)*(1-sv(.7,1,s));
  if(Math.random()<dt*2.6*fora.k){const g=rnd(6.283),r=rnd(8,40),x=OFF.x+Math.sin(g)*r,z=OFF.z+Math.cos(g)*r,w=FP.agua(x-OFF.x,z-OFF.z);if(w.y>MAR.total()*.24){SIN.espuma(x,z,rnd(1,2.2),rnd(2,4),.9,{c:.3});for(let i=0;i<3;i++)NEVOA.sopra(x+rnd(-.5,.5),w.y+.3,z+rnd(-.5,.5),{vy:rnd(3,6.5),g:6,r:rnd(.4,.9),dr:.9,d:rnd(.9,1.5),a:.85,ar:.15});if(r<24)ouve(x,z,d=>SND.tapa(vol(d,12)*.7))}}
  // aves: dão voltas baixas e lentas; umas pousam no veículo e na água, e ficam
  if(!v.av&&s>-.55&&s<.4){v.av=aves(v,11,OFF.x+X*6,OFF.z+Z*6,{r:15,alt:7,asa:.62,cor:'#eef0ea',ponta:'#2b3238'});for(const l of v.av.l)l.w*=.55}
  if(v.av){v.av.x=OFF.x+X*6;v.av.z=OFF.z+Z*6;v.av.alt=6+Math.max(0,FP.agua(X*6,Z*6).y);if(s>.52){K().solta(v.av);v.av=0}}
  if(s>-.45&&s<.3&&(v.b-=dt)<0&&v.n<12){v.b=rnd(1.2,3);const i=v.n++,c=i%2?null:pouso()[i/2]||null,g=rnd(6.283),r=rnd(6,19),w=c?null:[Math.sin(g)*r,Math.cos(g)*r],de=rnd(6.283);if(c||agua(w[0],w[1],1))v.p.push({c,w,de,t:0,T:rnd(4.5,7),e:'vem',q:rnd(9)})}
  for(const p of v.p){p.t+=dt;if(p.e=='vem'&&p.t>p.T)p.e='fica';if(p.e=='fica'&&s>.46+p.q*.022){p.e='vai';p.t=0;const o=ave(p);ouve(OFF.x+o[0],OFF.z+o[2],d=>SND.ave(vol(d,24)))}}if(v.p.some(p=>p.e=='vai'&&p.t>9))v.p=v.p.filter(p=>p.e!='vai'||p.t<9)}
 // onde a ave está, a partir do barco: no lugar dela, chegando de longe ou indo embora a favor do que resta de calma
 function ave(p){const a=p.c?FP.casco(p.c):[p.w[0],FP.agua(p.w[0],p.w[1]).y+.02,p.w[1]];if(p.e=='fica')return a;const S=Math.sin(p.de),C=Math.cos(p.de);if(p.e=='vem'){const k=1-suave(Math.min(1,p.t/p.T));return[a[0]+S*46*k,a[1]+9*Math.sqrt(k)*k+1.2*Math.sin(k*3.14),a[2]+C*46*k]}const k=p.t*p.t*.5+p.t*.8;return[a[0]+S*k*1.5,a[1]+k*.55,a[2]+C*k*1.5]}
 // para o desenho (CENARIO.aves junta à lista de aves do lugar). agua: pousada na água, e o casco pode estar na frente dela
 const pousadas=()=>vivo?vivo.p.map(p=>{const o=ave(p),q=p.e=='fica';return{x:o[0],y:o[1],z:o[2],f:p.e=='vem'&&p.t>p.T*.55?.25:Math.sin(p.t*(p.e=='vai'?15:10)),fe:false,agua:q&&!p.c,ps:q?Math.sin(p.t*.23+p.q)>0?1:-1:0,asa:.6,cor:'#eef0ea',ponta:'#2b3238'}}):[];

 // ---------- O sol durante o encontro ----------
 // Um encontro dura uns 200 s, e nesse tempo o céu andava 14 horas: a tempestade começava de manhã e acabava de madrugada. Agora, enquanto ele corre (e dentro do olho), o sol e a lua andam a SOL do passo.
 // Só eles, e a maré que sai dos dois. O relógio do mundo (CLIMA.agora) segue igual: gelo, peixe guardado, covo, contratos, tempestades e a agenda contam por ele. Muda em 5 s, sem salto. As sessões já têm G.lento. Ajuste do jogo
 const SOL=.2;let ks=1;
 function sol(dt){const x=!G.prova&&G.st!='menu'&&FP.ok&&(vivo||CENAS.ativas.some(o=>o.e&&POR[o.e.d.id]))?SOL:1,p=dt*.16;return ks=x<ks?Math.max(x,ks-p):Math.min(x,ks+p)}

 // ---------- Agenda ----------
 // s: segundos jogados. l: quanto falta para o próximo local; f: folga depois de uma emergência; a: desde a última onda anômala direta; m: desde o último contrato de mar severo; p: já teve a primeira mudança de tempo
 const novo=()=>({l:Math.round(150+Math.random()*210),f:0,a:14400,m:3600,p:0,u:'',n:{}});let A=novo(),montou=false,acc=0,forte=0,mor=null;
 function le(s){const o=s&&typeof s=='object'?s:{};A={...novo(),n:{}};for(const k of['l','f','a','m','p'])if(isFinite(o[k]))A[k]=+o[k];if(typeof o.u=='string')A.u=o.u;if(o.n&&typeof o.n=='object')for(const k in o.n)if(POR[k])A.n[k]=o.n[k]|0}
 const salva=()=>({l:Math.round(A.l),f:Math.round(A.f),a:Math.round(Math.min(A.a,99999)),m:Math.round(Math.min(A.m,99999)),p:A.p,u:A.u,n:A.n});
 const pode=(id,c)=>{const e=POR[id];return!!e&&e.onde.includes(c.env)&&!!e.quando(c)};
 function chama(id,q={}){const e=POR[id];if(!e||!FP.ok)return null;if(!montou){montou=true;monta()}const o=CENAS.encontro(e,q);if(!o)return null;A.u=id;A.n[id]=(A.n[id]||0)+1;if(id=='onda-anomala'||id=='cena-onda')A.a=0;if(e.tam=='g'||id=='trovoada-noturna')A.f=600+(typeof RITMO=='undefined'?e.s.reduce((a,b)=>a+b):0);   // com o ritmo ligado, a folga só anda depois que ele acaba
 return o}
 // exposição por vontade própria: contrato de mar severo ou ter ficado em mar aberto acima de 3 m
 const exposto=c=>!!(C&&SEVERO.includes(C.t))||c.mar>3;
 function passo(dt){if(G.st=='menu'||!FP.ok){acabaOlho();return}if(CENAS.kit)vive(dt);if((acc+=dt)<.5)return;const h=acc;acc=0;const c=CENAS.contexto(),D=CENAS.diretor;if(!D)return;contrato(h,c);
  // o que a tempestade do mundo deixa: ondulação por mais de meio dia, onde ela passou. O vento também cai dentro do olho, mas lá ela ainda não acabou
  const olho=vivo||TEMPORAL.agora.fase=='olho';
  const t=TEMPORAL.agora;if(t.k>.35&&t.V>15&&!G.prova){forte=Math.max(forte,Math.hypot(t.h,MAR.m.H));mor={e:S.env,d:t.d}}else if(forte&&t.V<9&&!olho){S.res={e:mor.e,a:ja()+rd(20,34),h:+clamp(forte*.55,1.6,3.4).toFixed(2),d:+mor.d.toFixed(2)};forte=0}
  if(S.res&&ja()>S.res.a)S.res=null;
  if(c.ocupado||olho)return;if(c.folga!==false){A.f=Math.max(0,A.f-h);A.l-=h*(c.vezes||1)}A.a+=h;A.m+=h;c.anom=A.a>14400&&exposto(c);
  const livre=!D.ativos.some(e=>e.d.tam!='p')&&!CENAS.visita&&!c.briga&&(!c.cabe||c.cabe('p'));if(!livre)return;
  if(C&&C.e==S.env&&C.enc&&!C.foi&&(C.esp-=h)<0&&pode(C.enc,c)){C.foi=1;chama(C.enc);return}
  if(S.res&&S.res.e==S.env&&!S.res.v&&pode('ressaca',c)){S.res.v=1;chama('ressaca');return}
  if(S.marca&&S.marca.e==S.env&&ja()-S.marca.h>14&&A.f<=0&&pode('busca-da-carga',c)){chama('busca-da-carga');return}
  if(A.f<=0&&t.fase=='faixa'&&t.k>.3&&t.quem&&A.v!=t.quem.i&&FURA.includes(S.env)){A.v=t.quem.i;chama('banda-externa',{sem:1});return}
  if(A.f<=0&&c.anom&&FRIO.includes(S.env)&&c.prof>60&&Math.random()<h/900){chama('onda-anomala');return}
  if(A.l>0||A.f>0||c.cabe&&!c.cabe('g'))return;
  // a primeira passa ao longe, para se ver de fora. As outras podem pegar o barco
  const l=LISTA.filter(e=>e.tipo=='l'&&e.id!=A.u&&pode(e.id,c));if(!l.length){A.l=rd(40,90);return}const e=A.p?l.sort((a,b)=>(A.n[a.id]||0)-(A.n[b.id]||0)||sorte()-.5)[sorte()<.6?0:Math.floor(sorte()*l.length)]:pick(l.filter(e=>e.id=='rajada-na-baia'||e.id=='cortina-de-chuva').concat(l).slice(0,2));
  const o=chama(e.id,{longe:!A.p||sorte()<.3});A.l=o?rd(900,1500)*(S.modo?1:1.6):60;if(o)A.p=1}

 // ---------- Contratos ----------
 // C: {t tipo, e região, enc encontro, ate (hora do clima), paga, n feito, m meta, foi, esp}. Ficam em S.contr
 // economia.js: longe de casa o apoio acompanha o que se ganha por lá. Sem ele (nos testes do node), o valor de sempre
 const vale=(v,e)=>typeof ECON=='undefined'?v:ECON.apoio(v,e),ganhou=v=>{typeof ECON=='undefined'?S.coins+=v:ECON.recebe(S,v,'x');return v};
 const SEVERO=['mar'],C0=()=>S.contr||null;let C=null;
 const pega=()=>{C=C0()};
 function oferta(){const h=ja();if(S.ofe&&h<S.ofe.a&&Array.isArray(S.ofe.l))return S.ofe.l=S.ofe.l.filter(c=>c.ate-h>10);/* com menos de 10 h não dá tempo: sai da lista, e a lista nova vem na hora de sempre */const V=ENVS.map((e,i)=>i).filter(i=>VIDA.pode(i)),l=[],de=(t,q)=>l.push({t,ate:h+rd(40,64),n:0,...q,paga:vale(q.paga,q.e)}),mar=V.filter(i=>i>3);
  {const i=pick(V.filter(i=>LISTA.some(e=>e.tipo=='l'&&e.onde.includes(i)))),e=pick(LISTA.filter(e=>e.tipo=='l'&&e.onde.includes(i)));de('registro',{e:i,enc:e.id,paga:140+VIDA.ORDEM.indexOf(i)*22,m:5})}
  {const p=[0,1,2,3].filter(i=>S.lv>=SPOTS[i].lv),q=p.filter(i=>S.env||i!=S.spot),i=pick(q.length?q:p);de('entrega',{e:0,sp:i,m:3+(FB().porte>1?2:0),paga:90+FB().porte*70+S.lv*6})}
  // na baía a volta é para o Rocio, vindo de qualquer outro lugar dela
  if(S.env||S.lv>=SPOTS[1].lv)de('volta',{e:S.env,paga:80+FB().porte*50});
  const f=V.filter(i=>FURA.includes(i));if(f.length)de('boias',{e:pick(f),enc:'banda-externa',paga:420,m:3});
  const m=mar.filter(i=>FRIO.includes(i)||i==5||i==7);if(m.length&&FB().porte>=2&&A.m>=3600){const i=pick(m),e=FRIO.includes(i)&&sorte()<.4?'onda-anomala':'carga-a-deriva';de('mar',{e:i,enc:e,paga:520+FB().porte*60,m:5})}
  S.ofe={a:h+72,l};return l}
 const NOME={registro:'Registrar o tempo',entrega:'Entrega antes do mau tempo',volta:'Voltar antes da tempestade',boias:'Recolher as boias de medição',mar:'Mar severo: registrar de dentro'};
 function texto(c){const o=ENVS[c.e].n,e=c.enc&&POR[c.enc],onde=noLugar(o),De=onde[0].toUpperCase()+onde.slice(1);return c.t=='registro'?De+': '+e.n.toLowerCase()+'. Paga por fase vista, mesmo que falte uma parte.':c.t=='entrega'?'Pegue '+c.m+' peixes e chegue '+noLugar(SPOTS[c.sp].n).replace(/^na /,'à ').replace(/^no /,'ao ').replace(/^em /,'a ')+' em até dois dias, antes da frente fria.':c.t=='volta'?(c.e?'Pesque '+onde+' com a frente a caminho e saia de lá antes que ela chegue.':'Pesque longe do Rocio com a frente a caminho e volte para lá antes que ela chegue.')+' Pagam por voltar inteiro e cedo.':c.t=='boias'?'Três boias '+onde+', antes da faixa de chuva do furacão. Paga por boia.':De+': '+e.n.toLowerCase()+'. Mar de verdade, só para quem escolhe. Paga por fase vista.'}
 function aceita(c){S.contr={...c,foi:0,esp:rd(50,100),q:0};pega();S.ofe.l=S.ofe.l.filter(x=>x!=c);if(c.t=='entrega'||c.t=='volta')TEMPORAL.nasce('frente-sul',{em:TEMPORAL.POR['frente-sul'].em.includes(c.e)?c.e:0,d:rd(-60,60),falta:c.t=='entrega'?44:30,id:'contr'});return C}
 function larga(){if(C&&C.t=='mar')A.m=0;S.contr=null;C=null}
 // quem viu uma fase inteira recebe por ela. perdas: linha partida ou barco alagado tiram o prêmio do equipamento
 function paga(k,q){if(!C||!(k>0))return;const inteiro=!C.q,v=Math.round(C.paga*Math.min(1,k)*(inteiro?1.2:1)*(q||1));ganhou(v);VIDA.ganha(Math.round(8*k));SND.coin();toast('Contrato '+(k>=1?'cumprido':'entregue em parte')+': '+fmt(v)+' moedas'+(inteiro?', com o prêmio do equipamento inteiro':'')+'.','hot');larga();save();hud()}
 function perdeu(){if(C)C.q=1}
 function registra(k){if(C&&k=='marca'&&C.t=='mar')C.n+=.5}
 function contrato(h,c){if(C0()!=C)pega();if(!C)return;if((G.bail||0)>.9)C.q=1;
  if(C.t=='entrega'&&G.st!='trip')chegou(S.env);if(!C)return;
  if((C.t=='registro'||C.t=='mar')&&C.foi){const o=CENAS.ativas.find(o=>o.id==C.enc);if(o){C.v=Math.max(C.v||0,o.i+o.u);o.ct=1}else if(C.v!==undefined){paga(Math.min(1,(C.v+.02)/4+Math.max(0,C.n)*.2));return}}
  if(C.t=='boias'&&C.foi&&!CENAS.ativas.some(o=>o.id==C.enc)){if(C.n)paga(C.n/3);else if(ja()<C.ate){C.foi=0;C.esp=60}else larga();return}
  if(C.t=='volta'){const t=TEMPORAL.campo(C.e,ja());if(!C.e&&!S.env&&!S.spot&&C.pe>=2){paga(1);return}if(S.env==C.e&&(C.e||S.spot)&&t.k>.35&&t.fase=='em cima'){toast('A frente chegou antes da volta. O contrato acabou.');larga();return}}
  if(ja()>C.ate&&!CENAS.ativas.some(o=>o.ct)){toast('O prazo do contrato passou.');larga()}}
 // chamados pelo jogo: um peixe a mais no barco; chegada num lugar (de: de onde veio)
 function peixe(){if(!C)return;if(C.t=='entrega')C.n++;if(C.t=='volta'&&S.env==C.e&&(C.e||S.spot))C.pe=(C.pe||0)+1}
 function chegou(de){if(C0()!=C)pega();if(!C)return;if(C.t=='entrega'&&S.env==0&&S.spot==C.sp&&C.n>=C.m)paga(1);
  // porto fechado pela ressaca: a entrega vale em qualquer outro, e paga mais
  else if(C.t=='entrega'&&S.env==0&&C.n>=C.m&&S.res&&S.res.e==0&&C.sp==3)paga(1,1.4);
  if(C&&C.t=='volta'&&de==C.e&&S.env!=C.e){const falta=C.ate-ja();if((C.pe||0)>=2)paga(1);else if(falta>0)toast('Ainda faltam peixes para esse contrato.')}}
 return{LISTA,OS14,POR,passo,sol,pousadas,get olho(){return vivo&&{s:vivo.s,aves:vivo.p.length,seg:vivo.seg}},chama,pode,le,salva,get A(){return A},oferta,texto,NOME,aceita,larga,perdeu,registra,peixe,chegou,get C(){return C0()!=C&&pega(),C},semente(s){r0=s===null||s===undefined?null:s|0},rd,missao(m){MISSAO=m},prepara(){if(!montou&&FP.ok){montou=true;monta()}},get anomala(){return A.a>14400}}})();
if(typeof module!='undefined')module.exports=ENCONTROS;
