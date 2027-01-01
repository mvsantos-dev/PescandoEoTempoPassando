// Varas, linhas, líder, conjuntos e a loja (tralha.js, dados.js, bordo.js), sem navegador.
// node testes/loja.js            (cerca de 15 s)
// node testes/loja.js --mostra   imprime também a tabela de arremessos e a de esperas de cada peixe
const fs=require('fs'),D=__dirname+'/../',le=f=>fs.readFileSync(D+f,'utf8').replace(/^if\(typeof module.*$/gm,''),MOSTRA=process.argv.includes('--mostra'),J=JSON.stringify,cp=o=>JSON.parse(J(o));
let mal=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)mal++},f1=x=>x.toFixed(1).replace('.',','),perto=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a)),pc=x=>Math.round(x*100)+'%';
// o save vem do texto de jogo.js, como em testes/saves.js
const A=(()=>{const g=le('jogo.js'),a=g.indexOf('const KEY='),z=g.indexOf('\n',g.indexOf('return s}',a)),M={exports:{}},F=['dados.js','especies-arte.js','especies.js','perfis.js','clima.js','temporal.js','ritmo.js','lendas.js','encontros.js','bordo.js','balde.js','coleta.js','economia.js','tralha.js','sonda.js','vida.js'].map(le).join('\n');
 new Function('module','clamp','document','addEventListener','G','ACHADO','PINGUIM','NAV','RITMO_','SND','hud','dock','save','fpOn',F+'\n'+g.slice(a,z)+'\nmodule.exports={NEW,fix,BOATS,FB,RODS,LINES,VARAS,MATERIA,BITOLAS,ACOES,CHUMBOS,GEAR,BAITS,VENDE,PERFIL,TRALHA,BORDO,ESPECIES,SP,ECON,POE:x=>{S=x},S:()=>S}')
  (M,(v,a,b)=>Math.min(b,Math.max(a,v)),undefined,()=>{},{t:0,st:'idle'},{limpa:l=>Array.isArray(l)?l:[]},{conserta:p=>p||null},{remo:false},0,{grab(){}},()=>{},()=>{},()=>{},()=>false);return M.exports})();
const{NEW,fix,BOATS,FB,RODS,LINES,VARAS,MATERIA,BITOLAS,ACOES,CHUMBOS,GEAR,BAITS,VENDE,PERFIL,TRALHA,BORDO,ESPECIES,SP,ECON,POE}=A,novo=o=>({...cp(NEW()),pn:1,pesca:1,...o}),de=m=>Array.from({length:m+1},(_,i)=>i);
const TODAS={rods:de(5),lines:de(5),rod:5,line:5,vg:Object.fromEntries(Object.keys(VARAS).map(k=>[k,1])),gear:{aco:1,lider:1},boats:BOATS.map((_,i)=>i),boat:4},usa=o=>{const s=fix(novo({...cp(TODAS),...o}));POE(s);return s},conj=o=>({v:1,l:1,d:0,n:1,e:[1,1,1],z:0,...o});

// ---------- 1. Os números de cada peça ----------
// +1: mais é melhor. -1: menos é melhor. viva e mexe só valem para isca viva e jig; f é até que força a peça serve
const V={lance:1,arr:-1,cai:-1,crava:1,rasga:-1,puxa:1,gasta:-1,sente:1,quieta:1,mexe:1,viva:1,est:-1,f:1};
usa();const num=(v,e=1)=>{const o={...TRALHA.de(conj({v,l:1,e:[1,1,e]}))};o.f=(typeof v=='string'?VARAS[v]:RODS[v]).f;return o},compara=(a,b)=>{let g=0,p=0;for(const k in V){const d=(a[k]-b[k])*V[k];if(d>1e-9)g++;if(d<-1e-9)p++}return{g,p}};
{const e=[],N=num(0);N.viva=.85;for(const i of[1,2,3,4,5])for(const c of[0,1,2]){const r=num(i,c);for(const k in V)if(k!='f'&&(r[k]-{...N,lance:1}[k])*V[k]<-1e-9)e.push([i,k,r[k]])}
 // viva não existia: a isca viva é desta versão. O resto, na vara de antes, era sempre 1
 ok('vara do caminho da força nunca pior que antes em nenhum número',!e.length,J(e.slice(0,4)));
 const l=[];for(const i of de(5))for(const c of[0,1,2]){const o=TRALHA.de(conj({v:0,l:i,e:[1,1,c]}));if(o.lance<1||o.gasta>1||o.afunda<1||o.no<1||o.est>1)l.push([i,c,o.lance,o.gasta,o.afunda,o.no])}ok('linha do caminho da força nunca pior que antes em nenhum número',!l.length&&J(MATERIA)=='[{"el":0.1,"vis":1,"abr":0.85},{"el":0.22,"vis":0.8,"abr":1},{"el":0.035,"vis":1.25,"abr":0.7},{"el":0.15,"vis":0.45,"abr":1.35},{"el":0.012,"vis":1.5,"abr":2.4},{"el":0.05,"vis":0.6,"abr":1.6}]',J(l.slice(0,3)))}
// a linha fina diminui o arrasto do casco da linha na água (fina): é ganho de quem quer fundo. Aqui só se cobra que ninguém ganhe em tudo
{const e=[];for(const k in VARAS){let g=0,p=0;for(const c of[0,1,2]){const r=compara(num(k,c),num(1,c));g=Math.max(g,r.g);p=Math.max(p,r.p)}if(!g||!p)e.push(k)}ok('vara nova ganha da de fibra em ao menos um número e perde em ao menos um',!e.length,e.join());
 const t=[...de(5),...Object.keys(VARAS)],d=[],f=v=>(typeof v=='string'?VARAS[v]:RODS[v]).f;for(const a of t)for(const b of t)if(a!==b&&f(a)==f(b)&&[0,1,2].every(c=>{const r=compara(num(a,c),num(b,c));return!r.p}))d.push(a+' ganha ou empata em tudo com '+b);ok('nenhuma vara é igual ou melhor que outra da mesma força em tudo',!d.length,d.join('; '))}
{const q=i=>({...MATERIA[i],...{el:MATERIA[i].el}}),e=[];for(const a of[1,2,3,4,5])for(const b of[1,2,3,4,5])if(a!=b&&LINES[a].f>=LINES[b].f){const A_=TRALHA.de(conj({l:a})),B_=TRALHA.de(conj({l:b})),n=(j,m)=>[j.lance,-j.fina,j.afunda,-MATERIA[m].vis,MATERIA[m].abr,MATERIA[m].el,-MATERIA[m].el];if(n(A_,a).every((v,i)=>v>=n(B_,b)[i]-1e-9))e.push(a+'>'+b)}ok('nenhuma linha é melhor que outra em tudo (esticar conta dos dois lados: perdoa, e tira força da fisgada de longe)',!e.length,e.join())}

// ---------- 2. Arremesso ----------
{const P=le('pesca.js'),Q=le('primeira.js'),tx=P.match(/tiro\(\)\{const g=eq\(\)\.c\.g,j=TRALHA\.jeito\(\);return on\(\)\?(\{.*?\}):null\}/),m=new Function('g','j','return '+tx[1]);
 // o voo de primeira.js, com o texto de lá. O vento fica em zero
 const voo=Q.match(/const tiro=\(T,az,pw\)=>[\s\S]*?\n const voa=[^\n]*\n/)[0],F=new Function('PESCA','WIND','V','let arr=.021;'+voo+';return{tiro,voa}'),cai=(j,g)=>{const q=F({tiro:()=>m(g,j)},{x:0,z:0},{len:v=>Math.hypot(...v)}),b=q.tiro([0,2.6,0],0,1);let n=0;while(b.p[1]>0&&n++<9999)q.voa(b,1/120);return b.p[2]};
 const L=[['bambu e náilon',0,1],['fibra e náilon',1,1],['grafite e náilon',2,1],['alto módulo e náilon',3,1],['praia e náilon','praia',1],['praia e multi','praia',2],['leve e náilon','leve',1],['jig e náilon','jig',1],['fundo e náilon','fundo',1],['corrico e náilon','corrico',1]],e=[];let M=0,mn='';
 for(const v of[...de(5),...Object.keys(VARAS)])for(const l of de(5))for(let c=0;c<(v=='fundo'?4:3);c++){const j=TRALHA.de(conj({v,l,e:[1,1,c]})),x=cai(j,CHUMBOS[c].g),y=TRALHA.alcance(j,CHUMBOS[c].g);if(Math.abs(x-y)>.05)e.push([v,l,c,x,y]);if(x>M){M=x;mn=[v,l,c].join()}}
 ok('o alcance mostrado na loja é o do jogo em todas as combinações',!e.length,J(e.slice(0,2)));
 if(MOSTRA)for(const[n,v,l]of L)console.log('      '+n.padEnd(22)+(v=='fundo'?[0,1,2,3]:[0,1,2]).map(c=>f1(TRALHA.alcance(TRALHA.de(conj({v,l,e:[1,1,c]})),CHUMBOS[c].g)).padStart(6)).join('')+' m');
 const a=(v,c=1,l=1)=>TRALHA.alcance(TRALHA.de(conj({v,l,e:[1,1,c]})),CHUMBOS[c].g),r=a('praia')/a(1)-1;ok('vara de praia de 35% a 45% mais longe que a de fibra',r>=.35&&r<=.45,f1(a('praia'))+' contra '+f1(a(1))+' m, '+pc(r)+' a mais');
 ok('nada passa de 36 m sem vento',M<=36,f1(M)+' m ('+mn+')');ok('o texto da loja diz os metros certos',VARAS.praia.ga.includes(Math.round(a('praia'))+' m')&&VARAS.praia.ga.includes(Math.round(a(1))+' m'));
 // sem jeito nenhum: as contas de antes nas 27 combinações de grossura, ação e chumbo, para as seis linhas
 const c=P.match(/linha:(\{\.\.\.L,N:.*?\}),\n\s*vara:(\{\.\.\.A,.*?\}),\n/),li=new Function('L','j','o','return '+c[1]),va=new Function('A','j','has','return '+c[2]),t=[];let n=0;
 for(const b of de(2))for(const ac of de(2))for(const k of de(2))for(const i of de(5)){n++;const g=CHUMBOS[k].g,z=m(g,TRALHA.NEUTRO),L0=PERFIL.linha(BITOLAS[b],MATERIA[i],i,b),A0=PERFIL.vara(ACOES[ac],i),l=li(L0,TRALHA.NEUTRO,{}),w=va(A0,TRALHA.NEUTRO,()=>false);
  if(!perto(z.v,Math.sqrt(g/(g+10)/(g+40)/(18/28/58)))||!perto(z.cd,.021*Math.pow(18/g,.8))||['N','abr','mm','el','cl','car'].some(k=>!perto(l[k],L0[k]))||l.aco||['k','cl','rec'].some(k=>!perto(w[k],A0[k]))||TRALHA.NEUTRO.vis(.37)!==.37)t.push([b,ac,k,i])}
 ok('sem jeito nenhum, o arremesso, a linha e a vara são os de antes ('+n+' combinações)',!t.length,J(t.slice(0,3)))}

// ---------- 3. Líder ----------
{const s=usa({conj:[conj({d:1,n:undefined})],cj:0}),j=TRALHA.jeito();ok('líder de fluorcarbono esconde até a linha grossa e aguenta 6% menos',j.vis(.9)==.45&&j.vis(.2)==.2&&perto(j.no,.94)&&!j.aco);
 s.conj[0]={...conj({}),d:2};delete s.conj[0].n;const k=TRALHA.jeito();ok('líder de aço: dente não corta, e nenhum número muda',k.aco&&k.no==1&&k.vis(.9)==.9);
 const a=fix(novo({gear:{}}));POE(a);const x=[TRALHA.jeito().aco];a.gear.aco=1;x.push(TRALHA.jeito().aco);a.gear={lider:1};x.push(TRALHA.jeito().vis(1)==.45);ok('comprado, o líder vai sozinho no conjunto que está sem nenhum',!x[0]&&x[1]&&x[2]);
 const q=usa({conj:[conj({l:4})],cj:0,gear:{}});ok('linha de aço não precisa de líder contra dente',TRALHA.jeito().aco&&!q.gear.aco)}

// ---------- 4. Ninguém fica mais fraco ----------
{const casos={'só bambu':{},'tudo comprado':{rods:de(5),lines:de(5),rod:5,line:5,gear:{aco:1}},'vara fraca em uso':{rods:de(5),lines:de(5),rod:1,line:5},'com conjunto leve':{rods:de(4),lines:de(5),rod:4,line:5,cl:2},'com líder de aço':{rods:de(2),lines:de(1),rod:2,line:1,gear:{aco:1}},'quebrado':{rods:'x',lines:null,rod:99,line:-3,cl:'a'}},e=[];
 for(const n in casos){const s0=novo({coins:777,...cp(casos[n])});for(const k of['vg','conj','cj'])delete s0[k];const R=Array.isArray(s0.rods)?s0.rods:[0],L=Array.isArray(s0.lines)?s0.lines:[0],t=Number.isInteger(s0.cl)?s0.cl:5,a=[Math.min(Number.isInteger(s0.rod)&&s0.rod<6&&s0.rod>=0?s0.rod:0,t),Math.min(Number.isInteger(s0.line)&&s0.line>=0?s0.line:0,t)];
  const s=fix(cp(s0));POE(s);const j=TRALHA.jeito();if(R.some(i=>!s.rods.includes(i))||L.some(i=>!s.lines.includes(i))||s.coins!=777||j.cV<a[0]||j.cL<a[1]||j.m!=a[1]||!!s0.gear.aco&&!j.aco)e.push([n,a,j.cV,j.cL,j.m,s.coins])}
 ok('save antigo de cada feitio abre com as mesmas peças, moedas e material, e com a força de briga de antes ou mais',!e.length,J(e))}
{const s=usa({boat:4,vg:{praia:1,leve:1},conj:[conj({v:0}),conj({v:'praia'}),conj({v:'leve',l:3}),conj({v:3}),conj({v:5,l:5})],cj:4}),antes=s.conj.map(c=>J(c)).sort().join();s.boat=0;const L=TRALHA.abordo(),mao=J(s.conj[s.cj]),n=s.conj.length,f=fix(cp(s));s.boat=4;const M=TRALHA.abordo();
 ok('navio, bote e navio de novo: os cinco conjuntos voltam, e o da mão nunca fica em terra',L.length==FB(0).prontos&&L.includes(s.cj)&&JSON.parse(mao).v==5&&n==5&&f.conj.length==5&&M.length==5&&s.conj.map(c=>J(c)).sort().join()==antes,'no bote cabem '+L.length)}
{const e=[];for(const k of['discreto','longe','fundo'])for(const o of[{},{rods:[0],lines:[0],vg:{},gear:{},rod:0,line:0},{rods:[0,1,2],lines:[0,1],vg:{leve:1},gear:{},rod:2,line:1},{vg:{},gear:{}}]){const s=usa(o),d=TRALHA.arruma(k),c=s.conj[s.cj];if(!d||J(fix(cp(s)).conj[s.cj])!=J(c)||J(s.eq)!=J(c.e))e.push([k,c])}ok('arrumar sozinho só usa o que a pessoa tem',!e.length&&!TRALHA.arruma('x'),J(e.slice(0,2)));
 usa();TRALHA.arruma('longe');const a=A.S().conj[0].v;TRALHA.arruma('discreto');const b=cp(A.S().conj[0]);TRALHA.arruma('fundo');const c=A.S().conj[0];ok('longe é a de praia, discreto é a leve com fluorcarbono fino, fundo é a de fundo com o chumbo extra',a=='praia'&&b.v=='leve'&&b.l==3&&b.e[0]==0&&c.v=='fundo'&&c.e[2]==3)}
{const s=usa({vg:{praia:1}}),a=TRALHA.vara('corrico'),b=TRALHA.suporte();s.vg.corrico=1;const c=TRALHA.vara('corrico');s.cl=0;const d=TRALHA.suporte();ok('suporte do corrico: sem a vara, uma comum; com ela, o jeito dela; e sempre a força inteira',a===null&&b.cV==5&&b.puxa==1&&c.puxa==VARAS.corrico.j.puxa&&c.cV==5&&d.cV==5&&d.cL==5)}

// ---------- 5. Nomes e loja ----------
{const nomes=[...RODS,...LINES,...Object.values(VARAS),...Object.values(GEAR),...Object.values(BAITS),...CHUMBOS].map(x=>x.n),r=nomes.filter(n=>/tridente|abissal|tesouro|amuleto|dourada/i.test(n));ok('nenhum nome de brinquedo na loja ('+nomes.length+' nomes)',!r.length,r.join());
 ok('toda vara e linha diz o que ganha e o que perde',[...RODS,...LINES,...Object.values(VARAS)].every(x=>x.ga&&x.pe&&/\.$/.test(x.ga)&&/\.$/.test(x.pe)));
 ok('só aparece para vender o que já funciona',VENDE(VARAS.leve)&&VENDE(VARAS.praia)&&VENDE(VARAS.fundo)&&VENDE(GEAR.lider)&&VENDE(CHUMBOS[3]));
 const fora=['jogo.js','pesca.js','primeira.js','economia.js','bordo.js','mordida.js','briga.js'].filter(f=>/(RODS|VARAS|LINES)\[[^\]]*\]\.(j|f)\b|VARAS\.\w+\.(j|f)\b/.test(le(f).replace(/LINES\[[^\]]*\]\.(d|c|n|txt|cost)\b/g,'')));ok('número de vara e linha só se lê por TRALHA',fora.every(f=>f=='economia.js'),fora.join())}

// ---------- 6. Suportes ----------
// a vara de pé no suporte não pode atravessar convés, teto, mastro, coisa nem passagem do barco. Usa a malha de verdade de oceano.js
{const o=le('oceano.js'),pega=(a,b)=>{const i=o.indexOf(a),f=o.indexOf(b,i);return o.slice(i,f)},B3=new Function(pega('const B3=[','];')+'];return B3')();const e=[],P=BORDO.PORTA;
 for(let b=0;b<BOATS.length;b++){if(!P[b]||P[b].length<FB(b).prontos-1){e.push('barco '+b+': '+(P[b]||[]).length+' suportes para '+FB(b).prontos+' conjuntos');continue}}ok('há suporte para todo conjunto que cabe no barco, menos o da mão',!e.length,e.join('; '));
 const d=[],seg=(p,q,r)=>{const u=q.map((v,i)=>v-p[i]),w=r.map((v,i)=>v-p[i]),l=u[0]**2+u[1]**2+u[2]**2,t=Math.max(0,Math.min(1,(u[0]*w[0]+u[1]*w[1]+u[2]*w[2])/l));return Math.hypot(...w.map((v,i)=>v-u[i]*t))};
 for(const b of de(Math.min(BOATS.length,P.length)-1)){const S_=P[b].slice(0,Math.max(0,FB(b).prontos-1)).map(o=>{const l=Math.hypot(...o.d),x=u=>o.p.map((v,i)=>v+o.d[i]/l*u);return[x(-.2),x(2.05)]}),L=BORDO.LUG[b],pts=[...['p','v','c'].flatMap(k=>L[k].map((p,i)=>[k+i,p])),['rádio',BORDO.RADIO&&BORDO.RADIO[b]]].filter(x=>x[1]);
  S_.forEach(([p,q],i)=>{for(const[n,r]of pts){const u=Array.isArray(r)?r:[r.x,r.y,r.z],m=seg(p,q,u);if(m<.14)d.push('barco '+b+' suporte '+i+' encosta em '+n+' ('+m.toFixed(2)+')')}S_.forEach(([a,c],k)=>{if(k>i){let m=9;for(let t=0;t<=20;t++)m=Math.min(m,seg(a,c,p.map((v,j)=>v+(q[j]-v)*t/20)));if(m<.12)d.push('barco '+b+' suportes '+i+' e '+k+' se cruzam ('+m.toFixed(2)+')')}})})}
 ok('a vara no suporte não encosta nas coisas da pessoa nem em outra vara',!d.length,d.slice(0,6).join('; '))}

// ---------- 7. Peixe arisco ----------
// a mesma água com dois conjuntos. Conta com a isca já na altura do peixe, como em testes/mordida.js. desce: conta também a descida, que é mais lenta com o chumbo leve
{global.PERFIL=PERFIL;const MORDIDA=require('../mordida.js'),H=1/120,sorte=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],N=300,jid=x=>ESPECIES.base.find(s=>s.jid==x||s.id==x);
 const espera=(sp,tam,c,desce)=>{const s=usa({conj:[c],cj:0}),j={...TRALHA.jeito()},b=BITOLAS[c.e[0]],g=CHUMBOS[c.e[2]].g,vis=j.vis(Math.min(1,b.vis*MATERIA[c.l].vis)),e=MORDIDA.ESP[sp.id]||PERFIL.morde(sp.id),mov=Object.entries(e.mov).filter(x=>x[0]!='rapido').sort((a,b)=>b[1]-a[1])[0][0],T=[],fundo=6;
  for(let k=0;k<N;k++){const R=sorte(k*7919+13),M=MORDIDA(R),alvo=e.fundo||!e.fx?fundo:fundo*Math.min(.9,Math.max(.12,(e.fx[0]+e.fx[1])/2)),q={prof:.1,fundo,vy:0,vh:.02,barulho:0,quieta:j.quieta,isca:sp.b[0],vis,mare:.5,luz:.6,lugar:{mangue:.2,pedra:.3,canal:.3},onda:.1,ondaT:3,apetite:1};M.povoa([0,1,2,3].map(()=>({sp:sp.id,kg:ESPECIES.peso(sp,tam[0]+(tam[1]-tam[0])*R())})));M.caiu({forca:Math.min(1,(.12+g*.016+.15)*j.cai),prof:.1});let t=0,c0=0,p=2,vs=[.45,.8,1.2,2.5][c.e[2]]*j.afunda,chegou=desce?0:1;if(chegou)q.prof=alvo;
   for(;t<140;t+=H){if(!chegou){q.vy=-vs;q.prof+=vs*H;if(q.prof>=alvo){q.prof=alvo;chegou=1}}else{q.vy=0;q.vh=.02;if(mov=='arrasto')q.vh=.2;else if(mov=='lento')q.vh=.35;else if(mov=='toques'){c0+=H;if(c0<.32){q.vy=.55;q.vh=.1}else if(q.prof<alvo)q.vy=-.3;else if(c0>p){c0=0;p=1.5+R()*1.4}q.prof=Math.min(alvo,q.prof-q.vy*H)}}const r=M.passo(H,q);if((r.st=='leva'||r.st=='belisca')&&!r.falso)break}T.push(t)}return med(T)};
 const fino={...conj({v:'leve',l:3,e:[0,1,0]})},comum={...conj({v:1,l:1})},mede=(l,tam)=>l.map(x=>{const s=jid(x);if(!s)return null;const a=espera(s,tam,comum),b=espera(s,tam,fino);if(MOSTRA){const c=espera(s,tam,comum,1),d=espera(s,tam,fino,1);console.log('      '+s.n.padEnd(24)+f1(a)+' s com náilon médio, '+f1(b)+' s com a leve e fluorcarbono fino: '+pc(b/a)+'. Com a descida de 6 m: '+f1(c)+' e '+f1(d)+' s, '+pc(d/c))}return{n:s.n,a,b,r:b/a}}).filter(x=>x);
 const ar=mede(Object.keys(PERFIL.FICHA).filter(k=>(PERFIL.FICHA[k].m||{}).medo>1.5),[.86,1]),mi=mede(['corvina','sardinha','mugil-curema','genidens-genidens','diplodus-vulgaris','menticirrhus-americanus','scomber-scombrus'],[.02,.2]),m=l=>l.reduce((a,x)=>a+x.r,0)/l.length;
 ok('peixe grande arisco ('+ar.length+' espécies): com a vara leve e o fluorcarbono fino espera até 75%',ar.length>=8&&m(ar)<=.75,'média '+pc(m(ar))+', de '+pc(Math.min(...ar.map(x=>x.r)))+' a '+pc(Math.max(...ar.map(x=>x.r))));
 ok('peixe miúdo e comum ('+mi.length+' espécies): muda até 15%',mi.length>=5&&Math.abs(m(mi)-1)<=.15,'média '+pc(m(mi))+', de '+pc(Math.min(...mi.map(x=>x.r)))+' a '+pc(Math.max(...mi.map(x=>x.r))))}
console.log(mal?mal+' com erro':'tudo certo');process.exit(mal?1:0);
