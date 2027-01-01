// Isca na água, espera, mordidas e fisgada, sem navegador. Uso: node testes/mordida.js [vezes por caso]
// Confere o que o jogador sente: quanto espera, se dá para ler cada mordida só pela força na linha e quem prende o peixe.
const MORDIDA=require('../mordida.js'),N=+process.argv[2]||130,H=1/120,ESP=MORDIDA.ESP,ruim=[];
const sorte=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f=(x,c=1)=>x.toFixed(c).replace('.',','),pc=x=>f(x*100,0)+'%',col=(s,n)=>String(s).padEnd(n),dir=(s,n)=>String(s).padStart(n),quantil=(a,p)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]??NaN;
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),confere=(ok,txt)=>{if(!ok){ruim.push(txt);console.log('   FALHOU: '+txt)}};

// ---------- O lugar e a isca ----------
const LUG={corvina:{fundo:5,luz:.7,lugar:{mangue:0,pedra:.3,canal:.5},kg:[.4,4.5]},robalo:{fundo:3.2,luz:.6,lugar:{mangue:1,pedra:0,canal:0},kg:[1,14]},miraguaia:{fundo:8,luz:.25,lugar:{mangue:0,pedra:.2,canal:1},kg:[5,45]}};
const CERTO={corvina:'arrasto',robalo:'toques',miraguaia:'parada'},ERRADO={corvina:'toques',robalo:'parada',miraguaia:'arrasto'};
// a isca afunda a 0,7 m/s até a altura certa e então faz o movimento pedido
function agua(sp,mov,o,R){const L=LUG[sp],q={prof:0,fundo:L.fundo,vy:0,vh:0,barulho:0,isca:'camarao',vis:.15,mare:.5,luz:L.luz,lugar:L.lugar,onda:.12,ondaT:3.2,apetite:1,...o},alvo=ESP[sp].fundo?L.fundo:L.fundo/2;let chegou=0,c=0,t=0,p=2;
 return()=>{t+=H;if(!chegou){q.vy=-.7;q.vh=.05;q.prof+=.7*H;if(q.prof>=alvo){q.prof=alvo;chegou=1}return q}
  if(mov=='parada'){q.vy=0;q.vh=.02}else if(mov=='arrasto'){q.vy=0;q.vh=.2+.05*Math.sin(t)}else if(mov=='lento'){q.vy=.05*Math.sin(t*1.3);q.vh=.35+.05*Math.sin(t*.7)}else if(mov=='deriva'||mov=='recolhe'){q.vy=0;q.vh=mov=='deriva'?.16+.06*Math.sin(t*.7):.6}   // à deriva: o que o barco ancorado puxa no mar aberto e no rio; recolhe: a manivela mais devagar
  else{c+=H;if(c<.32){q.vy=.55;q.vh=.1}else if(q.prof<alvo){q.vy=-.3;q.vh=.03}else{q.vy=0;q.vh=.02;if(c>p){c=0;p=1.5+R()*1.4}}q.prof=Math.min(alvo,q.prof-q.vy*H)}return q}}
const cardume=(sp,R,n=4,fuga=null,grande)=>Array.from({length:n},()=>({sp,kg:LUG[sp].kg[0]+(LUG[sp].kg[1]-LUG[sp].kg[0])*(grande?.9+.1*R():R()**1.6),fuga}));
const comeco=(sp,mov,s,o={})=>{const R=sorte(s),M=MORDIDA(R);M.povoa(cardume(sp,R,o.n,o.fuga,o.grande));
 for(let i=0;i<(o.antes||0);i++){M.caiu({forca:.3,prof:LUG[sp].fundo});for(let k=0;k<360;k++)M.passo(H)}M.caiu({forca:.3,prof:LUG[sp].fundo});return{M,R,a:agua(sp,mov,o,R)}};

// ---------- 1. Espera ----------
let mudo=0,estranho=0;const TETO=140;
function espera(sp,mov,o){const T=[];let falsas=0;for(let i=0;i<N;i++){const{M,a}=comeco(sp,mov,7919+i*104729,o);let t=0,ult=0,ant=null;for(;t<TETO;t+=H){const r=M.passo(H,a());if(!(r.puxa>=0&&r.puxa<=14&&Math.abs(r.lado)<=1))estranho++;if(r.sinal){mudo=Math.max(mudo,t-ult);ult=t}if(r.falso&&!ant)falsas++;ant=r.falso;if(M.isca<=0)M.caiu({forca:.3,prof:3});if(r.st=='leva'||r.st=='belisca'&&!r.falso)break}mudo=Math.max(mudo,t-ult);T.push(t)}
 return{m:quantil(T,.5),a:quantil(T,.1),b:quantil(T,.9),q1:quantil(T,.25),q3:quantil(T,.75),falsas:falsas/(falsas+T.filter(t=>t<TETO).length)}}
console.log('ESPERA até a mordida de verdade, em segundos desde que a isca caiu ('+N+' vezes, 4 peixes por perto)');
console.log('  '+col('',10)+col('',30)+dir('10%',6)+dir('metade',8)+dir('90%',7)+dir('contra o certo',16)+dir('falsas',9));
const base={};
for(const sp in LUG){const linha=(n,mov,o)=>{const e=espera(sp,mov,o),b=base[sp]||e;console.log('  '+col(sp,10)+col(n,30)+dir(f(e.a,0),6)+dir(f(e.m,0),8)+dir(e.b>=TETO?TETO+'+':f(e.b,0),7)+dir(f(e.m/b.m)+'x',16)+dir(pc(e.falsas),9));return e};
 const c=base[sp]=linha('tudo certo ('+CERTO[sp]+')',CERTO[sp],{});confere(c.m>=14&&c.m<=35,sp+': espera certa entre 14 e 35 s');confere((c.q3-c.q1)/c.m>.35&&c.b/c.a>1.9,sp+': espera variável');
 const m=linha('movimento errado ('+ERRADO[sp]+')',ERRADO[sp],{}).m/c.m;confere(m>=2&&m<=4,sp+': movimento errado demora 2 a 4 vezes mais');
 confere(linha('isca errada (massa)',CERTO[sp],{isca:'massa'}).m/c.m>1.4,sp+': isca errada piora');confere(linha('linha grossa',CERTO[sp],{vis:1}).m/c.m>1.15,sp+': linha grossa piora');
 confere(linha('barulho no barco',CERTO[sp],{barulho:.5}).m/c.m>1.15,sp+': barulho piora');confere(linha('peixes que já escaparam',CERTO[sp],{fuga:{eu:1}}).m/c.m>1.05,sp+': quem já escapou desconfia mais');
 confere(linha('só peixe grande',CERTO[sp],{grande:1}).m/c.m>1.05,sp+': peixe grande é mais esperto');confere(linha('8 arremessos seguidos ali',CERTO[sp],{antes:8}).m/c.m>1.05,sp+': insistir no mesmo lugar piora')}
console.log('  maior tempo sem nenhum sinal: '+f(mudo)+' s');confere(mudo<=12,'nunca mais de 12 s sem sinal');confere(!estranho,'força sempre entre 0 e 14 N')

// ---------- 2. Falsas ----------
console.log('MORDIDAS FALSAS por 10 minutos de isca na água, sem peixe nenhum');
{const CASOS=[['fundo, parada, no mangue','corvina','parada',{lugar:{mangue:1}}],['fundo, arrastando no mangue','corvina','arrasto',{lugar:{mangue:1}}],['fundo, arrastando no canal','corvina','arrasto',{lugar:{canal:1}}],['meia-água, mar de 0,6 m','robalo','parada',{onda:.6}],['meia-água, mar liso','robalo','parada',{onda:.02}]],S={};
 for(const[n,sp,mov,o]of CASOS){const c={siri:0,galho:0,onda:0};let comida=0;for(let i=0;i<20;i++){const{M,a}=comeco(sp,mov,31+i*977,{...o,n:0});let ant=null;for(let t=0;t<120;t+=H){const r=M.passo(H,a());if(r.falso&&r.falso!=ant)c[r.falso]++;ant=r.falso;if(r.roubou){comida++;M.caiu({forca:.2,prof:3})}}}S[n]=c;console.log('  '+col(n,32)+['siri','galho','onda'].map(k=>k+' '+dir(f(c[k]/4),4)).join('   ')+'   isca comida '+f(comida/4))}
 const v=Object.values(S);confere(v[0].siri>v[1].siri&&v[0].galho==0,'siri gosta de isca parada e galho só pega isca andando');confere(v[1].galho>2.5*v[2].galho,'galho é pior no mangue');confere(v[3].onda>8*Math.max(1,v[4].onda)&&!v[3].siri,'onda só puxa com mar')}

// ---------- 3. Forma da força ----------
// mede só o que chega na linha, sem olhar o nome do que mordeu
console.log('FORMA DA FORÇA na linha, sem fisgar');
function gravacao(sp,mov,o,quer,n){const G=[];for(let s=0;G.length<n&&s<n*6;s++){const{M,a}=comeco(sp,mov,500+s*313,o);let g=null;for(let t=0;t<150;t+=H){const r=M.passo(H,a()),e=quer(r);if(e&&!g)g=[];if(g){if(!e)break;g.push({p:r.puxa,l:r.lado,st:r.st,k:r.sinal&&r.sinal.k})}}if(g&&g.length>30)G.push(g)}return G}
const pulsos=(g,min)=>{const o=[];let u=null;g.forEach((x,i)=>{if(x.p>min){if(!u)u={i,f:0};u.f=Math.max(u.f,x.p);u.n=i-u.i+1}else if(u){o.push(u);u=null}});if(u)o.push(u);return o},med=a=>quantil(a,.5),ate=(g,v)=>g.findIndex(x=>x.p>=v)*H,faixa=(a,c=1)=>f(Math.min(...a),c)+' a '+f(Math.max(...a),c);
{const nG=Math.min(60,N),real=r=>r.st=='leva'||r.st=='belisca'&&!r.falso;
 const c=gravacao('corvina','arrasto',{},real,nG).map(g=>{const i=g.findIndex(x=>x.st=='leva'),a=pulsos(g.slice(0,i),.12),p=g.slice(i);return{n:a.length,d:a.map(x=>x.n*H*1e3),f:a.map(x=>x.f),e:a.slice(1).map((x,k)=>(x.i-a[k].i-a[k].n)*H),pausa:(i-a[a.length-1].i-a[a.length-1].n)*H,F:med(p.slice(20).map(x=>x.p)),l:Math.abs(p[p.length-1].l),T:p.length*H}}),pl=k=>c.flatMap(x=>x[k]);
 console.log('  corvina    '+[1,2,3].map(n=>n+' batida'+(n>1?'s':'')+' '+pc(c.filter(x=>x.n==n).length/c.length)).join(', ')+' | cada uma '+faixa(pl('d'),0)+' ms, '+faixa(pl('f'))+' N, a cada '+faixa(pl('e'),2)+' s | pausa '+faixa(pl('pausa'),2)+' s | puxada '+faixa(pl('F'))+' N por '+f(med(pl('T')))+' s, de lado');
 confere(c.length==nG&&c.filter(x=>x.n==2).length/c.length>.5&&c.every(x=>x.n>=1&&x.n<=3),'corvina dá 2 batidinhas, às vezes 1 ou 3');confere(pl('d').every(x=>x>=33&&x<=84)&&pl('f').every(x=>x>1.2&&x<3.1),'batidinhas secas de 1,5 a 3 N');confere(pl('F').every(x=>x>3.8&&x<7.2)&&pl('l').every(x=>x>.7),'puxada de 4 a 7 N para um lado');
 const r=gravacao('robalo','toques',{},x=>x.st=='leva',nG).map(g=>{const F=Math.max(...g.map(x=>x.p));return{F,s:(ate(g,F*.98)-ate(g,.3))*1e3,T:g.length*H,n:pulsos(g,2).length}});
 console.log('  robalo     1 pancada '+faixa(r.map(x=>x.F))+' N, sobe em '+faixa(r.map(x=>x.s),0)+' ms, dura '+f(med(r.map(x=>x.T)),2)+' s');confere(r.length==nG&&r.every(x=>x.n==1&&x.F>=7.9&&x.F<=14.1&&x.s<60),'robalo é uma pancada só, de 8 a 14 N');
 const m=gravacao('miraguaia','parada',{},real,nG).map(g=>{const F=Math.max(...g.map(x=>x.p));let j=0;for(let i=12;i<g.length;i++)j=Math.max(j,g[i].p-g[i-12].p);return{F,s:ate(g,F*.95)-ate(g,.05),j,T:(g.length-g.findIndex(x=>x.st=='leva'))*H}});
 console.log('  miraguaia  peso até '+faixa(m.map(x=>x.F))+' N, cresce por '+faixa(m.map(x=>x.s))+' s, maior salto em 0,1 s '+f(Math.max(...m.map(x=>x.j)),2)+' N, janela '+faixa(m.map(x=>x.T))+' s');confere(m.length==nG&&m.every(x=>x.F>4.8&&x.F<7.3&&x.s>1.7&&x.j<.6),'miraguaia cresce devagar, sem tranco');
 const falso=k=>x=>x.falso==k,si=gravacao('corvina','parada',{n:0,lugar:{mangue:1}},falso('siri'),nG).map(g=>({p:pulsos(g,.03),T:g.length*H}));
 console.log('  siri       '+faixa(si.map(x=>x.p.length),0)+' beliscadinhas em '+faixa(si.map(x=>x.T))+' s, até '+f(Math.max(...si.flatMap(x=>x.p.map(y=>y.f))))+' N');confere(si.every(x=>x.T<8.1&&x.p.every(y=>y.f<=.61)),'siri belisca de 0,2 a 0,6 N por 3 a 8 s');
 const ga=gravacao('corvina','arrasto',{n:0,lugar:{mangue:1}},falso('galho'),nG).map(g=>{const F=Math.max(...g.map(x=>x.p));return{F,s:ate(g,F*.95),v:Math.max(...g.map(x=>Math.abs(x.l)))}});
 console.log('  galho      peso de '+faixa(ga.map(x=>x.F))+' N que chega em '+faixa(ga.map(x=>x.s),2)+' s e não se mexe mais');confere(ga.every(x=>x.s<.2&&x.v<.2),'galho chega de uma vez e não anda');
 // puxar até soltar: larga() acaba com o galho na hora, e só com ele
 {const{M,a}=comeco('corvina','arrasto',5,{n:0,lugar:{mangue:1}});let r;for(let t=0;t<900;t+=H){r=M.passo(H,a());if(r.falso=='galho')break}const era=r.falso;M.larga();r=M.passo(H,a());confere(era=='galho'&&r.falso!='galho'&&r.puxa<.01,'galho larga quando a linha puxa mais que ele')}
 const on=gravacao('robalo','parada',{n:0,onda:.5,ondaT:4},falso('onda'),20).map(g=>{const p=pulsos(g,.4);return{n:p.length,F:Math.max(...g.map(x=>x.p)),e:p.slice(1).map((x,k)=>(x.i-p[k].i)*H)}}),oe=on.flatMap(x=>x.e);
 console.log('  onda       puxadinhas de até '+f(Math.max(...on.map(x=>x.F)))+' N (mar de 0,5 m), sempre a cada '+faixa(oe,2)+' s');confere(oe.length>5&&oe.every(x=>Math.abs(x-4)<.1),'onda puxa no compasso do mar')}

// ---------- 4. Quem fisga ----------
// cada pescador recebe r a cada passo e devolve a força quando puxa. O último só enxerga a força na linha, como quem joga
const alvo=(sp,R)=>{const[a,b]=ESP[sp].boca;return(a+b)/2*(1+(R()-.5)*.24)};
const depois=(s,forca)=>(sp,R)=>{let t=0;return r=>{if(r.st=='leva'&&!t)t=H;else if(t&&(t+=H)>=s){t=r.st=='leva'?-9:0;return forca(sp,R)}else if(t<0&&r.st!='leva')t=0;return 0}};
const PESCA={
 'puxa em qualquer toque':()=>{let t=0,d=9;return r=>{d+=H;if(!t&&d>.8&&r.puxa>.15)t=H;else if(t&&(t+=H)>=.25){t=0;d=0;return .9}return 0}},
 'puxa tarde (1,5 s)':depois(1.5,alvo),'puxa forte demais':depois(.25,()=>1.7),'bom':depois(.25,alvo),
 // regra de quem lê a ponta da vara: tranco enorme é robalo; peso que levou tempo para chegar é miraguaia; peso súbito só vale se antes bateu ou se anda para o lado
 'bom, lendo só a força':()=>{let t=0,ini=-1,vista=0,bateu=-9,p0=0,pico=0,fila=[];return r=>{t+=H;const p=r.puxa;if(p<.3){if(pico>1.2&&t-ini<.15)bateu=t;ini=-1;pico=0;vista=0}else{if(ini<0)ini=t;pico=Math.max(pico,p)}
   let F=0;if(!vista&&p>7.4)F=.88;else if(!vista&&p>3.1&&ini>0){const s=t-ini;if(s>1)F=1.15;else if(s>.1&&(t-bateu<2.2||Math.abs(r.lado)>.2))F=.7}
   if(F){vista=1;fila.push([t+.2,F])}if(fila.length&&t>=fila[0][0])return fila.shift()[1];return 0}}};
console.log('QUATRO PESCADORES (e um que só vê a força): de cada 100 mordidas de verdade, quantas prendem');
console.log('  '+col('',26)+Object.keys(LUG).map(s=>dir(s,11)).join('')+'   puxou à toa   o que deu errado');
for(const n in PESCA){const linha=[],mot={};let toa=0,horas=0;for(const sp in LUG){let mord=0,ok=0,firme=0,rasgo=0;for(let i=0;mord<N&&i<N*3;i++){const{M,R,a}=comeco(sp,CERTO[sp],99+i*7907,{}),puxa=PESCA[n](sp,R);let em=false,vazio=0;
   for(let t=0;t<120;t+=H){const r=M.passo(H,a()),e=r.st=='leva'||r.st=='belisca'&&!r.falso;if(e&&!em)mord++;em=e;horas+=H/3600;const F=puxa(r);if(F){const x=M.fisga(F);if(x.ok){ok++;firme+=x.firme;rasgo+=x.rasgo;break}mot[x.motivo]=(mot[x.motivo]||0)+1;if(/nada|siri|galho/.test(x.motivo))toa++;em=false}if(M.isca<=0&&(vazio+=H)>1.6)break}}
  linha.push({sp,v:ok/mord,firme:firme/(ok||1),rasgo:rasgo/(ok||1)})}
 console.log('  '+col(n,26)+linha.map(x=>dir(pc(x.v),11)).join('')+dir(f(toa/horas/6),9)+'/10min   '+Object.entries(mot).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', ')+(linha.some(x=>x.rasgo>.05)?' | boca rasgada '+linha.filter(x=>x.v).map(x=>x.sp+' '+f(x.rasgo,2)).join(', '):''));
 const v=Object.fromEntries(linha.map(x=>[x.sp,x]));
 if(n=='bom')for(const sp in v)confere(v[sp].v>=.85&&v[sp].firme>.85,sp+': o bom prende 85% ou mais, e firme');
 if(n=='bom, lendo só a força')for(const sp in v)confere(v[sp].v>=.75,sp+': dá para acertar lendo só a força');
 if(/qualquer/.test(n)){confere(v.corvina.v<=.25,'corvina: puxar em qualquer toque prende no máximo 25%')}
 if(/tarde/.test(n))confere(v.corvina.v<=.05&&v.robalo.v<=.05,'puxar 1,5 s depois perde corvina e robalo');
 if(/forte/.test(n))confere(v.corvina.v<=.05&&v.miraguaia.rasgo>.2,'forte demais rasga a boca')}

// ---------- 5. Julgamento, força a força ----------
{console.log('FORÇA DA FISGADA na hora certa: firme / rasgo');const Fs=[.2,.4,.7,.9,1.1,1.3,1.6,1.8];console.log('  '+col('',11)+Fs.map(x=>dir(f(x),11)).join(''));
 for(const sp in LUG){const o=Fs.map(F=>{for(let s=0;;s++){const{M,a}=comeco(sp,CERTO[sp],4242+s,{});for(let t=0,d=0;t<100;t+=H){if(M.passo(H,a()).st=='leva'&&(d+=H)>=.25)return M.fisga(F)}}});console.log('  '+col(sp,11)+o.map(x=>dir(x.ok?f(x.firme,2)+'/'+f(x.rasgo,2):x.motivo,11)).join(''));confere(o[0].ok&&o[0].motivo=='fraca'&&o[0].firme<.6,sp+': fraca prende mal');confere(o.filter(x=>x.ok).every(x=>x.firme>=.3&&x.firme<=1&&x.rasgo>=0&&x.rasgo<=.7),sp+': firme e rasgo dentro da faixa')}}

// ---------- 6. Regras soltas ----------
{const roda=s=>{const{M,R,a}=comeco('corvina','arrasto',s,{onda:.4,lugar:{mangue:.6}});let h=0;for(let i=0;i<120*150;i++){const r=M.passo(H,a());h=(h*31+Math.round(r.puxa*1e6)+Math.round(r.lado*1e6)*7+(r.sinal?r.sinal.k.charCodeAt(0)+Math.round(r.sinal.d*1e4):0)+r.st.length)|0;if(i%997==0)h=(h*31+M.fisga(R()).motivo.length)|0;if(i%1500==0)M.susto(R());if(M.isca<=0)M.caiu({forca:.5,prof:4})}return h};
 confere(roda(5)===roda(5)&&roda(5)!==roda(6),'mesmo sorteio, mesma história');
 // fuga volta intacta e o peixe fisgado sai da lista
 for(let s=0;;s++){const F={anzol:1},{M,a}=comeco('miraguaia','parada',s,{fuga:F});let x=null;for(let t=0;t<120&&!x;t+=H)if(M.passo(H,a()).st=='leva')x=M.fisga(1.1);if(!x)continue;confere(x.ok&&x.fuga===F&&x.sp=='miraguaia'&&x.kg>0&&M.peixes.length==3,'fuga volta igual e o peixe sai da lista');break}
 // passou da hora: cospe, 1 s de tarde, depois nada. Com o atraso da rede descontado, ainda vale
 for(const[espera,folga,quer]of[[.4,0,'tarde'],[1.3,0,'nada'],[.1,.2,'boa']])for(let s=0;;s++){const{M,a}=comeco('robalo','toques',s,{});let d=-1,x=null;for(let t=0;t<120&&!x;t+=H){const r=M.passo(H,a());if(r.sinal&&r.sinal.k=='cospe')d=0;if(d>=0&&(d+=H)>=espera)x=M.fisga(.9,folga)}if(!x)continue;confere(x.motivo==quer,'robalo cuspiu, '+espera+' s depois: '+quer+' (deu '+x.motivo+')');break}
 // o siri come a isca inteira e avisa uma vez só
 {let r1=0,z=0;for(let s=0;s<30;s++){const{M,a}=comeco('corvina','parada',s,{n:0,lugar:{mangue:1}});for(let t=0;t<200;t+=H){const r=M.passo(H,a());if(r.roubou){r1++;if(M.isca!==0)z++}}}confere(r1>3&&r1<=30&&!z,'isca acaba uma vez só e fica em zero ('+r1+' de 30)')}
 // enrosca: 0 limpo, .045 casco de naufrágio com a isca parada, .25 arrastada nele. De quanto em quanto tempo prende, em meia hora de isca
 {const v=[0,.045,.25].map(g=>{const{M,a}=comeco('corvina','parada',9,{n:0});let n=0,ant=0,t=0;for(;t<1800;t+=H){const q=a();q.enrosca=g;const e=M.passo(H,q).falso=='galho';if(e&&!ant)n++;ant=e}return n});confere(v[0]<v[1]*.5&&v[1]>15&&v[2]>v[1]*1.4,'lugar que enrosca prende a isca ('+v.join(', ')+' vezes em 30 min: limpo, parada no casco, arrastada nele)')}
 {const{M,a}=comeco('robalo','parada',1,{n:0,isca:'colher'});for(let t=0;t<120;t+=H)M.passo(H,a());confere(M.isca===1,'colher não acaba')}}

// ---------- 7. Todas as outras espécies ----------
// perfis.js dá a isca, o movimento, a fundura e a cena de cada uma. O bom pescador usa o que ela gosta e puxa 0,25 s depois de sentir
{const fs=require('fs'),o=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+['dados.js','especies.js','perfis.js'].map(a=>fs.readFileSync(__dirname+'/../'+a,'utf8').replace(/^if\(typeof module.*$/m,'')).join('\n')+';return{PERFIL,FISH,ESPECIES,SP,ENVS}')();global.PERFIL=o.PERFIL;
 const L=o.FISH.filter(s=>(s.modo=='pesca'||s.modo=='solta')&&o.PERFIL.morde(s.id)),J={};let mal=0,nunca=[];
 for(const[i,sp]of L.entries()){const e=o.PERFIL.morde(sp.id),c=J[e.cena]=J[e.cena]||{sp:0,t:[],n:0,ok:0,mot:{},F:[],roubo:0};c.sp++;let veio=0;const mov=Object.entries(e.mov).filter(x=>x[0]!='rapido').sort((a,b)=>b[1]-a[1])[0][0],F=(e.boca[0]+e.boca[1])/2;
  for(let k=0;k<4;k++){const R=sorte(i*977+k*31),M=MORDIDA(R),kg=sp.kg[0]+(sp.kg[1]-sp.kg[0])*R()**1.6,fundo=8,alvo=e.fundo?fundo:fundo*lim((e.fx[0]+e.fx[1])/2,.12,.9),q={prof:alvo,fundo,vy:0,vh:0,barulho:0,isca:sp.b[0],vis:.15,mare:.5,luz:.45,lugar:{mangue:.2,pedra:.3,canal:.3},onda:.1,ondaT:3,apetite:1};
   M.povoa([{sp:sp.id,kg},{sp:sp.id,kg:kg*.8},{sp:sp.id,kg:kg*.6}]);M.caiu({forca:.2,prof:fundo});let t=0,d=0,pico=0,viu=0,c0=0,p=2;
   for(;t<160;t+=H){if(mov=='arrasto')q.vh=.2;else if(mov=='lento')q.vh=.35;else if(mov=='toques'){c0+=H;if(c0<.32){q.vy=.55;q.vh=.1}else if(q.prof<alvo){q.vy=-.3;q.vh=.03}else{q.vy=0;q.vh=.02;if(c0>p){c0=0;p=1.5+R()*1.4}}q.prof=Math.min(alvo,q.prof-q.vy*H)}else q.vh=.02;
    const r=M.passo(H,q);if(!isFinite(r.puxa+r.lado+r.peso)||r.puxa<0||r.puxa>14.01||Math.abs(r.lado)>1)mal++;if(!r.falso&&r.st!='nada'&&r.st!='ronda')pico=Math.max(pico,r.puxa);
    if(r.st=='belisca'&&!r.falso&&!viu)viu=t;if(r.st=='leva'){if(!viu)viu=t;if((d+=H)>=.25){const x=M.fisga(F);c.n++;if(x.ok){c.ok++;veio=1}else c.mot[x.motivo]=(c.mot[x.motivo]||0)+1;break}}if(r.roubou){c.roubo++;M.caiu({forca:.2,prof:fundo})}}
   c.t.push(viu||160);if(viu)c.F.push(pico)}if(!veio)nunca.push(sp.id)}
 console.log('AS OUTRAS '+L.length+' ESPÉCIES, 4 vezes cada, com a isca e o movimento de que gostam');console.log('  '+col('cena',12)+dir('espécies',9)+dir('espera 10/50/90%',20)+dir('força na linha',18)+dir('prende',8)+dir('isca roubada',14));
 for(const k in J){const c=J[k];console.log('  '+col(k,12)+dir(c.sp,9)+dir([.1,.5,.9].map(x=>f(quantil(c.t,x),0)).join('/')+' s',20)+dir(f(quantil(c.F,.05))+' a '+f(quantil(c.F,.95))+' N',18)+dir(pc(c.ok/c.n),8)+dir(c.roubo,14));
  confere(quantil(c.t,.5)>=5&&quantil(c.t,.5)<=45,k+': metade morde entre 5 e 45 s');confere(c.ok/c.n>=.8,k+': o bom prende 80% ou mais')}
 confere(!mal,'nenhuma força quebrada nas outras espécies');confere(nunca.length<=L.length*.03,'quase todas vieram ao menos uma vez (faltou '+(nunca.join(', ')||'nenhuma')+')');confere(J.belisca.roubo>J.belisca.n*.08,'o beliscador rouba a isca');
 // cardume: um saiu da água, o próximo já está em cima da isca
 {const T=[];for(let k=0;k<60;k++){const M=MORDIDA(sorte(k*37)),q={prof:2,fundo:6,vy:-.3,vh:.05,isca:'massa',vis:.3,mare:.5,luz:.8,lugar:{},onda:.1,ondaT:3,apetite:1};M.povoa([{sp:'sardinha',kg:.08},{sp:'sardinha',kg:.1},{sp:'sardinha',kg:.12}]);M.caiu({forca:.2,prof:4,junto:'sardinha'});let t=0;for(;t<60;t+=H){const r=M.passo(H,q);if(r.st=='leva')break}T.push(t)}console.log('  cardume junto: morde em '+[.1,.5,.9].map(x=>f(quantil(T,x))).join('/')+' s');confere(quantil(T,.5)<4.5&&quantil(T,.9)<8,'o cardume morde logo em seguida')}
 // gente comum: a água misturada de verdade de cada lugar, isca comum e um jeito só de trabalhar a isca, certo ou errado. Mesma população de pesca.js (moradores e visita)
 {const ENVS=o.ENVS,E2=o.ESPECIES,lug={mangue:0,pedra:.4,canal:.4},T={};console.log('GENTE COMUM, com camarão e sem saber quem está embaixo: espera até a primeira mordida (10/50/90%) e quanto fica sem nada em 150 s');
  for(const mov of['parada','toques','lento']){const todos=[];let nada=0;for(const[e,E]of ENVS.entries()){const fundo=E.pf||8,l=E.pf?E2.real(E,fundo):undefined,quem=y=>{const q=E2.naAgua({env:e,noite:false,chuva:0,fundo:false,...(l?{lamina:l,...(y===undefined?{}:{y:Math.min(l,E2.real(E,y))})}:{})}),sp=q.length&&E2.escolhe(q);return sp?{sp:sp.id,kg:E2.peso(sp,E2.sorteia()),env:e}:null};if(!E2.naAgua({env:e,noite:false,chuva:0,fundo:false,lamina:l}).length)continue;
    for(let k=0;k<10;k++){const R=sorte(e*977+k*31+7),M=MORDIDA(R),alvo=mov=='lento'?fundo*.45:fundo,vs=.8*(1+Math.max(0,fundo-12)/12),q={prof:.1,fundo,vy:-.8,vh:.05,barulho:0,isca:'camarao',vis:.3,mare:.5,luz:.6,lugar:lug,onda:.1,ondaT:3,apetite:1};let P=[];const n=3+Math.round(2.4*R()+.4);for(let i=0;i<n;i++){const p=quem();if(p)P.push(p)}M.povoa(P);M.caiu({forca:.2,prof:.1});let t=0,vi=8+8*R(),c0=0,p=2;
     for(;t<150;t+=H){if(q.prof<alvo&&t<alvo/vs+1){q.prof=Math.min(alvo,q.prof+vs*H)}else if(mov=='lento'){q.vy=0;q.vh=.35}else if(mov=='toques'){c0+=H;q.vh=.03;if(c0<.32)q.vy=.55;else if(q.prof<alvo)q.vy=-.3;else{q.vy=0;if(c0>p){c0=0;p=1.5+R()*1.4}}q.prof=Math.min(alvo,q.prof-q.vy*H)}else{q.vy=0;q.vh=.02}
      if((vi-=H)<0){vi=14+12*R();const v=quem(q.prof);if(v){P=M.peixes.map(f=>({sp:f.sp,kg:f.kg,env:e,fuga:null}));if(P.length>5)P.shift();M.povoa([...P,{...v,y:q.prof/fundo}])}}const r=M.passo(H,q);if((r.st=='leva'||r.st=='belisca')&&!r.falso)break}
     if(t>=150)nada++;todos.push(t)}}
   console.log('  '+col(mov,10)+[.1,.5,.9].map(x=>f(quantil(todos,x),0)).join('/')+' s, sem nada '+pc(nada/todos.length));confere(quantil(todos,.5)<=55,mov+': gente comum espera menos de 55 s na metade das vezes');confere(nada/todos.length<=.15,mov+': no máximo 15% das esperas passam de 150 s')}}
 delete global.PERFIL}

// ---------- 8. Quatro mordidas, quatro respostas ----------
// a mesma mordida com a resposta certa e com o reflexo de sempre (dar o puxão). longe e folga vêm de pesca.js; aqui a sobra é contada à mão
{const N2=Math.max(60,N>>1),Q0={fundo:9,vy:0,barulho:0,vis:.15,mare:.5,luz:.6,lugar:{mangue:.6,pedra:.3,canal:.3},onda:.1,ondaT:3,apetite:1.3};
 // joga(r,est): o que a mão faz neste passo: {rec: m/s recolhidos, F: puxão}
 const joga=(quer,q0,mao,sp='robalo',kg=5)=>{let ok=0,n=0,mot={},firme=0,tempo=0;for(let i=0;n<N2&&i<N2*14;i++){const R=sorte(i*7919+3),M=MORDIDA(R),e=ESP[sp],q={...Q0,prof:e.fundo?9:4,vh:.35,isca:'camarao',longe:15,...q0};M.povoa([1,.9,.8,.7].map(k=>({sp,kg:kg*k})));M.caiu({forca:.1,prof:9});let sob=0,st={t:0,d:0},viu=0;
   for(let t=0;t<90;t+=H){q.folga=sob;const r=M.passo(H,q);if(!viu&&quer(r)){viu=1;n++}if(!viu){if(r.st=='leva'||r.st=='belisca'&&!r.falso)break;continue}st.t+=H;if(r.fisgou){ok++;firme+=r.fisgou.firme;tempo+=st.t;break}const a=mao(r,st)||{};q.rec=a.rec||0;sob=Math.max(0,sob+(r.vem-q.rec)*H);if(a.F){const x=M.fisga(a.F);if(x.ok){ok++;firme+=x.firme;tempo+=st.t;break}mot[x.motivo]=(mot[x.motivo]||0)+1;if(x.motivo!='folga')break}if(r.sinal&&r.sinal.k=='cospe'){mot.cuspiu=(mot.cuspiu||0)+1;break}}}
  return{p:ok/n,n,firme:firme/(ok||1),t:tempo/(ok||1),mot}};
 const diz=(n,o)=>{console.log('  '+col(n,52)+dir(pc(o.p),5)+'  firme '+f(o.firme,2)+'  em '+f(o.t)+' s  '+Object.entries(o.mot).map(([k,v])=>k+' '+v).join(', '));return o},puxa=F=>(r,s)=>r.st=='leva'?(s.d+=H)>.25?{F}:{}:{},leva=r=>r.st=='leva';
 console.log('QUATRO MORDIDAS que pedem respostas diferentes ('+N2+' de cada)');
 const A=diz('vem para o barco: recolher a sobra e então puxar',joga(r=>r.vem>0,{},(r,s)=>r.st=='leva'?puxa(.9)(r,s):s.t>.7?{rec:1.6}:{})),B=diz('vem para o barco: puxar assim que a linha amolece',joga(r=>r.vem>0,{},(r,s)=>s.t>1.4&&!s.f?(s.f=1,{F:.9}):{})),B2=diz('vem para o barco: achar que perdeu e esperar',joga(r=>r.vem>0,{},()=>({})));
 confere(A.p>.8&&B.p<.15&&B2.p<.05,'quem recolhe a sobra reencontra o peso');
 const C=diz('metal tomado andando: continuar recolhendo',joga(leva,{isca:'colher',vh:.6,rec:1},()=>({rec:1.2}))),C2=diz('metal tomado andando: parar a mão',joga(leva,{isca:'colher',vh:.6},()=>({}))),C3=diz('metal tomado andando: puxar',joga(leva,{isca:'colher',vh:.6},puxa(.85)));confere(C.p>.9&&C2.p<.05&&C3.p>.9&&C3.firme>C.firme,'no metal a mão já prende, e o puxão prende melhor');
 const D=diz('anzol circular: recolher devagar e sem parar',joga(leva,{anzol:1},()=>({rec:.7}))),D2=diz('anzol circular: dar o puxão',joga(leva,{anzol:1},puxa(.9))),D3=diz('anzol circular: recolher no máximo',joga(leva,{anzol:1},()=>({rec:2.6})));confere(D.p>.85&&D.firme>.85&&D2.p<.05&&D3.p<.1,'o circular quer força que cresce devagar');
 const E=diz('isca natural beliscada: esperar e puxar',joga(r=>r.st=='belisca'&&!r.falso,{fundo:5,prof:5,vh:.2,lugar:{mangue:0,pedra:.3,canal:.5}},puxa(.7),'corvina',2)),E2=diz('isca natural beliscada: puxar no primeiro toque',joga(r=>r.st=='belisca'&&!r.falso,{fundo:5,prof:5,vh:.2,lugar:{mangue:0,pedra:.3,canal:.5}},(r,s)=>s.t>.25?{F:.7}:{},'corvina',2));confere(E.p>.85&&E2.p<.25,'no belisco vale esperar');
 // seguir sem tocar: aparece atrás da isca, some sem força na linha, e mudar o ritmo decide mais gente
 const segue=(mov)=>{let seg=0,mord=0,puxou=0,n=0;for(let i=0;i<N2*2;i++){const R=sorte(i*131+9),M=MORDIDA(R),q={...Q0,prof:2.5,fundo:7,vh:.45,isca:'camarao',longe:20};M.povoa([4,3,6].map(kg=>({sp:'robalo',kg})));M.caiu({forca:.1,prof:7});let viu=0;for(let t=0;t<60&&(!viu||t<viu+7);t+=H){if(mov)q.vh=t%2.4<.6?.03:.55;const r=M.passo(H,q);if(r.segue){if(!viu){viu=t||H;seg++}if(r.puxa>.35&&r.st!='leva'&&!r.falso)puxou++}if(r.st=='leva'){if(viu)mord++;break}}n++}return{seg:seg/n,mord:mord/(seg||1),puxou}};
 const S0=segue(0),S1=segue(1);console.log('  seguem a isca: '+pc(S0.seg)+' das passadas; mordem nos 7 s seguintes '+pc(S0.mord)+' com o ritmo igual e '+pc(S1.mord)+' com pausas');confere(S0.seg>.2&&!S0.puxou&&S1.mord>S0.mord,'quem segue não aparece na linha, e quebrar o ritmo decide');
 // isca passando por cima do peixe de fundo: a água mostra onde ele está
 {const conta=prof=>{let b=0,n=0;for(let i=0;i<40;i++){const M=MORDIDA(sorte(i*53)),q={...Q0,fundo:7,prof,vh:.02,isca:'camarao'};M.povoa([1,2,3].map(kg=>({sp:'corvina',kg})));M.caiu({forca:.1,prof:7});for(let t=0;t<40;t+=H){const r=M.passo(H,q);if(r.sinal){if(r.sinal.k=='bolha')b++;n++}if(r.st=='leva')break}}return b/n},alto=conta(1.5),certo=conta(7);console.log('  isca alta demais para a corvina: '+pc(alto)+' dos sinais são bolhas do fundo (na altura certa, '+pc(certo)+')');confere(alto>.6,'a água mostra que o peixe está embaixo')}}

// ---------- 9. Seca injusta ----------
// dez arremessos seguidos de 45 s no mesmo lugar, sem saber nada: os mesmos moradores e quem passa. Conta contato, não captura: mordida de verdade ou focinhada.
// Cada lugar roda duas vezes com a mesma sorte, sem e com a focinhada. Nos quatro lugares mais secos a meta é própria e as séries são mais. FOLGA é o erro do sorteio com tão poucas; com 8.000 arremessos por lugar saiu Ártico 50%, Alto-mar 43%, Costa do Brasil 37% e Rio 28%
{const fs=require('fs'),o=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+['dados.js','especies.js','perfis.js'].map(a=>fs.readFileSync(__dirname+'/../'+a,'utf8').replace(/^if\(typeof module.*$/m,'')).join('\n')+';return{PERFIL,ESPECIES,ENVS}')();global.PERFIL=o.PERFIL;
 const E2=o.ESPECIES,L=[],FO=MORDIDA.FOCINHO,k0=FO.k,acaso=Math.random,h=1/60,META={rio:.3,mar:.45,costa:.45,artico:.5},FOLGA=.04,conta=[{},{}],tempo=[0,0];let longe=0,focos=0,pior=0,alem=0,series=0;
 console.log('SECA: em 10 arremessos de 45 s no mesmo lugar, com isca parada e sem saber nada, quantos ficam sem nenhum contato (sem a focinhada -> com ela)');
 for(const[e,E]of o.ENVS.entries()){const fundo=E.pf||8,l=E.pf?E2.real(E,fundo):undefined,bom=y=>E2.naAgua({env:e,noite:false,chuva:0,fundo:false,...(l?{lamina:l,...(y===undefined?{}:{y:Math.min(l,E2.real(E,y))})}:{})}),quem=y=>{const q=bom(y),sp=q.length&&E2.escolhe(q);return sp?{sp:sp.id,kg:E2.peso(sp,E2.sorteia()),env:e}:null};if(!bom().length)continue;
  const v=[0,0],mord=[0,0],ns=META[E.id]?40:12;let mx=0;
  for(const com of[0,1]){FO.k=com?k0:0;for(let k=0;k<ns;k++){const R=sorte(e*131+k*17+1);Math.random=sorte(e*977+k*31+5);const M=MORDIDA(R),vs=.8*(1+Math.max(0,fundo-12)/12),casa=[];for(let i=0;i<3+Math.round(2.4*R()+.4);i++){const p=quem();if(p)casa.push(p)}let seg=0,mq=0;
    for(let a=0;a<10;a++){const alvo=a%3==1?fundo*.5:fundo,q={prof:.1,fundo,vy:-.8,vh:.05,barulho:0,isca:/baia|mangue|lago|rio/.test(E.id)?'minhoca':'sardinha',vis:.4,mare:.5,luz:.6,lugar:{mangue:.1,pedra:.3,canal:.4},onda:.1,ondaT:3,apetite:1};M.povoa(casa);M.caiu({forca:.2,prof:.1});let vi=8+8*R(),toque=0,foc=0,t=0;
     for(;t<45&&!toque;t+=h){if(q.prof<alvo){q.prof=Math.min(alvo,q.prof+vs*h)}else{q.vy=0;q.vh=.02}if((vi-=h)<0){vi=14+12*R();const v=quem(q.prof);if(v){let P=M.peixes.map(f=>({sp:f.sp,kg:f.kg,env:e,fuga:null}));if(P.length>5)P.shift();M.povoa([...P,{...v,y:q.prof/fundo}])}}
      const perto=M.peixes.some(f=>f.vem&&f.d<1.5),r=M.passo(h,q);if(!r.falso&&(r.st=='leva'||r.st=='belisca'))toque=1;if(r.sinal){const s=r.sinal.k;conta[com][s]=(conta[com][s]||0)+1;if(s=='focinho'){foc=1;focos++;if(!perto)longe++}}}
     tempo[com]+=t;if(!toque)mord[com]++;if(toque||foc)seg=0;else{v[com]++;mq=Math.max(mq,++seg)}}
    if(com){series++;mx=Math.max(mx,mq);if(mq>6)alem++}}}
  pior=Math.max(pior,mx);L.push({n:E.n,id:E.id,v0:v[0]/ns/10,v:v[1]/ns/10,m0:mord[0]/ns/10,m:mord[1]/ns/10,mx})}
 FO.k=k0;Math.random=acaso;L.sort((a,b)=>b.v-a.v);for(const x of L)console.log('  '+col(x.n,26)+'sem contato '+dir(pc(x.v0),4)+' -> '+dir(pc(x.v),4)+', maior seca '+x.mx+(META[x.id]?'   (meta até '+pc(META[x.id])+')':''));
 const med=k=>L.reduce((a,x)=>a+x[k],0)/L.length,mar=c=>['bolha','anel','sombra'].reduce((a,k)=>a+(conta[c][k]||0),0)/tempo[c]*60;
 console.log('  média '+pc(med('v0'))+' -> '+pc(med('v'))+' | sem mordida de verdade '+pc(med('m0'))+' -> '+pc(med('m'))+' | '+f(focos/tempo[1]*60)+' focinhada por minuto | bolha, aro e sombra por minuto '+f(mar(0))+' -> '+f(mar(1))+' | mais de 6 vazios seguidos em '+alem+' de '+series+' séries');
 confere(med('v')<=.33,'na média, até 33% dos arremessos de quem não sabe nada ficam sem contato ('+pc(med('v'))+')');for(const x of L)if(META[x.id])confere(x.v<=META[x.id]+FOLGA,x.n+': sem contato até '+pc(META[x.id])+' ('+pc(x.v)+')');
 confere(L.every(x=>x.v<=.6),'nenhum lugar deixa mais de 6 em cada 10 arremessos vazios');confere(alem<=series*.02,'seca de mais de 6 arremessos só em até 2% das séries ('+alem+' de '+series+', a maior com '+pior+')');
 confere(Math.abs(med('m')-med('m0'))<=.04,'a focinhada não muda a dificuldade: mordida de verdade a até 4 pontos ('+pc(med('m0'))+' e '+pc(med('m'))+')');confere(focos>200&&!longe,'focinhada só com peixe que veio a menos de 1,5 m ('+longe+' de '+focos+' sem)');
 confere(Math.abs(mar(1)/mar(0)-1)<.08,'a focinhada não esconde a bolha, o aro e a sombra dos outros');
 // o toque serve de detector? Lugares com 0 a 6 peixes, 20 s para trocar de lugar. Um só olha o relógio; o outro larga o lugar se ninguém tocou na isca até certa hora. Conta mordida por hora
 {const regra={relogio:[[45,45],[90,90],[150,150]],toque:[[20,90],[30,120],[40,150],[50,150]]},N=150;for(const id of['baia','lago','rio']){const e=o.ENVS.findIndex(x=>x.id==id),E=o.ENVS[e],fundo=E.pf||8,R2={};
   for(const[n,L2]of Object.entries(regra)){R2[n]=0;for(const[sem,com]of L2){let T=0,B=0;for(let i=0;i<N;i++){const R=sorte(i*131+e*977+9);Math.random=sorte(i*77+e*31+3);const M=MORDIDA(R),casa=[];for(let j=Math.floor(R()*7);j>0;j--){const sp=E2.escolhe(E2.naAgua({env:e,noite:false,chuva:0,fundo:false}));if(sp)casa.push({sp:sp.id,kg:E2.peso(sp,E2.sorteia()),env:e})}
      const q={prof:.1,fundo,vy:-.8,vh:.05,barulho:0,isca:'minhoca',vis:.4,mare:.5,luz:.6,lugar:{mangue:.1,pedra:.3,canal:.4},onda:.1,ondaT:3,apetite:1};M.povoa(casa);M.caiu({forca:.2,prof:.1});let t=0,tocou=0;for(;t<(tocou?com:sem);t+=h){if(q.prof<fundo)q.prof=Math.min(fundo,q.prof+.8*h);else{q.vy=0;q.vh=.02}const r=M.passo(h,q);if(r.sinal&&r.sinal.k=='focinho')tocou=1;if(!r.falso&&(r.st=='leva'||r.st=='belisca')){B++;break}}T+=t+20}R2[n]=Math.max(R2[n],B/T*3600)}}
   Math.random=acaso;confere(R2.toque<=R2.relogio*1.12,E.n+': trocar de lugar porque ninguém tocou na isca não rende mais que olhar o relógio ('+Math.round(R2.toque)+' e '+Math.round(R2.relogio)+' mordidas por hora)')}}
 delete global.PERFIL}

// ---------- 9b. A focinhada ----------
// um toque só, fraco, que não é mordida: a linha não diz que mordeu, e quem puxa nessa hora fica sem nada e espanta o peixe
{const FO=MORDIDA.FOCINHO,roda=(sp,mov,o,T,puxa)=>{const S=[];for(let i=0;i<40;i++){const{M,a}=comeco(sp,mov,811+i*7919,{onda:0,lugar:{},...o}),n=new Map();let ult=-99,g=null;for(let t=0;t<T;t+=H){const q=a(),r=M.passo(H,q),mordeu=!r.falso&&(r.st=='belisca'||r.st=='leva');
    if(r.sinal&&r.sinal.k=='focinho'){const p=M.peixes.find(x=>x.a===r.sinal.a)||{};n.set(p,(n.get(p)||0)+1);g={t,d:0,F:0,st:r.st,falso:r.falso,gap:t-ult,vy:q.vy,sig:r.sinal,p,segue:r.segue===p,n:n.get(p),depois:0};ult=t;S.push(g);if(puxa){g.x=M.fisga(.9);g.d1=p.d;break}}
    if(g&&t-g.t<.14&&!r.falso&&!mordeu){if(r.puxa>.02)g.d=t-g.t+H;g.F=Math.max(g.F,r.puxa)}if(mordeu){if(g&&t-g.t<15)g.depois=1;break}}}return S};
 const A=[['corvina','parada'],['robalo','parada'],['miraguaia','parada'],['corvina','toques']].flatMap(([s,m])=>roda(s,m,{},90)),F=A.filter(x=>x.d).map(x=>x.F),D=A.filter(x=>x.d).map(x=>x.d);
 console.log('FOCINHADA ('+A.length+' medidas): '+f(Math.min(...F),2)+' a '+f(Math.max(...F),2)+' N por '+f(Math.min(...D),2)+' a '+f(Math.max(...D),2)+' s; em '+pc(A.filter(x=>x.depois).length/A.length)+' das vezes uma mordida vem em até 15 s');
 confere(A.length>60&&F.every(x=>x>=.27&&x<=.91)&&D.every(x=>x>=.04&&x<=.125),'focinhada: de 0,3 a 0,9 N por 0,06 a 0,1 s');confere(A.every(x=>(x.st=='ronda'||x.st=='nada')&&!x.falso),'focinhada não conta como mordida nem como mordida falsa');
 confere(A.every(x=>x.gap>=FO.gap),'duas focinhadas nunca ficam juntas como a batidinha da corvina');confere(A.every(x=>x.n<=FO.n),'no máximo '+FO.n+' por peixe em cada arremesso');confere(A.every(x=>x.p.sp&&x.sig.d<1&&x.sig.kg===x.p.kg),'quem encosta é um peixe da lista e está na isca');confere(A.every(x=>x.vy>-.4),'com a isca descendo ninguém encosta');
 const P=roda('corvina','parada',{},90,1);confere(P.length>20&&P.every(x=>!x.x.ok&&x.x.motivo=='nada')&&P.filter(x=>x.d1>2).length>P.length*.8,'puxar na focinhada não prende e espanta quem estava ali ('+P.filter(x=>x.d1>2).length+' de '+P.length+')');
 const V=roda('robalo','deriva',{},60);confere(V.length>10&&V.some(x=>x.segue),'à deriva com o barco a isca também é cheirada, até por quem a acompanha ('+V.length+' vezes)');confere(!roda('robalo','recolhe',{},60).length,'isca que a manivela traz é seguida, não focinhada');confere(!roda('corvina','parada',{n:0},120).length,'sem peixe, nenhuma focinhada');for(const i of Object.keys(FO.sem))confere(!roda('corvina','parada',{isca:i},60).length,'nenhuma focinhada com '+i)}

// ---------- 9c. Isca viva ----------
// A água misturada de cada lugar, com quem passa por perto (visita, pesca.js): até a tomada, o nervoso antes dela e três jeitos de fisgar
{const fs=require('fs'),o=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+['dados.js','especies.js','perfis.js'].map(a=>fs.readFileSync(__dirname+'/../'+a,'utf8').replace(/^if\(typeof module.*$/m,'')).join('\n')+';return{PERFIL,ESPECIES,ENVS,RMUL}')();global.PERFIL=o.PERFIL;
 const E2=o.ESPECIES,VI=MORDIDA.VIVA,acaso=Math.random,h=1/60,preco=s=>s.v*o.RMUL[s.r],medio=e=>{let a=0,t=0;for(const noite of[false,true])for(const[s,w]of E2.naAgua({env:e,noite,fundo:e==6,modos:['pesca']})){a+=w*preco(s);t+=w}return a/t},T=[],antes=[],GE={iniciante:{n:0,ok:0,mot:{},F:[]},'iniciante, anzol circular':{n:0,ok:0,mot:{},F:[]},'quem espera ele virar':{n:0,ok:0,mot:{},F:[]}},nomes=Object.keys(GE);const cham=[0,0,0];let nada=0,menor=0,falso=0,treme=0,tot=0,ner=0;
 const q0=(fundo,kg,x)=>({prof:fundo*.45,fundo,vy:0,vh:.02,rec:0,folga:0,longe:12,barulho:0,isca:'viva',viva:{kg,vida:1,costas:0},vis:.3,mare:.5,luz:.6,lugar:{mangue:.1,pedra:.3,canal:.4},onda:.1,ondaT:3,apetite:1,...x});
 for(const[iK,kg]of[.03,.1,.3].entries())for(const[e,E]of o.ENVS.entries()){const fundo=E.pf||8,l=E.pf?E2.real(E,fundo):undefined,agua_=y=>E2.naAgua({env:e,noite:false,chuva:0,fundo:false,...(l?{lamina:l,...(y===undefined?{}:{y:Math.min(l,E2.real(E,y))})}:{})}),come=([p])=>MORDIDA.gosta(p.id,e,'viva')>=VI.gosto&&p.kg[1]>=kg*VI.vezes;if(!agua_().some(come))continue;const md=medio(e);
  for(let k=0;k<9;k++){const R=sorte(e*131+k*17+iK*7919+1);Math.random=sorte(e*977+k*31+iK+5);const novo=(y,so)=>{let b=agua_(y);if(so)b=b.filter(come);if(b.length)for(let i=0;i<12;i++){const sp=E2.escolhe(b),w=sp?E2.peso(sp,E2.sorteia()):0;if(sp&&(!so||w>=kg*VI.vezes)){if(so){cham[0]++;if(R()>MORDIDA.raro(preco(sp),md))return null;cham[1]++;cham[2]+=preco(sp)/md}return{sp:sp.id,kg:w,env:e}}}return null},
    M=MORDIDA(R),P=[],g=nomes[k%3],G_=GE[g],q=q0(fundo,kg,{anzol:g.includes('circular')?1:0});for(let i=0;i<4;i++){const p=novo();if(p)P.push(p)}M.povoa(P);M.caiu({forca:.2,prof:.1});let vi=8+8*R(),t=0,n0=-1,quando=-1,fim=0,tomou=0,perto_=9,virou=0;const espera_=g=='quem espera ele virar',reage=espera_?.3+.9*R():1+2.4*R();
    for(;t<320&&!fim;t+=h){q.viva.vida=Math.max(0,1-t/480);if((vi-=h)<0){vi=14+12*R();const v=R()<VI.chama&&novo(q.prof,1)||novo(q.prof);if(v){const L=M.peixes.map(f=>({sp:f.sp,kg:f.kg,env:e,fuga:null}));if(L.length>5)L.shift();M.povoa([...L,{...v,y:q.prof/fundo}])}}
     // quem é novato recolhe devagar, mas larga a manivela de vez em quando
     q.rec=tomou&&q.anzol&&t>quando+reage&&(t*1.3+k)%2.6>.5?.55+.4*R():0;const r=M.passo(h,q),f=M.peixes.reduce((a,p)=>p.vem&&p.kg>=kg*VI.vezes&&MORDIDA.gosta(p.sp,e,'viva')>=VI.gosto?Math.min(a,p.d):a,99);tot+=h;perto_=f<=VI.d?0:perto_+h;
     // quem foge leva um instante para sair da conta: a isca sossega em menos de 2 s
     if(r.nervo>.02){ner+=h;if(perto_>2)falso+=h;if(n0<0)n0=t}
     if(r.st=='belisca'&&!r.falso&&!tomou){tomou=1;quando=t;T.push(t);if(n0>=0)antes.push(t-n0);if(r.nervo>0)treme++;const p=M.peixes.find(p=>p.vem&&p.d<=.8&&p.kg>=kg*VI.vezes);if(!p)menor++}
     if(r.nervo<=.02&&!tomou)n0=-1;
     if(r.st=='leva'&&!r.falso&&!virou)virou=t;
     if(r.fisgou&&r.fisgou.ok){G_.n++;G_.ok++;G_.F.push(r.fisgou.firme);if(r.fisgou.kg<kg*VI.vezes)menor++;fim=1}
     else if(tomou&&!q.anzol&&t>(espera_?virou||1e9:quando)+reage){const x=M.fisga(g=='iniciante'?.5+.8*R():M.certa);if(x.ok){G_.n++;G_.ok++;G_.F.push(x.firme);if(x.kg<kg*VI.vezes)menor++;fim=1}else if(r.st=='belisca'||r.st=='leva'||x.motivo!='nada'){G_.mot[x.motivo]=(G_.mot[x.motivo]||0)+1;if(!M.peixes.some(p=>p.volta&&p.ja)){G_.n++;fim=1}else{tomou=virou=0;quando=-1}}}
     else if(tomou&&t>quando+40){G_.n++;G_.mot.cuspiu=(G_.mot.cuspiu||0)+1;fim=1}}
    if(!T.length||quando<0&&!fim){T.push(320);nada++}}}
 Math.random=acaso;const m=quantil(T,.5),a=quantil(antes,.5);
 console.log('ISCA VIVA: até a tomada '+[.1,.5,.9].map(x=>f(quantil(T,x),0)).join('/')+' s, sem nada em 320 s '+pc(nada/T.length)+' | treme de medo '+[.1,.5,.9].map(x=>f(quantil(antes,x),0)).join('/')+' s antes dela e '+pc(ner/tot)+' do tempo todo');
 for(const g of nomes){const G_=GE[g];console.log('  '+col(g,28)+'prende '+dir(pc(G_.ok/G_.n),4)+' de '+dir(G_.n,3)+', firmeza '+f(G_.F.reduce((a,b)=>a+b,0)/(G_.F.length||1),2)+(Object.keys(G_.mot).length?' | perdas: '+Object.entries(G_.mot).map(([k,v])=>k+' '+v).join(', '):''))}
 confere(m>=70&&m<=110,'isca viva: metade das tomadas entre 70 e 110 s ('+f(m,0)+')');console.log('  dos que a isca chamou, '+pc(cham[1]/cham[0])+' vieram; por chamado, valem em média '+f(cham[2]/cham[0],1)+' vez o peixe médio do lugar');confere(cham[2]/cham[0]<=2.5,'a isca viva não enche a água de peixe caro: por chamado, até 2,5 vezes o peixe médio (sem VIVA.caro eram 4)');confere(!menor,'nenhum peixe menor que '+VI.vezes+' vezes a isca');confere(!falso,'só treme de medo com caçador a menos de '+VI.d+' m');confere(!treme,'o tremor para na hora em que ela é tomada');confere(a>=6&&a<=25,'o nervoso dá tempo de se preparar ('+f(a,0)+' s na metade das vezes)');
 {const c=GE['iniciante, anzol circular'],b=GE['quem espera ele virar'],i=GE.iniciante;confere(c.ok/c.n>=.7,'iniciante com anzol circular prende 70% ou mais');confere(b.ok/b.n>=.9&&b.F.every(x=>x>=.85),'quem espera ele virar prende 90% e firme');confere(i.ok/i.n<b.ok/b.n,'a pressa perde peixe')}
 // só peixe que não serve por perto: nem nervoso nem tomada. Sem ninguém, também não
 for(const[n,l]of[['miúdo demais',[{sp:'robalo',kg:.9},{sp:'robalo',kg:.5}]],['que não come peixe',[{sp:'corvina',kg:9},{sp:'corvina',kg:5}]],['nenhum',[]]]){let x=0;for(let k=0;k<12;k++){const M=MORDIDA(sorte(k*71+3)),q=q0(4,.1);M.povoa(l);M.caiu({forca:.1,prof:.1});for(let t=0;t<90;t+=h){const r=M.passo(h,q);if(r.nervo>0||!r.falso&&(r.st=='belisca'||r.st=='leva'))x++}}confere(!x,'isca viva com peixe '+n+': calma e ninguém toma')}
 // a mão certa em cada hora da tomada, uma por uma
 {const S_={antes:[0,0,0],depois:[0,0,0],fundo:[0,0,0]},volta=[0,0];for(const k of Object.keys(S_))for(let i=0;i<150;i++){const M=MORDIDA(sorte(i*53+7)),q=q0(4,.1);M.povoa([{sp:'robalo',kg:2+i%7}]);M.caiu({forca:.1,prof:.1});let t=0,c=0;for(;t<300;t+=h){const r=M.passo(h,q);if(r.falso)continue;if(r.st=='belisca')c+=h;if(k=='antes'?c>.5:r.st=='leva'&&(k=='depois'||(M._u=(M._u||0)+h)>VI.fundo+.3)){const x=M.fisga(.8);S_[k][0]++;if(x.ok){S_[k][1]++;S_[k][2]+=x.firme;if(!!x.fundo!=(k=='fundo'))S_[k][3]=1}else if(k=='antes'){volta[0]++;for(let u=0;u<60;u+=h)if(M.passo(h,q).st=='belisca'){volta[1]++;break}}break}}}
  const w=k=>S_[k][1]/S_[k][0],z=k=>S_[k][2]/S_[k][1];console.log('  puxar antes de ele virar prende '+pc(w('antes'))+' (firmeza '+f(z('antes'),2)+') e ele volta '+pc(volta[1]/volta[0])+' | depois '+pc(w('depois'))+' ('+f(z('depois'),2)+') | tarde '+pc(w('fundo'))+' ('+f(z('fundo'),2)+')');
  confere(w('antes')>.38&&w('antes')<.62&&z('antes')<=.31,'puxar cedo: metade das vezes sai da boca, e a outra metade prende mal');confere(volta[1]/volta[0]>.8,'ele volta uma vez');confere(w('depois')==1&&z('depois')>=.85&&w('fundo')==1,'depois de engolir, todo puxão prende');confere(!S_.depois[3]&&!S_.fundo[3]&&!S_.antes[3],'só quem espera demais pega no fundo da garganta')}
 delete global.PERFIL}

// ---------- 9d. Jig ----------
// Gente de mentira com o metal embaixo do barco: solta, para na altura e dá toques de meio metro. reage: segundos depois da batida em que a mão levanta; sem ele, a pessoa só segue o próprio compasso
{const fs=require('fs'),o=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+['dados.js','especies.js','perfis.js'].map(a=>fs.readFileSync(__dirname+'/../'+a,'utf8').replace(/^if\(typeof module.*$/m,'')).join('\n')+';return{PERFIL,ESPECIES,ENVS,FISH}')();global.PERFIL=o.PERFIL;
 const JG=MORDIDA.JIG,acaso=Math.random,E2=o.ESPECIES,lugares=['recife','costa','caribe','indico','mar','norte'].map(i=>o.ENVS.findIndex(e=>e.id==i));
 const joga=(s,P)=>{const R=sorte(s),M=MORDIDA(R),e=lugares[s%lugares.length],F=P.fundo||14,alt=.5,base=(P.ea??.5)*F,reg=()=>Math.max(1,P.dt*(1+P.ru*(R()+R()+R()-1.5)*1.15));Math.random=R;let L=P.L;if(!L){const b=E2.naAgua({env:e,noite:false,chuva:0,fundo:true}).filter(([p])=>p.modo=='pesca'&&MORDIDA.gosta(p.id,e,'jig')>.05);L=Array.from({length:4},()=>{const sp=E2.escolhe(b);return{sp:sp.id,kg:E2.peso(sp,E2.sorteia()),env:e,yj:.5+(R()-.5)*.1}})}
  M.povoa(L);M.caiu({forca:.1,prof:.1});const q={prof:.1,fundo:F,vy:0,vh:.02,rec:0,folga:0,longe:3,barulho:0,isca:'jig',vis:.3,mare:.5,luz:.6,lugar:{mangue:.1,pedra:.3,canal:.4},onda:.25,ondaT:3,apetite:1,pe:P.pe||0};let c=0,cai=1,ba=-1,re=0,t0=null,pr=reg()*.5,falso=0,y0=0,vez=1;const o_={};
  for(let t=0;t<(P.max||120);t+=H){if(cai){q.vy=ba>=0?0:-2;if(q.prof>=base&&ba<0){cai=0;c=0}}else{c+=H;const k=c-pr;q.vy=k>=0&&k<.42?alt/.42*Math.PI/2*Math.sin(Math.PI*k/.42):k>=.42&&q.prof<base&&ba<0?-Math.min(alt/.5,(base-q.prof)/H):0}
   q.prof=lim(q.prof-q.vy*H,.1,F);const r=M.passo(H,q);if(r.falso)falso=1;if(r.queda&&q.vy>0)o_.sobe=1;
   if(r.sinal&&(r.sinal.k=='queda'||r.sinal.k=='sobe')){if(t0==null)t0=t;ba=t;o_.k=r.sinal.k;re=P.reage?P.reage[0]+(P.reage[1]-P.reage[0])*R():1e9;if(r.sinal.k=='queda'&&!(y0<q.prof||cai))o_.parado=1;cai=0}y0=q.prof;
   if(ba>=0&&r.st!='leva')ba=-1;
   if(ba>=0&&t-ba>=re||!cai&&c>=pr+P.dt*vez){const f_=M.fisga(.8);if(f_.ok||f_.motivo!='nada')return{t:t0,falso,...o_,...f_};if(ba<0){c=0;pr=0;vez=reg()/P.dt}}}
  return{t:t0,falso,...o_,ok:null}};
 const at={dt:2.2,ru:.18,reage:[.35,.75]},n=Math.max(120,N),roda_=(nome,P)=>{const a=Array.from({length:n},(_,i)=>joga(i*7919+3,P)),T=a.map(x=>x.t??1e3),k=a.filter(x=>x.ok),j={m:quantil(T,.5),vazio:T.filter(t=>t>45).length/n,firme:k.reduce((s,x)=>s+x.firme,0)/(k.length||1),ok:k.length/Math.max(1,a.filter(x=>x.ok!==null).length),a};
  console.log('  '+col(nome,38)+'contato '+dir([.1,.5,.9].map(p=>{const v=quantil(T,p);return v>900?'nada':f(v,0)}).join('/'),14)+' s | vazio em 45 s '+dir(pc(j.vazio),4)+(k.length?' | prende '+pc(j.ok)+', firmeza '+f(j.firme,2):''));return j};
 console.log('JIG: quatro peixes que comem metal, todos na mesma altura, em água de 14 m');
 const A=roda_('atento, na altura deles',at),C=roda_('sem olhar, a cada 1,6 s',{dt:1.6,ru:.06}),C2=roda_('sem olhar, a cada 2,4 s',{dt:2.4,ru:.1}),D=roda_('devagar para reagir (1 a 1,8 s)',{...at,reage:[1,1.8]}),L3=roda_('3 m acima deles',{...at,ea:.5-3.2/14}),PE=roda_('5 m longe do pé da linha',{...at,pe:5}),PA=roda_('metal parado',{...at,dt:1e4}),C3=roda_('sem olhar, compasso solto',{dt:1.5,ru:.7}),C4=roda_('sem olhar, quase ao acaso',{dt:1.9,ru:1}),A2=roda_('atento, mas sem compasso',{...at,ru:.7}),RA=roda_('em 3 m de água',{...at,fundo:3}),V0=roda_('sem peixe que coma metal',{...at,L:[{sp:'tainha',kg:1,env:1},{sp:'tainha',kg:2,env:1}]}),IG=roda_('sempre igual, como máquina',{dt:1.6,ru:0,reage:null});
 const md=b=>b.a.filter(x=>x.k=='queda').length/b.a.filter(x=>x.k).length;
 confere(A.m>=18&&A.m<=32,'jig: contato com cardume embaixo perto de 25 s, até 32 ('+f(A.m,0)+')');for(const[x,t]of[[L3,'fora da altura'],[PE,'longe do pé da linha'],[V0,'sem quem coma metal'],[PA,'metal parado']])confere(x.vazio>=.8,t+': 8 de cada 10 vezes vazio em 45 s');
 confere([C,C2,C3,C4].every(x=>x.firme<=.605),'quem levanta sem olhar prende com firmeza média até 0,6, no compasso ou fora dele');confere(A2.firme>C3.firme+.12,'quem sente a batida ganha dele mesmo com a mão irregular');confere(A.firme>=.8&&A.ok>.95,'quem sente a batida e levanta prende firme');confere(D.firme<A.firme-.1,'demorar prende menos');confere(RA.m>A.m*1.25,'com menos de 4 m de água rende menos');
 confere(Math.abs(md(A)-.7)<.1,'perto de 7 em cada 10 batidas vêm na queda ('+pc(md(A))+')');confere(![A,C,D].some(x=>x.a.some(y=>y.parado||y.sobe)),'na queda a linha para no meio da descida');
 confere(![A,C,L3,V0].some(x=>x.a.some(y=>y.falso=='siri'||y.falso=='onda')),'nada de siri nem de onda no metal');
 // doze toques iguais cansam; um segundo de pausa devolve. Levantar sem peixe não assusta ninguém
 {let a=0,b=0;const conta=pausa=>{let x=0;for(let k=0;k<160;k++){const M=MORDIDA(sorte(k*37+5)),q={prof:7,fundo:14,vy:0,vh:0,isca:'jig',vis:.2,mare:.5,luz:.5,apetite:1,longe:3,pe:0};M.povoa([{sp:'robalo',kg:4,yj:.5}]);M.caiu({forca:0,prof:7});let m=0;for(let i=0;i<20;i++){for(let t=0;t<(pausa&&i%8==7?3.4:1.6);t+=H){q.vy=t<.42?.5/.42*Math.PI/2*Math.sin(Math.PI*t/.42):q.prof<7?-1:0;q.prof-=q.vy*H;const r=M.passo(H,q);if(i>12&&M.peixes[0]&&!r.queda&&r.st!='leva')m+=M.peixes[0].g}}x+=m}return x};a=conta(0);b=conta(1);console.log('  interesse depois de 12 toques iguais: '+pc(a/b)+' do de quem para de vez em quando');confere(a<b*.75,'o mesmo compasso por muito tempo cansa o peixe');
  const M=MORDIDA(sorte(9));M.povoa([{sp:'robalo',kg:4,yj:0}]);M.caiu({forca:0,prof:7});const q={prof:7,fundo:14,vy:0,vh:0,isca:'jig'};M.passo(H,q);const m0=M.peixes[0].m;let x=0;for(let i=0;i<20;i++){const f_=M.fisga(1);if(f_.ok||f_.motivo!='nada')x++}confere(!x&&M.peixes[0].m==m0,'levantar o metal sem peixe não assusta')}
 {const q=(i,b)=>o.FISH.filter(p=>(p.modo=='pesca')&&(p.es||[p.e]).includes(i)&&MORDIDA.gosta(p.id,i,b)>.05).length;console.log('  espécies que comem metal: '+lugares.concat([0]).map(i=>o.ENVS[i].id+' '+q(i,'jig')).join(', '));for(const i of['arraia','tainha','carpa'])confere(!o.FISH.some(p=>p.id.includes(i)&&MORDIDA.gosta(p.id,p.e,'jig')>.05),i+' não pega metal')}
 Math.random=acaso;delete global.PERFIL}

// ---------- 9e. Viveiro ----------
// nenhum peixe some nem se multiplica entre a mão, o viveiro e o anzol, com o comprimento arredondado que a captura dá
{const fs=require('fs'),o=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+['dados.js','especies.js','balde.js'].map(a=>fs.readFileSync(__dirname+'/../'+a,'utf8').replace(/^if\(typeof module.*$/m,'')).join('\n')+';return{ESPECIES,FISH,BALDE}')(),{BALDE,ESPECIES:E2}=o;let n=0,foi=[];
 for(const sp of o.FISH)if(sp.modo=='pesca'&&!sp.cota&&sp.cm)for(let q=0;q<1;q+=.004){const kg=E2.peso(sp,q);if(kg>.35)break;const f={id:sp.id,q,kg,c:Math.round(E2.cm(sp,q)),p:5},s={gear:{viveiro:1},boat:1,viv:[],viva:null,balde:[],bait:'minhoca'};if(!BALDE.iscavel(f))continue;n++;BALDE.poeVivo(s,f);BALDE.iscar(s,BALDE.tiraVivo(s,0));if(!s.viva||s.viv.length||s.viva.p!=5)foi.push(sp.id)}
 console.log('VIVEIRO: '+n+' peixes miúdos do viveiro para o anzol, '+foi.length+' sumiram');confere(n>5000&&!foi.length,'peixe do viveiro nunca some ao ir para o anzol')}

// ---------- 10. Valores extremos e custo ----------
{const R=sorte(77),X=[NaN,Infinity,-Infinity,undefined,null,-1,0,1e9,'x',{},.5,3],x=()=>X[Math.floor(R()*X.length)],ST=['nada','ronda','belisca','leva'],FA=[null,'siri','galho','onda'],K=['toque','pancada','peso','siri','galho','onda','roca','bolha','anel','sombra','cospe','foge','focinho','queda','sobe'];let mal=0,n=0;
 for(let s=0;s<60;s++){const M=MORDIDA(sorte(s));for(let i=0;i<4000;i++){if(i%400==0)M.povoa(R()<.2?x():[{sp:'corvina',kg:x()},{sp:x(),kg:2},null,{sp:'robalo',kg:3,fuga:x()},{sp:'miraguaia',kg:20}]);if(R()<.002)M.caiu(R()<.5?x():{forca:x(),prof:x()});if(R()<.004)M.susto(x());
   const lou=R()<.5,r=M.passo(R()<.01?x():H,R()<.01?x():{prof:lou?x():4,fundo:lou?x():4,vy:lou?x():0,vh:lou?x():.2,barulho:R()<.1?x():0,isca:R()<.1?x():s%3==1?'jig':'camarao',pe:x(),vis:x(),mare:x(),luz:x(),lugar:R()<.2?x():{mangue:x(),pedra:x(),canal:1},onda:x(),ondaT:x(),apetite:R()<.3?x():1,rec:x(),folga:x(),longe:x(),anzol:R()<.5?1:x()});n++;
   if(![r.puxa,r.lado,r.peso,r.queda,M.isca].every(isFinite)||r.puxa<0||r.puxa>14.01||Math.abs(r.lado)>1||r.peso<0||r.peso>1||!ST.includes(r.st)||!FA.includes(r.falso)||typeof r.roubou!='boolean'||r.sinal&&(!K.includes(r.sinal.k)||![r.sinal.d,r.sinal.a,r.sinal.f].every(isFinite)))mal++;
   if(R()<.004){const u=M.fisga(x(),x());if(!isFinite(u.firme+u.rasgo+u.kg)||typeof u.ok!='boolean')mal++}}}
 confere(!mal,'nenhum valor quebrado com entrada maluca ('+mal+' de '+n+')');
 const{M,a}=comeco('corvina','arrasto',3,{n:8}),q=a();q.prof=5;q.vh=.2;for(let i=0;i<2e5;i++)M.passo(H,q);const t0=process.hrtime.bigint();for(let i=0;i<1e6;i++){if(M.isca<=0)M.caiu({forca:.3,prof:5});M.passo(H,q)}const us=Number(process.hrtime.bigint()-t0)/1e9;
 console.log('CUSTO: '+f(us,2)+' microssegundo por passo com 8 peixes | entrada maluca: '+n+' passos, '+mal+' quebrados');confere(us<5,'custo abaixo de 5 microssegundos')}
console.log(ruim.length?'FALHOU: '+ruim.join('; '):'tudo certo');process.exitCode=ruim.length?1:0;
