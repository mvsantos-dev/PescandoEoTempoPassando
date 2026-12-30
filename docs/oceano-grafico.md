# Oceano gráfico | Da água turva de Paranaguá à arrebentação e ao alto-mar

**Como ler** — M indica observação ou ensaio publicado. E indica estimativa ou inferência, com hipóteses. T indica teoria, método ou referência técnica. D indica proposta de design. NF indica dado não encontrado nas fontes consultadas. Os números entre colchetes remetem às fontes no fim deste arquivo.

## A pergunta que a imagem precisa responder

Em primeira pessoa, a água é o instrumento que o jogador usa para perceber rumo, deriva, fundo, vento e atividade de peixe. **D** Antes de avaliar beleza, desligue o mapa e peça a alguém que aponte para onde vai a corrente, qual onda vai atingir o costado e em que momento perdeu a isca de vista. Registre quais pistas ajudaram. Se todas vierem da mesma textura em movimento, o jogador poderá confundir vento, corrente e propagação de ondas.

## Referências do litoral paranaense

|Evidência|O que sustenta|Limite da aplicação|
|---|---|---|
|M · Martins e colaboradores [1–2]|Nas condições de baixa energia estudadas junto ao Balneário Atami, próximo à desembocadura sul, o equipamento direcional InterOcean S4 ficou logo além da arrebentação. Predominaram ondas de sudeste. Altura significativa representativa de 0,75 m, máxima observada de 1,23 m e período significativo de 5,7 s.|É uma cena de costa exposta em tempo bom. Não transfira essa onda inteira para o interior do mangue. A máxima da campanha não é limite regional.|
|M · Variação na mesma campanha [2]|Alturas significativas de 0,64–0,90 m e períodos significativos de 5,5–6,3 s.|Os extremos resumem o conjunto. A tabela não diz que os extremos ocorreram juntos.|
|M · Zona de máxima turbidez [3]|Campanhas em dezembro de 2005 e agosto de 2006. Amostras em intervalos de 2 h durante 12 h por ciclo, em 4 ciclos de maré.|O desenho amostral permite comparar fases durante as campanhas. Não revela mudanças em escala de segundos.|
|Evidência secundária [3]|O artigo cita concentrações de material particulado em suspensão de 80–250 mg/L de trabalho anterior de Mantovanelli.|Não atribuir essa faixa às coletas acima. Massa por volume não determina diretamente transparência, unidades de turbidez ou cor.|
|M · Sensoriamento remoto [4]|O estudo com Landsat 8 OLI destaca turbidez alta no delta do Cachoeira, setores internos, costa adjacente e boca norte. Na Baía das Laranjeiras predominaram valores menores.|É um padrão espacial recuperado por imagem. Não equivale a uma sondagem sob o barco ou a um mapa permanente.|

**T** Em notação oceanográfica, a direção de origem de ondas de sudeste significa que elas vêm do quadrante sudeste. Verifique se os dados escolhidos registram origem ou destino. **D** Compare a direção com a orientação da costa e com a passagem de uma crista por duas referências fixas. Uma inversão de sentido pode produzir água convincente e navegação errada.

**D** Para uma saída da gamboa, guarde separadamente a exposição ao vento, a energia de ondulação que consegue entrar pela boca, a profundidade instantânea e as propriedades ópticas da água. Uma sombra de vento pode deixar uma superfície relativamente lisa sobre água barrenta. Uma água mais clara pode ter muita rugosidade. A maré move a linha molhada, cobre bancos e muda a profundidade disponível. O reflexo das árvores deve acompanhar a posição da superfície.

## Por que as ondas encurtam perto do banco

**T** Na teoria linear sem corrente, com fundo localmente horizontal, a relação de dispersão é ω² = g k tanh(kh). A frequência angular ω = 2π/T, o número de onda k = 2π/L, a celeridade da crista c = L/T e a velocidade de grupo cᵍ = c [1 + 2kh/senh(2kh)]/2. O grupo transporta energia. Uma crista pode atravessar o grupo. Em água profunda L tende a gT²/(2π). Em água muito rasa c tende a √(gh) [5–6].

**E** Exemplo reprodutível usando uma onda regular de período T = 5,7 s inspirado em [2], gravidade adotada de 9,81 m/s² e profundidades hipotéticas h medidas da superfície média local ao fundo. Resolvi a dispersão para a raiz positiva em cada profundidade. A profundidade de cada linha é um cenário de teste, sem coordenadas reais. O período significativo observado não é automaticamente o período de pico de um espectro.

|h (m)|L (m)|c da crista (m/s)|cᵍ do grupo (m/s)|
|---:|---:|---:|---:|
|2|24,20|4,25|3,91|
|5|35,78|6,28|5,10|
|10|44,90|7,88|5,29|
|30|50,67|8,89|4,48|

**E** A passagem de 30 m para 5 m encurta a distância entre cristas em cerca de 29,4% neste teste, mantendo o período. Em fundo estático que varia suavemente, a porção da crista sobre o banco avança mais devagar. Isso ajuda a explicar por que a frente gira. Em contornos paralelos, sen(θ)/c permanece constante na aproximação de raios, com θ medido em relação à normal aos contornos [6]. Fora dessa geometria considere também concentração e dispersão lateral de energia.

**T/E** Sem dissipação, reflexão, corrente ou convergência lateral, o fluxo médio por largura é proporcional a H² cᵍ para uma onda regular. Assim H₂/H₁ = √(cᵍ₁/cᵍ₂). De 30 m para 10 m o fator calculado é 0,92. De 10 m para 2 m é 1,16 [5]. A altura pode cair antes de crescer. Esses fatores deixam de valer na quebra. Não os aplique sucessivamente sobre uma onda já corrigida por um modelo costeiro.

**D** Faça uma travessia perpendicular e outra oblíqua ao banco. Compare a distância entre cristas com a tabela antes de acrescentar espuma. Depois faça o barco parar e observe se os grupos continuam viajando. A câmera não deve arrastar a fase consigo.

## Construção de um estado de mar

**T** Um espectro distribui variância entre frequências e direções. O manual SWAN [7] distingue, entre outras opções, Pierson–Moskowitz, JONSWAP e TMA. JONSWAP permite controlar o realce do pico. O valor padrão γ = 3,3 é adimensional e pertence à configuração do modelo. **NF** Não encontrei uma calibração desse parâmetro para a gamboa inicial. TMA considera profundidade finita. A escolha de espectro não substitui saber quanto vento atuou, por quanto tempo e sobre qual extensão livre.

**T** Para um espectro de elevação unilateral integrado em frequência e direção, o momento de ordem zero m₀ corresponde à variância em m². A altura significativa espectral Hm₀ = 4√m₀ [7–8]. **E** Se, apenas para testar o orçamento de energia visual, definirmos Hm₀ = 0,75 m, a variância será 0,0352 m². Duas camadas independentes de igual variância teriam Hm₀ de aproximadamente 0,530 m cada. Duas camadas independentes de 0,75 m cada resultariam em 1,061 m. A soma das variâncias vale para bandas sem correlação. Este cálculo é uma escolha de teste, sem reclassificar a medição de [2].

|Escala visual|Método de referência|O que conferir perto do jogador|
|---|---|---|
|Ondulação que recorta o horizonte|T · Superfície espectral de Tessendorf, com fases que evoluem pela dispersão [8]|D · A mesma crista encobre a outra embarcação e altera os pontos de contato do casco.|
|Ondas intermediárias|T · Deslocamento horizontal e vertical de Gerstner [9]|D · Cristas mais agudas, vales arredondados. Se a superfície dobrar sobre si mesma em mar normal, revisar a declividade.|
|Rugas pequenas|T · Separação entre geometria e normais de iluminação [9]|D · O brilho responde ao vento perto do barco. Rugas menores que um pixel alteram a distribuição dos reflexos ao longe.|
|Quebra localizada|T · Frente com volume e projeção para a frente, como na apresentação de Malan [14]|D · Reservar o tratamento de superfície dobrada para a região da quebra. Conferir o interior visível da onda a partir da altura dos olhos.|
|Impactos e esteira|D · Perturbações locais sobre o mesmo estado de mar|A bóia, a linha, o reflexo e o casco usam a mesma elevação relevante no mesmo instante.|

**T** Na convenção de [9], a soma das contribuições Qᵢ kᵢ Aᵢ, com Qᵢ controlando a horizontalidade, Aᵢ a amplitude em metros e kᵢ o número de onda em rad/m, deve permanecer no máximo em 1 para evitar laços no conjunto de Gerstner. Não transportar esse limite para fórmulas com outra normalização. Uma superfície que atribui uma única altura a cada posição horizontal não representa o teto de uma onda tubular [9,14].

**D** Para reduzir repetição, observe o mar de um ponto alto e durante uma viagem longa com sol baixo. Procure linhas brilhantes que reaparecem em bloco, manchas de espuma clonadas e círculos de detalhe que seguem a câmera. Ao trocar de escala, preserve a orientação, a fase das cristas resolvidas e a rugosidade média perdida. Teste também olhando para trás em velocidade.

## Reflexo, fundo e profundidade aparente

**T/E** Apliquei a média das refletâncias de Fresnel para as duas polarizações em uma interface plana, luz não polarizada, índice do ar adotado de 1,000 e da água de 1,333, ambos adimensionais [12]. Ângulo medido a partir da normal local. Os resultados são calculados para uma faceta lisa, sem espuma.

|Ângulo de incidência no ar (°)|Energia refletida (%)|
|---:|---:|
|0|2,04|
|30|2,14|
|60|5,97|
|75|21,24|
|85|58,35|
|89|89,63|

**D** Olhando para baixo, o jogador deve conseguir perceber mais da luz que retorna da água, caso a visibilidade permita. Olhando rente ao mar, o céu domina porções muito maiores. Com ondas, facetas próximas refletem direções diferentes. Escurecer todo o material ao anoitecer pode apagar justamente a faixa de luar que orienta o retorno.

**E** Na direção água–ar, o ângulo crítico é arcsen(1,000/1,333) ≈ 48,61° em relação à normal [12]. Para uma visão submersa, acima desse ângulo ocorre reflexão interna total na superfície lisa. A janela do céu se deforma com a onda. Não aplique esse corte à visão do pescador acima da superfície.

**D** Separe três contribuições ao observar uma isca submersa. A luz que chega à isca já percorreu a coluna d’água. A luz devolvida pela isca sofre perdas até sair pela superfície. Partículas no trajeto devolvem luz para a direção do observador e reduzem o contraste. Mesmo enxergando um objeto muito claro, o jogador pode deixar de distinguir o anzol fino. Aplique o mesmo raciocínio à sombra de um animal.

**NF** Faltam coeficientes espectrais locais de absorção e espalhamento vinculados à hora, profundidade e posição da cena. [3–4] não sustentam um valor fixo de visibilidade em metros. **D** Para calibrar, registrar um alvo claro e outro escuro em profundidades conhecidas, manter exposição e balanço de branco controlados, anotar horário, cobertura de nuvens, maré e direção do Sol. Separar imagens com polarizador, que alteram os reflexos. Comparar contraste e perda de contorno antes de escolher a cor. Reservar cáusticas nítidas para fundos iluminados com transmissão suficiente.

## Espuma tem história

**T** Dupuy e Bruneton [10] usam a compressão horizontal da superfície, expressa pelo determinante do jacobiano do deslocamento, para estimar regiões propensas a espuma e tratam a filtragem à distância. Uma área se comprimir é uma pista para gerar espuma. A espuma residual precisa de movimento e decaimento próprios.

**M** Callaghan e colaboradores [11] analisaram 552 quebras em dados costeiros de Martha’s Vineyard, coletados durante 10 dias em 2008. Foram estudados 4 períodos de observação, com imagens de 3–6 quadros/s. As escalas de decaimento individuais variaram de 0,2 a 10,4 s. As escalas efetivas ponderadas pela área variaram de 1,4 a 4,8 s. O extremo mais curto é comparável ao intervalo entre imagens. Não o trate como cronômetro preciso de uma gota.

**E** Para uma demonstração após a área máxima, use A(t)/A₀ = exp(−t/τ), com τ inspirado nos extremos efetivos de [11]. Os valores são frações da área inicial, sem nova alimentação.

|Tempo após o máximo (s)|Área restante com τ = 1,4 s (%)|Área restante com τ = 4,8 s (%)|
|---:|---:|---:|
|1|49,0|81,2|
|3|11,7|53,5|
|6|1,4|28,7|
|10|0,08|12,5|

**D** Primeiro a crista comprime, depois rompe, injeta ar e deixa uma mancha que se fragmenta. A área branca pode diminuir enquanto o contorno externo ainda aumenta. Deixe a mancha atravessar o vale e viajar com a água superficial. A crista seguinte pode atravessá-la. Não use o mesmo τ para respingo de chumbo, hélice aerada e queda de jubarte. **NF** A referência não mediu esses eventos.

## Esteira, passagem de navio e salto

**T** No problema ideal de Kelvin para uma perturbação em movimento retilíneo uniforme em água profunda, o semiângulo da cunha é arcsen(1/3) ≈ 19,47° [13]. **E** A 100 m atrás da fonte ideal, a meia largura geométrica é aproximadamente 35,4 m. Isso não determina a altura da onda nem a abertura da faixa branca de hélice. Profundidade limitada, corrente e geometria do casco restringem a analogia.

|D · Encontro|Primeiro sinal|Auge|Resíduo e consequência para a pesca|
|---|---|---|---|
|Barco desacelera|A projeção de água na proa diminui.|A popa muda de assentamento conforme a sustentação muda.|A esteira antiga continua se afastando. A linha ainda responde à deriva.|
|Navio cruza ao longe|O casco oculta o horizonte e as frentes se destacam no reflexo.|As frentes chegam ao barco conforme a propagação. A passagem visual pelo través e a chegada da onda são eventos separados.|Cristas sucessivas movimentam o costado e a ponta da vara. A espuma junto ao navio pode já ter sumido.|
|Jubarte cai de lado|A silhueta cruza a linha do horizonte. A sombra depende da turbidez.|O contato começa numa região do corpo e desloca água de modo assimétrico.|A cortina de água cai, a frente se afasta e sobra água aerada. O barco responde quando a perturbação o alcança.|
|Peixe ataca junto ao casco|A isca muda de direção e o reflexo se quebra.|O corpo desloca uma área limitada e a linha muda de tensão.|Ondulações pequenas são mascaradas em mar grosso. O som e a vara continuam informativos.|

**NF** A cunha de Kelvin e o estudo de espuma não fornecem a altura de onda da queda de uma baleia. Não use a altura do jato como amplitude que chega ao barco. Para uma versão cinematográfica, registre separadamente qualquer ampliação da cortina, duração das gotículas e intensidade sonora. Mantenha o impacto físico rastreável à hipótese usada para a água.

## Revisão visual antes da entrega

- **D · Junto à borda** — Aproximar a câmera da linha d’água. Verificar se o interior seco do barco fica livre de água, se a linha parece quebrar no ângulo de refração e se o peixe desaparece atrás do costado.
- **D · Noite** — Testar reflexos de luzes portuárias quando a fonte fica fora da tela. O reflexo não deve desaparecer abruptamente por causa da rotação da cabeça.
- **D · Bancos** — Repetir o trajeto com outra maré. Comparar limite inundado, profundidade sob a quilha, direção de quebra e contato da espuma com a margem.
- **D · Distância** — Congelar a posição do barco e mover a perspectiva. Distinguir movimento físico de cintilação causada por detalhe menor que um pixel. Comparar em vídeo, além das imagens estáticas.
- **D · Desempenho** — Registrar tempo por quadro em ms, resolução, equipamento, pior trecho e percentis de tempo de quadro. Comparar calmaria, porto iluminado, chuva e queda de animal. Ao reduzir qualidade, testar primeiro reflexos distantes e partículas secundárias. Preservar a leitura da isca, da onda dominante e do contato com o casco.
- **D · Coerência entre pesquisas** — Repetir a mesma passagem de onda do estudo de embarcações. Conferir se o instante de encontro coincide na imagem, na aceleração do convés e no áudio de contato. A câmera pode estabilizar parte da rotação sem deslocar a superfície real.

**Limite de transferência** — Os dados paranaenses descrevem lugares e campanhas específicos. A espuma medida nos EUA oferece uma faixa para testes. Os trabalhos gráficos documentam métodos. Nenhum deles estabelece sozinho uma calibração completa para todos os oceanos do jogo.

## Fontes e leitura dirigida

**[1]** Martins e colaboradores, UFPR. Estudo da desembocadura sul de Paranaguá, artigo e resumo.  
https://revistas.ufpr.br/geociencias/article/view/4252

**[2]** Mesmo trabalho, texto integral. Condições de aquisição e resultados de ondas.  
https://revistas.ufpr.br/geociencias/article/download/4252/3432/9228#page=12

**[3]** Brazilian Archives of Biology and Technology. Zona de máxima turbidez do estuário de Paranaguá, amostragem e revisão de material em suspensão.  
https://www.scielo.br/scielo.php?pid=S1516-89132011000500012&script=sci_arttext

**[4]** Simpósio Brasileiro de Sensoriamento Remoto. Distribuição de turbidez no complexo estuarino de Paranaguá com Landsat.  
https://proceedings.science/proceedings/100063/_papers/97784/download/abstract_file1/galoa-proceedings-sbsr-2019-turbidity-distribution-in-a-subtropical-estuary-the-estuarine-co.pdf#page=1

**[5]** Imperial College, Coastal Research Group. Transformação de ondas com profundidade e velocidade de grupo.  
https://ic-coast.com/tools/shoaling/

**[6]** Imperial College, Coastal Research Group. Refração de ondas.  
https://ic-coast.com/tools/refraction/

**[7]** SWAN, manual de usuário. Espectros, períodos e parâmetros de contorno.  
https://swanmodel.sourceforge.io/online_doc/swanuse/node27.html

**[8]** Jerry Tessendorf, SIGGRAPH. Simulating Ocean Water, representação espectral.  
https://www.cg.tuwien.ac.at/courses/Rendering/Tessendorf_SIGGRAPH_Slides2001.pdf#page=20

**[9]** Mark Finch, GPU Gems. Effective Water Simulation from Physical Models.  
https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models

**[10]** Dupuy e Bruneton. Real-time Animation and Rendering of Ocean Whitecaps.  
https://liris.cnrs.fr/Documents/Liris-5812.pdf#page=1

**[11]** Callaghan e colaboradores, Journal of Geophysical Research. Decaimento de espuma em quebras individuais.  
https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2012JC008147

**[12]** Pharr, Jakob e Humphreys. Physically Based Rendering, reflexão e transmissão especular.  
https://pbr-book.org/3ed-2018/Reflection_Models/Specular_Reflection_and_Transmission

**[13]** University of Texas at Austin. Ondas de navio e cunha de Kelvin.  
https://farside.ph.utexas.edu/teaching/315/Waves/node86.html

**[14]** Malan, Advances in Real-Time Rendering, SIGGRAPH 2022. Água e arrebentação em Horizon Forbidden West.  
https://advances.realtimerendering.com/s2022/SIGGRAPH2022-Advances-Water-Malan.pdf#page=2
