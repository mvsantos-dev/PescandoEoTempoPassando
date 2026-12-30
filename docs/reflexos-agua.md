# Reflexos da água no Three.js para pesca em primeira pessoa

Pesquisa técnica para complementar oceano_mundial_v2.md. Leitura independente, sem código. O objetivo é conseguir ler a água junto à linha, ver o casco recortado no porto e sentir a escala do oceano quando uma onda encobre o céu.

**Legenda** · T indica documentação, teoria ou inspeção do código oficial. E indica cálculo com hipóteses declaradas. D indica proposta para o jogo. NF indica ausência de medição ou confirmação. As referências numeradas têm URLs completas no fim.

**Limite da análise** · NF para versão instalada, renderizador, material atual da água, plataforma, custo de GPU e imagens do jogo. A consulta usa a documentação pública e o ramo master disponível na pesquisa. Esse ramo muda. Conferir a revisão local antes de assumir que um parâmetro ou uma fórmula também existe nela. Este documento não contém medições do projeto.

## Decisão principal

**D** Manter três responsabilidades bem definidas. A geometria determina quais partes da onda tapam o horizonte. A direção local da superfície determina qual parte do céu vemos em cada trecho. O reflexo de proximidade devolve os objetos que dão escala, como a amurada, uma boia e o cais. Quando duas técnicas enxergam o mesmo objeto, escolher a contribuição mais confiável ou interpolar entre elas. Somar cópias inteiras cria luz em excesso.

Para o primeiro teste, usar uma única cena com barco, píer, poste aceso, boia vermelha, céu com nuvens de contraste forte e uma isca clara. Poder alternar calmaria e ondulação mantendo a posição do Sol. Começar com exposição fixa e sem brilho de pós-processamento. Essa cena separa problemas de reflexão, iluminação, profundidade e composição.

## 1. O que o Three.js já oferece

|T · Recurso|O que foi verificado|Consequência para o jogo|
|---|---|---|
|Water com WebGLRenderer [1–2]|Efeito de água plana refletiva. A implementação consultada renderiza a cena com câmera espelhada e amostra essa imagem com distorção. A resolução padrão é 512 × 512 pixels. distortionScale padrão de 20, parâmetro do efeito.|Bom controle de comparação no porto. Aumentar a resolução melhora a definição disponível. Não corrige uma crista que deveria ocultar o píer.|
|WaterMesh com WebGPURenderer [3–4]|Também parte de água plana. Usa um reflector. A escala de resolução padrão é 0,5 e a escala de distorção padrão é 20.|O valor de resolução representa uma proporção. Não equivale a definir 512 pixels. Não há razão demonstrada para migrar o projeto apenas por esse efeito.|
|ReflectorNode [5]|Refletor associado a um objeto. Permite ajustar resolução e reflexões entre refletores. O padrão do nó isolado é escala 1.|Evitar reflexos recursivos sem benefício visível entre água, vidros e superfícies do barco. O padrão da classe isolada difere do WaterMesh.|
|Scene e PMREMGenerator [6–7]|O cenário visível e a iluminação de ambiente têm funções distintas. PMREM pré-filtra a radiância de ambiente para diferentes rugosidades usando GGX.|Útil para o céu refletido pelo oceano. Um material personalizado precisa consumir essa informação. A existência de um céu visível não garante que a água o usa.|
|SSRNode [8]|O efeito em espaço de tela usa cor, profundidade e normais. A revisão consultada expõe distância máxima, espessura, escala de resolução e opções de rugosidade.|Permite recuperar detalhes próximos quando os dados necessários existem na tela. É uma etapa opcional. Verificar a compatibilidade da revisão instalada.|

### O detalhe que evita ajustes inúteis

**T** Na revisão consultada, Water e WaterMesh já calculam uma aproximação de Fresnel com refletância frontal de 0,02 e expoente 5 [2,4]. Ambos combinam a imagem espelhada com uma contribuição especular do Sol. No Water, a distorção também leva em conta a distância ao observador [2]. Antes de adicionar outra camada de Fresnel, verificar se a mistura atual já a contém. Aplicar o mesmo peso duas vezes pode apagar o reflexo.

**D** Se a imagem do cais aparece corretamente na captura espelhada e fica irreconhecível na superfície, reduzir temporariamente a distorção a zero. Se a captura já está errada, verificar câmera, plano de corte, objetos excluídos e sincronização. Uma captura borrada e uma captura deslocada têm causas distintas.

### O que inspecionar no projeto antes de decidir

- Identificar a revisão do Three.js e a origem dos complementos. Registrar se há alterações locais em Water, WaterMesh ou material próprio.
- Verificar se a onda grande desloca vértices ou só altera a iluminação. Observar a silhueta contra o céu.
- Identificar de onde vêm o céu, o disco solar, o brilho especular e as luzes locais. Desligar cada contribuição isoladamente.
- Ver separadamente as imagens de cor linear, captura planar, profundidade, normais, espuma e resultado final. Verificar se representam o mesmo instante da simulação.
- Confirmar se o cenário é renderizado uma vez extra para o espelho inteiro ou repetidamente por pedaço do oceano. Em Water o trabalho de câmera está ligado ao objeto refletor [2].

## 2. Fresnel explicado do ponto de vista do pescador

**T** Um raio olhando quase perpendicularmente para a água pode receber muita luz vinda de dentro dela. Olhando rente ao mar, a superfície reflete muito mais. O ângulo é medido em relação à normal local, perpendicular à pequena região observada. A inclinação de uma onda modifica esse ângulo mesmo com a câmera parada [9].

**E** Interface lisa entre ar de índice adotado 1,000 e água de índice 1,333 [9]. A refletância frontal é o quadrado de (1,333 − 1)/(1,333 + 1). A coluna exata usa Snell e a média das duas polarizações de Fresnel. A aproximação usa 0,02 + 0,98 × (1 − cos θ)⁵, conforme [2,4]. Percentuais de energia na interface, sem correção do monitor.

|Ângulo desde a normal|Fresnel exato|Aproximação consultada|
|---:|---:|---:|
|0°|2,04%|2,00%|
|30°|2,14%|2,00%|
|60°|5,97%|5,06%|
|75°|21,24%|23,92%|
|85°|58,35%|64,12%|
|89°|89,63%|91,74%|

**E** Supondo superfície horizontal e olhos a 1,5 m acima dela, a distância horizontal até o ponto observado é 1,5 m × tan θ. A 60° são 2,60 m. A 85° são 17,15 m. Só a mudança de direção já explica boa parte do contraste entre a água ao lado da vara e uma faixa adiante do barco. A altura de câmera é hipótese para teste. Ondas inclinadas invalidam essa conversão simples.

**D** Não transformar os percentuais em opacidade. Mesmo uma fração pequena da luz do Sol pode dominar a imagem. A parte que entra na água pode ser absorvida ou espalhada antes de retornar aos olhos. Para o anzol desaparecer de forma convincente, avaliar separadamente o reflexo superficial, o comprimento do caminho submerso e a turbidez. A cor da água profunda pode mudar sem alterar a refletância frontal.

## 3. Qual reflexo usar em cada situação

|D · Situação|Fonte principal|Complemento|Falha a vigiar|
|---|---|---|---|
|Marina abrigada|Captura planar do cais, barcos e luzes.|Normais pequenas e céu consistente com a captura.|Duplicar o céu já incluído no espelho.|
|Costado em primeira pessoa|Captura local válida ou detalhe em espaço de tela.|Ambiente para amostras ausentes.|A vara duplicada, o interior seco ou o braço do jogador aparecem indevidamente na água.|
|Mar aberto sem objetos próximos|Céu direcional filtrado por rugosidade e inclinação real da onda.|Brilho direto do Sol, quando não estiver duplicado.|Uma faixa brilhante fixa no centro da tela.|
|Encosta de onda grande|Geometria deslocada, normal correspondente e visibilidade local.|Traçado contra profundidade quando disponível, ambiente nos trechos válidos.|Uma ilha espelhada sobre a face que deveria refletir outra parte da onda.|
|Porto à noite|Imagem refletida de luminárias visíveis e iluminação especular das fontes reais.|Micro-ondas fragmentando os rastros.|Faixas verticais pintadas na tela e reflexos de postes atravessando o barco.|
|Tempestade|Céu local, áreas sombreadas, spray, espuma e ocultação por cristas.|Clarões sincronizados com nuvens e convés.|A água continua azul de meio-dia enquanto o mundo escureceu.|
|Baleia saltando|Silhueta refletida durante a fase aérea quando a projeção é confiável.|Contato, sombra, spray e perda gradual da imagem na espuma.|Baleia inteira refletida depois de submergir.|

### Reflexão planar

**T/D** O espelho plano resolve a visão refletida por um único plano. Pode incluir um prédio que saiu do enquadramento principal, pois existe outra câmera [2]. Quando a superfície é inclinada e curva, deslocar a leitura da imagem plana aproxima a distorção, mas não recupera objetos que a câmera espelhada jamais viu. Aumentar o deslocamento também alonga pixels na borda da imagem.

No cais, alinhar o plano de reflexão com o nível médio instantâneo da água. Se o barco balança, a câmera acompanha os olhos. O plano médio não deve inclinar junto com o convés. Se a maré muda, a referência vertical muda com ela. Verificar se a câmera refletida inclui o modelo externo do barco e exclui elementos desenhados só para a primeira pessoa. A mão que o jogador vê pode estar em escala diferente da mão do modelo externo.

### Ambiente filtrado

**T/D** Um ambiente direcional descreve a luz que chega de longe [6–7]. Funciona bem para céu, nuvens distantes e horizonte. Quando o barco se desloca ao lado de um píer, o ângulo e a distância do píer mudam rapidamente. Um único mapa distante não acompanha essa paralaxe. Evitar gravar uma segunda cópia fixa do barco ou do píer no céu usado em toda a região.

Manter a rotação do ambiente coerente com o céu visível. Girar a câmera sem mover o mundo não deve girar as nuvens em torno do barco. Se a captura de ambiente é atualizada com pouca frequência, tratar o clarão de um raio como iluminação dinâmica. Caso contrário o trovão pode chegar quando ainda aparece no mar a iluminação do relâmpago anterior.

### Reflexões em espaço de tela

**T/D** SSR procura, nos dados renderizados, onde uma direção refletida encontra outra superfície [8]. Ao virar a cabeça, a informação de um poste fora da tela desaparece. Reduzir a confiança perto das bordas, em falhas de profundidade e em projeções inválidas. Fazer uma transição para outra fonte disponível. Preto puro representa ausência de luz e é uma escolha ruim para representar uma busca sem resultado.

No SSRNode documentado [8], verificar se o caminho escolhido inclui dielétricos. A água é dielétrica. A opção de refletir dielétricos no caminho não estocástico merece atenção. Verificar também se o material da água fornece profundidade e normal corretas ao efeito, em especial quando é transparente. Uma normal em coordenadas de mundo interpretada como normal de câmera faz o reflexo girar com a cabeça.

**D** Em caso de buracos junto à linha ou à boia, investigar primeiro espessura de interseção, informação de profundidade e resolução. Aumentar demais a espessura favorece reflexos falsos através de objetos finos. Não prometer que a linha individual será sempre visível no reflexo. Na distância em que ocupa menos de um pixel, priorizar a linha real.

## 4. A onda precisa refletir a própria inclinação

**T** A divisão entre ondulação geométrica e pequenas rugas de iluminação está descrita em GPU Gems [10]. A reflexão ideal segue a direção incidente espelhada em torno da normal. Se a normal gira em um plano por 5°, a direção refletida pode girar 10° nesse mesmo plano, mantendo fixo o raio incidente [9]. Pequenos erros na orientação já deslocam bastante um reflexo.

|D · Escala|O que precisa existir|Teste de falha|
|---|---|---|
|Grande|Elevação e inclinação compatíveis com a forma que move o barco.|Pausar no vale. Uma crista entre o observador e o Sol deve afetar a visibilidade direta do Sol.|
|Intermediária|Normais seguindo cristas menores e direção do vento.|Rodar a câmera. O brilho deve se reorganizar por faceta sem girar o padrão de vento.|
|Pequena|Rugas de alta frequência com filtragem à distância.|Viajar em direção ao pôr do sol. Procurar pontos brancos piscando quadro a quadro.|

**D** Em superfície deslocada também na horizontal, calcular a orientação a partir da superfície final ou de suas tangentes completas. Uma inclinação derivada apenas da altura original pode não acompanhar o trecho mais íngreme. Manter a posição do reflexo, a linha de contato do casco e o sistema de flutuação na mesma fase de ondas. A simulação de flutuação pode ignorar rugas minúsculas.

**D** Numa crista grande, um raio refletido pode encontrar água antes do céu. Se o projeto só conhece o céu, haverá vazamento de luz em vales. Testar oclusão local pela superfície ou por profundidade disponível. Ao falhar, diminuir a confiança na luz direta bloqueada. Uma redução global da intensidade deixa as encostas corretamente iluminadas escuras demais.

**D** Distância e vento têm efeitos diferentes. Ao longe, detalhes menores que o pixel precisam virar uma distribuição de brilho mais larga e estável. Aumentar o vento altera o conjunto de inclinações da superfície. Usar uma textura de ruído deslizando na tela faz ambos parecerem sujeira na lente. Avaliar a filtragem com a câmera em movimento [7,10].

## 5. Sol, Lua, porto e raios

### Pôr do sol

**D** Testar três imagens com a mesma exposição. Primeiro, apenas o disco solar no ambiente. Depois, apenas o brilho especular direto sobre a água. Por último, as duas contribuições juntas. Se o último teste cria dois sóis, conferir a direção da luz, a rotação do mapa e a presença do disco dentro da captura. Se cria um só Sol estourado, procurar contagem dupla da energia antes de reduzir a exposição do mundo inteiro.

A faixa de luz deve pertencer às facetas que refletem a fonte até os olhos. Conforme a câmera se desloca, mudam os pontos que atendem à condição. Uma faixa desenhada no fundo do mar permanece presa ao lugar errado. Ao esconder o disco atrás de uma ilha, distinguir o brilho direto bloqueado do céu ainda iluminado.

### Noite no porto

**D** Começar com um poste âmbar, outro branco e uma boia vermelha piscando. Um ponto de luz pode iluminar superfícies sem fornecer uma lâmpada visível para a câmera de reflexão. Verificar a existência da parte emissiva da luminária. Da mesma forma, um objeto visualmente luminoso pode não iluminar o casco no método escolhido. Checar os dois resultados separadamente.

A boia sobe e desce, a luz pisca e o rastro se rompe em facetas. A imagem refletida acompanha a emissão no mesmo quadro da simulação. Quando o jogador vira a cabeça, o poste pode sair da visão direta e continuar visível na água. Essa é a melhor cena para descobrir dependência excessiva de SSR.

### Lua, relâmpago e água aerada

**D** Testar uma noite sem Lua, outra com Lua baixa e outra encoberta. Se a mesma faixa permanece nas três, ela provavelmente não depende da fonte. Em relâmpagos, sincronizar nuvens, água e convés. Deixar o atraso acústico para o sistema de som. Oferecer redução de flashes para conforto visual.

Espuma densa deve reduzir a leitura do objeto refletido. Na borda, abrir clareiras irregulares entre bolhas. Após o impacto de uma baleia, a imagem aérea desaparece com a submersão, enquanto a espuma pode continuar clara. Não congelar a última reflexão dentro da mancha.

## 6. Cor, exposição e materiais

**T** O manual do Three.js orienta realizar iluminação em espaço linear e identificar texturas de cor conforme sua codificação. Mapas de normais são dados, sem transformação de cor. OutputPass aplica mapeamento tonal e conversão de saída na cadeia compatível de pós-processamento [11–12]. A abordagem concreta depende do renderizador.

|Sintoma|D · Hipótese a testar primeiro|
|---|---|
|Água leitosa e céu desbotado|Conversão de saída duplicada, névoa aplicada duas vezes ou soma de duas capturas completas.|
|Reflexo escuro mesmo a ângulo rasante|Captura já comprimida antes da composição, Fresnel duplicado ou normal invertida.|
|Ondas parecem plástico azul|Cor de base dominante, normais repetidas e reflexão pouco dependente da orientação.|
|Água parece metal|Refletância frontal excessiva ou perda de luz proveniente da coluna d’água. Se usar material físico, verificar metalicidade e índice [13].|
|Só o reflexo está esbranquiçado|Comparar captura linear e resultado final. Checar se o alvo intermediário preserva valores luminosos necessários antes da saída.|
|O brilho pulsa quando o jogador olha para baixo|Fixar exposição e comparar. A medição automática pode estar reagindo à entrada e saída do céu.|
|O píer parece ondular violentamente junto à câmera|Separar distorção de textura, inclinação geométrica real e deslocamento da câmera.|
|Linha clara ao redor do casco|Inspecionar amostras deslocadas que atravessam o contorno, profundidade e recorte da câmera espelhada.|

**D** Uma superfície física genérica com índice próximo de 1,333 pode servir como comparação óptica. O valor não substitui a geometria, os reflexos locais ou a absorção em profundidade. Os parâmetros de MeshPhysicalMaterial não têm efeito garantido no material próprio de Water [2,13].

## 7. Quanto custa e como comparar

**E** Cenário de 1920 × 1080 pixels efetivos, proporção preservada para alvos escalados. Contagens calculadas por largura × altura. O alvo quadrado é a referência padrão do Water [1]. As outras escalas são propostas de teste, com a escala 0,5 documentada para WaterMesh [3]. São pixels por imagem, não tempos medidos.

|Alvo de teste|Pixels por atualização|Proporção da tela|
|---|---:|---:|
|512 × 512|262.144|12,64%|
|960 × 540|518.400|25,00%|
|1440 × 810|1.166.400|56,25%|
|1920 × 1080|2.073.600|100,00%|

**E** Dobrar largura e altura quadruplica os pixels. O custo de desenhar a geometria, preparar chamadas e processar sombras não segue necessariamente essa proporção. O alvo quadrado e o retangular distribuem amostras de maneira diferente. Não interpretar a tabela como ganho de FPS. Para uma meta proposta de 60 quadros/s há 16,67 ms por quadro completo. Para 30 quadros/s há 33,33 ms. Cálculo de 1.000 ms dividido pela frequência.

**D · Protocolo reproduzível.** Repetir o mesmo percurso de 60 s após aquecimento, com 3 repetições por configuração. Fixar resolução efetiva, densidade de pixels, clima, exposição, trajetória e posição inicial das ondas. Anotar navegador, GPU, versão, renderizador e os tempos mediano e de percentil 95 em ms. Medir GPU separadamente quando possível. Se só houver intervalo entre quadros, identificá-lo como tal. Registrar custo no porto e em mar aberto.

|Teste D|Mudança isolada|Pergunta que decide se vale manter|
|---|---|---|
|A|Geometria, luz e ambiente, sem espelho local.|O mar aberto já tem forma, horizonte estável e brilho convincente?|
|B|Adicionar captura planar econômica.|A proximidade do casco e do cais melhora de forma perceptível?|
|C|Subir apenas resolução do espelho.|A leitura dos postes melhora durante o movimento ou só na imagem parada?|
|D|Adicionar SSR onde houver suporte.|A recuperação de detalhes resolve mais falhas do que as criadas nas bordas?|
|E|Ativar espuma, chuva e pós-processamento.|O benefício anterior continua visível no pior trecho de tempestade?|

**D** Se faltar desempenho, retirar primeiro objetos irrelevantes da captura e reflexões recursivas. Em mar aberto sem alvos próximos, dispensar a câmera extra se a comparação visual permitir. Reduzir resolução antes de reduzir frequência quando a câmera balança muito. Uma captura atrasada treme contra o casco. Transições entre níveis devem evitar que o cais surja instantaneamente na água.

## 8. Critérios para dar a melhoria por concluída

- Ao olhar da isca para o horizonte, muda a razão entre visão submersa e reflexo, sem uma linha artificial de transição.
- Quando a embarcação balança parada, o píer continua preso ao mundo, enquanto o reflexo se fragmenta com a superfície.
- Ao olhar para trás, a orientação do céu continua coerente com o brilho das ondas.
- Quando uma crista esconde outra embarcação, o reflexo não desenha o barco inteiro por cima da crista.
- A água reflete a luminosidade apropriada ao tempo presente durante transições entre céu limpo, tempestade e noite.
- Ao deslizar a câmera junto à borda, não aparecem cópias da interface, do modelo de braços nem um interior seco projetado na água.
- A versão econômica mantém silhueta, reflexo angular, linha de pesca legível e direção do Sol.
- Uma comparação em vídeo e uma tabela de tempos sustentam qualquer afirmação de melhora de desempenho.

**Ordem recomendada** · Verificar cores e fontes de luz. Corrigir as normais da ondulação. Validar a captura local em água calma. Testar o céu em mar aberto. Resolver a ocultação pelas grandes cristas. Só então avaliar SSR e acabamento de brilho. Essa ordem é uma hipótese de trabalho para um projeto ainda não inspecionado.

## Fontes primárias e documentação

[1] Three.js, Water, compatibilidade e parâmetros de resolução.  
https://threejs.org/docs/pages/Water.html

[2] Three.js, implementação oficial de Water, câmera espelhada, distorção, Sol e refletância. Ramo móvel master.  
https://github.com/mrdoob/three.js/blob/master/examples/jsm/objects/Water.js

[3] Three.js, WaterMesh, compatibilidade e resolução relativa.  
https://threejs.org/docs/pages/WaterMesh.html

[4] Three.js, implementação oficial de WaterMesh, refletor e mistura de luz. Ramo móvel master.  
https://github.com/mrdoob/three.js/blob/master/examples/jsm/objects/WaterMesh.js

[5] Three.js, ReflectorNode.  
https://threejs.org/docs/pages/ReflectorNode.html

[6] Three.js, Scene, diferença entre ambiente e fundo.  
https://threejs.org/docs/pages/Scene.html

[7] Three.js, PMREMGenerator e filtragem de ambiente.  
https://threejs.org/docs/pages/PMREMGenerator.html

[8] Three.js, SSRNode, entradas e limites do efeito.  
https://threejs.org/docs/pages/SSRNode.html

[9] Pharr, Jakob e Humphreys, Physically Based Rendering. Reflexão especular, transmissão e Fresnel.  
https://pbr-book.org/3ed-2018/Reflection_Models/Specular_Reflection_and_Transmission

[10] Mark Finch, GPU Gems, capítulo sobre geometria e normais da água.  
https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models

[11] Three.js, manual de gerenciamento de cores.  
https://threejs.org/manual/pages/color-management.html

[12] Three.js, OutputPass.  
https://threejs.org/docs/pages/OutputPass.html

[13] Three.js, MeshPhysicalMaterial, índice de refração e refletividade.  
https://threejs.org/docs/pages/MeshPhysicalMaterial.html
