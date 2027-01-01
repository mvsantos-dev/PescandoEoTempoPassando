// Varas, linhas, líder e conjuntos prontos (TRALHA). Único arquivo que lê os números de vara e linha: os outros pedem TRALHA.jeito().
// Força e jeito são coisas separadas. A força (S.rod e S.line) é a maior peça comprada e vale para todas; o jeito é o da peça que está no conjunto da mão.
// A primeira metade não usa tela e roda no node (testes/loja.js); a tela fica depois de "// ---------- Tela".
//
//   jeito()     os números do conjunto na mão, já multiplicados (vara, linha e líder). O objeto devolvido é reaproveitado: guarde os números, não ele.
//     lance  velocidade do arremesso      arr   arrasto do ar na isca            cai    barulho da isca batendo na água
//     crava  força da fisgada             rasga quanto a boca já vem rasgada     puxa   força da manivela e da vara
//     gasta  desgaste da linha            sente quanto a mordida mexe a ponta    mexe   quanto a ponta anda no jig
//     viva   chance de a isca viva ficar no anzol ao lançar                      afunda velocidade de descida da isca     fina   grossura da linha na água
//     quieta 0 a 1: quanto o peixe velho deixa de desconfiar (0 é como sempre)   est    perda da fisgada com linha que estica     no     limite da linha (um nó a mais baixa)
//     m      posição em MATERIA           cL e cV  classe da linha e da vara, de 0 a 5 (PERFIL.CLASSE)
//     vis(v) visibilidade da linha, depois do líder                              aco    dente não corta
//     Valem 1 (quieta vale 0) quando a peça não muda nada.
//   vara(k)     os mesmos números de uma vara de VARAS com a força inteira de S.rod e S.line (sem S.cl), num objeto novo, ou null se a pessoa não comprou
//   suporte()   a vara do suporte do corrico: a de corrico, se comprada, ou uma sem jeito próprio. Nos dois casos, a força inteira da pessoa
//   abordo()    os números dos conjuntos que cabem neste barco (FB().prontos); os outros ficaram em terra, e nada se apaga
//   veste(i)    troca para o conjunto i: só com a linha fora da água, sem remar e fora do leme. Devolve se trocou       proximo()  o seguinte (tecla C)
//   cor()       {v,l,g} a cor da vara e a da linha que estão na mão, e se a vara brilha          desce()  0 a 1: quanto a vara baixou, no meio da troca
//   portas()    o número do conjunto que está em cada suporte do barco, na ordem de BORDO.PORTA (-1: vazio)
//   nome(c) e curto(c)  o conjunto em palavras       alcance(j,g)  metros de um arremesso cheio, sem vento, com g gramas de chumbo
//   arruma(k)   monta sozinho o conjunto da mão: 'discreto', 'longe' ou 'fundo'
//   loja(aba)   desenha a aba 'vara' ou 'linha' da loja. Devolve se desenhou: se não, vale a tela de sempre (jogo.js)
//   janela()    as primeiras linhas da janela "Escolher isca"     painel(B)  a aba Tralha. Devolve se desenhou (pesca.js)
//   NEUTRO      jeito que não muda nada: é o do treino            NOVO()     os campos de save de quem começa
//   conserta(s,o)  save: o é o que veio gravado, s o que fix() já completou
//
// Save: rods e lines são o que se comprou no caminho da força; vg, as varas de VARAS; conj, de 1 a 5 conjuntos {v,l,d,n,e,z,t}:
//   v vara (número de RODS ou nome em VARAS)  l linha  e [grossura, ação, chumbo]  z anzol  t força máxima (pode faltar)
//   d líder escolhido: 1 fluorcarbono, 2 aço. Com 0 vai sozinho o que a pessoa tiver (o de aço primeiro), a não ser que ela tenha escolhido ficar sem (n:1)
//   cj é o da mão. S.eq, S.anz e S.cl são a cópia dele, para quem já lia.
const TRALHA=(()=>{
 const lim=(v,a,b)=>v<a?a:v>b?b:v,obj=o=>!!o&&typeof o=='object'&&!Array.isArray(o),TROCA=1.1,NO=.94;   // NO: o líder é um nó a mais, igual à linha emendada (briga.js). Ajuste do jogo
 const teto=()=>Number.isInteger(S.cl)?lim(S.cl,0,5):5,peca=v=>typeof v=='string'?VARAS[v]:RODS[v];
 const UM=()=>({lance:1,arr:1,cai:1,crava:1,rasga:1,puxa:1,gasta:1,sente:1,quieta:0,mexe:1,viva:1,afunda:1,fina:1,est:1,no:1}),igual=v=>v;
 // o líder de fluorcarbono: o que o peixe vê é a ponta, e a linha passa a aparecer só tanto quanto um fluorcarbono da mesma grossura g
 const tapa=[],some=g=>tapa[g]||(tapa[g]=v=>Math.min(v,BITOLAS[g].vis*MATERIA[3].vis));
 const NEUTRO=Object.freeze({...UM(),m:0,cL:0,cV:0,vis:igual,aco:false}),J={...UM(),m:0,cL:0,cV:0,vis:igual,aco:false},CAMPOS=Object.keys(UM());
 const unico=()=>({v:0,l:0,d:0,e:[1,1,1],z:0}),UNICO=unico(),NOVO=()=>({vg:{},conj:[unico()],cj:0});
 const mao=()=>S.conj&&(S.conj[S.cj]||S.conj[0])||UNICO,
  // o de fluorcarbono não vai em linha de fluorcarbono, onde só tiraria força, nem vai sozinho na de aço, que com ele perde para o dente
  lider=(s,c)=>{const f=s.gear.lider&&c.l!=3;return c.d==2&&s.gear.aco?2:c.d==1&&f?1:c.n?0:s.gear.aco?2:f&&c.l!=4?1:0};
 // um número da vara ou da linha; em lista, o do chumbo e
 const um=(x,e,falta)=>x===undefined?falta:Array.isArray(x)?x[e]:x;
 function soma(o,v,l,d,e,g=1){const a=peca(v).j,b=LINES[l].j;for(const k of CAMPOS)o[k]=k=='quieta'?a[k]||0:um(a[k],e,k=='viva'?.85:1)*um(b[k],e,1);if(d==1)o.no*=NO;o.m=l;o.vis=d==1?some(g):igual;o.aco=d==2||l==4&&d!=1;return o}   // linha de aço: dente nenhum corta. Com a ponta de fluorcarbono, corta. g: a grossura
 // o jeito de um conjunto qualquer, com o que a pessoa tem
 function de(c,o={},e=c.e[2],t=c.t,g=c.e[0]){const f=Number.isInteger(t)?t:5;soma(o,c.v,c.l,lider(S,c),e,g);o.cL=Math.min(lim(S.line|0,0,5),f,LINES[c.l].f);o.cV=Math.min(lim(S.rod|0,0,5),f,peca(c.v).f);return o}
 const jeito=()=>de(mao(),J,S.eq[2],teto(),S.eq[0]);
 const solta=()=>{const L=lim(S.line|0,0,5);return{...UM(),m:L,cL:L,cV:lim(S.rod|0,0,5),vis:igual,aco:!!S.gear.aco}};
 function vara(k){const v=S.vg&&S.vg[k]&&VARAS[k];if(!v)return null;const q=solta(),o={...q,viva:.85,...v.j,cV:Math.min(q.cV,v.f)};o.lance=um(o.lance,S.eq[2],1);return o}
 const suporte=()=>vara('corrico')||solta();
 // o mesmo voo de PESCA.tiro e de tiro e voa (primeira.js), com a ponta a 2,6 m da água. testes/loja.js confere que as contas são iguais
 function alcance(j,g){const v=16*Math.sqrt(g/(g+10)/(g+40)/(18/28/58))*j.lance,cd=.021*Math.pow(18/g,.8)*j.arr,h=1/120;let x=0,y=2.6,vx=v*Math.cos(.72),vy=v*Math.sin(.72);while(y>0){const s=Math.hypot(vx,vy);vx-=vx*s*cd*h;vy-=(vy*s*cd+9.8)*h;x+=vx*h;y+=vy*h}return x}

 // ---------- Conjuntos ----------
 // Barco menor: cabem os primeiros. O da mão vem sempre junto, no último lugar que cabe
 function abordo(){const n=Math.max(1,FB().prontos|0);if(S.cj>=n){const[c]=S.conj.splice(S.cj,1);S.conj.splice(n-1,0,c);S.cj=n-1}return S.conj.map((_,i)=>i).slice(0,n)}
 // a cópia que os outros arquivos leem
 const copia=()=>{const c=S.conj[S.cj];S.eq=[...c.e];S.anz=c.z;S.cl=c.t===undefined?null:c.t};
 const NV=['bambu','fibra de vidro','grafite','carbono','oceânica mista','roldanas'],NG={leve:'leve de ponta fina',praia:'de praia',jig:'de jig',fundo:'de fundo',corrico:'de corrico'},NL=['algodão','náilon','multifilamento','fluorcarbono','aço','multifilamento oceânico'];
 const nvara=v=>typeof v=='string'?NG[v]:NV[v],curto=c=>'vara '+(typeof c.v=='string'||c.v==4?'':'de ')+nvara(c.v),nome=c=>nvara(c.v)[0].toUpperCase()+nvara(c.v).slice(1)+', '+NL[c.l]+['',', líder de fluorcarbono',', líder de aço'][lider(S,c)];
 // peça nova no conjunto da mão. O chumbo extra só fica com a vara de fundo
 function poe(k,v){const c=mao();c[k]=v;if(k=='v'&&v!='fundo'&&c.e[2]==3)c.e[2]=2;if(k=='d')v?delete c.n:c.n=1;copia();return c}
 const varas=()=>[...RODS.keys()].filter(i=>S.rods.includes(i)).concat(Object.keys(VARAS).filter(k=>S.vg[k])),linhas=()=>[...LINES.keys()].filter(i=>S.lines.includes(i));
 // há o que escolher? Quem está começando vê a Tralha de sempre
 const escolhe=()=>varas().length>1||linhas().length>1||!!(S.gear.aco||S.gear.lider);
 const melhor=(L,f)=>L.reduce((a,b)=>f(b)>f(a)?b:a),TIPOS=['discreto','longe','fundo'];
 function arruma(k){if(!TIPOS.includes(k))return false;const c=mao(),V=varas(),L=linhas(),cV=v=>Math.min(S.rod,peca(v).f),cL=l=>Math.min(S.line,LINES[l].f),g=S.gear;delete c.t;
  if(k=='discreto'){c.v=V.includes('leve')?'leve':melhor(V,v=>cV(v)*10-um(peca(v).j.rasga,1,1));c.l=melhor(L,l=>-MATERIA[l].vis);c.e=[0,1,1]}   // a linha fina já se esconde: o de fluorcarbono só tiraria força. Chumbo médio: com a vara leve ele já cai macio, e o leve demora tanto a descer que a espera fica maior
  else if(k=='longe'){c.e=[1,2,1];const q=(v,l,e)=>alcance(soma({},v,l,0,e),CHUMBOS[e].g);c.v=melhor(V,v=>q(v,1,1)+cV(v)*.01);c.l=melhor(L,l=>q(c.v,l,1)+cL(l)*.01-(l==4?9:0));c.e[2]=melhor([1,2],e=>q(c.v,c.l,e))}
  else{c.v=V.includes('fundo')?'fundo':melhor(V,v=>cV(v)*10+um(peca(v).j.puxa,1,1));c.l=[5,3,1,2,4,0].find(l=>L.includes(l)&&(cL(l)>=S.line||l==0))??melhor(L,cL);c.e=[2,2,c.v=='fundo'?3:2]}
  delete c.n;c.d=g.aco?2:0;if(!g.aco&&k=='discreto')c.n=1;copia();return true}

 // ---------- Save ----------
 // um conjunto gravado: peça que não se tem vira a primeira, e o chumbo extra só fica com a vara de fundo
 function confere(s,c){const v=typeof c.v=='string'&&s.vg[c.v]?c.v:s.rods.includes(c.v)?c.v:0,e=Array.isArray(c.e)?c.e:[],n=(x,m)=>{const q=INTEIRO(x,m);return q<0?1:q};
  const o={v,l:s.lines.includes(c.l)?c.l:0,d:c.d===1&&s.gear.lider||c.d===2&&s.gear.aco?c.d:0,e:[n(e[0],3),n(e[1],3),n(e[2],v=='fundo'?4:3)],z:c.z===1?1:0};if(c.n&&!o.d)o.n=1;if(INTEIRO(c.t,6)>=0)o.t=INTEIRO(c.t,6);return o}
 function conserta(s,o){
  for(const[k,l,T]of[['rod','rods',RODS],['line','lines',LINES]]){s[l]=POSSE(s[l],T.length);const v=INTEIRO(s[k],T.length);s[k]=v<0?Math.max(...s[l]):v;if(!s[l].includes(s[k]))s[l].push(s[k])}
  const g=s.vg;s.vg={};if(obj(g))for(const k in VARAS)if(g[k])s.vg[k]=1;
  const gr=o&&Array.isArray(o.conj)?o.conj.filter(obj):[];
  // partida de antes dos conjuntos (ou com o espelho x:1 da versão do meio): o que estava em uso vira o primeiro. S.rod e S.line passam a ser a maior peça
  if(!gr.length||gr[0].x){const R=Math.max(...s.rods),L=Math.max(...s.lines);
   // quem escolheu um conjunto leve continua leve: com S.cl, vale ele; sem ele e com as duas peças abaixo da melhor, vale a maior das duas em uso. Ninguém fica mais fraco
   const t=Number.isInteger(s.cl)?lim(s.cl,0,5):s.rod<R&&s.line<L?Math.max(s.rod,s.line):-1;let l=s.line;
   // com S.cl a linha em uso era a mais leve, também no material. Quem pulou aquela na loja fica com ela
   if(Number.isInteger(s.cl)&&t<l){l=t;if(!s.lines.includes(l))s.lines.push(l)}
   const c={v:s.rod,l,d:s.gear.aco?2:0,e:[...s.eq],z:s.anz};if(t>=0)c.t=t;s.conj=[c];s.cj=0}
  else{s.conj=gr.slice(0,5).map(c=>confere(s,c));s.cj=Math.max(0,INTEIRO(s.cj,s.conj.length))}
  const c=s.conj[s.cj];s.rod=Math.max(...s.rods);s.line=Math.max(...s.lines);s.eq=[...c.e];s.anz=c.z;s.cl=c.t===undefined?null:c.t;return s}

 // ---------- Tela ----------
 // A troca: o conjunto muda na hora e a vara desce e sobe em 1,1 s. Quem arremessa no meio não espera
 let tr=null,mais=false,ja=-1;
 const andou=()=>{if(!tr)return 1;const u=(G.t-tr.t)/TROCA;if(!(u>=0&&u<1)||G.st!='idle'){tr=null;return 1}return u};
 const desce=()=>{const u=andou();return u>=1?0:lim(u<.5?u/.4:(1-u)/.4,0,1)};
 // que conjunto está em cada suporte do barco. Quem sai da mão vai para o lugar de onde o outro veio, e o resto não muda de lugar
 let sup=[];const noAr=()=>andou()<.45&&S.conj[tr.de]?tr.de:S.cj;
 function portas(){const L=abordo().filter(i=>i!=noAr());sup=L.map((_,k)=>L.includes(sup[k])?sup[k]:-1);for(const i of L)if(!sup.includes(i))sup[sup.indexOf(-1)]=i;return sup}
 const naVista=()=>S.conj&&S.conj[noAr()]||mao(),cor=()=>{const c=naVista();return{v:peca(c.v).c,l:LINES[c.l].c,g:c.v>1||typeof c.v=='string'&&c.v!='fundo'}};
 // por que não dá para trocar agora, ou ''
 const trava=()=>G.st!='idle'?'Recolha a linha para trocar de vara.':NAV.remo?FB().remo?'Largue os remos para trocar de vara.':'Largue o leme para trocar de vara.':'';
 // com a isca na água a vara, a linha e o líder ficam os que estão: senão se jogava longe com uma e se esperava com outra
 const molhada=()=>PESCA.on&&['sink','nibble','bite','fight'].includes(G.st),MOLHA='Com a isca na água, a vara, a linha e o líder ficam como estão.';
 function veste(i){const L=abordo();if(i==S.cj||!L.includes(i)||trava())return false;tr=fpOn()?{t:G.t,de:S.cj}:null;S.cj=i;copia();RITMO.agiu();SND.grab();hud();dock();save();return true}
 function proximo(){if(G.modal||!PESCA.on||!escolhe()||!['idle','sink'].includes(G.st))return false;const L=abordo(),q=trava();if(L.length<2){toast('Só há um conjunto pronto. Monte outro em Isca, Linha, vara e chumbo.');return false}if(q){toast(q);return false}if(!veste(L[(L.indexOf(S.cj)+1)%L.length]))return false;toast(nome(mao()));return true}
 const kg=i=>ECON.peixeDa(i),ico=c=>show(rodIcon(c.v),3),mil=x=>x.toLocaleString('pt-BR');
 // o que o conjunto faz de bom e o que ele aguenta. Fala das peças, nunca do lugar nem de peixe por perto
 function frase(c){const j=de(c),v=BITOLAS[c.e[0]].vis*MATERIA[c.l].vis,p=[];if(c.v=='leve')p.push('Cai macio e não assusta peixe desconfiado.');if(c.v=='praia')p.push('Para jogar longe do barco.');if(c.v=='fundo')p.push('Para o fundo de pedra.');if(c.v=='jig')p.push('Para trabalhar o metal em pé.');if(c.v=='corrico')p.push('Para o suporte, com o barco andando.');
  if(j.aco)p.push('Dente não corta.');else if(j.vis(v)<.2)p.push('A linha quase não aparece.');else if(j.vis(v)>.8)p.push('A linha aparece muito.');
  return p.slice(0,2).join(' ')+' Arremesso de '+Math.round(alcance(j,CHUMBOS[c.e[2]].g))+' m. A linha segura um puxão de '+puxaT(BITOLAS[c.e[0]].N*PERFIL.CLASSE[j.cL]*j.no)+'.'}
 // as linhas dos conjuntos: as mesmas na janela da isca e na Tralha. fim: o que fazer depois de trocar
 function lista(fim){const L=abordo(),q=trava(),pr=L[(L.indexOf(S.cj)+1)%L.length];S.conj.forEach((c,i)=>{const on=i==S.cj,a=L.includes(i);row(ico(c),'<b>'+(i+1)+'. '+nome(c)+'</b><p>'+(a?'':'Ficou em terra: neste barco '+(L.length==1?'cabe um.':'cabem '+L.length+'.')+' ')+frase(c)+'</p>',on?'Na mão':a?'Usar':'',()=>{if(veste(i))fim()},on||!!q,on,a&&!on&&i==pr&&!q)});
  if(q&&L.length>1)$('#body').append(el('p','',q))}
 function janela(){if(PESCA.on&&S.conj.length>1)lista(()=>close_())}

 // --- a loja ---
 const pes=(a,b)=>'<p>Ganha: '+a+' Perde: '+b+'</p>',titulo=t=>{const h=el('h3','',t);h.style.cssText='margin:10px 0 0;font-size:26px;font-weight:400;line-height:1';$('#body').append(h)};
 function compra(custo,fn){if(!pay(custo))return;fn();copia();save();render()}
 function loja(aba){const V=aba=='vara',A=V?RODS:LINES,K=V?'rods':'lines',F=V?S.rod:S.line,k=V?'v':'l',B=$('#body'),ic=i=>show(V?rodIcon(i):lineIcon(i),3),c=mao(),N=V?'varas':'linhas';abordo();
  B.append(el('p','','<b>Força das suas '+N+': '+F+' de 5.</b> Vale para todas, cada uma até onde aguenta. '+ECON.pratica(aba,F)+(PESCA.on?'':' Você está na pesca antiga: nela só a força conta.')));
  // sobe a força de todas. Se a peça na mão é do caminho da força, a nova vai para a mão; vara especial continua onde está
  const passo=i=>{const r=A[i];row(ic(i),'<b>'+r.n+'</b><p>As suas '+N+' sobem para a força '+i+', cada uma até onde aguenta. '+ECON.pratica(aba,i)+(S.pesca||V?'':' '+r.txt)+'</p>'+pes(r.ga,r.pe),mil(r.cost),()=>compra(r.cost,()=>{S[K].push(i);S[V?'rod':'line']=i;if(typeof c[k]!='string'&&!molhada())poe(k,i);delete mao().t}),S.coins<r.cost,false,true)};
  if(F<5){titulo('Mais força');passo(F+1);if(F<4){if(mais)for(let i=F+2;i<6;i++)passo(i);const b=el('button','',mais?'Ver só o próximo':F==3?'Ver o outro':'Ver os próximos');b.onclick=()=>{SND.click();mais=!mais;render()};B.append(b)}}
  // jeito novo, sem subir a força: as que ficaram para trás e as especiais
  const O=[...A.keys()].filter(i=>i<F&&!S[K].includes(i)).map(i=>[i,A[i]]);if(V)for(const q in VARAS)if(!S.vg[q]&&VENDE(VARAS[q])&&(q!='jig'||S.baits.jig))O.push([q,VARAS[q]]);
  if(O.length){titulo('Outro jeito');for(const[i,r]of O){const falta=i=='corrico'&&!S.boats.some(b=>FB(b).linhas>0);row(ic(i),'<b>'+r.n+'</b>'+pes(r.ga,r.pe)+(falta?'<p>Precisa de barco a motor.</p>':''),falta?'':mil(r.cost),()=>compra(r.cost,()=>{if(typeof i=='string')S.vg[i]=1;else S[K].push(i);if(i!='corrico'&&!molhada())poe(k,i)}),S.coins<r.cost,false,true)}}
  const T=V?varas():linhas();if(T.length>1)titulo('Suas');for(const i of T.length>1?T:[]){const r=V?peca(i):A[i],on=c[k]===i,em=S.conj.map((q,n)=>q[k]===i?n+1:0).filter(n=>n);row(ic(i),'<b>'+r.n+'</b><p>'+(em.length&&S.conj.length>1?(em.length>1?'Nos conjuntos '+em.slice(0,-1).join(', ')+' e '+em[em.length-1]:'No conjunto '+em[0])+'. ':'')+'Ganha: '+r.ga+' Perde: '+r.pe+'</p>',on?'Na mão':'Usar',()=>{SND.click();poe(k,i);save();render()},on||molhada(),on)}
  if(T.length>1&&molhada())B.append(el('p','',MOLHA));
  return true}

 // --- a aba Tralha ---
 const gira=(L,v)=>L[(L.indexOf(v)+1)%L.length];
 function painel(B){const c=mao(),tem=escolhe(),muda=fn=>()=>{SND.click();fn();save();render()},agua=molhada(),li=(ic,t,x,fn,bt='Trocar',dis)=>row(ic,'<b>'+t+'</b><p>'+x+'</p>',bt,muda(fn),dis),bo=()=>show(icon('boia'),4);abordo();
  const nova=()=>row(bo(),'<b>Pesca nova</b><p>'+(S.pesca?(PESCA.on?'Ligada, em todos os lugares e com todos os peixes.':'Ligada, mas só vale em primeira pessoa.'):'Desligada: vale a pesca de antes.')+'</p>',S.pesca?'Desligar':'Ligar',()=>{SND.click();S.pesca=S.pesca?0:1;S.pn=1;reset();save();render();dock()},false,!!S.pesca,!S.pesca);
  const nivel=()=>li(show(icon('mapa'),4),'Nível: '+NIVEIS[S.nivel].n,NIVEIS[S.nivel].txt,()=>S.nivel=(S.nivel+1)%3,'Mudar');
  if(tem){const L=abordo(),n=FB().prontos;titulo('Conjuntos prontos');lista(()=>render());
   if(S.conj.length<n){const b=el('button','','Montar outro conjunto');b.onclick=muda(()=>{S.conj.splice(S.cj+1,0,JSON.parse(JSON.stringify(mao())));if(!trava()){S.cj++;copia()}});B.append(b)}
   B.append(el('p','','Neste barco '+(n>1?'ficam '+n+' prontos':'fica um pronto')+'. Com a linha fora da água, troque em Isca ou com a tecla C. Montar é livre em qualquer lugar.'));titulo('Mudar o conjunto '+(S.cj+1))}
  else{nova();nivel()}
  const r=peca(c.v),V=varas(),Ls=linhas(),G_=BITOLAS[c.e[0]],A=ACOES[c.e[1]],Z=CHUMBOS[c.e[2]],d=lider(S,c),j=jeito();
  if(tem){if(V.length>1)li(show(rodIcon(c.v),3),'Vara: '+nvara(c.v),'Ganha: '+r.ga+' Perde: '+r.pe,()=>poe('v',gira(V,c.v)),'Trocar',agua);
   if(Ls.length>1)li(show(lineIcon(c.l),3),'Linha: '+NL[c.l],'Ganha: '+LINES[c.l].ga+' Perde: '+LINES[c.l].pe,()=>poe('l',gira(Ls,c.l)),'Trocar',agua);
   if(S.gear.aco||S.gear.lider){const D=[0,1,2].filter(i=>!i||S.gear[i==1?'lider':'aco']&&(i!=1||c.l!=3));li(show(icon(d==1?'lider':'aco'),4),'Líder: '+['nenhum','fluorcarbono','aço'][d],[D.length<2?'A linha já é de fluorcarbono: outra ponta igual só tiraria força.':'Anzol direto na linha.','A linha quase não aparece para o peixe. É um nó a mais: aguenta 6% menos.'+(c.l==4?' E a ponta o dente corta.':''),'Dente não corta.'][d],()=>poe('d',gira(D,d)),D.length<2?'':'Trocar',agua)}
   if(agua)$('#body').append(el('p','',MOLHA))}
  const eq=(i,n)=>{let q=c.e[i];do q=(q+1)%n.length;while(!VENDE(n[q])||i==2&&q==3&&c.v!='fundo');c.e[i]=q;copia()};
  li(show(lineIcon(c.l),3),(tem?'Grossura da linha: ':'Linha: ')+G_.n.toLowerCase(),G_.txt,()=>eq(0,BITOLAS));
  li(show(rodIcon(c.v),3),(tem?'Ação da vara: ':'Vara: ')+A.n.toLowerCase(),A.txt,()=>eq(1,ACOES));
  li(bo(),'Chumbo: '+Z.n.toLowerCase(),Z.txt+' Arremesso de '+Math.round(alcance(j,Z.g))+' m.',()=>eq(2,CHUMBOS));
  li(show(icon('aco'),4),'Anzol: '+(S.anz?'circular':'comum'),S.anz?'Quando ele levar, recolha devagar e sem parar: o anzol vira e prende sozinho. Puxão tira da boca. Solta menos na briga. Com isca de metal não vale.':'Prende no puxão da vara.',()=>poe('z',S.anz?0:1));
  const m=Math.max(Math.min(S.line,LINES[c.l].f),Math.min(S.rod,r.f));if(m){const u=Math.min(teto(),m);li(show(icon('luvas'),4),'Força: '+u+' de 5',(u<m?'Mais leve que o melhor que você tem.':'O melhor que este conjunto dá.')+' Pesado aguenta peixe grande e rasga a boca de peixe miúdo.',()=>{const q=u>0?u-1:m;if(q==m)delete c.t;else c.t=q;copia()})}
  if(tem){const k=TIPOS[(ja+1)%3],Q={discreto:'Discreto',longe:'Longe',fundo:'Fundo'};li(show(icon('ajuste'),4),'Arrumar sozinho','Monta este conjunto com o que você tem. Aperte de novo para o próximo jeito: discreto, longe ou fundo.'+(ja<0?'':' Agora: '+TIPOS[ja]+'.'),()=>{arruma(k);ja=TIPOS.indexOf(k)},Q[k],agua);
   if(S.conj.length>1)li(ico(c),'Desmontar este conjunto','As peças continuam suas. Fica na mão o conjunto '+(S.cj?'de cima':'de baixo')+'.',()=>{if(trava()){toast(trava());return}S.conj.splice(S.cj,1);S.cj=Math.max(0,S.cj-1);copia()},'Desmontar');
   titulo('Vale para todos')}
  // quem já tem isca viva ou viveiro escolhe por onde vai o anzol (pesca.js)
  if(S.viva||S.gear.viveiro){const[l,x]=PESCA.viva.lado();li(show(icon('sardinha'),4),'Anzol na isca viva: '+l,x,()=>PESCA.viva.troca(),'Trocar',agua)}
  li(bo(),'Fisgada: '+(S.fs?'segurando':'no puxão'),S.fs?'Segure o botão enquanto ele leva a isca. O tempo para fisgar é maior.':'Um movimento rápido para cima. Dá para trocar por segurar o botão.',()=>S.fs=S.fs?0:1);
  if(tem){nivel();nova()}
  B.append(el('p','','Nada aqui é melhor que o resto. Cada escolha ganha de um lado e perde do outro. O que aguenta mais é a força da linha e da vara, na loja: com as suas, a linha segura um puxão de '+puxaT(G_.N*PERFIL.CLASSE[j.cL]*j.no)+'. Peixe de alto-mar pede as melhores.'));
  return true}
 return{NEUTRO,NOVO,jeito,de,vara,suporte,abordo,veste,proximo,cor,desce,portas,nome,curto,alcance,arruma,mao,lider,poe,varas,linhas,escolhe,frase,loja,janela,painel,conserta,TROCA}})();
if(typeof module!='undefined')module.exports=TRALHA;
