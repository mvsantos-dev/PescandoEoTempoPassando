// O que há no fundo (RELEVO): relevo dos lugares abertos, bancos, naufrágios, lajes e troncos, e os cardumes que moram em cima deles.
// Tudo aqui é inventado para o jogo: nenhum naufrágio nem posição é de verdade. A posição de cada um é fixa por lugar, sempre a mesma em todas as partidas.
// Sem tela; roda no node (testes/sonar.js). Quem desenha o eco é sonar.js; quem guarda o que a pessoa descobriu é achados.js.
//   fundo(X,Z)   metros de água do jogo num ponto do mundo, sem maré; null na baía (lá vale o mapa)      alto(X,Z)  quanto uma estrutura sobe do chão ali (m de verdade)
//   real(X,Z)    a mesma fundura em metros de verdade      duro(X,Z)  0 lama, 1 pedra ou ferro      nado(X,Z,y,f)  onde aparece, em metros de verdade, quem nada a y metros do jogo
//   lista        as estruturas do lugar de agora: {id,k,x,z,h,L,b,alt,pro}. k: casco, laje, toras, estacas. pro: sítio protegido, só olhar
//   cardumes(t)  os cardumes que ficam por ali na hora t do mundo      tona(t)  onde o peixe miúdo está comendo na superfície      isca(x,z,dp,cn)  junta o que a isca encontra (cenas.js)      atrai(sp,X,Z)  quanto a espécie gosta dali
// Tamanhos, fundura dos bancos e dureza: ajuste do jogo.
const RELEVO=(()=>{
 const lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},PI=Math.PI;
 const ac=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
 // metros do jogo e metros de verdade: a mesma conta de ESPECIES.real, sem parar no fundo do lugar
 const pf=E=>E.pf||({lago:9,rio:11})[E.id]||10,esc=E=>E.m>=250?.55:1,R_=(E,y)=>E.pf?E.m*Math.pow(Math.max(0,y/E.pf),1/esc(E)):y,J_=(E,m)=>E.pf?E.pf*Math.pow(Math.max(0,m/E.m),esc(E)):m;
 // [tipo, comprimento, largura, altura, protegido]. banco: fundura de verdade do alto onde ela fica, nos lugares fundos demais para um sonar de pesca. a: rumo a partir da chegada, em graus; d: metros
 const T={
  baia:[{k:'casco',L:13,b:3.8,alt:2,x:48,z:338,h:.6},{k:'estacas',L:18,b:5,alt:2.3,x:1704,z:606,h:1.9},{k:'casco',L:17,b:4.6,alt:2.2,x:4666,z:-430,h:2.5,pro:1}],
  lago:[{k:'toras',L:12,b:7,alt:2.8,a:35,d:110}],rio:[{k:'casco',L:12,b:4.6,alt:1.9,a:-25,d:120},{k:'toras',L:14,b:6,alt:2.6,a:60,d:210}],
  recife:[{k:'casco',L:26,b:6.4,alt:5.5,a:-50,d:170},{k:'laje',L:30,b:22,alt:6,a:70,d:240}],costa:[{k:'casco',L:32,b:7.4,alt:6.5,a:40,d:190},{k:'laje',L:34,b:20,alt:7,a:-70,d:280}],
  caribe:[{k:'casco',L:34,b:8,alt:7,a:-35,d:180},{k:'laje',L:24,b:24,alt:5,a:95,d:230}],indico:[{k:'casco',L:30,b:7,alt:6,a:55,d:200},{k:'laje',L:36,b:26,alt:8,a:-80,d:260}],
  pacifico:[{k:'casco',L:42,b:9,alt:8,a:-60,d:210,banco:62},{k:'laje',L:40,b:30,alt:10,a:40,d:330,banco:48}],australia:[{k:'casco',L:38,b:8.6,alt:7.5,a:30,d:220,banco:66},{k:'laje',L:36,b:28,alt:9,a:-95,d:300,banco:55}],
  medit:[{k:'casco',L:24,b:7.6,alt:3.4,a:-40,d:200,banco:58,pro:1},{k:'casco',L:36,b:8,alt:7,a:75,d:310,banco:72}],
  mar:[{k:'casco',L:44,b:9.6,alt:9,a:28,d:230,banco:78},{k:'laje',L:46,b:30,alt:12,a:-85,d:380,banco:90}],africa:[{k:'casco',L:40,b:9,alt:8,a:-30,d:240,banco:74}],
  japao:[{k:'casco',L:46,b:10,alt:9,a:50,d:240,banco:84},{k:'laje',L:40,b:26,alt:11,a:-60,d:350,banco:70}],norte:[{k:'casco',L:48,b:10.4,alt:10,a:-45,d:230,banco:88},{k:'casco',L:30,b:7,alt:6,a:100,d:340,banco:70}],
  artico:[{k:'casco',L:38,b:9,alt:8,a:35,d:250,banco:86}],antartida:[{k:'laje',L:60,b:44,alt:18,a:-40,d:280,banco:120}],abismo:[{k:'laje',L:80,b:60,alt:28,a:30,d:290,banco:240},{k:'casco',L:46,b:10,alt:9,a:38,d:370,banco:250}]};
 const DURO={baia:.3,mangue:.12,lago:.25,rio:.45,recife:.8,caribe:.75,indico:.7,pacifico:.62,australia:.6,medit:.5,costa:.42,africa:.4,mar:.3,japao:.45,norte:.5,artico:.35,antartida:.4,abismo:.2};
 const G_=new Map();let extra=null;                                // extra: estrutura posta por uma cena pronta (misterio.js)
 const ENV=()=>ENVS[S.env],naBaia=()=>S.env<2;
 const cen=(X,Z,id)=>{if(typeof CENARIO=='undefined')return null;const f=CENARIO.fundo(X,Z,id);return f===undefined?null:f};
 const limpo0=(E,i,X,Z)=>Math.max(2.5,pf(E)*(1+.13*Math.sin(X*.031+i)*Math.cos(Z*.026-1)+.06*Math.sin(X*.09+Z*.07)));
 // lista do lugar. Fora da baía, se o cenário de lá puser terra ou raso em cima, ela escorrega em volta da chegada até caber
 function de(i){let l=G_.get(i);if(l)return l;const E=ENVS[i];l=(i==0&&!(typeof MARGEM!='undefined'&&MARGEM.on)?[]:T[E.id]||[]).map((t,j)=>{const o={id:E.id+'-'+(j+1),n:j,env:i,...t},s=i*31+j;if(o.x===undefined){o.h=ac(s,5)*PI*2;for(let q=0;q<40;q++){const a=t.a*PI/180+(q%2?1:-1)*Math.ceil(q/2)*.16,d=t.d*(1+(q>>3)*.1);o.x=Math.sin(a)*d;o.z=Math.cos(a)*d;const c=cen(o.x,o.z,E.id),quer=J_(E,t.alt*2.2+6);
      if((c===null||t.banco||c>quer)&&!(typeof CENARIO!='undefined'&&(CENARIO.terra(o.x,o.z,E.id)||CENARIO.batidasDe(E.id).some(b=>Math.hypot(b.x-o.x,b.z-o.z)<b.r+o.L+25))))break}}
    return prepara(o,s)});if(i||l.length)G_.set(i,l);return l}
 function prepara(o,s){o.s=s;o.c=Math.cos(o.h);o.sn=Math.sin(o.h);o.adn=(ac(s,9)<.5?-1:1)*(.25+.5*ac(s,10));o.lados=ac(s,11);
  // pontos que devolvem o eco: sempre os mesmos, por isso a forma se repete em qualquer passada. [ao longo, de lado, altura, força]
  const P=[];const m=o.k=='casco'?90:70;for(let i=0;i<m*3&&P.length<m;i++){const u=ac(s,i,1)-.5,w=ac(s,i,2)-.5,h=forma(o,u*o.L,w*o.b*1.02);if(h>.25*o.alt*(o.k=='estacas'?.6:.5))P.push([u*o.L,w*o.b,h,.55+.45*ac(s,i,3)])}
  if(o.k=='casco'){P.push([o.L*.47,0,forma(o,o.L*.47,0),1],[-o.L*.2,0,o.alt*1.55,.5],[-o.L*.2,0,o.alt*1.3,.6],[-o.L*.2,0,o.alt*1.1,.6])}o.P=P;return o}
 // ---------- Forma ----------
 // altura em metros acima do chão, no eixo da estrutura: u para a proa, w para o lado
 function forma(o,u,w){const a=u/o.L+.5,s=o.s;if(a<0||a>1)return 0;
  if(o.k=='casco'){// casco adernado, proa em pé, quebrado perto do meio, casa de máquinas atrás
   const hb=o.b/2*(a>.62?Math.pow(Math.max(0,1-(a-.62)/.4),.6):a<.08?.78+a*2.7:1);if(Math.abs(w)>hb)return 0;const n=w/hb,corte=1-.72*Math.exp(-Math.pow((a-.56)/.045,2));
   let h=.5+.28*sv(.55,1,a)+.06*sv(.3,0,a)+.2*n*o.adn;if(a>.14&&a<.36&&Math.abs(n+o.adn*.15)<.62)h+=.42;h*=corte;return o.alt*Math.max(.12,h+.06*Math.sin(u*2.1+s)*Math.cos(w*1.7))}
  if(o.k=='laje'){const r=Math.hypot(a*2-1,w/o.b*2);return r>1?0:o.alt*(1-Math.pow(r,3))*(.72+.28*Math.sin(u*.42+s)*Math.cos(w*.37+s*2)+.1*Math.sin(u*1.3+w))}
  if(o.k=='estacas'){const p=u-Math.round(u/3)*3,q=Math.abs(Math.abs(w)-o.b*.42);return Math.abs(p)<.35&&q<.35?o.alt*(.45+.55*ac(s,Math.round(u/3),w>0?1:0)):.12*o.alt}
  // toras: galhada
  const r=Math.hypot(a*2-1,w/o.b*2);if(r>1)return 0;let h=0;for(let i=0;i<6;i++){const g=ac(s,i,7)*PI,d=(ac(s,i,8)-.5)*o.b*.7,e=Math.abs(u*Math.sin(g)-w*Math.cos(g)-d);if(e<.55)h=Math.max(h,.35+.65*ac(s,i,9)*(1-r*.4))}return h*o.alt}
 const local=(o,X,Z)=>{const x=X-o.x,z=Z-o.z;return[x*o.sn+z*o.c,x*o.c-z*o.sn]},perto=(o,X,Z)=>Math.hypot(X-o.x,Z-o.z);
 const lista=()=>extra&&extra.env==S.env?[...de(S.env),extra]:de(S.env);
 function alto(X,Z){let h=0;for(const o of lista()){if(Math.abs(X-o.x)>o.L||Math.abs(Z-o.z)>o.L)continue;const[u,w]=local(o,X,Z);h=Math.max(h,forma(o,u,w))}return h}
 // chão sem a estrutura, em metros de verdade. CENARIO já fala em metros de verdade (ENVS.m): não se converte. jg: a conta que fundo() usa perto de estrutura, onde a fundura do cenário entra como metro do jogo; mexer nela muda a pesca
 function chao(X,Z,jg){const E=ENV(),c=cen(X,Z);let r=c===null?R_(E,limpo0(E,S.env,X,Z)):jg?R_(E,c):Math.max(0,c);for(const o of lista())if(o.banco){const d=perto(o,X,Z),R=o.L*.5+24;if(d>R*3.2)continue;const t=o.banco*(1+.035*Math.sin(X*.06+o.s)+.035*Math.cos(Z*.053)+.12*sv(R*.5,R*1.4,d));r=Math.min(r,r+(t-r)*sv(R*3.1,R*1.05,d))}return r}
 function fundo(X,Z){if(naBaia())return null;const E=ENV(),l=lista();let mexe=false;for(const o of l)if(perto(o,X,Z)<(o.banco?(o.L*.5+24)*3.2:o.L)){mexe=true;break}if(!mexe){const c=cen(X,Z);return c===null?limpo0(E,S.env,X,Z):c}return Math.max(1.6,J_(E,chao(X,Z,1)-alto(X,Z)))}
 const mare=()=>typeof tide!='undefined'&&tide.h||0;
 function real(X,Z){if(naBaia())return Math.max(.3,PESCA.fundo(X-OFF.x,Z-OFF.z));return Math.max(.5,chao(X,Z)-alto(X,Z)+mare())}
 // a fundura de verdade de quem está a y metros do jogo, num ponto em que a água do jogo tem f. Onde há cenário as duas não têm a mesma medida: vale a mesma parte da coluna de água. Sem ele é a conta de ESPECIES.real
 function nado(X,Z,y,f){const E=ENV();return!E.pf?y:cen(X,Z)===null?Math.min(E.m,R_(E,y)):real(X,Z)*Math.pow(lim(y/Math.max(.1,f),0,1),1/esc(E))}
 // chão duro em manchas largas. Canal e barra da baía: areia grossa
 function duro(X,Z){const E=ENV(),n=Math.sin(X*.021+S.env*3)*Math.cos(Z*.017+S.env)+.5*Math.sin(X*.05+Z*.043);let d=(DURO[E.id]||.3)+.16*n;for(const o of lista()){const r=perto(o,X,Z);if(r<o.L*.6){const[u,w]=local(o,X,Z);if(forma(o,u,w)>.2)return o.k=='toras'?.55:.97}if(o.k=='laje'||o.banco)d=Math.max(d,.75*sv(o.L*1.6,o.L*.5,r))}return lim(d,.05,1)}

 // ---------- Quem mora ali ----------
 // o cardume anda em volta da estrutura com a hora do mundo e às vezes não está: a forma fica, ele não. r: raio (m); p: fundura de verdade; q: 0 a 1, quanto é denso
 function cardumes(t){const l=[];if(!Number.isFinite(t))return l;for(const o of lista()){for(let j=0;j<2;j++){const b=Math.floor((t+ac(o.s,j,20)*3)/3),q=ac(o.s*7+j,b,21);if(q<(j?.55:.18))continue;const a=ac(o.s,j,22)*6.283+t*(.35+.25*ac(o.s,j,23)),d=o.L*(.1+.42*ac(o.s*3+j,b,24)),x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d,f=real(x,z),em=o.alt*(.25+.5*ac(o.s,b,25))+f*(.03+.1*ac(o.s+j,b,26));l.push({o,x,z,r:2.6+3.4*ac(o.s,b,27)+(naBaia()?0:1.8),p:Math.max(f*.25,f-em),q})}}return l}
 // em cima de uma estrutura o peixe miúdo às vezes come na flor da água: é a única pista de longe, e quem a lê é a pessoa. Dura um dia do mundo (5 minutos e meio), o bastante para chegar lá
 const tona=t=>!Number.isFinite(t)?[]:lista().filter(o=>o!==extra&&ac(o.s,Math.floor(t/24+ac(o.s,29)),30)>.45).map(o=>{const a=t*.25+o.s;return{o,x:o.x+Math.sin(a)*o.L*.22,z:o.z+Math.cos(a)*o.L*.22,r:3.4}});
 const hora=()=>typeof CLIMA!='undefined'&&CLIMA.e?CLIMA.e.t:0;
 // 0 longe, 1 em cima
 const abrigo=(X,Z)=>{let k=0;for(const o of lista())k=Math.max(k,sv(o.L*.5+13,o.L*.5+2,perto(o,X,Z)));return k};
 const protegido=(X,Z)=>lista().find(o=>o.pro&&perto(o,X,Z)<o.L*.5+9)||null;
 // bicho de fundo, de pedra e de toca procura a estrutura; quem anda no meio da água só passa por cima do banco
 const PEDRA=/pedra|circulo|enrola|colado|peso_morto/;
 function atrai(sp,X,Z){const k=abrigo(X,Z);if(!k)return 1;const p=PEDRA.test(sp.briga||''),f=(sp.d?sp.d[1]:.5)>.8;return 1+k*(p?2.6:f?1.2:-.35)}
 // parada no fundo a isca prende de vez em quando; arrastada, bem mais (v: m/s de lado). Ajuste do jogo
 function isca(X,Z,dp,cn,v=0){const l=lista();let k=cn.k,g=dp<3?cn.galho:0; // alga, rede e carga das cenas boiam: isca funda passa por baixo
  for(const o of l){const d=perto(o,X,Z);if(d>o.L*.7+12)continue;if(o.pro)continue;const h=alto(X,Z),f=PESCA.fundo(X-OFF.x,Z-OFF.z);if(h>.3&&dp>f-.45)g=Math.max(g,(o.k=='laje'?.02:.045)*(1+6*Math.min(1,v)))}
  for(const c of cardumes(hora()))if(!c.o.pro&&Math.hypot(c.x-X,c.z-Z)<c.r+3)k=Math.max(k,1.6);return k==cn.k&&g==cn.galho?cn:{k,galho:g}}
 return{T,de,prepara,forma,local,alto,chao,fundo,real,nado,duro,cardumes,tona,hora,abrigo,protegido,atrai,isca,perto,ac,J:J_,R:R_,get lista(){return lista()},poe(o){extra=o?prepara({n:9,env:S.env,...o},o.s||77):null;return extra},get extra(){return extra},esquece(){G_.clear();extra=null}}})();
if(typeof module!='undefined')module.exports=RELEVO;
