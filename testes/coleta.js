// Confere o covo, a catação e o visor (coleta.js) sem navegador. Uso: node testes/coleta.js
// Quem se alcança por cada jeito, quanto entra no covo por hora, quanto isso rende e o conserto do save.
const fs=require('fs'),R=__dirname+'/../',le=f=>fs.readFileSync(R+f,'utf8').replace(/^if\(typeof module.*$/m,''),M={exports:{}};
new Function('module','clamp',['dados.js','especies-arte.js','especies.js','perfis.js','balde.js','coleta.js','economia.js'].map(le).join('\n')+'\nmodule.exports={SP,ENVS,ESPECIES,COLETA,BAITS,RMUL,ECON}')(M,(v,a,b)=>Math.min(b,Math.max(a,v)));
const{SP,ENVS,ESPECIES,COLETA,BAITS,RMUL,ECON}=M.exports;global.ENVS=ENVS;const CENARIO=require('../cenarios.js');let mal=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)mal++};
// ---------- 1. Todo bicho que não morde anzol aparece em algum lugar ----------
const alcanca=m=>{const t=new Set;for(let e=0;e<ENVS.length;e++)for(const n of[true,false])for(const p of[false,true])for(const f of[undefined,2,6,15,40,120])for(const[s]of COLETA.quem(m,{env:e,noite:n,prof:p,f}))t.add(s.id);return t};
for(const m of['armadilha','coleta','observar']){const t=alcanca(m),l=ESPECIES.base.filter(s=>s.modo==m),f=l.filter(s=>!t.has(s.id));ok(m+': '+(l.length-f.length)+' de '+l.length+' aparecem',!f.length,f.map(s=>s.id).join(', '))}
// ---------- 2. Quanto entra ----------
const preco=(sp,q,e)=>COLETA.valor(sp,e)*RMUL[sp.r]*(.7+.9*q);let pior='';
for(const[e,f]of[[0,3],[1,2],[4,26],[7,20],[8,22],[10,240],[14,300]]){const m=[];for(const h of[7,19]){let n=0,v=0,cheio=0;const N=700;for(let s=0;s<N;s++){const c={e,h,s:s*7919+1,i:'sardinha',f,l:.7,p:0},l=COLETA.conteudo(c,h+5);n+=l.length;for(const o of l)v+=preco(SP[o.id],o.q,e);if(COLETA.conteudo(c,h+30).length>=4)cheio++;
   // abrir duas vezes dá o mesmo, e com mais tempo nunca some bicho que já estava lá
   const a=COLETA.conteudo(c,h+5),b=COLETA.conteudo(c,h+9);if(JSON.stringify(a)!=JSON.stringify(l)||JSON.stringify(b.slice(0,a.length))!=JSON.stringify(a))pior=ENVS[e].id}m.push([n/N,v/N,cheio/N])}
 ok(ENVS[e].id.padEnd(9)+' em 5 h: '+m[0][0].toFixed(1)+' de dia, '+m[1][0].toFixed(1)+' à noite; um dia inteiro enche '+Math.round(m[0][2]*100)+'% das vezes; vale '+Math.round(m[1][1])+' à noite, contra '+ENVS[e].v+' de base do lugar',(m[0][0]>.4||!COLETA.quem('armadilha',{env:e,esc:0,f}).length)&&m[1][0]>m[0][0]&&m[1][0]<4.2&&m[1][1]<ENVS[e].v*10)}
// ---------- 2b. Um dia inteiro em cada lugar ----------
// Fundo do cenário no ponto de chegada, e a corda do menor barco que vai lá (se ela não alcança, tem de haver raso a até 200 m). Das 7 às 17 h (dia claro) e 24 h. O que rende é comparado com o peixe médio dali (ECON.ref)
{const N=600,pega=new Set;let vazio='',pobre='',rico='',t='';for(let e=0;e<ENVS.length;e++){const E=ENVS[e],f=CENARIO.tem(E.id)?CENARIO.fundo(0,0,E.id):E.m,corda=COLETA.CORDA[Math.max(E.boat,1)];
   if(f>COLETA.CORDA[4]){t+=E.id+' sem covo (a corda não chega); ';continue}if(f>corda){let m=1e9;for(let d=10;d<=200;d+=10)for(let a=0;a<6.28;a+=.4){const y=CENARIO.fundo(Math.sin(a)*d,Math.cos(a)*d,E.id);if(y>.7&&y<m)m=y}if(m>corda)vazio+=E.id+' corda '}let n=0,z=0,v=0;for(let i=0;i<N;i++){const c={e,h:7,s:i*7919+1,i:'sardinha',f,l:.7,p:0},d=COLETA.conteudo(c,17),a=COLETA.conteudo(c,31);n+=d.length;if(!d.length)z++;for(const o of COLETA.conteudo({...c,p:1},31))pega.add(o.id);for(const o of a){pega.add(o.id);v+=preco(SP[o.id],o.q,e);if(ESPECIES.peso(SP[o.id],o.q)>12.01)rico+=o.id+' pesado '}}
   v/=N*ECON.ref(e);if(n/N<2||z/N>.05)vazio+=E.id+' ';if(v<.6)pobre+=E.id+' '+v.toFixed(1)+' ';if(v>3)rico+=E.id+' '+v.toFixed(1)+' ';t+=E.id+' '+(n/N).toFixed(1)+'/'+v.toFixed(1)+'; '}
 console.log('      bichos das 7 às 17 h / quantos peixes médios vale o covo de um dia: '+t);ok('o covo de um dia claro traz bicho em todo lugar onde a corda chega',!vazio,vazio);ok('o covo de um dia inteiro vale ao menos meio peixe de vara, e nunca mais de três',!pobre&&!rico,pobre+rico);
 const f=ESPECIES.base.filter(s=>s.modo=='armadilha'&&!pega.has(s.id));ok('toda espécie de armadilha entra em algum covo que se pode mesmo largar',!f.length,f.map(s=>s.id).join(', '))}
ok('o covo não muda quando se olha de novo',!pior,pior);
// quem diz se é noite é o sol, e não o relógio do mundo: 'o' guarda a diferença entre os dois na hora em que o covo caiu
{const n=(h,o)=>{let t=0;for(let s=0;s<900;s++)t+=COLETA.conteudo({e:0,h,o,s:s*31+7,i:'sardinha',f:3,l:.7,p:0},h+5).length;return t/900},noite=n(19),torto=n(0,19),dia=n(0,8);ok('covo: a noite é a do sol, com o relógio do mundo em outra hora: '+torto.toFixed(2)+' contra '+noite.toFixed(2)+' à noite e '+dia.toFixed(2)+' de dia',Math.abs(torto-noite)<.35&&torto>dia*1.3)}
{const n=i=>{let t=0;for(let s=0;s<900;s++)t+=COLETA.conteudo({e:0,h:7,s:s*31+7,i,f:3,l:.7,p:0},12).length;return t/900},a=n('sardinha'),b=n('minhoca'),c=n('colher');ok('isca de cheiro rende mais: sardinha '+a.toFixed(2)+', minhoca '+b.toFixed(2)+', colher '+c.toFixed(2),a>b*1.3&&b>c)}
{let t=[COLETA.puxa(2,.2),COLETA.puxa(40,3),COLETA.puxa(2000,40)];ok('puxar leva de 2 a 9 s',t[0]>2&&t[0]<3&&t[2]<=9&&t[1]>t[0],t.map(v=>v.toFixed(1)).join(' '))}
// mão sobre mão: a corda nunca volta, cada puxão traz um passo inteiro, alterna de mão e no fim entrou tudo
{const m=[];COLETA.PASSO.forEach((p,b)=>{const o={t:0,w:.4,n:9,p};let a=0,v=0,maos=0,q=0;for(;o.t<.4+9*COLETA.PUXO+.5;o.t+=.01){const[c,k]=COLETA.veio(o);if(c<a-1e-9)m.push('volta '+b);v=Math.max(v,(c-a)/.01);a=c;if(k!=q){q=k;maos++}}if(Math.abs(a-9*p)>1e-6||maos!=8||v>2)m.push([b,a,maos,v].join(' '))});ok('mãos na corda: um passo por puxão, sem voltar, até 2 m/s',!m.length,m.join(', '))}
// ---------- 3. Visor ----------
for(const e of[5,6,8,11,17]){let o=0;const n=4000,P={};for(let i=0;i<n;i++){const s=COLETA.passa({env:e,noite:i%2>0,f:ENVS[e].m,prof:e==6});if(!s){P.nada=1;continue}if(s.modo=='observar'){o++;P[s.id]=1}}ok('visor em '+ENVS[e].id+': '+Math.round(o/n*100)+'% são bichos de só olhar',o/n>.12&&o/n<.5&&!P.nada,Object.keys(P).join(', '))}
{const M=COLETA.MOM,m=COLETA.momento,t=[-1,0,.05,M.sobe+.01,M.brilha[0]+.01,M.brilha[1]-.01,M.brilha[1]+.2,M.fim+.2,99,NaN].map(x=>m(x)).join('');ok('foto: de relance, parado e no brilho, na ordem certa',t=='0001221000',t);ok('o atraso do celular é descontado na foto',m(M.brilha[1]+.3,.3)==2&&m(M.brilha[1]+.3)<2)}
// o lugar descansa: tira, sobra menos; passa um dia, volta quase tudo. Save com número doido não quebra
{const s={merc:{},pulo:0},c=h=>COLETA.sobra(s,3,h),a=c(5);COLETA.tirou(s,3,4,5);const b=c(5),d=c(29),e=c(5+24*6);ok('o lugar descansa depois do covo',a==1&&b<.5&&d>.7&&d<1&&e>.98,[a,b,d,e].map(v=>v.toFixed(2)).join(' '));
 const k={e:3,h:0,s:77,i:'sardinha',f:4,l:1,p:0};ok('covo de antes, sem o descanso, rende igual',JSON.stringify(COLETA.conteudo(k,24))==JSON.stringify(COLETA.conteudo({...k,g:1},24)));
 const n=[];for(const h of[-1e9,0,24,1e9])for(const l of[0,1])n.push(COLETA.conteudo({...k,l,g:1},h).length);ok('hora no passado ou muito longe não quebra nem enche demais',n.every(v=>v>=0&&v<=12),n.join(' '))}
// ---------- 4. Save ----------
{const s=x=>{const o={balde:[],...x};COLETA.conserta(o,SP);return o},b={e:0,x:1,z:2,h:3,s:4,f:5,i:'sardinha',l:.6,p:0};
 ok('covo bom fica',s({covo:{...b}}).covo!==null);ok('covo estragado sai',[null,5,'x',{},{...b,x:NaN},{...b,e:99},{...b,e:1.5},{...b,h:null}].every(c=>s({covo:c}).covo===null));ok('descanso estragado volta a 1',[NaN,-3,9,'x',null,undefined].every(g=>s({covo:{...b,g}}).covo.g===1)&&s({covo:{...b,g:.4}}).covo.g===.4);ok('isca desconhecida vira minhoca',s({covo:{...b,i:'zzz'}}).covo.i=='minhoca'&&!!BAITS.minhoca);
 ok('bicho no meio do caminho vai para o balde',s({pote:[{id:'callinectes-sapidus',q:.5,kg:.1,p:9},{id:'nao-existe',kg:1},null]}).balde.length==1);ok('catação estragada é limpa',JSON.stringify(s({cata:{a:[1,2],b:'x',c:[NaN,1]}}).cata)=='{"a":[1,2]}'&&JSON.stringify(s({cata:[]}).cata)=='{}')}
console.log(mal?mal+' ERROS':'Tudo certo');process.exitCode=mal?1:0;
