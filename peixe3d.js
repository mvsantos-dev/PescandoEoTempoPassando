// Peixe em 3D, em pixel art: transforma o desenho de qualquer espécie (moldes.js e arte.js) num corpo com volume, montado na hora.
// Peixe de molde comum vira anéis ao longo do corpo, com nadadeiras em folha. O resto (raia, lula, caranguejo, concha) incha pela distância até a borda.
// Medida: 1 é o comprimento do bicho inteiro. x para a cabeça, y para cima, z para o lado. A origem é o meio do corpo.
// PEIXE3D.monta(sp,{L,sh}) faz a malha; .de(sp,sh,L) guarda as últimas; .desenha(...) põe no quadro das duas imagens; .risca(...) desenha sem WebGL, num ImageData.
// Só desenha() e tela() usam o navegador; o resto roda no node.
const PEIXE3D=(()=>{
 const PI=Math.PI,MT=1500,CEL=330,mi=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,sv=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // Largura do corpo pela altura, no ponto mais gordo: estimado pelo jeito de cada família
 const LARG={atum:.74,cavala:.7,serra:.56,bico:.66,xareu:.42,pampo:.34,galo:.17,pargo:.44,vermelho:.46,garoupa:.6,corvina:.54,pescada:.54,robalo:.54,bagre:1,tainha:.78,sardinha:.48,manjuba:.48,peixerei:.62,agulha:.75,voador:.75,fita:.3,enguia:.95,moreia:.72,chato:.15,tubarao:.95,raposa:.88,quimera:.62,baiacu:.98,cofre:.78,porco:.34,disco:.2,anjo:.21,cirurgiao:.27,donzela:.37,papagaio:.52,pedra:.78,tamboril:1.5,vibora:.62,machado:.2,pescador:.95,tripode:.8,barril:.78,bolha:1,salmao:.54,bacalhau:.62,merluza:.58,lapa:.88,trombeta:.75,mahi:.34,remora:1,chatao:1.45,lobo:.54,gelo:.92,aranha:.54,galosj:.2,salmonete:.62,snoek:.44,barracuda:.72,sargo:.4,namorado:.62,baleia:.9,golfinho:.85};
 // Bichos sem corpo de peixe. r: quanto do volume redondo fica; b: tem barriga clara do outro lado; e: onde balança (c cauda, p braços à frente, y braços embaixo, g pernas em volta)
 const CASCA={raia:{r:.2,b:'raia',e:'c'},manta:{r:.2,b:'raia',e:'c'},viola:{r:.4,b:'raia',e:'c'},anjomar:{r:.26,b:'raia',e:'c'},ray:{r:.3,b:'',e:'c'},lula:{r:1,e:'p'},choco:{r:.75,e:'p'},polvo:{r:.85,e:'y'},argonauta:{r:.5,e:'p'},vampira:{r:.7,e:'p'},caranguejo:{r:.62,b:'siri',e:'g'},camarao:{r:.8,e:'c'},lagosta:{r:.85,e:'c'},homaro:{r:.6,b:'casca',e:'g'},isopode:{r:.75,e:'c'},cavalo:{r:.72,e:'y'},jelly:{r:.9,e:'y'},octo:{r:.8,e:'y'},eel:{r:1,e:'c'},leque:{r:.3},ostra:{r:.4},mexilhao:{r:.6},buzio:{r:.7},abalone:{r:.35},tridacna:{r:.5}};
 const rgb=new Map(),cor=c=>{let v=rgb.get(c);if(!v){v=hex(c.length==4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c);rgb.set(c,v)}return v},ruim=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};

 // ---------- Folha de cores: o desenho e os retalhos (nadadeiras do par, barriga) ----------
 // alfa: 255 aparece em tudo; 120 é corpo, some na folha das nadadeiras; 0 é vazio
 function folha(w,h){let W=w+2,H=h+2,D=new Uint8Array(W*H*4),x=0,y=0,al=0;const F={get w(){return W},get h(){return H},get D(){return D},
  poe(X,Y,c,a=255){if(X<0||Y<0||X>=W||Y>=H)return;const i=(Y*W+X)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=a},
  // abre lugar para mais um retalho e diz onde
  mais(rw,rh){if(F.fim===undefined){F.fim=H;y=H;x=0;al=0}if(x+rw+1>W){x=0;y+=al+1;al=0}al=Math.max(al,rh);if(y+rh+1>H){const N=new Uint8Array(W*(y+rh+1)*4);N.set(D);D=N;H=y+rh+1}const r=[x,y];x+=rw+1;return r}};return F}

 // ---------- Malha ----------
 // cada ponto: x y z, normal, u v em pontos da folha, s (0 na cabeça e 1 na ponta que balança), parte (0 corpo, 1 folha, 2 par, 3 casca, 4 olho), peso, brilho
 const NF=12;
 function malha(){const V=[],I=[];return{V,I,n:()=>V.length/NF,p(x,y,z,u,v,s,parte,peso=0,nx=0,ny=0,nz=0,b=1){V.push(x,y,z,nx,ny,nz,u,v,s,parte,peso,b);return V.length/NF-1},t(a,b,c){I.push(a,b,c)},q(a,b,c,d){I.push(a,b,c,a,c,d)}}}
 // normal macia: soma a de cada triângulo nos pontos que ocupam o mesmo lugar
 function alisa(M,i0,i1,t0){const V=M.V,I=M.I,k=new Map(),ch=i=>(Math.round(V[i*NF]*4e3)+9e3)*4e8+(Math.round(V[i*NF+1]*4e3)+9e3)*2e4+Math.round(V[i*NF+2]*4e3)+9e3;for(let t=t0;t<I.length;t+=3){const a=I[t]*NF,b=I[t+1]*NF,c=I[t+2]*NF,e=V[b]-V[a],f=V[b+1]-V[a+1],g=V[b+2]-V[a+2],h=V[c]-V[a],l=V[c+1]-V[a+1],m=V[c+2]-V[a+2],x=f*m-g*l,y=g*h-e*m,z=e*l-f*h;for(let i=0;i<3;i++){const q=ch(I[t+i]);let s=k.get(q);if(!s)k.set(q,s=[0,0,0]);s[0]+=x;s[1]+=y;s[2]+=z}}
  // para fora: o sinal que concorda com o lado em que a pele está
  let sg=0;for(let i=i0;i<i1;i++){const s=k.get(ch(i));if(s)sg+=s[2]*V[i*NF+2]}sg=sg<0?-1:1;for(let i=i0;i<i1;i++){const s=k.get(ch(i));if(!s)continue;const l=sg*Math.hypot(...s)||1;for(let j=0;j<3;j++)V[i*NF+3+j]=s[j]/l}}
 // meia bola do olho, com a cor do próprio desenho
 function olho(M,c,n,ex,ey,r,u,v,up,s){const N=8,b=M.n(),P=(k,q,a,i)=>{const co=Math.cos(a)*r*k,se=Math.sin(a)*r*k,p=[0,1,2].map(j=>c[j]+ex[j]*co+ey[j]*se+n[j]*r*q),m=[0,1,2].map(j=>n[j]*(1.05-k*.75)+(ex[j]*Math.cos(a)+ey[j]*Math.sin(a))*k);const l=Math.hypot(...m);M.p(p[0],p[1],p[2],u+Math.cos(a)*up*k,v-Math.sin(a)*up*k,s,4,0,m[0]/l,m[1]/l,m[2]/l)};
  P(0,.62,0);for(let i=0;i<N;i++)P(.66,.42,i/N*2*PI);for(let i=0;i<N;i++)P(1,-.12,i/N*2*PI);for(let i=0;i<N;i++){const j=(i+1)%N;M.t(b,b+1+i,b+1+j);M.q(b+1+i,b+1+N+i,b+1+N+j,b+1+j)}}

 // ---------- Peixe comum ----------
 // P: {L,ox,oy (pontos), X(u), topo(u), base(u), us, larg, pt, pv, gp, olhos, c, cego}
 function peixe(M,F,P,Lt,cx,cy,x0,y0){const NS=P.leve?17:23,NR=P.leve?10:14,L=P.L,px=v=>(v-cx)/Lt,py=v=>-(v-cy)/Lt;let hm=0;const H=[];for(let i=0;i<=40;i++){const u=i/40;hm=Math.max(hm,(P.base(u)-P.topo(u))/2)}
  const larg=u=>{const h=(P.base(u)-P.topo(u))/2;return h<=0?0:hm*P.larg*Math.pow(h/hm,.72)*(1-.42*sv(.42,1,u))*(P.longo?1:1-.12*Math.exp(-(((u-.75)/.2)**2)))},sx=u=>cl((P.X(0)-P.X(u))/Lt+P.s0,0,1);
  // altura no desenho de um ponto do anel: mistura o plano com o arco, para as costas e a barriga não esticarem
  const alt=t=>mi((1-Math.cos(t*PI))/2,t,.35),i0=M.n(),t0=M.I.length;let ant=-1;
  // [ângulo, outro lado]: no linguado o lado de baixo tem cor própria, e a emenda precisa de pontos repetidos
  const AN=[];for(let j=0;j<=NR;j++){AN.push([j/NR,P.cego&&j>NR/2?1:0]);if(P.cego&&j==NR/2)AN.push([.5,1])}const NA=AN.length,liga=j=>AN[j][1]==AN[j+1][1];
  for(let i=0;i<=NS;i++){const q=i/NS,u=cl(mi(q,.5-.5*Math.cos(q*PI),.55),0,1),yt=P.topo(u),yb=P.base(u),h=Math.max(.4,(yb-yt)/2),w=Math.max(.35,larg(u)),yc=(yt+yb)/2,X=P.X(u),ux=cl(X,P.X(1)+.6,P.X(0)-.6);const b=M.n();
   for(const[f,tr]of AN){const a=f*2*PI,t=f*2,m=t>1?2-t:t,z=Math.sin(a)*w,y=yc-Math.cos(a)*h,v=cl(mi(yt,yb,alt(m)),yt+.7,yb-.7),g=Math.exp(-(((u-P.gp)/.055)**2))*Math.abs(Math.sin(a));
    M.p(px(X),py(y),z/Lt,ux-x0,v-y0+(tr?P.cego:0),sx(u),0,g)}
   if(i)for(let j=0;j<NA-1;j++)if(liga(j))M.q(ant+j,ant+j+1,b+j+1,b+j);
   if(!i||i==NS)for(const tr of P.cego?[0,1]:[0]){const c=M.p(px(X)+(i?-1:1)*Math.min(h,w)*(i?.3:.55)/Lt,py(yc),0,ux-x0,yc-y0+(tr?P.cego:0),sx(u),0);for(let j=0;j<NA-1;j++)if(liga(j)&&(!P.cego||AN[j][1]==tr))M.t(c,b+j,b+j+1)}ant=b}
  alisa(M,i0,M.n(),t0);
  const sup=(u,v)=>{const yt=P.topo(u),yb=P.base(u),q=(v+1)/2;let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;alt(m)<q?a=m:b=m}const t=(a+b)/2*PI,h=(yb-yt)/2;return{x:P.X(u),y:(yt+yb)/2-Math.cos(t)*h,z:Math.sin(t)*larg(u),t,h,w:larg(u)}};
  // olhos
  for(const[x,y,r]of P.mart?[]:P.olhos){const u=cl((P.X(0)-x)/(P.X(0)-P.X(1)),0,1),yt=P.topo(u),yb=P.base(u),v=cl((y-yt)/(yb-yt)*2-1,-.9,.9),s=sup(u,v),n0=[0,Math.cos(s.t)/s.h,Math.sin(s.t)/Math.max(s.w,.5)],l=Math.hypot(...n0),n=n0.map(k=>k/l),R=Math.max(r,1.1)*1.12;
   for(const d of P.cego?[1]:[1,-1]){const N=[0,n[1],n[2]*d];olho(M,[px(s.x),py(s.y),s.z*d/Lt],N,[1,0,0],[0,N[2]*d,-N[1]*d],R/Lt,x-x0,y-y0,R,sx(u))}}
  return{sup,larg,sx,px,py,hm}}
 // folha das nadadeiras do meio: uma tira que atravessa o peixe. O corpo a esconde onde não deve aparecer
 function tira(M,F,w,h,Lt,cx,cy,x0,y0,sx,cego){const N=16;for(const d of cego?[1,-1]:[0]){const b=M.n();for(let i=0;i<=N;i++){const x=i/N*w;for(const y of[0,h])M.p((x+x0-cx)/Lt,-(y+y0-cy)/Lt,d*.0025,x,y+(d<0?cego:0),sx(x+x0),1,0,0,.12,d||1)}for(let i=0;i<N;i++)M.q(b+i*2,b+i*2+1,b+i*2+3,b+i*2+2)}}
 // nadadeira do par: pinta um retalho e prende na pele, aberta para fora
 const FOR={asa:t=>Math.pow(1-t,.75),leq:t=>Math.pow(t,.45)*Math.pow(Math.min(1,(1-t)*5),.4),lam:t=>Math.pow(1-t,.5)*Math.min(1,.5+t*2),tri:t=>(1-t)*.95+.05,foi:t=>Math.pow(1-t,.6)*(1-.4*t),comum:t=>Math.pow(Math.sin(PI*Math.pow(t*.94+.03,.65)),.7)};
 function par(M,F,G,P,o,Lt){const c=P.c,n=Math.max(3,Math.ceil(o.comp)),m=Math.max(3,Math.ceil(o.larg*2)),[rx,ry]=F.mais(n,m),ar=Array.isArray(o.cor),b=cor(c[ar?o.cor[0]:o.cor]||(ar?null:o.cor)||c[3]||c[0]),z=ar&&(c[o.cor[1]]||o.cor[1]),e=z?cor(z):null,f=FOR[o.forma]||FOR.comum;
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const t=(i+.5)/n,w=((j+.5)/m*2-1),g=f(t);if(Math.abs(w)>Math.max(g,.9/m))continue;let k=b.slice();if(j%3==0)k=k.map(v=>v*.86);else if(j%3==1&&t>.3)k=k.map(v=>v+(255-v)*.12);if(e&&t>.68)k=e.slice();if(Math.abs(w)>g-2.2/m&&w<0||t>.9)k=k.map(v=>v*.74);F.poe(rx+i,ry+j,k)}
  for(const d of[1,-1]){const s=G.sup(o.u,o.v),b0=M.n(),NT=3,NW=2,ca=Math.cos(o.ang),sa=Math.sin(o.ang),A=[0,0,0],co=Math.cos(o.abre),so=Math.sin(o.abre),dr=[-ca*co,-sa*co,so*d],lt=[-sa,ca,0];const tw=o.torce||0,l2=[lt[0]*Math.cos(tw),lt[1]*Math.cos(tw),Math.sin(tw)*d*-1];let nn=[dr[1]*l2[2]-dr[2]*l2[1],dr[2]*l2[0]-dr[0]*l2[2],dr[0]*l2[1]-dr[1]*l2[0]];const nl=Math.hypot(...nn)*d;nn=nn.map(v=>v/nl);
   for(let i=0;i<=NT;i++)for(let j=0;j<=NW;j++){const t=i/NT,w=j/NW*2-1,l=t*o.comp/Lt,k=w*o.larg/Lt,cu=Math.sin(t*PI*.5)*0;M.p(G.px(s.x)+dr[0]*l+l2[0]*k,G.py(s.y)+dr[1]*l+l2[1]*k,s.z*.93*d/Lt+dr[2]*l+l2[2]*k,rx+t*(n-.02),ry+(1-(w+1)/2)*(m-.02),G.sx(o.u),2,t*t,nn[0],nn[1],nn[2])}
   for(let i=0;i<NT;i++)for(let j=0;j<NW;j++){const a=b0+i*(NW+1)+j;M.q(a,a+1,a+NW+2,a+NW+1)}}}

 // tubarão-martelo: a cabeça é uma asa atravessada, com um olho em cada ponta
 function martelo(M,F,G,P,Lt,x0,y0){const[X,Y,r]=P.olhos[0],[rx,ry]=F.mais(6,6),A=cor(P.c[0]),B=cor(P.c[2]),N=12,NZ=8,t0=M.I.length,i0=M.n(),sp=.15*Lt,X0=P.X(.03),yc=(P.topo(.07)+P.base(.07))/2;let ant=-1;
  for(let j=-4;j<4;j++)for(let i=-4;i<4;i++){const x=Math.floor(X-x0)+i,y=Math.floor(Y-y0)+j,k=((y)*F.w+x)*4,m=(y*F.w+x-7)*4;for(let e=0;e<3;e++)F.D[k+e]=F.D[m+e]}
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){const d=Math.hypot(i-2.5,j-2.5);F.poe(rx+i,ry+j,d<1.5?[16,24,32]:[238,240,232])}
  for(let k=0;k<=NZ;k++){const q=k/NZ*2-1,e=Math.abs(q),cx=.046*Lt*(1-.25*e),cy=.017*Lt*(1-.3*e),b=M.n();for(let i=0;i<=N;i++){const a=i/N*2*PI,up=Math.sin(a);M.p(G.px(X0+Math.cos(a)*cx-e*e*.03*Lt),G.py(yc-up*cy-e*.01*Lt),q*sp/Lt,X-x0-6+Math.cos(a)*3,up>-.1?P.topo(.12)-y0+2:P.base(.12)-y0-3,.05,3)}if(k)for(let i=0;i<N;i++)M.q(ant+i,ant+i+1,b+i+1,b+i);if(!k||k==NZ){const c=M.p(G.px(X0-.03*Lt),G.py(yc-.01*Lt),(q*sp+Math.sign(q)*.008*Lt)/Lt,X-x0-6,P.topo(.12)-y0+2,.05,3);for(let i=0;i<N;i++)M.t(c,b+i,b+i+1)}ant=b}
  alisa(M,i0,M.n(),t0);for(const d of[1,-1])olho(M,[G.px(X0-.022*Lt),G.py(yc-.012*Lt),d*(sp+.006*Lt)/Lt],[0,0,d],[1,0,0],[0,1,0],.011,rx+3,ry+3,2.8,.05)}

 // ---------- Bicho que não é peixe: incha pela distância até a borda ----------
 // transformada de distância ao quadrado, exata, linha por linha e coluna por coluna
 function dist2(f,w,h){const n=Math.max(w,h),v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n),r=(o,p,q)=>{let k=0;for(let i=0;i<q;i++)g[i]=f[o+i*p];v[0]=0;z[0]=-1e20;z[1]=1e20;for(let i=1;i<q;i++){let s;do{const j=v[k];s=((g[i]+i*i)-(g[j]+j*j))/(2*i-2*j)}while(s<=z[k]&&--k>=0);k++;v[k]=i;z[k]=s;z[k+1]=1e20}k=0;for(let i=0;i<q;i++){while(z[k+1]<i)k++;const j=v[k];f[o+i*p]=(i-j)*(i-j)+g[j]}};for(let x=0;x<w;x++)r(x,w,h);for(let y=0;y<h;y++)r(y*w,1,w);return f}
 function* casca(M,F,w,h,Lt,cx,cy,x0,y0,o){const D=F.D,W=F.w,ch=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&D[(y*W+x)*4+3]>0,PW=w+2,PH=h+2,f=new Float64Array(PW*PH);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)f[y*PW+x]=ch(x-1,y-1)?1e9:0;dist2(f,PW,PH);
  // soma das bolas que cabem dentro do desenho: braço vira tubo, corpo vira ovo
  const e=new Float64Array(PW*PH);for(let i=0;i<e.length;i++)e[i]=f[i]>0?-((Math.sqrt(f[i])-.4)**2):1e9;dist2(e,PW,PH);yield;const Z=new Float32Array(PW*PH),fina=.018*Lt;for(let i=0;i<Z.length;i++){const b=Math.sqrt(Math.max(0,-e[i]));Z[i]=f[i]>0?b*o.r+(1-o.r)*Math.min(b,fina):0;if(o.fina&&f[i]>0&&o.fina[i])Z[i]=Math.min(Z[i],.008*Lt)}
  const zz=(x,y)=>{x=cl(x+.5,0,PW-1.001);y=cl(y+.5,0,PH-1.001);const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=j*PW+i;return(Z[k]*(1-a)+Z[k+1]*a)*(1-b)+(Z[k+PW]*(1-a)+Z[k+PW+1]*a)*b},mx=(x,y,r)=>{let m=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=Math.round(x+i),Y=Math.round(y+j);if(ch(X,Y))m=Math.max(m,Z[(Y+1)*PW+X+1])}return m};
  // o maior quadrado que cabe no limite de triângulos
  const max=o.leve?220:CEL;let ar=0;for(let i=0;i<f.length;i++)if(f[i]>0)ar++;let st=Math.max(2.5,Math.sqrt(ar/max)),cel=[];for(;;st*=1.08){cel=[];const nx=Math.ceil(w/st),ny=Math.ceil(h/st);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let tem=0;for(let y=Math.floor(j*st);y<(j+1)*st&&!tem;y++)for(let x=Math.floor(i*st);x<(i+1)*st;x++)if(ch(x,y)){tem=1;break}if(tem)cel.push(i,j)}if(cel.length/2<=max)break}
  yield;
  const nx=Math.ceil(w/st)+1,S=(x,y)=>o.e=='c'?1-x/w:o.e=='p'?x/w:o.e=='y'?y/h:o.e=='g'?cl(Math.hypot(x/w-.5,(y/h-.5)*.8)*1.9,0,1):0;
  for(const d of[1,-1]){const at=new Map(),ve=(i,j)=>{const k=j*nx+i;let v=at.get(k);if(v===undefined){let x=i*st,y=j*st,z;
    // ponto de fora encosta na borda do desenho, com altura zero, e as duas metades se fecham. Perna e antena, finas demais, ficam com um pouco de corpo
    if(!ch(Math.floor(x),Math.floor(y))){let q=1e9,X=x,Y=y;const r=Math.ceil(st*1.5);for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const m=Math.floor(x)+a,n=Math.floor(y)+b;if(ch(m,n)){const e=(m+.5-x)**2+(n+.5-y)**2;if(e<q){q=e;X=m+.5;Y=n+.5}}}const l=Math.sqrt(q)||1;x=X-(X-x)/l*.6;y=Y-(Y-y)/l*.6;const m=mx(X,Y,Math.ceil(st*.6));z=m<fina*1.15?Math.min(m,fina)*.55:0}
    else z=Math.max(zz(x,y),Math.min(mx(x,y,Math.ceil(st*.5)),fina*.7));const q=st*.55,a=(zz(x-q,y)-zz(x+q,y))/(2*q),b=(zz(x,y+q)-zz(x,y-q))/(2*q),l=Math.hypot(a,b,.7);at.set(k,v=M.p((x+x0-cx)/Lt,-(y+y0-cy)/Lt,d*z*(d<0&&o.b?.62:1)/Lt,x,y+(d<0&&o.b?o.desce:0),S(x,y),3,z/Lt,a/l,b/l,d*.7/l))}return v};
   for(let k=0;k<cel.length;k+=2){const i=cel[k],j=cel[k+1];M.q(ve(i,j),ve(i+1,j),ve(i+1,j+1),ve(i,j+1))}yield}
  // a cor passa um ponto da borda onde o corpo é gordo: visto de lado, a emenda não fura
  {const n=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!ch(x,y))for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])if(ch(x+a,y+b)&&Z[(y+b+1)*PW+x+a+2-1]>0&&mx(x+a,y+b,3)>fina*1.15){n.push(x,y,a,b);break}for(let i=0;i<n.length;i+=4)for(const d of o.b?[0,o.desce]:[0]){const k=((n[i+1]+d)*W+n[i])*4,q=((n[i+1]+d+n[i+3])*W+n[i]+n[i+2])*4;D[k]=D[q];D[k+1]=D[q+1];D[k+2]=D[q+2];D[k+3]=60}}
  for(const[x,y,r]of o.olhos||[]){const X=x-x0,Y=y-y0,z=zz(X,Y),R=Math.max(r,1.1)*1.12;for(const d of o.b?[1]:[1,-1])olho(M,[(x-cx)/Lt,-(y-cy)/Lt,d*z*.92/Lt],[0,0,d],[1,0,0],[0,1,0],R/Lt,X,Y,R,S(X,Y))}
  return{alt:zz}}
 // o lado de baixo de raia, linguado e siri: pele clara, com a boca e as fendas onde a gente vê
 function ventre(F,w,h,c,tipo,B){const W=F.w,D=F.D,[,y0]=F.mais(w,h),b=cor(c[2]||'#efe9dc').map(v=>v+(246-v)*(tipo=='siri'||tipo=='casca'?.35:.62)),D2=F.D,mei=h/2;const pe=(x,y,k)=>{x=Math.round(x);y=Math.round(y);const i=((y+y0)*W+x)*4;if(x>=0&&x<w&&y>=0&&y<h&&D2[i+3])for(let j=0;j<3;j++)D2[i+j]*=k};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=D2[(y*W+x)*4+3];if(!a)continue;let s=.97+.05*ruim(x,y);for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])if(!(x+i>=0&&x+i<w&&y+j>=0&&y+j<h&&D2[((y+j)*W+x+i)*4+3]))s=.8;F.poe(x,y+y0,b.map(v=>cl(v*s,0,255)),a)}
  if(tipo=='raia'){const q=B.x0+(B.x1-B.x0)*.1,H=B.h;for(let i=-3;i<=3;i++){pe(B.x1-q-Math.abs(i)*.3,B.my+i*H*.022,.42);if(Math.abs(i)<3)pe(B.x1-q-1.2,B.my+i*H*.022,.8)}for(const d of[-1,1]){pe(B.x1-q*.62,B.my+d*H*.05,.5);pe(B.x1-q*.62-1,B.my+d*H*.05,.62);for(let i=0;i<5;i++)for(let j=0;j<4;j++)pe(B.x1-q*1.7-i*w*.022-j*.35,B.my+d*(H*.085-i*H*.006+j*1),.55)}}
  if(tipo=='siri'||tipo=='casca')for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x-w/2)/w,Y=(y-h*.42)/h;if(Math.abs(X)<.055*(1-Y*2.4)&&Y>-.12&&Y<.2&&(y%4==0||Math.abs(Math.abs(X)-.055*(1-Y*2.4))<.8/w))pe(x,y,.74)}
  return y0}

 // ---------- Do desenho à malha ----------
 function recorta(B){let x0=1e9,x1=-1,y0=1e9,y1=-1;for(let y=0,i=0;y<B.h;y++)for(let x=0;x<B.w;x++,i++)if(B.p[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{x0,y0,x1,y1,w:x1-x0+1,h:y1-y0+1}}
 // tira o contorno preto que o desenho antigo põe em volta: no 3D quem separa é a luz
 function semBorda(B){const o=[],t=(x,y)=>x>=0&&y>=0&&x<B.w&&y<B.h&&B.p[y*B.w+x];for(let y=0,i=0;y<B.h;y++)for(let x=0;x<B.w;x++,i++)if(B.p[i]==INK&&!(t(x-1,y)&&t(x+1,y)&&t(x,y-1)&&t(x,y+1)))o.push(i);if(o.length<B.p.length)for(const i of o)B.p[i]=null}
 // água-viva e polvo antigos: o desenho pequeno já vem com faixas de sombra e brilho. No 3D quem faz a luz é o volume: sobra a cor, mais funda na beirada, e o que a pele tem de seu
 function pele(B,c,k){const{w,h}=B,o=B.p.slice(),bor=k=='jelly'?mix(c[3],INK,.5):INK,f=new Float64Array(w*h);for(let i=0;i<f.length;i++)f[i]=o[i]?1e9:0;dist2(f,w,h);let y0=h,y1=0;for(let i=0;i<f.length;i++)if(f[i]>9){const y=i/w|0;y0=Math.min(y0,y);y1=Math.max(y1,y)}
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(!o[i])continue;if(f[i]<5&&(k=='octo'||y>y1)){if(o[i]==bor)B.p[i]=c[k=='octo'?0:3];else if(y<(y0+y1)/2)B.p[i]=c[1];continue}const v=(y-y0)/(y1-y0),d=Math.min(1,Math.sqrt(f[i])/(w*.12)),q=cl(Math.round((d*.75+(1-v)*.25)*4+(((x+y)&1)-.5)*.6)/4,0,1);
   B.p[i]=k=='jelly'&&Math.abs(Math.sin((x-w/2)/(w*.5)/Math.max(.2,Math.sqrt(1-Math.min(.95,(1-v)*(1-v))))*9))>.93?mix(c[0],c[3],.25):k=='octo'&&d>.4&&ruim(x>>1,y>>1)>.965?mix(c[0],c[2],.5):mix(c[0],c[1],q)}}
 function* fases(sp,o={}){const L=o.L||128,leve=!!o.leve,a=o.sh?shinyC(sp.a):sp.a,MO=moldeBuf.MO,A=a.m?{...MO[a.m]||MO.pargo,...a}:null,comum=A&&A.f===MO.pargo.f;let B,P=null,K=null,olhos=[],fina=null,vira=0,ny=0,nx=0;
  if(comum){const{T,F}=moldeBuf.um({...A,pt:null,pv:null,on:null,cv:0},L),{ox,oy}=T;B=T.B;nx=T.nx;ny=T.ny;olhos=T.olhos.map(([x,y,r])=>[Math.floor(T.X(x))+.5,Math.floor(T.Y(y))+.5,r*L]);
   P={L,X:u=>ox+(F.xn-F.bl*u)*L,topo:u=>oy+(F.es(u)-F.topo(u))*L,base:u=>oy+(F.es(u)+F.base(u))*L,larg:LARG[a.m]||.5,gp:A.gp||.24,c:A.c,olhos,bl:F.bl*L,longo:/enguia|moreia|fita/.test(a.m)};
   // nadadeiras do par
   P.par=[];const p2=A.pt?typeof A.pt[0]=='number'?[A.pt]:A.pt:[];for(const q of p2.slice(0,2))if(q&&q[2])P.par.push({u:q[0],v:cl(q[1],-.85,.85),comp:Math.max(q[2]*L,3),larg:Math.max((q[3]||.03)*L*(q[6]=='leq'?1.25:1.1),1.6),ang:q[4]==null?.35:q[4],cor:q[5]==null?3:q[5],forma:q[6]||'comum',abre:/asa|lam/.test(q[6])?.75:.55,torce:/asa|lam/.test(q[6])?.9:.35});
   if(A.pv&&A.pv[1])P.par.push({u:cl(A.pv[0]+(A.pv[3]||.07)*.4,0,.97),v:.72,comp:Math.max(A.pv[1]*L*1.25,3),larg:Math.max((A.pv[3]||.07)*F.bl*L*.55,1.6),ang:.95,cor:A.pv[2]==null?3:A.pv[2],forma:'tri',abre:.45,torce:.3});
   if(A.vira){const p=[],m=B.h-1;for(let y=m;y>=0;y--)for(let x=0;x<B.w;x++)p.push(B.p[y*B.w+x]);B.p=p;const tp=P.topo,bs=P.base;P.topo=u=>B.h-bs(u);P.base=u=>B.h-tp(u);for(const e of olhos)e[1]=B.h-e[1];for(const q of P.par)q.v=-q.v;ny=m-ny}}
  else if(A){const{T,F}=moldeBuf.um(A,L);B=T.B;nx=T.nx;ny=T.ny;olhos=T.olhos.map(([x,y,r])=>[Math.floor(T.X(x))+.5,Math.floor(T.Y(y))+.5,r*L]);K=a.m;
   // lula: as nadadeiras são folha, não corpo
   if(A.na){const s=moldeBuf.um({...A,na:[A.na[0],.0001,A.na[2]]},L).T.B;fina=(x,y)=>B.p[y*B.w+x]&&!s.p[y*B.w+x]}}
  else if(a.t){const r=specialBuf(a,L,0);B=r.B;nx=r.nx;ny=r.ny;semBorda(B);K=a.t;if(/octo|jelly/.test(K))pele(B,a.c,K);if(K=='octo')for(const d of[-1,1]){const x=nx-L*.16+d*L*.1,y=ny+L*.01,q=L*.024;B.ell(x,y,q,q,'#f4f1e4');B.ell(x+d*.6,y,q*.55,q*.55,'#101820');olhos.push([Math.floor(x)+.5,Math.floor(y)+.5,q])}}
  else{const r=fishBuf({...a,ex:(a.ex||'').replace('hammer','')},L,1);B=r.B;nx=r.nx;ny=r.ny;semBorda(B);const ex=' '+(a.ex||'')+' ',mart=/ hammer /.test(ex),hh=L*a.h*.5*1.02,bl=L*.78,cy=B.h/2,xn=r.nx,k=a.k||.66,e=a.e||.75,bt=a.bt||1,tp=a.tp||1,prof=u=>Math.max(u>.6?.2*(1-.15*(u-.6)):0,Math.pow(Math.max(0,Math.sin(PI*Math.pow(cl(u,.001,.999),k))),e)),R=Math.round;
   P={L,mart,X:u=>xn-u*bl,topo:u=>cy-hh*prof(u)*tp*(/ hump /.test(ex)&&u<.3?1.12:1),base:u=>cy+hh*prof(u)*bt+.5,larg:a.h>.5?.3:a.h<.27?.8:.55,gp:.265,c:a.c,olhos:[],bl};
   P.par=[{u:.36,v:.25,comp:L*.13,larg:L*.045,ang:.4,cor:3,forma:'comum',abre:.6,torce:.35}];if(!/ bigeye /.test(ex))olhos=P.olhos=[[R(xn-bl*(a.h>.55?.17:.13))+.5,R(cy-hh*(a.h>.6?.16:.24)*(/ hump /.test(ex)?.3:1))+.5,2]]}
  yield;
  const r=recorta(B),F=folha(r.w,r.h),{w,h,x0,y0}=r,Lt=Math.max(w,h);if(!(w>1&&h>1))throw new Error('desenho vazio: '+sp.id);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=B.p[(y+y0)*B.w+x+x0];if(c)F.poe(x,y,cor(c))}
  // furo de um ponto dentro de nadadeira miúda (as pínulas do atum): no desenho o contorno tampa, aqui apareceria vazado
  if(P){const n=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(F.D[(y*F.w+x)*4+3])continue;const v=[];for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]]){const i=((y+b)*F.w+x+a)*4;if(x+a>=0&&x+a<w&&y+b>=0&&y+b<h&&F.D[i+3])v.push(i)}if(v.length>2)n.push([x,y,[0,1,2].map(j=>v.reduce((s,i)=>s+F.D[i+j],0)/v.length*.8)])}for(const q of n)F.poe(...q)}
  yield;
  const M=malha();let cx,cy,G=null,pega,boca,rabo;
  if(P){const u=(P.X(0)-P.X(.42));cx=P.X(.42);cy=(P.topo(.42)+P.base(.42))/2;P.leve=leve;P.s0=(x0+w-P.X(0))/Lt;
   // o corpo não aparece na folha das nadadeiras, menos a beirada, para não abrir fresta
   for(let x=0;x<w;x++){const uu=(P.X(0)-(x+x0+.5))/P.bl;if(uu<0||uu>1)continue;const t=P.topo(uu)-y0+1.6,b=P.base(uu)-y0-1.6;for(let y=Math.floor(t-2.4);y<b+2.4;y++){const i=(y*F.w+x)*4+3;if(y>=0&&y<h&&F.D[i])F.D[i]=y<t||y>=b?121:120}}
   // beirada encostada numa nadadeira aparece nas duas
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*F.w+x)*4+3;if(F.D[i]==121){let q=0;for(let b=-2;b<=2&&!q;b++)for(let a=-1;a<=1;a++)if(x+a>=0&&x+a<w&&y+b>=0&&y+b<h&&F.D[i+(b*F.w+a)*4]==255)q=1;F.D[i]=q?254:120}}
   if(a.m=='chato')P.cego=ventre(F,w,h,P.c,'chato',{});
   yield;G=peixe(M,F,P,Lt,cx,cy,x0,y0);yield;tira(M,F,w,h,Lt,cx,cy,x0,y0,x=>cl((x0+w-x)/Lt,0,1),P.cego);yield;
   if(!P.cego)for(const q of P.par)par(M,F,G,P,q,Lt);else if(P.par[0]){const q=P.par[0];par(M,F,G,P,{...q,comp:q.comp*.8},Lt)}
   if(P.mart)martelo(M,F,G,P,Lt,x0,y0);
   const s=.42;pega={y:-(P.base(s)-cy)/Lt,h:(P.base(s)-P.topo(s))/2/Lt,w:G.larg(s)/Lt};boca=[(P.X(0)-cx)/Lt,-((P.topo(.02)+P.base(.02))/2-cy)/Lt];rabo={x:(P.X(.97)-cx)/Lt,y:-((P.topo(.97)+P.base(.97))/2-cy)/Lt,r:(P.base(.97)-P.topo(.97))/2/Lt}}
  else{const k={...CASCA[K]||{r:.6},leve,olhos};if(fina){k.fina=new Uint8Array((w+2)*(h+2));for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(fina(x+x0,y+y0))k.fina[(y+1)*(w+2)+x+1]=1}
   // o meio do corpo é a média do desenho, com mais peso onde é mais cheio
   let sx=0,sy=0,sn=0;for(let x=0;x<w;x++){let n=0,m=0;for(let y=0;y<h;y++)if(F.D[(y*F.w+x)*4+3]>60){n++;m+=y}sx+=x*n*n;sy+=m*n;sn+=n*n}cx=x0+sx/sn;cy=y0+sy/sn;
   if(k.b)k.desce=ventre(F,w,h,a.c,k.b,{x0:0,x1:w,h,my:ny-y0});yield;
   const Zf=yield*casca(M,F,w,h,Lt,cx,cy,x0,y0,k),X=Math.round(cx-x0);let yb=0;for(let y=0;y<h;y++)if(F.D[(y*F.w+X)*4+3]>60)yb=y;let e=0;for(let y=0;y<h;y++)e=Math.max(e,Zf.alt(X,y));pega={y:-(yb+y0-cy)/Lt,h:h/2/Lt,w:Math.max(e/Lt,.012)};boca=[(nx-cx)/Lt,-(ny-cy)/Lt];rabo={x:(x0-cx)/Lt,y:0,r:.02}}
  yield;let ca=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<M.V.length;i+=NF)for(let j=0;j<3;j++){ca[j*2]=Math.min(ca[j*2],M.V[i+j]);ca[j*2+1]=Math.max(ca[j*2+1],M.V[i+j])}
  const V=new Float32Array(M.V);for(let i=0;i<V.length;i+=NF){V[i+6]/=F.w;V[i+7]/=F.h}
  // quanto a pele espelha: peixe prateado mais, peixe de fundo menos
  let l=0,n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*F.w+x)*4;if(F.D[i+3]){const c=F.D[i],d=F.D[i+1],e=F.D[i+2];l+=(c+d+e)/765*(1-(Math.max(c,d,e)-Math.min(c,d,e))/255);n++}}
  return{id:sp.id,sh:!!o.sh,L,V,I:new Uint16Array(M.I),nv:V.length/NF,nt:M.I.length/3,tw:F.w,th:F.h,D:F.D.slice(0,F.w*F.h*4),caixa:ca,pega,boca,rabo,chato:!!(P&&P.cego)||!!(CASCA[K]&&CASCA[K].b),deita:!!(CASCA[K]&&CASCA[K].b),mole:K&&/lula|choco|polvo|vampira|argonauta|octo|jelly/.test(K)?1:0,duro:K&&!/lula|choco|polvo|vampira|argonauta|octo|jelly|raia|manta|viola|anjomar|ray|eel/.test(K)?1:0,longo:P&&P.longo||K=='eel'?1:0,tipo:K||a.m||'peixe',prata:cl((l/n-.3)*1.6,.12,1),vist:0}}
 function monta(sp,o){const g=fases(sp,o);let r;while(!(r=g.next()).done);return r.value}

 // ---------- Guarda as últimas, e monta em pedaços se pedirem antes ----------
 const guardados=new Map(),MAX=4;let obra=null;const chave=(sp,sh,L)=>sp.id+(sh?'*':'')+'/'+L;
 const poe=(k,m)=>{guardados.set(k,m);while(guardados.size>MAX){const v=guardados.keys().next().value,q=guardados.get(v);solta(q);guardados.delete(v)}return m};
 const medida=()=>typeof FP!='undefined'&&FP.ok&&!FP.leve?128:96,fraco=()=>typeof FP=='undefined'||FP.leve||!FP.ok;
 function de(sp,sh=false,L=medida()){const k=chave(sp,sh,L);let m=guardados.get(k);if(m){guardados.delete(k);guardados.set(k,m);return m}if(obra&&obra.k==k){let r;while(!(r=obra.g.next()).done);obra=null;return poe(k,r.value)}return poe(k,monta(sp,{L,sh,leve:fraco()}))}
 // chamada uma vez por quadro enquanto o peixe ainda bate no convés: devolve true quando está pronto
 function apronta(sp,sh=false,L=medida()){const k=chave(sp,sh,L);if(guardados.has(k))return true;if(!obra||obra.k!=k)obra={k,g:fases(sp,{L,sh,leve:fraco()})};const r=obra.g.next();if(!r.done)return false;obra=null;poe(k,r.value);return true}

 // ---------- Movimento: a mesma conta no shader e no desenho sem WebGL ----------
 // j: {amp, fase, curva, cai, resp, pt}: tamanho da ondulação, fase, dobra parada, quanto pende, guelra e nadadeira
 const JEITO={amp:0,fase:0,curva:0,cai:0,resp:0,pt:0};

 // ---------- WebGL (as duas imagens) ----------
 const VS=P=>`#version 300 es
precision highp float;in vec3 p;in vec3 n;in vec2 q;in vec4 e;${P}uniform mat3 v_Rb;uniform vec3 v_bp;uniform float v_L;uniform vec4 v_ji,v_jf;uniform float v_na;out vec3 wp;out vec3 wn;out vec2 uv;out vec4 ex;
float on(float s){float d=s-.42;return v_ji.x*sin(v_ji.y-s*4.2)*(.12+s*s)+v_ji.z*d*d;}
void main(){vec3 P=p,N=n;float s=e.x,d=s-.42;P.z*=1.+v_jf.x*e.z*step(e.y,.5);if(e.y>1.5&&e.y<2.5)P.z+=sign(P.z)*v_jf.y*e.z*.16;
 float k=(on(s+.03)-on(s-.03))/.06;P.z+=on(s);P.y-=v_ji.w*d*d;float g=2.*v_ji.w*d;N=normalize(vec3(N.x+N.z*k-N.y*g,N.y,N.z));
 wp=v_Rb*(P*v_L)+v_bp;wn=v_Rb*N;uv=q;ex=e;gl_Position=proj(wp);
 if(v_na>0.){vec4 z=proj(wp+normalize(cp-wp)*v_na);gl_Position.z=z.z/z.w*gl_Position.w;}}`;
 const FS=C=>{const tx=typeof FP!='undefined'&&FP.leve?'texture2D':'texture';return C+`uniform vec3 olho,lamp,cabo;uniform sampler2D pel;uniform vec4 cfg,agu;in vec3 wp;in vec3 wn;in vec2 uv;in vec4 ex;out vec4 o;
// cfg: molhado, frescor, prata, 1 na água ou 2 só a sombra. cabo: a luz da cabeça, à noite. agu: cor e altura da água que cobre a parte de baixo
void main(){vec4 c4=${tx}(pel,uv);if(c4.a<(ex.y>.5&&ex.y<1.5?.7:.2))discard;if(cfg.w>1.5){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5)discard;o=vec4(outc(vec3(.07,.045,.03)*lit).rgb,1.);return;}vec3 vv=olho-wp;float D=length(vv);vec3 n=normalize(wn),v=vv/max(D,.01);float fr_=dot(n,v);bool fo=ex.y>.5&&ex.y<2.5;if(fr_<0.)n=fo?-n:normalize(n-v*fr_*1.02);
 vec3 c=c4.rgb;float ol=step(3.5,ex.y),b=by(gl_FragCoord.xy)-.5,cz=dot(c,vec3(.3,.55,.15));
 // peixe velho perde a cor, amarela na barriga e o olho fica leitoso
 float ve=clamp((1.-cfg.y)*1.6,0.,1.);c=mix(c,mix(vec3(cz),vec3(.62,.58,.5)*(.4+cz),.45)*.86,ve*.72);c=mix(c,vec3(.72,.76,.76),ol*ve*.8);
 float df=max(dot(n,sd),0.),mf=max(dot(n,md),0.);df=floor(df*5.+b*.9+.5)/5.;vec3 L=lit*(.68+.22*n.y)+sunC*sunI*(df*.62+.1)+vec3(.5,.62,1.)*moonI*mf*.22;
 if(fo)L+=sunC*sunI*max(dot(-n,sd),0.)*.42;
 vec3 ld=lamp-wp;float l2=dot(ld,ld);L+=vec3(1.,.74,.42)*nightK*step(-500.,lamp.y)*clamp(dot(n,ld)/sqrt(l2+.01)*.6+.4,0.,1.)*1.3/(1.+l2*.5);L+=cabo*(.35+.65*max(dot(n,v),0.));
 L=min(L,vec3(1.12));vec3 k=c*L;float w=cfg.x*(fo?.55:1.);
 // pele molhada: o céu espelha na beirada e o sol faz pontos duros. Escama prateada espelha mais
 vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.),fz=pow(1.-nv,3.),es=cfg.z*smoothstep(.35,.8,cz)*(1.-ve*.7);k=mix(k,mix(bot,top,clamp(r.y*1.4,0.,1.))*mix(vec3(1.),lit,.35),clamp(w*(.05+.42*fz)+es*.14*(.4+.6*fz),0.,.7)*step(-.25,r.y));
 vec3 h=normalize(v+sd),hm=normalize(v+md);float sp=pow(max(dot(n,h),0.),ol>.5?60.:26.),es2=.6+.8*h2(floor(uv*vec2(140.,90.)));k+=sunC*sunI*floor(sp*4.*es2+b+.5)*.25*(.1+.5*w+.35*es+ol*.7);k+=vec3(.6,.7,1.)*moonI*pow(max(dot(n,hm),0.),24.)*w*.4;k+=cabo*pow(max(dot(n,v),0.),30.)*(.25*w+.3*es+ol*.5);
 k+=lit*ol*.35*step(.8,dot(n,normalize(v+vec3(.25,.75,.1))));k=mix(k,bot*mix(vec3(1.),lit,.35),1.-exp(-D/(1500./(1.+fog*42.+rain*7.))));k+=flash*.3*c;
 if(cfg.w>.5){float f=agu.w-wp.y+.012*sin(wp.x*31.+wp.z*23.+t*4.);k=mix(k,agu.rgb*lit*.8,f>0.?clamp(.42+f*2.6,0.,.97):0.);k+=lit*.22*step(abs(f),.006);}o=vec4(outc(k).rgb,1.);}`};
 let ctx=null,pr=null;const LG=[['p',3],['n',3],['q',2],['e',4]];
 function prepara(x){ctx=x.gl;for(const m of guardados.values())m.gl=null;pr=null;try{pr=x.prog(VS(x.PROJ),FS(x.comum))}catch(e){console.warn('PEIXE3D sem imagem:',e&&e.message)}}
 function sobe(m){const gl=ctx,g=m.gl={gl,vb:gl.createBuffer(),ib:gl.createBuffer(),va:gl.createVertexArray(),tx:gl.createTexture()};gl.bindVertexArray(g.va);gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bufferData(gl.ARRAY_BUFFER,m.V,gl.STATIC_DRAW);let o=0;for(const[n,s]of LG){const l=gl.getAttribLocation(pr.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,NF*4,o*4)}o+=s}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.I,gl.STATIC_DRAW);gl.bindVertexArray(null);
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,g.tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,m.tw,m.th,0,gl.RGBA,gl.UNSIGNED_BYTE,m.D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);return g}
 function solta(m){const g=m&&m.gl;if(!g||g.gl!=ctx||!ctx)return;ctx.deleteBuffer(g.vb);ctx.deleteBuffer(g.ib);ctx.deleteVertexArray(g.va);ctx.deleteTexture(g.tx);m.gl=null}
 // x: FP.ctx, U: o quadro, m: malha, R: giro 3 x 3 em colunas, bp: lugar, comp: tamanho em metros, j: jeito, o: {mol, fr, cabo, ag: altura da água, cor: a cor dela, sombra: pinta o corpo achatado no chão}
 function desenha(x,U,m,R,bp,comp,j=JEITO,o={}){if(ctx!=x.gl)prepara(x);if(!pr)return;const gl=ctx,g=m.gl&&m.gl.gl==gl?m.gl:sobe(m);x.set(pr,{...U,olho:U.cp,lamp:U.lampP,pel:7,Rb:R,bp,L:comp,ji:[j.amp||0,j.fase||0,j.curva||0,j.cai||0],jf:[j.resp||0,j.pt||0,0,0],cfg:[o.mol==null?1:o.mol,o.fr==null?1:o.fr,m.prata,o.sombra?2:o.ag==null?0:1],na:o.ag==null?0:.55,agu:[...(o.cor||[.1,.3,.3]),o.ag||0],cabo:o.cabo||[0,0,0]});
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,g.tx);gl.bindVertexArray(g.va);gl.drawElements(gl.TRIANGLES,m.I.length,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)}

 // ---------- Sem WebGL: pinta os triângulos um por um numa imagem pequena ----------
 // o: {w,h,g giro, p inclina, r tomba, zoom, j jeito, fr, D (Uint8ClampedArray do tamanho certo), dx, dy}
 const BA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];let zb=null,tv=null;
 function risca(m,o){const{w,h}=o,D=o.D||new Uint8ClampedArray(w*h*4);if(!zb||zb.length<w*h)zb=new Float32Array(w*h);zb.fill(-1e9,0,w*h);if(!tv||tv.length<m.nv*8)tv=new Float32Array(m.nv*8);
  const j=o.j||JEITO,cg=Math.cos(o.g||0),sg=Math.sin(o.g||0),cp=Math.cos(o.p||0),sp=Math.sin(o.p||0),cr=Math.cos(o.r||0),sr=Math.sin(o.r||0),E=(o.zoom||1)*Math.min(w*.88/Math.max(.6,m.caixa[1]-m.caixa[0]),h*.88/Math.max(.45,m.caixa[3]-m.caixa[2])),X0=w/2+(o.dx||0),Y0=h/2+(o.dy||0),V=m.V,am=j.amp||0,fa=j.fase||0,cu=j.curva||0,ca=j.cai||0,re=j.resp||0,fp=j.pt||0,on=s=>am*Math.sin(fa-s*4.2)*(.12+s*s)+cu*(s-.42)*(s-.42),gira=(a,b,c,i,k)=>{let x=a*cr-b*sr,y=a*sr+b*cr,z=c;const x1=x*cg+z*sg,z1=z*cg-x*sg;x=x1;z=z1;const y1=y*cp-z*sp;z=y*sp+z*cp;tv[i]=x;tv[i+1]=y1;tv[i+2]=z};
  const mx=(m.caixa[0]+m.caixa[1])/2,my=(m.caixa[2]+m.caixa[3])/2;
  for(let v=0,i=0,k=0;v<m.nv;v++,i+=NF,k+=8){const s=V[i+8],pa=V[i+9];let x=V[i]-mx,y=V[i+1]-my,z=V[i+2];if(pa<.5)z*=1+re*V[i+10];if(pa==2)z+=Math.sign(z)*fp*V[i+10]*.16;const d=s-.42,kk=(on(s+.03)-on(s-.03))/.06,g=2*ca*d;z+=on(s);y-=ca*d*d;gira(x,y,z,k,0);const X=tv[k],Y=tv[k+1],Z=tv[k+2],pz=1/(1-Z*.28);let a=V[i+3]+V[i+5]*kk-V[i+4]*g,b=V[i+4],c=V[i+5];gira(a,b,c,k,0);const l=Math.hypot(tv[k],tv[k+1],tv[k+2])||1;tv[k+3]=tv[k]/l;tv[k+4]=tv[k+1]/l;tv[k+5]=tv[k+2]/l;tv[k]=X0+X*E*pz;tv[k+1]=Y0-Y*E*pz;tv[k+2]=Z;tv[k+6]=V[i+6]*m.tw;tv[k+7]=V[i+7]*m.th}
  const T=m.D,I=m.I,ve=Math.min(1,(1-(o.fr==null?1:o.fr))*1.6),lx=-.35,ly=.78,lz=.52;
  for(let t=0;t<I.length;t+=3){const a=I[t]*8,b=I[t+1]*8,c=I[t+2]*8,ax=tv[a],ay=tv[a+1],bx=tv[b],by=tv[b+1],cx=tv[c],cy=tv[c+1],ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(ar)<1e-6)continue;const pa=V[I[t]*NF+9],min=pa==1?178:50,x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const qx=x+.5,qy=y+.5,u=((bx-qx)*(cy-qy)-(by-qy)*(cx-qx))/ar,v=((cx-qx)*(ay-qy)-(cy-qy)*(ax-qx))/ar,q=1-u-v;if(u<-1e-5||v<-1e-5||q<-1e-5)continue;const z=tv[a+2]*u+tv[b+2]*v+tv[c+2]*q,k=y*w+x;if(z<=zb[k])continue;const U=cl(Math.floor(tv[a+6]*u+tv[b+6]*v+tv[c+6]*q),0,m.tw-1),W=cl(Math.floor(tv[a+7]*u+tv[b+7]*v+tv[c+7]*q),0,m.th-1),e=(W*m.tw+U)*4;if(T[e+3]<min)continue;zb[k]=z;
    let nx=tv[a+3]*u+tv[b+3]*v+tv[c+3]*q,ny=tv[a+4]*u+tv[b+4]*v+tv[c+4]*q,nz=tv[a+5]*u+tv[b+5]*v+tv[c+5]*q;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(nz<0){if(pa==1||pa==2){nx=-nx;ny=-ny;nz=-nz}else nz=0}const di=(BA[(x&3)+(y&3)*4]+.5)/16-.5,df=Math.floor(Math.max(0,nx*lx+ny*ly+nz*lz)*5+di*.9+.5)/5;let lu=.58+.16*ny+df*.5;let R=T[e],G=T[e+1],B=T[e+2];if(ve>0){const cz=R*.3+G*.55+B*.15,f=ve*.72;R=mi(R,mi(cz,158*(.4+cz/255),.45)*.86,f);G=mi(G,mi(cz,148*(.4+cz/255),.45)*.86,f);B=mi(B,mi(cz,128*(.4+cz/255),.45)*.86,f);if(pa==4){R=mi(R,184,ve*.8);G=mi(G,194,ve*.8);B=mi(B,194,ve*.8)}}
    const hy=ly,hz=lz+1,hl=Math.hypot(lx,hy,hz),es=Math.floor(Math.pow(Math.max(0,(nx*lx+ny*hy+nz*hz)/hl),pa==4?60:26)*4+di+.5)/4*(pa==4?150:26+58*m.prata*(R+G+B>420?1:.3)),i=k*4;D[i]=R*lu+es;D[i+1]=G*lu+es;D[i+2]=B*lu+es;D[i+3]=255}}
  return D}
 // o mesmo, num canvas pronto para a ficha e o álbum
 const telas=new WeakMap();function tela(cv,m,o){const g=cv.getContext('2d');let i=telas.get(cv);if(!i||i.width!=cv.width||i.height!=cv.height)telas.set(cv,i=g.createImageData(cv.width,cv.height));i.data.fill(0);risca(m,{...o,w:cv.width,h:cv.height,D:i.data});g.putImageData(i,0,0);return cv}
 return{monta,de,apronta,desenha,risca,tela,MT,NF,LARG,CASCA,JEITO,get guardados(){return guardados.size}}})();
if(typeof module!='undefined')module.exports=PEIXE3D;
