// Os treze estilos de briga (perfis.js). Quem chama é testes/briga.js:
//   node testes/briga.js --estilos [capturas por estilo, 100] [parte/partes]   tabela, atalhos, equipamento e o quanto um estilo se distingue do outro. Sem parte, roda tudo em 2 processos
//   node testes/briga.js --varre [brigas por espécie, 3] [parte/partes]        todas as espécies que mordem anzol: sem NaN, sem briga sem fim, captura por raridade
// O jogador é o mesmo de testes/briga.js: só enxerga a tela, com atraso. Aqui ele também lê os sinais de cada estilo: peixe parado com a vara dobrada, limite da linha caindo, puxão leve.
module.exports=({Briga,BRIGA,PERFIL,ESPECIES,ESTILOS,ENVS,FISH,SP,BITOLAS,ACOES,MATERIA,mk,gira,clamp})=>{
 const H=1/120;
 // le: chance de entender o que o peixe está fazendo e reagir do jeito certo. O resto é como em JOG
 const JOG={mediano:{fis:[.55,.2],alvo:.5,ver:.36,freio:2.4,passo:.09,mira:.18,lado:.68,salto:.62,corre:.78,rede:.6,dose:.52,le:.6},bom:{fis:[.5,.16],alvo:.66,ver:.24,freio:.8,passo:.16,mira:.07,lado:.93,salto:.92,corre:.97,rede:.85,dose:.95,le:.92},
  // quem nunca pescou: demora a ver, erra o lado, quase não mexe no freio, mal lê os sinais. Só entra no nível Tranquilo
  iniciante:{fis:[.42,.3],alvo:.45,ver:.5,freio:5,passo:.07,mira:.3,lado:.5,salto:.3,corre:.45,rede:.4,dose:.25,le:.25}};
 for(const f of[.32,.4,.48,.57])for(const t of['segura','balanca','solta','pulsa'])JOG[t+' '+f]={tipo:t,fixo:f,fis:[.6,.2],ver:.3,rede:.7};
 // bombear sempre igual, sem olhar nada: sobe a vara em 58% do tempo e recolhe na descida (ou sem parar). Dezesseis jeitos: ritmo, freio e tamanho do movimento
 const RITMO=[];{const poe=(k,o)=>{JOG[k]={tipo:'bombeia',b0:.25,A:1,fis:[.6,.2],ver:.3,rede:.7,...o};RITMO.push(k)};for(const f of[.4,.55]){for(const P of[1.6,2.4,3.4])for(const s of[0,1])poe('bombeia '+P+' s, freio '+f+(s?', recolhe sempre':''),{P,sempre:s,freio1:f});for(const P of[3,5])poe('bombeia pouco '+P+' s, freio '+f,{P,freio1:f,b0:.6,A:.4})}}
 // os que escapavam: bombeada bem lenta, que quase parece mão firme, e ritmo que muda a cada bombeada, sorteado. Só rodam nos estilos que travam
 const LENTO=[];{const poe=(k,o)=>{JOG[k]={tipo:'bombeia',b0:.25,A:1,fis:[.6,.2],ver:.3,rede:.7,...o};LENTO.push(k)};for(const f of[.35,.5])for(const P of[6.5,8.5,10.5,12])for(const u of[.45,.58])poe('bombeia '+P+' s, freio '+f+', sobe '+u*100+'%',{P,u,freio1:f});for(const[a,b]of[[1.5,5],[2,16],[6,14]])poe('bombeia sorteado de '+a+' a '+b+' s, freio 0.4',{Pf:[a,b],freio1:.4})}
 // equipamento certo: a menor classe que dá conta do peixe e, para quem tem dente, líder de aço
 const certo=(id,kg)=>({cl:PERFIL.classe(id,kg),aco:PERFIL(id).dente?1:0});
 function luta({sp,kg,jog,rnd:r,cl,aco,luva,reserva=0,bit=1,acao=1,mat=0,nivel=1,ja=1,max=720}){const J=JOG[jog],P=PERFIL(sp),E=ENVS[SP[sp].e],fundo=E.pf||{mangue:6,lago:9,rio:10}[E.id]||9,q0=certo(sp,kg);cl??=q0.cl;aco??=q0.aco;
  const dist=11+r()*9,az=(r()-.5)*.8,prof=clamp((P.casa??.7)*fundo,.6,fundo-.3),pos=[Math.sin(az)*dist,-prof,Math.cos(az)*dist],ra=az+(r()<.5?-1:1)*(.35+r()*.5),coisas=(P.ini||[]).includes('raiz')?[{x:Math.sin(ra)*(dist+5+r()*3),z:Math.cos(ra)*(dist+5+r()*3),r:1.8}]:[];
  let el=.7,l=0,yaw=az,elA=J.fixo||J.freio1?1.2:.7,lA=0,rec=false,B=null;const mao=()=>{const a=yaw-.15+l,c=Math.cos(el),D=[Math.sin(a)*c,Math.sin(el),Math.cos(a)*c],e=.6+BRIGA.braco(el),Q=[.25*Math.cos(yaw)+e*Math.sin(yaw),1.35+Math.sin(B?B.t*2.6:0)*.05,e*Math.cos(yaw)-.25*Math.sin(yaw)];return{D,R:[Q[0]+D[0]*1.95,Q[1]+D[1]*1.95,Q[2]+D[2]*1.95]}};
  B=new Briga({sp,kg,firme:J.fis[0]+(1-J.fis[0])*r(),rasgo:J.fis[1]*r(),linha:{...PERFIL.linha(BITOLAS[bit],MATERIA[mat],cl,bit),aco},vara:{...PERFIL.vara(ACOES[acao],cl),luva},nivel,sabe:ja,pos,R:mao().R,fundo,real:E.pf?ESPECIES.real(E,fundo):fundo,coisas,rnd:r});if(J.fixo||J.freio1)B.freio=B.lim0*(J.fixo||J.freio1);
  const man=B.man/B.lim0,hist=[];let n=0,fase='sobe',tF=0,tFr=r(),erro=1+(r()*2-1)*(J.mira||0)*1.6,ladoOk=r()<J.lado,ladoAnt=0,arc=0,vejo=0,corr=false,sab=r()<J.corre,tRede=0,lt=0,par=0,faz=null,tz=0,asp=0,ta=0,tS=-9,quieto=0,serie=0,tra=0,sabe=0,tT=0,bt=0,bP=0,bu=.58,limA=1;
  // medidas: o que dá para sentir na mão e ver na água
  const m={out:0,corrida:0,mc:0,salto:0,chao:0,parado:0,giro:0,cruza:0,vel:0,s1:0,s2:0,n:0,limMin:1,volta:0,rec:0,mudo:0,preso:0,frouxa:0,y:0,calmo:0,hp:0,desce:0,h4:0,tr:0,zi:0,Ts:[]};let sg=1,sl=0,Tm=0,Tq=0,yq=pos[1],lado=0,bAnt=B.b,lp=1;
  while(!B.fim&&B.t<max){n++;
   if(n%4==0){const N=B.lim0,o={T:B.T/N,lim:B.lim/N,lo:B.lo/N,hi:B.hi/N,fr:B.freio*B.rv/N,sai:B.sai,lat:B.v[0]*Math.cos(B.b)-B.v[2]*Math.sin(B.b),ar:B.ar>0||B.v[1]>1.1&&B.p[1]>-1.3,dh:B.dh,fu:-B.p[1],fora:B.fora,pega:B.fora>.55&&Math.cos(B.gir)>-.05,calmo:B.stam<B.mole+.01,v:Math.hypot(...B.v),raspa:B.raspa==1,asp:B.coca||0,soco:B.t-tS,tra};hist.push(o);if(hist.length>60)hist.shift();const v=hist[Math.max(0,hist.length-1-Math.round(J.ver*30))],dt=4*H;
    if(J.tipo=='segura')rec=true;else if(J.tipo=='pulsa')rec=B.t%1<.5;else if(J.tipo=='bombeia'){if(J.Pf&&B.t>=bt+bP){bt=B.t;bP=J.Pf[0]+(J.Pf[1]-J.Pf[0])*r();bu=.35+.45*r()}const c=J.Pf?(B.t-bt)/bP:B.t%J.P/J.P,u=J.Pf?bu:J.u||.58;elA=J.b0+J.A*(c<u?c/u:(1-c)/(1-u));rec=!!J.sempre||c>=u}else if(J.tipo=='balanca'){rec=true;elA=.75+.5*Math.sin(B.t*2.1)}else if(J.tipo=='solta')rec=!(v.sai>.25||v.lat*v.lat>1.4||v.T>v.fr*.98);
    else{if(v.ar&&!vejo){vejo=1;arc=r()<J.salto?1.1:0}if(!v.ar){vejo=0;if(r()<J.dose)arc=0}arc-=dt;const corre=v.sai>.3;if(corre&&!corr)sab=r()<J.corre;corr=corre;
     const s=Math.abs(v.lat)>.35?Math.sign(v.lat):0;if(s&&s!=ladoAnt){ladoAnt=s;ladoOk=r()<J.lado}lt=s?(-s*(ladoOk?1:-1)*.95):lt*(1-dt*.6);lA=lt;const leve=v.hi<man*.75||v.calmo&&v.T<man*.7;
     tFr-=dt;if(tFr<=0){tFr=J.freio*(.6+.8*r());erro+=((1+(r()*2-1)*J.mira)-erro)*.5;const q=Math.min((v.lo+(v.hi-v.lo)*.74)/1.3,v.lim*.62)*erro,df=q-v.fr;if(Math.abs(df)>Math.min(.025,q*.2))B.ajusta(clamp(df,-J.passo,J.passo))}
     // peixe parado com a linha esticada: ou está na toca (a linha raspa) ou grudou no fundo
     par=v.v<.07&&v.T>.02?par+dt:0;tz-=dt;if(par>.9&&!faz&&tz<0){tz=3;if(r()<J.le)faz={k:v.raspa?(r()<.6?'folga':'lado'):(r()<.65?'firme':'folga'),t:0,s:r()<.5?-1:1}}
     // o vermelho desceu: a linha está torcida. Alivia até ele subir
     if(!faz&&P.gira&&v.lim<.8&&tz<0){tz=1.5;if(r()<J.le)faz={k:'alivia',t:0}}
     if(faz&&(faz.t+=dt)>(faz.k=='alivia'?3.2:5)||faz&&faz.k!='alivia'&&faz.t>.6&&v.v>.25)faz=null;
     // a manivela ficou áspera: a linha está torcendo. Larga a manivela um instante e deixa a vara segurar
     ta-=dt;asp-=dt;if(v.asp>.3&&ta<0){ta=2.2;if(r()<J.le)asp=1.8}
     if(arc>0){elA=.08;rec=false}
     else if(faz){if(faz.k=='folga'){elA=.05;rec=false}else if(faz.k=='lado'){lA=faz.s;elA=.55;rec=v.T<v.lo}else if(faz.k=='firme'){rec=faz.t<1;elA=faz.t<1?.3:1.35}else{elA=clamp(elA+clamp((v.lo*.6-v.T)/.06,-1,1)*dt*1.4,.1,1.2);rec=v.T<v.lo*.3}}
     else if(corre){elA=.8;rec=!sab;fase='sobe'}
     // peixe leve: a manivela traz sozinha. Vara no meio e recolher enquanto não passa do verde
     else if(leve){elA=v.dh<4?1.1:.85;rec=v.T<(v.calmo?man*.85:v.hi*.9)||v.T<.03}
     else{const alvo=v.lo+(v.hi-v.lo)*J.alvo;tF+=dt;
      if(fase=='sobe'){const e=clamp((alvo-v.T)/.12,-1,1),vel=J.dose*e*1.5+(1-J.dose)*.75;elA=clamp(elA+vel*dt,.15,1.35);rec=v.T<Math.min(.1,v.lo*.6)||alvo<.2&&v.T<alvo;if((elA>1.25||tF>3.2)&&(v.T>.07||r()>J.dose)){fase='desce';tF=0}}
      else{elA-=dt*(1.9-.7*J.dose)*(v.T<.12?1-J.dose*.95:v.T<.2?1-J.dose*.5:1);rec=true;if(elA<.25){elA=.25;fase='sobe';tF=0}}
      if(v.dh<3.6&&v.calmo&&v.fu<1.6){elA=1.1;rec=v.dh>2.6||v.T<.05||v.fu>1.2}}
     if(asp>0)rec=false
     // batida de cabeça: quem entendeu para a vara e a manivela até ela acabar
     if(v.soco<.42){if(!serie){serie=1;quieto=r()<J.le}if(quieto&&arc<=0){elA=el;lA=l;rec=v.T<v.lo*.6}}else serie=0
     // ele travou e pesa: quem percebeu (olha de novo a cada 1,2 s) para a mão e a manivela até ele largar
     if(v.tra){tT-=dt;if(!sabe&&tT<=0){tT=1.2;sabe=r()<J.le}if(sabe&&arc<=0){elA=el;lA=l;rec=v.T<v.lo*.5}}else sabe=tT=0}
    tRede-=dt;if(tRede<=0&&v.dh<3.2&&v.fora>.5){if(r()<J.rede?v.pega:r()<.3){tRede=1.2;B.passagua()}else tRede=.12}
    // medidas
    m.n++;m.vel+=o.v;m.y+=-B.p[1]/fundo;if(-B.p[1]>fundo-.6)m.chao++;if(o.v<.07&&o.T>.01)m.parado++;if(o.sai>.12){m.mc+=o.sai*dt;m.out+=o.sai*dt}else if((m.gap=(m.gap||0)+dt)>.5||o.sai<.02&&m.gap>.3){m.corrida=Math.max(m.corrida,m.mc);m.mc=0;m.gap=0}
    m.giro+=Math.abs(gira(Math.atan2(B.p[0],B.p[2])-bAnt));bAnt=Math.atan2(B.p[0],B.p[2]);Tm+=(o.T-Tm)*dt*1.5;const c=o.T>Tm*1.06?1:o.T<Tm*.94?-1:lado;if(c!=lado){m.cruza++;lado=c}m.s1+=o.T;m.s2+=o.T*o.T;if(o.T<.01)m.frouxa++;if(o.v<.4)m.calmo++;{const x=o.T-Tq;Tq+=x*dt*9;const y=o.T-Tq,k=.05*Math.max(.02,Tm);m.hp+=y*y;m.h4+=y**4;if(y*sg<-k){sg=-sg;m.tr++}if(Math.abs(o.lat)>.25&&o.lat*sl<=0){if(sl)m.zi++;sl=o.lat}m.Ts.push(o.T);if(Math.abs(B.p[1]-yq)>1.2)m.desce++;yq+=(B.p[1]-yq)*dt*1.2}m.limMin=Math.min(m.limMin,o.lim);if(o.lim>lp)m.volta+=o.lim-lp;lp=o.lim}
   const q=1-Math.exp(-H*11);el+=(elA-el)*q;l+=(lA-l)*q;yaw+=gira(B.b-yaw)*(1-Math.exp(-H*1.6));B.step(H,{...mao(),el,l,rec});if(B.fim&&reserva&&B.emenda()){reserva--;m.emendas=(m.emendas||0)+1}for(const e of B.ev)if(e=='salto')m.salto++;else if(e=='soco')tS=B.t;else if(e=='travou')tra=1;else if(/largou|descolou|tocou/.test(e))tra=0;B.ev.length=0;m.mx=Math.max(m.mx||0,B.T);m.preso=Math.max(m.preso,B.preso);if(rec&&B.L>1){m.rec+=H;if(B.ent<.03&&B.T<Math.min(6,B.Fc*.3))m.mudo+=H}}
  m.corrida=Math.max(m.corrida,m.mc);return{fim:B.fim||'tempo',t:B.t,B,m,N:B.lim0,ruim:!isFinite(B.t+B.T+B.L+B.p[0]+B.p[1]+B.p[2]+B.lim+B.stam)}}

 // ---------- Partes (processo filho) ----------
 const pega=FISH.filter(s=>PERFIL(s.id)&&(s.modo=='pesca'||s.modo=='solta')&&PERFIL(s.id).auto),kgq=(s,q)=>s.cm?ESPECIES.peso(s,q):s.kg[0]+(s.kg[1]-s.kg[0])*q;
 const nomes=Object.keys(PERFIL.JEITO),sorte=(L,r,min=0)=>{for(let k=0;k<400;k++){const s=L[Math.floor(r()*L.length)],kg=kgq(s,ESPECIES.sorteia(r));if(kg>=min)return[s,kg]}return null};
 // as 14 primeiras são as antigas. ritmo: quantas vezes por segundo a ponta treme. seco: batida solta ou balanço contínuo. cedo: o começo contra o resto. zigue: quantas vezes a linha muda de lado na água
 const MED=['corrida','saltos','chao','parado','giro','cruza','vel','var','limite','fundura','frouxa','calmo','tranco','mergulho','ritmo','seco','cedo','zigue'],V0=14;
 const sinais=o=>{const m=o.m,min=o.t/60,md=m.s1/m.n;return[Math.log(1+m.corrida),Math.log(1+m.salto/min),m.chao/m.n,Math.log(.02+m.parado/m.n),Math.log(1+m.giro/min),Math.log(1+m.cruza/min),Math.log(.05+m.vel/m.n),Math.sqrt(Math.max(0,m.s2/m.n-md*md))/md,m.volta,m.y/m.n,m.frouxa/m.n,m.calmo/m.n,Math.log(.01+Math.sqrt(m.hp/m.n)/md),m.desce/m.n,Math.log(.3+m.tr/2/o.t),Math.log(m.h4*m.n/(m.hp*m.hp+1e-12)+.5),cedo(m.Ts),Math.log(.05+m.zi/o.t)]};
 const cedo=T=>{const k=Math.max(1,Math.min(300,T.length*.35|0)),s=(a,b)=>{let q=0;for(let i=a;i<b;i++)q+=T[i];return q/Math.max(1,b-a)};return Math.log((s(0,k)+.01)/(s(k,T.length)+.01))};
 function estilo(e,n){const L=pega.filter(s=>PERFIL.estilo(s.id)==e),k0=nomes.indexOf(e)*1009,o={e,especies:L.length,b:[],at:{},ruim:0,rec:0,mudo:0,preso:0},soma=x=>{o.rec+=x.m.rec;o.mudo+=x.m.mudo;o.preso=Math.max(o.preso,x.m.preso)};
  for(let i=0;i<n;i++){const r=mk(i*7919+k0),[s,kg]=sorte(L,r),x=luta({sp:s.id,kg,jog:'mediano',rnd:r});if(x.ruim)o.ruim++;soma(x);o.b.push({id:s.id,kg:+kg.toPrecision(3),fim:x.fim,t:+x.t.toFixed(1),pico:+x.m.mx.toFixed(1),pl:+(x.m.mx/x.N).toFixed(2),out:+x.m.out.toFixed(1),corrida:+x.m.corrida.toFixed(1),salto:x.m.salto,chao:+(x.m.chao/x.m.n*x.t).toFixed(1),x:sinais(x).map(v=>+v.toFixed(3))})}
  // atalhos: freio posto uma vez, vara parada (ou balançando sem olhar), peixe de 1 kg para cima
  for(const j in JOG)if(JOG[j].fixo){let g=0,k=0;for(let i=0;i<Math.ceil(n/(j.startsWith("balanca")?2:5));i++){const r=mk(i*7919+k0+77),q=sorte(L,r,1);if(!q)break;k++;const x=luta({sp:q[0].id,kg:q[1],jog:j,rnd:r,max:400});soma(x);if(x.fim=='pegou')g++}if(k)o.at[j]=[g,k]}
  // ritmo fixo de olhos fechados. Nos que travam é meta, com amostra grande, e entram também os lentos e os sorteados; nos outros o número só aparece
  {const tra=PERFIL.JEITO[e].trava;o.rit={};for(const j of tra?[...RITMO,...LENTO]:RITMO){let g=0,k=0;for(let i=0;i<Math.ceil(n/(tra?1.5:12));i++){const r=mk(i*7919+k0+77),q=sorte(L,r,1);if(!q)break;k++;if(luta({sp:q[0].id,kg:q[1],jog:j,rnd:r,max:600}).fim=='pegou')g++}if(k)o.rit[j]=g/k}
   if(tra){o.ponta=ponta(L,Math.ceil(n/2));o.olha=[['mediano',1,77],['iniciante',0,303],['iniciante',1,303,0]].map(([jog,nivel,s,ja])=>{let g=0;for(let i=0;i<n;i++){const r=mk(i*7919+k0+s),q=sorte(L,r,1);if(luta({sp:q[0].id,kg:q[1],jog,rnd:r,nivel,ja,max:600}).fim=='pegou')g++}return g/n})}}
  // quem nunca pescou, no nível Tranquilo, com o peixe que aparecer
  {let g=0,k=0;for(let i=0;i<Math.ceil(n/2);i++){const r=mk(i*7919+k0+303),q=sorte(L,r);k++;if(luta({sp:q[0].id,kg:q[1],jog:'iniciante',nivel:0,rnd:r,max:600}).fim=='pegou')g++}o.ini=[g,k]}
  // o bom jogador com o equipamento do começo e com o certo, em peixe que pede linha de mar aberto; e quem tem dente, sem o aço
  const G=L.filter(s=>s.cm&&s.kgs[1]>60),pesado=(r,min)=>{const s=G[Math.floor(r()*G.length)];return[s,min+(s.kgs[1]-min)*.6*r()*r()]};   // peixe de mar aberto é raro no sorteio: aqui ele vem sempre
  const mede=(min,op)=>{let g=0,k=0;for(let i=0;i<Math.ceil(n/6);i++){const r=mk(i*7919+k0+501),q=min<60?sorte(L,r,min):pesado(r,min);if(!q)continue;k++;if(luta({sp:q[0].id,kg:q[1],jog:'bom',rnd:r,max:720,...op}).fim=='pegou')g++}return[g,k]};
  if(L.some(s=>s.cm&&s.kgs[1]>60)){o.comeco=mede(60,{cl:0});o.certo=mede(60,{})}if(PERFIL.JEITO[e].dente){o.semAco=mede(1,{aco:0});o.comAco=mede(1,{aco:1})}return o}
 // a trava se vê? Mão parada com a vara no alto: quanto a ponta desce no segundo seguinte a ele travar, contra momentos quaisquer sem trava. junto: chance de uma travada descer mais que um momento qualquer
 function ponta(L,n){const on=[],off=[];for(let i=0;i<n;i++){const r=mk(i*7919+5),[s,kg]=sorte(L,r,1.5),cl=PERFIL.classe(s.id,kg),f=9,el=.9,D=[0,Math.sin(el),Math.cos(el)],b=new Briga({sp:s.id,kg,firme:1,rasgo:0,linha:PERFIL.linha(BITOLAS[1],MATERIA[0],cl,1),vara:PERFIL.vara(ACOES[1],cl),nivel:1,pos:[0,.3-f*PERFIL(s.id).casa,13],R:[0,2.88,1.81],fundo:f,real:f,rnd:r}),S=[],E=[];b.freio=b.lim0*.5;
   for(let k=0;k<4800&&!b.fim;k++){b.ras=b.sol=b.desg=b.abre=0;b.stam=Math.max(b.stam,.5);if(b.L>24)b.L-=.004;b.step(H,{R:[0,2.88,1.81],D,el,l:0,rec:false});S.push(b.T*Math.sin(b.ang)/b.kr);for(const e of b.ev)if(/travou|largou|descolou/.test(e))E.push([k,e]);b.ev.length=0}
   const me=(a,z)=>{let q=0;for(let k=a;k<z;k++)q+=S[k];return q/(z-a)},desce=k=>me(k+60,k+180)-me(k-96,k);for(const[k,e]of E)if(e=='travou'&&k>120&&k+180<S.length)on.push(desce(k));
   for(let k=240;k+200<S.length;k+=37)if(!E.some(([q])=>k-96<q&&q<k+180)&&(E.filter(([q])=>q<k).pop()||[])[1]!='travou')off.push(desce(k))}
  let j=0;for(const a of on)for(const b of off)j+=a>b?1:0;on.sort((a,b)=>a-b);off.sort((a,b)=>a-b);return{n:on.length,on:on[on.length>>1]*100,off:off[off.length>>1]*100,junto:j/on.length/off.length}}
 function varre(n,p,q){const o=[];pega.forEach((s,i)=>{if(i%q!=p)return;for(let k=0;k<n;k++){const r=mk(i*31+k*7919),kg=kgq(s,ESPECIES.sorteia(r)),x=luta({sp:s.id,kg,jog:k%2?'bom':'mediano',rnd:r});o.push([s.id,s.r,+kg.toPrecision(3),x.fim,+x.t.toFixed(1),+x.ruim])}});return o}

 // ---------- O processo de cima ----------
 function roda(arq){const cp=require('child_process'),[,,modo,a3,a4]=process.argv,fora=o=>process.stdout.write(JSON.stringify(o));if(modo=='--estilo')return fora(estilo(a3,+a4));if(modo=='--varrida'){const[p,q]=a4.split('/').map(Number);return fora(varre(+a3,p,q))}
  const n=+a3||(modo=='--varre'?3:100),pt=(a4||'1/1').split('/').map(Number),pc=x=>Math.round(x*100)+'%';let ruim=0,viv=0;const ok=(t,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+t,x);if(!c)ruim++};
  const fila=modo=='--varre'?[...Array(8).keys()].map(i=>['--varrida',n,i+'/8']):nomes.map(e=>['--estilo',e,n]),meu=fila.filter((x,i)=>i%pt[1]==pt[0]-1),R=[];
  const vai=()=>{const f=meu.shift();if(!f)return viv||(modo=='--varre'?fimV():fimE());viv++;cp.execFile(process.execPath,[arq,...f.map(String)],{maxBuffer:3e7},(e,o)=>{viv--;if(e){console.log(e.message);process.exit(1)}R.push(JSON.parse(o));vai()})};vai();if(pt[1]==1)vai();
  const med=(L,f)=>L.length?L.map(f).sort((a,b)=>a-b)[L.length>>1]:0,mot=L=>{const m={};for(const x of L)if(x.fim!='pegou')m[x.fim]=(m[x.fim]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+pc(v/L.length)).join(', ')};
  function fimE(){R.sort((a,b)=>nomes.indexOf(a.e)-nomes.indexOf(b.e));
   console.log('estilo       esp  pega   tempo (10/50/90%)  pico N  da linha  linha tomada  maior corrida  saltos  no fundo   perdas');
   for(const o of R){const g=o.b.filter(x=>x.fim=='pegou'),q=g.map(x=>x.t).sort((a,b)=>a-b),z=k=>(q[Math.floor(q.length*k)]||0).toFixed(0);
    console.log(o.e.padEnd(12),String(o.especies).padStart(3),pc(g.length/o.b.length).padStart(5),(z(.1)+'/'+z(.5)+'/'+z(.9)+' s').padStart(16),med(o.b,x=>x.pico).toFixed(0).padStart(9),pc(med(o.b,x=>x.pl)).padStart(8),(med(o.b,x=>x.out).toFixed(1)+' m').padStart(12),(med(o.b,x=>x.corrida).toFixed(1)+' m').padStart(13),(o.b.reduce((a,x)=>a+x.salto,0)/o.b.length).toFixed(1).padStart(8),(med(o.b,x=>x.chao).toFixed(0)+' s').padStart(9),'  '+mot(o.b))}
   for(const o of R){ok(o.e+': conta inteira, sem briga sem fim',!o.ruim&&o.b.filter(x=>x.fim=='tempo').length<=o.b.length*.03,o.b.filter(x=>x.fim=='tempo').length+' passaram de 12 min');ok(o.e+': o mediano pega de 60% a 100%',o.b.filter(x=>x.fim=='pegou').length>=o.b.length*.6);
    const p=o.b.filter(x=>x.kg<.4&&x.fim=='pegou'),fundo=PERFIL.JEITO[o.e].casa>=.85;if(p.length>4)ok(o.e+': peixe de menos de 400 g sai rápido',med(p,x=>x.t)<=(fundo?35:16),med(p,x=>x.t).toFixed(0)+' s'+(fundo?' (mora no fundo)':''));
    const pior=k=>Object.entries(o.at).filter(x=>k.test(x[0])).map(([j,[g,k]])=>[g/k,j]).sort((a,b)=>b[0]-a[0])[0],leve=/beliscador|jato|cardume/.test(o.e),a=pior(/segura|solta/),b=pior(/balanca|pulsa/);
    if(a){ok(o.e+': freio posto uma vez e vara parada (1 kg para cima, até '+(leve?'85% nos leves':'10%')+')',a[0]<=(leve?.85:.101),'o melhor pega '+pc(a[0])+' ('+a[1]+')');ok(o.e+': balançar a vara ou pulsar a manivela sem olhar (até '+(leve?'85% nos leves':'15%')+')',b[0]<=(leve?.85:.15),pc(b[0])+' ('+b[1]+')')}
    {const m=Object.entries(o.rit).sort((a,b)=>b[1]-a[1]),R0=m.filter(x=>RITMO.includes(x[0])),me=R0.reduce((a,x)=>a+x[1],0)/(R0.length||1),le=m.find(x=>LENTO.includes(x[0])),txt=m.length?'o melhor pega '+pc(m[0][1])+' ('+m[0][0]+'), média '+pc(me):'';if(o.ponta){ok(o.e+': bombear sem olhar, no mesmo ritmo ou sorteando (1 kg para cima, o melhor até 40%, média dos 16 até 12%)',m[0][1]<=.4&&me<=.12,txt+'; o melhor dos lentos e sorteados, '+pc(le[1])+' ('+le[0]+')');ok(o.e+': quem olha a vara ganha de 1 kg para cima (mediano 75%, quem nunca pescou no Tranquilo 55%)',o.olha[0]>=.75&&o.olha[1]>=.55,pc(o.olha[0])+' e '+pc(o.olha[1]));ok(o.e+': as primeiras brigas de quem nunca pescou, no Pescador (1 kg para cima, 42% ou mais)',o.olha[2]>=.42,pc(o.olha[2]));
      ok(o.e+': com a mão parada, a ponta da vara desce quando ele trava',o.ponta.on>=6&&o.ponta.on-o.ponta.off>=10&&o.ponta.junto>=.8,'desce '+o.ponta.on.toFixed(0)+' cm em '+o.ponta.n+' travadas; num momento qualquer, '+o.ponta.off.toFixed(0)+' cm. Separa em '+pc(o.ponta.junto))}else if(txt)console.log('      '+o.e+': ritmo fixo sem olhar, só para saber: '+txt)}
    {const q=o.b.filter(x=>x.fim=='puida').length/o.b.length;ok(o.e+': linha puída em até 15% das brigas do mediano',q<=.15,pc(q))}
    ok(o.e+': quem nunca pescou pega no nível Tranquilo (55% ou mais)',o.ini[0]>=o.ini[1]*.55,pc(o.ini[0]/o.ini[1]));
    ok(o.e+': segurar para recolher sempre responde (a linha entra ou a vara pesa)',o.mudo<=o.rec*.03,(o.mudo/o.rec*100).toFixed(1)+'% do tempo sem resposta');if(o.preso)ok(o.e+': a toca larga sozinha em até 15 s',o.preso<=15,o.preso.toFixed(1)+' s');
    if(o.comeco&&o.comeco[1])ok(o.e+' de 60 kg para cima: quase impossível com o equipamento do começo, possível com o certo',o.comeco[0]/o.comeco[1]<=.1&&o.certo[0]/o.certo[1]>=.5,pc(o.comeco[0]/o.comeco[1])+' e '+pc(o.certo[0]/o.certo[1]));
    if(o.semAco)ok(o.e+' sem líder de aço corta a linha',o.semAco[0]/o.semAco[1]<=.45&&o.comAco[0]/o.comAco[1]>=.75,'sem '+pc(o.semAco[0]/o.semAco[1])+', com '+pc(o.comAco[0]/o.comAco[1]))}
   if(R.length>2)separa();fecha()}
  // dá para saber o estilo pelo que se sente e se vê? Centro mais perto, treinado com metade das brigas e testado na outra. Tamanho e tempo ficam de fora
  function separa(){const T=[],P=[];for(const o of R)o.b.forEach((x,i)=>(i%2?T:P).push({e:o.e,x:x.x,kg:x.kg}));
   const prova=K=>{const me=[],de=[];for(let k=0;k<K;k++){const v=T.map(t=>t.x[k]);me[k]=v.reduce((a,b)=>a+b)/v.length;de[k]=Math.sqrt(v.reduce((a,b)=>a+(b-me[k])**2,0)/v.length)||1}
    const N=x=>me.map((m,k)=>clamp((x[k]-m)/de[k],-3,3)),V=T.map(t=>({e:t.e,x:N(t.x)})),C=R.map(o=>{const L=V.filter(t=>t.e==o.e),c=me.map((_,k)=>L.reduce((a,t)=>a+t.x[k],0)/L.length);return{e:o.e,c,s:c.map((m,k)=>Math.sqrt(L.reduce((a,t)=>a+(t.x[k]-m)**2,0)/L.length)+.25)}});
    const diz=x=>{const y=N(x);let m=1e9,e='';for(const c of C){let d=0;for(let k=0;k<K;k++)d+=((y[k]-c.c[k])/c.s[k])**2+2*Math.log(c.s[k]);if(d<m){m=d;e=c.e}}return e};
    const conf={};let g=0,gg=0,ng=0,pior=[1,''],par=[0,''];for(const t of P){const d=diz(t.x),c=conf[t.e]=conf[t.e]||{n:0,ok:0,o:{}};c.n++;if(d==t.e){g++;c.ok++}else c.o[d]=(c.o[d]||0)+1;if(t.kg>=1){ng++;if(d==t.e)gg++}}
    for(const e in conf){const c=conf[e];if(c.ok/c.n<pior[0])pior=[c.ok/c.n,e];for(const k in c.o)if(c.o[k]/c.n>par[0])par=[c.o[k]/c.n,e+' por '+k]}return{conf,g:g/P.length,gg:gg/ng,pior,par}};
   // com as 14 medidas de antes, só para comparar; e com o ritmo da ponta junto, que é o que a mão sente
   const a=prova(V0),b=prova(MED.length);for(const e in b.conf){const c=b.conf[e],m=Object.entries(c.o).sort((a,b)=>b[1]-a[1])[0];console.log('  '+e.padEnd(12),'reconhecido '+pc(c.ok/c.n).padStart(4)+' (sem sentir o ritmo '+pc(a.conf[e].ok/a.conf[e].n)+')',m?'  confunde mais com '+m[0]+' ('+pc(m[1]/c.n)+')':'')}
   console.log('  sem o ritmo: '+pc(a.g)+' de acerto, o pior é '+a.pior[1]+' ('+pc(a.pior[0])+'), a maior troca é '+a.par[1]+' ('+pc(a.par[0])+')');
   ok('dá para reconhecer o estilo pela linha, pela vara e pela água',b.g>=.65,pc(b.g)+' de acerto contra '+pc(1/R.length)+' do acaso; em peixe de 1 kg para cima, '+pc(b.gg));
   ok('nenhum estilo abaixo do dobro do acaso',b.pior[0]>=2/R.length,b.pior[1]+' '+pc(b.pior[0]));ok('nenhum estilo trocado por outro em mais de um terço das vezes',b.par[0]<=1/3,b.par[1]+' '+pc(b.par[0]))}
  function fimV(){const L=R.flat(),J={};for(const[id,r,kg,fim,t,nan]of L){const o=J[r]=J[r]||{n:0,g:0,t:[],m:{},e:new Set};o.n++;o.e.add(id);if(fim=='pegou'){o.g++;o.t.push(t)}else o.m[fim]=(o.m[fim]||0)+1}
   for(const r of Object.keys(J).sort()){const o=J[r],q=o.t.sort((a,b)=>a-b);console.log('raridade '+r,String(o.e.size).padStart(3)+' espécies','pega '+pc(o.g/o.n).padStart(4),' tempo '+[.1,.5,.9].map(k=>(q[Math.floor(q.length*k)]||0).toFixed(0)).join('/')+' s','  '+Object.entries(o.m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+pc(v/o.n)).join(', '))}
   const nunca=[...new Set(L.map(x=>x[0]))].filter(id=>!L.some(x=>x[0]==id&&x[3]=='pegou')),lento=L.filter(x=>x[3]=='tempo');ok(new Set(L.map(x=>x[0])).size+' espécies, '+L.length+' brigas: nenhum número quebrado',!L.some(x=>x[5]));ok('nenhuma briga passa de 12 min',!lento.length,lento.map(x=>x[0]+' '+x[2]+' kg').join(', '));console.log('nunca pegas nesta amostra:',nunca.join(', ')||'nenhuma');fecha()}
  function fecha(){console.log(ruim?ruim+' com erro':'tudo certo');process.exitCode=ruim?1:0}}
 return{luta,JOG,certo,estilo,varre,roda,pega,sorte,sinais,nomes,MED}};
