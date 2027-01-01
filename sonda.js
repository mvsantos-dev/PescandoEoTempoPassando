// Os seis aparelhos de sonar (SONDA): a tabela, as contas e o desenho de cada tela, a carta do fundo, a linha da loja e o save. O painel, a troca de tela e o nível 3 ficam em sonar.js.
// A primeira metade é só conta e roda no node (testes/sonar.js). Cada tela é uma lista de pontos de cor (Uint32Array de W x H), que sonar.js cola de uma vez: nada é criado por quadro.
//
//   L         a tabela, na ordem do nível (SONARES, em dados.js): L[0] é não ter sonar
//   TELAS     as oito telas; a posição vai no save (son.p), e 0 é a tela de costume do aparelho
//   giro(v,b,out,c)      nível 1, o mostrador: v é a batida em NG pedaços de volta (0 a 7), b o brilho que some
//   lados(X,Z,h,v,q)     nível 4, uma fileira da imagem dos dois lados, com a sombra. v: W valores de 0 a 7, o barco no meio
//   lupa(q,v,rnd)        nível 4, uma coluna com os últimos 6 m antes do fundo, pulso curto
//   leque(X,Z,az,q)      nível 5, o que cabe no leque apontado para az      vivo(q,out,c)  o desenho dele
//   fileira(X,Z,h,v)     nível 6, 33 medidas do fundo num leque de 120 graus      relevo(q,out,x0,x1,c)  a figura, em fatias
//   anota(s,e,X,Z)       nível 6, a carta: marca a casa de 12 m. ve(s,e,X,Z) diz se ela já foi medida
//   loja()    a linha do sonar na aba Itens, com a lista dos seis     conserta(s,o)  save: o é o que veio gravado, s o que fix() já completou
//
// Save: sn é o nível comprado, de 0 a 6. O que vale no barco de agora é SONAR.nivel. son.p é a tela aberta. gear.sonar continua, e diz só se há algum.
//   fnd é a carta do nível 6: {'lugar/x/z':'64 letras'}, 16 x 16 casas de 12 m, um bit por casa. Até 120 pedaços; sai o que está há mais tempo sem novidade. A altura não é guardada.
//   A chave precisa ter uma barra: chave só de número o navegador põe na frente.
// Regra: mordida.js, briga.js e PESCA.quem nunca leem o sonar. O aparelho mostra e não muda a pesca. Nenhuma tela diz nome nem tamanho; o único número é a régua.
// De onde vem cada aparelho e as fontes: docs/pesca-parte-2/sonar.md. Alcances, pulsos, cabos e velocidades: ajuste do jogo.
const SONDA=(()=>{
 const PEDACOS=120,LETRAS=64,W=146,H=84,NG=120,PI=Math.PI,lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const TELAS=[null,{k:'giro',n:'Mostrador',lv:1},{k:'papel',n:'Papel',lv:2},{k:'cor',n:'Cores',lv:3},{k:'rastro',n:'Rastro',lv:3},{k:'lados',n:'Lados',lv:4},{k:'lupa',n:'Lupa',lv:4},{k:'vivo',n:'Ao vivo',lv:5},{k:'relevo',n:'Relevo',lv:6}];
 // a tela que o aparelho novo abre; e a de costume, que é a mesma até o 3 e o desenho colorido dali para cima
 const ESTREIA=[0,1,2,3,5,7,8],COSTUME=[0,1,2,3,3,3,3];
 const cabe=(t,n,lado)=>t>0&&t<TELAS.length&&TELAS[t].lv<=n&&(!lado||t<5),qual=(p,n,lado)=>cabe(p,n,lado)?p:COSTUME[n],proxima=(t,n,lado)=>{for(let i=1;i<TELAS.length;i++){const k=(t-1+i)%(TELAS.length-1)+1;if(cabe(k,n,lado))return k}return t};

 // ---------- Cores ----------
 const u32=h=>{const n=parseInt(h.slice(1),16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0},lista=l=>Uint32Array.from(l.map(u32));
 // cada uma em duas versões: a de costume e a de contraste alto
 const PAPEL=[['#e9dfc4','#cfc3a4','#a89a7c','#7a6d56','#574c3c','#3a3228','#241e18','#15110d'],['#ffffff','#d2d2d2','#9c9c9c','#6a6a6a','#404040','#202020','#000000','#000000']];
 const AMBAR=[['#10181c','#a04c18','#e8781e','#ffc05a'],['#000000','#8a6a00','#ffd000','#ffffff']],DOURO=[['#0a0603','#2c1a0a','#54330f','#80501a','#ab7328','#d29a3e','#eec468','#fff0b0'],['#000000','#1c1c1c','#3c3c3c','#646464','#929292','#c0c0c0','#ffffff','#ffe600']];
 const VIVO=[['#0a0d14','#2b3350','#24304a','#8a4a20','#e88b34','#ffcf6a','#7a4a22','#d98a3a','#ffe9a8','#3a2616','#4a6a8a','#cfe8ff','#ffffff'],['#000000','#303030','#444444','#7a7a7a','#d0d0d0','#ffffff','#5a5a5a','#b0b0b0','#ffffff','#2c2c2c','#8a7c00','#ffe600','#ffe600']];
 const TERRA_=[['#142c5c','#186e84','#46a860','#e8c448','#e25430'],['#101040','#2040c0','#20a0c0','#f0f040','#ffffff']],CEU=['#07111a','#000000'];
 const AMB=AMBAR.map(lista),DOU=DOURO.map(lista),VIV=VIVO.map(lista),CEU_=CEU.map(u32);

 // ---------- O chão em volta ----------
 // m.le(x,z,o): o[0] o chão sem a estrutura, o[1] o quanto ela sobe dele, o[2] se é duro. Em metros de verdade, já com a maré
 const MUNDO={le(x,z,o){const a=RELEVO.alto(x,z);o[1]=a;o[0]=RELEVO.real(x,z)+a;return o},duro:(x,z)=>RELEVO.duro(x,z)},O=[0,0];

 // ---------- Nível 1: luz giratória ----------
 // cada ponto do anel já sabe em que pedaço da volta está e a que distância do meio do anel. Zero no alto, a volta inteira é a faixa
 const CX=73,CY=42,ANEL=(()=>{const l=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=x+.5-CX,dy=y+.5-CY,r=Math.hypot(dx,dy);if(r<20||r>36)continue;const a=(Math.atan2(dx,-dy)/(2*PI)+1)%1;l.push(y*W+x,Math.min(NG-1,a*NG|0),Math.round(Math.abs(r-28)*2))}return Uint16Array.from(l)})();
 const FG=[0,1].map(c=>{const q=new Uint32Array(W*H),k=(c?['#000000','#000000','#161616','#4a4a4a','#ffffff','#2a2a2a']:['#1c2a30','#0c1216','#10181c','#3f5158','#e8efe9','#26363d']).map(u32);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=Math.hypot(x+.5-CX,y+.5-CY);q[y*W+x]=r>41.5?k[0]:r>40?k[3]:r>37?k[1]:r>19?k[2]:r>18?k[5]:k[1]}
  for(let i=0;i<40;i++){const a=i/40*2*PI,g=i%10==0,r=39;q[(CY+Math.round(-Math.cos(a)*r-.5))*W+CX+Math.round(Math.sin(a)*r-.5)]=k[g?4:3];if(g)q[(CY+Math.round(-Math.cos(a)*(r-1)-.5))*W+CX+Math.round(Math.sin(a)*(r-1)-.5)]=k[4]}return q});
 let volta=0;
 function giro(v,b,out,c=0){out.set(FG[c]);const K=AMB[c];for(let i=0;i<NG;i++)b[i]=Math.max(v[i],b[i]*.42);
  for(let i=0;i<ANEL.length;i+=3){const q=b[ANEL[i+1]];if(q<.9)continue;const l=q<2.6?5:q<4.6?9:16;if(ANEL[i+2]<=l)out[ANEL[i]]=K[q<2.6?1:q<4.6?2:3]}
  // a lâmpada rodando no miolo
  volta=(volta+.37)%1;const s=Math.sin(volta*2*PI),k=-Math.cos(volta*2*PI);for(let r=6;r<17;r++)out[(CY+k*r|0)*W+(CX+s*r|0)]=K[1];return out}

 // ---------- Nível 4: os dois lados ----------
 // o aparelho vai num cabo, a CABO metros do fundo (em lugar raso, na superfície), e manda um leque para cada lado. O que é duro ou está de frente volta claro; atrás do que é alto fica a sombra.
 // Não mede fundura: a distância na tela é a do eco. Passa de FIM metros de fundo e o cabo acaba
 const LADO=40,CABO=12,FIM=300;
 const grao=(x,z)=>{let h=Math.imul(Math.round(x*2.2),374761393)^Math.imul(Math.round(z*2.2),668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
 function lados(X,Z,h,v,q={}){const m=q.m||MUNDO,L=q.L||LADO,M=76,n=W/2;v.fill(0);m.le(X,Z,O);const D=O[0],A=Math.max(1,Math.min(D-.3,CABO)),T=D-A,cs=Math.cos(h),sn=-Math.sin(h),Rm=Math.hypot(L,A),f0=1-sv(FIM*.85,FIM,D);if(f0<=0)return v;
  for(const e of[-1,1]){let mx=-1,ant=0;for(let i=0;i<M;i++){const g=(i+.5)/M*L,x=X+cs*g*e,z=Z+sn*g*e;m.le(x,z,O);const al=O[1],y=O[0]-al-T,a=y>.2?g/y:1e3,inc=(al-ant)/(L/M);ant=al;if(a<mx)continue;mx=a;
    const du=al>.3?.95:m.duro(x,z),f=Math.min(1,.16+.34*du+Math.max(0,inc)*.5)*(.66+.34*grao(x,z))*(1-.35*g/L)*f0,p=Math.hypot(g,y)/Rm*n|0;for(let w=0;w<2;w++){const j=e<0?n-1-p-w:n+p+w;if(j>=0&&j<W&&Math.abs(j-n+.5)<n)v[j]=Math.max(v[j],Math.round(f*7))}}}
  // peixe é um ponto só, e a uns 23 m já some no meio do fundo
  for(const[x,z,p,f,l]of q.peixes||[]){const dx=x-X,dz=z-Z,a=dx*-sn+dz*cs;if(Math.abs(a)>.35+(l||.3)*.5)continue;const b=dx*cs+dz*sn,r=Math.hypot(b,p-T),k=Math.round((3+4.5*f)*sv(24,13,r)*f0);if(k<2)continue;const j=b<0?n-1-(r/Rm*n|0):n+(r/Rm*n|0);if(j>=0&&j<W)v[j]=Math.max(v[j],Math.min(7,k))}
  return v}

 // ---------- Nível 4: lupa do fundo ----------
 // q: {D: a fundura em que a janela está presa, fundo:[[lado,fundura,duro]], alvos:[[lado,fundura,força,espessura,arco]]}. Janela de JAN metros, com ACIMA deles por cima de D
 const JAN=6,ACIMA=5.1,PULSO=.15;
 function lupa(q,v,rnd=Math.random){const m=H/JAN,o=q.D-ACIMA;let s=0,du=0;v.fill(0);for(const[l,p,d]of q.fundo){const g=SONAR.ganho(p,l);s+=g;du+=g*d}du/=s||1;
  for(const[l,p,f,e,k]of q.alvos){const g=SONAR.ganho(p,l);if(!g)continue;const r=(SONAR.volta(p,l,k)-o)*m,w=Math.max(.6,(Math.max(PULSO,(e||.3)*.45))*m*.5),a=f*(.4+.6*g)*7;for(let i=Math.max(0,r-w|0);i<=r+w&&i<H;i++)v[i]=Math.max(v[i],Math.round(a*(1-.4*Math.abs(i+.5-r)/(w+.5))))}
  // o fundo começa onde o primeiro pedaço dele responde, e escurece mais depressa na lama
  let d0=-1;for(let i=0;i<H;i++){const y=o+(i+1)/m;let c=0;for(const[l,p]of q.fundo){if(SONAR.reta(p,l)<=y)c+=SONAR.ganho(p,l)}c/=s||1;if(c<.06)continue;if(d0<0)d0=i;const a=(.5+.5*du)*Math.min(1,.35+c*1.3)*Math.exp(-(i-d0)/m*(1.5-1.15*du))*7+(rnd()-.5)*1.1;v[i]=Math.max(v[i],lim(Math.round(a),0,7))}return v}

 // ---------- Nível 5: ao vivo ----------
 // um leque estreito (20 graus) apontado para az, de ALC metros para a frente. Nada fica: a tela é a cena de agora
 const ABERTO=10*PI/180;
 function leque(x,z,az,alc){const s=Math.sin(az),c=Math.cos(az),u=x*s+z*c,l=Math.abs(x*c-z*s),b=.7+u*Math.tan(ABERTO);return u>.3&&u<alc&&l<b?[u,l,1-(l/b)*(l/b)]:null}
 // a cabeça do aparelho desce no cabo para a janela acompanhar a isca em lugar fundo
 const CABOV=400,janela=(D,alc)=>Math.min(alc,Math.max(6,D*1.22)),desce=(p,D,J)=>lim(p-J*.45,0,Math.max(0,Math.min(CABOV,D-J*.72)));
 const FV=[0,1].map(c=>{const q=new Uint32Array(W*H),K=VIV[c];q.fill(K[0]);for(let k=1;k<4;k++)for(let a=0;a<=16;a++){const r=k*W/3.02,b=a/16*1.5+.04,x=Math.cos(b)*r|0,y=Math.sin(b)*r|0;if(x<W&&y<H)q[y*W+x]=K[2]}return q});
 const caixa=(o,x,y,w,h,k)=>{x|=0;y|=0;for(let j=Math.max(0,y);j<y+h&&j<H;j++)for(let i=Math.max(0,x);i<x+w&&i<W;i++)o[j*W+i]=k};
 // q: {alc, y0 alto da janela, J altura dela, chao:[fundura, alto, ...] da proa para a frente, peixes:[[u, fundura, comprimento, v de lado -1 a 1, força, fase]], pontos:[[u, fundura, força]], isca:[u, fundura], rastro:[[u, fundura]], t}
 function vivo(q,out,c=0,rnd=Math.random){const K=VIV[c],sx=W/q.alc,sy=H/q.J,Y=p=>(p-q.y0)*sy;out.set(FV[c]);for(let i=0;i<40;i++){const a=rnd()*1.5,r=Math.sqrt(rnd())*W,x=Math.cos(a)*r|0,y=Math.sin(a)*r|0;if(x<W&&y<H)out[y*W+x]=K[1]}
  const n=q.chao.length/2,w=W/n;for(let i=0;i<n;i++){const y=Y(q.chao[i*2]);if(y>=H)continue;const a=q.chao[i*2+1]>.3,x=i*w|0,l=((i+1)*w|0)-x;caixa(out,x,y,l,2,K[a?8:7]);caixa(out,x,y+2,l,4,K[a?4:6]);if(rnd()<.3)caixa(out,x,y+7,2,1,K[9])}
  for(const[u,p,f]of q.pontos||[]){const y=Y(p);if(y>=0&&y<H)caixa(out,u*sx,y,f>.6?2:1,1,K[f>.6?5:4])}
  // o corpo encurta quando o peixe vira de frente, e a cauda balança atrás. O eco espalha: a mancha é maior que o bicho, e assim se lê do sofá (ajuste do jogo)
  for(const[u,p,L,d,f,t]of q.peixes){const y=Y(p),x=u*sx,h=lim((L*.85+.12)*sx*(.35+.65*Math.abs(d)),2,18),a=d<0?-1:1,k=L*sx>5?1:0;if(y<-2||y>H+1)continue;const g=f>.45;caixa(out,x-h,y-k,h*2,2+k,K[g?5:4]);if(h>1.6){caixa(out,x-h+1,y-1-k,h*2-2,1,K[g?4:3]);caixa(out,x-h+1,y+2,h*2-2,1,K[g?4:3])}const b=Math.sin(q.t*7*(1+.6/Math.max(.3,L))+t);caixa(out,a>0?x-h-2:x+h,y+(b>.3?1:b<-.3?-1:0),2,1+k,K[3])}
  for(const[u,p]of q.rastro||[]){const y=Y(p);if(y>=0&&y<H)caixa(out,u*sx,y,1,1,K[10])}
  if(q.isca){const y=Y(q.isca[1]);caixa(out,q.isca[0]*sx-2,y-1,4,3,K[12]);caixa(out,q.isca[0]*sx-1,y+2,2,1,K[11])}return out}

 // ---------- Nível 6: o relevo ----------
 // cada batida mede NF pontos de um lado a outro do barco. As fileiras ficam em Z, a mais nova no fim; NaN é o que ainda não foi medido
 const NF=33,NL=66,MEIA=30;
 function fileira(X,Z,h,v,m=MUNDO){m.le(X,Z,O);const r=lim(O[0]*1.732,4,MEIA),c=Math.cos(h),s=-Math.sin(h);for(let b=0;b<NF;b++){const w=(b-16)/16*r;m.le(X+c*w,Z+s*w,O);v[b]=O[0]-O[1]}return r}
 const LUT=TERRA_.map(l=>{const K=l.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),q=new Uint32Array(64*16);for(let a=0;a<64;a++)for(let b=0;b<16;b++){const t=a/63*4,i=Math.min(3,t|0),f=t-i,g=.35+b/15*.95,v=n=>lim((K[i][n]+(K[i+1][n]-K[i][n])*f)*g,0,255)|0;q[a*16+b]=(255<<24|v(2)<<16|v(1)<<8|v(0))>>>0}return q});
 // de que canto se olha: 0 da direita do barco, 1 de trás, 2 da esquerda, 3 da frente. [passo para o lado, passo para o fundo da figura, começo, quantos de lado, quantos para o fundo]
 const VISTA=[[NF,-1,NF-1,NL,NF],[1,2*NF,0,NF,NF],[-NF,1,(NL-1)*NF,NL,NF],[-1,-2*NF,NL*NF-1,NF,NF]],LARGO=128;
 const pers=z=>1/(1+z*.55),chaoY=z=>75-z*43;
 // su: quanto o ponto sobe do que há a 4 feixes de cada lado. O que sai do chão fica claro com a beirada escura, também numa encosta, onde a cor sozinha o esconderia
 // q: {Z, p0 o mais raso, p1 o mais fundo, lado, pontos:[[fileira, feixe, fundura]]}. x0 e x1: a fatia
 function relevo(q,out,x0=0,x1=W,c=0){const[sa,sb,o,NA,NB]=VISTA[q.lado||0],K=LUT[c],Z=q.Z,fx=q.p1-q.p0,esc=Math.min(3,26/fx),ceu=CEU_[c];
  for(let x=x0;x<x1;x++){for(let y=0,i=x;y<H;y++,i+=W)out[i]=ceu;let topo=H;for(let b=0;b<NB-1;b++){const z=b/(NB-1),e=pers(z),l=NA*.5+(x+.5-W/2)/LARGO*NA/e;if(l<0||l>=NA-1)continue;const i=l|0,f=l-i,k=o+i*sa+b*sb,a=Z[k],a2=Z[k+sa],d=Z[k+sb],d2=Z[k+sa+sb];if(!(a+a2+d+d2>0)){continue}
    const h=q.p1-(a*(1-f)+a2*f),h2=q.p1-(d*(1-f)+d2*f),y=Math.max(0,chaoY(z)-h*esc*e|0);if(y>=topo)continue;
    const fb=k%NF,su=fb>3&&fb<NF-4?(Z[k-4]+Z[k+4])/2-a:0,luz=lim(8+(h2-h)*esc*-.55+(a-a2)*esc*-.6+(su>.5||su<-.5?lim(su*1.6,-4,7):0)-z*3-(i%8==0&&f<.3||b%8==0?2:0),0,15)|0,t=lim(h/fx*63,0,63)|0,fim=topo==H?Math.min(H,y+Math.max(6,chaoY(z)+5-y)|0):topo;let j=y*W+x;
    for(let n=y;n<fim;n++,j+=W)out[j]=topo==H&&n>y+2?K[(t>>1)*16+2]:K[t*16+luz];topo=y}}
  return out}
 // onde um ponto da malha cai na figura
 function poe(q,fi,b,p){const[sa,,,NA,NB]=VISTA[q.lado||0],L=q.lado||0,i=L==0?fi:L==1?b:L==2?NL-1-fi:NF-1-b,n=L==0?NF-1-b:L==1?fi/2:L==2?b:(NL-1-fi)/2,z=n/(NB-1),e=pers(z),esc=Math.min(3,26/(q.p1-q.p0));return[W/2+(i-NA*.5)*LARGO/NA*e,chaoY(z)-(q.p1-p)*esc*e,chaoY(z)]}
 // o cardume por cima, com um pingo de sombra até o chão, e o barco na ponta de agora
 function pontos(q,out,c=0){const br=u32(c?'#ffe600':'#eaf6ff'),so=u32(c?'#808080':'#5a7a92');for(const[fi,b,p]of q.pontos){const k=Math.round(fi)*NF+Math.round(b),g=q.Z[k];if(!(g>0))continue;const[x,y]=poe(q,fi,b,p),yc=poe(q,fi,b,g)[1];if(y<3)continue;for(let j=y+4;j<yc&&j<y+34;j+=4)caixa(out,x,j,1,1,so);caixa(out,x,y,2,2,br)}
  const[x,y]=poe(q,NL-1,16,q.p0-(q.p1-q.p0)*.12);caixa(out,x-1,Math.max(0,y-3),3,1,br);caixa(out,x,Math.max(1,y-2),1,2,br);return out}

 // ---------- A carta da pessoa ----------
 const CASA=12,N16=16,HEX='0123456789abcdef',chave=(e,X,Z)=>{const a=Math.floor(X/CASA),b=Math.floor(Z/CASA);return[e+'/'+Math.floor(a/N16)+'/'+Math.floor(b/N16),(b&15)*16+(a&15)]};
 const ve=(s,e,X,Z)=>{const[k,i]=chave(e,X,Z),t=s.fnd[k];return!!t&&(parseInt(t[i>>2],16)>>(i&3)&1)==1};
 // devolve a chave do pedaço se a casa é nova
 function anota(s,e,X,Z){const[k,i]=chave(e,X,Z),t=s.fnd[k]||'0'.repeat(LETRAS),n=parseInt(t[i>>2],16);if(n>>(i&3)&1)return'';delete s.fnd[k];s.fnd[k]=t.slice(0,i>>2)+HEX[n|1<<(i&3)]+t.slice((i>>2)+1);const l=Object.keys(s.fnd);for(let j=0;j<l.length-PEDACOS;j++)delete s.fnd[l[j]];return k}

 // ---------- Save e preço ----------
 function conserta(s,o){const v=o&&o.sn!==undefined?INTEIRO(o.sn,SONARES.length):-1;s.sn=v>0?v:s.gear.sonar?3:0;if(s.sn)s.gear.sonar=1;
  const p=s.son&&INTEIRO(s.son.p,TELAS.length);if(s.son)s.son.p=p>0?p:0;
  const f=s.fnd&&typeof s.fnd=='object'&&!Array.isArray(s.fnd)?s.fnd:{};s.fnd=Object.fromEntries(Object.entries(f).filter(([k,t])=>/^\d+(\/-?\d{1,4}){2}$/.test(k)&&typeof t=='string'&&/^[0-9a-f]{64}$/.test(t)).slice(-PEDACOS));return s}
 // o velho vale metade na troca
 const preco=(n,tem=0)=>SONARES[n].cost-(tem?SONARES[tem].cost/2:0);

 // ---------- Som que dura (SND.laco), e daqui para baixo a loja: usam o navegador ----------
 // som.js carrega depois daqui: sonar.js chama sons() quando o aparelho liga. giro: o motorzinho do mostrador, com um tom para cada faixa. servo: o suporte virando. mapa: zumbido grave, quase de navio
 function sons(){if(!SND.tijolo)return;const{FAZ,osc,rui}=SND.tijolo;FAZ.sondagiro=g=>{const a=osc('sawtooth',86,.16),b=osc('triangle',172,.3),r=rui('bandpass',900,2);a.connect(g);b.connect(g);r.connect(g);return(k,t,o)=>{const f=[104,92,80][o.q&&o.q.f||0],n=SND.ac.currentTime;a.o.frequency.setTargetAtTime(f,n,.2);b.o.frequency.setTargetAtTime(f*2,n,.2);return k*.03*(.8+.2*Math.sin(t*PI*16))}};
  FAZ.sondaservo=g=>{osc('sawtooth',210,.25).connect(g);rui('bandpass',1700,3).connect(g);return k=>k*.03};FAZ.sondamapa=g=>{for(const[f,v]of[[73.4,.5],[110,.4],[146.8,.22]])osc('sine',f,v).connect(g);return(k,t)=>k*.05*(.85+.15*Math.sin(t*.9))}}

 const DIZ=[,'Um mostrador redondo que pisca. Mostra a isca descendo e o que chega perto dela, só naquele instante. Vê até 60 m.',
  'Uma agulha risca o eco no papel, e o risco fica: dá para voltar e comparar. Vê até 120 m.',
  'A cor diz se o fundo é mole ou duro. Tem dois feixes, guarda por onde o barco andou e apita com peixe perto da isca.',
  'Com o barco andando, mostra os dois lados dele, com sombra: um casco aparece inteiro. A lupa separa o que está colado no fundo.',
  'A imagem se mexe. Dá para ver o peixe nadar, seguir a isca e desistir. Alcança 30 m.',
  'Desenha o fundo em relevo atrás do barco e pinta no seu mapa tudo o que você mediu.'];
 const primeiro=n=>ORDEM_B.find(b=>FB(b).sonda>=n),algum=n=>S.boats.some(b=>FB(b).sonda>=n);
 // o que a loja diz quando o aparelho não cabe no barco de agora
 const falta=n=>{if(FB().sonda>=n)return'';const b=primeiro(n),o=b===undefined?'':BOATS[b].n;return(FB().remo?'Este precisa de motor. ':'Este é grande para o barco de agora. ')+'Funciona a partir '+(/^(Barco|Navio)/.test(o)?'do ':'da ')+o+'.'};
 let aberta=0;const figs=[];
 // a figura de cada um é a tela de verdade, com um casco e peixes inventados só para ela (sonar.js)
 const figura=n=>{const c=S.son.c,k=n+'/'+c;if(!figs[k])figs[k]=SONAR.figura(n);const f=mk(figs[k].width,figs[k].height);f.getContext('2d').drawImage(figs[k],0,0);const w=innerWidth<560?104:146;f.style.cssText='width:'+w+'px;height:auto;image-rendering:pixelated;box-shadow:0 0 0 2px var(--k)';return f};
 function compra(n){const c=preco(n,S.sn);if(!pay(c))return;S.sn=n;S.gear.sonar=1;S.son.p=ESTREIA[n];save();render()}
 function linha(n){const tem=S.sn,c=preco(n,tem),nao=!algum(n),em=tem==n,ja=n<tem,f=falta(n);row(figura(n),'<b>Sonar '+n+': '+SONARES[n].n[0].toLowerCase()+SONARES[n].n.slice(1)+'</b><p>'+DIZ[n]+(ja||em?'':f?' '+f:'')+(em&&f?' '+f.replace(/^[^.]*\. /,''):'')+'</p>'+(tem&&n>tem?'<p>Preço já com a troca do seu: ele vale '+fmt(SONARES[tem].cost/2)+'.</p>':''),em?'Em uso':ja?'Já tem':fmt(c),()=>compra(n),em||ja||nao||S.coins<c,em,!em&&!ja)}
 function loja(){const n=S.sn||0;if(n<6){const t=n+1;if(!VENDE(SONARES[t])&&!n)return false;if(VENDE(SONARES[t])&&!aberta)linha(t)}else if(!aberta)linha(6);
  const b=el('button','',aberta?'Fechar a lista de sonares':n<6?'Ver os seis sonares':'Ver os outros sonares'),p=el('p');b.onclick=()=>{SND.click();aberta=aberta?0:1;render()};
  if(aberta)for(let i=1;i<7;i++)if(VENDE(SONARES[i])||i==n)linha(i);p.style.margin='2px 0 16px';p.append(b);$('#body').append(p);return true}
 // a carta por cima de um mapa: pinta cada casa medida com a cor da fundura. po(X,Z) leva do mundo para o canvas; l: lado da casa, em pontos
 const COR6=TERRA_.map(l=>l.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)))),tom=(p,M,c)=>{const t=4*(1-lim(p/M,0,1)),i=Math.min(3,t|0),f=t-i;return COR6[c][i].map((v,n)=>Math.round(v+(COR6[c][i+1][n]-v)*f))},cor32=(p,M,c)=>{const[a,b,d]=tom(p,M,c);return(255<<24|d<<16|b<<8|a)>>>0};
 function casas(e,f){for(const k in S.fnd){const[a,b,z]=k.split('/').map(Number);if(a!==e)continue;const t=S.fnd[k];for(let i=0;i<256;i++)if(parseInt(t[i>>2],16)>>(i&3)&1)f((b*16+(i&15)+.5)*CASA,(z*16+(i>>4)+.5)*CASA)}}
 return{L:SONARES,PEDACOS,LETRAS,W,H,NG,NF,NL,TELAS,ESTREIA,cabe,qual,proxima,PAPEL,AMBAR,DOURO,TERRA:TERRA_,VIVO,giro,lados,LADO,CABO,FIM,lupa,JAN,ACIMA,leque,janela,desce,CABOV,vivo,fileira,relevo,poe,pontos,DOU,anota,ve,CASA,casas,tom,cor32,conserta,preco,sons,loja,falta,DIZ,get aberta(){return aberta}}})();
if(typeof module!='undefined')module.exports=SONDA;
