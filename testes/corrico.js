// Confere o corrico (corrico.js) com o barco, o leme e as espécies de verdade: quantos ataques por lugar, a curva, o segundo peixe, as saídas e a âncora.
// node testes/corrico.js            tudo (perto de 2 minutos)
// node testes/corrico.js 1/3        uma parte: 1 contas, curva, asas e mestre, 2 partidas inteiras e saídas, 3 reto contra quem vira
// node testes/corrico.js --asas     só as varas laterais e o mestre da lancha oceânica
// node testes/corrico.js --tabela   só a tabela de segundos entre ataques
// Metas: docs/pesca-parte-2/plano.md, 7, D2. A tabela é a de pesca.md, 2.4.
const fs=require('fs'),D=__dirname+'/../',le=f=>fs.readFileSync(D+f,'utf8').replace(/^if\(typeof module.*$/m,''),dt=1/120;
const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rng=le('arte.js').match(/^const rng=(.*?);$/m)[1],MAR=require(D+'mar.js');
const jogo=new Function('MAR','dt',`
 const rng=${rng},clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),nada=()=>{},S={boat:2,env:5,spot:0,gear:{corrico:1},vg:{},line:5,rod:5},TIDE={},tide={cur:0,h:0},W=300,innerWidth=900,innerHeight=500,keys={},G={st:'idle',t:0,bail:0,D:0,az:0},CEL=undefined,toast=nada,save=nada,fade=f=>f(),bubble=nada,fpOn=()=>true,tip=()=>({x:0,y:0}),has=k=>!!S.gear[k],
 SND=new Proxy({em:undefined},{get:(o,k)=>k=='em'?undefined:nada}),SIN=new Proxy({},{get:(o,k)=>k=='poe'?()=>({t:0}):nada}),el=()=>({addEventListener:nada,prepend:nada,after:nada,style:{},remove:nada}),document={getElementById:el,createElement:el},addEventListener=nada,CLIMA={ruido:()=>0};
 const LUGAR={abrigo:0,bate:()=>null,monta:nada,coisas:[]},MARGEM={on:false};let fundo=60,cardumes=[];const RELEVO={fundo:()=>fundo,cardumes:()=>cardumes,hora:()=>0},SONAR=undefined,LINES=[];
 const{FB,BOATS,ENVS,FISH,ESPECIES,PERFIL,PEIXE,VARAS}=(()=>{const S0=S;${le('dados.js')};${le('especies.js')};${le('perfis.js')};return{FB:(b=S.boat)=>{const f=typeof b=='object'?b:BOATS[b];return f.f},BOATS,ENVS,FISH,ESPECIES,PERFIL,PEIXE,VARAS}})(),E={get id(){return ENVS[S.env].id}};
 const TRALHA={suporte:()=>({suporte:1}),cor:()=>({l:'#fff'})},ENTROU=[];let postos=[[{id:'meio'}]];
 const BORDO={POSTOS:[[{id:'banco'}],[{id:'meio'}],[{id:'console'},{id:'proa'},{id:'popa'}],[{id:'conves'},{id:'proa'},{id:'bombordo'},{id:'boreste'},{id:'cabine',dentro:1}],[{id:'conves'},{id:'proa'},{id:'bombordo'},{id:'boreste'},{id:'ponte',dentro:1}],[{id:'banco'}],[{id:'popa'},{id:'bombordo'},{id:'boreste'},{id:'cadeira'},{id:'comando',dentro:1},{id:'torre',dentro:1},{id:'proa'}]],posto:0,mov:null,dentro:false,olho:b=>[b.eye[0]-2.6,b.eye[1],b.eye[2]],vai(i){if(this.mov||i==this.posto)return false;this.mov={i,t:1.1};return true},passo(dt){if(this.mov&&(this.mov.t-=dt)<0){this.posto=this.mov.i;this.mov=null}}};
 const PESCA={on:true,ativa:false,Q:{x:0,z:0},reboca:()=>null,move:nada,prova:null,B:null,fr:.25,M:{n:0,susto(){this.n++}},alvo:null,freio(q){this.fr=q},
  quem(x,z,y){const N=ENVS[S.env],o={env:S.env,noite:false,chuva:0,fundo:false};if(N.pf){const r=v=>ESPECIES.real(N,v);o.lamina=r(N.pf);o.y=Math.min(r(y),o.lamina)}return ESPECIES.naAgua(o)},
  entra(o){if(this.B||NAV.remo||BORDO.dentro||BORDO.mov||G.st!='idle'&&G.st!='corrico')return false;ENTROU.push({...o,t:G.t,st:G.st});this.B={t:0,stam:1,hi:10,lo:4,lim0:100,T:5};G.st='fight';return true}};
 ${le('oceano.js')};${le('casco.js')};const WIND={x:0,z:0,sp:0,gust:0},FLOATS={list:[]};
 let oc=null;const FP={st:{y:0,vy:0,p:0,r:0,yaw:0},barco:null,agua:(x,z)=>oc?oc.agua(x,z):CALMA,height:(x,z)=>FP.agua(x,z).y,move:nada,pinga:nada,casco(p){const m=FP.barco.R;return[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2]+FP.barco.y,m[2]*p[0]+m[5]*p[1]+m[8]*p[2]]}},CALMA={y:0,ix:0,iz:0,vx:0,vy:0,vz:0};
 ${le('leme.js')};${le('remo.js')};${le('corrico.js')};
 const novo=(i,env=5)=>{CORRICO.recolhe('tela');PESCA.B=null;BORDO.mov=null;BORDO.posto=0;fundo=60;cardumes=[];S.env=env;if(NAV.remo&&!FB().remo)NAV.modo(false);S.boat=i;LEME.zera();LUGAR.coisas=[];G.bail=0;G.st='idle';G.rema=G.freia=0;G.giro=0;OFF.x=OFF.z=0;for(const k in keys)delete keys[k];NAV.modo(false);for(let k=0;k<200;k++)FP.barco&&NAV.step(dt);LEME.zera();WIND.x=WIND.z=WIND.sp=0;tide.cur=0;return FP.barco=CASCO.novo(B3[i],i,hbf,shf)};
 const passo=()=>{const c=FP.barco,b=c.b;G.t+=dt;if(oc){oc.adianta(1);oc.anda(dt);const k=NAV.corrente();oc.cor[0]=k[0];oc.cor[1]=k[1]}NAV.step(dt);c.ag=0;c.gente(0,b.eye[1]-.6,b.eye[2]);const solto=NAV.movel;c.passo(dt,FP.agua,WIND,solto);if(solto)NAV.anda(dt);const st=FP.st;st.y=c.y;st.p=c.p;st.r=c.r;st.yaw=c.h;BORDO.passo(dt);CORRICO.passo(dt)};
 const mar=(U,sem=77)=>{if(!U){oc=null;return}MAR.zera({lug:'mar',U,D:-.62,mare:[0,0],ruido:()=>0});oc=new Ocean(64);oc.build(sem,400,150);const m=MAR.m;oc.espectro(m.H,m.T,m.D);oc.longe(m.h*m.ser,m.t,m.d,3,0,0);oc.pas=1/15;oc.inicia();WIND.sp=U;WIND.x=Math.sin(.62)*U;WIND.z=-Math.cos(.62)*U;return m};
 return{LUGAR,hbf,BOATS,FB,LEME,NAV,PESCA,BORDO,B3,OFF,G,S,keys,FP,CORRICO,ENVS,FISH,ESPECIES,PERFIL,ENTROU,novo,passo,mar,set fundo(v){fundo=v},set cardumes(v){cardumes=v}}`)(MAR,dt);
module.exports=jogo;
if(require.main===module){
 const{BOATS,FB,LEME,NAV,PESCA,BORDO,B3,OFF,G,S,keys,FP,CORRICO,ENVS,ESPECIES,ENTROU,novo,passo,mar}=jogo,K=CORRICO.conta,A=process.argv[2]||'',parte=+(/^(\d)\/3$/.exec(A)||[])[1]||0;
 let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++},anda=(s,f)=>{for(let i=0;i<s*120;i++){passo();if(f&&f(i*dt)===false)return}},md=l=>l.reduce((a,b)=>a+b,0)/l.length;
 const larga=(i,env,U)=>{novo(i,env);mar(U||0);NAV.modo(true);anda(1.2);keys.w=1;anda(7);delete keys.w;return CORRICO.solta()};
 const P0=K.P0,CASOS=[['Voadeira',2.5,2],['Lancha',2.5,3],['Traineira',2.2,4],['Navio',1.8,2],['Oceânica',3.6,7]];

 // ---------- Contas ----------
 const TAB={baia:[811,624,443,908,484],rio:[648,495],costa:[151,129,117,222,74],recife:[0,775,586,986,625],mar:[0,0,140,396,77],caribe:[0,0,70,126,47],africa:[0,0,161,287,88],indico:[0,0,73,155,37],pacifico:[0,0,193,514,107],australia:[0,0,89,278,57],japao:[0,0,133,275,74],norte:[0,0,59,128,29],medit:[0,0,65,170,37]},ZERO=['mangue','lago','artico','antartida','abismo'];
 // a lista de quem está na água não muda num dia claro: a conta sai exata, sem sorteio
 const lista=(e,y)=>{const N=ENVS[e],o={env:e,noite:false,chuva:0,fundo:false};if(N.pf){const r=v=>ESPECIES.real(N,v);o.lamina=r(N.pf);o.y=Math.min(r(y),o.lamina)}return ESPECIES.naAgua(o)};
 const entre=(e,v,n)=>{let p=0;for(let i=0;i<n;i++)p+=K.chance(lista(e,K.FUN[i]),e,v,i).p;return p?K.QUAD/v/p:Infinity};
 // ---------- As asas e o mestre da lancha oceânica ----------
 function asas(){K.P0=0;const a=()=>CORRICO.asas,pr=()=>CORRICO.linhas.filter(l=>l.pr==1).map(l=>l.i).sort().join(),lado=d=>{const b=FP.barco,x=Math.cos(b.h),z=-Math.sin(b.h),l=[];for(let k=-3;k<12;k++)l.push({x:OFF.x+x*(d+B3[6].b+1)+Math.sin(b.h)*k*4,z:OFF.z+z*(d+B3[6].b+1)+Math.cos(b.h)*k*4,r:1,rc:1});return l};
  novo(5);const sem=a()===null;larga(6,5);let t=0;const t0=G.t;anda(12,()=>{if(a().k==1&&!t)t=G.t-t0});anda(20);const v0=CORRICO.linhas.map(l=>+l.x.toFixed(1)),L=CORRICO.linhas.length,aberta=pr();
  ok('as asas abrem com as linhas, em cerca de 3 s, e quatro das sete linhas vão para elas',sem&&L==7&&aberta=='2,3,4,5'&&t>2.9&&t<4.5,'abriram em '+t.toFixed(1)+' s; linhas a '+v0.join(', ')+' m de lado');
  ok('a boca das iscas fica mais larga que a do casco',Math.max(...v0)-Math.min(...v0)>17,(Math.max(...v0)-Math.min(...v0)).toFixed(1)+' m de ponta a ponta');
  // a distância certa: uma parede de pedras ao lado, andando junto com o barco
  const fecha=(d,f)=>{larga(6,5);anda(14);const q=()=>{const r=jogo.LUGAR;r.coisas=f?[]:lado(d)};if(f)globalThis.COISAS={lista:[f(d)]};anda(1.2,()=>q());const r=a().q;jogo.LUGAR.coisas=[];delete globalThis.COISAS;return r};
  const navio=d=>{const b=FP.barco,x=Math.cos(b.h),z=-Math.sin(b.h);return{k:'navio',raio:22,e:1,vx:b.vx,vz:b.vz,get x(){return OFF.x+x*(d+22+B3[6].b)},get z(){return OFF.z+z*(d+22+B3[6].b)}}};
  const r=[14,13,12.5,11.5,11,8].map(d=>fecha(d)),n=[30,20,11,5].map(d=>fecha(d,navio));ok('fecham com menos de 12 m livres, e não antes',r.join()=='1,1,1,0,0,0','pedras a 14, 13, 12,5, 11,5, 11 e 8 m: '+r.map(x=>x?'aberta':'fechada').join(', '));
  ok('navio perto também fecha, contando o que ele anda nos 3 s',n[0]==1&&n[2]==0&&n[3]==0,'navio a 30, 20, 11 e 5 m: '+n.map(x=>x?'aberta':'fechada').join(', '));
  // baleia que nada ao lado, na mesma marcha: cabeça, meio e rabo à mesma distância do casco
  {const bicho=(L,d,y=-2)=>{larga(6,5);anda(14);globalThis.BICHOS={lista:[{L,nx:new Float64Array(27)}]};anda(1.2,()=>{const b=FP.barco,X=Math.cos(b.h),Z=-Math.sin(b.h),n=BICHOS.lista[0].nx;for(let i=0;i<9;i++){const k=(i/8-.5)*L,e=d+B3[6].b;n[i*3]=OFF.x+X*e+Math.sin(b.h)*k;n[i*3+1]=y;n[i*3+2]=OFF.z+Z*e+Math.cos(b.h)*k}});const q=a().q;delete globalThis.BICHOS;return q},q=[bicho(13,30),bicho(13,14),bicho(13,14,-28),bicho(2.5,14)];
   ok('baleia a menos de 17 m do casco fecha as asas; longe, funda ou bicho pequeno, não',q.join()=='1,0,1,1','baleia a 30 e a 14 m, a 14 m e 28 m de fundo, golfinho a 14 m: '+q.map(x=>x?'aberta':'fechada').join(', '))}
  {larga(6,5);anda(14);let caiu=0;const s0=G.t;jogo.LUGAR.coisas=lado(9);anda(5,()=>{jogo.LUGAR.coisas=lado(9);if(!caiu&&!a().k)caiu=G.t-s0});const f=pr()==''&&CORRICO.linhas.length==7&&CORRICO.on;jogo.LUGAR.coisas=[];anda(12);ok('fecharam sozinhas com as linhas na água, e abrem de novo no largo',f&&caiu>2.9&&caiu<3.8&&a().k==1&&pr()=='2,3,4,5','fechadas em '+caiu.toFixed(1)+' s')}
  // o peixe pega: a linha cai do prendedor na hora, e as outras ficam
  {larga(6,5);anda(16);const l=CORRICO.linhas.find(l=>l.i==4),x0=l.x;let salto=0,ux=l.x;CORRICO._.ataca(l,ESPECIES.lista?ESPECIES.lista[0]:jogo.FISH.find(f=>f.kg>3)||jogo.FISH[20],9,40);const na=l.pr,ou=pr();anda(6,()=>{salto=Math.max(salto,Math.abs(l.x-ux));ux=l.x});ok('peixe na linha: ela solta do prendedor na hora, e as outras três ficam, sem a isca pular de lugar',na===0&&ou=='2,3,5'&&salto*120<4,'a isca vem de '+x0.toFixed(1)+' para '+l.x.toFixed(1)+' m, no máximo '+(salto*120).toFixed(1)+' m/s de lado');anda(8);ok('enquanto há peixe ela não volta ao prendedor',!l.p||l.pr===0)}
  {larga(6,5);anda(16);CORRICO.recolhe('tela');anda(5);ok('recolheu as linhas, as asas fecham',a().k==0&&!CORRICO.linhas.length);CORRICO.abre(1);anda(4);const m=a().k;jogo.LUGAR.coisas=lado(6);anda(5,()=>{jogo.LUGAR.coisas=lado(6)});const f=a().k,nao=CORRICO.abre(1);jogo.LUGAR.coisas=[];anda(15);ok('abertas à mão ficam; fecham perto da margem e não abrem sem espaço nem voltam sozinhas',m==1&&f==0&&nao===false&&a().k==0);CORRICO.abre(1);anda(4);novo(3);anda(.1);const q=CORRICO.asas;novo(6);anda(.1);ok('troca de barco fecha',q===null&&a().k==0)}
  // ---------- O mestre ----------
  const mestre=(U,pos,resto,s,anc)=>{novo(6,5);mar(U);if(!anc){NAV.modo(true);anda(3);LEME.larga()}G.st='fight';const P=pos(0);let w=0,w3=[],re=0,f0=0,tem=0,e=0,sub=LEME.preso;const fixo=[P[0]+OFF.x,P[1]+OFF.z];anda(s,t=>{const q=pos(t),p=pos.length?[q[0],0,q[1]]:0;p[0]+=0;const x=pos.anda?p[0]:fixo[0]-OFF.x,z=pos.anda?p[2]:fixo[1]-OFF.z;LEME.mestre([x,0,z],typeof resto=='function'?resto(t):resto);const b=FP.barco,c=Math.cos(b.h),S_=Math.sin(b.h),u=b.vx*S_+b.vz*c;w=Math.max(w,Math.abs(b.w));re=Math.min(re,u);w3.push(b.w);e=Math.atan2(-(x*c-z*S_),-(x*S_+z*c))*57.3;if(LEME.L.gas<-.02)tem=1});
   const n=360;let m=0,so=0;for(let i=0;i<w3.length;i++){so+=w3[i]-(i>=n?w3[i-n]:0);if(i>=n)m=Math.max(m,Math.abs(so/n))}LEME.mestre();G.st='idle';const solto=LEME.L.auto===null;anda(16);mar(0);return{w:w*57.3,m:m*57.3,re,e,tem,solto,preso:LEME.preso,sub}};
  const parado=(x,z)=>t=>[x,z];
  {const q=mestre(0,parado(30,2),.8,40),z=mestre(0,parado(3,30),.8,70,1);ok('o mestre vira a popa para o peixe, a no máximo 4 graus por segundo',Math.abs(q.e)<8&&Math.abs(z.e)<8&&q.w<=4.02&&z.w<=4.02&&q.w>2.8,'peixe de lado: sobram '+q.e.toFixed(0)+'°, giro até '+q.w.toFixed(2)+'°/s; pela proa e fundeado: sobram '+z.e.toFixed(0)+'°, '+z.w.toFixed(2)+'°/s');ok('fundeado, ele puxa a âncora só quando precisa, e no fim ela desce de novo',z.sub&&z.preso&&q.preso&&q.solto&&z.solto)}
  // fundeado com o peixe na quina da popa: a pessoa dá conta, e o ferro fica
  {novo(6,5);mar(0);anda(1);G.st='fight';anda(4,()=>LEME.mestre([14,0,-16],.8));const q=LEME.preso,w=LEME.L.auto;anda(4,()=>LEME.mestre([14,0,-30],.1));const r=LEME.preso;LEME.mestre();G.st='idle';LEME.zera();ok('fundeado, peixe na quina da popa não levanta a âncora; linha no fim levanta',q&&!w&&!r)}
  {const q=[6,10].map(U=>mestre(U,parado(-28,6),.8,60));ok('com vento a popa também vai para o peixe; a onda soma um pouco ao giro',q.every(x=>Math.abs(x.e)<22&&x.m<4.3),'6 e 10 m/s de vento: sobram '+q.map(x=>x.e.toFixed(0)+'°').join(' e ')+', média de 3 s até '+q.map(x=>x.m.toFixed(1)).join(' e ')+'°/s, na pior onda '+q.map(x=>x.w.toFixed(1)).join(' e '))}
  {const c=[.9,.5,.3,.26,.24,.1].map(r=>mestre(0,parado(1,-60),r,14));ok('ré só com menos de um quarto da linha, e até 1,5 m/s',c.map(x=>x.tem).join()=='0,0,0,0,0,1'||c.slice(0,4).every(x=>!x.tem&&x.re>-.05)&&c[5].tem&&c[5].re>-1.55&&c[5].re<-1.2,'faltando 90, 50, 30, 26, 24 e 10%: '+c.map(x=>x.re.toFixed(2)).join(', ')+' m/s')}
  {const q=mestre(0,parado(1,-16),.1,10);novo(6,5);jogo.LUGAR.coisas=[{x:0,z:-16,r:3,rc:3}];G.st='fight';let u=0;anda(6,()=>{LEME.mestre([0,0,-60],.1);u=Math.min(u,LEME.L.gas)});jogo.LUGAR.coisas=[];LEME.mestre();G.st='idle';ok('não dá ré com o peixe perto da popa nem com pedra atrás',!q.tem&&u>-.02)}
  {novo(6,5);LEME.L.auto=()=>({g:.5,l:0,s:0});const f=LEME.L.auto,r=LEME.mestre([30,0,0],.5);LEME.mestre();ok('quem já pilota sozinho (cena ou experimento) continua no comando',r===false&&LEME.L.auto===f);LEME.zera()}
  // e no fim de uma briga de corrico as outras linhas continuam atrás do barco, sem âncora
  {larga(6,5);anda(10);LEME.larga();LEME.L.deriva=1;const d0=CORRICO.linhas.length;G.st='fight';anda(4,()=>{LEME.mestre([0,0,-40],.6)});LEME.mestre();G.st='corrico';const q=LEME.L.deriva;anda(1);ok('com linha de corrico na água o barco não joga a âncora no fim da briga',d0==7&&q==1&&!LEME.preso&&!LEME.desce)}
  novo(2,5);K.P0=P0}
 if(A=='--asas'){asas();console.log(ruim?ruim+' ERRO(S)':'tudo certo');process.exit(ruim?1:0)}
 if(!parte||parte==1||A=='--tabela'){
  let pior=0,onde='';for(const id in TAB){const e=ENVS.findIndex(x=>x.id==id),L=TAB[id].map((q,j)=>{if(!q)return'-';const t=entre(e,CASOS[j][1],CASOS[j][2]),d=t/q-1;if(Math.abs(d)>Math.abs(pior)){pior=d;onde=id+', '+CASOS[j][0]}return t.toFixed(0)+' ('+q+')'});console.log('      '+ENVS[e].n.padEnd(24)+L.join('  '))}
  ok('segundos entre ataques a até 20% da tabela do plano, em 13 lugares',Math.abs(pior)<=.2,'pior '+(pior*100).toFixed(0)+'% em '+onde);
  ok('mangue, lago, Ártico, Antártida e fossa dão zero',ZERO.every(id=>CASOS.every(c=>[.7,1.4,c[1]].every(v=>entre(ENVS.findIndex(x=>x.id==id),v,c[2])==Infinity))));
  if(A=='--tabela')process.exit(ruim?1:0);
  // quem ataca: nada que more no fundo, nada abaixo de 400 g
  {const R=mk(5),L={},pe={};let min=9,fu=0;for(const id in TAB){const e=ENVS.findIndex(x=>x.id==id),q=[];for(let n=0;n<900;n++){const l=lista(e,K.FUN[n%4]),c=K.chance(l,e,2.4,n%4);if(!c.V)continue;const s=K.quem(l,c,R),w=K.peso(s,R);L[s.n]=(L[s.n]||0)+1;q.push(w);min=Math.min(min,w);if(/corvina|garoupa|badejo|miraguaia|arraia|pescada|linguado|bagre/i.test(s.n))fu++}q.sort((a,b)=>a-b);pe[id]=q[q.length>>1].toFixed(1)}
   ok('só ataca quem persegue isca: nada de peixe do fundo nem abaixo de 400 g',!fu&&min>=.4,'menor '+min.toFixed(2)+' kg; peso do meio (kg): '+Object.entries(pe).map(a=>a.join(' ')).join(', '))}
  ok('o barco fisga: 0,45 parado na hora, 0,8 com 3 s de marcha, e rasga depois de 5 s',K.firme(0)==.45&&Math.abs(K.firme(3)-.8)<.001&&!K.rasgo(5)&&Math.abs(K.rasgo(10)-.3)<.001);
  ok('devagar a isca vai mais fundo, com limite de 7 m',K.fundura(0,1.25)>K.fundura(0,2.5)*1.45&&K.fundura(3,.3)==7&&Math.abs(K.fundura(1,2.5)-3)<.001,[2.5,1.8,1.2].map(v=>[0,1,2,3].map(i=>K.fundura(i,v).toFixed(1)).join('/')).join('  '));
  // ---------- A curva ----------
  // sem peixe nenhum: a linha atacada corre e estragaria a medida
  K.P0=0;
  for(const i of[1,2,3,4]){larga(i,7);anda(45);const a=CORRICO.linhas.map(l=>[l.v,l.y,l.a,Math.hypot(l.x,l.z)]),vb=NAV.vel,B=B3[i],dist=a.every((q,j)=>Math.abs(q[3]+B.za-K.DIST[j])<5);const ma={};let n=0;keys.d=1;anda(32,t=>{if(t<16)return;n++;for(const l of CORRICO.linhas){const m=ma[l.i]||(ma[l.i]=[0,0]);m[0]+=l.v;m[1]+=l.y}});delete keys.d;const c=CORRICO.linhas.map(l=>[ma[l.i][0]/n,ma[l.i][1]/n]);
   // D vira para a direita: as da direita (a>0) são as de dentro
   const de=a.map((q,j)=>({a:q[2],dv:c[j][0]-q[0],dy:c[j][1]-q[1]})),dentro=de.filter(q=>q.a>0),fora=de.filter(q=>q.a<0),d=Math.min(...fora.map(q=>q.dv))-Math.max(...dentro.map(q=>q.dv));
   ok(BOATS[i].n+': na curva a linha de dentro perde velocidade e afunda, a de fora corre',dist&&a.length==FB(i).linhas&&d>.3&&dentro.every(q=>q.dy>0&&q.dv<0)&&fora.every(q=>q.dv>0)&&dentro.every(q=>fora.every(f=>f.dy<q.dy)),'reto '+a.map(q=>q[0].toFixed(2)).join('/')+' m/s com o barco a '+vb.toFixed(2)+'; virando '+c.map(q=>q[0].toFixed(2)).join('/')+'; fundura '+a.map(q=>q[1].toFixed(1)).join('/')+' -> '+c.map(q=>q[1].toFixed(1)).join('/'))}
  K.P0=P0;asas();K.P0=0;
  // ---------- O acelerador que fica ----------
  {larga(2,7);anda(20);const a=NAV.vel,f=LEME.L.fica;keys.a=1;anda(3);const b=LEME.L.fica;delete keys.a;anda(3);keys.s=1;anda(.7);delete keys.s;anda(6);const c=LEME.L.fica,v=NAV.vel;keys.s=1;anda(3);const z=LEME.L.fica;anda(7);delete keys.s;const u=FP.barco.vx*Math.sin(FP.barco.h)+FP.barco.vz*Math.cos(FP.barco.h);anda(1);keys.w=1;anda(2.2);delete keys.w;ok('o acelerador fica onde parou: virar não mexe, S desce até parar sem dar ré, W sobe',f==1&&b==1&&a>2.2&&c>.3&&c<.7&&v<a*.9&&!z&&u>-.12&&LEME.L.fica>.9,'marcha '+a.toFixed(2)+' m/s; depois de um toque no S, '+v.toFixed(2)+' m/s com a alavanca em '+c.toFixed(2)+'; parado, '+u.toFixed(2)+' m/s');
   larga(2,7);anda(12);G.cel=1;G.freia=true;anda(6);const x=LEME.L.fica;G.rema=true;anda(3);const y=LEME.L.fica;G.freia=false;anda(3);G.rema=false;const w=LEME.L.fica;G.giro=.8;const h=FP.barco.h;anda(5);G.giro=0;G.cel=0;ok('celular: no colo ele só desce até a marcha de passeio; com o botão, até parar; inclinar vira sem apertar',Math.abs(x-.45)<.01&&!y&&w==1&&Math.abs(FP.barco.h-h)>.3,[x,y,w].map(v=>v.toFixed(2)).join(' ')+', rumo '+((FP.barco.h-h)*57.3).toFixed(0)+'°')}
  K.P0=P0;
  // dar voltas em cima de um cardume: a curva já faz o papel de quem guia, e o cardume soma a fome dele. Cada ataque custa o tempo de uma briga, e nesse tempo a água volta a valer (visto). Aqui o cardume fica sempre no meio, o que é melhor que no jogo. Na conta de moedas, com os cardumes de relevo.js, dá no máximo 138% do arremesso (Pacífico), como o jig no mesmo cardume
  if(A!='--tabela'){const R0=Math.random,LUTA=110,anel=(i,env,volta,M)=>{Math.random=mk(21);larga(i,env,0);if(volta){OFF.x=32;OFF.z=0;jogo.cardumes=[{x:0,z:0}]}let n=0,tl=0;anda(M*60,t=>{if(CORRICO.linhas.length<FB().linhas)CORRICO.solta();if(!volta){if(Math.hypot(OFF.x,OFF.z)>560){OFF.x=OFF.z=0;CORRICO._.visto.clear()}}else{const R=32+14*Math.sin(t*.02),q=Math.atan2(OFF.x,OFF.z)+Math.PI/2+lim1((Math.hypot(OFF.x,OFF.z)-R)/10),d=Math.atan2(Math.sin(q-FP.barco.h),Math.cos(q-FP.barco.h));keys.a=d<-.12?1:0;keys.d=d>.12?1:0}for(const l of CORRICO.linhas)if(l.p){n++;l.p=null;G.t+=LUTA;tl+=LUTA}});for(const k in keys)delete keys[k];jogo.cardumes=[];return n/(M*60+tl)*3600},lim1=x=>Math.max(-1,Math.min(1,x));
   const q=[[3,5,160]].map(([i,env,M])=>[anel(i,env,0,M),anel(i,env,1,M),ENVS[env].n]);ok('dar voltas em cima de um cardume rende mais que andar reto, mas não o dobro',q.every(x=>x[1]/x[0]<2),q.map(x=>x[2]+': '+x[0].toFixed(1)+' ataques por hora reto, '+x[1].toFixed(1)+' em volta').join('; '));Math.random=R0}
 }

 // ---------- Partidas inteiras ----------
 if(!parte||parte==2){
  const R0=Math.random;Math.random=mk(11);K.P0=P0*4;
  let lutas=0,duas=0,mais=0,ancora=0,segundos=0,acabou=0,preso2=0,recusou=0,fuga=0,minD=99,maxD=0,bri=0,lim_=0,esp=[],st2=[];
  for(const[i,env]of[[1,7],[2,7],[3,5],[4,5],[2,3],[3,8]]){larga(i,env);const R=mk(i*7+env);let t=0,luta=0,vira=0,ant=new Map(),ocioso=0,espera=.8+R()*6;const n0=ENTROU.length;
   anda(1500,()=>{t+=dt;const L=CORRICO.linhas,px=L.filter(l=>l.p);if(px.length>2)mais++;if(CORRICO.on&&(LEME.preso||LEME.desce))ancora++;
    for(const l of L){const p=l.p;if(p&&p.seg&&!ant.has(p)){ant.set(p,G.t);segundos++}}for(const[p,t0]of ant)if(!L.some(l=>l.p==p)){ant.delete(p);acabou++;esp.push(G.t-t0)}
    if(PESCA.B){bri++;if(!luta){luta=12+R()*50;if(PESCA.B.visto)duas++}PESCA.B.visto=1;luta-=dt;if(luta<=0){PESCA.B=null;G.st='deck';luta=0;ocioso=2}return}
    if(G.st=='deck'){if((ocioso-=dt)<0){G.st='mao';ocioso=1.5}return}if(G.st=='mao'){if((ocioso-=dt)<0)G.st='idle';return}
    if(px.length&&G.st=='corrico'&&!CORRICO._.indo){if((espera-=dt)<0){espera=.8+R()*6;if(!CORRICO.usa())recusou++}}
    else if(!px.length&&!PESCA.B&&G.st=='idle'&&!CORRICO.on){if(!NAV.remo)NAV.modo(true);keys.w=1;if(NAV.vel>1.6&&NAV.e>.95){delete keys.w;CORRICO.usa()}}
    else if(!NAV.remo&&G.st=='corrico'&&!px.length&&!CORRICO._.indo&&R()<dt*.1){keys.w=1;espera=1}
    if(CORRICO.on&&NAV.remo&&LEME.L.fica>=1)delete keys.w;else if(CORRICO.on&&NAV.remo)keys.w=1;
    if((vira-=dt)<0){vira=4+R()*9;delete keys.a;delete keys.d;const u=R();if(u<.3)keys.a=1;else if(u<.6)keys.d=1;if(Math.hypot(OFF.x,OFF.z)>500)OFF.x=OFF.z=0,CORRICO.recolhe('tela')}});
   for(const[,t0]of ant){const q=G.t-t0;if(process.env.VE)console.log('   o tempo acabou com um segundo peixe há',q.toFixed(0),'s');if(q<60)segundos--}   // chegou no fim do tempo e ainda não teve como acabar
   for(const o of ENTROU.slice(n0)){lutas++;const d=Math.hypot(o.pos[0],o.pos[2]);minD=Math.min(minD,d);maxD=Math.max(maxD,d);if(o.fuga!==undefined)fuga++;if(!o.jeito||!o.jeito.suporte||!(o.kg>=.4)||o.firme<.45||o.firme>.8||o.rasgo>.8||o.pos[1]>0)lim_++}for(const k in keys)delete keys[k]}
  K.P0=P0;
  ok('nunca duas brigas, nem mais de duas varas com peixe',!duas&&!mais&&lutas>40,lutas+' brigas em 150 min de jogo, '+segundos+' vezes com um segundo peixe');
  ok('todo segundo peixe acaba: na mão ou solto',segundos>8&&segundos==acabou,segundos+' chegaram, '+acabou+' acabaram; espera do meio '+(esp.sort((a,b)=>a-b)[esp.length>>1]||0).toFixed(0)+' s, a maior '+(esp[esp.length-1]||0).toFixed(0)+' s');
  ok('a âncora nunca desce com linha ou peixe',!ancora,ancora+' passos');
  ok('a briga começa de 25 a 45 m, com a vara do suporte e firmeza de 0,45 a 0,8',minD>=24.9&&maxD<=45.1&&!lim_,minD.toFixed(0)+' a '+maxD.toFixed(0)+' m');
  ok('nenhum peixe com história (lendário ou fuga) sai do corrico',!fuga);
  ok('pegar a vara nunca é recusado',!recusou,recusou+' vezes');
  // ninguém pega: o peixe vai embora, e a linha volta a pescar
  {larga(2,7);anda(20);let some=0,N=40,t12=0;for(let n=0;n<N;n++){const l=CORRICO.linhas[0];CORRICO._.ataca(l,jogo.FISH.find(f=>f.id=='mahi'),5,1);l.p.seg=false;let t=0;while(CORRICO.linhas.includes(l)&&l.p&&t<200){passo();t+=dt}if(t<12)t12++;some+=t;CORRICO.linhas.forEach(l=>{if(l.p)l.p=null});anda(6)}ok('sem ninguém na vara ele fica 12 s e depois solta, 6% por segundo',!t12&&some/N>20&&some/N<42,'em média '+(some/N).toFixed(0)+' s')}
  // ---------- Saídas ----------
  // daqui em diante só há o peixe que o teste põe
  K.P0=0;
  const estado=()=>({n:CORRICO.linhas.length,on:CORRICO.on,st:G.st,der:LEME.L.deriva});
  {const r=[];for(const por of['viagem','loja','tela'])for(const leme of[1,0])for(const peixe of[0,1]){larga(3,7);anda(14);if(peixe)CORRICO._.ataca(CORRICO.linhas[1],jogo.FISH.find(f=>f.id=='mahi'),5);if(!leme)NAV.troca();anda(1);const t=CORRICO.recolhe(por),e=estado();r.push(t&&!e.n&&!e.on&&e.st=='idle'&&!e.der);anda(.5);r.push(!CORRICO.on&&!CORRICO.recolhe(por))}ok('viagem, loja e perda de tela guardam tudo na hora, no leme ou fora dele, com ou sem peixe',r.every(x=>x),r.filter(x=>!x).length+' falhas em '+r.length)}
  {const r=[];for(const por of['pessoa','cena']){larga(3,7);anda(20);if(por=='cena')CORRICO._.ataca(CORRICO.linhas[1],jogo.FISH.find(f=>f.id=='mahi'),5);if(por=='pessoa')CORRICO.usa();else CORRICO.recolhe(por);let t=0;while(CORRICO.on&&t<30){passo();t+=dt}const e=estado();r.push([t<7&&!e.n&&e.st=='idle',por+' '+t.toFixed(1)+' s'])}
   larga(3,7);anda(20);jogo.fundo=1.9;let t=0,tt=[],n=CORRICO.linhas.length;while(CORRICO.on&&t<30){passo();t+=dt;const m=CORRICO.linhas.filter(l=>!l.vem).length;if(m<n){tt.push(t);n=m}}jogo.fundo=60;const g=tt.slice(1).map((x,i)=>x-tt[i]);r.push([!CORRICO.on&&g.every(x=>x>1.4&&x<1.7)&&g.length==3,'raso '+t.toFixed(1)+' s, uma a cada '+md(g).toFixed(1)]);
   ok('recolher, cena grande e raso trazem as linhas aos poucos e acabam',r.every(x=>x[0]),r.map(x=>x[1]).join('; '))}
  {larga(3,7);anda(20);NAV.troca();const a=!NAV.remo&&!LEME.preso&&!LEME.desce&&LEME.L.deriva==1;let t=0;while(CORRICO.on&&t<60){passo();t+=dt;if(LEME.desce||LEME.preso)break}const u=t;anda(40);ok('largou o leme: ponto morto, sem âncora; 20 s depois as linhas entram e ela desce',a&&!CORRICO.on&&u>20&&u<30&&LEME.preso,'linhas guardadas em '+u.toFixed(0)+' s');
   larga(3,7);anda(20);NAV.troca();anda(3);keys.w=1;anda(2);delete keys.w;ok('W pega o leme de volta com as linhas na água',NAV.remo&&G.st=='corrico'&&CORRICO.linhas.length==4&&LEME.L.fica>.3);
   // a tecla que virava a vara ainda apertada no fim da briga: só vale como leme depois de solta. E a isca do anzol não conta enquanto o peixe é do corrico (useBait, jogo.js)
   {const K0=K.P0;K.P0=0;larga(3,7);anda(20);CORRICO._.ataca(CORRICO.linhas[0],jogo.FISH.find(f=>f.id=='mahi'),5,1);CORRICO.usa();for(let n=0;n<1200&&!PESCA.B;n++)passo();const na=CORRICO.briga&&!!PESCA.B;keys.a=1;G.w0=true;PESCA.B=null;G.st='idle';anda(.5);const preso=!NAV.remo,livre=!CORRICO.briga;delete keys.a;anda(.1);keys.a=1;anda(.2);delete keys.a;
    ok('fim da briga com a tecla da vara apertada não pega o leme; soltar e apertar de novo, sim',na&&preso&&livre&&NAV.remo,[na,preso,livre,NAV.remo].join(' '));
    larga(3,7);anda(30);const a=CORRICO._.visto.size;CORRICO.recolhe('pessoa');for(let n=0;n<2400&&CORRICO.on;n++)passo();anda(1);const b=CORRICO.solta();ok('recolher e soltar de novo não sorteia outra vez a mesma água',a>3&&b&&CORRICO._.visto.size>=a,a+' quadrados lembrados');K.P0=K0}
   CORRICO.recolhe('pessoa');anda(.5);const n0=CORRICO.linhas.filter(l=>l.vem).length;CORRICO.usa();anda(16);ok('mudou de ideia no meio: as linhas voltam para a água',n0>0&&CORRICO.linhas.length==4&&CORRICO.linhas.every(l=>!l.vem&&l.L>11))}
  {novo(2,7);NAV.modo(true);anda(1.5);const p=CORRICO.pode();S.gear={};const b=CORRICO.pode();S.gear={corrico:1};novo(0,7);NAV.modo(true);const c=CORRICO.pode();novo(5,7);NAV.modo(true);const d=CORRICO.pode();novo(3,7);const e=CORRICO.pode();ok('só solta quem está no leme, com as iscas, num barco que leva linhas',p&&!b&&!c&&!d&&!e)}
  // barco de cabine: o peixe contorna o casco pelo lado, aos poucos, e a pessoa não atravessa a cabine
  {const r=[];for(const i of[3,4]){larga(i,7);anda(15);CORRICO._.ataca(CORRICO.linhas[0],jogo.FISH.find(f=>f.id=='mahi'),5,1);anda(1);CORRICO.usa();let t=0;while(!PESCA.B&&t<8){passo();t+=dt}const B=PESCA.B,b=B3[i],st=FP.st,c=Math.cos(st.yaw),s=Math.sin(st.yaw),z=b.za*.6,x=-jogo.hbf(b,z)+.3;if(!B){r.push([false,'sem briga']);continue}B.p=[x*c+z*s,-.2,z*c-x*s];PESCA.Q.z=-9;let m=0,a=B.p.slice();anda(2,()=>{m=Math.max(m,Math.hypot(B.p[0]-a[0],B.p[2]-a[2]));a=B.p.slice()});const C=Math.cos(FP.st.yaw),Z=Math.sin(FP.st.yaw),qx=B.p[0]*C-B.p[2]*Z,qz=B.p[0]*Z+B.p[2]*C,f=Math.abs(qx)-jogo.hbf(b,qz);r.push([f>1.1&&f<2.6&&m<.05&&PESCA.Q.z>-8.5,BOATS[i].n+': a '+f.toFixed(1)+' m do costado, passo maior '+(m*100).toFixed(0)+' cm']);PESCA.B=null;PESCA.Q.z=0;G.st='idle';CORRICO.recolhe('tela')}ok('na briga o peixe contorna o casco comprido pelo lado, sem salto',r.every(x=>x[0]),r.map(x=>x[1]).join('; '))}
  // a pessoa arisca quem mora no raso
  {larga(2,7);jogo.fundo=5;anda(25);CORRICO.recolhe('tela');PESCA.M.n=0;G.st='sink';PESCA.alvo=[3,0,-9];passo();const a=PESCA.M.n;G.st='idle';passo();PESCA.alvo=[90,0,90];G.st='sink';passo();const b=PESCA.M.n;G.st='idle';passo();G.t+=95;PESCA.alvo=[3,0,-9];G.st='sink';passo();ok('onde o barco acabou de passar, no raso, o peixe fica arisco; longe e depois de 90 s, não',a==1&&b==1&&PESCA.M.n==1);G.st='idle';PESCA.alvo=null}
  K.P0=P0;Math.random=R0}

 // ---------- Reto contra quem vira ----------
 if(!parte||parte==3){const R0=Math.random;
  // andando reto com onda, a isca não pode "mudar de velocidade" sozinha: era assim que o piloto automático ganhava de quem guia. Numa curva curta, tem de mudar
  {K.P0=0;const r=[];for(const[i,env,U]of[[1,7,5],[2,7,7],[2,5,11],[3,5,8]]){Math.random=mk(5);larga(i,env,U);anda(22);const N={r:[0,0],c:[0,0]},Q=new Map();let f='r';const olha=()=>{for(const l of CORRICO.linhas){let q=Q.get(l);if(!q)Q.set(l,q={vr:l.vl,mu:0});q.vr+=(l.vl-q.vr)*dt/5;q.mu-=dt;if(Math.abs(l.vl-q.vr)>CORRICO._.muda())q.mu=2.5;const n=N[f];if(n){n[1]++;if(q.mu>0)n[0]++}}};
    anda(40,olha);for(let n=0;n<3;n++){f='c';keys[n%2?'a':'d']=1;anda(2.6,olha);delete keys.a;delete keys.d;anda(4.4,olha);f='';anda(8,olha)}r.push([N.r[0]/N.r[1],N.c[0]/N.c[1],BOATS[i].n+' com '+U+' m/s'])}
   ok('com onda, reto a isca não muda de velocidade sozinha; numa curva de 2,6 s ela muda',r.every(x=>x[0]<.15&&x[1]>.3),r.map(x=>x[2]+': '+(x[0]*100).toFixed(0)+'% e '+(x[1]*100).toFixed(0)+'%').join('; '))}
  // gente: vê 8 de cada 10 sombras, leva de 1,2 a 2,8 s para virar e segura o leme 2,6 s. zigue: vira o tempo todo, sem olhar
  const guia=()=>{let lado=1,tv=0;return(modo,vai)=>{tv-=dt;if(modo=='gente'){if(vai&&tv<-1){tv=2.6;lado=-lado}keys.a=tv>0&&lado<0?1:0;keys.d=tv>0&&lado>0?1:0}else if(modo=='zigue'){if(tv<0){tv=7;lado=-lado}keys.a=tv>4.2&&lado<0?1:0;keys.d=tv>4.2&&lado>0?1:0}}};
  // longe demais do começo: volta para lá, com água nova. Senão quem anda reto passaria duas vezes pelo mesmo lugar
  const perto=()=>{if(Math.hypot(OFF.x,OFF.z)>560){OFF.x=OFF.z=0;CORRICO._.visto.clear();passo()}if(CORRICO.linhas.length<FB().linhas)CORRICO.solta()};
  // o peixe que aparece atrás da isca, um de cada vez: quantos atacam
  {K.P0=0;const M=jogo.FISH.find(f=>f.id=='mahi'),t=[];for(const[i,env,U,N]of[[2,7,0,140],[1,7,5,40],[3,5,8,40]]){const q=['reto','gente','zigue'].map(modo=>{Math.random=mk(9);const H=mk(4),vira=guia();larga(i,env,U);anda(20);let n=0,at=0,ve=0,esp=0,l=null;
     while(n<N){passo();perto();const L=CORRICO.linhas;for(const q of L)if(q.p&&q!=l)q.p=null;if(l&&!L.includes(l))l=null;if(l){if(l.p||!l.g){if(l.p){at++;l.p=null}n++;l=null;esp=2+H()*5}}else if((esp-=dt)<0){const q=L[Math.floor(H()*Math.min(3,L.length))];if(q&&q.L>10&&!q.vem){l=q;CORRICO._.segue(q,M,4);if(H()<.8)ve=1.2+H()*1.6}}
      let vai=false;if(ve>0&&(ve-=dt)<=0)vai=!!l;vira(modo,vai)}for(const k in keys)delete keys[k];return at/n});t.push([...q,BOATS[i].n+', '+U+' m/s'])}
   // do total de ataques, a parte SEG passa por isso
   const r=t.map(q=>(1-K.SEG+K.SEG*q[0]/K.MEDIA)/(1-K.SEG+K.SEG*q[1]/K.MEDIA));ok('o peixe que acompanha decide mais com quem vê e faz a curva, com mar liso ou mexido: reto rende até 70%',r.every(x=>x<=.7),t.map((q,i)=>q[3]+': atacam '+q.slice(0,3).map(v=>(v*100).toFixed(0)+'%').join(' / ')+' (reto, guiando, zigue-zague), reto rende '+(r[i]*100).toFixed(0)+'%').join('; '))}
  // e a conta inteira, em água lisa (bem mais rápida de calcular)
  K.P0=P0*3;
  const conta=(i,env,modo,MIN,s)=>{Math.random=mk(s);const H=mk(3),vira=guia();larga(i,env,0);let n=0,ve=0;const visto=new Set();anda(MIN*60,()=>{perto();let g=false;for(const l of CORRICO.linhas){if(l.g){g=true;if(!visto.has(l.g)){visto.add(l.g);if(H()<.8&&ve<=0)ve=1.2+H()*1.6}}if(l.p){n++;l.p=null}}let vai=false;if(ve>0&&(ve-=dt)<=0)vai=g;vira(modo,vai)});for(const k in keys)delete keys[k];return n};
  // barco, lugar, minutos de jogo e sorteio
  const P=[[2,7,60,1],[2,7,60,2],[1,7,60,4],[3,5,20,5]],r=P.map(([i,env,M,s])=>['reto','gente'].map(m=>conta(i,env,m,M,s))),so=k=>r.reduce((a,x)=>a+x[k],0);
  ok('reto e sem ninguém mexer rende no máximo 70% de quem guia',so(0)<=so(1)*.7,so(0)+' ataques reto, '+so(1)+' guiando ('+(so(0)/so(1)*100).toFixed(0)+'%)');
  // e quem anda reto recebe o que a tabela diz. Com três vezes mais peixe, para o teste acabar logo, o tempo de quem só acompanha (uns 5 s, sem sorteio novo) pesa na conta; no jogo pesa perto de 5%
  const rende=(e,v,n)=>{let q=0;for(let i=0;i<n;i++){const p=K.chance(lista(e,K.FUN[i]),e,v,i).p;q+=p/(K.QUAD/v+p*K.SEG/K.MEDIA*5)}return q};
  const es=P.reduce((a,[i,env,M])=>a+M*60*rende(env,[0,2.5,2.5,2.2][i],FB(BOATS[i]).linhas),0);ok('quem anda reto recebe a tabela',Math.abs(so(0)/es-1)<.2,so(0)+' ataques, a tabela dá '+es.toFixed(0));
  K.P0=P0;Math.random=R0}
 console.log(ruim?ruim+' ERRO(S)':'tudo certo');process.exit(ruim?1:0)}
