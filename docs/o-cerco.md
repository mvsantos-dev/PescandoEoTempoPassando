# O Cerco (`o-cerco`)

O maior acontecimento do jogo e o único feito para dar medo. Uma noite de mar aberto, 280 segundos. Código: `colosso.js` (a história), `colosso3d.js` (o corpo), `noite.js` (a noite), `FP.queda` (a água que some) e `SND.bicho` (os sons).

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
| segundo reflexo: distância da borda | 5 | 5 | 6 | 8 | 8,5 |
| roda: braços | 8, volta toda | 8 | 8 | 5, meia volta | 5, meia volta |
| roda: raio aberta / fechada | 7 / 4,3 | 7,5 / 4,8 | 9 / 5,8 | 12 / 9,5 | 20 / 17 |
| cava: fundura / raio | 2,4 / 7 | 2,6 / 8 | 3 / 10 | 3,8 / 16 | 4,6 / 36 |
| parede de pele acima do mar, do lado dele / do outro | 5 / 1,9 | 5 / 1 | 5,5 / 1,2 | 5 / não tem | 6 / não tem |
| teia entre os braços, acima do mar | 2,7 | 2,7 | 3,1 | 3,2 | 4 |
| boca: distância da borda | 1,7 | 1,8 | 2,2 | 4 | 8 |
| de pé, longe: distância / altura | 20 / 9 | 20 / 9 | 23 / 11 | 29 / 13 | 36 / 15 |
| olho ao lado: distância da borda / altura | 1,7 / 1 | 1,7 / 1,5 | 2 / 2,2 | 2,3 / 3 | 3,6 / 6 |
| maior onda com que a cena corre | 0,2 | 0,5 | 0,7 | 1,1 | 1,6 |

Nos barcos de borda alta a pessoa é levada devagar até a borda aos 86 s, fica lá para ver o reflexo e a boca, e volta sozinha aos 276 s. No leme ou com peixe na linha, só vai quando a água some. No navio ela para entre dois paus da grade, e antes disso, dos 21 aos 40 s, vai à borda do outro lado ver o cachalote. É a mesma caminhada que a pesca já faz quando o peixe está embaixo do casco.

## Segundo a segundo

O lado dele é decidido no segundo 0 e fica até o fim: o lado para onde a pessoa olha; se ela olha para a proa ou a popa, o lado da Lua. O relógio espera a pessoa olhar em três lugares (92, 220 e 235), até 5 s cada. Com peixe na linha, ele espera até 75 s antes de o barco parar. Tudo o que assusta nasce onde ela olha ou a menos de 25 graus disso, menos os braços de pé, que nascem sempre fora da vista.

**Noite boa, 0 a 62**
- 0: névoa baixa com a Lua atrás, e uma pedra pequena na frente dela. As estrelas somem.
- 12 a 40: um cachalote, quieto, cruza a proa e para do outro lado do barco. O barco fica no meio. A onda dele encosta no casco. Aos 36 ele afunda reto.
- 44 a 60: os sons do mundo saem um por vez: vento, marola, água no casco, madeira. Ficam a chama do lampião e um pingo da vara a cada 7 s.

**O que não mexe, 62 a 122**
- 62: o barco para. A água anda, ele não. Remo e motor funcionam, e nada sai do lugar.
- 70 e 76: toques embaixo do casco. Quem tem sonar vê o fundo subir até perto do barco.
- 80 a 108: a pedra desce, 16 cm por segundo.
- 92: do lado dele, na água, há um segundo reflexo do lampião. O verdadeiro treme; este não. Aos 98 pisca. Aos 101 vem para perto. Aos 105 apaga.
- 110: a névoa clareia. Não há mais pedra.

**Nada, 122 a 148**
- Vinte e seis segundos de água parada. O pingo dos 140 não cai.

**O cerco, 148 a 206**
- 148: um pingo atrás da pessoa, no alto. Quem se vira acha um braço de pé, grosso como tronco, que já estava lá. A cada vez que ela olha para outro lado há mais um.
- 166: a roda fecha. 170: tudo para. 172: o barco sobe sem onda.
- 177: a água vai embora e o barco cai (3,3 m no bote; 6,5 m no navio). Entre os braços aparece pele. O céu fica só lá em cima.
- 180: a última água escorre e mostra a boca ao lado do casco. Aos 184 ela abre e fecha.
- 185 a 198: uma ponta passa por cima da borda, toca o lampião, toca o balde e para a uns 40 cm da pessoa. A boca abre outra vez.
- 201: a água volta.

**Ele, 206 a 248**
- 220: relâmpago mudo. Ele está de pé na frente da névoa, inteiro. Aos 223, outro clarão: está tombado para cá. Depois desce reto, sem onda.
- 232: ele sobe ao lado do barco e segura na borda com dois braços. O barco inclina para ele.
- 235: a pálpebra abre. A pupila fecha até virar um risco deitado, com o ponto do lampião em cima. O olho segue a cabeça da pessoa com meio segundo de atraso; se algo se mexe no barco, vai para lá e volta.

**O lugar onde ele estava, 248 a 280**
- 248: o barco sobe com ele ao lado. 254: tudo para. 255: o olho fecha, e ele some num puxão. Onde estava, não há água, e o barco cai no buraco.
- 260: o mar fecha. 263: a noite comum volta, com os sons na ordem contrária.
- Por dentro da borda e no piso, ao pé dela, ficam marcas redondas de ventosa até o fim da pescaria.
- Se houver peixe na linha quando ele encosta (229), o peixe se solta.

### De dentro da cabine ou da ponte

Vê-se pelo vidro, e tudo vem do lado que tem janela. O vidro seca a partir dos 80 s. A ponta do braço apalpa o vidro em vez do rosto. De pé (220), ele fica longe o bastante para caber inteiro na janela. Na borda (230), o olho fica na altura de quem olha, no meio da janela; aos 243 o fôlego dele embaça esse vidro por fora, e é assim que ele some da vista.

### A tela

Dos 40 aos 270 s o placar, os botões e o painel do sonar quase se apagam. Continuam funcionando e voltam ao passar por cima. Dos 122 aos 262 s a tecla E só oferece o que é do cerco, o lampião, os remos e o leme.

## O que a pessoa muda

Nada disso é explicado. Os três finais pagam igual, nada quebra e nada comprado se perde.

| Ela faz | O que acontece |
|---|---|
| fica parada | a ponta espera e volta; o olho fica nela |
| apaga o lampião | a ponta apalpa o vidro e vai embora mais cedo; a boca passa a ser só som |
| rema, liga o motor ou bate (`Bater com o remo`, `Bater com o gancho`) | no funil, as pontas se fecham por cima e o barco escorrega para a boca; ao lado dele, o olho fecha e a borda desce mais 3 graus |
| larga um peixe (`Largar um peixe`, o mais barato do balde) | a ponta leva, e a boca abre fora de hora |
| corta a linha (`Cortar a linha`), com isca na água antes da queda | a isca volta e a linha não vai junto |

- **`olhou`** (bit 1): não fez nada, ou só apagou a luz. Aos 268, já com a água lisa, um reflexo acende e não treme. Ele não tinha ido embora.
- **`apertou`** (bit 2): mexeu ou bateu. A marca na madeira sai arrastada. Aos 272, um toque do lado oposto, e o barco anda dois metros sozinho.
- **`comeu`** (bit 4): largou peixe. Nada aos 268. De 4 a 6 minutos depois, já pescando, dois toques embaixo do barco, uma vez só.

## Quando vem

Fora da fila dos outros grandes encontros (`longo:1`). Uma chance por noite, tirada da semente do mundo: 4%, ou 12% depois de 8 noites sem vir, e nunca duas vezes em 6 horas jogadas. Só de noite, com mais de 200 m de água, vento até 9 m/s, sem tempestade, com 25 peixes ou mais já pescados e com as mãos livres. No teste isso dá uma vez a cada 6 ou 7 horas de mar fundo.

Quem quer ver sem esperar abre **O Cerco** nas cenas prontas do Boletim.

## Ajustes da pessoa

- **Bichos grandes longe** (`S.bl`): nunca vem no jogo comum. Aberta pelo Boletim, a cena corre sem toque, reflexo, roda, parede, ponta nem olho; ficam a pedra que some, o barco que para, o silêncio, as duas quedas a 15% e um vulto a 110 m.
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
