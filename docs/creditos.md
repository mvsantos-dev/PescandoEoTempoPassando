# Créditos do mapa

O mapa da Baía de Paranaguá foi montado com dados abertos. Nada veio de cartas náuticas da Marinha nem do Google Maps.
O mapa do jogo não serve para navegar: as distâncias são cinco vezes menores e as profundidades são estimadas.

| O quê | Fonte | Licença |
|---|---|---|
| Costa, ilhas, rios, planícies de maré, ruas, porto, boias e igrejas | [OpenStreetMap](https://www.openstreetmap.org/copyright), baixado em dezembro de 2026 | © OpenStreetMap contributors, ODbL 1.0 |
| Mangue | União do OpenStreetMap com o [Global Mangrove Watch v3, ano 2020](https://doi.org/10.5281/zenodo.6894273) (Bunting e outros, 2022) | CC BY 4.0 |
| Altura da serra, dos morros e das copas | [Copernicus DEM GLO-30](https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model) | Licença Copernicus, aviso abaixo |
| Maré, corrente, média e máxima do fundo, peixes por região | Tabelas de `docs/baia-mapa.md` | Pesquisa do projeto |

Aviso exigido pela Copernicus: "produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved".

## Licença da pasta `baia/`

As imagens da pasta `baia/` são um banco de dados derivado do OpenStreetMap. Elas ficam sob a [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/): quem usar ou mudar esses dados precisa manter o crédito e a mesma licença.

## O que é medido e o que é estimado

- Medido, vindo das fontes: contorno, posição e direção de tudo, altura dos morros, mangue, posição das boias de canal.
- Estimado: o fundo ponto a ponto. Ele respeita a média e a máxima de cada setor e o traçado do canal entre as boias, mas ninguém sondou aqui.
- Estimado: o desenho da corrente. Ele sai da conta do volume de água que entra e sai em cada trecho, ajustada às velocidades publicadas.
- Ajuste do jogo: distância e corrente em 1/5, altura dos morros em 60% (com a distância encolhida, a altura inteira viraria agulha), cor da água, pontos de pesca, posição dos navios, guindastes e casas.
