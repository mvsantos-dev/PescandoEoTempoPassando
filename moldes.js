// Moldes de corpo dos 300 bichos da pesca e dos 42 gigantes. moldeBuf(a,L,quadro) devolve {B,gl,nx,ny}, igual a fishBuf.
// a.m é o molde e a.c as cores [costas,lado,barriga,nadadeira,detalhe,...]. O resto muda proporção, nadadeiras e desenho da pele.
// Medidas em fração do comprimento L. u: 0 no focinho, 1 no pé da cauda. v: -1 nas costas, 1 na barriga. Bicho virado para a direita.
// ped é a grossura mínima do pé da cauda. vira:1 espelha de cima para baixo: é o linguado com os olhos do lado esquerdo.
const moldeBuf=(()=>{
 const PI=Math.PI,TA=PI*2,BR='#ffffff',PR='#101820',memo=new Map(),
 mx=(a,b,t)=>{const k=a+b+t;let r=memo.get(k);if(!r)memo.set(k,r=mix(a,b,t));return r},
 ac=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},
 ruido=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,p=f*f*(3-2*f),q=g*g*(3-2*g);return(ac(i,j)*(1-p)+ac(i+1,j)*p)*(1-q)+(ac(i,j+1)*(1-p)+ac(i+1,j+1)*p)*q},
 BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(X,Y)=>(BAY[(X&3)+(Y&3)*4]+.5)/16,
 // curva suave pelos pontos; ponto repetido faz quina
 curva=(P,fecha)=>{const n=P.length,R=[],g=i=>fecha?P[(i+n)%n]:P[clamp(i,0,n-1)];for(let i=0;i<(fecha?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let j=0;j<8;j++){const t=j/8,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);R.push([f(0),f(1)])}}if(!fecha)R.push(P[n-1]);return R};

 // Folha de desenho: x e y em fração de L, com o zero no meio
 class Tela{
  constructor(L,q){const w=Math.ceil(L*2.3)+16,h=Math.ceil(L*2.1)+16;this.B=new Buf(w,h);this.L=L;this.q=q;this.s=[0,1,0,-1][q&3];this.k=[1,0,-1,0][q&3];this.fi=(q&3)*PI/2;this.ox=w>>1;this.oy=h>>1;this.pos=[];this.gl=null;this.nx=this.ox;this.ny=this.oy}
  X(x){return this.ox+x*this.L} Y(y){return this.oy+y*this.L}
  px(x,y,c){this.B.set(Math.floor(this.X(x)),Math.floor(this.Y(y)),c)}
  boca(x,y){this.nx=Math.floor(this.X(x));this.ny=Math.floor(this.Y(y))}
  luz(x,y){this.gl=[Math.floor(this.X(x)),Math.floor(this.Y(y))]}
  // cor pode ser função (u,v,X,Y,meiaAltura,comprimento,dy); borda escurece onde encosta em algo já desenhado
  forma(pts,cor,o={}){
   const P=[];for(let i=0;i<pts.length;i+=2)P.push([this.X(pts[i]),this.Y(pts[i+1])]);const Q=o.reto?P:curva(P,true),B=this.B;
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of Q){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   x0=Math.floor(x0);y0=Math.floor(y0);const bw=Math.ceil(x1)-x0+1,bh=Math.ceil(y1)-y0+1,m=new Uint8Array(bw*bh),t=new Int16Array(bw).fill(9999),b=new Int16Array(bw).fill(-1);
   for(let y=0;y<bh;y++){const Y=y0+y+.5,xs=[];for(let i=0;i<Q.length;i++){const a=Q[i],c=Q[(i+1)%Q.length];if((a[1]<=Y)!=(c[1]<=Y))xs.push(a[0]+(Y-a[1])/(c[1]-a[1])*(c[0]-a[0]))}
    xs.sort((a,c)=>a-c);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.ceil(xs[i]-x0-.5);x<=Math.floor(xs[i+1]-x0-.5);x++)if(x>=0&&x<bw){m[y*bw+x]=1;if(y<t[x])t[x]=y;if(y>b[x])b[x]=y}}
   const be=o.borda===undefined?.42:o.borda,velho=be?B.p.slice():null;
   for(let x=0;x<bw;x++)for(let y=t[x];y<=b[x];y++){if(!m[y*bw+x])continue;const X=x0+x,Y=y0+y,hp=(b[x]-t[x]+1)/2,dy=y-t[x]+.5-hp;
    let c=typeof cor=='function'?cor((bw-x-.5)/bw,dy/hp,X,Y,hp,bw,dy):cor;if(!c)continue;
    if(be){const f=(i,j)=>!(x+i>=0&&x+i<bw&&y+j>=0&&y+j<bh&&m[(y+j)*bw+x+i])&&X+i>=0&&X+i<B.w&&velho[(Y+j)*B.w+X+i];if(f(-1,0)||f(1,0)||f(0,-1)||f(0,1))c=mx(c,INK,be)}
    B.set(X,Y,c)}
   return this}
  oval(cx,cy,rx,ry,cor,rot=0,o){const p=[],c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<28;i++){const a=i/28*TA,x=Math.cos(a)*rx,y=Math.sin(a)*ry;p.push(cx+x*c-y*s,cy+x*s+y*c)}return this.forma(p,cor,{reto:1,...o})}
  // braço, perna ou tentáculo: raio r0 na base e r1 na ponta. cor(t,q): t ao longo, q de lado a lado
  tubo(pts,r0,r1,cor,o={}){
   const P=[],B=this.B,L=this.L;for(let i=0;i<pts.length;i+=2)P.push([this.X(pts[i]),this.Y(pts[i+1])]);const Q=o.reto?P:curva(P,false);let tot=0;const D=[0];for(let i=1;i<Q.length;i++)D.push(tot+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));
   const anda=f=>{let i=1;for(let d=0;d<=tot;d+=.5){while(i<Q.length-1&&D[i]<d)i++;const k=(d-D[i-1])/(D[i]-D[i-1]||1),a=Q[i-1],b=Q[i];f(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,d/(tot||1),b[0]-a[0],b[1]-a[1])}},
   raio=t=>Math.max(.5,(typeof r0=='function'?r0(t):r0+(r1-r0)*Math.pow(t,o.e||1))*L),carimba=(x,y,r,f)=>{if(r<.75)return f(Math.floor(x),Math.floor(y),0);for(let Y=Math.floor(y-r);Y<=y+r;Y++)for(let X=Math.floor(x-r);X<=x+r;X++){const a=X+.5-x,b=Y+.5-y;if(a*a+b*b<=r*r)f(X,Y,1,a,b)}};
   if(o.borda!==0)anda((x,y,t)=>carimba(x,y,raio(t)+1,(X,Y)=>{const v=B.get(X,Y);if(v)B.set(X,Y,'!'+v)}));
   anda((x,y,t,dx,dy)=>{const r=raio(t),n=Math.hypot(dx,dy)||1;carimba(x,y,r,(X,Y,z,a,b)=>B.set(X,Y,typeof cor=='function'?cor(t,z?(a*-dy+b*dx)/n/r:0,X,Y):cor))});
   if(o.borda!==0)for(let i=0;i<B.p.length;i++)if(B.p[i]&&B.p[i][0]=='!')B.p[i]=mx(B.p[i].replace(/!/g,''),INK,.5);
   return this}
  // risco fino por cima do contorno
  fio(pts,cor,o={}){this.pos.push(()=>{const P=[];for(let i=0;i<pts.length;i+=2)P.push([this.X(pts[i]),this.Y(pts[i+1])]);const Q=o.reto?P:curva(P,false);for(let i=1;i<Q.length;i++)this.B.line(Math.floor(Q[i-1][0]),Math.floor(Q[i-1][1]),Math.floor(Q[i][0]),Math.floor(Q[i][1]),cor,o.g||1)});return this}
  pt(x,y,c){this.pos.push(()=>this.px(x,y,c));return this}
  olho(x,y,r,iris=BR,o={}){this.pos.push(()=>{const B=this.B,X=Math.floor(this.X(x)),Y=Math.floor(this.Y(y)),R=r*this.L;
   if(R<.95){B.set(X,Y,PR);if(this.L>=15||o.claro)B.set(X-1,Y-(this.L>=22?1:0),mx(iris,BR,.5));return}
   if(o.fenda&&R<1.7){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)B.set(X+i,Y+j,iris);B.set(X,Y,PR);B.set(X+1,Y,PR);return}
   // de 3 pontos: pupila de 2 x 2 e um arco claro atrás; de 4: pupila no meio
   if(R<1.4){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(i*j>=0)B.set(X+i,Y+j,i<0||j<0?iris:PR);return}
   if(R<1.8){for(let i=-1;i<3;i++)for(let j=-1;j<3;j++){const d=i==0||i==1,e=j==0||j==1;if(d||e)B.set(X+i,Y+j,d&&e?PR:iris)}return}
   B.ell(X,Y,R+.15,R+.15,iris);const p=o.pupila||.6;if(o.fenda)B.ell(X,Y,R*.75,Math.max(.6,R*.3),PR);else B.ell(X,Y,Math.max(1.42,R*p),Math.max(1.42,R*p),PR);B.set(X-Math.round(R*.4),Y-Math.round(R*.4),BR);if(R>3.2)B.set(X-Math.round(R*.4)+1,Y-Math.round(R*.4),BR)});return this}
 }

 // Desenhos da pele. C: {u,v,X,Y,hp meia altura em pixels,bp comprimento em pixels,px,dy,L}
 const perto=(us,u)=>{let m=9;for(const k of us)m=Math.min(m,Math.abs(u-k));return m},
 grade=(C,e,j,f)=>{const s=Math.max(2.7,e*C.L),i=Math.floor(C.px/s);let r=null;for(let a=i-1;a<=i+1;a++){const o=(a&1)*.5,n=Math.floor(C.dy/s-o);for(let b=n-1;b<=n+1;b++){const x=(a+.5+(ac(a,b)-.5)*j)*s,y=(b+.5+o+(ac(b+7,a)-.5)*j)*s,d=Math.hypot(C.px-x,C.dy-y);if(f(d,a,b))return true}}return false},
 PD={
  fx:(C,v0,v1,w,u0=0,u1=1)=>C.u>=u0&&C.u<=u1&&Math.abs(C.v-(v0+(v1-v0)*(C.u-u0)/(u1-u0)))*C.hp<=Math.max(.5,w*C.hp),
  ls:(C,n,va,vb,u0=.24,u1=1,w=.3)=>{if(C.u<u0||C.u>u1||C.v<va-.06||C.v>vb+.06)return false;const e=(vb-va)/Math.max(1,n-1)*C.hp;if(e<1.9)return(C.Y&1)==0;const f=(C.v-va)/(vb-va)*(n-1);return Math.abs(f-Math.round(f))*e<=Math.max(.5,w*e*.5)},
  br:(C,us,w,va=-1,vb=1,inc=0)=>C.v>=va&&C.v<=vb&&perto(us,C.u-inc*C.v)*C.bp<=Math.max(.5,w*C.bp/2),
  bn:(C,n,u0,u1,w,va=-1,vb=1,inc=0)=>{const u=C.u-inc*C.v;if(C.v<va||C.v>vb||u<u0||u>u1)return false;const e=(u1-u0)/n*C.bp;if(e<2.2)return(C.X&1)==0;const f=(u-u0)/(u1-u0)*n-.5;return Math.abs(f-Math.round(f))*e<=Math.max(.5,w*e*.5)},
  pt:(C,e,r,u0=0,u1=1,va=-1,vb=1,j=.45)=>C.u>=u0&&C.u<=u1&&C.v>=va&&C.v<=vb&&grade(C,e,j,d=>d<=Math.max(.62,r*C.L)),
  an:(C,e,r,u0=0,u1=1,va=-1,vb=1,j=.3)=>C.u>=u0&&C.u<=u1&&C.v>=va&&C.v<=vb&&grade(C,e,j,d=>{const R=Math.max(1.1,r*C.L);return d<=R&&d>=R-Math.max(.9,R*.38)}),
  mc:(C,u,v,ru,rv=ru)=>((C.u-u)*C.bp/Math.max(.7,ru*C.L))**2+((C.v-v)*C.hp/Math.max(.7,rv*C.L))**2<=1,
  ru:(C,e,l,va=-1,vb=1,u0=0,u1=1,s=0)=>C.u>=u0&&C.u<=u1&&C.v>=va&&C.v<=vb&&ruido(C.px/C.L/e+s*9.7+40,C.dy/C.L/e+40+s*3.1)>l,
  vm:(C,fu,fv,am,l=0,va=-1,vb=1,u0=0,u1=1)=>C.u>=u0&&C.u<=u1&&C.v>=va&&C.v<=vb&&Math.sin((C.v*fv+Math.sin(C.u*fu*TA)*am)*TA)>l,
  // riscos em pé, ondulados, das costas das cavalas
  zz:(C,n,w,vb,am=.5,u0=.2,u1=1)=>C.u>=u0&&C.u<=u1&&C.v<=vb&&Math.sin((C.u*n+Math.sin(C.v*5+Math.floor(C.u*n))*am*.3)*TA)>1-2*w,
  es:(C,e,u0=.24,u1=1,va=-.95,vb=.85)=>{if(C.u<u0||C.u>u1||C.v<va||C.v>vb)return false;const s=Math.max(3,Math.round(e*C.L)),r=Math.floor((C.dy+500)/Math.max(2,s*.55)),x=(Math.round(C.px)+(r&1)*(s>>1))%s;return x==0},
  rd:(C,e,w,u0=0,u1=1,va=-1,vb=1)=>{if(C.u<u0||C.u>u1||C.v<va||C.v>vb)return false;const s=Math.max(3.2,e*C.L),i=Math.floor(C.px/s),n=Math.floor(C.dy/s);let a=99,b=99;for(let p=i-1;p<=i+1;p++)for(let q=n-1;q<=n+1;q++){const d=Math.hypot(C.px-(p+.2+ac(p,q)*.6)*s,C.dy-(q+.2+ac(q+5,p)*.6)*s);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a<Math.max(.9,w*C.L)},
  cb:(C,u1,inc=0)=>C.u+inc*C.v<u1,
  rb:(C,u0,inc=0)=>C.u+inc*C.v>u0,
  me:(C,v0,v1=v0)=>C.v>v0+(v1-v0)*C.u,
  ci:(C,v0,v1=v0)=>C.v<v0+(v1-v0)*C.u,
  sl:(C,us,w,vb)=>C.v<=vb&&perto(us,C.u)*C.bp<=Math.max(.5,w*C.bp*(1-(C.v+1)/(vb+1.2))),
  ll:(C,v0,v1,arco=.4,u0=.22,u1=1)=>{if(C.u<u0||C.u>u1)return false;const t=Math.min(1,(C.u-u0)/Math.max(.01,arco)),v=v1+(v0-v1)*(1-t)*(1-t);return Math.abs(C.v-v)*C.hp<=.5},
  gu:(C,u0,u1)=>(C.u-u0)/(u1-u0)>bay(C.X,C.Y),
  gv:(C,v0,v1)=>(C.v-v0)/(v1-v0)>bay(C.X,C.Y)
 },
 // devolve a cor de um ponto do corpo: sombra das costas para a barriga e depois os desenhos de a.p, na ordem
 pincel=(T,a,mais)=>{const c=a.c,L=T.L,[k0,k1]=a.cs||[-.4,.38],P=(mais||a.p||[]).filter(p=>p).map(p=>{const i=p[1],l=Array.isArray(i),n=l?i[0]:i;return[PD[p[0]],c[n]||n,l?i[1]:1,p.slice(2)]}),C={L};
  return(u,v,X,Y,hp,bp,dy)=>{const d=((X+Y)&1)*.16-.1;let r=v<k0+d?c[0]:v<k0+.24+d&&L>20?mx(c[0],c[1],.5):v<k1+d?c[1]:v<k1+.2+d&&L>20?mx(c[1],c[2],.5):c[2];
   if(a.bri&&L>20&&u>.2&&v>k0+.14&&v<k0+.34&&((X+Y)&1))r=mx(r,BR,.55);
   C.u=u;C.v=v;C.X=X;C.Y=Y;C.hp=hp;C.bp=bp;C.px=u*bp;C.dy=dy;
   for(const[f,k,al,q]of P)if(f(C,...q))r=al==1?k:mx(r,k,al);
   if(hp>4&&v>1-1.2/hp)r=mx(r,INK,.13);return r}},

 // perfil: [ponto mais alto, forma da frente (.5 rombuda, 1 em cunha), pé da cauda, forma de trás, altura no focinho]
 prof=(u,[p,q,e,r=1,f=0])=>{if(u<p){const s=1-u/p;return f+(1-f)*Math.pow(Math.max(0,1-s*s),q)}return e+(1-e)*(1+Math.cos(PI*Math.pow((u-p)/(1-p),r)))/2},
 calo=(g,u)=>g?g[1]*Math.exp(-(((u-g[0])/g[2])**2)):0,
 // altura da nadadeira ao longo da base, da frente para trás
 FO={leme:t=>t<.34?Math.pow(Math.sin(PI*(.1+t*1.6)),.6):.3+.52*Math.pow((1-t)/.66,2.4),tri:t=>t<.3?t/.3:1-(t-.3)/.7*.94,foi:t=>t<.17?t/.17:.24+.76*Math.pow((1-t)/.83,2.6),fr:t=>t<.16?.3+t*4.4:1-(t-.16)*.95,esp:t=>Math.pow(Math.sin(PI*(.13+.78*t)),.7),arr:t=>Math.min(1,Math.pow(t/.22,.6),Math.pow((1-t)/.16,.55))*(.82+.18*t),
  bai:t=>Math.pow(Math.min(1,t*7,(1-t)*7),.5),vela:t=>Math.pow(Math.sin(PI*(.1+.82*t)),.42)*(.86+.14*Math.sin(t*9)),cre:t=>(.4+.6*t)*Math.min(1,Math.pow((1-t)/.1,.5)),con:t=>t<.5?.9*Math.pow(Math.sin(PI*(.14+1.56*t)),.8):Math.min(1,(t-.44)*7,Math.pow((1-t)/.1,.5))*.86,
  fil:t=>t<.05?t*20:Math.pow(1-t,7)*.85+.15*(1-t),rai:t=>Math.pow(Math.sin(PI*(.16+.7*t)),.6),meio:t=>Math.pow(Math.sin(PI*t),.6),alto:t=>t<.1?t*10:Math.pow(1-t,1.4)*.9+.1},
 // cauda: borda da frente A*q^E; borda de trás, função de q (0 no meio, 1 na ponta do lobo)
 RA={garfo:[.66,1,q=>.42+.58*Math.pow(q,.95)],fundo:[.72,1,q=>.22+.78*Math.pow(q,.9)],lua:[.95,1.2,q=>.36+.64*q*q],reta:[.5,1.3,q=>.95+.05*q],leve:[.55,1.2,q=>.8+.2*Math.pow(q,1.3)],red:[.3,1.7,q=>.25+.75*Math.sqrt(Math.max(0,1-q*q*.94))],ponta:[.4,1.4,q=>1-.5*Math.pow(q,1.15)],ess:[.45,1.4,q=>.84+.16*Math.cos(q*PI*1.45)],
  fila:[.7,1,q=>.45+.3*q+.25*Math.pow(q,5)]};

 // Todo peixe de perfil sai daqui; os moldes só mudam os números
 function peixe(T,a){
  const{B,L,s,k,ox,oy}=T,c=a.c,H=a.h,bt=a.bt==null?.5:a.bt,[rt,tl,th,rc,thb]=a.r,bk=a.bk||0,bl=1-tl-bk,xn=.5-bk,bp=bl*L,on=a.on;
  const pd=a.ped||0,grosso=f=>f[2]<pd?[f[0],f[1],pd,...f.slice(3)]:f,ft=grosso(a.top),fb=grosso(a.bot||a.top),topo=u=>H*(1-bt)*(prof(u,ft)+calo(a.gt,u)),base=u=>H*bt*(prof(u,fb)+calo(a.gb,u)),
  es=u=>{let y=(a.cv||0)*u*u;if(on){const q=Math.max(0,(u-(on[2]||0))/(1-(on[2]||0)));y+=on[0]*Math.pow(q,on[3]||.8)*Math.sin(on[1]*TA*u-T.fi)}else y+=s*.012*u*u*u;return y},
  pos=(u,v)=>[xn-bl*u,es(u)+(v<0?0:0)+(-topo(u)+(topo(u)+base(u))*(v+1)/2)],
  // cor da nadadeira: índice ou [cor,outra,onde]: m margem, t ponta, b base, f frente, p pintas, l faixas, r raios
  corAl=sp=>{const l=Array.isArray(sp),i=l?sp[0]:sp==null?3:sp,b=c[i]||i,e=l?sp[1]:null,m=l&&sp[2]||'m',z=e==null?0:c[e]||e;
   return(t,q,ix,X,Y)=>{let r=b;if(L>=20){if(ix%3==0)r=mx(b,INK,.15);else if(ix%3==1&&q>.3)r=mx(b,BR,.13);if(!z&&q>.8)r=mx(b,INK,.22)}
    if(z&&(m=='m'?q>.72:m=='t'?q>.56:m=='b'?q<.42:m=='f'?t<.34:m=='g'?q>.5&&t<.5:m=='p'?(X+Y*2)%5==0&&q>.1||(X+Y*2)%5==1&&L>50&&q>.1:m=='l'?Math.floor(q*3.2+.4)%2==1:m=='r'?ix%3==0:m=='v'?t>.7:m=='d'?t>.28&&t<.6:false))r=z;return r}};
  const F={T,a,xn,bl,bp0:bp,topo,base,es,pos,corAl};
  const ale=(l,[u0,u1,hh,fm='arr',cr,kk])=>{
   const f=FO[fm],K=kk==null?.55:kk,cor=corAl(cr),y0=u=>l<0?es(u)-topo(u):es(u)+base(u),dente=fm=='esp'||fm=='con';hh=Math.max(hh,1.3/L);
   let ya=9,yb=-9;for(let i=0;i<=8;i++){const y=y0(u0+(u1-u0)*i/8);ya=Math.min(ya,y);yb=Math.max(yb,y)}if(l<0)ya-=hh;else yb+=hh;
   for(let Y=Math.floor(oy+ya*L)-1;Y<=oy+yb*L+1;Y++)for(let X=Math.floor(ox+(xn-bl*u1-Math.max(0,K)*hh)*L)-1;X<=ox+(xn-bl*u0+Math.max(0,-K)*hh)*L+1;X++){
    const x=(X+.5-ox)/L,y=(Y+.5-oy)/L;let u=(xn-x)/bl,h=l*(y-y0(clamp(u,0,1)));u=(xn-(x+K*Math.max(0,h)))/bl;h=l*(y-y0(clamp(u,0,1)));
    const t=(u-u0)/(u1-u0);if(t<0||t>1||h<-.035)continue;const ix=Math.round((u-u0)*bp);let g=f(t)*hh;
    if(dente&&(fm=='esp'||t<.5))g*=L<34?(ix&1?.78:1):[1,.88,.74][ix%3];if(fm=='rai'&&ix%(L<34?2:3))continue;
    if(h>Math.max(g,.6/L))continue;B.set(X,Y,cor(t,clamp(h/g,0,1),ix,X,Y))}};
  // cauda
  if(rt!='nada'){
   const[A,E,tr]=RA[rt]||RA.garfo,cor=corAl(rc),wag=1-(a.wg==null?.15:a.wg)*(1-k),tw=tl*wag,xp=xn-bl,yp=es(1),sh=s*.1;const tub=rt=='tub',rasp=tub?.45:1;
   for(let Y=Math.floor(oy+(yp-th-.1)*L)-1;Y<=oy+(yp+(thb||th)+.1)*L+1;Y++)for(let X=Math.floor(ox+(xp-tw)*L)-1;X<=ox+xp*L+1;X++){
    const t=(xp-(X+.5-ox)/L)/tw,y=(Y+.5-oy)/L-yp-sh*t*tw,cima=y<0,tH=cima?th:thb||th,q=Math.abs(y)/tH,p0=Math.min(.8,(cima?topo(1):base(1))/tH);if(q>1||t<-.2)continue;
    const qq=q<=p0?0:(q-p0)/(1-p0);let l0,l1;
    if(tub){if(cima){l0=.84*Math.pow(qq,.85);l1=.3+.7*Math.pow(q,.75)-(q>.74&&q<.86?.09:0)}else{l0=.3*Math.pow(qq,1.1);l1=.3+.16*q}}else{l0=A*Math.pow(qq,E);l1=tr(q)}
    if(t<l0-.03||t>Math.max(l1,.7/L/tw))continue;
    const ang=Math.round(y/(Math.max(.15,t)*.5+.12)*L*.32)+99,m=Array.isArray(rc)?rc[2]:'';let r=cor(m=='f'?q:t,m=='t'||m=='l'?q:m=='v'?0:t/Math.max(.2,l1),ang,X,Y);
    if(m=='y')r=c[rc[q>.6&&cima?1:0]];if(m=='x')r=q>.6?c[rc[1]]||rc[1]:c[rc[0]];if(m=='c')r=cima?c[rc[0]]:c[rc[1]];if(m=='d')r=t>.35&&t<.72?c[rc[1]]:c[rc[0]];if(m=='v'&&t<l1-.0&&t>l1-Math.max(.22,1.2/L/tw))r=c[rc[1]]||rc[1];B.set(X,Y,r)}}
  (a.d||[]).forEach(d=>ale(-1,d));(a.an||[]).forEach(d=>ale(1,d));
  if(a.pv)ale(1,[a.pv[0],a.pv[0]+(a.pv[3]||.07),a.pv[1],a.pv[4]||'tri',a.pv[2],a.pv[5]==null?.9:a.pv[5]]);
  const X_=(a.x||[]).map(e=>EX[e[0]](F,e.slice(1)));X_.forEach(e=>e&&e.antes&&e.antes());
  // corpo
  const cor=pincel(T,a);
  for(let X=Math.floor(ox+(xn-bl)*L)-1;X<=ox+xn*L;X++){const u=(xn-(X+.5-ox)/L)/bl;if(u<0||u>1.001)continue;const yc=es(u),yt=oy+(yc-topo(u))*L,yb=oy+(yc+base(u))*L;let a0=Math.ceil(yt-.5),b0=Math.floor(yb-.5);if(b0<a0)a0=b0=Math.floor((yt+yb)/2);const hp=(b0-a0+1)/2;
   for(let Y=a0;Y<=b0;Y++){const dy=Y-a0+.5-hp;B.set(X,Y,cor(u,dy/hp,X,Y,hp,bp,Y+.5-oy-yc*L))}}
  const ja=new Set(),risca=(u,v,t)=>{const[x,y]=pos(u,v),X=Math.floor(ox+x*L),Y=Math.floor(oy+y*L),o=B.get(X,Y),n=X+Y*999;if(o&&!ja.has(n)){ja.add(n);B.set(X,Y,mx(o,INK,t))}};F.risca=risca;
  // guelra
  if(a.gp!==0&&L>=18){const g=a.gp||.25,n=Math.ceil(H*L*1.5);for(let i=0;i<=n;i++){const v=-.42+1.02*i/n;risca(g+(.3*H/bl)*(1-2.6*(v-.1)*(v-.1))-.14*H/bl,v,.36)}}
  X_.forEach(e=>e&&e.meio&&e.meio());
  // boca: [comprimento, altura no focinho, inclinação]
  const bo=a.bo||[.07,0,.25],by=es(0)+(bo[1]||0)*H;T.boca(xn-.6/L,by);
  if(L>=16&&bo[0]){const n=Math.max(2,Math.round(bo[0]*L)),cb=mx(c[0],INK,.6);for(let i=0;i<n;i++){const X=Math.floor(ox+xn*L-1-i),Y=Math.floor(oy+by*L+i*bo[2]);if(B.get(X,Y))B.set(X,Y,cb);if(bo[3]!=null&&B.get(X,Y+1))B.set(X,Y+1,c[bo[3]]||bo[3]);if(bo[4]!=null&&B.get(X,Y-1))B.set(X,Y-1,c[bo[4]]||bo[4])}}
  // peitoral: [u, v, comprimento, largura, ângulo para baixo, cor, forma]
  if(a.pt){const pe=(q,atras)=>{const[u,v,cl,la,an=.35,cr,fo]=q,[x0,y0]=pos(u,v),g=an+s*.2,dx=-Math.cos(g),dy=Math.sin(g),cor=corAl(cr),lw=Math.max(la,1/L),cm=Math.max(cl,2/L);
    for(let Y=Math.floor(oy+(y0-cm-.05)*L);Y<=oy+(y0+cm+.05)*L;Y++)for(let X=Math.floor(ox+(x0-cm-lw)*L);X<=ox+(x0+cm*.3+lw)*L;X++){const x=(X+.5-ox)/L-x0,y=(Y+.5-oy)/L-y0,t=(x*dx+y*dy)/cm,w=x*-dy+y*dx;if(t<0||t>1)continue;
     const f=(fo=='asa'?Math.pow(1-t,.75):fo=='leq'?Math.pow(t,.45)*Math.pow(Math.min(1,(1-t)*5),.4):fo=='lam'?Math.pow(1-t,.5)*Math.min(1,.5+t*2):Math.pow(Math.sin(PI*Math.pow(t*.94+.03,.65)),.7))*lw;
     if(Math.abs(w)>Math.max(f,.45/L))continue;let r=cor(t,t,Math.round((w/lw+1)*lw*L*.8),X,Y);if(L>=18&&Math.abs(w)>f-1.1/L&&(fo=='asa'?w<0:w<0||t>.8))r=mx(r,INK,.38);B.set(X,Y,r)}};
   if(typeof a.pt[0]=='number')pe(a.pt);else a.pt.forEach(q=>pe(q))}
  // olho: [u, v, raio, cor da íris]
  const o=a.o||[.13,-.25,.018];if(o[2]){const[x,y]=pos(o[0],o[1]);T.olho(x,y,o[2]*1.18,o[3]==null?'#f2f0dc':c[o[3]]||o[3],a.oo)}
  if(a.lz)T.luz(...pos(...a.lz));X_.forEach(e=>e&&e.fim&&e.fim());return F}

 // Enfeites dos peixes. antes: atrás do corpo; meio: na pele; fim: por cima do contorno
 const EX={
  // barbilhões: [u,v,dx,dy,cor]
  big:(F,l)=>({fim(){for(const[u,v,dx,dy,cr]of l){const[x,y]=F.pos(u,v),m=F.T.s*.012;F.T.fio([x,y,x+dx*.45,y+dy*.7,x+dx+m,y+dy],cr==null?mx(F.a.c[0],INK,.4):F.a.c[cr]||cr)}}}),
  // bico de marlim e parentes: [comprimento, grossura, parte de baixo, inclinação, cor]
  bico:(F,[n,g,b=0,i=0,cr=0])=>({antes(){const T=F.T,x=F.xn,cc=F.a.c[cr];T.tubo([x-.05,.0,x+n,-n*i],g,g*.25,(t,q)=>q>.2?mx(cc,BR,.18):cc,{reto:1,borda:0});if(b)T.tubo([x-.04,g*1.3,x+b,g*1.1],g*.7,g*.2,F.a.c[2],{reto:1,borda:0})}}),
  // nadadeirinhas de atum: [u0,u1,quantas,cor]
  pin:(F,[a,b,n,cr])=>({antes(){const T=F.T,L=T.L;n=Math.min(n,Math.floor((b-a)*F.bl*L/2.4));for(let i=0;i<n;i++)for(const v of[-1,1]){const[x,y]=F.pos(a+(b-a)*(i+.5)/n,v),X=Math.floor(T.X(x)),Y=Math.floor(T.Y(y));for(let j=0;j<Math.max(2,L*.03);j++){T.B.set(X-j*.6,Y+v*(j+(v<0?1:0)),F.a.c[cr]||cr);if(L>50)T.B.set(X-j*.6-1,Y+v*(j+(v<0?1:0))-v,F.a.c[cr]||cr)}}}}),
  // dentes: [u0,u1,comprimento,passo em pixels,1 de cima e 2 de baixo]
  den:(F,[a,b,n,p=2,q=3,dv=0])=>({fim(){const T=F.T,L=T.L,bo=F.a.bo||[.07,0,.25];if(L<20)return;T.pos.push(()=>{for(let i=Math.round(a*F.bp0);i<=b*F.bp0;i+=p){const X=Math.floor(T.X(F.xn))-1-i,Y=Math.floor(T.Y(((bo[1]||0)+dv)*F.a.h)+i*bo[2]),m=Math.max(1,Math.round(n*L*(i%(2*p)?.65:1)));for(let j=1;j<=m;j++){if(q&1&&T.B.get(X,Y+j))T.B.set(X,Y+j,BR);if(q&2&&i%(2*p)==0&&T.B.get(X+1,Y-j))T.B.set(X+1,Y-j,BR)}}})}}),
  // isca de luz: [u, dx, dy, raio, cor]
  isca:(F,[u,dx,dy,r,cr])=>({fim(){const T=F.T,[x,y]=F.pos(u,-1),m=T.s*.02,a=x+dx,b=y+dy+m;T.fio([x,y,x+dx*.25,y+dy*1.05,a,b],mx(F.a.c[0],BR,.12));T.pos.push(()=>{const R=Math.max(1,r*T.L);T.B.ell(T.X(a),T.Y(b),R,R,F.a.c[cr]||cr);T.B.set(T.X(a),T.Y(b),BR)});T.luz(a,b)}}),
  // fendas da guelra: [u0,quantas,passo,v0,v1]
  bra:(F,[u,n,p,a,b])=>({meio(){const L=F.T.L;if(L<22)return;const e=Math.max(p,2/(F.bl*L)),m=Math.min(n,L<40?3:n);for(let i=0;i<m;i++)for(let j=0,k=Math.ceil((b-a)*F.a.h*L);j<=k;j++)F.risca(u+i*e+(j/k-.5)*.012,a+(b-a)*j/k,.42)}}),
  // fileira de luzes: [v,u0,u1,passo,cor]
  luz:(F,[v,a,b,e,cr,v2=v])=>({meio(){const T=F.T,n=Math.max(2,Math.min(Math.round((b-a)/e),Math.floor((b-a)*F.bl*T.L/2.2)));for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,[x,y]=F.pos(u,v+(v2-v)*i/n);T.px(x,y,F.a.c[cr]||cr)}}}),
  // risco preso ao corpo: [u,v,[dx,dy,...],cor,grossura]
  fio:(F,[u,v,l,cr,g=1])=>({fim(){const[x,y]=F.pos(u,v),p=[x,y],m=F.T.s*.014;for(let i=0;i<l.length;i+=2)p.push(x+l[i],y+l[i+1]+m*(i+2)/l.length);F.T.fio(p,F.a.c[cr]||cr,{g:F.T.L<40?1:g})}}),
  // o mesmo, grosso e por trás do contorno: [u,v,[dx,dy,...],r0,r1,cor,frente]
  tub:(F,[u,v,l,r0,r1,cr,fr])=>{const f=()=>{const[x,y]=F.pos(u,v),p=[x,y],m=(F.T.s+.42*F.T.k)*.02;for(let i=0;i<l.length;i+=2)p.push(x+l[i],y+l[i+1]+m*(i+2)/l.length);const k=F.a.c[cr]||cr;F.T.tubo(p,r0,r1,(t,q)=>q>.3?mx(k,INK,.18):k,{borda:fr?undefined:0})};return fr?{meio:f}:{antes:f}},
  // forma presa ao corpo: [u,v,[x,y,...],cor,frente]; pontos soltos em L
  for:(F,[u,v,l,cr,fr,m=0])=>{const f=()=>{const[x,y]=F.pos(u,v),k=F.a.c[cr]||cr,p=l.map((n,i)=>i&1?y+n+m*F.T.s*Math.abs(l[i-1]):x+n);F.T.forma(p,(a,b,X,Y)=>b>.55?mx(k,INK,.16):b<-.6?mx(k,BR,.12):k,{borda:fr?undefined:0})};return fr?{meio:f}:{antes:f}},
  // espinhos curtos na pele: [passo,cor,u0,u1]
  esp:(F,[e,cr,a=.1,b=.95])=>({fim(){const T=F.T;T.pos.push(()=>{for(let u=a;u<b;u+=Math.max(e,3.2/(F.bl*T.L)))for(const v of[-1,1]){const[x,y]=F.pos(u,v);for(let j=0;j<Math.max(1.6,T.L*.03);j++)T.B.set(T.X(x)-j*.5,T.Y(y)+v*(j+.5),F.a.c[cr]||cr)}})}}),
  // raios soltos do peixe-leão: [u,v,quantos,comprimento,ângulo de,até,cor,outra,quanto se espalham em u]
  raio:(F,[u,v,n,r,a,b,cr,c2,du=0])=>({fim(){const T=F.T,c=F.a.c,o=[];n=Math.min(n,Math.max(5,Math.round(T.L*.2)));for(let i=0;i<n;i++)o.push(F.pos(u+du*i/(n-1),v));T.pos.push(()=>{for(let i=0;i<n;i++){const[x,y]=o[i],g=a+(b-a)*i/(n-1)+T.s*.05,m=r*(1-.22*((i*7)%3)/2)*T.L;for(let j=0;j<m;j++){const X=T.X(x)-Math.cos(g)*j,Y=T.Y(y)+Math.sin(g)*j+j*j/m*.12;T.B.set(X,Y,Math.floor(j/Math.max(2,T.L*.035))%2?c[c2]:c[cr]);if(T.L>54)T.B.set(X,Y+1,Math.floor(j/Math.max(2,T.L*.035))%2?mx(c[c2],INK,.2):mx(c[cr],INK,.25))}}})}}),
  // segundo olho do linguado: [u,v,raio,cor]
  olho:(F,[u,v,r,cr])=>({fim(){const[x,y]=F.pos(u,v);F.T.olho(x,y,r,F.a.c[cr]||cr)}}),
  // cauda da baleia, vista meio de cima: [tamanho, abertura, cor de baixo]
  cau:(F,[n,ab=1,cr=0,bx])=>({antes(){const T=F.T,x=F.xn-F.bl,y=F.es(1),c=F.a.c[cr],d=(F.es(1)-F.es(.9))*3+T.s*n*.12;
   T.forma([x+.035,y-.012,x-n*.18,y-n*.12+d*.3,x-n*.42,y-n*.36*ab+d,x-n*.88,y-n*.56*ab+d,x-n*.88,y-n*.56*ab+d,x-n*.76,y-n*.3*ab+d,x-n*.58,y-n*.06,x-n*.1,y+.01],mx(c,INK,.25),{borda:0});
   T.forma([x+.035,y+.014,x-n*.1,y+n*.06,x-n*.42,y+n*.32*ab+d,x-n*1.02,y+n*.42*ab+d,x-n*1.02,y+n*.42*ab+d,x-n*.8,y+n*.1+d*.7,x-n*.46,y-n*.1,x-n*.05,y-.015],(u,v)=>v>.4&&bx!=null?F.a.c[bx]:c)}})
 };

 // Raias e outros bichos vistos meio de cima. dz: [x,largura,...] do focinho ao pé da cauda
 function chata(T,a){
  const{L,s,k}=T,c=a.c,Q=a.sq||.64,A=[],Z=[];let mw=0;for(let i=0;i<a.dz.length;i+=2)mw=Math.max(mw,a.dz[i+1]);
  for(let i=0;i<a.dz.length;i+=2){const x=a.dz[i],w=a.dz[i+1],f=(w/mw)**2,o=-s*(a.bate||.035)*f,g=1-(a.fecha||.06)*(1-k)*f*.5;A.push(x,-w*Q*g*.94+o);Z.unshift(x,w*Q*g+o)}
  const R=a.ra||[.5,.02,0],x0=a.dz[a.dz.length-2];
  if(R[0])T.tubo([x0+.06,0,x0-R[0]*.35,R[2]*.3-s*.012,x0-R[0]*.7,R[2]*.8+s*.02,x0-R[0],R[2]+s*.035],R[1],R[3]||.003,(t,q)=>R[4]&&Math.floor(t*R[4])%2?c[R[5]]:R[6]!=null&&t>R[7]?c[R[6]]:q>.3?mx(c[1],INK,.2):c[1],{borda:0});
  (a.at||[]).forEach(p=>T.forma(p.slice(1),c[p[0]],{borda:0}));
  // nadadeiras de trás e as da cauda
  if(a.pe)for(const d of[-1,1])T.oval(x0+a.pe[0],d*a.pe[1]*Q,a.pe[2],a.pe[3]*Q,(u,v)=>v>.3?mx(c[1],INK,.2):c[1],-d*.5,{borda:0});
  // forma() conta v por coluna; aqui o meio do corpo é sempre y=0
  const cor=pincel(T,a),pts=[...A,...Z.filter((_,i)=>1)];T.forma(pts,(u,v,X,Y,hp,bp,dy)=>cor(u,v,X,Y,hp,bp,Y+.5-T.oy+s*0));
  (a.fr||[]).forEach(p=>T.forma(p.slice(1),(u,v)=>v>.4?mx(c[p[0]],INK,.18):c[p[0]]));
  if(a.li&&L>=26)for(let i=0;i<a.li[1]*L;i++){const x=a.li[0]-i/L,X=Math.floor(T.X(x)),Y=Math.floor(T.Y(0)-s*0),o=T.B.get(X,Y);if(o&&i%(a.li[2]||1)==0)T.B.set(X,Y,a.li[3]!=null?c[a.li[3]]:mx(o,INK,.25))}
  if(a.dv)T.pos.push(()=>{for(let i=0;i<a.dv[1];i++){const x=a.dv[0]-i*a.dv[2];T.px(x,0,BR)}});
  const[ex,ey,er,ec]=a.o;for(const d of[-1,1])T.olho(ex,d*ey-(d>0?0:.0),er,c[ec]||ec||BR,{claro:1});
  T.boca(a.dz[0]-1/L,0)}

 // Cavalo-marinho, de pé: L é a altura
 function cavalo(T,a){const{s,k}=T,c=a.c,W=a.gor||1;
  T.forma([-.02,-.1,-.13-.02*k,-.13,-.17-.02*s,-.02,-.12-.015*k,.07,-.02,.05],(u,v,X,Y)=>(Y%3==0)?mx(c[3],INK,.2):c[3],{borda:0});
  const r=t=>t<.36?.045+.062*Math.sin(t/.36*PI*.6):.012+.09*Math.pow(1-(t-.36)/.64,1.5),anel=(t,q)=>{const b=Math.floor(t*21);let v=q>.35?c[0]:q<-.3?c[2]:c[1];if(a.li&&b%3==1)v=mx(v,c[4],.8);return Math.floor(t*42)%2==0&&T.L>26?mx(v,INK,.18):v};
  T.tubo([-.02,-.34,.0,-.24,.035,-.12,.03,.02,-.03,.16,-.07,.28,-.05+.01*s,.4,.04+.012*s,.45,.11,.4,.09,.33,.05,.35],r,0,anel,{borda:0});
  T.tubo([.05,-.34,.2,-.3],.03,.022,(t,q)=>q>0?mx(c[1],INK,.12):c[1],{borda:0,reto:1});T.oval(.2,-.3,.02,.034,c[1],0,{borda:0});
  T.oval(.01,-.36,.092,.078,(u,v)=>v<-.3?c[0]:v>.5?c[2]:c[1],.2);
  T.tubo([-.03,-.42,-.045,-.485],.03,.014,c[0],{borda:0});T.fio([-.075,-.5,-.02,-.505],mx(c[0],INK,.3),{reto:1});if(a.li)for(const[x,y]of[[-.075,-.38],[-.07,-.27],[-.045,-.17],[-.06,-.02]])T.fio([x,y,x-.05,y-.02],mx(c[0],INK,.25),{reto:1});
  T.forma([-.02,-.3,-.06-.01*s,-.27,-.03,-.24],c[3]);T.olho(.035,-.37,.022,'#ffe9a0');T.boca(.21,-.3)}

 // Lula deitada: ponta do manto à esquerda, braços à direita. ma:[comprimento,meia largura,forma], na:[comprimento,largura,forma], br:[comprimento,grossura], te: tentáculos
 function lula(T,a){const{s,k,L}=T,c=a.c,[mc,ml,mf=.55]=a.ma,[nc,nl,nf='losango']=a.na,[bc,bg]=a.br,te=a.te||0,x0=-.5,xb=x0+mc,xh=xb+(a.ca||.09),pu=1+.05*s,cor=pincel(T,a),mb=mx(c[0],INK,.12);
  // nadadeiras: para cima e para baixo
  for(const d of[-1,1]){const y=ml*.55,w=nl*(1+.14*s*d),n=nc,xs=nf=='saia'?[x0+.01,0,x0+.06,w*.8,x0+n*.5,w,x0+n-.03,w*.8,x0+n,0]:nf=='orelha'?[x0+n*.0,0,x0+n*.05,w*.7,x0+n*.45,w,x0+n*.9,w*.75,x0+n,0]:[x0,0,x0+n*.34,w*.72,x0+n*.55,w,x0+n*.55,w,x0+n*.78,w*.6,x0+n,0];T.forma(xs.map((v,i)=>i&1?d*(v+y*(v?1:.4)):v),(u,v)=>d*v>.45?mx(c[3],BR,.18):c[3],{borda:0})}
  // tentáculos com clava
  if(te)for(const d of[-1,1]){const y=d*ml*.3,w=.03*Math.sin(T.fi+d);T.tubo([xh,y,xh+te*.35,y+d*.03+w,xh+te*.7,y-w*1.2+d*.02,xh+te,y+d*.035+w*.6],bg*.5,bg*.42,c[1],{borda:.4});T.oval(xh+te-.01,y+d*.035+w*.6,.05,bg*.95,(u,v)=>v>0?c[2]:c[1],d*.15,{borda:.4})}
  const N=L<26?5:8;for(let i=0;i<N;i++){const f=(i/(N-1)-.5)*2,y=f*ml*.62,w=.022*Math.sin(T.fi+i*1.9),l=bc*(1-.22*Math.abs(f)-(i%2)*.1),ab=(a.ab||.05)*f;T.tubo([xh-.03,y,xh+l*.4,y+ab*.8+w,xh+l*.75,y+ab*1.5-w,xh+l,y+ab*1.3+w*1.4],bg*.72,bg*.22,(t,q)=>f>0&&q>.1&&(Math.floor(t*22)%2)?c[2]:i%2?mx(c[1],INK,.1):c[1],{borda:.4})}
  const m=[];for(let i=0;i<=10;i++){const t=i/10;m.push([x0+mc*t,ml*pu*Math.pow(Math.sin(PI*clamp(t*(1-mf*.72)+.015,0,1)),a.po||.72)])}
  T.oval(xh-.035,0,.075,ml*.8,cor);const P=[];m.forEach(([x,y])=>P.push(x,-y));P.push(xb+.012,-m[10][1]*.6);P.push(xb+.012,m[10][1]*.6);m.reverse().forEach(([x,y])=>P.push(x,y));T.forma(P,(u,v,X,Y,hp,bp,dy)=>cor(u,v,X,Y,hp,bp,dy));
  T.olho(xh-.03,-ml*.1,a.ol||.035,a.oc!=null?c[a.oc]||a.oc:'#e8f0dc',{claro:1,...a.oo});if(a.gl){T.luz(xh-.03,0)}T.boca(xh+bc*.55,0)}

 // Polvo: cabeça para cima à esquerda, oito braços abertos. br:[comprimento,grossura], anéis e faixas pelo padrão bp(t,q)
 function polvo(T,a){const{s,k,L}=T,c=a.c,[bl,bg]=a.br,cor=pincel(T,a),bx=a.bx||0,B0=[[-.95,.1],[-.72,.42],[-.4,.62],[-.12,.7],[.16,.7],[.44,.6],[.74,.36],[.98,.02]],ord=[0,7,1,6,3,4,2,5];
  const faixa=(j)=>(t,q)=>{const b=c[j%2?0:1];if(a.fa&&Math.floor(t*a.fa)%2)return c[4];if(a.an&&q>-.45&&q<.45&&t>.1&&t<.92){const f=(t*a.an)%1;if(f<.55)return f>.16&&f<.4?c[1]:c[4]}if(q>.25&&(j>3||j==3)&&Math.floor(t*bl*L*.45)%2)return c[2];return q>.4?mx(b,INK,.16):b};
  const O=(a.po||[0,0]);
  const des=j=>{const[dx,dy]=B0[j],w=Math.sin(T.fi+j*2.1)*.03,l=bl*(a.un?1:1-.12*(j%3)),x0=dx*.07+.04,y0=.12+Math.abs(dy)*.03,cu=(j%2?1:-1)*.1*(a.enr==null?1:a.enr),fy=a.fy||.62;
   T.tubo([x0,y0,x0+dx*l*.35,y0+dy*l*fy*.5+.02+w*.5,x0+dx*l*.72,y0+dy*l*fy*.95+.03-w,x0+dx*l*.95,y0+dy*l*fy+w+(Math.abs(dx)>.6?-.02:0),x0+dx*l+cu*.45,y0+dy*l*fy-Math.abs(cu)*.7+w,x0+dx*l*.92+cu*.2,y0+dy*l*fy-Math.abs(cu)*.95+w],bg,bg*.2,faixa(j),{e:.8})};
  if(a.tm){const p=[];p.push(-.02,.05);for(let j=0;j<8;j++){const[dx,dy]=B0[j],l=bl*a.tm;p.push(.04+dx*l+.012*s*(j%2?1:-1),.13+dy*l*.62)}p.push(.12,.05);ord.slice(0,2).forEach(des);T.forma(p,(u,v,X,Y,hp,bp,dy)=>v>.7?mx(c[3],INK,.12):(Math.floor(u*16)%3==0?mx(c[3],c[1],.5):c[3]),{borda:.3});ord.slice(2).forEach(des)}else ord.forEach(des);
  if(a.ore)for(const d of[-1,1])T.forma([d*.1+bx,-.1,d*.24+bx,-.2-.03*s,d*.3+bx,-.12-.05*s,d*.2+bx,-.05,d*.1+bx,-.02],c[3]);
  const h=a.ma||[.15,.2,-.35];T.oval(bx-.05-h[1]*.3,-.09-h[1]*.45,h[0]*(1+.03*s),h[1]*(1-.03*s),cor,h[2]);T.oval(.03,.035,h[0]*.86,h[0]*.72,cor,0,{borda:.12});
  for(const d of a.fr?[-1,1]:[0,1])T.olho(a.fr?.03+d*h[0]*.55:-.02+d*h[0]*.95,-.0-h[0]*.12,a.ol||.027,a.oc!=null?c[a.oc]||a.oc:'#ffe9b0',{fenda:!a.re,claro:1});if(a.gl)T.luz(.02,0);T.boca(.05,.13)}

 // Argonauta: concha de papel com nervuras e o polvinho saindo pela direita
 function argonauta(T,a){const{s,L}=T,c=a.c;for(let i=0;i<5;i++){const w=.03*Math.sin(T.fi+i*1.7);T.tubo([.12,.02+i*.03,.27+i*.01,-.1+i*.085+w,.4-(i%2)*.03,-.16+i*.12-w,.5-(i%3)*.05,-.12+i*.11+w],.026,.007,(t,q)=>q>.2&&Math.floor(t*14)%2?c[5]:c[3])}
  T.tubo([.1,-.02,.18,-.2+.01*s,.05,-.33,-.12,-.36],.03,.045,(t,q)=>c[3],{});
  T.oval(.13,.03,.1,.095,(u,v,X,Y)=>(X*3+Y*5)%7==0?c[4]:v<-.3?mx(c[3],BR,.2):c[3]);
  T.forma([.17,-.02,.12,-.24,-.05,-.36,-.28,-.33,-.45,-.16,-.47,.06,-.36,.24,-.16,.33,.04,.29,.15,.16],(u,v,X,Y)=>{const x=(X+.5-T.ox)/L-.13,y=(Y+.5-T.oy)/L-.06,g=Math.atan2(y,x),r=Math.hypot(x,y),n=(g+PI)/TA*(L<40?20:30);let o=v<-.2?c[1]:v>.45?c[0]:c[2];if((n-Math.floor(n))<.42&&r>.09)o=c[0];if(r>.43&&Math.floor(n)%2==0)o=c[4];return o});
  T.olho(.12,.0,.035,'#d8e8e8');T.boca(.3,.06)}

 // Lula-vampira: sino de pele entre os braços, orelhas e olho azul
 function vampira(T,a){const{s,k}=T,c=a.c,cor=pincel(T,a);
  for(let j=0;j<6;j++){const f=(j-2.5)/2.5,w=.02*Math.sin(T.fi+j);T.tubo([.0,f*.16,.3,f*.3+w,.48+.01*k-Math.abs(f)*.05,f*.33+w*2],.03,.006,c[1],{borda:0})}
  T.forma([-.02,-.14,.18,-.25,.4+.015*k,-.31-.015*s,.34,-.2,.38+.02*k,-.1,.33,0,.38+.02*k,.1,.34,.2,.4+.015*k,.31+.015*s,.18,.25,-.02,.14],(u,v,X,Y)=>{const n=(v+1)*4.5;return Math.abs(n-Math.round(n))<.16?mx(c[0],INK,.15):u<.3?c[3]:v>.35?c[0]:c[1]},{borda:0});
  for(const d of[-1,1])T.forma([-.22,d*.1,-.3,d*(.26+.04*s),-.38,d*(.29+.05*s),-.41,d*.2,-.34,d*.08],c[2]);
  T.forma([.04,-.15,-.12,-.19,-.34,-.16,-.46,-.05,-.46,.05,-.34,.16,-.12,.19,.04,.15],cor);
  T.olho(-.06,-.02,.055,c[4],{pupila:.5,claro:1});T.pos.push(()=>{T.px(-.36,-.1,c[5]);T.px(-.36,.1,c[5]);T.px(.4,-.3,c[5]);T.px(.4,.3,c[5])});T.luz(-.36,-.1);T.boca(.32,0)}

 // Garra de caranguejo ou lagosta apontando para o ângulo ang; esp espelha. ponta: cor dos dedos
 function pinca(T,x,y,n,ang,esp,cor,ponta,o={}){const c=Math.cos(ang),s=Math.sin(ang),g=o.gorda||1,ab=(o.abre||0)+.05,P=[0,-.1,.18,-.25*g,.46,-.27*g,.75,-.22*g,1,-.02-ab*.4,1,-.02-ab*.4,.74,-.07-ab*.3,.52,-.03,.52,-.03,.76,.05+ab*.6,.97,.0+ab,.97,.0+ab,.8,.17*g+ab,.5,.21*g,.2,.17*g,0,.08],Q=[];
  for(let i=0;i<P.length;i+=2){const a=P[i]*n,b=P[i+1]*n*esp;Q.push(x+a*c-b*s,y+a*s+b*c)}
  T.forma(Q,(u,v,X,Y)=>{const a=((X+.5-T.ox)/T.L-x),b=((Y+.5-T.oy)/T.L-y),q=(a*c+b*s)/n;if(ponta&&q>(o.corte||.62))return ponta;const k=typeof cor=='function'?cor(q,v,X,Y):cor;return v<-.45?mx(k,BR,.2):v>.5?mx(k,INK,.2):k},{borda:.45})}

 // Caranguejo de frente. cp: meia carapaça [x,y,...] de cima ao meio de baixo; pe:[pares,comprimento,grossura,modo]; ga:[direita,esquerda,abertura x,altura y,ângulo]
 function caranguejo(T,a){const{s,k,L}=T,c=a.c,[np,lp,gp,mp]=a.pe,[gd,ge,gx,gy,gg]=a.ga,cp=a.cp,cor=pincel(T,a),pc=a.pc==null?3:a.pc;let mw=0;for(let i=0;i<cp.length;i+=2)mw=Math.max(mw,cp[i]);
  for(const d of[-1,1])for(let j=np-1;j>=0;j--){const f=np>1?j/(np-1):0,m=((j+(d>0?1:0))%2?s:-s)*.018,x0=d*mw*(.78-.2*f),y0=.03+f*.05;
   if(mp=='longa'){const g=(-.62+f*1.15),l=lp*(1-.12*Math.abs(f-.4));const kx=x0+d*Math.cos(g)*l*.55,ky=y0+Math.sin(g)*l*.62-.02+m;T.tubo([x0,y0,kx,ky,kx+d*l*.27,ky+l*.2-m,kx+d*l*.3,ky+l*.52],gp,gp*.3,(t,q)=>a.fp&&Math.floor(t*a.fp)%2?c[4]:q>.3?mx(c[pc],INK,.2):c[pc],{reto:1,borda:.45});continue}
   const kx=x0+d*lp*(.62-.14*f),ky=y0-.1+f*.1+m,ex=x0+d*lp*(1-.32*f),ey=y0+.1+f*.11-m*.5;
   if(mp=='remo'&&j==np-1){T.tubo([x0,y0,kx-d*.03,ky+.03,ex+d*.02,ey-.07],gp,gp*.8,c[pc],{borda:.4});T.oval(ex+d*.05,ey-.06+m,.055,.034,(u,v)=>v>0?mx(c[a.rm||pc],INK,.12):c[a.rm||pc],d*.5);continue}
   T.tubo([x0,y0,kx,ky,ex,ey],gp,gp*(a.fim||.3),(t,q,X,Y)=>{if(a.pelo&&t>.45&&(X+Y)%2==0)return c[a.pelo];const b=a.fp&&Math.floor(t*a.fp)%2?c[4]:c[pc];return q>.35?mx(b,INK,.2):b},{reto:1,borda:.45});if(a.pelo&&L>30)for(let i=0;i<4;i++){const t=.5+i*.12,x=kx+(ex-kx)*t,y=ky+(ey-ky)*t;T.fio([x,y,x+d*.02,y+.03],mx(c[a.pelo],INK,.3),{reto:1})}}
  if(a.bz)for(const d of[-1,1])T.forma(a.bz.map((v,i)=>i&1?v:v*d),c[0]);
  const ga=(d,n)=>{if(!n)return;const m=d>0?s:-s,x=d*gx,y=gy+m*.012,ax=d*mw*.62,g=d>0?gg+m*.06:PI-gg-m*.06;T.tubo([ax,.02,x+d*(a.co||.05),.0+gy*.25,x,y],a.gb||.036,(a.gb||.036)*1.05,(t,q)=>q>.3?mx(c[a.cb==null?pc:a.cb],INK,.18):c[a.cb==null?pc:a.cb],{borda:.45});pinca(T,x,y+.01,n,g,d*(a.vi||1),a.cg||(()=>c[a.gc==null?pc:a.gc]),a.pp!=null?c[a.pp]:null,{gorda:a.gg||1,abre:.05+.05*(d>0?k:-k),corte:a.gt})};
  ga(1,gd);ga(-1,ge);const P=[];for(let i=0;i<cp.length;i+=2)P.push(cp[i],cp[i+1]);for(let i=cp.length-2;i>=0;i-=2)P.push(-cp[i],cp[i+1]);
  T.forma(P,cor);if(a.sp)for(const[x,y,dx,dy]of a.sp)for(const d of[-1,1])T.fio([d*x,y,d*(x+dx),y+dy],mx(c[a.es==null?0:a.es],INK,.25),{reto:1});
  const[ox,oy,al]=a.ol;for(const d of[-1,1]){if(al)T.fio([d*ox,oy+al,d*ox,oy],mx(c[0],INK,.3),{reto:1});T.olho(d*ox,oy,a.or||.02,c[a.oc]||'#f6f2d8',{claro:1})}
  if(L>=26)T.fio([-.035,a.by||.085,.035,a.by||.085],mx(c[0],INK,.55),{reto:1});T.boca(0,(a.by||.085))}

 // Camarão e lagosta sem pinça, de lado. eixo: pontos da nuca à cauda; gr:[grossura no peito, na cauda]
 function lateral(T,a){const{s,k,L}=T,c=a.c,E=a.eixo,[g0,g1]=a.gr,cor=pincel(T,a),pt=curva(E.reduce((r,v,i)=>(i&1?r[r.length-1].push(v):r.push([v]),r),[]),false),em=t=>{const f=clamp(t,0,.9999)*(pt.length-1),i=Math.floor(f),p=pt[i],q=pt[Math.min(i+1,pt.length-1)];return[p[0]+(q[0]-p[0])*(f-i),p[1]+(q[1]-p[1])*(f-i),Math.atan2(q[1]-p[1],q[0]-p[0])]},[hx,hy]=[E[0],E[1]],hc=a.hc||.3;
  // leque da cauda
  {const[x,y,g]=em(1),n=a.lq||.13;for(const j of[-2,2,-1,1,0]){const b=g+j*.36*(1+.12*k),X=x+Math.cos(b)*n*.55,Y=y+Math.sin(b)*n*.55;T.oval(X,Y,n*.6,n*.2,(u,v)=>{const d=Math.hypot(0,0);return u>.7&&Math.cos(b)<0||(Math.cos(b)>0&&u<.3)?c[a.lc==null?4:a.lc]:j%2?c[0]:c[3]},b,{borda:.4})}}
  // patas do peito e do ventre
  for(let i=0;i<5;i++){const x=hx+.03-i*(hc*.19),m=Math.sin(T.fi+i*2.2+.5)*.022,l=a.pl||.17;T.tubo([x,hy+g0*.6,x+.05+m,hy+g0+l*.45,x+.02-i*.012+m*1.6,hy+g0+l],a.pg||.012,.005,(t,q)=>a.pf&&Math.floor(t*a.pf)%2?c[4]:c[3],{borda:0,reto:a.pr})}
  for(let i=0;i<5;i++){const[x,y,g]=em(.42+i*.1),r=g0+(g1-g0)*(.42+i*.1),m=Math.sin(T.fi+i*.9)*.025;T.tubo([x,y+r*.6,x-.02+m,y+r+.05],.018,.008,mx(c[3],BR,.15),{borda:0,reto:1})}
  const n=6;for(let i=n-1;i>=0;i--){const t=.34+.66*(i+.5)/n,[x,y,g]=em(t),r=g0*.93+(g1-g0*.93)*Math.pow((i+.5)/n,a.gx||1);T.oval(x,y,.66*(1-.34)*a.cm/n+.018,r,(u,v,X,Y,hp,bp,dy)=>{let q=cor(clamp((i+1-u)/n*.62+.38,0,1),v,X,Y,hp,bp,dy);if(a.fa!=null&&(i%2==0?u<.55:u>.8))q=mx(c[a.fa],v>.4?BR:INK,v>.4?.12:.04);return q},g-PI,{borda:.4})}
  // peito
  const ro=a.ro||0,X0=hx+.05,tr=em(.36)[0]-.02;T.forma([X0,hy-g0*.35,X0+.02,hy+g0*.25,hx-.05,hy+g0*.95,(hx+tr)/2,hy+g0*1.08,tr,hy+g0*.8,tr-.015,hy-g0*.1,tr+.01,hy-g0*.85,(hx+tr)/2,hy-g0*1.02,hx-.02,hy-g0*.8],(u,v,X,Y,hp,bp,dy)=>cor(u*.36,v,X,Y,hp,bp,dy),{borda:.4});
  if(ro)T.forma([hx-.09,hy-g0*.9,hx+.04,hy-g0*.72,hx+.05+ro*.6,hy-g0*.66-ro*.05,hx+.05+ro,hy-g0*.7-ro*(a.rs||.22),hx+.05+ro,hy-g0*.7-ro*(a.rs||.22),hx+.05+ro*.5,hy-g0*.86-ro*.14,hx+.02,hy-g0*1.1],c[0],{borda:.3});
  if(a.ch)for(let i=0;i<a.ch;i++)T.fio([hx+.02-i*.055,hy-g0*(.86+(i?.1:0)),hx+.05-i*.055,hy-g0*(1.12+(i?.06:.18))],mx(c[a.cc==null?0:a.cc],INK,.2),{reto:1});
  // antenas: grossas na lagosta, fios no camarão
  const an=a.an;for(let i=0;i<an.length;i++){const[g,p,cr]=an[i],m=s*.02*(i%2?-1:1),Q=[hx+.04,hy-g0*.15];for(let j=0;j<p.length;j+=2)Q.push(hx+p[j],hy+p[j+1]+m*(j+2)/p.length);if(g>.006)T.tubo(Q,g,g*.25,(t,q)=>a.af&&Math.floor(t*a.af)%2?c[4]:q>.2?mx(c[cr],INK,.2):c[cr],{borda:.4});else T.fio(Q,mx(c[cr],INK,.12))}
  T.olho(hx+.045,hy-g0*(a.oy||.42),a.ol||.024,c[a.oc]||'#f4ecc8',{claro:1});T.boca(hx+.06,hy+g0*.2)}

 // Lagosta de pinça, vista de cima
 function homaro(T,a){const{s,k,L}=T,c=a.c,cor=pincel(T,a);
  for(const j of[-2,2,-1,1,0]){const b=PI+j*.42*(1+.12*k);T.oval(-.4+Math.cos(b)*.05,Math.sin(b)*.06,.062,.026,(u,v)=>u>.72?mx(c[3],BR,.25):j%2?c[0]:c[1],b,{borda:.45})}
  for(const d of[-1,1]){for(let i=0;i<4;i++){const m=((i+(d>0?1:0))%2?s:-s)*.02,x=.05-i*.04,b=.085-i*.075;T.tubo([x,d*.05,x+b*.45+m,d*.17,x+b*1.35+m*1.6,d*.27],.013,.006,c[a.lg==null?4:a.lg],{reto:1,borda:0})}
   if(L>=30)T.fio([.17,d*.035,.3,d*.042,.44,d*.034+s*.008,.6,d*.08+s*.014],mx(c[4],INK,.15))}
  for(let i=5;i>=0;i--){const x=-.07-i*.056,w=.078-i*.0065;T.oval(x,0,.04,w,(u,v,X,Y,hp,bp,dy)=>u>.74?mx(c[1],INK,.3):cor(.45+i*.09,v,X,Y,hp,bp,dy),0,{borda:.45})}
  const br=(d,n,g,go)=>{const m=d>0?s:-s;T.tubo([.12,d*.05,.2,d*.12+m*.006,.25,d*.12+m*.01],.02,.024,c[1],{borda:.45});pinca(T,.235,d*.125+m*.012,n,d*g+m*.04,d*-1,q=>q>.3?c[1]:mx(c[1],c[0],.5),a.pp!=null?c[a.pp]:null,{gorda:go,abre:.04+.05*(d>0?k:-k),corte:.86})};br(1,.27,-.04,1.25);br(-1,.27,.04,.92);
  T.forma([.2,0,.2,0,.15,-.045,.05,-.082,-.05,-.082,-.075,-.05,-.08,0,-.075,.05,-.05,.082,.05,.082,.15,.045],(u,v,X,Y,hp,bp,dy)=>Math.abs(u-.52-.1*v*v)<.03?mx(c[1],INK,.35):cor(u*.4,v,X,Y,hp,bp,dy),{borda:.45});
  for(const d of[-1,1])T.olho(.145,d*.04,.015,'#f4ecc8',{claro:1});T.boca(.19,0)}

 // Isópode gigante, meio de lado
 function isopode(T,a){const{s,k}=T,c=a.c,cor=pincel(T,a);
  for(let i=0;i<7;i++){const x=.24-i*.085,m=Math.sin(T.fi+i*2.2+.5)*.026;T.tubo([x,.1,x+.05+m,.19,x+.02+m*1.5,.27],.014,.006,c[3],{borda:0,reto:1})}
  for(const d of[-1,1])T.fio([.36,-.02,.45,.02+d*.03,.5,.12+d*.05+s*.01],mx(c[3],INK,.25));
  for(const j of[0,1,2])T.forma([-.36,.0+j*.03,-.5+j*.02,.03+j*.05,-.47+j*.03,.1+j*.045,-.34,.12],c[j==1?1:3],{borda:.4});
  for(let i=8;i>=0;i--){const x=.27-i*.076,h=[.13,.17,.19,.2,.2,.19,.175,.155,.13][i];T.forma([x+.06,-h*.55,x+.03,-h*.98,x-.05,-h*.92,x-.075,-h*.4,x-.085,.1,x-.05,.15,x+.03,.145,x+.062,.05],(u,v,X,Y,hp,bp,dy)=>u>.8?mx(c[1],INK,.22):cor(i/9,v,X,Y,hp,bp,dy),{borda:.5})}
  T.forma([.25,-.12,.34,-.11,.41,-.03,.4,.06,.3,.12,.24,.1],cor,{borda:.45});T.forma([.33,-.075,.39,-.035,.375,.012,.325,-.01],(u,v,X,Y)=>(X+Y)&1?c[4]:mx(c[4],BR,.35),{borda:.5});T.boca(.39,.07)}

 // Bicho montado em camadas. cm: [tipo,pontos,cor,opções]; tipo f forma, t tubo, o oval.
 // cor: índice, 'P' (pele com os desenhos de a.p) ou função (T,c). opções: g:[px,py,seno,cosseno] gira; m:[dx,dy] mexe; b borda; r raios
 function camadas(T,a){const{k,L}=T,s=T.s*1.3+.6*k,c=a.c,pele=pincel(T,a);
  const mexe=(P,o)=>{if(!o.g&&!o.m)return P;const g=o.g||[0,0,0,0],an=g[2]*s+(g[3]||0)*k,C=Math.cos(an),S=Math.sin(an),m=o.m||[0,0];return P.map((v,i)=>{const x=P[i&~1]-g[0],y=P[i|1]-g[1];return i&1?g[1]+x*S+y*C+m[1]*s:g[0]+x*C-y*S+m[0]*s})};
  for(const[t,P,cr,o={}]of a.cm){if(o.min&&L<o.min)continue;const b=c[cr]||cr,cor=cr=='P'?pele:o.p?pincel(T,a,o.p):typeof cr=='function'?cr(T,c):o.liso?b:(u,v,X,Y)=>{const r=o.ra&&L>=24?Math.floor(u*o.ra)%2:0,q=r?mx(b,INK,.16):b;return v>.5?mx(q,INK,.16):v<-.6?mx(q,BR,.12):q};
   if(t=='f')T.forma(mexe(P,o),cor,{borda:o.b===undefined?.42:o.b,reto:o.reto});
   else if(t=='t')T.tubo(mexe(P,o),o.r[0],o.r[1],(t,q)=>{const z=o.fx&&Math.floor(t*o.fx)%2?c[o.c2]:o.pt&&t>o.pt?c[o.c2]:b;return q>.35?mx(z,INK,.18):z},{borda:o.b===undefined?.42:o.b,reto:o.reto});
   else if(t=='o')T.oval(P[0],P[1]+(o.m?o.m[1]*s:0),P[2],P[3],cor,P[4]||0,{borda:o.b===undefined?.42:o.b});
   else if(t=='l')T.fio(mexe(P,o),typeof cr=='number'?mx(b,INK,o.e==null?.3:o.e):cr,{g:o.g2||1,reto:o.reto});
   else if(t=='p')for(let i=0;i<P.length;i+=2)T.pt(P[i],P[i+1],b)}
  for(const o of a.ol||[])T.olho(o[0],o[1],o[2],c[o[3]]||o[3]||BR,{claro:1,...(o[4]||{})});T.boca(...a.bc);if(a.lz)T.luz(...a.lz)}

 // Os moldes. r: cauda [tipo,comprimento,meia altura,cor,meia altura de baixo]; d e an: nadadeiras de cima e de baixo [u0,u1,altura,forma,cor,inclinação]
 const P=peixe,MO={
  atum:{f:P,h:.265,ped:.1,bt:.5,top:[.36,.6,.07,1.1],r:['lua',.15,.16],wg:.1,gp:.25,bo:[.07,.04,.3],o:[.105,-.12,.017],d:[[.29,.5,.075,'alto'],[.53,.6,.1,'foi']],an:[[.57,.65,.1,'foi']],pv:[.3,.055],pt:[.27,.05,.17,.032,.12,,'asa'],x:[['pin',.67,.97,7,5]]},
  cavala:{f:P,h:.175,ped:.15,bt:.5,top:[.36,.62,.08,1.05],r:['fundo',.15,.11],bri:1,bo:[.08,.05,.3],o:[.105,-.1,.018],d:[[.3,.43,.075,'tri'],[.6,.69,.05,'tri']],an:[[.62,.7,.05,'tri']],pv:[.31,.04],pt:[.27,-.05,.09,.026,.1],x:[['pin',.73,.97,5,3]]},
  serra:{f:P,h:.17,ped:.15,bt:.52,top:[.38,.72,.07,1.1],r:['lua',.15,.125],bri:1,wg:.1,bo:[.1,.02,.3],o:[.1,-.12,.016],d:[[.24,.5,.05,'fr'],[.52,.61,.085,'foi']],an:[[.55,.64,.08,'foi']],pv:[.26,.03],pt:[.23,0,.1,.024,.2],x:[['pin',.66,.97,7,3]]},
  bico:{f:P,h:.17,ped:.19,bt:.52,bk:.2,top:[.2,.5,.09,1.25],bot:[.3,.6,.08,1.2],r:['lua',.14,.17],wg:.1,gp:.22,bo:[.09,.12,.2],o:[.085,-.16,.017],d:[[.13,.62,.13,'foi',,.35],[.84,.9,.025,'tri']],an:[[.6,.74,.07,'foi']],pt:[.24,.5,.16,.02,.55,,'asa'],x:[['bico',.2,.013,.07,.03]]},
  xareu:{f:P,h:.34,ped:.13,bt:.48,top:[.36,.5,.06,.95],bot:[.38,.75,.06,.95],r:['fundo',.17,.17],bri:1,gp:.26,bo:[.07,.12,.15],o:[.115,-.12,.021],d:[[.3,.44,.07,'esp'],[.46,.9,.1,'foi']],an:[[.52,.9,.09,'foi']],pv:[.28,.05],pt:[.27,.12,.22,.028,.38,,'asa']},
  pampo:{f:P,h:.46,ped:.16,bt:.5,top:[.42,.5,.09,1],bot:[.42,.55,.09,1],r:['fundo',.21,.2],bri:1,gp:.24,bo:[.05,.08,.2],o:[.1,-.14,.022],d:[[.45,.92,.14,'foi']],an:[[.5,.92,.13,'foi']],pv:[.33,.03],pt:[.25,.05,.12,.035,.2]},
  galo:{f:P,h:.6,ped:.1,bt:.42,top:[.2,.32,.07,.85],bot:[.4,.95,.07,1.05],r:['fundo',.17,.14],bri:1,gp:.27,bo:[.06,.42,-.35],o:[.13,-.38,.024],d:[[.38,.96,.17,'foi']],an:[[.45,.96,.14,'foi']],pv:[.3,.03],pt:[.28,.15,.2,.03,.5,,'asa']},
  pargo:{f:P,h:.37,ped:.26,bt:.44,top:[.34,.55,.1,.95],bot:[.36,.8,.1,1.1],r:['garfo',.19,.155],bo:[.09,.2,.1],o:[.14,-.22,.026],d:[[.27,.62,.1,'esp'],[.6,.86,.075,'arr']],an:[[.62,.8,.075,'arr']],pv:[.34,.09],pt:[.3,.2,.19,.036,.35]},
  vermelho:{f:P,h:.33,ped:.33,bt:.46,top:[.36,.72,.12,1],bot:[.36,.85,.12,1.1],r:['leve',.18,.14],bo:[.12,.14,.25],o:[.15,-.2,.024],d:[[.27,.62,.09,'esp'],[.6,.87,.08,'arr']],an:[[.63,.79,.08,'arr']],pv:[.33,.09],pt:[.3,.16,.17,.035,.35]},
  garoupa:{f:P,h:.33,ped:.37,bt:.5,top:[.36,.66,.15,1],bot:[.38,.72,.15,1.15],r:['red',.17,.12],bo:[.14,.1,.3],o:[.14,-.3,.022],d:[[.29,.62,.08,'esp'],[.6,.88,.09,'arr']],an:[[.66,.83,.085,'arr']],pv:[.33,.09],pt:[.31,.2,.15,.055,.3,,'leq']},
  corvina:{f:P,h:.28,ped:.31,bt:.42,top:[.34,.62,.09,1],bot:[.36,.95,.09,1.2],r:['ess',.17,.11],bri:1,bo:[.08,.32,.1],o:[.12,-.18,.021],d:[[.27,.44,.1,'fr',,.3],[.46,.9,.055,'bai']],an:[[.64,.73,.06,'tri']],pv:[.31,.08],pt:[.29,.12,.14,.032,.3]},
  pescada:{f:P,h:.225,ped:.35,bt:.48,top:[.38,.74,.08,1],bot:[.38,.78,.08,1.1],r:['ponta',.17,.09],bri:1,bo:[.12,.06,.3],o:[.115,-.18,.02],d:[[.29,.46,.08,'fr',,.3],[.48,.92,.045,'bai']],an:[[.66,.76,.05,'tri']],pv:[.31,.06],pt:[.29,.12,.12,.026,.25]},
  robalo:{f:P,h:.25,ped:.4,bt:.5,gt:[.1,-.13,.07],top:[.36,.95,.1,.95],bot:[.4,.85,.1,1.1],r:['garfo',.19,.13],bri:1,bo:[.15,.05,.12],o:[.135,-.15,.02],d:[[.34,.52,.1,'fr',,.45],[.56,.72,.075,'tri']],an:[[.62,.73,.08,'tri']],pv:[.33,.075],pt:[.3,.2,.12,.03,.3]},
  bagre:{f:P,h:.215,ped:.36,bt:.5,top:[.3,.62,.08,1],bot:[.32,.65,.08,1.05],r:['fundo',.2,.13],bo:[.06,.12,.1],o:[.1,-.12,.015],d:[[.26,.36,.13,'tri',,.35],[.72,.8,.03,'arr']],an:[[.6,.76,.065,'tri']],pv:[.46,.06],pt:[.21,.45,.15,.03,.35,,'asa'],x:[['big',[.02,.3,.02,.12],[.05,.3,-.09,.15],[.09,.8,-.05,.08]]]},
  tainha:{f:P,h:.215,ped:.42,bt:.52,top:[.38,.52,.11,1],bot:[.4,.6,.11,1.05],r:['garfo',.2,.12],bri:1,gp:.23,bo:[.04,.0,.4],o:[.085,-.1,.019],d:[[.38,.46,.08,'tri',,.4],[.7,.8,.065,'tri']],an:[[.68,.79,.065,'tri']],pv:[.36,.06],pt:[.22,-.25,.11,.026,-.05]},
  sardinha:{f:P,h:.2,ped:.36,bt:.58,top:[.4,.75,.09,1],bot:[.38,.65,.09,1],r:['fundo',.19,.12],bri:1,gp:.24,bo:[.06,-.02,.5],o:[.1,-.08,.022],d:[[.4,.54,.07,'tri']],an:[[.72,.9,.025,'bai']],pv:[.5,.03],pt:[.25,.5,.09,.02,.25]},
  manjuba:{f:P,h:.17,ped:.42,bt:.55,top:[.36,.5,.1,1],bot:[.38,1.15,.1,1],r:['fundo',.18,.11],bri:1,gp:.24,bo:[.16,.18,.1],o:[.07,-.12,.024],d:[[.46,.58,.07,'tri']],an:[[.6,.82,.045,'tri']],pv:[.42,.025],pt:[.26,.45,.08,.018,.25]},
  peixerei:{f:P,h:.15,ped:.45,bt:.52,top:[.42,.75,.12,1],r:['garfo',.17,.09],bri:1,gp:.21,bo:[.04,-.1,.3],o:[.08,-.1,.021],d:[[.45,.52,.045,'tri'],[.68,.78,.05,'tri']],an:[[.62,.78,.05,'tri']],pv:[.42,.03],pt:[.22,-.2,.1,.022,-.1]},
  agulha:{f:P,h:.085,ped:.5,bt:.5,bk:.13,top:[.3,.55,.35,1.6],r:['garfo',.09,.065],bri:1,gp:.13,bo:[0],o:[.05,-.1,.017],d:[[.78,.93,.05,'foi']],an:[[.75,.93,.05,'foi']],pv:[.62,.03],pt:[.15,-.1,.06,.018,-.15],x:[['bico',.13,.011,.12,0]]},
  voador:{f:P,h:.17,ped:.42,bt:.5,top:[.36,.6,.12,1],r:['fundo',.2,.09,,.15],bri:1,gp:.21,bo:[.04,0,.3],o:[.08,-.12,.022],d:[[.66,.84,.06,'tri']],an:[[.72,.84,.04,'tri']],pt:[],pv:[.55,.0]},
  fita:{f:P,h:.085,bt:.5,top:[.12,.75,.03,.7],r:['nada',.0,.05],bri:1,gp:.13,bo:[.075,.1,.12],o:[.055,-.2,.018],on:[.028,1.1,.1],d:[[.09,.93,.028,'bai',,.1]],an:[],pt:[.14,.1,.05,.014,.2]},
  enguia:{f:P,h:.095,bt:.5,top:[.13,.6,.12,1.4],r:['red',.03,.012],gp:0,bo:[.06,.1,.1],o:[.045,-.35,.013],on:[.06,1.05,.12,.7],d:[[.16,1,.026,'bai',,.05]],an:[[.4,1,.02,'bai',,.05]],pt:[.15,.1,.05,.018,.1]},
  moreia:{f:P,h:.13,bt:.52,top:[.14,.55,.1,1.3],r:['red',.03,.013],gp:0,bo:[.085,.0,.12],o:[.055,-.5,.013],on:[.075,1,.1,.7],d:[[.1,1,.03,'bai',,.05]],an:[[.45,1,.018,'bai',,.05]],pt:null,x:[['den',.01,.07,.012,3]]},
  chato:{f:P,h:.44,ped:.24,bt:.5,cs:[-.95,.95],top:[.44,.55,.12,1.05],r:['red',.15,.1],gp:.24,bo:[.06,.05,.4],o:[.12,-.3,.02],d:[[.1,.93,.06,'meio',,.3]],an:[[.22,.93,.06,'meio',,.3]],pt:[.29,.0,.11,.03,.2],x:[['olho',.155,-.05,.02,'#f2f0dc']]},
  tubarao:{f:P,h:.17,ped:.26,bt:.5,cs:[-.1,.3],top:[.34,.62,.1,1.05],bot:[.34,.8,.1,1.1],r:['tub',.23,.19,,.1],wg:.1,gp:0,bo:[.075,.42,-.1],o:[.115,-.12,.012],d:[[.36,.5,.12,'foi',,.65],[.82,.88,.03,'foi']],an:[[.82,.88,.035,'foi']],pv:[.66,.04],pt:[.29,.6,.17,.045,.75,,'asa'],x:[['bra',.21,5,.016,-.3,.35]]},
  raposa:{f:P,h:.17,bt:.5,cs:[-.1,.25],top:[.36,.55,.1,1.05],bot:[.36,.7,.1,1.1],r:['nada',.46,.05],gp:0,bo:[.05,.35,-.2],o:[.09,-.2,.016],d:[[.4,.54,.1,'foi']],an:[],pv:[.72,.04],pt:[.3,.6,.19,.04,.7,,'asa'],x:[['bra',.21,5,.02,-.2,.35]]},
  quimera:{f:P,h:.2,bt:.5,top:[.22,.5,.05,.62],bot:[.22,.6,.05,.65],r:['nada',.12,.05],bo:[.06,.55,-.1],o:[.13,-.22,.036,5],d:[[.22,.34,.15,'fr',,.35],[.36,.95,.035,'bai']],an:[],pv:[.52,.07],pt:[.24,.55,.22,.06,.6,,'asa'],gp:.22},
  baiacu:{f:P,h:.33,ped:.3,bt:.58,top:[.34,.5,.12,.85],bot:[.4,.45,.11,.8],r:['red',.17,.085],gp:0,bo:[.035,-.02,.1],o:[.17,-.45,.026],d:[[.74,.85,.075,'arr']],an:[[.76,.86,.065,'arr']],pt:[.31,.05,.1,.05,.15,,'leq']},
  cofre:{f:P,h:.42,ped:.22,bt:.45,top:[.48,.42,.14,.7,.0],bot:[.6,.22,.13,.55],r:['red',.2,.09],gp:0,bo:[.035,.1,.1],o:[.18,-.45,.026],d:[[.72,.84,.085,'arr']],an:[[.76,.87,.07,'arr']],pt:[.33,.15,.1,.04,.15,,'leq']},
  porco:{f:P,h:.46,ped:.2,bt:.5,top:[.45,1,.12,1],bot:[.52,1,.12,1.05],r:['leve',.19,.16],gp:.36,bo:[.035,.02,.1],o:[.32,-.55,.022],d:[[.36,.5,.11,'tri',,.4],[.58,.93,.12,'foi',,.3]],an:[[.6,.93,.11,'foi',,.3]],pt:[.38,.05,.08,.03,.15,,'leq']},
  disco:{f:P,h:.64,ped:.19,bt:.5,top:[.48,.62,.12,.75],r:['reta',.15,.12],bo:[.035,.04,.1],o:[.16,-.22,.03],d:[[.28,.95,.08,'cre',,.25]],an:[[.52,.95,.08,'cre',,.25]],pv:[.36,.1],pt:[.31,.08,.12,.035,.2]},
  anjo:{f:P,h:.66,ped:.19,bt:.5,top:[.45,.56,.12,.72],r:['reta',.14,.12],bo:[.035,.1,.1],o:[.15,-.18,.026],d:[[.3,.94,.09,'cre',,.7]],an:[[.55,.94,.09,'cre',,.7]],pv:[.36,.1],pt:[.31,.12,.12,.04,.25],x:[['fio',.88,-1,[-.08,-.13,-.24,-.16],3],['fio',.88,1,[-.08,.13,-.24,.15],3]]},
  cirurgiao:{f:P,h:.5,ped:.19,bt:.5,top:[.42,.55,.1,.85],bot:[.45,.6,.1,.85],r:['garfo',.18,.17],bo:[.035,.3,.1],o:[.15,-.42,.024],d:[[.2,.95,.07,'bai',,.3]],an:[[.42,.95,.065,'bai',,.3]],pv:[.32,.08],pt:[.27,.05,.14,.04,.2]},
  donzela:{f:P,h:.46,ped:.28,bt:.5,top:[.42,.56,.14,.9],r:['garfo',.19,.13],bo:[.04,.04,.2],o:[.14,-.18,.028],d:[[.25,.68,.07,'esp'],[.66,.92,.11,'arr']],an:[[.6,.88,.1,'arr']],pv:[.34,.1],pt:[.29,.12,.13,.04,.2]},
  papagaio:{f:P,h:.37,ped:.36,bt:.5,top:[.36,.5,.15,1.05],bot:[.38,.55,.15,1.1],r:['leve',.17,.13],bo:[.06,.08,.2],o:[.15,-.3,.02],d:[[.24,.9,.06,'bai',,.3]],an:[[.55,.88,.055,'bai',,.3]],pv:[.33,.08],pt:[.27,.05,.15,.045,.2,,'leq']},
  pedra:{f:P,h:.35,ped:.29,bt:.46,top:[.3,.62,.12,1],bot:[.32,.7,.12,1.05],r:['red',.17,.11],bo:[.13,.08,.5],o:[.15,-.55,.026],d:[[.24,.62,.11,'esp'],[.61,.85,.1,'arr']],an:[[.66,.83,.09,'arr']],pv:[.33,.1],pt:[.29,.35,.17,.09,.35,,'leq']},
  tamboril:{f:P,h:.34,ped:.26,bt:.4,cs:[-.15,.55],top:[.24,.42,.09,.75],bot:[.26,.42,.09,.7],r:['red',.15,.085],gp:0,bo:[.24,-.12,-.18],o:[.15,-.72,.022],d:[[.62,.86,.065,'esp']],an:[[.68,.86,.05,'arr']],pt:[.36,.35,.13,.07,.35,,'leq'],x:[['den',.01,.21,.03,2,3],['isca',.12,.12,-.12,.022,4]]},
  vibora:{f:P,h:.12,ped:.3,bt:.5,top:[.1,.45,.1,1.25],r:['fundo',.13,.075],gp:.13,bo:[.11,.15,.1],o:[.07,-.4,.02],d:[[.17,.23,.13,'tri',,.5],[.9,.94,.02,'arr']],an:[[.84,.92,.05,'tri']],pv:[.42,.07],pt:[.15,.5,.08,.018,.7]},
  machado:{f:P,h:.52,ped:.18,bt:.64,top:[.36,.75,.14,.75],bot:[.36,.42,.1,.3],r:['garfo',.19,.13],bo:[.06,-.18,.9],o:[.12,-.62,.045],d:[[.42,.56,.09,'tri']],an:[[.66,.86,.05,'arr']],pt:[.3,.2,.12,.03,.4]},
  pescador:{f:P,h:.56,ped:.24,bt:.55,top:[.4,.42,.18,.8],bot:[.42,.4,.16,.75],r:['red',.2,.14],gp:0,cs:[-.35,.9],bo:[.22,-.1,-.45],o:[.2,-.52,.014],d:[[.66,.86,.13,'arr']],an:[[.76,.85,.09,'arr']],pt:[.52,.12,.1,.045,.15,,'leq'],x:[['den',.02,.17,.055,2,3],['isca',.22,.13,-.13,.03,4]]},
  tripode:{f:P,h:.12,ped:.35,bt:.5,top:[.24,.7,.1,1.05],r:['garfo',.16,.1],bo:[.1,.05,.2],o:[.07,-.4,.01],d:[[.42,.52,.09,'tri']],an:[[.62,.7,.07,'tri']],pt:null},
  barril:{f:P,h:.24,ped:.38,bt:.5,top:[.34,.5,.12,1],bot:[.36,.6,.12,1],r:['garfo',.17,.11],bo:[.04,.2,.1],o:[0,0,0],gp:.36,d:[[.62,.78,.09,'arr']],an:[[.68,.84,.07,'arr']],pv:[.52,.12],pt:[.36,.35,.14,.045,.35,,'leq']},
  bolha:{f:P,h:.46,ped:.18,bt:.5,cs:[-.6,.6],top:[.24,.36,.09,.72],bot:[.26,.36,.08,.68],r:['red',.14,.07],gp:0,bo:[.18,.12,-.25],o:[.13,-.35,.018],d:[[.44,.9,.05,'bai']],an:[[.6,.9,.045,'bai']],pt:[.33,.35,.15,.085,.35,,'leq']},
  salmao:{f:P,h:.225,ped:.36,bt:.5,top:[.4,.72,.1,1],bot:[.4,.75,.1,1.05],r:['leve',.16,.12],bri:1,bo:[.11,.05,.25],o:[.11,-.16,.017],d:[[.44,.57,.085,'tri'],[.82,.86,.035,'arr']],an:[[.7,.8,.065,'tri']],pv:[.53,.05],pt:[.24,.5,.11,.028,.35]},
  bacalhau:{f:P,h:.235,ped:.22,bt:.53,top:[.34,.7,.07,1],bot:[.32,.62,.07,.95],r:['reta',.13,.095],bo:[.1,.2,.15],o:[.115,-.22,.021],d:[[.28,.43,.095,'arr',,.5],[.45,.67,.08,'arr',,.5],[.7,.88,.065,'arr',,.5]],an:[[.46,.67,.075,'arr'],[.7,.88,.06,'arr']],pv:[.23,.07],pt:[.26,0,.12,.032,.15],x:[['big',[.06,.85,.012,.05]]]},
  merluza:{f:P,h:.18,ped:.27,bt:.5,top:[.28,.78,.08,1],r:['reta',.12,.075],bri:1,bo:[.14,.05,.25],o:[.13,-.2,.02],d:[[.28,.38,.085,'tri'],[.42,.93,.055,'con']],an:[[.44,.93,.05,'con']],pv:[.25,.05],pt:[.27,0,.13,.024,.12]},
  lapa:{f:P,h:.52,ped:.2,bt:.46,top:[.42,.5,.15,.95],bot:[.46,.42,.13,.85],r:['reta',.16,.095],gp:0,bo:[.06,.1,.1],o:[.14,-.3,.02],d:[[.78,.92,.08,'arr']],an:[[.8,.92,.07,'arr']],pt:[.25,.45,.13,.085,.3,,'leq']},
  trombeta:{f:P,h:.075,bt:.5,top:[.36,.5,.35,1.2,.42],r:['ponta',.08,.045],gp:.27,bo:[.03,-.3,.5],o:[.2,-.25,.013],d:[[.84,.95,.06,'tri',,.3]],an:[[.84,.95,.06,'tri',,.3]],pv:[.62,.02],pt:[.29,0,.05,.02,.1]},
  mahi:{f:P,h:.255,ped:.18,bt:.46,top:[.12,.42,.07,.72],bot:[.26,.62,.07,.8],r:['fundo',.19,.18],bo:[.09,.32,.05],o:[.1,.02,.018],d:[[.05,.96,.085,'fr',,.35]],an:[[.5,.96,.04,'fr',,.3]],pv:[.24,.08],pt:[.2,.22,.13,.028,.3,,'asa']},
  remora:{f:P,h:.12,ped:.3,bt:.55,top:[.24,.95,.1,1.1],bot:[.3,.8,.1,1.1],r:['reta',.13,.085],bo:[.07,-.1,.3],o:[.12,-.1,.015],d:[[.6,.93,.055,'foi']],an:[[.58,.93,.055,'foi']],pv:[.27,.04],pt:[.23,-.1,.12,.026,.0]},
  chatao:{f:P,h:.135,ped:.4,bt:.42,top:[.24,.95,.12,1.1],bot:[.26,.8,.1,1.1],r:['reta',.14,.08],gp:.26,bo:[.12,.12,.05],o:[.13,-.75,.018],d:[[.3,.46,.07,'esp'],[.5,.9,.055,'bai']],an:[[.5,.9,.045,'bai']],pv:[.28,.05],pt:[.28,.35,.11,.045,.2,,'leq']},
  lobo:{f:P,h:.22,ped:.16,bt:.5,top:[.16,.45,.06,.95],r:['red',.07,.05],bo:[.1,.18,.05],o:[.085,-.42,.015],d:[[.13,1,.065,'bai',,.25]],an:[[.44,1,.045,'bai',,.25]],pt:[.2,.4,.16,.085,.35,,'leq'],x:[['den',.01,.07,.018,3]]},
  gelo:{f:P,h:.17,ped:.25,bt:.45,top:[.24,1.1,.09,1],bot:[.28,.7,.09,1.05],r:['reta',.13,.085],bo:[.2,.05,.05],o:[.2,-.42,.021],d:[[.33,.46,.11,'arr'],[.48,.93,.07,'bai']],an:[[.5,.93,.055,'bai']],pv:[.27,.12],pt:[.33,.2,.13,.05,.25,,'leq']},
  aranha:{f:P,h:.17,ped:.29,bt:.56,top:[.2,.6,.09,1.1],bot:[.3,.65,.09,1],r:['reta',.12,.08],bo:[.08,-.2,1],o:[.07,-.6,.018],d:[[.2,.27,.075,'esp',4],[.3,.94,.045,'bai']],an:[[.32,.94,.045,'bai']],pv:[.17,.04],pt:[.24,.1,.11,.045,.2,,'leq']},
  galosj:{f:P,h:.58,ped:.11,bt:.52,top:[.5,.8,.09,.65],bot:[.52,.72,.09,.65],r:['red',.16,.08],bo:[.13,-.02,.95],o:[.2,-.42,.027],d:[[.3,.56,.17,'esp'],[.58,.94,.07,'bai']],an:[[.6,.94,.07,'bai']],pv:[.36,.14],pt:[.36,.15,.07,.03,.1]},
  salmonete:{f:P,h:.22,ped:.37,bt:.4,top:[.28,.5,.1,1],bot:[.36,.9,.1,1.05],r:['fundo',.18,.12],bo:[.06,.35,.1],o:[.13,-.4,.022],d:[[.3,.46,.09,'fr',,.4],[.6,.72,.065,'tri']],an:[[.62,.73,.06,'tri']],pv:[.3,.08],pt:[.28,.25,.13,.03,.3],x:[['big',[.05,.85,-.01,.09],[.075,.9,-.075,.075]]]},
  baleia:{f:P,h:.17,ped:.2,bt:.55,cs:[-.1,.35],top:[.3,.6,.12,1],bot:[.32,.6,.12,1],r:['nada',.1,.05],on:[.022,.55,.35,1.6],cv:-.03,gp:0,bo:[.2,.02,.2],o:[.21,.08,.011],d:[[.68,.75,.03,'foi']],an:[],pt:[.3,.72,.14,.025,.7,,'lam'],x:[['cau',.17,1,0]]}
 };
 // Bichos sem perfil de peixe. No molde de camadas, cada espécie pode trocar cm inteiro ou só as cores
 const listra=(n,c1,c2)=>(T,c)=>(u,v)=>{const k=Math.floor((u*n+v*.0)%2)?c[c1]:c[c2];return v>.6?mx(k,INK,.15):k},
 // concha em leque: nervuras que saem da dobradiça em (0,y0)
 leque=(y0,n,cr)=>(T,c)=>(u,v,X,Y)=>{const x=(X+.5-T.ox)/T.L,y=(Y+.5-T.oy)/T.L-y0,g=Math.atan2(x,-y),r=Math.hypot(x,y),f=g/2.1*(T.L<34?Math.min(n,9):n)+50.5,z=f-Math.floor(f),fx=Math.floor(r*(T.L<34?5:8)+.3);let k=z<.4?c[cr[1]]:c[cr[0]];if(fx%2)k=mx(k,c[cr[2]],.45);return z>.36&&z<.52?mx(k,INK,.2):r>.8?mx(k,BR,.2):k};
 Object.assign(MO,{
  raia:{f:chata,cs:[-.3,.98],dz:[.5,.012,.42,.1,.3,.22,.2,.33,.12,.36,.04,.31,-.04,.18,-.1,.07],ra:[.46,.016,.02],pe:[-.01,.09,.07,.05],o:[.34,.045,.016]},
  manta:{f:chata,cs:[-.98,.99],sq:.62,bate:.09,fecha:.12,dz:[.3,.1,.27,.16,.16,.34,.02,.5,-.06,.56,-.06,.56,-.04,.42,-.1,.24,-.18,.11,-.22,.03],ra:[.26,.01,.02],o:[.25,.1,.014],at:[[1,.27,-.07,.36,-.085,.42,-.05,.4,-.03,.3,-.03],[1,.27,.07,.36,.085,.42,.05,.4,.03,.3,.03]]},
  viola:{f:chata,cs:[-.4,.95],sq:.72,dz:[.5,.008,.42,.04,.3,.12,.2,.165,.13,.175,.07,.14,.03,.08,-.02,.055],ra:[.46,.042,0,.012],pe:[-.01,.08,.075,.04],o:[.31,.035,.015],fr:[[3,-.16,-.02,-.2,-.1,-.27,-.12,-.25,-.02],[3,-.3,-.012,-.34,-.08,-.4,-.095,-.385,-.01],[3,-.42,-.01,-.47,-.055,-.52,-.06,-.5,.0,-.5,.05,-.45,.02]]},
  anjomar:{f:chata,cs:[-.4,.95],sq:.74,dz:[.48,.06,.47,.1,.41,.12,.375,.085,.375,.085,.34,.22,.2,.345,.11,.35,.11,.35,.14,.2,.08,.115,.03,.1,-.02,.19,-.1,.225,-.1,.225,-.08,.1,-.13,.06],ra:[.34,.045,0,.012],o:[.41,.04,.015],fr:[[3,-.24,-.02,-.27,-.08,-.33,-.095,-.31,-.02],[3,-.34,-.012,-.37,-.065,-.42,-.075,-.4,-.01],[3,-.42,-.015,-.48,-.065,-.5,-.055,-.475,0,-.52,.075,-.44,.02]]},
  cavalo:{f:cavalo},
  lula:{f:lula,cs:[-.35,.45],ma:[.52,.08,.55],na:[.3,.13,'losango'],br:[.19,.024],te:.34},
  choco:{f:lula,cs:[-.35,.55],ma:[.58,.15,.75],po:.5,na:[.57,.115,'saia'],br:[.27,.04],te:0,ca:.12,ol:.034,ab:.1,oo:{fenda:1}},
  polvo:{f:polvo,cs:[-.4,.5],br:[.42,.038]},
  argonauta:{f:argonauta},vampira:{f:vampira,cs:[-.4,.5]},
  camarao:{f:lateral,cs:[-.35,.4],eixo:[.18,-.1,0,-.13,-.16,-.12,-.29,-.03,-.35,.1,-.34,.2],gr:[.075,.035],cm:.62,hc:.28,lq:.12,ro:.13,pl:.15,pg:.01,ol:.022,an:[[0,[.14,-.08,.3,.02,.32,.22],3],[0,[.1,-.14,-.1,-.24,-.4,-.22],3],[0,[.12,-.02,.2,.05],3]]},
  lagosta:{f:lateral,cs:[-.35,.45],eixo:[.16,-.03,-.02,-.05,-.17,-.02,-.3,.04,-.38,.12],gr:[.105,.06],cm:.64,hc:.32,lq:.14,pl:.17,pg:.016,ch:4,ol:.022,oy:.6,an:[[.017,[.1,-.1,.06,-.28,-.12,-.38,-.4,-.36],3],[.014,[.13,-.07,.2,-.22,.18,-.36,.04,-.46],3],[0,[.12,-.02,.26,-.06],3]]},
  homaro:{f:homaro,cs:[-.55,.6]},
  caranguejo:{f:caranguejo,cs:[-.35,.5],cp:[0,-.13,.1,-.135,.2,-.11,.26,-.03,.22,.05,.13,.11,0,.13],pe:[4,.24,.022,''],ga:[.22,.22,.33,-.1,-1.75],ol:[.06,-.15,.04]},
  isopode:{f:isopode,cs:[-.4,.45]},
  leque:{f:camadas,cm:[['f',[-.16,.36,-.3,.32,-.47,.06,-.4,-.22,-.2,-.4,0,-.44,.2,-.4,.4,-.22,.47,.06,.3,.32,.16,.36],4,{g:[0,.36,.05,.05],b:0}],['f',[-.17,.3,-.2,.4,-.2,.4,.2,.4,.2,.4,.17,.3],1,{b:.3}],['f',[-.1,.4,-.28,.28,-.46,.04,-.42,-.18,-.24,-.35,0,-.4,.24,-.35,.42,-.18,.46,.04,.28,.28,.1,.4],leque(.42,13,[1,0,2]),{g:[0,.36,-.03,-.03]}]],bc:[.3,0]},
  mexilhao:{f:camadas,cm:[['t',[-.36,.13,-.44,.2,-.5,.18],3,{r:[.012,.006],b:0,m:[0,.015]}],['t',[-.36,.13,-.4,.24,-.47,.29],3,{r:[.012,.006],b:0,m:[0,-.015]}],['f',[-.42,.14,-.2,-.06,.1,-.2,.36,-.2,.48,-.06,.46,.08,.3,.17,0,.19,-.3,.2],2,{g:[-.42,.14,.03,.05],b:0}],['f',[-.42,.14,-.1,.02,.2,-.04,.46,.0,.44,.09,.2,.15,-.1,.18],4,{b:0}],['f',[-.43,.13,-.34,.02,-.12,-.13,.12,-.22,.34,-.2,.46,-.08,.44,.03,.26,.11,-.02,.155,-.28,.17],(T,c)=>(u,v,X,Y)=>{const x=(X+.5-T.ox)/T.L+.43,y=(Y+.5-T.oy)/T.L-.13,r=Math.hypot(x,y*1.6),k=Math.floor(r*13)%2?c[1]:mx(c[1],c[0],.55);return v<-.5?mx(k,c[0],.7):v>.55?mx(k,c[5]||c[2],.4):k},{g:[-.42,.14,-.02,-.03]}]],bc:[.4,.05]}
 });
 // placas do casco da tartaruga: uma fila no meio e uma de cada lado
 const placas=(n,cl)=>(T,c)=>(u,v,X,Y,hp,bp)=>{const f=u*n+(v<-.35||v>.32?.5:0),d=Math.abs(f-Math.round(f))*bp/n,e=Math.min(d,Math.abs(v+.35)*hp,Math.abs(v-.32)*hp);let k=v<-.35?c[0]:v>.62?mx(c[1],INK,.18):c[1];if(cl!=null&&(Math.floor(u*n*5+Math.sin(v*9)*.8)%3==0))k=mx(k,c[cl],.75);return e<.62?mx(c[0],INK,.3):k},
 duas=(v0,a,b)=>(T,c)=>(u,v)=>v<v0?(v<-.75?mx(c[a],BR,.12):c[a]):v>.8?mx(c[b],INK,.14):c[b],
 pontaAsa=(a,b,f)=>(T,c)=>(u,v)=>f(u,v)?c[b]:v>.5?mx(c[a],INK,.12):c[a];
 Object.assign(MO,{
  ostra:{f:camadas,cm:[['t',[-.5,.12,-.2,.3,.1,.26,.5,.38],3,{r:[.07,.05]}],['f',[-.36,.18,-.42,.05,-.3,-.1,-.12,-.16,.02,-.27,.2,-.25,.3,-.13,.42,-.06,.4,.1,.28,.16,.18,.29,-.02,.26,-.2,.3],2,{b:0}],['f',[-.35,.14,-.38,.03,-.26,-.09,-.1,-.13,.03,-.23,.19,-.21,.27,-.1,.38,-.03,.34,.09,.22,.12,.12,.23,-.05,.2,-.2,.24],(T,c)=>(u,v,X,Y)=>{const x=(X+.5-T.ox)/T.L+.3,y=(Y+.5-T.oy)/T.L-.12,r=Math.hypot(x,y*1.25)+(ruido(x*9+5,y*9+5)-.5)*.1,k=Math.floor(r*11)%2;return ruido(x*14+20,y*14)>.72?c[4]:k?c[1]:c[0]},{g:[-.34,.14,-.035,-.035]}]],bc:[.3,.1]},
  buzio:{f:camadas,cm:[['t',[.3,.14,.4+.0,.2,.46,.16],5,{r:[.05,.03],m:[.02,0]}],['f',[-.5,-.06,-.38,-.1,-.3,-.18,-.22,-.17,-.16,-.27,-.06,-.25,.02,-.33,.12,-.27,.26,-.24,.36,-.1,.46,-.02,.34,.06,.3,.2,.1,.3,-.12,.24,-.24,.1,-.38,.02],(T,c)=>(u,v,X,Y)=>{const k=ruido(u*9,v*3+3)>.62?c[4]:c[1],f=(u*8+v*.7)%1;return f<.14?mx(k,INK,.22):v<-.55?mx(k,BR,.25):k}],['f',[-.2,.12,-.02,.0,.2,-.04,.4,-.06,.47,-.02,.4,.1,.36,.26,.2,.36,-.04,.34,-.16,.24],3,{g:[0,.1,.02,.02]}],['f',[-.1,.15,.04,.05,.24,.01,.34,.02,.2,.12,.12,.22,.0,.24],2,{b:.2}]],bc:[.4,.02],ol:[[.42,.1,.018,'#f4e8a0'],[.46,.19,.018,'#f4e8a0']]},
  abalone:{f:camadas,cm:[['f',[-.46,.1,-.5,-.02,-.36,-.24,-.05,-.36,.25,-.3,.46,-.1,.48,.1,.3,.3,.02,.36,-.28,.28],(T,c)=>(u,v,X,Y)=>(X*2+Y)%5<2?c[4]:c[3],{m:[.012,.008],b:0}],['f',[-.42,.06,-.42,-.08,-.3,-.23,-.05,-.31,.22,-.26,.4,-.1,.42,.06,.26,.23,.02,.29,-.24,.22],(T,c)=>(u,v,X,Y)=>{const x=(X+.5-T.ox)/T.L+.24,y=(Y+.5-T.oy)/T.L-.02,r=Math.hypot(x,y),g=Math.atan2(y,x),k=Math.sin((r*7-g*.5)*TA)>.1?c[1]:c[0],w=Math.sin(g*22+r*26)>.55;return w?mx(k,c[2],.6):v<-.7?mx(k,BR,.2):k}],['l',[-.24,.02,-.2,-.02,-.25,-.07,-.33,-.03,-.32,.08,-.2,.13,-.06,.1],0,{e:.4}],['p',[.33,.02,.24,.1,.14,.155,.03,.18,-.08,.18],'#1c1418'],['p',[.34,.02,.25,.1,.15,.155,.04,.18,-.07,.18],'#1c1418',{min:30}]],bc:[.4,.1]},
  tridacna:{f:camadas,cm:[['f',[-.47,.02,-.42,-.2,-.31,-.12,-.22,-.31,-.11,-.18,0,-.35,.11,-.18,.22,-.31,.31,-.12,.42,-.2,.47,.02],1,{m:[0,.012],b:0,ra:15}],['f',[-.46,.06,-.44,-.1,-.32,-.03,-.22,-.21,-.11,-.09,0,-.25,.11,-.09,.22,-.21,.32,-.03,.44,-.1,.46,.06,.2,.16,-.2,.16],(T,c)=>(u,v,X,Y)=>(X*3+Y*5)%11<2?c[5]:v<-.35?c[4]:v>.3?c[3]:mx(c[3],c[4],.5)],['f',[-.47,.02,-.4,.12,-.33,.04,-.22,.18,-.11,.05,0,.2,.11,.05,.22,.18,.33,.04,.4,.12,.47,.02,.42,.24,.22,.4,-.22,.4,-.42,.24],(T,c)=>(u,v,X,Y)=>{const f=Math.abs(((u*4.2+.4)%1)-.5)*2;return f<.22?mx(c[0],INK,.12):v>-.2&&Math.floor(v*4+9)%2==0?mx(c[1],c[0],.6):c[f>.75?2:1]},{m:[0,-.012]}]],bc:[0,.02]},
  foca:{f:camadas,cs:[-.25,.5],cm:[['f',[-.36,.0,-.5,-.07,-.52,0,-.46,.05,-.52,.12,-.47,.16,-.34,.09],3,{g:[-.36,.04,.12,.05],b:0}],['f',[.49,-.1,.47,-.17,.38,-.24,.28,-.23,.2,-.18,.06,-.17,-.14,-.16,-.31,-.06,-.42,.03,-.4,.1,-.25,.15,-.02,.18,.18,.16,.31,.07,.42,-.01,.49,-.05],'P'],['f',[.17,.06,.2,.16,.13,.25,.06,.23,.07,.08],3,{g:[.14,.06,.16,0]}],['p',[.475,-.12,.49,-.12],'#14181c'],['l',[.44,-.07,.5,-.03],2,{e:0,reto:1}],['l',[.43,-.06,.47,-.01],2,{e:0,reto:1}],['l',[.45,-.075,.4,-.065],0,{e:.5,reto:1,min:26}]],ol:[[.385,-.155,.026,'#2c2018']],bc:[.47,-.06]},
  elefante:{f:camadas,cs:[-.2,.55],cm:[['f',[-.38,.06,-.5,.0,-.52,.07,-.46,.1,-.52,.17,-.46,.2,-.34,.14],3,{g:[-.38,.1,.12,.05],b:0}],['f',[.38,-.35,.45,-.31,.5,-.2,.5,-.1,.45,-.07,.41,-.12,.4,-.14,.38,-.06,.37,.08,.3,.2,.1,.23,-.15,.22,-.36,.17,-.42,.1,-.25,-.02,-.05,-.1,.1,-.2,.2,-.31,.29,-.36],'P'],['f',[.2,.1,.27,.2,.2,.27,.1,.26,.11,.12],3,{g:[.18,.1,.12,0]}],['l',[.46,-.29,.45,-.24],0,{e:.35,reto:1}],['l',[.485,-.2,.44,-.18],0,{e:.35,reto:1}],['l',[.4,-.12,.34,-.13],0,{e:.55,reto:1}],['l',[.27,-.1,.36,-.04],0,{e:.25}],['l',[.22,-.02,.34,.05],0,{e:.25}]],ol:[[.375,-.27,.02,'#2c1c14']],bc:[.42,-.12]},
  leopardo:{f:camadas,cs:[-.12,.35],cm:[['f',[-.4,.0,-.52,-.08,-.53,-.01,-.48,.02,-.53,.09,-.48,.11,-.38,.05],3,{g:[-.4,.02,.15,.05],b:0}],['f',[.5,-.02,.46,-.09,.36,-.12,.26,-.1,.18,-.1,.02,-.14,-.16,-.12,-.32,-.05,-.44,.0,-.42,.05,-.26,.09,-.06,.13,.12,.12,.22,.08,.3,.06,.42,.05,.49,.03],'P'],['f',[.16,.05,.12,.16,.02,.28,-.02,.26,.0,.16,.06,.05],3,{g:[.12,.05,.16,0]}],['l',[.49,.0,.42,.015,.36,.01,.33,-.02],0,{e:.6}],['p',[.49,-.04],'#14181c']],ol:[[.385,-.055,.018,'#2c2018']],bc:[.48,.01]},
  leaomar:{f:camadas,cs:[-.3,.6],cm:[['f',[-.34,.1,-.46,.16,-.52,.26,-.42,.28,-.28,.22],3,{g:[-.34,.16,.05,.03],b:0}],['f',[.33,.0,.42,.14,.5,.26,.42,.28,.3,.22,.24,.08],3,{b:0}],['f',[.48,-.33,.46,-.39,.38,-.44,.29,-.42,.2,-.32,.06,-.17,-.12,-.07,-.32,.03,-.42,.14,-.36,.22,-.18,.24,.04,.21,.22,.17,.33,.06,.36,-.08,.38,-.22,.46,-.27],'P'],['f',[.37,-.4,.28,-.4,.19,-.29,.08,-.15,.1,.02,.2,.1,.31,.04,.34,-.1,.35,-.24,.4,-.3],4,{b:.12}],['f',[.2,.04,.24,.16,.36,.27,.24,.29,.13,.25,.09,.08],3,{g:[.16,.06,.07,.02]}],['l',[.46,-.29,.4,-.3],0,{e:.5,reto:1}],['l',[.44,-.28,.5,-.24],2,{e:0,reto:1}],['p',[.47,-.345],'#14100c'],['t',[.29,-.33,.255,-.31],3,{r:[.012,.008]}]],ol:[[.385,-.36,.02,'#2c1c14']],bc:[.45,-.29]},
  leaofino:{f:camadas,cs:[-.3,.6],cm:[['f',[-.3,.1,-.42,.14,-.52,.24,-.44,.27,-.26,.2],3,{g:[-.32,.14,.05,.03],b:0}],['f',[.24,.02,.36,.14,.44,.25,.36,.27,.22,.2,.17,.08],3,{b:0}],['f',[.44,-.47,.4,-.51,.32,-.49,.27,-.5,.22,-.43,.18,-.28,.09,-.12,-.08,-.04,-.28,.04,-.38,.13,-.3,.2,-.12,.21,.06,.19,.2,.14,.28,.0,.3,-.18,.3,-.32,.36,-.4,.43,-.43],'P'],['f',[.14,.06,.18,.18,.28,.27,.17,.29,.07,.25,.04,.1],3,{g:[.1,.08,.07,.02]}],['l',[.42,-.445,.36,-.43],0,{e:.5,reto:1}],['l',[.41,-.43,.47,-.41],2,{e:0,reto:1}],['p',[.43,-.475],'#0c0a08'],['t',[.255,-.41,.225,-.385],3,{r:[.012,.008]}]],ol:[[.325,-.445,.019,'#2c1c14']],bc:[.41,-.45]},
  morsa:{f:camadas,cs:[-.3,.55],cm:[['f',[-.38,.1,-.5,.06,-.53,.14,-.46,.16,-.51,.24,-.44,.26,-.32,.2],3,{g:[-.38,.14,.1,.04],b:0}],['f',[.45,-.24,.43,-.31,.36,-.37,.26,-.37,.17,-.3,.04,-.24,-.14,-.18,-.3,-.05,-.4,.08,-.38,.18,-.2,.23,.04,.24,.22,.2,.34,.1,.38,-.04,.45,-.13],'P'],['f',[.18,.1,.26,.22,.18,.29,.07,.28,.07,.13],3,{g:[.15,.1,.1,0]}],['t',[.41,-.13,.415,.0,.39,.13],5,{r:[.02,.009],b:.5}],['t',[.36,-.12,.355,.0,.33,.12],5,{r:[.02,.009],b:.5}],['o',[.41,-.19,.065,.055],4,{b:.3}],['l',[.42,-.18,.49,-.13],2,{e:.1,reto:1}],['l',[.4,-.17,.45,-.1],2,{e:.1,reto:1}],['l',[.38,-.17,.38,-.11],2,{e:.1,reto:1}],['p',[.44,-.24],'#241410'],['l',[.2,-.2,.3,-.12],0,{e:.2}],['l',[.12,-.12,.24,-.02],0,{e:.2}]],ol:[[.345,-.28,.018,'#5c1c14']],bc:[.42,-.12]},
  tartaruga:{f:camadas,cs:[-.3,.4],cm:[['f',[.16,-.04,.26,-.12,.34,-.28,.42,-.36,.3,-.32,.16,-.2,.08,-.08],3,{g:[.14,-.05,-.18,0],b:0}],['f',[-.26,.03,-.4,.1,-.5,.2,-.4,.2,-.22,.1],3,{g:[-.26,.05,.12,0],b:0}],['f',[-.4,.06,-.2,.14,.06,.15,.24,.08,.24,.0,-.3,.0],2,{b:0}],['f',[.2,-.02,.27,-.09,.36,-.13,.45,-.09,.49,-.01,.46,.045,.36,.06,.24,.06],3,{p:[['rd',2,.05,.012]]}],['f',[.27,-.02,.19,-.13,.04,-.21,-.14,-.22,-.31,-.13,-.42,.0,-.46,.07,-.3,.1,-.08,.125,.14,.1,.26,.05],placas(5)],['f',[.2,.03,.15,.14,.03,.27,-.08,.4,.02,.38,.16,.28,.27,.14,.28,.05],3,{g:[.22,.05,.2,0],p:[['rd',2,.07,.012]]}],['l',[.48,.01,.4,.02],0,{e:.5,reto:1}]],ol:[[.4,-.045,.02,'#1c1c18']],bc:[.47,.02]},
  couro:{f:camadas,cs:[-.5,.6],cm:[['f',[.14,-.06,.24,-.2,.3,-.38,.36,-.5,.22,-.42,.1,-.24,.04,-.1],3,{g:[.12,-.06,-.16,0],b:0}],['f',[-.3,.03,-.42,.12,-.48,.2,-.38,.19,-.24,.1],3,{g:[-.28,.05,.12,0],b:0}],['f',[.2,-.02,.28,-.1,.38,-.13,.47,-.07,.49,.02,.42,.07,.32,.08,.22,.08],1,{p:[['pt',4,.05,.01]]}],['f',[.27,-.03,.16,-.15,-.02,-.2,-.2,-.15,-.38,-.04,-.52,.07,-.52,.07,-.34,.09,-.1,.14,.12,.13,.26,.06],'P'],['f',[.2,.03,.14,.16,.0,.32,-.14,.46,-.02,.45,.14,.34,.26,.18,.28,.05],3,{g:[.22,.05,.18,0]}],['l',[.48,.03,.42,.025,.39,.05],0,{e:.6}]],ol:[[.41,-.045,.018,'#e8e8e0']],bc:[.47,.03]},
  albatroz:{f:camadas,cs:[-.9,.6],cm:[['f',[.06,-.05,.12,-.2,.24,-.4,.4,-.6,.3,-.52,.14,-.34,.0,-.14],pontaAsa(1,3,(u,v)=>u<.38||v<-.55),{g:[.06,-.05,-.2,0],b:0}],['f',[-.26,-.01,-.42,-.05,-.44,.02,-.28,.05],pontaAsa(1,3,u=>u>.72),{b:0}],['t',[-.2,.06,-.34,.08],5,{r:[.02,.02],b:0}],['f',[.27,-.06,.18,-.09,.0,-.1,-.2,-.05,-.34,.0,-.2,.06,.0,.1,.16,.07,.27,.0],1],['t',[.36,-.05,.47,-.045,.5,-.01],4,{r:[.022,.014],b:0}],['o',[.3,-.055,.075,.06],1,{b:0}],['f',[.12,-.04,.02,-.14,-.12,-.32,-.34,-.52,-.3,-.42,-.18,-.24,-.12,-.04,.0,.02],pontaAsa(1,3,(u,v)=>u>.62||v>.35),{g:[.06,-.02,.22,0]}],['l',[.38,-.04,.48,-.03],4,{e:.4,reto:1}]],ol:[[.325,-.07,.016,'#1c1c1c']],bc:[.48,-.02]},
  atoba:{f:camadas,cs:[-.2,.1],cm:[['f',[.06,-.04,.12,-.2,.2,-.36,.3,-.52,.2,-.44,.08,-.28,-.02,-.1],0,{g:[.06,-.05,-.22,0],b:0}],['f',[-.24,-.02,-.42,-.04,-.52,.02,-.36,.03,-.24,.05],0,{b:0}],['t',[-.12,.09,-.26,.08],4,{r:[.022,.018],b:0}],['f',[.26,-.08,.16,-.1,.0,-.1,-.2,-.05,-.32,.0,-.2,.06,.0,.11,.14,.09,.26,.0],(T,c)=>(u,v)=>u<.3?c[0]:v>-.05?c[2]:c[0]],['f',[.32,-.09,.42,-.075,.52,-.035,.42,-.02,.32,-.01],4,{b:0}],['o',[.27,-.05,.085,.06],0,{b:0}],['f',[.12,-.05,.02,-.14,-.1,-.3,-.26,-.46,-.26,-.36,-.18,-.2,-.12,-.04,.0,.0],1,{g:[.06,-.02,.24,0]}],['l',[.38,-.045,.5,-.03],4,{e:.35,reto:1}]],ol:[[.32,-.065,.015,'#f0f0e0']],bc:[.5,-.03]},
  pinguim:{f:camadas,cs:[-.1,.0],cm:[['f',[-.36,-.02,-.5,-.02,-.48,.05,-.34,.05],0,{b:0}],['t',[-.32,.05,-.44,.1],5,{r:[.025,.03],b:0,m:[0,.01]}],['f',[.2,-.11,.02,-.17,-.2,-.13,-.38,-.02,-.38,.05,-.2,.12,.02,.15,.18,.12,.28,.02],(T,c)=>(u,v)=>u<.17?c[0]:v<-.12?c[0]:Math.abs(u-.27-.05*v)<.045||(v>-.02&&v<.16&&u>.27&&u<.85)?c[0]:c[1]],['f',[.16,-.1,.24,-.16,.34,-.16,.41,-.1,.41,-.03,.32,.05,.2,.08,.14,.02],0,{b:.2}],['t',[.36,-.12,.28,-.13,.22,-.05,.3,.035,.34,.02],1,{r:[.016,.016],b:0}],['f',[.39,-.09,.5,-.05,.49,-.025,.39,-.02],4,{b:0}],['f',[.08,-.02,.04,.1,-.08,.26,-.16,.32,-.14,.22,-.08,.06,-.04,-.04],0,{g:[.04,0,.24,0]}]],ol:[[.35,-.08,.018,'#e8c8b8']],bc:[.49,-.035]},
  lua:{f:camadas,cs:[-.35,.4],cm:[['f',[-.04,-.28,-.12,-.44,-.24,-.6,-.29,-.6,-.27,-.42,-.22,-.22],3,{g:[-.12,-.3,.0,.08],b:0,ra:9}],['f',[-.04,.28,-.12,.44,-.24,.6,-.29,.6,-.27,.42,-.22,.22],3,{g:[-.12,.3,.0,-.08],b:0,ra:9}],['f',[-.22,-.27,-.32,-.2,-.33,-.12,-.375,-.06,-.34,.0,-.375,.06,-.33,.12,-.32,.2,-.22,.27],3,{b:0,m:[.012,0]}],['f',[.46,.0,.44,-.05,.36,-.18,.22,-.29,.02,-.34,-.16,-.3,-.26,-.18,-.285,0,-.26,.18,-.16,.3,.02,.34,.22,.29,.36,.18,.44,.05],'P'],['f',[.1,-.02,-.02,-.07,-.05,-.01,.0,.05,.1,.05],3,{g:[.1,.02,.15,0]}],['p',[.45,.0,.44,.0,.43,.005],'#1c2830'],['l',[.2,-.06,.18,.0,.2,.06],0,{e:.2}]],ol:[[.3,-.07,.03,'#e8e8d8']],bc:[.45,0]}
 });
 Object.assign(MO,{
  gobio:{f:P,h:.195,ped:.55,bt:.48,top:[.2,.46,.13,1.1],bot:[.24,.6,.13,1.05],r:['red',.17,.09],bo:[.08,.06,.2],o:[.11,-.62,.024],d:[[.28,.44,.085,'esp'],[.47,.86,.08,'arr']],an:[[.55,.86,.06,'arr']],pv:[.27,.045,,.08,'arr'],pt:[.25,.1,.14,.055,.15,,'leq']},
  namorado:{f:P,h:.235,ped:.38,bt:.5,top:[.27,.55,.1,1.05],bot:[.3,.66,.1,1.05],r:['reta',.14,.095],bo:[.09,.14,.2],o:[.115,-.45,.021],d:[[.25,.36,.05,'esp'],[.35,.94,.065,'bai']],an:[[.44,.92,.05,'bai']],pv:[.24,.08],pt:[.25,.15,.14,.045,.2,,'leq']},
  snoek:{f:P,h:.125,ped:.26,bt:.5,top:[.36,.85,.1,1.2],r:['fundo',.14,.105],bri:1,gp:.2,bo:[.11,.05,.15],o:[.115,-.2,.018],d:[[.2,.67,.05,'esp',,.2],[.69,.78,.055,'tri']],an:[[.7,.79,.05,'tri']],pv:[.23,.02],pt:[.21,.05,.08,.02,.2],x:[['pin',.8,.97,5,3],['den',.01,.09,.012,2]]},
  barracuda:{f:P,h:.14,ped:.5,bt:.5,top:[.4,.9,.12,1.1],r:['fundo',.16,.115],bri:1,gp:.27,bo:[.17,.12,.0],o:[.17,-.2,.019],d:[[.4,.48,.06,'fr'],[.67,.77,.06,'tri']],an:[[.68,.77,.055,'tri']],pv:[.36,.035],pt:[.29,.15,.09,.022,.2],x:[['den',.02,.14,.012,2]]},
  sargo:{f:P,h:.44,ped:.23,bt:.46,top:[.36,.66,.09,.9],bot:[.38,.8,.09,1.05],r:['fundo',.19,.16],bri:1,bo:[.06,.12,.1],o:[.145,-.24,.026],d:[[.27,.6,.08,'esp'],[.58,.88,.05,'arr']],an:[[.6,.86,.055,'arr']],pv:[.34,.09],pt:[.3,.2,.22,.034,.3]}
 });
 MO.golfinho={...MO.baleia,h:.2,bk:.1,top:[.33,.33,.09,1],bot:[.38,.62,.09,1],cs:[-.2,.45],r:['nada',.09,.05],on:[.025,.55,.4,1.6],cv:-.03,bo:[.06,.2,.1],o:[.11,.05,.013],d:[[.42,.57,.1,'foi',0,.5]],pt:[.26,.7,.13,.034,.6,0,'lam'],x:[['for',.04,.22,[-.05,-.028,.01,-.022,.09,-.014,.108,.002,.095,.016,.03,.022,-.05,.03],0],['cau',.155,1,0]]};
 // tartarugas: cab é o tamanho da cabeça, casco os pontos da carapaça, n as placas, bico e serra o que muda na tartaruga-de-pente
 MO.tartaruga={...MO.tartaruga,cm:null,f:(T,a)=>{const k=a.cab||1,X=x=>.24+(x-.24)*k,Y=y=>-.035+(y+.035)*k,cb=a.bico?[.2,-.02,.27,-.08,.35,-.115,.42,-.09,.5,-.02,.495,.03,.43,.045,.36,.055,.24,.05]:[.2,-.02,.27,-.09,.36,-.13,.45,-.09,.49,-.01,.46,.045,.36,.06,.24,.06],H=cb.map((v,i)=>i&1?Y(v):X(v)),rd=a.pele||[.05,.012],cm=[
   ['f',[.16,-.04,.26,-.12,.34,-.28,.42,-.36,.3,-.32,.16,-.2,.08,-.08],3,{g:[.14,-.05,-.18,0],b:0}],['f',[-.26,.03,-.4,.1,-.5,.2,-.4,.2,-.22,.1],3,{g:[-.26,.05,.12,0],b:0}],
   ['f',[-.4,.06,-.2,.14,.06,.15,.24,.08,.24,.0,-.3,.0],2,{b:0}],['f',H,3,{p:[['rd',2,...rd]]}],
   ['f',a.casco||[.27,-.02,.19,-.13,.04,-.21,-.14,-.22,-.31,-.13,-.42,.0,-.46,.07,-.3,.1,-.08,.125,.14,.1,.26,.05],placas(a.n||5,a.risco),{reto:0}],
   ['f',[.2,.03,.15,.14,.03,.27,-.08,.4,.02,.38,.16,.28,.27,.14,.28,.05],3,{g:[.22,.05,.2,0],p:[['rd',2,rd[0]*1.4,rd[1]]]}],['l',[X(a.bico?.49:.48),Y(.012),X(.4),Y(.02)],0,{e:.5,reto:1}]];
  camadas(T,{...a,cm,ol:[[X(.4),Y(-.045),.02,'#1c1c18']],bc:[X(.47),Y(.02)]})}};
 function quadros(a,L){const A={...MO[a.m]||MO.pargo,...a},TT=[0,1,2,3].map(q=>{const T=new Tela(L,q);A.f(T,A);T.B.outline(L<16?mx(A.c[0],INK,.65):INK);T.pos.forEach(f=>f());
   // linguado de olhos do lado esquerdo: visto de cima, com a cabeça para a direita, as costas ficam embaixo
   if(A.vira){const B=T.B,p=[];for(let y=B.h-1;y>=0;y--)for(let x=0;x<B.w;x++)p.push(B.p[y*B.w+x]);B.p=p;T.ny=B.h-1-T.ny;if(T.gl)T.gl[1]=B.h-1-T.gl[1]}
   return T});
  // o mesmo corte nos quatro quadros, senão o bicho treme
  let x0=1e9,x1=0,y0=1e9,y1=0;for(const{B}of TT)for(let y=0,i=0;y<B.h;y++)for(let x=0;x<B.w;x++,i++)if(B.p[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(!x1||x0<1||y0<1||x1>TT[0].B.w-2||y1>TT[0].B.h-2)f.cortes++;x0--;y0--;const w=x1-x0+2,h=y1-y0+2;return TT.map(T=>{const B=new Buf(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)B.p[y*w+x]=T.B.get(x+x0,y+y0);return{B,gl:T.gl&&[T.gl[0]-x0,T.gl[1]-y0],nx:clamp(T.nx-x0,1,w-2),ny:clamp(T.ny-y0,1,h-2)}})}
 const feito=new WeakMap(),f=(a,L,q)=>{L=Math.max(8,Math.round(L));let m=feito.get(a);if(!m||m.L!=L)feito.set(a,m={L,Q:quadros(a,L)});return m.Q[q&3]};
 f.moldes=Object.keys(MO);f.cortes=0;
 // para o peixe em 3D (peixe3d.js): as medidas do molde e um quadro só, reto, sem corte nem contorno. T.olhos guarda [x,y,raio] de cada olho
 f.MO=MO;f.um=(A,L)=>{const T=new Tela(L,0),o=T.olho;T.olhos=[];T.olho=function(x,y,r,...k){T.olhos.push([x,y,r]);return o.call(T,x,y,r,...k)};const F=A.f(T,A);T.pos.forEach(p=>p());return{T,F}};return f})();
