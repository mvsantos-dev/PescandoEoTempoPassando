// Dados do jogo: ambientes, espécies, equipamentos. Mude números aqui para rebalancear.
const RAR=['Comum','Incomum','Raro','Épico','Lendário'];
const RW=[58,26,11,4,1.3];            // peso de aparição por raridade
const RMUL=[1,2,4,9,25];              // multiplicador de valor por raridade
// dp: profundidade em pixels do mundo; m: metros no fundo; v: valor base; xp; pw: força base dos peixes
const ENVS=[
 {id:'baia',sw:1,n:'Baía de Paranaguá',lv:1,boat:0,dp:240,m:15,v:10,xp:7,pw:.7,w:['#5fae9c','#1f4f55'],bed:['#8a7a5c','#5c5040'],weed:['#5f8f4a','#3f6b3c'],txt:'Porto, serra e manguezal no mesmo olhar. A maré manda em tudo aqui.'},
 {id:'mangue',sw:0.6,n:'Manguezal da Cotinga',lv:2,boat:0,dp:255,m:12,v:22,xp:11,pw:1.05,w:['#7fae7c','#2c5148'],bed:['#54483a','#3a322c'],weed:['#7c8a3a','#56662f'],txt:'Berçário do mar, entre raízes e lama, ao lado da Ilha da Cotinga. Casa do mero.'},
 {id:'lago',sw:0.7,n:'Lago da Serra',lv:3,boat:0,dp:230,m:18,v:36,xp:14,pw:1.4,w:['#58b9b4','#1c5a6b'],bed:['#6b5a45','#4a3d33'],weed:['#3f9e56','#2b7a4b'],txt:'Água doce, fria e calma, entre araucárias.'},
 {id:'rio',sw:0.9,n:'Rio da Mata',lv:5,boat:1,dp:320,m:35,v:64,xp:19,pw:2.1,w:['#b08a48','#4a3420'],bed:['#5d4630','#3c2d22'],weed:['#4f8a3c','#35652f'],txt:'Água barrenta e peixe grande. Cuidado com o poraquê.'},
 {id:'recife',sw:1.5,n:'Recife de Coral',lv:7,boat:2,dp:400,m:45,v:150,xp:28,pw:3.2,w:['#4fd6d6','#12609c'],bed:['#efd9a4','#c9a974'],weed:['#f2689a','#8a5bd6'],txt:'O lugar mais colorido do mapa, cheio de espécies.'},
 {id:'mar',sw:3.2,n:'Alto-mar',lv:10,boat:3,dp:560,m:400,v:380,xp:42,pw:5,w:['#2f9bd8','#0b2a66'],bed:['#4c5a78','#333f5c'],weed:['#2f6f78','#24525f'],txt:'Saindo pelo Canal da Galheta: onda grande, peixe forte e um naufrágio lá embaixo.'},
 {id:'abismo',sw:3.8,n:'Fossa Abissal',lv:13,boat:4,dp:760,m:4000,v:950,xp:60,pw:7.5,w:['#1d6a9a','#04060f'],bed:['#2a2440','#191528'],weed:['#c4413a','#7d2436'],txt:'Onde a luz não chega. Leve isca luminosa.'},
 {id:'costa',sw:2,n:'Costa do Brasil',dp:300,m:60,v:45,xp:15,pw:1.6,w:['#5cb8b4','#1a586c'],bed:['#cdb98a','#9c8a62'],weed:['#5f8f4a','#4a6f3c'],txt:'Praia, costão e ilha fora da barra. A primeira saída ao mar aberto.'},
 {id:'caribe',sw:1.7,n:'Caribe',dp:410,m:50,v:410,xp:43,pw:5.2,w:['#5fe0dc','#1478a8'],bed:['#f4e6bc','#d6bf8c'],weed:['#e08a5a','#7a5ad6'],txt:'Água clara, areia branca e baixio. O tarpão mora aqui.'},
 {id:'africa',sw:3.2,n:'Costa da África',dp:430,m:420,v:470,xp:45,pw:5.5,w:['#4f9fb4','#123c58'],bed:['#a8946c','#6f6048'],weed:['#7a7a34','#55562a'],txt:'Cabo ventoso, floresta de algas e água fria subindo do fundo.'},
 {id:'medit',sw:1.6,n:'Mediterrâneo',dp:440,m:200,v:530,xp:47,pw:5.8,w:['#3f9fd0','#123f7a'],bed:['#d8c496','#a08c64'],weed:['#4f8a4a','#386b3c'],txt:'Costa de pedra clara e mar azul-escuro.'},
 {id:'indico',sw:2,n:'Oceano Índico',dp:420,m:60,v:590,xp:49,pw:6,w:['#54dcd4','#0f6a98'],bed:['#f0deb0','#cbb07c'],weed:['#f2789a','#6a5ad6'],txt:'Atóis baixos, canais fundos e peixe que quebra vara.'},
 {id:'pacifico',sw:2.6,n:'Pacífico tropical',dp:450,m:120,v:650,xp:51,pw:6.3,w:['#3fc4dc','#0b4a90'],bed:['#e6d4a4','#a89468'],weed:['#ff9a5a','#5ab0d6'],txt:'Ilha de vulcão no meio do nada.'},
 {id:'japao',sw:2.4,n:'Mar do Japão',dp:480,m:450,v:710,xp:53,pw:6.6,w:['#4a94b0','#153a5c'],bed:['#8a8272','#5c564a'],weed:['#6a7a3a','#8a4a34'],txt:'Costa de pedra e pinheiro, lula à noite e atum-azul ao longe.'},
 {id:'norte',sw:3.6,n:'Atlântico Norte',dp:520,m:300,v:780,xp:56,pw:6.9,w:['#4f8a94','#14323c'],bed:['#77766a','#4f4e46'],weed:['#5a6a34','#3f4a2a'],txt:'Falésia, neblina e bacalhau. Vista casaco.'},
 {id:'artico',sw:1.8,n:'Ártico',dp:600,m:500,v:990,xp:62,pw:7.6,w:['#7fb8c4','#1c4a60'],bed:['#6f7476','#484e52'],weed:['#7a6a4a','#5a5038'],txt:'Placas de gelo do norte. Beluga, narval e morsa moram por ali.'},
 {id:'antartida',sw:3,n:'Antártida',dp:660,m:1200,v:1040,xp:64,pw:7.8,w:['#6fb0c8','#123c5c'],bed:['#6a7078','#40464e'],weed:['#8a5a4a','#5c3c38'],txt:'Gelo do sul, vento e baleia. O fim do mapa.'},
 {id:'australia',sw:2.4,n:'Costa da Austrália',dp:470,m:120,v:710,xp:53,pw:6.6,w:['#4fc0c4','#125a80'],bed:['#e8cc94','#b8965c'],weed:['#7a8a3a','#a85a4a'],txt:'Praia comprida, estuário e tubarão que mora no fundo.'}
];
// O que libera cada lugar (ajuste do jogo). Quem tem `fama` no lugar de nível segue a ordem das 12 regiões: baía, costa, Nordeste, alto-mar, Caribe, África, Mediterrâneo, Índico, Pacífico, Japão e Austrália, Atlântico Norte e, por fim, o fundo e o gelo.
// pf: metros de linha no jogo que valem os `m` metros de fundo de verdade (ver ESPECIES.real)
[['costa',1,40,16],['recife',2,110,14],['mar',3,220,26],['caribe',3,330,14],['africa',3,450,18],['medit',3,580,20],['indico',3,710,16],['pacifico',3,850,18],['japao',3,1000,22],['australia',3,1000,18],['norte',3,1150,24],['abismo',4,1300,40],['artico',4,1300,28],['antartida',4,1400,34]].forEach(([id,boat,fama,pf])=>Object.assign(ENVS.find(e=>e.id==id),{boat,fama,pf}));
// Pontos de pesca dentro da baía (lon, lat aproximados). boost: espécies mais comuns ali.
const SPOTS=[
 {id:'rocio',n:'Rocio, Paranaguá',g:[-48.545,-25.488],lv:1,txt:'De frente para o porto e o santuário.',boost:{betara:1.6,corvina:1.4,parati:1.3}},
 {id:'antonina',n:'Antonina',g:[-48.665,-25.438],lv:2,txt:'Fundo da baía, colado na Serra do Mar.',boost:{bandeira:1.8,peva:1.8,parati:1.4}},
 {id:'laranjeiras',n:'Baía das Laranjeiras',g:[-48.445,-25.375],lv:3,txt:'Mangue preservado, guarás e botos-cinza.',boost:{pescada:1.8,peva:1.6,miraguaia:1.8}},
 {id:'mel',n:'Ilha do Mel',g:[-48.345,-25.482],lv:4,txt:'Boca da baía, com o Farol das Conchas.',boost:{enxada:2,prejereba:2.2,camurupim:2,corvina:1.3}}
];

const BAITS={
 minhoca:{n:'Minhoca',pack:0,cost:0,txt:'Nunca acaba. Serve para quase tudo, mas atrai devagar.'},
 massa:{n:'Massa de milho',pack:10,cost:25,txt:'Preferida de carpa, tilápia, pacu e tainha.'},
 camarao:{n:'Camarão',pack:10,cost:60,txt:'Ótima na baía, no mangue e no recife.'},
 sardinha:{n:'Sardinha fresca',pack:10,cost:150,txt:'Para predadores: traíra, robalo, dourado.'},
 colher:{n:'Colher brilhante',pack:0,cost:900,perm:1,txt:'Isca artificial. Compra uma vez e não gasta.'},
 lula:{n:'Lula fresca',pack:10,cost:380,txt:'Chama os grandes do alto-mar.'},
 lume:{n:'Isca luminosa',pack:10,cost:900,txt:'Brilha no escuro. Feita para o abismo.'},
 ouro:{n:'Siri mole',pack:3,cost:1500,txt:'A isca mais cara da banca. Quase todo peixe aceita.'},
 // off: ainda não está à venda (VENDE). so: não se compra, sai da mão ou do viveiro. ic: desenho emprestado até ela ter o próprio em arte.js
 jig:{n:'Jig de metal',pack:0,cost:600,perm:1,ic:'colher',txt:'Desce depressa até o cardume. Trabalha em pé, subindo e descendo a vara. Dura sempre.'},
 viva:{n:'Isca viva',pack:0,cost:0,so:1,ic:'sardinha',txt:'Um peixe pequeno, ainda vivo, no anzol.'}
};
// Varas e linhas do caminho da força: quem compra a próxima sobe a força de todas as que tem (S.rod e S.line guardam a maior). Qual está na mão fica no conjunto (tralha.js).
// pw, reel e d são da pesca antiga. f: até que força (0 a 5) a peça serve. j: o jeito dela, com os nomes de TRALHA.jeito(); o que falta vale 1, e lance em lista é um por chumbo.
// ga e pe: o que a loja diz que ela ganha e perde. Nenhuma daqui fica pior do que era antes dos jeitos. f e j são ajuste do jogo (docs/pesca-parte-2/plano.md, 2)
const RODS=[
 {n:'Vara de bambu',cost:0,pw:1,reel:32,c:'#c99a4e',f:1,j:{},ga:'não custa nada.',pe:'não passa da força 1.'},
 {n:'Vara de fibra de vidro',cost:140,pw:1.7,reel:38,c:'#4fae6a',f:5,j:{rasga:.8,viva:1},ga:'perdoa a mão pesada, a boca rasga menos e a isca viva não se machuca no arremesso.',pe:'sente pouco o toque.'},
 {n:'Vara de grafite',cost:750,pw:2.7,reel:46,c:'#6b7c88',f:3,j:{lance:1.04,crava:1.05,sente:1.2},ga:'sente o toque e fisga melhor.',pe:'não passa da força 3.'},
 {n:'Vara de carbono de alto módulo',cost:2600,pw:4.2,reel:56,c:'#d8443c',f:4,j:{lance:1.1,crava:1.1,sente:1.35},ga:'a que mais sente o toque, e vai longe.',pe:'não passa da força 4.'},
 {n:'Vara oceânica mista',cost:8000,pw:6.5,reel:68,c:'#8fc7e8',f:5,j:{rasga:.95,puxa:1.1},ga:'recolhe com mais força e aguenta tudo.',pe:'sente pouco o toque.'},
 {n:'Vara oceânica de roldanas',cost:20000,pw:10,reel:84,c:'#ffd23f',f:5,j:{puxa:1.1,gasta:.7},ga:'a linha roda nas roldanas e gasta bem menos.',pe:'sente pouco o toque.'}
];
const LINES=[
 {n:'Linha de algodão',cost:0,d:160,c:'#e8e2cf',f:1,j:{},txt:'Chega ao meio da baía.',ga:'não custa nada.',pe:'não passa da força 1.'},
 {n:'Náilon',cost:110,d:255,c:'#7fd0e6',f:5,j:{},txt:'Chega ao fundo da baía, do lago e do manguezal.',ga:'estica e perdoa o freio errado.',pe:'de longe, a fisgada chega fraca.'},
 {n:'Multifilamento',cost:650,d:320,c:'#8fd15a',f:5,j:{lance:[1.1,1.05,1.05,1.05],fina:.6},txt:'Chega ao fundo do rio.',ga:'vai mais longe e fisga fundo.',pe:'aparece na água e rala na pedra.'},
 {n:'Fluorcarbono',cost:2200,d:400,c:'#f48fb0',f:4,j:{afunda:1.12},txt:'Chega ao fundo do recife.',ga:'quase some na água e afunda mais depressa.',pe:'não passa da força 4.'},
 {n:'Linha de aço',cost:6500,d:560,c:'#aab7bf',f:5,j:{afunda:1.5,fina:.7},txt:'Chega ao fundo do alto-mar.',ga:'desce depressa, e dente nenhum corta.',pe:'aparece muito e não perdoa.'},
 {n:'Multifilamento oceânico',cost:15000,d:760,c:'#b58cf2',f:5,j:{fina:.6},txt:'Chega ao fundo da fossa.',ga:'discreta, e aguenta raspão.',pe:'estica pouco: não perdoa a mão pesada.'}
];
// Barcos: b = bônus de venda, cast = alcance extra do arremesso, calma = quanto o casco reduz o balanço
// ---------- A ficha de cada barco (f) ----------
// Nenhum arquivo compara o número do barco: lê a ficha com FB(b). Sem argumento é o barco em uso. Barco novo é mais uma ficha aqui e mais uma posição
// em B3, CABINE (oceano.js), FIS, ZETA (casco.js), B4 (leme.js), MOTOR, CASCO (ambiente.js, som.js) e nas tabelas com nome de bordo.js e hidrofone.js. Quem confere é testes/barcos.js
// Tudo é ajuste do jogo, menos o que a economia.js explica (vel e lkm). null: aquele barco não usa
//  porte   tamanho, de 0 a 4: para tudo que compara barco com mar, bicho e cena     remo   1 anda a remo e ancora na mão; 0 tem motor
//  vai     até que lugar chega (o número de ENVS.boat)                              guarda maior recipiente de peixe que cabe (BALDE.TIPOS)
//  pe      quanto o olho sobe quando a pessoa fica em pé (m)                        reb    força de peixe que arrasta o barco (N)
//  senta   peixe que puxa mais do que isto (N), ou mar que deita muito o casco, faz quem está em pé se sentar; 0 não senta
//  ica     acima deste peso o peixe fica na água, com o líder (kg)                  raio   até onde procura água funda para fundear (m)
//  cabe    água mínima onde o barco pode ser posto (m); cala: a que o casco pede andando
//  beira   1: a linha dá a volta no casco e a pessoa vai à beirada atrás do peixe   bola   perto de coisa boiando o casco vale por um círculo deste raio (m); 0 usa o casco inteiro
//  ent     por onde a água entra (z); pes: pontos do fundo que raspam; cir e cirp: círculos do casco contra a margem e contra as pedras [z,raio]
//  vel     cruzeiro na viagem (km/h)   lkm  litros por km   reg  os três passos de motor (ECON)   teto  limite do fiado
//  prev    dias de previsão   baro  mostra a pressão   rotas  mostra a rota das tempestades   radio  a frase do boletim
//  corda   cabo do covo (m)   longe  de onde ainda se vê a boia dele (m)   passo  metros por mão   gancho  alcance a mais na ostra (m)   covo  recuo dele a partir da proa (m), ou o lugar [x,z]
//  trilho  corrimão alto na borda   gui  guincho para peixe grande   bomba  bomba de porão   mad  casco de madeira, que range
//  es, zx  até onde a caixa corre para o lado e onde ela fica   solto  lugar certo da caixa e do recipiente [x,z] e até onde eles correm (z e, se passar de 1,5 m, x), para convés comprido e estreito; parado: onde fica a caixa grande, que não escorrega; null usa es e zx   sup  suporte da vara   zb, zd  peixe no chão e peixe batendo no convés (m à frente do olho)
//  guina   quanto um bicho vira o barco   tona  folga do bicho à tona do lado do casco (m)   onO  onda da orca (m)   abafa  quanto a cabine abafa o som
//  tapaB, molhaB, passaB  a baleia que bate perto, a água que entra e a baleia que passa embaixo   mf, espia, bate  a força do bicho grande no casco, a altura de quem espia e a pancada (N)
//  linhas  quantas linhas de corrico cabem atrás do barco   sonda  até que nível de sonar o casco leva (SONARES)   prontos  conjuntos de vara a um botão de distância   viveiro  quantas iscas vivas cabem
//  antes   null no barco que a primeira versão publicada já conhece; nos outros, o parecido que vai no lugar dele no save (disco, em jogo.js), para quem voltar a ela não achar a tela escura
//  vira    para onde se olha em descanso (rad)   cego  meia largura que a cabine tapa na proa (rad)   ruido  quanto a chegada do barco espanta o peixe
const BOATS=[
 {n:'Barco a remo',cost:0,b:0,cast:0,calma:0,txt:'De madeira, 4 metros. Leva à baía, ao manguezal e ao lago.',
  f:{porte:0,remo:1,vai:0,guarda:2,pe:.46,senta:0,reb:120,ica:150,cabe:.25,cala:0,raio:70,beira:0,bola:1.3,ent:[-1,.2,1.4],pes:[[0,-1.35],[-.4,-.3],[.4,-.3],[0,.7],[0,1.7]],cir:[[1.9,.62],[.6,.62],[-1.2,.62]],cirp:[[1.8,.6],[.6,.6],[-1.1,.6]],
   vel:4.5,lkm:0,reg:'leve',teto:0,prev:0,baro:0,rotas:0,radio:'O rádio do barco só conta o tempo de agora.',
   corda:45,longe:0,passo:.42,gancho:0,covo:.95,trilho:0,gui:0,bomba:0,mad:1,es:1,zx:1.75,solto:null,sup:[.07,.03],zb:1.35,zd:.95,
   guina:0,tona:.2,onO:.6,abafa:0,tapaB:1,molhaB:.15,passaB:1.6,mf:1,espia:1,bate:2100,vira:0,cego:0,ruido:1,
   linhas:0,sonda:3,prontos:2,viveiro:0,antes:null}},
 {n:'Voadeira',cost:900,b:.05,cast:.08,calma:.1,txt:'Casco de alumínio e motor de popa. Encara o rio.',
  f:{porte:1,remo:0,vai:1,guarda:2,pe:0,senta:0,reb:400,ica:150,cabe:.9,cala:.5,raio:70,beira:1,bola:0,ent:null,pes:null,cir:null,cirp:null,
   vel:29.6,lkm:.205,reg:'leve',teto:80,prev:0,baro:0,rotas:0,radio:'O rádio do barco só conta o tempo de agora.',
   corda:45,longe:60,passo:.44,gancho:0,covo:1.15,trilho:0,gui:0,bomba:0,mad:0,es:1.15,zx:2.2,solto:null,sup:[.06,.03],zb:1.5,zd:.95,
   guina:.26,tona:.2,onO:.7,abafa:0,tapaB:1,molhaB:.12,passaB:1.5,mf:1.6,espia:1.2,bate:5000,vira:0,cego:0,ruido:1,
   linhas:2,sonda:5,prontos:3,viveiro:6,antes:null}},
 {n:'Lancha',cost:2600,b:.1,cast:.16,calma:.2,txt:'Fibra de vidro e motor potente. Chega ao recife.',
  f:{porte:2,remo:0,vai:2,guarda:3,pe:0,senta:0,reb:400,ica:150,cabe:1.3,cala:.7,raio:70,beira:1,bola:0,ent:null,pes:null,cir:null,cirp:null,
   vel:38,lkm:.37,reg:'leve',teto:250,prev:1,baro:0,rotas:0,radio:'A lancha recebe a previsão de um dia.',
   corda:130,longe:240,passo:.46,gancho:.6,covo:1.35,trilho:0,gui:0,bomba:1,mad:0,es:1.5,zx:2.6,solto:null,sup:[.12,.05],zb:1.7,zd:.95,
   guina:.21,tona:.8,onO:.8,abafa:0,tapaB:.85,molhaB:.05,passaB:1.2,mf:4,espia:1.35,bate:0,vira:0,cego:0,ruido:1,
   linhas:3,sonda:5,prontos:3,viveiro:6,antes:null}},
 {n:'Traineira',cost:7500,b:.18,cast:.22,calma:.4,txt:'Barco de pesca de madeira, com porão de gelo. Vai ao alto-mar.',
  f:{porte:3,remo:0,vai:3,guarda:4,pe:0,senta:0,reb:400,ica:1e9,cabe:2,cala:1.2,raio:140,beira:1,bola:0,ent:null,pes:null,cir:null,cirp:null,
   vel:15,lkm:.7,reg:'pesado',teto:900,prev:3,baro:1,rotas:0,radio:'A traineira recebe três dias e a pressão do ar.',
   corda:520,longe:900,passo:.5,gancho:3.4,covo:1.8,trilho:0,gui:1,bomba:0,mad:1,es:1.9,zx:3.2,solto:null,sup:[.17,.08],zb:1.75,zd:.95,
   guina:.15,tona:1.5,onO:1.05,abafa:.85,tapaB:.55,molhaB:0,passaB:.9,mf:14,espia:1.5,bate:0,vira:0,cego:.4,ruido:1,
   linhas:4,sonda:6,prontos:4,viveiro:12,antes:null}},
 {n:'Navio de pesquisa',cost:16000,b:.3,cast:.28,calma:.6,txt:'Casco de aço, radar e guindaste. O único que chega à fossa.',
  f:{porte:4,remo:0,vai:4,guarda:4,pe:0,senta:0,reb:400,ica:1e9,cabe:3.6,cala:2.8,raio:280,beira:1,bola:0,ent:null,pes:null,cir:null,cirp:null,
   vel:22,lkm:1.23,reg:'pesado',teto:1700,prev:3,baro:1,rotas:1,radio:'O navio recebe três dias, as rotas e a ondulação.',
   corda:2600,longe:3000,passo:.42,gancho:5.5,covo:3,trilho:1,gui:1,bomba:0,mad:0,es:2,zx:3.4,solto:null,sup:[.24,.1],zb:2.1,zd:.95,
   guina:.022,tona:.8,onO:1.05,abafa:.75,tapaB:.3,molhaB:0,passaB:.5,mf:60,espia:1.7,bate:0,vira:0,cego:.4,ruido:1,
   linhas:2,sonda:6,prontos:5,viveiro:12,antes:null}},
 // Barco 5, a canoa caiçara
 // as medidas da canoa (comprimento de 7,5 bocas, tábua de 3 a 5 cm) são do dossiê do Iphan e do Nupaub sobre a canoa caiçara; o resto é ajuste do jogo
 {n:'Canoa caiçara',cost:350,b:0,cast:0,calma:0,txt:'De um tronco só, 8 metros. Vai no remo, em silêncio, e chega sem assustar o peixe. Não gosta de vento.',
  f:{porte:0,remo:1,vai:0,guarda:1,pe:.6,senta:45,reb:90,ica:60,cabe:.15,cala:0,raio:70,beira:0,bola:1.3,ent:[-2.6,-.5,1.6],pes:[[0,-3.2],[-.35,-1.6],[.35,-1.6],[0,0],[-.35,1.6],[.35,1.6],[0,3.2]],cir:[[3.7,.25],[3.2,.3],[1.6,.5],[0,.55],[-1.6,.5],[-3.2,.3],[-3.7,.25]],cirp:[[3.7,.25],[3.2,.3],[1.6,.5],[0,.55],[-1.6,.5],[-3.2,.3],[-3.7,.25]],
   vel:5.5,lkm:0,reg:'leve',teto:0,prev:0,baro:0,rotas:0,radio:'O rádio de pilha só conta o tempo de agora.',
   corda:30,longe:0,passo:.42,gancho:0,covo:[0,1.25],trilho:0,gui:0,bomba:0,mad:1,es:1,zx:1.75,solto:{caixa:[-.12,-.85],balde:[.16,-1.15],z:[-1.3,-.3]},sup:[.05,.03],zb:1.2,zd:.95,
   guina:.3,tona:.2,onO:.5,abafa:0,tapaB:1,molhaB:.18,passaB:1.7,mf:1.5,espia:1,bate:1500,vira:0,cego:0,ruido:.35,
   linhas:0,sonda:3,prontos:2,viveiro:0,antes:0}},
 // Barco 6, a lancha oceânica
 // comprimento, boca, calado e cruzeiro seguem barcos de verdade desse porte (docs/pesca-parte-2/barcos.md, 4.1); preço, consumo e o resto são ajuste do jogo. Ela não tem porão: vende um pouco menos caro que a traineira, e no corrico as duas rendem parecido (node testes/economia.js --jeitos)
 // pesca-se virado para a popa (vira): o que os outros contam em metros para a frente do olho aqui é para trás (zb, zd), e a cabine tapa a proa (cego)
 {n:'Lancha oceânica',cost:11000,b:.14,cast:.22,calma:.45,txt:'Fibra, dois motores, torre e varas abertas para o corrico, com iscas próprias, à venda em Itens. Chega ao alto-mar em uma hora e meia. Bebe muito.',
  f:{porte:3,remo:0,vai:3,guarda:3,pe:0,senta:0,reb:400,ica:400,cabe:1.3,cala:1.1,raio:140,beira:1,bola:0,ent:null,pes:null,cir:null,cirp:null,
   vel:68,lkm:1.5,reg:'oce',teto:1700,prev:3,baro:1,rotas:0,radio:'A lancha oceânica recebe três dias e a pressão do ar.',
   corda:520,longe:900,passo:.5,gancho:.8,covo:[-1.45,-4],trilho:0,gui:0,bomba:0,mad:0,es:2,zx:3.2,solto:{caixa:[-1.6,-6.08],balde:[1.4,-5.2],z:[-6.14,-3.75],x:1.8,parado:[1.25,-3.93]},sup:[.12,.06],zb:-.35,zd:-.4,
   guina:.15,tona:.9,onO:.95,abafa:.5,tapaB:.55,molhaB:0,passaB:.95,mf:14,espia:1.5,bate:0,vira:3.1416,cego:.65,ruido:1,
   linhas:7,sonda:6,prontos:5,viveiro:12,antes:3}},
];
// 'na Baía de Paranaguá', 'no Caribe', 'em Antonina'
const noLugar=n=>(/^(Baía|Ilha|Costa|Fossa|Antártida)/.test(n)?'na ':/^Antonina/.test(n)?'em ':'no ')+n;
const FB=b=>BOATS[b===undefined?S.boat:b].f;
// Ordem na loja, e o caminho principal: os barcos que abrem lugar novo
const ORDEM_B=[0,5,1,2,3,6,4],TRONCO=[0,1,2,3,4];
// Peça nova nasce com off:1 e não aparece na loja. Com ?tudo no endereço aparece, para testar. Quem tem so:1 nunca se compra
const TUDO=typeof location=='object'&&!!location&&/[?&]tudo\b/.test(location.search||''),VENDE=x=>!!x&&!x.so&&(!x.off||TUDO);
// Número vindo do save. INTEIRO: de 0 a n-1, ou -1 se não presta (número guardado como texto vale). POSSE: as peças compradas, sem repetir e sempre com a primeira
const INTEIRO=(v,n)=>{const q=typeof v=='string'&&/^\d{1,6}$/.test(v)?+v:v;return Number.isInteger(q)&&q>=0&&q<n?q:-1},POSSE=(l,n)=>{const r=[...new Set((Array.isArray(l)?l:[]).map(v=>INTEIRO(v,n)).filter(v=>v>=0))];return r.includes(0)?r:[0,...r]};
const GEAR={
 boia:{n:'Boia sensível',cost:220,txt:'Mais tempo para fisgar quando o peixe morde.'},
 ima:{n:'Ímã de pesca',cost:600,txt:'Puxa do fundo metal e baú perdido. Baús aparecem com o dobro da frequência.'},
 sonar:{n:'Sonar',cost:1200,txt:'Mostra o eco do que passa embaixo do barco: fundo, cardume, casco. Apita com peixe perto da isca. Abra com Q.'},
 camera:{n:'Câmera de fundo',cost:2600,txt:'Desce num cabo de até 400 m com uma luz curta. Confirma o que o sonar só sugere e guarda a foto no diário.'},
 luvas:{n:'Luvas de couro',cost:1900,txt:'A tensão da linha sobe 15% mais devagar.'},
 lanterna:{n:'Lanterna submarina',cost:3200,txt:'Acende dentro da água, do lado do barco: de noite dá para ver a linha, a sombra e o peixe. No abismo ilumina bem mais longe.'},
 amuleto:{n:'Tábua de marés',cost:5500,txt:'Quem sabe a hora encontra mais peixe raro: eles aparecem 50% mais.'},
 covo:{n:'Covo',cost:180,txt:'Armadilha para siri, caranguejo, lagosta e polvo. Largue pela caixa de iscas, espere e puxe.'},
 aco:{n:'Líder de aço',cost:420,txt:'Ponta de linha que dente não corta. Para tubarão, barracuda e peixe-serra. Vai sozinho no conjunto que está sem líder.'},
 visor:{n:'Visor de fundo',cost:700,txt:'Balde com fundo de vidro. Mostra o que nada embaixo do barco, para olhar e fotografar.'},
 hidrofone:{n:'Hidrofone',cost:1400,txt:'Um fone para pôr na água. Fica no barco: é só olhar para ele e usar. Sons muito agudos foram baixados para o que a gente consegue ouvir.'},
 fundo:{n:'Equipamento de mar profundo',cost:9000,txt:'Carretilha elétrica e cabo comprido. Sem ele, os peixes do fundo não chegam ao anzol.'},
 lider:{n:'Líder de fluorcarbono',cost:120,txt:'Ponta de linha que quase não aparece na água. É um nó a mais: a linha aguenta um pouco menos. Vai sozinho no conjunto que está sem líder; com o de aço, escolha em Tralha.'},
 viveiro:{n:'Viveiro de isca viva',cost:380,ic:'balde',txt:'Tanque com água corrente, da voadeira para cima. Guarda peixe pequeno vivo para usar de isca.'},
 corrico:{n:'Iscas de corrico',cost:900,ic:'lula',txt:'Para pescar com o barco andando e as linhas atrás. Pede água funda: no raso elas voltam. Só vale na primeira pessoa, com a pesca nova.'}
};
const CONS={
 chamariz:{n:'Chamariz',cost:50,txt:'Por 90 segundos: mais peixes e mais fome.'},
 cafe:{n:'Café forte',cost:80,txt:'Nas próximas 3 brigas, o peixe cansa 40% mais rápido.'},
 reserva:{n:'Linha reserva',cost:120,txt:'Se a linha arrebentar na briga, emenda na hora e usa sozinha. Não serve para linha cortada no dente ou presa na toca.'}
};
// Espécie: id, nome, ambiente, raridade, faixa de profundidade (0 a 1), tamanho na água, kg, iscas, condição, arte, curiosidade, protegida, todos os lugares (só se for mais de um)
// condição: d=dia, n=noite, c=chuva
const FISH=[
 ['parati','Parati',0,0,[.04,.35],15,[.1,.6],['massa','minhoca'],'',{h:.29,k:.6,e:.55,c:['#5a7f86','#cfdcd8','#ffffff','#d8c26a','#7b939b'],tail:'fork',dor:[.5,.65,.4,'tri'],pat:'line',ex:'jump'},'Parente menor da tainha, anda em cardume na beira do mangue.'],
 ['betara','Betara',0,0,[.82,.97],17,[.1,.9],['camarao','minhoca'],'',{h:.27,k:.5,c:['#6b6a62','#b3aea0','#efeadd','#c9a24a','#55544e'],tail:'fan',dor:[.28,.42,.75,'tri'],pat:'bars',ex:'whisk'},'Fuça a areia com o bigodinho que tem no queixo.'],
 ['pescada','Pescada-branca',0,0,[.3,.75],21,[.2,2],['camarao','sardinha'],'',{h:.27,k:.6,c:['#7c93a0','#dbe5e6','#ffffff','#e6c860','#9fb0b8'],tail:'round',dor:[.3,.7,.4,'two']},'Tem dentinhos na frente e carne muito macia.'],
 ['corvina','Corvina',0,1,[.7,.95],25,[.4,4.5],['camarao','minhoca'],'',{h:.34,k:.55,c:['#7d7a6c','#c8c4b0','#f5f0e2','#d8b04a','#6a6758'],tail:'fan',dor:[.28,.75,.4,'two'],pat:'scale'},'Ronca de verdade: vibra a bexiga natatória como um tambor.'],
 ['bandeira','Bagre-bandeira',0,1,[.6,.95],25,[.5,4],['minhoca','camarao'],'',{h:.29,k:.48,c:['#4f6478','#8fa6b4','#eef2ee','#5f7688','#33475a'],tail:'fork',dor:[.28,.36,1.5,'tri'],ex:'whisk'},'Leva um filamento comprido na nadadeira, como uma bandeira.'],
 ['enxada','Paru-enxada',0,1,[.2,.7],23,[.3,4],['camarao','massa'],'d',{h:.74,k:.82,e:.55,c:['#5f6a70','#c9d2d2','#eef2f0','#4a5459','#39434a'],tail:'fan',dor:[.42,.8,.42,'tri'],pat:'three'},'Quando jovem, finge ser uma folha seca boiando.'],
 ['peva','Robalo-peva',0,2,[.2,.7],25,[.3,4],['camarao','sardinha','colher'],'',{h:.34,k:.6,c:['#6f7c4a','#ddd8b0','#fffdf0','#e8bc3a','#2c332c'],tail:'fork',dor:[.3,.7,.42,'two'],pat:'line',ex:'jump'},'Fica parado na sombra das raízes esperando a maré trazer comida.'],
 ['miraguaia','Miraguaia',0,2,[.75,.97],42,[5,45],['camarao','lula'],'n',{h:.4,k:.5,e:.6,c:['#3f4448','#7f8688','#c9c8c0','#4a4f52','#2a2e31'],tail:'fan',dor:[.26,.78,.36,'two'],pat:'bars',ex:'whisk'},'Tem uma fileira de bigodinhos no queixo e ronca alto.',1],
 ['prejereba','Prejereba',0,3,[.03,.3],32,[2,15],['camarao','sardinha'],'d',{h:.5,k:.7,e:.6,c:['#5c4a34','#a08450','#d8c48a','#6b5638','#3c2f22'],tail:'round',dor:[.35,.92,.4,'low'],pat:'spots'},'Boia deitada de lado perto de galhos para enganar as presas.'],
 ['camurupim','Camurupim',0,4,[.1,.5],62,[30,130],['sardinha','camarao','colher'],'',{h:.3,k:.6,e:.6,c:['#3f6a78','#d3e2e6','#ffffff','#7f98a2','#8fb0bc'],tail:'lun',dor:[.46,.58,.7,'tri'],pat:'scale',ex:'jump'},'Sobe para engolir ar na superfície e passa de 2 metros.',1],

 ['lambari','Lambari',2,0,[.05,.45],12,[.02,.12],['minhoca','massa'],'',{h:.36,c:['#7f9a9c','#dfe8dd','#ffffff','#ff7a4a','#f2c94c'],tail:'fork',pat:'line'},'Vive em cardume e gosta de água rasa.',0,[2,3]],
 ['tilapia','Tilápia',2,0,[.2,.7],19,[.3,2.5],['massa','minhoca'],'',{h:.5,k:.75,c:['#5d7480','#9fb2b3','#d7ddcf','#c96f72','#4a5f6b'],tail:'fan',dor:[.25,.8,.3,'spk'],pat:'bars'},'Veio da África e virou o peixe mais criado no Brasil.'],
 ['cascudo','Cascudo',2,0,[.82,.97],18,[.2,1.5],['minhoca','massa'],'',{h:.34,k:.5,bt:.45,c:['#4a3b30','#7a604a','#c2a887','#6b523e','#2e241e'],tail:'fan',dor:[.3,.55,.8,'tri'],pat:'spots'},'Raspa algas das pedras com a boca em forma de ventosa.'],
 ['carpa','Carpa-comum',2,1,[.45,.9],26,[1,12],['massa'],'',{h:.42,c:['#7c6430','#c79a45','#efd99a','#b36a35','#8f7236'],tail:'fork',dor:[.3,.7,.3,'low'],pat:'scale',ex:'whisk'},'Sente o cheiro da comida revirando o fundo com a boca.'],
 ['traira','Traíra',2,1,[.5,.95],25,[.5,4],['sardinha','minhoca'],'n',{h:.3,k:.6,e:.5,c:['#4e4a36','#8a7f58','#d8cfa4','#6d6444','#3a3628'],tail:'round',dor:[.4,.6,.5,'tri'],pat:'spots',ex:'teeth'},'Caça de emboscada, parada entre as plantas.'],
 ['truta','Truta-arco-íris',2,2,[.3,.75],25,[.4,5],['colher','minhoca'],'d',{h:.32,c:['#5b7a5a','#c7cfc2','#f3f1e4','#8a9a78','#f0708a'],tail:'fork',dor:[.4,.56,.45,'tri'],pat:'stripe',ex:'jump'},'Só vive bem em água fria e limpa.'],
 ['tucunare','Tucunaré',2,2,[.2,.6],29,[1,9],['colher','sardinha'],'d',{h:.4,k:.65,c:['#6d7a2a','#e2b93c','#fff0c0','#e8663c','#2f3320'],tail:'fan',dor:[.3,.75,.4,'spk'],pat:'three',ex:'ocel'},'A mancha na cauda parece um olho e confunde os predadores.'],
 ['koi','Koi Imperial',2,4,[.35,.65],36,[8,22],['massa'],'c',{h:.42,c:['#ff6a3c','#fff6ea','#ffffff','#ffd9c4','#e23a26'],tail:'long',dor:[.3,.65,.45,'low'],pat:'koi',ex:'whisk'},'Carpas coloridas podem viver muitas décadas.'],

 ['tainha','Tainha',1,0,[.05,.4],22,[.5,4],['massa','minhoca'],'',{h:.3,k:.6,e:.55,c:['#5f7a86','#c4d2d4','#ffffff','#8fa3a8','#7b939b'],tail:'fork',dor:[.5,.65,.4,'tri'],pat:'lines',ex:'jump'},'Migra em grandes cardumes no inverno do Sul e Sudeste.'],
 ['bagre','Bagre',1,0,[.7,.97],23,[.4,5],['minhoca','camarao'],'',{h:.3,k:.48,c:['#4c5560','#7d8790','#e2ddcc','#5b6570','#333b44'],tail:'fork',dor:[.28,.4,.7,'tri'],ex:'whisk'},'Usa os bigodes para achar comida no fundo escuro.'],
 ['siri','Siri-azul',1,0,[.9,.98],18,[.1,.5],['camarao','minhoca'],'',{t:'crab',c:['#3d7fb8','#7a9c6a','#d6e3cf','#e8663c']},'Nada de lado com as patas de trás, que parecem remos.'],
 ['robalo','Robalo-flecha',1,1,[.2,.7],29,[1,14],['camarao','sardinha','colher'],'',{h:.3,k:.6,c:['#7a8648','#d6dcc4','#ffffff','#e0c04a','#26302c'],tail:'fork',dor:[.3,.7,.42,'two'],pat:'line',ex:'jump'},'Vive entre o rio e o mar e ataca perto das raízes.'],
 ['baiacu','Baiacu',1,1,[.3,.8],18,[.2,1.8],['camarao'],'',{h:.62,k:.62,e:.5,c:['#6f7a3c','#d8c25a','#fffbe8','#e0a83c','#3f4526'],tail:'fan',pat:'spots',ex:'spines'},'Infla quando se assusta, e tem veneno poderoso.'],
 ['linguado','Linguado',1,2,[.88,.98],27,[.5,7],['camarao','sardinha'],'d',{t:'flat',c:['#7a6546','#a68b62','#e0cfa8','#5b4a34']},'Os dois olhos ficam do mesmo lado do corpo.'],
 ['cavalo','Cavalo-marinho',1,2,[.3,.75],19,[.01,.03],['camarao','minhoca'],'',{t:'horse',c:['#e08a2c','#ffc65c','#fff0b8','#a85a1c']},'Quem engravida e dá à luz é o macho.',1],
 ['mero','Mero',1,4,[.6,.95],58,[60,320],['sardinha','camarao'],'n',{h:.44,k:.55,e:.55,c:['#5f5a36','#a39a5c','#ddd6a8','#7d7544','#3b3722'],tail:'round',dor:[.25,.8,.28,'spk'],pat:'spots'},'Passa de 300 kg. A pesca dele é proibida no Brasil.',1],

 ['piranha','Piranha-vermelha',3,0,[.1,.6],18,[.3,2],['sardinha','minhoca','camarao'],'',{h:.56,k:.62,e:.65,c:['#4c6070','#8fa3ad','#f0503c','#e0402e','#30404c'],tail:'fork',dor:[.4,.6,.35,'tri'],pat:'red',ex:'teeth'},'Vive em cardume mais por proteção do que para atacar.'],
 ['pacu','Pacu',3,0,[.2,.7],23,[1,9],['massa','minhoca'],'',{h:.6,k:.75,c:['#4b4f55','#86888a','#e8c56a','#e08a3c','#33363a'],tail:'fork',dor:[.45,.6,.35,'tri']},'Parente da piranha com dentes parecidos com os nossos.'],
 ['tambaqui','Tambaqui',3,1,[.3,.8],32,[3,28],['massa'],'d',{h:.52,k:.7,c:['#6b7038','#a8a65a','#2e3022','#26281e','#55592e'],tail:'fan',dor:[.45,.62,.35,'tri'],pat:'dark'},'Come frutas e sementes que caem na água.'],
 ['disco','Acará-disco',3,1,[.2,.6],19,[.1,.3],['minhoca','camarao'],'d',{h:.86,k:.9,e:.5,c:['#1f9aa6','#f0a03c','#ffd27a','#e8553c','#0f6f86'],tail:'fan',dor:[.2,.85,.2,'low'],pat:'wavy'},'Alimenta os filhotes com um muco da própria pele.'],
 ['pintado','Pintado',3,2,[.75,.97],42,[8,60],['sardinha','minhoca'],'n',{h:.24,k:.45,e:.5,c:['#6d7378','#b3b8b6','#f6f4ea','#7f8688','#26292c'],tail:'fork',dor:[.32,.44,.6,'tri'],pat:'bigspots',ex:'whisk'},'Sai para caçar à noite, tateando com os bigodes.'],
 ['dourado','Dourado',3,2,[.05,.45],36,[3,22],['colher','sardinha'],'',{h:.38,k:.6,c:['#b8741c','#ffb728','#ffe48a','#f0622c','#8a5212'],tail:'fork',dor:[.45,.6,.4,'tri'],pat:'lines',ex:'jump'},'Salta alto para tentar se livrar do anzol.'],
 ['poraque','Poraquê',3,3,[.5,.95],46,[4,20],['minhoca','sardinha'],'n',{t:'eel',th:.13,c:['#3e3a36','#5e564c','#e0703c','#2b2825'],glow:'#fff07a',ex:'zap'},'Solta choques que podem chegar a 860 volts.'],
 ['pirarucu','Pirarucu',3,4,[.1,.6],64,[60,200],['sardinha','ouro'],'d',{h:.26,k:.55,e:.45,c:['#4a5a4a','#8a9a84','#d8d4bc','#c8382c','#c8382c'],tail:'round',dor:[.66,.95,.32,'low'],pat:'redscale',ex:'jump'},'Sobe para respirar ar e pode chegar a 3 metros.'],

 ['palhaco','Peixe-palhaço',4,0,[.5,.92],14,[.05,.2],['minhoca','camarao'],'d',{h:.46,c:['#f0641c','#ff8a2c','#ffb05c','#ff8a2c','#ffffff'],tail:'round',dor:[.25,.75,.28,'low'],pat:'clown'},'Todos nascem machos, e o maior do grupo vira fêmea.'],
 ['cirurgiao','Cirurgião-patela',4,0,[.15,.65],18,[.1,.6],['massa','camarao'],'d',{h:.54,k:.75,c:['#1f4fd0','#2f6bf0','#3f7ff5','#ffd23f','#0d1c4c'],tail:'fan',tc:'#ffd23f',dor:[.2,.85,.18,'low'],pat:'tang'},'Tem uma lâmina afiada na base da cauda.'],
 ['borboleta','Peixe-borboleta',4,0,[.3,.85],15,[.05,.25],['minhoca','camarao'],'d',{h:.7,k:.85,e:.6,c:['#ffd83a','#fff3b0','#ffffff','#ffd83a','#1b1b28'],tail:'fan',dor:[.3,.9,.22,'spk'],pat:'butter'},'Costuma nadar em casal pelo recife.'],
 ['budiao','Budião',4,1,[.3,.85],28,[1,9],['massa','camarao'],'d',{h:.42,k:.65,e:.6,c:['#1f9a86','#3fd0a8','#8ff0c0','#f0689a','#f59a4a'],tail:'fork',tc:'#f0689a',dor:[.22,.85,.2,'low'],pat:'parrot'},'Tritura coral com o bico e ajuda a formar a areia branca.'],
 ['moreia','Moreia',4,1,[.8,.97],44,[2,14],['lula','camarao','sardinha'],'n',{t:'eel',th:.12,c:['#5f8a2f','#8fb84a','#d8e08a','#34501c'],pat:1,ex:'teeth'},'Tem uma segunda mandíbula no fundo da garganta.'],
 ['polvo','Polvo',4,2,[.75,.96],28,[1,9],['camarao','lula'],'n',{t:'octo',c:['#b8402f','#e0654a','#ffb08f','#7a2418']},'Tem três corações e sangue azul.'],
 ['leao','Peixe-leão',4,2,[.4,.9],24,[.3,1.3],['camarao','sardinha'],'',{h:.4,k:.6,c:['#a8382c','#f3dcc8','#fff4e8','#c8503c','#7a1f1a'],tail:'fan',dor:[.2,.7,.9,'rays'],pat:'bars2',ex:'lion'},'É invasor no Atlântico: pescar ajuda o recife.'],
 ['chita','Raia-chita',4,3,[.2,.7],46,[20,150],['camarao','lula'],'',{t:'ray',c:['#27364f','#3b5072','#eef4f6','#1a2438']},'Nada batendo as nadadeiras como se fossem asas.',1],
 ['napoleao','Peixe-napoleão',4,4,[.4,.85],58,[50,190],['lula','camarao'],'d',{h:.5,k:.6,e:.6,c:['#1b7f8a','#36b0a4','#8fe0b8','#2a94a8','#0f5b78'],tail:'round',dor:[.25,.88,.2,'low'],pat:'wavy',ex:'hump'},'Tem uma corcova na testa e pode passar de 2 metros.',1],

 ['sardinha','Sardinha',5,0,[.03,.3],13,[.05,.2],['minhoca','massa'],'',{h:.28,k:.65,c:['#2f6f9c','#d3e2e8','#ffffff','#8fb0c0','#1f4f70'],tail:'fork',dor:[.42,.55,.4,'tri'],pat:'dots'},'Os cardumes giram juntos para confundir os caçadores.'],
 ['cavala','Cavala',5,0,[.05,.45],25,[.5,6],['minhoca','sardinha','colher'],'',{h:.25,k:.62,c:['#1f7a8c','#cfe3e6','#ffffff','#5f8f9c','#0f3f50'],tail:'lun',dor:[.35,.5,.5,'tri'],pat:'tiger'},'É prima do atum e quase nunca para de nadar.'],
 ['agua','Água-viva',5,1,[.1,.7],24,[.2,3],['minhoca','camarao'],'n',{t:'jelly',c:['#f59ac8','#ffd0e8','#ffffff','#c45a9c'],glow:'#ffb0dc'},'Existe há mais de 500 milhões de anos, e não tem cérebro.'],
 ['lulinha','Lula',5,1,[.3,.8],28,[.3,4],['sardinha','camarao'],'n',{t:'squid',c:['#c85a6a','#f2a0a0','#ffe0d8','#7f2f44']},'Solta tinta e foge de costas, a jato.'],
 ['mahi','Dourado-do-mar',5,1,[.03,.35],38,[4,28],['lula','colher','sardinha'],'d',{h:.36,k:.42,e:.6,c:['#1fa07a','#f2d13c','#fff29a','#1f7fc0','#1f6fd0'],tail:'lun',dor:[.12,.92,.32,'low'],pat:'dots',ex:'jump'},'Muda de cor em segundos quando sai da água.'],
 ['atum','Atum-azul',5,2,[.3,.75],50,[40,350],['lula','sardinha'],'',{h:.36,k:.62,c:['#152f66','#7f9cc0','#f0f5f8','#f2c22c','#0d1d40'],tail:'lun',dor:[.35,.5,.45,'tri'],ex:'finlets'},'Precisa nadar a vida toda para conseguir respirar.'],
 ['martelo','Tubarão-martelo',5,3,[.35,.9],64,[80,380],['lula','sardinha'],'n',{h:.25,k:.55,e:.6,c:['#5f6f7c','#98a8b2','#f0f4f4','#6f808c','#3f4c58'],tail:'shark',dor:[.35,.5,1,'tri'],ex:'hammer'},'A cabeça larga capta sinais elétricos das presas.',1],
 ['vela','Agulhão-vela',5,3,[.03,.4],60,[20,65],['sardinha','colher'],'d',{h:.18,k:.6,c:['#1a2f70','#6f8fd0','#eef2fa','#24408f','#0f1c48'],tail:'lun',dor:[.18,.75,1.5,'sail'],pat:'dots',ex:'bill jump'},'Está entre os peixes mais rápidos do oceano.'],
 ['lua','Peixe-lua',5,4,[.02,.5],60,[400,2000],['lula','camarao'],'d',{t:'moon',c:['#6f7f8c','#a8b7c0','#e3eaec','#4c5a66']},'Gosta de boiar de lado para tomar sol e passa de 2 toneladas.'],

 ['lanterna','Peixe-lanterna',6,0,[.15,.6],13,[.01,.05],['minhoca','lume'],'',{h:.36,c:['#2f3f66','#5a6f9c','#8fa3c8','#3f5080','#9ff5ff'],tail:'fork',pat:'glow',ex:'bigeye'},'Sobe centenas de metros toda noite para comer.'],
 ['machadinha','Peixe-machadinha',6,0,[.25,.7],14,[.01,.06],['minhoca','lume'],'',{h:.8,k:.55,e:.8,tp:.5,c:['#4c5a70','#c3d2e0','#eef6ff','#7f90a8','#9ff5ff'],tail:'fork',pat:'glow',ex:'bigeye'},'O corpo prateado e fino some quando visto de frente.'],
 ['vibora','Peixe-víbora',6,1,[.4,.85],32,[.1,.6],['lume','sardinha'],'',{h:.2,k:.5,e:.5,c:['#1f3a44','#3f6470','#6f98a0','#2a4c58','#7ff0d0'],tail:'fork',dor:[.16,.24,1.2,'tri'],pat:'glow',ex:'teeth lure'},'Os dentes são tão longos que não cabem na boca.'],
 ['pelicano','Enguia-pelicano',6,1,[.5,.92],46,[.2,1.2],['lume','lula'],'',{t:'eel',th:.07,gulp:1,c:['#3a2f4c','#5a4a74','#8a78a8','#1f1830'],glow:'#ff7ab0'},'A boca enorme se abre como um paraquedas.'],
 ['tamboril','Tamboril',6,2,[.6,.95],32,[2,18],['lume','lula'],'',{h:.66,k:.5,e:.6,c:['#4a2c30','#7a4a48','#a87468','#5f383a','#2f1a20'],tail:'fan',dor:[.6,.8,.25,'low'],ex:'teeth lure'},'Só a fêmea tem a isca luminosa na testa.'],
 ['dumbo','Polvo-dumbo',6,2,[.65,.95],26,[1,6],['lume','camarao'],'',{t:'octo',ears:1,c:['#e08a9c','#ffb8c0','#ffe4e4','#a8546c']},'Nada batendo as abas que parecem orelhas.'],
 ['dragao','Peixe-dragão',6,3,[.55,.95],40,[.3,2],['lume'],'',{t:'eel',th:.11,c:['#14141f','#262638','#40405c','#08080f'],glow:'#ff4a3c',ex:'teeth',pat:2},'Produz luz vermelha, que quase nenhuma presa enxerga.'],
 ['regaleco','Regaleco',6,3,[.3,.8],86,[60,270],['lume','lula'],'',{t:'eel',th:.08,crest:1,c:['#8fa8bc','#d3e2ec','#ffffff','#e0403c'],glow:'#ff8a7a'},'É o peixe ósseo mais comprido do mundo.'],
 ['celacanto','Celacanto',6,3,[.5,.9],54,[40,95],['lula','lume'],'',{h:.34,k:.6,e:.55,c:['#2a3c70','#4a62a0','#7f98c8','#38508c','#c8d8f0'],tail:'round',dor:[.3,.42,.7,'tri'],pat:'bigspotsl',ex:'lobes'},'Foi dado como extinto até aparecer vivo em 1938.',1],
 ['colossal','Lula-colossal',6,4,[.75,.98],88,[200,495],['lume'],'n',{t:'squid',c:['#8a1f30','#c8404a','#ff9a8a','#4a0f1c'],glow:'#ffd23f'},'Tem os maiores olhos conhecidos do reino animal.']
].map(a=>({id:a[0],n:a[1],e:a[2],r:a[3],d:a[4],L:a[5],kg:a[6],b:a[7],c:a[8],a:a[9],f:a[10],prot:a[11]||0,...(a[12]?{es:a[12]}:{})}));
const SP=Object.fromEntries(FISH.map(f=>[f.id,f]));
const TRASH=[['garrafa','Garrafa plástica'],['bota','Bota velha'],['lata','Lata enferrujada'],['pneu','Pneu']];

// ---------- Pesca nova (protótipo) ----------
// Forças em newtons (10 N é mais ou menos o peso de 1 kg), distâncias em metros. São ajuste do jogo, pensados para a briga caber em segundos ou minutos.
// Equipamento é escolha, não poder: cada opção ganha de um lado e perde do outro.
const BITOLAS=[
 {n:'Fina',N:46,mm:.25,vis:.08,txt:'Quase invisível: atrai mais e o peixe desconfia menos. Arrebenta antes.'},
 {n:'Média',N:60,mm:.35,vis:.4,txt:'Meio-termo entre atrair e aguentar.'},
 {n:'Grossa',N:80,mm:.5,vis:.85,txt:'Aguenta mais e raspa sem medo. O peixe vê e espera.'}
];
// k: rigidez em N por metro. fis: quanto do puxão da mão chega ao anzol. viga: a mesma vara para o desenho (ROD), acertada para a ponta descer força/k (node testes/briga.js confere)
const ACOES=[
 {n:'Macia',k:21,fis:.78,viga:{f:2.5,z:.72,acao:.1,ei:1.6},txt:'Engole tranco e perdoa erro. Fisga fraco: puxe com vontade.'},
 {n:'Média',k:31,fis:1,viga:{f:2.8,z:.74,acao:.45,ei:2.869},txt:'Equilíbrio entre fisgar e perdoar.'},
 {n:'Dura',k:50,fis:1.3,viga:{f:3.4,z:.78,acao:.9,ei:5.673},txt:'Fisga na hora, até boca dura. Passa todo tranco para a linha.'}
];
const CHUMBOS=[
 {n:'Leve',g:8,txt:'Cai devagar e sem barulho. Vai mais perto e o vento leva.'},
 {n:'Médio',g:18,txt:'Bom alcance e chega bem ao fundo.'},
 {n:'Pesado',g:34,txt:'Voa longe e gruda no fundo na correnteza. O baque espanta.'},
 {n:'Extra pesado',g:80,txt:'Chega ao fundo em metade do tempo. Só a vara de fundo joga, e perto.'}
];
// As varas que não entram na força (S.vg): cada uma serve até a força f e faz uma coisa melhor e outra pior. Quem lê é tralha.js, e só por TRALHA.jeito() e TRALHA.vara(k).
// j, ga e pe são como em RODS. quieta vale 0 quando falta, e viva .85. Ajuste do jogo (docs/pesca-parte-2/loja.md, 2.3).
const VARAS={
 leve:{n:'Vara leve de ponta fina',cost:180,f:2,c:'#8fbf5a',j:{lance:[1.15,1,.8,.8],crava:.9,rasga:.85,puxa:.9,sente:1.4,cai:.5,quieta:.5,viva:.95},ga:'cai macio e não assusta peixe grande e desconfiado.',pe:'não passa da força 2.'},
 praia:{n:'Vara de praia comprida',cost:420,f:4,c:'#e0a84a',j:{lance:1.25,arr:.85,crava:.85,rasga:.95,puxa:.95,cai:1.3},ga:'arremesso de 29 m, contra 21 m.',pe:'cai com barulho e fisga mole.'},
 jig:{n:'Vara de jig',cost:950,f:4,c:'#3f9fc0',j:{lance:.85,rasga:.9,puxa:1.1,sente:1.25,mexe:1.35},ga:'trabalha o metal com menos esforço.',pe:'vai perto.'},
 fundo:{n:'Vara de fundo',cost:1500,f:5,c:'#7a5a9c',j:{lance:.8,crava:1.2,rasga:1.1,puxa:1.15,sente:.85,cai:1.2,est:.5},ga:'joga o chumbo extra pesado e fisga bem de longe.',pe:'vai perto e assusta no raso.'},
 corrico:{n:'Vara de corrico curta',cost:3200,f:5,c:'#d86a3c',j:{lance:.65,rasga:.75,puxa:1.1,gasta:.8,sente:.6,cai:1.2},ga:'a boca quase não rasga, e a linha gasta menos.',pe:'quase não arremessa nem sente o toque.'}
};
// Os seis aparelhos de sonar; a posição na lista é o nível (S.sn). Na troca, o velho vale metade. Quem lê é sonda.js. Ajuste do jogo (docs/pesca-parte-2/sonar.md)
const SONARES=[null,
 {n:'Luz giratória',cost:280},
 {n:'Sonda de papel',cost:750},
 {n:'Sonda colorida',cost:1200},
 {n:'Sonda de imagem',cost:4200},
 {n:'Sonda ao vivo',cost:12000},
 {n:'Sonda de fundo em 3D',cost:38000}];
// material de cada linha da loja (mesma ordem de LINES). el: quanto estica até arrebentar, vis: quanto aparece, abr: resistência a raspar
const MATERIA=[{el:.1,vis:1,abr:.85},{el:.22,vis:.8,abr:1},{el:.035,vis:1.25,abr:.7},{el:.15,vis:.45,abr:1.35},{el:.012,vis:1.5,abr:2.4},{el:.05,vis:.6,abr:1.6}];
// portes: kg em que começa [o menor, o médio, o troféu] e o maior. f: força, v: arrancada em m/s, giro: rad/s para virar,
// boca: resistência a rasgar, furo: quanto o anzol aguenta linha frouxa, comp: metros por raiz cúbica do kg, cabF e cabA: ritmo (Hz) e tamanho (m) da cabeçada,
// planos: o que ele gosta de fazer; o peso muda durante a briga conforme dá certo ou não. ini: o que faz primeiro
const PEIXE={
 corvina:{portes:[.4,1.4,3.2,4.5],f:1.01,v:2.7,giro:2.6,boca:.5,furo:.25,comp:.46,bat:'soco',cabF:3.6,cabA:.18,desc:[1,2.4],ini:['fundo','cabeca'],planos:{cabeca:5,fundo:3.4,corre:1.8,lado:1.8,vem:1.3}},
 robalo:{portes:[1,2.4,8,14],f:.96,v:5,giro:4.4,boca:1.45,furo:.47,comp:.5,cabF:6,cabA:.15,desc:[.8,2],ini:['raiz','salta'],planos:{corre:3.6,raiz:1.6,salta:3,lado:3,vem:1.3,cabeca:1}},
 miraguaia:{portes:[5,9,24,45],f:1.32,v:2.1,giro:1.1,boca:.95,furo:.22,comp:.395,cabF:1.7,cabA:.54,desc:[.9,2],ini:['firme'],planos:{firme:6,fundo:1.8,lado:1.6,corre:1.2,cabeca:1,vem:1.3}}
};
const NIVEIS=[{n:'Tranquilo',lar:1.6,gasta:.6,txt:'Verde largo e linha que gasta menos.'},{n:'Pescador',lar:1,gasta:1,txt:'O padrão.'},{n:'Raiz',lar:1,gasta:1,txt:'Sem barra. Só a vara, a linha, a água e o som.'}];
