// Vida marinha (ESPECIES): junta as 300 espécies de docs/especies.json às que o jogo já tinha e diz quem mora onde. Sem tela; roda no node.
// Números do FishBase e do SeaLifeBase (04/2019, créditos em docs/creditos.md). O que o JSON marca como estimado fica em `est`; campo vazio fica null.
// Depois deste arquivo, FISH e SP têm todas as espécies, com estes campos:
//   id    o que vai no save e no álbum. Espécie que já existia mantém o id antigo; `jid` é o id do JSON (ex.: robalo e centropomus-undecimalis)
//   n, ci nome e nome científico      tipo  p peixe, c crustáceo, l lula, o polvo, k concha
//   reg   região principal, regs todas (índices de REGIOES)      es  ambientes onde vive (índices de ENVS), e  o principal
//   cm    [comum, máximo]    kgs [comum, máximo]    kg [menor, maior] que o jogo sorteia    pr [mín, máx, usual de, usual até] em metros, null se não se sabe
//   modo  'pesca', 'solta' (devolve; fama em vez de dinheiro), 'armadilha' (covo), 'coleta' (na mão, maré baixa), 'observar' (nunca se pega)
//   briga estilo de luta (ESTILOS)    r 0 a 4 raridade    cota 1 por saída    fundo pede equipamento de mar profundo
//   b     iscas preferidas (ids de BAITS), a primeira é a melhor    tags o ambiente em letras (ver AMB)    amb o ambiente por extenso
//   d     faixa de profundidade de 0 a 1 no ambiente principal (vista lateral)    L tamanho do desenho    a arte    f curiosidade
// Funções: naAgua(o) quem está num lugar agora; sorteia() tamanho; cm(sp,q), peso(sp,q), quilos(sp,cm), q(sp,cm); faixa(sp,env); real(env,m) e jogo(env,m) para a fundura.
if(typeof module!='undefined'&&typeof FISH=='undefined')throw new Error('carregue dados.js antes (veja testes/especies.js)');
const ESTILOS=['foguete','acrobata','pedra','cabecada','circulo','colado','enrola','serrador','cardume','beliscador','peso_morto','trem','jato'];
// As 12 regiões, na ordem em que o jogador chega. envs: os ambientes de cada uma. fama e barco: o que libera (ajuste do jogo)
const REGIOES=[
 {n:'Baía e mangue',envs:[0,1]},{n:'Costa do Brasil',envs:[7]},{n:'Nordeste e recifes',envs:[4]},{n:'Alto-mar do Atlântico',envs:[5]},{n:'Caribe',envs:[8]},{n:'África',envs:[9]},
 {n:'Mediterrâneo',envs:[10]},{n:'Índico',envs:[11]},{n:'Pacífico',envs:[12]},{n:'Japão e Austrália',envs:[13,17]},{n:'Atlântico Norte frio',envs:[14]},{n:'Mar profundo e polar',envs:[6,15,16]}
];
// <TABELA> feita por testes/especies.js --gera a partir de docs/especies.json. Não edite à mão
const AMB=['af|areia','afb|areia e bancos','afv|areia e vegetação','a|arrebentação','af|arrebentação arenosa','od|associada a hospedeiros','afb|baixio arenoso','rfb|baixio e recife','ox|batipelágico','h|cardume','ch|cardume costeiro','eh|cardume estuarino','oh|cardume pelágico','c|costa','ec|costa e estuário','ec|costa e lagoa','ci|costa e rios','c|costa sul','ch|costa, cardume','c|costeiro','oc|costeiro pelágico','p|costão','rp|costão e recife','e|estuário','eaf|estuário e areia','ec|estuário e costa','ef|estuário e fundo','ec|estuário e plataforma','e|estuário, canal','ef|estuário, fundo','me|estuário, mangue','p|fendas','rp|fendas de recife','f|fundo','fx|fundo abissal','af|fundo arenoso','alf|fundo arenoso e lodoso','rf|fundo de recife','ft|fundo e talude','f|fundo frio','lf|fundo lodoso','g|fundo polar','fx|fundo profundo','pf|fundo rochoso','m|mangue','mr|mangue e recife','m|manguezal','m|manguezal fixo','ox|meso e batipelágico','ox|meso/batipelágico','ox|mesopelágico','oi|oceano e rios','ox|oceano frio profundo','ox|oceano profundo','o|oceânico','o|pelágico','oc|pelágico costeiro','o|pelágico em mar aberto','o|pelágico oceânico','ox|pelágico profundo','ro|pelágico sobre recife','o|pelágico tropical','ox|pelágico, mergulha profundo','o|pelágico, migração vertical','c|plataforma','cg|plataforma antártica','fct|plataforma e talude','oc|plataforma pelágica','c|plataforma sul','fc|plataforma, fundo','fct|plataforma, talude','gx|polar profundo','rpf|poças e recife','ac|praia e costa','ac|praia tropical','afc|praia, fundo','x|profundo','gx|profundo e polar','r|recife','r|recife e anêmona','raf|recife e areia','r|recife e canais','er|recife e estuário','mr|recife e mangue','ro|recife e pelágico','rc|recife e plataforma','ro|recife oceânico','rp|recife rochoso','r|recife Índico','r|recife; invasor no Atlântico','eoi|rios, estuário, oceano','p|rocha','mp|rocha e mangue','p|rocha e água fria','p|rocha fria','g|sob gelo','gx|subantártico profundo','s|superfície','sd|superfície, detritos','sd|superfície, grandes animais','sd|superfície, objetos flutuantes','ft|talude','tx|talude profundo','pf|toca e fundo','v|vegetação','rv|vegetação e recife','v|vegetação marinha','g|água polar'];
const TAB=`mugil-liza|Tainha|Mugil liza|p|014|25|40,80,.573,9|10,,,|p|8|3||am|2|DD|
mugil-curema|Parati|Mugil curema|p|0|25|30,91,.271,7.22|0,300,0,20|p|8|2||am|23|LC|
centropomus-undecimalis|Robalo-flecha|Centropomus undecimalis|p|0124|28|50,140,1.03,24.3|,22,,|p|1|3||cs|2|LC|
centropomus-parallelus|Robalo-peva|Centropomus parallelus|p|0|30|25,72,.143,5|,,,|p|1|2||co|2|LC|
micropogonias-furnieri|Corvina|Micropogonias furnieri|p|0|36|45,60,.975,2.35|,60,20,40|p|3|2||cm|23|LC|
cynoscion-acoupa|Pescada-amarela|Cynoscion acoupa|p|0|25|45,110,.876,17|1,20,,|p|3|3||cs|2|LC|
cynoscion-leiarchus|Pescada-branca|Cynoscion leiarchus|p|0|25|35,90.8,.416,7.62|10,50,,25|p|3|2||cm|23|LC|
isopisthus-parvipinnis|Pescadinha|Isopisthus parvipinnis|p|0|27|20,25,.081,.24|1,45,,|p|3|1||cm|2|LC|
genidens-barbus|Bagre-branco|Genidens barbus|p|0|29|66,120,2.6,15.8|,,,|s|3|3||cm|023||t
cathorops-spixii|Bagre-amarelo|Cathorops spixii|p|0|40|20,30,.069,.098|1,50,,|p|3|1||cm|2||t
genidens-genidens|Bagre-guri|Genidens genidens|p|0|23|35,42.5,.388,.698|,,,|p|3|1||cm|23|LC|t
eugerres-brasilianus|Carapeba|Eugerres brasilianus|p|0|30|20,50,.137,2.1|,30,,|p|3|2||cm|23|LC|
eucinostomus-gula|Carapicu|Eucinostomus gula|p|0|6|15,25.5,.047,.239|0,55,,|p|3|1||cm|23|LC|
eucinostomus-argenteus|Carapicu-prateado|Eucinostomus argenteus|p|0|24|15,21,.043,.121|0,12,,|p|3|1||cm|23|LC|
anchoa-marinii|Manjuba|Anchoa marinii|p|0|11|9,14,.004,.018|,20,,|p|8|1||am|23|LC|
cetengraulis-edentulus|Sardinha-boca-torta|Cetengraulis edentulus|p|0|10|15,18.2,.012,.021|10,,,|p|8|1||am|2|LC|
sphoeroides-testudineus|Baiacu-mirim|Sphoeroides testudineus|p|0|29|20,38.8,.134,.4|,48,,|p|9|1||cam|2|LC|p
sphoeroides-greeleyi|Baiacu-de-pintas|Sphoeroides greeleyi|p|0|23|14,18,.047,.097|,,,|p|9|1||cam|23|LC|c
paralichthys-orbignyanus|Linguado|Paralichthys orbignyanus|p|0|35|32,62.4,.348,2.77|1,45,1,20|p|5|2||cs|23||
bathygobius-soporator|Maria-da-toca|Bathygobius soporator|p|0|92|8.2,15,.005,.033|0,16,,|p|9|1||cam|023|LC|
ucides-cordatus|Caranguejo-uçá|Ucides cordatus|c|0|46|5.5,10,.033,.2|0,1,,|a||1||s|023||
callinectes-danae|Siri-azul|Callinectes danae|c|0|23|7.6,13.9,.025,.15|0,75,,|a||1||s|023||
callinectes-sapidus|Siri-açu|Callinectes sapidus|c|046|23|12.5,22.7,.083,.5|0,90,0,35|a||1||s|023||
penaeus-schmitti|Camarão-branco|Penaeus schmitti|c|0|25|12.9,23.5,.008,.05|0,50,15,30|a||1||s|023||
crassostrea-rhizophorae|Ostra-do-mangue|Crassostrea rhizophorae|k|0|47|6.6,12,.017,.1|0,50,,|c||1||cs|023||
pomatomus-saltatrix|Anchova|Pomatomus saltatrix|p|1046579|20|60,130,1.99,14.4|0,200,,|p|0|3|q|so|2|VU|t
trichiurus-lepturus|Peixe-espada|Trichiurus lepturus|p|10245789|70|100,234,.741,5|0,589,100,350|p|6|2||so|2|LC|
sardinella-brasiliensis|Sardinha-verdadeira|Sardinella brasiliensis|p|1|12|20,27,.077,.191|5,60,,|p|8|1||am|23|DD|
scomber-colias|Cavalinha|Scomber colias|p|1|67|19.3,35.1,.063,.387|,,,|p|0|1||sol|023|LC|
katsuwonus-pelamis|Bonito-listrado|Katsuwonus pelamis|p|1|57|80,110,9.09,34.5|0,260,,|p|0|3||so|2|LC|c
pseudopercis-numida|Namorado|Pseudopercis numida|p|1|87|40,120,.634,20.2|15,300,100,300|p|2|3||scl|2|LC|
pseudopercis-semifasciata|Namorado-do-sul|Pseudopercis semifasciata|p|1|43|48.6,100,1.23,10|,100,,|p|2|3||scl|2||
pagrus-pagrus|Pargo-rosa|Pagrus pagrus|p|1|69|35,91,.658,7.72|0,250,10,80|p|3|2||cm|2|LC|c
pagellus-bogaraveo|Besugo|Pagellus bogaraveo|p|6|66|30,70,.351,4|150,700,150,300|p|3|2||cm|2|NT|
selene-vomer|Galo|Selene vomer|p|1|18|35,48.3,.473,2.1|1,53,,|p|4|2||co|2|LC|c
selene-setapinnis|Galo-de-penacho|Selene setapinnis|p|1|18|25,60,.168,4.6|0,55,,|p|4|2||co|2|LC|c
trachinotus-carolinus|Pampo|Trachinotus carolinus|p|1|4|40,64,.534,3.76|1,70,,|p|4|2||co|2|LC|
trachinotus-goodei|Pampo-galhudo|Trachinotus goodei|p|1|73|35,50,.437,.56|0,12,,|p|4|1||co|2|LC|c
menticirrhus-americanus|Betara|Menticirrhus americanus|p|1|75|30,50,.275,1.07|,40,,|p|3|2||cm|2|LC|
menticirrhus-littoralis|Papa-terra|Menticirrhus littoralis|p|1|3|30,48.3,.257,1.38|10,,,|p|3|2||cm|2|LC|
lobotes-surinamensis|Prejereba|Lobotes surinamensis|p|1|100|80,110,11.8,19.2|0,70,0,70|p|3|3||cs|2|LC|
pogonias-courbina|Miraguaia|Pogonias courbina|p|1|26|50,170,1.38,51.3|10,,,|p|11|4||sl|2|LC|
odontesthes-argentinensis|Peixe-rei|Odontesthes argentinensis|p|1|17|23.2,42.1,.079,.48|,,,|p|8|1||am|023||
merluccius-hubbsi|Merluza|Merluccius hubbsi|p|1|68|50,95,.83,5.91|50,800,100,200|p|3|2||cm|23||
pseudobatos-horkelii|Raia-viola|Pseudobatos horkelii|p|1|35|60,138,.97,12.6|1,150,,|s|5|3||cs|23|CR|
squatina-guggenheim|Cação-anjo|Squatina guggenheim|p|1|33|89,130,6.25,19.8|4,360,4,266|s|5|3||cs|23|EN|
doryteuthis-pleii|Lula-costeira|Doryteuthis pleii|l|1|64|19.2,35,.05,.3|0,370,20,75|p|12|1||lo|023||
doryteuthis-sanpaulensis|Lula-de-São-Paulo|Doryteuthis sanpaulensis|l|1|68|8.8,16,.025,.15|0,60,,|p|12|1||osu|023||
perna-perna|Mexilhão|Perna perna|k|1|21|9.4,17,.014,.08|0,50,,|c||1||cs|023||
nodipecten-nodosus|Vieira|Nodipecten nodosus|k|1|33|8.2,15,.065,.4|0,185,,|c||1||cs|023||
scarus-trispinosus|Budião-azul|Scarus trispinosus|p|2|78|30.6,55.6,.633,3.91|1,30,,|s|2|2||scl|023|EN|
sparisoma-axillare|Budião-banana|Sparisoma axillare|p|2|78|24,43.6,.243,1.53|1,35,,|p|2|2||scl|023|DD|
sparisoma-viride|Budião-verde|Sparisoma viride|p|24|78|38,64,.876,1.6|3,50,,|p|2|2||scl|2|LC|c
acanthurus-coeruleus|Barbeiro-azul|Acanthurus coeruleus|p|24|78|25,39,.33,1.23|2,40,2,18|p|9|2||cam|23|LC|t
acanthurus-bahianus|Barbeiro|Acanthurus bahianus|p|2|78|20.9,38,.13,.9|2,40,,|p|9|1||cam|0123||
acanthurus-chirurgus|Cirurgião|Acanthurus chirurgus|p|2|78|35,39,.684,.941|2,25,2,15|p|9|1||cam|23|LC|t
pomacanthus-paru|Frade|Pomacanthus paru|p|2|78|28,41.1,.653,2.02|3,100,,|s|9|2||cam|23|LC|c
pomacanthus-arcuatus|Peixe-anjo-cinzento|Pomacanthus arcuatus|p|2|78|45,60,.772,1.83|2,30,,|s|9|2||cam|2|LC|c
chaetodon-striatus|Peixe-borboleta|Chaetodon striatus|p|2|78|8.8,16,.016,.1|3,55,5,20|s|9|1||cam|023|LC|
stegastes-fuscus|Donzela|Stegastes fuscus|p|2|78|6.9,12.6,.005,.033|1,15,1,4|s|9|1||cam|023|LC|
abudefduf-saxatilis|Sargento|Abudefduf saxatilis|p|2|78|15,22.9,.069,.2|0,20,,10|s|9|1||cam|2|LC|
haemulon-plumierii|Biquara|Haemulon plumierii|p|2|78|30,53,.377,4.38|3,40,,|p|2|2||scl|2|LC|c
haemulon-aurolineatum|Xira|Haemulon aurolineatum|p|2|78|18,25,.084,.086|,30,,|p|2|1||scl|2|LC|c
lutjanus-analis|Cioba|Lutjanus analis|p|2|85|50,94,1.53,15.6|25,95,40,70|p|2|3||cs|2|NT|c
lutjanus-cyanopterus|Caranha|Lutjanus cyanopterus|p|2|83|90,160,8.77,57|18,55,,|s|2|4||scl|2|VU|c
lutjanus-purpureus|Pargo|Lutjanus purpureus|p|2|64|65,100,3.65,10|26,340,70,120|p|2|3||scl|2||c
ocyurus-chrysurus|Guaiúba|Ocyurus chrysurus|p|2|78|40,86.3,.787,4.07|0,180,10,70|p|2|2||csl|2|DD|c
epinephelus-marginatus|Garoupa-verdadeira|Epinephelus marginatus|p|2|22|82.5,150,7.66,60|8,300,,50|s|2|4||scl|02|VU|
epinephelus-itajara|Mero|Epinephelus itajara|p|240|83|150,250,42,455|0,100,,46|s|11|5||sl|2|VU|t
mycteroperca-bonaci|Badejo-quadrado|Mycteroperca bonaci|p|2|78|70,150,4.05,100|,250,,|p|2|4||scl|2|NT|c
mycteroperca-acutirostris|Badejo-mira|Mycteroperca acutirostris|p|2|21|44,80,.898,10|3,40,,|p|2|3||scl|02|LC|
gymnothorax-funebris|Moreia-verde|Gymnothorax funebris|p|2|32|150,250,7.66,29|1,50,5,30|p|6|3||sl|2|LC|t
scorpaena-plumieri|Peixe-pedra|Scorpaena plumieri|p|2|87|30,45,.395,1.55|1,60,5,55|p|2|2||scl|2|LC|v
panulirus-argus|Lagosta-vermelha|Panulirus argus|c|24|78|20,45,.263,3|0,90,,|a||2||s|23|DD|
panulirus-laevicauda|Lagosta-verde|Panulirus laevicauda|c|2|78|20,31,.269,1|1,53,,|a||2||s|23|DD|
thunnus-albacares|Atum-amarelo|Thunnus albacares|p|345789|58|150,239,51.3,200|1,250,1,100|p|0|4||so|2|NT|
thunnus-thynnus|Atum-azul|Thunnus thynnus|p|3|58|200,458,103.8,684|0,985,0,100|s|11|5||so|2|EN|
thunnus-alalunga|Albacora-branca|Thunnus alalunga|p|3|58|100,140,16.6,60.3|0,600,,|p|0|4||sol|2|NT|
thunnus-obesus|Atum-patudo|Thunnus obesus|p|3|62|180,250,85.3,210|0,1500,0,500|p|0|4|q|so|2|VU|
thunnus-atlanticus|Atum-negro|Thunnus atlanticus|p|3|61|72,108,5.24,20.6|50,,,|p|0|3||sol|2|LC|
coryphaena-hippurus|Dourado-do-mar|Coryphaena hippurus|p|312465789|98|100,210,7.41,40|0,85,5,10|p|0|3||so|2|LC|c
coryphaena-equiselis|Dourado-pequeno|Coryphaena equiselis|p|3|55|50,145.7,1.04,22.3|0,400,,|p|0|3||sol|23|LC|
makaira-nigricans|Marlim-azul|Makaira nigricans|p|3|58|290,500,187.7,636|0,1000,,|s|1|5||lsoc|2|VU|
kajikia-albida|Marlim-branco|Kajikia albida|p|3|58|210,300,58.3,82.5|0,150,0,100|s|1|4||soc|2|VU|
istiophorus-platypterus|Veleiro|Istiophorus platypterus|p|3|55|270,348,46.8,100.2|0,200,,|s|1|4||lsoc|2|LC|
xiphias-gladius|Espadarte|Xiphias gladius|p|36a7589|63|300,455,241.5,650|0,2878,0,550|s|1|5||lsoc|2|EN|
acanthocybium-solandri|Cavala-wahoo|Acanthocybium solandri|p|3|55|170,250,32.2,83|0,20,0,12|p|0|4||osl|2|LC|c
scomberomorus-brasiliensis|Serra|Scomberomorus brasiliensis|p|3|55|65,125,1.85,6.71|,,,|p|0|2||sol|2|LC|
scomberomorus-cavalla|Cavala|Scomberomorus cavalla|p|3|55|70,184,3.34,45|5,140,5,15|p|0|3||sol|2|LC|c
auxis-thazard|Bonito-cachorro|Auxis thazard|p|3|55|60,65,1.35,1.72|50,,,|p|0|2||sol|2|LC|
euthynnus-alletteratus|Bonito-pintado|Euthynnus alletteratus|p|3|55|80,122,6.37,16.5|1,150,,|p|0|3||sol|2|LC|c
prionace-glauca|Tubarão-azul|Prionace glauca|p|36a5789|54|335,400,121,205.9|1,1000,1,220|p|7|4||sl|2|NT|t
isurus-oxyrinchus|Tubarão-mako|Isurus oxyrinchus|p|3|54|270,445,142.1,505.8|0,750,100,150|p|1|5||soc|2|NT|t
alopias-vulpinus|Tubarão-raposa|Alopias vulpinus|p|3|54|450,573.3,322.2,348|0,650,0,200|s|1|5||soc|2|VU|
carcharhinus-longimanus|Tubarão-galha-branca|Carcharhinus longimanus|p|3|54|270,400,51.5,167.4|0,230,0,152|s|7|4||sl|2|VU|t
cheilopogon-melanurus|Peixe-voador|Cheilopogon melanurus|p|3|97|25,32,.096,.207|0,20,,|p|1|1||soc|23|LC|
naucrates-ductor|Peixe-piloto|Naucrates ductor|p|3|99|40,70,.692,3.59|0,300,,|p|4|2||co|23|LC|
echeneis-naucrates|Rêmora|Echeneis naucrates|p|3|5|66,110,.894,2.3|1,85,,|p|9|2||cam|2|LC|
ommastrephes-bartramii|Lula-voadora|Ommastrephes bartramii|l|3|54|49.5,90,.299,1.8|0,1500,,|p|12|2||osu|02|LC|
argonauta-argo|Náutilo-de-papel|Argonauta argo|l|3|55|24.1,43.8,.083,.5|0,200,,|o|12|4||osu|023|LC|
megalops-atlanticus|Tarpão|Megalops atlanticus|p|4215|25|130,250,15.8,161|0,40,0,15|p|1|4|q|soc|2|VU|c
albula-vulpes|Bonefish|Albula vulpes|p|4|6|57.2,104,2.41,10|0,84,1,15|p|0|3||co|02|NT|c
trachinotus-falcatus|Sernambiguara|Trachinotus falcatus|p|4|7|94,122,11.8,36|0,36,0,30|p|4|3||co|2|LC|
sphyraena-barracuda|Barracuda|Sphyraena barracuda|p|4|84|140,200,16.1,50|1,100,3,30|p|7|4||so|2|LC|t
sphyraena-guachancho|Bicuda|Sphyraena guachancho|p|4|19|70,200,1.2,10|0,100,,|p|7|3||sl|23|LC|
lutjanus-campechanus|Pargo-vermelho-do-norte|Lutjanus campechanus|p|4|85|60,100,2.7,22.8|10,190,30,130|p|2|3|q|scl|2|VU|c
lutjanus-griseus|Caranha-do-mangue|Lutjanus griseus|p|4|45|40,89,.879,20|5,180,,50|p|2|3||cs|2|LC|c
lutjanus-apodus|Pargo-mulato|Lutjanus apodus|p|4|78|35,79.1,.577,10.8|2,63,,|p|2|3||scl|2|LC|c
lutjanus-jocu|Baúna|Lutjanus jocu|p|4|78|60,128,3.01,28.6|2,40,5,30|p|2|3||scl|2|DD|c
epinephelus-striatus|Garoupa-de-Nassau|Epinephelus striatus|p|4|78|67.1,122,4.2,25|1,90,,|s|2|3||scl|02|CR|c
epinephelus-morio|Garoupa-vermelha|Epinephelus morio|p|4|43|50,125,1.81,23|5,330,70,330|p|2|3|q|scl|2|VU|x
mycteroperca-tigris|Badejo-tigre|Mycteroperca tigris|p|4|78|40,101,.864,10|10,40,,|p|2|3||scl|2|DD|c
caranx-hippos|Xaréu|Caranx hippos|p|41025|20|75,124,5.82,32|1,350,1,200|p|4|3||so|2|LC|c
caranx-crysos|Xaréu-azul|Caranx crysos|p|4|20|40,70,.925,5.05|0,100,,|p|4|2||co|2|LC|c
seriola-dumerili|Olho-de-boi|Seriola dumerili|p|4615789|84|100,190,11.7,80.6|1,360,18,72|p|11|4||so|2|LC|c
balistes-vetula|Peixe-porco|Balistes vetula|p|4|78|30,60,.62,5.44|2,275,3,30|p|9|2||cam|2|NT|p
lactophrys-triqueter|Peixe-cofre|Lactophrys triqueter|p|4|78|20,47,.197,2.1|,50,,|p|9|2||cam|23|LC|c
aulostomus-maculatus|Peixe-trombeta|Aulostomus maculatus|p|4|78|60,100,.216,1|2,25,,|p|9|2||cam|23|LC|
hippocampus-erectus|Cavalo-marinho-listrado|Hippocampus erectus|p|4|105|10.5,19,.004,.026|1,73,,|o|9|4||cam|023|VU|
pterois-volitans|Peixe-leão|Pterois volitans|p|4789|89|20.9,38,.109,.697|2,55,,|p|2|1||scl|023|LC|v
ginglymostoma-cirratum|Tubarão-lixa|Ginglymostoma cirratum|p|4|37|304,430,38.7,109.6|0,130,1,35|p|7|4||sl|2|NT|t
hypanus-americanus|Raia-do-sul|Hypanus americanus|p|4|0|90,200,12.4,135.6|0,53,,4|p|5|4||cs|2|DD|t
octopus-briareus|Polvo-do-Caribe|Octopus briareus|o|4|31|40,100,.096,1.5|0,20,,|a||2||s|2|LC|
aliger-gigas|Búzio-rainha|Aliger gigas|k|4|1|16.5,30,.416,2.5|2,73,,30|o||4||cs|023||
menippe-mercenaria|Caranguejo-pedra|Menippe mercenaria|c|4|33|8.2,15,.098,.6|0,60,,|a||1||s|0123||
dicentrarchus-labrax|Robalo-europeu|Dicentrarchus labrax|p|6|19|50,103,1.28,12|10,100,,|p|3|3||cs|2|LC|
sparus-aurata|Dourada|Sparus aurata|p|6|15|35,70,.58,4.7|1,150,1,30|p|3|2||cm|23|LC|
dentex-dentex|Dentão|Dentex dentex|p|6|87|50,100,1.69,14.2|0,200,15,50|p|3|3|q|so|2|VU|
diplodus-sargus|Sargo|Diplodus sargus|p|6|78|22,45,.145,1.87|0,50,0,50|p|3|2||cm|2|LC|
diplodus-puntazzo|Sargo-bicudo|Diplodus puntazzo|p|6|78|30,60,.376,1.68|0,150,0,60|p|3|2||cm|2|LC|
diplodus-vulgaris|Sargo-alcorraz|Diplodus vulgaris|p|6|78|22,45,.149,1.3|0,160,0,30|p|3|2||cm|2|LC|
sarpa-salpa|Salema|Sarpa salpa|p|6|106|30,51,.376,1.88|5,70,,|p|3|2||cm|23|LC|
boops-boops|Boga|Boops boops|p|6|10|20,40,.084,.455|0,350,0,100|p|3|1||cm|2|LC|
mullus-barbatus|Salmonete|Mullus barbatus|p|6|40|20,33.2,.089,.68|10,328,100,300|p|8|1||am|2|LC|
mullus-surmuletus|Salmonete-de-rocha|Mullus surmuletus|p|6|43|25,40,.197,1|5,409,,|p|8|2||am|2|LC|
oblada-melanura|Oblada|Oblada melanura|p|6|78|20,36.6,.102,.525|,30,,|p|3|1||cm|2|LC|
belone-belone|Agulha|Belone belone|p|6|97|45,103.5,.109,1.42|0,,,|p|1|2||soc|2|LC|
sardina-pilchardus|Sardinha-europeia|Sardina pilchardus|p|6|12|20,27.5,.065,.172|10,100,25,100|p|8|1||am|23|LC|
engraulis-encrasicolus|Anchova-europeia|Engraulis encrasicolus|p|6|12|13.5,20,.015,.021|0,400,,|p|8|1||am|2|LC|
trachurus-trachurus|Carapau|Trachurus trachurus|p|6|55|22,70,.076,2|0,1050,100,200|p|4|2|q|co|2|VU|
atherina-hepsetus|Peixe-rei-do-Mediterrâneo|Atherina hepsetus|p|6|13|15,20,.023,.057|,,,|p|8|1||am|23||
conger-conger|Congro|Conger conger|p|6|103|100,300,1.62,110|0,1171,,|p|6|4||sl|2|LC|c
muraena-helena|Moreia-mediterrânica|Muraena helena|p|6|31|80,150,.983,6.45|1,801,100,300|p|6|2||sl|2|LC|t
trachinus-draco|Peixe-aranha|Trachinus draco|p|6|0|25,53,.107,1.86|1,150,1,30|p|9|2||cam|2|LC|v
scorpaena-scrofa|Rascasso|Scorpaena scrofa|p|6|91|30,50,.36,2.96|20,500,,150|p|2|2||scl|2|LC|v
lophius-piscatorius|Tamboril|Lophius piscatorius|p|6|33|100,200,11,57.7|20,1000,,|p|10|4||sc|2|LC|
octopus-vulgaris|Polvo-comum|Octopus vulgaris|o|615a|43|66,120,1.66,10|0,347,0,100|a||3||s|02|LC|
sepia-officinalis|Choco-comum|Sepia officinalis|l|6|2|27,49,.669,4|0,242,0,50|p|12|2||osu|02|LC|
aristeus-antennatus|Camarão-vermelho|Aristeus antennatus|c|6|101|12.1,22,.008,.05|100,2200,350,800|a||2|f|s|023||
palinurus-elephas|Lagosta-europeia|Palinurus elephas|c|6|91|40,50,1.54,3|5,200,10,70|a||2||s|23|VU|
gadus-morhua|Bacalhau-do-Atlântico|Gadus morhua|p|a|33|100,200,9.77,96|0,600,150,200|p|3|4|q|so|2|VU|
melanogrammus-aeglefinus|Arinca|Melanogrammus aeglefinus|p|a|33|35,112,.376,16.8|10,450,10,200|p|3|3|q|cm|2|VU|
pollachius-virens|Escamudo|Pollachius virens|p|a|60|60,130,1.82,32|37,364,,|p|3|3||ocm|2||
pollachius-pollachius|Juliana|Pollachius pollachius|p|a|84|75,130,3.95,18.1|40,200,40,100|p|3|3||cm|2|LC|
merlangius-merlangus|Badejo-do-norte|Merlangius merlangus|p|a|64|23.5,91.5,.099,3.11|10,200,30,100|p|3|2||cm|2|LC|
merluccius-merluccius|Merluza-europeia|Merluccius merluccius|p|a|38|45,140,.653,15|30,1075,70,400|p|3|3||cm|2|LC|
solea-solea|Linguado-europeu|Solea solea|p|a|0|35,70,.403,3|0,150,10,60|p|5|2||cs|2|DD|
pleuronectes-platessa|Solha|Pleuronectes platessa|p|a|0|40,100,.62,7|0,200,10,50|p|5|2||cs|2|LC|
hippoglossus-hippoglossus|Alabote-do-Atlântico|Hippoglossus hippoglossus|p|a|33|258.5,470,227.4,320|50,2000,,|s|11|5||sl|02|EN|
reinhardtius-hippoglossoides|Alabote-da-Groenlândia|Reinhardtius hippoglossoides|p|a|101|56,130,1.37,7|1,2200,500,1000|p|5|3|f|ucs|2||
scophthalmus-maximus|Pregado|Scophthalmus maximus|p|a|35|50,100,1.76,25|20,70,,|p|5|3||cs|2||
scophthalmus-rhombus|Rodovalho|Scophthalmus rhombus|p|a|0|30,75,.306,8|5,50,,|p|5|3||cs|2||
clupea-harengus|Arenque|Clupea harengus|p|a|12|30,45,.206,1.05|0,364,0,200|p|8|2||am|2|LC|
scomber-scombrus|Cavala-do-Atlântico|Scomber scombrus|p|a|55|30,60,.211,3.4|0,1000,0,200|p|0|2||osl|2|LC|
salmo-salar|Salmão-do-Atlântico|Salmo salar|p|a|51|38,150,.618,46.8|0,210,10,23|p|0|3||osl|2|LR/lc|
salmo-trutta|Truta-marinha|Salmo trutta|p|a|16|72,140,3.54,50|0,28,1,2|p|0|4||sol|2|LC|g
anarhichas-lupus|Peixe-lobo|Anarhichas lupus|p|a|91|82.5,150,5.29,23.6|1,600,18,110|p|2|3||csl|02||
cyclopterus-lumpus|Peixe-lapa|Cyclopterus lumpus|p|a|93|33.6,61,1.01,9.5|0,868,50,150|p|2|3||scl|02||
lophius-budegassa|Tamboril-negro|Lophius budegassa|p|a|33|50,100,1.42,11.2|70,1013,100,500|p|10|3||sc|23|DD|
raja-clavata|Raia-pregada|Raja clavata|p|a|33|85,139,4,18|5,1020,,|p|5|3||cs|2|NT|
squalus-acanthias|Tubarão-dos-espinhos|Squalus acanthias|p|a|64|100,122,3.98,9.1|0,1460,50,300|p|7|3||sl|2|LC|v
homarus-americanus|Lagosta-americana|Homarus americanus|c|a|33|25,64,1.19,20|0,480,4,50|a||3||s|23|LC|
homarus-gammarus|Lagosta-europeia-de-pinças|Homarus gammarus|c|a|91|40,65,1.4,6|0,150,,50|a||2||s|2|LC|
cancer-pagurus|Caranguejo-comum|Cancer pagurus|c|a|33|11,20,.499,3|0,200,6,40|a||2||s|023||
pecten-maximus|Vieira-grande|Pecten maximus|k|a|33|9.4,17,.085,.5|0,125,,|c||1||cs|023||
scomberomorus-plurilineatus|Sarda-do-Cabo|Scomberomorus plurilineatus|p|5|56|66,120,2.61,12.5|50,200,,|p|0|3||sol|02|DD|
thyrsites-atun|Snoek|Thyrsites atun|p|5|55|75,200,2.33,46.9|0,550,100,500|p|0|3||so|23||
seriola-lalandi|Olhete|Seriola lalandi|p|5|20|80,250,7.18,96.8|3,825,,|p|4|4||co|2|LC|
pseudotolithus-senegalensis|Corvina-da-África-ocidental|Pseudotolithus senegalensis|p|5|25|50,114,1.24,12|0,70,,|s|3|3||cm|2|EN|
argyrosomus-inodorus|Corvina-de-pedra|Argyrosomus inodorus|p|5|0|115,145,17.2,36.3|1,100,,|p|3|3||cm|2||
dichistius-capensis|Galjoen|Dichistius capensis|p|5|21|44,80,1.43,6.5|10,,,|p|3|2||cm|02||
sparodon-durbanensis|Dourada-do-Cabo|Sparodon durbanensis|p|5|21|70,120,4.64,22.5|0,80,,|p|3|3||cm|23|NT|
lithognathus-lithognathus|Steenbras-branco|Lithognathus lithognathus|p|5|3|65,200,5.14,156.7|,150,,|s|3|4||cm|23|EN|
petrus-rupestris|Steenbras-vermelho|Petrus rupestris|p|5|87|100,200,19.1,80|10,,,|s|3|4||cm|2|EN|p
chrysoblephus-laticeps|Pargo-romano|Chrysoblephus laticeps|p|5|78|32,50,.569,4.2|1,100,,|p|3|2||cm|2|NT|
chrysoblephus-gibbiceps|Pargo-de-geleira|Chrysoblephus gibbiceps|p|5|78|50,75,3.39,5.8|20,50,,|s|3|2||cm|2|EN|
pachymetopon-blochii|Peixe-sete-listras|Pachymetopon blochii|p|5|78|25,46,.284,1.7|1,,,|p|3|2||cm|2|LC|
chelon-richardsonii|Tainha-do-Cabo|Chelon richardsonii|p|5|25|30,40.5,.261,.637|,,,|p|8|1||am|23||
sardinella-aurita|Sardinha-africana|Sardinella aurita|p|5|10|25,36,.131,.229|0,350,,|p|8|1||am|2|LC|
trachurus-capensis|Carapau-do-Cabo|Trachurus capensis|p|5|55|30,60,.22,1.69|0,500,100,300|p|4|2||co|23|LC|
merluccius-capensis|Merluza-do-Cabo|Merluccius capensis|p|5|33|50,140,.977,23.5|50,1000,150,450|p|3|3||cm|23|LC|
merluccius-paradoxus|Merluza-profunda-do-Cabo|Merluccius paradoxus|p|5|101|60,115,1.65,12.2|200,1000,,|p|3|4|f|ucm|23||
zeus-faber|Peixe-galo|Zeus faber|p|5|33|40,90,.766,8|5,400,50,150|p|10|3||sc|2|DD|
synanceia-verrucosa|Peixe-pedra-do-Índico|Synanceia verrucosa|p|5|88|27,40,.252,2.4|0,30,,|p|2|2||scl|2|LC|v
carcharhinus-brachyurus|Tubarão-cobre|Carcharhinus brachyurus|p|51a9|56|178.8,325,44.6,304.6|0,360,,|s|7|5||sl|02|VU|t
galeocerdo-cuvier|Tubarão-tigre|Galeocerdo cuvier|p|5|56|500,750,239.2,807.4|0,800,0,140|p|7|5||sl|2|NT|t
taeniura-lymma|Raia-de-pintas-azuis|Taeniura lymma|p|5|78|19.2,35,.825,5|1,20,,|p|5|2||cs|023|NT|v
jasus-lalandii|Lagosta-do-Cabo|Jasus lalandii|c|5|91|25.3,46,.25,1.5|0,200,,|a||2||s|023|LC|
haliotis-midae|Abalone-do-Cabo|Haliotis midae|k|5|91|13.8,25,.252,1.5|0,10,,|o||4||cs|023||
loligo-reynaudii|Lula-do-Cabo|Loligo reynaudii|l|5|64|22,40,.25,1.5|,,,|p|12|2||osu|0123||
caranx-ignobilis|Xaréu-gigante|Caranx ignobilis|p|7895|81|100,170,15.1,80|10,188,,|p|4|4||so|2|LC|c
caranx-melampygus|Xaréu-azul-do-Indo-Pacífico|Caranx melampygus|p|7|78|60,117,3.06,43.5|0,190,,|p|4|3||co|2|LC|c
carangoides-fulvoguttatus|Xaréu-de-pintas-amarelas|Carangoides fulvoguttatus|p|7|78|90,120,6.88,18|,100,,|p|4|3||co|2|LC|
gnathanodon-speciosus|Xaréu-dourado|Gnathanodon speciosus|p|7|19|75,120,4.9,15|,80,,|p|4|3||co|2|LC|
lates-calcarifer|Barramundi|Lates calcarifer|p|798|25|150,200,34.8,60|10,40,,|p|1|4||co|2||
gymnosarda-unicolor|Bonito-dente-de-cão|Gymnosarda unicolor|p|7|86|190,248,88.6,131|10,250,,|p|0|4||so|2|LC|c
thunnus-tonggol|Atum-longtail|Thunnus tonggol|p|7|56|70,145,4.18,35.9|10,,,|p|0|3||sol|2|DD|
scomberomorus-commerson|Serra-tigre|Scomberomorus commerson|p|7|56|120,240,11.4,70|10,70,,|p|0|4||so|2|NT|c
lutjanus-bohar|Pargo-vermelho-do-Índico|Lutjanus bohar|p|7|78|76,90,5.53,12.5|4,180,10,70|p|2|3||scl|2|LC|c
lutjanus-argentimaculatus|Pargo-de-mangue|Lutjanus argentimaculatus|p|7|45|80,150,6.79,44|1,120,,|p|2|3||scl|23|LC|c
lethrinus-nebulosus|Pargo-imperador|Lethrinus nebulosus|p|7|80|70,87,5.33,8.4|10,75,,|p|2|3||scl|2|LC|c
lethrinus-olivaceus|Imperador-de-nariz-longo|Lethrinus olivaceus|p|7|78|70,100,4.66,14|1,185,,|p|2|3||scl|2|LC|c
epinephelus-fuscoguttatus|Garoupa-marrom|Epinephelus fuscoguttatus|p|7|78|50,120,1.47,11|1,60,,|p|2|3|q|scl|2|VU|c
epinephelus-malabaricus|Garoupa-malabar|Epinephelus malabaricus|p|7|82|100,234,15.5,150|0,150,,|p|2|4||scl|2|LC|
epinephelus-lanceolatus|Garoupa-gigante|Epinephelus lanceolatus|p|7|78|190,270,79.8,400|1,200,,50|p|11|5||sl|2|DD|t
cephalopholis-argus|Garoupa-de-mancha-azul|Cephalopholis argus|p|7|78|40,60,.871,2.99|1,40,1,15|p|2|2||scl|23|LC|c
bolbometopon-muricatum|Peixe-papagaio-corcunda|Bolbometopon muricatum|p|7|78|70,130,5.74,46|1,40,,|o|2|4||scl|2|VU|
cheilinus-undulatus|Napoleão|Cheilinus undulatus|p|7|78|60,229,3.05,191|1,100,,|o|2|4||scl|2|EN|c
balistoides-viridescens|Peixe-porco-titã|Balistoides viridescens|p|7|78|41.2,75,2.02,12|1,50,,|p|9|3||cam|023||c
siganus-canaliculatus|Peixe-coelho|Siganus canaliculatus|p|7|104|20,40,.114,.9|1,50,,|p|9|1||cam|23|LC|v
carcharhinus-amblyrhynchos|Tubarão-recifal-cinzento|Carcharhinus amblyrhynchos|p|7|78|140.2,255,26.9,174.8|0,1000,0,280|p|7|4||sl|023|NT|t
carcharhinus-melanopterus|Tubarão-de-pontas-negras|Carcharhinus melanopterus|p|7|78|110,200,7.51,46.3|20,75,,|p|7|3||sl|023|NT|t
penaeus-monodon|Camarão-tigre|Penaeus monodon|c|7|25|18.5,33.6,.042,.25|0,150,,60|a||1||s|02||
panulirus-ornatus|Lagosta-pintada|Panulirus ornatus|c|7|78|35,50,1.71,5|1,50,1,8|a||2||s|23|LC|
scylla-serrata|Caranguejo-do-mangue|Scylla serrata|c|7|44|15.4,28,.499,3|0,50,,|a||2||s|02||
nematistius-pectoralis|Galo-de-penacho-do-Pacífico|Nematistius pectoralis|p|8|74|60,163,2.51,51.7|,,,|p|1|4||so|2||
istiompax-indica|Marlim-negro|Istiompax indica|p|8|54|380,465,424,750|0,915,0,200|s|1|5||soc|2|DD|
kajikia-audax|Marlim-listrado|Kajikia audax|p|8|54|290,420,280.1,440|0,200,,|s|1|5||soc|2|NT|
thunnus-orientalis|Atum-azul-do-Pacífico|Thunnus orientalis|p|8|54|200,300,86.9,450|1,550,,|p|11|5|q|sl|2|VU|
sarda-chiliensis|Bonito-do-Pacífico|Sarda chiliensis|p|8|55|56.1,102,2.11,11.3|0,100,,|p|0|3||sol|02|LC|
elagatis-bipinnulata|Arabaiana-azul|Elagatis bipinnulata|p|8|61|90,180,3.63,46.2|0,150,2,10|p|4|3||co|2|LC|c
lutjanus-novemfasciatus|Pargo-de-Galápagos|Lutjanus novemfasciatus|p|8|78|93.5,170,8.59,35.7|0,60,5,12|p|2|3||scl|02|LC|
lutjanus-argentiventris|Pargo-amarelo-do-Pacífico|Lutjanus argentiventris|p|8|78|39.1,71,.739,13|3,60,,|p|2|3||scl|02|LC|
lutjanus-kasmira|Pargo-de-riscas|Lutjanus kasmira|p|8|78|25,40,.217,.879|3,265,30,150|p|2|1||scl|23|LC|
plectropomus-leopardus|Garoupa-coral|Plectropomus leopardus|p|8|78|35,120,.567,23.6|3,100,,|p|2|3||scl|2|LC|c
cephalopholis-miniata|Garoupa-vermelha-do-Pacífico|Cephalopholis miniata|p|8|78|27.5,50,.272,1.69|2,150,,|p|2|2||scl|023|LC|
chaetodon-auriga|Peixe-borboleta-riscado|Chaetodon auriga|p|8|78|12.6,23,.049,.296|1,60,,|s|9|1||cam|023|LC|
amphiprion-ocellaris|Peixe-palhaço|Amphiprion ocellaris|p|8|79|6.1,11,.005,.03|1,15,3,15|s|9|1||cam|023||
paracanthurus-hepatus|Peixe-cirurgião-patela|Paracanthurus hepatus|p|8|78|17,31,.09,.53|2,40,10,40|p|9|1||cam|023|LC|v
zebrasoma-flavescens|Cirurgião-amarelo|Zebrasoma flavescens|p|8|78|11,20,.023,.137|2,46,3,46|p|9|1||cam|023|LC|
naso-unicornis|Peixe-unicórnio|Naso unicornis|p|8|78|50,70,2.41,6.5|1,180,,|p|9|2||cam|23|LC|c
chlorurus-microrhinos|Peixe-papagaio-de-steephead|Chlorurus microrhinos|p|8|78|49,70,2.19,5.4|1,50,1,15|p|2|2||scl|2|LC|c
forcipiger-flavissimus|Peixe-borboleta-de-bico|Forcipiger flavissimus|p|8|78|12.1,22,.029,.171|2,145,,|s|9|1||cam|023|LC|
ostracion-cubicus|Peixe-cofre-amarelo|Ostracion cubicus|p|8|78|24.8,45,.379,1.96|1,280,1,50|p|9|2||cam|023||
rhinecanthus-aculeatus|Peixe-porco-picasso|Rhinecanthus aculeatus|p|8|78|15,30,.052,.396|0,50,,|p|9|1||cam|23||
gymnomuraena-zebra|Moreia-zebra|Gymnomuraena zebra|p|8|78|50,150,.183,5.21|3,50,,|p|6|2||sl|23||
triaenodon-obesus|Tubarão-de-pontas-brancas|Triaenodon obesus|p|8|78|160,213,27.5,67.3|1,330,8,40|p|7|4||sl|23|NT|t
thaumoctopus-mimicus|Polvo-mímico|Thaumoctopus mimicus|o|8|35|26.4,48,.067,.4|0,37,,|a||1||s|023||
amphioctopus-marginatus|Polvo-de-coco|Amphioctopus marginatus|o|8|0|8.2,15,.065,.4|0,190,,|a||1||s|0123|LC|
tridacna-gigas|Tridacna-gigante|Tridacna gigas|k|8|78|80,137,99.6,500|0,35,,|o||5||cs|2|VU|
pagrus-major|Pargo-vermelho-japonês|Pagrus major|p|9|33|30,100,.381,9.72|10,200,,|p|3|3||cm|2|LC|
seriola-quinqueradiata|Olho-de-boi-japonês|Seriola quinqueradiata|p|9|55|82.5,150,5.32,40|,100,,|p|4|3||so|02|LC|
seriola-rivoliana|Olho-de-boi-âmbar|Seriola rivoliana|p|9|84|90,160,9.67,59.9|5,245,30,35|p|4|4||co|2|LC|c
trachurus-japonicus|Carapau-japonês|Trachurus japonicus|p|9|55|35,50,.423,.66|0,275,50,275|p|4|1||co|2|NT|
scomber-japonicus|Cavala-japonesa|Scomber japonicus|p|9|55|30,64,.248,2.9|0,300,50,200|p|0|2||sol|2|LC|
sardinops-melanostictus|Sardinha-japonesa|Sardinops melanostictus|p|9|55|20,39.5,.083,.486|0,200,,|p|8|1||am|2|LC|
engraulis-japonicus|Anchova-japonesa|Engraulis japonicus|p|9|9|14,18,.018,.045|0,400,,|p|8|1||am|2|LC|c
takifugu-rubripes|Baiacu-tigre|Takifugu rubripes|p|9|13|40,80,.769,5.74|,,,|p|9|2||cam|23|NT|p
takifugu-pardalis|Baiacu-pintado|Takifugu pardalis|p|9|13|16.5,30,.087,.494|,,,|p|9|1||cam|023|LC|p
anguilla-japonica|Enguia-japonesa|Anguilla japonica|p|9|90|40,150,.089,1.89|1,400,,|s|6|2||sl|2|EN|
conger-myriaster|Congro-japonês|Conger myriaster|p|9|33|55,100,.238,1.62|320,830,,|p|6|3|f|usl|023||
sebastiscus-marmoratus|Peixe-escorpião-japonês|Sebastiscus marmoratus|p|9|91|19.9,36.2,.135,.866|,,,|p|2|1||scl|023||v
sebastolobus-macrochir|Peixe-escorpião-de-fundo|Sebastolobus macrochir|p|9|42|26.4,44,.248,1.15|257,1537,,|p|2|2||scl|2||
lateolabrax-japonicus|Robalo-japonês|Lateolabrax japonicus|p|9|23|16.1,102,.056,8.7|5,,,|p|3|3||cm|2||
paralichthys-olivaceus|Linguado-japonês|Paralichthys olivaceus|p|9|0|56.6,103,1.9,9.1|10,200,,|p|5|3||cs|02||
platycephalus-fuscus|Cabeça-chata-australiano|Platycephalus fuscus|p|9|23|66,120,1.65,15|0,30,,|p|3|3||cs|02||
chrysophrys-auratus|Pargo-australiano|Chrysophrys auratus|p|9|19|40,130,1.27,20|0,200,,|p|3|3||cm|2|LC|
argyrosomus-japonicus|Roncadeira-austral|Argyrosomus japonicus|p|9|14|99.6,181,12.4,75|,,,|p|3|4||cs|02||
heterodontus-portusjacksoni|Tubarão-de-Port-Jackson|Heterodontus portusjacksoni|p|9|78|137,165,21.1,38|0,275,,|p|7|3||sl|23|LC|t
orectolobus-maculatus|Tubarão-carpete|Orectolobus maculatus|p|9|43|180,320,42.3,254.7|0,248,0,110|p|7|5||sl|23|LC|t
hapalochlaena-maculosa|Polvo-de-anéis-azuis|Hapalochlaena maculosa|o|9|72|12.1,22,.017,.1|0,50,,|o||4||cs|023|LC|
enteroctopus-dofleini|Polvo-gigante-do-Pacífico|Enteroctopus dofleini|o|9|94|165,300,33,198.2|0,1500,,|a||4||s|02|LC|
todarodes-pacificus|Lula-japonesa|Todarodes pacificus|l|9|55|30,50,.108,.5|0,500,0,100|p|12|1||osu|2|LC|
macrocheira-kaempferi|Caranguejo-aranha-japonês|Macrocheira kaempferi|c|9|33|16.5,30,2.26,13.6|50,400,50,200|a||3||s|02||
jasus-edwardsii|Lagosta-espinhosa-australiana|Jasus edwardsii|c|9|91|31.9,58,.832,5|5,200,,|a||2||s|023|LC|
chaenocephalus-aceratus|Peixe-gelo-antártico|Chaenocephalus aceratus|p|b|41|50,72,.745,3.7|5,770,,|p|10|2||sc|2||
champsocephalus-gunnari|Peixe-gelo-de-nadadeiras|Champsocephalus gunnari|p|b|65|35,66,.276,2|0,700,30,250|p|10|2||sc|2||
dissostichus-eleginoides|Merluza-negra|Dissostichus eleginoides|p|b59|96|70,215,4.35,152.7|50,3850,70,1500|p|3|5|f|ucm|23||
dissostichus-mawsoni|Merluza-dentuda-antártica|Dissostichus mawsoni|p|b|71|127.3,200,28.7,80|0,2200,88,1600|p|3|5|f|ucm|2||
boreogadus-saida|Bacalhau-polar|Boreogadus saida|p|b|95|25,40,.13,.582|0,400,,|p|3|1||cm|23||
arctogadus-glacialis|Bacalhau-ártico|Arctogadus glacialis|p|b|107|17.9,32.5,.064,.404|0,1000,,|p|3|2|f|ucm|023||
somniosus-microcephalus|Tubarão-da-Groenlândia|Somniosus microcephalus|p|b|77|302.5,550,350.2,775|0,2992,200,600|p|11|5|f|usl|02|NT|p
mitsukurina-owstoni|Tubarão-duende|Mitsukurina owstoni|p|b|102|200,617,58.8,210|30,1300,270,960|p|7|5|f|usl|23|LC|
chlamydoselachus-anguineus|Tubarão-cobra|Chlamydoselachus anguineus|p|b|101|110,200,7.22,46|0,1570,120,1280|p|6|4|f|usl|023|LC|t
etmopterus-spinax|Tubarão-lanterna|Etmopterus spinax|p|b|76|45,60,.4,.85|200,2490,200,500|p|7|2|f|usl|2|LC|
chimaera-monstrosa|Quimera|Chimaera monstrosa|p|b|101|82.5,150,1.75,11|40,1400,300,500|p|10|4|f|usc|023|NT|t
melanocetus-johnsonii|Peixe-pescador-abissal|Melanocetus johnsonii|p|b|48|9.9,18,.02,.12|100,4500,100,1500|p|10|2|f|usc|023|LC|
stomias-boa|Peixe-dragão|Stomias boa|p|b|50|17.7,32.2,.01,.068|200,2173,,|p|10|2|f|usc|023|LC|
argyropelecus-hemigymnus|Peixe-machado|Argyropelecus hemigymnus|p|b|50|2.8,5.1,0,.001|0,2400,100,700|p|10|2|f|usc|02|LC|
macropinna-microstoma|Peixe-olhos-de-barril|Macropinna microstoma|p|b|50|8.2,15,.007,.042|16,1267,,|o|10|4|f|usc|023||
chauliodus-sloani|Peixe-víbora|Chauliodus sloani|p|b|50|19.2,35,.015,.098|200,4700,494,1000|p|10|2|f|usc|023|LC|
regalecus-glesne|Peixe-remador|Regalecus glesne|p|b|59|300,800,38.9,272|20,1000,20,200|o|6|5|f|usl|2|LC|
bathypterois-grallator|Peixe-trípode|Bathypterois grallator|p|b|34|30,43.4,.128,.388|878,4720,,|p|10|2|f|usc|23|LC|
psychrolutes-marcidus|Peixe-bolha-australiano|Psychrolutes marcidus|p|b|42|16.5,30,.024,.158|600,1200,,|p|10|2|f|usc|023||
eurypharynx-pelecanoides|Enguia-pelicano|Eurypharynx pelecanoides|p|b|8|55,100,.185,1.15|500,7625,1200,1400|p|6|3|f|usl|23|LC|
vampyroteuthis-infernalis|Lula-vampira|Vampyroteuthis infernalis|l|b|49|7.2,13,.085,.5|100,3000,900,1100|o|12|4|f|osu|023||
histioteuthis-bonnellii|Lula-joia|Histioteuthis bonnellii|l|b|53|18.2,33,.839,5|1,2000,,|p|12|3|f|osu|023|LC|
gonatus-fabricii|Lula-do-Ártico|Gonatus fabricii|l|b|52|21.2,38.5,.083,.5|0,2700,,|p|12|2|f|osu|023|LC|
bathynomus-giganteus|Isópode-gigante|Bathynomus giganteus|c|b|42|27.5,50,.283,1.7|310,2300,365,730|a||3|f|s|023||
paralithodes-camtschaticus|Caranguejo-real-vermelho|Paralithodes camtschaticus|c|b|39|12.1,22,1.66,10|0,240,,|a||3||s|023||`;
// </TABELA>
const ESPECIES=(()=>{
 const lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // mesma espécie com outro id: o antigo fica, porque é ele que está no álbum dos saves
 const VELHO={parati:'mugil-curema',betara:'menticirrhus-americanus',pescada:'cynoscion-leiarchus',corvina:'micropogonias-furnieri',peva:'centropomus-parallelus',robalo:'centropomus-undecimalis',miraguaia:'pogonias-courbina',prejereba:'lobotes-surinamensis',camurupim:'megalops-atlanticus',tainha:'mugil-liza',bagre:'genidens-genidens',siri:'callinectes-danae',baiacu:'sphoeroides-testudineus',linguado:'paralichthys-orbignyanus',cavalo:'hippocampus-erectus',mero:'epinephelus-itajara',
  palhaco:'amphiprion-ocellaris',cirurgiao:'paracanthurus-hepatus',borboleta:'chaetodon-striatus',budiao:'sparisoma-viride',moreia:'gymnothorax-funebris',polvo:'octopus-vulgaris',leao:'pterois-volitans',napoleao:'cheilinus-undulatus',sardinha:'sardinella-brasiliensis',cavala:'scomberomorus-cavalla',lulinha:'doryteuthis-pleii',mahi:'coryphaena-hippurus',atum:'thunnus-thynnus',vela:'istiophorus-platypterus',
  machadinha:'argyropelecus-hemigymnus',vibora:'chauliodus-sloani',pelicano:'eurypharynx-pelecanoides',tamboril:'melanocetus-johnsonii',dragao:'stomias-boa',regaleco:'regalecus-glesne'};
 const id=Object.fromEntries(Object.entries(VELHO).map(([v,n])=>[n,v]));
 // estas duas viraram gigantes de observar: saem do anzol, mas quem já pegou continua com elas no álbum e no aquário
 const GIGANTE={lua:'mola-mola',colossal:'mesonychoteuthis-hamiltoni'};
 // quem é da Austrália e quem é do gelo do sul ou do norte, dentro das regiões que juntam dois lugares. O JSON não separa: é a distribuição conhecida de cada um
 const LUGAR2={9:{17:'platycephalus-fuscus chrysophrys-auratus heterodontus-portusjacksoni orectolobus-maculatus hapalochlaena-maculosa jasus-edwardsii argyrosomus-japonicus seriola-rivoliana'.split(' '),13:'argyrosomus-japonicus seriola-rivoliana'.split(' ')},
  11:{15:'boreogadus-saida arctogadus-glacialis somniosus-microcephalus gonatus-fabricii paralithodes-camtschaticus'.split(' '),16:'chaenocephalus-aceratus champsocephalus-gunnari dissostichus-eleginoides dissostichus-mawsoni'.split(' ')}};
 // de fora, na região dividida, um peixe de mar quente vai para os dois lados; o de fundo frio só para onde o frio é
 function ambientes(j,regs,tags){const o=[];for(const r of regs)if(r==0){const m=/m/.test(tags),e=/e/.test(tags);o.push(...(m?[1,0]:e?[0,1]:[0]))}else if(r==9){const A=LUGAR2[9][17].includes(j);if(!A||LUGAR2[9][13].includes(j))o.push(13);if(A||regs[0]!=9)o.push(17)}else if(r==11)o.push(LUGAR2[11][15].includes(j)?15:LUGAR2[11][16].includes(j)?16:6);else o.push(...REGIOES[r].envs);return[...new Set(o)]}
 const IS={m:'minhoca',a:'massa',c:'camarao',s:'sardinha',o:'colher',l:'lula',u:'lume'},MO={p:'pesca',s:'solta',a:'armadilha',c:'coleta',o:'observar'},ESTM=['comum_cm','max_cm','comum_kg','max_kg'];
 const num=s=>s===''?null:+s;
 // desenho simples por tipo, só para quem ainda não tem arte própria
 const CRU={p:{h:.32,k:.56,c:['#4f6f80','#b9cbd0','#f2f5f0','#8aa0a8','#33474f'],tail:'fork',dor:[.32,.68,.4,'tri']},c:{t:'crab',c:['#8a4a34','#c07a52','#e6c9a0','#e8663c']},l:{t:'squid',c:['#c85a6a','#f2a0a0','#ffe0d8','#7f2f44']},o:{t:'octo',c:['#a8503c','#d8785a','#ffb89a','#6f2a1c']},k:{t:'crab',c:['#8a7a64','#b8a88c','#e6dcc4','#6f5f4a']}};
 const velho=Object.fromEntries(FISH.map(f=>[f.id,f])),arte=(j,v,t)=>typeof ARTE!='undefined'&&ARTE[j]||v&&v.a||CRU[t],curio=(j,v)=>typeof CURIO!='undefined'&&CURIO[j]||v&&v.f||'';

 // ---------- Tamanho e peso ----------
 // q (0 a 1) é o sorteio de cada peixe, o mesmo número que o save guarda no aquário. Perto da mediana dá o tamanho comum; o último pedaço sobe devagar até o recorde:
 // passar de 90% do máximo acontece mais ou menos 1 vez em 700
 const QM=.36;                                                    // mediana do sorteio
 const sorteia=(R=Math.random)=>Math.pow(R(),1.47);
 // espécie antiga sem tamanho na tabela: ele sai do peso, pela mesma conta do balde e da mão (completa, em namao.js)
 function cm(sp,q){if(!sp.cm)return Math.cbrt(Math.max(.001,peso(sp,lim(+q||0,0,1)))/.012)*9.7;const[c,m]=sp.cm,g=Math.min(c*1.38,c+(m-c)*.6),a=c*.6;q=lim(q,0,1);if(q<QM)return a+(c-a)*q/QM;if(q<.87)return c+(g-c)*(q-QM)/(.87-QM);return g+(m-g)*Math.pow((q-.87)/.13,5)}
 function acha(sp,l){let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;cm(sp,m)<l?a=m:b=m}return(a+b)/2}
 // o peso cresce com o cubo do tamanho; a gordura do bicho vai da que ele tem no tamanho comum até a do recorde
 function quilos(sp,l){const[c,m]=sp.cm,[k,M]=sp.kgs,t=m>c&&l>c?Math.log(l/c)/Math.log(m/c):0;return l**3*k/c**3*Math.pow(M*c**3/(k*m**3),t)}
 const peso=(sp,q)=>sp.cm?quilos(sp,cm(sp,q)):sp.kg[0]+(sp.kg[1]-sp.kg[0])*Math.pow(q,1.15);

 // ---------- Fundura ----------
 // Mar de centenas de metros não cabe numa pescaria: nos lugares fundos, `pf` metros de linha no jogo valem os `m` metros de verdade, com o começo mais esticado
 const esc=E=>E.m>=250?.55:1,real=(E,y)=>E.m*Math.pow(lim(y/(E.pf||E.m),0,1),1/esc(E)),jogo=(E,m)=>(E.pf||E.m)*Math.pow(lim(m/E.m,0,1),esc(E));
 // onde o peixe fica na coluna de água (0 superfície, 1 fundo) num ambiente
 function faixa(sp,env){if(sp.dv&&env==sp.dv[2])return sp.dv;const E=ENVS[env],t=sp.tags||'';if(!sp.pr)return sp.d;if(/s/.test(t))return[.03,.28];if(/[fpral]/.test(t)&&!/o/.test(t))return/r/.test(t)?[.45,.95]:[.74,.97];
  const[a,b,u,w]=sp.pr,k=esc(E),y=v=>Math.pow(lim(v/E.m,0,1),k);let i=y(u??a??0),j=y(w??b??E.m*.8);i=lim(i,.04,.8);j=lim(j,i+.18,.96);return[i,j]}

 // ---------- Junta ----------
 const base=TAB.split('\n').map(s=>{const[j,n,ci,tipo,rg,am,me,pf,mo,br,ra,fl,is,es,iu,pe]=s.split('|'),v=velho[id[j]],[c,m,k,M]=me.split(',').map(Number),pr=pf.split(',').map(num),regs=[...rg].map(x=>parseInt(x,16)),[tags,amb]=AMB[+am].split('|');
  const o={id:id[j]||j,jid:j,n,ci,tipo,reg:regs[0],regs,cm:[c,m],kgs:[k||.0005,M],pr,modo:MO[mo],briga:br===''?null:ESTILOS[+br],r:ra-1,cota:fl.includes('q')?1:0,fundo:fl.includes('f')?1:0,b:[...is].map(x=>IS[x]),est:[...es].map(i=>ESTM[+i]),iucn:iu||null,perigo:pe||null,tags,amb,c:v?v.c:tipo=='l'?'n':'',a:arte(j,v,tipo),f:curio(j,v)};
  o.es=ambientes(j,regs,tags);if(v){const casa=v.e==3||v.e==2?o.es[0]:v.e;if(o.es.includes(casa)&&o.reg==REGIOES.findIndex(r=>r.envs.includes(casa)))o.es=[casa,...o.es.filter(x=>x!=casa)];if(o.es.includes(v.e))o.dv=[v.d[0],v.d[1],v.e]}
  o.e=o.es[0];o.v=ENVS[o.e].v;if(v)o.vt=ENVS[v.e].v;o.prot=o.modo=='solta'?1:0;o.L=Math.round(lim(4.5*Math.sqrt(c),14,88));o.kg=[quilos(o,cm(o,0)),M];o.d=faixa(o,o.e).slice(0,2);return o});
 const tem=new Set(base.map(s=>s.id));
 // o resto do elenco antigo: água doce e os que o JSON não tem. Continuam como extras, fora da conta das 300
 const extra=FISH.filter(f=>!tem.has(f.id)).map(f=>{const g=GIGANTE[f.id];return Object.assign(f,{jid:g||null,extra:1,es:f.es||[f.e],reg:REGIOES.findIndex(r=>r.envs.includes(f.e)),regs:[],tipo:'p',modo:g?'observar':f.prot?'solta':'pesca',gigante:g||null,tags:'',v:ENVS[f.e].v,briga:f.e==2||f.e==3?null:/agua|dumbo/.test(f.id)?'peso_morto':f.id=='martelo'?'serrador':f.id=='chita'?'colado':'cabecada',cota:0,fundo:f.e==6?1:0})});
 FISH.length=0;FISH.push(...base,...extra.filter(f=>!f.gigante));for(const f of[...base,...extra])SP[f.id]=f;
 const porJid=Object.fromEntries(base.map(s=>[s.jid,s]));

 // ---------- Quem está na água ----------
 // Quanto cada letra do ambiente gosta de cada tipo de lugar. Lugar aberto ou desconhecido: tudo vale 1
 const GOSTA={mangue:{m:2.4,e:1.2,l:1,i:1,p:.35,a:.4,c:.45,o:.08,s:.3,r:.2,v:1},pedra:{p:2.2,r:2.2,c:.7,e:.7,m:.5,s:.6,o:.35,a:.3,f:.6,v:1},canal:{e:1.1,f:1.3,l:1.2,o:1,c:1.2,a:.8,p:.4,m:.4,s:.9},praia:{a:2,c:1.1,e:.9,f:1,s:.8,o:.3,p:.2,b:1.6},largada:{}};
 const RARO=[58,26,11,4,1.3],MANGUE=/^m[^prc]*$/;                 // MANGUE: só vive ali
 // o: env; lamina: metros de água no lugar; y: fundura da isca em metros (os dois de verdade, null se não importa); lugar: chave de GOSTA; noite, chuva (0 a 1);
 // fundo: tem equipamento de mar profundo; modos: quais modos contam (padrão, os que mordem anzol). Devolve [[espécie, peso], ...]
 function naAgua(o){const E=ENVS[o.env],modos=o.modos||['pesca','solta'],G=GOSTA[o.lugar],lam=o.lamina??E.m,L=[];
  for(const sp of FISH){if(!sp.es.includes(o.env)||!modos.includes(sp.modo)||sp.fundo&&!o.fundo&&!(sp.extra&&o.env!=6))continue;if(sp.c=='n'&&o.noite===false||sp.c=='d'&&o.noite===true||sp.c=='c'&&o.chuva!==undefined&&o.chuva<.22)continue;
   let k=RARO[sp.r];if(G&&sp.tags){let g=0;for(const l of sp.tags)g=Math.max(g,G[l]??0);if(MANGUE.test(sp.tags)&&o.lugar!='mangue')continue;k*=g||.05}
   if(sp.pr){// no estuário e na beira o mínimo da tabela não vale: ele vem de onde a espécie foi medida, e tainha ou papa-terra vivem no raso
    const[a,b,u,w]=sp.pr,min=/[emab]/.test(sp.tags)||/^c/.test(sp.tags)?Math.min(a??0,1):a??0;if(lam<min*.95)continue;
    if(o.y!==undefined&&o.y!==null){const y=o.y,chao=/[fplra]/.test(sp.tags)&&!/[os]/.test(sp.tags);if(y>(b??1e9)*1.05)continue;if(/s/.test(sp.tags))k*=y<8?1:.25;else if(chao)k*=lam-y<Math.max(2.5,lam*.15)?1:/r/.test(sp.tags)?.45:.18;else if(u!==null&&u!==undefined&&y<u)k*=.35;else if(w!==null&&w!==undefined&&y>w)k*=.35;if(y<min*.8&&!chao)k*=.2}}
   L.push([sp,k])}return L}
 const escolhe=(L,R=Math.random)=>{let t=0;for(const v of L)t+=v[1];let r=R()*t;for(const v of L)if((r-=v[1])<=0)return v[0];return L.length?L[L.length-1][0]:null};
 return{base,extra,id,VELHO,GIGANTE,porJid,cm,peso,quilos,q:acha,sorteia,faixa,real,jogo,naAgua,escolhe,GOSTA,da:r=>base.filter(s=>s.reg==r)};
})();
if(typeof module!='undefined')module.exports={ESPECIES,REGIOES,ESTILOS};
