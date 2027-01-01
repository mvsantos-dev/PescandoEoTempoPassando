// A briga: peixe, linha, vara, freio e anzol em newtons e metros. Não usa tela; roda no node (node testes/briga.js).
// Nada aqui é medidor por regra: a tensão nasce do quanto a linha e a vara estão esticadas entre a mão e a boca do peixe.
// Coordenadas a partir do barco: x para a direita, y para cima (a água é 0), z para a frente.
//
// Três coisas impedem ganhar só segurando o botão, e as três são físicas:
//  1. a manivela não tem força (MANIVELA) para arrastar peixe médio. Quem traz o peixe é a vara (bombear); o molinete só guarda a linha que ela ganhou;
//  2. o freio de saída (1/4 da linha) escorrega antes de a força chegar na faixa que cansa um peixe médio;
//  3. recolher com o freio cedendo, ou forçar a manivela com o peixe pesado, não traz nada e torce a linha (coca): ela aguenta menos a cada volta.
//     Largou a manivela, ela destorce sozinha; insistir come a linha de vez. Sente-se antes: a manivela fica áspera, a ponta treme e a linha range.
// E com a vara parada ele se apoia na linha e descansa (apoio): apertar o freio uma vez e esperar também não ganha.
//
// Estilos. O perfil de cada espécie (PEIXE e perfis.js) liga e mistura estas mecânicas; nenhuma aparece como texto, todas mudam a linha, a vara ou a água:
//  toca (pedra)     corre para um buraco no fundo. Lá dentro só sai com a linha frouxa uns segundos ou puxado de lado; puxar reto só rala a linha
//  cola (colado)    gruda no fundo por sucção. Solta com um puxão firme e curto ou com uma pausa; puxar mais ou menos só o deixa descansar
//  gira (enrola)    rola na linha e torce: ela aguenta cada vez menos até destorcer, o que só acontece com pouca força. Enrolado nela, o puxão se espalha no corpo e quase não o cansa
//  dente (serrador) cada cabeçada com a linha esticada corta um pouco. Líder de aço (linha.aco) resolve
//  roda (circulo)   nada em volta do barco, embaixo dele, quase sem descansar       trem  nunca para       dispara (foguete)  corrida longa e reta
//  afunda (peso_morto) pesa para baixo mesmo cansado     pulsa (jato)  empurra em jatos e, sem farpa, meia folga já solta     serie (acrobata)  salta de novo assim que cai
//  soco (cabeçada)  enquanto ele sacode, mexer a vara abre o furo do anzol: a hora de trazer é a pausa      roda (círculo)  puxado reto ele só continua rodando; é a vara do outro lado que o cansa
//  trava (peso morto, colado)  de tempos em tempos, sem ritmo, ele para de ceder e pesa. Mão firme e vara alta cansam; puxar ou recolher nessa hora abre o furo do anzol, cada vez mais. Quando larga, é hora de trazer
//  pano (peso morto)  corpo largo de boca aberta: trazido depressa a água o segura, devagar ele vem      gas (peixe de fundo) subiu depressa, o ar da bexiga dele cresce: não consegue mais descer, solta bolhas e boia sozinho
//
// Cada estilo mexe a linha do seu jeito (bat, em perfis.js). É por aí que a mão o reconhece antes de ver:
//  treme (cardume)  tremor miúdo que não para      soco (cabeçada)   três a cinco batidas secas, pausa, outra série      cauda (trem, círculo, foguete)  batida de cauda igual e sem fim
//  arranco (beliscador)  puxões sem ritmo          sacode (serrador) sacudida violenta para os dois lados, e para        volta (enrola)  a ponta desce devagar e solta uma vez por volta do corpo, cada vez mais depressa, como parafuso
const BRIGA=(()=>{
 const MANIVELA=15,RECOLHE=2.1;                                   // força máxima da manivela em N e velocidade dela sem peso, em m/s
 const PISO=6.5;                                                   // nem peixinho tem a boca tão mole que rasgue com menos que isto, em N
 const ATRITO=.2;                                                 // linha dobrada nos passadores: vara em pé segura mais que apontada para o peixe
 const MIOLO=.74;                                                  // raio do carretel vazio sobre o do cheio (ajuste do jogo)
 const ANZOL=52,CARRETEL=130;                                     // força que abre o anzol, em N, e metros de linha no carretel
 const COCA=.6,RASGA=.12;                                          // o quanto a linha torcida pela manivela enfraquece, no máximo, e o quanto a vara andando na batida de cabeça rasga (ajustes do jogo)
 const PERDOA=.6,ERROU=.2,NOVATO=.3;                                                // segundos depois de o peixe travar em que puxar ainda não rasga: é o tempo de a mão perceber. ERROU: quanto de puxada, em segundos de manivela, faz aquela vez contar como erro. NOVATO: que parte do furo abre para quem nunca viu um peixe travar; a vara range igual, e é assim que se aprende (ajustes do jogo)
 // VARA: o quanto a vara subindo pesa, contra a manivela. LENTA: até que velocidade, em rad/s, a mão ainda conta como parada. É baixa de propósito: subir bem devagar, sem olhar, também é puxar (ajustes do jogo)
 const VARA=1.6,LENTA=.05;
 // o peixe que trava: PESO é quanto ele puxa então, em partes da força que o cansa; ARRASTA, quanto isso passa do que a linha já segura, para a ponta descer devagar; PAREDE, quantas vezes mais a água o segura; FIRME, o que a mão firme cansa a mais (ajustes do jogo)
 const PESO=1.33,ARRASTA=.5,PAREDE=3,FIRME=.2;
 const NO=.06,EMENDA=/^(estourou|puida|salto|torceu|acabou)$/;          // linha emendada: quanto o nó enfraquece (ajuste do jogo) e o que dá para emendar
 // Tabelas pelo porte g: 0 o menor, 1 começa o médio, 2 começa o troféu, 3 o maior. Um valor a cada meio
 const FC=[6,12,26.5,31,34.5,37,39];                                  // força que cansa o peixe, em N (meio do verde com ele inteiro)
 const LARG=[.44,.4,.3,.25,.21,.19,.17];                           // metade da largura do verde, em partes de FC
 const TC=[3.2,4.2,7.5,15.5,33,52,76];                                // segundos no meio do verde para acabar com ele
 const tab=(t,g)=>{const q=clamp(g,0,3)*2,i=Math.min(5,q|0);return t[i]+(t[i+1]-t[i])*(q-i)};
 const porte=(sp,kg)=>{const c=PEIXE[sp].portes;return kg<c[1]?clamp((kg-c[0])/(c[1]-c[0]),0,1):kg<c[2]?1+(kg-c[1])/(c[2]-c[1]):2+clamp((kg-c[2])/(c[3]-c[2]),0,1)};
 const braco=el=>.6*(1-clamp(el/1.1,0,1));                       // vara baixa, braços esticados para a frente; vara alta, mãos no peito
 const gira=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // esf: esforço em partes de FC. dur: segundos. sac: tamanho da cabeçada
 const PLANO={corre:{esf:1.55,dur:[1.6,3.4],sac:.25},raiz:{esf:1.42,dur:[2.2,3.8],sac:.1},lado:{esf:1.3,dur:[2,4],sac:.3},fundo:{esf:1.2,dur:[1.8,3.6],sac:.4},firme:{esf:1.16,dur:[5,11],sac:.35},cabeca:{esf:.9,dur:[1.6,3.4],sac:1},
  vem:{esf:.95,dur:[1.4,2.6],sac:.1},salta:{esf:1.4,dur:[1.6,2.6],sac:.2},descansa:{esf:.17,dur:[1,2],sac:.05},finge:{esf:.08,dur:[2.4,4.6],sac:.12},ultima:{esf:1.6,dur:[1.8,3.2],sac:.4},entregue:{esf:.03,dur:[2,3],sac:0},
  dispara:{esf:2.15,dur:[4.5,8.5],sac:.05},toca:{esf:1.75,dur:[4,7],sac:.1},roda:{esf:1.22,dur:[7,13],sac:.15},gruda:{esf:1.15,dur:[7,11],sac:.05},plana:{esf:.95,dur:[2.4,4.4],sac:.08},gira:{esf:.95,dur:[2.6,4.6],sac:.55},
  pica:{esf:1.3,dur:[.35,.85],sac:.45},pesa:{esf:.95,dur:[5,10],sac:.03},trem:{esf:1.32,dur:[8,15],sac:.07},pulsa:{esf:1.45,dur:[3,6],sac:0},casco:{esf:1.45,dur:[4,5.4],sac:.1}};   // casco: por baixo do barco para o outro lado (alguns, ao ver o barco)
 const PASSIVO=/descansa|entregue|finge/;

 class Briga{
  // o: {sp,kg,firme,rasgo,linha:{N,el,abr,mm},vara:{k},nivel,pos,R,fundo,coisas:[{x,z,r}],rnd}. R é a ponta da vara sem carga
  constructor(o){this.rnd=o.rnd||Math.random;const s=this.sp=PEIXE[o.sp];const A=this.A=!!s.auto,lv=o.vara,ll=o.linha;this.id=o.sp;this.kg=o.kg;this.g=A?s.porte(o.kg):porte(o.sp,o.kg);this.m=A?Math.max(.15,o.kg*1.25*Math.min(1,Math.pow(o.kg/12,-.35))):o.kg*1.25;this.comp=s.comp*Math.cbrt(o.kg);
   // equipamento comprado: cl é quantas vezes a linha e a vara aguentam mais que as do começo (perfis.js, CLASSE)
   this.man=MANIVELA*(lv.cl||1);this.rec=RECOLHE*(lv.rec||1);this.anz=ANZOL*(ll.cl||1);this.car=ll.car||CARRETEL;this.piso=PISO*(.5+.5*(ll.cl||1));   // anzol grosso corta menos: com equipamento pesado o peixinho vem inteiro
   this.mole=s.mole||.16;
   const r=()=>.93+this.rnd()*.14;this.Fc=(A?s.forca(o.kg):tab(FC,this.g)*s.f)*r();this.Tc=(A?s.folego(o.kg):tab(TC,this.g))*r();this.lar=tab(LARG,this.g)*NIVEIS[o.nivel??1].lar;this.gasta=NIVEIS[o.nivel??1].gasta;
   this.vb=s.v*(.8+.12*this.g);this.cd=1.55*this.Fc/this.vb/this.vb;this.cm=A?Math.min(this.cd,1.55*this.Fc/6.8):this.cd;   // cd nadando, cm cansado: nadando devagar ele abre as nadadeiras
   
   this.lin=o.linha;this.lim0=this.lim=o.linha.N;this.EA=o.linha.N/o.linha.el;this.kr=o.vara.k;this.freio=this.lim0*.25;
   this.firme=o.firme??1;this.fundura=1+(this.g<1?1.4*(1-this.g):1.45*(this.g-1));   // anzol: peixe pequeno não tem peso para tirar, no grande ele entra fundo; o médio é o que mais solta
   this.ras=this.ras0=o.rasgo||0;this.gas={toco:0,casco:0,freio:0,manivela:0,limite:0,dente:0};this.sol=this.tz=0;this.abre=0;this.desg=0;this.enr=0;this.pat=0;this.apoio=0;this.me=this.ml=0;
   this.p=o.pos.slice();this.v=[0,0,0];this.fundo=o.fundo||8;this.coisas=o.coisas||[];this.cena=0;
   this.stam=1;this.w={...s.planos};this.t=0;this.T=0;this.sai=0;this.folga=0;this.al=0;this.lo=0;this.hi=0;this.fase=this.rnd()*9;this.ond=this.rnd()*9;this.ar=0;this.arT=1;this.fora=0;this.gir=0;this.vistas=0;this.fingiu=0;this.tV=0;
   this.ev=[];this.fim=null;this.sac=0;this.raspa=0;this.fila=s.ini.slice();this.plano='descansa';this.tp=0;this.psi=Math.atan2(this.p[0],this.p[2]);this.pit=0;this.side=this.rnd()<.5?-1:1;this.alvo=this.psi;this.med={d:0,v:0,f:0};this.b=this.psi;this.ang=1;this.ht=0;this.cor='b';
   const d=Math.hypot(this.p[0]-o.R[0],this.p[1]-o.R[1],this.p[2]-o.R[2]);this.L=d-.25;this.d=d;this.dh=this.longe();
   // preso: segundos dentro da toca. cola: segundos grudado. torc: 0 a 1. corte: quanto o dente já comeu da linha. mais: quantos do cardume vêm atrás deste
   this.rasante=this.tFro=this.jei=0;this.rv=1;this.ent=this.preso=this.cola=this.torc=this.corte=this.pz=this.sl=this.ic=this.nt=this.pf=this.mais=0;this.casa=A?s.casa*this.fundo:this.fundo*.7;this.toca=null;this.mi=1;this.arr=s.arranque||1;this.tin=s.tinta?1+this.rnd():1e9;
   // coca: linha torcida pela manivela, de 0 a 1. bt: a batida em curso. inch: quanto a bexiga já inchou. tb e tg: volta do corpo em que está e tempo até a próxima bolha. vw: velocidade da vara na mão. rs: quanto do rasgo da boca veio de mexer nela durante a batida. rola: voltas do corpo por segundo; o miúdo gira mais depressa e faz nó num instante. tei: peixe miúdo não aprende a se apoiar. luva: a mão de luva deixa a linha ceder um pouco, e a força sobe mais devagar. cafe: o café forte da loja faz o verde render 40% mais
   this.coca=this.exa=this.inch=this.tb=this.tg=this.vw=this.rs=0;this.tei=A?clamp((o.kg-.7)/.8,0,1):0;this.bt={n:0,t:.2+this.rnd()*.4,k:0,d:.12,a:0,on:0};this.luva=o.vara.luva?1/.85:1;this.rola=s.cabF*clamp(Math.pow(1.5/o.kg,.25),.6,2);this.cafe=o.cafe?1.4:1;const D=o.real||this.fundo;this.gk=s.gas?s.gas*D/(D+10):0;
   // tra: a regra de quem trava ({on,off: segundos travado e solto, k: quanto rasga}, em JEITO). tr.a: está travado; t: segundos até mudar; s: há quantos segundos travou; z: o quanto já pesa, de 0 a 1; x: o quanto se puxou nesta vez; e: erros seguidos; n: o quanto o furo já abriu por isso; g: o quanto teria aberto para quem já sabe, que é o que se ouve e se sente. vs: velocidade da vara puxando (abaixar e voltar ao meio não puxam: no teclado ela volta sozinha), de vy e vx, já sem o tremor da mão: o que vai e volta se anula. Só quem trava sorteia: os outros estilos ficam iguais, número por número
   this.tr={a:0,t:0,s:0,z:0,n:0,g:0,e:0,x:0};this.dev=NOVATO+(1-NOVATO)*clamp(o.sabe??1,0,1);this.vs=this.vy=this.vx=0;this.tra=this.tei?s.trava:0;if(this.tra)this.tr.t=1.5+2*this.rnd();
   if(A){if(s.cardume)this.mais=Math.round(s.cardume*(.6+.8*this.rnd()));if(s.toca)this.buraco(s.toca)}}
  // a toca: a pedra ou raiz que estiver perto; sem nenhuma, um buraco no fundo do lado de fora
  buraco(m){const p=this.p,c=this.perto();if(c&&Math.hypot(c.x-p[0],c.z-p[2])<14){this.toca=[c.x,-this.fundo+.15,c.z];return}const a=Math.atan2(p[0],p[2])+(this.rnd()-.5)*1.7,d=m*(.75+.5*this.rnd());this.toca=[p[0]+Math.sin(a)*d,-this.fundo+.15,p[2]+Math.cos(a)*d]}
  // distância até quem segura a vara. C: [x, z, quanto o casco afasta], só nos barcos maiores
  longe(){const c=this.C;return c?Math.max(0,Math.hypot(this.p[0]-c[0],this.p[2]-c[1])-c[2]):Math.hypot(this.p[0],this.p[2])}

  // ---------- A cabeça do peixe ----------
  perto(){let m=null,q=1e9;for(const c of this.coisas){const d=Math.hypot(c.x-this.p[0],c.z-this.p[2])-c.r;if(d<q){q=d;m=c}}return m&&q<26?m:null}
  // cada plano é julgado pelo que rendeu: linha tomada e folga contam a favor, tempo cansando conta contra. O que não funciona, ele larga
  julga(){const a=this.plano;if(this.w[a]===undefined)return;const n=(this.dh-this.med.d)*.1+this.med.f*.5-this.med.v*.3;this.w[a]=clamp(this.w[a]*Math.exp(clamp(n,-.8,.6)),this.sp.planos[a]*.15,this.sp.planos[a]*3)}
  escolhe(){if(this.A)return this.escolheA();this.julga();const r=this.rnd,ativo=!PASSIVO.test(this.plano);let n;
   if(this.stam<=.05)n='entregue';
   else if(this.fila.length)n=this.fila.shift();
   else if(this.plano=='finge')n='corre',this.imp=1.15;
   else if(ativo)n=this.fingiu<(this.g>1.5?2:1)&&this.stam<.55&&this.stam>.14&&this.g>.8&&r()<.3?(this.fingiu++,'finge'):'descansa';
   else{const W={...this.w};if(!this.perto())W.raiz=0;if(this.stam<.22||this.p[1]<-7)W.salta=0;if(this.dh<9)W.vem=0;if(-this.p[1]>this.fundo*.8)W.fundo=(W.fundo||0)*.35;let T=0;for(const k in W)T+=W[k];let q=r()*T;n='corre';for(const k in W){q-=W[k];if(q<=0){n=k;break}}}
   if(n=='raiz'&&!this.perto())n='corre';this.vai(n)}
  // o mesmo para os perfis de perfis.js. para: chance de descansar depois de cada arrancada (trem 0, corredor 1)
  escolheA(){this.julga();const r=this.rnd,s=this.sp,st=this.stam,a=this.plano,ativo=!PASSIVO.test(a),t=this.toca;let n;
   if(st<=(this.mi<.05?.13:.05))n='entregue';
   else if(this.fila.length)n=this.fila.shift();
   else if(a=='finge'){n=s.planos.dispara?'dispara':'corre';this.arr=1.15}
   else if(ativo&&a!='gruda'&&r()<(s.para??1))n=!s.cardume&&this.fingiu<(this.g>1.5?2:1)&&st<.55&&st>.14&&this.g>.8&&r()<.25?(this.fingiu++,'finge'):'descansa';
   else if(s.final&&st<.45&&this.dh<16&&r()<.75)n=s.final;
   else{const W={...this.w};if(!this.perto())W.raiz=0;if(!t||st<.25||this.nt>2||Math.hypot(t[0]-this.p[0],t[2]-this.p[2])>17)W.toca=0;if(st<.22||this.p[1]<-7)W.salta=0;if(this.dh<9)W.vem=0;if(-this.p[1]>this.fundo*.8)W.fundo=(W.fundo||0)*.35;if(st<.2)W.gruda=0;
    let T=0;for(const k in W)T+=W[k]||0;let q=r()*T;n='corre';for(const k in W){q-=W[k]||0;if(q<=0&&W[k]){n=k;break}}}
   if(n=='raiz'&&!this.perto())n='corre';if(n=='toca'&&!t)n='fundo';this.vai(n)}
  vai(n){const r=this.rnd,P=PLANO[n],b=Math.atan2(this.p[0]-this.Rx,this.p[2]-this.Rz)||0;this.plano=n;let d=P.dur[0]+r()*(P.dur[1]-P.dur[0]);
   if(n=='descansa')d*=(this.sp.desc[0]+r()*(this.sp.desc[1]-this.sp.desc[0]))*(1.5-.7*this.stam);if(n=='firme')d*=.7+.25*this.g;this.tp=d;this.side=r()<.5?-1:1;const s=this.side;this.pit=0;
   this.alvo=b+(n=='corre'||n=='ultima'?s*(.35+r()*.7):n=='lado'?s*1.3:n=='fundo'?s*.6:n=='firme'?s*(.35+r()*.4):n=='cabeca'?s*.6:n=='vem'?Math.PI-s*.35:n=='finge'||n=='entregue'?Math.PI-s*.5:s*.9);
   this.pit=n=='fundo'?-.9:n=='firme'||n=='cabeca'?-.25:n=='salta'?1.25:n=='ultima'?-.35:0;if(this.A){const S=this.sp,q=S.desce||0;if(!PASSIVO.test(n))this.tp*=(S.dd||1)*Math.min(1,.35+this.stam*1.6);
    if(n=='dispara'){this.alvo=b+s*r()*.22;this.pit=-q}else if(n=='trem'){this.alvo=b+s*(.2+r()*.55);this.pit=S.ioio?(this.io=-(this.io||-1))*.5:-Math.max(q,.18)}else if(n=='pesa'){this.alvo=b+s*(.5+r()*.6);this.pit=-.4}else if(n=='pica'){this.alvo=b+s*(.7+r()*1.5);this.pit=(r()-.6)*1.1}
    else if(n=='gira'){this.alvo=b+s*(1.2+r()*1.6);this.pit=0}else if(n=='pulsa'){this.alvo=b+s*(.2+r()*.9);this.pit=(r()-.7)*.7}else if(n=='plana'){this.alvo=b+s*(.5+r()*.8);this.pit=.12}else if(n=='gruda'){this.alvo=b+s*.7;this.pit=-1}else if(n=='corre'||n=='ultima')this.pit-=q*.6}
   if(n=='casco'){const c=this.C||[0,0,0],a=Math.atan2(this.p[0]-c[0],this.p[2]-c[1])+s*(1.9+.5*r()),D=3.6+c[2];this.dest=[Math.sin(a)*D,Math.cos(a)*D];this.rasante=0;this.pit=-1.1}
   this.tp0=this.tp||1;this.med={d:this.dh,v:0,f:0};if(!PASSIVO.test(n))this.ev.push(n);if(this.A){this.imp=this.arr;this.arr=1}else if(n!='corre')this.imp=1}

  // ---------- Um passo ----------
  // i: {R: ponta da vara sem carga, D: direção da vara, el e l: a mão, em radianos (altura e lado), rec: recolhendo, vx, vz: velocidade da água}
  step(h,i){if(this.fim)return this.fim;const{p,v,sp,A}=this,R=i.R,D=i.D;this.t+=h;this.Rx=R[0];this.Rz=R[2];
   // --- linha e vara: duas molas em série. A vara só amortece quando está de lado para a linha; apontada para o peixe, sobra a linha
   const dx=p[0]-R[0],dy=p[1]-R[1],dz=p[2]-R[2],d=Math.hypot(dx,dy,dz)||.01,u=[dx/d,dy/d,dz/d],co=clamp(D[0]*u[0]+D[1]*u[1]+D[2]*u[2],-1,1),an=Math.acos(co);this.d=d;this.ang=an;
   const sin2=Math.max(.02,1-co*co),C=(this.L/this.EA+(co<0?1:sin2)/this.kr+.004)*this.luva;
   const V=this.tra,tr=this.tr;if(V)this.trava(h,V);
   this.fase+=h*6.2832*sp.cabF*(.85+.3*this.stam);this.sac+=(PLANO[this.plano].sac*(.35+.65*this.stam)-this.sac)*h*6;
   const lat=Math.abs((v[0]*u[2]-v[2]*u[0])),arr=Math.min(5,60*this.lin.mm*1e-3*Math.max(0,this.L-3)*lat*lat*.35);   // linha comprida arrastada de lado na água pesa na ponta
   // travado, o corpo inteiro se apoia na linha: ela estica um pouco mais sem ele sair do lugar, a batida some e a ponta da vara desce devagar. Colado no fundo ele não nada, então esse peso é maior e vale mesmo com a linha fraca (ajuste do jogo)
   const s=d-this.L+(sp.bat?this.mexe(h):Math.sin(this.fase)*this.sac*(sp.cabA+.03*this.g)*(1-tr.z))+(V?tr.z*Math.min((this.cola?4:.4)*Math.max(0,d-this.L),C*this.Fc*(this.cola?.35:.24)):0);this.T=s>0?s/C+arr:0;this.folga=Math.max(0,this.L-d);
   // --- molinete: passou do freio, a linha sai
   // o freio segura um torque: com menos linha no carretel o raio encolhe, a mesma regulagem segura mais força e o carretel dá mais voltas por metro. Vale 1 com 18 m para fora, a distância comum de uma mordida
   const rv=this.rv=Math.sqrt((1-(1-MIOLO*MIOLO)*18/this.car)/(1-(1-MIOLO*MIOLO)*clamp(this.L/this.car,0,1))),Fd=this.freio*rv*Math.exp(ATRITO*an);this.Fd=Fd;let sai=0;if(this.T>Fd){sai=Math.min(14,(this.T-Fd)*C*30);this.L+=sai*h}this.sai+=(sai-this.sai)*Math.min(1,h*18);
   // manivela forçada com o peixe pesado do outro lado não ganha nada e torce a linha. Parada, com o peixe segurando firme ou levando linha, ela destorce
   this.pat=clamp(this.pat+(i.rec&&this.T>this.man*.9?h:-h*1.5),0,3);if(i.rec&&this.pat>1.2)this.torce('manivela',h*.085*this.gasta*(1+this.torc));if(!i.rec)this.coca=Math.max(0,this.coca-h*(this.sai>.1?.22:.14));
   const L0=this.L;if(i.rec){if(this.sai>.12)this.torce('freio',h*.055*this.gasta*Math.min(1,this.sai*1.5));else this.L=Math.max(.9,L0-this.rec*Math.max(0,1-this.T/this.man)*(1-.45*this.torc)*h)}this.ent+=((L0-this.L)/h-this.ent)*Math.min(1,h*14);   // ent: m/s de linha entrando, o que a manivela mostra
   // nadou para o barco: a linha calou e a vara endireitou. Quem recolhe a sobra reencontra o peso
   if(this.T<(this.az||1)&&!this.ar)this.tFro+=h;else if(this.T>this.Fc*.22){if(this.tFro>.7&&i.rec)this.ev.push('firmou');this.tFro=0}
   const T=this.T,ativo=!PASSIVO.test(this.plano);
   // --- lado: de onde a vara puxa em relação ao rumo do peixe. al>0 é o lado contrário (certo), al<0 ajuda ele
   const b=Math.atan2(dx,dz),ht=Math.sin(this.psi-b),pl=(D[0]*Math.cos(b)-D[2]*Math.sin(b));this.b=b;this.ht=ht;this.al+=(clamp(-pl*ht*2.1,-1,1)*(T>2?1:0)-this.al)*Math.min(1,h*8);const al=this.al,mais=Math.max(0,al),menos=Math.max(0,-al);if(Math.abs(ht)>.3&&T>2)this.jei+=(al-this.jei)*h/4;   // jei: para que lado a mão veio puxando ultimamente, enquanto ele nadou de lado
   // --- vara parada: ele se apoia na linha, acha o equilíbrio e descansa. Mudar a altura ou o lado da vara tira esse apoio
   const me=i.el===undefined?1:Math.hypot(i.el-this.me,i.l-this.ml);if(i.el!==undefined){const k=h/2.5;this.me+=(i.el-this.me)*k;this.ml+=(i.l-this.ml)*k}
   this.apoio=clamp(this.apoio+h*(tr.a?0:me<.12?(ativo?.1:.32):-(me-.12)*5),0,1);const ap=this.apoio;
   if(V&&this.el0!==undefined){const k=Math.min(1,h*12);this.vy+=(clamp((i.el-this.el0)/h,-4,4)-this.vy)*k;this.vx+=(clamp((Math.abs(i.l)-Math.abs(this.l0))/h,-4,4)-this.vx)*k;this.vs=Math.hypot(Math.max(0,this.vy),Math.max(0,this.vx))}
   // velocidade da ponta da vara na mão, em rad/s. Na batida de cabeça a boca já está sendo puxada de um lado para o outro: vara andando ali rasga (peixe maior tem boca mais dura)
   if(i.el!==undefined){const w=this.el0===undefined?0:Math.hypot(i.el-this.el0,i.l-this.l0)/h;this.vw+=(Math.min(w,4)-this.vw)*Math.min(1,h*12);this.el0=i.el;this.l0=i.l}
   // travado: puxar a vara ou rodar a manivela abre o furo do anzol. Um descuido quase não custa; errar uma vez atrás da outra rasga cada vez mais depressa, e acertar uma apaga quase tudo. 'abre' é cada pedaço que cede: ouve-se e sente-se
   if(V&&tr.a&&T>1){const m=h*clamp((tr.s-PERDOA)*5,0,1)*(Math.max(0,this.vs-LENTA)*VARA+(i.rec?.8:0)),x=m*V.k*this.dev*(.1+tr.e)*this.gasta*this.gasta*this.tei*Math.min(1.4,T/Math.max(this.Fc,this.piso))*(.6+.4*this.stam)/(Math.max(.7,Math.pow(this.Tc/5,1.7))*Math.max(.8,sp.boca)*this.firme);tr.x+=m;this.ras+=x;const g=tr.g+x/this.dev;if(Math.floor(g*14)>Math.floor(tr.g*14))this.ev.push('abre');tr.g=g;tr.n+=x}
   if(sp.bat=='soco'&&this.bt.k>0&&T>1){const x=h*RASGA*this.gasta*Math.max(0,this.vw-.3+(i.rec?1.2:0))*Math.min(1.4,T/Math.max(this.Fc,this.piso))*(.25+.75*this.stam)/(Math.max(.7,Math.pow(this.Tc/5,1.35))*Math.max(.8,sp.boca)*this.firme);this.ras+=x;this.rs+=x}
   // --- o verde: a força que cansa este peixe agora. Baixa com o cansaço, sobe quando ele corre, passeia no troféu
   this.ond+=h*(.5+.12*this.g);const x=Math.max(0,this.g-1.2),cen=this.Fc*(.6+.4*this.stam)*(ativo?1.04:.86)*(1-.09*mais+.12*menos)*(1+Math.sin(this.ond)*.07*x+Math.sin(this.ond*2.3)*.03*x),la=this.Fc*this.lar*(1+.3*(1-this.stam))*(1+.22*mais-.3*menos)*(1-.45*ap);
   const k=Math.min(1,h*3),piso=A?this.piso:0;this.lo+=(cen-la-this.lo)*(this.lo?k:1);this.hi+=(Math.max(piso,cen+la)-this.hi)*(this.hi?k:1);const q=(T-this.lo)/(this.hi-this.lo);
   this.az=Math.min(this.lim0*(A?.042:.055),this.lo*(A?.45:.5));this.cor=T<this.az?'a':q<0?'b':q<=1?'v':'c';
   const para=A&&(this.preso||this.cola);
   if(this.cor=='v'){const x=-.12*(1+ap*this.tei)+1.5*q*(1-.85*ap);this.stam-=para?-h*.25/this.Tc:h*x*(x>0?this.cafe:1)/this.Tc*(A&&this.plano=='roda'?.45+Math.min(.75,1.3*mais):1-.75*this.torc)*(1+.75*mais)*(1-.6*menos)*(A&&this.plano=='dispara'?.55+.1*this.g:1)*(tr.z?1+FIRME*tr.z*(this.vs<.2&&!i.rec&&!(i.el<.5)?i.apoia||1:-.4):1);this.tV+=h;this.med.v+=h}else if(q<0)this.stam+=h*(.16+.22*clamp(-q,0,1))/this.Tc*(ativo?.5:1.2)*(1+menos)*(A&&this.mi<.06?.5:1);
   this.stam=clamp(this.stam,0,1);
   // fôlego gasto não volta inteiro: quem já foi ao fim, ou está há muito tempo na linha, só junta força para arrancadas curtas. Passados uns 5 minutos nem isso (exa, ajuste do jogo): ele vem de lado, sem abrir as nadadeiras, e o que falta é trazer
   if(A){this.mi=Math.min(this.mi,this.stam);this.exa=this.mi<.05?clamp((this.t-300)/200,0,1):0;this.stam=Math.min(this.stam,.3+.9*this.mi,this.exa?.3-.2*this.exa:Math.max(.3,1.15-this.t/this.Tc/9))}
   // --- o que se estraga
   // frouxa por um instante não é nada; quanto mais tempo seguido, mais o anzol dança no furo
   if(this.cor=='a'){this.tz+=h;this.sol+=sp.solta?h*sp.solta*(.3+this.tz*1.4):h*Math.min(1.7,.1+this.tz*.75)*(.8+this.sac)/(9*this.firme*sp.furo*this.fundura)*(this.preso?.12:this.cola?.35:A&&this.plano=='entregue'?.3:1)*(i.rec?1-.24*clamp(this.g-1.5,0,1):1);this.med.f+=h}else{this.tz=Math.max(0,this.tz-h*4);if(sp.solta)this.sol=Math.max(0,this.sol-h*.6)}
   if(q>1)this.ras+=h*(T-this.hi)/(A?Math.max(this.Fc,this.piso):this.Fc)*.26/(sp.boca*this.firme);
   if(T>this.anz)this.abre+=h*(T-this.anz)*.12*MANIVELA/this.man;
   this.raspa=0;for(const c of this.coisas){const e=Math.hypot(c.x-p[0],c.z-p[2]);if(e<c.r+.7){this.raspa=1;this.enr+=h;this.come('toco',h*.045*this.gasta/this.lin.abr*(.35+T/this.lim0))}}if(!this.raspa)this.enr=Math.max(0,this.enr-h);
   // linha no casco: peixe embaixo do barco com a vara do outro lado
   if(p[1]<-.7&&this.dh<3&&T>3&&Math.abs(gira(b-Math.atan2(p[0],p[2])))>.9&&(!A||Math.hypot(dx,dz)>2.4)){this.raspa=2;this.come('casco',h*.03*this.gasta/this.lin.abr)}
   if(T>this.lim*.88)this.come('limite',h*.025*this.gasta);if(A)this.manias(h,T,D,u);this.lim=this.lim0*(1-this.desg)*(1-.5*this.torc)*(1-COCA*this.coca);
   // --- força do peixe
   if(!tr.a&&(this.tp-=h)<=0&&!this.ar&&!this.preso&&!this.cola)this.escolhe();const P=PLANO[this.plano],pi=this.plano;
   if(pi=='raiz'){const c=this.perto();if(c)this.alvo=Math.atan2(c.x-p[0],c.z-p[2])}
   // pressão do lado certo vira a cabeça dele para o barco e encurta a corrida; do lado errado, embala
   const vira=pi=='casco'?Math.max(5,sp.giro):sp.giro*(1-.45*mais);this.psi+=clamp(gira(this.alvo-this.psi)*3,-vira,vira)*h;if(ativo&&mais>.1&&pi!='casco'){const gi=mais*clamp(T/this.Fc,0,1.3)*(1.3-.6*this.stam)*(pi=='dispara'?.4:pi=='roda'?.5:1);this.psi-=Math.sign(ht)*gi*1.5*h;this.alvo-=Math.sign(ht)*gi*.5*h;this.tp-=h*gi*.7}
   let W=0,F=this.Fc*P.esf*(this.imp||1)*(pi=='casco'?Math.max(1,.5+.6*this.stam):pi=='ultima'?Math.max(.7,.4+.6*this.stam):.38+.62*this.stam)*(1+.25*menos);
   // desce junto ao casco, some da borda e passa. A linha fica em pé; com a vara do lado em que ele sai, ela não raspa
   if(pi=='casco'){const c=this.C||[0,0,0],u=this.rasante?1:0,X=c[0]+this.dest[0]*u-p[0],Z=c[1]+this.dest[1]*u-p[2];this.alvo=Math.atan2(X,Z);this.pit=p[1]>-1.7?-.8:p[1]<-2.6?.3:0;if(this.dh<1&&p[1]<-1)this.rasante=1;if(u&&(Math.hypot(X,Z)<1||this.dh>3.4))this.tp=0}
   // peixe de pedra põe tudo no começo, para chegar na toca; depois disso, só pesa
   if(sp.cedo)F*=.84+(sp.cedo-.84)*Math.exp(-this.t*this.t/60);
   if(A){if(pi=='toca'&&this.toca){const c=this.toca,X=c[0]-p[0],Z=c[2]-p[2],H=Math.hypot(X,Z);this.alvo=Math.atan2(X,Z);this.pit=Math.atan2(c[1]-p[1],Math.max(.6,H));if(!this.preso&&H<.9&&p[1]<c[1]+1){this.preso=h;this.pz=this.sl=0;this.nt++;this.ev.push('tocou')}}
    // em volta do barco: aponta de lado e corrige para ficar no mesmo raio; sobe e desce enquanto roda
    else if(pi=='roda'){const a=Math.atan2(p[0],p[2]);this.alvo=a+this.side*(1.5708+clamp((this.dh-sp.raio)*.3,-.9,.5));this.pit=clamp((-Math.min(this.fundo*.75,6.5)*(.6+.4*Math.sin(this.ond*1.3))-p[1])*.35,-.7,.7)}
    else if(pi=='gruda'&&!this.cola&&p[1]<.35-this.fundo){this.cola=h;this.pz=this.sl=0;this.ev.push('grudou')}
    else if(pi=='pulsa'){this.pf+=h*sp.pulsa*6.2832;const o=Math.sin(this.pf);F*=o>0?.5+1.5*o:.12;if(o>0&&Math.sin(this.pf-h*sp.pulsa*6.2832)<=0)this.ev.push('jato')}
    if(this.preso||this.cola)F=0;else if(V&&tr.z){W=tr.z*Math.min(this.Fc*PESO*(.38+.62*this.stam),T+ARRASTA*this.Fc,this.hi*.93);F*=1-tr.z}}
   let ay=0,pit=this.pit;if(this.ar)W=0;
   if(this.ar){this.ar-=h;const w=clamp((this.arT-this.ar-.3)/.15,0,1)*(.35+.65*Math.abs(Math.sin(this.fase*.5)));ay=-9.8;F=0;
    // fora da água a cabeça sacode solta: linha esticada ali é tranco na linha e no anzol
    if(w&&T>this.lim*.22){this.ras+=h*.45*(T/this.lim)/(sp.boca*this.firme);if(T*(1+(A?.4:.7)*w)>this.lim){this.desg+=.02;return this.acaba('salto')}}else this.tz=0;
    if(p[1]<0&&v[1]<0){this.ar=0;p[1]=-.05;v[1]*=.3;this.ev.push('cai');if(sp.serie&&this.stam>.2&&this.rnd()<sp.serie){this.vai('salta');this.tp=1.4}else{this.plano='descansa';this.tp=.5+this.rnd()*.8}}}
   else{if(pi=='salta'&&p[1]>-.35&&this.stam>.1){const V=(3.8+1.4*this.rnd())*(A?clamp(.72+.16*this.g,.7,1.25):1);v[1]=V*(.75+.25*this.stam);this.ar=this.arT=2*v[1]/9.8;this.ev.push('salto');if(A)this.stam-=.03+.2/this.Tc}
    if(p[1]>-.4&&pit>0&&pi!='salta')pit=0;if(p[1]<-this.fundo+.5&&pit<0)pit=0}
   const cw=this.ar?0:(ativo?this.cd:this.cm*(1-.55*this.exa))*(sp.pano&&v[0]*u[0]+v[1]*u[1]+v[2]*u[2]<0?1+(sp.pano-1)*this.gasta*this.tei:1)*(V&&v[0]*u[0]+v[1]*u[1]+v[2]*u[2]<0?1+(PAREDE-1)*tr.z:1),cp=Math.cos(pit),ar2=cw?.7+.85*this.m*(ativo?.3:1):0,wx=v[0]-(i.vx||0),wz=v[2]-(i.vz||0),sv=Math.hypot(wx,v[1],wz),m=this.m;
   v[0]+=((F*Math.sin(this.psi)*cp-cw*sv*wx-ar2*wx)-(T-W)*u[0])/m*h;v[1]+=((F*Math.sin(pit)-cw*sv*v[1]*1.4-3*v[1]*(cw?1:0))-(T-W)*u[1]*(this.ar?.35:1))/m*h+ay*h;v[2]+=((F*Math.cos(this.psi)*cp-cw*sv*wz-ar2*wz)-(T-W)*u[2])/m*h;
   // sem linha puxando para cima, ele volta para a fundura de que gosta
   if(!A){if(!this.ar&&ativo&&pi!='salta')v[1]+=(-this.fundo*.7-p[1])*.12*h}else{if(!this.ar&&ativo&&!/salta|roda|toca|gruda/.test(pi))v[1]+=clamp(-this.casa*(1-this.inch)-p[1],-6,6)*.12*h;
    // subiu do fundo: a bexiga incha e não desincha. Daí em diante ele boia
    if(this.gk&&!this.preso){this.inch=Math.max(this.inch,this.gk*clamp(1+p[1]/this.fundo-.35,0,1)/.65);if(this.inch>.12&&!this.ar){v[1]+=this.inch*.55*h;if((this.tg-=h)<0){this.tg=.5+this.rnd()*.9;this.ev.push('gas')}}}
    if(sp.afunda&&!this.ar)v[1]-=sp.afunda*this.Fc*(.3+.7*this.stam)*(this.fora>.3?.4:1)/m*h;if(this.preso||this.cola)v[0]=v[1]=v[2]=0}
   for(let k=0;k<3;k++)p[k]+=v[k]*h;
   if(p[1]<-this.fundo){p[1]=-this.fundo;if(v[1]<0)v[1]=0}if(!this.ar&&p[1]>-.1){p[1]=-.1;if(v[1]>0)v[1]=0}
   this.dh=this.longe();if(this.dh<1.7&&p[1]>-1.2){const c=this.C||[0,0,0],n=Math.hypot(p[0]-c[0],p[2]-c[1])||.01,e=(1.7+c[2])/n;p[0]=c[0]+(p[0]-c[0])*e;p[2]=c[1]+(p[2]-c[1])*e;this.dh=1.7}
   // --- perto do barco: viu o casco, última corrida
   if(this.dh<5.6&&p[1]>-4&&!(A&&(this.kg<.5||this.preso||this.cola))&&this.vistas<(this.g<1?1:this.g<2?2:3)&&this.t-(this.tv||-9)>5&&pi!='ultima'&&pi!='casco'&&this.stam<.8&&!this.ar&&!tr.a){this.vistas++;this.tv=this.t;
    // quem chega cansado e sem tranco pode vir de primeira. Trazido depressa, no vermelho ou ainda inteiro, ele acorda
    if(this.rnd()<clamp(1.08-2.6*this.jei+.5*this.stam+(this.ent>1.1?.25:0)+(q>1?.3:0),.3,1)){this.stam=Math.max(this.stam,.1+.05*this.g);this.ev.push('viu');this.vai(this.g>.8&&this.fundo>2.6&&this.rnd()<(sp.casco??.2)?'casco':sp.viu||'ultima')}else this.ev.push('calmo')}
   const tonto=this.stam<this.mole,el=D[1];this.gir+=h*(1.5+.5*Math.sin(this.ond*1.7));this.fora=clamp(this.fora+h*(tonto&&this.dh<3.3&&el>.55&&T>(A?Math.min(1.5,this.Fc*.15):1.5)?1.5:-1.8),0,1);if(this.fora>.05)p[1]+=(-.12-p[1])*h*3*this.fora;
   // peixe leve não precisa de rede: chegou perto, sobe na ponta da vara
   if(A&&this.kg<.5){this.ic=this.dh<3.5&&p[1]>-1.7&&tonto&&T>0?this.ic+h:Math.max(0,this.ic-h);if(this.ic>.45)return this.acaba('pegou')}
   // --- como acaba
   if(T>this.lim)return this.acaba(this.preso?'raiz':this.torc>.3?'torceu':this.corte>.12?'cortou':this.desg+COCA*this.coca>.2?'puida':'estourou');if(this.abre>1)return this.acaba('abriu');if(this.ras>1)return this.acaba('rasgou');if(this.sol>1)return this.acaba('soltou');if(this.enr>5)return this.acaba('raiz');if(this.L>this.car)return this.acaba('acabou');return null}
  // o que só acontece com os perfis de perfis.js. D é a direção da vara, u a da linha
  manias(h,T,D,u){const s=this.sp,Fc=this.Fc,st=this.stam,sai=(e,n)=>{this.preso=this.cola=0;this.ev.push(e);this.vai(n)};
   // dentro da toca: linha frouxa e ele sai sozinho; puxão de lado arrasta; puxar reto só rala na pedra, e uma hora ele se cansa de lá. D contra u: o quanto a vara está de lado
   if(this.preso){this.preso+=h;this.raspa=1;this.come('toco',h*.03*this.gasta/this.lin.abr*clamp(T/this.lim0,0,1));const n=Math.hypot(D[0],D[2])||1,m=Math.hypot(u[0],u[2])||1,l=Math.abs(D[0]*u[2]-D[2]*u[0])/n/m;
    this.pz+=T<Math.max(1,Fc*.2)?h:-h*.4;this.sl+=l>.42&&T>Fc*.5?h*(l>.7?1.3:1):T>Fc*1.25?h*.35:-h*.4;if(this.pz<0)this.pz=0;if(this.sl<0)this.sl=0;
    if(this.pz>2.6+st||this.sl>1.5+st*.7||this.preso>14){if(this.w.toca)this.w.toca*=.4;sai('saiu',st<.3?'descansa':'lado')}}
   // grudado: o puxão firme por um instante descola; na pausa ele relaxa e levanta. Uma hora ele mesmo muda de lugar
   if(this.cola){this.cola+=h;const f=Fc*(.95+.4*st);this.pz=T<Fc*.35?this.pz+h:Math.max(0,this.pz-h*.6);this.sl=T>f&&!this.tr.a?this.sl+h:Math.max(0,this.sl-h*.5);if(this.sl>.45||this.pz>2.4||this.cola>s.cola*(this.g<.7?.4:1))sai('descolou','plana')}
   // rolando com a linha esticada torce; com pouca força ela destorce sozinha, e um pouco também quando corre no freio
   if(s.gira){if(this.plano=='gira'&&T>Fc*.28)this.torc+=h*s.gira*(.45+.55*st)*this.rola/s.cabF;else if(T<Fc*.42)this.torc-=h*.42;else if(this.sai>.3)this.torc-=h*.12;this.torc=clamp(this.torc,0,1)}
   // lula: nuvem de tinta e um arranco, logo que sente o anzol e depois de tempos em tempos
   if((this.tin-=h)<0&&st>.12){this.tin=7+this.rnd()*8;this.arr=1.25;this.ev.push('tinta');this.vai('pulsa')}
   // dente: corta na cabeçada, conforme a força
   if(s.dente&&!this.lin.aco){const c=h*s.dente*.1*this.gasta*(.12+this.sac)*clamp(T/Fc,0,1.6);this.come('dente',c);const a=this.corte;this.corte+=c;if(Math.floor(this.corte*14)>Math.floor(a*14))this.ev.push('dente')}}
  // trava e larga em tempos que ninguém adivinha. No ar, na toca ou exausto ele não trava
  trava(h,V){const q=this.tr;if(this.ar||this.preso||this.stam<.1){if(q.a){q.a=0;if(!this.preso)this.ev.push('largou')}q.t=Math.max(q.t,1)}
   else if((q.t-=h)<=0){const r=(q.a=q.a?0:1)?V.on:V.off;if(!q.a)q.e=q.x>ERROU?q.e+1:q.e*.2;q.s=q.x=0;q.t=r[0]+this.rnd()*(r[1]-r[0]);if(q.a&&PASSIVO.test(this.plano))this.alvo=this.b;this.ev.push(q.a?'travou':'largou')}
   if(q.a)q.s+=h;q.z+=(q.a-q.z)*Math.min(1,h*4)}
  acaba(m){if(m!='pegou')this.causa=this.porque(m);this.fim=m;this.T=0;return m}
  // por que ele foi embora, para o diário. Só o que a conta mostrou; sem um motivo claro, fica incerto
  porque(m){if(m=='soltou')return this.tz>.8||this.tFro>.8?(this.firme<.5?'fraca':'frouxa'):this.firme<.5?'fraca':'incerto';if(m=='rasgou')return this.ras0>.35?'forte':this.tr.n>(this.ras-this.ras0)*.5?'travado':this.rs>(this.ras-this.ras0)*.5?'batida':'vermelho';
   if(m=='puida'||m=='estourou'){const g=this.gas,k=Object.keys(g).reduce((a,b)=>g[b]>g[a]?b:a);return g[k]>.08&&g[k]>(this.desg+COCA*this.coca)*.45?k:'incerto'}return''}
  // gasta a linha e guarda quem gastou
  come(k,q){this.desg+=q;this.gas[k]+=q}
  // manivela girando em falso: primeiro só torce, e isso volta. Acima da metade, cada volta também come a linha
  torce(k,q){const c=this.coca;this.coca=Math.min(1,c+q);this.gas[k]+=COCA*q;if(c>.5)this.come(k,q*.5*(c-.5)*2)}
  // o jeito de cada estilo mexer a linha, em metros a mais de linha esticada
  mexe(h){const s=this.sp,b=this.bt,q=this.sac,A=s.cabA+.03*this.g,r=this.rnd,k=s.bat,calma=PASSIVO.test(this.plano);if(this.ar||this.preso||this.cola)return Math.sin(this.fase)*q*A;b.t-=h;b.k-=h;
   if(k=='treme')return Math.sin(this.fase)*A*(calma?.7:1);
   if(k=='cauda')return Math.sin(this.fase)*A*(calma?.45:1)*(.55+.45*this.stam);
   if(k=='soco'){if(b.t<=0){if(b.n>0){b.n--;b.k=b.d=.12;b.a=A*(1.15+.5*r())*(.45+.55*this.stam)*(calma?.6:1);b.t=(.86+.28*r())/s.cabF;this.ev.push('soco')}else{b.n=3+(r()*3|0);b.t=(this.plano=='cabeca'?.6:1.2)+r()*(calma?1.6:.8)}}return b.k>0?b.a*Math.sin(b.k/b.d*Math.PI):0}
   if(k=='sacode'){if(b.t<=0){b.on=!b.on;b.t=b.on?.7+r()*.6:(this.plano=='cabeca'?.7:1.5)+r()*1.4;if(b.on&&!calma)this.ev.push('sacode')}if(!b.on||calma)return Math.sin(this.fase)*A*.12;const w=Math.sin(this.fase);this.psi+=Math.cos(this.fase)*2.6*h;return w*A*1.25*(.5+.5*this.stam)}
   if(k=='arranco'){if(b.t<=0){b.k=b.d=.08+r()*.12;b.a=A*(1.2+2*r())*(calma?.4:1);b.t=.12+r()*r()*1.1;if(!calma)this.ev.push('puxa')}return b.k>0?b.a*Math.sin(b.k/b.d*Math.PI):0}
   if(k=='volta'){const g=this.plano=='gira',a=this.tb,y=g?clamp(1-this.tp/this.tp0,0,1):0;this.tb+=h*this.rola*(g?.7+1.6*y:.6)*(.6+.4*this.stam);if(g&&Math.floor(this.tb)>Math.floor(a))this.ev.push('volta');const x=this.tb%1;return A*(g?1.2:.6)*((x<.78?x/.78:(1-x)/.22)-.5)}
   return Math.sin(this.fase)*q*A}
  // linha reserva: partiu entre a vara e a água, dá para pegar a ponta e emendar; o nó tira um pouco da força e sobram metros de linha frouxa. Cortada no dente, na pedra ou na toca, a ponta ficou lá embaixo: não há o que emendar
  emenda(){if(!EMENDA.test(this.fim))return false;if(this.fim=='acabou')this.car+=CARRETEL*.6;this.fim=null;this.causa='';this.desg=NO;this.coca=this.torc=this.enr=this.pat=0;for(const k in this.gas)this.gas[k]=0;this.lim=this.lim0*(1-NO);this.L=Math.max(this.L,this.d)+3;this.T=0;this.stam=Math.min(1,this.stam+.08);if(!this.ar)this.vai('corre');return true}
  // passaguá: 'pegou', ou o que deu errado. Errar assusta o peixe e mexe no anzol
  passagua(){if(this.fim)return null;if(this.dh>3.4)return'longe';const calmo=this.stam<this.mole+.02,cab=this.fora>.55&&Math.cos(this.gir)>(this.g<1?-.5:-.05);if(calmo&&cab){this.acaba('pegou');return'pegou'}
   this.ras+=calmo?.18:.32;if(!calmo||this.rnd()<.5){this.stam=Math.min(1,Math.max(this.stam,.12)+.03);this.vai('ultima')}this.fora=0;return calmo?'errou':'cedo'}
  ajusta(q){const a=this.freio;this.freio=clamp(this.freio+q*this.lim0,this.lim0*.03,this.lim0*.95);return this.freio!=a}
 }
 return{Briga,porte,PLANO,MANIVELA,gira,braco}})();
if(typeof module!='undefined')module.exports=BRIGA;
