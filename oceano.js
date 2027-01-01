// Oceano: espectro de ondas -> FFT inversa (Tessendorf, 2001) em duas escalas, na CPU.
// Como a água existe na CPU, o casco flutua na MESMA onda que você vê.
// A FFT é cara. Por isso o mar só é calculado de tempos em tempos (pas), sempre um estado adiantado e em fatias, para nenhum quadro pesar.
// Entre um estado e o outro a água é interpolada, tanto na física (agua) quanto no desenho (mistura).
const GRAV=9.81;
// Onde o barco está no mundo, em metros. O barco fica sempre na origem do desenho e da física: quem anda é o mundo.
const OFF={x:0,z:0};
// Forma do espectro: JONSWAP (Hasselmann et al. 1973), escrito pela altura e pelo período de pico como na DNV-RP-C205 (3.5.5), que também dá o gama.
// Mar jovem e íngreme tem pico alto (gama 5); mar velho, que o vento já largou, fica achatado (gama 1)
const gamaJ=(Hs,Tp)=>{const q=Tp/Math.sqrt(Math.max(Hs,1e-4));return q<=3.6?5:q>=5?1:Math.exp(5.75-1.15*q)};
const jonswap=(w,Hs,Tp,g=gamaJ(Hs,Tp))=>{if(w<=0)return 0;const wp=2*Math.PI/Tp,q=wp/w,q4=q*q*q*q,s=w<=wp?.07:.09,e=(w-wp)/(s*wp);return .3125*Hs*Hs*q4/w*Math.exp(-1.25*q4)*(1-.287*Math.log(g))*Math.pow(g,Math.exp(-e*e/2))};
// Espalhamento em volta da direção do vento: sech² de Donelan et al. 1985 e, nas ondas curtas, Banner 1990. Estreito no pico, aberto nas curtas. x: frequência sobre a do pico
const abre=x=>x<.95?2.61*Math.pow(Math.max(x,.56),1.3):x<1.6?2.28*Math.pow(x,-1.3):Math.pow(10,.8393*Math.exp(-1.134*Math.log(x))-.4);
const ABRE=[0,1].map(j=>Float32Array.from({length:322},(_,i)=>{const b=abre(i/32);return j?Math.sqrt(b/(2*Math.tanh(b*Math.PI))):b}));
// Carta do raso: RN x RN quadrados de RP metros em volta do barco, presos ao mundo. Vale até RR metros. RM: em quantos metros a onda esquece o fundo que ficou para trás (ajuste do jogo)
const RN=64,RP=3,RR=84,RM=60;
// ---------- Ondas soltas ----------
// O que cai ou passa na água manda ondas que se somam ao mar: anel (baleia, gelo), esteira (navio), pacote (onda gigante), morro (água estufando ou afundando) e cava (o buraco que se abre debaixo do barco, ver QUEDA).
// A conta é uma só, escrita duas vezes: ONDA.soma (física, em oc.agua) e ONDA.glsl (imagem completa e leve). Mudou uma, mude a outra: testes/onda.js compara.
// Anel de um bicho de 30 t que cai: exagero de cinema, pedido para o jogo. H: altura da crista ao vale a 12 m. No mar de verdade seria perto de 0,2 m (estimado).
const ONDA=(()=>{
 const T=3.5,L=19,V=2.7,N=4,H={jogo:1.2,real:.2};
 // esteira: num navio, a crista da ponta da cunha de Kelvin faz 35,26 graus com o rumo e a cunha abre 19,47
 const CD=.81650,SD=.57735,CN=.33333,SN=.94281,U=L/T/CD;
 const v=new Float64Array(7);
 // soma as ondas de l no ponto x, z (metros a partir do barco). ex, ez: de onde o barco vê o zero das fontes. Devolve [y, ix, iz, vx, vy, vz]
 function soma(l,x,z,ex,ez,atr){v.fill(0);for(const o of l){const t=o.t-atr,qx=x-(o.x-ex-o.mx*atr),qz=z-(o.z-ez-o.mz*atr),r=Math.max(Math.sqrt(qx*qx+qz*qz),.01);let A=forca(o,t),s,th,dx,dz,nx,nz,lado=0;
   if(o.tipo==3){const e=A*Math.exp(-r*r/(o.r0*o.r0)),g=-2*e/(o.r0*o.r0);v[0]+=e;v[1]+=g*qx;v[2]+=g*qz;v[4]+=Math.exp(-r*r/(o.r0*o.r0))*o.va;if(o.pu){const u=r/o.r0,w=-o.va*o.pu*(1-Math.exp(-u*u))/(2*u)/r;v[3]+=qx*w;v[5]+=qz*w}continue}
   // cava: fundo chato, parede e a borda (be) levantada em volta. gi: giro da água na parede, em m/s.
   // pu: a água que falta num lugar foi para outro. Abrindo, ela sai para os lados; enchendo, volta e traz o que boia (conta da conservação do volume, com o fundo do movimento a r0/pu metros)
   if(o.tipo==4){const u=r/o.r0,u2=u*u,e=Math.exp(-u2*u2),q=(u-1.45)/.38,b=o.be*Math.exp(-q*q),f=b-e,g=A*(4*u2*u*e-2*q/.38*b)/o.r0/r,w=o.gi*u*Math.exp(1-u)*(1-Math.exp(-u2))/r,s=o.va*o.pu*.4431*Math.tanh(1.2*u2)/u/r;v[0]+=A*f;v[1]+=g*qx;v[2]+=g*qz;v[4]+=f*o.va;v[3]+=qz*w+qx*s;v[5]+=qz*s-qx*w;continue}
   if(o.tipo==0){dx=nx=qx/r;dz=nz=qz/r;s=r-o.v*t;A*=Math.sqrt(o.r0/Math.max(r,o.r0));th=o.k*r-o.w*t+o.fa}
   else if(o.tipo==1){const la=qx*o.dz-qz*o.dx,g=la<0?-1:1,lx=o.dz*g,lz=-o.dx*g,a=Math.abs(la),u=Math.min(1,a/o.r0);dx=o.dx*CD+lx*SD;dz=o.dz*CD+lz*SD;nx=o.dx*CN+lx*SN;nz=o.dz*CN+lz*SN;s=qx*nx+qz*nz;A*=Math.cbrt(o.r0/Math.max(a,o.r0))*u*u*(3-2*u);th=o.k*(qx*dx+qz*dz)}
   else{const la=qx*o.dz-qz*o.dx;dx=nx=o.dx;dz=nz=o.dz;const p=qx*dx+qz*dz;s=p-o.v*t;A*=Math.exp(-la*la/(o.r0*o.r0));lado=-2*la/(o.r0*o.r0);th=o.k*p-o.w*t}
   const sg=(s>0?.9:2)*6.283185/o.w*o.v,E=A*Math.exp(-s*s/(sg*sg)),dE=-2*s/(sg*sg)*E,c=Math.cos(th),n=Math.sin(th),c2=.5*o.k*E*E,d=-o.k*(E*n+2*c2*2*n*c);
   v[0]+=E*c+c2*(2*c*c-1);v[1]+=d*dx+dE*c*nx+lado*E*c*o.dz;v[2]+=d*dz+dE*c*nz-lado*E*c*o.dx;v[4]+=-d*o.w/o.k-dE*c*o.v;const h=E*c*o.w;v[3]+=h*dx;v[5]+=h*dz}
  return v}
 // espuma do pacote: faixa de uns 10 m na frente da crista, onde ela quebra, e renda atrás. Crista larga não vira lençol branco
 // amplitude agora: cresce no começo e some no fim. No morro e na cava quem manda é quem chamou (A e va, a velocidade dela)
 const forca=(o,t)=>t<=0?0:o.tipo>2?o.A-o.va*(o.t-t):o.A*Math.min(1,t/o.sobe)*Math.max(0,Math.min(1,(o.dura-t)/o.some));
 // p: prefixo dos nomes, quando o shader de vértice e o de pixel têm precisões diferentes
 const glsl=(p='')=>`uniform vec4 ${p}oa[4],${p}ob[4],${p}od[4];
vec4 onda(vec2 p){vec4 S=vec4(0.);for(int i=0;i<4;i++){vec4 a=${p}oa[i],b=${p}ob[i],d=${p}od[i];if(d.x<0.)continue;vec2 q=p-a.xy,di,dn;float r=max(length(q),.01),A=a.w,s,th,fo=0.,ld=0.;
 if(d.x>3.5){float u=min(r/b.w,4.),u3=u*u*u,e=exp(-u3*u),k=(u-1.45)/.38,m=d.z*exp(-k*k);S+=vec4(A*(m-e),A*(4.*u3*e-5.26316*k*m)/b.w/r*q,d.y*smoothstep(.34,0.,abs(u-1.3)));continue;}
 if(d.x>2.5){float e=A*exp(-r*r/(b.w*b.w));S+=vec4(e,-2.*e/(b.w*b.w)*q,d.y*smoothstep(1.,.25,r/max(d.w,.01)));continue;}
 if(d.x<.5){di=q/r;dn=di;s=r-b.z*a.z;A*=sqrt(b.w/max(r,b.w));th=b.x*r-b.y*a.z+d.z;fo=d.y*smoothstep(1.,.25,r/max(d.w,.01));}
 else if(d.x<1.5){float la=q.x*d.z-q.y*d.y,h=abs(la);vec2 l=vec2(d.z,-d.y)*(la<0.?-1.:1.);di=d.yz*${CD.toFixed(5)}+l*${SD};dn=d.yz*${CN}+l*${SN};s=dot(q,dn);A*=pow(b.w/max(h,b.w),.333333)*smoothstep(0.,b.w,h);th=b.x*dot(q,di);float u=dot(q,d.yz);fo=smoothstep(d.w,d.w*.3,h)*smoothstep(2.,-6.,u)*exp(min(u,0.)/220.)*.9;}
 else{float la=q.x*d.z-q.y*d.y,u=dot(q,d.yz);di=dn=d.yz;s=u-b.z*a.z;A*=exp(-la*la/(b.w*b.w));ld=-2.*la/(b.w*b.w);th=b.x*u-b.y*a.z;}
 float g=(s>0.?.9:2.)*6.283185/b.y*b.z,E=A*exp(-s*s/(g*g)),dE=-2.*s/(g*g)*E,c=cos(th),n=sin(th),c2=.5*b.x*E*E;if(d.x>1.5){float f=atan(n,c)/b.x,l=min(10.,.4/b.x);fo=d.w*smoothstep(.35,.85,E/max(a.w,.01))*max(smoothstep(l,0.,abs(f-l*.3)),.42*smoothstep(-l*4.5,0.,f)*step(f,0.));}
 S+=vec4(E*c+c2*(2.*c*c-1.),-b.x*(E*n+4.*c2*n*c)*di+dE*c*dn+ld*E*c*vec2(d.z,-d.y),fo);}return S;}
`;
 return{T,L,V,H,N,U,soma,forca,glsl}})();
// ---------- A queda ----------
// O barco sobe sem onda nenhuma (corcova), para um instante lá no alto, a água some debaixo dele (cava) e depois o buraco enche.
// São duas ondas soltas que andam com o barco: morro e cava. Quem cai é a água; o casco só obedece (casco.js), e por isso fica quase sem peso de verdade.
// n: 0 ensaio (só sobe e desce, macio), 1 primeira queda, 2 a grande. Tamanhos e tempos são ajuste do jogo: no mar de verdade nada abre um buraco assim. Quem mede é testes/onda.js. As tabelas são por porte do casco (porte, neste arquivo).
// O navio pesa 1.000 t e atravessa uma cava estreita sem sentir. Por isso o buraco dele é largo (40 m de raio, mais que o comprimento do casco): a água some embaixo dele inteiro.
const QUEDA=(()=>{
 // por barco: sobe (m), fundura da cava (m), raio da corcova, raio da cava, segundos caindo solto, segundos freando, desvio do meio para o lado (m), giro da água na parede (m/s)
 const TAB=[
  [[.8,0,11,7,0,3,1,0],[.8,0,12,8,0,3,1.2,0],[.9,0,14,10,0,3,1.5,0],[1.1,0,22,16,0,3,2.5,0],[1.3,0,50,36,0,3,6,0]],
  [[.9,1.5,11,7,.45,1,1,0],[1,1.6,12,8,.45,1,1.2,0],[1.2,1.8,14,10,.5,1,1.5,0],[1.5,2.3,22,16,.6,1.05,2.5,0],[1.8,2.8,50,36,.7,1.05,6,0]],
  [[2,2.8,13,9,.6,1.3,1.6,2.2],[2,3,14,10,.62,1.3,1.8,2.2],[2.2,3.6,16,12,.72,1.35,2.2,2.4],[2.6,5,24,18,.85,1.4,3.5,2.6],[3,6,52,40,.95,1.5,9,3]]];
 // borda levantada em volta do buraco (parte da fundura): maior nos barcos altos, para a parede passar dos olhos também lá em cima
 const BORDA=[.22,.22,.25,.32,.42];
 // segundos: subindo, parado no alto, parado no fundo, enchendo
 const TEMPO=[[5,1,0,0],[4.5,.5,.6,2.4],[7,.8,2.2,3]];
 const co=q=>q<=0?0:q>=1?1:.5-.5*Math.cos(Math.PI*q);
 // de 0 a 1: acelera por igual durante a segundos e freia durante b
 const desce=(t,a,b)=>{if(t<=0)return 0;const T=a+b,v=2/T;return a<=0?co(t/b):t<a?.5*v/a*t*t:t<T?1-.5*v/b*(T-t)*(T-t):1};
 // rumo: para que lado do mundo fica o meio do buraco. k: tamanho (o conforto encolhe a água). avisa(nome): 'sobe', 'para', 'cai', 'fundo', 'enche' e 'fim'
 // cava (m), fica (s no fundo) e enche (s) trocam o que está nas tabelas, para uma queda que segura o barco lá embaixo
 function nova(oc,{n=1,barco=0,rumo=0,k=1,avisa,cava,fica,enche:te_}={}){
  const po=porte(barco),[H,C0,R,r,T1,T2,fx,gi]=TAB[n][po],C=cava===undefined?C0:cava,[ts,tp,tf_,te0]=TEMPO[n],tf=fica===undefined?tf_:fica,te=te_===undefined?te0:te_,cai=ts+tp,fundo=cai+T1+T2,enche=fundo+tf,fim=enche+te+.001,lx=Math.sin(rumo)*fx,lz=Math.cos(rumo)*fx;
  if(oc.qd)oc.qd.corta();let esp=oc.vaga(C?2:1),m=null,v=null,a=0,b=0,va=0,vb=0,x=OFF.x,z=OFF.z,w=0;
  const q={n,k,barco,t:0,cai,fundo,enche,fim,T1,T2,fx,funda:C*k,avisa,fase:'',vivo:true,get altura(){return a},get cava(){return b},raio:r,morro:R,rumo,
   // a que velocidade a água da queda sobe num ponto (m/s, a partir do barco), sem as outras ondas
   sobe:(x,z)=>m?ONDA.soma(v?[m,v]:[m],x,z,OFF.x-oc.der.x,OFF.z-oc.der.z,0)[4]:0,
   // acaba macio, de onde estiver: as duas alturas voltam a zero como uma mola sem repique, com no máximo 0,45 g
   corta(){if(!q.vivo||w)return;w=Math.min(2.6,2/Math.sqrt(Math.abs(a)+Math.abs(b)+.01));if(oc.qd==q)oc.qd=null},
   passo(h){if(!q.vivo)return;q.t+=h;const t=q.t;
    if(w){const fa=-w*w*a-2*w*va,fb=-w*w*b-2*w*vb,f=h*Math.min(1,4.4/(Math.abs(fa)+Math.abs(fb)+1e-9));va+=fa*f;a+=va*h;vb+=fb*f;b+=vb*h;if(Math.abs(a)+Math.abs(b)<.002&&Math.abs(va)+Math.abs(vb)<.004)return q.tira()}
    else{const d=desce(t-cai,T1,T2),a1=H*k*co((t-esp)/(ts-esp))*(1-d),b1=C*k*d*(1-(te?co((t-enche)/te):0));va=(a1-a)/h;vb=(b1-b)/h;a=a1;b=b1;
     const f=t<ts?'sobe':t<cai?'para':t<fundo?'cai':t<enche?'fundo':t<fim?'enche':'fim';if(f!=q.fase){q.fase=f;avisa&&avisa(f)}if(f=='fim')return q.tira()}
    if(!m&&t>=esp){m=oc.solta({tipo:3,x:OFF.x,z:OFF.z,H:0,r0:R,pu:.6,fixa:1,dura:1e6});if(C)v=oc.solta({tipo:4,x:OFF.x,z:OFF.z,H:0,r0:r,be:BORDA[po],pu:.6,fixa:1,dura:1e6})}
    // o meio segue o barco. mx e mz: a velocidade dele, para o desenho entre dois passos
    let ux=(OFF.x-x)/h,uz=(OFF.z-z)/h;x=OFF.x;z=OFF.z;if(ux*ux+uz*uz>900)ux=uz=0;
    for(const o of[m,v])if(o){o.x=x-oc.der.x+lx;o.z=z-oc.der.z+lz;o.mx=ux;o.mz=uz}
    if(m){m.A=a;m.va=va}if(v){v.A=b;v.va=vb;v.gi=C?gi*b/C:0;v.fi=Math.min(1,b*.6)*.52}},
   tira(){q.vivo=false;oc.on=oc.on.filter(o=>o!=m&&o!=v);if(oc.qd==q)oc.qd=null}};
  oc.qs.push(q);return oc.qd=q}
 return{TAB,TEMPO,BORDA,co,desce,nova}})();
class Ocean{
 constructor(N){this.N=N;this.c=[0,1].map(()=>({L:1,h0:new Float32Array(N*N*4),w:new Float32Array(N*N),kx:new Float32Array(N*N),kz:new Float32Array(N*N),ki:new Float32Array(N*N),A:new Float32Array(N*N*2),tx:new Float32Array(N*N*4),sl:new Float32Array(N*N*2),ms:0,fo:new Float32Array(N*N)}));
  // três estados em rodízio: ea (passou), eb (vem aí) e ec (sendo calculado). tx e sl são a mistura que vai para o desenho
  const est=()=>({t:0,g:[0,1].map(()=>({tx:new Float32Array(N*N*4),sl:new Float32Array(N*N*4)}))});this.ea=est();this.eb=est();this.ec=est();this.B=new Float32Array(N*N*2);this.t=0;this.f=0;this.pas=1/20;this.fatia=0;this.des=false;this.cor=[0,0];
  this.rev=new Uint16Array(N);const b=Math.log2(N);for(let i=0;i<N;i++){let r=0;for(let j=0;j<b;j++)if(i>>j&1)r|=1<<(b-1-j);this.rev[i]=r}
  this.co=new Float32Array(N/2);this.si=new Float32Array(N/2);for(let i=0;i<N/2;i++){this.co[i]=Math.cos(2*Math.PI*i/N);this.si[i]=Math.sin(2*Math.PI*i/N)}this.amp=1;this.lam=1.1;this.que=0;
  // ondulação de longe: três ondas [kx, kz, altura, fase] e mais três de outra tempestade, que cruzam as primeiras. so guarda frequência, k e as velocidades da água de cada uma
  this.sw=[[0,.01,0,0],[0,.01,0,2.1],[0,.01,0,4.4],[0,.01,0,1],[0,.01,0,3.3],[0,.01,0,5.2]];this.duas=false;this.so=this.sw.map(()=>({w:0,k:.01,ux:0,uz:0}));
  // der: quanto a corrente já levou a água, em metros. A onda viaja na água, então ela vai junto
  this.der={x:0,z:0};
  // carta do raso. ra: altura da onda do vento, quanto ela avançou (m), altura da ondulação, quanto ela avançou (m). rb: quebra, encurtamento da onda, vaivém e encurtamento da ondulação
  this.ra=new Float32Array(RN*RN*4);this.rb=new Float32Array(RN*RN*4);this.rx=new Int32Array(RN*RN);this.rz=new Int32Array(RN*RN);this.raso=false;this.rp=this.rq=this.rv=0;this.rs=new Float64Array(6);this.on=[];this.qd=null;this.qs=[];this.atr=0;this.oU={oa:new Float32Array(16),ob:new Float32Array(16),od:new Float32Array(16)};this.ven=[0,-1];this.vel=[0,-1];this.lo=new Float64Array(16);this.lo[0]=this.lo[6]=1;this.rmx=this.rma=1}
 // seed: sorteio das fases (fica fixo); h: profundidade (m); L1: tamanho da malha maior (m)
 // As fases nunca mudam. O tempo só mexe na amplitude de cada onda (espectro), então o mar cresce, encurta e vira sem salto.
 build(seed,h,L1){const N=this.N,R=rng(seed),ga=()=>Math.sqrt(-2*Math.log(Math.max(R(),1e-6)))*Math.cos(6.2832*R());this.h=h;for(let i=0;i<6;i++)R();this.nor=0;this.der.x=this.der.z=0;
  const kc=Math.PI*N/L1*.55;[L1,L1/6.7].forEach((L,ci)=>{const c=this.c[ci];c.L=L;const dk=c.dk=2*Math.PI/L;c.G=new Float32Array(N*N*2);c.fx=new Float32Array(N*N);c.kk=new Float32Array(N*N);c.an=new Float32Array(N*N);c.am=new Float32Array(N*N);c.par=[];c.pos=c.ct=c.sm=c.E=0;c.h0.fill(0);c.fo.fill(0);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,m=i<N/2?i:i-N,n=j<N/2?j:j-N,kx=m*dk,kz=n*dk,k=Math.hypot(kx,kz);c.kx[q]=kx;c.kz[q]=kz;c.ki[q]=k>1e-6?1/k:0;c.w[q]=Math.sqrt(GRAV*k*Math.tanh(k*h));
    // a fase é sorteada, a força não: assim a altura pedida é a altura que sai, em qualquer semente
    // ler a malha entre dois pontos achata a onda curta: ela entra um pouco mais alta para sair do tamanho certo
    const a=ga(),b=ga(),u=2*Math.PI/N,e=Math.SQRT2/(Math.hypot(a,b)||1)*Math.min(1.15,3/Math.sqrt((2+Math.cos(m*u))*(2+Math.cos(n*u))));c.G[q*2]=a*e||0;c.G[q*2+1]=b*e||0;
    if(k<1e-6||(ci?k<kc:k>=kc))continue;c.kk[q]=k/dk*4;c.an[q]=Math.atan2(kx,kz);
    // parte de cada onda que não depende do tempo: corte das curtas e tamanho da célula
    c.fx[q]=Math.sqrt(Math.exp(-Math.pow(k/(Math.PI*N/L*.9),4)))*dk/2;
    const r=((N-j)%N)*N+(N-i)%N;if(q<=r)c.par.push(q,r)}
   c.vaz=new Uint8Array(N).fill(1);for(const q of c.par)c.vaz[q/N|0]=0;
   // tabela do espectro por número de onda, a cada quarto de célula: frequência e velocidade de grupo sobre k prontas, forma (tf) e abertura (tb) refeitas a cada mudança
   const n=Math.ceil((ci?N*.7072:kc/dk)*4)+4;c.tw=new Float32Array(n);c.tc=new Float32Array(n);c.tm=new Float32Array(n);c.tf=new Float32Array(n);c.tb=new Float32Array(n);for(let j=1;j<n;j++){const k=j*dk/4,th=Math.tanh(k*h),w=c.tw[j]=Math.sqrt(GRAV*k*th);c.tc[j]=GRAV*(th+k*h*(1-th*th))/(2*w)/k}})}
 // Hs: altura significativa (m), Tp: período de pico (s), dir: de onde vem. parte: fração das ondas atualizada nesta chamada; k: quanto cada uma anda até o alvo
 espectro(Hs,Tp,dir,parte=1,k=1){this.Hs=Hs;const g=gamaJ(Hs,Tp),wp=2*Math.PI/Tp,novo=!this.nor;if(novo)this.nor=1;
  for(const c of this.c){const{tw,tc,tm,tf,tb}=c,n=tw.length;for(let j=1;j<n;j++)tm[j]=jonswap(tw[j],1,Tp,g)*tc[j];
   // o pico do JONSWAP pode ser mais fino que a célula: cada ponto leva a média da célula, para o pico não sumir entre duas ondas
   for(let j=0;j<n;j++){const a=tm[j-2>0?j-2:0],b=tm[j-1>0?j-1:0],d=tm[j+1<n?j+1:n-1],e=tm[j+2<n?j+2:n-1],x=Math.min(tw[j]/wp*32,320),i=x|0,f=x-i;tb[j]=ABRE[0][i]+(ABRE[0][i+1]-ABRE[0][i])*f;tf[j]=Math.sqrt((a*.5+b+tm[j]+d+e*.5)/4)*2*(ABRE[1][i]+(ABRE[1][i+1]-ABRE[1][i])*f)}}
  // a primeira vez depois do build passa duas: uma para somar a energia, outra para acertar a altura
  for(let v=novo?2:1;v--;){let fim=false;const e=Hs*this.nor;for(const c of this.c){const{par,G,h0,fx,kk,an,am,tf,tb}=c,n=par.length/2,m=Math.ceil(n*parte);let sm=c.sm;
   for(let i=0;i<m;i++){const p=c.pos=(c.pos+1)%n,q=par[p*2],r=par[p*2+1],u=kk[q],j=u|0,t=u-j,F=(tf[j]+(tf[j+1]-tf[j])*t),B=tb[j]+(tb[j+1]-tb[j])*t;let a1=Math.abs(an[q]-dir);if(a1>Math.PI)a1=Math.abs(2*Math.PI-a1);
    // sech² é par: o lado contrário (r) é o que falta para meia volta
    const x=Math.exp(B*a1),A=F*fx[q]/(x+1/x);am[q]+=(A*e-am[q])*k;sm+=A*A;if(q!=r){const y=Math.exp(B*(Math.PI-a1)),C=F*fx[r]/(y+1/y);am[r]+=(C*e-am[r])*k;sm+=C*C}
    const aq=am[q],ar=am[r],a=G[q*2]*aq,b=G[q*2+1]*aq,d=G[r*2]*ar,f=G[r*2+1]*ar;h0[q*4]=a;h0[q*4+1]=b;h0[q*4+2]=d;h0[q*4+3]=-f;h0[r*4]=d;h0[r*4+1]=f;h0[r*4+2]=a;h0[r*4+3]=-b;
    if(++c.ct>=n){c.E=sm;sm=0;c.ct=0;fim=true}}c.sm=sm}
   // energia que a malha conseguiu representar contra a pedida: o que faltar por arredondamento volta aqui, aos poucos
   const E=this.c[0].E+this.c[1].E;if(E>0&&fim){const a=Math.max(.8,Math.min(1.3,1/Math.sqrt(64*E)));this.nor+=(a-this.nor)*(novo?1:.3)}}}
 // ondulação de longe: três ondas compridas somadas à malha. Vivem em coordenadas do barco; andar só soma fase
 // n=3 mexe no segundo conjunto. Sem altura, ele não custa nada
 longe(H,T,d,dt,dx,dz,n=0){const S=this.sw;if(n)this.duas=H>.01;for(let i=0;i<3;i++){const o=S[i+n],s=this.so[i+n],t=T*[1,1.11,.9][i],a=d+[0,.2,-.25][i],w=6.2832/t;let k=w*w/GRAV;for(let j=0;j<4;j++)k=w*w/(GRAV*Math.tanh(Math.max(.02,k*this.h)));k=Math.min(k,1);s.w=w;s.k=k;s.ux=w*Math.sin(a);s.uz=w*Math.cos(a);o[0]=Math.sin(a)*k;o[1]=Math.cos(a)*k;o[2]=H*.204;o[3]=(o[3]+w*dt+o[0]*dx+o[1]*dz)%6.28318530718}if(!n&&!this.raso)this.lo[12]=1/Math.tanh(Math.max(.05,this.so[0].k*this.h))}
 // a corrente (m/s) leva a água, e a onda com ela
 leva(h,x,z){this.cor[0]=x;this.cor[1]=z;this.der.x+=x*h;this.der.z+=z*h}

 // ---------- Raso ----------
 // A malha é igual em toda parte; o fundo não. A carta guarda, em cada quadrado, o que a profundidade faz com a onda: altura, encurtamento e quebra.
 // Encurtar é ler a malha mais depressa: ao longo do caminho da onda, soma-se quanto ela já se adiantou.
 // n: quadrados atualizados nesta chamada; fundo(x,z): metros de água, a partir do barco; regra(d,base,s): MAR.raso; D e d: de onde vêm o vento e a ondulação
 carta(n,fundo,regra,D,d){const{ra,rb,rx,rz,rs:s,ven,vel}=this,M=RN-1,T=RN*RN,e=Math.exp(-RP/RM),cheio=n>=T,ux=ven[0]=-Math.sin(D),uz=ven[1]=-Math.cos(D),vx=vel[0]=-Math.sin(d),vz=vel[1]=-Math.cos(d),X0=Math.floor(OFF.x/RP)-RN/2,Z0=Math.floor(OFF.z/RP)-RN/2;this.rv+=n;
  // quanto a onda já tinha avançado um quadrado antes. Na beirada da carta, o fundo de antes é igual ao daqui
  const antes=(c,x,z,r)=>{if(x<X0||z<Z0||x>X0+M||z>Z0+M)return r*RP/(1-e);const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,i0=i&M,i1=(i+1<X0+RN?i+1:i)&M,j0=(j&M)*RN,j1=((j+1<Z0+RN?j+1:j)&M)*RN;return(ra[(j0+i0)*4+c]*(1-f)+ra[(j0+i1)*4+c]*f)*(1-g)+(ra[(j1+i0)*4+c]*(1-f)+ra[(j1+i1)*4+c]*f)*g};
  while(n--){const p=this.rp;let i=p&M,j=p>>6;if(ux<0)i=M-i;if(uz<0)j=M-j;const x=X0+i,z=Z0+j,q=(z&M)*RN+(x&M),o=q*4,k=rx[q]==x&&rz[q]==z&&!cheio?.5:1;rx[q]=x;rz[q]=z;
   regra(fundo(x*RP-OFF.x,z*RP-OFF.z),this.h,s);const a=antes(1,x-ux,z-uz,s[1]),b=antes(3,x-vx,z-vz,s[4]),W=a*e+s[1]*RP,w=b*e+s[4]*RP;
   ra[o]+=(s[0]-ra[o])*k;ra[o+1]+=(W-ra[o+1])*k;ra[o+2]+=(s[3]-ra[o+2])*k;ra[o+3]+=(w-ra[o+3])*k;{const v=ra[o]>ra[o+2]?ra[o]:ra[o+2];if(v>this.rma)this.rma=v}rb[o]+=(s[2]-rb[o])*k;rb[o+1]+=((W-a)/RP-rb[o+1])*k;rb[o+2]+=(s[5]-rb[o+2])*k;rb[o+3]+=((w-b)/RP-rb[o+3])*k;
   if(Math.abs(s[0]-1)>.02||s[2]>.01||Math.abs(ra[o+1])>.05||Math.abs(s[3]-1)>.05||Math.abs(ra[o+3])>4)this.rq++;
   if(++this.rp>=T){this.rp=0;this.rmx=this.rma;this.rma=1;this.raso=this.rq>0;this.rq=0;if(!this.raso){this.lo.fill(0);this.lo[0]=this.lo[6]=1}}}}
 // refaz tudo de uma vez: lugar novo ou salto no mapa
 cartaNova(...a){this.rp=this.rq=0;this.rx.fill(1e9);for(let i=0;i<2;i++)this.carta(RN*RN,...a)}
 // o raso em x, z (a partir do barco). Enche lo: 0 altura, 1 avanço, 2 e 3 inclinação da altura, 4 e 5 do avanço; 6 a 11 o mesmo para a ondulação; 12 vaivém, 13 quebra, 14 encurtamento
 local(x,z){const o=this.lo,A=this.ra,B=this.rb,M=RN-1,r=Math.hypot(x,z);let m=1;if(r>RR*.7){const t=Math.min(1,(r-RR*.7)/(RR*.3));m=1-t*t*(3-2*t);if(r>RR){x*=RR/r;z*=RR/r}}
  const u=(x+OFF.x)/RP,v=(z+OFF.z)/RP,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,i0=i&M,i1=(i+1)&M,j0=(j&M)*RN,j1=((j+1)&M)*RN,a=(j0+i0)*4,b=(j0+i1)*4,c=(j1+i0)*4,d=(j1+i1)*4,wa=(1-f)*(1-g),wb=f*(1-g),wc=(1-f)*g,wd=f*g,e=1/RP;
  for(let k=0;k<4;k++){const p=A[a+k],q=A[b+k],s=A[c+k],t=A[d+k],n=k&1,y=(k>>1)*6+n;let V=p*wa+q*wb+s*wc+t*wd,U=((q-p)*(1-g)+(t-s)*g)*e,W=((s-p)*(1-f)+(t-q)*f)*e;if(m<1&&!n){V=1+(V-1)*m;U*=m;W*=m}o[y]=V;const l=(k>>1)*6+2+n*2;o[l]=U;o[l+1]=W}
  o[12]=B[a+2]*wa+B[b+2]*wb+B[c+2]*wc+B[d+2]*wd;o[13]=(B[a]*wa+B[b]*wb+B[c]*wc+B[d]*wd)*m;o[14]=B[a+1]*wa+B[b+1]*wb+B[c+1]*wc+B[d+1]*wd;return o}
 // até onde a carta vale (m)
 get borda(){return RR}
 // quanto a onda quebra em x, z: 0 nada, 1 tudo
 quebra(x,z){return this.raso?this.local(x,z)[13]:0}

 // ---------- Cálculo de um estado, em 10 fatias parecidas ----------
 // fft por linhas (0) ou por colunas (1). vaz: linhas sem onda nenhuma, que continuam zeradas
 fft(a,col,vaz){const N=this.N,{rev,co,si}=this,s=col?N:1,p0=col?1:N;for(let l=0;l<N;l++){if(vaz&&vaz[l])continue;const o=l*p0;for(let i=0;i<N;i++){const j=rev[i];if(j>i){const p=(o+i*s)*2,q=(o+j*s)*2;let t=a[p];a[p]=a[q];a[q]=t;t=a[p+1];a[p+1]=a[q+1];a[q+1]=t}}
   for(let z=2;z<=N;z<<=1){const hf=z>>1,st=N/z;for(let i=0;i<N;i+=z)for(let j=0,k=0;j<hf;j++,k+=st){const p=(o+(i+j)*s)*2,q=(o+(i+j+hf)*s)*2,c=co[k],d=si[k],x=a[q]*c-a[q+1]*d,y=a[q]*d+a[q+1]*c;a[q]=a[p]-x;a[q+1]=a[p+1]-y;a[p]+=x;a[p+1]+=y}}}}
 // cada onda no instante t. O lado (Dx, Dz) junta a água na crista: ela fica pontuda, o vale largo, e a crista anda a favor da onda. A = altura + i·Dx, uma por malha. B = Dz da malha maior + i·Dz da menor: as duas na mesma conta
 ondas(ci,t){const n=this.N*this.N,B=this.B,c=this.c[ci],{A,h0,w,kx,kz,ki}=c;for(let q=0;q<n;q++){const a=h0[q*4],b=h0[q*4+1],e=h0[q*4+2],f=h0[q*4+3];
  // mais da metade da malha maior não tem onda (o que é curto fica na menor): ali é zero, sem seno nem cosseno
  if(a==0&&b==0&&e==0&&f==0){A[q*2]=A[q*2+1]=0;if(!ci)B[q*2]=B[q*2+1]=0;continue}
  const co=Math.cos(w[q]*t),s=Math.sin(w[q]*t),hr=a*co-b*s+e*co+f*s,hi=a*s+b*co-e*s+f*co,ux=-kx[q]*ki[q],uz=-kz[q]*ki[q];A[q*2]=hr+hr*ux;A[q*2+1]=hi+hi*ux;if(ci){B[q*2]+=hr*uz;B[q*2+1]+=hi*uz}else{B[q*2]=hi*uz;B[q*2+1]=-hr*uz}}}
 // a mancha de espuma some em 1,4 s nas ondas pequenas e 3,6 s nas grandes: dentro da faixa medida por Callaghan et al. 2012 (1,4 a 4,8 s)
 // tx: Dx, altura, Dz, espuma. sl: inclinação para o desenho (0, 1) e a da superfície já deslocada, para a física (2, 3)
 malha(ci,dt,g0){const N=this.N,c=this.c[ci],{A,fo}=c,B=this.B,{tx,sl}=g0,g=N/(2*c.L),lm=this.lam*this.amp,am=this.amp,dec=Math.exp(-dt/(ci?1.4:3.6)),qb=.74+this.que*.1,m=N-1;let mx=0; // que: vento forte quebra a crista mais cedo
  for(let j=0;j<N;j++){const jp=((j+1)&m)*N,jm=((j-1)&m)*N,jj=j*N;for(let i=0;i<N;i++){const q=jj+i,ip=jj+((i+1)&m),im=jj+((i-1)&m),up=jp+i,dn=jm+i;
    const xx=(A[ip*2+1]-A[im*2+1])*g*lm,zz=(B[up*2+ci]-B[dn*2+ci])*g*lm,xz=(A[up*2+1]-A[dn*2+1])*g*lm,J=(1+xx)*(1+zz)-xz*xz,sx=(A[ip*2]-A[im*2])*g,sz=(A[up*2]-A[dn*2])*g,k=1/(J>.3?J:.3);
    let F=fo[q]*dec;const nw=(qb-J)*2.4;if(nw>F)F=nw>1?1:nw;fo[q]=F;const p=q*4,y=A[q*2];if(y>mx)mx=y;tx[p]=A[q*2+1];tx[p+1]=y;tx[p+2]=B[q*2+ci];tx[p+3]=F;sl[p]=sx;sl[p+1]=sz;sl[p+2]=((1+zz)*sx-xz*sz)*k;sl[p+3]=((1+xx)*sz-xz*sx)*k}}g0.mx=mx}
 // nenhuma crista da malha e da ondulação passa desta altura agora (m): serve para parar cedo a procura de uma crista na frente do raio
 get tope(){const a=this.ea.g,b=this.eb.g;let v=0,s=0;for(let i=0;i<2;i++)v+=Math.max(a[i].mx||0,b[i].mx||0);for(let i=0;i<6;i++)s+=Math.abs(this.sw[i][2]);return(v*this.amp+s)*Math.max(this.rmx,this.rma)}
 fatiar(i,e,dt){if(i<2)this.ondas(i,e.t);else if(i<8)this.fft([this.c[0].A,this.c[1].A,this.B][(i-2)>>1],i&1,i==2?this.c[0].vaz:null);else this.malha(i-8,dt,e.g[i-8])}

 // ---------- Ondas soltas (ONDA) ----------
 // x, z: lugar no mundo. tipo 0 anel, 1 esteira (dir: rumo do navio), 2 pacote (dir: para onde vai), 3 morro, 4 cava (r0: raio do buraco, be: borda). H: altura a r0 metros. foam: raio da espuma e quanto dela
 // O objeto devolvido é vivo: quem chamou pode mudar A, espuma ou o lugar enquanto ela durar. mx, mz: a fonte anda, em m/s
 solta(o){const tipo=o.tipo||0,T=o.T||ONDA.T,L=o.L||ONDA.L,d=o.dir||0,w={tipo,t:0,T,L,k:2*Math.PI/L,w:2*Math.PI/T,v:o.v||(tipo==1?ONDA.U/3*(L/T)/(ONDA.L/ONDA.T):tipo==2?L/T/2:ONDA.V),r0:o.r0||12,H:o.H,A:tipo>2?o.H:o.H*.517,dx:Math.sin(d),dz:Math.cos(d),mx:o.mx||0,mz:o.mz||0,va:0,be:o.be===undefined?.22:o.be,gi:0,pu:o.pu||0,fixa:o.fixa||0,sobe:o.sobe||1.2,dura:o.dura||90,some:8,fr:o.fr||0,fi:o.fi||0,x:o.x-this.der.x,z:o.z-this.der.z};
  // as cristas andam o dobro do grupo. A fase é escolhida para a maior delas passar pelo barco bem no auge do grupo
  {const d=Math.hypot(o.x-OFF.x,o.z-OFF.z);w.fa=(w.w*d/w.v-w.k*d)%(2*Math.PI)}
  if(tipo==1&&!o.mx){const u=3*w.v;w.mx=w.dx*u;w.mz=w.dz*u}if(this.on.length>=ONDA.N){let j=-1,m=1e9;this.on.forEach((q,i)=>{const f=Math.abs(ONDA.forca(q,q.t));if(!q.fixa&&f<m){m=f;j=i}});if(j<0)return w;this.on.splice(j,1)}this.on.push(w);return w}
 // abre n vagas sem salto: as ondas mais fracas somem em s segundos. Devolve quanto esperar
 vaga(n,s=1.2){const l=this.on.filter(o=>!o.fixa&&o.tipo<3).sort((a,b)=>Math.abs(ONDA.forca(a,a.t))-Math.abs(ONDA.forca(b,b.t))),m=this.on.length+n-ONDA.N;if(m<=0)return 0;for(const o of l.slice(0,m)){const f=Math.max(0,Math.min(1,(o.dura-o.t)/o.some));o.some=s;o.dura=Math.min(o.dura,o.t+f*s)}return s}
 // o que vai para a placa: as ondas soltas no instante do desenho
 ondaU(){const{oa,ob,od}=this.oU,ex=OFF.x-this.der.x,ez=OFF.z-this.der.z,a=this.atr;for(let i=0;i<4;i++){const o=this.on[i],j=i*4;if(!o||o.t-a<=0){od[j]=-1;continue}const t=o.t-a;oa[j]=o.x-ex-o.mx*a;oa[j+1]=o.z-ez-o.mz*a;oa[j+2]=t;oa[j+3]=ONDA.forca(o,t);ob[j]=o.k;ob[j+1]=o.w;ob[j+2]=o.v;ob[j+3]=o.r0;od[j]=o.tipo;const f=o.tipo==0||o.tipo>2;/* a espuma da pancada se abre e some em meio minuto (ajuste do jogo) */const vel=o.tipo==0?Math.max(0,t-4):0;od[j+1]=f?o.fi*Math.exp(-vel/14):o.dx;od[j+2]=o.tipo==0?o.fa:o.tipo==4?o.be:o.dz;od[j+3]=o.fr*(1+Math.min(vel,24)*.018)}return this.oU}

 // ---------- Relógio do mar ----------
 // começa do zero com dois estados prontos. antes: segundos simulados para a espuma já existir
 inicia(antes=0){this.t=0;this.f=0;this.des=false;const p=this.pas;for(let t=-Math.round(antes/p);t<2;t++){const e=t==0?this.ea:this.eb;e.t=t*p;for(let i=0;i<10;i++)this.fatiar(i,e,p)}this.ec.t=2*p;this.fatia=0;return this}
 // anda h segundos. Devolve true quando um estado novo vai começar: é a hora de mudar o espectro
 anda(h){this.t+=h;let v=false;if(this.on.length){for(const o of this.on){o.t+=h;o.x+=o.mx*h;o.z+=o.mz*h}if(this.on.some(o=>o.t>=o.dura))this.on=this.on.filter(o=>o.t<o.dura)}if(this.qs.length){for(const q of this.qs)q.passo(h);this.qs=this.qs.filter(q=>q.vivo)}if(this.t>=this.eb.t){this.adianta(1);const a=this.ea;this.ea=this.eb;this.eb=this.ec;this.ec=a;a.t=this.eb.t+this.pas;this.fatia=0;v=true}this.f=(this.t-this.ea.t)/(this.eb.t-this.ea.t);return v}
 // faz as fatias até a parte q do próximo estado (0 a 1)
 adianta(q){const n=Math.min(10,Math.ceil(q*10)),e=this.ec;while(this.fatia<n)this.fatiar(this.fatia++,e,e.t-this.eb.t)}
 // chamado uma vez por quadro: divide a conta pelo tempo que falta
 trabalha(dt){this.adianta((this.t+dt-this.ea.t)/(this.eb.t-this.ea.t))}
 // desenho: água de um instante atras segundos antes do relógio. fim() devolve a física ao presente
 // sl do desenho leva só as duas inclinações que a imagem usa; ms é a maior delas (a imagem leve a usa como escala)
 mistura(atras){this.atr=atras;const f=this.f=(this.t-atras-this.ea.t)/(this.eb.t-this.ea.t),n=this.N*this.N*4;for(let i=0;i<2;i++){const c=this.c[i],a=this.ea.g[i],b=this.eb.g[i],T=c.tx,S=c.sl,ta=a.tx,tb=b.tx,sa=a.sl,sb=b.sl;for(let q=0;q<n;q++){const v=ta[q];T[q]=v+(tb[q]-v)*f}let M=0;for(let q=0,o=0;q<n;q+=4,o+=2){const v=sa[q],w=sa[q+1],x=v+(sb[q]-v)*f,z=w+(sb[q+1]-w)*f;S[o]=x;S[o+1]=z;if(x>M)M=x;else if(-x>M)M=-x;if(z>M)M=z;else if(-z>M)M=-z}c.ms=M}this.des=true}
 fim(){this.des=false;this.atr=0;this.f=(this.t-this.ea.t)/(this.eb.t-this.ea.t)}

 // ---------- A água num ponto ----------
 // Única porta para saber da água: barco, remo, boia, linha, itens e marcas perguntam aqui. x, z: metros a partir do barco.
 // Devolve y (altura), ix e iz (inclinação) e vx, vy, vz (velocidade da água na superfície, com a corrente, em m/s).
 // O objeto devolvido é reaproveitado: guarde os números, não ele.
 agua(x,z){const r=this._r||(this._r={y:0,ix:0,iz:0,vx:0,vy:0,vz:0,ox:0,oz:0}),N=this.N,m=N-1,X=x+OFF.x,Z=z+OFF.z,am=this.amp,la=this.lam*am,f=this.f,des=this.des,A=this.ea.g,B=this.eb.g,iv=am/(this.eb.t-this.ea.t),raso=this.raso,l=raso?this.local(x,z):this.lo,ux=this.ven[0],uz=this.ven[1];let qx=X,qz=Z,y=0,ix=0,iz=0,vx=0,vy=0,vz=0,a0=l[0],W=l[1],sx=X-this.der.x+ux*W,sz=Z-this.der.z+uz*W;
  // a crista anda para o lado: procura o pedaço de água que está agora em x, z
  for(let it=0;it<3;it++){let dx=0,dz=0;const ult=it==2;for(let ci=0;ci<2;ci++){const c=this.c[ci],e=N/c.L,u=sx*e,v=sz*e,i=Math.floor(u),j=Math.floor(v),g=u-i,h=v-j,j0=(j&m)*N,j1=((j+1)&m)*N,i0=i&m,i1=(i+1)&m,a=(j0+i0)*4,b=(j0+i1)*4,d=(j1+i0)*4,k=(j1+i1)*4,wa=(1-g)*(1-h),wb=g*(1-h),wd=(1-g)*h,wk=g*h;
    if(!ult){if(des){const T=c.tx;dx+=T[a]*wa+T[b]*wb+T[d]*wd+T[k]*wk;dz+=T[a+2]*wa+T[b+2]*wb+T[d+2]*wd+T[k+2]*wk}else{const P=A[ci].tx,Q=B[ci].tx,n=1-f;dx+=(P[a]*wa+P[b]*wb+P[d]*wd+P[k]*wk)*n+(Q[a]*wa+Q[b]*wb+Q[d]*wd+Q[k]*wk)*f;dz+=(P[a+2]*wa+P[b+2]*wb+P[d+2]*wd+P[k+2]*wk)*n+(Q[a+2]*wa+Q[b+2]*wb+Q[d+2]*wd+Q[k+2]*wk)*f}}
    else{const P=A[ci].tx,Q=B[ci].tx,S=A[ci].sl,U=B[ci].sl,p0=P[a]*wa+P[b]*wb+P[d]*wd+P[k]*wk,p1=P[a+1]*wa+P[b+1]*wb+P[d+1]*wd+P[k+1]*wk,p2=P[a+2]*wa+P[b+2]*wb+P[d+2]*wd+P[k+2]*wk,q0=Q[a]*wa+Q[b]*wb+Q[d]*wd+Q[k]*wk,q1=Q[a+1]*wa+Q[b+1]*wb+Q[d+1]*wd+Q[k+1]*wk,q2=Q[a+2]*wa+Q[b+2]*wb+Q[d+2]*wd+Q[k+2]*wk;
     y+=p1+(q1-p1)*f;vx+=q0-p0;vy+=q1-p1;vz+=q2-p2;const n=1-f;ix+=(S[a+2]*wa+S[b+2]*wb+S[d+2]*wd+S[k+2]*wk)*n+(U[a+2]*wa+U[b+2]*wb+U[d+2]*wd+U[k+2]*wk)*f;iz+=(S[a+3]*wa+S[b+3]*wb+S[d+3]*wd+S[k+3]*wk)*n+(U[a+3]*wa+U[b+3]*wb+U[d+3]*wd+U[k+3]*wk)*f}}
   if(!ult){qx=X-dx*la*a0;qz=Z-dz*la*a0;if(raso){a0=l[0]+l[2]*(qx-X)+l[3]*(qz-Z);W=l[1]+l[4]*(qx-X)+l[5]*(qz-Z)}sx=qx-this.der.x+ux*W;sz=qz-this.der.z+uz*W}}
  y*=am;ix*=am;iz*=am;vx*=iv*this.lam;vy*=iv;vz*=iv*this.lam;
  if(raso){const s=(ix*ux+iz*uz)*a0;ix=ix*a0+s*l[4]+y*l[2];iz=iz*a0+s*l[5]+y*l[3];y*=a0;vx*=a0;vy*=a0;vz*=a0}
  const b0=l[6],Ws=l[7],cs=l[12];for(let i=0,nl=this.duas?6:3;i<nl;i++){const s=this.sw[i],o=this.so[i],F=s[0]*x+s[1]*z+s[3]-o.k*Ws,sn=Math.sin(F),h=s[2]*b0,cs1=Math.cos(F)*h,u=h*sn*cs;y+=h*sn;ix+=cs1*s[0];iz+=cs1*s[1];vy+=cs1*o.w;vx-=u*o.ux;vz-=u*o.uz;if(raso){const p=s[2]*sn,q=cs1*o.k;ix+=p*l[8]-q*l[10];iz+=p*l[9]-q*l[11]}}
  if(this.on.length){const o=ONDA.soma(this.on,x,z,OFF.x-this.der.x,OFF.z-this.der.z,this.atr);y+=o[0];ix+=o[1];iz+=o[2];vx+=o[3];vy+=o[4];vz+=o[5]}
  // ox, oz: de onde veio, na malha parada, a água que está agora em x, z
  r.ox=qx-X;r.oz=qz-Z;r.y=y;r.ix=ix;r.iz=iz;r.vx=vx+this.cor[0];r.vy=vy;r.vz=vz+this.cor[1];return r}
}

// ---------- Barcos 3D (metros; x direita, y cima, z proa) ----------
// per: períodos naturais [balanço lateral, arfagem, subida]
const B3=[
 {za:-1.7,zf:2.5,b:.68,zm:.1,fy:.04,s0:.42,s1:.74,eye:[0,1.16,-.85],per:[2.1,1.7,1.5],lamp:[.34,.98,1.75]},
 {za:-2.1,zf:3.3,b:.8,zm:.8,fy:.14,s0:.6,s1:.95,eye:[0,1.72,-.5],per:[2.3,2,1.8],lamp:[.4,1.25,2.2]},
 {za:-3.4,zf:4.2,b:1.22,zm:.8,fy:.72,s0:1.12,s1:1.5,eye:[0,2.36,-.1],per:[2.9,2.5,2.2],lamp:[-1,2.1,2.6]},
 {za:-7.5,zf:6.4,b:2.15,zm:1.6,fy:1.5,s0:2.15,s1:2.75,eye:[.15,3.2,1.2],per:[4.6,3.6,3.1],lamp:[-1.1,5.4,3.4]},
 {za:-24,zf:13.5,b:4.6,zm:2.5,fy:4.6,s0:5.55,s1:6.1,eye:[.2,6.4,6.4],per:[8.2,5.6,5],lamp:[-1.6,9.4,10]},
 // canoa: fina dos dois lados. zp: onde a popa começa a afinar; kp: quanto (a popa termina num espelho de 42% da boca); sp: altura da borda na ponta de trás; zw: onde a proa corta a água, porque o bico passa dela
 {za:-4,zf:4,zp:-1,kp:.2813,zw:3.8,b:.535,zm:1,fy:-.02,s0:.38,s1:.66,sp:.52,eye:[0,1,-1.9],per:[2.4,1.5,1.3],lamp:[.17,.86,2.3]},
 // oceânica: a popa afina até 88% da boca (kp) sem subir (não tem sp). zw: a proa é lançada, e na água o casco acaba antes do bico. sq: a quebra da borda, baixa na popa de pesca e alta dali para a frente: [onde começa, onde acaba, quanto sobe]
 {za:-6.6,zf:7.9,zp:-2,kp:.0916,zw:6.6,sq:[-3.5,-1.7,.34],b:2.5,zm:1,fy:.75,s0:1.35,s1:2.4,eye:[0,2.35,-5.4],per:[3.6,2.7,2.4],lamp:[-1.5,5.05,-2.7]}
];
// Tabela medida casco por casco (queda, noite, bicho do cerco) se lê por aqui: qual dos cinco cascos medidos é o mais parecido com o barco i, pelo comprimento. Barco novo não fica sem número
const PORTE=[4.2,5.4,7.6,13.9,37.5],porte=i=>{const b=B3[i]||B3[0],l=b.zf-b.za;let k=0,m=9;PORTE.forEach((q,j)=>{const d=Math.abs(Math.log(l/q));if(d<m){m=d;k=j}});return k};
// meia boca e altura da borda ao longo do barco. Com zp a popa também afina, e com sp sobe. A meia boca existe ainda nos dois shaders do mar (primeira.js e leve.js), que não desenham água dentro do casco
const hbf=(b,z)=>b.b*(b.kp===undefined&&z<b.za+.6?.93:1)*Math.pow(Math.max(0,1-Math.pow(z<b.zp?(b.zp-z)*b.kp:Math.max(0,(z-b.zm)/(b.zf-b.zm)),2.1)),.72),shf=(b,z,s0=b.s0)=>b.sp&&z<b.zp?b.s0+(b.sp-b.s0)*Math.pow((b.zp-z)/(b.zp-b.za),2):b.sq&&s0==b.s0&&z>b.sq[0]?shf(b,z,b.s0+b.sq[2]*(u=>u*u*(3-2*u))(Math.min(1,(z-b.sq[0])/(b.sq[1]-b.sq[0])))):s0+(b.s1-s0)*Math.pow(Math.max(0,(z-b.zm)/(b.zf-b.zm)),2);
// altura do piso: sobe na proa e, na canoa, também na popa
const pisof=(b,z)=>b.fy+(z>b.zm?Math.pow((z-b.zm)/(b.zf-b.zm),3)*(b.s1-b.fy)*.55:b.sp&&z<b.zp?Math.pow((b.zp-z)/(b.zp-b.za),3)*(b.sp-b.fy)*.55:0);
function meshKit(){
 const V=[],C=h=>hex(h).map(v=>v/255);
 const tri=(p,q,r,c,m,u)=>{const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],d=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];let n=[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);[p,q,r].forEach((k,j)=>V.push(...k,...n,...c,u[j][0],u[j][1],m))};
 const quad=(p,q,r,s,h,m=0,u=[[0,0],[1,0],[1,1],[0,1]])=>{const c=C(h);tri(p,q,r,c,m,[u[0],u[1],u[2]]);tri(p,r,s,c,m,[u[0],u[2],u[3]])};
 const box=(x0,y0,z0,x1,y1,z1,h,m=0)=>{const X=[x0,x1],Y=[y0,y1],Z=[z0,z1],w=x1-x0,H=y1-y0,d=z1-z0,U=(a,e)=>[[0,0],[a,0],[a,e],[0,e]];for(const k of[0,1]){quad([x0,Y[k],z0],[x0,Y[k],z1],[x1,Y[k],z1],[x1,Y[k],z0],h,m,U(d,w));quad([X[k],y0,z0],[X[k],y0,z1],[X[k],y1,z1],[X[k],y1,z0],h,m,U(d,H));quad([x0,y0,Z[k]],[x1,y0,Z[k]],[x1,y1,Z[k]],[x0,y1,Z[k]],h,m,U(w,H))}};
 const tube=(p,q,r,h,m=0,n=6)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d),w=d.map(v=>v/l),a=Math.abs(w[1])<.9?[0,1,0]:[1,0,0];let u=[a[1]*w[2]-a[2]*w[1],a[2]*w[0]-a[0]*w[2],a[0]*w[1]-a[1]*w[0]];const k=Math.hypot(...u);u=u.map(v=>v/k);const v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]];const P=(o,t)=>[0,1,2].map(j=>o[j]+(u[j]*Math.cos(t)+v[j]*Math.sin(t))*r);for(let j=0;j<n;j++){const s=j/n*6.2832,e=(j+1)/n*6.2832;quad(P(p,s),P(q,s),P(q,e),P(p,e),h,m,[[0,j*.1],[l,j*.1],[l,j*.1+.1],[0,j*.1+.1]])}};
 const ring=(x,y,z,R,r,h,ax='z')=>{for(let j=0;j<12;j++){const p=t=>{const a=t/12*6.2832;return ax=='z'?[x+Math.cos(a)*R,y+Math.sin(a)*R,z]:ax=='y'?[x+Math.cos(a)*R,y,z+Math.sin(a)*R]:[x,y+Math.cos(a)*R,z+Math.sin(a)*R]};tube(p(j),p(j+1),r,Array.isArray(h)?h[(j/3|0)%2]:h,0,5)}};
 const win=(x0,y0,x1,y1,z)=>{quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],'#7fb8cc',6)};
 return{V,C,tri,quad,box,tube,ring,win}}
// a cabine da traineira e a ponte do navio, por fora e por dentro. d: [x0, y0, z0, x1, y1]; z: a parede da frente; v: janelas [x0, y0, x1, y1]; porta: idem
const CABINE=[,,,{d:[-1.55,1.5,-6.6,1.55,3.9],z:-2.4,v:[[-1.32,2.75,-.56,3.45],[-.4,2.75,.4,3.45]],porta:[.62,1.5,1.24,3.5]},{d:[-3.7,4.6,-14,3.7,9.4],z:-2.6,v:[0,1,2,3,4,5].map(q=>[-3.3+q*1.12,7.4,-2.5+q*1.12,8.3])},null,null];
// caixa fechada com buracos na parede da frente (em ordem, da esquerda para a direita)
function cabine(K,x0,y0,z0,x1,y1,z1,cor,m,bur){const q=(a,b,c,d,w,h)=>K.quad(a,b,c,d,cor,m,[[0,0],[w,0],[w,h],[0,h]]),pn=(a,b,c,d)=>K.quad([a,b,z1],[c,b,z1],[c,d,z1],[a,d,z1],cor,m,[[a,b],[c,b],[c,d],[a,d]]),L=z1-z0,W=x1-x0,H=y1-y0;for(const x of[x0,x1])q([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],L,H);q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],W,H);for(const y of[y0,y1])q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],W,L);let x=x0;for(const[a,b,c,d]of bur){pn(x,y0,a,y1);if(b>y0)pn(a,y0,c,b);pn(a,d,c,y1);x=c}pn(x,y0,x1,y1)}
// A canoa caiçara: um tronco só, escavado. Desenho nosso a partir das medidas e descrições do dossiê do Iphan e do Nupaub: borda em curva, com a proa mais alta; proa em bico e quilha funda na ponta (a "garra");
// popa terminando num espelho estreito, que afina até virar uma lâmina; fundo chato com a quina redonda; dois bancos encaixados na borda, com a ponta aparecendo do lado de fora, e um solto para quem rema;
// três cores: uma por dentro, outra por fora e a terceira na cinta da borda. Não há emenda de tábua: o veio corre o barco inteiro
const CANOA={dentro:'#7f9c84',fora:'#fff3da',cinta:'#c2402f',crua:'#c2935c'};
function canoaMesh(b){
 const{V,C,tri,quad,box,tube,ring}=meshKit(),L=b.zf-b.za,n=20,Z=s=>{const t=s/n;return b.za+L*(.45*t+.55*(.5-.5*Math.cos(Math.PI*t)))},mi=(a,c,t)=>a+(c-a)*t;
 // e: quanto falta para cada ponta (0 no meio, 1 na ponta); a proa é caída para a frente, a popa é reta
 const pr=z=>Math.max(0,(z-b.zm)/(b.zf-b.zm)),po=z=>Math.max(0,(b.zp-z)/(b.zp-b.za)),cin=z=>.045+.06*(1-Math.max(pr(z),po(z)));
 // por fora, pintado (sem veio), de cima para baixo: [parte da meia boca, quanto some nas pontas, altura, quanto a proa recua]
 const FORA=[[1,0,0,0],[1.01,.1,1,.03],[.99,.42,.1,.19],[.88,.8,-.04,.23],[.56,.95,-.115,.3],[0,0,-.125,.32]],
  fo=(k,z)=>{const q=FORA[k],e=Math.max(pr(z),po(z)),s=shf(b,z),y=k==0?s:k==1?s-cin(z):q[2],u=pr(z);return[hbf(b,z)*q[0]*(1-q[1]*e*e),y,z-q[3]*u*u*u]};
 // por dentro: o lado, a quina e o fundo. 86% da meia boca é o que o resto do jogo usa como chão
 const DENTRO=[[1,0],[.985,.07],[.87,.3],[.6,.6],[0,0]],de=(k,z)=>{const q=DENTRO[k],e=Math.max(pr(z),po(z)),s=shf(b,z),f=pisof(b,z);return[(hbf(b,z)-.034)*q[0]*(1-q[1]*e*e),[s,mi(f,s,.5),mi(f,s,.16),f+.004,f][k],z]};
 // veio: uma tábua só na textura de madeira (material 1), sem a linha de emenda
 const ux=z=>(z-b.za)/L*1.95+.04,vy=k=>k&1?.124:.02,uv=(z0,z1,k)=>[[ux(z0),vy(k)],[ux(z1),vy(k)],[ux(z1),vy(k+1)],[ux(z0),vy(k+1)]];let R=5;const rn=()=>(R=(R*16807)%2147483647)/2147483647;
 const lado=(f,k,z0,z1,d,cor)=>{const m=p=>[p[0]*d,p[1],p[2]];quad(m(f(k,z0)),m(f(k,z1)),m(f(k+1,z1)),m(f(k+1,z0)),cor,f==fo?0:1,uv(z0,z1,k))};
 const zi=-3.74,zj=3.5;   // onde acaba o oco: dali para as pontas o tronco é maciço
 for(let s=0;s<n;s++){const z0=Z(s),z1=Z(s+1);for(const d of[-1,1]){for(let k=0;k<5;k++)lado(fo,k,z0,z1,d,k?k>2?mix(CANOA.fora,'#5f6f5a',.45):CANOA.fora:CANOA.cinta);
   const a=Math.max(z0,zi),c=Math.min(z1,zj);if(c-a>.01){for(let k=0;k<4;k++)lado(de,k,a,c,d,mix(mix(CANOA.dentro,'#4f5b45',k>1?.16:0),'#3a3226',rn()*.13));
    // a borda, com a madeira gasta aparecendo
    const g=z=>[[(hbf(b,z)-.034)*d,shf(b,z),z],[hbf(b,z)*d,shf(b,z),z]],[p,q]=g(a),[r,t]=g(c);quad(p,r,t,q,CANOA.crua,1,uv(a,c,0))}}}
 // as duas pontas maciças: bico da proa e popa, com a parede onde o oco termina
 for(const[z0,z1,e]of[[zj,b.zf,1],[b.za,zi,-1]]){const N=4;for(let i=0;i<N;i++){const a=mi(z0,z1,i/N),c=mi(z0,z1,(i+1)/N),y=z=>shf(b,z)+.012;quad([-hbf(b,a),y(a),a],[-hbf(b,c),y(c),c],[hbf(b,c),y(c),c],[hbf(b,a),y(a),a],CANOA.cinta,1,uv(a,c,0))}
  const z=e>0?zj:zi,w=hbf(b,z)-.03,P=[0,1,2,3,4].map(k=>de(k,z));for(let k=0;k<4;k++)quad([-P[k][0],P[k][1]+(k?0:.012),z],[P[k][0],P[k][1]+(k?0:.012),z],[P[k+1][0],P[k+1][1],z],[-P[k+1][0],P[k+1][1],z],mix(CANOA.dentro,'#3a3226',.1+.05*k),1,[[.3,.02],[.5,.02],[.5,.12],[.3,.12]])}
 // espelho da popa, que afina para baixo
 for(let k=0;k<5;k++){const p=fo(k,b.za),q=fo(k+1,b.za);quad([-p[0],p[1],b.za],[p[0],p[1],b.za],[q[0],q[1],b.za],[-q[0],q[1],b.za],k?CANOA.fora:CANOA.cinta,0,[[.3,.02],[.5,.02],[.5,.12],[.3,.12]])}
 // furo do bico, por onde passa o cabo da poita
 tube([0,shf(b,3.72)+.008,3.72],[0,shf(b,3.72)+.016,3.72],.022,'#3a2c20',0,8);
 // água de dentro
 {const f=b.fy+.015,g=8,A=-3.4,B=3.1;for(let s=0;s<g;s++){const z0=mi(A,B,s/g),z1=mi(A,B,(s+1)/g),a=hbf(b,z0)*.9,e=hbf(b,z1)*.9;quad([-a,f,z0],[-e,f,z1],[e,f,z1],[a,f,z0],'#3f8a94',5,[[-a,z0],[-e,z1],[e,z1],[a,z0]])}}
 // bancos: os da proa e do meio entram na borda em rabo de andorinha; o de trás é solto e fica um pouco torto
 for(const z of[2.3,0]){const w=hbf(b,z);box(-w+.02,.25,z-.12,w-.02,.285,z+.12,CANOA.crua,1);for(const d of[-1,1]){const x0=d*(w-.03),x1=d*(w+.009);box(Math.min(x0,x1),.25,z-.075,Math.max(x0,x1),.287,z+.075,CANOA.crua,1)}}
 {const w=hbf(b,-1.92)-.05;quad([-w,.29,-2.06],[w,.29,-2.03],[w,.29,-1.79],[-w,.29,-1.81],CANOA.crua,1,[[0,.02],[1,.02],[1,.12],[0,.12]]);quad([-w,.29,-1.81],[w,.29,-1.79],[w,.255,-1.79],[-w,.255,-1.81],mix(CANOA.crua,'#3a2c20',.3),1,[[0,.02],[1,.02],[1,.06],[0,.06]])}
 // furo do mastro no banco da proa e a cuia de tirar água
 {const f=(x,z,y,r,h)=>{for(let j=0;j<8;j++){const a=j*.7854,e=a+.7854;tri([x,y,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(e)*r,y,z+Math.sin(e)*r],C(h),0,[[0,0],[1,0],[1,1]])}};f(0,2.34,.287,.03,'#2c2118');
  const cx=.19,cz=.3,cy=b.fy+.01;for(let j=0;j<10;j++){const a=j*.62832,e=a+.62832,P=(t,r,y)=>[cx+Math.cos(t)*r,cy+y,cz+Math.sin(t)*r];quad(P(a,.035,0),P(e,.035,0),P(e,.085,.07),P(a,.085,.07),'#8a5a30');quad(P(a,.03,.008),P(e,.03,.008),P(e,.08,.071),P(a,.08,.071),'#4f321b')}f(cx,cz,cy+.01,.032,'#3f2715')}
 // lampião no banco da proa e o cabo enrolado
 const l=b.lamp;tube([l[0],.285,l[2]],[l[0],l[1]+.14,l[2]],.012,'#4c565c');box(l[0]-.05,l[1]-.12,l[2]-.05,l[0]+.05,l[1]+.02,l[2]+.05,'#ffe6a0',7);for(const[a,c]of[[.02,.05],[-.15,-.12]])box(l[0]-.065,l[1]+a,l[2]-.065,l[0]+.065,l[1]+c,l[2]+.065,'#39454c');ring(l[0],l[1]+.09,l[2],.045,.008,'#39454c');
 const y=pisof(b,2.62);ring(.02,y+.055,2.62,.1,.016,'#cdb98a','y');ring(0,y+.022,2.62,.125,.016,'#bda878','y');return new Float32Array(V)}
// A lancha oceânica de pesca esportiva. Desenho nosso, a partir do que essas lanchas têm em comum: proa alta, aberta e lançada para a frente; borda que desce numa curva até a popa baixa;
// casa baixa com o vidro escuro em volta; ponte aberta com teto, torre de tubos em cima; popa livre, de teca, com a cadeira no meio. Sem marca e sem nome. Popa em z negativo, que é para onde se olha
const OCEANICA={lado:'#1f5480',fundo:'#5f2b28',branco:'#f4f6f3',dentro:'#e7ecea',gel:'#dfe6e4',vidro:'#20323c',jan:'#2f5566',teca:'#bd8d5c',tecb:'#a5744a',tubo:'#dfe8ea',aco:'#c3ced2',preto:'#20282e',pano:'#41708c'};
function oceanicaMesh(b){
 const{V,C,tri,quad,box,tube}=meshKit(),T=OCEANICA,es=d=>p=>[p[0]*d,p[1],p[2]],par=f=>{f(es(1));f(es(-1))},mi=(a,c,t)=>a+(c-a)*t,pc=(p,q,r,h='tubo',n=4)=>tube(p,q,r,T[h]||h,2,n),dois=(p,q,r,h,n)=>par(m=>pc(m(p),m(q),r,h,n));
 // casco: cada altura tem o seu comprimento, da linha d'água (zw) até o bico (zf). É isso que abre e lança a proa. Abaixo da água o lado desce a prumo, porque o mar é recortado ali
 const zb=(y,s)=>b.zw+(b.zf-b.zw)*Math.pow(Math.max(0,y)/s,1.45),haste=(z,s)=>z<=b.zw?-9:s*Math.pow((z-b.zw)/(b.zf-b.zw),1/1.45),larg=(z,y,s)=>hbf(b,z>b.zm?b.zm+(z-b.zm)*(b.zf-b.zm)/(zb(y,s)-b.zm):z);
 const Z=[-6.6,-5.5,-4.4,-3.5,-3.1,-2.6,-2.1,-1.7,-.5,.7,1.8,2.8,3.7,4.5,5.2,5.8,6.35,6.85,7.3,7.65,7.9],cv=(k,z)=>{const s=shf(b,z),y=Math.max([s+.035,s-.055,mi(.22,s,.52),.22,.1,-.7][k],haste(z,s));return k<2?[hbf(b,z)+.035,Math.max(y,[s+.035,s-.055][k]),z]:[Math.min(hbf(b,z)+.03,larg(z,y,s)*(k>4?.985:1)+(k==3||k==4?.008:0)),y,z]},COR=[T.branco,T.lado,T.lado,T.branco,T.fundo];
 for(let i=0;i<Z.length-1;i++)for(let k=0;k<5;k++)par(m=>quad(m(cv(k,Z[i])),m(cv(k,Z[i+1])),m(cv(k+1,Z[i+1])),m(cv(k+1,Z[i])),COR[k],3,[[Z[i],k],[Z[i+1],k],[Z[i+1],k+1],[Z[i],k+1]]));
 for(let i=8;i<Z.length-5;i++)par(m=>quad(m(cv(5,Z[i])),m(cv(5,Z[i+1])),[0,-.95+.25*Math.pow(Math.max(0,Z[i+1]-.7)/5.6,2),Z[i+1]],[0,-.95+.25*Math.pow(Math.max(0,Z[i]-.7)/5.6,2),Z[i]],T.fundo,3));
 // espelho da popa, com o risco da porta por onde entra o peixe grande e as duas saídas do motor
 for(let k=0;k<5;k++){const p=cv(k,b.za),q=cv(k+1,b.za);quad([-p[0],p[1],b.za],p,q,[-q[0],q[1],b.za],COR[k],3)}
 const ri=(x0,y0,x1,y1,z,c=T.preto)=>quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],c);
 for(const x of[.72,1.62])ri(x,.72,x+.016,1.3,b.za-.008,'#0f2a42');ri(.72,.72,1.636,.736,b.za-.008,'#0f2a42');for(const x of[-1.55,1.55])tube([x,.26,b.za+.05],[x,.26,b.za-.1],.1,T.preto,0,7);
 // entrada de ar do motor, dos dois lados
 par(m=>{for(let i=0;i<3;i++){const y=1.02+i*.11,X=z=>hbf(b,z)+.016;quad(m([X(-2.5),y,-2.5]),m([X(-1.5),y+.03,-1.5]),m([X(-1.5),y+.09,-1.5]),m([X(-2.35),y+.06,-2.35]),'#10202c')}});
 // popa de pesca: tábuas da borda, acolchoado, parede, chão e os dois alçapões
 const P=[-6.34,-5.5,-4.4,-3.5,-3.1],be=z=>hbf(b,z)-.24,te=[[0,0],[1,0],[1,.25],[0,.25]];
 for(let i=0;i<4;i++){const a=P[i],c=P[i+1],s=shf(b,a)+.036,r=shf(b,c)+.036;par(m=>{quad(m([be(a),s,a]),m([be(c),r,c]),m([hbf(b,c)+.03,r,c]),m([hbf(b,a)+.03,s,a]),T.teca,1,[[a,.01],[c,.01],[c,.25],[a,.25]]);
   quad(m([be(a),s,a]),m([be(c),r,c]),m([be(c)-.03,r-.26,c]),m([be(a)-.03,s-.26,a]),T.gel);quad(m([be(a)-.01,s-.26,a]),m([be(c)-.01,r-.26,c]),m([be(c)-.05,b.fy,c]),m([be(a)-.05,b.fy,a]),T.dentro)});
  quad([-be(a)+.05,b.fy,a],[-be(c)+.05,b.fy,c],[be(c)-.05,b.fy,c],[be(a)-.05,b.fy,a],T.teca,1,[[a,-be(a)*1.7],[c,-be(c)*1.7],[c,be(c)*1.7],[a,be(a)*1.7]])}
 {const a=P[0],s=shf(b,a)+.036,w=be(a),h=hbf(b,b.za)+.03;quad([-h,s,b.za-.02],[h,s,b.za-.02],[hbf(b,a)+.03,s,a],[-hbf(b,a)-.03,s,a],T.teca,1,[[0,.01],[4.4,.01],[4.4,.25],[0,.25]]);quad([-w,s,a],[w,s,a],[w-.03,s-.26,a+.03],[-w+.03,s-.26,a+.03],T.gel);quad([-w+.01,s-.26,a+.01],[w-.01,s-.26,a+.01],[w-.05,b.fy,a+.01],[-w+.05,b.fy,a+.01],T.dentro);
  for(const x of[.72,1.62])ri(x,b.fy,x+.014,s-.27,a+.018,'#8fa0a8')}
 const al=(x0,z0,x1,z1)=>{const y=b.fy+.011,l=(a,c,e,f)=>quad([a,y,c],[e,y,c],[e,y,f],[a,y,f],'#5d3f28');l(x0,z0,x1,z0+.022);l(x0,z1-.022,x1,z1);l(x0,z0,x0+.022,z1);l(x1-.022,z0,x1,z1);box((x0+x1)/2-.05,y,z0+.09,(x0+x1)/2+.05,y+.008,z0+.13,T.aco,2)};al(-1.5,-5.35,-.6,-4.5);al(.6,-5.35,1.5,-4.5);
 // viveiro no meio do espelho, com a janela da água
 box(-.6,b.fy,-6.36,.6,1.27,-6.1,T.branco);box(-.62,1.27,-6.345,.62,1.3,-6.08,T.gel);ri(-.42,.9,.42,1.16,-6.09,'#5fb2bd');ri(-.42,.9,.42,1,-6.085,'#3d8f9e');
 // convés da frente: fechado, abaulado no meio; a casa fica em cima dele. Escotilha, guincho, ferro e o bico por onde a amarra corre
 for(let i=4;i<Z.length-1;i++){const a=Z[i],c=Z[i+1],q=(z,x)=>[x,shf(b,z)+.036+.13*(1-Math.pow(x/(hbf(b,z)+.04),2))*hbf(b,z)/b.b,z];par(m=>{const u=z=>z<1.9?1.5:hbf(b,z)*.5,n=z=>hbf(b,z)+.035;if(a>=1.8)quad(q(a,0),q(c,0),m(q(c,u(c+.2))),m(q(a,u(a+.2))),T.gel,3,[[a,0],[c,0],[c,1],[a,1]]);quad(m(q(a,u(a+.2))),m(q(c,u(c+.2))),m(q(c,n(c))),m(q(a,n(a))),T.branco,3,[[a,1],[c,1],[c,2],[a,2]])})}
 // a parede entre a popa e esse convés acompanha o abaulado dele: reta, deixava uma fresta por onde se via o casco por fora
 {const z=-3.1,h=hbf(b,z)+.035,y=x=>shf(b,z)+.036+.13*(1-Math.pow(x/(h+.005),2))*hbf(b,z)/b.b;par(m=>quad(m([1.5,b.fy,z]),m([2.5,b.fy,z]),m([h,y(h),z]),m([1.5,y(1.5),z]),T.dentro))}
 {const d=z=>shf(b,z)+.15;box(-.36,d(4.9),4.6,.36,d(4.9)+.07,5.25,T.vidro,6);box(-.17,d(6.6)-.08,6.4,.17,d(6.6)+.12,6.7,T.aco,2);tube([-.24,d(6.6)+.04,6.55],[.24,d(6.6)+.04,6.55],.09,T.aco,2,6);box(-.13,2.4,7.1,.13,2.49,8.35,T.branco,3);pc([0,2.43,7.7],[0,2.3,8.5],.035,'aco');pc([-.26,2.16,8.34],[.26,2.16,8.34],.03,'aco');pc([0,2.16,8.34],[0,2.36,8.44],.03,'aco')}
 // casa: quatro alturas. De baixo para cima: parede, peitoril, topo do vidro, teto. Cada uma com [popa, canto, quina da frente, meio]
 const N=[[[1.74,1.5,-3.1],[1.74,1.5,1.25],[1.28,1.62,3.75],[0,1.75,4.05]],[[1.71,2.06,-3.1],[1.7,2.06,1.1],[1.22,2.06,3.2],[0,2.06,3.46]],[[1.63,2.74,-3.1],[1.6,2.74,.72],[1.12,2.74,2.02],[0,2.74,2.22]],[[1.6,3.02,-3.1],[1.56,3.02,.55],[1.07,3.02,1.68],[0,3.02,1.86]]];
 // pano de vidro um palmo para dentro do escuro em volta. a, c: parte do comprimento, de 0 a 1
 const vid=(p,q,r,t,a,c,m)=>{const e=(u,v)=>[0,1,2].map(j=>mi(mi(p[j],q[j],u),mi(t[j],r[j],u),v)),L=[e(a,.14),e(c,.14),e(c,.88),e(a,.88)],A=[0,1,2].map(j=>L[1][j]-L[0][j]),B=[0,1,2].map(j=>L[3][j]-L[0][j]);let n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];const k=.018/Math.hypot(...n)*(n[0]+n[2]>0?1:-1);n=n.map(v=>v*k);quad(...L.map(o=>m(o.map((v,j)=>v+n[j]))),T.jan,6)};
 for(let k=0;k<3;k++)for(let i=0;i<3;i++){const[p,q]=[N[k][i],N[k][i+1]],[r,t]=[N[k+1][i+1],N[k+1][i]];if(k!=1){par(m=>quad(m(p),m(q),m(r),m(t),T.branco,3));continue}
  if(i){par(m=>{quad(m(p),m(q),m(r),m(t),T.vidro);vid(p,q,r,t,i>1?.07:.1,i>1?.97:.9,m)});continue}const g=[mi(1.71,1.7,.22),2.06,-2.15],h=[mi(1.63,1.6,.1),2.74,-2.75];par(m=>{quad(m(p),m(g),m(h),m(t),T.branco);quad(m(g),m(q),m(r),m(h),T.vidro);vid(g,q,r,h,.1,.5,m);vid(g,q,r,h,.55,.93,m)})}
 quad([-1.74,b.fy,-3.11],[1.74,b.fy,-3.11],[1.6,3.02,-3.11],[-1.6,3.02,-3.11],T.branco);ri(-.5,.82,.2,2.66,-3.125,T.vidro);quad([-.47,.85,-3.13],[.17,.85,-3.13],[.17,2.63,-3.13],[-.47,2.63,-3.13],T.vidro,6);quad([.5,1.95,-3.13],[1.42,1.95,-3.13],[1.38,2.6,-3.13],[.5,2.6,-3.13],T.vidro,6);pc([.1,1.5,-3.16],[.1,1.95,-3.16],.014);
 // banco virado para a popa, bancada das iscas com gavetas e pia, degrau e escada da ponte
 box(-1.6,b.fy,-3.6,-.6,1.16,-3.1,T.branco);box(-1.58,1.16,-3.58,-.62,1.205,-3.13,T.pano);box(-1.58,1.36,-3.17,-.62,1.82,-3.11,T.pano);box(.35,b.fy,-3.6,1.6,1.62,-3.1,T.branco);box(.32,1.62,-3.62,1.63,1.655,-3.1,T.aco);for(const[x,y,X,Y]of[[.42,.95,.94,1.24],[.42,1.29,.94,1.55],[1.02,.85,1.53,1.55]]){ri(x,y,X,Y,-3.608,'#b9c6c8');ri(x+.012,y+.012,X-.012,Y-.012,-3.614,T.branco)}box(1.74,b.fy,-3.42,2.13,1.12,-3.1,T.branco,3);
 for(const x of[1.76,2.1])pc([x,1.12,-3.78],[x,3.95,-3.36],.022);for(let i=0;i<6;i++){const y=1.22+i*.32,z=-3.78+.42*(y-1.12)/2.83;pc([1.76,y,z],[2.1,y,z],.017)}for(const x of[1.76,2.1])pc([x,1.12,-3.78],[x,b.fy,-3.83],.022);
 // laje com a frente afinada: o piso da ponte e o teto dela
 const laje=(y0,y1,L,cor)=>{const n=L.length;for(const y of[y0,y1])for(let i=0;i<n-1;i++){const[a,c]=[L[i],L[i+1]];quad([-a[0],y,a[1]],[a[0],y,a[1]],[c[0],y,c[1]],[-c[0],y,c[1]],cor,3,[[0,a[1]],[2*a[0],a[1]],[2*a[0],c[1]],[0,c[1]]])}for(let i=0;i<n-1;i++)par(m=>quad(m([L[i][0],y0,L[i][1]]),m([L[i+1][0],y0,L[i+1][1]]),m([L[i+1][0],y1,L[i+1][1]]),m([L[i][0],y1,L[i][1]]),cor,3));for(const a of[L[0],L[n-1]])quad([-a[0],y0,a[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[-a[0],y1,a[1]],cor,3)};
 laje(3,3.1,[[1.84,-3.35],[1.84,.45],[1.2,1.98]],T.branco);
 // resguardo da ponte: por fora, por dentro e a borda de cima
 {const G=[[1.82,-2.35,3.42,1.8,-2.2],[1.82,.4,3.74,1.76,.3],[1.17,1.95,3.78,1.12,1.6]],e=.06,se=(a,c,m,w)=>{quad(m([a[0],3.1,a[1]]),m([c[0],3.1,c[1]]),m([c[3],c[2],c[4]]),m([a[3],a[2],a[4]]),T.branco);quad(m([a[0]-e,3.1,a[1]-w]),m([c[0]-e,3.1,c[1]-w]),m([c[3]-e,c[2],c[4]-w]),m([a[3]-e,a[2],a[4]-w]),T.dentro);quad(m([a[3],a[2],a[4]]),m([c[3],c[2],c[4]]),m([c[3]-e,c[2],c[4]-w]),m([a[3]-e,a[2],a[4]-w]),T.gel)};par(m=>{se(G[0],G[1],m,0);se(G[1],G[2],m,.05)});const c=G[2],f=(x,y,z)=>[[-x,y,z],[x,y,z]];for(const[w,k]of[[0,T.branco],[.07,T.dentro]]){const[a,d]=f(c[0],3.1,c[1]-w),[g,h]=f(c[3],c[2],c[4]-w);quad(a,d,h,g,k)}const[a,d]=f(c[3],c[2],c[4]),[g,h]=f(c[3],c[2],c[4]-.07);quad(a,d,h,g,T.gel);par(m=>quad(m([1.82,3.1,-2.35]),m([1.76,3.1,-2.35]),m([1.74,3.42,-2.2]),m([1.8,3.42,-2.2]),T.gel))}
 // painel do comando com as telas apagadas, banco da frente e as duas cadeiras de quem acompanha
 {const y=3.98,w=.72;box(-w,3.1,-1.84,w,y-.1,-1.3,T.branco);quad([-w,y-.1,-1.84],[w,y-.1,-1.84],[w,y+.3,-1.42],[-w,y+.3,-1.42],T.gel);quad([-w,y-.1,-1.3],[w,y-.1,-1.3],[w,y+.3,-1.42],[-w,y+.3,-1.42],T.branco,3);par(m=>tri(m([w,y-.1,-1.84]),m([w,y-.1,-1.3]),m([w,y+.3,-1.42]),C(T.branco),3,[[0,0],[1,0],[1,1]]));const L=(x0,x1,a,c,k)=>{const q=(x,u)=>[x,mi(y-.1,y+.3,u)+.012,mi(-1.84,-1.42,u)-.012];quad(q(x0,a),q(x1,a),q(x1,c),q(x0,c),k)};L(-.64,-.2,.4,.94,T.preto);L(-.16,.16,.5,.94,T.preto);L(.2,.64,.4,.94,T.preto);L(-.6,-.24,.46,.88,'#24505c');L(.24,.6,.46,.88,'#24505c');pc([.34,y-.02,-1.78],[.34,y+.14,-1.86],.014,'preto');pc([.44,y-.02,-1.78],[.44,y+.14,-1.86],.014,'preto')}
 box(-1.3,3.1,-.75,1.3,3.46,-.15,T.branco,3);box(-1.28,3.46,-.73,1.28,3.53,-.17,T.pano);
 for(const x of[-1.15,1.15]){pc([x,3.1,-2.55],[x,3.72,-2.55],.05,'aco');box(x-.26,3.72,-2.8,x+.26,3.82,-2.32,T.gel);box(x-.25,3.82,-2.86,x+.25,4.34,-2.78,T.gel)}
 // teto da ponte, com a caixa dos rádios por baixo, e a luz que ilumina a popa
 dois([1.79,3.5,-2.15],[1.62,5.2,-2.6],.032);dois([1.72,3.74,.4],[1.45,5.2,.1],.032);laje(5.2,5.29,[[1.72,-2.95],[1.72,.1],[1.15,.95]],T.branco);box(-.62,5.03,-1.5,.62,5.2,-1.15,T.gel);
 {const[x,y,z]=b.lamp;box(x-.13,y-.06,z-.05,x+.13,y+.04,z+.05,'#ffe6a0',7);box(x-.15,y+.04,z-.07,x+.15,y+.1,z+.07,'#39454c');pc([x,y+.1,z],[x,5.2,z],.02,'aco')}
 // torre: quatro pernas que fecham para cima, travessas, a plataforma com o parapeito, o segundo comando e o toldo com o radar e as antenas
 const pe=(y,f)=>y<7.3?[mi(1.62,.76,(y-5.29)/2.01),y,f?mi(.35,-.46,(y-5.29)/2.01):mi(-2.7,-1.9,(y-5.29)/2.01)]:[mi(.76,.66,(y-7.3)/2.05),y,f?mi(-.46,-.55,(y-7.3)/2.05):mi(-1.9,-1.75,(y-7.3)/2.05)],cin=(y,r,fecha)=>{const a=pe(y,0),c=pe(y,1);dois(a,c,r);pc([-c[0],y,c[2]],c,r);if(fecha)pc([-a[0],y,a[2]],a,r)};
 for(const f of[0,1]){dois(pe(5.29,f),pe(7.3,f),.034);dois(pe(7.3,f),pe(9.35,f),.027)}cin(6.3,.022,1);cin(8.28,.022,1);box(-.84,7.24,-1.98,.84,7.3,-.38,T.gel,3);laje(9.35,9.4,[[.78,-1.88],[.78,-.42]],T.branco);
 for(let i=0;i<5;i++){const y=5.65+i*.33,x=pe(y,0)[0],z=pe(y,0)[2];if(Math.abs(y-6.3)>.1)pc([-x,y,z],[-x+.34,y,z],.014)}box(-.3,8.02,-.6,.3,8.2,-.44,T.branco,3);tube([0,9.4,-1.2],[0,9.6,-1.2],.3,T.branco,0,8);for(let j=0;j<8;j++){const a=j*.7854,e=a+.7854;tri([0,9.63,-1.2],[Math.cos(a)*.3,9.6,-1.2+Math.sin(a)*.3],[Math.cos(e)*.3,9.6,-1.2+Math.sin(e)*.3],C(T.branco),0,[[0,0],[1,0],[1,1]])}dois([.7,9.4,-1.8],[.84,12,-2.3],.012,'branco',3);
 // cadeira de briga, virada para a popa: pé, assento e encosto de ripas, braços, apoio dos pés e o copo da vara
 {const z=-4.35;tube([0,b.fy,z],[0,b.fy+.03,z],.26,T.aco,2,8);tube([0,b.fy,z],[0,1.3,z],.075,T.aco,2,8);for(let i=0;i<4;i++)box(-.29,1.3,z-.28+i*.145,.29,1.34,z-.155+i*.145,i%2?T.teca:T.tecb,1);for(let i=0;i<3;i++)box(-.28+i*.19,1.36,z+.27,-.1+i*.19,1.98,z+.31,i%2?T.tecb:T.teca,1);par(m=>{pc(m([.3,1.32,z+.24]),m([.33,1.62,z+.24]),.016,'aco');pc(m([.33,1.3,z-.22]),m([.33,1.62,z-.22]),.016,'aco');pc(m([.17,1.31,z-.24]),m([.17,.98,z-.58]),.02,'aco')});for(const d of[-1,1])box(d*.34-.045,1.62,z-.27,d*.34+.045,1.65,z+.28,T.teca,1);for(const q of[0,1])box(-.27,.93+q*.1,z-.62+q*.06,.27,.96+q*.1,z-.52+q*.06,T.teca,1);tube([0,1.34,z-.24],[0,1.46,z-.3],.03,T.preto,0,6)}
 // porta-varas embutidos na borda e no espelho: os quatro de trás são os das varas prontas (PORTA, bordo.js)
 par(m=>{for(const z of[-6,-5,-4.05]){const x=hbf(b,z)-.1,y=shf(b,z)+.036;tube(m([x,y-.01,z]),m([x+.012,y+.022,z-.006]),.036,T.aco,2,6)}});for(const x of[-1.3,1.3])tube([x,1.376,-6.47],[x,1.408,-6.478],.036,T.aco,2,6);
 // guarda-corpo da proa
 {const R=z=>[hbf(b,z)-.07,shf(b,z)+.5,z],L=[2.5,4,5.4,6.6,7.5],s=[1.98,shf(b,1.5)+.04,1.5];dois([hbf(b,1.5)-.08,s[1],1.5],R(2.5),.02);for(let i=0;i<4;i++)dois(R(L[i]),R(L[i+1]),.02);pc([-R(7.5)[0],R(7.5)[1],7.5],R(7.5),.02);for(const z of L)dois([R(z)[0],shf(b,z)+.03,z],R(z),.015,'aco',3)}
 return new Float32Array(V)}
function boatMesh(i){
 const b=B3[i];if(b.sp)return canoaMesh(b);if(b.sq)return oceanicaMesh(b);const{V,C,tri,quad,box,tube,ring,win}=meshKit();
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
 const casa=()=>{const c=CABINE[i],d=c.d;cabine({quad},...d.slice(0,3),d[3],d[4],c.z,['','','','#f0ece0','#eef1ee'][i],i==3?1:4,[...c.v,...(c.porta?[c.porta]:[])]);for(const[a,b,e,f]of c.v)for(const[x,y,X,Y]of[[a-.04,b-.04,e+.04,b],[a-.04,f,e+.04,f+.04],[a-.04,b,a,f],[e,b,e+.04,f]])box(x,y,c.z,X,Y,c.z+.03,i==3?'#8a5a34':'#5a666c')};
 if(i==3){tube([-1.1,1.5,3.4],[-1.1,8,3.4],.09,'#a8733f',1,8);tube([-1.1,3.6,3.4],[.9,6.6,5.6],.06,'#b98450',1);tube([-1.1,7.8,3.4],[.9,6.6,5.6],.014,'#4a3f34');tube([-1.1,7.8,3.4],[0,2.75,6.3],.016,'#4a3f34');tube([.9,6.55,5.6],[.9,4.4,5.6],.012,'#4a3f34');box(.84,4.2,5.54,.96,4.4,5.66,'#39454c');for(const d of[-1,1])tube([-1.1,7.6,3.4],[d*2,2.2,-.5],.014,'#4a3f34');
  casa();box(-1.8,3.9,-6.9,1.8,4.05,-2.1,'#c84a3c');ring(-1.02,2.05,-2.33,.25,.065,['#ff6a4a','#f4f1e6']);
  box(-.55,1.5,3.9,.75,1.75,4.3,'#5a666c',4);tube([-.6,1.95,4.1],[.8,1.95,4.1],.17,'#8a5a34',1,10);box(-.68,1.5,3.95,-.58,2.2,4.25,'#4a565c',4);box(.78,1.5,3.95,.88,2.2,4.25,'#4a565c',4);
  for(let q=0;q<9;q++){const x=-1.75+(q%3)*.22,z=.3+(q/3|0)*.4;box(x-.05,1.5,z,x+.32,1.72+((q*7)%4)*.05,z+.42,q%2?'#2f8a6a':'#257358',8)}for(let q=0;q<4;q++)ring(-1.6+q*.25,1.9,.5+q*.22,.07,.06,q%2?'#ff9a3c':'#ffd23f','y');for(let z=-1;z<5.6;z+=1.1)for(const d of[-1,1])box(d*(hbf(b,z)-.13)-.04,1.5,z,d*(hbf(b,z)-.13)+.04,shf(b,z),z+.1,'#c9bd9c',1);bol(.9,1.5,2.9,1.2);box(1.05,1.5,.2,1.7,1.95,1.1,'#eef1ee',3);box(1.02,1.95,.17,1.73,2.02,1.13,'#c3ced2',3)}
 if(i==4){const R=(z,d,h)=>[d*(hbf(b,z)-.12),shf(b,z)+h,z];for(const d of[-1,1])for(let z=-2;z<13;z+=1.05){const e=Math.min(13.1,z+1.05);tube(R(z,d,.55),R(e,d,.55),.028,'#eef4f5');tube(R(z,d,.28),R(e,d,.28),.02,'#dfe8ea');tube(R(z,d,0),R(z,d,.55),.024,'#dfe8ea');box(d*(hbf(b,z)-.2)-.05,4.6,z-.05,d*(hbf(b,z)-.2)+.05,shf(b,z),z+.05,'#c3ccc8',4)}
  tube([-1.1,5.1,9.6],[1.2,5.1,9.6],.32,'#5a666c',4,10);for(const x of[-1.3,1.2])box(x-.1,4.6,9.2,x+.2,5.5,10,'#ffb52a',4);for(const d of[-1,1]){for(const z of[7.9,8.4])tube([d*2.6,4.6,z],[d*2.6,5.1,z],.13,'#39454c',4,8);tube([d*.5,4.72,9.8],[d*.4,4.8,12.4],.05,'#6b7880',4)}
  tube([-1.6,4.6,10],[-1.6,10.4,10],.11,'#eef1ee',4,8);tube([-2.4,9,10],[-.8,9,10],.05,'#eef1ee');tube([-1.6,10.3,10],[0,4.8,3],.018,'#4c565c');
  tube([3.1,4.6,3.4],[3.1,8.2,3.4],.24,'#ffb52a',4,8);tube([3.1,8,3.4],[1.4,9.6,10.4],.16,'#ffb52a',4,6);tube([3.1,6.2,3.4],[2.3,8.6,6.6],.07,'#c3ced2',4);tube([1.45,9.5,10.3],[1.45,7.2,10.3],.02,'#39454c');box(1.33,6.95,10.18,1.57,7.2,10.42,'#ffd23f');
  box(-3.4,4.6,3.2,-2.2,5.6,5,'#2f9a80',4);box(-3.4,4.6,1.2,-2.2,5.5,2.9,'#c84a3c',4);casa();box(-3,9.4,-13,3,12.2,-3.4,'#eef1ee',4);box(-3.9,9.35,-14.2,3.9,9.5,-2.4,'#c3ced2');for(let q=0;q<7;q++)win(-2.85+q*.83,10.3,-2.85+q*.83+.7,11.3,-3.38);tube([0,12.2,-6],[0,18,-6],.12,'#eef1ee',4);box(-1.4,15,-6.1,1.4,15.2,-5.9,'#c3ced2');box(-1,12.2,-11,1,15,-9,'#e85a34',4);ring(2.6,6.2,-2.5,.36,.09,['#ff6a4a','#f4f1e6']);bol(1.5,4.6,6.3,1.5)}
 lamp();return new Float32Array(V)}
// objetos soltos e boiando
function itemMesh(k){if(k.startsWith('guarda'))return NAMAO.malhaItem(+k[6]);if(k=='covo')return COLETA.malhaItem();const{V,C,tri,quad,box,tube,ring}=meshKit(),cyl=(r0,r1,y0,y1,h,n=12,m=0)=>{for(let j=0;j<n;j++){const a=j/n*6.2832,e=(j+1)/n*6.2832,P=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];quad(P(a,r0,y0),P(e,r0,y0),P(e,r1,y1),P(a,r1,y1),h,m,[[j*.13,y0],[j*.13+.13,y0],[j*.13+.13,y1],[j*.13,y1]].map(q=>[q[1],q[0]]))}},disc=(r,y,h,m=0,n=12)=>{for(let j=0;j<n;j++){const a=j/n*6.2832,e=(j+1)/n*6.2832;tri([0,y,0],[Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(e)*r,y,Math.sin(e)*r],C(h),m,[[0,0],[1,0],[1,1]])}};
 if(k=='balde'){cyl(.095,.13,0,.25,'#d8463a');cyl(.09,.122,.01,.25,'#8f2c26');disc(.095,.012,'#7a241f');ring(0,.25,0,.13,.009,'#ff8a78','y');for(let j=0;j<8;j++){const a=j/8*3.1416,e=(j+1)/8*3.1416;tube([Math.cos(a)*.13,.25+Math.sin(a)*.09,Math.sin(a)*.05],[Math.cos(e)*.13,.25+Math.sin(e)*.09,Math.sin(e)*.05],.005,'#c3ced2',2,5)}}
 if(k=='caixa'){box(-.17,0,-.11,.17,.13,.11,'#2f7a5a');box(-.175,.13,-.115,.175,.17,.115,'#58b889');box(-.05,.11,-.122,-.02,.155,-.112,'#e8e4d8');box(.02,.11,-.122,.05,.155,-.112,'#e8e4d8');tube([-.07,.2,0],[.07,.2,0],.011,'#1f5a42');tube([-.07,.17,0],[-.07,.2,0],.009,'#1f5a42');tube([.07,.17,0],[.07,.2,0],.009,'#1f5a42');for(let q=0;q<5;q++)box(-.13+q*.055,.171,-.07,-.095+q*.055,.174,.07,'#47a075')}
 if(k=='barril'){for(const[a,e,y0,y1]of[[.2,.25,-.32,-.1],[.25,.25,-.1,.12],[.25,.2,.12,.34]])cyl(a,e,y0,y1,'#9a6236',14,1);disc(.2,.33,'#b87c48',1);for(const[y,r]of[[-.18,.24],[.0,.256],[.2,.235],[.32,.205]])ring(0,y,0,r,.012,'#4c565c','y')}
 if(k=='caixote'){box(-.27,-.2,-.27,.27,.28,.27,'#a87848',1);for(const y of[-.2,.22])for(const z of[-.285,.27])box(-.29,y,z,.29,y+.07,z+.015,'#c99a62',1);for(const x of[-.285,.27])for(const z of[-.285,.27])box(x,-.2,z,x+.015,.29,z+.015,'#c99a62',1);box(-.29,.28,-.29,.29,.3,-.2,'#c99a62',1);box(-.29,.28,.2,.29,.3,.29,'#c99a62',1)}
 // hidrofone: maleta amarela com alto-falante, cabo enrolado e a ponta que vai para a água. hidrofone1: a mesma, com a ponta lá embaixo
 if(k=='hidrofone'||k=='hidrofone1'){box(-.1,0,-.07,.1,.13,.07,'#ffc02e');box(-.104,.05,-.074,.104,.065,.074,'#26323c');box(-.07,.13,-.05,.07,.136,.05,'#26323c');ring(-.03,.139,0,.03,.006,'#8d9da5','y');box(.03,.136,-.03,.055,.146,-.005,'#ff5d4a');tube([-.07,.13,.06],[-.07,.19,.06],.007,'#26323c');tube([.07,.13,.06],[.07,.19,.06],.007,'#26323c');tube([-.07,.19,.06],[.07,.19,.06],.009,'#26323c');
  if(k=='hidrofone'){for(let j=0;j<3;j++)ring(.21,.012+j*.018,.02,.075-j*.006,.01,'#20282e','y');tube([.21,.07,-.07],[.21,.07,.05],.018,'#c3ced2',2,8);tube([.21,.07,.05],[.21,.07,.09],.013,'#ff5d4a',0,8)}}
 if(k=='garrafa'){cyl(.045,.045,-.1,.1,'#5fb8a0');cyl(.045,.016,.1,.15,'#5fb8a0');cyl(.016,.016,.15,.2,'#8fe0c8');cyl(.018,.018,.2,.225,'#c99a62');disc(.045,-.1,'#3f8a78')}
 if(k=='boia'){cyl(.02,.17,-.17,-.06,'#ff6a3a',12);cyl(.17,.17,-.06,.07,'#ffffff',12);cyl(.17,.03,.07,.2,'#ff6a3a',12);ring(0,.22,0,.035,.01,'#39454c','z')}
 if(k=='bau'){box(-.3,-.18,-.2,.3,.12,.2,'#8a5230',1);for(let j=0;j<6;j++){const a=j/6*3.1416,e=(j+1)/6*3.1416,P=(x,t)=>[x,.12+Math.sin(t)*.14,Math.cos(t)*.2];quad(P(-.3,a),P(.3,a),P(.3,e),P(-.3,e),'#a5683c',1,[[0,j*.13],[.6,j*.13],[.6,j*.13+.13],[0,j*.13+.13]]);tri([-.3,.12,0],P(-.3,a),P(-.3,e),C('#7a4628'),1,[[0,0],[1,0],[1,1]]);tri([.3,.12,0],P(.3,a),P(.3,e),C('#7a4628'),1,[[0,0],[1,0],[1,1]])}for(const x of[-.24,.2])box(x,-.19,-.21,x+.04,.13,.21,'#ffcf4a',2);box(-.05,.02,-.225,.05,.15,-.205,'#ffd86a',2)}
 return new Float32Array(V)}
