// O barco como corpo rígido: pontos de empuxo no casco, massa, inércia, vento, arrasto e água dentro do barco.
// Só contas, sem tela e sem sorteio: roda no node (testes/barco.js). primeira.js dá o passo; remo.js entrega remos, âncora e peixe como forças.
// SI em tudo (kg, m, s, N, rad). No barco: x direita, y cima, z proa. p > 0 levanta a proa, r > 0 abaixa o lado direito, h gira a proa para a direita.
// y = 0 com o barco carregado e parado: é a linha d'água do desenho. O calado sai do peso, não o contrário.
const CASCO=(()=>{
 const g=9.81,RO=1025,AR=1.2,GENTE=75;                             // gravidade, água do mar, ar (kg/m³) e a pessoa (kg)
 const NZ=6,NP=NZ*4,XT=[-.7638,-.2887,.2887,.7638];                 // 6 fatias da popa à proa com 4 pontos cada: 24 pontos de empuxo
 const FILTRO=.07;                                                 // segundos: alisa a velocidade da água, que muda em degraus a cada estado do mar
 const lim=(x,a,b)=>x<a?a:x>b?b:x;
 // Por barco. Tudo aqui é ajuste do jogo, conferido contra barcos parecidos; o resto sai das medidas de B3.
 // cub: kg de casco vazio por m³ de comprimento x boca x pontal. tra: motor, tralha e carga (kg). sec: forma da seção (2 = em V, 6 = caixa)
 // alt: altura do peso dessa tralha. casa: área de lado, área de frente (m²) e altura da cabine. tz: onde a tralha vai, quando é pouca demais para nivelar o barco (a poita de pedra na proa da canoa)
 const FIS=[{cub:28,tra:40,alt:.24,sec:3.3,casa:[0,0,0]},{cub:24,tra:95,alt:.35,sec:3.7,casa:[.3,.3,1]},{cub:40,tra:700,alt:.3,sec:3.5,casa:[2.2,1.8,1.6]},{cub:85,tra:5e3,alt:-.2,sec:4,casa:[11,8,2.8]},{cub:125,tra:1.2e5,alt:-1.6,sec:8,casa:[82,60,8]},{cub:55,tra:15,tz:2.8,alt:.05,sec:3.8,casa:[0,0,0]},{cub:80,tra:9500,alt:.55,sec:3,casa:[19,13,3.1]}];
 const ZETA=[[.14,.2,.36],[.1,.2,.36],[.09,.2,.36],[.085,.2,.36],[.085,.2,.36],[.12,.2,.3],[.085,.2,.36]];   // amortecimento de balanço, arfagem e subida (fração do crítico)
 const LADO=.9,AFUNDA=.45;                                         // massa de água que anda junto de lado (fração do peso) e arrasto a mais por peso a mais
 const DEDENTRO=.5;                                                // casco fino embaixo, bancos e tralha: só metade do volume de dentro enche
 const SOLTA=4;                                                    // quanto a água de dentro corre por radiano: ajuste do jogo, o bote com água fica bambo sem deitar
 const VIRA=.34,MAXR=.55,MAXP=.5;                                  // rad. Depois de VIRA o casco endireita com mais força: ajuste do jogo. MAXR e MAXP são batentes de segurança; bateu conta os segundos encostado neles, e o teste cobra zero

 class Casco{
  constructor(b,i,hbf,shf){this.falhas=this.bateu=0;this.b=b;this.i=i;const F=this.F=FIS[i],L=this.L=b.zf-b.za,B=this.B=2*b.b;
   for(const k of['px','py','pz','pd','pA','pt','ay','ai','aj','au','av','aw'])this[k]=new Float64Array(NP);this.sz=new Float64Array(NZ);this.sq=new Float64Array(NZ);this.sx=new Float64Array(NZ);this.sv=new Float64Array(NZ);
   this.R=new Float64Array(9);this.f=new Float64Array(6);this.e=new Float64Array(6);this.media=new Float64Array(6);
   // calado: o que desloca, em água, o peso de tudo que está a bordo
   let a=.01,c=B;for(let k=0;k<50;k++){const m=(a+c)/2;this.forma(m,hbf,shf);this.volume()*RO<this.vazio(m)+F.tra+GENTE?a=m:c=m}
   const T=this.T=c;this.forma(T,hbf,shf);this.V0=this.volume();this.mc=this.vazio(T);this.m0=this.mc+F.tra+GENTE;
   // casco vazio: centro na metade do pontal e raios de giração usuais em barco (0,38 da boca, 0,26 do comprimento)
   let A=0,z=0,x=0;for(let k=0;k<NP;k++){A+=this.pA[k];z+=this.pA[k]*this.pz[k]}this.zc=z/A;this.kx=.38*B;this.kz=.26*L;this.yc=-T+.5*(b.s0+T);
   // a pessoa no lugar de costume, em pé. A tralha fica onde deixa o barco sem inclinar para a proa ou para a popa
   this.gx=0;this.gy=b.eye[1]+FB(i).pe-.6;this.gz=b.eye[2];let zb=0,V=0;for(let k=0;k<NP;k++){const v=this.pA[k]*this.imerso(k,-this.py[k]);V+=v;zb+=v*this.pz[k]}zb/=V;
   this.ty=F.alt;this.tz=F.tz===undefined?(this.m0*zb-this.mc*this.zc-GENTE*this.gz)/F.tra:F.tz;
   // água dentro: até onde o desenho mostra (0,21 m de altura no piso)
   for(let k=0;k<NP;k++)x+=this.pA[k];this.mA=RO*x*.86*.8*.21*DEDENTRO;this.lx=b.b*.42;this.lz=L*.16;this.ag=0;this.ax=this.az=0;
   // rigidez medida no próprio modelo e, dela, a água que o casco leva junto: a que dá o período natural de cada barco (per em B3)
   this.zera();this.pesa();const d=.02,q=(y,p,r)=>{this.y=y;this.p=p;this.r=r;this.gira();this.pesa();this.flutua(null);return[this.f[1],-(this.f[3]-(this.cy*this.f[2]-this.cz*this.f[1])),-(this.f[5]-(this.cx*this.f[1]-this.cy*this.f[0]))]},K=[(q(-d,0,0)[0]-q(d,0,0)[0])/2/d,(q(0,-d,0)[1]-q(0,d,0)[1])/2/d,(q(0,0,-d)[2]-q(0,0,d)[2])/2/d];
   this.K=K;const w=b.per.map(t=>6.2832/t);this.A3=Math.max(.2*this.m,K[0]/w[2]**2-this.m);this.A5=Math.max(.1*this.I5,K[1]/w[1]**2-this.I5);this.A4=Math.max(.1*this.I4,K[2]/w[0]**2-this.I4);
   const Z=ZETA[i];this.B4=2*Z[0]*Math.sqrt(K[2]*(this.I4+this.A4));this.B5=2*Z[1]*Math.sqrt(K[1]*(this.I5+this.A5));this.B3=2*Z[2]*Math.sqrt(K[0]*(this.m+this.A3));
   let zz=0;for(let k=0;k<NZ;k++)zz+=this.sq[k]*this.sz[k]**2;this.A6=LADO*this.m0*zz;
   // vento: lado e frente do casco fora d'água (m²), já com o coeficiente de arrasto, e a altura onde ele empurra
   this.vl=.75*L*(b.s0*.75+b.s1*.25)*.92+F.casa[0]*1.1;this.vf=.7*B*b.s0+F.casa[1]*1.1;this.valt=(.75*L*b.s0*b.s0*.5+F.casa[0]*1.1*F.casa[2])/this.vl;{let q=0,s=0;for(let k=0;k<NZ;k++){const a=shf(b,this.sz[k]);q+=a;s+=a*this.sz[k]}this.vlon=s/q}this.zera()}
  vazio(T){return this.F.cub*this.L*this.B*(this.b.s0+T)}
  // pontos de empuxo: cada um é uma coluna do casco, com o fundo inclinado (de py-pd a py+pd) e área pA vista de cima
  // a coluna de fora termina de encher onde a largura na linha d'água fica igual à da seção de verdade, y = -t + (t+s)·|x|^sec
  forma(T,hbf,shf){const b=this.b,e=this.F.sec,dz=this.L/NZ;let S=0;for(let k=0;k<NZ;k++){let hb=0,s=0;for(let j=0;j<4;j++){const z=b.za+dz*(k+(j+.5)/4);hb+=hbf(b,z)/4;s+=shf(b,z)/4}
    const z=b.za+dz*(k+.5),u=z>b.zm?(z-b.zm)/(b.zf-b.zm):(b.zm-z)/(b.zm-b.za),t=T*(1-(z>b.zm?.7:.35)*u*u),meio=-t+(t+s)*Math.pow(.5,e),agu=2*Math.pow(t/(t+s),1/e)-1,cheio=meio<0&&agu>.05?Math.min(s,meio-meio/agu):s;this.sz[k]=z;this.sq[k]=t*dz;S+=t*dz;
    for(let j=0;j<4;j++){const q=k*4+j,fora=j%3==0,lo=fora?meio:-t,hi=fora?cheio:meio;this.px[q]=XT[j]*hb;this.pz[q]=z;this.py[q]=(lo+hi)/2;this.pd[q]=(hi-lo)/2;this.pA[q]=hb*.5*dz;this.pt[q]=s-(lo+hi)/2}}for(let k=0;k<NZ;k++)this.sq[k]/=S}
  // altura média de casco debaixo d'água na coluna k, com a água s metros acima do meio do fundo dela
  imerso(k,s){const d=this.pd[k];if(s>this.pt[k])s=this.pt[k];return s<=-d?0:s<d?(s+d)*(s+d)/(4*d):s}
  volume(){let v=0;for(let k=0;k<NP;k++)v+=this.pA[k]*this.imerso(k,-this.py[k]);return v}
  zera(h=0){this.y=this.vy=this.p=this.vp=this.r=this.vr=this.vx=this.vz=this.w=this.wa=this.wb=this.wc=0;this.h=h;this.dx=this.dz=this.vez=0;this.ax=this.az=0;this.wet=this.w1=1;this.e.fill(0);this.fh=this.fp=this.fr=this.wx=this.wz=0;this.media.fill(0);this.novo=true;this.gira()}
  // centro da pessoa, no barco
  gente(x,y,z){this.gx=x;this.gy=y;this.gz=z}
  // força de fora (N) aplicada num ponto a partir da origem do barco, com os eixos do mundo. Vale só para o próximo passo
  forca(x,y,z,fx,fy,fz){const e=this.e;e[0]+=fx;e[1]+=fy;e[2]+=fz;e[3]+=y*fz-z*fy;e[4]+=z*fx-x*fz;e[5]+=x*fy-y*fx}
  // matriz do barco para o mundo, em colunas
  gira(){const R=this.R,ch=Math.cos(this.h),sh=Math.sin(this.h),cp=Math.cos(this.p),sp=Math.sin(this.p),cr=Math.cos(this.r),sr=Math.sin(this.r);
   R[0]=cr*ch+sr*sp*sh;R[1]=-sr*cp;R[2]=-cr*sh+sr*sp*ch;R[3]=sr*ch-cr*sp*sh;R[4]=cr*cp;R[5]=-sr*sh-cr*sp*ch;R[6]=cp*sh;R[7]=sp;R[8]=cp*ch}
  // massa, centro de gravidade e inércia com o que está a bordo agora
  pesa(){const F=this.F,mw=this.mA*this.ag,m=this.m=this.mc+F.tra+GENTE+mw,wy=this.b.fy+.1*this.ag,X=(GENTE*this.gx+mw*this.ax)/m,Y=(this.mc*this.yc+F.tra*this.ty+GENTE*this.gy+mw*wy)/m,Z=(this.mc*this.zc+F.tra*this.tz+GENTE*this.gz+mw*this.az)/m,s=(M,x,y,z)=>{x-=X;y-=Y;z-=Z;this.I5+=M*(y*y+z*z);this.I6+=M*(x*x+z*z);this.I4+=M*(x*x+y*y)};
   const f=this.mc+F.tra*(FB(this.i).remo?.3:1),k2=this.kz*this.kz,q2=this.kx*this.kx;this.I4=f*q2+GENTE*.24;this.I5=f*k2+GENTE*.24;this.I6=f*(k2+q2*.6)+GENTE*.03;s(this.mc,0,this.yc,this.zc);s(F.tra,0,this.ty,this.tz);s(GENTE,this.gx,this.gy,this.gz);s(mw,this.ax,wy,this.az);
   const R=this.R;this.cx=R[0]*X+R[3]*Y+R[6]*Z;this.cy=R[1]*X+R[4]*Y+R[7]*Z;this.cz=R[2]*X+R[5]*Y+R[8]*Z}
  // empuxo ponto a ponto. f: força e momento em volta da origem. A água empurra para fora da ladeira da onda, não só para cima
  // Perguntar à água é o que mais custa: cada passo pergunta em metade das fatias e, nas outras, a altura segue com a velocidade que tinha (erro abaixo de 1 mm)
  flutua(agua,dt=0){const{px,py,pz,pd,pA,R,f,sx,sv,ay,ai,aj,au,av,aw}=this,vez=this.vez^=1,tudo=this.novo;let fx=0,fy=0,fz=0,tx=0,ty=0,tz=0,V=0,a0=0,ah=0,az=0,azz=0,ahz=0,axx=0,ahx=0;sx.fill(0);sv.fill(0);const zm=this.zc,ux=this.vx,uz=this.vz;
   for(let k=0;k<NP;k++){const x=px[k],y=py[k],z=pz[k],dx=R[0]*x+R[3]*y+R[6]*z,dy=R[1]*x+R[4]*y+R[7]*z,dz=R[2]*x+R[5]*y+R[8]*z,A=pA[k];let wy=0,ix=0,iz=0;
    if(agua){const q=k>>2,u=z-zm;if(tudo||(q&1)==vez){const w=agua(dx,dz);ay[k]=w.y;ai[k]=w.ix;aj[k]=w.iz;au[k]=w.vx;av[k]=w.vy;aw[k]=w.vz}else ay[k]+=av[k]*dt;
     wy=ay[k];ix=ai[k];iz=aj[k];const e=av[k]+(ux-au[k])*ix+(uz-aw[k])*iz;sx[q]+=au[k]*.25;sv[q]+=aw[k]*.25;a0+=A;ah+=A*e;azz+=A*u*u;ahz+=A*u*e;az+=A*u;axx+=A*x*x;ahx+=A*x*e}
    const v=this.imerso(k,wy-this.y-dy);if(v>0){const n=RO*g*A*v,nx=-ix*n,nz=-iz*n,Y=dy-pd[k]+v*.5;V+=A*v;fx+=nx;fy+=n;fz+=nz;tx+=Y*nz-dz*n;ty+=dz*nx-dx*nz;tz+=dx*n-Y*nx}}
   f[0]=fx;f[1]=fy;f[2]=fz;f[3]=tx;f[4]=ty;f[5]=tz;this.wet=V/this.V0;if(agua){this.ah=ah/a0;this.ap=(ahz-az*ah/a0)/azz;this.ar=-ahx/axx}}
  // um passo de dt segundos. agua: oc.agua. vento: {x,z} em m/s. solto: o barco anda e gira; senão está amarrado no lugar e só balança
  passo(dt,agua,vento,solto){const{R,f,e,F}=this;this.pesa();this.flutua(agua,dt);const m=this.m,ch=Math.cos(this.h),sh=Math.sin(this.h),wet=Math.min(this.wet,3),D=this.m0*(1+AFUNDA*(wet-1)),yT=-this.T*.5;
   // a ladeira da onda leva o barco e a água que anda junto com ele, em vaivém. O empurrão médio da onda (uma força pequena, que no bote
   // de verdade some no arrasto) é descontado, e o giro médio também: ajuste do jogo, para só vento e maré
   // levarem o barco e a proa não rodar sozinha. São duas médias de 4 s em sequência: com uma só, cada mudança da média deixava um empurrão de sobra
   const lu=f[0]*sh+f[2]*ch,ls=f[0]*ch-f[2]*sh,ln=dt/4,M=this.media;for(let i=0;i<3;i++){const q=f[i*2];M[i]+=(q-M[i])*ln;M[i+3]+=(q-M[i]-M[i+3])*ln}const mex=M[0]+M[3],mez=M[1]+M[4],lu0=mex*sh+mez*ch,ls0=mex*ch-mez*sh;let U=0,S=0,tx=f[3]+e[3],ty=f[4]-M[2]-M[5]+e[4],tz=f[5]+e[5],fy=f[1]+e[1];
   const poe=(x,y,z,s,u)=>{const a=s*ch+u*sh,c=u*ch-s*sh,X=R[0]*x+R[3]*y+R[6]*z,Y=R[1]*x+R[4]*y+R[7]*z,Z=R[2]*x+R[5]*y+R[8]*z;S+=s;U+=u;tx+=Y*c;ty+=Z*a-X*c;tz-=Y*a};
   U+=e[0]*sh+e[2]*ch;S+=e[0]*ch-e[2]*sh;
   // arrasto: velocidade do casco em relação à água, fatia por fatia. De lado cada fatia segura por si, e por isso o giro também freia
   let mx=0,mz=0;for(let k=0;k<NZ;k++){const q=this.sq[k];mx+=this.sx[k]*q;mz+=this.sv[k]*q;if(solto){const s=(this.vx-this.sx[k])*ch-(this.vz-this.sv[k])*sh+this.w*this.sz[k];poe(0,yT,this.sz[k],-D*q*(.9*s+1.3*s*Math.abs(s)),0)}}
   if(solto){const u=(this.vx-mx)*sh+(this.vz-mz)*ch;poe(0,yT,0,0,-D*(.1*u+.17*u*Math.abs(u)));ty-=(this.I6+this.A6)*(.2*this.w+.4*this.w*Math.abs(this.w))}
   // vento no casco e na cabine, e outro tanto na pessoa
   {const a=vento.x-this.vx,c=vento.z-this.vz,n=.5*AR*Math.hypot(a,c),s=(a*ch-c*sh)*n,u=(a*sh+c*ch)*n,pe=FB(this.i).porte>2?0:.5;poe(0,this.valt,this.vlon,s*this.vl,u*this.vf);if(pe)poe(this.gx,this.gy+.1,this.gz,s*pe,u*pe)}
   // do ponto de origem para o centro de gravidade. Amarrado, o barco ainda acompanha o vaivém da onda (o cabo é frouxo para isso),
   // mas quem segura o vento e o peixe é o cabo, na linha d'água
   {const a=S*ch+U*sh,c=U*ch-S*sh,Y=solto?this.cy:-this.y;tx-=this.cy*f[2]+Y*c-this.cz*fy;tz-=this.cx*fy-this.cy*f[0]-Y*a;if(solto)ty-=this.cz*(f[0]+a)-this.cx*(f[2]+c)}
   // subida, arfagem e balanço: a água presa ao casco segue a onda e o que sobra de velocidade vira marola
   if(this.novo){this.novo=false;this.fh=this.ah;this.fp=this.ap;this.fr=this.ar}const k=Math.min(1,dt/FILTRO),gh=(this.ah-this.fh)*k,gp=(this.ap-this.fp)*k,gr=(this.ar-this.fr)*k;this.fh+=gh;this.fp+=gp;this.fr+=gr;const w1=Math.min(1,wet);
   // o casco que cai na água arranca: a massa de água que ele passa a levar tira a velocidade dele
   if(w1>this.w1)fy-=this.A3*(w1-this.w1)/dt*(this.vy-this.fh);this.w1=w1;
   fy+=w1*(this.A3*gh/dt-this.B3*(this.vy-this.fh))-m*g;const vr=this.vr-this.fr,tp=w1*(this.A5*gp/dt-this.B5*(this.vp-this.fp));let tr=w1*(this.A4*gr/dt-this.B4*vr*(1+Math.abs(vr)*1.6));
   const ex=Math.abs(this.r)-VIRA;if(ex>0)tr-=Math.sign(this.r)*ex*this.K[2]*16+Math.min(1,ex*8)*this.B4*4*vr;
   // giro, nos eixos do barco (Euler): o termo cruzado só leva a massa de verdade
   let a=this.wa,b=this.wb,c=this.wc;const X=R[0]*tx+R[1]*ty+R[2]*tz-tp,Y=R[3]*tx+R[4]*ty+R[5]*tz,Z=R[6]*tx+R[7]*ty+R[8]*tz-tr,{I4,I5,I6}=this,rx=this.cx,ry=this.cy,rz=this.cz;
   let ox=R[0]*a+R[3]*b+R[6]*c,oy=R[1]*a+R[4]*b+R[7]*c,oz=R[2]*a+R[5]*b+R[8]*c,vx=this.vx+oy*rz-oz*ry,vy=this.vy+oz*rx-ox*rz,vz=this.vz+ox*ry-oy*rx;
   const na=a+(X+(I6-I4)*b*c)/(I5+this.A5)*dt,nb=b+(Y+(I4-I5)*c*a)/(I6+this.A6)*dt,nc=c+(Z+(I5-I6)*a*b)/(I4+this.A4)*dt;
   const cr=Math.cos(this.r),sr=Math.sin(this.r),cp=Math.cos(this.p);this.vp=-(na*cr+nb*sr);this.w=solto?(nb*cr-na*sr)/cp:0;this.vr=this.w*Math.sin(this.p)-nc;
   this.p+=this.vp*dt;this.r+=this.vr*dt;if(Math.abs(this.p)>MAXP){this.p=lim(this.p,-MAXP,MAXP);this.vp=0}if(Math.abs(this.r)>MAXR){this.bateu+=dt;this.r=lim(this.r,-MAXR,MAXR);this.vr=0}
   if(solto)this.h=Math.atan2(Math.sin(this.h+this.w*dt),Math.cos(this.h+this.w*dt));
   // de volta aos eixos do barco, depois de batentes e amarras
   {const q=this.w*Math.cos(this.p),cr=Math.cos(this.r),sr=Math.sin(this.r);this.wa=-this.vp*cr-q*sr;this.wb=q*cr-this.vp*sr;this.wc=this.w*Math.sin(this.p)-this.vr}
   // anda: para a frente quase só o peso; de lado, o peso e a água que vai junto
   vy+=fy/(m+this.A3*w1)*dt;const au=((lu-lu0)*1.07+U)/(m*1.07),as=((ls-ls0)*(1+LADO)+S)/(m*(1+LADO));vx+=(as*ch+au*sh)*dt;vz+=(au*ch-as*sh)*dt;
   this.gira();const X0=this.cx,Y0=this.cy,Z0=this.cz;a=this.wa;b=this.wb;c=this.wc;ox=R[0]*a+R[3]*b+R[6]*c;oy=R[1]*a+R[4]*b+R[7]*c;oz=R[2]*a+R[5]*b+R[8]*c;
   this.vy=vy-(oz*X0-ox*Z0);if(solto){this.vx=vx-(oy*Z0-oz*Y0);this.vz=vz-(ox*Y0-oy*X0)}else this.vx=this.vz=0;
   this.y+=this.vy*dt;this.dx=this.vx*dt;this.dz=this.vz*dt;this.wx=mx;this.wz=mz;e.fill(0);
   // a água de dentro corre para o lado baixo, com atraso
   if(this.ag>.001){const q=Math.min(1,dt*2.6),s=1-.55*this.ag;this.ax+=(lim(this.r*SOLTA,-1,1)*this.lx*s-this.ax)*q;this.az+=(lim(-this.p*3,-1,1)*this.lz*s-this.az)*q}else this.ax=this.az=0;
   if(!isFinite(this.y+this.p+this.r+this.h+this.vx+this.vz+this.w)){this.falhas++;this.zera(isFinite(this.h)?this.h:0)}}
  // energia guardada no balanço (J), em água parada: movimento, peso e empuxo. Para o teste
  energia(){this.gira();this.pesa();let E=.5*(this.m+this.A3*this.w1)*this.vy**2+.5*(this.I5+this.A5)*this.wa**2+.5*(this.I4+this.A4)*this.wc**2+this.m*g*(this.y+this.cy);const R=this.R;
   for(let k=0;k<NP;k++){const s=-(this.y+R[1]*this.px[k]+R[4]*this.py[k]+R[7]*this.pz[k]),d=this.pd[k],u=Math.min(s,this.pt[k]);E+=RO*g*this.pA[k]*(u<=-d?0:u<d?(u+d)**3/(12*d):(8*d*d*d)/(12*d)+(u*u-d*d)/2)+(s>u?RO*g*this.pA[k]*u*(s-u):0)}return E}
 }
 return{novo:(b,i,hbf,shf)=>new Casco(b,i,hbf,shf),NP,GENTE,FIS}})();
if(typeof module!='undefined')module.exports=CASCO;
