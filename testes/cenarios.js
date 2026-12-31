// Confere o cenário dos 11 lugares fora da baía, sem tela: node testes/cenarios.js
// Marcos próprios, nada perto demais do barco, fundo suave, terra e batidas de acordo, caminho dos barcos na água, espaço para os acontecimentos e tamanho das malhas.
const fs=require('fs'),D=__dirname+'/../',le=f=>fs.readFileSync(D+f,'utf8');global.ENVS=new Function(le('dados.js')+';return ENVS')();const C=require(D+'cenarios.js'),PI=Math.PI;
let ruim=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x===''?'':'  '+x));if(!v)ruim++};
const SEA=new Function('return '+le('primeira.js').match(/const SEA=(\{.*?\});/)[1])(),OS=['costa','caribe','africa','medit','indico','pacifico','japao','norte','artico','antartida','australia'];
ok('os 11 lugares têm cenário',OS.every(i=>C.tem(i))&&C.IDS.length==11);ok('baía, mar aberto e fossa não têm',!C.tem('baia')&&!C.tem('mar')&&!C.tem('abismo')&&C.fundo(0,0,'mar')===null&&!C.terra(0,0,'mar')&&!C.batidasDe('mar').length);
// ---------- 1. Marcos próprios ----------
{const L=OS.map(i=>C.lugar(i).marcos),pior=[];for(let a=0;a<11;a++)for(let b=0;b<a;b++){const n=L[a].filter(x=>L[b].includes(x));if(n.length>1)pior.push(OS[a]+' e '+OS[b]+': '+n.join(', '))}ok('cada lugar tem pelo menos 4 marcos',L.every(l=>l.length>=4),L.map(l=>l.length).join(' '));ok('nenhum repete a lista de outro (no máximo 1 nome em comum)',!pior.length,pior.join('; '))}
let n=0;const R=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};
for(const id of OS){const L=C.lugar(id),e=[],M=C.monta(id),F=(x,z)=>C.fundo(x,z,id),T=(x,z)=>C.terra(x,z,id),B=C.batidasDe(id),base=SEA[id][0];
 // ---------- 2. Longe do barco ----------
 let perto=1e9,alto=0,quem='',ar=0,na=0,nan=0,tri=0;for(const m of M){tri+=m.I.length/3;for(let i=0;i<m.F.length;i+=5){const x=m.x+m.F[i],y=m.F[i+1],z=m.z+m.F[i+2],d=Math.hypot(x,z);if(!isFinite(x+y+z)){nan++;continue}if(y>-.5&&d<perto){perto=d;quem=m.n}alto=Math.max(alto,y);
   // nada em pé na água funda: embaixo de cada ponto há terra, raso, ou uma coisa que boia ou tem estaca (e está nas batidas)
   if(y>.6&&i%35==0){na++;if(!T(x,z)&&F(x,z)>7&&!B.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+22))ar++}}}
 const mo={};for(const m of L.moveis){if(!mo[m.malha]){const s=C.saco();C.MALHA[m.malha](s);const f=s.fim().F;let r=0;for(let i=0;i<f.length;i+=5)r=Math.max(r,Math.hypot(f[i],f[i+2]));mo[m.malha]=r}const r=mo[m.malha]*(m.e||1);let bate=0;for(let t=0;t<(m.anda?3000:1);t+=7){if(m.anda)m.anda(m,0,t);const d=Math.hypot(m.x,m.z)-r;if(!isFinite(d))nan++;if(d<perto){perto=d;quem=m.n}if(m.anda)for(let a=0;a<6.28;a+=1.05)if(T(m.x+Math.sin(a)*r,m.z+Math.cos(a)*r))bate++}if(bate)e.push(m.n+' passa em terra')}
 for(const b of B)if(Math.hypot(b.x,b.z)-b.r<45)e.push('batida a '+(Math.hypot(b.x,b.z)-b.r).toFixed(0)+' m');
 if(nan)e.push(nan+' pontos quebrados');if(perto<45)e.push(quem+' a '+perto.toFixed(0)+' m do barco');if(ar/na>.02)e.push((100*ar/na).toFixed(0)+'% dos pontos em pé sobre água funda');
 // ---------- 3. Fundo ----------
 let deg=0,onde='',mi=1e9,ma=-1e9;const anda=(x0,z0,dx,dz,k)=>{let a=F(x0,z0);for(let i=1;i<=k;i++){const x=x0+dx*i,z=z0+dz*i,b=F(x,z);if(!isFinite(b)){nan++;continue}mi=Math.min(mi,b);ma=Math.max(ma,b);if(a>0&&b>0){const g=Math.abs(b-a);if(g>deg){deg=g;onde=x.toFixed(0)+','+z.toFixed(0)}}a=b}};
 for(let q=-900;q<=900;q+=11){anda(-900,q,1,0,1800);anda(q,-900,0,1,1800)}for(let a=0;a<360;a+=2)anda(0,0,Math.sin(a*PI/180),Math.cos(a*PI/180),900);
 let rb=1e9;for(let a=0;a<6.3;a+=.1)for(let r=0;r<=30;r+=3)rb=Math.min(rb,F(Math.sin(a)*r,Math.cos(a)*r));let on=0;for(let a=0;a<6.3;a+=.2)for(let r=0;r<=12;r+=4)if(C.onda(Math.sin(a)*r,Math.cos(a)*r,base,id)!=Infinity)on++;
 if(nan)e.push('fundo quebrado');if(deg>1)e.push('degrau de '+deg.toFixed(2)+' m por metro em '+onde);if(rb<=3)e.push('fundo de '+rb.toFixed(1)+' m perto do barco');if(ma>L.m)e.push('mais fundo que o lugar');if(on)e.push('o mar embaixo do barco mudou');if(mi>=0&&L.chao.some(p=>!p.fora))e.push('nenhuma terra');
 // ---------- 4. Terra, fundo e batidas ----------
 let se=0,fora=0,area=0,cobre=0;for(let i=0;i<40000;i++){const x=(R()-.5)*1700,z=(R()-.5)*1700,t=T(x,z),f=F(x,z);if(f<0&&!t)se++;if(t){area++;if(B.some(b=>Math.hypot(b.x-x,b.z-z)<=b.r+3))cobre++}}for(const b of B)for(let k=0;k<9;k++){const a=k*PI/4,r=k==8?0:b.r*.9;if(!T(b.x+Math.sin(a)*r,b.z+Math.cos(a)*r))fora++}
 if(se)e.push(se+' pontos secos que não são terra');if(fora>B.length*9*.01)e.push(fora+' pontos de batida fora da terra');if(cobre/area<.8)e.push('batidas cobrem só '+(100*cobre/area).toFixed(0)+'% da terra');
 // ---------- A beira de fora desce fundo ----------
 // com maré baixa e no cavado de uma onda grande a ilha não pode ficar pendurada
 {const raso=L.chao.filter(p=>!p.dist).map(p=>M.find(m=>m.n==p.n)).filter(m=>{if(!m)return false;let y=0;for(let i=1;i<m.F.length;i+=5)y=Math.min(y,m.F[i]);return y>-5}).map(m=>m.n);if(raso.length)e.push('base rasa: '+raso.join(', '))}
 // ---------- 5. Espaço para os acontecimentos ----------
 // a mesma procura de cenas.js (frente): bicho perto, baleias em fila, iceberg e erupção, e o caminho reto do navio
 const A=(x,z,f)=>C.livre(x,z,f,id),acha=(a,b,esp,f,raio)=>{let s=0;for(let q=0;q<80;q++)for(let i=0;i<90;i++){const e=esp+Math.max(0,i-22)*.05,az=(R()*2-1)*e,d=(a+(b-a)*R())*(i>60?.7:1),x=Math.sin(az)*d,z=Math.cos(az)*d;if(!A(x,z,f)||raio&&![0,1,2,3,4,5].every(k=>A(x+Math.sin(k*1.05)*raio,z+Math.cos(k*1.05)*raio,f)))continue;s++;break}return s/80},pe=acha(12,58,.5,6,0),lo=Math.min(acha(130,230,.4,12,60),acha(130,200,.4,10,45),acha(230,330,.35,20,40));
 let nav=0;for(let q=0;q<60;q++)for(let k=0;k<90;k++){const lg=k>30,az=(R()*2-1)*(.5+k*.045),d=lg?100+190*R():120+70*R(),h=az+PI/2*(k%2?1:-1)+(R()-.5)*(lg?1:.5),r=q%2?420:330;let bom=true;for(let u=-r;u<=r&&bom;u+=22)if(!A(Math.sin(az)*d+Math.sin(h)*u,Math.cos(az)*d+Math.cos(h)*u,6))bom=false;if(bom){nav++;break}}
 if(nav<48)e.push('navio quase não acha caminho: '+(100*nav/60).toFixed(0)+'%');if(pe<1)e.push('pouca água perto: '+(100*pe).toFixed(0)+'%');if(lo<.9)e.push('pouca água ao longe: '+(100*lo).toFixed(0)+'%');
 if(tri>14000)e.push('malha grande demais');if(L.luzes.some(l=>![l.x,l.y,l.z,l.f].every(isFinite)))e.push('luz quebrada');
 const q=C.monta(id,.6).reduce((a,m)=>a+m.I.length/3,0);
 ok(id.padEnd(10)+(e.length?e.join('; '):''),!e.length,'mais perto '+perto.toFixed(0)+' m, topo '+alto.toFixed(0)+' m, fundo no barco '+F(0,0).toFixed(0)+' m, degrau '+deg.toFixed(2)+', '+B.length+' batidas ('+(100*cobre/area).toFixed(0)+'% da terra), acha água '+(100*pe).toFixed(0)+'% perto e '+(100*lo).toFixed(0)+'% longe, navio '+(100*nav/60).toFixed(0)+'%, '+tri+' triângulos ('+q+' na TV)')}
// ---------- 6. Tempo ----------
{let ms=1e9;for(let q=0;q<3;q++){const t=process.cpuUsage().user;for(const id of OS)for(let i=0;i<64;i++)for(let j=0;j<64;j++)C.onda(i*3-96,j*3-96,SEA[id][0],id);ms=Math.min(ms,(process.cpuUsage().user-t)/1e3/11)}ok('uma carta do raso inteira em menos de 25 ms',ms<25,ms.toFixed(1)+' ms')}
// ---------- 7. Profundidade ----------
// a pedra é puxada para perto só o bastante para o pé dela ganhar da água da mesma distância, contando os degraus da tela de 16 bits; e quem boia na frente do morro continua na frente
{const n0=.08,f0=6000,w=(z,b)=>Math.floor((.5+.5*((f0+n0)/(f0-n0)-2*f0*n0/((f0-n0)*z)))*(2**b-1));for(const b of[16,24]){const src=C.puxa({DEPTH_BITS:1,getParameter:()=>b});let treme=0,faixa=0,onde=0;for(let z=140;z<=1200;z+=5){if(w(z*C.puxado(z),b)>=w(z,b))treme++;const q=z-z*C.puxado(z);if(z<=500&&q>faixa){faixa=q;onde=z}}
 ok('profundidade de '+b+' bits: o pé da pedra ganha da água',!treme&&src.startsWith('k=1.-'),treme+' distâncias empatadas');ok('e o morro só tapa quem está encostado nele',faixa<(b==24?45:100),'até '+faixa.toFixed(0)+' m, com o morro a '+onde+' m')}}
console.log(ruim?ruim+' problema(s)':'tudo certo');process.exit(ruim?1:0);
