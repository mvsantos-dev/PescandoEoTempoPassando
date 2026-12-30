# Exploração, mistério e medo do oceano

**Como ler** — M indica medição ou registro empírico. T indica documentação ou teoria. E identifica cálculos e inferências com hipóteses. D identifica propostas para o jogo, ainda sem validação. NF indica informação não encontrada nas fontes consultadas. Os números em colchetes remetem aos links completos no fim.

## O mistério começa com duas explicações possíveis

**D** A chuva acabou. A luz de um navio reaparece entre as cristas. No sonar, uma elevação de fundo vira uma coluna de retornos. Pode ser um cardume sobre uma estrutura ou uma parte alta do próprio naufrágio. O jogador reduz a velocidade, cruza novamente o ponto e percebe que a base ficou no mesmo lugar enquanto a parte superior se deslocou. Agora há um pesqueiro a investigar. A recompensa veio de aprender a ler o mar.

A direção desta pesquisa é suspense naturalista. Animais reais, fenômenos explicáveis e informações incompletas. O termo talassofobia é usado aqui como referência temática ao medo do mar profundo. Não se pretende diagnosticar uma condição nem reproduzir sofrimento clínico.

## 1. O que desaparece primeiro

|Base|Evidência|Consequência visual e sonora D|
|---|---|---|
|T · Luz solar [1]|A NOAA indica pouca luz significativa além de 200 m e possibilidade de detecção até cerca de 1.000 m sob condições favoráveis. A zona de penumbra fica aproximadamente entre 200 e 1.000 m.|A câmera na superfície pode perder o fundo ainda em águas costeiras. Não confundir profundidade de penetração da luz com distância à qual se reconhece um objeto.|
|T · Bioluminescência [2]|A NOAA apresenta estimativa de 80% dos animais pelágicos na faixa de 200–1.000 m com bioluminescência.|Essa estimativa não descreve a porcentagem do mar que brilha. Não iluminar toda a superfície e não acender todos os animais ao mesmo tempo.|
|T · Som [3]|Valores de referência de 1.500 m/s na água e 340 m/s no ar. Temperatura e pressão influenciam a propagação submersa.|Separar o que o pescador ouve pelo ar do que escuta em um hidrofone. Um canto distante não surge automaticamente alto dentro da cabine.|
|T · Visibilidade horizontal [4]|O NWS apresenta classes de visibilidade marítima em milhas náuticas.|A neblina pode apagar a costa e preservar a visão do convés e da boia próxima. Usar contraste por distância.|
|T · Referência de criação [5]|A descrição da palestra de Subnautica cita protótipos guiados por emoção, sinais de rádio, medo e descoberta.|Dar ao jogador um motivo para entrar na área desconhecida e um modo de decidir quando voltar. O resumo da palestra não demonstra eficácia experimental.|

### Uma escala útil para a neblina

**E** Conversões da tabela do NWS [4], adotando 1 milha náutica = 1.852 m. As categorias são descritivas. Não representam um corte absoluto de renderização nem distâncias seguras.

|Classe|Faixa de referência|Exemplo de leitura D|
|---|---|---|
|Muito ruim|Abaixo de 926 m|A costa pode desaparecer. Perto do barco, casco, espuma e linha continuam legíveis.|
|Ruim|De 926 m até menos de 3.704 m|Um navio pode surgir como mancha antes de se distinguir a superestrutura.|
|Moderada|De 3.704 a 9.260 m|O contorno das ilhas distantes perde contraste.|
|Boa|Acima de 9.260 m|Ainda pode haver ocultação por cristas, chuva localizada e curvatura do horizonte.|

**D** Para uma cena de suspense, reduzir o contraste do fundo antes do contraste de uma luz intensa. Uma boia continua emitindo o mesmo padrão, embora sua aparência mude. Conferir se as aves somem gradualmente e se o mapa não entrega automaticamente a silhueta exata de um contato que ninguém identificou.

## 2. O sonar como instrumento de investigação

**T** Sonar ativo emite um pulso e recebe ecos. O passivo escuta fontes acústicas. Um receptor passivo isolado não fornece automaticamente distância inequívoca até uma fonte desconhecida [6]. Na varredura lateral, objetos salientes produzem retornos e sombras acústicas. Na convenção ilustrada pela NOAA, fortes retornos aparecem escuros e áreas fracas claras [7]. Outros mostradores podem inverter a paleta. Manter legenda explícita.

**E** Para propagação retilínea, alvo parado e velocidade constante c, distância inclinada R = c × t/2. O tempo t é de ida e volta. Para um alvo diretamente sob o sensor, R aproxima profundidade relativa. Os valores abaixo usam c = 1.500 m/s [3]. Ignoram inclinação do barco, processamento, refração e ecos múltiplos.

|Distância ao alvo|Tempo de eco E|Diâmetro geométrico E para feixe hipotético de 20°|
|---:|---:|---:|
|10 m|13,3 ms|3,53 m|
|30 m|40,0 ms|10,58 m|
|70 m|93,3 ms|24,69 m|
|200 m|266,7 ms|70,53 m|
|1.000 m|1,333 s|352,65 m|

**E/D** O diâmetro ideal de uma seção plana perpendicular ao eixo é 2R × tan(θ/2), com abertura total θ de 20° escolhida para o teste. A largura não representa resolução, alcance garantido ou uma borda de sensibilidade abrupta. Um sensor hipotético a 70 m de um fundo horizontal pode cobrir aproximadamente 24,69 m de largura. Um alvo pode estar bem fora da vertical do casco.

**E** Se a profundidade real for 40 m e o deslocamento lateral 6 m, a distância inclinada será √(40² + 6²) = 40,45 m. No meio da passagem, diretamente sobre o alvo, a distância cai para 40 m. Ao se afastar volta a crescer. Essa geometria ajuda a criar um arco no histórico de distâncias sem o peixe subir ou descer. A inclinação do feixe e o movimento do peixe mudam a forma.

**D** Na apresentação convencional proposta, uma borda recebe ecos novos e o restante é histórico. Se o barco parou sobre uma estrutura, ela pode produzir um traço prolongado. Não converter a largura na tela diretamente em comprimento do animal. Atravessar de novo por outro rumo melhora a hipótese. A varredura lateral merece um modo próprio, com orientação de passagem. O hidrofone tem função independente.

### O que o painel pode e não pode concluir

|Sinal D|Explicações plausíveis|Próxima observação útil|
|---|---|---|
|Retorno grande próximo ao fundo|Objeto saliente, agrupamento ou contato com o relevo.|Repassar pela área e verificar se a posição geográfica persiste.|
|Faixa suspensa|Cardume, camada de organismos ou dispersores.|Comparar com atividade de superfície, profundidade e deslocamento.|
|Sombra prolongada em varredura lateral|Estrutura alta ou trecho encoberto pelo relevo.|Observar de outro lado.|
|Pulso no hidrofone|Fonte biológica, máquina distante ou outra embarcação.|Comparar com periodicidade e condição do próprio motor.|
|Tela vazia após uma crista|Perda momentânea de leitura, alvo fora do feixe ou ausência de retorno útil.|Conferir se o fundo também desapareceu antes de concluir que o animal sumiu.|

**T/D** O arquivo acústico da NOAA apresenta exemplos de baleia-azul com reprodução acelerada em 10 vezes [8]. Uma gravação científica acelerada fica inadequada como referência direta de tom natural. Um modo de análise pode oferecer reprodução acelerada, com indicação do fator. Fora dele, conservar o tempo de origem. Não incorporar áudios só porque estão disponíveis em uma página. Conferir licenças e metadados separadamente.

## 3. Naufrágios que merecem uma segunda visita

**M** O USS Monitor afundou em 1862 ao largo da Carolina do Norte e virou santuário em 1975. A apresentação da NOAA menciona 230 pés e a ficha na mesma página lista 240 pés. Outra experiência da NOAA também usa 230 pés [9–10]. As conversões são 70,10 m e 73,15 m. A origem exata da diferença é NF. Não afirmar que um valor mede o convés e o outro o leito. O comprimento histórico listado de 173 pés equivale a 52,73 m. É comprimento do navio, não necessariamente a extensão atual dos destroços.

**M/E** O BOEM descreve uma embarcação com revestimento de cobre a 2.650 pés, cerca de 807,72 m, e outra investigação em Viosca Knoll a 4.000 pés, 1.219,2 m, com veículo autônomo e câmera operada remotamente [11]. Conversões por 0,3048 m/pé. Não se trata de profundidades atingíveis por qualquer sonda recreativa.

**D · Três maneiras de descobrir a mesma história.**

1. **Da superfície.** O pescador percebe águas diferentes, observa atividade e encontra um desnível. Salva uma posição aproximada. A pista não identifica instantaneamente o navio.
2. **Na volta.** Uma segunda passagem sugere extensão e orientação. O arquivo de um porto traz uma rota histórica que cruza a região. A identificação ainda pode estar errada.
3. **Na expedição.** Um equipamento compatível registra uma característica diagnóstica. O diário conserva a imagem e a comparação com a hipótese anterior. Sítios protegidos permanecem para documentação, sem saque, coleta ou pesca proibida.

Em uma área fictícia legalmente disponível para pesca, uma estrutura pode oferecer abrigo e causar enrosco. Não garantir um peixe troféu em toda ruína. Um naufrágio pode ser valioso pela história mesmo quando não há captura.

## 4. Encontros com explicação natural

Todas as cenas a seguir são **D**. Os sinais são possibilidades narrativas, sem pretensão de prever com certeza eventos naturais. A saída deve ser legível antes de a situação se tornar difícil.

|Cena|O primeiro indício|O que muda o entendimento|Consequência para o jogador|
|---|---|---|---|
|O farol que pisca errado|Uma luz some por períodos irregulares.|Uma crista passa entre os olhos e a luz, enquanto o emissor mantém seu ritmo.|A altura das ondas vira informação sobre a rota.|
|O casco no nevoeiro|Ouvem-se máquina e água antes da silhueta.|Uma faixa escura aparece alta demais para ser outra lancha.|Escolher interromper a operação e acompanhar a passagem no abrigo disponível.|
|A segunda onda|O navio já saiu do enquadramento.|Uma esteira alcança o pesqueiro mais tarde.|O jogador entende por que a boia mudou antes do barco.|
|A sombra sob a popa|Um retorno ocupa parte do histórico.|Uma expiração fora da tela e a aparição de um cetáceo mudam a interpretação.|Interromper aproximação e observar à distância. Não confirmar espécie apenas pelo eco.|
|O jardim de metal|O fundo sobe e volta a cair.|Nova passagem encontra uma forma fixa e retornos móveis acima dela.|Descobrir um ponto de observação ou pesca quando permitida.|
|O mar que acende|A esteira produz clarões curtos.|Outra perturbação luminosa cruza a primeira.|Seguir visualmente o movimento, sem garantir um grande predador.|
|O silêncio da máquina|Ao cortar o motor, o ruído de fundo diminui.|O hidrofone revela outro ritmo ainda presente.|Guardar um registro para comparar depois.|
|Água sem referência|A costa desaparece com a névoa.|O barco deriva apesar de a câmera parecer parada.|Usar o histórico de posição e avaliar a decisão de voltar.|
|O mergulho do instrumento|O fundo some além da faixa selecionada.|Um ajuste do equipamento revela uma queda do relevo ou continua sem leitura.|Saber quando faltam dados e registrar a borda.|
|Luzes na penumbra|Câmera remota mostra poucos pontos deslocando-se.|A iluminação do veículo revela partículas, depois um organismo.|Escolher entre observar sem luz intensa e obter detalhe de curta distância.|
|O visitante da madrugada|Surge uma mancha de atividade próxima à superfície.|As pequenas presas mudam de direção e revelam um ataque rápido.|Trocar apresentação ou registrar o comportamento.|
|A volta ao mesmo ponto|A boia do jogador está onde deveria, mas o eco mudou.|O cardume se deslocou e a estrutura permaneceu.|Aprender a diferença entre lugar promissor e captura garantida.|

## 5. Cena de teste em primeira pessoa

**D · Duração proposta de 180 s, sem bloqueio da câmera.** Um mistério curto para testar se o jogador usa instrumentos por vontade própria.

|Tempo|Sinal visual e sonoro|Decisão ou consequência|
|---|---|---|
|0–30 s|A costa está apagada pela chuva. Um contato surge no sonar. O motor domina o áudio.|Marcar ou seguir viagem. Continuar não desencadeia punição.|
|30–65 s|A segunda leitura tem uma base semelhante e retornos superiores diferentes.|Cruzar em novo sentido ou consultar o histórico.|
|65–95 s|O vento abre uma faixa de visibilidade. Pequenos peixes aparecem longe da posição marcada.|Separar o ponto fixo da direção em que a atividade está indo.|
|95–130 s|Desligar o motor facilita ouvir a água. A imagem lateral sugere uma borda rígida.|Escolher registrar a estrutura ou investigar o cardume.|
|130–160 s|Uma câmera adequada ou um registro já existente revela parte de uma embarcação.|Salvar hipótese de identificação e fotografia.|
|160–180 s|A chuva diminui. A tela volta à leitura normal.|O mapa mantém apenas o que foi observado. A próxima pista pode esperar.|

**D · Acessibilidade.** Disponibilizar uma versão sem sustos sonoros, indicação textual da direção do borrifo, contraste elevado para o sonar e opção de não aproximar animais grandes. O mistério ainda precisa funcionar por comparação de sinais. Oferecer pausa e retorno da câmera sem exigir olhar para baixo durante mar agitado.

**D · Como validar.** Pedir uma hipótese inicial e outra após a segunda passagem. Registrar quais indícios mudaram a resposta e se a pessoa entende o que continua incerto. Medir quantas investigações foram retomadas voluntariamente, quantas foram abandonadas por desconforto e quantas por não compreender o visor. Se toda mancha escura é interpretada como ameaça letal, incluir mais descobertas tranquilas. Se todos esperam um marcador automático, melhorar a leitura do instrumento antes de aumentar recompensas.

**NF** Não foram medidos alcance do sonar do barco do projeto, turbidez por bioma, limiar individual de medo, incidência de enjoo ou tempo ideal até uma revelação. A documentação oceanográfica estabelece limites de plausibilidade. As cenas e durações continuam sujeitas a testes.

## Fontes e limites de consulta

[1] NOAA Ocean Service. Penetração de luz na água.  
https://oceanservice.noaa.gov/facts/light_travel.html

[2] NOAA Ocean Exploration. Bioluminescência pelágica.  
https://oceanexplorer.noaa.gov/ocean-fact/bioluminescence/

[3] NOAA Ocean Service. Velocidade e propagação do som.  
https://oceanservice.noaa.gov/facts/sound.html

[4] National Weather Service. Visibilidade e nevoeiro marítimo.  
https://www.weather.gov/safety/fog-boating

[5] GDC Vault. The Design of Subnautica. Escopo da palestra segundo resumo público.  
https://gdcvault.com/play/1026273/The-Design-of-Subnautica

[6] NOAA Ocean Service. Diferença entre sonar ativo e passivo.  
https://oceanservice.noaa.gov/facts/sonar.html

[7] NOAA Ocean Exploration. Varredura lateral e sombra acústica.  
https://oceanexplorer.noaa.gov/technology/sonar-side-scan/

[8] NOAA PMEL. Exemplos de sons de baleia-azul e velocidade de reprodução.  
https://www.pmel.noaa.gov/acoustics/whales/sounds/sounds_whales_blue.html

[9] NOAA Monitor National Marine Sanctuary. Histórico e ficha do USS Monitor.  
https://monitor.noaa.gov/shipwrecks/uss_monitor.html

[10] NOAA. Exploração visual do USS Monitor, referência de profundidade.  
https://sanctuaries.noaa.gov/vr/monitor/

[11] BOEM. Deepwater Shipwrecks, exemplos de investigação remota.  
https://www.boem.gov/environment/deepwater-shipwrecks
