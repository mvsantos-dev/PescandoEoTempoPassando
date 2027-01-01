// O bicho do cerco (COLOSSO3D), em 3D e por código: um animal só, antigo e enorme, com corpo de lula e teia de pele entre os braços.
// Aqui ficam o corpo, a pele, o olho, a boca e o jeito de se mexer. Quem conta a história é a cena (colosso.js). Roda no node: as contas não usam tela.
//
// COLOSSO3D.chama()   prepara malhas, peles e shaders, um pedaço por quadro. Chame uns segundos antes. COLOSSO3D.pronto: já dá para mostrar
// COLOSSO3D.med(barco)   todas as medidas e distâncias daquele barco, em metros. Escolhe em MED pelo comprimento do casco (porte, oceano.js), então barco novo já tem as dele
//
// Unidades: metros e segundos. x e z a partir do barco, nos eixos do mundo. y acima da água parada. ja:1 é sem transição. Tudo leva 1,5 s para arrancar e 2 s para parar, menos a saída (vaza)
// n=COLOSSO3D.nasce({barco,lado,x,z,fundo,rumo})     lado: 1 direita, -1 esquerda do barco
//   n.pedra({x,z,alto,ja})            o dorso parado, armado em rocha. Não sobe nem desce com a onda
//   n.desce({vel})                    afunda reto, sem marca na água. Some quando a ponta passa da superfície
//   n.vulto(k)                        0 a 1: chapado, da cor do escuro, sem névoa por cima; os dois metros de baixo se misturam na névoa
//   n.tona({x,z,ja,brilho,palpebra})  o olho na flor da água, com um pedaço de testa em volta; n.vai({x,z,vel}) desliza
//   n.depe({x,z,alto,h,tomba,t,ja})   de pé. alto: metros fora d'água. h: quanto o olho foge de quem olha (0 de lado, de olho na pessoa; 0,9 três quartos; 1,57 de costas). tomba: radianos para longe do barco (negativo: para cima dele)
//   n.encosta({lado,z,dist,olho,t,maos})  de pé ao lado do barco, com o olho na altura pedida; dois braços pegam na borda (n.maos)
//   n.pose({palpebra,pupila,enche,pedra,barba,sombra})   palpebra 0 fechada, 1 aberta; pupila 0 risco deitado, 1 larga; sombra: as faixas escuras que correm pela pele
//   n.pisca({fecha,fica,abre})        n.olha('voce'|[x,y,z] do mundo|null,{atraso})        n.olho() onde ele está, no mundo        n.aberto() quanto a pálpebra está aberta
//   n.ponta(k,{az,raio,alto,dobra,t,ja})   um dos braços de pé em volta do barco, só a parte de fora. az: rumo a partir da proa (COLOSSO3D.roda(barco,lado) dá os de costume). dobra 0 a 1 inclina para o barco. n.ponta(k,null) desce
//   n.funil({raio,alto,oposto,teia,ergue,t})   a parede: pontas em altura fixa sobre o mar de fora e a teia entre elas. ergue: metros a mais quando o conforto encolhe a queda
//   n.fecha({q,t})   0 a 1: as pontas do lado dele se dobram por cima do barco (teto 0,85)      n.boca({dist,z,abre,t})   lábio e bico ao lado do casco; null some
//   n.vaza({t})      a saída: larga tudo e some para baixo      n.tira()   n.livre   n.tris
// b=COLOSSO3D.braco({lado,z,dist,...})   um braço que entra no barco
//   b.sobe({alt,t})   b.pega({lado,z,dentro,corre,t})   b.aponta([x,y,z] do barco | null)   b.pose({apalpa})   b.aperta(0 a 1)   b.solta({t})   b.escorrega({t})   b.desce({t})   b.tira()
//   b.toque onde encosta na borda (eixos do barco)   b.pega_ (0 a 1) quanto já segura   b.ponta onde está a ponta
// COLOSSO3D.quieto(k,t)   0 a 1: tudo nele para. É o aviso antes de cada queda
// COLOSSO3D.passo(dt) 1/120 s   quadro(dt)   antes(ctx,U) o que está debaixo d'água, antes da tela   perto(ctx,U) o que tapa a tela: parede e boca (antes do mar e do céu)   desenha(ctx,U) o resto   espelho(ctx,U)   limpa()   lista   bracos
// ?colosso=pedra | reflexo | roda | funil | boca | vulto | olho | ponta | saida   teste no jogo (com &barco= &hora= &luz=lampiao|lua|raio &lado=). Sem gravar o save
//
// Do animal de verdade só restam bicos do Cretáceo (Nanaimoteuthis: cálculo de 6,6 a 18,6 m, contestado; Haboroteuthis). Teia, papila, gancho, ventosa com aro, pálpebra e pupila deitada existem em cefalópodes vivos. O tamanho, a cor e o jeito dele são ajuste do jogo.
// Nada nele tem luz própria: ele só devolve a do lampião, a da Lua e a do relâmpago.
const COLOSSO3D=(()=>{
 const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mi=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},rd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
 const DT=1/120,NV=16,GH=NV+2,BRC=8;
 // ---------- Medidas (m), por porte do casco: bote, voadeira, lancha, traineira, navio. Do roteiro (docs/o-cerco.md); ajuste do jogo ----------
 // mar: a maior onda com que o cerco corre. alcance: quanto o lampião deste barco alcança menos por ficar mais alto. meio: onde fica o centro da roda, da popa para a proa
 const casc=i=>typeof porte=='function'?porte(i):i,med=i=>MED[casc(i===undefined?typeof S=='object'?S.boat:0:i)];
 const ESC=[1,1,22/18,26/18,30/18],T_=(...l)=>l;
 // os braços de pé em volta do barco: rumo a partir da proa (graus, do lado dele) e fração do raio. Nos três pequenos, oito iguais. Nos compridos o raio muda para o anel acompanhar o casco, com a popa por dentro.
 // No navio a volta não passa por trás da popa: as duas pontas somem ao lado da casa da ponte, que tapa o que falta
 const VOLTA=[0,0,0,[[158,1.12],[116,1],[74,1],[32,1],[-12,.94],[-60,.86],[-108,.86],[-158,1.12]],[[157.5,1.1],[116,.96],[76,1],[36,.93],[-8,.88],[-54,.8],[-98,.76],[-147,1.07]]].map(l=>l||Array.from({length:8},(_,k)=>[(k+.5)*45,1]));
 const MED=ESC.map((esc,i)=>{const p=l=>l[i];return{esc,total:p([18,18,22,26,30]),manto:p([[5,3],[5,3],[6.1,3.7],[7.2,4.3],[8.3,5]]),cabeca:p([[1.9,3.3],[1.9,3.3],[2.3,4],[2.7,4.8],[3.2,5.5]]),braco:p([11,11,13.4,16,18.3]),olho:p([.85,.85,.95,1.1,1.25]),ventosa:p([.14,.14,.17,.2,.23]),labio:p([.9,.9,1.1,1.3,1.5]),
  pedra:{dist:p([46,46,54,64,78]),alto:p([4.5,4.5,5.5,6.5,7.5])},reflexo:p([1.6,1.7,2,2.7,5.6]),roda:{volta:VOLTA[i],aberta:i==4?1:0,abre:p([7,7.5,9,12,20]),fecha:p([4.3,4.8,5.8,9.5,17]),alto:p([3.1,3.3,4,6,10])},cava:{funda:p([2.4,2.6,3,3.8,4.6]),raio:p([7,8,10,16,36])},
  parede:{alto:p([5,5,5.5,6.6,9.5]),oposto:p([1.9,1,1.2,5.4,9.2]),teia:p([2.7,2.7,3.1,4.4,7.4]),vale:p([9,9,9,9,3])},boca:p([1.7,1.8,2.1,2.9,8.2]),vulto:{dist:p([18,18,21,26,33]),alto:p([10,10,12,14.2,16.5])},encosta:{dist:p([1.2,1.2,1.4,1.6,2.2]),olho:p([1.05,1.55,2.2,3,6])},
  mar:p([.2,.5,.7,1.1,1.6]),alcance:p([1,1,.82,.6,.42]),meio:p([.4,.6,.4,1.2,6.4]),
  // vale (parede): até onde a beira da teia pode cair entre dois braços. No navio os vãos são largos, e o de trás caía até o horizonte: sobrava uma porta aberta
  // braço que entra no barco: altura fora da água, a que distância da borda ele sobe, quanto entra, quanto corre pela borda e quanto demora a descer. tampo: quanto ele passa mais alto por cima da borda larga dos barcos grandes, senão entra na madeira e a ponta sai da parede. mao: os dois que seguram a borda quando ele encosta
  bordo:{alt:p([3.5,4,5,8,14]),dist:p([1.5,1.6,1.8,2.4,3.4]),dentro:p([.62,.7,.9,.9,.9]),corre:p([.5,.5,.4,.3,.3]),desce:p([4,4,4.5,5.5,7]),tampo:p([0,0,.02,.07,.12]),mao:p([[1.05,2.2],[1.1,2.6],[1.2,3.2],[1.5,5],[2.4,8.5]])}}});
 // diâmetro do braço a s metros da ponta, no bote (11 m): tronco, não cobra. A ponta é rombuda
 const grossura=s=>.7*Math.pow((Math.max(s,0)+.12)/11.12,.6),raio=(b,s)=>grossura(s/b.esc)*.5*b.grosso;
 // os nós ficam mais juntos perto da ponta, onde a curva é fechada. v: 0 raiz, 1 ponta. Devolve metros até a ponta
 const S0=1.3,sDe=(v,L)=>S0*(Math.pow((L+S0)/S0,1-v)-1);
 // de 0 a 1 em T segundos: 1,5 s para arrancar, 2 s para parar, o meio em velocidade igual
 const rampa=(t,T)=>{if(t>=T)return 1;if(t<=0)return 0;const a=Math.min(1.5,T*3/7),b=Math.min(2,T*4/7),v=1/(T-(a+b)/2);if(t<a)return v*(t/2-a/2/PI*Math.sin(PI*t/a));if(t<T-b)return v*(t-a/2);const r=T-t;return 1-v*(r/2-b/2/PI*Math.sin(PI*r/b))};
 // tudo parado: o relógio do corpo deixa de correr. qt: quanto agora
 let qt=0,qA=0,qT=1.5;const quieto=(k,t=1.5)=>{qA=k;qT=Math.max(.05,t)};
 const pele=c=>{c.t=rd(40);return c},pelePassa=(c,dt)=>{c.t+=dt*(1-qt)};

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
 const AL=0,INC=1,DOB=2,TOR=3,AMP=4,SAI=5,PEG=6,GZ=7,DIS=8,DEN=9,COR=10,TX=11,TY=12,TZ=13,TK=14,APE=15,ESG=16,AZ=17,CX=18,CZ=19,APA=20,NC=21;
 // braço solto no ar. Sobe reto e só se debruça depois de alto. O ângulo com a vertical cresce da água à ponta, e quase toda a dobra fica no fim. Três ondas somadas, com atraso da base para a ponta (4,2, 6,7 e 1,9 s)
 const V=new Float64Array(NC);
 function solto(b,t){const alt=Math.max(V[AL],.05),sai=V[SAI],er=sv(.35,1,sai),inc=mi(-.1,V[INC],er),dob=V[DOB]*(.2+.8*er),am=V[AMP]*(1-.85*qt),f=b.fase,m=46,az=V[AZ],Fs=Math.sin(az),Fc=Math.cos(az);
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
 function preso(b,t){const l=b.lado,z=V[GZ],hb=larg(z),sh=alto(z),e1=cl(V[ESG]/.7,0,1),e2=cl(V[ESG]/.3-7/3,0,1),den=mi(V[DEN],.05,e1)-.3*e2,co=V[COR]*(1-e1),dis=V[DIS],n0=Math.max(den+Math.abs(co)*.6,.2),rg=raio(b,n0),rt=raio(b,.02),am=V[AMP]*(1-.85*qt);// escorregar: primeiro a ponta volta por cima da madeira, depois tudo cai por fora
  // T: onde encosta (eixos do barco). Fica do lado de fora da quina, com a grossura do braço por cima da madeira
  const gx=l*(hb-.02+e2*.5),gy=sh+rg*.8+b.tampo*(1-e2)-e2*.3;b.toque[0]=gx;b.toque[1]=gy;b.toque[2]=z;
  const X=V[CX],Z=V[CZ],w=.42+.2*dis,arc=.3+.32*dis+rg;doBarco(gx,gy,z,P1,0);
  const Y0=agua(X+OF().x,Z+OF().z).y,r=Math.hypot(X,Z)||1,k=Math.min(1,3/r),sw=am*.12*Math.sin(t*1.1+b.fase);nl=0;
  Bz[0]=X*k;Bz[1]=Y0-13;Bz[2]=Z*k;Bz[3]=X*.9;Bz[4]=Y0-9.5;Bz[5]=Z*.9;Bz[6]=X;Bz[7]=Y0-5;Bz[8]=Z;Bz[9]=X;Bz[10]=Y0-1.6;Bz[11]=Z;poe(Bz[0],Bz[1],Bz[2]);bez(14);
  // de fora: da água até a borda, num arco que passa por cima
  Bz[0]=X;Bz[1]=Y0-1.6;Bz[2]=Z;Bz[3]=X;Bz[4]=Math.max(P1[1]+arc*.9,Y0+.4);Bz[5]=Z;doBarco(gx+l*w*.93,gy+w*(.3+.5*Math.min(1,arc)),z+sw,Bz,6);Bz[9]=P1[0];Bz[10]=P1[1];Bz[11]=P1[2];bez(24);
  // de dentro: da borda até a ponta. Se a cena apontou para um lugar, a ponta é ele
  const chao=(BC.b?BC.b.fy:0)+.05,k2=V[TK]*(1-e1),apa=V[APA]*k2*(1-qt),tx=mi(l*(hb-den),V[TX],k2)+apa*.12*Math.sin(t*.61+2+b.fase),tq=1-sv(rt+.04,rt+.36,den),ty=mi(mi(Math.max(chao+rt,sh-.1-.22*den+am*.05*Math.sin(t*1.5+b.fase)),sh+rt+.05-e2*.22,tq),V[TY],k2)+apa*.09*Math.max(0,Math.sin(t*1.9+b.fase)),tz=mi(z+co,V[TZ],k2)+apa*(.16*Math.sin(t*.83+b.fase)+.05*Math.sin(t*2.3)),D=Math.max(.15,Math.hypot(tx-gx,ty-gy,tz-z));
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

 // ---------- Braço que entra no barco ----------
 let BR=[],N0=[],num=0;
 const MOLA_=new Float64Array(NV);
 function braco(q={}){const i=q.barco===undefined?typeof S=='object'?S.boat:BC.i:q.barco,w=med(i),bo=w.bordo,b=pele({k:'braco',tampo:bo.tampo,num:num++,grosso:(q.grosso||1)*w.esc,esc:w.esc,lado:q.lado||1,noBarco:q.noBarco||q.x===undefined?1:0,fase:rd(6.28),alvo:new Float64Array(NC),E:new Float64Array(NC),A:new Float64Array(NC),vel:new Float64Array(NC),P:new Float32Array(GH*4),B:new Float32Array(GH*4),N:new Float64Array(NV*4),de:new Float64Array(NV*3),dv:new Float64Array(NV*3),ant:new Float64Array(NV*3),novo:1,L:8,dq:0,toque:[0,0,0],ponta:[0,0,0],cruza:null,b0:[0,0,1],mar:0,fim:0,lisa:0});
  const a=b.alvo,B=typeof B3!='undefined'?B3[i]:BC.b;b.bx=0;b.bz=0;b.x=q.x||0;b.z=q.z||0;
  a[AL]=q.alt||bo.alt;a[INC]=q.inclina===undefined?.1:q.inclina;a[DOB]=q.dobra===undefined?1.9:q.dobra;a[TOR]=q.torce||0;a[AMP]=q.onda===undefined?1:q.onda;a[APA]=0;a[SAI]=-.02;a[GZ]=q.z===undefined||!b.noBarco?.3:q.z;a[DIS]=q.dist||bo.dist;a[DEN]=q.dentro||bo.dentro;a[COR]=q.corre===undefined?bo.corre:q.corre;a[TK]=0;
  if(b.noBarco){const hb=B?hbf(B,cl(a[GZ],B.za,B.zf)):.7;b.bx=b.lado*(hb+a[DIS]);b.bz=a[GZ]}b.az=q.az;b.E.set(a);b.A.set(a);
  // quanto cada canal pode andar por segundo, e quão macio ele chega
  const V0=b.W=new Float64Array(NC).fill(1.6);V0[SAI]=.9;V0[PEG]=1.1;V0[TX]=V0[TY]=V0[TZ]=2.2;V0[TK]=1.2;V0[ESG]=1.1;V0[APE]=2.5;
  const eh=(o)=>{for(const[k,c]of[['alt',AL],['inclina',INC],['dobra',DOB],['torce',TOR],['onda',AMP],['dentro',DEN],['corre',COR],['dist',DIS],['apalpa',APA]])if(o[k]!==undefined)a[c]=o[k]},ritmo=(c,t)=>{if(t)V0[c]=4.6/t};
  b.pose=o=>{eh(o);return b};
  b.sobe=(o={})=>{eh(o);ritmo(SAI,o.t||5);a[SAI]=1;return b};
  b.pega=(o={})=>{if(o.lado&&!(b.E[PEG]>.05))b.lado=o.lado;if(o.z!==undefined)a[GZ]=o.z;eh(o);ritmo(PEG,o.t||4.5);a[SAI]=1;a[PEG]=1;a[ESG]=0;b.vai=0;return b};
  b.aponta=p=>{if(p){a[TX]=p[0];a[TY]=p[1];a[TZ]=p[2];if(b.E[TK]<.02)for(const k of[TX,TY,TZ])b.E[k]=b.A[k]=a[k]}a[TK]=p?1:0;return b};
  b.aperta=k=>{a[APE]=k;return b};b.solta=(o={})=>{ritmo(PEG,o.t||2);a[PEG]=0;a[TK]=0;return b};b.escorrega=(o={})=>{ritmo(ESG,o.t||4);a[ESG]=1;a[TK]=0;return b};
  b.desce=(o={})=>{const t=o.t||bo.desce;ritmo(SAI,t);a[TK]=0;b.vai=1;a[INC]=-.12;a[DOB]*=.5;if(a[PEG]){ritmo(PEG,t*.5);a[PEG]=0}return b};b.tira=()=>{b.fim=1};
 
  Object.defineProperty(b,'pega_',{get:()=>b.E[PEG]});BR.push(b);return b}
 // canais: molas sem repique. Cada um chega macio aonde a cena mandou
 function bracoPassa(b,dt){pelePassa(b,dt);const{alvo:a,E,A,vel:v,W}=b;for(let i=0;i<NC;i++){A[i]=E[i];const w=W[i],d=a[i]-E[i];v[i]+=(w*w*d-2*w*v[i])*dt;E[i]+=v[i]*dt}if(b.vai){b.mo=Math.min(1,(b.mo||0)+dt*.7);if(E[PEG]<.12||E[ESG]>.9)a[SAI]=-.05;if(E[SAI]<0&&E[PEG]<.03)b.fim=1}}// larga a borda antes de descer
 // os nós do quadro. k: entre o penúltimo e o último passo
 function bracoArruma(b,k){for(let i=0;i<NC;i++)V[i]=mi(b.A[i],b.E[i],k);const t=b.t-(1-k)*DT,O=OF(),pg=cl(V[PEG],0,1)*Math.max(sv(.45,.95,V[SAI]),sv(.6,1,V[ESG])),pe=pg*pg*(3-2*pg);// só deita na borda depois de estar alto
  if(b.noBarco){const lx=b.lado*(larg(V[GZ])+V[DIS]),lz=mi(b.bz,V[GZ],pe);V[CX]=lx*BC.c+lz*BC.s;V[CZ]=lz*BC.c-lx*BC.s}else{let x=b.x-O.x,z=b.z-O.z;if(pe>0){const lx=b.lado*(larg(V[GZ])+V[DIS]),lz=V[GZ];x=mi(x,lx*BC.c+lz*BC.s,pe);z=mi(z,lz*BC.c-lx*BC.s,pe)}V[CX]=x;V[CZ]=z}
  // inclina para o barco, a menos que a cena diga outro rumo
  V[AZ]=b.az!==undefined?b.az:Math.atan2(-V[CX],-V[CZ]);
  const N=b.N;let L=0;if(pe<1)L=solto(b,t);if(pe>0){const l2=preso(b,t);L=pe<1?mi(L,l2,pe):l2}
  const ap=V[APE],am=V[AMP];for(let i=0;i<NV;i++){const o=i*4,u=i/(NV-1);for(let c=0;c<4;c++)N[o+c]=pe>=1?NB[o+c]:pe<=0?NA[o+c]:mi(NA[o+c],NB[o+c],pe);
   // ao deitar, a ponta passa por cima antes de encostar
   if(pe>0&&pe<1)N[o+1]+=Math.sin(PI*pe)*.16*V[AL]*u*u;
   const s=N[o+3];let r=raio(b,s)*(.2+.8*sv(0,.6*b.esc,s));// a ponta acaba fina: de perto, cortada reta ela parecia mangueira
   // aperto: o músculo incha em ondas que descem até a ponta
   r*=1+ap*.09*Math.sin(t*2.2+u*11)+.02*am*Math.sin(t*1.3+u*17);N[o+3]=Math.max(r,.007);}
  // atraso: cada nó corre atrás do lugar dele, e a ponta demora mais. Preso na borda, quase nada
  const h=Math.min(b.dq,.1);b.dq=0;const de=b.de,dv=b.dv,an=b.ant,n=Math.max(1,Math.ceil(h/.012)),hh=h/n;
  for(let i=0;i<NV;i++){const u=i/(NV-1),o=i*4,q=i*3,w=5.6-2.6*u,ce=(.15+.75*u)*(1-pe*.94),z=.55;for(let c=0;c<3;c++){const p=N[o+c]+(c==0?O.x:c==2?O.z:0),d=p-an[q+c];an[q+c]=p;if(b.novo||Math.abs(d)>2.5){de[q+c]=dv[q+c]=0;continue}let x=cl(de[q+c]-d*ce,-1.2,1.2),y=dv[q+c];for(let j=0;j<n;j++){y+=(-w*w*x-2*z*w*y)*hh;x+=y*hh}de[q+c]=x;dv[q+c]=y;N[o+c]+=x}if(b.noBarco){const q=Math.max(1-sv(.1,.6,pe),sv(.7,1,V[ESG]));if(q>0)parede(N,o,b.lado,N[o+3]+(i?.22*Math.hypot(N[o]-N[o-4],N[o+1]-N[o-3],N[o+2]-N[o-2]):0),q)}}b.novo=0;
  // indo embora ele amolece: a mistura entre o braço preso e o solto deixava quina na ponta
  if(b.mo)for(let n=0;n<4;n++){for(let i=5;i<NV-1;i++)for(let c=0;c<3;c++){const o=i*4+c;N[o]+=((N[o-4]+N[o+4])*.5-N[o])*.6*b.mo}const o=(NV-1)*4;for(let c=0;c<3;c++)N[o+c]+=(2*N[o-4+c]-N[o-8+c]-N[o+c])*.35*b.mo}
  foraDoCasco(N,b);const P=b.P;for(let i=0;i<NV;i++)for(let c=0;c<4;c++)P[(i+1)*4+c]=N[i*4+c];
  b.b0[0]=Math.sin(V[AZ]);b.b0[1]=0;b.b0[2]=Math.cos(V[AZ]);eixos(P,b.B,b.b0,V[TOR]);b.L=L;b.ponta[0]=N[NV*4-4];b.ponta[1]=N[NV*4-3];b.ponta[2]=N[NV*4-2];
  // onde corta a água: dali saem a espuma do pé, as gotas e os anéis
  b.cruza=null;for(let i=NV-1;i>0;i--){const o=i*4,a=N[o+1],c=N[o-3],w=agua(N[o]+O.x,N[o+2]+O.z);if(a>w.y&&c<=w.y){const f=cl((w.y-c)/Math.max(a-c,1e-6),0,1);b.agx=mi(N[o-4],N[o],f);b.agz=mi(N[o-2],N[o+2],f);b.agr=mi(N[o-1],N[o+3],f);b.cx=(i-1+f)/(NV-1);const g=agua(b.agx+O.x,b.agz+O.z);b.agy=g.y;b.aix=g.ix;b.aiz=g.iz;b.cruza=1;break}}
  if(!b.cruza){b.agx=N[NV*4-4];b.agz=N[NV*4-2];const g=agua(b.agx+O.x,b.agz+O.z);b.agy=g.y;b.aix=g.ix;b.aiz=g.iz;b.agr=0;b.cx=2}}

 // ---------- Corpo inteiro ----------
 // Origem na cabeça, entre os olhos. +z: a ponta do manto; -z: os braços; +x: o olho que se mostra. De pé, a ponta do manto fica para cima e os braços caem retos na água
 const X=0,Y=1,Z=2,H=3,P_=4,R_=5,PL=6,PU=7,EN=8,PD=9,TB=10,BA=11,VU=12,SO=13,GH_=14,GV=15,BR_=16,NE=17;
 let NT=[];const VC=[0,0,0],voce=()=>{if(!fp())return null;const e=FP.campo.olho;VC[0]=e[0]+OFF.x;VC[1]=e[1];VC[2]=e[2]+OFF.z;return VC};
 const rumoB=()=>fp()?FP.st.yaw:BC.h,perto_=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // rumos de costume dos braços em volta do barco, a partir da proa
 const roda=(i,lado=1)=>med(i).roda.volta.map(v=>v[0]*PI/180*lado);
 // cada braço de pé tem o seu jeito: quanto a ponta está enrolada quando mais aberta (radianos), para que lado torce, quanto é grosso, quanto é alto, quanto se torce devagar, quanto obedece à dobra pedida,
 // quanto ela enrola a mais quando se fecha, de quantos em quantos segundos faz isso, e em que plano: 0 para o barco, 1,57 de lado, 3,14 para fora. De lado é que se vê a volta; de frente ela some atrás de si mesma. Quase todos para a mesma mão: dois vizinhos virados um para o outro pareciam um par de chifres
 // Os tempos não têm divisor comum: dois vizinhos nunca enrolam juntos
 const JEITO=[[1.9,-.5,1.5,1,0,1,3.3,13.1,-1.1],[1.4,-.4,1.72,1.06,0,.55,3.1,17.3,-.8],[3,-.6,1.4,.96,.15,.8,3.3,11.7,-1.4],[1.5,.45,1.85,.6,0,1.2,3.2,15.1,1],[1.7,.6,1.5,1,.5,.9,3.5,12.3,-1.3],[2.3,-.6,1.8,.7,.2,1,3.1,16.1,-1],[1.6,.6,1.45,1.1,0,.8,3,14.3,2.5],[2.6,.7,1.62,.88,0,.7,3.1,18.7,-1.2]];
 function nasce(q={}){const O=OF(),i=q.barco===undefined?typeof S=='object'?S.boat:BC.i:q.barco,m=med(i),n=pele({k:'corpo',num:num++,barco:i,med:m,esc:m.esc,eo:m.olho/2,lado:q.lado||1,E:new Float64Array(NE),A:new Float64Array(NE),
   al:{palpebra:1,pupila:.6,enche:0,pedra:0,tomba:0,barba:.3,vulto:0,sombra:.5,brilho:1},fr:0,q:[0,0,0,0,0,0],de:[0,0,0,0,0,0],pa:[0,0,0,0,0,0],mt:1,mT:1,ny:0,v:0,M:new Float64Array(9),MF:new Float32Array(9),MT:new Float32Array(9),pos:new Float64Array(3),L:[],WB:new Float32Array(160),WR:new Float32Array(160),R:[],TW:mov(-.6),FE:mov(0),BO:null,ag:[0,0,0],olh:new Float32Array(4),gli:new Float32Array(4),lev:new Float32Array(2),mo:new Float32Array(4),co:new Float32Array(4),
   T:0,olhar:null,atr:.5,fim:0,lisa:0,some:1,so:0,modo:'nada',livre:true,maos:[],tris:0,resp:rd(9)});
  for(let k=0;k<BRC;k++)n.L.push({P:new Float32Array(GH*4),B:new Float32Array(GH*4),b0:[0,0,0],r:0});
  n.q=[O.x+(q.x||0),-(q.fundo===undefined?30:q.fundo),O.z+(q.z||0),q.rumo||0,PI/2,0];poeE(n);n.A.set(n.E);
  const vai=(modo,fr,para,t,ja)=>{muda(n,fr);n.modo=modo;n.f=null;n.livre=false;n.some=0;n.T=0;n.v=0;para[3]=n.q[3]+perto_(para[3]-n.q[3]);para[5]=n.q[5]+perto_(para[5]-n.q[5]);if(ja){n.q=para.slice();n.pa=para.slice();n.mt=n.mT=1;n.livre=true;poeE(n);const E=n.E,a=n.al;E[PL]=a.palpebra;E[PD]=a.pedra;E[TB]=a.tomba;E[BA]=a.barba;E[VU]=a.vulto;n.A.set(E)}else{n.de=n.q.slice();n.pa=para;n.mt=0;n.mT=Math.max(.2,t)}return n};
  // para que lado virar o corpo: o olho de +x aponta para a pessoa e foge dela f radianos. l: para onde o corpo tomba
  const vira=(x,z,f,l,tomba)=>{const F=Math.atan2(z,-x)+f;return[l,PI/2-tomba,F-l]};
  n.olho=()=>{const M=n.M,E=n.E,e=n.esc,x=OLHO[0]*e+n.eo*.6,y=OLHO[1]*e,z=OLHO[2]*e;giro(E[H],E[P_],E[R_],M);return[E[X]+M[0]*x+M[3]*y+M[6]*z,E[Y]+M[1]*x+M[4]*y+M[7]*z,E[Z]+M[2]*x+M[5]*y+M[8]*z]};
  n.aberto=()=>n.E[PL];n.pose=o=>{for(const k in o)n.al[k]=o[k];return n};n.vulto=k=>{n.al.vulto=k;return n};n.olha=(p,o={})=>{n.olhar=p;if(o.atraso!==undefined)n.atr=o.atraso;return n};n.tira=()=>{n.fim=1;for(const b of n.maos)b.fim=1};
  n.pisca=({fecha=.6,fica=.3,abre=.9}={})=>{n.pi={t:0,a:fecha,b:fica,c:abre,de:n.E[PL],p:n.al.palpebra};return n};
  n.pedra=({x=0,z=0,alto,ja=1,t=20}={})=>{const O=OF(),h=alto||m.pedra.alto,p=.8,az=Math.atan2(x,z);Object.assign(n.al,{pedra:1,palpebra:0,tomba:-.06,barba:0});return vai('pedra',0,[O.x+x,h-(TOPO*Math.sin(p)-.15)*n.esc,O.z+z,az+2.9,p,.35],t,ja)};
  n.desce=({vel=.16}={})=>{muda(n,0);n.modo='desce';n.livre=false;n.T=0;n.f=dt=>{n.v+=(vel-n.v)*Math.min(1,dt*1.6);n.q[1]-=n.v*dt;if(topo(n)<-.5){n.livre=true;if(topo(n)<-6){n.some=1;n.f=null}}};return n};
  n.tona=({x=0,z=0,ja,brilho=1,t=1.8,palpebra=1}={})=>{const O=OF();Object.assign(n.al,{palpebra,pupila:.55,pedra:0,barba:0,brilho});const a=Math.atan2(z,-x),R=.42;n.so=1;n.ny=agua(O.x+x,O.z+z).y;// a origem do corpo fica embaixo: o centro do olho é que vai à flor da água
   const pa=[O.x+x-Math.cos(a)*OLHO[0]*n.esc*Math.cos(R),.56*n.esc-OLHO[0]*n.esc*Math.sin(R),O.z+z+Math.sin(a)*OLHO[0]*n.esc*Math.cos(R),a,0,R];// ele vem de baixo, de olho fechado, e só depois abre
   if(!ja){muda(n,0);n.q=pa.slice();n.q[1]-=1.5*n.esc;poeE(n);n.E[PL]=0;n.A.set(n.E)}return vai('tona',0,pa,t,ja)};
  n.vai=({x=0,z=0,vel=.3}={})=>{const O=OF(),p=n.q.slice(),X_=O.x+x,Z_=O.z+z,a=Math.atan2(z,-x),c=n.so?OLHO[0]*n.esc*Math.cos(p[5]):0/* só o olho: é ele que vai ao lugar pedido, e não o corpo atrás dele */,X=X_-Math.cos(a)*c,Z=Z_+Math.sin(a)*c,d=Math.hypot(X-p[0],Z-p[2]);p[0]=X;p[2]=Z;p[3]=a;return vai(n.modo,0,p,d/vel+1.75)};
  n.depe=({x=0,z=0,alto,h=1.2,tomba=.1,t=9,ja}={})=>{const O=OF(),A=alto||m.vulto.alto,az=Math.atan2(x,z);n.so=0;Object.assign(n.al,{pedra:0,barba:.6,tomba:.13});const g=vira(x,z,h,az+(tomba<0?PI:0)+.5,Math.abs(tomba)+.03),y=A-TOPO*n.esc*Math.sin(g[1]),pa=[O.x+x,y,O.z+z,...g];if(!ja&&(n.some||n.modo!='depe')){muda(n,0);n.q=[pa[0],-(TOPO+1.5)*n.esc,pa[2],...g];poeE(n);n.A.set(n.E)}return vai('depe',0,pa,t,ja)};
  n.encosta=({lado=n.lado,x,z,dist,olho,t=7,ja,maos=1,tomba=.16,h=0}={})=>{const zz=z===undefined?(typeof B3!='undefined'?B3[i].eye[2]:0)+.3:z,b=typeof B3!='undefined'?B3[i]:BC.b,hb=b?hbf(b,cl(zz,b.za,b.zf)):.7,xb=x!==undefined?x:lado*(hb+(dist||m.encosta.dist)+OLHO[0]*n.esc+n.eo*.6),yo=olho===undefined?m.encosta.olho:olho;n.lado=lado;n.so=0;n.zv=b?b.eye[2]:0;n.hv=h;Object.assign(n.al,{pedra:0,barba:.2,tomba:.1,vulto:0,palpebra:n.al.palpebra});
   const g=vira(xb,zz-n.zv,n.hv,Math.atan2(-xb,n.zv-zz)+(tomba<0?PI:0),Math.abs(tomba)),pa=[xb,yo-OLHO[2]*n.esc,zz,...g];muda(n,1);if(!ja){n.q=[xb,-(TOPO+1.2)*n.esc,zz,...g];poeE(n);n.A.set(n.E)}vai('encosta',1,pa,t,ja);
   for(const k of n.maos)k.desce();n.maos=[];if(maos)for(const s of[-1,1]){const h=braco({barco:i,lado,z:cl(zz+s*1.15*n.esc,b?b.za+.5:-9,(b?b.zf*.75:9)-(s<0?1.4*n.esc:0)/* na proa as duas batiam no mesmo limite e viravam uma só */),dist:m.bordo.mao[0],alt:m.bordo.mao[1],dobra:1.5,grosso:1.15});h.dono=n;h.sobe({t:t*.7});h.espera=ja?.01:t*.55+(s>0?.7:0);n.maos.push(h)}return n};
  n.debruca=({sobe=.8,tomba=.1,t=3}={})=>{const p=n.q.slice();p[1]+=sobe*n.esc;p[4]-=tomba;return vai('encosta',1,p,t)};
  n.afunda=o=>n.desce(o);n.fica=(o={})=>{const O=OF(),q=n.fr?null:n.q,g=(k,j)=>o[k]!==undefined?o[k]:n.E[j];return vai('fica',0,[g('x',X),g('y',Y),g('z',Z),g('h',H),g('p',P_),g('r',R_)],o.t||4,o.ja)};
  // ---- os braços de pé em volta do barco, a teia entre eles e a boca
  n.ponta=(k,o)=>{let r=n.R[k];if(o===null){if(r){vaiA(r.sai,-.05,r.des||5);r.vai=1}return n}o=o||{};const mr=m.roda;if(!r){const az=o.az===undefined?roda(i,n.lado)[k]||0:o.az;r=n.R[k]={k,az:mov(az),raio:mov(o.raio||mr.abre),alto:mov(o.alto||mr.alto),rk:o.rk||(mr.volta[k]||[0,1])[1],dobra:mov(o.dobra||0),sai:mov(-.05),P:new Float32Array(GH*4),B:new Float32Array(GH*4),b0:[0,0,0],N:new Float64Array(NV*4),f:rd(6.28),j:JEITO[k%8],um:1,des:o.des};vaiA(r.sai,1,o.t||6,o.ja)}r.vai=0;if(r.sai.p<.5)vaiA(r.sai,1,o.t||6,o.ja);for(const c of['az','raio','alto','dobra'])if(o[c]!==undefined)vaiA(r[c],c=='az'?r.az.v+perto_(o.az-r.az.v):o[c],o.t||4,o.ja);return n};
  n.funil=({raio,alto,oposto,teia=m.parede.teia,ergue=0,t=6,ja,dobra}={})=>{const w=m.parede;n.R.forEach(r=>{if(!r||r.vai)return;const s=lad(n,r),a=mi(oposto===undefined?w.oposto||w.alto:oposto,alto||w.alto,sv(-.35,.45,s))+ergue;vaiA(r.raio,raio||m.roda.fecha,t,ja);vaiA(r.alto,a,t,ja);if(dobra!==undefined)vaiA(r.dobra,dobra,t,ja)});vaiA(n.TW,teia+ergue,t,ja);return n};
  n.cerca=({az=0,d=20,alto=9,t=7}={})=>{[[-.34,1.02,.5,.02,0],[.27,.86,.62,.12,2],[.5,1.08,.3,.5,5],[-.17,.8,.16,.3,1]].forEach(([a,r,h,b,k])=>n.ponta(k,{az:az+a,rk:1,raio:d*r,alto:alto*h,dobra:b,t:t*(.7+.2*k)}));return n};
  n.fecha=({q=0,t=2}={})=>{vaiA(n.FE,Math.min(q,.85),t);return n};
  n.boca=o=>{if(o===null){if(n.BO){vaiA(n.BO.sai,0,1.6);n.BO.vai=1}return n}const b=typeof B3!='undefined'?B3[i]:BC.b,{dist=m.boca,x,z=(b?b.eye[2]:0)+.6,abre,t=1.5,ja}=o||{};if(n.BO&&x===undefined&&o.z===undefined){if(n.BO.vai){n.BO.vai=0;vaiA(n.BO.sai,1,2.2,ja)}if(abre!==undefined)vaiA(n.BO.abre,abre,t,ja);return n}if(!n.BO){n.BO={sai:mov(0),abre:mov(0),dist,z,M:new Float32Array(9),P:new Float32Array(3)};vaiA(n.BO.sai,1,2.2,ja)}n.BO.dist=dist;n.BO.x=x;n.BO.z=z;if(n.BO.vai){n.BO.vai=0;vaiA(n.BO.sai,1,2.2,ja)}if(abre!==undefined)vaiA(n.BO.abre,abre,t,ja);return n};
  n.vaza=({t=.35}={})=>{muda(n,0);n.modo='vaza';n.livre=false;n.T=0;const[x0,y0,z0]=n.q,fo=1.3*n.esc/(Math.hypot(x0,z0)||1),R=n.R.map(r=>r&&{r,s:r.sai.v}),D=topo(n)+2;/* escorrega para fora enquanto desce: inclinado, não passa pelo convés */for(const b of n.maos)b.escorrega({t:t*.8});n.f=dt=>{n.T+=dt;const u=cl(n.T/t,0,1);n.q[0]=x0*(1+fo*u);n.q[2]=z0*(1+fo*u);n.q[1]=y0-D*u*u;for(const x of R)if(x){x.r.sai.v=x.r.sai.p=x.s-(x.s+.1)*u*u;x.r.sai.mt=x.r.sai.T}if(n.T>t*.6)for(const b of n.maos)b.fim=1;if(u>=1){n.some=1;n.R=[];n.BO=null;n.maos=[];n.TW=mov(-.6);n.livre=true;n.f=null}};return n};
  NT.push(n);return n}
 // valor que vai de um número a outro com arranque e parada de coisa pesada
 const mov=v=>({v,p:v,de:v,mt:1,T:1,a:v}),vaiA=(m,p,T,ja)=>{if(ja){m.v=m.a=m.p=m.de=p;m.mt=m.T=1;return}if(m.p==p&&m.mt<m.T)return;m.de=m.v;m.p=p;m.mt=0;m.T=Math.max(.05,T)},anda=(m,dt)=>{m.a=m.v;if(m.mt<m.T){m.mt+=dt;m.v=m.de+(m.p-m.de)*rampa(m.mt,m.T)}},ent=(m,k)=>mi(m.a,m.v,k);
 const OLHO=[1.1,-.3,-.1],topo=n=>n.E[Y]+TOPO*n.esc*Math.sin(n.E[P_]),lad=(n,r)=>Math.sin(r.az.v)*n.lado;
 // o lugar é guardado nos eixos do mundo (fr 0) ou nos do barco (fr 1), e então ele anda junto com o barco e sobe e desce com a água
 function poeE(n){const E=n.E,q=n.q,O=OF();if(n.fr){const y=rumoB(),s=Math.sin(y),c=Math.cos(y);E[X]=O.x+q[0]*c+q[2]*s;E[Z]=O.z+q[2]*c-q[0]*s;E[H]=q[3]+y;E[Y]=q[1]+n.ny}else{E[X]=q[0];E[Z]=q[2];E[H]=q[3];E[Y]=q[1]+(n.modo=='tona'?n.ny:0)}E[P_]=q[4];E[R_]=q[5]}
 function muda(n,fr){if(n.fr==fr)return;const O=OF(),E=n.E,q=n.q;if(fr){const y=rumoB(),s=Math.sin(y),c=Math.cos(y),x=E[X]-O.x,z=E[Z]-O.z;n.ny=agua(O.x,O.z).y;q[0]=x*c-z*s;q[2]=x*s+z*c;q[3]=E[H]-y;q[1]=E[Y]-n.ny}else{q[0]=E[X];q[1]=E[Y];q[2]=E[Z];q[3]=E[H]}n.fr=fr}
 function corpoPassa(n,dt){pelePassa(n,dt);n.A.set(n.E);n.T+=n.f?0:dt;const E=n.E,a=n.al,q=n.q;
  if(n.mt<n.mT){n.mt+=dt;const u=rampa(n.mt,n.mT);for(let i=0;i<6;i++)q[i]=n.de[i]+(n.pa[i]-n.de[i])*u;if(n.mt>=n.mT)n.livre=true}if(n.f)n.f(dt);
  if(n.fr||n.modo=='tona'){const g=agua(E[X],E[Z]).y;n.ny+=(g-n.ny)*Math.min(1,dt*2.2)}poeE(n);
  // de costas para a pressa: a cabeça também vai virando para a pessoa, bem depois do olho
  if(n.modo=='encosta'&&n.livre&&!qA){const p=n.olhar=='voce'&&voce();if(p){const y=rumoB(),O=OF(),s=Math.sin(y),c=Math.cos(y),x=p[0]-O.x,z=p[2]-O.z,X_=x*c-z*s,Z_=x*s+z*c,F=Math.atan2(-(Z_-q[2]),X_-q[0])-q[3]+(n.hv||0);q[5]+=cl(perto_(F-q[5]),-.3,.3)*dt*.35}}
  for(const h of n.maos)if(h.espera>0){h.espera-=dt;if(h.espera<=0)h.pega({t:h.espera<-1?1:3})}
  const vai=(i,x,w)=>{E[i]+=(x-E[i])*Math.min(1,dt*w)};
  // pálpebra: devagar. pupila: fecha em 0,6 s com a luz, e demora para abrir
  if(n.pi){const p=n.pi;p.t+=dt;const x=p.t<p.a?p.de*(1-sv(0,p.a,p.t)):p.t<p.a+p.b?0:p.p*sv(0,p.c,p.t-p.a-p.b);E[PL]=x;if(p.t>p.a+p.b+p.c)n.pi=null}else vai(PL,a.palpebra,1.5);vai(PU,a.pupila,a.pupila<E[PU]?4.5:1.1);
  n.resp+=dt*(1-qt)*2*PI/9;const r=Math.max(0,Math.sin(n.resp));E[EN]+=((a.enche+r*r)*1-E[EN])*Math.min(1,dt*2);vai(PD,a.pedra,4);vai(TB,a.tomba,.8);vai(BA,a.barba,.8);vai(VU,a.vulto,2);vai(SO,a.sombra*(1-qt),2);vai(BR_,a.brilho,3);
  // o olho: vai atrás do que segue com atraso, e fica nele
  const al=n.olhar=='voce'?voce():n.olhar;let gx=0,gy=0;if(al){const w=n.olho(),M=n.M,dx=al[0]-w[0],dy=al[1]-w[1],dz=al[2]-w[2],D=Math.hypot(dx,dy,dz)||1;gx=(dx*M[6]+dy*M[7]+dz*M[8])/D;gy=(dx*M[3]+dy*M[4]+dz*M[5])/D;const q=Math.hypot(gx,gy);if(q>.78){gx*=.78/q;gy*=.78/q}}const w=Math.min(1,dt*3/Math.max(n.atr,.05));n.gx=(n.gx||0)+(gx-(n.gx||0))*w;n.gy=(n.gy||0)+(gy-(n.gy||0))*w;E[GH_]+=(n.gx-E[GH_])*w;E[GV]+=(n.gy-E[GV])*w;
  anda(n.TW,dt);anda(n.FE,dt);if(n.BO){anda(n.BO.sai,dt);anda(n.BO.abre,dt);if(n.BO.vai&&n.BO.sai.v<.01)n.BO=null}for(let k=0;k<n.R.length;k++){const r=n.R[k];if(!r)continue;for(const c of['az','raio','alto','dobra','sai'])anda(r[c],dt);r.um=Math.max(.15,r.um-dt*.05);if(r.vai&&r.sai.mt>=r.sai.T)n.R[k]=null}}
 // ---- a barba: oito braços grossos que caem retos da cabeça e entram na água. comp: até onde vale a pena desenhar
 const PHI=[];for(let i=0;i<BRC;i++)PHI.push((i+.5)/BRC*2*PI);
 const CURTO=2;// este foi arrancado há muito tempo, na metade
 function barba(n,E,t){const M=n.M,p=n.pos,e=n.esc,ba=E[BA],alt=Math.max(.3,E[Y]-.8*e-n.ag[0]),cai=Math.max(0,M[7]);n.alto_=alt;
  for(let i=0;i<BRC;i++){const q=n.L[i],f=PHI[i],sx=Math.sin(f),cy=Math.cos(f),F=i*1.93+.4,L=i==CURTO?Math.min(2.5*e,alt+3*e):Math.min(11*e,alt+3.4*e),d=L/(NV-1),P=q.P,ax=(sx<0?1.25:.95)*sx,ay=1.38*cy;
   let x=M[0]*ax*e+M[3]*ay*e-M[6]*.8*e,y=M[1]*ax*e+M[4]*ay*e-M[7]*.8*e,z=M[2]*ax*e+M[5]*ay*e-M[8]*.8*e;const rx=M[0]*sx+M[3]*cy,ry=M[1]*sx+M[4]*cy,rz=M[2]*sx+M[5]*cy;
   for(let j=0;j<NV;j++){const u=j/(NV-1),o=(j+1)*4,s=u*L/e;P[o]=x+p[0];P[o+1]=y+p[1];P[o+2]=z+p[2];
    // tronco na raiz; o cortado acaba redondo
    let r=grossura(11-s)*.5*1.24*(1+.05*Math.sin(s*4.1+F*3));if(i==CURTO)r*=Math.sqrt(Math.max(.02,1-Math.pow(u,7)));P[o+3]=Math.max(r*e,.01);
    // abre um pouco para fora, como barba molhada, e volta a cair reto
    const ab=(.1+.62*ba)*(1-sv(1.9,4.6,s)*.9)*(.95+.4*Math.sin(F*2.7)),w=(1-.5*ba)*.05*(1+.4*s)*Math.sin(t*.62-s*.35+F*2.1)*sv(0,3,s),k=.07*Math.sin(s*1.35+F*3.1)*sv(.4,2,s),tx=-rz,tz=rx;
    let dx=rx*ab+tx*(w+k),dy=-1,dz=rz*ab+tz*(w+k);if(cai<.8){const g=cai/.8;dx=mi(-M[6]+rx*.1,dx,g);dy=mi(-M[7]+ry*.1,dy,g);dz=mi(-M[8]+rz*.1,dz,g)}const l=d/Math.hypot(dx,dy,dz);x+=dx*l;y+=dy*l;z+=dz*l}
   q.b0[0]=-rx;q.b0[1]=-ry;q.b0[2]=-rz;eixos(P,q.B,q.b0,0);q.L=L;
   // a teia desce colada neles até perto da água, com a beira em arcos
   const fim=cl((alt*1.45+.5*e)/L,.12,.9);for(let j=0;j<5;j++){const g=j/4*fim*(NV-1),a=Math.min(NV-2,Math.floor(g)),h=g-a,o=(a+1)*4,k=(i*5+j)*4;for(let c=0;c<4;c++)n.WB[k+c]=mi(P[o+c],P[o+4+c],h)}}
  // onde falta braço a teia vai pendurada do vizinho
  {const a=CURTO,b=(CURTO+1)%BRC,c=(CURTO+BRC-1)%BRC;for(let j=2;j<5;j++)for(let k=0;k<3;k++){const o=(a*5+j)*4+k;n.WB[o]=mi(n.WB[o],(n.WB[(b*5+j)*4+k]+n.WB[(c*5+j)*4+k])*.5,(j-1)/3)}}}
 // ---- um braço de pé em volta do barco. Da linha d'água para cima a forma é sempre a mesma: quando a água some, só aparece mais braço embaixo
 // A ponta enrola e desenrola devagar, cada braço na sua hora (JEITO). O comprimento não muda com isso: enrolando, ele fica mais baixo
 const D3=new Float64Array(3);
 function dePe(n,r,k,t){t*=Math.sqrt(3.1/n.med.roda.alto)/* braço maior, tudo nele mais devagar */;const s=ent(r.sai,k),e=n.esc,O=OF(),yaw=rumoB(),a=yaw+ent(r.az,k),R=ent(r.raio,k)*r.rk,j_=r.j,H=Math.max(.3,ent(r.alto,k)*mi(.45+.55*j_[3],j_[3],cl((ent(r.raio,k)/n.med.roda.abre-.75)*4,0,1))),fe=ent(n.FE,k)*sv(-.2,.6,lad(n,r)),d=cl(ent(r.dobra,k)*j_[5]+fe*1.15,0,1.7),cz=n.med.meio,sa=Math.sin(a),ca=Math.cos(a),cx=cz*Math.sin(yaw),c2=cz*Math.cos(yaw),X_=cx+sa*R,Z_=c2+ca*R,am=1-.9*qt,f=r.f,tw=(j_[1]+j_[4]*.9*Math.sin(t*.37+f))*n.lado/* os dois ao lado da popa se torcem para longe do casco */;
  // y_: 0 mais aberta, 1 enrolada, e fica um pouco parada enrolada. De todo esticada nunca: lisa e em pé ela virava um chifre. en: quanto enrola agora, u0: de onde em diante. Debruçado no barco (d grande) ele enrola menos e para dentro
  const y_=sv(.02,.84,.5+.5*Math.sin(2*PI*t/j_[7]+f)),pl=j_[8]*n.lado*(1-.45*cl(d-.3,0,1)),cp=Math.cos(pl),sp=Math.sin(pl),m=40,
   ang=u=>-.1*(1-Math.min(d,1))*Math.sin(PI*u)+d*(.2*u+1.15*u*u*u)+am*u*(.11*Math.sin(t*.47-1.6*u+f)+.06*Math.sin(t*.29-2.6*u+f*2.3)),la=u=>tw*(.35*u*u-.42*Math.sin(PI*u)+mi(.8,.4,cl(d-.2,0,1))*u*u*u)+am*u*(.13*Math.sin(t*.41-2*u+f*3.1)+.03*Math.sin(t*.9-3.5*u+f)),
   rumo_=(u,y)=>{const A=ang(u),B=la(u),sA=Math.sin(A),cA=Math.cos(A),sB=Math.sin(B),cB=Math.cos(B),u0=mi(.66,.5,y),q=u>u0?(j_[0]+j_[6]*y)*(1-.3*cl(d-.5,0,1))*Math.pow((u-u0)/(1-u0),1.6):0,c=Math.cos(q),g=Math.sin(q);D3[0]=sA*cB*c+(cA*cp-sA*sB*sp)*g;D3[1]=cA*cB*c-(sA*cp+cA*sB*sp)*g;D3[2]=sB*c+cB*sp*g};
  // o comprimento sai da ponta quase aberta: é aí que ele chega à altura pedida
  let y=0,top=.01;for(let i=0;i<m;i+=2){rumo_((i+1)/m,.25);y+=D3[1]*2/m;if(y>top)top=y}const L=H/Math.max(top,.3),q=L/m,dy=-(1-s)*(H+1.2*e),fu=4*e+n.med.cava.funda*1.6;
  // a parte de baixo fecha devagar para o meio: é a parede do funil
  nl=0;for(let i=0;i<10;i++){const u=1-i/10,w=u*u*.24*R;poe(X_-sa*w,-u*fu+dy,Z_-ca*w)}let x=X_,z=Z_;y=dy;poe(x,y,z);for(let i=0;i<m;i++){rumo_((i+.5)/m,y_);const h=D3[0]*q,l=D3[2]*q;x+=-sa*h+ca*l;z+=-ca*h-sa*l;y+=D3[1]*q;poe(x,y,z)}
  const N=r.N;reparte(N);let to=-9;for(let i=0;i<NV;i++){const o=i*4,sm=N[o+3]/e;if(N[o+1]>to)to=N[o+1];N[o+3]=Math.max(.01,grossura(sm)*.5*e*j_[2]*1.15*(.1+.9*sv(-.1,1.25,sm))*(1+.05*Math.sin(sm*3+f)))}r.to=to;foraDoCasco(N);const P=r.P;for(let i=0;i<NV;i++)for(let c=0;c<4;c++)P[(i+1)*4+c]=N[i*4+c];r.b0[0]=-sa;r.b0[1]=0;r.b0[2]=-ca;eixos(P,r.B,r.b0,-pl*.55)/* as ventosas vão para o lado de dentro da volta */;
  r.y0=dy;r.X=X_;r.Z=Z_;const g=agua(X_+O.x,Z_+O.z);r.agy=g.y;r.aix=g.ix;r.aiz=g.iz;r.agr=.3*e;r.fora=0;r.cx=2;for(let i=1;i<NV;i++){const o=i*4,A=N[o+1],B=N[o-3],w=g.y;if(A>w&&B<=w){const f=(w-B)/Math.max(A-B,1e-6);r.agr=mi(N[o-1],N[o+3],f);r.px=mi(N[o-4],N[o],f);r.pz=mi(N[o-2],N[o+2],f);r.cx=(i-1+f)/(NV-1);r.fora=1;break}}}
 // a teia do funil: cinco pontos em cada braço, da água até a altura pedida
 function teiaR(n,k){const yt=ent(n.TW,k);n.teia=0;let c=0;for(let i=0;i<n.R.length;i++){const r=n.R[i];if(!r)return;c++;const yb=Math.min(r.agy,0)-.9*n.esc,y1=Math.min(yt+r.y0,r.to-.25);if(y1<r.agy+.06){if(i==0&&n.R.length<2)return}for(let j=0;j<5;j++){const y=mi(yb,Math.max(y1,yb+.05),j/4),o=(i*5+j)*4;let q=1;while(q<NV-1&&r.P[(q+1)*4+1]<y)q++;const a=q*4,A=r.P[a+1],B=r.P[a+5],f=cl((y-A)/Math.max(B-A,1e-5),0,1);for(let x=0;x<4;x++)n.WR[o+x]=mi(r.P[a+x],r.P[a+4+x],f)}if(y1>r.agy)n.teia++}if(c<3||c>8)n.teia=0;n.vaos=c==8&&!n.med.roda.aberta?8:c-1;for(let i=c;i<8;i++)for(let x=0;x<20;x++)n.WR[i*20+x]=n.WR[(c-1)*20+x]}
 const EV=new Float64Array(NE);
 function corpoArruma(n,k){const E=n.E,A=n.A,O=OF(),t=n.t-(1-k)*DT*(1-qt),e=n.esc;for(let i=0;i<NE;i++)EV[i]=mi(A[i],E[i],k);giro(EV[H],EV[P_],EV[R_],n.M);for(let i=0;i<9;i++)n.MF[i]=n.M[i];n.pos[0]=EV[X]-O.x;n.pos[1]=EV[Y];n.pos[2]=EV[Z]-O.z;const g=agua(EV[X],EV[Z]);n.ag[0]=g.y;n.ag[1]=g.ix;n.ag[2]=g.iz;
  n.vis=!n.some;if(n.vis&&!n.so)barba(n,EV,t);if(n.so)giro(EV[H],0,0,n.MT);n.mo[0]=EV[PD];n.mo[1]=EV[EN]*.04*(1-EV[PD]);n.mo[2]=t*.9%(2*PI);n.mo[3]=.05*(1-qt);const vx=EV[TB];n.co[0]=vx*.55;n.co[1]=vx*.8;n.v_=EV[VU];n.k_=EV[SO];
  // olho: para onde olha, o nível do horizonte no disco dele e o ponto do lampião
  const M=n.M,o=n.oc||(n.oc=[0,0,0]),x=OLHO[0]*e,y=OLHO[1]*e,z=OLHO[2]*e;for(let c=0;c<3;c++)o[c]=n.pos[c]+M[c]*x+M[3+c]*y+M[6+c]*z;n.olh[0]=EV[GH_];n.olh[1]=EV[GV];n.olh[2]=EV[PL];n.olh[3]=EV[PU];const ux=M[7],uy=M[4],ul=Math.hypot(ux,uy)||1;n.lev[0]=ux/ul;n.lev[1]=uy/ul;n.bri=EV[BR_];
  for(const r of n.R)if(r)dePe(n,r,k,t);teiaR(n,k);
  if(n.BO){const b=n.BO,l=n.lado,s=ent(b.sai,k),ab=ent(b.abre,k),xb=b.x===undefined?l*(larg(b.z)+b.dist):b.x,h=rumoB(),v=fp()?FP.campo.olho:null;b.P[0]=xb*Math.cos(h)+b.z*Math.sin(h);b.P[2]=b.z*Math.cos(h)-xb*Math.sin(h);const w=agua(b.P[0]+O.x,b.P[2]+O.z);b.P[1]=w.y-(1-s)*1.1*e;b.w=w.y;b.ix=w.ix;b.iz=w.iz;b.ab=ab;const H_=v?Math.atan2(v[0]-b.P[0],v[2]-b.P[2]):h-l*PI/2;giro(H_,-.42,0,b.M)}}// virada para quem olha da borda

 // ---------- Malhas ----------
 // vértice: p (3), m (3), n (3), a (4: ao longo, tipo, parte, extra), q (2 da pele). m é a segunda forma, para onde p vai: na pele é a pedra (papila levantada, nadadeira colada); na boca é ela aberta
 // tipos: 0 pele do corpo, 1 pele do braço, 2 ventosa, 3 gancho, 4 olho, 5 teia, 6 lábio, 7 dentro do manto, 8 bico, 9 garganta
 const NVE=15,saco=()=>({v:[],I:[],n:0}),nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},pt=(o,p,n,a,q,m)=>{n=nrm(n);m=m||p;o.v.push(p[0],p[1],p[2],m[0],m[1],m[2],n[0],n[1],n[2],a[0],a[1],a[2]||0,a[3]||0,q[0],q[1]);return o.n++};
 // rede de (na+1) por (nb+1) pontos que já entraram a partir de y0
 const rede=(o,y0,na,nb)=>{for(let j=0;j<na;j++)for(let i=0;i<nb;i++){const a=y0+j*(nb+1)+i,b=a+1,c=a+nb+1,d=c+1;o.I.push(a,b,c,b,d,c)}};
 const sorteio=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 // ruído macio de nx por ny células em w por h pontos, sem emenda
 const ruido=(w,h,nx,ny,R)=>{const c=Float32Array.from({length:nx*ny},R);return(x,y)=>{x=((x/w*nx)%nx+nx)%nx;y=((y/h*ny)%ny+ny)%ny;const i=x|0,j=y|0,u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),I=(i+1)%nx,J=(j+1)%ny;return mi(mi(c[j*nx+i],c[j*nx+I],a),mi(c[J*nx+i],c[J*nx+I],a),b)}};
 // Medidas do corpo na escala do bote (18 m). Origem no meio da cabeça, entre os olhos; +z é a ponta do manto. [z, meia largura, meia altura]
 // Um sino só, da ponta à raiz dos braços: nada de pescoço nem de degrau, e a cabeça é o lugar mais largo
 const TOPO=5.42,FUN=-1.5,PERF=[[TOPO,.04,.04],[5.26,.15,.15],[4.9,.33,.33],[4.4,.53,.55],[3.8,.72,.78],[3.1,.9,1.01],[2.4,1.05,1.2],[1.7,1.16,1.36],[1.1,1.22,1.5],[.44,1.25,1.62]],CAB=[[.44,1.25,1.62],[0,1.28,1.72],[-.4,1.29,1.78],[-.8,1.27,1.8],[-1.15,1.2,1.74],[FUN,1.05,1.5]];
 const medio=(L,z)=>{for(let i=0;i<L.length-1;i++)if(z<=L[i][0]&&z>=L[i+1][0]){const f=(z-L[i+1][0])/(L[i][0]-L[i+1][0]);return[mi(L[i+1][1],L[i][1],f),mi(L[i+1][2],L[i][2],f)]}const e=z>L[0][0]?L[0]:L[L.length-1];return[e[1],e[2]]};
 const lZ=z=>cl((TOPO-z)/(TOPO+1.2)*.45,0,.45);
 // pele: quadrada, 512 na imagem completa e 256 na leve. As linhas de 0 a VCP são a volta do corpo, a partir do dorso, e as colunas vão da ponta à raiz dos braços. O resto são as nadadeiras
 const PW=()=>FP_leve()?256:512,FP_leve=()=>typeof FP!='undefined'&&FP.leve,VCP=.6875,uvC=(z,a)=>[((TOPO-z)/(TOPO-FUN)*254+1)/256,(cl(a/(2*PI),0,1)*(VCP*256-2)+1)/256];
 // alturas dos anéis da malha: juntos em volta do olho e da dobra, que é o que se vê de perto
 const ANEL=[[TOPO,5.28,4.95,4.5,3.95,3.35,2.75,2.15,1.65,1.25,.98,.8,.62,.44,.26,.05,-.2,-.48,-.8,-1.15,FUN],[TOPO,5.1,4.5,3.7,2.8,1.95,1.25,.85,.62,.44,.18,-.2,-.7,FUN],[TOPO,4.6,3.2,1.7,.44,-.3,FUN]];
 function malhaCorpo(nv){const o=saco(),la=[20,14,9][nv],R=sorteio(71),n1=ruido(1,7,5,7,R),n2=ruido(1,7,9,17,R),n3=ruido(1,7,6,9,R);
  // caroço: o bicho é velho, nada nele é redondo. pedra: a mesma pele, armada em rocha
  const caro=(a,z)=>1+.15*(n1(a/2/PI,z+1.6)-.5)+.05*(n2(a/2/PI,z+1.6)-.5),pedra=(a,z)=>{const r=1-Math.abs(2*n3(a/2/PI,z+1.6)-1);return .8+.34*r*r+.42*(n2(a/2/PI,z+1.6)-.5)+.5*sv(2.6,-.4,z)};
  // do lado de lá do olho e nas costas ele é mais cheio. A dobra de cima do olho atravessa a cabeça em diagonal e passa por cima dele; em volta do olho a cabeça afunda
  const dobra=(c,z)=>Math.exp(-(((z-(.66-.34*c))/.17)**2)),cova=(y,z)=>Math.exp(-((z-OLHO[2]+.08)**2+(y-OLHO[1])**2*.7)/.3);
  const pele=(a,z)=>{const[x,y]=medio(z>.44?PERF:CAB,z),s=Math.sin(a),c=Math.cos(a),ponta=z>TOPO-.3,k=ponta?1:caro(a,z),d=ponta?.9:pedra(a,z),Y_=c*y*k*(c>0?1+.12*Math.exp(-(((z-.3)/1.3)**2)):1),f=sv(.1,.6,s)*(ponta?0:1),X_=s*x*k*(s<0?1+.26*sv(4.8,2.2,z):1)+f*(.2*dobra(c,z)-.16*cova(Y_,z)-.1*Math.exp(-(((z-(.34-.34*c))/.12)**2)));
   // a ponta: pele velha em pregas fundas, cada uma até onde quer, e caída para um lado. Lisa e reta ela parecia um cone
   const po=sv(2.9,4.7,z),pr=ponta?1:1-po*(.34*Math.pow(.5+.5*Math.sin(a*5+1.9*Math.sin(a*2+z*.8)),2)-.1),cai=.3*Math.pow(sv(3.6,TOPO+.5,z),1.5);
   return[[X_*pr-cai*.55,Y_*pr+cai,z+.09*(n2(a/2/PI+.3,z+1.6)-.5)+(ponta?0:po*.16*Math.sin(a*3+z*2))],[s*x*d,c*y*.82*d,z+.5*(n1(a/2/PI+.5,z+1.6)-.5)*sv(TOPO,TOPO-1,z)],[s*y,c*x,0]]};
  const loft=(Q,pa)=>{const y0=o.n,m=Q.length;for(let j=0;j<m;j++)for(let i=0;i<=la;i++){const a=i/la*2*PI,z=Q[j],e=.06,g=i==la?0:a,[p,q]=pele(g,z),A=pele(g,Math.min(TOPO,z+e))[0],B=pele(g,Math.max(FUN,z-e))[0],C=pele(g-.12,z)[0],D=pele(g+.12,z)[0],u=[D[0]-C[0],D[1]-C[1],D[2]-C[2]],v=[A[0]-B[0],A[1]-B[1],A[2]-B[2]];// a normal sai da própria forma: é ela que mostra a dobra
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[0]*Math.sin(a)+n[1]*Math.cos(a)<0)n=n.map(w=>-w);if(j==0&&!pa)n=[0,0,1];pt(o,p,n,[lZ(z),0,pa,0],uvC(z,a),q)}rede(o,y0,m-1,la)};
  const AN=ANEL[nv];loft(AN.filter(z=>z>=.44),0);loft(AN.filter(z=>z<=.44),2);
  // nadadeiras: moles, caem como as abas de uma capa velha (p); coladas ao manto na pedra (m). A de cá é larga e tem um rasgo fundo; a outra é curta e dobrada
  {const nz=[14,9,5][nv],nx=[4,3,2][nv];for(const l of[-1,1]){const y0=o.n;for(let j=0;j<=nz;j++){const v=j/nz,z0=l<0?mi(4.75,.95,v):mi(4.2,1.2,v),X0=medio(PERF,z0),c=(.04+(l<0?3.3:2.5)*Math.pow(Math.sin(PI*Math.pow(mi(0,.985,v),l<0?.8:1.1)),.7))*(l>0?(1-.28*Math.exp(-(((v-.7)/.06)**2)))*(1-.5*Math.exp(-(((v-.2)/.045)**2))):(1-.55*Math.exp(-(((v-.56)/.05)**2)))*(1-.6*Math.exp(-(((v-.19)/.05)**2))))*(1+.07*Math.sin(v*17+l));
    for(let i=0;i<=nx;i++){const u=i/nx,f0=l>0?.35:.12,f1=l>0?1.3:1.45,g=t=>f0+f1*t;// ângulo de queda ao longo da pele: sai quase na horizontal e acaba caindo reto
      const sx=(Math.sin(g(u))-Math.sin(g(0)))/f1,sz=-(Math.cos(g(u))-Math.cos(g(0)))/f1,x=X0[0]*(l<0?1.1:.94)+c*Math.max(sx,0),dz=c*sz,do_=.1+u*(.2+.2*Math.sin(v*11+l*2))+.07*u*Math.sin(v*23),q=.35+c*u*.8/Math.max(X0[0],.3);
      const a=l*(PI/2-Math.min(q,1.45));pt(o,[l*x,do_*(1-.35*v),z0-dz],[l*Math.sin(g(u))*.9,.45,Math.cos(g(u))],[lZ(z0),0,1,u],[(1.5+v*150)/256,VCP+(2+u*(256-VCP*256-4))/256],[Math.sin(a)*X0[0]*1.05,Math.cos(a)*X0[1]*.9,z0-.12*u])}}rede(o,y0,nz,nx)}}
  // papilas: bicos de pele. Baixas são rugas; levantadas são pedra
  if(nv<2){const N=[40,24][nv];for(let k=0;k<N;k++){const z=k%3?mi(-.6,1.5,R()):mi(1.2,4.6,R()),a=R()*2*PI;if(z<1.1&&Math.sin(a)>.35)continue;/* nenhuma no rosto dele */const w=mi(.06,.12,R()),h=mi(.04,.09,R()),H=mi(.12,.34,R())*(z>3?.6:1),y0=o.n,ca=pele(a,z),n=nrm(ca[2]),t=[Math.cos(a),-Math.sin(a),0];
    for(let i=0;i<3;i++){const b=i/3*2*PI,e=(c,W)=>[c[0]*.96+t[0]*Math.sin(b)*W,c[1]*.96+t[1]*Math.sin(b)*W,c[2]+Math.cos(b)*W];pt(o,e(ca[0],w),[n[0]*.6+t[0]*Math.sin(b),n[1]*.6+t[1]*Math.sin(b),Math.cos(b)],[lZ(z),0,3,0],uvC(z,a),e(ca[1],w*2.4))}
    const m=pt(o,[ca[0][0]+n[0]*h,ca[0][1]+n[1]*h,ca[0][2]-h*.6],n,[lZ(z),0,3,1],uvC(z+.03,a),[ca[1][0]+n[0]*H,ca[1][1]+n[1]*H,ca[1][2]+H*.5]);for(let i=0;i<3;i++)o.I.push(y0+i,y0+(i+1)%3,m)}}
  return o}
 // olho: dobras de pele em volta e o globo no meio. Centro em 0, +x para fora, raio do olho 1. q: lugar no disco, 1 é a beira do que se vê
 function malhaOlho(ne){const o=saco(),R=sorteio(5),n=ruido(1,1,7,3,R),A=[[1.92,-.75,2.1],[1.6,-.06,1.7],[1.36,.24,1.42],[1.18,.16,1.2],[1,.24,1],[.6,.46,.6],[0,.55,0]];A.forEach(([r,h,u],j)=>{const B=A[Math.max(0,j-1)],C=A[Math.min(A.length-1,j+1)],dr=B[0]-C[0]||1,dh=C[1]-B[1];for(let i=0;i<=ne;i++){const a=i/ne*2*PI,b=(i%ne)/ne,s=Math.sin(a),c=Math.cos(a),k=j<4?1+.2*(n(b,j*.27)-.5):1,g=j&&j<4?.26*(n(b,.5+j*.2)-.4)+Math.max(0,s)*[0,.1,.36,.1][j]:0;pt(o,[h+g,c*r*k,s*r*k],[1,c*dh/dr*1.2,s*dh/dr*1.2],[.4,4,j<4?0:1,0],[s*u,c*u])}});rede(o,0,A.length-1,ne);return o}
 // o pedaço de testa que sobe com o olho quando ele só espia (n.tona): um lombo torto, fechado, com uma prega grossa por cima do olho e um ombro do lado do manto. A beira é onde a água o corta.
 // Origem no meio do olho, +x para o barco, y para cima, z para a ponta do manto. Metros na escala do bote
 const TES={x:1.02,y:.9,z:1.7,f:.44};
 function malhaTesta(nf,np){const o=saco(),R=sorteio(44),n1=ruido(1,1,5,4,R),n2=ruido(1,1,13,9,R),a0=Math.atan2(1,OLHO[1]/1.5),g=(a,b,c)=>Math.exp(-(((a-b)/c)**2)),P=(f,w)=>{const u=f/PI,v=w/PI+.5,k=1+.34*(n1(u+.4,v*.97)-.5)+.1*(n2(u+.4,v*.97)-.5)+.2*g(f,TES.f+.6+.25*w,.13)*g(w,0,.5)-.07*g(f,TES.f+.86+.25*w,.1)*g(w,0,.6)+.07*g(f,TES.f+1.1-.3*w,.09)-.1*g(f,TES.f,.45)*g(w,0,.42)+.3*g(w,.72,.26)*g(f,1.75,.55)-.16*g(w,-.6,.2)*g(f,1.3,.7),c=Math.cos(w)*k;
   return[TES.x*(Math.cos(f)*c-Math.cos(TES.f))-.04,TES.y*(Math.sin(f)*c-Math.sin(TES.f)),TES.z*Math.sin(w)*(.8+.2*k)]},e=.04;
  for(let j=0;j<=np;j++)for(let i=0;i<=nf;i++){const w=(j/np-.5)*PI,f=mi(-.7,PI+.5,i/nf),h=cl(w,-1.5,1.5),A=P(f-e,h),B=P(f+e,h),C=P(f,h-e),D=P(f,h+e),p=P(f,w),u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[D[0]-C[0],D[1]-C[1],D[2]-C[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[0]*Math.cos(f)+n[1]*Math.sin(f)+n[2]*Math.sin(w)<0)n=n.map(q=>-q);const z=cl(OLHO[2]+p[2]*.9,FUN+.05,TOPO);pt(o,p,n,[lZ(z),0,2,0],uvC(z,cl(a0-(f-TES.f)*.6,.02,6.2)))}rede(o,0,np,nf);return o}
 // uma volta da pele do braço são 8 fileiras de ventosas. DV: de uma fileira à outra
 const FIL=56,DV=1/FIL,uvB=(v,a,k=1)=>[.5+a/(2*PI),v*FIL/8*k];
 // braço reto: x e y na seção (em raios; +y é o lado das ventosas), z ao longo (em raios). A curva vem no vértice.
 // pe: quantas vezes a pele se repete ao longo; a barba é curta e grossa, e com 1 a pele saía espremida em tijolinhos
 // an, la: anéis e lados. ve: [de, até, lados] ventosas em relevo; di: [de, até, de quantas em quantas] ventosas em disco; ga: [de, até, quantos] ganchos. Os anéis se juntam para o lado da ponta, onde o braço dobra
 function malhaBraco({an=16,la=6,ve,di,ga,pe=1}){const o=saco(),R=sorteio(19),nr=ruido(1,1,5,an,R);for(let j=0;j<=an;j++){const x=j/an,v=x+.1*Math.sin(PI*x);for(let i=0;i<=la;i++){const a=(i/la-.5)*2*PI,s=Math.sin(a),c=Math.cos(a),k=1+.2*(nr((i%la)/la,x)-.5)*(c>.3?.3:1);pt(o,[s*k,(c>0?c*.82:c*1.04)*k,0],[s,c>0?c*1.2:c,0],[v,1,0,0],uvB(v,a,pe))}}rede(o,0,an,la);
  // ventosas de bicho velho: tamanhos diferentes, um pouco fora da linha, e algumas que se perderam
  const RV=sorteio(8),cada=(de,ate,p,f)=>{for(let k=Math.ceil(de*FIL);k<ate*FIL;k+=p)for(const l of[-1,1]){const g=RV(),h=RV(),e=RV();if(g>.15)f((k+(l>0?.75:.25)*p+(h-.5)*.36)*DV,l,.56+.5*e+(h>.86?.14:0),(g-.5)*.2)}};
  if(ve)cada(ve[0],ve[1],1,(v,l,K,J)=>{const n=ve[2],cx=l*.46+J,cy=.63,ox=l*.32,oy=.947,ex=oy,ey=-ox,y0=o.n;for(const[r,h,g,k]of[[.42*K,-.12,.9,1],[.36*K,.2,.5,.84]])for(let i=0;i<n;i++){const a=i/n*2*PI,c=Math.cos(a)*r,s=Math.sin(a)*r;pt(o,[cx+ex*c+ox*h,cy+ey*c+oy*h,s],[ex*c*g/r+ox*(1-g),ey*c*g/r+oy*(1-g),s*g/r],[v,2,k,v],[Math.cos(a)*k,Math.sin(a)*k])}const m=pt(o,[cx-ox*.06,cy-oy*.06,0],[ox,oy,0],[v,2,0,v],[0,0]);for(let i=0;i<n;i++){const a=y0+i,b=y0+(i+1)%n;o.I.push(a,b,a+n,b,b+n,a+n,a+n,b+n,m)}});
  if(di)cada(di[0],di[1],di[2],(v,l,K,J)=>{const cx=l*.46+J,cy=.63,ox=l*.32,oy=.947,ex=oy,ey=-ox,h=.16,r=.4*K*(di[2]>1?1.3:1),y=[];for(const[c,s]of[[-1,-1],[1,-1],[1,1],[-1,1]])y.push(pt(o,[cx+ex*c*r+ox*h,cy+ey*c*r+oy*h,s*r],[ox,oy,0],[v,2,1.5,K],[c,s]));o.I.push(y[0],y[1],y[2],y[0],y[2],y[3])});
  // ganchos entre as fileiras: curvos, com a ponta virada para a raiz do braço
  if(ga)for(let k=0;k<ga[2];k++){const v=mi(ga[0],ga[1],(k+.5)/ga[2]),l=k%2?.13:-.13,y0=o.n;for(let i=0;i<3;i++){const a=i/3*2*PI;pt(o,[l+Math.sin(a)*.15,.72,Math.cos(a)*.17],[Math.sin(a),.2,Math.cos(a)],[v,3,0,v],[.5,.5])}const m=pt(o,[l*.7,1.24,-.36],[0,.6,-1],[v,3,1,v],[.5,.5]);for(let i=0;i<3;i++)o.I.push(y0+i,y0+(i+1)%3,m)}
  return o}
 // teia: p = braço, quanto do vão, quanto do comprimento
 function malhaTeia(nx,nl){const o=saco();for(let i=0;i<8;i++){const y0=o.n;for(let j=0;j<=nl;j++)for(let k=0;k<=nx;k++)pt(o,[i,k/nx,j/nl],[0,1,0],[.42+.4*j/nl,5,j/nl,k/nx],[i*.37+k/nx*.5,j/nl]);rede(o,y0,nl,nx)}return o}
 // boca: monte de carne enrugada na flor da água, o lábio e as duas pontas do bico no fundo. p: fechada, m: aberta. y para cima, raio do lábio 1; +z vira para o barco
 function malhaBoca(la){const o=saco(),R=sorteio(33),nr=ruido(1,1,9,5,R),A=[[4.6,-2.6,4.7,-2.6,6],[3.1,-.5,3.2,-.45,6],[2.15,.1,2.3,.12,6],[1.5,.42,1.72,.46,6],[1.1,.72,1.36,.8,6],[.72,.86,1.12,.98,6],[.4,.7,.94,.86,6],[.16,.35,.8,.4,9],[.05,-.3,.55,-.7,9],[0,-.9,0,-1.7,9]];
  A.forEach(([r,y,R_,Y,tp],j)=>{const B=A[Math.max(0,j-1)],C=A[Math.min(A.length-1,j+1)],dr=B[0]-C[0]||1,dh=C[1]-B[1];for(let i=0;i<=la;i++){const a=i/la*2*PI,s=Math.sin(a),c=Math.cos(a),g=j<8?(nr((i%la)/la,j*.19)-.5):0,ru=(i%2?1:-1)*(j>1&&j<8?.09:0),k=1+.22*g+ru*.5;pt(o,[s*r*k,y+.3*g+ru*(j>4?1.3:1),c*r*k],[s*dh/dr*1.4,1,c*dh/dr*1.4],[cl(j/9,0,1),tp,cl(1-r/2.2,0,1),0],[1.27-.54*r/4.4,a/2/PI*5],[s*R_*(1+.18*g+ru*.25),Y+.26*g+ru*.8,c*R_*(1+.18*g+ru*.25)])}});rede(o,0,A.length-1,la);
  // bico: duas lâminas curvas, uma por cima da outra, de lado para o barco para se ver a ponta. A de baixo é lascada
  for(const l of[1,-1]){const y0=o.n,n=4,F=[[.3,-.5,.26],[.34,-.05,.22],[.3,.3,.15],[.16,.58,.07]];F.forEach(([z,y,w],j)=>{const D=.36+.08*j;w*=1.3;for(let i=0;i<n;i++){const a=i/n*2*PI+.78,X_=Math.sin(a)*w*1.25,Z=Math.cos(a)*w*.8;pt(o,[X_,y-.36,l*(z*.55+Z)],[Math.sin(a),.2,l*Math.cos(a)],[.9,8,j/3*(i%2?.4:.8),0],[.5,.5],[X_,y+.18+(l>0?.12:0),l*(z*.6+D*.55+Z)])}});for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=y0+j*n+i,b=y0+j*n+(i+1)%n;o.I.push(a,b,a+n,b,b+n,a+n)}const m=pt(o,[l<0?.05:0,l>0?.42:.3,-l*.02],[0,1,0],[.9,8,1,0],[.5,.5],[l<0?.06:0,l>0?1.02:.8,l*.34]);for(let i=0;i<n;i++)o.I.push(y0+3*n+i,y0+3*n+(i+1)%n,m)}
  return o}
 // níveis. P: perto, só na imagem completa. L: longe e espelho
 const FORMA={corpoP:()=>malhaCorpo(0),corpo:()=>malhaCorpo(1),corpoL:()=>malhaCorpo(2),olhoP:()=>malhaOlho(18),olho:()=>malhaOlho(12),testaP:()=>malhaTesta(22,18),testa:()=>malhaTesta(13,10),
  barbaP:()=>malhaBraco({an:13,la:7,pe:.22}),barba:()=>malhaBraco({an:9,la:5,pe:.22}),barbaL:()=>malhaBraco({an:6,la:4,pe:.22}),teiaP:()=>malhaTeia(4,5),teia:()=>malhaTeia(2,3),
  rodaP:()=>malhaBraco({an:18,la:6,di:[.14,.97,1]}),roda:()=>malhaBraco({an:13,la:5,di:[.2,.9,2]}),rodaL:()=>malhaBraco({an:9,la:4}),
  bracoP:()=>malhaBraco({an:26,la:8,ve:[.42,.97,5],ga:[.45,.85,10]}),braco:()=>malhaBraco({an:15,la:5,di:[.42,.97,2],ga:[.46,.8,5]}),bocaP:()=>malhaBoca(26),boca:()=>malhaBoca(14)};
 // quantos triângulos por peça e nos piores instantes. No funil cabem cinco dos oito braços na tela; dos que estão a bordo, só o mais perto tem ventosa em relevo
 const conta=()=>{const T=k=>FORMA[k]().I.length/3,o={};for(const k in FORMA)o[k]=T(k);for(const q of['P','']){o['funil'+q]=(q?5:8)*o['roda'+q]+o['teia'+q]+o['boca'+q]+o['braco'+q];o['inteiro'+q]=o['corpo'+q]+o['olho'+q]+8*o['barba'+q]+o['teia'+q];o['encosta'+q]=o['inteiro'+q]+o['braco'+q]+o.braco}return o};

 // ---------- Pele ----------
 // r: tom, g: relevo, b: onde a água brilha, a: 255 pele, 215 copo da ventosa, 170 cicatriz, 85 craca, 0 buraco
 const tela=(w,h)=>{const D=new Uint8Array(w*h*4),o={D,w,h,bota(x,y,r,g,b,a){x=((x|0)%w+w)%w;y=((y|0)%h+h)%h;const i=(y*w+x)*4;if(r!==undefined)D[i]=cl(r,0,1)*255;if(g!==undefined)D[i+1]=cl(g,0,1)*255;if(b!==undefined)D[i+2]=cl(b,0,1)*255;if(a!==undefined)D[i+3]=a},
  // marca velha de ventosa: anel alto e claro, falhado, com o meio afundado
  anel(x,y,rx,ry,R,f=.8){for(let j=-ry-1;j<=ry+1;j++)for(let i=-rx-1;i<=rx+1;i++){const d=Math.hypot(i/rx,j/ry);if(d<.72)o.bota(x+i,y+j,.2,.3,.2);else if(d<1.05&&R()<f)o.bota(x+i,y+j,.5+R()*.2,.85,.5,170);else if(d<1.3)o.bota(x+i,y+j,.16,.35)}},
  risco(x,y,dx,dy,L,R,leve){for(let i=0;i<L;i++){const X=x+dx*i+Math.sin(i*.19+x)*1.4,Y=y+dy*i+Math.sin(i*.13+y)*1.2;if(R()<.9){if(leve){o.bota(X,Y,.3+R()*.14,.6);continue}o.bota(X,Y,.45+R()*.2,.8,.4,170);o.bota(X,Y+1,.12,.25)}}},
  // caroço de pele: dois ou três pontos de largura, beira torta, um pouco mais claro em cima e mais escuro embaixo do que a pele em volta. Um ponto só, claro com o vizinho preto, visto de perto parecia defeito da imagem
  caroco(x,y,R,f=1){const r=1.15+R()*.75,e=.7+.6*R(),g=(R()-.5)*1.2;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const u=i+g*j*.5,d=Math.hypot(u/e,j*e)/r+(R()-.5)*.5;if(d<1)o.soma(x+i,y+j,f*(.13-.05*j),.22);else if(d<1.7&&j>=0)o.soma(x+i,y+j,-.11*f,-.1)}},
  soma(x,y,r,g){x=((x|0)%w+w)%w;y=((y|0)%h+h)%h;const i=(y*w+x)*4;D[i]=cl(D[i]/255+r,.03,.8)*255;D[i+1]=cl(D[i+1]/255+g,0,1)*255},
  craca(x,y,r){for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const d=Math.hypot(i,j)/r;if(d<=1)o.bota(x+i,y+j,d<.4?0:.4+.55*(1-d)+(i<0?.12:-.1),d<.4?0:1-d*.4,0,d<.4?0:85);else if(d<1.4)o.bota(x+i,y+j,.08,.2)}}};return o};
 const ondula=(a)=>1-Math.abs(2*a-1);// crista fina: dobra de couro
 // cada pele se pinta em pedaços de umas dezenas de linhas: inteira, ela segurava o quadro por quase 0,1 s na TV
 function*peleCorpo(){const R=sorteio(417),w=PW(),h=w,k_=w/256,CP=Math.round(h*VCP),T=tela(w,h),n1=ruido(w,h,6,9,R),n2=ruido(w,h,30,34,R),n3=ruido(w,h,88,96,R),d1=ruido(w,h,5,24,R),d2=ruido(w,h,13,54,R),d3=ruido(w,h,46,18,R),fr=ruido(w,h,64,7,R),br=ruido(w,h,120,120,R),nu=ruido(w,h,17,26,R),PE=256*16/w,
   ox=(TOPO-OLHO[2])/(TOPO-FUN)*254+1,oy=(Math.atan2(1,OLHO[1]/1.5)/(2*PI))*(VCP*256-2)+1;// onde está o olho na pele
  for(let y=0;y<h;y++){if(y%PE==0)yield 1;for(let x=0;x<w;x++){let H,r;const m=n1(x,y),X=x/k_,Y=y/k_,mi_=n2(x,y),fi=n3(x,y);if(y<CP){const c=Math.cos(y/(CP-2)*2*PI),dx=(X-ox)/36,dy=(Y-oy)/26,D=Math.sqrt(dx*dx+dy*dy);
    // couro: dobras compridas da ponta à cabeça, cortadas por rugas miúdas. Em volta do olho as rugas dão a volta nele, como bolsa de pele velha
    const A=ondula(d1(x+m*14*k_,y+m*9*k_)),B=ondula(d2(x,y+m*6*k_)),C=ondula(d3(x+m*8*k_,y)),V=ondula((D*2.6+m*3.2+mi_*.9+8)%1),ro=sv(1.9,.75,D),g=.7-.35*sv(8,70,X)*(1-sv(150,205,X));H=mi(g*(.4*A*A+.2*B*B)+.3*C*C*sv(60,190,X),.4*V*V*(.4+.6*mi_)+.12,ro*.8)+.22*(mi_-.35)+.14*(fi-.5);
    // pele viva: nuvens escuras de beira macia, umas dentro das outras, e a barriga mais clara
    const nv=sv(.5,.74,nu(x+m*20*k_,y)*.62+mi_*.3+(fi-.5)*.24+.06);r=(.3+.34*H+(m-.5)*.5-.05*c+(fi-.5)*.16)*(1-.62*nv)}
   else{const u=(y-CP)/(h-CP),f=ondula(fr(x+u*9*k_,y));H=.55*f*f+.3*mi_;r=(.24+.4*H+(m-.5)*.3)*(1-.35*u*fi)}
   T.bota(x,y,r,H,br(x,y)*.6+H*.5,255)}}yield 1;
  // pintas miúdas, mais onde a pele já é escura: de um ponto só
  for(let i=0;i<5200*k_;i++){const x=R()*w,y=R()*h,q=nu(x,y);if(R()>q*q*1.7)continue;T.bota(x,y,.08+.1*R(),.3);if(R()<.3)T.bota(x+1,y,.1,.3)}
  // verrugas poucas, longe do olho: ponta clara, sombra embaixo
  for(let i=0;i<300*k_;i++){const x=R()*w,y=R()*CP;if(Math.hypot((x/k_-ox)/44,(y/k_-oy)/34)<1)continue;T.caroco(x,y,R,k_<1?.5:.8)}yield 1;
  // riscos paralelos de dente de cachalote, finos e apagados. Na pele da imagem leve cada ponto é o dobro, e claros eles pareciam um zíper: ali são só um vinco
  for(let k=0;k<7;k++){const x0=(10+R()*110)*k_,y0=R()*CP,L=(20+R()*40)*k_,d=(R()-.5)*.8,n=2+(R()*3|0),e=(4+R()*3)*k_;for(let j=0;j<n;j++)T.risco(x0+j*4*k_,y0+j*e,1,d,L-j*5,R,w<512)}
  // marcas redondas de outros braços: poucas, pequenas, em fila e quase sempre só um pedaço do anel. Nenhuma na testa, onde pareceriam pintadas
  for(let k=0;k<7;k++){let x=(16+R()*120)*k_,y=R()*CP,a=R()*6.28,r=(1.9+R()*1.9)*k_;for(let i=0;i<3+R()*4;i++){if(y>6*k_&&y<CP-8*k_&&x<w*.6)T.anel(x,y,r|0,r*.9|0,R,.42);x+=Math.cos(a)*r*2.7;y+=Math.sin(a)*r*2.7;r*=.92;a+=(R()-.5)*.5}}
  return T.D}
 const BW=128;
 function*peleBraco(){const R=sorteio(93),w=BW,h=BW,T=tela(w,h),n1=ruido(w,h,6,7,R),n2=ruido(w,h,26,28,R),ru=ruido(w,h,7,34,R),r2=ruido(w,h,20,14,R),br=ruido(w,h,40,40,R);
  for(let y=0;y<h;y++){if(y%32==0)yield 1;for(let x=0;x<w;x++){const o=Math.abs(x+.5-64)/64,m=n1(x,y);// o: 0 no meio das ventosas, 1 nas costas. Por fora, anéis de couro atravessados
   const A=ondula(ru(x+m*8,y+m*7)),B=ondula(r2(x,y));let H=(.62*A*A+.25*B*B)*sv(.22,.5,o)+.2*n2(x,y),r=.2+.6*H+(m-.5)*.34+(n2(x,y)-.5)*.16;if(o<.3)r=.34+(n2(x,y)-.5)*.3+(m-.5)*.25;if(o>.27&&o<.31)r=.62;if(o>.31&&o<.35)r=.06;T.bota(x,y,r,H,br(x,y)*.6+H*.5,255)}}yield 1;
  for(let i=0;i<110;i++)T.caroco(R()<.5?R()*38:128-R()*38,R()*h,R);
  for(let i=0;i<4;i++)T.anel((R()*40+108)%128,R()*h,4.6,4,R,.7);for(let k=0;k<3;k++){const x0=98+R()*50,y0=R()*h;for(let j=0;j<2;j++)T.risco(x0+j*5,y0,.5,1,16+R()*10,R)}
  // ventosas: copo de osso velho, aro com dente, fundo preto
  for(let r=0;r<8;r++)for(const l of[-1,1]){const p=R(),g=.72+.36*R(),cx=64+l*(9.7+(R()-.5)*2.4),cy=(r+(l>0?.75:.25)+(R()-.5)*.3)*16;if(p<.14)continue;/* esta se perdeu */for(let j=-8;j<=8;j++)for(let i=-9;i<=9;i++){const d=Math.hypot(i/8,j/6.8)/g;if(d>1.14)continue;const a=Math.atan2(j,i);if(d>1)T.bota(cx+i,cy+j,.12,.1,0,255);else if(d>.8)T.bota(cx+i,cy+j,((a*5+20|0)%2)?.16:.27,.7,.15,255);else if(d>.5)T.bota(cx+i,cy+j,.36+.12*p+(j<0?-.14:.14)+(R()-.5)*.12,.6,.25,215);else T.bota(cx+i,cy+j,.1,.1,0,255)}}
  return T.D}
 // teia: pele fina, com veias que sobem e se abrem. b: veia
 const TW_=256;function*peleTeia(){const R=sorteio(58),w=TW_,h=TW_,T=tela(w,h),n1=ruido(w,h,6,5,R),n2=ruido(w,h,60,46,R),n3=ruido(w,h,13,9,R),d1=ruido(w,h,18,3,R),d2=ruido(w,h,44,7,R),br=ruido(w,h,90,80,R);
  for(let y=0;y<h;y++){if(y%16==0)yield 1;for(let x=0;x<w;x++){const m=n1(x,y),A=ondula(d1(x+m*16,y)),B=ondula(d2(x,y+m*18)),H=.5*A*A+.26*B*B+.2*n2(x,y);T.bota(x,y,(.24+.42*H+(m-.5)*.4)*(1-.45*sv(.5,.78,n3(x+m*14,y))),H,br(x,y)*.3,255)}}yield 1;
  // galhos de um ponto só, que nascem grossos embaixo, serpenteiam e somem. b: quanto é veia
  const veia=(x,y,a,f,n,g)=>{for(let i=0;i<n;i++){const k=f*(1-i/n*.75);T.bota(x,y,.2,.6,.45+.5*k,255);if(g>1&&i<n*.4)T.bota(x+1,y,.2,.6,.45+.4*k,255);x+=Math.sin(a);y+=Math.cos(a);a+=(R()-.5)*.34;a*=.965;if(R()<.045&&g>0)veia(x,y,a+(R()<.5?-.7:.7),k*.75,(n-i)*.6|0,g-1)}};
  for(let i=0;i<11;i++)veia(i*w/11+R()*14,R()*h*.25,(R()-.5)*.5,1,h*(.55+R()*.4)|0,2);
  return T.D}

 // ---------- Shaders: os mesmos nas duas imagens ----------
 // v_q: 0 corpo, olho e boca, 1 braço, 2 teia. No braço a curva passa pelos nós v_p (Catmull-Rom) e v_b diz para que lado olham as ventosas. v_mo: segunda forma, enche, onda da nadadeira. v_sg: na teia, quanto estufa para fora, quanto a beira cai e até quantos metros
 const VS=(P,fundo)=>`#version 300 es
precision highp float;in vec3 p,m,n;in vec4 a;in vec2 q;${P}uniform vec4 v_p[40],v_b[18];uniform mat3 v_Rb;uniform vec3 v_bp,v_ag;uniform vec4 v_mo,v_co;uniform vec2 v_ac,v_ao;uniform vec3 v_sg;uniform float v_q,v_esc,v_cx;out vec3 wp,wn;out vec2 uv;out vec4 ex;
void main(){vec3 P=p,N=n;float k=a.y;
 if(v_q<.5){float z=p.z,h=max(z,0.);P=mix(p,m,v_mo.x);if(k<.5||k>6.5&&k<7.5)P.xy*=1.+v_mo.y*smoothstep(.2,1.4,z)*(1.-smoothstep(3.4,5.2,z));
  if(k<.5&&a.z>.5&&a.z<1.5)P.y+=sin(v_mo.z-z*1.7)*v_mo.w*a.w*a.w*(1.-v_mo.x);
  P.xy+=v_co.xy*h*h*.5;wp=v_Rb*(P*v_esc)+v_bp;wn=v_Rb*N;}
 else if(v_q<1.5){float g=clamp(a.x,0.,1.)*15.,i=min(14.,floor(g)),f=g-i;int j=int(i);vec4 A=v_p[j],B=v_p[j+1],D=v_p[j+2],E=v_p[j+3],c1=D-A,c2=2.*A-5.*B+4.*D-E,c3=3.*(B-D)+E-A,X=B+.5*f*(c1+f*(c2+f*c3));vec3 T=normalize(c1.xyz+f*(2.*c2.xyz+3.*f*c3.xyz)),Y=mix(v_b[j+1].xyz,v_b[j+2].xyz,f);Y=normalize(Y-T*dot(Y,T));vec3 S=cross(Y,T);float r=max(X.w,.004);wp=X.xyz+(S*p.x+Y*p.y+T*p.z)*r;wn=S*n.x+Y*n.y+T*n.z;}
 else{float g=p.z*4.,i=min(3.,floor(g)),f=g-i,b=p.x*5.+i,c=mod(p.x+1.,8.)*5.+i;int j=int(b),l=int(c);vec3 A=mix(v_p[j].xyz,v_p[j+1].xyz,f),B=mix(v_p[l].xyz,v_p[l+1].xyz,f),s=B-A;float h=p.y*(1.-p.y)*4.,L=length(s);wp=mix(A,B,p.y);vec3 e=normalize(vec3(wp.x-v_bp.x,0.001,wp.z-v_bp.z));wp+=e*h*v_sg.x*L;wp.y+=h*p.z*p.z*max(v_sg.y*L*(.35+1.3*fract(p.x*.618+.2)),-v_sg.z);wn=e+s*(2.*p.y-1.)*v_sg.x*3./max(L,.1);}
 ex=vec4(k,v_ao.x+v_ao.y*a.x,a.z,wp.y-v_ag.x-clamp(dot(v_ag.yz,wp.xz-v_ac),-.7,.7));if(a.x>v_cx)ex.w=max(ex.w,(a.x-v_cx)*15.);if(k>1.5&&k<2.5)ex.z=fract(sin(a.x*913.+floor(v_p[0].w*900.))*43.7);/* cada ventosa com o seu sorteio */uv=q;
 ${fundo?`vec3 w=wp;float d=-ex.w;if(d>0.){float h=max(cp.y-w.y-d,.2),D=distance(w.xz,cp.xz),k=.75;for(int i=0;i<3;i++){float x=D/(h+d*k),c=1./sqrt(1.+x*x);k=c/(1.333*sqrt(1.-(1.-c*c)*.5627));}w.y+=d*(1.-k);}gl_Position=proj(w);`:'gl_Position=proj(wp);'}}`;
 const tx=()=>typeof FP!='undefined'&&FP.leve?'texture2D':'texture';
 // nvc: cor da névoa agora. nvd: para que lado ela está e quanto acende a teia por trás. vul: vulto, altura do pé que some na névoa, clarão, força da sombra que corre. olh: para onde olha, pálpebra, pupila. lev: o alto do mundo no disco do olho. gli: ponto do lampião (lugar, força, tamanho). cfg: colarinho, água que escorre, semente, quanto o lampião deste barco alcança menos
 const FS=(C,fundo)=>C+`uniform vec3 olho,lamp,nvc,nvd;uniform vec4 vul,olh,gli,cfg;uniform vec2 ani,lev;uniform float vis,bri;in vec3 wp,wn;in vec2 uv;in vec4 ex;uniform sampler2D pel;out vec4 o;
void main(){${fundo?'if(ex.w>.2)discard;':''}vec3 vv=olho-wp;float D=length(vv);vec3 n=normalize(wn),v=vv/max(D,.01);if(dot(n,v)<0.)n=-n;float b=by(gl_FragCoord.xy)-.5,k=ex.x,rel=0.,mol=1.,vei=0.;
 // o lampião alcança uns 8 m, e cai depressa: o que está perto se vê, o alto do corpo já é só escuro
 vec3 ld=lamp-wp;float l=length(ld);ld/=max(l,.01);l*=cfg.w;float lu=clamp((8.2-l)/6.4,0.,1.);lu*=lu*(.35+.65*lu)*nightK;
 vec4 q=vec4(.5,.5,.5,1.);vec3 E=vec3(.07,.043,.063),L=vec3(.46,.262,.225);bool ol=k>3.5&&k<4.5;
 if(k<.5&&uv.y>.99-.05*ns(vec2(uv.x*23.,3.)))discard;
 if(k<1.5||k>4.5&&k<7.5){q=${tx()}(pel,uv);rel=(q.g-${tx()}(pel,uv+vec2(k>.5&&k<1.5||k>4.5&&k<5.5?.0078:.0039)).g);}
 if(k>.5&&k<1.5){float i=smoothstep(.42,.24,abs(uv.x-.5)*2.);L=mix(L*.8,vec3(.353,.2,.169),i);E=mix(vec3(.086,.047,.067),vec3(.102,.047,.063),i);}
 else if(k>4.5&&k<5.5){if(ex.z>1.-.1*ns(uv*vec2(9.,3.))-.035*ns(uv*vec2(41.,5.)))discard;L=vec3(.353,.2,.169);E=vec3(.055,.031,.047);vei=clamp((q.b-.34)*1.7,0.,1.);vei*=.72+.28*sin(ex.z*9.-ani.x*19.);q.b*=1.-step(.01,vei);mol=.5;}
 else if(k>5.5&&k<6.5){L=vec3(.44,.225,.19)*(.3+.85*ex.z);E=vec3(.075,.037,.047)*(.4+ex.z);mol=1.5;q.r=mix(.45,q.r,.55);rel*=.6;}
 else if(k>6.5&&k<7.5){L*=.3;E*=.4;}
 if(q.a<.2){E*=.4;L*=.15;}else if(q.a<.5){L=vec3(.56,.54,.48);mol=0.;}else if(q.a<.75){L=mix(L,vec3(.5,.4,.36),.55);}else if(q.a<.92){float g=ns(vec2(ex.y*47.+cfg.z,step(.5,uv.x)*7.));L=mix(vec3(.3,.18,.16),vec3(.58,.47,.38),g*g);E=vec3(.07,.045,.052)*(.6+.7*g);}
 if(k>1.5&&k<2.5){float r=length(uv);if(r>1.)discard;float s=.5+.5*dot(uv/max(r,.01),vec2(.4,.9)),f1=ex.z;E=vec3(.05,.032,.038)*(.55+.8*f1);
  if(r<.4){L=vec3(.106,.063,.055);E*=.35;mol=0.;}else if(r<.78)L=mix(vec3(.28,.165,.15),vec3(.5,.4,.31),f1*f1*f1)*(1.1-.42*s);else L=vec3(.19,.125,.105)*(.55+.45*s)*(1.-.4*step(.5,fract(atan(uv.y,uv.x)*2.55)));if(f1<.16){L=vec3(.2,.12,.11)*(.7+.5*s);E*=.7;}/* aro escuro, da cor da carne; umas mais claras, outras fechadas */L*=.3+.7*smoothstep(.1,.6,abs(dot(n,v)));/* de lado o copo só mostra a beira: claro, ele virava uma lasca solta embaixo do braço */q.r=.62;}
 else if(k>2.5&&k<3.5){L=mix(vec3(.16,.09,.06),vec3(.5,.37,.24),ex.z);E*=.6;q.r=.6;}
 else if(k>7.5&&k<8.5){float f=smoothstep(.3,.95,ex.z);L=mix(vec3(.12,.085,.075),vec3(.62,.5,.38),f*f);E=mix(vec3(.039,.031,.035),vec3(.17,.135,.12),f*f);q.r=.75;mol=1.6;}
 else if(k>8.5){L=vec3(.1,.035,.035)*(1.-ex.y*.7);E=vec3(.016,.008,.01);mol=.4;}
 float ger=.1+1.15*q.r*q.r+.22*q.r,gl=0.,pu=0.;
 // o olho, em pontos grandes: dobra de pele, pálpebra, globo escuro, íris de cobre velho e a pupila deitada, sempre no nível do mar
 if(ol){float r=length(uv),w=ns(vec2(atan(uv.y,uv.x)*5.3,r*7.+3.)),w2=ns(vec2(atan(uv.y,uv.x)*2.,r*13.));q=vec4(.1+.45*w+.35*w2,w2,w,1.);rel=(w2-.5)*.5;ger=(.14+.8*q.r)*(1.-.75*exp(-(r-1.2)*(r-1.2)*90.))*mix(.3,1.,smoothstep(1.,1.14,r))*(1.-.45*smoothstep(.2,-.9,uv.y/max(r,.01)));
  if(r<1.04){vec2 p=floor(uv*24.+.5)/24.,hv=vec2(p.y*lev.x-p.x*lev.y,dot(p,lev)),g=olh.xy*.3,i=p-g;i=vec2(i.y*lev.x-i.x*lev.y,dot(i,lev));float cu=sqrt(max(1.-hv.x*hv.x*.7,0.)),yt=mix(-.12,.5-.11*hv.x+.1*hv.x*hv.x,olh.z)*cu,yb=mix(-.18,-.66,olh.z)*cu,ri=length(i);
   if(hv.y>yt||hv.y<yb){float f=hv.y>yt?hv.y-yt:yb-hv.y,ru=ns(vec2(hv.x*3.,f*11.+2.));ger=(.1+.62*ru)*(.4+.6*smoothstep(0.,.12,f));q.b=ru;rel=(ru-.5)*.6;}
   else{mol=0.;rel=0.;E=vec3(.03,.024,.032);L=vec3(.17,.12,.11);ger=1.;
    if(ri<.84){float an=h2(floor(vec2(atan(i.y,i.x)*10.,ri*2.4))+3.),f=smoothstep(.84,.25,ri);E=vec3(.11,.082,.088);L=mix(vec3(.13,.075,.055),vec3(.52,.32,.17),clamp(f*.55+an*.6-.14,0.,1.));if(ri>.75){L*=.4;E*=.5;}}
    float x2=i.x/mix(.66,.7,olh.w),hh=mix(.13,.54,olh.w)*pow(max(1.-x2*x2,0.),mix(.75,.42,olh.w));
    if(abs(i.y+.05*i.x*i.x)<hh){E=vec3(.006,.006,.01);L=vec3(.012);pu=1.;gl=bri*smoothstep(.5,.0,ri)*olh.w*.5;}
    // sombra da pálpebra em cima do globo
    ger*=mix(.35,1.,smoothstep(0.,.3,yt-hv.y));}}}
 float df=clamp(dot(n,ld)*.74+.26+rel*1.5,0.,1.);df=floor(df*6.+b*.9+.5)/6.;vec3 nn=normalize(n+vec3(rel*.9,rel*-.7,rel*.8)),c=E*(.3+1.25*q.r)*(.62+.75*nn.y*nn.y*step(0.,nn.y))+nvc*(.05+.08*max(nn.y,0.))*q.r*(ol?.35:1.)+L*ger*df*lu;
 // longe do lampião a noite tira a cor: vira couro cinza, e não roxo
 c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.5+.5*min(lu*3.,1.));
 // sombra que corre da cabeça para as pontas, como em sépia e polvo vivos
 {float s=fract(ex.y*1.3-ani.x),f=smoothstep(0.,.14,s)*(1.-smoothstep(.3,.52,s));c*=1.-.6*vul.w*step(.34+.5*q.g,f)*(ol?.0:1.);}
 ${fundo?`// debaixo d'água: perto da luz ainda é pele; mais fundo, só um escuro mais escuro que a água
 float dp=max(-ex.w,0.),x=exp(-dp*1.5/vis);if(k>4.5&&k<5.5)x*=exp(-dp*2.2)*smoothstep(0.,.1,ex.z);/* a teia some aos poucos para baixo: com a beira inteira parecia recortada */vec3 a=c*exp(-dp*.45)*mix(vec3(1.),w0*1.5+.2,clamp(dp*.3,0.,.8));a=mix(a,w1*.05,clamp(dp*.12,0.,.6));o=vec4(a*x,x*.97);}`:`// pele molhada: só pontos, onde a dobra vira para a luz
 vec3 es=vec3(.79,.66,.494);float nv=max(dot(n,v),0.),ri=1.-nv,co=0.;
 if(cfg.y>.01&&!ol){co=smoothstep(.84-.1*cfg.y,.97,ns(vec2((k<.5?uv.y*330.:k>5.5?uv.y*9.:uv.x*44.)+cfg.z,k>5.5?uv.x*30.+t:wp.y*1.7+t*2.1)));q.b+=co*.5;if(k<5.5)c+=(es*lu*.1+nvc*.02*(1.-vul.x)*(.3+moonI))*co*mol;}
 // a água se junta em poucas manchas compridas, que escorrem devagar: em pontos soltos parecia purpurina
 float mo=smoothstep(.47,.66,ns(k<.5?vec2(uv.y*64.+cfg.z,wp.y*.9+t*.4):k>5.5?vec2(uv.y*4.+cfg.z,uv.x*5.+t*.3):vec2(uv.x*17.+cfg.z,wp.y*.95+t*.42))*.72+q.b*.34)*mol*(ol?.6:k>5.5?.45:1.);vec3 n2=normalize(n*1.7+nn);float sp=pow(max(dot(n2,normalize(v+ld)),0.),22.)*sqrt(lu);/* só na crista das rugas, e da cor da pele: em mancha cheia e clara parecia um remendo colado no rosto */c+=mix(L,es,.35)*(.06+.34*smoothstep(.34,.86,q.b))*smoothstep(.1,.95,sp*mo+b*.05);
 float sm=pow(max(dot(n2,normalize(v+md)),0.),16.)*moonI;c+=vec3(.37,.435,.525)*step(.4,sm*mo+b*.08)*.45*(1.-vul.x);
 // a névoa acesa passa pela teia fina e mostra a veia
 if(k>4.5&&k<5.5){c*=1.-vei*.62;c.r+=vei*.018*(.4+lu);float T=nvd.z*(.11*smoothstep(-2.,1.5,wp.y)+.93*smoothstep(.52,1.02,ex.z+.16*(q.r-.4)))*(.3+.7*smoothstep(-.4,.7,dot(normalize(wp.xz-olho.xz+.001),nvd.xy)));c+=vec3(.245,.115,.11)*T*(1.-.85*vei)*(.25+1.1*q.r);}
 // relâmpago: acende a beirada do que está molhado
 float be=vul.z*step(.86,ri+b*.16+(ns(uv*vec2(60.,90.))-.5)*.3)*mol;vec3 bc=vec3(.435,.486,.549);
 c=mix(min(c,vec3(.72,.65,.533)),vec3(.043,.035,.047),vul.x);c=mix(c,bc,be*.6*(1.-.9*vul.x));
 // onde corta a água, uma linha fina; o vulto se desfaz na névoa rasteira
 float a=ex.w,cz=cfg.x*sqrt(max(1.-n.y*n.y,0.))+.003;if(a<cz*12.&&vul.x<.5){float g=ns(vec2((wp.x+wp.z*.6)*23.+cfg.z,a*26.-t*.9)),g2=ns(vec2((wp.x-wp.z)*2.3-t*.3,cfg.z+t*.2)),h=cz*(.4+9.*g2*g2);c=mix(c*mix(.3,1.,smoothstep(0.,h*1.6,a)),vec3(.3,.29,.3)*(lu*.6+.03)+nvc*.05,smoothstep(.15,.6,g*2.-.9-max(a,0.)/h+b*.3)*.4);}
 if(vul.x>.01){a=max(wp.y,0.);/* a mesma altura para braço, pele e cabeça: senão o pé ficava em retalhos */float f=smoothstep(vul.y,vul.y*.12,a+(ns(vec2(wp.x-wp.z,a*1.6)*.9+ani.y+t*.05)-.5)*1.3);c=mix(c,min(nvc,vec3(.275,.33,.416))*.5,f*.45*vul.x*smoothstep(0.,.9,a));}
 if(gl>.003)c+=mix(vec3(.4,.16,.07),vec3(.9,.6,.3),clamp(gl*gl,0.,1.))*gl;
 if(ol&&length(uv)<1.){vec2 d=floor(uv*24.+.5)/24.-gli.xy;if(vul.x>.5)d=vec2(d.y*lev.x-d.x*lev.y,dot(d,lev))*vec2(.45,1.5);d=abs(d);/* no vulto, um risco deitado e fosco: quadrado e branco parecia um furo */if(max(d.x,d.y)<gli.w&&olh.z>.35)c=mix(c,vul.x>.5?vec3(.55,.33,.15):gli.z>0.?vec3(1.,.85,.54):vec3(.725,.776,.839),min(abs(gli.z),1.));}
 c=mix(c,bot*mix(vec3(1.),lit,.35),(1.-exp(-D/(1500./(1.+fog*42.+rain*7.))))*(1.-vul.x));o=outc(c);}`}`;

 // ---------- Placa ----------
 let ctx0=null,obra=null,pediu=false,falhou=null,PR=null,MM=null,TEX=null,varia={},fbo=null,kq=1,tp=0,fora=false,tris=0;
 const enche=(gl,o)=>{const m={n:o.I.length,va:gl.createVertexArray()};gl.bindVertexArray(m.va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.v),gl.STATIC_DRAW);let k=0;for(const[n,s]of[['p',3],['m',3],['n',3],['a',4],['q',2]]){const l=gl.getAttribLocation(PR.ar.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,NVE*4,k*4)}k+=s}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(o.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return m};
 const UN=()=>FP.leve?6:10;
 // um pedaço por quadro: shaders, peles e malhas. Na imagem leve, também o mar que sabe mostrar o que há embaixo dele
 function*prepara(x){const{gl,prog,PROJ,comum}=x;PR={};MM={};TEX={};varia={};fbo=null;PR.ar=prog(VS(PROJ,0),FS(comum,0));yield;try{PR.fu=prog(VS(PROJ,1),FS(comum,1),PR.ar)}catch(e){PR.fu=null;console.warn('COLOSSO3D sem o fundo:',e&&e.message)}yield;
  if(FP.leve&&PR.fu){const P=FP._dbg().P;for(const[k,d]of[['sea',''],['seaJ','#define JEITO\n']])if(P[k])try{varia[k]=prog(LEVE.MAR_V,d+'#define COLOSSO\n'+LEVE.MAR_F,P.sea);yield}catch(e){varia[k]=null;console.warn('COLOSSO3D sem o mar:',e&&e.message)}}
  for(const[k,f,n]of[['corpo',peleCorpo,PW()],['braco',peleBraco,BW],['teia',peleTeia,TW_]]){const D=yield*f();yield;const t=TEX[k]=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);const e=k!='corpo'?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,e],[gl.TEXTURE_WRAP_T,e]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.activeTexture(gl.TEXTURE0);yield}
  for(const k in FORMA){if(FP.leve&&/P$/.test(k))continue;MM[k]=enche(gl,FORMA[k]());yield}}
 const viva=()=>NT.length||BR.length,pronto=()=>!!(fp()&&ctx0==FP.ctx.gl);
 const chama=()=>{pediu=true;return pronto()};
 function quadro(dt){for(const b of BR)b.dq+=dt;if(!fp())return;if(!pediu&&!viva())return;const x=FP.ctx;if(ctx0!=x.gl&&falhou!=x.gl){if(!obra||obra.gl!=x.gl)obra={gl:x.gl,g:prepara(x)};try{/* yield 1: pedaço pequeno, cabe outro no mesmo quadro se ainda há tempo */const t=performance.now();let r;do r=obra.g.next();while(!r.done&&r.value&&performance.now()-t<4);if(r.done){ctx0=x.gl;obra=null}}catch(e){falhou=x.gl;obra=null;console.warn('COLOSSO3D sem imagem:',e&&e.message)}x.gl.bindVertexArray(null)}if(viva())efeitos(dt)}

 function passo(dt){if(typeof G=='object')tp=G.t;if(!viva()){qt=qA=0;return}qt+=(qA-qt)*Math.min(1,dt*4/qT);for(const b of BR)bracoPassa(b,dt);for(const n of NT)corpoPassa(n,dt);if(BR.some(b=>b.fim))BR=BR.filter(b=>!b.fim);if(NT.some(n=>n.fim))NT=NT.filter(n=>!n.fim)}
 // tudo no lugar deste quadro, com o barco como ele vai aparecer
 function arruma(k=1){casco();for(const b of BR)bracoArruma(b,k);for(const n of NT)corpoArruma(n,k)}

 // o que ele deixa na água: um anel fraco e gotas pesadas, poucas. Nada de espuma nem de espirro
 // a água em volta do pé de um braço: lambe a pele, sobe um palmo nela e sai em marolas. Uma marca só por braço, que o acompanha e se apaga sozinha 2 s depois dele
 function pe_(b,x,y,z,r,k,dt){let m=b.pe;if(!m||!SIN.lista.includes(m))m=b.pe=SIN.poe(SIN.PE,x,z,{d:7,a:0,giro:rd(6.28)});m.x=x;m.z=z;m.r=r*3.4;m.t=5;k*=cl(1.6+y*1.2,.1,1);/* dentro do buraco não chega céu: a água é preta, e a espuma azulada parecia trapo */m.a+=(k-m.a)*Math.min(1,dt*1.5)}
 function efeitos(dt){const O=OF(),pinga=(P,q,k)=>{for(;q>0;q--)if(rd()<q){naCurva(P,rd(k,1),PT);const y=agua(PT[0]+O.x,PT[2]+O.z).y;if(PT[1]>y+.15)FP.pinga([PT[0]+rd(-1,1)*PT[3],PT[1]-PT[3]*.8,PT[2]+rd(-1,1)*PT[3]],[rd(-.1,.1),rd(-.3,0),rd(-.1,.1)],rd(.5,1.4))}},m=1-qt;
  for(const b of BR){if(b.lisa)continue;const sai=Math.abs(b.vel[SAI])+Math.abs(b.vel[PEG])*.5;b.ef=(b.ef||0)-dt;if(!b.cruza)continue;pe_(b,b.agx+O.x,b.agy,b.agz+O.z,b.agr,.6+Math.min(.4,sai),dt);if(b.ef<0){b.ef=sai>.05?.35:1.6;SIN.anel(b.agx+O.x,b.agz+O.z,b.agr*(3+rd(3)),2.4,cl(.2+sai,0,.6))}b.um=b.um===undefined?1:Math.max(.12,b.um-dt*.08);if(sai>.08)b.um=1;pinga(b.P,dt*(1.2+9*b.um*b.um)*m,.35)}
  for(const n of NT){if(n.lisa)continue;for(const r of n.R){if(!r||!r.fora)continue;const s=r.sai.mt<r.sai.T;if(s)r.um=1;pe_(r,r.px+O.x,r.agy,r.pz+O.z,r.agr,s||r.raio.mt<r.raio.T?1:.75,dt);r.ef=(r.ef||rd(2))-dt;if(r.ef<0&&m>.5){r.ef=s?.8:3;SIN.anel(r.px+O.x,r.pz+O.z,r.agr*rd(2.4,4),3,s?.4:.16)}pinga(r.P,dt*(.5+5*r.um*r.um)*m,.3)}
   if(n.vis&&!n.so){const v=Math.abs(n.E[Y]-n.A[Y])*120;n.um=Math.max(.15,(n.um===undefined?1:n.um)-dt*.05);if(v>.2)n.um=1;pinga(n.L[rd(8)|0].P,dt*(1.5+16*n.um*n.um)*m,0)}}}
 const PT=new Float64Array(4);

 // ---------- Desenho ----------
 const NADA=[0,0,0,0],K4=[0,0,0,1],X_={},NVC=[.275,.33,.416],ND=[0,1,0],CF=[0,0,0,0],AN=[0,0],AG=[0,0,0],AC=[0,0],AO=[0,1],NDZ=[0],SG=[0,0,0],VL=[0,2,0,0],PO=[0,0,0],RB=new Float32Array(9);
 const some=()=>{const v=typeof BICHOS!='undefined'&&BICHOS._&&BICHOS._.fer;return v&&v.some?v.some():12};
 // algum pedaço cabe na tela? Devolve a que distância está o mais perto, ou -1. P: x,y,z,raio
 function naTela(U,P,n,de=0){const C=U.C,e=U.cp,kx=U.ft*U.asp,ky=U.ft;let m=-1;for(let i=de;i<n;i++){const a=P[i*4]-e[0],b=P[i*4+1]-e[1],c=P[i*4+2]-e[2],z=a*C[6]+b*C[7]+c*C[8],r=P[i*4+3]+1.6;if(z<-r)continue;if(Math.abs(a*C[0]+b*C[1]+c*C[2])>Math.max(z,0)*kx+r*1.5||Math.abs(a*C[3]+b*C[4]+c*C[5])>Math.max(z,0)*ky+r*1.5)continue;const d=Math.hypot(a,b,c);if(m<0||d<m)m=d}return m}
 function manda(x,pr,m,tex,qual,n){const{gl,set}=x;if(!m)return;set(pr,X_);if(tex)gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindVertexArray(m.va);const c=n||m.n;gl.drawElements(gl.TRIANGLES,c,gl.UNSIGNED_SHORT,0);if(!qual)tris+=c/3}
 const alt=P=>{let a=-1e9;for(let i=1;i<=NV;i++)a=Math.max(a,P[i*4+1]);return a},bai=P=>{let a=1e9;for(let i=1;i<=NV;i++)a=Math.min(a,P[i*4+1]);return a};
 // o que vale para tudo neste quadro: a névoa de agora, o clarão e a luz
 function base(x,U,pr){const e=FP.EFE.nev,c=e&&e.c||NVC,l=(c[0]+c[1]+c[2])/3;NOW.clarao=cl((l-.42)/.2,0,1);U.olho=U.cp;U.lamp=U.lampP;U.nvc=c;U.pel=7;U.vis=some()*1.45;const k=e?cl(e.k===undefined?1:e.k,0,1):API.luzTeia;ND[0]=e?Math.sin(e.az||0):0;ND[1]=e?Math.cos(e.az||0):0;ND[2]=NDZ[0]=k*Math.min(1.5,l/.34);U.nvd=ND;VL[2]=NOW.clarao;CF[3]=med().alcance;x.gl.activeTexture(x.gl.TEXTURE7);x.set(pr,U)}
 const NOW={clarao:0};
 function poeA(ag,ix,iz,x,z){AG[0]=ag;AG[1]=ix;AG[2]=iz;AC[0]=x;AC[1]=z;X_.ag=AG;X_.ac=AC;X_.cfg=CF;X_.vul=VL;X_.ani=AN;X_.ao=AO}
 const ESP_=[0,0],espelhado=(U,qual,y)=>{if(qual==2){ESP_[0]=U.esp[0];ESP_[1]=y;X_.esp=ESP_}};
 // ---- a parede: braços de pé, teia e boca
 function parede_(x,U,pr,qual){const leve=FP.leve,cad=()=>{if(!k++)base(x,U,pr);ND[2]=NDZ[0]};let k=0;for(const n of NT){if(!n.R.length&&!n.BO)continue;AN[1]=n.num*7.3%19;AN[0]=n.t*.25%64;VL[0]=n.v_;VL[1]=1.1*n.esc;VL[3]=n.k_;
   for(const r of n.R){if(!r||qual!=1&&!r.fora||qual==1&&bai(r.P)>r.agy)continue;const d=naTela(U,r.P,GH);if(d<0)continue;cad();X_.q=1;X_.p=r.P;X_.b=r.B;X_.cx=r.cx;AO[0]=.35;AO[1]=.65;CF[0]=.02+r.agr*.12;CF[1]=.25+.75*r.um;CF[2]=r.k*3.7;poeA(r.agy,r.aix,r.aiz,r.X,r.Z);espelhado(U,qual,r.agy);manda(x,pr,qual==2||d>26*n.esc?MM.rodaL:!leve&&!qual&&d<16*n.esc?MM.rodaP:MM.roda,TEX.braco,qual)}
   const yaw=rumoB(),cz=n.med.meio;if(n.teia){cad();X_.q=2;X_.p=n.WR;X_.cx=9;PO[0]=cz*Math.sin(yaw);PO[1]=0;PO[2]=cz*Math.cos(yaw);X_.bp=PO;{const f=Math.sin(n.t*1.3);SG[0]=.13+.085*f;SG[1]=-.27-.05*f;SG[2]=n.med.parede.vale*(1+.185*f)}X_.sg=SG;X_.nvd=ND;AO[0]=0;AO[1]=1;CF[0]=.012;CF[1]=.55;const r=n.R[0];poeA(r?r.agy:0,0,0,0,0);espelhado(U,qual,r?r.agy:0);/* sem ela no espelho, a água lá dentro refletia retalhos da névoa de fora */const m=!leve&&!qual?MM.teiaP:MM.teia;manda(x,pr,m,TEX.teia,qual,m.n/8*n.vaos)}
   if(n.BO&&qual!=2&&n.BO.ab!==undefined){const b=n.BO;PO[0]=b.P[0];PO[1]=b.P[1];PO[2]=b.P[2];cad();X_.q=0;X_.bp=PO;X_.Rb=b.M;X_.esc=n.med.labio/2;X_.mo=[b.ab,0,0,0];X_.co=NADA;X_.cx=9;CF[0]=.03;CF[1]=1;CF[2]=2.2;const al=CF[3];CF[3]=al*(al<1?.66:1);/* do barco alto a boca fica longe da lâmpada, e sumia */poeA(b.w,b.ix,b.iz,b.P[0],b.P[2]);manda(x,pr,!leve&&!qual?MM.bocaP:MM.boca,TEX.braco,qual);CF[3]=al}}
  if(k)x.gl.bindVertexArray(null);x.gl.activeTexture(x.gl.TEXTURE0);return k}
 // ---- o corpo e os braços que entram no barco
 function corpo_(x,U,pr,qual){const{gl}=x,leve=FP.leve,cad=()=>{if(!k++)base(x,U,pr)};let k=0,mp=null,md=13;if(!leve&&!qual)for(const b of BR){const d=naTela(U,b.P,GH);if(d>=0&&d<md){md=d;mp=b}}
  for(const b of BR){const y=b.agy;if(qual!=1&&!(b.cruza||bai(b.P)>y))continue;const d=naTela(U,b.P,GH);if(d<0)continue;cad();AN[0]=b.t*.25%64;AN[1]=b.num*7.3%19;VL[0]=0;VL[3]=b.dono?b.dono.k_:.5*(1-qt);X_.q=1;X_.p=b.P;X_.b=b.B;X_.cx=b.cx;AO[0]=.35;AO[1]=.65;CF[0]=.02+b.agr*.14;CF[1]=b.um===undefined?.5:.2+.8*b.um;CF[2]=b.num*3.7;poeA(y,b.aix,b.aiz,b.agx,b.agz);espelhado(U,qual,y);manda(x,pr,qual==2?MM.rodaL:b==mp?MM.bracoP:MM.braco,TEX.braco,qual)}
  for(const n of NT){if(!n.vis)continue;const e=n.esc,M=n.M,y=n.ag[0],T=n.TL||(n.TL=new Float32Array(28));for(let i=0;i<6;i++){const z=(i*1.1-.7)*e;T[i*4]=n.pos[0]+M[6]*z;T[i*4+1]=n.pos[1]+M[7]*z;T[i*4+2]=n.pos[2]+M[8]*z;T[i*4+3]=e*1.3}
   if(qual!=1&&n.pos[1]+Math.max(TOPO*M[7],.8)*e<y-.2)continue;let d=naTela(U,T,n.so?1:6);if(!n.so)for(let i=0;i<BRC;i++){const q=naTela(U,n.L[i].P,GH);if(q>=0&&(d<0||q<d))d=q}if(d<0)continue;
   cad();const nv=!leve&&qual<2&&d<16*e?'P':d>34*e||qual==2?'L':'';AN[0]=n.t*.25%64;AN[1]=n.num*7.3%19;VL[0]=n.v_;VL[1]=2.3*e;VL[3]=n.k_;CF[0]=.04*e;CF[1]=.2+.8*(n.um===undefined?1:n.um);CF[2]=n.num*5.1;AO[0]=0;AO[1]=1;X_.cx=9;
   poeA(y,n.ag[1],n.ag[2],n.pos[0],n.pos[2]);espelhado(U,qual,y);X_.q=0;X_.co=n.co;X_.mo=n.mo;X_.Rb=n.MF;X_.bp=n.pos;X_.esc=e;const al=CF[3];if(n.so){CF[3]=al*(al<1?.6:1);/* do barco alto a lâmpada fica longe, e a íris sumia */X_.Rb=n.MT;X_.bp=n.oc;manda(x,pr,nv=='P'?MM.testaP:MM.testa,TEX.corpo,qual);X_.Rb=n.MF;X_.bp=n.pos}else manda(x,pr,MM['corpo'+nv],TEX.corpo,qual);
   // o olho. Só um: o do lado da pessoa
   {const o=n.oc,dx=U.cp[0]-o[0],dy=U.cp[1]-o[1],dz=U.cp[2]-o[2],D=Math.hypot(dx,dy,dz),fr=(dx*M[0]+dy*M[1]+dz*M[2])/D;if(D<30*e&&(fr>-.2||n.so)){const L=U.lampP,lx=L[0]-o[0],ly=L[1]-o[1],lz_=L[2]-o[2],ld=Math.hypot(lx,ly,lz_),ac=L[1]>-500&&ld<30,h=ac?[dx/D+lx/ld,dy/D+ly/ld,dz/D+lz_/ld]:[dx/D+U.md[0],dy/D+U.md[1],dz/D+U.md[2]],hl=Math.hypot(...h)||1,g=n.gli;// onde o globo devolve o lampião
     {let a=(h[0]*M[6]+h[1]*M[7]+h[2]*M[8])/hl*.95,b=(h[0]*M[3]+h[1]*M[4]+h[2]*M[5])/hl*.95;const v=cl(a*n.lev[0]+b*n.lev[1],-.34,.24),w=cl(b*n.lev[0]-a*n.lev[1],-.42,.42);g[0]=v*n.lev[0]-w*n.lev[1];g[1]=v*n.lev[1]+w*n.lev[0]}/* sempre dentro da pálpebra aberta */const px=D/(n.eo*180*(FP.H||360)/360);g[3]=Math.max(.05,1.1*px);g[2]=n.v_>.6?-.55:ac?Math.min(1,8/ld)*Math.min(1,n.bri+.2):-Math.min(.9,.25+U.moonI);X_.gli=g;X_.olh=n.olh;X_.lev=n.lev;X_.bri=n.bri*(ac?cl(1.25-ld/(n.so?26:13),0,1):.06);X_.mo=NADA;X_.co=NADA;X_.esc=n.eo;PO[0]=o[0];PO[1]=o[1];PO[2]=o[2];X_.bp=PO;manda(x,pr,nv=='P'?MM.olhoP:MM.olho,TEX.corpo,qual)}}
   CF[3]=al;if(n.so)continue;X_.q=1;AO[0]=.35;AO[1]=.65;for(const l of n.L){X_.p=l.P;X_.b=l.B;manda(x,pr,MM['barba'+nv],TEX.braco,qual)}
   if(M[7]>.6){X_.q=2;X_.p=n.WB;PO[0]=n.pos[0];PO[1]=0;PO[2]=n.pos[2];X_.bp=PO;SG[0]=.04;SG[1]=.24;ND[2]*=.12;X_.sg=SG;X_.nvd=ND;manda(x,pr,nv=='P'?MM.teiaP:MM.teia,TEX.teia,qual)}}
  if(k)gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);return k}
 // Antes da tela: põe tudo no lugar e desenha numa imagem à parte o que está debaixo d'água, já no lugar em que a água o mostra. O mar lê essa imagem e a põe na cor dele
 function antes(x,U){U.colk=NADA;U.colT=UN();fora=false;if(!viva()||ctx0!=x.gl)return;kq=cl(1-(tp-G.t)/DT,0,1);tris=0;arruma(kq);for(const b of BR)if(b.cruza)fora=true;for(const n of NT)if(n.vis&&(n.so?n.E[Y]>-1.5*n.esc:topo(n)>-.5)||n.R.some(r=>r&&r.fora))fora=true;
  if(!PR.fu||FP.leve&&!varia.sea)return;const{gl}=x,q=FP.leve?.7:FP.nivel>2?.6:1,w=Math.max(2,Math.round(FP.W*q)),h=Math.max(2,Math.round(FP.H*q)),un=gl.TEXTURE0+UN();if(fbo===0)return;
  if(!fbo){fbo={f:gl.createFramebuffer(),t:gl.createTexture(),d:gl.createRenderbuffer(),w:0};gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,fbo.t);const f=FP.leve?gl.LINEAR:gl.NEAREST;for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.f);if(fbo.w!=w||fbo.h!=h){fbo.w=w;fbo.h=h;gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,fbo.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,fbo.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbo.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fbo.d);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE){fbo=0;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);return}}
  gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);const V=Object.assign({},U),n=corpo_(x,V,PR.fu,1)+parede_(x,V,PR.fu,1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,FP.W,FP.H);gl.clearColor(0,0,0,1);gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,fbo.t);gl.activeTexture(gl.TEXTURE0);
  if(n){K4[0]=.28/(U.ft*U.asp);K4[1]=.28/U.ft;K4[2]=.55;K4[3]=1;U.colk=K4}}
 // o mar deste quadro: na imagem leve, a versão que lê a imagem do fundo
 const mar=(p,P,U)=>{if(!FP.leve||!U.colk||U.colk[3]<.5)return p;return(p==P.seaJ&&p!=P.sea?varia.seaJ:varia.sea)||p};
 // a parede tapa quase a tela toda: desenhada antes do mar e do céu, o que fica atrás dela nem é calculado. Se ninguém chamar, sai junto com o resto
 let feito=null;function perto(_,U){if(feito==U)return;feito=U;if(!viva()||ctx0!=FP.ctx.gl)return;X_.esp=U.esp;parede_(FP.ctx,Object.assign({},U),PR.ar,0)}
 function desenha(x,U){if(viva()&&ctx0==x.gl){perto(0,U);X_.esp=U.esp;corpo_(x,Object.assign({},U),PR.ar,0)}feito=null}
 function espelho(x,U){if(!fora||!viva()||ctx0!=x.gl)return 0;const V=Object.assign({},U);return corpo_(x,V,PR.ar,2)+parede_(x,V,PR.ar,2)}

 // ---------- Teste no jogo ----------
 let espera=0;function teste(q){const c=q.get('colosso'),num=(k,d)=>q.has(k)?+q.get(k):d,lad=num('lado',1),luz=q.get('luz')||'lampiao';if(!ATALHO.vai({regiao:q.get('regiao')||'mar',hora:q.get('hora')||'21',barco:q.get('barco')||'0',mes:q.get('mes')||'8',clima:'limpo'}))return;chama();S.lampOff=luz=='lua'?1:0;
  const vai=()=>{limpa();const i=S.boat,m=med(i),y=rumoB(),de=d=>{const a=y+num('az',0);return{x:Math.sin(a)*d,z:Math.cos(a)*d,ja:1}},n=nasce({lado:lad});API.teste=n;
   if(FP.nevoa&&!q.has('seco')){const r=/pedra|vulto/.test(c)?y+num('az',0):y+lad*1.2;FP.EFE.breu=1;FP.nevoa({az:r,larg:1.1,alto:c=='vulto'?.44:.3,k:1,luz:1,t:0});if(luz=='raio'&&FP.clarao)setInterval(()=>FP.clarao({az:r}),7000)}
   const roda_=()=>roda(i,lad).forEach((a,k)=>n.ponta(k,{ja:1,dobra:num('dobra',.25),raio:c=='roda'?m.roda.abre:m.roda.fecha}));
   if(c=='pedra')n.pedra(de(num('d',m.pedra.dist)));else if(c=='vulto')n.depe({...de(num('d',m.vulto.dist)),h:num('h',.75),tomba:num('tomba',.1)}).vulto(num('k',1)).cerca({az:num('az',0),d:num('d',m.vulto.dist),alto:m.vulto.alto,t:2});
   else if(c=='reflexo'){const b=B3[i],x=lad*(hbf(b,b.eye[2])+m.reflexo),z=b.eye[2]+.5;n.tona({x:x*Math.cos(y)+z*Math.sin(y),z:z*Math.cos(y)-x*Math.sin(y),ja:1}).olha('voce')}
   else if(c=='olho'){n.pose({palpebra:0,pupila:1}).encosta({lado:lad,ja:q.has('ja')}).olha('voce');setTimeout(()=>n.pose({palpebra:1,pupila:0}),q.has('ja')?600:8000)}
   else if(c=='roda')roda_();else if(c=='ponta'){const b=B3[i],l=braco({lado:lad,z:b.eye[2]+1});l.sobe({t:3}).pega({t:4});setTimeout(()=>l.aponta([lad*b.b*.2,b.fy+.4,b.eye[2]+.9]).pose({apalpa:1}),6000)}
   else{roda_();if(FP.queda)FP.queda({n:1,lado:lad,cava:m.cava.funda,fundo:22,enche:8,cor:'#07090d'});n.funil({t:3});setTimeout(()=>n.boca({abre:0}),2500);if(c=='boca')setInterval(()=>n.boca({abre:n.BO&&n.BO.abre.p?0:1,t:1.5}),4000);if(c=='saida')setTimeout(()=>n.vaza(),9000)}};
  clearInterval(espera);if(pronto())vai();else espera=setInterval(()=>{if(!pronto())return;clearInterval(espera);vai()},100)}
 if(typeof window!='undefined'&&typeof location!='undefined'&&/[?&]colosso=/.test(location.search))addEventListener('load',()=>setTimeout(()=>teste(new URLSearchParams(location.search)),900));

 // um vértice do corpo no lugar, como a placa o põe. Serve aos testes e à silhueta
 function vertice(n,o,i,s=n.esc,c=n.pos,mo=n.mo,co=n.co){const v=o.v,k=i*NVE,w=mo[0],z=v[k+2],h=Math.max(z,0),P=[0,1,2].map(j=>v[k+j]+(v[k+3+j]-v[k+j])*w),tp=v[k+10];if(tp<.5||tp==7){const f=1+mo[1]*sv(.2,1.4,z)*(1-sv(3.4,5.2,z));P[0]*=f;P[1]*=f}P[0]+=co[0]*h*h*.5;P[1]+=co[1]*h*h*.5;const M=n.M;return[0,1,2].map(j=>(M[j]*P[0]+M[3+j]*P[1]+M[6+j]*P[2])*s+c[j])}
 function limpa(){NT=[];BR=[];fora=false;qt=qA=0}
 const API={chama,get pronto(){return pronto()},MED,med,nasce,braco,roda,quieto,passo,quadro,arruma,antes,perto,desenha,espelho,mar,limpa,abre:q=>teste(new URLSearchParams(q)),barco:BC,luzTeia:0,grossura,naCurva,get lista(){return NT},get bracos(){return BR},get fora(){return fora},get tris(){return tris},
  _:{FORMA,conta,NV,GH,NVE,TOPO,CAB,PERF,peleCorpo,peleBraco,peleTeia,vertice,VS,FS,rampa,E:{X,Y,Z,H,P_,R_,PL,PU},C:{AL,PEG,SAI,ESC:ESG}}};
 return API})();
if(typeof module!='undefined')module.exports=COLOSSO3D;
