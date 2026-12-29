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

## Pontos de entrada para um controle externo
Toda a ação passa por poucas funções e variáveis. O controle do celular deve chamar só isto:
- `down()` e `up()`: apertar e soltar (carregar arremesso, fisgar, recolher).
- `act()`: tecla E.
- `G.lean` de -1 a 1: inclinação lateral da vara na briga.
- `FP.look.base`, `FP.look.ty`, `FP.look.tp`: direção do olhar.
- `G.st`: estado atual (`idle`, `charge`, `fly`, `sink`, `nibble`, `bite`, `fight`, `haul`), útil para vibrar o celular.

## Próxima etapa: celular como vara
Objetivo: jogar na TV, do sofá, com o celular como controle por movimento.
1. A tela do jogo mostra um código curto e um QR. O celular abre `/controle` e entra com o código.
2. Tempo real com Supabase Realtime (canal broadcast com o código). WebRTC DataChannel depois, se a latência incomodar.
3. `/controle` lê `deviceorientation` e `devicemotion`. Exige HTTPS. No iOS, chamar `DeviceMotionEvent.requestPermission()` dentro de um toque.
4. Mapear: inclinação lateral para `G.lean`; botão segurado e movimento brusco para a frente para arremessar, com a força vinda do pico de aceleração; puxão para cima para fisgar; botão ou giro para recolher; botão Pegar para `act()`.
5. Botão de recentralizar, porque o giroscópio deriva.
6. Mandar no máximo umas 30 mensagens por segundo e interpolar no jogo. Conferir o limite do plano do Supabase.
7. Vibrar na mordida com `navigator.vibrate` (Android; o Safari do iPhone não oferece).
8. Testar o desempenho no navegador da TV. Alternativa segura: notebook no HDMI.

## Cuidados
- Não quebrar saves: a chave é `mare-funda-2`; novos campos entram em `NEW()`.
- Arte e nomes são originais. Não copiar material de outros jogos.
