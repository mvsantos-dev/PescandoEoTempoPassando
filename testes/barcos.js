// A ficha de cada barco (BOATS[i].f, em dados.js) contra os números que o jogo usava quando cada arquivo comparava o número do barco.
// node testes/barcos.js   (2 s). Rode sempre que mudar a ficha, B3 ou as medidas do casco, e ao juntar arquivo novo: ele acusa quem voltou a comparar S.boat com número.
// testes/barcos-ouro.json foi lido do código de antes da ficha existir e não se grava de novo: mudou de propósito um número de um dos cinco barcos, troque-o lá também.
// O ouro vazio (null) é número que o jogo nunca lia naquele barco: ali vale qualquer um.
const fs=require('fs'),D=__dirname+'/../',OURO=__dirname+'/barcos-ouro.json',le=f=>fs.readFileSync(D+f,'utf8').replace(/^if\(typeof module.*$/m,'');
const J=new Function('clamp',`let S={boat:0};${le('arte.js').split('\n').slice(1,5).join('\n')}\n`+['dados.js','especies-arte.js','especies.js','perfis.js','balde.js','coleta.js','economia.js','oceano.js','casco.js'].map(le).join('\n')+'\nreturn{meshKit,ENVS,BOATS,BALDE,ECON,B3,hbf,shf,boatMesh,CASCO,FB,ORDEM_B,TRONCO,VENDE,BAITS,GEAR,VARAS,SONARES,CHUMBOS}')((v,a,b)=>Math.min(b,Math.max(a,v)));
const{ENVS,BOATS,BALDE,ECON,B3,hbf,shf,boatMesh,CASCO,FB,ORDEM_B,TRONCO,VENDE,BAITS,GEAR,VARAS,SONARES,CHUMBOS}=J,CINCO=[0,1,2,3,4];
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
{const e=[];for(const b of TODOS)for(const k of K){const v=FB(b)[k];if(k=='reg'?!ECON.REG[v]:k=='radio'?!v:!['ent','pes','cir','cirp','sup','covo','solto','antes'].includes(k)&&!(isFinite(v)&&v!==null))e.push(k+' do barco '+b)}ok('nenhum número quebrado',!e.length,e.join(', '))}
ok('a loja mostra cada barco uma vez',igual([...ORDEM_B].sort((a,b)=>a-b),TODOS));
ok('o caminho principal abre um lugar novo por vez, até o último',TRONCO.every((b,i)=>FB(b).vai==i)&&TRONCO.length==ATE+1,TRONCO.join(' '));
{const R=TODOS.filter(b=>FB(b).remo).map(b=>{const q=B3[b],m=['cir','cirp'].map(k=>Math.max(q.zf-Math.max(...FB(b)[k].map(c=>c[0]+c[1])),Math.min(...FB(b)[k].map(c=>c[0]-c[1]))-q.za));return BOATS[b].n+' '+Math.max(...m).toFixed(2)+' m'});
 ok('os círculos do casco vão até as pontas do barco a remo: o bico não entra na pedra',R.every(r=>+r.match(/-?[\d.]+ m$/)[0].slice(0,-2)<.15),R.join(', '))}
ok('quem anda a remo não tem litro nem fiado, e tem por onde a água entra',TODOS.every(b=>FB(b).remo?!FB(b).lkm&&!FB(b).teto&&FB(b).ent&&FB(b).pes&&FB(b).cir&&FB(b).cirp:FB(b).lkm>0&&FB(b).teto>0));
// corrico, sonar, conjuntos prontos e viveiro: vieram depois do ouro (docs/pesca-parte-2/plano.md)
{const N={linhas:[0,2,3,4,2],sonda:[3,5,5,6,6],prontos:[2,3,3,4,5],viveiro:[0,6,6,12,12]},e=[];for(const k in N)CINCO.forEach(b=>{if(FB(b)[k]!==N[k][b])e.push(k+' do barco '+b)});
 for(const b of TODOS){const f=FB(b);if(![f.linhas,f.sonda,f.prontos,f.viveiro].every(v=>Number.isInteger(v)&&v>=0)||f.linhas>7||f.sonda<1||f.sonda>=SONARES.length||f.prontos<1||f.prontos>5||f.linhas&&f.remo)e.push('limite do barco '+b)}
 ok('linhas de corrico, nível de sonar, conjuntos e viveiro de cada barco',!e.length,e.join(', '))}
ok('tudo o que já se vendia continua à venda',['massa','camarao','sardinha','colher','lula','lume','ouro'].every(k=>VENDE(BAITS[k]))&&['boia','ima','sonar','camera','luvas','lanterna','amuleto','covo','aco','visor','hidrofone','fundo'].every(k=>VENDE(GEAR[k]))&&CHUMBOS.slice(0,3).every(VENDE));
{const n=[BAITS.jig,GEAR.lider,GEAR.viveiro,GEAR.corrico,...Object.values(VARAS),...SONARES.slice(1)];ok('peça nova tem nome e preço, e a isca viva não se compra',n.every(x=>x&&x.n&&x.cost>0)&&!VENDE(BAITS.viva),n.filter(x=>!VENDE(x)).length+' de '+n.length+' ainda fora da loja')}
// tabelas com nome, uma posição por barco. Conta as posições no texto, sem rodar o arquivo
const daTabela=(f,n)=>{const t=le(f),m=t.match(new RegExp('\\b'+n+'=\\['));if(!m)return-1;let i=m.index+m[0].length,p=0,v=0,q='',cheio=false;for(;;i++){const c=t[i];if(q){if(c==q)q='';continue}if(c=='/'&&t[i+1]=='/'){i=t.indexOf('\n',i);continue}if("'`\"".includes(c)){q=c;cheio=true}else if('[({'.includes(c)){p++;cheio=true}else if('])}'.includes(c)){if(!p)return v+(cheio?1:0);p--}else if(c==','&&!p){v++;cheio=false}else if(c.trim())cheio=true}};
// e as linhas de barco novo logo depois dela: LUG[5]={...};
const posicoes=(f,n)=>{const t=le(f).replace(/^\s*\/\/.*$/gm,'');let v=daTabela(f,n);while(v>0&&new RegExp('(?:^|[;\\s])'+n+'\\['+v+'\\]=').test(t))v++;return v};
{const T=[['oceano.js','B3'],['oceano.js','CABINE'],['casco.js','FIS'],['casco.js','ZETA'],['leme.js','B4'],['ambiente.js','MOTOR'],['som.js','CASCO'],['bordo.js','LUG'],['bordo.js','POSTOS'],['bordo.js','PAREDE'],['bordo.js','NOS'],['bordo.js','SUP'],['bordo.js','PORTA'],['bordo.js','LONGE_'],['bordo.js','AJ'],['bordo.js','RADIO'],['bordo.js','MOVEL'],['bordo.js','CORES'],['hidrofone.js','ONDE']].map(([f,n])=>[n,posicoes(f,n)]);ok('uma posição por barco em cada tabela com nome ('+T.length+')',T.every(t=>t[1]==BOATS.length),T.filter(t=>t[1]!=BOATS.length).map(t=>t.join(' ')).join(', '))}
{const e=[];for(const b of TODOS){let m;try{m=boatMesh(b)}catch(x){e.push('boatMesh('+b+'): '+x.message+'. As cores e a borda (col, out e cap) são listas dentro dela, uma posição por barco');continue}if(m.length<12*900||[...m].some(v=>!isFinite(v)))e.push('malha '+b);const c=CASCO.novo(B3[b],b,hbf,shf);if(!(c.T>0&&isFinite(c.m0+c.I4+c.I5+c.I6)))e.push('casco '+b)}ok('malha e casco sem número quebrado',!e.length,e.join(', '))}
{let e='';const F=new Function('document',le('arte.js')+'\n'+le('barcos.js')+'\nreturn boatSprite'),tela=()=>({width:1,height:1,getContext:()=>new Proxy({},{get:(o,k)=>k in o?o[k]:()=>new Proxy({},{get:()=>()=>{}}),set:(o,k,v)=>{if(/undefined|NaN/.test(v))throw Error(k+'='+v);return true}}),toDataURL:()=>''});try{const f=F({createElement:tela});for(const b of TODOS){const q=f(b,'#3a6f8a');if(!q)e+=' '+b}}catch(x){e=x.message}ok('desenho de lado de todo barco',!e,e)}

// ---------- Canoa: barco 5 (docs/pesca-parte-2/plano.md, 7, C5) ----------
{const c=FB(5),b=FB(0),abre=L=>ENVS.map((e,i)=>e.boat<=ECON.barcoMax({boat:L[L.length-1],boats:L})?i:-1).filter(i=>i>=0);
 ok('canoa: abre os mesmos lugares do bote',igual(abre([0,5]),abre([0]))&&igual(ENVS.map((_,i)=>!!ECON.pode({boat:5,boats:[0,5],lv:99,fama:1e9},i)),ENVS.map((_,i)=>!!ECON.pode({boat:0,boats:[0],lv:99,fama:1e9},i))),abre([0,5]).map(i=>ENVS[i].n).join(', '));
 ok('canoa: fora do caminho principal, logo depois do bote na loja, e sem combustível',!TRONCO.includes(5)&&ORDEM_B.indexOf(5)==1&&!c.lkm&&BOATS[5].cost>0&&BOATS[5].cost<BOATS[1].cost,BOATS[5].cost+' moedas');
 ok('canoa: sem corrico nem viveiro, sonar até o nível 3, dois conjuntos',!c.linhas&&!c.viveiro&&c.sonda==3&&c.prontos==2);
 ok('canoa: chega com um terço do barulho; os outros barcos, igual a antes',c.ruido==.35&&CINCO.every(i=>FB(i).ruido==1));
 const s={boat:5,boats:[0,5],line:4,rod:4,bcap:4,env:0,fuga:[],balde:[],gear:{},baits:{}};let q=ECON.limita(s);const d=BALDE.nivel(s);ok('canoa: leva só até o cooler, mesmo de quem comprou o porão',d==1&&c.guarda==1&&b.guarda>=1,'recipiente '+d+'; no bote, '+b.guarda);
 const g=c.guarda;c.guarda=4;q=ECON.limita(s);c.guarda=g;ok('canoa: quando o barco limita, a loja manda para a voadeira, e não para ela',q.q=='barco'&&q.t.includes(BOATS[1].n),q.t)}

// ---------- Lancha oceânica: barco 6 (docs/pesca-parte-2/plano.md, 4.D3 e 7) ----------
{const o=FB(6),abre=L=>ENVS.map((e,i)=>e.boat<=ECON.barcoMax({boat:L[L.length-1],boats:L})?i:-1).filter(i=>i>=0),tri=b=>boatMesh(b).length/36;
 ok('oceânica: abre os mesmos lugares da traineira',igual(abre([0,6]),abre([0,3]))&&igual(ENVS.map((_,i)=>!!ECON.pode({boat:6,boats:[0,6],lv:99,fama:1e9},i)),ENVS.map((_,i)=>!!ECON.pode({boat:3,boats:[0,3],lv:99,fama:1e9},i))),abre([0,6]).length+' de '+ENVS.length+' lugares');
 ok('oceânica: fora do caminho principal, na loja entre a traineira e o navio, no preço também',!TRONCO.includes(6)&&ORDEM_B.indexOf(6)==ORDEM_B.indexOf(3)+1&&ORDEM_B.indexOf(4)==ORDEM_B.indexOf(6)+1&&BOATS[6].cost>BOATS[3].cost&&BOATS[6].cost<BOATS[4].cost,BOATS[3].cost+', '+BOATS[6].cost+' e '+BOATS[4].cost+' moedas');
 ok('oceânica: à venda, e vende menos caro que a traineira, que tem porão',VENDE(BOATS[6])&&BOATS[6].b<BOATS[3].b);
 ok('oceânica: sete linhas de corrico, viveiro de 12, sonar até o nível 6 e cinco conjuntos',o.linhas==7&&o.viveiro==12&&o.sonda==6&&o.prontos==5);
 ok('oceânica: pesca-se olhando para a popa, com pouco barco entre a pessoa e a água',Math.abs(o.vira-Math.PI)<1e-3&&B3[6].eye[2]-B3[6].za<1.3&&B3[6].eye[0]==0,(B3[6].eye[2]-B3[6].za).toFixed(2)+' m até o espelho da popa');
 ok('oceânica: menos triângulos que a traineira',tri(6)<tri(3),tri(6)+' contra '+tri(3));
 {const K=J.meshKit();new Function('K',le('corrico.js').match(/function malhaAsa\(K\)\{(.*)\}$/m)[1])(K);const a=K.V.length/36*2;ok('oceânica: com as duas varas laterais também',a>0&&tri(6)+a<tri(3),tri(6)+' mais '+a+' contra '+tri(3))}
 {const s={boat:6,boats:[0,1,2,3,6],line:4,rod:4,bcap:4,env:0,fuga:[],balde:[],gear:{},baits:{}},g=o.guarda;o.guarda=4;const q=ECON.limita(s);o.guarda=g;const r=ECON.rotas({coins:0,boat:0,boats:[0,3,6],fiado:0},{e:5,x:0,z:0},{e:0,x:0,z:0}).l;
  ok('oceânica: depois dela vem o navio, e quem está longe sem barco volta no mais barato',q.q=='barco'&&q.t.includes(BOATS[4].n)&&r.every(p=>p.b==3)&&r.some(p=>p.ok),q.t+' Volta: '+BOATS[r[0].b].n)}
 ok('oceânica: a loja não a indica a ninguém enquanto não está à venda',!JSON.stringify([0,1,2,3].map(b=>ECON.limita({boat:b,boats:[b],line:4,rod:4,bcap:4,env:0,fuga:[],balde:[],gear:{},baits:{}}))).includes(BOATS[6].n))}

// ---------- Ninguém compara o número do barco ----------
// Fica por número o que é um objeto de um barco só: [arquivo, trecho, quantas vezes]
const FICA=[['baleias.js','S.boat==3',1,'o mastro da traineira tapa a vista'],['jogo.js','S.boat==3',2,'cozinha e janelas da vista de lado'],['jogo.js','S.boat==4',1,'janelas do navio'],['bordo.js','S.boat==4',4,'ponte do navio e cabos do guincho'],['namao.js','S.boat==2',1,'console da lancha, onde o peixe grande apoia']];
// V: o barco de alguém (S.boat, s.boat, c.boat), menos e.boat, que é o que um lugar pede. Comparado com número, usado como sim ou não, índice de lista solta ou parcela de conta
{const V='(?<![\\w.])(?!e\\.)[A-Za-z_]+\\.boat\\b',RE=new RegExp([V+'\\s*(?:[<>]=?|[=!]==?)\\s*[\\d.]','[\\d.]\\s*(?:[<>]=?|[=!]==?)\\s*'+V,V+'\\s*\\?(?![.?])','!'+V,'(?<![=!<>]\\s*)'+V+'\\s*(?:&&|\\|\\|)','(?:&&|\\|\\||\\bif\\()'+V+'\\)','\\]\\s*\\['+V+'\\]',V+'\\s*(?:[*/-]|\\+\\s*[\\d.(])','[*/]\\s*'+V,'(?:max|min|clamp)\\('+V].join('|'),'g');
 const conta={},mais=[];for(const f of fs.readdirSync(D).filter(f=>/\.js$/.test(f)))le(f).split('\n').forEach((l,n)=>{for(const m of l.matchAll(RE)){const r=FICA.find(q=>q[0]==f&&m[0].replace(/\s/g,'')==q[1]);if(r&&(conta[f+r[1]]=(conta[f+r[1]]||0)+1)<=r[2])continue;mais.push(f+':'+(n+1)+' '+l.slice(Math.max(0,m.index-12),m.index+m[0].length+10))}});
 // o mesmo com apelido: const b=S.boat e, até o fim daquela função, b>2. Fica por número, em bordo.js, a ponte do navio (b==4) e a planta de cada barco (i==)
 for(const f of fs.readdirSync(D).filter(f=>/\.js$/.test(f)))le(f).split('\n').forEach((l,n,T)=>{for(const m of l.matchAll(/(?<![\w.])(\w+)=S\.boat[,;]/g)){let k=n,t=l.slice(m.index);do{for(const q of t.matchAll(new RegExp('(?<![\\w.])'+m[1]+'\\s*(?:[<>]=?|[=!]==?)\\s*\\d','g')))if(!(f=='bordo.js'&&/^(?:i==|b==4)/.test(q[0])))mais.push(f+':'+(k+1)+' '+t.slice(Math.max(0,q.index-20),q.index+16));t=T[++k]||'}'}while(!/^ ?(?:function|const|let|cena|\/\/|\}|$)/.test(t))}});
 ok('nenhum arquivo compara o número do barco (fora '+FICA.reduce((a,q)=>a+q[2],0)+' objetos de um barco só)',!mais.length,mais.slice(0,40).join('\n        '))}
// o olhar em repouso é FB().vira (numa lancha que se pesca virado para a popa não é zero): ninguém volta o olhar para a proa com um zero escrito à mão
{const e=[];for(const f of fs.readdirSync(D).filter(f=>/\.js$/.test(f)))le(f).split('\n').forEach((l,n)=>{if(/\b(?:look|LK?)\.(?:base|y)=(?:[\w.]+=)*0(?![.\d])/.test(l)||/gira\(-(?:look|LK?)\.base/.test(l))e.push(f+':'+(n+1))});ok('o olhar volta para onde o barco manda, não para zero',!e.length,e.join(', '))}
console.log(ruim?ruim+' com erro':'tudo certo');process.exit(ruim?1:0);
