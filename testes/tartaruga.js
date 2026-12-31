// A tartaruga na linha (tartaruga.js): seis jeitos de jogar contra as seis classes de equipamento. Não usa tela.
// node testes/tartaruga.js [vezes por caso, padrão 60]
const fs=require('fs'),D=__dirname+'/../',NV=+process.argv[2]||60;
const{BRIGA,PERFIL,MATERIA,BITOLAS,ACOES,SP,T}=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+['dados.js','especies.js','perfis.js','briga.js','tartaruga.js'].map(f=>fs.readFileSync(D+f,'utf8').replace(/^if\(typeof module.*$/m,'').replace(/^'use strict';$/m,'')).join('\n')+';return{BRIGA,PERFIL,MATERIA,BITOLAS,ACOES,SP,T:TARTARUGA}')();
const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},H=1/120;let ruins=0;const ok=(n,v,x='')=>{console.log((v?'  ok   ':'  ERRO ')+n+(x?'  '+x:''));if(!v)ruins++};
// quem joga só vê a barra e a linha saindo, com o atraso de uma pessoa
const JOG={
 'com calma':{fr:.14,rec:o=>o.sai<.1&&o.k<.22},'freio de sempre':{fr:.25,rec:o=>o.sai<.1&&o.k<.24},'atrapalhado':{fr:.25,rec:(o,r)=>o.sai<.25&&(o.k<.3||r()<.35)},
 'puxa como peixe':{fr:.62,rec:()=>true},'só segura':{fr:.25,rec:()=>true},'larga a vara':{fr:.25,rec:()=>false}};
// der: o barco solto que o vento leva para longe dela, em m/s (o bote em mar aberto anda perto de 0,5 com vento de 3,5 m/s, e a corrente, que leva os dois, é parte disso; medido no jogo)
function luta(j,cl,r,der=0){const J=JOG[j],d=9+r()*11,az=(r()-.5)*.8,b=BITOLAS[1],kg=60+r()*25;let el=.7;const mao=()=>{const c=Math.cos(el),D=[Math.sin(az)*c,Math.sin(el),Math.cos(az)*c],P=[.3*Math.sin(az),1.35,.3*Math.cos(az)];return{D,R:P.map((v,i)=>v+D[i]*2.1)}};
 const m0=mao(),B=new BRIGA.Briga({sp:SPX,kg,firme:1,rasgo:0,linha:PERFIL.linha(b,MATERIA[cl],cl,1),vara:PERFIL.vara(ACOES[1],cl),nivel:1,pos:[Math.sin(az)*d,-1.5-r()*3,Math.cos(az)*d],R:m0.R,fundo:9,rnd:r});B.sp={...B.sp,bat:'',cabF:.42,toca:0};Object.assign(B,T.LINHA);B.freio=B.lim0*J.fr;B.psi=az;
 let rec=false,n=0,mx=0,vm=0,visto=0,pede=1,longe=B.dh||d,bravo=0;const fila=[];while(!B.fim&&!B.rede&&B.t<200){if(n++%30==0){fila.push({sai:B.sai,k:B.T/B.lim0});if(fila.length>2)rec=J.rec(fila.shift(),r)}if(der){B.p[0]+=Math.sin(az)*der*H;B.p[2]+=Math.cos(az)*der*H}const m=mao(),f=B.step(H,{R:m.R,D:m.D,el,l:0,rec,vx:0,vz:0});if(!isFinite(B.p[0]+B.p[1]+B.p[2]+B.T+B.sai+B.lim)||B.lim<=0||!'abvc'.includes(B.cor))throw Error('quebrou '+j+' '+cl);mx=Math.max(mx,B.T/B.lim0);vm=Math.max(vm,B.t>2?Math.hypot(B.v[0],B.v[2]):0);longe=Math.max(longe,B.dh);if(B.p[1]>-.6)visto+=H;if(B.dh<2.6&&B.p[1]>-.5&&(pede-=H)<0){pede=1.2;if(B.passagua()=='bravo')bravo++}}
 return{m:B.fim||(B.rede?'pegou':'?'),t:B.t,mx,vm,longe,visto,bravo}}
const SPX=['mero','garoupa'].find(k=>SP[k])||Object.keys(SP).find(k=>/mero|epinephelus-itajara/.test(k))||Object.keys(SP)[0];console.log('nome interno emprestado:',SPX);
const res={};for(const j in JOG){for(let c=0;c<6;c++){const r=mk(77+c*991),l=[];for(let i=0;i<NV;i++)l.push(luta(j,c,r));const q={},t=l.filter(x=>x.m=='pegou').map(x=>x.t).sort((a,b)=>a-b),tt=l.map(x=>x.t).sort((a,b)=>a-b);for(const x of l)q[x.m]=(q[x.m]||0)+1;res[j+c]={q,peg:(q.pegou||0)/NV,t:t[t.length>>1]||0,p90:t[t.length*.9|0]||0,fim:tt[tt.length>>1],vm:Math.max(...l.map(x=>x.vm)),mx:l.reduce((s,x)=>s+x.mx,0)/NV};
  console.log(j.padEnd(16),'classe',c,Object.entries(q).map(([k,v])=>k+' '+Math.round(v/NV*100)+'%').join(' ').padEnd(46),'mediana',tt[tt.length>>1].toFixed(0)+' s','nove em dez',(tt[tt.length*.9|0]).toFixed(0)+' s','mais longe',Math.max(...l.map(x=>x.longe)).toFixed(0)+' m','m/s',Math.max(...l.map(x=>x.vm)).toFixed(2))}}
// o mesmo com o barco à deriva
const sol={};for(const j of['com calma','freio de sempre','puxa como peixe','larga a vara']){const r=mk(5),l=[];for(let i=0;i<NV*2;i++)l.push(luta(j,i%6,r,.35));const peg=l.filter(x=>x.m=='pegou'),t=peg.map(x=>x.t).sort((a,b)=>a-b);sol[j]={peg:peg.length/l.length,p90:t[t.length*.9|0]||0};console.log('à deriva, '+j.padEnd(16),'passaguá',Math.round(sol[j].peg*100)+'%','mediana',(t[t.length>>1]||0).toFixed(0)+' s','nove em dez',sol[j].p90.toFixed(0)+' s')}
ok('com o barco à deriva a calma também a traz',sol['com calma'].peg>.85&&sol['com calma'].p90<140);ok('à deriva, puxar como peixe continua não servindo',sol['puxa como peixe'].peg<.05);
const cada=(j,f)=>[0,1,2,3,4,5].every(c=>f(res[j+c]));
ok('com calma ela chega ao passaguá em nove de dez vezes',cada('com calma',x=>x.peg>.9));ok('o freio de sempre, com paciência, também serve',cada('freio de sempre',x=>x.peg>.8));
ok('com calma, de 25 a 90 s na linha',cada('com calma',x=>x.t>25&&x.t<90));ok('puxar como peixe estoura a linha ou abre o anzol',cada('puxa como peixe',x=>x.peg<.05));
ok('segurar a manivela sem parar não a traz',cada('só segura',x=>x.peg<.2));ok('sem corrida: nunca passa de 1 m/s',Object.values(res).every(x=>x.vm<1));ok('quem larga a vara acaba sem ela, sem travar a cena',cada('larga a vara',x=>x.fim<170));
// o que só existe com tela é conferido no texto: chance do anzol circular, a mesma saída de todo bicho que não é peixe
const L=fs.readFileSync(D+'tartaruga.js','utf8').replace(/\/\/.*$/gm,''),P=fs.readFileSync(D+'pesca.js','utf8'),c=new Function('return '+L.match(/CIRC=([\d./]+)/)[1])();
ok('o anzol circular pega menos da metade do comum',c<.5,c.toFixed(2));ok('engolido é raro, e mais raro no circular',(([a,b])=>a<=.3&&b<a/2)(JSON.parse(L.match(/ENGOLE=(\[[^\]]*\])/)[1].replace(/([[,])\./g,'$10.'))));
ok('nunca vai para a mão, o balde, o diário nem o álbum',!/NAMAO|S\.balde|S\.fuga|S\.album|diario/.test(L)&&/if\(o\.bicho\)return larga/.test(P));
process.exitCode=ruins?1:0;
