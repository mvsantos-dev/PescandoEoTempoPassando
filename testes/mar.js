// Confere o mar: dispersão, forma do espectro, altura e período da onda, pista, corrente, raso, mudança de vento, erro da interpolação e se a função única (oc.agua) é coerente.
// node testes/mar.js (perto de 1 minuto)
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../';
const rng=fs.readFileSync(D+'arte.js','utf8').match(/^const rng=(.*?);$/m)[1];
const M=require(D+'mar.js');const{Ocean,OFF,jonswap,gamaJ,RP}=new Function('const rng='+rng+';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+fs.readFileSync(D+'oceano.js','utf8')+';return{Ocean,OFF,jonswap,gamaJ,RP}')();
let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++},pc=x=>(x*100).toFixed(1)+'%',rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
const monta=(N,h,L,Hs,Tp,s,pas)=>{const o=new Ocean(N);o.build(s,h,L);o.espectro(Hs,Tp,-.6);if(pas)o.pas=pas;return o.inicia()};
// tamanhos de malha usados no jogo (SEA em primeira.js)
const MAR=[['baía',8,38,.35,2.4],['baía, vento forte',8,38,.7,3.1],['recife',30,82,1.1,4.6],['alto-mar',400,240,1.8,6.5],['alto-mar, temporal',400,240,4,9.2]];

{const o=monta(128,12,38,.4,2.4,7);let e=0;for(const c of o.c)for(let q=1;q<c.w.length;q++){const k=Math.hypot(c.kx[q],c.kz[q]);e=Math.max(e,Math.abs(c.w[q]/Math.sqrt(9.81*k*Math.tanh(k*12))-1))}ok('dispersão w² = g k tanh(k h)',e<1e-3,'erro máximo '+pc(e))}

// altura e período pela energia do espectro montado: não depende de sorte nem de janela de medição.
// O período de pico sai do período de energia (soma de E/w dividida pela soma de E): no JONSWAP ele é (4,2 + gama)/(5 + gama) do pico (DNV-RP-C205, 3.5.5.6)
for(const[n,h,L,Hs,Tp]of MAR){let m0=0,m1=0;for(let s=1;s<=24;s++){const o=new Ocean(128);o.build(s*7919,h,L);o.espectro(Hs,Tp,-.6);for(const c of o.c)for(let q=0;q<c.w.length;q++){const e=2*c.am[q]**2;if(e){m0+=e;m1+=e/c.w[q]}}}
 const H=4*Math.sqrt(2*m0/24),g=gamaJ(Hs,Tp),T=6.2832*m1/m0*(5+g)/(4.2+g);ok(n+': altura pedida '+Hs+' m',Math.abs(H/Hs-1)<.05,'obtida '+H.toFixed(3)+' m ('+pc(H/Hs-1)+')');ok(n+': período pedido '+Tp+' s',Math.abs(T/Tp-1)<.05,'obtido '+T.toFixed(2)+' s ('+pc(T/Tp-1)+')')}

// ---------- A superfície gerada, medida como uma boia mediria ----------
// boias paradas espalhadas: grava a altura e devolve altura significativa, período de energia e a energia por frequência
const PI2=2*Math.PI,media=a=>a.reduce((s,x)=>s+x,0)/a.length;
const grava=(o,seg,P,passo)=>{const n=Math.round(seg/o.pas),Y=P.map(()=>new Float64Array(n));for(let i=0;i<n;i++){o.adianta(1);if(passo)passo(o.pas);o.anda(o.pas);P.forEach((p,j)=>Y[j][i]=o.agua(p[0],p[1]).y)}return Y};
// transformada numa frequência só, com janela de Hann
const tom=(y,w,dt)=>{let a=0,b=0;const n=y.length;for(let i=0;i<n;i++){const j=y[i]*(1-Math.cos(PI2*i/n)),f=w*i*dt;a+=j*Math.cos(f);b+=j*Math.sin(f)}return[a/n,b/n]};
const lista=(Y,dt,w0,w1,n)=>Array.from({length:n},(_,i)=>{const w=w0+(w1-w0)*i/(n-1);return[w,media(Y.map(y=>{const[a,b]=tom(y,w,dt);return a*a+b*b}))]});
const boias=(n,L)=>Array.from({length:n},(_,i)=>[((i+.5)*.7549%1-.5)*L,((i+.5)*.5698%1-.5)*L]);
const mede=(o,seg,L,Tp)=>{const Y=grava(o,seg,boias(40,L)),H=4*Math.sqrt(media(Y.map(y=>{const m=media([...y]);return media([...y].map(v=>(v-m)**2))}))),E=lista(Y,o.pas,.45*PI2/Tp,4*PI2/Tp,110);let a=0,b=0;for(const[w,e]of E){a+=e;b+=e/w}return{H,Te:PI2*b/a,E,Y}};

// vento e pista pedidos, altura e período que saem na água, contra a fórmula do JONSWAP (Hasselmann et al. 1973), até o mar plenamente desenvolvido (Pierson e Moskowitz 1964)
for(const[n,U,F,h,L]of[['brisa na baía',4,7000,8,38],['vento bom na baía',8,7000,8,38],['temporal na baía',14,12000,8,38],['canal do mangue',7,1400,6,32],['recife',9,30000,30,82],['alto-mar',12,350000,400,240]]){
 const[H,T]=M.pleno(U,F),x=9.81*F/U/U,Hj=Math.min(.0016*Math.sqrt(x)*U*U/9.81,.0214*U*U),Tj=Math.min(U/9.81/3.5*Math.pow(x,.33),PI2*U/8.603),o=monta(64,h,L,H,T,17,Math.min(.18,T/11)),r=mede(o,28*T,L,T),g=gamaJ(H,T);let a=0,b=0;for(const[w]of r.E){const s=jonswap(w,H,T);a+=s;b+=s/w}const Te=PI2*b/a;
 ok(n+' ('+U+' m/s, '+F/1000+' km): boia mede a altura',Math.abs(H/Hj-1)<.02&&Math.abs(r.H/H-1)<.07,'fórmula '+Hj.toFixed(2)+' m, medida '+r.H.toFixed(2)+' m');ok('  e o período',Math.abs(T/Tj-1)<.02&&Math.abs(r.Te/Te-1)<.05,'pico pedido '+T.toFixed(2)+' s; energia '+Te.toFixed(2)+' s, medida '+r.Te.toFixed(2)+' s')}

// forma: energia por faixa de frequência no espectro montado contra a curva do JONSWAP, e quanto o pico é mais alto que no espectro antigo
for(const[h,L,Hs,Tp]of[[8,38,.25,2.05],[8,38,.6,2.7],[400,240,1.8,6.5]]){const F=[0,.7,.85,1,1.15,1.4,1.8,2.5],R=F.map(()=>0),Q=F.map(()=>0),wp=PI2/Tp,on=w=>{let i=F.length-1;while(F[i]*wp>w)i--;return i};let t=0;for(let s=1;s<=4;s++){const o=new Ocean(128);o.build(s*31,h,L);o.espectro(Hs,Tp,-.6+s*.4);for(const c of o.c)for(let q=1;q<c.w.length;q++){const e=c.am[q]**2;if(e)R[on(c.w[q])]+=e}}
 for(let w=.3*wp,d=wp/400;w<8*wp;w+=d)Q[on(w)]+=jonswap(w,Hs,Tp)*d;const m0=Hs*Hs/16;let e=0;R.forEach((r,i)=>e+=Math.abs(r-Q[i])/m0/2);ok('forma do JONSWAP, pico de '+Tp+' s, gama '+gamaJ(Hs,Tp).toFixed(1),e<.12,'energia fora da faixa certa '+pc(e)+'; perto do pico '+pc((R[2]+R[3])/m0)+', a fórmula dá '+pc((Q[2]+Q[3])/m0))}
// espalhamento: no pico quase tudo vem de até 45° do vento; nas curtas abre
// forma: a crista é mais pontuda que o vale (o nível médio fica abaixo do zero) e nela a água anda a favor da onda
{let m=0,yy=0,yv=0,vv=0,n=0;for(let s=1;s<=5;s++){const D=-.6,o=new Ocean(64);o.build(s*31,8,38);o.espectro(.5,2.6,D);o.inicia();for(let q=0;q<4000;q++){const r=o.agua((q*7.31)%38,(q*3.77)%38),v=-(r.vx*Math.sin(D)+r.vz*Math.cos(D));m+=r.y;yy+=r.y*r.y;yv+=r.y*v;vv+=v*v;n++}}const c=yv/Math.sqrt(yy*vv);ok('crista pontuda, e a água da crista anda a favor da onda',c>.8&&m/n<-.005,'relação '+c.toFixed(2)+', nível médio '+(m/n*1000).toFixed(0)+' mm')}
{const o=new Ocean(128);o.build(3,8,38);o.espectro(.4,2.4,.7);const f=(a,b)=>{let s=0,t=0;for(const c of o.c)for(let q=1;q<c.w.length;q++){const x=c.w[q]*2.4/PI2,e=c.am[q]**2;if(x<a||x>b||!e)continue;const d=Math.abs(Math.atan2(Math.sin(c.an[q]-.7),Math.cos(c.an[q]-.7)));t+=e;if(d<.785)s+=e}return s/t};const a=f(.85,1.15),b=f(3,5);ok('espalhamento estreito no pico e aberto nas ondas curtas',a>.9&&b<a-.2,pc(a)+' da energia a menos de 45° no pico, '+pc(b)+' nas curtas')}

// ---------- Estado do mar ----------
const zero=()=>0,anda=(s,o)=>{for(let i=0;i<s;i++)M.step(1,{ruido:zero,...o})};
{const l=a=>{M.zera({lug:'baia',ponto:'rocio',U:9,D:a,ruido:zero});return[M.m.H,M.m.T,M.util(a,'baia','rocio')]},a=l(-.785),b=l(1.4),s=[a,b].map(q=>M.pleno(9,q[2]));ok('pista muda com a direção do vento',a[0]>b[0]*1.3&&a[1]>b[1]*1.15&&Math.abs(a[0]/s[0][0]-1)<.03&&Math.abs(b[0]/s[1][0]-1)<.03,'do lado aberto '+a[0].toFixed(2)+' m e '+a[1].toFixed(1)+' s ('+Math.round(a[2])+' m de água), do fechado '+b[0].toFixed(2)+' m e '+b[1].toFixed(1)+' s ('+Math.round(b[2])+' m)');
 let p=0;for(let i=0;i<360;i++)p=Math.max(p,Math.abs(M.util((i+1)/57.3,'baia','mel')/M.util(i/57.3,'baia','mel')-1));ok('pista sem degrau: um grau de vento muda pouco',p<.03,'no máximo '+pc(p));
 M.mapa.pista=()=>2500;ok('o mapa pode trocar a pista',Math.abs(M.util(1,'baia')-2500)<1);M.mapa.pista=null}
{M.zera({lug:'baia',ponto:'mel',boca:true,U:10,D:-.62,ruido:zero});const a={...M.m};anda(420,{lug:'baia',ponto:'mel',boca:true,U:0,D:-.62});const b={...M.m};const o=new Ocean(64);o.build(9,8,38);o.pas=1/8;o.espectro(b.H,b.T,b.D);o.longe(b.h,b.t,b.d,1,0,0);o.inicia();const Y=grava(o,220,boias(20,38),dt=>o.longe(b.h,b.t,b.d,dt,0,0)),H=4*Math.sqrt(media(Y.map(y=>media([...y].map(v=>v*v))))),E=lista(Y,o.pas,.3,4,260),Te=PI2*E.reduce((s,e)=>s+e[1]/e[0],0)/E.reduce((s,e)=>s+e[1],0);
 ok('sem vento a onda local some e a ondulação de longe continua',b.H<a.H*.12&&b.h>a.h*.9&&Math.abs(H/Math.hypot(b.h,b.H)-1)<.12&&Math.abs(Te/b.t-1)<.08,'onda do vento '+a.H.toFixed(2)+' → '+b.H.toFixed(2)+' m, ondulação '+a.h.toFixed(2)+' → '+b.h.toFixed(2)+' m; na água '+H.toFixed(2)+' m e '+Te.toFixed(1)+' s (pedido '+b.t.toFixed(1)+')')}

// ---------- Corrente ----------
{const T0=2.4,H0=.3,om=o=>{let a=0,b=0;for(const c of o.c)for(let q=1;q<c.w.length;q++){const e=c.am[q]**2;a+=e;b+=e*Math.hypot(c.kx[q],c.kz[q])**-1}return PI2*b/a},R=[];
 for(const U of[0,-.45,.45]){const[H,T,x]=M.corre(H0,T0,U),o=monta(64,400,38,H,T,23,.15);o.cor=[0,0];const v=[-Math.sin(-.6)*U,-Math.cos(-.6)*U];const Y=grava(o,150,boias(20,38),dt=>o.leva(dt,v[0],v[1])),h=4*Math.sqrt(media(Y.map(y=>media([...y].map(v=>v*v))))),E=lista(Y,.15,1,7,140);let a=0,b=0;for(const[w,e]of E){a+=e;b+=e/w}R.push({H:h,L:om(o),Ta:PI2*b/a})}
 const[a,c,f]=R;ok('corrente contrária: onda mais curta e mais alta',c.L<a.L*.8&&c.H>a.H*1.2,'comprimento '+a.L.toFixed(1)+' → '+c.L.toFixed(1)+' m, altura '+a.H.toFixed(2)+' → '+c.H.toFixed(2)+' m, inclinação da onda x'+(c.H/c.L/(a.H/a.L)).toFixed(1));ok('corrente a favor: mais longa e mais baixa',f.L>a.L*1.1&&f.H<a.H*.95,f.L.toFixed(1)+' m e '+f.H.toFixed(2)+' m');
 ok('o período visto de um ponto parado não muda com a corrente',Math.abs(c.Ta/a.Ta-1)<.07&&Math.abs(f.Ta/a.Ta-1)<.07,[a,c,f].map(r=>r.Ta.toFixed(2)).join(', ')+' s');
 let m=0;for(let T=1;T<6;T+=.2)for(let H=.05;H<2;H*=1.3)for(let U=-1;U<1;U+=.1){const[h,t]=M.corre(H,T,U);m=Math.max(m,h/(9.81*t*t/PI2))}ok('a onda não passa do limite de quebra',m<=.0764,'maior altura/comprimento '+m.toFixed(3)+' (limite 1/7 para a mais alta do grupo)')}

// ---------- Raso ----------
// rampa: 8 m de água que sobem até 40 cm. A onda vem de trás (rumo pi) e anda para +z
{const kv=(T,d)=>{const s=(PI2/T)**2/9.81;let k=s;for(let i=0;i<200;i++)k=(k+s/Math.tanh(k*d))/2;return k},Ks=(T,d)=>{const q=kv(T,d)*d;return 1/Math.sqrt((1+2*q/Math.sinh(2*q))*Math.tanh(q))};
 const fz=z=>Math.max(.4,Math.min(8,8-(z+36)*.13)),onde=d=>(8-d)/.13-36,monta2=(H,T,h,t,s)=>{M.poe({H,T,h,t,D:Math.PI,d:Math.PI,ser:1});const o=new Ocean(64);o.build(s,8,38);o.pas=T>1?Math.min(.15,T/12):.15;o.espectro(H||1e-4,T,Math.PI);o.longe(h,t,Math.PI,0,0,0);o.cartaNova((x,z)=>fz(z),M.raso,Math.PI,Math.PI);return o.inicia()};
 // número de onda local: diferença de fase entre duas boias a 30 cm uma da outra
 const local=(o,ds,seg,w,dt,passo)=>{const X=[-13,-9,-5,-1,3,7,11,14],P=[];for(const d of ds)for(const x of X)P.push([x,onde(d)-.15],[x,onde(d)+.15]);const Y=grava(o,seg,P,passo),n=X.length*2;return ds.map((d,i)=>{let re=0,im=0;const y=Y.slice(i*n,i*n+n);for(let j=0;j<n;j+=2)for(const f of w){const a=tom(y[j],f,dt),b=tom(y[j+1],f,dt);re+=a[0]*b[0]+a[1]*b[1];im+=a[0]*b[1]-a[1]*b[0]}return{H:4*Math.sqrt(media(y.map(v=>media([...v].map(q=>q*q))))),k:Math.abs(Math.atan2(im,re))/.3}})};
 {const T=2.2,o=monta2(.12,T,0,9,41),W=[.94,1,1.06].map(f=>f*PI2/T),R=local(o,[7,2,1,.6],150,W,o.pas),kb=kv(T,8);ok('raso: a onda do vento encurta como manda a dispersão',R.slice(1).every((r,i)=>{const d=[2,1,.6][i];return Math.abs(r.k/R[0].k/(kv(T,d)/kb)-1)<.12}),[2,1,.6].map((d,i)=>d+' m: '+(R[0].k/R[i+1].k).toFixed(2)+' do comprimento (teoria '+(kb/kv(T,d)).toFixed(2)+')').join(', '))}
 {const T=9,o=monta2(0,2,.12,T,43),R=local(o,[7,3,1.5,.8],240,[PI2/T],o.pas,dt=>o.longe(.12,T,Math.PI,dt,0,0));const e=[3,1.5,.8].map(d=>Ks(T,d)/Ks(T,7));ok('raso: a ondulação empina',R.slice(1).every((r,i)=>Math.abs(r.H/R[0].H/e[i]-1)<.12),[3,1.5,.8].map((d,i)=>d+' m: altura x'+(R[i+1].H/R[0].H).toFixed(2)+' (teoria '+e[i].toFixed(2)+'), comprimento x'+(R[0].k/R[i+1].k).toFixed(2)).join(', '))}
 {const o=monta2(.45,2.5,0,9,47),R=local(o,[7,1,.6,.42],120,[PI2/2.5],o.pas),q=[7,1,.6,.42].map(d=>o.quebra(0,onde(d)));ok('raso: a onda grande quebra antes de passar de 0,78 da água',R[2].H<.6*.66&&R[3].H<.42*.66&&q[0]<.01&&q[2]>.6&&q[3]>.9,[7,1,.6,.42].map((d,i)=>d+' m: '+R[i].H.toFixed(2)+' m, quebra '+pc(q[i])).join('; '))}
 // ondulação baixa e mar quase parado: 1,5 m de água não faz ninguém quebrar. Contra a corrente, a água funda também não conta como raso
 {const s=[];let q=0;for(const[H,T,h]of[[.06,1.35,.18],[.12,1.65,.32],[.03,1.1,.25]]){M.poe({H,T,h,t:9,ser:1});q=Math.max(q,M.raso(1.5,8,s)[2])}const[H,T]=M.corre(.3,2.1,-.45);M.poe({H,T,h:.05,t:9,ser:1});const b=[...M.raso(8,8,s)];ok('calmaria não espuma no raso, e no fundo de sempre nada muda',q<.01&&b[2]==0&&Math.abs(b[0]-1)<1e-9&&Math.abs(b[3]-1)<1e-9&&b[1]==0,'quebra '+pc(q))}
 // o barco anda por cima do banco: nenhum ponto do mundo vê a água saltar, nem quando a carta troca de quadrado
 {const o=monta2(.3,2.4,.1,9,53),A=[[4,20],[-6,40],[10,55],[0,-20]];let mx=0,sm=0,n=0,ant=null;const c=[M.raso,Math.PI,Math.PI];for(let i=0;i<120*20;i++){const v=1.6/120;OFF.z+=v;OFF.x+=v*.4;o.longe(.1,9,Math.PI,1/120,v*.4,v);o.carta(23,(x,z)=>fz(z+OFF.z),...c);o.adianta((i%o.nP||1)/9);if(o.anda(1/120))o.espectro(.3,2.4,Math.PI,.3,.5);const y=A.map(p=>o.agua(p[0]-OFF.x,p[1]-OFF.z).y);if(ant)y.forEach((q,j)=>{const d=Math.abs(q-ant[j]);mx=Math.max(mx,d);sm+=d;n++});ant=y}
  ok('barco andando sobre o banco: água sem salto',mx<sm/n*7,'maior passo '+(mx*1000).toFixed(1)+' mm, médio '+(sm/n*1000).toFixed(1)+' mm');
  // desenho e física, e a coerência das velocidades, também valem no raso e com corrente
  o.leva(0,.25,-.2);const P=[];for(let k=0;k<30;k++)P.push([(k*3.7%22)-11,(k*7.9%50)-25]);const a=P.map(p=>o.agua(...p).y);o.mistura(0);let e=0;P.forEach((p,i)=>e=Math.max(e,Math.abs(a[i]-o.agua(...p).y)));o.fim();ok('desenho e física leem a mesma água no raso',e<1e-4,'maior diferença '+(e*1000).toFixed(3)+' mm');
  const s=[],d=[],u=[],w=[];for(const p of P.slice(0,14)){let sx=0,sz=0;const m=80;for(let j=0;j<m;j++){const q=(j+.5)/m*2;sx+=o.agua(p[0]+q,p[1]).ix*2/m;sz+=o.agua(p[0],p[1]+q).iz*2/m}const y0=o.agua(...p).y,dx=o.agua(p[0]+2,p[1]).y-y0,dz=o.agua(p[0],p[1]+2).y-y0;s.push(sx-dx,sz-dz);d.push(dx,dz)}
  ok('raso: inclinação somada por 2 m dá a diferença de altura',rms(s)/rms(d)<.15,'diferença '+pc(rms(s)/rms(d)));
  for(let i=0;i<100;i++){const V=P.map(p=>{const r=o.agua(...p);return[r.y,r.vy-r.vx*r.ix-r.vz*r.iz]});o.leva(1/120,.25,-.2);o.longe(.1,9,Math.PI,1/120,-.25/120,.2/120);o.adianta(1);o.anda(1/120);P.forEach((p,j)=>{const dy=(o.agua(...p).y-V[j][0])*120;u.push(dy-V[j][1]);w.push(dy)})}
  ok('raso com corrente: velocidade da água coerente com a altura',rms(u)/rms(w)<.25,'diferença '+pc(rms(u)/rms(w)));OFF.x=OFF.z=0}}

// ---------- Mudança brusca de vento ----------
// o vento salta de 3 para 15 m/s e vira; a onda muda aos poucos: sem salto na água e sem apagar a espuma
{const o=new Ocean(64);M.zera({lug:'baia',U:3,D:-.62,ruido:zero});o.build(61,8,38);o.espectro(M.m.H,M.m.T,M.m.D);o.inicia(2);let y0=null,mx=0,sm=0,n=0,fq=0,f0=null,Hm=0;const P=boias(8,38),som=()=>o.c.reduce((s,c)=>s+c.fo.reduce((a,b)=>a+b,0),0);
 for(let i=0;i<120*80;i++){const t=i/120,U=t<60?15:.3,D=t<20?-.62:2.4;o.que+=((t<60?1:0)-o.que)*.2/120;o.lam=.95+.3*o.que;o.adianta(((i%6)+1)/6);if(o.anda(1/120)){M.step(o.pas,{lug:'baia',U,D,ruido:zero});o.espectro(M.m.H,M.m.T,M.m.D,Math.min(1,o.pas*2.5),.5);const f=som();if(f0>40)fq=Math.max(fq,1-f/f0);f0=f}Hm=Math.max(Hm,M.m.H);const y=P.map(p=>o.agua(...p).y);if(y0)y.forEach((q,j)=>{const d=Math.abs(q-y0[j]);mx=Math.max(mx,d/(M.m.H/M.m.T));sm+=d/(M.m.H/M.m.T);n++});y0=y}
 ok('vento que salta e vira não dá salto na água',mx<sm/n*8,'maior passo '+(mx/(sm/n)).toFixed(1)+' vezes o médio, onda até '+Hm.toFixed(2)+' m');ok('a espuma não se apaga de um estado para o outro',fq<.12,'maior queda '+pc(fq)+' em 1/20 s')}

// interpolar entre dois estados contra calcular a água na hora exata
for(const[N,h,L,Hs,Tp]of[[128,12,38,.35,2.4],[64,12,38,.35,2.4],[128,400,150,1.8,6.5]])for(const pas of[1/20,1/15,1/10,1/7]){const a=monta(N,h,L,Hs,Tp,5,pas),b=monta(N,h,L,Hs,Tp,5,pas),e=[],y=[],ei=[],yi=[];
 for(let i=0;i<40;i++){for(let j=0;j<7;j++){a.adianta(1);a.anda(1/120)}const c=b.ea;c.t=a.t;for(let k=0;k<10;k++)b.fatiar(k,c,pas);b.f=0;for(let k=0;k<12;k++){const x=k*1.37-8,z=k*2.11-9,u=a.agua(x,z),v=[u.y,u.ix],w=b.agua(x,z);e.push(v[0]-w.y);y.push(w.y);ei.push(v[1]-w.ix);yi.push(w.ix)}}
 const q=rms(e)/rms(y);const lim=pas<=1/15+1e-9?.02:.05;(pas==1/20||pas==1/15?ok:(n,c,x)=>console.log((c?'ok    ':'nota  ')+n,x))('interpolação, malha '+N+', onda de '+Tp+' s, '+Math.round(1/pas)+' estados/s',q<lim,'erro na altura '+pc(q)+' ('+(rms(e)*1000).toFixed(1)+' mm), na inclinação '+pc(rms(ei)/rms(yi)))}

// coerência: altura no ponto fixo muda como vy - vx·ix - vz·iz; somar a inclinação por 2 m dá a diferença de altura entre as pontas
// (no alto-mar a célula tem 1,9 m e as ondas mais curtas perdem um pouco de inclinação: é o limite da malha)
for(const[n,h,L,Hs,Tp]of[MAR[0],MAR[3]]){const o=monta(128,h,L,Hs,Tp,3);o.longe(.5,9,.4,2,0,0);const a=[],b=[],c=[],d=[];o.cor=[0,0];for(let i=0;i<150;i++){const P=[];for(let k=0;k<8;k++){const x=k*2.3-9,z=k*1.7-6,w=o.agua(x,z);P.push([w.y,w.vy-w.vx*w.ix-w.vz*w.iz,w.ix]);if(i%15==0){let sx=0,sz=0;const m=80;for(let j=0;j<m;j++){const q=(j+.5)/m*2;sx+=o.agua(x+q,z).ix*2/m;sz+=o.agua(x,z+q).iz*2/m}const y0=o.agua(x,z).y,dx=o.agua(x+2,z).y-y0,dz=o.agua(x,z+2).y-y0;c.push(sx-dx,sz-dz);d.push(dx,dz)}}
  o.longe(.5,9,.4,1/120,0,0);o.adianta(1);o.anda(1/120);for(let k=0;k<8;k++){const w=o.agua(k*2.3-9,k*1.7-6),dy=(w.y-P[k][0])*120;a.push(dy-P[k][1]);b.push(dy)}}
 ok(n+': velocidade da água coerente com a altura',rms(a)/rms(b)<.15,'diferença '+pc(rms(a)/rms(b)));ok(n+': inclinação somada por 2 m dá a diferença de altura',rms(c)/rms(d)<.12,'diferença '+pc(rms(c)/rms(d)))}

// o estado não depende de como o tempo foi dividido em quadros, e a troca de estado não dá salto
{const f=(q)=>{const o=monta(64,12,38,.35,2.4,9);let r=0,t=0,i=0;while(t<6){const d=q[i++%q.length];t+=d;r+=d;o.trabalha(d);while(r>=1/120-1e-9){r-=1/120;if(o.anda(1/120))o.espectro(.35+t*.03,2.4,-.6,o.pas*2.5,.5)}}return o};const a=f([1/60]),b=f([.03,.011,.05,.017]);let e=0;while(a.t<b.t-1e-6)a.anda(1/120);while(b.t<a.t-1e-6)b.anda(1/120);for(let k=0;k<30;k++){const u=a.agua(k,k*.7).y;e=Math.max(e,Math.abs(u-b.agua(k,k*.7).y))}ok('mesmo mar com quadros regulares ou irregulares',e<.012,'maior diferença '+(e*1000).toFixed(2)+' mm')}
{const o=monta(128,12,38,.7,3.1,2);let mx=0,md=0,ant=null,n=0;for(let i=0;i<600;i++){o.adianta(1);o.anda(1/120);const y=o.agua(1.3,2.7).y;if(ant!=null){const d=Math.abs(y-ant);mx=Math.max(mx,d);md+=d;n++}ant=y}ok('sem salto na troca de estado',mx<md/n*6,'maior passo '+(mx*1000).toFixed(1)+' mm, médio '+(md/n*1000).toFixed(1)+' mm')}
// desenho e física na mesma superfície
{const o=monta(128,12,38,.5,2.8,4);for(let i=0;i<37;i++){o.adianta(1);o.anda(1/120)}const a=[];for(let k=0;k<20;k++)a.push(o.agua(k*.9,k*1.3).y);o.mistura(0);let e=0;for(let k=0;k<20;k++)e=Math.max(e,Math.abs(a[k]-o.agua(k*.9,k*1.3).y));o.fim();ok('desenho e física leem a mesma água',e<1e-4,'maior diferença '+(e*1000).toFixed(3)+' mm')}
// custo
for(const N of[64,128]){const o=monta(N,12,38,.35,2.4,5),P=[];for(let i=0;i<40;i++)for(let k=0;k<10;k++){const t=performance.now();o.fatiar(k,o.ec,.05);P[k]=(P[k]||0)+(performance.now()-t)/40}let t=performance.now(),v=0;for(let i=0;i<1e5;i++)v+=o.agua(i%17,i%23).y;t=(performance.now()-t)/1e5*1000;const m0=performance.now();for(let i=0;i<200;i++)o.espectro(.35,2.4,-.6,.125,.5);const me=(performance.now()-m0)/200;o.cartaNova((x,z)=>1+Math.abs(z)*.2,M.raso,-.6,-.3);let tr=performance.now();for(let i=0;i<1e5;i++)v+=o.agua(i%17,i%23).y;tr=(performance.now()-tr)/1e5*1000;let tc=performance.now();for(let i=0;i<2000;i++)o.carta(23,()=>1,M.raso,-.6,-.3);tc=(performance.now()-tc)/2;console.log('custo malha '+N+': estado inteiro '+P.reduce((a,b)=>a+b).toFixed(2)+' ms, maior fatia '+Math.max(...P).toFixed(2)+' ms, mudar o espectro '+me.toFixed(3)+' ms, uma pergunta '+t.toFixed(2)+' µs, no raso '+tr.toFixed(2)+' µs, carta do raso '+tc.toFixed(0)+' µs por passo')}
console.log(ruim?ruim+' com erro':'tudo certo');process.exitCode=ruim?1:0;
