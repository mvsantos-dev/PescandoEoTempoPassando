// Clima contínuo. Pressão, umidade e instabilidade andam com ruído suave em três escalas (minutos, horas e dias do jogo);
// nuvem, vento, chuva e neblina saem da combinação delas. Por cima vêm eventos raros, com chance, força, duração e direção sorteadas.
// Nada aqui toca na tela: o mesmo código roda no jogo e na simulação de 100 dias (testes/clima.js).
const CLIMA=(()=>{
 const HORA=24/330,PASSO=.25,DIA=330;                             // horas do jogo por segundo, passo da simulação (s), segundos por dia
 const lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},volta=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let e=null,resto=0,url=null,forca={},vel=1,raios=[],ant={};
 // por fora: tempestades que andam no mundo (temporal.js). por(a, dt) mexe em a e devolve true se tem uma por cima; aí a sorte daqui descansa. Lugar com frente fria de lá não sorteia a daqui
 let por=null,dono=false,semFrente=false;

 // ---------- Sorte ----------
 // sorteio com estado salvo (eventos) e ruído que depende só da semente e do instante (tempo)
 const sorte=()=>{e.r=(e.r+0x6D2B79F5)|0;let t=Math.imul(e.r^e.r>>>15,1|e.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const entre=(a,b)=>a+(b-a)*sorte();
 const no=(c,i)=>{let h=Math.imul(i|0,374761393)+Math.imul(c+1,668265263)+Math.imul(e.s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;h=Math.imul(h,2246822519);return((h^h>>>15)>>>0)/2147483648-1};
 const liso=(c,x)=>{const i=Math.floor(x),f=x-i,u=f*f*f*(f*(f*6-15)+10);return no(c,i)*(1-u)+no(c,i+1)*u};
 // c: canal; T: período em horas do jogo; devolve mais ou menos -1 a 1
 const ruido=(c,T,t=e.t)=>(liso(c,t/T)+.5*liso(c+40,t/T*2.13+7.7))/1.12;

 const novo=(s,h)=>({s:s>>>0||1,r:s|0,t:0,h,N:.25,U:.55,I:.2,P:0,V:3,D:-.62,R:0,F:0,T:0,mol:0,seco:0,mau:0,trov:4,no:0,ev:[]});
 function inicia(salvo,hora,semente){url=semente;e=semente!==null&&semente!==undefined?novo(semente,7.5):salvo&&salvo.s&&isFinite(salvo.N+salvo.V+salvo.t)?{...novo(salvo.s,hora),...salvo,ev:(salvo.ev||[]).map(v=>({...v}))}:novo((Math.random()*4294967295)>>>0,hora);resto=0;raios=[];
  if(!e.t){for(const k of['N','V','D','U','I','P'])alvo(k);const a=base();e.N=lim(a.N,0,.6);e.V=Math.min(a.V,6);e.D=a.D;e.U=a.U}ant={...e};return e}
 const salva=()=>e&&(url===null||url===undefined)?{...e,ev:e.ev.map(v=>({...v}))}:undefined;const alvo=()=>{};

 // ---------- Tempo de fundo ----------
 function base(){const h=e.h,calor=lim(Math.sin((h-7.5)/13*Math.PI),0,1)*(h>7.5&&h<20.5?1:0),manha=sv(2.5,5,h)*(1-sv(7.5,9.5,h));
  const P=lim(.75*ruido(1,44)+.35*ruido(2,11),-1,1);                                       // pressão: positiva é tempo firme
  const U=lim(.56+.27*ruido(3,34)+.12*ruido(4,6)+.1*manha-.22*P-.28*e.seco+.12*e.mol,.08,1);
  const I=lim(.16+.62*calor*lim(.35+.6*ruido(5,27),0,1)*(.35+U*.8)+.2*ruido(6,8)-.22*P,0,1);
  const N=lim(.36-.44*P+.62*(U-.55)+.2*ruido(7,3.2)+.15*ruido(8,.8)+.22*I*calor,0,1);
  const brisa=1.5*sv(10,15,h)*(1-sv(18,21,h));
  const V=Math.max(.25,3.3+2.5*ruido(9,13)+1.5*ruido(10,2.6)+brisa-1.2*P+2.2*I*N);
  const D=-.62+(e.no||0)+1.5*ruido(11,17)+.45*ruido(12,2.2);
  // garoa cai de nuvem baixa e úmida; chuva forte pede instabilidade. O ruído curto abre e fecha a chuva
  const R=sv(.74,1,N)*sv(.6,.92,U)*(.28+.75*I)*sv(-.55,.25,ruido(13,1.3));
  const F=sv(.66,.9,U)*(1-sv(2.2,5,V))*manha*.8+.12*sv(.7,1,N)+.22*R;
  return{P,U,I,N,V,D,R,F,calor}}

 // ---------- Eventos raros ----------
 // chance por dia do jogo; s: segundos de sinal antes; d: duração (s); f: força; dir: de onde vem; x: alarme falso
 const SERRA=2.35;                                                // a trovoada de fim de tarde desce da Serra do Mar
 const firme=()=>sv(14,56,e.t);                                   // 0 na estreia, 1 depois de dois dias de jogo: temporal é raro no começo
 function tenta(b){const tem=k=>e.ev.some(v=>v.k==k),grande=e.ev.some(v=>v.k=='pancada'||v.k=='frente'||v.k=='trovoada'),q=PASSO/DIA,h=e.h,cansa=e.mau>60||dono?0:1;const cria=(k,s,d,f,dir,x)=>e.ev.push({k,t:0,s,d,f,dir,x:!!x});
  const bat=p=>sorte()<p*q;
  if(!grande&&cansa){
   if(bat(.55*(.35+b.I+b.N*.4)))cria('pancada',entre(9,22),entre(22,75),entre(.35,1)*(.55+.45*firme()),b.D+entre(-1.4,1.4),sorte()<.32);
   else if(!semFrente&&bat(.16*(.5+firme()*.5)))cria('frente',entre(18,40),entre(70,190),entre(.4,1)*(.5+.5*firme()),entre(2.6,3.9),sorte()<.12);
   else if(h>13.5&&h<18.5&&bat(9*(.12+.88*firme())*sv(.28,.75,b.I)))cria('trovoada',entre(14,38),entre(45,125),entre(.55,1),SERRA+(e.no||0)+entre(-.5,.5),sorte()<.25)}
  if(!tem('calmaria')&&!grande&&bat(.42))cria('calmaria',0,entre(35,130),1,0);
  if(!tem('neblina')&&h>3.6&&h<5.6&&bat(4.6*sv(.35,.75,b.U)))cria('neblina',0,entre(38,72),entre(.55,1),0);
  if(!tem('sol')&&h>6.5&&h<17.6&&e.R>.22&&bat(5.5))cria('sol',0,entre(22,48),1,0)}
 const sobe=(t,d,a,c)=>sv(0,a,t)*(1-sv(d-c,d,t));                 // entra em a segundos, sai em c segundos

 function tick(){e.t+=PASSO*HORA;e.h=(e.h+PASSO*HORA)%24;const b=base();tenta(b);
  let{P,U,I,N,V,D,R,F}=b,rajada=0,T=0,cort=null;e.seco=Math.max(0,e.seco-PASSO*HORA/22);
  for(const v of e.ev){v.t+=PASSO;const a=v.s?lim(v.t/v.s,0,1):1,c=v.t-v.s,eng=v.x?1-sv(.55,1,a):1;
   if(v.k=='calmaria'){V*=1-.97*sobe(v.t,v.d,14,20);continue}
   if(v.k=='neblina'){const k=sobe(v.t,v.d,18,22);F=Math.max(F,v.f*k);V*=1-.6*k;N=Math.max(N,.45*k);continue}
   if(v.k=='limpo'){const k=sobe(v.t,v.d,14,20);N*=1-.72*k;R*=1-k;F*=1-k;V=V>6?V+(6-V)*k*.7:V;continue}   // céu aberto por um tempo (encontros.js)
   if(v.k=='sol'){const k=sobe(v.t,v.d,6,10);N*=1-.62*k;R=Math.max(R,.34*k);continue}
   // sinal: o vento vira, a luz cai e a cortina de chuva avança. No alarme falso ela para no meio e volta
   const vira=sv(.1,.8,a)*eng,corpo=v.x?0:c>0?sobe(c,v.d,v.k=='frente'?16:7,v.k=='frente'?40:16):0,m=Math.max(vira*.75,corpo);
   D+=volta(v.dir-D)*m*.9;N+=(1-N)*m*(v.k=='pancada'?.75:.9);
   if(v.k=='frente'){P-=1.1*vira*(1-corpo*.4);V=V*(1-.55*vira*(1-corpo))+(3+4.6*v.f)*corpo;R=Math.max(R,v.f*.62*corpo*sv(-.7,.2,ruido(14,.9)));if(!v.x&&c>v.d*.6)e.seco=Math.max(e.seco,.85)}
   else{V=V*(1+.35*vira)+(v.k=='trovoada'?7.6:4.8)*v.f*corpo;R=Math.max(R,v.f*corpo);I=Math.max(I,(v.k=='trovoada'?.95:.6)*m);rajada+=v.f*corpo*.5}
   if(v.k=='trovoada')T=Math.max(T,v.f*corpo);if(v.k=='trovoada'&&a>.25&&eng>.3)T=Math.max(T,.02);
   if(a<1||c<6)cort={dir:v.dir,m:v.x?260+620*(a<.6?1-a/.6:(a-.6)*1.6):820*(1-a),f:v.f*Math.min(1,a*3)*(v.x?eng:1)*(c>0?1-c/6:1)}}
  e.ev=e.ev.filter(v=>v.t<v.s+(v.x?0:v.d));
  // clima ruim cansa: depois de uns dois minutos seguidos ele cede sozinho
  const ruim=e.R>.4||e.V>9.5||e.F>.6;e.mau=lim(e.mau+(ruim?PASSO:-PASSO*.7),0,200);const alivio=1-.8*sv(110,165,e.mau);R*=alivio;F*=.3+.7*alivio;if(V>7)V=7+(V-7)*alivio;
  T=Math.max(T,sv(.5,.85,R)*sv(.5,.85,I)*.8)*alivio;
  dono=false;if(por){const a={N,V,D,R,F,I,T,P,cort:null,raj:0};dono=!!por(a,PASSO);({N,V,D,R,F,I,T,P}=a);if(a.cort)cort=a.cort;rajada+=a.raj}
  for(const k in forca){const x=forca[k];if(k=='N')N=x;if(k=='V')V=x;if(k=='R')R=x;if(k=='F')F=x;if(k=='I')I=x;if(k=='D')D=x;if(k=='T')T=x;if(k=='U')U=x}
  const vai=(k,x,s)=>{e[k]+=(x-e[k])*(1-Math.exp(-PASSO/s))};
  vai('P',P,8);vai('U',U,14);vai('I',I,7);vai('N',lim(N,0,1),N>e.N?6:13);vai('V',V,V>e.V?5:9);vai('R',lim(R,0,1),R>e.R?3.5:7);vai('F',lim(F,0,1),12);vai('T',lim(T,0,1),4);e.D+=volta(D-e.D)*(1-Math.exp(-PASSO/7));e.D=volta(e.D);
  e.mol=lim(e.mol+(e.R*.05-.011*(1-e.R))*PASSO,0,1);e.raj=(e.raj||0)+(rajada-(e.raj||0))*.05;e.cort=cort;
  // raios: distância em km. Perto do temporal caem mais e mais perto
  if((e.trov-=PASSO)<=0){const t=e.T;if(t>.012){const km=t<.12?entre(7,14):Math.max(.6,entre(1,11)*(1.25-t*.75));raios.push({km,a:(e.ev.find(v=>v.k=='trovoada')||{dir:e.cort?e.cort.dir:e.D}).dir+entre(-.8,.8)*(1+t*2),x:sorte()});e.trov=t<.12?entre(5,11):entre(2.2,12)/(.35+t)}else e.trov=entre(2,5)}}

 // ---------- Uso ----------
 function step(dt){if(!e)return;resto+=dt*vel;let n=0;while(resto>=PASSO&&n++<400){ant={N:e.N,R:e.R,F:e.F,V:e.V,D:e.D,T:e.T};tick();resto-=PASSO}}
 const ja=k=>{if(!e)return 0;const q=lim(resto/PASSO,0,1),a=ant[k]===undefined?e[k]:ant[k];return k=='D'?a+volta(e.D-a)*q:a+(e[k]-a)*q};
 // nome do tempo, só para o painel e as estatísticas: o jogo nunca mostra
 const tipo=(x=e)=>x.T>.4&&x.R>.4?'tempestade':x.R>.1?'chuva':x.F>.45?'neblina':x.V<1?'calmaria':x.N>.6?'nublado':'sol';
 // gira a rosa dos ventos: na baía de verdade o norte é o norte. a: quanto somar ao rumo de costume (rad)
 function gira(a){if(!e||Math.abs((e.no||0)-a)<1e-6)return;const d=a-(e.no||0);e.no=a;e.D=volta(e.D+d);if(ant.D!==undefined)ant.D=volta(ant.D+d);for(const v of e.ev)if(isFinite(v.dir))v.dir+=d}
 return{inicia,salva,step,gira,tick,ruido,tipo,ja,get e(){return e},get agora(){return e?e.t+resto*HORA:0},get raios(){return raios},pega(){const r=raios;raios=[];return r},forca,sinc(h){if(e&&Math.abs(volta((h-e.h)*Math.PI/12))>.08)e.h=h},get vel(){return vel},set vel(v){vel=v},fora(f,sem){if(f!==undefined)por=f;semFrente=!!sem},HORA,PASSO,sv,evento(k,o={}){e.ev=e.ev.filter(v=>v.k!=k);e.ev.push({k,t:0,s:k=='calmaria'||k=='neblina'||k=='sol'?0:15,d:60,f:1,dir:k=='trovoada'?SERRA+(e.no||0):e.D+1,x:false,...o})}}})();
if(typeof module!='undefined')module.exports=CLIMA;
