# Plano geral e fila

Tudo o que foi pedido e ainda não está pronto, na ordem de execução. Trabalho na branch `vida-marinha`; a principal só muda com autorização.
Contagem de peixes, gigantes e eventos: `docs/progresso.md`. Escolhas feitas no caminho: `docs/decisoes.md`.

| Ordem | Etapa | Documento | Situação |
|---|---|---|---|
| 1 | Encontros do mar, três modos, contratos, boletim e cenas prontas | `docs/oceano-mundial.md` | em andamento |
| 2 | 42 gigantes em 3D | `docs/PROMPT-vida-marinha.txt` | em andamento |
| 3 | 13 estilos de briga e a mordida de cada espécie | `docs/PROMPT-vida-marinha.txt` | em revisão |
| 4 | Peixe na mão, inspeção em 3D, balde, cooler e geladeira | pedido direto | em andamento |
| 5 | Imersão: som com direção, motor, corpo e conforto | `docs/imersao-sensorial.md` | em andamento |
| 6 | Reflexos da água | `docs/oceano-mundial.md` (etapa D) e `docs/reflexos-agua.md` | na fila |
| 7 | Progressão e economia | `docs/progressao-economia.md` e o resumo abaixo | na fila |
| 8 | Restos da parte 1: covo, coleta, visor, cenário próprio dos 11 lugares e créditos na tela | `docs/PROMPT-vida-marinha.txt` | na fila |
| 9 | Bateria completa de testes, contagem 300, 42 e 48 e folha dos peixes | todos | no fim |

## Etapa 7: progressão e economia

O que o jogo já tem e fica: moedas, nível, fama, cinco barcos, loja, venda do balde, contratos do boletim e o prêmio por registro mesmo pela metade.

O que entra, sem quebrar o save e sem tirar nada de quem já comprou:

1. **Um motivo antes da loja.** A primeira melhoria nasce de algo que a pessoa viveu: um ponto bom que ela quer achar de novo, um peixe que escapou, um cardume longe. A loja mostra o que muda na próxima saída, em uma linha.
2. **Meus pontos.** Marcar um lugar no mapa, com o peixe, a maré e a hora. É pessoal e a pessoa decide marcar. O jogo continua sem apontar peixe.
3. **Custo da viagem.** Combustível só nos barcos com motor, proporcional à rota real, com três ritmos. O mais lento não é sempre o mais barato, como nos ensaios citados. Cobra uma vez só: ou pela rota, ou pelo tempo.
4. **Mercado.** Ofertas aparecem antes de sair e valem até o prazo mostrado. A procura de cada peixe cai quando se vende muito e volta com os dias. Lote de contrato não é vendido de novo. O contrato avisa antes se o barco não comporta.
5. **Quatro caminhos que rendem parecido:** pesca esportiva, venda, observação e pesquisa, exploração e apoio. Observar paga por distância e calma, nunca por perseguir.
6. **O barco antigo continua útil:** o bote entra no mangue e no raso, onde os grandes não chegam.
7. **Nunca travar.** Sempre existe uma saída de graça: bote, minhoca e linha do começo não acabam. Tempestade custa, mas não toma o único barco.
8. **Pescar por prazer depois de receber.** Nada de cota diária nem bônus por voltar todo dia.
9. **Conferir com conta:** `testes/economia.js` simula os quatro caminhos com gente de habilidade diferente e mede a mediana e o percentil 90 do tempo até a próxima compra, moedas por minuto de cada caminho, falta de dinheiro sem saída e quanto a rota mais lucrativa domina.

Preços e tempos são ajuste do jogo. Os números do documento em "cr" são exemplos, não meta. O jogo vende peixe de várias regiões do mundo e não ensina a lei de nenhuma.
