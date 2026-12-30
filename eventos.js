// Diretor de eventos (EVENTOS): os 48 acontecimentos do mar, quando e onde cada um pode aparecer, e quem decide a hora.
// Não usa tela: o mesmo código roda no jogo e na simulação de 1.000 horas (testes/eventos.js). Quem mostra é cenas.js.
// Tempos das fases: "cenas" e "cena_s" de docs/eventos.json. h: horas de jogo, em média, entre dois iguais quando o lugar e a hora servem.
const EVENTOS=(()=>{
 const FASE=['sinal','aproximacao','auge','consequencia','calma'],SAL=[0,1,4,5,6,7,8,9,10,11,12,13,14,17],MAR_ABERTO=[4,5,6,7,8,9,10,11,12,13,14,15,16,17];
 // baleia-jubarte: meses em que ela passa por cada lugar (1 a 12). Época aproximada: a do Brasil é a do inverno e da primavera; as outras seguem a migração conhecida
 const JUB={4:[7,8,9,10,11],5:[7,8,9,10,11],6:[7,8,9,10,11],7:[6,7,8,9,10,11],8:[1,2,3,4],9:[6,7,8,9,10,11],11:[7,8,9,10],12:[12,1,2,3,4],13:[1,2,3],14:[5,6,7,8,9],16:[12,1,2,3],17:[6,7,8,9,10,11]};
 const dia=c=>c.hora>5.6&&c.hora<18.6,noite=c=>c.hora>19||c.hora<5,abre=(a,b,x)=>x>=a&&x<=b,jub=c=>(JUB[c.env]||[]).includes(c.mes),quente=c=>c.env<14&&c.env!=9||c.env==17,verao=c=>[14,15,8,10,13,12].includes(c.env)?abre(5,10,c.mes):c.mes>=10||c.mes<=4;
 // so: quais espécies ficam mais fáceis (x vezes). k: o resto dos peixes. Um número por fase; no singular vale do sinal até a consequência
 const nome=(...l)=>{const r=new RegExp(l.join('|'),'i');return sp=>r.test(sp.n)||r.test(sp.jid||'')},peq=sp=>(sp.cm?sp.cm[0]:40)<32,pred=sp=>['foguete','acrobata','trem','cardume'].includes(sp.briga)&&(sp.cm?sp.cm[0]:0)>40,raso=sp=>sp.pr&&(sp.pr[0]||0)<30;
 const T=[
  // id, nome, tamanho, h, segundos por fase, onde, quando, o que faz com a pesca
  ['cardume-fervendo','Cardume fervendo','p',.3,[12,13,30,12,13],SAL,c=>c.vento<9,{k:[1.2,1.6,1.8,1.3,1],so:pred,x:2.6}],
  ['bola-de-sardinhas','Bola de sardinhas','m',2.6,0,[5,7,9,10,12,13,17],c=>dia(c)&&c.vento<10,{k:[1.2,1.5,1.6,1.2,1],so:pred,x:3.4}],
  ['aves-mergulhando','Aves mergulhando','p',.4,[12,12,30,10,10],[4,5,7,8,9,10,11,12,13,14,17],c=>dia(c)&&c.chuva<.5&&c.vento<11,{k:[1.3,1.5,1.6,1.2,1],so:sp=>peq(sp)||pred(sp),x:1.8}],
  ['peixes-voadores','Peixes-voadores','p',.35,[3,3,7,2,3],[4,5,6,8,11,12],c=>dia(c)&&c.prof>25,{k:1,so:nome('dourado','voador','agulh','cavala','coryphaena'),x:2}],
  ['tubarao-rouba-peixe-fisgado','Tubarão rouba o peixe','m',0,[3,5,3,10,15],[4,5,7,8,9,11,12,13,17],c=>c.briga,{k:[1,1,.3,.3,.6]}],
  ['orcas-cacando-cardume','Orcas caçando cardume','g',5,[25,35,55,30,25],[12,13,14,16,17],c=>dia(c)&&c.prof>25,{k:[.6,.25,.05,.1,.4]}],
  ['orcas-criam-ondas-contra-gelo','Orcas fazem onda contra o gelo','g',4,0,[16],c=>dia(c)&&[12,1,2].includes(c.mes)&&c.vento<9,{k:[.6,.2,.05,.1,.4]}],
  ['jubarte-salta','Jubarte salta','g',.75,0,Object.keys(JUB).map(Number),c=>jub(c)&&c.prof>18&&c.vento<12&&c.hora>5.2&&c.hora<21,{k:[.8,.3,.05,.15,.5]}],
  ['jubarte-bate-cauda','Jubarte bate a cauda','g',3.4,[9,10,22,8,8],Object.keys(JUB).map(Number),c=>jub(c)&&dia(c)&&c.prof>18&&c.vento<12,{k:[.8,.3,.1,.2,.6]}],
  ['borrifo-de-cachalote','Sopro de cachalote','m',1.5,[15,18,30,12,10],[5,6,8,9,10,11,12,13,14,17],c=>dia(c)&&c.prof>200&&c.vento<9,{k:[1,.8,.5,.6,.9]}],
  ['golfinhos-rotadores','Golfinhos-rotadores','m',1.1,0,[4,8,11,12],c=>dia(c)&&c.vento<10,{k:[.8,.25,.1,.3,.7]}],
  ['tartaruga-respira','Tartaruga respira','p',.45,[4,4,8,4,4],[0,4,5,7,8,9,10,11,12,13,17],c=>dia(c)&&c.vento<8,{k:1}],
  ['peixe-lua-na-superficie','Peixe-lua na superfície','m',2.2,[8,10,25,8,8],[5,6,7,9,10,13,14,17],c=>dia(c)&&c.vento<5.5&&c.nuvem<.7&&c.prof>25,{k:1}],
  ['manta-em-voo-e-salto','Manta salta','m',3,0,[4,8,11,12,17,7],c=>dia(c)&&c.vento<9&&(c.env!=7||abre(5,9,c.mes)),{k:[1,.8,.5,.7,1]}],
  ['tubarao-baleia-filtrando','Tubarão-baleia','g',4.5,[12,20,50,10,8],[4,5,8,11,12,13,17],c=>dia(c)&&c.vento<7&&(c.env==11||c.env==4?1:verao(c)||c.env==17&&abre(3,7,c.mes)),{k:[1,.9,.7,.9,1]}],
  ['focas-e-leoes-marinhos','Focas e leões-marinhos','m',.9,[8,10,35,10,10],[12,13,14,15,16],c=>dia(c)&&c.vento<11,{k:[.9,.7,.5,.6,.9]}],
  ['migracao-de-peixes','Peixes em viagem','m',1.1,[30,40,110,40,30],[0,1,7,9,14],c=>[4,5,6,7,8,9].includes(c.mes)||c.env==14,{k:1.1,so:nome('tainha','parati','mugil','anchova','sororoca','cavalinha','arenque','bacalhau','sardinha'),x:5}],
  ['migracao-de-baleias','Baleias em viagem','m',1.6,[20,20,50,15,15],Object.keys(JUB).map(Number),c=>jub(c)&&dia(c)&&c.prof>18&&c.vento<9&&c.neblina<.3,{k:1}],
  ['agua-viva-em-massa','Águas-vivas em massa','m',1.6,[15,25,60,25,20],[0,5,7,8,9,10,13,14,17],c=>verao(c)&&c.vento<7,{k:[1,.85,.7,.8,1]}],
  ['lulas-subindo-a-noite','Lulas subindo à noite','m',.8,0,[5,6,8,9,10,12,13,14,17],c=>noite(c)&&c.prof>60,{k:[1,1.1,1.2,1,1],so:sp=>sp.tipo!='p'&&/lula|pota|squid/i.test(sp.n),x:7}],
  ['habitat-de-sargaco-flutuante','Linha de sargaço','m',1.2,[15,25,60,20,15],[4,5,8],c=>c.vento<9&&dia(c),{k:1.2,so:nome('dourado','coryphaena','cangulo','peixe-porco','xar','olhete'),x:3}],
  ['plancton-bioluminescente','Mar que brilha','m',1.1,[20,25,80,25,20],SAL,c=>noite(c)&&c.lua<.55&&c.chuva<.3,{k:1}],
  ['mar-leitoso','Mar leitoso','g',7,0,[11,12,13],c=>noite(c)&&c.lua<.3&&c.nuvem<.6&&c.vento<6,{k:1}],
  ['floracao-nociva-de-algas','Maré vermelha','m',6,[45,60,110,45,35],[0,7,8,9,13,14],c=>verao(c)&&c.vento<5&&dia(c),{k:[.9,.6,.35,.5,.8]}],
  ['tromba-d-agua','Tromba-d\'água','g',.9,0,[0,4,5,7,8,10,11,12,13,17],c=>quente(c)&&dia(c)&&c.instavel>.42&&c.nuvem>.5&&(c.env||c.aberto),{k:[.9,.6,.2,.4,.8]}],
  ['onda-excepcional-rogue','Onda gigante','g',4,[9,6,6,7,6],[5,6,9,13,14,16],c=>c.mar>1.6&&c.prof>60&&c.anom!==false,{k:[1,.8,.2,.5,.9]}],
  ['redemoinho-de-mare','Redemoinho de maré','m',1.5,[20,25,45,20,20],[0,13,14,17],c=>c.corrente>.75&&(c.env||c.estreito),{k:[1,1,.8,1,1.1],so:pred,x:1.5}],
  ['encontro-de-correntes-e-frente','Encontro de águas','m',.9,[20,30,70,30,25],[0,1,5,7,8,9,13,14],c=>c.vento<10,{k:[1.2,1.5,1.7,1.4,1.1],so:pred,x:1.5}],
  ['ressurgencia','Ressurgência','m',4,[45,60,110,45,35],[7,9,12],c=>c.vento>4&&(c.env==7?c.mes>=10||c.mes<=3:1),{k:[1,1.2,1.5,1.4,1.2],so:nome('sardinha','anchov','bonito','cavalinha','merluza','lula'),x:2}],
  ['eddy-oceanico','Redemoinho oceânico','m',3,[45,60,110,45,35],[5,6,9,13,14,17],c=>c.prof>150,{k:[1,1.1,1.3,1.2,1],so:nome('atum','albacora','espad','thunnus','xiphias'),x:2}],
  ['neblina-maritima','Neblina','m',2,0,[0,1,7,9,12,13,14,15,16],c=>c.vento<6&&(c.hora<9||c.env>=9)&&c.chuva<.2,{k:1.05}],
  ['raio-perto','Raio perto','m',.12,0,[...SAL,2,3],c=>c.trovoada>.3,{k:[.9,.8,.4,.5,.8]}],
  ['fogo-de-santelmo','Fogo de santelmo','m',.35,[6,8,22,6,6],MAR_ABERTO,c=>c.trovoada>.35&&(noite(c)||c.nuvem>.85)&&c.env<15,{k:.6}],
  ['aurora','Aurora','m',1,0,[14,15,16],c=>noite(c)&&c.nuvem<.62&&c.neblina<.4,{k:1}],
  ['iceberg','Iceberg','g',1.3,0,[14,15,16],c=>c.env!=14||abre(3,7,c.mes),{k:.9}],
  ['erupcao-submarina','Erupção submarina','g',18,0,[12,13],c=>c.prof>80,{k:[.8,.4,.1,.1,.3]}],
  ['mar-de-tempestade-distante','Mar de tempestade distante','m',1.7,[30,45,110,60,30],MAR_ABERTO.filter(e=>e!=15),c=>c.vento<9,{k:[1,1,.9,1,1]}],
  ['mare-vazante-forte','Vazante forte','m',.7,[25,35,80,30,20],[0,1],c=>c.corrente>.7&&c.vaza,{k:[1.1,1.2,1.3,1.1,1],so:nome('robalo','miraguaia','corvina','pescada'),x:1.4}],
  ['arrebentacao-em-barra','Arrebentação na barra','m',1.1,[20,30,70,30,20],[0,7],c=>c.mar>.45&&(c.env||c.barra),{k:[1,1.1,1.2,1.1,1],so:nome('pampo','robalo','corvina','papa-terra','betara'),x:1.6}],
  ['chuva-forte-e-rajada','Aguaceiro','m',1.3,[20,25,70,30,25],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,17],c=>c.nuvem>.45&&c.instavel>.3&&c.chuva<.3,{k:[1.1,1.1,.9,1.1,1.2]}],
  ['navio-mercante-e-esteira','Navio passando','m',.75,0,[0,5,7,8,9,10,11,12,13,14,17],c=>c.prof>7.5&&(c.env||c.canal)&&c.neblina<.6,{k:[1,.9,.7,.7,.9]}],
  ['rede-a-deriva','Rede à deriva','m',2.4,[10,15,45,15,10],[5,7,8,9,10,11,13,14],c=>dia(c),{k:1.15}],
  ['destroco-flutuante','Destroço boiando','p',.6,[10,12,35,12,10],[0,4,5,6,7,8,9,10,11,12,13,14,17],c=>1,{k:1.15,so:nome('dourado','prejereba','peixe-porco','cangulo','lobotes'),x:2.4}],
  ['conteiner-a-deriva','Contêiner à deriva','m',3.5,[8,10,30,10,8],[5,9,10,12,13,14],c=>c.neblina<.7,{k:1.1,so:nome('dourado','prejereba','lobotes'),x:2}],
  ['naufragio-submerso','Naufrágio','m',2.2,[25,30,70,30,25],[4,7,8,9,10,13,17],c=>c.prof<60,{k:[1,1.3,1.6,1.5,1.1],so:nome('garoupa','badejo','mero','sargo','pargo','cherne','congro','moreia'),x:2.4}],
  ['boia-de-navegacao','Boia de navegação','p',.7,[6,8,24,8,6],[0,7,8,10,13,14],c=>c.env||c.canal,{k:1.05}],
  ['boia-de-pesquisa','Boia de pesquisa','p',1.6,[6,8,24,8,6],[5,6,9,12,13,14,16,17],c=>c.prof>60,{k:1.05,so:nome('dourado','atum'),x:1.5}],
  ['embarcacao-pedindo-socorro','Barco pedindo socorro','m',4,[20,30,70,20,15],[5,7,8,9,10,12,13,14,17],c=>c.vento<12,{k:.9}]];
 // fases que "cenas" já define
 const CENAS={'bola-de-sardinhas':[12,15,35,15,25],'orcas-criam-ondas-contra-gelo':[15,24,35,20,30],'jubarte-salta':[8,12,2,12,28],'golfinhos-rotadores':[5,10,15,8,15],'manta-em-voo-e-salto':[6,12,2,8,20],'lulas-subindo-a-noite':[10,20,30,15,25],'mar-leitoso':[20,30,80,25,45],'tromba-d-agua':[15,30,35,35,35],'neblina-maritima':[18,25,40,25,45],'raio-perto':[10,15,1,10,25],aurora:[20,30,60,30,40],iceberg:[20,30,40,30,30],'erupcao-submarina':[20,25,20,30,40],'navio-mercante-e-esteira':[15,18,5,25,20]};
 const LISTA=T.map(([id,n,tam,h,s,onde,quando,pesca])=>({id,n,tam,h,s:s||CENAS[id],onde,quando,pesca})),POR=Object.fromEntries(LISTA.map(e=>[e.id,e]));

 // ---------- Diretor ----------
 // Um estado por partida. sorte: função de 0 a 1. salvo: o que veio do save
 // Depois de cada evento há um respiro; enorme pede silêncio: nada começa enquanto ele acontece e dois enormes ficam longe um do outro
 // PRESSA acerta o conjunto: pequeno com frequência, médio às vezes, enorme raro. Ajuste do jogo, conferido em testes/eventos.js
 const PRESSA={p:.42,m:.62,g:.8},FOLGA={p:35,m:120,g:540};
 function diretor(sorte=Math.random,salvo){const s=salvo&&typeof salvo=='object'?salvo:{},D={ativos:[],t:0,livre:{p:50,m:90,g:200},ult:{...(s.ult||{})},jub:{s:0,v:0,...(s.jub||{})},marcado:-1,env:-1};
  // encontros com o tempo (encontros.js) entram na mesma fila, para nunca se juntarem a um acontecimento grande
  D.nova=(d,c)=>{const ev={id:d.id,d,t:0,i:0,tf:0,s:d.s.slice(),c,fim:false};D.ativos.push(ev);return ev};
  const nasce=(id,c)=>{const d=POR[id],ev={id,d,t:0,i:0,tf:0,s:d.s.map(x=>x*(.88+sorte()*.24)),c,fim:false};D.ativos.push(ev);D.ult[d.tam]=id;D.ult.t=id;if(id=='jubarte-salta'){D.jub.v=1;D.marcado=-1}return ev};
  const pode=(d,c)=>d.onde.includes(c.env)&&!!d.quando(c);
  // chegou num lugar novo. A primeira baleia perto acontece até a segunda saída ao mar aberto na época dela
  D.chegou=c=>{D.env=c.env;D.marcado=-1;if(!D.jub.v&&c.env>3&&jub(c)){D.jub.s++;if(D.jub.s>=2)D.marcado=60+sorte()*90;else if(sorte()<.5)D.marcado=150+sorte()*200}};
  // um passo de dt segundos. Devolve o evento que começou agora, se houver
  D.passo=(dt,c)=>{D.t+=dt;if(c.env!=D.env)D.chegou(c);for(const e of D.ativos){e.t+=dt;if(!e.presa)e.tf+=dt;while(e.tf>=e.s[e.i]){e.tf-=e.s[e.i];if(++e.i>4){e.fim=true;e.i=4;break}}}
   for(const e of D.ativos)if(e.fim)D.livre[e.d.tam]=FOLGA[e.d.tam]*(.7+sorte()*.6);D.ativos=D.ativos.filter(e=>!e.fim);
   const tem=k=>D.ativos.some(e=>e.d.tam==k);for(const k in D.livre)if(!tem(k)&&c.folga!==false)D.livre[k]-=dt;
   if(tem('g')||c.ocupado||c.cabe&&!c.cabe('p'))return null;   // cabe: ritmo.js. Convite novo espera a pessoa acabar o que está fazendo
   if(D.marcado>0){D.marcado-=dt;if(D.marcado<=0){D.marcado=5;if(!tem('m')&&(!c.cabe||c.cabe('g'))&&pode(POR['jubarte-salta'],c)){D.marcado=-1;return nasce('jubarte-salta',c)}}}
   for(const d of LISTA){if(!d.h||D.livre[d.tam]>0||tem(d.tam)||d.tam=='g'&&(tem('m')||tem('p'))||d.tam=='m'&&c.briga||d.tam=='g'&&c.briga||D.ult[d.tam]==d.id||D.ult.t==d.id||c.cabe&&!c.cabe(d.tam))continue;if(sorte()<dt*(c.vezes||1)/(d.h*PRESSA[d.tam]*3600)&&pode(d,c))return nasce(d.id,c)}
   return null};
  // tubarão ladrão: sorteado uma vez por briga, quando o peixe já está cansado
  D.ladrao=(c,kg)=>{if(tem2('g')||D.ult.m=='tubarao-rouba-peixe-fisgado'||kg<1.2)return null;const d=POR['tubarao-rouba-peixe-fisgado'];return pode(d,{...c,briga:true})&&sorte()<.035+Math.min(.03,kg*.002)?nasce(d.id,c):null};const tem2=k=>D.ativos.some(e=>e.d.tam==k);
  D.forca=(id,c,i=0)=>{D.ativos=[];const e=nasce(id,c);e.i=i;return e};D.acaba=e=>{e.fim=true;D.livre[e.d.tam]=FOLGA[e.d.tam];D.ativos=D.ativos.filter(x=>x!=e)};
  D.pula=(e,i)=>{e.i=Math.min(4,i===undefined?e.i+1:i);e.tf=0};D.salva=()=>({ult:D.ult,jub:D.jub});
  // quanto cada espécie morde agora por causa do que está acontecendo
  D.peixe=sp=>{let k=1;for(const e of D.ativos){const p=e.d.pesca,q=Array.isArray(p.k)?p.k[e.i]:p.k;k*=q;if(p.so&&e.i<4&&p.so(sp))k*=1+(p.x-1)*[.35,.7,1,.6][e.i]}return k};return D}
 // mês do jogo: cada mês dura 5 dias do jogo e a partida começa em agosto, na época das baleias. Ajuste do jogo
 const mes=horas=>(7+Math.floor(horas/24/5))%12+1;
 return{LISTA,POR,FASE,JUB,diretor,mes}})();
if(typeof module!='undefined')module.exports=EVENTOS;
