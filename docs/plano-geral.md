# Plano geral e fila

Tudo o que foi pedido e ainda não está pronto, na ordem de execução. Trabalho na branch `vida-marinha`; a principal só muda com autorização.
Contagem de peixes, gigantes e eventos: `docs/progresso.md`. Escolhas feitas no caminho: `docs/decisoes.md`.

| Ordem | Etapa | Documento | Situação |
|---|---|---|---|
| 1 | Encontros do mar, três modos, contratos, boletim e cenas prontas | `docs/oceano-mundial.md` | pronto |
| 2 | 42 gigantes em 3D | `docs/PROMPT-vida-marinha.txt` | pronto |
| 3 | 13 estilos de briga e a mordida de cada espécie | `docs/PROMPT-vida-marinha.txt` | pronto |
| 4 | Peixe na mão, inspeção em 3D, balde, cooler e geladeira | pedido direto | pronto |
| 5 | Imersão: som com direção, motor, corpo e conforto | `docs/imersao-sensorial.md` | pronto |
| 6 | Reflexos da água | `docs/oceano-mundial.md` (etapa D) e `docs/reflexos-agua.md` | pronto, sem SSR |
| 7 | A espera, a fisgada e a briga | `docs/psicologia-da-pesca.md`, `docs/fisgada-e-briga.md` e o resumo abaixo | pronto |
| 8 | Progressão e economia | `docs/progressao-economia.md` e o resumo abaixo | pronto; os quatro caminhos só ficam parecidos para o jogador mediano |
| 9 | Ritmo da pescaria | `docs/ritmo-emocional.md` e o resumo abaixo | pronto; falta gente jogar o roteiro de `docs/teste-ritmo.md` |
| 10 | Restos da parte 1: covo, coleta, visor, cenário próprio dos 11 lugares e créditos na tela | `docs/PROMPT-vida-marinha.txt` | pronto |
| 11 | Peixes lendários e reencontros | `docs/peixes-lendarios.md` e o resumo abaixo | pronto |
| 12 | Exploração, sonar, naufrágios e mistério | `docs/exploracao-e-misterio.md` e o resumo abaixo | pronto; os sons das cenas ninguém ouviu ainda |
| 13 | Vida a bordo | `docs/vida-a-bordo.md` e o resumo abaixo | pronto; ninguém ouviu nem jogou em TV ou celular de verdade |
| 14 | Lições de 14 jogos: o que elas mudam nas etapas 7 a 13 e os quatro experimentos | `docs/estudo-de-14-jogos.md` e o resumo abaixo | pronto; falta gente jogar o roteiro de `docs/teste-experimentos.md` |
| 15 | Bateria completa de testes, contagem 300, 42 e 48 e folha dos peixes | todos | pronto; os 28 testes passam e cada acontecimento foi montado em todos os lugares dele |
| 16 | Mais tipos de embarcação | `docs/embarcacoes.md` | canoa caiçara e lancha oceânica escolhidas (etapa 20); as outras ficam para depois |
| 17 | Mais encontros, com climas diferentes | `docs/encontros-climas.md` | estudo pronto; falta escolher quais construir |
| 18 | Grandes encontros: orcas, baleias, cachalotes, tubarões, lulas, botos e bichos do gelo | `docs/bichos-grandes.md` e o resumo abaixo | pronto: 32 cenas; falta o super evento da lula antiga |
| 19 | Pontos fracos do último resumo: briga, dinheiro, mundo, imagem e as cores dos peixes | resumo abaixo | em andamento |
| 20 | Pesca, parte 2: corrico, jig, isca viva, peixe pesado que trava, focinhada, varas e linhas com jeito próprio, sonar em seis níveis, canoa e lancha oceânica | `docs/pesca-parte-2/plano.md` | plano pronto; em construção |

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

## Etapa 11: peixes lendários e reencontros

O que o jogo já tem e fica: tamanho por sorteio (`q`), recorde e troféu por espécie, diário, peixes que escaparam (`S.fuga`) e visitas dos 42 gigantes.

O que entra:

1. **Lendário é a história, não um atributo.** Espécie real, sem mais força, mais vida nem preço maior só por ser lendário. O que o torna especial é o tamanho, o lugar, o reencontro ou a primeira vez.
2. **O mesmo peixe de novo.** Alguns indivíduos têm número, tamanho e marcas que não mudam e moram em lugares ligados entre si. O mesmo peixe nunca está em dois lugares. O desenho das marcas não muda ao recarregar.
3. **Cinco estados no diário:** relato, avistamento, candidato a reencontro, reencontro confirmado e ausência prolongada. Nunca dizer que o peixe morreu.
4. **Quatro histórias:** o robalo da curva (baía), a passagem dos atuns, o visitante de manchas (tubarão-baleia, só observação) e o grande peixe da praia. Falhar deixa sempre uma informação: rumo, hora, lado da corrente.
5. **O peixe que aprendeu.** Quem escapou desconfia mais daquela isca, naquele lugar, por algum tempo. Outro ângulo ou outra isca resolve. Nunca fica mais forte, e a região inteira não é castigada.
6. **Variação rara só com fonte.** Uma aparência diferente entra só com registro publicado e com o termo do autor. Sem frequência inventada.
7. **Diário mais honesto.** Medido e estimado são coisas separadas. Marca pessoal, melhor do lugar e referência histórica também. Nada de dizer que um resultado do jogo vale como recorde oficial.
8. **Conferir com conta:** `testes/lendas.js` mede presença, encontro, ataque, fisgada e captura em 10.000 saídas, confere que um indivíduo nunca aparece em dois lugares e que largar uma pista não apaga o que já se sabe.

## Etapa 12: exploração, sonar, naufrágios e mistério

O que o jogo já tem e fica: neblina, navio que passa, esteira que chega depois, mar que acende, encontros com o tempo e o sonar simples da loja.

O que entra:

1. **Sonar que se lê.** Uma borda recebe o eco novo e o resto é história. O feixe é um cone: alvo de lado parece mais fundo e forma um arco. Barco parado faz um risco comprido. Nada de nome de peixe na tela. Uma legenda diz qual cor é eco forte.
2. **Passar duas vezes.** Estrutura fica no lugar, cardume anda. Um naufrágio aparece em três etapas: da superfície, na volta por outro rumo e na expedição com câmera. O diário guarda a hipótese e a imagem.
3. **Naufrágios e estruturas fictícias**, sem dizer que são de verdade. Dão abrigo e enroscam. Troféu não é garantido. Sítio protegido é só para olhar.
4. **Doze cenas com explicação natural:** o farol que pisca errado, o casco no nevoeiro, a segunda onda, a sombra sob a popa, o jardim de metal, o mar que acende, o silêncio da máquina, água sem referência, o mergulho do instrumento, luzes na penumbra, o visitante da madrugada e a volta ao mesmo ponto. Nada sobrenatural e nenhuma morte de susto. As que já existem como acontecimento só ganham o que falta.
5. **Neblina por contraste.** Some primeiro a costa, depois a luz forte. O mapa não entrega o que ninguém identificou.
6. **Hidrofone separado do sonar.** O som de baixo d'água nunca entra alto na cabine sozinho. Junta com a etapa 5.
7. **Cena de 3 minutos para testar**, sem prender a câmera, no boletim.
8. **Conforto:** opção sem susto sonoro, direção do borrifo por texto, contraste alto no sonar e bicho grande que não chega perto.
9. **Conferir com conta:** `testes/sonar.js` confere tempo de eco, largura do feixe e o arco de um alvo parado.

## Etapa 13: vida a bordo

O que o jogo já tem e fica: café, balde, rádio, lampião, caixa, objetos que escorregam e o barco como corpo rígido.

O que entra:

1. **Seus objetos vão junto.** Trocar de barco não apaga caneca, caixa, primeira vara nem fotos. A pessoa escolhe onde ficam. Guardar é de graça e nada disso dá bônus.
2. **Preparar o convés.** Prender caixas no cais, em uma ação, e ver o que ficou preso. Caixa solta escorrega e bate, e o peso dela mexe o barco (massa vezes distância dividida pela massa total, pela força em `FP.barco`).
3. **Gelo de verdade na caixa térmica.** Quanto gelo o peixe pede depende da temperatura em que entrou, pela tabela da FAO citada no documento. A tela separa peso do peixe, gelo que resta e se está esfriando ou esquentando. Isso é jogo e não ensina prazo seguro para comer.
4. **Doze rituais curtos, todos opcionais:** café, vidro da cabine, rádio com histórico escrito, montar a vara, preparar isca em lote, vara no suporte, passaguá que aceita nova tentativa, foto, cozinhar, dormir no cais, arrumar lembranças e pedir ajuda à tripulação. Repetiu, tem atalho. Nenhum trava a mão com peixe na linha.
5. **Três jeitos de morar no mar:** o bote alcança tudo do banco, a lancha tem proa e popa, o pesqueiro tem cabine e gente para ajudar. O antigo continua bom no que fazia.
6. **Trocar de bordo com o peixe na linha** sem perder a linha nem bater em nada invisível.
7. **A volta.** O motor para e aparecem os sons que ele escondia. Ao abrir o jogo de novo, a janela mostra o porto em que se parou.
8. **Balanço em três níveis:** conforto, intermediário e imersivo. Junta com a etapa 5.
9. **Conferir com conta:** `testes/bordo.js` confere gelo, peso deslocado e se tudo volta igual depois de salvar.

## Etapa 14: lições de 14 jogos

O documento cita jogos só como estudo. Nada de arte, nome, som, texto ou cena deles entra aqui. O que vira regra para as etapas 7 a 13:

- **O gesto vem primeiro.** Ler a água, preparar, fisgar, brigar e decidir o que levar. O resto precisa melhorar uma dessas decisões ou dar motivo para voltar.
- **Lugar que se reconhece sem marcador:** marcos na margem e hábitos do lugar, que não esperam o jogador chegar.
- **Pista sem prazo do mundo real.** Nada de peixe da semana. O que se aprendeu fica.
- **Balcão que explica o conjunto:** mostra qual peça limita hoje e, depois de uma perda, só o que dá para ver no material.
- **Conhecer vale mais que repetir.** O diário libera comparar derivas e montar mais rápido o que já se domina.
- **Um custo de ambiente por saída**, não cinco barras.
- **Fisgada legível por som e por imagem**, sem número fixo de toques.
- **Contato, hipótese e confirmação** são três coisas no sonar, no diário e nos navios.
- **Destino depois da captura:** vender, relatar, fotografar ou pesquisar, sempre com saída rápida.

Quatro experimentos prontos para gente jogar, com roteiro em `docs/teste-experimentos.md`: pesca na baía (12 min), robalo da passagem (25 min), porto distante (35 min) e a volta (10 min). Diversão e cansaço só gente jogando diz: o computador confere apenas que cada um abre, termina e grava o que aconteceu.

## Etapa 18: grandes encontros

Pedido: "Não só baleia mas orcas, animais maiores, estude mais eventos para colocar". O estudo tem 65 fichas e 352 números com a página de onde vieram.

O que o jogo já tem e fica: os 48 acontecimentos, as visitas dos 42 gigantes, os 14 encontros com o tempo e as cenas de mistério. Os novos ficam numa lista própria (`GRANDES`), com agenda própria, e não mudam a conta dos 48.

O que entra:

1. **Orcas que fazem coisa de orca.** Brincam com o leme em Gibraltar, esperam o peixe subir para roubar, largam tudo quando as baleias-piloto chegam, oferecem um peixe e esperam a reação.
2. **Bicho que usa o barco.** A foca que se esconde no casco, o cardume que foge para a sombra dele, o leão-marinho que aprende o caminho.
3. **O barulho da pessoa conta.** Motor ligado cala o canto da jubarte, chama o cachalote que rouba peixe e acorda o grupo que dorme em pé. Quieto, tudo chega mais perto.
4. **A luz do barco conta.** De noite ela junta tubarão-baleia, manta e filhote de tartaruga. Apagar muda o que acontece.
5. **Sinal que se aprende.** Cada encontro avisa pela água, pelo som ou pela linha, sempre do mesmo jeito. Nunca há texto.
6. **Cartão no álbum.** Aba "Grandes encontros", com o que já se viu.
7. **Conferir com conta:** `testes/grandes.js` confere lugar, época, tempo, textos e a agenda. O que se vê é conferido no navegador, em cada lugar, nas duas imagens.

## Etapa 19: pontos fracos

Pedido: "o que tá fraco você melhora". Metas de cada frente:

- **Briga:** nenhum estilo com menos do dobro do acaso para ser reconhecido, balançar às cegas até 15% nos fortes, linha puída até 15% das perdas do mais veloz. Luvas, lanterna e linha reserva valendo na pesca nova. Barco na lama não arremessa em seco.
- **Dinheiro:** os quatro caminhos a menos de 30% da média nas três habilidades, sem mudar o mediano em mais de 10%. Covo que rende também de dia, com as mãos na corda.
- **Mundo:** olho do furacão de 70 a 110 s, relógio do sol mais lento nos encontros longos, fundo sem degrau na Galheta, Índico com cara própria, morro sem tapar navio.
- **Imagem:** bicho visível de noite, acontecimentos discretos mais claros, neblina no reflexo. No máximo 8% mais lento que a versão anterior às etapas 15 a 17, e chegada de viagem sem engasgo.
- **Cores:** as 300 cores que faltavam comparadas com descrição publicada.

O que o computador não resolve: testar na TV e no iPhone de verdade, medir com placa de vídeo e ouvir os sons.

## Etapa 20: pesca nova, parte 2

Pedido: "Pode fazer tudo isso então que vc apontou eu gostei e o sonar começamos sem mas podemos comprar um depois com upgrades". Plano fechado, com números e fontes: `docs/pesca-parte-2/plano.md`.

O que entra:

1. **Três jeitos novos de pescar.** Corrico (com o barco andando), jig (metal para baixo, embaixo do barco) e isca viva (o peixe miúdo que a pessoa pegou).
2. **Peixe que trava.** Peso morto e colado no fundo: param e pesam sem ritmo, e puxar nessa hora abre o furo do anzol.
3. **Espera menos seca.** O peixe cheira a isca antes de decidir, e isso se sente.
4. **Varas, linhas e líder com jeito próprio,** em três conjuntos prontos para trocar na hora.
5. **Sonar em seis degraus,** do número que pisca ao que varre em volta. Começa-se sem nenhum.
6. **Dois barcos.** Canoa caiçara (350 moedas) e lancha oceânica, com varas laterais, cadeira de briga e mestre no leme.

## Etapa 21: O Cerco

Pedido: "aquela Lula entidade do lov craft mas sendo uma Lula gigante", sem ir muito para a fantasia. Roteiro, fontes e cortes: `docs/o-cerco.md`. É o maior acontecimento do jogo, de noite, em mar fundo, com três finais. O corpo está em `colosso3d.js` e a noite em `noite.js`.

## Etapa 22: o mergulho na Fossa das Marianas

Pedido: "criar uma missão no jogo para mergulhar na fossa das marianas, fazer mar realista ecossistema e trazer a talassofobia". Plano, tempos, fontes e o que cada rodada mudou: `docs/fossa-das-marianas.md`. Cada rodada termina com um crítico que não conhece o roteiro; a nota dele e o que ele pediu ficam no plano.

## Etapa 23: revisão geral antes de publicar

Seis pessoas que não participaram da construção passaram o jogo inteiro a limpo: jogador caótico, iniciante, partidas antigas, TV fraca, controles e código. Foram 52 pontos: 45 consertados, 3 repetidos e 4 para depois. Quem conferiu achou mais dois travamentos antigos, também consertados.

Ficou para depois:

- **Peso para abrir.** Os arquivos novos deixaram a primeira abertura mais pesada. A saída é carregar a Fossa, o Cerco e os grandes encontros só quando forem usados.
- **Varas do corrico.** Cada vara é desenhada em muitas peças. Dá para juntar numa malha só, nas duas imagens.
- **Mar da imagem leve.** Usa 10 ligações entre vértice e fragmento. Cabe na placa da TV (12), mas não em placa que só tenha 8: nela o jogo cai na vista de lado.
- **Código sem uso** em quatro arquivos.
- **Imagem que cai.** Se a placa de vídeo larga a imagem, a pessoa é avisada e precisa recarregar a página.
