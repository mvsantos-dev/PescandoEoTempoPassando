# Loja com personalidade: varas, linhas, conjuntos e a conta inteira

Desenho, sem código do jogo. Nada foi mudado em `n-junta`. Nomes de arquivo, função e campo conferidos no código de lá.

Marcas usadas no texto:
- **[fonte n]** está na lista do fim. **[resumo n]** só vi no resumo da busca, não abri a página.
- **[medido]** saiu das contas do próprio jogo, numa cópia particular (`gra/loja-conta/`: `brigas.js`, `mede2.js`, `mede3.js`, `d.js`, `jogo/testes/economia-loja.js`).
- **[ajuste]** é ajuste do jogo: não veio de fonte e não pode ser apresentado como dado real.

---

## 1. A ideia em uma página

Hoje cada vara e cada linha é só o próximo degrau. A mudança cabe em uma frase:

> **A força vem da melhor peça que você comprou. O jeito vem da peça que você está usando.**

- **Força** é o degrau de hoje (`CLASSE` em `perfis.js`, 0 a 5). Comprar um degrau novo aumenta a força de **todas** as suas varas, ou de todas as suas linhas.
- **Jeito** é o que a peça faz bem e o que faz mal. As seis varas e as seis linhas ganham um. Entram cinco varas de galho, cada uma muito boa numa coisa e ruim em outra.
- Peça velha nunca vira lixo. O náilon continua o melhor para quem erra o freio, e a fibra de vidro continua boa para isca viva, mesmo com tudo comprado.
- Quem compra um galho compra uma vez só. Não existe "vara de praia nível 2". Isso corta a repetição.
- Os galhos são opcionais. Quem ignora todos termina a loja no mesmo tempo de hoje, porque os preços do tronco não mudam.

Isso custa pouco no código: `PERFIL.linha(b,m,i,j)` já recebe o material `m` e a classe `i` separados. Só `eq()` (`pesca.js` 14) amarra os dois, lendo `MATERIA[usa(S.line)]`.

**O que a medição ensinou, e por que o desenho é assim [medido]:**

| Pergunta | Resposta | Consequência |
|---|---|---|
| O material da linha muda a briga? | Pouco. Jogador mediano pega de 91% (aço) a 99% (fluorcarbono); iniciante de 75% a 88% | dá para soltar o material da classe sem quebrar a briga |
| Vara 25% mais mole ou 30% mais dura muda? | Não dá para distinguir do acaso (96% a 99%) | a personalidade **não** pode morar só na briga: ninguém ia notar |
| Uma classe abaixo do peixe? | mediano 79%, iniciante 29% (só 14 brigas) | o limite da vara leve é uma perda de verdade |
| Duas classes abaixo? | 9% para os dois (só 11 brigas) | idem |
| Linha menos visível encurta a espera por peixe comum? | Quase nada: 25 s com náilon, 22 s com fluorcarbono | vender "invisível" só com isso seria mentira |
| E por peixe grande e velho? | 40 s com náilon, 32 s com fluorcarbono fino, 146 s com multifilamento grosso | o jeito "arisco" tem de agir no peixe grande e desconfiado |

Brigas: 69 por caso, menos nas duas linhas marcadas, que são só indício; peixes de raridade 2 para cima, então diferença menor que uns 6 pontos é acaso. Espera: duas ou três vezes por espécie, 281 espécies.

---

## 2. Varas

### 2.1 O tronco: as seis de hoje, com jeito próprio

Mesmo índice no save, mesmo preço. Quatro mudam de nome.

| `S.rod` | Nome de hoje | Nome novo | Preço | Serve até a força | Ganha | Perde |
|---|---|---|---|---|---|---|
| 0 | Vara de bambu | igual | 0 | 1 | é a medida de tudo | não passa da força 1 |
| 1 | Vara de fibra | **Vara de fibra de vidro** | 140 | 5 | perdoa: a boca rasga menos e a isca viva não escapa | sente menos o toque, fisga mais mole |
| 2 | Vara de grafite | igual | 750 | 3 | sente o toque, um pouco mais longe | rasga um pouco mais |
| 3 | Vara de carbono | **Vara de carbono de alto módulo** | 2.600 | 4 | a que mais sente, fisga firme, vai longe | seca: rasga a boca se a mão pesar |
| 4 | Vara de titânio | **Vara oceânica mista** (vidro e carbono) | 8.000 | 5 | recolhe com mais força, aguenta tudo | arremessa menos |
| 5 | **Tridente** | **Vara oceânica de roldanas** | 20.000 | 5 | a linha roda nas roldanas: gasta bem menos na briga longa | pesada: arremessa menos e sente menos |

Base real: carbono transmite mais e é mais quebradiço; vidro sente menos, aguenta mais e segura melhor o peixe; a mista fica no meio [fonte 6]. Roldana tira atrito da linha quando a vara verga com peixe grande, e pesa [fonte 7]. Vara de pesca feita de titânio não é coisa comum; o metal aparece mais em passador e em líder, por isso o nome sai (isto é conhecimento geral, sem fonte achada). "Tridente" sai porque é fantasia.

### 2.2 Os galhos: cinco varas novas

Ficam em `S.vg` (o que a pessoa tem), com nome curto como chave.

| Chave | Nome | Preço | Serve até | Muito boa em | Ruim em |
|---|---|---|---|---|---|
| `leve` | **Vara leve de ponta fina** | 180 | força 2 | peixe grande e desconfiado: cai macio e não assusta. Lança chumbo leve mais longe que todas do tronco | não passa da força 2: peixe mais forte ganha. Chumbo pesado vai perto |
| `praia` | **Vara de praia comprida** | 420 | força 4 | arremesso: 29 m com chumbo médio, contra 21 m | cai com barulho, fisga mole de longe |
| `jig` | **Vara de jig** | 950 | força 4 | trabalha o metal em pé, com menos esforço da mão | arremessa pouco, e bombear com ela rende menos |
| `fundo` | **Vara de fundo** | 1.500 | força 5 | usa o chumbo extra pesado: fundo em 7 s, contra 15 s. Fisga de longe e tira peixe da toca | arremessa pouco, assusta no raso |
| `corrico` | **Vara de corrico curta** | 3.200 | força 5 | vara de suporte: o barco fisga, a boca não rasga, a linha gasta menos | quase não arremessa, não sente toque |

Base real: vara comprida lança mais longe e é incômoda de perto [fonte 9]; ação moderada segura a isca viva no anzol e amortece a pancada [fonte 5]; a de jig lento é fina, carrega e devolve o peso do metal [fonte 8]; vidro é popular no corrico [fonte 6].

**Por que não há vara de isca viva.** A fibra de vidro (140 moedas, segunda vara do jogo) já é a certa para isso na vida real. Dar esse papel a ela faz a vara mais barata voltar a ser usada no fim do jogo.

**Quem mostra o quê.** `jig` só aparece com voadeira ou lancha; `corrico` só com barco a motor. Antes disso a linha diz "Precisa de barco a motor", sem botão.

### 2.3 Os números [ajuste]

1 é igual a hoje. Coluna vazia é 1.

| Peça | `lance` | `crava` | `rasga` | `puxa` | `gasta` | `sente` | `cai` | `quieta` |
|---|---|---|---|---|---|---|---|---|
| 0 bambu | | | | | | | | |
| 1 fibra de vidro | | 0,9 | 0,8 | | | 0,85 | | |
| 2 grafite | 1,04 | 1,05 | 1,05 | | | 1,2 | | |
| 3 alto módulo | 1,1 | 1,1 | 1,15 | | | 1,35 | | |
| 4 oceânica mista | 0,95 | | 0,95 | 1,1 | | | | |
| 5 roldanas | 0,9 | | | 1,1 | 0,7 | 0,9 | | |
| `leve` | 1,15 / 1 / 0,8 por chumbo | 0,9 | 0,85 | 0,9 | | 1,4 | 0,5 | 0,5 |
| `praia` | 1,25 e arrasto 0,85 | 0,85 | 0,95 | 0,95 | | | 1,3 | |
| `jig` | 0,85 | | 0,9 | 1,1 | | 1,25 | | |
| `fundo` | 0,8 | 1,2 | 1,1 | 1,15 | | 0,85 | 1,2 | |
| `corrico` | 0,65 | | 0,75 | 1,1 | 0,8 | 0,6 | 1,2 | |

Mais dois números que outros desenhos leem: `mexe` (o quanto a ponta anda no jig: `jig` 1,35, resto 1) e `viva` (chance de a isca viva ficar no anzol ao lançar: fibra 1, `leve` 0,95, resto 0,85).

O jeito se soma às três ações de hoje (Macia, Média, Dura): ele multiplica o número da ação escolhida, não a substitui.

### 2.4 Arremesso cheio, em metros, sem vento [medido]

Conta de `tiro` e `voa` (`primeira.js` 315), ponta a 2,6 m da água. Chumbo leve / médio / pesado / extra.

| Vara | Náilon | Multifilamento | Linha de aço |
|---|---|---|---|
| bambu, fibra (hoje, qualquer vara) | 15 / 21 / 22 | 16 / 22 / 24 | 11 / 14 / 14 |
| grafite | 16 / 22 / 23 | 17 / 23 / 25 | 11 / 15 / 15 |
| alto módulo | 17 / 23 / 25 | 18 / 25 / 27 | 12 / 16 / 17 |
| `praia` | 21 / **29** / 32 | 22 / 31 / **34** | 15 / 20 / 21 |
| `leve` | **18** / 21 / 16 | **19** / 22 / 17 | 13 / 14 / 10 |
| `jig` | 13 / 17 / 17 | 13 / 18 / 19 | 9 / 11 / 11 |
| `fundo` | 12 / 15 / 16 / **13** | 12 / 16 / 17 / 14 | 8 / 10 / 10 / 8 |
| `corrico` | 9 / 11 / 12 | 10 / 12 / 12 | 6 / 8 / 8 |

O ganho do arremesso longo é chegar na pedra, no mangue ou no cardume que estoura na superfície sem levar o barco até lá. A tela não diz onde há peixe.

---

## 3. Linhas

### 3.1 As seis de hoje

Mesmo índice, mesmo preço, mesmos números em `MATERIA`. Duas mudam de nome.

| `S.line` | Nome de hoje | Nome novo | Preço | Serve até a força | Ganha | Perde |
|---|---|---|---|---|---|---|
| 0 | Linha de algodão | igual | 0 | 1 | não custa nada | grossa, vai perto |
| 1 | Náilon | igual | 110 | 5 | estica: perdoa erro do freio | de longe a fisgada chega fraca |
| 2 | Multifilamento | igual | 650 | 5 | fina: vai longe, sente tudo, fisga fundo | aparece na água, rala na pedra |
| 3 | Fluorcarbono | igual | 2.200 | 4 | quase some na água, afunda, aguenta raspão | dura, um pouco mais curta |
| 4 | Cabo de aço | **Linha de aço** | 6.500 | 5 | afunda sozinha, dente nenhum corta | arremessa mal, aparece, não perdoa |
| 5 | Fio abissal | **Multifilamento oceânico** (oco, com ponteira) | 15.000 | 5 | fina, muita linha no carretel, ponteira discreta que aguenta raspão | estica pouco: não perdoa a mão pesada. Em água clara perde para o fluorcarbono |

Base real:
- Esticar até arrebentar: náilon e fluorcarbono uns 20% a mais de 30%; multifilamento de menos de 3% a pouco mais de 5% [fonte 1]. O jogo usa 22%, 15% e 3,5%. O 15% do fluorcarbono está abaixo do medido. **Não mexer agora**: mudaria a briga inteira. Fica anotado para quem refizer `briga.js`.
- Fluorcarbono é mais denso que náilon, afunda mais depressa e tem refração perto da água [fonte 4].
- Raspão: a fonte 4 dá vantagem ao fluorcarbono; um teste diz que o náilon ganha do multifilamento, e mais ainda nas grossas [resumo 11].
- Multifilamento foi 7% mais longe com 14 g e 30% com 5 g molhado [fonte 3]. O teste é informal, cinco arremessos de cada.
- Arame de monel ou inox existe para corrico fundo, afunda pelo peso e embaraça se a linha afrouxa [fonte 10]. É daí o nome "linha de aço".
- Ponteira emendada por dentro do multifilamento oco é prática comum em pesca de peixe grande [resumo 13].

### 3.2 Números novos por material [ajuste, menos onde há fonte]

| Material | `lance` | `afunda` | `fina` (grossura na água) |
|---|---|---|---|
| algodão | 0,97 | 0,9 | 1,2 |
| náilon | 1 | 1 | 1 |
| multifilamento | 1,05 (1,1 com chumbo leve) | 0,95 | 0,6 |
| fluorcarbono | 0,97 | 1,12 | 1 |
| aço | 0,75 | 1,5 | 0,7 |
| oceânico | 1 | 1 | 0,6 |

`lance` 1,05 dá os 7% da fonte [medido]. O de 30% não foi copiado: seria exagero no jogo.

### 3.3 O líder: a peça barata que muda tudo

Na vida real quase ninguém amarra o anzol direto no multifilamento. O líder vira uma escolha do conjunto (`d`):

| Valor | Líder | Preço | Efeito |
|---|---|---|---|
| 0 | nenhum | 0 | como hoje |
| 1 | **Líder de fluorcarbono** (`GEAR.lider`) | 120 | a visibilidade da linha passa a no máximo 0,45. Um nó a mais: limite 6% menor (o `NO` que `briga.js` já usa) |
| 2 | **Líder de aço** (`GEAR.aco`, o de hoje) | 420 | dente não corta. A visibilidade passa a no mínimo 0,5 |

Hoje o líder de aço não tem defeito e fica sempre ligado. Com o mínimo de 0,5 a espera por peixe grande sobe de 40 para 44 s; por peixe arisco, de 44 para 66 s, e 25% das esperas passam de 150 s [medido, mesmo valor de visibilidade no multifilamento]. É uma troca de verdade: mar de dente, põe; água clara de robalo, tira.

Quem já comprou o de aço continua com ele ligado em todos os conjuntos.

### 3.4 Peixe arisco

`PERFIL.morde` já multiplica o medo da linha por `medo` (`perfis.js` 141), mas só usa valores abaixo de 1. Cerca de dez espécies desconfiadas ganham `medo:1.8` em `FICHA`. Quais: escolher com fonte na hora de construir. Efeito sobre peixe grande, água clara, metade das vezes [medido]:

| Conjunto | Espera | Nada em 150 s |
|---|---|---|
| náilon médio, chumbo médio | 44 s | 8% |
| fluorcarbono médio | 38 s | 5% |
| **`leve`, fluorcarbono fino, chumbo leve** | **28 s** | **1%** |
| multifilamento médio, sem líder | 66 s | 25% |
| linha de aço | 108 s | 42% |

Com peixe comum e pequeno, nada disso muda a espera. A frase da loja tem de dizer "peixe grande e desconfiado", não "mais peixe".

---

## 4. Iscas e itens

### 4.1 Nomes que saem

A chave no save, o preço e o efeito ficam iguais.

| Chave | Hoje | Novo | Texto |
|---|---|---|---|
| `ouro` | Isca dourada | **Siri mole** | "A isca mais cara da banca. Quase todo peixe aceita." |
| `amuleto` | Amuleto da maré | **Tábua de marés** | "Quem sabe a hora encontra mais peixe raro." |
| `ima` | Ímã de tesouro | **Ímã de pesca** | "Puxa do fundo metal e baú perdido." |

Sem fonte achada para siri mole como isca nobre: é conhecimento comum da pesca no Sul e Sudeste, conferir com o usuário. Os desenhos em `arte.js` mudam junto (amuleto vira caderninho, isca dourada vira siri).

### 4.2 Peças novas dos outros modos de pescar

Preço posto aqui para a conta fechar. Quem manda no efeito é o desenho de cada modo.

| Chave | Nome | Preço | Dura |
|---|---|---|---|
| `jig` | Jig de metal | 600 | sempre |
| `viveiro` | Viveiro de isca viva | 380 | sempre |
| `corrico` | Iscas de corrico | 900 | sempre |

A colher custa 900 e também dura sempre; o jig abaixo dela é de propósito, porque só serve em pé, com a sonda.

---

## 5. Onde cada número entra

Uma função nova junta tudo: **`PESCA.jeito()`** devolve os números do conjunto na mão, já multiplicados (vara, linha e líder). Só ela lê as tabelas. A tabela mora em `dados.js` (`RODS[i].j`, `VARAS`, `LINES[i].j`).

| Número | Lugar exato | O que faz |
|---|---|---|
| `lance`, arrasto | `PESCA.tiro()` (`pesca.js`, fim) | multiplica `v` e `cd`. O alvo do celular já usa a mesma conta (`alvo`, `primeira.js`): o ponto na água continua certo |
| `cai` | `caiu(x,z)`, no `M.caiu({forca:...})` | barulho da isca batendo |
| `quieta` | `mordida.js`, termo `.21*velho` em `mente` | vira `.21*velho*(1-q.quieta)`. Campo novo em `Q`, limitado de 0 a 1 |
| visibilidade e líder | `vis` que `isca(dt)` entrega a `M.passo` | regra da seção 3.3 |
| `afunda` | `vs` em `isca(dt)` | velocidade de descida |
| `crava` | `decide(f)` | multiplica `F`. `fundo` corta pela metade a perda por esticar |
| `rasga` | `comeca(o)` | multiplica `rasgo` |
| `puxa` | `PERFIL.vara` devolve `cl`; `comeca` multiplica | `man` e `rec` da `Briga` |
| `gasta` | `linha.abr` passado à `Briga` | desgaste |
| `fina` | `linha.mm` passado à `Briga` | peso da linha arrastada de lado (`arr` em `step`) |
| `sente` | desenho da ponta por `forca()` (`pesca.js` 323) e o `w` que `tv.js` manda | a ponta mexe mais e o celular vibra mais. **Só aumenta o sinal que já existe** |
| classe da linha | `min(usa(S.line), até da linha)` | troca `usa(S.line)` em `comeca`, `eq` e no texto da Tralha |
| classe da vara | `min(usa(S.rod), até da vara)` | idem |

Sobre `S.line` e `S.rod`: continuam a dizer **a força que a pessoa tem**, o maior degrau comprado. `ECON.motivo`, `limita`, a pesca antiga (`lineD`, `rod().pw`) e o teste de economia leem isso e não mudam. O jeito fica em campos novos.

O chumbo ganha um quarto valor, **Extra pesado, 80 g**, liberado só com a vara de fundo. Ele já sai naturalmente pior no arremesso, porque a conta de `tiro` cai depois de uns 40 g.

---

## 6. Conjuntos prontos

### 6.1 O que é e quantos

Um **conjunto** é: vara, linha, líder, grossura, ação, chumbo, anzol e força máxima. A pessoa deixa alguns prontos no barco e troca de um para o outro com um botão.

| Barco | Prontos | |
|---|---|---|
| Barco a remo | 2 | um na mão, um deitado no banco |
| Canoa caiçara | 2 | |
| Voadeira, Lancha | 3 | suportes na borda |
| Traineira | 4 | |
| Lancha oceânica, Navio | 5 | |

- O save guarda até 5. Num barco menor, os que sobram aparecem como "Ficou em terra" e voltam sozinhos no barco maior. Nada se apaga.
- **Montar e desmontar é livre em qualquer lugar**, como hoje: a caixa de pesca vai junto. O limite é só de quantos ficam a um botão de distância. Assim ninguém fica preso no mar com o conjunto errado.
- No corrico, as linhas de trás podem usar estes mesmos conjuntos (proposta para o desenho do corrico): quem tem três prontos corre três linhas.

### 6.2 Como se troca

Só com a linha fora d'água (`G.st=='idle'`), sem remar e sem estar no leme. Leva 1,1 s: baixa uma vara, sobe a outra. Nada se perde.

| Entrada | Troca rápida | Escolher qual |
|---|---|---|
| Teclado | **C** passa ao próximo (a tecla está livre; ignora com Ctrl, Alt ou Cmd, por causa do painel de teste) | botão Isca |
| Mouse | clicar no botão **Isca** e no conjunto | igual |
| Toque | igual | igual |
| Celular na mão | **Menu**, **Isca**: os conjuntos são as primeiras linhas, o aparelho já para na próxima. Botão grande confirma | deslizar |
| Olhando no barco | mirar o suporte e E, ou Pegar no celular: "Trocar para vara de praia" | |

O último caminho é enfeite: nenhuma troca depende de mirar.

O botão Isca vira a porta porque a barra de baixo já tem seis botões e no celular em pé não cabe mais um. A janela "Escolher isca" (`jogo.js` 294) ganha os conjuntos em cima:

```
ESCOLHER ISCA                                    [Fechar]
 [vara] 1. Leve, fluorcarbono, líder nenhum      Na mão
        Peixe grande e desconfiado, no raso.
 [vara] 2. Praia, multifilamento                 [Usar]
        Longe do barco.
 [vara] 3. Fundo, náilon, líder de aço           [Usar]
        Fundo de pedra e peixe de dente.
        [Linha, vara e chumbo]
 [isca] Camarão x12                              Em uso
 ...
```

A frase de baixo é montada pelas peças. Ela fala do conjunto, nunca do lugar nem de peixe por perto.

### 6.3 A aba Tralha

Em cima, os conjuntos. Embaixo, "Mudar este conjunto", um botão por linha, como já é: **Vara, Linha, Líder, Grossura, Ação, Chumbo, Anzol, Força, Fisgada**. "Força" é o Conjunto de hoje (`S.cl`), com outro nome. "Fisgada" e "Nível" valem para todos.

**Arrumar sozinho.** Um botão monta o conjunto atual com o que a pessoa tem, em três jeitos que se alternam: Discreto, Longe, Fundo. Serve para quem joga do sofá e não quer nove linhas de menu.

**Quem está começando não vê nada disso.** Com uma vara, uma linha e nenhum líder, a Tralha fica como hoje. A lista de conjuntos aparece na primeira compra que dá escolha.

### 6.4 No barco

As varas prontas aparecem no suporte, com a cor de cada uma. Malha própria e simples: 6 pedaços de 4 lados, uns 50 triângulos por vara, no máximo 200. A vara na mão continua a de hoje (`rodMesh`), com a cor da peça em uso. As posições vão para uma tabela `PORTA` em `bordo.js`, por barco, e `testes/bordo.js` confere que não nascem dentro de nada. Entra igual na imagem completa e na leve, porque é malha do convés.

---

## 7. A tela da loja

`render()` com `id=='loja'` (`jogo.js` 288). As abas continuam. Muda o que vai dentro de Varas e Linhas:

```
LOJA                                    2.480 moedas
[Varas] Linhas  Iscas  Itens  Barco  Guardar  Mercado

Força das suas varas: 2 de 5. Vale para todas.

MAIS FORÇA
 [i] Vara de carbono de alto módulo      2.600 [Comprar]
     Todas as suas varas sobem para a força 3.
     Ganha: sente o toque, vai longe.  Perde: rasga fácil.

OUTRO JEITO
 [i] Vara leve de ponta fina               180 [Comprar]
     Ganha: peixe desconfiado.  Perde: não passa da força 2.
 [i] Vara de praia comprida                420 [Comprar]
     Ganha: arremesso de 29 m.  Perde: cai com barulho.

SUAS
 [i] Vara de grafite                       no conjunto 1
 [i] Vara de fibra de vidro                       [Usar]
```

- **Só o próximo degrau** aparece em "Mais força". Os outros ficam atrás de "Ver os próximos", para a pessoa sonhar se quiser. Em TV isso tira quatro linhas de rolagem.
- Um botão por linha, na mesma ordem: o celular na mão anda com `anda` (`tv.js`) sem mudança.
- Os medidores Força e Recolhimento saem. As duas frases dizem mais e cabem em 560 px.
- "Usar" troca o jeito do conjunto da mão. `buy()` ganha esse caso; o resto do `buy` fica igual.
- Ordem dos barcos na aba Barco: remo, canoa, voadeira, lancha, traineira, lancha oceânica, navio. Precisa da lista de ordem que `docs/embarcacoes.md` já pede, porque os índices novos vão para o fim.
- Sonar: linha própria, como em `plano/sonar.md`.

**Motivo antes da loja.** `ECON.motivo` ganha três, com a regra de sempre (só o que a pessoa viveu, um por vez). Contadores em `S.sinais`, que já existe e já é consertado:

| Sinal | Quando soma | Sugere |
|---|---|---|
| `susto` | peixe grande seguiu e desistiu (`r.segue` acabou sem mordida), 3 vezes | líder de fluorcarbono; tendo, vara leve |
| `lento` | a isca levou mais de 14 s até o fundo, 4 vezes | vara de fundo |
| `toca` | a linha ralou na toca, pedra ou raiz (`B.causa` igual a `toco`), 2 vezes | vara de fundo |

Texto de exemplo: "Três peixes vieram olhar e foram embora. Uma linha que aparece menos ajuda com os desconfiados." Nunca diz qual peixe, nem onde.

---

## 8. Sonar e barcos nesta conta

**Sonar.** Vale o desenho de `gra/plano/sonar.md`: seis aparelhos, `S.sn` de 0 a 6, velho por metade do preço na troca. Subindo um por um: 280, 610, 825, 3.600, 9.900 e 32.000, total 47.215. Quem já tem o de hoje fica no nível 3. O último é a coisa mais cara do jogo.

**Canoa caiçara, 350.** Índice 5 de `BOATS`. Cabe entre a segunda linha de compras e a voadeira.

**Lancha oceânica, 11.000.** Índice 6. Entre traineira e navio. É ela que faz a vara de corrico (3.200) valer inteira.

O efeito dos dois é assunto do desenho dos barcos. Aqui entram só como gasto.

---

## 9. A conta inteira

### 9.1 Como foi medido

`testes/economia.js` de hoje, na cópia particular, com a lista de compras trocada. 60 partidas de 14 horas por caso, quatro caminhos, três habilidades. Quatro compradores:

| Comprador | Compras | Soma |
|---|---|---|
| **Só o tronco** (o de hoje: linhas, varas, 4 barcos, cooler, líder de aço, visor) | 20 | 103.950 |
| **Um ramo** (tronco, canoa, jig e vara de jig, sonar até o 4) | 27 | 111.165 |
| **Tudo o que é novo** (tronco, 5 varas, líder, iscas, canoa, lancha oceânica, sonar até o 6) | 37 | 170.765 |
| **A loja inteira** (mais boia, ímã, luvas, lanterna, câmera, hidrofone, tábua de marés, mar profundo) | 46 | 195.365 |

**A simulação não dá nenhuma vantagem às peças novas**: elas só custam. É o pior caso. Jogando de verdade, quem compra a vara certa ganha um pouco mais por minuto.

### 9.2 Quando cada barco é comprado, em horas [medido, metade das partidas]

| Caminho | Quem | Comprador | Voadeira | Lancha | Traineira | Navio | Tudo |
|---|---|---|---|---|---|---|---|
| venda | mediano | só o tronco | 1,3 | 2,2 | 4,0 | 4,4 | 5,3 |
| venda | mediano | um ramo | 1,3 | 3,0 | 4,4 | 5,4 | 5,8 |
| venda | mediano | tudo o que é novo | 1,7 | 3,1 | 4,9 | 6,2 | 7,2 |
| venda | mediano | a loja inteira | 1,8 | 3,5 | 5,7 | 7,1 | 7,5 |
| venda | iniciante | só o tronco | 2,2 | 3,9 | 6,6 | 7,9 | 8,8 |
| venda | iniciante | tudo o que é novo | 3,0 | 5,7 | 8,8 | 10,5 | 11,9 |
| venda | bom | tudo o que é novo | 1,3 | 2,6 | 4,0 | 4,9 | 5,7 |
| esporte | mediano | tudo o que é novo | 1,7 | 3,5 | 4,9 | 6,2 | 7,0 |
| observação | mediano | tudo o que é novo | 2,3 | 4,2 | 6,5 | 7,9 | 9,3 |
| exploração | mediano | tudo o que é novo | 1,3 | 2,7 | 4,2 | 5,2 | 6,3 |

`docs/embarcacoes.md` reclamava que o mediano compra o último barco perto de 5 horas e acaba. Com o que é novo, sobram coisas para querer até perto de 7 horas, sem empurrar ninguém: quem quer só os barcos chega neles no mesmo tempo de hoje.

### 9.3 Minutos entre uma compra e a próxima [medido, metade / 90%]

| Caminho | Quem | Só o tronco | Tudo o que é novo |
|---|---|---|---|
| venda | iniciante | 27 / 78 | 27 / 54 |
| venda | mediano | 27 / 52 | 27 / 52 |
| venda | bom | 26 / 29 | 26 / 28 |
| esporte | mediano | 27 / 53 | 27 / 53 |
| observação | iniciante | 28 / 79 | 28 / 79 |
| observação | mediano | 28 / 57 | 28 / 57 |
| exploração | mediano | 28 / 38 | 28 / 55 |

- O piso de 26 minutos é da simulação: a pessoa de mentira só volta ao porto a cada 25 minutos. No jogo dá para comprar antes.
- As peças baratas (120 a 420) **encurtam** a espera do iniciante: os 90% caem de 78 para 54 minutos, porque há sempre algo ao alcance.
- Ninguém preso: 0 vezes nos quatro compradores. Saída sem ganhar nada: 0,26% com o tronco, 0,14% com tudo o que é novo, nunca três seguidas.
- **Ponto fraco que já existia:** iniciante que só observa espera até 85 minutos por compras de 500 a 1.500 moedas. Os galhos baratos não resolvem, porque ele quer o visor (700). Não é assunto deste desenho; fica registrado.

### 9.4 Ordem sugerida pela loja (e usada na conta)

Náilon 110, fibra 140, líder de fluorcarbono 120, vara leve 180, cooler 480, canoa 350, sonar 1 280, **voadeira 900**, vara de praia 420, líder de aço 420, viveiro 380, multifilamento 650, grafite 750, visor 700, jig 600, vara de jig 950, **lancha 2.600**, sonar 2 e 3, caixa térmica 1.700, vara de fundo 1.500, fluorcarbono 2.200, alto módulo 2.600, **traineira 7.500**, iscas de corrico 900, vara de corrico 3.200, sonar 4, geladeira 5.200, linha de aço 6.500, mista 8.000, sonar 5, **lancha oceânica 11.000**, **navio 16.000**, porão 12.500, oceânico 15.000, roldanas 20.000, sonar 6.

A loja não impõe a ordem. Ela só mostra o que a força e o barco da pessoa alcançam.

---

## 10. Save

Chave `mare-funda-2`, como sempre.

**Novo em `NEW()`:**
- `vg:{}`: varas de galho compradas (`{leve:1}`).
- `conj:[{v:0,l:0,d:0,e:[1,1,1],z:0}]`, `cj:0`: conjuntos e qual está na mão. `t` (força máxima, 0 a 5) é opcional.
- `jv:0`, `jl:0`, `ld:0`: vara, linha e líder na mão.
- `S.eq`, `S.anz` e `S.cl` ficam: são o conjunto da mão. Trocar copia para eles; mudar na Tralha copia de volta. Assim nenhum leitor antigo quebra.

**`fix()`, nesta ordem:**
1. Repara `rods` e `lines`: só inteiros de 0 a 5, sempre com o 0. Hoje isso não é conferido.
2. Save sem `conj` é antigo. `jv = S.rod`, `jl = S.line`, líder 2 se tinha `aco`, senão 0. Monta `conj[0]` com `eq`, `anz` e `cl`.
3. Quem usava de propósito uma peça mais fraca que a melhor: `cl` recebe o menor dos dois degraus em uso (e respeita o `cl` que já havia). A briga dele continua igual.
4. `S.rod = max(rods)`, `S.line = max(lines)`.
5. Cada conjunto: vara que a pessoa não tem vira 0; linha idem; líder sem a peça vira 0; `e` com três números de 0 a 2 (3 no chumbo só com `fundo`); no máximo 5; `cj` dentro da lista.

**Quem já tem, não perde.** O dono do Tridente fica com a de roldanas, mesma força. Uma coisa muda para ele: arremesso 10% mais curto. Se não gostar, a fibra dele agora vale força 5 e arremessa como antes. O dono da linha de aço também passa a arremessar menos, e pode voltar ao náilon na força 5. **Isso merece um aviso só, na primeira vez que abrir**: "Suas varas e linhas agora têm jeitos diferentes, e todas usam a sua melhor força. Dá para trocar em Isca."

Experimentos (`igual()` em `provas.js` 46): fixar `jv=kit.rod`, `jl=kit.line`, `ld=0`, `cj=0`. Sessões à parte já trabalham numa cópia do `S`.

---

## 11. Arquivos que mudam

| Arquivo | O quê |
|---|---|
| `dados.js` | nomes; `ate` e `j` em `RODS` e `LINES`; tabela `VARAS`; `lance`, `afunda` e `fina` em `MATERIA`; quarto chumbo; `GEAR.lider` e `viveiro`; iscas `jig` e `corrico`; textos |
| `perfis.js` | `medo` das espécies ariscas em `FICHA` |
| `mordida.js` | `quieta` em `Q` e no termo de idade de `mente` |
| `pesca.js` | `PESCA.jeito()`, `veste(i)`, `arruma(k)`; `eq`, `tiro`, `caiu`, `isca`, `decide`, `comeca`; aba Tralha; tecla C |
| `jogo.js` | `NEW`, `fix`, `buy`, abas Varas e Linhas, conjuntos na janela da isca, `ACT.porta` |
| `economia.js` | três motivos novos em `motivo`; `conserta` guarda `susto`, `lento` e `toca`; `pratica` por jeito |
| `arte.js` | `rodIcon` aceita a chave do galho; desenho de roldanas no lugar do tridente; ícones de siri, caderninho, líder |
| `primeira.js` | cor da vara e da linha pela peça em uso (`rodMesh`, 338); mais nada |
| `bordo.js` | suportes (`PORTA`), cor em `cabo_` e `ponta_`, animação da troca |
| `tv.js` | `sente` no peso `w` mandado ao celular; nenhum comando novo |
| `provas.js` | `igual()` fixa o conjunto |
| `testes/economia.js`, `testes/loja.js` (novo), `testes/bordo.js` | seção 12 |
| `CLAUDE.md` | `S.line` e `S.rod` são força; jeito só por `PESCA.jeito()` |

`leve.js` não muda: nada aqui mexe em shader.

**Ordem de construir.** Cada etapa fica publicável sozinha.
1. Nomes, `fix()` e força separada do jeito, com todos os números em 1. O jogo fica igual, e os testes provam.
2. Números do tronco, líder, vara leve, de praia e de fundo, e a tela da loja.
3. Conjuntos, tecla C, suportes no barco.
4. Peixes ariscos e os três motivos.
5. Varas de jig e de corrico, junto com esses modos. Antes deles, não aparecem na loja.
6. Canoa, lancha oceânica e sonar na conta, e o teste de economia com os quatro compradores.

---

## 12. Testes

**`node testes/loja.js` (novo, poucos segundos):**
- toda peça que não é a de base ganha em pelo menos um número e perde em pelo menos um, contando também os números de `MATERIA` que já existem; nenhuma vara é igual ou melhor que outra da mesma força em tudo;
- arremesso com a conta de `tiro`: `praia` de 35% a 45% mais longe que a fibra com chumbo médio; nenhuma combinação passa de 36 m sem vento;
- com todos os números em 1, `tiro`, `eq` e `comeca` dão os mesmos valores de hoje nas 27 combinações de grossura, ação e chumbo, para cada uma das seis linhas;
- save antigo de cada feitio (só bambu; tudo comprado; vara fraca em uso; com `cl`; com `aco`; quebrado) abre sem perder peça, moeda nem força de briga;
- conjunto com peça que a pessoa não tem é consertado; trocar de barco grande para bote e voltar devolve os cinco;
- nenhum nome da loja tem "tridente", "abissal", "tesouro", "amuleto" ou "dourada".

**`testes/mordida.js`:** peixe grande arisco com `leve` e fluorcarbono fino morde em até 75% do tempo do náilon médio; peixe pequeno comum não muda mais que 15%; as esperas de hoje com `quieta` 0 ficam idênticas.

**`testes/briga.js`:** rodar com `mat` de 1 a 5 na classe certa. Mediano acima de 88% em todas. `--estilos 100` inteiro, por causa de `puxa` e `gasta`: segurar parado não pode voltar a ganhar com a vara de roldanas.

**`testes/economia.js`:** os quatro compradores da seção 9 como opção. Conferir: só o tronco não piora; mediano que compra tudo o que é novo termina entre 6 e 10 horas; 90% das esperas do mediano abaixo de 60 minutos; ninguém preso.

**`testes/bordo.js`:** suportes não nascem dentro de coisa nenhuma nos barcos.

**Na tela, com gente:** TV com celular, trocar de conjunto em menos de 6 s sem olhar para o aparelho; celular em pé, loja sem palavra cortada em 360 px.

---

## 13. Riscos

- **Peso de escolha.** Onze varas e seis linhas podem cansar. Por isso só o próximo degrau aparece, a Tralha fica simples até haver escolha e existe "Arrumar sozinho". Se ainda pesar, cortar a vara de jig primeiro: a de grafite cobre metade do papel.
- **Diferença que não se sente.** As medidas da briga são quase iguais entre materiais. Se os motivos e as frases não ajudarem, a pessoa não vai notar. A vara de praia e o chumbo extra se veem na hora; a `leve` só se percebe depois de muitos peixes grandes.
- **A vara leve domina no começo?** Custa 180 e até a força 2 quase não tem defeito. O freio é o peixe grande de costa e recife. Se no teste ela virar a única usada até a voadeira, baixar `quieta` para 0,35.
- **Líder de aço com defeito** é a única regra que piora algo que já existia. Se irritar, tirar o mínimo de 0,5 e deixar só a proteção.
- **A conta não inclui o ganho dos modos novos.** Corrico e jig podem pagar mais por minuto e encurtar tudo. Medir de novo quando existirem.
- **Briga fácil demais.** O mediano pega 96% no geral. Se outra frente endurecer a briga, os números de material passam a importar mais, e as faixas da seção 12 mudam.
- **Vara comprida que não parece comprida.** `ROD.L` é 1,95 m para todas. Mudar só para a de praia mexe na câmera e na briga; proposta: deixar igual na primeira versão e só afinar a ponta no desenho.
- **Vibração do celular.** Nada muda no protocolo, mas `sente` 1,4 pode saturar a vibração. Limitar o `w` ao máximo de hoje.

---

## 14. O que não achei em fonte

- Quanto cada metro de vara dá de arremesso, em número. As fontes dizem só que comprida vai mais longe.
- Estudo publicado que ligue tipo de linha a quantidade de peixe. O único experimento achado não foi publicado e é de fabricante de linha [resumo 12]. O efeito no jogo é [ajuste].
- Fluorcarbono estica menos que náilon? A fonte 4 diz que sim; dois testes de laboratório dão valores parecidos [fonte 1, resumo 2].
- Todos os multiplicadores das seções 2.3 e 3.2, os preços, as forças máximas por peça e o número de conjuntos por barco são [ajuste].

## 15. Fontes

1. Teste de laboratório de linhas de 30 libras, quanto cada tipo estica: <https://www.sportfishingmag.com/gallery/gear/2014/11/line-test/>
2. Ensaio de tração, fluorcarbono parecido com náilon: <https://shimadzu.com/an/industries/chemicals/textile/strength-testing-of-various-fi/index.html> [só resumo]
3. Arremesso com multifilamento e náilon, 7% e 30%: <https://www.saltstrong.com/?p=23430>
4. Densidade, refração, raspão e linhas de metal: <https://en.wikipedia.org/wiki/Monofilament_fishing_line> e <https://en.wikipedia.org/wiki/Fishing_line>
5. Potência e ação da vara, isca viva e garateia (governo do Kentucky): <https://fw.ky.gov/Kentucky-Afield/Pages/Kentucky-Afield-Outdoors--Power-vs-Action.aspx>
6. Carbono, vidro e mista: <https://www.fishusa.com/learn/graphite-vs-fiberglass-vs-composite-rods/>
7. Roldanas em vara de corrico: <https://mudhole.com/blogs/product-reviews/how-to-choose-offshore-trolling-rod-guides>
8. Jig lento, peso por fundura (300 g a 60 m, 750 g a 180 m, 1.000 g a 300 m, convertido de pés): <https://www.saltwatersportsman.com/howto/slow-pitch-jig/>
9. Vara de praia por comprimento: <https://www.thefisherman.com/article/surf-rod-selection-size-by-size-applications/>
10. Arame de monel e inox no corrico: <https://www.thefisherman.com/article/risk-aversion-overcoming-wire-line-phobia/>
11. Náilon aguenta mais raspão que multifilamento: <https://www.boatus.com/expert-advice/expert-advice-archive/2015/august/choosing-the-right-fishing-line> [só resumo]
12. O peixe vê a linha?: <https://www.in-fisherman.com/editorial/can-bass-see-line/532213> [só resumo]
13. Ponteira emendada em multifilamento oco: <https://www.marlinmag.com/splice-top-shot-backing-how-to/> [só resumo]
14. Freio em parte da linha, náilon estica até 25%: <https://www.thefisherman.com/article/fight-time-dragging-it-out/>
15. Multifilamento e carretilha elétrica na pesca funda: <https://sportfishingmag.com/?p=46686> [só resumo]
16. Preço real de sondas por tipo (US$ 120 a 4.000), usado para conferir a forma da escada: <https://www.outdoorlife.com/gear/best-fish-finder>

A loja do jogo não usa marca nem nome de empresa. As páginas acima citam marcas; nenhuma foi copiada.
