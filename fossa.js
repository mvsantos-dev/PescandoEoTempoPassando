// A missão da Fossa das Marianas (FOSSA): contas, roteiro, falas, bichos, prêmio e save. O plano inteiro está em docs/fossa-das-marianas.md.
// Não usa tela: roda no node (testes/fossa.js). A imagem é FOSSA.V (fossa3d.js), os bichos FOSSA.B (fossa-bichos.js), o som FOSSA.A (fossa-som.js) e a tela fossa-tela.js.
// Cada um deles pode faltar: quem chama confere antes.
//   d=FOSSA.novo(semente,{...})   o estado da descida      FOSSA.passo(d,dt,mando)   um passo de 1/120 s, e só ele muda d      FOSSA.agir(d)   o que o botão grande diz agora
// Números: "lido", "conta" e "estimado" estão no plano, com a fonte. O que aqui diz "ajuste do jogo" é escolha nossa.
const FOSSA=(()=>{
 const cl=(v,a,b)=>v<a?a:v>b?b:v,num=Number.isFinite,sua=x=>x*x*(3-2*x);

 // ---------- O lugar ----------
 // fundo: o poço do leste (lido). pat: o patamar da encosta e deg: o degrau dele, ajuste do jogo. lado: a que distância do Grilo o Tatuí desce. ouve: até onde o Grilo é ouvido, ajuste do jogo
 const L={fundo:10927,pat:10610,deg:155,lado:1200,ouve:5700,sonda:200,nair:10910,bilhete:8178,estalo:9399},HORA=9*3600+18*60;   // HORA: só para quem começa sem dizer a hora (testes). No jogo vale a hora do mundo. bilhete: a fundura escrita no bilhete do último peixe

 // ---------- Água: temperatura, pressão, luz e som ----------
 const TT=[[0,28.4],[100,26.5],[200,20],[500,8.5],[1000,4.5],[2000,2.4],[4000,1.47],[4800,1.47],[6000,1.6],[8000,1.9],[8727,2.04],[10000,2.3],[10927,2.45]];
 const temp=z=>{z=Math.max(0,z);for(let i=1;i<TT.length;i++)if(z<=TT[i][0]){const[a,b]=TT[i-1],[c,e]=TT[i];return b+(e-b)*(z-a)/(c-a)}return 2.45};
 // Saunders, 1981: fundura em metros a partir da pressão em dbar, virada ao contrário. Mais 1 atmosfera de ar
 const atm=z=>{z=Math.max(0,z);const a=1-(.00592+.00525*.0389);return 1+(a-Math.sqrt(a*a-4*2.21e-6*z))/(4.42e-6)/10.1325};
 // quanto sobra da luz da tona em 650, 550 e 450 nm (Smith e Baker, 1981). É a medida: o olho que se acostuma fica por conta da imagem
 const KL=[.35,.0648,.0168],luz=z=>KL.map(k=>Math.exp(-k*Math.max(0,z)));
 // velocidade do som: Leroy e outros, 2008, com o sal e a latitude dali
 const cs=Z=>{const T=temp(Z),S=34.65,f=11.37;return 1402.5+5*T-5.44e-2*T*T+2.1e-4*T**3+1.33*S-1.23e-2*S*T+8.7e-5*S*T*T+1.56e-2*Z+2.55e-7*Z*Z-7.3e-12*Z**3+1.2e-6*Z*(f-45)-9.5e-13*T*Z**3+3e-7*T*T*Z+1.43e-5*S*Z};
 // tabela da ida a partir da tona, de 25 em 25 m
 const TS=[0];for(let z=25;z<=11000;z+=25)TS.push(TS[TS.length-1]+25/cs(z-12.5));
 const ida=z=>{z=cl(z,0,10999);const i=z/25|0;return TS[i]+(TS[i+1]-TS[i])*(z/25-i)};
 const som=(a,b)=>Math.abs(ida(b)-ida(a));                             // segundos de ida, na vertical, entre duas funduras
 const toc=z=>2*ida(z);                                                 // ida e volta até o navio
 const fundoGrilo=d=>L.fundo-d.grilo.alto,longe=d=>Math.hypot(d.h,fundoGrilo(d)-d.z);
 const cri=d=>2*Math.hypot(som(d.z,fundoGrilo(d)),d.h/1560);            // ida e volta até o Grilo

 // ---------- Massa, lastro e água (plano, 4.4 e 4.5) ----------
 const GR=9.81,M=14800,K=1090,KS=570,FM=1800;                          // KS menor: subindo ele fura melhor a água, ajuste do jogo. FM: motores na vertical, em newtons
 const cheio=z=>543.5-.0439*z;                                         // kg de sobra com o tanque cheio: reta pelos pontos de 2012
 const fria=z=>z<60?0:z<170?55*(z-60)/110:55;                          // kg que a água fria tira entre 60 e 170 m, ajuste do jogo
 const sobra=d=>(d.arr?295:0)+(1-d.tq)*(25-fria(d.z))+d.tq*cheio(d.z)-5*(10-d.ps)-(d.subindo?700:0);
 // Um passo da conta. O tempo daqui é o do relógio do painel (dt vezes o ritmo): é ele que corre, e a velocidade corre junto. Resolvida para a frente, para aguentar passo de vários segundos
 function fisica(d,dt){const D=dt*d.ritmo,w=sobra(d)*GR,k=d.v<0?KS:K;let f=0,r=2*k*Math.abs(d.v);
  if(d.alvo!==null){const m=d.fm||FM,q=(d.alvo-d.v)*9000-w+K*d.alvo*Math.abs(d.alvo);f=cl(q,-m,m);if(q==f)r+=9000;d.motor=Math.max(d.motor,Math.abs(f)/FM)}
  d.v+=(w+f-k*d.v*Math.abs(d.v))/M*D/(1+r/M*D);d.z+=d.v*D;
  // a água diante do vidro: na velocidade de verdade; com o relógio correndo ela corre também, até 10 vezes, e acompanha o ponteiro: ganha velocidade, passa e freia (ajuste do jogo). Senão o número voa e a neve boia. Nunca com o cabo à vista
  const c=(calmo(d)?3:9)*Math.pow(cl((d.ritmo-1)/300,0,1),.7)*sua(cl((d.z-230)/60,0,1)),e=Math.min(1,d.ritmo);d.vv+=((d.vf||d.v*(1+c)*e)-d.vv)*Math.min(1,dt*6);d.neve+=(c>.01||e<1||d.vf?d.vv:d.v)*dt}

 // ---------- Fases ----------
 // seg é a duração de quem não espera. Calmo é a lista inteira, com menos peso
 const lis=s=>s.split(' ').map(x=>{const[id,seg]=x.split(':');return{id,seg:+seg}});
 const FASES={inteiro:lis('navio:28 gancho:23 boia:9 queda1:42 agua:20 queda2:47 penumbra:48 escuro:155 estalo:37 freia:27 beirada:45 parede:40 cade:45 grilo:50 fica:42 peso:12 subida:73 conves:41'),
  curto:lis('navio:27 gancho:17 boia:8 queda1:41 agua:17 queda2:45 penumbra:42 escuro:127 estalo:36 freia:21 beirada:40 parede:33 cade:40 grilo:44 fica:41 peso:12 subida:54 conves:30')};FASES.calmo=FASES.inteiro.map(f=>({...f}));
 // Trechos dentro de uma fase. z: a fundura em que o trecho acaba. seg: quanto dura. cena: o que há nele.
 // Nas cenas de PARA o relógio anda no passo normal, e o z ali é só onde ela começa; nas outras o relógio corre até chegar a z no tempo certo
 const PARA={encontro:1,gotas:1,sifonoforo:1,pergunta:1,pergunta2:1,meio:1,clarao:1,tubarao:1,fantasma:1,vibora:1,magna:1,dumbo:1,galinha:1,peixe:1};
 // Quem mora no escuro (plano, 3.3). Cada vaga é um trecho de ESCURO, e estes são os bichos que podem estar nela, cada um na sua fundura. '' é a vaga vazia, que só a segunda descida pode ter
 const VAGA={clarao:{clarao:806,'':0},tubarao:{tubarao:1301,fantasma:1640,vibora:1420},magna:{magna:5375},dumbo:{dumbo:6420,galinha:5610}},GRANDE={clarao:1,tubarao:1},VOLTA={vibora:1};// VOLTA: só para quem já desceu uma vez, na descida inteira e sem a água-viva de coroa no encontro. Nos outros casos sobram poucas vagas, e elas são dos grandes
 // Enquanto o bicho pequeno está no vidro o relógio anda mais devagar que a tela, e a água, a neve e o barco vão junto: é o segundo que estica quando alguma coisa aparece. Sem isso, a 2 m/s, um bicho de um palmo dura um segundo. Ajuste do jogo. Para os grandes quem segura são os motores (ronda)
 const LENTO={vibora:.4,dumbo:.2,galinha:.17,encontro:.5},estica=(d,o,a=.4)=>{const k=LENTO[o.cena];d.quer=1-(1-k)*sua(cl((d.tr-a)/1.2,0,1))*sua(cl((o.seg-d.tr)/1.2,0,1))};
 const tre=s=>s.split(' ').map(x=>{const[cena,z,seg]=x.split(':');return{z:+z,seg:+seg,cena}});
 const PENUMBRA={inteiro:tre('azul:480:13 camada:520:10 encontro:520:20 azul:600:6'),curto:tre('azul:480:11 camada:520:7 encontro:520:20 azul:600:5')};
 // de 600 a 1.200 m ninguém acendeu o farol ainda: só as faíscas, e quem faz luz ali. 'peixe' é onde o número do painel passa pelo do bilhete: dali para baixo não há mais peixe nenhum.
 // Poucos bichos e bastante tempo com cada um: quem passa depressa não assusta nem fica na memória. Os outros esperam a segunda descida (MAIS: o trecho entra antes do que está escrito na chave)
 // As quedas são poucas e compridas: o corpo precisa de tempo para acreditar que cai. Entre uma e outra o barco vai no passo dele. De LONGA segundos para cima ela é com o farol aceso, e só a freada é no escuro
 const LONGA=7,ESCURO={inteiro:tre('corre:806:4 clarao:806:9 corre:1301:5 tubarao:1301:20 gotas:1301:10 corre:5375:15 magna:5375:17 meio:5375:16 corre:8165:13 peixe:8165:16 corre:9384:10 pergunta2:9384:14'),
  curto:tre('corre:1301:6 tubarao:1301:17 gotas:1301:8 corre:5375:13 magna:5375:14 meio:5375:16 corre:8165:11 peixe:8165:14 corre:9384:8 pergunta2:9384:14')};
 const MAIS={tubarao:tre('corre:1172:4 sifonoforo:1172:10'),peixe:tre('corre:6420:8 dumbo:6420:9')};
 const SUBIDA={inteiro:tre('corre:0:5 grilo:0:11 vazio:3300:12 luzes:600:18 azul:16:10 tona:0:15'),curto:tre('corre:0:3 grilo:0:11 vazio:3300:7 luzes:600:10 azul:16:6 tona:0:11')};
 for(const o of[PENUMBRA,ESCURO,SUBIDA])o.calmo=o.inteiro;
 // medidas que mudam do inteiro para o curto: tempo até parar na água fria, metros até a beirada, metros de parede, segundos em que ela se afasta até sumir, onde o "cadê" começa, metros até o Grilo, metros de passeio, onde está o xenofióforo (e onde, para quem perdeu um motor e não anda), e a folga do último trecho do patamar
 const MED={inteiro:{agua:12.5,borda:23,parede:23,some:18,cade:10890,grilo:19,passeio:8,xeno:11.6,perto:5.4,freia:[10410,7,10598,5]},curto:{agua:10.5,borda:18,parede:17,some:15,cade:10894,grilo:15,passeio:7,xeno:10.6,perto:5.4,freia:[10410,6,10601,4]}};MED.calmo=MED.inteiro;

 // ---------- Falas ----------
 // O número é o da tabela 2.5 do plano. 39 a 42 são as que lá não têm número. 42 fica no lugar da 34 para quem já trouxe o Grilo uma vez
 const FALAS=[0,'Bom dia, Tatuí. Aqui é a Nair. Hoje a voz sou só eu.','O Grilo ficou preso em 10.910 metros, mais ou menos. Faz dois dias e meio.','Ouvi. Se faltar luz, ele solta sozinho e você sobe.','Desliga e liga o ímã, para eu ouvir.','A alavanca vermelha é sua. A hora que quiser. Ninguém pergunta por quê.','Amarra um copinho aí fora. Todo mundo leva.','Fechando.','Espera a onda.','Mergulhadora na boia. A ordem é sua.','Sem pressa.',
  'Parou? A água faz isso. Enche o tanque quando quiser.','Passou a ponta do nosso cabo. Daqui para baixo não tem mais nada nosso. Só o Grilo. Chama ele de vez em quando.','Tatuí, como está?','É você respirando. O ar encosta no ferro frio.','Recebido. Sua voz está longe.','Aqui em cima não chegou nada. Ele está falando é com você.','Tatuí, ouvimos daqui. O que foi isso?','Também não sabemos. Os números daqui estão bons. Quem decide é você.','Certo. Vamos juntos.','Certo. Pode subir. Ninguém aqui faria diferente.',
  'Pelo mapa faltam uns 300 metros. Você pousou na encosta.','Certo. Fundo em 10.910, mais ou menos. Uns vinte antes você já vê o claro.','Fundo. Ouvimos. Tem gente gritando aqui.','Fio? Não é nosso. Não encosta.','Solta tudo. Não puxa.','Ele está subindo! Agora a gente ouve! A gente ouve ele!','Então acabou o passeio. Fica o quanto quiser.','Quando quiser, sobe.','Vem para casa.','Sua voz ficou clara!',
  'Achei você. Saiu longe. Estamos indo.','O barulho era isto. Tampa do tubo de entrada. Fica do lado de fora, não segura nada. Encolheu com o frio.','Tinha lama na sonda. Um punhado. Por isso ela calou.','Tampa nova. De metal.','Este é seu. Não volta ao tamanho.','Não é nosso. Já perguntei. Ninguém sabe de quem é.','O Grilo gravou tudo. Dois dias e meio de nada. Escuta o fim.','Trouxe você. Está ótimo.',
  'Tatuí, responde.','Vou soltar o seu peso. Está tudo bem. Você está subindo.','Recebido.','Tampa nova, de metal. E o Grilo prendeu de novo.'];
 // segundos que uma fala ocupa: lê-se letra por letra, e ela fica um pouco
 const LETRAS=21,dura=k=>1.1+FALAS[k].length/LETRAS;

 // ---------- Bichos ----------
 // Lista própria, fora dos 300, dos 42 e dos 48. min e max: a faixa da fonte. fo: folga aceita no nosso chão, 17 a 30 m mais fundo que o medido. chao: só vive no chão ou na pedra. cm: tamanho
 const BICHOS={
  xixarro:{n:'Xixarro',c:'Decapterus macarellus',min:0,max:400,cm:30,link:'https://fishbase.se/summary/993',conta:'No mar aberto, costuma aparecer em volta do que está boiando. Hoje o que boiava era o navio.'},
  camada:{n:'Camada de pontinhos',c:'Quase tudo crustáceo miúdo',min:480,max:520,cm:1,link:'https://frontiersin.figshare.com/articles/dataset/30881681',conta:'A 500 m contaram perto de 15 bichos por minuto. Cem metros para cima ou para baixo, quase nenhum.'},
  machado:{n:'Peixe-machado',c:'Sternoptychidae',min:480,max:520,cm:5,link:'https://frontiersin.figshare.com/articles/dataset/30881681',conta:'Fino como uma moeda e prateado como ela. De frente, quase some.'},
  clarao:{n:'Lula-de-clarões',c:'Taningia danae',min:240,max:940,cm:170,link:'https://pmc.ncbi.nlm.nih.gov/articles/PMC2124471/',conta:'Acende duas luzes na ponta dos braços antes de chegar. Dura um segundo e meio.'},
  cachalote:{n:'Cachalote',c:'Physeter macrocephalus',min:0,max:985,cm:1200,link:'https://doi.org/10.1111/j.1365-2656.2006.01101.x',conta:'Mergulha de cabeça para baixo e estala no escuro para saber o que há na frente.'},
  sifonoforo:{n:'Sifonóforo comprido',c:'Prayidae',min:350,max:1200,cm:1800,link:'https://frontiersin.figshare.com/articles/dataset/30881681',conta:'Um fio de muitos bichos colados, que vivem como um só.'},
  tubarao:{n:'Tubarão-dorminhoco',c:'Somniosus pacificus',min:0,max:2205,cm:430,link:'https://www.cambridge.org/core/product/3B566B7ACB955C057C60BBA53C257F9C/core-reader',conta:'Nada um palmo por segundo. O fiapo pendurado no olho é outro bicho, que mora ali.'},
  vibora:{n:'Peixe-víbora',c:'Chauliodus sloani',min:400,max:2800,cm:32,link:'https://animaldiversity.org/accounts/Chauliodus_sloani/',conta:'Espera parado, de boca aberta. Os dentes de baixo são tão compridos que não cabem nela.'},
  fantasma:{n:'Água-viva fantasma',c:'Stygiomedusa gigantea',min:0,max:6700,cm:1000,link:'https://www.mbari.org/?p=83344',conta:'Um metro de sino e quatro braços de dez metros, como panos. Às vezes um peixe mora entre eles.'},
  atolla:{n:'Água-viva de coroa',c:'Atolla',min:500,max:5000,cm:15,link:'https://www.mbari.org/?p=83348',conta:'Quando alguém a toca, acende uma roda azul. É um pedido de socorro.'},
  faisca:{n:'Faíscas vivas',c:'Muitos bichos pequenos',min:600,max:6100,cm:.5,link:'https://nora.nerc.ac.uk/id/eprint/141468/',conta:'Cada ponto é um bicho que se assustou com você.'},
  magna:{n:'Lula-de-cotovelo',c:'Magnapinna',min:2110,max:6212,cm:600,link:'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0241066',conta:'O corpo cabe no colo. Os braços dobram e descem seis metros. Quase ninguém a viu.'},
  galinha:{n:'Pepino que nada',c:'Enypniastes eximia',min:1225,max:6900,cm:22,link:'https://link.springer.com/article/10.1007/s12526-022-01314-z',conta:'Come lama no chão e depois vai embora nadando. Dá para ver a tripa.'},
  dumbo:{n:'Polvo-dumbo',c:'Grimpoteuthis',min:5760,max:6957,cm:50,link:'https://doi.org/10.1007/s00227-020-03701-1',conta:'O polvo que vive mais fundo. Nada batendo as abas da cabeça.'},
  // filmado sempre junto do chão. Aqui ele está na água aberta, dois quilômetros acima: ajuste do jogo (plano, 3.3)
  caracol:{n:'Peixe-caracol',c:'Pseudoliparis swirei',min:6198,max:8178,cm:24,link:'https://www.jamstec.go.jp/e/about/press_release/archive/2017/20170824.pdf',conta:'O último. Ninguém nunca viu um peixe nas Marianas abaixo dele.'},
  penas:{n:'Penas de pedra',c:'Plumettidae',min:9000,max:10898,chao:1,cm:.5,link:'https://english.cas.cn/newsroom/research-news/202605/t20260521_1159697.shtml',conta:'Bichos de uma célula só, pendurados na pedra de cabeça para baixo.'},
  pepino:{n:'Pepino-do-mar',c:'Elpidiidae',min:4983,max:10908,fo:30,chao:1,cm:12,link:'https://doi.org/10.1016/j.dsr.2014.12.012',conta:'Come lama o dia inteiro. Dá para ver por dentro o que ele comeu.'},
  xeno:{n:'Xenofióforo',c:'Xenophyophoroidea',min:10641,max:10908,fo:30,chao:1,cm:11,link:'https://scripps.ucsd.edu/news/scientists-id-giant-amoebas-extreme-deep',conta:'Parece uma bola de lama. É uma célula só, maior que a sua mão fechada.'},
  hirondellea:{n:'Camarãozinho do fundo',c:'Hirondellea gigas',min:10545,max:10900,fo:30,chao:1,cm:3,link:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3419748/',conta:'Numa armadilha posta ali vieram 185, e todos eram dele.'},
  bryde:{n:'Baleia-de-bryde',c:'Balaenoptera edeni',min:0,max:10927,som:1,cm:1300,link:'https://www.frontiersin.org/articles/10.3389/fmars.2024.1394695/full',conta:'Só se ouve. O canto dela chega até o fundo.'}};
 const ENCONTROS=['cachalote','sifonoforo','atolla'];

 // ---------- Estado ----------
 const sorte=d=>{d.rs=(d.rs+0x6D2B79F5)|0;let t=Math.imul(d.rs^d.rs>>>15,1|d.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const ev=(d,n)=>{d.ev.push(n)};
 const viu=(d,id)=>{d.visto[id]=1};
 const diz=(d,k)=>{if(mudo(d)&&k!=39&&k!=40)return;d.som.push({q:'fala',k,falta:0})};              // ela fala por conta dela. Chamar quem sumiu passa até na falha: é o que não pode faltar
 const resp=(d,k,mais=0,solto=0)=>{if(mudo(d))return;d.som.push({q:'fala',k,falta:toc(d.z)+mais,solto})};   // ela responde: o som vai e volta. solto: o relógio não espera por esta
 const mudo=d=>d.falha=='voz'&&!d.subindo&&d.z>8000;                          // a falha em que a voz some
 const viaja=d=>{for(const s of d.som)if(!s.solto)return true;return false};
 const passa=(d,t)=>d.ta<t&&d.t>=t,passaT=(d,t)=>d.tra<t&&d.tr>=t;

 // O que se lê em d (só passo escreve):
 //   f, i: nome e número da fase. t, T: segundos na fase e na descida, de tela. cena: o trecho da fase ('azul','camada','encontro','corre','clarao','sifonoforo','tubarao','fantasma','vibora','gotas','magna','meio','dumbo','galinha','peixe','pergunta2','estalo','chega','grilo','vazio','luzes','tona')
 //   z: fundura em metros (negativa no gancho). v: m/s para baixo, no tempo do relógio. rel: segundos do relógio do painel, e relogio(d) dá a hora. ritmo: quantas vezes o relógio corre mais que a tela
 //   px, pz: metros que o barco andou de lado, nos eixos do mundo lá fora. neve: metros que a neve andou diante do vidro, para os pontinhos passarem na velocidade de verdade. hv: m/s para a frente. gira: o rumo do barco em graus; ele vira sozinho para a parede depois da beirada, e o fio o vira no fundo. h: metros de lado até o Grilo
 //   onda: altura do mar lá em cima, em metros. bal: o balanço que chega aqui, em metros. tampa: a escotilha, 0 aberta e 1 fechada. porca: a porca no barbante, -1 a 1, para cima positivo. tranco: 0 a 1. motor: força dos motores, 0 a 1
 //   tor, derr: segundos desde que o torrão caiu da quina (-1 antes), e desde que o barco passou dela
 //   chao: metros até o chão pela sonda, ou null se ela não acha nada. Quem desenha o chão usa chaoEm(d), que não depende da sonda. suja: lama na sonda. parede: metros descidos ao lado dela, ou 0. borda: metros até o fim do patamar, negativo depois dele. deg: altura do degrau
 //   arr: lastro de arranque. tq: tanque, 0 a 1. ps: pesinhos que sobram, de 10. alvo: a velocidade que os motores querem, ou null
 //   farol: 0 ou 1. apagado: 0 a 1, tudo escuro. vigia: 'frente' ou 'pes'. olhos: 0 a 1, fechados. escuta: 0 a 1, o ouvido aberto. lama: 0 a 1, lama na água. pingo: 0 a 1, água no vidro. camarao: 1 quando ele está no vidro. copo: 0 a 2, o desenho do copinho
 //   som: o que viaja, [{q:'toc'|'cri'|'fala',k,falta}]. fala: {k,t} a fala que está no ar, ou null; dura(k) diz quanto ela fica. lz: as luzes de resposta do painel, n do navio e g do Grilo, 0 a 1. seta: [direita, cima, frente], para onde o Grilo respondeu, ou null
 //   grilo: x, y (cima) e z em metros a partir do barco, nos eixos do mundo lá fora, não do barco, valendo quando h<80; alto: metros acima do chão; vem: 0 a 1, quanto a lama já largou; solto. fio: perto, roca (roçando no vidro), preso (roçou ao menos uma vez), lado (-1 ou 1)
 //   motorE: 0 quando o motor da esquerda parou. encontro: 'cachalote'|'sifonoforo'|'atolla'. vida: os bichos do escuro desta descida, na ordem. falha: ''|'voz'|'terra', só da segunda descida em diante. visto: {bicho:1}. mz: a maior fundura. pote: 1 com a lama colhida
 //   mesa: {id,t} no convés, com id 'tampa'|'lama'|'copinho'|'fio'|'fita'|'foto'|'nada'. fim: ''|'grilo'|'voltou'. modo, prova, semente, segunda, subindo, saiu (o relógio na hora em que soltou, -1 antes)
 //   mira: 0 a 1, o quanto a vista se inclina sozinha para os pés (beirada, as duas solturas, o "cadê" e o peso). Quem mexe na vista manda: fossa-tela.js larga a mira. vv: m/s da água diante do vidro, a que se desenha. osc: 0 a 1, o que está pendurado ainda balança. pisca: 0 a 1, o farol falhando. turvo: 0 a 1, a lama do pouso na frente do vidro. estalou: 1 depois do estalo. hora0: a hora do relógio do painel no começo, em segundos
 // d.ev: nomes do que aconteceu neste passo. Quem chama passo lê e esvazia. Som e tato ligam por aqui:
 //   'fase:x' 'encontro:x' 'fala:n' 'mesa:x' | navio e mar: 'clac' 'farol' 'vigia' 'copinho' 'aco' 'larga' 'mergulha' 'bomba' 'bate' 'acena' 'onda' 'tona' | quedas: 'vao' 'solta' 'arranque' 'parou' 'cabo-acaba' 'cai' 'sobe' 'alavanca' 'pesinho'
 //   sons que viajam: 'chama' 'toc' 'cri' 'avisa' 'bipe' | caminho: 'clique' (cachalote) 'gota' 'limpou' 'casco' (o ferro cede) 'faisca' 'estalo' 'terra' 'poeira' | chão: 'tique' 'tique-para' 'pouso:fumaca|leite|duro' 'torrao' 'borda' 'punhado' 'escorre' (lama que passa por fora e continua) 'quase' (falta metro e meio para o chão) 'claro' 'numero'
 //   fundo: 'roca' 'escorrega' 'motor-para' 'bota' 'grilo-solto' 'pote' 'apaga' 'luz-volta' | volta: 'grilo-passa' 'musica' 'fita' 'fim'
 // op: modo 'inteiro', 'curto' ou 'calmo'. hora: a hora do mundo em que se entra, de 0 a 24. salvo: já trouxe o Grilo uma vez. prova: sessão à parte. z ou fase: começa ali (fase aceita também uma cena do escuro: 'meio', 'pergunta', 'peixe'...; o nome de um bicho de VAGA o põe no lugar dele). segunda: já desceu antes. ultimo: o encontro da vez passada. b: {bicho:1}, os que a pessoa já viu: a segunda descida procura mostrar os outros. bl: 1 se ela pediu bichos grandes longe
 function novo(semente,op={}){const modo=FASES[op.modo]?op.modo:'inteiro';
  const d={f:'navio',i:0,t:0,ta:0,T:0,z:0,v:0,neve:0,h:L.lado,rel:0,ritmo:1,chao:null,tq:0,ps:10,arr:1,farol:0,vigia:'frente',olhos:0,subindo:0,lama:0,tranco:0,porca:0,lus:1,rele:1,teima:0,tor:-1,derr:0,som:[],fala:null,parede:0,borda:MED[modo].borda,
   grilo:{x:0,z:MED[modo].grilo,y:0,alto:0,solto:0,vem:0},fio:{perto:0,roca:0,preso:0,lado:1},encontro:'cachalote',vida:[],visto:{},mz:0,pote:0,alvo:null,modo,prova:op.prova?1:0,semente:semente>>>0,segunda:op.segunda?1:0,falha:'',fim:'',
   mira:0,vv:0,osc:0,so:0,sv:0,pisca:0,turvo:0,estalou:0,hora0:num(op.hora)?op.hora*3600:HORA,
   cena:'',onda:0,bal:0,tampa:0,gira:0,hv:0,motor:0,escuta:0,apagado:0,suja:0,camarao:0,motorE:1,pingo:0,limpo:0,copo:0,seta:null,lz:{n:0,g:0},seguro:0,px:0,pz:0,mesa:null,saiu:-1,deg:L.deg,
   // daqui para baixo só passo usa
   ev:[],livre:0,vf:0,n1:0,pas:0,lp:99,bl:op.bl?1:0,fm:0,quer:1,fila:[],dito:{},k:0,j:0,tr:0,tra:0,lab:'',tl:0,trava:0,seg:0,segA:0,tocou:0,m0:null,tc:0,largou:0,sem:0,parado:0,calado:0,ping:9,bip:0,tiq:0,crista:0,pv:0,andou:0,emp:0,vg:0,lamaT:1,aux:0,L:null,mexFarol:0,larga1:2,N:null,chamou:0,vivo:0,preso:0,cabo:0,jaCabo:0,jaDez:0,ja25:0,ja28:0,jaClaro:0,jaNum:0,nc:0,b1:0,sai:0,quieta:0,gt:0,veio:0,passouG:0,fa31:0,tocaFita:0,fl:null,gq:0,vgq:0,quem:'',seco:0,z1:0,h1:0,apagou:0,pulou:0,pede:0,ml:0,tv:-1,sujo:0,rs:(semente>>>0)^0x5bd1e995};
  for(let i=0;i<4;i++)sorte(d);d.fa=sorte(d)*6.28;d.fb=sorte(d)*6.28;d.fio.lado=sorte(d)<.5?-1:1;d.grilo.x=-9*d.fio.lado;d.copo=sorte(d)*3|0;d.larga1=.5+.7*sorte(d);
  if(d.segunda){const l=ENCONTROS.filter(x=>x!=op.ultimo);d.encontro=l[sorte(d)*l.length|0];d.falha=sorte(d)<.5?'voz':'terra';d.deg=Math.round(120+70*sorte(d))}
  if(ENCONTROS.includes(op.encontro))d.encontro=op.encontro;
  d.L={penumbra:PENUMBRA[modo].map(o=>({...o})),escuro:ESCURO[modo].map(o=>({...o})),freia:null,subida:null};
  {const[a,b,c,e]=MED[modo].freia;d.L.freia=[{cena:'corre',z:a,seg:b},{cena:'chega',z:c,seg:e}]}
  const E=d.L.escuro;
  if(d.segunda&&modo!='curto')for(const k in MAIS){const i=E.findIndex(o=>o.cena==k);if(i>0)E.splice(i-1,0,...MAIS[k].map(o=>({...o})))}
  // quem está em cada vaga. Na primeira descida nenhuma fica vazia; nas outras, primeiro os que a pessoa ainda não viu
  for(const v in VAGA){const i=E.findIndex(o=>o.cena==v),r=sorte(d);if(i<0)continue;let l=Object.keys(VAGA[v]).filter(x=>!op.bl||!GRANDE[x]);if(!d.segunda||modo=='curto'||d.encontro=='atolla')l=l.filter(x=>!VOLTA[x]);if(!d.segunda)l=l.filter((x,_,a)=>x||a.length<2);else{const n=l.filter(x=>x&&!(op.b&&op.b[x]));if(op.b&&n.length)l=n}
   const c=op.fase in VAGA[v]&&op.fase?op.fase:l[r*l.length|0]||'';if(c){E[i].cena=c;E[i].z=E[i-1].z=VAGA[v][c];if(c=='vibora')E[i].seg=9;d.vida.push(c)}else{E[i+1].seg+=3;E.splice(i-1,2)}}
  {const i=E.findIndex(o=>o.cena=='sifonoforo');if(i>0&&d.encontro=='sifonoforo'){E[i+1].seg+=3;E.splice(i-1,2)}
   // a água-viva de coroa só foi vista ali perto de 1.000 m: o encontro desce para lá
   if(d.encontro=='atolla'){const P=d.L.penumbra,j=P.findIndex(o=>o.cena=='encontro');P.splice(j,1);P[j].seg+=6;if(i>0){E[i]={cena:'encontro',z:990,seg:9};E[i-1].z=990}else E.splice(0,0,{cena:'corre',z:990,seg:5},{cena:'encontro',z:990,seg:9})}}
  if(d.falha=='voz'){const o=E.find(o=>o.cena=='pergunta2');o.cena='corre';o.z=9399;o.seg=5}
  d.N=NAVIO[d.segunda?'segunda':modo=='curto'?'curto':'inteiro'];if(d.segunda&&op.salvo)d.N={...d.N,f:d.N.f.map(([k,t])=>[k==34?42:k,t])};
  if(op.z!==undefined&&num(+op.z))naFundura(d,+op.z);else if(op.fase)comeca(d,op.fase);else{ev(d,'fase:navio')}
  return d}

 // começar no meio, para testar e para fotografar
 const onde=f=>FASES.inteiro.findIndex(x=>x.id==f);
 const Z0={navio:0,gancho:0,boia:4,queda1:4,agua:95,queda2:123,penumbra:225,escuro:600,estalo:9399,freia:9460,beirada:L.pat,parede:L.pat-2,cade:0,grilo:L.fundo,fica:L.fundo,peso:L.fundo,subida:10880,conves:0};
 function comeca(d,f,z){let cena='';if(onde(f)<0){for(const k of['penumbra','escuro'])if(d.L[k].some(o=>o.cena==f)){cena=f;f=k}if(!cena)f='navio'}
  const i=onde(f),q=MED[d.modo];d.z=z!==undefined?z:f=='cade'?q.cade:Z0[f];d.saiu=i>=3?0:-1;d.rel=i<3?0:d.z<200?120:tempoAte(d.z);if(i>=12)d.rel+=1300;if(i>=3)d.livre=1;if(i>=4)d.arr=0;if(i>=6)d.tq=1;
  d.v=i==5?0:i>=6&&i<9?Math.sqrt(cheio(d.z)*GR/K):0;if(i>=8&&i<17)d.mz=d.z;if(i>=9){d.dito[17]=1;d.estalou=1}if(i>=9)d.ps=7;if(i>=10&&d.segunda<1)d.visto.pepino=1;
  if(i>=11){d.borda=-2.75;d.derr=9;if(d.modo!='calmo')d.suja=1}if(i==11)d.gira=d.gq=180;if(i>=12){d.h=Math.hypot(0,55);d.parede=q.parede}else if(i>=10)d.h=L.lado;if(i>=13){d.h=q.grilo;d.ps=5;d.suja=1}if(i>=14){d.grilo.solto=1;d.grilo.vem=1;d.grilo.alto=i==14?8:60;d.h=3.5;d.grilo.z=3.5;d.grilo.x=0;d.pote=i>14?1:0}
  if(i>=16){d.subindo=1;d.v=-3.1;d.mz=L.fundo;if(i==16)d.grilo.alto=160}if(i==17){d.v=0;d.mz=L.fundo;d.fio.preso=0}
  vai(d,f);if(cena||z!==undefined&&d.L[f]){const l=d.L[f],s=d.subindo?-1:1;let j=cena?l.findIndex(o=>o.cena==cena):0;if(cena)d.z=j?l[j-1].z:d.z;else while(j<l.length-1&&s*(l[j].z-d.z)<=.5)j++;d.j=j;d.v=Math.sqrt(Math.max(0,cheio(d.z))*GR/K);d.rel=tempoAte(d.z);d.mz=d.z;abre(d,l)}
  if(i>=7&&i<17&&d.z>1195||i==16){d.farol=1;d.mexFarol=1}}
 function naFundura(d,z){z=cl(z,0,L.fundo);comeca(d,z<4?'boia':z<92?'queda1':z<123?'agua':z<205?'queda2':z<600?'penumbra':z<9399?'escuro':z<9460?'estalo':z<L.pat-.5?'freia':z<L.pat+1?'beirada':z<MED[d.modo].cade?'parede':z<L.fundo?'cade':'grilo',z);if(d.f=='queda1'){d.k=2;d.v=Math.min(1.7,Math.sqrt(z-4)*.5)}if(d.f=='parede'){d.k=1;d.parede=Math.max(0,z-L.pat+2)}}
 // segundos de relógio até uma fundura, com o tanque cheio. Aproximado: só para o ponteiro não mentir quando se começa no meio
 const tempoAte=z=>{let t=230;for(let q=200;q<z;q+=50)t+=50/Math.sqrt(Math.max(20,cheio(q))*GR/K);return t};

 // ---------- Passagem de fase e de trecho ----------
 function vai(d,f){d.f=f;d.i=onde(f);d.t=0;d.ta=-1e-9;d.k=0;d.j=0;d.tr=0;d.tra=-1e-9;d.cena='';d.sem=0;d.parado=0;d.aux=0;d.alvo=null;d.fm=0;ev(d,'fase:'+f);if(d.L[f])abre(d,d.L[f]);if(F[f].ini)F[f].ini(d)}
 function prox(d){vai(d,FASES.inteiro[d.i+1].id)}
 function abre(d,l){const o=l[d.j];if(!o)return;d.cena=o.cena;d.tr=0;d.tra=-1e-9;d.k=0;d.z1=d.z;if(o.cena=='encontro'){ev(d,'encontro:'+d.encontro);viu(d,d.encontro)}else if(o.cena=='sifonoforo'){ev(d,'encontro:sifonoforo');viu(d,'sifonoforo')}else if(o.cena=='camada')viu(d,'camada');else if(o.cena=='peixe'||d.vida.includes(o.cena))ev(d,'encontro:'+(o.cena=='peixe'?'caracol':o.cena))}
 // o relógio corre até z, chegando lá em seg segundos de tela: sai devagar, corre e freia. Com som viajando ele espera. Devolve verdadeiro ao chegar
 function corre(d,dt,z,seg,sente=1){const r=(z-d.z)*sente;if(r<=.4)return true;const s=cl(d.tr/seg,0,.985),w=6*s/(seg*(1-s)*(1+2*s));if(d.tr>seg*.985)d.quer=Math.max(1,r/(.25*Math.max(.3,Math.abs(d.v))));else d.quer=Math.max(1,r*w/Math.max(.3,Math.abs(d.v)));d.quer=Math.min(d.quer,900,Math.max(1,r*11/Math.max(.3,Math.abs(d.v))));return false}
 // anda pelos trechos da fase. Devolve verdadeiro quando acabam
 function trechos(d,dt,l){const o=l[d.j];if(!o)return true;
  // o relógio leva meio segundo para frear. Até lá a cena não começa, senão o barco anda 2 ou 3 m na frente do bicho e ele já entra indo embora. Passou 3 m do lugar, ele freia mais depressa: o último peixe tem de chegar antes dos 8.178 m
  if(PARA[o.cena]&&d.tr<=0&&d.ritmo>1.05){d.z1=d.z;if(d.z>o.z+3)d.ritmo+=(1-d.ritmo)*Math.min(1,dt*25);return false}
  d.tra=d.tr;
  // o tempo do trecho para enquanto há som viajando, menos onde a espera já está na conta
  if(!viaja(d)||PARA[o.cena])d.tr+=dt*(1+2*d.olhos);
  const C=CENA[o.cena];let fim;if(PARA[o.cena])fim=C?C(d,dt,o):d.tr>=o.seg;else{if(C)C(d,dt,o);fim=corre(d,dt,o.z,o.seg)}
  if(fim){d.j++;if(!l[d.j])return true;abre(d,l)}return false}
 const passante=t=>(d,dt,o)=>{if(passaT(d,t))viu(d,o.cena);estica(d,o);return d.tr>=o.seg};
 // bicho grande: os motores seguram o barco, e ele tem tempo de mostrar um pedaço, sumir, voltar mais perto e encostar. f: em que parte da cena ele toca o casco. A força dos motores e o toque são ajuste do jogo
 const ronda=(t,f,n)=>(d,dt,o)=>{const u=d.tr/o.seg;if(passaT(d,t))viu(d,o.cena);if(passaT(d,f*o.seg)){ev(d,n);if(n=='encosta')tranco(d,.3,2.5,.35)}if(d.tr>.15&&u<.87){d.alvo=.28;d.fm=5200}else{d.alvo=null;d.fm=0}return u>=1};
 const CENA={
  encontro(d,dt,o){if(d.encontro=='cachalote')clique(d,dt);if(d.encontro=='atolla')estica(d,o);return d.tr>=o.seg},
  // dois clarões ao longe, um mais perto que o outro, e no terceiro ela passa. Só vale como vista aí
  clarao(d,dt,o){if(passaT(d,5.6))viu(d,'clarao');return d.tr>=o.seg},
  tubarao:ronda(3,.735,'encosta'),fantasma:ronda(3,.52,'vulto'),magna:ronda(9.5,.22,'fio-vidro'),dumbo:passante(2.4),galinha:passante(2.4),vibora:passante(2.6),
  // Aos 8.173 m os motores ligam sozinhos e quase param o barco: é a fundura escrita no bilhete. O peixe chega devagar ao vidro, e então os motores desligam. Ele fica, e o barco não. A força é ajuste do jogo; o peixe nunca passa dos 17 cm/s que mediram num parente dele
  peixe(d,dt,o){const s=o.seg-15;if(d.tr<11+s){d.alvo=.15;d.fm=4700}else if(d.tra<11+s){d.alvo=null;d.fm=0}if(passaT(d,6))viu(d,'caracol');if(passaT(d,13+s))ev(d,'casco');return d.tr>=o.seg},
  camada(d,dt){if(passaT(d,3))viu(d,'machado');if(d.encontro=='cachalote')clique(d,dt)},
  gotas(d,dt,o){for(const t of[1.2,2.9,4.6])if(passaT(d,t)){ev(d,'gota');d.pingo=Math.min(1,d.pingo+.35)}
   if(d.k==0&&d.tr>1.4&&d.tocou){d.k=1;resp(d,14);d.tocou=0}else if(d.k==1&&(d.dito[14]||d.falha=='voz')&&d.tocou){d.k=2;d.limpo=1;d.lp=0;ev(d,'limpou');d.tocou=0}
   return d.k==2?(d.aux+=dt)>1.6:d.tr>=o.seg&&!(d.k==1&&(viaja(d)||d.fala))},
  pergunta2(d,dt,o){if(passaT(d,6))ev(d,'casco');return pergunta(d,o,15)},
  // o meio do caminho: chama (ou o barco chama sozinho), os dois respondem juntos, e ele avisa o navio sem apertar nada
  meio(d,dt,o){if(d.k==0){if(d.chamou)d.k=1;else if(d.tr>3.5&&!d.som.length){chama(d);d.k=1}}
   else if(d.k==1){if(!d.som.some(s=>s.q!='fala')){d.k=2;ev(d,'avisa');resp(d,16)}}
   return d.k==2&&!d.som.length&&!d.fala&&!d.fila.length&&d.tr>=Math.min(o.seg,10)&&(d.aux+=dt)>.8},
  // no meio das duas quedas mais compridas alguma coisa grande passa pelo vidro, de baixo para cima, em menos de um segundo: o barco é que está caindo. Ninguém fala dela. pas: onde a neve estava quando ela apareceu lá embaixo
  corre(d,dt,o){sozinho(d);if(d.f=='escuro'&&o.seg>=LONGA&&(o.z==8165||o.z==5375&&!d.bl&&!d.vida.includes('fantasma'))&&passaT(d,(o.z==8165?.5:.36)*o.seg)){d.pas=d.neve;ev(d,'vulto')}},azul(d){if(d.f=='penumbra'&&d.encontro=='cachalote'&&d.z>565)return}};
 const clique=(d,dt)=>{if(d.z<480||d.z>562)return;if((d.ping-=dt)<=0){d.ping=.9;ev(d,'clique')}};
 function pergunta(d,o,r){if(passaT(d,.3))diz(d,13);if(d.k==0){if(d.tr>1.1&&d.tocou){d.k=1;d.calado=0;resp(d,r);d.tocou=0}else if(d.tr>=o.seg){d.calado++;return true}return false}return d.tr>=o.seg&&!d.som.length||d.k==1&&!d.som.length&&!d.fala&&!d.fila.length&&(d.aux+=dt0)>.6}
 // o farol acende sozinho se ninguém o acendeu: no sifonóforo, que aparece de repente na frente do vidro, ou a 1.200 m. Até ali só há faíscas
 const acende=(d,mudo)=>{if(!d.farol&&d.z>1195&&d.i<16){d.farol=d.mexFarol=1;if(!mudo)ev(d,'farol')}};
 function sozinho(d){if(!d.mexFarol&&!d.farol&&(d.cena=='sifonoforo'?d.tr>1.3:d.z>1195)){d.farol=1;d.mexFarol=1;if(d.lus>.3)ev(d,'farol')}}

 // ---------- Botão grande ----------
 const T0=t=>({t,s:0,off:0}),S1=t=>({t,s:1,off:0}),NADA={t:'',s:0,off:1};
 const B={ima:T0('Testar o ímã'),copo:T0('Amarrar o copinho'),pode:T0('Pode soltar'),tanque:S1('Encher o tanque'),olhos:S1('Fechar os olhos'),pinga:T0('Está pingando'),limpa:T0('Limpar o vidro'),bem:T0('Tudo bem'),escuta:S1('Escutar'),naosei:T0('Não sei'),segue:T0('Continuar'),deixa:S1('Deixar descer'),cheguei:T0('Cheguei'),anda:S1('Andar'),desce:S1('Descer'),fundo:T0('Fundo'),fio:T0('Tem um fio aqui'),empurra:S1('Empurrar'),lama:S1('Colher lama'),apaga:T0('Apagar tudo'),peso:S1('Soltar o peso')};
 const agir=d=>d.fim?NADA:F[d.f].bot&&F[d.f].bot(d)||NADA;
 const botEscuro=d=>{const o=d.L.escuro[d.j];if(!o)return NADA;const c=o.cena;
  // uma vez só: o resto da descida é para ver
  if(c=='corre')return o.z==8165&&d.tr>.6&&d.tr<o.seg-.8&&!d.som.length&&!d.fala?B.olhos:NADA;
  if(c=='gotas')return d.k==0?d.tr>1.4&&d.tr<o.seg-1?B.pinga:NADA:d.k==1&&d.dito[14]?B.limpa:NADA;
  if(c=='pergunta2')return d.k==0&&d.tr>1.1?B.bem:NADA;return NADA};

 // ---------- Fase por fase ----------
 // os segundos do navio: falas, e quando cada uma das duas coisas pode ser feita. auto: depois de quanto tempo a Nair faz por ela
 const NAVIO={inteiro:{f:[[1,1],[2,4.9],[4,9.9],[5,17.4],[6,22],[7,25.6]],b:[11.5,23.2],auto:4,fecha:25.6},curto:{f:[[1,.8],[2,4.5],[4,9.2],[5,16.4],[6,20.9],[7,24.4]],b:[10.6,22.1],auto:3,fecha:24.4},segunda:{f:[[1,.8],[34,5],[7,16]],b:[7.6,11],auto:4,fecha:16}};
 const altura=(d,t)=>.5*Math.sin(t*.7854+d.fa)+.22*Math.sin(t*1.19+d.fb);     // a onda de lá de cima: 8 s e 5,3 s, ajuste do jogo
 const curto=d=>d.modo=='curto';
 const segura=(d,dt)=>{d.sem=d.seg?0:d.sem+dt;return d.seg};
 // pesinho: cada vez que se larga o botão cai um, até o limite da fase
 const pesinho=(d,lim)=>{if(d.largou&&d.ps>0&&d.aux<lim){d.ps--;d.aux++;ev(d,'pesinho')}};
 // são 14 toneladas: mesmo devagar o barco bate, o que está pendurado balança, e a lama sobe e tapa o vidro por uns segundos
 function pousa(d,z){const v=d.v,j=v<.35?'fumaca':v<=.95?'leite':'duro';d.z=z;d.v=0;d.alvo=0;d.lama=j=='fumaca'?.35:j=='leite'?.8:1;d.lamaT=j=='fumaca'?6:j=='leite'?12:40;d.tv=0;d.sujo=j=='fumaca'?.6:j=='leite'?.9:1;tranco(d,j=='fumaca'?.4:j=='leite'?.6:.8,-6);ev(d,'pouso:'+j)}
 // um tranco no barco: a imagem treme, a porca pula e fica balançando. No modo calmo, um quarto
 const tranco=(d,k,pv,s=1)=>{if(calmo(d))k*=.25;d.sv+=Math.sign(pv)*(calmo(d)?7:12+14*k)*s;d.tranco=Math.max(d.tranco,k);d.osc=Math.max(d.osc,k);d.pv+=pv*k};
 // andar na horizontal: hv é a velocidade para a frente. No chão ele primeiro se levanta uns 2 m
 function anda(d,dt,quer,alto){d.hv+=(+quer-d.hv)*Math.min(1,dt*1.3);if(d.hv<.002)d.hv=0;d.motor=Math.max(d.motor,quer?.5:0);if(alto!==undefined)d.alvo=cl((alto-d.z)*.5,-.35,.35);if(d.hv>.05)d.andou+=d.hv*dt}
 // ninguém mexe há 5 minutos, na beirada ou no fundo: o navio solta o peso
 const esquecido=(d,dt)=>{if(d.seg||d.tocou||d.vivo)d.parado=d.pede=0;else d.parado+=dt;if(d.pede<2&&d.parado>150+80*d.pede){d.pede++;diz(d,39)}if(d.parado>300){diz(d,40);solta(d,'navio');return true}return false};
 function solta(d,quem){d.vf=0;d.subindo=1;d.arr=0;d.livre=1;d.alvo=null;d.hv=0;d.olhos=0;d.apagado=0;d.quem=quem||'';const la=d.z>L.pat-1;vai(d,'peso');d.seco=la?0:1}
 const calmo=d=>d.modo=='calmo';
 // nas quedas do modo calmo a parte forte dura 10 s: depois os motores seguram, e o relógio paga a diferença
 const freiaCalmo=d=>{d.alvo=.7;d.fm=4600};

 const F={
  navio:{passo(d,dt){const N=d.N;for(const[k,t]of N.f)if(passa(d,t))diz(d,k);
    if(d.k<2&&d.t>N.b[d.k]){if(d.tocou||d.t>N.b[d.k]+N.auto){const k=d.k++;d.aux=d.t;d.tocou=0;if(k==0){ev(d,'clac');if(!d.segunda)d.som.push({q:'fala',k:3,falta:1.5})}else ev(d,'copinho')}}
    if(d.t>N.fecha)d.tampa=Math.min(.15,d.tampa+dt*.1);
    if(d.t>=(d.segunda?19:dur(d))&&d.k>1&&!d.fala)prox(d)},
   bot:d=>d.k<2&&d.t>d.N.b[d.k]?[B.ima,B.copo][d.k]:NADA},
  // no gancho: a escotilha fecha, o convés sai de baixo, e largam no primeiro cavado depois da hora
  gancho:{ini(d){d.onda=altura(d,d.T)},passo(d,dt){const c=curto(d),a=altura(d,d.T),b=altura(d,d.T+.05),z0=d.z;d.onda=a;d.tampa=cl(.15+d.t/(c?2.6:3.6),0,1);if(passa(d,c?3:5))diz(d,8);if(passa(d,2))ev(d,'aco');
    if(d.k==0){d.z=-6*sua(cl((d.t-1.5)/4,0,1));if(d.t>(c?8:9.5)&&(b-a>0&&a<-.1||d.t>(c?13:15))){d.k=1;ev(d,'larga')}}
    else{if(!d.aux&&d.z<3.6)d.z+=(d.z<0?1.5:1.2)*dt;else naBoia(d,cl((d.aux+=dt)/2.5,0,1));if(z0<0&&d.z>=0)ev(d,'mergulha');if(z0<1.5&&d.z>=1.5)ev(d,'bomba')}
    d.v=(d.z-z0)/dt;if(d.z>0)d.neve+=d.v*dt;if(d.aux>1.4)prox(d)}},
  // parado a 4 m só o tempo de a mergulhadora encostar a mão no vidro
  boia:{passo(d,dt){const c=curto(d),z0=d.z;naBoia(d);d.v=(d.z-z0)/dt;d.neve+=d.v*dt;if(passa(d,c?1.9:2.5))ev(d,'bate');if(passa(d,c?3:4))diz(d,9);if(passa(d,40))diz(d,10);
    if(d.t>(c?6.5:7.5)&&d.tocou){d.tocou=0;prox(d);return}if(d.t>300)acaba(d)},
   bot:d=>d.t>(curto(d)?6.5:7.5)?B.pode:NADA},
  queda1:{passo(d,dt){
    if(d.k==0){const z0=d.z;naBoia(d);d.v=(d.z-z0)/dt;d.neve+=d.v*dt;if(passa(d,.3))ev(d,'acena');if(d.t>d.larga1){d.k=1;d.aux=d.t;ev(d,'vao')}}
    // o gancho abre, e por meio segundo nada acontece. Aí o cabo larga no cavado da onda, e o barco já sai andando (ajuste do jogo)
    else if(d.k==1){d.v=0;if(d.t>d.aux+.6){d.k=2;d.aux=0;d.livre=1;d.arr=1;d.v=.55;d.saiu=d.rel;tranco(d,.55,7);ev(d,'solta')}}
    else{d.aux+=dt;d.tr=d.aux;if(d.arr&&d.z>=92){d.arr=0;ev(d,'arranque')}
     if(calmo(d)&&d.aux>10){freiaCalmo(d);d.tr=d.aux-10;if(corre(d,dt,95,42))return prox(d)}
     // o resto é azul sem nada: o relógio passa por ele
     else if(d.aux>35){d.tr=d.aux-35;if(corre(d,dt,95,curto(d)?4.5:6))return prox(d)}
     if(d.z>=95)prox(d)}}},
  // a água fria é mais pesada: ele para sozinho. Aí os motores seguram até o tanque encher
  agua:{passo(d,dt){const q=MED[d.modo];
    if(d.k==0){d.alvo=null;d.quer=1+(81/q.agua-1)*1.22*sua(cl(d.t/3,0,1));if(d.v<.05&&d.t>2){d.k=1;d.aux=0;d.v=0;ev(d,'parou');resp(d,11,.3)}}
    else if(d.k==1){d.alvo=0;d.aux+=dt;if(d.seguro>=2||d.aux>15){d.k=2;d.aux=0;ev(d,'bomba')}}
    else{d.alvo=0;d.aux+=dt;d.tq=Math.min(1,d.aux/3.4);if(d.aux>2.6)prox(d)}},
   bot:d=>d.k==1&&d.aux>(curto(d)?1:2.4)?B.tanque:NADA},
  queda2:{ini(d){ev(d,'vao')},passo(d,dt){d.tq=Math.min(1,d.tq+dt/3.4);if(d.t<.8){d.v=0;d.alvo=0;d.fm=9000;return}if(passa(d,.8)){tranco(d,.4,6);ev(d,'solta')}d.fm=0;d.alvo=null;
    if(!d.cabo&&d.z>=200){d.cabo=1;ev(d,'cabo-acaba')}if(!d.aux&&d.z>=206){d.aux=1;diz(d,12)}
    if(calmo(d)&&d.t>10.8){freiaCalmo(d);d.tr=d.t-10.8;if(d.z<206)corre(d,dt,207,33);else d.alvo=null}
    if(d.z>=205&&d.t>=dur(d))prox(d)}},
  penumbra:{passo(d,dt){if(!d.jaCabo&&d.z>=206&&!d.dito[12]&&d.t<1&&!d.som.length&&!d.fila.length){d.jaCabo=1;diz(d,12)}if(trechos(d,dt,d.L.penumbra))prox(d)}},
  escuro:{ini(d){d.ping=6},passo(d,dt){sozinho(d);if(trechos(d,dt,d.L.escuro))prox(d)},bot:botEscuro},
  // um estalo grave, e ninguém sabe o que foi. Nas outras descidas, a terra treme no lugar dele, ou a voz some e aqui não acontece nada
  // antes dele a cabine se cala (VEM segundos). O som forte vem do nada, e depois dele quase nada por uns 15 s
  estalo:{ini(d){d.cena='estalo';if(d.falha!='voz')ev(d,'prende')},
   passo(d,dt){if(d.falha=='voz'){if(d.t>5)prox(d);return}const c=curto(d);
    if(d.k==0){if(d.t<VEM)return;const k=d.falha=='terra'?.35:1;ev(d,d.falha=='terra'?'terra':'estalo');ev(d,'poeira');if(k==1){d.estalou=1;if(!calmo(d))d.pisca=1}tranco(d,k,14,.5);d.k=1;d.tr=0;d.aux=3;return}
    d.escuta+=((d.seg&&d.lab=='Escutar'?1:0)-d.escuta)*Math.min(1,dt*(d.seg?1.6:2.5));if(d.escuta>.7&&(d.aux-=dt)<0){d.aux=2+3*sorte(d);ev(d,'casco')}
    if(calmo(d)&&passa(d,VEM+5))diz(d,13);                                       // já vinha descendo: não é resposta
    if(d.k==1){if((d.tr+=dt)>toc(d.z)+1.2){diz(d,17);d.k=2;d.tr=0}}
    else if(d.k==2){d.tr+=dt;if(d.tr>(c?1:2.2)&&d.tocou){d.k=3;d.tr=0;d.calado=0;resp(d,18,1.8)}
     else if(d.calado>=1){if(d.tr>15&&!d.b1){d.b1=1;diz(d,39)}if(d.tr>28&&d.b1==1){d.b1=2;diz(d,39)}if(d.tr>41){diz(d,40);solta(d,'navio')}}
     else if(d.tr>20){d.calado++;if(d.calado<3)d.k=5;}}
    else if(d.k==3){if(d.dito[18]&&!d.som.length){d.tr+=dt;if(d.tr>(c?1.6:2.4)&&d.tocou){d.k=4;d.tr=0;resp(d,19,0,1)}else if(d.tr>20)d.k=5}}
    // mandou continuar, continua: a resposta dela chega no caminho
    else if(d.k>=4&&(d.tr+=dt)>.8&&!viaja(d)&&!d.fala){d.escuta=0;prox(d)}},
   bot:d=>d.falha=='voz'||!d.k?NADA:d.k==1?d.tr>1.4?B.escuta:NADA:d.k==2?d.tr>(curto(d)?1:2.2)?B.naosei:B.escuta:d.k==3?d.dito[18]&&d.tr>(curto(d)?1.6:2.4)?B.segue:NADA:NADA},
  freia:{passo(d,dt){if(d.z>=L.pat)return chega(d,L.pat);if(d.j<2){if(d.j==1)d.alvo=.8;if(trechos(d,dt,d.L.freia)){d.j=2;d.aux=0;d.sem=0;d.cena='chega'}return}
    d.alvo=segura(d,dt)?.8:d.sem>12?.3:0;pesinho(d,6)},
   bot:d=>d.j>1?B.deixa:NADA},
  beirada:{ini(d){if(d.lama<.3)d.lama=.3;viu(d,'pepino')},passo(d,dt){const c=curto(d),q=MED[d.modo];if(esquecido(d,dt))return;
    if(d.k==0){d.alvo=0;d.z=L.pat;d.v=0;if(d.t>(c?2.5:3.5)&&d.tocou){d.k=1;d.aux=d.t;resp(d,21);if(d.tc<-3)chama(d)}}
    // a resposta vem no meio do caminho até a quina
    else if(d.k==1){d.alvo=0;if(d.t>d.aux+1.6)d.k=2}
    else if(d.k==2){const b0=d.borda,vai_=d.seg&&d.lab=='Andar';anda(d,dt,vai_&&d.borda>-2.6?d.borda<3.2&&d.borda>-.9?.6:1:0,L.pat-2);d.borda-=d.hv*dt;d.h-=d.hv*dt;
     if(b0>0&&d.borda<=0)ev(d,'borda');if(b0>-1.2&&d.borda<=-1.2&&!calmo(d)&&!d.segunda){d.suja=1;ev(d,'punhado')}else if(b0>-1.2&&d.borda<=-1.2&&d.segunda&&!calmo(d)){d.suja=1;ev(d,'punhado')}
     if(d.borda<=-2.6&&d.hv<.12){d.k=3;d.aux=0;d.gq=180}}
    // ele se vira para a parede com a vista ainda nos pés: primeiro só há preto, depois a quina entra por cima, e um torrão se solta dela e cai até sumir. Ninguém fala
    else{anda(d,dt,false,L.pat-2);d.aux+=dt;if(d.tor<0&&d.aux>4.2){d.tor=0;ev(d,'torrao')}if(!d.jaDez&&d.aux>(calmo(d)?4:40)){d.jaDez=1;diz(d,10)}if(d.seg&&d.lab=='Descer')prox(d)}},
   // no alto da queda ninguém manda descer antes de ter olhado para baixo
   bot:d=>d.k==0?d.t>(curto(d)?2.5:3.5)?B.cheguei:NADA:d.k==2?B.anda:d.k==3&&d.aux>(curto(d)?8:8.6)?B.desce:NADA},
  parede:{ini(d){ev(d,'vao');d.gq=180;acende(d)},passo(d,dt){d.hv*=1-Math.min(1,dt);const q=MED[d.modo];d.parede=Math.max(0,d.z-L.pat+2);
    if(d.k==0){d.v=0;d.alvo=0;if(passa(d,.05)&&!d.segunda)resp(d,22);if(d.t>1){d.k=1;ev(d,'cai')}}
    else if(d.k==1){const s=segura(d,dt);d.alvo=s?calmo(d)&&d.t>11?.8:1.4:d.sem>12?.3:0;if(d.parede>2)viu(d,'penas');if(d.parede>=q.parede){d.k=2;d.tr=0;d.z1=d.z;d.h1=d.h;d.n1=d.neve}}
    // a encosta não é a pique: quem desce reto vê a pedra se afastar, e correr cada vez mais, até a luz não chegar nela. Só então o barco volta ao rumo. Nenhum corte. vf: a velocidade da água ali, que não é a do relógio
    else{const u=d.tr/q.some;d.vf=calmo(d)?1.2:1.4+2.4*sua(cl(u/.4,0,1))-2.9*sua(cl((u-.72)/.28,0,1));d.alvo=.2;if(!d.som.length)d.tr+=dt;const f=corre(d,dt,q.cade,q.some);d.h=d.h1+(55-d.h1)*cl((d.z-d.z1)/(q.cade-d.z1),0,1);d.gq=d.tr>q.some*.74?360:180;d.hv+=(Math.cos(d.gira*Math.PI/180)-d.hv)*Math.min(1,dt*2);if(f){d.h=55;prox(d)}}},
   bot:d=>B.desce},
  // nada acontece, e é esse o caso
  cade:{ini(d){d.aux=d.vf=0;acende(d)},passo(d,dt){if(d.z>=L.fundo)return chega(d,L.fundo);d.hv*=1-Math.min(1,dt);d.alvo=segura(d,dt)?.85:d.sem>12?.3:0;pesinho(d,4);
    // a 18 m o preto embaixo fica menos preto. Logo depois passa o número que o navio deu, e o chão não está ali
    if(!d.jaClaro&&d.z>=L.fundo-18){d.jaClaro=1;ev(d,'claro');acende(d)}if(!d.jaNum&&d.z>=L.nair){d.jaNum=1;ev(d,'numero')}
    // lama que se soltou lá em cima passa por ele aos 10.903 m e continua (o desenho é procura, em fossa3d.js). No fim o sopro dos motores levanta lama antes de ele tocar
    if(!d.jaCai&&d.z>=10904.5){d.jaCai=1;if(d.z<10908)ev(d,'escorre')}if(d.z>L.fundo-1.5){d.lama=Math.max(d.lama,.34*(1-(L.fundo-d.z)/1.5));if(!d.jaQuase){d.jaQuase=1;ev(d,'quase')}}
    if(calmo(d))if(d.nc<4&&d.z>=10890+10*d.nc)diz(d,d.nc++&1?10:19)},
   bot:d=>B.desce},
  grilo:{ini(d){acende(d);d.gira=d.gq=0;d.h=MED[d.modo].grilo;if(d.lama<.3)d.lama=.3},passo(d,dt){const g=d.grilo,w=d.fio;if(esquecido(d,dt))return;
    if(d.k==0){d.alvo=0;d.z=L.fundo;d.v=0;if(d.t>1.2&&d.tocou){d.k=1;d.aux=d.t;resp(d,23);if(d.tc<-4)chama(d)}}
    else if(d.k==1){const z0=MED[d.modo].grilo;if(d.t>d.aux+1){anda(d,dt,d.seg&&g.z>3.7,L.fundo-.4);g.z-=d.hv*dt;g.x=-d.fio.lado*(.5+8.5*sua(cl((g.z-3.4)/(z0-3.4),0,1)));d.h=Math.hypot(g.x,g.z)}if(g.z<=3.8&&d.hv<.2){d.k=2;d.aux=0;w.perto=1}}
    else{anda(d,dt,false,L.fundo-.4);
     if(!w.roca)d.gq=0;                                          // largou o fio: o barco volta devagar ao rumo, senão o que vem depois fica fora do vidro
     if(d.k==2){d.aux+=dt;if(d.tocou){resp(d,24);d.k=3;d.aux=0}else if(d.aux>6){d.k=3;d.aux=0}}
     else if(d.k==3)empurra(d,dt);
     else{g.vem=1;d.aux+=dt;if(d.aux>1.5&&!d.som.length&&!d.fala&&!d.fila.length&&(d.t>=dur(d)||d.aux>24)){prox(d)}}}},
   bot:d=>d.k==0?d.t>2.4?B.fundo:NADA:d.k==1?d.t>d.aux+1?B.anda:NADA:d.k==2?B.fio:d.k==3?B.empurra:NADA},
  // primeiro o escuro, que é para todo mundo. Depois a lama, um passeio curto para quem ainda tem os dois motores, e o peso
  fica:{ini(d){d.andou=0;d.alvo=0;d.gq=0},passo(d,dt){if(esquecido(d,dt))return;const quieto=!d.seg;
    if(d.apagado>0){d.hv*=1-Math.min(1,dt);d.alvo=0;d.aux+=dt;if(d.aux-dt<5&&d.aux>=5)ev(d,'terra');for(const t of[2.6,8.6,14.2])if(d.aux-dt<t&&d.aux>=t)ev(d,'gota');if(d.aux-dt<10.6&&d.aux>=10.6&&!calmo(d))ev(d,'esfrega');if(d.aux>18){d.apagado=Math.max(0,d.apagado-dt*.8);if(!d.camarao){d.camarao=1;viu(d,'hirondellea');ev(d,'luz-volta')}if(!d.apagado){d.sem=0}}return}
    if(d.apagou&&d.aux<24)d.aux+=dt;
    d.sem=quieto?d.sem+dt:0;if(!d.apagou&&d.sem>30){d.pulou=1;d.sem=0}if(!d.motorE&&d.apagou+d.pulou)viu(d,'xeno');if(!d.ja28&&(d.quieta=d.seg?0:d.quieta+dt)>50){d.ja28=1;diz(d,28)}
    if(d.lab=='Colher lama'){if(d.seguro>=3){d.pote=1;ev(d,'pote')}anda(d,dt,false)}
    else if(d.lab=='Andar'){anda(d,dt,d.seg,L.fundo-.4);if(d.andou>MED[d.modo].xeno-4.5)viu(d,'xeno')}
    else{anda(d,dt,false);if(d.lab=='Apagar tudo'&&d.tocou){d.apagado=1;d.apagou=1;d.aux=0;d.tocou=0;ev(d,'apaga')}else if(d.lab=='Soltar o peso'&&d.seguro>=1)solta(d)}},
   bot(d){if(d.apagado>0||d.apagou&&d.aux<24)return NADA;if(!d.apagou&&!d.pulou)return d.t>1.6?B.apaga:NADA;if(!d.pote)return B.lama;return d.motorE&&d.andou<MED[d.modo].passeio&&d.sem<25?B.anda:B.peso}},
  // o ímã solta. Um segundo em que nada acontece, e então o chão despenca
  peso:{ini(d){ev(d,'clac');d.subindo=1;d.alvo=null},passo(d,dt){if(d.t<1){d.v*=1-Math.min(1,dt*2);d.preso=1}else d.preso=0;if(passa(d,1.02)){tranco(d,d.seco?.45:.75,-12);ev(d,'sobe')}if(passa(d,.02)&&d.quem!='navio')resp(d,d.grilo.solto?29:20);if(d.t>1.2&&(d.z<=16||d.t>=(d.seco?6:dur(d))))prox(d)}},
  // o Grilo passa no meio do vidro, perto
  subida:{ini(d){const g=d.grilo;if(g.solto){g.x=.45*d.fio.lado;g.z=2.9}const l=[],S=SUBIDA[d.modo],z=d.z,de=(c,z0)=>{const o=S.find(o=>o.cena==c);return{cena:c,z:o.z,seg:Math.max(2.5,o.seg*cl((z-o.z)/(z0-o.z),0,1))}};
    if(g.solto&&z-fundoGrilo(d)>14)l.push({...S[0]},{...S[1]});if(z>3300)l.push(de('vazio',10600));if(z>600)l.push(de('luzes',3300));if(z>16)l.push(de('azul',600));l.push({...S[5]});d.L.subida=l;d.j=0;abre(d,l)},
   passo(d,dt){const l=d.L.subida,o=l[d.j],c=o.cena;d.tra=d.tr;if(!d.som.length||c=='grilo'||c=='tona')d.tr+=dt;const r=d.z-fundoGrilo(d);let f=false;
    if(!d.veio&&d.z<400){d.veio=1;if(c!='tona'&&d.mz>1000)resp(d,30)}
    if(c=='corre'){const s=cl(d.tr/o.seg,0,.985);d.quer=cl((r-7)*6*s/(o.seg*(1-s)*(1+2*s))/1.6,1,900);f=r<7.5}
    else if(c=='grilo'){if(!d.passouG&&r<1){d.passouG=1;ev(d,'grilo-passa');d.som.push({q:'cri',falta:.05})}f=d.tr>=o.seg&&r<-3||r<-9}
    else if(c=='tona'){if(d.k==0){if(d.z<=.2){d.k=1;d.aux=0;d.v=0;ev(d,'tona')}}else{d.aux+=dt;const t=d.aux;d.onda=altura(d,d.T);d.z=2.1*Math.exp(-t/2)*Math.sin(t*1.5-.35)+.8;d.livre=0;if(t>1.6&&!d.fa31){d.fa31=1;d.som.push({q:'fala',k:31,falta:.1})}if(t>5.6&&!d.fala&&!d.som.length){acabaMergulho(d);return}}}
    else{if(d.tra<=0){if(c=='vazio'||c=='luzes'&&d.farol){if(d.farol){d.farol=0;ev(d,'farol')}}if(c=='luzes'){ev(d,'musica');viu(d,'faisca')}}
     if(c=='luzes'&&(d.ping-=dt)<=0){d.ping=.5+.9*sorte(d);ev(d,'faisca')}f=corre(d,dt,o.z,o.seg,-1)}
    if(f){d.j++;abre(d,l)}}},
  conves:{ini(d){const c=curto(d),l=[];d.livre=0;d.z=0;d.v=0;d.farol=0;d.vigia='frente';if(d.estalou&&!d.segunda)l.push(['tampa',32,c?6.3:8]);if(d.suja)l.push(['lama',33,c?4:5.2]);if(d.mz>300)l.push(['copinho',35,c?3:3.8]);if(d.fio.preso)l.push(['fio',36,4]);
    if(d.grilo.solto)l.push(['fita',37,c?12.3:16.8],['foto',0,c?4.6:6.8]);else l.push(['nada',38,4.5]);d.fl=l;d.k=-1;objeto(d)},
   passo(d,dt){const o=d.fl[d.k];d.mesa.t+=dt;if(d.mesa.id=='fita'&&d.mesa.t>4&&!d.tocaFita){d.tocaFita=1;ev(d,'fita');viu(d,'bryde')}if(d.mesa.t>o[2]&&!d.fala||d.tocou&&d.mesa.t>.5){if(d.fala)d.fala=null;d.fila.length=0;objeto(d)}},
   // a mesa anda sozinha, e na primeira vez o botão demora a vir: ninguém precisa apertar nada aqui. Quem ouve a fita pela primeira vez a ouve inteira
   bot:d=>d.mesa&&d.mesa.t>(d.mesa.id=='fita'&&!d.segunda?d.fl[d.k][2]-.4:d.segunda?.5:2.4)?B.segue:NADA}};
 function objeto(d){const o=d.fl[++d.k];if(!o){acaba(d);return}d.mesa={id:o[0],t:0};ev(d,'mesa:'+o[0]);if(o[1])d.som.push({q:'fala',k:o[1],falta:0})}
 // preso na boia, o barco sobe e desce com a onda. q: quanto ela já o pegou. A onda segue d.T, e não a hora da fase: senão ele pularia a cada fase nova
 const naBoia=(d,q=1)=>{d.onda=altura(d,d.T);d.z+=(4-d.onda*.78-d.z)*.05*q};
 const dur=d=>FASES[d.modo][d.i].seg;
 function acaba(d){if(d.fim)return;d.fim=d.grilo.solto?'grilo':'voltou';ev(d,'fim')}
 function acabaMergulho(d){vai(d,'conves')}
 function chega(d,z){pousa(d,z);prox(d)}
 // empurrar o Grilo: a lama larga com uns 6 s de empurrão ao todo. Mais de 3 s de uma vez e o jato puxa o fio; mais de 8 s e um motor para. O certo é largar
 function empurra(d,dt){const g=d.grilo,w=d.fio,s=d.seg&&d.lab=='Empurrar';
  if(s){d.emp+=dt;d.motor=1;g.vem=Math.min(1,g.vem+dt*(w.roca?.3:1)/6);if(d.emp>3&&!w.roca&&d.motorE){w.roca=1;w.preso=1;d.sai=0;ev(d,'roca');if(!d.ja25){d.ja25=1;resp(d,25)}}
   // graus por segundo: dá para ver o Grilo escorregar de lado no vidro, e ele não sai da vista (ajuste do jogo)
   if(w.roca)d.vg+=(-w.lado*3-d.vg)*Math.min(1,dt*.7);if(d.emp>8&&d.motorE){d.motorE=0;ev(d,'motor-para');resp(d,27);w.roca=0;ev(d,'escorrega')}}
  else{d.emp=0;if(w.roca&&(d.sai+=dt)>4){w.roca=0;ev(d,'escorrega')}}
  if(!w.roca||!s)d.vg*=1-Math.min(1,dt*1.5);d.gira+=d.vg*dt;
  if(g.vem>=1&&!w.roca){g.solto=1;d.k=4;d.aux=0;ev(d,'bota');ev(d,'grilo-solto');resp(d,26)}}

 // ---------- Chamar ----------
 function chama(d){if(d.tc>0)return false;d.tc=2;d.chamou=1;ev(d,'chama');d.som.push({q:'toc',falta:Math.max(.05,toc(d.z))});if(longe(d)<=L.ouve)d.som.push({q:'cri',falta:Math.max(.05,cri(d))});return true}

 // ---------- Um passo ----------
 let dt0=1/120;
 const VEM=1.7;
 // para onde a vista se inclina sozinha: 1 é a janela dos pés. Curto, e só onde o que importa está embaixo
 const olhaPes=d=>d.f=='queda1'?d.k==2&&d.aux<4.2:d.f=='queda2'?d.z>181&&d.z<197.5:d.f=='beirada'?d.k==2&&d.borda<2.6||d.k==3&&d.aux<9.6:d.f=='cade'?d.t>4&&d.z<L.fundo-3.7:d.f=='peso'?d.t>.9&&d.t<(d.seco?2.6:8.4):false;
 // mando: agir 0 ou 1 (segurando). a, chama, farol, vigia: contas que só sobem, um aperto cada. sobe: 1 quando a alavanca foi confirmada. mexe: conta que sobe quando a pessoa vira a vista. copo: 0 a 2, o desenho do copinho
 function passo(d,dt,m){if(d.fim)return d;dt0=dt;const o=d.m0||(d.m0={a:m.a|0,chama:m.chama|0,farol:m.farol|0,vigia:m.vigia|0,mexe:m.mexe|0});
  d.T+=dt;d.lp+=dt;d.ta=d.t;d.t+=dt;d.quer=1;d.motor*=1-Math.min(1,dt*3);d.chamou=0;
  const lab=agir(d).t;if(lab!=d.lab){d.lab=lab;d.tl=0;d.seguro=0;d.trava=m.agir?1:0}else d.tl+=dt;if(!m.agir)d.trava=0;
  d.tocou=lab&&(m.a|0)>o.a&&d.tl>.12?1:0;d.segA=d.seg;d.seg=m.agir&&!d.trava&&lab?1:0;d.largou=d.segA&&!d.seg&&d.tl>.12?1:0;if(d.seg)d.seguro+=dt;else if(lab=='Soltar o peso')d.seguro=0;
  d.vivo=(m.a|0)>o.a||(m.chama|0)>o.chama||(m.farol|0)>o.farol||(m.vigia|0)>o.vigia||(m.mexe|0)>o.mexe?1:0;if(d.vivo||d.seg)d.calado=0;if(m.copo!==undefined)d.copo=cl(m.copo|0,0,2);
  d.tc-=dt;const mar=d.i>=3&&d.i<17;
  if((m.chama|0)>o.chama&&mar&&d.f!='subida'||(m.chama|0)>o.chama&&d.f=='subida'&&d.cena!='tona')chama(d);
  if((m.farol|0)>o.farol&&mar&&!d.apagado){if(d.farol&&!d.rele)d.teima=1;else d.farol=d.farol?0:1;d.mexFarol=1;if(!d.farol)d.ping=Math.min(d.ping,.5);ev(d,'farol')}
  if((m.vigia|0)>o.vigia&&d.i>0&&d.i<17){d.vigia=d.vigia=='pes'?'frente':'pes';ev(d,'vigia')}
  o.a=m.a|0;o.chama=m.chama|0;o.farol=m.farol|0;o.vigia=m.vigia|0;o.mexe=m.mexe|0;
  // a alavanca: antes de soltar da boia, desembarca; depois, sobe
  if(m.sobe&&!d.subindo&&d.i<16){if(d.i<3){acaba(d);return d}ev(d,'alavanca');solta(d)}
  if(d.olhos>0||lab=='Fechar os olhos')d.olhos=cl(d.olhos+(d.seg&&lab=='Fechar os olhos'?dt*1.6:-dt*3),0,1);
  F[d.f].passo(d,dt);if(d.fim)return d;
  // som que viaja. O tempo dele é o da tela, sempre
  // quem desce enquanto espera, espera mais: a volta do som é mais comprida
  for(let i=0;i<d.som.length;i++){const s=d.som[i];if(s.solto)s.falta+=Math.max(0,d.v)*d.ritmo*dt/1540;if((s.falta-=dt)>0)continue;d.som.splice(i--,1);if(s.q=='fala')d.fila.push(s.k);else{ev(d,s.q);if(s.q=='toc')d.lz.n=1;else{d.lz.g=1;const x=d.grilo.x*(d.h<80?1:0),y=-(fundoGrilo(d)-d.z),z=d.h<80?d.grilo.z:d.h,q=Math.hypot(x,y,z)||1,a=d.gira*Math.PI/180,c=Math.cos(a),e=Math.sin(a);d.seta=[(x*c-z*e)/q,y/q,(x*e+z*c)/q]}}}
  if(d.fala){if((d.fala.t+=dt)>=dura(d.fala.k))d.fala=null}if(!d.fala&&d.fila.length){const k=d.fila.shift();d.fala={k,t:0};d.dito[k]=1;ev(d,'fala:'+k)}
  // com som no caminho, o relógio do painel anda no passo normal
  if(viaja(d))d.quer=Math.min(1,d.quer);d.ritmo+=(d.quer-d.ritmo)*Math.min(1,dt*(d.quer<d.ritmo?14:9));if(Math.abs(d.ritmo-1)<.01)d.ritmo=1;
  // segundos desde que o torrão se soltou da quina, e desde que o barco passou por ela
  if(d.tor>=0)d.tor+=dt;if(d.borda<=0&&d.i>9)d.derr+=dt;
  // o barco vira sozinho devagar: depois da beirada, para ficar de frente para a parede; longe dela, de volta ao rumo
  if(d.gq!=d.gira&&(d.i>=10&&d.i<13||(d.i==13||d.i==14)&&!d.fio.roca)){d.vgq+=(cl((d.gq-d.gira)*.7,-(d.i==10?44:26),d.i==10?44:26)-d.vgq)*Math.min(1,dt*1.5);d.gira+=d.vgq*dt;if(Math.abs(d.gq-d.gira)<.1){d.gira=d.gq=d.gq%360;d.vgq=0}}
  if(d.hv){const a=d.gira*Math.PI/180;d.px+=Math.sin(a)*d.hv*dt;d.pz+=Math.cos(a)*d.hv*dt}
  // com o relógio correndo os faróis se apagam sozinhos, para poupar bateria (os submersíveis de verdade descem apagados por isso: lido, USGS), e só voltam quando ele freia: o que há lá embaixo aparece de uma vez. Nas quedas compridas eles ficam acesos até a freada, para se ver a água passar (ajuste do jogo). Depois do estalo apagam também, até alguém responder. Quem aperta o botão nessa hora os acende (teima)
  // Quem apagou o farol não fica sem ele: depois de cada queda ele volta junto com os outros, e volta também na parede e perto do chão. Apagar na frente de um bicho vale até a queda seguinte
  {const o=d.cena=='corre'&&d.L[d.f]&&d.L[d.f][d.j],cai=d.i>6&&d.i<11&&d.f!='beirada'&&(o&&o.seg>=LONGA?d.tr>o.seg*.86:d.ritmo>(d.lus>.5?5:1.6)||d.lus<.5&&d.cena=='corre'||d.cena=='meio'&&d.k<2&&d.z>600)||d.f=='estalo'&&d.estalou&&!calmo(d)&&d.k<3,q=cai&&!d.teima?0:1;if(!cai)d.teima=0;if(q!=d.rele){d.rele=q;if(q)acende(d,1);if(d.farol)ev(d,'rele')}d.lus+=(q-d.lus)*Math.min(1,dt*(q?3.2:9));if(Math.abs(q-d.lus)<.004)d.lus=q}
  const v0=d.v,w0=d.vv;if(d.livre&&!d.preso)fisica(d,dt);if(d.z<0&&d.i>=3&&d.livre){d.z=0}d.rel+=dt*d.ritmo;if(d.i<17&&d.z>d.mz&&d.i>=3)d.mz=d.z;
  // o Grilo solto sobe com o relógio. Devagar no começo: dá tempo de vê-lo ir
  const g=d.grilo;if(g.solto&&d.i<17){d.gt=Math.min(1,d.gt+dt*.115);
   // quando o barco o alcança, os dois sobem quase juntos: ele leva uns 5 s para atravessar o vidro
   g.alto=Math.min(L.fundo,g.alto+(d.cena=='grilo'?Math.max(.5,-d.v-.33-.3*Math.abs(d.z-fundoGrilo(d))):2.1*d.gt*d.gt)*dt*d.ritmo)}g.y=d.z-fundoGrilo(d);
  // o balanço da onda morre com a fundura: onda de 8 s tem 100 m de comprimento
  if(d.i>0&&d.i<4)d.onda=altura(d,d.T);d.bal=d.i<1||d.i>16?0:d.onda*(d.i==1?.3*cl(d.t/2,0,1)+.7*sua(cl(d.z/2,0,1)):1)*Math.exp(-.0628*Math.max(0,d.z));if(d.i>3&&d.f!='subida')d.bal=0;
  {const c=d.bal>.12?1:0;if(c&&!d.crista)ev(d,'onda');d.crista=c}
  // sonda: só enxerga até 200 m, e cala com lama nela. tique mais junto quanto mais perto
  const A=d.f=='freia'||d.f=='beirada'&&d.borda>0?L.pat:d.i>=10&&d.i<12?L.pat+d.deg:L.fundo,c=A-d.z,ve=d.i>=9&&d.i<16&&!d.suja&&c<=L.sonda&&c>-1&&d.ritmo<400,a=d.chao;d.chao=ve?Math.max(0,c):null;
  if(ve){if((d.tiq-=dt)<=0){d.tiq=c<.5?1:.25+1.15*Math.pow(cl((c-2)/198,0,1),.6);ev(d,'tique')}}else if(a!==null&&d.i<16){ev(d,'tique-para');d.tiq=0}
  // porca no barbante: sobe quando ele cai, chega atrasada. Exagero nosso
  {const a=d.livre&&!d.preso?cl((d.v-v0)/dt,-.4,.4)+(d.i>5&&!d.subindo?cl((d.vv-w0)/dt*.06,-.4,.4):0):0;d.pv+=(-34*d.porca-2.4*d.pv+(d.f=='queda1'||d.f=='queda2'||d.f=='parede'||d.f=='peso'||d.f=='subida'?130:40)*a)*dt;d.porca=cl(d.porca+d.pv*dt,-1,1);
   // o corpo de quem está dentro: fica para cima quando o barco cai, e afunda no banco quando ele para ou sobe de repente. Vai, passa um pouco do ponto e para em menos de um segundo (2,4 vezes por segundo, ajuste do jogo)
   d.sv+=(-227*d.so-8.6*d.sv+(d.i==3||d.i>4&&d.i<12||d.f=='peso'?(d.i>5&&d.i<12?420:230)*a:0))*dt;d.so=cl(d.so+d.sv*dt,-1.5,1.5)}
  d.tranco*=1-Math.min(1,dt*2.2);if(d.tranco<.004)d.tranco=0;d.osc*=1-Math.min(1,dt*.35);if(d.osc<.01)d.osc=0;d.pisca=Math.max(0,d.pisca-dt/.45);
  {const a=olhaPes(d)?1:0;d.ml=cl(d.ml+(a?dt/1.5:-dt/1.7),0,1);d.mira=sua(d.ml)*(calmo(d)?.45:1)}
  // a lama do pouso sobe em meio segundo, tapa o vidro e assenta
  if(d.tv>=0){d.tv+=dt;d.turvo=d.sujo*Math.min(1,d.tv/.5)*Math.exp(-Math.max(0,d.tv-.9)/1.9);if(d.tv>12){d.tv=-1;d.turvo=0}}d.lama=Math.max(d.i==10||d.i==13||d.i==14?.12:0,d.lama-dt*.8/d.lamaT);d.lz.n=Math.max(0,d.lz.n-dt*.7);d.lz.g=Math.max(0,d.lz.g-dt*.7);d.pingo=Math.max(d.limpo?0:.0,d.pingo-dt*(d.limpo?1.5:.004));
  // bicho aceso que bate no vidro: só com o farol apagado, e só até onde alguém viu brilho
  if((!d.farol||d.lus<.2)&&d.z>600&&d.z<6100&&d.cena!='clarao'&&(d.f=='escuro'||d.f=='penumbra')&&(d.ping-=dt)<=0){d.ping=(1.3+1.3*sorte(d))/(1+.25*Math.max(0,d.vv-2))*(d.cena=='meio'?.5:1);ev(d,'faisca');viu(d,'faisca')}
  if(d.f=='queda1'&&d.z>34)viu(d,'xixarro');
  if(d.falha=='voz'&&mudo(d)&&(d.bip+=dt)>60){d.bip=0;ev(d,'bipe')}
  return d}

 // ---------- Prêmio ----------
 // R é a régua do lugar 6. O uso (u) só se lê aqui: quem grava é fossa-tela.js, no convés. Desembarcar antes de soltar não conta como descida
 // usa: quanto esta descida gasta da curva. Uma inteira gasta 1, e quem sobe cedo gasta só o pedaço que recebeu: voltar antes nunca piora a próxima
 const PESO={desce:4,grilo:8,pote:1},CHEIO=13,MARCAS=[1000,6000,10900];
 function premio(S,d){const R=ECON.ref(6),h=ECON.agora(),u=ECON.cheio(S,'c:fossa',h,ECON.MG),f=Math.min(1,d.mz/L.fundo),s=conserta(S.fossa),g=d.grilo.solto?1:0,usa=d.saiu<0?0:(PESO.desce*f+PESO.grilo*g+PESO.pote*(d.pote?1:0))/CHEIO,k=usa?(ECON.area(u+usa,ECON.MG)-ECON.area(u,ECON.MG))/usa:1;if(d.saiu<0)return{moedas:0,fama:0,xp:0,fator:k,u,usa,h};
  return{moedas:Math.round(CHEIO*usa*R*k),fama:(s.q?0:20)+15*MARCAS.filter(m=>s.m<m&&d.mz>=m).length+(g?s.g?10:60:0),xp:Math.round((g?900:300)*f*k),fator:k,u,usa,h}}
 // horas que passam no mundo: o relógio do painel, mais o que se leva para preparar e para içar. Inteira, 5; quem sobe logo perde meia hora
 const horas=d=>Math.min(5,.5+d.rel/3600*1.25);

 // ---------- Save ----------
 const NOVO=()=>({fossa:{e:0,q:0,m:0,b:{},f:[],a:0,t:0,u:'',c:0,g:0,h:0,l:0}});
 // e: 0 não ouviu falar, 1 convidado, 2 já desceu e ele está lá, 3 o Grilo voltou da última vez. g: quantas vezes ele voltou. h: horas do mundo que a última descida ainda deve (a página fechou no convés). q: descidas. m: maior fundura. b: bichos vistos. f: fotos em números. a: potes de lama. t: hora do mundo da última descida. u: último encontro. c: o desenho do último copinho, de 1 a 3, ou 0
 function conserta(x){const o=x&&typeof x=='object'&&!Array.isArray(x)?x:{},r=NOVO().fossa,int=(v,a,b)=>num(v)&&v>=a&&v<=b?Math.floor(v):0;r.e=int(o.e,0,3);r.q=int(o.q,0,1e6);r.m=int(o.m,0,L.fundo);r.a=int(o.a,0,1e6);r.t=num(o.t)&&o.t>0?o.t:0;r.u=ENCONTROS.includes(o.u)?o.u:'';r.c=int(o.c,0,3);r.g=int(o.g,0,1e6)||(r.e>2?1:0);r.h=num(o.h)&&o.h>0&&o.h<=5?o.h:0;r.l=int(o.l,0,2);
  if(o.b&&typeof o.b=='object')for(const k in BICHOS)if(Object.prototype.hasOwnProperty.call(o.b,k)&&o.b[k])r.b[k]=1;
  if(Array.isArray(o.f))r.f=o.f.filter(f=>f&&typeof f=='object'&&['m','a','d','s','h'].every(k=>num(f[k]))).slice(-12).map(f=>({m:f.m,a:f.a,d:f.d,s:f.s,h:f.h}));return r}

 const relogio=d=>(d.hora0+d.rel)%86400;
 // alvo e mundo na vertical, para quem desenha: metros do barco até o chão que estiver embaixo dele (a sonda pode não ver), ou null
 const chaoEm=d=>{if(d.i<9||d.i>16)return null;const a=d.i==9||d.i==10&&d.borda>0?L.pat:d.i==10||d.i==11?L.pat+d.deg:L.fundo;return a-d.z};
 // on: 1 enquanto a pessoa está lá embaixo. toc e cri: segundos de ida e volta. som(a,b): ida entre duas funduras. luz(z): [vermelho, verde, azul] que sobra do sol, de 0 a 1. atm em atmosferas, temp em graus. LUGAR: as medidas do lugar
 return{on:0,NOVO,conserta,FASES,ESCURO,MAIS,PENUMBRA,SUBIDA,VAGA,GRANDE,MED,FALAS,dura,LETRAS,BICHOS,ENCONTROS,LUGAR:L,atm,temp,sobra,som,toc,cri,longe,luz,novo,passo,agir,premio,horas,VEM,relogio,chaoEm,
  // daqui para baixo são os lugares vazios: fossa-tela.js troca pelos de verdade. V, B e A nem existem até o arquivo de cada um chegar
  // pega(): o que dá para tocar agora, como NAV.pega. cel(m): junta a fossa na conta do celular. linha(B) e album(B): o que entra na loja e no álbum. pode(): '' ou o motivo de ainda não. aBordo(): a pessoa está no navio
  pega:()=>[],cel(){},linha(){},album(){},pode:()=>'',aBordo:()=>false,painel(){},tela(){},desce:()=>false,sobe(){},quadro(){}}})();
if(typeof module!='undefined')module.exports=FOSSA;
