// O que se ouve em volta do barco sem nada ter acontecido (AMBIENTE): a margem, o porto, o trapiche, a barra, o motor do próprio barco e a cabine que corta o vento.
// E a legenda dos sons (LEGENDA), que só existe para quem ligar em Ajustes.
//
// LEGENDA.diz(texto,x,z,raro)   mostra o que se ouviu e uma seta para o lado, por DURA segundos. Sem x e z, sem seta. raro: segundos sem repetir o mesmo texto.
//                               Quem chama é o próprio som (som.js); fora dali, só onde o som não sabe o que é. Diz o que se ouviu, nunca o que fazer
// AMBIENTE.quadro(dt)           uma vez por quadro, antes de SND.tick
// AMBIENTE.parte() e chega()    a viagem começou, a viagem acabou (travel, em jogo.js)
// Toda fonte tem lugar fixo no mundo: virar a cabeça muda o lado do som, nunca o lugar dele. Volumes, distâncias e intervalos: ajuste do jogo.
const LEGENDA=(()=>{
 const DURA=2.6,MAX=3,ult=new Map();let L=[],cx=null;const agora=()=>performance.now()/1000;
 // rumo do som para quem olha: 0 à frente, positivo à direita
 const lado=(x,z)=>{const a=Math.atan2(x-OFF.x,z-OFF.z)-(FP.ok?FP.look.y+FP.st.yaw:0);return Math.atan2(Math.sin(a),Math.cos(a))};
 const seta=(x,z)=>{if(x===undefined||!isFinite(x+z))return'';const a=lado(x,z),m=Math.abs(a);return m<.35?'↑':m>2.62?'↓':a>0?'→':'←'};
 // a fonte do jogo não tem setas: desenho de 9 por 9, virado para os quatro lados
 const FLE=['.........','....#....','....##...','.######..','.#######.','.######..','....##...','....#....','.........'];
 function desenho(s){const c=mk(9,9),g=c.getContext('2d');g.fillStyle='#17323a';for(let y=0;y<9;y++)for(let x=0;x<9;x++)if(FLE[y][x]=='#')g.fillRect(...(s=='→'?[x,y]:s=='←'?[8-x,y]:s=='↓'?[y,x]:[y,8-x]),1,1);c.style.cssText='width:27px;height:27px;flex:none';return c}
 function mostra(){if(!cx){if(!L.length)return;const e=el('style','','#leg{position:fixed;left:14px;bottom:150px;display:grid;gap:9px;justify-items:start;pointer-events:none}#leg div{display:flex;align-items:center;gap:9px;padding:4px 12px;font-size:22px;line-height:1.2}@media(max-width:760px){#leg{bottom:268px}#leg div{font-size:20px}}');cx=el('div');cx.id='leg';cx.setAttribute('role','status');cx.setAttribute('aria-label','Legendas dos sons');$('#hint').before(e,cx)}
  cx.textContent='';for(const o of L){const d=el('div','box');o.s=seta(o.x,o.z);if(o.s)d.append(desenho(o.s));d.append(el('span','',esc(o.t)));cx.append(d)}}
 function diz(t,x,z,raro=0){if(!S.leg||G.st=='menu')return;const n=agora(),u=ult.get(t);if(raro&&u!==undefined&&n-u<raro)return;ult.set(t,n);let o=L.find(o=>o.t==t);if(!o){if(L.length>=MAX)L.shift();L.push(o={t})}o.x=x;o.z=z;o.ate=n+DURA;mostra()}
 // a seta acompanha a cabeça enquanto a legenda está na tela
 function quadro(){if(!L.length)return;const n=agora(),v=L.filter(o=>o.ate>n&&S.leg);if(v.length!=L.length||v.some(o=>seta(o.x,o.z)!=o.s)){L=v;mostra()}}
 return{diz,quadro,seta,limpa(){L=[];ult.clear();mostra()},get linhas(){return L.map(o=>({s:seta(o.x,o.z),t:o.t}))}}})();

const AMBIENTE=(()=>{
 const PI=Math.PI,AR=340,sv=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},vol=SND.perda,dist=(x,z)=>Math.hypot(x-OFF.x,z-OFF.z);
 const{N,R,osc,rui,FAZ}=SND.tijolo;
 // som que sai de longe chega depois (340 m/s). f recebe a distância
 let fila=[];const ouve=(x,z,f)=>{const d=dist(x,z);fila.push({t:d/AR,f:()=>SND.em(x,z,()=>f(d))})};

 // ---------- Motor do próprio barco ----------
 // lenta e viagem: rotação em rpm; red: voltas do motor por volta do eixo; pas: pás da hélice; z: onde ele fica no barco. Os tons saem disso: rpm/60, rpm/60/red e rpm/60/red x pas.
 // Nos barcos de popa, 2:1 e 3 pás são o exemplo do documento. O resto é o costume de cada tipo de barco: estimado
 const MOTOR=[null,{lenta:850,viagem:4500,cil:3,red:2,pas:3,v:.5,z:-2.2},{lenta:700,viagem:4000,cil:6,red:2,pas:3,v:.55,z:-3.6},{lenta:600,viagem:1600,cil:6,red:3,pas:4,v:.6,z:-4.4,corte:270},{lenta:450,viagem:750,cil:8,red:4,pas:4,v:.5,z:-15,corte:180}];
 MOTOR[5]=null;
 MOTOR[6]={lenta:650,viagem:2100,cil:6,red:2,pas:4,v:.6,z:-5.6,corte:320};
 // treme no convés: a rotação e as explosões, só o grave
 FAZ.vibra=g=>{const f=SND.ac.createBiquadFilter();f.type='lowpass';f.frequency.value=150;f.connect(g);const a=osc('sine',16,.6),b=osc('sawtooth',40,.3);a.connect(f);b.connect(f);return(k,t,o)=>{const v=(o.q&&o.q.rpm||800)/60,n=SND.ac.currentTime;a.o.frequency.setTargetAtTime(Math.max(24,v),n,.08);b.o.frequency.setTargetAtTime(Math.max(28,v*(o.q&&o.q.cil||3)/2),n,.08);return k*.12}};
 const CHEGA=3.4,FICA=2.6;                                        // segundos até a marcha lenta e segundos nela antes de desligar
 let M=null,calmo=0,bravo=0,solta=0;
 const parte=()=>{const m=MOTOR[S.boat];M=m?{b:S.boat,f:'parte',t:0,rpm:m.lenta*.5,k:1,ag:0}:null},chega=()=>{const m=MOTOR[S.boat];M=m?{b:S.boat,f:'chega',t:0,rpm:m.viagem*.8,k:1,ag:1}:{b:S.boat,f:'cala',t:0,rpm:0,k:0,ag:.45}};
 // quanto a popa saiu da água, em metros: a hélice perde o apoio, o motor dispara e o barco não anda mais por isso
 const popa=()=>{const z=B3[S.boat].za*.9,q=FP.st;return q.y+z*Math.sin(q.p)-FP.height(z*Math.sin(q.yaw),z*Math.cos(q.yaw))};
 function motor(dt){const m=MOTOR[S.boat];
  // barco grande não desliga com mar grosso: fica em ponto morto, pronto. Volta a calar quando acalma
  const mau=FB().porte>2&&fpOn()&&(MAR.total()>1.7||WIND.sp>11.5);bravo=mau?bravo+dt:0;calmo=mau?0:calmo+dt;
  // no leme quem manda na rotação é o acelerador (leme.js)
  if(typeof LEME!='undefined'&&LEME.liga>.02)M={b:S.boat,f:'leme',t:0,rpm:LEME.rpm,k:LEME.liga*(.55+.45*Math.abs(LEME.gas)),ag:0};else if(M&&M.f=='leme')M=null;
  if(!M&&bravo>5)M={b:S.boat,f:'lenta',t:0,rpm:m.lenta*.4,k:.2,ag:0,fica:1};
  if(!M)return;if(M.b!=S.boat){M=null;return}M.t+=dt;const vai=(k,x,s)=>M[k]+=(x-M[k])*(1-Math.exp(-dt/s));
  if(M.f=='parte'){vai('rpm',m.viagem,.9);vai('ag',1,1.4)}
  else if(M.f=='chega'){vai('rpm',m.lenta,1);vai('ag',0,9);if(M.t>CHEGA){M.f='lenta';M.t=0}}
  else if(M.f=='lenta'){vai('rpm',m.lenta,.5);vai('k',1,.4);vai('ag',0,9);if(M.fica||mau?calmo>18:M.t>FICA){M.f='cala';M.t=0}if(mau)M.fica=1}
  // desligou: a rotação morre em meio segundo e a água ainda corre no casco até o barco parar
  else if(M.f!='leme'){vai('rpm',0,.35);vai('k',0,.18);if(M.k<.01)M.k=0;vai('ag',0,4);if(M.ag<.02&&!M.k){M=null;return}}
  const l=m&&FP.ok?sv(.04,.3+B3[S.boat].s0*.2,popa()):0;solta+=(l-solta)*Math.min(1,dt*6);
  if(m&&M.k){const y=FP.st.yaw,c=clamp((M.rpm-m.lenta)/(m.viagem-m.lenta),0,1),q={rpm:M.rpm*(1+.24*solta),cil:m.cil,red:m.red,pas:m.pas,ar:c*.6+solta*.5,corte:m.corte};M.q=q;SND.laco('motor:meu',M.k*m.v*(.85+.15*c)*(1-.15*solta),OFF.x+Math.sin(y)*m.z,OFF.z+Math.cos(y)*m.z,q);SND.laco('vibra:meu',M.k*m.v*(.6+.4*c),undefined,undefined,{rpm:q.rpm,cil:m.cil,via:'casco'})}
  SND.laco('corre:meu',1.5*M.ag**.7)}

 // ---------- Onde está a terra ----------
 // No mapa de verdade, um rumo por vez, olha até ALCANCE metros e guarda onde a margem começa e do que ela é feita. Uma volta inteira leva uns 50 quadros
 const ALCANCE=340,RUMOS=16,V=Array(RUMOS).fill(null);let vi=0,vt=0,P=[],chave='',cru=1;
 const TIPO=()=>({[BAIA.MATA]:'mata',[BAIA.MANGUE]:'mangue',[BAIA.CIDADE]:'cidade',[BAIA.AREIA]:'areia',[BAIA.LAMA]:'mangue',[BAIA.BREJO]:'brejo',[BAIA.PORTO]:'porto',[BAIA.ROCHA]:'pedra'});let tp=null;
 function olha(i){const a=i/RUMOS*2*PI,s=Math.sin(a),c=Math.cos(a);let r=0;for(let n=0;n<40&&r<ALCANCE;n++){const d=BAIA.dist(OFF.x+s*r,OFF.z+c*r);if(d<.3){const x=OFF.x+s*r,z=OFF.z+c*r;tp=tp||TIPO();let t=tp[BAIA.tipo(x+s*5,z+c*5)]||tp[BAIA.tipo(x+s*12,z+c*12)]||'mata';return{x,z,t,mar:BAIA.abre(x,z)}}r+=Math.max(2.5,d*.9)}return null}
 // Fora dele, a margem é a pintada no horizonte (farScene e baiaPano, arte.js): [tipo, rumo no mundo, metros]. O rumo é o do desenho: quem ouve o grilo e vira tem que ver a mata. Anda junto com o barco, como a pintura. baia: um para cada ponto. Em alto-mar, no gelo e na fossa não há terra
 const FORA={baia:[[['porto',-.13,170],['cidade',-.74,190],['mangue',-1.4,85],['mangue',1.3,140],['mangue',2.5,110]],[['cidade',0,150],['mangue',-1.4,90],['mangue',1.6,120],['mangue',2.6,110]],[['mangue',-1.2,80],['mata',.1,120],['mangue',1.4,95],['mangue',2.6,110]],[['areia',.25,150],['mata',-.15,160],['porto',-1.53,220],['mata',-2.2,190],['mangue',2.55,130]]],
  mangue:[['mangue',-1.3,48],['mangue',1.2,60],['brejo',2.8,80]],lago:[['mata',-1.4,80],['mata',.3,110],['brejo',1.8,70]],rio:[['mata',-1.5,42],['mata',1.6,48],['brejo',2.7,65]],
  recife:[['areia',1.26,250],['quebra',.05,120]],costa:[['pedra',.6,170],['pedra',2.43,220],['mata',.6,210]],caribe:[['areia',.6,190],['quebra',2.43,150]],africa:[['pedra',.6,260]],medit:[['pedra',.6,210]],indico:[['areia',.6,220],['quebra',2.43,130]],pacifico:[['quebra',2.43,150],['mata',.6,260]],japao:[['pedra',.6,220]],australia:[['areia',.6,190]],norte:[['pedra',.6,270]]};
 function margem(){const k=S.env+'/'+MARGEM.on+'/'+S.spot;if(k!=chave){chave=k;V.fill(null);vi=0;cru=1;P=[];dono={};so={};cabo=null}
  if(MARGEM.on){const n=cru?RUMOS:++vt%3?0:1;cru=0;for(let i=0;i<n;i++){V[vi]=olha(vi);vi=(vi+1)%RUMOS}if(n)P=V.filter(Boolean)}
  else{P=((E.id=='baia'?FORA.baia[S.spot]:FORA[E.id])||[]).map(([t,a,d])=>({t,x:OFF.x+Math.sin(a)*d,z:OFF.z+Math.cos(a)*d,mar:E.sw>1?1:0}));if(S.env<3)for(const c of LUGAR.coisas)P.push({t:c.k=='junco'?'brejo':c.k,x:c.x,z:c.z,mar:0,fixo:1})}
  for(const p of P)p.d=dist(p.x,p.z)}
 const VERDE={mata:1,mangue:1,brejo:1},perto=f=>{let m=null;for(const p of P)if(f(p)&&(!m||p.d<m.d))m=p;return m},algum=f=>{const l=P.filter(f);return l.length?pick(l):null};

 // ---------- Laços da margem ----------
 // desenha um pedaço de som e repete: grilo e cigarra são pulsos curtos demais para o relógio da tela. Metade da taxa basta, nada passa de 6 kHz.
 // O desenho é feito aos poucos, um pedaço por quadro (prepara), antes de alguém precisar: de uma vez só, a TV engasga
 const RISCO={
  // quatro grilos, cada um no seu tom e no seu passo
  grilo:[4.2,function*(d,sr){for(const[f,p,n,a]of[[4150,.62,3,.5],[4480,.84,4,.34],[3720,1.05,2,.3],[5030,.42,2,.16]])for(let t=0;t<4.2-.2;t+=p){for(let j=0;j<n;j++){const i0=(t+j*.034)*sr|0,m=.021*sr|0;for(let i=0;i<m;i++)d[i0+i]+=a*Math.sin(2*PI*f*i/sr)*Math.sin(PI*i/m)**2}yield}}],
  // cigarra: a fase treme a cada amostra. Sem isso vira um apito fixo, que cansa. Só a metade que soa de cada pulso é calculada
  cigarra:[2.5,function*(d,sr){let a=0,b=1;const m=2*PI/sr,z=Math.sqrt(2*PI*150/sr*12);for(let i=0;i<d.length;i++){if(i%2000==0)yield;const p=Math.sin(m*118*i);if(p<=0)continue;a+=m*4730+z*(Math.random()-.5);b+=m*5210+z*(Math.random()-.5);d[i]=p*p*(Math.sin(a)*.6+Math.sin(b)*.4+(Math.random()-.5)*.25)}}]},fita={};
 const risca=n=>{if(!fita[n]){const A=SND.ac,sr=A.sampleRate/2,[s,f]=RISCO[n],b=A.createBuffer(1,sr*s|0,sr);fita[n]={b,g:f(b.getChannelData(0),sr)}}const o=fita[n];return o.ok=o.ok||o.g.next().done},prepara=()=>{if(SND.ac)for(const n in RISCO)if(!(fita[n]&&fita[n].ok)){risca(n);return}},
  repete=n=>{while(!risca(n));const s=SND.ac.createBufferSource();s.buffer=fita[n].b;s.loop=true;s.start(0,Math.random()*RISCO[n][0]);SND.tijolo.nasc.push(s);return s};
 FAZ.grilo=g=>{repete('grilo').connect(g);return k=>k*.085};
 // incha e murcha
 FAZ.cigarra=g=>{repete('cigarra').connect(g);return(k,t)=>k*.075*(.22+.78*Math.sin(PI*t/7)**2)};
 let dono={},so={};
 // Cada laço fica num ponto do mundo, e f(distância) diz o volume. Quando outro ponto fica bem mais perto, ele some ali e nasce no outro: a fonte nunca escorrega. Entra e sai devagar
 function posto(n,p,f,dt,q){let o=dono[n],s=so[n]||0,a=0;if(o){if(p&&o.anda&&!p.fixo){o.x=p.x;o.z=p.z}const d=dist(o.x,o.z);if(p&&(d<p.d*1.4+9))a=f(d)*(M?1-.7*M.k:1)}// com o motor do barco ligado quase não se ouve a margem; ela aparece quando ele para
  s+=(a-s)*(1-Math.exp(-dt/1.8));if(s<.006&&p&&!a){dono[n]=o={x:p.x,z:p.z,anda:!MARGEM.on&&!p.fixo}}so[n]=s;if(o&&s>.004)SND.laco(n,s,o.x,o.z,q)}

 // ---------- Vozes da margem ----------
 // Pássaros inventados: assobio de três notas, descida, trinado e grasnado de garça
 const canto=(v,i)=>{const f=rnd(.94,1.07);if(i==0){N(2350*f,.13,'sine',.05*v,2700*f,0,.02);N(2950*f,.12,'sine',.05*v,2500*f,.19,.02);N(3150*f,.3,'sine',.055*v,2050*f,.35,.03)}else if(i==1)for(let j=0;j<4;j++)N((3300-j*330)*f,.17,'sine',.045*v,(3050-j*330)*f,j*.21,.03);else if(i==2)for(let j=0;j<9;j++)N(3900*f,.045,'sine',.035*v,3300*f,j*.062,.008);else{R('bandpass',760*f,520*f,.3,.2*v,.03,0,4);R('bandpass',700*f,500*f,.22,.15*v,.03,.42,4)}};
 // sapo: coaxar em pulsos, ou a martelada do sapo que parece ferreiro
 const sapo=(v,i)=>{const f=rnd(.92,1.1);if(i==0)for(let j=0;j<7;j++)N(560*f,.04,'triangle',.06*v,470*f,j*.052,.006);else if(i==1)for(let j=0;j<3;j++)N(1320*f,.09,'triangle',.05*v,1290*f,j*.72,.002);else{N(190*f,.34,'sawtooth',.03*v,150*f,0,.05);N(195*f,.3,'sawtooth',.025*v,150*f,.5,.05)}};
 const corda=v=>{R('bandpass',rnd(700,950),rnd(1200,1500),.34,.09*v,.08,0,7);N(rnd(170,230),.36,'sawtooth',.016*v,rnd(250,300),0,.09)};
 const cao=v=>{const n=1+rnd(3)|0;for(let i=0;i<n;i++){R('bandpass',780,460,.13,.3*v,.012,i*.34,3);N(330,.11,'sawtooth',.03*v,230,i*.34,.01)}};
 let ta=2,ts=3,tr=2,tc=1,tq=9,tm=8,tl=0,ser={n:0,t:9,m:1};
 const dia=h=>sv(5,6.4,h)*(1-sv(18,19.3,h)),alvorada=h=>Math.max(1-Math.abs(h-6.6)/1.9,.75*(1-Math.abs(h-17.4)/1.5),0);
 function vozes(dt){const h=S.hour,d=dia(h),n=1-d,ch=1-.85*sv(.1,.6,sky.r),ve=1-.6*sv(6,13,WIND.sp),H=MAR.total(),g=perto(p=>VERDE[p.t]);
  const L=D=>vol(D,30)*Math.exp(-D/170)*ch*ve,cig=d*sv(9,11,h)*(1-sv(16.5,18,h))*(E.id=='rio'||E.id=='lago'?1:.8);
  posto('cigarra',g,D=>L(D)*cig,dt);posto('grilo',g,D=>L(D)*n*1.1,dt);
  if(SND.cala>.25||SND.fora.ar>.5)return;
  if((ta-=dt)<0){const q=d*(.25+alvorada(h))*ch;ta=q>.03?rnd(1.6,5)/q:6;const p=q>.03&&algum(p=>VERDE[p.t]&&p.d<170);if(p){const i=p.t=='mangue'?pick([0,3,3,1]):pick([0,1,2]);const x=p.x+rnd(-7,7),z=p.z+rnd(-7,7);ouve(x,z,D=>canto(vol(D,30)*Math.exp(-D/170)*2,i))}}
  if((ts-=dt)<0){const q=n*ch*(.5+.9*sky.mol+.6*(sky.r>.02?1:0));ts=q>.05?rnd(1.2,4.2)/q:6;const p=q>.05&&algum(p=>VERDE[p.t]&&p.d<120);if(p){const i=p.t=='brejo'?pick([0,0,1]):pick([0,1,2]);const x=p.x+rnd(-6,6),z=p.z+rnd(-6,6);ouve(x,z,D=>sapo(vol(D,26)*Math.exp(-D/130)*2.2,i))}}
  // gamboa: a água entra e sai das raízes; com a maré baixa a lama estala
  if((tr-=dt)<0){tr=rnd(.7,2.4)/(.6+Math.min(H,1));const p=algum(p=>p.t=='mangue'&&p.d<34);if(p){const x=p.x+rnd(-3,3),z=p.z+rnd(-3,3);ouve(x,z,D=>SND.lambe(vol(D,8)*(.25+H*.8)));if(tide.h<.1&&rnd()<.7)ouve(x+rnd(-4,4),z+rnd(-4,4),D=>N(rnd(1700,3200),.012,'triangle',.07*vol(D,9),rnd(900,1400)))}}
  // cais e casco parado devolvem a onda: outra marola, mais seca, vinda de lá
  if((tc-=dt)<0){tc=rnd(1.1,2.8)/(.6+Math.min(H,1.2));const p=algum(p=>(p.t=='porto'||p.t=='pedra')&&p.d<48);if(p)ouve(p.x,p.z,D=>{SND.lambe(vol(D,12)*(.2+H*.7));R('bandpass',900,420,.16,.05*vol(D,12)*(.3+H),.01,.05)})}
  if((tq-=dt)<0){tq=rnd(16,48);const p=algum(p=>p.t=='cidade'&&p.d<260);if(p&&(n>.4||rnd()<.3))ouve(p.x,p.z,D=>cao(vol(D,40)*.5))}
  barra(dt)}
 // ---------- Barra: séries e pausas ----------
 // A onda de longe vem em grupos. Cada série tem de 3 a 7 arrebentações, cresce até a do meio e passa; o intervalo até a próxima nunca é igual
 function barra(dt){if((ser.t-=dt)>0)return;const m=MAR.m,T=clamp(m.t||8,6,14);if(ser.n<=0){ser.n=ser.m=3+(rnd(5)|0);ser.t=rnd(9,38);return}
  const u=(ser.m-ser.n+.5)/ser.m;ser.n--;ser.t=ser.n?T*rnd(.8,1.25):rnd(9,38);const p=algum(p=>p.mar>.3&&(p.t=='areia'||p.t=='pedra'||p.t=='quebra'));if(!p)return;
  const f=sv(.08,1.5,Math.hypot(m.h,m.h2||0)*m.ser*p.mar)*(.45+.55*Math.sin(u*PI));if(f<.03||SND.fora.mar>.5)return;const x=p.x+rnd(-14,14),z=p.z+rnd(-14,14);ouve(x,z,D=>SND.rebenta(vol(D,p.t=='quebra'?55:40)*f*(p.t=='pedra'?.8:1)))}

 // ---------- Porto e trapiche ----------
 let obra=null,to=0,cabo=null,mot=null;
 function obras(dt){if((to-=dt)<0){to=1.2;obra=mot=null;if(TERRA.on){let a=22,b=420;for(const o of TERRA.obras()){const D=dist(o.x,o.z);if(/^trapiche|^cobras/.test(o.nome)&&D<a){a=D;obra=o}if(/^navio|^guindaste/.test(o.nome)&&D<b){b=D;mot=o}}}else{const p=perto(p=>p.t=='porto');if(p)mot=p}}
  if(mot)mot.d=dist(mot.x,mot.z);const cid=perto(p=>p.t=='cidade'||p.t=='porto');
  posto('motor:porto',mot,D=>vol(D,55)*Math.exp(-D/240)*.3,dt,{rpm:870,cil:6,red:4,pas:4,corte:230});
  posto('ronco:cidade',cid,D=>vol(D,45)*Math.exp(-D/200)*.16*(.45+.55*dia(S.hour)),dt);
  if((tm-=dt)<0){tm=rnd(14,50);if(mot&&mot.d<240&&S.env==0&&SND.cala<.25)ouve(mot.x+rnd(-12,12),mot.z+rnd(-12,12),D=>SND.metal(vol(D,26)*.45))}
  // O cabo range quando estica: o barco se afastou mais do que nos últimos segundos, e depressa. Só volta a ranger depois de afrouxar. Barco remando não está amarrado
  if(!obra||NAV.remo||!FP.ok){cabo=null;return}const b=B3[S.boat],q=FP.st,c=Math.cos(q.yaw),s=Math.sin(q.yaw),dx=obra.x-OFF.x,dz=obra.z-OFF.z,l=dx*c-dz*s>0?1:-1,px=l*b.b,py=q.y+b.s0-px*Math.sin(q.r),X=OFF.x+px*c+b.zf*.6*s,Z=OFF.z-px*s+b.zf*.6*c,L=Math.hypot(X-obra.x,Z-obra.z,py-1.3);
  if(!cabo){cabo={l:L,m:L,ok:1};return}const v=(L-cabo.l)/Math.max(dt,.004);cabo.l=L;cabo.m+=(L-cabo.m)*Math.min(1,dt*.35);const e=L-cabo.m;if(e<.004)cabo.ok=1;
  if(cabo.ok&&e>.02&&v>.012){cabo.ok=0;const f=clamp(e*5+v*2.5,.15,1);ouve(obra.x,obra.z,D=>{corda(f*vol(D,10));if(f>.4||rnd()<.4)SND.madeira(f*vol(D,10)*.8)})}}

 // ---------- Cabine ----------
 // Na traineira e no navio a cabine fica atrás de quem pesca. Vento que vem de trás bate nela primeiro
 function cabine(dt){const n=Math.hypot(WIND.x,WIND.z),y=FP.ok?FP.st.yaw:0,a=n>.1?(WIND.x*Math.sin(y)+WIND.z*Math.cos(y))/n:0,k=typeof BORDO!='undefined'&&BORDO.dentro?CABINE[S.boat]?.95:0/* comando aberto: nada abafa */:FB().abafa*sv(.1,.85,a);SND.abrigo+=(k-SND.abrigo)*Math.min(1,dt*.7)}

 let est='';
 function quadro(dt){LEGENDA.quadro();if(G.st=='menu')return;prepara();margem();motor(dt);if(!S.mute||S.leg){vozes(dt);obras(dt)}cabine(dt);HIDRO.quadro(dt);
  // quando algo acontece, a música cede lugar
  SND.baixa=G.st=='fight'||G.st=='trip'||CENAS.ativas.length||CENAS.visita||HIDRO.k>.1||M&&M.k?1:0;
  if(fila.length){for(const s of fila)s.t-=dt;const v=fila.filter(s=>s.t<=0);if(v.length){fila=fila.filter(s=>s.t>0);for(const s of v)s.f()}}
  if(est!=G.st){if(G.st=='fight'&&FP.vibra)FP.vibra(1);est=G.st}}

 // ---------- Ajustes ----------
 const parteDe=t=>{const h=el('h3','',t);h.style.cssText='margin:10px 0 0;font-size:26px;font-weight:400;line-height:1';$('#body').append(h)};
 const roda=(ic,h,lista,k)=>{const i=Math.max(0,lista.findIndex(a=>a[0]==S[k]));row(ic,'<b>'+h+'</b><p>'+lista[i][1]+'</p>','Mudar',()=>{S[k]=lista[(i+1)%lista.length][0];SND.click();save();render()})};
 // Horizonte e tremor. A conta de quem mexe em quê está em primeira.js, em cima de CABECA
 function conforto(){if(!FP.ok)return;roda(show(icon('onda'),4),'Horizonte',[[0,'Solto: a vista inclina junto com o barco.'],[1,'Meio firme: a vista inclina pela metade.'],[2,'Firme: o horizonte fica parado e a borda do barco é que se mexe.']],'hor');
  roda(show(rodIcon(S.rod),3),'Tremor da vara e das mãos',[[1,'Normal.'],[.4,'Pouco.'],[0,'Nenhum: a vara verga com o peixe, mas não treme.']],'trem')}
 function legendas(){row(show(icon('album'),4),'<b>Legendas dos sons</b><p>'+(S.leg?'Ligadas: o que se ouviu e de que lado veio.':'Desligadas.')+'</p>',S.leg?'Desligar':'Ligar',()=>{S.leg=S.leg?0:1;SND.click();if(!S.leg)LEGENDA.limpa();save();render()})}
 // aba escondida: a tela para de avisar e o último som ficaria preso
 document.addEventListener('visibilitychange',()=>{const A=SND.ac;if(A)document.hidden?A.suspend&&A.suspend():A.resume&&A.resume()});
 return{quadro,parte,chega,MOTOR,conforto,legendas,titulo:parteDe,olha,get motor(){return M},get margem(){return P},get serie(){return ser},get camadas(){return{...so}},get cabo(){return cabo},_:{ouve,posto,canto,sapo,corda,popa,get fila(){return fila}}}})();
