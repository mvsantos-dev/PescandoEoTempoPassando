// Confere o mar: dispersão, altura e período da onda, erro da interpolação e se a função única (oc.agua) é coerente.
// node testes/mar.js
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../';
const rng=fs.readFileSync(D+'arte.js','utf8').match(/^const rng=(.*?);$/m)[1];
const{Ocean,OFF}=new Function('const rng='+rng+';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+fs.readFileSync(D+'oceano.js','utf8')+';return{Ocean,OFF}')();
let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++},pc=x=>(x*100).toFixed(1)+'%',rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
const monta=(N,h,L,Hs,Tp,s,pas)=>{const o=new Ocean(N);o.build(s,h,L);o.espectro(Hs,Tp,-.6);if(pas)o.pas=pas;return o.inicia()};
// tamanhos de malha usados no jogo (SEA em primeira.js)
const MAR=[['baía',12,38,.35,2.4],['baía, vento forte',12,38,.7,3.1],['recife',30,82,1.1,4.6],['alto-mar',400,150,1.8,6.5]];

{const o=monta(128,12,38,.4,2.4,7);let e=0;for(const c of o.c)for(let q=1;q<c.w.length;q++){const k=Math.hypot(c.kx[q],c.kz[q]);e=Math.max(e,Math.abs(c.w[q]/Math.sqrt(9.81*k*Math.tanh(k*12))-1))}ok('dispersão w² = g k tanh(k h)',e<1e-3,'erro máximo '+pc(e))}

// altura e período pela energia do espectro montado: não depende de sorte nem de janela de medição.
// O período de pico sai do período de energia (soma de E/w dividida pela soma de E), que nesta forma de espectro é 0,857 do pico
for(const[n,h,L,Hs,Tp]of MAR){let m0=0,m1=0;for(let s=1;s<=24;s++){const o=new Ocean(128);o.build(s*7919,h,L);o.espectro(Hs,Tp,-.6);for(const c of o.c)for(let q=0;q<c.w.length;q++){const e=c.h0[q*4]**2+c.h0[q*4+1]**2;if(e){m0+=e;m1+=e/c.w[q]}}}
 const H=4*Math.sqrt(2*m0/24),T=6.2832*m1/m0/.857;ok(n+': altura pedida '+Hs+' m',Math.abs(H/Hs-1)<.05,'obtida '+H.toFixed(3)+' m ('+pc(H/Hs-1)+')');ok(n+': período pedido '+Tp+' s',Math.abs(T/Tp-1)<.05,'obtido '+T.toFixed(2)+' s ('+pc(T/Tp-1)+')')}

// interpolar entre dois estados contra calcular a água na hora exata
for(const[N,h,L,Hs,Tp]of[[128,12,38,.35,2.4],[64,12,38,.35,2.4],[128,400,150,1.8,6.5]])for(const pas of[1/20,1/15,1/10,1/7]){const a=monta(N,h,L,Hs,Tp,5,pas),b=monta(N,h,L,Hs,Tp,5,pas),e=[],y=[],ei=[],yi=[];
 for(let i=0;i<40;i++){for(let j=0;j<7;j++){a.adianta(1);a.anda(1/120)}const c=b.ea;c.t=a.t;for(let k=0;k<10;k++)b.fatiar(k,c,pas);b.f=0;for(let k=0;k<12;k++){const x=k*1.37-8,z=k*2.11-9,u=a.agua(x,z),v=[u.y,u.ix],w=b.agua(x,z);e.push(v[0]-w.y);y.push(w.y);ei.push(v[1]-w.ix);yi.push(w.ix)}}
 const q=rms(e)/rms(y);const lim=pas<=1/15+1e-9?.02:.05;(pas==1/20||pas==1/15?ok:(n,c,x)=>console.log((c?'ok    ':'nota  ')+n,x))('interpolação, malha '+N+', onda de '+Tp+' s, '+Math.round(1/pas)+' estados/s',q<lim,'erro na altura '+pc(q)+' ('+(rms(e)*1000).toFixed(1)+' mm), na inclinação '+pc(rms(ei)/rms(yi)))}

// coerência: altura no ponto fixo muda como vy - vx·ix - vz·iz; somar a inclinação por 2 m dá a diferença de altura entre as pontas
// (no alto-mar a célula tem 1,17 m e as ondas mais curtas perdem um pouco de inclinação: é o limite da malha)
for(const[n,h,L,Hs,Tp]of[MAR[0],MAR[3]]){const o=monta(128,h,L,Hs,Tp,3);o.longe(.5,9,.4,2,0,0);const a=[],b=[],c=[],d=[];o.cor=[0,0];for(let i=0;i<150;i++){const P=[];for(let k=0;k<8;k++){const x=k*2.3-9,z=k*1.7-6,w=o.agua(x,z);P.push([w.y,w.vy-w.vx*w.ix-w.vz*w.iz,w.ix]);if(i%15==0){let sx=0,sz=0;const m=80;for(let j=0;j<m;j++){const q=(j+.5)/m*2;sx+=o.agua(x+q,z).ix*2/m;sz+=o.agua(x,z+q).iz*2/m}const y0=o.agua(x,z).y,dx=o.agua(x+2,z).y-y0,dz=o.agua(x,z+2).y-y0;c.push(sx-dx,sz-dz);d.push(dx,dz)}}
  o.longe(.5,9,.4,1/120,0,0);o.adianta(1);o.anda(1/120);for(let k=0;k<8;k++){const w=o.agua(k*2.3-9,k*1.7-6),dy=(w.y-P[k][0])*120;a.push(dy-P[k][1]);b.push(dy)}}
 ok(n+': velocidade da água coerente com a altura',rms(a)/rms(b)<.15,'diferença '+pc(rms(a)/rms(b)));ok(n+': inclinação somada por 2 m dá a diferença de altura',rms(c)/rms(d)<.1,'diferença '+pc(rms(c)/rms(d)))}

// o estado não depende de como o tempo foi dividido em quadros, e a troca de estado não dá salto
{const f=(q)=>{const o=monta(64,12,38,.35,2.4,9);let r=0,t=0,i=0;while(t<6){const d=q[i++%q.length];t+=d;r+=d;o.trabalha(d);while(r>=1/120-1e-9){r-=1/120;if(o.anda(1/120))o.espectro(.35+t*.03,2.4,-.6,o.pas*2.5,.5)}}return o};const a=f([1/60]),b=f([.03,.011,.05,.017]);let e=0;while(a.t<b.t-1e-6)a.anda(1/120);while(b.t<a.t-1e-6)b.anda(1/120);for(let k=0;k<30;k++){const u=a.agua(k,k*.7).y;e=Math.max(e,Math.abs(u-b.agua(k,k*.7).y))}ok('mesmo mar com quadros regulares ou irregulares',e<.012,'maior diferença '+(e*1000).toFixed(2)+' mm')}
{const o=monta(128,12,38,.7,3.1,2);let mx=0,md=0,ant=null,n=0;for(let i=0;i<600;i++){o.adianta(1);o.anda(1/120);const y=o.agua(1.3,2.7).y;if(ant!=null){const d=Math.abs(y-ant);mx=Math.max(mx,d);md+=d;n++}ant=y}ok('sem salto na troca de estado',mx<md/n*6,'maior passo '+(mx*1000).toFixed(1)+' mm, médio '+(md/n*1000).toFixed(1)+' mm')}
// desenho e física na mesma superfície
{const o=monta(128,12,38,.5,2.8,4);for(let i=0;i<37;i++){o.adianta(1);o.anda(1/120)}const a=[];for(let k=0;k<20;k++)a.push(o.agua(k*.9,k*1.3).y);o.mistura(0);let e=0;for(let k=0;k<20;k++)e=Math.max(e,Math.abs(a[k]-o.agua(k*.9,k*1.3).y));o.fim();ok('desenho e física leem a mesma água',e<1e-4,'maior diferença '+(e*1000).toFixed(3)+' mm')}
// custo
for(const N of[64,128]){const o=monta(N,12,38,.35,2.4,5),P=[];for(let i=0;i<40;i++)for(let k=0;k<10;k++){const t=performance.now();o.fatiar(k,o.ec,.05);P[k]=(P[k]||0)+(performance.now()-t)/40}let t=performance.now(),v=0;for(let i=0;i<1e5;i++)v+=o.agua(i%17,i%23).y;t=(performance.now()-t)/1e5*1000;console.log('custo malha '+N+': estado inteiro '+P.reduce((a,b)=>a+b).toFixed(2)+' ms, maior fatia '+Math.max(...P).toFixed(2)+' ms, uma pergunta '+t.toFixed(2)+' µs')}
console.log(ruim?ruim+' com erro':'tudo certo');process.exitCode=ruim?1:0;
