# Quatro experimentos, com gente

São quatro pescarias curtas, cada uma em duas versões. Entre uma versão e outra muda uma coisa só. Peixe, mar, barco, equipamento e pagamento são iguais. A ideia veio de `docs/estudo-de-14-jogos.md`.

O computador só confere que cada uma abre, termina e anota o que aconteceu (`node testes/provas.js`). Se foi boa, clara ou cansativa, só gente jogando diz. Os minutos são ajuste do jogo.

O endereço de cada uma vai no fim do endereço do jogo. Também dá para começar pelo Boletim, em "Cenas e tempestade livre", na lista "Quatro experimentos". Nada do que acontece ali mexe na partida.

| | Experimento | Duração | Versão 1 | Versão 2 |
|---|---|---|---|---|
| A | Pesca na baía | 12 min | `?saida=boia&versao=1`: um aviso escrito diz a hora de puxar | `?saida=boia&versao=2`: só a boia, o som e a linha |
| B | O robalo da passagem | 25 min | `?saida=passagem&versao=1`: uma marca mostra onde ele está | `?saida=passagem&versao=2`: um relato (botão "O que contam") e os sinais na água |
| C | Porto distante | 35 min | `?saida=distante&versao=1`: uma rota só | `?saida=distante&versao=2`: por fora ou por dentro, e dá para mudar ou voltar |
| D | A volta | 10 min | `?saida=volta&versao=1`: vende e pronto | `?saida=volta&versao=2`: cada peixe pode ter outro destino, pelo mesmo valor |

Comece pelo A. Se o gesto de fisgar não for bom ali, os outros três não resolvem isso.

## Como fazer

1. Uma pessoa por vez, no aparelho em que ela vai jogar: TV com celular ou computador.
2. Troque a ordem: a primeira pessoa joga a versão 1 e depois a 2, a segunda joga ao contrário, e assim por diante.
3. Não explique o que muda. Diga só: "Jogue até acabar, ou pare quando quiser."
4. Anote antes se a pessoa pesca de verdade, se já pescou alguma vez ou nunca. Olhe esses grupos em separado.
5. As ajudas continuam valendo nas duas versões: fisgar segurando o botão, anzol circular, legendas, menos balanço. Quem precisa delas usa.
6. No B, a segunda vez no mesmo aparelho leva o robalo para outro canto, com remada de distância parecida. Assim a pessoa não repete o que já sabe. Sai de outro ponto também.
7. No C, o botão "Piloto" segura o rumo para quem não quiser guiar. Isso também fica anotado.

## O que perguntar

Depois de cada versão, na hora, com as palavras da pessoa:

| Pergunta | Versão 1 | Versão 2 |
|---|---|---|
| Entendeu o que fazer? (sim, mais ou menos, não) | | |
| Faria de novo agora? (sim, talvez, não) | | |
| Conseguiu parar quando quis? | | |
| Cansaço, de 1 a 7 | | |

E uma pergunta de cada experimento:

- **A:** como você soube a hora de puxar?
- **B:** o que você aprendeu sobre esse peixe? Onde o procuraria amanhã?
- **C:** por que foi por esse caminho? O que viu nele?
- **D:** o que fez com os peixes, e por quê?

No dia seguinte, uma só: do que você lembra?

## O que o jogo anota

Fica só naquele aparelho. No Boletim, em "Registro", o botão Copiar põe tudo na área de transferência. Não vai nome nem lugar de verdade. O campo `v` é a versão, `t` os segundos jogados e `x` o resultado:

| | O que está em `x` |
|---|---|
| A | `vieram` peixes que chegaram, `fisgou`, `passou` (foram embora), `cedo` (puxou antes ou depois da hora), `seco` (puxou sem ninguém) e `reac` (segundos entre a isca ser levada e o puxão) |
| B | `la` segundos até o canto dele, `viu`, `fugiu` e `peg` |
| C | `r` rota no fim, `trocas`, `onda` a maior altura em metros e `piloto` |
| D | `la` segundos até o trapiche, `tela` segundos escolhendo e `d` quantos foram para cada destino |

## Como ler

Com pouca gente, escreva a contagem crua: "4 de 6 souberam a hora sem aviso". Não vire porcentagem nem regra geral.

| | Fique com a versão 2 se | Senão |
|---|---|---|
| A | quem jogou conta o que viu ou ouviu na hora de puxar | reforce o sinal que ninguém percebeu; o aviso escrito fica como ajuda em Ajustes |
| B | a pessoa consegue dizer o que aprendeu sobre o robalo | dê uma pista a mais antes de pôr marca |
| C | pessoas diferentes contam viagens diferentes | uma rota boa vale mais que duas iguais |
| D | alguém escolhe outro destino de novo, já sem novidade | deixe só a venda |
