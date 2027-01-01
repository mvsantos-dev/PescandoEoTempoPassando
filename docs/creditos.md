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

# Créditos da missão da Fossa das Marianas

O desenho, o som e o texto da missão são nossos, feitos por código: nenhuma imagem, gravação ou modelo de fora foi copiado. Das fontes vieram números e fatos. O Tatuí e o Grilo são inventados, e o jogo não usa nome de empresa, de pessoa nem de submersível de verdade. A lista inteira, com o que foi lido por completo e o que só se leu no resumo, está na seção 13 de `docs/fossa-das-marianas.md`.

| O quê | Fonte |
|---|---|
| Fundura do poço do leste, 10.927 m. Há outras medidas: 10.925 ± 4 m (2019) e 10.935 ± 6 m (2021) | [Fundura nova, 2026](https://www.eurekalert.org/news-releases/1144369), [diário da expedição de 2019](https://fivedeeps.com/home/expedition/pacific/live/), [Greenaway e outros, 2021](https://repository.library.noaa.gov/view/noaa/33477/noaa_33477_DS1.pdf) |
| Inclinação da encosta | GEBCO Compilation Group, malha GEBCO 2020, pela [consulta pública](https://api.opentopodata.org/v1/gebco2020); [encostas das fossas, 2018](https://storre.stir.ac.uk/bitstream/1893/27792/1/1-s2.0-S0079661117302768-main.pdf) |
| Velocidade da descida, peso de lastro, tanque, ímã e motores | [Sistemas do submersível de 2012](https://deepseachallenge.com/the-sub/systems-and-technology/), [diário de 2012](https://deepseachallenge.com/expedition-journal/we-just-did-the-impossible/), [reportagem de 2013](https://www.nationalgeographic.com/magazine/article/125-deepsea-challenge-part-two), [folha técnica de um submersível de dois lugares](https://tritonsubs.com/wp-content/uploads/2019/10/ST_HadalManned.pdf) |
| O estalo perto do fundo, a fumaça de lama no pouso e a sonda que não achava o chão | [Mergulho de 1960](https://deepseachallenge.com/the-expedition/1960-dive/), [relato de quem desceu](https://www.scientificamerican.com/article/diving-deeper-than-any-human-ever-dove/) |
| O aparelho que ficou preso em 2019 e subiu | [Diário da expedição de 2019](https://fivedeeps.com/home/expedition/pacific/live/), [reportagem de 2020](https://www.newyorker.com/magazine/2020/05/18/thirty-six-thousand-feet-under-the-sea) |
| Demora da voz, cerca de 7 s para cada lado | [Roberts e outros, 2012](https://www.acoustics.asn.au/conference_proceedings/AAS2012/papers/p107.pdf) |
| Sons do fundo e temperatura | [Dziak e outros, 2017](https://tos.org/oceanography/assets/docs/30-2_dziak.pdf), [temperatura a 1.785 m, 2015](https://www.pmel.noaa.gov/pubs/PDF/dzia4367/dzia4367.pdf), [temperatura da água do fundo, 2018](https://www.nature.com/articles/s41598-018-30176-4) |
| Bichos do meio da água: camada de pontinhos, sifonóforo e Atolla | [Moyer e outros, 2025](https://www.frontiersin.org/articles/10.3389/fmars.2025.1556454/full), e a [tabela por fundura](https://frontiersin.figshare.com/articles/dataset/Data_Sheet_1_Investigating_faunal_diversity_and_abundance_in_the_Marianas_midwater_xlsx/30881681) |
| Xixarro | [FishBase](https://fishbase.se/summary/993) (sem uso comercial, como no resto do jogo), [tese da Universidade do Havaí](https://www.soest.hawaii.edu/pfrp/pdf/mcnaughton_opelu_thesis_master.pdf) |
| Lula de clarões, *Taningia danae* | [Kubodera e outros, 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2124471/) |
| Tubarão-dorminhoco | [Registro na baía de Suruga, 2021](https://www.cambridge.org/core/product/3B566B7ACB955C057C60BBA53C257F9C/core-reader) |
| Peixe-víbora | [Animal Diversity Web](https://animaldiversity.org/accounts/Chauliodus_sloani/), [NOAA](https://oceanexplorer.noaa.gov/?p=19443) |
| Água-viva fantasma e água-viva de coroa | [MBARI](https://www.mbari.org/?p=83344), [MBARI](https://www.mbari.org/?p=83348) |
| Lula-de-cotovelo | [Osterhage e outros, 2020](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0241066), [NOAA](https://oceanexplorer.noaa.gov/?p=5468), [Nautilus nas Marianas, 2026](https://nautiluslive.org/video/2026/07/29/magnificent-magnapinna-marianas) |
| Polvo-dumbo | [Jamieson e Vecchione, 2020](https://doi.org/10.1007/s00227-020-03701-1) (resumo), [Villanueva e outros, 1997](https://doi.org/10.1007/s002270050152) (resumo), [Nautilus nas Marianas, 2026](https://nautiluslive.org/video/2026/07/17/abyssal-plain-animals-meet-rov-little-hercules) |
| Pepino que nada | [Registro em Java, 2022](https://link.springer.com/article/10.1007/s12526-022-01314-z) (resumo), [Wikipédia](https://en.wikipedia.org/wiki/Enypniastes) |
| Nado e corpo do peixe-caracol | [Jamieson e outros, 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2679086/), [Gerringer, 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC7671157/) |
| Faíscas vivas | [Priede e outros, 2006](https://nora.nerc.ac.uk/id/eprint/141468/) |
| Cachalote e canto da baleia-de-bryde | [Watwood e outros, 2006](https://doi.org/10.1111/j.1365-2656.2006.01101.x) (resumo), [Miller e outros, 2004](https://doi.org/10.1242/jeb.00993) (resumo), [baleias nas Marianas](https://www.fisheries.noaa.gov/science-blog/surveying-whales-and-dolphins-during-pandemic), [Allen e outros, 2024](https://www.frontiersin.org/articles/10.3389/fmars.2024.1394695/full) |
| Peixe-caracol a 8.178 m, e o recorde de 8.336 m no Japão | [JAMSTEC, 2017](https://www.jamstec.go.jp/e/about/press_release/archive/2017/20170824.pdf), [Museu de História Natural de Londres, 2023](https://www.nhm.ac.uk/discover/news/2023/april/deepest-ever-fish-filmed-depth-8336-metres.html) |
| Penas de pedra, xenofióforo, pepino-do-mar e camarãozinho | [Academia Chinesa de Ciências, 2026](https://english.cas.cn/newsroom/research-news/202605/t20260521_1159697.shtml), [Scripps, 2011](https://scripps.ucsd.edu/news/scientists-id-giant-amoebas-extreme-deep), [fundo filmado em 2012](https://doi.org/10.1016/j.dsr.2014.12.012) (resumo), [Kobayashi e outros, 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3419748/) |
| Cor da água e alcance da lâmpada | [Smith e Baker, 1981](https://frouingroup.ucsd.edu/Aw_Chl/REFRENCES/Smith-Baker-1981.pdf), [Jaffe, 1988](https://tos.org/oceanography/assets/docs/1-2_jaffe.pdf) |
| Água que clareia perto do fundo, e camadas de poeira de 30 a 50 m | [Oguri e outros, 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3665956/), na fossa do Japão |
| Como é a superfície vista de baixo | [Janela de Snell](https://en.wikipedia.org/wiki/Snell%27s_window); uma foto em domínio público da Marinha dos EUA, 110607-N-XD935-191, só para comparar |
| Limite de luz piscando | [Regra 118 de acessibilidade do Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118) |

## O que é medido e o que é estimado na missão

- Medido: a fundura do poço, a faixa de fundura em que cada bicho foi visto, a demora do som, a pressão e a temperatura no fundo.
- Estimado: o tamanho do cachalote, do sifonóforo e do pepino-do-mar na tela, a temperatura entre 100 e 1.000 m, e o quanto cada cena assusta.
- Ajuste do jogo: o patamar a 10.610 m e o degrau de 155 m. Degraus assim existem naquela encosta, mas ninguém viu este. O álbum diz isso.
- Ajuste do jogo: o relógio do painel anda mais depressa que o de quem joga (mais de três horas cabem em 14 minutos, e a neve na janela corre junto). A demora da voz, as quedas, a parede e a busca do fundo correm em tempo de verdade.
- Ajuste do jogo: o peso do Tatuí, a distância em que o Grilo é ouvido, os horários e o mar em que se pode descer, o prêmio e as horas que passam na volta, até 5.
