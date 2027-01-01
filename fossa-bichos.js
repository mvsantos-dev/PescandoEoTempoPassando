// Bichos e coisas da Fossa das Marianas (FOSSA.B), com a luz da fossa: docs/fossa-das-marianas.md, seções 3, 4.1 e 12.
//   B.fatia(ms)          monta uma malha por vez e devolve de 0 a 1. V.fatia chama depois que o lugar está pronto
//   B.desenha(d,U,pinta) chamado por V depois do chão e antes da água. pinta(malha,{R,P,amb,gr,nado,nev,smb,con,bri}): giro, lugar em metros a partir do barco nos eixos do mundo, e o que mudar do padrão
//                        U traz C (a câmera), N (o barco), ca (a cor da água ali), z, fk (força do farol), ps (0 a 1, quanto a vista se inclinou para os pés)
//   B.bytes()            memória das malhas daqui, na placa. V.bytes conta só as de fossa3d.js
//   B.solta()            apaga da placa. B.esquece() só larga, para quando a placa se perdeu
//   B.foto(ficha)        canvas de 160 x 100 com a última foto do Grilo. ficha {m fundura, a ângulo, d distância, s semente, h hora}
//   B.objeto(id,q)       canvas com o que está na mesa: 'tampa','lama','copinho','fio','fita','nada' em 96 x 72, e 'foto' em 160 x 100. q: o desenho do copinho, ou quanto os carretéis da fita já rodaram, em radianos (e v, de 0 a 1, o nível do que ela toca). B.copo(i): o copinho com o desenho i, de 0 a 2
//   B.retrato(id,w,h)    canvas de 64 x 48 ou do tamanho pedido, fundo vazio, com cada um de FOSSA.BICHOS, mais 'grilo' e 'tatui', para o álbum. Não usa placa
//   B.gancho(fer)        o Tatuí pendurado no navio, no convés do jogo, com o pinta de primeira.js
//   B.forma              as malhas, sem placa: {d: 10 números por ponto (lugar, normal, cor, brilho próprio), ix}
// Tamanhos: tabela da seção 3 do plano. Jeito de mexer sem fonte é ajuste do jogo, e está dito em cada um.
// O cachalote é o de bichos.js (corpo, ossos e pele), desenhado por um programa daqui. As luzinhas são somadas depois que V.desenha acaba.
(()=>{if(typeof FOSSA=='undefined')return;
 const PI2=Math.PI*2,M={},mix=(a,b,q)=>a+(b-a)*q,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),k=()=>FOSSA.V.kit,leve=()=>typeof FP!='undefined'&&FP.leve,B={};

 // ---------- Ferramentas de forma ----------
 const nor=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},vez=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 // grade fechada em volta: a primeira e a última coluna ficam no mesmo lugar, com a mesma normal
 // e a normal sempre para fora, seja qual for o sentido da volta
 const casca=(a,b,f)=>{const g=k().grade(a,b,f,1),q=g.d,c=[0,1,2].map(j=>{let s=0;for(let i=0;i<q.length;i+=10)s+=q[i+j];return s*10/q.length});let w=0;for(let i=0;i<q.length;i+=10)for(let j=0;j<3;j++)w+=(q[i+j]-c[j])*q[i+3+j];if(w<0)for(let i=0;i<q.length;i+=10)for(let j=3;j<6;j++)q[i+j]*=-1;for(let j=0;j<=b;j++){const p=j*(a+1)*10+3,r=p+a*10,n=nor([0,1,2].map(i=>q[p+i]+q[r+i]));for(let i=0;i<3;i++)q[p+i]=q[r+i]=n[i]}return g};
 const muda=(g,f)=>{for(let i=0;i<g.d.length;i+=10)f(g.d,i);return g};
 const poe=(g,R,P=[0,0,0],e=1)=>{const{roda}=k(),E=e.length?e:[e,e,e];return muda(g,(d,i)=>{const p=roda(R,[d[i]*E[0],d[i+1]*E[1],d[i+2]*E[2]]),n=nor(roda(R,[d[i+3]/E[0],d[i+4]/E[1],d[i+5]/E[2]]));for(let j=0;j<3;j++){d[i+j]=p[j]+P[j];d[i+3+j]=n[j]}})};
 // giro que aponta o z da malha para f e o x dela para cima: é como nascem os bichos compridos, de costas em x e de lado em y, porque o nado do programa solido balança y ao longo de z
 const eixo=(f,u=[0,1,0])=>{const z=nor(f),y=nor(vez(z,u));return[...vez(y,z),...y,...z]};
 // corpo de bicho por uma tabela [u, costas, barriga, meia largura], com a cabeça em +z. cor(u,a,x,y): a é o ângulo em volta, 0 nas costas
 const corpo=(T,L,n,m,cor)=>casca(n,m,(v,u)=>{const a=v*PI2,c=Math.cos(a),x=c*(c>0?tab(T,u,1):tab(T,u,2)),y=Math.sin(a)*tab(T,u,3);return[x,y,(.5-u)*L,...cor(u,a,x,y),0].slice(0,7)});
 const RI=[1,0,0,0,1,0,0,0,1],giro=(a,b,c)=>k().giro(a,b,c),junta=(...g)=>k().junta(...g),caixa=(...a)=>k().caixa(...a),cano=(p,r,c,n=5)=>{const g=k().tubo(p,r,c,n),q=g.d;for(let i=0;i<q.length;i+=10){const o=p[Math.floor(i/10/(n+1))];if((q[i]-o[0])*q[i+3]+(q[i+1]-o[1])*q[i+4]+(q[i+2]-o[2])*q[i+5]<0)for(let j=3;j<6;j++)q[i+j]*=-1}return g};
 const bola=(x,y,z,r,c,n=8,m=6,ey=1)=>casca(n,m,(u,v)=>{const a=u*PI2,b=(v-.5)*Math.PI;return[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r*ey,z+Math.sin(a)*Math.cos(b)*r,...c]});
 // leque chato por uma lista de pontos, com a normal dada
 const leque=(pt,n,c)=>({d:pt.flatMap(p=>[...p,...n,...c,...(c.length<4?[0]:[])]),ix:Array.from({length:pt.length-2},(_,i)=>[0,i+1,i+2]).flat()});
 // fita chata por uma lista de pontos: largura l(i), lado dado, normal dada
 const fita=(pt,l,la,n,c)=>{const d=[],ix=[];pt.forEach((p,i)=>{const w=typeof l=='function'?l(i/(pt.length-1)):l,q=typeof la=='function'?la(i):la,o=typeof c=='function'?c(i/(pt.length-1)):c;for(const s of[-1,1])d.push(p[0]+q[0]*w*s,p[1]+q[1]*w*s,p[2]+q[2]*w*s,...n,o[0],o[1],o[2],o[3]||0);if(i){const b=i*2;ix.push(b-2,b-1,b,b-1,b+1,b)}});return{d,ix}};
 // de uma tabela de linhas [u, ...], o valor da coluna q em u
 const tab=(T,u,q)=>{let i=0;while(i<T.length-2&&T[i+1][0]<u)i++;const a=T[i],b=T[i+1],x=cl((u-a[0])/(b[0]-a[0]),0,1);return mix(a[q],b[q],x*x*(3-2*x))};
 const som=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};

 // ---------- O Tatuí, por fora: seção 4.1 ----------
 // 4,2 m de comprido, 2,2 de largo, 3,4 de alto. y 0 é o pé dos esquis; z para a frente. Fatias deitadas: [altura, frente, trás, meia largura]
 const CASCO=[[.42,.9,.95,.5],[.5,1.25,1.35,.74],[.72,1.62,1.72,.96],[1,1.82,1.94,1.06],[1.18,1.88,2.02,1.09],[1.19,1.88,2.02,1.09],[1.44,1.92,2.08,1.1],[1.45,1.92,2.08,1.1],[1.8,1.88,2.06,1.07],[2.15,1.7,1.94,.98],[2.45,1.42,1.7,.84],[2.72,1,1.3,.63],[2.9,.6,.8,.39],[3,.22,.3,.14],[3.02,0,0,0]];
 // a frente é mais cheia, atrás acaba em ponta: o feitio das costas do bicho
 const volta=(u,l)=>{const a=u*PI2,c=Math.cos(a),s=Math.sin(a),e=c>0?2.5:1.85,r=Math.pow(Math.pow(Math.abs(c),e)+Math.pow(Math.abs(s),e),-1/e);return[s*r*l[3],l[0],c*r*(c>0?l[1]:l[2])]};
 const noCasco=(y,z,s)=>{const l=[y,tab(CASCO,y,1),tab(CASCO,y,2),tab(CASCO,y,3)],L=z>0?l[1]:l[2],e=z>0?2.5:1.85,q=Math.min(1,Math.abs(z)/L);return[s*l[3]*Math.pow(1-Math.pow(q,e),1/e),y,z]};
 // partes: [malha, o que ela é no convés do jogo (2 metal, 3 fibra, 4 ferro pintado, 6 vidro, 0 liso)]
 function tatui(fino){const{fb}=k(),n=fino?22:16,OS=[.86,.82,.7],FER=[.6,.25,.12],FE=[.24,.28,.3],g=[],p=(m,...x)=>{for(const q of x)g.push([q,m])};
  p(3,casca(n,CASCO.length-1,(u,v)=>{const j=Math.round(v*(CASCO.length-1)),l=CASCO[j],q=volta(u,l),f=j==5||j==6,t=(.8+.2*cl((l[0]-.5)/1.6,0,1))*(.9+.2*fb(q[2]*1.7+3,q[1]*2.3+q[0]));return[...q,...(f?FER:OS).map(c=>c*t),0]}));
  // dois vincos de lado a lado nas costas
  for(const z of[-.42,-1.08])for(const s of[-1,1]){const pt=[];for(let i=0;i<=7;i++){const y=mix(1.5,z<-1?2.72:2.94,i/7),q=noCasco(y,z-(y-1.5)*.1*Math.sign(-z)*.0,s);pt.push([q[0]+s*.012,q[1]+.012,q[2]])}p(0,fita(pt,.016,[0,0,1],nor([s*.8,.6,0]),[.5,.45,.36]))}
  // o tatuí a pincel, perto da escotilha, dos dois lados
  for(const s of[-1,1])p(0,...pincel(s));
  // vigia: aro de metal e acrílico grosso, abaulado
  const VY=1.5,VZ=1.99,aro=casca(14,4,(u,v)=>{const a=u*PI2,[r,z]=[[.56,-.3],[.52,.06],[.47,.12],[.37,.1],[.35,.02]][Math.round(v*4)];return[Math.cos(a)*r,Math.sin(a)*r,z,.42,.46,.47,0]});p(2,poe(aro,giro(0,-.1,0),[0,VY,VZ]));
  p(6,poe(casca(12,4,(u,v)=>{const a=u*PI2,b=v*1.57,e=v>.7?.55:1;return[Math.cos(a)*Math.cos(b)*.36,Math.sin(a)*Math.cos(b)*.36,Math.sin(b)*.13,.1*e,.24*e,.3*e,0]}),giro(0,-.1,0),[0,VY,VZ+.05]));
  for(let i=0;i<8;i++){const a=i/8*PI2+.2;p(2,caixa(Math.cos(a)*.43-.022,Math.cos(a)*.43+.022,VY+Math.sin(a)*.43-.022,VY+Math.sin(a)*.43+.022,VZ+.1-Math.sin(a)*.05,VZ+.15-Math.sin(a)*.05,[.62,.64,.62]))}
  // escotilha, olhal de içar e a lâmpada verde
  const cil=(x,y,z,r,h,c,m=10)=>casca(m,3,(u,v)=>{const a=u*PI2,[R,Y]=[[r,0],[r,h],[r*.9,h+.015],[0,h+.02]][Math.round(v*3)];return[x+Math.cos(a)*R,y+Y,z+Math.sin(a)*R,...c,0]});
  p(4,cil(0,2.78,.42,.37,.2,[.62,.27,.12],12));p(2,cil(0,2.98,.42,.3,.05,[.36,.4,.42],12),...[0,1,2].map(i=>{const a=i*PI2/3+.3;return cano([[0,3.05,.42],[Math.cos(a)*.2,3.05,.42+Math.sin(a)*.2]],.018,[.8,.62,.12,0],4)}));
  p(2,...[-1,1].map(s=>cano([[s*.2,2.9,-.3],[s*.16,3.16,-.3],[0,3.28,-.3]],.035,[...FE,0],5)));p(4,caixa(-.09,.09,3.2,3.4,-.39,-.21,[.86,.64,.1]));p(2,cano([[0,2.84,-.86],[0,3.2,-.88]],.016,[...FE,0],4));p(0,bola(0,3.25,-.88,.055,[.3,1.5,.55,.9],6,4));
  // dois braços finos na frente, com a lâmpada virada para dentro. São eles que lembram o bicho
  for(const s of[-1,1]){p(2,cano([[s*.62,2.02,1.28],[s*.98,2.3,1.62],[s*1.34,2.44,2.02],[s*1.5,2.36,2.3]],(v)=>.045-.016*v,[...FE,0],6),cano([[s*.78,1.3,1.18],[s*1.02,1.9,1.5],[s*1.12,2.34,1.76]],.02,[...FE,0],4));
   const L=poe(casca(9,4,(u,v)=>{const a=u*PI2,[r,z]=[[0,-.2],[.07,-.19],[.11,-.02],[.13,.1],[.115,.1]][Math.round(v*4)];return[Math.cos(a)*r,Math.sin(a)*r,z,.85,.62,.12,0]}),giro(-s*.16,-.24,0),[s*1.5,2.34,2.34]);p(4,L);p(6,poe(leque(Array.from({length:9},(_,i)=>{const a=-i/9*PI2;return[Math.cos(a)*.115,Math.sin(a)*.115,.095]}),[0,0,1],[.95,.97,.9]),giro(-s*.16,-.24,0),[s*1.5,2.34,2.34]))}
  // o braço que só empurra, dobrado embaixo da vigia: acaba num batente redondo
  p(4,cano([[.5,.86,1.5],[.66,.68,1.92],[.3,.74,2.12]],.045,[.8,.58,.12,0],5));p(2,cil(0,0,0,.1,.06,FE,8));{const q=g[g.length-1];q[0]=poe(q[0],giro(.9,-Math.PI/2+.2,0),[.22,.76,2.1])}
  // dois esquis curtos, de ponta virada, e as pernas deles
  for(const s of[-1,1]){p(2,cano([[s*.62,.05,-1.25],[s*.62,.04,-1.1],[s*.62,.04,1.15],[s*.62,.12,1.42],[s*.62,.3,1.6]],.05,[.5,.5,.47,0],6),...[-.8,.75].map(z=>cano([[s*.62,.05,z],[s*.5,.62,z*.94]],.035,[...FE,0],4)))}
  // o peso que fica no fundo, preso entre os esquis, e os dois motores
  p(4,caixa(-.36,.36,.22,.44,-.62,.62,[.36,.17,.1]));
  for(const s of[-1,1]){const m=casca(10,4,(u,v)=>{const a=u*PI2,[r,z]=[[.15,-.16],[.21,-.18],[.235,.06],[.2,.17],[.15,.13]][Math.round(v*4)];return[Math.cos(a)*r,Math.sin(a)*r,z,.2,.22,.24,0]});p(4,poe(m,giro(s*.12,0,0),[s*1.16,1.72,-1.28]));p(2,caixa(s*1.16-.14,s*1.16+.14,1.69,1.75,-1.3,-1.26,[.55,.52,.42]),caixa(s*1.16-.03,s*1.16+.03,1.58,1.86,-1.31,-1.27,[.55,.52,.42]),cano([[s*.84,1.72,-1.28],[s*.97,1.72,-1.28]],.05,[...FE,0],4))}
  return g}
 // pinceladas: corpo de ovo, olhos no pedúnculo, antenas e pernas dobradas. a para a frente, b para cima, em metros a partir do meio do desenho
 function pincel(s){const C=[.09,.3,.36],OS=[.84,.8,.68],o=[],n=nor([s*.9,.42,.1]),no=(a,b,f=.02)=>{const q=noCasco(1.95+b*1.2,.2+a*1.25,s);return[q[0]+n[0]*f,q[1]+n[1]*f,q[2]]},ov=[];for(let i=0;i<16;i++){const a=i/16*PI2,c=Math.cos(a);ov.push(no(c*(c>0?.2:.29),Math.sin(a)*.15*(c<0?1-.3*c*c:1)))}o.push(leque(ov,n,C));
  const ris=(l,w,c=C,f=.02)=>{const pt=l.map(q=>no(...q,f));o.push(fita(pt,v=>w*(1-.5*v),i=>{const a=pt[Math.max(0,i-1)],b=pt[Math.min(pt.length-1,i+1)];return nor(vez(n,[b[0]-a[0],b[1]-a[1],b[2]-a[2]]))},n,c))};
  // as listras de atravessado nas costas, os olhos, as duas penas da frente e as patas recolhidas
  for(const[a,h]of[[.09,.1],[-.02,.115],[-.13,.095]])ris([[a+.02,h],[a-.012,0],[a+.02,-h]],.011,OS,.027);ris([[.17,.07],[.25,.12]],.014);ris([[.24,.11],[.27,.13]],.026);ris([[.19,0],[.29,-.01],[.35,.05],[.33,.11]],.026);ris([[.16,-.07],[.26,-.11],[.33,-.07]],.022);ris([[.08,-.13],[.15,-.2],[.08,-.22]],.03);ris([[-.03,-.14],[.02,-.215],[-.06,-.225]],.03);ris([[-.27,0],[-.36,-.05]],.026);return o}

 // ---------- Formas da fossa ----------
 const PX=(a,b)=>leve()?a:b,LAMA=[.72,.67,.56];
 // três desenhos de caneta para o copinho. x de -1 a 1 em volta, y de 0 a 1 para cima: servem ao copo em 3D e ao desenho comum
 const elo=(x,y,a,b,n=10)=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*PI2)*a,y+Math.sin(i/n*PI2)*b]),RISCO=[
  {c:[.72,.14,.1],l:[elo(-.1,.48,.42,.17),[[.3,.48],[.66,.66],[.6,.48],[.66,.3],[.3,.48]],[[-.5,.44],[-.34,.42]],[[-.3,.55],[-.27,.55]],[[.02,.58],[.08,.48],[.02,.38]]]},
  {c:[.1,.32,.62],l:[[[-.5,.42],[.46,.42],[.3,.26],[-.34,.26],[-.5,.42]],[[0,.42],[0,.8],[.34,.5],[0,.5]],[[-.8,.2],[-.6,.13],[-.4,.2],[-.2,.13],[0,.2],[.2,.13],[.4,.2],[.6,.13],[.8,.2]],elo(-.52,.72,.13,.07,7)]},
  {c:[.13,.42,.2],l:[elo(0,.42,.4,.11),[[.38,.46],[.56,.56],[.7,.78]],[[.36,.48],[.46,.66],[.5,.86]],[[-.16,.46],[-.42,.74],[-.6,.2]],[[.06,.32],[.1,.2]],[[.22,.33],[.3,.2]],[[.27,.45],[.3,.45]]]}];
 // um peixe de longe: 12 pontos. P lugar, f para onde vai, L comprimento, h e w meia altura e meia largura em partes de L, c [costas, lado, barriga]
 const peixinho=(P,f,L,h,w,c)=>{const R=eixo(f),{roda}=k(),d=[],V=(x,y,z,n,q)=>{const p=roda(R,[x*L,y*L,z*L]),m=roda(R,nor(n));d.push(p[0]+P[0],p[1]+P[1],p[2]+P[2],...m,...q,0)};V(0,0,.5,[0,0,1],c[1]);for(const[z,e]of[[.14,1],[-.26,.5]]){V(h*e,0,z,[1,0,.1],c[0]);V(0,w*e,z,[.15,1,0],c[1]);V(-h*e*.9,0,z,[-1,0,.1],c[2]);V(0,-w*e,z,[.15,-1,0],c[1])}V(0,0,-.4,[0,1,0],c[1]);V(h*.75,0,-.56,[.3,1,0],c[0]);V(-h*.75,0,-.56,[.3,-1,0],c[0]);
  return{d,ix:[0,1,2,0,2,3,0,3,4,0,4,1,...[0,1,2,3].flatMap(i=>{const a=1+i,b=1+(i+1)%4;return[a,a+4,b,b,a+4,b+4]}),5,9,6,6,9,7,7,9,8,8,9,5,9,10,11]}};
 const COPO={r0:.024,r1:.034,h:.08};// copo de isopor de 180 ml [estimado]
 const DOBRA=[Math.cos(mix(-1.25,1.5,.36))*.0125-.006,Math.sin(mix(-1.25,1.5,.36))*.0118,0];
 const FORMA={
  // sifonóforo: 18 m de fio de 2 cm. z 0 são os dois sinos que puxam, z 18 a ponta do fio. Cada gomo tem uma folha de vidro, uma boca alaranjada e um tentáculo fino (feitio da família, estimado)
  sifonoforo(){const n=PX(72,120),c=z=>[Math.sin(z*.9)*.1+Math.sin(z*2.3+1)*.035,Math.cos(z*.7)*.05,z],g=[cano(Array.from({length:n+1},(_,i)=>c(.12+i/n*17.85)),v=>mix(.0095,.0055,v*v),v=>[.62,.5,.5,.03],3)];
   for(let i=1;i<n;i++){const z=.12+i/n*17.85,p=c(z),a=i*2.4,f=1.25-.55*Math.pow(i/n,2),C=Math.cos(a),D=Math.sin(a),q=(r,t,h)=>[p[0]+(C*r-D*t)*f,p[1]+(D*r+C*t)*f,p[2]+h*f];
    g.push(leque([q(.004,0,.03),q(.02,-.014,0),q(.03,0,-.035),q(.02,.014,0)],[C*.6,D*.6,.5],[.5,.6,.64,.05]));
    g.push({d:[q(-.008,0,-.045),q(-.019,-.007,-.016),q(-.019,.007,-.016),q(-.004,0,.004)].flatMap(v=>[...v,-C,-D,.2,.95,.56,.27,.06]),ix:[0,1,2,1,3,2,0,2,3,0,3,1]});
    if(i%PX(3,2)==0){const l=.13+.16*som(i);g.push(leque([q(-.01,-.0035,-.03),q(-.01,.0035,-.03),q(-.035-.05*som(i+9),0,-.03-l)],[-C,-D,0],[.7,.66,.66,.05]))}}
   for(const[x,y,z,r]of[[.018,.01,.06,.03],[-.016,-.012,0,.034]])g.push(casca(PX(7,10),5,(u,v)=>{const a=u*PI2,R=r*[.35,.95,1,.8,.35,0][Math.round(v*5)],e=v<.1?.9:.5;return[x+Math.cos(a)*R,y+Math.sin(a)*R,z+(v-.4)*r*3,e,e*.98,e,.07]}));return junta(...g)},
  // um trecho do fio que acende em azul, quando o farol está apagado
  corrente(){const g=[];for(let i=0;i<15;i++)g.push(bola(.006*Math.sin(i*2),.006*Math.cos(i*2),i*.1-.7,.015*(1-Math.abs(i-7)/9),[.25,.55,1,1],4,2));return junta(...g)},
  // água-viva de coroa: 15 cm de sino, com o sulco em volta; a boca e os tentáculos embaixo, um deles com seis vezes o sino
  atolla(){const n=PX(20,40),V1='d80000',T=[[0,.062],[.022,.058],[.045,.041],[.055,.02],[.056,.012],[.062,.016],[.069,.008],[.075,-.008],[.06,-.012]],g=[casca(n,T.length-1,(u,v)=>{const j=Math.round(v*(T.length-1)),a=u*PI2,ab=j>5?1-.16*(j-5)/2*(.5-.5*Math.cos(u*PI2*n/2)):1,[r,y]=T[j],e=[.52,.5,.46,.34,.2,.42,.58,.66,.3][j];return[Math.cos(a)*r*ab,y,Math.sin(a)*r*ab,e,e*.1+.01,e*.13+.015,.02]})];
   g.push(casca(7,3,(u,v)=>{const a=u*PI2,r=[.03,.034,.02,0][Math.round(v*3)];return[Math.cos(a)*r,-.005-v*.035,Math.sin(a)*r,.3,.03,.04,.02]}));
   for(let i=0;i<20;i++){const a=i/20*PI2+.1,l=.1+.06*som(i),c=Math.cos(a),s=Math.sin(a);g.push(fita([0,.34,.7,1].map(t=>[c*(.064+.05*t*l/.1-.03*t*t),-.008-l*t,s*(.064+.05*t*l/.1-.03*t*t)]),t=>.0026*(1-.6*t),[-s,0,c],[c,.1,s],[.78,.34,.34,.03]))}
   g.push(fita(Array.from({length:13},(_,i)=>{const t=i/12;return[.06+.05*Math.sin(t*4.2),-.01-.88*t,.02+.06*Math.sin(t*6+1)*t]}),t=>.005*(1-.4*t),[.8,0,-.6],[.5,.1,.8],[.8,.36,.34,.05]));return junta(...g)},
  // a roda azul dela: vinte luzes em três braços, para girar
  roda(){const g=[];for(let i=0;i<20;i++){const a=i/20*PI2,b=Math.pow(1-(i*3/20)%1,1.6),c=Math.cos(a),s=Math.sin(a),r=.078;g.push(leque([[c*(r-.014),.004,s*(r-.014)],[c*r-s*.01,-.004,s*r+c*.01],[c*(r+.012),-.008,s*(r+.012)],[c*r+s*.01,-.004,s*r-c*.01]],[c,.3,s],[.22,.56,1,b]))}return junta(...g)},
  // pepino-do-mar do fundo: 12 cm, quase transparente, com a tripa escura de lama por dentro; pés gordos embaixo, antenas em cima. A cabeça em +z
  pepino(){const n=PX(9,14),m=PX(10,16),g=[casca(n,m,(u,v)=>{const a=u*PI2,r=.026*Math.pow(Math.sin(Math.PI*(v*.95+.025)),.42)*(1+.03*Math.sin(v*17)),y=Math.cos(a),x=Math.sin(a),z=(v-.5)*.118,tr=Math.exp(-Math.pow((x*.026-.007*Math.sin(v*19))/.0062,2))*(y>-.3?1:0)*cl(Math.min(v*7,(1-v)*7),0,1),b=[.86,.74,.72];return[x*r*1.05,.021+(y<0?y*.7:y)*r,z,...b.map((c,i)=>mix(c*(.66+.34*y)*(1-.1*i*(1-y)*.5),[.3,.2,.15][i],tr*.85)),.02]})];
   for(const s of[-1,1])for(let i=0;i<7;i++){const z=-.047+i*.0158;g.push(cano([[s*.015,.015,z],[s*.023,.0115,z+.0005],[s*.0278,.0055,z+.001],[s*.0295,-.002,z+.0015]],(v,j)=>[.0024,.0042,.0044,.0027][j],[.93,.81,.78,.02],5))}
   for(const[x,z,l]of[[-.008,.036,.03],[.009,.032,.034],[-.007,.008,.02],[.008,-.018,.018]])g.push(fita([[x,.04,z],[x*1.4,.04+l*.6,z-.004],[x*1.7,.04+l,z-.014]],t=>.0022*(1-.6*t),[1,0,0],[0,.5,-.8],[.92,.82,.8,.03]));
   for(let i=0;i<6;i++){const a=(i/5-.5)*2;g.push(fita([[Math.sin(a)*.012,.012,.055],[Math.sin(a)*.021,.002,.064+.005*Math.cos(a)]],.003,[Math.cos(a),0,-Math.sin(a)],[0,1,0],[.7,.56,.5]))}return junta(...g)},
  // xenofióforo: 11 cm, uma célula só, que parece uma bola de lama toda dobrada
  xeno(){const{vn}=k();return casca(PX(11,18),PX(7,11),(u,v)=>{const a=u*PI2,b=(v-.5)*Math.PI,f=Math.abs(Math.sin(a*2.5+b*3.1+1.2*Math.sin(b*4)))*.7+.3*vn((u*6)%6,v*5),r=.056*(.56+.5*f),e=.36+.75*f;return[Math.cos(a)*Math.cos(b)*r,.034+Math.sin(b)*r*.8,Math.sin(a)*Math.cos(b)*r,...[.7,.62,.48].map(c=>c*e),0]})},
  // camarãozinho de 3 cm, de lado para quem olha: corpo em arco, achatado, com a barriga para a esquerda. As patas são outra malha, para andar
  // parte: 0 o corpo sem o rabo, 1 só o rabo, com a dobra em 0,0,0
  camarao(parte=0){const n=parte?5:8,RA=.36,Q=DOBRA,c=t=>{const a=mix(-1.25,1.5,t);return[Math.cos(a)*.0125-.006,Math.sin(a)*.0118]},g=[casca(7,n*2,(u,v)=>{const j=Math.round(v*n*2),t=parte?v*RA:mix(RA-.03,1,v),p=c(t),q=c(Math.min(1,t+.02)),o=c(Math.max(0,t-.02)),T=nor([q[0]-o[0],q[1]-o[1],0]),a=u*PI2,R=(.0036*Math.pow(Math.sin(Math.PI*cl(t*.9+.08,0,1)),.6)+.0004)*(j%2?1:.9),f=Math.cos(a)*R*1.25,w=Math.sin(a)*R*.72,e=(j%2?1:.66)*(.7+.3*Math.cos(a))*(.9+.1*Math.sin(t*40));return[p[0]-T[1]*-f,p[1]+T[0]*-f,w,.93*e,.84*e,.74*e,.03]})];
   if(!parte){const h=c(1);g.push(bola(h[0]-.0012,h[1]+.0002,-.0024,.0009,[.5,.1,.06,0],5,3));for(const[x,y]of[[-.011,.0035],[-.012,-.001],[-.008,.0065]])g.push(fita([[h[0]-.002,h[1],-.001],[h[0]+x*.5,h[1]+y*.3+.002,-.0015],[h[0]+x,h[1]+y,-.001]],t=>.00045*(1-.4*t),nor([-y,x,0]),[0,0,-1],[.95,.88,.8,.05]));return junta(...g)}
   const r=c(0);for(const s of[0,1])g.push(fita([[r[0],r[1],0],[r[0]-.005,r[1]-.0005-s*.0016,0]],t=>.0008*(1-.6*t),[0,1,0],[0,0,-1],[.9,.8,.72,.04]));return muda(junta(...g),(d,i)=>{d[i]-=Q[0];d[i+1]-=Q[1]})},
  rabo(){return FORMA.camarao(1)},
  // o que só passa nadando por trás: tudo numa malha, com o rabo esticado
  nadador(){return junta(FORMA.camarao(),poe(FORMA.rabo(),giro(0,0,-.35),DOBRA),FORMA.patas())},
  patas(){const g=[];for(let i=0;i<7;i++){const a=mix(-.55,1.05,i/6),x=Math.cos(a)*.0095-.006,y=Math.sin(a)*.0092,l=i<2?.0052:.0075;g.push(fita([[x,y,-.0012],[x-l*.55,y+.001+(i-3)*.0004,-.0022],[x-l,y-.0022+(i-3)*.0009,-.0006]],t=>.0006*(1-.5*t),[.3,.95,0],[0,0,-1],[.94,.84,.74,.04]))}return junta(...g)},
  // o Grilo: uma bola de vidro dentro de meia casca amarela gasta, com uma câmera pequena lá no fundo e duas barras na frente, três pernas dobradas de grilo, a bateria, um ouvido na haste e a lâmpada no alto do mastro. 1,2 m. O pé é y 0, e ele olha para +z
  grilo(){const{vn}=k(),A=[.8,.55,.1],FE=[.34,.36,.36],g=[],n=PX(10,14),y0=.66;
   g.push(casca(n,7,(u,v)=>{const a=u*PI2,b=v*Math.PI-Math.PI/2,x=Math.cos(a)*Math.cos(b),y=Math.sin(a)*Math.cos(b),z=Math.sin(b);return[x*.185,y0+y*.185,z*.185,...[.16,.21,.23].map(c=>c*(1+.5*y)),.01]}));
   // a casca cobre a metade de trás, e acaba num aro reto
   g.push(casca(n,5,(u,v)=>{const a=u*PI2,b=mix(-Math.PI/2,.34,v),x=Math.cos(a)*Math.cos(b),y=Math.sin(a)*Math.cos(b),z=Math.sin(b),q=.7+.5*vn(u*9,v*7);return[x*.212,y0+y*.212,z*.212-.004,...A.map(c=>c*q),0]}));
   // vidro escuro: é coisa, não é bicho. A câmera fica baixa e fora do centro, sem brilho nenhum. Duas barras de aço guardam o vidro
   const disco=(r,z,c,x=0,y=0,m=10)=>leque(Array.from({length:m},(_,i)=>{const a=-i/m*PI2;return[x+Math.cos(a)*r,y0+y+Math.sin(a)*r,z]}),[0,0,1],c);g.push(disco(.036,.181,[.33,.34,.32],.035,-.045,8),disco(.022,.185,[.02,.025,.03],.035,-.045,8));
   for(const x of[-.07,.07])g.push(cano([[x*1.25,y0+.19,.06],[x*1.1,y0+.13,.17],[x,y0,.21],[x*1.1,y0-.13,.17],[x*1.25,y0-.19,.06]],.013,[.62,.62,.57,0],4));
   for(const[a,r]of[[Math.PI/2,1],[Math.PI*7/6,1.04],[Math.PI*11/6,.98]]){const c=Math.cos(a)*r,s=-Math.sin(a)*r;g.push(cano([[c*.15,y0-.04,s*.15],[c*.44,y0+.17,s*.44],[c*.47,y0+.14,s*.47],[c*.6,.02,s*.6]],v=>.017-.003*v,v=>v<.5?[.86,.62,.14,.02]:[.66,.64,.56,.02],5),leque(Array.from({length:7},(_,i)=>{const q=-i/7*PI2;return[c*.6+Math.cos(q)*.075,.02,s*.6+Math.sin(q)*.075]}),[0,1,0],FE))}
   g.push(cano([[-.17,y0-.25,-.06],[.17,y0-.25,-.06]],v=>.058,[.5,.5,.46,0],7),leque(Array.from({length:7},(_,i)=>{const q=i/7*PI2;return[.17,y0-.25+Math.cos(q)*.058,-.06+Math.sin(q)*.058]}),[1,0,0],[.7,.3,.12]),leque(Array.from({length:7},(_,i)=>{const q=-i/7*PI2;return[-.17,y0-.25+Math.cos(q)*.058,-.06+Math.sin(q)*.058]}),[-1,0,0],[.7,.3,.12]),cano([[-.1,y0-.2,-.06],[-.06,y0-.12,-.05]],.014,[...FE,0],4),cano([[.1,y0-.2,-.06],[.06,y0-.12,-.05]],.014,[...FE,0],4));
   g.push(cano([[.17,y0+.04,-.08],[.36,y0+.1,-.1],[.44,y0+.05,-.1]],.008,[...FE,0],4),cano([[.44,y0+.07,-.1],[.44,y0-.04,-.1]],.018,[.08,.08,.09,0],5));
   g.push(cano([[0,y0+.19,-.08],[.012,y0+.36,-.1],[.03,1.13,-.13]],.009,[...FE,0],4),cano([[.03,1.1,-.13],[.03,1.14,-.13]],.03,[.2,.22,.22,0],6),fita([[.014,y0+.37,-.1],[.02,y0+.29,-.2],[.03,y0+.2,-.25]],t=>.045*(1-.35*t),[.1,.9,.35],[.95,.1,.2],[.72,.3,.1]));
   // dois dias e meio de lama caindo em cima
   return muda(junta(...g),(d,i)=>{if(d[i+9]>0)return;const q=cl((d[i+4]-.35)*1.6,0,1)*.75*(.5+.7*vn(d[i]*9+3,d[i+2]*9+5)),b=cl(1-d[i+1]/.2,0,1)*.9,w=Math.max(q,b);for(let j=0;j<3;j++)d[i+6+j]=mix(d[i+6+j],LAMA[j]*.85,Math.min(1,w))})},
  lampada(){return bola(0,0,0,.026,[1,.95,.78,1],6,4)},
  // lama que escorre dele: torrõezinhos numa coluna de 3 m
  migalhas(){const g=[];for(let i=0;i<PX(18,34);i++){const r=.005+.014*Math.pow(som(i+2),3),a=som(i)*PI2,R=.12+.35*som(i+5);g.push(bola(Math.cos(a)*R,-3*som(i+11),Math.sin(a)*R,r,[...LAMA,0],3,2))}return junta(...g)},
  // o fio amarelo: 2 cm, reto e esticado. 26 m, com a sujeira repetindo a cada 2 m, para poder correr sem se notar
  fio(){const n=26;return cano(Array.from({length:n+1},(_,i)=>[0,i,0]),.01,v=>{const i=Math.round(v*n);return i%2?[.92,.68,.04,0]:[.78,.56,.04,0]},5)},
  // o mesmo fio de perto: as pernas torcidas da corda. Passo de 6 cm
  trama(){const a=PX(8,12),q=PX(4,6),n=15*q;return casca(a,n,(u,v)=>{const y=(v-.5)*.9,f=Math.cos(u*PI2*2-y/.06*PI2),r=.0078*(1+.2*f),// redondo: claro onde olha para o vidro, escuro nos lados e no fundo de cada torcida. Sem isso, colado no vidro, parecia uma tira chata
e=(.16+.84*Math.pow(f*.5+.5,.8))*(.2+.8*Math.pow(Math.max(0,-Math.sin(u*PI2)),.75))*(.86+.14*Math.sin(y*410));return[Math.cos(u*PI2)*r,y,Math.sin(u*PI2)*r,.98*e,.7*e,.07*e,0]})},
  // onde ele sai da lama: um montinho, e uma volta frouxa meio enterrada
  rolo(){const v=[];for(let i=0;i<=PX(30,46);i++){const t=i/PX(30,46),a=t*PI2*1.7+.6,r=.3+.13*Math.sin(t*5);v.push([-.34+Math.cos(a)*r*1.25,.004+.022*Math.sin(t*17+1)+.012*Math.sin(t*41),.1+Math.sin(a)*r])}return junta(cano(v,.015,t=>[.86,.63,.06,.03],4),casca(9,2,(u,w)=>{const a=u*PI2,r=[.17,.08,.015][Math.round(w*2)]*(1+.2*Math.sin(a*3));return[Math.cos(a)*r,[-.02,.03,.05][Math.round(w*2)],Math.sin(a)*r,.78,.72,.6,0]}))},
  // pesinho de 5 kg, peso de arranque e o peso do fundo: ferro com ferrugem
  pesinho(){return junta(caixa(-.05,.05,-.025,.025,-.1,.1,[.34,.17,.1]),caixa(-.012,.012,.02,.05,-.012,.012,[.5,.5,.46]))},
  arranque(){const g=[];for(let i=0;i<5;i++)g.push(caixa(-.3+.01*(i%2),.3,i*.09,i*.09+.075,-.2,.2-.012*(i%2),i%2?[.42,.2,.11]:[.33,.17,.11]));return junta(...g,caixa(-.03,.03,.44,.56,-.03,.03,[.5,.5,.48]))},
  // dois maços de lingotes de ferro, cada um partido num lugar, de canto quebrado e com a sua ferrugem, presos por cintas, com um olhal em cima. Metades de duas cores lisas pareciam pilhas de rádio
  peso(){const g=[],T=[[.21,.125,.08],[.165,.115,.09],[.235,.135,.078],[.15,.11,.092]];
   for(const s of[-1,1]){for(let i=0;i<3;i++)for(const q of[-1,1]){const n=i*4+q+s*2+7,m=-.2+.4*som(n*3.7);for(const[a,b,j]of[[-.44+.05*som(n),m-.006,0],[m+.006,.44-.05*som(n+9),1]]){const c=T[(n+j*3)%4],e=.011*(som(n*1.9+j*5)-.5);g.push(caixa(s*.2+q*.075-.07+e,s*.2+q*.075+.07+e,i*.125,i*.125+.108,a,b,c.map(v=>v*(i<2?.9:.8))),...i<2?[]:[caixa(s*.2+q*.075-.055+e,s*.2+q*.075+.055+e,i*.125+.104,i*.125+.12,a+.016,b-.016,c)])}}for(const z of[-.26,.26])g.push(caixa(s*.2-.158,s*.2+.158,-.006,.386,z-.02,z+.02,[.11,.09,.08]))}
   return junta(...g,caixa(-.36,.36,.386,.42,-.045,.045,[.2,.165,.14]),cano([[-.05,.41,0],[-.045,.5,0],[0,.53,0],[.045,.5,0],[.05,.41,0]],()=>.017,()=>[.34,.3,.26,0],4))},
  // as marcas que o barco e o Grilo deixam
  marcas(){const C=[.5,.46,.38],g=[];for(const s of[-1,1])g.push(fita([[s*.62,.006,-1.2],[s*.62,.006,1.3]],.055,[1,0,0],[0,1,0],C));return junta(...g)},
  buracos(){const g=[];for(const[a,r]of[[1.57,.6],[3.67,.62],[5.76,.58]])for(const[q,c,y]of[[.13,[.68,.63,.53],.004],[.085,[.34,.31,.26],.008]])g.push(leque(Array.from({length:8},(_,i)=>{const e=-i/8*PI2;return[Math.cos(a)*r+Math.cos(e)*q*(1+.2*Math.sin(e*2+a)),y,-Math.sin(a)*r+Math.sin(e)*q]}),[0,1,0],c));return junta(...g)},
  // ---- Os da coluna d'água. Ficam em SOB: montam quando a cena deles chega e saem da placa depois. Tamanho e cor: plano, 3.3
  // cardume de xixarros, de 30 a 40 cm, todos virados para +z, com y para cima. De longe são riscos escuros; um ou outro vira de lado e devolve a luz como espelho
  cardume(){const g=[],n=PX(46,84);for(let i=0;i<n;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/n),z=(som(i+80)+som(i+120)-1)*5,e=Math.sqrt(Math.max(.15,1-z*z/30)),f=som(i*1.7+3),c=f>.8?[[.5,.7,.8],[2.6,2.9,3],[2.4,2.6,2.7]]:[[.08,.12,.16],[.34,.4,.44],[.5,.56,.6]];g.push(peixinho([Math.cos(a)*r*1.9*e,Math.sin(a)*r*1.5*e+.25*(som(i+7)-.5),z],[.3*(som(i+3)-.5),.24*(som(i+5)-.5),1],.3+.1*som(i+9),.13,.07,c))}return junta(...g)},
  // dez peixes-machado de 5 cm: corpo de moeda, barriga reta, espelho dos lados
  machado(){const g=[];for(let i=0;i<10;i++){const a=(som(i)>.5?0:Math.PI)+.9*(som(i+11)-.5);g.push(peixinho([(som(i+20)-.5)*1.5,(som(i+30)-.5)*.75,(som(i+50)-.5)*.7],[Math.cos(a),.35*(som(i+2)-.3),Math.sin(a)],.05+.025*som(i+5),.34,.07,[[.12,.16,.22],[.8,.92,1],[.6,.74,.84]]))}return junta(...g)},
  // lula-de-clarões: manto de 1 m, cabeça, oito braços juntos. Não tem tentáculo comprido. A ponta de dois braços acende; as asas são outra malha
  taningia(){const V=[.34,.085,.06],g=[corpo([[0,.1,.1,.11],[.1,.12,.12,.135],[.2,.1,.1,.1],[.24,.15,.15,.16],[.45,.17,.17,.185],[.7,.13,.13,.14],[.9,.05,.05,.06],[1,.004,.004,.004]],1.3,PX(10,14),PX(12,18),(u,a)=>{const e=.7+.3*Math.cos(a)+.25*som(Math.round(a*3)+Math.round(u*26)*7);return V.map(c=>c*e)})];
   for(let i=0;i<8;i++){const a=(i+.5)/8*PI2,c=Math.cos(a),q=Math.sin(a),l=i==1||i==6?.78:.6+.1*som(i),po=i==1||i==6,A=t=>.07+.11*Math.sin(t*2.4)*(po?1.5:1);g.push(cano([0,.3,.62,1].map(t=>[c*A(t),q*A(t),.6+l*t]),v=>.034*(1-.82*v),v=>po?[.3*(1-v)+.2*v,.09+.2*v,.07+.24*v,.02+.5*v*v*v]:[.36,.1,.07,.02],4));
    if(po)g.push(bola(c*A(1),q*A(1),.6+l+.03,.03,[.55,1,.95,1],6,4,1))}
   for(const d of[-1,1])g.push(bola(.01,d*.118,.5,.045,[.62,.5,.4,0],8,5),bola(.01,d*.14,.505,.03,[.02,.03,.04,0],7,4));return junta(...g)},
  asa(){const P=[[0,.1,-.02],[0,.34,-.1],[0,.6,-.26],[0,.5,-.42],[0,.26,-.56],[0,.05,-.64],[0,.12,-.3]],C=[.3,.08,.06];return{d:P.flatMap((p,i)=>[...p,-.9,.1,.1,...C.map(c=>c*(i>0&&i<5?.75:1.15)),.01]),ix:[6,0,1,6,1,2,6,2,3,6,3,4,6,4,5]}},
  // tubarão-dorminhoco: 4,3 m, roliço, focinho rombudo, duas costas baixinhas e rabo largo. +y é o lado que se vê: olho claro com o fiapo do parasita, cinco fendas, cicatrizes
  dorminhoco(){const{fb}=k(),L=4.3,cor=(u,a,x,y)=>{const f=fb(u*30,a*2.2),e=(.72+.5*f)*(.92+.2*Math.cos(a)),m=som(Math.floor(u*90)*3.1+Math.floor(a*9)*17)>.93?1.35:1;return[.34,.325,.3].map(c=>c*e*m)},T=[[0,.04,.05,.05],[.025,.13,.12,.14],[.07,.2,.19,.22],[.14,.27,.28,.29],[.26,.33,.37,.34],[.42,.34,.38,.34],[.58,.27,.28,.26],[.72,.18,.18,.16],[.84,.11,.1,.085],[.91,.085,.08,.05],[1,.05,.05,.015]],g=[corpo(T,L,PX(12,20),PX(34,64),cor)];
   const B=(p,c=[.27,.26,.245])=>({d:p.flatMap((q,i)=>[...q,.25,.9,.1,...c.map(v=>v*(i%3?1:.8)),0]),ix:p.slice(2).flatMap((_,i)=>[0,i+1,i+2])}),Z=u=>(.5-u)*L;
   g.push(B([[.31,0,Z(.44)],[.44,0,Z(.495)],[.42,0,Z(.52)],[.24,0,Z(.53)]]),B([[.17,0,Z(.7)],[.31,0,Z(.745)],[.27,0,Z(.77)],[.12,0,Z(.775)]]),B([[.04,0,Z(.9)],[.5,0,Z(1.045)],[.42,0,Z(1.07)],[.12,0,Z(1.02)],[-.02,0,Z(1.01)]]),B([[-.03,0,Z(.91)],[-.02,0,Z(1.01)],[-.3,0,Z(1.03)],[-.34,0,Z(1.0)]]));
   for(const s of[-1,1])g.push(B([[-.2,s*.28,Z(.245)],[-.3,s*.62,Z(.31)],[-.33,s*.64,Z(.35)],[-.27,s*.3,Z(.33)]],[.25,.24,.23]),B([[-.2,s*.16,Z(.66)],[-.3,s*.32,Z(.71)],[-.2,s*.13,Z(.73)]],[.25,.24,.23]));
   // o olho, e o copépode pendurado nele
   const PE=(u,a,e=1.012)=>{const c=Math.cos(a);return[c*(c>0?tab(T,u,1):tab(T,u,2))*e,Math.sin(a)*tab(T,u,3)*e,Z(u)]},risco=(l,w,c,la=[0,0,1])=>g.push(fita(l.map(q=>PE(...q)),w,la,[0,1,0],c));
   for(let i=0;i<5;i++)risco([0,.25,.5,.75,1].map(q=>[.176+.0135*i+.008*Math.sin(q*3.1),mix(1.12,2.05,q)]),t=>.0085*Math.sin(Math.PI*(t*.86+.07)),[.07,.065,.06,0]);
   risco([[.03,2.05],[.055,2.2],[.085,2.32],[.115,2.36]],t=>.008*(1-.5*t),[.08,.07,.065,0],[1,0,0]);
   g.push(bola(.075,.192,Z(.06),.031,[.5,.56,.46,.05],8,6),bola(.077,.217,Z(.0595),.0125,[.02,.02,.02,0],6,4),fita([[.07,.222,Z(.062)],[.03,.24,Z(.07)],[-.03,.245,Z(.078)],[-.05,.24,Z(.084)]],t=>.006*(1-.4*t),[0,.1,1],[0,1,0],[.8,.76,.66,.03]));
   // riscos velhos na pele
   for(const[u,h,l,i]of[[.3,.1,.05,.06],[.33,.06,.07,.09],[.5,-.06,.06,-.03],[.36,-.12,.04,.07],[.62,.03,.05,.04]]){const w=tab(T,u,3)*Math.sqrt(Math.max(.1,1-h*h/.11))+.006;g.push(fita([[h,w,Z(u)],[h+i*.5,w+.002,Z(u+l*.5)],[h+i,w-.004,Z(u+l)]],.005,[1,0,0],[0,1,0],[.6,.58,.53,0]))}return junta(...g)},
  // peixe-víbora: 32 cm de bicho fino, cor de metal, com a boca aberta. Os dentes de baixo passam dos olhos; o raio comprido das costas faz arco por cima da cabeça; uma fila de luzinhas na barriga
  vibora(){const L=.32,Z=u=>(.5-u)*L,T=[[0,.002,.001,.004],[.02,.008,.003,.009],[.06,.014,.005,.0115],[.1,.017,.011,.012],[.15,.018,.02,.012],[.24,.017,.021,.0115],[.45,.014,.017,.009],[.7,.009,.01,.006],[.88,.0045,.005,.0032],[1,.002,.002,.001]],DE=[.86,.88,.82,.02],MET=[.3,.4,.42],g=[corpo(T,L,PX(10,14),PX(24,36),(u,a)=>{const e=(.62+.4*Math.pow(Math.abs(Math.sin(a*3+u*70)*Math.sin(a*3-u*70)),.6))*(1+.25*Math.cos(a))*(u<.1?.8:1);return[MET[0]*e,MET[1]*e,(MET[2]+.05*Math.sin(u*40))*e]})];
   const cd=[.16,.2,.2];for(const d of[-1,1]){// queixo, dentes, olho
    g.push(cano([[-.008,d*.0095,Z(.125)],[-.02,d*.0085,Z(.05)],[-.0255,d*.002,Z(-.022)]],v=>.0034-.0012*v,[...cd,0],5));
    for(const[u,h,y]of[[-.012,.033,.0042],[.018,.018,.007],[.045,.011,.008]])g.push(fita([[-.0235+u*.12,d*y,Z(u)],[-.0235+h*.55,d*(y+.003),Z(u-.008)],[-.0235+h,d*(y+.002),Z(u+.004)]],t=>.0013*(1-.85*t),[0,0,1],[0,d,0],DE));
    for(const[u,h,y]of[[.006,.019,.005],[.032,.012,.0075],[.058,.008,.009]])g.push(fita([[.001,d*y,Z(u)],[.001-h*.5,d*(y+.002),Z(u-.004)],[.001-h,d*(y+.001),Z(u+.004)]],t=>.0012*(1-.85*t),[0,0,1],[0,d,0],DE));
    g.push(bola(.0095,d*.0098,Z(.062),.0052,[.66,.78,.74,.05],8,5),bola(.0095,d*.0128,Z(.061),.0031,[.01,.02,.02,0],6,4));
    for(let i=0;i<13;i++){const u=.15+.06*i;g.push(bola(-tab(T,u,2)*.86,d*tab(T,u,3)*.55,Z(u),.0011,[.3,.62,.8,.55],4,2))}}
   g.push(leque([[-.013,0,Z(.11)],[-.019,.0085,Z(.05)],[-.025,0,Z(-.018)],[-.019,-.0085,Z(.05)]],[1,0,0],[.3,.12,.11,0]));
   g.push(cano([[.017,0,Z(.15)],[.036,0,Z(.14)],[.05,0,Z(.11)],[.058,.001,Z(.06)],[.059,.003,Z(0)],[.05,.004,Z(-.07)]],v=>.0009,[.3,.34,.34,0],3),bola(.05,.004,Z(-.07),.0017,[.4,.7,.85,.6],5,3));
   const B=p=>leque(p,[0,1,0],[.2,.26,.28,0]);g.push(B([[.016,0,Z(.15)],[.036,0,Z(.19)],[.014,0,Z(.21)]]),B([[0,0,Z(.97)],[.028,0,Z(1.09)],[.022,0,Z(1.1)],[.002,0,Z(1.03)]]),B([[0,0,Z(.97)],[-.03,0,Z(1.08)],[-.024,0,Z(1.1)],[-.002,0,Z(1.03)]]),B([[-.006,0,Z(.84)],[-.022,0,Z(.9)],[-.004,0,Z(.93)]]),B([[.006,0,Z(.86)],[.016,0,Z(.91)],[.004,0,Z(.91)]]));return junta(...g)},
  // água-viva fantasma: sino de 1,2 m cor de vinho; os quatro braços, de 8,5 m, são outra malha. Ela desce de costas para cima: z é para cima
  sino(){const n=PX(20,32),T=[[0,.4],[.2,.385],[.38,.32],[.52,.2],[.59,.07],[.6,-.02],[.55,-.03],[.4,.1],[.15,.2],[0,.22]];return casca(n,T.length-1,(u,v)=>{const j=Math.round(v*(T.length-1)),a=u*PI2,[r,z]=T[j],q=j>3&&j<7?1+.035*Math.cos(u*PI2*10):1,e=j>5?.5:(.8+.35*Math.pow(Math.abs(Math.cos(u*PI2*10)),6)*(j>1?1:0)+(j==5?.5:0));return[Math.cos(a)*r*q,Math.sin(a)*r*q,z,.24*e,.05*e,.055*e,.01]})},
  bracos(){const g=[],n=PX(26,44);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,d=[],ix=[],l=7.4+1.3*som(i+3);for(let j=0;j<=n;j++){const t=j/n,w=.06+.2*Math.pow(Math.sin(Math.PI*Math.min(1,t*.8+.16)),1.4)*(1-.45*t),tw=a+t*5.5*(i%2?1:-1)+Math.sin(t*9+i)*.5,X=Math.cos(a)*(.16+.24*t)+.16*Math.sin(t*6+i*2)*t,Y=Math.sin(a)*(.16+.3*t)+.22*Math.sin(t*4.5+i*1.7)*t,z=.1-l*t;
     for(const s of[-1,0,1]){const e=(s?1.12:.62)*(.85+.3*som(j*3+i));d.push(X+Math.cos(tw)*w*s-Math.sin(tw)*w*.35*(s?1:0),Y+Math.sin(tw)*w*s+Math.cos(tw)*w*.35*(s?1:0),z,-Math.sin(tw)*.3-.75,Math.cos(tw)*.3,.15,.25*e,.055*e,.058*e,.01)}if(j){const b=j*3;ix.push(b-3,b-2,b,b-2,b+1,b,b-2,b-1,b+1,b-1,b+2,b+1)}}g.push({d,ix})}return junta(...g)},
  // lula-de-cotovelo: corpo de 30 cm e dez braços que saem para os lados, dobram e descem quase 6 m. z é para cima, y é o lado, x é para longe. As abas são outra malha
  magna(){const g=[corpo([[0,.004,.004,.004],[.12,.022,.022,.024],[.35,.05,.05,.056],[.6,.058,.058,.064],[.74,.046,.046,.05],[.78,.05,.05,.056],[.9,.05,.05,.055],[1,.02,.02,.02]],.44,PX(9,12),PX(12,18),(u,a)=>{const e=.8+.25*som(Math.round(a*4)+Math.round(u*30)*5);return u>.76?[.62*e,.36*e,.27*e]:[.5*e,.24*e,.17*e]})];
   for(const d of[-1,1])g.push(bola(-.03,d*.046,-.155,.014,[.02,.02,.03,0],6,4));
   for(let i=0;i<10;i++){const a=(i+.35)/10*PI2,c=Math.cos(a),q=Math.sin(a),r=.34+.24*som(i*3),z0=-.2,z1=-.1-.22*som(i+4),l=3.6+2.3*som(i+8);g.push(cano([[c*.03,q*.03,z0],[c*r*.5,q*r*.5,z1+.03],[c*r,q*r,z1]],v=>.014-.006*v,[.66,.42,.33,.02],4));
    const m=PX(12,18);g.push(fita(Array.from({length:m+1},(_,j)=>{const t=j/m;return[c*(r+.1*Math.sin(t*3+i)),q*(r+.05*t)+.16*Math.sin(t*3.6+i*1.9)*t+.5*t*t*(som(i+6)-.25),z1-l*Math.pow(t,1.15)]}),t=>.0095-.004*t,[0,1,0],[-1,0,0],t=>[.6-.2*t,.53-.17*t,.48-.14*t,.02]))}return junta(...g)},
  aba(){const P=[];for(let i=0;i<=6;i++){const t=i/6;P.push([0,.03+.15*Math.pow(Math.sin(Math.PI*(t*.86+.1)),.8),.215-.25*t])}const C=[.6,.33,.24];return{d:P.flatMap((p,i)=>[0,.02,p[2],-1,0,.1,...C.map(c=>c*.8),.01,...p,-1,0,.1,...C,.02]),ix:P.slice(1).flatMap((_,i)=>[i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2])}},
  // polvo-dumbo: 50 cm. O saco, a cabeça e os olhos; a saia de pele entre os braços é outra malha, e cada orelha também. z é para cima, -x é a frente
  // A cabeça é larga e vira direto a saia: com pescoço fino e as abas em pé ele parecia um boneco de vestido. Os braços passam da pele, e a ponta deles fica solta
  dumbo(){const C=[.64,.5,.49],g=[corpo([[0,.02,.02,.02],[.06,.066,.07,.07],[.2,.104,.11,.108],[.42,.122,.126,.126],[.62,.118,.12,.126],[.82,.108,.114,.12],[1,.112,.12,.118]],.27,PX(12,16),PX(10,15),(u,a)=>{const e=.8+.2*som(Math.round(a*3)+Math.round(u*17)*3)+.14*Math.cos(a)-.14*Math.max(0,u-.6);return C.map(c=>c*e)})];for(const d of[-1,1])g.push(bola(-.05,d*.1,-.045,.033,[.4,.3,.29,0],8,5),bola(-.064,d*.112,-.045,.026,[.02,.02,.03,0],7,4));return junta(...g)},
  saia(){const n=PX(24,40);return casca(n,5,(u,v)=>{const a=u*PI2,k=Math.round(v*5),b=Math.pow(Math.abs(Math.cos(u*PI2*4)),3),z=[0,-.055,-.125,-.2,-.27,-.33][k]*(k>2?.58+.42*b:1),r=[.114,.165,.21,.235,.236,.2][k]*(k>2?.8+.2*b:1),e=(.5+.5*b)*(k>4?.6:1);return[Math.cos(a)*r,Math.sin(a)*r,z,.66*e,.47*e,.46*e,.01]})},
  orelha(){const P=[];for(let i=0;i<=7;i++){const t=i/7,w=.074*Math.pow(Math.sin(Math.PI*(t*.72+.24)),.6);P.push([[w*.75,t*.185,-.05*t*t],[-w*1.2,t*.185,-.05*t*t]])}return{d:P.flatMap(([a,b],i)=>[...a,-.5,0,.85,.52,.38,.36,.01,...b,-.5,0,.85,.66,.5,.48,.01]),ix:P.slice(1).flatMap((_,i)=>[i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2])}},
  // pepino que nada: 22 cm, cor de vinho claro e meio transparente, com a tripa enrolada à vista. O véu que rema é outra malha
  galinha(){const g=[corpo([[0,.018,.018,.02],[.1,.036,.036,.04],[.35,.05,.05,.054],[.65,.052,.052,.056],[.9,.03,.03,.034],[1,.008,.008,.008]],.2,PX(12,16),PX(14,22),(u,a)=>{const tr=Math.exp(-Math.pow((Math.sin(a)*.05-.022*Math.sin(u*15))/.011,2))*(u>.16&&u<.9?1:0)*(Math.cos(a)<.35?1:.3),e=.85+.18*som(Math.round(a*4)+Math.round(u*21)*9);return[.74,.27,.3].map((c,i)=>mix(c*e,[.24,.11,.07][i],tr*.9))})];
   for(let i=0;i<PX(9,14);i++){const a=i/PX(9,14)*PI2;g.push(fita([[Math.cos(a)*.016,Math.sin(a)*.018,.095],[Math.cos(a)*.034,Math.sin(a)*.038,.113],[Math.cos(a)*.036,Math.sin(a)*.042,.103]],t=>.0042*(1-.3*t),[-Math.sin(a),Math.cos(a),0],[-.7,0,.7],[.86,.46,.44,.02]))}
   g.push(leque([[.03,-.04,-.07],[.045,-.075,-.11],[.05,-.04,-.13],[.05,0,-.125],[.05,.04,-.13],[.045,.075,-.11],[.03,.04,-.07]],[-.9,0,.3],[.68,.25,.3,.01]));return junta(...g)},
  // gelatina que afunda: um véu claro de uns 3 metros e meio, com pregas, mais fino na beirada rasgada
  manto(){const g=k().grade(PX(15,24),PX(6,10),(u,w)=>{const c=2*u-1,e=(.5+.32*Math.pow(Math.abs(Math.sin(u*29+Math.sin(w*4))),3)+.2*som(Math.round(u*40)+Math.round(w*9)*7))*(1-.45*w);return[1.75*Math.sin(c*1.45)*(1+.22*w),.9*Math.cos(c*1.5)-w*(1.7+.7*Math.sin(u*9+1)+.55*Math.sin(u*25)),.16*Math.sin(u*29)*(.25+w)+.3*Math.sin(u*5-w*4)+.5*c*c,.52*e,.56*e,.58*e,.01]}),q=g.d;for(let i=0;i<q.length;i+=10)if(q[i+5]>0)for(let j=3;j<6;j++)q[i+j]*=-1;return g},
  veu(){const n=12,d=[],ix=[];for(let i=0;i<=n;i++){const a=mix(-1.9,1.9,i/n),r=.098+.014*(i%2);for(const[q,z]of[[.3,0],[.68,.022],[1,.03+.012*(i%2)]])d.push(-Math.cos(a)*r*q*.9,Math.sin(a)*r*q*1.15,z,-.6,0,.8,...[.84,.36,.4].map(c=>c*(i%2?1:.74)*(.8+.2*q)),.02);if(i){const b=i*3;ix.push(b-3,b-2,b,b-2,b+1,b,b-2,b-1,b+1,b-1,b+2,b+1)}}return{d,ix}},
  // o último peixe: 24 cm de girino pálido. Meio transparente: por baixo da pele se vê o fígado e a sombra da espinha. As duas abas do peito são outra malha
  caracol(){const L=.24,cor=(u,a,x,y)=>{const s=Math.abs(Math.sin(a)),c=Math.cos(a),fi=Math.exp(-Math.pow((u-.3)/.07,2)-Math.pow((c+.35)/.4,2)),es=u>.3?Math.exp(-Math.pow((c-.2)/.16,2))*(.6+.4*((u*46)%1>.5?1:0))*.3:0,cb=u<.26?1:1-.24*cl((u-.26)/.5,0,1),e=cb*(.72+.21*c+.07*c*c*c);return[mix(.93*e,.72,fi*.6)-es*.28,mix(.76*e,.33,fi*.7)-es*.24,mix(.74*e,.26,fi*.75)-es*.16,.03]},
   T=[[0,.001,.001,.002],[.008,.0095,.009,.014],[.03,.0165,.0155,.0215],[.09,.024,.022,.029],[.18,.027,.029,.031],[.28,.025,.031,.027],[.4,.019,.024,.018],[.55,.013,.014,.01],[.72,.008,.008,.0052],[.88,.0045,.0045,.0028],[1,.0015,.0015,.001]],g=[corpo(T,L,PX(14,20),PX(30,44),cor)],n=PX(12,18);
   for(const s of[-1,1]){const d=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,u=mix(s>0?.3:.42,1.03,t),h=tab(T,Math.min(1,u),s>0?1:2),f=.0115*Math.sin(Math.PI*Math.min(1,t*1.15+.06))+.002;for(const q of[0,1])d.push(s*(h*.8+q*f),0,(.5-u)*L,.2,.95,.1,.8-.12*q,.64-.06*q,.64-.02*q,.03);if(i){const b=i*2;ix.push(b-2,b-1,b,b-1,b+1,b)}}g.push({d,ix})}
   for(const d of[-1,1]){g.push(bola(.0115,d*.0235,(.5-.075)*L,.0031,[.03,.02,.03,0],7,4));for(let i=0;i<3;i++)g.push(bola(.001-.004*i,d*(.0185+.002*i),(.5-.03-.014*i)*L,.0011,[.5,.3,.3,0],4,2))}
   // a boca, larga e sem dente à vista
   g.push(fita([-1,-.5,0,.5,1].map(t=>[-.005-.0035*t*t,t*.0165,(.5-.012-.022*t*t)*L+.0012]),.0011,[1,0,0],[0,0,1],[.5,.27,.27,0]));return junta(...g)},
  peito(){const d=[],ix=[],n=16;for(let i=0;i<=n;i++){const t=i/n,a=mix(.55,-1.5,t),ra=i%2,r=(.052*(1-.35*Math.sin(t*3.1))+.014*cl((t-.68)*8,0,1))*(ra?1.05:.94);for(const q of[.12,.6,1]){const e=(1-.5*q*q)*(ra?1:.8);d.push(Math.sin(a)*r*q,Math.cos(a)*r*q*.95,-.016*q-.01*q*q+(ra?.0012:-.0012)*q,.1,.5,.85,.94*e,.77*e*(1-.04*q),.76*e*(1+.04*q),.03)}if(i){const b=i*3;ix.push(b-3,b-2,b,b-2,b+1,b,b-2,b-1,b+1,b-1,b+2,b+1)}}return{d,ix}},
  tatui(){return junta(...tatui(0).map(p=>p[0]))}};
 // o copinho, com o risco da caneta por fora
 const copo3d=i=>{const{r0,r1,h}=COPO,g=[casca(12,4,(u,v)=>{const a=u*PI2,[r,y]=[[0,0],[r0,0],[r1,h],[r1*.88,h],[r0*.86,.006]][Math.round(v*4)],e=.93-(v>.9?.25:0);const q=e*(.74+.26*Math.cos(a+2.5));return[Math.sin(a)*r,y,Math.cos(a)*r,q,q,q*.95,0]})],R=RISCO[i];
  g.push(cano([[0,h*.97,0],[0,h*1.0,0]].map((p,j)=>[p[0],h-.004+j*.008,0]),r1*1.06,[.96,.96,.92,0],10));
  for(const l of R.l){const pt=l.map(([x,y])=>{const a=x*.95,r=mix(r0,r1,y)*1.05;return[Math.sin(a)*r,y*h,-Math.cos(a)*r]});g.push(fita(pt,.0013,j=>{const a=pt[Math.max(0,j-1)],b=pt[Math.min(pt.length-1,j+1)],p=pt[j];return nor(vez([p[0],0,p[2]],[b[0]-a[0],b[1]-a[1],b[2]-a[2]]))},[0,0,-1],[...R.c,0]))}return junta(...g)};
 for(let i=0;i<3;i++)FORMA['copo'+i]=()=>copo3d(i);
 // a gaiolinha: três aros e quatro arames, e a haste que a prende no casco. Ajuste do jogo
 FORMA.gaiola=()=>{const c=[.5,.5,.47,0],ar_=(y,r)=>cano(Array.from({length:PX(9,13)},(_,i)=>{const a=i/PX(8,12)*PI2;return[Math.sin(a)*r,y,Math.cos(a)*r]}),()=>.0014,()=>c,3);return junta(ar_(0,.03),ar_(.09,.042),ar_(.045,.0375),...[.4,1.97,3.54,5.11].map(a=>cano([[Math.sin(a)*.03,0,Math.cos(a)*.03],[Math.sin(a)*.042,.09,Math.cos(a)*.042]],()=>.0013,()=>c,3)),cano([[0,0,0],[.02,-.03,0],[.14,-.06,-.02]],()=>.0028,()=>c,4))};
 // se bichos.js não estiver, ou a placa recusar o programa: a silhueta de 12 m daqui mesmo. Só se monta se precisar
 const vulto=()=>{const{grade,fb}=k(),T=[[0,.05,.05,0],[.02,.9,.62,.1],[.1,1.12,.86,.05],[.25,1.2,1,0],[.36,1.16,1.06,-.02],[.5,1.05,1,0],[.64,.78,.7,.04],[.78,.46,.36,.08],[.9,.24,.15,.06],[1,.1,.08,.04]],E=.8,c=grade(18,10,(u,v)=>{const a=v*PI2,q=.11+.05*fb(u*9,v*6);return[Math.sin(a)*tab(T,u,2)*E,(Math.cos(a)*tab(T,u,1)+tab(T,u,3)*4)*E,(.5-u)*12,q,q*1.05,q*1.12,0]},-1),
  asa=(p,ix)=>({d:p.flatMap(q=>[...q,0,1,0,.1,.1,.11,0]),ix});return junta(c,...[-1,1].map(s=>asa([[0,.16,-5.5],[0,.16,-6.1],[s*1.9,.2,-6.7],[s*1.1,.2,-5.7]],[0,1,2,0,2,3])),...[-1,1].map(s=>asa([[s*.64,-.5,2.5],[s*.64,-.5,1.7],[s*1.36,-1,1.4]],[0,1,2])))};

 // ---------- Onde a lama está ----------
 // a malha do chão e a do patamar são do outro arquivo: daqui só se guardam os lugares e os triângulos, para pousar cada coisa na altura certa
 const solo={};
 const guarda=n=>{const F=k().FORMA;if(!F||!F[n]||solo[n])return;const g=F[n](),N=g.d.length/10,p=new Float32Array(N*3);for(let i=0;i<N;i++)for(let j=0;j<3;j++)p[i*3+j]=g.d[i*10+j];solo[n]={p,ix:Uint16Array.from(g.ix)}};
 // alturas de uma lista de pontos [x,z], nos eixos da malha. Sem a malha, ou fora dela, zero
 function alturas(n,pt){const s=solo[n],o=pt.map(()=>null);if(!s)return o.map(()=>0);let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const[x,z]of pt){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);e=Math.max(e,z)}const{p,ix}=s;
  for(let t=0;t<ix.length;t+=3){const i=ix[t]*3,j=ix[t+1]*3,l=ix[t+2]*3,ax=p[i],az=p[i+2],bx=p[j],bz=p[j+2],cx=p[l],cz=p[l+2];if(Math.max(ax,bx,cx)<a||Math.min(ax,bx,cx)>b||Math.max(az,bz,cz)<c||Math.min(az,bz,cz)>e)continue;const q=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(q)<1e-9)continue;
   for(let h=0;h<pt.length;h++){const x=pt[h][0]-cx,z=pt[h][1]-cz,u=((bz-cz)*x+(cx-bx)*z)/q,v=((cz-az)*x+(ax-cx)*z)/q;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;const y=u*p[i+1]+v*p[j+1]+(1-u-v)*p[l+1];if(o[h]===null||y>o[h])o[h]=y}}return o.map(y=>y===null?0:y)}
 const m12=v=>((v%12)+12)%12;
 // o chão repete a cada 12 m: o ponto do mundo vira o da malha
 const noChao=pt=>alturas('chao',pt.map(([x,z])=>[m12(x+6)-6,m12(z+6)-6]));
 // rastro de pepino: uma curva que passa pelos pontos, deitada na lama
 function rastro(pt,alt){const q=[],n=7;for(let i=0;i<pt.length-1;i++){const a=pt[Math.max(0,i-1)],b=pt[i],c=pt[i+1],e=pt[Math.min(pt.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,f=h=>.5*(2*b[h]+(c[h]-a[h])*t+(2*a[h]-5*b[h]+4*c[h]-e[h])*t*t+(3*b[h]-a[h]-3*c[h]+e[h])*t*t*t);q.push([f(0),f(1)])}}
  const y=alt(q),d=[],ix=[];q.forEach((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=nor([b[1]-a[1],0,a[0]-b[0]]),f=.8+.2*som(i);for(const[s,c]of[[-1,[.7,.65,.54]],[0,[.4,.365,.3]],[1,[.84,.78,.66]]])d.push(p[0]+l[0]*s*.03,y[i]+(s?.004:.012),p[1]+l[2]*s*.03,s*l[0]*.4,.9,s*l[2]*.4,...c.map(v=>v*(s?1:f)),0);if(i){const b=i*3;ix.push(b-3,b-2,b,b-2,b+1,b,b-2,b-1,b+1,b-1,b+2,b+1)}});return{d,ix}}
 const VOLTAS=[[0,0],[-.42,.3],[-1.1,.75],[-1.5,1.7],[-.7,2.5],[.7,2.9],[2.4,4]];

 // ---------- O cachalote ----------
 // O corpo, os ossos e a pele são os de bichos.js, no tamanho daqui (12 m). O programa é outro: a luz da fossa, sem céu. As contas de agua() e sai() são as de fossa3d.js: mudou lá, mude aqui
 const CACH='physeter-macrocephalus',BI=()=>typeof BICHOS!='undefined'&&BICHOS._&&BICHOS._.COR_V&&BICHOS._.placa&&BICHOS.Q&&BICHOS.Q[CACH]?BICHOS:null;
 const PROJ=`uniform mat3 C;uniform vec3 cp;uniform float ft,asp;vec4 proj(vec3 w){vec3 v=(w-cp)*C;const float n=.05,f=160.;return vec4(v.x/(ft*asp),v.y/ft,(v.z*(f+n)-2.*f*n)/(f-n),v.z);}`;
 const PELE_F=()=>`#version 300 es
precision mediump float;uniform sampler2D pel;uniform vec3 amb,wt,wh,wb,fa[2],fd[2];uniform float fk,fe,nev,lz;in vec3 wp;in vec3 wn;in vec2 uv;in vec4 ex;out vec4 o;
float b2(vec2 a){a=mod(floor(a),4.);return fract(a.x*.5+a.y*a.y*.75);}float by(vec2 p){return b2(p*.5)*.25+b2(p);}
vec3 sai(vec3 c){c=sqrt(clamp(c,0.,1.));c+=lz*c*(1.-c);c=floor(c*40.+by(gl_FragCoord.xy)*.94)*.025;return c*c;}
vec3 agua(vec3 d){float u=max(d.y,0.);return mix(wb,wh,smoothstep(-.6,.14,d.y))+(wt-wh)*(u*u*.7+u*.3);}
void main(){float D=length(wp);vec3 e=wp/max(D,.01),n=normalize(wn);if(dot(n,e)>0.)n=-n;vec3 c=${leve()?'texture2D':'texture'}(pel,uv).rgb;if(ex.x>.96)c=vec3(.1);c*=min(1.,.4/max(max(c.r,c.g),.01));
 float q0=max(n.y+.12,0.);vec3 l=amb*(.03+2.3*q0*q0*q0*(1.-.7*step(.93,q0))+.16*q0+.3*max(n.x*.8-.1,0.)*max(n.x*.8-.1,0.)+.16*pow(1.-abs(dot(n,e)),3.)*step(0.,n.y));for(int i=0;i<2;i++){vec3 q=wp-(i==0?fa[0]:fa[1]);float d=length(q);l+=fk*(i==0?fe:1.)*smoothstep(.72,.97,dot(q,i==0?fd[0]:fd[1])/max(d,.01))/(1.+d*d*.05)*max(.12-dot(n,q)/max(d,.01)*.88,0.)*exp(-vec3(.165,.085,.065)*(d+D));}
 o=vec4(sai(mix(agua(e),c*l,exp(-D*nev))),1.);}`;
 let pele=null,recusou=0,ruido=null,ult=null;const E=new Float64Array(40),NO=new Float32Array(36),NI=new Float32Array(36),NA=new Float32Array(36),MB=new Float64Array(9);
 const larga=gl=>{if(pele&&gl){for(const s of gl.getAttachedShaders(pele.p)||[])gl.deleteShader(s);gl.deleteProgram(pele.p)}pele=null};
 // pede a malha e a pele com antecedência. ja: a cena começou sem elas (atalho, foto): monta de uma vez
 function chama(ja){const b=BI();if(!b||recusou)return false;if(b.chama(CACH))return true;if(!ja)return false;const t=performance.now();for(let i=0;i<9000&&performance.now()-t<1500&&!b.pronto(CACH);i++){b.quadro(0);b.chama(CACH)}const gl=FP.ctx.gl;gl.activeTexture(gl.TEXTURE7);return b.pronto(CACH)}
 function baleia(d,U,R,P,o){const b=BI(),{gl,set,prog}=FP.ctx,V=FOSSA.V;if(!b||recusou||!b.pronto(CACH))return false;
  if(!pele)try{pele=prog(b._.COR_V(PROJ,0),PELE_F(),b._.placa().cor)}catch(e){recusou=1;console.warn('FOSSA: cachalote sem pele',e&&e.message);return false}
  const e=b.Q[CACH],_=b._,I=_.ind,L=12,m=_.M3[CACH],n=m.nv[leve()?1:0];E.fill(0);E[I.SR]=4;E[I.R+1]=o.bate;E[I.R+2]=o.am;for(let i=0;i<4;i++){E[8+i]=o.arco[i];E[12+i]=o.lado[i]}_.ossos(E,e,L,NO,NI);_.giro(R[0],R[1],R[2],MB);
  set(pele,{lz:FOSSA.V.lz,C:U.C,cp:U.cp,ft:U.ft,asp:U.asp,wt:U.wt,wh:U.wh,wb:U.wb,fa:U.fa,fd:U.fd,fk:U.fk,fe:U.fe,pel:7,amb:o.amb,nev:o.nev,no:NO,ni:NI,na:NA,Rb:Array.from(MB),bp:P,L,vp:e.pv.p,vt:e.pv.t,vb:e.pv.b,pd:[o.nad,-.25,-1.15,.1],pe:[o.nad,-.25,-1.15,.1],pm:0,pp:0,cd:[0,0,.03],tr:[0,-.6],ou:[0,0],do:[1,e.pv.d]});
  gl.bindTexture(gl.TEXTURE_2D,m.tx);gl.bindVertexArray(n.va);gl.drawElements(gl.TRIANGLES,n.n,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,ruido);V.tri+=n.n/3;V.chamadas++;return true}

 // ---------- Montar e largar ----------
 const VEU=[['p',3],['c',4],['u',2]],LUZES=8;let fila=null,total=1;
 const faz=(n,g)=>{if(M[n])FOSSA.V.apaga(M[n]);M[n]=FOSSA.V.malha(g.d,g.ix)},some=n=>{if(M[n]){FOSSA.V.apaga(M[n]);delete M[n]}};
 // as malhas de quem passa na coluna d'água: PECAS diz quais são de cada cena. Montam uma por quadro na cena de antes, e saem da placa quando ela acaba: a memória da TV não dá para todos juntos
 const PECAS={queda1:['cardume'],queda2:['dorminhoco'],camada:['machado'],clarao:['taningia','asa'],tubarao:['dorminhoco'],vibora:['vibora'],fantasma:['sino','bracos'],magna:['magna','aba'],dumbo:['dumbo','saia','orelha'],galinha:['galinha','veu'],peixe:['caracol','peito'],manto:['manto'],sifonoforo:['sifonoforo'],atolla:['atolla']},DOMAR=['pepino','nadador','peso','arranque','xeno','rolo'],SOB=Object.values(PECAS).flat();
 const pega=n=>{if(!M[n])faz(n,FORMA[n]());return M[n]};
 function apronta(d){const l=d.L&&d.L[d.f],c=l&&l[d.j]?[l[d.j].cena,l[d.j+1]&&l[d.j+1].cena,l[d.j+2]&&l[d.j+2].cena]:[d.f=='boia'||d.f=='queda1'?'queda1':d.f=='agua'||d.f=='queda2'&&d.z<172?'queda2':''];if(d.f=='penumbra'&&l&&d.j>=l.length-1)c.push(d.L.escuro[0].cena,d.L.escuro[1].cena);if(d.f=='escuro'&&d.cena=='corre'&&l[d.j]&&l[d.j].seg>=7)c.push(d.z1>4000?'manto':'fantasma');const q=c.flatMap(x=>PECAS[x=='encontro'?d.encontro:x]||[]);for(const n of SOB)if(M[n]&&!q.includes(n)){some(n);return}for(const n of q)if(!M[n]){faz(n,FORMA[n]());return}}
 const NAFILA=Object.keys(FORMA).filter(n=>n!='tatui'&&!SOB.includes(n));
 B.fatia=(ms=2)=>{const V=FOSSA.V;if(!V||!V.prog.solido)return 0;
  if(!fila){fila=[...NAFILA.map(n=>()=>faz(n,FORMA[n]())),()=>{M.luz=V.malha(new Float32Array(LUZES*24*9),null,VEU,'feixe',1)},()=>guarda('beira'),()=>guarda('chao')];total=fila.length}
  const t=performance.now();while(fila.length){fila.shift()();if(performance.now()-t>=ms)break}return 1-fila.length/total};
 B.esquece=()=>{for(const n in M)delete M[n];for(const n in solo)delete solo[n];fila=pele=ruido=ult=null;recusou=0;mem.d=null};
 B.bytes=()=>Object.values(M).reduce((a,m)=>a+m.by,0);
 B.solta=()=>{larga(FP.ctx&&FP.ctx.gl);for(const n in M)FOSSA.V.apaga(M[n]);B.esquece()};

 // ---------- Um quadro ----------
 // mem: o que precisa lembrar de um quadro para o outro. Anda com d.T, nunca com a conta de quadros
 const mem={d:null},brilho=[];
 const zera=d=>{for(const n of['rastroA','rastroB','vivos'])some(n);Object.assign(mem,{d,pat:null,T:d.T,f:'',longe:d.farol?38:15,fio:d.fio.roca?1:0,corre:0,arr:d.arr,ps:d.ps,sub:d.subindo,q:[],cam:-1,pzF:0,x0:0,z0:0,puxa:d.v<-1.2?-1:1,copo:d.copo,acende:-9,baleia:0,cx:0,mac:null,px:null,bur:0})};
 // luz somada: um disco virado para quem olha, apagado na beirada. Nunca passa de 2% da tela
 const luzinha=(p,r,c,a)=>{if(brilho.length<LUZES&&a>.01)brilho.push([p,r,c,a])};
 const chega=(v,a,q)=>v+(a-v)*q;
 // um caminho macio que passa pelos pontos [hora, valor] de K
 const curva=(u,K)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],s=cl((u-a[0])/h,0,1),m=j=>{const p=K[Math.max(j-1,0)],q=K[Math.min(j+1,K.length-1)];return(q[1]-p[1])/(q[0]-p[0])*h};return a[1]*(2*s*s*s-3*s*s+1)+m(i)*(s*s*s-2*s*s+s)+b[1]*(3*s*s-2*s*s*s)+m(i+1)*(s*s*s-s*s)};
 B.desenha=(d,U,pi_)=>{const cla=U.ar||d.z<600?0:(FOSSA.V.lz||0)*1.5*(.15+.85*d.farol*(d.lus===undefined?1:d.lus))*(1-(d.apagado||0)),pinta=cla?(m,q)=>pi_(m,{cla,...q}):pi_,{roda,vezes,sm,OLHO}=k(),z=d.z,t=d.T,c0=FOSSA.chaoEm(d),chao=c0===null?-99:-c0-OLHO,bl=typeof S!='undefined'&&S.bl,i=d.i,ar=U.ar,vivo=1-(d.apagado||0),far=d.farol*(d.lus===undefined?1:d.lus),gl=FP.ctx.gl;ult=U;if(!ruido)ruido=gl.getParameter(gl.TEXTURE_BINDING_2D);// o ruído que V deixou preso na unidade 7: quem troca devolve
  if(mem.d!=d||t<mem.T-.01)zera(d);const dt=Math.max(0,t-mem.T),pq=c=>1-Math.exp(-dt*c);mem.T=t;if(mem.f!=d.f){mem.f=d.f;if(d.f=='fica')mem.pzF=(d.pz||0)-(d.motorE?d.andou||0:0);if(d.f=='fica'){some('rastroB');some('vivos')}if(d.f=='grilo'||d.f=='beirada'){mem.x0=d.px||0;mem.z0=d.pz||0}}
  const luzFora=U.ca.map((v,j)=>v*1.1+(far*vivo)*[.46,.52,.5][j]+[.01,.012,.01][j]*vivo);

  // ---- o copinho amarrado do lado de fora, no canto de baixo. Isopor boia: na descida ele puxa para cima, na subida a água o empurra para baixo, e no ar ele pende
  // encolhe com a pressão até a metade. A conta é estimada: as bolhas do isopor fecham quase todas no primeiro quilômetro
  // ele vai solto dentro de uma gaiolinha de arame, feita na medida dele: o arame não encolhe, e é por ele que se vê quanto o copo encolheu
  if(d.f=='navio'?d.k>1:i>0&&i<17){mem.puxa=chega(mem.puxa,ar||d.v<-1.1?-1:1,pq(1.6));const e=.5+.5*Math.exp(-Math.max(d.mz||0,z,0)/520),N=U.N,no=[.222,-.158,.5],fo=1-e,am=ar?[.9,.9,.88]:luzFora.map(v=>v*1.25),y=mix(.002,.088-.08*e,sm(-1,1,mem.puxa))+Math.sin(t*3.1)*.0012*Math.abs(d.v),b=fo*(.5+.35*Math.sin(t*.7))*(mem.puxa<0?-.6:1);
   pinta(M['copo'+(d.copo||0)],{R:vezes(N,poeEscala(giro(.45,b*.3,b),e)),P:roda(N,[no[0]+Math.sin(t*.5)*.02*fo,no[1]+y,no[2]-.01*fo]),amb:am,nev:0,gr:[8,20,.2,0],con:.1});
   // arame mais fino que um ponto da imagem virava traços soltos: ele engrossa até caber em um
   pinta(M.gaiola,{R:N,P:roda(N,no),amb:am.map(v=>v*.8),nev:0,con:.1,gor:Math.max(0,.74*U.ft/FP.H-.0013)})}
  mem.copo=d.copo;

  // a altura delas se conta em d.neve, o quanto o barco andou de verdade: a fundura do mostrador às vezes corre
  const ne=d.neve||0;
  // ---- o que cai do barco: o peso de arranque aos 92 m, os pesinhos, e o peso do fundo. Aparecem na vigia dos pés
  if(mem.arr&&!d.arr&&!d.subindo)mem.q.push({n:'arranque',T:t,z:ne,v:d.v,x:0,Z:.75,vt:3.4,g:.5});if(d.ps<mem.ps)for(let j=d.ps;j<mem.ps;j++)mem.q.push({n:'pesinho',T:t,z:ne,v:d.v,x:j%2?.28:-.28,Z:.62,vt:2.5,g:2.2});if(d.subindo&&!mem.sub)mem.q.push({n:'peso',T:t,z:ne,v:d.v,x:0,Z:.5,vt:2.2,g:.06,px:d.px||0,pz:d.pz||0});
  mem.arr=d.arr;mem.ps=d.ps;mem.sub=d.subindo;
  if(mem.q.length){mem.q=mem.q.filter(q=>t-q.T<16);for(const q of mem.q){const s=t-q.T,cai=q.z+q.v*s+(q.vt-q.v)*(s-.4*(1-Math.exp(-s/.4))),y0=q.n=='pesinho'?-1.15:-1.05;let y=y0-(cai-ne),pou=0;if(y<chao+.02){y=chao+.01;pou=1}if(y<-34||y>1)continue;const g=pou?q.g*2:s*q.g;
    pinta(M[q.n],{R:pou?giro(q.x*3+.3,0,0):giro(g*.7,g*.9,g*.3),P:[q.x-(q.px===undefined?0:(d.px||0)-q.px),y,q.Z-(q.pz===undefined?0:(d.pz||0)-q.pz)],gr:[2,6,.6,0],con:.4,...(z<200?{amb:U.ca.map(v=>v*2.2),nev:.03}:{})})}}

  // ---- entre o meio do cabo e a ponta dele, um tubarão que só se vê contra o azul: entra por trás do cabo, a uns 10 m, desce junto por dez segundos e vira para longe. Só a forma. Não faz som, não conta no álbum e nada o aponta (ajuste do jogo)
  if(!bl&&d.f=='queda2'&&z>136&&z<171){const u=(z-136)/35,l=i&&d.semente%2?1:-1,f=nor([-l*(1-.9*u*u),-.5-.15*u,.12+1.15*u*u]),x=l*(6.2-15.5*u+6*u*u),y=-2.7+6.9*u,Z=9+15*u*u*u;
   pinta(pega('dorminhoco'),{R:eixo(f,[0,1,.05*Math.sin(t*.4)]),P:[x,y,Z],nado:[.09,t*2.3,1.1,1.2],amb:U.ca.map(v=>v*1.6+.0005),nev:.021+.05*sm(.72,1,u)+.06*(1-sm(0,.14,u)),con:0})}

  // ---- cachalote. Ele mergulha de cabeça para baixo a 1,45 m/s e o barco cai a 2,17: a cauda chega primeiro, e os 12 m passam em 17 s
  if(!bl&&d.encontro=='cachalote'&&!d.subindo&&(d.f=='queda2'||d.f=='penumbra')){const perto=d.f=='penumbra'&&z>503&&z<600;if(!perto||!mem.baleia)mem.baleia=chama(perto)||perto?1:0;
   // com o farol aceso ele se afasta, sem pressa de quem foge
   mem.longe=perto?chega(mem.longe,d.farol?34:8.4,pq(d.farol?.16:.07)):d.farol?34:8.4;
   if(perto){const y=(z-547.7)*.333,vem=1-sm(505,524,z),D=mem.longe+vem*9,T=t*PI2/5.2,// o corpo inteiro trabalha: a onda da batida corre pelas costas, a cabeça responde ao contrário e ele rola um pouco. Com a batida curta de antes parecia estátua
o={bate:T,am:.34,arco:[.06-.05*Math.sin(T+.9),-.03+.05*Math.sin(T+.2),-.02+.07*Math.sin(T-.7),.06*Math.sin(T-1.3)],lado:[.03*Math.sin(t*.37),.02,.05+.05*Math.sin(t*.31),0],nad:-.95+.16*Math.sin(t*.43),// de perto ele não é só um vulto: o dorso está virado para cima e devolve a luz que desce, com as rugas e os riscos da pele. A barriga some na água
amb:U.ca.map((v,j)=>v*[30,25,21][j]+.002),nev:(D>25?.013:.034)+.06*sm(572,600,z)*(D>25?1:.4)+vem*.02},P=[.2+Math.sin(t*.13)*.25+vem,y,D];
    if(!baleia(d,U,[Math.PI-.95+.05*Math.sin(t*.23),-1.02+Math.sin(t*.17)*.02+.035*Math.sin(T+.6),.09*Math.sin(t*.29)],P,o)){if(!M.vulto)faz('vulto',vulto());pinta(M.vulto,{R:giro(.7,-Math.PI/2+.06,0),P,nado:[.004,T,.35,2],nev:o.nev,gr:[.05,.2,.3,0],amb:o.amb})}}}

  // ---- sifonóforo: 18 m de fio em pé, parado na água. O barco é que passa por ele, a 2,1 m/s. Os sinos vêm por último
  if(d.cena=='sifonoforo'||d.cena=='encontro'&&d.encontro=='sifonoforo'){const e=d.cena=='encontro',q=z-d.z1,y=q-(e?7.5:1.9)-18,D=e?1.75:1.5;if(y<3.2&&y+18>-3){const am=U.ca.map((v,j)=>v*1.5+(e?.004:0)+[.36,.42,.44][j]*far*vivo),R=giro(1.15,Math.PI/2,0),P=[.28+.05*Math.sin(t*.3),y,D];
    pinta(pega('sifonoforo'),{R,P,nev:.05,nado:[.00012,t*.6283,.42,19],amb:am,bri:.25+.75*far*vivo,gr:[3,9,.2,0],con:.15});
    // com o farol apagado, uma vez só, um pedaço dele acende e corre
    if(e&&far<.3){const s=d.tr-7.5;if(s>0&&s<1.1){const h=-y+mix(-1.3,1.6,s/1.1),c=[Math.sin(h*.9)*.1+Math.sin(h*2.3+1)*.035,Math.cos(h*.7)*.05,h],p=roda(R,c).map((v,j)=>v+P[j]),f=Math.sin(s/1.1*Math.PI);pinta(M.corrente,{R,P:p,bri:f*.9,nev:.02,con:0});luzinha(p,.24,[.2,.5,1],f*.3)}}}}

  // ---- águas-vivas de coroa: três, uma depois da outra, da mais longe para a mais perto. Cada uma pulsa, e acende a roda azul uma vez só quando o barco mexe a água perto dela. Uma só passava depressa demais para se ver (ajuste do jogo; o pulso também)
  const o=d.L&&d.L[d.f]&&d.L[d.f][d.j],q0=z-d.z1,am=(a,f)=>U.ca.map((v,j)=>v*a+[.3,.335,.35][j]*f*far*vivo+.002);apronta(d);
  if(d.cena=='encontro'&&d.encontro=='atolla'){const e=.9;[[.95,2.7,2.7,.85,.95],[-.5,1.7,4.7,.6,.42],[.1,1.05,6.6,.42,.2]].forEach(([x,D,a,r,l],i)=>{const y=(q0*e-a)*r;if(y<-.9*D||y>.95*D)return;const s=Math.sin(d.tr*PI2/1.5+i*2),c=1+.11*s,P=[x+.05*Math.sin(d.tr*.9+i),y,D],R=vezes(giro(.5+i*1.9,-.62+.25*i,.3-.35*i),[c,0,0,0,1-.16*s,0,0,0,c]),n=(y+l)/[1.3,.8,.55][i];pinta(pega('atolla'),{R,P,amb:am(1.2,[1.2,1.6,2.3][i]),gr:[7,21,.3,0],con:.12,bri:1});
    if(n>0&&n<1.05){const g=Math.sin(Math.min(1,n/1.05)*Math.PI);pinta(M.roda,{R:vezes(R,giro(n*5.5,0,0)),P,bri:g*1.6,nev:.02,con:0});luzinha(P,.2+.07*D,[.18,.48,1],g*(.4+.05*D))}})}

  // ---- quem vive na coluna d'água, de faixa em faixa: plano, 3.3. RV põe de pé quem nasceu com z para cima, com o lado da malha no lado da janela. y cresce quando o barco desce: cada um entra por baixo e sai por cima
  const RV=[0,0,1,1,0,0,0,1,0],lado_=R=>vezes(R,[1,0,0,0,-1,0,0,0,1]),no_=(R,P,v)=>roda(R,v).map((x,j)=>x+P[j]),pe=(R,c,h)=>vezes(R,[c,0,0,0,c,0,0,0,h]),rola=a=>giro(0,0,a);
  // o cardume cruza a janela duas vezes: por longe, embaixo do navio, e depois mais perto, voltando. A forma toda ondula, como uma coisa só
  if((d.f=='queda1'&&d.k==2||d.f=='agua')&&z>15&&z<66){const m=pega('cardume'),a=U.ca.map(v=>v*1.1);for(const[z0,D,g,v]of[[31,6.2,-1,.62],[47,3.9,1,.5]]){const y=(z-z0)*.36,x=g*(z-z0)*v+g*.5;if(Math.abs(x)<9&&y>-4.5&&y<4.5)pinta(m,{R:giro(g*(Math.PI/2+.12),0,0),P:[x,y,D],nado:[.006,t*1.5+g,.55,5],amb:a,nev:.035,con:.1})}}
  // na camada dos 500 m, moedas de prata que param, veem o barco e saem de lado de uma vez
  if(d.f=='penumbra'&&z>470&&z<545){const V=mem.mac||(mem.mac=[0,0,0]);for(let i=0;i<3;i++){const y=(ne*.36+i*1.35)%4.05-1.9,D=1.15+.42*i;if(y<-1.2)V[i]=z>472&&z<520?1:0;if(!V[i]||y<-.7*D)continue;const u=Math.max(0,y-.02-.12*i),f=u?1-Math.exp(-u*3.2):0,g=i%2?1:-1;if(f>.96)continue;pinta(pega('machado'),{R:giro(i*.4-.3,0,0),P:[g*(.12+2.4*f),y-.3*f,D+.5*f],amb:U.ca.map(v=>v*5+.012),nev:.04,con:.1})}}
  // lula-de-clarões. Dois clarões no escuro, o segundo mais perto. No terceiro as luzes cruzam a janela, e atrás delas vem um corpo maior do que o pedaço que elas clareiam. Clarão de 1,2 a 1,6 s, asas de uma batida por segundo e a velocidade são lidos; o caminho é ajuste do jogo
  if(d.cena=='clarao'){const s=d.tr,F=(a,b)=>s>a&&s<b?Math.min(1,(s-a)/.1)*Math.min(1,(b-s)/.45):0,VE=[.2,.76,1],par=(p,g,r,a)=>{for(const e of[-1,1]){const c=[p[0]+g[0]*e,p[1]+g[1]*e,p[2]];luzinha(c,r,VE,a*.5);luzinha(c,r*.28,[.7,.95,1],a)}};
   par([-3.1+.5*s,-1.7+.25*s,9],[.3,.09],1.05,F(.7,2.1)*.55);par([2.75-.45*(s-2.9),.1+.2*(s-2.9),5],[-.13,.22],.8,F(3,4.4)*.8);
   const u=s-4.9;if(u>-.4&&u<3){const x=2.6-2.55*u,f=nor([-1,.16-.1*u,-.1+.06*u]),R=eixo(f,[.1,.5,-.85]),P=[x,-.62+.3*u,2.35+.12*u*u],g=F(5,6.5),a=U.ca.map((v,j)=>v*1.1+g*[.28,.6,.54][j]+far*vivo*[.3,.33,.33][j]+[.004,.007,.009][j]),h=.15+.55*Math.sin(t*PI2),Q={amb:a,gr:[2,7,.3,0],con:.25,nev:.06,bri:.08+g*.9};pinta(pega('taningia'),{R,P,...Q});for(const r of[R,lado_(R)])pinta(pega('asa'),{R:vezes(r,rola(h)),P,...Q});
    if(g>0)for(const e of[1,6]){const c=(e+.5)/8*PI2,A=.07+.165*Math.sin(2.4),p=no_(R,P,[Math.cos(c)*A,Math.sin(c)*A,1.41]);luzinha(p,.5,VE,g*.5);luzinha(p,.13,[.75,1,.97],g)}}}
  // Os três grandes. uu: que parte da cena já passou. Primeiro só um pedaço, na beira da luz; depois nada; depois ele volta, mais perto, e encosta (o som sai em ronda, fossa.js). O barco está quase parado, e por isso o caminho é a partir dele. Caminhos e tempos são ajuste do jogo
  const uu=o?d.tr/o.seg:0;
  // tubarão-dorminhoco: some um rabo na direita. Volta pela esquerda, devagar, e o olho para diante do vidro; aí ele vira para cá, sai da luz, e o focinho bate no casco. Depois vira para longe. Nunca se vê inteiro. Nada a uns dois palmos por segundo
  if(d.cena=='tubarao'&&(uu<.36||uu>.42)){const A=uu<.4,g=A?0:curva(uu,[[.42,-.1],[.55,-.1],[.7,.82],[.745,.72],[.9,-.85],[1,-1]]),f=A?[.94,.06,.34]:nor([Math.cos(g),mix(.02,-.2,sm(.75,.95,uu)),-Math.sin(g)]),P=A?[curva(uu,[[0,2.3],[.36,6.1]]),.35,4.1+uu*2.5]:[curva(uu,[[.42,-4.4],[.54,-2.5],[.62,-2.05],[.735,-1.25],[.85,-.85],[1,.6]]),curva(uu,[[.42,.1],[.62,.12],[.735,.02],[1,-1.2]]),curva(uu,[[.42,2.9],[.62,2.75],[.735,2.02],[.85,2.5],[1,6.4]])],q=.016*sm(.66,.72,uu)*(1-sm(.76,.84,uu))*vivo;/* encostado no vidro, só a luz da cabine o alcança */
   pinta(pega('dorminhoco'),{R:lado_(eixo(f)),P,nado:[.04+.02*sm(.75,.9,uu),t*(A?1.5:1)+(A?0:2*sm(.75,1,uu)),1.35,.9],amb:am(1,.1).map((v,i)=>v+q*[.9,1.15,1][i]),gr:[1.1,4.3,.5,0],con:.6,nev:.1})}
  // água-viva fantasma: primeiro só os panos, pendurados na beira da luz, e não se vê de quê. Depois o sino sobe pela frente do vidro, e os quatro braços passam, e continuam passando, cada vez mais perto. Lida a medida; o pulso e o balanço são ajuste do jogo
  if(d.cena=='fantasma'&&(uu<.37||uu>.42)){const A=uu<.4,s=Math.sin(t*PI2/5.5),y=A?curva(uu,[[0,3.9],[.37,5.2]]):curva(uu,[[.42,-3.3],[.6,-.35],[.76,1.35],[.88,3.1],[1,5.4]]),R=vezes(giro(.3,.12+.05*Math.sin(t*.3),.16),RV),P=[A?curva(uu,[[0,-1.1],[.37,-3.3]]):.1+.06*y,y,A?4.3:curva(uu,[[.42,3.3],[.76,2.45],[1,2]])],Q={amb:am(1,.2),gr:[1.5,5,.5,0],con:.45,nev:.12};if(y<3.4)pinta(pega('sino'),{R:pe(R,1-.07*s,1+.12*s),P,...Q});pinta(pega('bracos'),{R,P,...Q,nado:[.0042,t*.55,.75,-.3]})}
  // lula-de-cotovelo: primeiro só fios, que descem do alto e arrastam no vidro. Largam. Depois o corpo, pequeno, chega e fica ali na frente, com o barco, e os fios não acabam. As abas ondulam devagar, e ela não liga para a luz (lido); uma delas já bateu num submersível e ficou enroscada (lido, Vecchione em 2002)
  if(d.cena=='magna'&&uu>.03&&(uu<.47||uu>.5)){const A=uu<.48,y=A?curva(uu,[[.03,3.4],[.2,1.5],[.38,1.7],[.47,4.5]]):curva(uu,[[.5,-2.6],[.63,.05],[.87,.3],[1,4]]),R=vezes(giro(A?-.3+uu*.8:.5+.5*(uu-.6),.04,(A?.05:.07)+.02*Math.sin(t*.4)),RV),P=[A?curva(uu,[[.03,.5],[.2,.28],[.47,-.45]]):.34+.05*Math.sin(t*.35),y,A?.92:curva(uu,[[.5,3.7],[.63,3.1],[.87,2.75],[1,2.6]])],Q={amb:am(1,.34).map(v=>v+(A?.014*vivo:0)),gr:[3,9,.2,0],con:.12,nev:.1};pinta(pega('magna'),{R,P,...Q,nado:[.0052,t*.42,.62,-.3]});if(!A)for(const r of[R,lado_(R)])pinta(pega('aba'),{R:vezes(r,rola(.25+.5*Math.sin(t*2.1))),P,...Q})}
  // peixe-víbora: espera parado, meio de pé, com a boca aberta; só a ponta do rabo treme. Quando o vidro chega perto, um bote para o lado, e a água fica vazia. Que ele espera é lido; o bote, e a água que o arrasta com o barco, são ajuste do jogo
  if(d.cena=='vibora'){const y=(q0-3.9)*.2,b=Math.max(0,d.tr-3.7),f=b*b*26;if(y>-.5&&f<3)pinta(pega('vibora'),{R:eixo([-.94,mix(.3,.1,Math.min(1,b*6)),-.3+b*.8],[.2,1,.1]),P:[.06-.9*f,y+.12*f,.5+.2*f],nado:[b?2.2:.5,t*(b?60:17),30,.02],amb:am(1,3.6),gr:[9,31,.15,0],con:.2,nev:.05,bri:.9})}
  // o que passa no meio da queda (d.pas, fossa.js). Primeiro os braços de uma água-viva fantasma, oito metros de pano que sobem rente ao vidro. Mais fundo, um véu claro e rasgado, maior do que a janela: gelatina que afunda. Os lugares e a pressa são ajuste do jogo
  if(d.cena=='corre'&&d.pas&&d.f=='escuro'){const y=ne-d.pas-5,l=d.semente%2?1:-1;if(d.z1>4000){if(y<7)pinta(pega('manto'),{R:giro(.25*l,-.45,.2*l),P:[-.35*l,y,3],amb:am(1,.5),gr:[1.5,5,.3,0],con:.35,nev:.11,nado:[.05,t*1.6,1.3,-1]})}
   else if(y<13){const R0=vezes(giro(.3,.1,l*.1),RV);if(y<4)pinta(pega('sino'),{R:R0,P:[l*.55,y,2.9],amb:am(1,.2),gr:[1.5,5,.5,0],con:.45,nev:.09});pinta(pega('bracos'),{R:R0,P:[l*.55,y,2.9],amb:am(1,.2),gr:[1.5,5,.5,0],con:.45,nev:.09,nado:[.0042,t*.55,.75,-.3]})}}
  // polvo-dumbo: nada batendo as abas da cabeça, com a saia abrindo e fechando (lido). Veio na direção da luz (lido). Batida de dois segundos, ajuste do jogo
  if(d.cena=='dumbo'){const y=(q0-2.75)*.74;if(y>-1.5&&y<2.2){const T=t*PI2/1.9,s=Math.sin(T-.9),R=vezes(giro(.75-.1*d.tr,.34,-.72+.08*Math.sin(t*.5)),RV),P=[-.62+.15*d.tr,y+.035*Math.sin(T),2.1-.09*d.tr],Q={amb:am(1,1.7),gr:[3,11,.3,0],con:.15,nev:.06};pinta(pega('dumbo'),{R,P,...Q});pinta(pega('saia'),{R:pe(R,1+.14*s,1-.12*s),P:no_(R,P,[0,0,-.13]),...Q});for(const r of[R,lado_(R)])pinta(pega('orelha'),{R:vezes(r,giro(0,.22+.5*Math.sin(T),0)),P:no_(r,P,[-.01,.115,.035]),...Q})}}
  // pepino que nada: sobe do chão remando com o véu da frente, e boia (lido). A tripa aparece por dentro
  if(d.cena=='galinha'){const y=(q0-2.5)*.6;if(y>-1&&y<1.5){const T=t*PI2/2.6,s=Math.sin(T),R=vezes(giro(.5+.1*d.tr,-.35+.12*s,.28),RV),P=[.3-.06*d.tr,y+.02*s,1.3],Q={amb:am(1,1.6),gr:[5,19,.2,0],con:.12,nev:.05};pinta(pega('galinha'),{R,P,...Q});pinta(pega('veu'),{R:vezes(pe(R,1,1),giro(.35+.5*Math.sin(T-.6),0,0)),P:no_(R,P,[-.012,0,.088]),...Q})}}
  // O último peixe. O barco quase para, e ele vem ver a luz: entra por baixo, de lado, chega a um palmo do vidro e se mostra de três quartos (de frente, no claro, ele parecia de plástico). Aí os motores desligam, o barco desce, e ele não. Nunca passa de 17 cm/s; o rabo bate uma vez por segundo (os dois lidos, em parentes dele)
  if(d.cena=='peixe'||mem.px&&mem.px.d==d&&z<8190){const P0=mem.px&&d.cena!='peixe'?mem.px:null,s=P0?P0.s+t-P0.T:d.tr,v=o&&o.cena=='peixe'?o.seg-15:0,a=sm(3.4,8,s),l=sm(7.2,8.6,s),b=sm(8.9,10.2,s),c=sm(10.9+v,12.8+v,s),z1=P0?P0.z1:d.z1,y=z-z1-3.6-.07*cl(s-3.5,0,2.5)-.125*cl(s-6,0,5+v)+.03*Math.max(0,s-11-v);if(d.cena=='peixe')mem.px={d,s,T:t,z1};
   if(s>1.5&&y<1.1){const q=[[-.86,.1,-.5],[-1,.04,-.16],[-.84,-.07,-.58],[-.62,-.22,.75]],f=nor([0,1,2].map(j=>mix(mix(mix(q[0][j],q[1][j],l),q[2][j],b),q[3][j],c))),R=eixo(f,[.05*Math.sin(t*1.3),1,0]),P=[mix(.6,-.02,a)+.012*Math.sin(t*.9)+.1*c,y+.008*Math.sin(t*1.7),mix(1.5,.6,a)+.2*c],Q={amb:am(1,mix(1.3,2.5,a)),gr:[13,44,.42,0],con:.34,nev:.04,bri:.35};pinta(pega('caracol'),{R,P,...Q,nado:[mix(.62,.5,b),t*PI2*.95,33,.055],cla:.3+cla});
    for(const r of[R,lado_(R)])pinta(pega('peito'),{R:vezes(r,giro(.15*Math.sin(t*3.9+1),0,.3*Math.sin(t*3.9)-.1)),P:no_(r,P,[-.007,.022,.05]),...Q,cla:.3+cla})}}else if(mem.px&&d.cena!='peixe')mem.px=null;

  // ---- no chão. no(): pousa uma coisa no lugar certo do mundo
  const junto=f=>{gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-12);f();gl.disable(gl.POLYGON_OFFSET_FILL)};
  if(c0!==null&&c0<14||d.f=='beirada'){
   if(i==9||i==10){const b=d.borda,y0=z-FOSSA.LUGAR.pat-OLHO;if(!mem.pat&&solo.beira){const q=[.3,2.75-b-(d.pz||0)];mem.pat=[...q,alturas('beira',[q])[0]];faz('rastroA',rastro(VOLTAS.map(v=>[v[0]+q[0],v[1]+q[1]]),p=>alturas('beira',p)))}const q=mem.pat||[.36,-99,0],Z=q[1]+b;
    if(Z>-2&&c0!==null)pinta(M.pepino,{R:giro(1.02,0,0),P:[q[0],y0+q[2],Z],gr:[6,17,.3,0],con:.12});if(c0!==null&&Z>-7)junto(()=>{pinta(M.rastroA,{P:[0,y0,b],gr:[.5,1.7,.4,0],con:.3});if(d.f=='beirada'&&(d.pz||0)<3&&z<FOSSA.LUGAR.pat-.05)pinta(M.marcas,{P:[0,y0+.005,-(d.pz||0)],gr:[1,3,.5,0]})})}
   else if(d.f=='fica'){const g=zz=>zz-(d.motorE?d.andou||0:0),X0=(d.px||0),Zf=mem.pzF,mx=FOSSA.MED[d.modo]||FOSSA.MED.inteiro,zx=d.motorE?mx.xeno:mx.perto;if(!M.rastroB&&solo.chao){const l=d.fio.lado,r=rastro([[-.34,0],[.1,-.5],[.9,-1.2],[1.1,-2.3],[.1,-3.3],[-1.6,-3.6]],p=>noChao(p.map(q=>[q[0]+X0,q[1]+8.6+Zf])));mem.bur=d.grilo.solto?1:0;mem.rolo=d.motorE?1:0;// os três buracos do Grilo e o rolo do fio vão na mesma malha: duas chamadas a menos
     faz('rastroB',junta(r,...(mem.bur?[poe(FORMA.buracos(),giro(Math.PI-.42*l,0,0),[-.5*l,noChao([[-.5*l+X0,3.1+Zf]])[0],-5.5])]:[]),...(mem.rolo?[poe(FORMA.rolo(),giro(l>0?0:Math.PI,0,0),[.25*l,noChao([[.25*l+X0,4.24+Zf]])[0],4.24-8.6])]:[])));
     // o pepino e o xenofióforo também: os dois não saem do lugar
     const px=noChao([[-.34+X0,8.6+Zf],[.62+X0,zx+Zf]]),xe=FORMA.xeno();for(let i=0;i<xe.d.length;i+=10)for(let j=0;j<3;j++)xe.d[i+j]*=1.35;faz('vivos',junta(poe(FORMA.pepino(),giro(-.9,0,0),[-.34,px[0],0]),poe(xe,giro(.7,0,0),[.62,px[1]-.006,zx-8.6])))}
    if(M.vivos&&g(zx)>-1)pinta(M.vivos,{P:[0,chao,g(8.6)],gr:[5.5,15,.8,0],con:.36});if(M.rastroB&&g(8.6)>-4)junto(()=>pinta(M.rastroB,{P:[0,chao,g(8.6)],gr:[.5,1.7,.4,0],con:.3}))}
   if(d.f=='grilo'&&!d.fio.perto&&(d.pz||0)-mem.z0<3&&c0>.05)junto(()=>pinta(M.marcas,{P:[0,chao+noChao([[mem.x0,mem.z0]])[0]+.005,mem.z0-(d.pz||0)],gr:[1,3,.5,0]}))}

  // ---- o Grilo
  const g=d.grilo,lado=d.fio.lado,LG=i>=12&&i<17&&(i>12||c0!==null);
  if(LG){const D=Math.hypot(g.x,g.y-OLHO,g.z),no=d.f=='grilo'||d.f=='fica';// lá no alto, fora da vista, ele não se desenha
   const some_=g.y-OLHO>3*Math.abs(g.z)+3;if(D<62&&i>12&&!some_){const bambo=d.motor&&!g.solto?Math.sin(t*11)*.012*d.motor:0,R=g.solto?giro(no?Math.PI+.35*lado+t*.22:Math.PI+.455*lado+g.y*.11,-.12+Math.sin(t*.7)*.1,lado*(.16+Math.sin(t*.8+1)*.13)):giro(Math.PI-.42*lado,-.2+.16*g.vem+bambo,lado*(.3-.14*g.vem)+bambo*.6),y0=no&&!g.solto?noChao([[g.x+(d.px||0),g.z+(d.pz||0)]])[0]:0,P=[g.x,g.y-OLHO+y0-.15*(1-g.vem)+(g.solto?.0:.0),g.z];
    if(D<26)pinta(M.grilo,{R,P,gr:[1.7,5,.5,0],con:.3});
    // solto, ele sobe pingando lama
    if(g.solto&&D<20){const f=d.f=='grilo'?1:.7;pinta(M.migalhas,{R:[f,0,0,0,1,0,0,0,f],P:[P[0],P[1]+.45-(t*.55)%1.2,P[2]],gr:[2,6,.3,0]})}
    // a luz pisca a cada 2 s, certinha demais para ser bicho
    if(t%2<.3){const p=roda(R,[.03,1.17,-.13]).map((v,j)=>v+P[j]),e=Math.max(1,D/4.5),q=Math.exp(-D*.032);pinta(M.lampada,{R:R.map(v=>v*e),P:p,nev:.012,con:0,bri:1.1});luzinha(p,Math.max(.16,D*.026),[1,.86,.55].map((v,j)=>v*Math.exp(-[.03,.005,.01][j]*D)),.55*q);if(g.solto&&D<9&&d.subindo)luzinha(p,.42,[1,.82,.5],.5)}}
   // onde ele estava, ficam três buracos
   if(g.solto&&no&&c0!==null&&!(d.f=='fica'&&mem.bur&&M.rastroB)){const Z=d.f=='fica'?3.1-(d.motorE?d.andou||0:0):g.z;if(Z>-1)junto(()=>pinta(M.buracos,{R:giro(Math.PI-.42*lado,0,0),P:[-.5*lado,chao+noChao([[-.5*lado+(d.px||0),Z+(d.pz||0)]])[0],Z],gr:[1,3,.6,0]}))}}

  // ---- o fio amarelo: sai da lama atrás do Grilo e sobe esticado para dentro do preto. Reto demais para estar parado: de vez em quando alguma coisa lá em cima o puxa, de leve, e ele treme. O jogo nunca diz o quê
  // quando o jato o puxa, ele vem até o vidro e corre para cima enquanto raspa. Quando se larga, ele escorrega. Com o motor preso, fica encostado no canto da vigia
  // e na subida ele continua ali, cem metros, duzentos, até o barco se afastar dele
  const noAlto=d.f=='subida'&&d.grilo.solto&&d.cena=='corre'&&d.z>9000&&!d.seco&&d.tr<7;
  const noFio=d.f=='grilo'&&(c0!==null||i>13)||d.f=='fica'||d.f=='peso'&&!d.seco&&d.pz-mem.pzF<9||noAlto,nA=noAlto?1:0,lg=nA?cl((d.tr-1)/5,0,1):0;
  if(noFio&&g.z!==undefined){const w=d.fio,pr=!d.motorE&&d.f!='peso'&&!nA,al=w.roca?1:pr?.97:0;mem.fio=chega(mem.fio,al,pq(al>mem.fio?.75:d.f=='peso'?.5:.8));const f=mem.fio,an=d.f=='grilo'?0:d.motorE?d.andou||0:0,bx=d.f=='grilo'?g.x+lado*.75:lado*(.25+2.4*lg*lg),bz=d.f=='grilo'?g.z+1.15:4.24-an+4*lg,s=f*f*(3-2*f);
   const c=Math.floor(t/12.7),h=t%12.7-1.5-6*som(c),pux=h>0&&h<2.4?Math.exp(-h*2)*Math.sin(h*21)*.02:0,raspa=s>.9?1:0;if(w.roca)mem.corre+=dt*.23;
   const V=pr&&!w.roca?roda(U.N,[lado*.262,0,.44]):roda(s>.5?U.N:RI,[lado*.1+(raspa?Math.sin(t*31)*.0012+Math.sin(t*2.1)*.012:0),0,.372]),X=mix(bx,V[0],s),Z=mix(bz,V[2],s);if(Z>.2){const gor=cl(Z/2.4,1,1.8),R=vezes(giro(0,-.012*(1-s)+pux*.4,-lado*.028*(1-s)+pux),[gor,0,0,0,1,0,0,0,gor]),alt=-chao,y=alt>9?-9-(alt%2):chao;
    // de perto ele passa pelo ponto do vidro, e não pelo pé
    const fn=Z<1.1?.5:1;pinta(M.fio,{R:vezes(R,[fn,0,0,0,1,0,0,0,fn]),P:[X+s*y*R[3],y+s*y*(R[4]-1),Z+s*y*R[5]],gr:[1.3,5,.3,0],con:.1,amb:luzFora.map(v=>v*(.3+.6*s))});if(Z<1.1)pinta(M.trama,{R,P:[X-(1-s)*y*R[3],(mem.corre*1)%.06,Z-(1-s)*y*R[5]],gr:[30,90,.3,0],con:.4,nev:0,amb:luzFora.map(v=>v*1.25)});
    if(s<.05&&alt<6&&d.f!='peso'&&!nA&&!(d.f=='fica'&&mem.rolo&&M.rastroB))pinta(M.rolo,{R:giro(lado>0?0:Math.PI,0,0),P:[bx,chao+noChao([[bx+(d.px||0),bz+(d.pz||0)]])[0],bz],gr:[1,3,.5,0],con:.3})}}else mem.fio=0;

  // ---- o camarãozinho, do lado de fora do vidro, quando a luz volta. Anda aos pedaços, para, procura com as antenas, anda de novo; o rabo abana água o tempo todo. Um outro passa nadando por trás, de lado. No fim ele dobra o rabo e some de uma vez para trás, como eles fazem
  // Está a um palmo do olho: por isso enche um pedaço da janela. O pulo é lido (bicho desse grupo foge com o rabo); o andar, os tempos e o tamanho na tela são ajuste do jogo
  if(d.camarao&&d.f=='fica'&&d.apagado<1&&U.ps<.5){if(mem.cam<0)mem.cam=t;const s=t-mem.cam,fo=s-6.1;if(fo<.75){const N=U.N,A=[1.25,1.22,1.16].map(v=>v*vivo),bicho=(R,P,an,ra,pa,f)=>{const Q={amb:A.map(v=>v*f),nev:0,gr:[26,90,.4,0],con:.36};pinta(M.camarao,{R,P,...Q});pinta(M.rabo,{R:vezes(R,rola(ra)),P:no_(R,P,DOBRA),...Q});pinta(M.patas,{R:vezes(R,rola(pa)),P,...Q})};
   let X=.088,Y=-.052,r=.95,an=0;for(const[a,b,m,g]of[[.3,1,.03,.3],[1.5,2.2,.034,-.2],[2.9,3.35,.016,-.55],[4.1,4.9,.036,.2]]){const q=sm(a,b,s),[x,y]=roda(rola(r),[0,1,0]);X+=x*m*q;Y+=y*m*q;if(s>a&&s<b)an=Math.sin((s-a)/(b-a)*Math.PI);r=mix(r,g,sm(b-.12,b+.4,s))}
   const pu=Math.max(0,fo),do_=sm(-.3,-.05,fo)*(1-sm(0,.09,fo)),e=2.1,R=vezes(N,poeEscala(rola(r+.05*Math.sin(t*1.9)+.04*an*Math.sin(t*27)+pu*6),e)),P=roda(N,[X+.9*pu*pu+.3*pu,Y-.55*pu+.5*pu*pu+.0008*an*Math.sin(t*27),.332+pu*.9]);
   bicho(R,P,an,.1*Math.sin(t*19)+.12*Math.sin(t*2.3)+1.25*do_-.5*sm(0,.1,fo),pu?.3:(.06+.16*an)*Math.sin(t*(an?34:11)),1);
   const q=s-1.9;if(q>0&&q<2.6&&!(FP.leve&&FOSSA.V.baixa))pinta(M.nadador,{R:vezes(N,poeEscala(vezes(giro(.5+.12*Math.sin(t*23),.5,0),rola(1.75+.55*q-.1*Math.sin(t*9))),1.9)),P:roda(N,[.42-.36*q+.02*q*q,-.17+.2*q-.055*q*q,.8-.07*q]),amb:A.map(v=>v*.55),nev:0,gr:[12,40,.1,0],con:.1})}}

  // ---- o Tatuí por fora, pousado no convés do fim, ainda molhado, virado para quem voltou
  // no convés o que era do fundo sai da placa, para o Tatuí inteiro caber
  if(d.f!='conves'&&M.tatui){some('tatui');for(const n of DOMAR)faz(n,FORMA[n]())}
  if(d.f=='conves'){if(!M.tatui){DOMAR.forEach(some);faz('tatui',FORMA.tatui())}pinta(M.tatui,{R:giro(2.3,0,0),P:B.VAGA,nev:.0005,gr:[.3,1,.15,0],con:.12})}};
 // onde o Tatuí fica no convés do fim, nos eixos de V: o pé dos esquis
 B.VAGA=[.9,-.78,11.6];
 const poeEscala=(R,e)=>R.map(v=>v*e);

 // as luzinhas entram depois da água, somadas. A cabine as tapa, porque a profundidade dela continua lá
 function poeLuz(){const V=FOSSA.V,{gl,set}=FP.ctx,m=M.luz,U=ult;if(!m||!V.prog.feixe||!U)return;const{roda}=k(),C=U.C,b=[];for(const[p,r,c,a]of brilho){const q=j=>{const h=j/8*PI2;return p.map((v,i)=>v+(C[i]*Math.cos(h)+C[3+i]*Math.sin(h))*r)};for(let j=0;j<8;j++){b.push(...p,...c,a,.31,.37,...q(j),...c,0,.31,.37,...q(j+1),...c,0,.31,.37)}}
  gl.depthRange(.05,1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,ruido);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(b));m.usa=b.length/9;set(V.prog.feixe,{...U,des:[1,1,0,0]});k().traca(m);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.depthRange(0,1);gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,null)}
 if(FOSSA.V&&FOSSA.V.desenha){const V=FOSSA.V,de=V.desenha;V.desenha=(...a)=>{brilho.length=0;const r=de(...a);if(r&&brilho.length)poeLuz();return r}}

 // ---------- Em canvas comum: a mesa, a foto, o bilhete, o álbum ----------
 const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),r=(X,Y,W,H,cor)=>{x.fillStyle=cor;x.fillRect(Math.round(X),Math.round(Y),Math.round(W),Math.round(H))},o=(X,Y,R,cor,e=1)=>{x.fillStyle=cor;const H=Math.round(R*e);for(let y=-H;y<=H;y++){const m=Math.floor(R*Math.sqrt(Math.max(0,1-y*y/(H*H+.01))));x.fillRect(Math.round(X)-m,Math.round(Y)+y,m*2+1,1)}},l=(a,b,c,d,cor,g=1)=>{const n=Math.max(Math.abs(c-a),Math.abs(d-b),1);x.fillStyle=cor;for(let i=0;i<=n;i++)x.fillRect(Math.round(a+(c-a)*i/n),Math.round(b+(d-b)*i/n),g,g)};f(x,r,o,l);return c};
 const rgb=(r,g,b)=>'rgb('+[r,g,b].map(v=>Math.round(cl(v,0,255))).join()+')';
 // copo de isopor visto de frente, com o risco i. X,Y: o meio da base. e: tamanho
 const copo2d=(r,l,X,Y,e,i)=>{const H=Math.round(44*e),w=y=>(12+6.5*y/H*1)*e*1;for(let y=0;y<H;y++){const m=w(y),n=Math.round(m);for(let x=-n;x<=n;x++){const u=x/m,c=244-34*Math.pow(Math.abs(u+.35),2)-10*(som(x*7.3+y*3.1)>.8?1:0);r(X+x,Y-y,1,1,rgb(c,c-3,c-14))}}const m=Math.round(w(H))+1;r(X-m,Y-H-Math.ceil(2*e),m*2+1,Math.ceil(3*e),'#fbf9ee');r(X-m,Y-H+1,m*2+1,1,'#c9c4b2');r(X-m+2,Y-H-Math.ceil(2*e)-1,m*2-3,1,'#b9b4a2');
  const R=RISCO[i%3],cor=rgb(...R.c.map(c=>c*255));for(const q of R.l)for(let j=1;j<q.length;j++){const p=([a,b])=>[X+Math.sin(a*.95)*w(b*H),Y-b*H];l(...p(q[j-1]),...p(q[j]),cor,e>.8?2:1)}};
 B.copo=(i=0)=>tela(96,72,(x,r,o,l)=>{o(48,66,20,'rgba(0,0,0,.28)',.14);copo2d(r,l,48,64,1.2,i)});
  const OBJ={
  // tampa de acrílico do sensor, com a rachadura que nasce num furo e se abre
  tampa:(x,r,o,l)=>{o(48,36,30,'#5f8792',.84);o(48,35,30,'#a9ccd4',.84);o(48,35,26,'#8fb7c2',.84);o(48,36,22,'#b9dbe1',.84);o(48,37,20,'#9cc4cd',.84);for(let i=0;i<8;i++){const a=i/8*PI2+.3,X=48+Math.cos(a)*26,Y=35+Math.sin(a)*22;o(X,Y,2,'#3d5a63');r(X-1,Y-1,1,1,'#dff3f5')}
   const t=(p,c)=>{for(let i=1;i<p.length;i++){l(p[i-1][0]+1,p[i-1][1]+1,p[i][0]+1,p[i][1]+1,'#54808c');l(p[i-1][0],p[i-1][1],p[i][0],p[i][1],c)}};t([[70,25],[63,29],[58,28],[50,35],[44,36],[37,44],[30,46]],'#f4ffff');t([[58,28],[55,21],[49,17]],'#e6fbfd');t([[50,35],[52,43],[49,51]],'#e6fbfd');t([[63,29],[66,37]],'#d6f2f5');t([[44,36],[36,33],[31,35]],'#d6f2f5');l(32,22,40,17,'#eefcfd',2);l(30,27,33,23,'#eefcfd')},
  // um punhado de lama num pano de prato
  lama:(x,r,o,l)=>{for(let y=0;y<34;y++){const e=y<17?y:33-y,w=38-Math.abs(y-15)*.55+2*Math.sin(y*.7);for(let X=-w;X<=w;X++){const q=((X+60)%12<3)+((y+2)%9<3),c=q==2?'#6d8fb0':q?'#a7bccd':'#dcdccf';r(48+X,30+y,1,1,c)}}r(12,62,68,1,'rgba(0,0,0,.25)');
   for(let y=0;y<26;y++){const t=y/25,w=23*Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.5)),.8)*(1+.05*Math.sin(y*1.1));for(let X=-w;X<=w;X++){const u=X/w,s=.66+.42*t*(1-.2*Math.abs(u))-.28*(u+.2)*(u>0?1:0)+.1*(som(X*3.7+y*9.1)-.5)+(y<5?.14:0);r(48+X,28+y,1,1,rgb(206*s,188*s,152*s))}}o(41,37,4,'#98886a',.7);o(51,35,3,'#98886a',.7);o(42,38,3,'#7f7158',.6);r(57,46,2,1,'#f1e7cb');r(38,48,1,1,'#f1e7cb')},
  // a caneca da mesa, de ágata, é o tamanho de verdade das coisas: 9 cm. Ao lado dela, o copinho de 8 cm virou 4
  copinho:(x,r,o,l,q)=>{o(66,65,25,'rgba(0,0,0,.25)',.14);o(24,65,11,'rgba(0,0,0,.25)',.16);
   for(let y=0;y<44;y++)for(let X=-20;X<=20;X++){const c=1-.24*Math.pow((X+8)/20,2);r(64+X,64-y,1,1,rgb(226*c,224*c,214*c))}o(64,20,20,'#23323c',.24);o(64,20,18,'#3a2014',.22);r(54,19,11,1,'#6b4530');for(const[a,b]of[[85,30],[88,32],[91,35],[92,39],[92,43],[91,47],[88,51],[85,53]])r(a,b,4,5,'#23323c');copo2d(r,l,24,64,.46,q|0);l(31,46,35,39,'#8d8a7c');l(35,39,33,35,'#8d8a7c')},
  // um pedaço de fio amarelo: corda torcida, com as duas pontas desfiadas
  fio:(x,r,o,l)=>{const p=[];for(let i=0;i<=150;i++){const t=i/150,a=t*PI2*1.35+2.5;p.push([48+Math.cos(a)*(33-t*9),37+Math.sin(a)*(20-t*6)+t*2])}p.forEach(([X,Y],i)=>o(X,Y,3,'#8f6606'));p.forEach(([X,Y],i)=>{const b=p[Math.min(150,i+1)],a=p[Math.max(0,i-1)],n=nor([b[1]-a[1],a[0]-b[0]]),f=(i%8)/8*2-1;o(X+n[0]*f*1.4,Y+n[1]*f*1.4,1,f>-.1?'#f6c628':'#cf9a12');if(i%8>4)r(X+n[0]*f*2.2,Y+n[1]*f*2.2,1,1,'#ffe88a')});for(const[i,d]of[[0,-1],[150,1]]){const a=p[i],b=p[i-d*4],n=nor([a[0]-b[0],a[1]-b[1]]);for(let j=-3;j<=3;j++)l(a[0],a[1],a[0]+n[0]*(6+som(j+i)*5)-n[1]*j*1.3,a[1]+n[1]*(6+som(j+i)*5)+n[0]*j*1.3,j%2?'#f6c628':'#c8b98a')}},
  // a fita do Grilo: um cassete, com um grilo riscado na etiqueta
  fita:(x,r,o,l,q,v=0)=>{r(14,13,66,44,'#1f2a2f');r(15,13,64,1,'#4b5b62');r(16,15,62,40,'#2c3a40');r(20,18,54,19,'#e9e2cb');r(20,18,54,3,'#c65a2c');for(const[X,Y]of[[16,15],[76,15],[16,53],[76,53]])r(X,Y,2,2,'#7c8b90');r(28,37,38,12,'#141c20');for(const X of[36,58]){o(X,43,5,'#d9d4c2');o(X,43,3,'#2c3a40');for(let i=0;i<6;i++)r(X+Math.cos(i*1.047+q)*3,43+Math.sin(i*1.047+q)*3,1,1,'#d9d4c2')}r(43,40,8,6,'#5a4030');r(30,50,34,5,'#1a2327');for(let i=0;i<8;i++)r(32+i*4,51,3,3,i<v*8?i>6?'#e2532c':i>4?'#e6a53c':'#9fc27a':'#0c1113');
   for(const q of RISCO[2].l)for(let j=1;j<q.length;j++){const p=([a,b])=>[35+a*10,35-b*15];l(...p(q[j-1]),...p(q[j]),'#2c5a38')}for(let i=0;i<20;i++)r(49+i,27+Math.round(Math.sin(i*1.9)*(i%7)/3),1,1,'#4a5a8a');for(let i=0;i<14;i++)r(50+i,32+Math.round(Math.sin(i*2.3)*1.2),1,1,'#4a5a8a')},
  nada:()=>{}};
 // A última foto do Grilo, tirada lá de baixo: lama, três buracos, preto, e no alto uma luzinha. É a pessoa. f.a: para que lado; f.d: a que distância; f.s: o grão
 B.foto=f=>tela(160,100,x=>{f=f||{};const q=(f.s||1)>>>0,I=x.createImageData(160,100),o=I.data,D=cl(+f.d||12,3,60),LX=80+Math.sin(+f.a||.5)*36,LY=mix(30,11,cl(D/40,0,1)),hz=61,vn=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,g=(p,w)=>som(p*17.3+w*91.7+q%997);return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)},fx=Math.round(24+som(q%991)*10);
  for(let Y=0;Y<100;Y++)for(let X=0;X<160;X++){let c=[3+Y*.03,8+Y*.09,13+Y*.12];const gr=(som(X*3.17+Y*57.9+q%499)-.5)*5;
   if(Y>hz+vn(X*.04,3)*3-1.5){const t=(Y-hz)/39,s=14/(t*12+1.2),n=vn(X*.02*s+5,Y*.5)*.6+vn(X*.07*s,Y*1.1+9)*.4,b=Math.exp(-Math.pow((X-76)/70,2)-Math.pow((t-.72)/.5,2))*(.62+.55*n);let m=b;for(const[hx,hy,r]of[[52,82,7],[101,79,6.5],[80,92,9]]){const e=Math.pow((X-hx)/r,2)+Math.pow((Y-hy)/(r*.42),2);if(e<1)m*=.3+.2*e;else if(e<1.9)m*=Y<hy?.85:1.22}c=[c[0]+150*m,c[1]+150*m,c[2]+128*m]}
   else{const e=Math.hypot(X-LX,(Y-LY)),h=Math.exp(-e*.16)*.9+Math.exp(-e*.045)*.16;c=c.map((v,i)=>v+[120,185,190][i]*h*cl(1.25-D/60,.35,1));for(const s of[-1,1]){const dx=(X-LX)*s,dy=Y-LY;if(dy>0&&dx>0){const a=Math.abs(dx/dy-.42);if(a<.16)c=c.map((v,i)=>v+[14,26,28][i]*(1-a/.16)*Math.exp(-dy*.05))}}}
   // os buracos são as pegadas dele: no canto, a ponta de uma perna, com o pé redondo do mesmo tamanho afundado na mesma lama
   {const fX=141,fY=85,e=Math.hypot((X-fX)/7,(Y-fY)/3),p=X-fX-(fY-1-Y)*.34;if(e<1.75&&e>=1&&Y>=fY-1)c=c.map(v=>v*(e<1.3?.45:1.12));if(e<1)c=[78,88,84].map(v=>v*(.5+.28*(fY-Y)/3+.22*(1-e))*(Y>fY+1?.55:1));if(Y<fY&&Y>fY-52&&Math.abs(p)<1.3){const u=(fY-Y)/52;c=[64,75,76].map((v,i)=>mix(v*(p<-.3?1.15:.6),c[i],u*u))}}
   // um risco fino, na beirada. A tela também não explica
   if(X==fx&&Y<hz+6)c=c.map((v,i)=>v+[46,34,2][i]*(.35+.65*Y/hz));const k=(Y*160+X)*4,d=((X+Y*2)%4)*2.2-3.3;for(let i=0;i<3;i++)o[k+i]=Math.round((c[i]+gr+d)/9)*9;o[k+3]=255}
  x.putImageData(I,0,0);
  const w=Math.max(1,Math.round(26/D));x.fillStyle='#f2fffb';for(const s of[-1,1])x.fillRect(Math.round(LX+s*(w+.5)),Math.round(LY),w>2?2:1,w>2?2:1)});
 B.objeto=(id,q=0,v=0)=>id=='foto'?B.foto():tela(96,72,(x,r,o,l)=>(OBJ[id]||OBJ.nada)(x,r,o,l,q,v));

 // ---------- Retrato para o álbum: as mesmas malhas, pintadas ponto por ponto, sem placa ----------
 const prata=(T,L,ol,ca,cr=[.52,.56,.3,0])=>{const Z=u=>(.5-u)*L,g=[corpo(T,L,16,24,(u,a)=>{const c=Math.cos(a),e=.9+.1*som(Math.round(u*40)*3+Math.round(a*5));return c>.45?[.1*e,.26*e,.34*e]:c>-.3?[.56*e,.68*e,.74*e]:[.8*e,.86*e,.88*e]})];for(const d of[-1,1])g.push(bola(ol[1],d*tab(T,ol[0],3)*.82,Z(ol[0]),ol[2],[.9,.9,.8,0],8,5),bola(ol[1],d*(tab(T,ol[0],3)*.82+ol[2]*.5),Z(ol[0]),ol[2]*.62,[.02,.03,.04,0],7,4),leque([[0,d*.0005,Z(.94)],[d*ca*L,0,Z(1.13)],[d*ca*L*.7,0,Z(1.12)],[0,0,Z(1.02)]],[0,1,0],cr));return junta(...g)},
  RET={xixarro:{g:()=>prata([[0,.003,.003,.003],[.06,.014,.013,.011],[.2,.025,.025,.018],[.4,.028,.029,.02],[.65,.02,.021,.014],[.88,.006,.006,.005],[1,.004,.004,.002]],.3,[.1,.004,.0065],.13),R:()=>eixo([-1,.05,-.25])},machado:{g:()=>prata([[0,.001,.001,.001],[.05,.006,.006,.003],[.18,.0125,.014,.0048],[.38,.014,.02,.005],[.55,.0105,.0165,.004],[.68,.004,.006,.0022],[.9,.0025,.0025,.0014],[1,.0018,.0018,.0008]],.05,[.13,.006,.0026],.2,[.42,.48,.5,0]),R:()=>eixo([-1,.1,-.25])},
  clarao:{g:()=>junta(FORMA.taningia(),FORMA.asa(),vira(FORMA.asa())),R:()=>eixo([-1,.25,0],[.2,.4,-.9]),c:1.5},tubarao:{g:()=>FORMA.dorminhoco(),R:()=>eixo([-1,0,-.25]),c:1.3},vibora:{g:()=>FORMA.vibora(),R:()=>eixo([-1,.12,-.3]),c:1.2},fantasma:{g:()=>corta(junta(FORMA.sino(),FORMA.bracos()),2,z=>z>-2.4),R:()=>DEPE,p:-.1,c:1.5},
  magna:{g:()=>corta(junta(FORMA.magna(),FORMA.aba(),vira(FORMA.aba())),2,z=>z>-.75),R:()=>DEPE,c:1.4},dumbo:{g:()=>junta(FORMA.dumbo(),...[FORMA.saia()].map(g=>poe(g,RI,[0,0,-.13])),...[FORMA.orelha(),vira(FORMA.orelha())].map((g,i)=>poe(g,RI,[-.01,i?-.115:.115,.035]))),R:()=>DEPE,y:.35,p:-.2},galinha:{g:()=>junta(FORMA.galinha(),poe(FORMA.veu(),giro(.4,0,0),[-.012,0,.088])),R:()=>DEPE,y:.4,p:.1},
  caracol:{g:()=>junta(FORMA.caracol(),...[FORMA.peito(),vira(FORMA.peito())].map((g,i)=>poe(g,RI,[-.007,i?-.022:.022,.05]))),R:()=>eixo([-1,-.1,-.45])},cachalote:{g:()=>vulto(),y:2.4,p:-.35,c:2.6},sifonoforo:{g:()=>{const g=FORMA.sifonoforo();return corta(g,2,z=>z<.66)},y:1.5,p:.5,r:1.2},atolla:{g:()=>corta(FORMA.atolla(),1,y=>y>-.2),y:.4,p:-.35},pepino:{g:()=>FORMA.pepino(),y:1.05,p:-.5},xeno:{g:()=>FORMA.xeno(),y:.4,p:-.5},hirondellea:{g:()=>junta(FORMA.camarao(),poe(FORMA.rabo(),RI,DOBRA),FORMA.patas()),y:.35,p:-.1},grilo:{g:()=>FORMA.grilo(),y:Math.PI-.4,p:-.15,r:.12},tatui:{g:()=>FORMA.tatui(),y:2.5,p:-.2}};
 const corta=(g,e,f)=>({d:g.d,ix:g.ix.filter((_,i)=>{const b=i-i%3;return[0,1,2].every(j=>f(g.d[g.ix[b+j]*10+e]))})});

 const DEPE=[0,0,1,1,0,0,0,1,0],vira=g=>{const q=muda(g,(d,i)=>{d[i+1]*=-1;d[i+4]*=-1});return q};
 const CHATO={  camada:(x,r,o,l,w,h)=>{for(let i=0;i<150;i++){const y=h/2+(som(i)+som(i+300)+som(i+700)-1.5)*h*.42,c=.45+.55*som(i+90);r(som(i+40)*w,y,som(i+60)>.85?2:1,1,rgb(150*c,190*c,200*c))}},
  faisca:(x,r,o,l,w,h)=>{for(let i=0;i<26;i++){const X=4+som(i)*(w-8),Y=4+som(i+50)*(h-8),b=som(i+80);if(b>.7){o(X,Y,2,'#0e3a66');r(X-2,Y,5,1,'#2f7fd0');r(X,Y-2,1,5,'#2f7fd0')}r(X,Y,1,1,b>.45?'#bfeaff':'#3f8fe0')}},
  penas:(x,r,o,l,w,h)=>{for(let X=0;X<w;X++){const y=h-9+Math.sin(X*.3)*1.5+som(X)*2;r(X,y,1,h-y,'#4a4438');r(X,y,1,1,'#7c735f')}for(let i=0;i<6;i++){const X=7+i*(w-14)/5,H=12+som(i)*12,b=h-8,k=(som(i+4)-.5)*5;l(X,b,X+k,b-H,'#d8cfc2');for(let j=3;j<H;j+=3)for(const s of[-1,1])l(X+k*j/H,b-j,X+k*j/H+s*(5-3*j/H),b-j-3,'#f1ebe0')}},
  // dela só chega o som: o desenho é o canto, no tempo e na altura
  bryde:(x,r,o,l,w,h)=>{for(let X=5;X<w-5;X++){const t=(X-5)/(w-10),q=t<.34?t/.34:t<.42?-1:t<.78?(t-.42)/.36:-1;if(q<0){r(X,h/2,1,1,'#244a63');continue}const a=Math.sin(Math.min(1,q*4)*1.57)*Math.sqrt(1-q),y=h/2+(t<.4?-4:5)*q;for(let j=-7;j<=7;j++){const v=a*(1-Math.abs(j)/8)*(.6+.4*som(X*3+j*7));if(v>.12)r(X,y+j*1.6,1,2,rgb(60+150*v,120+120*v,150+90*v))}}}};
 B.retrato=(id,w=64,h=48)=>{if(CHATO[id])return tela(w,h,(x,r,o,l)=>CHATO[id](x,r,o,l,w,h));const q=RET[id];if(!q||!FOSSA.V)return null;const g=q.g(),R=q.R?k().vezes(giro(q.y||0,0,q.r||0),q.R()):giro(q.y,0,q.r||0),T=k().vezes(giro(0,q.p||0,0),R),n=g.d.length/10,p=[],{roda}=k();let a=1e9,b=-1e9,c=1e9,e=-1e9;const usa=new Set(g.ix);
  for(let i=0;i<n;i++){const v=roda(T,g.d.slice(i*10,i*10+3)),N=roda(T,g.d.slice(i*10+3,i*10+6));p.push([...v,N]);if(usa.has(i)){a=Math.min(a,v[0]);b=Math.max(b,v[0]);c=Math.min(c,v[1]);e=Math.max(e,v[1])}}const s=Math.min((w-4)/(b-a),(h-4)/(e-c)),X=v=>w/2+(v[0]-(a+b)/2)*s,Y=v=>h/2-(v[1]-(c+e)/2)*s;
  return tela(w,h,x=>{const I=x.createImageData(w,h),o=I.data,Z=new Float32Array(w*h).fill(1e9);for(let t=0;t<g.ix.length;t+=3){const[i,j,l]=[0,1,2].map(m=>g.ix[t+m]),A=p[i],C=p[j],D=p[l],ax=X(A),ay=Y(A),bx=X(C),by=Y(C),cx=X(D),cy=Y(D),q2=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(q2)<1e-6)continue;
    for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));y++)for(let m=Math.max(0,Math.floor(Math.min(ax,bx,cx)));m<=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));m++){const u=((by-cy)*(m+.5-cx)+(cx-bx)*(y+.5-cy))/q2,v=((cy-ay)*(m+.5-cx)+(ax-cx)*(y+.5-cy))/q2,f=1-u-v;if(u<-.02||v<-.02||f<-.02)continue;const z=u*A[2]+v*C[2]+f*D[2],K=y*w+m;if(z>=Z[K])continue;Z[K]=z;
     const nx=u*A[3][0]+v*C[3][0]+f*D[3][0],ny=u*A[3][1]+v*C[3][1]+f*D[3][1],nz=u*A[3][2]+v*C[3][2]+f*D[3][2],L=.42+.7*Math.max(0,-nz*.6+ny*.62-nx*.35);for(let r=0;r<3;r++){const V=u*g.d[i*10+6+r]+v*g.d[j*10+6+r]+f*g.d[l*10+6+r],B2=u*g.d[i*10+9]+v*g.d[j*10+9]+f*g.d[l*10+9];o[K*4+r]=Math.round(cl(Math.pow(V*(q.c||1)*L*1.15+V*Math.min(1,B2)*.5,.75),0,1)*17)*15}o[K*4+3]=255}}x.putImageData(I,0,0)})};

 // ---------- O Tatuí no gancho do navio, no convés do jogo ----------
 // O guindaste é o de oceano.js: lança até [1,4; 9,6; 10,4] e cabo em x 1,45, z 10,3. Ele pende a prumo, com um pouco do balanço do navio, e gira bem devagar
 let gm=null;const ICAR=[1.45,9.42,10.3];
 B.gancho=(fer,o={})=>{if(!fer||!fer.vao||!fer.pinta||!FP.ok||!FOSSA.V)return;const g=FP.ctx.gl,fi=!FP.leve;
  if(!gm||gm.gl!=g){const A=[];for(const[q,m]of tatui(fi))for(const i of q.ix){const e=i*10,d=q.d;A.push(...d.slice(e,e+9),m==6?d[e]:d[e+2]*(m==3?.9:.6)+d[e]*.4,d[e+1]*(m==3?.9:.6),m)}const F=new Float32Array(A);gm={gl:g,v:fer.vao(F),n:F.length/12}}
  const t=typeof G!='undefined'&&G.t||0,Rb=fer.Rb,f0=nor([Rb[6],0,Rb[8]]),a=Math.atan2(f0[0],f0[2])+(o.gira===undefined?2.82:o.gira)+.14*Math.sin(t*.13),up=nor([Rb[3]*.45+.008*Math.sin(t*1.1),1,Rb[5]*.45+.006*Math.sin(t*.83+1)]),f=[Math.sin(a),0,Math.cos(a)],r=nor(vez(up,f)),fr=vez(r,up),R=[...r,...up,...fr],h=FP.casco(o.p||ICAR);
  fer.pinta(gm,R,[0,1,2].map(j=>h[j]-R[3+j]*3.38))};
 B.forma=FORMA;FOSSA.B=B})();
