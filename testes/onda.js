// Confere a onda em anel de um bicho grande que cai na água (ONDA, em oceano.js) e o que ela faz com os barcos.
// node testes/onda.js                    (poucos segundos)
// node testes/onda.js --grafico x.svg    desenha a altura da água e a inclinação do bote a 12, 20 e 50 m
const J=require('./barco.js'),MAR=require('../mar.js'),{B3,OFF,FP,novo,passo,mar}=J,dt=1/120,GR=57.2958,NOME=J.BOATS.map((b,i)=>['bote','lancha de alumínio','lancha','traineira','arrastão'][i]||b.n.toLowerCase());
let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++},br=(x,n=2)=>x.toFixed(n).replace('.',',');
// mar liso: só sobra a onda solta
const liso=()=>{mar('baia',.5);J.oc.amp=0;MAR.m.h=0};
const H=r=>1.2*Math.sqrt(12/Math.max(r,12));
// deixa cair a r metros na direção az e grava a água no lugar do barco e o barco
function cai(r,az=.9,i=0,seg=0){const c=novo(i);liso();for(let k=0;k<240;k++)passo();const o=J.oc.solta({x:Math.sin(az)*r,z:Math.cos(az)*r,H:1.2}),D=[];for(let k=0;k<(seg||r/2.7+18)*120;k++){passo();const a=FP.agua(0,0);D.push({t:(k+1)*dt,y:a.y,by:c.y,r:c.r*GR,p:c.p*GR,ag:J.G.bail,vy:a.vy})}return D}
const cristas=D=>{const P=[];for(let i=1;i<D.length-1;i++){const a=D[i-1].y,b=D[i].y,c=D[i+1].y;if((b>=a&&b>c)||(b<=a&&b<c))P.push({t:D[i].t,y:b})}return P};
// altura: maior distância entre uma crista e o vale ao lado. chegada: hora em que passa a crista mais alta
function mede(D){const P=cristas(D);let h=0;for(let i=1;i<P.length;i++)h=Math.max(h,Math.abs(P[i].y-P[i-1].y));
 const t=P.reduce((a,p)=>p.y>a.y?p:a).t,C=P.filter(p=>p.y>.1*h/2),mx=Math.max(...C.map(p=>p.y));return{h,t,n:C.length,qual:C.findIndex(p=>p.y==mx)+1,T:C.length>2?(C[C.length-1].t-C[0].t)/(C.length-1):0}}
const L={};
for(const r of[12,20,50]){const D=L[r]=cai(r),m=mede(D),t=r/2.7,c=Math.max(...D.map(d=>Math.hypot(d.r,d.p)));
 ok('a '+r+' m: altura '+br(H(r))+' m',Math.abs(m.h/H(r)-1)<.1,'medida '+br(m.h)+' m');ok('a '+r+' m: chega aos '+br(t,1)+' s',Math.abs(m.t/t-1)<.1,'medido '+br(m.t,1)+' s');
 ok('a '+r+' m: 4 a 5 cristas, a segunda mais alta, período de 3,5 s',m.n>=4&&m.n<=5&&m.qual==2&&Math.abs(m.T/3.5-1)<.1,m.n+' cristas, a maior é a '+m.qual+'ª, período '+br(m.T)+' s');
 ok('a '+r+' m: o bote sente',c>(r<30?5:2)&&c<32,'inclina até '+br(c,1)+'°, sobe e desce '+br(Math.max(...D.map(d=>d.by))-Math.min(...D.map(d=>d.by)))+' m, embarca '+(D[D.length-1].ag*100).toFixed(0)+'% de água')}
// barco grande quase não sente
{const f=i=>Math.max(...cai(12,.9,i).map(d=>Math.hypot(d.r,d.p)));const a=NOME.map((_,i)=>f(i));ok('quanto maior o barco, menos ele sente',a[4]<a[0]*.3&&a[3]<a[0]&&a[4]<a[3],NOME.map((n,i)=>n+' '+br(a[i],1)+'°').join(', '))}
// a água é uma só: inclinação e velocidade batem com a altura
{const o=novo(0);liso();for(const w of[{tipo:0,x:20,z:9,H:1.2,fr:9,fi:1},{tipo:1,x:-60,z:40,H:1,dir:1.2,r0:18},{tipo:2,x:-120,z:0,H:7,dir:1.57,T:9,L:120,r0:60},{tipo:3,x:3,z:-9,H:.8,r0:5}]){J.oc.on=[];J.oc.solta(w);for(let k=0;k<120*9;k++)J.oc.anda(dt);let e=0,s=0;const h=.02;for(let k=0;k<300;k++){const x=(k*.7549%1-.5)*120,z=(k*.5698%1-.5)*120,g=(a,b)=>FP.agua(a,b).y,q={...FP.agua(x,z)},ix=(g(x+h,z)-g(x-h,z))/2/h,iz=(g(x,z+h)-g(x,z-h))/2/h;e=Math.max(e,Math.abs(q.ix-ix),Math.abs(q.iz-iz));s=Math.max(s,Math.abs(ix),Math.abs(iz))}
  let v=0,vm=0;for(let k=0;k<40;k++){const x=(k*.7549%1-.5)*80,z=(k*.5698%1-.5)*80,q={...FP.agua(x,z)};J.oc.atr=dt;const a=FP.agua(x,z).y;J.oc.atr=-dt;const b=FP.agua(x,z).y;J.oc.atr=0;v=Math.max(v,Math.abs(q.vy-(b-a)/2/dt));vm=Math.max(vm,Math.abs(q.vy))}
  ok(['anel','esteira','pacote','morro'][w.tipo]+': inclinação e velocidade coerentes com a altura',e<Math.max((w.tipo==1?.3:.12)*s,.004)&&v<Math.max(.14*vm,.02),'erro '+br(e,3)+' de '+br(s,3)+'; '+br(v,3)+' de '+br(vm,3)+' m/s')}}
// custo na física
{novo(0);liso();const n=2e5,t=f=>{const a=process.hrtime.bigint();for(let i=0;i<n;i++)f(i);return Number(process.hrtime.bigint()-a)/n};const a=t(i=>FP.agua(i%40-20,i%31-15));for(let i=0;i<4;i++)J.oc.solta({x:20*i,z:9,H:1});passo();const b=t(i=>FP.agua(i%40-20,i%31-15));ok('4 ondas ao mesmo tempo custam pouco',b-a<1500,((b-a)/1000).toFixed(2)+' µs a mais por ponto (o mar custa '+(a/1000).toFixed(2)+')')}

const ig=process.argv.indexOf('--grafico');
if(ig>0){const W=960,C=['#2a78d6','#1baf7a','#eda100'],R=[12,20,50],T=36,x=t=>70+t/T*(W-190),quad=(y0,h,tit,un,f,m,pas)=>{const y=v=>y0+h/2-v/m*h/2;let s=`<text x="70" y="${y0-14}" font-size="15" font-weight="600" fill="#1f2328">${tit}</text>`;for(let v=-m;v<=m+1e-6;v+=pas)s+=`<line x1="70" x2="${x(T)}" y1="${y(v)}" y2="${y(v)}" stroke="${Math.abs(v)<1e-6?'#9aa0a6':'#e6e8eb'}"/><text x="62" y="${y(v)+4}" font-size="12" text-anchor="end" fill="#59636e">${br(v,un=='m'?1:0)}</text>`;
  R.forEach((r,i)=>{const D=L[r].filter((d,k)=>k%6==0&&d.t<T);s+=`<path d="M${D.map(d=>x(d.t).toFixed(1)+' '+y(f(d)).toFixed(1)).join('L')}" fill="none" stroke="${C[i]}" stroke-width="2"/>`});return s};
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="640" font-family="system-ui,sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="70" y="34" font-size="19" font-weight="700" fill="#1f2328">Onda da queda da baleia: água e bote a 12, 20 e 50 m</text>`;
 R.forEach((r,i)=>{const m=mede(L[r]),lx=70+i*270;s+=`<rect x="${lx}" y="50" width="12" height="12" rx="3" fill="${C[i]}"/><text x="${lx+18}" y="61" font-size="13" fill="#1f2328">${r} m: ${br(m.h)} m, chega aos ${br(m.t,1)} s</text>`});
 s+=quad(110,200,'Altura da água no lugar do bote (m)','m',d=>d.y,.8,.4)+quad(370,200,'Inclinação do bote de lado (graus)','g',d=>d.r,20,10);for(let t=0;t<=T;t+=6)s+=`<text x="${x(t)}" y="592" font-size="12" text-anchor="middle" fill="#59636e">${t}</text>`;
 s+=`<text x="${(70+x(T))/2}" y="614" font-size="13" text-anchor="middle" fill="#59636e">segundos depois da queda</text></svg>`;require('fs').writeFileSync(process.argv[ig+1],s)}
console.log(ruim?ruim+' com erro':'tudo certo');process.exit(ruim?1:0);
