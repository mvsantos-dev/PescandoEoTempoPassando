// Confere as ondas soltas (ONDA, em oceano.js) e o que elas fazem com os barcos: o anel de um bicho grande que cai na água e a queda (QUEDA), em que a água sobe com o barco e some debaixo dele.
// node testes/onda.js                    (perto de 40 segundos)
// node testes/onda.js --anel             só o anel
// node testes/onda.js --queda x.svg      desenha a altura e a aceleração dos 5 barcos nas duas quedas
// node testes/onda.js --grafico x.svg    desenha a altura da água e a inclinação do bote a 12, 20 e 50 m
const J=require('./barco.js'),MAR=require('../mar.js'),{B3,OFF,FP,G,QUEDA,ONDA,novo,passo,mar,vento}=J,dt=1/120,GR=57.2958,NOME=J.BOATS.map((b,i)=>['bote','lancha de alumínio','lancha','traineira','arrastão'][i]||b.n.toLowerCase());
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
{const o=novo(0);liso();for(const w of[{tipo:0,x:20,z:9,H:1.2,fr:9,fi:1},{tipo:1,x:-60,z:40,H:1,dir:1.2,r0:18},{tipo:2,x:-120,z:0,H:7,dir:1.57,T:9,L:120,r0:60},{tipo:3,x:3,z:-9,H:.8,r0:5,va:1.1},{tipo:4,x:-4,z:6,H:3,r0:12,va:-2.4,gi:2}]){J.oc.on=[];const o=J.oc.solta({pu:.6,...w});o.va=w.va||0;o.gi=w.gi||0;for(let k=0;k<120*9;k++)J.oc.anda(dt);let e=0,s=0;const h=.02;for(let k=0;k<300;k++){const x=(k*.7549%1-.5)*120,z=(k*.5698%1-.5)*120,g=(a,b)=>FP.agua(a,b).y,q={...FP.agua(x,z)},ix=(g(x+h,z)-g(x-h,z))/2/h,iz=(g(x,z+h)-g(x,z-h))/2/h;e=Math.max(e,Math.abs(q.ix-ix),Math.abs(q.iz-iz));s=Math.max(s,Math.abs(ix),Math.abs(iz))}
  let v=0,vm=0;for(let k=0;k<40;k++){const x=(k*.7549%1-.5)*80,z=(k*.5698%1-.5)*80,q={...FP.agua(x,z)};J.oc.atr=dt;const a=FP.agua(x,z).y;J.oc.atr=-dt;const b=FP.agua(x,z).y;J.oc.atr=0;v=Math.max(v,Math.abs(q.vy-(b-a)/2/dt));vm=Math.max(vm,Math.abs(q.vy))}
  ok(['anel','esteira','pacote','morro','cava'][w.tipo]+': inclinação e velocidade coerentes com a altura',e<Math.max((w.tipo==1?.3:.12)*s,.004)&&v<Math.max(.14*vm,.02),'erro '+br(e,3)+' de '+br(s,3)+'; '+br(v,3)+' de '+br(vm,3)+' m/s')}}
// custo na física
{novo(0);liso();const n=2e5,t=f=>{const a=process.hrtime.bigint();for(let i=0;i<n;i++)f(i);return Number(process.hrtime.bigint()-a)/n};const a=t(i=>FP.agua(i%40-20,i%31-15));for(let i=0;i<4;i++)J.oc.solta({x:20*i,z:9,H:1});passo();const b=t(i=>FP.agua(i%40-20,i%31-15));ok('4 ondas ao mesmo tempo custam pouco',b-a<1500,((b-a)/1000).toFixed(2)+' µs a mais por ponto (o mar custa '+(a/1000).toFixed(2)+')')}

// ---------- A queda ----------
// Em todas as contas a aceleração do barco é a média de 0,1 s: é o que o corpo sente. Um passo sozinho chega a 3 g na batida.
const HMAX=[.5,1,1.4,2,2.5,.5,.5,2]/* a canoa no mar do bote, a lancha oceânica no da traineira */,MEDE=12,Q={},faz=(q,f)=>{while(q.vivo){f&&f();passo()}};
// roda uma queda e devolve o que o barco fez. hs: mar em volta (0 é liso)
function queda(n,i,{hs=0,sem=7,k=1}={}){const c=novo(i);if(hs){mar('mar',4+hs*2,sem);vento(4+hs*2);J.oc.amp=Math.min(3,hs/Math.hypot(MAR.m.H,MAR.m.h));MAR.m.h*=J.oc.amp}else liso();for(let t=0;t<600;t++)passo();G.bail=0;
 const b=B3[i],q=QUEDA.nova(J.oc,{n,barco:i,rumo:Math.PI/2,k}),D=[];let on=0;
 const olha=()=>{let bo=9;for(const s of[-1,1]){const w=FP.casco([b.b*s,b.s0,b.zm]);bo=Math.min(bo,w[1]-FP.agua(w[0],w[2]).y)}on=Math.max(on,J.oc.on.length);D.push({t:q.t,y:c.y,v:c.vy,g:0,in:Math.hypot(c.r,c.p)*GR,bo,ag:FP.agua(0,0).y})};
 while(q.vivo){passo();olha()}for(let t=0;t<360;t++){passo();q.t+=dt;olha()}
 D.forEach((d,j)=>{if(j>=MEDE)d.g=(d.v-D[j-MEDE].v)/(MEDE*dt)/9.81});const E=D.filter(d=>d.t>q.cai-.3&&d.t<q.fundo+1.6),S=E.filter(d=>d.g<-.5),me=(l,f)=>l.reduce((a,d)=>a+f(d),0)/(l.length||1),mi=(l,f)=>Math.min(...l.map(f)),ma=(l,f)=>Math.max(...l.map(f));
 return{q,D,on,cai:ma(E,d=>d.y)-mi(E,d=>d.y),solto:S.length*dt,media:me(S,d=>d.g),pico:mi(E,d=>d.g),bate:ma(E,d=>d.g),in:ma(D,d=>d.in),bo:mi(D,d=>d.bo),bail:G.bail,falhas:c.falhas,fim:ma(D.slice(-120),d=>Math.abs(d.y))}}
if(!process.argv.includes('--anel')){
 // a conta do desenho, lida do texto do shader e feita aqui, tem de dar o mesmo que a da física
 {const T=ONDA.glsl(''),f={};for(const[n,t]of[[4,'3.5'],[3,'2.5']]){const l=T.split('if(d.x>'+t+'){')[1].split('continue;')[0].replace('float ','let ').replace('S+=','return ').replace('*q,',',');f[n]=new Function('A','r','b','d','const{min,max,exp,abs}=Math,smoothstep=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},vec4=(...a)=>a;'+l)}
  let e=0;novo(0);liso();for(const tipo of[3,4]){J.oc.on=[];const o=J.oc.solta({tipo,x:0,z:0,H:3,r0:11,be:.3});o.x=o.z=0;o.t=1;for(let k=0;k<400;k++){const x=k*.1,v=ONDA.soma([o],x,0,0,0,0),g=f[tipo](3,Math.max(x,.01),{w:11},{x:tipo,y:0,z:.3,w:0});e=Math.max(e,Math.abs(v[0]-g[0]),Math.abs(v[1]-g[1]*x))}}ok('morro e cava: o desenho usa a mesma conta da física',e<1e-4,'maior diferença '+e.toExponential(1))}
 // nenhum salto na água, do começo ao fim, com as quatro vagas cheias, e largando no meio em qualquer hora
 {let e=0,ac=0,mx=0,sobra=0;const P=[[0,0],[1.6,0],[5,3],[-8,2],[12,-6],[-3,16],[20,9]],roda=(n,i,corta,cheio)=>{novo(i);liso();if(cheio)for(let j=0;j<4;j++)J.oc.solta({x:20+9*j,z:15,H:.6+.1*j});for(let k=0;k<400;k++)passo();const q=QUEDA.nova(J.oc,{n,barco:i,rumo:1});let a=P.map(p=>({...FP.agua(...p)})),va=0;
   while(q.vivo){if(corta&&q.t>corta){q.corta()}passo();const b=P.map(p=>({...FP.agua(...p)}));b.forEach((d,j)=>{if(!cheio||i==0)e=Math.max(e,Math.abs(d.y-a[j].y-(d.vy+a[j].vy)/2*dt))});if(corta&&q.t>corta+.05)ac=Math.max(ac,Math.abs(b[0].vy-va)/dt/9.81);va=b[0].vy;a=b;mx=Math.max(mx,J.oc.on.length)}sobra=Math.max(sobra,Math.abs(FP.agua(0,0).y)*(cheio?0:1))};
  for(const n of[0,1,2])roda(n,0);roda(2,4);for(const t of[2,5.6,7.3,8.4,9.2,10.6,13])roda(2,0,t);const ea=e;e=0;roda(2,0,0,1);roda(2,0,8.5,1);
  ok('a água nunca salta: começo, fim e largada no meio',ea<.004,'maior passo fora da velocidade dela '+br(ea*1000,1)+' mm');ok('com 4 ondas soltas já no mar, a mais fraca some aos poucos e dá lugar',mx<=4&&e<.02,'no máximo '+mx+' ao mesmo tempo, passo de '+br(e*1000,1)+' mm');ok('largada no meio: a água volta macia ao nível',ac<.5&&sobra<.02,'até '+br(ac)+' g')}
 // o que boia: abrindo, a água sai para os lados; enchendo, volta. A cava grande gira
 {novo(0);liso();const q=QUEDA.nova(J.oc,{n:2,barco:0,rumo:0}),p=[7,0];let abre=0,fecha=0,gira=0;const x0=()=>Math.hypot(p[0],p[1]-q.fx);let r=x0();while(q.vivo){passo();const a=FP.agua(p[0],p[1]);gira=Math.max(gira,Math.abs(a.vz));p[0]+=a.vx*dt;p[1]+=a.vz*dt;const n=x0();if(q.fase=='cai')abre+=n-r;if(q.fase=='enche')fecha+=n-r;r=n}
  ok('o que boia é levado: afasta quando abre, volta quando enche e roda',abre>.3&&fecha<-.5&&gira>1,'afasta '+br(abre)+' m, volta '+br(-fecha)+' m, roda a até '+br(gira,1)+' m/s')}
 for(const n of[1,2])NOME.forEach((nome,i)=>{const r=Q[n+''+i]=queda(n,i);ok(['','primeira queda','queda grande'][n]+', '+nome+': o chão some e volta',r.solto>.38&&r.solto<.93&&r.media<-.5&&r.bate>.4&&r.bate<2&&r.in<8&&r.bo>0&&r.bail<.1&&!r.falhas&&r.fim<.25&&r.on<=4,'cai '+br(r.cai,1)+' m; '+br(r.solto)+' s com menos de meio peso, média '+br(r.media)+' g, pico '+br(r.pico)+'; bate com +'+br(r.bate)+' g; inclina '+br(r.in,1)+'°; borda a '+br(r.bo)+' m da água; embarca '+br(r.bail*100,0)+'%')});
 {const a=NOME.map((_,i)=>Q['2'+i].cai);ok('a segunda é maior que a primeira em todos',a.every((v,i)=>v>Q['1'+i].cai*1.5))}
 {const r=NOME.map((_,i)=>queda(0,i));ok('ensaio: sobe e desce macio, sem queda',r.every(a=>a.pico>-.35&&a.cai>.6&&a.in<6),r.map((a,i)=>br(a.cai,1)+' m, '+br(a.pico)+' g').join('; '))}
 {const r=[.5,.15].map(k=>queda(2,0,{k})),g=Q['20'];ok('conforto: metade e quase nada',Math.abs(r[0].cai/g.cai-.5)<.06&&r[0].pico>-.75&&r[1].cai<1&&r[1].pico>-.25,r.map(a=>br(a.cai,1)+' m, '+br(a.pico)+' g').join('; '))}
 // no pior mar em que a cena pode acontecer, três sementes por barco
 NOME.forEach((nome,i)=>{const R=[3,8,21].map(sem=>queda(2,i,{hs:HMAX[i],sem})),m=f=>Math.max(...R.map(f));ok('mar de '+br(HMAX[i],1)+' m, '+nome+': não vira nem enche',m(r=>r.in)<30&&m(r=>r.bail)<.5&&m(r=>r.falhas)==0&&m(r=>r.pico)<-.5,'inclina até '+br(m(r=>r.in),1)+'°, embarca até '+br(m(r=>r.bail)*100,0)+'%, menor borda '+br(-m(r=>-r.bo))+' m, solto '+R.map(r=>br(r.solto)).join(', ')+' s')});
}
const iq=process.argv.indexOf('--queda');
if(iq>0){const W=1180,C=['#257de0','#f47230'],x0=70,L=206,S=18,T0=-6.5,T1=9,tit='#191919',sec='#666666',X=(i,t)=>x0+i*(L+S)+(t-T0)/(T1-T0)*L;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="640" viewBox="0 0 ${W} 640" font-family="system-ui,sans-serif"><rect width="100%" height="100%" fill="#ffffff"/><text x="${x0}" y="32" font-size="19" font-weight="700" fill="${tit}">A queda nos cinco barcos, com o mar liso</text><text x="${x0}" y="54" font-size="13" fill="${sec}">O zero é a hora em que a água some debaixo do casco. Faixa cinza: menos da metade do peso.</text>`;
 ['Primeira queda','Queda grande'].forEach((n,k)=>s+=`<line x1="${x0+k*150}" x2="${x0+18+k*150}" y1="74" y2="74" stroke="${C[k]}" stroke-width="2"/><text x="${x0+24+k*150}" y="78" font-size="13" fill="${tit}">${n}</text>`);
 const linha=(y0,h,a,b,pas,nome,f,casas,faixa)=>{const Y=v=>y0+h-(v-a)/(b-a)*h;s+=`<text x="${x0}" y="${y0-26}" font-size="14" font-weight="600" fill="${tit}">${nome}</text>`;NOME.forEach((nm,i)=>{if(faixa)s+=`<rect x="${X(i,T0)}" y="${Y(-.5)}" width="${L}" height="${Y(a)-Y(-.5)}" fill="#efefef"/>`;s+=`<text x="${X(i,T0)}" y="${y0-8}" font-size="12" fill="${sec}">${nm}</text>`;for(let v=a;v<=b+1e-6;v+=pas){s+=`<line x1="${X(i,T0)}" x2="${X(i,T1)}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v)<1e-6?'#c2c2c2':'#e7e7e7'}"/>`;if(!i)s+=`<text x="${x0-8}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="${sec}">${br(Math.abs(v)<1e-6?0:v,casas)}</text>`}
   for(let t=-6;t<=9;t+=3)s+=`<text x="${X(i,t)}" y="${y0+h+17}" font-size="11" text-anchor="middle" fill="${sec}">${t}</text>`;
   [1,2].forEach(n=>{const r=Q[n+''+i],D=r.D.filter((d,j)=>j%3==0&&d.t-r.q.cai>=T0&&d.t-r.q.cai<=T1);s+=`<path d="M${D.map(d=>X(i,d.t-r.q.cai).toFixed(1)+' '+Y(Math.max(a,Math.min(b,f(d)))).toFixed(1)).join('L')}" fill="none" stroke="${C[n-1]}" stroke-width="2" stroke-linejoin="round"/>`});
   if(faixa)s+=`<text x="${X(i,T1)}" y="${y0+h+38}" font-size="11.5" text-anchor="end" fill="${sec}">solto ${br(Q['1'+i].solto)} s e ${br(Q['2'+i].solto)} s</text>`;else s+=`<text x="${X(i,T1)}" y="${Y(2.6)}" font-size="11.5" text-anchor="end" fill="${sec}">cai ${br(Q['1'+i].cai,1)} m e ${br(Q['2'+i].cai,1)} m</text>`})};
 linha(134,190,-8,4,2,'Altura do barco (m)',d=>d.y,0);linha(398,170,-1,2,.5,'Aceleração do barco (g, média de 0,1 s)',d=>d.g,1,1);
 s+=`<text x="${W/2}" y="630" font-size="13" text-anchor="middle" fill="${sec}">segundos</text></svg>`;require('fs').writeFileSync(process.argv[iq+1],s)}
const ig=process.argv.indexOf('--grafico');
if(ig>0){const W=960,C=['#2a78d6','#1baf7a','#eda100'],R=[12,20,50],T=36,x=t=>70+t/T*(W-190),quad=(y0,h,tit,un,f,m,pas)=>{const y=v=>y0+h/2-v/m*h/2;let s=`<text x="70" y="${y0-14}" font-size="15" font-weight="600" fill="#1f2328">${tit}</text>`;for(let v=-m;v<=m+1e-6;v+=pas)s+=`<line x1="70" x2="${x(T)}" y1="${y(v)}" y2="${y(v)}" stroke="${Math.abs(v)<1e-6?'#9aa0a6':'#e6e8eb'}"/><text x="62" y="${y(v)+4}" font-size="12" text-anchor="end" fill="#59636e">${br(v,un=='m'?1:0)}</text>`;
  R.forEach((r,i)=>{const D=L[r].filter((d,k)=>k%6==0&&d.t<T);s+=`<path d="M${D.map(d=>x(d.t).toFixed(1)+' '+y(f(d)).toFixed(1)).join('L')}" fill="none" stroke="${C[i]}" stroke-width="2"/>`});return s};
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="640" font-family="system-ui,sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="70" y="34" font-size="19" font-weight="700" fill="#1f2328">Onda da queda da baleia: água e bote a 12, 20 e 50 m</text>`;
 R.forEach((r,i)=>{const m=mede(L[r]),lx=70+i*270;s+=`<rect x="${lx}" y="50" width="12" height="12" rx="3" fill="${C[i]}"/><text x="${lx+18}" y="61" font-size="13" fill="#1f2328">${r} m: ${br(m.h)} m, chega aos ${br(m.t,1)} s</text>`});
 s+=quad(110,200,'Altura da água no lugar do bote (m)','m',d=>d.y,.8,.4)+quad(370,200,'Inclinação do bote de lado (graus)','g',d=>d.r,20,10);for(let t=0;t<=T;t+=6)s+=`<text x="${x(t)}" y="592" font-size="12" text-anchor="middle" fill="#59636e">${t}</text>`;
 s+=`<text x="${(70+x(T))/2}" y="614" font-size="13" text-anchor="middle" fill="#59636e">segundos depois da queda</text></svg>`;require('fs').writeFileSync(process.argv[ig+1],s)}
console.log(ruim?ruim+' com erro':'tudo certo');process.exit(ruim?1:0);
