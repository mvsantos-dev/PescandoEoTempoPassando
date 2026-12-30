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
 const PARTIDA={rocio:[-120,520,62],porto:[1500,900,150],centro:[2690,-1650,260],valadares:[4100,-2350,240],cotinga:[4700,-250,120],rasa:[7600,-250,120],cobras:[9300,2450,75]};

 // ---------- Dados ----------
 // perto: 20 m reais por célula, só no trecho pronto. longe: 240 m, tudo. corr: corrente e distância até o mar, 160 m
 const PT={c:20,x:-7680,z:7680,i:9,j:6,n:128,W:1152,H:768},LG={c:240,x:-47118,z:56191,W:418,H:461},CR={c:160,x:-29800,z:33000,W:464,H:309};
 let P=null,L=null,K=null;const tem=new Uint8Array(PT.i*PT.j);
 const dec=(v,m)=>{const k=(v-128)/127;return k*Math.abs(k)*m},alto=(v,m)=>{const k=v/255;return k*k*m};
 // px: bytes da imagem, 4 por ponto (ou b por ponto, no node)
 function lePerto(i,j,px,b=4){if(!P)P={d:new Int16Array(PT.W*PT.H),h:new Int16Array(PT.W*PT.H),t:new Uint8Array(PT.W*PT.H)};const n=PT.n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=(y*n+x)*b,o=(j*n+y)*PT.W+i*n+x,t=px[a+2],ag=px[a]>=128;P.d[o]=Math.round(dec(px[a],2500)*10);P.t[o]=t;P.h[o]=Math.round((ag?.6-alto(px[a+1],36):alto(px[a+1],260))*100)}tem[j*PT.i+i]=1}
 function leLonge(px,b=4){const n=LG.W*LG.H;L={d:new Float32Array(n),h:new Float32Array(n),t:new Uint8Array(n)};for(let i=0;i<n;i++){L.d[i]=dec(px[i*b],2500);L.h[i]=alto(px[i*b+1],1900);L.t[i]=px[i*b+2]}}
 function leCorrente(px,b=4){const n=CR.W*CR.H;K={x:new Float32Array(n),z:new Float32Array(n),k:new Float32Array(n)};for(let i=0;i<n;i++){K.x[i]=dec(px[i*b],2.1);K.z[i]=dec(px[i*b+1],2.1);K.k[i]=px[i*b+2]/4}}
 // média entre as quatro células em volta. X,Z em metros reais
 const bil=(a,g,X,Z)=>{const u=lim((X-g.x)/g.c-.5,0,g.W-1.001),v=lim((g.z-Z)/g.c-.5,0,g.H-1.001),i=u|0,j=v|0,f=u-i,k=v-j,o=j*g.W+i;return(a[o]*(1-f)+a[o+1]*f)*(1-k)+(a[o+g.W]*(1-f)+a[o+g.W+1]*f)*k};
 const cel=(a,g,X,Z)=>a[lim((g.z-Z)/g.c|0,0,g.H-1)*g.W+lim((X-g.x)/g.c|0,0,g.W-1)];
 // está no trecho com detalhe? m: folga da borda, em metros reais
 const noTrecho=(X,Z,m=20)=>{const i=(X-PT.x)/(PT.c*PT.n),j=(PT.z-Z)/(PT.c*PT.n);return X>PT.x+m&&X<PT.x+PT.W*PT.c-m&&Z<PT.z-m&&Z>PT.z-PT.H*PT.c+m&&!!tem[(j|0)*PT.i+(i|0)]};

 // ---------- Terreno ----------
 // distância até a margem em metros do jogo: + na água, - na terra
 function dist(x,z){const X=x/ESCALA,Z=z/ESCALA;return(noTrecho(X,Z)?bil(P.d,PT,X,Z)*.1:L?bil(L.d,LG,X,Z):500)*ESCALA}
 const tipo=(x,z)=>{const X=x/ESCALA,Z=z/ESCALA;return noTrecho(X,Z,0)?cel(P.t,PT,X,Z):L?cel(L.t,LG,X,Z):0};
 const morro=h=>h<20?h:20+(h-20)*MORRO;
 // A linha de costa do OpenStreetMap é a da maré alta. BEIRA: altura dela em relação ao nível médio (estimado)
 // No mangue a árvore da frente nasce perto do nível médio: na cheia a água entra nas raízes, na baixa elas ficam de fora
 const BEIRA=.8,RAIZ=.1;
 // quanto da margem por perto é mangue, de 0 a 1, em quadrados de 40 m reais. Calcula quando precisa e guarda
 const MC=40,MW=Math.ceil(PT.W*PT.c/MC)+2,MH=Math.ceil(PT.H*PT.c/MC)+2;let mgl=null;
 function mangal(i,j){i=lim(i,0,MW-1);j=lim(j,0,MH-1);if(!mgl)mgl=new Int16Array(MW*MH).fill(-1);const o=j*MW+i;if(mgl[o]>=0)return mgl[o]*.001;const X=PT.x+i*MC,Z=PT.z-j*MC;let n=0,m=0,tudo=true;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const x=X+a*20,z=Z+b*20;if(!noTrecho(x,z,0)){tudo=false;continue}const t=cel(P.t,PT,x,z);if(t==AGUA||t==LAMA)continue;const q=1/(1+(a*a+b*b)*.18);n+=q;if(t==MANGUE)m+=q}const v=n?sv(.25,.75,m/n):0;if(tudo)mgl[o]=v*1000;return v}
 function beira(X,Z){const u=(X-PT.x)/MC,v=(PT.z-Z)/MC,i=Math.floor(u),j=Math.floor(v),f=u-i,k=v-j,m=(mangal(i,j)*(1-f)+mangal(i+1,j)*f)*(1-k)+(mangal(i,j+1)*(1-f)+mangal(i+1,j+1)*f)*k;return mist(BEIRA,RAIZ,m)}
 // altura do chão em metros, a partir do nível médio do mar. Negativo: fundo. Sem as árvores
 function chao(x,z){const X=x/ESCALA,Z=z/ESCALA;if(!noTrecho(X,Z)){const d=dist(x,z);return d>0?mist(BEIRA,-4.3*(1-Math.exp(-d/84))-.25,sv(0,16,d)):BEIRA+Math.min(1.2,-d*.05)}
  const d=bil(P.d,PT,X,Z)*.1*ESCALA,h=bil(P.h,PT,X,Z)*.01;if(d>14)return Math.min(h,.55);const b=beira(X,Z);if(d<=0)return b+Math.min(1.2,-d*.06);return mist(b,Math.min(h,.55),sv(0,h<-6?5:14,d))}
 // topo do que se vê em terra (copa das árvores, morro, chão da cidade)
 function topo(x,z){const X=x/ESCALA,Z=z/ESCALA;if(!noTrecho(X,Z))return L?morro(bil(L.h,LG,X,Z)):0;return morro(Math.max(0,bil(P.h,PT,X,Z)*.01))}
 // relevo de longe, para a serra no horizonte. Metros reais de entrada
 const serra=(X,Z)=>L&&X>LG.x&&X<LG.x+LG.W*LG.c&&Z<LG.z&&Z>LG.z-LG.H*LG.c?bil(L.h,LG,X,Z):0;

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
 function pista(x,z,dir,max=60000){if(!L)return 7000;const sx=Math.sin(dir),sz=Math.cos(dir);let r=0;for(let i=0;i<90&&r<max;i++){const X=x/ESCALA+sx*r,Z=z/ESCALA+sz*r,d=noTrecho(X,Z)?bil(P.d,PT,X,Z)*.1:bil(L.d,LG,X,Z);if(d<15&&r>60)break;r+=Math.max(d*.9,40)}return lim(r,80,max)}
 // quanto da ondulação de fora chega aqui: some baía adentro (ajuste do jogo)
 const abre=(x,z)=>lim(1.2*Math.exp(-doMar(x,z)/6.5),.02,1);

 // ---------- Regiões ----------
 // Cor da água por setor: só há dado qualitativo (tabela 6), então os tons são ajuste do jogo. turb: quanto a água é turva.
 // peixe: o quanto cada espécie aparece a mais ou a menos, conforme as tabelas 7 e 8.
 const mg={peva:1.9,bandeira:1.5,parati:1.6,corvina:.8,betara:.7,enxada:.8,miraguaia:.8},ca={corvina:1.7,pescada:1.4,miraguaia:1.3,betara:1.2,peva:.8,parati:.8};
 const REG=[
  ['rocio',-200,900,['#7d9f83','#2e4d48'],.42,{corvina:1.4,betara:1.5,parati:1.3,pescada:1.1}],
  ['porto',2000,900,['#76997f','#2b4a47'],.45,{corvina:1.5,pescada:1.3,betara:1.1,enxada:1.3,parati:.9}],
  ['itibere',2700,-1900,['#8a9468','#3d4733'],.62,mg],['valadares',4300,-2700,['#889668','#3a4634'],.6,mg],
  ['cotinga',5800,1100,['#6fa488','#275049'],.36,ca],['cotinga2',6500,-3600,['#7f9a72','#35493a'],.52,mg],['rasa',9000,-1700,['#74a184','#2b4f45'],.42,{...mg,corvina:1.1,miraguaia:1.2}],
  ['cobras',10200,2600,['#63ad92','#1f544f'],.26,{...ca,enxada:1.8,prejereba:1.5,miraguaia:1.6,peva:1.2}],['norte',-1000,4800,['#7c9c7a','#33493f'],.46,mg],
  ['antonina',-16000,6500,['#a58c5c','#4b3f2a'],.85,{bandeira:1.8,peva:1.8,parati:1.4,pescada:1.2,corvina:.7,enxada:.4,prejereba:.3,camurupim:.4}],
  ['laranjeiras',15500,14000,['#6fa585','#285045'],.4,{pescada:1.8,peva:1.6,miraguaia:1.8}],['guaraquecaba',20000,22000,['#80996a','#3a4934'],.6,{...mg,miraguaia:1.8}],
  ['mel',19500,-1500,['#52b7a0','#155a5c'],.16,{enxada:2,prejereba:2.2,camurupim:2,corvina:1.3}],['galheta',21000,-7500,['#45b5ae','#0f5566'],.08,{enxada:1.6,prejereba:2,camurupim:2.2}]];
 const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);for(const r of REG)r[3]=r[3].map(hx);
 const BARRO=['#a68a58','#54432c'].map(hx);                       // água que desce dos rios depois da chuva
 // mistura os setores mais perto. barro: 0 a 1, a chuva dos últimos tempos
 function regiao(x,z,barro=0){const X=x/ESCALA,Z=z/ESCALA;let s=0;const o={c0:[0,0,0],c1:[0,0,0],turb:0,peixe:{},id:''};let m=0;for(const r of REG){const d=((X-r[1])**2+(Z-r[2])**2)/1e6+.6,w=1/(d*d*d);s+=w;if(w>m){m=w;o.id=r[0];o.peixe=r[5]}for(let i=0;i<3;i++){o.c0[i]+=r[3][0][i]*w;o.c1[i]+=r[3][1][i]*w}o.turb+=r[4]*w}
  const km=doMar(x,z),b=barro*.75*sv(6,26,km);for(let i=0;i<3;i++){o.c0[i]=mist(o.c0[i]/s,BARRO[0][i],b);o.c1[i]=mist(o.c1[i]/s,BARRO[1][i],b)}o.turb=mist(o.turb/s,.9,b);return o}

 // sorteio fixo por lugar: a mesma árvore e a mesma pedra sempre no mesmo canto
 const acaso=(i,j,s=0)=>{let h=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

 // ---------- Carregar ----------
 // Os dois mapas gerais vêm antes. Os pedaços de perto entram do mais perto para o mais longe, um de cada vez, sem parar o jogo
 let pedindo=false,erro='',fila=null,indo=0;const novos=[];                // novos: pedaços que acabaram de chegar, para terra.js refazer o desenho
 const espera=ms=>new Promise(k=>setTimeout(k,ms)),pega=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);ok(g.getImageData(0,0,i.width,i.height).data)}catch(e){no(e)}};i.onerror=()=>no(new Error(f));i.src='baia/'+f});
 // a rede falha: tenta de novo algumas vezes antes de desistir
 const imagem=async(f,n=3)=>{for(let i=0;;i++)try{return await pega(f)}catch(e){if(i>=n)throw e;await espera(1200*(i+1))}};
 async function carrega(onde,depois){if(pedindo)return pedindo;return pedindo=(async()=>{try{const[a,b]=await Promise.all([imagem('longe.png'),imagem('corrente.png')]);leLonge(a);leCorrente(b);const[x,z]=onde();const T=[];for(let j=0;j<PT.j;j++)for(let i=0;i<PT.i;i++)T.push([i,j]);const lado=PT.c*PT.n*ESCALA,dd=(q,x,z)=>Math.hypot(PT.x*ESCALA+(q[0]+.5)*lado-x,PT.z*ESCALA-(q[1]+.5)*lado-z);
   T.sort((p,q)=>dd(p,x,z)-dd(q,x,z));fila=T;const um=async()=>{while(fila.length){const[x,z]=onde();let m=0;for(let k=1;k<fila.length;k++)if(dd(fila[k],x,z)<dd(fila[m],x,z))m=k;const[i,j]=fila.splice(m,1)[0];indo=1;try{lePerto(i,j,await imagem('t'+i+'_'+j+'.png'));novos.push([i,j])}catch(e){erro=String(e.message||e);ruins.push([i,j])}indo=0;if(!fila.length){depois&&depois();if(ruins.length&&voltas++<8){await espera(15000);fila.push(...ruins.splice(0))}}}};let voltas=0;const ruins=[];
   for(let k=0;k<6&&fila.length;k++){const[i,j]=fila.shift();lePerto(i,j,await imagem('t'+i+'_'+j+'.png'));novos.push([i,j])}um();return true}catch(e){erro=String(e.message||e);pedindo=false;return false}})()}
 return{ESCALA,MORRO,BEIRA,AGUA,MATA,MANGUE,CIDADE,AREIA,LAMA,BREJO,PORTO,ROCHA,LUGARES,PARTIDA,REG,PT,LG,CR,pos,geo,lugar,lePerto,leLonge,leCorrente,noTrecho,dist,tipo,chao,topo,morro,serra,doMar,mare,sobe,tabua,corrente,pista,abre,regiao,acaso,carrega,sv,
  get pronto(){return!!(L&&K&&P)},get erro(){return erro},novos,get faltam(){return fila?fila.length+indo:-1},_raster:()=>({P,L,K})}})();
if(typeof module!='undefined')module.exports=BAIA;
