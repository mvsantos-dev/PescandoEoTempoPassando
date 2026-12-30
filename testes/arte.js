// Confere os sprites e as curiosidades das 300 espécies e dos 42 gigantes, sem navegador. Uso: node testes/arte.js [quantos pares parecidos mostrar]
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../',N=+(process.argv[2]||12);
vm.runInThisContext(fs.readFileSync(R+'arte.js','utf8')+fs.readFileSync(R+'moldes.js','utf8')+';globalThis.T_={moldeBuf,INK,hex}');
const{moldeBuf,INK,hex}=T_,{ARTE,CURIO}=require('../especies-arte.js'),E=require('../docs/especies.json'),G=require('../docs/gigantes.json'),todos=[...E,...G];
let erros=0;const erro=t=>{erros++;if(erros<60)console.log('  ERRO '+t)},ok=(t,antes)=>console.log((erros==antes?'ok   ':'FALHA ')+t);
let k=erros;
if(E.length!=300||G.length!=42)erro('esperava 300 e 42, veio '+E.length+' e '+G.length);
for(const e of todos){const a=ARTE[e.id];if(!a)erro('sem arte: '+e.id);else{if(!moldeBuf.moldes.includes(a.m))erro('molde não existe: '+e.id+' '+a.m);if(!(a.c&&a.c.length>=5&&a.c.every(c=>/^#[0-9a-f]{6}$/.test(c))))erro('cores erradas: '+e.id)}}
for(const id in ARTE)if(!todos.some(e=>e.id==id))erro('arte de id que não existe: '+id);
ok('arte de '+E.length+' espécies e '+G.length+' gigantes, em '+new Set(todos.map(e=>ARTE[e.id]&&ARTE[e.id].m)).size+' moldes',k);
k=erros;const vistas=new Map();let maior=0;
for(const e of todos){const c=CURIO[e.id];if(!c){erro('sem curiosidade: '+e.id);continue}maior=Math.max(maior,c.length);if(c.length>110)erro('curiosidade com '+c.length+' letras: '+e.id);if(!/^[A-ZÀ-Ú0-9]/.test(c)||!/[.!]$/.test(c))erro('curiosidade sem maiúscula ou ponto: '+e.id);if(vistas.has(c))erro('curiosidade repetida: '+e.id+' e '+vistas.get(c));vistas.set(c,e.id)}
for(const id in CURIO)if(!todos.some(e=>e.id==id))erro('curiosidade de id que não existe: '+id);
ok('curiosidades: '+vistas.size+' diferentes, a maior com '+maior+' letras',k);
// desenho: de L=12 (miniatura) a L=88 (ficha)
k=erros;let t0=Date.now(),n=0;const pinta=B=>{let q=0;for(const p of B.p)if(p)q++;return q};
for(const L of[12,16,24,32,40,60,88])for(const e of todos){const a=ARTE[e.id];if(!a||!moldeBuf.moldes.includes(a.m))continue;let F;moldeBuf.cortes=0;
 try{F=[0,1,2,3].map(q=>moldeBuf(a,L,q))}catch(x){erro(e.id+' L='+L+': '+x.message);continue}n+=4;
 if(moldeBuf.cortes)erro(e.id+' L='+L+': cortado pela folha de desenho');const jeitos=new Set();
 F.forEach(({B,gl,nx,ny},q)=>{const c=pinta(B);if(c<L*.9)erro(e.id+' L='+L+' quadro '+q+': quase vazio, '+c+' pontos');if(B.w!=F[0].B.w||B.h!=F[0].B.h)erro(e.id+' L='+L+': quadros de tamanho diferente');
  for(let x=0;x<B.w;x++)if(B.get(x,0)||B.get(x,B.h-1)){erro(e.id+' L='+L+': encosta em cima ou embaixo');break}for(let y=0;y<B.h;y++)if(B.get(0,y)||B.get(B.w-1,y)){erro(e.id+' L='+L+': encosta do lado');break}
  if(!(nx>=0&&ny>=0&&nx<B.w&&ny<B.h))erro(e.id+' L='+L+': boca fora da imagem');if(gl&&!(gl[0]>=-2&&gl[1]>=-2&&gl[0]<=B.w+2&&gl[1]<=B.h+2))erro(e.id+' L='+L+': brilho fora da imagem');for(const p of B.p)if(p&&!/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(p)){erro(e.id+' L='+L+': cor estranha '+p);break}jeitos.add(B.p.join())});
 // na ficha os quatro quadros são diferentes; na miniatura basta mexer
 if(jeitos.size<(L>=40?4:L>=24?3:2))erro(e.id+' L='+L+': só '+jeitos.size+' quadros diferentes')}
const ms=(Date.now()-t0)/n;ok(n+' quadros de L=12 a L=88: nenhum vazio nem cortado, boca dentro ('+ms.toFixed(2)+' ms por quadro)',k);
// parecença entre dois bichos da mesma região: média, ponto a ponto, da diferença de cor e de contorno; 1 é igual
k=erros;const L=40,lido=new Map(),le=a=>{let r=lido.get(a);if(!r){const{B}=moldeBuf(a,L,0);lido.set(a,r={w:B.w,h:B.h,p:B.p.map(c=>c&&hex(c.length==4?'#'+[...c.slice(1)].map(x=>x+x).join(''):c))})}return r};
const igual=(a,b)=>{let m=0;const dx0=Math.round((a.w-b.w)/2),dy0=Math.round((a.h-b.h)/2);for(let sy=-1;sy<=1;sy++)for(let sx=-1;sx<=1;sx++){const dx=dx0+sx,dy=dy0+sy;let s=0,u=0;
 for(let y=Math.min(0,dy);y<Math.max(a.h,b.h+dy);y++)for(let x=Math.min(0,dx);x<Math.max(a.w,b.w+dx);x++){const p=x>=0&&y>=0&&x<a.w&&y<a.h?a.p[y*a.w+x]:null,X=x-dx,Y=y-dy,q=X>=0&&Y>=0&&X<b.w&&Y<b.h?b.p[Y*b.w+X]:null;if(!p&&!q)continue;u++;if(!p||!q){s++;continue}s+=Math.min(1,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/160)}m=Math.max(m,1-s/u)}return m};
const pares=[],LIM=.82,grupos=[...new Set(E.map(e=>e.regiao))].map(r=>[r,E.filter(e=>e.regiao==r)]).concat([['Gigantes',G]]);
for(const[r,l]of grupos)for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=ARTE[l[i].id],b=ARTE[l[j].id];if(a&&b)pares.push([igual(le(a),le(b)),l[i].nome,l[j].nome,r])}
pares.sort((a,b)=>b[0]-a[0]);for(const p of pares)if(p[0]>LIM)erro('parecidos demais ('+p[0].toFixed(3)+'): '+p[1]+' e '+p[2]+', '+p[3]);
ok(pares.length+' pares da mesma região comparados, nenhum acima de '+LIM,k);console.log('mais parecidos:');for(const p of pares.slice(0,N))console.log('  '+p[0].toFixed(3)+'  '+p[1]+' / '+p[2]+' ('+p[3]+')');
console.log(erros?erros+' erros':'tudo certo');process.exit(erros?1:0);
