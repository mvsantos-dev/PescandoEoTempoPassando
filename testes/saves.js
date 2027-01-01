// O save (NEW e fix, de jogo.js) sem navegador: node testes/saves.js [--antes pasta]
// Lê o texto de jogo.js e junta aos arquivos que rodam no node. Confere save novo, com tudo comprado, com conjunto leve e estragado: nada de moeda, peça nem peixe perdido.
// --antes: a pasta com o jogo de outra versão. Os mesmos saves passam pelas duas, e os campos que as duas conhecem têm de sair iguais.
const fs=require('fs'),D=__dirname+'/../',i0=process.argv.indexOf('--antes'),ANTES=i0>0?process.argv[i0+1]+'/':null;
let mal=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)mal++},cp=o=>JSON.parse(JSON.stringify(o)),J=JSON.stringify;
// ACHADO e PINGUIM são de tela e ficam de fora: entra só o que fix chama deles. VIDA é o de verdade, porque ele lê o save antes dos outros
function monta(R){const le=f=>fs.readFileSync(R+f,'utf8').replace(/^if\(typeof module.*$/gm,''),tem=f=>fs.existsSync(R+f),g=le('jogo.js'),a=g.indexOf('const KEY='),z=g.indexOf('\n',g.indexOf('return s}',a)),M={exports:{}};
 const F=['dados.js','especies-arte.js','especies.js','perfis.js','clima.js','temporal.js','ritmo.js','lendas.js','encontros.js','bordo.js','balde.js','coleta.js','economia.js','tralha.js','sonda.js','vida.js','fossa.js'].filter(tem).map(le).join('\n');
 new Function('module','clamp','document','addEventListener','G','ACHADO','PINGUIM',F+'\n'+g.slice(a,z)+'\nmodule.exports={NEW,fix,BOATS,RODS,LINES,FB:typeof FB=="undefined"?null:FB,BAITS,GEAR,VARAS:typeof VARAS=="undefined"?null:VARAS,TRALHA:typeof TRALHA=="undefined"?null:TRALHA,SONDA:typeof SONDA=="undefined"?null:SONDA,BALDE:typeof BALDE=="undefined"?null:BALDE,ESPECIES:typeof ESPECIES=="undefined"?null:ESPECIES,FISH,POE:x=>{S=x}}')
  (M,(v,a,b)=>Math.min(b,Math.max(a,v)),undefined,()=>{},{t:0},{limpa:l=>Array.isArray(l)?l:[]},{conserta:p=>p||null});return M.exports}
const A=monta(D),{NEW,fix,BOATS,FB,TRALHA,SONDA,VARAS,BALDE,ESPECIES}=A,novo=o=>({...cp(NEW()),pn:1,pesca:1,...o});
// como era um save de antes desta versão: sem os campos novos
const velho=o=>{const s=novo({});for(const k of['vg','conj','cj','sn','fnd','viva','viv','cos'])delete s[k];s.son={a:0,c:0};return{...s,...o}};
const TUDO={rods:[0,1,2,3,4,5],lines:[0,1,2,3,4,5],boats:BOATS.map((_,i)=>i),rod:5,line:5,boat:4,coins:98765,gear:{sonar:1,aco:1,camera:1,fundo:1,visor:1,covo:1},baits:{massa:5,colher:1,ouro:3},bcap:4};
const peixe=ESPECIES.base.find(s=>s.modo=='pesca'&&s.kgs[0]<.2&&s.kgs[0]>.02),grande=ESPECIES.base.find(s=>s.modo=='pesca'&&s.kgs[0]>5),visto=ESPECIES.base.find(s=>s.modo=='observar');

{const s=o=>fix(velho({...TUDO,...o}));ok('barco que o site de antes não conhece: o save leva o parecido e devolve o de verdade; trocado lá, vale o de lá',s({boat:3,bn:[6,3]}).boat===6&&s({boat:0,bn:[5,0]}).boat===5&&s({boat:1,bn:[6,3]}).boat===1&&!('bn' in s({boat:3,bn:[6,3]}))&&s({boat:3,bn:['x',3]}).boats.includes(s({boat:3,bn:['x',3]}).boat)&&BOATS.every((b,i)=>FB(i).antes===null||FB(FB(i).antes).antes===null))}

// ---------- Save de sempre ----------
{const s=fix(novo({}));ok('save novo passa pelo conserto sem mudar',J(s)==J({...novo({}),...s})&&s.rod==0&&s.boat==0&&s.sn==0&&J(s.rods)=='[0]'&&s.viv.length==0&&s.viva===null);
 const t=fix(cp(s));ok('consertar duas vezes dá o mesmo',J(t)==J(s))}
{const s=fix(velho(TUDO));ok('tudo comprado: nenhuma peça, moeda nem barco a menos',J(s.rods)==J(TUDO.rods)&&J(s.lines)==J(TUDO.lines)&&J(s.boats)==J(TUDO.boats)&&s.coins==98765&&s.rod==5&&s.line==5&&s.boat==4&&s.gear.aco==1&&s.gear.sonar==1&&s.sn==3&&s.baits.ouro==3);
 const c=s.conj[0];ok('o primeiro conjunto é o que estava na mão',c.v==5&&c.l==5&&c.d==2&&J(c.e)==J(s.eq)&&c.z==s.anz&&c.t===undefined,J(c))}
// o que valia na briga de antes: a peça em uso, no teto do conjunto leve (S.cl). Quem dá os números agora é TRALHA.jeito()
const teto=s=>Number.isInteger(s.cl)?s.cl:5,eraV=s=>Math.min(s.rod,teto(s)),eraL=s=>Math.min(s.line,teto(s)),vale=s=>{A.POE(s);const j=TRALHA.jeito();return{v:j.cV,l:j.cL,m:j.m}};
{const e=[];for(let r=0;r<6;r++)for(let l=0;l<6;l++)for(const cl of[undefined,null,0,2,5]){const s0=velho({...TUDO,rod:r,line:l,cl}),s=fix(cp(s0)),a=vale(s);if(s.rod!=5||s.line!=5||a.m!=eraL(s0)||s.conj[0].v!=r||a.v<eraV(s0)||a.l<eraL(s0))e.push([r,l,cl,a])}ok('a vara e o material da linha em uso continuam na mão, e a força é a de antes ou mais (180 casos)',!e.length,J(e.slice(0,4)))}

// ---------- A passagem para conjuntos ----------
// S.rod e S.line passam a ser a maior peça comprada, e o que estava em uso vira o primeiro conjunto. Vale para todo save de antes, e para o da versão do meio (x:1)
{const e=[];let igual=0,n=0;const de=m=>Array.from({length:m+1},(_,i)=>i);
 for(let R=0;R<6;R++)for(let L=0;L<6;L++)for(let r=0;r<=R;r++)for(let l=0;l<=L;l++)for(const cl of[undefined,0,1,3,5]){const s0=velho({...TUDO,rods:de(R),lines:de(L),rod:r,line:l,cl}),a=[eraV(s0),eraL(s0)];
  for(const meio of[0,1]){const q=cp(s0);if(meio)Object.assign(q,{vg:{},conj:[{v:r,l,d:2,e:[1,1,1],z:0,x:1}],cj:0});const t=fix(q),b=vale(t);n++;if(b.v<a[0]||b.l<a[1])e.push(['menor',R,L,r,l,cl,a,b]);if(b.v==a[0]&&b.l==a[1])igual++;if(b.m!=a[1])e.push(['material',R,L,r,l,cl,b.m]);if(t.rod!=R||t.line!=Math.max(L,...t.lines)||t.conj[0].x||!Number.isInteger(t.cl)&&t.cl!==null)e.push(['forma',R,L,r,l,cl,t.rod,t.line]);
   // e abrir de novo não muda mais nada
   if(J(fix(cp(t)))!=J(t))e.push(['volta',R,L,r,l,cl])}}
 ok('na passagem ninguém fica mais fraco nem troca de material, e a segunda vez não muda nada ('+n+' casos)',!e.length,igual+' com a mesma força; '+J(e.slice(0,3)))}
// quem pulou uma linha na loja e usava o conjunto leve naquele degrau
{const s=fix(velho({...TUDO,lines:[0,5],line:5,cl:2})),a=vale(s);ok('conjunto leve num degrau que a pessoa pulou: o material continua o mesmo, e a peça vem junto',a.m==2&&a.l==2&&J(s.lines)=='[0,5,2]'&&s.line==5,J(s.lines))}
{const s=TRALHA.conserta(fix(velho({...TUDO,vg:{fundo:1}})),{conj:[{v:5,l:5,d:0,e:[1,1,1],z:0},{v:'fundo',l:3,d:1,e:[0,2,3],z:1,t:2},{v:'praia',l:9,d:1,e:[7,'x'],z:5},{v:5,l:5,d:0,e:[1,1,3],z:0},null,3]}),[a,b,c,d]=s.conj;
 ok('conjuntos gravados: peça que não se tem vira a primeira, e o chumbo extra só com a vara de fundo',s.conj.length==4&&b.v=='fundo'&&b.l==3&&b.d==0&&b.e[2]==3&&b.t==2&&b.z==1&&c.v==0&&c.l==0&&J(c.e)=='[1,1,1]'&&d.e[2]==1,J(s.conj));
 const q={...s,cj:1},t=TRALHA.conserta(cp(q),cp(q));ok('o conjunto da mão manda em grossura, ação, chumbo, anzol e força máxima',J(t.eq)=='[0,2,3]'&&t.anz==1&&t.cl==2&&t.cj==1)}

// ---------- Save estragado ----------
const LIXO=[undefined,null,0,-1,99,1.5,'x','2','',[],{},[3,3,3],['2','2',1],[99,-1,4],true,NaN,{a:1},'[object Object]'];
{const e=[],semFama=velho({...TUDO,fama:undefined});let n=0;const C=['boats','boat','rods','lines','rod','line','vg','conj','cj','sn','son','fnd','viva','viv','cos','gear','baits','eq','cl','anz','bait','balde','sinais','miss','tank','cota','fama','visto','album','fossa'];
 for(const k of C)for(const v of LIXO)for(const base of[velho({}),velho(TUDO),novo({}),fix(novo(TUDO)),semFama]){n++;let s;try{s=fix(cp({...base,[k]:v===undefined?null:v}))}catch(x){e.push([k,v,x.message]);continue}
  const int=(l,n)=>Array.isArray(l)&&l.includes(0)&&new Set(l).size==l.length&&l.every(i=>Number.isInteger(i)&&i>=0&&i<n);
  if(!s||!int(s.boats,BOATS.length)||!s.boats.includes(s.boat)||!int(s.rods,6)||!s.rods.includes(s.rod)||!int(s.lines,6)||!s.lines.includes(s.line)||s.coins!=base.coins||!(s.sn>=0&&s.sn<=6&&s.sn%1==0)||!!s.sn!=!!s.gear.sonar||s.eq.some(i=>!(i>=0&&i<3))||!s.conj.length||s.conj.length>5||!s.conj[s.cj]||!Array.isArray(s.viv)||!Number.isInteger(s.son.p))e.push([k,v===undefined?'undefined':v]);
  if(J(fix(cp(s)))!=J(s))e.push(['segunda vez',k,v])}
 ok('save estragado em qualquer destes campos vira um save inteiro ('+n+' casos)',!e.length,J(e.slice(0,5)))}
// a ficha da fossa: save de antes ganha uma vazia, ficha boa fica como está, e o que não se entende some sem levar o resto junto
{const zero={e:0,q:0,m:0,b:{},f:[],a:0,t:0,u:'',c:0,g:0,h:0,l:0},foto={m:10927,a:-2.98,d:3.1,s:938469,h:11.69},boa={e:3,q:2,m:10927,b:{camada:1,cachalote:1,caracol:1},f:[foto,{...foto,s:2}],a:1,t:44.5,u:'cachalote',c:2,g:1,h:0,l:1},so=o=>{const s=fix(cp({...velho(TUDO),fossa:o}));return s.coins==98765&&s.boat==4?s.fossa:'perdeu o resto'};
 const a=velho(TUDO);delete a.fossa;ok('fossa: save de antes ganha a ficha vazia',J(fix(cp(a)).fossa)==J(zero)&&J(fix(novo({})).fossa)==J(zero));
 ok('fossa: ficha boa não muda, nem abrindo duas vezes',J(so(boa))==J(boa)&&J(so(so(boa)))==J(boa),J(so(boa)));
 {const{g,h,l,...v}=boa;ok('fossa: save da versão antes, com o Grilo salvo, conta um resgate; e as horas que faltavam passar ficam',J(so(v))==J({...boa,l:0})&&so({...v,e:2}).g==0&&so({...boa,h:4.2}).h==4.2&&so({...boa,h:99}).h==0)}
 const r=so({e:9,q:-3,m:99999,b:{camada:1,lula:1,__proto__:1,cachalote:0},f:[foto,null,{m:1},{...foto,a:'x'},5],a:'2',t:null,u:'monstro',c:7,l:3,z:1});ok('fossa: o que não se entende some, e o resto fica',J(r)==J({...zero,b:{camada:1},f:[foto]}),J(r));
 ok('fossa: no máximo 12 fotos, as últimas',(f=>f.length==12&&f[11].s==29)(so({...boa,f:Array.from({length:30},(_,i)=>({...foto,s:i}))}).f))}
{const s=(o)=>fix(velho({...TUDO,...o}));ok('barcos: texto vira número, repetido sai, vazio ganha o bote, e barco que não existe vira o que vai mais longe',J(s({boats:['2',0,'x'],boat:'2'}).boats)=='[2,0]'&&s({boats:['2'],boat:'2'}).boat===2&&J(s({boats:[3,3,0,3],boat:3}).boats)=='[3,0]'&&J(s({boats:[],boat:0}).boats)=='[0]'&&s({boats:[0,1,3],boat:99}).boat==3&&J(s({boats:[0,99],boat:1}).boats)=='[0,1]'&&s({boats:undefined,boat:4}).boats.includes(4))}
{const s=fix(velho({gear:{sonar:1}})),t=fix(velho({gear:{}})),u=fix(novo({gear:{sonar:1},sn:5})),v=fix(novo({gear:{},sn:4})),w=fix(novo({gear:{sonar:1},sn:0}));ok('sonar de antes é o nível 3, e os dois campos andam juntos',s.sn==3&&t.sn==0&&!t.gear.sonar&&u.sn==5&&v.gear.sonar==1&&w.sn==3)}
{const f={};const L='a'.repeat(64);for(let i=0;i<150;i++)f['5/'+i+'/-3']=L;f['5/9/9']='curto';f['5/8/8']=7;f['77']=f['9/9']=f['5/a/b']=f['5/1e9/3']=f['5/99999/3']=L;f['5/7/7']='k'.repeat(64);const s=fix(novo({fnd:f})),k=Object.keys(s.fnd);ok('carta do fundo: 120 pedaços, e sai o mais velho',k.length==120&&k[0]=='5/30/-3'&&k[119]=='5/149/-3',k.length+' '+k[0])}
{const s=fix(novo({sinais:{cheio:3,susto:2,lento:-1,bulha:'x',mar:0,iscou:null,pesado:9}}));ok('sinais da loja: número de zero para cima ou nada',J(s.sinais)==J({cheio:3,susto:2,mar:0,pesado:9}),J(s.sinais))}

// ---------- Isca viva ----------
{const v=(id,kg)=>({id,q:.3,kg,v:.8,p:12}),p=v(peixe.id,.1),s=fix(novo({...TUDO,bait:'viva',viva:p,gear:{...TUDO.gear,viveiro:1},viv:[p,p,v(grande.id,9),v('nada',.1),v(peixe.id,.4),null,v(visto.id,.1)]}));
 ok('isca viva: fica o peixe pequeno de pescar, sai o resto',J(s.viva)==J(p)&&s.bait=='viva'&&s.viv.length==2,J(s.viv));
 ok('sem isca viva no anzol, a isca volta a ser a minhoca',fix(novo({bait:'viva'})).bait=='minhoca'&&fix(novo({bait:'viva',viva:v(grande.id,9)})).bait=='minhoca');
 const t=fix(novo({...TUDO,boat:1,gear:{viveiro:1},viv:Array(9).fill(p)})),u=fix(novo({...TUDO,boat:1,gear:{},viv:[p,p]}));ok('o que não cabe no viveiro vai para o balde, e nenhum se perde',t.viv.length==FB(1).viveiro&&t.balde.length==9-FB(1).viveiro&&u.viv.length==0&&u.balde.length==2&&t.balde.every(f=>f.kg==.1&&f.p==12&&f.g===0&&f.h===0));
 const w=fix(novo({...TUDO,boat:1,gear:{viveiro:1}}));A.POE(w);let n=0;while(BALDE.poeVivo(w,p))n++;ok('viveiro: enche até o limite do barco e devolve',n==FB(1).viveiro&&BALDE.viveiro(w)==n&&BALDE.tiraVivo(w,0).id==peixe.id&&w.viv.length==n-1&&!BALDE.poeVivo(w,v(grande.id,9))&&BALDE.viveiro({boat:0,gear:{viveiro:1}})==0&&BALDE.viveiro({boat:3,gear:{}})==0)}
{const v=(kg,x)=>({id:peixe.id,q:.3,kg,p:12,...x}),t=o=>{const s=fix(novo({...TUDO,boat:1,bcap:0,gear:{viveiro:1},...o}));A.POE(s);return s},cota=ESPECIES.base.find(s=>s.modo=='pesca'&&s.cota);
 ok('isca viva: até 350 g e 28 cm, sem cota e nunca o dourado',BALDE.iscavel(v(.1))&&!BALDE.iscavel(v(.36))&&!BALDE.iscavel(v(.1,{c:29}))&&!BALDE.iscavel(v(.1,{sh:true}))&&(!cota||!BALDE.iscavel({...v(.1),id:cota.id})));
 let s=t();const a=BALDE.iscar(s,v(.1)),b=BALDE.iscar(s,v(.2)),c=s.viv.length==1&&s.viv[0].kg==.1&&s.viva.kg==.2&&s.bait=='viva';BALDE.outra(s);const d=s.viva.kg==.1&&!s.viv.length;BALDE.outra(s);ok('pôr outra no anzol devolve a primeira ao viveiro; gastou, vem a próxima; sem nenhuma, minhoca',a===null&&b===null&&c&&d&&s.viva===null&&s.bait=='minhoca');
 s=t({gear:{}});BALDE.iscar(s,v(.1));const e=BALDE.iscar(s,v(.2));ok('sem viveiro, a que estava no anzol volta para quem chamou soltar',e&&e.kg==.1&&s.viva.kg==.2);
 s=t({viv:[v(.1),v(.1),v(.1),v(.1),v(.1),v(.1)],viva:v(.2),bait:'viva'});const o=BALDE.esvazia(s,50),n=BALDE.TIPOS[0].un;ok('viagem: o que cabe vai para o balde, já sem vida, e o resto é solto',!s.viva&&!s.viv.length&&s.bait=='minhoca'&&o.balde.length==n&&o.solto.length==7-n&&s.balde.length==n&&!s.balde.some(f=>BALDE.vivo(s,f,50)),o.balde.length+' e '+o.solto.length);
 s=t({viv:[v(.1,{v:.2})]});for(let i=0;i<500;i++)BALDE.descansa(s,1);ok('no viveiro ela descansa',s.viv[0].v==1);ok('onde vai o anzol: nariz ou costas',fix(novo({cos:1})).cos==1&&fix(novo({cos:'x'})).cos==0&&fix(velho({})).cos==0)}

// ---------- A versão de antes ----------
if(ANTES){const B=monta(ANTES),e=new Set,NOVOS=new Set(['vg','conj','cj','sn','fnd','viva','viv','cos']);let n=0;
 const casos=[velho({}),velho(TUDO)];for(let r=0;r<6;r++)for(let l=0;l<6;l++)for(const cl of[undefined,0,3])for(let b=0;b<5;b++)casos.push(velho({...TUDO,rod:r,line:l,cl,boat:b,eq:[r%3,l%3,b%3],anz:r%2,son:{a:b%2,c:1},coins:r*1000+l,balde:[{id:peixe.id,q:.4,kg:.1,p:9,h:3,g:.2,u:5}],bait:l%2?'colher':'minhoca',sinais:{cheio:4}}));
 for(const c of casos){const a=fix(cp(c)),b=B.fix(cp(c));n++;for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(NOVOS.has(k))continue;let x=cp(a[k]===undefined?null:a[k]);let y=cp(b[k]===undefined?null:b[k]);if(k=='son'&&y.p===undefined)delete x.p;if(k=='boats')[x,y]=[x,y].map(l=>l.filter(b=>b<B.BOATS.length));   // barco que a versão de antes não tinha
 if(k=='tt'||k=='saida')continue;
  // de propósito: S.rod e S.line agora são a maior peça, e S.cl é a cópia do conjunto da mão
  if(k=='rod'||k=='line'||k=='cl')continue;if(J(x)!=J(y))e.add(k+': '+J(y).slice(0,60)+' virou '+J(x).slice(0,60))}}
 ok('save inteiro de antes sai igual nos campos que já existiam ('+n+' saves)',!e.size,[...e].slice(0,6).join(' | '))}
console.log(mal?mal+' com erro':'tudo certo');process.exit(mal?1:0);
