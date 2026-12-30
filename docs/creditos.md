# Créditos do mapa

O mapa da Baía de Paranaguá, de Antonina ao mar da Galheta e de Guaraqueçaba ao Pontal do Sul, foi montado com dados abertos. Nada veio de cartas náuticas da Marinha nem do Google Maps.
O mapa do jogo não serve para navegar: as distâncias são cinco vezes menores e as profundidades são estimadas.

| O quê | Fonte | Licença |
|---|---|---|
| Costa, ilhas, rios, planícies de maré, praias, rochas, ruas, prédios, porto, boias, igrejas, trapiches, farol, muralha da Fortaleza e fundeadouros | [OpenStreetMap](https://www.openstreetmap.org/copyright), baixado em dezembro de 2026 | © OpenStreetMap contributors, ODbL 1.0 |
| Mangue | União do OpenStreetMap com o [Global Mangrove Watch v3, ano 2020](https://doi.org/10.5281/zenodo.6894273) (Bunting e outros, 2022) | CC BY 4.0 |
| Altura da serra, dos morros e das copas | [Copernicus DEM GLO-30](https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model) | Licença Copernicus, aviso abaixo |
| Maré, corrente, média e máxima do fundo, peixes por região | Tabelas de `docs/baia-mapa.md` | Pesquisa do projeto |

Aviso exigido pela Copernicus: "produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved".

## Licença da pasta `baia/`

As imagens da pasta `baia/` são um banco de dados derivado do OpenStreetMap. Elas ficam sob a [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/): quem usar ou mudar esses dados precisa manter o crédito e a mesma licença.

A imagem `docs/baia-inteira.png` mostra o mapa do jogo ao lado do contorno do OpenStreetMap, na mesma escala.

## O que é medido e o que é estimado

- Medido, vindo das fontes: contorno, posição e direção de tudo, altura dos morros, mangue, posição das boias de canal, das igrejas, do trapiche de Antonina, do Farol das Conchas, da muralha da Fortaleza e dos trapiches das vilas.
- Estimado: o fundo ponto a ponto. Ele respeita a média e a máxima dos setores publicados (Antonina, Paranaguá e Galheta) e o traçado do canal entre as boias, mas ninguém sondou aqui.
- Estimado, sem número publicado que a pesquisa tenha achado: a profundidade média de Laranjeiras e Guaraqueçaba (3,5 m), do mar aberto (12 m), do canal pequeno até o trapiche de Antonina (3 m) e do berço da Ponta do Félix (8 m).
- Estimado: a faixa de areia de mar aberto em Superagui e na Ilha das Peças, que o OpenStreetMap não desenha inteira.
- Estimado: o desenho da corrente. Ele sai da conta do volume de água que entra e sai em cada trecho, ajustada às velocidades publicadas para o porto, a Galheta e a Ilha do Mel. O valor do Superagui não tem fonte.
- Ajuste do jogo: distância e corrente em 1/5, altura dos morros em 60% (com a distância encolhida, a altura inteira viraria agulha), cor da água, pontos de pesca, posição dos navios, guindastes e casas.
- Ajuste do jogo nas construções: a forma de cada igreja, casa, armazém e trapiche é desenho nosso, não retrato. A muralha da Fortaleza tem o contorno do OpenStreetMap com menos da metade do tamanho, para caber na ilha encolhida. A altura e o ritmo da luz do Farol das Conchas também são ajuste.
