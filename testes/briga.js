// Simula brigas com jogadores de habilidade diferente e confere a física da linha, da vara e do freio.
// node testes/briga.js [brigas por caso, padrão 200] [arquivo para salvar os números]
// node testes/briga.js --estilos [100] e --varre [3]: os treze estilos e todas as espécies (estilos.js)
// Os jogadores só enxergam o que está na tela (barra, linha na água, salto), com o atraso de uma pessoa. Nenhum lê o estado do peixe.
const fs=require('fs'),D=__dirname+'/../';
const{BRIGA,PEIXE,BITOLAS,ACOES,MATERIA,PERFIL,ESPECIES,ESTILOS,ENVS,FISH,SP}=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+['dados.js','especies.js','perfis.js','briga.js'].map(f=>fs.readFileSync(D+f,'utf8').replace(/^if\(typeof module.*$/m,'')).join('\n')+';return{BRIGA,PEIXE,BITOLAS,ACOES,MATERIA,PERFIL,ESPECIES,ESTILOS,ENVS,FISH,SP}')();
const{Briga,gira}=BRIGA,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),H=1/120;
const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// ---------- Jogadores ----------
// ver: atraso para perceber, em segundos. freio: de quanto em quanto tempo mexe. mira: erro no ponto do freio. lado: chance de escolher o lado certo.
// alvo: em que altura do verde ele tenta ficar. fis: como sai da fisgada [pior firmeza, maior rasgo]. salto: chance de baixar a vara a tempo. corre: chance de parar de recolher quando ele corre. rede: chance de acertar a hora do passaguá. dose: modula a força pela barra. le: chance de parar a mão enquanto o peixe bate a cabeça e de largar a manivela quando ela fica áspera
const JOG={
 'só segura':{tipo:'segura',fis:[.6,.2],ver:.3,rede:.6},
 'segura e solta':{tipo:'solta',fis:[.6,.2],ver:.35,rede:.6},
 'sem freio':{tipo:'joga',fis:[.5,.16],alvo:.66,ver:.24,freio:0,mira:0,lado:.9,salto:.9,corre:.97,rede:.85,dose:.9},
 'mediano':{tipo:'joga',fis:[.55,.2],alvo:.5,ver:.36,freio:2.4,passo:.09,mira:.18,lado:.68,salto:.62,corre:.78,rede:.6,dose:.52,le:.6},
 'bom':{tipo:'joga',fis:[.5,.16],alvo:.66,ver:.24,freio:.8,passo:.16,mira:.07,lado:.93,salto:.92,corre:.97,rede:.85,dose:.95,le:.92}};
// atalhos: vara parada no alto (ou balançando sem olhar) e o freio posto uma vez só, no valor que mais ajuda
const ATALHO=[];for(const tipo of['segura','solta','pulsa','balanca'])for(const f of[.32,.4,.48,.57]){const n=tipo+' '+f;ATALHO.push(n);JOG[n]={tipo,fixo:f,vara:1.2,fis:[.6,.2],ver:.3,rede:.7,atalho:1}}
function luta({sp,kg,jog,rnd,bit=1,acao=1,mat=0,nivel=1,firme,rasgo,grava,max=480}){const J=JOG[jog],r=rnd;
 const dist=11+r()*9,az=(r()-.5)*.8,fundo=sp=='robalo'?5.5:9.5,prof=sp=='robalo'?1.8:fundo-.4,pos=[Math.sin(az)*dist,-prof,Math.cos(az)*dist];
 // robalo morde perto da raiz; os outros, em fundo limpo
 const ra=az+(r()<.5?-1:1)*(.35+r()*.5),coisas=sp=='robalo'?[{x:Math.sin(ra)*(dist+5+r()*3),z:Math.cos(ra)*(dist+5+r()*3),r:1.8}]:[];
 let el=.7,l=0,yaw=az,elA=J.vara||.7,lA=0,rec=false,rec1=false;const mao=()=>{const a=yaw-.15+l,c=Math.cos(el),D=[Math.sin(a)*c,Math.sin(el),Math.cos(a)*c],e=.6+BRIGA.braco(el),P=[.25*Math.cos(yaw)+e*Math.sin(yaw),1.35+Math.sin(B?B.t*2.6:0)*.05,e*Math.cos(yaw)-.25*Math.sin(yaw)];return{D,R:[P[0]+D[0]*1.95,P[1]+D[1]*1.95,P[2]+D[2]*1.95]}};let B=null;
 const m0=mao(),M=MATERIA[mat],b=BITOLAS[bit];B=new Briga({sp,kg,firme:firme??J.fis[0]+(1-J.fis[0])*r(),rasgo:rasgo??J.fis[1]*r(),linha:{N:b.N,mm:b.mm,el:M.el,abr:M.abr*(.7+.3*bit)},vara:ACOES[acao],nivel,pos,R:m0.R,fundo,coisas,rnd:r});if(J.fixo)B.freio=B.lim0*J.fixo;
 const hist=[],G=[];let fase='sobe',tF=0,tFr=r(),erro=1+(r()*2-1)*(J.mira||0)*1.6,ladoOk=r()<J.lado,ladoAnt=0,arc=0,vejo=0,corr=false,sab=r()<J.corre,tRede=0,n=0,parou=0,lt=0,reto=0,retoM=0,tS=-9,serie=0,quieto=0,asp=0,ta=0,re0=null,la0=0,el0=0;
 while(!B.fim&&B.t<max){n++;
  if(n%4==0){const o={T:B.T/B.lim0,lim:B.lim/B.lim0,lo:B.lo/B.lim0,hi:B.hi/B.lim0,fr:B.freio*B.rv/B.lim0,sai:B.sai,lat:(B.v[0]*Math.cos(B.b)-B.v[2]*Math.sin(B.b)),ar:B.ar>0||B.v[1]>1.1&&B.p[1]>-1.3,dh:B.dh,b:B.b,fora:B.fora,pega:B.fora>.55&&Math.cos(B.gir)>-.05,calmo:B.stam<.17,bolha:Math.hypot(...B.v),soco:B.t-tS,asp:B.coca||0};hist.push(o);const k=Math.max(0,hist.length-1-Math.round((J.ver)*30)),v=hist[k];if(hist.length>60)hist.shift();const dt=4*H;
   if(J.tipo=='segura')rec=true;
   else if(J.tipo=='pulsa')rec=B.t%1<.5;
   else if(J.tipo=='balanca'){rec=true;elA=.75+.5*Math.sin(B.t*2.1)}
   else if(J.tipo=='solta'){rec=!(v.sai>.25||v.lat*v.lat>1.4||v.T>v.fr*.98)}
   else{// salto: baixa a vara e para de recolher
    if(v.ar&&!vejo){vejo=1;arc=r()<J.salto?1.1:0}if(!v.ar){vejo=0;if(r()<J.dose)arc=0}arc-=dt;
    const corre=v.sai>.3;if(corre&&!corr){sab=r()<J.corre}corr=corre;
    // lado contrário ao que a linha anda
    const s=Math.abs(v.lat)>.35?Math.sign(v.lat):0;if(s&&s!=ladoAnt){ladoAnt=s;ladoOk=r()<J.lado}lt=s?(-s*(ladoOk?1:-1)*.95):lt*(1-dt*.6);lA=lt;
    // freio: quer que ele segure até o alto do verde, sem passar do que a linha aguenta
    if(J.freio){tFr-=dt;if(tFr<=0){tFr=J.freio*(.6+.8*r());erro+=((1+(r()*2-1)*J.mira)-erro)*.5;const q=Math.min((v.lo+(v.hi-v.lo)*.74)/1.3,v.lim*.62)*erro,df=q-v.fr;if(Math.abs(df)>.025)B.ajusta(clamp(df,-J.passo,J.passo))}}
    if(arc>0){elA=.08;rec=false}
    else if(corre){elA=.8;rec=!sab;fase='sobe'}
    else{const alvo=v.lo+(v.hi-v.lo)*J.alvo;tF+=dt;
     if(fase=='sobe'){const e=clamp((alvo-v.T)/.12,-1,1),vel=J.dose*e*1.5+(1-J.dose)*.75;elA=clamp(elA+vel*dt,.15,1.35);rec=v.T<.1||alvo<.2&&v.T<alvo;if((elA>1.25||tF>3.2)&&(v.T>.07||r()>J.dose)){fase='desce';tF=0}}
     else{elA-=dt*(1.9-.7*J.dose)*(v.T<.12?1-J.dose*.95:v.T<.2?1-J.dose*.5:1);rec=true;if(elA<.25){elA=.25;fase='sobe';tF=0}}
     if(v.dh<3.6&&v.calmo){elA=1.1;rec=v.dh>2.6||v.T<.05}}
    if(J.le){ta-=dt;asp-=dt;if(v.asp>.3&&ta<0){ta=2.2;if(r()<J.le)asp=1.8}if(asp>0)rec=false;if(v.soco<.42){if(!serie){serie=1;quieto=r()<J.le}if(quieto&&arc<=0){elA=el;lA=l;rec=v.T<v.lo*.6}}else serie=0}}
   // passaguá: todos tentam quando o peixe está do lado do barco
   tRede-=dt;if(tRede<=0&&v.dh<3.2&&v.fora>.5){if(r()<J.rede?v.pega:r()<.3){tRede=1.2;B.passagua()}else tRede=.12}}
  if(rec!=rec1&&parou++>=0)rec1=rec;
  if(rec!==re0||Math.abs(lA-la0)>.15||Math.abs(elA-el0)>.2){reto=0;re0=rec;la0=lA;el0=elA}else retoM=Math.max(retoM,reto+=H);
  const q=1-Math.exp(-H*11);el+=(elA-el)*q;l+=(lA-l)*q;yaw+=gira(B.b-yaw)*(1-Math.exp(-H*1.2));B.step(H,{...mao(),el,l,rec});
  for(const e of B.ev)if(e=='soco')tS=B.t;
  if(B.ev.length){if(grava)for(const e of B.ev)G.push({t:B.t,ev:e});B.ev.length=0}
  if(grava&&n%6==0)G.push({t:+B.t.toFixed(2),T:B.T,lo:B.lo,hi:B.hi,lim:B.lim,fr:B.freio,st:B.stam,dh:B.dh,pl:B.plano,el:+el.toFixed(2),fg:+B.folga.toFixed(2)})}
 return{fim:B.fim||'tempo',t:B.t,reto:retoM,verde:B.tV/B.t,B,G}}
const kgDe=(sp,cl,r)=>{const c=PEIXE[sp].portes,a=[c[0]*1.15,c[1],c[2]][cl],b=[c[1],c[2],c[3]][cl];return a+(b-a)*Math.pow(r(),1.2)};
const EST=require('./estilos.js')({Briga,BRIGA,PERFIL,ESPECIES,ESTILOS,ENVS,FISH,SP,BITOLAS,ACOES,MATERIA,mk,gira,clamp});
module.exports={luta,kgDe,JOG,mk,Briga,EST,PERFIL,ESPECIES,ESTILOS,FISH,SP,PEIXE};
if(require.main!==module)return;
if(/^--/.test(process.argv[2]||''))return EST.roda(__filename);

const cp=require('child_process'),N=+process.argv[2]||200,CL=['pequeno','médio','troféu'];
// ---------- Um caso (processo filho) ----------
if(process.argv[2]=='caso'){const[,,,sp,cl]=process.argv,o={};for(const j in JOG){const rs=[],A=JOG[j].atalho;if(A&&cl==0)continue;const n=A?Math.ceil(process.argv[5]/10):+process.argv[5];for(let i=0;i<n;i++){const r=mk(i*7919+cl*101+sp.length*13);rs.push(luta({sp,kg:kgDe(sp,+cl,r),jog:j,rnd:r}))}
  const q=rs.filter(x=>x.fim=='pegou').map(x=>x.t).sort((a,b)=>a-b),mot={};for(const x of rs)if(x.fim!='pegou')mot[x.fim]=(mot[x.fim]||0)+1/n;const med=f=>rs.reduce((a,x)=>a+f(x),0)/n;
  if(!rs.length)throw Error('caso vazio');o[j]={p:q.length/n,q:[.1,.5,.9].map(k=>q[Math.floor(q.length*k)]||0),v:med(x=>x.verde),mot,ruim:rs.some(x=>!isFinite(x.t+x.B.T+x.B.L+x.B.p[0]+x.B.p[1]+x.B.p[2]))}}
 process.stdout.write(JSON.stringify(o));return}

let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++},pc=x=>Math.round(x*100)+'%';
// ---------- Física: linha, freio e vara ----------
{const novo=x=>new Briga({sp:'miraguaia',kg:20,linha:{N:60,mm:.35,el:.1,abr:1},vara:{k:31},pos:[0,-1,12],R:[0,1.5,0],fundo:9,rnd:mk(1),...x});
 // peixe preso num ponto, puxado aos poucos pela mão: a linha estoura no valor da linha e o freio cede no valor do freio
 const puxa=(freio,N,rapido=.02)=>{const b=novo({linha:{N,mm:.35,el:.1,abr:1}});b.freio=freio;b.plano='entregue';b.stam=0;let z=0,cede=0,mx=0;for(let i=0;i<120*60&&!b.fim;i++){b.p=[0,1.5,12];b.v=[0,0,0];b.sac=0;b.tp=9;b.ras=0;b.abre=0;z-=rapido/120*10;b.step(H,{R:[0,1.5,z],D:[0,0,1],rec:false});mx=Math.max(mx,b.T);if(!cede&&b.sai>.02)cede=b.T/b.rv}return{fim:b.fim,mx,cede}};
 for(const N of[46,60,80]){const r=puxa(1e9,N);ok('linha de '+N+' N arrebenta em',Math.abs(r.mx-N)<1.2||r.mx/N>.97,r.mx.toFixed(1)+' N ('+r.fim+')')}
 for(const F of[8,15,30]){const r=puxa(F,60);ok('freio em '+F+' N cede em',Math.abs(r.cede-F)<.7&&!r.fim,r.cede.toFixed(1)+' N, segura até '+r.mx.toFixed(1)+' N')}
 const f=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),S={rod:0};'+fs.readFileSync(D+'fisica.js','utf8')+';return{ROD,WIND}')(),R=f.ROD;f.WIND.x=f.WIND.z=0;
 for(const a of ACOES){R.viga=a.viga;const y=[1,2,5].map(T=>{R.ok=false;for(let i=0;i<360;i++)R.step(H,[0,1,0],[0,0,1],[0,-T/R.N+.012,0]);return 1-R.tip()[1]});ok('vara '+a.n.toLowerCase()+': ponta desce com 1, 2 e 5 N',[1,2,5].every((T,i)=>Math.abs(y[i]*a.k/T-1)<.06),y.map(v=>(v*100).toFixed(1)+' cm').join(', '))}
 const a=luta({sp:'robalo',kg:5,jog:'bom',rnd:mk(5)}),b=luta({sp:'robalo',kg:5,jog:'bom',rnd:mk(5)});ok('mesma semente, mesma briga',a.t==b.t&&a.fim==b.fim);
 let nan=0;for(let i=0;i<40;i++){const r=mk(i),b=novo({sp:Object.keys(PEIXE)[i%3],kg:.1+r()*80,pos:[r()*60-30,-r()*30,r()*80],rnd:r});for(let k=0;k<2400&&!b.fim;k++){b.step(H,{R:[r()*4,r()*6-2,r()*4],D:[r()-.5,r()-.5,r()-.5],rec:r()<.5,vx:r()*2-1,vz:0});if(k%50==0)b.ajusta(r()*2-1)}if(!isFinite(b.T+b.L+b.lim+b.stam+b.p[0]+b.p[1]+b.p[2]))nan++}ok('entrada absurda não quebra a conta',!nan);
 // freio pelo raio: com o carretel quase vazio o mesmo aperto segura mais
 const rv=L=>{const b=novo({pos:[0,-1,L]});b.step(H,{R:[0,1.5,0],D:[0,0,1],rec:false});return b.rv};const c=novo().car;ok('freio de carretel: vale 1 a 18 m e cresce com a linha fora',Math.abs(rv(18)-1)<.02&&rv(c*.9)>1.12&&rv(8)<=1.001,'18 m '+rv(18).toFixed(2)+', '+Math.round(c*.9)+' m '+rv(c*.9).toFixed(2));
 // ---------- Itens da loja: luvas e linha reserva ----------
 {// o mesmo puxão da vara com e sem luva: a força sobe 15% mais devagar
  const sobe=luva=>{const b=novo({vara:{k:31,luva},pos:[0,1.5,12]});b.freio=1e9;b.plano='entregue';b.stam=0;let z=0,t=[];for(let i=0;i<240;i++){b.p=[0,1.5,12];b.v=[0,0,0];b.sac=0;b.tp=9;z-=.4*H;b.step(H,{R:[0,1.5,z],D:[0,1,0],rec:false});t.push(b.T)}return(t[200]-t[80])/(120*H)},a=sobe(0),b=sobe(1);ok('luvas de couro: a tensão sobe 15% mais devagar',Math.abs(b/a-.85)<.02,a.toFixed(1)+' e '+b.toFixed(1)+' N por segundo ('+pc(b/a)+')');
  // a mesma briga pesada, com e sem o item. Atum com a linha uma classe abaixo da certa
  const br=o=>{const m={n:0,g:0,q:0,e:0};for(let i=0;i<60;i++){const r=mk(i*7919+11),kg=14+r()*30,x=EST.luta({sp:'thunnus-albacares',kg,jog:'mediano',cl:Math.max(0,PERFIL.classe('thunnus-albacares',kg)-1),rnd:r,...o});m.n++;if(x.fim=='pegou')m.g++;if(/estourou|puida|salto/.test(x.fim))m.q++;m.e+=x.m.emendas||0;if(x.ruim)m.ruim=1}return m},s=br({}),l=br({luva:1}),v=br({reserva:1});
  ok('luvas numa briga de atum: a linha não parte mais do que sem elas',l.q<=s.q&&l.g>=s.g-2&&!l.ruim,'parte '+s.q+' e '+l.q+' em '+s.n+', pega '+s.g+' e '+l.g);
  ok('linha reserva: emenda, a briga segue e parte dos peixes perdidos volta',v.e>0&&v.g>s.g&&!v.ruim,v.e+' emendas em '+v.n+', pega '+s.g+' sem e '+v.g+' com');
  {const g=cafe=>{const b=novo({cafe});b.freio=1e9;for(let i=0;i<240;i++){b.p=[0,-1,12];b.v=[0,0,0];b.sac=0;b.tp=9;b.L=b.d-(b.lo+b.hi)*.0282;b.step(H,{R:[0,1.5,0],D:[0,1,0],rec:false});if(i==119)b.stam=.9}return .9-b.stam},s=g(0),c=g(1);ok('café forte: no verde ele cansa 40% mais rápido',s>0&&Math.abs(c/s-1.4)<.1,pc(c/s))}
  const c=k=>{const b=novo();for(let i=0;i<60;i++)b.step(H,{R:[0,1.5,0],D:[0,.7,.7],rec:false});const L=b.L;b.fim=k;return[b.emenda(),b.fim,b.L-L,b.lim/b.lim0]},e=c('puida');ok('reserva: sobra linha frouxa e o nó tira 6%',e[0]&&e[1]===null&&e[2]>2.9&&Math.abs(e[3]-.94)<.01,e[2].toFixed(1)+' m e '+pc(e[3])+' da força');ok('cortada no dente ou na toca, a reserva não serve e não gasta',!c('cortou')[0]&&!c('raiz')[0]&&!c('rasgou')[0]&&!c('soltou')[0]);}
 // batida de cabeça: mão firme não abre o furo; vara andando abre, e o diário diz que foi isso
 {const g=mexe=>{const b=novo({sp:'corvina',kg:3,firme:.7,rnd:mk(5)});b.freio=1e9;for(let t=0;t<40&&!b.fim;t+=H){b.p=[0,-1,12];b.v=[0,0,0];b.sol=b.abre=b.desg=0;b.tp=9;b.plano='cabeca';b.stam=1;b.L=b.d-(b.lo+b.hi)*.0254;b.step(H,{R:[0,1.5,0],D:[0,1,0],el:.7+(mexe?.35*Math.sin(t*6):0),l:0,rec:false})}return b},p=g(0),m=g(1);
  ok('batida de cabeça: vara andando abre o furo, mão firme não, e a causa sai certa',m.rs>.1&&p.rs<m.rs*.1&&m.porque('rasgou')=='batida','em 40 s, parada '+p.rs.toFixed(3)+', andando '+m.rs.toFixed(2)+' do furo')}
 // o peixe que trava: a mesma mão, parada ou puxando, num peixe preso a 12 m e sempre travado ou solto na hora certa
 {const mola=b=>(b.L/b.EA+1/b.kr+.004)*b.luva;   // quanto linha e vara esticam por newton
  const meio=b=>{const t=(b.lo+b.hi)*.5,z=b.tr.z;return mola(b)*Math.max(t/(1+.4*z),t-.24*z*b.Fc)};   // esticada que põe a força no meio do verde, já com o peso de quem travou
  const r0=(o,f)=>{const b=new Briga({sabe:o.sabe,sp:'hypanus-americanus',kg:8,firme:.8,linha:{N:120,mm:.4,el:.1,abr:1,cl:2},vara:{k:62,cl:2},pos:[0,-3,12],R:[0,1.5,0],fundo:9,rnd:mk(5)});b.freio=1e9;let abre=0;for(let k=0;k<o.t*120&&!b.fim;k++){b.p=[0,-3,12];b.v=[0,0,0];b.sol=b.abre=b.desg=b.sac=b.cola=0;b.tp=9;b.plano='plana';b.stam=o.st||.8;b.L=b.d-meio(b);const a=b.tr.a,m=f(k*H,b);b.step(H,{R:[0,1.5,0],D:[0,1,0],el:.9,l:0,rec:false,...m});for(const e of b.ev)if(e=='abre')abre++;b.ev.length=0;if(o.ao)o.ao(b,a)}b.ab=abre;return b};
  const firme=r0({t:40},()=>({})),cego=r0({t:60},()=>({rec:true}));let v=0;const uma=r0({t:40},(t,b)=>{if(b.tr.a&&b.tr.s<H*2)v++;return{rec:v==1&&b.tr.a===1}});
  ok('trava: mão firme não abre o furo, um descuido custa pouco, insistir rasga e a causa sai certa',firme.tr.n==0&&!firme.fim&&uma.tr.n>0&&uma.tr.n<.06&&!uma.fim&&cego.fim=='rasgou'&&cego.causa=='travado'&&cego.ab>4,'uma vez: '+uma.tr.n.toFixed(3)+' do furo; sempre: rasga em '+cego.t.toFixed(0)+' s, com '+cego.ab+' avisos');
  const verde=r0({t:cego.t,sabe:0},()=>({rec:true}));ok('trava: quem nunca viu ouve a vara ranger igual, e o furo abre menos de metade',!verde.fim&&verde.tr.n<cego.tr.n*.5&&verde.ab>=cego.ab*.6,verde.ab+' avisos e '+verde.tr.n.toFixed(2)+' do furo, contra '+cego.ab+' e '+cego.tr.n.toFixed(2));
  // subir bem devagar, sem olhar, também é puxar; o tremor da mão (9 por segundo, meio grau) não é
  const sobe=r0({t:60},t=>({el:.25+t*.2%1})),treme=r0({t:60},t=>({el:.9+.009*Math.sin(t*56)}));ok('trava: vara subindo devagar conta como puxar, mão que treme não',sobe.tr.n>.1&&treme.tr.n<sobe.tr.n*.05,'devagar '+sobe.tr.n.toFixed(2)+' do furo'+(sobe.fim?' ('+sobe.fim+')':'')+', tremendo '+treme.tr.n.toFixed(4))
  // teclado: quem solta a tecla do lado ao sentir a trava (0,4 s depois) já está de mão parada, e a vara volta sozinha ao meio (teclas, em pesca.js)
  {let al=0,l=0,v=0;const b=r0({t:60},(t,b)=>{v=b.tr.a?v+H:0;al=Math.min(1,v>.4?al*(1-H*3):al+H*4.5);l+=(al-l)*(1-Math.exp(-H*13));return{l:l*.95}});ok('trava: soltar a tecla do lado não conta como puxar',b.tr.n<.05,b.tr.n.toFixed(3)+' do furo')}
  // quanto cansa por segundo no verde, com a mão firme, travado e em pé, na cadeira, e solto. A parte do peixe é a mesma
  const cansa=(z,apoia)=>{const b=r0({t:.5},(t,b)=>{b.tr.a=z;b.tr.t=9;b.tr.z=z;b.apoio=0;return{apoia}});b.tr.a=z;b.tr.z=z;b.tr.t=9;b.apoio=0;b.p=[0,-3,12];b.v=[0,0,0];b.stam=.8;b.L=b.d-meio(b);const a=b.stam;b.step(H,{R:[0,1.5,0],D:[0,1,0],el:.9,l:0,rec:false,apoia});return a-b.stam},c0=cansa(0),c1=cansa(1),c2=cansa(1,1.6);
  ok('trava: mão firme cansa 20% a mais em pé e 32% na cadeira (apoia 1,6)',Math.abs(c1/c0-1.2)<.03&&Math.abs(c2/c1-1.32/1.2)<.01,'x'+(c1/c0).toFixed(2)+' e x'+(c2/c0).toFixed(2));
  const p1=r0({t:10},(t,b)=>{b.tr.a=1;b.tr.t=9;return{}}),p0=r0({t:10},(t,b)=>{b.tr.a=0;b.tr.t=9;return{}});ok('trava: esperar com a vara parada não conta como vara mole',p1.apoio==0&&p0.apoio>.4,'apoio '+p1.apoio.toFixed(2)+', e solto '+p0.apoio.toFixed(2));
  const cola=tr=>{const b=new Briga({sp:'hypanus-americanus',kg:8,linha:{N:120,mm:.4,el:.1,abr:1,cl:2},vara:{k:62,cl:2},pos:[0,-8.9,8],R:[0,1.5,0],fundo:9,rnd:mk(7)});b.freio=1e9;b.cola=H;b.plano='gruda';for(let k=0;k<360;k++){b.tr.a=tr;b.tr.t=9;b.ras=b.desg=b.abre=0;b.L=b.d-b.Fc*1.6*mola(b);b.step(H,{R:[0,1.5,0],D:[0,1,0],el:1.1,l:0,rec:false});if(b.ev.includes('descolou'))return k*H}return 9};ok('trava: puxão no peixe colado e travado não o descola; solto, descola',cola(1)==9&&cola(0)<2,'solto em '+cola(0).toFixed(1)+' s');
  const miudo=new Briga({sp:'hypanus-americanus',kg:.6,linha:{N:60,mm:.35,el:.1,abr:1},vara:{k:31},pos:[0,-3,12],R:[0,1.5,0],fundo:9,rnd:mk(1)});ok('trava: só nos dois estilos que pesam, e nunca em peixe de menos de 700 g',!miudo.tra&&Object.keys(PERFIL.JEITO).filter(e=>PERFIL.JEITO[e].trava).join()=='colado,peso_morto')}
 // linha torcida pela manivela: a mão sente (.22) bem antes de haver perigo, e largar desfaz
 {const b=novo({kg:30,linha:{N:60,mm:.35,el:.1,abr:1}});b.freio=1e9;const s=rec=>{b.p=[0,-1,12];b.v=[0,0,0];b.sac=0;b.tp=9;b.ras=b.sol=b.abre=0;b.L=b.d-1.05;b.step(H,{R:[0,1.5,0],D:[0,1,0],rec})};let t=0,av=0,pe=0;for(;t<60&&!pe;t+=H){s(true);if(!av&&b.coca>.22)av=t;if(b.coca>.5)pe=t}const d0=b.desg,c0=b.coca;let v=0;while(b.coca>.22&&v<20){s(false);v+=H}
  ok('manivela forçada: avisa bem antes de comer a linha, e largar desfaz',av>0&&pe-av>1.5&&v<4&&b.desg==d0,'áspera em '+av.toFixed(1)+' s, começa a comer em '+pe.toFixed(1)+' s, lisa de novo '+v.toFixed(1)+' s depois de largar (de '+c0.toFixed(2)+')')}
 // peixe que nada para o barco: parado, a força some; recolhendo, o peso volta
 {let n=0,calou=0,achou=0,seg=[];for(let i=0;i<30;i++){const b=novo({sp:'robalo',kg:4,pos:[0,-1.5,16],rnd:mk(i+3)}),m={R:[0,1.5,0],D:[0,.5,.86],el:.5,l:0};b.freio=18;for(let k=0;k<240&&!b.fim;k++)b.step(H,{...m,rec:false});if(b.fim)continue;n++;b.vai('vem');let t0=0;for(let k=0;k<360&&t0<.8;k++){b.step(H,{...m,rec:false});if(b.T<b.az)t0+=H}if(t0>.7)calou++;b.ev.length=0;for(let k=0;k<1200&&!b.fim;k++){b.step(H,{...m,rec:true});if(b.ev.includes('firmou')){achou++;seg.push(k*H);break}}}
  ok('nada para o barco: a linha cala e quem recolhe acha o peso',calou/n>=.8&&achou/calou>=.8,'calou '+calou+' de '+n+', achou '+achou+', em '+(seg.sort((a,b)=>a-b)[seg.length>>1]||0).toFixed(1)+' s')}
 // mergulho por baixo do casco: passa de um lado para o outro. E ninguém fica muito tempo fazendo sempre a mesma coisa
 {let n=0,passou=0,calmo=0,viu=0;const seg=[];for(const[sp,kg]of[['robalo',8],['corvina',3]])for(let i=0;i<30;i++){const x=luta({sp,kg,jog:'bom',rnd:mk(i*31),grava:1});seg.push(x.reto);let c=null;for(const g of x.G){if(g.ev=='calmo')calmo++;if(g.ev=='viu')viu++;if(g.ev=='casco'){n++;c=9}if(c!==null&&g.dh!==undefined){c=Math.min(c,g.dh);if(g.pl!='casco'){if(c<1)passou++;c=null}}}}
  ok('mergulho sob o casco cruza por baixo',n>=5&&passou/n>=.5,passou+' de '+n);ok('chegada calma acontece, e nem sempre',calmo>=8&&viu>calmo*.3,calmo+' calmas e '+viu+' sustos');seg.sort((a,b)=>a-b);ok('tempo com a mesma mão, sem decisão nova: 9 em 10 brigas abaixo de 8 s',seg[Math.floor(seg.length*.9)]<8,'mediana '+seg[seg.length>>1].toFixed(1)+' s, 90% '+seg[Math.floor(seg.length*.9)].toFixed(1)+' s')}}

// ---------- Jogadores ----------
const casos=[];for(const sp in PEIXE)for(const cl of[2,1,0])casos.push([sp,cl]);const R={};let viv=0;
const vai=()=>{if(!casos.length){if(!viv)fecha();return}const[sp,cl]=casos.sort((a,b)=>b[1]-a[1]).shift();viv++;cp.execFile(process.execPath,[__filename,'caso',sp,cl,N],{maxBuffer:1e7},(e,o)=>{viv--;if(e){console.log(e.message);process.exit(1)}R[sp+cl]=JSON.parse(o);vai()})};
for(let i=0;i<Math.min(4,require('os').cpus().length);i++)vai();
function fecha(){for(const sp in PEIXE)for(const cl of[0,1,2])for(const j in JOG){if(JOG[j].atalho)continue;const o=R[sp+cl][j];if(o.ruim)ok('número quebrado em '+sp+' '+j,false);
  console.log((sp+' '+CL[cl]).padEnd(18),j.padEnd(15),'pega '+pc(o.p).padStart(4),' verde '+pc(o.v).padStart(4),' ganha em '+(o.p?o.q.map(x=>x.toFixed(0)).join('/')+' s':'-').padEnd(14),Object.entries(o.mot).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+pc(n)).join(', '))}
 const S=Object.keys(PEIXE),p=(s,c,j)=>R[s+c][j].p,med=(c,j)=>S.reduce((a,s)=>a+p(s,c,j),0)/3;
 for(const s of S){ok(s+': só segura (até 10% dos médios, nenhum troféu)',p(s,1,'só segura')<=.1&&p(s,2,'só segura')==0,pc(p(s,1,'só segura'))+' e '+pc(p(s,2,'só segura')));ok(s+': segura e solta (até 35% e 5%)',p(s,1,'segura e solta')<=.35&&p(s,2,'segura e solta')<=.05,pc(p(s,1,'segura e solta'))+' e '+pc(p(s,2,'segura e solta')));
  ok(s+' médio: até 27% do tempo no verde sem mexer no freio',R[s+1]['sem freio'].v<=.27&&R[s+1]['só segura'].v<=.25,pc(R[s+1]['sem freio'].v)+', e só segurando '+pc(R[s+1]['só segura'].v));
  ok(s+': mediano perto de 65% e 25%',Math.abs(p(s,1,'mediano')-.65)<=.12&&Math.abs(p(s,2,'mediano')-.25)<=.14,pc(p(s,1,'mediano'))+' e '+pc(p(s,2,'mediano')));ok(s+': bom perto de 90% e 65%',Math.abs(p(s,1,'bom')-.9)<=.1&&Math.abs(p(s,2,'bom')-.65)<=.16,pc(p(s,1,'bom'))+' e '+pc(p(s,2,'bom')));
  const pior=(c,k)=>ATALHO.filter(a=>k.test(a)).reduce((a,j)=>p(s,c,j)>a[0]?[p(s,c,j),j]:a,[0,'nenhum']),seg=pior(1,/segura/),out=pior(1,/./),tro=pior(2,/./);ok(s+': freio posto uma vez e vara parada também não ganha',seg[0]<=.1&&out[0]<=.35&&tro[0]<=.05,'segurando '+pc(seg[0])+', o melhor atalho '+pc(out[0])+' ('+out[1]+'), troféu '+pc(tro[0]));
  const q=c=>R[s+c].bom.q[1];ok(s+': duração (médio 40 a 90 s, troféu 2 a 6 min)',q(1)>=40&&q(1)<=90&&q(2)>=120&&q(2)<=360,'pequeno '+q(0).toFixed(0)+' s, médio '+q(1).toFixed(0)+' s, troféu '+(q(2)/60).toFixed(1)+' min')}
 ok('média das três: mediano',Math.abs(med(1,'mediano')-.65)<=.08&&Math.abs(med(2,'mediano')-.25)<=.08,pc(med(1,'mediano'))+' e '+pc(med(2,'mediano')));ok('média das três: bom',Math.abs(med(1,'bom')-.9)<=.1&&Math.abs(med(2,'bom')-.65)<=.1,pc(med(1,'bom'))+' e '+pc(med(2,'bom')));
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(R));console.log(ruim?ruim+' com erro':'tudo certo');process.exitCode=ruim?1:0}
