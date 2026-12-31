# Item 6: o sonar em níveis

Pedido: "o sonar começamos sem mas podemos comprar um depois com upgrades e começa com um básico até chegar em um super tecnológico".

Marcas usadas aqui: **[fonte]** li a página; **[resumo]** vi só o resumo da busca, a página não abriu; **[ajuste]** é ajuste do jogo; **[conta]** é conta minha. Nada aqui foi posto no jogo ainda.

Maquete das telas, feita com as formas de verdade de `relevo.js`: `gra/sonar-conta/telas.png` (script `telas.js`, ao lado). Em cima: luz giratória, papel, colorida, lados. Embaixo: lupa do fundo, ao vivo, fundo em 3D.

## 1. A ideia em uma tabela

Começa sem sonar. São seis aparelhos. Cada um mostra uma coisa que o anterior não mostra, e quem compra o de cima continua com as telas de baixo.

| `S.sn` | Aparelho | Preço | Com troca* | O que é novo | O que falta |
|---|---|---|---|---|---|
| 0 | nenhum | 0 | 0 | água, aves e som, como hoje | tudo |
| 1 | Luz giratória | 280 | 280 | **o agora**: a isca descendo e o que chega nela | não guarda nada |
| 2 | Sonda de papel | 750 | 610 | **a memória**: o risco fica no papel | não separa duro de mole pela cor |
| 3 | Sonda colorida (a de hoje) | 1.200 | 825 | **a dureza e o lado**: cor, dois feixes, rastro | peixe colado no fundo vira fundo |
| 4 | Sonda de imagem | 4.200 | 3.600 | **a forma**: casco inteiro numa passada, com sombra | só andando reto; não mede fundura para o lado |
| 5 | Sonda ao vivo | 12.000 | 9.900 | **o movimento**: peixe virando, seguindo, recusando | alcança 30 m; não guarda |
| 6 | Sonda de fundo em 3D | 38.000 | 32.000 | **o mapa**: o relevo nasce atrás do barco e fica na carta | não diz o que é, nem se o peixe quer comer |

*O aparelho velho vale metade do preço dele na troca. Pode pular nível. Subindo um por um: 47.215 moedas no total [conta].

### Por que esses preços [ajuste, conferidos com a economia medida]
Moedas por minuto do jogador mediano vendendo, em `gra/eco.txt`: baía de bote 28, rio de voadeira 73, costa 172, recife 240, Alto-mar de traineira 822, Fossa 2.607. O teste mostra uma compra a cada 26 ou 27 minutos, uma por volta ao porto.

| Nível | Onde se junta | Minutos de pesca |
|---|---|---|
| 1 | baía, de bote | 10 |
| 2 | baía 22, rio 8 | 8 a 22 |
| 3 | rio 11, costa 5 | 5 a 11 |
| 4 | costa | 21 |
| 5 | recife 41, Alto-mar 12 | 12 a 41 |
| 6 | Alto-mar 39, Fossa 12 | 12 a 39 |

O nível 6 é a coisa mais cara do jogo (hoje são o navio, 16.000, e a última vara, 20.000). É o sonho de quem já tem tudo. O nível 3 fica nos 1.200 de hoje.

## 2. Regras que valem para todos

1. A tela nunca diz nome, peso, tamanho em número, seta nem "peixe aqui". O número que aparece é só a régua de fundura, como hoje.
2. Só mostra o que existe: `PESCA.vizinhos`, `RELEVO.cardumes`, `BICHOS.lista` e `o.cardume` de uma cena, sempre por `SONAR.alvos`.
3. O aparelho não mexe na pesca. `mordida.js`, `briga.js` e `PESCA.quem` nunca leem `S.sn`. O teste confere isso lendo o texto dos arquivos.
   Há base real: em 512 horas de pesca medidas, quem usou sonda ao vivo pegou cerca de 2,5 peixes **a menos** por dia, porque passou o tempo procurando [fonte 14]. Em lago fundo, outro estudo achou o contrário [resumo 15].
4. O bipe perto da isca (`SND.ping`, `pesca.js` 119 e `jogo.js` 82) fica do nível 3 para cima. Nos níveis 1 e 2 quem avisa é o olho.
5. A tela aberta some na briga, como hoje (`body.briga #sonar`).
6. Contato, hipótese e confirmação continuam três coisas. A confirmação é sempre a câmera, que não precisa de sonar.

## 3. Os seis aparelhos

### Nível 1, Luz giratória (280)
**De onde vem.** Uma lâmpada gira atrás de um mostrador redondo e acende onde há eco. A superfície fica no alto e a volta inteira é a faixa; a isca aparece como um risco, e a marca some logo [fonte 1]. O primeiro modelo portátil, de 1957 a 1959, usava duas baterias de lanterna de 6 V [fonte 2].

- **Cabe em:** todo barco, também bote e canoa. Bateria de lanterna; o transdutor pende de uma vara curta, 1,5 m para fora da borda, do lado em que se pesca (`G.az`) [ajuste].
- **Novo:** o presente. São 8 batidas por segundo. Arremesso curto (3 m, `G.D0`) cai dentro do feixe: vê-se a isca descendo como um risco fino. Se um risco grosso chega perto, aperta-se o botão e a isca para ali (`I.solta`). É a tela do jig.
- **Cara:** mostrador preto, uma cor só (âmbar) em três forças. Peixe miúdo é risco fino e apagado, grande é grosso. Fundo é a faixa larga. Faixas: 20, 40 e 60 m.
- **Som:** zumbido baixo do motorzinho (`SND.laco('sondagiro',...)`), que muda um pouco quando muda a faixa.
- **Graça de ser pobre:** piscou, perdeu. Não há risco antigo para consultar. Quem aprende a ler sente que descobriu sozinho.
- **Não consegue:** lembrar; mostrar a mais de 60 m; separar coisas a menos de 1 m uma da outra [ajuste: pulso comprido]; mostrar isca jogada longe.
- **Diário:** Marcar funciona e guarda um retrato do mostrador, que já diz pouco. Só chega à etapa 1.

### Nível 2, Sonda de papel (750)
**De onde vem.** Uma agulha queima o eco em tons de cinza num rolo de papel. Pescadores cortavam e guardavam as tiras [resumo 19].

- **Cabe em:** todo barco. Bateria de 12 V numa caixa; transdutor no casco.
- **Novo:** a memória. O papel anda e fica. Dá para comparar a passada de agora com a anterior, e nasce o arco do peixe. O botão **Rolo** volta até 4 telas (528 colunas).
- **Cara:** papel creme, cinza quente, borda serrilhada. A agulha é um ponto preto descendo na direita. O retrato colado em Achados é a tira cortada.
- **Som:** risco seco de agulha a cada coluna, mais comprido quando o fundo é duro (`SND.toc` curto, com ruído). Fica baixo.
- **Não consegue:** dizer duro ou mole pela cor (só pela grossura); ver de que lado está; passar de 120 m; achar peixe colado no fundo.
- **Diário:** libera a etapa 2 (segunda passada, medidas).

### Nível 3, Sonda colorida de dois feixes (1.200)
É **o sonar de hoje, sem tirar nada**: mesmas faixas (`FX`), cores, Rastro, Contraste, telinha, bipe. Quem já comprou cai aqui.

**De onde vem.** Feixe de 50 kHz abre uns 50 graus e serve para procurar; o de 200 kHz abre uns 15 e serve para achar o ponto [fonte 5].

- **Cabe em:** todo barco. Uma sonda de 5 W gasta uns 0,42 A; bateria de 7 Ah dura mais de 16 horas [resumo 3].
- **Novo sobre o papel:** cor pela força do eco, Rastro e o **feixe largo**. O botão **Feixe** alterna 20 graus (como hoje) e 45 graus. A 20 m de fundo o estreito cobre 7 m e o largo 17 m [conta]. O largo mostra mais e mente mais: há algo, mas não se sabe de que lado, e o fundo fica borrado.
- **Som:** o bipe de hoje. No feixe largo, mais grave.
- **Não consegue:** separar peixe colado no fundo; mostrar a forma de uma estrutura.
- **Começa no feixe estreito**, para a tela de quem já tem ficar igual.

### Nível 4, Sonda de imagem (4.200)
**De onde vem.** Duas coisas juntas. A varredura de frequência separa alvos que um pulso comprido emenda [fonte 6]. A imagem lateral manda um leque para cada lado, pede linha reta e velocidade constante e não mede fundura [fonte 8]; eco duro sai claro, e atrás do que é alto fica sombra. A melhor marcha é de 3,5 a 5 mph, 1,6 a 2,2 m/s [resumo 9]. Os barcos do jogo no devagar andam de 1,8 a 2,5 m/s (`B4`, `leme.js`).

- **Cabe em:** voadeira para cima e lancha oceânica. Precisa de motor, bateria do barco e um peixinho rebocado na popa.
- **Novo, tela Lados:** o barco no meio, preto é a água, e a imagem desce como tapete: 40 m para cada lado, 84 fileiras, 53 a 74 m de caminho [conta]. O casco aparece **inteiro numa passada**, claro de um lado, com a sombra comprida do outro. A sombra diz a altura: a 17 m de lado e a 12 m do fundo, um casco de 6,5 m faz 20 m de sombra [conta]. Peixe é só um pontinho; já a 23 m some no meio do fundo [fonte 10].
- **Novo, tela Lupa:** os últimos 6 m antes do fundo, esticados na tela toda. O peixe colado no chão, que nos níveis 1 a 3 era fundo, vira um arco separado.
- **Cara:** Lados é marrom e dourado, sem azul nenhum. Lupa usa as cores do nível 3.
- **Som:** um chiado curto que sobe de tom em cada batida (a varredura), alternando esquerda e direita na tela Lados.
- **Não consegue:** com o barco parado ou virando, a imagem borra e entorta, e a pessoa vê que errou. Não diz a fundura para o lado. A mais de 300 m de fundo a tela Lados fica escura [ajuste: o cabo acaba].
- **Diário:** uma passada lateral boa (reta, de 1,2 a 2,7 m/s, casco inteiro na tela) vale como segunda passada.

### Nível 5, Sonda ao vivo (12.000)
**De onde vem.** Um leque apontado para a frente, atualizado muitas vezes por segundo, que mostra o peixe andando. Estreito, uns 20 graus, e sem histórico [resumo 13]. Gasta de 21 a 58 W, bem mais que as outras [resumo 12].

- **Cabe em:** lancha, traineira, navio e lancha oceânica. Na voadeira também, com bateria própria, que já vem na caixa.
- **Novo:** o movimento, 8 quadros por segundo. O leque olha 30 m à frente. A isca é um ponto claro com rastro; o peixe é uma mancha comprida que nada, vira, segue e **desiste**. É a única tela em que se vê a recusa. O que ela mostra é o que `mordida.js` já calcula: `r.segue`, a distância `d` e a fundura `y` de `M.peixes`.
- **Para onde aponta, sem pontaria:** com a isca na água, segue a isca. Sem isca, segue o olhar (`FP.look.y`), devagar, a 40 graus por segundo [ajuste].
- **Cara:** leque aberto num fundo quase preto, manchas laranja, arcos de distância. Nada corre para a esquerda: a imagem é a cena de agora.
- **Som:** motorzinho do suporte quando gira e um tique rápido e baixo.
- **Não consegue:** passar de 30 m; mostrar o que passou; ver o que está fora do leque. Bicho grande demais só mostra um pedaço. E ver o peixe recusar não faz ele morder.
- **Vício bom, sem prêmio:** olhar a tela o tempo todo custa o que está na água em volta. O jogo não avisa disso.

### Nível 6, Sonda de fundo em 3D (38.000)
**De onde vem.** Uma sonda multifeixe de pesca usa 224 feixes num leque de 120 graus, vai de 1 a 600 m e custa de US$ 28 mil a 37 mil; a reportagem a considera viável em barco de 35 a 40 pés [fonte 16]. Modelos de lazer de 120 graus desenham a carta particular do fundo [resumo 17].

- **Cabe em:** traineira, navio e lancha oceânica. Precisa de gerador e de um transdutor grande no casco.
- **Novo, tela Relevo:** 33 feixes em 120 graus. A cada batida nasce uma fileira, e o relevo aparece em 3D atrás do barco: o vale, o barranco, o casco em pé, com luz de lado. O cardume é uma nuvem de pontos em cima, com um pingo de sombra até o chão. O botão **Girar** mostra a figura de 4 lados.
- **Novo, a carta da pessoa:** por onde passou, o fundo fica pintado no mapa (`MARGEM.carta()` na baía, tela Rastro fora dela). Só o que ela mediu. É a maior vontade do nível: ir preenchendo o mapa.
- **Cara:** azul no fundo, verde, amarelo, vermelho no alto. Única tela com profundidade.
- **Som:** acorde baixo, quase um zumbido de navio, e um toque suave quando uma fileira cruza algo alto.
- **Não consegue:** dizer o que é (só a câmera), a espécie, nem se o peixe quer comer. Mede bem parado o que está embaixo, mas parado não aumenta o mapa.

### Prumo de mão: acessório à parte (60)
Peso com sebo na ponta e corda com marcas de couro e pano; o sebo traz lama, areia ou cascalho [fonte 4]. Vai em todo barco, sem bateria, até 36 m. Não é degrau do sonar e não é preciso para comprar a luz giratória. Entra por último. Usa a mesma corda e os mesmos botões do covo (`coleta.js`). Não achei fonte do uso com sebo no Brasil, e a tela não dirá que era costume daqui.

## 4. Como se usa em cada controle

Nenhum nível pede pontaria. Abrir e fechar é igual para todos:

| Ação | Mouse | Teclado | Toque | Celular por movimento |
|---|---|---|---|---|
| Abrir ou fechar | botão Sonar ou a telinha | Q, ou E olhando a telinha | botão Sonar | olhar a telinha e **Pegar**, ou Menu e deslizar até Sonar |
| Trocar de tela | botão **Tela** | T | botão **Tela** | Menu, deslizar, botão grande |
| Faixa | botão "Até 40 m" | Shift+T | botão | igual |
| Feixe, Rolo, Girar | um botão só, que muda com a tela | G | botão | igual |
| Marcar, Câmera, Achados | botões de hoje | Tab e Enter | botões | igual |
| Parar a isca na altura do peixe | botão da vara | espaço | tocar | botão grande |

- As teclas T e G estão livres hoje (conferi: W A S D, E, R, Q, V, F, C, + e − são usadas).
- **Falha de hoje a consertar:** com o painel aberto o celular não alcança os botões dele. `botoes()` (`tv.js` 48) lista só `#dock button,#gear`. Acrescentar `#sonar .b button,#so-fecha` quando `SONAR.aberto`. O filtro `offsetWidth` já tira os escondidos.
- No iPhone a vibração não existe no Safari. Nada do sonar depende de vibração.
- O painel mantém no máximo 7 botões: Faixa, Tela, o botão da tela, Contraste, Marcar, Câmera e Achados. "Rastro" vira uma das telas.

## 5. Save, loja e barco

**Save** (`mare-funda-2` continua):
- `NEW()`: `sn:0`. `S.son` ganha `p` (a tela aberta), e `S.fnd:{}` guarda a carta do nível 6.
- `fix()`, nesta ordem: se `o.sn` falta e `gear.sonar` existe, `sn=3`; `sn` fica entre 0 e 6; se `gear.sonar` e `sn` é 0, `sn=3`; no fim `gear.sonar = sn?1:0`. Assim todo `has('sonar')` do jogo continua valendo.
- `fix()` hoje refaz `s.son` só com `a` e `c`: sem acrescentar `p` ali, a tela escolhida se perde.
- `S.fnd`: pedaços de 16 x 16 casas de 12 m, um bit por casa em 64 letras. No máximo 120 pedaços, perto de 10 KB; o mais antigo sai. A altura não é guardada: volta de `RELEVO.real`.

**Quem já tem:** nível 3, sem pagar, com a mesma tela e o mesmo bipe. O valor de troca dele é o cheio de tabela (600).

**Loja** (`jogo.js` 292): o laço de `GEAR` pula `sonar` e desenha uma linha própria: nome do próximo, o que mostra de novo em uma frase, preço já com a troca. Um toque abre a lista dos seis, com a figura de cada tela feita por `SONAR.exemplos(n)`. Texto que não cabe no barco: "Este precisa de motor. Funciona a partir da Voadeira."

**Barco menor não tira nada.** Tabela `SONDA.CABE` por barco: bote 3, voadeira 5, lancha 5, traineira 6, navio 6, canoa 3, lancha oceânica 6. `SONAR.nivel` = o menor entre `S.sn` e o que cabe. No bote, quem tem o nível 6 usa as telas até o 3. A telinha 3D muda de forma: caixa redonda (1), caixa com rolo (2), a de hoje (3), larga (4 a 6).

## 6. Cenas e achados: a partir de que nível

| Coisa | Mínimo |
|---|---|
| Marcar um eco (etapa 1), sombra sob a popa, visitante da madrugada, mergulho do instrumento | 1 |
| Segunda passada e medidas (etapa 2), jardim de metal, volta ao mesmo ponto | 2 |
| Rastro na neblina, faixas que somem | 3 |
| Medidas numa passada só | 4 |
| Câmera e confirmação (etapa 3) | nenhum sonar |

- `misterio.js`: cada cena que usa eco pergunta `SONAR.nivel>=n` antes de se oferecer. Sem o nível, ela não aparece e não gasta a vez.
- `boletim.js` 73, cena `eco`: depois de `fix`, `T.sn=Math.max(T.sn||0,3)`. Hoje só `gear` é ligado.
- `provas.js` 46 e 64: `S.sn=3` fixo, para as duas versões do experimento terem a mesma tela.
- `ACHADO.marca()` já pede `SONAR.tem`; a etapa 2 (`passou`) passa a pedir `SONAR.nivel>=2`.
- O retrato guardado ganha uma letra na frente (`g` mostrador, `p` papel, `l` lados). Sem letra é o retrato de hoje. `limpa()` corta em 1.500 letras: caber nisso é teste.

## 7. Quanto custa desenhar

Medido neste computador com as formas do jogo, não na TV. Suponho a TV de 10 a 20 vezes mais lenta [estimado].

| Tela | Retângulos por batida (metade, pior) | Cópia da imagem | Batidas/s | Conta aqui |
|---|---|---|---|---|
| Hoje e nível 3 | 12, 18 | 1 (132 x 84) | até 5 | 0,33 ms |
| 1 mostrador | 170 com a régua; uns 40 se ela ficar numa imagem pronta | nenhuma | 8 | 0,5 ms |
| 2 papel | 12, 18 | 1 | até 5 | 0,33 ms |
| 4 Lados | 14, 24 | 1, para baixo | 3 | 0,3 ms |
| 4 Lupa | 6, 10 | 1 | até 5 | 0,33 ms |
| 5 ao vivo | 271; uns 150 com o fundo do leque pronto | nenhuma | 8 | não medido em regime (1,9 ms na primeira vez) |
| 6 uma fileira | 0 | nenhuma | 2 | 0,09 ms |
| 6 a figura | 0, uma `putImageData` de 11.088 pontos | nenhuma | 2 | 0,14 ms |

Por segundo, em pontos pintados: hoje, 5 cópias de 11.088 são 55 mil. O nível 6 em 3D pinta 2 vezes 11.088, 22 mil: **menos que hoje**. O pior é a conta, não o desenho.

- **Teto:** 200 retângulos e uma cópia por quadro. Passou, divide em dois quadros.
- No nível 6, a figura vai em 4 fatias de 33 colunas, uma por quadro. Tabela de 64 alturas x 16 luzes pronta; nada é criado por quadro.
- Só a tela aberta é calculada. Exceção: o nível 6 continua guardando fileiras com o painel fechado.
- Com o painel fechado, a telinha roda na metade das batidas (hoje roda igual).
- Distância em que se conhecem os peixes: `PESCA.vizinhos` olha 9 quadrados de 12 m. O feixe largo e o ao vivo pedem até 30 m, uns 49 quadrados. Criar todos de uma vez seriam até 250 sorteios: criar **um quadrado novo por batida**, e subir o limite de `casa` de 160 para 400, senão o peixe do lugar é sorteado de novo.
- Tudo é canvas comum. `primeira.js` e `leve.js` não mudam: a imagem continua colada por `SONAR.tela`.

## 8. O que muda na conta do eco

- `SONAR.ABRE` vira o padrão, e `ganho`, `mancha` e `alvos` recebem o ângulo: 30 graus no nível 1, 20 nos 2 e 3, 45 no feixe largo.
- Alvo novo em `alvos`: a isca. `PESCA` passa a expor `isca3` (x, z e fundura em metros de verdade). Vale para todo nível; no 3 ela é um risco que a sonda de hoje deveria mostrar e não mostra.
- Grossura do pulso por nível: 1 m no 1, 0,5 m no 2 e no 3, 0,15 m no 4 [ajuste]. A conta física é metade do comprimento do pulso, e na varredura é a velocidade do som sobre duas vezes a banda; fiz a conta e não achei os centímetros prontos em fonte.
- Funções novas, em arquivo novo `sonda.js` (roda no node na primeira metade): `SONDA.giro`, `SONDA.lados`, `SONDA.lupa`, `SONDA.vivo`, `SONDA.fileira`, `SONDA.relevo`, `SONDA.CABE`, `SONDA.L` (a tabela dos seis). `sonar.js` fica com o painel, a troca de tela e o nível 3.

## 9. Ordem de construção

1. `S.sn`, `fix()`, linha da loja, `SONAR.nivel`, cenas e provas. Nível 3 idêntico. Já dá para publicar.
2. Níveis 1 e 2, e a isca no eco.
3. Celular alcança o painel; teclas T e G; feixe largo.
4. Nível 4 (Lados, Lupa).
5. Nível 5, depois de `vizinhos` com 30 m.
6. Nível 6 e a carta.
7. Prumo.

Cada etapa funciona sozinha. Se parar na 3, os níveis 4 a 6 não aparecem na loja.

## 10. Testes

Em `testes/sonar.js`, no node, poucos segundos:
- save sem `sn` e com sonar vira 3; sem sonar vira 0; `sn` de 99, texto ou `null` é consertado; `gear.sonar` acompanha.
- nível 3 no feixe estreito, sem isca na água: colunas iguais às de antes, com a mesma semente, em 6 lugares.
- a isca a 3 m aparece no mostrador de 3 a 60 m de fundo; a 15 m, não.
- peixe a 0,4 m do fundo: invisível nos níveis 1 a 3, separado na Lupa.
- sombra: casco de 6,5 m, a 17 m de lado e 12 m de altura, dá 20 m, com erro de até 1 m.
- Lados parado: 84 fileiras iguais; em curva, casco torto.
- ao vivo: um peixe que segue e desiste se afasta na tela; peixe fora do leque não aparece.
- relevo: a altura de cada casa é a de `RELEVO.real`, com erro de até 0,5 m.
- carta: 121 pedaços viram 120; volta igual depois de salvar e abrir.
- retângulos por batida: teto de 200 em toda tela, em cima do casco mais cheio.
- `mordida.js` e `briga.js` não têm as palavras `sn`, `SONAR` nem `SONDA`; em `pesca.js` elas só aparecem no bipe e em `vizinhos`.
- nenhum texto do painel tem nome de `FISH`, "kg" nem "cm".

`testes/economia.js`: pôr os seis na lista de compras, com a troca. Conferir que o navio, hoje comprado às 4,4 horas pelo jogador mediano, não passa de 5 horas.
`testes/mordida.js` e `testes/briga.js`: mesmos números de antes.
No navegador: as 7 telas nas duas imagens, em TV deitada, celular em pé e deitado; e abrir, trocar e fechar só com o celular.

## 11. Riscos

- **Preço alto demais ou de menos.** O teste de economia ainda não compra sonar. Os minutos da tabela são divisão simples.
- **Nível 1 frustrar.** Precisa de arremesso curto. Se quem testar não entender, a figura da loja deve mostrar a isca descendo; sem texto de comando na água.
- **Nível 5 virar televisão.** A pessoa pode olhar só a tela. Proteção: painel pequeno, 30 m de alcance e nenhum prêmio.
- **Vizinhos com 30 m.** É a mudança mais delicada, porque mexe nos moradores que a pesca usa. Fazer sozinha, com o teste de mordida antes e depois.
- **Lados em estrutura muito funda.** O cabo a 12 m do fundo é liberdade do jogo.
- **TV.** Os tempos foram medidos em servidor. Só a TV de verdade responde.
- **Conflito com o item do jig.** A isca que para na altura certa é a mesma peça: um dos dois cria, o outro usa.

## 12. Fontes

1. Mostrador de luz: <https://www.outdoorlife.com/fishing/how-to-read-a-fish-finder/> [fonte]
2. Primeiros portáteis (comentários de leitores): <https://panbo.com/lowrances-fish-lo-k-tor-the-good-old-days/> [fonte]
3. Consumo e bateria: <https://www.vatrerpower.com/en-jp/blogs/news/how-long-will-a-12v-battery-run-a-fish-finder> [resumo]
4. Prumo com sebo: <https://navyandmarine.org/planspatterns/soundingline.htm> [fonte]
5. 50 kHz e 200 kHz: <https://www.furuno.com/en/technology/fishfinder/basic/story-04/index.html> [fonte]
6. Varredura e separação: <https://www.yachtingmagazine.com/chirp-technology> [fonte]
7. Varredura e peixe perto do fundo: <https://www.airmar.com/chirp-overview.html> [resumo]
8. Imagem lateral: <https://oceanexplorer.noaa.gov/technology/sonar-side-scan/> [fonte]
9. Velocidade da imagem lateral: <https://www.in-fisherman.com/editorial/sideways-perspective-structure/517046> [resumo]
10. Até onde o peixe aparece de lado (claro a 15 m, some a 23 m): <https://www.boats.com/on-the-water/peripheral-vision-side-scanning-fishfinder-myths-debunked/> [fonte]
11. Sombra e altura: <https://www.usna.edu/Users/Oceano//jpsmith/_files/documents/SO506_Schabacker_SpringAY2024_UWTargets_23APR2024.pdf> [resumo]
12. Consumo da sonda ao vivo: <https://www8.garmin.com/manuals/webhelp/GUID-B524FC8E-CB9A-4156-B565-59B23B4E0E6F/EN-US/GUID-31ACE4FA-50E9-47D5-82E7-A0ECB9AB71D1.html> [resumo]
13. Feixe estreito e sem histórico: <https://www.wired2fish.com/electronic-tips/forward-facing-sonar-what-it-is-how-to-use-it> [resumo]
14. 512 horas com e sem sonda ao vivo: <https://blog.limnology.wisc.edu/2026/04/09/want-to-catch-more-fish-keep-your-line-in-the-water-and-eyes-off-your-screen/> [fonte]
15. Estudo com resultado contrário: <https://news.maryland.gov/dnr/2026/10/09/live-imaging-sonar-helps-anglers-catch-more-bass-in-deep-water-maryland-dnr-study-finds/> [resumo]
16. Multifeixe de pesca: <https://www.yachtingmagazine.com/electronics/furuno-wassp-multibeam-sonar/> [fonte]
17. Carta particular do fundo: <https://www.thefisherman.com/article/furuno-dff3d-multi-beam-sonar/> [resumo]
18. Leque de feixes: <https://oceanexplorer.noaa.gov/technology/multibeam> [resumo]
19. Papel e tiras guardadas: <https://davidjanderson.blogspot.com/2009/03/paper-graph-records-from-day-on-mille.html> e <https://www.bassmaster.com/david-walker/flashers-flat-screens> [resumo]

Não achei em fonte: o código de cor do mostrador, a separação em centímetros e o uso do sebo no Brasil. Os links têm nome de empresa; no jogo não entra nenhum.
