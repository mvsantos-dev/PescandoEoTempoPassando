// Peixes lendários e reencontros, sem navegador: node testes/lendas.js [saídas, padrão 10000]
// Confere que um indivíduo nunca está em dois lugares, que marca, peso e manchas não mudam ao recarregar, os cinco estados do diário, o que se aprende ao falhar,
// a desconfiança de quem já escapou e mede presença, encontro, ataque, fisgada e captura por saída. As chances são ajuste do jogo, não biologia.
const fs=require('fs'),{luta,EST,mk,SP,PERFIL,PEIXE}=require('./briga.js');global.PERFIL=PERFIL;const LENDAS=require('../lendas.js'),MORDIDA=require('../mordida.js'),CEN=(global.ENVS=new Function(fs.readFileSync(__dirname+'/../dados.js','utf8')+';return ENVS')(),require('../cenarios.js'));
const N=+process.argv[2]||10000,{POR,L}=LENDAS,pc=v=>(v*100).toFixed(1).replace('.',',')+'%';let ruim=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x===''?'':'  '+x));if(!v)ruim++};
const S=()=>({lenda:{}}),clona=o=>JSON.parse(JSON.stringify(o)),reg=(k,g,o={})=>({k,l:'Porto',h:g%24,d:1.7e12+g*13750,g,i:0,...o});

// ---------- 1. O mesmo peixe ----------
{let dois=0,muda=0,longe=0,n=0;for(let s=1;s<=60;s++){LENDAS.semente(s*7919);for(const l of L){if(l.ver)continue;let a=null,b0=null;for(let h=0;h<2400;h+=1.5){const o=LENDAS.onde(l.id,h,Math.sin(h/2));if(!o){a=null;continue}n++;const q=LENDAS.onde(l.id,h,-Math.sin(h/2));if(!q||q.i!=o.i||q.e!=o.e)dois++;
   // só muda de canto quando o bloco vira, e sempre para o canto vizinho
   if(a&&o.b===b0&&(o.i!=a.i||o.e!=a.e)&&!l.rota)muda++;if(a&&l.casa&&o.b===b0+1&&Math.abs(o.i-a.i)>1)longe++;a=o;b0=o.b}}}
 ok('um lugar de cada vez: a resposta só depende da hora do mundo',!dois,n+' perguntas');ok('só muda de canto na hora de mudar, e para um canto ligado',!muda&&!longe);
 let par=0;for(let m=0;m<12;m++){const h=m*120+5,v=POR.manchas.rotas.map(r=>r[LENDAS.MES(h)]);if(new Set(v).size<3||v.some(e=>e===undefined))par++}ok('os três tubarões-baleia têm lugar em todo mês e nunca dividem o mesmo',!par);
 LENDAS.semente(41);const f=()=>JSON.stringify(L.map(l=>[l.ver?0:LENDAS.marca(l.id),l.ver?0:LENDAS.peso(l.id),LENDAS.manchas(77,0)])),a=f();LENDAS.semente(9);LENDAS.peso('curva');LENDAS.semente(41);ok('marca, peso e manchas iguais ao recarregar',a==f());
 const M=[LENDAS.manchas(77,0),LENDAS.manchas(77,1),LENDAS.manchas(78,0)].map(m=>JSON.stringify(m));ok('cada lado e cada animal têm o seu desenho',new Set(M).size==3,LENDAS.manchas(77,0).length+' manchas');
 let pior=0;for(let s=1;s<400;s++){LENDAS.semente(s);for(const l of L)if(!l.ver){const x=l.id=='curva'?PEIXE.robalo.portes[3]:SP[l.sp].kgs[1];for(const n of[0,3,30])pior=Math.max(pior,LENDAS.peso(l.id,n)/x)}}ok('nunca maior do que a espécie chega',pior<=1,'o maior tem '+pc(pior)+' do limite');
 const w=PERFIL.CLASSE.length;ok('sem força, vida nem preço a mais: a ficha é a da espécie',L.every(l=>!('forca'in l)&&!('preco'in l))&&w>0);
 const P=POR.praia.casa.map(c=>CEN.fundo(c[0],c[1],'pacifico'));ok('os cantos da praia ficam no raso de verdade do cenário',P.every(f=>f>2.5&&f<7),P.map(f=>f.toFixed(1)+' m').join(', '))}

// ---------- 2. O diário ----------
{LENDAS.semente(5);const E=(s,h)=>LENDAS.ESTADO[LENDAS.estado(s,'curva',h)],s=S(),v=[E(s,0)];LENDAS.anota(s,'curva',reg('viu',10));v.push(E(s,11));LENDAS.anota(s,'curva',reg('viu',60));v.push(E(s,61));LENDAS.de(s,'curva').n=1;LENDAS.anota(s,'curva',reg('fugiu',90,{p:1,r:1.6,m:1}));v.push(E(s,91));v.push(E(s,700));LENDAS.anota(s,'curva',reg('pegou',710,{kg:12}));v.push(E(s,711));v.push(E(s,9999));
 ok('os cinco estados, na ordem',v.join('|')=='Relato|Avistamento|Candidato a reencontro|Candidato a reencontro|Ausência prolongada|Reencontro confirmado|Reencontro confirmado',v.join(', '));
 const t=S();LENDAS.anota(t,'curva',reg('fugiu',90,{r:1.6,m:1,i:0}));const p=LENDAS.pista(t,'curva');ok('falhar deixa lugar, maré, hora e rumo',/parede da bacia/.test(p)&&/na enchente/.test(p)&&/18h/.test(p)&&/leste/.test(p),p);
 const q=clona(t);LENDAS.de(q,'curva').q=1;LENDAS.conserta(q);ok('deixar de lado não apaga nada',JSON.stringify(q.lenda.curva.v)==JSON.stringify(t.lenda.curva.v)&&LENDAS.pista(q,'curva')==p);
 const u=S();for(let i=0;i<200;i++)LENDAS.anota(u,'curva',reg(i==0?'fugiu':'viu',i*20,{i:i%3}));ok('cabem 14 registros, e o primeiro fica',u.lenda.curva.v.length==14&&u.lenda.curva.v[0].k=='fugiu');const n=S();for(let i=0;i<9;i++)LENDAS.anota(n,'curva',reg('viu',100+i));ok('ver várias vezes na mesma visita conta uma',n.lenda.curva.v.length==1);
 const F=(...l)=>{const s=S();l.forEach(([k,a],i)=>LENDAS.anota(s,'manchas',reg('foto',i*400,{f:{s:k,l:a}})));return LENDAS.estado(s,'manchas')};
 ok('foto: mesmo lado e mesmas manchas confirma',F([5,0],[5,0])==3);ok('foto: lado oposto deixa a dúvida, mesmo sendo ele',F([5,0],[5,1])==2&&F([5,0],[6,1])==2);ok('foto: mesmo lado e outro desenho não confirma',F([5,0],[6,0])==1);ok('foto: a terceira visita resolve',F([5,0],[5,1],[5,1])==3);
 let quebra=0;for(const lixo of[null,3,'x',[],{curva:1},{curva:{v:3}},{curva:{v:[null,{k:'viu'},{k:'viu',d:1,h:2,g:3,i:99,l:{}}]}},{outra:{v:[]}},{manchas:{v:[{k:'foto',d:1,h:1,g:1,f:{s:'a',l:4}}],n:-4}}]){const s={lenda:lixo};try{LENDAS.conserta(s);for(const l of L){LENDAS.estado(s,l.id,99);LENDAS.pista(s,l.id)}}catch(e){quebra++;console.log(e.message)}}ok('save estragado se conserta sozinho',!quebra);
 const todos=JSON.stringify(L);ok('nenhum texto diz que o peixe morreu',!/morreu|morto|morte/i.test(todos))}

// ---------- 3. O peixe que aprendeu ----------
{const A=LENDAS.aprendeu,f={b:'camarao',r:.2};ok('desconfia só da mesma isca, mais do mesmo lado, e esquece',A(f,'camarao',.2,0)==1&&A(f,'lula',.2,0)==0&&A(f,'camarao',2,0)<.4&&A(f,'camarao',.2,72)<.05&&A({},'camarao',0,0)==0,'20 h depois: '+pc(A(f,'camarao',.2,20)));
 const H=1/120,espera=(apr,s)=>{const R=mk(s),M=MORDIDA(R);M.povoa([{sp:'robalo',kg:9,fuga:apr===null?null:{n:1},apr:apr===null?undefined:apr}]);M.caiu({forca:.3,prof:1.6});let c=0,p=2,prof=0,vy=0;for(let t=0;t<200;t+=H){if(prof<1.6&&!c){prof+=.7*H;vy=-.7}else{c+=H;vy=c<.32?.55:prof<1.6?-.3:0;prof=Math.min(1.6,prof-vy*H);if(c>p){c=.001;p=1.5+R()*1.4}}
   const r=M.passo(H,{prof,fundo:3.2,vy,vh:.05,barulho:0,isca:'camarao',vis:.15,mare:.5,luz:.6,lugar:{mangue:1,pedra:0,canal:0},onda:.1,ondaT:3.2,apetite:1});if(r.st=='leva')return t;if(M.isca<=0)M.caiu({forca:.3,prof:1.6})}return 200},
  med=apr=>{const v=[];for(let i=0;i<240;i++)v.push(espera(apr,99+i*7717));return v.sort((a,b)=>a-b)[120]},n=med(null),o=med(0),m=med(1);ok('a mesma isca demora mais; outra isca volta quase ao normal',m>o*1.15&&o<n*1.35,'metade das mordidas: nunca fisgado '+n.toFixed(0)+' s, outra isca '+o.toFixed(0)+' s, a mesma '+m.toFixed(0)+' s')}

// ---------- 4. Dez mil saídas ----------
// Uma saída tem 25 minutos (109 horas do jogo). Quem procura vai a um canto e fica até 8 minutos em cada um. sabe: vai ao último canto conhecido, na maré e na hora certas
const MIN=60/13.75,DUR=25*MIN,ataca={},prende={};
{const H=1/120,r=mk(3);// chance de o lendário morder num arremesso de 60 s com outros quatro peixes por perto, e de a fisgada prender (medidas em mordida.js e briga.js)
 const mov={curva:'robalo',atuns:'thunnus-albacares',praia:'nematistius-pectoralis'},agua={curva:{fundo:4.8,lugar:{mangue:0,pedra:.6,canal:0},isca:'camarao'},atuns:{fundo:40,lugar:{mangue:0,pedra:0,canal:0},isca:'colher'},praia:{fundo:12,lugar:{mangue:0,pedra:0,canal:0},isca:'colher'}},ENV={curva:0,atuns:5,praia:12};
 for(const id in mov){LENDAS.semente(11);const kg=LENDAS.peso(id),A=agua[id];let a=0;const K=260;for(let i=0;i<K;i++){const M=MORDIDA(mk(17+i*331)),P=[{sp:mov[id],kg,env:ENV[id],fuga:{n:1},apr:0,y:.4}];for(let j=0;j<4;j++)P.push({sp:id=='curva'?(j%2?'robalo':'corvina'):mov[id],kg:id=='curva'?1+j:kg*(.5+.1*j),env:ENV[id],fuga:null});M.povoa(P);M.caiu({forca:.3,prof:2});let prof=0;for(let t=0;t<60;t+=H){const vy=prof<A.fundo*.4?-1:.25*Math.sin(t*4);prof=Math.max(.3,prof-vy*H);
     const q=M.passo(H,{prof,fundo:A.fundo,vy,vh:.45,barulho:0,isca:A.isca,vis:.2,mare:.5,luz:.6,lugar:A.lugar,onda:.15,ondaT:3.4,apetite:1});if(q.st=='leva'){const f=M.fisga(.6);if(f.kg==kg)a++;break}if(M.isca<=0)break}}ataca[id]=a/K;
   let g=0;const B=80;for(let i=0;i<B;i++){const x=id=='curva'?luta({sp:'robalo',kg,jog:i%2?'mediano':'bom',rnd:mk(5+i*97)}):EST.luta({sp:mov[id],kg,jog:i%2?'mediano':'bom',rnd:mk(5+i*97)});if(x.fim=='pegou')g++}prende[id]=g/B}}
const T={};for(const id of['curva','atuns','praia'])for(const sabe of[0,1]){const l=POR[id],r=mk(71+l.k),c={pres:0,enc:0,atq:0,fis:0,cap:0};for(let i=0;i<N;i++){LENDAS.semente(1+(r()*1e9|0));const h0=r()*1440,fase=r()*6.28;let pres=0,enc=0,atq=0,fis=0,cap=0,canto=l.casa?r()*3|0:0,desde=0,espera=0;
  // o mês certo para o cardume e para a praia é escolha de quem viajou até lá
  for(let m=0;m<DUR&&!cap;m+=MIN/2){const h=h0+m,cur=Math.sin(h*Math.PI*2/12.4+fase),o=LENDAS.onde(id,h,cur);if(o)pres=1;if(sabe&&l.casa&&m==0){const a=LENDAS.onde(id,h-30,1);if(a)canto=a.i}
   if(l.casa&&m-desde>8*MIN){desde=m;canto=(canto+1)%3;espera=m+2*MIN}if(m<espera||m<3*MIN||!o||!o.ok||l.casa&&o.i!=canto)continue;
   // cada meio minuto: ele passa ao alcance dos olhos, e cabe meio arremesso
   if(r()<.3)enc=1;if(!l.casa&&!enc)continue;if(r()<ataca[id]*.5*(sabe?1:.6)){enc=atq=1;if(r()<.8){fis=1;if(r()<prende[id])cap=1;else m+=6*MIN}}}
  c.pres+=pres;c.enc+=enc;c.atq+=atq;c.fis+=fis;c.cap+=cap}for(const k in c)c[k]/=N;T[id+sabe]=c}
console.log('\nPOR SAÍDA de 25 min, em '+N+' saídas simuladas de quem foi ao lugar certo procurar (ajuste do jogo)');
console.log('  história                       '+['está lá','encontra','ataca','fisga','pega'].map(s=>s.padStart(9)).join('')+'   pega em 10 saídas');
for(const k in T){const c=T[k],l=POR[k.slice(0,-1)];console.log('  '+(l.id+(k.endsWith('1')?', com as pistas':', no escuro')).padEnd(31)+Object.values(c).map(v=>pc(v).padStart(9)).join('')+pc(1-(1-c.cap)**10).padStart(14))}
console.log('  chance do lendário num arremesso de 60 s: '+Object.entries(ataca).map(([k,v])=>k+' '+pc(v)).join(', ')+'. Briga ganha por mediano e bom: '+Object.entries(prende).map(([k,v])=>k+' '+pc(v)).join(', '));
for(const id of['curva','atuns','praia']){const a=T[id+0],b=T[id+1];ok(id+': cada passo é mais raro que o anterior',[a,b].every(c=>c.pres>=c.enc&&c.enc>=c.atq&&c.atq>=c.fis&&c.fis>=c.cap));ok(id+': raro de pegar, possível de achar',b.cap>.03&&b.cap<.45&&b.enc>.3,'pega '+pc(b.cap)+', encontra '+pc(b.enc));if(POR[id].casa)ok(id+': as pistas valem mais que a sorte',b.cap>a.cap*1.15,(b.cap/a.cap).toFixed(2)+'x')}
console.log(ruim?ruim+' com erro':'\nTudo certo.');process.exitCode=ruim?1:0;
