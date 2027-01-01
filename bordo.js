// Vida a bordo (BORDO): as coisas da pessoa em cada barco, o convés preso ou solto, o gelo, os postos, os rituais curtos, o conforto e a tela inicial no lugar onde ela parou.
// A parte de cima são contas e roda no node; a de baixo é tela. Número sem fonte: ajuste do jogo. Nada aqui dá moeda, fama nem vantagem na pesca.
// S.casa: {p preso, t tempestade vivida, b porções prontas, tr tarefa do ajudante, pf foto preferida, v rituais já vistos, m lugar das coisas em cada barco, r rádio ouvido, f fotos do lugar}
// S.gelo: {k kg de gelo, u hora da última conta}. A temperatura do peixe fica nele mesmo (tc, em °C)
const BORDO=(()=>{
 const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mi=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},nada=()=>{};

 // ---------- Gelo ----------
 // kg de gelo para levar 1 kg de peixe até 0 °C, pela temperatura de entrada. Fonte: FAO, Planning and engineering data 4, tabela 16 (P3407E). Não inclui o gelo que mantém o frio depois
 const FAO=[[0,0],[5,.06],[10,.12],[15,.17],[20,.23],[25,.28],[30,.34]];
 const pede=T=>{if(!(T>0))return 0;for(let i=1;i<FAO.length;i++)if(T<=FAO[i][0]||i==FAO.length-1){const[a,x]=FAO[i-1],[b,y]=FAO[i];return x+(y-x)*(T-a)/(b-a)}return 0};
 // por tipo de recipiente (BALDE.TIPOS): quanto gelo cabe, quanto derrete por hora e por grau de ar, e em quantas horas esquenta sem gelo. Ajuste do jogo; a mesma fonte dá 0,1 kg/h por grau para uma caixa de 50 kg sem isolamento
 const CABE=[0,6,24,0,0],VAZA=[0,.0062,.0045,0,0],MORNO=[1,9,22,1,1],ESFRIA=1.5,PRECO=1.5,MENOR=.4;
 const recip=s=>typeof BALDE!='undefined'?BALDE.nivel(s):cl(s.bcap|0,0,4),gelavel=n=>n==1||n==2;
 // a temperatura do ar por trás de BALDE.calor, e a da água de onde o peixe saiu
 const doAr=c=>22+10*Math.log2(Math.max(.01,+c||1)),doMar=s=>typeof BALDE!='undefined'&&typeof ENVS!='undefined'&&ENVS[s.env]?cl(doAr(BALDE.calor(ENVS[s.env].id,9)),-2,32):24;
 // h horas passam: o gelo derrete pela parede e pelo que o peixe pede; sem gelo, o peixe volta à temperatura do ar. Devolve a média do fator nesse tempo, para dormir a noite toda dar o mesmo que esperar acordado
 function esfria(g,l,h,Ta,n){const H=Math.min(h,240);let r=H,a=fator(l,Ta),t=0;for(;r>1e-9;r-=.25){const d=Math.min(.25,r);if(g.k>0){const q=Math.exp(-d/ESFRIA);let p=0;for(const f of l)if(f.tc>0)p+=f.kg*(pede(f.tc)-pede(f.tc*q));const k=p>g.k?g.k/p:1;for(const f of l)if(f.tc>0)f.tc-=f.tc*(1-q)*k;g.k=Math.max(0,g.k-p*k-VAZA[n]*Math.max(0,Ta)*d);if(g.k<.005)g.k=0}else{const q=1-Math.exp(-d/MORNO[n]);for(const f of l)f.tc+=(Ta-f.tc)*q}const e=fator(l,Ta);t+=(a+e)/2*d;a=e}return H>0?t/H:a}
 const media=l=>{let m=0,t=0;for(const f of l){m+=f.kg;t+=f.kg*f.tc}return m?t/m:0};
 const fator=(l,Ta)=>l.length&&Ta>1?MENOR+(1-MENOR)*cl(media(l)/Ta,0,1):1;
 const mede=s=>{const l=Array.isArray(s.balde)?s.balde:[];for(const f of l)if(!isFinite(f.tc))f.tc=doMar(s);return l};
 // quanto o frescor anda devagar no tempo que passou desde a última conta (1 = como sem gelo, nunca mais que 1). c: o calor de BALDE.calor
 function gelo(s,agora,c=1){const g=s.gelo,n=recip(s);if(!g||!isFinite(agora))return 1;if(!(g.u<=agora)){g.u=agora;return 1}const h=agora-g.u;g.u=agora;if(!gelavel(n))return 1;return cl(esfria(g,mede(s),h,doAr(c),n),MENOR,1)}
 // para a tela: o peixe, o gelo e a temperatura são três coisas separadas
 function caixa(s,c=1){const n=recip(s),l=mede(s),g=s.gelo,k=g?g.k:0,T=media(l),Ta=doAr(c);return{n,cabe:CABE[n],peixe:l.reduce((a,f)=>a+f.kg,0),gelo:k,pede:l.reduce((a,f)=>a+f.kg*pede(f.tc),0),T,Ta,est:!l.length?'vazia':k>0?T>1?'esfriando':'gelado':!g||T>Ta-1?'ar':'esquentando'}}
 const custo=kg=>Math.max(1,Math.ceil(kg*PRECO));
 function poeGelo(s,agora){const n=recip(s),k=CABE[n]-(s.gelo?s.gelo.k:0);if(!gelavel(n)||k<.3||s.coins<custo(k))return false;s.coins-=custo(k);mede(s);s.gelo={k:CABE[n],u:agora};return true}

 // ---------- Peso que anda no convés ----------
 // Uma massa m que sai do lugar por d metros leva o centro de gravidade do barco m·d/M para o mesmo lado (docs/vida-a-bordo.md). Aqui isso é um par de forças: o peso onde a coisa está e o contrário dele onde ela estava
 const g=9.81,desvio=(m,d,M)=>m*d/M;
 function empurra(c,m,a,b){const R=c.R,w=p=>[R[0]*p[0]+R[3]*p[1]+R[6]*p[2],R[1]*p[0]+R[4]*p[1]+R[7]*p[2],R[2]*p[0]+R[5]*p[1]+R[8]*p[2]],P=w(a),Q=w(b);c.forca(P[0],P[1],P[2],0,-m*g,0);c.forca(Q[0],Q[1],Q[2],0,m*g,0)}
 // kg da caixa de iscas e do recipiente vazio de cada tipo. Ajuste do jogo
 const TARA=[8,3,9,45,30],massa=(s,k)=>k=='caixa'?9:TARA[recip(s)]+(s.balde||[]).reduce((a,f)=>a+(+f.kg||0),0)+(s.gelo&&gelavel(recip(s))?s.gelo.k:0);

 // ---------- Coisas da pessoa ----------
 const PEQ=['caneca','foto','peixe1','temporal','baleia','concha','guara'],TODAS=['caixa','vara1',...PEQ];
 const NOMES={caixa:'Caixa de iscas',vara1:'Primeira vara',caneca:'Caneca de ágata',foto:'Foto preferida',peixe1:'Peixe entalhado',temporal:'Barômetro de latão',baleia:'Cauda de baleia',concha:'Concha',guara:'Pena de guará'};
 const LEMBRA={peixe1:'Do primeiro peixe.',temporal:'Da primeira tempestade.',baleia:'Da primeira baleia.',concha:'Da catação na maré baixa.',guara:'Do bando de guarás.',vara1:'Bambu e cortiça. Foi com ela que tudo começou.',caneca:'Lascada na borda, do jeito que você gosta.',foto:'Você escolhe qual, na aba Fotos.',caixa:'A de sempre. O lugar dela no convés é você quem diz.'};
 // pontos firmes de cada barco: p miúdos [x, altura, z, giro], v da vara [x, altura, z, giro], c da caixa no piso [x, z, giro]
 // conferidos contra os bancos, o hidrofone, o covo, os recipientes e o rádio (testes/bordo.js)
 const LUG=[
  {p:[[-.553,.305,.5,1.05],[.5,.305,.5,-.35],[.3,.305,1.46,-.3],[-.26,.305,1.46,.3],[.02,.305,1.47,0],[-.35,.06,-.12,.7],[.42,.06,-.16,-.6],[-.42,.305,-.98,.9]],v:[[-.52,.055,-.42,0],[-.46,.08,.95,.03],[.46,.08,.95,-.03]],c:[[-.2,.3,.3],[-.05,.02,1.2],[.02,.86,.1]]},
  {p:[[.55,.43,.08,-.3],[-.18,.43,.1,.2],[.2,.43,.1,-.1],[-.52,.43,1.5,.3],[-.2,.43,1.5,.1],[.12,.43,1.5,-.1],[-.38,.42,.86,.4],[-.56,.43,.08,.4]],v:[[-.6,.165,.95,.02],[0,.44,1.635,1.57],[.6,.165,.95,-.02]],c:[[0,.6,.3],[.08,.4,1.2],[-.25,1.2,.1]]},
  {p:[[.78,1.05,1.2,-.5],[-.78,1.05,1.2,.5],[.81,1.05,2,-.4],[-.72,1.05,2.08,.4],[.52,1.05,2.6,-.3],[-.6,1.05,2.42,.3],[-.3,1.75,-1.42,3.1],[.3,1.75,-1.42,3.1]],v:[[-.95,1.06,1.55,.04],[.95,1.06,1.55,-.04],[0,.81,3.21,1.57]],c:[[-.2,1.625,.3],[.12,.72,1.4],[0,2.15,.1]]},
  {p:[[1.22,2.02,.4,2],[1.22,2.02,.88,1.8],[1.55,2.02,.42,1.95],[1.55,2.02,.9,1.75],[-1.2,2.53,-2.27,3],[-.72,2.53,-2.27,3.1],[-.24,2.53,-2.27,3.2],[.24,2.53,-2.27,3.3],[-.78,2.66,-2.62,0],[.2,2.66,-2.62,0]],v:[[-1.2,1.53,2.24,.1],[-.4,3.64,-2.34,1.57],[1.5,1.53,1.9,-.05]],c:[[-.2,3.385,.3],[-.65,2.3,1.1],[.4,2.1,.2]]},
  {p:[[-1.5,5.36,7.0,-1.2],[-1.9,5.36,7.0,-1.3],[-1.5,5.36,7.36,-1],[-1.9,5.36,7.36,-1.1],[-1.25,5.5,9.45,.1],[1.25,5.5,9.45,-.1],[-.95,7.31,-2.86,0],[1.2,7.31,-2.86,0]],v:[[-1.7,4.85,7.18,1.57],[2.75,4.68,6.9,.05],[-2.45,4.68,6.4,-.1]],c:[[-.2,8.7,.3],[-.9,8,1.1],[.75,7.6,.2]]}];
 const arruma0=()=>LUG.map(()=>{const o={caixa:0,vara1:0};PEQ.forEach((k,i)=>o[k]=i);return o});
 const nova=()=>({p:0,t:0,b:0,tr:'',pf:null,v:{},m:arruma0(),r:[],f:[]});
 const casa=s=>s.casa||(s.casa=nova()),grupo=k=>k=='caixa'?'c':k=='vara1'?'v':'p',lugar=(s,b,k)=>LUG[b][grupo(k)][casa(s).m[b][k]];
 // muda uma coisa de ponto; se há outra ali, elas trocam. Nada some
 function poe(s,b,k,i){const m=casa(s).m[b],G=grupo(k);if(!TODAS.includes(k)||!LUG[b][G][i])return false;const o=TODAS.find(q=>q!=k&&grupo(q)==G&&m[q]==i);if(o)m[o]=m[k];m[k]=i;return true}
 // a lista de LOOSE (fisica.js): a caixa vai para o ponto escolhido, afastada do recipiente se ele for grande, e, com o convés preso, nada anda. x0 e z0: de onde o peso conta como deslocado
 function prende(s,l){const c=lugar(s,s.boat,'caixa'),o=l[0],q=l[1];o.x=c[0];o.z=c[1];o.a=c[2];{const dx=o.x-q.x,dz=o.z-q.z,d=Math.hypot(dx,dz)||.01,m=o.r+q.r+.03;if(d<m){o.x+=dx/d*(m-d);o.z+=dz/d*(m-d)}}for(const q of l){q.x0=q.x;q.z0=q.z;if(casa(s).p)q.fixo=q.fixo||2}}
 const BALEIA=/^(balaenoptera|eubalaena|balaena|eschrichtius|megaptera|physeter)/,TEMPESTADE=/mar-de-tempestade|raio-perto|tromba|chuva-forte|fogo-de-santelmo/;
 const algum=(o,f)=>{for(const k in o||{})if(f(k))return true;return false};
 // o que já se viveu: vale também para a partida antiga, porque sai do que o save sempre guardou
 function tem(s,k,SP){return k=='peixe1'?s.catches>0||algum(s.album,()=>true):k=='temporal'?!!casa(s).t||algum(s.viu,q=>TEMPESTADE.test(q)):k=='baleia'?algum(s.visto,q=>BALEIA.test(q)):k=='concha'?algum(s.album,q=>SP&&SP[q]&&SP[q].modo=='coleta'):k=='guara'?!!s.guara:k=='foto'?!!fotoP(s):true}
 const fotoP=s=>{const F=s.foto||{},p=casa(s).pf;return p&&F[p]?p:Object.keys(F)[0]||null};
 function conserta(s,SP){const num=Number.isFinite,obj=o=>o&&typeof o=='object'&&!Array.isArray(o);
  if(s.casa!=null){const c=obj(s.casa)?s.casa:{},n=nova();for(const k of['p','t'])n[k]=c[k]?1:0;n.b=cl(c.b|0,0,9);n.tr=TAREFAS.some(t=>t[0]==c.tr)?c.tr:'';n.pf=typeof c.pf=='string'&&SP[c.pf]?c.pf:null;if(obj(c.v))for(const k in RIT)if(c.v[k])n.v[k]=1;
   if(Array.isArray(c.m))n.m=n.m.map((d,b)=>{const o=c.m[b];if(!obj(o))return d;const vistos=new Set();for(const k of TODAS){const i=o[k];if(!Number.isInteger(i)||!LUG[b][grupo(k)][i]||vistos.has(grupo(k)+i))return d;vistos.add(grupo(k)+i)}return Object.fromEntries(TODAS.map(k=>[k,o[k]]))});
   if(Array.isArray(c.r))n.r=c.r.filter(r=>obj(r)&&FALAS[r.i]&&num(r.h)).slice(-20).map(r=>({i:r.i,h:r.h}));
   if(Array.isArray(c.f))n.f=c.f.filter(f=>obj(f)&&[f.h,f.a,f.t,f.c,f.r,f.x,f.z,f.b,f.e].every(num)&&f.e>=0&&f.e%1==0&&f.b>=0&&f.b<LUG.length&&(typeof ENVS=='undefined'||ENVS[f.e])).slice(-12).map(f=>({...f,n:String(f.n||'').slice(0,60)}));s.casa=n}
  if(s.gelo!=null)s.gelo=obj(s.gelo)&&num(s.gelo.k)&&num(s.gelo.u)&&s.gelo.k>=0?{k:Math.min(s.gelo.k,24),u:s.gelo.u}:null;
  for(const f of s.balde||[])if(f&&f.tc!==undefined&&!(num(f.tc)&&f.tc>-30&&f.tc<60))delete f.tc}

 // ---------- Postos: onde se fica em cada barco ----------
 // p: [x, z] dos pés. O bote alcança tudo do banco; a lancha tem proa e popa; a traineira e o navio têm bordos, abrigo e quem ajude
 const POSTOS=[
  [{id:'banco',n:'o banco',p:[0,-.85]}],
  [{id:'meio',n:'o meio do barco',p:[0,-.5]}],
  [{id:'console',n:'o console',p:[0,-.1]},{id:'proa',n:'a proa',p:[0,2.3]},{id:'popa',n:'a popa',p:[0,-2.75]}],
  [{id:'conves',n:'o convés',p:[.15,1.2]},{id:'proa',n:'a proa',p:[.1,4.95]},{id:'bombordo',n:'bombordo',p:[-1.32,2.2]},{id:'boreste',n:'boreste',p:[1.38,2.3]},{id:'cabine',n:'a cabine',p:[0,-3.35],dentro:1}],
  [{id:'conves',n:'o convés',p:[.2,6.4]},{id:'proa',n:'a proa',p:[.2,11.3]},{id:'bombordo',n:'bombordo',p:[-3.05,6.5]},{id:'boreste',n:'boreste',p:[3.05,6.9]},{id:'ponte',n:'a ponte de comando',p:[.45,-4],dentro:1,y:6.2}]];
 // o que tapa a passagem, visto de cima: [x0, z0, x1, z1]. NOS: por onde se contorna
 const PAREDE=[[],[],[[-.55,-1.6,.55,-.95],[-1.07,.9,-.62,2.9],[.62,.9,1.07,2.9]],
  [[-1.55,-2.46,.6,-2.34],[1.26,-2.46,1.55,-2.34],[-1.6,-6.6,-1.5,-2.4],[1.5,-6.6,1.6,-2.4],[-1.5,-2.85,.45,-2.45],[-1.75,.3,-.99,1.5],[1.05,.17,1.73,1.13],[-.68,3.95,.88,4.25],[-1.19,3.31,-1.01,3.49]],
  [[-3.7,-14,3.7,-2.6],[-3.4,1.2,-2.2,5],[2.86,3.16,3.34,3.64],[-1.4,9.2,1.4,10],[-2.73,7.77,-2.47,8.53],[2.47,7.77,2.73,8.53],[-2.12,6.85,-1.28,7.5],[-1.71,9.89,-1.49,10.11]]],
  NOS=[[],[],[[.8,-.6],[.8,-1.95],[-.8,-.6],[-.8,-1.95],[0,.5],[-.3,1.5],[-.3,2.3]],[[.93,-1.9],[.93,-3.05],[1.15,3.1],[1.06,4.5],[-1.42,3.4],[-1.05,4.5],[0,-.4]],[[1.95,8.8],[1.95,10.45],[-1,6.3],[-2.05,8.8],[-2.05,10.45],[.9,6.2]]];
 // barco novo: uma linha por tabela, com o número dele: LUG[5]={p:[...],v:[...],c:[...]}; e assim POSTOS, PAREDE e NOS
 // >>> canoa: barco 5 em LUG, POSTOS, PAREDE e NOS
 // não se anda na canoa: tudo se alcança do banco de ré. Coisa miúda nos dois bancos fixos e no fundo; a caixa entre os bancos, na proa ou atrás
 LUG[5]={p:[[-.08,.29,0,.2],[.18,.29,0,-.3],[.43,.29,0,-.5],[-.31,.29,2.3,.4],[-.05,.29,2.3,-.2],[-.3,0,-1.32,.7],[.32,0,-1.55,-.6],[-.16,0,-2.4,1.1]],v:[[-.38,.03,.78,.02],[.38,.03,.78,-.02],[0,.035,1.7,0]],c:[[-.12,-.85,.3],[0,.6,1.5],[.08,-2.88,0]]};
 POSTOS[5]=[{id:'banco',n:'o banco de ré',p:[0,-1.9]}];PAREDE[5]=[];NOS[5]=[];
 // <<< canoa
 // testes/barcos.js conta estas linhas junto com as da tabela
 // >>> oceanica: barco 6 em LUG, POSTOS, PAREDE e NOS
 // coisa miúda no banco, na bancada das iscas e na borda; a vara nova ao longo dos bordos; a caixa nos cantos do espelho ou ao lado da porta
 LUG[6]={p:[[-1.42,1.205,-3.34,.4],[-1.05,1.205,-3.3,-.3],[-.72,1.205,-3.36,.2],[1.05,1.655,-3.34,.2],[1.38,1.655,-3.3,-.3],[.76,1.655,-3.4,.1],[-2.35,1.39,-3.55,.4],[2.35,1.39,-3.55,-.4]],v:[[-2.03,.77,-4.7,0],[2.03,.77,-4.7,0],[-1.1,1.21,-3.5,1.57]],c:[[-1.6,-6.08,.05],[1.6,-6.08,-.05],[.35,-3.88,.1]]};
 // campos a mais, que os outros barcos não têm. senta: quanto o olho desce. apoia: quanto a pessoa segura a mais ali, na briga (i.apoia, em briga.js; ajuste do jogo). olha: para onde se vira ao chegar (sem ele, a popa). porta: para onde se olha para ir; sai: para onde se olha para sair;
 // ate: de onde até onde se anda no meio da briga (z), porque a casa fecha o resto; de: só se vai a partir daquele posto; timao: a roda do leme dali; vao: a beira do teto e a do resguardo, um bordo só, da popa para a proa. O comando e a torre são abertos: não há vidro nem cabine (CABINE[6] é null)
 POSTOS[6]=[{id:'popa',n:'a popa',p:[0,-5.4],ate:[-9,-4.3]},{id:'bombordo',n:'bombordo',p:[-1.7,-5.3],ate:[-9,-4.3]},{id:'boreste',n:'boreste',p:[1.7,-5.3],ate:[-9,-4.3]},{id:'cadeira',n:'a cadeira',p:[0,-4.35],senta:.18,apoia:1.6,ate:[-9,-4.3],porta:[0,1.45,-4.35],sai:[.5,.8,-5.35]},
  {id:'comando',n:'o comando',p:[0,-2.65],dentro:1,y:3.1,olha:0,timao:[0,4,-2],vao:[[[1.72,5.2,-2.95],[1.72,5.2,.1],[1.15,5.2,.95]],[[1.84,3.1,-3.35],[1.84,3.1,-2.35],[1.8,3.42,-2.2],[1.76,3.74,.3],[1.12,3.78,1.6]]],porta:[1.93,2.1,-3.68],sai:[1.93,3.35,-3.42]},{id:'torre',n:'a torre',p:[0,-1.15],dentro:1,y:7.3,olha:0,de:'comando',timao:[0,8.2,-.68],vao:[[[.78,9.35,-1.88],[.78,9.35,-.42]],[[.84,7.3,-1.98],[.84,7.3,-.38]]],porta:[-1.3,5,-2.45],sai:[-.6,7.34,-1.8]},
  {id:'proa',n:'a proa',p:[0,5.5],y:2.13,olha:0,ate:[4,9],porta:[-2.12,1.75,-2.7],sai:[-1.9,1.85,3]}];
 PAREDE[6]=[[-2.5,-3.62,2.5,8],[-.3,-5.03,.3,-4.7]];NOS[6]=[[.55,-5.4],[.55,-4.4],[-.55,-5.4],[-.55,-4.4]];
 // <<< oceanica
 const RAIO=.12,naParede=(b,x,z,r=RAIO,mais)=>(mais&&mais.length?PAREDE[b].concat(mais):PAREDE[b]).some(w=>x>w[0]-r&&x<w[2]+r&&z>w[1]-r&&z<w[3]+r);
 const livre=(b,p,q,mais)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.04)+1;for(let i=0;i<=n;i++)if(naParede(b,mi(p[0],q[0],i/n),mi(p[1],q[1],i/n),RAIO,mais))return false;return true};
 // caminho mais curto de um ponto a outro sem passar por parede; mais: o que está no convés agora e também tapa
 function caminho(b,p,q,mais){const N=[p,...NOS[b],q],D=N.map(()=>1e9),de=[],ok=new Set();D[0]=0;for(;;){let k=-1;N.forEach((_,i)=>{if(!ok.has(i)&&D[i]<1e9&&(k<0||D[i]<D[k]))k=i});if(k<0)return null;if(k==N.length-1){const l=[];for(let i=k;i!==undefined;i=de[i])l.unshift(N[i]);return l}ok.add(k);N.forEach((q,i)=>{const d=D[k]+Math.hypot(q[0]-N[k][0],q[1]-N[k][1]);if(d<D[i]&&!ok.has(i)&&livre(b,N[k],q,mais)){D[i]=d;de[i]=k}})}}
 // null: só por escada (a ponte do navio). Se o que está no convés fecha tudo, passa por cima
 function rota(b,a,c,mais){const A=POSTOS[b][a],Z=POSTOS[b][c];return!A||!Z||A.y||Z.y?null:caminho(b,A.p,Z.p,mais)||caminho(b,A.p,Z.p)}
 const compr=l=>l.reduce((s,p,i)=>i?s+Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]):0,0),dura=l=>cl(.35+compr(l)/3.6,.5,1.5);
 const noCaminho=(l,u)=>{let r=compr(l)*cl(u,0,1);for(let i=1;i<l.length;i++){const d=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(r<=d||i==l.length-1){const k=d?Math.min(1,r/d):0;return[mi(l[i-1][0],l[i][0],k),mi(l[i-1][1],l[i][1],k)]}r-=d}return l[0]};

 // ---------- Conforto ----------
 // [nome, balanço, horizonte, tremor, texto]. Só a vista muda: a física sempre balança inteira
 const NIVEL=[['calmo',.18,2,0,'O horizonte fica parado e as mãos não tremem. O barco continua balançando na água.'],['meio',.55,1,.4,'A vista acompanha metade do balanço.'],['imersivo',1,0,1,'A vista vai junto com o barco.']];
 const nivel=s=>NIVEL.findIndex(n=>s.sway===n[1]&&s.hor===n[2]&&s.trem===n[3]);
 const confere=(s,i)=>{const n=NIVEL[i];s.sway=n[1];s.hor=n[2];s.trem=n[3];return n};

 // ---------- Rituais ----------
 // d: segundos na primeira vez e nas seguintes. ag: pode com a isca na água. so: barcos onde existe
 const RIT={cafe:{n:'Tomar um café',d:[4.6,2],ag:1,t:'Com a mão esquerda. A vara fica onde está.'},vidro:{n:'Limpar o vidro',d:[3.2,1.4],ag:1,so:[3,4],t:'O vidro da cabine embaça com o frio e a chuva.'},radio:{n:'Ligar o rádio',d:[2.4,1],ag:1,t:'Conversa de quem está no mar. O que foi dito fica escrito na aba Rádio.'},monta:{n:'Montar a vara',d:[4.8,1.6],t:'Junta as partes, passa a linha e prende a isca escolhida.'},isca:{n:'Preparar iscas em lote',d:[4.6,1.6],t:'Deixa seis porções prontas na tábua. Quem não prepara pesca do mesmo jeito.'},suporte:{n:'Vara no suporte',d:[.7,.5],ag:1,t:'As mãos ficam livres. Apertou para arremessar ou recolher, ela volta à mão.'},foto:{n:'Fotografar o lugar',d:[2.6,1.3],ag:1,t:'Guarda o rumo, a hora e o lugar, e desenha de novo quando você quiser ver.'},cozinha:{n:'Cozinhar um peixe',d:[5,2.4],t:'Na chapa, com sal e limão. O peixe sai da caixa.'},dorme:{n:'Dormir no cais',d:[0,0],t:'O relógio anda até a hora que você escolher.'},arruma:{n:'Arrumar as lembranças',d:[2.2,1],t:'Muda uma coisa de lugar.'},ajuda:{n:'Pedir ajuda à tripulação',d:[1.6,.8],ag:1,so:[3,4,6],t:'Só em barco que leva alguém para ajudar.'},prende:{n:'Prender o convés',d:[3,1.2],ag:1,t:'Uma corda por cima de cada caixa.'}};
 const TAREFAS=[['','Descansar no convés'],['rede','Arrumar a rede'],['vigia','Olhar o mar da proa']];
 const FALAS=['Rocio, aqui é o Dona Jurema. Encostei. Diz pra Lúcia pôr o café.','Quem ficou com a minha bomba de mão? Era a azul, com fita no cabo.','Aqui é o Estrela Miúda, entrando devagar. Tem criança a bordo aprendendo a dar nó.','Trapiche dois livre. Pode vir, que eu pego o cabo.','Seu Nadir pediu pra avisar que o motor dele voltou a pegar. Trocou só a vela.','Alguém achou um chapéu de palha boiando? É do meu avô, ele não vai em casa sem.','Boa noite pra quem fica. Aqui o Três Irmãos amarrou e apagou a luz.','Passei tinta nova no casco. Não encosta em mim até sábado.','Tem bolo de banana na peixaria. Quem chegar primeiro corta.','Aqui é a Ana, do Maré Mansa. Só testando o rádio novo. Câmbio.','Meu cachorro latiu pra boia a manhã inteira. Acho que ela ganhou.','Vou dormir a bordo hoje. Se alguém tiver coberta sobrando, eu aceito.','Escutei um barco sem luz perto do canal. Era eu. Já acendi.','A festa do Rocio precisa de gente pra carregar banco. Paga em almoço.','O Tonho está ensinando o neto a remar. Estão dando volta em círculo faz meia hora.','Achei a chave que perdi mês passado. Estava dentro da bota.','Alô, Dona Jurema. O café ficou pronto e esfriou. Vem logo.','Aqui é o Boa Hora, passando pelo porto. Navio grande manobrando, dou a vez.','Alguém sabe tirar cheiro de diesel de camisa branca? É pra casamento.','Desliguei o motor um pouco só pra escutar. Recomendo.',
  // as duas últimas só respondem a quem chamou a equipe por um pinguim (pinguim.js): nunca saem no sorteio
  'Aqui é a equipe da praia. Recebido. Estamos indo. Fica longe dele, que ele se cansa.','Aqui é a equipe. Aquele pinguim não resistiu. Obrigada por ter chamado.'],COMUNS=20;
 // a fala da hora não depende de sorte: a mesma conversa não volta antes de as outras passarem
 const fala=s=>{const r=casa(s).r,u=new Set(r.slice(-15).map(q=>q.i)),L=FALAS.map((_,i)=>i).filter(i=>i<COMUNS&&!u.has(i));return L[(r.length?r[r.length-1].i*7+3:0)%L.length]};
 const ateHora=(h,alvo)=>((alvo-h)%24+24)%24||24;

 // ---------- Tela ----------
 const mv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
 const D=[0,0,0],soma_=[0,0,0],piso=(b,z)=>pisof(b,z),B_=()=>B3[S.boat],postoDe=i=>POSTOS[S.boat][i];
 // D: quanto os olhos saíram do lugar de costume, nos eixos do barco. R: o ritual de agora. sup e baixa: quanto a vara está no suporte e quanto ela desceu da vista (0 a 1)
 let barco=-1,dono=null,posto=0,mov=null,R=null,sup=0,quer=0,baixa=0,peso={},gol=0,cansaE=0,porta=0,vap=null,aj=null,luz0=0,frase=null,capa_=null,k0=0;
 // -1 em quem pesca virado para a popa: o lado da caixa em que a pessoa está é o da proa
 const paraCa=()=>FB().vira?-1:1;
 const altura=p=>(p.y===undefined?piso(B_(),p.p[1]):p.y)-(p.senta||0),olhos=(x,y,z)=>{const e=B_().eye;D[0]=x-e[0];D[1]=y-piso(B_(),e[2]);D[2]=z-e[2]};
 const dentro=()=>!!postoDe(posto)?.dentro&&!mov,some=()=>!!capa_||baixa>.6;
 // a roda do leme da cabine e da ponte. Quem está lá dentro pilota por ela; no convés, vale o leme portátil (leme.js)
 const timao=()=>{const w=postoDe(posto)?.timao||POSTOS[S.boat].find(p=>p.timao)?.timao;if(w)return w;const q=CABINE[S.boat];return[S.boat==4?.45:0,q.v[0][1]-.15,q.z-.55]};
 // onde a pessoa está, somando o passo que ela dá durante a briga (Q, de pesca.js), sem sair do casco
 // com uma casa no meio do barco (ate), quem briga não passa por dentro dela: vai para o canto do lado do peixe, e a linha corre por fora do costado. canto: o lado, de -1 a 1, andando (quadro)
 let canto=0,cantoA=0;
 function soma(Q){soma_[1]=D[1];const ate=postoDe(posto)?.ate;if(ate){const b=B_(),e=b.eye,x=e[0]+D[0]+Q.x,z=e[2]+D[2]+Q.z,Z=cl(z,Math.max(ate[0],b.za+.1),Math.min(ate[1],b.zf-.6)),L=hbf(b,Z)*.86-.12,u=cl(Math.max(z-ate[1],ate[0]-z)/1.6,0,1);soma_[0]=mi(cl(x,-L-.2,L+.2),canto*L,u*u*(3-2*u))-e[0];soma_[2]=Z-e[2];return soma_}
  if(!D[0]&&!D[2]){soma_[0]=Q.x;soma_[2]=Q.z;return soma_}const b=B_(),e=b.eye,z=cl(e[2]+D[2]+Q.z,b.za+.5,b.zf-.6),L=Math.max(.05,hbf(b,z)*.86-.12);soma_[0]=cl(e[0]+D[0]+Q.x,-L,L)-e[0];soma_[2]=z-e[2];return soma_}
 const olho=b=>[b.eye[0]+D[0],b.eye[1]+D[1],b.eye[2]+D[2]];
 // a caixa de iscas e o recipiente, que são o que se prende. O covo fica no convés, mas não entra: ele tem o lugar dele (coleta.js)
 const caixas=()=>LOOSE.list.filter(o=>o.x0!==undefined),covoDe=()=>LOOSE.list.find(o=>o.k=='covo');
 // onde está o ponto i agora: no bote, o covo a bordo cobre o banco da proa, e o que fica ali vai para cima dele
 const ponto=i=>{const p=LUG[S.boat].p[i],o=covoDe();return o&&Math.abs(p[0]-o.x)<.42&&Math.abs(p[2]-o.z)<.28?[p[0],piso(B_(),o.z)+.385,o.z-.19,p[3]]:p};
 // recipiente grande no convés também tapa a passagem
 const tapa=()=>{const o=LOOSE.list.find(o=>o.k=='balde'),n=recip(S),w=[0,0,.35,.3,0][n],h=[0,0,.21,.25,0][n];return o&&w?[[o.x-w,o.z-h,o.x+w,o.z+h]]:[]};
 function vai(i,rapido){const P=postoDe(i);if(!P||mov||i==posto||R)return false;SND.on();if(P.dentro){quer=1;casa(S).v.suporte=1}const l=rota(S.boat,posto,i,tapa()),O=postoDe(posto),fim=()=>{if(P.dentro)embaca();const L=FP.look,a=P.dentro||P.olha!==undefined?P.olha||0:O.olha!==undefined?FB().vira:null;if(a!==null){L.base=a+Math.round((L.base+L.ty-a)/6.28319)*6.28319-L.ty;L.tp=-.02}};
  if(!l){mov={t:0,T:1.1,escada:i};fade(()=>{posto=i;olhos(P.p[0],altura(P),P.p[1]);mov=null;fim()});SND.oco(.3);return true}
  mov={l,t:0,T:dura(l)*(rapido?.7:1),y0:D[1]+piso(B_(),B_().eye[2]),y1:altura(P),i,passo:0,porta:!!(P.dentro||postoDe(posto).dentro),fim};if(mov.porta)SND.creak();return true}
 // com o peixe na linha: anda para o posto livre mais perto do lado em que ele está. A linha não muda, porque sai sempre da ponta da vara
 // cadeira de briga (apoia, em POSTOS): se a linha passou de FORTE newtons há pouco, o primeiro E leva a ela, e o seguinte, para o lado do peixe. Vale a força, nunca o peso: o botão não conta o que está na linha.
 // Só se senta com o peixe longe e para trás. Com ele embaixo da popa, ou com a linha indo para dentro da casa, a pessoa levanta sozinha. Ajuste do jogo
 const FORTE=120;let forte=0,torto=0;
 const cadeira=()=>POSTOS[S.boat].findIndex(p=>p.apoia),doBarco=f=>{const s=Math.sin(FP.st.yaw),c=Math.cos(FP.st.yaw);return[f[0]*c-f[2]*s,f[0]*s+f[2]*c]},cabe=(P,[x,z],k,m)=>z-P.p[1]<k*Math.abs(x)&&Math.hypot(x-P.p[0],z-P.p[1])>m;
 function senta(dt){const B=PESCA.B;if(G.st!='fight'||!B){forte=torto=0;return}forte=B.T>FORTE?5:Math.max(0,forte-dt);const P=postoDe(posto);if(!P.apoia||mov)return;const q=doBarco(B.p);torto=cabe(P,q,.3,6.5)?0:torto+dt;if(torto>(Math.hypot(q[0],q[1]-P.p[1])<6.5?.15:.6)){torto=forte=0;troca(1)}}
 // o posto a que o E leva agora; -1 sem peixe na linha. perto: sem subir à proa
 function destino(perto){const f=PESCA.B&&PESCA.B.p;if(!f||mov||R||G.st!='fight')return -1;const[x,z]=doBarco(f),a=cadeira();if(a>=0&&a!=posto&&forte>0&&postoDe(posto).y===undefined&&cabe(postoDe(a),[x,z],.1,8))return a;let k=posto,m=1e9;POSTOS[S.boat].forEach((p,i)=>{if(p.dentro||p.apoia||perto&&p.y!==undefined)return;const d=Math.hypot(p.p[0]-x,p.p[1]-z)-(i==posto?.4:0);if(d<m){m=d;k=i}});return k}
 function troca(perto){const k=destino(perto);return k>=0&&k!=posto&&vai(k,1)}
 // no passo da física: o peso do que escorregou e a caminhada
 function confereBarco(){if(barco==S.boat&&dono==S)return;barco=S.boat;dono=S;posto=0;mov=R=null;D[0]=D[1]=D[2]=0;vap=null;aj=null;quer=sup=baixa=0}
 function passo(dt){confereBarco();
  const B=FP.barco,b=B_();if(B&&B.i==S.boat&&!G.remoto)for(const o of LOOSE.list){if(o.fixo||o.x0===undefined)continue;if(Math.abs(o.x-o.x0)+Math.abs(o.z-o.z0)>.03)empurra(B,peso[o.k]||9,[o.x,b.fy+.1,o.z],[o.x0,b.fy+.1,o.z0])}
  if(mov&&mov.l){mov.t+=dt;const u=cl(mov.t/mov.T,0,1),k=u*u*(3-2*u),[x,z]=noCaminho(mov.l,k);olhos(x,mi(mov.y0,mov.y1,k)+Math.abs(Math.sin(k*compr(mov.l)*2.6))*.035*(1-Math.abs(2*u-1)),z);if((mov.passo+=dt)>.27){mov.passo=0;SND.toc(.12)}if(u>=1){const f=mov.fim;posto=mov.i;olhos(postoDe(posto).p[0],altura(postoDe(posto)),postoDe(posto).p[1]);mov=null;f&&f()}}}

 // ---------- Vara no suporte e vara fora da vista ----------
 const SUP=[{z:.3,d:[.22,.62,.6]},{z:.75,d:[.22,.66,.6]},{z:1.35,d:[.2,.66,.6]},{z:2.75,d:[.22,.7,.6]},{z:7.9,d:[.22,.7,.6]}],pSup=()=>{const b=B_(),o=SUP[S.boat];return[o.x===undefined?hbf(b,o.z)-FB().sup[0]:o.x,shf(b,o.z)+FB().sup[1],o.z]};
 // >>> tralha: os suportes onde descansam as varas prontas, por barco: [{p:[x,y,z] do cabo, d:[x,y,z] para onde a ponta aponta}], nos eixos do barco
 // um a menos que FB().prontos: a outra vara está na mão. De longe a vara engrossa um pouco (g), senão vira pontinhos. Barco novo: PORTA[5]=[...]. testes/loja.js confere que a vara não atravessa nada do barco e que nem mastro nem ajudante a tapam. Ajuste do jogo
 const PORTA=[
  [{p:[-.6,.47,.78],d:[-.36,.9,.24]}],
  [{p:[-.75,.62,.72],d:[-.36,.9,.24]},{p:[-.73,.63,1.28],d:[-.36,.9,.24]}],
  [{p:[-1.07,1.54,1.15],d:[-.36,.9,.24]},{p:[-1.01,1.57,1.8],d:[-.36,.9,.24]}],
  [{p:[-1.88,2.24,2.7],d:[-.36,.9,.24]},{p:[-1.77,2.29,3.3],d:[-.36,.9,.24]},{p:[1.71,2.31,3.55],d:[.36,.9,.24]}],
  [{p:[-3.36,6.22,8.6],d:[-.36,.9,.24]},{p:[-2.45,6.35,10.6],d:[-.36,.9,.24]},{p:[3.12,6.25,9.2],d:[.36,.9,.24]},{p:[2.22,6.38,11],d:[.36,.9,.24]}]];
 // a vara de pé no suporte: seis pedaços de quatro lados, na cor da peça. u: metros a partir do cabo
 const COMP={praia:2.05,fundo:1.6,corrico:1.45},noSup=(o,u)=>{const l=Math.hypot(...o.d);return o.p.map((v,i)=>v+o.d[i]/l*u)};
 function varasDe(l,b){const K=meshKit();l.forEach((c,k)=>{const o=PORTA[b][k];if(!c||!o)return;const C=(typeof c.v=='string'?VARAS:RODS)[c.v].c,L=COMP[c.v]||1.75,g=Math.min(2,Math.max(1,Math.hypot(...o.p.map((v,i)=>v-B3[b].eye[i]))/2)),t=(a,e,r,h,m)=>K.tube(noSup(o,a),noSup(o,e),r*g,h,m,4);t(-.2,-.04,.03,'#4c565c',2);t(-.14,.24,.0165,'#c9a070',1);t(.1,.16,.04,LINES[c.l].c,0);t(.24,L*.55,.0115,C,0);t(L*.55,L,.0065,mix(C,'#ffffff',.25),0);t(L*.54,L*.57,.016,'#e8eef0',2)});return new Float32Array(K.V)}
 // <<< tralha
 const suave=u=>u*u*(3-2*u),mixP=(h,P,Q,u)=>{const v=h.D.map((a,i)=>a*(1-u)+Q[i]*u),l=Math.hypot(...v)||1;return{P:h.P.map((a,i)=>a*(1-u)+P[i]*u),D:v.map(a=>a/l)}};
 function mao(h,casco,Rb,C){if(sup>0){const p=pSup(),d=SUP[S.boat].d,l=Math.hypot(...d);h=mixP(h,casco(p),mv(Rb,d.map(a=>a/l)),suave(sup))}if(baixa>0){const u=baixa,c=mv(C,[.25*u,-.6*u,0]);h=mixP(h,h.P,mv(C,[.86,-.45,.25]),u);h.P=h.P.map((a,i)=>a+c[i])}return h}

 // ---------- Tela inicial: o barco e o porto onde a pessoa parou, vistos de fora ----------
 const LONGE_=[[4.3,1.7],[5.4,2.1],[8,3],[14.5,5.6],[38,14]];
 // para onde olhar: a direção com mais cidade, cais ou mata na linha do horizonte
 function paraTerra(){if(!TERRA.on)return null;let m=-1,az=0;for(let i=0;i<48;i++){const a=i/48*2*PI;let v=0;for(const da of[-.35,-.18,0,.18,.35])for(let r=30;r<1600;r*=1.25){const x=OFF.x+Math.sin(a+da)*r,z=OFF.z+Math.cos(a+da)*r;if(BAIA.dist(x,z)>0)continue;const t=BAIA.tipo(x,z);v+=(t==BAIA.PORTO?3:t==BAIA.CIDADE?2.4:1)*(r<90?.3:r<700?1:.5);break}if(v>m){m=v;az=a}}return az}
 // lugar da câmera no mundo, a partir do barco; null quando a vista é a da pessoa
 function capa(){return capa_&&capa_.p}
 function vista(dt){const on=G.st=='menu'&&fpOn();if(!on){if(capa_){const L=FP.look;capa_=null;L.y=L.base=FB().vira;L.ty=0;L.tp=k0;L.p=0;escuro(.55)}return}
  const L=FP.look,t=TERRA.on;if(!capa_){k0=L.tp;capa_={p:[0,2,0],a:null,t:-1}}if(capa_.t!=t||capa_.b!=S.boat||Math.hypot(OFF.x-capa_.x,OFF.z-capa_.z)>4){capa_.t=t;capa_.b=S.boat;capa_.x=OFF.x;capa_.z=OFF.z;capa_.a=paraTerra()??FP.st.yaw+.5;capa_.s=1}
  // sempre um pouco de lado, para o barco aparecer inteiro, e balançando bem devagar
  const[d,h]=LONGE_[S.boat],em=innerHeight>innerWidth,q=em?2:1,a=capa_.a+Math.sin(G.t*.05)*.03,la=a+.34;let k=q;for(let i=0;i<5&&MARGEM.on&&!MARGEM.livre(-Math.sin(la)*d*k,-Math.cos(la)*d*k,.3);i++)k*=.75;
  const alvo=[-Math.sin(la)*d*k,h*Math.sqrt(k),-Math.cos(la)*d*k];capa_.p=alvo;L.base=a+(em?.31:.12)-FP.st.yaw;L.ty=0;L.tp=-Math.atan2(h*.62,d)*.62;if(capa_.s){capa_.s=0;L.y=L.base;L.p=L.tp}}

 // ---------- Véu escuro, clarão da foto e o texto do rádio ----------
 let veu=null;function pano(cor,o,t){if(!veu){veu=el('div');veu.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0';document.body.append(veu)}veu.style.transition='none';veu.style.background=cor;veu.style.opacity=o;veu.offsetWidth;veu.style.transition='opacity '+t+'s linear';veu.style.opacity=0}
 const escuro=t=>pano('#0d2a36',1,t);
 function diz(t){if(!frase){frase=el('div','box');frase.style.cssText='position:fixed;left:50%;top:104px;transform:translateX(-50%);width:max-content;max-width:min(560px,calc(100vw - 28px));padding:7px 14px;font-size:22px;line-height:1.25;pointer-events:none;z-index:3;display:flex;gap:10px;align-items:center';frase.setAttribute('role','status');document.body.append(frase)}frase.textContent='';const ic=show(desenho('radio'),2);ic.style.flex='none';frase.append(ic,el('span','',esc(t)));{const p=innerWidth<760,s=frase.style;s.top=p?'100px':'104px';s.left=p?'auto':'50%';s.right=p?'10px':'';s.transform=p?'none':'translateX(-50%)';s.maxWidth=p?'186px':'min(560px,calc(100vw - 28px))';s.fontSize=p?'17px':'22px'}frase.hidden=false;const av=$('#toast').style;av.marginTop='';av.marginTop=Math.max(0,frase.offsetTop+frase.offsetHeight+10-$('#toast').offsetTop)+'px';   // o aviso do jogo desce para baixo da fala, em vez de sair por trás dela
  clearTimeout(frase.t);frase.t=setTimeout(()=>{frase.hidden=true;av.marginTop=''},3200+t.length*48)}

 // ---------- Rituais ----------
 const abrigado=()=>{const m=MAR.total();if(G.prova)return'Não dá para dormir numa cena pronta.';if(m>.5||WIND.sp>9)return'O mar está mexido demais para dormir aqui.';if(MARGEM.on?BAIA.dist(OFF.x,OFF.z)>600:!['baia','lago','rio','mangue'].includes(E.id))return'Aqui não há abrigo. Durma perto de um cais ou da margem.';return''};
 // por que não dá agora ('' quando dá)
 function porque(k){const r=RIT[k];if(r.so&&!r.so.includes(S.boat))return k=='ajuda'?r.t:'Só na traineira e no navio.';if(R)return'Uma coisa de cada vez.';if(!fpOn()&&(k=='suporte'||k=='vidro'))return'Só na primeira pessoa.';if(k=='dorme')return G.st!='idle'?'Recolha a linha primeiro.':abrigado();if(!['idle','sink'].includes(G.st)||G.remoto)return ['nibble','bite','fight','haul'].includes(G.st)?'Agora não: há peixe na linha.':G.st=='menu'?'Comece a pescaria primeiro.':'Uma coisa de cada vez.';if(G.st=='sink'&&!r.ag)return'Recolha a linha primeiro.';if(NAV.remo&&!['radio',...(!FB().remo?['vidro']:[])].includes(k))return !FB().remo?'Largue o leme primeiro.':'Solte '+NAV.nome+' primeiro.';if(k=='vidro'&&!dentro())return'Entre na cabine primeiro.';return k=='cozinha'&&!S.balde.some(f=>f.kg<=4)?'Não há peixe de até 4 kg guardado.':''}
 const pode=k=>!porque(k);
 // o: {fim(), ...}. Fora da primeira pessoa não há animação: o resultado sai na hora
 function comeca(k,o={}){if(!pode(k)||mov)return false;const r=RIT[k],c=casa(S);if(G.modal)close_();SND.on();if(k=='suporte'){quer=quer?0:1;c.v[k]=1;SND.dente(.4);save();return true}
  if(k=='foto'&&G.st=='sink')quer=1;const d=r.d[c.v[k]?1:0];R={k,o,t:0,u:0,d,v:1,st:G.st,novo:!c.v[k],feito:{}};if(!fpOn()){k=='foto'?guardaFoto():k=='radio'&&(o.eq?o.eq():ouve());fecha();return true}if(o.antes)o.antes();return true}
 function fecha(){const r=R;R=null;casa(S).v[r.k]=1;r.o.fim&&r.o.fim();FIM[r.k]&&FIM[r.k](r);save()}
 // parou no meio: a coisa volta ao lugar e nada se perde, porque o efeito só vem no fim
 function para(){if(!R)return;const r=R;R=null;r.o.para&&r.o.para();SND.toc(.2)}
 // apertar E de novo adianta o que já se viu
 const acelera=()=>{if(!R)return false;R.v=Math.max(R.v,R.novo?2.2:4);return true};
 // o botão de arremessar ou recolher: larga o ritual, tira a vara do suporte e sai da cabine. true: o aperto parou aqui. Com peixe na isca ele nunca para, senão a fisgada se perde
 function aperta(){const p=['nibble','bite','fight'].includes(G.st);if(R)para();if(NAV.remo)return false;if(mov)return!p;if(postoDe(posto).dentro){vai(0,1);quer=0;return!p}if(quer){quer=0;SND.dente(.6)}return false}
 function quadro(dt){confereBarco();const s=G.st,b=B_();
  if(PESCA.B&&postoDe(posto).ate){const p=PESCA.B.p,h=FP.st.yaw,x=p[0]*Math.cos(h)-p[2]*Math.sin(h);if(Math.abs(x)>.6||!cantoA)cantoA=x<0?-1:1;canto=cl(cantoA,canto-dt*1.1,canto+dt*1.1)}
  vista(dt);for(const o of LOOSE.list)peso[o.k]=massa(S,o.k);
  if(sup!=quer)sup=quer>sup?Math.min(1,sup+dt/.5):Math.max(0,sup-dt/.32);const bx=R&&CENA[R.k]&&CENA[R.k].duas&&!(sup>.5)?1:0;baixa=bx>baixa?Math.min(1,baixa+dt*4):Math.max(0,baixa-dt*4);
  // qualquer mordida solta as mãos: a pessoa sai da cabine e pega a vara
  if(['nibble','bite','fight','charge','fly','mao','trip'].includes(s)){if(R)para();if(s!='trip'){quer=0;if(postoDe(posto).dentro&&!mov)vai(0,1)}}
  if((s=='deck'||s=='haul'&&PESCA.ativa)&&posto&&!mov)vai(0,1);
  if(s=='trip'||s=='menu'&&posto){posto=0;mov=null;D[0]=D[1]=D[2]=0;quer=0}
  // passou para a vista de lado: ali não há animação nem cabine
  if(s!='menu'&&!fpOn()){if(R)fecha();if(mov||dentro()){posto=0;mov=null;D[0]=D[1]=D[2]=0}quer=sup=0}
  // onda grande: um tranco do casco também interrompe
  const st=FP.st;if(R&&(NAV.remo&&!['radio','vidro'].includes(R.k)||Math.abs(st.vr)>.75||Math.abs(st.r)>.24||Math.abs(st.p)>.2))para();
  porta+=((mov&&mov.porta?1:0)-porta)*Math.min(1,dt*9);if(porta<.004)porta=0;
  if(R){const c=CENA[R.k],seg=keys.e&&!R.novo;cansaE=seg?cansaE+dt:0;R.t+=dt*(cansaE>.2?Math.max(3.4,R.v):R.v);R.u=cl(R.t/R.d,0,1);for(const[u,f]of c&&c.sons||[])if(R.u>=u&&!R.feito[u]){R.feito[u]=1;f(R)}c&&c.anda&&c.anda(R,dt);if(R&&R.t>=R.d)fecha()}
  if(vap&&dentro()){luz0+=dt;if(luz0>2.5){for(const v of vap)for(let i=0;i<v.c.length;i++)v.c[i]=Math.min(1,v.c[i]+luz0*umido()*(.6+.8*v.r[i]));luz0=0;vap.muda=1}}
  senta(dt);ajudante(dt);
  // tempestade vivida: meio minuto de mar e chuva de verdade
  if(!casa(S).t&&!G.prova&&WIND.sp>11&&sky.r>.35&&(gol+=dt)>25){casa(S).t=1;save()}
  if(casa(S).b&&s!=quadro.s&&s=='fly')casa(S).b--;quadro.s=s}
 const umido=()=>.004+.012*sky.r+.004*sky.night+.004*cl(sky.f,0,1)+(E.id=='artico'||E.id=='antartida'||E.id=='norte'?.006:0);

 // ---------- O ajudante ----------
 // x, z e para onde olha; depois, para onde recua quando se assusta: longe da borda, com alguma coisa às costas
 const AJ=[,,,{'':[-1.42,-1.3,.5,-.42,-1.95],rede:[-1.35,-.1,.15,-.42,-1.95],vigia:[-.75,4.75,0,-.4,4.62]},{'':[-1.75,8.35,2.6,-.8,8.72],rede:[1.8,8.72,-.35,.75,8.72],vigia:[-1.1,11.3,0,-.55,10.45]}];
 // quem ajuda de cima: a altura do chão dele e o nome das paredes e dos caminhos de lá, em PAREDE e NOS. leme, em AJ: onde fica na briga
 const ALTO=[];ALTO[6]={y:3.1,m:'ponte'};PAREDE.ponte=[[-.72,-1.84,.72,-1.3],[-1.3,-.75,1.3,-.15],[.89,-2.86,1.41,-2.32],[-1.41,-2.86,-.89,-2.32],[1.7,-2.4,2.5,.4],[-2.5,-2.4,-1.7,.4],[-2.5,1.6,2.5,2]];NOS.ponte=[[-.5,-3.05],[1.05,-2.08],[1.53,-1.2],[1.53,0]];
 const solo=z=>ALTO[S.boat]?ALTO[S.boat].y:piso(B_(),z);let naRoda=0;
 // a briga pede alguém no leme? Com bicho que não é peixe na linha, no cerco e com a pessoa pilotando, não. Nem com ela na proa: virar a popa para o peixe o levaria para trás da casa
 const pedeLeme=()=>!!AJ[S.boat].leme&&!naProa()&&G.st=='fight'&&!!PESCA.B&&!PESCA.B.fim&&!PESCA.bicho&&!sus.q&&!NAV.remo&&fpOn()&&!(typeof COLOSSO!='undefined'&&COLOSSO.o);
 // o susto (o-cerco): recua de costas, agacha e olha para cima, para o ponto p do barco [x,y,z]. Com 0 ele se levanta devagar e volta
 const sus={q:0,p:[0,6,9]};const assusta=(q,p)=>{sus.q=q?1:0;if(p)sus.p=p};
 function ajudante(dt){const T=AJ[S.boat];if(!T){LEME.mestre();return}const pede=pedeLeme();naRoda=pede?4:sus.q||NAV.remo?0:Math.max(0,naRoda-dt);const al=ALTO[S.boat],tr=naRoda>0?'leme':T[casa(S).tr]?casa(S).tr:'',t=T[tr];if(!aj)aj={x:t[0],z:t[1],a:t[2],oi:0,b:0,mk:0,ol:0};aj.b+=dt;aj.oi=sus.q?0:Math.max(0,aj.oi-dt);const ch=tr+(sus.q?'!':''),pa=sus.q?[t[3],t[4]]:t;
  aj.mk=sus.q?Math.min(1,aj.mk+(aj.l||aj.vai!=ch?0:dt/.75)):Math.max(0,aj.mk-dt/2.4);{const d=Math.hypot(sus.p[0]-aj.x,sus.p[2]-aj.z),q=sus.q?cl(Math.atan2(sus.p[1]-solo(aj.z)-1.1,d),-.2,1):0;aj.ol+=(q-aj.ol)*Math.min(1,dt*(sus.q?3.5:1.6))}
  if(aj.vai!=ch){if(aj.vai!==undefined&&aj.oi<=.5&&(sus.q||aj.mk<.04)){aj.l=caminho(al?al.m:S.boat,[aj.x,aj.z],[pa[0],pa[1]],al?null:tapa())||[[aj.x,aj.z],[pa[0],pa[1]]];aj.t=0;aj.vai=ch}else if(aj.vai===undefined)aj.vai=ch}
  const medo=Math.atan2(sus.p[0]-aj.x,sus.p[2]-aj.z),gira=(a,v)=>aj.a+=Math.atan2(Math.sin(a-aj.a),Math.cos(a-aj.a))*Math.min(1,dt*v);
  if(aj.l){const L=compr(aj.l);aj.t+=dt*(sus.q?1.5:1.25);const u=cl(aj.t/Math.max(.1,L),0,1),[x,z]=noCaminho(aj.l,u),dx=x-aj.x,dz=z-aj.z;if(sus.q)gira(medo,5);else if(Math.hypot(dx,dz)>1e-4)gira(Math.atan2(dx,dz),8);aj.x=x;aj.z=z;if(u>=1)aj.l=null}
  else{let a=t[2];if(sus.q)a=medo;else if(aj.mk>0)a=aj.a;else if(aj.oi>0){const o=olho(B_());a=Math.atan2(o[0]-aj.x,o[2]-aj.z)}else if(tr=='vigia')a=t[2]+Math.sin(G.t*.21)*.7;else if(pede){const[x,z]=doBarco(PESCA.B.p),q=Math.atan2(-(x-aj.x),-(z-aj.z));a=PI+cl(q,-.5,.5)}gira(a,3)}
  // só mexe no barco depois de chegar à roda
  if(pede&&!aj.l&&aj.vai=='leme')LEME.mestre(PESCA.B.p,1-PESCA.B.L/PESCA.B.car);else LEME.mestre()}

 // ---------- Vidro da cabine ----------
 const CEL=.05;
 function embaca(){const J=CABINE[S.boat]?.v;if(!J||vap&&vap.b==S.boat)return;vap=J.map(([a,b,c,d])=>{const w=Math.round((c-a)/CEL),h=Math.round((d-b)/CEL),n=w*h;return{a,b,cw:(c-a)/w,ch:(d-b)/h,w,h,c:Float32Array.from({length:n},(_,i)=>{const x=i%w/w-.5,y=(i/w|0)/h-.5;return cl(.5+umido()*14+(x*x+y*y)*.5+(Math.random()-.5)*.24,.2,1)}),r:Float32Array.from({length:n},()=>Math.random())}});vap.b=S.boat;vap.muda=1}
 // o vidro embaça (d positivo) ou seca por fora da conta de sempre. Com x, só o que fica mais perto dali (o-cerco)
 const vidro=(d,x)=>{if(!vap||vap.b!=S.boat)return;const l=x===undefined?vap:[vap.reduce((a,v)=>Math.abs(v.a+v.w*v.cw/2-x)<Math.abs(a.a+a.w*a.cw/2-x)?v:a)];for(const v of l)for(let i=0;i<v.c.length;i++)v.c[i]=cl(v.c[i]+d*(.6+.8*v.r[i]),0,1);vap.muda=1};
 const vidroDe=()=>{if(!vap)return 0;const x=B_().eye[0]+D[0]+Math.tan(cl(FP.look.y,-1,1))*Math.abs(CABINE[S.boat].z-(B_().eye[2]+D[2]));let k=0,m=9;vap.forEach((v,i)=>{const c=Math.abs(v.a+v.w*v.cw/2-x);if(c<m){m=c;k=i}});return k};
 const fosco=v=>v.c.reduce((a,x)=>a+x,0)/v.c.length;
 const pano_=(v,u)=>{const q=cl((u-.12)/.76,0,1)*3.5,l=Math.floor(q),f=q-l;return[v.a+v.w*v.cw*(.12+.76*(l%2?1-f:f)),v.b+v.h*v.ch*(.86-.72*Math.min(1,q/3.5))]};
 function limpa(v,x,y,r=.13){for(let j=0;j<v.h;j++)for(let i=0;i<v.w;i++){const d=Math.hypot(v.a+(i+.5)*v.cw-x,v.b+(j+.5)*v.ch-y);if(d<r)v.c[j*v.w+i]=Math.min(v.c[j*v.w+i],d>r*.8?.3:0)}vap.muda=1}

 // ---------- Formas ----------
 // desenho em pontos: vira ícone na tela e bloco com grossura no barco
 const PIX={caneca:'..........|.dddddd...|.wwwwwwss.|.wwwwww.s.|.wwkwww.s.|.wwwwwwss.|.wwwwws...|.dddddd...|..........',caixa:'....GGGG....|....G..G....|.gggggggggg.|.gggggggggg.|.kGwwGGwwGk.|.GGGGGGGGGG.|.GGGGGGGGGG.|.GGGGGGGGGG.',foto:'nnnnnnnnnnn|nbbbbbbbybn|nbbbbbbbbbn|ncccccccccn|ndssssd.ddn|ndsssssssdn|nddssssd.dn|nnnnnnnnnnn',
  peixe1:'....nnnn......|..nnnnnnnn..n.|.nnknnnhnhnnnn|nnnnnnnhnhnnn.|.nnnnnnhnhnnn.|..NNNNNNNN.NN.|....NNN......N|......NN......|...NNNNNNNN...|...NNNNNNNN...',temporal:'...hhhhh...|..hwwwwwh..|.hwwwwkwwh.|hwwwwkwwwwh|hwrwwkwwbwh|hwwwkwwwwwh|.hwwwwwwwh.|..hwwwwwh..|...HHHHH...|..NNNNNNN..|.NNNNNNNNN.',
  baleia:'.S.........S.|SSs.......sSS|SSsss...sssSS|.SSSsssssSSS.|...SSSsSSS...|.....SSS.....|.....SSs.....|.....SSs.....|....SSSss....|...NNNNNNN...|...NNNNNNN...',concha:'...ppppp...|.pwpwpwpwp.|pwpwpwpwpwp|pwpwpwpwpwp|pwpwpwpwpwp|.PwPwPwPwP.|.PPwPwPwPP.|..PPwPwPP..|...PPPPP...|..PP.P.PP..',guara:'.....r.|....rrr|...rroR|...rorR|..rorR.|..rorR.|..roR..|.rroR..|.rrs...|..sss..|.c.s.c.|.c.s.c.|.c.s.c.|.ccccc.',
  radio:'......k...|......k...|......k...|..yyyyyy..|..ykkkky..|..ykgkky..|..ykkkky..|..yyyyyy..|..yhkhky..|..kkkkkk..',gelo:'...cccc...|..cwwwcc..|.cwwccccc.|.cwccccbc.|.cccccbbc.|.cccccbbc.|..cbbbbc..|...cccc...',corda:'..hhhhhh..|.hHHHHHHh.|hH.hhhh.Hh|hHh....hHh|hHh....hHh|hH.hhhh.Hh|.hHHHHHHh.|..hhhhhh..|........hh|.........h',camera:'...kkk....|.kkkkkkkk.|kSSSkkSSyk|kSSkcckSSk|kSkcwcckSk|kSkccbckSk|kSSkcckSSk|.kkkkkkkk.',panela:'..........|.kkkkkkk..|kSSSSSSSk.|kSooooSSkk|kSooooSS.k|kSSSSSSSk.|.kkkkkkk..|..r.r.r...|.rororor..',lua:'...yyyy...|..yyyy....|.yyyy.....|.yyyy.....|.yyyy.....|.yyyyy...y|..yyyyyyy.|...yyyyy..',vidro:'nnnnnnnnnn|nwsswbbbbn|nssswbbbbn|nsswbbbbsn|nsswbbbssn|nswbbbsssn|nnnnnnnnnn',gente:'...rrrr...|..rrrrRR..|...eEke...|...ddde...|..bobbob..|.bboooobb.|.e.oooo.e.|...oooo...|...o..o...|...k..k...'};
 const ico={};function desenho(k){if(ico[k])return ico[k];if(k=='vara1')return rodIcon(0);const L=PIX[k].split('|'),w=Math.max(...L.map(l=>l.length)),c=mk(w,L.length),g=c.getContext('2d');L.forEach((l,y)=>[...l].forEach((q,x)=>{if(PAL[q]){g.fillStyle=PAL[q];g.fillRect(x,y,1,1)}}));return ico[k]=c}
 const cil=(K,x,y,z,r0,r1,h,cor,n=10,m=0,ez=1)=>{for(let j=0;j<n;j++){const a=j/n*2*PI,e=(j+1)/n*2*PI,P=(t,r,q)=>[x+Math.cos(t)*r,q,z+Math.sin(t)*r*ez];K.quad(P(a,r0,y),P(e,r0,y),P(e,r1,y+h),P(a,r1,y+h),cor,m,[[y,j*.05],[y,j*.05+.05],[y+h,j*.05+.05],[y+h,j*.05]])}},
  tampo=(K,x,y,z,r,cor,n=10,ez=1)=>{for(let j=0;j<n;j++){const a=j/n*2*PI,e=(j+1)/n*2*PI;K.tri([x,y,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*r*ez],[x+Math.cos(e)*r,y,z+Math.sin(e)*r*ez],K.C(cor),0,[[0,0],[1,0],[1,1]])}};
 // desenha com fn na origem e leva para o lugar: posição, giro e tamanho
 function com(K,x,y,z,a,fn,e=1){const V=K.V,i0=V.length;fn(K);const c=Math.cos(a),s=Math.sin(a);for(let i=i0;i<V.length;i+=12){const p=V[i]*e,q=V[i+2]*e,n=V[i+3],m=V[i+5];V[i]=x+p*c+q*s;V[i+1]=y+V[i+1]*e;V[i+2]=z+q*c-p*s;V[i+3]=n*c+m*s;V[i+5]=m*c-n*s}}
 const bloco=(K,k,px,esp=.022)=>{const L=PIX[k].split('|'),w=L[0].length*px/2;L.forEach((l,y)=>{const Y=(L.length-1-y)*px;for(let x=0;x<l.length;){const q=l[x];let n=1;while(l[x+n]==q)n++;if(PAL[q]){const d=/[NH]/.test(q)&&y>L.length-4?esp*1.6:esp;K.box(x*px-w,Y,-d/2,(x+n)*px-w,Y+px,d/2,PAL[q],0)}x+=n}})};
 // a foto preferida, pintada em pontos a partir do desenho do peixe
 function pontosFoto(){const id=fotoP(S),c=mk(24,15),g=c.getContext('2d');g.fillStyle='#8fd3ea';g.fillRect(0,0,24,8);g.fillStyle='#fff3c4';g.fillRect(17,2,3,3);g.fillStyle='#2f7f9a';g.fillRect(0,8,24,7);g.fillStyle='#58a8bc';for(let i=0;i<7;i++)g.fillRect(i*7%24,9+i*2%6,3,1);if(id&&SP[id]){const s=sprite(SP[id],26,false)[0].cv,k=Math.min(20/s.width,12/s.height);g.imageSmoothingEnabled=false;g.drawImage(s,12-s.width*k/2,8-s.height*k/2,s.width*k,s.height*k)}return c}
 const pinta2=(K,c,px,x0,y0,z,fura)=>{const w=c.width,d=c.getContext('2d').getImageData(0,0,w,c.height).data;for(let y=0;y<c.height;y++)for(let x=0;x<w;){const i=(y*w+x)*4,q=d[i]<<16|d[i+1]<<8|d[i+2],a=d[i+3];let n=1;while(x+n<w&&(d[i+n*4]<<16|d[i+n*4+1]<<8|d[i+n*4+2])==q&&(d[i+n*4+3]>99)==(a>99))n++;if(!fura||a>99){const X=x0+x*px,Y=y0-y*px;K.quad([X,Y-px,z],[X+n*px,Y-px,z],[X+n*px,Y,z],[X,Y,z],'#'+q.toString(16).padStart(6,'0'))}x+=n}};
 const FORMA={volante(K){K.ring(0,0,0,.2,.014,'#dfe8ea');for(let j=0;j<5;j++){const t=j*1.2566+1.5708;K.tube([0,0,.03],[Math.cos(t)*.2,Math.sin(t)*.2,0],.01,'#c3ced2',2,5)}K.tube([0,0,-.01],[0,0,.1],.03,'#c3ced2',2,7);K.tube([.12,.16,-.06],[.12,.16,0],.018,'#20282e',0,6)},
  timao(K){for(let j=0;j<8;j++){const t=j/8*2*PI,r=j==2?.33:.3;K.tube([0,0,0],[Math.cos(t)*r,Math.sin(t)*r,0],.013,j==2?'#d8463a':'#7a4628',1,5)}K.ring(0,0,0,.23,.018,'#a5683c')},
  
  caneca(K,ch=0){cil(K,0,0,0,.036,.04,.08,'#e9f1f2',12);cil(K,0,.004,0,.033,.037,.075,'#c3d2d6',12);K.ring(0,.08,0,.0395,.0036,'#2f5f9c','y');K.ring(0,.004,0,.036,.0036,'#2f5f9c','y');tampo(K,0,.01+.052*ch,0,.037,ch?'#4a2a18':'#9fb2b8',12);for(let j=0;j<6;j++){const p=t=>{const a=-1.35+t/6*2.7;return[.036+Math.cos(a)*.026,.041+Math.sin(a)*.025,0]};K.tube(p(j),p(j+1),.0052,'#e9f1f2',0,5)}K.box(-.0405,.052,-.006,-.036,.062,.004,'#39454c')},
  foto(K){com(K,0,0,0,0,()=>{K.box(-.112,0,.006,.112,.158,.016,'#7a4a2a');K.box(-.112,0,-.008,.112,.014,.006,'#a86a3c');K.box(-.112,.144,-.008,.112,.158,.006,'#a86a3c');K.box(-.112,.014,-.008,-.098,.144,.006,'#a86a3c');K.box(.098,.014,-.008,.112,.144,.006,'#a86a3c');pinta2(K,pontosFoto(),.00835,-.1,.142,.002);K.tube([0,.12,.016],[0,.004,.075],.005,'#5c3a22')})},
  peixe1:K=>bloco(K,'peixe1',.0125,.026),temporal:K=>bloco(K,'temporal',.0118,.03),baleia:K=>bloco(K,'baleia',.0118,.03),concha:K=>bloco(K,'concha',.0098,.03),guara:K=>bloco(K,'guara',.0115,.018),
  // bambu desmontado em duas partes, com o cabo de cortiça e o molinete de latão
  vara1(K){for(const[x,y,r,z0,z1]of[[-.014,.012,.0125,-.5,.5],[.014,.011,.0085,-.46,.48]]){K.tube([x,y,z0],[x,y,z1],r,'#c99a4e',1,7);for(let z=z0+.09;z<z1;z+=.17)K.tube([x,y,z],[x,y,z+.014],r*1.18,'#8f6a30',0,7)}K.tube([-.014,.012,-.5],[-.014,.012,-.24],.019,'#d8b27c',1,8);K.tube([-.014,.012,-.24],[-.014,.012,-.215],.02,'#39454c',0,8);K.tube([-.035,.04,-.17],[.005,.04,-.17],.026,'#c08a3a',2,9);K.tube([-.014,.02,-.17],[-.014,.04,-.17],.006,'#8a6428',2,5);for(const z of[-.1,.3])K.box(-.032,-.002,z,.03,.028,z+.018,'#c84a3c')},
  // rádio de mão: caixa, grade, botão e antena
  radio(K){K.box(-.032,0,-.018,.032,.12,.018,'#ffc02e');K.box(-.033,.0,-.019,.033,.03,.019,'#26323c');K.box(-.022,.07,-.021,.022,.106,-.018,'#26323c');for(let i=0;i<4;i++)K.box(-.02,.036+i*.008,-.0205,.02,.04+i*.008,-.018,'#8a6428');K.box(-.015,.08,-.0225,.012,.098,-.02,'#9fe0b0');K.tube([.02,.12,0],[.02,.235,0],.006,'#20282e');K.tube([-.014,.12,0],[-.014,.135,0],.009,'#39454c',0,7)},
  camera(K){for(const[a,b,c,d]of[[-.19,-.12,.19,-.075],[-.19,.075,.19,.125],[-.19,-.075,-.115,.075],[.115,-.075,.19,.075]])K.box(a,b,-.02,c,d,.03,'#20282e');K.box(-.19,.09,-.024,.19,.1,-.02,'#c3ced2');K.box(.12,.125,-.01,.165,.14,.02,'#ff5d4a');K.box(-.165,.125,-.012,-.08,.15,.024,'#39454c');K.box(-.158,-.05,-.024,-.135,.05,-.02,'#39454c');for(const[x,y]of[[-.115,-.075],[.1,-.075],[-.115,.07],[.1,.07]]){K.box(x,y,-.022,x+.015,y+.005,-.019,'#ffd23f')}},
  tabua(K){K.box(-.2,-.02,-.12,.2,0,.12,'#b8834e',1);K.box(-.2,-.021,-.12,-.19,.004,.12,'#8f5f34',1);K.box(.19,-.021,-.12,.2,.004,.12,'#8f5f34',1);K.box(-.17,0,-.03,-.03,.018,.012,ISCO[S.bait]||'#f0a0b0');K.box(-.17,.018,-.03,-.03,.022,-.012,mix(ISCO[S.bait]||'#f0a0b0','#ffffff',.4))},
  faca(K){K.box(0,-.004,-.012,.15,.004,.012,'#dfe8ea',2);K.box(-.1,-.009,-.012,0,.009,.012,'#7a4a2a',1);K.box(-.004,-.01,-.014,.004,.01,.014,'#c3ced2',2)},
  naco(K){K.box(-.012,0,-.014,.012,.016,.014,ISCO[S.bait]||'#f0a0b0');K.box(-.012,.016,-.014,.012,.019,-.002,mix(ISCO[S.bait]||'#f0a0b0','#ffffff',.4))},
  pote(K){cil(K,0,0,0,.05,.055,.05,'#c3ced2',12,2);tampo(K,0,.028,0,.052,'#8f9ea4',12);K.ring(0,.05,0,.055,.004,'#e9f1f2','y')},
  chapa(K){K.box(-.13,-.09,-.11,.13,-.03,.11,'#39454c');K.box(-.02,-.075,-.118,.02,-.05,-.11,'#d8463a');for(let j=0;j<8;j++){const a=j/8*2*PI;K.box(Math.cos(a)*.05-.007,-.03,Math.sin(a)*.05-.007,Math.cos(a)*.05+.007,-.012,Math.sin(a)*.05+.007,j%2?'#4a9fe8':'#8fe8ec')}cil(K,0,0,0,.12,.135,.026,'#20282e',14);tampo(K,0,.003,0,.12,'#2a343a',14);K.tube([.13,.02,0],[.3,.045,0],.011,'#5c3a22',1,7)},
  pano(K){K.box(-.075,-.055,-.016,.075,.055,.016,'#d8463a');K.box(-.075,-.02,-.018,.075,-.005,.018,'#ffe0bd');K.box(-.075,.02,-.018,.075,.03,.018,'#ffe0bd')},
  // as duas partes da vara de hoje, para montar com as mãos. y ao longo dela
  cabo_(K){const{v:c,l}=TRALHA.cor();K.tube([0,-.28,0],[0,-.02,0],.0165,'#c9a070',1,8);K.tube([0,-.02,0],[0,.02,0],.019,'#2a3238',0,8);K.tube([0,.02,0],[0,.5,0],.0115,c,0,7);K.tube([0,.47,0],[0,.5,0],.0145,'#c3ced2',2,7);K.tube([-.03,-.1,-.045],[.03,-.1,-.045],.034,'#39454c',2,10);K.tube([-.022,-.1,-.045],[.022,-.1,-.045],.0365,l,0,10);K.ring(0,.3,-.02,.013,.0022,'#e8eef0','y')},
  ponta_(K){const c=TRALHA.cor().v;K.tube([0,0,0],[0,.55,0],.0085,c,0,7);K.tube([0,.55,0],[0,1.1,0],.0052,mix(c,'#ffffff',.2),0,6);for(const y of[.2,.45,.68,.88,1.09])K.ring(0,y,-.014,.011*(1.2-y*.5),.0018,'#e8eef0','y')},
  isca_(K){const c=ISCO[S.bait]||'#ffffff';K.tube([0,0,0],[0,-.03,0],.009,c,0,6);K.tube([0,-.03,0],[.008,-.05,0],.007,c,0,6);K.ring(.004,-.066,0,.011,.0018,'#dfe8ea')},
  folha(K){K.box(-.62,0,-.05,0,2,-.005,'#9a6236',1);for(const y of[.12,.95])K.box(-.55,y,-.005,-.07,y+.62,.006,'#b87c48',1);K.quad([-.47,1.22,.012],[-.15,1.22,.012],[-.15,1.72,.012],[-.47,1.72,.012],'#7fb8cc',6);for(const[a,b,c,d]of[[-.5,1.19,-.12,1.22],[-.5,1.72,-.12,1.75],[-.5,1.19,-.47,1.75],[-.15,1.19,-.12,1.75]])K.box(a,b,-.06,c,d,.02,'#7a4a2a',1);K.tube([-.56,1.02,.01],[-.56,1.02,.05],.014,'#ffcf4a',2,7);K.tube([-.56,1.02,-.05],[-.56,1.02,-.09],.014,'#ffcf4a',2,7)}};
 const ISCO={minhoca:'#f7a1b0',massa:'#ffd23f',camarao:'#ff7a5a',sardinha:'#6fa8e0',colher:'#dfe8ea',lula:'#f0a0b0',lume:'#aefcff',ouro:'#ffd23f'};
 // quem ajuda: macacão amarelo, camisa azul, boné e barba. ab: curvado sobre o trabalho, br: braço erguido, u: de pé (0) a agachado com a mão na frente do rosto (1), sem a cabeça, que gira à parte
 function rosto(K,ca){const P='#b9764a';cil(K,ca[0],ca[1]-.09,ca[2],.076,.09,.1,P,10,0,1.08);cil(K,ca[0],ca[1]+.01,ca[2],.09,.08,.07,P,10,0,1.08);cil(K,0,ca[1]-.105,ca[2]+.012,.06,.088,.085,'#4a3428',10,0,1.05);cil(K,0,ca[1]+.045,ca[2],.096,.09,.05,'#c84a3c',10,0,1.08);cil(K,0,ca[1]+.095,ca[2],.09,.05,.03,'#c84a3c',10,0,1.08);tampo(K,0,ca[1]+.125,ca[2],.05,'#d8604e');K.box(-.07,ca[1]+.045,ca[2]+.07,.07,ca[1]+.058,ca[2]+.175,'#a5342b');
  for(const d of[-1,1])K.box(d*.034-.009,ca[1]+.006,ca[2]+.088,d*.034+.009,ca[1]+.022,ca[2]+.101,'#142c36');K.box(-.012,ca[1]-.022,ca[2]+.09,.012,ca[1]+.01,ca[2]+.116,'#a5653c')}
 const cabeca=()=>{const K=meshKit();rosto(K,[0,.13,.015]);return new Float32Array(K.V)},PESC=u=>[mi(1.44,.95,u),mi(0,-.04,u)];// onde fica o pescoço: altura e frente
 function pessoa(ab,br,u){const ag=u!==undefined,K=meshKit(),A='#e0a02e',A2='#b87c1e',C='#3f6f8c',P='#b9764a';y0=ag?mi(.86,.36,u):.86,z0=ag?-.19*u:ab?-.05:0;for(const d of[-1,1]){let j=[d*.095,.42,ab?-.02:0];if(ag){const D=Math.hypot(y0-.03,z0),f=Math.sqrt(Math.max(0,.1764-D*D/4));j=[d*(.095+.07*u),(y0+.03)/2-z0/D*f,z0/2+(y0-.03)/D*f]}K.tube([d*.09,.02,0],j,.068,A2,0,8);K.tube(j,[d*.09,y0,z0],.082,A,0,8);K.box(d*.09-.065,0,-.08,d*.09+.065,.12,.17,'#26323c')}
  const z=ag?-.06*u:ab?.24:0,h=ag?mi(1.42,.93,u):ab?1.2:1.42,L=(q,y)=>[q,mi(y0,h,y),mi(z0,z,y)];const t=(a,b,r0,r1,c,ez)=>{const p=L(0,a),q=L(0,b),n=10;for(let j=0;j<n;j++){const s=j/n*2*PI,e=(j+1)/n*2*PI,R=(o,r,u)=>[o[0]+Math.cos(u)*r,o[1],o[2]+Math.sin(u)*r*ez];K.quad(R(p,r0,s),R(q,r1,s),R(q,r1,e),R(p,r0,e),c)}};t(-.06,.55,.165,.185,A,.66);t(.55,.92,.187,.2,C,.64);t(.92,1.03,.2,.07,C,.7);for(const d of[-1,1])K.box(d*.1-.022,L(0,.5)[1],L(0,.5)[2]+.1,d*.1+.022,L(0,.95)[1],L(0,.95)[2]+.135,A);
  const co=[0,h+.02,z],ca=[0,h+.15,z+(ab?.1:.015)];K.tube(co,V.add(co,[0,.08,ab?.05:0]),.055,P,0,8);if(!ag)rosto(K,ca);
  for(const d of[-1,1]){const o=V.add(L(0,.9),[d*.215,0,0]);let e=br==2?V.add(o,[d*.1,-.27,-.13])/* as mãos atrás, na roda */:br&&d>0?V.add(o,[.12,.2,.05]):V.add(o,[d*.05,ab?-.24:-.29,ab?.1:.03]),m=br==2?V.add(o,[d*.07,-.44,-.11]):br&&d>0?V.add(e,[-.02,.27,.04]):V.add(e,[-d*.05,ab?-.2:-.24,ab?.16:.1]);if(ag){const k=(a,b)=>a.map((v,i)=>mi(v,b[i],u));e=k(e,V.add(o,d>0?[.1,.02,.25]:[-.13,-.22,-.1]));m=k(m,V.add(o,d>0?[-.06,.27,.33]:[-.17,-.5,-.02]))}K.tube(o,e,.056,C,0,8);K.tube(e,V.add(e,V.sub(m,e),.55),.048,C,0,8);K.tube(V.add(e,V.sub(m,e),.55),m,.036,P,0,7);K.box(m[0]-.035,m[1]-.045,m[2]-.03,m[0]+.035,m[1]+.03,m[2]+.035,P)}return new Float32Array(K.V)}

 // o que fica parado em cada barco: as coisas da pessoa, o suporte da vara, o rádio, a prateleira, a mesa
 const RADIO=[[-.44,.305,1.42,.5],[-.37,.43,.13,.5],[-.73,1.05,1.42,.4],[1.36,2.02,.22,2.1],[-1.7,5.36,6.9,-1.1]],
  MOVEL=[()=>{},()=>{},()=>{},
   K=>{K.box(-1.42,2.49,-2.38,.42,2.53,-2.15,'#a5683c',1);K.box(-1.42,2.53,-2.17,.42,2.555,-2.15,'#8a5230',1);for(const x of[-1.3,-.5,.3]){K.tube([x,2.49,-2.18],[x,2.3,-2.38],.014,'#7a4628',1,5)}for(const x of[-.85,.05]){K.box(x,3.59,-2.39,x+.03,3.63,-2.3,'#7a4628',1);K.box(x,3.63,-2.31,x+.03,3.67,-2.3,'#7a4628',1)}},
   K=>{K.box(-2.12,5.3,6.85,-1.28,5.36,7.5,'#a5683c',1);for(const x of[-2.06,-1.38])for(const z of[6.91,7.4])K.box(x,4.6,z,x+.05,5.3,z+.05,'#7a4628',1);K.box(-2.12,4.8,6.9,-1.28,4.84,7.45,'#8a5230',1)}];
 // cores de cada barco na planta e na foto do lugar: [borda, chão da planta, chão da foto]
 const CORES=[['#dca566','#b98050','#8a5430'],['#dfe8ea','#93a2a9','#93a2a9'],['#ffffff','#dfe6e4','#dfe6e4'],['#f4ead0','#8f623c','#8f623c'],['#eef1ee','#51705f','#51705f']];
 // >>> canoa: barco 5 em SUP, LONGE_, AJ, RADIO, MOVEL, CORES e PORTA
 SUP[5]={z:-1,d:[.2,.55,.65]};LONGE_[5]=[7.6,2.4];AJ[5]=null;RADIO[5]=[.34,.29,2.3,-.5];MOVEL[5]=()=>{};CORES[5]=['#c2402f','#7f9c84','#7f9c84'];PORTA[5]=[{p:[-.47,.41,.3],d:[-.36,.9,.24]}]/* fora do alcance da pá */;
 // <<< canoa
 // MOVEL[b] é função mesmo quando o barco não tem móvel: K=>{}
 // >>> oceanica: barco 6 em SUP, LONGE_, AJ, RADIO, MOVEL, CORES e PORTA
 // o suporte fica no espelho, à direita de quem olha para a popa. O mestre vive na ponte aberta (ALTO), atrás de quem pilota e olhando as linhas, e não desce: na briga vai para a roda, de costas para ela, olhando o peixe (leme, na tabela). Fala nenhuma
 SUP[6]={x:-1.3,z:-6.47,d:[-.08,.8,-.5]};LONGE_[6]=[15,6.5];AJ[6]={'':[-1.3,-3.08,3.3,-.45,-2.95],vigia:[.8,.5,0,.7,.1],leme:[0,-2.12,3.1416,0,-2.25]};RADIO[6]=[.5,1.655,-3.3,0];MOVEL[6]=()=>{};CORES[6]=['#f4f6f3','#bd8d5c','#e7ecea'];
 PORTA[6]=[{p:[-2.19,1.44,-6],d:[-.3,.9,-.22]},{p:[-2.28,1.44,-5],d:[-.3,.9,-.12]},{p:[2.19,1.44,-6],d:[.3,.9,-.22]},{p:[2.28,1.44,-5],d:[.3,.9,-.12]}];
 // <<< oceanica
 function monta(fora){const b=S.boat,K=meshKit(),m=casa(S).m[b];for(const k of PEQ){if(k==fora||!tem(S,k,SP))continue;const q=ponto(m[k]);com(K,q[0],q[1],q[2],q[3],()=>FORMA[k](K,0),1.12)}
  if(fora!='vara1'){const q=LUG[b].v[m.vara1];com(K,q[0],q[1],q[2],q[3],()=>FORMA.vara1(K),FB(b).porte>2?1.25:1)}if(fora!='radio'){const q=RADIO[b];com(K,q[0],q[1],q[2],q[3],()=>FORMA.radio(K))}
  MOVEL[b](K);const p=pSup(),d=SUP[b].d,l=Math.hypot(...d),P=t=>p.map((v,i)=>v+d[i]/l*t);K.tube(P(-.2),P(.02),.03,FB(b).remo?'#4c565c':'#c3ced2',2,9);K.tube(P(.0),P(.03),.036,'#26323c',0,9);K.box(p[0]-.02,p[1]-.16,p[2]-.12,p[0]+.05,p[1]-.02,p[2]-.03,FB(b).remo?'#7f4e2c':'#8fa0a8',FB(b).remo?1:2);
  // porções prontas: um pote ao lado da caixa
  if(casa(S).b){const c=LUG[b].c[m.caixa],x=c[0]-.03,z=c[1]-.27*paraCa();com(K,x,piso(B3[b],z)+.01,z,.3,()=>{FORMA.pote(K);for(let i=0;i<Math.min(6,casa(S).b);i++)com(K,Math.cos(i*1.05)*.028*(i?1:0),.03+(i>4?.012:0),Math.sin(i*1.05)*.028*(i?1:0),i*.9,()=>FORMA.naco(K))},1.1)}return new Float32Array(K.V)}
 // a corda por cima de cada caixa, presa em argolas no piso. q: quanto já foi passado (0 a 1)
 function cordas(q){const K=meshKit(),b=B_(),DM=[0,[.22,.31,.15],[.35,.43,.21],[.3,.63,.25],[.46,.14,.36]],l=[];for(const o of caixas()){const n=o.k=='balde'?recip(S):0,[w,h,p]=n?DM[n]:o.k=='caixa'?[.175,.215,.115]:[.125,.26,.125];l.push([o,w,h,p])}
  l.forEach(([o,w,h,p],i)=>{const u=cl(q*l.length-i,0,1);if(!u)return;com(K,o.x,piso(b,o.z)+.012,o.z,o.a,()=>{const X=w+.1,Z=p+.1,C=['#e8dcb8','#c84a3c'],fio=(L,q)=>{let r=L.reduce((s,a,j)=>j?s+V.len(V.sub(a,L[j-1])):0,0)*q;for(let j=1;j<L.length&&r>0;j++){const d=V.sub(L[j],L[j-1]),n=V.len(d),f=Math.min(1,r/n),m=Math.max(1,Math.round(n*f/.07));for(let s=0;s<m;s++)K.tube(V.add(L[j-1],d,f*s/m),V.add(L[j-1],d,f*(s+1)/m),.0095,C[(s+j)%3==0?1:0],0,5);r-=n}};
   for(const[x,z]of[[-X,0],[X,0],[0,-Z],[0,Z]])K.ring(x,.022,z,.022,.006,'#c3ced2',x?'x':'z');const e=.012;fio([[-X,.02,.0],[-w-e,h*.55,0],[-w*.8,h+e,0],[w*.8,h+e,0],[w+e,h*.55,0],[X,.02,0]],cl(u*2,0,1));fio([[0,.02,-Z],[0,h*.55,-p-e],[0,h+e*1.8,-p*.8],[0,h+e*1.8,p*.8],[0,h*.55,p+e],[0,.02,Z]],cl(u*2-1,0,1));if(u>=1){K.ring(-.02,h+e*2.4,.02,.022,.009,'#e8dcb8','y');K.ring(.022,h+e*2.4,-.014,.018,.009,'#c84a3c','y')}})});return new Float32Array(K.V)}
 // por dentro: forro, roda do leme, fogareiro, beliche e cortina
 function porDentro(){const K=meshKit(),q=CABINE[S.boat],[x0,y0,z0,x1,y1]=q.d,e=.03,g4=S.boat==4,y=g4?6.2:y0,zf=Math.max(z0,g4?-7.4:-9)+e,F=q.z-e,ma='#d8b98a',es='#8a5a34';
  cabine(K,x0+e,y,zf,x1-e,y1-e,F,ma,1,[...q.v,...(q.porta?[q.porta]:[])]);K.quad([x0+e,y+.01,zf],[x1-e,y+.01,zf],[x1-e,y+.01,F],[x0+e,y+.01,F],g4?'#51705f':'#8f623c',g4?4:1,[[0,x0],[0,x1],[4,x1],[4,x0]]);
  const w=g4?1.7:.45,X0=g4?-1.7:x0+e,a=q.v[0][1]-.13;K.box(X0,y,F-.4,w,a,F-.01,g4?'#8fa0a8':es,g4?4:1);K.box(X0,a,F-.44,w,a+.035,F-.01,g4?'#26323c':'#a5683c',g4?0:1);
  // roda do leme e bússola
  const[lx,ly,lz]=timao();K.tube([lx,ly,lz-.02],[lx,ly,F-.38],.035,'#ffcf4a',2,8);cil(K,lx-.42,a+.035,F-.2,.06,.07,.05,'#c08a3a',10,2);tampo(K,lx-.42,a+.088,F-.2,.062,'#e9f1f2');K.box(lx-.425,a+.089,F-.25,lx-.415,a+.092,F-.2,'#d8463a');
  // beliche atrás e fogareiro do lado
  const bx=g4?-2.6:-.1,bz=zf;K.box(x0+e,y,bz,bx,y+.42,bz+.75,es,1);K.box(x0+e,y+.42,bz+.02,bx,y+.52,bz+.73,'#3f6f8c');K.box(x0+e+.05,y+.52,bz+.08,x0+e+.42,y+.6,bz+.66,'#f4f1e6');K.box(x0+.9,y+.52,bz+.02,bx,y+.545,bz+.74,'#c84a3c');
  const sx=x1-e;K.box(sx-.5,y,F-1.75,sx,y+.86,F-1.1,'#c3ced2',3);K.box(sx-.5,y+.86,F-1.76,sx,y+.89,F-1.09,'#39454c');for(const z of[F-1.58,F-1.27]){K.ring(sx-.25,y+.9,z,.07,.008,'#20282e','y')}cil(K,sx-.25,y+.9,F-1.27,.07,.055,.13,'#c84a3c',10);K.ring(sx-.25,y+1.03,F-1.27,.05,.008,'#e9f1f2','y');
  // rádio de mesa, com o fone pendurado
  {const rx=X0+.35,ry=a+.035;K.box(rx-.13,ry,F-.27,rx+.13,ry+.11,F-.09,'#26323c');K.box(rx-.1,ry+.045,F-.275,rx+.01,ry+.09,F-.27,'#9fe0b0');for(const d of[.045,.09])K.tube([rx+d,ry+.065,F-.27],[rx+d,ry+.065,F-.295],.015,'#c3ced2',2,8);for(let i=0;i<4;i++)K.box(rx-.1+i*.03,ry+.015,F-.275,rx-.08+i*.03,ry+.03,F-.27,'#ffc02e');K.tube([rx+.1,ry+.11,F-.12],[rx+.1,ry+.42,F-.1],.006,'#20282e')}
  for(const v of q.v){const[p,r,s,t]=v;K.box(p-.03,t,F-.015,s+.03,t+.035,F+.0,es,g4?0:1);K.box(p-.05,r-.03,F-.07,s+.05,r,F,'#a5683c',1)}K.box(lx-.05,y1-.13,F-.9,lx+.05,y1-.04,F-.8,'#ffe6a0',7);return new Float32Array(K.V)}

 // ---------- Desenho em 3D (as duas imagens) ----------
 const nor=v=>{const l=Math.hypot(...v)||1;return v.map(k=>k/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],M={};
 // malha guardada na placa; só se refaz quando a chave muda, e a velha é apagada
 function malha(fer,k,ch,f){let o=M[k];if(o&&o.ch===ch)return o;const gl=FP.ctx.gl;if(o){gl.deleteVertexArray(o.v);gl.deleteBuffer(o.b)}const d=f();o=M[k]={v:fer.vao(d),n:d.length/12,ch};gl.bindVertexArray(o.v);gl.bindVertexArray(null);o.b=gl.getParameter(gl.ARRAY_BUFFER_BINDING);return o}
 const forma=(fer,k,ch='')=>malha(fer,'f'+k,ch,()=>{const K=meshKit();FORMA[k](K,1);return new Float32Array(K.V)});
 // valores por tempo, com chegada e saída macias: [[u, [...]], ...]
 const kf=(u,L)=>{if(u<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(u<=L[i][0]){const k=suave((u-L[i-1][0])/(L[i][0]-L[i-1][0]));return L[i][1].map((v,j)=>mi(L[i-1][1][j],v,k))}return L[L.length-1][1]};
 // ajudante de cena: w leva um ponto da vista (direita, cima, frente) para o mundo; g gira junto com a vista; h é o plano deitado, que não inclina com a cabeça
 function cena_(fer,U){const C=U.C,W_=(x,y,z)=>V.add(U.cp,mv(C,[x,y,z])),em=FP.W<FP.H,F={fer,U,W:W_,w:em?(x,y,z)=>W_(x*.72,y*1.12,z*1.4):W_,g:(y=0,p=0,r=0)=>fer.mul(C,fer.mul(fer.ry(y),fer.mul(fer.rx(p),fer.rz(r)))),
  pe(k,R,P,ch,e=1){fer.pinta(forma(fer,k,ch),e==1?R:R.map(v=>v*e),P)},
  // P: meio do que a mão segura; X: eixo do que ela segura; Y: da palma para os dedos (tudo na vista). s: 1 esquerda, -1 direita. cot: cotovelo
  mao(P,X,Y,s,w,h,cot){const lv=S.gear.luvas?1:0,m=malha(fer,'m'+w+h,lv,()=>NAMAO.malhaMao(w,h,lv)),x=nor(mv(C,X)),y0=mv(C,Y),k=V.dot(x,y0),y=nor(V.add(y0,x,-k)),z=cruz(x,y).map(v=>v*s),R=[...x,...y,...z];P=V.add(P,y,-h);fer.pinta(m,R,P);const pu=V.add(P,y,-.078),v=V.sub(pu,F.w(...cot)),l=Math.hypot(...v)||1,a=v.map(q=>q/l),bx=nor(cruz(a,[C[6],C[7],C[8]])),bz=cruz(bx,a);fer.pinta(malha(fer,'braco','',()=>NAMAO.malhaBraco()),[...bx,...a.map(q=>q*l),...bz],pu)},
  fio(a,b,r=1){const v=V.sub(b,a),l=Math.hypot(...v)||1,y=v.map(q=>q/l),x=nor(cruz(y,[.3,.2,1])),z=cruz(x,y);fer.pinta(malha(fer,'fio','',()=>{const K=meshKit();K.tube([0,0,0],[0,1,0],.0022,'#e8efe8',0,4);return new Float32Array(K.V)}),[...x.map(q=>q*r),...y.map(q=>q*l),...z.map(q=>q*r)],a)}};return F}
 const vapor=(P,o)=>NEVOA.sopra(P[0]+OFF.x,P[1],P[2]+OFF.z,{r:.007,dr:.022,d:1,a:.13,c:[.93,.96,.98],vy:.12,g:-.03,ar:.15,...o});
 const daqui=(p,U)=>mt3(U.C,V.sub(FP.casco(p),U.cp)),mt3=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
 // Na tela em pé tudo fica mais perto do meio e mais longe dos olhos (w); W é a medida crua.
 // Cada ritual: d(F, u, r) desenha com u de 0 a 1; duas: precisa das duas mãos (a vara desce); some: coisa que sai do lugar; sons: [quando, o quê]
 // o dia vem do relógio do mundo e a hora, do sol: o do mundo começa em 0 com o sol às 7h30, e o sol anda mais devagar durante um encontro
 const ouve=(i=fala(S))=>{const c=casa(S),a=CLIMA.agora||0;SND.radio(.5);c.r.push({i,h:+Math.max(0,24*Math.round((a-S.hour)/24)+S.hour).toFixed(2)});if(c.r.length>20)c.r.shift();diz(FALAS[i])};
 const CENA={
  cafe:{some:'caneca',sons:[[.03,()=>SND.grab()],[.08,()=>SND.agua(.18)],[.44,()=>SND.lambe(.5)],[.72,()=>SND.lambe(.5)],[.97,()=>SND.toc(.15)]],
   anda(r,dt){if((r.vp=(r.vp||0)-dt)<0&&r.P&&r.u>.12&&r.u<.94&&r.lg>.38){r.vp=.13;vapor(r.P)}},
   d(F,u,r){const[x,y,z,p]=kf(u,[[0,[-.34,-.52,.5,0]],[.16,[-.17,-.185,.45,0]],[.32,[-.16,-.175,.43,0]],[.43,[-.045,-.115,.235,-.62]],[.52,[-.045,-.11,.235,-.85]],[.6,[-.15,-.17,.42,0]],[.7,[-.045,-.115,.235,-.8]],[.78,[-.045,-.11,.235,-1]],[.87,[-.16,-.18,.44,0]],[1,[-.34,-.55,.5,0]]]),R=F.g(.5,-p,0),P=F.w(x,y,z);r.lg=z;r.P=V.add(P,mv(R,[0,.085,0]));F.pe('caneca',R,P);const up=mt3(F.U.C,[R[3],R[4],R[5]]);F.mao(V.add(P,mv(R,[0,.04,0])),up,[1,0,.25],1,.04,.04,[-.42,-.5,.18])}},
  radio:{some:'radio',sons:[[.12,()=>SND.click()],[.42,r=>r.o.eq?r.o.eq():ouve()]],
   d(F,u){const[x,y,z,g_]=kf(u,[[0,[-.32,-.58,.5,.5]],[.26,[-.17,-.2,.42,.15]],[.8,[-.165,-.19,.41,.12]],[1,[-.32,-.6,.5,.4]]]),R=F.g(g_,.2,.06),P=F.w(x,y,z);F.pe('radio',R,P);F.mao(V.add(P,mv(R,[0,.035,0])),mt3(F.U.C,[R[3],R[4],R[5]]),[1,-.05,.3],1,.02,.034,[-.4,-.52,.16])}},
  vidro:{duas:1,sons:[[.1,()=>SND.raspa()],[.34,()=>SND.raspa()],[.6,()=>SND.raspa()],[.82,()=>SND.raspa()]],
   anda(r){if(r.o.v&&r.u>.1&&r.u<.9){const[x,y]=pano_(r.o.v,r.u);limpa(r.o.v,x,y)}},
   d(F,u,r){if(!r.o.v)return;const[x,y]=pano_(r.o.v,u),q=[x,y,CABINE[S.boat].z-.06],sai=kf(u,[[0,[1]],[.1,[0]],[.9,[0]],[1,[1]]])[0],A=FP.casco(q),B=F.w(.3,-.6,.3),P=A.map((v,i)=>mi(v,B[i],sai));F.fer.pinta(forma(F.fer,'pano'),F.fer.Rb,P);F.mao(V.add(P,mv(F.U.C,[0,-.01,-.03])),[-1,.12,0],[.1,1,.1],1,.018,.045,[.38,-.5,.12])}},
  monta:{duas:1,sons:[[.12,()=>SND.madeira(.25)],[.33,()=>SND.dente(.7)],[.42,()=>SND.freio(3)],[.5,()=>SND.freio(4)],[.58,()=>SND.freio(4)],[.66,()=>SND.freio(3)],[.86,()=>SND.dente(.3)]],
   d(F,u){const A=nor([.34,.46,.72]),wA=mv(F.U.C,A),X=nor(cruz(wA,mv(F.U.C,[0,0,1]))),Z=cruz(X,wA),R=[...X,...wA,...Z],[bx,by,bz]=kf(u,[[0,[-.2,-.7,.5]],[.12,[-.12,-.1,.56]],[.9,[-.12,-.1,.56]],[1,[-.02,-.75,.5]]]),P=F.w(bx,by,bz),gap=kf(u,[[0,[.5]],[.14,[.3]],[.32,[0]]])[0],gi=kf(u,[[.32,[0]],[.4,[1.1]]])[0],up=t=>V.add(P,wA,t),R2=F.fer.mul(R,F.fer.ry(gi)),J=up(.48+gap),co=TRALHA.cor(),ch=co.v+'/'+co.l;
    F.pe('cabo_',R,P,ch);F.pe('ponta_',R2,J,co.v);F.mao(up(-.2),A,[.9,-.3,.35],1,.018,.018,[-.42,-.5,.16]);
    const s=cl((u-.42)/.26,0,1),n=V.add(P,Z,-.045);if(s>0)F.fio(V.add(n,wA,-.1),V.add(V.add(n,wA,.3+.62*s),Z,.03*s),.8);
    if(u<.44){const q=V.add(J,wA,.1);F.mao(q,A,[-.9,-.2,.35],-1,.012,.014,[.46,-.5,.2])}else{const[x,y,z]=kf(u,[[.44,[.17,.02,.62]],[.68,[.24,.2,.72]],[.76,[.12,-.09,.44]],[.92,[.12,-.09,.44]],[1,[.4,-.6,.4]]]),q=F.w(x,y,z);F.mao(q,[0,0,1],[-.6,.8,.1],-1,.008,.01,[.45,-.5,.2]);if(u>.7){F.pe('isca_',F.g(0,0,0),V.add(q,mv(F.U.C,[-.004,-.012,-.004])),S.bait,1.5);F.fio(V.add(q,mv(F.U.C,[0,.0,0])),up(.62),.8)}}}},
  isca:{duas:1,sons:[1,2,3,4,5,6].map(i=>[.16+i*.105,()=>SND.toc(.25)]),
   d(F,u,r){const B=F.w(...kf(u,[[0,[0,-.8,.6]],[.12,[0,-.17,.6]],[.9,[0,-.17,.6]],[1,[0,-.85,.6]]])),R=F.g(0,.8,0),L=(x,y,z)=>V.add(B,mv(R,[x,y,z])),n=cl(Math.floor((u-.16)/.105),0,6);F.pe('tabua',R,B,S.bait);for(let i=0;i<n;i++)F.pe('naco',R,L(.035+(i%3)*.05,0,(i<3?.045:-.045)),S.bait);
    const f=((u-.16)/.105)%1,t=u<.16||n>=6?.07:.012+.075*Math.abs(Math.cos(f*PI)),kx=-.035-n*.022,Rk=F.fer.mul(R,F.fer.mul(F.fer.ry(-PI/2),F.fer.rz(-.12))),pk=L(kx,t,-.05);F.pe('faca',Rk,pk);F.mao(V.add(pk,mv(Rk,[-.055,0,0])),[.1,.2,1],[.12,-1,.1],-1,.011,.013,[.34,-.42,.12]);F.mao(L(-.165,.012,-.01),[.2,.1,1],[.5,-.85,.1],1,.02,.012,[-.42,-.45,.16])}},
  foto:{duas:1,sons:[[.1,()=>SND.grab()],[.45,()=>SND.click()],[.62,()=>{SND.dente(1);SND.click();guardaFoto();if(S.clarao>.5)pano('#ffffff',.6,.35);else pano('#0d2a36',.5,.18)}]],
   d(F,u){const[y,p]=kf(u,[[0,[-.75,.5]],[.3,[.05,0]],[.74,[.05,0]],[1,[-.8,.5]]]),R=F.g(0,p,0),P=F.w(0,y,.36),L=(a,b,c)=>V.add(P,mv(R,[a,b,c]));F.pe('camera',R,P);F.mao(L(-.185,-.02,0),[0,1,0],[1,0,.35],1,.024,.03,[-.44,-.52,.14]);F.mao(L(.185,-.02,0),[0,1,0],[-1,0,.35],-1,.024,.03,[.44,-.52,.14])}},
  cozinha:{duas:1,sons:[[.12,()=>SND.click()],[.2,()=>SND.agua(.3)],[.52,()=>SND.tapa(.12)],[.95,()=>SND.toc(.3)]],
   anda(r,dt){if(r.u>.18&&r.u<.92){SND.laco('frita',.9);if((r.vp=(r.vp||0)-dt)<0&&r.P){r.vp=.12;vapor(V.add(r.P,[rnd(-.07,.07),.02,rnd(-.07,.07)]),{r:.009,dr:.04,d:1.2,a:.13})}}},
   d(F,u,r){const B=F.w(...kf(u,[[0,[0,-.9,.62]],[.14,[-.03,-.15,.62]],[.92,[-.03,-.15,.62]],[1,[0,-.95,.62]]])),R=F.g(0,.75,0),L=(x,y,z)=>V.add(B,mv(R,[x,y,z]));r.P=L(0,.03,0);F.pe('chapa',R,B);const v=cl((u-.48)/.1,0,1),fr=kf(u,[[.14,[.26]],[.2,[.012]],[1,[.012]]])[0],id=r.o.f.id,esp=u>.55?1:0;
    const fm=malha(F.fer,'frito',id+esp,()=>{const K=meshKit(),s=sprite(SP[id],24,false)[0].cv,c=mk(s.width,s.height),g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=esp?'rgba(150,84,24,.5)':'rgba(190,130,60,.18)';g.fillRect(0,0,s.width,s.height);const px=.21/Math.max(s.width,s.height);pinta2(K,c,px,-s.width*px/2,s.height*px/2,0,1);return new Float32Array(K.V)});
    F.fer.pinta(fm,F.fer.mul(R,F.fer.mul(F.fer.ry(.5),F.fer.rx(PI/2+v*PI))),L(0,fr+Math.sin(v*PI)*.12,0));F.mao(L(.235,.036,0),[1,.1,0],[0,.9,.3],-1,.012,.013,[.46,-.5,.12]);
    if(u>.24&&u<.44){const t=(u-.24)/.2;F.mao(L(-.05,.17,0),[0,.3,1],[.5,-.8,0],1,.012,.012,[-.42,-.42,.16]);if((r.li=(r.li||0)+1)%3==0)NEVOA.sopra(...(p=>[p[0]+OFF.x,p[1],p[2]+OFF.z])(L(-.03+rnd(-.03,.03),.13,rnd(-.03,.03))),{r:.006,dr:0,d:.3,a:.9,c:[.95,.97,.9],g:2.5,ar:0})}}},
  arruma:{d(F,u,r){const k=r.o.k,a=daqui(r.o.de,F.U),b=daqui(r.o.para_,F.U),h=[-.15,-.17,.42],p=u<.35?kf(u,[[0,a],[.35,h]]):kf(u,[[.35,h],[.62,h],[1,b]]),P=F.W(...p),R=F.g(mi(0,2*PI,suave(cl((u-.3)/.36,0,1))),0,0),z=1.12;F.pe(k,k=='vara1'?F.fer.mul(F.g(),F.fer.ry(1.2)):R,P,k=='foto'?fotoP(S):k=='caneca'?0:'',z);if(p[2]<.8){const q=V.add(P,mv(F.U.C,[0,.01,0]));F.mao(q,[0,1,0],[1,0,.3],1,.03,.03,[-.42,-.5,.18])}},sons:[[.05,()=>SND.grab()],[.95,()=>SND.toc(.3)]]},
  ajuda:{sons:[[.1,()=>SND.click()]]},
  prende:{sons:[[.05,()=>SND.grab()],[.3,()=>SND.raspa()],[.55,()=>SND.raspa()],[.8,()=>SND.raspa()],[.97,()=>SND.oco?SND.oco(.2):0]],
   anda(r){if(r.o.v)r.o.de.forEach(([o,x,z,a])=>{const k=suave(cl(r.u/.3,0,1));o.x=mi(x,o.x0,k);o.z=mi(z,o.z0,k);o.a=mi(a,o.a0??a,k)})},
   d(F,u,r){const q=r.o.v?u:1-u,o=LOOSE.list[q>.5?1:0]||LOOSE.list[0],t=[-.2+Math.sin(u*26)*.03,-.24+Math.cos(u*13)*.04,.5],P=F.w(...(u<.12?[-.3,-.6,.5]:u>.93?[-.3,-.6,.5]:t)),A=FP.casco([o.x,piso(B_(),o.z)+.3,o.z]);if(u>.12&&u<.93)F.fio(P,A,3.4);F.mao(P,[.3,.25,1],[.7,-.5,.3],1,.012,.013,[-.42,-.5,.14])}}};
 const FIM={cozinha(r){const i=S.balde.indexOf(r.o.f);if(i>=0)BALDE.tira(S,i)},isca(){casa(S).b=6},ajuda(r){casa(S).tr=r.o.tr},prende(r){const c=casa(S);c.p=r.o.v;solto();if(c.p)caixas().forEach(o=>o.fixo=o.fixo||2)},arruma(r){r.o.faz()}};
 const solto=()=>{for(const o of LOOSE.list)if(o.fixo==2)delete o.fixo};
 function desenha(fer,U){confereBarco();if(G.remoto)return;const b=S.boat,Rb=fer.Rb,o=FP.casco([0,0,0]),c=casa(S),r=R&&CENA[R.k],q=CABINE[b],en=q&&B_().eye[2]+D[2]<q.z&&!capa_,fora=r&&r.d?r.some||(R.k=='arruma'?R.o.k:''):'',luz=en?{lit:U.lit.map((v,i)=>v*[.62,.6,.56][i]+sky.night*[.36,.24,.12][i]*(S.lampOff?.1:1)*(typeof NOITE=='undefined'?1:NOITE.janela)),sunI:U.sunI*.25}:{};// dentro da cabine: sombra de dia, lâmpada de noite
  if(!M.fixos||monta.t--<=0||monta.b!=b||monta.f!=fora){monta.t=20;monta.b=b;monta.f=fora;monta.ch=b+fora+c.b+fotoP(S)+PEQ.map(k=>tem(S,k,SP)?1:0).join('')+TODAS.map(k=>c.m[b][k]).join()+(covoDe()?1:0)}
  fer.pinta(malha(fer,'fixos',monta.ch,()=>monta(fora)),Rb,o);
  const pr=R&&R.k=='prende'?Math.round((R.o.v?R.u:1-R.u)*16)/16:c.p?1:0;if(pr>0)fer.pinta(malha(fer,'cordas',b+'/'+pr+caixas().map(o=>o.x.toFixed(2)+o.z.toFixed(2)).join()+recip(S),()=>cordas(pr)),Rb,o);
  if(q){const d=q.porta;if(en||porta>0||mov&&mov.porta){fer.pinta(malha(fer,'dentro',b,porDentro),Rb,o,luz);fer.pinta(forma(fer,'timao'),fer.mul(Rb,fer.rz(-LEME.L.roda)),FP.casco(timao()),luz)}
   if(d)fer.pinta(forma(fer,'folha'),fer.mul(Rb,fer.ry(-suave(porta)*1.75)),FP.casco([d[2],d[1],q.z-.01]),luz);
   if(!en)fer.pinta(malha(fer,'vidros',b,()=>{const K=meshKit();for(const v of q.v)K.win(v[0],v[1],v[2],v[3],q.z+.005);return new Float32Array(K.V)}),Rb,o)}
  // comando aberto: a roda fica à vista e gira com o leme
  for(const p of POSTOS[b])if(p.timao)fer.pinta(forma(fer,'volante'),fer.mul(Rb,fer.mul(fer.rx(.75),fer.rz(-LEME.L.roda))),FP.casco(p.timao));
  if(aj&&AJ[b]){const an=!!aj.l,ab=!an&&c.tr=='rede'&&!ALTO[b],oi=aj.oi>.3&&!an,ro=!an&&naRoda>0&&aj.vai=='leme',k=ro?'roda':oi?'oi':ab?'curvo':'pe',y=solo(aj.z)+.01+(an?Math.abs(Math.sin(aj.t*4.2))*.03:Math.sin(aj.b*1.7)*.004);if(aj.mk>0||aj.ol>.02){const u=Math.round(suave(aj.mk)*10)/10,n=PESC(u),s=Math.sin(aj.a),c=Math.cos(aj.a),t=aj.mk*Math.sin(aj.b*19)*.004/* treme */,A=fer.mul(Rb,fer.ry(aj.a));fer.pinta(malha(fer,'medo'+u,'',()=>pessoa(0,0,u)),A,FP.casco([aj.x+t,y,aj.z]));fer.pinta(malha(fer,'rosto','',cabeca),fer.mul(A,fer.rx(-aj.ol)),FP.casco([aj.x+t+s*n[1],y+n[0],aj.z+c*n[1]]))}
   else fer.pinta(malha(fer,'gente'+k,'',()=>pessoa(ab,ro?2:oi)),fer.mul(Rb,fer.mul(fer.ry(aj.a),fer.rx(ab?Math.sin(aj.b*2.6)*.05:0))),FP.casco([aj.x,y,aj.z]))}
  // >>> tralha: as varas prontas nos suportes (PORTA)
  {const u=TRALHA.desce(),l=PESCA.on?TRALHA.portas().map(i=>S.conj[i]):[];if(u>baixa)baixa=u;if(l.some(c=>c))fer.pinta(malha(fer,'portas',b+l.map(c=>c?c.v+'/'+c.l:'-').join(),()=>varasDe(l,b)),Rb,o)}   // no meio da troca a vara da mão desce e some da vista
  // <<< tralha
  // malha(fer,nome,chave,faz) guarda a malha e refaz quando a chave muda
  // >>> corrico: a vara de corrico no suporte. A linha e a isca são de CORRICO.desenha
  // <<< corrico
  if(r&&r.d)r.d(cena_(en?{...fer,pinta:(a,m,p,x)=>fer.pinta(a,m,p,{...luz,...x})}:fer,U),R.u,R);
  if(en&&vap)vidros(fer,U,Rb,o)}
 // o embaçado: três forças, cada uma com a sua transparência
 const FOG=[[.12,.42,.34],[.42,.72,.62],[.72,9,.86]];
 function vidros(fer,U,Rb,o){const gl=FP.ctx.gl,ag=performance.now();if(!M.fog0||vap.muda&&ag-(vap.q||0)>130){vap.q=ag;vap.muda=0;FOG.forEach(([a,b],i)=>{const K=meshKit(),z=CABINE[S.boat].z-.012;for(const v of vap)for(let y=0;y<v.h;y++)for(let x=0;x<v.w;){const s=v.c[y*v.w+x]>=a&&v.c[y*v.w+x]<b;let n=1;while(x+n<v.w&&(v.c[y*v.w+x+n]>=a&&v.c[y*v.w+x+n]<b)==s)n++;if(s){const X=v.a+x*v.cw,Y=v.b+y*v.ch;K.quad([X,Y,z],[X+n*v.cw,Y,z],[X+n*v.cw,Y+v.ch,z],[X,Y+v.ch,z],'#dfeaec')}x+=n}malha(fer,'fog'+i,(vap.n=(vap.n||0)+1),()=>new Float32Array(K.V.length?K.V:36))})}
  gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.depthMask(false);FOG.forEach(([,,a],i)=>{gl.blendColor(0,0,0,a);fer.pinta(M['fog'+i],Rb,o,{sunI:0})});gl.depthMask(true);gl.disable(gl.BLEND)}

 // ---------- Alvos do E ----------
 const ACT={badianta:()=>'Adiantar',bcafe:()=>'Tomar um café',blem:()=>'Suas lembranças',bradio:()=>'Ligar o rádio',bsup:()=>quer?'Pegar a vara':'Pôr a vara no suporte',bposto:f=>postoDe(f.o.i).porta||postoDe(posto).sai?((h,n)=>(h>.9?'Subir para ':h<-.9?'Descer para ':'Ir para ')+n)(altura(postoDe(f.o.i))-altura(postoDe(posto)),postoDe(f.o.i).n):f.o.i?postoDe(f.o.i).dentro?'Entrar n'+postoDe(f.o.i).n:'Ir para '+postoDe(f.o.i).n:postoDe(posto).dentro?'Sair para '+postoDe(0).n:'Voltar para '+postoDe(0).n,bvidro:()=>'Limpar o vidro',bajuda:()=>'Pedir ajuda',bcama:()=>'Deitar',bfogo:()=>'Cozinhar',bprende:()=>casa(S).p?'Soltar as caixas':'Prender as caixas'};
 // tipo novo: ACT.bvara=f=>'Pegar a vara'. Com nome aqui quem responde é usa(f), logo abaixo
 // >>> tralha: nomes do E
 ACT.bvara=f=>'Trocar para '+(S.conj[f.o.i]?TRALHA.curto(S.conj[f.o.i]):'outra vara');
 // <<< tralha
 // e o que ele faz entra em usa(f), no canteiro de mesmo nome
 // >>> corrico: nomes do E
 ACT.bcorrico=()=>CORRICO.texto()||'Recolher linhas';   // a mesma palavra com ou sem peixe: quem diz é a vara
 ACT.basas=()=>CORRICO.asas&&CORRICO.asas.q?'Fechar as varas laterais':'Abrir as varas laterais';   // da ponte, olhando o pé de uma delas
 // <<< corrico
 // a proa da lancha oceânica fica do outro lado da casa: dali não se alcança nada do que está na popa
 const naProa=()=>{const p=postoDe(posto);return !!p&&p.y!==undefined&&!p.dentro};
 const calmo=()=>MAR.total()<.5&&NAV.vel<.6,AG=/^b(cafe|radio|sup|posto|vidro|ajuda|prende)$/,marca=k=>G.st=='sink'&&AG.test(k)&&!(PESCA.podeSoltar&&PESCA.podeSoltar()),foco=()=>R&&!R.novo&&!G.modal&&(G.touch||G.cel)?{k:'badianta',x:FP.W/2,y:FP.H*.66}:null,tapado=k=>!!R||!!mov||dentro()&&!ACT[k]&&k!='leme'&&k!='vara'||naProa()&&/^(caixa|balde|covo|hidrofone|sonar|leme|lampiao|b(?!posto).*)$/.test(k);
 // de dentro, o que voa, a linha e a chuva só aparecem pelo vidro
 // no comando aberto, entre a beira do teto e a do resguardo: cada uma dá a volta na pessoa, e o que fica do lado de cá dela tapa. O trecho atrás dos olhos segue reto para fora da tela
 function vao(g,proj,V){g.save();V.forEach((L,lado)=>{const A=[...L,...[...L].reverse().map(p=>[-p[0],p[1],p[2]])],q=[];A.forEach((p,i)=>{const r=A[(i+1)%A.length],n=Math.ceil(Math.hypot(r[0]-p[0],r[2]-p[2])/.25)||1;for(let k=0;k<n;k++)q.push(proj(FP.casco(p.map((v,j)=>v+(r[j]-v)*k/n))))});const n=q.length,a=q.findIndex((p,i)=>p&&!q[(i+n-1)%n]);let P=q;if(!q.some(p=>p))return;if(a>=0){P=[];for(let i=a;q[i%n]&&i<a+n;i++)P.push(q[i%n]);if(P.length<2)return;const fim=(p,r)=>{const k=2e4/(Math.hypot(p[0]-r[0],p[1]-r[1])||1);return[p[0]+(p[0]-r[0])*k,p[1]+(p[1]-r[1])*k]},i=fim(P[0],P[1]),f=fim(P[P.length-1],P[P.length-2]),y=lado?6e4:-6e4;P=[[i[0],y],i,...P,f,[f[0],y]]}g.beginPath();g.rect(-99,-99,4e3,4e3);P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip('evenodd')});return true}
 function janela(g,proj){if(!dentro())return false;const a=postoDe(posto).vao;if(a)return vao(g,proj,a);if(!CABINE[S.boat])return false;g.save();g.beginPath();for(const[a,b,c,d]of CABINE[S.boat].v){const z=CABINE[S.boat].z,p=[[a,b],[c,b],[c,d],[a,d]].map(q=>proj(FP.casco([q[0],q[1],z])));if(p.every(q=>q))p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))}g.clip();return true}
 function alvos(){const L=[];if(!['idle','sink','corrico'].includes(G.st)||R||mov||G.remoto||NAV.remo&&!dentro()||NAMAO.on)return L;const b=S.boat,c=casa(S),q=(k,p,o,r=12)=>(G.st!='corrico'||/^b(posto|corrico|vidro|asas)$/.test(k))&&L.push([k,FP.casco(p),o,r]),en=dentro(),P=postoDe(posto),z0=CABINE[b]?CABINE[b].z:-99;
  const J=en?i=>LUG[b].p[i][2]<z0:i=>LUG[b].p[i][2]>=z0;for(const k of PEQ){const i=c.m[b][k];if(!J(i)||!tem(S,k,SP))continue;const p=ponto(i);q(k=='caneca'?'bcafe':'blem',[p[0],p[1]+.06,p[2]],k,k=='caneca'?16:10)}
  // posto aberto, sem cabine: sair, e subir para o que só se alcança dali. A roda é de LEME.alvos
  if(en&&!CABINE[b]){if(NAV.remo)return[];L.length=0;const d=POSTOS[b].findIndex(p=>p.id==P.de);q('bposto',P.sai,{i:Math.max(0,d)},24);POSTOS[b].forEach((p,i)=>{if(p.de==P.id)q('bposto',p.porta,{i},24)});if(AJ[b]&&aj&&!aj.l&&ALTO[b]&&P.y==ALTO[b].y)q('bajuda',[aj.x,ALTO[b].y+1.15,aj.z],0,22);if(CORRICO.asas&&P.timao&&!P.de)for(const e of[-1,1])q('basas',CORRICO.naAsa(e,.03),0,20);return L}
  if(en){const w=CABINE[b],g4=b==4,F=w.z,y=g4?6.2:1.5,sx=w.d[3],nv=()=>{if(vap){const v=vap[vidroDe()];if(fosco(v)>.14)q('bvidro',[v.a+v.w*v.cw/2,v.b+v.h*v.ch/2,F],v,40)}};if(NAV.remo){L.length=0;nv();return L}q('bposto',w.porta?[(w.porta[0]+w.porta[2])/2,2.55,F]:[3.2,7.3,F-1.6],{i:0},24);nv();q('bcama',[w.d[0]+.8,y+.5,(g4?-7.4:-6.6)+.5],0,30);q('bfogo',[sx-.28,y+.95,F-1.45],0,26);q('bradio',[(g4?-1.7:w.d[0])+.35,w.v[0][1]-.04,F-.2],0,16);return L}
  const r=RADIO[b];q('bradio',[r[0],r[1]+.07,r[2]],0);q('bsup',pSup(),0,12);if(calmo()&&G.st=='idle'){const i=LUG[b].c[c.m[b].caixa];q('bprende',[i[0],piso(B_(),i[1]-.26*paraCa())+.02,i[1]-.3*paraCa()],0,18)}
  if(AJ[b]&&aj&&!aj.l)q('bajuda',[aj.x,solo(aj.z)+1.15,aj.z],0,22);
  // >>> tralha: a vara pronta no suporte
  if(G.st=='idle'&&PESCA.on)TRALHA.portas().forEach((i,k)=>{if(i>=0&&PORTA[b][k])for(let u=0;u<1;u+=.15)q('bvara',noSup(PORTA[b][k],u),{i},16)});   // comprida: vale olhar para qualquer ponto do primeiro metro
  // <<< tralha
  // q(tipo,[x,y,z] no barco,o,raio). O tipo precisa de um nome em ACT, aqui ou em jogo.js
  // >>> corrico: a vara com a linha atrás do barco. alvos() só trabalha em idle e sink: abra para corrico na primeira linha
  if(G.st=='corrico')for(const l of CORRICO.linhas)if(l.f3)for(const p of l.f3.slice(0,4))q('bcorrico',p,{},18);
  // <<< corrico
  POSTOS[b].forEach((p,i)=>{if(i==posto||p.de)return;if(!i&&P.sai){q('bposto',P.sai,{i},22);return}if(!i&&FB(b).vira){q('bposto',[P.p[0]*.55,altura(P)+.05,P.p[1]-.5],{i},16);return}if(i&&P.y!==undefined)return;if(p.porta){if(!posto||p.p[1]<0)q('bposto',p.porta,{i},22);return}if(!i){const f=FB(b).porte>2?.75:.6,s=P.id=='popa'?-1:1;q('bposto',[P.p[0]*.9,altura(P)+.05,P.p[1]+(s>0?-.05:0)+f*(s>0?1:1)],{i:0},16);return}if(posto&&!p.dentro&&p.p[1]*P.p[1]<0)return;const po=CABINE[b]?.porta;q('bposto',p.dentro?po?[(po[0]+po[2])/2,2.55,z0]:[2.1,6.2,z0]:[p.p[0],altura(p)+.03,p.p[1]],{i},p.dentro?26:15)});return L}
 function usa(f){const k=f&&f.k;if(!k||!ACT[k])return false;
  // >>> tralha: troca pela que está no suporte
  if(k=='bvara'){TRALHA.veste(f.o.i);return true}
  // <<< tralha
  // f.o: o que alvos() deu
  // >>> corrico: if(k=='bcorrico'){...;return true}
  if(k=='bcorrico'){CORRICO.usa();return true}
  if(k=='basas'){asas();return true}
  // <<< corrico
  if(k=='bcafe')comeca('cafe');else if(k=='blem')abre('coisas',f.o);else if(k=='bradio')comeca('radio');else if(k=='bsup')comeca('suporte');else if(k=='bposto')vai(f.o.i);else if(k=='bvidro')comeca('vidro',{v:f.o});else if(k=='bajuda')abre('ajuda');else if(k=='bcama')abre('sono');else if(k=='bfogo')abre('cozinha');else if(k=='bprende')conves();return true}
 const asas=()=>{const a=CORRICO.asas;if(!a)return false;const x=!a.q;if(CORRICO.abre(x)){SND.dente(.4);return true}SND.toc(.2);return false};
 function conves(){const v=casa(S).p?0:1;return comeca('prende',{v,antes(){const c=LUG[S.boat].c[casa(S).m[S.boat].caixa];R.o.de=caixas().map(o=>[o,o.x,o.z,o.a]);if(v)for(const o of caixas()){o.fixo=o.fixo||2;o.vx=o.vz=0;if(o.k=='caixa')o.a0=c[2]}},para(){if(v)solto()}})}

 // ---------- Foto do lugar: guarda números e desenha de novo ----------
 function guardaFoto(){const c=casa(S),L=FP.look;c.f.push({m:MARGEM.on?1:0,e:S.env,b:S.boat,x:Math.round(OFF.x),z:Math.round(OFF.z),a:+(L.y+FP.st.yaw).toFixed(3),h:+S.hour.toFixed(2),t:+S.moon.toFixed(2),c:+sky.c.toFixed(2),r:+sky.r.toFixed(2),n:MARGEM.on?MARGEM.nome():S.env?E.n:SPOTS[S.spot].n});if(c.f.length>12)c.f.shift()}
 function desenhaFoto(f,w=300,h=188){const c=mk(w,h),g=c.getContext('2d'),P=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)))},ho=Math.round(h*.52),fl=w/2/.46,Rn=rng(Math.abs(f.h*977+f.a*131+f.x*7|0)+3),ev=ENVS[f.e];
  let i=0;while(i<KF.length-2&&KF[i+1][0]<=f.h)i++;const A=KF[i],Z=KF[i+1],t=(f.h-A[0])/(Z[0]-A[0]),ci=v=>mix(v,'#9aa6ac',cl(f.c-.35,0,1)*.9),top=ci(mix(A[1],Z[1],t)),bot=ci(mix(A[2],Z[2],t)),lit=mix(A[3],Z[3],t),L=hex(lit).map(v=>v/255),sh=k=>'#'+hex(k).map((v,j)=>Math.round(v*L[j]).toString(16).padStart(2,'0')).join('');
  for(let y=0;y<ho;y+=2)P(0,y,w,2,mix(top,bot,Math.pow(y/ho,1.6)));const no=f.h<5.4||f.h>19.4;if(no)for(let k=0;k<46*(1-f.c);k++)P(Rn()*w,Rn()*ho*.85,1,1,k%5?'#8f9ccf':'#ffffff');
  const nabaia=f.m&&ev.id=='baia'&&typeof BAIA!='undefined'&&BAIA.pronto,astro=(q,a0,a1,m,r,k)=>{if(q<0||q>1)return null;const el=Math.sin(q*PI)*m,az=a0+(a1-a0)*q-f.a,d=Math.atan2(Math.sin(az),Math.cos(az));if(Math.abs(d)>1)return null;const x=w/2+Math.tan(d)*fl,y=ho-Math.tan(el)*fl;for(let j=-r;j<=r;j++){const e=Math.sqrt(r*r-j*j);P(x-e,y+j,e*2,1,k)}return x},J=nabaia?[1.65,-1.65,.98]:[-.85,.75,.95],mh=(f.h-f.t*24/29.53+48)%24,sx=f.c<.8?astro((f.h-5.4)/13.2,...J,5,f.h<7||f.h>17?'#ffd28a':'#fff6d8'):null,lx=f.c<.8&&no?astro((mh-5.4)/13.2,...(nabaia?[1.6,-1.6,.85]:[.8,-.6,.8]),4,'#eef2ff'):null;
  for(let k=0;k<f.c*16;k++){const x=Rn()*w,y=Rn()*ho*.6,a=14+Rn()*40;P(x-a/2,y,a,2,mix(bot,lit,.35));P(x-a/3,y-2,a*.6,2,mix(bot,lit,.6))}
  // a terra: mar adentro ao longo de cada coluna, do mais longe para o mais perto
  if(nabaia){const cor={[BAIA.MATA]:['#2f7a48','#24603a'],[BAIA.MANGUE]:['#3f7f3c','#2f6a34'],[BAIA.CIDADE]:['#d8c8ae','#b98a6a'],[BAIA.PORTO]:['#9aa2a8','#a8705a'],[BAIA.AREIA]:['#e6d3a0','#cdb883'],[BAIA.ROCHA]:['#8a8478','#6f6a60']},alt={[BAIA.MANGUE]:5,[BAIA.MATA]:7,[BAIA.CIDADE]:8,[BAIA.PORTO]:14};
   for(let x=0;x<w;x++){const a=f.a+Math.atan((x-w/2)/fl),s=Math.sin(a),q=Math.cos(a);for(let r=4200;r>8;r/=1.09){const X=f.x+s*r,Z2=f.z+q*r;if(BAIA.dist(X,Z2)>0)continue;const k=BAIA.tipo(X,Z2),n=h01(Math.floor(X/9)*3.1+Math.floor(Z2/9)*7.7),up=BAIA.topo(X,Z2)+(alt[k]||1)*(.45+.55*n),y=up/r*fl;if(y<.6)continue;const co=cor[k]||cor[BAIA.MATA];P(x,ho-y,1,y+1,mix(sh(co[n>.55?1:0]),bot,cl(r/3600,.04,.72)));if(no&&(k==BAIA.CIDADE||k==BAIA.PORTO)&&y>2&&Rn()<.1)P(x,ho-y*(.3+Rn()*.5),1,1,'#ffd98a')}}}
  else{const F=farScene(ev,520,76),o=((f.a/(2*PI)%1+1)%1)*(520-w);g.drawImage(F,o,0,w,76,0,ho-76,w,76);if(no){g.fillStyle='rgba(12,20,52,.55)';g.globalCompositeOperation='source-atop';g.fillRect(0,ho-76,w,76);g.globalCompositeOperation='source-over'}}
  for(let y=ho;y<h;y++){const k=(y-ho)/(h-ho);P(0,y,w,1,mix(mix(sh(ev.w[0]),bot,.42*(1-k)),sh(ev.w[1]),k*.7))}for(let k=0;k<300;k++){const y=ho+1+Math.pow(Rn(),1.6)*(h-ho),e=(y-ho)/(h-ho);P(Rn()*w,y,3+e*16,1+(e>.45?1:0),mix(sh(ev.w[0]),bot,.35+Rn()*.4))}for(const x of[sx,lx])if(x!==null)for(let y=ho+1;y<h;y+=2)P(x-3-Rn()*8*(1+(y-ho)/30),y,5+Rn()*14,1,sx!==null?'#ffe9b8':'#cfd8ff');
  // a proa do barco em que se estava
  const co=CORES[f.b];for(let y=0;y<h*.2;y++){const e=(y/(h*.2)),a=Math.pow(e,.62)*w*.36;P(w/2-a,h*.8+y,a*2,1,sh(co[2]));P(w/2-a-2,h*.8+y,4,1,sh(co[0]));P(w/2+a-2,h*.8+y,4,1,sh(co[0]))}
  if(f.r>.15)for(let k=0;k<f.r*150;k++)P(Rn()*w,Rn()*h,1,3+Rn()*4,'rgba(210,228,240,.5)');g.strokeStyle='#fbf6e6';g.lineWidth=6;g.strokeRect(0,0,w,h);return c}

 // ---------- Dormir ----------
 const horaT=h=>{const m=Math.round(((h%24)+24)%24*60)%1440;return(m/60|0)+':'+String(m%60).padStart(2,'0')};
 // o tempo anda pelos mesmos passos de sempre, em fatias, com a tela escura
 function dorme(alvo){const n=ateHora(S.hour,alvo);if(G.modal)close_();if(porque('dorme'))return false;G.modal='dormindo';SND.sino&&SND.sino(.15);const v=el('div');v.style.cssText='position:fixed;inset:0;background:#0b1c2c;opacity:0;transition:opacity .6s;z-index:5;display:grid;place-items:center;color:#cfe0ea;font-size:44px';document.body.append(v);v.offsetWidth;v.style.opacity=1;let falta=n*330/24,ho=0;const dt=.25,t0=performance.now(),fatia=()=>{const a=performance.now();while(falta>0&&performance.now()-a<12){const d=Math.min(dt,falta);falta-=d;S.hour=(S.hour+d*24/330)%24;S.moon=(S.moon+d*1.3/330)%29.53;CLIMA.sinc(S.hour);CLIMA.step(d);if((ho+=d*24/330)>=1){ho=0;BALDE.passa(S,CLIMA.agora,BALDE.calor(E.id,S.hour))}}v.textContent=horaT(S.hour);if(falta>0||performance.now()-t0<1500)return setTimeout(fatia,16);S.hour=alvo%24;CLIMA.sinc(S.hour);BALDE.passa(S,CLIMA.agora,BALDE.calor(E.id,S.hour));casa(S).v.dorme=1;updSky(0);FP.ok&&FP.env();G.bail=0;G.modal=null;hud();dock();save();v.style.opacity=0;setTimeout(()=>v.remove(),650)};setTimeout(fatia,650);return true}
 // o que vai mudar enquanto se dorme, dito antes
 function mudara(alvo){const n=ateHora(S.hour,alvo),l=[],m=tideAt(n);if(MARGEM.on||TIDE[E.id])l.push('Maré às '+horaT(alvo)+': '+(m>=0?'+':'')+m.toFixed(1).replace('.',',')+' m');if(S.covo)l.push('o covo fica mais '+Math.round(n)+' h na água');if(S.balde.length){const s={...S,balde:S.balde.map(f=>({...f})),gelo:S.gelo&&{...S.gelo}};for(let h=1;h<=n;h++)BALDE.passa(s,CLIMA.agora+h,BALDE.calor(E.id,S.hour+h));l.push('o peixe guardado passa a valer '+fmt(BALDE.total(s)))}if(S.contr&&isFinite(S.contr.ate))l.push(S.contr.ate-CLIMA.agora<n?'o contrato vence antes':'faltarão '+Math.round(S.contr.ate-CLIMA.agora-n)+' h do contrato');return l.length?l.join('; ')+'.':'Nada além da hora.'}

 // ---------- Painéis ----------
 let aba='coisas',sel=null;const abre=(a,k)=>{SND.click();if(a)aba=a;sel=k&&PEQ.includes(k)?k:sel;if(G.modal){G.modal='bordo';render();$('#body').scrollTop=0}else open_('bordo')};
 const bot=(t,fn,on,dis)=>{const b=el('button',on?'go':'',t);b.disabled=!!dis;b.onclick=fn;return b},linha=(...b)=>{const p=el('div');p.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center';p.append(...b);return p};
 // o barco visto de cima, com os pontos onde a coisa escolhida cabe
 function planta(k){const b=B_(),i=S.boat,G_=grupo(k),L=LUG[i][G_],Z=[...LUG[i].p.map(q=>q[2]),...LUG[i].c.map(q=>q[1])],z0=Math.max(b.za,Math.min(...Z)-1),z1=Math.min(b.zf,Math.max(...Z)+(FB(i).porte>2?2.2:1.3)),w=300,e=Math.min(w/(z1-z0),FB(i).porte>2?44:64),W=Math.round((z1-z0)*e),H=Math.round(b.b*2*e)+10,c=mk(W,H),g=c.getContext('2d'),X=z=>(z-z0)*e,Y=x=>H/2+x*e;g.fillStyle='#2f7f9a';g.fillRect(0,0,W,H);
  for(let x=0;x<W;x++){const z=z0+x/e,q=hbf(b,z);if(!(q>0))continue;g.fillStyle=CORES[i][0];g.fillRect(x,Y(-q),1,q*2*e);g.fillStyle=CORES[i][1];g.fillRect(x,Y(-q*.86),1,q*1.72*e)}
  const q=CABINE[i];if(q){g.fillStyle=i==3?'#c84a3c':'#c3ced2';g.fillRect(0,Y(q.d[0]),Math.max(0,X(q.z)),(q.d[3]-q.d[0])*e)}if(b.sq){for(const[x0,z0_,x1,z1_,k]of[[-2.5,-3.1,2.5,8,'#f4f6f3'],[-1.6,-3.6,-.6,-3.1,'#41708c'],[.35,-3.6,1.6,-3.1,'#c3ced2'],[-.6,-6.34,.6,-6.1,'#dfe6e4'],[-.3,-4.63,.3,-4.05,'#a5744a']]){g.fillStyle=k;g.fillRect(X(z0_),Y(x0),(z1_-z0_)*e,(x1-x0)*e)}}if(i==0)for(const z of[-1.1,.38,1.35]){g.fillStyle='#c48d58';const u=hbf(b,z)-.06;g.fillRect(X(z),Y(-u),.24*e,u*2*e)}if(i==1)for(const z of[-1.5,-.1,1.35]){g.fillStyle='#a9b8bf';const u=hbf(b,z)-.05;g.fillRect(X(z),Y(-u),.32*e,u*2*e)}if(i==2)for(const d of[-1,1])for(let z=.9;z<2.9;z+=.68){const u=hbf(b,z+.6)-.12;g.fillStyle='#2a7fb0';g.fillRect(X(z),Y(d<0?-u:u-.42),.6*e,.42*e)}
  const m=casa(S).m[i];g.font='13px monospace';g.textAlign='center';g.textBaseline='middle';const E_=L.map(q=>[X(G_=='c'?q[1]:q[2]),Y(q[0])]),N=E_.map((q,i)=>[q[0]+i*.01,q[1]]);
  // os números se afastam um do outro; um risco liga cada um ao lugar de verdade
  for(let t=0;t<60;t++)for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const dx=N[i][0]-N[j][0],dy=N[i][1]-N[j][1],d=Math.max(Math.abs(dx),Math.abs(dy));if(d<20){const l=Math.hypot(dx,dy)||1,p=(20-d)*.3;N[i][0]+=dx/l*p;N[i][1]+=dy/l*p;N[j][0]-=dx/l*p;N[j][1]-=dy/l*p}}N.forEach((q,i)=>{q[0]=cl(q[0],10,W-10);q[1]=cl(q[1],10,H-10);g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(...E_[i]);g.lineTo(...q);g.stroke();g.fillStyle=INK;g.fillRect(E_[i][0]-3,E_[i][1]-3,6,6)});L.forEach((q,j)=>{const x=Math.round(N[j][0]),y=Math.round(N[j][1]),on=m[k]==j;g.fillStyle=INK;g.fillRect(x-9,y-9,18,18);g.fillStyle=on?'#ffd23f':'#fff';g.fillRect(x-7,y-7,14,14);g.fillStyle=INK;g.fillText(j+1,x,y+1)});const s=show(c,1);s.style.cssText='width:min(100%,'+W*2+'px);height:auto;display:block;box-shadow:0 0 0 3px var(--k)';return s}
 function muda(k,i){const b=S.boat,G_=grupo(k),ve=j=>G_=='p'?ponto(j):LUG[b][G_][j],de=ve(casa(S).m[b][k]),para_=ve(i),faz=()=>{poe(S,b,k,i);if(G_=='c')LOOSE.reset();save()};if(casa(S).m[b][k]==i)return;
  if(G_=='c'||!fpOn()||porque('arruma')||casa(S).v.arruma||(de[2]<-2)!=(para_[2]<-2)){casa(S).v.arruma=1;faz();SND.toc(.3);render();return}comeca('arruma',{k,de,para_,faz})}
 function coisas(B){const b=S.boat,c=casa(S);if(!sel||!TODAS.includes(sel)||!tem(S,sel,SP))sel='caneca';const G_=grupo(sel),L=LUG[b][G_];B.append(el('p','','<b>'+BOATS[b].n+'.</b> Em cada barco as suas coisas têm o lugar que você deu a elas. Trocar de barco não apaga nenhuma.'),planta(sel),el('p','','<b>'+NOMES[sel]+'</b> fica no '+(c.m[b][sel]+1)+'. Escolha outro ponto; se estiver ocupado, as duas trocam.'),linha(...L.map((_,i)=>bot(String(i+1),()=>muda(sel,i),c.m[b][sel]==i,c.m[b][sel]==i))));
  for(const k of TODAS)if(tem(S,k,SP))row(show(desenho(k),k=='vara1'?3:4),'<b>'+NOMES[k]+'</b><p>'+LEMBRA[k]+'</p>',sel==k?'Escolhida':'Escolher',()=>{SND.click();sel=k;render();$('#body').scrollTop=0},sel==k,sel==k);const f=PEQ.filter(k=>!tem(S,k,SP)).length;if(f)B.append(el('p','','As outras chegam quando você vive o que elas contam. Lembrança não dá bônus.'))}
 const ICR={cafe:'caneca',vidro:'vidro',radio:'radio',monta:'vara1',isca:'caixa',suporte:'vara1',foto:'camera',cozinha:'panela',dorme:'lua',arruma:'baleia',ajuda:'gente',prende:'corda'};
 function rituais(B){const A=CORRICO.asas;if(A){const w=A.q?'':!CORRICO.folga()?'Falta espaço dos lados do barco.':NAMAO.on||G.st=='menu'?'Uma coisa de cada vez.':'';row(show(desenho('vara1'),3),'<b>'+ACT.basas()+'</b><p>'+(w||'Abrem com as linhas de corrico e fecham sozinhas perto de margem, cais ou navio.')+'</p>',A.q?'Fechar':'Abrir',()=>{asas();render()},!!w)}B.append(el('p','','São só para quem gosta. Nenhum muda a pesca. A primeira vez mostra tudo; depois, segure E ou aperte de novo para adiantar.'));for(const k in RIT){const r=RIT[k],w=k=='prende'?porqueConves():porque(k),pre=k=='prende'&&casa(S).p;row(show(desenho(ICR[k]),ICR[k]=='vara1'?3:4),'<b>'+(pre?'Soltar o convés':r.n)+'</b><p>'+(w||r.t)+'</p>',({dorme:'Escolher a hora',cozinha:'Escolher o peixe',arruma:'Ver',ajuda:'Ver',suporte:quer?'Pegar':'Pôr',prende:pre?'Soltar':'Prender'})[k]||'Fazer',()=>{if(k=='dorme')abre('sono');else if(k=='cozinha')abre('cozinha');else if(k=='arruma')abre('coisas');else if(k=='ajuda')abre('ajuda');else if(k=='prende')conves();else if(k=='vidro')comeca('vidro',{v:vap[vidroDe()]});else comeca(k)},!!w&&k!='dorme'&&k!='arruma')}}
 function radio(B){const r=casa(S).r;B.append(linha(bot('Ligar o rádio',()=>comeca('radio'),1,!pode('radio'))));if(!r.length)B.append(el('p','','Ninguém falou ainda. O que for dito no rádio fica escrito aqui.'));for(const q of r.slice().reverse())row(show(desenho('radio'),3),'<p>Dia '+(1+Math.floor(q.h/24))+', '+horaT(q.h)+'</p><b>'+esc(FALAS[q.i])+'</b>')}
 function fotos(B){const c=casa(S),l=Object.keys(S.foto||{}).filter(k=>SP[k]);B.append(linha(bot('Fotografar o lugar',()=>comeca('foto'),1,!pode('foto'))));if(!c.f.length)B.append(el('p','','Nenhuma foto de lugar. Ela guarda o rumo, a hora e o lugar, e é desenhada de novo aqui.'));
  c.f.slice().reverse().forEach(f=>{const s=show(desenhaFoto(f),1);s.style.cssText='width:min(100%,600px);height:auto;display:block;box-shadow:0 0 0 3px var(--k)';const r=el('div');r.style.cssText='display:grid;gap:6px;justify-items:start';r.append(s,el('p','',esc(f.n)+', '+horaT(f.h)+'.'),bot('Apagar',()=>{c.f=c.f.filter(q=>q!=f);SND.click();save();render()}));B.append(r)});
  if(l.length){B.append(el('p','','<b>Na moldura.</b> A foto de peixe que vai a bordo com você.'));B.append(linha(...l.slice(0,60).map(k=>{const b=bot('',()=>{c.pf=k;SND.click();save();render()},fotoP(S)==k);b.append(show(sprite(SP[k],26,false)[0].cv,1.6));b.title=SP[k].n;b.setAttribute('aria-label',SP[k].n);return b})))}}
 function cozinha(B){B.append(el('p','','Peixe de até 4 kg cabe na chapa. Ele sai da caixa e não vale moeda: é só o almoço.'));const l=S.balde.filter(f=>f.kg<=4),w=porque('cozinha');if(w)B.append(el('p','',w));for(const f of l)row(show(sprite(SP[f.id],26,f.sh)[0].cv,1.6),'<b>'+SP[f.id].n+'</b><p>'+kgT(f.kg)+'. Venderia por '+fmt(BALDE.vale(f))+'.</p>','Cozinhar',()=>comeca('cozinha',{f}),!!w)}
 function sono(B){const w=porque('dorme');B.append(el('p','',w||'São '+horaT(S.hour)+'. O relógio anda até a hora escolhida.'));for(const[h,n]of[[5,'Antes do sol'],[7,'De manhã'],[12,'Meio-dia'],[17,'Fim da tarde'],[21,'Noite fechada']])row(show(desenho('lua'),3),'<b>'+n+', '+h+':00</b><p>'+(w?'':'Daqui a '+Math.round(ateHora(S.hour,h))+' h. '+mudara(h))+'</p>','Dormir',()=>dorme(h),!!w)}
 function ajuda(B){const c=casa(S);if(!AJ[S.boat]){B.append(el('p','','Neste barco não há quem ajude.'));return}const tr=AJ[S.boat][c.tr]?c.tr:'';B.append(el('p','','<b>'+({'':AJ[S.boat].leme?'O mestre está de folga, na ponte.':'Está de folga.',rede:S.boat==4?'Está arrumando os cabos do guincho.':'Está arrumando a rede.',vigia:AJ[S.boat].leme?'Está olhando o mar à frente.':'Está olhando o mar da proa.'})[tr]+'</b> Faz uma coisa por vez e não pesca por você.'+(AJ[S.boat].leme?' Com peixe na linha, cuida do leme.':'')));for(const[k,n]of TAREFAS)if(!k||AJ[S.boat][k])row(show(desenho('gente'),4),'<b>'+(k=='rede'&&S.boat==4?'Arrumar os cabos do guincho':AJ[S.boat].leme?k?'Olhar o mar à frente':'Descansar na ponte':n)+'</b>',tr==k?'Agora':'Pedir',()=>{aj&&(aj.oi=1.6);comeca('ajuda',{tr:k})},tr==k||!pode('ajuda'),tr==k);
  if(!ALTO[S.boat])row(show(desenho('corda'),4),'<b>'+(c.p?'Soltar as caixas':'Prender as caixas')+'</b><p>'+(porqueConves()||'Ele faz, e você continua onde está.')+'</p>',c.p?'Soltar':'Prender',()=>{c.p=c.p?0:1;LOOSE.reset();aj&&(aj.oi=1.6);SND.raspa();save();render()},!!porqueConves())}
 function painel(B,ti){ti.textContent='A bordo';const P={coisas,rituais,radio,fotos,cozinha,sono,ajuda};tabs([['coisas','Lembranças'],['rituais','Rituais'],['radio','Rádio'],['fotos','Fotos']],aba,v=>aba=v);P[aba](B);if(['cozinha','sono','ajuda'].includes(aba))B.append(bot('Voltar aos rituais',()=>abre('rituais')))}
 const porqueConves=()=>NAV.vel>=.6?'Pare o barco primeiro.':MAR.total()>=.5?'O mar está mexido. Espere a calmaria ou volte ao cais.':['idle','menu'].includes(G.st)?'':'Recolha a linha primeiro.';
 // duas linhas no mapa: abrir o painel e o gesto único de prender tudo antes de sair
 function mapa(){const c=casa(S),w=porqueConves();row(show(desenho('corda'),4),'<b>Convés '+(c.p?'preso':'solto')+'</b><p>'+(c.p?'A corda está passada. Nada escorrega.':w||'Prende a caixa de iscas e '+BALDE.tipo(S).o+' de uma vez, antes de sair.')+'</p>',c.p?'Soltar':'Prender',()=>{conves()},!!w,!!c.p);row(show(desenho('caneca'),4),'<b>A bordo</b><p>Lembranças, café, rádio, fotos do lugar e descanso.</p>','Abrir',()=>abre('coisas'))}
 // gelo: três medidas separadas, e o aviso de que é conta de jogo
 function telaGelo(compra){const n=recip(S);if(!gelavel(n)){if(compra&&n==0)$('#body').append(el('p','','Gelo se compra para o cooler e para a caixa térmica.'));return}BORDO.gelo(S,CLIMA.agora,BALDE.calor(E.id,S.hour));const q=caixa(S,BALDE.calor(E.id,S.hour)),k=q.cabe-q.gelo,um=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1})+' kg',medidor=(a,c)=>'<div style="height:10px;background:#cfdcda;box-shadow:0 0 0 2px var(--k);margin:6px 2px"><i style="display:block;height:100%;width:'+Math.round(cl(a,0,1)*100)+'%;background:'+c+'"></i></div>';
  const T={vazia:'Sem peixe.',esfriando:'Esfriando, em '+Math.round(q.T)+' °C.',gelado:'Gelado, perto de 0 °C.',esquentando:'O gelo acabou: esquentando, em '+Math.round(q.T)+' °C.',ar:'Sem gelo novo, conserva como sempre.'}[q.est];
  row(show(desenho('gelo'),4),'<b>Gelo n'+BALDE.tipo(S).o+'</b><p>Peixe: '+um(q.peixe)+'</p><p>Gelo: '+um(q.gelo)+' de '+um(q.cabe)+'</p>'+medidor(q.gelo/q.cabe,'#6fc3e0')+'<p>'+T+(q.est=='esfriando'?' Ainda pede '+um(q.pede)+' de gelo.':'')+'</p>',k<.3?'Cheia':'Encher, '+fmt(custo(k)),()=>{if(poeGelo(S,CLIMA.agora)){SND.gelo(.25);SND.coin();save();render()}},k<.3||S.coins<custo(k),false,k>=.3);
  if(compra)$('#body').append(el('p','','O gelo pedido por quilo segue a tabela 16 da FAO. O resto é conta de jogo: não serve para julgar peixe de verdade.'))}
 function conforto(){const i=nivel(S);row(show(icon('onda'),4),'<b>Conforto: '+(i<0?'do seu jeito':NIVEL[i][0])+'</b><p>'+(i<0?'Você mudou os ajustes um por um. O botão volta aos três níveis.':NIVEL[i][4])+'</p>',i<0?'Usar '+NIVEL[1][0]:'Mudar',()=>{confere(S,i<0?1:(i+1)%3);SND.click();save();render()})}
 const comecaTela=()=>{Object.assign(SND.tijolo.FAZ,{frita:g=>{SND.tijolo.rui('highpass',3600,.6).connect(g);return(k,t)=>k*.075*(.55+.45*Math.abs(Math.sin(t*37)*Math.sin(t*23.3)))}})};

 return{maos:cena_,FAO,pede,CABE,PRECO,doAr,doMar,esfria,gelo,caixa,custo,poeGelo,desvio,empurra,massa,TODAS,PEQ,NOMES,LUG,casa,lugar,poe,prende,tem,fotoP,conserta,nova,POSTOS,PAREDE,PORTA,naParede,livre,caminho,rota,dura,compr,noCaminho,NIVEL,nivel,confere,RIT,TAREFAS,FALAS,fala,ateHora,
  // tela
  passo,quadro,soma,olho,vidro,assusta,troca,mao,capa,aperta,acelera,alvos,marca,foco,tapado,janela,usa,desenha,painel,mapa,telaGelo,conforto,ACT,comeca,
  // onde aparece o que se faz por um acontecimento (buzina, rádio, câmera) em barco que pesca virado para a popa: [z, altura], na frente de quem está no posto. Nos outros barcos, nada
  get ali(){const b=B_(),p=postoDe(posto);return FB().vira?p.ate&&p.ate[1]<0?[b.eye[2]-1.25,b.s0]:[b.zf-.9,b.s1]:null},
  // o peixe se guarda e se solta no lugar de costume, e o grande se deita ali: quem está longe volta para lá (namao.js)
  aoPeixe(grande){if(naProa()||grande&&posto)vai(0,1)},
  // quem pega o leme (LEME.modo) pede o posto 0. Onde o leme só existe no comando, é para lá que se sobe
  vai(i,r){const k=!i&&r&&NAV.remo?POSTOS[S.boat].findIndex(p=>p.timao):-1,f=vai(k<0?i:k,r);if(f&&k>0&&mov)mov.leme=1;return f},para,dorme,abre,desenhaFoto,comecaTela,
  postos:b=>POSTOS[b].map((p,i)=>({...p,i,olho:[p.p[0],B3[b].eye[1]-piso(B3[b],B3[b].eye[2])+(p.y===undefined?piso(B3[b],p.p[1]):p.y)-(p.senta||0),p.p[1]]})),
  recado:k=>ouve(COMUNS+k),get posto(){return posto},get ate(){return postoDe(posto)?.ate},get apoia(){return!mov&&postoDe(posto)?.apoia||1},/* na tela de toque e no celular o E da briga precisa de um botão: null onde não há cadeira */get muda(){const k=cadeira()<0?-1:destino();return k<0||k==posto?null:{i:k}},get mov(){return mov},get dentro(){return dentro()||!!mov&&!!mov.leme},timao,get some(){return some()},cena:cena_,get sup(){return sup},get ritual(){return R},get D(){return D},_:{senta,ajudante,destino,ALTO,abrigado,porque,ponto,RADIO,AJ,get vap(){return vap},get aj(){return aj},limpa,embaca,malhas:M,poe(i){posto=i;mov=null;olhos(postoDe(i).p[0],altura(postoDe(i)),postoDe(i).p[1]);if(postoDe(i).dentro){quer=sup=1;embaca()}else quer=sup=0},pula(u){if(R){R.t=u*R.d;R.v=0}}}};
})();
if(typeof module!='undefined')module.exports=BORDO;
