// Como cada espécie briga e morde (PERFIL): junta o estilo de luta, o tamanho e o peso da espécie e a ficha dela. Não usa tela; roda no node.
// Vem depois de especies.js e antes de briga.js. Tudo aqui é ajuste do jogo; de fonte só vêm tamanho e peso (especies.js) e as 60 fichas (docs/especies.json).
//   PERFIL(id,env)          objeto no formato de PEIXE (dados.js). PEIXE continua mandando em corvina, robalo e miraguaia
//   PERFIL.morde(id,env)    o que mordida.js precisa: isca, movimento, fundura, cena da mordida e força da fisgada. null nas três antigas (ESP)
//   PERFIL.estilo(id)       estilo de luta      PERFIL.EXEMPLO  uma espécie de cada estilo, para o treino e para ?briga=estilo
//   PERFIL.CLASSE[i]        quantas vezes a linha e a vara compradas na loja aguentam mais que as do começo      PERFIL.classe(id,kg)  a menor que dá conta do peixe
// PEIXE[id] também responde para qualquer espécie, sem aparecer em `for in`.
const PERFIL=(()=>{
 const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),cbrt=Math.cbrt;
 // ---------- Pelo peso ----------
 // Curvas por peso em kg, ligadas por reta em escala logarítmica
 const curva=P=>kg=>{const x=Math.log(Math.max(kg,1e-4));let i=0;while(i<P.length-2&&kg>P[i+1][0])i++;const a=Math.log(P[i][0]),b=Math.log(P[i+1][0]),t=(x-a)/(b-a),A=Math.log(P[i][1]),B=Math.log(P[i+1][1]);return Math.exp(A+(B-A)*Math.max(t,-1))};
 const FORCA=curva([[.02,1.7],[.1,4],[.4,9],[1,16],[3,26],[8,36],[20,54],[50,95],[120,165],[300,265],[700,320]]);        // o que cansa o peixe, em N
 const FOLEGO=curva([[.02,.5],[.1,1],[.4,2.4],[1,4.4],[3,8.5],[8,15],[20,23],[50,34],[150,48],[400,62],[800,72]]);         // segundos no meio do verde até acabar com ele
 const PORTE=[[.06,0],[1.2,1],[9,2],[60,3]];                       // 0 a 3, como os portes das três antigas: diz a largura do verde e o quanto ele passeia
 const porte=kg=>{const x=Math.log(Math.max(kg,1e-4));let i=0;while(i<2&&kg>PORTE[i+1][0])i++;const a=Math.log(PORTE[i][0]),b=Math.log(PORTE[i+1][0]);return lim(PORTE[i][1]+(x-a)/(b-a),0,3)};
 // Equipamento comprado na loja, na ordem de LINES e RODS. A linha multiplica o limite, o anzol e o carretel; a vara, a rigidez e a força da manivela
 const CLASSE=[1,1.35,2,3.1,5,7.5],CARRETEL=[130,150,185,235,310,400],MANIVELA=[1,1.05,1.12,1.2,1.3,1.42];

 // ---------- Os estilos ----------
 // v: arrancada em m/s de um peixe de meio metro. giro: rad/s para virar. boca: o quanto resiste a rasgar. furo: o quanto o anzol aguenta linha frouxa.
 // cabF, cabA: ritmo e tamanho da cabeçada. casa: fundura de que gosta (0 cima, 1 fundo). para: chance de descansar depois de cada arrancada.
 // f, T: vezes a força e o fôlego do peso dele. O resto (toca, cola, gira, dente, roda, afunda, pulsa, solta, serie, cardume) liga uma mecânica: veja o alto de briga.js
 const JEITO={
  foguete:{f:1,T:1,v:7.4,giro:2.6,boca:.95,furo:.42,bat:'cauda',cabF:5.5,cabA:.03,desc:[1.4,2.8],casa:.2,ini:['dispara'],planos:{dispara:6,corre:1.2,lado:1.2,fundo:.5,vem:.9}},
  acrobata:{f:1,T:1,v:5.4,giro:4,boca:1.4,furo:.4,cabF:6,cabA:.14,desc:[.9,2],casa:.2,serie:.45,ini:['salta'],planos:{salta:6,corre:2.4,lado:2,vem:1.2}},
  pedra:{f:1.05,T:.9,v:3.8,giro:2.4,boca:1.1,furo:.4,cabF:2,cabA:.12,cedo:1.4,gas:1,desc:[1,2.2],casa:.95,toca:6,ini:['toca'],planos:{toca:5,fundo:3,cabeca:1.6,corre:.8}},
  cabecada:{f:1,T:1,v:2.6,giro:2.4,boca:.8,furo:.32,bat:'soco',cabF:3.2,cabA:.3,desc:[1,2.4],casa:.92,ini:['fundo','cabeca'],planos:{cabeca:6,fundo:2.6,corre:1,lado:1}},
  circulo:{f:1.05,T:1.1,v:4.4,giro:2.6,boca:1.2,furo:.5,bat:'cauda',cabF:4.2,cabA:.09,desc:[.8,1.6],casa:.55,raio:4.2,para:.08,ini:['lado','roda'],planos:{roda:8,lado:1.2,fundo:.6}},
  colado:{trava:{on:[2,4],off:[2,4.5],k:.3},f:1.2,T:.85,v:2,giro:1.3,boca:1.15,furo:.42,cabF:1.4,cabA:.07,desc:[1,2],casa:1,cola:9,para:.35,ini:['gruda'],planos:{gruda:7,plana:2}},
  enrola:{f:1,T:1.1,v:2.4,giro:3.4,boca:1.3,furo:.44,bat:'volta',cabF:2,cabA:.24,gira:.17,desc:[1,2],casa:.9,para:.6,ini:['gira'],planos:{gira:6,vem:1.4,fundo:1.6}},
  serrador:{f:1.15,T:1,v:5,giro:2.4,boca:1.7,furo:.42,bat:'sacode',cabF:4.6,cabA:.24,dente:1,desc:[1,2.2],casa:.4,ini:['corre','cabeca'],planos:{cabeca:4.5,corre:3.5,lado:1.5,fundo:1,vem:.8}},
  cardume:{f:.75,T:.6,v:2.2,giro:5,boca:.55,furo:.45,bat:'treme',cabF:7.5,cabA:.06,desc:[.5,1.2],casa:.2,cardume:3.4,para:.6,ini:['pica'],planos:{pica:3,corre:2,lado:2}},
  beliscador:{f:1.05,T:.8,v:2.4,giro:5,boca:1.2,furo:.34,bat:'arranco',cabF:8,cabA:.09,desc:[.5,1.1],casa:.8,para:.16,ini:['pica','fundo'],planos:{pica:7,fundo:2}},
  peso_morto:{trava:{on:[2.2,4.5],off:[2.5,6],k:.7},f:1.4,T:1,v:1,giro:.9,boca:.95,furo:.55,cabF:.9,cabA:.04,afunda:.5,pano:1.8,desc:[1.5,3],casa:.95,para:.5,ini:['pesa'],planos:{pesa:7,fundo:1}},
  trem:{f:1.1,T:1.5,v:3.6,giro:1,boca:1.3,furo:.4,bat:'cauda',cabF:1.6,cabA:.13,desc:[.6,1],casa:.75,para:0,ini:['trem'],planos:{trem:8,fundo:.8}},
  jato:{f:.7,T:.9,v:3,giro:3,boca:.42,furo:1,cabF:1,cabA:.01,pulsa:1,solta:1,tinta:1,desc:[.7,1.4],casa:.45,para:.3,ini:['pulsa'],planos:{pulsa:8,vem:.6}}};
 // Como cada estilo morde. cena: em CENA (mordida.js). mov: de que movimento da isca gosta (rapido: não se assusta com isca veloz). forca: fisgada boa [mín, máx, rasga]
 const MORDE={
  foguete:{cena:'corrida',mov:{lento:1,toques:.7,parada:.6,arrasto:.3,rapido:.9},forca:[.5,1.15,1.55]},
  acrobata:{cena:'robalo',mov:{lento:1,toques:.95,parada:.55,arrasto:.3,rapido:.5},forca:[.65,1.25,1.6]},
  pedra:{cena:'succao',mov:{toques:.95,parada:.85,lento:.5,arrasto:.7},forca:[.6,1.25,1.65],lugar:{pedra:.4,mangue:.15}},
  cabecada:{cena:'corvina',mov:{arrasto:1,parada:.9,toques:.4,lento:.2},forca:[.45,1,1.3],lugar:{canal:.3,pedra:.2}},
  circulo:{cena:'corrida',mov:{toques:1,lento:.9,parada:.55,arrasto:.5,rapido:.5},forca:[.5,1.15,1.5]},
  colado:{cena:'miraguaia',mov:{arrasto:1,parada:.75,toques:.35,lento:.15},forca:[.65,1.3,1.7],lugar:{canal:.3}},
  enrola:{cena:'miraguaia',mov:{parada:1,arrasto:.6,toques:.5,lento:.4},forca:[.65,1.3,1.7],lugar:{pedra:.35},escuro:.25},
  serrador:{cena:'tranco',mov:{lento:1,toques:.8,parada:.8,arrasto:.4,rapido:.6},forca:[.7,1.4,1.75]},
  cardume:{cena:'tremida',mov:{parada:.9,toques:.65,lento:.65,arrasto:.65},forca:[.25,.95,1.2],medo:.45,repara:.07},
  beliscador:{cena:'belisca',mov:{parada:1,arrasto:.5,toques:.45,lento:.25},forca:[.35,1,1.35],medo:.4,repara:.055,lugar:{pedra:.35}},
  peso_morto:{cena:'miraguaia',mov:{parada:1,toques:.5,arrasto:.5,lento:.2},forca:[.6,1.3,1.75]},
  trem:{cena:'corrida',mov:{parada:.9,lento:.9,toques:.7,arrasto:.55,rapido:.3},forca:[.7,1.4,1.8]},
  jato:{cena:'abraco',mov:{toques:1,lento:.75,parada:.5,arrasto:.3},forca:[.15,.8,1.05],medo:.7,escuro:.35}};

 // ---------- As fichas ----------
 // Tradução da ficha de cada espécie (mordida, corrida, salto, fuga) em números. O que não está aqui vem do estilo. m: muda a mordida. arranque: vezes a força da primeira corrida.
 // desce: 0 a 1, o quanto aponta para baixo quando corre. dd: vezes a duração de cada arrancada. final: o que faz quando já está cansado. viu: o que faz ao ver o barco. ioio: sobe e desce
 // Robalo e corvina têm ficha, mas quem manda neles é PEIXE; o siri-açu só entra no covo.
 // medo:1.8 é peixe arisco: repara mais na linha grossa e no barulho. O 1,8 é ajuste do jogo; quem é arisco veio de fonte, lida em 01/01/2027:
 //  atum-amarelo, atum-negro, cioba e caranha-do-mangue: saltwatersportsman.com, "How to Fish With Long Leaders" ("more cautious"); os dois atuns também em boats.com, "Tuna Slugfest" ("great vision and are leader shy")
 //  guaiúba: floridasportsman.com, "The Yellowtail Snapper" ("among the wariest of biters") | sernambiguara: inthespread.com, "Permit Fish" ("extremely wary fish with sharp eyesight") | dourada: spearfishingstore.co.uk, "Gilthead Bream" ("intelligent and wary")
 //  atum-azul, bonefish e camurupim: aftco.com, "When & Why You Should Use a Fluorocarbon Leader" ("leader-shy when pressured"). No bonefish as fontes discordam da linha: midcurrent.com diz que o que o assusta é barulho e sombra
 const FICHA={
  'mugil-liza':{casa:.12,viu:'salta',dd:.8,planos:{lado:4,corre:2,pica:2,salta:.8}},
  'centropomus-parallelus':{ini:['raiz','corre'],para:.55,dd:.6,serie:.15,planos:{corre:4.5,raiz:3,lado:2,salta:2},m:{lugar:{mangue:.45,pedra:.2}}},
  'cynoscion-acoupa':{f:1.08,boca:.55,casa:.6,desce:.45,dd:1.3,ini:['corre','fundo'],planos:{corre:4,fundo:3,cabeca:3},m:{cena:'corrida',mov:{lento:1,toques:.9,parada:.5,arrasto:.4}}},
  'genidens-genidens':{f:1.1,gira:.05,planos:{fundo:4,cabeca:4,gira:1.6},m:{cena:'miraguaia',mov:{parada:1,arrasto:.6,toques:.25,lento:.1}}},
  'paralichthys-orbignyanus':{arranque:1.3,cola:7,ini:['corre','gruda'],planos:{gruda:6,corre:1.8,plana:1.2},m:{cena:'robalo'}},
  'pomatomus-saltatrix':{dente:.5,giro:4.6,dd:.8,planos:{dispara:4,cabeca:2.2,pica:1.4,salta:1.4},m:{cena:'tranco'}},
  'trichiurus-lepturus':{dente:.25,cabF:2.8,cabA:.16,casa:.5,planos:{gira:6,vem:2,cabeca:1.4},m:{cena:'tranco',mov:{lento:1,toques:.9,parada:.6,arrasto:.2,rapido:.5}}},
  'katsuwonus-pelamis':{dd:.6,para:.4,giro:4.4,cabF:8,planos:{dispara:5,lado:2.6,corre:1.6}},
  'trachinotus-carolinus':{casa:.7,ini:['lado','roda'],serie:.1,planos:{roda:5,lado:3.4,salta:.3},m:{cena:'succao',mov:{arrasto:1,parada:.8,toques:.7,lento:.5}}},
  'menticirrhus-americanus':{dd:.65,casa:1,planos:{cabeca:4,fundo:4,corre:2.2}},
  'lobotes-surinamensis':{casa:.15,arranque:1.2,giro:3.4,serie:.1,ini:['corre','cabeca'],planos:{cabeca:4,lado:3,vem:1.4,raiz:1,salta:.5},m:{cena:'robalo',mov:{parada:1,toques:.8,lento:.5,arrasto:.2}}},
  'doryteuthis-pleii':{pulsa:1.1},
  'lutjanus-analis':{toca:6.5,desce:.5,planos:{fundo:4,toca:3.4,corre:1.8,cabeca:1},m:{medo:1.8}},
  'lutjanus-cyanopterus':{f:1.12,v:4.5,arranque:1.25,toca:7.5,planos:{toca:6,fundo:3,corre:1.2},m:{cena:'robalo'}},
  'ocyurus-chrysurus':{casa:.45,toca:8,cardume:2,ini:['lado','toca'],planos:{lado:4,corre:2,toca:2.4,fundo:1},m:{medo:1.8,cena:'corrida',mov:{lento:.9,parada:1,toques:.7,arrasto:.2}}},
  'epinephelus-marginatus':{f:1.1,toca:5,planos:{toca:7,fundo:3},m:{cena:'succao'}},
  'mycteroperca-bonaci':{arranque:1.35,toca:6.5,planos:{toca:6,fundo:2.4,corre:1.4},m:{cena:'robalo'}},
  'gymnothorax-funebris':{toca:4,cabF:1.8,planos:{gira:6,toca:1.6,vem:1},m:{cena:'tranco'}},
  'thunnus-albacares':{desce:.7,dd:1.2,final:'roda',raio:4.6,planos:{dispara:6,fundo:1.4},m:{medo:1.8}},
  'thunnus-thynnus':{v:5,desce:.55,ini:['dispara','trem'],final:'roda',raio:5,planos:{trem:6,dispara:1.6,roda:1.4},m:{medo:1.8}},
  'thunnus-atlanticus':{m:{medo:1.8}},
  'thunnus-obesus':{desce:.95,dd:1.3,casa:.75,final:'roda',raio:4.8,planos:{dispara:6,fundo:2}},
  'coryphaena-hippurus':{casa:.08,giro:4.6,serie:.35,dd:.85,ini:['dispara','salta'],planos:{dispara:5,salta:2.4,lado:2.4}},
  'makaira-nigricans':{v:7.6,arranque:1.2,serie:.55,ini:['dispara','salta'],planos:{salta:5,dispara:2.4,fundo:1.2}},
  'istiophorus-platypterus':{v:8,giro:4.8,serie:.6,ini:['salta','dispara'],planos:{salta:6,dispara:1.8,lado:2}},
  'xiphias-gladius':{boca:1.05,casa:.8,desce:.8,serie:.3,ini:['fundo','salta'],planos:{salta:3.2,fundo:3.4,trem:1.6},m:{fx:[.1,.95]}},
  'acanthocybium-solandri':{v:11,arranque:1.35,dente:.6,planos:{dispara:7,corre:1,cabeca:.8},m:{cena:'tranco',mov:{lento:1,toques:.5,parada:.2,arrasto:.1,rapido:1}}},
  'scomberomorus-cavalla':{dente:.5,dd:.8,planos:{dispara:5,lado:2.6,pica:1.4},m:{cena:'tranco'}},
  'megalops-atlanticus':{boca:2,furo:.32,cabA:.24,serie:.7,ini:['salta','salta'],planos:{salta:6,cabeca:2.4,corre:2},m:{medo:1.8,forca:[.8,1.5,1.8]}},
  'albula-vulpes':{v:8.6,dd:1.6,casa:.7,cabF:7,planos:{dispara:9,corre:.8},m:{medo:1.8,cena:'succao',fundo:1,mov:{arrasto:1,toques:.9,parada:.7,lento:.4}}},
  'trachinotus-falcatus':{arranque:1.2,desce:.35,ini:['dispara','roda'],planos:{roda:5,lado:3,dispara:.8},m:{medo:1.8,cena:'succao',mov:{parada:1,arrasto:.8,toques:.7,lento:.4}}},
  'sphyraena-barracuda':{v:8,arranque:1.3,dente:1.2,serie:.15,ini:['dispara','cabeca'],planos:{cabeca:4,corre:3,dispara:1.4,salta:.8,lado:1.6},m:{mov:{lento:.9,toques:.8,parada:.4,arrasto:.2,rapido:1}}},
  'lutjanus-griseus':{toca:5,ini:['raiz','toca'],planos:{toca:4,raiz:3,fundo:2,lado:1},m:{medo:1.8,lugar:{mangue:.5,pedra:.4}}},
  'caranx-hippos':{f:1.1,raio:3.4,para:.04,planos:{roda:8,lado:2.4}},
  'seriola-dumerili':{desce:.8,toca:9,raio:4.6,ini:['trem','toca'],planos:{trem:7,roda:1.6,toca:1}},
  'balistes-vetula':{boca:1.7,toca:3.5,planos:{pica:7,fundo:2,toca:1.4},m:{belisca:1.7,forca:[.6,1.25,1.65]}},
  'dicentrarchus-labrax':{casa:.45,dd:.6,desc:[1.5,3.2],serie:.1,planos:{corre:3,cabeca:4,lado:1.4,salta:.5},m:{cena:'robalo',mov:{lento:1,toques:.8,parada:.5,arrasto:.4,rapido:.4}}},
  'sparus-aurata':{boca:1.3,cabF:4.4,cabA:.22,planos:{cabeca:6,fundo:3.4},m:{medo:1.8,forca:[.6,1.2,1.6]}},
  'dentex-dentex':{arranque:1.3,toca:7,ini:['fundo','cabeca'],planos:{cabeca:4,fundo:4,toca:.8},m:{cena:'robalo'}},
  'conger-conger':{T:.9,toca:4,ini:['toca','gira'],planos:{gira:5,toca:2,vem:1.8}},
  'sepia-officinalis':{pulsa:.75,giro:4,planos:{pulsa:7,lado:1.4,vem:.6}},
  'gadus-morhua':{cabF:1.7,cabA:.36,casa:.97,planos:{cabeca:7,fundo:2.6,pesa:1}},
  'pollachius-virens':{casa:.5,desce:.55,cardume:1.6,planos:{cabeca:3.4,corre:3,fundo:2.4},m:{cena:'corrida',mov:{lento:1,toques:.9,parada:.4,arrasto:.2,rapido:.5}}},
  'hippoglossus-hippoglossus':{v:2.6,ioio:1,cola:7,ini:['trem'],planos:{trem:7,gruda:1.2},m:{cena:'miraguaia'}},
  'scomber-scombrus':{cabF:11,cabA:.05,para:.3,dd:.6,cardume:3,planos:{dispara:5,lado:2.6}},
  'salmo-salar':{dd:.75,serie:.35,giro:4,planos:{dispara:5,salta:2.2,lado:1.8},m:{cena:'robalo'}},
  'anarhichas-lupus':{boca:1.9,toca:5,planos:{toca:4,cabeca:4,fundo:2},m:{cena:'tranco',forca:[.75,1.4,1.75]}},
  'thyrsites-atun':{dente:.45,planos:{dispara:5,cabeca:2.2,corre:1.6},m:{cena:'tranco'}},
  'caranx-ignobilis':{f:1.15,arranque:1.35,desce:.4,toca:9,ini:['dispara','roda'],planos:{roda:8,dispara:1.2,toca:.8},m:{cena:'robalo',fx:[.02,.6]}},
  'lates-calcarifer':{serie:.5,cabA:.2,toca:7,ini:['raiz','salta'],planos:{salta:6,corre:2.6,cabeca:1.6,toca:.6},m:{lugar:{mangue:.4,pedra:.3}}},
  'gymnosarda-unicolor':{f:1.1,desce:.8,toca:9,dente:.2,ini:['dispara','dispara'],planos:{dispara:7,toca:1.2}},
  'scomberomorus-commerson':{v:8.6,dd:1.35,dente:.5,m:{cena:'tranco',mov:{lento:1,toques:.6,parada:.3,arrasto:.1,rapido:1}}},
  'nematistius-pectoralis':{casa:.2,serie:.3,planos:{salta:4,lado:4,corre:2},m:{cena:'corrida'}},
  'seriola-quinqueradiata':{desce:.7,toca:9,ini:['fundo','roda'],planos:{roda:8,fundo:1.6,toca:.8}},
  'platycephalus-fuscus':{arranque:1.25,cola:5,ini:['corre','cabeca'],planos:{cabeca:5,corre:2,gruda:1.4},m:{cena:'robalo'}},
  'argyrosomus-japonicus':{f:1.05,dd:1.5,boca:.8,cabF:2.4,cabA:.3,planos:{cabeca:5,corre:3,fundo:2},m:{cena:'miraguaia'}},
  'todarodes-pacificus':{pulsa:1.5,cardume:2.4},
  'dissostichus-eleginoides':{T:1.25,cabF:1.4,cabA:.3,afunda:.25,dd:1.3,planos:{cabeca:5,pesa:3.4,fundo:2}}};
 // Água doce e outros que o JSON não tem: [estilo, o que muda]. Comportamento conhecido da espécie, números do jogo
 const DOCE={lambari:['cardume'],tilapia:['cabecada',{m:{cena:'belisca'}}],cascudo:['colado',{cola:12}],carpa:['trem',{f:.95,T:1,v:3,m:{cena:'succao'}}],traira:['cabecada',{dente:.3,arranque:1.3,casa:.8,m:{cena:'tranco'}}],truta:['acrobata',{v:4.6}],
  tucunare:['pedra',{v:4.8,arranque:1.3,casa:.5,serie:.2,planos:{toca:4,corre:2.4,salta:1.4,lado:1.4},m:{cena:'robalo'}}],koi:['trem',{f:.95,m:{cena:'succao'}}],piranha:['serrador',{v:3.2}],pacu:['circulo',{m:{cena:'succao'}}],tambaqui:['trem',{m:{cena:'succao'}}],disco:['beliscador'],
  pintado:['cabecada',{cabF:2,cabA:.32,dd:1.4,planos:{corre:3,cabeca:4,fundo:2.6}}],dourado:['acrobata',{v:7,serie:.6,dente:.25}],poraque:['enrola'],pirarucu:['trem',{serie:.1,casa:.4,planos:{trem:7,salta:1.2}}],enxada:['circulo'],agua:['peso_morto',{f:.35,afunda:.2}],lanterna:['cardume']};

 // ---------- Monta ----------
 const EXEMPLO={foguete:'mahi',acrobata:'camurupim',pedra:'epinephelus-morio',cabecada:'corvina',circulo:'caranx-hippos',colado:'hypanus-americanus',enrola:'trichiurus-lepturus',serrador:'sphyraena-barracuda',cardume:'sardinha',beliscador:'balistes-vetula',peso_morto:'lophius-piscatorius',trem:'seriola-dumerili',jato:'lulinha'};
 const feito={},feitoM={};
 const doce=sp=>sp.extra?DOCE[sp.id]:null,estilo=id=>{const s=SP[id];if(!s)return null;const d=doce(s);return d?d[0]:s.briga||'cabecada'};
 // tamanho comum [m, kg], do menor ao maior. Os extras não têm comprimento: sai do peso e do desenho (peixe alto é curto, enguia é comprida)
 function corpo(sp){if(sp.cm)return{L:sp.cm[0]/100,k:sp.kgs[0],M:sp.kgs[1],a:sp.kg[0],b:ESPECIES.peso(sp,.2),c:ESPECIES.peso(sp,.87)};const[a,M]=sp.kg,k=a+(M-a)*.3,t=sp.a.t,c=t=='eel'?1:t=='ray'||t=='jelly'?.3:lim(.62-.55*(sp.a.h||.32),.26,.55);return{L:c*cbrt(k),k,M,a,b:a+(M-a)*.15,c:a+(M-a)*.62}}
 function monta(id,env){const sp=SP[id];if(!sp)return PEIXE.corvina;const e=estilo(id),d=doce(sp),{m,...fi}=(d?d[1]:FICHA[sp.jid])||{},o={...JEITO[e],...fi},c=corpo(sp),vL=lim(.72+.4*Math.sqrt(c.L),.7,1.5),gL=lim(Math.pow(.5/c.L,.3),.45,1.5);
  const J=JEITO[e],f=o.f,T=o.T,lh=Math.sqrt(lim(c.L,.1,3)/.5);
  if(sp.cm&&!('casa'in fi)&&!/pedra|cabecada|colado|peso_morto/.test(e)){const x=ESPECIES.faixa(sp,env??sp.e);o.casa=lim((x[0]+x[1])/2,.08,.92)}
  return{...o,auto:1,estilo:e,portes:[c.a,c.b,c.c,c.M].map(v=>+v.toPrecision(3)),comp:c.L/cbrt(c.k),v:o.v*vL,giro:o.giro*gL,cabF:o.cabF/Math.sqrt(lh),cabA:lim(o.cabA*(.5+.5*lh),0,.6),raio:(o.raio||4.4)+c.L*.6,planos:{...o.planos},
   mole:c.k<.5?.42:.16,forca:kg=>Math.min(330,FORCA(kg)*f),folego:kg=>FOLEGO(kg)*T,porte}}
 const antiga=id=>Object.prototype.propertyIsEnumerable.call(PEIXE,id);
 const perfil=(id,env)=>{if(antiga(id))return PEIXE[id];const k=id+'/'+(env??'');return feito[k]||(feito[k]=monta(id,env))};

 // ---------- Mordida ----------
 const NOTA=[1,.85,.75,.65];
 function mordida(id,env){const sp=SP[id],e=estilo(id),d=doce(sp),fi=((d?d[1]:FICHA[sp.jid])||{}).m||{},M={...MORDE[e],...fi},c=corpo(sp),p=perfil(id,env),grande=c.k>8,x=ESPECIES.faixa(sp,env??sp.e);
  const isca={camarao:grande?.3:.5,minhoca:grande?.1:.42,sardinha:.35,lula:.35,lume:sp.fundo?.6:.25,colher:.15,massa:grande?.03:.12,ouro:1};sp.b.forEach((b,i)=>{isca[b]=NOTA[Math.min(i,3)]});isca.viva=isca.sardinha;{const k=b=>sp.b.includes(b)?isca[b]:0;isca.jig=/arraia|raia|tainha|carpa|mugil|dasyat|gymnura|aetobat|cyprin/.test(sp.id+sp.jid)?0:.9*Math.max(k('colher'),.8*k('sardinha'))}   // o jig é de quem caça peixe; o que come parado não corre atrás de metal
  const l={mangue:0,pedra:0,canal:0,...M.lugar},t=sp.tags||'';if(!M.lugar||!('mangue'in M.lugar)&&/m/.test(t))l.mangue=/m/.test(t)?.4:.05;const medo=M.medo||1,fundo=M.fundo??(p.casa>=.8?1:0);
  return{auto:1,estilo:e,cena:M.cena,fundo,fx:M.fx||(fundo?null:[lim(Math.min(x[0],p.casa-.12),0,.7),lim(Math.max(x[1],p.casa+.12),.2,1)]),mov:{parada:0,toques:0,arrasto:0,lento:0,rapido:0,...M.mov},isca,casa:.78,lugar:l,escuro:sp.c=='n'?.4:M.escuro||.08,grande:c.M,
   linha:.65*medo*(grande?.6:1),ouvido:.85*medo,repara:M.repara||.053,pega:.24,janela:JAN[M.cena],boca:[M.forca[0],M.forca[1]],rasga:M.forca[2],belisca:M.belisca||1}}
 // segundos bons para fisgar depois que ele leva a isca, por cena
 const JAN={corvina:[.08,1.1],robalo:[.03,.55],miraguaia:[0,1.8],succao:[.06,.95],corrida:[.05,1.4],tranco:[.04,1],tremida:[.04,.9],belisca:[.03,.65],abraco:[.1,2.2]};
 const morde=(id,env)=>{if(!SP[id]||antiga(id))return null;const k=id+'/'+(env??'');return feitoM[k]||(feitoM[k]=mordida(id,env))};
 // a menor classe de equipamento com que a força do peixe fica em até 62% da linha média
 function classe(id,kg){const p=perfil(id),F=p.auto?p.forca(kg):30;let i=0;while(i<5&&F>.62*60*CLASSE[i])i++;return i}
 for(const s of FISH)if(!(s.id in PEIXE))Object.defineProperty(PEIXE,s.id,{get:()=>perfil(s.id),enumerable:false,configurable:true});
 return Object.assign(perfil,{/* na pesca antiga, a isca nova vale como esta */COMO:{viva:'sardinha',jig:'colher'},morde,estilo,classe,CLASSE,CARRETEL,MANIVELA,EXEMPLO,FICHA,DOCE,JEITO,FORCA,FOLEGO,
  // o que a linha e a vara compradas somam às escolhas de bitola e ação, no formato de Briga
  linha:(b,m,i,j=1)=>({N:b.N*CLASSE[i],mm:b.mm*Math.pow(CLASSE[i],.4),el:m.el,abr:m.abr*(.7+.3*j),cl:CLASSE[i],car:CARRETEL[i]}),vara:(a,i)=>({k:a.k*CLASSE[i],cl:CLASSE[i],rec:MANIVELA[i]})})})();
if(typeof module!='undefined')module.exports=PERFIL;
