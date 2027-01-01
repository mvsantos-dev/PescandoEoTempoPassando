// Barco a motor em marcha lenta (LEME): os barcos 1 a 4 saem do lugar. remo.js cuida do bote e chama este arquivo nos outros.
// O motor é uma força na popa do casco de verdade (casco.js); o leme desvia essa força para o lado. Nada escreve na posição.
// Parado, o barco fica preso no lugar como sempre foi (preso): a pesca, a briga e o balanço não mudam. Só anda com alguém no leme.
//   movel    o barco está solto?       gas -1 a 1   leme -1 (esquerda) a 1      andou  metros a motor nesta sessão
//   livre()     dá para pilotar agora? Sem linha na água, ou com as de corrico atrás do barco
//   larga()     a pessoa sai do leme e o barco segue em marcha, sem baixar a âncora (L.deriva), pelo que L.auto mandar. Devolve se saiu. Acaba ao pegar o leme, em zera() ou quando quem chamou põe L.deriva em 0: aí a âncora desce
//   corrico(x)  liga ou desliga o acelerador que fica onde parou (L.fica, de 0 a 1). roda(q)  sobe ou desce a marcha guardada num tranco: a roda do mouse
//   L.auto      função que pilota: devolve {g:-1 a 1, l:-1 a 1, s:0 ou 1}, num objeto novo a cada vez. Com w (rad/s), o barco gira parado, um motor para a frente e outro para trás
//   mestre(p,resto)  quem fica na roda durante a briga (bordo.js). p: o peixe, a partir do barco, nos eixos do mundo; resto: a linha que falta sair, de 0 a 1. Sem nada, ele larga a roda
//   fundo(X,Z)  metros de água num ponto do mundo, já com a maré: o mapa, o cenário do lugar ou, sem eles, o relevo do sonar
// Velocidades, tempos e forças: ajuste do jogo. A viagem pelo mapa continua a mesma e não passa por aqui.
const LEME=(()=>{
 const lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // v: marcha lenta cheia e re: marcha a ré (m/s). ta: segundos do acelerador; tl: segundos do leme de um lado ao outro. k: força do leme
 // lenta e viagem: rotação (rpm); cil, red, pas: cilindros, redução e pás; z: onde o motor fica. roda: onde o leme portátil é desenhado; vara: onde a vara descansa
 const B4=[null,
  {v:2.5,re:.9,ta:.9,tl:.7,k:1,lenta:850,viagem:4500,cil:3,red:2,pas:3,vol:.5,z:-2.2,leme:[.12,1.2,-1.5],ferro:[0,.75,2.5]},
  {v:2.5,re:.9,ta:1.2,tl:.8,k:1,lenta:700,viagem:4000,cil:6,red:2,pas:3,vol:.5,z:-3.6,leme:[0,1.75,-1],ferro:[0,.95,2.6]},
  {v:2.2,re:.7,ta:2.2,tl:1.4,k:1.05,lenta:600,viagem:1600,cil:6,red:3,pas:4,vol:.55,z:-4.4,corte:270,leme:[0,2.6,-2.3],ferro:[.1,2,4.1]},
  {v:1.8,re:.6,ta:4.5,tl:2.6,k:1.25,lenta:450,viagem:750,cil:8,red:4,pas:4,vol:.5,z:-15,corte:180,leme:[0,6.2,-2.5],ferro:[0,5.1,9.5]}];
 B4[5]=null;   // a canoa não tem motor
 // >>> oceanica: B4[6]={...};
 B4[6]={v:3.6,re:1.5,ta:1.8,tl:1,k:1.1,lenta:650,viagem:2100,cil:6,red:2,pas:4,vol:.55,z:-5.6,corte:320,leme:[0,4.02,-2],ferro:[0,2.3,6.6]};
 // <<< oceanica
 const VOLTA=700,PRENDE=.07;                                      // metros do ponto de chegada até o rumo começar a voltar sozinho; velocidade em que a âncora prende (m/s)
 const L={gas:0,leme:0,roda:0,deriva:0,fica:0,gira:0,gw:0};let pico=0,rumo=null,preso=true,desce=false,tp=0,re=false,tre=0,andou=0,rastro=0,rpm=0,som=0,liga=0,raspou=0,dica=0,pega0=0,calado=1e5;
 // na:  a pessoa está na cabine ou na ponte (bordo.js) e pilota pela roda de lá
 const na=()=>typeof BORDO!='undefined'&&BORDO.dentro,pode=()=>!FB().remo&&fpOn()&&!G.remoto,movel=()=>pode()&&!preso&&G.st!='menu';

 // ---------- Fundo ----------
 function fundo(X,Z){if(MARGEM.on)return MARGEM.fundo(X-OFF.x,Z-OFF.z);if(typeof CENARIO!='undefined'){const f=CENARIO.fundo(X,Z);if(f!==null&&f!==undefined)return f+(tide.h||0)}
  if(typeof RELEVO!='undefined'){const f=RELEVO.fundo(X,Z);if(f!==null)return f+(tide.h||0)}
  let f=PESCA.fundo?PESCA.fundo(X-OFF.x,Z-OFF.z):20;for(const c of LUGAR.coisas||[])f=Math.min(f,.4+Math.max(0,Math.hypot(X-c.x,Z-c.z)-c.rc)*.35);return f}
 // lugares do casco que podem encostar: [metros para a proa, meia largura]. Uma fila de círculos da popa à proa
 let cas=null,casB=-1;function casca(){if(casB==S.boat)return cas;casB=S.boat;const b=B3[S.boat],n=Math.max(3,Math.ceil((b.zf-b.za)/(2*b.b)));cas=[];for(let i=0;i<n;i++){const u=i/(n-1),z=b.za+b.b*.8+(b.zf-b.za-b.b*1.3)*u;cas.push([z,Math.max(.35,hbf(b,z)*.95)])}return cas}
 // a quilha sobe no fundo raso: a ladeira empurra de volta para a água funda e segura quem insiste. De ré, sai sozinho
 function raso(B){const b=B.b,D=B.m0,e=2.5;let n=0;for(const[z,h]of casca()){if(z!=cas[0][0]&&z!=cas[cas.length-1][0]&&z!=cas[cas.length>>1][0])continue;const p=FP.casco([0,-B.T,z]),X=p[0]+OFF.x,Z=p[2]+OFF.z,pen=-fundo(X,Z)-p[1]+.25;if(pen<=0)continue;
   let gx=fundo(X+e,Z)-fundo(X-e,Z),gz=fundo(X,Z+e)-fundo(X,Z-e);const g=Math.hypot(gx,gz);if(g<1e-4){gx=-Math.sin(B.h);gz=-Math.cos(B.h)}else{gx/=g;gz/=g}
   const vx=B.vx+B.w*p[2],vz=B.vz-B.w*p[0],v=vx*gx+vz*gz,q=Math.min(pen,.6),F=D*(3.4*q+(v<0?-v*1.6*Math.min(1,q*5):0));n+=q;B.forca(p[0],p[1]-B.y,p[2],gx*F-vx*D*.12*q,D*Math.min(q,.3)*1.5,gz*F-vz*D*.12*q)}
  if(n>.12&&raspou<=0){raspou=4;SND.toc(1.6);SND.raspa&&SND.raspa()}return n}
 // longe do ponto de chegada o mar traz a proa de volta: primeiro um palpite no leme, depois uma corrente
 function casa(B,dt){if(MARGEM.on){const A=MARGEM.AREA,l=Math.max(0,A[0]-OFF.x)-Math.max(0,OFF.x-A[1]),m=Math.max(0,A[2]-OFF.z)-Math.max(0,OFF.z-A[3]);if(l||m)B.forca(0,0,0,l*.07*B.m0,0,m*.07*B.m0);return}
  const r=Math.hypot(OFF.x,OFF.z);if(r<VOLTA)return;const k=(r-VOLTA)/200,a=Math.atan2(-OFF.x,-OFF.z)-B.h,d=Math.sin(a)+(Math.cos(a)<0?Math.sign(Math.sin(a)||1)*.6:0),N=lim(d,-1,1)*Math.min(1,k)*.34*(B.I6+B.A6)*(B.w*d>.12?0:1);
  // binário: duas forças iguais e contrárias, uma na proa e outra na popa
  const s=Math.sin(B.h),c=Math.cos(B.h),z=B.b.zf,f=N/(2*z);B.forca(s*z,0,c*z,c*f,0,-s*f);B.forca(-s*z,0,-c*z,-c*f,0,s*f);
  if(k>1){const q=B.m0*.5*Math.min(3,k-1)/r;B.forca(0,0,0,-OFF.x*q,0,-OFF.z*q)}}

 // ---------- Comando ----------
 // o mesmo do remo: W acelera, A e D viram, S freia e depois dá ré. Dedo no meio da tela anda; nos lados, vira. O celular manda G.rema, G.giro e G.freia
 const livre=()=>G.st=='idle'||G.st=='corrico';
 function comando(dedos,dt){if(G.st=='corrico')return alavanca(dedos,dt);const o={g:0,l:0,s:0};if(G.modal||!livre())return o;if(keys.w)o.g=1;if(keys.a)o.l-=1;if(keys.d)o.l+=1;if(keys.s)o.s=1;let t=0;
  for(const p of dedos.values())if(!p.olha&&performance.now()-p.t>130){t=1;o.g=1;if(!p.r)o.l-=1;if(!p.l)o.l+=1}
  if(G.rema&&G.freia){o.s=1;return o}if(G.rema&&!t&&!dedos.size){o.g=1;o.l=G.giro||0}
  o.l=lim(o.l,-1,1);if(!o.g&&!o.s&&o.l)o.g=.45;
  // cena pronta: o barco anda sozinho até a pessoa mexer em qualquer comando
  if(L.auto){if(o.g||o.s||o.l)L.auto=null;else return L.auto()}return o}
 // No corrico o acelerador é a alavanca de um barco de verdade: fica onde parou. W ou segurar sobe, S ou puxar para baixo desce, e virar não mexe na marcha. Três minutos com o botão apertado cansariam a mão
 // dedo ou botão do mouse: no meio sobe; parado num lado vira para lá; arrastado, o lado vira e para baixo desce. p.cx e p.cy: onde ele está agora
 const SOBE=.55,DESCE=.7;let olhos=null;
 if(typeof window!='undefined')addEventListener('pointermove',ev=>{const p=olhos&&G.st=='corrico'&&olhos.get(ev.pointerId);if(!p||p.olha)return;p.cx=ev.clientX;p.cy=ev.clientY;/* quem dirige com o dedo não vira a vista junto */if(ev.pointerType!='mouse'&&performance.now()-p.t>130)ev.stopPropagation()},true);
 if(typeof window!='undefined')addEventListener('wheel',ev=>{if(G.st=='corrico'&&NAV.remo&&!G.modal&&ev.deltaY)roda(-Math.sign(ev.deltaY))},{passive:true});
 function roda(q){if(G.st!='corrico'||L.auto)return;L.fica=lim(L.fica+q*.125,0,1);SND.dente(L.fica*.5)}
 function alavanca(dedos,dt=1/120){const o={g:0,l:0,s:0};olhos=dedos;if(G.modal)return o;let s=keys.w?1:0,d=keys.s?1:0,piso=0;if(keys.a)o.l-=1;if(keys.d)o.l+=1;
  for(const p of dedos.values())if(!p.olha&&performance.now()-p.t>130){const x=(p.cx??p.x)-p.x,y=(p.cy??p.y)-p.y,m=Math.min(innerWidth,900);if(y>46&&y>Math.abs(x)*.8)d=1;else if(Math.abs(x)>24)o.l+=lim((x-Math.sign(x)*18)/(m*.16),-1,1);else if(p.l&&p.r)s=1;else o.l+=p.r?1:-1}
  // celular: inclinar vira sem apertar nada. Apontar para baixo desce até a marcha de passeio, e com o botão seguro, até parar: assim a mão que descansa no colo não para o barco
  if(G.cel&&!dedos.size){if(G.freia){d=1;piso=G.rema?0:.45}else if(G.rema)s=1;if(!o.l)o.l=Math.abs(G.giro||0)<.12?0:G.giro}else if(G.rema&&!dedos.size)s=1;
  o.l=lim(o.l,-1,1);if(L.auto){if(s||d||o.l){L.auto=null;L.fica=lim(L.gas,0,1)}else return L.auto()}
  if(d){if(L.fica>piso)L.fica=Math.max(piso,L.fica-DESCE*dt)}else if(s)L.fica=Math.min(1,L.fica+SOBE*dt);
  o.g=L.fica;
  // já em ponto morto e ainda puxando: segura o barco com a ré, sem andar para trás por cima das linhas
  if(d&&!piso&&L.fica<=0){const B=FP.barco;if(B&&(B.vx-B.wx)*Math.sin(B.h)+(B.vz-B.wz)*Math.cos(B.h)>.15)o.s=1}return o}
 // ao soltar as linhas vale a marcha de há pouco: quem largou o botão para tocar em "Soltar linhas" não fica parado
 function corrico(x){L.fica=x?lim(Math.max(L.gas,pico,.55),0,1):0}
 // no leme ou na vara. A âncora sobe e desce junto: quem volta a pescar encontra o barco parado. Com linha de corrico na água ela não desce: o barco fica em ponto morto
 const puxando=()=>typeof CORRICO!='undefined'&&CORRICO.on;
 function modo(x){if(x){if(!na()&&typeof BORDO!='undefined'&&BORDO.vai)BORDO.vai(0,1);if(preso){preso=false;ferro(true)}desce=false;tp=0;liga=1;pega0=0;L.deriva=0;L.fica=0}else{L.fica=0;if(puxando()){L.deriva=1;desce=false;tp=0}else if(!L.deriva){desce=true;tp=0}}}
 const larga=()=>{if(!pode()||preso)return false;L.deriva=1;if(NAV.remo)NAV.modo(false);if(NAV.remo){L.deriva=0;return false}desce=false;tp=0;return true};   // com janela aberta ou linha de pesca na água a pessoa não sai do leme, e nada muda
 function ferro(sobe){const b=B3[S.boat],p=FP.casco([0,0,b.zf*.92]),f=fundo(p[0]+OFF.x,p[2]+OFF.z);if(f>90)return;const k=FB().porte;if(sobe){SND.toc(2);SND.plop();SIN.anel(p[0]+OFF.x,p[2]+OFF.z,.8+k*.3,1.6)}else{SND.plop();SND.agua(1);SND.toc(1.4);SIN.anel(p[0]+OFF.x,p[2]+OFF.z,1.2+k*.5,2,1);SIN.espuma(p[0]+OFF.x,p[2]+OFF.z,.4+k*.15,1.6)}}
 // âncora pedida no leme: desce e segura; de novo, sobe
 function ancora(){if(puxando())return;if(preso){preso=false;desce=false;ferro(true)}else desce=!desce;tp=0}

 // ---------- O mestre ----------
 // Mantém a popa virada para o peixe e dá ré quando a linha está no fim. Barco fundeado só puxa a âncora se for preciso sair do lugar: com o peixe passando do lado do barco (FUNDEADO), ou com a linha no fim. Senão cada peixe miúdo levantaria o ferro e ligaria o motor. No fim da briga ela desce de novo.
 // GIRO: o máximo que ele pede; com a onda somando, a média fica em 4 graus por segundo. ABRE e FECHA: quanto o peixe sai da popa para ele começar a corrigir e até onde corrige (rad). RESTO: a ré só vem com menos disso de linha. PERTO: com o peixe a tantos metros da popa ele não mexe no barco. Ajuste do jogo
 const GIRO=.063,ABRE=.3,FUNDEADO=1.2,FECHA=.07,RESTO=.25,PERTO=7;let me=null;
 // nada em volta a menos de r metros do ponto f da quilha?
 const vazio=(f,r)=>!bate(OFF.x,OFF.z,FP.barco.h,[[f,r]]);
 function mestre(p,resto=1){const sai=()=>{const f=me;me=null;if(f&&L.auto===f.f){L.auto=null;if(!puxando())L.deriva=0}};if(!p||!pode()||NAV.remo||!FP.barco||me&&!preso&&L.auto&&L.auto!==me.f){sai();return false}if(!me){if(L.auto)return false;me={v:0,re:0,w:0,la:0,t:-9,roda:1,tras:1};me.f=()=>({g:0,l:0,s:me?me.re:0,w:me?me.w:0})}
  const b=B3[S.boat],h=FP.barco.h,s=Math.sin(h),c=Math.cos(h),x=p[0]*c-p[2]*s,z=p[0]*s+p[2]*c,e=Math.atan2(-x,-z),a=Math.abs(e),d=Math.hypot(x,z-b.za);
  if(G.t-me.t>.4||G.t<me.t){me.t=G.t;me.roda=vazio((b.za+b.zf)/2,(b.zf-b.za)/2+1.3);const q=FP.casco([0,0,b.za-9]);me.tras=vazio(b.za-7,7)&&fundo(q[0]+OFF.x,q[2]+OFF.z)>2.5}
  me.v=d<PERTO||a<FECHA||!me.roda?0:a>(preso&&resto>RESTO?FUNDEADO:ABRE)?1:me.v;if(!(a>2.6&&me.la))me.la=Math.sign(e);me.w=me.v?me.la*lim(a*.7,.012,GIRO):0;
  // ré: só na direção do peixe, com ele longe, e enquanto faltar linha
  me.re=resto<(me.re?RESTO:RESTO-.02)&&a<.6&&d>25&&me.tras?1:0;
  if(preso&&(me.v||me.re)){preso=desce=false;tp=0;ferro(true)}if(!preso){L.auto=me.f;L.deriva=1}return true}
 // binário na quilha até o barco girar a w
 function torce(B,w){const N=(B.I6+B.A6)*lim((w-B.w)*3+w*AGUA_W,-.25,.25),s=Math.sin(B.h),c=Math.cos(B.h),z=B.b.zf,f=N/(2*z);B.forca(s*z,0,c*z,c*f,0,-s*f);B.forca(-s*z,0,-c*z,-c*f,0,s*f)}
 const AGUA_W=.75;   // quanto da força do giro a água come (medido em testes/corrico.js)

 // ---------- Forças do passo ----------
 function fisica(dt,B,no,e,dedos){const m=B4[S.boat],h=B.h,s=Math.sin(h),c=Math.cos(h),D=B.m0,rx=B.vx-B.wx,rz=B.vz-B.wz,u=rx*s+rz*c,q=no&&e>.9?comando(dedos,dt):!no&&L.deriva&&L.auto?L.auto():{g:0,l:0,s:0};raspou-=dt;pico=Math.max(q.g,pico-dt*.12);if(!no&&!desce&&!preso&&!L.deriva){desce=true;tp=0}
  if(no&&preso&&(q.g||q.s)){q.g=q.s=0;if(!dica){dica=1;toast('A âncora está na água. Olhe para ela na proa e aperte E para puxar.')}}
  tre=q.s&&u<.15?tre+dt:q.s?tre:0;re=q.s&&tre>.35;if(q.s)q.g=re?-1:u>.1?-1:0;
  // leme solto com o motor puxando: quem pilota segura o rumo com pouco leme. Sem isso o vento virava a lancha dezenas de graus em meio minuto
  if(q.g>0&&Math.abs(q.l)<.05&&(MARGEM.on||Math.hypot(OFF.x,OFF.z)<VOLTA)){if(rumo===null&&Math.abs(B.w)<.06)rumo=h;const e=rumo===null?0:rumo-h;q.l=lim(Math.atan2(Math.sin(e),Math.cos(e))*1.8-B.w*2.2,-.5,.5)}else rumo=null;
  // o acelerador e o leme têm peso: barco grande demora
  L.gas+=lim(q.g-L.gas,-dt/m.ta*1.6,dt/m.ta);L.leme+=lim(q.l-L.leme,-dt/m.tl*2,dt/m.tl*2);L.roda=L.leme*2.4;if(Math.abs(L.gas)<.004&&!q.g)L.gas=0;
  if(preso){L.gas=L.gira=L.gw=0;return}
  const V=L.gas>0?m.v:re?m.re:1.7,T=D*(.1*V+.17*V*V)*L.gas,a=L.leme*.6,z=B.b.za*.95,y=-B.T*.55,F=T*Math.cos(a),S1=-(T*Math.sin(a)*m.k+D*.32*u*Math.abs(u)*L.leme*m.k*.55);
  if(T||L.leme){const p=FP.casco([0,y,z]);B.forca(p[0],p[1]-B.y,p[2],F*s+S1*c,0,F*c-S1*s)}
  // âncora descendo, ou motor segurando onde ela não alcança: freia cada vez mais até prender
  if(desce){tp+=dt;const k=D*Math.min(2.2,.35+tp*.16);B.forca(0,0,0,-B.vx*k,0,-B.vz*k);B.wb*=1-Math.min(.5,dt*(.6+tp*.2));if(L.gas>-.02&&Math.abs(L.gas)<.02&&(Math.hypot(B.vx,B.vz)<PRENDE&&Math.abs(B.w)<.02||tp>16)){preso=true;desce=false;L.gas=0;B.vx=B.vz=B.w=B.wb=0;ferro(false)}}
  {const w=q.w||0;L.gira+=(Math.min(1,Math.abs(w)/GIRO)-L.gira)*Math.min(1,dt*2);if(q.w!==undefined){L.gw+=lim(w-L.gw,-.05*dt,.05*dt);torce(B,L.gw)}else L.gw=0}
  raso(B);casa(B,dt)}
 // depois do passo do casco: pedra, cais e navio param o barco; o que sobra é o quanto ele andou
 function anda(dt,B){const h=B.h,s=Math.sin(h),c=Math.cos(h);let dx=B.dx,dz=B.dz;const b=bate(OFF.x+dx,OFF.z+dz,h);
  if(b){dx+=b[0];dz+=b[1];const n=Math.hypot(b[0],b[1]),k=(B.vx*b[0]+B.vz*b[1])/n;if(k<0){if(k<-.25&&raspou<=0){raspou=1.5;SND.toc(-k*2);SND.creak()}B.vx-=b[0]/n*k*1.15;B.vz-=b[1]/n*k*1.15;B.wb*=.9}}
  const v=Math.hypot(B.vx-B.wx,B.vz-B.wz);andou+=NAV.remo||L.deriva&&L.auto?Math.hypot(dx,dz):0;esteira(dt,B,v,s,c);return[dx,dz]}
 function bate(x,z,h,C=casca()){if(MARGEM.on)return MARGEM.bate(x,z,h,C);let bx=0,bz=0;const s=Math.sin(h),c=Math.cos(h),lista=typeof CENARIO!='undefined'&&CENARIO.batidas||[];
  for(const[l,k]of[[LUGAR.coisas||[],1],[lista,0]])for(const o of l)for(const[f,r]of C){const dx=x+bx+s*f-o.x,dz=z+bz+c*f-o.z,d=Math.hypot(dx,dz)||.01,m=(k?o.rc:o.r)+r;if(d<m){const e=Math.min(.05,m-d);bx+=dx/d*e;bz+=dz/d*e}}return bx||bz?[bx,bz]:null}

 // ---------- Esteira, som e desenho ----------
 function esteira(dt,B,v,s,c){const b=B.b,g=Math.max(Math.abs(L.gas),L.gira*.4);rastro+=v*dt;if(g>.1&&Math.random()<dt*(3+g*9)){const p=FP.casco([rnd(-.25,.25)*b.b,0,b.za-.3]);SIN.espuma(p[0]+OFF.x,p[2]+OFF.z,rnd(.2,.4)*(1+b.b*.35),rnd(1.4,3)+v,.5+.4*g,{c:.14,vx:-s*g*.5,vz:-c*g*.5})}
  if(rastro>.5+b.b*.25&&v>.35){rastro=0;const a=lim((v-.25)*.5,.15,.85);for(const d of[-1,1]){const p=FP.casco([d*b.b*.8,0,b.za+.2]);SIN.espuma(p[0]+OFF.x,p[2]+OFF.z,.24+b.b*.12,4+v*2+b.b,a*.8,{c:.16,vx:d*c*.25,vz:-d*s*.25});const q=FP.casco([d*b.b*.55,0,b.zm+(b.zf-b.zm)*.75]);SIN.poe(SIN.ANEL,q[0]+OFF.x,q[2]+OFF.z,{r:.2+b.b*.1,c:.6,d:2.4+b.b*.3,a:a*.5,along:.8,vx:d*c*.24,vz:-d*s*.24})}}}
 // motor frio pega, trabalha em marcha lenta e cala uns segundos depois de parar
 function quadro(dt){if(!pode()){rpm=som=0;return}const m=B4[S.boat],no=NAV.remo;liga=no||!preso?1:Math.max(0,liga-dt/2.6);calado=liga>0?0:calado+dt;const al=liga>0?m.lenta+(m.viagem-m.lenta)*.34*Math.max(Math.abs(L.gas),L.gira*.4):0;rpm+=(al-rpm)*(1-Math.exp(-dt/(al>rpm?.5:.35)));som+=((liga>0?1:0)-som)*Math.min(1,dt*3);
  // com o ambiente.js, o som do motor sai de lá, com o tremor do casco e a hélice fora da água; aqui fica só o giro
  if(som>.02&&typeof AMBIENTE=='undefined'){const y=FP.st.yaw;SND.laco('motor',som*m.vol*(.55+.45*Math.abs(L.gas)),OFF.x+Math.sin(y)*m.z,OFF.z+Math.cos(y)*m.z,{rpm,cil:m.cil,red:m.red,pas:m.pas,corte:m.corte,ar:Math.abs(L.gas)*.3})}
  const B=FP.barco;if(B&&!preso)SND.laco('corre',lim(Math.hypot(B.vx-B.wx,B.vz-B.wz)*.3,0,.8))}
 // leme portátil: um volante num pé e a alavanca do motor. Sobe do convés quando a pessoa pega e some quando ela volta para a vara
 let mP=null,mV=null,mG=null;function malhas(vao){const f=k=>{const d=new Float32Array(k.V);return{v:vao(d),n:d.length/12}},a=meshKit(),v=meshKit(),g=meshKit();a.box(-.07,-.95,-.05,.07,-.06,.05,'#e8e4d8');a.box(-.1,-.1,-.06,.1,.03,.07,'#2f4a54');a.box(.13,-.12,-.05,.25,-.02,.06,'#2f4a54');a.box(-.05,-.2,-.055,.05,-.13,-.05,'#d8463a');
  v.ring(0,0,0,.17,.014,'#20282e');v.tube([0,0,0],[0,0,.07],.02,'#8d9da5',2,6);for(let i=0;i<3;i++){const t=i*2.0944+.5236;v.tube([0,0,0],[Math.cos(t)*.17,Math.sin(t)*.17,0],.009,'#c3ced2',2,5)}v.tube([0,.157,-.004],[0,.185,-.004],.016,'#d8463a',0,6);g.tube([0,0,0],[0,.13,0],.009,'#c3ced2',2,5);g.box(-.022,.12,-.018,.022,.165,.018,'#d8463a');mP=f(a);mV=f(v);mG=f(g)}
 function desenha(t){const e=NAV.e;if(!(e>.01)||!pode()||na())return;if(!mP)malhas(t.vao);const b=B3[S.boat],k=sv(0,1,e),o=[b.eye[0]-.02,b.eye[1]-.62-(1-k)*.9,b.eye[2]+.72],R=t.mul(t.Rb,t.rx(.35));t.pinta(mP,t.Rb,FP.casco(o));t.pinta(mV,t.mul(R,t.rz(-L.roda)),FP.casco([o[0],o[1]+.06,o[2]-.1]));t.pinta(mG,t.mul(t.Rb,t.rx(L.gas*.75)),FP.casco([o[0]+.19,o[1]-.02,o[2]]))}
 // a vara encosta na borda da direita, com a ponta para a proa
 const descanso=()=>{const b=B3[S.boat];return[[b.eye[0]+.52,b.eye[1]-.86,b.eye[2]+.12],[.12,.34,1.9]]};
 // correndo, a âncora não se oferece: primeiro tira a mão do acelerador
 const alvos=no=>{if(!pode())return[];if(na())return[[no?'vara':'leme',BORDO.timao()]];const m=B4[S.boat],e=B3[S.boat].eye;return[no?['vara',[e[0]+.52,e[1]-.72,e[2]+.5]]:['leme',m.leme],...(no&&!puxando()&&(preso||desce||NAV.vel<1.2)?[['ancora',m.ferro]]:[])]};
 // mudou de lugar ou de barco: começa preso
 function zera(){L.auto=me=null;preso=true;desce=false;L.gira=L.gas=L.leme=L.roda=L.deriva=L.fica=pico=0;tp=tre=0;re=false;rumo=null;casB=-1}
 return{pode,livre,larga,corrico,roda,mestre,GIRO,modo,ancora,fisica,anda,quadro,desenha,descanso,alvos,zera,fundo,bate,casca,L,B4,get movel(){return movel()},get preso(){return pode()&&preso},get desce(){return desce},get gas(){return L.gas},get leme(){return L.leme},get andou(){return andou},get rpm(){return rpm},get liga(){return som},get calado(){return calado}}})();
