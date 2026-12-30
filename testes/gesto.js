// Simula gente diferente jogando a vara, fisgando e só mexendo no celular. Uso: node testes/gesto.js [quantos por caso]
// Depois repete na pesca nova: bombear, toque na isca, força da fisgada e fisgar no vazio.
const MAO=require('../gesto.js'),N=+process.argv[2]||300;let R=12345;const rnd=()=>(R=(R*1103515245+12345)%2147483648)/2147483648,en=(a,b)=>a+(b-a)*rnd(),mj=u=>u*u*u*(10-15*u+6*u*u);
// pessoa: altura e torção de segurar, tremor da mão e sensor a 60 leituras por segundo com atraso irregular
function pessoa(novo){const o={p:en(15,60),r:en(-12,12),h:en(0,360),am:en(.15,.5),f:en(7,11),t:1000,ev:[],pos:{p:0,l:0,g:0}},m=novo((k,f)=>o.ev.push({k,f,t:o.t}));
 let prox=o.t;const sente=()=>{const s=o.am*Math.sin(o.t/1000*6.28*o.f),q=o.am*Math.sin(o.t/1000*6.28*o.f*.9+1);m.orienta(o.h-o.pos.l+q*.7+en(-.08,.08),o.p+o.pos.p+s+en(-.08,.08),o.r+o.pos.g+q+en(-.08,.08),o.t);if(o.acc)m.tranco(o.acc(o.t),o.t);else m.tranco(en(0,2),o.t)};
 o.passa=(ms,f)=>{const t0=o.t,a={...o.pos};while(o.t<t0+ms){o.t+=1;if(f){const u=mj(Math.min(1,(o.t-t0)/ms));for(const k in f)o.pos[k]=a[k]+(f[k]-a[k])*u}if(o.t>=prox){prox=o.t+en(14,19.5);sente();if(o.m.saida().g)o.armou=1}}};o.m=m;return o}
const media=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),p95=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*.95)]||0,pc=(a,b)=>(a/b*100).toFixed(1)+'%';
const JOGA={
 'para, mira e joga':o=>{const s=en(20,68);o.passa(en(320,600),{p:s,l:en(-6,6),g:en(-8,8)});o.passa(en(450,1300));const alvo=o.m.saida();o.passa(en(110,200),{p:s+en(3,16)});o.t0=o.t;o.passa(en(110,230),{p:en(-25,-4),l:en(-14,14),g:en(-18,18)});return alvo},
 'joga direto, sem parar':o=>{const s=en(28,68);o.passa(en(230,450),{p:s,l:en(-8,8),g:en(-10,10)});o.t0=o.t;o.passa(en(110,230),{p:en(-25,-4),l:en(-14,14),g:en(-18,18)});return{q:o.m.FORCA?o.m.FORCA(s)*100:0,x:null}},
 'só o pulso, curtinho':o=>{const s=en(18,30);o.passa(en(150,300),{p:s});o.t0=o.t;o.passa(en(90,160),{p:en(-16,-6),g:en(-8,8)});return{q:o.m.FORCA?o.m.FORCA(s)*100:0,x:null}},
 'na diagonal, por cima do ombro':o=>{const s=en(30,65),l=en(15,35)*(rnd()<.5?-1:1);o.passa(en(280,500),{p:s,l,g:l*.6});o.t0=o.t;o.passa(en(120,230),{p:en(-20,-4),l:-l*.4,g:-l*.3});return{q:o.m.FORCA?o.m.FORCA(s)*100:0,x:null}}};
for(const [n,a,b] of [['do colo, logo depois de abaixar',500,3000],['do colo, descansando faz tempo',9000,14000]])JOGA[n]=o=>{const s=en(42,70);o.passa(500,{p:-en(20,40)});o.passa(en(a,b));const c=o.pos.p;o.passa(en(300,550),{p:c+s});o.passa(en(450,900));o.t0=o.t;o.passa(en(120,220),{p:c-en(4,20),l:en(-10,10)});return{q:o.m.FORCA?o.m.FORCA(s)*100:0,x:null}};
const NADA={
 'levantar e baixar devagar':o=>{o.passa(en(500,900),{p:en(20,60)});o.passa(en(200,1500));o.passa(en(600,1000),{p:en(-5,5)})},
 'baixar o celular no colo':o=>o.passa(en(130,400),{p:-en(20,50),g:en(-20,20)}),
 'mirar rápido de um lado para o outro':o=>{for(let i=0;i<4;i++)o.passa(en(200,450),{l:en(-35,35),g:en(-20,20),p:en(-5,6)})},
 'girar o pulso para mirar de lado':o=>{for(let i=0;i<3;i++){o.passa(en(150,500),{g:en(-50,50),p:en(-4,4)});o.passa(en(200,900))}},
 'apontar bem para o lado':o=>{o.passa(en(250,600),{l:en(40,75)*(rnd()<.5?-1:1)});o.passa(en(300,1500));o.passa(en(250,600),{l:0})},
 'olhar para baixo e voltar':o=>{const w=o.m.saida().w;o.passa(en(300,700),{p:-en(18,32)});o.passa(200);const a=o.m.saida().w;o.passa(en(500,6000));o.anda=Math.abs(o.m.saida().w-a);o.passa(en(300,700),{p:0})},
 'sacudir um pouco':o=>{for(let i=0;i<8;i++)o.passa(en(90,160),{p:en(-7,7),l:en(-6,6),g:en(-10,10)})},
 'mudar de posição no sofá':o=>{o.passa(en(700,1400),{p:en(-20,30),l:en(-30,30),g:en(-15,15)});o.passa(1500)}};
const PUXA={
 'puxar girando para cima':o=>o.passa(en(90,190),{p:en(16,45)}),
 'puxar para o lado':o=>o.passa(en(90,150),{l:en(26,45)*(rnd()<.5?-1:1),p:en(0,8)}),
 'puxar o braço sem girar':o=>{const t0=o.t,d=en(90,160),a=en(16,30);o.acc=t=>t-t0<d?a*Math.sin((t-t0)/d*3.14):1;o.passa(200,{p:en(-3,5)})}};
const CALMA={'segurar tremendo':o=>o.passa(1100),'ajeitar a mão':o=>o.passa(en(300,500),{p:en(-8,8),g:en(-10,10),l:en(-8,8)}),'levantar devagar':o=>o.passa(en(500,900),{p:en(10,30)})};
function roda(novo,diz=console.log){const saida={};
 diz('ARREMESSO');for(const n in JOGA){let ok=0,dup=0;const eF=[],eX=[],at=[];for(let i=0;i<N;i++){const o=pessoa(novo);o.m.estado('idle',0);o.passa(1600);const mira=en(-18,18);o.passa(500,{l:mira});o.passa(500);const x0=o.m.saida().x,a=JOGA[n](o);const g=o.ev.length?o.ev[0]:null,x1=o.m.saida().x;o.passa(120);const c=o.ev.filter(q=>q.k=='a');if(c.length){ok++;if(c.length>1)dup++;eF.push(Math.abs(c[0].f*100-a.q));eX.push(Math.abs(o.m.saida().x-(a.x??x0)));at.push(c[0].t-o.t0)}o.passa(300)}
  saida[n]=ok/N;diz('  '+n.padEnd(38),'reconheceu',pc(ok,N),'| erro da força',media(eF).toFixed(1),'(95%: '+p95(eF).toFixed(0)+')','| erro da mira',media(eX).toFixed(2)+'° (95%: '+p95(eX).toFixed(1)+'°)','| solta',media(at).toFixed(0)+' ms depois de começar a jogar',dup?'| repetiu '+dup:'')}
 diz('NÃO É ARREMESSO');for(const n in NADA){let f=0,g=0;const vai=[];for(let i=0;i<N;i++){const o=pessoa(novo);o.m.estado('idle',0);o.passa(1600);o.armou=0;NADA[n](o);o.passa(500);if(o.ev.length)f++;if(o.armou)g++;if(o.anda!=null)vai.push(o.anda)}saida[n]=1-(/levantar|posição/.test(n)?f:Math.max(f,g))/N;diz('  '+n.padEnd(38),'arremessou sem querer',pc(f,N),'| armou a vara',pc(g,N),vai.length?'| vara andou sozinha '+media(vai).toFixed(1)+'° (95%: '+p95(vai).toFixed(1)+'°)':'')}
 diz('FISGADA');for(const n in PUXA){let ok=0;const at=[];for(let i=0;i<N;i++){const o=pessoa(novo);o.m.estado('sink',0);o.passa(1500);o.m.estado('nibble',0);o.passa(500);o.m.estado('bite',0);o.passa(en(220,450));const t0=o.t;PUXA[n](o);o.passa(100);const h=o.ev.find(q=>q.k=='h');if(h){ok++;at.push(h.t-t0)}}saida[n]=ok/N;diz('  '+n.padEnd(38),'reconheceu',pc(ok,N),'|',media(at).toFixed(0)+' ms depois de começar a puxar')}
 diz('NÃO É FISGADA');for(const n in CALMA){let f=0;for(let i=0;i<N;i++){const o=pessoa(novo);o.m.estado('sink',0);o.passa(1500);o.m.estado(i%2?'nibble':'bite',0);o.passa(200);CALMA[n](o);o.passa(200);if(o.ev.length)f++}saida[n]=1-f/N;diz('  '+n.padEnd(38),'fisgou sem querer',pc(f,N))}
 return saida}

// ---------- Pesca nova ----------
// puxa a ponta A graus com esse pico de velocidade (graus/s): o meio do movimento é 1,875 vez mais rápido que a média
const sobe=(o,A,pico,de=0)=>o.passa(1875*A/pico,{p:de+A});
const p05=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*.05)]||0;
const naAgua=(novo,nova=1)=>{const o=pessoa(novo);o.m.estado('idle',0,nova);o.passa(900);o.m.estado('fly',0,nova);o.passa(900);o.m.estado('sink',0,nova);o.passa(1500);return o};
// fisga, a TV responde um pouco depois e a mão volta para onde fica bem
const naBriga=(novo,nova=1)=>{const o=naAgua(novo,nova);o.m.estado('bite',0,nova);o.passa(en(220,450));o.passa(en(90,170),{p:en(20,42)});o.passa(en(20,120));o.m.estado('fight',0,nova);o.passa(en(200,350),{p:en(-10,14),l:en(-5,5)});o.passa(en(350,700));o.meio=o.pos.p;return o};
const erraW=(o,ms,f,E)=>{const t1=o.t+ms,a={...o.pos};while(o.t<t1){const u=1-(t1-o.t)/ms,d={};for(const k in f)d[k]=a[k]+(f[k]-a[k])*mj(Math.min(1,u+20/ms));o.passa(Math.min(20,t1-o.t),d);E.push(o.m.saida().w-(o.pos.p-o.meio))}};
const TOQUE={
 'toque curto na isca':(o,e)=>{for(let i=0;i<5;i++){const A=en(8,25),v=en(70,140);sobe(o,A,v);const w=o.m.saida().w;(o.viu=o.viu||[]).push(w/A);o.passa(1875*A/v,{p:0});o.passa(en(300,1200))}},
 'toque seco, mais rápido que o normal':o=>{for(let i=0;i<4;i++){const A=en(8,22),v=en(140,300);sobe(o,A,v);o.passa(1875*A/v,{p:0});o.passa(en(200,900))}},
 'levantar a vara devagar e baixar':o=>{const A=en(20,60);o.passa(en(650,1300),{p:A});o.passa(en(200,900));o.passa(en(600,1000),{p:0})},
 'arrastar a isca de lado':o=>{for(let i=0;i<3;i++){o.passa(en(250,700),{l:en(-40,40),g:en(-25,25),p:en(-6,8)});o.passa(en(100,600))}},
 'segurar tremendo':o=>o.passa(3000)};
function rodaNova(novo,diz=console.log){const saida={},nota=(n,v,min,...x)=>{saida[n]=v>=min;diz('  '+(v>=min?'ok   ':'ERRO ')+n.padEnd(40),pc(v,1),...x)};
 diz('PESCA NOVA: A VARA NA BRIGA');
 for(const [n,lado] of [['bombear 20 vezes em 60 s',0],['bombear puxando para os lados',1]]){let ok=0;const E=[],D=[];for(let i=0;i<Math.ceil(N/5);i++){const o=naBriga(novo),t0=o.t,e=[],m=o.meio;for(let j=0;j<20;j++){const f=lado?{l:en(-35,35),g:en(-25,25)}:{};erraW(o,1200,{p:m+45,...f},e);erraW(o,800,{p:m},e)}o.passa(60000-(o.t-t0));const d=[];erraW(o,300,{},d);const M=media(e.map(Math.abs)),q=Math.abs(media(d));E.push(M);D.push(q);if(M<6&&q<5&&o.ev.filter(q=>q.k=='h').length==1)ok++}
  nota(n,ok/E.length,.97,'| erro médio',media(E).toFixed(1)+'° (95%: '+p95(E).toFixed(1)+'°)','| deriva no fim',media(D).toFixed(1)+'° (95%: '+p95(D).toFixed(1)+'°)')}
 {let ok=0;for(let i=0;i<N;i++){const o=naAgua(novo),a=o.pos.p,A=en(30,42);o.m.estado('bite',0,1);o.passa(300);o.passa(en(90,170),{p:A});o.passa(60);o.m.estado('fight',0,1);o.passa(1500);const w=o.m.saida().w;if(w>A-16&&w<A)ok++}nota('parou com a vara no alto: segue alta',ok/N,.97)}
 {const D=[];for(let i=0;i<N;i++){const o=naBriga(novo),d=[];o.passa(700,{p:o.meio+en(35,55)});o.passa(15000);erraW(o,200,{},d);D.push(Math.abs(media(d)))}nota('vara alta por 15 s continua alta',D.filter(d=>d<5).length/N,.97,'| andou',media(D).toFixed(1)+'°')}
 {let ok=0;for(let i=0;i<N;i++){const o=naBriga(novo);o.passa(900,{p:o.meio-en(48,60)});o.passa(9000);const a=o.m.saida().w;o.passa(8000);if(a<-40&&Math.abs(o.m.saida().w)<4)ok++}nota('mão largada longe vira o novo meio',ok/N,.97,'| só depois de 12 s')}
 {let ok=0;for(let i=0;i<N;i++){const o=naBriga(novo);o.passa(700,{p:o.meio+en(-20,45)});o.m.zera(1);const a=o.m.saida().w;o.passa(1200);if(Math.abs(o.m.saida().w)<3&&Math.abs(a)<50)ok++}nota('Olhar à frente refaz o meio',ok/N,.97)}
 {let ok=0;for(let i=0;i<N;i++){const o=naBriga(novo);o.passa(700,{p:o.meio+en(30,55)});o.armou=0;const n=o.ev.length;o.m.estado('idle',0,1);o.passa(en(150,700));o.passa(en(300,800),{p:0});o.passa(1200);if(!o.armou&&o.ev.length==n)ok++}nota('perdeu o peixe com a vara alta: não arma',ok/N,.97)}
 {let ok=0;for(let i=0;i<N;i++){const o=naBriga(novo,0);o.passa(700,{p:o.meio+45});o.passa(2500);if(Math.abs(o.m.saida().w)<4&&!o.ev.some(q=>q.k=='H'))ok++}nota('pesca antiga: a vara volta ao meio sozinha',ok/N,.97)}
 diz('PESCA NOVA: NÃO É FISGADA');for(const n in TOQUE){let f=0;const V=[];for(let i=0;i<N;i++){const o=naAgua(novo);if(i%2){o.m.estado('nibble',0,1);o.passa(300)}TOQUE[n](o);o.passa(300);if(o.ev.length)f++;if(o.viu)V.push(...o.viu)}nota(n,1-f/N,.98,V.length?'| o toque aparece em w com '+pc(media(V),1)+' do tamanho (5%: '+pc(p05(V),1)+')':'')}
 diz('PESCA NOVA: FISGADA');for(const n in PUXA){let ok=0;const at=[],F=[];for(let i=0;i<N;i++){const o=naAgua(novo);o.m.estado('nibble',0,1);o.passa(500);o.m.estado('bite',0,1);o.passa(en(220,450));const t0=o.t;PUXA[n](o);o.passa(100);const h=o.ev.filter(q=>q.k=='h');if(h.length==1){ok++;at.push(h[0].t-t0);F.push(o.ev[o.ev.length-1].f)}}nota(n,ok/N,.97,'|',media(at).toFixed(0)+' ms depois de começar | força',media(F).toFixed(2),'('+p05(F).toFixed(2)+' a '+p95(F).toFixed(2)+')')}
 {let ok=0;for(let i=0;i<N;i++){const o=naAgua(novo);if(i%2){o.m.estado('nibble',0,1);o.passa(300)}o.passa(en(90,170),{p:en(30,50)});o.passa(200);if(o.ev.filter(q=>q.k=='h').length==1)ok++}nota('puxão no vazio, antes da mordida',ok/N,.97)}
 {let ok=0;for(let i=0;i<N;i++){const o=naAgua(novo,0);o.passa(en(90,170),{p:en(30,50)});o.passa(200);if(!o.ev.length)ok++}nota('pesca antiga: puxão no vazio não conta',ok/N,.97)}
 const G={fraco:[165,205],médio:[240,290],forte:[380,480]},R={};let pegou=0,tarde=0;for(const g in G){R[g]=[];for(let i=0;i<N;i++){const o=naAgua(novo);o.m.estado('bite',0,1);o.passa(en(220,450));sobe(o,en(24,45),en(...G[g]));o.passa(200);const h=o.ev.find(q=>q.k=='h');if(!h)continue;pegou++;const u=o.ev[o.ev.length-1];tarde=Math.max(tarde,u.t-h.t);R[g].push(u.f)}}
 const f=g=>g+' '+media(R[g]).toFixed(2)+' ('+p05(R[g]).toFixed(2)+' a '+p95(R[g]).toFixed(2)+')';nota('fraco, médio e forte não se misturam',p95(R.fraco)<p05(R.médio)&&p95(R.médio)<p05(R.forte)&&tarde<=125?pegou/N/3:0,.97,'|',f('fraco'),'|',f('médio'),'|',f('forte'),'| última correção',tarde.toFixed(0)+' ms depois');
 return saida}
module.exports=roda;module.exports.nova=rodaNova;
if(require.main===module){const s=roda(MAO),ruim=Object.entries(s).filter(([,v])=>v<.97).map(q=>q[0]);console.log(ruim.length?'ABAIXO DE 97%: '+ruim.join(', '):'tudo acima de 97%');
 const r=Object.entries(rodaNova(MAO)).filter(q=>!q[1]).map(q=>q[0]);console.log(r.length?'PESCA NOVA, NÃO PASSOU: '+r.join(', '):'pesca nova: tudo passou');process.exitCode=ruim.length||r.length?1:0}
