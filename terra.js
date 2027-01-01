// A terra da baía vista do barco: margem, mangue, morros, cidade, porto e a serra no horizonte.
// O relevo vem de baia.js. Aqui ele vira malha em pedaços, com menos detalhe ao longe, montada um pouco por quadro para nunca travar.
const TERRA=(()=>{
 const N=32,CEL=[4,8,16,32],LONGE=2300;                           // células por lado de cada pedaço, tamanho delas (m) e até onde vai a malha
 const {sv,acaso}=BAIA,mist=(a,b,t)=>a+(b-a)*t,cor=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 // tipos no pixel: 0 liso, 1 folhagem, 2 chão molhado, 3 pedra, 4 janela acesa à noite, 5 luz de sinal, 6 muralha de pedra em fiadas
 const LISO=0,FOLHA=1,CHAO=2,PEDRA=3,JANELA=4,SINAL=5,MURO=6;

 // ---------- Imagem ----------
 // A profundidade é espremida ao longe: a malha distante fica sempre na frente do mar da mesma distância, sem tremer
 // O quanto vem de CENARIO.puxa (cenarios.js): menos onde a profundidade tem 24 bits. Já foi 40%, e um morro tapava o navio parado 60 m na frente dele
 // d vai em centenas de metros: na TV o pixel só tem 16 bits, e metro ao quadrado estoura
 const VS=(P,PX)=>`#version 300 es
precision highp float;in vec3 p;in vec4 n,c;${P}uniform vec3 o,v_lit,v_sunC,v_sd,v_md,v_lampP;uniform float v_sunI,v_moonI,v_nightK;out vec4 K;out vec4 w;out vec3 L;out vec3 d;
void main(){vec3 q=p+o,N=normalize(n.xyz*2.-1.),e=q-cp;float r=length(e);L=v_lit*(.52+.26*N.y)+v_sunC*v_sunI*max(dot(N,v_sd),0.)*.6+vec3(.5,.62,1.)*v_moonI*max(dot(N,v_md),0.)*.2;
 float ld=min(distance(q,v_lampP),900.);L+=vec3(1.,.7,.34)*v_nightK*step(-500.,v_lampP.y)*(1.5/(1.+ld*ld*.2));K=vec4(c.rgb,.62*(1.-exp(-r/5200.)));w=vec4(p.x*.8+p.z*.55,p.y+(p.x-p.z)*.3,q.y,c.a*255.);if(w.w>5.5)w.xy=vec2((p.x*N.z-p.z*N.x)/max(length(N.xz),.01),p.y);d=e/max(r,.01)*min(r,2000.)*.01;
 gl_Position=proj(q);if(esp.x>0.)return;float z=gl_Position.w,${PX};const float n0=.08,f0=6000.;gl_Position.z=((z*k*(f0+n0)-2.*f0*n0)/(f0-n0))/k;}`;
 const FS=C=>C+`in vec4 K;in vec4 w;in vec3 L;in vec3 d;out vec4 o;void main(){float r=length(d)*100.;if(r>160.&&w.z<0.)discard;vec3 c=K.rgb;float m=w.w,pe=1./(1.+r*.004),fo=min(.97,1.-exp(-r/1500.*(fog*42.+rain*7.))+.1*min(r/900.,1.)*(1.-fog)),pt=r<60.?7.:r<200.?3.:1.;vec2 u=floor(w.xy*pt)/pt;
 // no espelho a água borra o desenho miúdo: ele some até 45 m, e o que sobra é a média dele, que é 1
 if(esl>.5)pe*=1.-smoothstep(25.,45.,r);
 if(m<.5||pe<=0.&&m<3.5&&(m<1.5||m>2.5)){}
 else if(m<1.5){float a=ns(u*.5),b=ns(u*1.7+7.),g=h2(u*3.1+.5);c*=mix(1.,.5+.42*a+.34*b+.34*g,pe);}
 else if(m<2.5){c*=mix(1.,.76+.32*ns(u*1.1)+.16*h2(u*2.3),pe);c*=1.-.3*smoothstep(.5,.05,w.z);}
 else if(m<3.5){c*=mix(1.,.66+.4*ns(u*vec2(1.1,2.3))+.25*h2(u*1.7),pe);}
 else if(m<4.5){c=mix(c*L,vec3(1.,.84,.5)*1.05,nightK*step(.35,h2(floor(w.xy*.7))));c=mix(c,vec3(.66,.79,.83)*lit,K.w*(1.-nightK*.6));c=mix(c,bot*mix(vec3(1.),lit,.35),fo*(1.-nightK*.5));o=outc(c);return;}
 else if(m>5.5){float k=r<60.?6.:3.;vec2 v=floor(w.xy*k)/k;float y=floor(v.y*1.5+.02),x=v.x*.75+.5*mod(y,2.)+.02;c*=mix(1.,.83+.26*h2(vec2(floor(x),y))+.1*h2(v*1.7)-(r<60.?.2:.1)*max(step(fract(v.y*1.5+.02),.2),step(fract(x),.12)),pe*(1.-smoothstep(120.,260.,r)));}
 else{c=mix(c*L,c*1.3,max(nightK,.25));o=outc(mix(c,bot*mix(vec3(1.),lit,.35),fo*(1.-nightK*.6)));return;}
 c=c*L+flash*.25*K.rgb;c=mix(c,vec3(.66,.79,.83)*lit,K.w);c=mix(c,bot*mix(vec3(1.),lit,.35),fo);if(cort.w>.01&&r>cort.z*.8)c=cortina(c,normalize(d));o=outc(c);}`;

 // ---------- Montar malhas ----------
 // junta pontos (posição, normal, cor e tipo) e índices num pedaço
 function saco(){let n=0,k=0,F=new Float32Array(4096*5),B=new Uint8Array(F.buffer),I=new Uint32Array(8192);const cresce=()=>{const f=new Float32Array(F.length*2);f.set(F);F=f;B=new Uint8Array(F.buffer)};
  const s={ponto(x,y,z,nx,ny,nz,c,t,e=1){if((n+1)*5>F.length)cresce();const o=n*5;F[o]=x;F[o+1]=y;F[o+2]=z;const b=o*4+12;B[b]=nx*127+128;B[b+1]=ny*127+128;B[b+2]=nz*127+128;B[b+3]=255;B[b+4]=Math.min(255,c[0]*e);B[b+5]=Math.min(255,c[1]*e);B[b+6]=Math.min(255,c[2]*e);B[b+7]=t;return n++},
   tri(a,b,c){if(k+3>I.length){const i=new Uint32Array(I.length*2);i.set(I);I=i}I[k++]=a;I[k++]=b;I[k++]=c},
   // face solta, com a normal da própria face
   face(P,c,t=0,e=1){const[a,b,d]=P,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const i=P.map(p=>s.ponto(p[0],p[1],p[2],nx,ny,nz,c,t,e));for(let q=2;q<i.length;q++)s.tri(i[0],i[q-1],i[q])},
   // caixa girada: centro x,z, chão y, largura, altura, fundo, giro
   caixa(x,y,z,w,h,d,g,c,t=0,tampa=true){const S=Math.sin(g),C=Math.cos(g),q=(a,b)=>[x+a*C+b*S,z-a*S+b*C],K=[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)];for(let i=0;i<4;i++){const a=K[i],b=K[(i+1)%4];s.face([[b[0],y,b[1]],[a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]]],c,t)}if(tampa)s.face([[K[0][0],y+h,K[0][1]],[K[3][0],y+h,K[3][1]],[K[2][0],y+h,K[2][1]],[K[1][0],y+h,K[1][1]]],c,t,1.08);return K},
   get n(){return n},get k(){return k},fim(){return{F:F.subarray(0,n*5),I:n<65536?new Uint16Array(I.subarray(0,k)):I.slice(0,k)}}};return s}
 const VERDE={[BAIA.MANGUE]:['#35602f','#48793a','#5d8f45','#2a4f2c'].map(cor),[BAIA.MATA]:['#2f5f36','#3f7540','#568a47','#254d2e'].map(cor),[BAIA.BREJO]:['#7b8f4a','#8ba254','#9bb060','#6a7d40'].map(cor)},BARRO=['#7a674a','#8c7757','#695640'].map(cor),AREIA=['#d8c592','#e6d6a6','#c9b581'].map(cor),RUA=['#94907e','#a39d89','#7f8a62'].map(cor),CAIS=['#a4a59e','#b3b4ac','#8d8f89'].map(cor),ROCHA=['#77746a','#8a867a','#5f5d55'].map(cor),RAIZ=cor('#5a4636'),TRONCO=cor('#6b5240');
 const GOMO=6,sen=[],cos=[];for(let i=0;i<GOMO;i++){sen.push(Math.sin(i/GOMO*6.2832));cos.push(Math.cos(i/GOMO*6.2832))}
 // copa: gomo baixo, meio largo e topo. h sorteio de 0 a 1
 // l: detalhe. De perto ganha um anel a mais e fica redonda
 function copa(s,x,y,z,r,a,v,h,l=0){const g=h*6,c0=v[3],c1=v[h*3|0],c2=v[2],S=Math.sin(g),C=Math.cos(g),b=s.ponto(x,y-a*.35,z,0,-1,0,c0,FOLHA,.72),t=s.ponto(x+S*r*.15,y+a*(l?.46:.6),z+C*r*.15,0,1,0,c2,FOLHA,1.08),M=[],Q=[];for(let i=0;i<GOMO;i++){const k=.78+.44*((h*97+i*.37)%1),X=sen[i]*C+cos[i]*S,Z=cos[i]*C-sen[i]*S;M.push(s.ponto(x+X*r*k,y+a*.12*(k-1),z+Z*r*k,X*.8,.45,Z*.8,c1,FOLHA,.86+.3*((h*31+i*.61)%1)));if(!l)Q.push(s.ponto(x+X*r*k*.66+S*r*.1,y+a*(.4+.16*(k-1)),z+Z*r*k*.66+C*r*.1,X*.55,.75,Z*.55,c2,FOLHA,.9+.25*((h*17+i*.43)%1)))}for(let i=0;i<GOMO;i++){const j=(i+1)%GOMO;if(l)s.tri(M[i],M[j],t);else{s.tri(M[i],M[j],Q[i]);s.tri(Q[i],M[j],Q[j]);s.tri(Q[i],Q[j],t)}s.tri(M[j],M[i],b)}}
 // raízes de escora do mangue-vermelho: arcos que saem do tronco e entram na lama
 function raizes(s,x,z,y0,alt,h){for(let i=0;i<5;i++){const a=h*6+i*1.2566,X=Math.sin(a),Z=Math.cos(a),r=.9+1.1*((h*53+i*.29)%1),t=.085;s.face([[x+Z*t,y0+alt,z-X*t],[x-Z*t,y0+alt,z+X*t],[x+X*r*.75-Z*t,y0+alt*.55,z+Z*r*.75+X*t],[x+X*r*.75+Z*t,y0+alt*.55,z+Z*r*.75-X*t]],RAIZ,PEDRA,.95);s.face([[x+X*r*.75+Z*t,y0+alt*.55,z+Z*r*.75-X*t],[x+X*r*.75-Z*t,y0+alt*.55,z+Z*r*.75+X*t],[x+X*r,-1.4,z+Z*r]],RAIZ,PEDRA,.8)}}
 const PAREDE=['#f0d9a0','#e8a08a','#9fc8d0','#f4eed8','#c8d8a0','#e8d0b0','#d9b8c4','#fbf8ee','#a9c4e0'].map(cor),TELHA=['#a8563a','#94492f','#b5654a','#8a5a48'].map(cor),VIDRO=cor('#3a5560'),PORTA=cor('#5a4636');
 // casa de telhado de duas águas. f: para onde a frente olha
 function casa(s,x,y,z,w,h,d,f,k,velha,longe,pe=1){const p=PAREDE[k*PAREDE.length|0],t=TELHA[k*37%1*TELHA.length|0],S=Math.sin(f),C=Math.cos(f),q=(a,b,c)=>[x+a*C+c*S,y+b,z-a*S+c*C];s.caixa(x,y-pe,z,w,h+pe,d,f,p,LISO,false);const e=velha?.35:.5,H=h+w*(velha?.22:.28);
  s.face([q(-w/2-e,h-.15,d/2+e),q(w/2+e,h-.15,d/2+e),q(w/2+e,H,0),q(-w/2-e,H,0)],t);s.face([q(w/2+e,h-.15,-d/2-e),q(-w/2-e,h-.15,-d/2-e),q(-w/2-e,H,0),q(w/2+e,H,0)],t,LISO,.85);for(const l of[-1,1])s.face([q(l*w/2,h,-l*d/2),q(l*w/2,h,l*d/2),q(l*w/2,H,0)],p,LISO,.92);
  if(longe)return;const an=velha&&h>5?2:1,n=Math.max(2,Math.round(w/2.1));for(let a=0;a<an;a++)for(let i=0;i<n;i++){const X=(i+.5)/n*w-w/2,por=!a&&(velha?i%2==0:i==(n>>1)),l=.42,b=a*(h/an)+(por?0:.95),u=a*(h/an)+Math.min(h/an-.35,velha?2.5:2.1);s.face([q(X-l,b,d/2+.04),q(X+l,b,d/2+.04),q(X+l,u,d/2+.04),q(X-l,u,d/2+.04)],por?PORTA:VIDRO,por?LISO:JANELA)}
  if(velha)s.face([q(-w/2,h-.3,d/2+.05),q(w/2,h-.3,d/2+.05),q(w/2,h-.02,d/2+.05),q(-w/2,h-.02,d/2+.05)],cor('#f7f3e6'))}
 // para que lado fica a água, a partir de um ponto em terra
 const cidade=(x,z)=>{for(const[a,b]of[[14,0],[-14,0],[0,14],[0,-14]]){const t=BAIA.tipo(x+a,z+b);if(t==BAIA.CIDADE||t==BAIA.PORTO)return true}return false};
 const paraAgua=(x,z)=>{const e=9,a=BAIA.dist(x+e,z)-BAIA.dist(x-e,z),b=BAIA.dist(x,z+e)-BAIA.dist(x,z-e);return Math.atan2(a,b)};
 // casario colonial: a beira do Itiberê e o morro da matriz de Antonina. x, z e raio (m do jogo)
 const HIST=[[2560,-1720,95],[-17960,8470,62]].map(h=>[h[0]*BAIA.ESCALA,h[1]*BAIA.ESCALA,h[2]]);
 // Lugares onde fica uma construção grande: nada de árvore nem de casa em cima. O quinto número diz que o morro fica como é; sem ele o chão é aplainado
 const limpo=(E=>[[0,2,17,21],[-9,42,13,44],[2200*E,82,300,68],[2663*E,-2203*E,12,14],[2024*E,-1772*E,10,12],[-420*E,-300*E,56,44],[500*E,-500*E,44,30],[1960,495,15,12],
  [-18006*E,8353*E,13,17,1],[-18628*E,8429*E,8,10,1],[-17905*E,8375*E,8,9],[-14580*E,5540*E,82,52],[24134*E,-3562*E,9,9,1],[22055*E,-430*E,29,27],[21241*E,-7300*E,5,5,1],[20260*E,23121*E,9,11,1]])(BAIA.ESCALA),zona=(x,z)=>{for(const c of limpo)if(Math.abs(x-c[0])<c[2]&&Math.abs(z-c[1])<c[3])return c[4]?2:1;return 0},livre=(x,z)=>!zona(x,z);
 // no trecho de Paranaguá a cidade é plana; nas outras ela sobe o morro
 const plano=(x,z)=>x>-1536&&x<3072&&z>-1536&&z<1536;
 // altura do que se vê num ponto em terra: chão da cidade, areia, pedra ou copa das árvores. d: distância da margem, t: tipo, l: detalhe
 function piso(x,z,l,d,t){let y=BAIA.chao(x,z),c=BAIA.topo(x,z);if(t==BAIA.CIDADE||t==BAIA.PORTO)return Math.max(y+.4,plano(x,z)||t==BAIA.PORTO?c<9?Math.min(c,3.4):3.4+(c-9)*1.1:mist(2.2,Math.max(c,2.2),sv(1,9,-d)));
  const h=acaso(Math.round(x/4),Math.round(z/4)),q=zona(x,z);if(t==BAIA.AREIA)return mist(y,Math.max(y,Math.min(c,2.4)),sv(0,9,-d));if(t==BAIA.ROCHA)return mist(y,Math.max(c+(h-.5)*1.8,y+.5+h*1.2),sv(.1,3,-d));
  if(t==BAIA.MANGUE)c=Math.max(c,4.6);else if(t==BAIA.BREJO)c=Math.min(c,2.4);else c=Math.max(c,q==2?2.4:5);if(q!=2)c+=(h-.5)*(t==BAIA.BREJO?.5:2.6);if(q==1)c=Math.min(c,2.6);return t==BAIA.MANGUE&&l<2?mist(y,Math.max(c,y),sv(5.5,10,-d)):mist(y,Math.max(c,y),sv(.4,4.5+l*2,-d))}
 // o chão de uma construção, para ela não ficar no ar nem enterrada
 const pe=(x,z)=>piso(x,z,0,BAIA.dist(x,z),BAIA.tipo(x,z));
 let ralo=false;                                                  // imagem leve: menos árvores ao longe, para a TV
 // um pedaço de terreno. Devolve um gerador: a cada passo faz uma parte, para o trabalho caber em vários quadros
 function* monta(l,cx,cz){const e=CEL[l],T=N*e,X0=cx*T,Z0=cz*T,W=N+3,Y=new Float32Array(W*W),D=new Float32Array(W*W),K=new Uint8Array(W*W);let tem=false;
  for(let j=0;j<W;j++){for(let i=0;i<W;i++){const x=X0+(i-1)*e,z=Z0+(j-1)*e,o=j*W+i,d=D[o]=BAIA.dist(x,z),t=K[o]=BAIA.tipo(x,z);let y;
    if(d<=0)y=piso(x,z,l,d,t);else{y=BAIA.chao(x,z);if(l>1&&d<e*.5&&t!=BAIA.PORTO)y=Math.min(y,.3)}
    Y[o]=y;if(y>-1.7)tem=true}if(j%6==5)yield}
  if(!tem)return null;const s=saco(),V=new Int32Array(W*W).fill(-1),pega=(i,j)=>{const o=j*W+i;if(V[o]>=0)return V[o];const x=(i-1)*e,z=(j-1)*e,y=Y[o],a=Y[o-1]-Y[o+1],b=Y[o-W]-Y[o+W],q=1/Math.hypot(a,2*e,b),ny=2*e*q,t=K[o],h=acaso(Math.round((X0+x)/4),Math.round((Z0+z)/4),3);let c,ty=CHAO,k=.9+.2*h;
    // de longe a praia é mais estreita que a célula: olha o tipo na própria linha da margem. A pedra fica só no pé do morro
    const P=D[o],gx=D[o+1]-D[o-1],gz=D[o+W]-D[o-W],gn=Math.hypot(gx,gz)||1,b0=l&&P>-e&&P<e*.8&&y<4&&t!=BAIA.PORTO?BAIA.tipo(X0+x-gx/gn*(P+2.5),Z0+z-gz/gn*(P+2.5)):t;
    if(P>0||P>(t==BAIA.MANGUE&&l<2?-6.5:-1.2)&&t!=BAIA.PORTO||b0==BAIA.AREIA||b0==BAIA.ROCHA&&y<2.5+h*3){c=(b0==BAIA.AREIA?AREIA:b0==BAIA.ROCHA?ROCHA:BARRO)[h*3|0];if(b0==BAIA.ROCHA&&P<=0)ty=PEDRA}
    else if(t==BAIA.PORTO)c=CAIS[h*3|0],ty=LISO;else if(t==BAIA.CIDADE)c=RUA[h*3|0];
    else{const v=VERDE[t]||VERDE[BAIA.MATA];if(t==BAIA.MATA&&ny<.42&&h<.2&&y>9){c=ROCHA[h*15%3|0];ty=PEDRA}else{c=v[Math.min(2,h*3.2|0)];ty=FOLHA;if(D[o]>-4)k*=.72}}
    return V[o]=s.ponto(x,y,z,a*q,ny,b*q,c,ty,k)};
  const fundo=-1.75;for(let j=1;j<=N;j++){for(let i=1;i<=N;i++){const o=j*W+i,a=Y[o],b=Y[o+1],c=Y[o+W],d=Y[o+W+1];if(Math.max(a,b,c,d)<fundo)continue;const A=pega(i,j),B=pega(i+1,j),C=pega(i,j+1),E=pega(i+1,j+1);if(Math.abs(a-d)<Math.abs(b-c)){s.tri(A,C,E);s.tri(A,E,B)}else{s.tri(A,C,B);s.tri(B,C,E)}}if(j%10==9)yield}
  // saia nas bordas: tapa a fresta entre pedaços de detalhe diferente
  const saia=(i,j,I,J)=>{const o=j*W+i,p=J*W+I;if(Math.max(Y[o],Y[p])<.6)return;const f=q=>[(q[0]-1)*e,(q[1]-1)*e],a=f([i,j]),b=f([I,J]),k=e*.8+2,A=pega(i,j),B=pega(I,J),c=VERDE[BAIA.MATA][3],n1=s.ponto(a[0],Y[o]-k,a[1],0,.5,0,c,FOLHA,.8),n2=s.ponto(b[0],Y[p]-k,b[1],0,.5,0,c,FOLHA,.8);s.tri(A,B,n1);s.tri(B,n2,n1)};
  for(let i=1;i<=N;i++){saia(i,1,i+1,1);saia(i,N+1,i+1,N+1);saia(1,i,1,i+1);saia(N+1,i,N+1,i+1)}yield;
  // árvores e casas. De perto, cada célula da margem tem a sua; ao longe, menos e maiores
  if(l<3)for(let j=1;j<=N;j++){for(let i=1;i<=N;i++){const o=j*W+i,t=K[o]==BAIA.ROCHA&&Y[o]>5?BAIA.MATA:K[o],d=D[o],x=(i-1)*e,z=(j-1)*e,I=Math.round((X0+x)/4),J=Math.round((Z0+z)/4),h=acaso(I,J,7),g=acaso(I,J,8);if(d>0||!livre(X0+x,Z0+z))continue;
    if(t==BAIA.MANGUE||t==BAIA.MATA||t==BAIA.BREJO&&h<.12){const beira=d>(t==BAIA.MANGUE?-9:-6)-e*.4,v=VERDE[t];if(!(beira||h<(l?.34:.3))||ralo&&l&&g>(l>1?.4:.6))continue;const px=x+(h-.5)*e*.8,pz=z+(g-.5)*e*.8,dd=BAIA.dist(X0+px,Z0+pz);if(dd>-.2)continue;const m=t==BAIA.MANGUE;if(beira&&!m&&g<.45&&cidade(X0+x,Z0+z))continue;const al=(m?3.1:5)+h*(m?2.6:3.4),ch=Math.max(BAIA.chao(X0+px,Z0+pz),.2),r=(m?2.5:2.6)*(1+l*.5)*(ralo&&l?1.25:.8+g*.6);
     if(beira){copa(s,px,ch+al,pz,r,al*(m?.95:.7),v,h,l);if(m&&l<2&&g>.35)copa(s,px+(g-.6)*e,ch+al*.5,pz+(h-.5)*e,r*.72,al*.62,v,g,1);if(l<1){if(m){raizes(s,px,pz,ch,1.7,g);s.caixa(px,ch+1.5,pz,.2,al-1.4,.2,h*3,TRONCO,PEDRA,false)}else s.caixa(px,ch-1,pz,.28,al,.28,h*3,TRONCO,PEDRA,false)}else if(l<2)s.caixa(px,ch-1,pz,.3,al*.8,.3,h*3,RAIZ,PEDRA,false)}else copa(s,px,Y[o]+.4,pz,r*1.25,r*1.5,v,h,l)}
    else if(t==BAIA.CIDADE){const hist=HIST.some(q=>Math.hypot(X0+x-q[0],Z0+z-q[1])<q[2]),vila=X0+x>2500||Z0+z>1600&&X0+x>0,p=hist?8:12;if((X0+x)%p||(Z0+z)%p||l==2&&(I+J)%2)continue;if(d>-5||h<(hist?.06:vila?.42:.3))continue;const f=d>-40?paraAgua(X0+x,Z0+z):g*4|0?(g*4|0)*1.5708:0;if(!hist&&h>(vila?.8:.93)){copa(s,x,Y[o]+5,z,2.6,4,VERDE[BAIA.MATA],g,l);continue}
     const w=hist?6.6+g*1.4:vila?4.6+g*2:6+g*3.5,H=hist?(h<.55?6.4:3.8):vila?2.6+h*.7:g>.93?9:3+h*1.2,ba=Math.min(Y[o],Y[o+1],Y[o-1],Y[o+W],Y[o-W]);casa(s,x+(hist?0:(h-.5)*3),Y[o],z+(hist?0:(g-.5)*3),w,H,hist?7:vila?6:7.5,f,acaso(I,J,9),hist,l>1,Math.min(6,1+Y[o]-ba))}
    else if(t==BAIA.PORTO&&!((X0+x)%24)&&!((Z0+z)%24)&&d<-26&&h<.4&&l<3)s.caixa(x,Y[o]-1,z,16+g*6,7+h*8,13,0,cor(['#d8dcd8','#c3ccc8','#e2dccb'][g*3|0]))}if(j%4==3)yield}
  return s.fim()}

 // ---------- Construções que se reconhecem ----------
 // cada uma vira uma malha só, com origem no lugar. Tamanho de verdade ou quase
 const Cc=o=>{for(const k in o)o[k]=cor(o[k]);return o},T0=Cc({branco:'#f4f1e6',creme:'#ead9ae',telha:'#a8563a',azul:'#3f7fae',cinza:'#8a9298',ferro:'#5a666c',claro:'#dfe6e8',verm:'#c8443a',verde:'#2f8a5a',escuro:'#2f4a5c',vinho:'#7a2f34',amarelo:'#e0a030',conves:'#8a5a4a',madeira:'#8a6a44',preto:'#26323c'});
 function igreja(s,x,y,z,g,k=1,duas=false){const S=Math.sin(g),C=Math.cos(g),q=(a,b,c)=>[x+(a*C+c*S)*k,y+b*k,z+(-a*S+c*C)*k],cx=(a,b,c,w,h,d,co,t=0)=>{const p=q(a,b,c);s.caixa(p[0],p[1],p[2],w*k,h*k,d*k,g,co,t)};
  cx(0,-1,-10,13,11,24,T0.branco);s.face([q(-7.2,9.6,-22.6),q(-7.2,9.6,2),q(0,14,2),q(0,14,-22.6)],T0.telha,0,.9);s.face([q(7.2,9.6,2),q(7.2,9.6,-22.6),q(0,14,-22.6),q(0,14,2)],T0.telha);cx(0,-1,2.4,14,13,1.6,T0.creme);s.face([q(-6,12,3.2),q(6,12,3.2),q(3.4,15,3.2),q(0,17.5,3.2),q(-3.4,15,3.2)],T0.creme);s.face([q(6,12,1.8),q(-6,12,1.8),q(-3.4,15,1.8),q(0,17.5,1.8),q(3.4,15,1.8)],T0.creme,0,.8);
  for(const l of duas?[-1,1]:[0]){const a=l*5.6,b=duas?3.8:4.6;cx(a,0,duas?1.6:1,b,duas?17:21,b,T0.branco);const t=duas?17:21;cx(a,t,duas?1.6:1,b+.7,.7,b+.7,T0.creme);cx(a,t+.7,duas?1.6:1,b*.72,4,b*.72,T0.branco);for(let i=0;i<4;i++){const u=i*1.5708,v=u+1.5708,r=b*.62,zc=duas?1.6:1;s.face([q(a+Math.sin(u+.785)*r,t+4.7,zc+Math.cos(u+.785)*r),q(a+Math.sin(v+.785)*r,t+4.7,zc+Math.cos(v+.785)*r),q(a,t+9,zc)],T0.telha,0,.85+.1*i)}cx(a,t+9,duas?1.6:1,.22,2.4,.22,T0.cinza);cx(a,t+10.2,duas?1.6:1,1.3,.22,.22,T0.cinza);const zf=duas?3.55:3.35;s.face([q(a-.7,t-5,zf),q(a+.7,t-5,zf),q(a+.7,t-2,zf),q(a-.7,t-2,zf)],T0.ferro,JANELA)}
  s.face([q(-1.3,0,3.3),q(1.3,0,3.3),q(1.3,4,3.3),q(-1.3,4,3.3)],PORTA);for(const a of[-4,4])s.face([q(a-.8,5.4,3.3),q(a+.8,5.4,3.3),q(a+.8,8.4,3.3),q(a-.8,8.4,3.3)],VIDRO,JANELA)}
 // guindaste de contêiner: pórtico de quatro pernas com a lança sobre o navio. g: para que lado fica a água
 function guindaste(s,x,y,z,g,k,co){const S=Math.sin(g),C=Math.cos(g),q=(a,c)=>[x+(a*C+c*S)*k,z+(-a*S+c*C)*k],cx=(a,b,c,w,h,d,o,t=0)=>{const p=q(a,c);s.caixa(p[0],y+b*k,p[1],w*k,h*k,d*k,g,o,t)};for(const a of[-9,9])for(const c of[-8,8])cx(a,0,c,1.5,34,1.5,co);for(const c of[-8,8]){cx(0,12,c,18,1.4,1.2,co);cx(0,33,c,19,1.6,1.4,co)}for(const a of[-9,9])cx(a,12,0,1.2,1.4,16,co);for(const a of[-3,3])cx(a,35,16,1.3,2,72,co);for(let c=-18;c<52;c+=8)cx(0,35.6,c,6,.6,.6,co);cx(0,37,-6,1.6,20,1.6,co);cx(0,29.5,14,3,3.4,4,T0.claro,JANELA);
  const li=(a,b)=>{const m=q(-.3,a[1]),n=q(.3,a[1]),o=q(.3,b[1]),r=q(-.3,b[1]);s.face([[m[0],y+a[0]*k,m[1]],[n[0],y+a[0]*k,n[1]],[o[0],y+b[0]*k,o[1]],[r[0],y+b[0]*k,r[1]]],co);s.face([[r[0],y+b[0]*k,r[1]],[o[0],y+b[0]*k,o[1]],[n[0],y+a[0]*k,n[1]],[m[0],y+a[0]*k,m[1]]],co,0,.8)};li([57,-6],[37.5,34]);li([57,-6],[37.5,50]);li([57,-6],[37,-19]);cx(0,57,-6,.9,.9,.9,T0.verm,SINAL);cx(0,37.4,52,.9,.9,.9,T0.verm,SINAL)}
 // navio parado. g: rumo da proa; carga: 1 contêineres, 0 granel. Sem nome nem marca
 const CARGA=['#c8503c','#3f7fae','#e0b04a','#5a8f6a','#d8d4c8','#8a6a9a'].map(cor);
 function navio(s,x,z,g,L,co,carga,h0){const S=Math.sin(g),C=Math.cos(g),B=L*.15,H=L*.062+3,q=(a,b,c)=>[x+a*C+c*S,b,z-a*S+c*C],P=[[-.5,.82],[-.42,1],[.3,1],[.42,.7],[.5,.06]].map(p=>[p[0]*L,p[1]*B/2]);const y1=c=>H+(c>.36*L?2.4:0);
  for(let i=0;i<P.length-1;i++)for(const l of[-1,1]){const[a,b]=[P[i],P[i+1]],F=(y0,y2,k,e)=>{const v=[q(l*a[1],y0,a[0]),q(l*b[1],y0,b[0]),q(l*b[1],y2(b[0]),b[0]),q(l*a[1],y2(a[0]),a[0])];s.face(l>0?v.reverse():v,k,0,e)};F(-2,()=>1.6,cor('#8f3a30'),1);F(1.6,y1,co,1)}
  {const a=P[0];s.face([q(-a[1],-2,a[0]),q(a[1],-2,a[0]),q(a[1],H,a[0]),q(-a[1],H,a[0])].reverse(),co,0,.9)}for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]];s.face([q(-a[1],H-.6,a[0]),q(-b[1],H-.6,b[0]),q(b[1],H-.6,b[0]),q(a[1],H-.6,a[0])],T0.conves)}
  const cx=(a,b,c,w,h,d,o,t=0)=>{const p=q(a,b,c);s.caixa(p[0],p[1],p[2],w,h,d,g,o,t)},zc=-.4*L;cx(0,H-1,zc,B*.92,13,L*.07,T0.claro);for(let i=0;i<3;i++)cx(0,H+2+i*3.4,zc,B*.93,1.1,L*.071,VIDRO,JANELA);cx(0,H+12,zc,B*1.02,2.6,L*.05,T0.claro);cx(0,H+13,zc-L*.045,4,6,5,T0.amarelo);cx(0,H+14,zc,.5,8,.5,T0.cinza);cx(0,H+22,zc,.8,.8,.8,T0.verm,SINAL);cx(0,y1(L*.45),L*.46,.4,6,.4,T0.cinza);
  if(carga){for(let c=-.3*L;c<.34*L;c+=7){const n=2+acaso(c|0,L|0,h0)*3|0;for(let k=0;k<n;k++)for(let a=-1;a<=1;a++)cx(a*B*.29,H-.6+k*2.6,c,B*.27,2.5,6.2,CARGA[acaso(c|0,k*7+a,h0)*6|0])}}
  else for(let c=-.26*L;c<.34*L;c+=L*.15){cx(0,H-.6,c,B*.62,2,L*.1,cor('#a4583c'));cx(0,H-.6,c+L*.072,1.4,13,1.4,T0.amarelo);cx(B*.2,H+11,c+L*.072,B*.5,1,1,T0.amarelo)}}
 function silo(s,x,y,z,r,h,co){const n=10;let a=null;for(let i=0;i<=n;i++){const t=i/n*6.2832,b=[x+Math.sin(t)*r,z+Math.cos(t)*r];if(a){s.face([[b[0],y,b[1]],[a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]]].reverse(),co,0,.86+.2*Math.sin(t));s.face([[a[0],y+h,a[1]],[b[0],y+h,b[1]],[x,y+h+r*.35,z]],co,0,1.05)}a=b}}
 // boia de canal: vermelha a boreste e verde a bombordo de quem entra
 function boia(s,x,z,verm){const c=verm?T0.verm:T0.verde;silo(s,x,-1,z,1.15,1.7,c);s.caixa(x,.7,z,.9,2.6,.9,.6,c);s.caixa(x,3.3,z,.5,.5,.5,0,c,SINAL)}
 // a margem mais perto de um ponto, na linha do rumo g: onde, indo para esse lado, a terra acaba e a água começa
 const beira=(x,z,g=0)=>{const S=Math.sin(g),C=Math.cos(g);const D=r=>BAIA.dist(x+S*r,z+C*r);for(let k=0;k<200;k++)for(const r of k?[k,-k]:[0])if(D(r)<=0&&D(r+1)>0)return[x+S*(r+1),z+C*(r+1)];return[x,z]};
 // adro: o arrimo de pedra que nivela uma igreja no morro
 const adro=(s,y,g,k)=>s.caixa(-10*k*Math.sin(g)*.92,y-7,-10*k*Math.cos(g)*.92,17*k,7.1,31*k,g,cor('#a59a86'),PEDRA);
 // tronco de cone em pé: torre de farol, cúpula, coluna
 function tronco(s,x,y,z,r0,r1,h,c,n=10,t=0){let a=null;for(let i=0;i<=n;i++){const q=i/n*6.2832,S=Math.sin(q),C=Math.cos(q),b=[x+S*r0,z+C*r0,x+S*r1,z+C*r1];if(a)s.face([[a[0],y,a[1]],[b[0],y,b[1]],[b[2],y+h,b[3]],[a[2],y+h,a[3]]],c,t,.86+.2*Math.sin(q+.8));a=b}}
 // telhado de quatro águas sobre quatro colunas: o quiosque da ponta do trapiche
 function quiosque(s,x,y,z,g,l,c){const S=Math.sin(g),C=Math.cos(g),q=(a,b,k)=>[x+a*C+k*S,y+b,z-a*S+k*C];for(const a of[-1,1])for(const k of[-1,1]){const p=q(a*l*.42,0,k*l*.42);s.caixa(p[0],p[1],p[2],.26,2.9,.26,g,T0.branco)}const e=l*.62;for(let i=0;i<4;i++){const P=[[-e,-e],[e,-e],[e,e],[-e,e]],u=P[i],v=P[(i+1)%4];s.face([q(v[0],2.8,v[1]),q(u[0],2.8,u[1]),q(0,4.9,0)],c,0,.82+.09*i);s.face([q(u[0],2.8,u[1]),q(v[0],2.8,v[1]),q(0,3.1,0)],T0.madeira,0,.7)}}
 // As construções entram por grupos: cada um espera os pedaços do mapa em volta dele, porque só com eles se sabe onde está a margem.
 // A malha de cada uma é feita depois, na sua vez. SOL: o que para o barco (caixas giradas e bolas)
 // LUZES: lâmpadas que riscam a água à noite (as quatro mais fortes por vez, em primeira.js)
 let LUZES=[],OBRAS=[],SOL=[];const GRUPO=[],PRONTO=new Set(),E1=BAIA.ESCALA,poe=(nome,X,Z,r,f,mais)=>OBRAS.push({nome,x:X*E1,z:Z*E1,r,f,...mais}),bloco=(x,z,w,l,g)=>SOL.push({x,z,w:w/2,l:l/2,s:Math.sin(g),c:Math.cos(g)}),bola=(x,z,r)=>SOL.push({x,z,r}),em=(x,z)=>Math.max(2.4,Math.min(3.4,BAIA.topo(x,z)));
 // X, Z em metros reais; r: até onde os pedaços precisam ter chegado, em metros do jogo
 const grupo=(X,Z,r,f)=>GRUPO.push([X*E1,Z*E1,r,f]);
 function planeja(){for(const g of GRUPO)if(!PRONTO.has(g)&&BAIA.veio(g[0],g[1],g[2])){PRONTO.add(g);g[3](E1)}}
 const trapiche=(s,px,pz,g,l,w=1.8,y=0)=>{const S=Math.sin(g),C=Math.cos(g);s.caixa(px+S*(l/2-3),1.2+y,pz+C*(l/2-3),w,.2,l,g,T0.madeira);for(let k=-2;k<l-3;k+=4)for(const e of[-w*.42,w*.42])s.caixa(px+S*k+C*e,-3.4,pz+C*k-S*e,.22,4.7+y,.22,g,T0.madeira)};
 // cais reto: laje de concreto que acompanha a margem na linha do rumo g (para a água), entre os afastamentos a0 e a1 do meio
 const caisReto=(s,x,z,g,a0,a1,fundo)=>{const S=Math.sin(g),C=Math.cos(g);s.face([[x+C*a0,2.6,z-S*a0],[x+C*a1,2.6,z-S*a1],[x+C*a1-S*fundo,2.6,z-S*a1-C*fundo],[x+C*a0-S*fundo,2.6,z-S*a0-C*fundo]],CAIS[1]);s.face([[x+C*a0,-3,z-S*a0],[x+C*a1,-3,z-S*a1],[x+C*a1,2.6,z-S*a1],[x+C*a0,2.6,z-S*a0]],CAIS[2],0,.8);for(const a of[a0,a1])s.face([[x+C*a,-3,z-S*a],[x+C*a,2.6,z-S*a],[x+C*a-S*fundo,2.6,z-S*a-C*fundo],[x+C*a-S*fundo,-3,z-S*a-C*fundo]],CAIS[2],0,.7)};
 const cargueiro=(nome,X,Z,g,L,co,cg,h0,r=2300)=>{bloco(X*E1,Z*E1,L*.15,L,g);poe(nome,X,Z,r,s=>navio(s,0,0,g,L,co,cg,h0))};

 // ----- Paranaguá -----
 grupo(1400,200,700,E=>{
  poe('igreja',0,0,900,s=>igreja(s,0,em(0,0),0,Math.atan2(-120,520),1));
  poe('rosario',2663,-2203,600,(s,x,z)=>igreja(s,0,em(x,z),0,paraAgua(x,z),.8,true));poe('benedito',2024,-1772,600,(s,x,z)=>igreja(s,0,em(x,z),0,1.4,.55));
  // porto: guindastes na ponta leste do cais, armazéns e silos no meio, tanques atrás
  const cais=X=>{const p=beira(X*E,60);return p[1]};
  poe('cais',2200,400,2300,(s,x,z)=>{for(let X=640;X<3500;X+=60){const a=cais(X),b=cais(X+60);s.face([[X*E-x,2.6,a-z+1.2],[(X+60)*E-x,2.6,b-z+1.2],[(X+60)*E-x,2.6,b-z-26],[X*E-x,2.6,a-z-26]],CAIS[1]);s.face([[X*E-x,-3,a-z+1.2],[(X+60)*E-x,-3,b-z+1.2],[(X+60)*E-x,2.6,b-z+1.2],[X*E-x,2.6,a-z+1.2]],CAIS[2],0,.8)}});
  for(const[i,X]of[2620,2840,3060,3280].entries())LUZES.push({x:X*E,y:30,z:cais(X)+4,f:i%2?34:44,c:i%2?[1,.95,.82]:[1,.78,.45]});for(const[i,X]of[2620,2840,3060,3280].entries())poe('guindaste'+i,X,300,2300,(s,x,z)=>guindaste(s,0,2.6,cais(X)-z-10,0,.95,i%2?T0.azul:T0.claro));
  poe('silos',1500,250,2300,(s,x,z)=>{const c=cais(1500)-z;for(let i=0;i<7;i++){silo(s,-66+i*15,2.6,c-42,6.6,36,T0.branco);silo(s,-66+i*15,2.6,c-56,6.6,36,T0.branco)}s.caixa(-21,38,c-49,108,5,8,0,T0.claro);s.caixa(42,2.6,c-49,10,50,12,0,T0.branco);for(const a of[-50,20]){s.caixa(a,2.6,c-8,4,26,4,0,T0.ferro);s.caixa(a,27,c+2,3,3,34,0,T0.ferro);s.caixa(a,20,c+16,1.4,9,1.4,0,T0.ferro)}s.caixa(-21,32,c-26,3,3,34,.5,T0.ferro)});
  poe('armazens',2050,250,2300,(s,x,z)=>{for(let i=0;i<5;i++){const X=-70+i*32,c=cais(2050+X/E)-z;casa(s,X,2.6,c-40,44,11,28,1.5708,.55+i*.09%.4,false,true)}});
  poe('silos2',500,-500,1700,(s,x,z)=>{for(let i=0;i<8;i++)silo(s,(i%4)*13-20,em(x,z),(i>>2)*13-6,5.8,24,T0.branco);s.caixa(0,27,0,54,4,7,0,T0.claro)});
  poe('tanques',-420,-300,1500,(s,x,z)=>{for(let i=0;i<14;i++)silo(s,(i%5)*21-42,em(x,z),(i/5|0)*21-22,8.4,11+i%3*2,i%4?T0.branco:T0.claro)});
  for(const[i,X,L,co,cg]of[[0,3060,150,T0.vinho,1],[1,2150,128,T0.escuro,0],[2,1350,120,cor('#2f5a4a'),0]]){const zn=Math.max(...[-.5,-.25,0,.25,.5].map(k=>cais(X+k*L/E)))+L*.085+2,g=1.5708+Math.PI*(i%2);cargueiro('navio'+i,X,zn/E,g,L,co,cg,i)}
  for(const[i,X,Z,g,l]of[[0,-190,300,0,18],[1,2640,-1500,1.2,13],[2,3000,-1050,1,14],[3,2480,-1800,1.3,12]]){const p=beira(X*E,Z*E,g);bloco(p[0]+Math.sin(g)*(l/2-3),p[1]+Math.cos(g)*(l/2-3),1.8,l,g);poe('trapiche'+i,p[0]/E,p[1]/E,500,s=>trapiche(s,0,0,g,l))}});
 // Fundeados à espera da vez: dentro da baía e nos fundeadouros marcados no OpenStreetMap, lá fora da Galheta
 grupo(0,0,0,()=>{for(const[i,X,Z,g,L,co,cg,r]of[[3,-1900,2600,1.9,130,cor('#3a4a7a'),0],[4,5400,2550,1.7,140,T0.escuro,1],[5,1500,3000,2.1,115,cor('#6a5a3a'),0],[6,12700,900,2.2,135,T0.vinho,0],[7,33400,-13000,.9,170,cor('#3a4a7a'),0,3300],[8,30600,-15300,1.1,185,T0.escuro,1,3300],[9,28000,-17400,.8,160,cor('#7a3a30'),0,3300]])cargueiro('navio'+i,X,Z,g,L,co,cg,i,r)});
 // ----- Boias do canal, na posição do OpenStreetMap: do mar até Antonina. Vermelha a boreste de quem entra. Cada malha junta as de um trecho -----
 const BOIAS=[[-16521,7317,0],[-16236,7153,0],[-15347,6636,0],[-15131,6582,1],[-15045,6410,0],[-14620,6209,1],[-14295,6020,1],[-13929,5032,0],[-13928,5691,1],[-13823,5192,1],[-13056,4191,0],[-12970,4268,1],[-12294,3659,0],[-12226,3777,1],[-11077,3292,0],[-11045,3403,1],[-8789,2591,0],[-8748,2702,1],[-7590,1682,0],[-6207,1787,0],[-6182,1928,1],[-3996,1555,0],[-3955,1682,1],[-2818,1128,0],[-2784,1239,1],[1998,1373,1],[2977,1727,0],[3376,1197,1],[3496,1313,1],[3523,1134,0],[4040,801,0],[4048,607,1],[4490,352,0],[5716,1213,0],[5752,1474,1],[7662,1542,1],[7670,1265,0],[9670,1604,1],[9672,1359,0],[11430,848,0],[11631,1175,1],[13030,-125,0],[13159,72,1],[14917,-1422,0],[15116,-1233,1],[16267,-2864,0],[16459,-2712,1],[17696,-4397,0],[17880,-4226,1],[19053,-5837,0],[19242,-5665,1],[20257,-7205,0],[20508,-6960,1],[21604,-8758,0],[21833,-8487,1],[22884,-735,1],[23166,-10272,0],[23377,-10061,1],[23880,-10868,0],[24065,-10676,1],[24576,-11494,0],[24748,-11328,1],[25199,-12303,0],[25401,-12149,1],[25735,-13025,0],[26005,-12785,1]];
 grupo(0,0,0,E=>{const m={};for(const b of BOIAS){bola(b[0]*E,b[1]*E,1.2);LUZES.push({x:b[0]*E,y:3.4,z:b[1]*E,f:26,c:b[2]?[1,.25,.18]:[.25,1,.5],pisca:1.4+Math.abs(b[0]%7)*.09});(m[Math.floor(b[0]/3000)]=m[Math.floor(b[0]/3000)]||[]).push(b)}for(const k in m){const L=m[k],X=L.reduce((a,b)=>a+b[0],0)/L.length,Z=L.reduce((a,b)=>a+b[1],0)/L.length;poe('boias'+k,X,Z,1300,(s,x,z)=>{for(const[a,b,v]of L)boia(s,a*E-x,b*E-z,v)})}});
 // ----- Ilha das Cobras: casa branca e trapiche no colo entre os dois morros -----
 grupo(10020,2480,60,E=>{const p=beira(10020*E-4,2480*E,-1.5708),y=BAIA.chao(p[0]+14,p[1])+1.6;bloco(p[0]-7,p[1],2,20,-1.5708);poe('cobras',p[0]/E,p[1]/E,900,s=>{casa(s,15,y,0,13,4,8,-1.5708,.78,true,false);trapiche(s,0,0,-1.5708,20,2)})});
 // ----- Antonina: matriz no alto, trapiche municipal comprido com quiosque na ponta, armazém velho na beira -----
 // posição e rumo são os do OpenStreetMap; a forma de cada prédio é desenho nosso
 grupo(-18000,8450,150,E=>{poe('pilar',-18006,8353,1300,(s,x,z)=>{const y=pe(x,z);adro(s,y,.54,.82);igreja(s,0,y,0,.54,.82)});poe('saiva',-18628,8429,900,(s,x,z)=>{const y=pe(x,z);adro(s,y,.75,.5);igreja(s,0,y,0,.75,.5)});
  {const g=1.79,p=beira(-17857*E,8654*E,g),l=46,S=Math.sin(g),C=Math.cos(g);bloco(p[0]+S*(l/2-3),p[1]+C*(l/2-3),2.6,l,g);bloco(p[0]+S*(l-1),p[1]+C*(l-1),9,9,g);poe('trapicheA',p[0]/E,p[1]/E,1100,s=>{trapiche(s,0,0,g,l,2.6,.35);s.caixa(S*(l-1),1.5,C*(l-1),9,.3,9,g,T0.madeira);for(const a of[-3.8,3.8])for(const k of[-3.8,3.8])s.caixa(S*(l-1+k)+C*a,-3.4,C*(l-1+k)-S*a,.3,5,.3,g,T0.madeira);quiosque(s,S*(l-1),1.8,C*(l-1),g,7,T0.telha);for(let k=4;k<l-7;k+=8)for(const a of[-1.2,1.2])s.caixa(S*k+C*a,1.7,C*k-S*a,.1,1,.1,g,T0.branco);for(const a of[-1.2,1.2])s.caixa(S*(l/2-4)+C*a,2.65,C*(l/2-4)-S*a,.07,.07,l-10,g,T0.branco)})}
  poe('armazemA',-17905,8375,900,(s,x,z)=>casa(s,0,pe(x,z),0,15,5.2,9,.7,.32,true,false,3))});
 // ----- Terminal da Ponta do Félix: cais, dois guindastes, armazéns e um navio -----
 grupo(-14580,5560,130,E=>{const g=.575,S=Math.sin(g),C=Math.cos(g),x0=-14580*E,z0=5590*E;let m=-99;for(let a=-52;a<=52;a+=8){const p=beira(x0+C*a,z0-S*a,g);m=Math.max(m,(p[0]-x0)*S+(p[1]-z0)*C)}const px=x0+S*(m+1),pz=z0+C*(m+1);bloco(px-S*8,pz-C*8,112,16,g);LUZES.push({x:px-C*24,y:26,z:pz+S*24,f:36,c:[1,.8,.5]},{x:px+C*26,y:26,z:pz-S*26,f:36,c:[1,.95,.82]});poe('felix',px/E,pz/E,1900,s=>{caisReto(s,0,0,g,-56,56,34);const q=(a,c)=>[C*a-S*c,-S*a-C*c];for(const[i,a]of[[0,-18],[1,16]]){const p=q(a,11);guindaste(s,p[0],2.6,p[1],g,.8,i?T0.azul:T0.amarelo)}for(const[i,a]of[-38,-6,28].entries()){const p=q(a,38);casa(s,p[0],2.6,p[1],30,9,20,g+1.5708,.55+i*.09,false,true)}});cargueiro('navioF',(px+S*11.5)/E,(pz+C*11.5)/E,g+1.5708,106,cor('#2f5a4a'),0,4)});
 // ----- Ilha do Mel -----
 // Farol das Conchas: torre branca de 18 m no alto do morro. O ritmo da luz é ajuste do jogo
 grupo(24134,-3562,40,()=>{poe('farol',24134,-3562,2300,(s,x,z)=>{const y=pe(x,z);tronco(s,0,y-3,0,3.4,3.2,3.6,T0.cinza,10,PEDRA);tronco(s,0,y+.6,0,2.3,1.5,13.2,T0.branco,12);tronco(s,0,y+13.8,0,2.5,2.5,.5,T0.branco,12);s.face([0,1,2,3,4,5].map(i=>[Math.sin(-i*1.0472)*2.5,y+14.3,Math.cos(-i*1.0472)*2.5]).reverse(),T0.claro);tronco(s,0,y+14.3,0,1.15,1.15,2.1,VIDRO,8,JANELA);tronco(s,0,y+16.4,0,1.5,.15,1.4,T0.verm,8);s.caixa(0,y+17.6,0,.12,1.4,.12,0,T0.cinza);casa(s,-6,y-.6,-5,5,2.8,4,2.4,.78,false,false,3)});
  poe('farolLuz',24134,-3562,3000,(s,x,z)=>{const y=pe(x,z)+14.5;s.caixa(0,y,0,2.3,1.7,2.3,.4,cor('#fff6cf'),SINAL)},{pisca:()=>sky.night>.35&&G.t%10<.5})});
 // Fortaleza de Nossa Senhora dos Prazeres: o contorno é o do OpenStreetMap, com menos da metade do tamanho, para caber na ilha encolhida. Muralha de uns 9 m
 grupo(22055,-430,60,E=>{const k=.45,P=[[22097,-466],[22107,-440],[22091,-409],[22085,-397],[22068,-389],[22061,-386],[22019,-405],[22012,-440],[22030,-478]].map(p=>[(p[0]-22060)*k,(p[1]+430)*k]);
  // Q: para que lado o canto recua, na média das duas paredes, para a muralha fechar
  const nm=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],n=Math.hypot(x,z);return[z/n,-x/n]},Q=P.map((p,i)=>{const u=nm(P[(i+P.length-1)%P.length],p),v=nm(p,P[(i+1)%P.length]),k=1+u[0]*v[0]+u[1]*v[1];return[(u[0]+v[0])/k,(u[1]+v[1])/k]});
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1];bloco(22060*E+(a[0]+b[0])/2,-430*E+(a[1]+b[1])/2,2.4,Math.hypot(dx,dz)+1,Math.atan2(dx,dz))});
  poe('fortaleza',22060,-430,1900,s=>{const y=1.2,H=8.6,cr=cor('#b8ad94'),es=cor('#8f8672'),to=cor('#cfc6ae');for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz),nx=dz/n,nz=-dx/n,L=(p,o,h)=>{const q=Q[p===a?i:(i+1)%P.length];return[p[0]-q[0]*o,h,p[1]-q[1]*o]},fr=i<6;
    // muralha em talude, com o parapeito mais claro em cima
    s.face([L(a,-1.1,y-3),L(b,-1.1,y-3),L(b,0,y+H-1.4),L(a,0,y+H-1.4)].reverse(),cr,MURO,1);s.face([L(a,0,y+H-1.4),L(b,0,y+H-1.4),L(b,0,y+H),L(a,0,y+H)].reverse(),to,MURO,1);s.face([L(a,0,y+H),L(b,0,y+H),L(b,2,y+H),L(a,2,y+H)].reverse(),to,PEDRA,1.1);s.face([L(a,2,y),L(b,2,y),L(b,2,y+H),L(a,2,y+H)],es,PEDRA,.8);
    // canhoneiras: cortes escuros no parapeito que olha para o mar
    if(fr)for(let q=1;q<n/3.4-.5;q++){const c=[a[0]+dx*q*3.4/n,a[1]+dz*q*3.4/n],g=Math.atan2(nx,nz);s.caixa(c[0]+nx*.06,y+H-1.1,c[1]+nz*.06,.9,.9,.1,g,cor('#3d3a34'))}}
   // guaritas nos cantos e as casas de dentro, com a porta no lado da ilha
   for(const i of[1,4,6]){const p=P[i];tronco(s,p[0]*.97,y+H-1.6,p[1]*.97,1.1,1.1,3.4,to,8,PEDRA);tronco(s,p[0]*.97,y+H+1.8,p[1]*.97,1.4,.1,1.5,T0.telha,8)}casa(s,-8,y+1.4,-5,10,3.4,5,.45,.78,true,true,3);casa(s,4,y+1.4,-9,8,3.4,5,.45,.78,true,true,3)})});
 // luz da Ilha da Galheta
 grupo(21241,-7300,40,()=>poe('luzGalheta',21241,-7300,1500,(s,x,z)=>{const y=pe(x,z);tronco(s,0,y-3,0,1.1,.8,8.5,T0.branco,8);s.caixa(0,y+5.5,0,.9,.9,.9,.4,T0.branco,SINAL)}));
 // ----- Guaraqueçaba: a igreja do Bom Jesus na ponta do morro -----
 grupo(20260,23121,60,()=>poe('bomjesus',20260,23121,1100,(s,x,z)=>{const y=pe(x,z);adro(s,y,-1.75,.55);igreja(s,0,y,0,-1.75,.55)}));
 // ----- Trapiches das vilas, na posição do OpenStreetMap; o rumo é o da água mais perto e o comprimento é ajuste do jogo -----
 for(const[X,Z,l]of[[21580,-6990,20],[22690,-3935,18],[19640,5613,15],[28472,5520,15],[28412,5660,12],[20096,23206,15],[20113,23080,12],[25726,22371,12],[17410,-6625,15],[14336,-4707,12],[5038,2969,18],[-8309,4960,12],[-4408,4970,13],[8428,7999,22],[12166,-5261,15],[9886,16302,11],[13802,18830,11],[11465,19584,11],[12157,20121,11],[29139,10975,11],[30778,13973,11],[30434,16296,11],[33451,20906,11],[32482,23350,11],[-18794,10072,14],[-15495,6225,16],[-17517,7914,14],[-16230,7010,24]])grupo(X,Z,45,E=>{const x=X*E,z=Z*E,g=paraAgua(x,z),p=beira(x,z,g);if(!(BAIA.dist(p[0],p[1])>0)||Math.hypot(p[0]-x,p[1]-z)>60)return;bloco(p[0]+Math.sin(g)*(l/2-3),p[1]+Math.cos(g)*(l/2-3),1.8,l,g);poe('trapiche_'+X,p[0]/E,p[1]/E,500,s=>trapiche(s,0,0,g,l))});

 // há coisa sólida neste ponto? E, se há, para onde e quanto o barco (raio m) precisa sair
 const solido=(x,z)=>{for(const o of SOL){const a=x-o.x,b=z-o.z;if(o.r?a*a+b*b<o.r*o.r:Math.abs(a*o.c-b*o.s)<o.w&&Math.abs(a*o.s+b*o.c)<o.l)return true}return false};
 function empurra(x,z,m){for(const o of SOL){const a=x-o.x,b=z-o.z;if(o.r){const d=Math.hypot(a,b)||.01;if(d<o.r+m)return[a/d*(o.r+m-d),b/d*(o.r+m-d)];continue}const u=a*o.c-b*o.s,v=a*o.s+b*o.c,p=o.w+m-Math.abs(u),q=o.l+m-Math.abs(v);if(p>0&&q>0){if(p<q){const k=Math.sign(u||1)*p;return[k*o.c,-k*o.s]}const k=Math.sign(v||1)*q;return[k*o.s,k*o.c]}}return null}

 // ---------- Pedaços na placa de vídeo ----------
 let ctx0=null,pr=null,mapa=new Map(),fazendo=null,quadro=0,fila=[];
 function sobe(gl,m){const v=gl.createVertexArray(),b=gl.createBuffer(),i=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m.F,gl.STATIC_DRAW);for(const[n,s,t,nm,o]of[['p',3,gl.FLOAT,false,0],['n',4,gl.UNSIGNED_BYTE,true,12],['c',4,gl.UNSIGNED_BYTE,true,16]]){const l=gl.getAttribLocation(pr.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,t,nm,20,o)}}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.I,gl.STATIC_DRAW);gl.bindVertexArray(null);let alto=0;for(let k=1;k<m.F.length;k+=5)if(m.F[k]>alto)alto=m.F[k];return{v,b,i,alto,n:m.I.length,t:m.I instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT}}
 function solta(gl,m){if(m&&m.v){gl.deleteBuffer(m.b);gl.deleteBuffer(m.i);gl.deleteVertexArray&&gl.deleteVertexArray(m.v)}}
 // do ponto até o quadrado do pedaço
 const ate=(l,cx,cz)=>{const T=N*CEL[l],dx=Math.max(cx*T-OFF.x,OFF.x-(cx+1)*T,0),dz=Math.max(cz*T-OFF.z,OFF.z-(cz+1)*T,0);return Math.hypot(dx,dz)};
 const PARTE=[0,95,240,620];                                      // a menos que isto (m), o pedaço se divide em quatro
 const pede=(l,x,z)=>{const k=l+'/'+x+'/'+z;let m=mapa.get(k);if(!m){m={l,x,z,ok:false};mapa.set(k,m)}m.uso=quadro;if(!m.ok&&!m.fila&&!(fazendo&&fazendo.m==m)){m.fila=true;fila.push(m)}return m};
 // escolhe o que desenhar: só troca o grosso pelo fino quando os quatro finos estão prontos
 function escolhe(l,x,z,q,out){const d=ate(l,x,z);if(d>LONGE)return true;const m=pede(l,x,z);m.d=d;if(l&&d<PARTE[l]*q){const f=[];let ok=true;for(let i=0;i<4;i++){if(!escolhe(l-1,x*2+(i&1),z*2+(i>>1),q,f))ok=false}if(ok){out.push(...f);return true}}if(m.ok){if(m.g)out.push(m);return true}return false}
 // chegou um pedaço do mapa: refaz só as malhas que encostam nele
 function refaz([i,j]){const{x,z,c,n}=BAIA.PT,E=BAIA.ESCALA,l=c*n*E,x0=x*E+i*l-9,z1=z*E-j*l+9;for(const m of mapa.values()){const T=N*CEL[m.l],e=CEL[m.l];if((m.ok||fazendo&&fazendo.m==m)&&!m.fila&&m.x*T-e<x0+l+18&&(m.x+1)*T+e>x0&&m.z*T-e<z1&&(m.z+1)*T+e>z1-l-18){m.fila=true;m.uso=quadro;fila.push(m)}}}
 // trabalha um pouco: ms por quadro
 function trabalha(gl,ms){const t0=performance.now();do{if(!fazendo){if(!fila.length)return;let b=0,bd=1e9;for(let i=0;i<fila.length;i++){const m=fila[i],d=ate(m.l,m.x,m.z)*(m.l==3?.2:1)+(m.l==3?0:60);if(d<bd){bd=d;b=i}}const m=fila.splice(b,1)[0];m.fila=false;if(quadro-m.uso>120&&!m.ok){mapa.delete(m.l+'/'+m.x+'/'+m.z);continue}fazendo={m,g:monta(m.l,m.x,m.z)}}
   const r=fazendo.g.next();if(r.done){const m=fazendo.m;fazendo=null;solta(gl,m.g);m.g=r.value?sobe(gl,r.value):null;m.ok=true}}while(performance.now()-t0<ms)}
 // o desenho em si. q: qualidade, de 1 (tudo) a .5. ms: tempo por quadro para montar malha; teto: o que o resto do quadro deixou. Sem folga, monta só 1,5 ms
 function desenha(x,U,eye,q=1,ms=3,teto=8){if(!BAIA.pronto)return;const{gl,set}=x;quadro++;
  if(ctx0!=x.gl){ctx0=x.gl;pr=null;try{pr=x.prog(VS(x.PROJ,CENARIO.puxa(x.gl)),FS(x.comum))}catch(e){console.warn('TERRA sem imagem:',e&&e.message)}/* sem ele fica só o horizonte pintado */mapa=new Map();fila=[];fazendo=null;for(const o of OBRAS)o.g=null;if(!(gl instanceof (window.WebGL2RenderingContext||function(){})))ralo=true;else ralo=false}
  if(!pr)return;
  if(BAIA.novos.length){while(BAIA.novos.length)refaz(BAIA.novos.pop());planeja()}
  const out=[],T=N*CEL[3],a=Math.floor((OFF.x-LONGE)/T),b=Math.floor((OFF.x+LONGE)/T),c=Math.floor((OFF.z-LONGE)/T),d=Math.floor((OFF.z+LONGE)/T);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)escolhe(3,i,j,q,out);
  // do mais perto para o mais longe: o morro da frente poupa a conta do que ele tapa. No espelho o detalhe cai na metade da distância, porque a onda borra
  out.sort(perto);const esp=[];for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)escolhe(3,i,j,q*.5,esp);esp.sort(perto);
  // chegou de viagem: por cerca de um segundo a terra pode gastar mais do quadro, enquanto a tela clareia
  if(Math.hypot(OFF.x-ux,OFF.z-uz)>250)pulo=70;ux=OFF.x;uz=OFF.z;trabalha(gl,Math.max(Math.min(ms,1.5),Math.min(teto,pulo>0?(pulo--,ms*2.5):ms)));
  // só o que cai dentro da vista
  ult=esp;const ve=vista(U,eye);
  gl.enable(gl.DEPTH_TEST);let n=0,tri=0;const pinta=(g,X,Z)=>{const o=[X-OFF.x,0-NIVEL,Z-OFF.z];if(!n)set(pr,{...U,o});else set(pr,{o});gl.bindVertexArray(g.v);gl.drawElements(gl.TRIANGLES,g.n,g.t,0);n++;tri+=g.n/3};NIVEL=typeof tide=='object'?tide.h||0:0;
  for(const o of OBRAS){if(o.pisca&&!o.pisca())continue;const D=Math.hypot(o.x-OFF.x,o.z-OFF.z);if(D-(o.R||1500)>o.r||o.R&&!ve(o.x-OFF.x,o.z-OFF.z,o.R))continue;if(!o.g){if(o.vez===undefined)o.vez=quadro+feitas++;if(quadro<o.vez)continue;feitas--;const m=saco();o.f(m,o.x,o.z);const f=m.fim();o.R=1;for(let i=0;i<f.F.length;i+=5)o.R=Math.max(o.R,Math.hypot(f.F[i],f.F[i+2]));o.g=sobe(gl,f);o.vez=undefined}pinta(o.g,o.x,o.z)}
  for(const m of out){const t=N*CEL[m.l],X=m.x*t,Z=m.z*t;if(m.g&&ve(X+t/2-OFF.x,Z+t/2-OFF.z,t*.72))pinta(m.g,X,Z)}
  gl.bindVertexArray(null);if(quadro%240==0)for(const[k,m]of mapa)if(quadro-m.uso>900&&!m.fila&&(!fazendo||fazendo.m!=m)){solta(gl,m.g);mapa.delete(k)}
  info.n=n;info.tri=Math.round(tri);info.fila=fila.length+(fazendo?1:0);info.pedacos=mapa.size}
 // o mesmo cenário de cabeça para baixo, para o espelho da água. Usa os pedaços do quadro anterior e não monta nada. O que teria menos de dois pontos de altura fica de fora
 let ult=[];const perto=(a,b)=>a.d-b.d,vista=(U,eye)=>{const C=U.C,fx=C[6],fz=C[8],fl=Math.hypot(fx,fz)||1,ab=Math.atan(U.ft*U.asp)*1.12+Math.abs(C[7])*.7;return(cx,cz,r)=>{const dx=cx-eye[0],dz=cz-eye[2],D=Math.hypot(dx,dz);if(D<r*1.3)return true;return Math.acos(Math.min(1,Math.max(-1,(dx*fx+dz*fz)/D/fl)))<ab+Math.asin(Math.min(1,r/D))}};
 function espelho(x,U,eye,longe){if(!BAIA.pronto||ctx0!=x.gl||!pr)return 0;const{gl,set}=x,ve=vista(U,eye),px=U.R[1]/(2*U.ft);let n=0;const pinta=(g,X,Z,d)=>{if(d>1&&g.alto*px<d*2)return;const o=[X-OFF.x,-NIVEL,Z-OFF.z];if(!n++)set(pr,{...U,o});else set(pr,{o});gl.bindVertexArray(g.v);gl.drawElements(gl.TRIANGLES,g.n,g.t,0)};
  for(const o of OBRAS){if(!o.g||o.pisca&&!o.pisca())continue;const X=o.x-OFF.x,Z=o.z-OFF.z,D=Math.hypot(X,Z);if(D-(o.R||0)>Math.min(o.r,longe)||!ve(X,Z,o.R||9))continue;pinta(o.g,o.x,o.z,D-(o.R||0))}
  for(const m of ult){const t=N*CEL[m.l],X=m.x*t+t/2-OFF.x,Z=m.z*t+t/2-OFF.z;if(m.g&&m.g.v&&Math.hypot(X,Z)-t*.72<longe&&ve(X,Z,t*.72))pinta(m.g,m.x*t,m.z*t,m.d)}return n}
 let NIVEL=0,feitas=0,ux=1e9,uz=1e9,pulo=0;const info={n:0,tri:0,fila:0,pedacos:0};

 // ---------- Horizonte ----------
 // Tudo que fica além da malha (a serra, a outra margem) vai para a imagem em volta do céu, calculada do ponto onde o barco está.
 // A beira de perto, que é malha, também entra: o céu não desenha, mas a água reflete. Alfa .45: só a beira. Alfa .95: beira com serra atrás.
 const PW=2048,PH=76,GRAU=.2332/PH,TOM=[[0,'#3f6b42'],[1200,'#4d7f55'],[2400,'#5f9068'],[4000,'#76a294'],[6000,'#8db0b8'],[9500,'#a6c3ce'],[22000,'#b4ccd6']].map(t=>[t[0],cor(t[1])]);
 let pan=null,col=0,px=1e9,pz=1e9,novo=false,velho=false;
 const tom=r=>{let i=0;while(i<TOM.length-2&&r>TOM[i+1][0])i++;const[a,c]=TOM[i],[b,d]=TOM[i+1],t=Math.min(1,(r-a)/(b-a));return[0,1,2].map(k=>mist(c[k],d[k],t))};
 const PASSOS=[];for(let r=14;r<21000;r*=r<2300?1.045:1.013)PASSOS.push([r,tom(r)]);
 function coluna(i){const a=(i+.5)/PW*6.28318-Math.PI,S=Math.sin(a),C=Math.cos(a),E=BAIA.ESCALA,d=pan.data,H=1.2+NIVEL;let topoY=-1,ant=0,ba=-1;for(let y=0;y<PH;y++)d[(y*PW+i)*4+3]=0;
  for(const[r,t]of PASSOS){const x=px+S*r,z=pz+C*r;let h,perto=r<LONGE&&BAIA.noTrecho(x/E,z/E);if(perto){const D=BAIA.dist(x,z);if(D>0){r<260&&(r+D);continue}h=BAIA.topo(x,z);const k=BAIA.tipo(x,z);if(k==BAIA.MANGUE)h=Math.max(h,6);else if(k==BAIA.MATA)h=Math.max(h,6.5)}else h=BAIA.morro(BAIA.serra(x/E,z/E));
   if(h<=.4)continue;const y=Math.min(PH-1,Math.asin((h-H)/Math.hypot(r,h-H))/GRAU|0);if(perto){if(y>ba)ba=y;continue}if(y>topoY){const so=Math.max(.84,Math.min(1.16,1+(h-ant)/(r*.013)*.22)),n=acaso(i,r|0)*.06-.03;for(let q=topoY+1;q<=y;q++){const o=((PH-1-q)*PW+i)*4,b=so+n+(q==y?.05:0);d[o]=t[0]*b;d[o+1]=t[1]*b;d[o+2]=t[2]*b;d[o+3]=255}topoY=y}ant=h}
  for(let q=0;q<=ba;q++){const o=((PH-1-q)*PW+i)*4;if(d[o+3])d[o+3]=242;else{d[o]=62;d[o+1]=106;d[o+2]=66;d[o+3]=115}}}
 // calcula n colunas; devolve true quando uma volta inteira fica pronta
 function horizonte(n){if(!BAIA.pronto)return false;if(!pan){pan=new ImageData(PW,PH);px=1e9}if(col==0){if(Math.hypot(OFF.x-px,OFF.z-pz)<3&&novo&&!velho)return false;velho=false;px=OFF.x;pz=OFF.z;NIVEL=tide.h||0}for(let k=0;k<n&&col<PW;k++)coluna(col++);if(col>=PW){col=0;novo=true;return true}return false}
 // antes de o mapa entrar: calcula tudo aos poucos, uns ms de cada vez, para a tela não parar
 function prepara(x,z,n){if(!pan)pan=new ImageData(PW,PH);px=x;pz=z;NIVEL=n;col=0;novo=false;return new Promise(k=>{const f=()=>{const t=performance.now();while(col<PW&&performance.now()-t<5)coluna(col++);if(col>=PW){col=0;novo=true;k()}else setTimeout(f,12)};f()})}
 // chegou longe de repente (voltou ao Rocio, trocou de lugar): um esboço, uma coluna a cada 8. O resto vem aos poucos
 function rascunho(){if(!pan)pan=new ImageData(PW,PH);px=OFF.x;pz=OFF.z;NIVEL=tide.h||0;const d=new Uint32Array(pan.data.buffer);for(let i=0;i<PW;i+=8){coluna(i);for(let y=0;y<PH;y++)d.fill(d[y*PW+i],y*PW+i,y*PW+i+8)}novo=false;col=0;px=1e9}
 // o quanto a terra sobe neste rumo até R metros do barco, como inclinação a partir do olho. Esconde o que é pintado por cima da imagem
 function relevo(a,R){const S=Math.sin(a),C=Math.cos(a);let m=-1;for(let r=5;r<Math.min(R,LONGE);r*=1.09){const x=OFF.x+S*r,z=OFF.z+C*r;if(BAIA.dist(x,z)>0)continue;const k=BAIA.tipo(x,z),h=Math.max(BAIA.topo(x,z),k==BAIA.MANGUE?4.6:k==BAIA.MATA?5:0);m=Math.max(m,(h-(tide.h||0)-1.2)/r)}return m}
 // lig: o jogo só passa para o mapa de verdade quando põe o barco no lugar certo (jogo.js). Antes disso vale o cenário antigo
 let lig=false;
 return{desenha,espelho,horizonte,prepara,rascunho,relevo,get longe(){return novo?Math.hypot(OFF.x-px,OFF.z-pz):1e9},liga(){planeja();lig=true},get on(){return lig&&S.env==0&&BAIA.pronto},get imagem(){return pan},info,obras:()=>OBRAS,get luzes(){return LUZES},get solidos(){return SOL},solido,empurra,planeja,limpaHorizonte(){novo=false;col=0;px=1e9},refazHorizonte(){velho=true},monta,saco,pe,get livre(){return livre}}})();
