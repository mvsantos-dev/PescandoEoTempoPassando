# Bichos grandes: estudo e o que entrou no jogo

Pedido: "Não só baleia mas orcas, animais maiores, estude mais eventos para colocar".

São 65 fichas de comportamento de orcas, cachalotes, baleias, tubarões, lulas, golfinhos, focas, aves e tartarugas. Cada número foi lido na página indicada; 317 passaram por uma segunda leitura: 313 confirmados, 2 corrigidos e 2 que não abriram. Os das cinco fichas da revisão final foram lidos uma vez só. A lista inteira está em `docs/bichos-grandes-numeros.tsv`.

## Regras que saíram do estudo

- **O mar avisa antes, nunca a tela.** Todo encontro tem um sinal que dá para aprender: o canto que para, a linha que treme sem peso, o cardume que vem para a sombra do barco, a pegada lisa na água.
- **A escolha é da pessoa e muda o que acontece.** Motor ligado ou desligado, linha dentro ou fora, luz acesa ou apagada, peixe fundo ou na superfície. A tela não diz qual é a certa.
- **Nada estraga o barco nem o save.** Perde-se, no máximo, o peixe da linha e a isca.
- **Caça sem sangue.** Lê-se por água, sombra, aves e silêncio.
- **Orca não é monstro.** Quem estuda as orcas de Gibraltar chama o caso do leme de brincadeira ou costume do grupo. O jogo não usa a palavra ataque.
- **O que a pessoa vê fora do lugar certo não é ensinado como fato.** Quando a cena foi medida em outro mar, o comentário do código diz.

## Distância de verdade e distância do jogo

A regra brasileira mudou. A Portaria IBAMA 117/1996 e a 24/2002 foram revogadas pela Portaria Conjunta IBAMA/ICMBio nº 4, de 7 de agosto de 2026: 100 m das baleias, 160 m da franca, motor em neutro se ela vier e no máximo 5 nós. A mesma portaria limita o tempo perto do bicho (60 minutos, 30 com filhote). O jogo chega mais perto do que isso para o bicho caber na tela, e não apresenta a distância dele como a correta. Um site cita uma Portaria nº 6/2026 que teria alterado a nº 4; não consegui abrir o texto dela.

## Cenas que são de outro lugar

- O boto que avisa a hora de jogar a rede é de Laguna e Tramandaí. Em Paranaguá essa parceria não existe, então ela fica na costa (7), não na baía.
- Orca de cabeça para baixo com o rabo no ar foi descrita na Nova Zelândia. Em Ilhabela a caça de arraia está registrada, a pose não.
- A roda de defesa dos cachalotes é de grupo com filhote. Na Antártida só há macho adulto sozinho.
- A manta das luzes de Kona é a manta-de-recife, parente menor da gigante.
- Foca-leopardo cantando ouvida dentro de um navio foi no sul do Chile.

## O que entrou no jogo

| Cena | Onde | O que se vê e o que muda |
|---|---|---|
| A roda dos cachalotes (`roda-dos-cachalotes`) | alto-mar, fossa, Pacífico, Austrália | Sopros ao longe, depois os cachalotes se juntam a uns 26 a 30 m do barco, de cabeça para o centro e cauda para fora. As caudas sobem da água, orcas dão voltas em redor com a barbatana alta, a água fica marrom e no fim cada um vai para o seu lado. **Escolha:** Ficar parado deixa a cena ir até o fim (184 s). Ligar o motor ou remar para cima desfaz a roda antes do auge (cerca de 107 s). |
| Cachalotes dormindo de pé (`cachalotes-dormindo-de-pe`) | alto-mar, fossa, Caribe, África, Mediterrâneo, Índico, Pacífico, Norte, Austrália | No fim da tarde, cinco cachalotes parados em pé, a cabeça escura saindo da água como tocos, alguns a poucos metros do barco. Um acorda sozinho, sopra e desce, e o grupo se desfaz. **Escolha:** Quieto, só um acorda, com calma. Motor, remada para cima deles ou encostar acorda todos de uma vez. Com a tecla E também se acorda o grupo. |
| O motor chama o cachalote (`cachalote-ouve-o-motor`) | Japão, Antártida, Norte, fossa, Índico | Durante uma briga funda, um cachalote sopra ao longe e mergulha na direção da linha. A linha pesa, dá um tranco e o peixe some. Depois ele sobe perto do barco, com a cabeça quadrada fora da água. **Escolha:** Trazer o peixe depressa salva o peixe (em Kona com lancha, por volta de 148 s). Demorar, ou ter usado o motor pouco antes, faz o cachalote chegar primeiro. Perder a linha faz ele ir embora calado. |
| A lula abraçada ao peixe (`lula-colossal-no-peixe`) | Antártida, fossa | O peixe fisgado fica pesado demais e sobe com uma lula vermelha enorme agarrada a ele. Ela fica na superfície ao lado do barco, com os braços em volta do peixe, solta e afunda. **Escolha:** Manter a linha firme e o peixe subindo faz a lula largar, e o peixe vem com marcas. Linha frouxa deixa a lula levar o peixe. |
| A lula-gigante e a luz do porto (`lula-gigante-no-porto`) | Japão | De noite, uma lula vermelha e comprida vem até a luz do barco, fraca, com os tentáculos abertos na água, soltando esguichos. Fica ao lado do casco e depois segue para o fundo ou para a vila. **Escolha:** Luz acesa e barco quieto: ela fica perto e desce para o fundo (163 s). Apagar a luz: ela vai para a luz da vila. Andar bem devagar leva a lula junto até a água funda. |
| O branco em volta do barco (`tubarao-branco-ronda-e-encosta`) | África, Austrália | Uma barbatana dá voltas largas, some, volta mais perto. O tubarão põe a cabeça fora da água e olha, depois encosta no casco, que balança e faz barulho. Vai embora com a barbatana à vista e afunda. **Escolha:** Isca ou peixe na água segura o tubarão mais tempo (até 171 s). Quieto e sem isca, ele perde o interesse antes (135 a 146 s). Com o motor vai embora mais cedo (127 s). |
| Os gigantes na luz do barco (`gigantes-na-luz`) | alto-mar, Caribe, Índico, Pacífico, Austrália | De noite, a luz do barco junta peixe miúdo. Em alto-mar e nas Filipinas vem um tubarão-baleia comer de boca aberta na superfície, some e volta no mesmo lugar. Nos outros três lugares vêm duas mantas que dão cambalhotas na luz, com a barriga clara. **Escolha:** Luz acesa e barco quieto: eles ficam até o fim (136 s de luz). Apagar a luz ou ligar o motor: vão embora por volta de 83 s. |
| Orca no leme (`orca-no-leme`) | Mediterrâneo, Norte | Um grupo chega pela popa. Uma delas encosta no leme ou no motor e empurra: o barco dá trancos e gira, a espuma ferve atrás, e as outras rodam e passam por baixo. No fim uma delas põe a cabeça para fora e olha, e o grupo vai embora. Vale do barco 1 ao 4. **Escolha:** Parar e soltar o leme: 3 a 5 batidas, 33 a 43 s de pico, giro de 20 a 144 graus, e elas perdem o interesse. |
| Orca ladra de linha (`orca-ladra-de-linha`) | alto-mar, costa, Mediterrâneo, Japão, Antártida | Com um peixe na linha, as orcas aparecem em volta. O peixe se assusta e corre. Uma delas mergulha, vem por baixo e toma o peixe na superfície, com espuma e redemoinho; a linha dispara e fica leve. As outras se juntam a ela e as aves descem. **Escolha:** Puxar o peixe para perto da superfície com elas ali: ela toma, e o diário diz o motivo certo (orca, ou só a cabeça). Deixar de recolher e segurar com pouca tensão: o peixe mergulha, elas perdem o interesse e vão embora com ele ainda na linha. |
| Baleias-piloto expulsam orcas (`piloto-expulsa-orca`) | Norte, Mediterrâneo | Três orcas comem num canto. Vem do largo uma frente de barbatanas curvas e baixas; as orcas param, juntam-se e saem com as pilotos atrás. Às vezes é uma corrida com corpo fora da água, às vezes uma expulsão calma. Depois parte do grupo volta devagar. **Escolha:** Barco quieto: duas pilotos param ao lado e põem a cabeça para fora, olhando. Motor ligado: nenhuma para, passam longe e somem. |
| Presente da orca (`presente-da-orca`) | Pacífico, Japão, Norte, alto-mar, Caribe, Índico | Uma orca (ou três falsas-orcas, em alto-mar, no Caribe e no Índico) passa devagar ao lado do barco, solta um peixe que boia junto da borda, levanta a cabeça e espera olhando. Se ninguém pega, ela busca e oferece de novo. **Escolha:** E pega o peixe: guardar põe no balde valendo 1 moeda; devolver faz ela buscar o peixe e ir embora com ele. Não fazer nada: ela oferece duas vezes, leva de volta e parte. Ligar o motor: ela se assusta e a cena acaba antes (81 s contra 112 a 163 s). |
| Orcas atrás de arraia em Ilhabela (`arraia-em-ilhabela`) | costa | Bolhas e lodo sobem do fundo e as aves rodam em cima. As orcas chegam, uma fica de cabeça para baixo com a cauda no ar, some, e volta com a arraia pendurada na boca. As outras se juntam para dividir. Uma das arraias foge rente à água para baixo do barco, com outra orca atrás. São até três caças, cada uma mais perto. **Escolha:** Barco quieto: as caças chegam mais perto (de 10 a 17 m do barco) e a arraia usa o casco de abrigo. Motor ou remada forte: param, mudam para uns 50 m e, se insistir, vão embora (125 s contra uns 215 s). |
| Foca pede abrigo no casco (`foca-pede-abrigo`) | Japão, Pacífico | Uma foca (leão-marinho no Pacífico) vem direto para o barco e se cola no casco, respirando curto e olhando para trás. As orcas chegam, rodam, espiam, passam por baixo e, no lugar da foca, arrancam em linha e fazem uma onda que balança o barco. **Escolha:** Ficar parado: as orcas perdem o interesse e a presa vai embora com calma. Andar com o barco: ela perde o abrigo e é alcançada, sem sangue na tela. No Japão a foca às vezes escapa e reaparece mais longe; no Pacífico não escapa. |
| A corrida da sardinha (`corrida-da-sardinha`) | África | Mancha escura de sardinha na água, aves mergulhando, golfinhos saltando em volta e um tubarão cruzando. No fim a baleia-de-Bryde sai da água de boca aberta, de 3 a 4,6 m para fora, por uns 2,5 s, e o mar fica com a espuma dela. Dura 178 s. **Escolha:** Correr com o barco para cima da mancha espanta: a baleia sobe longe. Seguir devagar mantém tudo por perto, com a baleia entre 7 e 16 m da mancha. Isca no meio do cardume: o peixe é roubado da linha em cerca de 6 s. |
| O boto-cinza caça na beira (`boto-cinza-na-beira`) | baía, manguezal | Botos-cinza pequenos chegam em grupo, respiram perto do barco e correm contra a margem ou o mangue, onde a água ferve de peixe. A mãe passa com o filhote. Dura 148 s. **Escolha:** Remar atrás deles espanta o grupo em cerca de 10 s. Barco quieto com a isca na beira: 8 mordidas e a mãe com o filhote passando a 4,9 m. Isca no meio do canal: nenhuma mordida durante o auge. |
| O boto que avisa a hora (`boto-avisa-a-hora`) | costa | Uma nadadeira cruza de um lado para o outro, depois o boto empurra a tainha para o barco, com peixe pulando à frente dele. Ele bate a cauda na água, mergulha com a cauda para cima e o cardume ferve por uns 9 s. O aviso se repete até 5 vezes. **Escolha:** Jogar logo depois do tapa e no lugar certo: 6 mordidas em 6. Jogar antes: 0 em 6. Jogar longe: 0 em 6. Correr atrás dele: vai embora em 6 a 7 s e não volta. |
| O mar de golfinhos (`mar-de-golfinhos`) | alto-mar, costa, África, Mediterrâneo, Pacífico, Japão, Norte, Austrália | O horizonte fica cheio de golfinhos saltando, com borrifo e aves. A multidão chega, passa em volta do barco e alguns nadam na proa. Dura 140 s. **Escolha:** Andar junto com eles segura os da proa por 70 s, contra 22 s parado. Isca do lado de onde eles vieram: 3 ofertas de atum. Do outro lado: nenhuma. |
| A baleia-da-groenlândia quebra o gelo (`groenlandia-quebra-gelo`) | Ártico | O gelo estufa e racha a 15 ou 17 m do barco, a cabeça escura da baleia aparece no furo com o sopro em V, ela respira algumas vezes e desce. As placas continuam boiando depois. **Escolha:** Ligar o motor perto: ela desiste em cerca de 8 s. Ficar quieto: respira várias vezes. Isca no furo: 3 ofertas de peixe. Isca em cima do gelo: enrosca. |
| As morsas na placa (`morsa-na-placa`) | Ártico | Morsas deitadas numa placa de gelo que passa boiando. Uma curiosa vem pela água, para a uns 5 m com as presas à vista, olha o barco e vai embora. **Escolha:** Chegar rápido: todas caem na água em menos de 6 s e três cercam o barco. Chegar devagar: ficam dormindo e só a curiosa vem. |
| O leão-marinho ladrão (`leao-marinho-ladrao`) | costa, Pacífico | Um leão-marinho ronda o barco. Com peixe na linha, ele o agarra, puxa a vara, come o peixe na superfície e depois, em barco baixo, sobe na borda e inclina o barco. Na costa do Brasil é o do Sul, no inverno; no Pacífico é o da Califórnia. **Escolha:** Brigar normalmente: ele leva o peixe. Dar linha frouxa: ele quase sempre larga (7 de 8 vezes). Forçar a linha: ela arrebentou 5 de 5 vezes. Com ele na borda, E joga água e ele desce. |
| Rede de bolhas (`rede-de-bolhas`) | Japão, Norte, Antártida | Gaivotas juntas e uma jubarte que mostra as costas e a cauda. Um anel de espuma se fecha em volta de um peixe que ferve cada vez mais apertado. Vem um silêncio curto e duas ou três jubartes sobem juntas de boca aberta, com a garganta estufada, a uns 14 a 25 m do barco. **Escolha:** Quieto: seis baleias no total e segunda rede (passam a 8 m na lancha média). Motor ou remo em cima: a rede se desfaz, só três baleias aparecem e o grupo respira longe (85 m no fim, com motor). |
| O cardume embaixo do barco (`cardume-em-volta-do-barco`) | Norte, África, Pacífico | O vulto do cardume vem de longe e se aperta contra o casco, com peixe miúdo saltando em toda a volta. O mar cala, bolhas sobem ao lado e uma jubarte sobe de boca aberta a 1 a 3 m da borda, com água leitosa e espuma. Depois sobram espuma e peixe tonto, e ela respira a uns 15 m. **Escolha:** Ficar parado: ela sobe colada no barco (1,6 a 2 m do casco). Sair a motor quando o cardume chega: ela sobe onde o barco estava, a 73 m, e nunca passa a menos de 18 m. |
| A jubarte que rouba as orcas (`carrossel-com-jubarte-ladra`) | Norte, Ártico | Orcas cercam uma bola de arenque, com barbatanas, sopros e batidas de cauda. A luz de inverno cai. A água estufa embaixo da bola, o cardume pula, as orcas abrem e uma jubarte sobe de boca aberta no meio. No escuro ela passa respirando ao lado do barco. **Escolha:** Quieto: orcas a 6 a 12 m e a jubarte rouba a bola. Com motor: a bola se afasta e no fim tudo fica a mais de 80 m. |
| Corrida das jubartes (`corrida-de-machos`) | costa, recife, Caribe, Índico, Pacífico, Austrália | Sopros no horizonte. Quatro ou cinco jubartes vêm em fila atrás da fêmea, com espuma, sopros altos e um macho que ergue a cabeça e cai em cima do outro, a 7 a 14 m do casco. As esteiras balançam o barco. O último macho desiste e fica respirando devagar por perto, de dia. **Escolha:** Parado: passam ao lado e o último descansa a 14 a 23 m. Com motor: o grupo abre caminho e, no fim, ninguém fica a menos de 65 m. Linha no caminho: eles levam o peixe da briga. |
| Baleia-azul comendo de lado (`azul-de-lado`) | Índico, Pacífico, Antártida, Austrália | Sopro muito alto, cauda e sumiço. Uma mancha avermelhada de krill chega com a corrente e clareia até o turquesa. A baleia-azul rompe deitada, com a garganta cheia virada para o barco, a 12 a 17 m, e quase para. Depois passa inteira a uns 11 m, soprando. **Escolha:** Quieto: rompe a 12 a 17 m e passa a 11 m do casco, em qualquer barco. Com motor: rompe a 86 m e não chega a menos de 42 m. Linha na mancha: ela leva o peixe da briga. |
| O canto que entra pelo casco (`canto-pelo-casco`) | costa, recife, Caribe, Pacífico, Austrália | Quase tudo é som: noite calma, e um canto grave que entra pelo casco e cresce com o barco quieto. Só na luz da manhã aparece quem cantava: o dorso, o sopro e a cauda, a 11 a 15 m. **Escolha:** Quieto: o canto continua e ela respira a 11 a 15 m. Com motor: ela cala e aparece a 20 a 35 m. |
| Baleia-franca e filhote (`franca-na-arrebentacao`) | costa, África, Austrália | Mãe parada na superfície do lado da praia, com o filhote rolando por cima dela. Com vento, ela afunda a cabeça e a cauda fica no ar como vela; sem vento, acena com a nadadeira. O filhote vem até a borda do barco, encosta e espia com a cabeça fora da água. Depois a mãe passa por perto. **Escolha:** Quieto: o filhote vem à borda (3 a 6 m) e a mãe passa a 5 a 10 m. Com motor ou remo: a visita não acontece e os dois ficam a 20 a 30 m ou mais. Linha no caminho da mãe: ela leva o peixe da briga. |
| A roda da noite (`roda-da-noite`) | recife, Caribe, Índico, Pacífico | De noite, vinte golfinhos-rotadores fecham uma roda em volta do barco para apertar o peixe miúdo que subiu. O rastro de cada um acende na água, tudo cala, e a roda inteira respira de uma vez. **Escolha:** barco e linha quietos deixam a roda se fechar, e na borda dela o peixe morde bem; motor, remada ou linha no meio desmancham tudo. |
| Os pequenos que vieram para a luz (`filhotes-na-luz`) | recife, costa, Austrália | Em noite de pouca Lua, filhotes de tartaruga recém-nascidos se enganam com a luz do barco e vêm da praia, um a um, com peixes maiores rodando por baixo. **Escolha:** apagar a luz os devolve ao caminho do mar. |
| As orcas viram o gigante (`orcas-viram-o-gigante`) | Pacífico | Orcas em roda num ponto só batem por baixo em um tubarão-baleia jovem, que já não consegue mergulhar, até virá-lo de barriga para cima. Sem sangue: vê-se a barriga clara, a água mais escura e as aves chegando. **Escolha:** chegar perto com o motor faz as orcas levarem a caça para o fundo. |
| A mordida que não era peixe (`tartaruga-no-anzol`) | baía, recife, alto-mar, costa, Mediterrâneo, Norte, Austrália | Uma cabeça sobe, respira alto e olha para a isca. A tartaruga ronda riscando a superfície e pode morder: vira um peso vivo na linha, sem corrida nem cabeçada, que alivia quando ela sobe para respirar. Noutra saída, a mesma tartaruga, com cracas claras no casco, pode subir ao lado do barco. **Escolha:** recolher a isca a tempo evita tudo; com calma ela chega ao passaguá e o anzol sai; cortar a linha de longe a deixa ir com a linha comprida; puxar como peixe arrebenta e não rende nada. |
| O viajante que ficou para trás (`pinguim-cansado`) | costa, baía | De manhã, no inverno, um zurro rouco vem da água: pinguins-de-magalhães rodam em volta de um cardume. O bando vai embora e um fica perto do barco. Se está bem, boia em pé, mergulha e vai atrás dos outros. Se está fraco, boia de lado, nunca mergulha e a corrente o leva. **Escolha:** avisar a equipe do fraco traz um barco de resgate, e semanas depois vem notícia dele; deixar em paz o que está bem também vale; motor ou remada em cima o faz gastar a força que não tem. |

## As fichas

### Orcas

**A orca que segura o leme** (`orca-no-leme`) · no jogo: Orca no leme

Um grupo pequeno de orcas chega por trás, calado, e escolhe o leme. Empurra com a cabeça, encosta o corpo como alavanca e o leme vira sozinho. O barco gira sem ninguém mandar, às vezes quase uma volta inteira. Os especialistas chamam isso de brincadeira ou costume do grupo, não de ataque. Quanto mais o leme resiste, mais elas insistem.

- Sinal antes: Um sopro forte e curto logo atrás da popa, sem barbatana à vista. Depois a roda ou a cana do leme treme uma vez sozinha. Quem já passou por isso reconhece esse primeiro tremor.
- Onde e quando: Estreito de Gibraltar, Golfo de Cádiz, Portugal e Galícia. No jogo: 10 (Mediterrâneo com Gibraltar) é o lugar certo; 14 (Atlântico Norte) só se for perto da Península Ibérica. Não usar no Brasil: não há registro lido desse costume aqui. Abril a agosto no Golfo de Cádiz e em Gibraltar; depois sobem para Portugal e Galícia até o outono.
- Escolha: Duas saídas verdadeiras, e as próprias autoridades discordam. Uma: desligar o motor, soltar o leme e esperar o tédio delas. Outra: seguir devagar para água rasa. A reação errada é brigar com o leme ou ficar na borda: segurar firme faz as batidas ficarem mais fortes.
- Números: encontros registrados desde 2020: mais de 700, com pelo menos 8 barcos perdidos ([fonte](https://www.livescience.com/animals/orcas/killer-whales-sink-another-boat-off-the-coast-of-spain-why-are-they-still-doing-this-after-6-years)); quantas orcas fazem isso: cerca de 15, num grupo de menos de 50 ([fonte](https://www.livescience.com/animals/orcas/killer-whales-sink-another-boat-off-the-coast-of-spain-why-are-they-still-doing-this-after-6-years)); casos por ano, contagem do GTOA: 52 em 2020 (julho a novembro), 197 em 2021, 207 em 2022 ([fonte](https://www.orcaiberica.org/en/antecedentes)).

**O belisco que não é de peixe** (`falsa-orca-belisca-isca`)

Com a isca funda, à noite ou no azul sem fundo, falsas-orcas seguem a linha e tiram a isca do anzol com cuidado, sem se fisgar. Fazem isso anzol por anzol. Quem está em cima só recebe um tremor rápido e regular na linha, diferente de toda mordida de peixe, e recolhe o anzol limpo.

- Sinal antes: Assobios finos e altos que chegam pelo casco ou pelo hidrofone bem antes de qualquer coisa. Depois os peixes param de beliscar.
- Onde e quando: Medido em alto-mar, a uns 350 km do Havaí. No jogo: 5 (alto-mar do Brasil), 6 (fossa), 8 (Caribe), 11 (Índico), 12 (Pacífico), 13 (Japão), 17 (Austrália). São os lugares onde o jogo já põe a espécie. O ano todo. No Havaí o roubo é mais comum no inverno. Vale de dia e de noite; à noite fica melhor, porque só se sente.
- Escolha: Reconhecer o tremor e parar de dar isca de graça: recolher e esperar em silêncio, trocar para isca artificial, mudar bem de lugar ou insistir e perder isca atrás de isca. Mudar pouco não resolve, porque elas acompanham.
- Números: tremor da linha quando a isca é tirada: 15 a 18 Hz; na medida mais clara, de 3,4 a 3,8 s cada ([fonte](https://escholarship.org/content/qt4vx732nx/qt4vx732nx.pdf)); distância em que os assobios mais fortes podem ser ouvidos na água: 10 km com mar mexido, 25 km com mar calmo ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:27908079&resultType=core&format=json)); o quanto elas acompanham um barco: 75 km em 4 h, 335 km em 24 h ([fonte](https://scholars.duke.edu/publication/1496373)).

**As orcas que esperam o seu peixe subir** (`orca-ladra-de-linha`) · no jogo: Orca ladra de linha

As orcas aprenderam que barco parado quer dizer peixe subindo de graça. Vêm de longe, ficam rodando com calma e só agem quando o peixe fisgado chega perto da superfície. Mordem a barriga e deixam a cabeça, ou levam tudo. A mãe faz e o filhote olha.

- Sinal antes: Uma barbatana alta e reta vindo direto para o barco, sem desviar, de muito longe. Perto, elas reduzem e passam a rodar em círculo largo. Na linha, o peixe que lutava dispara de repente para cima, com medo.
- Onde e quando: Real em Gibraltar (atum na linha de mão), no Sul e Sudeste do Brasil (espadarte e atum), no Mar de Bering e nas ilhas de perto da Antártida (merluza-negra). No jogo: 10, 5, 6, 7 longe da costa, 13, 16 e 9. Gibraltar: junho a agosto, com pico em julho. Sul e Sudeste do Brasil: junho a fevereiro, mais de junho a outubro. De dia é mais fácil de ver.
- Escolha: Com peixe na linha: afrouxar e deixar o peixe descer de volta para 'esperar as orcas passarem' (é o que barcos de verdade fazem), puxar tudo no limite para ganhar a corrida, ou soltar o peixe. Sem peixe: parar de pescar ou ir embora.
- Números: de quão longe elas mudam de rumo para um barco de pesca: mais de 100 km ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:41764989&resultType=core&format=json)); quantas vezes elas vão mesmo até o barco quando estão a menos de 60 km: 55% ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:41764989&resultType=core&format=json)); atuns mordidos em Gibraltar no pior mês: 11,7% em julho ([fonte](https://www.accobams.org/wp-content/uploads/2019/04/05-Espagne-IEO-Pilot-Action-Killer-Whales-Final-Report.pdf)).
- Correção da conferência: Resumo de artigo de 2026 aberto. Vale para o subantártico (sul do Atlântico Sul e do Índico, pesca de merluza-negra): lugar 16 e a parte sul do 6. A fonte não fala de Gibraltar, Brasil nem Bering. Mesmo limite de lugar do número anterior: só subantártico.

**Quem pede abrigo no seu barco** (`foca-pede-abrigo`) · no jogo: Foca pede abrigo no casco

Orcas caçam e a presa usa o seu barco como esconderijo. Primeiro ela cola no casco e fica imóvel, calada. Se apertar, tenta subir pela popa. As orcas percebem, alinham-se e mergulham juntas para fazer onda e derrubá-la. Depois de alguns minutos desistem ou não.

- Sinal antes: Um tranco por baixo do casco, sem peixe na linha. Uma cabeça com olhos arregalados e respiração pesada aparece junto da borda e olha para trás. Só então surgem as barbatanas, uns 20 metros atrás.
- Onde e quando: Real no Pacífico Norte (Washington e Colúmbia Britânica) e na Califórnia. No jogo: 13 com foca-comum, 12 com leão-marinho-da-califórnia, 14 e 15 com foca-comum. No 7, com o leão-marinho-do-sul, é possível, mas não abri caso brasileiro. O ano todo. Os dois casos mais bem contados são de setembro e novembro, de dia, com mar calmo.
- Escolha: Ficar parado e deixar a foca onde está; ligar o motor e sair, tirando o abrigo dela; ou, com ela já a bordo, esperar as orcas irem e levá-la devagar para o raso, como fez a fotógrafa. No bote pequeno, com um leão-marinho, a escolha é também não virar: ir para o lado oposto e equilibrar.
- Números: tempo até as orcas desistirem do barco: cerca de 15 min ([fonte](https://www.cbsnews.com/news/seal-escapes-orca-hunt-jumps-onto-photographers-boat-video/)); tamanho do grupo: pelo menos 8 orcas, barco de 20 pés (6 m) ([fonte](https://www.cbsnews.com/news/seal-escapes-orca-hunt-jumps-onto-photographers-boat-video/)); distância das orcas ao mergulhar no caso do leão-marinho: cerca de 20 m de um barco de 4 m ([fonte](https://www.cbc.ca/radio/asithappens/sea-lion-jumps-on-boat-bc-1.6577816)).

**A mancha de óleo e o mar sem tubarão** (`tubarao-branco-some`)

Uma ou duas orcas passam por um lugar de tubarão-branco. Uma caça rápida, quase sem barulho. O que sobra em cima é uma mancha lisa de óleo e gaivotas catando migalhas. Em poucas horas todos os outros tubarões-brancos vão embora e ficam semanas ou meses sem voltar.

- Sinal antes: Um trecho de água lisa e brilhante no meio das ondas, com cheiro forte de óleo, e gaivotas pousando nele uma a uma. A barbatana preta aparece longe, já de saída.
- Onde e quando: Real na África do Sul (Gansbaai, Mossel Bay), nas ilhas Farallon (Califórnia) e na Nova Zelândia com outros tubarões. No jogo: 9 é o melhor; 17 e 13 também; 12 pela Califórnia. Farallon: setembro a novembro, quando os brancos estão lá. Mossel Bay: o caso descrito foi em junho, à tarde.
- Escolha: Chegar perto da mancha para entender o que houve e fotografar, ou aproveitar a calma e pescar ali, sabendo que o ladrão de peixe foi embora. Se havia um tubarão na linha: insistir numa briga em que ele só quer fugir para longe, ou cortar.
- Números: tempo para todos os tubarões marcados saírem: 7 h 50 min (17 tubarões) ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC6467992)); tempo que as orcas ficaram: pouco mais de 2,5 h ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC6467992)); caça a um branco jovem por uma orca só: menos de 2 min ([fonte](https://www.smithsonianmag.com/smart-news/single-orca-spotted-killing-a-great-white-shark-for-the-first-time-ever-180983887/)).

**As baleias-piloto põem as orcas para correr** (`piloto-expulsa-orca`) · no jogo: Baleias-piloto expulsam orcas

As orcas estão comendo ou rodando o barco. De longe vem um grupo grande de baleias-piloto, menores e pretas, em linha reta para cima delas. As orcas param tudo e se afastam. Em quase um terço das vezes vira corrida, os dois grupos saltando baixo e rápido.

- Sinal antes: As orcas param de comer, juntam-se e ficam viradas para o mesmo lado. Pelo casco e pelo hidrofone chegam muitos assobios ao mesmo tempo. No horizonte aparece uma fileira de sopros baixos e cheios.
- Onde e quando: Estudado na Islândia; visto também em Gibraltar e no norte da Noruega. No jogo: 14 é o certo, 10 também. No 9 e no 16 as duas espécies existem, mas não achei registro da perseguição. Islândia: verão, porque as pilotos só chegam à costa nessa época. De dia nos registros; à noite pode ser só pelo som.
- Escolha: Recolher a linha e ficar parado no meio da passagem, vendo de perto, ou sair do caminho antes que a fileira chegue. Quem está com peixe na linha e as orcas rodando ganha uma chance: segurar o peixe fundo mais um pouco, até o socorro chegar.
- Números: duração do encontro: 62 min em média (6 a 286) ([fonte](https://link.springer.com/article/10.1007/s10211-022-00394-1)); vezes em que vira corrida: 28% ([fonte](https://link.springer.com/article/10.1007/s10211-022-00394-1)); velocidade das orcas em fuga: 8 a 13,5 nós (15 a 25 km/h) ([fonte](https://link.springer.com/article/10.1007/s10211-022-00394-1)).

**Orcas de cabeça para baixo no raso** (`arraia-em-ilhabela`) · no jogo: Orcas atrás de arraia em Ilhabela

Orcas que passam pelo Sudeste do Brasil caçam arraias no fundo. A orca desce de cabeça, fica 'plantando bananeira' com o rabo batendo no ar, solta bolhas e sobe com a arraia. O grupo divide a comida. Fragatas e atobás acompanham por cima para pegar sobras.

- Sinal antes: Fragatas e atobás-pardos rodando baixo num ponto sem cardume à vista. Depois uma nuvem de lodo sobe do fundo e bolhas grandes estouram na superfície.
- Onde e quando: Ilhabela (SP), Arraial do Cabo (RJ) e arredores de Florianópolis; muito comum na Nova Zelândia. No jogo: 7 é o lugar principal; 17 serve pela vizinhança com a Nova Zelândia. Na baía (0), não achei registro. No Brasil o ano todo, mais na primavera e no verão. Os três casos de caça a arraia foram em julho, novembro e dezembro. De dia.
- Escolha: Seguir as aves e chegar devagar até uma distância boa, ficar pescando de fundo onde está, ou recolher e só olhar. Se uma arraia estiver na sua linha, ela é justamente o que elas querem: soltar cedo pode salvá-la.
- Números: tamanho do grupo no Brasil: 1 a 11 orcas, média 5,61, em 57 avistamentos ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1206796/full)); avistamentos por estação no Brasil: primavera 39%, verão 33%, inverno 26%, outono 2% ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1206796/full)); arraia e profundidade num caso da Nova Zelândia: arraia de cerca de 3 m de asa, em 3 m de água ([fonte](https://www.orcaresearch.org/wp-content/uploads/2024/12/Visser-2005-thresher-hammerhead-orca.pdf)).
- Correção da conferência: Os números das estações estão certos. O que cai é Florianópolis: perto dali (Arvoredo) elas cercavam cardume de peixe, não arraia. Fique com Ilhabela e Arraial do Cabo. A orca de cabeça para baixo com o rabo no ar está descrita na Nova Zelândia. A fonte brasileira não descreve essa pose, então no lugar 7 ela é suposição. Pista boa para o jogo: uma grande nuvem de bolhas antes de tirar a arraia.

**O presente que ela deixa do lado do barco** (`presente-da-orca`) · no jogo: Presente da orca

Uma orca chega sozinha, abre a boca e solta um peixe, uma ave ou até uma alga bem do lado do barco. Afasta-se um pouco e espera para ver o que a pessoa faz. Se ninguém pega, ela recolhe e às vezes oferece de novo. Falsas-orcas fazem parecido com atum e dourado: jogam o peixe para o alto e passam de uma para a outra antes de comer.

- Sinal antes: Ela vem devagar e reta, sozinha, e passa uma vez de lado, com o olho virado para cima. Nas falsas-orcas: um dourado voa no ar longe dali e o grupo espalhado se junta de repente.
- Onde e quando: Casos na Colúmbia Britânica e Alasca, Califórnia, Nova Zelândia, Argentina e Noruega; falsas-orcas no Havaí. No jogo: orca no 12, 13, 14 e 17; falsa-orca no 12, 8 e 5. Qualquer mês, de dia, com água calma e barco parado.
- Escolha: Não fazer nada e só olhar, tentar pegar o peixe com o passaguá, ou empurrar de volta. Qualquer escolha é aceita e ela reage: espera, busca, às vezes volta com o mesmo peixe. Não há resposta certa na tela.
- Números: casos estudados: 34, de 2004 a 2024, sendo 21 com gente em barco ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:40587288&resultType=core&format=json)); o que elas ofereceram: 18 espécies: 6 peixes, 5 mamíferos, 3 invertebrados, 2 aves, 1 réptil e 1 alga ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:40587288&resultType=core&format=json)); vezes em que ofereceram de novo: 7 dos 34 ([fonte](https://www.eurekalert.org/news-releases/1089425)).

**O carrossel no escuro e a jubarte que rouba** (`carrossel-com-jubarte-ladra`) · no jogo: A jubarte que rouba as orcas

No inverno do norte as orcas apertam o arenque numa bola perto da superfície, giram em volta mostrando a barriga branca e batem com o rabo debaixo d'água para atordoar os peixes. Comem um por um. De repente uma jubarte sobe do fundo por dentro da bola, engole centenas de uma vez e acaba com a festa. As orcas desistem e vão recomeçar longe.

- Sinal antes: Batidas surdas vindas de baixo, como porta batendo em outra casa, sentidas no casco. A água fica com escamas brilhando. Para a jubarte: a água embaixo estufa e o cardume inteiro pula um instante antes.
- Onde e quando: Fiordes do norte da Noruega (Tromsø, Skjervøy). No jogo: 14 e 15. Novembro a fevereiro. Lá quase não há dia: funciona melhor no escuro ou na penumbra.
- Escolha: Baixar a isca na beira da bola, onde caem peixes tontos, ou recolher porque algo grande está subindo. Quem lê o estufado da água tem uns segundos para tirar a linha e se segurar.
- Números: força do baque do rabo debaixo d'água: 186 dB (re 1 µPa a 1 m, medida na água) ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:15939784&resultType=core&format=json)); aceleração do rabo no golpe: 48 m/s², e o baque só soa quando acerta ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:10607538&resultType=core&format=json)); golpes que vêm depois de uma investida no cardume: 61% ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:10607538&resultType=core&format=json)).

**A mãe cinzenta que passa sem respirar alto** (`cinzenta-em-silencio`)

Uma baleia-cinzenta e o filhote precisam cruzar água funda onde as orcas patrulham. Eles param de soprar: soltam o ar debaixo d'água e deixam só o nariz de fora. Passam coladas no seu barco. Se as orcas acham, começa um cerco comprido, e às vezes jubartes de longe vêm bufando e batendo o rabo para atrapalhar as orcas.

- Sinal antes: Bolhas grandes subindo em fila, sem sopro nenhum. Um naco de pele cinza com cracas passa rente à água. Longe, barbatanas em linha, bem juntas, mergulhando todas de uma vez por minutos.
- Onde e quando: Baía de Monterey, Califórnia, em cima do cânion submarino. No jogo: 12 pela Califórnia (hoje a cinzenta só está no 13); 13 também é plausível, mas a caça que li é da Califórnia. Abril e maio, quando as mães sobem com os filhotes. De manhã e de dia.
- Escolha: Desligar motor, sonar e ficar quieto enquanto elas passam, ou seguir pescando com barulho. A escolha tem peso: som alto perto delas pode entregar onde estão (isso é ideia de jogo). O silêncio é a ajuda que cabe ao barco, sem entrar na luta.
- Números: duração da caça a filhote de cinzenta: 1,6 a 5,3 h ([fonte](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0299291)); orcas no grupo que caça: 4 a 28, média 13,1 ([fonte](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0299291)); o truque de respirar escondido: só o nariz na superfície ([fonte](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0299291)).

**Os cachalotes se juntam contra as orcas** (`roda-dos-cachalotes`) · no jogo: A roda dos cachalotes

No azul fundo, um grupo de cachalotes com filhote percebe as orcas. O filhote corre para o meio. Eles param de mergulhar, colam-se uns nos outros na superfície e viram de lado, com os rabos para fora. Nos casos mais graves formam uma roda, cabeças no centro. As orcas testam por trás e pelos lados, em ondas, e às vezes simplesmente desistem.

- Sinal antes: Os estalos compassados dos cachalotes, que vinham pelo casco ou pelo hidrofone, param todos ao mesmo tempo. Esse silêncio é o aviso. Depois uma cabeça quadrada pequena sobe fora d'água e corre para o grupo.
- Onde e quando: Real no Sul do Brasil, a 267 km da costa do Rio Grande do Sul, e na Califórnia. No jogo: 5 e 6 são os melhores, 7 só muito longe da costa; 9 e 12 plausíveis. No Brasil o caso foi em 16 de dezembro, às 19h55, já no fim da luz. Cachalotes ali aparecem mais na primavera e no verão.
- Escolha: Ficar à deriva em silêncio e assistir até a luz acabar, sair devagar, ou continuar com a linha funda. Se o barco estiver entre o filhote e o grupo, abrir passagem é a decisão que importa.
- Números: caso do Brasil: quem estava lá: 4 orcas contra 12 cachalotes, com pelo menos 1 filhote ([fonte](https://www.lajamjournal.org/index.php/lajam/article/download/1479/487)); caso do Brasil: lugar: 1.100 m de fundo, a 267 km da costa ([fonte](https://www.lajamjournal.org/index.php/lajam/article/download/1479/487)); caso do Brasil: tempo até as orcas irem embora: 14 min, sem ferimento visto ([fonte](https://www.lajamjournal.org/index.php/lajam/article/download/1479/487)).

**O sono das baleias-piloto** (`pilotos-boiando`)

Um grupo inteiro boia parado, lado a lado, como toras. Quase não há som. De vez em quando uma respira, e outra. Se um barco lento chega, uma ou duas podem vir olhar. Com motor alto elas acordam e o grupo se desfaz. As orcas do norte descansam de outro jeito: em fila apertada, subindo e respirando todas ao mesmo tempo.

- Sinal antes: Ao longe parecem troncos ou um banco de algas que a onda não quebra. O som delas no hidrofone some: assobios de antes, depois nada.
- Onde e quando: Mar do Norte, Noruega, Islândia, Mediterrâneo e Gibraltar, sul da África, oceano do sul. No jogo: 14, 10, 9 e 16. Orcas em fila: 13. De dia, mais no fim da tarde. Ao escurecer elas acordam e mergulham para comer.
- Escolha: Desligar tudo e derivar junto, dar a volta por longe, ou passar com motor e acordar o grupo. O jogo não avisa: a pessoa vê o que o barulho dela faz.
- Números: tempo perto da superfície, descansando ou passando: 69% (19 baleias marcadas) ([fonte](https://digitalcommons.calvin.edu/calvin_facultypubs/228)); efeito de motor alto passando a 60 m, em mães da piloto-tropical: 29% menos descanso ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC8585943)); mergulhos fundos à noite, piloto-tropical: quase 4 vezes mais que de dia, entre 300 e 500 m ([fonte](https://cascadiaresearch.org/wp-content/uploads/2022/01/Bairdetalabstract.pdf)).

### Fundo e tubarões

**Mantas saltam e os botos vêm comer** (`mantas-e-botos-na-baia`)

No verão, mantas entram na Baía de Paranaguá e saltam perto da foz do Rio das Peças. A pancada espalha os cardumes, e os botos-cinza chegam para comer o peixe assustado. É o único estuário do mundo onde se viu manta saltar todo ano. No jogo a manta ainda não aparece na baía (o evento atual vale só nos lugares 4, 7, 8, 11, 12 e 17).

- Sinal antes: Água turva e quente, maré vazando, vento fraco de leste ou nordeste. Peixe miúdo pula todo para o mesmo lado. Uma ponta de asa preta corta a água e some.
- Onde e quando: Ilha das Peças, foz do Rio das Peças, água de 4 a 14 m. Jogo: 0 (partida 'pecas'). O 1 (manguezal) só na beira, sem fonte própria. Janeiro a abril é o forte, até maio ou junho em alguns anos. De dia, entre 8 h e 18 h (o estudo só olhou de dia). Mais saltos na vazante.
- Escolha: Jogar a isca na borda do cardume espalhado e disputar com os botos, ou recolher para a manta não enrolar na linha e só olhar. Remar para cima espanta tudo.
- Números: saltos contados entre 2011 e 2015: 387 saltos em 65 de 129 dias (0,38 por hora de observação) ([fonte](https://www.int-res.com/articles/meps2021/674/m674p203.pdf)); distância de quem olha: 69% dos saltos entre 100 e 500 m ([fonte](https://www.int-res.com/articles/meps2021/674/m674p203.pdf)); vento com mais saltos: perto de 4 m/s; água perto de 28,5 °C; mais saltos na vazante ([fonte](https://www.int-res.com/articles/meps2021/674/m674p203.pdf)).

**O motor chama o cachalote** (`cachalote-ouve-o-motor`) · no jogo: O motor chama o cachalote

Cachalotes aprenderam que motor engatando e desengatando quer dizer peixe subindo. Eles vêm de longe, ficam perto do barco e tiram o peixe da linha funda. Sobra só o beiço, metade do peixe ou o anzol limpo.

- Sinal antes: A pessoa dá um toque no motor para acertar o barco sobre a linha. Minutos depois, estalos no casco. Um sopro torto para a frente e à esquerda aparece longe, depois mais perto. Então os estalos aceleram e viram um rangido.
- Onde e quando: Golfo do Alasca, Crozet e Kerguelen, em água funda. Jogo: 13 e 16 (os melhores), 14, 11 e 6 plausíveis. Barcos 1 a 4, com motor. No Alasca, do fim da primavera ao verão. No sul, menos no inverno. Dia e noite.
- Escolha: Largar o motor e ancorar em silêncio, puxar rápido, parar de pescar fundo por um tempo, ou ir embora para longe. Quem fica dando toque no motor chama mais.
- Números: tempo e distância da chegada depois do barulho da hélice: em até 4 min, a até 50 m do barco ([fonte](https://escholarship.org/content/qt28z8x7tb/qt28z8x7tb.pdf)); alcance do som da hélice engatando: 5 km com certeza, até 10 km em dia calmo ([fonte](https://escholarship.org/content/qt28z8x7tb/qt28z8x7tb.pdf)); toque de motor que chama: 5 a 10 s ([fonte](https://escholarship.org/content/qt28z8x7tb/qt28z8x7tb.pdf)).

**Lula-colossal agarrada ao peixe** (`lula-colossal-no-peixe`) · no jogo: A lula abraçada ao peixe

Na Antártida, em 2007, uma lula-colossal subiu abraçada à merluza-negra que já estava no anzol e não largou. Antes disso a pessoa pode ver as marcas: peixe que sobe com rodelas de ventosa na cabeça e mordida de bico no corpo.

- Sinal antes: Um ou dois peixes chegam com rodelas marcadas na pele. Depois um peixe fisgado, em vez de cansar, fica muito mais pesado de repente, sem cabeçada e sem corrida.
- Onde e quando: Mar de Ross, linha funda de merluza-negra. Jogo: 16. Também o 6, na parte mais ao sul, com menos chance. Verão antártico: o caso de 2007 foi em fevereiro. Qualquer hora.
- Escolha: Manter a tensão e trazer a lula até ver e fotografar, com risco de perder linha e peixe, ou aliviar e deixar que ela leve o peixe. Na borda: cortar a linha perto ou esperar que solte.
- Números: peso estimado: 450 kg (990 libras) ([fonte](https://www.tepapa.govt.nz/discover-collections/read-watch-play/science/colossal-squid/colossal-squid-te-papa/how-big-colossal)); tempo para pôr a bordo: quase 2 h ([fonte](https://newsweek.com/id/36384)); peixes com marca de lula: 71 em mais de 8.000 (cerca de 1%) ([fonte](https://www.iflscience.com/battle-deep-sea-monsters-colossal-squid-vs-toothfish-28823)).

**Cachalotes dormindo de pé** (`cachalotes-dormindo-de-pe`) · no jogo: Cachalotes dormindo de pé

Um grupo de cachalotes dorme parado, na vertical, com a cabeça na superfície ou pouco abaixo dela. Um barco quieto pode derivar para o meio deles. Se encosta em um, todos acordam e vão embora.

- Sinal antes: Um tronco escuro e enrugado que não boia direito: sobe e desce junto com o mar e não tem espuma. O sonar mostra riscos em pé, imóveis. Nenhum estalo no casco: silêncio total.
- Onde e quando: Norte do Chile (caso filmado), Dominica no Caribe, Índico. Jogo: 12, 8, 11, 10, 9, 14, 17, 5 e 6, em água funda. O ano todo. Mais entre 18 h e meia-noite: ótimo para o fim de tarde.
- Escolha: Soltar a âncora para não derivar em cima deles, desviar com um remo ou toque curto de motor, ou deixar o barco ir. Recolher as linhas sem barulho.
- Números: tempo dormindo: 7,1% do tempo, mais entre 18 h e meia-noite ([fonte](https://news.st-andrews.ac.uk/archive/drifting-off-to-sleep/)); duração de cada soneca: 10 a 15 min ([fonte](https://www.livescience.com/59910-sleeping-sperm-whales.html)); fundura de seis cachalotes na Dominica: cerca de 20 m ([fonte](https://www.livescience.com/59910-sleeping-sperm-whales.html)).

**Batidas no casco (peixe carpinteiro)** (`batidas-no-casco`)

Um cachalote caça embaixo do barco. Os estalos dele são o som animal mais forte que se conhece e chegam ao casco como um martelo compassado. Quando a batida acelera e vira rangido, ele achou comida. Quando para de vez, ele está subindo.

- Sinal antes: Mar calmo, água funda, um 'toc' seco e regular que não acompanha o balanço. O fone na água ou o ouvido no convés deixam mais claro.
- Onde e quando: Qualquer mar com mais de cerca de 500 m. Jogo: 5, 6, 10, 12, 13, 14, 16, 17, 8, 9 e 11. O ano todo. Melhor à noite, com pouco vento e motor desligado.
- Escolha: Baixar o fone e ficar, tirar a isca da frente do sopro, ou subir a lula de isca para ela não ser confundida. Contar o tempo do silêncio e adivinhar de que lado ele sai.
- Números: ritmo da batida: 0,7 a 4 estalos por segundo ([fonte](https://marinebioacoustics.com/files/2002/Madsen_et_al_2002b.pdf)); rangido: 10 a 30 s, até cerca de 50 estalos por segundo ([fonte](https://marinebioacoustics.com/files/2002/Madsen_et_al_2002b.pdf)); força do estalo na fonte: 220 a 236 dB (re 1 µPa, na água) ([fonte](https://marinebioacoustics.com/files/2002/Madsen_et_al_2002b.pdf)).

**Tubarão-branco ronda, espia e encosta** (`tubarao-branco-ronda-e-encosta`) · no jogo: O branco em volta do barco

Um tubarão-branco grande chega ao barco pequeno, dá voltas, passa por baixo e empurra o casco com a cabeça ou a nadadeira. Às vezes põe a cabeça para fora da água, devagar, como quem espia. Não é ataque: ele investiga.

- Sinal antes: As aves saem da água. O peixe para de morder de uma vez. Uma sombra larga cruza embaixo e o sonar mostra um arco grosso que vai e volta. A linha ganha um peso que não puxa.
- Onde e quando: Costa de Nova Gales do Sul (Austrália) e África do Sul. Jogo: 17 e 9. Só nos barcos pequenos (0 e 1) o empurrão se sente de verdade. Os casos lidos são de dezembro e janeiro (verão australiano), de manhã e de dia. Na África do Sul, mais no inverno.
- Escolha: Tirar isca e peixe da água e sentar no meio do barco, deixar o balde de peixe fechado, sair devagar, ou ficar quieto para ver o olho dele de perto.
- Números: tamanho do que empurrou um barquinho em Swansea: cerca de 5 m ([fonte](https://www.sbs.com.au/news/article/shark-nudges-nsw-fishermen/iy5ws2srd)); quanto o barco balançou: 2 a 3 pés (60 a 90 cm) ([fonte](https://www.sbs.com.au/news/article/shark-nudges-nsw-fishermen/iy5ws2srd)); tempo com o tubarão no anzol no Lago Macquarie: 30 min ([fonte](https://www.thenewdaily.com.au/news/2015/12/16/white-pointer-attacks-boat/)).
- Correção da conferência: Peso e tamanho vêm com "reportedly", e o título diz 8 pés. Lugar 17 certo; o erro é só o mês. O especialista ouvido chama o caso de muito incomum.

**Tubarão-baleia comendo de pé** (`tubarao-baleia-na-luz-do-barco`) · no jogo: Os gigantes na luz do barco

À noite, a luz do barco junta peixe miúdo e larva. Um tubarão-baleia chega, fica em pé na água com a boca na superfície e engole aos goles. Às vezes roda o corpo encostado ao casco. Na versão de manhã, dezenas comem ovos de peixe quase invisíveis numa mancha de mar.

- Sinal antes: Noite: peixe-voador e larvas fervem na roda de luz e de repente somem. O sonar mostra um eco enorme subindo reto. Manhã: água azul, lisa e meio oleosa, com bonitos passando embaixo e nenhuma ave mergulhando.
- Onde e quando: Noite: Arquipélago de São Pedro e São Paulo, jogo 5. Manhã, com ovos: ao largo do Yucatán, jogo 8. Também cabe no 11, 12, 13 e 17. São Pedro e São Paulo: fevereiro a junho, de dia e de noite. Yucatán: maio a setembro, das 8h30 às 11h30.
- Escolha: Deixar a luz acesa e recolher a linha para ver de perto, ou apagar a luz para ele ir embora e voltar a pescar. De manhã: jogar a isca fundo, embaixo deles, atrás dos bonitos.
- Números: macho rodando o corpo junto do barco de pesca: 3 vezes em 10 min ([fonte](https://attena.ufpe.br/bitstream/123456789/18654/1/Tese_B_Macena_Full_Tubaleia_oficial_FINAL_BIB.pdf)); vezes em que a equipe o viu comendo no arquipélago: 5 (3 de dia e 2 de noite) ([fonte](https://attena.ufpe.br/bitstream/123456789/18654/1/Tese_B_Macena_Full_Tubaleia_oficial_FINAL_BIB.pdf)); goles parado na superfície: 7 a 28 por minuto (média 17) ([fonte](https://dc.etsu.edu/etsu-works/13252/)).

**Manta na luz e a âncora que anda** (`manta-na-luz-leva-a-ancora`) · no jogo: Os gigantes na luz do barco

À noite, a luz do barco junta plâncton e a manta vem dar cambalhotas de barriga branca embaixo dela. Em outra hora, uma manta pode bater no cabo da âncora, prender a âncora no corpo e puxar o barco, que sai andando sem motor.

- Sinal antes: Uma nuvem de pontinhos vivos na luz. Uma sombra larga cruza sem fazer onda. Depois o cabo da âncora vibra, afrouxa e estica para o lado errado, contra a corrente.
- Onde e quando: Luz: Kona (Havaí), jogo 12; Maldivas, jogo 11. Cabo da âncora: Flórida, jogo 8. Também cabe no 17 e no 4. Luz: o ano todo no Havaí, logo depois do pôr do sol. Âncora: os casos achados são da Flórida, um deles em fevereiro.
- Escolha: Dar mais cabo para ela se soltar, cortar o cabo e perder a âncora, ou aguentar e ir junto. Na luz: recolher as linhas ou apagar.
- Números: noites com manta na luz em Kona: 90% (2012 a 2015) ([fonte](https://www.scientificamerican.com/blog/guest-blog/swimming-around-the-campfire/)); envergadura máxima da manta gigante: 26 pés (cerca de 8 m) ([fonte](https://www.fisheries.noaa.gov/species/giant-manta-ray)); peso máximo: 5.300 libras (cerca de 2.400 kg) ([fonte](https://www.fisheries.noaa.gov/species/giant-manta-ray)).
- Correção da conferência: O texto é de um blog convidado e não diz a espécie. A NOAA descreve a manta-de-recife da ilha do Havaí (318 fotografadas) e o estado diz que ainda procura onde a oceânica se junta. No jogo diga 'manta', sem o nome da gigante, ou trate como ajuste.

**Lula-gigante embaixo dos barcos** (`lula-gigante-no-porto`) · no jogo: A lula-gigante e a luz do porto

No inverno, o mar do Japão esfria por baixo e empurra lulas-gigantes para a costa. Uma, viva, passou horas nadando embaixo dos barcos de uma marina em Toyama, em água de 2,5 a 3 m, na véspera de Natal de 2015.

- Sinal antes: Uma mancha vermelha e branca que muda de cor embaixo do barco vizinho. A água fica turva de tinta. A linha fica presa em algo que cede, com puxões curtos que grudam em vez de morder.
- Onde e quando: Baía de Toyama e Ilha de Sado. Jogo: 13. A versão de linha funda (lula que segue a isca) cabe no 12, no 13 e, com menos chance, no 6 e 14. Setembro a maio, mais de janeiro a abril. Madrugada e manhã cedo (a de 2015 foi vista por volta das 7 h).
- Escolha: Guiar a lula com a luz até a saída do porto, como fez o mergulhador, puxar a linha e arriscar machucar, ou apagar tudo e só olhar.
- Números: lulas-gigantes em 15 meses no mar do Japão: 57 (28 delas achadas vivas) ([fonte](https://link.springer.com/article/10.1007/s12526-016-0618-7)); tamanho da que nadou sob os barcos: 3,7 m ([fonte](https://news.mongabay.com/2015/12/giant-squid-caught-on-video-in-japanese-harbor/)); fundura da marina: 2,5 a 3 m ([fonte](https://news.mongabay.com/2015/12/giant-squid-caught-on-video-in-japanese-harbor/)).

**Roda de cachalotes contra orcas** (`roda-de-cachalotes`) · no jogo: A roda dos cachalotes

Orcas cercam um grupo de cachalotes. Eles se juntam em roda, cabeças para dentro e caudas para fora, com o filhote no meio. Em 2024, na Austrália, soltaram uma nuvem escura de fezes e a espalharam com a cauda. As orcas se afastaram.

- Sinal antes: Orcas passam correndo numa linha só, com espuma branca no corpo, sem olhar para o barco. Depois tudo fica quieto. Longe, muitas caudas batem no mesmo ponto e um cheiro oleoso vem com o vento.
- Onde e quando: Cânion de Bremer, sul da Austrália Ocidental (jogo 17), e ao largo da Califórnia (jogo 12). Plausível no 13, 14 e 16. O caso de Bremer foi em 19 de março; o da Califórnia, em outubro. De dia, para dar para ver.
- Escolha: Ficar longe e quieto, sair do caminho das orcas, ou chegar perto para a foto e arriscar atrapalhar a roda. Quem chega de motor faz a roda se abrir.
- Números: tamanho dos grupos em 1997: cerca de 35 orcas contra 9 cachalotes ([fonte](https://digitalcommons.unl.edu/usdeptcommercepub/507/)); tempo observado: 4 h ([fonte](https://digitalcommons.unl.edu/usdeptcommercepub/507/)); corrida das orcas em Bremer: cerca de 6 milhas náuticas (11 km) ([fonte](https://www.discoverwildlife.com/animal-facts/marine-animals/sperm-whales-defensive-defecation-on-orcas)).
- Correção da conferência: Fonte da correção, aberta: PMC5882826, que diz haver só machos adultos sozinhos em latitude alta no Ártico e na Antártida. Em Bremer uma nuvem escura (parece fezes) subiu e as orcas se afastaram; os cientistas não sabem se foi a causa.

**Baleia morta à deriva** (`carcaca-de-baleia`)

Uma baleia morta boia e solta uma trilha de óleo. O vento leva o cheiro e vai chamando tubarões-brancos grandes, que comem devagar, lado a lado, quase sem brigar. Depois de muitas horas, ficam lentos e nem levantam mais a cabeça.

- Sinal antes: Uma faixa lisa e brilhante no mar, sem ondinha, com cheiro forte. Aves todas na mesma direção. Seguir a faixa contra o vento leva à carcaça; pescar na faixa já traz tubarão.
- Onde e quando: False Bay, África do Sul: jogo 9. Plausível no 17 e, com a baleia-franca, no 7 (sem tubarão-branco, com outros tubarões). Na África do Sul, julho a setembro nos casos lidos. De dia.
- Escolha: Seguir a trilha até ver, pescar na borda dela (muito peixe, muito risco de perder tudo), marcar o ponto e voltar outro dia, ou sair a favor do vento.
- Números: tubarões por dia: 5 a 15 em média, máximo de 40 ([fonte](https://dan.org/alert-diver/article/great-white-scavengers/)); comendo ao mesmo tempo: 8 ([fonte](https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0060797&type=printable)); alcance da trilha de óleo: até 5 km ([fonte](https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0060797&type=printable)).

**Salto do tubarão-branco ao amanhecer** (`salto-do-branco-ao-amanhecer`)

Na primeira luz do dia, focas voltam do mar para a ilha nadando aos pulinhos. O tubarão-branco sobe do fundo e sai da água atrás de uma. Mais da metade das vezes pega na primeira hora de sol. Com luz forte, para de tentar.

- Sinal antes: Ainda escuro, focas chegam em fila, pulando reto para a ilha. De repente a fila quebra e uma começa a ziguezaguear. As que estão na pedra param de gritar e olham todas para o mesmo lado.
- Onde e quando: Ilha das Focas (Seal Island), África do Sul: jogo 9. Plausível no 17, com lobo-marinho. Maio a setembro, forte de junho a agosto. De uma hora e meia antes do sol até cerca de uma hora depois.
- Escolha: Acordar cedo e ficar no canal das focas para ver, ou pescar do outro lado da ilha. Com peixe na linha nessa hora: trazer rápido ou soltar.
- Números: acerto na primeira hora de sol: 55% ([fonte](https://www.cambridge.org/core/journals/journal-of-the-marine-biological-association-of-the-united-kingdom/article/predatory-behaviour-of-white-sharks-carcharodon-carcharias-at-seal-island-south-africa/0B567A5205A431DC464BAF1686065371)); duração do ataque: menos de 1 min, um salto só ([fonte](https://www.cambridge.org/core/journals/journal-of-the-marine-biological-association-of-the-united-kingdom/article/predatory-behaviour-of-white-sharks-carcharodon-carcharias-at-seal-island-south-africa/0B567A5205A431DC464BAF1686065371)); onde ataca: até 400 m da ilha, mais onde há 26 a 30 m de fundo (2.546 ataques) ([fonte](https://link.springer.com/doi/10.1007/s10641-006-9038-z)).
- Correção da conferência: Vale para a cena toda: o otaria-flavescens é da América do Sul e não vive na África do Sul nem na Austrália. Usar o corpo dele só de longe, chamando de lobo-marinho e sem registrar a espécie. O tubarão no 9 e no 17 está certo. Em 2017 e 2018 houve períodos de 20 e de mais de 60 dias de observação sem nenhum tubarão-branco ali, mesmo no inverno. Hoje a cena seria muito rara nessa ilha: tratar como coisa de época passada ou bem rara.

### Baleias de barbatana

**Rede de bolhas da jubarte** (`rede-de-bolhas`) · no jogo: Rede de bolhas

A jubarte mergulha e solta bolhas em círculo, em volta do krill ou do peixe miúdo. As bolhas sobem e formam anéis, um dentro do outro. O último anel é pequeno. Poucos segundos depois da última bolha ela sobe pelo meio dele. Perto da África do Sul há a versão grande: dezenas de jubartes coladas umas nas outras, comendo juntas, com atobás, trinta-réis e lobos-marinhos em volta.

- Sinal antes: Aves paradas no ar olhando para o mesmo ponto. Depois bolhas soltas que aparecem uma a uma, fazendo uma curva. Quando a curva fecha num círculo e começa outro menor por dentro, falta pouco. Quando as bolhas param, conte cerca de 10 segundos.
- Onde e quando: Sudeste do Alasca e Pacífico Norte (13), Atlântico Norte (14), Antártida (16), África do Sul na corrente de Benguela, com nuvens de bolha e grupo grande (9). Não pôr no Brasil: aqui ela vem para ter filhote e quase não come. Alasca: o estudo foi em julho (maio a setembro é estimativa). África do Sul: outubro e novembro. Antártida: dezembro a março (estimativa).
- Escolha: Quando as bolhas aparecem perto: recolher a linha e ficar quieto (ou remar devagar para fora do círculo), ou deixar a isca porque o cardume está ali embaixo. A água avisa e dá tempo: quase um minuto e meio.
- Números: Quantidade de anéis em cada rede: 1 a 6, média 3,1 (83 redes) ([fonte](https://escholarship.org/content/qt0mf625bb/qt0mf625bb.pdf)); Área do anel de dentro (pela minha conta, uns 7 m de largura): 37 m² ([fonte](https://escholarship.org/content/qt0mf625bb/qt0mf625bb.pdf)); Anel de fora comparado ao de dentro (pela minha conta, uns 18 m de largura): cerca de 7 vezes a área ([fonte](https://escholarship.org/content/qt0mf625bb/qt0mf625bb.pdf)).

**O cardume fugiu para baixo do seu barco** (`cardume-em-volta-do-barco`) · no jogo: O cardume embaixo do barco

Jubarte caçando peixe miúdo. O cardume procura abrigo na sombra do barco parado. De repente o peixinho está em toda a volta, pulando, às vezes caindo dentro do barco. Segundos depois a baleia sobe de boca aberta bem ali. Aconteceu de verdade: em 2024, em New Hampshire, uma jubarte caiu na popa de um barco de pesca parado e o virou; em 2020, na Califórnia, duas mulheres de caiaque foram levantadas.

- Sinal antes: Aves e borrifos ao longe, e a baleia sobe onde o cardume ferve, sempre no mesmo ritmo. O sinal que importa é outro: o peixe miúdo aparece em volta do SEU barco e a água fica encrespada e barulhenta.
- Onde e quando: Atlântico Norte, Nova Inglaterra (14); Califórnia, Pacífico Norte e leste do Pacífico (12, 13); África do Sul (9). No Brasil (7) só com a baleia-de-Bryde no lugar da jubarte. New Hampshire foi em julho, por volta das 8 h. Califórnia foi em novembro, de manhã. De dia.
- Escolha: Sair da mancha de peixe agora, com calma, e perder a melhor hora da pesca, ou ficar porque o predador grande está mordendo. Quem fica escolhe o lado: agachar e segurar, ou continuar com a vara na mão.
- Números: Distância entre a baleia e o barco quando ela saiu da água, em New Hampshire: poucos pés (menos de 2 m, leitura minha) ([fonte](https://maritime-executive.com/article/video-breaching-whale-capsizes-fishing-boat)); Quanto tempo a mesma baleia continuou comendo depois de virar o barco: 4 horas ([fonte](https://www.nationalgeographic.com/animals/article/humpback-whale-capsizes-boat-new-hampshire)); Distância em que as mulheres do caiaque olhavam as baleias antes do susto: 30 pés (9 m) ([fonte](https://cnycentral.com/news/nation-world/humpback-whale-almost-swallows-kayakers-in-california)).

**Baleia-de-Bryde nas sardinhas (e a boca que espera)** (`bryde-nas-sardinhas`)

No Rio e em São Paulo a baleia-de-Bryde segue a sardinha perto das ilhas. Ela deixa outros bichos juntarem o cardume e chega de repente, comendo quase tudo de uma vez. É discreta: muitas vezes solta o ar debaixo d'água e aparece sem borrifo. VARIAÇÃO, no Golfo da Tailândia: em vez de atacar, ela levanta a cabeça, abre a boca com o queixo encostado na água e fica parada esperando a anchova entrar sozinha.

- Sinal antes: Atobás mergulhando em cima de um cardume, perto de ilha ou pedra. Depois os atobás param todos juntos e sobem. No Golfo da Tailândia: uma ponta escura que sobe devagar e fica em pé, parada.
- Onde e quando: Costa do Sudeste do Brasil: Arraial do Cabo, Cabo Frio, Laje de Santos, Alcatrazes, Ilhabela, Ilha Anchieta (7). Boca parada: Golfo da Tailândia, que no jogo cabe em Pacífico (12) ou Índico (11). Também África (9) e Austrália (17). Cabo Frio: vista de novembro a julho, mais no outono e na primavera. São Paulo: mais perto da costa no verão. De dia.
- Escolha: Pescar na beirada do cardume, onde ficam os predadores, ou parar e esperar a baleia vir. Remar para dentro do cardume espanta os dois.
- Números: Parte do tempo filmado em que ela estava caçando, em Cabo Frio: 40,2% (900 minutos) ([fonte](https://www.cambridge.org/core/journals/journal-of-the-marine-biological-association-of-the-united-kingdom/article/occurrence-and-habitat-use-of-brydes-whales-balaenoptera-edeni-in-the-cabo-frio-region-southeastern-brazil/B3535A01AF86E716092C2227A561186E)); Distância em que ela apareceu ao lado de um barco parado em Ilhabela: uns 30 m ([fonte](https://oeco.org.br/wp-content/uploads/wp-post-to-pdf-enhanced-cache/1/projeto-monitora-baleias-no-litoral-norte-de-sao-paulo.pdf)); Sardinha que pode comer num dia: até 660 kg ([fonte](https://semil.sp.gov.br/2016/03/baleias-de-bryde-sao-avistadas-no-parque-estadual-ilha-anchieta/)).
- Correção da conferência: O Golfo da Tailândia faz parte do Pacífico: só o lugar 12 serve, não o 11. Comportamento registrado naquele golfo; não pôr no Brasil. A presa lá é anchova, não sardinha.

**O canto que entra pelo casco** (`canto-pelo-casco`) · no jogo: O canto que entra pelo casco

O macho da jubarte fica parado embaixo d'água, de cabeça para baixo, cantando por horas. Com o motor desligado, o casco do barco vira caixa de som: dá para ouvir sem aparelho. Perto, o corpo sente. Se alguém liga o motor, o canto para e demora a voltar.

- Sinal antes: Noite calma, sem motor. Primeiro parece rangido do próprio barco: um gemido grave, comprido, que se repete. Quem encosta no convés ou para de recolher ouve melhor. De dia, uma cauda ou uma mancha lisa sempre no mesmo lugar, e um sopro só a cada muitos minutos.
- Onde e quando: Brasil no inverno e na primavera, com o centro em Abrolhos (7 e 4), Caribe, Banco da Prata (8), Polinésia e Havaí (12), Austrália (17), Madagascar (11), ilhas do sul do Japão no inverno de lá (13). Brasil: junho a novembro, mais forte de julho a outubro. Caribe e Havaí: janeiro a abril (estimativa). Melhor à noite ou no amanhecer, sem vento.
- Escolha: Motor desligado e silêncio para ouvir, ou motor ligado para ir embora, o que cala o canto. Quem tem hidrofone pode achar o lado do som girando a cabeça, remar para perto e ouvir mais forte.
- Números: Força do canto a 1 m da baleia (medida de som na água, não comparar com o ar): 151 a 173 dB ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1121/1.2211547&resultType=core&format=json)); Duração de cada volta da canção, gravada em Abrolhos: 6 a 35 minutos ([fonte](https://revistapesquisa.fapesp.br/sereias-de-abrolhos/)); Sessão de canto mais longa citada: até 22 horas ([fonte](https://ihu.unisinos.br/590905-as-baleias-jubarte-tem-muito-a-nos-ensinar)).

**Corrida de machos** (`corrida-de-machos`) · no jogo: Corrida das jubartes

Uma fêmea vai na frente e um bando de machos corre atrás, disputando o lugar ao lado dela. Batem com a cabeça, chicoteiam com a cauda, soltam cortinas de bolha para atrapalhar o rival e bufam alto. A briga atravessa quilômetros, em zigue-zague, e pode passar por cima de onde a pessoa pesca.

- Sinal antes: Uma linha de borrifos no horizonte, fora de ritmo, que cresce depressa. Depois o som: sopros roucos, um atrás do outro, como trem chegando. O bando muda de rumo a toda hora.
- Onde e quando: Costa do Brasil (7) e recife do Nordeste (4), Caribe (8), Havaí, Equador, México e Tonga (12), Madagascar (11), Austrália (17). Brasil: julho a outubro. Equador: julho e agosto. De dia para ver; à noite só o som.
- Escolha: Recolher a linha e ficar parado, para elas desviarem, ou tentar sair da frente. Como o bando muda de rumo, sair tarde pode ser pior. Quem está com peixe na linha escolhe: apressar a briga ou soltar.
- Números: Tamanho do grupo no Equador: 8,4 em média (de 3 a 17) ([fonte](https://www.animalbehaviorandcognition.org/uploads/journals/5/05.Felix_Novillo_FINAL.pdf)); De quanto em quanto tempo entra ou sai alguém do grupo: 30,2 minutos ([fonte](https://www.animalbehaviorandcognition.org/uploads/journals/5/05.Felix_Novillo_FINAL.pdf)); Velocidade do barco para acompanhar: 10 a 12 nós (18 a 22 km/h) ([fonte](https://www.scientificamerican.com/blog/running-ponies/humpback-heat-runs-how-to-photograph-the-biggest-courtship-battle-on-earth/)).

**A jubarte que entra no meio das orcas** (`jubarte-salva-a-foca`)

Orcas cercam uma foca. Duas jubartes chegam de longe, bufando, batendo as nadadeiras e a cauda, e se colocam no meio. Em 2009, na Antártida, uma foca que tinha caído da placa nadou até elas; a jubarte virou de barriga para cima, a foca ficou no peito dela, e a jubarte ainda a empurrou com a nadadeira para não escorregar. A foca fugiu para outra placa.

- Sinal antes: As orcas fazem barulho durante a caça. Depois, do lado oposto, sopros roucos e compridos que vêm em linha reta e depressa. No casco e no hidrofone, chamados das orcas primeiro e das jubartes depois.
- Onde e quando: Antártida (16), como segunda metade da cena que o jogo já tem (orcas fazendo onda contra o gelo). Também Califórnia e Alasca (12 e 13), com leão-marinho no lugar da foca. Antártida: o caso do peito foi em janeiro de 2009. De dia ou na luz comprida do verão polar. No jogo: dezembro a março.
- Escolha: Desligar o motor e deixar acontecer, ou sair para dar espaço. Se a foca vier para perto do barco, ficar parado (ela pode usar a sombra do casco) ou recolher tudo e afastar. O jogo não deve pedir para espantar as orcas.
- Números: Encontros entre jubartes e orcas reunidos no estudo: 115 ([fonte](https://npshistory.com/publications/glba/mms-v33n1-2017.pdf)); Duração média dos encontros vistos do começo ao fim: 59 minutos (15 a 124) ([fonte](https://npshistory.com/publications/glba/mms-v33n1-2017.pdf)); De que distância algumas jubartes vieram: 1,6 a 7,6 km ([fonte](https://npshistory.com/publications/glba/mms-v33n1-2017.pdf)).

**Jubarte curiosa e o anel de bolha** (`jubarte-curiosa-aneis`)

Uma jubarte sozinha, calma, vem até o barco parado, rola devagar, olha de lado e solta um anel de ar perfeito que sobe girando, do tamanho de um pneu. Às vezes ela põe a cabeça para fora no meio do próprio anel.

- Sinal antes: Mancha lisa redonda na água que vai aparecendo cada vez mais perto do barco, em linha. Um sopro baixo e tranquilo. A baleia não tem pressa e não passa direto.
- Onde e quando: Caribe, Banco da Prata (8), Havaí e Polinésia (12), costa leste dos Estados Unidos (14). No Brasil (7) a baleia curiosa é plausível, mas os anéis não têm registro nas fontes que li. Acompanha a época de jubarte de cada lugar. De dia, água clara, vento fraco.
- Escolha: Recolher a linha e ficar parado, ou continuar pescando com o anzol perto dela. Se a pessoa fica quieta, ela solta outro anel; se remar ou ligar o motor na direção dela, ela afunda sem barulho.
- Números: Anéis registrados e quantas baleias fizeram: 39 anéis, 11 baleias, 12 episódios ([fonte](https://www.sciencealert.com/humpback-whale-bubble-rings-may-be-an-attempt-to-communicate-with-us)); Largura do anel: cerca de 3 pés (90 cm) ([fonte](https://www.sciencealert.com/humpback-whale-bubble-rings-may-be-an-attempt-to-communicate-with-us)); Episódios em que a baleia chegou mais perto das pessoas antes de soltar o anel: 9 de 12 ([fonte](https://www.scientificamerican.com/article/humpback-whales-are-blowing-bubble-rings-at-boats-are-they-trying-to/)).
- Correção da conferência: Número certo. O lugar é que não fecha: os dados do estudo citam só Atlântico Norte, Pacífico Norte e Pacífico Sul, e a única foto com lugar é do Havaí. Não achei anel no Banco da Prata. Seguros: 12, 13 e 14; 8 é suposição.

**A minke que rodeia o barco parado** (`minke-curiosa`)

Entre as placas de gelo, uma baleia pequena e rápida vem ver o barco. Passa por baixo, dá a volta, põe o focinho pontudo para fora e olha. Pode ficar meia hora e até seguir o barco quando ele sai. Em gelo fechado ela respira enfiando o focinho em pé numa fresta. Antes de mergulhar para comer faz um som de pato mecânico.

- Sinal antes: No casco e no hidrofone: uma série de batidas graves, tipo quá-quá, que recomeça a cada 3 segundos. Na água: um sopro baixo e fraco numa fresta, depois outro na fresta seguinte, chegando mais perto.
- Onde e quando: Antártida (16), minke-antártica. Atlântico Norte (14) e Ártico (15), minke comum, também curiosa com barco parado. No Brasil (7) há registros da minke-anã, parente próxima, também curiosa. Antártida: dezembro a março (os relatos lidos são de janeiro e fevereiro). Som de pato: mais no inverno e na primavera de lá. Qualquer hora clara.
- Escolha: Deixar o motor desligado e a linha recolhida para ela ficar, ou seguir pescando. Se a pessoa liga o motor para acompanhar, ela some em segundos; se sai devagar, ela pode seguir o barco por um tempo.
- Números: Tempo que uma minke curiosa ficou entre os botes, na Península Antártica: 30 minutos ([fonte](https://wwf.org.au/blogs/studying-antarctic-giants)); Barco parado atrai mais: informação da NOAA, sem medida ([fonte](https://www.fisheries.noaa.gov/species/minke-whale)); Ritmo do som de pato: séries de 5 a 12 batidas, uma série a cada 3,1 s ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC4013705/)).

**Mãe e filhote que falam baixinho** (`mae-e-filhote`)

Uma mãe descansa quase parada e o filhote brinca em volta: rola, tenta saltar e cai torto, sobe nas costas dela para respirar. Os dois se falam muito baixo, para orca e macho não ouvirem. O filhote é curioso e pode vir na direção do barco; a mãe acorda e se põe no meio.

- Sinal antes: Um borrifo grande e, ao lado, um pequeno e mais frequente. O pequeno fica no mesmo lugar por muito tempo. No hidrofone, grunhidos bem fracos e um chiado de borracha esfregando.
- Onde e quando: Costa do Brasil, com o centro em Abrolhos (7 e 4), Caribe (8), Havaí e Tonga (12), Madagascar (11), oeste e leste da Austrália (17). Brasil: julho a novembro; as mães com filhote estão entre as últimas a sair (estimativa). De dia; perto do entardecer fica mais bonito.
- Escolha: Quando o filhote vem: ficar quieto e deixar a mãe resolver, ou se afastar devagar a remo. Ligar o motor cobre a voz deles e a mãe leva o filhote embora na hora.
- Números: Até onde a voz de mãe e filhote chega: menos de 100 m ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1111/1365-2435.12871&resultType=core&format=json)); Quanto a voz do filhote é mais baixa que o canto dos machos: cerca de 40 dB ([fonte](https://www.livescience.com/58853-humpback-calves-whisper.html)); Parte do tempo em mergulhos de mamar: 20,7% ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1111/1365-2435.12871&resultType=core&format=json)).

**Baleia-azul comendo de lado** (`azul-de-lado`) · no jogo: Baleia-azul comendo de lado

Um borrifo alto e reto, longe, que se repete a cada 10 ou 20 segundos. Depois a baleia mergulha e, minutos mais tarde, uma mancha turquesa comprida cresce debaixo da água. Ela sobe deitada de lado no krill da superfície: metade da cauda fica em pé fora da água como uma vela, e o papo incha até quase dobrar de grossura. Do lado do barco, demora para acabar de passar.

- Sinal antes: Mancha avermelhada de krill na superfície e um borrifo que dá para ver e ouvir a quilômetros. Conte os sopros: depois de uns 8 a 15 ela some por 10 a 20 minutos.
- Onde e quando: Pacífico, Califórnia, Chile (12), Índico, Sri Lanka (11), Antártida (16), sul e oeste da Austrália (17), Atlântico Norte, Islândia e Canadá (14). Verão e outono de cada lado nos lugares frios (estimativa). Krill na superfície é mais de amanhecer e entardecer (estimativa).
- Escolha: Esperar parado na beira da mancha de krill, sem saber de que lado ela sobe, ou ir pescar e perder. Quem espera pode escolher onde ficar olhando a direção dos últimos sopros.
- Números: Altura do borrifo: 6 a 12 m ([fonte](https://www.aquariumofpacific.org/onlinelearningcenter/species/blue_whale)); De que distância se vê e se ouve o borrifo: até 6,4 km ([fonte](https://www.aquariumofpacific.org/onlinelearningcenter/species/blue_whale)); Ritmo dos sopros e do mergulho: 8 a 15 sopros, um a cada 10 a 20 s, e 10 a 20 minutos embaixo ([fonte](https://www.aquariumofpacific.org/onlinelearningcenter/species/blue_whale)).

**As fins: queixo branco e canhões no horizonte** (`fin-queixo-branco`)

A segunda maior baleia passa rápida e reta, e só tem branco no lado direito do queixo. Para comer na superfície ela deita quase sempre sobre o lado direito, então um clarão branco acende embaixo da água segundos antes da boca abrir. Perto da Antártida às vezes juntam-se dezenas: o horizonte inteiro solta borrifos, como canhões numa batalha antiga, com aves, lobos-marinhos e pinguins no meio.

- Sinal antes: Borrifos finos e altos que andam depressa. Para a boca: um risco branco do lado direito acendendo na água. Para o grupo grande: muitos borrifos no horizonte, em todos os pontos, por muito tempo.
- Onde e quando: Antártida, Ilha Elefante (16), para o grupo grande. Mediterrâneo e Gibraltar (10), Atlântico Norte (14), Pacífico (12), para a passagem rápida. No Brasil é muito rara: uma viva foi vista no canal de Ilhabela em junho de 2026 (7). Ilha Elefante: março e abril, fim do verão. Gibraltar: passagem no verão; canto ouvido de agosto a janeiro. De dia.
- Escolha: Na passagem: aproar para a esteira ou aguentar de lado. No grupo grande: ficar na beira e pescar o que sobe com o krill, ou desligar tudo e só olhar. Em Gibraltar, cuidar também dos navios que cruzam a rota delas.
- Números: Ataques na superfície feitos deitada sobre o lado direito: 85% (10 baleias) ([fonte](https://escholarship.org/content/qt6728w695/qt6728w695.pdf)); Tamanho do grupo grande filmado na Ilha Elefante: cerca de 150 fins ([fonte](https://www.nature.com/articles/s41598-022-13798-7)); Altura do borrifo: 4 a 6 m ([fonte](https://www.fao.org/4/t0725e/t0725e08.pdf)).

**A pegada lisa: seguir uma baleia-sei** (`pegada-na-agua`)

A sei não mostra a cauda e não arqueia o dorso: simplesmente afunda. Mas cada batida da cauda deixa na superfície um círculo liso, como vidro. Uma fila de círculos diz para onde ela vai. No amanhecer ela come indo e voltando pelo mesmo cardume, com viradas bruscas, e aí a fila de pegadas dobra e volta para o barco. A Bryde deixa a mesma marca.

- Sinal antes: O próprio sinal é a brincadeira: um círculo de água lisa no meio do mar encrespado, depois outro, na mesma direção e à mesma distância. O próximo borrifo sai na ponta da fila.
- Onde e quando: Sei: Atlântico Norte (14), Antártida e mar em volta (16), alto-mar do Brasil (5), África do Sul (9), Pacífico (12, 13). Bryde: Sudeste do Brasil (7). Serve também de aula para todas as outras baleias. Amanhecer. Mar com um pouco de vento fraco, para o liso aparecer; com mar espelhado não se vê.
- Escolha: Ler a fila e esperar parado no lugar certo, ou correr atrás. Quem espera na ponta da fila é premiado com ela passando perto; quem persegue só vê água lisa.
- Números: A pegada existe e é descrita pela NOAA: círculos lisos, sem medida ([fonte](https://www.fisheries.noaa.gov/species/sei-whale)); Altura do borrifo da sei: 3 a 4 m (10 a 13 pés) ([fonte](https://www.fisheries.noaa.gov/species/sei-whale)); Velocidade máxima citada pela NOAA: mais de 34 milhas por hora (55 km/h) ([fonte](https://www.fisheries.noaa.gov/species/sei-whale)).

### Costa e gelo

**A foca-leopardo canta dentro do casco, e um pinguim pula no barco** (`leopardo-canta-no-casco`)

De noite, com o barco parado perto do gelo, um trinado grave sai do próprio casco. É o macho da foca-leopardo cantando debaixo d'água, longe ou perto. Ele só canta submerso: quando sobe para respirar, o canto para. Se o canto parar bem perto, os pinguins se juntam na beira da placa, um deles foge pela água e pula para dentro do barco. Depois a cabeça comprida da foca sobe ao lado, olha a pessoa e afunda. O que fica: um pinguim a bordo até ser levado a outra placa.

- Sinal antes: 1) Trinado no casco, em séries, com pausas curtas. 2) O canto fica mais forte. 3) Silêncio: ela está em cima d'água. Quem aprende isso sabe quando procurar a cabeça. 4) Pinguins amontoados na beira, sem coragem de entrar.
- Onde e quando: Beira do gelo na Antártida. Lugar 16. Canto em dezembro e no começo de janeiro, dia e noite; melhor de noite, com mar calmo. Pinguim só de dia.
- Escolha: Ficar quieta e pescar ouvindo; descer o hidrofone para saber de que lado ela está; sair da beira do gelo quando o canto para. Com o pinguim a bordo: levar até outra placa (perde o ponto de pesca) ou esperar ele pular sozinho.
- Números: Distância em que o canto foi ouvido dentro do navio: mais de 8 km ([fonte](https://link.springer.com/article/10.1007/s00300-024-03275-4)); Tempo de cada mergulho, com o canto: 49,7 s em média (variação de 36,6 s) ([fonte](https://link.springer.com/article/10.1007/s00300-024-03275-4)); Tempo na superfície, em silêncio: 14,1 s em média (variação de 10,6 s) ([fonte](https://link.springer.com/article/10.1007/s00300-024-03275-4)).
- Correção da conferência: O canto pelo casco no gelo antártico tem apoio à parte: o artigo cita Stirling e Siniff (1979), que ouviram pelo casco do navio. A cena no 16 se sustenta, mas os 8 km são de lagoa abrigada. Um só macho, 2 h de observação, no Chile. O número é tempo embaixo da água, cantando ou não.

**Os brancos avisam: a beluga grita e foge, o narval afunda calado** (`brancos-avisam`)

Um grupo de belugas passa depressa pela beira do gelo, todas para o mesmo lado, gritando. Os narvais fazem o contrário: param, afundam devagar e somem sem barulho. Nada aparece no horizonte. Só minutos depois chega o motivo: um navio que quebra gelo, ou barbatanas altas de orca. O que fica: água vazia, o canal que o navio abriu, e a calma que demora a voltar.

- Sinal antes: O próprio bicho é o sinal. Beluga barulhenta e com pressa: navio ou orca vem vindo. Narval que para de respirar alto e afunda reto: perigo mais perto. A pessoa aprende a ler as duas reações.
- Onde e quando: Beira do gelo no Ártico (observado no estreito de Lancaster, Canadá). Lugar 15. Junho e julho, com a beira do gelo firme. Dia claro, inclusive de madrugada, porque o sol não se põe.
- Escolha: Recolher e sair da passagem antes do navio; encostar num gelo firme e assistir; ou ficar e arriscar a linha e a esteira do navio.
- Números: Distância em que as belugas fogem do navio: 35 a 50 km ([fonte](https://auditory.org/asamtgs/asa93dnv/4aAB/4aAB4.html)); Até onde elas foram: até 80 km ([fonte](https://waves-vagues.dfo-mpo.gc.ca/Library/119072.pdf)); Belugas que passaram fugindo antes de alguém ver o navio: 44, com o navio a 55 a 40 km ([fonte](https://waves-vagues.dfo-mpo.gc.ca/Library/119072.pdf)).

**A baleia que quebra o gelo com a cabeça** (`groenlandia-quebra-gelo`) · no jogo: A baleia-da-groenlândia quebra o gelo

O gelo fino estala e sobe num calombo baixo. Um sopro forte sai de dentro dele, sem baleia nenhuma à vista. Ela empurra o gelo com a parte alta da cabeça, onde ficam as narinas, respira e segue. Minutos depois outra usa o mesmo calombo. O que fica: um furo na água escura, que serve para descer a linha até congelar de novo.

- Sinal antes: Estalo grave no casco e um rangido que anda numa linha. No inverno, canto longo no hidrofone antes de tudo. Depois um calombo novo no gelo liso, e mais outro: a fila diz para onde elas vão.
- Onde e quando: Gelo novo no Ártico (Point Barrow, Alasca; canto no estreito de Fram). Lugar 15. Quebra do gelo: abril e maio. Canto: novembro a abril, mais forte em dezembro e janeiro, dia e noite.
- Escolha: Ir até o furo e descer a linha enquanto ele está aberto; ficar parada e deixar a fila passar; ou desligar tudo e só ouvir o canto.
- Números: Gelo quebrado com a cabeça: até 18 cm ([fonte](https://pubs.aina.ucalgary.ca/arctic/Arctic42-1-24.pdf)); Gelo que caçadores inuítes viram ela quebrar: cerca de 60 cm ([fonte](https://pubs.aina.ucalgary.ca/arctic/Arctic42-1-24.pdf)); Baleias que passaram em 4 dias, e quantas foram vistas: 665 estimadas, 117 vistas ([fonte](https://pubs.aina.ucalgary.ca/arctic/Arctic42-1-24.pdf)).

**O gelo fecha: baleias presas num buraco** (`encalhe-de-gelo`)

O vento muda e o gelo solto começa a andar. A água aberta encolhe até virar um buraco só, e todos os narvais ou belugas da região respiram ali, um depois do outro, sem parar. O nome groenlandês é savssat. O que fica: um canal aberto e os bichos saindo em fila, ou a notícia no rádio de que o quebra-gelo chegou.

- Sinal antes: O vento vira de lado, o mar fica liso porque o gelo abafa a onda, placas rangem e se encostam. Depois, sopros demais vindos do mesmo ponto, mesmo no escuro.
- Onde e quando: Baías e canais do Ártico (Pond Inlet, no Canadá; costa da Groenlândia; belugas em Tchukotka). Lugar 15. Outubro a março; novembro é bom mês. Qualquer hora, melhor no lusco-fusco.
- Escolha: Quebrar o gelo fino da borda para o buraco não fechar; abrir caminho até a água livre com o barco maior e esperar que sigam; chamar ajuda no rádio e marcar o lugar; ou sair logo, antes de o próprio barco ficar preso.
- Números: Narvais presos em cada um de 4 casos (2008 a 2010): 40 a 600 ([fonte](https://link.springer.com/article/10.1007/s00300-011-1036-8)); Narvais presos em Eclipse Sound, novembro de 2008: mais de 629 ([fonte](https://waves-vagues.dfo-mpo.gc.ca/library-bibliotheque/347642.pdf)); Água aberta onde eles passam o inverno: 2% da área ([fonte](https://www.climate.gov/news-features/features/narwhals-tale-surviving-sea-ice-change)).

**Rebanho de morsas na placa, e o bote no meio** (`morsa-na-placa`) · no jogo: As morsas na placa

Uma placa baixa parece coberta de pedras marrons. São morsas amontoadas. Uma levanta a cabeça, depois todas. Se o barco chega depressa, o rebanho corre para a água de uma vez e as curiosas vêm cercar o bote. O que fica: a placa balançando, água turva e o cheiro.

- Sinal antes: O cheiro e o ronco chegam primeiro, com o vento vindo da placa. No hidrofone, batidas e um som de sino. Aviso de incômodo: cabeças em pé, nado sem rumo, mergulho longo, bolhas soltas debaixo d'água.
- Onde e quando: Svalbard, Groenlândia e Mar de Bering. Lugar 15. Maio a setembro, de dia. As batidas de corte são do inverno à primavera.
- Escolha: Dar a volta com o vento no rosto e observar de longe; desligar o motor e esperar; ou passar perto para chegar ao ponto de pesca e arriscar o cerco.
- Números: Distância de mães com filhote: 150 m ou mais ([fonte](https://aeco.no/guideline/wildlife/walrus/)); Distância de barco com menos de 15 m até um descanso de morsas (EUA): 0,5 milha náutica, cerca de 926 m ([fonte](https://www.fws.gov/walrus-approach-viewing-guidelines)); Velocidade máxima perto do rebanho, em Svalbard: 5 nós a menos de 300 m ([fonte](https://aeco.no/guideline/wildlife/walrus/)).
- Correção da conferência: Medido num só macho, em cativeiro, na Califórnia. O artigo diz que as palmas ainda não foram registradas em morsa solta. No Ártico do jogo é suposição: prefira batidas e sinos, ou marque como ajuste do jogo. Do inverno à primavera, não de maio a setembro.

**O leão-marinho que rouba o peixe e sobe no barco** (`leao-marinho-ladrao`) · no jogo: O leão-marinho ladrão

Um leão-marinho aprende o caminho do seu barco. Ele espera a briga começar, some debaixo d'água e o peso da linha muda de repente. Depois aparece ao lado com o peixe na boca. Se o barco é baixo e tem lugar, um deles sobe a bordo, deita e o convés inclina. O que fica: o ladrão conhece você e volta na próxima parada.

- Sinal antes: Latido ao longe, uma cabeça escura que mantém a mesma distância do barco, gaivotas por cima dela. Quando a cabeça mergulha no meio da briga, faltam segundos.
- Onde e quando: Sul do Brasil, com a Ilha dos Lobos em Torres (lugar 7, só no Sul); Califórnia (12); Pacífico Norte (13). No Atlântico Norte (14), a foca-comum faz o papel, sem subir no barco. Lugar 7: junho a novembro. Lugar 12: mais na primavera e no verão. De dia; o latido vai pela noite.
- Escolha: Trocar de lugar; recolher com força e arriscar a linha; dar um tempo sem pescar até ele desistir; ou soltar o peixe para salvar o anzol. Com ele a bordo: ir para o outro lado e jogar água com o balde.
- Números: Roubos vistos no Sul do Brasil: 68, em 161 pescarias de 58 viagens ([fonte](https://revistapesquisa.fapesp.br/a-disputa-entre-pescadores-e-leoes-marinhos-por-peixes/)); Aumento de roubo em barco de pesca esportiva na Califórnia: 41% na primavera e 28% no verão, contra o outono ([fonte](https://journal.wildlife.ca.gov/2024/06/06/trends-in-pinniped-interactions-with-commercial-passenger-fisheries-vessels-in-california/)); Leões-marinhos que afundaram um veleiro de 8 m: 18 ([fonte](https://soundingsonline.com/news/sea-lions-sink-a-27-foot-sailboat/)).
- Correção da conferência: Medido com navio de cruzeiro no Alasca, então é do lugar 13, não do 14. Não vale direto para barco pequeno. De frente assusta 4 vezes mais do que de lado.

**Mãe e filhote sussurram na arrebentação, e a vela de cauda** (`franca-na-arrebentacao`) · no jogo: Baleia-franca e filhote

Logo atrás da espuma, quase na praia, um dorso preto e largo sem barbatana. Ao lado, um filhote rola por cima da mãe. Elas falam baixinho, escondidas no barulho das ondas. Quando o vento aperta, uma baleia afunda a cabeça, levanta a cauda e fica parada assim, como uma vela, indo devagar com o vento. O que fica: a mãe muda o filhote de lado e, se o barco respeitou, passa mais perto por conta própria.

- Sinal antes: Um sopro baixo em forma de V no meio da espuma e uma mancha lisa onde a onda não quebra direito. No hidrofone: só a arrebentação; um gemido curto e raro quando já se está perto demais. Para a vela: vento firme.
- Onde e quando: Imbituba e Garopaba, em Santa Catarina (lugar 7). Também sul da África (9) e sul da Austrália (17). Vela de cauda comendo: Antártida (16). Lugar 7: julho a novembro, pico em setembro, de dia. Lugar 16: verão.
- Escolha: Recolher e se afastar com o motor manso; fundear para o vento não levar o barco até ela; ou largar o ponto de pesca da arrebentação, que é o mesmo lugar em que ela descansa.
- Números: Até onde se ouve o chamado da mãe no raso, em Santa Catarina: 59 m ([fonte](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9115009/)); Quanto mãe e filhote falam: menos de uma vez por mergulho ([fonte](https://www.eurekalert.org/news-releases/913235)); Distância mínima da baleia-franca na regra nova do Brasil: 160 m, e proibido chegar à deriva ([fonte](https://atlaspublico.com.br/noticias/ibama-e-icmbio-editam-nova-regra-para-observacao-de-78988)).
- Correção da conferência: Medido em Flinders Bay, Austrália (17), não em Santa Catarina. Para o 7 é transporte razoável, mas o dado não é daqui.

**O elefante-marinho tira o peixe do anzol a mil metros** (`elefante-na-linha-funda`)

Linha funda, peixe grande fisgado, tudo calmo. O peixe dá um pulo para cima, a linha afrouxa, e então vem um tranco seco e um peso enorme. Um segundo depois, nada: a linha volta ao fundo leve. Muito tempo depois, longe do barco, sobe uma cabeça enorme, respira pouco tempo e desce de novo. O que fica: o anzol vazio e a certeza de que havia alguém lá embaixo.

- Sinal antes: Uma cabeça grande e escura que respira por uns 2 minutos e some por meia hora. Na linha: o peixe cansado de repente nada para cima, com medo.
- Onde e quando: Mar fundo perto da Antártida e das ilhas do sul (medido em Kerguelen). Lugar 16; lugar 6 só no extremo sul. O ano todo no fundo (as imagens são do inverno); de dia ou de noite.
- Escolha: Recolher depressa quando a cabeça some perto; esperar ele se afastar antes de descer a linha; ou pescar mais raso, com peixe menor.
- Números: Fundura em que foi filmado atrás do peixe fisgado: 1.030 m ([fonte](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5325274/)); O que a linha faz no roubo: tranco seco e volta ao fundo ([fonte](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5325274/)); Mergulho comum: cerca de 30 min, entre 300 e 800 m ([fonte](https://www.antarctica.gov.au/about-antarctica/animals/seals/elephant-seal/)).
- Correção da conferência: 7 de julho de 2010, foca macho. Outra foi filmada roubando a 1.273 m e uma passou pela câmera a 1.660 m. O lugar 16 do jogo serve; só o nome do lugar precisa mudar. É a linha-mãe deitada no fundo, vista pela câmera. A foca puxa o peixe, a linha sobe e cai de volta com um tranco. O que a mão sentiria no barco é suposição do jogo. Lugar: Heard e McDonald.

**O rastro de lama da cinzenta, e a baleia que vem ver o barco** (`cinzenta-rastro-de-lama`)

A água fica marrom numa faixa comprida, longe de qualquer rio. A baleia deitou de lado no fundo, chupou lama e subiu deixando a nuvem. Aves pousam na mancha antes de ela respirar. Nas lagoas do México, uma mãe pode se virar e vir encostar no barco parado. O que fica: a comida solta na superfície, com aves e peixe pequeno em volta.

- Sinal antes: Aves miúdas correm para um ponto vazio da água. Manchas marrons em linha, a mais nova mais escura: elas apontam para onde a baleia vai. No sonar, uma coluna que vai do fundo até em cima.
- Onde e quando: Rastro de lama: Mar de Bering e costa do noroeste da América (lugar 13; 12 na borda norte). Visita amistosa: Laguna San Ignacio, México (lugar 12). Lama: junho a outubro no norte, de dia; na primavera, com maré alta, no raso. Visita: janeiro a abril.
- Escolha: Jogar a isca na mancha velha, que ela já deixou; seguir a linha de longe para ver a próxima subida; na visita, tirar a linha da água, desligar o motor e esperar.
- Números: Baleias com aves em volta: 67% ([fonte](https://escholarship.org/content/qt9m1536w9/qt9m1536w9.pdf)); Aves a mais onde há baleia: 3,5 vezes ([fonte](https://escholarship.org/content/qt9m1536w9/qt9m1536w9.pdf)); Tempo da gaivota tridáctila em cada mancha: 6,16 min em média ([fonte](https://escholarship.org/content/qt9m1536w9/qt9m1536w9.pdf)).
- Correção da conferência: A recomendação de 91 m é dos EUA e não vale para a visita no México. A norma mexicana descreve justamente a cena da baleia que vem ver o barco.

**Belugas trocam de pele no raso e vêm conversar com o casco** (`beluga-banho-de-pele`)

Com a maré subindo, dezenas de costas brancas entram na boca do rio. Elas se esfregam no cascalho para soltar a pele velha, viram de barriga e sopram bolhas. As mais curiosas vêm até o barco, estalam, apitam e se esfregam no casco. Na vazante o grupo sai; às vezes uma fica numa poça. O que fica: pedaços de pele clara na água e, se alguém ficou, a espera pela próxima maré.

- Sinal antes: O barulho vem antes: apitos e gorjeios, como mata cheia de passarinho. Depois manchas claras que acendem e apagam debaixo d'água, e linhas de bolha.
- Onde e quando: Rio Churchill, na Baía de Hudson, e Cunningham Inlet, no Canadá. Lugar 15. Julho e agosto, de dia, na enchente; a vazante traz a segunda parte.
- Escolha: Desligar o motor e deixar que venham; recolher para não prender ninguém; se uma ficar na poça, afastar o barco e esperar a maré, ou ir embora antes que o próprio barco encalhe.
- Números: Crescimento da pele na troca: cerca de 100 vezes mais rápido ([fonte](https://www.adfg.alaska.gov/static/education/wns/beluga_whale.pdf)); Belugas no rio Churchill ao mesmo tempo: até 4.000 ([fonte](https://www.cbc.ca/lite/story/1.7339894)); Tamanho da viagem do grupo da Baía de Hudson: 800 km ([fonte](https://globalnews.ca/news/2134083/beluga-whales-800-kilometer-journey-live-streamed-online/)).

**A franca-do-Norte: restam menos de 400** (`franca-do-norte-rara`)

Um sopro em V, um dorso sem barbatana e nada mais. É uma das baleias mais raras do mundo, e a regra é clara: quem está perto tem de sair, devagar. Às vezes ela arrasta uma corda. O que fica: a marca no mapa de onde ela passou e, se havia corda, uma equipe que chega pelo rádio.

- Sinal antes: Sopro largo, em V, baixo e demorado, com mar calmo. No hidrofone, um estampido seco, como tiro, vindo de um grupo. É difícil de ver: muita gente que bate numa delas nunca a viu.
- Onde e quando: Costa leste dos EUA e do Canadá. Lugar 14. Primavera a outono no norte; estampidos mais fortes de agosto a novembro. De dia.
- Escolha: Cortar a linha e sair já, ou acabar a briga primeiro; com corda presa nela: marcar a posição, chamar no rádio e acompanhar de longe até alguém chegar, ou seguir a pescaria.
- Números: Distância mínima por lei nos EUA: 457 m (500 jardas) ([fonte](https://www.fisheries.noaa.gov/species/north-atlantic-right-whale)); Quantas havia no começo de 2025: 382 (11 para mais ou para menos) ([fonte](https://www.fisheries.noaa.gov/species/north-atlantic-right-whale)); Quantas já se enroscaram em equipamento de pesca: mais de 85% ([fonte](https://www.fisheries.noaa.gov/species/north-atlantic-right-whale)).

**Narvais cruzam os dentes e tonteiam o peixe** (`narval-dentes-e-peixe`)

Entre as placas, duas presas compridas sobem retas e se cruzam no ar, devagar, como quem compara tamanho. Perto dali outro narval persegue um cardume no raso e toca o peixe com a ponta da presa. Gaivotas descem para roubar. O que fica: peixe assustado junto da superfície e as gaivotas mostrando o lugar.

- Sinal antes: Respirações curtas e fracas entre as placas, sem barbatana. Gaivotas-brancas girando baixo sobre água aberta. Pontas finas que somem quando o motor liga.
- Onde e quando: Baías do Ártico canadense (Creswell Bay, em Nunavut). Lugar 15. Julho a setembro, de dia; o vídeo do estudo é de agosto.
- Escolha: Desligar o motor e remar, ou perder a cena; lançar na borda do cardume quando eles saem; ou só olhar.
- Números: Quantos cruzam as presas: dois ou mais ao mesmo tempo ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2025.1518605/full)); Toques de um narval no mesmo peixe: 12 ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2025.1518605/full)); Tempo de uma volta inteira atrás do peixe: menos de 3 s ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2025.1518605/full)).

### Golfinhos, aves e tartarugas

**O boto avisa a hora de jogar** (`boto-avisa-a-hora`) · no jogo: O boto que avisa a hora

Nos canais do Sul do Brasil, o boto empurra um cardume de tainha para a margem ou para o barco parado. Quando o peixe está ao alcance, ele faz um gesto combinado e some no fundo. Quem joga naquele instante pega. O boto aproveita o cardume desmanchado e fica com a parte dele. Pelo vídeo do estudo de Laguna: aos 6 s o boto empurra o peixe, aos 7 s dá o sinal, aos 9 s a rede cai, aos 20 s ele começa a caçar perto dela e aos 35 s ela é recolhida.

- Sinal antes: Primeiro, um dorso cruza devagar, sempre na mesma linha, vindo do fundo para o raso, e a água à frente dele fica arrepiada de peixe miúdo.
- Onde e quando: Laguna (SC) e barra do rio Tramandaí (RS). No jogo: 7, em canal ou barra abrigada. Em 0 e 1 (Paranaguá) essa parceria NÃO é registrada: lá o bicho certo é o boto-cinza, item seguinte. O ano todo, com auge em maio e junho. A tainha grande passa de abril/maio a julho/agosto. De dia, com água calma.
- Escolha: Bater no fundo do barco para dizer que está pronta (é o que os pescadores fazem de verdade) ou ficar quieta. Depois, segurar a jogada até o sinal ou arriscar antes. Ao pegar, dividir ou não um peixe miúdo é ideia do jogo, sem base na fonte: melhor não pôr, para não ensinar a dar comida a boto.
- Números: Chance de pegar tainha com boto presente, comparada a sem boto: 17 vezes maior, e quase 4 vezes mais tainhas ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9963516/fullTextXML)); Janela certa: tempo de reação e distância do boto nas jogadas em sincronia: 7,8 s (desvio 5,4) e 12 m (desvio 4) ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9963516/fullTextXML)); Jogada errada: tarde demais ou longe demais: 21,4 s depois do sinal, ou a 21,5 m do boto (11,7% das vezes) ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9963516/fullTextXML)).

**Boto-cinza encurrala o peixe na beira e chama os atobás** (`boto-cinza-na-beira`) · no jogo: O boto-cinza caça na beira

Um grupo pequeno de botos-cinza traz o cardume do fundo para o raso e ataca junto, encostado na praia ou no barranco. Alguns ficam parados a 1 m da terra, de tocaia, e dão o bote. Depois viram em U, voltam para a parte funda, descansam uns minutos e repetem. Atobás, biguás, fragatas e trinta-réis chegam e mergulham no mesmo lugar.

- Sinal antes: Aves que passavam reto começam a rodar no mesmo ponto. Na beira, uma nadadeira pequena parada, subindo e descendo no lugar. Depois, uma fileira de dorsos vindo do canal para a margem.
- Onde e quando: Baía de Paranaguá, Guaraqueçaba, Ilha das Peças e Cananéia. No jogo: 0 e 1, de preferência perto de Laranjeiras, Peças e Guaraqueçaba. Também cabe em 7. O ano todo, mais na maré enchente. Na Ilha das Peças, mais à tarde e mais na primavera e no inverno. Em Guaraqueçaba, mais no outono e no inverno.
- Escolha: Ir remando depressa para cima (os botos param e somem), ou largar o remo, deixar a maré levar e jogar a isca na borda do cardume, do lado do canal. Ou só olhar mãe e filhote.
- Números: Tamanho do grupo de boto-cinza no estuário de Paranaguá: média de 11,5; de 2 a 90 ([fonte](https://repositorio.unesp.br/handle/11449/26789)); Grupos com filhote no estuário de Paranaguá: 86,4% ([fonte](https://repositorio.unesp.br/handle/11449/26789)); A tocaia na beira: a cerca de 1 m da terra, por até 10 s ([fonte](https://www.scielo.br/j/bjoce/a/DTgvyddtbVj5Rv5JL9JLSzD/?lang=en&format=pdf)).

**Baleia presa em rede** (`baleia-na-rede`)

Uma jubarte jovem (ou uma franca) aparece quase parada, com cabo e boias presos à cabeça ou à cauda. Ela respira curto e a cada subida arrasta as boias. Quem não é treinado não solta: chama a equipe, fica de longe marcando o lugar e espera. A equipe chega com um bote de ataque e um barco de apoio e corta com faca na ponta de vara comprida, sem ninguém na água. O auge é a baleia arrancar livre.

- Sinal antes: Boias de pesca andando contra a corrente. Sopros muito juntos e sempre no mesmo lugar. Um cabo esticado cortando a água.
- Onde e quando: Santa Catarina, Paraná, litoral de São Paulo. No jogo: 7 com jubarte ou franca; 5 e 4 com jubarte. Fora do Brasil a ideia vale igual em 8, 12, 14 e 17, com a equipe de lá. Junho a novembro no Sul e Sudeste (temporada, estimada). A equipe só trabalha entre o nascer e o pôr do sol: se for tarde, fica para amanhã.
- Escolha: Chamar no rádio e ficar de guarda, parada e longe, sem perder a baleia de vista. Ou seguir pescando e deixar para outro. Ou pegar a faca e tentar cortar: o jogo deixa chegar perto, a cauda bate, o barco leva o tranco, o cabo some no fundo e a equipe diz que ficou mais difícil.
- Números: Quem pode soltar e como: só gente autorizada, embarcada, de dia: mergulho proibido; entre o nascer e o pôr do sol ([fonte](https://www.gov.br/icmbio/pt-br/assuntos/centros-de-pesquisa/mamiferos-aquaticos/desenredamento-de-cetaceos/PortariaMMAIBAMAICMBION3de04Janeirode2024desenredamento.pdf)); Tamanho mínimo da equipe: 2 pessoas no barco de ataque e 2 no barco de apoio ([fonte](https://www.gov.br/icmbio/pt-br/assuntos/centros-de-pesquisa/mamiferos-aquaticos/desenredamento-de-cetaceos/PortariaMMAIBAMAICMBION3de04Janeirode2024desenredamento.pdf)); Soltar sem autorização virou infração (molestar a baleia): desde 120 dias depois de janeiro de 2024 ([fonte](https://www.gov.br/icmbio/pt-br/assuntos/centros-de-pesquisa/mamiferos-aquaticos/desenredamento-de-cetaceos/PortariaMMAIBAMAICMBION3de04Janeirode2024desenredamento.pdf)).

**Limpou o peixe, vieram os albatrozes** (`aves-na-hora-de-limpar`)

Em alto-mar, basta jogar tripa ou isca velha para as aves aparecerem do nada. Primeiro uns petréis pequenos, depois os albatrozes médios e, com sorte, um gigante de 3 metros e meio de asa que passa sem bater asa nenhuma. Elas pousam na água, brigam pela sobra e tentam pegar a isca antes que ela afunde. Mais perto da costa quem vem é o atobá, que mergulha em cima da isca.

- Sinal antes: Um ponto escuro rente às ondas, sumindo e voltando, sempre a favor da ondulação. Depois dois, cinco. As aves passam para trás do barco e ficam ali, contra o vento, olhando a mão da pessoa.
- Onde e quando: Alto-mar do Sul do Brasil. No jogo: 5, 6, 7 (bem afastado da costa), 9, 16 e 17 com albatroz. Atobá em 0, 4, 5, 7 e 8. Albatroz perto do barco o ano todo no Sul, mais de junho a novembro. De dia; no fim da tarde junta mais.
- Escolha: Jogar a sobra na água agora (e ganhar o espetáculo), guardar no balde até acabar de pescar, ou jogar tudo de um lado e a isca do outro. Se uma ave pegar a isca: recolher com calma e soltar, ou cortar a linha.
- Números: Aves atrás de barco de pesca no Sul do Brasil, média por contagem no fim da tarde, junho a novembro: 8,7 pardelas-de-óculos, 2,1 albatrozes-de-nariz-amarelo e 1,7 albatroz-de-sobrancelha ([fonte](https://theses.gla.ac.uk/366/1/2008BugoniPhD.pdf)); Em quantos lances de pesca apareceu albatroz-gigante (qualquer espécie do grupo): 35,5% na primavera e verão; 44,1% no outono e inverno ([fonte](https://agenciabrasil.ebc.com.br/geral/noticia/2021-10/albatroz-gigante-esta-presente-durante-todo-o-ano-em-mares-brasileiros)); Asa do albatroz-gigante, de ponta a ponta: até 3,5 m ([fonte](https://agenciabrasil.ebc.com.br/geral/noticia/2021-10/albatroz-gigante-esta-presente-durante-todo-o-ano-em-mares-brasileiros)).

**A corrida da sardinha** (`corrida-da-sardinha`) · no jogo: A corrida da sardinha

No inverno da África do Sul uma faixa de sardinhas sobe a costa, colada na praia, e os caçadores vêm junto. Golfinhos-comuns separam um pedaço do cardume soltando bolhas e o levam para cima. Mergulhões caem do céu às centenas, tubarões cortam por dentro e, no fim, a baleia-de-Bryde sobe de boca aberta e leva um bom pedaço de uma vez. Em poucos minutos acaba, e tudo corre para o próximo ponto. Diferente da bola de sardinhas que o jogo tem: aqui é uma procissão que anda, com ordem de chegada, e a pessoa precisa seguir ou esperar.

- Sinal antes: Fila de aves voando baixo, todas para o mesmo lado. Depois uma nuvem delas parada e as primeiras caindo. Na água, golfinhos em linha saltando para a frente. Antes da baleia, o miolo do cardume sobe e a água estufa e clareia.
- Onde e quando: Costa leste da África do Sul. No jogo: 9. Junho e julho, de dia, em água fria, abaixo de 21 °C.
- Escolha: Ficar parado na frente da procissão e deixar passar em volta, ou ligar o motor devagar e tentar chegar na próxima. Jogar a isca na borda (peixe bom, menos tubarão) ou no meio (tubarão toma). Recolher tudo quando a água estufa.
- Números: Tamanho dos grupos de golfinho-comum na corrida de 2005: mediana de 400; de 50 a 3.000 ([fonte](https://mpaforum.org.za/wp-content/uploads/2016/08/DwesaC-Abundance-and-Distrib-of-Avian-and-marine-mammel-predators-ODonoghue-et-al-2010.pdf)); Mergulhões (atobás-do-cabo) comendo juntos: até 3.000 aves ([fonte](https://mpaforum.org.za/wp-content/uploads/2016/08/DwesaC-Abundance-and-Distrib-of-Avian-and-marine-mammel-predators-ODonoghue-et-al-2010.pdf)); Distância da praia onde os golfinhos comem: 5 de 6 vezes a menos de 4 km ([fonte](https://mpaforum.org.za/wp-content/uploads/2016/08/DwesaC-Abundance-and-Distrib-of-Avian-and-marine-mammel-predators-ODonoghue-et-al-2010.pdf)).
- Correção da conferência: A tabela traz 2.875 como maior grupo; 3.000 é arredondado. O atobá-pardo só teve uns poucos registros na África do Sul e Namíbia (busca: 1985, 1988, 1993, 1994). Pinte outra ave: corpo branco, pontas pretas, cabeça amarelada, ou use ave genérica. A revista diz mesmo 60 milhas por hora, mas é texto de reportagem. A página da espécie dá 40 a 86 km/h e avisa que valores maiores nunca foram medidos; um artigo achado na busca fala em 24 m/s (86 km/h). Não abri o estudo original.

**A baleia veio até você: motor em neutro** (`motor-em-neutro`)

A pessoa está quieta e a baleia chega por conta própria, curiosa, às vezes com filhote. A regra é simples: se ela entrou na distância, põe o motor em neutro e espera; só engata para ir embora quando ela estiver a pelo menos 50 m. Serve como regra comum de todas as visitas de bicho grande, não só como cena.

- Sinal antes: Dois sopros na mesma direção, o segundo mais perto. A água lisa que a cauda deixa, uma mancha redonda, aparece cada vez mais próxima. O filhote vem primeiro e a mãe logo atrás, entre ele e o barco.
- Onde e quando: No jogo a regra brasileira vale em 0, 1, 4, 5 e 7. A cena cabe em qualquer lugar com baleia; fora do Brasil a lei é outra. Julho a novembro no Brasil para jubarte e franca (temporada, estimada). De dia.
- Escolha: Neutro e mãos paradas, recolher a linha, ou seguir pescando. Com remo: afastar-se devagar. Quando ela se vai, ir atrás ou deixar.
- Números: Distância mínima com motor engrenado: jubarte e outras baleias de barbatana, cachalote e orca: 100 m ([fonte](https://www.in.gov.br/web/dou/-/portaria-conjunta-ibama/icmbio-n-4-de-7-de-agosto-de-2026-724716231)); Distância mínima da baleia-franca: 160 m ([fonte](https://www.in.gov.br/web/dou/-/portaria-conjunta-ibama/icmbio-n-4-de-7-de-agosto-de-2026-724716231)); O que fazer com o motor quando se está perto demais: neutro; engatar só para sair e com o animal a 50 m ou mais ([fonte](https://www.in.gov.br/web/dou/-/portaria-conjunta-ibama/icmbio-n-4-de-7-de-agosto-de-2026-724716231)).
- Correção da conferência: Regra certa, mas baleia grande não cabe no 1 (manguezal) e é muito improvável dentro da baía (0): ali o bicho é o boto-cinza, com a regra dos 5 nós. A alínea c proíbe chegar à deriva: no jogo, só vale se a baleia vier.

**O cheiro que vem do mar: baleia morta à deriva** (`carcaca-boiando`)

Uma baleia morta boia de barriga para cima, inchada, e solta um rastro de óleo que alisa o mar por quilômetros. Aves pousadas em cima, tubarões rodando com calma. Os maiores mandam e os pequenos esperam. É um encontro de respeito e medo, sem nada explícito: silhueta, rastro liso, vultos.

- Sinal antes: Uma faixa de mar liso e brilhante onde devia haver marola. Depois o cheiro, só para quem está a favor do vento. Depois uma ilha baixa que não está na carta, com aves em cima.
- Onde e quando: No jogo: 9 e 17 com tubarão-branco; 5, 7, 12 e 14 com outros tubarões. A baleia deve ser do lugar: Bryde ou franca em 9, jubarte em 7, fin em 14. Qualquer mês; mais provável na temporada das baleias. Qualquer hora, melhor ao amanhecer.
- Escolha: Seguir o rastro até a origem ou desviar. Chegar contra o vento (sem cheiro, com vista) ou a favor. Pescar na borda do rastro, longe do bicho, ou ir embora. Avisar no rádio, porque é perigo para barco à noite.
- Números: Comprimento do rastro de óleo de uma baleia morta perto de Nantucket: 7 a 8 milhas (uns 11 a 13 km) ([fonte](https://www.whoi.edu/oceanus/feature/big-whale-big-sharks-big-stink/)); Tubarões em volta dela, vistos do avião: cerca de 200; quase todos fugiram quando o barco chegou ([fonte](https://www.whoi.edu/oceanus/feature/big-whale-big-sharks-big-stink/)); Tubarões-brancos juntos numa carcaça na África do Sul: até 28 ([fonte](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0060797)).

**Golfinhos desenhados em luz** (`golfinhos-de-luz`)

Em noite escura, com a água cheia de plâncton que brilha, os golfinhos vêm como torpedos de luz azul. O bico e a testa ficam escuros e o corpo e o rastro acendem. Passam sob o barco, cruzam na frente da proa e, quando caçam, cada peixe que foge também risca luz. O jogo já tem a água brilhante; aqui ela vira aviso, porque mostra o que está embaixo.

- Sinal antes: A linha e o remo já fazem faísca na água. Depois, ao longe, um risco fino e reto que não é onda, e outro ao lado. Antes de chegar, o sopro no escuro.
- Onde e quando: Qualquer mar com plâncton que brilha: 0 e 1 com boto-cinza; 4, 5, 7, 8, 10, 11, 12, 13, 14 e 17 com golfinho. Só de noite, melhor sem lua. Mais em água morna e calma. Em Paranaguá, verão (ajuste do jogo).
- Escolha: Apagar a lanterna do barco para ver tudo, ou deixar acesa e perder a cena. Ficar parado ou andar devagar para eles virem à proa. Jogar a isca onde os riscos pequenos se juntam.
- Números: Quanto dura o brilho de cada célula: cerca de 100 ms ([fonte](https://latzlab.ucsd.edu/bioluminescence/dinoflagellates/dinoflagellate-bioluminescence/)); Atraso entre o toque e a luz: menos de 20 ms ([fonte](https://latzlab.ucsd.edu/bioluminescence/dinoflagellates/dinoflagellate-bioluminescence/)); Velocidade em que golfinhos filmados acendiam o corpo todo: cerca de 2 m/s ([fonte](https://latzlab.ucsd.edu/bioluminescence/plankton-bioluminescence-stimulated-by-dolphin-swimming/)).

**O mar vira golfinho** (`mar-de-golfinhos`) · no jogo: O mar de golfinhos

Uma linha branca no horizonte parece vento chegando. É um grupo enorme de golfinhos-comuns, centenas ou milhares, todos na mesma direção, saltando. Eles passam em volta do barco por minutos, em blocos de 20 ou 30, com filhotes no meio. Os últimos param na proa e brincam. Depois, silêncio.

- Sinal antes: Faixa de espuma ao longe que não segue o vento, com aves em cima. Um chiado baixo que cresce, como chuva vindo. No hidrofone os assobios chegam bem antes.
- Onde e quando: No jogo: 5, 7, 9, 10, 12, 13, 14 e 17. No Sudeste do Brasil (7) ele vive perto da costa; no Sul, mais fora. Melhor: 12 (Califórnia e Pacífico leste). Todo o ano, de dia.
- Escolha: Recolher a linha antes que cheguem, parar o motor e ficar no meio, ou sair de lado. Com eles na proa: andar reto e devagar, para brincarem, ou parar.
- Números: Tamanho dos grupos: centenas em média; às vezes milhares, até 10.000 ([fonte](https://www.fisheries.noaa.gov/species/short-beaked-common-dolphin)); Como o grupo é por dentro: blocos de 20 a 30 ([fonte](https://www.fisheries.noaa.gov/species/short-beaked-common-dolphin)); Grupos medidos de um navio na África do Sul: mediana de 400; máximo de 3.000 ([fonte](https://mpaforum.org.za/wp-content/uploads/2016/08/DwesaC-Abundance-and-Distrib-of-Avian-and-marine-mammel-predators-ODonoghue-et-al-2010.pdf)).

**Golfinhos surfando na frente da baleia** (`golfinhos-na-testa-da-baleia`)

Golfinhos se colocam na frente da cabeça da baleia e vão empurrados pela água que ela desloca, como fazem na proa de um barco. A jubarte às vezes gosta: rola, mostra a barriga, estende a nadadeira. A franca pode bater a nadadeira na água. Se há filhote, os dois lados se misturam.

- Sinal antes: Golfinhos que estavam na proa do barco largam tudo e vão juntos para um lado. Logo depois, o sopro grande naquela direção.
- Onde e quando: No jogo: 17 é o melhor (muitos registros na Austrália). Também 4, 5, 7, 12 e 14. Franca em 7, 9 e 17; fin em 14. Na passagem das baleias: julho a novembro no Brasil; junho a novembro na Austrália (temporadas, estimadas). De dia.
- Escolha: Desligar o motor e deixar passar, ou acelerar para manter os golfinhos na proa (e perder a cena). Seguir de longe ou voltar a pescar.
- Números: Encontros estudados: 199, em 17 lugares do mundo, com cerca de 1.570 golfinhos ([fonte](https://news.griffith.edu.au/2025/08/12/playtime-mostly-mutual-activity-between-dolphins-and-whales/)); Quantas vezes os golfinhos iam na cabeça da baleia: 80% ([fonte](https://www.smithsonianmag.com/smart-news/whales-and-dolphins-interact-more-often-than-scientists-thought-engaging-in-mutual-play-study-suggets-180987198/)); Quando a jubarte parece gostar: 1 em cada 3 encontros ([fonte](https://news.griffith.edu.au/2025/08/12/playtime-mostly-mutual-activity-between-dolphins-and-whales/)).

**A arribada: a noite em que o mar traz as tartarugas** (`arribada-ao-largo`)

Milhares de tartarugas-oliva se juntam na frente da praia por dias. Numa noite, como se alguém desse a ordem, começam a subir para pôr ovos. Do barco, vê-se a reunião: cabeças por todo lado, cascos encostando no casco do barco, e depois a fila andando para a praia escura.

- Sinal antes: Uma cabeça aqui, outra ali; na tarde seguinte, dezenas. A lua minguando para o quarto. Batidas ocas e leves no fundo do barco.
- Onde e quando: Ostional, na Costa Rica (Pacífico). No jogo: 12. Também existe na Índia, 11 (não pesquisei os números de lá). No Brasil (4) a espécie desova, mas sem arribada: ali só uma ou outra. O ano todo; as maiores em setembro, outubro e novembro. Começa de noite, perto do quarto minguante.
- Escolha: Recolher a linha e ficar no meio, apagado e quieto, ou ligar o motor e sair (risco de bater em casco). Com uma tartaruga na linha: trazer com calma e soltar o anzol, ou cortar bem curto.
- Números: Fêmeas numa só arribada em Ostional, o maior número estimado: 476.550 ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC8980208/)); Quanto dura uma arribada muito grande: até 7 dias de desova ([fonte](https://mail.conserveturtles.org/rvalverde/Bezy%20et%20al%202016%20Estimation%20net%20nesting%20effort%20Ostional%20arribadas.pdf)); Na época forte, quantas podem subir numa noite: mais de 100.000 (setembro a novembro) ([fonte](https://ticotimes.net/2026/09/04/ostional-arribada-one-of-largest-2026)).

**A gigante de couro no mar de águas-vivas** (`couro-e-agua-viva`)

Num trecho cheio de águas-vivas, uma tartaruga-de-couro do tamanho de uma mesa sobe com a presa ainda na boca, termina de comer na superfície, respira e desce de novo. Repete isso o dia inteiro. O casco é escuro, com quilhas e pintas claras.

- Sinal antes: Águas-vivas cada vez mais juntas passando embaixo do barco, e pedaços delas boiando. Depois, uma cabeça grande e pintada subindo sempre no mesmo rumo, a cada poucos minutos.
- Onde e quando: Canadá e Atlântico Norte: 14 é o melhor. Também 7 e 5 (Sul do Brasil, onde ela se alimenta), 12 e 9. Verão e começo do outono em 14 (agosto e setembro). De dia: ela come quase só com luz.
- Escolha: Mudar de lugar por causa das águas-vivas (é o que todo pescador faria) ou esperar para ver quem vem comer. Recolher a linha quando ela aparece. Tirar da água um saco plástico que boia ali perto.
- Números: Águas-vivas por dia (juba-de-leão, no Canadá): cerca de 261, ou 330 kg ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC3306388)); Quanto isso é do peso dela: 73% por dia (peso médio suposto de 455 kg) ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC3306388)); Tempo embaixo e tempo em cima: 3,2 min de mergulho e 2,4 min na superfície ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC3306388)).

### O que a revisão acrescentou

**As orcas viram o gigante** (`orca-e-tubarao-baleia`) · no jogo: As orcas viram o gigante

Um grupo de orcas cerca um tubarão-baleia jovem. Elas batem nele por baixo e de lado para não deixá-lo mergulhar, que é a única defesa dele, e o viram de barriga para cima. De cabeça para baixo o tubarão fica parado, como em transe. As orcas se revezam para subir e respirar. No fim tudo afunda e só ficam as aves.

- Sinal antes: Orcas nadando em círculo no mesmo ponto, sem avançar. Para quem já viu a cena antes, o outro sinal é o tubarão-baleia que filtrava calmo perto do barco e some de repente para o fundo.
- Onde e quando: Sul do Golfo da Califórnia, México. No jogo: 12 (Pacífico tropical). Os outros lugares com tubarão-baleia (4, 5, 8, 11, 13, 17) não têm registro lido por mim. Abril a junho, de dia (os quatro casos foram entre meio-dia e 16h), com mar calmo e sem ondulação.
- Escolha: Ficar parado e assistir de longe, chegar perto para fotografar (as orcas levam a caça para o fundo e a cena acaba antes) ou recolher a linha e sair, porque ali não vai morder nada por um bom tempo. O jogo não dá botão de salvar o tubarão: é caça natural.
- Números: casos documentados e período: 4 caçadas, de 2018 a 2024 ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2024.1448254/full)); meses das caçadas: abril, maio e junho ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2024.1448254/full)); tamanho da orca macho e do tubarão-baleia no primeiro caso: 8 m e 5 m, estimados ([fonte](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2024.1448254/full)).

**A mordida que não era peixe** (`tartaruga-no-anzol`) · no jogo: A mordida que não era peixe

A linha pesa e anda devagar, sem corrida e sem cabeçada. Quando a pessoa traz para perto, sobe um casco e uma cabeça larga: é uma tartaruga-cabeçuda. Ela respira alto ao lado do barco. A pessoa precisa resolver bem: afrouxar, trazer com calma, pegar com o passaguá e cortar a linha curta, ou soltar o anzol e ver o bicho ir embora.

- Sinal antes: Uma cabeça que sobe, respira e olha a isca. Ou, na linha, um peso constante que nunca corre e que alivia a cada poucos minutos, quando ela sobe para respirar. Quem aprende o sinal tira a isca da água antes.
- Onde e quando: Mar aberto do Sul e Sudeste do Brasil. No jogo: 5 (melhor) e 7 com a cabeçuda. Também 10, 14 e 17, onde a espécie existe. No 0 e no 4 o papel cabe à tartaruga-verde (sem número lido para essas duas). Qualquer mês, dia ou noite. Não achei mês certo nas fontes que li.
- Escolha: Trazer com calma e soltar bem (demora, gasta o anzol, rende fama), cortar a linha de longe (rápido, mas ela leva linha comprida) ou puxar como peixe (a linha estoura e não rende nada).
- Números: cabeçudas pegas por mil anzóis no Brasil: circular contra anzol J: 0,8 contra 1,9 ([fonte](https://www.conservationevidence.com/individual-study/10471)); cabeçudas que engoliram o anzol: circular contra J: 6% contra 25% ([fonte](https://www.conservationevidence.com/individual-study/10471)); tamanho das cabeçudas pegas no espinhel: 95,5% com menos de 70 cm de casco, em 624 registros ([fonte](https://www.gov.br/icmbio/pt-br/assuntos/centros-de-pesquisa/tartarugas-marinhas-e-biodiversidade-marinha-do-leste/Arquivos%20do%20Site/pdfs/avaliacaocaretta.pdf)).

**Os pequenos que vieram para a sua luz** (`filhotes-na-luz`) · no jogo: Os pequenos que vieram para a luz

Noite sem lua, barco fundeado perto de uma praia de desova. Aparecem pontinhos escuros na beira do clarão do barco: são dezenas de filhotes de tartaruga recém-nascidos, que deviam ir para o mar aberto e desviaram para a luz. Eles ficam rodando. Sombras maiores começam a circular por baixo. Se a pessoa apaga a luz, em um minuto eles se endireitam e somem para o largo.

- Sinal antes: Um raspar miúdo no casco e pontos que nadam sem parar, todos vindo do lado da praia, algum tempo depois do anoitecer. Quem já viu apaga a lanterna antes de juntarem muitos.
- Onde e quando: Medido em Ningaloo, oeste da Austrália (17). No Brasil há desova no Atol das Rocas e nas praias do norte do Rio de Janeiro ao Rio Grande do Norte: 4 é o lugar que mais precisa desta cena, e o norte do 7 também serve. Plausível no 8 e no 11. À noite, melhor sem lua. No 4 e no 7: novembro a maio (as fêmeas chegam em setembro e o ninho leva de 45 a 60 dias.
- Escolha: Deixar a luz acesa e pescar bem, com predador grande embaixo do barco à custa dos filhotes, ou apagar tudo e ficar no escuro vendo eles acharem o rumo. Meio-termo: cobrir a lâmpada com um pano vermelho.
- Números: filhotes que nadaram para a luz: 88% dos caminhos ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC4892457/)); a luz do teste estava num barco: 400 W, em barco de 8,25 m fundeado ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC4892457/)); velocidade do filhote nadando: 49,4 cm por segundo, em média ([fonte](https://pmc.ncbi.nlm.nih.gov/articles/PMC4892457/)).

**A roda da noite** (`roda-da-noite`) · no jogo: A roda da noite

De noite, em água funda, uns vinte golfinhos-rotadores cercam o peixe miúdo que subiu do fundo. Eles fecham a roda, sobem e descem em onda, e entram aos pares para comer. A cada cinco minutos o grupo inteiro sobe junto, ainda em círculo, dá uma única respirada e afunda de novo. Se o barco está no meio, vinte sopros estouram ao mesmo tempo no escuro, em volta da pessoa. No Caribe a versão é outra: golfinhos-pintados entram e saem do clarão da lâmpada atrás de lula e peixe-voador.

- Sinal antes: No sonar, a camada de peixe miúdo, que era um borrão espalhado, vira uma mancha redonda e densa com pontos em volta, sempre à mesma distância. No hidrofone os assobios param e ficam só estalos.
- Onde e quando: Rotador: medido em Oahu, Havaí (12), e com alimentação noturna registrada em volta de Fernando de Noronha (4, onde faz falta). Plausível no 8 e no 11. Pintado na lâmpada: Bahamas (8). Sempre fora do raso. À noite, o ano todo. Em Noronha eles saem da baía à tarde para comer no mar aberto e voltam de manhã.
- Escolha: Jogar a isca na borda da roda, onde o atum e o peixe-de-bico rondam, ou no meio, onde a linha atrapalha os golfinhos e eles desfazem tudo. Ligar o motor também desfaz. No Caribe: acender a lâmpada para juntar lula e peixe, sabendo que os golfinhos vêm comer o que ela juntou.
- Números: tamanho do grupo e aumento da densidade de peixe: 16 a 28 golfinhos, até 200 vezes ([fonte](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=ext_id:19173400&resultType=core&format=json)); ciclo de comida e subida juntos: cerca de 5 minutos ([fonte](https://www.sciencedaily.com/releases/2008/10/081021093946.htm)); pares que entram na roda: 10 pares, 15 segundos cada ([fonte](https://www.sciencedaily.com/releases/2008/10/081021093946.htm)).

**O viajante que ficou para trás** (`pinguim-cansado`) · no jogo: O viajante que ficou para trás

No inverno, um bando de pinguins-de-magalhães passa pescando: rodeiam um cardume em círculos cada vez menores e disparam para dentro dele. O bando vai embora e um fica. Se ele mergulha e pesca, está bem e não precisa de nada. Se boia baixo, torto, sem mergulhar, está fraco: a correnteza o leva para a praia. A pessoa precisa olhar e decidir qual dos dois é.

- Sinal antes: Um zurro rouco, parecido com o de um burro, vindo da água na neblina da manhã. Depois, cabecinhas pretas que somem todas juntas.
- Onde e quando: Litoral do Paraná, de Santa Catarina e de São Paulo: 7, onde o jogo já põe a espécie, e a boca do 0. Os primeiros da temporada de 2026 foram registrados na Ilha de Superagui, que está no mapa do jogo. Maio a setembro, com mais registros de julho a setembro. De manhã é ajuste do jogo; um caso no mar, em Praia Grande (SP), foi às 6h40.
- Escolha: Olhar antes de agir. Se ele mergulha e pesca: deixar em paz. Se está fraco: avisar a equipe pelo rádio com o lugar certo e ficar por perto, sem tocar, até a correnteza levá-lo à areia ou o barco da equipe chegar.
- Números: pinguins encalhados no Paraná na temporada de 2026, até 31 de julho: 198: 165 mortos e 33 vivos ([fonte](https://www.bemparana.com.br/noticias/parana/nove-pinguins-reabilitados-no-litoral-do-parana-retornam-ao-mar-mas-os-sobreviventes-sao-poucos)); meses em que chegam ao Brasil: maio a setembro ([fonte](https://www.bemparana.com.br/noticias/parana/nove-pinguins-reabilitados-no-litoral-do-parana-retornam-ao-mar-mas-os-sobreviventes-sao-poucos)); registros no Paraná em dez anos: mais de 8 mil ([fonte](https://sbtnews.sbt.com.br/noticia/brasil/turistas-inesperados-pinguins-aparecem-em-praias-do-parana-neste-inverno)).

## O que não achei

- Orca que passa de barriga para cima por baixo do barco e espia de propósito: só achei fotos e relatos soltos, nenhum número de quantas vezes, quanto tempo ou a que distância.
- Matriarca e filhote como cena à parte: achei só estudos de sobrevivência e liderança de grupos do Canadá, na busca, sem nada que se veja do barco. Dá para pôr a mãe e o filhote dentro do roubo da linha e da caça a arraias.
- Orca que encalha de propósito para pegar leão-marinho na Patagônia: existe (Península Valdés, fevereiro a abril, acerto perto de 50% segundo revista, só na busca), mas acontece na praia, e nenhum lugar do jogo mostra isso de…
- Porcentagem de peixe perdido para orcas no Brasil: o resumo do estudo de Santos diz a época e que elas preferem o espadarte, mas não traz a porcentagem. O artigo de 1998 e a dissertação de 2007 não abriram.
- Texto completo do estudo de 2026 sobre orcas e barcos de merluza-negra: o site recusou o acesso. Li só o resumo. Os 38,4% das linhas e os 20% da captura em Crozet ficaram só na busca.
- Estudo de quantas vezes a jubarte entra na bola de arenque das orcas na Noruega: só relatos de fotógrafos.
- Reserva 1, peixe-lua (mola-mola), lugar 13: cardume de 57 peixes-lua pequenos, de uns 40 cm, todos virados para o mesmo lado, seguindo albatrozes pousados, que arrancam os parasitas da pele deles.
- Reserva 2, ciclone de mantas nas Maldivas (Baía de Hanifaru, lugar 11, abril a novembro, logo depois da maré cheia): com 50 ou mais a fila fecha em roda; até 200 comem por 2 a 4 h.
- Estalo de cachalote ouvido pelo casco sem aparelho: não achei nenhum relato moderno com fonte. Um historiador diz que também não há registro dos baleeiros do século 19.
- Páginas sobre manta rebocando barco pela âncora (NPR 1999 e Ocean Navigator): deram erro ou foram redirecionadas. Só tenho o resumo da busca, por isso estão com lido=false.
- Estudo com número sobre tubarão-branco pondo a cabeça para fora d'água perto de barco: só achei texto de divulgação, sem medida.
- Pedaço de lula-gigante fresco boiando perto de cachalote que acabou de subir: há registros antigos em lista da Wikipedia, mas nenhum com número que eu tenha conseguido abrir. Não usar como fato.
- Distância medida em que o canto da jubarte se ouve pelo casco de um barco: só há relatos de gente perto do cantor.
- Velocidade e tamanho de grupo da corrida de machos em Abrolhos: os números são do Equador e de fotógrafos em Tonga e no Havaí.
- Prova de que a jubarte come sardinha perto de barco no Brasil: só hipótese para as jovens em São Paulo, e outras fontes dizem que ela não come aqui. Por isso a rede de bolhas ficou fora do Brasil.
- Estudo com tempo médio das visitas de minke-antártica a barcos: só relatos (30 minutos no da WWF) e descrições gerais.
- Número de vezes que filhotes de jubarte chegam perto de barcos por curiosidade.
- Quanto dura a pegada lisa na água e a distância entre uma e outra.
- Tempo medido da vela de cauda da franca: só um guia local que diz 'vários minutos'.
- Até onde se ouve o sopro da franca ou o ronco do elefante-marinho no ar.
- Quantos minutos dura o cruzar de presas dos narvais.
- Contagem com revisão científica de mordidas de foca-leopardo em bote inflável; só relatos e a nota de que puseram proteção.
- Foca-leopardo oferecendo pinguim a alguém dentro do barco: o caso conhecido é com um fotógrafo mergulhando, por quatro dias (National Geographic, lido). Por isso não entrou como acontecimento.
- Quanto tempo o pinguim fica no barco nos casos reais.
- AVISO IMPORTANTE, contra o pedido: a Portaria IBAMA 117/1996 (e a 24/2002) foi revogada pela Portaria Conjunta IBAMA/ICMBio nº 4, de 7/8/2026. Li o texto no Diário Oficial (in.gov.br).
- Texto da Portaria Conjunta nº 6/2026, que um site diz ter alterado a nº 4. Conferir antes de citar a lei na tela.
- Fonte séria de atobá pousando na vara ou no barco no Brasil. Só há relato de pescador; tratei como detalhe dentro do item das aves.
- Pinguim-de-magalhães em viagem visto de um barco: não achei tamanho de grupo, velocidade nem mergulho em texto que eu tenha aberto.
- Tamanho de grupo do golfinho-comum medido no Brasil.
- Duração das cenas de golfinho na cabeça da baleia, e distância a que se ouve um grupo grande chegando.
