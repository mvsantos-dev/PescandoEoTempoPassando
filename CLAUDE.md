# Maré Funda

Jogo de pesca em primeira pessoa, pixel art, português. Começa na Baía de Paranaguá. HTML, CSS e JavaScript puros, sem build.

## Rodar
`npx serve .` (ou `python3 -m http.server`) e abrir no navegador. A primeira pessoa tem duas imagens: completa (WebGL 2) e leve (WebGL 1, para TV simples). Sem nenhuma das duas, cai na vista lateral.

## Arquivos (scripts comuns, nesta ordem, escopo global compartilhado)
- `dados.js`: ambientes, pontos da baía, 62 espécies, varas, linhas, iscas, barcos, itens. Balanceamento fica aqui.
- `arte.js`: sprites dos peixes, ícones, panoramas e mapa, tudo desenhado por código.
- `barcos.js`: barcos da vista lateral.
- `agua.js`: shader da vista lateral e da câmera submarina.
- `clima.js`: clima contínuo (`CLIMA`): pressão, umidade, instabilidade, nuvem, vento, chuva e neblina por ruído com semente, mais eventos raros. Não usa tela; roda no node.
- `mar.js`: estado do mar (`MAR`): altura, período e direção da onda do vento e da ondulação de longe. Não usa tela.
- `oceano.js`: oceano FFT na CPU (classe `Ocean`), malhas 3D dos barcos e dos itens.
- `fisica.js`: vento (`WIND`), linha Verlet (`Rope`), vara como viga elástica (`ROD`, ajustes em `ROD_FIS`), objetos do convés (`LOOSE`), itens boiando (`FLOATS`).
- `sinais.js`: marcas na água (`SIN`): anel, sombra, bolha, espuma, salto.
- `leve.js`: imagem leve (`LEVE`): shaders, malha do mar e ruído para WebGL 1 com pouca precisão. Só entra se a completa não abrir ou se for escolhida em Ajustes. Mudou algo visual em `primeira.js`? Mude aqui também.
- `primeira.js`: render em primeira pessoa (`FP`), movimento do casco, câmera e foco do E.
- `remo.js`: barco a remo (`NAV`): remos, física do casco, deriva, âncora, água no barco e a troca entre remar e pescar.
- `pontos.js`: pontos de pesca invisíveis e cenário de perto (`LUGAR`): qualidade por maré e hora, esfriamento, abrigo do vento, colisão.
- `jogo.js`: estado (`S` salvo em localStorage, `G` da sessão), regras, briga (`fightStep`), interface e entrada.
- `remoto.js`: conexão entre TV e celular (`Remoto`). Único arquivo que conhece o PeerJS; usado pelo jogo e pelo controle.
- `tv.js`: celular no lado do jogo (`CEL`): painel em Ajustes, aviso na tela, inclinação aplicada na vara e botões.
- `compat.js`: aviso na tela inicial quando a primeira pessoa ou o WebRTC não abrem. JavaScript antigo de propósito, para rodar em TV velha.
- `controle.html` e `controle.js`: página do celular, aberta em `/controle`.
- `gesto.js`: o movimento do celular (`MAO`): centro, filtro, mira, arremesso e fisgada. Não usa tela nem rede; roda no node.
- `tato.js`: o que a mão sente no celular (`TATO`): vibração e som. Só na página do celular.
- `painel.js`: painel de teste do clima, só com `?painel` ou Ctrl+Alt+C.
- `api/turn.js`: função da Vercel que entrega o passe do servidor intermediário (TURN).
- `testes/`: `node testes/clima.js 5 20 baia` simula 100 dias; `node testes/sementes.js 300` procura valor quebrado no mar; `node testes/gesto.js 300` simula gente arremessando, fisgando e só mexendo no celular (rode sempre que mudar `gesto.js`).
- `lib/`: PeerJS e gerador de QR, copiados sem mudança. Só carregam ao conectar um celular.

## Pontos de entrada para um controle externo
Toda a ação passa por poucas funções e variáveis. O controle do celular deve chamar só isto:
- `down()` e `up()`: apertar e soltar (carregar arremesso, fisgar, recolher).
- `act()`: tecla E. `act({k:'balde'})` usa um item sem precisar olhar para ele.
- `G.lean` de -1 a 1: inclinação lateral da vara na briga.
- `G.vx` (-1 a 1) e `G.vy` (radianos): giro da vara na tela fora da briga. Só visual, ficam em 0 na briga.
- `FP.look.base`, `FP.look.ty`, `FP.look.tp`: direção do olhar.
- `G.giro` de -1 a 1 e `G.freia`: virar e frear enquanto rema. `NAV.troca()` alterna remar e pescar.
- `G.cel` (celular no comando, muda os textos) e `G.folga` (atraso da rede em segundos, descontado na fisgada e na linha).
- `G.st`: estado atual (`idle`, `charge`, `fly`, `sink`, `nibble`, `bite`, `fight`, `haul`), útil para vibrar o celular.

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
- Tato: a TV manda uma letra por acontecimento (`sente` em `tv.js`) e o celular vibra e toca um som curto (`tato.js`). No iPhone o Safari não tem `navigator.vibrate`, e o truque do interruptor escondido parou no iOS 26.5: lá, quem faz o papel é o som grave do alto-falante.
- A altura de costume (`base` em `gesto.js`) acompanha a mão, menos quando ela aponta para baixo: olhar o barco não é nova posição. Depois de 7 s parada embaixo, passa a ser. Quem levanta do colo direto para trás joga a partir dali.
- Fisgada: girar para cima, puxar para o lado ou puxar o braço sem girar (acelerômetro). A TV recebe contas (`a`, `h`), que aguentam envio perdido.
- A TV manda ao celular o estado, a ordem da briga, a tensão e o fôlego (`conta` em `tv.js`).

### Ideias para depois, só quando pedirem
- Recolher com giro.
- Testar o desempenho no navegador da TV. Alternativa segura: notebook no HDMI.

## Mundo e clima
- O barco fica sempre na origem. Andar muda `OFF` (`oceano.js`); o que está no mundo é desenhado menos `OFF`. `oc.at(x,z)` recebe posição a partir do barco.
- Só o barco inicial (`S.boat==0`) tem remos. Nos outros, nada disso muda o jogo.
- `?semente=123` repete a mesma partida. Sem ela, cada save tem a sua, guardada em `S.clima`.
- As fases das ondas não mudam depois do `oc.build()`. Para mudar o mar, use `oc.espectro()` e `oc.longe()`, que não dão salto.
- Nada de texto avisando clima, ponto de pesca ou peixe: o jogador percebe pela água, pelo céu e pelo som.
- Vento e onda: `WIND.az` e `CLIMA.e.D` dizem de onde vêm.

## Cuidados
- Não quebrar saves: a chave é `mare-funda-2`; novos campos entram em `NEW()`.
- Arte e nomes são originais. Não copiar material de outros jogos.
