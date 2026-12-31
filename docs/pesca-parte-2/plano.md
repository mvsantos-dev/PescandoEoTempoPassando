# Plano fechado: pesca nova, parte 2

Junta `pesca.md`, `sonar.md`, `barcos.md` e `loja.md` (mesma pasta). Onde este arquivo diz uma coisa e um deles diz outra, **vale este**. Onde este não fala, vale o deles. As fontes estão no fim de cada um; o que não tem fonte é ajuste do jogo.

Conferido no código de `n-junta`, commit `08c2628`. Só li. Não rodei os testes do jogo: os números medidos citados aqui são dos quatro desenhos, feitos em cópias, e **têm de ser medidos de novo** na versão final.

## 0. O que entra

| # | Item aprovado | O que vira |
|---|---|---|
| 1 | Corrico, jig, isca viva | três jeitos novos, comprados na loja: 900, 600 e viveiro 380 |
| 2 | Peixe pesado sem ritmo fixo | ele trava de vez em quando; puxar nessa hora rasga a boca |
| 3 | Menos espera vazia | focinhada de um peixe que existe, e o lambari no rio |
| 4 | Varas e linhas com jeito | nomes sem fantasia, 5 varas novas, líder, conjuntos prontos |
| 5 | Barcos | canoa caiçara 350 e lancha oceânica 11.000 |
| 6 | Sonar | começa sem; seis aparelhos, de 280 a 38.000 |

Ordem: **ficha** (sozinha), **alicerce** (sozinho), depois três levas em paralelo, depois dinheiro e junção.

```
A  ficha
B  alicerce
C  trava | espera | tralha | sonar | canoa        (ao mesmo tempo)
D  iscas | corrico | oceanica                     (ao mesmo tempo)
E  asas
F  dinheiro
G  juncao
```

Dá para publicar no fim de C, de D e de G. A e B não mudam nada para quem joga.

## 1. O que o código diz e os desenhos não viram

1. **`LEME.L.auto` já existe** (`leme.js` 46, 91; usado em `misterio.js` 71 e `provas.js` 79). É uma função que devolve `{g,l,s}`. O mestre da oceânica usa essa mesma peça. Não criar `LEME.auto(rumo,gas)`.
2. **A âncora desce sozinha.** Em `fisica` (`leme.js`), `if(!no&&!desce&&!preso){desce=true}` roda sempre que não há ninguém no leme. Pegar a vara no corrico ancoraria o barco. `LEME.larga()` precisa de uma marca própria (`L.deriva`) que essa linha respeite.
3. **`comeca` não sai de `pesca.js`.** Só `prende` e `treina` são públicas, e as duas mexem no leme e no olhar. O corrico precisa de `PESCA.entra(o)`.
4. **`NEW()`, `fix()` e a loja em `render()` são linhas únicas enormes** (`jogo.js` 6, 8 e 285 a 293). Dois agentes ali é conflito certo. O alicerce parte essas linhas antes.
5. **O lambari não está na tabela gerada.** Ele vem de `dados.js` 104 e ganha `es:[f.e]` em `especies.js` 368. Pôr o rio pede um campo na linha dele e uma troca nessa linha 368, à mão. A regra "não editar à mão" vale para a tabela, não para essa linha.
6. **O protótipo da trava e o da focinhada existem**, em `gra/pes/lab` (`briga.js`, `perfis.js`, `mordida.js`, com os `.orig.js` ao lado). Portar pelo `diff`, trocando os `process.env` pelos números fechados (`k` 0,16 e 0,14, fator 0,5 a 4,5, `f` 0,3, `c` 1,2). O `regruda` do protótipo não entra.
7. **O celular já anda de barco** quando recebe `e:'idle'` e `r:1`. No corrico a TV continua mandando isso; `gesto.js` e `controle.js` não mudam de lógica.
8. **O celular não alcança os botões do sonar** (`tv.js` 48). Confirmado. O alicerce conserta.
9. Teclas livres confirmadas: **L, C, T, G**. Letras livres para o tato: **T, F, J, L** (usadas: n b f l s p x r S Q O q v t P g c i o e j k d, mais h u y m da noite da lula).
10. O líder de aço com "visibilidade mínima de 0,5" (`loja.md` 3.3) quase não mexeria em nada: pela conta de `isca(dt)` só o fluorcarbono fica abaixo disso. O efeito medido no desenho não sai dessa regra.

## 2. Onde os quatro não combinavam, e o que vale

| Assunto | Um dizia | Outro dizia | Vale |
|---|---|---|---|
| `sinais.susto` | loja: peixe grande seguiu e desistiu | barcos: peixe fugiu do barulho da chegada | `susto` é o da loja; o da canoa chama **`bulha`** |
| Onde a isca está | sonar: `isca3` | pesca: `PESCA.naAgua()` | só **`PESCA.naAgua()`**. Quem cria é o alicerce |
| Iscas de corrico | pesca: `BAITS.corrico` com `so:1` (que também a tiraria da loja) | loja: compra de isca põe a isca no anzol | **`GEAR.corrico`**, lida por `has('corrico')` |
| Conjunto na mão | loja: `jv`, `jl`, `ld` e também `conj[cj]` | - | só **`conj[cj]`**. `S.eq`, `S.anz` e `S.cl` seguem como cópia, para quem já lê |
| Varas do corrico | loja: três conjuntos, três linhas | pesca: linha 1 na mão, resto copia | **Não usa conjuntos.** Toda vara de suporte tem a força de `S.rod` e `S.line` e, se comprada, os números da vara de corrico |
| Vara de jig | loja: só com voadeira ou lancha | pesca: bote e canoa fazem jig | aparece para quem tem o Jig de metal, em qualquer barco. A de corrico, só com barco de `linhas>0` |
| Limites por barco | sonar: tabela `SONDA.CABE` | barcos: ficha; pesca: 6 ou 12 no viveiro | tudo na ficha: `sonda`, `linhas`, `prontos`, `viveiro` |
| Cadeira | barcos: 1,6 vez a força que se segura sem cansar | pesca: prêmio da trava de 20% para 32% | o de pesca. Essa "força sem cansar" não existe no jogo |
| Distância das linhas | barcos: medidas reais | pesca: 12 a 40 m do jogo | pesca. Curtas 12 e 16; asa a 62% 20 e 26; ponta da asa 30 e 34; meio 40 |
| Hora do navio | sonar: até 5 h | loja: 6,2 h para quem compra tudo | até 4,9 h **só para quem compra o tronco** (hoje 4,4) |
| Força de quem usava peça fraca | loja: `cl` = o menor dos dois | "quem já tem não perde" | `cl` = **o maior** dos dois. Com o menor, quem tinha vara 3 e linha 1 cairia para vara 1 |
| Peças que ficariam piores que hoje | loja: roldanas e linha de aço lançam menos, grafite e alto módulo rasgam mais | "quem já tem não perde" | **nenhuma peça do tronco fica abaixo de hoje**. Defeito de verdade só nas varas novas |
| Viveiro na viagem | pesca: solta tudo | "não perde" | vai para o balde se couber; o que não couber é solto |
| `G.jt` | pesca: palavra para o jeito | - | cortado: sai de `S.bait` e de `G.st=='corrico'` |
| Explicar "corrico" | pesca: contador `S.corr` | - | cortado: a frase fica no texto da loja |

Preços e teclas não se repetem. Nível de sonar: quem tem o de hoje é nível 3 em todos os desenhos.

**Números do tronco que valem** (trocam a tabela 2.3 e a 3.2 de `loja.md`; vazio é 1):

| Peça | `lance` | `crava` | `rasga` | `puxa` | `gasta` | `sente` |
|---|---|---|---|---|---|---|
| bambu | | | | | | |
| fibra de vidro | | | 0,8 (e `viva` 1) | | | |
| grafite | 1,04 | 1,05 | | | | 1,2 |
| alto módulo | 1,1 | 1,1 | | | | 1,35 |
| oceânica mista | | | 0,95 | 1,1 | | |
| roldanas | | | | 1,1 | 0,7 | |

| Linha | `lance` | `afunda` | `fina` |
|---|---|---|---|
| algodão, náilon | | | |
| multifilamento | 1,05 (1,1 com chumbo leve) | | 0,6 |
| fluorcarbono | | 1,12 | |
| aço | | 1,5 | 0,7 |
| oceânico | | | 0,6 |

Os defeitos do tronco continuam sendo os de `MATERIA`, que já existem. As cinco varas novas ficam com os números de `loja.md` 2.3, com defeito.

## 3. Como trabalhar ao mesmo tempo

- **Uma pasta por pacote**, copiada do fim da etapa anterior. A etapa seguinte só começa depois de a anterior ser juntada e a bateria passar.
- **A base precisa estar parada.** A lula gigante, os nove acontecimentos e a espuma ainda estão entrando no jogo. A ficha mexe em quase todos esses arquivos: comece só depois deles, e refaça a lista com `node gra/plano/barcos-t/classe.js <pasta>`.
- **Código novo em arquivo novo**: `tralha.js`, `sonda.js`, `corrico.js`.
- **Canteiros.** O alicerce deixa, nos arquivos que muitos usam, pares de linhas `// >>> nome` e `// <<< nome`, com uma linha comum entre um par e outro. Cada pacote só escreve dentro do seu. A junção tira as marcas.
- **Arquivo com mais de um pacote na mesma leva** (fora dos canteiros, cada um no seu trecho):

| Leva | Arquivo | Quem mexe onde |
|---|---|---|
| C | `dados.js` | tralha: varas, linhas e nomes. espera: linha do lambari. canoa: `BOATS` |
| C | `perfis.js` | trava: duas linhas de `JEITO`. tralha: `FICHA` |
| C | `pesca.js` | sonar: `vizinhos` e o limite de `casa`. Os outros, só canteiro |
| C | `primeira.js` | tralha: cor da vara e da linha. canoa: `motion` |
| C | `bordo.js` | canoa: tabelas. tralha: `PORTA`, no canteiro |
| D | `namao.js` | iscas: `opcoes`. oceanica: o resto |
| D | `leme.js`, `ambiente.js` | corrico: tudo. oceanica: uma linha de tabela em cada |
| D | `tv.js` | corrico: tudo. iscas: só o canteiro em `conta` |

- **Teste novo em arquivo novo.** A conferência de `PORTA` e a do peixe arisco vão em `testes/loja.js`, para não disputar `testes/bordo.js` e `testes/mordida.js`. As faixas de velocidade do corrico ficam em `corrico.js`, não em `perfis.js`.
- **À venda só quando estiver pronta.** Peça nova nasce com `off:1` na linha dela. `VENDE(x)` diz se aparece. Com `?tudo` no endereço aparece tudo, para testar. Quem junta tira o `off` do que passou nos testes. A vara de jig e a de corrico só saem junto com o jeito delas, e a lancha oceânica só depois de `asas` e `dinheiro`.
- **Máquina.** São 4 núcleos. No máximo dois testes demorados ao mesmo tempo somando todos os agentes: usar `flock` em dois arquivos de vaga. Se apertar, a canoa espera a leva C acabar.
- Valem as regras de `regras-comuns.md`.

## 4. Os pacotes

### A. `ficha`: uma ficha por barco, sem mudar nada no jogo
- **Faz:** `barcos.md` seções 1, 2.1, 2.2 (só as cinco primeiras colunas), 2.3 e 8, itens 1 e 2. Em três commits: (1) teste de ouro gravado com o código de hoje; (2) ficha e trocas; (3) testes com laço até `BOATS.length`.
- **Arquivos:** `dados.js`, todos os da tabela 1.1 e 1.2 de `barcos.md`, `testes/barcos.js` e `testes/barcos-ouro.json` (novos), e os testes da seção 1.4.
- **Não faz:** barco novo, `linhas`, `sonda`, `prontos`, `viveiro`, `fix()`, texto. `ORDEM_B` nasce `[0,1,2,3,4]`.
- **Entrega:** `FB(b)`, `ORDEM_B`, `TRONCO`, `f.porte`, `f.remo`, `f.vai`, `f.guarda`, e os campos que hoje valem o mesmo em todos mas já trocam o código: `f.ruido` 1, `f.vira` 0 (em `bichos.js` 695 e `pesca.js` 294 a 300), `f.cego`, `f.ent`, `f.zd`. Quem fizer os barcos novos só escreve números.
- **Pronto quando:** ver 7.A.

### B. `alicerce`: ganchos, sem mudar nada no jogo
- **Faz:**
  1. Parte em linhas `NEW()`, `fix()`, os blocos da loja e da janela de isca, a aba Tralha e o tratamento de eventos e sinais de `pesca.js`.
  2. Campos de save e consertos da seção 6, com `TRALHA.conserta` ainda **sem** mudar `S.rod` e `S.line`.
  3. Cria `tralha.js`, `sonda.js` e `corrico.js` neutros: `TRALHA.jeito()` devolve tudo 1, `SONAR.nivel` devolve 3 ou 0, `CORRICO.on` é falso. Ordem em `index.html`: `sonda.js` antes de `sonar.js`; `tralha.js` depois de `mordida.js`; `corrico.js` depois de `pesca.js`.
  4. Põe as chamadas de `TRALHA.jeito()` em `eq`, `tiro`, `caiu`, `isca`, `decide` e `comeca`, e `quieta` em `mente` (`mordida.js` 89: `.21*velho*(1-(q.quieta||0))`).
  5. `PESCA.naAgua()`, `PESCA.entra(o)`, `LEME.livre()`, `LEME.larga()`, `VENDE(x)`.
  6. Linhas novas em `dados.js` com `off:1`: `BAITS.jig`, `BAITS.viva` (com `so:1`), `GEAR.lider`, `GEAR.viveiro`, `GEAR.corrico`, `VARAS`, `SONARES`, quarto chumbo. Na ficha dos cinco barcos: `linhas`, `sonda`, `prontos`, `viveiro`.
  7. O celular alcança o painel do sonar: `botoes()` soma `#sonar .b button,#so-fecha` quando `SONAR.aberto`.
  8. Canteiros em `jogo.js`, `pesca.js`, `bordo.js`, `primeira.js`, `leve.js`, `som.js`, `tv.js`, `tato.js`, `economia.js`, `dados.js`.
- **Arquivos:** os de cima mais `index.html`, `mordida.js`, `leme.js`, `provas.js`, `boletim.js`.
- **Depende de:** ficha.

### C1. `trava`: o peixe pesado
- **Faz:** `pesca.md` 7.2. Campo `trava` em `JEITO.colado` e `JEITO.peso_morto`; conta em `Briga.step`; eventos `travou` e `largou`; entrada `i.apoia` (1; vira 1,6 na cadeira).
- **Arquivos:** `briga.js`; em `perfis.js` só essas duas linhas de `JEITO`; `testes/briga.js`; `docs/decisoes.md` (a linha que aceita o ritmo fixo). Canteiros `trava` em `pesca.js`, `som.js`, `tato.js` (letra **T**).
- **Entrega:** `i.apoia` para as asas.
- **Depende de:** alicerce.

### C2. `espera`: a focinhada e o lambari
- **Faz:** `pesca.md` 6.2 e 6.3. Sinal novo `focinho`. Lambari também no Rio da Mata.
- **Arquivos:** `mordida.js`, `especies.js` (só a linha 368), `dados.js` (só a linha do lambari), `testes/mordida.js`, `testes/especies.js`. Canteiros `espera` em `pesca.js` e `tato.js` (letra **F**).
- **Entrega:** `mordida.js` estável para `iscas`.
- **Depende de:** alicerce.

### C3. `tralha`: varas, linhas, líder, conjuntos e loja
- **Faz:** `loja.md` 2 a 7, com os números da seção 2 daqui. Nomes novos. `S.rod` e `S.line` passam a ser a força (a maior peça comprada). Tecla **C**. Suportes no barco. `medo` 1,8 em cerca de dez peixes ariscos, escolhidos com fonte.
- **Arquivos:** `tralha.js`, `arte.js`, `dados.js` (`RODS`, `LINES`, `VARAS`, `MATERIA`, `CHUMBOS`, nomes), `perfis.js` (só `FICHA`), `economia.js` (só `pratica` e `limita`), `primeira.js` (cor da vara e da linha), `testes/loja.js` (novo). Canteiros `tralha` em `jogo.js`, `pesca.js`, `bordo.js` (`PORTA`).
- **Entrega:** `TRALHA.jeito()` de verdade, `TRALHA.vara('corrico')`, `BORDO.PORTA`.
- **Depende de:** alicerce.

### C4. `sonar`: os seis aparelhos
- **Faz:** `sonar.md` 1 a 8, sem o prumo. Nível por `SONAR.nivel`. Teclas **T** e **G**. A última parte, em commit separado, é `PESCA.vizinhos` até 30 m.
- **Arquivos:** `sonda.js`, `sonar.js`, `misterio.js`, `achados.js`, `boletim.js`, `provas.js`, `margem.js` (`carta`), `testes/sonar.js`. Em `pesca.js`, só a função `vizinhos` e o limite de `casa`. Canteiro `sonar` em `jogo.js` e `som.js`.
- **Entrega:** `SONAR.nivel`, `SONDA.loja()`.
- **Depende de:** alicerce.

### C5. `canoa`: a canoa caiçara
- **Faz:** `barcos.md` seção 3. Barco 5. `ORDEM_B=[0,5,1,2,3,4]`.
- **Arquivos:** `casco.js`, `oceano.js`, `remo.js`, `barcos.js`, `bordo.js` (posição 5 das tabelas), `namao.js` (peixe ao comprido), `primeira.js` (`motion`: sentar com a força), `leve.js` se o remo pedir, `dados.js` (`BOATS`), `testes/barco.js`, `testes/bordo.js`, `testes/barcos.js`. Canteiro `canoa` em `som.js`.
- **Entrega:** `zp` e `sp` no casco; tabelas de `bordo.js` com uma linha por barco.
- **Depende de:** ficha, alicerce.

### D1. `iscas`: jig e isca viva
- **Faz:** `pesca.md` 3 e 4. Primeiro isca viva, depois jig, um commit cada.
- **Arquivos:** `mordida.js`, `pesca.js`, `balde.js`, `namao.js` (só `opcoes`), `perfis.js` (gosto por `jig` e `viva`), `testes/mordida.js`. Canteiros `iscas` em `jogo.js` (`travel`, lista de iscas), `primeira.js`, `leve.js`, `som.js`, `tv.js` e `tato.js` (letra **J** na batida da queda). O nervoso usa o `w`, que hoje só sai em `nibble` e `bite` (`tv.js` 114, `tato.js` 59): abrir também para `sink`.
- **Entrega:** `BALDE.viveiro`, `r.nervo`, `r.queda`.
- **Depende de:** espera, tralha.

### D2. `corrico`: pescar andando
- **Faz:** `pesca.md` 2. Estado `G.st='corrico'`. Tecla **L**.
- **Arquivos:** `corrico.js`, `leme.js`, `remo.js` (só `modo` e `troca`), `tv.js`, `cenas.js` (292 e 293), `ambiente.js` (legenda), `testes/corrico.js` (novo). Canteiros `corrico` em `jogo.js`, `bordo.js`, `primeira.js`, `leve.js`, `som.js`, `tato.js` (letra **L**).
- **Lista a revisar** por causa do estado novo: `leme.js` 41; `remo.js` 33 e 34; `tv.js` 42, 44, 52, 76 e o `e:` de `conta` (manda `idle`); `jogo.js` 98, 271, 309 e `travel`; `bordo.js` 162, 350, 407. Os outros usos de `'idle'` ficam como estão: no corrico não se cata, não se puxa covo nem se arremessa.
- **Entrega:** `CORRICO.linhas`, `CORRICO.prende(i,ponto)`, acelerador que fica.
- **Depende de:** tralha (vara de corrico e `PORTA`), ficha.

### D3. `oceanica`: a lancha oceânica, ainda sem asas
- **Faz:** `barcos.md` 2.4, 2.5 e 4, menos asas, cadeira na briga e mestre no leme. Barco 6. `ORDEM_B=[0,5,1,2,3,6,4]`.
- **Arquivos:** `oceano.js`, `casco.js`, `barcos.js`, `bordo.js` (posição 6), `namao.js` (tudo menos `opcoes`), `fisica.js` (`solto`), `hidrofone.js`, `dados.js` (`BOATS`), `leme.js` (só a linha `B4[6]`), `testes/barco.js`, `testes/bordo.js`. Uma linha em `ambiente.js` (`MOTOR[6]`) e em `som.js` (`CASCO[6]`).
- **Entrega:** postos `popa`, `cadeira`, `comando`, `torre`; base das asas em `[±1.9,3.4,-1.2]`.
- **Depende de:** canoa (mesmos arquivos).

### E. `asas`: varas laterais, cadeira e mestre
- **Faz:** `barcos.md` 4.5 (asas), 4.10 itens 1 a 3 e o E que leva à cadeira.
- **Arquivos:** `oceano.js`, `bordo.js`, `leme.js`, `corrico.js`, `pesca.js` (passa `i.apoia`), `primeira.js`, `leve.js`, `testes/corrico.js`, `testes/bordo.js`.
- **Depende de:** corrico, oceanica, trava.

### F. `dinheiro`: a conta inteira
- **Faz:** soma os cinco sinais (`susto`, `lento`, `bulha`, `mar`, `iscou`) no lugar em que cada coisa acontece e escreve os cinco motivos em `ECON.motivo`; quatro compradores e os três jeitos novos em `testes/economia.js`, e o acerto dos números: `P0` do corrico, tempo do jig, relação de peso da isca viva, `lkm` da oceânica.
- **Arquivos:** `economia.js`, `testes/economia.js`, uma linha por sinal em `pesca.js` e `namao.js`, e só números em `corrico.js`, `mordida.js` e `dados.js`.
- **Depende de:** todos os anteriores.

### G. `juncao`
- **Faz:** tira os `off:1` que sobraram e os canteiros; bateria inteira; tela nas duas imagens e nos quatro controles; `CLAUDE.md`, `docs/decisoes.md`, `docs/embarcacoes.md`.
- **Depende de:** dinheiro.

## 5. A API, com nomes

| Nome | Dono | O que devolve ou faz |
|---|---|---|
| `FB(b)` | ficha | ficha do barco `b`; sem argumento, a de `S.boat` |
| `ORDEM_B`, `TRONCO` | ficha | ordem da loja; caminho principal `[0,1,2,3,4]` |
| `VENDE(x)` | alicerce | a peça aparece na loja? |
| `TRALHA.jeito()` | tralha | números do conjunto na mão, já multiplicados: `{lance,arr,cai,crava,rasga,puxa,gasta,sente,quieta,mexe,viva,afunda,fina,m,cL,cV,vis(v),aco}`. `m` é o índice em `MATERIA`; `cL` e `cV` as classes de linha e vara |
| `TRALHA.vara(k)` | tralha | os mesmos números de uma vara nova, ou `null` se não comprada |
| `TRALHA.veste(i)`, `TRALHA.arruma(k)` | tralha | troca de conjunto; monta sozinho (`discreto`, `longe`, `fundo`) |
| `TRALHA.loja(aba)`, `.janela()`, `.painel()`, `.conserta(s,o)` | tralha | telas e save |
| `BORDO.PORTA[b]` | tralha | suportes `[{p:[x,y,z],d:[x,y,z]}]`, usados pelos conjuntos e pelo corrico |
| `SONAR.nivel` | sonar | o menor entre `S.sn` e `FB().sonda`. `SONAR.tem` continua |
| `SONDA.L`, `.giro`, `.lados`, `.lupa`, `.vivo`, `.fileira`, `.relevo`, `.loja()`, `.conserta(s,o)` | sonar | tabela dos seis, contas de cada tela, linha da loja, save |
| `PESCA.naAgua()` | alicerce | `{x,z,p,eco}` da isca, `p` em metros de verdade, ou `null`. O sonar só lê |
| `PESCA.vizinhos(X,Z,r)` | sonar | `r` em metros; sem ele, igual a hoje |
| `PESCA.entra({sp,kg,firme,rasgo,pos})` | alicerce | começa a briga sem mexer no leme nem no olhar |
| `MORDIDA`: `q.quieta`; `q.viva={kg,costas,vida}`; `r.nervo`; `r.queda`; sinal `focinho` | alicerce, iscas, espera | entradas e saídas novas |
| `Briga`: `i.apoia`; eventos `travou`, `largou` | trava | |
| `BALDE.viveiro(s)`, `.poeVivo(s,f)`, `.tiraVivo(s,i)` | iscas | quantos cabem; guardar; pegar |
| `LEME.livre()` | alicerce | pode comandar: `idle` ou `corrico` |
| `LEME.larga()` | alicerce | sai do leme sem âncora (`L.deriva=1`). Volta a zero no leme, em `zera()` ou quando o corrico acaba |
| `LEME.L.auto` | já existe | o mestre põe aqui a função dele. `fisica` passa a ouvi-la com o leme vazio |
| `CORRICO.on`, `.pode()`, `.solta()`, `.recolhe(por)`, `.pega()`, `.passo(dt)`, `.quadro(dt)`, `.desenha(fer,U)`, `.linhas`, `.prende(i,ponto)` | corrico | `recolhe` é chamada por viagem, loja, cena, raso e perda de tela |

Regras que o teste cobra lendo o texto dos arquivos: `mordida.js` e `briga.js` não falam de sonar; número de vara e linha só se lê por `TRALHA.jeito()`; nenhum `S.boat` comparado com número fora da lista curta de desenho próprio.

## 6. Save (`mare-funda-2`)

| Campo | Começo | Conserto |
|---|---|---|
| `boats`, `boat` | já existem | inteiros que existem em `BOATS`, sem repetir, sempre com 0. Barco em uso fora da lista entra nela. Primeiro passo de `fix()`, antes de `BALDE`, `ECON` e `BORDO` |
| `rods`, `lines` | já existem | inteiros de 0 a 5, sempre com 0. A peça em uso fora da lista entra nela |
| `rod`, `line` | já existem | no pacote `tralha`: o maior comprado. São a força |
| `vg` | `{}` | só chaves de `VARAS` |
| `conj` | `[{v:0,l:0,d:0,e:[1,1,1],z:0}]` | de 1 a 5. `v` vara (número ou chave de `VARAS`), `l` linha, `d` líder (0, 1 fluorcarbono, 2 aço), `e` grossura, ação e chumbo, `z` anzol, `t` força máxima (pode faltar). Peça que não se tem vira 0. Chumbo 3 só com `v:'fundo'` |
| `cj` | `0` | dentro da lista |
| `sn` | `0` | sem `sn` e com `gear.sonar`: 3. Entre 0 e 6. No fim `gear.sonar = sn?1:0` |
| `son.p` | `0` | tela aberta; `fix()` hoje refaz `son` só com `a` e `c`, somar `p` |
| `fnd` | `{}` | carta do nível 6: até 120 pedaços de 64 letras; o mais antigo sai |
| `viva` | `null` | `{id,q,kg,v,p}`. Espécie que não existe, modo diferente de `pesca` ou mais de 0,35 kg: `null` |
| `viv` | `[]` | até `FB().viveiro`; o que sobra vai para `balde` |
| `sinais.susto`, `lento`, `bulha`, `mar`, `iscou` | faltam | número maior ou igual a zero, senão some. Em `ECON.conserta` |
| `gear.lider`, `viveiro`, `corrico`; `baits.jig` | faltam | como os outros |

**Save antigo, uma vez** (falta `conj`): `conj[0]` recebe vara e linha em uso, `d:2` se tem `aco`, e `eq` e `anz` de hoje. Se já havia `cl`, fica. Se não havia e a pessoa usava as duas peças abaixo da melhor, `cl` recebe **a maior** das duas em uso. Assim ninguém fica mais fraco, e quem escolheu leve continua leve.

`S.bait=='viva'` sem `S.viva`: vira `minhoca`. `bordo.conserta`: foto com `BOATS[f.b]`, não `f.b<5`.

Quem já tem: Tridente vira a de roldanas, mesma força, sem perder nada. Sonar de hoje vira nível 3, com troca de 600. Líder de aço fica ligado. O que não cabe na canoa volta no barco maior.

Corrico em andamento não se salva: ao abrir, as linhas estão guardadas.

## 7. Testes e metas

**A, ficha**
- `node testes/barcos.js`: cada campo igual ao de ouro, nos 5 barcos. Zero `S.boat` comparado com número, zero `S.boat?` e zero `!S.boat` fora da lista curta (o desenho dizia que esse teste não pegava os dois últimos; agora pega).
- Todos os `testes/*.js` antes e depois, com a mesma saída. Onde há sorteio, rodar duas vezes antes para saber a folga.
- 10 fotos (5 barcos, duas imagens, `?semente=61`) antes e depois: diferença zero.

**B, alicerce**
- `testes/barcos.js` com os quatro campos novos. `testes/briga.js 50`, `mordida.js`, `sonar.js`, `economia.js --regras`: mesmos números.
- `tiro`, `eq` e `comeca` iguais nas 27 combinações de grossura, ação e chumbo, nas seis linhas.
- Saves: novo, tudo comprado, `cl` posto, quebrado, `boats` com texto, repetido, vazio e 99. Nenhuma moeda, peça ou força a menos. `node testes/gesto.js 300` igual.

**C1, trava** (`testes/briga.js --estilos 100`, mais `200` e `--varre 3`)

| | Hoje | Meta |
|---|---|---|
| melhor ritmo fixo, `colado` e `peso_morto` | 97% e 81% | até 40% |
| média dos 16 ritmos | 37% e 33% | até 12% |
| mediano | 100% e 95% | 75% ou mais |
| iniciante no Tranquilo | 99% e 72% | 55% ou mais |
| vara parada | - | até 10% |

Os outros 11 estilos: resultado igual com a mesma semente. O número do ritmo fixo neles é mostrado, sem reprovar.

**C2, espera** (`testes/mordida.js`, bloco SECA)
- Sem contato, na média: de 44% para até 33%. Rio 56% para até 30%, Alto-mar 61% para até 45%, Costa 59% para até 45%, Ártico 65% para até 50%.
- Maior seca em 10 arremessos: até 6. Mordida de verdade: até 4 pontos de hoje. Focinhada sem peixe a 1,5 m: zero.
- `testes/especies.js`, `coleta.js` e `progresso.js`: continuam 300 espécies; o lambari só ganha um lugar.

**C3, tralha** (`testes/loja.js`, novo)
- Peça do tronco nunca pior que hoje em nenhum número. Vara nova ganha em pelo menos um e perde em pelo menos um. Nenhuma é melhor que outra da mesma força em tudo.
- Vara de praia de 35% a 45% mais longe que a fibra; nada passa de 36 m sem vento.
- Peixe grande arisco com vara leve e fluorcarbono fino: até 75% da espera do náilon médio. Peixe pequeno muda até 15%.
- `testes/briga.js` com cada linha: mediano acima de 88%; vara parada não volta a ganhar com a de roldanas.
- Trocar de conjunto pelo celular em menos de 6 s. Loja inteira legível em 360 px.

**C4, sonar** (`testes/sonar.js`)
- Nível 3 com o feixe estreito e sem isca: colunas iguais às de hoje em 6 lugares.
- Isca a 3 m aparece no mostrador; a 15 m, não. Peixe a 0,4 m do fundo só na Lupa. Sombra do casco com erro de até 1 m. Carta: 121 pedaços viram 120.
- Até 200 retângulos por batida. Nenhum nome, "kg" ou "cm" no painel.
- Vizinhos a 30 m: `testes/mordida.js` com os mesmos números antes e depois. Se mudar, volta atrás e o nível 5 fica com 18 m.

**C5, canoa** (`testes/barco.js`, `bordo.js`)
- Calado 0,11 ± 0,01 m. Remando de 1,1 a 1,35 m/s. 90 graus em menos de 20 s. 120 N de lado, sentado: menos de 6 graus. Seca até 5 m/s de vento.
- Com `boats:[0,5]` os lugares abertos são os de `[0]`.

**D1, iscas** (`testes/mordida.js`)
- Jig: 25 s até o contato com peixe embaixo (até 32); 8 de 10 vazios sem peixe; quem levanta sem olhar tem `firme` médio até 0,6.
- Isca viva: 70 a 110 s até a tomada; nunca peixe menor que 10 vezes a isca; iniciante com anzol circular fisga 70% ou mais; nervoso só com caçador a menos de 4 m.
- `node testes/gesto.js 300` igual. Tudo com espaço e com o botão grande, sem sacudir o braço.

**D2, corrico** (`testes/corrico.js`, novo)
- Segundos entre ataques da tabela 2.4 de `pesca.md`, com até 20% de diferença. Mangue, lago e gelo: zero.
- Curva muda a velocidade de cada linha para o lado certo. Nunca duas brigas. O segundo peixe sempre acaba. Todo caminho de saída recolhe as linhas. A âncora não desce enquanto há linha ou peixe.
- Barco reto sem ninguém mexer rende até 70% de quem guia. `testes/lendas.js`: nenhum lendário vem dali.

**D3 e E, oceânica e asas** (`testes/barco.js`, `bordo.js`, `corrico.js`)
- 3,4 a 3,8 m/s; 90 graus de 4 a 8 s; nenhum batente com 12 m/s de vento. Menos triângulos que a traineira (2.226).
- Asas fecham com menos de 12 m livres. Mestre gira até 4 graus por segundo e só dá ré com menos de um quarto da linha. Na cadeira o prêmio da trava é 32%.

**F, dinheiro** (`testes/economia.js`)
- Cada jeito, no lugar em que é bom: de 75% a 125% do arremesso ali. Fora do lugar dele: de 30% a 70%.
- Só o tronco: navio até 4,9 h. Tudo o que é novo: última compra entre 6 e 10 h. 90% das esperas entre compras do mediano: até 60 minutos.
- Oceânica com corrico: de 75% a 125% da traineira. Ninguém preso com 0 moedas em nenhum lugar, com nenhum barco.

**G, junção**
- Todos os `testes/*.js`. Contagem 300, 42 e 48 igual em `testes/progresso.js`.
- Na imagem completa e na leve, em pé e deitado: cada jeito novo do começo ao fim com mouse, teclado, toque e celular.
- Custo do quadro A contra B na imagem leve: até 5% a mais no pior caso (sete linhas e sonar aberto).
- Só gente responde: três pessoas que nunca jogaram, um peixe pesado cada. Duas de três precisam perceber que ele "trava". E a TV de verdade.

## 8. Ficou de fora

| O quê | Por quê |
|---|---|
| Prumo de mão (60) | não é degrau do sonar e repete o que a isca no fundo já conta |
| Sombra parada, roçada na linha, bolha de perto diferente | não foram medidas; a focinhada sozinha já bate a meta |
| Defeito no líder de aço | pioraria algo que já se tem, e quase não teria efeito |
| Enrosco entre linhas do corrico | castigo por algo que a pessoa não controla |
| Trocar de vara mirando o suporte | exige pontaria e já há dois caminhos |
| Vara de praia comprida na tela | mexe na câmera e na briga de todas |
| Aviso de "suas varas mudaram" | nada piora, então não há o que avisar |
| Isca viva puxada pelo motor | pede as duas mãos: leme e vara |
| Segundo som de motor na oceânica | enfeite; mais um som na TV |
| Motivos de loja para jig, corrico e vara de fundo na toca | cinco motivos novos já bastam |
| Ritmo fixo nos outros estilos (até 75% no `enrola`) | não foi pedido; o teste passa a mostrar o número |
| Baleeira, vela, catamarã, atuneiro, bote do navio | não foram pedidos agora |

## 9. Riscos

- **Dinheiro dos três jeitos não foi medido.** Os segundos são de ataque, não de peixe vendido. É o que o pacote `dinheiro` existe para resolver.
- **Tempos do jig e da isca viva são metas**, não medidas.
- **A trava só foi testada com robô.** Se gente não perceber no Tranquilo: `k` vezes 0,6 e o sinal 0,3 s antes.
- **Focinhada confundida com mordida.** Tem de ser bem mais fraca também no som, porque o iPhone não vibra.
- **Pescar virado para a popa** (oceânica) só foi conferido em maquete.
- **O sonar foi cronometrado num servidor**, não na TV.
- **A canoa enche em 78 s com 8 m/s de vento.** Se virar castigo, subir `s0` para 0,37.
- **A maior chance de estrago é a ficha**: perto de 200 trocas à mão. Por isso vai sozinha e primeiro.
- **Muita novidade junta.** As três levas de publicação existem para isso.

---

# Para o dono do jogo

Você continua começando com o barco a remo, a vara de bambu e nenhum sonar. Nada do que você já comprou se perde: quem tem o sonar de hoje fica com ele, e a vara Tridente só muda de nome.

**O que muda sem comprar nada**

- Peixe pesado, como a arraia, agora trava. A vara desce e fica embaixo. Nessa hora, espere. Quando ele soltar, puxe.
- Menos espera vazia. Às vezes um peixe encosta o focinho na isca antes de decidir. É um toque bem fraquinho. Não puxe ainda.

**O que dá para comprar, mais ou menos nesta ordem**

| Quando | O que | Preço | O que você sente |
|---|---|---|---|
| Começo | Linha que quase não aparece na ponta | 120 | peixe desconfiado chega mais perto |
| | Vara leve | 180 | a isca cai macia e não assusta |
| | Sonar 1, luz giratória | 280 | vê a isca descendo e o que chega nela |
| | Canoa caiçara | 350 | anda quase sem barulho e o peixe foge menos. Não gosta de vento |
| Com a voadeira (900) | Viveiro | 380 | guarda peixinho vivo para usar de isca e pegar um grande |
| | Vara de praia | 420 | joga bem mais longe |
| | Jig de metal | 600 | desce até o cardume e você sobe e desce a vara |
| | Sonar 2, de papel | 750 | o desenho do fundo fica guardado |
| | Iscas de corrico | 900 | pesca com o barco andando e as linhas atrás |
| | Vara de jig | 950 | trabalha o metal com menos esforço |
| Com a lancha (2.600) | Sonar 3, colorido | 1.200 | é o sonar que existe hoje |
| | Vara de fundo | 1.500 | chega rápido ao fundo e tira peixe da toca |
| Com a traineira (7.500) | Vara de corrico | 3.200 | o peixe escapa menos no corrico |
| | Sonar 4, de imagem | 4.200 | mostra o navio afundado inteiro |
| | Lancha oceânica | 11.000 | sete linhas na água, cadeira de briga e torre. Rápida, mas bebe muito |
| | Sonar 5, ao vivo | 12.000 | vê o peixe nadando e desistindo da isca |
| Fim do jogo | Navio | 16.000 | igual a hoje |
| | Sonar 6, em 3D | 38.000 | desenha o fundo do mar e vai enchendo o seu mapa |

Ao comprar um sonar melhor, o velho vale metade do preço. O resto da loja continua, com os mesmos preços. Alguns nomes mudam para ficar mais de verdade: a Tridente (20.000) vira Vara oceânica de roldanas, a Isca dourada vira Siri mole e a Sardinha viva vira Sardinha fresca. Quem tem, continua tendo.

Você pode deixar varas prontas no barco e trocar com um botão. Tudo funciona no celular, no controle da TV pelo celular, no mouse e no teclado.

**O que eu ainda não sei**

- Se na sua TV o sonar mais novo fica liso. Só testando nela.
- Se o dinheiro fica justo com os jeitos novos de pescar. Isso vai ser medido antes de publicar.
- Se dá para perceber fácil quando o peixe trava. Precisa de gente jogando.
