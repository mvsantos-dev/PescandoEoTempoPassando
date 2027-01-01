# Itens 1, 2 e 3: corrico, jig, isca viva, peixe pesado e espera

Marcas: **[fonte n]** li a página, o número está no fim. **[resumo n]** vi só o resumo da busca. **[medido]** rodei numa cópia do jogo, em `gra/pes/lab`. **[ajuste]** é ajuste do jogo, sem fonte. Nada disto foi posto no jogo.

Lido junto com os outros desenhos da mesma pasta: `barcos.md` (linhas por barco, marcha, cadeira, mestre), `loja.md` (preços, varas, conjuntos) e `sonar.md` (níveis). Onde eles já decidiram, sigo o que está lá.

---

## 0. Em poucas linhas

| Jeito | Para que serve | O que a mão faz | Onde perde para o arremesso |
|---|---|---|---|
| Arremesso (hoje) | tudo, em qualquer barco | lança, espera, fisga | água aberta e vazia |
| **Corrico** | achar peixe veloz em água aberta | guia o barco e faz curvas | raso, mangue, peixe de fundo, perto de pedra |
| **Jig** | cardume que você já achou, embaixo do barco | sobe e desce a vara | sem peixe embaixo não dá nada |
| **Isca viva** | um peixe grande de cada vez | quase nada: lê o nervoso da isca | demora, gasta um peixe, não atrai miúdo |

- **Item 2.** O peixe pesado passa a ter momentos em que trava. Quem puxa nessa hora rasga a boca dele. Melhor ritmo fixo cai de 97% e 81% para 31% [medido]. Quem nunca pescou, no Tranquilo, fica em 98% (colado) e 73% a 76% (peso morto) [medido].
- **Item 3.** Hoje já há 9 a 12 sinais em cada arremesso vazio, e em 75% a 90% deles um peixe chegou a 2 m da isca [medido]. O que falta não é bolha: é **sentir** esse peixe. Entra a focinhada, um empurrão leve de um peixe que existe. Alto-mar cai de 61% para 40% de arremessos sem nada, Rio de 56% para 21% [medido], e a mordida de verdade não fica mais fácil.

---

## 1. O que muda na base antes dos três jeitos

### 1.1 Uma palavra para o jeito de pescar
`G.jt`: `''` arremesso, `'corrico'`, `'jig'`, `'viva'`. Não vai no save: sai da isca escolhida e de haver linha atrás do barco. Só `jogo.js` e `pesca.js` escrevem nele; os outros leem. Serve para o painel de Caminhos, para o `RITMO` e para os testes.

### 1.2 Arquivo novo: `corrico.js` (`CORRICO`)
Primeira metade só contas (roda no node). Segunda metade a tela. Mesmo molde de `coleta.js`. Carrega depois de `pesca.js` e antes de `jogo.js`. O jig e a isca viva **não** ganham arquivo: são regras dentro de `mordida.js` e `pesca.js`, porque a isca é uma só e está na mão.

### 1.3 Peças da loja
Preços de `loja.md`, seção 4.2.

| Peça | Onde | Preço | Regra |
|---|---|---|---|
| Iscas de corrico | `BAITS.corrico`, dura sempre | 900 | não se arremessa: some da janela "Escolher isca" e aparece no suporte da popa. Traz as varas de suporte e dois tipos: lula de saia (na tona) e peixinho de barbela (mais fundo). O jogo distribui sozinho |
| Jig de metal | `BAITS.jig`, dura sempre | 600 | entra em `METAL` (`mordida.js`) |
| Viveiro | `GEAR.viveiro` | 380 | 6 peixes na voadeira e na lancha, 12 da traineira para cima. É o "tanque" de `barcos.md` |
| Peixe vivo no anzol | `BAITS.viva`, sem preço | - | nunca aparece na loja |

Cuidado: a loja e "Escolher isca" percorrem `BAITS` inteiro. Precisam pular `viva` e `corrico` por um campo (`so:1`), senão surgem à venda.

**Nome que confunde.** Já existe "Sardinha viva" à venda, e ela não é viva. Vira **"Sardinha fresca"**. Mesmo id `sardinha`, mesmo preço, ninguém perde nada.

### 1.4 Save (`NEW()` e `fix()`)

| Campo | Começo | Conserto em `fix()` |
|---|---|---|
| `viva` | `null` | `{id,q,kg,v,p}` do peixe no anzol. Id que não existe, modo diferente de `pesca` ou `kg` acima de 0,35: vira `null` |
| `viv` | `[]` | lista do viveiro, mesmo formato. Corta no tamanho do barco; os que sobram vão para o balde (`S.balde`) |
| `corr` | `0` | quantas vezes já soltou as linhas; só para a explicação da palavra |

Se `S.bait` for `viva` e `S.viva` for `null`, cai em `minhoca` (a regra de `fix()` já faz isso com id desconhecido; aqui o id existe, então precisa da linha própria). Corrico em andamento não se salva: ao reabrir, as linhas estão guardadas. Saves antigos entram sem nada disso e jogam igual.

---

## 2. Corrico

### 2.1 Como é de verdade
- Velocidade de 2 a 9 nós; atum de 4 a 6, marlim de 7 a 9, wahoo de 10 a 12 [fonte 2]. Dourado-do-mar perto de 4 nós com isca natural e 6 com artificial [fonte 8].
- Um relato: baixar de 10 para uns 6 nós deu mais ataque de marlim e dourado [fonte 3].
- De duas a seis linhas [fonte 2]. Até 26 pés, no máximo seis; quem começa, duas a quatro [fonte 5]. Mais linhas, mais enrosco [fonte 7].
- Laterais a 40 a 60 m, do meio a 20 a 30 m, freio em um quarto da linha [fonte 5].
- Na curva, a isca de dentro perde velocidade e afunda [fonte 9]. Andar em zigue-zague de 20 graus é técnica conhecida [fonte 9].
- Fisgou: manter ou subir a velocidade para outros atacarem, e recolher primeiro as linhas mais perto [fonte 5].
- As fontes brasileiras brigam: uma diz 8 a 15 "nós", outra 8 a 15 km/h [fontes 5 e 6]. Fiquei com as que batem com as de fora.

### 2.2 Barcos e linhas (de `barcos.md`)
O corrico usa a marcha lenta que o jogo já tem. Nenhuma velocidade nova.

| Barco | Linhas | Marcha cheia | Lê-se assim |
|---|---|---|---|
| Remo, canoa | 0 | - | mão no remo não segura vara; sem fonte de corrico a remo aqui |
| Voadeira | 2 | 2,5 m/s, 4,9 nós | começo bom |
| Lancha | 3 | 2,5 m/s, 4,9 nós | melhor na costa |
| Traineira | 4 | 2,2 m/s, 4,3 nós | muitas linhas, lenta para peixe muito veloz |
| Navio | 2 | 1,8 m/s, 3,5 nós | ruim nisso, de propósito |
| Lancha oceânica | 7 | 3,6 m/s, 7,0 nós | feita para isso |

Distância atrás da popa, em metros do jogo (perto da metade da real) [ajuste]: 12, 16, 20, 26, 30, 34 e 40. Fundura: 0,8 / 3 / 1,4 / 4,5 / 0,6 / 2 / 1 m, com o tipo da isca. Andar mais devagar deixa a isca mais funda [fonte 4]: a conta é `fundura × (2,5 / velocidade)^0,6`, com limite em 7 m [ajuste].

**Sete linhas sem confusão.** As quatro primeiras fazem quase todo o serviço. O peso de cada uma no encontro é `1; 0,9; 0,5; 0,3; 0,15; 0,15; 0,1` [ajuste]. O ganho da oceânica vem mais da velocidade. E a pessoa nunca escolhe uma linha: ver 2.6.

**Conjuntos prontos** (`loja.md`, seção 6): a linha 1 usa o conjunto da mão, as seguintes usam os outros prontos, na ordem. Faltou conjunto, a vara de suporte copia o da mão. Assim quem tem um só não fica travado.

### 2.3 Começar e terminar
Estado novo: `G.st='corrico'`. Começa e termina num gesto só, para todas as linhas.

| | Soltar e recolher todas | Marcha | Rumo |
|---|---|---|---|
| Mouse | botão na tela "Soltar linhas" / "Recolher linhas" | roda do mouse ou segurar o botão | A e D, ou arrastar |
| Teclado | **L** (livre: `sonar.md` usa T e G, `loja.md` usa C) | W sobe, S desce | A e D |
| Toque | o mesmo botão | botão grande sobe, puxar para baixo desce | arrastar |
| Celular na mão | **Pegar**; o rótulo diz "Soltar linhas" | botão grande sobe, apontar para baixo desce | inclinar |

- Só aparece com alguém no leme, em `G.st=='idle'`, com `BAITS.corrico` comprado e barco com `linhas>0`. Em `tv.js` entra em `pegar()`, antes do item que o olhar achou: no leme, com o barco andando, não há o que mirar.
- **O acelerador fica onde parou.** Hoje é preciso segurar o botão para andar. Por três minutos isso cansa. No estado `corrico`, `LEME.L.gas` guarda o valor: subir aumenta, descer diminui, soltar mantém. O comando para virar não cancela a marcha. É a alavanca de um barco de verdade.
- `comando(dedos)` (`leme.js` 41) devolve zero quando `G.st!='idle'`. Passa a aceitar também `corrico`. É a mesma porta de que o mestre da oceânica precisa (`barcos.md` 4.10): fazer uma vez, com uma função `LEME.livre()`.
- `NAV.troca()` recusa com `G.st!='idle'`: em `corrico`, trocar significa largar o leme com as linhas na água. O barco vai a ponto morto, sem ferro. `modo(0)` hoje sempre desce a âncora (`desce=true`): precisa de um jeito de sair sem ela, `LEME.larga()`. Depois de 20 s sem ninguém no leme e sem peixe, as linhas entram sozinhas e a âncora desce como hoje.
- Perto do limite (700 m, `VOLTA`), `leme.js` já vira o rumo devagar para casa. Serve: vira uma curva, e curva ajuda.
- Água com menos de 2,5 m: as linhas raspam e entram sozinhas, uma a cada 1,5 s. Sem texto: ouve-se o roçar no fundo e a catraca curta.
- Viajar, sentar numa cena, abrir a loja: linhas recolhidas primeiro.
- Primeira vez (`S.corr==0`), a Tralha explica a palavra em uma frase: "Corrico: pescar com o barco andando e as linhas atrás." Em Iguape a palavra é nome de rede (`barcos.md`).

### 2.4 Quem ataca
O corrico **não** usa `MORDIDA` para a chegada. Lá o peixe nada até a isca a 0,85 m/s e a isca passa a 2,5: ele nunca chegaria. A conta é própria, uma vez por quadrado de 12 m que cada linha atravessa (o mesmo quadrado de `moradores`, em `pesca.js`):

1. Lista de quem está ali: `ESPECIES.naAgua` na fundura **da isca**, com os mesmos fatores de `PESCA.quem`. Quadrado protegido (`pro:1`) ou seco: nada.
2. Quem persegue: espécie que toma metal e sardinha (0,45 ou mais nas duas em `PERFIL.morde`), com `mov.rapido` maior que zero e que chega a 400 g. Robalo e peva entram à parte, devagar.
3. A velocidade serve? Cada estilo tem quatro pontos (começa, cheio, cheio, acaba), em m/s [ajuste, das fontes 2, 4, 8 e 9]:

| Estilo | Faixa | Em nós, cheio | Quem |
|---|---|---|---|
| `serrador` | 1,6 / 2,8 / 4,6 / 6 | 5,4 a 8,9 | wahoo, cavala, serra, barracuda |
| `acrobata` | 1,3 / 2,2 / 4,2 / 5,4 | 4,3 a 8,2 | dourado-do-mar, marlins, veleiro, tarpão |
| `foguete` | 1,2 / 2,1 / 3,6 / 5 | 4,1 a 7,0 | atuns, bonitos |
| `circulo`, `trem` | 0,7 / 1,1 / 2,5 / 3,5 | 2,1 a 4,9 | xaréus, olho-de-boi |
| robalo, peva | 0,5 / 0,9 / 1,8 / 2,7 | 1,8 a 3,5 | baía e mangue, na beira do canal |

   A velocidade é a **da isca**, não a do barco: `v ± giro × distância`. Numa curva a linha de dentro vai devagar e afunda, a de fora corre.
4. Chance no quadrado = `P0 × raiz(parte de quem persegue) × (quanto a velocidade agrada) × peso da linha × lugar`. `P0 = 0,045` [ajuste]. `lugar` é a tabela `ONDE` de `corrico.js`, de 0,36 no recife a 3,5 no Mediterrâneo [ajuste, medido em `testes/jeitos.js`]. A raiz existe para um lugar com pouca espécie veloz não ficar mudo.
5. Perto de um cardume de `RELEVO.cardumes`, até 40 m: vezes 2,2 [ajuste]. É por isso que gaivota, estrutura e sonar valem a pena. O jogo não diz nada.
6. O barco passando assusta quem mora no raso (`M.susto` no arremesso seguinte, em até 25 m, por 90 s) [ajuste]. Quem acaba de passar de corrico pega menos lançando no mesmo lugar.

**Segundos entre ataques, em marcha cheia e sem cardume** [medido, conta de papel com `ESPECIES.naAgua` de verdade; já com `lugar`, e com os números de cada lugar (`ONDE`) acertados no pacote `dinheiro`]:

| Lugar | Voadeira 2 | Lancha 3 | Traineira 4 | Navio 2 | Oceânica 7 | Quem mais ataca |
|---|---|---|---|---|---|---|
| Baía | 811 | 624 | 443 | 908 | 484 | anchova, xaréu, robalo |
| Rio | 648 | 495 | - | - | - | dourado |
| Costa do Brasil | 151 | 129 | 117 | 222 | 74 | bonito, anchova, dourado-do-mar |
| Recife | - | 775 | 586 | 986 | 625 | dourado-do-mar, xaréu, tarpão |
| Alto-mar | - | - | 140 | 396 | 77 | serra, dourado-do-mar, bonito, atuns |
| Caribe | - | - | 70 | 126 | 47 | anchova, dourado-do-mar, barracuda |
| África | - | - | 161 | 287 | 88 | anchova, xaréu, dourado-do-mar |
| Índico | - | - | 73 | 155 | 37 | anchova, dourado-do-mar, atuns |
| Pacífico | - | - | 193 | 514 | 107 | bonito, dourado-do-mar, atum, marlim |
| Austrália | - | - | 89 | 278 | 57 | anchova, dourado-do-mar, atum |
| Japão | - | - | 133 | 275 | 74 | anchova, cavala, olho-de-boi |
| Atlântico Norte | - | - | 59 | 128 | 29 | cavala, salmão, truta-marinha |
| Mediterrâneo | - | - | 65 | 170 | 37 | anchova, dourado-do-mar, espadarte |
| Mangue, lago, Ártico, Antártida, Fossa | - | - | - | - | - | ninguém persegue: o botão existe, nada vem |

Peso do meio do que ataca: 2 a 5 kg na maioria, perto de 9 kg no Rio, até 11 no Pacífico e só 0,7 no Atlântico Norte (cavala). No arremesso, 0,1 a 1,7 kg. Se a economia passar do ponto, mexe-se só em `P0`. Foi o que aconteceu: o número que mudou foi o de cada lugar (`ONDE`), e o peixe que vale muito mais que o médio dali ficou mais raro, pela mesma conta da isca viva.

### 2.5 O que se vê e se sente andando
- Cada isca risca a água: rastro de bolhas (`SIN.espuma`, uma marca a cada 0,5 s por linha, no máximo 4 linhas marcando). A linha é uma curva de 10 pontos feita na hora, não uma `Rope`. Desenho igual em `primeira.js` e `leve.js`.
- **O seguidor.** Em 45% dos ataques o peixe aparece antes: sombra ou barbatana atrás da isca por 3 a 8 s (`SIN.SOMBRA`) [ajuste]. Reto, ele decide a 0,05 por segundo. Se a velocidade da isca mudar mais de 0,3 m/s, a 0,16 por segundo. Quem viu e fez uma curva ganhou. Quem não viu, às vezes ganha igual.
- Nunca nome. A sombra tem o tamanho do corpo, como hoje.
- Com mar de 2 m ou mais, a isca sai da água na crista: chance cai 25% [ajuste], e as linhas ficam mais longe e a marcha menor, como na vida real [fonte 2]. A pessoa percebe porque o rastro some e volta.
- Gasolina: `ECON.motor()` já cobra os metros. Fica perto de 0,5 moeda por minuto na lancha e 0,9 na traineira. Não é o freio do corrico.

### 2.6 O ataque
1. A vara no suporte verga e a catraca canta. Som com lado (`SND.em`), legenda com seta para quem liga (`LEGENDA.diz`, raro), letra nova no celular (`sente()` em `tv.js`).
2. **O barco fisga.** Seguir andando de 1 a 3 s firma o anzol: `firme` sobe de 0,45 para 0,8. Parar na hora deixa em 0,45. Passar de 5 s rasga a boca: `rasgo` +0,06 por segundo [ajuste]. A vara de corrico (`loja.md`) dá `rasga` 0,75 e melhora isso.
3. **Pegar a vara**: a mesma ação de soltar as linhas (L, botão, Pegar). Uma só, sem mira. Vale a vara que tem peixe há mais tempo. Vai-se ao posto da popa com `BORDO.vai`, até 1,5 s.
4. Em até 12 s ninguém pegou: a cada segundo 6% de soltar [ajuste].
5. Com a vara na mão o barco vai sozinho a ponto morto, sem ferro. O peixe começa a 25 a 45 m, com `PESCA.comeca({sp,kg,firme,rasgo,pos})`. A briga é a de sempre, com `reboca` empurrando o barco.
6. As linhas vazias entram sozinhas, da mais perto para a mais longe, uma a cada 4 s. **Não há enrosco entre linhas.** Decidi assim: na vida real existe [fonte 7], mas castigo por algo que a pessoa não controla só irrita.
7. Acabou o peixe: `NAMAO.pega` como sempre. Depois, L no leme solta tudo de novo.

### 2.7 Dois ao mesmo tempo
- Segunda batida só nos primeiros 6 s e só com o barco andando. Chance de 0,35 para quem anda em cardume (dourado-do-mar, bonito, atum pequeno, serra, xaréu) e 0,08 para os outros [ajuste]. Manter a marcha para isso é técnica real [fontes 5 e 14]. O preço é a boca do primeiro, que vai rasgando.
- **Uma briga de cada vez.** O segundo espera na vara do suporte, com o freio em 25% [fonte 5]. A vara dele verga e a catraca dá uns estalos a cada poucos segundos: sabe-se que está lá.
- Esperando ele cansa (chega com 75% a 90% do fôlego) mas pode ir embora: 1,2% por segundo, e 3% depois de 40 s [ajuste]. Quem briga depressa pega os dois.
- Três ou mais: os outros soltam. Na tela, nunca mais de duas varas vergadas.
- Dourado-do-mar: com um na linha e na água, o cardume fica por perto [fonte 8]. O jogo já tem isso (`enxame`, 4 minutos e 16 m): vale também para o corrico, e é o convite para largar o leme e lançar.

### 2.8 Onde é pior
Raso, mangue, canal estreito, junto da pedra. Não pega nada que mora no fundo (corvina, garoupa, miraguaia, arraia, pescada). Fisga mais frouxo. Assusta quem mora ali. Peixe abaixo de 400 g não ataca, e o álbum tem muitos. Pede barco a motor e 900 moedas.

---

## 3. Jig

### 3.1 Como é de verdade
- Metal de 2 a 5 onças, até 7 em corrente forte; trabalha-se 15 a 20 pés acima do fundo, ou 20 pés abaixo do cardume visto no aparelho [fonte 15].
- Perto de 90% das batidas vêm na queda, e muitas só se sentem ao levantar a vara [fonte 17].
- Subidas de 2 a 3 pés [fonte 18]. Linha que acelera ou para antes da hora é peixe [fonte 15].
- No aparelho vê-se o metal subindo e descendo [fonte 19]. Linha firme na tela é peixe embaixo do barco [fonte 20].
- Funciona com peixe que não está comendo [fonte 16].

### 3.2 A mão
Isca `jig` escolhida, arremesso curto ou só soltar do lado do barco. Desce depressa: 1,6 / 2,0 / 2,4 m/s nos três chumbos [ajuste], contra 0,45 a 1,2 da isca comum.

| | Parar na altura | Dar o toque | Descer mais |
|---|---|---|---|
| Mouse | clicar | mover para cima e deixar cair | E |
| Teclado | espaço | W e S, **ou espaço curto** | E |
| Toque | botão da vara | arrastar para cima, **ou toque curto** | botão "Soltar linha" |
| Celular na mão | botão grande | levantar e abaixar, **ou apertar curto** | Pegar |

- Aperto curto (até 0,25 s) é um toque pronto de 0,5 m em 0,45 s. Segurar é recolher, como hoje. Assim ninguém é obrigado a sacudir o braço, e quem usa só o teclado joga inteiro.
- Parar e soltar já existem: `soltaLinha()`, `aperta()` e `I.solta`. O sonar usa a mesma peça. **Quem cria é o jig; o sonar só lê** (o conflito está apontado em `sonar.md`, seção 11).
- Uma subida de 0,3 a 0,8 m em menos de 0,7 s já conta como "toque" em `mordida.js`. A nota serve sem mudar.
- Vara de jig (`loja.md`): o campo `mexe` 1,35 aumenta quanto a ponta anda. Mesmo gesto, metal mais alto.

**Conflito que precisa ser resolvido.** Levantar rápido é também a fisgada (`flick`, mais de 2,6 telas por segundo; F; e as contas `h` do celular). Com o jig: levantar sem peixe é só um toque, não assusta e não recolhe. Levantar com peixe é a fisgada. Uma linha em `fisga()` (`pesca.js`), que hoje chama `decide` mesmo no vazio.

### 3.3 O peixe
- Entra em `METAL` e na tabela de gosto de `PERFIL.morde`: `0,9 × o maior entre colher e 0,8 × sardinha`. Nada de siri nem de beliscão.
- **Vale quase só na altura certa.** `mordida.js` hoje perdoa: 25% fora da altura ainda dá 79% de contato em 90 s [medido]. Para o jig, a janela é de 2,5 m para cada lado, em metros do jogo, e até 4 m de distância do pé do barco. Fora disso o peixe nem vira.
- Dentro da janela, com cardume embaixo: meta de 25 s até o primeiro contato, contra 39 s da sardinha parada [medido]. Sem peixe embaixo: nada em 45 s em 8 de cada 10 vezes.
- **A batida na queda (7 em cada 10):** a linha para antes da hora e fica bamba, a ponta da vara sobe um palmo, um tique seco no som, uma letra no celular. A próxima levantada fisga. Levantou em até 0,9 s: `firme` 0,8 a 1. Até 2 s: 0,6. Depois ele cospe. Nas outras 3 em 10 a batida vem na subida, como tranco.
- Quem sobe e desce sem olhar também fisga às vezes, com `firme` 0,45 a 0,6. O peixe escapa mais na briga.
- Mesmo ritmo por muito tempo cansa o peixe: depois de 12 toques iguais (menos de 10% de diferença) sem batida, o interesse cai pela metade até a pessoa parar 1 s ou mudar de altura [ajuste].

### 3.4 Com o sonar
Sem sonar, usa-se contando: a queda é sempre igual, a linha para quando toca o fundo, e gaivota e estrutura dizem onde. Com o aparelho a graça é outra: o metal é um ponto que sobe e desce, e o risco do peixe chega nele. A isca entra como alvo fraco em `SONAR.alvos` só com o barco parado e dentro do feixe. Até o nível 2 é um risco; do 4 em diante separa-se do fundo; o 5 mostra o peixe recusando. Quem manda nisso é `sonar.md`; daqui sai só a posição, `PESCA.naAgua()` com `x`, `z`, fundura e força do eco.

### 3.5 Quem e onde
Costa do Brasil 18 espécies (olho-de-boi, namorado, pargo-rosa), Recife 25 (garoupa, cioba, badejo), Caribe 24, Índico 22, Baía 19, Atlântico Norte 18 (bacalhau, escamudo), Alto-mar 11 [contado]. Bote e canoa também fazem jig na baía. Melhor barco: o que para firme em cima, com âncora.

**Pior quando:** não há peixe embaixo; em água com menos de 4 m; com o barco correndo na deriva (mais de 0,6 m/s a linha abre e o metal sai do pé). Prende mais: enrosco vezes 1,5 perto de casco e pedra (`RELEVO.isca`). Não pega peixe que come parado: arraia, tainha, carpa.

---

## 4. Isca viva

### 4.1 Como é de verdade
- Anzol no nariz: a isca vive mais e pode ser puxada devagar. Atrás do dorso: nada mais fundo [fonte 21].
- Puxada de barco, 2 a 3 nós. A isca fica nervosa quando o grande chega, e isso dá tempo de se preparar [fonte 23]. Quanto mais ela corre e vira, mais quente está embaixo [fonte 24].
- Puxar cedo tira a isca da boca dele [fonte 24]. Esperar o peixe se virar [fonte 23].
- Parati miúdo é isca de robalo, anchova e espada, e precisa de água trocada ou ar [fonte 25]. Manjuba morre fácil [resumo 26].

### 4.2 Conseguir a isca
- Pega-se um peixe pequeno com minhoca ou camarão. Na mão aparece mais uma escolha: **"Iscar vivo"**, em `NAMAO.opcoes(o)`. Também serve para o peixe do balde ainda vivo (`BALDE.vivo`) e do viveiro. No celular é o mesmo deslizar e confirmar.
- Vale até 350 g e 28 cm, modo `pesca`, sem cota. O dourado (`sh`) nunca.
- `BALDE.vivo` só vale com o balde de água do começo e por 4 horas. Quem compra o cooler perde isso. Daí o viveiro.
- **Viagem esvazia o viveiro**: os peixes são soltos na chegada, com uma frase no diário. Não se leva peixe de uma água para outra. É também a regra certa na vida real.
- Onde há isca: baía (manjuba, sardinha, carapicu, parati), mangue, lago (lambari), costa (cavalinha, sardinha, peixe-rei), Alto-mar (peixe-voador), África, Japão, Mediterrâneo e Atlântico Norte (sardinhas, anchovas, arenque). No rio falta: ver 6.3.

### 4.3 No anzol
Uma escolha só, em Tralha e na hora de iscar, com o botão trocando de uma para a outra:

| | No nariz | Nas costas |
|---|---|---|
| Vive | 8 min | 5 min |
| Fica | do meio para cima | desce até perto do fundo |
| Barco andando | até 1,8 m/s | não: gira e morre |

[ajuste, com o sentido das fontes 21 e 22]

- Arremesso forte machuca: acima de 60% da força perde 40% da vida, e 15% das vezes escapa. A vara de fibra evita (`viva` 1, em `loja.md`).
- Morreu, vira sardinha fresca naquele arremesso. Ninguém perde a isca à toa.
- Ela nada: um círculo de 1 a 1,5 m, puxando de leve. A ponta da vara treme devagar o tempo todo. `S.trem` reduz o tremor no desenho; o som continua.

### 4.4 O nervoso
É o coração deste jeito. `mordida.js` devolve `r.nervo`, de 0 a 1: `(4 - distância)/4` do caçador mais perto que comeria aquela isca. Com ele o tremor acelera (de 1,2 para 5 batidas por segundo), a linha anda para os lados e, se estiver rasa, a isca espirra água na tona. No celular, o mesmo pulso. Some quando ele desiste. É um sinal verdadeiro: se treme, há peixe.

### 4.5 A tomada
1. O tremor para de repente. A linha começa a sair devagar.
2. Ele está engolindo: **1,5 a 4 s**, mais para peixe grande [ajuste].
3. Fisgar antes: `firme` 0,3 e metade das vezes a isca sai da boca. Ele volta uma vez se ela ainda estiver viva.
4. Fisgar depois: `firme` 0,85 a 1. Tempo demais (mais de 4 s além do ponto): engoliu fundo, `rasgo` menor, mas peixe solto depois disso vale menos fama.
5. Anzol circular (`S.anz==1`): sem puxão. Travar a linha e recolher devagar. É o jeito mais fácil, e o melhor para quem começa.

### 4.6 Quem come
Peixe que gosta de sardinha (0,5 ou mais) e pesa **pelo menos 10 vezes** a isca [ajuste]. Isca de 30 g chama de 300 g para cima; de 300 g, de 3 kg para cima. A pessoa escolhe o alvo pelo tamanho da isca, e isso não precisa de texto. São 23 espécies no Alto-mar, 22 no Índico, 21 no Caribe, 19 no Recife, 6 na baía e 5 no rio [contado].

**Pior quando:** a pressa. Meta de 70 a 110 s até a tomada, contra 39 s da sardinha [medido] e 25 s do jig. Usa um peixe que se podia vender. Não pega nada que coma pouco. Não serve no Ártico nem na Antártida.

---

## 5. Os quatro juntos

### 5.1 Quando cada um ganha

| Situação | Melhor | Pior |
|---|---|---|
| Baía, bote, começo | arremesso | corrico (não há) |
| Mangue e raso | arremesso, isca viva para robalo | corrico, jig |
| Alto-mar sem saber onde | corrico | jig |
| Cardume no sonar, ou gaivota parada | jig | isca viva |
| Naufrágio, atrás de garoupa grande | isca viva nas costas | corrico |
| Completar o álbum com peixe miúdo | arremesso | isca viva, corrico |

O caminho que se espera: corrico acha, jig colhe, isca viva tenta o maior. Nada na tela diz isso.

### 5.2 Dinheiro
- Meta: moedas por minuto de cada jeito, no lugar em que ele é bom, a até 25% do arremesso naquele mesmo lugar, jogador mediano. Fora do lugar dele, de 30% a 70% do arremesso.
- Se passar: corrico baixa `P0`; jig aumenta o tempo até o contato; isca viva aumenta a relação de peso.
- Venda segue em `ECON.vende`. `ECON.ref` não muda.

### 5.3 Quando estes jeitos aparecem
Jig aos 600 e viveiro aos 380 cabem na baía e no rio. Corrico pede a voadeira (900) mais as iscas (900). Nenhuma mensagem empurra: `ECON.motivo` só fala do que a pessoa viveu. Sugestões: jig, depois de ver peixe parado no meio da água sem morder; viveiro, depois de "Iscar vivo" 3 vezes; corrico, depois de 1.500 m a motor num dia sem peixe.

---

## 6. Item 3: a espera

### 6.1 O que medi
12 a 36 séries de 10 arremessos de 45 s, no mesmo lugar, isca parada, sem saber nada.

- Há de 9 a 12 sinais por arremesso vazio. Nenhum arremesso fica sem sinal.
- Em 75% a 90% dos vazios, um peixe esteve a menos de 2 m.
- Encher de peixe miúdo não muda quase nada, menos no Rio.

Ou seja: a pessoa vê bolha o tempo todo, e bolha a 10 m é igual a bolha a 1 m. Falta tocar.

### 6.2 A focinhada
Um peixe de verdade, que veio (`f.vem`), está a menos de 1,5 m e ainda não decidiu, encosta na isca.

- Chance de 0,35 por segundo nessa situação. No máximo 2 por peixe em cada arremesso.
- Força de 0,3 a 0,9 N por 0,06 a 0,1 s. Bem menor que a batida da corvina (1,5 a 3 N).
- Depois dela o peixe fica um pouco mais curioso (`fome` + 0,1) e em 12% das vezes vai embora.
- **Não é mordida falsa.** `docs/decisoes.md` proíbe inventar mordida para quebrar o silêncio, e continua proibindo. Aqui o peixe existe, tem espécie e peso, e pode morder em seguida.
- Fisgar nessa hora assusta, como hoje.
- Lugar no código: `acaso()` / `passo` de `mordida.js`, novo sinal `focinho`, tratado em `sinal(s)` (`pesca.js`).

Resultado [medido, sementes próprias, com lambari no rio]:

| Lugar | Sem contato hoje | Depois | Meta |
|---|---|---|---|
| Ártico | 65% | 47% | até 50% |
| Alto-mar | 61% | 40% | até 45% |
| Costa do Brasil | 59% | 39% | até 45% |
| Mediterrâneo | 56% | 32% | até 40% |
| Rio | 56% | 21% | até 30% |
| África | 46% | 41% | até 45% |
| Japão | 43% | 31% | até 40% |
| Índico | 42% | 33% | até 40% |
| Baía | 29% | 23% | até 30% |
| Mangue | 23% | 16% | até 25% |
| **Média** | **44%** | **29%** | até 33% |
| Maior seca em 10 | até 10 | até 6 | até 6 |

Mordida de verdade: vazio em 44% antes e 47% depois. A dificuldade fica. Tentei 35% de chance de o peixe ir embora: subia para 50%, e larguei.

### 6.3 Um peixe no rio
O Rio da Mata tem só 6 espécies e um miúdo. O lambari já existe e mora só no lago. Pôr o rio nos lugares dele leva a seca de lá de 48% para 31% sozinho [medido], e dá isca viva para o dourado e o tucunaré. É mudar um dado, sem espécie nova: a conta de 300 não muda. A tabela de `especies.js` é gerada, então a mudança entra na linha do `lambari` em `dados.js` ou no gerador, nunca à mão. Conferir álbum e `ESPECIES.naAgua`.

### 6.4 Sinais que dizem perto ou longe
Os sinais são os mesmos de hoje. O que muda é que cada um passa a ter uma distância:

| Sinal | Distância da isca | Chance | O que é |
|---|---|---|---|
| Bolha, anel na água | 4 a 12 m | como hoje, uma a cada 3 a 11 s | há vida, não aqui |
| Peixe que se mostra em outra altura (`f.fora`) | 2 a 6 m | como hoje | mude a fundura |
| Ave que muda de lado e baixa | 10 a 40 m | só com cardume de verdade (`RELEVO.tona`), quando ele passa perto da tona | vá para lá |
| Sombra que segue a isca (`r.segue`) | até 2,4 m | hoje só com a isca andando | continue |
| **Sombra parada** | 1,5 a 3 m, água limpa, isca a até 4 m da tona | 0,06 por segundo, 1,5 s, uma por peixe | alguém está olhando |
| **Roçada na linha** | até 1 m da linha, acima da isca | 0,04 por segundo, só peixe de 2 kg para cima | a linha anda de lado 3 a 8 cm, sem força na ponta |
| **Focinhada** | até 1,5 m | 0,35 por segundo | encostou |

As três em negrito são novas; números das duas primeiras são [ajuste] e **não foram medidos**: entram depois da focinhada e só ficam se o teste não subir os contatos além da meta. A bolha de perto (menos de 4 m) passa a ser menor e mais junta, três seguidas, para se distinguir da de longe.

No jig e na isca viva a focinhada não existe: um tem a queda, a outra tem o nervoso. No corrico, o seguidor.

---

## 7. Item 2: o peixe pesado

### 7.1 O problema, medido
Robô novo, o **metrônomo**: sobe a vara em 58% do tempo, recolhe na descida, sempre igual, sem olhar nada. 16 versões (períodos de 1,6 a 5 s, freio 0,4 e 0,55, recolhendo sempre ou não). 64 brigas cada, peixe de 1 kg para cima.

| | Melhor metrônomo | Média dos 16 | Mediano | Iniciante, Tranquilo |
|---|---|---|---|---|
| `colado` hoje | **97%** | 37% | 100% | 99% |
| `peso_morto` hoje | **81%** | 33% | 95% | 72% |

Por que ganha: o freio em 0,4 segura a tensão no verde, mexer a vara impede o peixe de descansar, e recolher só na descida não gasta a linha. Nada no peixe responde ao ritmo.

### 7.2 A mecânica: ele trava
Bombear continua certo. O que muda é **quando**. O peixe alterna, em tempos que ninguém adivinha:

- **Solto**: vem como hoje. Hora de trazer.
- **Travado**: `peso_morto` abre a boca e as nadadeiras e vira um balde na correnteza; `colado` aperta o corpo contra o chão. É o que se conta de arraia de verdade: suga o fundo, vira parede, e a saída é pressão constante e puxadas curtas [fontes 28, 29 e 30]. Para o tamboril não achei fonte: a boca aberta é [ajuste].

| | Travado | Solto | `k` |
|---|---|---|---|
| `peso_morto` | 2,2 a 4,5 s | 2,5 a 6 s | 0,16 |
| `colado` | 2 a 4 s | 2 a 4,5 s | 0,14 |

Enquanto está travado:
1. **Sinal.** O peso sobe 30%. A ponta da vara desce devagar e fica embaixo. Some o balanço. Som grave de madeira esticada, uma letra no celular, água lisa por cima se for raso. Entra e sai em 0,25 s.
2. **Castigo.** Subir a vara ou recolher abre o furo do anzol (`ras`). O primeiro erro custa pouco e os repetidos custam cada vez mais: o fator vai de 0,5 a 4,5 conforme quanto já rasgou assim. Um descuido não perde o peixe; um metrônomo perde. Quanto mais pesada a mão (velocidade da vara, tensão), pior. Não vale para peixe abaixo de 700 g e só vale inteiro acima de 1,5 kg.
3. **Prêmio.** Vara alta e parada, com peso, cansa o peixe 20% mais. Pequeno de propósito: com 70%, "pulsar" às cegas voltou a ganhar 3 em 8 [medido].
4. **Justiça.** Ficar parado nesse momento não conta como vara mole (`apoio` congela). Para o `colado`, força feita com ele travado não ajuda a descolar.

Não trava no ar, na toca, nem exausto. A regra é um campo `trava` em `JEITO` (`perfis.js`), como `pano`, `cola` e `gas`; a conta fica em `Briga.step`. Estilo sem `trava` não pode sortear nem um número a mais: no protótipo um sorteio à toa mudou todas as outras brigas, e o conserto as deixou iguais às de antes [medido].

**A cadeira da oceânica** (`apoia` 1,6 em `barcos.md`) entra aqui: o prêmio passa de 20% para 32%. Nada mais.

### 7.3 Depois

| | Melhor metrônomo | Média dos 16 | Mediano | Bom | Iniciante, Tranquilo |
|---|---|---|---|---|---|
| `colado` | **31%** | 4% | 86% | 98% | 98% |
| `peso_morto` | **31%** | 5% | 86% | 100% | 73% |

Tempo de briga do mediano quase igual (62 s e 75 s). A bateria inteira `testes/briga.js --estilos 50` passou com a regra: "tudo certo", os dois estilos reconhecidos pela linha em 84% e 96%, e o iniciante no Tranquilo em 100% e 76% [medido].

**Metas:** melhor metrônomo até 40%; média até 12%; mediano 75% ou mais; iniciante no Tranquilo **55% ou mais** (tem folga); vara parada até 10%.

O que o robô iniciante faz: percebe a trava 1 vez em 4. Se gente de verdade perceber menos, o Tranquilo tem duas alavancas: `k` vezes 0,6 e o sinal 0,3 s antes. Não usar de saída.

### 7.4 Outros estilos com ritmo fixo
O metrônomo também pega 75% dos `enrola`, 58% dos `cabecada` e 50% dos `acrobata` [medido, 24 brigas]. Não pedido; fica registrado. O teste novo passa a mostrar o número, sem reprovar.

---

## 8. Onde cada coisa entra

| Arquivo | O que muda |
|---|---|
| `corrico.js` (novo) | estado das linhas, encontros, seguidor, ataque, espera do segundo peixe, desenho das linhas |
| `dados.js` | `BAITS.jig`, `BAITS.corrico`, `BAITS.viva` com `so`; `GEAR.viveiro`; nome da sardinha; lambari no rio |
| `perfis.js` | `trava` em `JEITO.colado` e `JEITO.peso_morto`; gosto por `jig` e `viva`; faixas de velocidade do corrico |
| `briga.js` | a trava em `Briga.step` e o evento `travou` |
| `mordida.js` | `METAL.jig`, janela do jig, batida na queda, `Q.viva`, `r.nervo`, `CENA` da engolida, sinal `focinho`, sombra parada, roçada |
| `pesca.js` | `fisga()` com jig, aperto curto, `isca(dt)` com queda do metal e o nado da isca viva, `sinal()`, `sente()`, `PESCA.naAgua()`, som do `travou` |
| `leme.js` | `livre()`, acelerador que fica, `larga()` sem ferro |
| `remo.js` | `NAV.troca()` aceita `corrico` |
| `namao.js` | "Iscar vivo" em `opcoes`, para a mão e para o balde |
| `balde.js` | mudança de estado do peixe do viveiro, sem gelo e sem perda de frescor |
| `jogo.js` | `NEW()`, `fix()`, `useBait()`, laços de `BAITS`, tecla L, botão, `travel()` esvazia o viveiro |
| `cenas.js` | `corrico` no `RITMO.passo` como linha na água; com ataque, em `OCUPADO` |
| `ritmo.js` | nada, se o acima bastar; conferir a contagem de "sem fazer nada" com o barco andando |
| `sonar.js` | só lê `PESCA.naAgua()` (dono: `sonar.md`) |
| `bordo.js` | varas nos suportes, viveiro no convés em `LUG` |
| `primeira.js` e `leve.js` | linhas atrás do barco, varas de suporte, isca viva na água. Sempre nos dois |
| `som.js`, `ambiente.js` | catraca, roçar no fundo, madeira esticada, legendas |
| `tv.js`, `gesto.js`, `tato.js`, `controle.js` | rótulo de Pegar, marcha, letras novas (ataque, travou, focinhada, queda, nervoso) |
| `economia.js` | motivos novos; nada na conta |
| `docs/decisoes.md` | linha 33: o ritmo fixo deixa de ser aceito; a regra da mordida falsa fica |
| `CLAUDE.md`, `index.html` | arquivo novo e ordem |

**Peso na TV.** Sete linhas de 10 pontos são menos de 150 triângulos. O encontro roda uma vez a cada 12 m, não por quadro. Nada de `MORDIDA` extra: há uma só, como hoje.

---

## 9. Ordem

1. Item 2 (trava). Sozinho, medido, não depende de ninguém.
2. Item 3 (focinhada e lambari). Também sozinho. Depois, as duas sombras.
3. Isca viva. Usa só o que já existe na mão e no balde.
4. Jig. Antes ou junto do sonar em níveis.
5. Corrico. Depois da ficha por barco (`barcos.md`), antes da lancha oceânica ir para a loja.

---

## 10. Testes

- `node testes/briga.js --estilos 100`: robô `bombeia` com as 16 versões; metas da 7.3.
- `node testes/briga.js 200` e `--varre 3`: nada muda nos outros estilos.
- `node testes/mordida.js`: bloco SECA com as metas da 6.2, mordida de verdade em até 4 pontos de hoje, e que a focinhada nunca acontece sem peixe a 1,5 m.
- Jig em `testes/mordida.js`: 25 s com peixe na altura; 8 de 10 vazios sem peixe; quem levanta sem olhar tem `firme` médio até 0,6.
- Isca viva em `testes/mordida.js`: 70 a 110 s; nada menor que 10 vezes a isca; nervoso só com caçador perto; iniciante com anzol circular fisga 70% ou mais.
- `node testes/corrico.js` (novo): a tabela da 2.4 em até 20%; curva muda a velocidade certa de cada linha; mangue e gelo dão zero; nunca duas brigas; o segundo peixe existe ou some, sem ficar preso; linhas recolhidas em todo caminho de saída.
- `node testes/economia.js`: os quatro jeitos em cada lugar, em até 25%.
- `node testes/lendas.js`: nenhum lendário sai do corrico nem do jig por fora de `LENDAS.mora`.
- `node testes/ritmo.js` e `node testes/bordo.js`.
- Save: abrir partida velha, partida com `viv` estragado, partida com `S.bait='viva'` sem peixe.
- Na tela, nas duas imagens, em pé e deitado: soltar as linhas, pegar a vara, dois ao mesmo tempo, em mouse, teclado, toque e celular.
- Gente de verdade: três pessoas que nunca jogaram, um peixe pesado cada, perguntar depois "o que ele fazia quando pesava?".

---

## 11. Riscos

- **Percepção da trava.** O robô percebe por sorteio; gente, não sei. É o que mais precisa de teste com pessoa.
- **Focinhada parecer mordida.** Se fisgarem nela, assustam o peixe e ficam bravos. Tem de ser claramente mais fraca, e no iPhone o som também.
- **Corrico virar piloto automático.** A curva e o seguidor são a defesa. Se der para deixar o barco andando e voltar rico, baixar o ganho em linha reta.
- **Dinheiro.** Os segundos da 2.4 são de ataque, não de peixe no balde. Falta medir com a briga e a perda no meio.
- **Números de `barcos.md`.** Mudou a marcha da oceânica, muda a tabela.
- **Levantar rápido no jig.** Mexer em `fisga()` mexe em todo mundo. Teste de gesto (`node testes/gesto.js 300`) antes e depois.
- **Muita novidade junta.** São três jeitos, onze varas e seis sonares. Cada um deve chegar em lugar e hora diferentes.
- **Minha medição é de cópia.** O jogo está sendo juntado agora; medir de novo na versão final.

---

## 12. Fontes

Corrico: 1 <https://en.wikipedia.org/wiki/Trolling_(fishing)> · 2 <https://fishingbooker.com/blog/trolling-fishing-technique/> · 3 <https://www.saltwatersportsman.com/howto/tips-for-successful-trolling-catch-more-fish/> · 4 <https://www.thefisherman.com/article/offshore-examining-tuna-troll-speed/> · 5 <https://pescaecia.com.br/pescaria-de-corrico/> · 6 <https://www.boatshopping.com.br/pesca/corrico-no-mar-pescaria/> · 7 <https://guiapescaesportiva.com.br/glossario/corrico/> · 8 <https://www.pescanordeste.com.br/revista/dourado-do-mar/> · 9 <https://www.saltwatersportsman.com/?p=54164> · 10 <https://saltwatersportsman.com/?p=70903> · 11 <https://www.sportfishingmag.com/boats/boating-skills/six-patterns-successful-offshore-trolling/> · 12 <https://www.marlinmag.com/techniques/rigs-and-tips/clearing-and-resetting-lines/> · 14 [resumo] <https://www.thefisherman.com/article/solo-trolling-when-captain-mate-crew-are-one/>

Jig: 15 <https://www.floridasportsman.com/editorial/get-vertical/400503> · 16 <https://fishingbooker.com/blog/slow-pitch-jigging-complete-guide/> · 17 <https://www.sportfishingmag.com/?p=47101> · 18 <https://thetackleroom.com/blogs/news/how-to-rig-and-fish-a-jig-for-offshore-bottom-fish> · 19 <https://www.in-fisherman.com/editorial/vertical-jigging-strategies-for-white-bass/153409> · 20 <https://www.thefisherman.com/article/offshore-when-to-drop-when-to-stop/>

Isca viva: 21 <https://inthespread.com/blog/how-to-hook-live-bait-341> · 22 <https://www.sportfishingmag.com/how-to-catch-more-fish-with-live-bait/> · 23 <https://www.sportfishingmag.com/?p=48648> · 24 <https://www.thefisherman.com/article/western-sound-live-line-magic/> · 25 <https://guiapescaesportiva.com.br/blog/parati-na-praia-iscas-montagem-locais/> · 26 [resumo] <https://assiste.icmbio.gov.br/cepsul/images/stories/artes_de_pesca/industrial/vara_isca_viva/vara_isca_viva.pdf> · 27 <https://www.thefisherman.com/article/tackle-tip-keeping-bait-alive/>

Peixe pesado: 28 <https://www.talkseafishing.co.uk/how-to-catch-common-skate/> · 29 <https://fishingbooker.com/blog/?p=71563> · 30 <https://onthewater.com/massive-roughtail-stingrays-give-northeast-surf-fishermen-a-run-for-their-money>

Aves: 31 [resumo] <https://www.marlinmag.com/howto/sea-bird-activity-offshore-fishing-tips>

**Não achei em fonte:** quantos segundos esperar com isca viva, velocidade de queda do metal, corrico a remo, a briga do tamboril, quanto tempo um peixinho vive no anzol. Tudo isso está como [ajuste].
