# Maré Funda

Jogo de pesca em primeira pessoa, pixel art, português. Começa na Baía de Paranaguá. HTML, CSS e JavaScript puros, sem build.

## Rodar
`npx serve .` (ou `python3 -m http.server`) e abrir no navegador. A primeira pessoa tem duas imagens: completa (WebGL 2) e leve (WebGL 1, para TV simples). Sem nenhuma das duas, cai na vista lateral.

## Arquivos (scripts comuns, nesta ordem, escopo global compartilhado)
- `dados.js`: ambientes, pontos da baía, as 62 espécies do começo, varas, linhas, iscas, barcos (com a ficha de cada um), itens. Balanceamento fica aqui.
- `especies.js`: as 300 espécies (`ESPECIES`), as 12 regiões (`REGIOES`) e quem mora onde (`ESPECIES.naAgua`). Junta com as antigas de `dados.js`: mesma espécie fica com o id antigo. A tabela é feita por `node testes/especies.js --gera` a partir de `docs/especies.json`; não edite à mão. Não usa tela; roda no node.
- `peixe3d.js`: o corpo 3D de qualquer espécie (`PEIXE3D`), feito na hora a partir do desenho dela, para as duas imagens e para um canvas comum. Roda no node.
- `balde.js`: onde o peixe fica guardado (`BALDE`): balde, cooler, caixa térmica, geladeira e porão; peso, frescor e preço. Não usa tela; roda no node.
- `namao.js`: o peixe na mão (`NAMAO`): levantar, girar, guardar, soltar, foto, ficha da vista de lado, lista do balde e a parte da loja.
- `vida.js`: fama, cota por saída, pegar e soltar, álbum por região e lista de lugares (`VIDA`).
- `coleta.js`: bicho que não morde anzol (`COLETA`): covo, catação na maré baixa e visor de fundo. As contas rodam no node; a tela fica na segunda metade.
- `economia.js`: o dinheiro do jogo (`ECON`): motivo antes da loja, meus pontos, custo da viagem, mercado e encomendas, os quatro caminhos que rendem e a linha do balcão. As contas rodam no node; a tela fica na segunda metade.
- `baia.js`: o mapa de verdade da Baía de Paranaguá (`BAIA`): costa, fundo, altura, maré, corrente e regiões, lidos de `baia/`. Não usa tela; roda no node.
- `moldes.js` e `especies-arte.js`: 96 moldes de corpo e a cor, o desenho e a curiosidade de cada um dos 300 bichos e 42 gigantes. Rodam no node.
- `arte.js`: sprites dos peixes, ícones, panoramas e mapa, tudo desenhado por código.
- `barcos.js`: barcos da vista lateral.
- `agua.js`: shader da vista lateral e da câmera submarina.
- `clima.js`: clima contínuo (`CLIMA`): pressão, umidade, instabilidade, nuvem, vento, chuva e neblina por ruído com semente, mais eventos raros. Não usa tela; roda no node.
- `temporal.js`: tempestades que existem no mundo e andam com o relógio (`TEMPORAL`): frentes, ciclones, pancadas. `campo(regiao,hora)` diz o vento e o mar que elas fazem em cada lugar. Não usa tela; roda no node.
- `mar.js`: estado do mar (`MAR`): altura, período e direção da onda do vento e da ondulação de longe, pista por direção, corrente, raso e limites de quebra. Não usa tela.
- `oceano.js`: oceano FFT na CPU (classe `Ocean`) com espectro JONSWAP, carta do raso, a água num ponto (`oc.agua`), malhas 3D dos barcos e dos itens.
- `fisica.js`: vento (`WIND`), linha Verlet (`Rope`), vara como viga elástica (`ROD`, ajustes em `ROD_FIS`), objetos do convés (`LOOSE`), itens boiando (`FLOATS`).
- `casco.js`: o barco como corpo rígido (`CASCO`): 24 pontos de empuxo, massa, centro de gravidade, inércia, arrasto, vento e a água de dentro. Não usa tela; roda no node.
- `sinais.js`: marcas na água (`SIN`): anel, sombra, bolha, espuma, salto.
- `leve.js`: imagem leve (`LEVE`): shaders, malha do mar e ruído para WebGL 1 com pouca precisão. Só entra se a completa não abrir ou se for escolhida em Ajustes. Mudou algo visual em `primeira.js`? Mude aqui também.
- `bichos.js`: os 42 gigantes em 3D (`BICHOS`): corpo, nado, sopro, salto e sombra.
- `colosso3d.js`: o corpo do bicho do cerco (`COLOSSO3D`): manto, cabeça, olho, oito braços, teia, boca, as medidas por casco (`med`) e o que se vê debaixo d'água. Só o bicho; quem conta a história é a cena. As contas rodam no node.
- `noite.js`: a noite que dá medo (`NOITE`, chamada por `FP`): névoa baixa com a Lua atrás, escuro sem azul, relâmpago mudo, lampião curto e o barco que para. API no cabeçalho.
- `ritmo.js`: diz se cabe coisa nova agora e conta a história da saída (`RITMO`). Não usa tela; roda no node.
- `saidas.js`: saídas prontas, plano da saída e o resumo de quem para (`SAIDAS`).
- `colosso.js`: o maior acontecimento, "O Cerco" (`COLOSSO`): a história em `BAT` (segundo e o que acontece), as ações do E, a força dele no casco, os três finais e a limpeza. Roteiro e fontes: `docs/o-cerco.md`. Atalhos: `?grande=o-cerco` com `&t=segundo` e `&fim=olhou`, `apertou` ou `comeu`, e `?cena=cerco`.
- `grandes.js`: base dos grandes encontros (`GRANDES`): a lista própria, a agenda (`S.gra`), os movimentos novos do corpo e o atalho `?grande=nome`. As cenas ficam em `perto.js` (noite em volta do barco), `raros.js`, `orcas.js`, `fundo.js` (cachalote, lula, tubarão), `baleias.js`, `costeiros.js`, `tartaruga.js` e `pinguim.js`.
- `provas.js`: os quatro experimentos em duas versões (`PROVAS`), com roteiro em `docs/teste-experimentos.md`. A primeira metade roda no node.
- `eventos.js`: os 48 acontecimentos e o diretor que escolhe a hora (`EVENTOS`). Não usa tela; roda no node.
- `cenas.js`: mostra os acontecimentos e as visitas (`CENAS`). Cada cena tem cinco fases.
- `encontros.js`: os 14 encontros com o tempo, a agenda deles e os contratos (`ENCONTROS`). Não entram na conta dos 48.
- `lendas.js`: peixes lendários e reencontros (`LENDAS`): quatro histórias, onde cada indivíduo está, diário de cinco estados e a aba Histórias. A primeira metade roda no node.
- `boletim.js`: tempo do mundo, contratos, cenas prontas, tempestade livre, modos e as sessões à parte (`BOLETIM`).
- `som.js`: todo o som do jogo (`SND`), feito por código.
- `ambiente.js`: motor dos barcos que têm um (`MOTOR`), camadas de som de cada lugar (`AMBIENTE`) e legendas com seta (`LEGENDA`).
- `hidrofone.js`: o fone que desce na água (`HIDRO`), item da loja.
- `bordo.js`: vida a bordo (`BORDO`): as coisas da pessoa em cada barco, convés preso ou solto, gelo, postos, rituais curtos, foto do lugar, conforto e a tela inicial onde se parou. As contas rodam no node; a tela fica depois de `// ---------- Tela`.
- `atalho.js`: `?evento=nome` e `?gigante=nome` para ver sem esperar.
- `coisas.js`: navio, boias, toras, contêiner, gelo e gente em 3D (`COISAS`) e a névoa de sopro, borrifo e fumaça (`NEVOA`).
- `cenarios.js`: a paisagem dos 11 lugares fora da baía (`CENARIO`): marcos em 3D, horizonte, barcos e aves de lá, luzes, fundo e pedras. As contas rodam no node.
- `terra.js`: a terra em 3D (`TERRA`): malha por pedaços, mangue, casas, porto, igrejas, navios e a serra no horizonte.
- `primeira.js`: render em primeira pessoa (`FP`), passo do casco (`motion`, que chama `casco.js`), câmera e foco do E.
- `remo.js`: barco a remo (`NAV`): remos e âncora como forças no casco, encosto nas pedras, esteira, água no barco e a troca entre remar e pescar.
- `leme.js`: os barcos a motor (1 a 4 e 6) em marcha lenta (`LEME`): motor e leme como força na popa do casco, âncora, raso, pedra e a volta para casa depois de 700 m. `remo.js` recebe os comandos e chama este arquivo quando o barco tem motor (`FB().remo` é 0).
- `relevo.js`: o que há no fundo (`RELEVO`): bancos, naufrágios, lajes e troncos inventados, com lugar fixo, e os cardumes que andam em cima deles. Não usa tela; roda no node.
- `sonda.js`: os seis aparelhos do sonar (`SONDA`): tabela, conta de cada tela, cores, carta do fundo, linha da loja e sons. Carrega antes de `sonar.js`. A conta roda no node.
- `sonar.js`: o sonar (`SONAR`): eco, feixe em cone, painel (Q abre, T troca a tela, Shift+T o alcance e G aperta o botão da própria tela: feixe, rolo ou girar) e a telinha no barco. O nível 3 é o sonar antigo. A conta roda no node.
- `achados.js`: marcas, as três etapas e a câmera de fundo (`ACHADO`), na aba Achados do painel da pesca.
- `misterio.js`: as cenas de `docs/exploracao-e-misterio.md` que faltavam e a cena pronta de 3 minutos (`MISTERIO`). O cabeçalho diz onde está cada uma das doze.
- `fossa.js`: as contas, o roteiro e o save da missão da Fossa das Marianas (`FOSSA`): 18 fases, água, som, lastro, falas e prêmio. Não usa tela; roda no node. Plano: `docs/fossa-das-marianas.md`.
- `fossa3d.js`, `fossa-bichos.js`, `fossa-som.js`: a imagem do lugar e da cabine (`FOSSA.V`), os bichos e as coisas (`FOSSA.B`) e o som com a mão no celular (`FOSSA.A`).
- `fossa-tela.js`: convite, gancho do navio, tela de entrada, controles, volta, pagamento e o Fundo do mar do álbum. Carrega depois de `provas.js`.
- `margem.js`: o que o mapa muda no jogo (`MARGEM`): maré, corrente, fundo, encalhe, abrigo, pontos de pesca, cor da água e onde o barco começa.
- `pontos.js`: pontos de pesca invisíveis e cenário de perto (`LUGAR`): qualidade por maré e hora, esfriamento, abrigo do vento, colisão.
- `perfis.js`: como cada espécie morde e briga (`PERFIL`): 13 estilos, fichas feitas à mão e o que o equipamento da loja aguenta. Não usa tela; roda no node.
- `briga.js`: a briga nova em newtons (`Briga`, `BRIGA`): peixe com massa e planos, linha, freio, desgaste, faixa verde e motivos da perda. Não usa tela; roda no node.
- `mordida.js`: isca na água, desconfiança, mordida de cada espécie, mordida falsa e o resultado da fisgada (`MORDIDA`). Não usa tela; roda no node.
- `tralha.js`: varas, linhas e líderes com jeito próprio (`TRALHA`): os números da peça na mão (`jeito()`), os conjuntos prontos, a troca e a loja deles. Roda no node.
- `corrico.js`: pescar com o barco andando (`CORRICO`, `G.st=='corrico'`, tecla L no leme): as linhas atrás do barco, o peixe que persegue a isca, a vara do suporte e as varas laterais da lancha oceânica. As contas rodam no node (`node testes/corrico.js 1/3`, `2/3` e `3/3`).
- `pesca.js`: junta as duas ao jogo (`PESCA`): vara, isca, barra, passaguá, convés, fugas, diário, treino e o painel "Pesca nova". Carrega antes de `jogo.js` e só começa em `PESCA.inicia()`.
- `jogo.js`: estado (`S` salvo em localStorage, `G` da sessão), regras, briga antiga (`fightStep`), interface e entrada.
- `remoto.js`: conexão entre TV e celular (`Remoto`). Único arquivo que conhece o PeerJS; usado pelo jogo e pelo controle.
- `tv.js`: celular no lado do jogo (`CEL`): painel em Ajustes, aviso na tela, inclinação aplicada na vara e botões.
- `compat.js`: aviso na tela inicial quando a primeira pessoa ou o WebRTC não abrem. JavaScript antigo de propósito, para rodar em TV velha.
- `controle.html` e `controle.js`: página do celular, aberta em `/controle`.
- `gesto.js`: o movimento do celular (`MAO`): centro, filtro, mira, arremesso e fisgada. Não usa tela nem rede; roda no node.
- `tato.js`: o que a mão sente no celular (`TATO`): vibração e som. Só na página do celular.
- `painel.js`: painel de teste do clima, só com `?painel` ou Ctrl+Alt+C.
- `api/turn.js`: função da Vercel que entrega o passe do servidor intermediário (TURN).
- `testes/`: `node testes/mar.js` mede a altura e o período na água gerada contra o JONSWAP, mais pista, corrente, raso, mudança de vento, interpolação e coerência da água (perto de 1 minuto; rode sempre que mudar `mar.js` ou `oceano.js`); `node testes/clima.js 5 20 baia` simula 100 dias; `node testes/sementes.js 300` procura valor quebrado no mar; `node testes/gesto.js 300` simula gente arremessando, fisgando e só mexendo no celular (rode sempre que mudar `gesto.js`).
- `node testes/onda.js`: a onda da queda da baleia a 12, 20 e 50 m (altura, hora, cristas), as duas quedas do cerco (`FP.queda`) e quanto cada barco sente (cerca de 40 s); `--grafico x.svg` desenha. Rode sempre que mudar `ONDA`.
- `node testes/barco.js`: flutuação, períodos, perda de energia, peso da pessoa e da água, remo, âncora, temporal e custo do casco (cerca de 30 s). Rode sempre que mudar `casco.js`, `remo.js` ou as medidas em `B3`. Também serve de bancada: `require` devolve o barco com o `remo.js` de verdade.
- `node testes/barcos.js`: a ficha de cada barco contra os números de sempre (`testes/barcos-ouro.json`), uma posição por barco em cada tabela e ninguém comparando `S.boat` com número (2 s). Rode sempre que mudar a ficha ou juntar arquivo novo.
- `node testes/saves.js`: save novo, cheio, antigo e estragado passando por `fix()` (poucos segundos). Com `--antes pasta` compara com o jogo de outra versão. Rode sempre que mudar `NEW`, `fix` ou um `conserta`.
- `testes/briga.js 200`: 200 brigas por espécie e porte com jogadores de habilidade diferente, mais a física da linha, do freio e da vara (cerca de 1 minuto). Rode sempre que mudar `briga.js` ou os números dela em `dados.js`. `node testes/mordida.js` faz o mesmo com a isca e a fisgada.
- `node testes/cenarios.js`: marcos próprios de cada lugar, distância do barco, degrau do fundo, pedras, espaço para os acontecimentos e triângulos (cerca de 30 s). Rode sempre que mudar `cenarios.js`.
- `testes/baia.js`: distância e rumo de cada lugar, maré, fundo, corrente, altura dos morros e se navios, trapiches e casas estão do lado certo da margem. `--foto pasta` desenha o mapa visto de cima. Rode sempre que mudar `baia.js`, `terra.js` ou `baia/`.
- `node testes/encontros.js`: de quanto em quanto tempo o mar muda, folga depois de uma emergência, onda anômala e contratos, em 5 processos (cerca de 1 minuto). Rode sempre que mudar `encontros.js`. `node testes/temporal.js` confere as tempestades e `node testes/eventos.js 400` o diretor.
- `node testes/tartaruga.js`: a tartaruga na linha: calma, corte, força, anzol circular, barco à deriva e nada de troféu (poucos segundos). Rode sempre que mudar `tartaruga.js` ou `briga.js`.
- `node testes/grandes.js 40`: fichas, textos, lugares e meses das cenas de `GRANDES`, e a agenda delas, com sorteio de semente fixa (poucos segundos). Rode sempre que mudar `grandes.js` ou um arquivo de cena dele.
- `node testes/ritmo.js`: três saídas com gente de mentira, com e sem espera dos convites (cerca de 20 s). Rode sempre que mudar `ritmo.js`, `eventos.js` ou `encontros.js`. Roteiro para gente: `docs/teste-ritmo.md`.
- `node testes/provas.js`: mesma oferta de peixe nas duas versões, rotas e valores dos experimentos (1 s). Rode sempre que mudar `provas.js`.
- `node testes/lendas.js`: um indivíduo nunca em dois lugares, marcas iguais ao recarregar, os cinco estados, fotos, e a chance de achar e pegar em 10.000 saídas (cerca de 20 s). Rode sempre que mudar `lendas.js` ou `mordida.js`.
- `node testes/som.js`: atraso, perda por distância, lado, motor, camadas e fontes vivas, com áudio de mentira; `--picos` grava os quatro sons mais fortes no navegador. Rode sempre que mudar `som.js`, `ambiente.js` ou `hidrofone.js`. Roteiro para ouvir de verdade: `docs/teste-imersao.md`.
- `node testes/coleta.js`: quem se alcança com covo, mão e visor, quanto entra e quanto rende, e o conserto do save. Rode sempre que mudar `coleta.js` ou `especies.js`.
- `node testes/economia.js`: regras do dinheiro e 200 partidas por caso, nos quatro caminhos e com três habilidades: moedas por minuto, tempo entre compras, falta de dinheiro sem saída, recuperação do preço e quatro compradores (cerca de 1 minuto). `--regras` roda só as regras; `--mede` mede de novo as brigas que servem de entrada (3 minutos); `--jeitos 2500 1/5` mede quanto rendem o jig, a isca viva e o corrico contra o arremesso em cada lugar (cinco partes, 1 a 2 minutos cada; a conta é `testes/jeitos.js`). Rode sempre que mudar `economia.js`, preços em `dados.js` ou espécies.
- `node testes/progresso.js`: conta pelo código quantos bichos, gigantes e acontecimentos o jogo entrega (300, 42 e 48) e reescreve `docs/progresso.md`. Rode sempre que mudar espécies, gigantes, cenas ou `coleta.js`.
- `node testes/fossa.js`: as contas, os tempos dos três jeitos, as falas e o prêmio da missão (40 s). Rode sempre que mudar `fossa.js`. `node testes/fossa-som.js` confere o som.
- `node testes/sonar.js`: tempo do eco e largura do feixe contra as tabelas do documento, arco, risco comprido, cone, estrutura parada e cardume que anda (poucos segundos). `--mostra mar 0` desenha a passada em letras. Rode sempre que mudar `sonar.js` ou `relevo.js`.
- `node testes/bichos.js`: malha e medida dos 42 gigantes, movimento, salto da jubarte e distância do barco (cerca de 10 s). Rode sempre que mudar `bichos.js`.
- `node testes/colosso.js`: triângulos, medidas, contorno de pé, roda, parede e braços em todos os barcos com o casco balançando, olho, saída, custo, a ordem das batidas e a limpeza do fim (cerca de 10 s). Rode sempre que mudar `colosso3d.js`, `colosso.js` ou as medidas em `B3`. `node testes/noite.js` faz o mesmo com `noite.js` (20 s).
- `node testes/bordo.js`: gelo contra a tabela da FAO, peso que anda contra a inclinação do barco, convés preso no mar grosso, save estragado, caminhos entre os postos e troca entre todos os barcos (cerca de 20 s). Rode sempre que mudar `bordo.js`, `LOOSE` ou as medidas em `B3`.
- `lib/`: PeerJS e gerador de QR, copiados sem mudança. Só carregam ao conectar um celular.

## Pontos de entrada para um controle externo
Toda a ação passa por poucas funções e variáveis. O controle do celular deve chamar só isto:
- `down()` e `up()`: apertar e soltar (carregar arremesso, fisgar, recolher).
- `act()`: tecla E. `act({k:'balde'})` usa um item sem precisar olhar para ele. O letreiro `#act` só se aperta no toque: com o mouse ele não rouba o clique do arremesso. `G.touch` vale desde o primeiro dedo na tela, e nos avisos "aperte E" vira "toque no botão" ali (`toast`).
- `G.lean` de -1 a 1: inclinação lateral da vara na briga.
- `G.vx` (-1 a 1) e `G.vy` (radianos): giro da vara na tela fora da briga. Só visual, ficam em 0 na briga.
- `FP.look.base`, `FP.look.ty`, `FP.look.tp`: direção do olhar.
- `G.giro` de -1 a 1 e `G.freia`: virar e frear enquanto rema. `NAV.troca()` alterna remar e pescar.
- `G.cel` (celular no comando, muda os textos) e `G.folga` (atraso da rede em segundos, descontado na fisgada e na linha).
- `G.st`: estado atual (`idle`, `charge`, `fly`, `sink`, `nibble`, `bite`, `fight`, `haul`, `deck`, `mao`), útil para vibrar o celular.

## Pesca nova
Vale em primeira pessoa, em todos os lugares e para toda espécie de modo `pesca` ou `solta`. Já vem ligada, também para quem tinha partida (`S.pn` marca que isso foi feito uma vez); em Ajustes dá para voltar à antiga, que fica igual.
- Testar: `?briga=foguete` (qualquer estilo de `PERFIL.EXEMPLO`) ou `?briga=mahi` (qualquer espécie, pelo id do jogo ou do JSON), com `&kg=10` e `&nivel=raiz`, abre direto na briga. No jogo: Ajustes, Pesca nova, Treino.
- Quem está na água: `PESCA.quem(x,z,y)`, com os mesmos fatores de `weights()` (`jogo.js`). Mudou um, mude o outro. Fora da baía a fundura é a do jogo (`E.pf`) e `ESPECIES.real` a transforma em metros de verdade.
- Estilo novo ou espécie que briga errado: mexa em `perfis.js`. `JEITO` tem os números de cada estilo e `FICHA` as exceções de cada espécie; a mecânica fica em `ESTILOS` (`briga.js`) e só roda com `sp.auto`. As três primeiras (corvina, robalo, miraguaia) têm ficha própria em `PEIXE` (`dados.js`) e não passam por ali.
- Equipamento: `S.line` e `S.rod` escolhem a classe (`PERFIL.CLASSE`), que multiplica o limite da linha e a dureza da vara. Peixe acima da classe toma a linha toda. Serrador corta quem não tem `aco`. Linha e vara de mar aberto rasgam a boca de peixe de poucos quilos: em Tralha, "Conjunto" deixa usar um mais leve (`S.cl`, teto da classe; sem ele vale o melhor). Leia sempre por `usa(S.line)` e `usa(S.rod)` (`pesca.js`).
- Contra atalho, por estilo: `node testes/briga.js --estilos 100` confere que segurar parado, balançar às cegas e recolher sem parar não ganham dos fortes, e que dá para adivinhar o estilo só pela tensão. `--varre 3` briga com todas as espécies. As duas aceitam `parte/partes` para dividir o tempo.
- Dica do gesto de fisgar: `PESCA.gesto`, com a isca na água e só até o primeiro peixe da partida. A frase é a mesma o tempo todo: não avisa da mordida.
- Cardume: pegou um, os irmãos disputam a isca se ela voltar ao mesmo lugar em até 4 minutos (`enxame`).
- `PESCA.on` diz se está ligada e `PESCA.ativa` se está em uso agora. Todo desvio em outro arquivo começa por um dos dois.
- Entrada, para qualquer controle: `PESCA.vara(lado, altura)` de -1 a 1 (mouse), `PESCA.punho(lado, radianos)` direto da mão (celular), `PESCA.freio(q)` em fração da linha, `PESCA.fisga(força)`, `down()` e `up()` para recolher, `act()` para o passaguá ou soltar a linha.
- A tensão nunca é medidor: sai do comprimento esticado da linha, da vara e do freio em `Briga.step`. Dificuldade se muda na mecânica; confira depois com `testes/briga.js`.
- Recolher com a isca na água (`isca` em `pesca.js`): segurar começa em `DEVAGAR`, pega ritmo até `CHEIO` e sempre traz a isca ao barco, mesmo com vento; a manivela só gira se a linha entra (`manivela`). Galho estica linha e vara como mola (`MOLA`) e larga em cerca de 2 s. A força na ponta (`forca`) cresce com a velocidade da isca: é ela que verga a vara. O olhar sobe para a ponta caber na tela (`ponta`).
- Na briga a manivela gira pela linha que entrou de verdade (`B.ent`, m/s) e, se o peixe pesa demais, para e a vara range. Dentro da toca o peixe fica no máximo 14 s. `--estilos` confere as duas coisas.
- Barco grande: a isca e a linha ficam do lado de fora do casco (`borda`), e a pessoa vai para a beirada quando o peixe está fundo e quase embaixo, ou quando a borda tapa a boia (`olhaBoia`; a linha entra no caminho). O que o casco esconde não é desenhado (`FP.tapa`), e ela volta ao lugar por `PESCA.aoLugar`. A vista segue o peixe a partir dos olhos quando ele está perto, nunca a partir da ponta da vara.
- Toque: o segundo dedo não gera `click` no navegador. Botão que se usa com um dedo na vara (passaguá, recolher, freio) responde a `pointerdown`. O puxão da fisgada lê os movimentos juntados (`getCoalescedEvents`), senão aparelho lento não fisga.
- Contra atalho: vara parada deixa o peixe se apoiar na linha e descansar (`apoio`), e manivela forçada torce a linha (`pat`, `coca`): ela enfraquece, avisa pela manivela áspera e destorce quando se larga; só insistindo ela se gasta. Vara andando na batida de cabeça rasga a boca (`RASGA`), a vara range na hora e o diário diz a causa (`batida`). `testes/briga.js` também joga com o freio posto uma vez e a vara parada: não pode voltar a ganhar.
- Cada estilo mexe a linha do seu jeito: `bat` em `perfis.js`, a conta em `mexe` (`briga.js`), o que se ouve, se vê na água e se sente no celular em `pulso` e nos acontecimentos de `B.ev` (`pesca.js`). `--estilos` confere que nenhum fica abaixo do dobro do acaso nem é trocado por outro em mais de um terço das vezes.
- Itens da loja na briga: luvas (`luva`), café (`cafe`), linha reserva (`emenda`, que não vale para dente nem toca) e lanterna (`facho`, `dentro`). Item novo precisa valer aqui, não só na pesca antiga.
- Isca no seco: `seco(x,z)` (`pesca.js`) diz se o chão está descoberto e se é lama ou pedra; `PESCA.terra` dá a altura dele ao voo e ao desenho. Ali ninguém morde, e a maré que sobe devolve a isca à água. Rochedo mais alto que a isca é parede: ela bate e cai no pé dele (`FP.passo`).
- Isca na água (`mordida.js`): `r.segue` é o peixe que acompanha sem tocar (sem força, sem vibração). `r.fisgou` vem quando a mordida prende sem puxão (metal tomado andando, anzol circular recolhido devagar). `S.anz` (0 comum, 1 circular) e `S.fs` (0 puxão, 1 segurar o botão) são opções de Tralha.
- Freio pelo raio: `B.rv` multiplica o freio conforme a linha que falta no carretel (`MIOLO` em `briga.js`). `B.jei` guarda para que lado a mão veio puxando e decide a última corrida (evento `calmo` quando não há).
- `B.visto` é verdadeiro só depois que o peixe apareceu na tela (`ve` em `pesca.js`). Nenhum texto dá o nome antes disso. `B.causa` vai para o diário.
- O que está debaixo d'água passa por `FP.dentro(p)`: devolve o ponto já desviado e o quanto se vê (0 atrás do casco).
- Nada de texto de comando na briga. Corrida, salto e cansaço se leem na vara, na linha, na água, no som e no celular.
- Números marcados como "ajuste do jogo" em `dados.js` não vieram de fonte. Não apresente como dado real.
- Save: `pesca`, `pn`, `cl` (conjunto mais leve, pode faltar), `eq` (linha, vara, chumbo), `nivel`, `fuga` (peixes que escaparam) e `diario`. `fix()` conserta o que vier estragado.

## O bicho do cerco
- API no cabeçalho de `colosso3d.js`. `chama()` uns segundos antes (monta um pedaço por quadro); `COLOSSO3D.pronto` diz se já dá para mostrar.
- Ver: `?colosso=pedra`, `reflexo`, `roda`, `funil`, `boca`, `vulto`, `olho`, `ponta` ou `saida`, com `&barco= &hora= &luz=lampiao|lua|raio &lado=`. Não grava o save.
- Ele não tem luz própria: só devolve a do lampião, a da Lua e a do relâmpago. De frente nunca se veem os dois olhos, e de longe nenhum. Cor clara, brilho de enfeite ou gesto rápido fora da saída tiram o medo dele.
- Medida por barco sai de `COLOSSO3D.med(barco)`; em `noite.js` e na queda, de `porte(barco)` (`oceano.js`). As duas escolhem pelo comprimento do casco (`B3`), então barco novo não pede linha nova. Nunca escreva lista de cinco em `colosso.js`.
- O que está debaixo d'água sai numa imagem à parte (`antes`), que o mar lê e entorta (`colT`, `colk` em `SEA_F` e, na leve, em `MAR_F` com `#ifdef COLOSSO`). Parede e boca saem antes do mar (`perto`). Sem ele na água nada disso roda.
- `x` e `z` são a partir do barco, no rumo do mundo; braço com `lado` e `z` anda com o barco, e `aponta`, `toque` são nos eixos do barco. Braço nunca atravessa o costado: `parede` e a ordem dos movimentos. Mudou a curva? Rode o teste.

## O Cerco
- Relógio próprio: `o.T` vai de 0 a 249 s, somando as cinco fases (`FASE`, igual à soma de `s` na ficha). Batida nova entra em `BAT` na ordem do tempo. Ele para à espera do olhar em três lugares (`ESPERA`), com peixe na linha e uma vez por conta própria (`PARA`, o vulto imóvel).
- O silêncio dos 91 aos 112 s é de propósito: não ponha nada ali.
- O que assusta nasce onde a pessoa olha: longe por `o.az` e `centra`, perto por `posto`, que dá o lugar mais próximo sem tocar o casco, um pouco à esquerda por causa da vara. Só os braços de pé nascem fora da vista. O cachalote anda em linha reta rente ao casco (`rente`) e nunca vira ao lado do barco. Na borda alta, `mirante` acha o ponto do mar que a borda e a grade não tapam.
- Tudo o que ele liga (noite, luz da cabine, barco preso, queda, sons calados, vento, `EFE.bio`, `G.lento`, âncora) se desliga em `fim(o)`, que vale também para viagem, loja, troca de barco, vista de lado e sessão à parte. Ligou coisa nova? Desligue ali e ponha na lista do teste.
- Os braços puxam a borda para baixo e cedem quando ela chega perto da água (`o.ce`): o bote inclina e não enche.
- Marca de ação nunca em cima do olho nem da boca de quem só olha: no encosto, bate-se nos braços que seguram a borda.
- `longo:1` na ficha: até 330 s, fora da agenda de `grandes.js`. Quem sorteia é `COLOSSO.sorteia`: só à noite, em mar fundo, com 25 peixes ou mais, e nunca com "Bichos grandes" afastados. `S.gra.f` guarda em bits os finais já vistos. O nome antigo no save vira o novo por `GRANDES.VELHO`.
- De dentro da cabine ou da ponte só se vê pelo vidro: `doVidro` escolhe o lado que tem janela, `janelaDe` e `visto` dizem para que janela, e `BORDO.vidro(d,x)` seca ou embaça. Barco novo com cabine: ponha as janelas em `CABINE` (`oceano.js`) e confira por dentro.
- O botão do E fica com a ação que já mostra até outra estar bem mais perto do olhar (`alvo`): na roda os braços passam, e o nome trocava debaixo do dedo.
- As peles do bicho se pintam em pedaços (`yield 1` em `colosso3d.js`: cabe outro no mesmo quadro). Inteiras, seguravam a TV por quase 0,1 s.
- Dos 30 aos 244 s a classe `recua` no corpo da página apaga placar, botões e painel do sonar quase de todo (continuam funcionando e voltam ao passar por cima). `COLOSSO.so` é verdadeiro dos 91 aos 219 s: a tecla E só fala do cerco, do lampião, dos remos e do leme. `COLOSSO.mudo` esconde o letreiro do E e a mira enquanto a tecla já vale; no toque não, porque ali o letreiro é o botão.
- Faixa de névoa (`FX`, `noite.js`) nunca na mesma distância de quem está de pé: ela corta o corpo em retalhos. A cor dela sai de `corR`, que conhece o clarão; com outra conta, o relâmpago faz uma tarja branca no horizonte.
- `FP.cabine(k,{t,falha})` (`noite.js`) apaga e acende a luz de dentro, no vidro e para quem está na cabine. `JEITO` (`colosso3d.js`) dá a cada braço de pé a sua forma e o seu tempo, sempre lento, e `SIN.PE` é a água mexida no pé dele. Nada claro na tela além do lampião, da névoa e do olho.
- No barco de borda alta a pessoa vai até a borda com calma aos 66 s (`beira`) e volta andando aos 233 s; no leme ou com peixe, só vai quando a água some. Na traineira e no navio ela também vai ver o cachalote, dos 18 aos 40 s.
- O texto do álbum é a única frase que fala do bicho de verdade. Não há mais nenhum texto na cena, e a escolha não é explicada.

## Celular como vara
Objetivo: jogar na TV, do sofá, com o celular como controle por movimento.

### Etapa 1, feita
- PeerJS (WebRTC) com o servidor público gratuito, sem conta nem chave. O ID da TV é `mare-funda-tv-` mais o código de 4 caracteres.
- O servidor só apresenta os aparelhos. Depois os dados vão direto de um para o outro.
- A inclinação vem da gravidade (`deviceorientation`, beta e gama), que não deriva. Sai no máximo 30 vezes por segundo; os botões saem na hora.
- Mouse, teclado e toque têm prioridade por 1,5 s depois de usados.
- Exige HTTPS. No iPhone, a permissão do sensor precisa ser pedida dentro de um toque.

### Conexão e gestos, feitos
- Ordem do caminho: rede local, internet direta (STUN), intermediário (TURN). O WebRTC escolhe o melhor que abrir. A TV mostra o caminho e o atraso.
- O TURN é o da Cloudflare. A chave fica em `TURN_KEY_ID` e `TURN_KEY_API_TOKEN`, nas variáveis de ambiente da Vercel, nunca no repositório, que é público. Sem elas, o jogo segue com os dois primeiros caminhos.
- `?rede=turn` na TV força o intermediário, para testar.
- Divisão do trabalho: o celular filtra, acha o centro e reconhece gestos (`gesto.js`); a TV só transforma graus em mira, vara e remo (`tv.js`).
- O lado soma inclinar (gravidade, não deriva) e apontar (giroscópio, deriva devagar). Por isso o centro se refaz sozinho: acompanha a mão na espera, depois do arremesso e depois da fisgada. A conta `z` avisa a TV, que guarda a direção em `LK.base` para a imagem não pular.
- Levantar o celular arma a vara (`G.arma`). O quanto se puxa para trás é a força (`G.forca`), e o alvo na água mostra onde cai antes de soltar. Ao jogar vale o que estava guardado: o embalo do braço não muda força nem direção.
- A vara da TV segue a mão 1 para 1 (`va` em `tv.js`), com a velocidade enviada junto para compensar a rede. Não some suavização aí: cada filtro a mais é atraso que se sente. O alvo na água (`alvo` em `primeira.js`) só aparece com o celular no comando e usa a mesma conta do voo da isca.
- Botão grande: segurar age, deslizar vira a vista. Na briga e no remo, deslizar soma com a inclinação. Quem joga olha para a TV: nada no celular pode exigir pontaria.
- Menus: o botão Menu e o deslizar andam pelos botões da tela (`anda` em `tv.js`).
- Tato: a TV manda uma letra por acontecimento (`sente` em `tv.js`) e o celular vibra e toca um som curto (`tato.js`). As letras `n`, `b`, `t`, `o`, `e` e `q` são só da linha; pancada no casco é `P`, `Q`, `O` ou `u`. No iPhone o Safari não tem `navigator.vibrate`, e o truque do interruptor escondido parou no iOS 26.5: lá, quem faz o papel é o som grave do alto-falante.
- A altura de costume (`base` em `gesto.js`) acompanha a mão, menos quando ela aponta para baixo: olhar o barco não é nova posição. Depois de 7 s parada embaixo, passa a ser. Quem levanta do colo direto para trás joga a partir dali.
- Fisgada: girar para cima, puxar para o lado ou puxar o braço sem girar (acelerômetro). A TV recebe contas (`a`, `h`), que aguentam envio perdido.
- Na pesca nova o protocolo é outro (cabeçalho de `tv.js`): o celular manda freio (`d`, `dn`) e força do puxão (`j`); a TV manda `m:1`, tensão pelo limite (`T`), faixa da barra (`z`), linha saindo (`s`) e peso na mordida (`w`). A altura da mão é a altura da vara, grau por grau.
- A TV manda ao celular o estado, a ordem da briga, a tensão e o fôlego (`conta` em `tv.js`).

### Ideias para depois, só quando pedirem
- Recolher com giro.
- Testar o desempenho no navegador da TV. Alternativa segura: notebook no HDMI.

## Peixe na mão e balde
- Toda captura, da pesca nova e da antiga, termina em `NAMAO.pega(d)`. Em primeira pessoa vira `G.st='mao'` (o mar e o barco continuam); de lado, a ficha (`G.modal='card'`). Contas, recorde e missão são feitos antes, em `carta()` e `landed()`: `NAMAO` só guarda, solta ou vende.
- As escolhas saem de `opcoes(d)` e valem no clique; a animação vem depois. O botão principal tem sempre o id `sell`. Enquanto a pessoa não escolhe, o peixe fica em `S.mao`, e ao reabrir o jogo ele vai para o balde.
- Jeito de segurar pelo peso (`jeito`): uma mão, dois braços (12 kg), apoiado no convés (40 kg), na água com o líder (150 kg; na traineira e no navio o guincho põe no convés).
- Malha própria de cada peixe (a mão na grossura dele, o rabo no balde) passa por `vao` (`namao.js`) com chave começando em `m` ou `r`: só as 12 últimas ficam na placa. Depois da captura quem pescava volta da beirada (`PESCA.Q`).
- `PEIXE3D.apronta(sp)` monta em pedaços, um por quadro: chame antes de precisar. `PEIXE3D.de(sp)` monta na hora. No máximo 1.500 triângulos e 4 peixes na memória. Molde novo em `moldes.js`: ponha a grossura em `LARG` ou, se não for peixe, em `CASCA`.
- O movimento do corpo existe duas vezes: no shader e em `risca` (sem WebGL). Mudou um, mude o outro.
- Item do balde: `{id,q,sh,kg,c,p,cb,h,g,u}`. `p` é o preço da captura e nunca muda; vende-se por `BALDE.vale` (frescor de 100% a 40%). Números de `TIPOS` são ajuste do jogo. `S.bcap` é o que foi comprado; `BALDE.nivel(S)` é o que cabe no barco de agora.
- O item 'balde' do convés (`LOOSE`) vira o recipiente comprado (`NAMAO.peca`), com o balde vermelho de tirar água ao lado. E no balde tira água se houver; senão abre a lista.
- Foto: `S.foto[id]` guarda ângulo, peso, tamanho e lugar, nunca a imagem. O álbum desenha de novo.
- Celular: em `mao` e `card`, inclinar gira o peixe (`NAMAO.inclina`), deslizar troca a escolha e o botão grande confirma. `gesto.js` segura o centro nesses dois estados.
- Rode `node testes/peixe3d.js` sempre que mudar `peixe3d.js`, `moldes.js`, `especies-arte.js` ou `balde.js`.

## Vida a bordo
- Nada em `bordo.js` dá moeda, fama nem vantagem na pesca. Tudo é opcional, e a tela não finge o contrário.
- `S.casa` guarda convés preso (`p`), lugar de cada coisa em cada barco (`m`), rituais já vistos (`v`), rádio (`r`), fotos do lugar (`f`, só números) e tarefa do ajudante (`tr`). `S.gelo` é `{k,u}`; a temperatura fica no peixe (`tc`).
- Coisa nova: nome em `NOMES`, desenho em `PIX` (ícone) e em `FORMA` (3D), quando aparece em `tem`. Os pontos de cada barco são `LUG`; precisa haver ao menos um por coisa. No meio da tela leia por `ponto` (no bote, o covo a bordo levanta o que ficaria embaixo dele). Mudou `LUG`, `RADIO`, o hidrofone ou o covo? Rode `node testes/bordo.js`: nada pode nascer dentro de nada.
- Gelo entra por uma linha em `BALDE.passa`: `BORDO.gelo` devolve de 0,4 a 1 e nunca piora o que já era. O gelo pedido por quilo é a tabela 16 da FAO (P3407E); o resto é ajuste do jogo. A tela não ensina prazo seguro para peixe de verdade.
- Caixa que escorrega empurra o barco com `empurra` (peso onde está, menos peso de onde saiu). Preso: `fixo=2`. O covo também mora em `LOOSE`, mas não é das caixas: use `caixas()`. Recipiente do cooler para cima já é fixo e não escorrega.
- Postos: `POSTOS`, com `PAREDE` e `NOS` para o caminho. `D` é quanto os olhos saíram do lugar; tudo que usava `PESCA.Q` para a posição da pessoa passa por `BORDO.soma`.
- Leme e postos: quem está na cabine ou na ponte (`BORDO.dentro`) pilota pela roda de lá (`BORDO.timao`), que gira com `LEME.L.roda`; no convés sobe o leme portátil, e pegar nele leva a pessoa ao posto 0. Largar o leme na cabine deixa a pessoa lá dentro. No leme só o vidro se limpa.
- Com peixe na linha, E vai para o lado em que ele está (`BORDO.troca`, chamado em `acao`, `pesca.js`). A pesca usa `BORDO.olho(b)`, nunca `b.eye`, para saber onde a pessoa está.
- Ritual novo: texto e tempos em `RIT`, animação em `CENA`, efeito em `FIM`. O efeito só vem no fim, porque mordida, onda grande ou o botão de pesca interrompem a qualquer hora. Na vista de lado o ritual acaba na hora e ninguém fica na cabine. Enquanto dorme (`G.modal` em `dormindo`), `close_` não fecha. Posições na mão são da vista: direita, cima, frente. Confira na tela em pé.
- Cabine: a parede com buracos é `cabine` e as medidas são `CABINE` (`oceano.js`). O vidro embaçado é uma malha por força, misturada por `blendColor`, igual nas duas imagens.

## Física: passo fixo e água
- `update(dt)` (`jogo.js`) roda uma vez por quadro e divide o tempo em passos iguais de `TIQUE` (1/120 s). O que mexe no jogo ou se move entra em `passo` (`jogo.js`) ou `FP.passo`. O que é só aparência entra em `update` ou `FP.quadro`. Sorteio por tempo dentro do passo: multiplique por `dt`.
- A tela mostra um instante entre os dois últimos passos: `FP.foto()` guarda o penúltimo, `FP.draw(k)` mistura, desenha e devolve o presente. Criou algo que se move e aparece na tela? Ponha em `NUM`, `campos`, `fios` ou `tresV` (`primeira.js`), senão treme. Desenhar nunca pode mudar a física.
- A FFT não roda a cada passo. O mar tem estados prontos a cada `oc.pas` (de 1/20 a 1/7 s, conforme a qualidade), calculados um à frente em 10 fatias (`oc.trabalha`). `oc.anda(dt)` avisa quando um estado novo começa: só aí se muda o espectro.
- `oc.agua(x,z)` (ou `FP.agua`) é a única porta da física para a água: `y` altura, `ix` e `iz` inclinação, `vx`, `vy` e `vz` velocidade da superfície com a corrente. O objeto devolvido é reaproveitado: guarde os números. `FP.height` é só o `y` dela.
- A corrente leva a malha junto (`oc.leva`, soma em `oc.der`). Quem lê a malha usa `OFF` menos `oc.der`; no desenho isso já vem em `off`.
- O deslocamento de lado da FFT junta a água na crista: crista pontuda, vale largo, e na crista a água anda a favor da onda. O sinal fica em `ondas` (`oceano.js`) e `testes/mar.js` confere.
- A mesma conta da água existe em três lugares: `oc.agua`, `SEA_V` (`primeira.js`) e `LEVE.mar`. Mudou uma, mude as três, senão o barco balança numa água que não é a da tela. `mt` é o meio ponto que alinha a textura com a física.

## Ondas soltas
- `ONDA` (`oceano.js`) soma ao mar o que caiu ou passou: anel, esteira de navio, pacote (onda gigante) e morro (água estufando). Quem cria é `oc.solta({...})`; cabem 4 ao mesmo tempo e a mais fraca sai.
- A conta existe duas vezes: `ONDA.soma` (física, dentro de `oc.agua`) e `ONDA.glsl` (as duas imagens). Mudou uma, mude a outra.
- `ONDA.H.jogo` é exagero de cinema pedido pelo usuário; `ONDA.H.real` é a estimativa do mar de verdade.

## Imagem da água
- Plano: `docs/oceano-mundial.md`. O Fresnel é o exato da água (n = 1,333) e o que é menor que um pixel vira brilho em vez de piscar (`pg`, `sg`, `lg` em `SEA_F` e em `LEVE`). Mudou uma imagem, mude a outra.
- Efeitos que os acontecimentos ligam ficam em `FP.EFE`: `bio` e `leite` (0 a 1), `aur` (aurora), `nod` (mancha: x, z, raio, força) e `nco` (cor e espuma da borda).
- Espuma: a textura é uma só para as duas imagens, feita em `LEVE.renda` (rendas, riscos do vento e manchas), e o uniform `ris` traz o vento. A conta existe em `SEA_F` e em `MAR_F`: mudou uma, mude a outra. A quantidade segue o vento (Monahan 1980). Pancada na água abre em buracos e some em cerca de meio minuto.
- Lâmpada que risca o mar à noite: entra na lista `luzes` de `TERRA` ou de `COISAS`. Só as quatro mais fortes aparecem.
- Espelho (`espelha`, `primeira.js`): antes do mar, terra, bichos e coisas são desenhados de cabeça para baixo numa imagem à parte, e a água a lê no próprio ponto da tela, entortada pela inclinação da onda. `esp` liga o espelho no vértice e diz a altura da água onde a coisa boia; `esl` avisa o fragmento; o alfa guarda a distância, para a água de trás não refletir o que está na frente. Coisa nova que aparece acima da água entra por `COISAS.desenha`, `TERRA.espelho` ou `BICHOS.espelho`.
- O próprio barco, mãos, vara e linha ficam fora do espelho: de dentro do barco nenhum raio refletido chega neles. Faltou desempenho, cai a resolução do espelho, nunca a frequência. Não há reflexo por espaço de tela.
- Linha e isca debaixo d'água passam por `dentro` (`primeira.js`): refração, reflexo da superfície e cor da água na ida e na volta da luz. `LIMPIDO` diz a transparência de cada lugar.
- `oc` em `SEA_F` e em `MAR_F`: a crista vizinha tapa o céu baixo, o Sol, a Lua e o reflexo no vale da onda. `livre` (`primeira.js`) diz quanto do Sol e da Lua passa por cima da serra. `FP.espelho.on` e `FP.espelho.crista` em falso desligam cada parte, para comparar.
- Mancha com jeito (`FP.EFE.nog`: espiral, faixa lisa, fileiras de arrebentação) usa na imagem leve um segundo programa do mar, só enquanto ela existe.
- `FP.tapa(ponto)` diz se o próprio casco esconde aquele ponto. O que é pintado por cima da imagem (aves, pingos) pergunta a ele.
- `NEVOA.fita` faz nuvem comprida e contínua (base da tromba, rolo de nuvem). `sinais.js` desenha direto numa lista que só cresce: não crie listas por quadro ali.
- Dentro de `fer` (`primeira.js`) use `pinta` e `outra`, nunca `set(P.boat,...)`: as entradas lembram o último valor mandado.
- No fragmento de `leve.js`, nunca repita o nome de um uniform do vértice com outra precisão: a TV não junta o programa.

## Som e conforto
- Três caminhos: ar (`SND.em`, 343 m/s), casco (`SND.oco`, tudo que bate no barco) e água (`SND.dentro`, 1.500 m/s, só com o hidrofone baixado). Som com lugar perde 6,02 dB por dobro (`SND.perda`); nos sons de `cenas.js` a conta é mais branda.
- Som contínuo é `SND.laco(nome,k,x,z,q)`, chamado a cada quadro; sem chamada ele some sozinho. Com menu aberto o quadro chama `SND.segue`.
- Legenda: `LEGENDA.diz(texto,x,z,raro)`, só para som que importa. Vêm desligadas (`S.leg`).
- Conforto: `S.sway` (balanço), `S.hor` (horizonte firme) e `S.trem` (tremor da vara) mexem só no desenho. `S.susto` limita o volume dos sustos.

## Grandes encontros
- Estudo com fonte: `docs/bichos-grandes.md`. Não entram na conta dos 48 nem na dos 14.
- `GRANDES.nova(ficha,cena)`: a cena é igual às de `cenas.js` (cinco fases, `o`, `CENAS.kit`). A ficha tem `onde`, `mes` (lista, ou `{lugar:[meses]}`), `quando(cx)`, `h` (quanto maior, mais rara), `linha` (nasce com peixe na linha) e `arte` (cartão do álbum). `isca(o,X,Z)` diz quanto a isca naquele ponto morde.
- Movimento novo do corpo entra em `BICHOS._.CENA` como gerador. Coisas que a cena liga (som contínuo, mancha, onda, luz, força no casco) desligam em `fim`.
- Nenhum `toast(` nas cenas: o teste confere. Contato com o casco respeita `S.bl`, e susto respeita `S.susto`.
- Empurrar o barco é `GRANDES.leva`, em newtons. Em barco comprido conte a distância pelo meio do casco, e não pela origem: o navio tem 24 m para trás e 13 para a frente.
- Bicho na linha que não é peixe: `PESCA.agarra(q)` começa uma briga com as regras de `q` (só `tartaruga.js` usa) e o fim passa por `larga`, que nunca chama `NAMAO.pega`, diário, fuga, balde nem recorde. `ficha.bicho` marca essa briga; quem tira peixe da linha (`rouba`, `toma`) já a respeita.
- Dinheiro de quem observa: um bando da mesma espécie é um avistamento a cada 4 minutos (`ECON.doBando`), e bicho com menos de uns 3 m rende menos (`avista`).
- `S.gra` (agenda), `S.pin` (o pinguim avisado e a notícia dele) e `S.tart` (a tartaruga que volta) são consertados em `fix()`.
- Ver uma: `?grande=roda-da-noite&regiao=recife&barco=1&hora=22&mes=8&d=20`, com `&lua=` de 0 a 29.

## Encontros, boletim e sessões à parte
- Na tempestade livre a altura escolhida é a do mar inteiro (`mar.tudo`, que vira `fora.m` em `mar.js`). Nas cenas prontas `h` é só a ondulação e o vento soma por cima.
- Acontecimento que se vê de perto nasce por `perto` (`cenas.js`): conta a distância da borda do casco, prefere o lado para onde se olha, confere se a amurada não tapa e respeita `S.bl`. No navio vale o primeiro ponto do mar que aparece por cima da borda.
- Mudou um acontecimento? Confira que ele se monta em cada lugar de `onde`: `CENAS.agora(id)` devolve a cena, e ela some das `CENAS.ativas` no passo seguinte se não achou espaço (`o.nao`). Falha calada não dá erro.
- Sessão à parte (cena pronta, tempestade livre, expedição): `BOLETIM.sai({...})` troca o `S` por uma cópia, liga `G.prova` (nada é gravado) e `BOLETIM.volta()` devolve o save como estava. Nela `G.relogio` manda na hora das tempestades, `G.lento` freia o sol e `G.remoto` põe a câmera no veículo sem gente.
- Ver um: `?encontro=rajada-na-baia`, `?cena=susto` (ou `onda`, `baleia`, `furacao`, `eco`), com `&regiao= &barco= &hora= &semente=`.
- A agenda (`S.enc`) conta segundos jogados, não relógio de verdade. Encontro severo só com contrato ou mar escolhido pela pessoa. Depois de uma emergência, 10 minutos de folga contados do fim dela.
- Dentro de um encontro guarde barcos e coisas em `o.ba`, `o.bc`: `o.b` e `o.c` são listas do `cenas.js`.
- Furacão na baía é cenário de aventura, e a tela diz isso.
- O olho usa a posição ao longo do caminho da tempestade (`seg`, `ao`, `lat` em `temporal.js`; `vive` em `encontros.js`), nunca o rumo na hora de entrar: assim recarregar no meio não perde a segunda parede.
- Durante um encontro o sol anda a 20% (`ENCONTROS.sol`). Por isso a hora do dia é sempre `S.hour`, nunca `CLIMA.agora%24`, que conta o tempo do mundo e começa em 0. O covo guarda a diferença em `S.covo.o`.

## Ritmo
- `RITMO.livre(tam)` antes de começar qualquer coisa que chame a atenção ('p', 'm' ou 'g'). O diretor e a agenda recebem isso em `cx.cabe`, `cx.folga` e `cx.vezes` (`cenas.js`); sem esses campos, como nos testes antigos, tudo corre como antes.
- Quem alimenta é `ritmo(h)` em `cenas.js`. Ação nova da pessoa: chame `RITMO.agiu()`. Estado novo que ocupa as mãos: ponha em `OCUPADO`, ali mesmo.
- Aviso que não tem a ver com o que se faz agora usa `avisa(m)`, não `toast(m)`: ele espera o peixe.
- `S.saida` é a pescaria de agora; recomeça ao viajar ou depois de 4 horas. `S.plano` é a intenção (0 a 3).
- Saída pronta nova: uma entrada em `L` (`saidas.js`) com `c` (o que `BOLETIM.sai` recebe), `pronta`, `passo` e `nota`. Dentro dela a hora das tempestades precisa de `G.relogio`: o sol anda a `lento`, o clima não. Testar: `?saida=cafe`, `pedras` ou `frente`, com `&versao=1`.

## Experimentos
- São quatro entradas a mais em `SAIDAS` (`SAIDAS.junta`), com `prova:1`. `vs` diz a versão e `fixo` continua sendo só do ritmo. Entre as duas versões muda uma coisa só: mexeu numa, confira que o resto ficou igual na outra.
- No A quem está na água é `PESCA.prova.vivos()`, e `PESCA.oferece(lista)` troca o peixe da vez. Com `limpo`, a isca não acaba e não há siri nem galho.
- `LENDAS.prova('curva',{...})` põe o robalo num canto certo, sem agenda; `null` devolve. `sai()` desfaz tudo: ponha ali o que você ligar em `pronta`.
- A marca de distância (`PROVAS.desenha`) só existe dentro dos experimentos. No jogo normal continua valendo: nada aponta peixe.
- `c.pos` em `BOLETIM.sai` põe o barco num ponto exato, também com barco a motor.
- Ver um: `?saida=boia`, `passagem`, `distante` ou `volta`, com `&versao=1` ou `2`.

## Peixes lendários
- Lendário é a história: espécie real, sem força, vida nem preço a mais. `LENDAS.onde(id,h,corrente,hora)` é a única resposta sobre onde o indivíduo está, tirada da semente e da hora do mundo. Nada pode criar um deles por fora de `LENDAS.mora`.
- O peixe da história anda pela pesca com `fuga:{lenda:id}`: `pesca.js` avisa `fugiu`, `pegou` e `soltou`. Ele nunca entra em `S.fuga`, e o tubarão ladrão não o leva.
- `S.lenda[id].v` guarda até 14 registros. O estado sai deles (`estado`), menos o reencontro confirmado, que fica em `c`. Nenhum texto pode dizer que o peixe morreu.
- `apr` (0 a 1) é o peixe que aprendeu: a mesma isca, do mesmo lado, pouco tempo depois. Mexe só na desconfiança em `mordida.js`.
- Peso de peixe que não saiu da água é estimado (`NAMAO.jeito(kg)=='a'`), e a tela diz isso. `LENDAS.HIST` é referência do mundo real: nunca dizer que um resultado do jogo vale como recorde.
- Ver um: `?lenda=curva`, `atuns`, `manchas` ou `praia`.

## Vida marinha
- Pedido e regras: `docs/PROMPT-vida-marinha.txt`. O que está pronto: `docs/progresso.md`. Escolhas: `docs/decisoes.md`.
- `ENVS` ganhou 11 lugares no fim da lista. O índice vai no save (`S.env`): nunca mude a ordem. A ordem de chegada é `VIDA.ORDEM`.
- `f.e` é o ambiente principal e `f.es` todos. Para saber quem está na água use `ESPECIES.naAgua`, nunca filtre `FISH` por `e`.
- `q` (0 a 1) é o sorteio de tamanho e é o que o save guarda. Tamanho e peso saem de `ESPECIES.cm(sp,q)` e `ESPECIES.peso(sp,q)`.
- Modos: `pesca` vende; `solta` só rende fama; `armadilha` e `coleta` nunca mordem anzol; `observar` nunca se pega. `cota` é uma por saída.
- Rode `node testes/especies.js` sempre que mudar `especies.js` ou `ENVS`.
- FishBase não permite uso comercial: antes de vender o jogo ou pôr anúncio, pedir autorização ou trocar a fonte dos números.

## Dinheiro
- Toda venda passa por `ECON.vende` e todo valor mostrado sai de `ECON.quanto`: as duas usam a mesma curva, então vender um por um ou tudo de uma vez dá a mesma soma. Outro pagamento entra por `ECON.recebe(S, moedas, caminho)`, com `v` venda, `e` esporte, `o` observação e `x` exploração. Nunca some direto em `S.coins`, senão a aba Caminhos não conta (só o prêmio de missão e a coleta do aquário ficam de fora).
- A régua de tudo que não é venda é `ECON.ref(lugar)`, o preço médio de um peixe dali. Os quatro caminhos têm de render parecido (até 25% da média, jogador mediano): os pesos ficam em `P` e quem confere é o teste.
- `S.merc` guarda quanto já se vendeu, soltou ou fotografou de cada espécie (`e:`, `o:`, `g:`, `c:` e `r:` são os outros caminhos; `k:` mais o número do lugar é o descanso do covo). Volta com horas jogadas, e hora de viagem não conta (`S.pulo`).
- Viagem: `travel()` passa por `ECON.segura`, que abre o painel e só cobra na escolha. Só vale com uma janela aberta e fora de `G.prova`. A cobrança, as horas e o lugar novo entram juntos no save, na chegada (`navega`): no escuro da viagem (`G.st` em `trip`) `save()` não grava. O consumo menor é no cruzeiro. Sem dinheiro, volta fiado (`S.fiado`, sem juros, com teto por barco; barco menor nunca apaga a dívida do maior) ou vai de bote. Ninguém pode ficar preso.
- Barco a motor que anda sozinho: `ECON.motor()` cobra os metros de `NAV.andou`, se existir.
- `S.pontos` só tem o que a pessoa marcou. O jogo nunca aponta peixe, e o motivo da loja (`ECON.motivo`) só fala do que ela viveu, um item por vez.
- Peixe que tinha escapado e volta à mão rende um registro (`ECON.recaptura`), de valor fixo e que cai com a repetição. O que a pessoa soltou não conta. Os quatro caminhos ficam a até 30% da média também para o iniciante e o experiente, e o teste confere.
- Nada rende sem alguém jogando: `ECON.presenca` guarda a última vez que a pessoa mexeu na vista, na vara ou no barco, e depois de 3 minutos parada o que passa não paga.
- Bicho grande paga por distância e calma (`ECON.avista`). Quem anda atrás dele não recebe. No visor, cada bicho que passa paga uma foto só. A foto tem três graus (`momento` e `MOM` em `coleta.js`, `P.foto` em `economia.js`): de relance quase nada, com o bicho parado metade, no brilho cheio. Quem reage em quanto tempo é estimativa (`FOTO` em `testes/economia.js`): mudou `MOM`, rode o teste. O peixe dourado (`sh`) paga cheio e fica fora da cotação.
- `testes/economia.js` usa as contas do jogo: carrega os arquivos que rodam no node e lê do texto de `jogo.js` e `encontros.js` o preço, o nível e os contratos. Estimados ali são só os tempos e as habilidades. O relógio do jogo para com janela aberta: na simulação, use `parado`.
- Jeito novo de pescar: no lugar em que é bom rende de 75% a 125% do arremesso dali, e fora dele de 30% a 70%. Mudou `ONDE` ou `P0` (`corrico.js`), `JIG` ou `VIVA` (`mordida.js`)? Rode `--jeitos`, cole a linha `RENDE` em `testes/jeitos.js` (é ela que os compradores usam) e acerte a tabela de `testes/corrico.js`.
- Peixe que vale muito mais que o médio do lugar é raro também para a isca viva e para o corrico: as duas usam `MORDIDA.raro`. Isso muda quem vem, nunca de quanto em quanto tempo.
- O motivo da loja conta cinco coisas vividas em `S.sinais` (`ECON.sinal(k)`): `susto` (o peixe acompanhou e foi embora), `lento` (a isca demorou a chegar ao fundo), `bulha` (o barco chegou fazendo barulho e o peixe fugiu: quem joga a isca até 20 s depois de andar, em menos de 8 m de água, espanta o mais perto, menos de canoa; `caiu`, em `pesca.js`), `iscou` (isca viva posta na hora) e `mar` (horas de viagem em barco pesado). Cada uma se conta onde acontece. Na sessão à parte nada conta.
- Quatro compradores em `testes/economia.js` (`COMPRA`): só o tronco, tudo, quem quer pescar andando e quem nunca compra nada novo. Peça nova na loja: ponha em `tudo` e confira que a última compra continua entre 6 e 10 h.
- Nada de cota diária, prêmio por voltar no dia seguinte ou contador do mundo real.
- Clique duplo compra uma coisa só: `duplo` (`jogo.js`) recusa por 400 ms uma compra de outro preço, porque a lista se redesenha e outro botão cai debaixo do dedo. A mesma isca pode repetir. Roteiro que compra peças diferentes espera esse tempo entre elas.

## Covo, catação e visor
- `S.covo` é um só. O que entra sai de `COLETA.conteudo(covo, agora)`, que depende só da semente e do tempo: abrir duas vezes dá o mesmo bicho. `S.pote` guarda o que já subiu e ainda não foi escolhido; se o jogo fechar ali, vai para o balde.
- O bicho do covo vale menos que o de vara e nunca mais do que se paga no lugar (`COLETA.valor`): ele trabalha sozinho. Também nunca passa de `TETO` de um peixe médio dali.
- O lugar descansa: cada bicho que sai soma em `S.merc['k:'+lugar]`, some à metade em 12 h (`CALMA`), e `S.covo.g` guarda quanto sobrava ao lançar. Sem isso, puxar sem parar rendia mais que pescar; `testes/economia.js` confere.
- `TOCA` diz quem mais entra no covo em cada lugar, além da tabela de `especies.js`, e `DEDIA` quanto cada um anda de dia. Todo lugar onde a corda chega precisa render num dia claro: `testes/coleta.js` confere.
- Fora da baía a fundura do covo e do visor é a do cenário (`CENARIO.fundo`): perto da ilha a corda curta alcança.
- As mãos na corda (`puxando`) seguem `veio(o)`: cada puxão traz `FB().passo` metros em `PUXO` segundos, e o covo e o rolo saem dessa mesma conta. A vara desce por `NAMAO.baixa` e a pessoa vai à borda por `PESCA.Q`. No fim a vista volta aos poucos para onde estava (`vis`), e com o celular no comando a mão não vira a vista durante a puxada (`covo` em `tv.js`). Pedaços iguais seguidos usam `t.outra`, mais barato que `t.pinta`. De dentro da cabine ou da ponte não se puxa (`preso`).
- Enquanto puxa ou cata, `G.st` é `covo`. `reset()` interrompe e o covo continua na água.
- Cacho de ostra: fica numa pedra fora da margem, porque com a maré baixa o barco encalha antes da raiz. `S.cata` guarda quanto já se tirou de cada um em 24 h do jogo.
- Bicho de `observar` só se conhece pelo visor (ou pela câmera no cabo, com o anzol profundo). Olhar por 1 segundo já vale; a foto não exige pontaria.

## Barco: corpo rígido
- Quem quer mexer o barco soma força com `FP.barco.forca(x,y,z,fx,fy,fz)`: ponto a partir da origem do barco, eixos do mundo, newtons, vale só para o próximo passo. Nunca escreva em `FP.st`: ele é cópia de `FP.barco` para o desenho e para o resto do jogo.
- `y=0` é a linha d'água do desenho com o barco carregado. O calado sai do peso. O período natural de cada barco é `per` (`B3`, em `oceano.js`): dele sai a massa de água que o casco leva junto.
- `G.bail` (0 a 1) é água de verdade: pesa, afunda o bote e corre para o lado baixo.
- A âncora aguenta até `SEGURA` newtons e depois garra (`NAV.garra`), sem texto: percebe-se pelo rangido e pelo barco andando.
- O bote e a canoa andam sempre. Os barcos a motor só andam com alguém no leme (`NAV.movel`); largou o leme, a âncora prende (`LEME.preso`) e eles voltam a balançar parados. `NAV.guia` diz se há remo ou leme para pegar, `NAV.pode()` continua valendo só para quem rema e `NAV.andou` são os metros a motor.
- Com o motor puxando e o leme solto, quem pilota segura o rumo (`rumo` em `leme.js`), senão o vento de lado viraria a lancha leve sozinha. Virou e soltou, vale o rumo novo.
- `S.sway` (Balanço do barco) só entra no desenho, em `suave` (`primeira.js`). A física sempre usa o balanço inteiro. `CABECA` é a parte do balanço que a câmera segue.
- `PESCA.Q` está nos eixos do barco; peixe e isca estão nos eixos do mundo. Para passar de um para o outro, `noBarco` (`pesca.js`).
- Números marcados como "ajuste do jogo" em `casco.js` e `remo.js` não vieram de fonte.

## Ficha do barco
- `BOATS[i].f` (`dados.js`) diz tudo que um barco pode ou não fazer; a lista comentada dos campos fica em cima da tabela. Leia com `FB()` (o barco em uso) ou `FB(b)`. Nenhum arquivo compara o número do barco: `testes/barcos.js` acusa, menos nos poucos objetos de um barco só que ele lista (`FICA`).
- O número do barco vai no save: barco novo entra no fim. A ordem da loja é `ORDEM_B`, e `TRONCO` são os que contam como avanço.
- Barco novo também precisa de uma posição nas tabelas de `oceano.js`, `casco.js`, `leme.js`, `ambiente.js`, `som.js`, `hidrofone.js` e `bordo.js` (`BORDO.PORTA` são os suportes das varas).

## Canoa caiçara (barco 5)
- Casco fino dos dois lados: `zp`, `kp`, `sp` e `zw` em `B3` (`oceano.js`) dizem onde a popa afina, quanto, a altura da borda atrás e onde a proa corta a água. Meia boca, borda e piso saem de `hbf`, `shf` e `pisof`: nada na canoa usa `b.b` direto, senão fica no ar ou atravessa o casco. A mesma meia boca está nos dois shaders do mar (uniform `pop`): mudou uma, mude as três.
- Remo de um lado só (`remoC` em `remo.js`): a pá nunca passa de `LONGE` da mão, e as duas mãos ficam à distância fixa `HC`. O cabo passa sempre por cima da borda: com a pá baixa, a mão vai para fora o quanto for preciso (`FOLGA`). Guardado, ele fica em `GUARDA`. São três remadas de cada lado, e o rumo se acerta no fim da puxada.
- `senta` na ficha é o puxão da linha, em newtons, que faz a pessoa sentar (`SENTA`); balanço acima de 10 graus também. Ela levanta quando a linha afrouxa. `NAV.senta` vai de 0 a 1 e já entra na física: quem soma a altura da pessoa usa `FB().pe*(1-NAV.senta)`.
- `solto` na ficha é o lugar certo da caixa e do recipiente, e até onde eles correm, para convés comprido e estreito (`null` nos outros barcos). Peixe comprido deita ao longo da canoa (`aoLongo`, `namao.js`).
- Ninguém sai do banco de ré: atrás do peixe a pessoa só se inclina 0,35 m (`luta`, `pesca.js`), e a corda do covo sobe pelo lado dela (`sobe`, `coleta.js`). `cir` e `cirp` vão até as duas pontas do casco, senão o bico entra na pedra.
- Ela não gosta de vento: seca até 5 m/s; com 8 m/s enche em cerca de 1 minuto e meio à deriva e, com a âncora na água, fica com mais de metade da água em 3 minutos. É de propósito. Quem confere é `testes/barco.js`, e `testes/baia.js` confere que ela nasce na água em todo lugar do bote.

## Lancha oceânica (barco 6)
- À venda por 11.000, entre a traineira e o navio. Vende 14% mais caro (a traineira, 18%), e é isso que deixa as duas rendendo parecido no corrico: mudou `b`, `vel` ou `lkm` (`dados.js`), rode `node testes/economia.js --jeitos`.
- Varas laterais (`ASA`, `corrico.js`): abrem com as linhas em 3 s e fecham com elas; `CORRICO.asas` é `{k,q}`, ou `null` em barco que não as tem. Com menos de 12 m livres do costado (`LARGA`: margem, cais, navio, pedra, gelo; `folga` olha também o que o barco anda nesse tempo), com baleia, orca ou tubarão de mais de 4,4 m a menos de 17 m, ou em grande encontro, fecham sozinhas, e abrem de novo com 3 m de sobra por 3 s. Não contam nada novo: quantas linhas há e o que rendem continua em `DIST`, `FUN` e `f.linhas`.
- Quatro das sete linhas vão para as asas (`l`, em `ASA`), presas por `prende` e com a vara ainda no suporte (`ENCAIXE`). O peixe pegou, a linha cai do prendedor na hora (`desprende`) e só volta 20 s depois. A isca muda de lado aos poucos (`deLado`, `l.ps`): nunca ponha a posição do prendedor direto na conta dela.
- Abrir e fechar à mão: E olhando o pé de uma delas, do comando, ou a linha no alto de Rituais, em A bordo. As duas passam por `CORRICO.abre`.
- Cadeira de briga: `apoia:1.6` no posto, lido por `BORDO.apoia` e passado à briga em `luta` (`pesca.js`): o prêmio da mão firme na trava vai de 20% a 32%. O E leva a ela se a linha passou de 120 N (`FORTE`) nos últimos 5 s, e depois ao bordo do lado do peixe. Vale a força, nunca o peso: o botão não pode contar o que está na linha. Com o peixe na popa ou à frente da casa, a pessoa levanta sozinha.
- Na briga, `BORDO.muda` é o posto a que o E leva, e só existe em barco com cadeira: é ele que põe o botão do E na tela de toque e no celular. No teclado não há letreiro.
- O mestre (`AJ[6]`, `bordo.js`) vive na ponte (`ALTO`, com paredes e caminhos próprios em `PAREDE.ponte` e `NOS.ponte`) e não fala. Com peixe na linha vai para a roda e só então chama `LEME.mestre(peixe, linha que falta)`, que pilota por `LEME.L.auto`: gira o barco parado, até 4 graus por segundo, para a popa ficar virada para o peixe, e dá ré até 1,5 m/s só com menos de um quarto da linha. Com o barco fundeado ele só puxa a âncora se o peixe passar do lado do barco (`FUNDEADO`) ou se a linha estiver no fim, e a solta quando a briga acaba. Não pilota com a tartaruga na linha, no cerco, com a pessoa no leme ou na proa, nem quando uma cena já usa `L.auto`.
- Pesca-se olhando para a popa (`vira`, na ficha, é meia volta). Conta que soma metros à frente de quem pesca precisa virar: `adiante` e o passo atrás do peixe grande (`namao.js`), a telinha do sonar, a marca da proa em `misterio.js`, o que boia (`FLOATS`) e o covo já viram.
- Casco: `sq` em `B3` é o degrau da borda, baixa atrás e alta na frente; `shf` é quem sabe. Abaixo da linha d'água ele é reto, porque o mar se corta num prisma. `hbf` e `shf` ficam numa expressão só, sem ponto e vírgula no meio: `testes/colosso.js` as lê do texto. `oceanicaMesh` (`oceano.js`) mais as duas asas (`malhaAsa`) fica abaixo dos triângulos da traineira: `testes/barcos.js` confere.
- Postos com campo a mais (`POSTOS[6]`, `bordo.js`): `y` altura, `senta`, `olha`, `porta`, `sai`, `de` (só se sobe dali), `timao`, `vao` e `ate`. Comando e torre são abertos: `CABINE[6]` é `null`, então `BORDO.dentro` não quer dizer atrás de um vidro. Quem precisa do vidro pergunta também por `CABINE[S.boat]` (`noVidro`, em `colosso.js`).
- `vao` é a beira do teto e a do resguardo: o que é pintado por cima da imagem (aves, chuva, linha) só aparece entre as duas. Mudou o teto ou o resguardo na malha? Mude lá.
- Leme só existe em cima: R ou W manda subir ao comando (`BORDO.vai`), e a roda é a do posto.
- A casa fecha o meio do barco. `ate` é o pedaço do convés (z) por onde se anda na briga: com o peixe à frente ou debaixo do casco a pessoa vai para o canto do lado dele, nunca por dentro da casa, e o E leva à proa (`BORDO.troca`). Quem soma passos à pessoa passa por `BORDO.soma`.
- Da proa não se alcança nada da popa (`naProa`, em `tapado`). O peixe grande, e qualquer peixe pego na proa, se guarda na popa: `BORDO.aoPeixe`, chamado em `NAMAO.pega`. Vale para todos os barcos.
- Ação de acontecimento feita a bordo (buzina, rádio, câmera) aparece em `BORDO.ali`, do lado de quem está no posto; nos outros barcos ele é `null` e fica na proa, como sempre. O covo sobe dentro de `BORDO.ate`.

## Peças novas (pesca nova, parte 2)
- Plano: `docs/pesca-parte-2/plano.md`. Prontos: peixe que trava, focinhada, varas e linhas, seis sonares, canoa, corrico, isca viva, jig, a lancha oceânica com as varas laterais e o dinheiro.
- Peça nova nasce com `off:1`: existe, mas está fora da loja. `VENDE(x)` diz se aparece, e `?tudo` no endereço mostra todas, para testar. `so:1` é o que nunca se compra.
- Número de vara, linha e líder só se lê por `TRALHA.jeito()`. O objeto é reaproveitado: guarde os números.
- `S.rod` e `S.line` são a maior peça comprada (a força). O que está na mão é o conjunto (`S.conj`), e só `TRALHA.jeito()` diz os números dele. `TRALHA.cor()` dá a cor da vara e da linha.
- `SONAR.nivel` é o que vale no barco de agora: o que foi comprado (`S.sn`, de 0 a 6), até onde o casco leva (`sonda` na ficha). Save antigo com sonar vale nível 3. Pergunte a ele, nunca a `has('sonar')`. `mordida.js`, `briga.js` e `PESCA.quem` nunca leem o sonar.
- `PESCA.entra({sp,kg,pos})` começa a briga sem isca na água, e recusa com janela aberta, no leme ou na cabine; `TRALHA.suporte()` é a vara do suporte, com a força inteira da pessoa; `PESCA.naAgua()` diz onde a isca está e o que o sonar veria dela; `LEME.larga()` deixa o barco andando sem ninguém no leme, por `LEME.L.auto`, até `LEME.L.deriva` voltar a 0.
- Peixe que trava (`trava` em `JEITO`, `perfis.js`; conta em `Briga.trava`): peso morto e colado, de 700 g para cima, param e pesam sem ritmo; puxar nessa hora abre o furo. Nas oito primeiras vezes (`S.trv`) o furo abre menos, com os mesmos avisos.
- Focinhada (`MORDIDA.FOCINHO`): o peixe que veio cheira a isca antes de decidir. Não é mordida, `G.st` continua `sink`, e puxar nessa hora espanta. `sem` lista as iscas que não se cheira.
- Corrico: reto rende no máximo 70% de quem guia, com onda e tudo, e nenhum lendário vem dali. O botão diz "Recolher linhas" com ou sem peixe. Cena grande, viagem, loja, raso e troca de barco recolhem; a âncora só desce com as linhas dentro. Quanto cada lugar rende está em `ONDE` e o geral em `CORRICO.conta.P0`. Entre os que correm atrás da isca, quem vale muito mais que o peixe médio dali ataca menos (`pouco`).
- Isca viva (`S.viva` no anzol, `S.viv` no viveiro, `S.cos` no nariz ou nas costas; `balde.js` guarda, `MORDIDA.VIVA` tem os números): peixe de até 350 g que a própria pessoa pegou. Não entra em `S.baits`. Caçador a menos de 4 m a deixa nervosa (`r.nervo`), e isso nunca vem sem caçador. Peixe que vale mais de uma vez e meia o médio do lugar continua raro para ela (`caro`, 1,5), senão vira dinheiro fácil.
- Jig (`S.bait=='jig'`, `MORDIDA.JIG` e `JIG` em `pesca.js`): o metal desce em pé, e cada aperto curto é um toque (`PESCA.toca`). Tem conta própria (`menteJ`) e não muda o sorteio das outras iscas. 7 em 10 batidas vêm na queda: a linha para antes da hora e fica bamba. Nos barcos com `beira:1` a pessoa vai à borda (`naBorda`). Isca de metal se pergunta a `MORDIDA.METAL`, nunca por nome.
- Testes: `node testes/corrico.js` (1 minuto e meio, ou `1/3`, `2/3`, `3/3`; `--tabela` em 1 s) e `node testes/loja.js` (15 s: varas, linhas, suportes de cada barco e peixe arisco). Rode o primeiro sempre que mudar `corrico.js` ou `leme.js` e o segundo sempre que mudar `tralha.js`, `PORTA` ou a ficha.

## Mundo e clima
- O barco fica sempre na origem. Andar muda `OFF` (`oceano.js`); o que está no mundo é desenhado menos `OFF`. `oc.agua(x,z)` recebe posição a partir do barco.
- Só barco com `remo:1` na ficha tem remos (hoje, o bote e a canoa). Os outros têm motor em marcha lenta, com os mesmos comandos (`leme.js`).
- `?semente=123` repete a mesma partida. Sem ela, cada save tem a sua, guardada em `S.clima`.
- As fases das ondas não mudam depois do `oc.build()`. Para mudar o mar, use `oc.espectro()` e `oc.longe()`, que não dão salto. Quem chama são `mar` e `ondula` (`primeira.js`).
- Pista e fundo são fáceis de trocar pelo mapa real: `MAR.mapa.pista=(rumo,lugar,ponto)=>metros` e `MAR.mapa.fundo=(x,z)=>metros de água já com a maré`, com `x` e `z` a partir do barco. Sem eles valem a tabela `SETOR` (`mar.js`, ajuste do jogo) e `PESCA.fundo`.
- Raso: a FFT é igual em toda parte; `oc.carta` guarda, em 64 x 64 quadrados de 3 m em volta do barco, quanto a onda sobe, encurta e quebra ali. Ela se refaz a cada 1,5 s; em salto no mapa, `oc.cartaNova`. A regra é `MAR.raso`. Depois de 84 m do barco o fundo não muda a onda.
- A onda sente a corrente do jogo multiplicada por `COR` (`mar.js`), porque a do jogo é fraca para dar para remar.
- Nada de texto avisando clima, ponto de pesca ou peixe: o jogador percebe pela água, pelo céu e pelo som.
- Vento e onda: `WIND.az` e `CLIMA.e.D` dizem de onde vêm.

## Baía de Paranaguá de verdade
- Vale na baía inteira: Antonina, Paranaguá, Laranjeiras, Guaraqueçaba, Ilha do Mel e o mar logo depois da Galheta (`MARGEM.on`). Os quatro pontos da baía saem de `MARGEM.SPOT`, e `MARGEM.AREA` diz até onde se navega. Se os dados não carregarem, tudo cai no cenário antigo.
- `MARGEM.vai(i)` troca de ponto, `MARGEM.comeco(i)` diz onde o barco nasce (barco a motor fica fundeado mais fora) e `MARGEM.carta()` desenha a carta do mapa.
- `BAIA.ESCALA` (1/5) encolhe só a distância. Posição e direção são as reais, com z para o norte e x para o leste. Morro acima de 20 m fica com 60% da altura (`MORRO`), senão vira agulha. Casas, navios e guindastes ficam em tamanho real ou quase.
- Unidades: as funções de `BAIA` recebem metros do jogo. `serra`, `PARTIDA` e `REG` usam metros reais a partir do Rocio.
- `MARGEM.fundo(x,z)` é a profundidade a partir do barco, já com a maré. O fundo é estimado pelas médias de cada setor. Não apresente como dado real.
- Os pedaços de `baia/` e da malha carregam aos poucos (`TERRA.desenha` recebe os ms por quadro). Nada pode travar nem ter tela de carregamento.
- O mapa só passa a valer em `TERRA.liga()`, chamada junto com o barco indo para o lugar certo (fim de `jogo.js`). Antes disso `TERRA.on` é falso e nada pode ler nem gravar a posição.
- Obra nova em `obras()` (`terra.js`): ponha o retângulo dela em `limpo`, senão nasce mata em cima, e use `beira()` para achar a margem.
- Para mudar o barco de lugar por fora do remo, `NAV.poe`. Trocou o save inteiro? `NAV.esquece()` antes do `reset()`.
- `?lugar=cobras` (ou qualquer chave de `BAIA.PARTIDA`: `rocio`, `porto`, `centro`, `valadares`, `cotinga`, `rasa`, `antonina`, `felix`, `laranjeiras`, `guaraquecaba`, `pecas`, `superagui`, `mel`, `fortaleza`, `farol`, `encantadas`, `pontal`, `galheta`) começa ali, com o bote. O save guarda o lugar em `S.pos`.
- Créditos obrigatórios: `docs/creditos.md` e o rodapé do mapa. Não use carta náutica da Marinha nem Google Maps. Navios e terminais sem marca nem nome de empresa.

## Paisagem fora da baía
- Cada lugar é uma função em `FAZ` (`cenarios.js`). A ilha é uma `peca` com uma conta de altura só: dela saem a malha, `CENARIO.fundo`, `terra` e `batidas`. Mudou o relevo, os quatro mudam juntos; nunca acerte um à mão.
- `CENARIO.beiras(X,Z,R)` devolve pedras fixas na margem, para catar e encostar (`coleta.js`).
- `CENARIO.fundo(X,Z)` é a profundidade em metros no mundo (negativa em terra, `null` em lugar que não é dele), `terra(X,Z)` diz se é seco ou gelo e `batidas` lista `{x,z,r}`. Todas recebem posição no mundo (barco mais `OFF`). Números estimados, ajuste do jogo.
- Acontecimento que precisa de espaço pergunta a `MARGEM.livre(x,z,m)`, que fora da baía consulta o cenário. A onda só sente o fundo daqui abaixo de 90 m (`CENARIO.onda`).
- Gigante, golfinho e tartaruga desviam sozinhos de ilha e gelo (`contorna`, `bichos.js`): olham à frente, viram para o lado com mais água e, sem tempo, passam por baixo. Navio e barco de cena conferem o caminho inteiro antes de nascer.
- A malha entra na profundidade um pouco mais perto do que está (`k` em `VS`), por causa da TV. O quanto sai de `CENARIO.puxa(gl)`, menor quando a profundidade tem 24 bits, e vale também para `terra.js`. Não aumente: com 40% a ilha de trás tapava o navio da frente. Fumaça e neblina coladas na pedra usam o mesmo desconto (`CENARIO.puxado`).
- O bote para nos mesmos círculos do barco a motor (`CENARIO.batidas`, em `pontos.js`).
- Espuma no pé da pedra é a `renda`: o vermelho do vértice diz quanto ele sobe ou desce com o mar (`v_mar`), para a fita sempre cruzar a água.
- A malha nasce em fatias ao chegar e é jogada fora ao sair. Movimento em `moveis` usa períodos de 10, 20 ou 40 s, porque o relógio da imagem leve volta a zero a cada 80 s.

## Sonar, naufrágios e mistério
- Sonar mede para baixo em metros de verdade (`RELEVO.real`) e para os lados em metros do jogo. Só mostra o que existe na água: `PESCA.vizinhos`, `RELEVO.cardumes`, `BICHOS.lista` e `o.cardume` de uma cena. Nunca nome nem tamanho em número.
- O arco do peixe é a conta de verdade com a curva aumentada (`ARCO` em `sonar.js`, ajuste do jogo): na escala real ele teria menos de uma linha na tela. `volta(p,l,arco)` diz em que profundidade cada eco aparece; o quinto campo do alvo liga o aumento, só para peixe. O fundo e as estruturas ficam na distância certa.
- Pista sem sonar: gaivotas e peixe miúdo na superfície em cima de uma estrutura (`RELEVO.tona`, desenhadas por `ACHADO.aves`), por dias do jogo inteiros, para dar tempo de chegar lá. Nem toda estrutura tem, e nunca há texto.
- `SONAR.exemplos()` faz, com a mesma conta, as quatro figuras de "Como ler o sonar" na aba Achados. Mudou o desenho do eco, elas mudam junto.
- Naufrágios e posições são inventados. O jogo nunca diz isso como fato real, e a aba Achados avisa. Sítio com `pro:1` só se olha: `PESCA.quem` devolve vazio ali.
- Fora da baía `RELEVO.fundo` é a fundura do jogo. Havendo `CENARIO.fundo(X,Z)`, vale a dele. Estrutura nova: uma linha em `T` (`relevo.js`), a 100 m ou mais da chegada, e `node testes/sonar.js`.
- Enroscar é chance por segundo: `RELEVO.isca` devolve `galho` e `mordida.js` o recebe como `enrosca`. Parada no casco prende a cada 40 s, arrastada a cada 20 s.
- Painel no celular: em pé fica embaixo à esquerda, deitado à direita abaixo do nível, para a vara e os botões ficarem livres.
- `S.ach` guarda o que a pessoa marcou (até 16). O mapa e o rastro do sonar só mostram isso. A foto não é imagem: são os números da câmera, e `ACHADO.foto` desenha de novo.
- As cenas de `misterio.js` não contam nos 48, têm agenda própria (`S.mist`) e nunca começam com mordida, briga, visita, encontro ou outro acontecimento. Se um peixe entra na linha antes de a cena se explicar, ela vai embora calada e fica para outra hora. Ver uma: `?misterio=luz-entre-ondas` (as cinco no arquivo) e `?cena=eco`.
- Na neblina some primeiro a costa e o casco, por último a luz: `COISAS.brilha` desenha o clarão das lâmpadas com um terço da perda. `l.k` (0 a 1) tapa uma lâmpada.
- `S.bl` (Ajustes, Bichos grandes) afasta baleia e tubarão: quem faz cena com bicho grande usa `frente` ou confere `S.bl`.

## Fossa das Marianas
- Plano, tempos e fontes: `docs/fossa-das-marianas.md`.
- Lá embaixo (`FOSSA.on`) `update` e `passo` do jogo não rodam: `frame` chama `FOSSA.quadro`. Só `FOSSA.passo(d,dt,mando)` muda `d`, e a mesma semente com os mesmos comandos dá a mesma descida.
- `G.modal` é `mergulho` na tela de entrada, `fundo` no álbum e `fossa` no mergulho. No último Esc e P são a pausa (`FOSSA.pausa`).
- A volta deixa o jogo como estava, sem `reset()`, `buildEnv()` nem mar novo. Pegou alguma coisa emprestada do jogo? Guarde em `gu` e devolva em `sobe`.
- O medo é do mar fundo: nada de monstro, sangue, grito, morte nem acidente com vítima. Dá para subir a qualquer hora e recebe-se pelo que desceu.
- O cabo e a parede passam na velocidade de verdade (`d.z`). A neve também, menos quando o ponteiro do relógio corre: aí ela vira risco e sobe até 10 vezes mais depressa (`d.vv`). É ela que faz cair. Na parede a água corre por `d.vf`, e não pelo relógio.
- **Poucas quedas, e compridas.** Corrida de 7 s ou mais (`LONGA`) é com o farol aceso, para se ver a água passar, e só a freada é no escuro; nas curtas ele cai logo (`d.rele`, `d.lus`, evento `rele`). A cabine treme e o som sobe com `d.vv`; quando ele freia, tudo cai de uma vez e a luz volta com alguma coisa ali. Quem aperta Farol nessa hora os segura acesos (`d.teima`). Farol que a pessoa apagou volta sozinho depois de cada queda, na parede, perto do chão e no Grilo (`acende`); enquanto isso a lâmpada LUZ do painel pisca vermelha. O tremor anda de ponto inteiro em ponto inteiro, senão as letras do painel se partem. Coisa nova que dependa de luz lê `d.farol*d.lus`.
- Duração de quem não espera: cerca de 13:05 a inteira e 11:20 a curta. `FASES` guarda os tempos medidos: mudou uma cena, meça de novo (`node testes/fossa.js --linha inteiro medio 5`).
- A vista vai para os pés sozinha em cinco momentos (`d.mira`, `olhaPes` em `fossa.js`). Mexeu mais de 7 graus, a pessoa manda. Não ponha um sexto. Na segunda queda é dos 181 aos 197 m, quando a ponta do cabo vem de baixo; depois ela passa e a vista sobe atrás dela.
- A água que o farol acende é o programa `bruma` (`fossa3d.js`): dois cones que nascem nos cantos de cima e morrem no preto em poucos metros. Entre eles o preto é liso: nada de mancha no meio do vidro. Quanto em cada fundura é `turva`; as faixas leitosas são `CAM_`, e a dos 10.898,6 m é o chão que não é chão. Dos 8.176 aos 8.240 m, abaixo do último peixe, a água fica limpa e preta de propósito.
- A cabine é malha e gira com a cabeça (`HC`; o barco é `N`, a câmera é `C`). A vigia dos pés é outra janela, entre os joelhos, e a cabeça desce até ela. O copinho vai numa gaiolinha que não encolhe. Embaixo do CHÃO está o número da Nair, a lápis: nenhuma fala toca nele.
- A borda dos 10.608 m é um corte só, e se vê pelos pés: o barco se vira ali, um torrão cai até sumir (`d.tor`), e só então vem `Descer`. Não ponha fala nem som nisso.
- Sala clara: `S.fossa.l` (0, 1 ou 2), que vira `V.lz`; a conta é `sai`, igual em todo programa, e deixa o preto no preto. Programa novo usa `sai` e recebe `lz`. Não clareie a missão para todos: clareie o que está atrás e em volta (`az`, `pai`, `turva`). O azul do alto só pode cair de 20 a 800 m.
- Pancada é `tranco(d,força,subida,corpo)`: `d.so` é o corpo de quem está dentro, e a cabine anda na frente dos olhos por ele. Respeita `S.trem`, `S.sway` e `S.susto`. O evento `quase`, metro e meio antes do chão, cala os motores.
- O painel tem uma medida só: a do nível 0 na imagem completa e a do nível 1 na leve. Nos outros níveis quem o põe na tela é `fossa-tela.js` (`folha`, `porCima`). Mudou onde ele fica? É `V.lugar`, que serve aos dois.
- Subir cedo não gasta nada: segunda descida é a de quem já passou dos 9.399 m, e a curva do prêmio só conta o que foi pago (`usa`).
- Entra-se das 7 h às 12 h. As horas que faltam passar ficam em `S.fossa.h`, para quem fecha o jogo no convés.
- Um texto só de shader serve às duas imagens (`fossa3d.js`, GLSL do WebGL 1). Tetos da TV: 7.500 triângulos e 1,2 MB, que é `V.bytes()` mais `B.bytes()`: bicho de uma cena só entra em `PECAS`, e o que é do fundo entra em `DOMAR`, para sair no convés. Não passe de 18 chamadas na leve: em `navio`, `gancho` e `fica` não sobra nenhuma. O volume de cada som é medido em ventiladores (`VOL`, `fossa-som.js`), e nada passa do estalo. O que dura passa pelo filtro `cam`, que fecha com a fundura.
- Número com fonte tem a fonte no plano; o resto é "ajuste do jogo" ou "estimado". Nada de nome de empresa, de pessoa ou de submersível de verdade na tela.
- O pagamento é um só, no convés, por `ECON.recebe(...,'x')`, e cai com a repetição. Na sessão à parte (`d.prova`) nada é gravado.
- Celular: a TV manda `FOSSA.diz()` e recebe em `FOSSA.cel(m)`. Botão que já estava apertado ao chegar, ao armar a alavanca ou ao voltar o sinal não conta até soltar.
- Bichos do escuro: cada vaga de `VAGA` (`fossa.js`) é um trecho, e a semente diz quem está nela; da segunda descida em diante entra primeiro quem falta no álbum. Bicho novo: ficha em `BICHOS`, lugar em `VAGA`, cena com `passante` (pequeno) ou `ronda` (grande: os motores seguram o barco, ele mostra um pedaço, some, volta e encosta), malha em `PECAS` (`fossa-bichos.js`: monta quando chega a vez e sai depois), retrato em `RET` e fonte no plano (3.3 e 13). Abaixo do peixe-caracol não há peixe, e no silêncio depois do estalo não há nada vivo: o teste confere, junto com o teto de 14:20 e 11:30.
- Cena de bicho (`PARA`) só começa a contar quando o ponteiro freou (`trechos`, `fossa.js`): senão ele entra com a água ainda correndo. Ela come fundura até frear, então o último peixe começa aos 8.165 m para sair antes dos 8.178. Na primeira descida são poucos bichos com bastante tempo cada; o que só entra da segunda em diante está em `MAIS`.
- Na tela, com tudo apagado os botões somem (classe `negro`) e só toque ou tecla os traz por 3 s. No convés a mesa anda sozinha, e a tripulação (`tripula`) para e escuta a fita.
- Foto tirada com `FOSSA.Q.anda` e `FOSSA.Q.ve` não roda o laço da tela: nela os botões não somem, e o que começa na hora do desenho (o peso, o torrão) sai atrasado.
- Com linha na água (`G.st` fora de `idle`) não se entra: o gancho não acende e `FOSSA.painel` não abre.
- Ver uma: `?fossa=cade` (qualquer fase, ou o bicho de uma vaga: `tubarao`, `fantasma`, `magna`, `dumbo`, `peixe`...), com `&z= &modo=curto &semente=5 &farol=0 &parado &limpo`. Sessão à parte: `?saida=fossa`.

## Cuidados
- Não quebrar saves: a chave é `mare-funda-2`; novos campos entram em `NEW()`.
- Voltar à primeira versão publicada também não pode quebrar: barco que ela não conhece tem `antes` na ficha (o parecido), e é esse que vai para o disco (`disco` em `jogo.js`), com o verdadeiro em `bn`. `fix()` devolve. Barco novo: preencha `antes`.
- Duas abas: a última a gravar vale e a outra para, com "Continuar aqui" (`G.outra`). Navegador que não grava: `G.semSave`, e os textos de Ajustes e do fim contam.
- O que se muda em Ajustes numa sessão à parte fica: a lista é `AJUSTES` (`boletim.js`). Ajuste novo entra nela.
- Falha de imagem nunca para o jogo: `frame` pede o próximo quadro antes de tudo, e placa que cai ou 40 quadros seguidos com erro levam à vista de lado (`FP.lost`, `G.semPlaca`) sem mudar a escolha guardada. Sem imagem `FP.passo` não roda mais: o que só ele solta (leme, corrico, cabine) `FP.lost` larga antes, senão a linha não sai na vista de lado.
- Nome de lugar no meio de frase passa por `noLugar(nome)` ("no Recife", "na Baía"), e força mostrada à pessoa por `puxaT(newtons)`, em quilos.
- Arte e nomes são originais. Não copiar material de outros jogos.
