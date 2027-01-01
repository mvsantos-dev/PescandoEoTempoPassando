// Vida marinha: confere as 300 espécies do jogo com docs/especies.json e simula sorteio, tamanho e quem está na água.
//   node testes/especies.js          confere tudo
//   node testes/especies.js --gera   refaz a tabela dentro de especies.js a partir do JSON (o texto entre as marcas TABELA)
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..'),J=JSON.parse(fs.readFileSync(path.join(R,'docs/especies.json'),'utf8'));
const REG=['Baía e mangue do Brasil','Costa do Brasil','Nordeste e recifes','Alto-mar do Atlântico','Caribe','África','Mediterrâneo','Índico','Pacífico tropical e recifes','Japão e Austrália','Atlântico Norte frio','Mar profundo e polar'];
const TIPO={peixe:'p',crustaceo:'c',lula:'l',polvo:'o',concha:'k'},MODO={pesca:'p',solta:'s',armadilha:'a',coleta:'c',observar:'o'};
const EST=['foguete','acrobata','pedra','cabecada','circulo','colado','enrola','serrador','cardume','beliscador','peso_morto','trem','jato'];
const PER={'reports of ciguatera poisoning':'c',traumatogenic:'t',venomous:'v','poisonous to eat':'p',other:'x','potential pest':'g'},ESTM=['comum_cm','max_cm','comum_kg','max_kg'];
// o que o texto do ambiente diz, em letras: m mangue, e estuário, r recife, p pedra, a areia, l lodo, f fundo, s superfície, o mar aberto, c costa, t talude, g gelo, x profundo, v algas, b baixio, d objetos boiando, i rio, h cardume
const PAL=[[/mangue/,'m'],[/estu[aá]r|canal|lagoa/,'e'],[/recif|coral|anêmona/,'r'],[/roch|costão|fendas|toca|poças/,'p'],[/aren|areia|praia|arrebenta/,'a'],[/lodo/,'l'],[/fundo(?! polar)|talude|poças|areia|baixio|aren/,'f'],[/superf/,'s'],[/pel[aá]gic|oce[aâ]n|mar aberto|hospedeiros/,'o'],[/cost(a|eiro)|plataforma|praia/,'c'],[/talude/,'t'],[/polar|gelo|antárt/,'g'],[/meso|bati|abiss|profund/,'x'],[/vegeta/,'v'],[/baixio|bancos/,'b'],[/objetos|detritos|grandes animais|hospedeiros/,'d'],[/(^|[ ,])rios?([ ,]|$)/,'i'],[/cardume/,'h']];
const sinais=t=>{t=t.toLowerCase();let s=PAL.filter(([r])=>r.test(t)).map(v=>v[1]).join('');if(/pel[aá]gico (profundo)/.test(t))s=s.replace('f','');if(/profund/.test(t)&&!/fundo (profundo|abissal|rocho|aren|lod)|^fundo|toca/.test(t))s=s.replace('f','');return s};
const n=v=>v===null||v===undefined?'':String(v).replace(/^0\./,'.');
// isca: primeiro a ficha da espécie; sem ficha, o costume do estilo de briga. Letras: m minhoca, a massa, c camarão, s sardinha, o colher, l lula, u luminosa
const PADRAO={foguete:'sol',acrobata:'soc',pedra:'scl',cabecada:'cm',circulo:'co',colado:'cs',enrola:'sl',serrador:'sl',cardume:'am',beliscador:'cam',peso_morto:'sc',trem:'sl',jato:'osu'};
function iscas(x){if(x.modo=='armadilha')return's';const t=((x.ficha||{}).isca||'').toLowerCase();let s='';
 for(const[r,l]of[[/camar|crust|caranguejo|molusco/,'c'],[/peixe/,'s'],[/lula(?! de)|isca oceânica/,'l'],[/verme/,'m'],[/massa|detrito/,'a'],[/jig|artificial|plug|popper|alongada/,'o']])if(r.test(t))s+=l;
 if(s.length<2)for(const l of PADRAO[x.briga]||'cs')if(!s.includes(l))s+=l;if(x.fundo&&!s.includes('u'))s='u'+s;return s}
function gera(){const A=[...new Set(J.map(x=>x.ambiente))].sort((a,b)=>a<b?-1:1),L=J.map(x=>[x.id,x.nome,x.cientifico,TIPO[x.tipo],[x.regiao,...x.regioes.filter(r=>r!=x.regiao)].map(r=>REG.indexOf(r).toString(16)).join(''),A.indexOf(x.ambiente),
  [x.comum_cm,x.max_cm,x.comum_kg,x.max_kg].map(n).join(),[x.prof_min_m,x.prof_max_m,...(x.prof_usual_m||[null,null])].map(n).join(),MODO[x.modo],x.briga?EST.indexOf(x.briga):'',x.raridade,(x.cota?'q':'')+(x.fundo?'f':''),iscas(x),x.estimado.map(k=>ESTM.indexOf(k)).sort().join(''),x.iucn_2019||'',x.perigo?PER[x.perigo]:''].join('|'));
 const f=path.join(R,'especies.js'),s=fs.readFileSync(f,'utf8'),i=s.indexOf('// <TABELA>'),j=s.indexOf('// </TABELA>');if(i<0||j<0)throw new Error('sem as marcas TABELA');
 fs.writeFileSync(f,s.slice(0,i)+'// <TABELA> feita por testes/especies.js --gera a partir de docs/especies.json. Não edite à mão\nconst AMB='+JSON.stringify(A.map(a=>sinais(a)+'|'+a)).replace(/"/g,"'")+';\nconst TAB=`'+L.join('\n')+'`;\n'+s.slice(j));console.log(L.length+' espécies, '+A.length+' ambientes, '+(L.join('\n').length/1024).toFixed(0)+' KB')}
if(process.argv.includes('--gera')){gera();process.exit()}

// ---------- Conferência ----------
const sorte=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const le=f=>fs.existsSync(path.join(R,f))?fs.readFileSync(path.join(R,f),'utf8'):'',M={exports:{}};
new Function('module','clamp',[le('dados.js'),le('especies-arte.js').replace(/^if\(typeof module.*$/m,''),le('especies.js'),'module.exports={FISH,SP,ENVS,BAITS,REGIOES,ESTILOS,ESPECIES,ARTE:typeof ARTE=="undefined"?null:ARTE,CURIO:typeof CURIO=="undefined"?null:CURIO}'].join('\n'))(M,(x,a,b)=>Math.max(a,Math.min(b,x)));
const{FISH,SP,ENVS,BAITS,REGIOES,ESTILOS,ESPECIES,ARTE}=M.exports,E=ESPECIES,ruim=[],ok=(c,t)=>{console.log((c?'  ok     ':'  FALHOU ')+t);if(!c)ruim.push(t)},pc=x=>(x*100).toFixed(1).replace('.',',')+'%';
module.exports=M.exports;if(require.main!==module)return;
console.log('ESPÉCIES');
{const b=E.base;ok(b.length==300&&J.length==300,'300 espécies no jogo, 300 no arquivo ('+b.length+')');ok(new Set(b.map(s=>s.id)).size==300&&new Set(b.map(s=>s.jid)).size==300,'nenhum id repetido');ok(new Set(FISH.map(s=>s.id)).size==FISH.length,'nem com os extras: '+FISH.length+' no total, '+(FISH.length-300)+' extras');
 let dif=[];for(const x of J){const s=E.porJid[x.id];if(!s){dif.push(x.id+' falta');continue}
  const q=(n,a,c)=>{if(JSON.stringify(a)!=JSON.stringify(c))dif.push(x.id+'.'+n+': '+JSON.stringify(a)+' x '+JSON.stringify(c))};
  q('nome',s.n,x.nome);q('cientifico',s.ci,x.cientifico);q('comum_cm',s.cm[0],x.comum_cm);q('max_cm',s.cm[1],x.max_cm);if(x.comum_kg)q('comum_kg',s.kgs[0],x.comum_kg);q('max_kg',s.kgs[1],x.max_kg);q('prof',s.pr,[x.prof_min_m,x.prof_max_m,...(x.prof_usual_m||[null,null])]);q('modo',s.modo,x.modo);q('briga',s.briga,x.briga);q('raridade',s.r+1,x.raridade);q('cota',!!s.cota,x.cota);q('fundo',!!s.fundo,x.fundo);q('regiao',REG[s.reg],x.regiao);q('regioes',s.regs.map(r=>REG[r]).sort(),[...new Set([x.regiao,...x.regioes])].sort());q('estimado',[...s.est].sort(),[...x.estimado].sort());q('ambiente',s.amb,x.ambiente);q('iucn',s.iucn,x.iucn_2019)}
 ok(!dif.length,'todos os números iguais aos do JSON'+(dif.length?': '+dif.slice(0,6).join('; '):''));
 ok(b.every(s=>s.b.length&&s.b.every(i=>BAITS[i])),'toda espécie tem isca que existe');ok(b.every(s=>s.es.length&&s.es.every(e=>ENVS[e]&&REGIOES[s.regs.find(r=>REGIOES[r].envs.includes(e))])),'toda espécie só nos ambientes das regiões dela');
 const c={};for(const s of b)c[s.modo]=(c[s.modo]||0)+1;console.log('         modos: '+Object.entries(c).map(([k,v])=>k+' '+v).join(', ')+' | cota de 1: '+b.filter(s=>s.cota).length+' | mar profundo: '+b.filter(s=>s.fundo).length);
 console.log('         por região: '+REGIOES.map((r,i)=>r.n+' '+E.da(i).length).join(', '));
 ok(Object.keys(E.VELHO).every(k=>SP[k]&&SP[k].jid==E.VELHO[k]),'as '+Object.keys(E.VELHO).length+' que já existiam mantêm o id antigo');
 const antigas='parati betara pescada corvina bandeira enxada peva miraguaia prejereba camurupim lambari tilapia cascudo carpa traira truta tucunare koi tainha bagre siri robalo baiacu linguado cavalo mero piranha pacu tambaqui disco pintado dourado poraque pirarucu palhaco cirurgiao borboleta budiao moreia polvo leao chita napoleao sardinha cavala agua lulinha mahi atum martelo vela lua lanterna machadinha vibora pelicano tamboril dumbo dragao regaleco celacanto colossal'.split(' ');
 ok(antigas.length==62&&antigas.every(k=>SP[k]&&SP[k].n&&SP[k].kg.every(isFinite)),'os 62 ids de saves antigos continuam existindo');if(ARTE)ok(b.every(s=>ARTE[s.jid]),'toda espécie com desenho próprio')}

console.log('TAMANHO E PESO');
{let sobe=0,comum=0,rec=[],nan=0,R0=sorte(7);const det=[];for(const s of E.base){let a=0;for(let q=0;q<=1.0001;q+=.01){const c=E.cm(s,q),k=E.quilos(s,c);if(!(c>0&&k>0))nan++;if(k<a*.9999){sobe++;det.push(s.id);break}a=k}
  const L=Array.from({length:4000},()=>E.cm(s,E.sorteia(R0))).sort((a,b)=>a-b);if(Math.abs(L[2000]/s.cm[0]-1)<.03)comum++;rec.push(L.filter(c=>c>s.cm[0]+(s.cm[1]-s.cm[0])*.9).length/L.length);if(L[3999]>s.cm[1]*1.0001)nan++;const kc=E.quilos(s,s.cm[0]);if(s.kgs[0]>.001&&Math.abs(kc/s.kgs[0]-1)>.01)nan++}
 ok(!nan,'nada quebrado; no tamanho comum e no máximo o peso é o da tabela');ok(!sobe,'peixe maior nunca pesa menos'+(det.length?': '+det.join(', '):''));ok(comum==300,'metade dos peixes acima e metade abaixo do tamanho comum ('+comum+' de 300)');
 // as 24 antigas não têm tamanho na tabela, e a isca viva, a câmera e o cerco perguntam o tamanho de qualquer uma
 {const r=FISH.filter(s=>[0,.2,.5,.9,1].some((q,i,A)=>!(E.cm(s,q)>0)||i&&E.cm(s,q)<E.cm(s,A[i-1]))),n=FISH.filter(s=>!s.cm).length;ok(!r.length,'todo bicho tem tamanho, também os '+n+' sem medida na tabela'+(r.length?': '+r.map(s=>s.id).join(', '):''))}
 const m=rec.reduce((a,v)=>a+v,0)/rec.length;ok(m<.006,'perto do recorde é troféu raríssimo: '+pc(m)+' dos sorteios passam de 90% do caminho entre o comum e o máximo');
 for(const j of['centropomus-undecimalis','thunnus-thynnus','sardinella-brasiliensis','epinephelus-itajara']){const s=E.porJid[j];console.log('         '+s.n+': '+[.05,.5,.9,.99,1].map(p=>{const q=Math.pow(p,1.47),c=E.cm(s,q);return Math.round(c)+' cm '+E.quilos(s,c).toFixed(c<40?3:1)+' kg'}).join(' | '))}}

console.log('QUEM ESTÁ NA ÁGUA');
{const vazio=[],nunca=[];for(let e=0;e<ENVS.length;e++){const A=ENVS[e],de=o=>E.naAgua({env:e,fundo:true,...o});let min=99;for(const noite of[false,true])for(const p of[.05,.3,.6,.95]){const n=de({noite,y:A.m*p}).length;min=Math.min(min,n)}const t=de({}).length,sem=E.naAgua({env:e}).length;if(min<2)vazio.push(A.n);console.log('         '+(A.n+' ').padEnd(26,'.')+' '+String(t).padStart(2)+' que mordem ('+sem+' sem equipamento de fundo), nunca menos de '+min+' por hora e altura, covo '+de({modos:['armadilha']}).length+', na mão '+de({modos:['coleta']}).length+', observar '+de({modos:['observar']}).length)}
 ok(!vazio.length,'nenhum lugar fica sem peixe em nenhuma hora ou altura'+(vazio.length?': '+vazio.join(', '):''));
 for(const s of E.base){let v=0;for(const e of s.es)for(const lug of[undefined,'mangue','pedra','canal','praia'])for(const y of[undefined,1,3,8,15,40,90,180,400,900,2000])if(E.naAgua({env:e,fundo:true,lugar:lug,y,modos:[s.modo]}).some(w=>w[0]==s&&w[1]>0))v=1;if(!v)nunca.push(s.id)}
 ok(!nunca.length,'toda espécie aparece em algum lugar'+(nunca.length?': falta '+nunca.join(', '):''));
 {const L=SP.lambari,la=e=>E.naAgua({env:e,noite:false}).some(w=>w[0]==L),P=ENVS.map((_,e)=>e).filter(la);ok(L.e==2&&P.join()=='2,3','o lambari mora no lago e no rio, e em mais nenhum lugar ('+P.map(e=>ENVS[e].n).join(', ')+')');ok(E.extra.filter(f=>f.es.length>1).every(f=>f.es[0]==f.e&&f.es.every(e=>ENVS[e])),'extra com mais de um lugar começa pelo principal')}
 const R1=sorte(3),erro=[];for(let i=0;i<60000;i++){const e=i%ENVS.length,A=ENVS[e],y=A.m*R1(),lam=y+R1()*(A.m-y),L=E.naAgua({env:e,lamina:lam,y,fundo:R1()<.5,noite:R1()<.5}),s=E.escolhe(L,R1);if(!s)continue;if(!s.es.includes(e)||s.pr&&s.pr[1]&&y>s.pr[1]*1.06||s.modo=='observar'||s.modo=='armadilha')erro.push(s.id)}ok(!erro.length,'60 mil sorteios sem peixe fora do lugar'+(erro.length?': '+[...new Set(erro)].join(', '):''))}
console.log(ruim.length?ruim.length+' falha(s): '+ruim.join('; '):'tudo certo');process.exitCode=ruim.length?1:0;
