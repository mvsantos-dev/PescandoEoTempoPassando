// Quanto rende cada jeito de pescar: arremesso, jig, isca viva e corrico, em moedas por minuto. Quem chama é testes/economia.js:
//   node testes/economia.js --jeitos [lances por caso, 2500] [parte/partes]    em 5 partes, cada parte leva cerca de 1 minuto
// Os números são os do jogo: a espera, a batida e quem morde saem de mordida.js; o ataque no corrico, de CORRICO.conta; a briga, da tabela de economia.js; a venda, de ECON.
// Aqui são estimados só os gestos (segundos) e o quanto a pessoa guia o barco (GUIA).
// Quanto cada jeito novo rende em relação ao arremesso do mesmo lugar, jogador mediano, medido por --jeitos. É o que os compradores de testes/economia.js usam; --jeitos avisa se ficou velho
const RENDE={baia:{jig:0.94,viva:1.03,cor:{1:0.80,2:0.98}},mar:{jig:1.16,viva:0.95,cor:{3:0.86,6:1.14}},indico:{jig:1.21,viva:0.86,cor:{3:0.75,6:0.83}},mangue:{jig:0.24,viva:0.52,cor:{1:0,2:0}},costa:{jig:1.20,viva:0.87,cor:{1:0.83,2:0.95}},pacifico:{jig:1.02,viva:0.85,cor:{3:0.95,6:1.19}},lago:{jig:0.39,viva:0.70,cor:{1:0,2:0}},caribe:{jig:1.12,viva:0.83,cor:{3:0.79,6:0.86}},japao:{jig:0.82,viva:0.50,cor:{3:0.89,6:0.83}},rio:{jig:0.60,viva:0.63,cor:{1:0.49,2:0.60}},africa:{jig:0.91,viva:0.78,cor:{3:0.84,6:0.87}},norte:{jig:0.84,viva:0.74,cor:{3:0.80,6:0.92}},recife:{jig:1.07,viva:0.80,cor:{2:0.63,3:0.46}},medit:{jig:0.53,viva:0.58,cor:{3:0.28,6:0.35}},australia:{jig:1.07,viva:0.89,cor:{3:0.44,6:0.47}}};
module.exports=o=>{const{SP,ENVS,ESPECIES,PERFIL,BALDE,ECON,RMUL,BOATS,MORDIDA,CORRICO,BRIGA,JOG,entre,sorte,preco,novo,ok,HS}=o,K=CORRICO.conta,V=MORDIDA.VIVA,med=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,lim=(v,a,b)=>v<a?a:v>b?b:v;
 // ---------- Um lance ----------
 const H=1/30,LIM=120,PESOS=[.03,.06,.1,.18,.3];                       // passo; desiste depois de 2 minutos; os tamanhos de isca viva medidos (kg)
 const casa=p=>{const h=PERFIL(p.sp).casa,u=p.kg*997%1;return(h===undefined?.7:h)+(u-.5)*.1},AG={};
 // a água de um lugar: E2.naAgua na fundura y, guardada
 const agua=(e,noite,y)=>{const E=ENVS[e],F=E.pf||8,k=e+(noite?'n':'d')+(y===undefined?'t':Math.round(y*5)/5);if(AG[k])return AG[k];const q={env:e,noite,chuva:0,fundo:false};if(E.pf){q.lamina=ESPECIES.real(E,F);if(y!==undefined)q.y=Math.min(q.lamina,ESPECIES.real(E,y))}return AG[k]=ESPECIES.naAgua(q)};
 // jeito: arr, jig ou viva. x: {isca, kg (da isca viva), card (em cima do cardume), casa (os peixes daquele pedaço de água), agora, M}. Devolve {t, sp, kg}
 function lance(e,jeito,R,x){const F=ENVS[e].pf||8,noite=R()<.42,jg=jeito=='jig',vi=jeito=='viva',kg=x.kg||0,isca=jg?'jig':vi?'viva':x.isca,come=([p])=>p.kg[1]>=kg*V.vezes&&MORDIDA.gosta(p.id,e,'viva')>=V.gosto;
  const nasce=(y,so)=>{let b=agua(e,noite,y);if(so)b=b.filter(come);if(b.length)for(let i=0;i<12;i++){const sp=ESPECIES.escolhe(b,R),w=sp?ESPECIES.peso(sp,ESPECIES.sorteia(R)):0;if(sp&&(!so||w>=kg*V.vezes))return so&&R()>MORDIDA.raro(sp.v*RMUL[sp.r]*1.14,ECON.ref(e))?null:{sp:sp.id,kg:w,env:e};if(!so)return null}return null};
  // a altura de cada um para o jig, como em alturas() (pesca.js): em cima do cardume, os quatro primeiros que comem metal andam na dele
  let n=0;const alt=L=>{if(!jg)return L;n=0;return L.map(p=>{const u=p.kg*997%1,no=x.card&&n<4&&MORDIDA.gosta(p.sp,e,'jig')>.05&&++n;return{...p,yj:lim(no?.5+(u-.2)*1.5/F:casa(p),.05,1-.3/F)}})};
  // quem mora ali se renova a cada 10 minutos, como moradores() (pesca.js). Em cima do cardume há mais gente e mais fome (RELEVO.isca)
  const w=x.casa,M=x.M;if(x.agora-w.t>600){w.t=x.agora;w.l=[];for(let i=3+Math.round(3*R()+.4)+(x.card?2*(R()<.6):0);i>0;i--){const p=nasce();if(p)w.l.push(p)}}M.povoa(alt(w.l));M.caiu({forca:.35,prof:.1});
  // onde a isca trabalha: a comum a 60% da água ou no fundo, metade das vezes cada; a viva a 45%; o metal na altura do cardume, com o erro da mão, ou, sem cardume, no meio da água ou perto do fundo
  const fd=R()<.5,base=vi?F*.45:jg?x.card?lim(.5*F+(R()+R()-1)*1.2,1,F-.3):fd?F-1.2:F*.5:fd?F-.05:F*.6,desce=jg?2:.8*(1+Math.max(0,F-12)/12);
  const q={pe:.5,prof:.1,fundo:F,vy:0,vh:.02,rec:0,folga:0,longe:12,barulho:0,isca,...(vi?{viva:{kg,vida:1,costas:0}}:{}),vis:.3,mare:.5,luz:noite?.25:.8,lugar:{mangue:.1,pedra:.3,canal:.4},onda:.1,ondaT:3,apetite:x.card?1.6:1};let c=0,pr=.9+.8*R(),vis=8+8*R(),lv=0,na=0;
  for(let t=0;t<LIM;t+=H){if(vi)q.viva.vida=Math.max(0,1-t/480);
   // de tempos em tempos passa mais um, como visita() (pesca.js)
   if((vis-=H)<0){vis=14+12*R();const v=jg&&R()>.35?null:vi&&R()<V.chama&&nasce(q.prof,1)||nasce(q.prof);if(v){w.l=w.l.filter(f=>!f.foi);if(w.l.length>5)w.l.shift();w.l.push(v);const ja=M.peixes,z=ja.filter(f=>!f.vem).sort((a,b)=>b.d-a.d)[0];M.povoa([...(ja.length>5&&z?ja.filter(f=>f!=z):ja).map(f=>({sp:f.sp,kg:f.kg,env:e,fuga:null,yj:f.yj})),...alt([{...v,y:jg?undefined:q.prof/F}])])}}
   if(M.isca<=.02)return{t,sp:null};
   if(q.prof<base&&!na){q.vy=-Math.min(desce,(base-q.prof)/H);if(q.prof>=base-.01)na=1}else if(jg){na=1;c+=H;if(c>pr){c=0;pr=1.8+.9*R()}q.vy=c<.42?1.19*Math.PI/2*Math.sin(Math.PI*c/.42):q.prof<base?-Math.min(1,(base-q.prof)/H):0}else{na=1;q.vy=0}
   q.prof=lim(q.prof-q.vy*H,.1,F);const r=M.passo(H,q);lv=r.st=='leva'&&!r.falso?lv+H:0;const f=r.fisgou&&r.fisgou.ok?r.fisgou:lv>(jg?.5:.3)?M.fisga(M.certa):null;
   if(f&&f.ok){for(const p of w.l)if(p.sp==f.sp&&p.kg==f.kg)p.foi=1;w.l=w.l.filter(p=>!p.foi);return{t,sp:f.sp,kg:f.kg}}if(f)lv=0}
  return{t:LIM,sp:null}}
 // n lances seguidos, com o tempo correndo: o arremesso cai em três pedaços de água em volta, o metal sempre debaixo do barco, e a cada 25 minutos a pessoa muda de lugar
 function lances(e,jeito,n,x={}){const R=sorte(e*131+jeito.length*977+(x.card?53:0)+(x.isca||'').length*7),cs=Array.from({length:jeito=='jig'?1:3},()=>({l:[],t:-1e9})),L=[];x={...x,M:MORDIDA(R),agora:0};let ses=0;
  for(let k=0;k<n;k++){if(jeito=='viva')x.kg=PESOS[k%5];if(x.agora-ses>1500){ses=x.agora;for(const c of cs)c.t=-1e9}x.casa=cs[Math.floor(R()*cs.length)];const r=lance(e,jeito,R,x);x.agora+=16+r.t+(r.sp?16+30*Math.sqrt(r.kg):0);L.push({...r,x:x.kg})}return L}

 // ---------- Moedas por minuto ----------
 // como se costuma estar em cada lugar: [barco, força da linha e da vara, nível]. No corrico, mais um barco por lugar, e a oceânica onde se vai de traineira
 const NIV={0:[1,0,2],1:[0,1,3],2:[0,1,4],3:[1,1,5],7:[1,2,6],4:[2,2,8],8:[3,3,10],5:[3,3,11],9:[3,4,12],10:[3,4,12],11:[3,4,12],12:[3,4,13],13:[3,4,13],17:[3,4,13],14:[3,4,14]};
 // quanto guiar rende a mais que andar reto (reto é 66% de quem guia o tempo todo, testes/corrico.js); metros por segundo de cada casco no corrico; segundos para devolver as linhas à água; a briga que começa a 25 ou 45 m: 25 s a mais e 95% das capturas (246 pares de brigas com testes/estilos.js); moedas por quilômetro de cada barco (o barco anda uns 70% do tempo, e um metro do jogo são cinco no mapa)
 const GUIA={iniciante:1,mediano:1.25,bom:1.5},VEL=[0,2.5,2.5,2.2,1.8,0,3.6],SOLTA=18,LONGE=[25,.95],qual=(sp,kg)=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;ESPECIES.peso(sp,m)<kg?a=m:b=m}return a},estrelas=q=>q>.86?3:q>.5?2:1,CUSTO={minhoca:0,camarao:6,sardinha:15,lula:38};
 const save=(e,b,q,lv)=>novo({coins:1e4,lv,fama:1500,env:e,rod:q,line:q,boat:b,boats:[0,b],gear:{aco:q>1},bcap:Math.min(q,4)});
 function luta(s,sp,kg,R,hab,longe){const q=qual(sp,kg),b=BRIGA[hab][sp.r][q<.34?0:q<.67?1:2],falta=Math.max(0,PERFIL.classe(sp.id,kg)-Math.min(s.line,s.rod)),dente=PERFIL.JEITO[PERFIL.estilo(sp.id)]?.dente&&!s.gear.aco,p=b[0]/100*(longe?LONGE[1]:1)*Math.pow(JOG[hab].acima,falta)*(dente?.5:1);return R()>p?[0,b[4]+(longe?LONGE[0]:0)]:[1,entre(R,b.slice(1,4))+(longe?LONGE[0]:0),q]}
 // as linhas de um barco num lugar: a soma das chances por quadrado, e quem ataca em cada linha
 const KMC=BOATS.map((x,b)=>x.f.remo?0:ECON.passos(1e3,b)[1].c/1e3),LC={},linhas=(e,b,noite)=>LC[[e,b,noite]]||(LC[[e,b,noite]]=(()=>{const L=[];let p=0;for(let i=0;i<BOATS[b].f.linhas;i++){const l=agua(e,noite,K.fundura(i,VEL[b])),c=K.chance(l,e,VEL[b],i);p+=c.p;L.push([p,l,c])}return L})());
 // uma hora de pesca. T: os lances de cada jeito. Devolve moedas por minuto; na isca viva também só o tempo com ela na água (gv)
 function hora(T,e,j,hab,sem,b,isca){const s=save(e,b??NIV[e][0],NIV[e][1],NIV[e][2]),R=sorte(sem);b=s.boat;let t=0,tu=0,comb=0,viva=null,nv=0,gasto=0,gv=0,tv=0,at=0;const de=l=>l[Math.floor(R()*l.length)];
  const vende=()=>{if(s.balde.length)ECON.vende(s,s.balde.map(f=>({id:f.id,v:f.v})),t*HS);s.balde=[];t+=20;tu=t},guarda=(sp,q,kg,us)=>{comb++;t+=7;if(sp.modo=='solta')return;const v=Math.round(preco(sp,q)*(1+Math.min(10,comb-1)*.08)*(1+BOATS[b].b)),c=BALDE.TIPOS[s.bcap];if(us)gv+=v;if(s.balde.length>=c.un||s.balde.reduce((a,f)=>a+f.kg,0)+kg>c.kg)vende();s.balde.push({id:sp.id,v,kg})};
  while(t<3600){if(t-tu>1500)vende();
   if(j=='corrico'){const L=linhas(e,b,R()<.42),p=L.length?L[L.length-1][0]:0;t+=SOLTA;if(!p){t=3600;break}t+=-Math.log(1-R())*K.QUAD/VEL[b]/p/GUIA[hab];if(t>3600)break;at++;const u=R()*p,[,l,c]=L.find(x=>x[0]>=u),faz=sp=>{const kg=K.peso(sp,R),[ok,dt,q]=luta(s,sp,kg,R,hab,1);t+=5+dt;if(ok)guarda(sp,q,kg);else comb=0;return dt},sp=K.quem(l,c,R),dt=faz(sp);
    if(L.length>1&&R()<K.dupla(sp)*Math.exp(-.012*Math.min(40,dt)-.03*Math.max(0,dt-40)))faz(K.dupla(sp)>.3?sp:K.quem(l,c,R));continue}
   // isca viva: primeiro se pega o miúdo com a isca comum; o que não serve vai para o balde
   const us=j=='viva'&&viva,arr=!us&&j!='jig',x=us?de(T.viva.filter(a=>a.x==PESOS.reduce((a,c)=>Math.abs(Math.log(c/viva))<Math.abs(Math.log(a/viva))?c:a))):de(j=='jig'?T.jig:T.arr),t1=t;if(us){nv++;viva=null}t+=9+x.t;if(x.sp&&arr)gasto+=CUSTO[isca];
   if(x.sp&&R()<JOG[hab].fis){const sp=SP[x.sp],[ok,dt,q]=luta(s,sp,x.kg,R,hab);t+=dt;if(!ok)comb=0;else if(j=='viva'&&!us&&BALDE.iscavel({id:sp.id,q,kg:x.kg})){viva=x.kg;t+=4}else guarda(sp,q,x.kg,us)}else comb=0;if(us)tv+=t-t1}
  vende();return{g:(s.rend.v-gasto-(j=='corrico'?VEL[b]*t*.7*5/1000*KMC[b]:0))/t*60,gv:tv?gv/tv*60:0,nv,at}}
 // ---------- A tabela e as metas ----------
 // A folga é de 5 pontos (3 na oceânica contra a traineira, que não depende dos lances): é o quanto a conta muda de um sorteio para outro com 2.500 lances, porque um peixe raro vale por cem. Na isca viva o mangue fica de fora: o robalo vem, mas o miúdo de lá demora e ela rende a metade
 // onde cada jeito é bom (docs/pesca-parte-2/pesca.md, 2.8 e 5.1): o corrico, no mar aberto e no canal da baía; não no rio, na pedra e no coral, nem onde quase nada corre. O jig, em cima de um cardume. A isca viva, na água salgada e quente, onde muito bicho come peixe
 const BOM={corrico:['baia','costa','mar','caribe','africa','indico','pacifico','japao','norte'],jig:['baia','costa','recife','mar','caribe','africa','indico','pacifico','japao','norte','australia'],viva:['baia','costa','recife','mar','caribe','africa','indico','pacifico','australia']},ISCA={baia:['minhoca','sardinha','camarao'],mangue:['minhoca','camarao'],lago:['minhoca','sardinha'],rio:['minhoca','sardinha'],costa:['sardinha','camarao'],norte:['sardinha','camarao']};
 // barcos do corrico em cada lugar. O primeiro é o de costume
 const BAR=e=>ENVS[e].boat>2?[3,6]:ENVS[e].boat>1?[2,3]:[1,2];
 function roda(n,parte,partes){const J=Object.keys(NIV).map(Number).filter((e,i)=>i%partes==parte-1),N=400,pc=v=>Math.round(v*100),R={};let ruim=[];
  console.log('moedas por minuto do jogador mediano, '+n+' lances e '+N+' horas por caso. O arremesso é o da melhor isca de lá; o jig no cardume é contra o arremesso no mesmo cardume');
  for(const e of J){const id=ENVS[e].id,T={},g=(T,j,b,isca)=>{const a=[];for(let i=0;i<N;i++)a.push(hora(T,e,j,'mediano',i*7919+e*131,b,isca));return{g:med(a.map(x=>x.g)),gv:med(a.map(x=>x.gv)),nv:med(a.map(x=>x.nv)),at:med(a.map(x=>x.at))}};
   const A=(ISCA[id]||['sardinha']).map(i=>{const L=lances(e,'arr',n,{isca:i});return[i,L,g({arr:L},'arr',undefined,i)]}).sort((a,b)=>b[2].g-a[2].g)[0],a=A[2].g,C=g({arr:lances(e,'arr',n,{isca:A[0],card:1})},'arr',undefined,A[0]).g;
   const jc=g({jig:lances(e,'jig',n,{card:1})},'jig').g,jf=g({jig:lances(e,'jig',n)},'jig').g,v=g({arr:A[1],viva:lances(e,'viva',n)},'viva',undefined,A[0]),cor={};
   for(const b of BAR(e))cor[b]=[g({},'corrico',b),g({arr:A[1]},'arr',b,A[0]).g];
   const r=R[id]={jig:jc/C,fora:jf/a,viva:v.g/a,cor:Object.fromEntries(Object.entries(cor).map(([b,[c,x]])=>[b,c.g/x]))};
   console.log('  '+id.padEnd(10)+(A[0]+' '+a.toFixed(0)).padEnd(14)+'cardume '+(C/a*100).toFixed(0)+'%, jig nele '+pc(r.jig)+'%   jig fora '+pc(r.fora)+'%   isca viva '+pc(r.viva)+'% (só na água '+pc(v.gv/a)+'%, '+v.nv.toFixed(0)+' por hora)   corrico '+Object.entries(cor).map(([b,[c,x]])=>BOATS[b].n+' '+pc(c.g/x)+'% ('+c.g.toFixed(0)+' moedas, '+c.at.toFixed(0)+' ataques por hora)').join(', '));
   const meta=(nome,v,bom,k=1)=>{const[a,b]=bom?[.75,1.25]:[.3,.7];if(v>b+.05||v<a-.05&&k)ruim.push(nome+' em '+id+': '+pc(v)+'%, meta de '+a*100+'% a '+b*100+'%')};
   // onde quase nada come metal (mangue, lago, rio, Mediterrâneo) o jig rende pouco até no cardume, e fora dele pode ficar abaixo de 30%; mangue e lago não têm corrico
   const jb=BOM.jig.includes(id);if(jb)meta('jig no cardume',r.jig,1);meta('jig fora do cardume',r.fora,0,jb);meta('isca viva',r.viva,BOM.viva.includes(id));for(const b in r.cor)if(!/mangue|lago/.test(id))meta('corrico, '+BOATS[b].n,r.cor[b],BOM.corrico.includes(id));
   // a oceânica com corrico contra a traineira com corrico, já sem o combustível da viagem, em saídas de 25 minutos
   if(cor[6]){const liq=b=>cor[b][0].g-2*ECON.passos(ECON.KM[e],b)[1].c/25,q=liq(6)/liq(3);r.oce=q;console.log('      '.padEnd(12)+'oceânica contra traineira, as duas no corrico e sem o combustível: '+pc(q)+'%');if(q<.72||q>1.28)ruim.push('oceânica contra traineira em '+id+': '+pc(q)+'%')}}
  for(const id in R){const a=RENDE[id],r=R[id];if(!a)continue;for(const k of['jig','viva'])if(Math.abs(a[k]-r[k])>.12)ruim.push('RENDE de '+k+' em '+id+' está velho: '+a[k]+', agora '+r[k].toFixed(2));for(const b in r.cor)if(Math.abs((a.cor[b]||0)-r.cor[b])>.12)ruim.push('RENDE do corrico em '+id+' está velho: '+a.cor[b]+', agora '+r.cor[b].toFixed(2))}
  console.log('      para RENDE: '+Object.entries(R).map(([id,r])=>id+':{jig:'+r.jig.toFixed(2)+',viva:'+r.viva.toFixed(2)+',cor:{'+Object.entries(r.cor).map(([b,v])=>b+':'+v.toFixed(2)).join(',')+'}}').join(','));
  ok('cada jeito, onde é bom, rende de 75% a 125% do arremesso; fora dali, de 30% a 70%; a oceânica, de 75% a 125% da traineira',!ruim.length,ruim.length?ruim.length+' fora da meta':'');for(const x of ruim)console.log('      '+x)}
 return{lances,hora,roda,NIV,RENDE,linhas,med}};
