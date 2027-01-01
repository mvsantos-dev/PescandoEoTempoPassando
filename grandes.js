// Acontecimentos com bicho grande (GRANDES): orcas, baleias, tubarões, lulas e o resto de docs/bichos-grandes.md.
// Este arquivo tem a base: os movimentos novos do corpo, a agenda e as ferramentas. As cenas ficam em orcas.js, fundo.js, baleias.js, costeiros.js, perto.js e raros.js.
//   GRANDES.nova({id,n,tam,s,onde,quando,pesca,pede,...},cena)  registra um acontecimento. Não entra na conta dos 48 (eventos.js)
//   longo:1  tem sorteio próprio (colosso.js): fica fora da fila daqui
//   passo(dt)  a agenda     chama(id,q)  começa um agora     ?grande=id no endereço (com &d= &hora= &mes= &regiao= &barco=)
// Nada de texto avisando: o mar mostra antes. O que o bicho faz vem do estudo; tempos, distâncias e forças são ajuste do jogo.
const GRANDES=(()=>{
 const PI=Math.PI,K=()=>CENAS.kit,_=BICHOS._,F=_.fer,CENA=_.CENA,{X,Y,Z,H,P,R}=_.ind,{DT}=F,cl=(v,a,b)=>v<a?a:v>b?b:v,gira=a=>Math.atan2(Math.sin(a),Math.cos(a)),rd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);

 // ---------- Movimentos novos ----------
 // Mesmas regras de CENA (bichos.js): a receita anda um passo da física por vez e só diz o que quer
 const solta=b=>{F.solta(b);F.nadando(b)},onde=()=>_.barco();
 // sobe de boca aberta e engole na superfície. jeito 'pe' (de baixo para cima, jubarte; recua: nadadeiras para trás, em radianos, para não encostar em quem está perto), 'lado' (deitada, azul e fin; lado:-1 rola para a esquerda, com a barriga à direita dela; tira: eixo do corpo abaixo da água, em alturas do corpo), 'frente' (rasante, Bryde e sei). x,z: onde a boca fecha
 CENA.engole=function*(b,o){const{E,c,e,L}=b,j=o.jeito||'pe',x=o.x===undefined?E[X]+Math.sin(E[H])*L:o.x,z=o.z===undefined?E[Z]+Math.cos(E[H])*L:o.z,ab=o.boca||.62;solta(b);b.preso=1;let t=0;
  if(j=='pe'){const h=o.rumo===undefined?E[H]:o.rumo;
   // espera embaixo do lugar, já apontada para cima
   F.apoia(b,3);b.modo='pose';b.vy=0;c.px=x;c.pz=z;c.p=1.28;c.r=o.rola||0;c.k=1.4;c.onda=.6;c.incl=0;if(!b.vis||b.T<.05){E[X]=x;E[Z]=z;E[H]=h;E[P]=1.2;E[Y]=-L*1.05;b.corta=1;F.zeraRastro(b)}c.dy=-L*.8;c.kv=1.6;b.forca=.3;b.frq=.5;yield*F.esp(o.espera||.6);
   F.marca(1,x,z,L*.08,2.2,{c:L*.06,h:.3});b.boca=ab;const q=o.quanto||.3;c.dy=L*(q-.375)*1.05;c.kv=2.6;c.k=2.2;b.fd=[-.1,0,o.recua||-.5];b.fe=b.fd;let rom=0;
   while(t<4.2){t+=DT;if(!rom&&b.nx[1]>b.ha[0]+L*.02){rom=1;F.pancada(x,z,E[H],L*.22,b.wn[2]*1.2,3.4,.3);F.avisa('aoRomper','romper',{b,x,z,v:3.4,ang:75,t:_.T,boca:1})}if(t>1.5)b.papo=1;if(t>2.1)b.boca=Math.max(.05,b.boca-DT*.5);if(rom&&rd()<DT*22){const a=rd(6.283),r=b.wn[2]*1.3;F.gota(2,x+Math.sin(a)*r,b.nx[4]+L*.05,z+Math.cos(a)*r,Math.sin(a)*1.1,rd(.2,1),Math.cos(a)*1.1,rd(.6,1.3),.1,.35)}yield}
   // a água escorre pelas barbas e ela afunda de volta
   b.boca=.05;c.kv=.8;c.k=.7;c.p=.75;c.dy=-L*.55;for(t=0;t<3.4;t+=DT){if(rd()<DT*(t<2?26:6)){const l=rd()<.5?1:-1,i=rd()<.5?0:3;F.gota(rd()<.5?2:0,b.nx[i]+Math.cos(E[H])*l*b.wn[1],b.nx[i+1],b.nx[i+2]-Math.sin(E[H])*l*b.wn[1],Math.cos(E[H])*l*rd(.4,1.3),rd(-.4,.5),-Math.sin(E[H])*l*rd(.4,1.3),rd(.6,1.3),.1,.3)}yield}solta(b);c.vel=e.v;c.pit=-.45;c.y=-L*.7;yield*F.esp(1.6);c.pit=null;return}
  const h=o.rumo===undefined?Math.atan2(x-E[X],z-E[Z]):o.rumo,S=Math.sin(h),C=Math.cos(h),v=o.vel||e.v*1.5,l=o.lado||(rd()<.5?1:-1);
  if(b.T<.05){E[X]=x-S*L*1.35;E[Z]=z-C*L*1.35;E[H]=h;E[Y]=-b.wn[3]*1.5-.4;b.corta=1;F.zeraRastro(b)}c.rumo=h;c.vel=v;c.ac=1.4;const y=j=='lado'?-b.wn[3]*(o.tira===undefined?.2:o.tira):e.f(.2,3)*L*.15;c.y=null;c.kr=1.1;while(t<11){c.pit=cl((y-E[Y])/(L*.35),-.3,.42);t+=DT;const d=(x-E[X])*S+(z-E[Z])*C;c.rumo=h;if(d<L*1.05)c.rol=j=='lado'?l*1.45:0;if(d<L*.55)b.boca=Math.min(ab,b.boca+DT*1.3);if(d<-L*.1)break;
    if(b.boca>.2&&rd()<DT*16){const a=rd(-1,1),r=b.wn[1]*1.4;F.gota(rd()<.4?2:0,b.nx[0]+C*a*r,b.ha[0],b.nx[2]-S*a*r,S*v*.6+C*a*1.6,rd(.6,2.2),C*v*.6-S*a*1.6,rd(.5,1.2),.1,.3)}yield}
  F.avisa('aoRomper','romper',{b,x:b.nx[0],z:b.nx[2],v,ang:10,t:_.T,boca:1});
  // a boca fecha e a velocidade acaba: a água que entrou freia o corpo inteiro
  c.vel=e.v*(o.resta||.25);c.ac=.9;t=0;while(t<(o.fica||3.4)){t+=DT;if(j=='lado')c.pit=cl((y-E[Y])/(L*.35),-.3,.3);b.papo=1;b.boca=Math.max(0,b.boca-DT*.42);yield}c.rol=0;c.pit=null;c.vel=e.v;c.y=-L*.4;yield*F.esp(1.6)};
 // cabeça para baixo e a cauda parada no ar, como vela, por minutos (franca). vira devagar com o vento
 CENA.vela=function*(b,o){const{E,c,L}=b;solta(b);if(o.x!==undefined&&b.T<.05){E[X]=o.x;E[Z]=o.z}let t=0;c.y=-L*.55;c.vel=b.e.v*.6;c.pit=-1.2;c.R=L*.35;if(b.T>.05)while(t<6&&E[P]>-1){t+=DT;yield}F.naPose(b,5);b.preso=1;c.k=.8;c.p=-1.42;c.r=0;c.dy=L*(o.alto||.075);c.onda=.7;c.incl=0;c.kv=2;b.forca=.015;if(b.T<.2){E[P]=-1.42;E[Y]=-L*.5;b.corta=1}
  b.dob=[0,0,-.05,-.12];b.leq=-.12;const T1=o.t||26,V=typeof WIND=='object'?WIND:{x:0,z:1};c.h=o.rumo===undefined?Math.atan2(V.x,V.z):o.rumo;for(t=0;t<T1;t+=DT){if(o.anda){c.px+=V.x*.02*DT;c.pz+=V.z*.02*DT}b.leq=-.12+.05*Math.sin(b.T*.7+b.sem);yield}c.dy=-L*.7;c.k=.6;b.dob=[0,0,0,0];b.leq=0;yield*F.esp(3.6);solta(b);c.y=F.alem(b);c.pit=-.7;yield*F.esp(1.2);c.pit=null};
 // cachalote dormindo em pé, com o focinho quase na superfície. dy: metros de água em cima da cabeça
 CENA.dorme=function*(b,o){const{E,c,L}=b;solta(b);if(o.x!==undefined&&b.T<.05){E[X]=o.x;E[Z]=o.z}F.naPose(b,3);b.preso=1;c.k=.5;c.kv=.5;c.p=1.5;c.r=0;c.dy=-L*.375-(o.dy===undefined?.5:o.dy);c.onda=.5;c.wh=.02;if(b.T<.2){E[P]=1.5;E[Y]=c.dy;b.corta=1}b.forca=.01;b.frq=.12;b.fd=[-.3,0,-.2];b.fe=b.fd;for(let t=0;t<(o.t||60);t+=DT)yield;solta(b);c.y=-L*.4;c.pit=-.3;yield*F.esp(2);c.pit=null};
 // parada na superfície num lugar e num rumo, respirando de vez em quando (a roda de defesa dos cachalotes, o grupo junto)
 CENA.fica=function*(b,o){const{E,c,L}=b;solta(b);if(b.T<.05){if(o.x!==undefined){E[X]=o.x;E[Z]=o.z}if(o.h!==undefined)E[H]=o.h}else if(o.x!==undefined){let t=0;c.vel=b.e.v;c.y=-L*.12;while(t<14&&Math.hypot(o.x-E[X],o.z-E[Z])>L*.35){t+=DT;c.rumo=Math.atan2(o.x-E[X],o.z-E[Z]);yield}}
  F.naPose(b,3);b.preso=1;c.k=.7;c.p=o.emp===undefined?.04:o.emp;c.r=0;c.dy=F.eixoTopo(b)*(o.funda||1.5);c.incl=.6;if(o.x!==undefined){c.px=o.x;c.pz=o.z}if(o.h!==undefined)c.h=o.h;b.forca=.06;b.frq=.22;let s=rd(1,6);for(let t=0;t<(o.t||30);t+=DT){if((s-=DT)<0){s=rd(9,16);b.quer=1}if(o.bate&&rd()<DT*.12){b.dob=[0,0,.25,.5];F.pancada(b.nx[24],b.nx[26],E[H],L*.12,L*.05,2.6,.12)}else b.dob=[0,0,0,0];yield}};
 // nada em círculo em volta de um ponto (carrossel, cerco). o.x,o.z podem ser um objeto vivo em o.em={x,z}. r raio, lado, fundo, rol: barriga virada para dentro
 CENA.cerca=function*(b,o){const{E,c,e,L}=b;solta(b);const q=o.em||o,l=o.lado||1,r=o.r||L*1.4;c.curva=.7;c.vel=o.vel||e.v;let ar=rd(2,8);for(let t=0;t<(o.t||30);t+=DT){const dx=E[X]-q.x,dz=E[Z]-q.z,d=Math.hypot(dx,dz)||1;c.rumo=Math.atan2(dx,dz)+l*(PI/2+cl((d-r)/r*1.6,-.9,1.2));c.y=-(o.fundo===undefined?L*.25:o.fundo);c.rol=d<r*1.4?l*-(o.rol||0):0;
   if((ar-=DT)<0&&!o.seco){ar=rd(7,13);yield*CENA.respira(b,{rumo:c.rumo,vel:c.vel,depois:0,fundo:o.fundo||L*.3});solta(b);c.curva=.7;c.vel=o.vel||e.v}yield}};
 // passa por baixo do barco. rol: vira a barriga (e o olho) para cima no caminho. fundo: do casco para baixo
 CENA.debaixo=function*(b,o){const{E,c,e,L}=b,O=onde(),h=o.rumo===undefined?Math.atan2(O.x-E[X],O.z-E[Z]):o.rumo,S=Math.sin(h),C=Math.cos(h);solta(b);const f=o.fundo===undefined?F.oCasco().s0+b.wn[3]*1.6+1.3:o.fundo;if(b.T<.05){const d=o.longe||L*1.8+8;E[X]=O.x-S*d;E[Z]=O.z-C*d;E[H]=h;E[Y]=-f;b.corta=1;F.zeraRastro(b)}b.preso=1;c.vel=o.vel||e.v*.8;c.kr=.9;let t=0;
  while(t<24){t+=DT;const B=onde(),dx=B.x-E[X],dz=B.z-E[Z],u=dx*S+dz*C,v=dx*C-dz*S;c.y=-f;c.rumo=h+cl(v*.08,-.5,.5);c.rol=Math.abs(u)<L*1.1+3?(o.rol===undefined?0:o.rol):0;if(u<-L*1.2-5)break;yield}c.rol=0;c.kr=null;b.preso=0;yield*F.esp(.8)};
 // vem por trás e empurra o leme com a cabeça. aoBater(b,k) avisa cada empurrão. A força no casco é de quem chama (leva)
 CENA.leme=function*(b,o){const{E,c,e,L}=b,l=o.lado||(rd()<.5?1:-1),k=F.oCasco();solta(b);b.preso=1;c.curva=.6;const alvo=(d,a)=>{const B=onde(),h=F.rumoB(),S=Math.sin(h),C=Math.cos(h),f=k.za-.3-d+(b.modo=='pose'?F.VB.v/(c.k||1.6):0);return[B.x+S*f+C*a,B.z+C*f-S*a,h]};
  let t=0;while(t<22){t+=DT;const[x,z]=alvo(L*.62+2,l*.6),d=Math.hypot(x-E[X],z-E[Z]);c.rumo=Math.atan2(x-E[X],z-E[Z]);c.vel=cl(F.VB.v+d*.5,.8,e.v*1.6);c.y=-(k.s0*.4+b.wn[3]*.9+.25);if(d<L*.3+1)break;yield}
  const n=o.n||3;F.naPose(b,1);b.preso=1;c.k=1.6;c.incl=.2;c.onda=.6;c.p=.08;c.dy=-Math.min(k.s0*.4+b.wn[3]*.55+.1,b.wn[3]*.35+.3+k.s0*.12);
  for(let i=0;i<n;i++){let g=0;const T=rd(1.6,2.8);for(t=0;t<T;t+=DT){const[x,z,h]=alvo(L*.35+1.1,l*1.1);c.px=x;c.pz=z;c.h=h-l*.16;c.r=l*.35;b.forca=.12;yield}
   for(t=0;t<1.15;t+=DT){const[x,z,h]=alvo(L*.375-.12,-l*.35);c.k=3.4;c.px=x;c.pz=z;c.h=h-l*.42;c.r=l*.7;b.forca=.4;b.frq=1.1;if(!g&&t>.42){g=1;o.aoBater&&o.aoBater(b,-l,i)}yield}c.k=1.6;b.frq=0}
  solta(b);const h=F.rumoB()+PI+l*.9;c.rumo=h;c.vel=e.v*1.3;c.y=-L*.35;yield*F.esp(2)};
 // tubarão ou orca que vem buscar o peixe da linha: chega por baixo, abre a boca, sacode e some. aoPegar(b)
 CENA.toma=function*(b,o){const{E,c,e,L}=b;solta(b);b.preso=1;c.curva=.5;let t=0;const vai=()=>o.em&&o.em()||[E[X],E[Y],E[Z]];while(t<12){t+=DT;const q=vai(),dx=q[0]-E[X],dz=q[2]-E[Z],d=Math.hypot(dx,dz);c.rumo=Math.atan2(dx,dz);c.vel=e.v*(d<L*2?1.9:1.2);c.y=Math.min(-L*.06,q[1]-.1);if(d<L*1.2)b.boca=Math.min(.5,b.boca+DT*1.6);if(d<L*.4+.4)break;yield}
  o.aoPegar&&o.aoPegar(b);b.boca=.12;for(t=0;t<1.2;t+=DT){b.dol=[Math.sin(t*16)*.3,0,0,-Math.sin(t*16)*.2];yield}b.dol=[0,0,0,0];b.boca=0;b.preso=0;c.vel=e.v*1.4;c.y=-L*.9;c.pit=-.5;yield*F.esp(1.4);c.pit=null};
 // carcaça: barriga para cima, sem força, só a água mexe. o.y: quanto fica de fora (fração do corpo)
 CENA.boia=function*(b,o){const{E,c,L}=b;solta(b);if(o.x!==undefined){E[X]=o.x;E[Z]=o.z}F.naPose(b,3);b.preso=1;c.k=1;c.p=.02;c.r=PI*.94;E[R]=c.r;c.dy=b.wn[3]*(o.y||.25);E[Y]=c.dy;c.incl=.8;b.corta=1;b.forca=0;b.frq=.05;b.fd=[-.9,0,-.4];b.fe=b.fd;for(let t=0;t<(o.t||1e9);t+=DT){const V=K().deriva(.4);c.px+=V.vx*DT;c.pz+=V.vz*DT;yield}};

 // ---------- Ferramentas das cenas ----------
 // empurrão no casco: newtons no mundo, num ponto dado em metros do barco [lado,altura,frente]. dura t segundos e cresce e some sozinho
 let forcas=[];const leva=(p,fx,fy,fz,t=.5)=>forcas.push({p,f:[fx,fy,fz],t:0,d:t});
 function empurra(dt){if(!forcas.length)return;const B=FP.barco;for(const q of forcas){q.t+=dt;const k=Math.sin(Math.min(1,q.t/q.d)*PI),w=FP.casco(q.p);B.forca(w[0],w[1]-B.y,w[2],q.f[0]*k,q.f[1]*k,q.f[2]*k)}forcas=forcas.filter(q=>q.t<q.d)}
 // cortina de bolhas em anel: fecha a volta aos poucos. o.bol guarda onde já chegou
 function anelBolhas(o,x,z,r,u,dt,l=1){const a1=u*2*PI*1.08;o.bol=o.bol||0;while(o.bol<a1){o.bol+=1.1/r;const a=o.az+o.bol*l,R=r*(1-.1*o.bol/6.28),X=x+Math.sin(a)*R,Z=z+Math.cos(a)*R;SIN.bolhas(X,Z,rd(.6,1.1),1);SIN.espuma(X,Z,rd(.7,1.2),rd(3.5,5.5),.75);if(rd()<.3)K().ouve(X,Z,d=>SND.borbulha(K().vol(d,14)*.5))}}
 const longe=()=>!!S.bl;

 // ---------- Registro e agenda ----------
 const LISTA=[],POR={},FILA=[];let montou=false,acc=0,lin=0;
 // d: {id,n nome,tam p|m|g,s 5 fases,onde,quando(cx),pesca,h de quanto em quanto tempo ele entra no sorteio (peso),gr 1 se é bicho grande de perto}
 const nova=(d,q)=>{d={quando:()=>true,pesca:{k:1},h:1,...d};LISTA.push(d);POR[d.id]=d;FILA.push([d.id,q])};
 const prepara=()=>{if(!montou&&FP.ok&&CENAS.diretor){montou=true;for(const[id,q]of FILA)K().cena(id,q)}return montou};
 // mes: uma lista para todos os lugares ou {lugar:[meses]}. Lugar fora da tabela vale o ano todo
 const meses=(e,v)=>Array.isArray(e.mes)?e.mes:e.mes&&e.mes[v]||null;
 const pode=(id,c)=>{const e=POR[id];if(!e||!e.onde.includes(c.env))return false;const m=meses(e,c.env);return(!m||m.includes(c.mes))&&!!e.quando(c)};
 function chama(id,q={}){if(!prepara()||!POR[id])return null;const o=CENAS.encontro(POR[id],q);if(o&&S.gra){S.gra.u=id;S.gra.n[id]=(S.gra.n[id]||0)+1}return o}
 // nome antigo no save: passa para o novo
 const VELHO={'avo-das-lulas':'o-cerco'};
 const novo=()=>({l:Math.round(rd(300,520)),u:'',n:{},f:0});
 function conserta(A){if(!A||typeof A!='object'||!isFinite(A.l)||!A.n||typeof A.n!='object')return novo();for(const k in VELHO)if(A.n[k]>0){A.n[VELHO[k]]=(A.n[VELHO[k]]|0)+A.n[k];if(A.u==k)A.u=VELHO[k]}A.f=A.f>0&&A.f<8?A.f|0:0;for(const k of['cj','cn','cv','cu','cs'])if(A[k]!==undefined&&!isFinite(A[k]))delete A[k];for(const k in A.n)if(!POR[k]||!isFinite(A.n[k]))delete A.n[k];return A}
 function passo(dt){if(G.st=='menu'||!FP.ok)return;empurra(dt);if((acc+=dt)<.5)return;const h=acc;acc=0;if(!prepara())return;if(G.prova||G.remoto)return;const A=S.gra=conserta(S.gra),c=CENAS.contexto();if(c.ocupado)return;if(typeof COLOSSO!='undefined'&&COLOSSO.sorteia(h,c))return;if(c.folga!==false)A.l-=h*(c.vezes||1);
  // cenas que nascem da briga (a orca que toma o peixe): só com peixe na linha, uma chance por briga
  if(c.briga){lin+=h;if(lin>8&&lin<1e3){lin=1e3;const l=LISTA.filter(e=>e.linha&&!(c.cabe&&0)&&pode(e.id,c)&&!CENAS.ativas.length&&!CENAS.visita&&e.id!=A.u&&rd()<e.linha);if(l.length)chama(l[0].id)}return}lin=0;
  if(A.l>0||CENAS.visita||CENAS.ativas.some(o=>o.e.d.tam!='p')||ENCONTROS.A.f>0||TEMPORAL.agora.k>.35||c.cabe&&!c.cabe('m'))return;
  // o que ainda não foi visto vem primeiro, com um pouco de acaso
  const l=LISTA.filter(e=>!e.linha&&!e.longo&&e.id!=A.u&&(e.tam!='g'||!c.cabe||c.cabe('g'))&&pode(e.id,c)).map(e=>({e,k:(A.n[e.id]||0)*2+e.h*rd()*2+(e.tam=='g'?.6:0)})).sort((a,b)=>a.k-b.k);if(!l.length){A.l=rd(40,80);return}
  const o=chama(l[0].e.id);A.l=o&&!o.nao?Math.round(rd(620,1050)):rd(15,40)}
 // pelo endereço
 const NOITE=/noite|lula|luz/;
 function atalho(q){const id=q.get('grande'),e=POR[id];if(!e){console.warn('Bichos grandes: '+LISTA.map(e=>e.id).join(' '));return}G.prova=1;const env=q.has('regiao')?ENVS.findIndex(e=>e.id==q.get('regiao')):e.onde.includes(S.env)&&S.env?S.env:e.onde[0],mm=meses(e,env),mes=+q.get('mes')||(mm?mm[mm.length>>1]:0),hora=q.has('hora')?+q.get('hora'):e.hora!==undefined?e.hora:NOITE.test(id)?22:10;
  if($('#start')&&!$('#start').hidden)$('#play').onclick();if(G.modal)close_();TEMPORAL.poe({mudo:true});S.catches=Math.max(S.catches,3);S.hour=hora;CLIMA.e.h=hora;if(q.has('lua')||e.lua!==undefined)S.moon=q.has('lua')?+q.get('lua'):e.lua;if(mes)CLIMA.e.t=CLIMA.e.t%120+(mes+4)%12*120;for(const k in CLIMA.forca)delete CLIMA.forca[k];Object.assign(CLIMA.forca,{N:.25,R:0,F:0,T:0,V:q.has('vento')?+q.get('vento'):4});
  S.boat=q.has('barco')?cl(+q.get('barco'),0,BOATS.length-1):e.barco!==undefined?e.barco:env<2||FB().vai>=(env>3?3:1)?S.boat:env>3?3:1;if(env!=S.env){S.env=env;S.spot=0}reset();buildEnv();hud();CENAS.limpa();let n=0;const vai=()=>{if(!prepara()||n++<8){setTimeout(vai,250);return}GRANDES.o=chama(id,{dist:+q.get('d')||0});if(q.has('auge')&&GRANDES.o)GRANDES.o.pula=1;if(e.longo&&GRANDES.o){GRANDES.o.pede2=q.get('fim')||'';if(q.has('t'))COLOSSO.ate(+q.get('t'))}};setTimeout(vai,500)}
 {const q=new URLSearchParams(typeof location=='undefined'?'':location.search);if(q.has('grande'))setTimeout(()=>atalho(q),1400)}
 return{LISTA,POR,VELHO,nova,pode,meses,chama,passo,prepara,novo,conserta,leva,anelBolhas,longe,rd,cl,gira,atalho,get forcas(){return forcas.length}}})();
