// Confere o covo, a catação e o visor (coleta.js) sem navegador. Uso: node testes/coleta.js
// Quem se alcança por cada jeito, quanto entra no covo por hora, quanto isso rende e o conserto do save.
const fs=require('fs'),R=__dirname+'/../',le=f=>fs.readFileSync(R+f,'utf8').replace(/^if\(typeof module.*$/m,''),M={exports:{}};
new Function('module','clamp',['dados.js','especies-arte.js','especies.js','coleta.js'].map(le).join('\n')+'\nmodule.exports={SP,ENVS,ESPECIES,COLETA,BAITS,RMUL}')(M,(v,a,b)=>Math.min(b,Math.max(a,v)));
const{SP,ENVS,ESPECIES,COLETA,BAITS,RMUL}=M.exports;let mal=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)mal++};
// ---------- 1. Todo bicho que não morde anzol aparece em algum lugar ----------
const alcanca=m=>{const t=new Set;for(let e=0;e<ENVS.length;e++)for(const n of[true,false])for(const p of[false,true])for(const f of[undefined,2,6,15,40,120])for(const[s]of COLETA.quem(m,{env:e,noite:n,prof:p,f}))t.add(s.id);return t};
for(const m of['armadilha','coleta','observar']){const t=alcanca(m),l=ESPECIES.base.filter(s=>s.modo==m),f=l.filter(s=>!t.has(s.id));ok(m+': '+t.size+' de '+l.length+' aparecem',!f.length,f.map(s=>s.id).join(', '))}
// ---------- 2. Quanto entra ----------
const preco=(sp,q,e)=>COLETA.valor(sp,e)*RMUL[sp.r]*(.7+.9*q);let pior='';
for(const[e,f]of[[0,3],[1,2],[4,26],[7,20],[8,22],[10,240],[14,300]]){const m=[];for(const h of[7,19]){let n=0,v=0,cheio=0;const N=700;for(let s=0;s<N;s++){const c={e,h,s:s*7919+1,i:'sardinha',f,l:.7,p:0},l=COLETA.conteudo(c,h+5);n+=l.length;for(const o of l)v+=preco(SP[o.id],o.q,e);if(COLETA.conteudo(c,h+30).length>=4)cheio++;
   // abrir duas vezes dá o mesmo, e com mais tempo nunca some bicho que já estava lá
   const a=COLETA.conteudo(c,h+5),b=COLETA.conteudo(c,h+9);if(JSON.stringify(a)!=JSON.stringify(l)||JSON.stringify(b.slice(0,a.length))!=JSON.stringify(a))pior=ENVS[e].id}m.push([n/N,v/N,cheio/N])}
 ok(ENVS[e].id.padEnd(9)+' em 5 h: '+m[0][0].toFixed(1)+' de dia, '+m[1][0].toFixed(1)+' à noite; um dia inteiro enche '+Math.round(m[0][2]*100)+'% das vezes; vale '+Math.round(m[1][1])+' à noite, contra '+ENVS[e].v+' de base do lugar',(m[0][0]>.4||!COLETA.quem('armadilha',{env:e,noite:false,f}).length)&&m[1][0]>m[0][0]&&m[1][0]<4.2&&m[1][1]<ENVS[e].v*10)}
ok('o covo não muda quando se olha de novo',!pior,pior);
{const n=i=>{let t=0;for(let s=0;s<900;s++)t+=COLETA.conteudo({e:0,h:7,s:s*31+7,i,f:3,l:.7,p:0},12).length;return t/900},a=n('sardinha'),b=n('minhoca'),c=n('colher');ok('isca de cheiro rende mais: sardinha '+a.toFixed(2)+', minhoca '+b.toFixed(2)+', colher '+c.toFixed(2),a>b*1.3&&b>c)}
{let t=[COLETA.puxa(2,.2),COLETA.puxa(40,3),COLETA.puxa(2000,40)];ok('puxar leva de 2 a 9 s',t[0]>2&&t[0]<3&&t[2]<=9&&t[1]>t[0],t.map(v=>v.toFixed(1)).join(' '))}
// ---------- 3. Visor ----------
for(const e of[5,6,8,11,17]){let o=0;const n=4000,P={};for(let i=0;i<n;i++){const s=COLETA.passa({env:e,noite:i%2>0,f:ENVS[e].m,prof:e==6});if(!s){P.nada=1;continue}if(s.modo=='observar'){o++;P[s.id]=1}}ok('visor em '+ENVS[e].id+': '+Math.round(o/n*100)+'% são bichos de só olhar',o/n>.12&&o/n<.5&&!P.nada,Object.keys(P).join(', '))}
// ---------- 4. Save ----------
{const s=x=>{const o={balde:[],...x};COLETA.conserta(o,SP);return o},b={e:0,x:1,z:2,h:3,s:4,f:5,i:'sardinha',l:.6,p:0};
 ok('covo bom fica',s({covo:{...b}}).covo!==null);ok('covo estragado sai',[null,5,'x',{},{...b,x:NaN},{...b,e:99},{...b,e:1.5},{...b,h:null}].every(c=>s({covo:c}).covo===null));ok('isca desconhecida vira minhoca',s({covo:{...b,i:'zzz'}}).covo.i=='minhoca'&&!!BAITS.minhoca);
 ok('bicho no meio do caminho vai para o balde',s({pote:[{id:'callinectes-sapidus',q:.5,kg:.1,p:9},{id:'nao-existe',kg:1},null]}).balde.length==1);ok('catação estragada é limpa',JSON.stringify(s({cata:{a:[1,2],b:'x',c:[NaN,1]}}).cata)=='{"a":[1,2]}'&&JSON.stringify(s({cata:[]}).cata)=='{}')}
console.log(mal?mal+' ERROS':'Tudo certo');process.exitCode=mal?1:0;
