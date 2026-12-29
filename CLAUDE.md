# Maré Funda

Jogo de pesca em primeira pessoa, pixel art, português. Começa na Baía de Paranaguá. HTML, CSS e JavaScript puros, sem build.

## Rodar
`npx serve .` (ou `python3 -m http.server`) e abrir no navegador. Precisa de WebGL2 para a primeira pessoa; sem ele, cai na vista lateral.

## Arquivos (scripts comuns, nesta ordem, escopo global compartilhado)
- `dados.js`: ambientes, pontos da baía, 62 espécies, varas, linhas, iscas, barcos, itens. Balanceamento fica aqui.
- `arte.js`: sprites dos peixes, ícones, panoramas e mapa, tudo desenhado por código.
- `barcos.js`: barcos da vista lateral.
- `agua.js`: shader da vista lateral e da câmera submarina.
- `oceano.js`: oceano FFT na CPU (classe `Ocean`), malhas 3D dos barcos e dos itens.
- `fisica.js`: vento (`WIND`), linha Verlet (`Rope`), vara como viga elástica (`ROD`, ajustes em `ROD_FIS`), objetos do convés (`LOOSE`), itens boiando (`FLOATS`).
- `primeira.js`: render em primeira pessoa (`FP`), movimento do casco, câmera e foco do E.
- `jogo.js`: estado (`S` salvo em localStorage, `G` da sessão), regras, briga (`fightStep`), interface e entrada.
- `remoto.js`: conexão entre TV e celular (`Remoto`). Único arquivo que conhece o PeerJS; usado pelo jogo e pelo controle.
- `tv.js`: celular no lado do jogo (`CEL`): painel em Ajustes, aviso na tela, inclinação aplicada na vara e botões.
- `compat.js`: aviso na tela inicial sem WebGL2 ou WebRTC. JavaScript antigo de propósito, para rodar em TV velha.
- `controle.html` e `controle.js`: página do celular, aberta em `/controle`.
- `lib/`: PeerJS e gerador de QR, copiados sem mudança. Só carregam ao conectar um celular.

## Pontos de entrada para um controle externo
Toda a ação passa por poucas funções e variáveis. O controle do celular deve chamar só isto:
- `down()` e `up()`: apertar e soltar (carregar arremesso, fisgar, recolher).
- `act()`: tecla E.
- `G.lean` de -1 a 1: inclinação lateral da vara na briga.
- `G.vx` (-1 a 1) e `G.vy` (radianos): giro da vara na tela fora da briga. Só visual, ficam em 0 na briga.
- `FP.look.base`, `FP.look.ty`, `FP.look.tp`: direção do olhar.
- `G.st`: estado atual (`idle`, `charge`, `fly`, `sink`, `nibble`, `bite`, `fight`, `haul`), útil para vibrar o celular.

## Celular como vara
Objetivo: jogar na TV, do sofá, com o celular como controle por movimento.

### Etapa 1, feita
- PeerJS (WebRTC) com o servidor público gratuito, sem conta nem chave. O ID da TV é `mare-funda-tv-` mais o código de 4 caracteres.
- O servidor só apresenta os aparelhos. Depois os dados vão direto de um para o outro.
- A inclinação vem da gravidade (`deviceorientation`, beta e gama), que não deriva. Sai no máximo 30 vezes por segundo; os botões saem na hora.
- Mouse, teclado e toque têm prioridade por 1,5 s depois de usados.
- Exige HTTPS. No iPhone, a permissão do sensor precisa ser pedida dentro de um toque.

### Ideias para depois, só quando pedirem
- Arremessar com movimento brusco para a frente, com a força vinda do pico de aceleração (`devicemotion`). Fisgar com puxão para cima. Recolher com giro.
- Vibrar na mordida com `navigator.vibrate` (Android; o Safari do iPhone não oferece).
- Testar o desempenho no navegador da TV. Alternativa segura: notebook no HDMI.

## Cuidados
- Não quebrar saves: a chave é `mare-funda-2`; novos campos entram em `NEW()`.
- Arte e nomes são originais. Não copiar material de outros jogos.
