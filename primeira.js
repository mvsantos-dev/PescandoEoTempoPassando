// Visão em primeira pessoa: céu, oceano em malha 3D, barco 3D e a vara na mão.
const RUIDO=`float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.71);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
const GLSL_COMMON=`#version 300 es
precision highp float;precision highp int;
uniform vec3 top,bot,w0,w1,lit,sunC,sd,md,cp,lampP;uniform vec2 nu;uniform vec4 cort,ban;uniform float esl;uniform float arco,mol,tdo,aur,t,nightK,cover,rain,fog,flash,sunI,moonI,mph,wind,hs,turb;uniform sampler2D pano;
${RUIDO}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
// nuvens prontas (NUV_F): r: a forma, g: o miúdo. l: quanto borra. Uma leitura no lugar de quatro a oito ruídos por ponto da tela
uniform sampler2D nuv;uniform float nlo;vec2 nv(vec2 p,float l){return textureLod(nuv,p*.0625,l).rg;}
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float by(vec2 p){return b2(p*.5)*.25+b2(p);}
vec4 pan(vec3 d){if(abs(d.y)>.24)return vec4(0);float v=d.y*(1.+d.y*d.y*.1667)/.2332+tdo;if(v<tdo-.02||v>1.)return vec4(0);return texture(pano,vec2(atan(d.x,d.z)/6.28318+.5,1.-max(v,tdo)));}
// cortina de chuva que vem de longe: cort = direção (x,z), distância (m) e força
vec3 cortina(vec3 c,vec3 d){if(cort.w<=.01)return c;vec2 h=normalize(d.xz+1e-5);float a=acos(clamp(dot(h,cort.xy),-1.,1.)),l=atan(620./max(cort.z,60.))*.95+.12,g=smoothstep(l*1.3,l*.62,a)*cort.w;if(g<=0.)return c;
 float ri=fb(vec2(atan(h.x,h.y)*26.+d.y*5.,d.y*2.5+t*.5));vec3 k=mix(bot,vec3(.36,.41,.47)*mix(vec3(1.),lit,.6),.7)*(.62+ri*.42);return mix(c,mix(k,k*.7,smoothstep(.1,.45,d.y)),g*(.5+.42*smoothstep(.75,.0,d.y)));}
// banco de nuvem de tempestade no horizonte: ban = direção (x,z), altura do topo e força. Direção zero: em volta toda, como no olho do furacão
vec3 banco(vec3 c,vec3 d){if(ban.w<=.01||d.y<-.05)return c;vec2 h=normalize(d.xz+1e-3);float l=length(ban.xy),a=mix(1.+dot(h,ban.xy),smoothstep(-.3,.85,dot(h,ban.xy)),step(.5,l)),n=fb(h*3.1+vec2(d.y*3.,t*.0125)),T=max(ban.z*a*(.66+.6*n),.001),g=smoothstep(T,T*.6,d.y)*ban.w*smoothstep(0.,.3,a);if(g<=0.)return c;
 float y=clamp(d.y/T,0.,1.),m=fb(h*8.+vec2(d.y*11.,3.));vec3 k=mix(vec3(.13,.16,.2),vec3(.5,.55,.6),clamp((m-.3)*1.1*y+y*y*.22,0.,1.))*mix(vec3(1.),lit,.92);k=mix(k,bot*.72*mix(vec3(1.),lit,.5),(1.-smoothstep(0.,.32,y))*.55);return mix(c,k+flash*.3*m,g*.95);}
vec3 iris(vec3 c,vec3 d){if(arco<=.01)return c;float x=(acos(clamp(dot(d,-sd),-1.,1.))-.7)/.052;if(x<0.||x>1.)return c;vec3 k=clamp(vec3(1.6-abs(x-.95)*3.6,1.35-abs(x-.52)*3.6,1.3-abs(x-.12)*3.4),0.,1.);return c+k*arco*.42*smoothstep(0.,.25,x)*smoothstep(1.,.8,x)*smoothstep(-.03,.05,d.y);}
vec3 polar(vec3 c,vec3 d){if(aur<=.01||d.y<.02)return c;float a=atan(d.x,d.z),e=0.;vec3 k=vec3(0.);for(int i=0;i<2;i++){float f=float(i),b=.17+f*.15+.07*sin(a*2.3+f*2.+t*.11)+.035*sin(a*5.7-t*.17+f),y=d.y-b,r=.35+.9*fb(vec2(a*9.+f*4.+sin(t*.05)*2.,t*.13+f*3.+y*1.5));float g=smoothstep(-.035,.0,y)*exp(-max(y,0.)*(7.-f*2.))*r;e=clamp(y*5.,0.,1.);k+=g*mix(vec3(.16,.95,.5),vec3(.5,.22,.8),e)*(1.-f*.35);}
 return c+k*aur*(1.-cover*.85)*smoothstep(-.55,.35,cos(a));}
${NOITE.CEU('nv(h*3.1+vec2(d.y*3.+.5*sin(t*.0785),.5*cos(t*.0785)),1.).r')}// bl: rugosidade da água que reflete. Zero no céu de verdade
float bl=0.;
vec3 sky(vec3 d,bool full){float e=max(d.y,0.);vec3 c=mix(bot,top,pow(clamp(e*1.25,0.,1.),.55));
 float s=max(dot(d,sd),0.),s2=s*s;if(sunI>0.)c+=sunC*sunI*(s2*s2*s2*.16+(s>.85?pow(s,90.)*.45:0.));
 if(full){c+=sunC*sunI*smoothstep(.99925,.9995,s)*1.5;
  if(nightK>0.&&d.y>.03&&ESCURO<.99){vec2 q=floor(vec2(atan(d.x,d.z),asin(d.y))*170.);c+=step(.9955,h2(q+300.))*nightK*(1.-cover)*(1.-ESCURO)*(.55+.45*sin(t*2.+q.x));}
  float m=ESCURO<.5?dot(d,md):0.;if(moonI>0.&&m>.7)c+=vec3(.55,.66,1.)*moonI*LUA*(pow(m,40.)*.22+pow(m,400.)*.3);
  if(m>.9988&&nightK>.02&&md.y>-.05){vec3 r=normalize(cross(vec3(0,1,0),md)),u=cross(md,r);vec2 p=vec2(dot(d,r),dot(d,u))/.049;float l=dot(p,p);if(l<1.){vec3 n=vec3(p,sqrt(1.-l));float li=smoothstep(-.08,.16,dot(n,vec3(sin(mph),0.,-cos(mph))));float cr=ns(p*4.+3.);c=mix(c,vec3(.95,.95,.87)-smoothstep(.55,.7,cr)*.17,(li*.95+.05)*nightK*(1.-cover*.8)*LUA);}}}
 c=polar(c,d);
 if(d.y>.015&&ESCURO<.99){float h=d.y+.16,l=max(nlo-1.5*log2(h),0.)+bl*2.5,th=.84-cover*.52;vec2 p=d.xz/h*1.15+nu,N=nv(p,l);float m=smoothstep(th-bl*.2,th+.2+bl*.2,N.x+mix(N.y,.5,bl)*.22);
  if(m>0.){float sh=nv(p+sd.xz*.16,l).x;vec3 cl=mix(vec3(1.),mix(top,vec3(.34,.38,.45),.65),clamp(cover*.6+(sh-.42)*1.5,0.,1.));cl=cl*mix(vec3(1.),lit,.85)+sunC*sunI*s2*s2*s2*s2*s2*.35;c=mix(c,cl*(1.-.8*ESCURO),m*(1.-ESCURO)*.94*smoothstep(.015,.12,d.y));}}
 c=mix(c,bot*mix(vec3(1.),lit,.35),clamp(fog*1.1-e*1.2,0.,.96));c=cortina(banco(c,d),d);if(full)c=iris(nevoa(c,d),d);else c=nevoaL(c,d);if(flash>.002)c+=flash*(.35+.4*fb(d.xz*3.));return c;}
// no espelho (esl) a cor sai inteira e a transparência guarda a que distância está o que foi desenhado
vec4 outc(vec3 c){if(esl>.5)return vec4(c,1./(1.+.03/gl_FragCoord.w));float N=34.;return vec4(floor(clamp(c,0.,1.)*N+by(gl_FragCoord.xy)*.92)/N,1.);}
`;
const FP=(()=>{
 let cv,gl,ok=false,P={},oc,N=128,tex=[],pano,grid,gridN,boat={},cur=-1,W=480,H=270,fc,fg,scl=2.6,low=0,fps=60;
 const st={y:0,vy:0,p:0,vp:0,r:0,vr:0,yaw:0,w:0,sl:0},look={y:0,p:0,ty:0,tp:0,base:0},Rb=[1,0,0,0,1,0,0,0,1];let C=Rb,eye=[0,1,0],ft=.7;
 const mul=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o}; // colunas
 const mv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]],mt=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
 const ry=a=>[Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)],rx=a=>[1,0,0,0,Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a)],rz=a=>[Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a),0,0,0,1];
 const CEU_V='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,1.,1.);}';
 const SKY_F=GLSL_COMMON+`uniform mat3 C;uniform float ft,asp;uniform vec2 R;out vec4 o;void main(){vec2 q=(floor(gl_FragCoord.xy)+.5)/R*2.-1.;vec3 d=normalize(C*vec3(q.x*ft*asp,q.y*ft,1.));vec3 c=sky(d,true);vec4 s=pan(d);if(s.a>.5){float em=step(s.a,.9)*nightK;c=mix(s.rgb*mix(lit,vec3(1.25),em)*(1.+flash),bot*mix(vec3(1.),lit,.5),clamp((.1+.87*(1.-exp(-fog*4.5))+rain*.3)*(1.-em*.6),0.,.97));c=nevoa(iris(cortina(c,d),d),d);}o=outc(c);}`;
 // O desenho das nuvens, feito uma vez pela placa numa imagem de 16 x 16 células que se repete sem emenda: cada camada gira e aumenta por números inteiros,
 // e o sorteio de cada célula vem do lugar dela dentro da repetição
 const NUV_F=GLSL_COMMON+`out vec4 o;float hw(vec2 i,mat2 M){vec2 u=inverse(M)*i/16.;u-=floor(u+.001);return h2(floor(M*u*16.+.5)+M[0]*37.);}
float nw(vec2 p,mat2 M,float s){vec2 x=M*p+s,i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hw(i,M),hw(i+vec2(1,0),M),f.x),mix(hw(i+vec2(0,1),M),hw(i+vec2(1,1),M),f.x),f.y);}
float fw(vec2 p,float k){return .5*nw(p,k*mat2(1,0,0,1),.3)+.25*nw(p,k*mat2(2,-1,1,2),.6)+.125*nw(p,k*mat2(4,-1,1,4),.1)+.0625*nw(p,k*mat2(7,-4,4,7),.8);}
void main(){vec2 p=gl_FragCoord.xy/64.;o=vec4(fw(p,1.),fw(p+5.3,3.),0.,1.);}`;
 function nuvens(){const T=1024,t=gl.createTexture(),f=gl.createFramebuffer(),v=gl.createVertexArray(),p=prog('#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}',NUV_F);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,11,gl.RG8,T,T);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,T,T);gl.disable(gl.DEPTH_TEST);gl.useProgram(p.p);usa=null;gl.bindVertexArray(v);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);
  gl.generateMipmap(gl.TEXTURE_2D);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.activeTexture(gl.TEXTURE0)}
 // espelho: com esp.x maior que zero tudo sai de cabeça para baixo em torno da altura esp.y, e a placa corta o que está debaixo da água.
 // Vista da mesma câmera, essa imagem cai no lugar certo da tela em água lisa: o mar só precisa ler o próprio ponto, empurrado pela inclinação da onda
 const PROJ=`uniform mat3 C;uniform vec3 cp;uniform float ft,asp;uniform vec2 esp;vec4 proj(vec3 w){float h=w.y-esp.y;if(esp.x>0.)w.y=esp.y-h;vec3 v=(w-cp)*C;const float n=.08,f=6000.;return vec4(v.x/(ft*asp),v.y/ft,esp.x>0.?esp.x*h-v.z:(v.z*(f+n)-2.*f*n)/(f-n),v.z);}`;
 const SEA_V=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 a;${PROJ}uniform sampler2D T0,T1,RA,RB;uniform vec2 LL,ven;uniform float amp,lam,yaw,hf,mt;uniform vec2 off,raiz;uniform vec3 mun,swk,swq;uniform vec4 sw0,sw1,sw2,sw3,sw4,sw5,nod;uniform vec2 vn,wo,ed;uniform vec4 eo;uniform float som[16];out vec3 wp,os;out vec2 rp,pp,ls,vz;out vec4 eu;out vec4 lo;out float hh,nq;
${ONDA.glsl()}${RUIDO}// sombra das nuvens na água em volta do barco: som[] guarda o sol dos últimos e dos próximos segundos, e o vento leva a sombra de um ponto ao outro
float sombra(vec2 p){float x=clamp((-dot(p,vn)/13.+(ns(p*.011+3.)-.5)*6.)/3.2+7.5,0.,14.99);int i=int(x);return mix(som[i],som[i+1],fract(x));}
// mt: meio ponto da textura. Sem ele a placa lê a onda meia célula para o lado e o barco não balança na água que se vê
// carta do raso (oceano.js): a altura da onda muda, e ela é lida mais adiante na malha para encurtar. mun: lugar do barco e se há raso por perto
// a primeira fileira fica no pedaço de água que a onda empurrou para baixo dos olhos (raiz): no mar grande ela sai metros do lugar, e o leque que nascesse nos olhos abriria um buraco ao lado do casco
void main(){float r=.35*exp(a.y*9.4)*step(.001,a.y),an=yaw+a.x*hf;vec2 p=raiz+vec2(sin(an),cos(an))*r;float f2=exp(-r/170.),f1=exp(-r/1500.);
 float R=length(p),m=(1.-smoothstep(58.8,84.,R))*mun.z;vec4 A=vec4(1.,0.,1.,0.),B=vec4(0.);if(mun.z>0.){vec2 g=(p*min(1.,84./max(R,1.))+mun.xy)/192.+.0078125;A=textureLod(RA,g,0.);B=textureLod(RB,g,0.);A=vec4(mix(1.,A.x,m),A.y*mun.z,mix(1.,A.z,m),A.w*mun.z);}lo=vec4(A.x,B.y*mun.z,B.x*m,A.z);ls=vec2(A.w,B.w*mun.z);
 vec2 w=p+off+ven*A.y;vec3 d=textureLod(T0,w/LL.x+mt,0.).xyz*f1;if(f2>.004)d+=textureLod(T1,w/LL.y+mt,0.).xyz*f2;d*=amp*A.x;rp=w;pp=p;d.y+=A.z*(sw0.z*sin(dot(sw0.xy,p)+sw0.w-swk.x*A.w)+sw1.z*sin(dot(sw1.xy,p)+sw1.w-swk.y*A.w)+sw2.z*sin(dot(sw2.xy,p)+sw2.w-swk.z*A.w));if(sw3.z>0.)d.y+=A.z*(sw3.z*sin(dot(sw3.xy,p)+sw3.w-swq.x*A.w)+sw4.z*sin(dot(sw4.xy,p)+sw4.w-swq.y*A.w)+sw5.z*sin(dot(sw5.xy,p)+sw5.w-swq.z*A.w));vec4 ow=onda(p);d.y+=ow.x;os=ow.yzw;hh=d.y;vz=vec2(sombra(p),ns((w-wo*4.)*.04));nq=nod.w>.01?clamp(length(p-nod.xy)-nod.z,-300.,300.):300.;{vec2 q=p+ven*A.y;eu=vec2(q.x*ed.y-q.y*ed.x,dot(q,ed)).xyxy*vec4(${LEVE.ESC})+eo;}wp=vec3(p.x+d.x*lam,d.y,p.y+d.z*lam);gl_Position=proj(wp);}`;
 const SEA_F=GLSL_COMMON+`precision highp sampler2D;
#ifdef NOITE
uniform vec4 mex;
#endif
in vec3 wp,os;in vec2 rp,pp,ls,vz;in vec4 lo,eu;in float hh,nq;uniform sampler2D T0,T1,S0,S1,esu;uniform vec4 ris;uniform vec2 ed;uniform vec2 LL,ven;uniform vec3 swk,swq;uniform vec4 nod,nco,nog,lz[4],lzc[4];uniform float amp,raj,mt,pix,bio,leite;uniform vec2 wo;uniform vec4 sw0,sw1,sw2,sw3,sw4,sw5;uniform mat3 Rb;uniform vec3 bp;uniform vec4 hull;uniform vec2 pop;uniform vec3 ring;uniform mat3 C;uniform float ft,asp,esm,esn,sol,lua,onl,tope,ond;uniform sampler2D esT,colT;uniform vec4 colk;uniform vec2 esR;out vec4 o;
// luz da água. Fresnel exato para n = 1,333. sg: inclinação das rugas que o pixel não separa (Cox e Munk 1954: variância 0,003 + 0,00512 U);
// a média do reflexo numa água enrugada segue Bruneton, Neyret e Holzschuch 2010. Por isso o mar ao longe é mais escuro que o céu
float fres(float c,float sg){float g=sqrt(.777+c*c),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.),x=1.-c;return .5*a*a*(1.+b*b)*(.02+.98*pow(x,5.*exp(-2.69*sg))/(1.+22.7*sg*sqrt(sg)))/(.02+.98*x*x*x*x*x);}
// espelho: o ponto que está a D metros na direção do raio refletido, procurado na imagem de cabeça para baixo. Transparência -1: caiu fora da tela
// P: a água vista da câmera, já espelhada (ver main). lim: transparência de quem está na distância desta água; o que está atrás do objeto não o reflete
vec4 esps(vec3 P,vec3 rf,float D,float lim){vec3 h=P+vec3(rf.x,-rf.y,rf.z)*C*D;vec2 u=h.xy/vec2(ft*asp,ft);if(h.z<.1||abs(u.x)>h.z||abs(u.y)>h.z)return vec4(0.,0.,0.,-1.);vec4 e=texelFetch(esT,ivec2((u/h.z*.5+.5)*vec2(textureSize(esT,0))),0);if(e.a>lim)e.a=0.;return e;}
// distância guardada na transparência, já descontado o caminho do olho até a água
float espD(float a,float r,float cz){return max((1./a-1.)/(.03*cz)-r,.3);}
// altura da água a dp metros deste ponto, para saber se uma crista tapa o raio refletido
float alt(vec2 dp,float k2){vec2 w=rp+dp,p=pp+dp;float y=textureLod(T0,w/LL.x+mt,0.).y;if(k2>.02){int m=textureSize(T1,0).x;y+=texelFetch(T1,ivec2(floor(w/LL.y*float(m)+.5))&(m-1),0).y;}y*=amp*lo.x;if(ond>0.)y+=lo.w*(sw0.z*sin(dot(sw0.xy,p)+sw0.w-swk.x*ls.x)+sw1.z*sin(dot(sw1.xy,p)+sw1.w-swk.y*ls.x)+sw2.z*sin(dot(sw2.xy,p)+sw2.w-swk.z*ls.x)+(sw3.z>0.?sw3.z*sin(dot(sw3.xy,p)+sw3.w-swq.x*ls.x)+sw4.z*sin(dot(sw4.xy,p)+sw4.w-swq.y*ls.x)+sw5.z*sin(dot(sw5.xy,p)+sw5.w-swq.z*ls.x):0.));return y;}
// pop: onde a popa começa a afinar e quanto (a canoa); zero nos barcos de popa reta
void main(){vec3 q=(wp-bp)*Rb;float zz=max((q.z-hull.w)/(hull.y-hull.w),(pop.x-q.z)*pop.y);float hb=hull.z*pow(max(0.,1.-pow(max(0.,zz),2.1)),.72);if(q.z>hull.x&&q.z<hull.y&&abs(q.x)<hb*.97)discard;
 float bd=by(gl_FragCoord.xy),r=distance(wp,cp),k1=exp(-r/420.),k2=exp(-r/95.);
 // pg: quantos metros de mar cabem na altura de um pixel. Onda menor que isso não aparece: some da inclinação e entra em sg, senão o horizonte pisca
 float pg=r*r*pix/max(cp.y-wp.y+.4,.7),c0=.12+.88/sqrt(1.+pg*pg/(LL.x*LL.x*.016)),c1=.1+.9/sqrt(1.+pg*pg/(LL.y*LL.y*.05)),lj=smoothstep(70.,240.,r)*.55;
 // jeito da mancha (nog): x gira em espiral, y negativo é a parede da cava, y positivo alisa uma faixa junto da borda e arrepia a outra, zw leva fileiras de arrebentação naquele rumo
 float zb=300.,liz=0.,rug=0.,gir=0.,boca=0.,par=0.,lab=0.;if(nod.w>.01){zb=nq+((ns(rp*.06)-.5)*16.+(ns(rp*.4)-.5)*3.)*min(1.,nod.z*.04);
  // cava (nog.y negativo): a água desce pela parede do buraco em fios, que giram com nog.x, e perto da borda deixa a luz passar. Não há ângulo na conta, para não aparecer uma emenda
  if(nog.y<-.01){vec2 d=(pp-nod.xy)/nod.z;float u=length(d)*1.25;d/=max(u*.8,.02);float a=(fract(t*.0125*max(1.,floor(30./nod.z+.5)))*6.2832+1.3*log(u+.2))*nog.x,ca=cos(a),sa=sin(a);d=vec2(d.x*ca-d.y*sa,d.x*sa+d.y*ca);
  float f1=ns(d*min(nod.z*.9,15.)),f2=ns(vec2(u*4.+t*1.6,f1*9.+d.x*3.)),x=-nog.y*nod.w*smoothstep(1.6,1.28,u);par=x*smoothstep(.4,.95,u)*(.45+.9*f2);gir=x*smoothstep(.5,1.1,u)*smoothstep(.4,.85,f1*.6+f2*.45);
  // nog.z: luar na beirada do buraco (o alto dela fica a 1,45 do raio), com fios de água clara que descem dali. O meio continua escuro
  lab=nog.z*nod.w*smoothstep(1.62,1.46,u)*(smoothstep(1.02,1.42,u)*(.3+.7*f2)+.75*smoothstep(.5,1.2,u)*smoothstep(.42,.72,f1*.55+f2*.45));}else{
  if(nog.y>.01){float x=nog.y*nod.w;liz=x*max(smoothstep(-13.,-5.,zb)*(1.-smoothstep(-1.,2.,zb)),.75*smoothstep(-16.,-30.,zb)*smoothstep(.35,.85,sin(zb*.17+ns(rp*.021)*5.)));rug=x*smoothstep(0.,2.5,zb)*(1.-smoothstep(5.,13.,zb));}
  if(nog.x!=0.){vec2 d=(pp-nod.xy)/nod.z;float q=length(d);d/=max(q,.02);float ph=5.*log(q+.08)+fract(t*.125)*6.2832,ar=(d.x*d.x-d.y*d.y)*cos(ph)-2.*d.x*d.y*sign(nog.x)*sin(ph),pf=nod.w*abs(nog.x);
  gir=(smoothstep(.0,.95,ar+(ns(rp*1.1)-.5)*1.1)*smoothstep(1.55,.85,q)*smoothstep(.14,.32,q)*.82+exp(-(q-1.)*(q-1.)*16.)*(.35+.6*ns(rp*.8)))*pf;boca=(1.-smoothstep(.04,.42,q))*pf;}
  float ba=length(nog.zw);if(ba>.01){vec2 dr=nog.zw/ba,d=pp-nod.xy;float u=dot(d,dr),la=dot(d,vec2(dr.y,-dr.x)),f=(u+(ns(vec2(la*.07,3.))-.5)*9.)/26.-t*.125,id=mod(floor(f),5.);f=fract(f);
  gir=max(gir,(smoothstep(.86,.95,f)*(1.-smoothstep(.985,1.,f))+.85*f*f)*smoothstep(.2,.5,ns(vec2(la*.075+id*3.7,id*1.7)))*(1.-smoothstep(.6,1.,length(vec2(u*1.15,la))/nod.z))*ba*nod.w);}}}
 vec2 s0=texture(S0,rp/LL.x+mt).xy;if(lj>.01){vec2 z=texture(S0,mat2(.8,.6,-.6,.8)*rp*.61/LL.x+.37).xy;s0=mix(s0,mat2(.8,-.6,.6,.8)*z,lj);}
 vec2 s=(s0*k1*c0*(1.-.3*liz)+texture(S1,rp/LL.y+mt).xy*k2*c1*(1.-.7*liz+.35*rug))*amp*lo.x,lp=pp;s+=ven*dot(s,ven)*lo.y;float sb=vz.x,sI=sunI*(1.-.88*sb),rl=cort.w>.01?cort.w*smoothstep(cort.z-25.,cort.z+45.,dot(lp,cort.xy)+(ns(lp*.05)-.5)*40.):0.;s+=(sw0.xy*sw0.z*cos(dot(sw0.xy,lp)+sw0.w-swk.x*ls.x)+sw1.xy*sw1.z*cos(dot(sw1.xy,lp)+sw1.w-swk.y*ls.x)+sw2.xy*sw2.z*cos(dot(sw2.xy,lp)+sw2.w-swk.z*ls.x))*k1*lo.w*(1.+ls.y)+os.xy*k1;if(sw3.z>0.)s+=(sw3.xy*sw3.z*cos(dot(sw3.xy,lp)+sw3.w-swq.x*ls.x)+sw4.xy*sw4.z*cos(dot(sw4.xy,lp)+sw4.w-swq.y*ls.x)+sw5.xy*sw5.z*cos(dot(sw5.xy,lp)+sw5.w-swq.z*ls.x))*k1*lo.w*(1.+ls.y);
 float km=exp(-r/26.);vec2 u=rp*2.3;float gp=vz.y*.62+ns((rp-wo*3.4)*vec2(.115,.1))*.38,man=smoothstep(.52,.78,gp)*smoothstep(1.2,4.5,wind)*(.55+.45*raj);float mi=(.007+wind*.0145)*(.4+1.1*gp+man*.7)*(1.-.85*liz+rug)+max(rain,rl)*.05;float sg=sqrt((.003+.00512*min(wind,30.))*(1.-.5*k1*c0-.42*k2*c1))*(.4+.62*gp)*(1.+max(rain,rl)*.25)*(1.-.62*liz+.4*rug);if(km>.01)s+=(vec2(ns(u-wo*.3+t*.4),ns(u.yx+vec2(5.2,1.3)-wo.yx*.27-t*.3))-.5)*mi*2.2*km;float kr=exp(-r/140.)*sqrt(c1);if(kr>.01)s+=(vec2(ns(rp*.7+t*.5),ns(rp.yx*.7-t*.45+9.))-.5)*mi*1.6*kr;
 if(rain>.03){vec2 g=rp*3.2,id=floor(g);float ph=fract(t*1.7+h2(id)),dd=length(fract(g)-.5);float w=sin((dd-ph*.5)*40.)*smoothstep(.09,0.,abs(dd-ph*.5))*(1.-ph);s+=normalize(fract(g)-.5+.001)*w*rain*.5*exp(-r/14.);}
 vec3 n=normalize(vec3(-s.x,1.,-s.y)),v=normalize(cp-wp);float nv=max(dot(n,v),.02);
 float fr=fres(nv,sg),lg=1.-exp(-pg*.22);vec3 rf=reflect(-v,n);float lis=1.-smoothstep(.5,4.,wind);rf.y=abs(rf.y)+.012*(1.-lis)+sg*lg*.9;rf=normalize(rf);bl=clamp(sg*3.2+lg*.4,0.,1.);
 // casco, cais, navio, ilha e bicho: três leituras espalhadas pela inclinação das rugas que o pixel não separa. Na água lisa as três caem juntas
 float fora=1.,mD=1e4;vec4 es=vec4(0.);if(esm>.5){float cz=dot(-v,vec3(C[2])),dj=bd*.8;vec3 w=vec3(wp.x-cp.x,-cp.y,wp.z-cp.z);
  float lim=1./(1.+.03*max(cz*r-.4,0.));vec4 e=esps((w+vec3(0.,wp.y*-.8186,0.))*C,rf,60.,lim);if(e.a<0.||e.a==0.&&esn>.5)e=esps((w+vec3(0.,wp.y*.5116,0.))*C,rf,7.,lim);fora=step(e.a,-.5);if(e.a>.005)mD=espD(e.a,r,cz);float D=min(mD,400.);w=(w+vec3(0.,wp.y*(2.*exp(-D*.04)-1.),0.))*C;vec3 vh=normalize(vec3(v.x,0.,v.z)+1e-4);
  for(int i=0;i<3;i++){vec3 m=n+vh*((float(i)+dj)/1.5-.9)*sg*1.25,r2=m*(2.*dot(v,m)/dot(m,m))-v;r2.y=abs(r2.y);e=esps(w,r2,D,lim);if(e.a>.005){if(nightK>.01)e.rgb*=1.+nightK*2.2*smoothstep(.55,.9,max(e.r,e.g));es+=vec4(e.rgb,1.)*.3334;}}}
 // no vale, a crista vizinha tapa o céu baixo, o Sol e o que está atrás dela
 float te=rf.y/max(length(rf.xz),.01),oc=0.;if(te<.7&&hs>.15&&onl>0.&&k1>.02){vec2 dr=normalize(rf.xz+1e-4);float dj=bd*.3+.8;
  // acima da crista mais alta (tope) o raio já está livre, e tapado de vez não precisa de mais conta
  for(int i=0;i<4;i++){float d=onl*(.07+.055*float(i*i)+.06*float(i))*dj;if(d>mD||hh+te*d>tope||oc>=1.)break;oc=max(oc,smoothstep(0.,.03+.03*d,alt(dr*d,k2)-hh-te*d));}oc*=k1;}
 vec3 sk=sky(rf,false);vec4 sc=pan(normalize(vec3(rf.x,rf.y*mix(.62,1.,lis*(1.-lg)),rf.z)));if(sc.a>mix(.5,.4,fora))sk=mix(sk,(fora>.5&&abs(sc.a-.95)<.02?vec3(.24,.42,.26):sc.rgb)*mix(lit,vec3(2.4),step(sc.a,.9)*step(.5,sc.a)*nightK)*.8,(1.-fog)*(1.-fog)*.85);
 if(es.a>.01)sk=mix(sk,es.rgb/es.a,es.a);
 float bor=0.,cr=clamp(hh/max(hs,.12)*.75+.42,0.,1.);float dl=dot(lit,vec3(.333)),nm=0.;vec3 c0w=w0,c1w=w1;
 // mancha com borda: encontro de águas, maré vermelha, ressurgência
 if(nod.w>.01){float z=zb;nm=(1.-smoothstep(-2.5,2.5,z))*nod.w;if(nco.a<0.)nm*=.34+.3*smoothstep(19.,25.,-z)+.36*smoothstep(44.,50.,-z)-.3*smoothstep(76.,84.,-z)-.2*smoothstep(130.,142.,-z);c0w=mix(c0w,nco.rgb*1.25+.02,nm);c1w=mix(c1w,nco.rgb*.72,nm);bor=abs(nco.a)*nod.w*exp(-z*z*.05);}
 vec3 body=mix(c1w,c0w,cr*.62+.1+.16*nv*nv)*mix(lit,vec3(dl),.3)*(.5+.42*max(dot(n,normalize(sd+vec3(0,.6,0))),0.)*(.35+.65*sI));
 // luz do sol atravessando a crista, como em mares estilizados
 float back=clamp(dot(normalize(vec2(-v.x,-v.z)),normalize(sd.xz+1e-4)),0.,1.);back*=back*back;body+=c0w*sunC*sI*(back*cr*cr*.62*(1.-nv)+cr*.06)*(1.-turb*.5);
 // espuma: onde a superfície se dobra (jacobiano), nas cristas com vento e em volta do casco. A velha deixa ar na água, que clareia por baixo
 float fo=texture(T0,rp/LL.x+mt).w;if(lj>.01)fo=mix(fo,texture(T0,mat2(.8,.6,-.6,.8)*rp*.61/LL.x+.37).w,lj);fo=fo*k1+texture(T1,rp/LL.y+mt).w*.55*k2;float cf=fo;
 fo=max(os.z,gir);if(bor>0.)fo=max(fo,bor*.62*(.4+ns(rp*.9)));body*=1.-.55*boca;fr*=1.-.45*boca;
 // no raso a crista quebra: espuma no alto da onda e um resto dela no caminho
 if(lo.z>.01)fo=max(fo,lo.z*(.22+.6*smoothstep(-.05,.45,hh/(max(hs,.05)*max(lo.x,.2)))));
 // cov: quanto da água a espuma tapa aqui. fm: branco que se vê
 vec3 fc=vec3(.93,.97,1.)*(lit*.92+sunC*sI*.12);float fm=0.,fe=max(fo*1.5,cf*2.-.12);if(fe>.03||ris.y>0.){
  vec4 e1=texture(esu,eu.xy,-.6),e2=texture(esu,eu.zw,-.6);float x=1.-lg;x*=x;x*=x;
  // espuma jogada na água de uma vez (rabada, raso) abre em buracos, senão vira um prato branco
  fe-=max(fo*1.5-.3,0.)*clamp(1.3-2.*e2.a,0.,.85);
  // a onda grande quebra no alto: faixa viva na frente da crista, em trechos, e um resto na descida de trás
  fe=max(fe,ris.y*clamp(hh*ris.w+e2.a*1.4-ris.z,0.,1.)*clamp(.82+dot(s,ed)*6.5,.5,1.6));
  // k: quanto é espuma nova, risco do vento e renda miúda. A velha se junta nos riscos e some entre eles; a nova tapa tudo
  vec3 k=clamp(vec3(fe,e2.b+ris.x,fe)*vec3(2.86,5.6,2.5)-vec3(1.43,5.7,.38),0.,1.);float cov=mix(fe*(.55+.7*e2.b)*(.6+.8*e2.a)+k.y*(.1+.45*ris.x)*(.45+.5*e2.a+.6*e1.b),.75+min(fe,1.)*.4,k.x);
  if(cov>.02){// mi: bolha miúda, só de perto: rói a borda e pontilha o branco
   float mi=0.;if(x>.3){vec4 e3=texture(esu,eu.yx*3.7+.31);mi=(e3.g+e3.r*.6-.95)*(x*1.43-.43);}
   float d=mix(e1.r,e1.g,k.z)-1.+cov*1.12+mi*.42;cov=min(cov,1.);fm=mix(cov*min(.42+cov*.5,1.),clamp(d*(5.+16.*x*x)+.1,0.,1.)*clamp(.42+d*1.2+k.x*.4,0.,1.),x);
  // luz na espuma: a altura e a inclinação da onda, e o grosso dela de perto
  fc=vec3(.93,.97,1.)*(lit*.68+dl*.29+sunC*sI*.12)*(.84+.16*cr+((e1.g*1.3+e1.r*.7+e1.b-1.65)*.24+mi*.3)*x+.4*(dot(n,sd)-sd.y)*sI);
  body=mix(body,(c0w*1.35+.05)*(lit*.6+dl*.4),clamp(d*2.+.75,0.,1.)*min(cov,.6)*(1.-turb*.4)*(.4+.6*k2));}}
 // na mancha de rajada a água arrepia: reflete menos céu e escurece
 fr*=1.-man*.34;body*=1.-man*.2;body*=1.-.2*sb;
 // o colosso (colosso3d.js) embaixo d'água: já vem no lugar em que a água o mostra, e a ruga da onda o entorta
 if(colk.w>.5){vec4 z=texture(colT,clamp(gl_FragCoord.xy*esR+(vec3(-s.x,0.,-s.y)*C).xy*colk.xy/max(r,1.),0.,1.));body=body*(1.-z.a)+z.rgb;}
 sk=mix(sk,body*.75+mix(bot,top,.75)*.16,oc*.9);vec3 c=mix(body,sk*(1.-.1*sb),min(fr*(1.+mol*.18*(1.-rain)),1.));
 // debaixo da cortina a água fica cinza e picotada
 if(rl>.01)c=mix(c,mix(bot,vec3(.5,.56,.6),.6)*mix(vec3(1.),lit,.7)*(.72+.4*ns(rp*vec2(2.1,1.7)+t*3.)),rl*.6);
 vec3 rs=normalize(vec3(rf.x,max(rf.y,.0),rf.z));float ss=max(dot(rs,sd),0.),lv=1.-oc;lv*=1.-es.a;if(ss>.5&&sI*sol*lv>.001)c+=sunC*sI*sol*lv*(pow(ss,mix(420.,130.,lg))*mix(2.6,1.5,lg)+pow(ss,mix(60.,34.,lg))*.42*(1.+mol*.9)+pow(ss,12.)*.07*(1.+mol));float ms=max(dot(rs,md),0.);if(ms>.5&&moonI*lua*lv>.001)c+=vec3(.72,.82,1.)*moonI*lua*lv*mix(1.,.12+1.25*smoothstep(.4,.72,ns(rp*vec2(5.,4.4)+vec2(t*.9,-t*.7))),km)*(pow(ms,mix(300.,90.,lg))*1.6+pow(ms,mix(40.,16.,lg))*.36);
 // luzes do porto, do navio e das boias: o risco no mar vem da posição da lâmpada, então não some quando ela sai da tela
 if(nightK>.05)for(int i=0;i<4;i++){if(lz[i].w<=0.)continue;vec3 l=lz[i].xyz-wp;float d=length(l);l/=d;
  // o risco é comprido e estreito: a ruga inclina muito o raio para cima e para baixo e quase nada para os lados
  vec2 a=normalize(l.xz+1e-4),b=normalize(rs.xz+1e-4);float da=(a.x*b.y-a.y*b.x)/(.022+2.2*nv*sg*lg),de=(l.y-rs.y)/(.05+1.7*sg*lg),x=lz[i].w*.26/(1.+d*.012)*exp(-da*da-de*de)*step(0.,dot(a,b));c+=lzc[i].rgb*nightK*(1.-exp(-x))*(1.-oc)*(1.-es.a*step(mD,d-20.))*min(fr*2.+.12,1.);}
 float fur=smoothstep(16.,33.,wind);

#ifdef NOITE
 fm*=1.-.55*neb.x*smoothstep(0.,.25,par);
#endif
 float hd=max(abs(q.x)-hb,max(hull.x-q.z,q.z-hull.y));float hm=0.;if(hd<.34&&q.z<hull.y+.5&&q.z>hull.x-.5)hm=smoothstep(.34,.0,hd)*step(.42,ns(rp*6.+t*.8))*(1.-.7*ESCURO);
 float rd=distance(wp.xz,ring.xy);float rg=ring.z>0.?smoothstep(.13,.0,abs(rd-fract(t*.7)*1.6))*(1.-fract(t*.7))*.7:0.;
 fc+=vec3(.05,.5,.55)*nightK*(.12*(1.-turb)*(1.-ris.x*.9)+bio*.8)*(1.-ESCURO);c=mix(c,fc,clamp(fm+hm*.6+rg,0.,1.));
 // água que brilha ao ser mexida, e mar leitoso: luz própria, sem lua
 // o plâncton acende em fios finos e pontos, nunca em mancha chapada: fio é onde dois ruídos se cruzam. Ao longe, onde nada disso cabe no pixel, fica a média
 // na noite escura (NOITE) só há ponto e fio cinza-esverdeado onde alguma coisa empurra a água: casco, linha, espuma e mex. Nada desenha contorno
#ifdef NOITE
 {vec2 dm=pp-mex.xy;float mx=max(max(hm*3.,rg),max(smoothstep(.02,.4,fo-gir),mex.w*1.8*exp(-dot(dm,dm)/(mex.z*mex.z))))*bio*neb.x;if(mx>.004){float a=ns(rp*1.7+t*.2),fio=smoothstep(.12,.01,abs(ns(rp*2.3+t*.25)-ns(rp.yx*2.1-t*.2+7.))),pt=step(.86,h2(floor(rp*10.)+.5))*smoothstep(.46,.2,length(fract(rp*10.)-.5));c+=${NOITE.gl3(NOITE.COR.bio)}*nightK*mx*5.*(pt*smoothstep(.25,.6,a)+fio*.55*a)*(1.-lg);}}
 if(bio>.01&&neb.x<.98){float ap=1.-neb.x;
#else
 if(bio>.01){const float ap=1.;
#endif
  float a=ns(rp*1.7+t*.2),fio=smoothstep(.12,.01,abs(ns(rp*2.3+t*.25)-ns(rp.yx*2.1-t*.2+7.))),pt=step(.86,h2(floor(rp*10.)+.5))*smoothstep(.46,.2,length(fract(rp*10.)-.5));c+=vec3(.03,.5,.56)*ap*bio*nightK*(smoothstep(.45,.95,cr)*k2*mix(smoothstep(.38,.72,a)*(.16+fio*1.7)+pt*smoothstep(.3,.6,a)*1.5,.42*smoothstep(.4,.75,a),min(lg*1.3,1.))+.12*smoothstep(.45,.85,ns(rp*.8-t*.12))+hm*1.1+rg*.9+smoothstep(.02,.5,max(fo,cf))*(.16+.3*a+fio*.9*(1.-lg)));}
 if(par>.01)c+=(c0w*2.4+mix(vec3(.01,.05,.06),vec3(.02,.024,.03),ESCURO))*(moonI*nightK*.5+bio*nightK+sunI*.35)*par*(1.-fm);if(lab>.01)c+=vec3(.15,.19,.25)*nightK*lab*(1.-fm);
 if(leite>.01)c=mix(c,vec3(.45,.66,.68)*(.8+.22*ns(rp*.12+t*.05)+.1*cr),leite*nightK*.82*(.35+.65*nv+.3*lg));
 if(nightK>0.){float ld=distance(wp,lampP);c+=vec3(1.,.72,.36)*nightK*(.5/(1.+ld*ld*.22))*lampada(ld)*(.35-.28*ESCURO+fr*1.6+fm);}
 // a água do horizonte some no céu; diante de serra some na cor dela, senão fica um risco claro no pé do morro
 float hz=1.-exp(-r/(1500./(1.+fog*42.+rain*7.)));vec3 hc=bot*mix(vec3(1.),lit,.35);if(hz>.3){vec4 q=pan(vec3(-v.x,0.,-v.z));if(q.a>.9)hc=mix(hc,q.rgb*lit,smoothstep(.3,.6,hz)*(1.-fog)*(1.-rain*.5)*.9);}
#ifdef NOITE
 // a névoa nasce da água: daqui até o pé dela o mar vai ficando da cor dela
 hz=max(hz,smoothstep(nra.z*.35,nra.z*1.5,r)*nvo.w);if(hz>.01)hc=nevoaL(hc,vec3(-v.x,0.,-v.z));
#endif
 c=mix(c,hc,clamp(hz,0.,1.));if(fur>.01)c=mix(c,mix(bot,vec3(.72,.76,.79),.55)*mix(vec3(1.),lit,.6),fur*(1.-exp(-r/150.))*.7);c+=flash*.22;o=outc(c);}`;
 const BOAT_V=`#version 300 es
precision highp float;in vec3 p,n,c,m;${PROJ}uniform mat3 Rb;uniform vec3 bp;uniform float bail;out vec3 wp,wn,cc,uv;void main(){vec3 q=p;if(m.z>4.5&&m.z<5.5)q.y+=bail*.24-.03;wp=Rb*q+bp;wn=Rb*n;cc=c;uv=m;gl_Position=proj(wp);}`;
 const BOAT_F=GLSL_COMMON+`in vec3 wp,wn,cc,uv;uniform float bail;out vec4 o;float nev(vec3 p){return 1.-exp(-distance(cp,p)/(1500./(1.+fog*42.+rain*7.)));}
void main(){vec3 n=normalize(wn),v=normalize(cp-wp);if(dot(n,v)<0.)n=-n;vec3 c=cc;float m=uv.z,sp=.08;
 if(m>.5&&m<1.5){float pl=fract(uv.y/.13);c*=.84+.26*ns(vec2(uv.x*2.2,uv.y*46.));c*=mix(.52,1.,smoothstep(.0,.11,pl));float id=floor(uv.y/.13);c*=.92+.16*h2(vec2(id,3.));c*=mix(1.,.6,step(fract(uv.x*.47+id*.37),.012));}
 else if(m<2.5&&m>1.5){c*=.93+.12*ns(vec2(uv.x*60.,uv.y*3.));sp=.5;}else if(m<3.5&&m>2.5){c*=.97+.05*step(.5,fract(uv.x*11.))*step(.5,fract(uv.y*11.));sp=.35;}
 else if(m<4.5&&m>3.5){c*=.93+.1*fb(uv.xy*2.);c=mix(c,vec3(.48,.28,.18),smoothstep(.6,.72,fb(uv.xy*1.3+5.))*.4);c*=mix(1.,.8,step(fract(uv.x*.62),.012)+step(fract(uv.y*.62),.014));sp=.2;}
 else if(m<5.5&&m>4.5){if(bail<.03)discard;n=normalize(vec3(ns(wp.xz*9.+t*1.3)-.5,2.2,ns(wp.zx*9.-t*1.1)-.5));sp=.8;c=mix(c,sky(reflect(-v,n),false),.35);}
 else if(m<6.5&&m>5.5){vec3 r=reflect(-v,n);c=mix(c*.5,sky(vec3(r.x,abs(r.y),r.z),false),.6)*mix(.3,1.,JANELA)+VIDRO*nightK*.75;o=outc(mix(c*mix(vec3(1.),lit,.5),bot*mix(vec3(1.),lit,.35),nev(wp)*(1.-nightK*.5*JANELA)));return;}
 else if(m<7.5&&m>6.5){float li=max(nightK,rain*.6)*step(-500.,lampP.y)*min(lampada(0.),1.);o=outc(mix(mix(c*lit,vec3(1.,.93,.68),li),bot*mix(vec3(1.),lit,.35),nev(wp)*(1.-li*.65)));return;}
 else if(m>7.5){c*=.55+.6*step(.45,fract(uv.x*9.))*step(.4,fract(uv.y*9.));}
 float wet=clamp(max(rain*1.2,mol*.75),0.,1.);c*=1.-wet*.22;sp+=wet*.35;float df=max(dot(n,sd),0.);vec3 L=lit*(.5+.24*n.y)+sunC*sunI*df*.62+vec3(.5,.62,1.)*moonI*max(dot(n,md),0.)*.2;vec3 h=normalize(sd+v);
 float ld=distance(wp,lampP);vec3 ldv=normalize(lampP-wp);L+=vec3(1.,.7,.34)*max(nightK,rain*.35)*step(-500.,lampP.y)*(.35+.65*max(dot(n,ldv),0.))*(1.5/(1.+ld*ld*.55))*lampada(ld);
 c=c*L+sunC*sunI*pow(max(dot(n,h),0.),48.)*sp;c+=flash*.3*cc;
#ifdef NOITE
 // a beirada do que está molhado pega a luz da névoa e a do relâmpago
 c+=nre*nvo.w*(nel.w*.6+nel.z*.1)*pow(1.-max(dot(n,v),0.),3.)*max(0.,.3+.7*dot(n.xz,nra.xy));
#endif
 float dz=distance(cp,wp);c=mix(c,bot*mix(vec3(1.),lit,.35),max(clamp(fog*(dz-1.)*.012,0.,.5),1.-exp(-dz/(1500./(1.+fog*42.+rain*7.)))));o=outc(c);}`;
 const prog=(vs,fs,ig)=>{if(leve&&vs.startsWith('#version')){vs=LEVE.traduz(vs,1);fs=LEVE.traduz(fs)}const p=gl.createProgram();for(const[ty,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  // ig: programa que já tem malha montada. As entradas ficam nos mesmos números, para a malha servir aos dois
  if(ig)for(let i=gl.getProgramParameter(ig.p,gl.ACTIVE_ATTRIBUTES);i--;){const n=gl.getActiveAttrib(ig.p,i).name;gl.bindAttribLocation(p,gl.getAttribLocation(ig.p,n),n)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));usa=null;return{p,u:{},n:Array.from({length:gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)},(_,i)=>{const a=gl.getActiveUniform(p,i),t=a.type,f=t==gl.SAMPLER_2D?'uniform1i':t==gl.FLOAT?a.size>1?'uniform1fv':'uniform1f':t==gl.FLOAT_MAT3?'uniformMatrix3fv':t==gl.FLOAT_VEC2?'uniform2fv':t==gl.FLOAT_VEC3?'uniform3fv':'uniform4fv';
   return{k:a.name.replace('[0]','').replace(/^v_/,''),l:gl.getUniformLocation(p,a.name),f,m:t==gl.FLOAT_MAT3,um:/1[if]$/.test(f),v:undefined}})}};
 // Cada entrada lembra o último valor que mandou: o que não mudou não vai de novo para a placa. U traz o quadro inteiro ou só o que muda de uma peça para outra.
 // Num aparelho de processador fraco, mandar tudo de novo para cada balde, remo e boia custava mais do que desenhá-los
 let usa=null,noi=null;const PB=()=>noi?noi.boat:P.boat,set=(pr,U)=>{if(usa!=pr){gl.useProgram(pr.p);usa=pr}for(const a of pr.n){const v=U[a.k];if(v===undefined)continue;if(a.um){if(a.v!==v)gl[a.f](a.l,a.v=v);continue}
   const n=v.length;let o=a.v,i=0;if(o&&o.length==n){while(i<n&&o[i]===v[i])i++;if(i==n)continue}else o=a.v=new Array(n);for(;i<n;i++)o[i]=v[i];if(a.m)gl.uniformMatrix3fv(a.l,false,v);else gl[a.f](a.l,v)}};
 // peça do barco, do convés ou solta no mundo: o quadro (U) entra uma vez, depois só o giro, o lugar e o que ela tiver de próprio (x)
 const PC={Rb:null,bp:null};let quem=null;const peca=(U,i,m,o,x)=>{const p=PB();if(quem!=U){set(p,U);quem=U}PC.Rb=m;PC.bp=o;set(p,PC);if(x){set(p,x);quem=null}gl.bindVertexArray(i.v);gl.drawArrays(gl.TRIANGLES,0,i.n)};
 // mar por ambiente: profundidade (m) e tamanho da malha maior (m). Altura e período vêm do vento, em mar.js
 const SEA={baia:[8,38],lago:[18,34],mangue:[6,32],rio:[14,32],recife:[30,82],mar:[400,240],abismo:[4000,260],costa:[30,110],caribe:[22,90],africa:[80,220],medit:[150,150],indico:[30,90],pacifico:[120,200],japao:[150,180],australia:[40,170],norte:[150,240],artico:[200,120],antartida:[500,250]};
 // Fundo de hoje: o da pesca nova, só onde ele existe. O mapa da baía entra trocando MAR.mapa.fundo e MAR.mapa.pista
 MAR.mapa.fundo=MAR.mapa.fundo||((x,z)=>CENARIO.tem(E.id)?Math.max(.05,CENARIO.onda(x+OFF.x,z+OFF.z,SEA[E.id][0])+tide.h):TIDE[E.id]&&SEA[E.id][0]<9||E.id=='lago'?PESCA.fundo(x,z):Infinity);
 // Imagem completa (WebGL 2) ou leve (WebGL 1, leve.js). A completa é a padrão; a leve entra se ela não abrir ou se for escolhida em Ajustes
 const QUAL='mare-funda-imagem';let leve=false,porque='',gridT=0,costa=null;
 function init(c){fc=c;fg=c.getContext('2d');let quer='';try{quer=localStorage.getItem(QUAL)||''}catch(e){}
  if(quer!='leve'&&abre(false))return true;const p=porque;if(abre(true)){porque=quer=='leve'?'':p;return true}porque=[p,porque].filter(Boolean).join(' / ');return false}
 function abre(simples){leve=simples;ok=false;P={};boat={};porque='';try{cv=document.createElement('canvas');gl=cv.getContext(leve?'webgl':'webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw new Error(leve?'sem WebGL':'sem WebGL 2');N=leve||/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)?64:128;oc=new Ocean(N);
  if(leve){LEVE.prepara(gl);P.sky=prog(LEVE.CEU_V,LEVE.CEU_F);P.costa=prog(LEVE.COSTA_V,LEVE.COSTA_F);P.sea=prog(LEVE.MAR_V,LEVE.MAR_F);
   // se a TV não aguentar este, a mancha aparece só com a cor
   try{P.seaJ=prog(LEVE.MAR_V,'#define JEITO\n'+LEVE.MAR_F,P.sea)}catch(e){P.seaJ=null}P.boat=prog(LEVE.BARCO_V,LEVE.BARCO_F);LEVE.ruido(gl);LEVE.renda(gl,gl.TEXTURE6);low=1}
  else{P.sky=prog(CEU_V,SKY_F);P.sea=prog(SEA_V,SEA_F);P.boat=prog(BOAT_V,BOAT_F);nuvens();LEVE.renda(gl,gl.TEXTURE10);gl.activeTexture(gl.TEXTURE0)}
  const vao=(p,data,attrs,stride,idx)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);let o=0;for(const[n,s]of attrs){const l=gl.getAttribLocation(p.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,stride*4,o*4)}o+=s}if(idx){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW)}gl.bindVertexArray(null);return v};FP._vao=vao;
  P.q=vao(P.sky,new Float32Array([-1,-1,3,-1,-1,3]),[['a',2]],2);if(leve){gridN=LEVE.malha(gl,P.sea);gridT=gl.UNSIGNED_SHORT;costa=LEVE.costa(vao,P.costa)}else{gridT=gl.UNSIGNED_INT;// depois de 250 m as fileiras são metade: ali uma fica a menos de um décimo de ponto da outra
  const cx=142,cy=162,V=[],I=[];for(let j=0;j<=cy;j++)for(let i=0;i<=cx;i++)V.push(i/cx*2-1,j<134?j/190:(134+(j-134)*2)/190);for(let j=0;j<cy;j++)for(let i=0;i<cx;i++){const a=j*(cx+1)+i,b=a+cx+1;I.push(a,b,a+1,a+1,b,b+1)}gridN=I.length;grid=vao(P.sea,new Float32Array(V),[['a',2]],2,new Uint32Array(I));
  for(let i=0;i<6;i++){tex[i]=gl.createTexture();gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);const n=i<4?N:RN;gl.texStorage2D(gl.TEXTURE_2D,1,i==2||i==3?gl.RG16F:gl.RGBA16F,n,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)}}
  pano=gl.createTexture();{const x=cv;x.addEventListener('webglcontextlost',e=>{e.preventDefault();if(x!=cv)return;ok=false;FP.lost&&FP.lost()})}ok=true}catch(e){porque=String(e.message||e).trim().split('\n')[0].slice(0,120);console.warn('Imagem '+(leve?'leve':'completa')+' indisponível: '+porque);ok=false}return ok}
 function env(){if(!ok)return;riscos.n=0;for(const q of oc.qs.slice())q.tira();qa=null;NOITE.apaga();const s=SEA[E.id];MAR.zera(omar());oc.build((CLIMA.e.s^E.dp*7919)>>>0,s[0],s[1]);oc.espectro(MAR.m.H,MAR.m.T,MAR.m.D);oc.longe(MAR.m.h,MAR.m.t,MAR.m.d,rnd(9),0,0);oc.longe(MAR.m.h2,MAR.m.t2,MAR.m.d2,rnd(9),0,0,3);ox=OFF.x;oz=OFF.z;oc.cartaNova(...leito());oc.pas=pasMar();oc.inicia();foi=null;const c=mk(2048,76),g=c.getContext('2d');if(TERRA.on){if(TERRA.longe>250)TERRA.rascunho();g.putImageData(TERRA.imagem,0,0)}else if(E.id=='baia')g.drawImage(baiaPano(S.spot||0),0,0);else if(E.id=='recife')g.drawImage(farScene(E,760,76),870,0);else if(E.id=='mar')g.drawImage(farScene(E,620,76),900,0);else if(CENARIO.tem(E.id))CENARIO.horizonte(g,E.id);else if(E.id=='mangue'){const f=farScene(E,1300,76);g.drawImage(f,-400,0);g.drawImage(f,900,0)}else g.drawImage(farScene(E,2048,76),0,0);
  panD=null;if(!TERRA.on)try{panD=g.getImageData(0,0,2048,76)}catch(e){}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pano);let im=c;if(leve){im=mk(2048,128);im.getContext('2d').drawImage(c,0,0)}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);setBoat();barco.zera(barco.h);st.y=st.p=st.r=0;LOOSE.reset();FLOATS.list=[];FLOATS.t=9;ROD.ok=false;fauna=null;faT=14}
 const items={};function itemV(k){if(!items[k]){const d=itemMesh(k);items[k]={v:FP._vao(P.boat,d,[['p',3],['n',3],['c',3],['m',3]],12),n:d.length/12}}return items[k]}
 // o olhar de descanso é de cada barco (f.vira): trocar para um que se pesca virado para a popa já vira a pessoa
 function setBoat(){const v=FB().vira;if(v!=(cur<0?0:FB(cur).vira)){look.y=look.base=v;look.ty=0}cur=S.boat;LOOSE.reset();if(!barco||barco.i!=cur){const h=barco?barco.h:0;barco=CASCO.novo(B3[cur],cur,hbf,shf);barco.zera(h)}if(!boat[cur]){const d=boatMesh(cur);boat[cur]={v:FP._vao(P.boat,d,[['p',3],['n',3],['c',3],['m',3]],12),n:d.length/12}}}
 function size(){const s=Math.max(1.4,(innerHeight>innerWidth?innerWidth/300:innerHeight/300)*(1+low*.3));if(G.mx!=null&&scl){G.mx*=scl/s;G.my*=scl/s}scl=s;W=Math.ceil(innerWidth/s);H=Math.ceil(innerHeight/s);fc.width=W;fc.height=H;fc.style.width=W*s+'px';fc.style.height=H*s+'px';fg.imageSmoothingEnabled=false;if(cv){cv.width=W;cv.height=H}}
 // ---- movimento do casco: um corpo rígido (casco.js) empurrado pela água, pelo vento e pelas forças que remo.js junta
 // O resultado vira st, que o desenho e o resto do jogo leem. O bote e o barco a motor com alguém no leme andam; parado, o barco grande está amarrado e balança pela mesma física.
 let barco=null,firme=0;const ar={x:0,z:0};
 // em pé para pescar, sentado para remar ou quando o peixe ou o mar pedem (remo.js)
 const emPe=()=>FB().pe*(1-NAV.e)*(1-NAV.senta);
 function motion(dt){if(!barco||barco.i!=S.boat)setBoat();const b=B3[S.boat],c=barco,solto=NAV.movel,k=Math.sqrt(1-.65*LUGAR.abrigo),m=!FB().remo?1:.25,P_=BORDO.soma(PESCA.Q);
  // quem pesca em pé pesa mais alto do que quem rema sentado. No bote, quem debruça a cabeça leva o quadril para o outro lado (o peso anda 1/4 do que o olho anda)
  // e, com o peixe puxando de lado, se apoia para trás e segura parte da inclinação: ajuste do jogo
  const lado=puxa(c);firme+=((!FB().remo?0:clamp(lado*.6/(CASCO.GENTE*9.81),-.16,.16))-firme)*Math.min(1,dt*3);
  c.ag=G.bail||0;c.gente(P_[0]*m-firme,b.eye[1]+emPe()-.6,b.eye[2]+NAV.corpo+P_[2]*m);ar.x=WIND.x*k;ar.z=WIND.z*k;
  // barco grande parado: a proa passeia devagar, presa pela âncora
  if(!FB().remo&&!solto){const w=st.w;st.w+=(Math.sin(G.t*.11)*.05+Math.sin(G.t*.043+1)*.07+WIND.gust*.018*(WIND.sp/6)-st.w)*Math.min(1,dt*.6);c.h=gira(c.h+st.w-w);c.gira()}
  c.passo(dt,agua,ar,solto);if(solto)NAV.anda(dt);st.y=c.y;st.vy=c.vy;st.p=c.p;st.vp=c.vp;st.r=c.r;st.vr=c.vr;st.yaw=c.h;
  const ch=Math.cos(c.h),sh=Math.sin(c.h);
  // proa batendo na água
  st.sl-=dt;const bow=height(b.zf*sh,b.zf*ch)-(st.y+b.zf*Math.sin(st.p));if(bow>.08+b.s0*.14&&st.vp<-.05&&st.sl<0){st.sl=1.6;const f=clamp(bow/(b.s1+.2),.15,1);SND.slap(f);baque(f);for(let i=0;i<14+f*46;i++){const x=rnd(-b.b,b.b),z=b.zf*.9,a=rnd(-1.6,1.6),c=rnd(-1.8,.8);fpP.push({p:[x*ch+z*sh,b.s1*.3+st.y,z*ch-x*sh],v:[a*ch+c*sh,rnd(1.4,3.6)*(.6+f),c*ch-a*sh],l:rnd(.7,1.4)})}if(f>.35){for(let i=0;i<5*f;i++)drops.push({x:rnd(W),y:rnd(H*.7),r:rnd(1,3),l:rnd(1,2.6)});if(FB().porte<3)G.bail=Math.min(1,(G.bail||0)+.025*f)}}
  if(FB().mad&&Math.abs(st.r)>.035&&Math.sign(st.vr)!=st.sg){st.sg=Math.sign(st.vr);if(Math.random()<.5)SND.creak()}}
 // o peixe puxa o barco pela ponta da vara. Na pesca antiga ele só inclina o casco, sem arrastar. Devolve o quanto isso deita o barco para a direita (N·m)
 function puxa(c){if(G.st!='fight'||!ROD.ok)return 0;const t=ROD.tip(),x=t[0],y=t[1]-st.y,z=t[2],f=PESCA.reboca(t),ch=Math.cos(c.h),sh=Math.sin(c.h);if(f){c.forca(x,y,z,f[0],f[1],f[2]);return(f[0]*ch-f[2]*sh)*y-(x*ch-z*sh)*f[1]}
  if(!PESCA.ativa&&G.F){const n=G.F.T*45,a=Math.sin(G.az||0)*n,e=Math.cos(G.az||0)*n;c.forca(x,y,z,a,-n*.3,e);if(NAV.movel)c.forca(0,0,0,-a,0,-e);return(a*ch-e*sh)*y+(x*ch-z*sh)*n*.3}return 0}
 // O estado do mar (mar.js) vira espectro aos poucos: 1/24 das ondas por quadro
 const omar=()=>(MAR.mapa.pista=MARGEM.on?MARGEM.pista:null,{lug:E.id,no:MARGEM.on?MARGEM.GIRO:0,abre:MARGEM.on?BAIA.abre(OFF.x,OFF.z):undefined,ponto:E.id=='baia'?SPOTS[S.spot].id:'',U:CLIMA.ja('V')*ventoLugar(),D:CLIMA.ja('D'),mare:NAV.corrente(),boca:E.id=='baia'&&SPOTS[S.spot].id=='mel',ruido:CLIMA.ruido,fora:CENAS.fora,temp:TEMPORAL.agora});
 let wo=[0,0],ox=0,oz=0;
 // onda de um palmo quebra na beira quase sem espuma (ajuste do jogo)
 const raso=(d,b,s)=>{MAR.raso(d,b,s);const m=MAR.m;s[2]*=CLIMA.sv(.05,.45,Math.hypot(m.H*s[0],m.h*m.ser*s[3]));return s};
 const leito=()=>[MAR.fundo,raso,MAR.m.D,MAR.m.d],CARTA=Math.ceil(RN*RN*TIQUE/1.5); // a carta do raso inteira se refaz a cada 1,5 s
 // Segundos entre dois estados do mar, por nível de qualidade, e nunca mais de um a cada dois quadros. Entre eles a água é interpolada
 const PAS=[1/20,1/18,1/15,1/11,1/7],pasMar=()=>Math.max(PAS[Math.min(low,4)],2/Math.max(fps,14));
 // um estado novo vai começar: é aqui que o clima vira onda
 function mar(){oc.pas=pasMar();const m=MAR.step(oc.pas*CLIMA.vel,omar());oc.espectro(m.H,m.T,m.D,Math.min(1,oc.pas*2.5),.5)}
 // a cada passo da física: a corrente leva a água, a ondulação de longe anda, a crista afina com o vento e o abrigo acalma a água
 function ondula(h){const m=MAR.m,n=Math.max(clamp((WIND.sp-6)/8,0,1),m.qb*.7),c=NAV.corrente(),dx=OFF.x-ox,dz=OFF.z-oz;oc.que+=(n-oc.que)*Math.min(1,h*.2);oc.lam=.95+.3*oc.que;oc.amp=(.92+.08*m.ser)*(1-.6*LUGAR.abrigo);oc.leva(h,c[0],c[1]);oc.longe(m.h*m.ser,m.t,m.d,h,dx-c[0]*h,dz-c[1]*h);oc.longe(m.h2*m.ser,m.t2,m.d2,h,dx-c[0]*h,dz-c[1]*h,3);ox=OFF.x;oz=OFF.z;if(dx*dx+dz*dz>36)oc.cartaNova(...leito());else oc.carta(CARTA,...leito())}
 // borrifo: o vento arranca água das cristas
 // no raso, a crista que quebra também espirra
 function borrifo(dt){wo[0]=(wo[0]+WIND.x*.25*dt)%8192;wo[1]=(wo[1]+WIND.z*.25*dt)%8192;
  if(oc.raso)for(let i=0;i<2;i++)if(Math.random()<14*dt){const a=look.y+st.yaw+rnd(-1.3,1.3),d=rnd(3,30),x=Math.sin(a)*d,z=Math.cos(a)*d,q=oc.quebra(x,z),t=MAR.total();if(q>.3&&t>.1){const h=height(x,z);if(h>t*.18*oc.local(x,z)[0])for(let j=0;j<3;j++)fpP.push({p:[x+rnd(-.4,.4),h+.04,z+rnd(-.4,.4)],v:[WIND.x*.2+rnd(-.4,.4),rnd(.4,1.3)*Math.min(1,.5+t),WIND.z*.2+rnd(-.4,.4)],l:rnd(.3,.6)})}}
  if(WIND.sp>8.5)for(let i=0;i<3;i++)if(Math.random()<(WIND.sp-8)*6.6*dt){const a=look.y+st.yaw+rnd(-1.1,1.1),d=rnd(3,26),x=Math.sin(a)*d,z=Math.cos(a)*d,h=height(x,z);if(h>MAR.total()*.3)for(let j=0;j<4;j++)fpP.push({p:[x+rnd(-.5,.5),h+.05,z+rnd(-.5,.5)],v:[WIND.x*.45+rnd(-.5,.5),rnd(.5,1.7),WIND.z*.45+rnd(-.5,.5)],l:rnd(.4,.9)})}}
 // ---- A queda (QUEDA, em oceano.js): o que se ouve, o que respinga e quanto o conforto encolhe
 // FP.queda({n,lado,k,avisa,cava,fundo,enche,cor,luar}): n 0 ensaio, 1 primeira, 2 a grande. cava (m), fundo (s parado lá embaixo), enche (s) e cor da parede ('#07090d') trocam os da tabela. luar (0 a 1): luz na beirada do buraco. lado: para onde fica o meio do buraco, 1 direita e -1 esquerda. k: tamanho, a mais do conforto. avisa(nome): 'sobe', 'para', 'cai', 'bate' (o casco no fundo), 'fundo', 'enche', 'fim'
 // Ninguém sacode a câmera: quem sobe, some e bate é o barco. Balanço do barco (S.sway) e Bichos grandes longe (S.bl) encolhem a água: 1, metade ou 15%
 let qa=null,qk=0,pa=null;const PA={nod:[0,0,1,0],nco:[.02,.1,.12,0],nog:[0,-1,0,0]},PCOR=[.02,.1,.12];const calmo=()=>S.bl||balanco()<.3?.15:balanco()<.8?.5:1;
 function queda({n=1,lado=1,k=1,avisa,cava,fundo,enche,cor,luar=0}={}){if(!ok)return null;const f=k*calmo(),q=QUEDA.nova(oc,{n,barco:S.boat,rumo:st.yaw+lado*Math.PI/2,k:f,cava,fica:fundo,enche,avisa:x=>{if(x=='cai')SND.suga(f*(n>1?1:.75),q.T1+q.T2*.6);avisa&&avisa(x)}});q.f=f;q.cor=cor?v3(cor):null;q.luar=luar;q.lado=lado;q.mv=0;q.bail=Math.max(.5,G.bail||0);return qa=q}
 // a cada passo: percebe a pancada no fundo pela freada do casco, e não deixa o bote encher de vez
 function caindo(dt){const q=qa;if(!q.vivo){qa=null;return}G.bail=Math.min(G.bail||0,q.bail);if(q.fase=='cai'||q.fase=='fundo'){q.mv=Math.min(q.mv,st.vy);if(!q.bateu&&q.mv<-1&&st.vy>q.mv*.55){q.bateu=1;const b=B3[S.boat],f=clamp(-q.mv/6.5,.15,1);SND.baque(f);SND.slap(f);baque(f*.6);SND.queda(f*.5,.5*f);
   // a água espirra dos dois lados do casco, para fora e para cima
   const c=Math.cos(st.yaw),s=Math.sin(st.yaw),m=60+130*f;for(let i=0;i<m;i++){const z=rnd(b.za,b.zf*.92),l=i%2?1:-1,x=l*(hbf(b,z)+.08),v=rnd(1,3.2)*(.6+f),u=rnd(1.6,5)*(.55+f*.7);pinga([x*c+z*s,st.y+.1,z*c-x*s],[l*v*c+rnd(-.6,.6),u,-l*v*s+rnd(-.6,.6)],rnd(.7,1.5))}
   if(f>.4&&S.agua!==0)molha(FB().porte<3?10:5,1.1);q.avisa&&q.avisa('bate')}}}
 // a cada quadro: silêncio antes de cair, água que escorre pela parede do buraco e a altura do barco no desenho
 function buraco(dt){const q=qa,t=q&&q.t;qk=clamp(qk+(q?dt:-dt)*.5,0,1);SND.vao=q&&q.n?q.bateu||t>q.fundo?Math.max(0,SND.vao-dt*1.1):CLIMA.sv(q.cai-1.8,q.cai-.4,t):Math.max(0,(SND.vao||0)-dt*1.1);const k=q&&q.cava>0?clamp(q.cava/(q.funda*.6),0,1):0;
  // a parede escura, com fios de água que escorrem e giram: usa a mancha do mar (EFE.nod) enquanto há buraco e depois devolve a que estava
  if(k>.01){if(!pa){pa={nod:EFE.nod,nco:EFE.nco,nog:EFE.nog}}PA.nod[0]=OFF.x+Math.sin(q.rumo)*q.fx;PA.nod[1]=OFF.z+Math.cos(q.rumo)*q.fx;PA.nod[2]=q.raio*1.25;PA.nod[3]=k;PA.nog[0]=q.n>1?-q.lado:0;PA.nog[1]=-1;PA.nog[2]=q.luar;for(let i=0;i<3;i++)PA.nco[i]=q.cor?q.cor[i]:PCOR[i];EFE.nod=PA.nod;EFE.nco=PA.nco;EFE.nog=PA.nog}
  else if(pa){if(EFE.nod==PA.nod)Object.assign(EFE,pa);pa=null}
  // subindo: a água brota embaixo do barco e escorre para os lados da corcova
  if(q&&q.altura>.15&&q.t<q.cai&&Math.random()<dt*13){const a=rnd(6.283),d=q.morro*rnd(.22,.75),v=rnd(.5,1.1);SIN.espuma(OFF.x+Math.sin(a)*d,OFF.z+Math.cos(a)*d,rnd(.4,1),rnd(2.5,4),.7,{vx:Math.sin(a)*v,vz:Math.cos(a)*v})}
  if(!q||!(q.cava>.3))return;
  const r=q.raio,n=Math.min(26,q.cava*r*.9)*(q.fase=='enche'?1.6:1);for(let c=n*dt*8;c>0;c--)if(Math.random()<c){const a=rnd(6.283),d=r*rnd(1.05,1.35),X=Math.sin(q.rumo)*q.fx+Math.sin(a)*d,Z=Math.cos(q.rumo)*q.fx+Math.cos(a)*d,v=rnd(.6,2);pinga([X,height(X,Z)+.05,Z],[-Math.sin(a)*v,rnd(.2,1.1),-Math.cos(a)*v],rnd(.5,1.1))}}
 // ---- luz: nuvem na frente do sol, cortina de chuva e arco-íris
 let nu=[0,0],sol0=0,arcoK=0;const som=new Float32Array(16);
 const nuvem=seg=>{const c=sky.c,n=.5+.5*CLIMA.ruido(60,1.25,CLIMA.agora+seg*CLIMA.HORA*CLIMA.vel),l=.86-c*.62;return CLIMA.sv(l,l+.2,n)*Math.min(1,4.4*c*(1-c)+.1)};
 function luzPasso(dt){const n=WIND.sp||1;nu[0]-=WIND.x/n*(.009+WIND.sp*.0013)*dt;nu[1]-=WIND.z/n*(.009+WIND.sp*.0013)*dt;for(let i=0;i<16;i++)som[i]=nuvem((i-7.5)*3.2);sol0=nuvem(0);
  const s=CLIMA.sv,alvo=s(.05,.2,Math.max(sky.r,sky.mol*.55))*(1-s(.55,.85,sky.r))*(1-s(.5,.8,sky.c))*sky.sunI*(1-sol0)*(1-s(.45,.7,sky.sd[1]));arcoK+=(alvo-arcoK)*Math.min(1,dt*.3)}
 // banco de nuvem: vem das tempestades (temporal.js) e anda devagar no céu
 const ban=[0,0,.2,0];function bancoPasso(dt){let b=TEMPORAL.banco();if(EFE.ban&&EFE.ban.f>b.f)b=EFE.ban;const k=Math.min(1,dt*.7);if(b.f>.02&&ban[3]<.02){ban[0]=b.x;ban[1]=b.z;ban[2]=b.alt}else if(b.f>.02){ban[0]+=(b.x-ban[0])*k;ban[1]+=(b.z-ban[1])*k;ban[2]+=(b.alt-ban[2])*k}ban[3]+=(b.f-ban[3])*k}
 // sem sol, a água perde o turquesa: a cor dela vem da luz que entra e volta
 const cinza=w=>{const k=clamp((sky.c-.5)*.85+sky.r*.4,0,.74),g=(w[0]+w[1]*1.3+w[2])/3.3,l=1-.22*k;return[(w[0]+(g*.74-w[0])*k)*l,(w[1]+(g*.9-w[1])*k)*l,(w[2]+(g*.98-w[2])*k)*l]};
 const luz=()=>{const n=Math.hypot(WIND.x,WIND.z)||1,c=CLIMA.e.cort;return{ban,nu,vn:[WIND.x/n,WIND.z/n],som,arco:arcoK,mol:sky.mol,cort:c?[Math.sin(c.dir),Math.cos(c.dir),c.m,Math.min(1,c.f*1.15)]:[0,1,900,0]}};
 // Efeitos que os acontecimentos ligam (cenas.js): bio e leite (0 a 1), aur (aurora), nod (mancha no mar: x e z do mundo, raio, força), nco (cor e espuma da borda), nog (jeito dela: gira, faixa lisa, rumo das fileiras de espuma) e ban (nuvem de tempestade no horizonte: x, z, alt, f)
 // Lâmpadas que riscam o mar à noite: as quatro mais fortes para quem olha daqui. Entram e saem devagar, para o risco não pular
 const EFE={bio:0,leite:0,aur:0,nod:[0,0,0,0],nco:[0,0,0,0],nog:[0,0,0,0],ban:null,breu:0,nev:{az:0,larg:1.1,alto:.36,k:0,luz:0,c:NOITE.COR.nevoa.slice()},mexe:null},lz=new Float32Array(16),lzc=new Float32Array(16);let acesas=[],luzT=0;const NADA4=[0,0,0,0];
 function lampadas(dt){COISAS.brilha();if((luzT-=dt)<0){luzT=.5;const f=l=>l.f/(30+Math.hypot(l.x-OFF.x,l.z-OFF.z)),L=sky.night<.04?[]:[...(TERRA.on&&TERRA.luzes||[]),...CENARIO.luzes,...COISAS.luzes].filter(l=>Math.hypot(l.x-OFF.x,l.z-OFF.z)<900).sort((a,b)=>f(b)-f(a)).slice(0,4);for(const a of acesas)a.q=L.includes(a.l)?1:0;for(const l of L)if(!acesas.some(a=>a.l==l)&&acesas.length<4)acesas.push({l,q:1,k:0})}
  for(const a of acesas)a.k+=(a.q-a.k)*Math.min(1,dt*2.5);acesas=acesas.filter(a=>a.q||a.k>.02)}
 function efe(){for(let i=0;i<4;i++){const a=acesas[i],l=a&&a.l,p=i*4;if(l){lz[p]=l.x-OFF.x;lz[p+1]=l.y;lz[p+2]=l.z-OFF.z;lz[p+3]=l.f*a.k*(l.k===undefined?1:l.k)*(l.pisca?+(Math.sin(G.t*l.pisca)>.2):1);lzc.set(l.c,p)}else lz[p+3]=0}const q=pa?null:CENARIO.nod,n=q?q.nod:EFE.nod;return{bio:EFE.bio,leite:EFE.leite,aur:EFE.aur,nod:[n[0]-OFF.x,n[1]-OFF.z,n[2],n[3]],nco:q?q.nco:EFE.nco,nog:q?NADA4:EFE.nog,lz,lzc}}
 let fpP=[],drops=[];const pinga=(p,v,l)=>{if(fpP.length<900)fpP.push({p,v,l})},molha=(n,r=1,l=1)=>{if(drops.length<90)for(let i=0;i<n;i++)drops.push({x:rnd(W),y:rnd(H*.92),r:rnd(1.1,4.4)*r*Math.max(1,H/420),l:rnd(1,2.8)*l})};
 const q={n:0,s:0,a:0,t:0,b:0,v:0,k:1,r:0,l:0,i:0,js:0};let zoom=1,lean_s=0,lastY=0,rope=new Rope(15),fita=new Rope(8),hand={P:[0,0,0],D:[0,0,1],k:[0,0,0]},fl=null,cent=null,fauna=null,faT=14;const agua=(x,z)=>oc.agua(x,z),height=(x,z)=>oc.agua(x,z).y;
 // Uma vez por quadro: o que é só aparência e a conta do mar, em fatias
 // a serra e a outra margem mudam devagar: refaz a imagem de longe um pouco por quadro
 // na chegada vai até quatro vezes mais depressa, mas só enquanto couber em 1,6 ms: o rascunho já está na tela
 function longe(){if(!TERRA.on)return;const n=leve?5:low>2?16:40,t=performance.now();let k=TERRA.longe>250?4:1,v;do v=TERRA.horizonte(n);while(!v&&--k&&performance.now()-t<1.6);if(v){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pano);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,TERRA.imagem)}}
 let comeco=0;function quadro(dt){if(!ok)return;comeco=performance.now();corpo(dt);LEME.quadro(dt);ACHADO.quadro(dt);longe();LUGAR.step(dt);SIN.step(dt);BICHOS.quadro(dt);COLOSSO3D.quadro(dt);CENAS.quadro(dt);CENARIO.quadro(dt);buraco(dt);NOITE.quadro(dt);NEVOA.quadro(dt);luzPasso(dt);rasto(dt);bancoPasso(dt);lampadas(dt);borrifo(dt);oc.trabalha(dt);
  // a atenção fecha na boia: a vista aproxima um pouco com a linha na água e mais no beliscão
  zoom+=((NAMAO.on?NAMAO.zoom:PESCA.on?PESCA.I?.8:1:G.st=='nibble'||G.st=='bite'?.74:G.st=='sink'?.88:1)-zoom)*Math.min(1,dt*2.2);
  for(const p of fpP){p.l-=dt;p.v[1]-=9.8*dt;p.v[0]+=(WIND.x-p.v[0])*.35*dt;p.v[2]+=(WIND.z-p.v[2])*.35*dt;for(let i=0;i<3;i++)p.p[i]+=p.v[i]*dt}fpP=fpP.filter(p=>p.l>0&&p.p[1]>Math.min(0,st.y)-3);
  for(const d of drops){d.l-=dt;d.y+=dt*(6+d.r*7)}drops=drops.filter(d=>d.l>0);if(sky.r>.3&&Math.random()<dt*sky.r*5)drops.push({x:rnd(W),y:rnd(H*.8),r:rnd(.8,2.2),l:rnd(.6,1.8)});
  if(E.id=='baia'||E.id=='mangue'){faT-=dt;if(faT<0&&!fauna&&sky.night<.6){fauna={k:'guara',a:look.y+st.yaw,t:0,s:pick([-1,1]),h:rnd(9,16),d:rnd(38,60)};faT=rnd(90,200);if(!S.guara){S.guara=1;toast('Um bando de guarás passando.','hot')}}if(fauna){fauna.t+=dt;if(fauna.t>16)fauna=null}}}
 // olho, casco e câmera a partir do movimento do barco e do olhar. O pescoço e os joelhos seguram parte do balanço (CABECA)
 // bal: quanto do balanço esta pose mostra. A física sempre usa 1. O ajuste "Balanço do barco" (S.sway) só entra no desenho
 // Quem mexe em quê, para o mesmo balanço nunca entrar duas vezes no quadro. r: inclinação do casco na física; q: S.sway; h: Horizonte (S.hor), 1 solto, 0,5 meio firme, 0 firme
 //   barco   gira r·q
 //   câmera  gira r·q·CABECA·h, contado do horizonte e não do barco: não se soma ao giro do barco
 //   na tela, o horizonte inclina r·q·CABECA·h e a borda do barco r·q·(1 - CABECA·h). A soma é sempre r·q, qualquer que seja o ajuste
 //   olho    anda com o casco uma vez só: altura dele vezes o giro r·q, mais y·q
 //   corpo   troca o apoio para o lado alto (até 5 cm), a partir da velocidade do balanço e não do ângulo, e na pancada de proa os joelhos cedem (até 4 cm). Só desloca o olho: não gira a câmera
 // O corpo, h e o tremor da vara são só aparência: entram em suave, depois da física, e volta() desfaz
 // baY: quanto da altura do barco aparece. É igual a bal, menos na queda (qk, abaixo): ali a altura é inteira, senão o barco ficaria no ar enquanto a água some, e o conforto vem de encolher a água
 const CABECA=.74,HOR=[1,.5,0];let bal=1,baY=1,hz=1;const balanco=()=>S.sway===undefined?1:S.sway;
 function pose(q=1,h=1){bal=q;baY=q+(1-q)*qk;hz=h;const b=B3[S.boat],Rf=mul(ry(st.yaw),mul(rx(st.p*q),rz(st.r*q)));for(let i=0;i<9;i++)Rb[i]=Rf[i];
  // de pé para pescar, sentado para remar: em pé se vê melhor a água
  const pe=emPe(),p=BORDO.soma(PESCA.Q),e=mv(Rb,G.remoto?[0,2.35,-1.1]:V.add(b.eye,[p[0],p[1]+pe,NAV.corpo+p[2]]));   // veículo sem gente: a câmera fica no mastro
  eye=BORDO.capa()||[e[0],e[1]+st.y*baY+Math.sin(G.t*1.4)*.006,e[2]];if(BORDO.capa())hz=0;mira3()}
 function mira3(){const k=bal*CABECA*hz;C=mul(mul(ry(st.yaw),mul(rx(st.p*k),rz(st.r*k))),mul(ry(look.y),rx(look.p-(H>W?.02:.11))));ft=Math.tan([.5,.62,.78][S.fov]*(H>W?1.12:1)*zoom)}
 // ---- corpo e vara, só no desenho
 // cp: deslocamento do olho para o lado, com mola sem repique. gp: pancada de proa, um mergulho curto, nunca igual ao anterior. vb: a fisgada corre na vara e na mão, e o quadro fica quieto. Medidas: ajuste do jogo
 let litN=[1,1,1];const cp={x:0,v:0,y:0,l:0},gp={t:9,a:0,w:1,am:8,l:0},vb={t:9,f:0,w:17};let liso=null,dq=1/60;
 const baque=f=>{if(gp.t<.35)return;Object.assign(gp,{t:0,a:Math.min(1,f*rnd(.75,1.25)),w:rnd(12,19),am:rnd(6.5,10),l:rnd(-.3,.3)})},vibra=f=>{Object.assign(vb,{t:0,f,w:rnd(88,112)})};
 function corpo(dt){dq=dt;gp.t+=dt;vb.t+=dt;const a=-st.vr,x=Math.sign(a)*.05*clamp((Math.abs(a)-.05)/.45,0,1)*(1-.75*NAV.e),w=7;cp.v+=(w*w*(x-cp.x)-2*w*cp.v)*Math.min(dt,.05);cp.x+=cp.v*Math.min(dt,.05);
  const g=gp.t<.8?gp.a*Math.exp(-gp.t*gp.am)*Math.sin(gp.t*gp.w)*HOR[S.hor|0]:0;cp.y=-.055*g-.25*Math.abs(cp.x);cp.l=cp.x+g*gp.l*.05}
 // a vara no desenho: tira o tremor (S.trem abaixo de 1) e põe a vibração da fisgada. A vergada, que é lenta, fica
 function vara(){const n=ROD.p.length-1,k=S.trem===undefined?1:S.trem,d=ROD.p.map((p,i)=>V.sub(p,V.add(ROD.P,ROD.D,ROD.L*i/n)));if(!liso||liso.length!=d.length||V.len(V.sub(liso[n],d[n]))>.8)liso=d.map(p=>p.slice());const m=1-Math.exp(-dq/.13);for(let i=0;i<=n;i++)for(let j=0;j<3;j++)liso[i][j]+=(d[i][j]-liso[i][j])*m;
  if(k<1)ROD.p=ROD.p.map((p,i)=>p.map((v,j)=>v+(liso[i][j]-d[i][j])*(1-k)));if(vb.t<.7&&k){const s=mv(C,[.5,.87,0]),a=vb.f*k*Math.exp(-vb.t*7)*Math.sin(vb.t*vb.w);ROD.P=V.add(ROD.P,s,a*.004);ROD.p=ROD.p.map((p,i)=>V.add(p,s,a*(.004+.055*(i/n)**2)))}}
 // Física, sempre de 1/120 em 1/120 de segundo, não importa quantos quadros a tela faz
 function passo(dt){if(!ok)return;NAV.step(dt);BORDO.passo(dt);if(oc.anda(dt))mar();ondula(dt);stepWind(dt);if(NOITE.preso||NOITE.segurou)NOITE.segura(dt,{c:barco,q:qa,solto:NAV.movel,ox:OFF.x,oz:OFF.z});motion(dt);if(qa)caindo(dt);BICHOS.passo(dt);COLOSSO3D.passo(dt);CENAS.passo(dt);ENCONTROS.passo(dt);MISTERIO.passo(dt);GRANDES.passo(dt);PINGUIM.passo(dt);COLOSSO.anda(dt);G.relogio===undefined||BOLETIM.passo(dt);COISAS.passo(dt);
  look.y+=(look.base+look.ty-look.y)*Math.min(1,dt*7);look.p+=(look.tp-look.p)*Math.min(1,dt*7);pose();const b=B3[S.boat];
  LOOSE.step(dt,st.r,st.p);FLOATS.step(dt);
  // mão, vara e linha
  // o braço segura a vara: a direção segue o olhar com atraso curto e sem oscilar (amortecimento crítico)
  const un0=['sink','nibble','bite','haul','fight'].includes(G.st);lean_s+=((G.lean||0)-lean_s)*Math.min(1,dt*6);
  const rate=clamp((look.y-lastY)/Math.max(dt,.004),-3,3);lastY=look.y;const tgtX=-rate*.008,wn=10;look_s.v+=(wn*wn*(tgtX-look_s.x)-2*wn*look_s.v)*Math.min(dt,.03);look_s.x+=look_s.v*Math.min(dt,.03);
  const vy=G.vy||0,br=clamp(vy/1.2,0,1),el=Math.min(1.95,G.ang*.6+.06-st.p*.1+vy),ln=lean_s+(G.vx||0),k=[.25+ln*.1,-.33+br*.2,.6-br*.12],hd=-.15+ln*.55+look_s.x,d=[Math.sin(hd)*Math.cos(el),Math.sin(el),Math.cos(hd)*Math.cos(el)];
  hand={P:V.add(eye,mv(C,k)),D:mv(C,d)};
  // pesca nova: a vara obedece ao jogador e ao horizonte, não à câmera. Baixa, os braços esticam; alta, as mãos vão ao peito
  mao_+=((PESCA.vale?1:0)-mao_)*Math.min(1,dt*9);if(mao_<.001)mao_=0;ROD.viga=PESCA.on?ACOES[S.eq[1]].viga:null;
  if(mao_){const e=PESCA.el,a=look.y-.15+PESCA.l,f=.6+BRIGA.braco(e),M=mul(ry(st.yaw),mul(rx(st.p*.55),rz(st.r*.55))),s=Math.sin(look.y),c=Math.cos(look.y),x=.25+PESCA.l*.12,D=mv(M,[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)]),P=V.add(eye,mv(ry(st.yaw),[x*c+f*s,-.36+.1*clamp(e,0,1),f*c-x*s])),w=mao_>.995?1:mao_,Dm=V.add(hand.D.map(v=>v*(1-w)),D,w),n=V.len(Dm);hand={P:V.add(hand.P.map(v=>v*(1-w)),P,w),D:Dm.map(v=>v/n)}}
  // remando, a vara fica apoiada nos bancos
  if(NAV.e>0){const[p,r]=NAV.descanso(),n=V.len(r),u=NAV.e*NAV.e*(3-2*NAV.e),P=casco(p),D=mv(Rb,r.map(a=>a/n)),Dm=V.add(hand.D.map(a=>a*(1-u)),D,u),l=V.len(Dm);hand={P:V.add(hand.P.map(a=>a*(1-u)),P,u),D:Dm.map(a=>a/l)}}
  // com o peixe na mão, a vara desce para o lado e sai da vista
  if(NAMAO.baixa){const u=NAMAO.baixa,D=V.add(hand.D.map(a=>a*(1-u)),mv(C,[.86,-.45,.25]),u),l=V.len(D);hand={P:V.add(hand.P,mv(C,[.25*u,-.6*u,0])),D:D.map(a=>a/l)}}
  hand=BORDO.mao(hand,casco,Rb,C);
  // força da linha na ponta: peso da isca no ar, puxão e cabeçadas do peixe na água
  let load=[0,0,0];G.nj=Math.max(0,(G.nj||0)-dt);if(ROD.ok){const T0=ROD.tip();if(PESCA.ativa){const v=V.sub(PESCA.alvo||lure(),T0),n=V.len(v)||1,q=PESCA.forca()/ROD.N;load=v.map(x=>x/n*q);G.tv=0}else if(un0){const l=lure(),v=V.sub(l,T0),n=V.len(v)||1;let q=.02;if(G.st=='fight'){const F=G.F,sh=F.mode=='pull'?(Math.sin(G.t*9)+Math.sin(G.t*5.7+1))*.03*F.stam:0;q=F.T*(1+sh)}else if(G.st=='bite')q=.3+.3*Math.exp(-(G.bw-G.nt)*4)+.12*Math.abs(Math.sin(G.t*17));else if(G.st=='nibble')q=.03+(G.nj>0?.3:0);else if(G.st=='sink'&&!G.held)q=.045*(1-(G.fundo||0));else if(G.st=='haul')q=G.held?.4:.16;else if(G.held)q=.1;load=v.map(x=>x/n*q);
     // subida do barco ou da vara estica a linha; descida afrouxa
     const vv=V.dot(ROD.Rv,v)/n;G.tv+=(clamp(-vv,-1.4,1.4)-(G.tv||0))*Math.min(1,dt*8)}
    else{const g=G.st=='fly'?.05:.022/(1+S.rod*.5),r=rope.p[2]?V.sub(rope.p[2],rope.p[0]):[0,-1,0],n=V.len(r)||1;load=r.map(x=>x/n*g);G.tv=0}}
  if(!isFinite(G.tv))G.tv=0;ROD.step(dt,hand.P,hand.D,load);const T=ROD.tip();
  // o vento carrega a boia; a corrente também, se o barco está ancorado. Solto, quem cuida disso é o remo.js
  if((G.st=='sink'||G.st=='nibble')&&!G.held&&!PESCA.on){const ca=Math.cos(G.az),sa=Math.sin(G.az),c=NAV.solto?[0,0]:MARGEM.on?MARGEM.corrente():[tide.cur*.16,0];G.az+=((WIND.x*.022+c[0])*ca-(WIND.z*.022+c[1])*sa)/Math.max(4,G.D||10)*dt}
  // rochedo mais alto que a isca é parede: ela bate e cai no pé dele
  if(G.st=='fly'&&fpOn()){if(!fl){fl=tiro(T,G.az,ate(G.pw||.5,G.az));G.fpL=false}
   if(!G.fpL){const x0=fl.p[0],z0=fl.p[2];voa(fl,dt);let chao=PESCA.terra(fl.p[0],fl.p[2]);if(chao>fl.p[1]+.6){fl.p[0]=x0;fl.p[2]=z0;fl.v[0]*=-.1;fl.v[2]*=-.1;chao=PESCA.terra(x0,z0);SND.pedra(1)}if(fl.p[1]<=Math.max(chao,height(fl.p[0],fl.p[2]))){G.fpL=true;const D=Math.hypot(fl.p[0],fl.p[2]);G.az=Math.atan2(fl.p[0],fl.p[2]);G.D=D;G.D0=Math.max(1.5,D-(b.zf*.55+2));for(let i=chao>-9?16:0;i<16;i++)fpP.push({p:[fl.p[0],fl.p[1]+.03,fl.p[2]],v:[rnd(-1,1),rnd(1.2,3),rnd(-1,1)],l:.6})}}}else fl=null;
  const inW=['sink','nibble','bite','haul','fight'].includes(G.st);G.fundo=(G.fundo||0)+((G.st=='sink'&&!G.held&&noFundo()?1:0)-(G.fundo||0))*Math.min(1,dt*(G.held?9:3.2));if(PESCA.ativa&&inW){const l=PESCA.B&&PESCA.B.ar?PESCA.B.p:lure(),D=V.len(V.sub(l,T));rope.step(dt,{a:T,b:[l[0],l[1]+.02,l[2]],L:D*(1.0006+.05*Math.min(1,PESCA.folga()*1.4))+Math.min(1.5,PESCA.folga()*.5),cd:1.2,sea:agua,it:10})}
  else if(inW){const l=lure(),D=V.len(V.sub(l,T)),tight=G.st=='fight'?.88+.12*G.F.T:G.held?.95:G.st=='bite'||G.st=='haul'?.95:.1;rope.step(dt,{a:T,b:[l[0],l[1]+.03,l[2]],L:D*(1+(1-tight)*.022+G.fundo*.085),cd:1.5,sea:agua,it:10})}
  else if(fl)rope.step(dt,{a:T,b:fl.p,L:V.len(V.sub(fl.p,T))*1.035,cd:1.1,it:8});else{if(V.len(V.sub(rope.p[0],T))>1.2)rope.put(T,V.add(T,[0,-.6,0]));rope.step(dt,{a:T,b:null,L:.5,w:.16,cd:2.2,cdEnd:.42,it:13,da:.986})}
  const lb=mv(Rb,[b.lamp[0],b.lamp[1]+.13,b.lamp[2]]);lb[1]+=st.y;if(V.len(V.sub(fita.p[0],lb))>1)fita.put(lb,V.add(lb,[.3,0,-.3]));fita.step(dt,{a:lb,b:null,L:.5+FB().porte*.12,w:1,cd:3.4,it:6});
  // linha no mundo
  if(!PESCA.ativa&&!(PESCA.on&&G.st=='fly')&&['fly','sink','nibble','bite','haul','fight'].includes(G.st)){const tp=tip(),q0=clamp((G.hx-tp.x)/Math.max(10,(G.fx1||W)-tp.x),0,1.35);G.D=b.zf*.55+2+(G.D0||12)*q0;if(G.st=='fight'){const F=G.F;G.az=(G.az||0)+((F.mode=='pull'?F.side:-gira(G.az-st.yaw-look.y)*.8)*.16*dt)*(F.stam+.2);look.ty+=(clamp(gira(G.az-st.yaw-look.base),-1.2,1.2)-look.ty)*dt*.8}}}
 // voo da isca: o mesmo cálculo para o arremesso e para o alvo que aparece na água. O alvo também para no pé do rochedo
 const tiro=(T,az,pw)=>{const c=PESCA.tiro(),v=(PESCA.rente||(v=>v))((5.5+10.5*pw)*(c?c.v:1),pw,az,T),e=.72;arr=c?c.cd:.021;return{p:T.slice(),v:[Math.sin(az)*Math.cos(e)*v,Math.sin(e)*v,Math.cos(az)*Math.cos(e)*v]}};
 const voa=(q,dt)=>{const r=[q.v[0]-WIND.x,q.v[1],q.v[2]-WIND.z],s=V.len(r),cd=arr;for(let i=0;i<3;i++){q.v[i]+=(-r[i]*s*cd+(i==1?-9.8:0))*dt;q.p[i]+=q.v[i]*dt}};
 function cai(pw,az=look.y+st.yaw){const q=tiro(ROD.tip(),az,pw);for(let i=0;i<480&&q.p[1]>0;i++)voa(q,TIQUE);let[x,,z]=q.p,t=PESCA.terra(x,z);for(let i=0;i<40&&t>1.8&&!MARGEM.on;i++){x*=.94;z*=.94;t=PESCA.terra(x,z)}return[x,Math.max(t,height(x,z))+.04,z]}
 // perto da margem a isca não passa da água: encurta o arremesso até ela cair onde há fundo. Sem água em nenhuma distância, cai na lama onde a pessoa jogou
 function ate(pw,az){const p0=pw;if(MARGEM.on&&BAIA.dist(OFF.x,OFF.z)<34)for(let i=0;i<13&&pw>.03;i++){const p=cai(pw,az);if(MARGEM.isca(p[0],p[2]))return pw;pw=Math.max(.02,pw-.08)}return p0}
 // Com o celular não há ponteiro na tela: o alvo mostra onde a isca vai cair
 function alvo(){if(!G.cel||!ROD.ok)return;const pw=G.arma?G.forca:G.pow,c=pw>.93?'#7fe06a':'#ffd23f',ponto=(p,k)=>{const q=proj(p);if(q)px(q[0]-k/2,q[1]-1,c,k,2)};
  // seta que aponta para o lugar, grande o bastante para ver do sofá
  const seta=p=>{const q=proj(p);if(!q)return;const n=Math.max(5,Math.round(H/42)),x=Math.round(q[0]),y=Math.round(q[1]-n*.8-Math.abs(Math.sin(G.t*4))*n*.5);for(let i=-1;i<=n;i++)px(x-(n-i)-1,y-n+i-1,INK,(n-i)*2+3,3);for(let i=0;i<n;i++)px(x-(n-i)+1,y-n+i,c,(n-i)*2-1,1)};
  if(G.st=='charge'||G.arma&&G.st=='idle'&&!NAV.remo){const az=MARGEM.on?MARGEM.rumo(look.y+st.yaw):look.y+st.yaw,p=cai(ate(pw,az),az),r=Math.max(.8,Math.hypot(p[0],p[2])*.07);for(let i=0;i<20;i++){const a=i/20*6.283+G.t*.6,x=p[0]+Math.sin(a)*r,z=p[2]+Math.cos(a)*r;ponto([x,height(x,z)+.04,z],i%2?3:2)}seta(p)}}
 // ponto do barco para o desenho
 const gira=a=>Math.atan2(Math.sin(a),Math.cos(a)),casco=p=>{const w=mv(Rb,p);w[1]+=st.y*baY;return w};
 function proj(p){const v=mt(C,[p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]]);if(v[2]<.12)return null;const f=H/2/ft;return[W/2+v[0]/v[2]*f,H/2-v[1]/v[2]*f,v[2],f]}
 const vproj=v=>{const f=H/2/ft;return[W/2+v[0]/v[2]*f,H/2-v[1]/v[2]*f,v[2],f]};
 function lure(){const x=Math.sin(G.az||0)*G.D,z=Math.cos(G.az||0)*G.D;return[x,Math.max(height(x,z),PESCA.terra(x,z)),z]}
 // malha da vara, refeita a cada quadro a partir da viga
 // A vara muda de forma a cada quadro. Os canos dela são escritos direto numa lista fixa, sem criar nada: é a malha mais refeita do jogo
 let rodV=null,rodN=0,vd=new Float32Array(48e3),vn_=0;const VOLTA={},CORV={};
 const corv=h=>CORV[h]||(CORV[h]=hex(h).map(v=>v/255)),dv=(c,u,v)=>{const d=vd;let o=vn_;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=c[3];d[o+4]=c[4];d[o+5]=c[5];d[o+6]=c[6];d[o+7]=c[7];d[o+8]=c[8];d[o+9]=u;d[o+10]=v;d[o+11]=c[9];vn_=o+12},K0=new Float64Array(10);
 // mesmo cano de meshKit().tube (oceano.js): de p a q, raio r, n lados
 function cano(p,q,r,h,m=0,n=6){if(vn_+n*72>vd.length)return;let wx=q[0]-p[0],wy=q[1]-p[1],wz=q[2]-p[2];const l=Math.hypot(wx,wy,wz);wx/=l;wy/=l;wz/=l;let ux,uy,uz;if(Math.abs(wy)<.9){ux=wz;uy=0;uz=-wx}else{ux=0;uy=-wz;uz=wy}const k=Math.hypot(ux,uy,uz);ux/=k;uy/=k;uz/=k;const vx=wy*uz-wz*uy,vy=wz*ux-wx*uz,vz=wx*uy-wy*ux,A=VOLTA[n]||(VOLTA[n]=Array.from({length:n+1},(_,j)=>[Math.cos(j/n*6.2832),Math.sin(j/n*6.2832)])),c=corv(h),o=K0;o[6]=c[0];o[7]=c[1];o[8]=c[2];o[9]=m;
  for(let j=0;j<n;j++){const a=A[j],b=A[j+1],ax=(ux*a[0]+vx*a[1])*r,ay=(uy*a[0]+vy*a[1])*r,az=(uz*a[0]+vz*a[1])*r,bx=(ux*b[0]+vx*b[1])*r,by=(uy*b[0]+vy*b[1])*r,bz=(uz*b[0]+vz*b[1])*r,ex=bx-ax,ey=by-ay,ez=bz-az,X=wy*ez-wz*ey,Y=wz*ex-wx*ez,Z=wx*ey-wy*ex,g=Math.hypot(X,Y,Z)||1,v0=j*.1,v1=j*.1+.1;o[3]=X/g;o[4]=Y/g;o[5]=Z/g;
   const P=(e,x,y,z,u,v)=>{o[0]=e[0]+x;o[1]=e[1]+y;o[2]=e[2]+z;dv(o,u,v)};P(p,ax,ay,az,0,v0);P(q,ax,ay,az,l,v0);P(q,bx,by,bz,l,v1);P(p,ax,ay,az,0,v0);P(q,bx,by,bz,l,v1);P(p,bx,by,bz,0,v1)}}
 function rodMesh(){vn_=0;const K={tube:cano},n=20,cv_=TRALHA.cor(),c=cv_.v,r=q=>q<.13?.0165:.0095*(1-q)+.0036,p=[];for(let i=0;i<=n;i++)p.push(ROD.at(i/n));for(let i=0;i<n;i++){const q=i/n,a=p[i],b=p[i+1],cl=i<2?'#c9a070':i==2?'#2a3238':i%4==3?mix(c,'#ffffff',.55):c;K.tube(a,b,r((i+.5)/n)*(H>W?1.15:1),cl,i<2?1:cv_.g?2:0,6)}
  const side=mv(C,[1,0,0]),dn=(()=>{const d=ROD.D,u=mv(C,[0,-1,0]),k=V.dot(u,d);const v=V.add(u,d,-k),l=V.len(v);return v.map(q=>q/l)})(),A=(q,x,y)=>V.add(V.add(V.add(ROD.P,ROD.D,q),side,x),dn,y);
  K.tube(A(-.12,0,0),A(0,0,0),.0165,'#c9a070',1,6);K.tube(A(-.14,0,0),A(-.12,0,0),.02,'#2a3238',0,6);K.tube(A(.2,0,.01),A(.2,0,.05),.007,'#4c565c',2,6);K.tube(A(.165,0,.075),A(.24,0,.075),.034,'#39454c',2,10);K.tube(A(.175,0,.075),A(.23,0,.075),.0365,cv_.l,0,10);K.tube(A(.158,0,.075),A(.168,0,.075),.041,'#c3ced2',2,10);K.tube(A(.237,0,.075),A(.247,0,.075),.041,'#c3ced2',2,10);
  const an=G.reelA||0,co=Math.cos(an)*.055,si=Math.sin(an)*.055;K.tube(A(.2,-.03,.075),A(.2,-.062,.075),.007,'#dfe8ea',2,6);K.tube(A(.2,-.06,.075),A(.2+co,-.064,.075+si),.0065,'#dfe8ea',2,6);K.tube(A(.2+co,-.064,.075+si),A(.2+co,-.1,.075+si),.011,'#26323c',0,8);
  for(const q of[.3,.45,.6,.74,.87,.985]){const o=ROD.at(q),t=.016*(1.15-q);for(let j=0;j<6;j++){const a=j/6*6.2832,e=(j+1)/6*6.2832,Q=a=>V.add(V.add(o,side,Math.cos(a)*t),dn,Math.sin(a)*t+t+.003);K.tube(Q(a),Q(e),.0016,'#e8eef0',2,3)}}
  if(!rodV){rodV={v:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(rodV.v);gl.bindBuffer(gl.ARRAY_BUFFER,rodV.b);let o=0;for(const nm of['p','n','c','m']){const l=gl.getAttribLocation(P.boat.p,nm);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,48,o);o+=12}gl.bindVertexArray(null)}gl.bindBuffer(gl.ARRAY_BUFFER,rodV.b);gl.bufferData(gl.ARRAY_BUFFER,vd.subarray(0,vn_),gl.DYNAMIC_DRAW);rodN=vn_/12}
 const look_s={x:0,v:0};let mao_=0,arr=.021;
 // ---- Interpolação: a tela mostra um instante entre o penúltimo e o último passo da física
 // foto() guarda o penúltimo; mistura() põe tudo no meio do caminho; volta() devolve o presente
 const NUM=[[()=>st,'y'],[()=>st,'p'],[()=>st,'r'],[()=>st,'yaw',1],[()=>look,'y'],[()=>look,'p'],[()=>OFF,'x'],[()=>OFF,'z'],[()=>oc.der,'x'],[()=>oc.der,'z'],[()=>G,'D'],[()=>G,'az',1],[()=>LEME.L,'roda'],[()=>LEME.L,'gas'],[()=>NAV.SENTA,'v'],[()=>CORRICO.asas,'k']];let foi=null,hoje=null;
 const campos=()=>{const l=NUM.map(([o,k,a])=>[o()||{},k,a]);for(const o of NAV.remos)l.push([o,'az'],[o,'el'],[o,'rl'],[o,'lx']);for(const w of oc.sw)l.push([w,3,1]);for(const o of LOOSE.list)l.push([o,'x'],[o,'z'],[o,'a']);for(const o of FLOATS.list)l.push([o,'x'],[o,'z'],[o,'a']);for(const x of PESCA.campos())l.push(x);for(const x of COISAS.campos())l.push(x);for(const x of BICHOS.campos())l.push(x);return l};
 const fios=()=>[[ROD,'p'],[rope,'p'],[fita,'p']],tresV=()=>[ROD.P,ROD.D,eye];
 function foto(){if(!ok)return;foi={n:campos().map(([o,k])=>[o,k,o[k]]),f:fios().map(([o,k])=>o[k].map(p=>p.slice())),v:tresV().map(p=>p.slice()),b:S.boat}}
 function mistura(k){hoje=null;if(!foi||foi.b!=S.boat)return;const m=new Map();for(const[o,c,v]of foi.n){let x=m.get(o);if(!x)m.set(o,x={});x[c]=v}
  hoje={n:[],f:fios().map(([o,c])=>[o,c,o[c]]),P:ROD.P,D:ROD.D};const longe=Math.hypot(OFF.x-(m.get(OFF)||OFF).x,OFF.z-(m.get(OFF)||OFF).z)>2,j=longe?1:k;hoje.j=j;
  for(const[o,c,a]of campos()){const x=m.get(o);if(!x||x[c]===undefined||!isFinite(x[c])||!isFinite(o[c]))continue;const v=o[c];hoje.n.push([o,c,v]);o[c]=x[c]+(a?gira(v-x[c]):v-x[c])*j}
  const vai=(a,b)=>[a[0]+(b[0]-a[0])*j,a[1]+(b[1]-a[1])*j,a[2]+(b[2]-a[2])*j];hoje.f.forEach(([o,c,p],i)=>{const q=foi.f[i];if(q.length==p.length)o[c]=p.map((b,u)=>vai(q[u],b))});ROD.P=vai(foi.v[0],ROD.P);ROD.D=vai(foi.v[1],ROD.D);const e=eye;pose();const d=V.sub(vai(foi.v[2],e),eye);eye=V.add(eye,d);mira3();suave(balanco(),d,HOR[S.hor|0])}
 // balanço, horizonte e corpo, só no desenho: a câmera e o barco mexem menos, e o que está preso a eles vai junto. A linha é levada na ponta da vara e fica onde está na água
 function suave(q,d,h){const e0=eye,C0=C,R0=Rb.slice(),y0=st.y,u=BORDO.sup||NAV.e*NAV.e*(3-2*NAV.e);pose(q,h);eye=V.add(V.add(eye,d),mv(ry(st.yaw),[cp.l*q,cp.y*q,0]));mira3();const vira=(A,B,v)=>mv(A,mt(B,v)),mao=p=>{const a=V.add(eye,vira(C,C0,V.sub(p,e0)));if(!u)return a;const b=vira(Rb,R0,V.sub(p,[0,y0,0]));b[1]+=y0*baY;return a.map((v,i)=>v+(b[i]-v)*u)};
  const t0=ROD.tip().slice();ROD.p=ROD.p.map(mao);ROD.D=vira(C,C0,ROD.D);ROD.P=mao(ROD.P);vara();const t=V.sub(ROD.tip(),t0),n=rope.p.length-1,preso=G.st!='idle'&&G.st!='charge'&&G.st!='menu';rope.p=rope.p.map((p,i)=>V.add(p,t,preso?1-i/n:1));fita.p=fita.p.map(p=>{const b=vira(Rb,R0,V.sub(p,[0,y0,0]));b[1]+=y0*baY;return b})}
 function volta(){if(!hoje)return;for(const[o,c,v]of hoje.n)o[c]=v;for(const[o,c,p]of hoje.f)o[c]=p;ROD.P=hoje.P;ROD.D=hoje.D;hoje=null;pose()}
 // k: de 0 (penúltimo passo) a 1 (último)
 function draw(k=1){if(!ok)return;if(!ROD.ok)ROD.reset(hand.P,hand.D);const t=G.t,atras=(1-k)*TIQUE;G.t-=atras;mistura(k);oc.mistura(atras);pinta();oc.fim();G.t=t;volta()}
 // Até que rumo, para cada lado, a malha do mar precisa ir: o canto mais aberto da vista e uma folga para a água que a onda empurra de lado. Olhando para os pés, a volta inteira
 function leque(){const a=look.y+st.yaw,S=Math.sin(a),K=Math.cos(a);let m=0;if(-C[7]>.001&&Math.abs(C[1]/C[7])<ft*W/H&&Math.abs(C[4]/C[7])<ft)return 3.1;
  for(const x of[-ft*W/H,ft*W/H])for(const y of[-ft,ft]){const X=C[0]*x+C[3]*y+C[6],Z=C[2]*x+C[5]*y+C[8];m=Math.max(m,Math.abs(Math.atan2(X*K-Z*S,X*S+Z*K)))}
  return Math.min(3.1,m+.12+Math.min(.42,.5*MAR.total()/Math.max(1.4,eye[1])))}
 // Espuma do mar aberto: presa à água, com os riscos no rumo do vento. A direção e a força seguem o vento devagar (riscos duram minutos, a rajada não):
 // o desenho gira em volta do barco, sem escorregar por cima da água. ed: rumo, eo: quanto a água já andou, nas duas escalas, ris: quanto do mar tem riscos quanto as cristas quebram e a partir de que altura (em alturas do mar)
 const riscos={n:0,a:0,v:0,x:0,z:0,F:[0,0]},RU={ed:[0,1],eo:[0,0,0,0],ris:[0,0,0,0],esu:0};
 function rasto(dt){const s=riscos;s.n+=dt;const k=Math.min(1,dt/Math.min(60,.5+s.n*.5));s.a+=Math.atan2(Math.sin(WIND.az-s.a),Math.cos(WIND.az-s.a))*k;s.v+=(WIND.sp-s.v)*Math.min(1,k*2);const u=Math.max(0,s.v-12);RU.ris[0]=Math.min(1.1,u*.024+u*u*.0007);RU.ris[1]=CLIMA.sv(6.5,11,s.v);const h=1/Math.max(MAR.total(),.5);RU.ris[3]=h*4.55;RU.ris[2]=(.73-.1*CLIMA.sv(14,30,s.v))*4.55}
 function espumaU(x,z){const s=riscos,S=RU.ed[0]=Math.sin(s.a),K=RU.ed[1]=Math.cos(s.a),a=x-s.x,b=z-s.z,e=LEVE.ESC;s.x=x;s.z=z;s.F[0]+=a*K-b*S;s.F[1]+=a*S+b*K;for(let i=0;i<4;i++){const v=s.F[i&1]*e[i];RU.eo[i]=v-Math.floor(v)}RU.esu=leve?6:10;return RU}
 function pinta(){
  const hull=B3[S.boat],bp=[0,st.y*baY,0],lp=mv(Rb,hull.lamp);lp[1]+=bp[1];const lpG=S.lampOff||G.remoto?[0,-999,0]:lp;const un=['sink','nibble','bite','fight','haul'].includes(G.st),lu=un?lure():[0,0,0];
  const pe=oc.agua(eye[0],eye[2]),U={raiz:[eye[0]+pe.ox,eye[2]+pe.oz],R:[W,H],C,ft,asp:W/H,cp:eye,t:G.t%600,top:sky.top,bot:sky.bot,w0:cinza(MARGEM.on?MARGEM.cor.c0:v3(E.w[0])),w1:cinza(MARGEM.on?MARGEM.cor.c1:v3(E.w[1])),lit:sky.lit.map(v=>v*(1-.13*sol0)),sunC:sky.sunC,sd:sky.sd,md:sky.md,lampP:lpG,tdo:tdoN(),esp:[0,0],esl:0,esm:0,esn:1,esT:leve?3:8,esk:[1/(ft*W/H),1/ft],esR:[1/W,1/H],sol:livre(sky.sd),lua:livre(sky.md),onl:ESP.crista&&(leve||low<3)?clamp(1.56*MAR.m.T*MAR.m.T,4,260):0,nightK:sky.night,cover:sky.c,...luz(),rain:sky.r,fog:sky.f*(1-sky.night*.4),flash:sky.fl,sunI:sky.sunI*(1-.88*sol0),moonI:sky.moonI,mph:sky.mph,wind:WIND.sp,hs:MAR.total(),tope:Math.min(oc.tope,MAR.total()*.85),ond:oc.sw.reduce((s,o)=>s+Math.abs(o[2]),0)>MAR.total()*.05?1:0,raj:clamp(.5+WIND.gust*.4,0,1),wo,sw0:oc.sw[0],sw1:oc.sw[1],sw2:oc.sw[2],swk:oc.so.slice(0,3).map(s=>s.k),sw3:oc.sw[3],sw4:oc.sw[4],sw5:oc.sw[5],swq:oc.so.slice(3).map(s=>s.k),...oc.ondaU(),...efe(),...espumaU(OFF.x-oc.der.x,OFF.z-oc.der.z),pix:2*ft/H,nuv:9,nlo:Math.log2(147*ft/H)-.5,turb:MARGEM.on?MARGEM.cor.turb:E.id=='rio'?.9:E.id=='mangue'?.6:.1,pano:0,T0:1,T1:2,S0:3,S1:4,RA:5,RB:6,LL:[oc.c[0].L,oc.c[1].L],amp:oc.amp,lam:oc.lam,yaw:look.y+st.yaw,off:[OFF.x-oc.der.x,OFF.z-oc.der.z],mun:[OFF.x,OFF.z,oc.raso?1:0],ven:oc.ven,mt:.5/N,hf:leque(),Rb,bp,hull:[hull.za,hull.zw||hull.zf,hull.b,hull.zm],pop:[hull.zp||0,hull.kp||0],ring:[lu[0],lu[2],un?1:0],bail:(G.bail||0)};
  noi=NOITE.pinta(U,sky);litN=U.lit;let mar3=grid;if(leve){mar3=LEVE.mar(gl,oc,U);for(let i=0;i<16;i+=4){const v=[lz[i]-eye[0],lz[i+1]-eye[1],lz[i+2]-eye[2]],l=Math.hypot(...v)||1;for(let j=0;j<3;j++)lz[i+j]=v[j]/l;lz[i+3]/=1+l*.012}Object.assign(U,{M0:1,M1:2,ru:5,nuv:4,es:LEVE.es,tv:U.t,t:G.t%80,nu:U.nu.map(v=>v-Math.round(v/16)*16)})}
  else for(let i=0;i<4;i++){gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,i<2?gl.RGBA:gl.RG,gl.FLOAT,i<2?oc.c[i].tx:oc.c[i-2].sl)}
  // a carta do raso muda devagar: sobe para a placa umas dez vezes por segundo
  if(!leve&&oc.rv>400){oc.rv=0;for(let i=4;i<6;i++){gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,RN,RN,gl.RGBA,gl.FLOAT,i==4?oc.ra:oc.rb)}}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pano);
  // o espelho sai antes de tocar na tela: trocar de imagem no meio do quadro obriga a placa de TV e de celular a guardar e reler a tela inteira
  COLOSSO3D.antes(FP.ctx,U);const Ul=NOITE.liga?NOITE.longe(U,look.y+st.yaw):U;espelha(U,Ul);gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  // Do que está perto para o que está longe. O mar e o céu são as contas mais caras da tela: o que o barco e a terra tapam nem chega a ser calculado
  if(cur!=S.boat)setBoat();const vm=d=>FP._vao(P.boat,d,[['p',3],['n',3],['c',3],['m',3]],12);peca(U,G.remoto?COISAS.malha('veiculo',vm):boat[cur],Rb,bp);
  const dm=(k,m,o)=>peca(U,itemV(k),m,o),bz=B3[S.boat];
  const fer={vao:vm,pinta:(i,m,o,x)=>peca(U,i,m,o,x),
   // mais uma peça igual à que acabou de sair por pinta: só muda o lugar. Dezenas de pedaços de corda ficam baratos na TV
   outra:(i,m,o)=>{PC.Rb=m;PC.bp=o;set(PB(),PC);gl.bindVertexArray(i.v);gl.drawArrays(gl.TRIANGLES,0,i.n)},mul,ry,rx,rz,Rb};
  if(!G.remoto)for(const o of LOOSE.list){const w=mv(Rb,[o.x,pisof(bz,o.z)+.01,o.z]);w[1]+=bp[1];dm(o.k=='balde'?NAMAO.peca():o.k,mul(Rb,ry(o.a)),w)}
  if(HIDRO.onde&&!G.remoto){const w=mv(Rb,HIDRO.onde);w[1]+=bp[1];dm(HIDRO.on?'hidrofone1':'hidrofone',mul(Rb,ry(.4)),w)}
  // na chegada a montagem da terra usa só o que sobrou do quadro: o que já passou desde o começo dele, mais uns 3 ms para o que vem depois
  const teto=8.5-(performance.now()-comeco);if(TERRA.on)TERRA.desenha(FP.ctx,Ul,eye,(leve?.6:1)*[1,.85,.7,.6,.5][Math.min(low,4)],G.st=='menu'?10:leve||low>2?1.5:3,G.st=='menu'?10:teto);else CENARIO.desenha(FP.ctx,Ul,eye,teto);
  // o que fecha a vista em volta do barco sai antes do mar e do céu: o que ele tapa nem é pintado
  if(COLOSSO3D.perto)COLOSSO3D.perto(fer,U);
  const jei=leve&&P.seaJ&&U.nod[3]>.01&&U.nog.some(v=>v);set(noi?jei&&noi.seaJ||noi.sea:COLOSSO3D.mar(jei?P.seaJ:P.sea,P,U),noi?{...U,sunI:sky.sunI}:{...U,sunI:sky.sunI,lit:sky.lit});gl.bindVertexArray(mar3);gl.drawElements(gl.TRIANGLES,gridN,gridT,0);
  // céu e serra ficam no fundo da profundidade: só pintam onde não há mais nada
  gl.depthFunc(gl.LEQUAL);gl.depthMask(false);set(noi?noi.sky:P.sky,U);gl.bindVertexArray(P.q);gl.drawArrays(gl.TRIANGLES,0,3);if(leve){set(noi&&noi.costa||P.costa,U);gl.bindVertexArray(costa.v);gl.drawArrays(gl.TRIANGLES,0,costa.n)}gl.depthMask(true);gl.depthFunc(gl.LESS);
  BICHOS.desenha(FP.ctx,U,eye);COLOSSO3D.desenha(FP.ctx,U);SIN.desenha(FP.ctx,U,eye);
  if(!G.remoto)for(const o of FLOATS.list){const w=agua(o.x,o.z),h=w.y,sx=w.ix,sz=w.iz;let m=mul(mul(rx(sz),rz(sx>0?-Math.atan(sx):Math.atan(-sx))),ry(o.a));if(o.k=='barril'||o.k=='garrafa')m=mul(m,rz(1.45+Math.sin(G.t*1.1+o.a)*.12));o.y=h;dm(o.k,m,[o.x,h+(o.k=='garrafa'?.01:.04),o.z])}
  LUGAR.desenha(fer);NAV.desenha(fer,U);SONAR.desenha(fer);COISAS.desenha(fer);COLETA.desenha(fer,U);BORDO.desenha(fer,U);COLOSSO.desenha(fer,U);if(NOITE.prova)NOITE.prova(fer);BICHOS.ar(FP.ctx,U);NEVOA.desenha(FP.ctx,U);if(!G.remoto)NAMAO.desenha(fer,U,1);
  // >>> corrico: varas, linhas e iscas em 3D, nas duas imagens. U: céu e luz; Rb: o giro do barco
  CORRICO.desenha(fer,U);
  // <<< corrico
  rodMesh();if(!G.remoto){if(NAV.e<.5&&BORDO.sup<.5)gl.clear(gl.DEPTH_BUFFER_BIT);if(NAMAO.baixa<.95&&!BORDO.some)peca(U,{v:rodV.v,n:rodN},[1,0,0,0,1,0,0,0,1],[0,0,0]);if(NAMAO.on)NAMAO.desenha(fer,U,0)}gl.bindVertexArray(null);
  fg.drawImage(cv,0,0);const og=g;g=fg;overlay(lu,un,lp);g=og;q.js+=performance.now()-comeco}
 // ---------- Espelho da água ----------
 // Uma segunda imagem, vista da câmera refletida: terra, cais, navios, boias e bichos fora da água, sem céu, sem mãos, vara, linha nem barco (de dentro dele nenhum raio refletido o alcança).
 // Sai todo quadro. Se faltar desempenho cai a resolução, nunca a frequência: espelho atrasado treme contra o casco
 const ESP={t:null,f:null,d:null,w:0,h:0,n:0,on:true,crista:true};
 // há cais, navio, boia, casco ou margem a menos de 35 m? Só então a água procura duas vezes, a segunda bem de perto. Conferido umas duas vezes por segundo
 let junV=1,junQ=0;function junto(){if(!TERRA.on||COISAS.lista.length||BICHOS.lista.length||COLOSSO3D.fora||LUGAR.coisas.length||NEVOA.alta())return 1;if(junQ-->0)return junV;junQ=30;const X=OFF.x,Z=OFF.z;let m=BAIA.dist(X,Z);for(const o of TERRA.solidos){const a=X-o.x,b=Z-o.z,d=o.r?Math.hypot(a,b)-o.r:Math.hypot(Math.max(0,Math.abs(a*o.c-b*o.s)-o.w),Math.max(0,Math.abs(a*o.s+b*o.c)-o.l));if(d<m)m=d}return junV=m<35?1:0}
 function espelha(U,Ul=U){U.esm=0;ESP.n=0;if(!ESP.on)return;let m=0;for(const x of[-1,1])for(const y of[-1,1])m=Math.max(m,-(C[1]*x*U.ft*U.asp+C[4]*y*U.ft+C[7]));if(m<.01)return;
  const perto=TERRA.on&&(!leve||BAIA.dist(OFF.x,OFF.z)<420),tem=perto||CENARIO.tem(E.id)||COISAS.lista.length||BICHOS.lista.length||COLOSSO3D.fora||LUGAR.coisas.length||NOITE.prova||NEVOA.alta();if(!tem)return;
  const q=leve?low>2?.35:.5:[1,.8,.65,.5,.4][Math.min(low,4)],w=Math.max(2,Math.round(W*q)),h=Math.max(2,Math.round(H*q)),un=gl.TEXTURE0+(leve?3:8);
  if(!ESP.f||ESP.gl!=gl){Object.assign(ESP,{gl,f:gl.createFramebuffer(),t:gl.createTexture(),d:gl.createRenderbuffer(),w:0});gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,ESP.t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,ESP.f);if(ESP.w!=w||ESP.h!=h){ESP.w=w;ESP.h=h;gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,ESP.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,ESP.d);gl.renderbufferStorage(gl.RENDERBUFFER,leve?gl.DEPTH_COMPONENT16:gl.DEPTH_COMPONENT24,w,h);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ESP.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,ESP.d);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE){ESP.on=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null);return}}
  // não se pode desenhar numa imagem que outra parte está lendo
  gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);const k=1.9/(m+.02),V={...U,esl:1,esp:[k,0]},Vl=Ul==U?V:{...Ul,esl:1,esp:[k,0]};let n=0;
  if(perto)n+=TERRA.espelho(FP.ctx,Vl,eye,leve?500:2300);else n+=CENARIO.espelho(FP.ctx,Vl,eye);n+=BICHOS.espelho(FP.ctx,V)+COLOSSO3D.espelho(FP.ctx,V);
  const f={vao:d=>FP._vao(P.boat,d,[['p',3],['n',3],['c',3],['m',3]],12),pinta:(i,m,o,y=0)=>{n++;peca(V,i,m,o,{esp:[k,y]})},mul,ry,rx,rz,Rb};LUGAR.desenha(f);COISAS.desenha(f);if(NOITE.prova)NOITE.prova(f,1);if(BICHOS.lista.length)BICHOS.ar(FP.ctx,V,1);n+=NEVOA.desenha(FP.ctx,V,1);
  gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,ESP.t);gl.activeTexture(gl.TEXTURE0);ESP.n=n;U.esm=n?1:0;U.esn=leve?1:junto()}
 // quanto do Sol e da Lua escapa da serra e das ilhas da imagem do horizonte: atrás delas não há risco na água
 let panD=null;function livre(d){const D=TERRA.on?TERRA.imagem:panD;if(!D||d[1]<-.02)return d[1]<-.02?0:1;const w=D.width,h=D.height,i=Math.min(w-1,Math.floor((Math.atan2(d[0],d[2])/6.28318+.5)*w)),t=tdoN();let v=0;for(const e of[-.009,-.003,.003,.009]){const y=Math.asin(clamp(d[1]+e,-1,1))/.2332+t;v+=y<t?0:y>=1?1:D.data[(Math.min(h-1,Math.floor((1-y)*h))*w+i)*4+3]>102?0:1}return v/4}
 const tdoN=()=>!TERRA.on&&TIDE[E.id]&&(E.id=='baia'||E.id=='mangue')?clamp(.5+tide.h/2.7,0,1)*4/76:0;
 function overlay(lu,un,lp){
  const lt=litN.map(v=>clamp(v+sky.fl*.5,0,1)),sh=c=>{const h=hex(c);return 'rgb('+h.map((v,i)=>Math.round(v*lt[i]))+')'};
  // o que voa ao longe não passa na frente do peixe que está na mão
  const nm_=NAMAO.caixa,jn=BORDO.janela(g,proj);g.save();if(nm_){g.beginPath();g.rect(0,0,W,H);g.ellipse(nm_[0],nm_[1],nm_[2]*1.05,nm_[3]*1.05,0,0,7);g.clip('evenodd')}
  // ave longe na neblina perde o contraste aos poucos, com a mesma conta do mar
  const fo=sky.bot.map((v,i)=>v*255*(1+(lt[i]-1)*.35)),nv=D=>1-Math.exp(-D/(1500/(1+sky.f*(1-sky.night*.4)*42+sky.r*7))),shd=(c,D)=>{const h=hex(c),k=nv(D);return 'rgb('+h.map((v,i)=>Math.round(v*lt[i]*(1-k)+fo[i]*k))+')'};
  // gaivotas: giram em cima do cardume
  if(sky.night<.7&&sky.r<.7&&WIND.sp<13)for(const H of[...(G.hs?[{az:G.hs.az,d:G.hs.d,n:5,f:0}]:[]),...LUGAR.aves(),...ACHADO.aves()]){if(TERRA.on&&TERRA.relevo(H.az,H.d)>2.6/H.d)continue;for(let i=0;i<H.n;i++){const a=G.t*(.5+i*.07)+i*1.4+H.f,x=Math.sin(H.az)*H.d+Math.cos(a)*(2.5+i*.7),z=Math.cos(H.az)*H.d+Math.sin(a)*(2.5+i*.7),y=3.2+i*.55+Math.sin(a*2)*.4,q=proj([x,y,z]);if(q&&q[2]>1&&!some(x,y,z)){const w=Math.max(2,q[3]/q[2]*.62),f=Math.sin(G.t*7+i*2)*.45+.1,c=shd('#ffffff',q[2]),d=shd('#8d9aa6',q[2]);if(nv(q[2])>.93)continue;for(let k=0;k<=w;k++){px(q[0]-k,q[1]-k*f+Math.pow(k/w,2)*w*.3,k>w*.75?d:c,1,w>6?2:1);px(q[0]+k,q[1]-k*f+Math.pow(k/w,2)*w*.3,k>w*.75?d:c,1,w>6?2:1)}px(q[0]-1,q[1],c,Math.max(2,w*.35),2)}}}
  if(G.hs&&EFE.breu<.5){const x=Math.sin(G.hs.az)*G.hs.d,z=Math.cos(G.hs.az)*G.hs.d;for(let i=0;i<3;i++)if(Math.sin(G.t*5+i*2.1)>.72){const X=x+Math.sin(i*4+Math.floor(G.t*1.3))*1.6,Z=z+Math.cos(i*3+Math.floor(G.t*1.1))*1.6,q=proj([X,height(X,Z)+.05,Z]);if(q&&!some(X,0,Z)){px(q[0]-2,q[1],'#ffffff',4,1);px(q[0]-1,q[1]-2,sh('#cfe6ee'),2,2)}}}
  // raio: um risco quebrado no lado do temporal, por um instante
  if(G.raio&&S.clarao>.5){const R=G.raio,q=proj([Math.sin(R.a)*900,430/Math.sqrt(R.km),Math.cos(R.a)*900]),b=proj([Math.sin(R.a)*900,TERRA.on?Math.max(2,1.2+900*TERRA.relevo(R.a,900)):2,Math.cos(R.a)*900]);if(q&&b&&sky.fl>.12){let x=q[0],y=q[1];const n=9,w=R.km<2.5?2:1;for(let i=1;i<=n;i++){const X=q[0]+(b[0]-q[0])*i/n+(i<n?(h01(R.x*99+i)-.5)*(b[1]-q[1])*.22:0),Y=q[1]+(b[1]-q[1])*i/n;pline(x,y,X,Y,'#f4f6ff',0,w);if(i==3||i==5)pline(X,Y,X+(h01(R.x*7+i)-.5)*(b[1]-q[1])*.5,Y+(b[1]-q[1])*.22,'#c9d2f0',0,1);x=X;y=Y}}}
  SIN.saltos(proj,height,sh,G.remoto?null:atras);
  aves(sh,shd,nv);
  if(typeof PROVAS!='undefined'&&PROVAS.desenha)PROVAS.desenha(proj,g,W,H,height);
  // peixe na superfície
  let lp2=null;if(PESCA.ativa){if(PESCA.I){const q=proj([lu[0],lu[1]+.04,lu[2]]);if(q)PESCA.boia(q,sh)}}else if(un){lp2=proj([lu[0],lu[1]+.04,lu[2]]);if(G.st=='fight'&&lp2){const f=G.f,m=clamp(f.L/26,.5,3.4)*1.25,pz=lp2[3]/lp2[2]*m;
    if(G.F.jump>0){const s=sprite(f.sp,f.L,f.sh)[Math.floor(G.t*12)%4].cv,h=Math.sin((1-G.F.jump/.9)*Math.PI),k=pz/s.width*1.15;g.save();g.beginPath();g.rect(0,0,W,lp2[1]+1);g.clip();g.translate(lp2[0],lp2[1]-h*lp2[3]/lp2[2]*(1.1+m*.35));g.scale((G.F.side||1),1);g.rotate(-.9+(.9-G.F.jump)*2);g.drawImage(s,-s.width*k/2,-s.height*k/2,s.width*k,s.height*k);g.restore()}
    else if(f.y<46){g.fillStyle='rgba(6,26,40,'+(.42*(1-f.y/46))+')';g.beginPath();g.ellipse(lp2[0],lp2[1]+2,pz*.5,Math.max(1,pz*.12),0,0,7);g.fill()}
    if(G.F.mode=='pull'&&Math.random()<.5&&f.y<60)for(let i=0;i<2;i++)fpP.push({p:[lu[0]+rnd(-.2,.2),lu[1],lu[2]],v:[rnd(-1,1),rnd(1,2.6),rnd(-1,1)],l:.5})}
   else if(lp2&&G.st!='fight'){const b=Math.max(2,Math.round(lp2[3]/lp2[2]*.09)),dn=G.st=='bite'?b*(G.bw-G.nt<.12?1.2:3.4):G.st=='nibble'?(G.nj>0?b*1.3:(Math.sin(G.t*22)>0?b*.5:0)):0;if(G.st=='nibble')lp2[0]+=Math.sin(G.t*31)*b*.22;if(dn<b*3){g.save();g.beginPath();g.rect(0,0,W,lp2[1]+1);g.clip();px(lp2[0]-b,lp2[1]-b*2+dn,sh('#ff5d4a'),b*2,b);px(lp2[0]-b,lp2[1]-b+dn,sh('#ffffff'),b*2,Math.max(1,b-dn*.5));px(lp2[0],lp2[1]-b*3+dn,sh('#ffd23f'),Math.max(1,b*.3),b);g.restore()}}}
  g.restore();
  // gotas no ar
  for(const p of fpP){const q=proj(p.p);if(q&&(G.remoto||!atras(p.p)))px(q[0],q[1],EFE.breu>.5?'#3a383c':p.l<.3?sh('#a9ccd8'):sh('#f2fbff'),clamp(q[3]/q[2]*.035,1,4),clamp(q[3]/q[2]*.045,1,5))}
  // brilho da lanterna
  if(sky.night>.1&&!S.lampOff&&!G.remoto){const q=proj(lp);if(q){g.globalCompositeOperation='lighter';const lk=Math.min(1.2,NOITE.lamp.k),R=clamp(q[3]/q[2]*.5,6,90)*(1-.25*EFE.breu),v=(nm_?clamp(Math.max(Math.abs(q[0]-nm_[0])-nm_[2],nm_[1]-nm_[3]-q[1])/R,0,1):1)*lk;// lampião atrás do peixe ou da mão não brilha na frente deles
   for(const[k,a]of[[1,.08],[.55,.12],[.22,.3]]){g.fillStyle='rgba(255,196,104,'+a*v*sky.night*(.92+.08*Math.sin(G.t*9))+')';g.beginPath();g.arc(q[0],q[1],R*k,0,7);g.fill()}g.globalCompositeOperation='source-over'}}
  // chuva
  if(sky.r>.03){const n=W*sky.r*.6,sl=clamp((WIND.x*C[0]+WIND.z*C[2])/-9,-1.2,1.2)*-1+st.r*bal*CABECA*hz;g.fillStyle='rgba(205,226,240,.42)';for(let i=0;i<n;i++){const s=(i*.618034)%1,l=5+s*15,y=((s*991+G.t*(420+s*620))%(H+40))-20,x=(((i*41.3-y*sl+look.y*-W*.8)%(W+60))+W+60)%(W+60)-30;for(let k=0;k<l;k+=3)g.fillRect(x-k*sl|0,y+k|0,1,3)}}
  // linha (corda simulada), isca e fita de vento
  if(G.held&&['sink','haul','fight'].includes(G.st)&&!PESCA.ativa)G.reelA=(G.reelA||0)+.42*(G.st=='fight'&&G.F.mode=='pull'?PESCA.on?0:.35:1);const rs=[],rp=G.remoto||BORDO.some?[]:rope.p.map((p,i)=>{const v=un?dentro(p):null;rs[i]=v?v[1]:1;return proj(v?v[0]:p)}),lc=TRALHA.cor().l;for(let i=0;i<rp.length-1;i++)if(rp[i]&&rp[i+1]&&rs[i+1]>.03){g.globalAlpha=rs[i+1];pline(rp[i][0],rp[i][1],rp[i+1][0],rp[i+1][1],sh(G.st=='fight'&&(G.F.q||G.F.T)>.85&&Math.sin(G.t*40)>0?'#ff8a78':lc))}g.globalAlpha=1;
  // da entrada na água até o peixe a linha parece quebrar: a refração levanta o pedaço de baixo
  if(PESCA.ativa&&PESCA.B&&!PESCA.B.ar&&!G.remoto){const e=rope.p[rope.p.length-1],q=PESCA.B.p;let u=proj(e);for(let i=1;i<=6;i++){const k=i/6,v=dentro([e[0]+(q[0]-e[0])*k,e[1]+(q[1]-e[1])*k,e[2]+(q[2]-e[2])*k]);if(!v)continue;const w=proj(v[0]);if(!u||!w||v[1]<.03)break;g.globalAlpha=v[1];pline(u[0],u[1],w[0],w[1],sh(lc));u=w}g.globalAlpha=1}
  // a isca debaixo da boia, enquanto a água deixa ver
  if(PESCA.ativa&&PESCA.I&&!G.remoto){const I=PESCA.I,y=agua(I.x,I.z).y,v=dentro([I.x,y-I.dp,I.z]);if(v&&v[1]>.04){const a=proj([I.x,y-.05,I.z]),b=proj(v[0]);if(a&&b){const w=Math.max(1,Math.round(b[3]/b[2]*.05));g.globalAlpha=v[1];pline(a[0],a[1],b[0],b[1],sh(lc));px(b[0]-w*.5,b[1],sh(ISCOR[S.bait]||'#ffffff'),w,w+1);g.globalAlpha=1}}}
  // >>> iscas: jig e isca viva de perto, por cima do ponto acima. proj: do mundo para a tela; dentro: por baixo da água; sh: cor na luz de agora
  if(S.bait=='viva'&&S.viva&&!G.remoto&&!BORDO.some){const f=S.viva,I=PESCA.ativa&&PESCA.I,L=ESPECIES.cm(SP[f.id],f.q)/100||.12,peixe=(q,w,vira,rot,a)=>{const s=sprite(SP[f.id],24,false)[f.v>0?Math.floor(G.t*(5+9*(PESCA.r?PESCA.r.nervo:0)))%4:0].cv,e=w/s.width;g.save();g.globalAlpha=a;g.translate(q[0],q[1]);g.scale(vira,1);g.rotate(rot);g.drawImage(s,-s.width*e/2,-s.height*e/2,s.width*e,s.height*e);g.restore()};
   // na água: nada para o lado em que vai, de verdade; morta, boia de barriga para cima
   if(I&&!I.vz&&!I.seco){const y=agua(I.x,I.z).y-I.dp,v=dentro([I.x,y,I.z]),q=v&&v[1]>.06&&proj(v[0]);if(q){const w=q[3]/q[2]*L,o=dentro([I.x+Math.sin(I.ng||0)*.3,y,I.z+Math.cos(I.ng||0)*.3]),b=o&&proj(o[0]),d=b&&b[0]<q[0]?-1:1;if(w>5)peixe(q,w*1.15,d,f.v>0?0:Math.PI,Math.min(1,v[1]*1.5))}}
   // no ar, pendurada no anzol
   else if(!un){const e=rp[rp.length-1];if(e){const w=e[3]/e[2]*L;if(w>4)peixe([e[0],e[1]+w*.55+clamp(Math.round(e[3]/e[2]*.03),2,7)*2],w,1,-Math.PI/2+.2*Math.sin(G.t*9)*f.v,1)}}}
  // jig: metal comprido com a cabeça pintada, que vira e brilha quando anda. Fora da água fica pendurado na ponta, sem boia
  if(S.bait=='jig'&&!G.remoto&&!BORDO.some){const I=PESCA.ativa&&PESCA.I,metal=(q,w,a,rot)=>{const n=Math.max(5,Math.round(w)),l=Math.max(1,Math.round(n*.24)),c=Math.cos(rot),s=Math.sin(rot),gl=.5+.5*Math.sin(G.t*(I&&Math.abs(I.vy)>.3?15:3));g.globalAlpha=a;for(let i=0;i<=n;i++){const t=i/n,k=Math.max(1,Math.round(l*Math.sin(Math.PI*(.12+.8*t)))),x=q[0]+s*(i-n/2),y=q[1]+c*(i-n/2);px(x-k/2,y,sh(t<.26?'#e8503a':t<.36?'#ffd23f':Math.abs(t-.36-gl*.6)<.12?'#ffffff':t>.8?'#8fa6b0':'#c9d8de'),k,1.5)}if(n>7)px(q[0]+s*(n/2+1)-1,q[1]+c*(n/2+1),sh('#5a6a72'),2,2);g.globalAlpha=1};
   if(I&&!I.vz&&!I.seco){const y=agua(I.x,I.z).y-I.dp,v=dentro([I.x,y,I.z]),q=v&&v[1]>.05&&proj(v[0]);if(q)metal(q,q[3]/q[2]*.17,Math.min(1,v[1]*1.6),PESCA.r&&PESCA.r.queda?1.2:.35*Math.sin(G.t*5)*Math.min(1,Math.abs(I.vy)))}
   else if(!un){const e=rp[rp.length-1];if(e)metal([e[0],e[1]+e[3]/e[2]*.08],e[3]/e[2]*.15,1,.12*Math.sin(G.t*2));rp[rp.length-1]=null}}   // null: o desenho de sempre, com a boia, não vale
  // <<< iscas
  // pontos por cima da imagem: px e pline. Valem para a completa e para a leve
  // >>> corrico: o que da linha de trás for pintado por cima da imagem: o risco da isca na água
  CORRICO.risca({proj,sh,dentro,px,pline,some,olho:eye});
  // <<< corrico
  if(!un){const e=rp[rp.length-1];if(e){const b=clamp(Math.round(e[3]/e[2]*.03),2,7);px(e[0]-b,e[1]-b,sh('#ff5d4a'),b*2,b);px(e[0]-b,e[1],sh('#ffffff'),b*2,b);px(e[0],e[1]+b,sh('#c8d3d6'),1,b);const bc=ISCOR[S.bait];px(e[0]-b*.5,e[1]+b*2,sh(bc),b,b+1)}}
  const fp=G.remoto||nm_||BORDO.some?[]:fita.p.map(proj);for(let i=0;i<fp.length-1;i++)if(fp[i]&&fp[i+1])pline(fp[i][0],fp[i][1],fp[i+1][0],fp[i+1][1],sh(i%2?'#ff7a3a':'#ffd23f'),0,clamp(Math.round(fp[i][3]/fp[i][2]*.028),1,5));
  const cb=NAV.cabo();if(cb){const a=proj(cb[0]),c=proj(cb[1]);if(a&&c)pline(a[0],a[1],c[0],c[1],sh('#d8cfb0'))}
  const hf=HIDRO.fio(casco);if(hf){const c=hf.p.map(proj),q=hf.b&&proj(hf.b);for(let i=0;i<c.length-1;i++)if(c[i]&&c[i+1])pline(c[i][0],c[i][1],c[i+1][0],c[i+1][1],sh('#20282e'),0,2);if(q){const r=clamp(Math.round(q[3]/q[2]*.05),2,6);px(q[0]-r,q[1]-r,sh('#ffc02e'),r*2,r);px(q[0]-r,q[1],sh('#c2531f'),r*2,Math.ceil(r*.7))}}
  // guarás
  if(fauna&&!nm_){const F=fauna;for(let i=0;i<9;i++){const r=(i+1>>1)*(i%2?1:-1),u=F.t/16,x=Math.sin(F.a)*F.d+Math.cos(F.a)*F.s*(u*2-1)*70-F.s*Math.abs(r)*1.7*Math.cos(F.a),z=Math.cos(F.a)*F.d-Math.sin(F.a)*F.s*(u*2-1)*70+r*1.1,q=proj([x,F.h+r*.25+Math.sin(G.t*2+i)*.2,z]);if(!q)continue;const w=Math.max(2,q[3]/q[2]*.75),f=Math.sin(G.t*9+i*1.3);for(let k=0;k<=w;k++){px(q[0]-k*.8,q[1]-k*f*.75,sh(k>w*.75?'#2a1418':'#f0402c'),1,w>5?2:1);px(q[0]+k*.8,q[1]-k*f*.75,sh(k>w*.75?'#2a1418':'#d8301f'),1,w>5?2:1)}px(q[0]-(F.s>0?w*.3:w*.9),q[1],sh('#ff5a3c'),w*1.2,w>6?2:1);px(q[0]+F.s*w*.9,q[1],sh('#3a2a2a'),Math.max(1,w*.4),1)}}
  if(jn)g.restore();alvo();focus();SONAR.tela(g,proj,casco);PESCA.desenha(proj,sh,casco);
  if(PESCA.on)lp2=null;if(G.st=='nibble'&&lp2&&novato())bubble(lp2[0],lp2[1]-14,false);if(G.st=='bite'&&lp2&&novato())bubble(lp2[0],lp2[1]-14+Math.sin(G.t*30),true);
  // seta: lado para onde puxar a vara
  if(G.st=='fight'&&!PESCA.on&&G.F.mode=='pull'&&G.F.side){const s=-G.F.side,x=W/2+s*W*(W>H?.2:.3),y=H*.44,on=(G.lean||0)*s>.3,c=on?'#7fe06a':'#ffd23f',b=Math.sin(G.t*9)*2*s;for(let i=0;i<9;i++){px(x+b+s*(i-4)-1,y-(8-i)-1,INK,3,(8-i)*2+4)}for(let i=0;i<9;i++)px(x+b+s*(i-4),y-(8-i),c,1,(8-i)*2+1);px(x+b-s*12-(s>0?0:0),y-2,c,s>0?8:8,5)}
  // gotas na vista
  {const e=1-.62*EFE.breu;for(const d of drops){g.fillStyle='rgba('+(225*e|0)+','+(240*e|0)+','+(248*e|0)+','+Math.min(.42,d.l*.4)+')';g.beginPath();g.ellipse(d.x,d.y,d.r*.8,d.r*1.2,0,0,7);g.fill();px(d.x-d.r*.3,d.y-d.r*.5,'rgba(255,255,255,'+.7*e*e+')')}}}
 // o que está sob o olhar: item do convés, lanterna ou algo boiando
 const ISCOR={minhoca:'#f7a1b0',massa:'#ffd23f',camarao:'#ff7a5a',sardinha:'#6fa8e0',colher:'#ffffff',lula:'#f0a0b0',lume:'#aefcff',ouro:'#ffd23f'};
 // >>> iscas: cor da isca. Por enquanto, a da colher e a da sardinha
 ISCOR.jig=ISCOR.colher;ISCOR.viva=ISCOR.sardinha;
 // <<< iscas
 // O que está debaixo d'água visto de cima: a refração levanta a imagem, o reflexo da superfície cobre e a água apaga na descida da luz e na subida. Devolve onde parece estar e quanto se vê (0 a 1), ou null se está fora
 const LIMPIDO={baia:2,mangue:1.5,lago:5,rio:1,costa:7,norte:7,japao:8};// metros até a luz cair a um terço. Ajuste do jogo
 // o casco está na frente? Acompanha o raio do olho até o ponto e olha onde ele cruza a altura da borda
 function tapa(p){const b=B3[S.boat],o=[0,st.y*baY,0],e=mt(Rb,V.sub(eye,o)),q=mt(Rb,V.sub(p,o));let z=q[2],x=0;for(let i=0;i<3;i++){const h=shf(b,clamp(z,b.za,b.zf)),k=clamp((e[1]-h)/Math.max(.01,e[1]-q[1]),0,1);x=e[0]+(q[0]-e[0])*k;z=e[2]+(q[2]-e[2])*k}return z>b.za&&z<b.zf&&Math.abs(x)<hbf(b,z)+.03}
 // fora do barco e escondido pela borda: o que é pintado por cima da imagem (peixe que salta, gota, pingo do cardume, ave rente à água) não passa na frente do convés
 function atras(p){const b=B3[S.boat],q=mt(Rb,V.sub(p,[0,st.y*baY,0]));return!(q[2]>b.za&&q[2]<b.zf&&Math.abs(q[0])<hbf(b,q[2]))&&tapa(p)}
 const some=(x,y,z)=>y<eye[1]&&!G.remoto&&atras([x,y,z]);
 function dentro(p){const y=agua(p[0],p[2]).y,d=y-p[1];if(!(d>.02))return null;const D=Math.hypot(p[0]-eye[0],p[2]-eye[2]),h=Math.max(.2,eye[1]-y);let r=.75,ca=1,cw=1;for(let i=0;i<3;i++){const t=D/(h+d*r);ca=1/Math.sqrt(1+t*t);cw=Math.sqrt(1-(1-ca*ca)/1.777);r=ca/(1.333*cw)}const a=[p[0],y-d*r,p[2]];return[a,G.remoto||tapa(a)?0:(1-.02-.98*Math.pow(1-ca,5))*Math.exp(-(d+d/cw)/(2*(LIMPIDO[E.id]||14)))*(1-(has('lanterna')?.18:.7)*sky.night)]}   // de noite a lanterna submarina devolve quase toda a vista
 let foc=null;function focus(){foc=BORDO.foco();if(foc||G.st=='menu'||G.modal||NAMAO.on)return;const b=B3[S.boat],tch=G.touch,cx=tch?W/2:clamp(G.mx??W/2,0,W),cy=tch?H*.5:clamp(G.my??H/2,0,H);let best=(tch?.3:.15)*Math.min(W,H)+6;const sy=baY,so=COLOSSO.so,cand=(w,o)=>{if(so&&!(so>1?/^(cena|lampiao|vara)$/:/^(cena|lampiao|remos|vara|leme)$/).test(o.k))return;/* no cerco, a tecla E só fala do cerco; com ele a bordo, nem dos remos */const q=(PESCA.marca(o.k)||BORDO.marca(o.k))&&!BORDO.tapado(o.k)&&proj(w);if(!q)return;const d=Math.min(Math.hypot(q[0]-cx,q[1]-cy),o.k=='item'?Math.hypot(q[0]-W/2,q[1]-H/2)*1.15:1e9);if(d<best){best=d;foc={...o,x:q[0],y:q[1]}}};
  if(HIDRO.onde&&!G.remoto){const p=HIDRO.onde;cand(casco([p[0],p[1]+.1,p[2]]),{k:'hidrofone'})}
  if(!G.remoto){for(const o of LOOSE.list){const w=mv(Rb,[o.x,b.fy+.16,o.z]);w[1]+=st.y*sy;cand(w,{k:o.k})}for(const[k,p]of[...NAV.alvos(),...SONAR.alvo()])cand(casco(p),{k})}for(const a of CENAS.alvos())cand(a.p,{k:'cena',o:a});if(!G.remoto)for(const[k,p,o]of COLETA.alvos())cand(p,{k,o});for(const[k,p,o,r]of BORDO.alvos()){const a=best,f=foc;best=Math.min(best,r*(tch?1.3:1)*Math.min(W,H)/281);cand(p,{k,o});if(foc==f)best=a}const l=mv(Rb,b.lamp);l[1]+=st.y*sy;{const bb=best;best=Math.min(best,tch?12:11);const f0=foc;cand(l,{k:'lampiao'});if(foc==f0)best=bb}
  if(!G.remoto)for(const o of FLOATS.list){const d=Math.hypot(o.x-eye[0],o.z-eye[2]);if(d<b.b+4.2+FB().porte*.4)cand([o.x,(o.y||0)+.15,o.z],{k:'item',o});else if(d<16&&!COLOSSO.o){const q=proj([o.x,(o.y||0)+.7,o.z]);if(q&&Math.sin(G.t*5)>-.3){px(q[0]-2,q[1]-6,INK,5,7);px(q[0]-1,q[1]-5,'#ffd23f',3,3);px(q[0],q[1]-2,'#ffd23f',1,2)}}}
  if(foc){const x=foc.x,y=foc.y,so=COLOSSO.o,r=so?7:9+Math.sin(G.t*6),c=so?'#5f584c':'#ffd23f';if(COLOSSO.mudo)return;for(const[a,e]of[[-1,-1],[1,-1],[-1,1],[1,1]]){px(x+a*r-(a>0?3:0),y+e*r,c,4,1);px(x+a*r,y+e*r-(e>0?3:0),c,1,4)}}}
 // aves pequenas e peixes-voadores dos acontecimentos: poucos pontos, sem malha
 function aves(sh,shd,nv){for(const b of[...CENAS.aves(),...CENARIO.aves()]){const q=proj([b.x,b.y,b.z]);if(!q||q[2]<1||nv(q[2])>.93||some(b.x,b.y+(b.agua?.1:0),b.z))continue;if(b.ps){const u=q[3]/q[2]*b.asa,k=(x,y,w,h,z)=>px(q[0]+(b.ps>0?x:-x-w)*u,q[1]-y*u,shd(z,q[2]),Math.max(1,w*u),Math.max(1,h*u));k(-.02,.06,.03,.06,'#d99a3c');k(.05,.06,.03,.06,'#d99a3c');k(-.16,.27,.28,.22,b.cor);k(-.2,.35,.36,.2,b.cor);k(.03,.46,.14,.14,b.cor);k(-.46,.26,.22,.05,b.ponta);k(-.32,.33,.3,.09,b.ponta);k(-.24,.38,.3,.1,b.ponta);k(.02,.57,.18,.14,b.ponta);k(.13,.53,.03,.03,'#ffffff');k(.2,.51,.13,.045,'#d99a3c');continue}const w=clamp(q[3]/q[2]*b.asa,1.6,60),e=Math.max(1,Math.round(w*.16)),c=shd(b.cor,q[2]),d=shd(b.ponta,q[2]);if(b.fe){if(w>9){const n=Math.ceil(w*1.2);for(let k=0;k<n;k++){const u=k/n,h=Math.ceil(w*.34*(u<.55?.3+u*1.27:1-Math.pow((u-.55)/.45,1.6)));px(q[0]-h/2,q[1]-w*.7+k,u<.2||u>.93?d:c,h||1,1)}continue}px(q[0]-e/2,q[1]-w*.7,c,e,Math.ceil(w*1.2));px(q[0]-e,q[1]-w*.6,d,e*2,e);continue}
   // de perto a asa afina para a ponta e tem corpo, em vez de virar degrau grosso
   if(w>9){const t=Math.max(1,w*.05|0);for(let k=0;k<=w;k+=t){const u=k/w,h=Math.ceil(w*.19*(1-u*.8)*(u<.35?.8+u*.57:1)),y=q[1]-k*(b.f*.5+.12)+u*u*w*.3-h*.4,o=u>.8?d:c;px(q[0]-k,y,o,t,h);px(q[0]+k,y,o,t,h)}px(q[0]-w*.075,q[1]-w*.11,c,w*.15,w*.24);px(q[0]-w*.05,q[1]+w*.09,d,w*.1,Math.max(1,w*.04));continue}
   for(let k=0;k<=w;k+=e){const y=q[1]-k*(b.f*.5+.12)+Math.pow(k/w,2)*w*.3,o=k>w*.68?d:c;px(q[0]-k,y,o,e,e);px(q[0]+k,y,o,e,e)}px(q[0]-e,q[1]-e*.5,c,e*2,Math.max(1,e*1.4))}
  for(const f of CENAS.voadores()){const q=proj([f.x,f.y,f.z]),r=proj([f.x-Math.sin(f.h)*.32,f.y-.02,f.z-Math.cos(f.h)*.32]);if(!q||!r)continue;const s=q[3]/q[2],w=Math.max(1,s*.05);pline(r[0],r[1],q[0],q[1],sh('#4d7f9e'),0,Math.ceil(w));px(q[0]-w*.5,q[1]+w*.2,sh('#dfeef2'),w,Math.max(1,w*.5));const a=s*.2,t=Math.sin(f.f*3)*.15;for(let k=1;k<=a;k+=Math.ceil(w))for(const l of[-1,1])px(q[0]+(r[0]-q[0])*.35+l*k,q[1]-k*(.35+t),sh('#a9cede'),Math.ceil(w),Math.max(1,w*.8))}}
 function perf(dt){
  // qualidade automática, mirando 60 quadros: mede 1,5 s, baixa um nível se faltar (dois, se faltar muito) e desfaz se não ajudou (tela de 30 Hz, ou processador que não dá conta das contas do jogo).
  // Abaixo de 20 quadros com a placa de vídeo como gargalo (js: parte do tempo gasta em contas) não desfaz: ali qualquer ganho conta
  // Depois de desfazer só tenta de novo se ficar bem mais lento do que estava. Uma falta pequena precisa aparecer duas vezes seguidas: pode ser só a chegada num lugar
  // Quadro solto de mais de 0,3 s é a tela que ficou escondida ou a viagem; dois seguidos é aparelho lento mesmo
  const solto=dt>.3&&!(q.l>.3&&dt<1.5);q.l=dt;if(solto||(q.i+=dt)<3)return;q.s+=dt;if(++q.n<90&&(q.s<1.5||q.n<8&&q.s<4))return;const f=q.n/q.s,js=q.js/q.s/1000;fps=f;q.n=q.s=q.js=0;
  if(q.a){const ruim=f<q.a*1.08&&(f>20||js>.7);q.a=0;if(ruim){low-=q.k;size();q.t=f;return}}
  if(q.t&&f<q.t*.75)q.t=0;
  if(f<51&&low<4&&!q.t){if(f>40&&!q.r){q.r=1;return}q.r=0;q.a=f;q.k=f<28&&low<3?2:1;low+=q.k;q.b=0;size();return}
  q.r=0;if(f>58&&low>0&&q.v<2){if(++q.b>16){q.b=0;q.v++;low--;size()}}else q.b=0}
 // para a tela de Ajustes e para o aviso: o que este aparelho usa e por quê
 const info=()=>{let gpu='';try{const e=gl&&gl.getExtension('WEBGL_debug_renderer_info');gpu=gl?String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)):''}catch(e){}return{leve,porque,gpu,fps:Math.round(fps),tela:W+'x'+H,troca(){try{localStorage.setItem(QUAL,leve?'':'leve')}catch(e){}location.reload()}}};
 return{cai,get campo(){return{olho:eye,ft}},get nivel(){return low},get leve(){return leve},info,_dbg:()=>({rope,fita,ROD,fpP,P}),mira(x,y){const a=G.mx,b=G.my;G.mx=x;G.my=y;focus();G.mx=a;G.my=b;return foc},get foc(){return foc},get espelho(){return ESP},nib(){G.nj=.11;if(!ok)return;const l=lure();SIN.anel(l[0]+OFF.x,l[2]+OFF.z,.7,1.3,.75)},morde(){if(!ok)return;const l=lure(),x=l[0]+OFF.x,z=l[2]+OFF.z;SIN.anel(x,z,1.7,1.8,1);SIN.anel(x,z,1,1.2,.9);SIN.bolhas(x,z,.4);for(let i=0;i<10;i++)fpP.push({p:[l[0],l[1]+.03,l[2]],v:[rnd(-.8,.8),rnd(.8,2.2),rnd(-.8,.8)],l:.5})},move(dx,dz){for(const p of fpP){p.p[0]-=dx;p.p[2]-=dz}},pinga,molha,queda,noite:NOITE.noite,nevoa:NOITE.nevoa,fio:NOITE.fio,clarao:NOITE.clarao,lampiao:NOITE.lampiao,cabine:NOITE.cabine,prende:NOITE.prende,apaga:NOITE.apaga,get caindo(){return qa},mastro:()=>casco(B3[S.boat].lamp),vibra,dentro,tapa,get limpido(){return LIMPIDO[E.id]||14},get corpo(){return{...cp,golpe:gp.t}},casco,lure,get barco(){return barco},get oc(){return oc},EFE,ctx:{get gl(){return gl},get comum(){return leve?LEVE.COMUM:GLSL_COMMON},fontes:()=>({gl,prog,P,leve,fonte:leve?{sky:[LEVE.CEU_V,LEVE.CEU_F],costa:[LEVE.COSTA_V,LEVE.COSTA_F],sea:[LEVE.MAR_V,LEVE.MAR_F],boat:[LEVE.BARCO_V,LEVE.BARCO_F]}:{sky:[CEU_V,SKY_F],sea:[SEA_V,SEA_F],boat:[BOAT_V,BOAT_F]}}),prog,set,PROJ},init,env,size,quadro,passo,foto,draw,look,st,setBoat,perf,agua,height,get ok(){return ok},get W(){return W},get H(){return H},get mao(){return hand},get scl(){return scl},rnd:()=>[oc,W,H]}})();
