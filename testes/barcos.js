// A ficha de cada barco (BOATS[i].f, em dados.js) contra os números que o jogo usava quando cada arquivo comparava o número do barco.
// node testes/barcos.js   (2 s). Rode sempre que mudar a ficha, B3 ou as medidas do casco.
// testes/barcos-ouro.json foi lido do código de antes da ficha existir e não se grava de novo: mudou de propósito um número de um dos cinco barcos, troque-o lá também.
// O ouro vazio (null) é número que o jogo nunca lia naquele barco: ali vale qualquer um.
const fs=require('fs'),D=__dirname+'/../',OURO=__dirname+'/barcos-ouro.json',le=f=>fs.readFileSync(D+f,'utf8').replace(/^if\(typeof module.*$/m,'');
const J=new Function('clamp',`let S={boat:0};${le('arte.js').split('\n').slice(1,5).join('\n')}\n`+['dados.js','especies-arte.js','especies.js','perfis.js','balde.js','coleta.js','economia.js','oceano.js','casco.js'].map(le).join('\n')+'\nreturn{ENVS,BOATS,BALDE,ECON,B3,hbf,shf,boatMesh,CASCO,FB,ORDEM_B,TRONCO}')((v,a,b)=>Math.min(b,Math.max(a,v)));
const{ENVS,BOATS,BALDE,ECON,B3,hbf,shf,boatMesh,CASCO,FB,ORDEM_B,TRONCO}=J,CINCO=[0,1,2,3,4];
let ruim=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)ruim++};

// ---------- As contas que saem dos números: viagem, balde e casco ----------
const LUG_=[[{e:0,x:0,z:0},{e:0,x:-14e3,z:6e3}],[{e:0,x:0,z:0},{e:2,x:0,z:0}],[{e:1,x:0,z:0},{e:0,x:0,z:0}],[{e:4,x:0,z:0},{e:0,x:0,z:0}],[{e:0,x:0,z:0},{e:12,x:0,z:0}],[{e:6,x:0,z:0},{e:0,x:9e3,z:0}]],LISTAS=[[0],[0,1],[0,2],[0,1,3],[0,1,2,3,4]];
const viaja=b=>LUG_.flatMap(([de,pa])=>LISTAS.flatMap(boats=>[0,5000].map(coins=>ECON.rotas({coins,boat:b,boats,fiado:0},de,pa).l.map(o=>[o.b,o.k,+o.h.toFixed(6),+o.l.toFixed(6),o.c,o.ok?1:0,o.fiado].join(' ')).join('|'))));
const vento={x:5,z:-3},CALMA={y:0,ix:0,iz:0,vx:0,vz:0,vy:0};
function boia(b,solto){const c=CASCO.novo(B3[b],b,hbf,shf);c.ag=.3;for(let i=0;i<360;i++){c.forca(.3,1,0,40,0,10);c.passo(1/120,()=>CALMA,vento,solto)}return[c.m0,c.T,c.gy,c.I4,c.I5,c.I6,c.y,c.p,c.r,c.vx,c.vz,c.w].map(v=>+v.toPrecision(10))}
const soma=a=>{let h=0;for(const v of a)h=(h*31+Math.round(v*1e4))>>>0;return[a.length/12,h]};
const CONTAS={viaja,barcoMax:b=>LISTAS.map(l=>ECON.barcoMax({boat:b,boats:l})),pratica:b=>ECON.pratica('barco',b),nivel:b=>[0,1,2,3,4].map(k=>BALDE.nivel({bcap:k,boat:b})),podeBalde:b=>[0,1,2,3,4].map(k=>BALDE.pode({bcap:0,boat:b},k)?1:0),
 aviso:b=>LISTAS.map(boats=>[1,4,12,6].map(e=>ECON.aviso({boat:b,boats,bcap:0,lv:99,fama:1e9},{e,k:'un',n:1,f:0}))),
 solto:b=>boia(b,true),preso:b=>boia(b,false),malha:b=>soma(boatMesh(b)),
 medidas:b=>[.0,.25,.5,.75,.99].map(u=>{const k=B3[b],z=k.za+(k.zf-k.za)*u;return[hbf(k,z),shf(k,z)].map(v=>+v.toPrecision(10))})};

const O=JSON.parse(fs.readFileSync(OURO,'utf8')),igual=(a,b)=>JSON.stringify(a)==JSON.stringify(b),cinco=(q,f)=>{const e=[];for(const k in O[q])CINCO.forEach(b=>{if(O[q][k][b]!==null&&!igual(f(k,b),O[q][k][b]))e.push(k+' do barco '+b)});ok(q+' iguais aos de ouro, nos 5 barcos ('+Object.keys(O[q]).length+')',!e.length,e.slice(0,8).join(', '))};
cinco('campos',(k,b)=>FB(b)[k]);cinco('contas',(k,b)=>CONTAS[k](b));

// ---------- Vale para qualquer barco, também os que vierem ----------
const TODOS=BOATS.map((_,i)=>i),ATE=Math.max(...ENVS.map(e=>e.boat)),K=Object.keys(FB(0));
{const e=[];for(const b of TODOS)for(const k of new Set([...K,...Object.keys(BOATS[b].f||{})]))if(!(k in FB(b))||!(k in FB(0)))e.push(k+' do barco '+b);ok('todo barco tem a ficha inteira',!e.length,e.join(', '))}
{const e=[];for(const b of TODOS)for(const k of K){const v=FB(b)[k];if(k=='reg'?!ECON.REG[v]:k=='radio'?!v:!['ent','pes','cir','cirp','sup','covo'].includes(k)&&!(isFinite(v)&&v!==null))e.push(k+' do barco '+b)}ok('nenhum número quebrado',!e.length,e.join(', '))}
ok('a loja mostra cada barco uma vez',igual([...ORDEM_B].sort((a,b)=>a-b),TODOS));
ok('o caminho principal abre um lugar novo por vez, até o último',TRONCO.every((b,i)=>FB(b).vai==i)&&TRONCO.length==ATE+1,TRONCO.join(' '));
ok('quem anda a remo não tem litro nem fiado, e tem por onde a água entra',TODOS.every(b=>FB(b).remo?!FB(b).lkm&&!FB(b).teto&&FB(b).ent&&FB(b).pes&&FB(b).cir&&FB(b).cirp:FB(b).lkm>0&&FB(b).teto>0));
// tabelas com nome, uma posição por barco. Conta as posições no texto, sem rodar o arquivo
const posicoes=(f,n)=>{const t=le(f),m=t.match(new RegExp('\\b'+n+'=\\['));if(!m)return-1;let i=m.index+m[0].length,p=0,v=0,q='',cheio=false;for(;;i++){const c=t[i];if(q){if(c==q)q='';continue}if(c=='/'&&t[i+1]=='/'){i=t.indexOf('\n',i);continue}if("'`\"".includes(c)){q=c;cheio=true}else if('[({'.includes(c)){p++;cheio=true}else if('])}'.includes(c)){if(!p)return v+(cheio?1:0);p--}else if(c==','&&!p){v++;cheio=false}else if(c.trim())cheio=true}};
{const T=[['oceano.js','B3'],['oceano.js','CABINE'],['casco.js','FIS'],['casco.js','ZETA'],['leme.js','B4'],['ambiente.js','MOTOR'],['som.js','CASCO'],['bordo.js','LUG'],['bordo.js','POSTOS'],['bordo.js','PAREDE'],['bordo.js','NOS'],['bordo.js','SUP'],['bordo.js','LONGE_'],['bordo.js','AJ'],['bordo.js','RADIO'],['bordo.js','MOVEL'],['hidrofone.js','ONDE']].map(([f,n])=>[n,posicoes(f,n)]);ok('uma posição por barco em cada tabela com nome ('+T.length+')',T.every(t=>t[1]==BOATS.length),T.filter(t=>t[1]!=BOATS.length).map(t=>t.join(' ')).join(', '))}
{const e=[];for(const b of TODOS){const m=boatMesh(b);if(m.length<12*900||[...m].some(v=>!isFinite(v)))e.push('malha '+b);const c=CASCO.novo(B3[b],b,hbf,shf);if(!(c.T>0&&isFinite(c.m0+c.I4+c.I5+c.I6)))e.push('casco '+b)}ok('malha e casco sem número quebrado',!e.length,e.join(', '))}
{let e='';const F=new Function('document',le('arte.js')+'\n'+le('barcos.js')+'\nreturn boatSprite'),tela=()=>({width:1,height:1,getContext:()=>new Proxy({},{get:(o,k)=>k in o?o[k]:()=>new Proxy({},{get:()=>()=>{}}),set:(o,k,v)=>{if(/undefined|NaN/.test(v))throw Error(k+'='+v);return true}}),toDataURL:()=>''});try{const f=F({createElement:tela});for(const b of TODOS){const q=f(b,'#3a6f8a');if(!q)e+=' '+b}}catch(x){e=x.message}ok('desenho de lado de todo barco',!e,e)}

console.log(ruim?ruim+' com erro':'tudo certo');process.exit(ruim?1:0);
