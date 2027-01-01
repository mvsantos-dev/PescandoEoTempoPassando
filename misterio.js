// Mistério com explicação (MISTERIO): as cenas de docs/exploracao-e-misterio.md que o jogo ainda não tinha, e a cena pronta de 3 minutos.
// Todas nascem de uma leitura incompleta e têm causa que a pessoa pode achar: chegar perto, esperar, ouvir, medir de novo. Nada sobrenatural, nenhum aviso, nenhum susto solto.
// Não entram na conta dos 48. Nunca começam por cima de outra coisa grande, com peixe na linha nem depois de uma emergência.
//
// As doze do documento e onde cada uma está:
//  1 farol que pisca errado    luz-entre-ondas (aqui): a luz tem ritmo certo; a crista na frente é que a tapa
//  2 casco no nevoeiro         encontros.js nevoeiro-com-trafego e cenas.js neblina-maritima. A neblina agora apaga o casco antes da luz (primeira.js, leve.js, coisas.js)
//  3 segunda onda              cenas.js navio-mercante-e-esteira: a esteira anda na água e chega depois que o navio passou
//  4 sombra sob a popa         sombra-sob-a-popa (aqui): eco grande no sonar, sopro fora da vista, a baleia adiante
//  5 jardim de metal           relevo.js e sonar.js: o fundo sobe e cai; na outra passada a forma está igual e o cardume não
//  6 mar que acende            cenas.js plancton-bioluminescente, mais segunda-esteira (aqui): outra luz cruza a do barco
//  7 silêncio da máquina       silencio-da-maquina (aqui): depois de desligar, há outro motor, com outro ritmo
//  8 água sem referência       neblina e a tela Rastro do sonar, que guarda por onde o barco andou
//  9 mergulho do instrumento   as três faixas do sonar e os bancos de relevo.js: o fundo some da faixa, e a pessoa abre ou segue sem ele
// 10 luzes na penumbra         câmera de fundo (achados.js): apagada, pontos que se mexem; acesa, de quem eles são
// 11 visitante da madrugada    visitante-da-madrugada (aqui): o peixe miúdo muda de lado antes do ataque
// 12 volta ao mesmo ponto      achados.js: a boia da pessoa fica, a estrutura fica, o cardume não
//   passo(dt) agenda   chama(id) começa agora   ?misterio=id no endereço. Intervalos e distâncias: ajuste do jogo
const MISTERIO=(()=>{
 const PI=Math.PI,sv=CLIMA.sv,mi=(a,b,t)=>a+(b-a)*t,K=()=>CENAS.kit,ABERTO=[4,5,6,7,8,9,10,11,12,13,14,15,16,17],noite=c=>c.hora>19.3||c.hora<5,calmo=c=>c.vento<9&&c.chuva<.3;
 const GOLFO=['sotalia-guianensis','tursiops-truncatus','stenella-frontalis','stenella-longirostris','delphinus-delphis'],BALEIA=['megaptera-novaeangliae','balaenoptera-edeni','balaenoptera-acutorostrata','balaenoptera-bonaerensis','eubalaena-australis','balaenoptera-borealis','physeter-macrocephalus','balaena-mysticetus','eubalaena-glacialis','globicephala-melas'];
 // cena que se lê no eco só se oferece a quem tem como ver: olha(n) pede o nível do sonar
 const olha=n=>typeof SONAR=='undefined'||SONAR.nivel>=n;
 const LISTA=[
  {id:'luz-entre-ondas',n:'Luz entre as ondas',tam:'m',s:[20,40,60,40,20],onde:ABERTO,quando:c=>noite(c)&&c.mar>.8&&c.mar<3.4&&c.neblina<.4,pesca:{k:1}},
  {id:'sombra-sob-a-popa',n:'Sombra sob a popa',tam:'m',s:[10,22,16,38,14],onde:ABERTO,quando:c=>olha(1)&&calmo(c)&&c.mar<2.2&&c.prof>18&&BALEIA.some(id=>CENAS.vive(id,c)),pesca:{k:[1,.8,.5,.8,1]}},
  {id:'segunda-esteira',n:'Segunda esteira',tam:'m',s:[24,9,9,24,20],onde:[0,...ABERTO],quando:c=>noite(c)&&calmo(c)&&c.mar<1.5&&c.neblina<.4&&c.lua<.7,pesca:{k:1}},
  {id:'silencio-da-maquina',n:'Silêncio da máquina',tam:'m',s:[6,30,44,34,20],onde:[0,...ABERTO],quando:c=>c.vento<10&&c.chuva<.4&&calou>2.5&&rodou>45,pesca:{k:1}},
  {id:'visitante-da-madrugada',n:'Visitante da madrugada',tam:'m',s:[26,24,9,14,16],onde:[0,...ABERTO],quando:c=>olha(1)&&(c.hora<5.2||c.hora>22.5)&&calmo(c)&&c.mar<1.8&&c.neblina<.5,pesca:{k:[1.2,1.3,.4,.5,1]}}];
 const POR={};for(const e of LISTA)POR[e.id]=e;
 let montou=false,acc=0,rodou=0,calou=0,apaga=0;
 // a mesma porta que os encontros usam para a pessoa agir na proa
 const proa=(t,d=1.6)=>{const y=FP.st.yaw,b=B3[S.boat],v=FB().vira,z=v?b.eye[2]-1.25:Math.min(b.zf*.62,b.eye[2]+d);return{x:OFF.x+Math.sin(y)*z,z:OFF.z+Math.cos(y)*z,y:(v?b.s0:b.s1)+FP.st.y+.1,t}};

 function monta(){const{cena,frente,coisa,ouve,depois,treme,rampa,vol,gotas,dist,rumo,olhar,agua,pelo,chama,bicho,ferve}=K();
  // boia de rede com uma luz baixa, que pisca sempre igual. A linha dos olhos até ela é que as cristas cortam, e a ondulação não tem o ritmo da lâmpada
  cena('luz-entre-ondas',{f:[o=>{if(!frente(o,150,250,.6,3))return;o.k=coisa(o,'bolinha',o.x,o.z,{e:3,mole:1,vx:0,vz:0,vg:.01,longe:1200,luz:[{p:[0,.36,0],f:44,c:[1,.86,.52],pisca:1.55}]})}],
   p(o){const c=o.k;if(!c)return;const l=c.luz[0],X=c.x-OFF.x,Z=c.z-OFF.z,e=B3[S.boat].eye[1]+FP.st.y,y=FP.agua(X,Z).y+l.p[1];let v=1;for(let i=1;i<18&&v;i++){const u=i/18,h=FP.agua(X*u,Z*u).y;if(h>mi(e,y,u)-.04)v=0}l.k=(l.k===undefined?1:l.k)+(v-(l.k===undefined?1:l.k))*.12;if(dist(c.x,c.z)<34&&Math.random()<.0012)ouve(c.x,c.z,d=>SND.sino(vol(d,26)*.7))}});
  // vem fundo pela frente, passa embaixo do barco sem tocar em nada e respira atrás de quem olha. Só depois aparece adiante
  cena('sombra-sob-a-popa',{ini(o){const c=CENAS.contexto(),l=BALEIA.filter(id=>CENAS.vive(id,c));o.sp=l.length?pick(l):null;if(o.sp)chama(o,o.sp);else o.nao=1},f:[o=>{o.dist=0;const a=olhar()+rnd(-.5,.5);o.h=a+PI;const l=S.bl?46:1.5,p=pelo(o,a,58);if(!agua(p[0]-OFF.x,p[1]-OFF.z,3)){o.nao=1;return}o.x=p[0]+Math.cos(o.h)*l;o.z=p[1]-Math.sin(o.h)*l;o.a=bicho(o,o.sp,{x:o.x,z:o.z,rumo:o.h,fundo:E.m<40?9:E.m<80?16:30});if(!o.a){o.nao=1;return}o.a.nada(o.h,2.7,E.m<40?9:E.m<80?16:30)},null,
    o=>{const a=o.a;if(!a||a.fim)return;a.respira({rumo:o.h+rnd(-.15,.15)})},
    o=>{const a=o.a;if(!a||a.fim)return;const s=Math.sin(rumo(a.E[0],a.E[2])-olhar())>0?1:-1,k=S.bl?1.7:1,vai=(g,d)=>{if(a.fim)return;const p=pelo(o,olhar()+s*g,d*k),h=Math.atan2(p[0]-a.E[0],p[1]-a.E[2]);a.nada(h,5.5,6);return h};vai(1.7,34);depois(8,()=>vai(.8,40));depois(15,()=>{const h=vai(.15,46);if(h!==undefined)a.respira({rumo:h,cauda:1})})}],
   p(o,dt,i){const a=o.a;if(!a||a.fim)return;const d=dist(a.E[0],a.E[2]);if(i<2&&d<9&&!o.sob){o.sob=1;treme('S')}
    // água alisada de cima, para quem estiver olhando para o lado certo
    if(i<3&&Math.random()<dt*.5&&d<40)SIN.espuma(a.E[0]+rnd(-2,2),a.E[2]+rnd(-2,2),rnd(.8,1.6),rnd(3,5),.18,{c:.2})}});
  // a água acende em quem mexe nela. A esteira do barco é uma; outra linha de luz corre sozinha e cruza a proa
  cena('segunda-esteira',{ini(o){const c=CENAS.contexto(),l=GOLFO.filter(id=>CENAS.vive(id,c));if(l.length)chama(o,o.sp=pick(l))},f:[o=>{},o=>{o.dist=0;if(!frente(o,10,17,.4,1.5))return;const s=rnd()<.5?1:-1;o.h=o.az+PI/2*s+rnd(-.3,.3);o.l=[];for(let i=0;i<3;i++){const u=-34-i*5,w=(i-1)*2.4;o.l.push({x:o.x+Math.sin(o.h)*u+Math.cos(o.h)*w,z:o.z+Math.cos(o.h)*u-Math.sin(o.h)*w,f:rnd(6),q:0})}o.cardume=null},null,
    // quem era: sobe para respirar já do outro lado
    o=>{if(!o.sp||!o.l)return;const c=o.l[0],b=o.a=bicho(o,o.sp,{x:c.x,z:c.z,rumo:o.h,fundo:1.4});if(b)b.respira({rumo:o.h})}],
   p(o,dt,i){const k=FP.EFE.bio=rampa(o,[.4,.75,1,.7,0]);for(const m of SIN.lista)if((m.k==SIN.ANEL||m.k==SIN.ESPUMA&&m.vx!==undefined)&&!m.l&&m.t<.25){m.l=1;SIN.poe(SIN.LUZ,m.x,m.z,{r:clamp(m.r,.22,.6),c:(m.c||.3)*.7,a:.75*k,d:Math.min(2.2,m.d*.6)})}
    if(!o.l||i<1||i>3)return;const v=3.8;for(const c of o.l){const h=o.h+Math.sin(o.t*1.1+c.f)*.28;c.x+=Math.sin(h)*v*dt;c.z+=Math.cos(h)*v*dt;if((c.q-=dt)<0){c.q=.08;if(dist(c.x,c.z)<60&&agua(c.x-OFF.x,c.z-OFF.z,.6))SIN.poe(SIN.LUZ,c.x+rnd(-.15,.15),c.z+rnd(-.15,.15),{r:rnd(.28,.52),a:(i>2?1-o.u:1)*k*rnd(.6,1),d:rnd(1.8,3.2),c:.12})}}
    const c=o.l[0];SND.laco('corre',vol(dist(c.x,c.z),8)*.4)},fim(){apaga=FP.EFE.bio}});
  // outro motor, longe, que já estava lá: um cilindro só, bem mais lento. Com o motor da pessoa ligado ele some
  cena('silencio-da-maquina',{f:[o=>{for(let i=0;i<60;i++){const a=olhar()+rnd(-1.2,1.2)*(1+i*.03),d=rnd(150,260),x=Math.sin(a)*d,z=Math.cos(a)*d;if(!agua(x,z,2.4))continue;const h=a+PI/2*(rnd()<.5?1:-1)+rnd(-.4,.4),v=1.25;if(![-60,-30,30,60].every(u=>agua(x+Math.sin(h)*u,z+Math.cos(h)*u,1.6)))continue;o.x=x+OFF.x;o.z=z+OFF.z;o.B=coisa(o,'barco',o.x-Math.sin(h)*70,o.z-Math.cos(h)*70,{g:h,vx:Math.sin(h)*v,vz:Math.cos(h)*v,vg:0,longe:900,luz:[{p:[0,3,0],f:26,c:[1,.85,.6]}],so:1});return}o.nao=1}],
   p(o,dt,i){const B=o.B;if(!B)return;const d=dist(B.x,B.z),meu=LEME.liga;if(meu>.3&&typeof AMBIENTE=='undefined')return;SND.laco('motor',vol(d,60)*.62*(1-.85*meu)*(i>3?1-o.u:1)*sv(0,1,i||o.u),B.x,B.z,{rpm:330,cil:1,red:2,pas:3,corte:420})},fim(o){if(o.B)o.B.vai=1}});
  // peixe miúdo trabalhando na superfície. Ele vira todo junto para um lado, vira para o outro, e só então vem o ataque
  cena('visitante-da-madrugada',{f:[o=>{if(!frente(o,12,19,.45,1.6,3))return;o.r=rnd(2.6,3.8);o.a=rnd(6.283);o.v=.35;o.cardume={x:o.x,z:o.z,p:1.8,r:o.r,q:.9};o.vira=6},null,o=>{o.at=o.a+PI+rnd(-.5,.5);o.sx=o.x+Math.sin(o.at)*17;o.sz=o.z+Math.cos(o.at)*17;o.n=0},o=>{o.cardume=null},null],
   p(o,dt,i,u){if(o.x===undefined)return;const c=o.cardume;if(i<2&&(o.vira-=dt)<0){o.vira=i?rnd(3,5):rnd(7,10);o.a+=PI*(rnd()<.5?1:-1)*rnd(.6,1);o.v=i?1.5:.9;for(let q=0;q<5;q++)depois(q*.08,()=>{const e=rnd(6.283);SIN.salto(o.x+Math.sin(e)*o.r*.8,o.z+Math.cos(e)*o.r*.8)})}o.v+=((i==1?.6:.3)-o.v)*Math.min(1,dt);
    if(i<3){const x=o.x+Math.sin(o.a)*o.v*dt,z=o.z+Math.cos(o.a)*o.v*dt;if(agua(x-OFF.x,z-OFF.z,1)&&dist(x,z)>8.5){o.x=x;o.z=z}else o.a+=PI*.7;if(c){c.x=o.x;c.z=o.z}}
    ferve(o.x,o.z,o.r*(i==1?.8:1),rampa(o,[.4,.75,1,0,0]),dt,.03);
    // o flanco do peixe devolve a luz da lanterna e da Lua
    if(i<3&&Math.random()<dt*(i?9:4)){const e=rnd(6.283),r=o.r*Math.sqrt(Math.random());SIN.poe(SIN.LUZ,o.x+Math.sin(e)*r,o.z+Math.cos(e)*r,{cinza:1,r:rnd(.1,.2),giro:o.a,a:.8,d:rnd(.35,.9),vx:Math.sin(o.a)*o.v*2,vz:Math.cos(o.a)*o.v*2})}
    if(i==2&&!o.foi){// a sombra vem reta e rápida: um risco na água e a pancada
     const d=8.5*o.ti;if(d<16){const x=o.sx-Math.sin(o.at)*d,z=o.sz-Math.cos(o.at)*d;if((o.n-=dt)<0){o.n=.06;SIN.poe(SIN.SOMBRA,x,z,{r:.55,along:.45,giro:PI/2-o.at,a:.6,d:.5});SIN.espuma(x,z,.22,.9,.5)}}
     else{o.foi=1;SIN.anel(o.x,o.z,2.2,2.4,1.2);SIN.espuma(o.x,o.z,1.3,3,.9);gotas(o.x,o.z,34,3.8);for(let q=0;q<9;q++){const e=rnd(6.283),r=rnd(.5,3.4);depois(rnd(.3),()=>SIN.salto(o.x+Math.sin(e)*r,o.z+Math.cos(e)*r))}ouve(o.x,o.z,d=>SND.tapa(.5*vol(d,16)))}}
    // o que sobra: escama brilhando e o silêncio
    if(i==3&&Math.random()<dt*2)SIN.poe(SIN.LUZ,o.x+rnd(-2,2),o.z+rnd(-2,2),{cinza:1,r:rnd(.08,.16),a:.7,d:rnd(1,2.4)})}});

  // ---------- A cena de 3 minutos ----------
  // o barco anda sozinho até alguém pegar o leme; a cabeça da pessoa fica livre o tempo todo. O casco é inventado e só existe aqui
  cena('cena-eco',{ini(o){o.resumo=()=>resumo(o);o.imagens=B=>imagens(o,B)},f:[o=>{const h=NAV.h,s=Math.sin(h),c=Math.cos(h);o.h=h;o.w=RELEVO.poe({id:'cena-eco',k:'casco',L:32,b:7.6,alt:7,h:h+.35,x:OFF.x+s*44,z:OFF.z+c*44,s:77});S.son.a=1;S.son.p=0;S.lampOff=0;NAV.modo(true);const p=(u,v)=>[o.w.x+Math.sin(o.w.h)*u+Math.cos(o.w.h)*v,o.w.z+Math.cos(o.w.h)*u-Math.sin(o.w.h)*v];
     // primeira passada ao comprido, volta larga e a segunda atravessada; depois o meio, onde ele para
     o.r=[p(-13,0),p(14,1),p(27,10),p(17,23),p(2,14),p(0,-13),p(-10,-19),p(-17,-8),p(-7,-1)];LEME.L.auto=()=>{if(o.para)return{g:0,l:0,s:NAV.vel>.35?1:0};const q=o.r[0];if(!q)return{g:0,l:0,s:NAV.vel>.35?1:0};const dx=q[0]-OFF.x,dz=q[1]-OFF.z,d=Math.hypot(dx,dz),e=K().dist?Math.atan2(dx,dz)-NAV.h:0,a=Math.atan2(Math.sin(e),Math.cos(e));if(d<(o.r.length>1?6:3))o.r.shift();return{g:Math.abs(a)>1.1?.7:1,l:clamp(a*1.5,-1,1),s:0}};o.c0=null},
    o=>{o.v1=[...SONAR.visto.keys()].length},
    // o vento abre a vista, e o peixe miúdo está longe de onde o eco ficou
    o=>{o.dist=0;const a=rumo(o.w.x,o.w.z)+PI*.62;const p=pelo(o,a,34);o.px=p[0];o.pz=p[1]},
    o=>{o.para=1;depois(5,()=>{if(LEME.L.auto){LEME.L.auto=null;if(NAV.remo)NAV.modo(false)}});if(typeof HIDRO=='undefined')o.som=1},null],
   p(o,dt,i,u){if(!o.w)return;const F=CLIMA.forca;F.R=[.85,.7,mi(.7,.18,u),.15,mi(.15,0,u)][i];F.F=[.6,.5,mi(.5,.06,u),.05,0][i];F.N=[.95,.9,mi(.9,.6,u),.5,.35][i];F.V=[6,7,8,5,3.5][i];const d=dist(o.w.x,o.w.z);
    // o cardume é do mundo e anda: a cada passada está em outro lugar
    o.cardume={x:o.w.x+Math.sin(o.t*.03+(i?2.2:.4))*9,z:o.w.z+Math.cos(o.t*.03+(i?2.2:.4))*9,p:RELEVO.chao(o.w.x,o.w.z)-(i?13:8),r:4.6,q:1};
    for(const v of SONAR.visto.values())if(v.s==o.w&&v.n>6&&!v.co){v.co=1;o.pass=(o.pass||0)+1;(o.ecos=o.ecos||[]).push(null);o.dm=d}
    // guarda a tela quando o barco já passou, com a forma inteira nela
    if(o.ecos&&o.ecos[o.pass-1]===null){o.dm=Math.min(o.dm,d);if(d>o.dm+6&&d>o.w.L*.45)o.ecos[o.pass-1]=SONAR.foto()}
    if(i==2&&o.px!==undefined)ferve(o.px,o.pz,3,.6*Math.sin(PI*u),dt,.08);
    // com o motor calado dá para ouvir a chapa que a corrente mexe lá embaixo
    if(i>2&&LEME.liga<.1&&(o.m=(o.m||2)-dt)<0){o.m=rnd(8,13);SND.metal(.1*Math.exp(-d/70)*(G.modal?0:1))}},
   alvo:o=>{if(!o.w||G.st!='idle')return null;if(o.e.i<3)return!o.marcou&&o.pass&&SONAR.visto.size?proa('Marcar o eco'):null;return dist(o.w.x,o.w.z)<o.w.L*.5+22&&NAV.vel<.9?proa('Descer a câmera'):null},
   usa(o){if(o.e.i<3){o.marcou=1;ACHADO.marca()}else{if(NAV.remo){LEME.L.auto=null;NAV.modo(false)}ACHADO.camera()}},
   fim(o){LEME.L.auto=null}})}
 const daCena=()=>S.ach.find(q=>q.id=='cena-eco');
 function resumo(o){const q=daCena(),l=[];l.push((o.pass||0)>1?'Nas duas passadas o eco duro estava no mesmo lugar. O que estava em cima dele, não: era cardume.':(o.pass||0)==1?'O sonar passou uma vez por cima de alguma coisa dura. Uma passada só mostra uma fatia.':'O sonar não passou por cima do eco desta vez.');
  l.push(q&&q.et==3?'A câmera mostrou parte de um casco de ferro. O resto ficou no escuro.':q?'Ficou uma marca e uma hipótese. Sem a câmera, é só isso que dá para dizer.':'Nada foi marcado: no mapa, aquele ponto continua vazio.');l.push('O casco e o lugar são inventados.');return l.join(' ')}
 function imagens(o,B){const q=daCena(),r=el('div');r.style.cssText='display:flex;flex-wrap:wrap;gap:12px;margin:8px 0';const poe=(c,n,w)=>{if(!c)return;const f=el('figure');f.style.cssText='margin:0;font-size:16px';const s=mk(c.width,c.height);s.getContext('2d').drawImage(c,0,0);s.style.cssText='width:'+w+'px;height:auto;display:block;box-shadow:0 0 0 2px var(--k);margin-bottom:5px';f.append(s,n);r.append(f)};(o.ecos||[]).slice(0,2).forEach((e,i)=>e&&poe(SONAR.abre(e),i?'segunda passada':'primeira passada',150));if(q&&q.f)poe(ACHADO.foto(q),'câmera, '+q.f.p+' m',200);if(r.children.length)B.append(r)}

 // ---------- Agenda ----------
 function prepara(){if(!montou&&FP.ok&&CENAS.diretor){montou=true;monta()}return montou}
 const pode=(id,c)=>{const e=POR[id];return!!e&&e.onde.includes(c.env)&&!!e.quando(c)};
 function chama(id){if(!prepara()||!POR[id])return null;const o=CENAS.encontro(POR[id],{});if(o&&S.mist){S.mist.u=id;S.mist.n[id]=(S.mist.n[id]||0)+1}return o}
 function passo(dt){if(G.st=='menu'||!FP.ok)return;
  // a luz da água some aos poucos, mesmo quando a cena acaba antes da hora
  if(!FP.EFE.bio)apaga=0;if(apaga>0&&!CENAS.ativas.some(o=>/bio|leitoso|esteira/.test(o.id))){apaga=Math.max(0,apaga-dt*.3);FP.EFE.bio=apaga}
  if((acc+=dt)<.5)return;const h=acc;acc=0;if(!prepara())return;
  // peixe na linha: a cena que ainda não se explicou vai embora em silêncio e fica para outra hora
  if(G.st=='fight')for(const o of CENAS.ativas)if(POR[o.id]&&o.i<3&&!o.nao){o.nao=1;if(S.mist&&S.mist.n){S.mist.n[o.id]=Math.max(0,(S.mist.n[o.id]||1)-1);S.mist.l=Math.round(rnd(240,420))}}
  const v=!FB().remo&&LEME.movel?NAV.vel:0;if(LEME.liga>.4&&v>.8){rodou=Math.min(400,rodou+h);calou=0}else if(!FB().remo&&LEME.liga<.1)calou+=h;if(calou>90)rodou=0;
  if(G.prova||G.remoto)return;let A=S.mist;if(!A||!isFinite(A.l)||!A.n||typeof A.n!='object')A=S.mist={l:Math.round(rnd(420,800)),u:'',n:{}};
  const c=CENAS.contexto();if(c.ocupado)return;A.l-=h;
  // só com a vara livre ou a isca parada na água, sem mordida nem briga, e com o mar sem outra história acontecendo
  if(A.l>0||c.briga||!['idle','sink'].includes(G.st)||PESCA.B||CENAS.visita||CENAS.ativas.length||ENCONTROS.A.f>0||TEMPORAL.agora.k>.35||!RITMO.livre('m'))return;
  const l=LISTA.filter(e=>e.id!=A.u&&pode(e.id,c)).sort((a,b)=>(A.n[a.id]||0)-(A.n[b.id]||0)||Math.random()-.5);if(!l.length){A.l=rnd(20,45);return}
  const o=chama(l[0].id);A.l=o&&!o.nao?Math.round(rnd(1100,1900)):60}
 // pelo endereço
 const q=new URLSearchParams(location.search).get('misterio');if(q){let n=0;const vai=()=>{if(!POR[q]){console.warn('Mistério: '+LISTA.map(e=>e.id).join(' '));return}if(G.st=='menu'||!FP.ok||!CENAS.diretor||n++<8){setTimeout(vai,400);return}if(q=='silencio-da-maquina')rodou=99;chama(q)};setTimeout(vai,900)}
 return{LISTA,POR,passo,chama,pode,prepara,get rodou(){return rodou},get calou(){return calou}}})();
