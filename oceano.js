// Oceano: espectro de ondas -> FFT inversa (Tessendorf, 2001) em duas escalas, na CPU.
// Como a água existe na CPU, o casco flutua na MESMA onda que você vê.
// A FFT é cara. Por isso o mar só é calculado de tempos em tempos (pas), sempre um estado adiantado e em fatias, para nenhum quadro pesar.
// Entre um estado e o outro a água é interpolada, tanto na física (agua) quanto no desenho (mistura).
const GRAV=9.81;
// Onde o barco está no mundo, em metros. O barco fica sempre na origem do desenho e da física: quem anda é o mundo.
const OFF={x:0,z:0};
class Ocean{
 constructor(N){this.N=N;this.c=[0,1].map(()=>({L:1,h0:new Float32Array(N*N*4),w:new Float32Array(N*N),kx:new Float32Array(N*N),kz:new Float32Array(N*N),ki:new Float32Array(N*N),A:new Float32Array(N*N*2),tx:new Float32Array(N*N*4),sl:new Float32Array(N*N*4),fo:new Float32Array(N*N)}));
  // três estados em rodízio: ea (passou), eb (vem aí) e ec (sendo calculado). tx e sl são a mistura que vai para o desenho
  const est=()=>({t:0,g:[0,1].map(()=>({tx:new Float32Array(N*N*4),sl:new Float32Array(N*N*4)}))});this.ea=est();this.eb=est();this.ec=est();this.B=new Float32Array(N*N*2);this.t=0;this.f=0;this.pas=1/20;this.fatia=0;this.des=false;this.cor=[0,0];this.sv=[0,0,0];
  this.rev=new Uint16Array(N);const b=Math.log2(N);for(let i=0;i<N;i++){let r=0;for(let j=0;j<b;j++)if(i>>j&1)r|=1<<(b-1-j);this.rev[i]=r}
  this.co=new Float32Array(N/2);this.si=new Float32Array(N/2);for(let i=0;i<N/2;i++){this.co[i]=Math.cos(2*Math.PI*i/N);this.si[i]=Math.sin(2*Math.PI*i/N)}this.amp=1;this.lam=1.1;this.que=0;this.sw=[[0,.01,0,0],[0,.01,0,2.1],[0,.01,0,4.4]]}
 // seed: sorteio das fases (fica fixo); h: profundidade (m); L1: tamanho da malha maior (m)
 // As fases nunca mudam. O tempo só mexe na amplitude de cada onda (espectro), então o mar cresce, encurta e vira sem salto.
 build(seed,h,L1){const N=this.N,R=rng(seed),ga=()=>Math.sqrt(-2*Math.log(Math.max(R(),1e-6)))*Math.cos(6.2832*R());this.h=h;for(let i=0;i<6;i++)R();
  const kc=Math.PI*N/L1*.55;[L1,L1/6.7].forEach((L,ci)=>{const c=this.c[ci];c.L=L;const dk=2*Math.PI/L;c.G=new Float32Array(N*N*2);c.fx=new Float32Array(N*N);c.w4=new Float32Array(N*N);c.an=new Float32Array(N*N);c.am=new Float32Array(N*N);c.par=[];c.pos=0;c.h0.fill(0);c.fo.fill(0);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,m=i<N/2?i:i-N,n=j<N/2?j:j-N,kx=m*dk,kz=n*dk,k=Math.hypot(kx,kz);c.kx[q]=kx;c.kz[q]=kz;c.ki[q]=k>1e-6?1/k:0;const th=Math.tanh(k*h),w=c.w[q]=Math.sqrt(GRAV*k*th);c.G[q*2]=ga();c.G[q*2+1]=ga();
    if(k<1e-6||(ci?k<kc:k>=kc))continue;const dw=GRAV*(th+k*h*(1-th*th))/(2*w);c.w4[q]=Math.pow(w,-4);c.an[q]=Math.atan2(kx,kz);
    // parte de cada onda que não depende do tempo: forma do espectro de Bretschneider, corte das curtas e tamanho da célula
    c.fx[q]=Math.sqrt(.3125*Math.pow(w,-5)*dw/k*Math.exp(-Math.pow(k/(Math.PI*N/L*.9),4))*dk*dk/2)*.7071;
    const r=((N-j)%N)*N+(N-i)%N;if(q<=r)c.par.push(q,r)}})}
 // Hs: altura significativa (m), Tp: período de pico (s), dir: de onde vem. parte: fração das ondas atualizada nesta chamada; k: quanto cada uma anda até o alvo
 espectro(Hs,Tp,dir,parte=1,k=1){this.Hs=Hs;const wp4=Math.pow(2*Math.PI/Tp,4),e=Hs*Math.sqrt(wp4);for(const c of this.c){const{par,G,h0,fx,w4,an,am}=c,n=par.length/2,m=Math.ceil(n*parte);
   for(let i=0;i<m;i++){const p=c.pos=(c.pos+1)%n,q=par[p*2],r=par[p*2+1];const s=Math.exp(-.625*wp4*w4[q])*e;for(const b of q==r?[q]:[q,r]){const cs=Math.cos(an[b]-dir),D=(cs>0?cs*cs*.592:0)+.0223;am[b]+=(s*fx[b]*Math.sqrt(D)-am[b])*k}
    const aq=am[q],ar=am[r],a=G[q*2]*aq,b=G[q*2+1]*aq,d=G[r*2]*ar,f=G[r*2+1]*ar;h0[q*4]=a;h0[q*4+1]=b;h0[q*4+2]=d;h0[q*4+3]=-f;h0[r*4]=d;h0[r*4+1]=f;h0[r*4+2]=a;h0[r*4+3]=-b}}}
 // ondulação de longe: três ondas compridas somadas à malha. Vivem em coordenadas do barco; andar só soma fase
 longe(H,T,d,dt,dx,dz){const S=this.sw;for(let i=0;i<3;i++){const o=S[i],t=T*[1,1.11,.9][i],a=d+[0,.2,-.25][i],w=6.2832/t;let k=w*w/GRAV;for(let j=0;j<4;j++)k=w*w/(GRAV*Math.tanh(Math.max(.02,k*this.h)));k=Math.min(k,1);this.sv[i]=w;o[0]=Math.sin(a)*k;o[1]=Math.cos(a)*k;o[2]=H*.204;o[3]=(o[3]+w*dt+o[0]*dx+o[1]*dz)%6.28318530718}}
 // ---------- Cálculo de um estado, em 10 fatias parecidas ----------
 // fft por linhas (0) ou por colunas (1)
 fft(a,col){const N=this.N,{rev,co,si}=this,s=col?N:1,p0=col?1:N;for(let l=0;l<N;l++){const o=l*p0;for(let i=0;i<N;i++){const j=rev[i];if(j>i){const p=(o+i*s)*2,q=(o+j*s)*2;let t=a[p];a[p]=a[q];a[q]=t;t=a[p+1];a[p+1]=a[q+1];a[q+1]=t}}
   for(let z=2;z<=N;z<<=1){const hf=z>>1,st=N/z;for(let i=0;i<N;i+=z)for(let j=0,k=0;j<hf;j++,k+=st){const p=(o+(i+j)*s)*2,q=(o+(i+j+hf)*s)*2,c=co[k],d=si[k],x=a[q]*c-a[q+1]*d,y=a[q]*d+a[q+1]*c;a[q]=a[p]-x;a[q+1]=a[p+1]-y;a[p]+=x;a[p+1]+=y}}}}
 // cada onda no instante t. A = altura + i·Dx, uma por malha. B = Dz da malha maior + i·Dz da menor: as duas na mesma conta
 ondas(ci,t){const n=this.N*this.N,B=this.B,c=this.c[ci],{A,h0,w,kx,kz,ki}=c;for(let q=0;q<n;q++){const co=Math.cos(w[q]*t),s=Math.sin(w[q]*t),a=h0[q*4],b=h0[q*4+1],e=h0[q*4+2],f=h0[q*4+3],hr=a*co-b*s+e*co+f*s,hi=a*s+b*co-e*s+f*co,ux=kx[q]*ki[q],uz=kz[q]*ki[q];A[q*2]=hr+hr*ux;A[q*2+1]=hi+hi*ux;if(ci){B[q*2]+=hr*uz;B[q*2+1]+=hi*uz}else{B[q*2]=hi*uz;B[q*2+1]=-hr*uz}}}
 // tx: Dx, altura, Dz, espuma. sl: inclinação para o desenho (0, 1) e a da superfície já deslocada, para a física (2, 3)
 malha(ci,dt,g0){const N=this.N,c=this.c[ci],{A,fo}=c,B=this.B,{tx,sl}=g0,g=N/(2*c.L),lm=this.lam*this.amp,am=this.amp,dec=Math.exp(-dt*(ci?1.1:.5)),qb=.74+this.que*.1,m=N-1; // que: vento forte quebra a crista mais cedo
  for(let j=0;j<N;j++){const jp=((j+1)&m)*N,jm=((j-1)&m)*N,jj=j*N;for(let i=0;i<N;i++){const q=jj+i,ip=jj+((i+1)&m),im=jj+((i-1)&m),up=jp+i,dn=jm+i;
    const xx=(A[ip*2+1]-A[im*2+1])*g*lm,zz=(B[up*2+ci]-B[dn*2+ci])*g*lm,xz=(A[up*2+1]-A[dn*2+1])*g*lm,J=(1+xx)*(1+zz)-xz*xz,sx=(A[ip*2]-A[im*2])*g,sz=(A[up*2]-A[dn*2])*g,k=1/(J>.3?J:.3);
    let F=fo[q]*dec;const nw=(qb-J)*2.4;if(nw>F)F=nw>1?1:nw;fo[q]=F;const p=q*4;tx[p]=A[q*2+1];tx[p+1]=A[q*2];tx[p+2]=B[q*2+ci];tx[p+3]=F;sl[p]=sx;sl[p+1]=sz;sl[p+2]=((1+zz)*sx-xz*sz)*k;sl[p+3]=((1+xx)*sz-xz*sx)*k}}}
 fatiar(i,e,dt){if(i<2)this.ondas(i,e.t);else if(i<8)this.fft([this.c[0].A,this.c[1].A,this.B][(i-2)>>1],i&1);else this.malha(i-8,dt,e.g[i-8])}

 // ---------- Relógio do mar ----------
 // começa do zero com dois estados prontos. antes: segundos simulados para a espuma já existir
 inicia(antes=0){this.t=0;this.f=0;this.des=false;const p=this.pas;for(let t=-Math.round(antes/p);t<2;t++){const e=t==0?this.ea:this.eb;e.t=t*p;for(let i=0;i<10;i++)this.fatiar(i,e,p)}this.ec.t=2*p;this.fatia=0;return this}
 // anda h segundos. Devolve true quando um estado novo vai começar: é a hora de mudar o espectro
 anda(h){this.t+=h;let v=false;if(this.t>=this.eb.t){this.adianta(1);const a=this.ea;this.ea=this.eb;this.eb=this.ec;this.ec=a;a.t=this.eb.t+this.pas;this.fatia=0;v=true}this.f=(this.t-this.ea.t)/(this.eb.t-this.ea.t);return v}
 // faz as fatias até a parte q do próximo estado (0 a 1)
 adianta(q){const n=Math.min(10,Math.ceil(q*10)),e=this.ec;while(this.fatia<n)this.fatiar(this.fatia++,e,e.t-this.eb.t)}
 // chamado uma vez por quadro: divide a conta pelo tempo que falta
 trabalha(dt){this.adianta((this.t+dt-this.ea.t)/(this.eb.t-this.ea.t))}
 // desenho: água de um instante atras segundos antes do relógio. fim() devolve a física ao presente
 mistura(atras){const f=this.f=(this.t-atras-this.ea.t)/(this.eb.t-this.ea.t),n=this.N*this.N*4;for(let i=0;i<2;i++){const c=this.c[i],a=this.ea.g[i],b=this.eb.g[i],T=c.tx,S=c.sl,ta=a.tx,tb=b.tx,sa=a.sl,sb=b.sl;for(let q=0;q<n;q++)T[q]=ta[q]+(tb[q]-ta[q])*f;for(let q=0;q<n;q+=4){S[q]=sa[q]+(sb[q]-sa[q])*f;S[q+1]=sa[q+1]+(sb[q+1]-sa[q+1])*f}}this.des=true}
 fim(){this.des=false;this.f=(this.t-this.ea.t)/(this.eb.t-this.ea.t)}

 // ---------- A água num ponto ----------
 // Única porta para saber da água: barco, remo, boia, linha, itens e marcas perguntam aqui. x, z: metros a partir do barco.
 // Devolve y (altura), ix e iz (inclinação) e vx, vy, vz (velocidade da água na superfície, com a corrente, em m/s).
 // O objeto devolvido é reaproveitado: guarde os números, não ele.
 agua(x,z){const r=this._r||(this._r={y:0,ix:0,iz:0,vx:0,vy:0,vz:0}),N=this.N,m=N-1,X=x+OFF.x,Z=z+OFF.z,am=this.amp,la=this.lam*am,f=this.f,des=this.des,A=this.ea.g,B=this.eb.g,iv=am/(this.eb.t-this.ea.t);let qx=X,qz=Z,y=0,ix=0,iz=0,vx=0,vy=0,vz=0;
  // a crista anda para o lado: procura o pedaço de água que está agora em x, z
  for(let it=0;it<3;it++){let dx=0,dz=0;const ult=it==2;for(let ci=0;ci<2;ci++){const c=this.c[ci],e=N/c.L,u=qx*e,v=qz*e,i=Math.floor(u),j=Math.floor(v),g=u-i,h=v-j,j0=(j&m)*N,j1=((j+1)&m)*N,i0=i&m,i1=(i+1)&m,a=(j0+i0)*4,b=(j0+i1)*4,d=(j1+i0)*4,k=(j1+i1)*4,wa=(1-g)*(1-h),wb=g*(1-h),wd=(1-g)*h,wk=g*h;
    if(!ult){if(des){const T=c.tx;dx+=T[a]*wa+T[b]*wb+T[d]*wd+T[k]*wk;dz+=T[a+2]*wa+T[b+2]*wb+T[d+2]*wd+T[k+2]*wk}else{const P=A[ci].tx,Q=B[ci].tx,n=1-f;dx+=(P[a]*wa+P[b]*wb+P[d]*wd+P[k]*wk)*n+(Q[a]*wa+Q[b]*wb+Q[d]*wd+Q[k]*wk)*f;dz+=(P[a+2]*wa+P[b+2]*wb+P[d+2]*wd+P[k+2]*wk)*n+(Q[a+2]*wa+Q[b+2]*wb+Q[d+2]*wd+Q[k+2]*wk)*f}}
    else{const P=A[ci].tx,Q=B[ci].tx,S=A[ci].sl,U=B[ci].sl,p0=P[a]*wa+P[b]*wb+P[d]*wd+P[k]*wk,p1=P[a+1]*wa+P[b+1]*wb+P[d+1]*wd+P[k+1]*wk,p2=P[a+2]*wa+P[b+2]*wb+P[d+2]*wd+P[k+2]*wk,q0=Q[a]*wa+Q[b]*wb+Q[d]*wd+Q[k]*wk,q1=Q[a+1]*wa+Q[b+1]*wb+Q[d+1]*wd+Q[k+1]*wk,q2=Q[a+2]*wa+Q[b+2]*wb+Q[d+2]*wd+Q[k+2]*wk;
     y+=p1+(q1-p1)*f;vx+=q0-p0;vy+=q1-p1;vz+=q2-p2;const n=1-f;ix+=(S[a+2]*wa+S[b+2]*wb+S[d+2]*wd+S[k+2]*wk)*n+(U[a+2]*wa+U[b+2]*wb+U[d+2]*wd+U[k+2]*wk)*f;iz+=(S[a+3]*wa+S[b+3]*wb+S[d+3]*wd+S[k+3]*wk)*n+(U[a+3]*wa+U[b+3]*wb+U[d+3]*wd+U[k+3]*wk)*f}}
   if(!ult){qx=X-dx*la;qz=Z-dz*la}}
  y*=am;ix*=am;iz*=am;vx*=iv*this.lam;vy*=iv;vz*=iv*this.lam;
  for(let i=0;i<3;i++){const s=this.sw[i],F=s[0]*x+s[1]*z+s[3],sn=Math.sin(F),cs=Math.cos(F),h=s[2],w=this.sv[i],k=Math.hypot(s[0],s[1])||1,u=h*w*sn/Math.tanh(Math.max(.05,k*this.h))/k;y+=h*sn;ix+=h*s[0]*cs;iz+=h*s[1]*cs;vy+=h*w*cs;vx-=u*s[0];vz-=u*s[1]}
  r.y=y;r.ix=ix;r.iz=iz;r.vx=vx+this.cor[0];r.vy=vy;r.vz=vz+this.cor[1];return r}
}

// ---------- Barcos 3D (metros; x direita, y cima, z proa) ----------
// per: períodos naturais [balanço lateral, arfagem, subida]
const B3=[
 {za:-1.7,zf:2.5,b:.68,zm:.1,fy:.04,s0:.42,s1:.74,eye:[0,1.16,-.85],per:[2.1,1.7,1.5],lamp:[.34,.98,1.75]},
 {za:-2.1,zf:3.3,b:.8,zm:.8,fy:.14,s0:.6,s1:.95,eye:[0,1.72,-.5],per:[2.3,2,1.8],lamp:[.4,1.25,2.2]},
 {za:-3.4,zf:4.2,b:1.22,zm:.8,fy:.72,s0:1.12,s1:1.5,eye:[0,2.36,-.1],per:[2.9,2.5,2.2],lamp:[-1,2.1,2.6]},
 {za:-7.5,zf:6.4,b:2.15,zm:1.6,fy:1.5,s0:2.15,s1:2.75,eye:[.15,3.2,1.2],per:[4.6,3.6,3.1],lamp:[-1.1,5.4,3.4]},
 {za:-24,zf:13.5,b:4.6,zm:2.5,fy:4.6,s0:5.55,s1:6.1,eye:[.2,6.4,6.4],per:[8.2,5.6,5],lamp:[-1.6,9.4,10]}
];
const hbf=(b,z)=>b.b*(z<b.za+.6?.93:1)*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(z-b.zm)/(b.zf-b.zm)),2.1)),.72),shf=(b,z)=>b.s0+(b.s1-b.s0)*Math.pow(Math.max(0,(z-b.zm)/(b.zf-b.zm)),2);
function meshKit(){
 const V=[],C=h=>hex(h).map(v=>v/255);
 const tri=(p,q,r,c,m,u)=>{const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],d=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];let n=[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);[p,q,r].forEach((k,j)=>V.push(...k,...n,...c,u[j][0],u[j][1],m))};
 const quad=(p,q,r,s,h,m=0,u=[[0,0],[1,0],[1,1],[0,1]])=>{const c=C(h);tri(p,q,r,c,m,[u[0],u[1],u[2]]);tri(p,r,s,c,m,[u[0],u[2],u[3]])};
 const box=(x0,y0,z0,x1,y1,z1,h,m=0)=>{const X=[x0,x1],Y=[y0,y1],Z=[z0,z1],w=x1-x0,H=y1-y0,d=z1-z0,U=(a,e)=>[[0,0],[a,0],[a,e],[0,e]];for(const k of[0,1]){quad([x0,Y[k],z0],[x0,Y[k],z1],[x1,Y[k],z1],[x1,Y[k],z0],h,m,U(d,w));quad([X[k],y0,z0],[X[k],y0,z1],[X[k],y1,z1],[X[k],y1,z0],h,m,U(d,H));quad([x0,y0,Z[k]],[x1,y0,Z[k]],[x1,y1,Z[k]],[x0,y1,Z[k]],h,m,U(w,H))}};
 const tube=(p,q,r,h,m=0,n=6)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d),w=d.map(v=>v/l),a=Math.abs(w[1])<.9?[0,1,0]:[1,0,0];let u=[a[1]*w[2]-a[2]*w[1],a[2]*w[0]-a[0]*w[2],a[0]*w[1]-a[1]*w[0]];const k=Math.hypot(...u);u=u.map(v=>v/k);const v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]];const P=(o,t)=>[0,1,2].map(j=>o[j]+(u[j]*Math.cos(t)+v[j]*Math.sin(t))*r);for(let j=0;j<n;j++){const s=j/n*6.2832,e=(j+1)/n*6.2832;quad(P(p,s),P(q,s),P(q,e),P(p,e),h,m,[[0,j*.1],[l,j*.1],[l,j*.1+.1],[0,j*.1+.1]])}};
 const ring=(x,y,z,R,r,h,ax='z')=>{for(let j=0;j<12;j++){const p=t=>{const a=t/12*6.2832;return ax=='z'?[x+Math.cos(a)*R,y+Math.sin(a)*R,z]:ax=='y'?[x+Math.cos(a)*R,y,z+Math.sin(a)*R]:[x,y+Math.cos(a)*R,z+Math.sin(a)*R]};tube(p(j),p(j+1),r,Array.isArray(h)?h[(j/3|0)%2]:h,0,5)}};
 const win=(x0,y0,x1,y1,z)=>{quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],'#7fb8cc',6)};
 return{V,C,tri,quad,box,tube,ring,win}}
function boatMesh(i){
 const b=B3[i],{V,C,tri,quad,box,tube,ring,win}=meshKit();
 // casco: lado de dentro, borda, lado de fora e piso
 const col=[['#a56b3d','#b98050','#dca566',1],['#a3b2b9','#93a2a9','#dfe8ea',2],['#edf1ee','#dfe6e4','#ffffff',3],['#e9dfc6','#8f623c','#f4ead0',1],['#dfe5e2','#51705f','#eef1ee',4]][i],out=['#8a5430','#9fafb6','#f4f7f5','#2c74a8','#1d3f66'][i],M=col[3],cap=[.05,.04,.09,.13,.2][i],n=30;
 for(let s=0;s<n;s++){const z=t=>b.za+(b.zf-b.za)*(1-Math.pow(1-t/n,1.35)),z0=z(s),z1=z(s+1),h0=hbf(b,z0),h1=hbf(b,z1),y0=shf(b,z0),y1=shf(b,z1),f0=h0*.86,f1=h1*.86,F=b.fy,up=k=>F+(k>b.zm?Math.pow((k-b.zm)/(b.zf-b.zm),3)*(b.s1-F)*.55:0);
  for(const d of[-1,1]){const q=(y,k)=>[[z0,0],[z1,0],[z1,.45],[z0,.45]];
   quad([d*(h0-cap),y0,z0],[d*(h1-cap),y1,z1],[d*f1,up(z1),z1],[d*f0,up(z0),z0],col[0],M,[[z0,0],[z1,0],[z1,y1-up(z1)],[z0,y0-up(z0)]]);
   quad([d*(h0-cap),y0+.025,z0],[d*(h1-cap),y1+.025,z1],[d*(h1+cap*.4),y1+.025,z1],[d*(h0+cap*.4),y0+.025,z0],col[2],M==1?0:M,[[z0,.3],[z1,.3],[z1,.35],[z0,.35]]);
   quad([d*(h0-cap),y0+.025,z0],[d*(h1-cap),y1+.025,z1],[d*(h1-cap),y1-.03,z1],[d*(h0-cap),y0-.03,z0],mix(col[2],INK,.3));
   quad([d*(h0+cap*.4),y0+.03,z0],[d*(h1+cap*.4),y1+.03,z1],[d*h1*.9,-.35,z1],[d*h0*.9,-.35,z0],out,M,[[z0,0],[z1,0],[z1,y1+.3],[z0,y0+.3]])}
  quad([-f0,up(z0),z0],[-f1,up(z1),z1],[f1,up(z1),z1],[f0,up(z0),z0],col[1],M,[[z0,-f0],[z1,-f1],[z1,f1],[z0,f0]])}
 quad([-hbf(b,b.za),shf(b,b.za),b.za],[hbf(b,b.za),shf(b,b.za),b.za],[hbf(b,b.za)*.86,b.fy,b.za],[-hbf(b,b.za)*.86,b.fy,b.za],col[0],M,[[0,0],[2*b.b,0],[2*b.b,.4],[0,.4]]);
 if(i<3){const f=b.fy+.015,g=8;for(let s=0;s<g;s++){const z0=b.za+(b.zf*.7-b.za)*s/g,z1=b.za+(b.zf*.7-b.za)*(s+1)/g,a=hbf(b,z0)*.9,e=hbf(b,z1)*.9;quad([-a,f,z0],[-e,f,z1],[e,f,z1],[a,f,z0],'#3f8a94',5,[[-a,z0],[-e,z1],[e,z1],[a,z0]])}}
 const L=b.lamp,lamp=()=>{box(L[0]-.05,L[1]-.12,L[2]-.05,L[0]+.05,L[1]+.02,L[2]+.05,'#ffe6a0',7);box(L[0]-.065,L[1]+.02,L[2]-.065,L[0]+.065,L[1]+.05,L[2]+.065,'#39454c');box(L[0]-.065,L[1]-.15,L[2]-.065,L[0]+.065,L[1]-.12,L[2]+.065,'#39454c');ring(L[0],L[1]+.09,L[2],.045,.008,'#39454c')};
 const bol=(x,y,z,s)=>{ring(x,y+.12*s,z,.22*s,.03*s,'#d8cfb0','y');ring(x,y+.06*s,z,.27*s,.03*s,'#c9bd98','y');ring(x,y+.02*s,z,.3*s,.03*s,'#d8cfb0','y')};
 if(i==0){for(let z=-1.4;z<2.1;z+=.42)for(const d of[-1,1])tube([d*(hbf(b,z)-.06),shf(b,z)-.03,z],[d*hbf(b,z)*.84,b.fy+.01,z],.022,'#7f4e2c');
  for(const z of[-1.1,.38,1.35]){const w=hbf(b,z)-.06;box(-w,.27,z,w,.305,z+.24,'#c48d58',1)}
  for(const d of[-1,1])ring(d*.63,.5,.3,.045,.012,'#4c565c','x');
  tube([L[0],shf(b,L[2]),L[2]],[L[0],L[1]+.14,L[2]],.012,'#4c565c');bol(0,.3,1.72,.6);tube([0,.78,2.38],[0,.6,1.95],.012,'#d8cfb0')}
 if(i==1){for(const z of[-1.5,-.1,1.35]){const w=hbf(b,z)-.05;box(-w,.38,z,w,.43,z+.32,'#8d9da5',2)}for(let z=-1.8;z<2.8;z+=.5)for(const d of[-1,1])box(d*(hbf(b,z)-.05)-.02,b.fy,z,d*(hbf(b,z)-.05)+.02,shf(b,z)-.05,z+.04,'#7f9098',2);
  box(-.55,.15,.5,-.2,.42,.95,'#d8463a');box(-.42,.42,.62,-.33,.47,.72,'#20282e');tube([-.3,.45,.6],[-.2,.45,.85],.012,'#20282e');box(-.2,.55,-2.45,.2,1.25,-2,'#26323c');box(-.21,.95,-2.46,.21,1.02,-1.99,'#e8e4d8');tube([0,.95,-2],[.15,1.02,-1.4],.025,'#20282e');
  bol(-.05,.45,2.05,.7);tube([L[0],shf(b,L[2]),L[2]],[L[0],L[1]+.14,L[2]],.014,'#4c565c');tube([0,.98,3.15],[0,.6,2.3],.014,'#d8cfb0')}
 if(i==2){const R=(z,d)=>[d*(hbf(b,z)-.05),shf(b,z)+.42,z];for(const d of[-1,1])for(let z=.6;z<3.9;z+=.55){const e=Math.min(3.95,z+.55);tube(R(z,d),R(e,d),.02,'#dfe8ea',2);tube([d*(hbf(b,z)-.05),shf(b,z),z],R(z,d),.016,'#c3ced2',2)}tube(R(3.95,1),R(3.95,-1),.02,'#dfe8ea',2);
  for(const d of[-1,1])for(let z=.9;z<2.9;z+=.68){const w=hbf(b,z+.6)-.12;box(d<0?-w:w-.42,.72,z,d<0?-w+.42:w,1.0,z+.64,'#f3ede0');box(d<0?-w:w-.42,1.0,z,d<0?-w+.42:w,1.05,z+.64,'#2a7fb0')}
  box(-.3,.72,3.0,.3,.8,3.35,'#c3ced2',3);bol(0,.82,2.6,.8);box(-.55,.72,-1.6,.55,1.75,-.95,'#eef2f0',3);quad([-.5,1.75,-.95],[.5,1.75,-.95],[.42,2.25,-1.25],[-.42,2.25,-1.25],'#7fb8cc',6);for(const[x,z]of[[-.8,-2.1],[.8,-2.1],[-.8,-.8],[.8,-.8]])tube([x,.72,z],[x*.95,3.05,z],.03,'#c3ced2',2);box(-1.05,3.05,-2.5,1.05,3.13,-.5,'#eef2f0',3);for(const x of[-.35,.35])box(x-.22,1,-3.95,x+.22,1.85,-3.4,'#26323c');box(-1,.72,.1,-.55,1.05,.55,'#eef1ee',3);box(-1,1.05,.1,-.55,1.1,.55,'#d8463a');tube([L[0],shf(b,2.6),L[2]],[L[0],L[1]+.14,L[2]],.018,'#8fa0a8')}
 if(i==3){tube([-1.1,1.5,3.4],[-1.1,8,3.4],.09,'#a8733f',1,8);tube([-1.1,3.6,3.4],[.9,6.6,5.6],.06,'#b98450',1);tube([-1.1,7.8,3.4],[.9,6.6,5.6],.014,'#4a3f34');tube([-1.1,7.8,3.4],[0,2.75,6.3],.016,'#4a3f34');tube([.9,6.55,5.6],[.9,4.4,5.6],.012,'#4a3f34');box(.84,4.2,5.54,.96,4.4,5.66,'#39454c');for(const d of[-1,1])tube([-1.1,7.6,3.4],[d*2,2.2,-.5],.014,'#4a3f34');
  box(-1.55,1.5,-6.6,1.55,3.9,-2.4,'#f0ece0',1);box(-1.8,3.9,-6.9,1.8,4.05,-2.1,'#c84a3c');for(const x of[-1.25,-.3,.65])win(x,2.75,x+.65,3.45,-2.39);box(-.3,2.65,-2.42,-.25,2.7,-2.38,'#26323c');ring(1.1,2.2,-2.33,.27,.07,['#ff6a4a','#f4f1e6']);
  box(-.55,1.5,3.9,.75,1.75,4.3,'#5a666c',4);tube([-.6,1.95,4.1],[.8,1.95,4.1],.17,'#8a5a34',1,10);box(-.68,1.5,3.95,-.58,2.2,4.25,'#4a565c',4);box(.78,1.5,3.95,.88,2.2,4.25,'#4a565c',4);
  for(let q=0;q<9;q++){const x=-1.75+(q%3)*.22,z=.3+(q/3|0)*.4;box(x-.05,1.5,z,x+.32,1.72+((q*7)%4)*.05,z+.42,q%2?'#2f8a6a':'#257358',8)}for(let q=0;q<4;q++)ring(-1.6+q*.25,1.9,.5+q*.22,.07,.06,q%2?'#ff9a3c':'#ffd23f','y');for(let z=-1;z<5.6;z+=1.1)for(const d of[-1,1])box(d*(hbf(b,z)-.13)-.04,1.5,z,d*(hbf(b,z)-.13)+.04,shf(b,z),z+.1,'#c9bd9c',1);bol(.9,1.5,2.9,1.2);box(1.05,1.5,.2,1.7,1.95,1.1,'#eef1ee',3);box(1.02,1.95,.17,1.73,2.02,1.13,'#c3ced2',3)}
 if(i==4){const R=(z,d,h)=>[d*(hbf(b,z)-.12),shf(b,z)+h,z];for(const d of[-1,1])for(let z=-2;z<13;z+=1.05){const e=Math.min(13.1,z+1.05);tube(R(z,d,.55),R(e,d,.55),.028,'#eef4f5');tube(R(z,d,.28),R(e,d,.28),.02,'#dfe8ea');tube(R(z,d,0),R(z,d,.55),.024,'#dfe8ea');box(d*(hbf(b,z)-.2)-.05,4.6,z-.05,d*(hbf(b,z)-.2)+.05,shf(b,z),z+.05,'#c3ccc8',4)}
  tube([-1.1,5.1,9.6],[1.2,5.1,9.6],.32,'#5a666c',4,10);for(const x of[-1.3,1.2])box(x-.1,4.6,9.2,x+.2,5.5,10,'#ffb52a',4);for(const d of[-1,1]){for(const z of[7.9,8.4])tube([d*2.6,4.6,z],[d*2.6,5.1,z],.13,'#39454c',4,8);tube([d*.5,4.72,9.8],[d*.4,4.8,12.4],.05,'#6b7880',4)}
  tube([-1.6,4.6,10],[-1.6,10.4,10],.11,'#eef1ee',4,8);tube([-2.4,9,10],[-.8,9,10],.05,'#eef1ee');tube([-1.6,10.3,10],[0,4.8,3],.018,'#4c565c');
  tube([3.1,4.6,3.4],[3.1,8.2,3.4],.24,'#ffb52a',4,8);tube([3.1,8,3.4],[1.4,9.6,10.4],.16,'#ffb52a',4,6);tube([3.1,6.2,3.4],[2.3,8.6,6.6],.07,'#c3ced2',4);tube([1.45,9.5,10.3],[1.45,7.2,10.3],.02,'#39454c');box(1.33,6.95,10.18,1.57,7.2,10.42,'#ffd23f');
  box(-3.4,4.6,3.2,-2.2,5.6,5,'#2f9a80',4);box(-3.4,4.6,1.2,-2.2,5.5,2.9,'#c84a3c',4);box(-3.7,4.6,-14,3.7,9.4,-2.6,'#eef1ee',4);box(-3,9.4,-13,3,12.2,-3.4,'#eef1ee',4);box(-3.9,9.35,-14.2,3.9,9.5,-2.4,'#c3ced2');for(let q=0;q<6;q++)win(-3.3+q*1.12,7.4,-3.3+q*1.12+.8,8.3,-2.58);for(let q=0;q<7;q++)win(-2.85+q*.83,10.3,-2.85+q*.83+.7,11.3,-3.38);tube([0,12.2,-6],[0,18,-6],.12,'#eef1ee',4);box(-1.4,15,-6.1,1.4,15.2,-5.9,'#c3ced2');box(-1,12.2,-11,1,15,-9,'#e85a34',4);ring(2.6,6.2,-2.5,.36,.09,['#ff6a4a','#f4f1e6']);bol(1.5,4.6,6.3,1.5)}
 lamp();return new Float32Array(V)}
// objetos soltos e boiando
function itemMesh(k){const{V,C,tri,quad,box,tube,ring}=meshKit(),cyl=(r0,r1,y0,y1,h,n=12,m=0)=>{for(let j=0;j<n;j++){const a=j/n*6.2832,e=(j+1)/n*6.2832,P=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];quad(P(a,r0,y0),P(e,r0,y0),P(e,r1,y1),P(a,r1,y1),h,m,[[j*.13,y0],[j*.13+.13,y0],[j*.13+.13,y1],[j*.13,y1]].map(q=>[q[1],q[0]]))}},disc=(r,y,h,m=0,n=12)=>{for(let j=0;j<n;j++){const a=j/n*6.2832,e=(j+1)/n*6.2832;tri([0,y,0],[Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(e)*r,y,Math.sin(e)*r],C(h),m,[[0,0],[1,0],[1,1]])}};
 if(k=='balde'){cyl(.095,.13,0,.25,'#d8463a');cyl(.09,.122,.01,.25,'#8f2c26');disc(.095,.012,'#7a241f');ring(0,.25,0,.13,.009,'#ff8a78','y');for(let j=0;j<8;j++){const a=j/8*3.1416,e=(j+1)/8*3.1416;tube([Math.cos(a)*.13,.25+Math.sin(a)*.09,Math.sin(a)*.05],[Math.cos(e)*.13,.25+Math.sin(e)*.09,Math.sin(e)*.05],.005,'#c3ced2',2,5)}}
 if(k=='caixa'){box(-.17,0,-.11,.17,.13,.11,'#2f7a5a');box(-.175,.13,-.115,.175,.17,.115,'#58b889');box(-.05,.11,-.122,-.02,.155,-.112,'#e8e4d8');box(.02,.11,-.122,.05,.155,-.112,'#e8e4d8');tube([-.07,.2,0],[.07,.2,0],.011,'#1f5a42');tube([-.07,.17,0],[-.07,.2,0],.009,'#1f5a42');tube([.07,.17,0],[.07,.2,0],.009,'#1f5a42');for(let q=0;q<5;q++)box(-.13+q*.055,.171,-.07,-.095+q*.055,.174,.07,'#47a075')}
 if(k=='barril'){for(const[a,e,y0,y1]of[[.2,.25,-.32,-.1],[.25,.25,-.1,.12],[.25,.2,.12,.34]])cyl(a,e,y0,y1,'#9a6236',14,1);disc(.2,.33,'#b87c48',1);for(const[y,r]of[[-.18,.24],[.0,.256],[.2,.235],[.32,.205]])ring(0,y,0,r,.012,'#4c565c','y')}
 if(k=='caixote'){box(-.27,-.2,-.27,.27,.28,.27,'#a87848',1);for(const y of[-.2,.22])for(const z of[-.285,.27])box(-.29,y,z,.29,y+.07,z+.015,'#c99a62',1);for(const x of[-.285,.27])for(const z of[-.285,.27])box(x,-.2,z,x+.015,.29,z+.015,'#c99a62',1);box(-.29,.28,-.29,.29,.3,-.2,'#c99a62',1);box(-.29,.28,.2,.29,.3,.29,'#c99a62',1)}
 if(k=='garrafa'){cyl(.045,.045,-.1,.1,'#5fb8a0');cyl(.045,.016,.1,.15,'#5fb8a0');cyl(.016,.016,.15,.2,'#8fe0c8');cyl(.018,.018,.2,.225,'#c99a62');disc(.045,-.1,'#3f8a78')}
 if(k=='boia'){cyl(.02,.17,-.17,-.06,'#ff6a3a',12);cyl(.17,.17,-.06,.07,'#ffffff',12);cyl(.17,.03,.07,.2,'#ff6a3a',12);ring(0,.22,0,.035,.01,'#39454c','z')}
 if(k=='bau'){box(-.3,-.18,-.2,.3,.12,.2,'#8a5230',1);for(let j=0;j<6;j++){const a=j/6*3.1416,e=(j+1)/6*3.1416,P=(x,t)=>[x,.12+Math.sin(t)*.14,Math.cos(t)*.2];quad(P(-.3,a),P(.3,a),P(.3,e),P(-.3,e),'#a5683c',1,[[0,j*.13],[.6,j*.13],[.6,j*.13+.13],[0,j*.13+.13]]);tri([-.3,.12,0],P(-.3,a),P(-.3,e),C('#7a4628'),1,[[0,0],[1,0],[1,1]]);tri([.3,.12,0],P(.3,a),P(.3,e),C('#7a4628'),1,[[0,0],[1,0],[1,1]])}for(const x of[-.24,.2])box(x,-.19,-.21,x+.04,.13,.21,'#ffcf4a',2);box(-.05,.02,-.225,.05,.15,-.205,'#ffd86a',2)}
 return new Float32Array(V)}
