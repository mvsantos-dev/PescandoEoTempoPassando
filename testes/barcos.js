// A ficha de cada barco (BOATS[i].f, em dados.js) contra os números que o jogo usava quando o número do barco era comparado em cada arquivo.
// O ouro vazio (null) é número que o jogo nunca lia naquele barco: ali vale qualquer um.
// node testes/barcos.js            confere com testes/barcos-ouro.json (2 s)
// node testes/barcos.js --grava    lê os números do código de agora e grava o ouro. Só serve antes da ficha existir
const fs=require('fs'),D=__dirname+'/../',OURO=__dirname+'/barcos-ouro.json',le=f=>fs.readFileSync(D+f,'utf8').replace(/^if\(typeof module.*$/m,'');
const J=new Function('clamp',`let S={boat:0};${le('arte.js').split('\n').slice(1,5).join('\n')}\n`+['dados.js','especies-arte.js','especies.js','perfis.js','balde.js','coleta.js','economia.js','oceano.js','casco.js'].map(le).join('\n')+'\nreturn{ENVS,BOATS,BALDE,ECON,B3,hbf,shf,boatMesh,CASCO,FB:typeof FB=="undefined"?null:FB}')((v,a,b)=>Math.min(b,Math.max(a,v)));
const{ENVS,BOATS,BALDE,ECON,B3,hbf,shf,boatMesh,CASCO,FB}=J,CINCO=[0,1,2,3,4];
let ruim=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)ruim++};

// ---------- De onde veio cada número: o trecho do código, com S.boat no lugar do barco ----------
const E=(f,re)=>b=>{const m=le(f).match(re);if(!m)throw Error('não achei '+re+' em '+f);const v=new Function('S','return '+m[1])({boat:b});return v===undefined?null:v===true?1:v===false?0:v};
const lista=(f,re)=>{const m=le(f).match(re);if(!m)throw Error('não achei '+re+' em '+f);return new Function('return '+m[1])()},L=(f,re)=>b=>{const v=lista(f,re)[b];return v===undefined?null:v},so0=(f,re)=>b=>b?null:lista(f,re);
const DE={
 porte:b=>b,remo:E('remo.js',/pode=\(\)=>(S\.boat==0)/),vai:b=>Math.max(...ENVS.filter(e=>ECON.pode({boat:b,boats:[b],lv:99,fama:1e9},ENVS.indexOf(e))).map(e=>e.boat)),
 guarda:b=>BALDE.nivel({bcap:4,boat:b}),pe:E('namao.js',/b\.eye\[1\]\+\((S\.boat\?0:\.46)\)/),reb:E('pesca.js',/Math\.min\(B\.T,(S\.boat\?400:120)\)/),ica:b=>E('namao.js',/jeito=kg=>kg>150&&(S\.boat<3)\?'a'/)(b)?150:1e9,
 cabe:L('margem.js',/agua0\(x,z\)>(\[.*?\])\[S\.boat\]/),cala:L('margem.js',/CALA=(\[.*?\])/),raio:E('margem.js',/R=(S\.boat>3\?280:S\.boat>2\?140:70)/),
 vel:L('economia.js',/VEL=(\[.*?\])/),lkm:L('economia.js',/LKM=(\[.*?\])/),reg:b=>new Function('b','return '+le('economia.js').match(/\((b<3)\?LEVE:PESADO\)/)[1])(b)?'leve':'pesado',teto:L('economia.js',/TETO=(\[.*?\])/),
 corda:L('coleta.js',/CORDA=(\[.*?\])/),longe:L('coleta.js',/LONGE=(\[.*?\])/),passo:L('coleta.js',/PASSO=(\[.*?\])/),gancho:L('coleta.js',/REACH\+\.6\+(\[.*?\])\[S\.boat\]/),covo:L('coleta.js',/LC\.z=b\.zf-(\[.*?\])\[S\.boat\]/),
 prev:L('boletim.js',/alcance=\(\)=>(\[.*?\])\[S\.boat\]/),radio:L('boletim.js',/el\('p','',(\['O rádio.*?\])\[S\.boat\]/),baro:E('boletim.js',/\((S\.boat>=3)&&q\.P<-\.25/),rotas:E('boletim.js',/rotas=(S\.boat>=4)/),
 mad:E('primeira.js',/if\(\((S\.boat==0\|\|S\.boat==3)\)&&Math\.abs\(st\.r\)/),bomba:E('jogo.js',/\((S\.boat==2)\?\.005:0\)/),trilho:E('coleta.js',/y1=FP\.campo\.olho\[1\]-\((S\.boat==4)\?/),gui:E('namao.js',/modo=='c'&&(S\.boat>2)&&fase=='vai'/),
 guina:L('orcas.js',/GUINA=(\[.*?\])/),tona:L('orcas.js',/b\.s0\)\+(\[.*?\])\[S\.boat\]/),onO:L('orcas.js',/dir:h,H:(\[.*?\])\[S\.boat\]/),abafa:L('ambiente.js',/BORDO\.dentro\?\.95:(\[.*?\])\[S\.boat\]/),
 tapaB:L('baleias.js',/g=(\[.*?\])\[S\.boat\]\*k/),molhaB:L('baleias.js',/G\.bail\|\|0\)\+(\[.*?\])\[S\.boat\]/),passaB:L('baleias.js',/\(1-d\/34\)\*(\[.*?\])\[S\.boat\]/),
 mf:L('fundo.js',/Math\.sqrt\((\[.*?\])\[S\.boat\]\)/),espia:L('fundo.js',/alto:(\[.*?\])\[S\.boat\]/),bate:L('fundo.js',/f=(\[.*?\])\[S\.boat\],a=K\.alto/),
 zb:L('namao.js',/zb=z\+(\[.*?\])\[S\.boat\]/),es:L('fisica.js',/s=(\[.*?\])\[S\.boat\]/),zx:L('fisica.js',/zx=b\.eye\[2\]\+(\[.*?\])\[S\.boat\]/),
 sup:b=>[L('bordo.js',/hbf\(b,o\.z\)-(\[.*?\])\[S\.boat\]/)(b),L('bordo.js',/shf\(b,o\.z\)\+(\[.*?\])\[S\.boat\]/)(b)],
 cego:b=>E('baleias.js',/if\((S\.boat>2)&&r<\.4&&i<10/)(b)*.4,vira:()=>0,ruido:()=>1,zd:()=>+le('namao.js').match(/z=b\.eye\[2\]\+(\.95),cabe/)[1],
 beira:b=>E('pesca.js',/let casco=false;if\((S\.boat)\)/)(b)?1:0,bola:b=>+le('coisas.js').match(/c\.e:1\)\+\(S\.boat\?B\.b\.b:(1\.3)\)/)[1]*!b,
 ent:so0('remo.js',/for\(const z of(\[.*?\])\)\{const p=noMundo/),pes:so0('margem.js',/PES=(\[\[.*?\]\])/),cir:so0('margem.js',/BOTE=(\[\[.*?\]\])/),cirp:b=>b?null:lista('pontos.js',/for\(const o of C\)for\(const f of(\[.*?\])\)/).map(f=>[f,+le('pontos.js').match(/m=o\.rc\+(\.6)/)[1]])};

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

if(process.argv[2]=='--grava'){const o={campos:{},contas:{}};for(const k in DE)o.campos[k]=CINCO.map(DE[k]);for(const k in CONTAS)o.contas[k]=CINCO.map(CONTAS[k]);
 const j=(q,n=1)=>'{\n'+Object.entries(q).map(([k,v])=>' '.repeat(n)+JSON.stringify(k)+': '+JSON.stringify(v)).join(',\n')+'\n'+' '.repeat(n-1)+'}';fs.writeFileSync(OURO,'{\n "campos": '+j(o.campos,2)+',\n "contas": '+j(o.contas,2)+'\n}\n');console.log('gravado: '+Object.keys(o.campos).length+' campos e '+Object.keys(o.contas).length+' contas, 5 barcos');process.exit()}

const O=JSON.parse(fs.readFileSync(OURO,'utf8')),igual=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
for(const[q,l]of[['campos',DE],['contas',CONTAS]]){const e=[];for(const k in O[q])CINCO.forEach(b=>{const v=l[k](b);if(O[q][k][b]!==null&&!igual(v,O[q][k][b]))e.push(k+' do barco '+b)});ok(q+' iguais aos de ouro, nos 5 barcos ('+Object.keys(O[q]).length+')',!e.length,e.slice(0,8).join(', '))}
console.log(ruim?ruim+' com erro':'tudo certo');process.exit(ruim?1:0);
