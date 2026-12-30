// Conta pelo código o que aparece no jogo e escreve docs/progresso.md: 300 bichos, 42 gigantes e 48 acontecimentos.
// Uso: node testes/progresso.js [--so-conta]
// Bicho aparece se tem desenho próprio e se algum lugar, hora, tempo e jeito de pegar o entregam. Gigante, se tem corpo em 3D e a visita ou uma cena o chamam em algum mês e hora.
// Acontecimento, se está na lista do diretor, tem cena escrita e há lugar e mês em que ele pode ser sorteado.
const fs=require('fs'),R=__dirname+'/../',le=f=>fs.readFileSync(R+f,'utf8').replace(/^if\(typeof module.*$/m,''),M={exports:{}},J=f=>{const x=JSON.parse(fs.readFileSync(R+'docs/'+f+'.json','utf8'));return Array.isArray(x)?x:Object.values(x).find(Array.isArray)};
new Function('module',['dados.js','moldes.js','especies-arte.js','especies.js','clima.js','bichos.js','eventos.js','cenas.js','coleta.js'].map(le).join('\n').replace(/const clamp=/g,'var clamp=')+'\nmodule.exports={SP,FISH,ENVS,BAITS,ESPECIES,BICHOS,EVENTOS,CENAS,COLETA,ARTE,CURIO,REGIOES}')(M);
const{SP,ENVS,ESPECIES,BICHOS,EVENTOS,CENAS,COLETA,ARTE,CURIO}=M.exports,so=process.argv.includes('--so-conta'),HOJE=process.argv.find(a=>/^\d{4}-/.test(a));
const LUG=ENVS.map(e=>e.n),MES=['','janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],REG=ESPECIES.base[0]&&ESPECIES;
// ---------- Bichos ----------
const onde=new Map(),poe=(id,e,x)=>{if(!onde.has(id))onde.set(id,new Map());const m=onde.get(id);if(!m.has(e))m.set(e,new Set());m.get(e).add(x)};
for(let e=0;e<ENVS.length;e++)for(const noite of[false,true])for(const chuva of[0,1])for(const fundo of[false,true]){for(const[s,w]of ESPECIES.naAgua({env:e,noite,chuva,fundo}))if(w>0)poe(s.id,e,(noite?'noite':'dia')+(chuva?' com chuva':'')+(fundo?' fundo':''));
 for(const m of['armadilha','coleta','observar'])for(const[s,w]of COLETA.quem(m,{env:e,noite,prof:fundo}))if(w>0)poe(s.id,e,(noite?'noite':'dia')+(fundo?' fundo':''))}
const JEITO={pesca:'vara',solta:'vara, solta',armadilha:'covo',coleta:'mão',observar:'visor'},desenho=s=>!!(ARTE[s.id]||ARTE[s.jid]);
const bichos=ESPECIES.base.map(s=>{const o=onde.get(s.id),t=o?[...o.values()].flatMap(v=>[...v]):[],q=[];if(t.length&&t.every(x=>x.includes('noite')))q.push('noite');else if(t.length&&t.every(x=>x.includes('dia')))q.push('dia');if(t.length&&t.every(x=>x.includes('chuva')))q.push('chuva');if(t.length&&t.every(x=>x.includes('fundo')))q.push('anzol profundo');return{s,onde:o?[...o.keys()]:[],q,ok:!!o&&desenho(s)}});
// ---------- Gigantes ----------
const fonte=le('cenas.js')+le('encontros.js'),gigantes=J('gigantes').map(g=>{const v=CENAS.VIS[g.id],oq=[];if(v)for(const e of v.e)for(let m=1;m<=12;m++)for(const h of[12,23])if(CENAS.vive(g.id,{env:e,mes:m,hora:h}))oq.push(e);const cena=fonte.split("'"+g.id+"'").length-1-(v?1:0);return{g,corpo:!!BICHOS.Q[g.id],onde:[...new Set(oq)],cena:cena>0,ok:!!BICHOS.Q[g.id]&&(oq.length>0||cena>0)}});
// ---------- Acontecimentos ----------
const eventos=J('eventos').map(e=>{const l=EVENTOS.POR[e.id],c=CENAS.C[e.id];return{e,onde:l?l.onde:[],ok:!!l&&!!c&&l.onde.length>0}});
const n=l=>l.filter(x=>x.ok).length,falta=(t,l,f)=>{const r=l.filter(x=>!x.ok);if(r.length)console.log('faltam em '+t+': '+r.map(f).join(', '))};
console.log('Bichos: '+n(bichos)+' de 300. Gigantes: '+n(gigantes)+' de 42. Acontecimentos: '+n(eventos)+' de 48.');falta('bichos',bichos,x=>x.s.id);falta('gigantes',gigantes,x=>x.g.id);falta('acontecimentos',eventos,x=>x.e.id);
const certo=n(bichos)==300&&n(gigantes)==42&&n(eventos)==48&&bichos.length==300;if(!certo)process.exitCode=1;
if(!so){const x=o=>o?'[x]':'[ ]',l=[],m={};for(const b of bichos)m[b.s.modo]=(m[b.s.modo]||0)+(b.ok?1:0);
 l.push('# O que aparece no jogo','','Feito por `node testes/progresso.js`, que conta pelo código. Não edite à mão.','','| Lista | No jogo | Total |','|---|---|---|','| Bichos | '+n(bichos)+' | 300 |','| Gigantes | '+n(gigantes)+' | 42 |','| Acontecimentos | '+n(eventos)+' | 48 |','','Dos bichos: '+m.pesca+' de vara, '+m.solta+' de pegar e soltar, '+m.armadilha+' de covo, '+m.coleta+' de catar na maré baixa e '+m.observar+' só de olhar pelo visor.','','Marcado quer dizer: tem desenho (ou corpo em 3D, ou cena) e o jogo o entrega em algum lugar, hora e tempo.','','## 300 bichos','');
 const por=new Map();for(const b of bichos){const r=J.reg||(J.reg=M.exports.REGIOES);const k=r[b.s.reg]?r[b.s.reg].n:'Outros';if(!por.has(k))por.set(k,[]);por.get(k).push(b)}
 for(const[k,v]of por){l.push('### '+k+' ('+n(v)+' de '+v.length+')','');for(const b of v)l.push('- '+x(b.ok)+' '+b.s.n+', *'+b.s.ci+'*: '+JEITO[b.s.modo]+(b.q.length?' ('+b.q.join(', ')+')':'')+'. '+b.onde.map(e=>LUG[e]).join(', ')+'.');l.push('')}
 l.push('## 42 gigantes','');for(const g of gigantes)l.push('- '+x(g.ok)+' '+g.g.nome+', *'+g.g.cientifico+'*: '+(g.onde.map(e=>LUG[e]).join(', ')||'só em acontecimento')+(g.cena?'. Tem cena própria':'')+'.');
 l.push('','## 48 acontecimentos','');for(const e of eventos)l.push('- '+x(e.ok)+' '+e.e.nome+' (`?evento='+e.e.id+'`): '+e.onde.map(i=>LUG[i]).join(', ')+'.');
 fs.writeFileSync(R+'docs/progresso.md',l.join('\n')+'\n');console.log('Escrito em docs/progresso.md')}
