// Economia (ECON): motivo antes da loja, meus pontos, custo da viagem, mercado e encomendas, os quatro caminhos que rendem e o balcão.
// A parte de cima são contas e roda no node; a de baixo é tela. Preços, tempos e multiplicadores: ajuste do jogo, conferidos em testes/economia.js.
// No save: pontos [{e,s,x,z,f,n,h,m,u}], merc {chave:{u,t}}, enco {l,p}, fiado, troco, pulo (horas gastas em viagem), rend {v,e,o,x}, torn {n,p,r}, sinais {cheio, susto, lento, bulha, mar, iscou}
const ECON=(()=>{
 const cl=(v,a,b)=>v<a?a:v>b?b:v,num=Number.isFinite,LIM=40;
 const agora=()=>typeof CLIMA!='undefined'&&CLIMA.e?CLIMA.agora:0,
  // horas jogadas: a viagem adianta o relógio, mas não faz o mercado esquecer. Senão bastaria ir e voltar de graça para vender caro de novo
  jogadas=(s,h=agora())=>h-(s.pulo||0),meus=s=>(s.boats||[]).filter(b=>BOATS[b]),barcoMax=s=>Math.max(FB(s.boat|0).vai,...meus(s).map(b=>FB(b).vai));   // até que lugar a pessoa chega com o melhor barco dela
 const pode=(s,i,b)=>{const e=ENVS[i];return(b===undefined?barcoMax(s):FB(b).vai)>=e.boat&&(e.fama?s.fama>=e.fama:s.lv>=e.lv)};

 // ---------- Quanto vale um lugar ----------
 // preço médio de um peixe dali. KQ: média do tamanho sorteado (especies.js) na conta de preço de jogo.js. É a régua de todo pagamento que não é venda
 const KQ=1.14,RF=[];
 function ref(e){if(RF[e])return RF[e];let a=0,t=0;for(const noite of[false,true])for(const[s,w]of ESPECIES.naAgua({env:e,noite,fundo:e==6,modos:['pesca']})){a+=w*s.v*RMUL[s.r];t+=w}return RF[e]=t?a/t*KQ:ENVS[e].v*2}

 // ---------- Mercado ----------
 // Cada espécie guarda em merc[id].u quanto dela já foi vendido, em "peixes médios". Os primeiros LIVRE saem pelo preço cheio; depois a cotação cai de leve até CHAO.
 // A venda é a área debaixo dessa curva: por isso vender um por um, em qualquer ordem, ou tudo de uma vez dá a mesma soma
 const M={chao:.55,livre:2,fundo:7,volta:36};                       // volta: horas jogadas para metade do vendido ser esquecida
 const area=(u,m=M)=>u<=m.livre?u:m.livre+m.chao*(u-m.livre)+(1-m.chao)*m.fundo*(1-Math.exp(-(u-m.livre)/m.fundo));
 const cheio=(s,k,h,m=M)=>{const q=s.merc[k];if(!q)return 0;const j=jogadas(s,h);
  // ?semente= recomeça o relógio: conta que ficou no futuro volta para agora
  if(q.t>j)q.t=j;return q.u*Math.pow(.5,(j-q.t)/m.volta)};
 // soma n unidades na conta k e devolve quanto elas valem, em unidades
 const gasta=(s,k,n,h,m=M)=>{const u=cheio(s,k,h,m);s.merc[k]={u:u+n,t:jogadas(s,h)};return area(u+n,m)-area(u,m)};
 const base=id=>SP[id].v*RMUL[SP[id].r];
 const cotacao=(s,id,h)=>{const u=cheio(s,id,h);return u<=M.livre?1:M.chao+(1-M.chao)*Math.exp(-(u-M.livre)/M.fundo)};
 // l: [{id, v, sh}], v em moedas antes do mercado. Quanto entra agora, sem vender. O dourado (sh) é peça de colecionador: paga cheio e não mexe na cotação da espécie
 function quanto(s,l,h){const n={};let t=s.troco||0;for(const f of l)if(f.sh)t+=f.v;else n[f.id]=(n[f.id]||0)+f.v/base(f.id);for(const id in n){const u=cheio(s,id,h);t+=(area(u+n[id])-area(u))*base(id)}return Math.floor(t+1e-6)}
 // o fiado sai da venda, sem juros. O centavo que sobra fica para a próxima, para a soma fechar
 function recebe(s,c,k){s.rend[k]=(s.rend[k]||0)+c;if(k=='v'&&s.fiado>0){const d=Math.min(s.fiado,c);s.fiado-=d;s.coins+=c-d}else s.coins+=c;return c}
 function vende(s,l,h){let t=s.troco||0;for(const f of l)t+=f.sh?f.v:gasta(s,f.id,f.v/base(f.id),h)*base(f.id);const c=Math.floor(t+1e-6);s.troco=Math.max(0,t-c);return recebe(s,c,'v')}

 // ---------- Encomendas ----------
 // {id, e, k ('un' ou 'kg'), n, f (entregue), q (frescor mínimo), ate (hora do jogo), paga}. Duas ou três de cada vez, sempre de peixe que existe onde a pessoa já alcança
 const PRAZO=[150,260];
 function novaEncomenda(s,h,R=Math.random){const V=(typeof VIDA!='undefined'?VIDA.ORDEM:[0,1,2,3,7,4,5,8,9,10,11,12,13,17,14,6,15,16]).filter(i=>pode(s,i)),jaTem=s.enco.l.map(o=>o.id),T=BALDE.TIPOS[Math.min(4,s.bcap|0)];
  // pedem mais o que a pessoa já trouxe alguma vez. Quantos: o que costuma vir em uns 20 peixes daquele lugar, para o prazo dar sem repetir a mesma pescaria à força
  for(let q=0;q<30;q++){const e=!q&&!s.enco.l.some(o=>o.e==s.env)?s.env:V.slice(-4)[Math.floor(R()*Math.min(4,V.length))],A=ESPECIES.naAgua({env:e,noite:false,fundo:!!s.gear.fundo}),tot=A.reduce((a,b)=>a+b[1],0),L=A.filter(([p])=>p.modo=='pesca'&&!p.cota&&p.c!='c'&&p.r<3&&!jaTem.includes(p.id));if(!L.length)continue;
   const p=ESPECIES.escolhe(L.map(([p,w])=>[p,w*(s.album[p.id]?6:1)]),R),kg=ESPECIES.peso(p,.35);if(kg>T.kg*.7)continue;let n=cl(Math.round(20*.6*L.find(l=>l[0]==p)[1]/tot+R()*.6),1,4),k='un',m=n;if(kg>.6&&R()<.5){k='kg';m=Math.max(.5,Math.round(n*kg*2)/2)}
   return{id:p.id,e,k,n:m,f:0,q:[.6,.7,.8][Math.floor(R()*3)],ate:+(h+PRAZO[0]+R()*(PRAZO[1]-PRAZO[0])).toFixed(1),paga:Math.round((n*base(p.id)*KQ*(1.3+R()*.3)+ref(e)*P.enco)/5)*5}}return null}
 function encomendas(s,h=agora(),R){const E=s.enco;E.l=E.l.filter(o=>o.ate>h);for(const o of E.l)o.ate=Math.min(o.ate,h+PRAZO[1]);E.p=Math.min(E.p,h+10);let n=0;while(E.l.length<3&&(E.l.length<2||h>=E.p)&&n++<4){const o=novaEncomenda(s,h,R);if(!o)break;E.l.push(o);E.p=h+10}return E.l}
 // o que há no balde para esta encomenda, do que vale menos para o que vale mais
 const serve=(s,o)=>s.balde.filter(f=>f.id==o.id&&BALDE.fresco(f)>=o.q-1e-9).sort((a,b)=>a.p*BALDE.fresco(a)-b.p*BALDE.fresco(b));
 // paga na hora o que foi entregue, mesmo que não complete
 function entrega(s,o){let f0=o.f,n=0;for(const f of serve(s,o)){if(o.f>=o.n-1e-9)break;s.balde.splice(s.balde.indexOf(f),1);o.f=+(o.f+(o.k=='kg'?f.kg:1)).toFixed(3);n++}if(!n)return{n,c:0};const c=Math.floor(o.paga*Math.min(1,o.f/o.n)+1e-6)-Math.floor(o.paga*Math.min(1,f0/o.n)+1e-6),fim=o.f>=o.n-1e-9;recebe(s,c,'v');if(fim)s.enco.l=s.enco.l.filter(x=>x!=o);return{n,c,fim}}
 // o que atrapalha esta encomenda com o barco e o balde de agora, dito antes de sair
 function aviso(s,o){const T=BALDE.tipo(s),a=[];if(!pode(s,o.e,s.boat)){const b=meus(s).filter(b=>pode(s,o.e,b)).sort((a,b)=>FB(a).vai-FB(b).vai)[0];if(b!=null)a.push('Este barco não chega lá: vá com o barco '+BOATS[b].n+'.')}
  const falta=o.n-o.f;if(o.k=='kg'?falta>T.kg:falta>T.un)a.push('Não cabe tudo '+T.de+' de uma vez: entregue em partes.');return a.join(' ')}

 // ---------- Viagem ----------
 // Baía: distância de verdade entre os pontos, com uma folga para contornar ilha (estimado). Fora dela: quilômetros de consumo por região, encurtados para o jogo
 const VOLTAS=1.15,KM=[0,8,25,40,160,100,260,50,320,340,420,460,520,560,460,640,480,600],
  // velocidade e litros por quilômetro no cruzeiro são de cada barco: vel e lkm, na ficha (dados.js). A velocidade da voadeira vem do ensaio de docs/progressao-economia.md; a do remo e as outras são estimadas
  MOEDA=2,                                                          // moedas por litro
  // [velocidade, litros por quilômetro] em relação ao cruzeiro. Casco leve: ensaio de 13,4, 29,6 e 51,0 km/h, com 6,44, 6,06 e 15,90 L/h. Abaixo do planeio ele empurra água e gasta mais
  REG={leve:[[.45,2.36],[1,1],[1.72,1.52]],pesado:[[.6,1.3],[1,1],[1.35,1.7]],oce:[[.6,1.15],[1,1],[1.16,1.3]]},PASSO=['Devagar','Cruzeiro','Pressa'];
 // dentro da mesma região, só o que separa os dois pontos
 const km=(de,pa)=>de.e!=pa.e?Math.max(KM[de.e],KM[pa.e]):Math.hypot(de.x-pa.x,de.z-pa.z)/1000*VOLTAS;
 // de e pa: {e, x, z} em metros reais. Devolve os três passos do barco b
 function passos(d,b){const f=FB(b);return!f.remo?REG[f.reg].map(([v,l],k)=>({k,n:PASSO[k],h:d/(f.vel*v),l:d*f.lkm*l,c:Math.max(1,Math.ceil(d*f.lkm*l*MOEDA))})):[{k:1,n:'Remando',h:d/f.vel,l:0,c:0}]}
 const deBote=(de,pa)=>!ENVS[de.e].boat&&!ENVS[pa.e].boat;
 // tudo que se pode fazer para ir. Voltar para casa e andar na baía de bote nunca ficam presos por falta de dinheiro
 // terra: o Lago da Serra não tem caminho por água, o bote vai na carreta. Trocar de barco lá fora não faz ninguém voltar remando do alto-mar: volta o barco comprado que chega lá e gasta menos
 function rotas(s,de,pa){const d=km(de,pa),ao=Math.max(ENVS[de.e].boat,ENVS[pa.e].boat),a=s.boat|0,b=FB(a).vai>=ao?a:meus(s).filter(b=>FB(b).vai>=ao).sort((a,b)=>FB(a).vai-FB(b).vai||FB(a).lkm-FB(b).lkm)[0]||0,casa=!pa.e,terra=de.e!=pa.e&&(de.e==2||pa.e==2),rema=(b=0)=>({...passos(d,b)[0],b,ok:true,fiado:0,...(terra?{terra,h:d/35}:{})}),o=!FB(b).remo?passos(d,b).map(p=>({...p,b,ok:s.coins>=p.c,fiado:0})):[rema(b)];
  if(o[1]&&casa&&!o[1].ok){o[1].ok=true;o[1].fiado=o[1].c-Math.max(0,s.coins)}if(o[1]&&deBote(de,pa))o.push(rema());return{km:d,l:o}}
 function cobra(s,p){if(FB(p.b).reg=='pesado')s.sinais.mar=+((s.sinais.mar||0)+p.h).toFixed(1);if(p.fiado){deve(s,p.b,p.fiado);s.coins=0}else s.coins-=p.c;return s.coins}
 // o teto é do barco que está gastando: ele para de somar, mas nunca apaga o que já se devia com um barco maior
 function deve(s,b,c){const f=s.fiado||0;s.fiado=Math.max(f,Math.min(FB(b).teto,f+c))}

 // ---------- Quatro caminhos ----------
 // Venda está no mercado. Os outros três usam a mesma régua: ref(lugar). Repetir a mesma espécie rende cada vez menos e volta com as horas jogadas
 const P={esp:.77,roda:.7,rec:1.1,obs:.47,foto:[.12,.55,1.2],gig:1.5,cena:{p:.18,m:.4,g:.7},apoio:.08,enco:.8,volta:.55},
  ME={chao:.35,livre:2,fundo:4,volta:36},MO={chao:.06,livre:1,fundo:1.4,volta:44},MG={chao:.2,livre:1,fundo:2,volta:44},MR={chao:.15,livre:1,fundo:1.2,volta:36};
 const valeEsporte=(sp,q,e)=>ref(e)*P.esp*(.55+.9*q)*[.85,1,1.25,1.7,2.4][sp.r];
 // devolvido e fotografado. A rodada é de cinco peixes, contra a melhor soma da própria pessoa: sem prazo e sem mais ninguém
 const NR=5,nota=(sp,q)=>Math.round(20+70*q+sp.r*6);
 const esporte=(s,sp,q,e,h,cb=1)=>{const u=cheio(s,'e:'+sp.id,h,ME);return Math.max(1,Math.round(valeEsporte(sp,q,e)*cb*(area(u+1,ME)-area(u,ME))))};
 function devolve(s,sp,q,e,h,cb){const c=esporte(s,sp,q,e,h,cb);gasta(s,'e:'+sp.id,1,h,ME);const T=s.torn;T.n++;T.p+=nota(sp,q);const o={c,n:T.n,p:T.p};recebe(s,c,'e');
  if(T.n>=NR){o.fim=1;o.rec=T.p>T.r;o.antes=T.r;o.b=Math.round(ref(e)*(P.roda+(o.rec&&T.r?P.rec:0)));recebe(s,o.b,'e');T.r=Math.max(T.r,T.p);T.n=0;T.p=0}return o}
 // foto pelo visor: a primeira de cada espécie vale mais; a mesma, de novo, quase nada até passar o tempo
 // onde há poucas espécies, cada registro vale mais. boa: 2 no instante em que o bicho brilha, 1 parado e virado para a luz, 0 de relance (COLETA.momento). De relance vale pouco: apertar sem olhar não rende
 const NE=[],poucas=e=>NE[e]=NE[e]||cl(Math.sqrt(16/ESPECIES.naAgua({env:e,noite:false,fundo:e==6,modos:['pesca','solta','armadilha','observar']}).length),.7,1.7);
 function pesquisa(s,sp,e,h,boa=2){const c=Math.round(ref(e)*P.obs*P.foto[boa]*poucas(e)*[1,1.15,1.4,1.9,2.6][sp.r]*(sp.modo=='observar'?1.7:1)*gasta(s,'o:'+sp.id,1,h,MO));return c>0?recebe(s,c,'o'):0}
 // bicho grande: L metros, d metros até ele, calma 0 a 1 (CENAS.quieto). Quem anda atrás dele não recebe; perto demais recebe menos
 const respeito=L=>Math.max(9,L*1.1);
 // bicho com menos de uns 3 m (tartaruga, pinguim, albatroz) rende menos: é bem mais comum e chega perto sozinho
 function avista(s,id,L,d,calma,andando,e,h){if(andando||calma<.35)return 0;const c=Math.round(ref(e)*P.gig*(.75+Math.min(1,L/16)*.6)*Math.min(1,.15+L*.3)*(.4+.6*calma)*(d<respeito(L)?.6:1)*gasta(s,'g:'+id,1,h,MG));return c>0?recebe(s,c,'o'):0}
 // um grupo da mesma espécie é um avistamento só: quem já rendeu nos últimos 4 minutos, e continua à vista, não rende de novo. m: memória da sessão, t: segundos
const doBando=(m,id,t)=>{const n=t-(m[id]??-1e9)<240;m[id]=t;return n};
function presencia(s,id,tam,e,h){const c=Math.round(ref(e)*P.cena[tam]*gasta(s,'c:'+id,1,h,MG));return c>0?recebe(s,c,'o'):0}
 // marca e recaptura: o peixe que tinha escapado e volta à mão rende um registro, do valor de um peixe médio dali. f: a ficha da fuga, com n (quantas vezes escapou).
 // É valor fixo e cai com a repetição, para não compensar perder peixe de propósito. O que a pessoa soltou não conta, senão bastaria soltar e pegar o mesmo
 function recaptura(s,f,e,h){if(!f||!(f.n>0)||f.lenda)return 0;const c=Math.round(ref(e)*P.volta*gasta(s,'r:',1,h,MR));return c>0?recebe(s,c,'o'):0}
 // contrato, resgate, rede, carga, estrutura no sonar: nunca menos que o valor de sempre; longe de casa acompanha o que se ganha por lá
 const apoio=(v,e)=>Math.round(Math.max(v,v*ref(e)/ref(0)*P.apoio));

 // ---------- Meus pontos ----------
 // Só aparece o que a pessoa marcou. u: última captura ali {id, kg, h, m}
 const NOTAS=['Peixe mordendo','Mangue e raiz','Pedra','Água funda','Raso','Abrigo do vento','Bicho grande passou','Vista bonita','Voltar com outra maré','Voltar de noite'],PERTO=[14,45];
 const longe=(a,b)=>a.e!=b.e||a.e==0&&(a.s|0)!=(b.s|0)?1e9:Math.hypot(a.x-b.x,a.z-b.z);
 // p: {e, s, x, z (mundo do jogo), f (metros de fundo), h (hora do dia), m (maré)}. Marcar de novo no mesmo lugar troca a nota
 function marca(s,p,nota){const n=cl(nota|0,0,NOTAS.length-1),v=s.pontos.find(q=>longe(q,p)<PERTO[0]);if(v){v.n=n;return v}if(s.pontos.length>=LIM)return null;const q={e:p.e,s:p.s|0,x:+p.x.toFixed(1),z:+p.z.toFixed(1),f:+(+p.f||0).toFixed(1),h:+(+p.h||0).toFixed(1),m:p.m|0,n,u:null};if(s.ult&&longe(s.ult,q)<PERTO[1])q.u={id:s.ult.id,kg:s.ult.kg,h:s.ult.h,m:s.ult.m};s.pontos.unshift(q);return q}
 function pescou(s,o){s.ult=o;const p=s.pontos.map(q=>[longe(q,o),q]).filter(a=>a[0]<PERTO[1]).sort((a,b)=>a[0]-b[0])[0];if(p)p[1].u={id:o.id,kg:o.kg,h:o.h,m:o.m}}

 // ---------- Motivo antes da loja e balcão ----------
 const usa=(s,i)=>Math.min(cl(i|0,0,5),Number.isInteger(s.cl)?cl(s.cl,0,5):5),PK=[];
 // o maior peixe que cada classe de linha e vara segura com folga: a conta de PERFIL.classe, ao contrário
 const peixeDa=i=>{if(PK[i])return PK[i];let k=.1;while(k<900&&PERFIL.FORCA(k)<=.62*60*PERFIL.CLASSE[i])k*=1.02;return PK[i]=k<20?Math.round(k):Math.round(k/5)*5},ate=i=>'segura bem peixe de até uns '+peixeDa(i)+' kg';
 const kgs=k=>k<1?Math.round(k*1000)+' g':(k<10?k.toFixed(1).replace('.',',').replace(',0',''):Math.round(k))+' kg',mai=t=>t[0].toUpperCase()+t.slice(1),horas=h=>h<.95?Math.max(5,Math.round(h*12)*5)+' minutos':h<1.25?'uma hora':(Math.round(h*2)/2).toString().replace('.5',' horas e meia').replace(/^(\d+)$/,'$1 horas').replace(/^1 horas/,'uma hora');
 // um item só, e só por algo que a pessoa viveu. Devolve {aba, i, n, c, t} ou null
 function motivo(s,h=agora()){
  for(const f of s.fuga.filter(f=>f.n>0&&SP[f.sp]).slice(0,5)){const n=SP[f.sp].n+' de '+kgs(f.kg);
   if(/cortou/.test(f.m)&&!s.gear.aco)return{aba:'item',i:'aco',n:GEAR.aco.n,c:GEAR.aco.cost,t:n+' cortou a linha no dente. Com o líder de aço, dente não corta a ponta.'};
   const L=usa(s,s.line),V=usa(s,s.rod),q=PERFIL.classe(f.sp,f.kg);if(q<=Math.min(L,V)||!/estourou|puida|acabou|abriu|salto|raiz|torceu/.test(f.m))continue;
   // quem escolheu um conjunto mais leve já tem o que precisa: não é caso de loja
   const lin=L<=V,j=(lin?s.line:s.rod)+1;if(q<=(lin?s.line:s.rod)||j>5)continue;const A=lin?LINES:RODS;
   return{aba:lin?'linha':'vara',i:j,n:A[j].n,c:A[j].cost,t:n+(f.m=='acabou'?' levou o carretel inteiro. ':' foi mais forte que a '+(lin?'linha':'vara')+'. ')+(f.m=='acabou'&&lin?A[j].n+' traz '+PERFIL.CARRETEL[j]+' m, contra '+PERFIL.CARRETEL[s.line]+' m da sua.':'Com '+A[j].n.toLowerCase()+', ela '+ate(j)+((lin?V:L)<j?'; '+(lin?'a vara':'a linha')+' ainda fica em '+peixeDa(lin?V:L):'')+'.')}}
  // >>> dinheiro: motivos novos, pelos sinais susto, lento, bulha, mar e iscou (s.sinais, quantas vezes aconteceu; mar são horas): return{aba,i,n,c,t}. O primeiro que voltar é o que aparece. O da canoa (bulha) fica por último, lá embaixo
  const Z=s.sinais,falta=k=>!(s.vg&&s.vg[k])&&VENDE(VARAS[k]),oce=BOATS.findIndex(b=>b.f.reg=='oce');
  // quem já usa linha de fluorcarbono não ganha nada com a ponta: para ele vem logo a vara
  const flu=s.conj&&s.conj[s.cj]&&s.conj[s.cj].l==3;
  if(Z.susto>=3&&!s.gear.lider&&!flu)return{aba:'item',i:'lider',n:GEAR.lider.n,c:GEAR.lider.cost,t:'Três peixes vieram olhar e foram embora. Uma linha que aparece menos ajuda com os desconfiados.'};
  if(Z.susto>=(s.gear.lider?6:3)&&(s.gear.lider||flu)&&falta('leve'))return{aba:'vara',i:'leve',n:VARAS.leve.n,c:VARAS.leve.cost,t:(s.gear.lider?'Mais três':'Três')+' peixes vieram olhar e foram embora. Com a vara leve, a isca cai macia e fica mais quieta na água.'};
  if(Z.iscou>=3&&!s.gear.viveiro&&FB(s.boat).viveiro)return{aba:'item',i:'viveiro',n:GEAR.viveiro.n,c:GEAR.viveiro.cost,t:'Você já pôs três peixes vivos no anzol. No viveiro cabem '+FB(s.boat).viveiro+', vivos até a hora de usar.'};
  if(Z.lento>=4&&falta('fundo'))return{aba:'vara',i:'fundo',n:VARAS.fundo.n,c:VARAS.fundo.cost,t:'Quatro vezes a isca levou mais de 14 segundos até o fundo. A vara de fundo joga um chumbo que desce em metade do tempo.'};
  // quanto ela anda e bebe contra a traineira: testes/economia.js confere com a ficha
  const pes=[s.boat|0,...meus(s).sort((a,b)=>b-a)].find(b=>FB(b).reg=='pesado');
  if(Z.mar>=40&&!meus(s).includes(oce)&&VENDE(BOATS[oce])&&pes)return{aba:'barco',i:oce,n:BOATS[oce].n,c:BOATS[oce].cost,t:'Você já passou '+Math.floor(Z.mar/10)*10+' horas só viajando. A lancha oceânica faz o mesmo caminho em um '+(FB(oce).vel>3.5*FB(pes).vel?'quarto':'terço')+' do tempo e gasta '+(FB(oce).lkm>2*FB(pes).lkm?'mais que o dobro':'um pouco mais')+'.'};
  // <<< dinheiro
  const T=BALDE.tipo(s),k=(s.bcap|0)+1,N=BALDE.TIPOS[k];
  if(N&&FB(s.boat).guarda>=k&&(s.sinais.cheio!=null&&Math.abs(jogadas(s,h)-s.sinais.cheio)<72||s.balde.length>=T.un||BALDE.peso(s)>T.kg*.9))return{aba:'guardar',i:k,n:N.n,c:N.cost,t:'Não coube mais peixe '+T.de+'. '+N.n+' leva '+N.un+' peixes e '+N.kg+' kg, e o frescor dura '+(N.dura/T.dura>=1.8?Math.round(N.dura/T.dura)+' vezes mais':'mais')+'.'};
  if(!barcoMax(s)){const o={e:0,...CASA},p=s.pontos.filter(p=>!p.e).map(p=>[km(o,{e:0,x:p.x*5,z:p.z*5}),p]).sort((a,b)=>b[0]-a[0])[0];if(p&&p[0]>7)return{aba:'barco',i:1,n:BOATS[1].n,c:BOATS[1].cost,t:'O ponto “'+NOTAS[p[1].n]+'” fica a '+Math.round(p[0])+' km do Rocio. Remando são '+horas(passos(p[0],s.boat|0)[0].h)+'; com a voadeira, '+horas(passos(p[0],1)[1].h)+'.'}}
  for(const c of Object.keys(s.merc).filter(c=>c.startsWith('o:')).map(c=>[s.merc[c].t,c.slice(2)]).sort((a,b)=>b[0]-a[0]).slice(0,8)){const p=SP[c[1]];if(!p||s.album[p.id])continue;
   if(p.modo=='armadilha'&&!s.gear.covo)return{aba:'item',i:'covo',n:GEAR.covo.n,c:GEAR.covo.cost,t:p.n+' passou no visor, mas não morde anzol. O covo pega.'};
   if(p.modo!='pesca'&&p.modo!='solta')continue;if(p.fundo&&!s.gear.fundo)return{aba:'item',i:'fundo',n:GEAR.fundo.n,c:GEAR.fundo.cost,t:p.n+' passou na câmera, no fundo. Só este equipamento desce o anzol até lá.'};
   if(!p.b.some(b=>b=='minhoca'||s.baits[b]>0)){const b=p.b.find(b=>BAITS[b].cost);if(b)return{aba:'isca',i:b,n:BAITS[b].n,c:BAITS[b].cost,t:p.n+' passou no visor e ainda não veio na linha. '+BAITS[b].n+' é do gosto dele.'}}}
  const ca=BOATS.findIndex(b=>b.f.ruido<1);if(s.sinais.bulha>=3&&!meus(s).includes(ca)&&VENDE(BOATS[ca]))return{aba:'barco',i:ca,n:BOATS[ca].n,c:BOATS[ca].cost,t:'Três vezes o peixe foi embora logo que você chegou. A canoa não faz esse barulho.'};
  return null}
 const CASA={x:0,z:0};
 // o maior peixe que costuma passar num lugar: só um em cada dez é maior
 const GR=[];function grande(e){if(GR[e])return GR[e];const L=ESPECIES.naAgua({env:e,noite:false,fundo:e==6,modos:['pesca']}).map(([p,w])=>[ESPECIES.peso(p,.7),w]).sort((a,b)=>a[0]-b[0]);let t=L.reduce((a,b)=>a+b[1],0)*.9;for(const[k,w]of L)if((t-=w)<=0)return GR[e]=k;return GR[e]=1}
 // qual peça segura o conjunto hoje, pela conta de verdade do jogo. Devolve {q, t}. O texto só cita peixe que a pessoa já perdeu ali
 function limita(s){const c=s.conj&&s.conj[s.cj],pv=c?(typeof c.v=='string'?VARAS:RODS)[c.v].f:5,pl=c?LINES[c.l].f:5,L=Math.min(usa(s,s.line),pl),V=Math.min(usa(s,s.rod),pv),T=BALDE.tipo(s),m=Math.min(L,V),fu=s.fuga.slice(0,3).filter(f=>f.n>0&&f.e==s.env&&SP[f.sp]&&PERFIL.classe(f.sp,f.kg)>m).map(f=>f.kg),g=Math.max(grande(s.env),...fu),leve=V<usa(s,s.rod)&&V<=L?' A vara que está na mão não passa da força '+pv+'.':L<usa(s,s.line)&&L<=V?' A linha que está na mão não passa da força '+pl+'.':Number.isInteger(s.cl)&&s.cl<Math.max(s.line,s.rod)?' Você escolheu um conjunto mais leve em Tralha.':'';   // a força é da pessoa, mas quem segura é a peça do conjunto
  if(peixeDa(m)<g||Math.abs(L-V)>1)return{q:L<=V?'linha':'vara',t:(L==V?'Hoje quem limita são a linha e a vara: o conjunto ':'Hoje quem limita é a '+(L<=V?'linha':'vara')+': ela ')+ate(m)+(peixeDa(m)<g?fu.length&&g==Math.max(...fu)?', e aqui você já perdeu um de '+kgs(g):', pouco para esta região':', e a '+(L<=V?'vara':'linha')+' aguenta mais que isso')+'.'+leve};
  if(BALDE.nivel(s)<4&&(T.kg<g*3||T.un<=5))return{q:'balde',t:'Linha e vara dão conta daqui. Quem limita é '+T.o+': cabem '+T.un+' peixes e '+T.kg+' kg por saída.'};
  const b=barcoMax(s),j=TRONCO.find(i=>FB(i).vai>b),e=j?ENVS.findIndex(e=>e.boat>b&&e.boat<=FB(j).vai):-1;if(e>=0)return{q:'barco',t:'Linha, vara e '+T.n.toLowerCase()+' dão conta daqui. Quem limita é o barco: para '+ENVS[e].n+' precisa do barco '+BOATS[j].n+'.'};
  if(L!=V)return{q:L<V?'linha':'vara',t:'Hoje quem limita é a '+(L<V?'linha':'vara')+': ela '+ate(m)+'.'+leve};
  return{q:'',t:'Nada no conjunto limita aqui: linha, vara, '+T.n.toLowerCase()+' e barco dão conta.'+leve}}
 // o que cada item muda na prática, em uma linha
 function pratica(q,i){const da='Dá conta de peixe de até uns '+peixeDa(i)+' kg';if(q=='vara')return da+(i?', e recolhe '+Math.round((PERFIL.MANIVELA[i]-1)*100)+'% mais rápido que no começo.':'.');if(q=='linha')return da+', com '+PERFIL.CARRETEL[i]+' m no carretel.';
  if(q=='barco'){if(FB(i).remo)return'Viaja de graça e entra no mangue e no raso, onde os outros encalham.';const p=passos(21,i)[1];return'Do Rocio a Antonina em '+horas(p.h)+', com '+p.c+' moedas de combustível. Precisa de água funda: para o mangue, leve o bote.'}
  return''}

 // ---------- Save ----------
 const obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};
 function conserta(s,sp){const n0=k=>s[k]=num(s[k])&&s[k]>0?s[k]:0;['fiado','pulo'].forEach(n0);s.fiado=Math.min(Math.round(s.fiado),Math.max(...BOATS.map(b=>b.f.teto)));s.troco=num(s.troco)&&s.troco>=0&&s.troco<1?s.troco:0;
  s.pontos=(Array.isArray(s.pontos)?s.pontos:[]).filter(p=>p&&num(p.x)&&num(p.z)&&ENVS[p.e]).slice(0,LIM);for(const p of s.pontos){p.s=cl(p.s|0,0,3);p.n=cl(p.n|0,0,NOTAS.length-1);p.f=num(p.f)?p.f:9;p.h=num(p.h)?cl(p.h,0,24):0;p.m=cl(p.m|0,-1,1);if(!p.u||!sp[p.u.id]||!num(p.u.kg)||!num(p.u.h))p.u=null}
  s.merc=obj(s.merc);for(const k in s.merc){const q=s.merc[k];if(!q||!num(q.u)||!num(q.t)||q.u<=0||!sp[k]&&!/^[eogcrk]:/.test(k))delete s.merc[k]}
  const E=obj(s.enco);s.enco={l:(Array.isArray(E.l)?E.l:[]).filter(o=>o&&sp[o.id]&&ENVS[o.e]&&[o.n,o.f,o.q,o.ate,o.paga].every(num)&&o.n>0&&o.f>=0&&o.paga>0).slice(0,3),p:num(E.p)?E.p:0};
  const r=obj(s.rend);s.rend={};for(const k of'veox')s.rend[k]=num(r[k])&&r[k]>0?r[k]:0;const t=obj(s.torn);s.torn={n:cl(t.n|0,0,NR-1),p:num(t.p)?Math.max(0,t.p):0,r:num(t.r)?Math.max(0,t.r):0};s.sinais=obj(s.sinais);if(!num(s.sinais.cheio))delete s.sinais.cheio;for(const k of['susto','lento','bulha','mar','iscou'])if(!num(s.sinais[k])||s.sinais[k]<0)delete s.sinais[k];
  if(!s.ult||!sp[s.ult.id]||![s.ult.x,s.ult.z,s.ult.kg,s.ult.h].every(num))s.ult=null;return s}
 const NOVO=()=>({pontos:[],merc:{},enco:{l:[],p:0},fiado:0,troco:0,pulo:0,rend:{v:0,e:0,o:0,x:0},torn:{n:0,p:0,r:0},sinais:{},ult:null});

 // ---------- Tela ----------
 // via: viagem já paga, esperando a tela escurecer. vez: a que está sendo escolhida. alvo: ponto marcado para onde se vai
 let via=null,vez=null,alvo=null,indo=null,abaM='missoes',ultima='',roda=0;
 const real=v=>v/BAIA.ESCALA,mar=e=>!!TIDE[ENVS[e].id],MARE={'-1':'maré vazando',0:'maré parada',1:'maré enchendo'},relogio=h=>{h=((h%24)+24)%24;const m=Math.floor(h*6)*10;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 // sem o mapa de verdade, cada lugar da baía é um cenário à parte, com o zero no começo dele
 const zero=()=>S.env||MARGEM.on?[0,0]:MARGEM.de(MARGEM.SPOT[S.spot]);
 const aqui=()=>({e:S.env,s:MARGEM.on?MARGEM.qual(real(OFF.x),real(OFF.z)):S.env?0:S.spot,x:OFF.x+zero()[0],z:OFF.z+zero()[1],f:S.env||!MARGEM.on?PESCA.fundo(0,0):MARGEM.fundo(0,0),h:S.hour,m:mar(S.env)?Math.abs(tide.cur)<.18?0:tide.cur>0?1:-1:0});
 const metros=p=>({e:p.e,x:real(p.x),z:real(p.z)}),porto=i=>{const p=BAIA.PARTIDA[MARGEM.SPOT[i]];return{e:0,x:p[0],z:p[1]}},onde=()=>S.env||MARGEM.on?metros(aqui()):porto(S.spot);
 const nomeDe=p=>p.e?ENVS[p.e].n:SPOTS[p.s].n.split(',')[0],kgp=p=>SP[p.u.id].n+' de '+kgT(p.u.kg),falaPonto=p=>nomeDe(p)+(p.f<400?', '+(p.f<10?p.f.toFixed(1).replace('.',','):Math.round(p.f))+' m de fundo':'')+'. '+(p.u?'Último peixe: '+kgp(p)+', às '+relogio(p.u.h)+(mar(p.e)?', '+MARE[p.u.m]:'')+'.':(p.novo?'Agora são ':'Marcado às ')+relogio(p.h)+(mar(p.e)?', '+MARE[p.m]:'')+', sem peixe daqui ainda.');

 // peixe que acabou de subir
 // uma coisa que a pessoa viveu e que pode virar motivo na loja (motivo). Sem o líder, susto para no 3: a vara leve só vem depois de mais três
 function sinal(k){if(G.prova)return;const Z=S.sinais;Z[k]=Math.min((Z[k]||0)+1,k=='susto'&&!S.gear.lider?3:99)}
 function fisgou(o){if(o.item||o.treino)return;pescou(S,{...aqui(),id:o.sp.id,kg:+(+o.kg).toPrecision(3)});if(!VIDA.destino(o.sp).solta&&!BALDE.cabe(S,o.kg))S.sinais.cheio=+jogadas(S).toFixed(1);const c=recaptura(S,o.fuga,S.env);if(c){o.reg=c;ultima=o.sp.n+' que voltou depois de escapar: '+fmt(c)+' moedas.'}}
 const valeSolto=o=>o.ft&&!o.item&&!o.treino&&!o.dado&&(o.sp.modo=='pesca'||o.sp.modo=='solta')?esporte(S,o.sp,o.q,S.env,agora(),o.cb||1):0;
 function solto(o){if(!valeSolto(o))return;const r=devolve(S,o.sp,o.q,S.env,agora(),o.cb||1);SND.coin();toast('Fotografado e devolvido: '+fmt(r.c)+' moedas. '+(r.fim?'Rodada de cinco: '+r.p+' pontos'+(r.rec?r.antes?', seu novo recorde. Mais ':'. Mais ':', seu recorde é '+S.torn.r+'. Mais ')+fmt(r.b)+' moedas.':'Rodada: '+r.n+' de '+NR+'.'),r.fim?'hot':'')}
 function fotografou(sp,boa){const c=pesquisa(S,sp,S.env,agora(),boa);if(c){ultima=sp.n+', pelo visor: '+fmt(c)+' moedas.';SND.coin();hud();save()}return c}
 // há alguém jogando? Se em 3 minutos a pessoa não olhou para outro lado, não mexeu na vara nem no barco, o que passa não rende: moeda parada não existe
 let vivo=-1e9,ant='';function presenca(){const L=FP.look,k=[L.base+L.ty,L.tp||0,G.vx||0,G.vy||0].map(v=>v.toFixed(1)).join()+(G.held?1:0)+(NAV.vel>.35?1:0)+(/^(charge|fight|mao|covo)$/.test(G.st)?G.st:'');if(k!=ant){ant=k;vivo=G.t}}
 const ha=()=>G.t-vivo<180;
 // bicho grande visto com calma. Sem aviso na tela: as moedas entram e a aba Caminhos conta
 const bandos={};function viu(b,d){if(!ha()||doBando(bandos,b.id,G.t))return;const c=avista(S,b.id,b.L||4,d,CENAS.quieto,NAV.vel>.35,S.env,agora());if(c){ultima=(SP[b.id]||{n:nomeG(b.id)}).n+(d<respeito(b.L||4)?', perto demais':', de longe e com calma')+': '+fmt(c)+' moedas.';SND.coin();save()}}
 const nomeG=id=>(VIDA.GIG.find(g=>g.id==id)||{n:'Bicho grande'}).n;
 function cena(id,tam){if(CENAS.quieto<.3||!ha())return;const c=presencia(S,id,tam,S.env,agora());if(c){ultima='Acontecimento no mar: '+fmt(c)+' moedas.';if(typeof COLOSSO=='undefined'||!COLOSSO.o)SND.coin();/* o cerco paga calado */save()}}
 const ajuda=(v,e=S.env)=>recebe(S,apoio(v,e),'x');
 // andar a motor por conta própria gasta igual: a conta corre devagar e nunca para o barco
 let gota=0;function motor(){const a=typeof NAV!='undefined'&&NAV.andou;if(!num(a))return;const d=a-roda;roda=a;if(!(d>0)||FB().remo||G.prova)return;gota+=d/BAIA.ESCALA/1000*FB().lkm*MOEDA;const c=Math.floor(gota);if(c<1)return;gota-=c;const p=Math.min(c,S.coins);S.coins-=p;deve(S,S.boat,c-p)}

 // ---------- Viagem ----------
 const seta3=n=>{const c=mk(15,11),x=c.getContext('2d');if(!n){x.fillStyle='#8a5a34';for(let i=0;i<11;i++)x.fillRect(i+1,9-i*.8|0,2,2);x.fillStyle='#ff5d4a';x.fillRect(0,6,5,4);return c}for(let k=0;k<3;k++)for(let y=0;y<9;y++){const d=4-Math.abs(4-y);x.fillStyle=k<n?['#4fbf67','#ffd23f','#ff5d4a'][n-1]:'#b4cfc2';x.fillRect(k*4+d*.6|0,y+1,3,1)}return c};
 function segura(i,sp){if(via)return false;alvo=indo;indo=null;motor();const s=sp===undefined?S.spot:sp,pa=alvo?metros(alvo):i?{e:i,x:0,z:0}:porto(s),de=onde();if(!G.modal||G.prova||km(de,pa)<.3)return false;vez={i,sp,ini:arguments[2],pa,de,nome:alvo?'“'+NOTAS[alvo.n]+'”':i?ENVS[i].n:SPOTS[s].n};SND.click();G.modal='viagem';$('#body').scrollTop=0;render();$('#shut').focus({preventScroll:true});return true}
 function escolhe(o){const v=vez;if(!v||via)return;vez=null;via={...o,i:v.i};if(o.c)SND.coin();else SND.click();travel(v.i,v.sp,v.ini)}
 function trocaBarco(i){S.boat=i;if(FP.ok)FP.setBoat();G.bail=0;BT=boatSprite(i,mix(E.w[0],E.w[1],.25));MANT={};NAV.reset();LOOSE.reset()}
 // dentro da tela escura: cobra e anda o relógio, o tempo, a maré e o frescor. Tudo entra no save junto com a chegada: fechar antes disso não cobra nem viaja
 function navega(){const o=via;if(!o)return;cobra(S,o);if(o.b!=S.boat){trocaBarco(o.b);if(!o.i&&!alvo)S.pos=MARGEM.comeco(S.spot)}BALDE.passa(S,agora(),BALDE.calor(ENVS[S.env].id,S.hour));const h=o.h;for(let s=h*330/24;s>0;s-=90)CLIMA.step(Math.min(90,s)/CLIMA.vel);S.pulo+=h;S.hour=(S.hour+h)%24;S.moon=(S.moon+h/24*1.3)%29.53;CLIMA.sinc(S.hour);CLIMA.pega();BALDE.passa(S,agora(),BALDE.calor(ENVS[S.env].id,S.hour))}
 // antes de carregar o mapa: ir a um ponto marcado é a mesma viagem, com outra chegada
 const poe=()=>{if(!alvo||alvo.e)return false;S.pos=[alvo.x,alvo.z,S.pos?S.pos[2]:0];return true};
 function chegou(){const a=alvo;alvo=null;via=null;if(a&&(a.e||!MARGEM.on)&&FB().remo){const z=zero();NAV.poe(a.x-z[0],a.z-z[1],0)}}
 function painel(B,ti){const v=vez;if(!v){G.modal='mapa';render();return}const r=rotas(S,v.de,v.pa),b=BOATS[S.boat].n;ti.textContent='Ir para '+v.nome;
  B.append(el('p','','São '+(r.km<10?r.km.toFixed(1).replace('.',','):Math.round(r.km))+' km. Agora são '+relogio(S.hour)+'. Você tem '+fmt(S.coins)+' moedas'+(S.fiado?' e '+fmt(S.fiado)+' fiadas':'')+'.'+(alvo&&!alvo.e&&!FB().remo&&BAIA.pronto&&alvo.f<3.4?' O ponto é raso para este barco: ele para na água funda mais perto.':'')));
  const cr=r.l[1]&&r.l[1].b?r.l[1]:r.l[0],bom=cr.ok?cr:r.l.find(o=>o.ok);
  for(const o of r.l){const h=S.hour+o.h,outro=o.b!=S.boat,dia=Math.floor(h/24),nada=!o.ok,L=S.enco.l.filter(e=>e.e==v.pa.e&&e.ate<agora()+o.h);
   const t=(o.l?o.n:o.terra?(o.b?'Canoa':'Bote')+' na carreta':outro?'Deixar o barco '+b+' e ir de bote':'Remando')+', '+(o.c?fmt(o.c)+(o.c==1?' moeda':' moedas'):'de graça');
   row(show(seta3(o.l?o.k+1:0),3),'<b>'+t+'</b><p>Chega às '+relogio(h)+(dia?dia==1?' de amanhã':', '+dia+' dias depois':'')+', em '+horas(o.h)+'.'+(o.fiado?' Faltam '+fmt(o.fiado)+': ficam fiadas, sem juros, até a próxima venda.':'')+(o.k==1&&o.l?' É onde o motor gasta menos.':'')+(L.length?' A encomenda daqui vence antes.':'')+'</p>',nada?'Faltam '+fmt(o.c-S.coins):'Ir',()=>escolhe(o),nada,o==bom,o==bom)}
  const E0=encomendas(S).filter(e=>e.e==v.pa.e);if(E0.length)B.append(el('p','','<b>Encomendas de lá:</b> '+E0.map(pedido).join('; ')+'.'));
  const n=S.balde.length;if(n)B.append(el('p','',n==1?'Há um peixe '+BALDE.tipo(S).de+': ele perde frescor na viagem.':'Há '+n+' peixes '+BALDE.tipo(S).de+': eles perdem frescor na viagem.'));
  const c=el('button','','Ficar aqui');c.onclick=()=>{SND.click();vez=alvo=null;G.modal='mapa';render()};B.append(c)}

 // ---------- Meus pontos ----------
 const bandeira=n=>{const c=mk(11,13),x=c.getContext('2d');x.fillStyle=INK;x.fillRect(1,0,2,13);x.fillRect(3,0,8,8);x.fillStyle='#ffd23f';x.fillRect(3,1,7,6);x.fillStyle='#e8a52a';x.fillRect(3,6,7,1);return c};
 function linhaMarcar(){const p=aqui(),v=S.pontos.find(q=>longe(q,p)<PERTO[0]);row(show(bandeira(),3),'<b>'+(v?'Você marcou aqui: '+NOTAS[v.n]:'Marcar este lugar')+'</b><p>'+(S.pontos.length>=LIM&&!v?'Sua lista já tem '+LIM+' pontos. Apague um no mapa.':falaPonto(v||{...p,novo:1,u:S.ult&&longe(S.ult,p)<PERTO[1]?S.ult:null}))+'</p>',v?'Mudar a nota':'Marcar',()=>{SND.click();G.modal='ponto';render()},S.pontos.length>=LIM&&!v,!!v)}
 function escolheNota(B,ti){ti.textContent='Marcar este lugar';const p=aqui();B.append(el('p','',falaPonto({...p,novo:1,u:S.ult&&longe(S.ult,p)<PERTO[1]?S.ult:null})+' Escolha uma nota:'));const g=el('div','notas');NOTAS.forEach((n,i)=>{const b=el('button',i?'':'go',n);b.onclick=()=>{marca(S,p,i);SND.toc?SND.toc(.8):SND.click();save();close_()};g.append(b)});B.append(g)}
 function pinos(w,em,todos){S.pontos.forEach((p,i)=>{if(p.e)return;const[x,y]=em(real(p.x),real(p.z));if(x<1||x>99||y<2||y>98)return;const b=el('button','pin pt','<i></i><span>'+(i+1)+'</span>');b.style.left=x+'%';b.style.top=y+'%';b.title=NOTAS[p.n];b.setAttribute('aria-label','Ponto '+(i+1)+': '+NOTAS[p.n]);b.onclick=()=>{const l=$('#pto'+i);if(l){SND.click();l.scrollIntoView({block:'center'});const q=l.querySelector('button');q&&q.focus({preventScroll:true})}};w.append(b)})}
 function vaiPonto(p){indo=p;travel(p.e,p.e?undefined:p.s)}
 function lista(B){B.append(el('p','','<b>Meus pontos'+(S.pontos.length?', '+S.pontos.length+' de '+LIM:'')+'</b>'));if(G.st=='idle'||G.st=='sink')linhaMarcar();const p0=aqui();
  S.pontos.forEach((p,i)=>{const c=longe(p,p0)<PERTO[0],pd=pode(S,p.e,S.boat)&&(p.e||S.lv>=SPOTS[p.s].lv);const r=row(el('div','num',i+1),'<b>'+NOTAS[p.n]+'</b><p>'+falaPonto(p)+'</p>',c?'Você está aqui':pd?'Ir':'Este barco não vai',()=>vaiPonto(p),c||!pd,c);r.id='pto'+i;const d=el('button','','Apagar');d.onclick=()=>{SND.click();S.pontos.splice(S.pontos.indexOf(p),1);save();render()};const g=el('div','dois');g.append(r.lastChild,d);r.append(g)})}

 // ---------- Mercado e encomendas ----------
 const pedido=o=>SP[o.id].n+', '+(o.k=='kg'?kgT(o.n):o.n+(o.n==1?' unidade':' unidades'));
 function encs(B){const L=encomendas(S);BALDE.passa(S,agora(),BALDE.calor(E.id,S.hour));B.append(el('p','','<b>Encomendas.</b> Pagam mais que a venda comum. O prazo só corre enquanto você joga, e deixar passar não custa nada.'));
  for(const o of L){const sp=SP[o.id],n=serve(S,o).length,a=aviso(S,o),h=o.ate-agora();row(show(VIDA.sabe(sp)?sprite(sp,26)[0].cv:silhouette(sprite(sp,26)[0].cv,'#5f7d86'),1.6),'<b>'+pedido(o)+': '+fmt(o.paga)+' moedas</b><p>'+ENVS[o.e].n+', com frescor de '+Math.round(o.q*100)+'% para cima. Vale por mais '+Math.round(h)+' horas do jogo, uns '+Math.max(1,Math.round(h*330/24/60))+' minutos jogando.</p>'+(a?'<p class="av">'+a+'</p>':'')+(o.f?meter('Entregue: '+(o.k=='kg'?kgT(o.f)+' de '+kgT(o.n):o.f+' de '+o.n),o.f/o.n):''),n?'Entregar '+n:'Nada para entregar',()=>{const r=entrega(S,o);if(!r.n)return;SND.coin();toast(r.fim?'Encomenda completa: '+fmt(r.c)+' moedas.':'Entregue: '+fmt(r.c)+' moedas. Falta o resto.','hot');save();render();dock()},!n,!!n,!!n)}}
 function mercado(B){encs(B);const l=Object.keys(S.merc).filter(k=>SP[k]).map(k=>[k,cotacao(S,k)]).filter(c=>c[1]<.975).sort((a,b)=>a[1]-b[1]).slice(0,12);B.append(el('p','','<b>Cotação.</b> Vender muito da mesma espécie abaixa o preço dela, nunca abaixo de '+Math.round(M.chao*100)+'% do cheio. Ele volta com os dias do jogo.'+(l.length?'':' Hoje tudo está com o preço cheio.')));
  for(const[id,v]of l){const u=cheio(S,id),t=Math.ceil(Math.log2(u/M.livre)*M.volta/24);row(show(sprite(SP[id],26)[0].cv,1.6),'<b>'+SP[id].n+'</b>'+meter(Math.round(v*100)+'% do preço cheio. Volta em uns '+t+(t==1?' dia':' dias')+' do jogo.',v))}}
 const fala=id=>{const v=cotacao(S,id);return(v<.975?' Já se vendeu bastante deste: paga '+Math.round(v*100)+'%.':'')+(S.enco.l.some(o=>o.id==id)?' Há encomenda dele em Mercado.':'')};
 const recado=()=>(S.enco.l.some(o=>serve(S,o).length)?' Há peixe aqui que serve para uma encomenda, que paga mais: veja em Mercado.':'')+(S.fiado?' Saem '+fmt(S.fiado)+' moedas do combustível fiado.':'');

 // ---------- Loja: motivo e balcão ----------
 const casco=i=>{const b=boatSprite(i,'#2f7f9a'),c=mk(b.w,b.h),x=c.getContext('2d');x.drawImage(b.back,0,0);x.drawImage(b.front,0,0);const s=show(c,1),l=innerWidth<560?72:110;s.style.width=l+'px';s.style.height=b.h*l/b.w+'px';return s};
 function topo(B){motor();const m=motivo(S);if(m){const r=row(m.aba=='barco'?casco(m.i):show(m.aba=='vara'?rodIcon(m.i):m.aba=='linha'?lineIcon(m.i):icon(m.aba=='guardar'?'balde':GEAR[m.i]?.ic||m.i),m.aba=='vara'||m.aba=='linha'?3:4),'<b>Ideia para a próxima saída: '+m.n+'</b><p>'+m.t+'</p>',tab.loja==m.aba?'':'Ver, '+fmt(m.c),()=>{SND.click();tab.loja=m.aba;$('#body').scrollTop=0;render()},false,true,true);r.classList.add('motivo')}
  if(tab.loja!='mercado')B.append(el('p','balcao',limita(S).t))}

 // ---------- Missões: encomendas e caminhos ----------
 const CAMI=[['v','moeda','Venda','Balde, encomendas e mercado. Espécie variada mantém o preço alto.'],['e','aquario','Pesca esportiva','Tire a foto com o peixe na mão e depois solte. Vale também para o que não se vende. Peixe maior e sequência pagam mais.'],['o','visor','Observação e pesquisa','Fotografe pelo visor quando o bicho para e brilha. Fique quieto quando passar bicho grande: de longe e com calma paga mais. Peixe que escapou e voltou também rende registro.'],['x','missao','Exploração e apoio','Contratos do boletim, socorro, rede e carga à deriva, baús.']];
 function caminhos(B){const m=Math.max(1,...CAMI.map(c=>S.rend[c[0]]));for(const[k,ic,n,t]of CAMI)row(show(icon(ic),4),'<b>'+n+': '+fmt(S.rend[k])+' moedas</b><p>'+t+'</p>'+meter('',S.rend[k]/m).replace('<p></p>',''));
  const T=S.torn;B.append(el('p','','<b>Rodada contra você mesmo.</b> Cinco peixes fotografados e devolvidos fazem uma rodada, sem prazo. '+(T.n?'Nesta, '+T.n+' de '+NR+', com '+T.p+' pontos. ':'')+(T.r?'Seu recorde é '+T.r+' pontos.':'Ainda sem recorde.')));if(ultima)B.append(el('p','','<b>Última anotação.</b> '+ultima));B.append(el('p','','O que você ganhou antes desta aba não entra na soma. Os quatro caminhos rendem parecido: escolha pelo que dá gosto.'))}
 // devolve true quando a aba não é a de missões, que continua em jogo.js
 function missoes(B){tabs([['missoes','Missões'],['encomendas','Encomendas'],['caminhos','Caminhos']],abaM,v=>abaM=v);if(abaM=='missoes')return false;(abaM=='encomendas'?encs:caminhos)(B);return true}

 // ---------- Setas do teclado e do controle remoto nos menus ----------
 // foi: onde estava o foco. Comprar redesenha a lista e apaga o botão: a próxima seta continua dali
 let foi=null;
 function seta(x,y){const L=[...document.querySelectorAll('#sheet button')].filter(b=>!b.disabled&&b.offsetWidth),a=L.includes(document.activeElement)?document.activeElement:null,c=b=>{const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width/2]};if(!L.length)return;
  // o botão escolhido saiu da tela porque a lista rolou: a seta contrária traz ele de volta antes de sair dele
  if(a&&y&&a.closest('#body')){const r=a.getBoundingClientRect(),b=$('#body').getBoundingClientRect(),t=$('#tabs').getBoundingClientRect();if(y<0?r.top<Math.max(b.top,t.bottom):r.bottom>b.bottom){$('#body').scrollTop+=y<0?Math.max(-170,r.top-Math.max(b.top,t.bottom)-90):Math.min(170,r.bottom-b.bottom+20);return}}
  let me=null,q=1e9;const onde=G.modal+tab.loja+abaM,v=!a&&foi&&foi.o==onde?foi.c:null;
  if(!a&&!v||a&&a.id=='shut'&&y>0){me=L.find(b=>b.closest('#body')&&b.classList.contains('go'))||L.find(b=>b.closest('#body'))||L[0];if(me==a)me=null}
  else{const[X,Y,W2]=v||c(a);for(const b of L){if(b==a)continue;const[p,t,w2]=c(b),d=(p-X)*x+(t-Y)*y,l=x?Math.abs(t-Y):Math.max(0,Math.abs(p-X)-W2-w2);if(d<6)continue;const k=d+l*(x?2.5:.6);if(k<q){q=k;me=b}}}
  if(me){me.focus({preventScroll:true});me.scrollIntoView({block:'nearest'});const B=$('#body'),r=me.closest('.row');if(r&&B.contains(r))r.scrollIntoView({block:'nearest'});foi={o:onde,c:c(me)}}else if(y)$('#body').scrollTop+=y*170}
 if(typeof document!='undefined'){const s=document.createElement('style');s.textContent=`#shut{flex:none}.notas{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.notas button{min-height:52px;font-size:21px}.num{min-width:40px;height:40px;display:grid;place-items:center;background:var(--sun);box-shadow:0 0 0 3px var(--k);font-size:23px;margin:3px}.dois{display:grid;gap:4px}
#body .pin.pt{padding:0;transform:translate(-3px,-100%);min-height:34px;min-width:30px;align-items:flex-start;z-index:1}#body .pin.pt i{display:none}#body .pin.pt span{background:var(--sun);color:var(--k);text-shadow:none;padding:0 6px;font-size:17px;line-height:21px;box-shadow:0 0 0 2px var(--k);margin-left:3px;position:relative}#body .pin.pt span::before{content:"";position:absolute;left:-3px;top:-2px;width:3px;height:36px;background:var(--k)}
.balcao{background:#fff;padding:8px 12px!important;border-left:6px solid var(--sea)}#body .av{color:#a33b16}#sheet button:focus-visible{outline:4px solid var(--sun);outline-offset:3px;position:relative;z-index:2}
@media(max-width:560px){.dois{grid-column:1/-1;grid-template-columns:2fr 1fr}#body .dois button{grid-column:auto}.notas{grid-template-columns:1fr 1fr}.notas button{font-size:18px;padding-inline:6px}}
@media(min-width:1600px) and (min-height:850px){#sheet{zoom:1.45}#visor{max-width:57vh!important}}`;document.head.append(s);
  addEventListener('keydown',e=>{const k={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!k||!G.modal||G.modal=='card'||e.target.matches&&e.target.matches('textarea,input,select')||$('#sheet').hidden)return;e.preventDefault();seta(...k)})}

 const T=typeof document=='undefined'?{}:{aqui,sinal,fisgou,valeSolto,solto,fotografou,viu,cena,presenca,ha,ajuda,motor,segura,navega,poe,chegou,painel,escolheNota,linhaMarcar,pinos,lista,mercado,encs,fala,recado,topo,missoes,seta,get vez(){return vez},get ultima(){return ultima},set aba(v){abaM=v}};
 return Object.assign(T,{M,ME,MO,MG,MR,P,KM,REG,PASSO,LIM,NOTAS,NR,ref,agora,jogadas,barcoMax,pode,area,cheio,cotacao,quanto,recebe,vende,encomendas,novaEncomenda,serve,entrega,aviso,km,passos,rotas,cobra,valeEsporte,esporte,devolve,pesquisa,recaptura,respeito,avista,doBando,presencia,apoio,marca,pescou,usa,peixeDa,motivo,grande,limita,pratica,horas,conserta,NOVO})})();
if(typeof module!='undefined')module.exports=ECON;
