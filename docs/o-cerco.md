# O Cerco (`o-cerco`)

O maior acontecimento do jogo e o único feito para dar medo. Uma noite de mar aberto, 249 segundos, mais os quase 4 em que o vulto fica parado. Código: `colosso.js` (a história), `colosso3d.js` (o corpo), `noite.js` (a noite), `FP.queda` (a água que some) e `SND.bicho` (os sons).

**Nome.** Pesca de cerco é a rede que dá a volta no cardume e fecha por baixo. Aqui o cardume é o barco. O título não entrega nada antes da hora.

**Uma frase.** A pedra que estava ali desde o começo era ele, e quando a água desceu o barco já estava dentro.

**Regra do bicho, nunca dita.** O que se mexe, ele segue. Antes de cada queda, tudo nele para por 2 segundos. É lento o tempo todo e rápido uma vez só, na saída. Ele não tem luz nenhuma: só devolve a do lampião, a da Lua e a do relâmpago.

## O que é verdade e o que é do jogo

| Verdade, com fonte | Suposição | Invenção do jogo |
|---|---|---|
| *Nanaimoteuthis* viveu de 86 a 72 milhões de anos atrás, no Cretáceo. Só se conhecem os bicos. Pelo tamanho deles, um cálculo de 2026 dá de 6,6 a 18,6 m [1] | que o corpo se lesse como lula, com teia entre os braços: vem dos parentes vivos | que haja um vivo, e que ele passe dos 18,6 m nos barcos maiores |
| Há cientista que contesta o tamanho, e chama o número de extremo [2] | | o bico, o olho de 85 cm e as ventosas de 14 cm |
| Das mesmas rochas saiu *Haboroteuthis*, uma lula de mandíbula maior que a de uma lula-gigante medida [3] | | juntar ganchos de lula com teia de polvo |
| Teia entre os braços, pálpebra de pele, pupila deitada que fica paralela ao horizonte, pele que vira pedra e gancho em bainha existem em cefalópodes vivos [4 a 8] | | que ele se faça de pedra por horas ao lado de um barco |
| Lula se junta na sombra embaixo do barco iluminado [9] | | que ele cace assim |
| O maior olho medido em lula-gigante tem perto de 27 cm; a maior ventosa, 5,2 cm [10, 11] | | os nossos são três vezes maiores |

O cartão do álbum diz isso em quatro frases. Fora dele não há texto nenhum na cena.

## Medidas por barco

Metros. Moram em `MED`, no `colosso3d.js`, e só se leem por `COLOSSO3D.med(barco)`, que escolhe a coluna pelo **comprimento do casco** (`porte`, em `oceano.js`). Barco novo entra sozinho na coluna mais parecida. São ajuste do jogo.

| | bote 4,2 m | voadeira 5,4 m | lancha 7,6 m | traineira 13,9 m | navio 37,5 m |
|---|---|---|---|---|---|
| comprimento dele | 18 | 18 | 22 | 26 | 30 |
| pedra: distância / altura | 46 / 4,5 | 46 / 4,5 | 54 / 5,5 | 64 / 6,5 | 78 / 7,5 |
| primeiro olho: distância da borda | 1,6 | 1,7 | 2 | 2,7 | 5,6 |
| roda: braços | 8, volta toda | 8 | 8 | 8 | 8, com um vão sem teia atrás da casa |
| roda: raio aberta / fechada | 7 / 4,3 | 7,5 / 4,8 | 9 / 5,8 | 12 / 9,5 | 20 / 17 |
| cava: fundura / raio | 2,4 / 7 | 2,6 / 8 | 3 / 10 | 3,8 / 16 | 4,6 / 36 |
| parede de pele acima do mar, do lado dele / do outro | 5 / 1,9 | 5 / 1 | 5,5 / 1,2 | 6,6 / 5,4 | 9,5 / 9,2 |
| teia entre os braços, acima do mar | 2,7 | 2,7 | 3,1 | 4,4 | 7,4 |
| boca: distância da borda | 1,7 | 1,8 | 2,1 | 2,9 | 8,2 |
| de pé, longe: distância / altura | 18 / 10 | 18 / 10 | 21 / 12 | 26 / 14,2 | 33 / 16,5 |
| olho ao lado: distância da borda / altura | 1,2 / 1,05 | 1,2 / 1,55 | 1,4 / 2,2 | 1,6 / 3 | 2,2 / 6 |
| maior onda com que a cena corre | 0,2 | 0,5 | 0,7 | 1,1 | 1,6 |

Nos barcos de borda alta a pessoa vai duas vezes até a borda, devagar: dos 18 aos 40 s, para ver o cachalote, e a partir dos 66 s, para ver o reflexo e a boca; volta sozinha aos 233 s. No leme ou com peixe na linha, só vai quando a água some. É a mesma caminhada que a pesca já faz quando o peixe está embaixo do casco. No navio ela para entre dois paus da grade e, até os 89 s, ainda se debruça 42 cm por cima do corrimão: assim o cachalote e o primeiro olho aparecem inteiros por cima dele, e não entre os paus. Ela sai cedo de propósito: o lugar do olho se escolhe de onde ela está aos 74 s.

**A roda** (`VOLTA`, no `colosso3d.js`) diz, por barco, o rumo de cada braço a partir da proa e quanto ele fica mais perto ou mais longe que o raio da tabela. Os braços do lado de lá ficam mais colados na traineira e no navio, e nenhum entra no casco: a menor folga é 32 cm, e `testes/colosso.js` confere. O vão sem teia do navio fica onde a casa tapa.

**O jeito de cada braço** (`JEITO`): oito formas, uma por braço, com nove números cada: quanto a ponta enrola quando está mais aberta, para que lado torce, grossura, altura, torção devagar, quanto obedece à dobra pedida, quanto enrola a mais quando se fecha, em quantos segundos abre e fecha, e em que plano a volta se vê. Nenhum número de tempo se repete, e por isso cada ponta fecha na sua hora: de 12 a 19 s para abrir e fechar no bote, e mais devagar quanto maior o braço. A ponta mais rápida anda um terço da altura do braço por segundo. De todo esticada ela nunca fica: lisa e em pé, virava um chifre. De lado é que se vê a volta, então quase todas ficam de lado para o barco e para a mesma mão; duas vizinhas viradas uma para a outra pareciam um par de chifres. A ponta acaba com 2 cm no bote. No aviso de silêncio (`quieto`) elas param no meio do movimento. As ventosas têm anel escuro e tamanho, tom e borda sorteados uma a uma; de lado o copo escurece, senão virava uma lasca clara solta embaixo do braço.

**A água no pé** de cada braço é uma marca do mar (`SIN.PE`, `sinais.js`), uma por braço, que o acompanha: lambe a pele um palmo acima da linha d'água, em fios e pontos, e sai em marolas fracas. Dentro do buraco, onde não chega céu, ela se apaga.

**A pele de perto** tem caroços de dois ou três pontos com a beira torta (`caroco`), um pouco mais claros em cima e mais escuros embaixo do que a pele em volta. Um ponto só, claro com o vizinho preto, parecia defeito da imagem.

## Segundo a segundo

O lado dele é o lado para onde a pessoa olha; se ela olha para a proa ou a popa, o lado da Lua. Nos três barcos pequenos ele se decide de novo a cada coisa que aparece (reflexo, boca, olho), porque a pessoa pode ter se virado; na traineira e no navio vale o dos 66 s, quando ela vai à borda. O relógio espera a pessoa olhar em três lugares (76, 181 e 195), até 5 s cada. Aos 184 ele para por 3,7 s sem esperar ninguém (`PARA`), com o vulto na frente da névoa. Com peixe na linha, ele espera até 75 s antes de o barco parar.

Tudo o que se tem de ver nasce um pouco à esquerda do olhar, no ponto mais perto em que cabe sem tocar o casco (`posto`): à direita fica a vara. Só os braços de pé nascem fora da vista.

**Noite boa, 0 a 50**
- 0: um fio de névoa se junta no rumo da Lua (`FP.fio`). Aos 3,6 a pedra nasce atrás dele, já do tamanho certo, e dos 5 aos 12 o fio vai embora de lado: quando se vê a pedra, ela já estava lá. Quem não está olhando para lá não precisa de fio.
- 2 a 12: névoa baixa com a Lua atrás, e a pedra pequena na frente dela. As estrelas somem. Em Lua nova a névoa fica com metade da luz.
- 12 a 40: um cachalote, quieto, vem reto do rumo da pedra, passa raspando o casco por fora e para na frente de quem olha. No navio passa 1,5 m mais longe, para a amurada não tapar o corpo. A onda dele encosta no barco. Aos 36 ele afunda reto. Ele nunca vira ao lado do barco: a cauda entraria no costado.
- 40 a 50: os sons do mundo saem um por vez: vento, marola, água no casco, madeira. Ficam a chama do lampião e um pingo da vara a cada 7 s.

**O que não mexe, 50 a 91**
- 50: o barco para. A água anda, ele não. Remo e motor funcionam, e nada sai do lugar.
- 57 e 62: toques embaixo do casco. Quem tem sonar vê o fundo subir até perto do barco.
- 64 a 85: a pedra desce, 20 cm por segundo.
- 74: na água, perto, um pedaço de testa molhada com um olho quase fechado, e um segundo reflexo do lampião dentro. O verdadeiro treme; este não. A beirada da testa é torta e a água escorre dela. Aos 78,6 pisca e abre inteiro, uma vez só: vê-se a íris e a pupila deitada. Aos 82 vem para perto. Aos 86 fecha, e menos de um segundo depois afunda, com um anel na água. Nasce no ponto mais perto que a borda e a grade não tapam (`mirante`).

**Nada, 91 a 112**
- Vinte e um segundos de água parada. A névoa clareia e já não há pedra. O último pingo cai aos 98; o dos 105 não.

**O cerco, 112 a 167**
- 112: um pingo atrás da pessoa, no alto. Quem se vira acha um braço de pé, grosso como tronco, que já estava lá. A cada vez que ela olha para outro lado há mais um.
- 113: quem ajuda a bordo para o que fazia, recua, agacha e olha para cima, para o braço mais perto (`BORDO.assusta`). Fica assim até os 172, e outra vez dos 182 aos 217. Depois se levanta e volta ao que fazia.
- 127: a roda fecha. 131: tudo para. 133: o barco sobe sem onda.
- 138: a água vai embora e o barco cai (2,4 m de cova no bote; 4,6 m no navio). Entre os braços aparece pele. O céu fica só lá em cima.
- 137 a 140: a luz de dentro do barco engasga três vezes, esfria e morre, enquanto a parede sobe (`FP.cabine`). As janelas da cabine e da ponte ficam pretas; quem está lá dentro fica no escuro, e o que se vê é o lado de fora. Nunca há mais de três piscadas num segundo, e com Clarões baixo ou Sustos em 0 ela só desce. O lampião e a luz do mastro continuam: é com eles que se vê o bicho.
- 141: a última água escorre e mostra a boca ao lado do casco. Aos 145 ela abre, e aos 147 fecha.
- 144 a 158: um braço passa por cima da borda, toca o lampião, toca o balde e para a uns 40 cm da pessoa. Aos 154 a boca abre outra vez.
- 160: tudo para. 162: a água volta.

**Ele, 167 a 205**
- 181: relâmpago mudo, dois golpes de luz que acendem o céu inteiro. As faixas de névoa rentes ao mar ficam da cor da névoa acesa e quase somem: antes saíam três vezes mais claras, e o horizonte virava uma tarja branca. Ele está de pé na frente da névoa, preto, com alguns braços soltos em volta. Aos 184 a cena inteira para por 3,7 s, com ele imóvel. Só então tomba para cá. Depois desce reto, sem onda.
- 191: a cabeça sobe ao lado do barco e segura na borda com dois braços. O barco inclina para ele.
- 195: a pálpebra abre. A pupila fecha até virar um risco deitado, com o ponto do lampião em cima. O olho segue a cabeça da pessoa com meio segundo de atraso; se algo se mexe no barco, vai para lá e volta.
- 198: ele se ergue e vem por cima da borda. 201: respira.

**O lugar onde ele estava, 205 a 249**
- 205: o barco sobe com ele ao lado. 211: tudo para. 212: o olho fecha, e ele some num puxão, com a água se fechando em cima da ponta enrugada. Onde estava, não há água, e o barco cai no buraco. A beirada do buraco pega um pouco de luar, e a água desce dela em fios claros (`luar` em `FP.queda`); o meio continua preto.
- 217: o mar fecha. 220: a noite comum começa a voltar, com os sons na ordem contrária: madeira, casco (223), mar (227) e vento (234).
- 230: a cor volta devagar, em 15 s, com um resto de névoa no horizonte, que sai dos 238 aos 248. O mar e o vento crescem junto. O placar e os botões voltam por último, a partir dos 244.
- 234: a luz da cabine pega na segunda tentativa.
- Por dentro da borda e no piso, ao pé dela, ficam marcas redondas de ventosa até o fim da pescaria.
- Se houver linha na água na primeira subida, ele a corta; peixe na linha quando ele encosta (191) se solta.

### De dentro da cabine ou da ponte

Vê-se pelo vidro, e tudo vem do lado que tem janela. O vidro seca a partir dos 60 s. A ponta do braço apalpa o vidro em vez do rosto. De pé (181), ele fica longe o bastante para caber inteiro na janela. Na borda (191), o olho fica na altura de quem olha, no meio da janela; aos 201 o fôlego dele embaça esse vidro por fora, e é assim que ele some da vista.

### A tela

Dos 30 aos 244 s o placar, os botões e o painel do sonar somem quase de todo. Continuam funcionando e voltam ao passar por cima. Os painéis voltam em 4 s, depois da cor. Dos 91 aos 219 s a tecla E só oferece o que é do cerco, o lampião, os remos e o leme. O letreiro dela é escuro e pequeno, e só aparece dos 149 aos 159 s: a tecla vale desde os 146. Ao lado do olho não há letreiro nem mira; quem apertar E, bate. No toque o letreiro continua, porque é o botão.

## O que a pessoa muda

Nada disso é explicado. Os três finais pagam igual, nada quebra e nada comprado se perde.

| Ela faz | O que acontece |
|---|---|
| fica parada | a ponta espera e volta; o olho fica nela |
| apaga o lampião | a ponta apalpa o vidro e vai embora mais cedo; a boca passa a ser só som |
| rema ou liga o motor | no funil, as pontas se fecham por cima e o barco escorrega meio metro para a boca; ao lado dele, o olho fecha e a borda desce mais 3 graus |
| bate (`Bater com o remo`, `Bater com o gancho`) | o braço atingido encolhe na hora e tudo para. Um segundo e meio de nada. Depois vem a mesma resposta, maior: a boca abre inteira, e o barco escorrega quase um metro para ela |
| larga um peixe (`Largar um peixe`, o mais barato do balde) | a ponta leva, e a boca abre fora de hora |
| corta a linha (`Cortar a linha`), com isca na água antes da queda | a isca volta e a linha não vai junto |

- **`olhou`** (bit 1): não fez nada, ou só apagou a luz. Aos 225, já com a água lisa, um reflexo acende e não treme. Ele não tinha ido embora.
- **`apertou`** (bit 2): mexeu ou bateu. A marca na madeira sai arrastada. Aos 229, um toque do lado oposto, e o barco anda dois metros sozinho.
- **`comeu`** (bit 4): largou peixe. Nada aos 225. De 4 a 6 minutos depois, já pescando, dois toques embaixo do barco, uma vez só.

## Quando vem

Fora da fila dos outros grandes encontros (`longo:1`). Uma chance por noite, tirada da semente do mundo: 4%, ou 12% depois de 8 noites sem vir, e nunca duas vezes em 6 horas jogadas. Só das 20h às 2h, para nunca amanhecer no meio, com mais de 200 m de água, vento até 9 m/s, sem tempestade, com 25 peixes ou mais já pescados e com as mãos livres. No teste isso dá uma vez a cada 6 ou 7 horas de mar fundo.

Quem quer ver sem esperar abre **O Cerco** nas cenas prontas do Boletim.

## Ajustes da pessoa

- **Bichos grandes longe** (`S.bl`): nunca vem no jogo comum. Aberta pelo Boletim, a cena corre sem toque, reflexo, roda, parede, ponta nem olho; ficam a pedra que some, o barco que para, o silêncio, as duas quedas a 15% e um vulto a 110 m. Ligada no meio da cena, tudo o que está perto afunda na hora.
- **Sustos** (`S.susto`) em 0: pingo e baque pela metade, o relâmpago vira névoa que clareia devagar e as pontas não fecham o céu.
- **Clarões** (`S.clarao`) baixo: relâmpago trocado pela mesma névoa.
- **Balanço** (`S.sway`) e horizonte firme (`S.hor`): encolhem a queda, e a parede sobe para compensar.
- **Legendas** (`S.leg`): só duas na cena inteira, com seta.

## Fontes

1. Ikegami e outros, *Science*, 23/04/2026: https://gwern.net/doc/biology/2026-ikegami.pdf
2. Críticas ao tamanho: https://www.nationalgeographic.com/science/article/cretaceous-kraken-giant-octopus
3. *Haboroteuthis*: https://www.app.pan.pl/archive/published/app60/app000522013.pdf
4. Teia, na lula-vampiro: https://tolweb.org/Vampyroteuthidae/20084
5. Pálpebra sem córnea: https://sicb.org/?p=27080
6. Pupila deitada: https://ui.adsabs.harvard.edu/abs/1984RSPTB.306..159B/abstract
7. Pele que vira pedra: https://pmc.ncbi.nlm.nih.gov/articles/PMC6059360
8. Ganchos da lula-colossal: https://blog.tepapa.govt.nz/2008/07/17/hooks-suckers/
9. Lula na sombra do barco iluminado: https://www.jstage.jst.go.jp/article/suisan/77/1/77_1_53/_article
10. Olho de lula-gigante (li só o resumo): https://ui.adsabs.harvard.edu/abs/2012CBio...22..683N
11. Ventosas e marcas em cachalote (li só o resumo): https://repository.si.edu/bitstream/handle/10088/11334/iz_roper_1982.pdf
12. Cachalote que descansa parado: https://research-portal.st-andrews.ac.uk/en/publications/stereotypical-resting-behavior-of-the-sperm-whale/

Sobre medo, usadas para escolher o que mostrar e o que calar: suspense e surpresa em Hitchcock (https://www.futilitycloset.com/2023/12/20/hitchcocks-bomb-theory/), o silêncio como som (https://www.motionpictures.org/2018/04/the-a-quiet-place-sound-design-that-makes-audiences-afraid-of-their-own-noise/) e o monstro que o jogador imagina (https://gamedeveloper.com/design/the-tricky-design-problem-of-i-soma-i-s-memorable-monsters). Nenhuma obra foi copiada.
