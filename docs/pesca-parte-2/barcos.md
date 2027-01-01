# Item 5: ficha por barco, canoa caiçara e lancha oceânica

Desenho em texto. Nada aqui é código do jogo. Linhas conferidas em `n-junta` em 31/12/2026, 22h02 UTC (outros mexem na pasta: `pesca.js` andou 4 linhas e entrou `tartaruga.js` durante este estudo). Antes de começar, refaça a lista com
`node gra/plano/barcos-t/classe.js <pasta do jogo>` e `node gra/plano/barcos-t/ctx.js <pasta do jogo>` (mostra o trecho em volta).

Marcas: **[fonte]** lido em fonte; **[resumo]** só visto no resumo da busca; **[bancada]** medido com o `casco.js`, `leme.js` e `oceano.js` do jogo numa cópia minha; **[ajuste]** ajuste do jogo.

## 0. Em poucas linhas

- Hoje são 5 barcos. O jogo lê o número do barco em **518 lugares**: 133 só pegam a medida em `B3` (não quebram) e o resto compara, soma ou usa lista de cinco. Um barco novo no fim da lista (número 5) passaria em todo `S.boat>2` e `S.boat>=e.boat`: a canoa abriria o abismo.
- Conserto: **uma ficha por barco**, em `dados.js`, com campos de nome claro (`porte`, `remo`, `vai`, `guarda`...). Os cinco de hoje ficam com os mesmos números de agora, e um teste novo cobra isso valor por valor.
- Os números 0 a 4 **nunca mudam**. A canoa é o **5** e a lancha oceânica é a **6**. A ordem na loja é outra lista.
- **Canoa caiçara**: 8,00 x 1,07 m, 350 moedas, remo de um lado só. É o barco do silêncio: o peixe quase não percebe a chegada. É também mais rápida e mais estreita que o bote. Paga por isso no vento e no pouco espaço.
- **Lancha oceânica**: 14,5 x 5,0 m, 11.000 moedas, 37 nós. É o barco do corrico: sete linhas, varas laterais que abrem como asas, torre para enxergar longe e cadeira para a briga pesada. Paga por isso no combustível e não vai ao abismo nem ao gelo.

## 1. Onde o jogo compara o barco com número

### 1.1 O que cada grupo vira

`f` é a ficha do barco de agora: `FB()`.

| O que o código faz hoje | Onde (arquivo:linha) | Passa a ser |
|---|---|---|
| **Remo ou motor**, `S.boat?`, `!S.boat`, `&&S.boat`, `==0`, `!=0`, `>0` | baleias 11, 13; bordo 162 (3x); cenas 206, 247, 255, 256, 259, 261, 294; coisas 79 (3x); coleta 104; costeiros 16, 98, 108, 119, 340, 346, 348, 412, 414; economia 176, 187, 189; encontros 108, 110, 114, 138, 139; fundo 10 (2x), 110, 150, 181, 194, 281, 325, 344, 371; leme 19; margem 90, 96, 100; misterio 103; orcas 47, 60, 79, 130, 359, 431; namao 20, 212, 214; perto 4; pesca 31, 38, 89, 132, 169, 187, 190 (2x), 291, 294 (2x), 297, 333; pinguim 112; primeira 195, 198, 201; raros 41; remo 16, 33, 34, 35, 79, 99, 113, 117, 119, 120, 123 (4x); tv 113 | `f.remo` (e `!f.remo`). `NAV.pode` e `LEME.pode` são as duas portas: consertadas elas, metade do resto segue sozinha |
| **Altura de quem fica em pé no bote**, `.46` | casco (`gy`), hidrofone 74, namao 20, orcas 14, pesca 316, primeira 199 e 267, testes/barco 16 | `f.pe` |
| **Tamanho do barco**, `<2 <3 <4 <5 >1 >2 >3 >=2` | ambiente 43; baleias 23, 105, 140; cenas 66, 195, 197 (2x), 199 (2x), 231, 232; costeiros 99, 108, 206, 342, 348, 378 (3x), 390, 408; encontros 85 (3x), 104, 125 (2x), 126, 212, 216; fundo 24 (4x), 27, 112 (4x), 152 (3x), 211, 281, 342, 344, 346, 371, 376, 393; jogo 167, 238; namao 55, 90, 101, 107, 142, 144; orcas 18, 20, 64, 75, 76, 134, 224, 258, 294, 400, 406, 413, 419, 448; pinguim 113, 192; primeira 205; sinais 19; tartaruga 79 (2x), 108, 111, 146, 162, 164, 173 | `f.porte`, com o mesmo sinal e o mesmo número. Sem exceção: porte 0 é tamanho de bote, 3 é tamanho de traineira |
| **Conta com o número** | cenas 173; encontros 212, 214, 216; leme 49; namao 88, 99, 130, 142, 298; primeira 311, 472 | `f.porte` no lugar de `S.boat` |
| **Folga de tamanho por barco igual**, `==3` e `==4` que somam metros | costeiros 47, 75, 111, 157, 253, 316, 346 (3x); fundo 160 | `f.porte==3`, `f.porte==4` |
| **Desenho próprio de um barco**, `==3`, `==4` | baleias 23 (mastro da traineira); jogo 238 (janelas acesas de lado); bordo 115, 267, 404 (2x); namao 90 (bancos da lancha) | continua pelo número (`S.boat==3`): é aquele barco e nenhum outro |
| **Casco de madeira que range** | primeira 206 (`==0 \|\| ==3`) | `f.mad` |
| **Corrimão alto do navio** | coleta 113, 131 (2x), 135, 147 | `f.trilho` |
| **Bomba de porão** | jogo 167 (`==2`) | `f.bomba` |
| **Rádio e carta** | boletim 18, 33 (`>=4`); boletim 33 (`>=3`) | `f.rotas`; `f.baro` |
| **Até onde vai**, `>=e.boat`, `<e.boat` | vida 6, 7, 18; jogo 135; economia 9, 48, 62, 65, 120, 121, 134, 205; atalho 13; grandes 84; boletim 67, 138 | `f.vai`, e `barcoMax` passa a devolver o maior `vai` dos barcos comprados |
| **O que cabe de balde** | balde 13, 32, 33; economia 120; namao 281 | `f.guarda` |
| **Peso que não sobe a bordo** | namao 18 (`kg>150&&S.boat<3`) | `kg>f.ica` |
| **Quanto o peixe consegue puxar o barco** | pesca 325 (`S.boat?400:120`) | `f.reb` |
| **Raio para achar lugar de fundear** | margem 93 | `f.raio` |
| **Casco com número** | casco 60 (`this.i?1:.3`), casco 82 (`this.i>2?0:.5`) | `FB(this.i).remo?.3:1` e `FB(this.i).porte>2?0:.5` |
| **Só guarda ou compara consigo mesmo** (`==S.boat`, `b:S.boat`, chave de memória) | ambiente 38, 45, 46, 47; bordo 54, 125, 131, 133, 148, 196, 202, 257, 330, 350, 360, 386, 392, 394; costeiros 11, 12; fundo 17, 18, 46; hidrofone 68; jogo 24; leme 26; orcas 53, 71; primeira 190, 195, 350, 351, 376; remo 102; sonar 100, 104, 105; som 57; boletim 57, 107; economia 182, 184, 191 | não muda |
| **Só a medida**, `B3[S.boat]` | 133 lugares, no apêndice A | não muda |

### 1.2 Listas de cinco posições

| Lista | Onde | Campo novo |
|---|---|---|
| `[0,0,0,.85,.75]` abrigo do som | ambiente 131 | `abafa` |
| `[1,1,.85,.55,.3]`, `[.15,.12,.05]`, `[1.6,1.5,1.2,.9,.5]` baleia que bate, molha e passa | baleias 139, 140, 186 | `tapaB`, `molhaB`, `passaB` |
| `[0,0,1,3,3]` e as cinco frases do rádio | boletim 26, 29 | `prev`, `radio` |
| `[.07,.06,.12,.17,.24]`, `[.03,.03,.05,.08,.1]` suporte da vara | bordo 137 | `sup:[dx,dy]` |
| `[0,0,.6,3.4,5.5]`, `[.95,1.15,1.35,1.8,3]` ostra e lugar do covo | coleta 93, 104 | `gancho`, `covo` |
| `[1,1.15,1.5,1.9,2]`, `[1.75,2.2,2.6,3.2,3.4]` caixa e balde no convés | fisica 51, 54 | `es`, `zx` (ou `solto`, ver 2.4) |
| `[1,1.6,4,14,60]`, `[1,1.2,1.35,1.5,1.7]`, `[2100,5000,0,0,0]` bicho grande de perto | fundo 175, 343, 348 | `mf`, `espia`, `bate` |
| `[.25,.9,1.3,2,3.6]`, `CALA` | margem 88, 90 | `cabe`, `cala` |
| `[1.35,1.5,1.7,1.75,2.1]` peixe grande no chão | namao 90 | `zb` |
| `[.2,.2,.8,1.5,.8]`, `[.6,.7,.8,1.05]`, `GUINA` | orcas 16, 454, 45 | `tona`, `onO`, `guina` |
| `CORDA`, `LONGE`, `PASSO` | coleta 44 (usa em 57 e 150), 66 (usa em 67) | `corda`, `longe`, `passo` |
| `VEL`, `LKM`, `LEVE/PESADO` por `b<3`, `TETO` | economia 55 a 57, 62, 65, 69, 144 | `vel`, `lkm`, `reg`, `teto` |
| `PES`, `BOTE`, `[1.8,.6,-1.1]` com `.6` | margem 23 a 32; pontos 65 | `pes`, `cir` |
| `B3[0]` e `[-1,.2,1.4]` na água que entra | remo 92 | `B3[S.boat]` e `ent` |
| cores do casco e da cabine em `boatMesh` | oceano 208 | dentro da entrada de cada malha |
| `FIS`, `ZETA` (casco 13, 14); `B3`, `CABINE` (oceano 184, 202); `B4` (leme 11); `MOTOR` (ambiente 33); `CASCO` (som 47); `LUG`, `POSTOS`, `PAREDE`, `NOS`, `SUP`, `LONGE_`, `AJ`, `RADIO`, `MOVEL` (bordo 42, 70, 77, 80, 137, 142, 194, 253, 254); `ONDE` (hidrofone 11) | tabelas com nome | ficam onde estão e ganham as posições 5 e 6 |
| cores de `planta` e de `desenhaFoto`; `boatSprite` (o último `else` é o navio) | bordo 386 e 387; barcos 18 a 28 | entrada própria para 5 e 6; o navio passa a ser `i==4` |

### 1.3 Travas em 4 ou em 5

`atalho 13` e `grandes 84` (`clamp(...,0,4)`), `boletim 137` (`clamp(n('barco'),0,4)`), `economia 65` (`Math.min(...,9)%9`), `economia 134` (`b<4`, `BOATS[b+1]`), `economia 144` (`TETO[4]`), `vida 13` (`s.boats.includes(4)`, que é o navio e fica), `bordo` em `conserta` (`f.b>=0&&f.b<5`: **apagaria a foto tirada na canoa**, vira `BOATS[f.b]`). `boletim 60` já usa `BOATS.length`.

### 1.4 Testes

`testes/baia.js` 78; `testes/barco.js` 26, 29, 43, 47, 50, 58, 61, 77; `testes/bordo.js` 21, 28, 33, 38 (`v*7%5`), 46, 47, 51; `testes/economia.js` 94, 104 (`k%5`), 112, 115, 116, 140, 141, 148, 150, 151, 156, 157, 160 a 165, 173; `testes/peixe3d.js` 28, 30, 32, 42; `testes/som.js` 63. Todos os laços passam a ir até `BOATS.length`, e as listas de números por barco ganham as posições 5 e 6.

## 2. A ficha

### 2.1 Onde fica e como se lê

- Em `dados.js`, dentro de cada `BOATS[i]`, no campo `f`. Física continua em `B3`, `FIS`, `ZETA` e `B4`, na posição do barco.
- Leitura por uma função só, logo depois de `BOATS`: **`FB(b)`** devolve `BOATS[b].f`; sem argumento, a de `S.boat`. O nome está livre em todos os arquivos.
- `ORDEM_B=[0,5,1,2,3,6,4]` é a ordem da loja. `TRONCO=[0,1,2,3,4]` é o caminho principal (quem abre lugar novo); canoa e oceânica são galhos.
- `testes/barco.js` monta o casco sem `dados.js`: passa a carregá-lo antes de `oceano.js` (ele já roda no node). O mesmo em `testes/onda.js`, `mar.js`, `baia.js` e `provas.js` se chamarem `casco.js`.

### 2.2 Todos os campos

As cinco primeiras colunas são **os números de hoje**; é isto que o teste de ouro cobra.

| Campo | O que é | bote 0 | voadeira 1 | lancha 2 | traineira 3 | navio 4 | **canoa 5** | **oceânica 6** |
|---|---|---|---|---|---|---|---|---|
| `porte` | tamanho, para tudo que compara | 0 | 1 | 2 | 3 | 4 | 0 | 3 |
| `remo` | anda a remo | 1 | 0 | 0 | 0 | 0 | 1 | 0 |
| `vai` | maior `ENVS.boat` que alcança | 0 | 1 | 2 | 3 | 4 | 0 | 3 |
| `guarda` | maior recipiente (`BALDE.TIPOS`) | 2 | 2 | 3 | 4 | 4 | 1 | 3 |
| `sonda` | maior nível de sonar (vem de `sonar.md`) | 3 | 5 | 5 | 6 | 6 | 3 | 6 |
| `pe` | quanto o olho sobe em pé (m) | .46 | 0 | 0 | 0 | 0 | .6 | 0 |
| `reb` | força do peixe que arrasta o barco (N) | 120 | 400 | 400 | 400 | 400 | 90 | 400 |
| `ica` | acima deste peso o peixe fica na água (kg) | 150 | 150 | 150 | 1e9 | 1e9 | 60 | 400 |
| `cabe` | água mínima onde o barco pode ser posto (m) | .25 | .9 | 1.3 | 2 | 3.6 | .15 | 1.3 |
| `cala` | água mínima embaixo do casco (m) | 0 | .5 | .7 | 1.2 | 2.8 | 0 | 1.1 |
| `raio` | busca de lugar para fundear (m) | 70 | 70 | 70 | 140 | 280 | 70 | 140 |
| `vel` | viagem no cruzeiro (km/h) | 4.5 | 29.6 | 38 | 15 | 22 | 5.5 | 68 |
| `lkm` | litros por km no cruzeiro | 0 | .205 | .37 | .7 | 1.23 | 0 | 1.5 |
| `reg` | os três passos | LEVE | LEVE | LEVE | PESADO | PESADO | LEVE | OCE |
| `teto` | limite do fiado | 0 | 80 | 250 | 900 | 1700 | 0 | 1700 |
| `corda` | cabo do covo (m) | 45 | 45 | 130 | 520 | 2600 | 30 | 520 |
| `longe` | até onde se enxerga o covo (m) | 0 | 60 | 240 | 900 | 3000 | 0 | 900 |
| `passo` | mão que puxa a corda | .42 | .44 | .46 | .5 | .42 | .42 | .5 |
| `gancho` | alcance a mais na ostra (m) | 0 | 0 | .6 | 3.4 | 5.5 | 0 | .8 |
| `covo` | recuo a partir da proa, ou `[x,z]` | .95 | 1.15 | 1.35 | 1.8 | 3 | [0,1.2] | [-1.45,-4.0] |
| `prev` | dias de previsão | 0 | 0 | 1 | 3 | 3 | 0 | 3 |
| `baro`, `rotas` | pressão; rotas e período | 0,0 | 0,0 | 0,0 | 1,0 | 1,1 | 0,0 | 1,0 |
| `mad` | range | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| `bomba` | bomba de porão | 0 | 0 | 1 | 0 | 0 | 0 | 0 (porte 3 já não junta chuva) |
| `trilho` | corrimão alto | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| `guina` | quanto o bicho vira o barco | 0 | .26 | .21 | .15 | .022 | .3 | .15 |
| `tona` | bicho na tona, folga (m) | .2 | .2 | .8 | 1.5 | .8 | .2 | .9 |
| `onO` | onda da orca (m) | .6 | .7 | .8 | 1.05 | 1.05 | .5 | .95 |
| `abafa` | abrigo do som | 0 | 0 | 0 | .85 | .75 | 0 | .5 |
| `tapaB` | baleia que bate perto | 1 | 1 | .85 | .55 | .3 | 1 | .55 |
| `molhaB` | água que entra nisso | .15 | .12 | .05 | 0 | 0 | .18 | 0 |
| `passaB` | baleia que passa embaixo | 1.6 | 1.5 | 1.2 | .9 | .5 | 1.7 | .95 |
| `mf` | força do bicho no casco (`fundo.js` 175) | 1 | 1.6 | 4 | 14 | 60 | 1.5 | 14 |
| `espia` | altura de quem espia | 1 | 1.2 | 1.35 | 1.5 | 1.7 | 1 | 1.5 |
| `bate` | pancada (N) | 2100 | 5000 | 0 | 0 | 0 | 1500 | 0 |
| `zb` | peixe no chão, a partir do olho (m) | 1.35 | 1.5 | 1.7 | 1.75 | 2.1 | 1.2 | -.55 |
| `es`, `zx` | caixa e balde soltos | 1; 1.75 | 1.15; 2.2 | 1.5; 2.6 | 1.9; 3.2 | 2; 3.4 | usa `solto` | usa `solto` |
| `sup` | suporte da vara | .07,.03 | .06,.03 | .12,.05 | .17,.08 | .24,.1 | .05,.03 | .12,.06 |
| `vira` | olhar de descanso (rad) | 0 | 0 | 0 | 0 | 0 | 0 | 3.1416 |
| `cego` | meia largura que a cabine tapa na proa (rad) | 0 | 0 | 0 | .4 | .4 | 0 | .65 |
| `ruido` | quanto a chegada assusta | 1 | 1 | 1 | 1 | 1 | .35 | 1 |
| `ent` | onde a água entra (z) | -1,.2,1.4 | - | - | - | - | -2.6,-.5,1.6 | - |
| `linhas` | corrico, sugestão para o item 1 | 0 | 2 | 3 | 4 | 2 | 0 | 7 |

`onO` do navio: a lista de hoje só tem quatro números porque o acontecimento pede `S.boat<4`; repita 1.05, que nunca é lido. `molhaB` idem para 3 e 4. `linhas` é número novo e não entra no teste de ouro.

Frases do rádio (`radio`): as cinco de hoje, mais *"O rádio de pilha só conta o tempo de agora."* (canoa) e *"A lancha oceânica recebe três dias e a pressão do ar."*.

### 2.3 Regras de alcance e dinheiro

- `barcoMax(s)` (economia 8) devolve `Math.max(...boats.map(b=>FB(b).vai), FB(s.boat).vai)`. Com os cinco dá o mesmo número de hoje. O nome fica.
- `VIDA.pode`: `FB().vai>=e.boat`. `ECON.pode`: igual, com o barco dado.
- `rotas` (65): o barco que vai é o de agora se `vai>=ao`; senão, entre os comprados que chegam, o de menor `[vai, lkm]`. Assim quem tem traineira e oceânica volta de traineira, que custa menos. `passos(d,b)` troca `b?` por `FB(b).remo?`, e a linha "Remando" usa `vel` do barco a remo que está em uso (canoa 5,5; ir de bote continua `b:0`).
- `limita` (134) e `falta` (vida 7) falam sempre do próximo do **tronco**: `TRONCO.find(i=>FB(i).vai>b)`. Ninguém é mandado comprar a oceânica para abrir lugar.
- `aviso` (48): entre os comprados que chegam, o de menor `vai`.
- `TETO[4]` (144) vira o maior `teto` da lista.
- `OCE=[[.6,1.15],[1,1],[1.16,1.3]]` [ajuste], a partir do consumo lido de barcos desse porte: 9 nós gasta perto de 2,3 L/km, 32 nós perto de 2,9 [resumo].
- `LOJA`: `BOATS.forEach((r,i)=>...)` (jogo 290) vira `ORDEM_B.forEach(i=>...)`. O resto de `buy` já trabalha com o número.

### 2.4 Coisas soltas no convés

`LOOSE.reset` e `step` (fisica 51 a 54) contam tudo a partir do olho, para a frente. Nos dois barcos novos isso não serve: na canoa os bancos ficam no caminho, na oceânica a pescaria é virada para a popa. Campo **`solto`**, só neles; faltando, vale a conta de hoje:

| | caixa `[x,z]` | balde `[x,z]` | limites de z |
|---|---|---|---|
| canoa | [-.12,-.45] | [.16,-.75] | -.9 a 1.6 |
| oceânica | [-1.3,-5.6] | [1.4,-5.2]; com geladeira, [1.4,-3.9] | -6.1 a -3.7 |

`NAMAO.arruma` (212 a 214) não move o recipiente quando há `solto`. `FLOATS.spawn` (item boiando) usa `tz` a partir do olho: na oceânica, de -.3 a .6.

### 2.5 Pescar virado para a popa (só oceânica)

- `FP.look.base` volta a `0` em bichos 695, pesca 297 e pesca 300: passa a `f.vira`. `NAMAO` guarda a base antes (`base0`, `volta`) e devolve, então segue junto.
- Contas de `namao.js` que somam metros "para a frente" do olho: 88, 99, 130, 142. Na oceânica valem, a partir do olho: soltar de lado `-.2`; peixe na água com o líder `-.3`; mão na borda `+.2`. São três campos: `zs`, `za_`, `zm_`; nos cinco, a conta com `porte` continua.
- `pose` (166, peixe batendo no convés): `z=olho+.95` vira `olho+f.zd`, com .95 nos cinco e na canoa e -.55 na oceânica.
- `frente(...)` dos acontecimentos usa a direção do **olhar**, então na oceânica tudo nasce na popa, à vista, sem mudar nada. Só quem quer a proa precisa do `cego` (baleias 23: `r<.4` vira `r<f.cego`).

## 3. Canoa caiçara (barco 5)

### 3.1 O que ela é

Um tronco só, 8,00 m de comprimento e 1,07 m de boca: a boca real é o comprimento dividido por 7,5 [fonte: dossiê IPHAN/NUPAUB], e canoas de 6 a 10 m estão no catálogo da FURG [fonte]. Fundo com 5 cm de madeira, lado com 4,5 e borda com 3 [fonte]: dá perto de 0,39 m³ de madeira, 125 a 190 kg [conta]. No jogo o casco pesa 212 kg [bancada]. O peso real de uma canoa inteira não achei em fonte.

### 3.2 Para digitar

**`BOATS[5]`**: nome `Canoa caiçara`, preço **350** [ajuste], `b:0`, `cast:0`, `calma:0`. Texto: *"De um tronco só, 8 metros. Vai no remo, em silêncio, e chega sem assustar o peixe. Não gosta de vento."*

**`B3[5]`**: `{za:-4, zf:4, zp:-1, b:.535, zm:1, fy:-.02, s0:.34, s1:.66, sp:.52, eye:[0,1,-1.5], per:[2.4,1.5,1.3], lamp:[.2,.85,1.99]}`

- `zp` e `sp` são campos novos: a canoa é fina **dos dois lados**. `zp` é onde a popa começa a afinar e `sp` a altura da borda na ponta de trás. Sem eles nada muda nos outros.
- `hbf` com `zp`: para `z<zp`, `b*(1-((zp-z)/(zp-za))^2.1)^.72`; entre `zp` e `zm`, `b` cheio; para `z>zm`, a proa de sempre. O `.93` da popa reta não vale.
- `shf` com `zp`: para `z<zp`, soma `(sp-s0)*((zp-z)/(zp-za))^2`.
- O olho é de quem está **sentado** (1,00 m); em pé, `f.pe` soma .60.
- `piso` (bordo 109) ganha a mesma subida na popa: `fy+((zp-z)/(zp-za))^3*(sp-fy)*.55`.

**`FIS[5]`**: `{cub:55, tra:15, alt:.05, sec:3.6, casa:[0,0,0]}`. **`ZETA[5]`**: `[.12,.2,.36]`. **`B4[5]`** e **`MOTOR[5]`**: `null`. Tudo [ajuste], conferido na bancada.

### 3.3 Como ela se comporta [bancada]

| | canoa | bote hoje |
|---|---|---|
| peso total com a pessoa | 302 kg | 202 kg |
| calado | 0,110 m | 0,121 m |
| altura metacêntrica | 0,44 sentado, 0,29 em pé | - |
| 10 cm para o lado, sentado / em pé | 3,3° / 5,1° | - |
| 120 N de peixe puxando de lado, sentado / em pé | 4,2° / 13,4° | - |
| velocidade remando | 1,21 m/s | 0,98 m/s |
| virar 90° | 17 s | 11,6 s |
| deriva com 6 m/s de vento de lado | 0,15 m/s | 0,21 m/s |
| água a bordo com 6 m/s de vento, fundeada, 2 min | .11 | .01 |
| com 8 m/s | **enche em 78 s** | .13 |
| vento de 4, 6 e 8 m/s em pé: pico de inclinação | 4°, 8°, 11° | - |

Dois cuidados saem daí:

1. **Quem está em pé senta quando o peixe puxa.** Força na linha acima de 60 N leva o olho de 1,60 a 1,00 m em 0,6 s; abaixo de 35 N por 2 s, levanta. Entra em `motion` (primeira 199), no mesmo lugar do `.46*(1-NAV.e)`: `f.pe*(1-NAV.e)*(1-senta)`. Sem texto: vê-se o mundo baixar.
2. **Vento manda.** Com 5 m/s ela é segura; com 8 m/s a pessoa precisa procurar um canal ou tirar água com o balde (já existe). É o preço do silêncio, e o jogo não avisa: a água na canoa e a onda na borda avisam.

### 3.4 Remo de um lado só

O remo caiçara é curto, com pá em gota. O dossiê diz que o desenho dá *"a máxima estabilidade com o mínimo ruído durante a remada, fatores fundamentais durante a espreita de uma pescaria"* [fonte].

| Constante de `remo.js` | bote | canoa |
|---|---|---|
| remos | 2, com forqueta | 1, na mão |
| ciclo da remada | 1,8 s, 45% na água | 1,25 s, 0,62 s na água |
| curso da pá | arco da forqueta | 1,3 m para trás |
| `K` | o de hoje | 120 |
| lado | os dois | 3 remadas de um lado, 3 do outro |
| ponto da força | na pá | x ±.62, z olho + .55 |
| correção do rumo | iguala as mãos | no fim da puxada a pá empurra de lado, em z -1.6 |
| virar (A ou D) | um remo só | pá aberta a 1,05 m do lado de fora da curva e 280 N de lado em z -2.4 na segunda metade |
| freio e ré (S) | iguais | iguais, com uma pá |
| âncora | proa [0,.55,2.4] | proa [0,.05,2.7], poita de pedra |
| `CABO`, `MOLA`, `SEGURA`, `ARRASTA` | 2, 120, 170, 115 | os mesmos |

- Mesmos comandos do bote: `comando()` devolve `l`, `r`, `s` e nada muda para mouse, toque ou celular. Só muda quem recebe: com `l&&r` a canoa segue reto e troca de lado sozinha; com um só, varre.
- Malha do remo: cabo `tube` raio .016, 1,15 m; pá `box` .17 x .55 x .02, com a ponta em gota (três `quad`). 60 a 70 triângulos. Punho `box` .10 x .03 x .03.
- `alvos()`: pegar o remo em `[.22,.32,-.9]`, âncora em `[0,.2,2.7]`, vara em `[-.17,.4,.3]`. Vara guardada (`descanso`): `[[-.16,.31,-1],[-.02,.2,.9]]`.
- Som: no lugar do rangido da forqueta (`SND.creak`), uma batida seca de madeira na borda a cada troca de lado (`SND.toc(.35)`), e `SND.agua` com 60% do volume.
- Encosto: `cir` = `[[3.2,.3],[1.6,.5],[0,.55],[-1.6,.5],[-3.2,.3]]` no lugar de `BOTE`; `pes` = `[[0,-3.2],[-.35,-1.6],[.35,-1.6],[0,0],[-.35,1.6],[.35,1.6],[0,3.2]]` no lugar de `PES`. [ajuste]
- Esteira: metade da largura da do bote, sem espuma abaixo de 1 m/s.

### 3.5 Silêncio

Hoje a chegada assusta por `barulho=clamp((NAV.vel-.5)*.6+(rapido?.25:0),0,1)` (pesca 121), que `mordida.js` 92 soma à desconfiança. Com a ficha: a parte do barco é multiplicada por `f.ruido` (.35 na canoa) e a da mão (recolher depressa) fica inteira. Nos outros é 1, nada muda. Se o item 1 fizer o motor contar no barulho, é aqui que ele entra.

O ganho no jogo: chegar remando a 1,2 m/s dá .42 de barulho no bote e .15 na canoa. Não achei estudo que meça canoa a remo; o que existe mostra que motor de popa de dois tempos muda o comportamento dos peixes [resumo]. O .35 é [ajuste].

### 3.6 Malha em 3D

Casco pela rotina de hoje (`boatMesh`), com fatias mais juntas nas pontas: `z = za + L*(.5-.5*cos(pi*t/30))` quando há `zp`, e sem o painel da popa. `cap` .03, fundo pintado até `-.2`, madeira (material 1): dentro `#a06c3c`, chão `#8d5b30`, borda `#f0b93e`, fora `#2b6f93`. **856 triângulos** (o bote de hoje tem 1.590).

Peças, na ordem de `box`, `quad`, `tube` e `ring` de `meshKit`:

| # | Peça | Medidas | Cor | Material |
|---|---|---|---|---|
| 1 | chapa (`quad`) | [-0.2,0.545,3.5], [0.2,0.545,3.5], [0.03,0.65,3.97], [-0.03,0.65,3.97] | `#8d5b30` | 1 |
| 2 | chapa (`quad`) | [-0.2,0.445,-3.5], [0.2,0.445,-3.5], [0.03,0.52,-3.97], [-0.03,0.52,-3.97] | `#8d5b30` | 1 |
| 3 | caixa (`box`) | -0.47, 0.215, -1.78, 0.47, 0.25, -1.46 | `#c48d58` | 1 |
| 4 | caixa (`box`) | -0.5, 0.24, 0.15, 0.5, 0.27, 0.35 | `#c48d58` | 1 |
| 5 | caixa (`box`) | -0.45, 0.24, 1.9, 0.45, 0.27, 2.08 | `#c48d58` | 1 |
| 6 | tubo (`tube`) | [0.2,0.27,1.99], [0.2,0.99,1.99], 0.012 | `#4c565c` | 0 |
| 7 | caixa (`box`) | -0.09, 0, 2.62, 0.1, 0.13, 2.82 | `#7d7a72` | 0 |
| 8 | caixa (`box`) | -0.05, 0.13, 2.66, 0.06, 0.18, 2.78 | `#8d8a80` | 0 |
| 9 | anel (`ring`) | 0, 0.06, 2.4, 0.13, 0.018 | `#d8cfb0` | y |
| 10 | anel (`ring`) | 0, 0.025, 2.4, 0.16, 0.018 | `#c9bd98` | y |

Largura livre por dentro, metade: z -3: .31; -2.35: .40; -1.6: .45; de -.75 a 1.2: .46; 1.99: .43; 2.7: .35.

### 3.7 Vista de lado

Folha de 104 x 36, linha d'água em `wl` 26, `X(z)=6+(z+4)*11,76`. Borda pelos pontos 6,20; 18,21; 30,22; 41,22; 53,22; 65,22; 77,22; 88,20; 100,18. Quilha 3 px abaixo da água no meio, subindo nas pontas. Casco `#2b6f93` com faixa `#f0b93e` de 1 px na borda e `#a06c3c` por dentro. Pessoa em `ax` 35, `deck` 0. Remo encostado em x 44 a 62. Bancos em x 32, 55 e 76, 4 px, `#c48d58`.

### 3.8 A bordo

- **Posto** (`POSTOS[5]`): `[{id:'banco',n:'o banco de ré',p:[0,-1.5]}]`. `PAREDE` e `NOS` vazios. Não se anda na canoa.
- **`LUG[5]`**
  - p (coisa pequena): `[-.3,.275,.25,.6] [0,.275,.25,-.2] [.3,.275,.25,-.4] [-.22,.275,1.99,.3] [0,.275,1.99,-.3] [-.24,0,-.75,.7] [.26,0,-.8,-.6] [0,0,-2.35,1.2]`
  - v (vara reserva): `[-.4,.03,.3,.02] [.4,.03,.3,-.02] [0,.03,1.2,0]`
  - c (caixa): `[-.12,-.45,.3] [0,.75,1.5] [.05,-2.35,0]`
- `SUP[5]` `{z:-.6,d:[.2,.55,.65]}`; `RADIO[5]` `[.3,.275,2.0,-.5]`; `ONDE[5]` `[-.3,0,-1.0]`; `LONGE_[5]` `[7.6,2.4]`; `MOVEL[5]` vazio; `AJ[5]` não há.
- Peso das caixas conta: `BORDO.empurra` já faz isso. Balde cheio de 9 kg na borda inclina 1 a 2°.
- **Peixe**: até o cooler (`guarda` 1). Quem tem caixa, geladeira ou porão não perde: `BALDE.nivel` usa o menor, como já faz com o bote. Peixe acima de 60 kg fica na água com o líder. Peixe de mais de .9 m deita ao comprido: em `lugarGrande` o corpo gira 90° quando `d.comp>.9`.
- **Som do casco** (`CASCO[5]`): `[[132,1,.11],[236,.45,.08],[398,.18,.05]]`, madeira maciça, mais surda que a do bote [ajuste].

### 3.9 Onde e quando

Vai à baía, ao manguezal e ao lago (`vai` 0). Aparece na loja desde o começo, logo depois do bote. Sem combustível. Viaja a 5,5 km/h [ajuste].

Motivo na loja (`ECON.motivo`): só depois de **3 peixes desistirem por causa do barulho da chegada** (conta nova `s.sinais.susto`, somada quando o peixe vai embora com `barulho` acima de .2 nos últimos 20 s) e sem ter a canoa: *"Três vezes o peixe foi embora logo que você chegou. A canoa não faz esse barulho."* Entra por último na fila de motivos. O raso não serve de motivo: contra o bote a canoa ganha só 1 cm de calado.

### 3.10 O que só ela faz

1. **Chega sem assustar**: espreita de peixe desconfiado no raso, coisa que nenhum outro barco faz.
2. **Passa no estreito**: 1,07 m de boca contra 1,36 do bote, e anda 23% mais depressa. Contra os barcos a motor ela entra em qualquer gamboa; contra o bote, a diferença no raso é pequena (1 cm), e o texto da loja não promete mais que isso.
3. **O corpo pesa**: ficar em pé alcança mais longe com o olhar e o arremesso; sentar segura a briga.

## 4. Lancha oceânica (barco 6)

### 4.1 O que ela é

14,5 m de casco e 5,0 m de boca, dois motores a diesel, torre, cabine e popa livre para pescar. As medidas seguem barcos reais desse porte: 47 pés e 7 com a plataforma da proa, 16 pés e 6 de boca, calado de 4 pés, dois motores de 838 a 1.136 hp, cruzeiro de 37 nós, máxima de 43, 853 galões, 760 milhas a 9 nós [fonte: página de venda]. Popa de pesca com 130 a 132 pés quadrados, perto de 12 m² [fonte e resumo]; a do jogo tem 12,9 m².

### 4.2 Para digitar

**`BOATS[6]`**: nome `Lancha oceânica`, preço **11.000**, `b:.14` (era .24; baixou no pacote `dinheiro`, para render perto da traineira no corrico), `cast:.22`, `calma:.45` [ajuste]. Texto: *"Fibra, dois motores, torre e varas abertas para o corrico. Chega ao alto-mar em uma hora e meia. Bebe muito."*

**`B3[6]`**: `{za:-6.6, zf:7.9, b:2.5, zm:1, fy:.75, s0:1.35, s1:2.4, eye:[0,2.35,-5.4], per:[3.6,2.7,2.4], lamp:[-1.5,5.05,-2.7]}`

**`FIS[6]`**: `{cub:80, tra:9500, alt:.55, sec:3, casa:[19,13,3.1]}` (o peso da torre já está em `alt` e a área dela em `casa`). **`ZETA[6]`**: `[.085,.2,.36]`.

**`B4[6]`**: `{v:3.6, re:1.5, ta:1.8, tl:1, k:1.1, lenta:650, viagem:2100, cil:6, red:2, pas:4, vol:.55, z:-5.6, corte:320, leme:[0,1.75,-3.4], ferro:[0,2.3,6.6]}`

**`MOTOR[6]`**: `{lenta:650, viagem:2100, cil:6, red:2, pas:4, v:.6, z:-5.6, corte:320}`. São dois motores: some, se sobrar desempenho, um segundo laço com a rotação 1,5% acima e 60% do volume; o batimento lento é a marca do som dela.

**`CASCO[6]`** (som): `[[86,1,.2],[168,.42,.13],[290,.15,.08]]` [ajuste].

### 4.3 Como ela se comporta [bancada]

| | |
|---|---|
| casco vazio / total | 12.728 kg / 22.303 kg |
| calado | 0,845 m (real, com hélice: 1,2 m; por isso `cala` 1.1) |
| altura metacêntrica | 1,64 m com torre, 1,79 sem |
| parada, alto-mar, 9 m/s de vento | balanço médio 3,6°, pico 10°, borda livre 0,70 m |
| marcha cheia | 3,60 m/s (7 nós); chega a 3,2 em 3,2 s |
| virar 90° | 5,4 s, caindo a 3,15 m/s |
| parar / ré | 3,4 s / 1,50 m/s |
| andando com 9 m/s | balanço máximo 11,2°, caturro 7,7°, sem batente |
| andando com 12 m/s | 18,3° e 8,5°, sem batente |

A marcha é a do corrico de propósito: 5 a 9 nós é a faixa real [resumo]. Faixa boa do jogo: 2,6 a 4,1 m/s [ajuste]. Nota: a bancada usou o olho em z -4.6; com -5.4 a pessoa pesa 0,3% do total, sem efeito.

### 4.4 Viagem

`vel` 68 km/h são os 37 nós. `lkm` 1.5 é [ajuste] (era 1.9; baixou na revisão do pacote `dinheiro`, porque no Japão e na Austrália ela ficava em 70% da traineira no corrico): o real fica perto de 2,9 L/km a 32 nós e de 2,3 a 9 nós [resumo].

Só ida, no cruzeiro, em moedas e horas do mundo [conta]. A última coluna é `ECON.ref`, o preço médio de um peixe de lá.

| Lugar | km | lancha oceânica | traineira | um peixe vale |
|---|---|---|---|---|
| Recife de Coral | 160 | 480, 2,4 h | 224, 10,7 h | 388 |
| Alto-mar | 100 | 300, 1,5 h | 140, 6,7 h | 1.219 |
| Costa do Brasil | 50 | 150, 0,7 h | 70, 3,3 h | 190 |
| Caribe | 320 | 960, 4,7 h | 448, 21,3 h | 1.151 |
| Costa da África | 340 | 1.020, 5,0 h | 476, 22,7 h | 1.269 |
| Mediterrâneo | 420 | 1.260, 6,2 h | 588, 28,0 h | 1.023 |
| Atlântico Norte | 460 | 1.380, 6,8 h | 644, 30,7 h | 2.848 |
| Oceano Índico | 460 | 1.380, 6,8 h | 644, 30,7 h | 1.914 |
| Pacífico tropical | 520 | 1.560, 7,6 h | 728, 34,7 h | 1.419 |
| Mar do Japão | 560 | 1.680, 8,2 h | 784, 37,3 h | 1.270 |
| Costa da Austrália | 600 | 1.800, 8,8 h | 840, 40,0 h | 2.024 |

Troca clara: a traineira é barata e lenta, a oceânica é cara e rápida. Nos lugares longe, um peixe médio não paga a ida: quem vai de oceânica precisa pescar bem. `teto` do fiado 1.700, igual ao do navio; a volta para casa nunca é negada, como hoje.

### 4.5 Malha em 3D

Casco por `boatMesh`: `cap` .22, pintura até -.5, fibra (material 3): dentro `#eef1ee`, chão de madeira `#c79a64`, borda `#ffffff`, fora `#1c4468`. Convés da proa fechado de z -3.1 para a frente (`conves`, `#eef2f0`): uma tampa a mais por fatia, na altura de `shf+.03`. **1.412 triângulos** com as asas em pé e **1.448** com elas abertas (traineira 2.226, navio 3.288).

| # | Peça | Medidas | Cor | Material |
|---|---|---|---|---|
| 1 | caixa (`box`) | -1.75, 0.75, -3.1, 1.75, 3, 2 | `#f4f6f3` | 3 |
| 2 | chapa (`quad`) | [-1.75,3,2], [1.75,3,2], [1.35,1.72,4.3], [-1.35,1.72,4.3] | `#20323c` | 6 |
| 3 | chapa (`quad`) * | [1.75,3,2], [1.35,1.72,4.3], [1.35,1.4,4.3], [1.75,1.4,2] | `#f4f6f3` | 3 |
| 4 | chapa (`quad`) * | [1.76,2.05,-2.2], [1.76,2.05,1.8], [1.76,2.7,1.8], [1.76,2.7,-2.2] | `#20323c` | 6 |
| 5 | chapa (`quad`) | [-0.55,0.8,-3.11], [0.15,0.8,-3.11], [0.15,2.65,-3.11], [-0.55,2.65,-3.11] | `#20323c` | 6 |
| 6 | caixa (`box`) | -1.6, 0.75, -3.6, -0.65, 1.2, -3.1 | `#eef1ee` | 3 |
| 7 | caixa (`box`) | 0.35, 0.75, -3.6, 1.6, 1.62, -3.1 | `#eef1ee` | 3 |
| 8 | caixa (`box`) | 0.32, 1.62, -3.62, 1.63, 1.65, -3.08 | `#c3ced2` | 3 |
| 9 | caixa (`box`) | -1.95, 3, -3.25, 1.95, 3.1, 1.6 | `#f4f6f3` | 3 |
| 10 | caixa (`box`) | -1.85, 3.1, 1.4, 1.85, 3.75, 1.55 | `#f4f6f3` | 3 |
| 11 | caixa (`box`) * | 1.75, 3.1, -2.4, 1.85, 3.7, 1.4 | `#f4f6f3` | 3 |
| 12 | caixa (`box`) | -0.75, 3.1, -1.9, 0.75, 4, -1.4 | `#e3e8e6` | 3 |
| 13 | chapa (`quad`) | [-0.7,4,-1.9], [0.7,4,-1.9], [0.6,4.2,-1.45], [-0.6,4.2,-1.45] | `#20323c` | 6 |
| 14 | caixa (`box`) | -1.5, 3.1, -0.9, 1.5, 3.5, -0.3 | `#dfe6e4` | 3 |
| 15 | tubo (`tube`) * | [1.8,3.7,-2.35], [1.65,5.2,-2.6], 0.035 | `#dfe8ea` | 2 |
| 16 | tubo (`tube`) * | [1.8,3.7,1.2], [1.65,5.2,0.6], 0.035 | `#dfe8ea` | 2 |
| 17 | caixa (`box`) | -1.75, 5.2, -2.95, 1.75, 5.28, 0.9 | `#f4f6f3` | 3 |
| 18 | tubo (`tube`) * | [1.6,5.28,-2.6], [0.75,7.3,-1.85], 0.03 | `#dfe8ea` | 2 |
| 19 | tubo (`tube`) * | [1.6,5.28,0.6], [0.75,7.3,-0.5], 0.03 | `#dfe8ea` | 2 |
| 20 | caixa (`box`) | -0.8, 7.24, -1.95, 0.8, 7.3, -0.4 | `#eef2f0` | 3 |
| 21 | tubo (`tube`) * | [0.75,7.3,-1.85], [0.65,9.35,-1.7], 0.025 | `#dfe8ea` | 2 |
| 22 | tubo (`tube`) * | [0.75,7.3,-0.5], [0.65,9.35,-0.6], 0.025 | `#dfe8ea` | 2 |
| 23 | tubo (`tube`) * | [0.72,8.25,-1.78], [0.72,8.25,-0.55], 0.022 | `#dfe8ea` | 2 |
| 24 | tubo (`tube`) | [-0.72,8.25,-0.55], [0.72,8.25,-0.55], 0.022 | `#dfe8ea` | 2 |
| 25 | caixa (`box`) | -0.75, 9.35, -1.8, 0.75, 9.4, -0.5 | `#f4f6f3` | 3 |
| 26 | tubo (`tube`) | [1.15,0.75,-3.95], [1.15,3.95,-3.3], 0.022 | `#dfe8ea` | 2 |
| 27 | tubo (`tube`) | [1.55,0.75,-3.95], [1.55,3.95,-3.3], 0.022 | `#dfe8ea` | 2 |
| 28 | tubo (`tube`) | [1.15,1.2,-3.86], [1.55,1.2,-3.86], 0.018 | `#dfe8ea` | 2 |
| 29 | tubo (`tube`) | [1.15,1.65,-3.77], [1.55,1.65,-3.77], 0.018 | `#dfe8ea` | 2 |
| 30 | tubo (`tube`) | [1.15,2.1,-3.68], [1.55,2.1,-3.68], 0.018 | `#dfe8ea` | 2 |
| 31 | tubo (`tube`) | [1.15,2.55,-3.58], [1.55,2.55,-3.58], 0.018 | `#dfe8ea` | 2 |
| 32 | tubo (`tube`) | [0,0.75,-4.35], [0,1.3,-4.35], 0.09 | `#c3ced2` | 2 |
| 33 | caixa (`box`) | -0.3, 1.3, -4.65, 0.3, 1.38, -4.05 | `#a5683c` | 1 |
| 34 | caixa (`box`) | -0.3, 1.38, -4.12, 0.3, 1.95, -4.05 | `#a5683c` | 1 |
| 35 | caixa (`box`) * | 0.3, 1.55, -4.6, 0.36, 1.6, -4.08 | `#a5683c` | 1 |
| 36 | tubo (`tube`) * | [0.2,1.3,-4.62], [0.2,0.98,-4.95], 0.02 | `#c3ced2` | 2 |
| 37 | caixa (`box`) | -0.28, 0.95, -5.01, 0.28, 1, -4.86 | `#a5683c` | 1 |
| 38 | tubo (`tube`) | [0,1.38,-4.6], [0,1.52,-4.68], 0.03 | `#20282e` | 0 |
| 39 | tubo (`tube`) * | [2.1,1.36,-6], [2.18,1.62,-6.12], 0.03 | `#dfe8ea` | 2 |
| 40 | tubo (`tube`) * | [2.18,1.36,-5.1], [2.3,1.62,-5.2], 0.03 | `#dfe8ea` | 2 |
| 41 | tubo (`tube`) * | [2.2,1.36,-4.1], [2.32,1.62,-4.2], 0.03 | `#dfe8ea` | 2 |
| 42 | tubo (`tube`) | [-1.9,4,-3.2], [1.1,4,-3.2], 0.022 | `#dfe8ea` | 2 |
| 43 | tubo (`tube`) * | [1.9,3.1,-3.2], [1.9,4,-3.2], 0.022 | `#dfe8ea` | 2 |
| 44 | tubo (`tube`) * | [1.9,4,-3.2], [1.85,3.95,-2.4], 0.022 | `#dfe8ea` | 2 |
| 45 | tubo (`tube`) * | [2.3,1.55,2.6], [1.75,2.1,5.4], 0.02 | `#dfe8ea` | 2 |
| 46 | tubo (`tube`) * | [1.75,2.1,5.4], [0.15,2.95,7.7], 0.02 | `#dfe8ea` | 2 |
| 47 | tubo (`tube`) * | [2.05,1.5,3.9], [2.05,1.85,3.9], 0.016 | `#c3ced2` | 2 |
| 48 | tubo (`tube`) * | [1.75,1.7,5.4], [1.75,2.1,5.4], 0.016 | `#c3ced2` | 2 |
| 49 | tubo (`tube`) * | [0.95,2.05,6.7], [0.95,2.55,6.7], 0.016 | `#c3ced2` | 2 |
| 50 | caixa (`box`) | -0.09, 2.35, 7.3, 0.09, 2.45, 8.3 | `#c3ced2` | 2 |
| 51 | caixa (`box`) | -0.2, 1.98, 6.35, 0.2, 2.2, 6.65 | `#c3ced2` | 2 |
| 52 | caixa (`box`) | -0.45, 0.78, -6.63, 0.45, 1.32, -6.58 | `#dfe6e4` | 3 |

Na tabela, `*` repete a peça com o x trocado de sinal.

**Asas (varas laterais).** Malha à parte, 9,5 m [ajuste; o real em barcos menores vai de 5,5 a 9 m, resumo].

Em pé:

| # | Peça | Medidas | Cor | Material |
|---|---|---|---|---|
| 1 | tubo (`tube`) * | [1.9,3.4,-1.2], [2.4,11.8,-5.6], 0.035 | `#e8edf0` | 2, 5 |

Aberta (a segunda peça é o cabo de aço que segura):

| # | Peça | Medidas | Cor | Material |
|---|---|---|---|---|
| 1 | tubo (`tube`) * | [1.9,3.4,-1.2], [10.5,6,-4.2], 0.035 | `#e8edf0` | 2, 5 |
| 2 | tubo (`tube`) * | [1.9,4.4,-1.2], [7.4,5.06,-3.12], 0.008 | `#c3ced2` | 2, 4 |

- Base em `[±1.9,3.4,-1.2]`. Em pé a ponta fica em `[±2.4,11.8,-5.6]`; aberta, em `[±10.5,6.0,-4.2]`. Giram em 3 s, com `sv(0,1,t/3)`, interpolando a **direção** (não a ponta, senão encolhem).
- Dois prendedores em cada uma: a 62% e a 100% do comprimento. O item 1 prende neles as linhas; ao morder, a linha solta do prendedor e a vara verga de repente.
- Fecham sozinhas quando não há 12 m livres de um dos lados (`MARGEM.livre`), para não atravessar cais, mangue nem navio.
- Desenhadas nas duas imagens com a mesma malha (`LEVE` recebe o mesmo formato). Sem brilho novo nem sombra nova.

**O que se vê de cada lugar** (conferido em perspectiva): da popa, uma faixa da borda e o mar limpo atrás; da cadeira, igual, 18 cm mais baixo; do comando, a proa por cima do painel e, virando para trás, a popa inteira e a esteira; da torre, tudo em volta.

### 4.6 Vista de lado

Folha de 184 x 138, `wl` 116, **popa à direita**, para a pessoa pescar por cima dela como nos outros. `X(z)=176-(z+6.6)*11,76`, `Y(y)=116-y*11,76`. `ax` 162, `deck` -9. Borda do casco: 176,100; 134,100; 98,100; 87,100; 63,99; 40,96; 22,92; 5,88.

| Forma | x, y, largura, altura (ou de, até) | Cor |
|---|---|---|
| cabine | 75,81,60,26 | `#f4f6f3` |
| vidro da cabine | 78,84,47,8 e triângulo 75,81; 48,96; 75,96 | `#20323c` |
| piso do comando | 80,80,57,1 | `#f4f6f3` |
| parapeito | 82,72,45,8 e 80,72,2,8 | `#f4f6f3` |
| painel | 115,69,6,11 | `#e3e8e6` |
| banco | 102,75,7,5 | `#dfe6e4` |
| teto | 88,54,45,1 | `#f4f6f3` |
| pés do teto | 126,72 a 129,55; 84,72 a 91,55 | `#dfe8ea` |
| plataforma da torre | 103,30,18,1 | `#eef2f0` |
| topo da torre | 104,5,16,1 | `#f4f6f3` |
| pés da torre | 129,54 a 120,30; 91,54 a 104,30; 120,30 a 118,6; 104,30 a 105,6; 119,19 a 105,19 | `#dfe8ea` |
| escada | 145,107 a 137,70 | `#dfe8ea` |
| bancada de isca | 135,97,6,10 | `#eef1ee` |
| cadeira | pé 150,107 a 150,101; assento 146,100,7,1; encosto 146,93,1,7; apoio dos pés 153,101 a 157,104 | `#c3ced2`, `#a5683c` |
| porta-varas | 169,100 a 170,97; 158,100 a 160,97; 147,100 a 148,97 | `#dfe8ea` |
| corrimão da proa | 68,98 a 35,91 a 8,81; pés em 53, 35 e 20 | `#dfe8ea` |
| plataforma da proa | 1,87,12,1 | `#c3ced2` |
| asa em pé | 112,76 a 151,0 (a ponta sai da folha) | `#e8edf0` |

Janelas acesas de noite (jogo 238): 82, 92, 102 e 112, na altura 86, só com `S.boat==6`.

### 4.7 Postos

| id | nome | p `[x,z]` | mais |
|---|---|---|---|
| popa | a popa | 0, -5.4 | posto 0, igual ao olho |
| bombordo | bombordo | -1.7, -5.3 | |
| boreste | boreste | 1.7, -5.3 | |
| cadeira | a cadeira | 0, -4.35 | `senta:.18` (olho mais baixo, sem escada nem escuro) |
| comando | o comando | 0, -2.65 | `dentro:1, y:3.1` |
| torre | a torre | 0, -1.15 | `dentro:1, y:7.3` |
| proa | a proa | 0, 5.2 | `y:1.76` |

- `PAREDE[6]` `[[-2.5,-3.62,2.5,8],[-.3,-5.03,.3,-4.7]]`; `NOS[6]` `[[.55,-5.4],[.55,-4.4],[-.55,-5.4],[-.55,-4.4]]`.
- Caminhos medidos com o mesmo `caminho` do jogo: popa ao bordo 1,70 m; bordo a bordo 3,40; bordo à cadeira 1,95; popa à cadeira 2,10. Todos livres.
- Comando, torre e proa passam pela troca com escurecer que já existe para a cabine e a ponte (`y`).
- `timao` (bordo 115) ganha o caso 6: `[0,4.02,-2.0]`. `CABINE[6]` não existe: quem lê `CABINE[S.boat]` (bordo 115, 202, 203, 267, 306, 342, 349) precisa aceitar a falta. Vidro embaçado e porta não se aplicam: o comando é aberto.
- Na proa se pesca parado, não com as asas abertas.

### 4.8 A bordo

- **`LUG[6]`**
  - p: `[-1.42,1.205,-3.34,.4] [-1.05,1.205,-3.3,-.3] [-.72,1.205,-3.36,.2]` no banco; `[1.05,1.655,-3.34,3.3] [1.38,1.655,-3.3,2.9] [.75,1.655,-3.4,.2]` na bancada; `[-2.28,1.385,-3.5,.4] [2.28,1.385,-3.5,-.4]` na borda
  - v: `[-2.02,1.1,-4.8,0] [2.02,1.1,-4.8,0] [-1.98,.8,-4.8,0]`
  - c: `[-1.35,-5.9,.3] [1.3,-5.95,1.2] [.9,-3.85,.1]`
- `SUP[6]` `{z:-5.0,d:[.3,.7,-.5]}` (aponta para trás); `RADIO[6]` `[.5,1.655,-3.3,3.0]`; `ONDE[6]` `[-1.88,.76,-3.38]`; `LONGE_[6]` `[15,6.5]`; `MOVEL[6]` vazio.
- **Mestre** (`AJ[6]`, com altura no quarto número): folga `[.9,-2.3,0,3.1]`, isca `[-1.2,-3.9,3.1,0]`, vigia `[.35,-1.0,0,7.3]`. A tarefa `rede` aqui se chama *"Preparar as iscas"*. Hoje `AJ` não tem altura: some o quarto número onde o corpo é desenhado (0 nos outros).
- `RIT.so` continua `[3,4]`: dormir a bordo segue da traineira e do navio.
- **Peixe**: até a geladeira (`guarda` 3). Porão, não.
- **Peixe grande**: porta na popa. Até 400 kg entra a bordo e deita atravessado em `[0,-5.95]`, com a pessoa em z -4.8 olhando para trás e a cadeira virada para a proa. Acima disso fica na água, no líder.

### 4.9 Onde e quando

Na loja entre a traineira e o navio. Vai aos mesmos lugares da traineira (`vai` 3); abismo e gelo continuam só do navio.

Motivo na loja: com a traineira, depois de **40 horas do mundo dentro de viagem** (conta nova `s.sinais.mar`, somada em `navega`) e sem a oceânica: *"Você já passou 40 horas só viajando. A lancha oceânica faz o mesmo caminho em um quarto do tempo e gasta mais que o dobro."* As duas contas saem de `vel` e `lkm`.

### 4.10 O que só ela faz

1. **Corrico de verdade, sete linhas**: duas curtas na esteira, duas em cada asa (62% e ponta) e uma longa no meio. Distâncias reais: curtas a 3 a 18 m, asas a 36 m e mais, a do meio a 60 a 75 m [fonte]. Os outros barcos a motor fazem com 2, 3, 4 e 2 linhas.
2. **Cadeira de briga**: a pessoa senta e o corpo trabalha. Em pé, a maioria aguenta até perto de 10 kg de freio; sentado e preso à cadeira, bem mais [resumo]. Campo para o item 2: `apoia` vale 1 em pé e **1.6** na cadeira [ajuste], multiplicando a força que a pessoa segura sem cansar.
3. **O mestre no leme**: durante a briga ele mantém a popa virada para o peixe, girando no máximo 4° por segundo, e dá ré até 1,5 m/s quando resta menos de um quarto da linha. Ninguém pilota e briga ao mesmo tempo.
4. **Torre**: olho a 8,9 m em vez de 2,35. Mais mar à vista, então ave, entulho e sombra aparecem antes. Nenhum texto. Da torre se pilota, não se pesca.

Como o mestre entra: `LEME` ganha `auto(rumo, gas)`, usado só no lugar do que `comando(dedos)` devolve. Hoje `comando` exige `G.st=='idle'` e `modo` recolhe a linha: o corrico (item 1) precisa abrir as duas portas, e o mestre usa a mesma abertura.

## 5. Comandos

Nada novo exige pontaria no celular.

| Ação | Mouse e teclado | Toque | Celular na mão |
|---|---|---|---|
| Remar a canoa | W, A, D, S; meio e lados da tela | terços da tela | botão grande e inclinar, como no bote |
| Sentar e levantar na canoa | sozinho, pela força | sozinho | sozinho |
| Ir ao posto (cadeira, comando, torre, proa) | olhar e E, ou lista A bordo | botão e lista A bordo | Menu, lista A bordo |
| Abrir e fechar as asas | E olhando a base delas, ou linha *"Abrir as varas laterais"* na lista A bordo | a mesma linha | a mesma linha |
| Pilotar no comando | W, A, D, S | lados da tela | botão grande e inclinar |
| Mestre | sozinho na briga | sozinho | sozinho |

Com peixe na linha, E continua levando para o lado do peixe (`BORDO.troca`). Na oceânica, se a linha passou de 120 N nos últimos 5 s [ajuste], o primeiro E vai para a **cadeira**; o próximo, para o bordo. Vale a força, nunca o peso do peixe, para o botão não contar o que está na linha. O alvo do E é o mais perto do olhar, com a mesma folga de hoje.

Nas duas imagens o custo é menor que o da traineira. Nenhum desenho novo por quadro além da asa (um) e do remo da canoa (um, no lugar de dois).

## 6. Save

- Chave igual (`mare-funda-2`). Nenhum campo novo obrigatório em `NEW()`: `boat` e `boats` já existem. `sinais.susto` e `sinais.mar` nascem dentro do `sinais` de hoje, com 0 se faltarem (`ECON.conserta`).
- `fix()` passa a conferir: `s.boats` vira lista de inteiros que existem em `BOATS`, sem repetição e sempre com 0; `s.boat` tem de existir, senão vira o de maior `vai` comprado; se existe e não está em `s.boats`, entra na lista (ninguém perde o barco em que estava). Hoje um save estragado aqui derruba a tela.
- `bordo.conserta`: foto com `BOATS[f.b]`, não `f.b<5`. `casa.m` cresce sozinho: `arruma0()` já percorre `LUG`.
- Balde, sonar, fiado, fotos e coisas a bordo: ninguém perde. O que não cabe na canoa fica guardado e volta no barco maior, como hoje no bote.
- Cenas prontas, saídas, experimentos e `BOLETIM` usam os números 0 a 4: seguem iguais.
- Um save com barco 5 ou 6 aberto numa página antiga ainda em memória quebraria. A página recarrega a cada visita; registre no resumo de publicação e publique tudo junto.
- `boats.includes(4)` em `vida.js` 13 continua: fala do navio.

## 7. O que muda em cada arquivo

| Arquivo | O que muda |
|---|---|
| `dados.js` | campo `f` nos cinco, `BOATS[5]` e `[6]`, `FB`, `ORDEM_B`, `TRONCO`, `OCE` |
| `oceano.js` | `B3[5]`, `B3[6]`, `zp` e `sp` em `hbf` e `shf`, `boatMesh` com as duas malhas, convés fechado, malha das asas |
| `casco.js` | `FIS`, `ZETA`, linhas 60 e 82, altura da pessoa por `f.pe` |
| `leme.js` | `B4[6]`, `pode`, som da âncora por `porte`, `auto` |
| `remo.js` | `pode`, constantes por barco, pá única, `ent` em `alaga`, malha do remo caiçara |
| `primeira.js` | `f.pe`, sentar com a força, `f.mad`, asas no desenho, `porte` |
| `leve.js` | desenho das asas e do remo novo, com a mesma malha |
| `bordo.js` | tabelas 5 e 6, `senta`, `timao`, falta de `CABINE`, mestre com altura, cadeira no E, asas na lista, `conserta` |
| `barcos.js`, `jogo.js` | dois desenhos de lado, ordem da loja, `fix()`, janelas acesas, bomba, chuva |
| `economia.js`, `vida.js`, `balde.js` | `vai`, `guarda`, `vel`, `lkm`, `teto`, `reg`, dois motivos |
| `namao.js` | `ica`, `zb`, `zs`, `za_`, `zm_`, `zd`, peixe ao comprido na canoa |
| `pesca.js`, `mordida.js` | `remo`, `reb`, `ruido`, `vira` |
| `margem.js`, `pontos.js`, `coleta.js`, `fisica.js`, `hidrofone.js`, `ambiente.js`, `som.js`, `boletim.js`, `sonar.js`, `tv.js` | listas de cinco viram campo; posições 5 e 6 |
| `baleias.js`, `cenas.js`, `costeiros.js`, `encontros.js`, `fundo.js`, `orcas.js`, `perto.js`, `pinguim.js`, `raros.js`, `tartaruga.js`, `grandes.js`, `atalho.js`, `misterio.js`, `coisas.js`, `sinais.js`, `bichos.js` | só trocar a comparação, pela tabela 1.1 |
| `testes/` | ver parte 8; arquivo novo `barcos.js` |
| `CLAUDE.md`, `docs/embarcacoes.md` | a regra da ficha e o que já foi feito |

## 8. Testes

1. **`node testes/barcos.js` (novo, 1 s), de ouro.** Antes de trocar qualquer linha, grava em `testes/barcos-ouro.json` o valor de cada campo para os barcos 0 a 4, lido do código de hoje. Depois da troca, `FB(b)` tem de devolver o mesmo, campo por campo. Também: todo barco tem todos os campos; `ORDEM_B` tem cada barco uma vez; todas as tabelas com nome têm `BOATS.length` posições.
2. **Sobra zero.** No mesmo teste, procurar `S.boat` seguido de `<`, `>`, `==` e número em todos os `.js` e aceitar só a lista curta de "desenho próprio" da tabela 1.1. Sem isso, um colega volta a escrever `S.boat>2`.
3. **A canoa não abre nada**: com `boats:[0,5]`, os lugares liberados são os mesmos de `[0]`; `limita` manda comprar a voadeira; com `[0,1,2,3,6]`, manda o navio. Com `[0,3,6]` fora de casa e sem o barco, volta de traineira.
4. **`testes/barco.js`**, laços até o fim da lista, e números novos: canoa com calado .11 ± .01 e altura metacêntrica de .25 a .35 em pé; 10 cm em pé inclina de 4 a 6,5°; 120 N sentado abaixo de 6°; 1,1 a 1,35 m/s remando; 90° em menos de 20 s; seca até 5 m/s e cheia em menos de 3 min com 8 m/s. Oceânica: 3,4 a 3,8 m/s, 90° de 4 a 8 s, nenhum batente com 12 m/s. O limite de hoje "ré entre .3 e 1.2" passa a ser 85% a 115% do `re` de cada barco.
5. **`testes/bordo.js`**, 7 barcos: nada nasce dentro de nada, caminhos livres, posto 0 igual ao olho, nenhuma coisa fora do casco. As posições de `LUG` e `ONDE` da oceânica foram conferidas à mão contra as peças; é este teste que decide.
6. **`testes/economia.js`**: laços e `NIVEL` com a oceânica no alto-mar. Exigir que ninguém fique preso com 0 moedas em nenhum lugar, com nenhum barco, e que o ganho por minuto da oceânica fique até 25% da traineira, para mais ou menos, com o corrico pronto.
7. **`testes/som.js`, `peixe3d.js`, `coleta.js`, `baia.js`**: laços até `BOATS.length`; em `baia.js`, a canoa acha lugar em todas as partidas e a oceânica fundeia com 1,1 m sob o casco.
8. **Save**: partida antiga; `boats` com texto, repetido, vazio e 99; `boat` não comprado; foto na canoa que sobrevive a `conserta`.
9. **No navegador**, uma por vez, na imagem completa e na leve (Ajustes): `?evento=` com um acontecimento da baía e `&barco=5`; `?evento=` com um de alto-mar e `&barco=6` (a trava em 4 do `atalho.js` tem de sair antes). Olhar a canoa em pé e sentada, com as mãos e o remo, a oceânica nos sete postos, as asas abrindo, e em pé e deitado no telefone.

## 9. Riscos

- **O maior é trocar 200 comparações à mão.** Faça primeiro só a ficha, sem barco novo, com o teste de ouro e a bateria inteira verde; só depois entram os dois barcos.
- **Barco escondido por `S.boat?`**: 100 lugares. Um esquecido faria a canoa ter motor. O teste 2 não pega esse caso; procure também `S.boat?` e `!S.boat`.
- **Pescar virado para a popa** é novo. O que supõe a proa na frente (`namao.js`, itens boiando, covo) está em 2.4 e 2.5, mas a tela é que confirma.
- **Canoa em água braba** pode irritar: enche em 78 s com 8 m/s. Se nos testes com gente isso virar castigo, baixe o `ent` para dois pontos ou suba `s0` para .37 antes de mexer no vento.
- **Ondas de cena** (cenas 195, encontros 85) têm altura mínima de 3,4 a 3,6 m para porte 0. Na canoa, isso é afundar. Os encontros severos só vêm com contrato ou escolha, e nela convém não oferecer: `f.porte<1&&S.boat!=0` fica fora de `oferta`.
- **O preço de 11.000 e o consumo** só fecham com o corrico rendendo. Meça com o item 1 pronto.
- **Junção**: `pesca.js`, `primeira.js`, `leme.js` e `bordo.js` também mudam nos itens 1, 2 e 4. A ficha deve entrar antes deles.
- **Desempenho na TV**: menos triângulos que a traineira, mas a torre tem 24 tubos finos que piscam de longe. Do próprio barco não se nota; nas cenas em que o barco é visto de fora, conferir.

## 10. Ordem da obra

1. Teste de ouro com o código de hoje.
2. Ficha, troca das comparações e listas, bateria inteira. Nada muda para quem joga.
3. `fix()` e `conserta`.
4. Canoa: casco, remo, sentar, malha, coisas a bordo, loja.
5. Lancha oceânica sem corrico: casco, leme, malha, postos, porta da popa, loja.
6. Asas, cadeira e mestre junto com os itens 1 e 2.

## 11. Fontes

Lidas:
- Dossiê IPHAN/NUPAUB, *O feitio da canoa caiçara de um só tronco*: boca, espessura, remo em gota, silêncio na espreita. <https://nupaub.fflch.usp.br/sites/nupaub.fflch.usp.br/files/DOSSI%C3%8A%20IPHAN%20V14.pdf>
- FURG, catálogo de aparelhos e embarcações de pesca: canoas de 6 a 10 m. <https://cienciasdomarbrasil.furg.br/images/livros/LivroCatalogoDosAparelhosDeEmbarcacoesDePesca.pdf>
- FAO, estabilidade de barco de pesca pequeno. <https://www.fao.org/4/i0625e/i0625e.pdf>
- Página de venda de lancha oceânica com torre: medidas, motores, velocidade, tanque. <https://www.yachtbuyer.com/en-us/hatteras/new/gt45x-tower>
- Página de venda de lancha de 45 pés: popa de 132 pés quadrados. <https://www.yachtbuyer.com/en-gb/hatteras/new/hatteras-45-convertible-gen2>
- Corrico, seis arranjos de linhas e distâncias. <https://www.sportfishingmag.com/boats/boating-skills/six-patterns-successful-offshore-trolling/>
- Corrico, varas laterais e linha do meio. <https://www.saltwatersportsman.com/story/howto/top-offshore-trolling-tips/>
- Consumo por milha em barcos de 30 e 65 pés. <https://www.sportfishingmag.com/?p=53907>

Só no resumo da busca (confirmar antes de citar como fato):
- Altura com torre e área da popa: <https://boats.iboats.com/2017-rampage-yachts-45-convertible/1656757.html>
- Consumo a 9, 20 e 32 nós, em fórum: <https://yachtforums.com/goto/post?id=342914>
- Comprimento das varas laterais: <https://www.saltwatersportsman.com/?p=53518>, <https://onthewater.com/spread-em-out-a-guide-to-adding-outriggers-to-your-boat>
- Velocidade do corrico, 5 a 9 nós: <https://mudhole.com/pages/gear-guide/offshore-trolling-gear-guide>, <https://fishingbooker.com/blog/trolling-fishing-technique/>
- Freio em pé e na cadeira: <https://www.saltwatersportsman.com/?p=48717>, <https://powerandmotoryacht.com/sportfishing/fighting-chair-physics/>
- Barulho de motor e peixe: <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5832755/>

Não achei em fonte: peso de uma canoa inteira, medida da cadeira, altura da plataforma da torre, e uma canoa a remo pescando de corrico na região (por isso `linhas` 0 nela; em Iguape, "corrico" é o nome de uma rede [resumo], então o jogo deve explicar a palavra na primeira vez).


## Apêndice A. Lista completa, tirada por programa

518 leituras de `S.boat` nos `.js` da raiz. Em "TABELA" e "LISTA" o número do barco é o índice; em "VERDADE", o trecho em volta diz se é remo ou motor.

```
## B3[] (133)
ambiente.js:40  ambiente.js:53  ambiente.js:125  baleias.js:15  baleias.js:21  baleias.js:95  baleias.js:104  baleias.js:121  baleias.js:139  baleias.js:177  bichos.js:307  boletim.js:112  boletim.js:112  bordo.js:109  coleta.js:51  coleta.js:67  coleta.js:104  coleta.js:111  coleta.js:134  costeiros.js:136  costeiros.js:206  costeiros.js:206  costeiros.js:342  costeiros.js:349  costeiros.js:412  encontros.js:132  encontros.js:132  encontros.js:149  fisica.js:51  fisica.js:52  fisica.js:60  fisica.js:61  fundo.js:21  fundo.js:53  fundo.js:80  fundo.js:160  fundo.js:175  fundo.js:181  fundo.js:271  fundo.js:277  fundo.js:279  fundo.js:322  fundo.js:327  fundo.js:327  fundo.js:334  fundo.js:336  fundo.js:348  fundo.js:361  hidrofone.js:74  jogo.js:102  jogo.js:103  jogo.js:168  leme.js:26  leme.js:49  leme.js:85  leme.js:87  leme.js:89  margem.js:59  margem.js:90  misterio.js:31  misterio.js:36  namao.js:20  namao.js:54  namao.js:88  namao.js:94  namao.js:109  namao.js:110  namao.js:130  namao.js:142  namao.js:159  namao.js:166  namao.js:167  namao.js:210  namao.js:212  orcas.js:8  orcas.js:8  orcas.js:8  orcas.js:8  orcas.js:14  orcas.js:16  orcas.js:20  orcas.js:22  orcas.js:37  orcas.js:46  orcas.js:53  orcas.js:64  orcas.js:74  orcas.js:79  orcas.js:141  orcas.js:144  orcas.js:144  orcas.js:176  orcas.js:206  orcas.js:224  orcas.js:264  orcas.js:269  orcas.js:277  orcas.js:288  orcas.js:288  orcas.js:381  orcas.js:408  orcas.js:419  orcas.js:421  orcas.js:457  orcas.js:462  perto.js:11  perto.js:13  perto.js:13  perto.js:48  perto.js:54  perto.js:58  perto.js:63  perto.js:63  pesca.js:89  pesca.js:185  pesca.js:316  pesca.js:333  pesca.js:346  pinguim.js:130  primeira.js:195  primeira.js:265  primeira.js:281  primeira.js:366  primeira.js:377  primeira.js:464  primeira.js:466  primeira.js:469  primeira.js:492  sinais.js:17  som.js:54  som.js:101  sonar.js:100  tartaruga.js:79
## COMPARA !=0 (2)
remo.js:113  remo.js:117
## COMPARA !=o.bt (2)
costeiros.js:12  fundo.js:18
## COMPARA <2 (11)
cenas.js:195  costeiros.js:378  costeiros.js:390  encontros.js:85  encontros.js:85  encontros.js:125  encontros.js:126  namao.js:90  namao.js:142  orcas.js:134  orcas.js:413
## COMPARA <3 (10)
baleias.js:140  cenas.js:66  cenas.js:197  fundo.js:281  jogo.js:167  namao.js:18  orcas.js:18  primeira.js:205  tartaruga.js:108  tartaruga.js:146
## COMPARA <4 (12)
cenas.js:197  encontros.js:85  encontros.js:125  fundo.js:24  fundo.js:371  orcas.js:76  orcas.js:258  orcas.js:406  pinguim.js:113  pinguim.js:192  sinais.js:19  tartaruga.js:79
## COMPARA <5 (1)
fundo.js:344
## COMPARA <ENVS[l[0]].boat (1)
vida.js:18
## COMPARA <e.boat (2)
jogo.js:135  vida.js:7
## COMPARA <t.barco (1)
balde.js:33
## COMPARA ==0 (15)
cenas.js:206  cenas.js:259  cenas.js:294  namao.js:212  namao.js:214  pesca.js:31  pesca.js:38  pesca.js:169  pesca.js:291  pesca.js:294  pesca.js:294  pesca.js:297  primeira.js:206  primeira.js:267  remo.js:16
## COMPARA ==2 (2)
jogo.js:167  namao.js:90
## COMPARA ==3 (11)
baleias.js:23  costeiros.js:47  costeiros.js:75  costeiros.js:111  costeiros.js:157  costeiros.js:253  costeiros.js:316  costeiros.js:346  fundo.js:160  jogo.js:238  primeira.js:206
## COMPARA ==4 (17)
bordo.js:115  bordo.js:267  bordo.js:404  bordo.js:404  coleta.js:113  coleta.js:131  coleta.js:131  coleta.js:135  coleta.js:147  costeiros.js:47  costeiros.js:75  costeiros.js:111  costeiros.js:157  costeiros.js:253  costeiros.js:316  costeiros.js:346  costeiros.js:346
## COMPARA >0 (8)
baleias.js:13  fundo.js:194  leme.js:19  orcas.js:60  orcas.js:130  perto.js:4  pinguim.js:112  raros.js:41
## COMPARA >1 (3)
encontros.js:212  fundo.js:24  namao.js:55
## COMPARA >2 (32)
ambiente.js:43  baleias.js:23  baleias.js:105  cenas.js:199  cenas.js:231  cenas.js:232  costeiros.js:99  costeiros.js:108  costeiros.js:206  costeiros.js:342  costeiros.js:348  costeiros.js:378  costeiros.js:378  encontros.js:104  fundo.js:24  fundo.js:24  fundo.js:112  fundo.js:112  fundo.js:152  fundo.js:346  fundo.js:376  fundo.js:393  jogo.js:238  margem.js:93  namao.js:101  namao.js:107  namao.js:144  orcas.js:64  orcas.js:294  orcas.js:419  orcas.js:448  tartaruga.js:173
## COMPARA >3 (18)
cenas.js:199  costeiros.js:408  fundo.js:27  fundo.js:112  fundo.js:112  fundo.js:152  fundo.js:152  fundo.js:211  fundo.js:342  margem.js:93  orcas.js:20  orcas.js:75  orcas.js:224  orcas.js:400  tartaruga.js:79  tartaruga.js:111  tartaruga.js:162  tartaruga.js:164
## COMPARA >=2 (1)
encontros.js:216
## COMPARA >=3 (1)
boletim.js:33
## COMPARA >=4 (3)
boletim.js:18  boletim.js:33  boletim.js:33
## COMPARA >=N.barco (1)
economia.js:120
## COMPARA >=T.barco (1)
namao.js:281
## COMPARA >=TIPOS[k].barco (1)
balde.js:32
## COMPARA >=e.boat (1)
vida.js:6
## LISTA NA LINHA (19)
ambiente.js:131 [0,0,0,.85,.75][S.boat]
baleias.js:139 [1,1,.85,.55,.3][S.boat]
baleias.js:140 [.15,.12,.05][S.boat]
baleias.js:186 [1.6,1.5,1.2,.9,.5][S.boat]
boletim.js:26 [0,0,1,3,3][S.boat]
boletim.js:29 [S.boat]
bordo.js:137 [.07,.06,.12,.17,.24][S.boat]
bordo.js:137 [.03,.03,.05,.08,.1][S.boat]
coleta.js:93 [0,0,.6,3.4,5.5][S.boat]
coleta.js:104 [.95,1.15,1.35,1.8,3][S.boat]
fisica.js:51 [1,1.15,1.5,1.9,2][S.boat]
fisica.js:54 [1.75,2.2,2.6,3.2,3.4][S.boat]
fundo.js:175 [1,1.6,4,14,60][S.boat]
fundo.js:343 [1,1.2,1.35,1.5,1.7][S.boat]
fundo.js:348 [2100,5000,0,0,0][S.boat]
margem.js:88 [.25,.9,1.3,2,3.6][S.boat]
namao.js:90 [1.35,1.5,1.7,1.75,2.1][S.boat]
orcas.js:16 [.2,.2,.8,1.5,.8][S.boat]
orcas.js:454 [.6,.7,.8,1.05][S.boat]
## OUTRO (62)
ambiente.js:38  {const m=MOTOR[S.boat];M=m?{b:S.boat,f:'parte',t:0,rpm:m.lenta*.5,
ambiente.js:38  {const m=MOTOR[S.boat];M=m?{b:S.boat,f:'chega',t:0,rpm:m.viagem*.8
ambiente.js:38  ,rpm:m.viagem*.8,k:1,ag:1}:{b:S.boat,f:'cala',t:0,rpm:0,k:0,ag:.45
ambiente.js:45  ndefined'&&LEME.liga>.02)M={b:S.boat,f:'leme',t:0,rpm:LEME.rpm,k:L
ambiente.js:46    if(!M&&bravo>5)M={b:S.boat,f:'lenta',t:0,rpm:m.lenta*.4,
atalho.js:13    S.boat=o.barco!==undefined&&o.barco!
atalho.js:13  =''?clamp(+o.barco,0,4):env<2?S.boat:Math.max(S.boat,env==7?1:env=
atalho.js:13  co,0,4):env<2?S.boat:Math.max(S.boat,env==7?1:env==6||env>14?4:3);
boletim.js:57  f(L.env<0){L.env=S.env;L.boat=S.boat}const lev=LEV(),gira=(ic,t,v,
boletim.js:67  t:q.boat===undefined?Math.max(S.boat,3):q.boat,hora:14,semente:23,
boletim.js:107  troca=0;return}G.remoto=r?1:0;S.boat=r?1:c.boat;TEMPORAL.poe({km:r
boletim.js:138  :x.env;sai({env,boat:Math.max(S.boat,env>3?3:0),hora:/noturna/.tes
bordo.js:54  n prende(s,l){const c=lugar(s,s.boat,'caixa'),o=l[0],q=l[1];o.x=c[
bordo.js:125  a(S).v.suporte=1}const l=rota(S.boat,posto,i,tapa()),fim=()=>{if(P
bordo.js:131  =S.boat&&dono==S)return;barco=S.boat;dono=S;posto=0;mov=R=null;D[0
bordo.js:148  capa_.z)>4){capa_.t=t;capa_.b=S.boat;capa_.x=OFF.x;capa_.z=OFF.z;c
bordo.js:196  ined&&aj.oi<=.5){aj.l=caminho(S.boat,[aj.x,aj.z],[t[0],t[1]],tapa(
bordo.js:202  },()=>Math.random())}});vap.b=S.boat;vap.muda=1}
bordo.js:257   function monta(fora){const b=S.boat,K=meshKit(),m=casa(S).m[b];fo
bordo.js:330  ();if(G.remoto)return;const b=S.boat,Rb=fer.Rb,o=FP.casco([0,0,0])
bordo.js:350  ()||NAMAO.on)return L;const b=S.boat,c=casa(S),q=(k,p,o,r=12)=>L.p
bordo.js:360  sh({m:MARGEM.on?1:0,e:S.env,b:S.boat,x:Math.round(OFF.x),z:Math.ro
bordo.js:386  tion planta(k){const b=B_(),i=S.boat,G_=grupo(k),L=LUG[i][G_],Z=[.
bordo.js:392   function muda(k,i){const b=S.boat,G_=grupo(k),ve=j=>G_=='p'?pon
bordo.js:394   function coisas(B){const b=S.boat,c=casa(S);if(!sel||!TODAS.inc
cenas.js:173  ,1,.8,0]),T=o.e.s,d=mi(130,20+S.boat*3,sv(0,1,o.t/(T[0]+T[1])))-34
costeiros.js:11  t{ini,p,fim}=q;q.ini=o=>{o.bt=S.boat;if(!((G.lento||1)<.5)){o.l0=G
costeiros.js:12  z-o.oz)>5,t=S.boat!=o.bt;o.bt=S.boat;if(m||t&&o.b.some(b=>!b.fim&&
economia.js:8  pulo||0),barcoMax=s=>Math.max(s.boat|0,...(s.boats||[0]));
economia.js:65  e.e].boat,ENVS[pa.e].boat),b=(s.boat|0)>=ao?s.boat|0:Math.min(...(
economia.js:65  [pa.e].boat),b=(s.boat|0)>=ao?s.boat|0:Math.min(...(s.boats||[]).f
economia.js:176  (c,S.coins);S.coins-=p;deve(S,S.boat,c-p)}
economia.js:182   function trocaBarco(i){S.boat=i;if(FP.ok)FP.setBoat();G.bai
economia.js:191  const h=S.hour+o.h,outro=o.b!=S.boat,dia=Math.floor(h/24),nada=!o.
encontros.js:212  :i,m:3+(S.boat>1?2:0),paga:90+S.boat*70+S.lv*6})}
encontros.js:214  v)de('volta',{e:S.env,paga:80+S.boat*50});
encontros.js:216  ;de('mar',{e:i,enc:e,paga:520+S.boat*60,m:5})}
fundo.js:17  t{ini,p,fim}=q;q.ini=o=>{o.bt=S.boat;if(!((G.lento||1)<.5)){o.l0=G
fundo.js:18  z-o.oz)>5,t=S.boat!=o.bt;o.bt=S.boat;if(m||t&&o.b.some(b=>!b.fim&&
fundo.js:46   const S0=()=>S.boat;
grandes.js:84    S.boat=q.has('barco')?cl(+q.get('bar
grandes.js:84  rco!==undefined?e.barco:env<2?S.boat:Math.max(S.boat,env>3?3:1);if
grandes.js:84  e.barco:env<2?S.boat:Math.max(S.boat,env>3?3:1);if(env!=S.env){S.e
hidrofone.js:68  n&&(!pode()||G.st=='trip'||B!=S.boat+'/'+S.env)){on=false;jub=null
hidrofone.js:68  '+S.env)){on=false;jub=null}B=S.boat+'/'+S.env;
jogo.js:24  hs=null;G.hsT=4;BT=boatSprite(S.boat,mix(E.w[0],E.w[1],.25));MANT=
leme.js:26  (casB==S.boat)return cas;casB=S.boat;const b=B3[S.boat],n=Math.max
leme.js:49  OFF.z);if(f>90)return;const k=S.boat;if(sobe){SND.toc(2);SND.plop(
namao.js:88  06)+.1)+d.comp*.12),.05,z+.55+S.boat*.25]}
namao.js:99    const s=A.s,z=e[2]+.5+S.boat*.2,x=s*forDaBorda(T);A.olha=[
namao.js:130  3[S.boat],e=olhoB(),z=e[2]+.5+S.boat*.2,xb=A.s*forDaBorda(T),n=A.t
namao.js:142  =B3[S.boat],hz=olhoB()[2]+.42+S.boat*.2,w=mundo([s*(hbf(b,hz)-.02)
namao.js:298  ='desce'?fov:cl(.55+d.comp*.3+S.boat*.03,.6,1);const w=m?(m.caixa[
orcas.js:71  .24,l:o.lado*(rd()<.5?1:-1),b:S.boat,e:S.env,s:S.saida,r:4}},
primeira.js:190   function setBoat(){cur=S.boat;LOOSE.reset();if(!barco||barc
primeira.js:311  ita.step(dt,{a:lb,b:null,L:.5+S.boat*.12,w:1,cd:3.4,it:6});
primeira.js:350  v:tresV().map(p=>p.slice()),b:S.boat}}
primeira.js:472  e[0],o.z-eye[2]);if(d<b.b+4.2+S.boat*.4)cand([o.x,(o.y||0)+.15,o.z
remo.js:102  ta();const l=MARGEM.on?'real'+S.boat:S.env+'/'+S.spot;if(l==lugar)
som.js:57  rnd(.96,1.04),b=CASCO[S.boat]?S.boat:0;alvo=cas;fat=1;for(const[f,
sonar.js:100  (){if(pB==S.boat)return P0;pB=S.boat;const b=B3[S.boat],z=b.eye[2]
sonar.js:105  d=new Float32Array(k.V);mC={k:S.boat,v:t.vao(d),n:d.length/12}}t.p
## TABELA AJ (2)
bordo.js:195  bordo.js:404
## TABELA B4 (3)
leme.js:54  leme.js:78  leme.js:89
## TABELA BOATS (13)
coleta.js:63  coleta.js:74  coleta.js:77  coleta.js:96  economia.js:188  jogo.js:61  jogo.js:102  jogo.js:138  jogo.js:140  jogo.js:214  jogo.js:322  pesca.js:281  pesca.js:282
## TABELA CABINE (9)
bordo.js:115  bordo.js:202  bordo.js:203  bordo.js:267  bordo.js:306  bordo.js:342  bordo.js:349  bordo.js:349  bordo.js:349
## TABELA CALA (1)
margem.js:90
## TABELA CASCO (1)
som.js:57
## TABELA CORDA (1)
coleta.js:57
## TABELA GUINA (1)
orcas.js:46
## TABELA LKM (1)
economia.js:176
## TABELA LONGE (1)
coleta.js:150
## TABELA LONGE_ (1)
bordo.js:150
## TABELA LUG (2)
bordo.js:122  bordo.js:357
## TABELA MOTOR (3)
ambiente.js:38  ambiente.js:38  ambiente.js:41
## TABELA ONDE (2)
hidrofone.js:74  hidrofone.js:76
## TABELA PASSO (1)
coleta.js:67
## TABELA POSTOS (2)
bordo.js:109  bordo.js:129
## TABELA SUP (2)
bordo.js:137  bordo.js:139
## TABELA m (1)
bordo.js:357
## VERDADE (100)
ambiente.js:47    if(!M)return;if(M.b!=S.boat){M=null;return}M.t+=dt;co
balde.js:13  while(k&&TIPOS[k].barco>S.boat)k--;return k};
baleias.js:11   const anda=()=>S.boat?NAV.movel?NAV.vel:0:NAV.r
bordo.js:131  onfereBarco(){if(barco==S.boat&&dono==S)return;barco=S.b
bordo.js:133  barco,b=B_();if(B&&B.i==S.boat&&!G.remoto)for(const o of
bordo.js:148  if(capa_.t!=t||capa_.b!=S.boat||Math.hypot(OFF.x-capa_.x
bordo.js:162  if(r.so&&!r.so.includes(S.boat))return'Só na traineira e
bordo.js:162  NAV.remo&&!['radio',...(S.boat?['vidro']:[])].includes(k
bordo.js:162  [])].includes(k))return S.boat?'Largue o leme primeiro.'
bordo.js:202  ]?.v;if(!J||vap&&vap.b==S.boat)return;vap=J.map(([a,b,c,
cenas.js:247  !o.pego&&dist(o.x,o.z)<(S.boat?26:7.5)?{x:o.x,z:o.z,y:.2
cenas.js:255  ida&&dist(o.k.x,o.k.z)<(S.boat?30:8)?{x:o.k.x,z:o.k.z,y:
cenas.js:256  .radio(.5);if(!frente(o,S.boat?26:20,S.boat?40:34,.4,1.6
cenas.js:256  (!frente(o,S.boat?26:20,S.boat?40:34,.4,1.6,3))return;o.
cenas.js:259      if(S.boat&&i<3){const d=dist(k.x,k.
cenas.js:261  .ok&&dist(o.k.x,o.k.z)<(S.boat?20:8)?{x:o.k.x,z:o.k.z,y:
coisas.js:79  (B.h),o=Math.cos(B.h),t=S.boat?clamp((c.x-OFF.x)*s+(c.z-
coisas.js:79  '||c.k=='placa'?c.e:1)+(S.boat?B.b.b:1.3);if(d<m&&d>.01)
coisas.js:79  f=Math.min(1,(m-d)/.6)*(S.boat?B.m0*4.4:900);B.forca(s*t
coleta.js:104  .35,1.8,3][S.boat];LC.x=S.boat?-Math.min(hbf(b,LC.z)*.45
costeiros.js:16  =G.t}return NAV.movel&&(S.boat?vm>m:pa>.4&&vm>r)};
costeiros.js:98    let m=1e9;const q=S.boat?20:11,h0=K.olhar(),fu=(x,
costeiros.js:108  onst k=q.r-(S.boat>2?22:S.boat&&!q.ilha?18:12);NAV.poe(O
costeiros.js:108  AV.poe(...MARGEM.comeco(S.boat?1:0));o.ox=undefined;q=ba
costeiros.js:119     if(vem&&d<(S.boat?36:26)&&!o.foi)o.medo+=dt
costeiros.js:119  26)&&!o.foi)o.medo+=dt*(S.boat?.4:.3);else o.medo=Math.m
costeiros.js:340  <4){const N=S.bl?0:3,L_=S.boat?FP.barco.b.zf:0;o.segura=
costeiros.js:346  oat==4?0:S.boat==3?5200:S.boat?2600:900,0,.32);SND.oco(S
costeiros.js:346  b.E[X],b.E[Z],.7,1);if(!S.boat&&G.bail<.3)G.bail+=.05}}}
costeiros.js:348  (a,S.bl?22:S.boat>2?5.6:S.boat?5:4.2),D=Math.hypot(x-b.E
costeiros.js:412  t n=B3[S.boat],l=o.la,z=S.boat?1.5:.75,w=FP.casco([l*(n.
costeiros.js:414  l*(q.m+.12),q.y,q.z]),N=S.boat?760:210;FP.barco.forca(w[
economia.js:48  (s),a=[];if(!pode(s,o.e,S.boat)){const b=(s.boats||[]).f
economia.js:176  roda;roda=a;if(!(d>0)||!S.boat||G.prova)return;gota+=d/B
economia.js:184  turn;cobra(S,o);if(o.b!=S.boat){trocaBarco(o.b);if(!o.i&
economia.js:187  (a&&(a.e||!MARGEM.on)&&!S.boat){const z=zero();NAV.poe(a
economia.js:189  '')+'.'+(alvo&&!alvo.e&&S.boat&&BAIA.pronto&&alvo.f<3.4?
economia.js:205  <PERTO[0],pd=pode(S,p.e,S.boat)&&(p.e||S.lv>=SPOTS[p.s].
encontros.js:108  c.x,c.z);if(d>6&&d<40&&!S.boat){}else if(d<34&&S.boat){c
encontros.js:108  !S.boat){}else if(d<34&&S.boat){c.x+=(OFF.x-c.x)/d*dt*.3
encontros.js:110  eturn c&&dist(c.x,c.z)<(S.boat?16:5)?{x:c.x,z:c.z,y:.4,t
encontros.js:114  .ok&&dist(o.k.x,o.k.z)<(S.boat?62:11)?{x:o.k.x,z:o.k.z,y
encontros.js:138  olhar()+rd(-1,1)+k*.9,d=S.boat?rd(16,24):rd(18,34),x=Mat
encontros.js:139  eturn b&&dist(b.x,b.z)<(S.boat?27:6.5)?{x:b.x,z:b.z,y:1.
fundo.js:10   const mexe=()=>S.boat?LEME.movel&&Math.abs(LEME
fundo.js:10  =>r.act>.3),barulho=()=>S.boat?LEME.liga>.25:mexe()&&NAV
fundo.js:110  16.8&&c.vento<9&&c.mar<(S.boat?2.4:1)&&c.neblina<.4,pesc
fundo.js:150  a<22&&c.vento<7&&c.mar<(S.boat?1.8:1)&&c.chuva<.3&&c.pro
fundo.js:181  :m.nx[2],y:m.nx[1]+.2,t:S.boat?'Encostar o croque':'Enco
fundo.js:281  esa()&&S.boat<3&&c.mar<(S.boat?1.4:.8)&&c.vento<8&&c.chu
fundo.js:325  .8&&c.hora<16.5&&c.mar<(S.boat?1.8:1)&&c.vento<9&&c.nebl
fundo.js:344  er=='bate'&&S.boat<5&&(!S.boat||NAV.vel<1)){o.quer=1;o.t
fundo.js:371  esa()&&S.boat<4&&c.mar<(S.boat?1.7:.9)&&c.vento<9&&c.chu
hidrofone.js:74  0,p[2]+.4]),e=b.eye[1]+(S.boat?0:.46);w[1]=FP.height(w[0
leme.js:26  nction casca(){if(casB==S.boat)return cas;casB=S.boat;co
margem.js:90  ],inteiro=(x,z,h)=>{if(!S.boat)return true;const b=B3[S.
margem.js:96   const comeco=(i,b=S.boat)=>b?FUNDEIO[i]:de(SPOT[i]
margem.js:100  L&&BAIA.PARTIDA[URLL]&&!S.boat){usou=!so;return de(URLL)
misterio.js:103    const v=S.boat&&LEME.movel?NAV.vel:0;if(
misterio.js:103  odou+h);calou=0}else if(S.boat&&LEME.liga<.1)calou+=h;if
namao.js:20  turn[b.eye[0],b.eye[1]+(S.boat?0:.46),b.eye[2]]};
namao.js:212  2;if(n>=2){const z=o.z+(S.boat?.15:-.12)-(n>2?.35:0);o.f
orcas.js:14  -1)*b.b/(b.eye[1]-b.s0+(S.boat?0:.46)))};
orcas.js:47  rn;const B=FP.barco;if(!S.boat||LEME.movel){gw=0;return}
orcas.js:53  ga;if(!f)return;if(f.b!=S.boat||f.e!=S.env||f.s!=S.saida
orcas.js:79  }=K(),b3=B3[S.boat];if(!S.boat){if(i<3)D().pula(o.e,4);r
orcas.js:359  .calma||0)&&NAV.movel&&(S.boat?LEME.gas>.22&&d<46:NAV.ve
orcas.js:431   const anda=NAV.movel&&(S.boat?LEME.gas>.12||NAV.vel>.75
pesca.js:89  to(){let casco=false;if(S.boat){const b=B3[S.boat],e=BOR
pesca.js:132   function roca(R){if(S.boat||I.va<.08)return;for(cons
pesca.js:187    const e0=S.boat?BORDO.olho(b):[0,0,0],q0=
pesca.js:190  let w=sv(9,4.5,B.dh);if(S.boat){const T=noBarco(R),x=T[0
pesca.js:190  2]-e0[2])||1,a=(q0-.1)*(S.boat?1:.65)*w/n,k=Math.min(1,d
pesca.js:316  mp(Math.atan2(b.eye[1]+(S.boat?0:.46),Math.hypot(p[0]-b.
pesca.js:325  i]-t[i]),f=Math.min(B.T,S.boat?400:120)/(Math.hypot(...u
pesca.js:333  S.boat],a=B?B.b:G.az,n=(S.boat?borda(b,[0,0,0],noBarco([
primeira.js:195  dt){if(!barco||barco.i!=S.boat)setBoat();const b=B3[S.bo
primeira.js:195  t(1-.65*LUGAR.abrigo),m=S.boat?1:.25,P_=BORDO.soma(PESCA
primeira.js:198  t lado=puxa(c);firme+=((S.boat?0:clamp(lado*.6/(CASCO.GE
primeira.js:199  P_[0]*m-firme,b.eye[1]+(S.boat?0:.46*(1-NAV.e))-.6,b.eye
primeira.js:201    if(S.boat&&!solto){const w=st.w;st.
primeira.js:351  je=null;if(!foi||foi.b!=S.boat)return;const m=new Map();
primeira.js:376    if(cur!=S.boat)setBoat();const vm=d=>FP.
remo.js:33  clear();SND.toc(1.2);if(S.boat){LEME.modo(x);return}if(x
remo.js:34  lha a linha antes de '+(S.boat?'pegar o leme.':'pegar os
remo.js:35   function ancora(){if(S.boat){LEME.ancora();return}gar
remo.js:79   function anda(dt){if(S.boat){const c=corrente(),d=LEM
remo.js:99  );const t=remo?'Pescar':S.boat?'Navegar':'Remar';if(bt.t
remo.js:119   const descanso=()=>S.boat?LEME.descanso():[[-.16,.3
remo.js:120   const dica=()=>!remo||(S.boat?LEME.andou:andou)>45?null
remo.js:120  ME.andou:andou)>45?null:S.boat?()=>typeof CEL!='undefine
remo.js:123  anda,get movel(){return S.boat?LEME.movel:pode()&&G.st!=
remo.js:123  anc},get solto(){return S.boat?LEME.movel:pode()&&!anc},
remo.js:123  },corrente,get vel(){if(S.boat&&!LEME.movel)return 0;con
remo.js:123  b=0;B.gira&&B.gira();if(S.boat)LEME.zera()},get livre(){
sonar.js:100  function lugar(){if(pB==S.boat)return P0;pB=S.boat;const
sonar.js:100  min(hbf(b,z)-.1,.92),y=(S.boat?b.fy+1.02:.66),g=Math.ata
sonar.js:104  p=lugar();if(!mC||mC.k!=S.boat){const k=meshKit(),L=.17,
tartaruga.js:79  lho(B3[S.boat]),z=e[2]+(S.boat?.5:.75);o.sg=o.sg||(o.rx*
tv.js:113  .guia?NAV.remo?1:0:-1,g:S.boat?1:0,l:lento?1:0},p=pegar(
```
