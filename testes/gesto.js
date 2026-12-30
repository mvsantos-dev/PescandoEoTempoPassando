// Simula gente diferente jogando a vara, fisgando e só mexendo no celular. Uso: node testes/gesto.js [quantos por caso]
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
module.exports=roda;
if(require.main===module){const s=roda(MAO),ruim=Object.entries(s).filter(([,v])=>v<.97);console.log(ruim.length?'ABAIXO DE 97%: '+ruim.map(q=>q[0]).join(', '):'tudo acima de 97%');process.exitCode=ruim.length?1:0}
