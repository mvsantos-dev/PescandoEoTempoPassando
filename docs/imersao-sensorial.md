# Imersão sensorial | O que se ouve, o que se sente e para onde se olha

**Como ler** — M indica observação ou ensaio publicado. E indica estimativa ou inferência, com hipóteses. T indica teoria, método ou referência técnica. D indica proposta de design. NF indica dado não encontrado nas fontes consultadas. Os números entre colchetes remetem às fontes no fim deste arquivo.

## Uma cena que integra a pesquisa

O motor acaba de desligar. A embarcação ainda tem movimento. O pescador ouve água batendo na popa, depois uma expiração fora do campo de visão. Ele decide se vira a cabeça. Um animal rompe a superfície. O som do impacto chega pouco depois da imagem. Mais tarde a onda movimenta o casco, a ponta da vara se desloca e os braços compensam. O horizonte continua legível.

A ordem dos sinais é uma escolha de direção apoiada na propagação física. A respiração prévia é opcional. A cena pode terminar com um animal passando longe. A surpresa funciona melhor quando o jogador mantém o controle e consegue localizar a origem do som.

## Três caminhos de áudio

| Caminho | Fonte principal | Como verificar a cena (D) |
|---|---|---|
| Ar até os ouvidos | vento, respiração, água rompida, aves, ruído aéreo do motor | girar a cabeça muda a direção aparente. A fonte continua no mundo |
| Estrutura até o convés | máquina, fechamento de compartimento, impacto contra o casco | posição do jogador e material do casco mudam ressonância e intensidade |
| Água até o hidrofone | hélices, sons de peixes e cetáceos, bolhas | ao ligar o instrumento surge uma perspectiva submersa, limitada pela banda do sensor |

T. A velocidade de referência é aproximadamente 340 m/s no ar e 1.500 m/s no mar [1]. A velocidade subaquática depende de temperatura, salinidade e pressão. O nível de pressão sonora usa com frequência 20 µPa como referência no ar e 1 µPa na água [2]. A impedância acústica também muda. Um nível subaquático publicado não indica o volume apropriado nos fones. Manter a calibração física separada do nível digital e do controle de volume.

### Tempos de chegada calculados

E. Distância dividida pela velocidade de cada meio [1]. Trajetórias retas, fontes e receptores no mesmo meio, sem reflexão. A última coluna usa a propagação do envelope de um pacote de ondas com período de 3 s em água profunda, cg = gT/(4π) ≈ 2,34 m/s [3]. Distâncias são casos de ensaio virtual, sem recomendação de aproximação de fauna.

| Distância | Som aéreo | Som no hidrofone | Envelope de ondas |
|---:|---:|---:|---:|
| 10 m | 29 ms | 7 ms | 4,27 s |
| 20 m | 59 ms | 13 ms | 8,54 s |
| 50 m | 147 ms | 33 ms | 21,35 s |
| 100 m | 294 ms | 67 ms | 42,70 s |
| 250 m | 735 ms | 167 ms | 106,75 s |

A última coluna é uma estimativa para uma componente de período escolhido. Um impacto real produz uma faixa de frequências, direções e respingos locais. Os primeiros sinais podem chegar antes do máximo de energia. Não se conhece aqui o espectro real de uma baleia caindo. Em canais rasos a profundidade modifica a propagação. O caminho estrutural depende do casco e da montagem, com atraso e filtragem NF.

**E. Intensidade relativa.** No modelo ideal de espalhamento esférico, a perda adicional é 20 log₁₀(r₂/r₁) dB [4]. Passar de 10 para 20 m reduz o nível de pressão em aproximadamente 6,02 dB. De 10 para 100 m, aproximadamente 20 dB. No estuário, fundo, superfície, múltiplos caminhos e ruído de fundo modificam esses números. A percepção de distância pode combinar redução de nível e mascaramento. Evitar aplicar a mesma perda duas vezes em uma gravação que já contém distância.

## O motor como instrumento de navegação

M/E. Um estudo de botes semirrígidos reuniu 142 registros em três locais, dois na Colúmbia Britânica e um na Austrália Ocidental [5]. A energia apresentou picos entre 70 e 400 Hz relacionados à rotação da máquina e da hélice. Para velocidades de 3 a 16 m/s, os níveis de fonte modelados foram de 134 a 171 dB re 1 µPa a 1 m, integrados de 10 a 48.000 Hz. A fonte equivalente foi posicionada a 1 m de profundidade. Esses números não descrevem pressão gravada no ouvido do condutor.

Na costa oeste da Suécia, medições de sete barcos pequenos e uma moto aquática [6] mostraram que, em cascos planantes, o nível de banda larga aumentou até o planeio e depois teve menor dependência da velocidade. Em uma embarcação analisada em detalhe, tons de motor dominaram a baixa velocidade. Em velocidades maiores ganharam importância os tons de hélice e o ruído de banda larga. Outro trabalho em águas rasas [7] encontrou condições com nível de fonte maior em baixa velocidade. A relação depende do conjunto e do regime.

### Frequências que podem ser calculadas

T/E. A frequência de rotação é rpm/60. Para redução de 2 para 1 [8] e **hipótese de três pás**, a frequência de passagem das pás é três vezes a rotação do eixo em voltas por segundo. Trata-se de uma frequência candidata, cuja intensidade depende da montagem e da carga.

| Motor | Rotação do virabrequim | Rotação do eixo | Passagem de pás |
|---:|---:|---:|---:|
| 1.000 rpm | 16,67 Hz | 8,33 Hz | 25 Hz |
| 3.500 rpm | 58,33 Hz | 29,17 Hz | 87,5 Hz |
| 4.000 rpm | 66,67 Hz | 33,33 Hz | 100 Hz |
| 6.000 rpm | 100 Hz | 50 Hz | 150 Hz |

D. Permitir que o tom suba sem aumento equivalente da velocidade quando a hélice perde apoio na água. Na desaceleração, o ruído de vento e escoamento acompanha a velocidade remanescente. Ao desligar, o motor cessa antes de desaparecer a água deslocada. Uma embarcação distante deve manter sua posição aparente quando o jogador olha para outro lado.

## A identidade acústica da baía

Em gravações de *Sotalia guianensis* do sul e sudeste do Brasil, o sistema amostrou a 48 kHz [9]. Na baía de Guanabara, outra equipe usou 192 kHz e registrou assobios com frequência fundamental de até 66,7 kHz [10]. A diferença entre taxa de amostragem e frequência do animal é essencial. Pelo limite de Nyquist, 48 kHz de amostragem representam até 24 kHz em teoria. Uma fundamental de 66,7 kHz fica além desse limite.

**D.** No convés, representar o boto-cinza sobretudo por respiração, perturbação da superfície e movimento do grupo. No hidrofone, usar material gravado e licenciado com banda conhecida. Se houver opção didática de transpor ultrassom para a faixa audível, indicar essa transformação ao jogador. A gravação de Guanabara não comprova que o mesmo máximo predomine em Paranaguá.

| Lugar | Camadas sugeridas D | Variação que dá informação |
|---|---|---|
| Trapiche | madeira ou metal, cabos, ondas curtas, motor próximo | o cabo estica com deslocamento relativo, não em um ciclo fixo |
| Gamboa | água junto à raiz, insetos em terra, aves identificadas localmente | a margem muda de posição aparente durante a curva |
| Canal portuário | motor distante, vento, onda refletida | o som do navio pode preceder bastante a chegada da esteira |
| Barra | séries de rebentação, vento exposto e impacto de proa | grupos de ondas produzem pausas irregulares |
| Alto-mar | vento relativo, casco, equipamento e oceano | afastar-se da costa remove gradualmente as fontes terrestres |
| Cabine | vibração transmitida, vento filtrado e objetos internos | abrir a porta muda a contribuição externa sem deslocar as fontes |

## Cabeça, mãos, horizonte e conforto

**M.** Em tripulantes experientes no mar, a oscilação corporal foi maior em cabine fechada que no convés aberto. No convés, olhar para o horizonte reduziu a oscilação em comparação com olhar para alvos do próprio navio a média distância [11]. Um estudo com oito voluntários em caminhada registrou velocidades angulares da cabeça e do tronco sob diferentes exigências motoras [12]. Nenhum dos dois trabalhos fornece um coeficiente ideal de câmera para um jogo de pesca.

**D.** Manter os pés ligados ao convés. Permitir flexão dos joelhos, mudança de apoio, compensação do tronco e ajuste dos braços. O olhar do jogador tem prioridade. Quando a proa sobe, a borda pode subir no quadro enquanto o horizonte conserva parte da estabilidade. Quando o jogador baixa o olhar para o molinete, mãos e vara precisam manter contato coerente. Evitar aplicar o mesmo balanço ao barco, ao corpo e novamente à câmera.

| Situação | Corpo e equipamento | Visão e controle |
|---|---|---|
| À deriva | quadril acompanha, braços absorvem o deslocamento | horizonte parcialmente estabilizado, sem rotação automática de rumo |
| Arremesso | o braço acelera e a vara flexiona | preservar a direção escolhida e mostrar a soltura da linha |
| Fisgada | tensionamento, resposta da mão e flexão | vibração localizada na vara. Evitar sacudir o quadro inteiro |
| Onda de través | apoio muda de lado, mão livre pode buscar o corrimão | manter mira e permitir desligar rolagem involuntária |
| Impacto de proa | joelhos absorvem, objetos reagem conforme fixação | impulso breve opcional, sem sequência de tremores idêntica |
| Leitura do sonar | olhar relativo à tela, mãos com apoio | ampliar instrumento sem perder o controle da saída |

**O que a ciência permite afirmar sobre desconforto.** Golding e colaboradores [13] selecionaram 12 pessoas suscetíveis e aplicaram movimento físico horizontal com aceleração de pico de 1 m/s². Atingiram náusea moderada 8 de 12 a 0,1 Hz, 12 de 12 a 0,2 Hz e 7 de 12 a 0,4 Hz. É um ensaio de movimento corporal. Não define um limite de frequência seguro em monitor. Uma onda de período de 5 s também tem 0,2 Hz, mas essa coincidência não permite prever sintomas em um jogo.

Em realidade virtual, Fernandes e Feiner [14] avaliaram restrição dinâmica do campo visual em 30 participantes sentados, em duas sessões. O resultado oferece uma opção a testar em VR. No monitor, manter o campo visual estável como ponto de partida e dar ao jogador controle de amplitude, tremor, desfoque, balanço de caminhada e horizonte.

### Som direcional e medo do desconhecido

Em teste com funções de transferência relacionadas à cabeça, ou HRTFs, genéricas, 12 de 16 ouvintes tiveram localização virtual comparável à condição em campo livre após resolver confusões de direção [15]. A confusão entre frente e trás ou acima e abaixo foi relevante. Outro conjunto de três estudos sobre som em ambientes virtuais [16] encontrou efeitos sobre experiência e percepção espacial, mas uma das comparações não distinguiu estéreo e áudio 3D.

**D.** Para criar incerteza, esconder temporariamente a origem visual mantendo a posição sonora coerente. A ansiedade pode nascer da distância desconhecida. Um segundo sinal, como uma crista ou borrifo, confirma a direção. Testar fones, caixas e mono. Dar legendas direcionais opcionais para eventos importantes. Evitar sustos baseados em picos de volume e perda forçada de controle.

## Protocolo de escuta e teste

1. **Localização.** Mostrar o mar sem indicar onde está o emissor. Registrar o erro angular da primeira orientação, as inversões entre frente e trás e o tempo até o primeiro avistamento.
2. **Sincronia.** Gravar imagem, chegada do áudio e primeira resposta do casco. Comparar com a tabela de propagação. Marcar separadamente respingo, som aéreo, som do hidrofone e onda.
3. **Presença.** Repetir uma travessia com som ambiente, com fontes espaciais e com instrumentos. Perguntar ao jogador quais eventos conseguiu antecipar e por quê.
4. **Conforto.** Comparar horizonte estabilizado, balanço parcial e redução máxima. Manter rota e mar iguais. Interromper ao primeiro pedido de pausa. Registrar dificuldade de ler o sonar, perda de mira e desconforto relatado.
5. **Captação futura.** Registrar condição do motor, microfone, ganho, posição, vento, distância, direção, data e licença. Sem calibração, conservar a gravação como referência relativa. Níveis físicos de pressão no trapiche, no convés e dentro de cada casco de Paranaguá permanecem NF.

## Fontes e leitura dirigida

**[1]** DOSITS, velocidade do som  
https://dosits.org/decision-makers/tutorials/science/sound-speed/

**[2]** DOSITS, comparação dos níveis no ar e na água  
https://dosits.org/decision-makers/tutorials/science/air-water/

**[3]** Imperial Coastal Research Group, velocidade de grupo  
https://ic-coast.com/tools/shoaling/

**[4]** DOSITS, modelos de propagação e perda de transmissão  
https://dosits.org/wp-content/uploads/2022/05/DOSITS-Thode-Webinar-AcousticPropagationModeling.pdf#page=9

**[5]** Medições de som subaquático de botes semirrígidos  
https://pubmed.ncbi.nlm.nih.gov/27369176/

**[6]** Pequenas embarcações na costa sueca, direcionalidade e fontes  
https://pubmed.ncbi.nlm.nih.gov/39352249/

**[7]** Ruído de motor em águas rasas e dependência da velocidade  
https://pubmed.ncbi.nlm.nih.gov/41171136/

**[8]** Yamaha, redução do F40LA  
https://yamahaoutboards.com/outboards/115-30-hp/40-30-hp/f40/pb_alm_escape145cs_f40la_2016-06-01_alm

**[9]** Deconto e Monteiro-Filho, gravações de boto-cinza  
https://pubmed.ncbi.nlm.nih.gov/24180798/

**[10]** Assobios de alta frequência na baía de Guanabara  
https://pubmed.ncbi.nlm.nih.gov/25618093/

**[11]** Mayo, Wade e Stoffregen, postura e horizonte  
https://pubmed.ncbi.nlm.nih.gov/21156861/

**[12]** Estabilização da cabeça na marcha  
https://pubmed.ncbi.nlm.nih.gov/15132026/

**[13]** Golding, Mueller e Gresty, oscilação horizontal  
https://pubmed.ncbi.nlm.nih.gov/11277284/

**[14]** Fernandes e Feiner, campo visual em VR  
https://ieeexplore.ieee.org/abstract/document/7460053

**[15]** Wenzel e colaboradores, localização com HRTF genérica  
https://ntrs.nasa.gov/citations/19930067961

**[16]** Estudos experimentais de som e presença em VR  
https://pubmed.ncbi.nlm.nih.gov/26799877/
