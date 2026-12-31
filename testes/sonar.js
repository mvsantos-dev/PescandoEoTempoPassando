// Sonar, relevo e naufrágios (sonar.js, relevo.js) sem tela: tempo do eco e largura do feixe contra as tabelas de docs/exploracao-e-misterio.md, arco, risco comprido, cone, estrutura parada e cardume que anda.
// node testes/sonar.js           (poucos segundos)        --mostra mar 0   desenha em letras a passada por cima da estrutura 0 do lugar
const vm=require('vm'),fs=require('fs'),D=__dirname+'/../',c=vm.createContext({console,Math,setTimeout});
for(const f of['dados','clima','especies-arte','especies','relevo','sonar'])vm.runInContext(fs.readFileSync(D+f+'.js','utf8'),c,{filename:f+'.js'});
// o mínimo do jogo em volta: ninguém na água além do que o teste puser
vm.runInContext('var S={env:5,son:{a:0,c:0},view:1},OFF={x:0,z:0},tide={h:0},sky={sunI:1,r:0},G={t:0},PESCA={fundo:()=>8,vizinhos:()=>globalThis.viz||[]},BICHOS={lista:[]},E=ENVS[5],MARGEM={on:true};var lugar=i=>{S.env=i;E=ENVS[i]};globalThis.T={SONAR,RELEVO,S,OFF,ENVS,BICHOS,G,lugar,ESPECIES,PESCA}',c);
const{SONAR,RELEVO,S,OFF,ENVS,BICHOS,G,lugar,ESPECIES}=vm.runInContext('T',c);let ruim=0;const ok=(n,q,x='')=>{console.log((q?'ok   ':'ERRO ')+' '+n+'  '+x);if(!q)ruim++},perto=(a,b,e)=>Math.abs(a-b)<=e;
let R=7;const sorte=()=>{R=(R*16807)%2147483647;return R/2147483647},N=84;
const linha=(F,m)=>m*N/F,forte=v=>{let j=0;for(let i=1;i<N;i++)if(v[i]>v[j])j=i;return j};
// uma passada: devolve as colunas. passo em metros do jogo por coluna
function passada(o,ang,F,passo=.5,sobra=20,fundoTambem=true){const L=o.L*.5+sobra,l=[];for(let u=-L;u<=L;u+=passo){const X=o.x+Math.sin(ang)*u,Z=o.z+Math.cos(ang)*u;const q=SONAR.alvos(X,Z,F);l.push({u,X,Z,n:q.o.length?q.o[0].k:0,v:SONAR.coluna({N,F,fundo:fundoTambem?SONAR.chaoDe(X,Z):[],alvos:q.a,mar:.3,chiado:0},sorte)})}return l}
const maior=o=>{let m=1e9;for(const p of o.P)m=Math.min(m,p[2]);return Math.max(...o.P.map(p=>p[2]))};
if(process.argv[2]=='--mostra'){const i=ENVS.findIndex(e=>e.id==(process.argv[3]||'mar'));lugar(i);const o=RELEVO.lista[+process.argv[4]||0],p=RELEVO.chao(o.x,o.z),F=SONAR.FX(ENVS[i]).find(v=>v>p*1.12),l=passada(o,o.h,F,o.L/50,o.L*.4);console.log(o.id,o.k,o.L+' m',p.toFixed(0)+' m, faixa '+F);for(let j=0;j<N;j+=2)console.log(l.map(k=>' .:-=+*#'[Math.max(k.v[j],k.v[j+1])]).join(''));process.exit()}

// tabelas do documento, som a 1.500 m/s e feixe de 20 graus
const TAB=[[10,13.3,3.53],[30,40,10.58],[70,93.3,24.69],[200,266.7,70.53],[1000,1333.3,352.65]];
ok('tempo do eco igual à tabela',TAB.every(([r,ms])=>perto(SONAR.eco(r)*1000,ms,.06)),TAB.map(([r])=>r+' m '+(SONAR.eco(r)*1000).toFixed(1)+' ms').join(', '));
ok('largura do feixe igual à tabela',TAB.every(([r,,d])=>perto(SONAR.mancha(r),d,.006)),TAB.map(([r])=>r+' m '+SONAR.mancha(r).toFixed(2)+' m').join(', '));
ok('alvo a 40 m de fundo e 6 m de lado parece estar a 40,45 m',perto(SONAR.reta(40,6),40.45,.005),SONAR.reta(40,6).toFixed(2)+' m');
// um peixe parado e o barco passando: arco
{const F=50,V=[];for(let u=-12;u<=12;u+=.25)V.push([u,SONAR.coluna({N,F,fundo:[],alvos:[[Math.abs(u),40,.8,.2,1]],chiado:0},sorte)]);const c1=V.filter(([,v])=>v.some((k,i)=>i>10&&k)),y=c1.map(([,v])=>v.findIndex((k,i)=>i>10&&k)),meio=y[y.length>>1],larg=c1.length*.25;
 ok('peixe parado, barco passando: arco que se vê, com as pontas mais fundas (3 linhas ou mais)',y[0]>=meio+3&&y[y.length-1]>=meio+3&&Math.min(...y)>=meio,'topo na linha '+meio+', pontas em '+y[0]+' e '+y[y.length-1]);
 ok('o arco tem a largura do feixe',perto(larg,SONAR.mancha(40),1.2),larg.toFixed(1)+' m, feixe de '+SONAR.mancha(40).toFixed(1)+' m');ok('fora do cone ninguém aparece',V.filter(([u])=>Math.abs(u)>SONAR.mancha(40)/2+.01).every(([,v])=>v.every((k,i)=>i<=2||!k)));
 const W=[];for(let i=0;i<60;i++)W.push(SONAR.coluna({N,F,fundo:[],alvos:[[2,30,.7,.2,1]],chiado:0},sorte));const l=W.map(v=>v.findIndex((k,i)=>i>10&&k));ok('barco parado, peixe parado: risco comprido e reto',l.every(k=>k==l[0]&&k>0),'60 colunas na linha '+l[0])}
// fundo duro e mole
{const f=(d,p)=>{const v=SONAR.coluna({N,F:100,fundo:[[0,p,d],[4,p,d]],alvos:[],chiado:0},()=>.5);let i=Math.floor(linha(100,p)),n=0;const m=v[i];while(i<N&&v[i]>1){n++;i++}return{m,n,dois:v[Math.floor(linha(100,p*2))]}},a=f(.95,40),b=f(.12,40);ok('fundo duro devolve mais, com cauda comprida e segundo eco',a.m>b.m&&a.n>b.n+4&&a.dois>0&&!b.dois,'duro '+a.m+' e '+a.n+' linhas; mole '+b.m+' e '+b.n);
 const v=SONAR.coluna({N,F:60,fundo:[[0,75,.6]],alvos:[],chiado:0},()=>.5);ok('fundo além da faixa some da tela',v.every((k,i)=>i<3||!k))}
// faixas: três por lugar, crescentes
ok('três faixas em cada lugar',ENVS.every(e=>{const f=SONAR.FX(e);return f.length==3&&f[0]<f[1]&&f[1]<f[2]}));
// estruturas: cabem no fundo, longe da chegada, sempre no mesmo lugar, com cada tipo de forma
{const l=[];for(let i=0;i<ENVS.length;i++){if(i==1)continue;lugar(i);for(const o of RELEVO.lista)l.push({o,i,p:RELEVO.chao(o.x,o.z),d:Math.hypot(o.x,o.z)})}
 const abre=l.filter(q=>q.i>1);ok('de 1 a 3 em cada lugar aberto e 3 na baía',ENVS.every((e,i)=>i==1||(n=>i?n>0&&n<4:n==3)(l.filter(q=>q.i==i).length)),l.length+' ao todo');
 ok('longe do ponto de chegada (100 m ou mais)',l.every(q=>q.d>100),'a mais perto a '+Math.min(...l.map(q=>q.d)).toFixed(0)+' m');
 ok('nenhuma sai da água: sobra pelo menos 3 m por cima',abre.every(q=>q.p-Math.max(...q.o.P.map(p=>p[2]))>3),'a menor sobra '+Math.min(...abre.map(q=>q.p-Math.max(...q.o.P.map(p=>p[2])))).toFixed(1)+' m');
 ok('um ou dois sítios protegidos',(n=>n>0&&n<3)(l.filter(q=>q.o.pro).length),l.filter(q=>q.o.pro).map(q=>q.o.id).join(', '));
 const j=JSON.stringify(l.map(q=>[q.o.id,q.o.x,q.o.z,q.o.h]));RELEVO.esquece();const m=[];for(const q of l){lugar(q.i);const o=RELEVO.lista.find(o=>o.id==q.o.id);m.push([o.id,o.x,o.z,o.h])}ok('mesma posição em toda partida',JSON.stringify(m)==j)
 lugar(5);const v=RELEVO.lista[0],q=RELEVO.fundo(0,0),b=RELEVO.fundo(v.x,v.z);ok('o fundo do jogo na chegada não mudou',perto(q,18*(1+.13*Math.sin(5)*Math.cos(-1)),9)&&b<q,q.toFixed(1)+' m do jogo; em cima do banco '+b.toFixed(1))}
// a mesma estrutura em duas passadas, com o cardume em outro lugar
for(const[i,n]of[[5,0],[7,0],[8,0]]){lugar(i);const o=RELEVO.lista[n],p=RELEVO.chao(o.x,o.z),F=SONAR.FX(ENVS[i]).find(v=>v>p*1.12),semC=RELEVO.cardumes;RELEVO.cardumes=()=>[];const a=passada(o,o.h,F),b=passada(o,o.h,F),x=passada(o,o.h+Math.PI/2,F);RELEVO.cardumes=semC;
 const topo=l=>l.filter(k=>k.n>0).map(k=>{const f=linha(F,p-1.5);for(let j=5;j<f;j++)if(k.v[j]>=4)return j;return f|0}),A=topo(a),B=topo(b),dif=A.reduce((s,v,k)=>s+Math.abs(v-B[k]),0)/A.length,mm=a.filter(k=>k.n>.02);
 ok(o.id+': igual nas duas passadas',dif<.8&&A.length>20,'diferença média '+dif.toFixed(2)+' linha em '+A.length+' colunas');
 const L1=a.filter(k=>k.n>.25).length*.5,L2=x.filter(k=>k.n>.25).length*.5;ok(o.id+': ao comprido parece maior que atravessada',L1>L2,L1.toFixed(0)+' m e '+L2.toFixed(0)+' m; o casco tem '+o.L+' por '+o.b);
 ok(o.id+': longe dela não há eco de estrutura',a[0].n==0&&a[a.length-1].n==0)
 // horas depois
 const c1=RELEVO.cardumes(100).filter(k=>k.o==o),c2=RELEVO.cardumes(109).filter(k=>k.o==o),d=c1.length&&c2.length?Math.hypot(c1[0].x-c2[0].x,c1[0].z-c2[0].z):99;ok(o.id+': o cardume saiu do lugar',d>2||c1.length!=c2.length,c1.length+' e '+c2.length+' cardumes, '+(d==99?'um deles vazio':d.toFixed(0)+' m de diferença'))}
{lugar(7);const o=RELEVO.lista[0];let com=0,n=0;for(let t=0;t<600;t+=1){n++;com+=RELEVO.cardumes(t).some(c=>c.o==o)}ok('às vezes não há cardume nenhum',com/n>.5&&com/n<.98,Math.round(com/n*100)+'% das horas com cardume')}
// a pista na superfície: sempre a mesma para a mesma hora, em cima da estrutura, às vezes sim e às vezes não
{let com=0,sem=0,longe=0,igual=1;for(let i=0;i<ENVS.length;i++){if(i==1)continue;lugar(i);for(let t=6;t<1200;t+=12){const l=RELEVO.tona(t),m=RELEVO.tona(t);igual&=JSON.stringify(l.map(k=>[k.x,k.z]))==JSON.stringify(m.map(k=>[k.x,k.z]));l.length?com++:sem++;for(const k of l)longe=Math.max(longe,Math.hypot(k.x-k.o.x,k.z-k.o.z)/k.o.L)}}
 const s=RELEVO.poe({k:'casco',L:20,b:5,x:200,z:0,h:0});ok('aves e peixe miúdo na superfície só em cima de uma estrutura, e nem sempre',igual&&longe<.5&&com/(com+sem)>.3&&com/(com+sem)<.98&&!RELEVO.tona(6).some(k=>k.o==s)&&!RELEVO.tona(NaN).length,Math.round(com/(com+sem)*100)+'% das horas');RELEVO.poe(null)}
// quem aparece existe: sem peixe, sem bicho e sem estrutura não há alvo
{lugar(9);const X=-400,Z=-400,s=SONAR.alvos(X,Z,150).a.length;c.viz=[{X,Z,p:30,kg:4}];const u=SONAR.alvos(X,Z,150).a;c.viz=[{X:X+9,Z,p:30,kg:4}];const f=SONAR.alvos(X,Z,150).a.length;c.viz=[];BICHOS.lista=[{E:[X,-20,Z,0],L:12}];const b=SONAR.alvos(X,Z,150).a;BICHOS.lista=[];ok('só aparece o que existe',!s&&u.length==1&&!f&&b.length>2,'nada: '+s+', um peixe: '+u.length+', peixe a 9 m de lado: '+f+', uma baleia: '+b.length+' ecos');ok('peixe grande devolve mais que pequeno',(()=>{const k=kg=>{c.viz=[{X,Z,p:20,kg}];return SONAR.alvos(X,Z,150).a[0][2]};const r=k(20)>k(.2);c.viz=[];return r})())}
// pescaria: abrigo atrai peixe de pedra, isca enrosca, sítio protegido não morde
{lugar(7);const o=RELEVO.lista[0],P=ESPECIES.lista||[],pd=(ESPECIES.lista||vm.runInContext('FISH',c)).filter(s=>/pedra|enrola/.test(s.briga||'')),pel=(ESPECIES.lista||vm.runInContext('FISH',c)).filter(s=>/foguete/.test(s.briga||'')&&!(s.d&&s.d[1]>.8));ok('peixe de pedra procura o casco, o de meia água não',pd.length&&pel.length&&RELEVO.atrai(pd[0],o.x,o.z)>2&&RELEVO.atrai(pel[0],o.x,o.z)<1&&RELEVO.atrai(pd[0],o.x+200,o.z)==1,pd.length+' e '+pel.length+' espécies');
 const cn={k:1,galho:0};let g=0;for(let i=0;i<40;i++){const u=(i/39-.5)*o.L*.9,q=RELEVO.isca(o.x+o.sn*u,o.z+o.c*u,8,cn);g=Math.max(g,q.galho)}ok('a isca no fundo enrosca nele, arrastada mais, e longe não',g>.03&&g<.1&&RELEVO.isca(o.x,o.z,8,cn,.5).galho>g*2&&RELEVO.isca(o.x+200,o.z,20,cn)===cn&&RELEVO.isca(o.x+200,o.z,20,{k:1,galho:1}).galho==0&&RELEVO.isca(o.x+200,o.z,1,{k:1,galho:1}).galho==1);lugar(10);const s=RELEVO.lista.find(o=>o.pro);ok('sítio protegido reconhecido em cima e livre ao lado',RELEVO.protegido(s.x,s.z)===s&&!RELEVO.protegido(s.x+s.L+20,s.z))}
// custo de uma coluna
{lugar(5);const o=RELEVO.lista[0],t=process.hrtime.bigint();for(let i=0;i<400;i++){const q=SONAR.alvos(o.x,o.z,150);SONAR.coluna({N,F:150,fundo:SONAR.chaoDe(o.x,o.z),alvos:q.a,mar:.3,chiado:.01},sorte)}const ms=Number(process.hrtime.bigint()-t)/4e8;ok('uma coluna custa pouco',ms<4,ms.toFixed(2)+' ms em cima de um casco')}
console.log(ruim?ruim+' erro(s)':'tudo certo');process.exit(ruim?1:0);
