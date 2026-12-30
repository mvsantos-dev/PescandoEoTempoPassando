# Teste do ritmo, com gente

O computador já conferiu o que dá para contar (`node testes/ritmo.js`). Aqui fica o que só gente jogando responde: se foi calmo, tenso, divertido ou cansativo. Os minutos são ajuste do jogo.

Cada endereço abaixo vai no fim do endereço do jogo. Nada do que acontece ali mexe na sua partida. Também dá para começar pelo Boletim, em "Cenas e tempestade livre", na lista "Saídas prontas".

| Saída | Duração | Endereço |
|---|---|---|
| Café no mangue | 12 min | `?saida=cafe` |
| O peixe perto das pedras | 30 min | `?saida=pedras` |
| A última janela antes da frente | 60 min | `?saida=frente` |

Não há relógio nem missão. Quando o tempo passa, o botão Encerrar avisa. Pode parar antes, e parar antes também é resultado.

## 1. Uma saída de cada vez

Jogue sem ler nada durante a pesca. Só depois de encerrar, responda de 1 (nada) a 7 (muito), sem pensar demais.

| Saída | Calma | Tensão | Diversão | Confusão | Cansaço |
|---|---|---|---|---|---|
| Café no mangue | | | | | |
| O peixe perto das pedras | | | | | |
| A última janela | | | | | |

E em uma frase cada:

1. Que cena você contaria a alguém?
2. Teve algum momento em que você não sabia o que olhar ou mudar? Quantos segundos, mais ou menos?
3. Teve alguma escolha em que você pensou em fazer outra coisa? Qual?
4. Faria outra saída agora? Por vontade, por curiosidade ou por obrigação?

Perguntas de cada saída:

- **Café no mangue:** você percebeu diferença entre um arremesso e outro, ou só esperou o jogo dar um peixe?
- **O peixe perto das pedras:** achou o canto dele? O que mudou entre a primeira tentativa e a última?
- **A última janela:** quando você viu a frente chegando? Voltou cedo ou insistiu? O final pareceu justo?

## 2. Duas versões da mesma saída

Na lista das saídas prontas, o botão "Para comparar" troca entre a versão 1 e a versão 2. Mar, peixes e pagamento são iguais. Muda só a hora em que o mar oferece coisas.

1. Jogue O peixe perto das pedras numa versão e depois na outra (`&versao=1` no endereço escolhe a primeira). Troque a ordem com cada pessoa.
2. Depois das duas, sem saber qual era qual: em qual você se sentiu mais dono do tempo? Em qual aconteceu coisa na hora errada?

## 3. O registro

O jogo anota, só naquele aparelho, quando houve arremesso, contato, peixe, perda e convite. Em "Registro", o botão Copiar põe tudo na área de transferência, para mandar a quem está comparando. Não vai nome, nem lugar de verdade, nem nada fora da pescaria.

O que o registro não diz é se foi bom. Movimento de mouse ou de celular não mede emoção.

## Quando o ritmo está bom

- Quem quis descansar termina satisfeito, mesmo com pouco peixe.
- Quem foi atrás de um peixe explica o que aprendeu.
- Quem quis aventura lembra de uma decisão difícil.

Se faltar um dos três, mexa nos números de `RESP`, `PARADO` e `INT` em `ritmo.js` antes de criar mais acontecimentos.
