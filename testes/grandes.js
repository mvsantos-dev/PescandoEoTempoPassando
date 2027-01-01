// Confere os grandes encontros sem tela: node testes/grandes.js [horas] [semente]   (poucos segundos). O sorteio tem semente: a mesma conta dá sempre a mesma resposta
// Ficha de cada um (lugar, mês, tempo das fases, cartão, bicho que existe), textos na tela, o que precisa desligar no fim e a agenda: de quanto em quanto tempo vem um e quantos diferentes.
// O que se vê é conferido no navegador: ?grande=id
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..'),le=f=>fs.readFileSync(path.join(R,f),'utf8'),HORAS=+process.argv[2]||40;
let sem=(+process.argv[3]||7)>>>0;Math.random=()=>{let t=sem+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c){ruim++;process.exitCode=1}};
const html=le('index.html'),ordem=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),i0=ordem.indexOf('grandes.js');
// arquivos de cenas: os que vêm depois de grandes.js e registram alguma
const ARQ=ordem.slice(i0+1).filter(f=>fs.existsSync(path.join(R,f))&&/GRANDES\.nova\(/.test(le(f))),EV=require(path.join(R,'eventos.js')),BI=require(path.join(R,'bichos.js'));
ok('grandes.js carrega depois de cenas.js e bichos.js',i0>ordem.indexOf('cenas.js')&&i0>ordem.indexOf('bichos.js'));ok('há arquivos de cenas',ARQ.length>0,ARQ.join(' '));

// ---------- o jogo de mentira, só com o que a base pergunta ----------
let cx={},nasceu=[],REG={};const nada=()=>{},M=new Proxy(function(){},{get:(t,k)=>k==Symbol.toPrimitive?()=>0:M,apply:()=>M,construct:()=>M});
const kit=new Proxy({cena:(id,q)=>{REG[id]=q},dist:(x,z)=>Math.hypot(x,z),rumo:(x,z)=>Math.atan2(x,z),olhar:()=>0},{get:(t,k)=>t[k]||nada,set:()=>true});
const g={console,Math,Object,Array,Number,JSON,isFinite,Date,URLSearchParams,setTimeout:nada,location:{search:''},S:{gra:null,env:0,boat:1,bl:0,hour:10,moon:1,catches:9},G:{st:'idle'},FP:{ok:true,barco:M,casco:()=>[0,0,0],EFE:{nod:[0,0,0,0]}},OFF:{x:0,z:0},NAV:{vel:0},LEME:{liga:0,L:{gas:0}},WIND:{x:0,z:0},sky:{},fpOn:()=>true,CLIMA:{agora:0,forca:{},ja:()=>3},B3:new Proxy([],{get:()=>({b:1,zf:3,za:-2,s0:.5,s1:.8,lamp:[0,1,1],eye:[0,1,0]})}),ENVS:Array(18).fill(0).map((x,i)=>({id:'l'+i})),
 BICHOS:BI,EVENTOS:EV,ENCONTROS:{A:{f:0}},TEMPORAL:{agora:{k:0},poe:nada},RITMO:{livre:()=>true},SIN:M,SND:M,NEVOA:M,COISAS:M,HIDRO:M,LEGENDA:M,PESCA:{on:true},ECON:M,VIDA:M,// sem o mapa de verdade: um tufo de mangue a 20 m faz o papel da beira
 MARGEM:new Proxy({on:false},{get:(t,k)=>k in t?t[k]:M}),CENARIO:M,BAIA:M,MAR:M,ONDA:M,LUGAR:new Proxy({coisas:[{k:'mangue',x:0,z:20}]},{get:(t,k)=>k in t?t[k]:M}),rnd:(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp:(v,a,b)=>v<a?a:v>b?b:v,pick:l=>l[Math.random()*l.length|0],$:()=>null,
 CENAS:{kit,diretor:{pula:nada},ativas:[],visita:null,get quieto(){return 1},contexto:()=>cx,encontro:d=>{const o={e:{d},id:d.id};nasceu.push([T,d.id,d.tam]);g.CENAS.ativas=[o];livre=T+d.s.reduce((a,b)=>a+b,0);return o}}};g.window=g;g.globalThis=g;{const B=new Function(le('dados.js').replace(/^if\(typeof module.*$/gm,'')+';return BOATS')();g.FB=b=>B[b===undefined?g.S.boat:b].f}let T=0,livre=0;
vm.createContext(g);const roda=f=>vm.runInContext(le(f),g,{filename:f});roda('grandes.js');for(const f of ARQ)try{roda(f)}catch(e){ok(f+' carrega',false,e.message)}
const GR=vm.runInContext('GRANDES',g);GR.prepara();const L=GR.LISTA;

// ---------- fichas ----------
ok('nomes de dentro sem repetição, e fora dos 48',new Set(L.map(e=>e.id)).size==L.length&&!L.some(e=>EV.POR[e.id]),L.length+' encontros');
const mau=(n,f)=>{const r=L.filter(f).map(e=>e.id);ok(n,!r.length,r.join(' '))};
mau('cada um tem a sua cena',e=>!REG[e.id]);mau('cinco fases, de 80 a 260 s no total (330 s com longo) e sinal de 6 s ou mais',e=>{const s=e.s.reduce((a,b)=>a+b,0);return e.s.length!=5||s<80||s>(e.longo?330:260)||e.s[0]<6});
mau('lugar que existe, sem lago nem rio',e=>!e.onde.length||e.onde.some(v=>!Number.isInteger(v)||v<0||v>17||v==2||v==3)||new Set(e.onde).size!=e.onde.length);mau('meses de 1 a 12',e=>e.mes&&(Array.isArray(e.mes)?[e.mes]:Object.values(e.mes)).some(m=>!m||!m.length||m.some(x=>!(x>=1&&x<=12))));mau('mês por lugar cobre só lugares da lista',e=>e.mes&&!Array.isArray(e.mes)&&Object.keys(e.mes).some(k=>!e.onde.includes(+k)));
mau('nome curto e tamanho p, m ou g',e=>!e.n||e.n.length>46||!'pmg'.includes(e.tam)||e.tam.length!=1);mau('quanto o lugar morde: cinco números entre 0 e 2',e=>{const k=e.pesca&&e.pesca.k;return Array.isArray(k)?k.length!=5||k.some(v=>!(v>=0&&v<=2)):!(k>=0&&k<=2)});
mau('cartão do álbum com bicho que existe',e=>{const[k,b]=(e.arte||'').split(' ');return!k||k.includes('b')!=!!b||b&&!BI.Q[b]});
// textos: nada pode avisar nem explicar
{const T0=[],lon=[],des=[];for(const f of ARQ){const s=le(f).replace(/\/\/.*$/gm,'');for(const m of s.matchAll(/toast\(|avisa\(['"`]|feed\(/g))T0.push(f+':'+s.slice(0,m.index).split('\n').length);for(const m of s.matchAll(/\bt:(['"])((?:(?!\1).)+)\1/g))if(m[2].length>24)lon.push(m[2]);
  if(/SND\.cala=/.test(s)&&!/SND\.cala=0/.test(s))des.push(f+' SND.cala');if(/EFE\.bio=/.test(s)&&!/EFE\.bio=0/.test(s))des.push(f+' EFE.bio');if(/S\.(coins|fama)\s*[+-]?=/.test(s))des.push(f+' mexe no dinheiro ou na fama por fora')}
 ok('nenhum aviso escrito na tela',!T0.length,T0.join(' '));ok('rótulo da tecla E com até 24 letras',!lon.length,lon.join(' | '));ok('o que liga também desliga, e dinheiro só por ECON',!des.length,des.join('; '))}

// ---------- agenda ----------
{const por=Array(18).fill(0).map(()=>new Set());for(const e of L)for(const v of e.onde)por[v].add(e.id);console.log('       por lugar:',por.map((s,i)=>i+':'+s.size).join(' '));ok('todo lugar de mar tem dois ou mais',por.every((s,i)=>i==1||i==2||i==3||s.size>1),por.map((s,i)=>s.size<2&&i!=1&&i!=2&&i!=3?i:'').filter(String).join(' '))
 // HORAS de jogo divididas pelos lugares, e mais tempo onde há mais cenas (cabe perto de uma a cada 15 minutos), trocando o mês a cada 10 minutos e com a hora andando
 const vaz=[],rep=[],todos=new Set();let sev=0;
 const mar=v=>{g.S.env=v;g.S.gra=null;nasceu=[];T=0;livre=0;const FIM=HORAS*3600/18*Math.max(1,por[v].size/4);while(T<FIM){T+=.5;if(T>livre)g.CENAS.ativas=[];cx={env:v,mes:1+(T/600|0)%12,hora:(T/330*24)%24,vento:4,nuvem:.3,chuva:0,instavel:.2,trovoada:0,neblina:0,lua:.1,mar:.6,prof:[9,1,14,8,26,400,4000,30,22,420,240,28,190,450,300,200,900,40][v],corrente:.3,vaza:(T/1800|0)%2==0,aberto:true,estreito:true,canal:true,barra:true,ocupado:false,briga:false,cabe:()=>true,folga:1,vezes:1};g.S.hour=cx.hora;GR.passo(.5)}for(const[,id]of nasceu)todos.add(id)};
 for(let v=0;v<18;v++){if(!L.some(e=>!e.longo&&e.onde.includes(v)))continue;mar(v);
  for(let i=1;i<nasceu.length;i++){const d=nasceu[i][0]-nasceu[i-1][0];if(d<600)sev++;if(nasceu[i][1]==nasceu[i-1][1]&&por[v].size>2)rep.push(v+' '+nasceu[i][1])}if(!nasceu.length)vaz.push(v)}
 ok('nenhum lugar fica sem encontro',!vaz.length,vaz.join(' '));ok('nunca dois em menos de 10 minutos',!sev,sev);ok('nunca o mesmo duas vezes seguidas',!rep.length,rep.slice(0,5).join('; '));// quem só vem num lugar e num mês pode não cair no sorteio: ganha até oito voltas a mais lá, e aí tem de vir
 const falta=()=>L.filter(e=>!e.linha&&!e.longo&&!todos.has(e.id));let mais=0;for(;mais<8&&falta().length;mais++)for(const v of new Set(falta().flatMap(e=>e.onde)))mar(v);ok('todos os que não nascem da briga aparecem na agenda',!falta().length,falta().map(e=>e.id).join(' ')||(mais?'com '+mais+' volta(s) a mais':''))}
// ---------- o que tem sorteio próprio (colosso.js) ----------
{const e=L.find(e=>e.longo);if(e){const v=e.onde[0],r=[],gap=[],n0=nasceu.length;let ult=0,tot=0,cedo=0,fora=0,vezes=0;g.S.catches=30;g.S.boat=3;for(let s=0;s<10;s++){g.S.env=v;g.S.gra=null;g.S.clima={s:s*37+5};nasceu=[];T=0;livre=0;ult=-1e9;const FIM=40*3600;while(T<FIM){T+=.5;if(T>livre)g.CENAS.ativas=[];const h=(7.5+T/330*24)%24;g.CLIMA.agora=T/330*24;g.S.hour=h;cx={env:v,mes:6,hora:h,vento:4,nuvem:.3,chuva:0,instavel:.2,trovoada:0,neblina:0,lua:.9,mar:.6,prof:4000,corrente:.3,ocupado:false,briga:false,cabe:()=>true,folga:1,vezes:1};GR.passo(.5)}
   for(const[t,id]of nasceu)if(id==e.id){vezes++;if(t-ult<21600)cedo++;ult=t;const h=(7.5+t/330*24)%24;if(h>=4&&h<20)fora++}tot+=40}
  ok('o cerco vem pouco: uma vez a cada 4 a 14 horas de mar fundo',vezes&&tot/vezes>4&&tot/vezes<14,(tot/Math.max(1,vezes)).toFixed(1)+' h, '+vezes+' vezes em '+tot+' h');ok('nunca duas vezes em 6 horas, e só de noite',!cedo&&!fora,cedo+' '+fora);
  g.S.bl=1;nasceu=[];g.S.gra=null;for(T=0;T<20000;T+=.5){const h=(7.5+T/330*24)%24;g.CLIMA.agora=T/330*24;g.S.hour=cx.hora=h;GR.passo(.5)}ok('com bichos grandes longe, nunca no jogo comum',!nasceu.some(q=>q[1]==e.id));g.S.bl=0}}
// save estragado
{const c=GR.conserta;ok('save estragado vira agenda nova',[null,5,{l:'x'},{l:3},{l:3,n:null}].every(a=>{const r=c(a);return isFinite(r.l)&&r.n&&typeof r.n=='object'})&&!('fantasma'in c({l:3,u:'',n:{fantasma:2}}).n));
 const v=c({l:3,u:'avo-das-lulas',n:{'avo-das-lulas':2}});ok('nome antigo da lula no save vira o novo',v.n['o-cerco']==2&&!('avo-das-lulas'in v.n)&&v.u=='o-cerco')}
console.log(ruim?ruim+' ERROS':'tudo certo');
