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
| 7 | A espera, a fisgada e a briga | `docs/psicologia-da-pesca.md`, `docs/fisgada-e-briga.md` e o resumo abaixo | na fila |
| 8 | Progressão e economia | `docs/progressao-economia.md` e o resumo abaixo | na fila |
| 9 | Ritmo da pescaria | `docs/ritmo-emocional.md` e o resumo abaixo | na fila |
| 10 | Restos da parte 1: covo, coleta, visor, cenário próprio dos 11 lugares e créditos na tela | `docs/PROMPT-vida-marinha.txt` | na fila |
| 11 | Bateria completa de testes, contagem 300, 42 e 48 e folha dos peixes | todos | no fim |

## Etapa 7: a espera, a fisgada e a briga

O que o jogo já tem e fica: linha, vara e freio em newtons, peixe com massa, 13 estilos, mordida de cada espécie, tudo lido na vara, na linha, na água, no som e no celular, sem texto de comando.

O que entra:

1. **Uma ideia para o próximo arremesso.** Cada resultado deixa pista que se pode testar: a isca passou acima do peixe, a corrente a levou para fora do canal, a linha roçou na pedra. A pista está na água e na linha, nunca em aviso.
2. **Seguir sem tocar.** Sombra ou clarão atrás da isca, que acompanha e desiste. Sem vibração: a linha só transmite contato quando há força.
3. **Quatro mordidas que pedem respostas diferentes:** belisco na isca natural (esperar), isca artificial tomada no recolhimento (a mão já puxa), peixe que toma e vem ao barco (recolher a sobra) e montagem que firma com tração crescente (tensionar devagar, sem tranco).
4. **Fundo de verdade.** O chumbo batendo no fundo depende da profundidade e da deriva e repete no mesmo trecho.
5. **Peixe que nada para o barco.** O freio cala, a vara endireita, parece que acabou. Quem recolhe a folga reencontra o peso. É tão importante quanto o salto.
6. **Mergulho sob o casco.** A linha fecha na vertical e some na borda: mudar a vara de lado e usar a deriva.
7. **Freio de carretel.** Com menos linha no carretel o raio cai e a força do freio sobe (torque dividido pelo raio). O som segue as voltas do carretel, não a vara envergada.
8. **Última corrida não é obrigatória.** Aproximação bem feita pode terminar de primeira.
9. **Descobrir o peixe aos poucos.** Ângulo da linha, jeito da corrida, clarão, forma. O nome só aparece quando dá para ver. Peixe à vista aparece à vista.
10. **Perda explicada depois.** O diário guarda a causa e a pista. Sem informação, a causa fica incerta, sem inventar.
11. **Seca injusta.** Medir quantos arremessos seguidos ficam sem contato em cada lugar. Se a isca passa acima do peixe, a água mostra. Nada de mordida falsa só para quebrar o silêncio.
12. **Acessibilidade.** Fisgada com comando mantido e janela maior, como opção.
13. **Conferir com conta:** `testes/briga.js` e `testes/mordida.js` ganham estes casos: folga reconhecida, casco, freio pelo raio, sequência sem contato e tempo segurando o botão sem decisão nova. Tempos de campo do documento são régua de escala, não meta.

## Etapa 8: progressão e economia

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

## Etapa 9: ritmo da pescaria

O que o jogo já tem e fica: um sinal antes de cada acontecimento, nunca dois enormes juntos, folga depois de uma emergência, nada de texto nem câmera tomada na briga.

O que entra:

1. **Nada novo por cima do peixe.** Enquanto há peixe na linha, na mão ou debaixo do casco, convite independente espera: gigante, acontecimento, resgate, aviso de loja, conquista. O que já começou segue: a tempestade não para nem se esconde até o embarque.
2. **Fim natural da ação.** A folga só começa a contar quando a pessoa volta sozinha a fazer algo: arremessar, remar, mexer no equipamento. Depois de uma fuga difícil, há um respiro para olhar a linha.
3. **Calma respeitada.** Quem escolhe ficar parado não leva crise de presente. Calmaria muda só a luz, as aves e a maré.
4. **Intenção da saída, se a pessoa quiser:** tranquila, um alvo ou aventura. Muda a frequência dos convites, nunca a força deles. Sem escolha, vale o ritmo de hoje.
5. **Três saídas prontas para testar:** Café no mangue (12 min), O peixe perto das pedras (30 min) e A última janela antes da frente (60 min). O alvo no primeiro arremesso vale: nada escapa para cumprir horário.
6. **Voltar cedo é tão bom quanto arriscar.** Recuar com a carga paga parecido com insistir e perder parte dela.
7. **Encerrar é uma saída boa.** Progresso salvo a qualquer hora, resumo curto da saída com a próxima pista, e nenhuma oferta some por a pessoa ter parado.
8. **Raridade sem loteria:** o sorteio é por tempo de jogo, nunca por quadro. O encontro que todos deviam conhecer também existe como cena pronta no boletim.
9. **Conferir com conta:** `testes/ritmo.js` simula as três saídas em duas versões (convite em hora fixa e convite que espera a ação acabar) e mede tarefas urgentes ao mesmo tempo, tempo de recuperação e folga entre emergências. Calma, tensão, diversão e cansaço só gente jogando diz: fica um roteiro em `docs/teste-ritmo.md`.

As proporções e os minutos do documento são hipóteses do próprio autor, sem medida. Aqui são ajuste do jogo.
