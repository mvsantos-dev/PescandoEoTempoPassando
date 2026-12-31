// A Baía de Paranaguá de verdade: costa, relevo, fundo, maré e corrente. Só contas, sem tela; roda no node (testes/baia.js).
// Os números saem das imagens da pasta baia/, geradas fora do jogo a partir de dados abertos (docs/creditos.md). Nada aqui serve para navegar.
//
// Medidas: x para leste, z para norte, em metros do jogo, com zero no Santuário do Rocio. Só a distância encolhe (ESCALA).
// Altura, profundidade e maré ficam em metros de verdade. Os morros encolhem um pouco (MORRO), senão viram agulhas.
const BAIA=(()=>{
 const ESCALA=1/5,MORRO=.6,LAT0=-25.506952,LON0=-48.531048,KX=100476,KY=110840;   // metros por grau nesta latitude
 const lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},mist=(a,b,t)=>a+(b-a)*t;
 // tipo de terreno, na mesma ordem do gerador
 const AGUA=0,MATA=1,MANGUE=2,CIDADE=3,AREIA=4,LAMA=5,BREJO=6,PORTO=7,ROCHA=8;

 // ---------- Lugares ----------
 // lat e lon da tabela 1 de docs/baia-mapa.md. São pontos de referência, não rotas.
 const LUGARES={rocio:['Santuário do Rocio',-25.506952,-48.531048],porto:['Porto',-25.501667,-48.516667],centro:['Centro histórico',-25.52144,-48.50889],valadares:['Valadares',-25.535,-48.49194],cotinga:['Ilha da Cotinga',-25.52394,-48.45235],rasa:['Ilha Rasa da Cotinga',-25.52222,-48.42972],cobras:['Ilha das Cobras',-25.48147,-48.43077],
  antonina:['Antonina',-25.430278,-48.712778],felix:['Ponta do Félix',-25.455,-48.678333],laranjeiras:['Baía das Laranjeiras',-25.34448,-48.37026],guaraquecaba:['Guaraqueçaba',-25.2984,-48.329],pecas:['Ilha das Peças',-25.35562,-48.24645],superagui:['Superagui',-25.35245,-48.16832],mel:['Ilha do Mel',-25.535278,-48.331111],fortaleza:['Fortaleza',-25.510556,-48.311306],farol:['Farol das Conchas',-25.539167,-48.290833],encantadas:['Encantadas',-25.571234,-48.315559],pontal:['Pontal do Sul',-25.57478,-48.36149],galheta:['Galheta',-25.566667,-48.316667]};
 const pos=(lat,lon)=>[(lon-LON0)*KX*ESCALA,(lat-LAT0)*KY*ESCALA],geo=(x,z)=>[LAT0+z/ESCALA/KY,LON0+x/ESCALA/KX],lugar=k=>pos(LUGARES[k][1],LUGARES[k][2]);
 // onde o barco começa em cada lugar: [x,z] em metros reais e para onde olha (graus a partir do norte)
 const PARTIDA={rocio:[-120,520,62],porto:[1500,900,150],centro:[2690,-1650,260],valadares:[4100,-2350,240],cotinga:[4700,-250,120],rasa:[7600,-250,120],cobras:[9300,2450,75],
  antonina:[-17330,8250,285],felix:[-14250,6150,205],laranjeiras:[19620,12700,65],guaraquecaba:[19850,22950,60],pecas:[19330,5450,70],superagui:[28150,5500,60],mel:[23450,-2750,140],fortaleza:[22340,-130,225],farol:[23850,-3130,145],encantadas:[21230,-6720,115],pontal:[17600,-6050,220],galheta:[20700,-7000,130]};

 // ---------- Dados ----------
 // perto: 20 m reais por célula, em pedaços de 128 por 128. longe: 240 m, tudo. corr: corrente e distância até o mar, 160 m
 const PT={c:20,x:-23040,z:30720,i:23,j:18,n:128,W:2944,H:2304},LG={c:240,x:-47118,z:56191,W:418,H:461},CR={c:160,x:-29800,z:33000,W:464,H:309};
 // Pedaços que existem na pasta (#). Os outros não são falha: só mar fundo (~) ou só terra longe da água (.), e ali vale o mapa geral
 const HA=['...............####....','............######.....','............###########','.........##############',
  '.........##############','##.......#############.','##........########.####','#####.....########.##.#',
  '#####.....#######..####','.#########.#######.####','######################~','#####################~~',
  '.###################~~~','.....##..##########~~~~','.........##########~~~~','..............#####~~~~',
  '.............###~~~~~~~','............####~~~~~~~'];
 const ha=(i,j)=>i>=0&&j>=0&&i<PT.i&&j<PT.j&&HA[j][i]=='#';
 // Pd, Ph e Pt: distância (dm), altura (cm) e tipo de cada pedaço que já chegou
 const Pd=[],Ph=[],Pt=[],NP=PT.n*PT.n;let P=0,L=null,K=null;
 const dec=(v,m)=>{const k=(v-128)/127;return k*Math.abs(k)*m},alto=(v,m)=>{const k=v/255;return k*k*m};
 // px: bytes da imagem, 4 por ponto (ou b por ponto, no node)
 function lePerto(i,j,px,b=4){const d=new Int16Array(NP),h=new Int16Array(NP),t=new Uint8Array(NP),q=j*PT.i+i;for(let o=0;o<NP;o++){const a=o*b,ag=px[a]>=128;d[o]=Math.round(dec(px[a],2500)*10);t[o]=px[a+2];h[o]=Math.round((ag?.6-alto(px[a+1],36):alto(px[a+1],260))*100)}if(!Pd[q])P++;Pd[q]=d;Ph[q]=h;Pt[q]=t}
 // f: fundo estimado, só na água; h: altura, só na terra
 function leLonge(px,b=4){const n=LG.W*LG.H;L={d:new Float32Array(n),h:new Float32Array(n),f:new Float32Array(n),t:new Uint8Array(n)};for(let i=0;i<n;i++){const ag=px[i*b]>=128;L.d[i]=dec(px[i*b],2500);L.h[i]=ag?0:alto(px[i*b+1],1900);L.f[i]=ag?.6-alto(px[i*b+1],36):.3;L.t[i]=px[i*b+2]}}
 function leCorrente(px,b=4){const n=CR.W*CR.H;K={x:new Float32Array(n),z:new Float32Array(n),k:new Float32Array(n)};for(let i=0;i<n;i++){K.x[i]=dec(px[i*b],2.1);K.z[i]=dec(px[i*b+1],2.1);K.k[i]=px[i*b+2]/4}}
 // média entre as quatro células em volta. X,Z em metros reais
 const bil=(a,g,X,Z)=>{const u=lim((X-g.x)/g.c-.5,0,g.W-1.001),v=lim((g.z-Z)/g.c-.5,0,g.H-1.001),i=u|0,j=v|0,f=u-i,k=v-j,o=j*g.W+i;return(a[o]*(1-f)+a[o+1]*f)*(1-k)+(a[o+g.W]*(1-f)+a[o+g.W+1]*f)*k};
 const cel=(a,g,X,Z)=>a[lim((g.z-Z)/g.c|0,0,g.H-1)*g.W+lim((X-g.x)/g.c|0,0,g.W-1)];
 // o pedaço em que o ponto cai, se já chegou; senão -1
 const qual=(X,Z)=>{const i=Math.floor((X-PT.x)/2560),j=Math.floor((PT.z-Z)/2560);if(i<0||j<0||i>=PT.i||j>=PT.j)return-1;const q=j*PT.i+i;return Pd[q]?q:-1};
 const noTrecho=(X,Z)=>qual(X,Z)>=0;
 // a mesma média nos pedaços. Na emenda com um que falta, repete a última célula do pedaço do ponto (q)
 function bilP(A,q,X,Z){const u=(X-PT.x)/20-.5,v=(PT.z-Z)/20-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,k=v-j,x=i&127,y=j&127;if(x<127&&y<127&&i>=0&&j>=0){const a=A[(j>>7)*PT.i+(i>>7)];if(a){const o=y*128+x;return(a[o]*(1-f)+a[o+1]*f)*(1-k)+(a[o+128]*(1-f)+a[o+129]*f)*k}}
  const qi=q%PT.i*128,qj=(q/PT.i|0)*128,g=(I,J)=>{const a=I>=0&&J>=0&&I<PT.W&&J<PT.H&&A[(J>>7)*PT.i+(I>>7)];return a?a[(J&127)*128+(I&127)]:A[q][lim(J-qj,0,127)*128+lim(I-qi,0,127)]};return(g(i,j)*(1-f)+g(i+1,j)*f)*(1-k)+(g(i,j+1)*(1-f)+g(i+1,j+1)*f)*k}
 const celP=(q,X,Z)=>Pt[q][((PT.z-Z)/20&127)*128+((X-PT.x)/20&127)];

 // ---------- Terreno ----------
 // distância até a margem em metros do jogo: + na água, - na terra
 function dist(x,z){const X=x/ESCALA,Z=z/ESCALA,q=qual(X,Z);return(q>=0?bilP(Pd,q,X,Z)*.1:L?bil(L.d,LG,X,Z):500)*ESCALA}
 const tipo=(x,z)=>{const X=x/ESCALA,Z=z/ESCALA,q=qual(X,Z);return q>=0?celP(q,X,Z):L?cel(L.t,LG,X,Z):0};
 const morro=h=>h<20?h:20+(h-20)*MORRO;
 // A linha de costa do OpenStreetMap é a da maré alta. BEIRA: altura dela em relação ao nível médio (estimado)
 // No mangue a árvore da frente nasce perto do nível médio: na cheia a água entra nas raízes, na baixa elas ficam de fora
 const BEIRA=.8,RAIZ=.1;
 // quanto da margem por perto é mangue, de 0 a 1, em quadrados de 40 m reais. Calcula quando precisa e guarda
 const MC=40,MW=Math.ceil(PT.W*PT.c/MC)+2,MH=Math.ceil(PT.H*PT.c/MC)+2;let mgl=null;
 function mangal(i,j){i=lim(i,0,MW-1);j=lim(j,0,MH-1);if(!mgl)mgl=new Int16Array(MW*MH).fill(-1);const o=j*MW+i;if(mgl[o]>=0)return mgl[o]*.001;const X=PT.x+i*MC,Z=PT.z-j*MC;let n=0,m=0,tudo=true;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const x=X+a*20,z=Z+b*20;const g=qual(x,z);if(g<0){if(ha(Math.floor((x-PT.x)/2560),Math.floor((PT.z-z)/2560)))tudo=false;continue}const t=celP(g,x,z);if(t==AGUA||t==LAMA)continue;const q=1/(1+(a*a+b*b)*.18);n+=q;if(t==MANGUE)m+=q}const v=n?sv(.25,.75,m/n):0;if(tudo)mgl[o]=v*1000;return v}
 function beira(X,Z){const u=(X-PT.x)/MC,v=(PT.z-Z)/MC,i=Math.floor(u),j=Math.floor(v),f=u-i,k=v-j,m=(mangal(i,j)*(1-f)+mangal(i+1,j)*f)*(1-k)+(mangal(i,j+1)*(1-f)+mangal(i+1,j+1)*f)*k;return mist(BEIRA,RAIZ,m)}
 // Emenda: o mapa geral é uma média de 240 m e o pedaço tem 20 m, então o fundo dos dois não bate (até 4,6 m de degrau perto da Galheta). Nos últimos EMENDA metros do pedaço
 // que faz divisa com um que não existe, um vira o outro aos poucos. lado: 1 oeste, 2 leste, 4 norte, 8 sul, 16 falta alguém na diagonal
 const EMENDA=150,LP=PT.c*PT.n,lado=HA.map((l,j)=>[...l].map((c,i)=>c=='#'?(ha(i-1,j)?0:1)|(ha(i+1,j)?0:2)|(ha(i,j-1)?0:4)|(ha(i,j+1)?0:8)|([[-1,-1],[1,-1],[-1,1],[1,1]].every(([a,b])=>ha(i+a,j+b))?0:16):0)).flat();
 const longe=(X,Z)=>{const d=L?bil(L.d,LG,X,Z)*ESCALA:100;return d>0?mist(BEIRA,L?Math.min(.3,bil(L.f,LG,X,Z)):-4,sv(0,16,d)):BEIRA+Math.min(1.2,-d*.05)};
 function junta(q,X,Z,h){const l=lado[q];if(!l)return h;const u=(X-PT.x)-q%PT.i*LP,v=(PT.z-Z)-(q/PT.i|0)*LP;let m=EMENDA;if(l&1)m=Math.min(m,u);if(l&2)m=Math.min(m,LP-u);if(l&4)m=Math.min(m,v);if(l&8)m=Math.min(m,LP-v);
  // no canto, o que falta pode ser só o pedaço da diagonal
  const a=u<LP/2?-1:1,b=v<LP/2?-1:1,i=q%PT.i,j=q/PT.i|0;if(m>=EMENDA&&!ha(i+a,j+b))m=Math.min(m,Math.hypot(a<0?u:LP-u,b<0?v:LP-v));return m>=EMENDA?h:mist(Math.min(.55,longe(X,Z)),h,sv(0,EMENDA,m))}
 // altura do chão em metros, a partir do nível médio do mar. Negativo: fundo. Sem as árvores
 // junto do cais, onde o fundo cai logo, a rampa da margem é curta (5 m em vez de 14). A passagem de uma para a outra é contínua: virar de uma vez em 6 m de fundo dava uma parede
 function chao(x,z){const X=x/ESCALA,Z=z/ESCALA,q=qual(X,Z);if(q<0)return longe(X,Z);
  const d=bilP(Pd,q,X,Z)*.1*ESCALA,h=bilP(Ph,q,X,Z)*.01;if(d>14)return junta(q,X,Z,Math.min(h,.55));const b=beira(X,Z);if(d<=0)return b+Math.min(1.2,-d*.06);return mist(b,junta(q,X,Z,Math.min(h,.55)),sv(0,mist(14,5,sv(-5,-9,h)),d))}
 // topo do que se vê em terra (copa das árvores, morro, chão da cidade)
 function topo(x,z){const X=x/ESCALA,Z=z/ESCALA,q=qual(X,Z);if(q<0)return L?morro(bil(L.h,LG,X,Z)):0;return morro(Math.max(0,bilP(Ph,q,X,Z)*.01))}
 // relevo de longe, para a serra no horizonte. Metros reais de entrada
 const serra=(X,Z)=>L&&X>LG.x&&X<LG.x+LG.W*LG.c&&Z<LG.z&&Z>LG.z-LG.H*LG.c?bil(L.h,LG,X,Z):0;

 // só o mapa geral, para desenhar a baía inteira: [distância da margem em metros reais, tipo, altura, fundo]
 const geral=(X,Z)=>[bil(L.d,LG,X,Z),cel(L.t,LG,X,Z),bil(L.h,LG,X,Z),bil(L.f,LG,X,Z)];

 // ---------- Maré ----------
 // Componentes M2 e S2 (m) e atraso da preamar e da baixa-mar (minutos) em relação à Galheta, na sizígia e na quadratura: tabela 4.
 // km: distância pela água até a boca, medida no mapa. Entre um lugar e outro, interpola.
 const MARE=[[0,.76,.11,0,0,0,0],[14.2,.94,.10,69,55,91,75],[22.4,.95,.10,88,68,106,93],[44.1,1.19,.18,100,110,132,151]],CICLO=12.4206,DESCE=6.92/CICLO;
 const doMar=(x,z)=>K?bil(K.k,CR,x/ESCALA,z/ESCALA):22.4;
 function tabua(km,o=[]){let i=0;while(i<MARE.length-2&&km>MARE[i+1][0])i++;const a=MARE[i],b=MARE[i+1],t=lim((km-a[0])/(b[0]-a[0]),0,1);for(let q=1;q<7;q++)o[q-1]=mist(a[q],b[q],t);return o}
 // hora: hora do dia; lua: idade em dias. Devolve o nível em metros a partir do médio
 const tb=[];
 function mare(hora,lua,km){tabua(km,tb);const par=Math.cos(4*Math.PI*lua/29.53),siz=.5+.5*par,A=tb[0]+tb[1]*par,k=2/24,hm=hora-lua*24/29.53;let f=(k*(hm-12)-.7/6.2832)+88/60/CICLO;f-=Math.floor(f);
  const pm=mist(tb[4],tb[2],siz)/60/CICLO,bm=DESCE+mist(tb[5],tb[3],siz)/60/CICLO,F=bm-pm;let u=f-pm;u-=Math.floor(u);return A*(u<F?Math.cos(Math.PI*u/F):-Math.cos(Math.PI*(u-F)/(1-F)))}
 // quanto a água sobe por hora, em metros
 const sobe=(hora,lua,km)=>(mare(hora+.05,lua,km)-mare(hora-.05,lua,km))*10;
 const PICO=1.05*6.2832/CICLO;                                    // m por hora na sizígia em Paranaguá
 // Corrente em m/s do jogo. O sentido e a força de cada lugar saem da conta do volume de água que entra e sai (gerador), ajustada
 // às velocidades publicadas na tabela 5. Como a distância encolhe, a corrente encolhe junto. A vazante é mais forte que a enchente.
 const co=[0,0];
 function corrente(x,z,s){co[0]=co[1]=0;if(!K)return co;const X=x/ESCALA,Z=z/ESCALA,q=s/PICO*(s>0?.86:1.16)*ESCALA*sv(-.1,1.2,-chao(x,z));co[0]=bil(K.x,CR,X,Z)*q;co[1]=bil(K.z,CR,X,Z)*q;return co}

 // ---------- Vento ----------
 // pista: metros reais de água livre de onde vem o vento (dir em radianos a partir do norte). Vai aos saltos, do tamanho da distância até a margem
 function pista(x,z,dir,max=60000){if(!L)return 7000;const sx=Math.sin(dir),sz=Math.cos(dir);let r=0;for(let i=0;i<90&&r<max;i++){const X=x/ESCALA+sx*r,Z=z/ESCALA+sz*r,q=qual(X,Z),d=q>=0?bilP(Pd,q,X,Z)*.1:bil(L.d,LG,X,Z);if(d<15&&r>60)break;r+=Math.max(d*.9,40)}return lim(r,80,max)}
 // quanto da ondulação de fora chega aqui: some baía adentro (ajuste do jogo)
 const abre=(x,z)=>lim(1.2*Math.exp(-doMar(x,z)/6.5),.02,1);

 // ---------- Regiões ----------
 // Cor da água por setor: só há dado qualitativo (tabela 6), então os tons são ajuste do jogo. turb: quanto a água é turva.
 // peixe: o quanto cada espécie aparece a mais ou a menos, conforme as tabelas 7 e 8.
 const mg={peva:1.9,bandeira:1.5,parati:1.6,corvina:.8,betara:.7,enxada:.8,miraguaia:.8},ca={corvina:1.7,pescada:1.4,miraguaia:1.3,betara:1.2,peva:.8,parati:.8},
  an={bandeira:1.8,peva:1.8,parati:1.4,pescada:1.2,corvina:.7,enxada:.4,prejereba:.3,camurupim:.4},la={pescada:1.8,peva:1.6,miraguaia:1.8,bandeira:1.2},gu={miraguaia:1.8,bandeira:1.8,parati:1.6,peva:1.5,pescada:1.1,corvina:.8,enxada:.7,betara:.7},me={enxada:2,prejereba:2.2,camurupim:2,corvina:1.3};
 const REG=[
  ['rocio',-200,900,['#7d9f83','#2e4d48'],.42,{corvina:1.4,betara:1.5,parati:1.3,pescada:1.1}],
  ['porto',2000,900,['#76997f','#2b4a47'],.45,{corvina:1.5,pescada:1.3,betara:1.1,enxada:1.3,parati:.9}],
  ['itibere',2700,-1900,['#8a9468','#3d4733'],.62,mg],['valadares',4300,-2700,['#889668','#3a4634'],.6,mg],
  ['cotinga',5800,1100,['#6fa488','#275049'],.36,ca],['cotinga2',6500,-3600,['#7f9a72','#35493a'],.52,mg],['rasa',9000,-1700,['#74a184','#2b4f45'],.42,{...mg,corvina:1.1,miraguaia:1.2}],
  ['cobras',10200,2600,['#63ad92','#1f544f'],.26,{...ca,enxada:1.8,prejereba:1.5,miraguaia:1.6,peva:1.2}],['norte',-1000,4800,['#7c9c7a','#33493f'],.46,mg],
  ['antonina',-17000,8200,['#a98d58','#4d3f28'],.88,an],['felix',-14200,5700,['#a58c5c','#4b3f2a'],.82,an],['teixeira',-10500,3000,['#94905f','#424028'],.66,{...an,corvina:1}],
  ['curral',12500,8200,['#74a585','#2b5046'],.42,{...ca,peva:1.2}],['laranjeiras',18000,13500,['#6fa585','#285045'],.4,la],['medeiros',8500,14000,['#7f9b6e','#374a38'],.55,{...mg,pescada:1.3}],['itaqui',12500,21500,['#829866','#3b4a33'],.6,{...mg,pescada:1.3,miraguaia:1.3}],
  ['guaraquecaba',19500,22500,['#80996a','#3a4934'],.6,gu],['guaraquecaba2',18500,27500,['#8a9763','#40472e'],.7,gu],['pecas',19500,6000,['#68a990','#24534e'],.3,{...ca,pescada:1.6,enxada:1.3}],['pinheiros',31000,15000,['#7a9b70','#334838'],.5,{...mg,miraguaia:1.5}],['pinheiros2',33500,21500,['#84996a','#3a4a34'],.58,{...mg,miraguaia:1.4}],
  ['superagui',28500,4600,['#5fb59c','#1b5757'],.22,{pescada:1.4,peva:1.4,miraguaia:1.5,betara:1.4,corvina:1.2}],['pontal',16500,-4800,['#5cae98','#1c5453'],.24,{corvina:1.6,pescada:1.5,betara:1.7,parati:1.1}],['baguacu',19500,-1200,['#55b39c','#17575a'],.19,{...me,betara:1.4}],
  ['fortaleza',22600,300,['#50b7a2','#14595c'],.15,me],['mel',22300,-2600,['#4fb8a4','#135b5e'],.14,{...me,parati:1.3}],['farol',24600,-3300,['#46b8ae','#0f5868'],.09,{enxada:2,prejereba:2.4,camurupim:2,corvina:1.1}],['encantadas',21300,-6600,['#4ab6aa','#105764'],.1,{...me,betara:1.4}],
  ['galheta',20800,-7600,['#45b5ae','#0f5566'],.08,{enxada:1.6,prejereba:2,camurupim:2.2,corvina:1.2}],['mar',26500,-10500,['#3aa9b4','#0b4664'],.04,{prejereba:2.2,camurupim:2.4,corvina:1.2,peva:.4,parati:.6,bandeira:.7}],['mar2',29500,-2500,['#3faab0','#0d4a63'],.05,{prejereba:2.2,camurupim:2.4,corvina:1.2,peva:.4,parati:.6,bandeira:.7}]];
 const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);for(const r of REG)r[3]=r[3].map(hx);
 const BARRO=['#a68a58','#54432c'].map(hx);                       // água que desce dos rios depois da chuva
 // mistura os setores mais perto. barro: 0 a 1, a chuva dos últimos tempos
 function regiao(x,z,barro=0){const X=x/ESCALA,Z=z/ESCALA;let s=0;const o={c0:[0,0,0],c1:[0,0,0],turb:0,peixe:{},id:''};let m=0;for(const r of REG){const d=((X-r[1])**2+(Z-r[2])**2)/1e6+.6,w=1/(d*d*d);s+=w;if(w>m){m=w;o.id=r[0];o.peixe=r[5]}for(let i=0;i<3;i++){o.c0[i]+=r[3][0][i]*w;o.c1[i]+=r[3][1][i]*w}o.turb+=r[4]*w}
  const km=doMar(x,z),b=barro*.75*sv(6,26,km);for(let i=0;i<3;i++){o.c0[i]=mist(o.c0[i]/s,BARRO[0][i],b);o.c1[i]=mist(o.c1[i]/s,BARRO[1][i],b)}o.turb=mist(o.turb/s,.9,b);return o}

 // sorteio fixo por lugar: a mesma árvore e a mesma pedra sempre no mesmo canto
 const acaso=(i,j,s=0)=>{let h=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

 // ---------- Carregar ----------
 // Os dois mapas gerais vêm antes. Os pedaços entram do mais perto para o mais longe, um de cada vez, sem parar o jogo, só até onde a vista alcança (RAIO)
 let pedindo=false,erro='',quer=null,depois=null,indo=0,toca=null,cheio=false;const novos=[],FALHA={},LADO=PT.c*PT.n*ESCALA,RAIO=2650;   // novos: pedaços que acabaram de chegar, para terra.js refazer o desenho
 const espera=ms=>new Promise(k=>setTimeout(k,ms)),pega=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);ok(g.getImageData(0,0,i.width,i.height).data)}catch(e){no(e)}};i.onerror=()=>no(new Error(f));i.src='baia/'+f});
 // a rede falha: tenta de novo algumas vezes antes de desistir
 const imagem=async(f,n=3)=>{for(let i=0;;i++)try{return await pega(f)}catch(e){if(i>=n)throw e;await espera(1200*(i+1))}};
 // do ponto até o quadrado do pedaço, em metros do jogo
 const ate=(i,j,x,z)=>{const a=PT.x*ESCALA+i*LADO,b=PT.z*ESCALA-j*LADO;return Math.hypot(Math.max(a-x,x-a-LADO,0),Math.max(z-b,b-LADO-z,0))};
 // os pedaços que existem até r metros do ponto e ainda não chegaram, do mais perto para o mais longe. Os que falharam esperam a vez
 function falta(x,z,r,todos){const o=[],a=Math.floor((x-r-PT.x*ESCALA)/LADO),b=Math.floor((x+r-PT.x*ESCALA)/LADO),c=Math.floor((PT.z*ESCALA-z-r)/LADO),d=Math.floor((PT.z*ESCALA-z+r)/LADO),t=Date.now();for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){if(!ha(i,j)||Pd[j*PT.i+i])continue;const D=ate(i,j,x,z),f=FALHA[i+'_'+j];if(D<r&&(todos||!f||f.n<9&&f.t<t))o.push([D+Math.hypot(PT.x*ESCALA+(i+.5)*LADO-x,PT.z*ESCALA-(j+.5)*LADO-z)*.01,i,j])}return o.sort((p,q)=>p[0]-q[0])}
 async function um(i,j,n){const k=i+'_'+j;try{const px=await imagem('b'+k+'.png',n);if(!Pd[j*PT.i+i]){lePerto(i,j,px);novos.push([i,j])}delete FALHA[k];return true}catch(e){erro=String(e.message||e);const f=FALHA[k]||(FALHA[k]={n:0});f.n++;f.t=Date.now()+15000;return false}}
 // Fica de vigia: enquanto o barco anda, pede o que entrou no alcance da vista, um de cada vez. Os que ficaram para trás continuam guardados
 async function vigia(){for(;;){const[x,z]=quer(),f=falta(x,z,RAIO);if(!f.length){if(!cheio){cheio=true;depois&&depois()}await new Promise(k=>{toca=k;setTimeout(k,900)});toca=null;continue}cheio=false;indo=1;await um(f[0][1],f[0][2],3);indo=0}}
 async function carrega(onde,fim){if(pedindo)return pedindo;return pedindo=(async()=>{try{const[a,b]=await Promise.all([imagem('geral.png'),imagem('fluxo.png')]);leLonge(a);leCorrente(b);quer=onde;depois=fim;const[x,z]=onde();for(const[,i,j]of falta(x,z,RAIO).slice(0,6))if(!await um(i,j,3))throw new Error(erro);vigia();return true}catch(e){erro=String(e.message||e);pedindo=false;return false}})()}
 // antes de o barco aparecer em outro canto do mapa: os pedaços em volta de lá, todos juntos. Sem rede, desiste em poucos segundos e vale o mapa geral
 const chama=(x,z,r=420)=>Promise.race([Promise.all(falta(x,z,r,true).map(q=>um(q[1],q[2],1))),espera(7000)]).then(()=>toca&&toca());
 // está tudo o que há em volta deste ponto? r em metros do jogo
 const veio=(x,z,r)=>!!L&&!falta(x,z,r,true).length;
 return{ESCALA,MORRO,BEIRA,AGUA,MATA,MANGUE,CIDADE,AREIA,LAMA,BREJO,PORTO,ROCHA,LUGARES,PARTIDA,REG,PT,LG,CR,pos,geo,lugar,lePerto,leLonge,leCorrente,noTrecho,dist,tipo,chao,topo,morro,serra,geral,chama,veio,ha,RAIO,doMar,mare,sobe,tabua,corrente,pista,abre,regiao,acaso,carrega,sv,
  get pronto(){return!!(L&&K&&P)},get erro(){return erro},novos,get faltam(){if(!quer)return-1;const[x,z]=quer();return Math.max(indo,falta(x,z,RAIO).length)}}})();
if(typeof module!='undefined')module.exports=BAIA;
