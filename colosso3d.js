// O colosso (COLOSSO3D): a lula pré-histórica do super evento, em 3D e por código. São duas: a neta (18,6 m, aparece inteira) e a avó (62 m, só braços e luzes).
// Aqui ficam só o corpo, os braços, a pele, a luz e o jeito de se mexer. Quem conta a história é a cena (colosso.js). Roda no node: as contas não usam tela.
//
// COLOSSO3D.chama()                 prepara malhas, peles e shaders, um pedaço por quadro. Chame uns segundos antes. COLOSSO3D.pronto: já dá para mostrar
//
// n=COLOSSO3D.nasce({x,z,fundo,rumo,escala})   corpo inteiro. x e z do MUNDO; escala 1 é a neta, COLOSSO3D.AVO é a avó
//   n.nada({rumo,vel,fundo})        nada de lado, manto na frente          n.sobe({x,z,fundo,t,segue})  sobe na vertical, de braços para baixo, até esse fundo; segue:1 acompanha o barco à deriva
//   n.passa({rumo,vel,fundo,desvio})  passa deitada por baixo do barco     n.mostra({lado,dist,z,fundo,t})  encosta um olho na flor d'água, ao lado do barco
//   n.salta({x,z,rumo,v,ang})       sai inteira da água e cai              n.leque({fundo,t})       boca para cima, braços abertos embaixo do barco
//   n.afunda({vel})                 desce e some                           n.fica({...})            parada numa pose qualquer (x,y,z,h,p,r)
//   n.pose({abre,enrola,onda,tent,palpebra,pupila})   n.olha([x,y,z] | 'voce' | null)   n.olho(lado)=[x,y,z]   n.tira()   n.livre
//   n.aoRomper(n) n.aoCair(n,forca)
//
// b=COLOSSO3D.braco({lado,z,dist,noBarco:1} ou {x,z,az})   um braço da avó. clava:1 faz o tentáculo de caça
//   b.sobe({alt,t})   b.pega({lado,z,dentro,corre,t})   b.aponta([x,y,z] do barco | null)   b.aperta(0 a 1)   b.solta({t})   b.escorrega({t})   b.desce({t})   b.tira()
//   b.pose({alt,inclina,dobra,torce,onda})   b.toque=[x,y,z] onde encosta na borda (eixos do barco)   b.pega_ (0 a 1) quanto já segura
//
// Nos dois: c.cor('repouso'|'curiosa'|'irritada'|'palida',{t,de})   a cor corre pelo corpo a partir de `de` (0 a 1), nunca muda de uma vez
//           c.luz('pulsa'|'corre'|'pisca'|'acesa'|'nada',forca)     c.lisa=1 tira as marcas na água
// COLOSSO3D.passo(dt) 1/120 s   quadro(dt)   antes(ctx,U,olho) o que está debaixo d'água, antes da tela   desenha(ctx,U,olho)   espelho(ctx,U)   limpa()   lista   bracos
// ?colosso=corpo | olho | bracos | vulto | salto | leque | sobe   teste no jogo (com &barco= &hora= &luz= &cor= &lado=). Sem gravar o save
//
// Medidas: o maior cálculo publicado para um cefalópode do Cretáceo (manto 4,43 m, total 18,6 m), discutido por outros cientistas. A avó, a força, as luzes e as cores são fantasia: ajuste do jogo.
const COLOSSO3D=(()=>{
 const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mi=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},rd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),cor=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const DT=1/120,NV=16,GH=NV+2;
 // ---------- Medidas (m), na neta. A avó é tudo isso vezes AVO ----------
 const AVO=62/18.6,MED={total:18.6,manto:4.43,largura:1.4,nadadeira:[2.5,2.1],cabeca:[1.1,.95],olho:.4,funil:.7,bico:.12,bracos:[5,5.8],base:.22,ponta:.02,tentaculo:13,grossoT:.07,clava:[1.9,.26]};
 // braço da avó fora da água, por barco (0 a 4): altura máxima e grossura na linha d'água
 const ALT=[3.5,4,5,8,14],LINHA=[.34,.38,.48,.7,1.15];
 // onde segurar em cada barco, longe da cabine e do posto da pessoa: [lado, z]. Na ordem em que chegam
 const PEGA=[[[-1,.4],[1,1],[-1,-1.2]],[[-1,.6],[1,1.4],[-1,-1.5]],[[-1,-.4],[1,.4],[-1,-2.5]],[[-1,.6],[1,3.1],[1,-1.3]],[[-1,8.4],[1,4.2],[1,-.4],[-1,1.8]]];
 // diâmetro do braço da avó a s metros da ponta. A ponta é um pouco rombuda, para o braço ainda ser grosso na borda do bote
 const grossura=s=>.03*(1-Math.exp(-6*s))+.09*Math.pow(Math.max(s,0),.876),rClava=(s,g)=>{const c=cl(1-s/2.6,0,1);return .12*g+.2*g*Math.sin(PI*Math.pow(c,.75))*sv(0,.12,s)},raio=(b,s)=>b.clava?rClava(s,b.grosso):grossura(s)*.5*b.grosso;
 // os nós ficam mais juntos perto da ponta, onde a curva é fechada. v: 0 raiz, 1 ponta. Devolve metros até a ponta
 const S0=1.3,sDe=(v,L)=>S0*(Math.pow((L+S0)/S0,1-v)-1),vDe=(s,L)=>1-Math.log((s+S0)/S0)/Math.log((L+S0)/S0);
 // cores: escuro e claro de cada humor. Do roteiro: vinho no repouso, prata e ouro curiosa (lula-gigante viva é assim), vermelho irritada
 const HUMOR={repouso:[cor('#3d121c'),cor('#b0665c')],curiosa:[cor('#6b5140'),cor('#f0dcae')],irritada:[cor('#5e0d0c'),cor('#ec4a30')],palida:[cor('#5d5a5c'),cor('#d5d3cb')]},LUZ=cor('#4fd8ff');

 // ---------- Onde se está ----------
 const OF=()=>typeof OFF=='object'?OFF:{x:0,z:0},fp=()=>typeof FP!='undefined'&&FP.ok,H2O={y:0,ix:0,iz:0},agua=(x,z)=>{if(!fp())return H2O;const o=OF();return FP.agua(x-o.x,z-o.z)};// recebe posição do MUNDO; o jogo quer a partir do barco
 // o barco como aparece na tela: eixos (colunas), altura e casco. Os testes põem o seu em COLOSSO3D.barco
 const BC={M:new Float64Array([1,0,0,0,1,0,0,0,1]),y:0,h:0,b:null,i:0,s:0,c:1};
 const O3=[0,0,0],X3=[1,0,0],Y3=[0,1,0],Z3=[0,0,1];
 function casco(){if(!fp())return BC;const o=FP.casco(O3),M=BC.M;BC.i=S.boat;BC.b=B3[S.boat];BC.y=o[1];[X3,Y3,Z3].forEach((e,k)=>{const p=FP.casco(e);for(let j=0;j<3;j++)M[k*3+j]=p[j]-o[j]});BC.h=Math.atan2(M[6],M[8]);BC.s=Math.sin(BC.h);BC.c=Math.cos(BC.h);return BC}
 const larg=z=>BC.b?hbf(BC.b,cl(z,BC.b.za,BC.b.zf)):0,alto=z=>BC.b?shf(BC.b,cl(z,BC.b.za,BC.b.zf)):0;
 // eixos do barco para eixos do mundo (a origem continua no barco)
 const doBarco=(x,y,z,o,k)=>{const M=BC.M;o[k]=M[0]*x+M[3]*y+M[6]*z;o[k+1]=M[1]*x+M[4]*y+M[7]*z+BC.y;o[k+2]=M[2]*x+M[5]*y+M[8]*z};
 // só o rumo do barco, sem o balanço: a parte do braço que está na água não balança com o casco
 const doRumo=(x,y,z,o,k)=>{o[k]=x*BC.c+z*BC.s;o[k+1]=y;o[k+2]=z*BC.c-x*BC.s};
 const giro=(h,p,r,M)=>{const s=Math.sin(h),c=Math.cos(h),q=Math.sin(p),e=Math.cos(p),a=Math.cos(r),b=Math.sin(r),ux=-s*q,uy=e,uz=-c*q;M[0]=c*a+ux*b;M[1]=uy*b;M[2]=-s*a+uz*b;M[3]=-c*b+ux*a;M[4]=uy*a;M[5]=s*b+uz*a;M[6]=s*e;M[7]=q;M[8]=c*e;return M};

 // ---------- Curva do braço ----------
 // Primeiro uma linha miúda da raiz à ponta (LP), depois NV nós repartidos pela distância até a ponta. Tudo em listas fixas: nada é criado por quadro
 const NL=80,LP=new Float64Array(NL*3),LC=new Float64Array(NL),NA=new Float64Array(NV*4),NB=new Float64Array(NV*4);let nl=0;
 const poe=(x,y,z)=>{if(nl>=NL)return;LP[nl*3]=x;LP[nl*3+1]=y;LP[nl*3+2]=z;nl++};
 // cúbica de Bézier de n pontos, sem repetir o primeiro
 const Bz=new Float64Array(12);function bez(n){for(let i=1;i<=n;i++){const t=i/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;poe(Bz[0]*a+Bz[3]*b+Bz[6]*c+Bz[9]*d,Bz[1]*a+Bz[4]*b+Bz[7]*c+Bz[10]*d,Bz[2]*a+Bz[5]*b+Bz[8]*c+Bz[11]*d)}}
 // reparte a linha miúda em nós. N: x, y, z e metros até a ponta. Devolve o comprimento
 function reparte(N){LC[0]=0;for(let i=1;i<nl;i++){const a=i*3;LC[i]=LC[i-1]+Math.hypot(LP[a]-LP[a-3],LP[a+1]-LP[a-2],LP[a+2]-LP[a-1])}const L=LC[nl-1];let j=1;for(let i=0;i<NV;i++){const s=i==NV-1?0:sDe(i/(NV-1),L),q=L-s;while(j<nl-1&&LC[j]<q)j++;const f=cl((q-LC[j-1])/Math.max(LC[j]-LC[j-1],1e-9),0,1),a=j*3,o=i*4;for(let k=0;k<3;k++)N[o+k]=mi(LP[a-3+k],LP[a+k],f);N[o+3]=s}return L}
 // canais do braço: o que a cena manda. alvo, agora e antes (para o quadro cair entre dois passos)
 const AL=0,INC=1,DOB=2,TOR=3,AMP=4,SAI=5,PEG=6,GZ=7,DIS=8,DEN=9,COR=10,TX=11,TY=12,TZ=13,TK=14,APE=15,ESC=16,AZ=17,CX=18,CZ=19,GX=20,NC=21;
 // braço solto no ar. Sobe reto e só se debruça depois de alto. O ângulo com a vertical cresce da água à ponta, e quase toda a dobra fica no fim. Três ondas somadas, com atraso da base para a ponta (4,2, 6,7 e 1,9 s)
 const V=new Float64Array(NC);
 function solto(b,t){const alt=Math.max(V[AL],.05),sai=V[SAI],er=sv(.35,1,sai),inc=mi(-.1,V[INC],er),dob=V[DOB]*(.2+.8*er)*(b.clava?.7:1),am=V[AMP]*(b.clava?.65:1),f=b.fase,m=46,az=V[AZ],Fs=Math.sin(az),Fc=Math.cos(az);
  const ang=u=>inc*(.12+.88*u)+dob*u*u*u*(1.35-.35*u)+am*u*(.13*Math.sin(t*1.496-2.1*u+f)+.09*Math.sin(t*.938-3.1*u+f*2.3))+am*.42*sv(.7,1,u)*Math.sin(t*3.307-5*u+f*1.7),lad=u=>am*u*(.2*Math.sin(t*.938-2.6*u+f*3.1)+.1*Math.sin(t*1.496-3.4*u+f))+V[TOR]*.35*u*u;
  let y=0,top=.01;for(let i=0;i<m;i++){const u=(i+.5)/m;y+=Math.cos(ang(u))*Math.cos(lad(u))/m;if(y>top)top=y}const L=alt/Math.max(top,.22),d=L/m,X=V[CX],Z=V[CZ],Y0=agua(X+OF().x,Z+OF().z).y-(1-sai)*(alt+1.4);
  nl=0;const r=Math.hypot(X,Z)||1,k=Math.min(1,3/r);
  // a parte de baixo vem do fundo, do meio do barco: é dali que ela é
  Bz[0]=X*k;Bz[1]=Y0-13;Bz[2]=Z*k;Bz[3]=X*.9;Bz[4]=Y0-9.5;Bz[5]=Z*.9;const a0=ang(0),px=X-Math.sin(a0)*Fs*2.4,pz=Z-Math.sin(a0)*Fc*2.4;Bz[6]=px-Math.sin(a0)*Fs*2;Bz[7]=Y0-5;Bz[8]=pz-Math.sin(a0)*Fc*2;Bz[9]=px;Bz[10]=Y0-2.4;Bz[11]=pz;poe(Bz[0],Bz[1],Bz[2]);bez(14);
  poe((px+X)/2,Y0-1.2,(pz+Z)/2);let x=X,z=Z;y=Y0;poe(x,y,z);for(let i=0;i<m;i++){const u=(i+.5)/m,A=ang(u),B=lad(u),h=Math.sin(A)*Math.cos(B)*d,l=Math.sin(B)*d;x+=Fs*h+Fc*l;z+=Fc*h-Fs*l;y+=Math.cos(A)*Math.cos(B)*d;poe(x,y,z)}
  if(b.noBarco)for(let i=0;i<nl;i++)parede(LP,i*3,b.lado,raio(b,Math.max(nl-1-i,0)*d),1);return reparte(NA)}
 // o costado é parede: abaixo da borda ninguém passa, e quanto mais alto o braço, mais ele pode se debruçar. Conta contínua, para nada pular quando ele desce
 function parede(A,o,l,rr,q){const c=BC.b;if(!c)return;const M=BC.M,x=A[o],y=A[o+1]-BC.y,z=A[o+2],qz=M[6]*x+M[7]*y+M[8]*z,f=sv(c.za-.9,c.za,qz)*(1-sv(c.zf,c.zf+.9,qz))*q;if(f<=0)return;const a=l*(M[0]*x+M[1]*y+M[2]*z),qy=M[3]*x+M[4]*y+M[5]*z,h=qy-alto(qz)-rr,m=larg(qz)+rr+.03-2.2*Math.max(h,0),d=(.5*(a+m+Math.sqrt((a-m)*(a-m)+.004))-a)*f*l;A[o]+=M[0]*d;A[o+1]+=M[3]*d;A[o+2]+=M[6]*d}
 // braço na borda: sobe por fora, passa por cima e deita para dentro. A ponta vai aonde mandarem
 const P1=new Float64Array(3),P2=new Float64Array(3);
 function preso(b,t){const l=b.lado,z=V[GZ],hb=larg(z),sh=alto(z),e1=cl(V[ESC]/.7,0,1),e2=cl(V[ESC]/.3-7/3,0,1),den=mi(V[DEN],.05,e1)-.3*e2,co=V[COR]*(1-e1),dis=V[DIS],n0=Math.max(den+Math.abs(co)*.6,.2),rg=raio(b,n0),rt=raio(b,.02),am=V[AMP];// escorregar: primeiro a ponta volta por cima da madeira, depois tudo cai por fora
  // T: onde encosta (eixos do barco). Fica do lado de fora da quina, com a grossura do braço por cima da madeira
  const gx=l*(hb-.02+e2*.5),gy=sh+rg*.8-e2*.3;b.toque[0]=gx;b.toque[1]=gy;b.toque[2]=z;
  const X=V[CX],Z=V[CZ],gr=b.clava?rg*2+e1*.25:0,w=.42+.2*dis+gr,arc=.3+.32*dis+rg+gr;doBarco(gx,gy,z,P1,0);
  const Y0=agua(X+OF().x,Z+OF().z).y,r=Math.hypot(X,Z)||1,k=Math.min(1,3/r),sw=am*.12*Math.sin(t*1.1+b.fase);nl=0;
  Bz[0]=X*k;Bz[1]=Y0-13;Bz[2]=Z*k;Bz[3]=X*.9;Bz[4]=Y0-9.5;Bz[5]=Z*.9;Bz[6]=X;Bz[7]=Y0-5;Bz[8]=Z;Bz[9]=X;Bz[10]=Y0-1.6;Bz[11]=Z;poe(Bz[0],Bz[1],Bz[2]);bez(14);
  // de fora: da água até a borda, num arco que passa por cima
  Bz[0]=X;Bz[1]=Y0-1.6;Bz[2]=Z;Bz[3]=X;Bz[4]=Math.max(P1[1]+arc*.9,Y0+.4);Bz[5]=Z;doBarco(gx+l*w*.93,gy+w*(.3+.5*Math.min(1,arc)),z+sw,Bz,6);Bz[9]=P1[0];Bz[10]=P1[1];Bz[11]=P1[2];bez(24);
  // de dentro: da borda até a ponta. Se a cena apontou para um lugar, a ponta é ele
  const chao=(BC.b?BC.b.fy:0)+.05,k2=V[TK]*(1-e1),tx=mi(l*(hb-den),V[TX],k2),tq=1-sv(rt+.04,rt+.36,den),ty=mi(mi(Math.max(chao+rt,sh-.1-.22*den+am*.05*Math.sin(t*1.5+b.fase)),sh+rt+.05-e2*.22,tq),V[TY],k2),tz=mi(z+co,V[TZ],k2),D=Math.max(.15,Math.hypot(tx-gx,ty-gy,tz-z));
  doBarco(gx,gy,z,Bz,0);doBarco(gx-l*D*.36,gy-D*(.36*(.3+.5*Math.min(1,arc))/.93)*.8*(1-tq),z,Bz,3);doBarco(tx+l*D*.12*(1-k2)-(tx-gx)*.2*k2,ty+D*mi(.16,.34,k2),tz-(tz-z)*.42,Bz,6);doBarco(tx,ty,tz,Bz,9);bez(22);
  return reparte(NB)}
 // o casco é parede: nó que entrou volta para fora ou para cima da borda. N: nós já no lugar (x,y,z,r)
 function foraDoCasco(N,b){const c=BC.b;if(!c)return;const M=BC.M;for(let i=0;i<NV;i++){const o=i*4,x=N[o],y=N[o+1]-BC.y,z=N[o+2],r=N[o+3];let qx=M[0]*x+M[1]*y+M[2]*z,qy=M[3]*x+M[4]*y+M[5]*z,qz=M[6]*x+M[7]*y+M[8]*z;if(qz<c.za-r||qz>c.zf+r)continue;const hb=larg(qz),top=alto(qz)+r*.8,a=Math.abs(qx),l=qx<0?-1:1;let mx=0,my=0;
   if(a>=hb+r*.9||qy>=top||qy<-3)continue;if(a<hb-r*.6&&qy>c.fy-.02){my=Math.max(0,c.fy+r*.62-qy)}else{const f=hb+r*.92-a,u=top-qy;if(u<f*1.4&&qy>0)my=u;else mx=l*f}
   if(mx||my){N[o]+=M[0]*mx+M[3]*my;N[o+1]+=M[1]*mx+M[4]*my;N[o+2]+=M[2]*mx+M[5]*my}}}
 // nós prontos para a placa: P (x,y,z,raio) com um a mais em cada ponta, e B (para que lado ficam as ventosas, e metros até a ponta)
 const T3=new Float64Array(3),B3_=new Float64Array(3);
 function eixos(P,Bv,b0,tor){const n=NV;for(let k=0;k<3;k++){P[k]=2*P[4+k]-P[8+k];P[(n+1)*4+k]=2*P[n*4+k]-P[(n-1)*4+k]}P[3]=P[7];P[(n+1)*4+3]=P[n*4+3];let bx=b0[0],by=b0[1],bz=b0[2];
  for(let i=1;i<=n;i++){const o=i*4;let x=P[o+4]-P[o-4],y=P[o+5]-P[o-3],z=P[o+6]-P[o-2];const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let d=bx*x+by*y+bz*z;bx-=d*x;by-=d*y;bz-=d*z;d=Math.hypot(bx,by,bz);if(d<1e-4){bx=y;by=-x;bz=0;d=Math.hypot(bx,by)||1}bx/=d;by/=d;bz/=d;
   const a=tor*(i-1)/(n-1),s=Math.sin(a),c=Math.cos(a);Bv[o]=bx*c+(y*bz-z*by)*s;Bv[o+1]=by*c+(z*bx-x*bz)*s;Bv[o+2]=bz*c+(x*by-y*bx)*s}
  for(let k=0;k<3;k++){Bv[k]=Bv[4+k];Bv[(n+1)*4+k]=Bv[n*4+k]}}
 // ponto da curva como a placa a desenha (Catmull-Rom entre os nós). Serve à cena, às marcas e aos testes
 function naCurva(P,v,o){const q=cl(v,0,1)*(NV-1),i=Math.min(NV-2,Math.floor(q)),f=q-i,a=i*4;for(let k=0;k<4;k++){const A=P[a+k],B=P[a+4+k],C=P[a+8+k],D=P[a+12+k];o[k]=B+.5*f*(C-A+f*(2*A-5*B+4*C-D+f*(3*(B-C)+D-A)))}return o}

 // ---------- Cor e luz: o que os dois têm ----------
 const JEITO={nada:0,pulsa:1,corre:2,pisca:3,acesa:4},PULSO={pulsa:3.5,corre:1.9,pisca:2.8};// segundos de cada volta da luz
 const pele=c=>{c.hA=c.hB=HUMOR.repouso;c.fd=.35;c.ft=9;c.fT=1.2;c.lj=0;c.lf=0;c.la=0;c.t=rd(40);
  c.cor=(h,{t=1.2,de}={})=>{const q=Array.isArray(h)?h:HUMOR[h];if(!q||q==c.hB)return c;
   // se a mudança de antes não acabou, a cor de base passa a ser a dela: a frente nova corre por cima
   c.hA=c.hB;c.hB=q;c.fd=de===undefined?c.meio:de;c.ft=0;c.fT=Math.max(.3,t);return c};c.luz=(j,f=1)=>{c.lj=JEITO[j]||0;c.la=c.lj?f:0;return c};return c};
 // frente da cor e força da luz, a cada passo
 const pelePassa=(c,dt)=>{c.t+=dt;if(c.ft<c.fT)c.ft+=dt;c.lf+=(c.la-c.lf)*Math.min(1,dt*(c.la>c.lf?1.1:.7))};

 // ---------- Braço da avó ----------
 let BR=[],N0=[],num=0;
 const MOLA_=new Float64Array(NV);
 function braco(q={}){const b=pele({k:'braco',num:num++,meio:0,clava:q.clava?1:0,grosso:q.grosso||1,lado:q.lado||1,noBarco:q.noBarco||q.x===undefined?1:0,fase:rd(6.28),alvo:new Float64Array(NC),E:new Float64Array(NC),A:new Float64Array(NC),vel:new Float64Array(NC),P:new Float32Array(GH*4),B:new Float32Array(GH*4),N:new Float64Array(NV*4),de:new Float64Array(NV*3),dv:new Float64Array(NV*3),ant:new Float64Array(NV*3),novo:1,L:8,dq:0,toque:[0,0,0],ponta:[0,0,0],cruza:null,b0:[0,0,1],mar:0,fim:0,lisa:0,cabo:q.cabo||0});
  const i=typeof S=='object'?S.boat:BC.i,a=b.alvo,B=typeof B3!='undefined'?B3[i]:BC.b;b.bx=0;b.bz=0;b.x=q.x||0;b.z=q.z||0;
  a[AL]=q.alt||ALT[i];a[INC]=q.inclina===undefined?.1:q.inclina;a[DOB]=q.dobra===undefined?1.9:q.dobra;a[TOR]=q.torce||0;a[AMP]=q.onda===undefined?1:q.onda;a[SAI]=-.02;a[GZ]=q.z===undefined||!b.noBarco?.3:q.z;a[DIS]=q.dist||[1.5,1.6,1.8,2.4,3.4][i]+(b.clava?.8:0);a[DEN]=q.dentro||[.62,.7,.9,.9,.9][i]*(b.clava?1.6:1);a[COR]=q.corre===undefined?[.5,.5,.4,.3,.3][i]:q.corre;a[TK]=0;
  if(b.noBarco){const hb=B?hbf(B,cl(a[GZ],B.za,B.zf)):.7;b.bx=b.lado*(hb+a[DIS]);b.bz=a[GZ]}b.az=q.az;b.E.set(a);b.A.set(a);
  // quanto cada canal pode andar por segundo, e quão macio ele chega
  const V0=b.W=new Float64Array(NC).fill(1.6);V0[SAI]=.9;V0[PEG]=1.1;V0[TX]=V0[TY]=V0[TZ]=2.2;V0[TK]=1.2;V0[ESC]=1.1;V0[APE]=2.5;
  const eh=(o)=>{for(const[k,c]of[['alt',AL],['inclina',INC],['dobra',DOB],['torce',TOR],['onda',AMP],['dentro',DEN],['corre',COR],['dist',DIS]])if(o[k]!==undefined)a[c]=o[k]},ritmo=(c,t)=>{if(t)V0[c]=4.6/t};
  b.pose=o=>{eh(o);return b};
  b.sobe=(o={})=>{eh(o);ritmo(SAI,o.t||5);a[SAI]=1;return b};
  b.pega=(o={})=>{if(o.lado&&!(b.E[PEG]>.05))b.lado=o.lado;if(o.z!==undefined)a[GZ]=o.z;eh(o);ritmo(PEG,o.t||4.5);a[SAI]=1;a[PEG]=1;a[ESC]=0;b.vai=0;return b};
  b.aponta=p=>{if(p){a[TX]=p[0];a[TY]=p[1];a[TZ]=p[2];if(b.E[TK]<.02)for(const k of[TX,TY,TZ])b.E[k]=b.A[k]=a[k]}a[TK]=p?1:0;return b};
  b.aperta=k=>{a[APE]=k;return b};b.solta=(o={})=>{ritmo(PEG,o.t||2);a[PEG]=0;a[TK]=0;return b};b.escorrega=(o={})=>{ritmo(ESC,o.t||4);a[ESC]=1;a[TK]=0;return b};
  b.desce=(o={})=>{const t=o.t||[4,4,4.5,5.5,7][i];ritmo(SAI,t);a[TK]=0;b.vai=1;a[INC]=-.12;a[DOB]*=.5;if(a[PEG]){ritmo(PEG,t*.5);a[PEG]=0}return b};b.tira=()=>{b.fim=1};
  Object.defineProperty(b,'pega_',{get:()=>b.E[PEG]});BR.push(b);return b}
 // canais: molas sem repique. Cada um chega macio aonde a cena mandou
 function bracoPassa(b,dt){pelePassa(b,dt);const{alvo:a,E,A,vel:v,W}=b;for(let i=0;i<NC;i++){A[i]=E[i];const w=W[i],d=a[i]-E[i];v[i]+=(w*w*d-2*w*v[i])*dt;E[i]+=v[i]*dt}if(b.vai){b.mo=Math.min(1,(b.mo||0)+dt*.7);if(E[PEG]<.12||E[ESC]>.9)a[SAI]=-.05;if(E[SAI]<0&&E[PEG]<.03)b.fim=1}}// larga a borda antes de descer
 // os nós do quadro. k: entre o penúltimo e o último passo
 function bracoArruma(b,k){for(let i=0;i<NC;i++)V[i]=mi(b.A[i],b.E[i],k);const t=b.t-(1-k)*DT,O=OF(),pg=cl(V[PEG],0,1)*Math.max(sv(.45,.95,V[SAI]),sv(.6,1,V[ESC])),pe=pg*pg*(3-2*pg);// só deita na borda depois de estar alto
  if(b.noBarco){const lx=b.lado*(larg(V[GZ])+V[DIS]),lz=mi(b.bz,V[GZ],pe);V[CX]=lx*BC.c+lz*BC.s;V[CZ]=lz*BC.c-lx*BC.s}else{let x=b.x-O.x,z=b.z-O.z;if(pe>0){const lx=b.lado*(larg(V[GZ])+V[DIS]),lz=V[GZ];x=mi(x,lx*BC.c+lz*BC.s,pe);z=mi(z,lz*BC.c-lx*BC.s,pe)}V[CX]=x;V[CZ]=z}
  // inclina para o barco, a menos que a cena diga outro rumo
  V[AZ]=b.az!==undefined?b.az:Math.atan2(-V[CX],-V[CZ]);
  const N=b.N;let L=0;if(pe<1)L=solto(b,t);if(pe>0){const l2=preso(b,t);L=pe<1?mi(L,l2,pe):l2}
  const ap=V[APE],am=V[AMP];for(let i=0;i<NV;i++){const o=i*4,u=i/(NV-1);for(let c=0;c<4;c++)N[o+c]=pe>=1?NB[o+c]:pe<=0?NA[o+c]:mi(NA[o+c],NB[o+c],pe);
   // ao deitar, a ponta passa por cima antes de encostar
   if(pe>0&&pe<1)N[o+1]+=Math.sin(PI*pe)*.16*V[AL]*u*u;
   const s=N[o+3];let r=raio(b,s);
   // aperto: o músculo incha em ondas que descem até a ponta
   r*=1+ap*.09*Math.sin(t*2.2+u*11)+.02*am*Math.sin(t*1.3+u*17);N[o+3]=Math.max(r,.007);}
  // atraso: cada nó corre atrás do lugar dele, e a ponta demora mais. Preso na borda, quase nada
  const h=Math.min(b.dq,.1);b.dq=0;const de=b.de,dv=b.dv,an=b.ant,n=Math.max(1,Math.ceil(h/.012)),hh=h/n;
  for(let i=0;i<NV;i++){const u=i/(NV-1),o=i*4,q=i*3,w=5.6-2.6*u,ce=(.15+.75*u)*(1-pe*.94),z=.55;for(let c=0;c<3;c++){const p=N[o+c]+(c==0?O.x:c==2?O.z:0),d=p-an[q+c];an[q+c]=p;if(b.novo||Math.abs(d)>2.5){de[q+c]=dv[q+c]=0;continue}let x=cl(de[q+c]-d*ce,-1.2,1.2),y=dv[q+c];for(let j=0;j<n;j++){y+=(-w*w*x-2*z*w*y)*hh;x+=y*hh}de[q+c]=x;dv[q+c]=y;N[o+c]+=x}if(b.noBarco){const q=Math.max(1-sv(.1,.6,pe),sv(.7,1,V[ESC]));if(q>0)parede(N,o,b.lado,N[o+3]+(i?.22*Math.hypot(N[o]-N[o-4],N[o+1]-N[o-3],N[o+2]-N[o-2]):0),q)}}b.novo=0;
  // indo embora ele amolece: a mistura entre o braço preso e o solto deixava quina na ponta
  if(b.mo)for(let n=0;n<4;n++){for(let i=5;i<NV-1;i++)for(let c=0;c<3;c++){const o=i*4+c;N[o]+=((N[o-4]+N[o+4])*.5-N[o])*.6*b.mo}const o=(NV-1)*4;for(let c=0;c<3;c++)N[o+c]+=(2*N[o-4+c]-N[o-8+c]-N[o+c])*.35*b.mo}
  foraDoCasco(N,b);const P=b.P;for(let i=0;i<NV;i++)for(let c=0;c<4;c++)P[(i+1)*4+c]=N[i*4+c];
  b.b0[0]=Math.sin(V[AZ]);b.b0[1]=0;b.b0[2]=Math.cos(V[AZ]);eixos(P,b.B,b.b0,V[TOR]);b.L=L;b.ponta[0]=N[NV*4-4];b.ponta[1]=N[NV*4-3];b.ponta[2]=N[NV*4-2];
  // onde corta a água: dali saem a espuma do pé, as gotas e os anéis
  b.cruza=null;for(let i=NV-1;i>0;i--){const o=i*4,a=N[o+1],c=N[o-3],w=agua(N[o]+O.x,N[o+2]+O.z);if(a>w.y&&c<=w.y){const f=cl((w.y-c)/Math.max(a-c,1e-6),0,1);b.agx=mi(N[o-4],N[o],f);b.agz=mi(N[o-2],N[o+2],f);b.agr=mi(N[o-1],N[o+3],f);b.cx=(i-1+f)/(NV-1);const g=agua(b.agx+O.x,b.agz+O.z);b.agy=g.y;b.aix=g.ix;b.aiz=g.iz;b.cruza=1;break}}
  if(!b.cruza){b.agx=N[NV*4-4];b.agz=N[NV*4-2];const g=agua(b.agx+O.x,b.agz+O.z);b.agy=g.y;b.aix=g.ix;b.aiz=g.iz;b.agr=0;b.cx=2}}

 // ---------- Corpo inteiro ----------
 // Origem na cabeça, entre os olhos. +z: a ponta do manto (vai na frente quando nada); -z: os braços. Medidas da neta
 const X=0,Y=1,Z=2,H=3,P_=4,R_=5,AB=6,EN=7,ON=8,TE=9,PF=10,PA=11,FF=12,FA=13,PL=14,PU=15,G0=16,G1=17,G2=18,G3=19,CU=20,CV=21,BX=22,BY=23,NE=24;
 let NT=[];const LIM=10,OLHO=[.475,.03,.02];
 function nasce(q={}){const O=OF(),n=pele({k:'corpo',num:num++,meio:.36,esc:q.escala||1,E:new Float64Array(NE),A:new Float64Array(NE),v:[0,0,0],alvo:{abre:.04,enrola:0,onda:1,tent:.75,palpebra:1,pupila:.35},po:null,M:new Float64Array(9),MF:new Float32Array(9),pos:new Float64Array(3),L:[],WP:new Float32Array(160),ag:[0,0,0],oh:new Float32Array(4),T:0,olhar:null,fim:0,lisa:0,modo:'nada',livre:true,sac:0,aoRomper(){},aoCair(){}});
  for(let i=0;i<LIM;i++)n.L.push({P:new Float32Array(GH*4),B:new Float32Array(GH*4),b0:[0,0,0],t:i>7?1:0});const E=n.E;E[X]=q.x===undefined?O.x+40:q.x;E[Z]=q.z===undefined?O.z+40:q.z;E[Y]=-(q.fundo===undefined?20:q.fundo);E[H]=q.rumo||0;E[AB]=.04;E[ON]=1;E[TE]=.75;E[PL]=1;E[PU]=.35;n.A.set(E);
  const vai=(m,o,f)=>{n.modo=m;n.o=o;n.T=0;n.sx=n.sz=0;n.qx=n.qz=undefined;n.f=f;n.livre=false;return n};
  // onde está cada olho, no mundo. 0: o de +x (esquerdo de quem nada), 1: o outro. n.lo: o que ficou para cima em mostra()
  n.olho=l=>{const M=n.M,x=(l?-1:1)*(OLHO[0]+.07)*n.esc,y=OLHO[1]*n.esc,z=OLHO[2]*n.esc;giro(E[H],E[P_],E[R_],M);return[E[X]+M[0]*x+M[3]*y+M[6]*z,E[Y]+M[1]*x+M[4]*y+M[7]*z,E[Z]+M[2]*x+M[5]*y+M[8]*z]};
  n.pose=o=>{Object.assign(n.alvo,o);return n};n.olha=p=>{n.olhar=p;return n};n.tira=()=>{n.fim=1};
  n.nada=(o={})=>vai('nada',o,dt=>{anda(n,dt,o.rumo===undefined?E[H]:o.rumo,o.vel===undefined?1.6:o.vel,o.fundo===undefined?-E[Y]:o.fundo);n.livre=true});
  n.passa=(o={})=>{const h=o.rumo===undefined?rumoB()+.7:o.rumo,v=o.vel||1.3,f=o.fundo||5+calado(),lo=o.longe||MED.total*n.esc*.55+9,de=o.desvio||0,O=OF();poeE(n,O.x-Math.sin(h)*lo+Math.cos(h)*de,-f,O.z-Math.cos(h)*lo-Math.sin(h)*de,h,0,o.rola||0);n.alvo.abre=.05;let ux=O.x,uz=O.z,vl=0,va=0;return vai('passa',o,dt=>{const Q=OF(),dx=Q.x-E[X],dz=Q.z-E[Z],s=Math.sin(h),c=Math.cos(h),al=dx*s+dz*c,la=dx*c-dz*s+de;vl+=(cl(((Q.x-ux)*c-(Q.z-uz)*s)/dt,-3,3)-vl)*dt;va+=(cl(((Q.x-ux)*s+(Q.z-uz)*c)/dt,-1,3)-va)*dt;ux=Q.x;uz=Q.z;anda(n,dt,al>0?h+cl(Math.atan2(la,al*.6+3)+vl/(v+va),-.8,.8):h,v+va,f);if(-al>lo*1.35)n.livre=true})// o barco deriva: ela corrige o rumo até passar por baixo
 };
  n.sobe=(o={})=>{const f=o.fundo===undefined?3:o.fundo,x=o.x===undefined?E[X]:o.x,z=o.z===undefined?E[Z]:o.z,T=o.t||9,y0=o.de?-o.de:E[Y],h=E[H];poeE(n,x,y0,z,h,PI/2*.98,E[R_]);n.alvo.abre=.12;return vai('sobe',o,dt=>{const u=sv(0,1,n.T/T);junto(n,o.segue?1:0);leva(n,dt,x+n.sx,mi(y0,-f,u),z+n.sz,h+n.T*.05,PI/2*.98,E[R_],1.6);if(n.T>T)n.livre=true})};
  // um olho na flor d'água, ao lado do barco. O corpo fica deitado ao longo do casco, virado para o olho apontar para cima e para dentro
  n.mostra=(o={})=>{const l=o.lado||1,i=typeof S=='object'?S.boat:BC.i,di=o.dist||(i>3?4:2.2),f=o.fundo||1.5,z=o.z||0,rl=o.rola===undefined?1.02:o.rola,fr=o.frente||1,T=o.t||5,tmp=new Float64Array(3),M=new Float64Array(9);n.alvo.abre=.07;
   // lado do corpo que fica para cima: o olho de +x se fr*l é negativo
   const el=fr*l>0?-1:1,mira=()=>{const h=rumoB()+(fr>0?0:PI),r=el*rl,p=o.p===undefined?.1:o.p;giro(h,p,r,M);const xb=l*(larg(z)+di),e=el*OLHO[0]*n.esc,x=xb*Math.cos(rumoB())+z*Math.sin(rumoB()),zz=z*Math.cos(rumoB())-xb*Math.sin(rumoB()),O=OF();tmp[0]=O.x+x-M[0]*e;tmp[1]=agua(O.x+x,O.z+zz).y-f-M[1]*e;tmp[2]=O.z+zz-M[2]*e;n.eh=h;n.ep=p;n.er=r};n.lo=el>0?0:1;
   if(o.ja||n.E[Y]<-40){mira();poeE(n,tmp[0],tmp[1]-(o.ja?0:6),tmp[2],n.eh,n.ep,n.er)}else{mira();const g=E[H]+perto(n.eh-E[H]);n.dh=g-n.eh}
   return vai('mostra',o,dt=>{junto(n,o.ja?1:sv(0,T*.6,n.T));mira();const y=n.sumir?tmp[1]-n.sumir:tmp[1];leva(n,dt,tmp[0],y,tmp[2],n.eh+(n.dh||0),n.ep,n.er,4.6/T);if(n.T>T)n.livre=true})};
  n.leque=(o={})=>{const f=o.fundo||14,O=OF();poeE(n,O.x,-f-3*n.esc-(o.ja?0:8),O.z,E[H],-PI/2*.98,0);Object.assign(n.alvo,{abre:o.abre===undefined?1:o.abre,enrola:-.25,tent:o.tent||0,onda:1});E[TE]=n.A[TE]=o.tent||0;if(o.ja){E[AB]=1;n.A.set(E)}return vai('leque',o,dt=>{junto(n,1);const Q=OF();leva(n,dt,Q.x,-f-1.5*n.esc,Q.z,E[H]+dt*.03,-PI/2*.98,0,.7);if(n.T>(o.t||12))n.livre=true})};
  n.fica=(o={})=>{const c=k=>o[k]!==undefined,al=[c('x')?o.x:E[X],c('y')?o.y:E[Y],c('z')?o.z:E[Z],c('h')?o.h:E[H],c('p')?o.p:E[P_],c('r')?o.r:E[R_]];if(o.ja)poeE(n,...al);return vai('fica',o,dt=>{leva(n,dt,...al,4.6/(o.t||4));n.livre=true})};
  n.afunda=(o={})=>{const v=o.vel||2.2,h=E[H];return vai('afunda',o,dt=>{n.v[1]+=(-v-n.v[1])*Math.min(1,dt*.8);n.v[0]*=1-dt*.6;n.v[2]*=1-dt*.6;for(let i=0;i<3;i++)E[i]+=n.v[i]*dt;E[P_]+=(-1.2-E[P_])*Math.min(1,dt*.7);n.alvo.abre=.05;if(E[Y]<-60)n.fim=1})};
  n.salta=(o={})=>salto(n,o,vai);
  NT.push(n);return n}
 const rumoB=()=>fp()?FP.st.yaw:BC.h,calado=()=>[.25,.3,.5,1.1,2.4][typeof S=='object'?S.boat:BC.i]||.3,perto=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const poeE=(n,x,y,z,h,p,r)=>{const E=n.E;E[X]=x;E[Y]=y;E[Z]=z;E[H]=h;E[P_]=p;E[R_]=r;n.v[0]=n.v[1]=n.v[2]=0;n.w=[0,0,0];n.A.set(E)};
 // mola sem repique até um lugar e uma postura. w: pressa
 // o barco deriva; quem está ao lado ou embaixo dele nada junto (senão ficaria sempre alguns metros para trás). m: 0 a 1
 function junto(n,m){const Q=OF(),dx=Q.x-(n.qx===undefined?Q.x:n.qx),dz=Q.z-(n.qz===undefined?Q.z:n.qz);n.qx=Q.x;n.qz=Q.z;if(Math.abs(dx)+Math.abs(dz)>.5||!m)return;n.sx+=dx*m;n.sz+=dz*m;n.E[X]+=dx*m;n.E[Z]+=dz*m}
 function leva(n,dt,x,y,z,h,p,r,w){const E=n.E,v=n.v,q=n.w||(n.w=[0,0,0]);const f=(i,a,k,o)=>{o[k]+=(w*w*(a-E[i])-2*w*o[k])*dt;E[i]+=o[k]*dt};f(X,x,0,v);f(Y,y,1,v);f(Z,z,2,v);f(H,h,0,q);f(P_,p,1,q);f(R_,r,2,q)}
 // nado: vai para a frente, com o jato empurrando de tempos em tempos
 function anda(n,dt,h,vel,fundo){const E=n.E,j=.72+.56*Math.max(0,Math.sin(E[PF]))**2,dh=perto(h-E[H]);E[H]+=cl(dh,-.5,.5)*dt*.7;const al=cl((-fundo-E[Y])*.12,-.5,.5);E[P_]+=(al-E[P_])*Math.min(1,dt*1.1);E[R_]+=(-(dh)*.3+((n.o||{}).rola||0)-E[R_])*Math.min(1,dt);const v=vel*j*Math.cos(E[P_]),s=Math.sin(E[H]),c=Math.cos(E[H]);n.v[0]=s*v;n.v[1]=Math.sin(E[P_])*vel*j;n.v[2]=c*v;for(let i=0;i<3;i++)E[i]+=n.v[i]*dt}
 // ---- Salto: 14,1 m/s a 60 graus (ajuste do jogo; lula pequena medida chega a 11,2), só gravidade no ar, e o corpo gira junto com a curva
 function salto(n,o,vai){const E=n.E,O=OF(),v0=o.v||14.1,an=(o.ang||60)*PI/180,h=o.rumo===undefined?rumoB():o.rumo,x=o.x===undefined?O.x+34:o.x,z=o.z===undefined?O.z:o.z,s=Math.sin(h),c=Math.cos(h),up=v0*Math.sin(an),fr=v0*Math.cos(an),D=11*Math.sqrt(n.esc);let fase=0;
  // o nariz (ponta do manto) rompe em x,z. Antes, uma corrida de D metros em linha reta
  const nz=MED.manto*n.esc+.5*n.esc,X0=x-s*nz*Math.cos(an),Z0=z-c*nz*Math.cos(an),Y0=-nz*Math.sin(an);let q=-1;poeE(n,X0-s*D*Math.cos(an),Y0-D*Math.sin(an),Z0-c*D*Math.cos(an),h,an,0);Object.assign(n.alvo,{abre:.03,enrola:0,tent:.02,onda:.35});E[AB]=.03;E[TE]=.02;n.A.set(E);n.giro=o.giro===undefined?rd(.7,1.2)*(rd()<.5?-1:1):o.giro;
  return vai('salto',o,dt=>{if(fase==0){// arranca do fundo: a velocidade cresce até a da saída
    const d=(E[Y]-Y0)/Math.sin(an),u=cl(1+d/D,0,1),v=v0*mi(.25,1,Math.sqrt(u));n.v=[s*v*Math.cos(an),v*Math.sin(an),c*v*Math.cos(an)];for(let i=0;i<3;i++)E[i]+=n.v[i]*dt;E[PA]=1;if(E[Y]>=Y0){fase=1;n.v=[s*fr,up,c*fr];n.ar=0;n.aoRomper(n);estoura(n,x,z,h,1)}}
   else if(fase==1){n.ar+=dt;n.v[1]-=9.81*dt;for(let i=0;i<3;i++)E[i]+=n.v[i]*dt;const ap=Math.atan2(n.v[1],fr),vp=perto(ap-E[P_]);E[P_]+=vp*Math.min(1,dt*2.6);E[R_]+=n.giro*dt;n.alvo.abre=mi(.03,.34,sv(.15,1,n.ar));n.alvo.enrola=-.2;
    if(E[Y]<agua(E[X],E[Z]).y-.2&&n.v[1]<0){fase=2;n.ac=0;const f=Math.min(1,n.esc);n.aoCair(n,f);estoura(n,E[X],E[Z],h,2)}}
   else{n.ac+=dt;const k=Math.exp(-dt*1.9);n.v[0]*=k;n.v[2]*=k;n.v[1]=n.v[1]*Math.exp(-dt*2.4)-dt*1.1;for(let i=0;i<3;i++)E[i]+=n.v[i]*dt;E[P_]+=(-.9-E[P_])*Math.min(1,dt*.9);n.alvo.abre=.12;if(n.ac>3)n.livre=true;if(E[Y]<-50)n.fim=1}})}
 // água que ela arranca ao sair (1) e ao cair (2)
 function estoura(n,x,z,h,f){const F=typeof BICHOS!='undefined'&&BICHOS._&&BICHOS._.fer;if(!F||!fp()||n.lisa)return;const e=n.esc;if(f==1){F.pancada(x,z,h,3.2*e,1.1*e,8.5*Math.sqrt(e),.55);for(let i=0;i<70;i++){const a=rd(6.283),r=rd(.9)*e,u=rd(3,11)*Math.sqrt(e);F.gota(i%4?0:2,x+Math.sin(a)*r,.1,z+Math.cos(a)*r,n.v[0]*rd(.1,.7)+rd(-1.4,1.4),u,n.v[2]*rd(.1,.7)+rd(-1.4,1.4),rd(1,2.6),.12,rd(.2,.6))}}
  else{F.pancada(x,z,h,8.5*e,1.8*e,9.4*Math.sqrt(e),1);for(let i=0;i<46;i++){const a=rd(6.283),r=rd(1.6)*e;F.gota(1,x+Math.sin(a)*r,.3,z+Math.cos(a)*r,Math.sin(a)*rd(2),rd(5,12.5),Math.cos(a)*rd(2),rd(1.6,3.2),.5,rd(1.6,3.4))}}}
 function corpoPassa(n,dt){pelePassa(n,dt);n.A.set(n.E);n.T+=dt;const E=n.E,a=n.alvo,e=Math.max(1,Math.sqrt(n.esc)),ve=Math.hypot(...n.v);if(n.f)n.f(dt);
  const vai=(i,x,w)=>{E[i]+=(x-E[i])*Math.min(1,dt*w/e)};vai(AB,a.abre,n.modo=='salto'?3.2:.9);vai(EN,a.enrola,.9);vai(ON,a.onda,1);vai(TE,a.tent,n.modo=='salto'?6:.6);vai(PL,a.palpebra,n.pr||2.4);vai(PU,a.pupila,2.2);
  // pulso do manto (3,2 s na neta) e a onda das nadadeiras, mais depressa quando ela anda
  E[PF]+=dt*2*PI/3.2/e*(n.modo=='salto'?1.4:1);E[PA]+=((n.modo=='salto'?.4:.45+.25*Math.min(1,ve/2))-E[PA])*Math.min(1,dt*2);E[FF]+=dt*(1.5+1.1*Math.min(ve,3))/e;vai(FA,n.modo=='salto'?.25:1,1.5);
  // os braços e o manto ficam para trás quando ela vira ou anda de lado
  const H0=(E[H]-n.A[H])/dt,Pp=(E[P_]-n.A[P_])/dt;vai(CU,cl(-H0*.05,-.05,.05),1.5);vai(CV,cl(-Pp*.05,-.05,.05),1.5);giro(E[H],E[P_],E[R_],n.M);const M=n.M,v=n.v,vx=v[0]*M[0]+v[1]*M[1]+v[2]*M[2],vy=v[0]*M[3]+v[1]*M[4]+v[2]*M[5];vai(BX,cl(-vx*.12+H0*.9,-.7,.7),1.2);vai(BY,cl(-vy*.12+Pp*.9,-.7,.7),1.2);
  // os olhos: vão em saltinhos até o que ela segue, como olho de verdade, e a pupila abre no escuro
  n.sac-=dt;if(n.sac<0){n.sac=rd(.25,1.3);n.ox=rd(-.05,.05);n.oy=rd(-.04,.04)}const al=n.olhar=='voce'?voce():n.olhar;for(let l=0;l<2;l++){let gx=n.ox||0,gy=n.oy||0;if(al){const w=n.olho(l),dx=al[0]-w[0],dy=al[1]-w[1],dz=al[2]-w[2],D=Math.hypot(dx,dy,dz)||1;gx+=(dx*M[6]+dy*M[7]+dz*M[8])/D;gy+=(dx*M[3]+dy*M[4]+dz*M[5])/D}const q=Math.hypot(gx,gy);if(q>.8){gx*=.8/q;gy*=.8/q}const i=G0+l*2;E[i]+=(gx-E[i])*Math.min(1,dt*9);E[i+1]+=(gy-E[i+1])*Math.min(1,dt*9)}}
 const VC=[0,0,0],voce=()=>{if(!fp())return null;const e=FP.campo.olho;VC[0]=e[0]+OFF.x;VC[1]=e[1];VC[2]=e[2]+OFF.z;return VC};
 // braços e tentáculos do corpo: cada um é uma linha de comprimento certo, que só muda de ângulo. abre: 0 fechados atrás do corpo, 1 abertos como flor. enrola: + ponta para fora, - para a boca
 const PHI=[];for(let i=0;i<8;i++)PHI.push((i+.5)/8*2*PI);PHI.push(1.95,2*PI-1.95);
 const comp=i=>i>7?MED.tentaculo:mi(MED.bracos[0],MED.bracos[1],.5-.5*Math.cos(PHI[i]));
 function membros(n,E,t){const M=n.M,p=n.pos,e=n.esc,ab=E[AB],en=E[EN],on=E[ON]*(1+.3*ab),w=1/Math.max(1,Math.sqrt(e));for(let i=0;i<LIM;i++){const q=n.L[i],te=q.t,f=PHI[i],sx=Math.sin(f),cy=Math.cos(f),L=te?mi(3.6,comp(i),cl(E[TE],0,1)):comp(i),d=L/(NV-1),F=i*1.93+.4;let x=sx*(te?.23:.285),y=cy*(te?.23:.27),z=-.62;const P=q.P;
   for(let j=0;j<NV;j++){const u=j/(NV-1),o=(j+1)*4;P[o]=x;P[o+1]=y;P[o+2]=z;
    // grossura: braço 22 cm na base e 2 na ponta; tentáculo 7 cm e a clava de 26
    if(te){const c=cl(1-(1-u)*L/MED.clava[0],0,1);P[o+3]=.036+.1*Math.sin(PI*Math.pow(c,.8))*(c>0?1:0)*(u<1?1:.3)}else P[o+3]=.012+.1*Math.pow(1-u,.82);
    const k=te?sv(.1,.9,u)*.25*ab:0,A=ab*1.42*sv(-.05,.34,u)*(te?.55:1)-ab*.28*u+en*u*u*2.6*(te?.25:1)+on*(.05+.16*u)*Math.sin(t*w*1.5-u*3.4+F)*u+on*.24*sv(.6,1,u)*Math.sin(t*w*3.1-u*5+F*1.7)*(te?.4:1),S1=on*(.07+.13*u)*u*Math.sin(t*w*.94-u*3+F*2.1)+k*.6*Math.sin(F),s=Math.sin(A),c=Math.cos(A);
    let dx=sx*s+cy*Math.sin(S1)+E[BX]*u*.8,dy=cy*s-sx*Math.sin(S1)+E[BY]*u*.8,dz=-c;const l=d/Math.hypot(dx,dy,dz);x+=dx*l;y+=dy*l;z+=dz*l}
   // para o mundo (a partir do barco)
   for(let j=1;j<=NV;j++){const o=j*4,a=P[o]*e,b=P[o+1]*e,c=P[o+2]*e;P[o]=M[0]*a+M[3]*b+M[6]*c+p[0];P[o+1]=M[1]*a+M[4]*b+M[7]*c+p[1];P[o+2]=M[2]*a+M[5]*b+M[8]*c+p[2];P[o+3]*=e}
   q.b0[0]=-(M[0]*sx+M[3]*cy);q.b0[1]=-(M[1]*sx+M[4]*cy);q.b0[2]=-(M[2]*sx+M[5]*cy);eixos(P,q.B,q.b0,te?.6:0);
   // o véu une os braços até 35% do comprimento
   if(!te)for(let j=0;j<5;j++){const g=j/4*.35*(NV-1),a=Math.floor(g),h=g-a,o=(a+1)*4,k=(i*5+j)*4;for(let c=0;c<4;c++)n.WP[k+c]=mi(P[o+c],P[o+4+c],h)}}}
 const EV=new Float64Array(NE);
 function corpoArruma(n,k){for(let i=0;i<NE;i++)EV[i]=mi(n.A[i],n.E[i],k);const O=OF(),t=n.t-(1-k)*DT;giro(EV[H],EV[P_],EV[R_],n.M);for(let i=0;i<9;i++)n.MF[i]=n.M[i];n.pos[0]=EV[X]-O.x;n.pos[1]=EV[Y];n.pos[2]=EV[Z]-O.z;membros(n,EV,t);const g=agua(EV[X],EV[Z]);n.ag[0]=g.y;n.ag[1]=g.ix;n.ag[2]=g.iz;
  const c=Math.max(0,Math.sin(EV[PF])),q=n.mo||(n.mo=new Float32Array(4)),u=n.co||(n.co=new Float32Array(4)),r=n.oh;q[0]=EV[PA]*(c*c*.9-.25);q[1]=EV[FF];q[2]=EV[FA]*.26;q[3]=0;u[0]=EV[CU];u[1]=EV[CV];u[2]=EV[PL];u[3]=EV[PU];r[0]=EV[G0];r[1]=EV[G1];r[2]=EV[G2];r[3]=EV[G3]}

 // ---------- Malhas ----------
 // vértice: p (3), n (3), a (4: ao longo, tipo, parte ou medida, extra), q (2 da pele). Tipos: 0 pele do corpo, 1 pele do braço, 2 ventosa, 3 gancho e bico, 4 olho, 5 véu, 6 cabo, 7 dentro do manto
 const saco=()=>({v:[],I:[],n:0}),pt=(o,p,n,a,q)=>{const l=Math.hypot(...n)||1;o.v.push(p[0],p[1],p[2],n[0]/l,n[1]/l,n[2]/l,a[0],a[1],a[2]||0,a[3]||0,q[0],q[1]);return o.n++};
 // uma volta da pele do braço são 8 fileiras de ventosas. DV: de uma fileira à outra
 const FIL=72,DV=1/FIL,uvB=(v,a)=>[.5+a/(2*PI),v*FIL/8];
 // braço reto: x e y na seção (em raios; +y é o lado das ventosas), z ao longo (em raios). A curva vem no vértice.
 // an, la: anéis e lados. ve: [de, até, lados] ventosas em relevo; di: [de, até, de quantas em quantas] ventosas em disco; ga: [de, até, quantos] ganchos
 // Os anéis se juntam para o lado da ponta, onde o braço dobra
 function malhaBraco({an=16,la=6,ve,di,ga,gf=1}){const o=saco();for(let j=0;j<=an;j++){const x=j/an,v=x+.12*Math.sin(PI*x);for(let i=0;i<=la;i++){const a=(i/la-.5)*2*PI,s=Math.sin(a),c=Math.cos(a);pt(o,[s,c>0?c*.8:c*1.06,0],[s,c>0?c*1.2:c,0],[v,1,0,0],uvB(v,a))}}
  for(let j=0;j<an;j++)for(let i=0;i<la;i++){const a=j*(la+1)+i,b=a+1,c=a+la+1,d=c+1;o.I.push(a,b,c,b,d,c)}
  // ventosas: duas fileiras, em zigue-zague
  const cada=(de,ate,p,f)=>{for(let k=Math.ceil(de*FIL);k<ate*FIL;k+=p)for(const l of[-1,1])f((k+(l>0?.75:.25)*p)*DV,l)};
  if(ve)cada(ve[0],ve[1],1,(v,l)=>{const n=ve[2],cx=l*.45,cy=.63,ox=l*.3,oy=.954,ex=oy,ey=-ox,y0=o.n;for(const[r,h,g,k]of[[.36,-.1,.9,1],[.31,.17,.5,.86]])for(let i=0;i<n;i++){const a=i/n*2*PI,c=Math.cos(a)*r,s=Math.sin(a)*r;pt(o,[cx+ex*c+ox*h,cy+ey*c+oy*h,s],[ex*c*g/r+ox*(1-g),ey*c*g/r+oy*(1-g),s*g/r],[v,2,k,v],[Math.cos(a)*k,Math.sin(a)*k])}const m=pt(o,[cx-ox*.04,cy-oy*.04,0],[ox,oy,0],[v,2,0,v],[0,0]);for(let i=0;i<n;i++){const a=y0+i,b=y0+(i+1)%n;o.I.push(a,b,a+n,b,b+n,a+n,a+n,b+n,m)}});
  if(di)cada(di[0],di[1],di[2],(v,l)=>{const cx=l*.45,cy=.63,ox=l*.3,oy=.954,ex=oy,ey=-ox,h=.12,r=.36*(di[2]>1?1.25:1),y=[];for(const[c,s]of[[-1,-1],[1,-1],[1,1],[-1,1]])y.push(pt(o,[cx+ex*c*r+ox*h,cy+ey*c*r+oy*h,s*r],[ox,oy,0],[v,2,1.5,v],[c,s]));o.I.push(y[0],y[1],y[2],y[0],y[2],y[3])});
  // ganchos entre as fileiras: curvos, com a ponta virada para a raiz do braço
  if(ga)for(let k=0;k<ga[2];k++){const v=mi(ga[0],ga[1],(k+.5)/ga[2]),l=k%2?.12:-.12,y0=o.n,R=[[.15,.74,0],[.09,1.02,-.05]];if(gf<1)R.pop();const N=3;for(const[r,y,z]of R)for(let i=0;i<N;i++){const a=i/N*2*PI;pt(o,[l+Math.sin(a)*r,y,z+Math.cos(a)*r],[Math.sin(a),.2,Math.cos(a)],[v,3,y-.7,v],[.5,.5])}const m=pt(o,[l*.7,1.2,-.34],[0,.6,-1],[v,3,.5,v],[.5,.5]);for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const a=y0+j*N+i,b=y0+j*N+(i+1)%N;o.I.push(a,b,a+N,b,b+N,a+N)}const u=y0+(R.length-1)*N;for(let i=0;i<N;i++)o.I.push(u+i,u+(i+1)%N,m)}
  return o}
 // pedaço de cabo antigo já engolido pela pele: uma volta torta em torno do braço
 function malhaCabo(n=14){const o=saco(),m=4;for(let i=0;i<=n;i++){const a=i/n*2*PI*1.12-.3,s=Math.sin(a),c=Math.cos(a),z=(i/n-.5)*.7,r=1.02+(i<2||i>n-2?-.12:.05*Math.sin(i*2.3));for(let j=0;j<m;j++){const b=j/m*2*PI,h=Math.cos(b)*.1,k=Math.sin(b)*.1;pt(o,[s*(r+h),(c>0?c*.8:c*1.06)*(r+h),z+k],[s*Math.cos(b),c*Math.cos(b),Math.sin(b)],[.62,6,j/m,.62],[i*.5,j/m])}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;o.I.push(a,b,a+m,b,b+m,a+m)}return o}
 // corpo: manto, boca do manto, cabeça, nadadeiras, funil, bico e olhos. [z, meia largura, meia altura]
 const PERF=[[4.98,.012,.012],[4.88,.1,.09],[4.6,.24,.21],[4.15,.375,.33],[3.55,.5,.45],[2.85,.6,.55],[2.1,.67,.62],[1.35,.7,.66],[.82,.7,.67],[.55,.685,.665]],CAB=[[.62,.5,.5],[.42,.46,.44],[.2,.465,.425],[0,.47,.43],[-.22,.46,.43],[-.45,.42,.42],[-.66,.4,.4]];
 const lZ=z=>cl((4.98-z)/(4.98+.66)*.4,0,.4);
 // pele: 256 x 256. Linhas 0 a 175: a volta do corpo, a partir do dorso. O manto leva 150 colunas e a cabeça 106. Linhas 176 a 255: as nadadeiras
 const PW=256,CP=176,uvC=(z,a)=>[(z>.55?(4.98-z)/4.43*148+1:151+(.62-z)/1.28*103)/PW,(cl(a/(2*PI),0,1)*(CP-2)+1)/PW];
 function malhaCorpo(nv){const o=saco(),la=[14,10,6][nv],pega=(L,k)=>L.filter((_,i)=>nv<2||i%2==0||i==L.length-1);
  const loft=(L,tp,pa)=>{const y0=o.n,m=L.length;for(let j=0;j<m;j++)for(let i=0;i<=la;i++){const a=i/la*2*PI,s=Math.sin(a),c=Math.cos(a),[z,x,y]=L[j],A=L[Math.max(0,j-1)],B=L[Math.min(m-1,j+1)],dz=(A[1]-B[1])/((A[0]-B[0])||1);
    // quilha no dorso do manto e barriga mais chata
    let px=s*x,py=c*(c>0?y*1.03:y*.95);if(pa==2&&Math.abs(s)>.6)px*=1+.16*Math.exp(-(((z-.02)/.3)**2))*sv(.6,1,Math.abs(s));pt(o,[px,py,z],[s*y,c*x,-dz*Math.min(x,y)*1.4+(j==0&&tp==0&&pa==0?.5:0)],[lZ(z),tp,pa,0],uvC(z,a))}
   for(let j=0;j<m-1;j++)for(let i=0;i<la;i++){const a=y0+j*(la+1)+i,b=a+1,c=a+la+1,d=c+1;o.I.push(a,b,c,b,d,c)}};
  loft(pega(PERF),0,0);loft([[.55,.685,.665],[.72,.56,.54],[.7,.47,.46]],7,0);loft(pega(CAB),0,2);
  // nadadeiras em coração, no último terço do manto
  const nz=[7,5,3][nv],nx=[4,3,2][nv];for(const l of[-1,1]){const y0=o.n;for(let j=0;j<=nz;j++){const v=j/nz,z=mi(4.93,2.83,v),e=1.25*Math.pow(Math.sin(PI*Math.pow(mi(.03,1,v),.72)),.8)*(1-.12*v),F=Math.max(perfil(z)*.72,.02);for(let i=0;i<=nx;i++){const u=i/nx,x=mi(F,Math.max(e,F+.02),u),dz=u*.42*(v-.32);pt(o,[l*x,.1*(1-u)*(1-u)+.04,z-dz],[l*.12,1,0],[lZ(z),0,1,u],[(1.5+(4.93-z)/2.1*150)/PW,(CP+2+u*(PW-CP-4))/PW])}}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=y0+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;o.I.push(a,b,c,b,d,c)}}
  // funil
  {const L=[[.72,.13,-.5],[.3,.15,-.52],[.06,.12,-.56]],y0=o.n,m=[8,6,4][nv];for(const[z,r,y]of L)for(let i=0;i<m;i++){const a=i/m*2*PI;pt(o,[Math.sin(a)*r*1.15,y+Math.cos(a)*r,z],[Math.sin(a),Math.cos(a),-.2],[lZ(z),0,3,0],uvC(.3,2.6+a*.08))}for(let j=0;j<2;j++)for(let i=0;i<m;i++){const a=y0+j*m+i,b=y0+j*m+(i+1)%m;o.I.push(a,b,a+m,b,b+m,a+m)}}
  // bico: duas cunhas no meio dos braços
  if(nv<2)for(const l of[1,-1]){const y0=o.n;for(let i=0;i<4;i++){const a=i/4*2*PI+.78;pt(o,[Math.sin(a)*.075,l*.035+Math.cos(a)*.055,-.62],[Math.sin(a),Math.cos(a),-.3],[.4,3,.2,0],[.5,.5])}const m=pt(o,[0,l*.015-(l>0?.045:0),-.81-(l>0?.02:0)],[0,l,-1],[.4,3,.5,0],[.5,.5]);for(let i=0;i<4;i++)o.I.push(y0+i,y0+(i+1)%4,m)}
  // olhos: a pele se levanta em volta e o globo aparece no meio. q: lugar no disco, de -1 a 1
  const ne=[14,10,6][nv];for(const l of[-1,1]){const y0=o.n,c=[l*.44,OLHO[1],OLHO[2]],R=nv==2?[[.3,.02,1],[0,.13,0]]:[[.34,-.03,1.36],[.27,.075,1.08],[.2,.1,.8],[.1,.135,.4],[0,.15,0]];R.forEach(([r,h,u],j)=>{for(let i=0;i<(r?ne:1);i++){const a=i/ne*2*PI,s=Math.sin(a),k=Math.cos(a);pt(o,[c[0]+l*h,c[1]+k*r,c[2]+s*r],[l*(j==0?.5:1),k*(r*2.6),s*(r*2.6)],[.36,4,l>0?0:1,0],[s*u,k*u])}});for(let j=0;j<R.length-1;j++){const f=j==R.length-2;for(let i=0;i<ne;i++){const a=y0+j*ne+i,b=y0+j*ne+(i+1)%ne;if(f)o.I.push(a,b,y0+(j+1)*ne);else o.I.push(a,b,a+ne,b,b+ne,a+ne)}}}
  return o}
 const perfil=z=>{for(let i=0;i<PERF.length-1;i++)if(z<=PERF[i][0]&&z>=PERF[i+1][0])return mi(PERF[i+1][1],PERF[i][1],(z-PERF[i+1][0])/(PERF[i][0]-PERF[i+1][0]));return 0};
 // véu: p = braço, quanto do vão, quanto do comprimento
 function malhaVeu(nx,nl){const o=saco();for(let i=0;i<8;i++){const y0=o.n;for(let j=0;j<=nl;j++)for(let k=0;k<=nx;k++)pt(o,[i,k/nx,j/nl],[0,1,0],[.4+.2*j/nl,5,0,k/nx],[(i+k/nx)/8,j/nl*.6]);for(let j=0;j<nl;j++)for(let k=0;k<nx;k++){const a=y0+j*(nx+1)+k,b=a+1,c=a+nx+1,d=c+1;o.I.push(a,b,c,b,d,c)}}return o}
 // níveis. p: perto na imagem completa; o resto obedece ao roteiro (corpo até 1.500 triângulos, braço até 260)
 const FORMA={
  bracoP:()=>malhaBraco({an:34,la:9,ve:[.18,.97,6],ga:[.38,.8,13]}),braco:()=>malhaBraco({an:16,la:5,di:[.4,.97,2],ga:[.44,.76,5],gf:.5}),bracoL:()=>malhaBraco({an:10,la:4}),
  clavaP:()=>malhaBraco({an:34,la:8,ve:[.72,.99,6],ga:[.78,.95,10]}),clava:()=>malhaBraco({an:17,la:5,di:[.76,.99,1],ga:[.8,.94,4],gf:.5}),
  finoP:()=>malhaBraco({an:18,la:7,di:[.03,.86,1]}),fino:()=>malhaBraco({an:7,la:5}),finoL:()=>malhaBraco({an:6,la:3}),tentP:()=>malhaBraco({an:24,la:6,di:[.84,.99,1],ga:[.86,.96,6]}),tent:()=>malhaBraco({an:10,la:5}),
  corpoP:()=>malhaCorpo(0),corpo:()=>malhaCorpo(1),corpoL:()=>malhaCorpo(2),veuP:()=>malhaVeu(4,5),veu:()=>malhaVeu(2,3),cabo:()=>malhaCabo()};
 // quantos triângulos por peça e no bicho inteiro. perto: o nível só da imagem completa
 const conta=()=>{const T=k=>FORMA[k]().I.length/3,o={};for(const k in FORMA)o[k]=T(k);o.corpoInteiro=o.corpo+o.veu+8*o.fino+2*o.tent;o.corpoInteiroPerto=o.corpoP+o.veuP+8*o.finoP+2*o.tentP;o.corpoInteiroLonge=o.corpoL+8*o.finoL+2*o.finoL;return o};

 // ---------- Pele ----------
 // Um desenho só para cada parte, em pontos grandes. r: tom, g: a ordem em que cada ponto troca de cor, b: onde há luz, a: 255 pele, 170 cicatriz e ventosa, 85 craca, 0 escuro
 const sorteio=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 // ruído macio de nx por ny células em w por h pontos, sem emenda
 const ruido=(w,h,nx,ny,R)=>{const c=Float32Array.from({length:nx*ny},R);return(x,y)=>{x=((x/w*nx)%nx+nx)%nx;y=((y/h*ny)%ny+ny)%ny;const i=x|0,j=y|0,u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),I=(i+1)%nx,J=(j+1)%ny;return mi(mi(c[j*nx+i],c[j*nx+I],a),mi(c[J*nx+i],c[J*nx+I],a),b)}};
 const tela=(w,h)=>{const D=new Uint8Array(w*h*4),o={D,w,h,bota(x,y,r,g,b,a){x=((x|0)%w+w)%w;y=((y|0)%h+h)%h;const i=(y*w+x)*4;if(r!==undefined)D[i]=cl(r,0,1)*255;if(g!==undefined)D[i+1]=cl(g,0,1)*255;if(b!==undefined)D[i+2]=Math.max(D[i+2],cl(b,0,1)*255);if(a!==undefined)D[i+3]=a},
  // marca antiga de ventosa: um anel claro, falhado
  anel(x,y,rx,ry,R,f=.8){for(let i=0;i<64;i++){const a=i/64*2*PI;if(R()<f)o.bota(x+Math.sin(a)*rx,y+Math.cos(a)*ry,.62+R()*.3,undefined,undefined,170)}},
  luz(x,y,r,f=1){for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const d=Math.hypot(i,j);o.bota(x+i,y+j,undefined,undefined,d<=r*.6+.2?f:d<=r+.6?f*.34:0)}},
  craca(x,y,r){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j)/r;if(d<=1)o.bota(x+i,y+j,d<.34?0:.45+.5*(1-d)+(i<0?.12:-.1),undefined,undefined,d<.34?0:85)}}};return o};
 const EYEX=199,EYEY=[45,131];
 function peleCorpo(){const R=sorteio(417),w=PW,h=PW,T=tela(w,h),n1=ruido(w,h,9,11,R),n2=ruido(w,h,30,34,R),fi=ruido(w,h,10,90,R),bl=ruido(w,h,22,26,R),fr=ruido(w,h,70,8,R);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r;if(y<CP){const c=Math.cos(y/(CP-2)*2*PI);
    // dorso escuro, barriga clara, fibras ao longo do corpo
    r=.47-.24*c+(n1(x,y)-.5)*.42+(n2(x,y)-.5)*.2+(fi(x,y)-.5)*.2;if(x>148&&x<152)r*=.45;if(x>=152)r+=.04}
   else{const u=(y-CP)/(h-CP);r=.34+.3*u*u+(fr(x,y)-.5)*.34+(n1(x,y)-.5)*.3;if(u>.93)r+=.12}
   T.bota(x,y,r,mi(bl(x,y),R(),.36),0,255)}
  // pintas (cromatóforos)
  for(let i=0;i<3400;i++){const x=R()*w,y=R()*h,k=R()<.2;const v=.05+R()*.2;for(const[a,b]of k?[[0,0],[1,0],[0,1],[1,1]]:[[0,0]])T.bota(x+a,y+b,v,R()*.35)}
  // arranhões antigos: três ou quatro riscos claros lado a lado, sempre no manto
  for(let k=0;k<9;k++){const x0=8+R()*105,y0=R()*CP,L=16+R()*36,d=(R()-.5)*.9,n=2+(R()*3|0),e=3+R()*2;for(let j=0;j<n;j++)for(let i=j*3;i<L-j*2;i++)if(R()<.86){const y=y0+i*d+j*e+Math.sin(i*.17+k)*1.3;if(y>0&&y<CP)T.bota(x0+i,y,.55+R()*.4,undefined,undefined,170)}}
  // marcas de ventosa de outras brigas, em fila
  for(let k=0;k<7;k++){let x=12+R()*110,y=R()*CP,a=R()*6.28,r=3+R()*3.4;for(let i=0;i<3+R()*4;i++){if(y>5&&y<CP-6&&x<144)T.anel(x,y,r,r*.9,R,.72);x+=Math.cos(a)*r*2.5;y+=Math.sin(a)*r*2.5;r*=.93;a+=(R()-.5)*.5}}
  // luzes: seis linhas ao longo do manto, a borda da boca do manto, em volta dos olhos e a beirada da nadadeira
  for(let k=0;k<6;k++){const y=(k+.5)/6*(CP-2)+1;for(let x=6;x<146;x+=7)T.luz(x,y+Math.sin(x*.09+k)*3,1+(k%2))}for(let y=3;y<CP-3;y+=6)T.luz(143,y,1);for(const y of EYEY)for(let i=0;i<13;i++){const a=(i+.5)/13*2*PI;T.luz(EYEX+Math.sin(a)*30,y+Math.cos(a)*24,1)}for(let x=6;x<146;x+=6)T.luz(x,h-9,1);for(let x=156;x<252;x+=8)for(let k=0;k<4;k++)T.luz(x,22+k*44,1);
  // cracas perto do olho e no alto da cabeça
  for(const y of EYEY)for(let i=0;i<9;i++){const a=(y<88?2.4:.7)+R()*1.5,d=1.16+R()*.42;T.craca(EYEX+Math.cos(a)*27*d,y-Math.sin(a)*(y<88?1:-1)*21*d*(R()<.5?1:.8),2+(R()*2.6|0))}for(let i=0;i<7;i++)T.craca(158+R()*22,R()<.5?R()*12+3:CP-3-R()*12,2+(R()*2|0));
  return T.D}
 const BW=128;
 function peleBraco(){const R=sorteio(93),w=BW,h=BW,T=tela(w,h),n1=ruido(w,h,7,7,R),n2=ruido(w,h,24,26,R),bl=ruido(w,h,13,15,R),ru=ruido(w,h,9,44,R);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=Math.abs(x+.5-64)/64;// o: 0 no meio das ventosas, 1 nas costas
   // por dentro a pele é clara e rosada; nas costas é escura e enrugada
   let r=.62-.4*sv(.16,.46,o)+(n1(x,y)-.5)*.34+(n2(x,y)-.5)*.2+(ru(x,y)-.5)*.42*sv(.3,.7,o);if(o>.2&&o<.235)r+=.22;if(o>.235&&o<.27)r-=.2;T.bota(x,y,r,mi(bl(x,y),R(),.34),0,255)}
  for(let i=0;i<1100;i++){const x=R()*w,o=Math.abs(x-64)/64;if(o<.2&&R()<.7)continue;const k=R()<.26,v=.04+R()*.2,y=R()*h;for(const[a,b]of k?[[0,0],[1,0],[0,1],[1,1]]:[[0,0]])T.bota(x+a,y+b,v,R()*.35)}
  // verrugas claras nas costas, com sombra embaixo
  for(let i=0;i<70;i++){const x=(R()<.5?R()*38:128-R()*38),y=R()*h;T.bota(x,y,.82);T.bota(x+1,y,.7);T.bota(x,y+1,.1);T.bota(x+1,y+1,.08)}
  for(let i=0;i<4;i++)T.anel((R()*30+112)%128,R()*h,5,4.4,R,.6);
  for(let k=0;k<3;k++){const x0=100+R()*50,y0=R()*h;for(let j=0;j<3;j++)for(let i=0;i<15;i++)if(R()<.8)T.bota(x0+i*.8+j*4,y0+i,.6+R()*.3,undefined,undefined,170)}
  // ventosas: beira clara e serrilhada, fundo escuro. Uma luz em cada fundo e um halo na beira
  for(let r=0;r<8;r++)for(const l of[-1,1]){const cx=64+l*9.5,cy=(r+(l>0?.75:.25))*16;for(let j=-8;j<=8;j++)for(let i=-9;i<=9;i++){const d=Math.hypot(i/7.6,j/6.4);if(d>1.12)continue;const a=Math.atan2(j,i);if(d>1)T.bota(cx+i,cy+j,.12);else if(d>.62)T.bota(cx+i,cy+j,.66+(j<0?.24:-.06)+(d>.84&&((a*5+20|0)%2)?-.25:0),undefined,.3,170);else if(d>.5)T.bota(cx+i,cy+j,.2,undefined,.3,170);else T.bota(cx+i,cy+j,.1+.5*(j>1?d:0),undefined,d<.3?1:.5,0)}}
  // e pontos de luz nas costas, para o braço também acender de longe
  for(let r=0;r<8;r++)for(const x of[10,34,94,118])T.luz(x+(r%2)*3,r*16+(x%7)+4,1,.9);
  return T.D}

 // ---------- Shaders: os mesmos nas duas imagens ----------
 // v_q: 0 corpo, 1 braço, 2 véu. No braço a curva passa pelos nós v_p (Catmull-Rom) e v_b diz para que lado olham as ventosas
 const VS=(P,fundo)=>`#version 300 es
precision highp float;in vec3 p,n;in vec4 a;in vec2 q;${P}uniform vec4 v_p[40],v_b[18];uniform mat3 v_Rb;uniform vec3 v_bp,v_ag;uniform vec4 v_mo,v_co;uniform vec2 v_ac,v_ao;uniform float v_q,v_esc,v_cx;out vec3 wp,wn;out vec2 uv;out vec4 ex;
void main(){vec3 P=p,N=n;float k=a.y;
 if(v_q<.5){float z=p.z,h=max(z,0.);if(a.z<.5){float m=smoothstep(.5,1.5,z)*(1.-smoothstep(3.2,4.9,z)),g=exp(-(z-.62)*(z-.62)*5.);P.xy*=1.+v_mo.x*.17*m-v_mo.x*.13*g*step(.5,z);}
  if(a.z>.5&&a.z<1.5){float f=v_mo.y*1.5-z*2.7;P.y+=sin(f)*v_mo.z*a.w*(1.+a.w);N.z+=cos(f)*v_mo.z*3.*a.w;}
  P.xy+=v_co.xy*h*h*.5;wp=v_Rb*(P*v_esc)+v_bp;wn=v_Rb*N;}
 else if(v_q<1.5){float g=clamp(a.x,0.,1.)*15.,i=min(14.,floor(g)),f=g-i;int j=int(i);vec4 A=v_p[j],B=v_p[j+1],D=v_p[j+2],E=v_p[j+3],c1=D-A,c2=2.*A-5.*B+4.*D-E,c3=3.*(B-D)+E-A,X=B+.5*f*(c1+f*(c2+f*c3));vec3 T=normalize(c1.xyz+f*(2.*c2.xyz+3.*f*c3.xyz)),Y=mix(v_b[j+1].xyz,v_b[j+2].xyz,f);Y=normalize(Y-T*dot(Y,T));vec3 S=cross(Y,T);float r=max(X.w,.004);wp=X.xyz+(S*p.x+Y*p.y+T*p.z)*r;wn=S*n.x+Y*n.y+T*n.z;}
 else{float g=p.z*4.,i=min(3.,floor(g)),f=g-i,b=p.x*5.+i,c=mod(p.x+1.,8.)*5.+i;int j=int(b),l=int(c);vec3 A=mix(v_p[j].xyz,v_p[j+1].xyz,f),B=mix(v_p[l].xyz,v_p[l+1].xyz,f),s=mix(v_p[j+1].xyz-v_p[j].xyz,v_p[l+1].xyz-v_p[l].xyz,p.y);float h=p.y*(1.-p.y)*4.;wp=mix(A,B,p.y);vec3 e=v_bp-v_Rb*vec3(0.,0.,.62)*v_esc-wp;wp+=e*h*(.1+.12*p.z)+v_Rb*vec3(0.,0.,1.)*h*p.z*.16*length(B-A);wn=cross(B-A,s)+e*.05;}
 ex=vec4(k,v_ao.x+v_ao.y*a.x,a.z,wp.y-v_ag.x-clamp(dot(v_ag.yz,wp.xz-v_ac),-.7,.7));if(a.x>v_cx)ex.w=max(ex.w,(a.x-v_cx)*15.);uv=q;
 ${fundo?`vec3 w=wp;float d=-ex.w;if(d>0.){float h=max(cp.y-w.y-d,.2),D=distance(w.xz,cp.xz),k=.75;for(int i=0;i<3;i++){float x=D/(h+d*k),c=1./sqrt(1.+x*x);k=c/(1.333*sqrt(1.-(1.-c*c)*.5627));}w.y+=d*(1.-k);}gl_Position=proj(w);`:'gl_Position=proj(wp);'}}`;
 const tx=()=>FP.leve?'texture2D':'texture';
 // fre: de onde a cor nova saiu, até onde chegou e dois números da nuvem que passa. lum: força, fase, ondas e dureza. cfg: molhado, água escorrendo, colarinho, semente. ppl: pálpebra e pupila
 const FS=(C,fundo)=>C+`uniform vec3 olho,lamp,cA0,cA1,cB0,cB1,luc;uniform vec4 fre,lum,olh,cfg;uniform vec2 ppl,ani;uniform float vis,pla;in vec3 wp,wn;in vec2 uv;in vec4 ex;uniform sampler2D pel;out vec4 o;
void main(){${fundo?'if(ex.w>.2)discard;':''}vec3 vv=olho-wp;float D=length(vv);vec3 n=normalize(wn),v=vv/max(D,.01);if(dot(n,v)<0.)n=-n;float b=by(gl_FragCoord.xy)-.5,k=ex.x,al=ex.y,lu=0.,du=1.,pr=0.;vec4 q=k>3.5&&k<4.5?vec4(.2+.4*h2(floor(uv*13.)),h2(floor(uv*13.)+9.),0.,1.):${tx()}(pel,uv);
 // a cor nova corre ponto por ponto a partir de um lugar do corpo; por cima passa uma nuvem escura, devagar
 float d=abs(al-fre.x)-fre.y,m=step(q.g*.92+.04,smoothstep(.11,-.07,d)),nu=ns(vec2(al*5.5+ani.x,abs(dot(uv,fre.zw)-1.5)*2.+ani.y));vec3 c=mix(mix(cA0,cA1,q.r),mix(cB0,cB1,q.r),m);c*=1.-.34*step(.66,nu*.8+q.g*.32);c=mix(c,cB1*1.2,step(abs(d+.02),.035)*step(.4,q.g)*.7);
 if(q.a<.2)c=vec3(.1,.028,.04)*(.7+q.r*1.6);else if(q.a<.5)c=mix(vec3(.2,.2,.17),vec3(.86,.83,.74),q.r);else if(q.a<.8)c=mix(c,vec3(.93,.8,.7),.3+.5*q.r)*(.45+.65*q.r);lu=q.b;
 if(k>1.5&&k<2.5){float r=length(uv);if(r>1.)discard;c=r<.4?vec3(.1,.025,.04):r<.56?vec3(.42,.16,.17):mix(vec3(.95,.82,.7),cB1,.2)*(r<.86?1.-.32*step(.5,fract(atan(uv.y,uv.x)*2.55)):.72);lu=r<.3?1.:r<.56?.5:.3;}
 else if(k>2.5&&k<3.5){c=mix(vec3(.1,.05,.035),vec3(.72,.5,.28),clamp(ex.z*1.6,0.,1.));lu=0.;pr=.6;}
 else if(k>4.5&&k<5.5){c*=.62+.22*step(.55,ns(vec2(uv.x*64.,uv.y*7.)));lu=0.;}
 else if(k>5.5&&k<6.5){c=mix(vec3(.2,.17,.1),vec3(.56,.48,.32),step(.5,fract(uv.x*1.7+uv.y*2.)))*(.7+.5*ns(uv*7.));c=mix(c,vec3(.13,.2,.09),step(.6,ns(uv*vec2(3.,2.)+4.)));lu=0.;}
 else if(k>6.5){c=vec3(.13,.035,.045);lu=0.;}
 // o olho, em pontos grandes: pálpebra preta, branco de prata, íris de ouro velho e a pupila em W, que vira um poço no escuro
 float gl=0.;if(k>3.5&&k<4.5){lu=0.;vec2 p=floor(uv*17.+.5)/17.;float r=length(p),li=abs(p.y+.04)/sqrt(max(1.06-p.x*p.x,.03));c*=.5+.35*smoothstep(1.05,1.36,length(uv));
  if(length(uv)<1.09){vec2 g=(ex.z<.5?olh.xy:olh.zw)*.36,i=p-g;float ri=length(i);
   if(r>.93||li>ppl.x*.96){c=mix(vec3(.028,.02,.028),vec3(.19,.1,.1),step(.9,fract(li*3.2+.1))*step(r,.93)+.4*step(1.03,r));pr=.5;}
   else{pr=1.6;c=mix(vec3(.8,.78,.68),vec3(.5,.36,.32),smoothstep(.55,.95,r)+.35*step(.72,ns(p*vec2(5.,9.)+3.)));
    if(ri<.7){float an=h2(floor(vec2(atan(i.y,i.x)*7.,1.))+3.),e=smoothstep(.7,.25,ri);c=mix(vec3(.24,.11,.035),vec3(.98,.72,.24),clamp(e*.75+an*.42-.12,0.,1.));if(ri>.62)c*=.35;}
    float yc=(.13-.3*abs(abs(i.x)-.25))*(1.-ppl.y)*1.2,h=mix(.095,.5,ppl.y)*sqrt(max(1.-i.x*i.x/mix(.3,.27,ppl.y),0.));if(abs(i.y-yc)<h){c=vec3(.006,.008,.014);}
    gl=step(length(p-vec2(-.34,.4)),.13)+.5*step(length(p-vec2(.3,-.36)),.07);}}
  // embaixo do olho, um crescente de luz, como na lula-colossal
  float cr=length(uv-vec2(0.,.12));lu=step(1.12,length(uv))*step(uv.y,-.4)*smoothstep(1.5,1.3,cr);}
 float e0=lum.x>.003?lum.x*(lum.z>.01?pow(.5+.5*cos(6.2832*(al*lum.z-lum.y)),lum.w):1.):0.,e=lu*e0;
 vec3 ld=lamp-wp;float l2=dot(ld,ld);
 ${fundo?`// debaixo d'água: de perto se vê a pele, mais fundo só o vulto escuro, na cor e na distância dos outros bichos
 float dp=max(-ex.w,0.),x=exp(-dp*(2.3-nightK)/vis),cla=exp(-dp*3.4/vis);vec3 fu=mix(w1,w0,.12)*(lit*(.34-.14*nightK-.1*moonI)+sunC*sunI*.05)+vec3(0.,.006,.012),L=(lit*(.62+.34*n.y)+sunC*sunI*.4*max(dot(n,sd),0.)+vec3(.5,.62,1.)*moonI*(.1+.16*max(n.y,0.)))*exp(-dp*.1);
 vec3 a=c*L*mix(vec3(1.),w0*1.7+.22,clamp(.25+dp*.2,0.,.85));a=mix(fu,a,cla);a+=c*mix(vec3(.9,.72,.46),w0*1.3+.12,clamp(.35+dp*.14,0.,.8))*nightK*exp(-dp*.34)*(1.5/(1.+l2*.09))*clamp(dot(n,ld)/sqrt(l2+.01)*.7+.35,0.,1.);a+=gl*(.35*lit+vec3(.5,.42,.3)*nightK*exp(-dp*.3));
 float ri=1.-max(dot(n,v),0.),gr=smoothstep(.4,.8,ns(wp.xz*3.1+ani)*.5+ns(wp.zy*7.-ani)*.5);a+=vec3(.2,.6,.7)*pla*(ri*ri*1.2+.1)*gr*exp(-dp*.22);
 float br=min(e*2.6+(k<.5||k>4.5?.06:.3)*e0*smoothstep(1.5,11.,dp),1.);o=vec4(a*x*(1.-.6*br)+(luc*br+vec3(.25)*br*br*br)*exp(-dp*.06),x*.98);}`:`// a luz cai em degraus, com pontilhado entre eles, como nos outros bichos
 float df=clamp(floor(max(dot(n,sd),0.)*6.+b*.9+.5)/6.,0.,1.),mf=max(dot(n,md),0.);vec3 L=lit*(.6+.26*n.y)+sunC*sunI*df*.66+vec3(.5,.62,1.)*moonI*mf*.24+vec3(1.,.74,.42)*nightK*clamp(dot(n,ld)/sqrt(l2+.01)*.62+.38,0.,1.)*1.7/(1.+l2*.26);
 // a luz dela mesma também ilumina a pele: no escuro se vê o corpo todo, e não só os riscos acesos
 L+=vec3(.3,.66,.8)*min(e0,3.)*.3*nightK*(.45+.55*max(dot(n,v),0.));
 float w=cfg.x;vec3 s=c*L*(1.-.1*w);
 // pele molhada: céu na beirada e brilho duro, quebrado, do Sol, da Lua e da lâmpada
 vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.),fr=pow(1.-nv,4.),qb=.55+.45*step(.4,q.g);s=mix(s,mix(bot,top,clamp(r.y*1.4,0.,1.)),w*(.04+.42*fr)*step(0.,r.y+.25));float sp=pow(max(dot(n,normalize(v+sd)),0.),46.);s+=sunC*sunI*floor(sp*4.+b+.5)*.25*(.5*w+pr*.4)*qb;s+=vec3(.6,.7,1.)*moonI*pow(max(dot(n,normalize(v+md)),0.),24.)*(w*.6+pr*.3)*qb;s+=vec3(1.,.8,.5)*nightK*pow(max(dot(n,normalize(v+ld/sqrt(l2+.01))),0.),40.)*(w+pr)*qb*1.6/(1.+l2*.12);s+=gl*(lit*.75+vec3(.8,.66,.42)*nightK);
 // água que ainda escorre, e a espuma onde o corpo corta a água
 float a=ex.w;vec3 es=(lit*.9+sunC*sunI*.12+vec3(.5,.62,1.)*moonI*.12);es=mix(es,vec3(dot(es,vec3(.3,.45,.2))),.45*nightK)+vec3(1.,.74,.42)*nightK*.5/(1.+l2*.3);
 if(cfg.y>.02&&a>-.05&&(k<3.5||k>4.5)){float g=ns(vec2((wp.x+wp.z*.7)*31.+cfg.w,a*2.3+t*4.))*.6+ns(vec2((wp.x*.8-wp.z)*47.,a*1.5+t*2.4))*.4;s=mix(s,es,smoothstep(.8-.12*cfg.y,.9-.12*cfg.y,g)*.34*cfg.y);}
 float cz=cfg.z*sqrt(max(1.-n.y*n.y,0.))+.003;if(a<cz*3.&&a>-.06-cz){float g=ns(vec2((wp.x+wp.z*.6)*13.+cfg.w,(wp.x*.6-wp.z)*13.-t*.9))*.65+ns(vec2((wp.x-wp.z)*31.+t*.5,a*20.))*.35;s=mix(s,es*.92,step(a/cz+b*.35,g*4.6-1.75)*.8);}
 {float br=min(e*1.9,1.);s=s*(1.-.6*br)+luc*br*(.45+.7*nightK)+vec3(.3)*br*br*br*nightK;}
 s=mix(s,bot*mix(vec3(1.),lit,.35),1.-exp(-D/(1500./(1.+fog*42.+rain*7.))));o=outc(s*(1.+flash));}`}`;

 // ---------- Placa ----------
 let ctx0=null,obra=null,pediu=false,falhou=null,PR=null,MM=null,TEX=null,varia={},fbo=null,kq=1,tp=0,fora=false;
 const enche=(gl,o)=>{const m={n:o.I.length,va:gl.createVertexArray()};gl.bindVertexArray(m.va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.v),gl.STATIC_DRAW);let k=0;for(const[n,s]of[['p',3],['n',3],['a',4],['q',2]]){const l=gl.getAttribLocation(PR.ar.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,48,k*4)}k+=s}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(o.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return m};
 const UN=()=>FP.leve?6:10;
 // um pedaço por quadro: shaders, peles e malhas. Na imagem leve, também o mar que sabe mostrar o que há embaixo dele
 function*prepara(x){const{gl,prog,PROJ,comum}=x;PR={};MM={};TEX={};varia={};fbo=null;PR.ar=prog(VS(PROJ,0),FS(comum,0));yield;try{PR.fu=prog(VS(PROJ,1),FS(comum,1),PR.ar)}catch(e){PR.fu=null;console.warn('COLOSSO3D sem o fundo:',e&&e.message)}yield;
  if(FP.leve&&PR.fu){const P=FP._dbg().P;for(const[k,d]of[['sea',''],['seaJ','#define JEITO\n']])if(P[k])try{varia[k]=prog(LEVE.MAR_V,d+'#define COLOSSO\n'+LEVE.MAR_F,P.sea);yield}catch(e){varia[k]=null;console.warn('COLOSSO3D sem o mar:',e&&e.message)}}
  for(const[k,f,n]of[['corpo',peleCorpo,PW],['braco',peleBraco,BW]]){const D=f();yield;const t=TEX[k]=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);const e=k=='braco'?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,e],[gl.TEXTURE_WRAP_T,e]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.activeTexture(gl.TEXTURE0);yield}
  for(const k in FORMA){if(FP.leve&&/P$/.test(k))continue;MM[k]=enche(gl,FORMA[k]());yield}}
 const viva=()=>NT.length||BR.length,pronto=()=>!!(fp()&&ctx0==FP.ctx.gl);
 const chama=()=>{pediu=true;return pronto()};
 function quadro(dt){for(const b of BR)b.dq+=dt;if(!fp())return;if(!pediu&&!viva())return;const x=FP.ctx;if(ctx0!=x.gl&&falhou!=x.gl){if(!obra||obra.gl!=x.gl)obra={gl:x.gl,g:prepara(x)};try{if(obra.g.next().done){ctx0=x.gl;obra=null}}catch(e){falhou=x.gl;obra=null;console.warn('COLOSSO3D sem imagem:',e&&e.message)}x.gl.bindVertexArray(null)}if(viva())efeitos(dt)}

 function passo(dt){if(typeof G=='object')tp=G.t;if(!viva())return;for(const b of BR)bracoPassa(b,dt);for(const n of NT)corpoPassa(n,dt);if(BR.some(b=>b.fim))BR=BR.filter(b=>!b.fim);if(NT.some(n=>n.fim))NT=NT.filter(n=>!n.fim)}
 // tudo no lugar deste quadro, com o barco como ele vai aparecer
 function arruma(k=1){casco();for(const b of BR)bracoArruma(b,k);for(const n of NT)corpoArruma(n,k);N0.length=0}

 // o que um braço ou um corpo na água deixa nela: anel, espuma, gotas que pingam
 function efeitos(dt){const O=OF();for(const b of BR){if(b.lisa)continue;const sai=Math.abs(b.vel[SAI])+Math.abs(b.vel[PEG])*.5;b.ef=(b.ef||0)-dt;if(b.cruza){const r=b.agr;if(b.ef<0){b.ef=sai>.05?.22:1.1;SIN.anel(b.agx+O.x,b.agz+O.z,r*(4+rd(3)),2.2,cl(.35+sai*2,0,.9));if(sai>.03||rd()<.4)SIN.espuma(b.agx+O.x+rd(-r,r),b.agz+O.z+rd(-r,r),r*rd(1.3,2.4),2.6,cl(.4+sai*2,0,.9))}
    // pinga mais quando acabou de sair
    b.mo=b.mo===undefined?1:Math.max(.12,b.mo-dt*.12);if(sai>.08)b.mo=1;const n=dt*(6+40*b.mo)*(FP.leve?.5:1);for(let q=n;q>0;q--)if(rd()<q){const v=rd(.35,1),p=PT;naCurva(b.P,v,p);const y=agua(p[0]+O.x,p[2]+O.z).y;if(p[1]>y+.15)FP.pinga([p[0]+rd(-1,1)*p[3],p[1]-p[3]*.8,p[2]+rd(-1,1)*p[3]],[rd(-.2,.2),rd(-.3,.1),rd(-.2,.2)],rd(.5,1.4))}}}
  for(const n of NT){if(n.lisa)continue;n.ef=(n.ef||0)-dt;const E=n.E,y=agua(E[X],E[Z]).y;if(n.modo=='salto'&&E[Y]>y){for(let q=dt*70;q>0;q--)if(rd()<q){const l=n.L[rd(8)|0].P,i=(1+(rd(NV)|0))*4;FP.pinga([l[i],l[i+1],l[i+2]],[n.v[0]*.75+rd(-.5,.5),n.v[1]*.6+rd(-.5,.5),n.v[2]*.75+rd(-.5,.5)],rd(.6,1.5))}}
   // corpo perto da flor d'água: marolas só quando ele se mexe, e do lado do manto, para não riscar o olho
   else if(n.ef<0&&E[Y]>y-1.7*n.esc){const v=Math.hypot(n.v[0],n.v[1],n.v[2]);n.ef=v>.4?.7:2.4;const k=rd(1.6,4.4)*n.esc,M=n.M;if(v>.1||rd()<.5)SIN.anel(E[X]+M[6]*k,E[Z]+M[8]*k,rd(.7,1.3)*n.esc,2.4,cl(.16+v*.3,0,.6))}}}
 const PT=new Float64Array(4);

 // ---------- Desenho ----------
 const NADA=[0,0,0,0],K4=[0,0,0,1],X_={},FR=new Float32Array(4),LU=new Float32Array(4),CF=new Float32Array(4),AN=new Float32Array(2),AG=new Float32Array(3),AC=new Float32Array(2),PP=new Float32Array(2),AO=new Float32Array(2),OH=new Float32Array(4),M0=new Float32Array([1,0,0,0,1,0,0,0,1]);
 const some=()=>{const v=typeof BICHOS!='undefined'&&BICHOS._&&BICHOS._.fer;return v&&v.some?v.some():12},planc=()=>typeof sky!='object'||/rio|lago/.test(E.id)?0:.6*sky.night*(1-Math.min(1,1.05*sky.moonI));
 // algum pedaço cabe na tela? Devolve a que distância está o mais perto, ou -1. P: x,y,z,raio
 function naTela(U,P,n,de=0){const C=U.C,e=U.cp,kx=U.ft*U.asp,ky=U.ft;let m=-1;for(let i=de;i<n;i++){const a=P[i*4]-e[0],b=P[i*4+1]-e[1],c=P[i*4+2]-e[2],z=a*C[6]+b*C[7]+c*C[8],r=P[i*4+3]+1.6;if(z<-r)continue;if(Math.abs(a*C[0]+b*C[1]+c*C[2])>Math.max(z,0)*kx+r*1.5||Math.abs(a*C[3]+b*C[4]+c*C[5])>Math.max(z,0)*ky+r*1.5)continue;const d=Math.hypot(a,b,c);if(m<0||d<m)m=d}return m}
 // cor e luz de quem vai ser desenhado agora
 function poePele(c,corpo){const u=cl(c.ft/c.fT,0,1);FR[0]=c.fd;FR[1]=u>=1?9:-.12+u*1.25;FR[2]=corpo?0:3;FR[3]=corpo?4.41:0;AN[0]=-(c.t*.31)%64;AN[1]=(c.num*7.3)%19;X_.cA0=c.hA[0];X_.cA1=c.hA[1];X_.cB0=c.hB[0];X_.cB1=c.hB[1];X_.fre=FR;X_.ani=AN;
  // pulsa: uma onda larga do meio para a ponta a cada 3,5 s. corre: um risco de luz. pisca: 1,4 s aceso, 1,4 s apagado. Nada pisca mais de uma vez por segundo
  const j=c.lj,t=c.t;let f=c.lf,p=0,o=0,s=1;if(j==1){p=t/PULSO.pulsa;o=1.1;s=2;f*=.55+.45*(.5+.5*Math.cos(t/PULSO.pulsa*2*PI))}else if(j==2){p=t/PULSO.corre;o=1.6;s=9}else if(j==3)f*=.08+.92*sv(-.25,.25,Math.sin(t*2*PI/PULSO.pisca));LU[0]=f;LU[1]=p%64;LU[2]=o;LU[3]=s;X_.lum=LU;X_.luc=LUZ}
 function manda(x,pr,m,tex){const{gl,set}=x;set(pr,X_);if(tex)gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindVertexArray(m.va);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
 const alt=(P)=>{let a=-1e9;for(let i=1;i<=NV;i++)a=Math.max(a,P[i*4+1]);return a},bai=(P)=>{let a=1e9;for(let i=1;i<=NV;i++)a=Math.min(a,P[i*4+1]);return a};
 // qual: 0 na tela, 1 debaixo d'água, 2 no espelho
 function risca(x,U,pr,qual){const{gl,set}=x,leve=FP.leve;let k=0;gl.activeTexture(gl.TEXTURE7);const base=()=>{if(!k++){U.olho=U.cp;U.lamp=U.lampP;U.pel=7;U.vis=some()*1.45;U.pla=planc();set(pr,U)}};
  for(const b of BR){const y=b.agy;if(qual!=1&&!(b.cruza||bai(b.P)>y))continue;const d=naTela(U,b.P,GH);if(d<0)continue;base();poePele(b,0);const pt=!leve&&qual==0&&d<13,m=b.clava?pt?MM.clavaP:MM.clava:d>42||qual==2?MM.bracoL:pt?MM.bracoP:MM.braco;AG[0]=y;AG[1]=b.aix;AG[2]=b.aiz;AC[0]=b.agx;AC[1]=b.agz;AO[0]=0;AO[1]=1;CF[0]=1;CF[1]=b.mo===undefined?.5:b.mo;CF[2]=.02+b.agr*.16;CF[3]=b.num*3.7;Object.assign(X_,{p:b.P,b:b.B,q:1,ag:AG,ac:AC,ao:AO,cfg:CF,esc:1,cx:b.cx});if(qual==2)X_.esp=[U.esp[0],y];manda(x,pr,m,TEX.braco);if(b.cabo&&qual!=2)manda(x,pr,MM.cabo)}
  for(const n of NT){const e=n.esc,T=n.TL||(n.TL=new Float32Array(28)),M=n.M;for(let i=0;i<5;i++){const z=(i*1.25-.4)*e;T[i*4]=n.pos[0]+M[6]*z;T[i*4+1]=n.pos[1]+M[7]*z;T[i*4+2]=n.pos[2]+M[8]*z;T[i*4+3]=e}let alto=-1e9;for(let i=0;i<5;i++)alto=Math.max(alto,T[i*4+1]+.7*e);for(let i=0;i<LIM;i+=3)alto=Math.max(alto,alt(n.L[i].P)+.1);n.alto=alto;const y=n.ag[0];if(qual!=1&&alto<y-.4)continue;let d=naTela(U,T,5);for(let i=0;i<LIM;i++){const q=naTela(U,n.L[i].P,GH);if(q>=0&&(d<0||q<d))d=q}if(d<0)continue;
   base();poePele(n,1);const nv=!leve&&qual<2&&d<20*e?'P':d>38*e||qual==2?'L':'';AG[0]=y;AG[1]=n.ag[1];AG[2]=n.ag[2];AC[0]=n.pos[0];AC[1]=n.pos[2];AO[0]=0;AO[1]=1;CF[0]=1;CF[1]=n.modo=='salto'?1:.35;CF[2]=.05*Math.sqrt(e);CF[3]=n.num*5.1;PP[0]=n.co[2];PP[1]=n.co[3];for(let i=0;i<4;i++)OH[i]=n.oh[i];Object.assign(X_,{q:0,Rb:n.MF,bp:n.pos,esc:e,mo:n.mo,co:n.co,ag:AG,ac:AC,ao:AO,cfg:CF,ppl:PP,olh:OH,cx:2});if(qual==2)X_.esp=[U.esp[0],y];manda(x,pr,MM['corpo'+nv],TEX.corpo);
   if(nv!='L'){X_.q=2;X_.p=n.WP;manda(x,pr,MM['veu'+nv],TEX.corpo)}X_.q=1;AO[0]=.4;AO[1]=.6;FR[2]=3;FR[3]=0;for(const l of n.L){X_.p=l.P;X_.b=l.B;manda(x,pr,MM[l.t?nv=='L'?'finoL':'tent'+nv:'fino'+nv],TEX.braco)}}
  if(k){gl.bindVertexArray(null)}gl.activeTexture(gl.TEXTURE0);return k}
 // Antes da tela: põe tudo no lugar e desenha numa imagem à parte o que está debaixo d'água, já no lugar em que a água o mostra. O mar lê essa imagem e a põe na cor dele
 function antes(x,U){U.colk=NADA;U.colT=UN();fora=false;if(!viva()||ctx0!=x.gl)return;kq=cl(1-(tp-G.t)/DT,0,1);arruma(kq);for(const b of BR)if(b.cruza)fora=true;for(const n of NT)if(n.pos[1]+5*n.esc>-.5)fora=true;
  if(!PR.fu||FP.leve&&!varia.sea)return;const{gl}=x,q=FP.leve?.7:FP.nivel>2?.6:1,w=Math.max(2,Math.round(FP.W*q)),h=Math.max(2,Math.round(FP.H*q)),un=gl.TEXTURE0+UN();if(fbo===0)return;
  if(!fbo){fbo={f:gl.createFramebuffer(),t:gl.createTexture(),d:gl.createRenderbuffer(),w:0};gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,fbo.t);const f=FP.leve?gl.LINEAR:gl.NEAREST;for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.f);if(fbo.w!=w||fbo.h!=h){fbo.w=w;fbo.h=h;gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,fbo.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,fbo.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbo.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fbo.d);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE){fbo=0;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);return}}
  gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);const n=risca(x,U,PR.fu,1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,FP.W,FP.H);gl.clearColor(0,0,0,1);gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,fbo.t);gl.activeTexture(gl.TEXTURE0);
  if(n){K4[0]=.28/(U.ft*U.asp);K4[1]=.28/U.ft;K4[2]=.55;K4[3]=1;U.colk=K4}}
 // o mar deste quadro: na imagem leve, a versão que lê a imagem do fundo
 const mar=(p,P,U)=>{if(!FP.leve||!U.colk||U.colk[3]<.5)return p;return(p==P.seaJ&&p!=P.sea?varia.seaJ:varia.sea)||p};
 function desenha(x,U){if(!viva()||ctx0!=x.gl)return;X_.esp=U.esp;risca(x,Object.assign({},U),PR.ar,0)}
 function espelho(x,U){if(!fora||!viva()||ctx0!=x.gl)return 0;return risca(x,Object.assign({},U),PR.ar,2)}

 // ---------- Teste no jogo ----------
 // Seis braços em volta do barco: os que seguram (três; no navio, quatro) e os que só se erguem. Serve de exemplo para a cena
 function volta(q={}){const i=S.boat,B=B3[i],n=q.n||6,m=PEGA[i].length,pega=Math.min(q.pega===undefined?m:q.pega,m),l=[];for(let k=0;k<n;k++){const g=k<pega,p=g?PEGA[i][k]:[k%2?-1:1,mi(Math.max(B.za+.8,B.eye[2]-4.5),Math.min(B.zf*.8,B.eye[2]+7),((k*5+1)%7)/6)],b=braco({lado:p[0]*(q.lado||1),z:p[1],alt:ALT[i]*(g?.8:.84+.16*((k*7)%5)/4),dobra:g?1.7:1.3+(k*3%4)*.4,inclina:g?.12:-.1+.12*(k%3),dist:g?undefined:[2,2.1,2.3,3.2,4.6][i]+(k%3)*.35,clava:q.clava&&k==n-1?1:0,cabo:k==0?1:0});b.sobe({t:q.t||4});if(g)b.pega({t:q.t||4});l.push(b)}return l}
 let espera=0;function teste(q){const c=q.get('colosso'),num=(k,d)=>q.has(k)?+q.get(k):d,lad=num('lado',1);if(!ATALHO.vai({regiao:q.get('regiao')||'mar',hora:q.get('hora')||'10',barco:q.get('barco')||'0',mes:q.get('mes')||'8',clima:'limpo'}))return;chama();
  const vai=()=>{limpa();const O=OF(),y=rumoB(),d=num('d',c=='salto'?34:9),x=O.x+Math.sin(y+num('az',.5))*d,z=O.z+Math.cos(y+num('az',.5))*d;let l=[];const n=o=>{const a=nasce({escala:num('escala',1),...o});l=[a];return a};
   if(c=='bracos')l=volta({n:num('n',6),pega:q.has('pega')?num('pega'):undefined,lado:lad,clava:q.has('clava')});else if(c=='olho')n().mostra({lado:lad,z:num('z',B3[S.boat].eye[2]+.6),dist:num('dist'),fundo:num('fundo'),ja:q.has('ja')}).pose({palpebra:0}).olha('voce');else if(c=='vulto')n().passa({desvio:num('desvio',0),fundo:num('fundo')});
   else if(c=='salto')n().salta({x,z,rumo:y+num('az',.5)+num('rumo',1.3)});else if(c=='leque')n({escala:num('escala',AVO)}).leque({fundo:num('fundo',14),ja:q.has('ja')}).luz('pulsa');else if(c=='sobe')n({x,z,fundo:22,rumo:y}).sobe({fundo:num('fundo',2.6)});else n({x,z}).fica({y:num('alto',2.4),h:y+num('az',.5)+num('rumo',PI/2),p:num('p',0),r:num('r',0),ja:1}).pose({abre:num('abre',.16),tent:num('tent',.6)});
   for(const a of l){if(q.has('cor'))a.cor(q.get('cor'),{de:0,t:2});if(q.has('luz'))a.luz(q.get('luz'))}if(c=='olho')setTimeout(()=>l[0]&&l[0].pose({palpebra:1}),1800);API.teste=l};
  clearInterval(espera);if(pronto())vai();else espera=setInterval(()=>{if(!pronto())return;clearInterval(espera);vai()},100)}
 if(typeof window!='undefined'&&typeof location!='undefined'&&/[?&]colosso=/.test(location.search))addEventListener('load',()=>setTimeout(()=>teste(new URLSearchParams(location.search)),900));

 function limpa(){NT=[];BR=[];fora=false}
 const API={chama,get pronto(){return pronto()},nasce,braco,volta,passo,quadro,arruma,antes,desenha,espelho,mar,limpa,abre:q=>teste(new URLSearchParams(q)),barco:BC,AVO,MEDIDA:{neta:MED,alt:ALT,linha:LINHA,pega:PEGA,ganchos:[.38,.8]},HUMOR,grossura,naCurva,get lista(){return NT},get bracos(){return BR},get fora(){return fora},_:{FORMA,conta,malhaBraco,malhaCorpo,peleCorpo,peleBraco,NV,GH,sDe,PULSO,E:{X,Y,Z,H,P_,R_,AB},C:{AL,PEG,SAI,ESC},VS,FS}};
 return API})();
if(typeof module!='undefined')module.exports=COLOSSO3D;
