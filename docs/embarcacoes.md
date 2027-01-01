# Estudo: mais tipos de embarcação

Pedido: "Estude mais tipos de embarcações para evoluir". Isto é o estudo. Dele saíram dois barcos que já estão no jogo: a canoa caiçara e a lancha oceânica (`docs/pesca-parte-2/barcos.md`). Os outros continuam como ideia.

Como ler os números: **lido** quer dizer que o documento foi aberto e o número está nele. **Busca** quer dizer que veio do resumo de uma busca e ainda precisa ser conferido. **Ajuste** é escolha nossa para o jogo.

## O que o jogo tem hoje

| Barco | Comprimento x boca | Preço | O que abre |
|---|---|---|---|
| Barco a remo | 4,2 x 1,4 m | grátis | baía, manguezal, lago |
| Voadeira | 5,4 x 1,6 m | 900 | rio, costa |
| Lancha | 7,6 x 2,4 m | 2.600 | recife |
| Traineira | 13,9 x 4,3 m | 7.500 | alto-mar e regiões distantes |
| Navio de pesquisa | 37,5 x 9,2 m | 16.000 | fossa |

Três problemas aparecem quando se olha a lista inteira:

1. **Acaba cedo.** Na simulação de `testes/economia.js`, um jogador mediano compra o último barco perto de 5 horas de jogo.
2. **É uma escada só.** Cada barco substitui o anterior. Fora voltar ao bote no manguezal, não há motivo para escolher.
3. **O barco novo muda o lugar, não a pescaria.** Do bote ao navio, a pessoa lança, espera e briga do mesmo jeito.

## A regra para um barco entrar

Um barco novo só vale se trouxer **uma pescaria que os outros não fazem**. Mais velocidade e mais espaço não bastam. Barco de marca ou modelo real não entra: só o tipo.

## Os candidatos

| Barco | Medidas de verdade | De onde veio | O que faz de diferente | Preço (ajuste) |
|---|---|---|---|---|
| **Canoa caiçara** | 6 a 10 m, a remo ou 11 a 18 hp. A boca é o comprimento dividido por 7,5 | lido: FURG e dossiê do NUPAUB | Silêncio e pouco calado. Entra no mangue na maré cheia. O peso da pessoa decide se ela fica em pé | 350 |
| **Baleeira catarinense** | 7 a 11 m, 11 a 115 hp | lido: FURG | Duas proas, passa a arrebentação de frente e de ré. Leva quatro covos em vez de um | 1.700 |
| **Barco a vela** | jangada: 4 a 7,5 m, 2 a 3 pessoas. Linheiro a vela: 17 a 20 m | lido: FURG e ABERGO | Sem motor e sem combustível. O vento vira parte da viagem e o peixe não se assusta | 1.200 |
| **Catamarã** | 11,7 x 6,8 m num modelo comum de passeio | busca | Dois cascos: inclina pouco e tem convés largo. Janela no fundo para ver a vida marinha | 5.000 |
| **Lancha oceânica** | 14,5 x 5,0 m, calado 1,2 m, dois motores de 838 a 1.136 hp, cruzeiro de 37 nós | lido, em página de venda | **Corrico**: pescar andando, com várias linhas abertas na popa. Torre e cadeira para a briga | 11.000 |
| **Atuneiro de vara e isca viva** | 30 m, 470 hp. Quatro tanques, 58 mil litros somados, em outro barco da frota | lido: FURG e FACIMAR | **Cardume fervendo**: isca viva e jato de água na superfície, vara sem carretel, um peixe atrás do outro | 13.000 |
| **Bote inflável** | 5,85 x 2,48 m, 260 kg, 90 a 115 hp | lido, na ficha do fabricante | Vai pendurado no navio. Desce para chegar perto do gelo, da pedra e da baleia sem levar o navio | 1.800, só com o navio |

### Os que ficam de fora, e por quê

- **Espinheleiro** (14 a 37 m em Santa Catarina, média de 21 m, lido no TAMAR). O estudo existe por causa das tartarugas presas no espinhel. Pode aparecer como barco de passagem, não como barco da pessoa.
- **Arrasteiro.** É rede no fundo, não é pesca de vara.
- **Panga** (5,8 a 8,5 m) e **lancha de console aberto** (perto de 7,7 m). Fazem o que a Voadeira e a Lancha já fazem.
- **Caiaque.** Repete a canoa, que combina mais com o Paraná.

Observação: as traineiras de Itajaí medem de 19 a 32 m (lido). A nossa, de 13,9 m, está mais perto do barco de linha capixaba, de 12 a 15 m e 130 hp. Não atrapalha o jogo, mas o texto da loja não deve dizer que é uma traineira típica.

## O teste de bancada

Pus os candidatos na física que já existe (`casco.js`), numa cópia fora do jogo. Os pesos e o balanço são estimados. O teste responde se o barco fica em pé e como ele se comporta ao lado dos atuais.

"Firmeza" é a altura metacêntrica: quanto maior, mais o barco resiste a inclinar. Zero ou menos, ele vira.

| Barco | Calado | Firmeza | Balanço | Mar de 9 m/s: inclina em média / no pico |
|---|---|---|---|---|
| Barco a remo (hoje) | 0,12 m | 0,45 | 2,1 s | 6° / 19° |
| Lancha (hoje) | 0,31 m | 0,75 | 2,9 s | 6° / 15° |
| Traineira (hoje) | 0,81 m | 0,88 | 4,6 s | 2° / 5° |
| Canoa de 5 x 0,67 m | 0,15 m | negativa | vira | vira |
| Canoa de 7 x 0,93 m, sentado | 0,11 m | 0,31 | 1,7 s | não medido |
| Canoa de 8 x 1,07 m, em pé | 0,10 m | 0,39 | 2,2 s | não medido |
| Jangada de 5 x 1,6 m | 0,08 m | 2,60 | 1,0 s | 5° / 20° |
| Bote inflável | 0,11 m | 3,98 | 1,1 s | 4° / 18° |
| Baleeira de 9 m | 0,36 m | 0,97 | 2,2 s | 5° / 17° |
| Catamarã de 9 x 3,6 m | 0,73 m | 2,74 | 1,9 s | 4° / 15° |
| Lancha oceânica | 0,84 m | 1,79 | 3,2 s | 5° / 12° |
| Atuneiro de 30 m | 1,58 m | 2,56 | 4,0 s | 2° / 6° |

O que isso ensina:

- **A canoa precisa ter 8 m.** Com 5 ou 6 m, a pessoa em pé vira o barco. Com 8 x 1,07 m ela fica em pé, e andar 10 cm para o lado inclina 4°. O tamanho está dentro da faixa real de Santa Catarina.
- **O catamarã não fica parado.** Ele inclina pouco na água lisa, mas o balanço é curto e seco. É o que dizem as revistas de pesca. O texto da loja precisa contar isso.
- **O catamarã pede uma mudança em `casco.js`:** hoje o casco é um só. No teste foi preciso separar os pontos de empuxo em dois.
- A FAO ensina uma conta simples para barco pequeno: o balanço em segundos não deve passar da boca em metros (ou de 1,2 vez a boca, com pouca carga). O Navio passa na conta mais dura; a Traineira e a Lancha só na mais folgada. Barco a remo e Voadeira passam do limite, mas são abertos e leves, e a conta foi feita para barco de pesca carregado.

## A evolução proposta

O tronco continua igual, para ninguém perder o que tem. Os novos são galhos: abrem um jeito de pescar e nunca são obrigatórios.

```
Barco a remo ── Voadeira ── Lancha ── Traineira ── Navio de pesquisa
     │              │           │          │              │
  Canoa         Baleeira    Catamarã    Atuneiro     Bote inflável
  (silêncio)    (costa)     (olhar)     (cardume)    (gelo e baleia)
     │                          │
  Barco a vela              Lancha oceânica
  (vento)                   (corrico)
```

Cada galho combina com um dos caminhos que o jogo já tem: Atuneiro com a venda, Lancha oceânica com o esporte, Catamarã e Bote inflável com a observação, Canoa, Baleeira e Barco a vela com a exploração.

**Melhorar o barco que já se tem.** Boa parte da vontade de evoluir cabe aqui, e custa menos que um barco novo. Cada barco ganharia três encaixes: motor (menos barulho ou menos consumo), convés (mais covos, tanque de isca viva, toldo) e casco (quilha que tira balanço). Nenhum pode dar peixe melhor.

## O que muda no código

- **O save aguenta.** `S.boat` e `S.boats` guardam o número do barco. Os novos entram do 5 em diante, e a loja ganha uma ordem à parte, como `VIDA.ORDEM` faz com os lugares. Nunca mudar os números de 0 a 4.
- **Primeiro, arrumar a casa.** Hoje cerca de 50 trechos perguntam "o barco é maior que 2?" e onze listas têm cinco posições fixas. Com um barco 5 pequeno, as duas coisas erram. Cada barco precisa de uma ficha (porte, remo ou motor, calado, silêncio, convés, cabine), e o código passa a perguntar à ficha. Com só os cinco de hoje, nada pode mudar no jogo: é isso que o teste confere.
- **Cada barco novo pede:** medidas em `B3`, peso em `casco.js`, malha em `boatMesh`, desenho da vista de lado em `barcos.js`, som do motor, lugares das coisas e postos em `bordo.js`, consumo em `economia.js` e uma volta nos testes `barco`, `bordo` e `economia`.
- **A TV aguenta?** Só o barco em uso fica na tela, então mais barcos na loja não pesam. O Atuneiro é o que mais preocupa, pelo tamanho e pelo cardume em volta.

## Por onde começar

| Ordem | O quê | Tamanho | Por quê |
|---|---|---|---|
| 1 | Ficha por barco, sem nada novo na tela | médio | Sem ela, qualquer barco novo quebra os outros |
| 2 | Canoa caiçara | pequeno | Usa o remo que já existe, é do Paraná e dá motivo para voltar à baía |
| 3 | Lancha oceânica, com corrico | grande | É a pescaria que mais muda o jogo |
| 4 | Atuneiro, com cardume | grande | Momento mais intenso, e o acontecimento do cardume já existe |
| 5 | Baleeira | médio | Preenche o vazio entre 900 e 2.600 moedas |
| 6 | Bote inflável | grande | Precisa de dois barcos no mundo ao mesmo tempo |
| 7 | Barco a vela | grande | Vela é uma força nova no casco e um jeito novo de andar |
| 8 | Catamarã | médio | O que menos muda a pescaria |

**Recomendação:** 1, 2 e 3 numa primeira leva.

## O que não foi achado

- Boca, calado e peso da baleeira, da canoa e do atuneiro: o catálogo da FURG só traz comprimento e potência.
- Medidas de voadeira de alumínio brasileira.
- Período de balanço medido em qualquer um deles.
- Os preços daqui são ajuste do jogo e ainda não passaram pela simulação de economia.

## Fontes

Lidas:
- FURG, *Catálogo dos aparelhos e embarcações de pesca marinha do Brasil*, capítulo de embarcações: <https://cienciasdomarbrasil.furg.br/images/livros/LivroCatalogoDosAparelhosDeEmbarcacoesDePesca.pdf>
- NUPAUB/USP, dossiê *O feitio da canoa caiçara de um só tronco*: <https://nupaub.fflch.usp.br/sites/nupaub.fflch.usp.br/files/DOSSI%C3%8A%20IPHAN%20V14.pdf>
- Schwingel e Occhialini, 2003, traineiras de Itajaí: <https://periodicos.univali.br/index.php/bjast/article/view/2542/1755>
- Campos e outros, 2002, tanques de isca viva em barco atuneiro: <https://periodicos.univali.br/index.php/bjast/article/view/2514/1742>
- TAMAR, espinhel em Santa Catarina, 2013: <https://www.tamar.org.br/publicacoes_html/pdf/2013/2013_Caracterizacao_de_pescarias_de_espinhel.pdf>
- ABERGO, jangadas de Ponta Negra: <https://app.periodikos.com.br/article/627d590aa953950648500a63/pdf/abergo-6-1-94.pdf>
- FAO, estabilidade de barcos pequenos de pesca: <https://www.fao.org/4/i0625e/i0625e.pdf>
- Oceana, pescarias do Brasil, vara e isca viva: <https://brasil.oceana.org/wp-content/uploads/sites/23/2023/07/Apendice-3-Pescarias_final.pdf>
- Ficha técnica de bote inflável de trabalho: <https://cdn.shopify.com/s/files/1/1078/5560/files/TDS_MK_5_HD.pdf>
- Lancha oceânica de 45 pés, página de venda: <https://www.yachtbuyer.com/en-us/hatteras/new/gt45x-flybridge>
- Panga: <https://en.wikipedia.org/wiki/Panga_(skiff)>

Só pelo resumo da busca:
- Catamarã de passeio: <https://en.wikipedia.org/wiki/Lagoon_40>
- Catamarã e casco único: <https://www.saltwatersportsman.com/?p=67165>
- Lancha de console aberto: <https://www.saltwatersportsman.com/?p=70387>
- Corrico e varas laterais: <https://www.sportfishingmag.com/boats/boating-skills/six-patterns-successful-offshore-trolling/>
