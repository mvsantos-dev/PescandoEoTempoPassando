const $=s=>document.querySelector(s),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const fmt=n=>Math.round(n).toLocaleString('pt-BR'),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

// ---------- Save ----------
const KEY='mare-funda-2',NEW=()=>({v:1,coins:0,xp:0,lv:1,env:0,
 rod:0,line:0,boat:0,rods:[0],lines:[0],boats:[0],
 bait:'minhoca',baits:{massa:5},gear:{},cons:{},
 album:{},tank:[],cap:6,tt:Date.now(),miss:[],combo:0,best:0,catches:0,clean:{},
 hour:7.5,mute:false,fov:1,cafe:0,view:1,sway:1,moon:12.6,spot:0,clima:null,clarao:1,
 pesca:0,pn:0,eq:[1,1,1],nivel:1,trv:0,fuga:[],diario:[],pos:null,fama:0,cota:null,
 balde:[],bcap:0,mao:null,foto:{},covo:null,covoN:0,cata:{},pote:null,
 visto:{},viu:{},dir:null,
 temp:null,modo:1,enc:null,contr:null,ofe:null,res:null,marca:null,exp:null,
 agua:1,susto:1,som:0,hor:0,trem:1,leg:0,anz:0,fs:0,
 saida:null,plano:0,lenda:{},
 son:{a:0,c:0,p:0},sn:0,fnd:{},ach:[],mist:null,bl:0,
 casa:null,gelo:null,pin:null,tart:null,
 viva:null,viv:[],cos:0,...TRALHA.NOVO(),...ECON.NOVO(),...FOSSA.NOVO()});
let S=NEW();
function fix(o){if(!o||typeof o!='object'||typeof o.coins!='number')return null;
 const s={...NEW(),...o};
 // bn: o barco de verdade e o que foi escrito no lugar dele (disco, mais abaixo). Trocou de barco na versão antiga? Vale o de lá
 if(Array.isArray(s.bn)&&s.bn[1]===s.boat)s.boat=s.bn[0];delete s.bn;
 // o barco vem primeiro: balde, dinheiro e coisas de bordo leem a ficha dele. Barco que não existe vira o comprado que vai mais longe
 s.boats=POSSE(s.boats,BOATS.length);{const v=INTEIRO(s.boat,BOATS.length);s.boat=v<0?s.boats.reduce((a,b)=>FB(b).vai>FB(a).vai?b:a):v}if(!s.boats.includes(s.boat))s.boats.push(s.boat);
 // VIDA.conserta lê as linhas e as missões antes da vez delas: lista estragada não pode derrubar o save inteiro
 s.rods=POSSE(s.rods,RODS.length);s.lines=POSSE(s.lines,LINES.length);if(!Array.isArray(s.miss))s.miss=[];
 s.env=clamp(s.env|0,0,ENVS.length-1);
 if(!isFinite(o.fama))s.fama=VIDA.herda(s);s.fama=Math.max(0,+s.fama||0);
 for(const k of['visto','viu','gear','album','cons','baits','clean'])if(!s[k]||typeof s[k]!='object'||Array.isArray(s[k]))s[k]={};
 VIDA.conserta(s,o);COLETA.conserta(s,SP);LENDAS.conserta(s);BALDE.conserta(s,SP);ECON.conserta(s,SP);BORDO.conserta(s,SP);
 s.spot=clamp(s.spot|0,0,3);
 if(!Array.isArray(s.tank))s.tank=[];s.tank=s.tank.filter(f=>f&&SP[f.id]);
 if(!BAITS[s.bait]||s.bait=='viva'&&!s.viva)s.bait='minhoca';
 if(!Array.isArray(s.eq)||s.eq.length!=3)s.eq=[1,1,1];s.eq=s.eq.map(i=>clamp(i|0,0,2));
 s.nivel=clamp(s.nivel|0,0,2);s.trv=clamp(s.trv|0,0,8);s.modo=s.modo===0?0:1;
 for(const k of['enc','contr','ofe','res','marca','exp'])if(!s[k]||typeof s[k]!='object'||Array.isArray(s[k]))s[k]=null;
 if(s.contr&&(!ENCONTROS.NOME[s.contr.t]||!ENVS[s.contr.e]||!isFinite(s.contr.ate+s.contr.paga)))s.contr=null;
 if(s.ofe&&(!Array.isArray(s.ofe.l)||!s.ofe.l.every(c=>c&&ENCONTROS.NOME[c.t]&&ENVS[c.e]&&isFinite(c.ate+c.paga))))s.ofe=null;
 if(!s.temp||typeof s.temp!='object')s.temp=null;
 s.som=clamp(s.som|0,0,3);s.hor=clamp(s.hor|0,0,2);
 if(typeof s.sway!='number'||!(s.sway>=0&&s.sway<=1))s.sway=1;
 s.trem=[0,.4,1].includes(s.trem)?s.trem:1;
 s.leg=s.leg===1?1:0;s.anz=s.anz===1?1:0;s.fs=s.fs===1?1:0;
 s.saida=RITMO.conserta(s.saida);s.plano=clamp(s.plano|0,0,3);
 if(!Array.isArray(s.pos)||s.pos.length!=3||!s.pos.every(isFinite))s.pos=null;
 s.son=s.son&&typeof s.son=='object'?{a:s.son.a?1:0,c:s.son.c?1:0,p:s.son.p}:{a:0,c:0,p:0};
 SONDA.conserta(s,o);TRALHA.conserta(s,o);
 s.ach=ACHADO.limpa(s.ach);
 if(!s.mist||typeof s.mist!='object'||Array.isArray(s.mist))s.mist=null;
 if(!s.gra||typeof s.gra!='object'||Array.isArray(s.gra))s.gra=null;
 s.pin=PINGUIM.conserta(s.pin);s.fossa=FOSSA.conserta(s.fossa);
 if(!s.tart||typeof s.tart!='object'||!['e','x','z','h'].every(k=>typeof s.tart[k]=='number'&&isFinite(s.tart[k])))s.tart=null;
 s.bl=s.bl?1:0;
 for(const k of['fuga','diario'])s[k]=(Array.isArray(s[k])?s[k]:[]).filter(f=>f&&PEIXE[f.sp]&&isFinite(f.kg));
 return s}
try{const o=fix(JSON.parse(localStorage.getItem(KEY)));if(o)S=o}catch(e){}
// cada partida tem a sua semente de clima, guardada no save. ?semente=123 na URL repete um teste e não mexe no clima salvo
const SEMENTE=(q=>q===null||q===''||!isFinite(+q)?null:+q)(new URLSearchParams(location.search).get('semente')),comeca=()=>{if(SEMENTE!==null){S.hour=7.5;S.moon=12.6}CLIMA.inicia(S.clima,S.hour,SEMENTE);TEMPORAL.inicia(SEMENTE===null?S.temp:null,CLIMA.e.s,CLIMA.e.t);ENCONTROS.le(S.enc);regiao()},
 // as tempestades do mundo andam com o relógio do clima; o lugar onde a pessoa está decide o que chega
 regiao=()=>{TEMPORAL.poe({modo:S.modo,aqui:S.env,xz:()=>[OFF.x,OFF.z],hora:()=>G.relogio?G.relogio():CLIMA.e.t});CLIMA.fora(TEMPORAL.usa,TEMPORAL.POR['frente-sul'].em.includes(S.env))};comeca();
// no escuro da viagem o lugar já é o novo e a conta ainda não: quem fechar ali fica onde estava, sem pagar
// o que vai para o disco e para o código do progresso. Barco que o site de antes não conhece sai como o parecido que a pessoa tem
const disco=()=>{const v=G.semPlaca?1:FOSSA.vista,o=v===undefined?{...S}:{...S,view:v},q=FB().antes;if(q!==null){o.boat=S.boats.includes(q)?q:S.boats.filter(b=>FB(b).antes===null).reduce((a,b)=>FB(b).vai>FB(a).vai?b:a,0);o.bn=[S.boat,o.boat]}return o};
// navegador que não deixa gravar: avisa uma vez, e os textos de Ajustes e do fim da pescaria contam (G.semSave)
const save=()=>{ECON.motor();if(G.prova||G.st=='trip'||G.outra)return;const c=CLIMA.salva();if(c)S.clima=c;MARGEM.guarda();S.dir=CENAS.salva();S.enc=ENCONTROS.salva();if(SEMENTE===null)S.temp=TEMPORAL.salva();try{localStorage.setItem(KEY,JSON.stringify(disco()));G.semSave=0}catch(e){G.semSave=1;if(!G.ditoSave){G.ditoSave=1;setTimeout(()=>avisa('Este navegador não deixou salvar. Em Ajustes, copie o código do progresso.'))}}};

// ---------- Tela ----------
const cv=$('#cv'),fv=$('#fv');let g=cv.getContext('2d');const cg=g;let W=300,H=200,SC=3,E=ENVS[S.env],far,bed,over=mk(4,4),og,BT,MANT={},camY=-100;
const EXT=60,fpOn=()=>S.view==1&&FP.ok,baseCam=()=>-Math.round(H*(fpOn()?.2:.54));let RC={x:0,y:0,w:300,h:200};
// so: só o tamanho da janela mudou (girar o celular, tela cheia)
function resize(so){
 const vw=innerWidth,vh=innerHeight,po=vh>vw;RC=fpOn()?(po?{x:8,y:Math.round(vh*.53),w:vw-16,h:Math.round(vh*.47-98)}:{x:vw-Math.round(clamp(vw*.36,250,480))-14,y:Math.round(vh*.4),w:Math.round(clamp(vw*.36,250,480)),h:Math.round(vh*.6-92)}):{x:0,y:0,w:vw,h:vh};const w=RC.w,h=RC.h;
 // em primeira pessoa RC não aparece mais: só mantém o tamanho do mundo dos peixes, que continua simulado por trás
 document.body.style.setProperty('--cx',vw/2+'px');document.body.style.setProperty('--cw',Math.min(420,vw-48)+'px');document.body.classList.toggle('fp',fpOn());cv.style.left=RC.x+'px';cv.style.top=RC.y+'px';if(FP.ok)FP.size();SC=Math.max(1.2,Math.round(Math.min(w/215,h/205)*2)/2*(fpOn()?1:[1.3,1,.78][S.fov]));W=(fpOn()?Math.floor:Math.ceil)(w/SC);H=(fpOn()?Math.floor:Math.ceil)(h/SC);cv.width=W;cv.height=H;cv.style.width=W*SC+'px';cv.style.height=H*SC+'px';over=mk(W,H);og=over.getContext('2d');g.imageSmoothingEnabled=false;buildEnv(so);}
function buildEnv(so){E=ENVS[S.env];regiao();CLIMA.gira(MARGEM.on?MARGEM.GIRO:0);far=farScene(E,W,76);bed=waterScene(E,W,E.dp,EXT);WATER.scene(far);if(!so||!fpOn()){if(MARGEM.on)NAV.reset();FP.env();NAV.reset()}/* girar a tela não refaz o mar: refazer apagava a onda, a noite e o que estivesse acontecendo nela */G.hs=null;G.hsT=4;BT=boatSprite(S.boat,mix(E.w[0],E.w[1],.25));MANT={};spawnAll();camY=baseCam();
 weeds=[];const R=rng(E.dp+W);for(let i=0;i<W/(E.id=='abismo'?26:11);i++)weeds.push({x:R()*W,h:(8+R()*26)*(E.id=='mar'?.7:1),c:E.weed[R()*2|0],p:R()*6,k:E.id=='abismo'?1:0});
 shoal=[0,1,2].map(i=>({x:rnd(W),y:E.dp*(.18+i*.2)+rnd(20),v:(i%2?-1:1)*rnd(5,9),n:7+i*3}))}
let weeds=[],shoal=[],fish=[],objs=[],parts=[];

// ---------- Hora e clima ----------
const KF=[[0,'#0a1030','#22336a','#5d6cb4'],[4.6,'#0d1438','#2f3a72','#6572b6'],[5.8,'#3c3f86','#ee8f7c','#b493b4'],[7,'#5b8fd2','#ffd2a0','#ffe2cc'],[9,'#2f86d6','#bfe6f4','#ffffff'],[15.5,'#2f86d6','#bfe6f4','#ffffff'],[17.2,'#4a78c4','#ffd08a','#ffe0b8'],[18.4,'#4a4a9c','#ff8a55','#f0a88c'],[19.4,'#1f2058','#7d4a80','#8074b4'],[21,'#0a1030','#22336a','#5d6cb4'],[24,'#0a1030','#22336a','#5d6cb4']];
const sky={c:.12,r:0,f:0,tmp:0,mol:0,fl:0,top:[0,0,0],bot:[0,0,0],lit:[1,1,1],sun:[0,0],moon:[0,0],sunI:0,moonI:0,night:0,sunC:[1,1,1]};
const v3=c=>hex(c).map(v=>v/255),m3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const isNight=()=>S.hour>=18.8||S.hour<5.4;
function updSky(dt){
 const k=ENCONTROS.sol(dt);dt*=CLIMA.vel;S.hour+=dt*24/330*(G.lento||1)*k;S.moon=(S.moon+dt*1.3/330*k)%29.53;if(S.hour>=24)S.hour-=24;
 CLIMA.sinc(S.hour);CLIMA.step(dt/CLIMA.vel);sky.c=CLIMA.ja('N');sky.r=CLIMA.ja('R');sky.f=CLIMA.ja('F');sky.tmp=CLIMA.ja('T');sky.mol=CLIMA.e.mol;
 let i=0;while(KF[i+1][0]<=S.hour&&i<KF.length-2)i++;const a=KF[i],b=KF[i+1],t=(S.hour-a[0])/(b[0]-a[0]);
 let top=m3(v3(a[1]),v3(b[1]),t),bot=m3(v3(a[2]),v3(b[2]),t),lit=m3(v3(a[3]),v3(b[3]),t);
 const gr=(top[0]+top[1]+top[2]+bot[0]+bot[1]+bot[2])/6,cl=Math.max(0,sky.c-.35)*1.1;top=m3(top,[gr*.72,gr*.8,gr*.88],cl*.85);bot=m3(bot,[gr*1.02,gr*1.08,gr*1.12],cl*.85);lit=m3(lit,lit.map(v=>v*.74),cl);
 sky.top=top;sky.bot=bot;sky.lit=lit;
 const sH=Math.max(60,H*.54-HZ),s=(S.hour-5.4)/13.2;sky.sun=[W*(.12+.76*s),-HZ+7-Math.sin(clamp(s,-.1,1.1)*Math.PI)*sH*.8];sky.sunI=clamp(Math.sin(clamp(s,0,1)*Math.PI)*3,0,1)*(1-sky.c*.8);
 const lo=1-clamp(Math.sin(clamp(s,0,1)*Math.PI)*1.6,0,1);sky.sunC=m3([1,.95,.78],[1,.58,.3],lo);
 const mh=(S.hour-S.moon*24/29.53+48)%24,mt=(mh-5.4)/13.2,ill=(1-Math.cos(S.moon/29.53*6.2832))/2;sky.moon=[W*(.14+.72*mt),-HZ+6-Math.sin(clamp(mt,0,1)*Math.PI)*sH*.72];const h=S.hour;sky.night=h<5?1:h<6.6?1-(h-5)/1.6:h<18.2?0:h<20?(h-18.2)/1.8:1;sky.moonI=mt>0&&mt<1?clamp(Math.sin(mt*Math.PI)*3,0,1)*(1-sky.c*.8)*ill*Math.max(.0,sky.night):0;
 const dv=(q,a0,a1,m)=>{const el=Math.sin(clamp(q,-.15,1.15)*Math.PI)*m,az=a0+(a1-a0)*q;return[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)]};if(MARGEM.on){sky.sd=dv(s,1.65,-1.65,.98);sky.md=dv(mt,1.6,-1.6,.85)}else{sky.sd=dv(s,-.85,.75,.95);sky.md=dv(mt,.8,-.6,.8)}sky.mph=S.moon/29.53*6.2832;updTide(dt);
 // o clarão vem na hora; o trovão, quase 3 segundos por quilômetro depois
 sky.fl=Math.max(0,sky.fl-dt/CLIMA.vel*(S.clarao<.5?.5:3.2));for(const r of CLIMA.pega()){G.raio=r;sky.fl=Math.max(sky.fl,.95*S.clarao*Math.min(1,1.9/r.km));{const t=r.km*2915;setTimeout(()=>SND.em(OFF.x+Math.sin(r.a)*r.km*1e3,OFF.z+Math.cos(r.a)*r.km*1e3,()=>SND.boom(r.km)),t)}}}
// ---------- Maré ----------
// Soma das componentes principais: M2 (Lua, 12,42 h) e S2 (Sol, 12 h). Lua nova e cheia somam (sizígia); quartos se anulam em parte (quadratura).
// [M2, S2] em metros. Baía de Paranaguá: 2,7 m de amplitude na sizígia e 2,0 m na quadratura -> M2 1,175 e S2 0,175.
const TIDE={baia:[1.175,.175],mangue:[1.175,.175],recife:[.55,.2],mar:[.5,.18],abismo:[.4,.15],
 costa:[.5,.2],caribe:[.15,.05],africa:[.55,.2],medit:[.08,.04],indico:[.4,.15],pacifico:[.4,.1],japao:[.5,.2],australia:[.6,.2],norte:[1.2,.4],artico:[.5,.2],antartida:[.4,.3]};   // fora da baía os números são aproximados
const tideAt=dh=>{if(MARGEM.on)return MARGEM.mare(dh);const A=TIDE[E.id];if(!A)return 0;const hs=S.hour+dh,hm=hs-(S.moon+dh/24)*24/29.53,k=6.2832/24;return A[0]*Math.cos(2*k*(hm-12)-.7)+A[1]*Math.cos(2*k*(hs-12)-.7)+.09*A[0]*Math.cos(k*(hm-12))};
const tide={h:0,cur:0};function updTide(){const A=TIDE[E.id];tide.h=tideAt(0);tide.cur=MARGEM.on?MARGEM.ritmo():A?clamp((tideAt(.25)-tideAt(-.25))/.5/((A[0]+A[1])*.52),-1,1):0}
const moonN=()=>{const d=S.moon;return d<1.8||d>27.7?'lua nova':d<5.5?'lua crescente':d<9.2?'quarto crescente':d<13?'lua quase cheia':d<16.6?'lua cheia':d<20.3?'lua minguando':d<24?'quarto minguante':'lua minguante'};
const swell=()=>E.sw*clamp(.25+.75*MAR.total()/MAR.pleno(4.5,MAR.LUG[E.id][0])[0],.2,2.1);
let SW=1;const wave=x=>SW*(Math.sin(x*.045+G.t*1.1)+.5*Math.sin(x*.09-G.t*1.6+1)+.25*Math.sin(x*.21+G.t*2.3));

// ---------- Estado ----------
const G={st:'menu',t:0,hx:0,hy:0,pow:0,pt:0,f:null,o:null,F:null,ang:1,bend:0,cham:0,modal:null,held:false,first:true,idle:0};
const rod=()=>RODS[S.rod],has=k=>!!S.gear[k],lineD=()=>Math.min(LINES[S.line].d,E.dp-7);
const manX=()=>Math.round(clamp(W*.24,40,104)),boatY=()=>wave(manX())*(1-BOATS[S.boat].calma*.5);
function tip(){const x=manX()+9,y=boatY()+BT.deck-(BT.seat?9:13),a=G.ang,L=30;return{hx:x,hy:y,x:x+Math.cos(a)*L+G.bend*5,y:y-Math.sin(a)*L+G.bend*11}}

// ---------- Peixes ----------
const condOK=c=>!c||(c=='n'?isNight():c=='d'?!isNight():sky.r>.22);
// apetite conforme o tempo: queda de pressão antes da chuva anima, garoa ajuda, temporal e sol a pino com água parada atrapalham.
// r é a parte do fundo em que o peixe vive: vento acorda quem anda em cima, calmaria manda para baixo
const tempoK=sp=>{const s=CLIMA.sv,fundo=(sp.d[0]+sp.d[1])/2,v=s(2,6,WIND.sp)*(1-s(9,14,WIND.sp));return clamp((1+.16*s(.05,.25,sky.r)*(1-sky.tmp)-.3*sky.tmp+.1*sky.f)*(1+(v-.5)*.36*(.5-fundo))*(1-.2*sky.sunI*(1-s(.6,2.5,WIND.sp))),.55,1.45)};
function weights(){const am=(has('amuleto')?1.5:1)*(G.hot?1.5:1),cl=1+(S.clean[E.id]||0)*.04;return ESPECIES.naAgua({env:S.env,noite:isNight(),chuva:sky.r,fundo:has('fundo')}).map(([f,k])=>[f,k*(f.r>=2?am*cl:1)*(S.env==0&&(MARGEM.on?MARGEM.cor.peixe:SPOTS[S.spot].boost)[f.id]||1)*(f.r?LUGAR.k.r:1)*LUGAR.peso(f)*CENAS.peixe(f)])}
function mkFish(sp,anywhere){const q=ESPECIES.sorteia(),fx=ESPECIES.faixa(sp,S.env),sh=Math.random()<1/70,L=sp.L*(.82+.36*q),hy=clamp(rnd(fx[0],fx[1])*E.dp,L*sp.a.h*.6+5||12,E.dp-9),dir=Math.random()<.5?1:-1;
 return{sp,q,sh,L,x:anywhere?rnd(W):dir>0?-L:W+L,y:hy,hy,dir,v:rnd(7,15)+sp.r*1.5,st:'swim',t:rnd(4),cd:rnd(.4,1.5),life:rnd(22,48),ph:rnd(9)}}
function spawn(any){const w=weights(),T=w.reduce((a,b)=>a+b[1],0);let r=rnd(T);for(const[f,k]of w){r-=k;if(r<=0){const n=f.r==0&&f.L<16&&!any?3:1,base=mkFish(f,any);fish.push(base);for(let i=1;i<n;i++){const o=mkFish(f,any);o.dir=base.dir;o.x=base.x-base.dir*i*11;o.hy=o.y=clamp(base.y+rnd(-9,9),8,E.dp-9);o.v=base.v;fish.push(o)}if(f.r==4&&!any)SND.boom();return}}}
const maxFish=()=>Math.round((8+E.dp/60)*clamp(W/280,.75,1.3)*(G.cham>0?1.5:1)*LUGAR.k.n*CENAS.fome());
function spawnAll(){fish=[];objs=[];for(let i=0;i<maxFish();i++)spawn(true);for(let i=0;i<2;i++)addObj()}
function addObj(){const bau=Math.random()<(has('ima')?.34:.17);const t=pick(TRASH);objs.push(bau?{k:'bau',id:'bau',n:'Baú',x:rnd(W*.45,W-14),y:0}:{k:'lixo',id:t[0],n:t[1],x:rnd(W*.4,W-12),y:0,d:rnd(.4,1)});const o=objs[objs.length-1];o.y=o.d&&o.d<.8?o.d*E.dp:bed.bed(o.x)-4;o.fl=!!(o.d&&o.d<.8)}
const tideK=()=>TIDE[E.id]?.8+.5*Math.abs(tide.cur):1;
function likes(sp){if(S.bait=='ouro')return .95;if(sp.b.includes(PERFIL.COMO[S.bait]||S.bait))return sp.r>=3?.7:.85;return sp.r>=3?0:S.bait=='minhoca'?.3:.14}
function stepFish(dt){
 const fishing=G.st=='sink'&&!PESCA.on,R=(44+E.dp*.02)*(G.cham>0?1.4:1)*(G.perf?1.2:1)*(fpOn()?1.2:1);
 for(const f of fish){f.t+=dt;f.cd-=dt;f.life-=dt;f.ph+=dt*(f.st=='flee'?16:f.st=='swim'?5:9);
  if(f.st=='swim'){f.x+=f.dir*f.v*dt;f.y+=(f.hy+Math.sin(f.t*.7)*5-f.y)*dt*.8;
   if(fishing&&f.cd<=0&&!G.f){const d=Math.hypot(f.x-G.hx,(f.y-G.hy)*1.15);if(d<R){f.cd=.8;if(Math.random()<likes(f.sp)*(G.cham>0?1.15:1)*(G.hot?1.25:1)*tideK()*tempoK(f.sp)*LUGAR.k.v){f.st='look';f.t=0;f.lk=rnd(.3,.7)}else if(Math.random()<.5)f.cd=4}if(d<R*1.3&&G.t-(G.pg||0)>2.2&&has('sonar')&&fpOn()){G.pg=G.t;SND.ping()}}
   if(f.life>0){if(f.x<-f.L&&f.dir<0)f.dir=1;if(f.x>W+f.L&&f.dir>0)f.dir=-1}}
  else if(f.st=='look'){f.dir=G.hx>f.x?1:-1;if(!fishing||G.f)f.st='swim';else if(f.t>f.lk){f.st='come';f.t=0}}
  else if(f.st=='come'){if(!fishing||G.f&&G.f!=f){f.st='swim';f.cd=2;continue}
   const dx=G.hx-f.x,dy=G.hy-f.y,sg=Math.abs(dx)>3?Math.sign(dx):f.dir;f.dir=sg;const tx=G.hx-sg*f.L*.42,ddx=tx-f.x,ddy=G.hy-f.y,d=Math.hypot(ddx,ddy),v=30+f.v+f.sp.r*4;f.x+=ddx/(d||1)*Math.min(v*dt,d);f.y+=ddy/(d||1)*Math.min(v*dt,d);
   if(f.t>6||Math.hypot(dx,dy)>R*1.9){f.st='swim';f.cd=3;f.hy=clamp(f.y,10,E.dp-9)}
   else if(d<2.5){f.st='nib';G.f=f;G.st='nibble';G.nt=rnd(.5,1.5);G.ng=.3;G.nk=.15}}
  else if(f.st=='flee'){f.x+=f.dir*95*dt;f.y+=(f.hy-f.y)*dt;if(f.t>1.4)f.life=0}}
 fish=fish.filter(f=>f==G.f||f.life>0||(f.x>-f.L*1.2&&f.x<W+f.L*1.2&&f.st!='flee')||f.st=='flee'&&f.t<1.4);
 if(fish.length<maxFish()&&Math.random()<dt*1.6)spawn(false)}
const flee=f=>{if(!f)return;f.st='flee';f.t=0;f.dir=f.x>W/2?1:-1;f.hy=clamp(f.y+20,10,E.dp-9)};

// ---------- Ação ----------
function useBait(){if(CORRICO.briga)return;   // o peixe veio na linha de trás: a isca do anzol ficou no convés
 // a isca viva não tem quantidade: ela é S.viva
 if(S.bait=='viva'){const n=BALDE.outra(S);if(!n)toast('A isca viva acabou. Voltando para a minhoca.');dock();return}
 const b=BAITS[S.bait];if(!b.pack)return;S.baits[S.bait]=(S.baits[S.bait]||0)-1;if(S.baits[S.bait]<=0){delete S.baits[S.bait];toast('Acabou: '+b.n+'. Voltando para a minhoca.');S.bait='minhoca'}dock()}
function down(){SND.on();RITMO.agiu();if(G.remoto||G.modal||G.st=='menu'||G.st=='trip'||BORDO.aperta())return;G.held=true;
 // o que o botão de pesca faz com as linhas atrás do barco. G.held já vale
 // no leme ele sobe a marcha, que fica onde parar (leme.js). Fora dele não há o que apertar
 if(G.st=='corrico'){G.rema=NAV.remo;return}
 if(PESCA.ativa){PESCA.aperta();return}
 if(G.st=='idle'&&!NAV.livre){G.rema=true;return}
 if(G.st=='idle'){G.st='charge';G.pt=0;G.az=FP.look.y}
 else if(G.st=='nibble'&&G.ng<=0){flee(G.f);G.f=null;G.st='sink';toast('Cedo demais! Espere o ponto de exclamação.');SND.lose();S.combo=0}
 else if(G.st=='bite')hookIt()}
function up(){G.held=G.rema=false;
 if(G.st=='charge'){const p=G.pow;G.perf=p>.93;const tp=tip(),x0=tp.x+10,reach=(W-12-x0)*Math.min(1,.86+BOATS[S.boat].cast*.5);G.fx0=tp.x;G.fy0=tp.y;G.fx1=x0+reach*(.08+.92*p);G.ft=0;G.D0=3+15*p;G.pw=p;G.az=FP.look.y+FP.st.yaw;if(MARGEM.on){G.az=MARGEM.rumo(G.az);const k=B3[S.boat].zf*.55+2,q=MARGEM.alcance(G.az,G.D0+k);if(q<G.D0+k-.01)G.D0=Math.max(1.5,q-k-.7)}G.st='fly';RITMO.lance(S.saida,Math.abs(tide.cur)<.18?0:tide.cur>0?1:2,S.bait,isNight());SND.cast();if(G.perf)toast('Arremesso perfeito!','hot')}}
function landHot(){G.hot=false;if(!fpOn()||!G.hs)return;const D=B3[S.boat].zf*.55+2+G.D0;if(Math.abs(Math.atan2(Math.sin(G.az-G.hs.az),Math.cos(G.az-G.hs.az)))<.24&&Math.abs(D-G.hs.d)<G.hs.d*.34){G.hot=true;toast('Caiu no meio do cardume!','hot');for(let i=0;i<6;i++){spawn(true);const f=fish[fish.length-1];if(f){f.x=clamp(G.hx+rnd(-60,60),6,W-6);f.life=30;f.cd=rnd(.5,2.5)}}}}
function reset(){if(NAMAO.on)NAMAO.larga();PESCA.limpa();
 // perdeu a tela, trocou a câmera, virou o aparelho ou mudou de lugar: guarda as linhas
 CORRICO.recolhe('tela');
 G.hot=false;G.lean=0;G.st='idle';G.f=null;G.o=null;G.F=null;G.perf=false}
function hookIt(){const f=G.f,perf=G.bw-G.nt-(G.folga||0)<.3;SND.bite();G.st='fight';
 const pw=E.pw*[.7,1,1.3,1.6,2.05][f.sp.r]*(.85+.35*f.q);G.F={ratio:pw/rod().pw,stam:perf?.75:1,T:.42,mode:'rest',mt:perf?1.6:1.1,over:0,slack:0,dir:.9,perf,r:f.sp.r,cafe:S.cafe>0?1.4:1,sp:f.sp,jump:0,side:pick([-1,1])};G.lean=0;if(S.cafe>0)S.cafe--;f.st='hook';
 if(perf){toast('Fisgada perfeita! O peixe já começa cansado.','hot');prog('perf')}burst(f.x,f.y,'#ffffff',10)}
// Física da briga: separada para poder ser testada
function fightStep(F,hold,dt,lean=0,extra=0){
 const al=F.mode=='pull'?-F.side*lean:0,k=Math.min(2.4,F.ratio)*(.45+.55*F.stam);F.mt-=dt;
 if(F.mt<=0){if(F.mode=='rest'&&F.stam>0){F.mode='pull';F.side=Math.random()<.5?-1:1;F.mt=.7+rnd(.55+.28*F.r);F.dir=rnd(.25,1.35)}else{F.mode='rest';F.mt=Math.max(.7,1.1+rnd(1.1)-F.r*.08)}}
 F.warn=F.mode=='rest'&&F.mt<.35&&F.stam>0;
 const gl=(has('luvas')?.85:1)*(1-.6*al)*(1+extra);if(al>.2)F.stam-=.075*al*F.cafe*dt;
 if(hold){if(F.mode=='pull')F.T+=(.2+.62*k)*gl*dt;else F.T+=(.6+.08*Math.min(k,1.5)-F.T)*1.5*dt}else if(F.mode=='pull')F.T+=(.48*Math.min(1,k)-F.T)*1.6*dt;else F.T-=.42*dt;
 F.T=clamp(F.T,0,1);const zone=F.T>.32&&F.T<.78;
 if(hold)F.stam-=(F.mode=='pull'?.06:.04)*(zone?1.7:1)*F.cafe/Math.sqrt(Math.max(.35,F.ratio))*dt;else if(F.mode=='pull')F.stam-=.03*dt;
 F.stam=clamp(F.stam,0,1);F.over=F.T>=.995?F.over+dt:Math.max(0,F.over-dt*2);F.slack=F.T<.04&&!hold?F.slack+dt:0;
 const base=rod().reel;F.vr=hold?base*.62*(F.mode=='pull'?.2:1)*(zone?1.25:1)*(F.stam<=0?1.5:1):0;F.va=F.mode=='pull'?(hold?10:34)*Math.sqrt(k):0;
 return F.over>.28+(G.folga||0)?'quebrou':F.slack>1.9?'escapou':null}
function lose(msg,line){SND[line?'snap':'lose']();if(S.combo>=3)msg+=' Sequência de '+S.combo+' perdida.';S.combo=0;flee(G.f);toast(msg);reset();dock();save()}
function stepFight(dt){const F=G.F,f=G.f,tp=tip(),tx=tp.x+3,ty=3;if(fpOn()&&F.T>.08)F.T=clamp(F.T+(G.tv||0)*.2*dt,.05,1);const r=fightStep(F,G.held,dt,fpOn()?G.lean||0:0,(G.bail||0)>.6?.22:0);
 let dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy)||1;f.x+=dx/d*F.vr*dt;f.y+=dy/d*F.vr*dt;
 if(F.va){const a=F.dir+Math.sin(G.t*3)*.4;f.x+=Math.cos(a)*F.va*dt;f.y+=Math.sin(a)*F.va*dt*.9}
 f.x+=Math.sin(G.t*9)*F.stam*5*dt;f.x=clamp(f.x,tx-4,W-6);f.y=clamp(f.y,ty,Math.min(E.dp-8,bed.bed(f.x)-3));
 if((f.sp.a.ex||'').includes('jump')&&F.mode=='pull'&&f.y<34&&!F.jump&&F.stam>.15&&Math.random()<dt*2.2){F.jump=.9;F.mt=.9;splash(f.x,10)}
 if(F.jump>0){F.jump-=dt;f.y=-Math.sin((1-F.jump/.9)*Math.PI)*26+2;if(F.jump<=0){F.jump=0;f.y=6;splash(f.x,12);SND.plop()}}
 f.dir=F.mode=='pull'?1:-1;f.ph+=dt*(F.mode=='pull'?15:6);G.hx=f.x+f.dir*f.L*.42;G.hy=f.y;
 if(F.mode=='pull'&&Math.random()<dt*14)parts.push({x:f.x,y:f.y,vx:rnd(-8,8),vy:-14,l:.7,c:'#dff8ff',b:1});
 G.rt=(G.rt||0)-dt*(G.held?1:0);if(G.held&&G.rt<=0){SND.reel(F.T);G.rt=.09-.03*F.T}if(F.T>.88&&Math.random()<dt*9)SND.warn();
 if(r=='quebrou'){if(S.cons.reserva>0){S.cons.reserva--;if(!S.cons.reserva)delete S.cons.reserva;F.T=.4;F.over=0;F.mode='rest';F.mt=1.2;toast('A linha reserva salvou o peixe!','hot');SND.snap();dock()}else lose('A linha arrebentou! Solte quando o peixe puxar.',true);return}
 if(r=='escapou'){lose('Linha frouxa demais, o peixe escapou.');return}
 dx=tx-f.x;dy=ty-f.y;if(Math.hypot(dx,dy)<9&&!F.jump)landed()}
const price=(sp,q,sh,v)=>(v||sp.v)*RMUL[sp.r]*(.7+.9*q)*(stars(q)==3?1.5:1)*(sh?5:1),stars=q=>q>.86?3:q>.5?2:1,kg=(sp,q)=>ESPECIES.peso(sp,q);
const puxaT=n=>kgT(n/9.81);   // força na linha, em newtons na conta e em quilos na tela
const kgT=k=>k<1?fmt(k*1000)+' g':k.toLocaleString('pt-BR',{maximumFractionDigits:k<20?1:0})+' kg';
function addXP(n){S.xp+=n;let up=0;while(S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;up=1}if(up){const e=ENVS.find(e=>!e.fama&&e.lv==S.lv);SND.level();avisa('Nível '+S.lv+'!'+(e?' '+e.n+' liberado'+(FB().vai<e.boat?', mas precisa de: '+BOATS[e.boat].n.toLowerCase():'')+'.':''),'hot')}hud()}
const need=l=>Math.round(38*Math.pow(l,1.5));
function landed(){const f=G.f,sp=f.sp,k=kg(sp,f.q),{neu,rec,st}=VIDA.registra(sp,k,f.q,f.sh);S.combo++;S.best=Math.max(S.best,S.combo);S.catches++;ENCONTROS.peixe();LUGAR.pescou();
 const cm=1+Math.min(10,S.combo-1)*.08,p=Math.round(price(sp,f.q,f.sh)*cm*(1+BOATS[S.boat].b));fish=fish.filter(o=>o!=f);splash(f.x,14);SND.win(sp.r);
 prog('fish',{sp,st});addXP(Math.round(E.xp*[1,1.7,3,6,12][sp.r]*(neu?2:1)));reset();save();
 NAMAO.pega({sp,q:f.q,sh:f.sh,kg:k,p,cb:cm*(1+BOATS[S.boat].b),neu,rec,st,antiga:1})}
function gotObj(o,keep){if(!keep){objs=objs.filter(x=>x!=o);setTimeout(()=>addObj(),9000)}if(o.k=='bau'){const c=Math.round(E.v*rnd(5,14)),bs=['massa','camarao','sardinha','lula','lume','ouro'].slice(0,2+Math.min(4,VIDA.grau())),b=pick(bs),n=b=='ouro'?1:3;ECON.recebe(S,c,'x');S.baits[b]=(S.baits[b]||0)+n;SND.win(3);toast('Baú! +'+fmt(c)+' moedas e '+n+'x '+BAITS[b].n,'hot')}
 else{const c=S.clean[E.id]=Math.min(10,(S.clean[E.id]||0)+1),m=Math.round(E.v*.8);ECON.recebe(S,m,'x');SND.coin();toast(o.n+' retirado da água. +'+m+' moedas'+(c<10?', limpeza '+c+'/10':', ambiente limpo!'));prog('lixo')}
 addXP(E.xp);if(!keep)reset();dock();save()}

// ---------- Missões ----------
function newMiss(){const OR=VIDA.ORDEM,mi=OR.reduce((a,e,i)=>canGo(e)?i:a,0),mx=OR[mi],v=ENVS[mx].v,al=S.miss.map(m=>m.t+m.id);let m;for(let i=0;i<20;i++){const t=pick(['sp','sp','env','star','rar','lixo','noite','perf','combo']),n=t=='env'?5+(rnd(3)|0):t=='combo'?4+(rnd(3)|0):t=='lixo'||t=='perf'||t=='noite'?3:t=='rar'?1+(S.lv>5?1:0):2;
  if(t=='sp'){const c=FISH.filter(f=>f.modo=='pesca'&&!f.cota&&(!f.fundo||has('fundo'))&&f.es.some(e=>canGo(e)&&OR.indexOf(e)>=mi-1)&&f.r<=(S.lv>4?2:1)&&f.c!='c');const f=pick(c);m={t,id:f.id,n:f.r==2?1:f.r==1?2:3,x:'Pesque '+f.n}}
  else if(t=='env'){const e=OR[Math.max(0,mi-(rnd(2)|0))];m={t,id:e,n,x:'Pesque '+noLugar(ENVS[e].n)}}
  else m={t,id:'',n,x:{star:'Pesque peixes de 2 estrelas ou mais',rar:'Pesque peixe raro ou melhor',lixo:'Retire lixo da água',noite:'Pesque durante a noite',perf:'Faça fisgadas perfeitas',combo:'Pesque em sequência sem perder nenhum'}[t]};
  if(!al.includes(m.t+m.id))break}
 m.c=0;m.r=Math.round(v*rnd(6,10)*(m.t=='rar'?1.5:1)/5)*5+20;return m}
function fillMiss(){while(S.miss.length<3)S.miss.push(newMiss())}
function prog(t,d){for(const m of S.miss){if(m.c>=m.n)continue;const b=m.c;if(t==m.t&&(t=='lixo'||t=='perf'))m.c++;if(t=='fish'){if(m.t=='sp'&&m.id==d.sp.id||m.t=='env'&&m.id==S.env||m.t=='star'&&d.st>=2||m.t=='rar'&&d.sp.r>=2||m.t=='noite'&&isNight())m.c++;if(m.t=='combo')m.c=Math.min(m.n,S.combo)}if(m.c>=m.n&&b<m.n){avisa('Missão completa! Pegue o prêmio em Missões.','hot')}}dock()}

// ---------- Aquário ----------
const rate=f=>.3+price(SP[f.id],f.q,f.sh,SP[f.id].vt)*.004,tankInc=()=>S.tank.reduce((a,f)=>a+rate(f),0),tankGot=()=>Math.floor(tankInc()*Math.min(120,Math.max(0,(Date.now()-S.tt)/60000)));
const canGo=i=>VIDA.pode(i);

// ---------- Laço principal ----------
function splash(x,n){for(let i=0;i<n;i++)parts.push({x:x+rnd(-4,4),y:-1,vx:rnd(-26,26),vy:rnd(-58,-18),l:.8,c:pick(['#ffffff','#cfeef4','#9fd4e2']),g:130})}
function burst(x,y,c,n){for(let i=0;i<n;i++){const a=rnd(6.3);parts.push({x,y,vx:Math.cos(a)*rnd(16,44),vy:Math.sin(a)*rnd(16,44),l:.4,c})}}
// Um quadro: o tempo que passou vira passos iguais de física (TIQUE). O que sobra fica para o próximo quadro e serve para interpolar o desenho
let resto=0;
function update(dt){
 updSky(dt);SW+=(swell()-SW)*Math.min(1,dt*.5);G.cham=Math.max(0,G.cham-dt);stepFish(dt);if(FP.ok)FP.quadro(dt);NAMAO.quadro(dt);COLETA.quadro(dt);BORDO.quadro(dt);PESCA.quadro(dt);SONAR.quadro(dt);
 // som e aparência das linhas de corrico
 CORRICO.quadro(dt);
 // o que é só aparência fica neste trecho: roda uma vez por quadro
 // bipe e telas que andam por quadro. O painel já roda em SONAR.quadro
 // luz giratória e sonda de papel não apitam: ali quem avisa é o olho
 if(has('sonar')&&SONAR.nivel<3)G.pg=G.t;
 resto+=dt;let n=Math.floor(resto/TIQUE+1e-6);resto=Math.max(0,resto-n*TIQUE);while(n-->0){if(!n)FP.foto();passo(TIQUE);if(G.modal){FP.foto();break}}
 const wetR=FB().porte<3&&!G.remoto?sky.r:0;G.bail=clamp((G.bail||0)+((wetR>.25?wetR*.0075:-.004)-(FB().bomba?.005:0))*dt,0,1);if(G.bail>.4&&!G.bw1){G.bw1=1;toast('Está entrando água! Olhe para o balde e aperte E.')}if(G.bail<.1)G.bw1=0;
 if(E.sw>.5&&fpOn()){G.hsT-=dt;if(G.hs){G.hs.t-=dt;if(G.hs.t<0&&!G.hot){G.hs=null;G.hsT=rnd(14,30)}}else if(G.hsT<0){const z=B3[S.boat].zf*.55+2,l=NAV.pode()&&!novato();G.hs={az:FP.look.y+FP.st.yaw+rnd(-.75,.75)*(l?2:1),d:z+(l?rnd(18,52):rnd(7,17)),t:l?rnd(80,130):rnd(40,70)};if(!MARGEM.livre(Math.sin(G.hs.az)*G.hs.d,Math.cos(G.hs.az)*G.hs.d)){G.hs=null;G.hsT=2}else{const X=Math.sin(G.hs.az)*G.hs.d,Z=Math.cos(G.hs.az)*G.hs.d;SND.em(OFF.x+X,OFF.z+Z,()=>SND.ave(.9))}}}
 for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=p.g*dt;if(p.b&&p.y<2)p.l=0}parts=parts.filter(p=>p.l>0);
 for(const s of shoal){s.x+=s.v*dt;if(s.x>W+60)s.x=-60;if(s.x<-60)s.x=W+60}
 let cy=baseCam();if(['sink','nibble','bite','haul','fight'].includes(G.st)){const y=G.hy;cy=clamp(y-H*.52,baseCam(),E.dp+EXT-14-H)}else if(G.st=='fly')cy=Math.min(cy,G.hy-20);camY+=(cy-camY)*Math.min(1,dt*3.2);
 if(tq.length&&!/peixe|emerg/.test(RITMO.fase)&&!G.modal)toast(...tq.shift());
 AMBIENTE.quadro(dt);
 SND.tick(dt,sky.r,G.t,camY>0)}
// Um passo da física: barco, água, vara, linha e a briga
function passo(dt){
 G.t+=dt;if(FP.ok)FP.passo(dt);NAV.alaga(dt);
 // o corrico anda antes de qualquer pesca
 CORRICO.passo(dt);
 // a isca viva cansa com a hora do jogo (S.hour), não com o passo
 // a vida da isca viva, no anzol e no viveiro
 // no anzol quem conta é pesca.js, só com ela na água; no viveiro ela descansa
 if(S.viv.length)BALDE.descansa(S,dt);
 if(PESCA.ativa){PESCA.passo(dt);return}PESCA.aoLugar(dt);
 if(G.st=='sink'&&!G.held&&!NAV.solto)G.hx=clamp(G.hx+(MARGEM.on?(c=>(c[0]*Math.sin(G.az)+c[1]*Math.cos(G.az))/.16)(MARGEM.corrente()):tide.cur)*5*dt,tip().x+8,W-8);
 const tp=tip();let ta=1.05,bend=0;
 if(G.st=='charge'){G.pt+=dt*1.15;const q=G.pt%2;G.pow=G.arma?G.forca:q<1?q:2-q;ta=G.arma?1.05:1.2+G.pow*1.25}
 else if(G.st=='fly'){ta=.42;G.ft+=dt/(fpOn()?1.6:.72);if(G.ft>4)G.fpL=true;const q=Math.min(1,G.ft);G.hx=G.fx0+(G.fx1-G.fx0)*q;G.hy=G.fy0*(1-q)-Math.sin(q*Math.PI)*34;if(G.fpL&&PESCA.on){G.hx=tp.x+60;G.hy=2;PESCA.caiu(Math.sin(G.az)*G.D,Math.cos(G.az)*G.D);return}if(fpOn()?G.fpL:q>=1){G.st='sink';G.hy=2;splash(G.hx,9);SND.plop();G.idle=0;landHot()}}
 else if(G.st=='sink'||G.st=='haul'){ta=.55;const hv=G.st=='haul',sp=rod().reel*(hv?.75:1.05);
  if(G.held){G.hy-=sp*dt;G.hx-=(G.hx-tp.x-4)*Math.min(1,dt*sp/Math.max(20,G.hy+20)*.55);G.rt=(G.rt||0)-dt;if(G.rt<=0){SND.reel(.2);G.rt=.11}bend=hv?.55:.15}else G.hy+=(hv?10:27)*dt;
  G.hy=Math.min(G.hy,lineD(),bed.bed(clamp(G.hx,0,W-1))-3);
  if(G.hy<=1){if(hv){splash(G.hx,8);gotObj(G.o)}else reset()}
  else if(hv){G.o.x=G.hx;G.o.y=G.hy+6}else{const o=objs.find(o=>Math.hypot(o.x-G.hx,o.y-G.hy)<8);if(o&&!G.f){G.o=o;G.st='haul';SND.nib();toast(o.k=='bau'?'Prendeu num baú! Segure para puxar.':'Prendeu em algo… segure para puxar.')}}}
 else if(G.st=='nibble'){ta=.55;G.nt-=dt;G.ng-=dt;G.nk-=dt;bend=.12;if(G.nk<=0){SND.nib();FP.nib();G.nk=rnd(.18,.4);bend=.4;burst(G.hx,G.hy,'#ffffff',2)}if(G.nt<=0){G.st='bite';G.bw=G.nt=(1.15-G.f.sp.r*.1)*(has('boia')?1.4:1);SND.bite();SND.plop();FP.morde();useBait()}}
 else if(G.st=='bite'){ta=.5;bend=.7;G.nt-=dt;if(G.nt<=-(G.folga||0)){flee(G.f);G.f=null;G.st='sink';RITMO.contato(S.saida);toast('Demorou! O peixe levou a isca.');SND.lose();S.combo=0;hud()}}
 else if(G.st=='fight'){ta=.95;bend=.3+G.F.T*1.1;stepFight(dt)}
 G.ang+=(ta-G.ang)*Math.min(1,dt*(G.st=='fly'?18:7));G.bend+=(bend-G.bend)*Math.min(1,dt*9)}

// ---------- Desenho ----------
function tinted(c,l){const o=mk(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='multiply';x.fillStyle='rgb('+l.map(v=>Math.round(clamp(v,0,1)*255))+')';x.fillRect(0,0,o.width,o.height);x.globalCompositeOperation='destination-in';x.drawImage(c,0,0);return o}
function lit(){const l=sky.lit.map(v=>Math.round(clamp(v+sky.fl*.5,0,1)*18)/18),k=l+'';if(MANT.k!=k){MANT={k,b:tinted(BT.back,l),f:tinted(BT.front,l),m:tinted(man(),l)}}return MANT}
const px=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function pline(x0,y0,x1,y1,c,sag=0,w=1){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1));g.fillStyle=c;for(let i=0;i<=n;i++){const q=i/n;g.fillRect(Math.round(x0+(x1-x0)*q),Math.round(y0+(y1-y0)*q+Math.sin(q*Math.PI)*sag),w,w)}}
function drawSlices(c,x,y,slope){for(let i=0;i<c.width;i+=6)g.drawImage(c,i,0,6,c.height,x+i,y+Math.round((i-BT.ax)*slope),6,c.height)}
const EXC=['111','111','111','010','000','010'];
function bubble(x,y,ex){x=Math.round(x);y=Math.round(y);if(ex){px(x-4,y-11,INK,9,11);px(x-3,y-10,'#ffd23f',7,9);EXC.forEach((r,j)=>[...r].forEach((b,i)=>b=='1'&&px(x-1+i,y-9+j,'#c93a30')))}else{px(x-6,y-7,INK,13,7);px(x-5,y-6,'#fff',11,5);for(let i=0;i<3;i++)px(x-4+i*4,y-4-(Math.floor(G.t*5)%3==i?1:0),INK)}}
function draw(){
 if(fpOn()){FP.draw(resto/TIQUE);return}
 g=cg;const c=Math.round(camY),l=lit();g.globalAlpha=1;
 WATER.draw(g,W,H,{cam:c,t:G.t,dp:E.dp,sw:SW,nightK:sky.night,cover:sky.c,rain:sky.r,fog:sky.f*(1-sky.night*.45),flash:sky.fl,sunI:sky.sunI,moonI:sky.moonI,turb:E.id=='rio'?.85:E.id=='mangue'?.6:E.id=='lago'?.3:0,top:sky.top,bot:sky.bot,lit:sky.lit,sunC:sky.sunC,w0:v3(E.w[0]),w1:v3(E.w[1]),sun:sky.sun,moon:sky.moon},far);
 g.drawImage(bed,0,-c);
 // cardumes ao longe
 const sc=mix(E.w[0],E.w[1],.75);g.globalAlpha=.5;for(const s of shoal)for(let i=0;i<s.n;i++){const x=s.x+(i*17%43)-20,y=s.y-c+(i*29%19)+Math.sin(G.t*1.5+i)*1.5;px(x,y,sc,5,2);px(s.v>0?x-2:x+5,y-1,sc,2,4)}g.globalAlpha=1;
 // plantas
 for(const w of weeds){const b=bed.bed(w.x)-c+2;if(b<0||b-w.h>H)continue;for(let q=0;q<w.h;q++){const o=Math.sin(G.t*1.3+w.p+q*.16)*q*.12;if(w.k){px(w.x+o*.4,b-q,q>w.h-4?w.c:'#e8dcd0',2)}else px(w.x+o,b-q,(q%5<2)?mix(w.c,'#ffffff',.14):w.c,q<w.h*.6?2:1)}}
 // luz dançando no fundo raso
 if(E.dp<450&&sky.sunI>.1){g.fillStyle='rgba(255,255,225,'+(.17*sky.sunI)+')';for(let x=0;x<W;x+=2)if(Math.sin(x*.21+G.t*1.1)+Math.sin(x*.13-G.t*.8+2)>.9)g.fillRect(x,bed.bed(x)-c,2,2)}
 if(E.id=='abismo'||E.id=='mar')if(Math.random()<.1)parts.push({x:W*pick([.2,.62,.86]),y:E.dp-42,vx:rnd(-3,3),vy:-20,l:2.4,c:E.id=='mar'?'#9fd0e8':'#ff9a5a',b:1});
 // barco e pescador
 const by=boatY(),mx=manX(),bx=mx-BT.ax,yb=Math.round(by-BT.wl)-c,cs=1-BOATS[S.boat].calma,slope=clamp((wave(mx+18)-wave(mx-18))/36*cs,-.12,.12),tp=tip();
 if(yb<H&&yb+BT.h>0){drawSlices(l.b,bx,yb,slope);g.drawImage(l.m,mx-8,Math.round(by+BT.deck-21)-c);drawSlices(l.f,bx,yb,slope);
  for(let x=Math.max(0,bx+6);x<bx+BT.w-3;x+=1){const o=Math.sin(x*.5+G.t*3)+Math.sin(x*.23-G.t*2);if(o>.5)px(x,wave(x)-c+(o>1.3?-1:0),o>1.3?'rgba(255,255,255,.85)':'rgba(220,244,250,.55)')}}
 // peixes, lixo e baús
 for(const o of objs)if(o!=G.o)g.drawImage(icon(o.id),Math.round(o.x-5),Math.round(o.y-5+(o.fl?Math.sin(G.t+o.x)*2:0))-c);
 for(const f of fish)drawFish(f,c);
 // vara
 const wd=mix(rod().c,INK,1-(sky.lit[0]+sky.lit[1]+sky.lit[2])/3>.3?.3:0);{const n=34,ex=tp.hx+Math.cos(G.ang)*30,ey=tp.hy-Math.sin(G.ang)*30;for(let i=0;i<=n;i++){const q=i/n,x=tp.hx-3+(ex-tp.hx+3)*q+G.bend*5*q*q,y=tp.hy+2+(ey-tp.hy-2)*q+G.bend*11*q*q-c;px(x,y,i<5?'#5c3a22':wd,i<17&&S.rod>1?2:1,i<20?2:1)}px(tp.hx+1,tp.hy+1-c,'#7c8f98',3,3);
  const ax=mx-1,ay=by+BT.deck-(BT.seat?10:11)-c;pline(ax,ay,tp.hx,tp.hy+2-c,l.k&&sky.night>.6?'#7a4a5c':'#d85a4a',0,3);px(tp.hx,tp.hy+1-c,sky.night>.6?'#a08aa0':'#f2c79a',3,3)}
 // linha e isca
 if(G.st!='idle'&&G.st!='menu'&&G.st!='charge'&&G.st!='trip'){const lc=LINES[S.line].c,sy=wave(G.hx);const s=G.st=='fight'?(1-G.F.T)*10:G.st=='fly'?6:7;
  if(G.st=='fight'||G.held&&G.st!='fly')pline(tp.x,tp.y-c,G.hx,G.hy-c,lc,s*.4);else if(G.hy>4){pline(tp.x,tp.y-c,G.hx,sy-c,lc,s);pline(G.hx,sy-c,G.hx,G.hy-c,'rgba(235,248,250,.6)');px(G.hx-1,sy-3-c,'#ff5d4a',3,3);px(G.hx-1,sy-c,'#fff',3,2)}else pline(tp.x,tp.y-c,G.hx,G.hy-c,lc,s);
  if(G.o)g.drawImage(icon(G.o.id),Math.round(G.o.x-5),Math.round(G.o.y-5)-c);
  if(G.st!='fight'){px(G.hx,G.hy-c,'#e8eef0',1,4);px(G.hx-2,G.hy+3-c,'#c8d3d6',3);px(G.hx-2,G.hy+1-c,'#c8d3d6',1,2);const b={minhoca:'#f7a1b0',massa:'#ffd23f',camarao:'#ff7a5a',sardinha:'#6fa8e0',colher:'#ffffff',lula:'#f0a0b0',lume:'#aefcff',ouro:'#ffd23f'}[S.bait]||'#c8d3d6';px(G.hx-1,G.hy+4-c+Math.sin(G.t*5)*.6,b,3,3)}
 }else if(G.st!='menu')pline(tp.x,tp.y-c,tp.x+1,tp.y+9-c,'#eef4f5');
 // escuridão e campo de visão
 og.clearRect(0,0,W,H);const nt=sky.night;let any=false;for(let y=0;y<H;y+=4){const w=y+c;if(w<0)continue;const q=clamp(w/E.dp,0,1);let a=nt*.46*Math.min(1,w/50+.35)+(E.id=='abismo'?Math.pow(q,.7)*.86:E.id=='mar'?q*.5:q*.2);a=Math.min(.9,a);if(a>.02){any=true;og.fillStyle='rgba(3,8,24,'+a.toFixed(3)+')';og.fillRect(0,y,W,4)}}
 if(any){og.globalCompositeOperation='destination-out';const hole=(x,y,R)=>{for(const[k,a]of[[1,.3],[.74,.42],[.48,.6]]){og.fillStyle='rgba(0,0,0,'+a+')';og.beginPath();og.arc(Math.round(x),Math.round(y),R*k,0,7);og.fill()}};
  if(!['idle','menu','charge','fly','trip'].includes(G.st))hole(G.hx,G.hy-c,(E.dp>500?44:52)+(has('lanterna')?42:0)+(S.bait=='lume'?20:0));
  for(const f of fish){const s=sprite(f.sp,f.L,f.sh)[0];if(s.gl)hole(f.x,f.y-c,8+f.L*.3)}
  if(nt>.2){const lx=bx+BT.lamp[0],ly=by-c;for(let i=0;i<3;i++){og.fillStyle='rgba(0,0,0,'+.24*nt+')';og.beginPath();og.moveTo(lx-6+i*2,ly);og.lineTo(lx+6-i*2,ly);og.lineTo(lx+58-i*14,ly+120-i*18);og.lineTo(lx-34+i*10,ly+120-i*18);og.fill()}}
  og.globalCompositeOperation='source-over';g.drawImage(over,0,0)}
 // luzes que brilham
 g.globalCompositeOperation='lighter';if(nt>.15){const lx=bx+BT.lamp[0]+1,ly=yb+BT.lamp[1]+1+Math.round((BT.lamp[0]-BT.ax)*slope);for(const[r,a]of[[17,.07],[10,.12],[4,.4]]){g.fillStyle='rgba(255,200,110,'+a*nt+')';g.beginPath();g.arc(lx,ly,r,0,7);g.fill()}
  if(S.boat==3||S.boat==4){g.fillStyle='rgba(255,214,130,'+.36*nt+')';if(S.boat==3)for(const x of[43,52,61,34,47])g.fillRect(bx+x+1,yb+(x==34||x==47?41:18),6,5);else{for(let q=0;q<7;q++)g.fillRect(bx+55+q*10,yb+38,5,5);for(let q=0;q<6;q++)g.fillRect(bx+66+q*8,yb+19,6,5)}}
  if(BT.jan){g.fillStyle='rgba(255,214,130,'+.36*nt+')';for(const[x,y,w,h]of BT.jan)g.fillRect(bx+x,yb+y,w,h)}
  if(E.id=='abismo'){const a=(Math.sin(G.t*1.1)+1)/2;g.fillStyle='rgba(255,240,170,'+(.12+.3*a*a)*nt+')';g.beginPath();g.arc(W*.6+4,-HZ-55-c,5+a*9,0,7);g.fill()}
  for(let i=0;i<shoal.length*4;i++){const x=(i*61+G.t*6)%W,y=14+(i*37)%70;if(Math.sin(G.t*2+i*1.7)>.5&&y>c)px(x,y-c,'rgba(90,220,220,'+.5*nt+')')}}
 for(const f of fish){const s=sprite(f.sp,f.L,f.sh)[Math.floor(f.ph)%4];if(s.gl){const a=hex(s.glow),x=f.dir>0?f.x-s.cv.width/2+s.gl[0]:f.x+s.cv.width/2-s.gl[0],y=f.y-s.cv.height/2+s.gl[1]-c;for(const[r,k]of[[7,.1],[3.5,.2],[1.5,.5]]){g.fillStyle='rgba('+a+','+k*(.7+.3*Math.sin(G.t*4+f.x))+')';g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
  if(f.sh&&Math.random()<.2)px(f.x+rnd(-f.L/2,f.L/2),f.y+rnd(-6,6)-c,'#fff6b0')}
 if(S.bait=='lume'&&['sink','nibble','bite'].includes(G.st)){g.fillStyle='rgba(130,250,255,.22)';g.beginPath();g.arc(G.hx,G.hy+4-c,8+Math.sin(G.t*4),0,7);g.fill()}
 g.globalCompositeOperation='source-over';
 for(const p of parts){g.globalAlpha=Math.min(1,p.l*2);px(p.x,p.y-c,p.c,p.g?1:p.b?2:2,p.b?2:p.g?1:2)}g.globalAlpha=1;
 // balões
 for(const f of fish)if(f.st=='look'||f.st=='come')bubble(f.x,f.y-c-f.L*.3-4,false);
 if(G.st=='nibble')bubble(G.hx,G.hy-c-12,false);if(G.st=='bite')bubble(G.hx,G.hy-c-12+Math.sin(G.t*30),true);
 if(G.st=='idle'&&!G.modal&&G.pow==0&&S.catches==0){}
 // chuva na frente
 if(sky.r>.03){g.fillStyle='rgba(205,228,240,.55)';const n=sky.r*W*.42,wi=.18+WIND.sp*.03;for(let i=0;i<n;i++){const s=(i*.6180339)%1,y=((s*997+G.t*(260+s*90))%(H+30))-15,x=((i*37.7+y*wi+G.t*20)%(W+40))-20;const wy=wave(x)-c;if(y<wy-(s*HZ*.9)){g.fillRect(x|0,y|0,1,4);if(wi>.3)g.fillRect((x|0)+1,(y|0)+3,1,3)}}for(let i=0;i<n*.22;i++){const s=h01(i+Math.floor(G.t*8)*13),x=s*W|0,y=wave(x)-c-h01(i*3+Math.floor(G.t*8))*HZ*.8;px(x-1,y,'rgba(235,248,252,.6)',3);if(i%3==0)px(x,y-2,'rgba(235,248,252,.8)')}}}
const h01=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
function drawFish(f,c){const y=f.y-c;if(y<-60||y>H+60)return;const s=sprite(f.sp,f.L,f.sh)[Math.floor(f.ph)%4],w=s.cv.width,h=s.cv.height;g.save();const T=f.st=='hook'&&G.F?clamp((f.sp.a.t=='jelly'||f.sp.a.t=='horse')?0:G.F.jump?-.9+(.9-G.F.jump)*2:G.F.mode=='pull'?.3:.45,-1,1):0;
 g.translate(Math.round(f.x),Math.round(y));if(f.dir<0)g.scale(-1,1);if(T)g.rotate(f.dir>0?T:-T*0-.4);g.drawImage(s.cv,-Math.round(w/2),-Math.round(h/2));g.restore()}


// ---------- Interface ----------
// avisa: notícia que não tem a ver com o que a pessoa faz agora (nível, missão, aquário). Espera o peixe sair da linha e da mão
let tq=[];const avisa=(m,hot)=>{/peixe|emerg/.test(RITMO.fase)?tq.push([m,hot]):toast(m,hot)};
function toast(m,hot){if(PESCA.guarda([m,hot]))return;/* no toque e no celular não há tecla */if(G.touch)m=m.replace('aperte E','toque no botão');const t=$('#toast'),d=document.createElement('div');d.className='box'+(hot?' hot':'');d.textContent=m;t.append(d);while(t.children.length>3)t.firstChild.remove();setTimeout(()=>d.remove(),hot?3400:2600)}
$('#cic').getContext('2d').drawImage(icon('moeda'),0,0);
let hudT=0;function hud(){$('#place').textContent=S.env?E.n:MARGEM.on?MARGEM.nome():SPOTS[S.spot].n;const h=Math.floor(S.hour),m=Math.floor((S.hour%1)*6)*10;$('#clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');drawTide();$('#coins').textContent=fmt(S.coins);$('#lvl').textContent='Nível '+S.lv+(S.combo>1?', sequência x'+S.combo:'');$('#xpb i').style.width=S.xp/need(S.lv)*100+'%'}
function drawTide(){const A=TIDE[E.id]&&(TIDE[E.id][0]+TIDE[E.id][1]),t=$('#tidet'),c=$('#tide');c.hidden=!A;t.textContent=(A?(Math.abs(tide.cur)<.18?'Maré parada':tide.cur>0?'Maré enchendo':'Maré vazando')+(novato()?', '+(tide.h>.05?'+':'')+(Math.abs(tide.h)<.05?0:tide.h).toFixed(1).replace('.',',')+' m':''):'Água sem maré')+'\n'+moonN()[0].toUpperCase()+moonN().slice(1);if(!A)return;const x=c.getContext('2d'),w=c.width,h=c.height;x.clearRect(0,0,w,h);x.fillStyle='#d8eedd';x.fillRect(0,0,w,h);for(let i=0;i<w;i++){const v=tideAt((i-w*.25)/w*22),y=h/2-v/(A*1.15)*(h/2-2);x.fillStyle=i<w*.25?'#9cc7cf':'#4fa9ba';x.fillRect(i,Math.round(y),1,h)}const y=h/2-tide.h/(A*1.15)*(h/2-2);x.fillStyle='#17323a';x.fillRect(Math.round(w*.25)-2,Math.round(y)-2,5,5);x.fillStyle='#ff5d4a';x.fillRect(Math.round(w*.25)-1,Math.round(y)-1,3,3)}
function dock(){const mr=S.miss.filter(m=>m.c>=m.n).length,b=BAITS[S.bait];const it=[['isca',b.ic||S.bait,b.pack?'Isca '+(S.baits[S.bait]||0):'Isca'],['mapa','mapa','Mapa'],['loja','loja','Loja',S.balde.length],['album','album','Álbum'],['aquario','aquario','Aquário'],['missao','missao','Missões',mr],...(document.body.classList.contains('fp')||innerWidth<760?[]:[['ajuste','ajuste','Ajustes']])];$('#cam').textContent=fpOn()?'Ver de lado':'Primeira pessoa';$('#cam').hidden=!FP.ok||fpOn();const gb=$('#gear');if(!gb.firstChild)gb.append(show(icon('ajuste'),2.4),'Ajustes');gb.hidden=!(document.body.classList.contains('fp')||innerWidth<760);const d=$('#dock');d.textContent='';for(const[id,ic,tx,n]of it){const e=document.createElement('button');e.id='d-'+id;e.append(show(icon(ic),2.4),tx);if(n){const s=document.createElement('span');s.className='n';s.textContent=n;e.append(s)}e.onclick=()=>open_(id);d.append(e)}}
// números e textos de ajuda saem da tela depois dos primeiros peixes; o comando e a barra da briga ficam
const novato=()=>S.catches<3,noFundo=()=>G.hy>=bed.bed(clamp(G.hx,0,W-1))-3.6;
const HINT={idle:()=>S.catches<3?(fpOn()?'Mire na água, segure para carregar e solte para arremessar':'Segure na água para carregar o arremesso e solte no alto'):'Segure e solte para arremessar',charge:()=>'Solte com a barra cheia',sink:()=>fpOn()?(noFundo()?'A linha afrouxou: a isca está no fundo. Segure para subir':'A isca afunda sozinha. Segure para subir e fique de olho na boia'):'A isca afunda sozinha. Segure para subir e leve até um peixe',nibble:()=>'Está beliscando… espere',bite:()=>'Agora! Toque para fisgar',haul:()=>'Segure para puxar'};
const HCEL={idle:()=>'Aponte e puxe o celular para trás até o alvo chegar onde você quer. Depois jogue para a frente',charge:()=>'Solte quando o alvo estiver onde você quer',bite:()=>'Agora! Puxe o celular para cima ou toque no botão'};
function ui(){const un0=['sink','nibble','bite','fight','haul'].includes(G.st);if(cv.hidden!=fpOn()){cv.hidden=fpOn()}fv.hidden=!fpOn();const fo=PESCA.ativa?PESCA.botao():fpOn()&&!G.modal&&G.st!='menu'&&G.st!='fight'&&G.st!='bite'?FP.foc:null,ab=$('#act');ab.hidden=!fo||COLOSSO.mudo;/* com o mouse o letreiro só mostra a tecla: ele fica onde se mira, e o clique é do arremesso */ab.style.pointerEvents=G.touch?'':'none';/* no cerco a tecla vale antes de o letreiro aparecer, e ao lado do olho não há letreiro */if(fo){const t=ACT[fo.k](fo);if(ab.dataset.t!=t){ab.dataset.t=t;ab.innerHTML='<b>E</b> '+t}ab.style.transform='translate('+Math.round(clamp(fo.x*FP.scl,110,innerWidth-110))+'px,'+Math.round(clamp(fo.y*FP.scl-74,60,innerHeight-190))+'px) translateX(-50%)'}const f=G.st=='fight'&&!PESCA.on&&G.F,on=!G.modal&&G.st!='menu';document.body.classList.toggle('ptoque',PESCA.ativa&&!!G.touch&&!G.cel&&!G.modal&&G.st!='deck');$('#power').hidden=G.st!='charge';if(G.st=='charge'){const i=$('#power i');i.style.width=G.pow*100+'%';i.style.background=G.pow>.93?'#ff5d4a':'#ffd23f'}
 $('#fight').hidden=!f;if(f){const c=$('#cmd'),p=f.mode=='pull',tx=f.jump?'Saltou! Solte!':p&&f.T>.5&&G.held?'Solte!':p?(fpOn()?((G.lean||0)*-f.side>.3?'Isso, segure firme!':(G.cel?'Incline para a ':'Puxe a vara para a ')+(f.side>0?'esquerda':'direita')+'!'):'Ele está puxando'):f.warn?'Cuidado…':'Recolha!';if(c.textContent!=tx)c.textContent=tx;f.cmd=tx;c.className=p||f.warn?'pull':'';$('#tens b').style.left=f.T*100+'%';$('#stam i').style.width=f.stam*100+'%';$('#fn').textContent=S.album[f.sp.id]||has('sonar')?f.sp.n:'O que será?';$('#fd').textContent='Fôlego do peixe'}
 const h=G.st=='corrico'?CORRICO.dica:G.st=='idle'&&NAV.remo?NAV.dica:PESCA.gesto()?PESCA.gesto:novato()&&!PESCA.ativa&&!PESCA.perda&&(G.cel&&HCEL[G.st]||HINT[G.st]);$('#hint').hidden=!(on&&h);if(h){const t=h();if($('#hint').textContent!=t)$('#hint').textContent=t}
 const dp=$('#depth'),un=['sink','nibble','bite','fight','haul'].includes(G.st);dp.hidden=!(on&&un&&novato()&&!PESCA.on);if(un&&novato()&&!PESCA.on){const m=Math.max(0,G.hy/E.dp*E.m),lim=G.hy>=lineD()-1&&LINES[S.line].d<E.dp-7;dp.innerHTML=(E.m>99?fmt(Math.round(m/10)*10):m.toFixed(1).replace('.',','))+' m'+(lim?'<small>fim da linha</small>':'')}}

let tab={loja:'vara',album:0};
function open_(id){if(['charge','fly','fight','bite','nibble','trip','deck','mao','covo'].includes(G.st))return;
 // abriu a loja com as linhas na água
 if(id=='loja')CORRICO.recolhe('loja');
 SND.click();G.modal=id;G.held=false;$('#veil').hidden=false;$('#sheet').hidden=false;$('#card').hidden=true;render();$('#body').scrollTop=0;$('#shut').focus({preventScroll:true})}
function close_(){if(G.modal=='card'||G.modal=='dormindo'||G.modal=='fossa')return;if(G.modal=='pesca')PESCA.fecha();if(G.modal=='covo')COLETA.fecha();G.modal=null;$('#veil').hidden=true;dock();hud();save()}
$('#shut').onclick=()=>{SND.click();close_()};$('#veil').addEventListener('pointerdown',e=>{if(e.target.id=='veil')close_()});
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
function row(ic,h,btn,fn,dis,on,go){const r=el('div','row'+(on?' on':''));r.append(ic,el('div','',h));if(btn){const b=el('button',go?'go':'',btn);b.disabled=!!dis;b.onclick=fn;r.append(b)}$('#body').append(r);return r}
const meter=(l,v)=>'<p>'+l+'</p><div class="meter"><i style="width:'+Math.round(clamp(v,.03,1)*100)+'%"></i></div>';
// dois cliques seguidos compram uma coisa só: depois da compra a lista anda, e o segundo cairia no botão de outra peça. Repetir a mesma isca vale. Devolve se é esse segundo clique
let pagou=[-1e9,0];const duplo=c=>{const t=performance.now();if(t-pagou[0]<400&&c!=pagou[1])return true;pagou=[t,c];return false};
function pay(c){if(S.coins<c||duplo(c))return false;S.coins-=c;SND.coin();return true}
function tabs(list,cur,fn){const t=$('#tabs');t.textContent='';for(const[id,n]of list){const b=el('button','',n);b.setAttribute('aria-pressed',id===cur);b.onclick=()=>{SND.click();fn(id);render();$('#body').scrollTop=0};t.append(b)}
 // no celular em pé as abas não cabem: a escolhida fica à vista
 const a=t.querySelector('[aria-pressed=true]');if(a&&t.scrollWidth>t.clientWidth)t.scrollLeft=a.offsetLeft-t.offsetLeft-(t.clientWidth-a.offsetWidth)/2}
function render(){const B=$('#body'),id=G.modal,ti=$('#stt');const sc=B.scrollTop;B.textContent='';$('#tabs').textContent='';hud();
 if(id=='loja'){ti.textContent='Loja: '+fmt(S.coins)+' moedas';
  tabs([['vara','Varas'],['linha','Linhas'],['isca','Iscas'],['item','Itens'],['barco','Barcos'],['guardar','Guardar o peixe'],['mercado','Mercado']],tab.loja,v=>tab.loja=v);
  NAMAO.vendas();ECON.topo(B);
  if(tab.loja=='guardar'){BORDO.telaGelo(1);NAMAO.loja()}
  if(tab.loja=='mercado')ECON.mercado(B);
  const diz=(q,i)=>{const t=ECON.pratica(q,i);return t?'<p>'+t+'</p>':''};
  const buy=(i,arr,key,owned,ic,h)=>{const o=S[owned].includes(i),on=S[key]==i;
   row(ic,h,on?'Em uso':o?'Usar':fmt(arr[i].cost),()=>{
    if(!o){if(!pay(arr[i].cost))return;S[owned].push(i)}else SND.click();
    S[key]=i;
    if(key=='boat'){FP.ok&&FP.setBoat();G.bail=0;BT=boatSprite(i,mix(E.w[0],E.w[1],.25));MANT={};NAV.reset();LOOSE.reset()}
    // trocou de barco: o viveiro muda de tamanho. S.boat já é o novo
    if(key=='boat')PESCA.viva.sobrou(BALDE.aperta(S,CLIMA.agora));
    save();render()},on||!o&&S.coins<arr[i].cost,on,!o)};
  const feita=(tab.loja=='vara'||tab.loja=='linha')&&TRALHA.loja(tab.loja);   // a tela nova das varas e linhas (tralha.js). Falso: vale a de sempre
  if(tab.loja=='vara'&&!feita)RODS.forEach((r,i)=>buy(i,RODS,'rod','rods',show(rodIcon(i),3),'<b>'+r.n+'</b>'+meter('Força',Math.log(r.pw*1.35)/2.7)+meter('Recolhimento',r.reel/84)+diz('vara',i)));
  if(tab.loja=='linha'&&!feita)LINES.forEach((r,i)=>buy(i,LINES,'line','lines',show(lineIcon(i),3),'<b>'+r.n+'</b><p>'+r.txt+'</p>'+diz('linha',i)));
  if(tab.loja=='barco')ORDEM_B.filter(i=>VENDE(BOATS[i])||S.boats.includes(i)).forEach(i=>{const r=BOATS[i],b=boatSprite(i,'#2f7f9a'),c=mk(b.w,b.h),x=c.getContext('2d');x.drawImage(b.back,0,0);x.drawImage(man(),b.ax-8,b.wl+b.deck-21);x.drawImage(b.front,0,0);
   const cc=show(c,1);const z=Math.min(2,(innerWidth<560?120:250)/b.w);cc.style.width=b.w*z+'px';cc.style.height=b.h*z+'px';
   buy(i,BOATS,'boat','boats',cc,'<b>'+r.n+'</b><p>'+r.txt+'</p>'+(r.b?'<p>Vende '+Math.round(r.b*100)+'% mais caro.</p>':'')+diz('barco',i))});
  if(tab.loja=='isca')for(const k in BAITS){const b=BAITS[k],own=b.perm?S.baits[k]:0;
   if(k=='minhoca'||!VENDE(b))continue;
   row(show(icon(b.ic||k),4),'<b>'+b.n+(b.pack?', '+b.pack+' un.':'')+'</b><p>'+b.txt+(b.pack?' Você tem '+(S.baits[k]||0)+'.':'')+'</p>',own?'Comprada':fmt(b.cost),()=>{if(!pay(b.cost))return;S.baits[k]=b.perm?1:(S.baits[k]||0)+b.pack;S.bait=k;save();render()},own||S.coins<b.cost,false,!own)}
  if(tab.loja=='item'){
   for(const k in GEAR){const b=GEAR[k],own=has(k);
    if(!VENDE(b))continue;
    // os seis aparelhos. SONDA.loja() desenha as linhas deles e devolve falso se não puder
    if(k=='sonar'&&SONDA.loja())continue;
    // o viveiro e o corrico pedem um casco que os leve: sem nenhum, não se vende. Com outro barco na mão, a linha diz
    const q={viveiro:'viveiro',corrico:'linhas'}[k],leva=i=>!q||FB(i)[q]>0,nunca=!own&&!S.boats.some(leva);
    row(show(icon(b.ic||k),4),'<b>'+b.n+'</b><p>'+b.txt+(nunca?' Precisa de barco a motor.':leva()?'':' Não serve no barco de agora.')+'</p>'+diz('item',k),nunca?'':own?'Comprado':fmt(b.cost),()=>{if(!pay(b.cost))return;S.gear[k]=1;save();render()},own||S.coins<b.cost,own,!own)}
   for(const k in CONS){const b=CONS[k],n=S.cons[k]||0;
    const r=row(show(icon(k),4),'<b>'+b.n+'</b><p>'+b.txt+' Você tem '+n+'.</p>'+diz('item',k),fmt(b.cost),()=>{if(!pay(b.cost))return;S.cons[k]=n+1;save();render()},S.coins<b.cost,false,true)}}}
 else if(id=='isca'){ti.textContent='Escolher isca';
  const sel=k=>{S.bait=k;SND.click();close_()};
  // os conjuntos prontos, no alto da janela
  TRALHA.janela();
  for(const k in BAITS){const b=BAITS[k];
   if(k!='minhoca'&&!S.baits[k])continue;
   // a isca viva não está em S.baits: a linha dela é à parte
   if(k=='minhoca')PESCA.viva.janela();
   row(show(icon(b.ic||k),4),'<b>'+b.n+(b.pack?' x'+S.baits[k]:'')+'</b><p>'+b.txt+'</p>',S.bait==k?'Em uso':'Usar',()=>sel(k),S.bait==k,S.bait==k)}
  for(const k of['chamariz','cafe'])if(S.cons[k])row(show(icon(k),4),'<b>'+CONS[k].n+' x'+S.cons[k]+'</b><p>'+CONS[k].txt+'</p>','Usar agora',()=>{S.cons[k]--;if(!S.cons[k])delete S.cons[k];if(k=='cafe')S.cafe=3;else G.cham=90;toast(CONS[k].n+' ativado!','hot');SND.coin();close_()},false,false,true);
  COLETA.linhas();ECON.linhaMarcar();
  const b=el('button','go','Comprar mais iscas');b.onclick=()=>{tab.loja='isca';G.modal='loja';render()};B.append(b);
  if(PESCA.on){const t=el('button','','Linha, vara e chumbo');t.style.marginLeft='8px';t.onclick=()=>{SND.click();PESCA.abre('tralha')};B.append(t)}}
 else if(id=='balde'){NAMAO.painel(B,ti);BORDO.telaGelo()}
 else if(id=='bordo')BORDO.painel(B,ti);
 else if(id=='covo')COLETA.painel(B,ti);
 else if(id=='visor')COLETA.visor(B,ti);
 else if(id=='ponto')ECON.escolheNota(B,ti);
 else if(id=='viagem')ECON.painel(B,ti);
 else if(id=='mapa'){ti.textContent='Mapa da baía';NAMAO.vendas();MARGEM.guarda();row(show(icon('onda'),4),'<b>Boletim do tempo</b><p>Tempestades do mundo, contratos, cenas prontas e tempestade livre.</p>','Abrir',()=>{SND.click();G.modal='boletim';render()});BORDO.mapa();const real=BAIA.pronto,peq=innerWidth<620,quadro=(c,x0,z1,m,todos)=>{const w=el('div'),mp=show(c,1);w.style.cssText='position:relative;box-shadow:0 0 0 3px var(--k);margin-bottom:14px';mp.style.cssText='width:100%;height:auto;display:block';w.append(mp);const em=(X,Z)=>[(X-x0)/m/c.width*100,(z1-Z)/m/c.height*100],poe=(X,Z,t,k)=>{const[x,y]=em(X,Z);if(x<1||x>99||y<2||y>98)return;const b=el('span','lug'+(k||'')+(x>82?' lf':''),t);b.style.left=x+'%';b.style.top=y+'%';w.append(b)};
   for(const[X,Z,t,g]of MARGEM.NOMES)if(todos?g!=2&&(g!=3||!peq):!peq&&!(g&1))poe(X,Z,t);for(const q of ACHADO.marcas(0))poe(q.x/BAIA.ESCALA,q.z/BAIA.ESCALA,'<i></i>',' ach');B.append(w);return[w,em,()=>MARGEM.on&&poe(OFF.x/BAIA.ESCALA,OFF.z/BAIA.ESCALA,'<i style="transform:rotate('+Math.round(NAV.h*57.3)+'deg)"></i>',' eu')]};
  const pin=(w,x,y,n,on,ok,fn,why)=>{const b=el('button',on?'pin on':ok?'pin':'pin no','<i></i><span>'+n+'</span>');b.style.left=x+'%';b.style.top=y+'%';if(x>(peq?55:70))b.classList.add('lf');b.title=ok?n:why;b.onclick=()=>{if(on)return;if(ok)fn();else toast(why)};w.append(b)},geo=g=>[GEO.x(g[0])/240*100,GEO.y(g[1])/154*100];
  const lugares=(w,em)=>SPOTS.forEach((p,i)=>pin(w,...em(p,i),p.n.split(',')[0],S.env==0&&S.spot==i,S.lv>=p.lv,()=>travel(0,i),p.n+' libera no nível '+p.lv+'.'));
  if(real){const c=MARGEM.CARTA,[w,em,eu]=quadro(MARGEM.carta(),c.x,c.z,c.m);lugares(w,(p,i)=>em(...BAIA.PARTIDA[MARGEM.SPOT[i]]));ECON.pinos(w,em);eu();
   if(MARGEM.on){const X=Math.round(OFF.x/BAIA.ESCALA/500)*500-8750,Z=Math.round(OFF.z/BAIA.ESCALA/500)*500+5320,k=X+'/'+Z+'/'+BAIA.faltam;B.append(el('p','','<b>Perto do barco</b>'));quadro(mapaT.k==k?mapaT.c:(mapaT={k,c:cartaBaia(250,152,X,Z,70)}).c,X,Z,70,1)[2]();
    if(!NAV.anc&&G.st=='idle'){const b=el('button','','Voltar '+['ao Rocio','a Antonina','à Baía das Laranjeiras','à Ilha do Mel'][S.spot]);b.onclick=()=>travel(0,S.spot,1);const p=el('p');p.append(b);B.append(p)}}ECON.lista(B);B.append(el('p','','<b>Outros ambientes</b>'))}else ECON.lista(B);
  const w=el('div');w.style.cssText='position:relative;box-shadow:0 0 0 3px var(--k)';const mp=show(real?MARGEM.antigo():baiaMapa(),1);mp.style.cssText='width:100%;height:auto;display:block';if(real)w.style.maxWidth='480px';w.append(mp);
  if(!real)lugares(w,p=>geo(p.g));const why=i=>ENVS[i].n+': '+VIDA.falta(i);
  for(const[g,n,i]of[[[-48.475,-25.522],'Ilha da Cotinga',1],[[-48.225,-25.60],'Alto-mar',5],[[-48.755,-25.34],'Lago da Serra',2]])pin(w,...geo(g),n,S.env==i,canGo(i),()=>travel(i),why(i));B.append(w);
  const cur=S.env==0?SPOTS[S.spot]:null;B.append(el('p','',(cur?'<b>'+(MARGEM.on?MARGEM.nome():cur.n)+'.</b> '+(MARGEM.on?'':cur.txt+' '):'')+(BAIA.pronto?'Não serve para navegar: as profundidades são estimadas e as distâncias do jogo são cinco vezes menores. <small>Mapa: © OpenStreetMap contributors (ODbL). Relevo: Copernicus DEM GLO-30, © DLR e.V., © Airbus. Mangue: Global Mangrove Watch v3 (CC BY 4.0).</small>':'Mapa ilustrado, não serve para navegar.')));VIDA.lugares(B)}
 else if(id=='boletim')BOLETIM.mostra(B,ti);
 else if(id=='passeio')BOLETIM.fimTela(B,ti);
 else if(id=='saida')SAIDAS.tela(B,ti);
 else if(id=='prova')PROVAS.tela(B,ti);
 else if(id=='album')VIDA.album(B,ti);
 else if(id=='aquario'){const got=tankGot();ti.textContent='Aquário: '+S.tank.length+' de '+S.cap;const c=mk(200,92);c.style.cssText='width:100%;height:auto;box-shadow:0 0 0 3px var(--k)';c.id='tank';B.append(c);tankInit();
  row(show(icon('moeda'),4),'<b>'+fmt(got)+' moedas dos visitantes</b><p>Rende '+tankInc().toLocaleString('pt-BR',{maximumFractionDigits:1})+' por minuto, até 2 horas acumuladas, mesmo com o jogo fechado.</p>','Coletar',()=>{S.coins+=got;S.tt=Date.now();SND.coin();save();render()},got<1,false,true);
  if(S.cap<18){const k=S.cap==6?600:4500;row(show(icon('aquario'),4),'<b>Aumentar o aquário</b><p>Mais 6 vagas.</p>',fmt(k),()=>{if(pay(k)){S.cap+=6;save();render()}},S.coins<k,false,true)}
  if(!S.tank.length)B.append(el('p','','Quando pescar algo bonito, escolha "Aquário" em vez de vender.'));S.tank.forEach((f,i)=>{const sp=SP[f.id],p=Math.round(price(sp,f.q,f.sh)*(1+BOATS[S.boat].b));row(show(sprite(sp,26,f.sh)[0].cv,1.6),'<b>'+sp.n+(f.sh?' dourado':'')+'</b><p>'+kgT(kg(sp,f.q))+', '+rate(f).toLocaleString('pt-BR',{maximumFractionDigits:1})+' por minuto</p>','Vender '+fmt(ECON.quanto(S,[{id:f.id,v:p,sh:f.sh}])),()=>{const g0=tankGot();S.coins+=g0;ECON.vende(S,[{id:f.id,v:p,sh:f.sh}]);S.tt=Date.now();S.tank.splice(i,1);SND.coin();save();render()})})}
 else if(id=='missao'){ti.textContent='Missões';if(!ECON.missoes(B)){S.miss.forEach((m,i)=>{const d=m.c>=m.n,ic=m.t=='sp'?show(sprite(SP[m.id],24)[0].cv,1.6):show(icon({lixo:'garrafa',perf:'boia',combo:'colher',env:'mapa',noite:'lanterna'}[m.t]||'album'),4);row(ic,'<b>'+m.x+'</b>'+meter(m.c+' de '+m.n+'. Prêmio: '+fmt(m.r)+' moedas',m.c/m.n),d?'Pegar prêmio':'Trocar',()=>{if(d){S.coins+=m.r;SND.win(2);addXP(Math.round(ENVS[S.env].xp*3))}else SND.click();S.miss.splice(i,1);const n=newMiss();S.miss.splice(i,0,n);save();render();dock()},false,d,d)});B.append(el('p','','Maior sequência sem perder peixe: '+S.best+'. Cada peixe seguido aumenta o preço em 8%, até 80%.'))}}
 else if(id=='celular')CEL.painel(B,ti);
 else if(id=='mergulho'||id=='fundo')FOSSA.tela(B,ti);
 else if(id=='pesca')PESCA.painel(B,ti);
 else if(id=='creditos')VIDA.creditos(B,ti);
 else if(id=='camera')ACHADO.tela(B,ti);
 else if(id=='ajuste'){ti.textContent='Ajustes';CEL.linha();if(FP.ok)PESCA.linha();row(show(icon('sonar'),4),'<b>Campo de visão (FOV)</b><p>'+['Fechado: tudo mais perto.','Normal.','Aberto: mostra mais mar.'][S.fov]+'</p>','Mudar',()=>{S.fov=(S.fov+1)%3;SND.click();resize();save();render()});
  if(FP.ok){const m=FP.info(),nao=m.leve&&m.porque;row(show(icon('album'),4),'<b>Imagem</b><p>'+(m.leve?'Leve, para TV simples.':'Completa.')+(nao?' Este aparelho não abre a completa ('+esc(m.porque)+').':'')+'<br><small>'+esc(m.gpu||'placa não informada')+', '+(m.fps?m.fps+' quadros por segundo, ':'')+m.tela+'</small></p>',nao?'Tentar completa':m.leve?'Usar completa':'Usar leve',()=>{SND.click();save();m.troca()})}
  if(FP.ok){row(show(icon('mapa'),4),'<b>Câmera</b><p>'+(S.view?'Primeira pessoa.':'Vista de lado.')+'</p>','Trocar',()=>{swapCam();render()});
   AMBIENTE.titulo('Conforto');BORDO.conforto();
   const sw=[[1,'Realista: o corpo sente a onda inteira.'],[.55,'Suave.'],[.18,'Mínimo: bom para quem enjoa.']],k=Math.max(0,sw.findIndex(a=>a[0]==S.sway));row(show(icon('boia'),4),'<b>Balanço do barco</b><p>'+sw[k][1]+'</p>','Mudar',()=>{S.sway=sw[(k+1)%3][0];SND.click();save();render()})}
  AMBIENTE.conforto();
  if(FP.ok)row(show(icon('balde'),4),'<b>Água na tela</b><p>'+(S.agua?'A água que espirra molha a vista.':'A vista fica sempre limpa.')+'</p>',S.agua?'Tirar':'Mostrar',()=>{S.agua=S.agua?0:1;SND.click();save();render()});
  row(show(icon('visor'),4),'<b>Bichos grandes</b><p>'+(S.bl?'Baleias e tubarões passam longe do barco.':'Às vezes passam perto do barco.')+'</p>',S.bl?'Deixar chegar perto':'Manter longe',()=>{S.bl=S.bl?0:1;SND.click();save();render()});
  row(show(icon('onda'),4),'<b>Sustos do mar</b><p>'+(S.susto?'Baleia, onda grande e raio batem forte no som.':'Os mesmos acontecimentos, com som mais baixo.')+'</p>',S.susto?'Suavizar':'Normais',()=>{S.susto=S.susto?0:1;SND.click();save();render()});
  row(show(icon('lanterna'),4),'<b>Clarões de raio</b><p>'+(S.clarao>.5?'Normais.':'Reduzidos: luz fraca e sem piscar.')+'</p>',S.clarao>.5?'Reduzir':'Normais',()=>{S.clarao=S.clarao>.5?.12:1;SND.click();save();render()});
  AMBIENTE.titulo('Som');
  row(show(icon('cafe'),4),'<b>Som</b><p>'+(S.mute?'Desligado.':'Ligado.')+'</p>',S.mute?'Ligar':'Desligar',()=>{S.mute=!S.mute;SND.mute();save();render()});
  {const m=['Automático: escolhe pelo aparelho.','Fones: dá para ouvir de que lado e se é na frente ou atrás.','Caixas ou TV: esquerda e direita.','Mono: o mesmo som nos dois lados.'];row(show(icon('som'),4),'<b>Onde você ouve</b><p>'+m[S.som]+'</p>','Mudar',()=>{S.som=(S.som+1)%4;SND.click();save();render()})}
  AMBIENTE.legendas();AMBIENTE.titulo('Partida');SAIDAS.linha();
  if(G.prova)B.append(el('div','info','<b>Seu progresso</b><p>Está guardado como você deixou. O código aparece aqui depois de Encerrar.</p>'));else{const w=el('div','info','<b>Seu progresso</b><p>'+(G.semSave?'Este navegador não deixou salvar. Copie o código do progresso e guarde: ele traz tudo de volta.':'Fica salvo neste navegador. Para levar a outro aparelho, copie o código e cole lá.')+'</p>'),ta=el('textarea');ta.id='code';ta.setAttribute('aria-label','Código do progresso');ta.value=btoa(unescape(encodeURIComponent(JSON.stringify(disco()))));const b1=el('button','','Copiar'),b2=el('button','','Carregar código'),b3=el('button','','Recomeçar do zero'),bt=el('div');bt.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:10px';
  b1.onclick=async()=>{try{await navigator.clipboard.writeText(ta.value);b1.textContent='Copiado'}catch(e){ta.select();b1.textContent='Selecionado, copie'}};b2.onclick=()=>{try{const o=fix(JSON.parse(decodeURIComponent(escape(atob(ta.value.trim())))));if(!o)throw 0;S=o;MARGEM.muda();NAV.esquece();comeca();fillMiss();reset();resize();save();toast('Progresso carregado.');close_()}catch(e){b2.textContent='Código inválido'}};let sure=0;b3.onclick=()=>{if(!sure++){b3.textContent='Apagar tudo mesmo?';b3.className='go';return}S=NEW();NAV.esquece();comeca();fillMiss();reset();resize();save();close_()};bt.append(b1,b2,b3);w.append(ta,bt);B.append(w)}
  row(show(icon('album'),4),'<b>Como jogar</b><p>Segure e solte para arremessar. A isca afunda; segure para subir. '+(S.pesca&&FP.ok?'Quando a boia afundar, '+(S.fs?'segure o botão':'puxe rápido para cima: o mouse, o dedo ou o celular. No teclado, a tecla F')+'. Na briga, segure para recolher, deixe a linha correr quando ele corre e leve a vara para o lado contrário do peixe. O resto está em Pesca nova, Como funciona.':'Quando o peixe morder, toque. Na briga, segure para recolher e solte quando ele puxar, inclinando a vara para o lado contrário do peixe.')+' Olhe para um objeto e aperte E para usar ou pegar. Olhe em volta com o mouse, arrastando o dedo ou com as setas. No teclado, a barra de espaço é o botão de segurar. Tecla V troca a câmera.</p><p><b>Remar.</b> No barco a remo, toque em Remar ou aperte R. W rema, A e D viram, S freia. No toque, segure no meio da tela ou de um lado. A âncora fica na proa.</p><p><b>Onde pescar.</b> Leia a água: mangue, pedra, marola e gaivota mostram onde o peixe está, e isso muda com a maré e a hora. O lugar esfria se você insistir.</p><p><b>Tempo feio.</b> O barco a remo enche na onda alta. Tire a água com o balde, jogue a âncora ou reme para trás do mangue.</p>');
  row(show(icon('album'),4),'<b>Créditos</b><p>De onde vêm o mapa, os peixes e os números.</p>','Ver',()=>{SND.click();G.modal='creditos';render()})}
 B.scrollTop=sc}
let mapaT={};
let TF=[];function tankInit(){TF=S.tank.map((f,i)=>({f,x:rnd(20,180),y:rnd(18,68),v:rnd(5,12)*(i%2?1:-1),p:rnd(9)}))}
function drawTank(dt){const c=$('#tank');if(!c)return;const x=c.getContext('2d');for(let y=0;y<92;y++){x.fillStyle=mix('#7fe0e6','#1f7f9c',y/92);x.fillRect(0,y,200,1)}x.fillStyle='rgba(255,255,255,.1)';for(let i=0;i<4;i++){x.beginPath();x.moveTo(24+i*46,0);x.lineTo(38+i*46,0);x.lineTo(20+i*46+Math.sin(G.t)*5,92);x.lineTo(-6+i*46,92);x.fill()}
 for(let q=0;q<200;q++){const h=9+Math.sin(q*.06)*3;x.fillStyle='#f0d79c';x.fillRect(q,92-h,1,h);if(q%7==0){x.fillStyle='#cfae70';x.fillRect(q,88,2,1)}}for(const[w,k]of[[16,'#3f9e56'],[30,'#5fbf6a'],[150,'#f2689a'],[172,'#3f9e56'],[184,'#8a5bd6']])for(let q=0;q<30+w%13;q++){x.fillStyle=k;x.fillRect(Math.round(w+Math.sin(G.t*1.4+q*.2+w)*q*.1),84-q,2,1)}
 for(const o of TF){o.x+=o.v*dt;o.p+=dt*6;if(o.x>184)o.v=-Math.abs(o.v);if(o.x<16)o.v=Math.abs(o.v);const s=sprite(SP[o.f.id],Math.min(46,14+SP[o.f.id].L*.42),o.f.sh)[Math.floor(o.p)%4].cv;x.save();x.translate(Math.round(o.x),Math.round(o.y+Math.sin(o.p*.2)*3));if(o.v<0)x.scale(-1,1);x.drawImage(s,-s.width/2|0,-s.height/2|0);x.restore()}}
function travel(i,sp,ini){if(ECON.segura(i,sp,ini))return;
 // a viagem já está paga e vai começar
 CORRICO.recolhe('viagem');
 close_();MARGEM.guarda();G.st='trip';AMBIENTE.parte();
 const de=S.env,w=i?null:MARGEM.vai(sp===undefined?S.spot:sp,ECON.poe()||!ini&&S.env);
 fade(()=>{ECON.navega();S.env=i;S.cota=null;if(sp!==undefined)S.spot=sp;S.saida=RITMO.nova(i,S.spot,S.coins);RITMO.zera();
  // Chegou: S.env já é o lugar novo, e o barco ainda não foi montado. O que houver no viveiro vai para o balde se couber
  // de um ponto a outro da mesma baía a água é a mesma: o viveiro segue como está. A não ser que a pessoa tenha ido com outro barco
  PESCA.viva.sobrou(de===i?BALDE.aperta(S,CLIMA.agora):BALDE.esvazia(S,CLIMA.agora),de!==i);
  if(!i)NAV.esquece();reset();buildEnv();ECON.chegou();ENCONTROS.chegou(de);AMBIENTE.chega();hud();save();
  {const p=i==0?SPOTS[S.spot]:E;toast(p.n+': '+p.txt)}},w)}
function fade(fn,w){const v=el('div');v.style.cssText='position:fixed;inset:0;background:#0d2a36;opacity:0;transition:opacity .35s steps(5);z-index:5';document.body.append(v);requestAnimationFrame(()=>v.style.opacity=1);setTimeout(async()=>{await w;fn();v.style.opacity=0;setTimeout(()=>v.remove(),400)},420)}

// ---------- Entrada ----------
function swapCam(){S.view=S.view?0:1;SND.click();reset();resize();dock();save()}
const LK=FP.look;let drag=null,wait=0,mb=false;const keys={};
const aim=(dx,dy)=>{LK.base+=LK.ty;LK.ty=0;LK.base-=dx;LK.tp=clamp(LK.tp+dy,-.85,.6)};
// dedo ou mouse: vale desde o primeiro toque, seja na água ou num botão. Antes dele, quem só tem tela de toque já conta como dedo
try{if(matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0)G.touch=true}catch(e){}
addEventListener('pointerdown',e=>{G.touch=e.pointerType!='mouse'},true);
fv.addEventListener('pointermove',e=>{if(G.modal||NAMAO.ponteiro(e))return;G.touch=e.pointerType!='mouse';G.mx=e.clientX/FP.scl;G.my=e.clientY/FP.scl;const nx=e.clientX/innerWidth*2-1,ny=e.clientY/innerHeight*2-1;
 // o segundo botão do mouse não avisa que desceu: só o movimento diz quais estão apertados
 if(PESCA.ativa&&e.pointerType=='mouse'){const l=!!(e.buttons&1);if(l!=mb){mb=l;l?down():up()}if(!(e.buttons&2))drag=null;else if(!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0}}
 if(PESCA.aponta(e,nx,ny))return;if(e.pointerType=='mouse'&&!drag){if(G.st!='fight'){LK.ty=nx*.95;LK.tp=ny>0?-ny*.78:-ny*.42}G.lean=G.st=='fight'?clamp(nx*2.6,-1,1):0}
 if(drag&&drag.id==e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);if(PESCA.ativa&&e.pointerType!='mouse'){PESCA.arrasta(dx,dy);return}if(PESCA.ativa)PESCA.olhou();if(G.st=='fight'&&!PESCA.on)G.lean=clamp((G.lean||0)+dx/70,-1,1);else{const k=2.2/Math.min(innerWidth,900);aim(dx*k,dy*k*.7);if(wait&&drag.m>12){clearTimeout(wait);wait=0;drag.look=1}}}});
fv.addEventListener('pointerdown',e=>{e.preventDefault();SND.on();G.touch=e.pointerType!='mouse';if(NAMAO.ponteiro(e,'down'))return;if(e.pointerType=='mouse'){if(e.button){drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};return}mb=true;down();return}drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};if(PESCA.ativa&&G.st!='deck'){G.touch=true;return}if(G.st=='idle')wait=setTimeout(()=>{wait=0;down()},140);else down()});
addEventListener('pointerup',e=>{if(e.pointerType=='mouse')mb=false;if(NAMAO.ponteiro(e,'up')){drag=null;return}if(PESCA.ativa&&e.pointerType!='mouse'&&G.st!='deck'){if(drag&&drag.id==e.pointerId)drag=null;return}drag=null;if(wait){clearTimeout(wait);wait=0}if(G.st=='fight'&&e.pointerType!='mouse')G.lean=(G.lean||0)*.6;up()});fv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key.toLowerCase()=='v'&&!e.repeat&&!G.modal&&G.st=='idle'&&FP.ok)swapCam()});addEventListener('keyup',e=>{const k=e.key.toLowerCase();delete keys[k];const p={'+':'=','=':'+','-':'_','_':'-'}[k];if(p)delete keys[p]});   // soltar o Shift antes troca o nome da tecla
const ACT={remos:()=>'Pegar '+NAV.nome,leme:()=>'Pegar o leme',sonar:()=>SONAR.texto(),vara:()=>BORDO.dentro?'Largar o leme':'Pegar a vara',ancora:()=>NAV.anc||LEME.preso||LEME.desce?'Puxar a âncora':'Soltar a âncora',caixa:()=>'Abrir a caixa de iscas',balde:()=>(G.bail||0)>.04?'Tirar água do barco':NAMAO.acao(),lampiao:()=>S.lampOff?'Acender o lampião':'Apagar o lampião',item:f=>'Pegar '+{caixote:'caixote',barril:'barril',garrafa:'garrafa',boia:'boia perdida',bau:'baú'}[f.o.k],covo:()=>'Largar o covo aqui',puxa:()=>'Puxar o covo',cata:()=>'Catar',passagua:()=>'Passaguá',solta:()=>'Soltar linha',corta:()=>'Cortar a linha',anzol:()=>'Tirar o anzol',cena:f=>CENAS.nome(f),hidrofone:()=>HIDRO.texto(),...BORDO.ACT};BORDO.comecaTela();
// Teclas e nomes do E de cada pacote: ACT.tipo=f=>'Texto do botão' e um addEventListener('keydown',...) próprio. Não valem com janela aberta (G.modal), com e.repeat, com Ctrl, Alt ou Cmd, nem dentro de campo de texto
// tecla C, troca o conjunto
addEventListener('keydown',e=>{if(e.key.toLowerCase()=='c'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!G.modal&&!e.target.matches('textarea,input'))TRALHA.proximo()});
// livres: C, G, L e T. Ctrl+Alt+C abre o painel de teste do clima
// teclas T (tela) e G (faixa ou paleta)
// T troca de tela, Shift+T a faixa e G aperta o botão da própria tela (feixe, rolo, girar). Só com o painel aberto
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((k=='t'||k=='g')&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!G.modal&&SONAR.aberto&&!e.target.matches('textarea,input'))SONAR.tecla(k,e.shiftKey)});
// a tecla de um não pode chamar a do outro
// tecla L, solta e recolhe as linhas
// com peixe numa delas, a mesma tecla pega a vara
addEventListener('keydown',e=>{if(e.key.toLowerCase()=='l'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!G.modal&&!e.target.matches('textarea,input'))CORRICO.usa()});
function act(q){RITMO.agiu();if(!G.modal&&BORDO.acelera())return;if(PESCA.ativa&&!G.modal&&PESCA.acao(q))return;
 const f=q||FP.foc;if(!f||G.modal||!fpOn())return;SND.on();
 if(f.k=='cena'){CENAS.usa(f);return}if(NAV.usa(f.k)||COLETA.usa(f)||BORDO.usa(f))return;
 if(f.k=='sonar'){SONAR.troca();return}
 // f: {k tipo, o objeto}. Os tipos novos entram na mira por BORDO.alvos
 if(f.k=='hidrofone'){HIDRO.troca();return}if(f.k=='ponto'){open_('ponto');return}
 if(f.k=='caixa')open_('isca');else if(f.k=='balde'){if((G.bail||0)>.04){G.bail=Math.max(0,G.bail-.3);SND.plop();SND.slap(.25);if(G.bail<.05)toast('Barco seco de novo.')}else open_('balde')}else if(f.k=='lampiao'){S.lampOff=!S.lampOff;SND.click()}
 else{const o=f.o;FLOATS.list=FLOATS.list.filter(x=>x!=o);SND.grab();if(o.k=='garrafa'||o.k=='boia')gotObj({k:'lixo',n:o.k=='boia'?'Boia perdida':'Garrafa'},true);else if(o.k=='bau')gotObj({k:'bau'},true);else{const bs=['massa','camarao','sardinha','lula','lume'].slice(0,2+Math.min(3,VIDA.grau()>>1)),b=pick(bs),n=2+(rnd(3)|0);if(o.k=='barril'){S.baits[b]=(S.baits[b]||0)+n;toast('Barril: '+n+'x '+BAITS[b].n.toLowerCase(),'hot')}else{const c=Math.round(E.v*rnd(2,5));ECON.recebe(S,c,'x');SND.coin();toast('Caixote: +'+fmt(c)+' moedas','hot')}addXP(Math.round(E.xp*.6));dock();save()}}}
$('#gear').onclick=()=>open_('ajuste');$('#act').onclick=e=>{e.stopPropagation();act()};addEventListener('keydown',e=>{if(e.key.toLowerCase()=='e'&&!e.repeat&&!e.target.matches('textarea,input'))act()});
// As setas olham. A e D são dos remos (remo.js) e, na briga, inclinam a vara
function lookKeys(dt){if(NAMAO.teclas(dt)||PESCA.teclas(dt))return;const b=G.st=='fight',l=(b&&keys.a||keys.arrowleft?1:0)-(b&&keys.d||keys.arrowright?1:0),v=(keys.arrowup?1:0)-(keys.arrowdown?1:0);if(b){if(l)G.lean=clamp((G.lean||0)-l*dt*5,-1,1);return}LK.base-=l*dt*1.3;if(v)LK.tp=clamp(LK.tp+v*dt,-.85,.6)}
$('#cam').onclick=()=>{if(G.st=='idle')swapCam()};
// a placa de vídeo largou a imagem: a cena que estiver no meio acaba aqui, porque na vista de lado ela não anda e deixaria a noite e os botões apagados.
// G.semPlaca: a pessoa não escolheu a vista de lado, então o save continua em primeira pessoa
FP.lost=()=>{CENAS.limpa();if(S.view){G.semPlaca=1;const d=NAMAO.larga(1);if(G.st=='mao')G.st='idle';if(S.pesca&&!['menu','idle','trip'].includes(G.st))reset();S.view=0;resize();if(G.st!='menu')dock();if(d)NAMAO.ficha(d);avisa('A imagem em primeira pessoa caiu. Recarregue a página para ela voltar.')}};
cv.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();down()});addEventListener('pointercancel',up);addEventListener('blur',()=>{up();for(const k in keys)delete keys[k]});cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.key=='Escape'){close_();return}if(e.code!='Space')return;if(G.modal){if(G.modal!='card')return;if(e.repeat)e.preventDefault();return}if(NAMAO.on){if(e.repeat||NAMAO.fase!='mao')e.preventDefault();return}if(G.st=='menu')return;e.preventDefault();if(!e.repeat)down()});addEventListener('keyup',e=>{if(e.code=='Space'&&!G.modal&&!NAMAO.on){e.preventDefault();up()}});
$('#play').onclick=()=>{SND.on();SND.click();$('#start').hidden=true;$('#hud').hidden=false;$('#dock').hidden=false;$('#side').hidden=false;if(!S.saida||Date.now()-S.saida.d>144e5)S.saida=RITMO.nova(S.env,S.spot,S.coins);reset();hud();dock();const t=tankGot();if(t>5)toast('Seu aquário rendeu '+fmt(t)+' moedas. Colete lá!','hot');document.activeElement&&document.activeElement.blur()};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(G.st!='menu'&&G.st!='idle'&&!PESCA.ativa&&!NAMAO.on)reset();resize(1);if(G.modal&&G.modal!='card')render()},120)});
// duas abas abertas: a última a gravar vale e a outra para, para uma não apagar o que a outra pescou. Quem ainda está na tela inicial só troca de save
addEventListener('storage',e=>{if(e.key!=KEY||!e.newValue||G.outra)return;if(G.st=='menu'){let o=null;try{o=fix(JSON.parse(e.newValue))}catch(x){}if(o){S=o;MARGEM.muda();NAV.esquece();comeca();fillMiss();reset();resize();G.st='menu'}return}
 G.outra=1;up();SND.canta(0,true);if(SND.ac)SND.ac.suspend();const d=el('div'),b=el('button','go','Continuar aqui'),c=el('div','box');d.id='outra';d.style.cssText='position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:20px;background:rgba(9,36,48,.82)';c.style.cssText='padding:20px;max-width:26em';c.append(el('p','','<b>O jogo está aberto em outra aba.</b> Esta parou, para uma não apagar o que a outra pescou.'),b);b.onclick=()=>location.reload();d.append(c);document.body.append(d);b.focus()});
// fechou com o peixe ainda batendo no convés: ele já é da pessoa. Na tela inicial não há o que gravar
document.addEventListener('visibilitychange',()=>{if(document.hidden){up();PESCA.embarca();if(G.st!='menu')save();SND.canta(0,true)}});
try{localStorage.setItem(KEY+'-teste','1');localStorage.removeItem(KEY+'-teste')}catch(e){G.semSave=1}
fillMiss();WATER.init();FP.init(fv);if(CALM&&S.catches==0){S.sway=.18;S.clarao=.12}resize();updSky(0);
let last=performance.now(),lastR=last,acc=0;// abaixo de 10 quadros por segundo o jogo anda mais devagar que o relógio; acima disso, o tempo é o de verdade
// o próximo quadro é pedido antes de tudo: um erro no meio deste não pode parar o jogo para sempre. O desenho que falha por 40 quadros seguidos passa para a vista de lado
let falha=0,dita='';const desenhou=()=>{try{draw();falha=0}catch(e){if(fpOn()&&++falha>40){falha=0;FP.desiste()}if(dita!=e.message){dita=e.message;console.error(e)}}};
function frame(n){if(G.outra)return;requestAnimationFrame(frame);const dt=clamp((n-last)/1000,0,.1);last=n;if(typeof FOSSA!='undefined'&&FOSSA.on){FOSSA.quadro(dt,(n-lastR)/1000);lastR=n;return}lookKeys(dt);if(fpOn()&&!G.modal)FP.perf((n-lastR)/1000);lastR=n;if(!G.modal)update(dt);else{G.t+=dt;AMBIENTE.quadro(dt);SND.segue(dt);if(G.modal=='aquario')drawTank(dt);else if(G.modal=='visor')COLETA.tela(dt)}if(!G.modal||n%3<1)desenhou();ui();hudT-=dt;if(hudT<0){hudT=.5;if(G.st!='menu')hud()}acc+=dt;if(acc>8){acc=0;if(G.st!='menu')save()}}
PESCA.inicia();requestAnimationFrame(frame);
// O mapa de verdade chega enquanto a tela inicial aparece. Se a pessoa já estiver pescando, ele espera a linha voltar para entrar
{const entra=()=>{if(S.env){MARGEM.muda();TERRA.liga();return}if(['menu','idle'].includes(G.st)&&!G.modal&&!NAV.remo&&!PESCA.vale){const m=G.st;MARGEM.muda();TERRA.liga();buildEnv();if(m!='menu')hud()}else setTimeout(entra,500)};BAIA.carrega(()=>MARGEM.on?[OFF.x,OFF.z]:MARGEM.inicio(true),()=>{TERRA.planeja();TERRA.refazHorizonte();MARGEM.adianta()}).then(async ok=>{if(!ok)return;if(!S.env){const p=MARGEM.inicio(true);await TERRA.prepara(p[0],p[1],BAIA.mare(S.hour,S.moon,BAIA.doMar(p[0],p[1])))}entra()})}
{const p=()=>{if(!$('#teste')){const s=document.createElement('script');s.src='painel.js';document.body.append(s)}else $('#teste').hidden=!$('#teste').hidden};if(new URLSearchParams(location.search).has('painel'))p();addEventListener('keydown',e=>{if(e.ctrlKey&&e.altKey&&e.code=='KeyC')p()})}
