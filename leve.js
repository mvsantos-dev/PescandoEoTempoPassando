// Imagem leve: a primeira pessoa para TV simples, que só tem WebGL 1. A completa (primeira.js) não muda e continua sendo a padrão.
// O mundo, a física e o clima são os mesmos. Muda só o desenho: as contas saem da placa de vídeo e vão para texturas prontas e para os vértices.
// Os chips dessas TVs fazem contas com pouca precisão no pixel (mediump). Por isso as posições grandes são resolvidas no vértice.
const LEVE=(()=>{
 const COMUM=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 top,bot,w0,w1,lit,sunC,sd,md;uniform vec2 nu;uniform vec4 cort,ban;uniform float esl,arco,mol,tdo,aur,t,nightK,cover,rain,fog,flash,sunI,moonI,mph,wind,hs,turb;uniform sampler2D ru,nuv;
// t volta ao zero a cada 80 s e nu a cada 16: no pixel, número grande perde a precisão. Por isso as contas com t e nu fecham ciclo nesses valores
// ru: ruído pronto. r e a: suave, g: em camadas, b: estrelas. São 64 células por lado. nuv: nuvens prontas, r: a forma, a: o miúdo. São 16 células por lado
float ns(vec2 p){return texture2D(ru,p*.015625).r;}
float fb(vec2 p){return texture2D(ru,p*.015625).g;}
float h2(vec2 p){return clamp((texture2D(ru,p*.1373+.21).a-.5)*1.7+.5,0.,.999);}
float b2(vec2 a){a=mod(floor(a),4.);return fract(a.x*.5+a.y*a.y*.75);}
float by(vec2 p){return b2(p*.5)*.25+b2(p);}
float brilho(vec3 d,vec3 l){vec3 q=d-l;return dot(q,q);}
vec3 cortina(vec3 c,vec3 d){if(cort.w<=.01)return c;vec2 h=normalize(d.xz+1e-3);float a=acos(clamp(dot(h,cort.xy),-1.,1.)),l=atan(620./max(cort.z,60.))*.95+.12,g=smoothstep(l*1.3,l*.62,a)*cort.w;if(g<=0.)return c;
 float ri=fb(vec2(atan(h.x,h.y)*26.+d.y*5.,d.y*2.5+t*.8));vec3 k=mix(bot,vec3(.36,.41,.47)*mix(vec3(1.),lit,.6),.7)*(.62+ri*.42);return mix(c,mix(k,k*.7,smoothstep(.1,.45,d.y)),g*(.5+.42*smoothstep(.75,.0,d.y)));}
// banco de nuvem de tempestade no horizonte: ban = direção (x,z), altura do topo e força. Direção zero: em volta toda, como no olho do furacão
vec3 banco(vec3 c,vec3 d){if(ban.w<=.01||d.y<-.05)return c;vec2 h=normalize(d.xz+1e-3);float l=length(ban.xy),a=mix(1.+dot(h,ban.xy),smoothstep(-.3,.85,dot(h,ban.xy)),step(.5,l)),n=fb(h*3.1+vec2(d.y*3.,t*.0125)),T=max(ban.z*a*(.66+.6*n),.001),g=smoothstep(T,T*.6,d.y)*ban.w*smoothstep(0.,.3,a);if(g<=0.)return c;
 float y=clamp(d.y/T,0.,1.),m=fb(h*8.+vec2(d.y*11.,3.));vec3 k=mix(vec3(.13,.16,.2),vec3(.5,.55,.6),clamp((m-.3)*1.1*y+y*y*.22,0.,1.))*mix(vec3(1.),lit,.92);k=mix(k,bot*.72*mix(vec3(1.),lit,.5),(1.-smoothstep(0.,.32,y))*.55);return mix(c,k+flash*.3*m,g*.95);}
vec3 iris(vec3 c,vec3 d){if(arco<=.01)return c;float x=(acos(clamp(dot(d,-sd),-1.,1.))-.7)/.052;if(x<0.||x>1.)return c;vec3 k=clamp(vec3(1.6-abs(x-.95)*3.6,1.35-abs(x-.52)*3.6,1.3-abs(x-.12)*3.4),0.,1.);return c+k*arco*.42*smoothstep(0.,.25,x)*smoothstep(1.,.8,x)*smoothstep(-.03,.05,d.y);}
vec3 polar(vec3 c,vec3 d){if(aur<=.01||d.y<.02)return c;float a=atan(d.x,d.z),e=0.;vec3 k=vec3(0.);for(int i=0;i<2;i++){float f=float(i),b=.17+f*.15+.07*sin(a*2.3+f*2.+t*.1125)+.035*sin(a*5.7-t*.15+f),y=d.y-b,r=.35+.9*fb(vec2(a*2.6+f*1.3+y*.4,t*.0125+f*.3));float g=smoothstep(-.035,.0,y)*exp(-max(y,0.)*(7.-f*2.))*r;e=clamp(y*5.,0.,1.);k+=g*mix(vec3(.16,.95,.5),vec3(.5,.22,.8),e)*(1.-f*.35);}
 return c+k*aur*(1.-cover*.85)*smoothstep(-.55,.35,cos(a));}
${NOITE.CEU('fb(h*3.1+vec2(d.y*3.+.5*sin(t*.0785),.5*cos(t*.0785)))')}// bl: rugosidade da água que reflete. Zero no céu de verdade
float bl=0.;
vec3 ceu(vec3 d){float e=max(d.y,0.),s=brilho(d,sd);vec3 c=mix(bot,top,pow(clamp(e*1.25,0.,1.),.55));c+=sunC*sunI*(exp(-s*3.)*.16+exp(-s*45.)*.45);
 c=polar(c,d);
 if(d.y>.015&&ESCURO<.99){vec2 p=d.xz/(d.y+.16)*1.15+nu;vec4 N=texture2D(nuv,p*.0625);float th=.84-cover*.52,m=smoothstep(th-bl*.2,th+.2+bl*.2,N.r+mix(N.a,.5,bl)*.22);
  if(m>.004){float sh=texture2D(nuv,(p+sd.xz*.16)*.0625).r;vec3 cl=mix(vec3(1.),mix(top,vec3(.34,.38,.45),.65),clamp(cover*.6+(sh-.42)*1.5,0.,1.));cl=cl*mix(vec3(1.),lit,.85)+sunC*sunI*exp(-s*5.)*.35;c=mix(c,cl*(1.-.8*ESCURO),m*(1.-ESCURO)*.94*smoothstep(.015,.12,d.y));}}
 return mix(c,bot*mix(vec3(1.),lit,.35),clamp(fog*1.1-e*1.2,0.,.96));}
vec3 sky(vec3 d,bool full){return nevoaL(cortina(banco(ceu(d),d),d),d)+flash*.5;}
vec4 outc(vec3 c){if(esl>.5)return vec4(c,1./(1.+.03/gl_FragCoord.w));float N=34.;return vec4(floor(clamp(c,0.,1.)*N+by(gl_FragCoord.xy)*.92)/N,1.);}
`;
 // tamanho do desenho da espuma: 1/8 e 1/13 (rendas) e 1/40 e 1/150 (riscos) de volta por metro, atravessado e ao longo do vento (ajuste do jogo)
 const ESC=[.125,.077,.025,.0067];
 const PROJ=`uniform mat3 C;uniform vec3 cp;uniform float ft,asp;uniform vec2 esp;vec4 proj(vec3 w){float h=w.y-esp.y;if(esp.x>0.)w.y=esp.y-h;vec3 v=(w-cp)*C;const float n=.08,f=6000.;return vec4(v.x/(ft*asp),v.y/ft,esp.x>0.?esp.x*h-v.z:(v.z*(f+n)-2.*f*n)/(f-n),v.z);}`;
 const CEU_V=`precision highp float;attribute vec2 a;uniform mat3 C;uniform float ft,asp;varying vec3 d;void main(){d=C*vec3(a.x*ft*asp,a.y*ft,1.);gl_Position=vec4(a,1.,1.);}`;
 const CEU_F=COMUM+`varying vec3 d;void main(){vec3 D=normalize(d);vec3 c=ceu(D);float s=brilho(D,sd);c+=sunC*sunI*smoothstep(.0015,.001,s)*1.5;
 if(nightK>.02&&D.y>.03&&ESCURO<.99){vec2 q=vec2(atan(D.x,D.z),asin(D.y))*.75;c+=smoothstep(.35,.8,texture2D(ru,q).b)*nightK*(1.-cover)*(1.-ESCURO)*(.6+.4*sin(t*1.9635+q.x*90.));}
 float m=brilho(D,md);c+=vec3(.55,.66,1.)*moonI*LUA*(exp(-m*20.)*.22+exp(-m*200.)*.3);
 if(m<.0024&&nightK>.02&&md.y>-.05){vec3 r=normalize(cross(vec3(0,1,0),md)),u=cross(md,r);vec2 p=vec2(dot(D,r),dot(D,u))/.049;float l=dot(p,p);if(l<1.){vec3 n=vec3(p,sqrt(1.-l));float li=smoothstep(-.08,.16,dot(n,vec3(sin(mph),0.,-cos(mph))));float cr=ns(p*4.+3.);c=mix(c,vec3(.95,.95,.87)-smoothstep(.55,.7,cr)*.17,(li*.95+.05)*nightK*(1.-cover*.8)*LUA);}}
 c=nevoa(iris(cortina(banco(c,D),D),D),D)+flash*(.35+.4*fb(D.xz*3.));gl_FragColor=outc(c);}`;
 // costa e serra: um cilindro com a imagem já no lugar, em vez de procurar o ângulo em cada pixel
 const COSTA_V=`precision highp float;attribute vec2 a;${PROJ}uniform float v_tdo;varying vec2 u;varying vec3 d;void main(){float h=mix(v_tdo-.02,1.,a.y),g=(a.x-.5)*6.28318;d=vec3(sin(g),tan((h-v_tdo)*.2332),cos(g));u=vec2(a.x,(1.-max(h,v_tdo))*.59375-.002);gl_Position=proj(cp+d*900.);gl_Position.z=gl_Position.w;}`;
 const COSTA_F=COMUM+`uniform sampler2D pano;varying vec2 u;varying vec3 d;void main(){vec4 s=texture2D(pano,u);if(s.a<=.5)discard;vec3 D=normalize(d);float em=step(s.a,.9)*nightK;vec3 c=mix(s.rgb*mix(lit,vec3(1.25),em)*(1.+flash),bot*mix(vec3(1.),lit,.5),clamp((.1+.87*(1.-exp(-fog*4.5))+rain*.3)*(1.-em*.6),0.,.97));gl_FragColor=outc(nevoa(iris(cortina(c,D),D),D));}`;
 const MAR_V=`precision highp float;attribute vec3 a,d;attribute vec4 e;${PROJ}uniform vec2 v_off,v_wo,v_LL,v_vn,v_ed;uniform vec4 v_eo;uniform float v_mt;uniform vec3 v_swk,v_swq;uniform float v_tv,v_fog,v_rain,v_som[16];uniform vec4 v_sw0,v_sw1,v_sw2,v_sw3,v_sw4,v_sw5,v_cort,v_nod;uniform float v_pix,v_wind,v_hs;uniform mat3 v_Rb;uniform vec3 v_bp,v_ring,v_lampP;
#ifdef NOITE
uniform vec2 v_neb;uniform vec4 v_mex,v_nvo;uniform vec3 v_nra;
#endif
varying vec2 uv0,uv1,nA,nB,nC,nD,eu,rg,lo,W;varying vec4 V,K,Q,M,E;
${ONDA.glsl('v_')}float sombra(vec2 p){float x=clamp(-dot(p,v_vn)/41.6+7.5,0.,14.99);int i=int(x);return mix(v_som[i],v_som[i+1],fract(x));}
// Q.w: espuma já pronta, da crista que quebra no raso e das ondas soltas, na mesma medida da imagem completa
// a: lugar e quanto a ondulação avançou no raso. e: a carta do raso naquele ponto (altura e encurtamento da onda, quebra, altura da ondulação)
void main(){vec2 p=a.xy;float r=distance(p,cp.xz),h2=e.w*2.55;float s0=dot(v_sw0.xy,p)+v_sw0.w-v_swk.x*a.z,s1=dot(v_sw1.xy,p)+v_sw1.w-v_swk.y*a.z,s2=dot(v_sw2.xy,p)+v_sw2.w-v_swk.z*a.z,k1=exp(-r/420.),k2=exp(-r/95.);lo=vec2(e.x*2.55,e.y*2.55-1.);
 vec4 ow=onda(p);vec3 l2=vec3(0.);if(v_sw3.z>0.){float s3=dot(v_sw3.xy,p)+v_sw3.w-v_swq.x*a.z,s4=dot(v_sw4.xy,p)+v_sw4.w-v_swq.y*a.z,s5=dot(v_sw5.xy,p)+v_sw5.w-v_swq.z*a.z;l2=vec3(v_sw3.xy*v_sw3.z*cos(s3)+v_sw4.xy*v_sw4.z*cos(s4)+v_sw5.xy*v_sw5.z*cos(s5),v_sw3.z*sin(s3)+v_sw4.z*sin(s4)+v_sw5.z*sin(s5));}
 vec3 wp=vec3(p.x+d.x,ow.x+d.y+(v_sw0.z*sin(s0)+v_sw1.z*sin(s1)+v_sw2.z*sin(s2)+l2.z)*h2,p.y+d.z);gl_Position=proj(wp);
 vec3 vc=cp-wp;V=vec4(vc/max(length(vc),.01),v_cort.w*smoothstep(v_cort.z-25.,v_cort.z+45.,dot(p,v_cort.xy)));
 // o que é menor que um pixel vira brilho (ver a conta em primeira.js). E: borda da mancha, quanto disso, inclinação das rugas e espuma ao longe
 float pg=r*r*v_pix/max(cp.y-wp.y+.4,.7),c0=.12+.88/sqrt(1.+pg*pg/(v_LL.x*v_LL.x*.016)),c1=.1+.9/sqrt(1.+pg*pg/(v_LL.y*v_LL.y*.05));E=vec4(v_nod.w>.01?clamp(length(p-v_nod.xy)-v_nod.z,-200.,60.):60.,1.-exp(-pg*.22),sqrt((.003+.00512*min(v_wind,30.))*(1.-.5*k1*c0-.42*k2*c1)),k1);
 K=vec4(k1*c0,k2*c1,exp(-r/26.),clamp(1.-exp(-r/(1500./(1.+v_fog*42.+v_rain*7.))),0.,1.));float ld=distance(wp,v_lampP);
#ifdef NOITE
 K.w=max(K.w,smoothstep(v_nra.z*.35,v_nra.z*1.5,r)*v_nvo.w);
#endif

 M=vec4((v_sw0.xy*v_sw0.z*cos(s0)+v_sw1.xy*v_sw1.z*cos(s1)+v_sw2.xy*v_sw2.z*cos(s2)+l2.xy)*k1*h2+ow.yz*k1,.5/(1.+ld*ld*.22),sombra(p));
#ifdef NOITE
 // lampião de alcance curto e, no lugar da sombra das nuvens, a água que alguma coisa empurra
 {float w=clamp(1.-ld*ld*ld*ld*${(1/NOITE.ALC**4).toFixed(7)},0.,1.);M.z*=v_neb.y*mix(1.,w*w,v_neb.x);vec2 m=p-v_mex.xy;M.w=v_mex.w*exp(-dot(m,m)/(v_mex.z*v_mex.z));}
#endif
 vec3 q=(wp-v_bp)*v_Rb;Q=vec4(clamp(q.xz,-50.,50.),wp.y,max(e.z*(.22+.6*smoothstep(-.05,.45,wp.y/(max(v_hs,.05)*max(lo.x,.2)))),ow.w));rg=clamp(wp.xz-v_ring.xy,-9.,9.);W=clamp((p-v_nod.xy)/max(v_nod.z,1.),-3.,3.);
 // a corrente leva a água sem parar: o que passa de uma volta inteira da textura sai aqui, antes de chegar ao pixel
 uv0=p/v_LL.x+fract(v_off/v_LL.x+v_mt);uv1=p/v_LL.y+fract(v_off/v_LL.y+v_mt);
 nA=p*.0359+fract(v_off*.0359+(-v_wo*.3+v_tv*.4)*.015625);nB=p*.0011+fract(v_off*.0011-v_wo*.0041);nC=p*.0195+fract(v_off*.0195+v_tv*.0009);
 vec2 eq=vec2(p.x*v_ed.y-p.y*v_ed.x,dot(p,v_ed));eu=eq*vec2(${ESC[0]},${ESC[1]})+v_eo.xy;nD=eq*vec2(${ESC[2]},${ESC[3]})+v_eo.zw;}`;
 const MAR_F=COMUM+`uniform sampler2D M0,M1,pano,esu;uniform vec4 ris;uniform vec2 ed;uniform vec2 es,ven;uniform float amp,raj,bio,leite;uniform vec4 hull,nod,nco,nog,lz[4],lzc[4];uniform vec2 pop;uniform vec3 ring;uniform sampler2D esT;uniform float esm,sol,lua,onl;uniform vec2 esk,esR;
#ifdef COLOSSO
uniform sampler2D colT;uniform vec4 colk;
#endif
varying vec2 uv0,uv1,nA,nB,nC,nD,eu,rg,lo,W;varying vec4 V,K,Q,M,E;
// luz da água. Igual à de primeira.js
float fres(float c,float sg){float g=sqrt(.777+c*c),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.),x=1.-c;return .5*a*a*(1.+b*b)*(.02+.98*pow(x,5.*exp(-2.69*sg))/(1.+22.7*sg*sqrt(sg)))/(.02+.98*x*x*x*x*x);}
// o contorno do casco só é contado junto dele: longe do barco a espuma da borda já dá zero
void main(){float hb=0.;if(abs(Q.x)<hull.z+.5&&Q.y>hull.x-.6&&Q.y<hull.y+.6){hb=hull.z*pow(max(0.,1.-pow(max(0.,max((Q.y-hull.w)/(hull.y-hull.w),(pop.x-Q.y)*pop.y)),2.1)),.72);if(Q.y>hull.x&&Q.y<hull.y&&abs(Q.x)<hb*.97)discard;}
 vec4 A=texture2D(M0,uv0),B=texture2D(M1,uv1),na=texture2D(ru,nA),nc=texture2D(ru,nC);float sI=sunI*(1.-.88*M.w),rl=V.w,gp=texture2D(ru,nB).g,man=smoothstep(.5,.72,gp)*smoothstep(1.2,4.5,wind)*(.55+.45*raj);
 // jeito da mancha (ver primeira.js), só no segundo programa do mar (JEITO), usado enquanto há mancha assim: o de sempre continua do mesmo tamanho para a TV. A espiral e as fileiras são contadas em raios da mancha, para caber na pouca precisão
 float zb=60.,liz=0.,rug=0.,gir=0.,boca=0.,par=0.,lab=0.;if(nod.w>.01){zb=E.x+((na.g-.5)*9.+(gp-.5)*22.)*min(1.,nod.z*.04);
#ifdef JEITO
  // cava (nog.y negativo): a água desce pela parede do buraco em fios, que giram com nog.x, e perto da borda deixa a luz passar. Não há ângulo na conta, para não aparecer uma emenda
  if(nog.y<-.01){vec2 d=W;float u=length(d)*1.25;d/=max(u*.8,.02);float a=(fract(t*.0125*max(1.,floor(30./nod.z+.5)))*6.2832+1.3*log(u+.2))*nog.x,ca=cos(a),sa=sin(a);d=vec2(d.x*ca-d.y*sa,d.x*sa+d.y*ca);
  float f1=ns(d*min(nod.z*.9,15.)),f2=ns(vec2(u*4.+t*1.6,f1*9.+d.x*3.)),x=-nog.y*nod.w*smoothstep(1.6,1.28,u);par=x*smoothstep(.4,.95,u)*(.45+.9*f2);gir=x*smoothstep(.5,1.1,u)*smoothstep(.4,.85,f1*.6+f2*.45);
  lab=nog.z*nod.w*smoothstep(1.62,1.46,u)*(smoothstep(1.02,1.42,u)*(.3+.7*f2)+.75*smoothstep(.5,1.2,u)*smoothstep(.42,.72,f1*.55+f2*.45));}else{
  if(nog.y>.01){float x=nog.y*nod.w;liz=x*max(smoothstep(-13.,-5.,zb)*(1.-smoothstep(-1.,2.,zb)),.75*smoothstep(-16.,-30.,zb)*smoothstep(.35,.85,sin(max(zb,-59.)*.17+gp*5.)));rug=x*smoothstep(0.,2.5,zb)*(1.-smoothstep(5.,13.,zb));}
  if(nog.x!=0.){vec2 d=W;float q=length(d);d/=max(q,.02);float ph=5.*log(q+.08)+fract(t*.125)*6.2832,ar=(d.x*d.x-d.y*d.y)*cos(ph)-2.*d.x*d.y*sign(nog.x)*sin(ph),pf=nod.w*abs(nog.x);
  gir=(smoothstep(.0,.95,ar+(nc.g-.5)*1.1)*smoothstep(1.55,.85,q)*smoothstep(.14,.32,q)*.82+exp(-(q-1.)*(q-1.)*16.)*(.35+.6*na.r))*pf;boca=(1.-smoothstep(.04,.42,q))*pf;}
  float ba=length(nog.zw);if(ba>.01){vec2 dr=nog.zw/ba,d=W*nod.z;float u=dot(d,dr),la=dot(d,vec2(dr.y,-dr.x)),f=(u+(ns(vec2(la*.07,3.))-.5)*9.)/26.-t*.125,id=mod(floor(f),5.);f=fract(f);
  gir=max(gir,(smoothstep(.86,.95,f)*(1.-smoothstep(.985,1.,f))+.85*f*f)*smoothstep(.2,.5,ns(vec2(la*.075+id*3.7,id*1.7)))*(1.-smoothstep(.6,1.,length(vec2(u*1.15,la))/nod.z))*ba*nod.w);}}
#endif
 }
 vec2 s=((A.xy-.5)*es.x*K.x*(1.-.3*liz)+(B.xy-.5)*es.y*K.y*(1.-.7*liz+.35*rug))*amp*lo.x;s+=ven*dot(s,ven)*lo.y+M.xy;float mi=(.007+wind*.0145)*(.4+1.1*gp+man*.7)*(1.-.85*liz+rug)+max(rain,rl)*.05;s+=(na.ra-.5)*mi*2.6*K.z+(nc.ra-.5)*mi*1.9*K.y;
 vec3 n=normalize(vec3(-s.x,1.,-s.y)),v=normalize(V.xyz);float nv=max(dot(n,v),.02),lg=E.y,sg=E.z*(.4+.62*gp)*(1.+max(rain,rl)*.25)*(1.-.62*liz+.4*rug),fr=fres(nv,sg);vec3 rf=reflect(-v,n);float lis=1.-smoothstep(.5,4.,wind);rf.y=abs(rf.y)+.012*(1.-lis)+sg*lg*.9;rf=normalize(rf);bl=clamp(sg*3.2+lg*.4,0.,1.);
 vec3 sk=sky(rf,false);float y=asin(clamp(rf.y*mix(.62,1.,lis*(1.-lg)),0.,1.))/.2332+tdo;if(y<1.){vec4 sc=texture2D(pano,vec2(atan(rf.x,rf.z)*.159155+.5,(1.-y)*.59375));if(sc.a>mix(.4,.5,esm))sk=mix(sk,(esm<.5&&abs(sc.a-.95)<.02?vec3(.24,.42,.26):sc.rgb)*mix(lit,vec3(2.4),step(sc.a,.9)*step(.5,sc.a)*nightK)*.8,(1.-fog)*(1.-fog)*.85);}
 // espelho (ver primeira.js). Aqui a leitura é a da água lisa, empurrada pela inclinação: a primeira diz a distância do objeto, a segunda pega a cor
 float ea=0.;if(esm>.5){vec2 fc=gl_FragCoord.xy*esR,f=normalize(-v.xz+1e-3);vec4 e=texture2D(esT,fc);float k=e.a>.01?max(0.,1.-.03/(gl_FragCoord.w*(1./e.a-1.)+1e-3)):.8;e=texture2D(esT,clamp(fc-vec2(dot(s,vec2(f.y,-f.x))*nv,dot(s,f)+(by(gl_FragCoord.xy)-.5)*sg)*esk*k,0.,1.));ea=step(.01,e.a)*step(.97,(1./max(e.a,.01)-1.)*gl_FragCoord.w/.03);sk=mix(sk,e.rgb*(1.+nightK*1.6*smoothstep(.55,.9,max(e.r,e.g))),ea);}
 // no vale, a crista vizinha tapa o céu baixo e o Sol. Conta aproximada: altura que falta para passar por cima da próxima crista
 float oc=hs>.15&&onl>0.?clamp((hs*.38-Q.z-rf.y/max(length(rf.xz),.05)*onl*.35)/(hs*.4+.02),0.,1.)*.7*E.w:0.;
 float cr=clamp(Q.z/max(hs,.12)*.75+.42,0.,1.),dl=dot(lit,vec3(.333)),bor=0.,nm=0.;vec3 c0w=w0,c1w=w1;if(nod.w>.01){float z=zb;nm=(1.-smoothstep(-2.5,2.5,z))*nod.w;if(nco.a<0.)nm*=.34+.3*smoothstep(19.,25.,-z)+.36*smoothstep(44.,50.,-z)-.3*smoothstep(76.,84.,-z)-.2*smoothstep(130.,142.,-z);c0w=mix(c0w,nco.rgb*1.25+.02,nm);c1w=mix(c1w,nco.rgb*.72,nm);z=clamp(z,-9.,9.);bor=abs(nco.a)*nod.w*exp(-z*z*.05);}
  vec3 body=mix(c1w,c0w,cr*.62+.1+.16*nv*nv)*mix(lit,vec3(dl),.3)*(.5+.42*max(dot(n,normalize(sd+vec3(0,.6,0))),0.)*(.35+.65*sI));
 float back=clamp(dot(normalize(-v.xz+1e-3),normalize(sd.xz+1e-3)),0.,1.);back*=back*back;body+=c0w*sunC*sI*(back*cr*cr*.62*(1.-nv)+cr*.06)*(1.-turb*.5);
  float cf=A.z*E.w+B.z*.55*K.y,fo=max(bor*.85*(.4+na.r),gir);body*=1.-.55*boca;fr*=1.-.45*boca;fo=max(fo,Q.w);
 // espuma (ver a conta em primeira.js)
 vec3 fc=vec3(.93,.97,1.)*(lit*.92+sunC*sI*.12);float fm=0.,fe=max(fo*1.5,cf*5.-.14);if(fe>.03||ris.y>0.){
  vec4 e1=texture2D(esu,eu),e2=texture2D(esu,nD);float x=1.-lg;x*=x;x*=x;
  // espuma jogada na água de uma vez (rabada, raso) abre em buracos, senão vira um prato branco
  fe-=max(fo*1.5-.3,0.)*clamp(1.3-2.*e2.a,0.,.85);
  // a onda grande quebra no alto: faixa viva na frente da crista, em trechos, e um resto na descida de trás
  fe=max(fe,ris.y*clamp(Q.z*ris.w+e2.a*1.4-ris.z,0.,1.)*clamp(.82+dot(s,ed)*6.5,.5,1.6));
  // k: quanto é espuma nova, risco do vento e renda miúda. A velha se junta nos riscos e some entre eles; a nova tapa tudo
  vec3 k=clamp(vec3(fe,e2.b+ris.x,fe)*vec3(2.86,5.6,2.5)-vec3(1.43,5.7,.38),0.,1.);float cov=mix(fe*(.55+.7*e2.b)*(.6+.8*e2.a)+k.y*(.1+.45*ris.x)*(.45+.5*e2.a+.6*e1.b),.75+min(fe,1.)*.4,k.x);
  if(cov>.02){// mi: bolha miúda, só de perto: rói a borda e pontilha o branco
   float mi=0.;if(x>.3){vec4 e3=texture2D(esu,eu.yx*3.7+.31);mi=(e3.g+e3.r*.6-.95)*(x*1.43-.43);}
   float d=mix(e1.r,e1.g,k.z)-1.+cov*1.12+mi*.42;cov=min(cov,1.);fm=mix(cov*min(.42+cov*.5,1.),clamp(d*(5.+16.*x*x)+.1,0.,1.)*clamp(.42+d*1.2+k.x*.4,0.,1.),x);
  // luz na espuma: a altura e a inclinação da onda, e o grosso dela de perto
  fc=vec3(.93,.97,1.)*(lit*.68+dl*.29+sunC*sI*.12)*(.84+.16*cr+((e1.g*1.3+e1.r*.7+e1.b-1.65)*.24+mi*.3)*x+.4*(dot(n,sd)-sd.y)*sI);
  body=mix(body,(c0w*1.35+.05)*(lit*.6+dl*.4),clamp(d*2.+.75,0.,1.)*min(cov,.6)*(1.-turb*.4)*(.4+.6*K.y));}}
 fr*=1.-man*.34;body*=(1.-man*.2)*(1.-.2*M.w);
 // o colosso embaixo d'água (ver primeira.js), só no programa do mar usado enquanto ele existe
#ifdef COLOSSO
#ifdef NOITE
 if(colk.w>.5)
#endif
 {vec2 f=normalize(-v.xz+1e-3);vec4 z=texture2D(colT,clamp(gl_FragCoord.xy*esR-vec2(dot(s,vec2(f.y,-f.x)),dot(s,f)*nv)*colk.xy*min(gl_FragCoord.w,1.),0.,1.));body=body*(1.-z.a)+z.rgb;}
#endif
 sk=mix(sk,body*.75+mix(bot,top,.75)*.16,oc*.9);float lv=(1.-oc)*(1.-ea);vec3 c=mix(body,sk*(1.-.1*M.w),min(fr*(1.+mol*.18*(1.-rain)),1.));
 if(rl>.01)c=mix(c,mix(bot,vec3(.5,.56,.6),.6)*mix(vec3(1.),lit,.7)*(.72+.4*na.r),rl*.6);
 // de dia não há Lua e de noite não há Sol: cada brilho só é contado quando existe
 if(sI*sol>.0005){float ss=brilho(rf,sd);c+=sunC*sI*sol*lv*(exp(-ss*mix(210.,65.,lg))*mix(2.6,1.5,lg)+exp(-ss*mix(30.,17.,lg))*.42*(1.+mol*.9)+exp(-ss*6.)*.07*(1.+mol));}if(moonI*lua>.0005){float ms=brilho(rf,md);c+=vec3(.72,.82,1.)*moonI*lua*lv*mix(1.,.12+1.25*smoothstep(.4,.68,na.g),K.z)*(exp(-ms*mix(150.,45.,lg))*1.6+exp(-ms*mix(20.,8.,lg))*.36);}
  if(nightK>.05)for(int i=0;i<4;i++){if(lz[i].w<=0.)continue;vec3 l=lz[i].xyz;vec2 a=normalize(l.xz+1e-3),b=normalize(rf.xz+1e-3);float da=(a.x*b.y-a.y*b.x)/(.022+2.2*nv*sg*lg),de=(l.y-rf.y)/(.05+1.7*sg*lg),x=lz[i].w*.26*exp(-min(da*da+de*de,20.))*step(0.,dot(a,b));c+=lzc[i].rgb*nightK*(1.-exp(-x))*(1.-oc)*(1.-ea*.6)*min(fr*2.+.12,1.);}
 float fur=smoothstep(16.,33.,wind);
#ifdef NOITE
 fm*=1.-.55*neb.x*smoothstep(0.,.25,par);
#endif
 float hd=max(abs(Q.x)-hb,max(hull.x-Q.y,Q.y-hull.y)),hm=(Q.y<hull.y+.5&&Q.y>hull.x-.5)?smoothstep(.34,.0,hd)*step(.42,ns(Q.xy*6.+t*.8))*(1.-.7*ESCURO):0.;
 float ft2=fract(t*.7),an=ring.z>0.?smoothstep(.13,.0,abs(length(rg)-ft2*1.6))*(1.-ft2)*.7:0.;
 fc+=vec3(.05,.5,.55)*nightK*(.12*(1.-turb)*(1.-ris.x*.9)+bio*.8)*(1.-ESCURO);c=mix(c,fc,clamp(fm+hm*.6+an,0.,1.));
  // fios e pontos, como em primeira.js
#ifdef NOITE
  {float mx=max(max(hm*3.,an),max(smoothstep(.02,.4,fo-gir),M.w*1.8))*bio*neb.x;if(mx>.004)c+=${NOITE.gl3(NOITE.COR.bio)}*nightK*mx*5.*(smoothstep(.6,.72,na.g)*smoothstep(.3,.6,nc.r)+smoothstep(.12,.01,abs(na.r-na.a))*.55*nc.r)*(1.-lg);}
#endif
  if(bio>.01&&ESCURO<.98)c+=vec3(.03,.5,.56)*(1.-ESCURO)*bio*nightK*(smoothstep(.45,.95,cr)*K.y*mix(smoothstep(.38,.72,nc.r)*(.16+smoothstep(.12,.01,abs(na.r-na.a))*1.7)+smoothstep(.62,.72,na.g)*smoothstep(.3,.6,nc.r)*1.2,.42*smoothstep(.4,.75,nc.r),min(lg*1.3,1.))+.12*smoothstep(.45,.85,nc.r)+hm*1.1+an*.9+smoothstep(.02,.5,max(fo,cf))*(.16+.3*nc.r+smoothstep(.12,.01,abs(na.r-na.a))*.9*(1.-lg)));
#ifdef JEITO
 if(par>.01)c+=(c0w*2.4+mix(vec3(.01,.05,.06),vec3(.02,.024,.03),ESCURO))*(moonI*nightK*.5+bio*nightK+sunI*.35)*par*(1.-fm);if(lab>.01)c+=vec3(.15,.19,.25)*nightK*lab*(1.-fm);
#endif
  if(leite>.01)c=mix(c,vec3(.45,.66,.68)*(.8+.22*gp+.1*cr),leite*nightK*.82*(.35+.65*nv+.3*lg));
 c+=vec3(1.,.72,.36)*nightK*M.z*(.35-.28*ESCURO+fr*1.6+fm);vec3 hc=bot*mix(vec3(1.),lit,.35);if(K.w>.3){vec4 q=texture2D(pano,vec2(atan(-v.x,-v.z)*.159155+.5,(1.-tdo)*.59375-.002));if(q.a>.9)hc=mix(hc,q.rgb*lit,smoothstep(.3,.6,K.w)*(1.-fog)*(1.-rain*.5)*.9);}
#ifdef NOITE
 if(K.w>.01)hc=nevoaL(hc,vec3(-v.x,0.,-v.z));
#endif
 c=mix(c,hc,K.w);if(fur>.01)c=mix(c,mix(bot,vec3(.72,.76,.79),.55)*mix(vec3(1.),lit,.6),fur*(1.-K.x)*.6);gl_FragColor=outc(c+flash*.22);}`;
 const BARCO_V=`precision highp float;attribute vec3 p,n,c,m;${PROJ}uniform mat3 Rb;uniform vec3 bp,v_lit,v_sunC,v_sd,v_md,v_lampP;uniform float v_bail,v_sunI,v_moonI,v_nightK,v_rain,v_fog,v_mol;
#ifdef NOITE
uniform vec4 v_nvo,v_nel;uniform vec3 v_nra,v_nre;uniform vec2 v_neb;varying vec3 bei;
#endif
varying vec3 cc,uv,L;varying vec4 X;
void main(){vec3 q=p;if(m.z>4.5&&m.z<5.5)q.y+=v_bail*.24-.03;vec3 wp=Rb*q+bp,N=normalize(Rb*n+1e-5),e=cp-wp;float dz=length(e);vec3 v=e/max(dz,.01);if(dot(N,v)<0.)N=-N;float wet=clamp(max(v_rain*1.2,v_mol*.75),0.,1.),on=step(-500.,v_lampP.y);
 L=v_lit*(.5+.24*N.y)+v_sunC*v_sunI*max(dot(N,v_sd),0.)*.62+vec3(.5,.62,1.)*v_moonI*max(dot(N,v_md),0.)*.2;float ld=min(distance(wp,v_lampP),900.);L+=vec3(1.,.7,.34)*max(v_nightK,v_rain*.35)*on*(.35+.65*max(dot(N,normalize(v_lampP-wp)),0.))*(1.5/(1.+ld*ld*.55))
#ifdef NOITE
 *v_neb.y*mix(1.,pow(clamp(1.-ld*ld*ld*ld*${(1/NOITE.ALC**4).toFixed(7)},0.,1.),2.),v_neb.x)
#endif
 ;L*=1.-wet*.22;
#ifdef NOITE
 bei=v_nre*v_nvo.w*(v_nel.w*.6+v_nel.z*.1)*pow(1.-max(dot(N,v),0.),3.)*max(0.,.3+.7*dot(N.xz,v_nra.xy));on*=min(v_neb.y,1.);
#endif
 X=vec4(v_sunI*pow(max(dot(N,normalize(v_sd+v)),0.),32.),max(clamp(v_fog*(dz-1.)*.012,0.,.5),1.-exp(-dz/(1500./(1.+v_fog*42.+v_rain*7.)))),abs(reflect(-v,N).y),max(v_nightK,v_rain*.6)*on);cc=c;uv=m;gl_Position=proj(wp);}`;
 const BARCO_F=COMUM+`uniform float bail;
#ifdef NOITE
varying vec3 bei;
#endif
varying vec3 cc,uv,L;varying vec4 X;void main(){vec3 c=cc,lz=L;float m=uv.z,sp=.08;
 if(m>.5&&m<1.5){float pl=fract(uv.y/.13),id=floor(uv.y/.13);c*=.84+.26*ns(vec2(uv.x*2.2,uv.y*46.));c*=mix(.52,1.,smoothstep(.0,.11,pl));c*=.92+.16*h2(vec2(id,3.));c*=mix(1.,.6,step(fract(uv.x*.47+id*.37),.012));}
 else if(m<2.5&&m>1.5){c*=.93+.12*ns(vec2(uv.x*60.,uv.y*3.));sp=.5;}else if(m<3.5&&m>2.5){c*=.97+.05*step(.5,fract(uv.x*11.))*step(.5,fract(uv.y*11.));sp=.35;}
 else if(m<4.5&&m>3.5){c*=.93+.1*fb(uv.xy*2.);c=mix(c,vec3(.48,.28,.18),smoothstep(.6,.72,fb(uv.xy*1.3+5.))*.4);c*=mix(1.,.8,step(fract(uv.x*.62),.012)+step(fract(uv.y*.62),.014));sp=.2;}
 else if(m<5.5&&m>4.5){if(bail<.03)discard;c=mix(c,mix(bot,top,X.z),.35);sp=.8;}
 else if(m<6.5&&m>5.5){c=mix(c*.5,mix(bot,top,X.z),.6)+vec3(1.,.75,.35)*nightK*.75;gl_FragColor=outc(mix(c*mix(vec3(1.),lit,.5),bot*mix(vec3(1.),lit,.35),X.y*(1.-nightK*.5)));return;}
 else if(m<7.5&&m>6.5){gl_FragColor=outc(mix(mix(c*lit,vec3(1.,.93,.68),X.w),bot*mix(vec3(1.),lit,.35),X.y*(1.-X.w*.65)));return;}
 else if(m>7.5){c*=.55+.6*step(.45,fract(uv.x*9.))*step(.4,fract(uv.y*9.));}
 sp+=clamp(max(rain*1.2,mol*.75),0.,1.)*.35;c=c*lz+sunC*X.x*sp+flash*.3*cc;
#ifdef NOITE
 c+=bei;
#endif
 gl_FragColor=outc(mix(c,bot*mix(vec3(1.),lit,.35),X.y));}`;

 // Passa para o WebGL 1 um par de shaders escrito para o 2 (as marcas na água, de sinais.js)
 const traduz=(s,vert)=>{s=s.replace('#version 300 es\n','').replace(/out vec4 o;/,'').replace(/\bo=(vec4|outc)\(/g,'gl_FragColor=$1(');return vert?s.replace(/\bin (vec\d)/g,'attribute $1').replace(/\bout (vec\d)/g,'varying $1'):s.replace(/\bin (vec\d)/g,'varying $1')};

 // O WebGL 1 pode não ter "vertex array": guarda aqui quais dados cada malha usa. Quase todo navegador tem como extensão, e com ela cada peça custa uma chamada em vez de nove
 function prepara(gl){const x=gl.getExtension('OES_vertex_array_object');if(x){gl.createVertexArray=()=>x.createVertexArrayOES();gl.deleteVertexArray=v=>x.deleteVertexArrayOES(v);gl.bindVertexArray=v=>x.bindVertexArrayOES(v);return}
  let at=null,buf=null;const on=new Set,P=gl.vertexAttribPointer.bind(gl),E=gl.enableVertexAttribArray.bind(gl),B=gl.bindBuffer.bind(gl);
  gl.createVertexArray=()=>({a:new Map,e:null});gl.deleteVertexArray=v=>{if(v)v.a.clear()};
  gl.bindBuffer=(t,b)=>{if(t==gl.ARRAY_BUFFER)buf=b;else if(at)at.e=b;B(t,b)};
  gl.enableVertexAttribArray=l=>{on.add(l);E(l)};
  gl.vertexAttribPointer=(l,...r)=>{if(at)at.a.set(l,[buf,r]);P(l,...r)};
  gl.bindVertexArray=v=>{at=null;for(const l of on)if(!v||!v.a.has(l)){gl.disableVertexAttribArray(l);on.delete(l)}if(!v)return;for(const[l,[b,r]]of v.a){B(gl.ARRAY_BUFFER,b);buf=b;if(!on.has(l)){on.add(l);E(l)}P(l,...r)}B(gl.ELEMENT_ARRAY_BUFFER,v.e);at=v}}

 // Ruído pronto, que se repete sem emenda
 function ruido(gl){const T=256,d=new Uint8Array(T*T*4),R=rng(77),q=n=>Float32Array.from({length:n*n},R),s=f=>f*f*(3-2*f);for(let i=0;i<9;i++)R();
  const cam=(g,n,x,y)=>{const u=x*n/T,v=y*n/T,i=Math.floor(u),j=Math.floor(v),f=s(u-i),h=s(v-j),a=j*n,b=(j+1)%n*n,k=(i+1)%n;return(g[a+i]*(1-f)+g[a+k]*f)*(1-h)+(g[b+i]*(1-f)+g[b+k]*f)*h};
  const a=q(64),b=q(64),c1=q(64),c2=q(128),c3=q(256);for(let y=0,k=0;y<T;y++)for(let x=0;x<T;x++,k+=4){d[k]=cam(a,64,x,y)*255;d[k+1]=(cam(c1,64,x,y)*.5+cam(c2,128,x,y)*.25+cam(c3,256,x,y)*.125+.031)*255;d[k+3]=cam(b,64,x,y)*255}
  for(let i=0;i<300;i++)d[(R()*T*T|0)*4+2]=130+R()*125;
  const sobe=(un,f,d)=>{const t=gl.createTexture();gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,f,T,T,0,f,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
   for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
  sobe(gl.TEXTURE5,gl.RGBA,d);
  // as nuvens, já com todas as camadas somadas: uma leitura diz se há nuvem naquele ponto, e só onde há vem a segunda, do lado do sol, para a sombra dela
  // com poucas células o sorteio sai do meio e mudaria quanto do céu fica tapado: a média volta para 0,5
  const meio=g=>{const m=g.reduce((s,v)=>s+v,0)/g.length-.5;return g.map(v=>v-m)},e=new Uint8Array(T*T*2),n1=meio(q(16)),n2=meio(q(32)),n3=q(64),n4=q(128),m1=meio(q(48)),m2=q(96);for(let y=0,k=0;y<T;y++)for(let x=0;x<T;x++,k+=2){e[k]=(cam(n1,16,x,y)*.5+cam(n2,32,x,y)*.25+cam(n3,64,x,y)*.125+cam(n4,128,x,y)*.0625)*255;e[k+1]=(cam(m1,48,x,y)*.5+cam(m2,96,x,y)*.25+.094)*255}sobe(gl.TEXTURE4,gl.LUMINANCE_ALPHA,e)}

 // Espuma pronta, para as duas imagens. Cada canal guarda de 0 a 1 "em que ordem a espuma some ali": o ponto fica branco enquanto a cobertura passar de 1 menos o valor dele.
 // Como os valores são repartidos por igual, a cobertura pedida é a que sai, e ao longe ela mesma serve de média.
 // r: renda grande, g: renda miúda (furos de tamanhos bem diferentes, encostados uns nos outros), b: riscos no rumo do vento (y), a: manchas largas
 function renda(gl,un){const T=256,m=T-1,n=T*T,R=rng(91),H=Math.hypot;for(let i=0;i<9;i++)R();
  // ruído que se repete sem emenda, com células próprias em cada lado
  const g=(nx,ny)=>{const G=Float32Array.from({length:nx*ny},R),I=(k,q)=>{const i=new Int16Array(T),f=new Float32Array(T);for(let x=0;x<T;x++){const u=x*k/T;i[x]=u;const v=u-i[x];f[x]=v*v*(3-2*v)}return[i,f,k]},[a,p,ka]=I(nx),[b,q,kb]=I(ny),o=new Float32Array(n);for(let y=0,k=0;y<T;y++){const A=b[y]*nx,B=(b[y]+1)%kb*nx,h=q[y];for(let x=0;x<T;x++,k++){const i=a[x],j=(i+1)%ka,f=p[x];o[k]=(G[A+i]*(1-f)+G[A+j]*f)*(1-h)+(G[B+i]*(1-f)+G[B+j]*f)*h}}return o};
  // cada valor vira a sua posição na fila, de 0 a 255
  const ordem=v=>{let a=1e9,b=-1e9;for(const x of v){if(x<a)a=x;if(x>b)b=x}const c=new Uint32Array(4097),k=4095/(b-a);for(const x of v)c[((x-a)*k|0)+1]++;for(let i=1;i<4097;i++)c[i]+=c[i-1];return v.map(x=>c[(x-a)*k|0]*255/v.length)};
  const furos=(tam,ent,rui)=>{const D=[],a=new Float32Array(n).fill(99),b=new Float32Array(n).fill(99),F=new Float32Array(n),v=new Float32Array(n);
   for(const[r,k]of tam)for(let i=0;i<k;i++){const x=R()*T,y=R()*T,q=r*(.75+R()*.5);let ok=1;for(const d of D){const a=Math.abs(x-d[0]),b=Math.abs(y-d[1]),u=a>128?T-a:a,w=b>128?T-b:b,s=(q+d[2])*.93;if(u*u+w*w<s*s){ok=0;break}}if(ok)D.push([x,y,q])}
   for(const[X,Y,r]of D){const e=Math.ceil(r+18),x0=X|0,y0=Y|0;for(let j=-e;j<=e;j++){const y=y0+j,l=(y&m)*T,dy=y-Y;for(let i=-e;i<=e;i++){const x=x0+i,d=Math.sqrt((x-X)*(x-X)+dy*dy)-r,p=l+(x&m);if(d<a[p]){b[p]=a[p];a[p]=d}else if(d<b[p])b[p]=d}}}
   for(let i=0;i<n;i++)F[i]=Math.min(30,b[i]-a[i]);
   // a parede entre dois furos é onde as duas distâncias empatam. O ruído entorta e rasga
   const wx=g(12,12),wy=g(12,12),w2=g(40,40),w3=g(40,40),q0=g(9,9),q1=g(26,26),q2=g(80,80);
   for(let y=0,k=0;y<T;y++)for(let x=0;x<T;x++,k++){const X=x+((wx[k]-.5)*2+(w2[k]-.5)*.7)*ent,Y=y+((wy[k]-.5)*2+(w3[k]-.5)*.7)*ent,i=Math.floor(X),j=Math.floor(Y),f=X-i,h=Y-j,A=(j&m)*T,B=(j+1&m)*T,p=i&m,q=i+1&m;v[k]=-(F[A+p]*(1-f)+F[A+q]*f)*(1-h)-(F[B+p]*(1-f)+F[B+q]*f)*h+rui*(q0[k]*1.1+q1[k]*.8+q2[k]*.45)}return ordem(v)};
  const A=furos([[34,14],[22,40],[13,160],[7,700],[3.8,2200]],10,16),B=furos([[13,60],[8,400],[4.5,2500],[2.6,6000]],5,9);
  const s=new Float32Array(n),e=new Float32Array(n),w=g(3,4),w1=g(6,9),r1=g(9,3),r2=g(19,5),r3=g(40,9),r4=g(14,2),c1=g(5,3),c2=g(12,7),c3=g(30,17),c4=g(80,40),ri=v=>1-Math.abs(2*v-1);
  for(let y=0,k=0;y<T;y++)for(let x=0;x<T;x++,k++){const l=y*T,X=x+(w[k]-.5)*26+(w1[k]-.5)*9,i=Math.floor(X),f=X-i,le=(o,d)=>o[l+(i+d&m)]*(1-f)+o[l+(i+d+1&m)]*f,a=ri(le(r1,0)),b=ri(le(r2,31)),c=ri(le(r3,77)),d=le(r4,0),a2=a*a,b2=b*b;s[k]=a2*a2*a*.9*(.4+d)+b2*b2*.75*(1.3-d)+c*c*c*.35+c4[k]*.14+c2[k]*.16;e[k]=c1[k]*.5+c2[k]*.28+c3[k]*.15+c4[k]*.07}
    gl.activeTexture(un);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  // cada tamanho menor da textura é repartido de novo: só a média apagaria a espuma vista de longe
  for(let c=[A,B,ordem(s),ordem(e)],t=T,l=0;t;t>>=1,l++){const d=new Uint8Array(t*t*4);c.forEach((v,k)=>{const o=t>4&&l?ordem(v):v;for(let i=0;i<t*t;i++)d[i*4+k]=o[i]});gl.texImage2D(gl.TEXTURE_2D,l,gl.RGBA,t,t,0,gl.RGBA,gl.UNSIGNED_BYTE,d);
   if(t>1)c=c.map(v=>{const h=t>>1,o=new Float32Array(h*h);for(let y=0;y<h;y++)for(let x=0;x<h;x++){const p=(y*t+x)*2;o[y*h+x]=(v[p]+v[p+1]+v[p+t]+v[p+t+1])/4}return o})}
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,un==gl.TEXTURE6?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v)}

 // Mar: a CPU já tem a onda (a mesma que balança o casco), então ela mesma levanta a malha. A inclinação e a espuma vão numa textura pequena
 const NX=64,NY=88,PV=7;let V=null,V8=null,vb=null,va=null,cor=[],es=[1,1];const RR=[];for(let j=0;j<=NY;j++)RR.push(j?.35*Math.exp(j/NY*9.4):0);const F0=RR.map(r=>Math.exp(-r/1500)),F1=RR.map(r=>Math.exp(-r/170)),SN=new Float64Array(NX+1),CS=new Float64Array(NX+1),FIM=new Float64Array((NX+1)*3);let era=true;// era: a carta do raso está escrita na malha
 function malha(gl,prog){const I=new Uint16Array(NX*NY*6);let k=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;I[k++]=a;I[k++]=b;I[k++]=a+1;I[k++]=a+1;I[k++]=b;I[k++]=b+1}
  V=new Float32Array((NX+1)*(NY+1)*PV);V8=new Uint8ClampedArray(V.buffer);va=gl.createVertexArray();vb=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,V.byteLength,gl.DYNAMIC_DRAW);for(const[n,o]of[['a',0],['d',12],['e',24]]){const l=gl.getAttribLocation(prog.p,n);gl.enableVertexAttribArray(l);o<24?gl.vertexAttribPointer(l,3,gl.FLOAT,false,PV*4,o):gl.vertexAttribPointer(l,4,gl.UNSIGNED_BYTE,true,PV*4,o)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return I.length}
 function mar(gl,oc,U){const N=oc.N,m=N-1,[c0,c1]=oc.c,A=c0.tx,B=c1.tx,a0=N/c0.L,a1=N/c1.L,X=U.raiz[0],Z=U.raiz[1],ox=U.off[0],oz=U.off[1],am=oc.amp,la=oc.lam*am,raso=oc.raso,lo=oc.lo,ux=oc.ven[0],uz=oc.ven[1];
  for(let i=0;i<=NX;i++){const an=U.yaw+(i/NX*2-1)*U.hf;SN[i]=Math.sin(an);CS[i]=Math.cos(an)}
  for(let j=0,k=0;j<=NY;j++){const r=RR[j],f0=F0[j],f1=F1[j];for(let i=0;i<=NX;i++,k+=PV){const x=X+SN[i]*r,z=Z+CS[i]*r,b=k*4+24;let dx=0,dy=0,dz=0,al=1,gx=ox,gz=oz,av=0;
    // no raso a onda muda de altura e é lida mais adiante na malha, como em oc.agua
    // passado o fim da carta (oc.borda) a altura é a de sempre e o avanço só depende do rumo: vale o do primeiro anel de fora
    if(raso&&r>oc.borda+8&&j&&RR[j-1]>oc.borda+8){const l=i*3;gx+=ux*FIM[l];gz+=uz*FIM[l];av=FIM[l+1];V8[b]=V8[b+3]=100;V8[b+1]=FIM[l+2];V8[b+2]=0}
    else if(raso){oc.local(x,z);al=lo[0];gx+=ux*lo[1];gz+=uz*lo[1];av=lo[7];V8[b]=al*100;V8[b+1]=(lo[14]+1)*100;V8[b+2]=lo[13]*255;V8[b+3]=lo[6]*100;if(r>oc.borda+8){const l=i*3;FIM[l]=lo[1];FIM[l+1]=av;FIM[l+2]=(lo[14]+1)*100}}else if(era){V8[b]=V8[b+1]=V8[b+3]=100;V8[b+2]=0}
    if(r<1400){const f=f0,u=(x+gx)*a0,v=(z+gz)*a0,p=Math.floor(u),q=Math.floor(v),g=u-p,h=v-q,e=(q&m)*N,w=((q+1)&m)*N,p0=p&m,p1=(p+1)&m,a=(e+p0)*4,b=(e+p1)*4,cc=(w+p0)*4,d=(w+p1)*4,k0=(1-g)*(1-h)*f,k1=g*(1-h)*f,k2=(1-g)*h*f,k3=g*h*f;dx=A[a]*k0+A[b]*k1+A[cc]*k2+A[d]*k3;dy=A[a+1]*k0+A[b+1]*k1+A[cc+1]*k2+A[d+1]*k3;dz=A[a+2]*k0+A[b+2]*k1+A[cc+2]*k2+A[d+2]*k3}
    if(r<400){const f=f1,u=(x+gx)*a1,v=(z+gz)*a1,p=Math.floor(u),q=Math.floor(v),g=u-p,h=v-q,e=(q&m)*N,w=((q+1)&m)*N,p0=p&m,p1=(p+1)&m,a=(e+p0)*4,b=(e+p1)*4,cc=(w+p0)*4,d=(w+p1)*4,k0=(1-g)*(1-h)*f,k1=g*(1-h)*f,k2=(1-g)*h*f,k3=g*h*f;dx+=B[a]*k0+B[b]*k1+B[cc]*k2+B[d]*k3;dy+=B[a+1]*k0+B[b+1]*k1+B[cc+1]*k2+B[d+1]*k3;dz+=B[a+2]*k0+B[b+2]*k1+B[cc+2]*k2+B[d+2]*k3}
    V[k]=x;V[k+1]=z;V[k+2]=av;V[k+3]=dx*la*al;V[k+4]=dy*am*al;V[k+5]=dz*la*al}}era=raso;
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,V);
  for(let i=0;i<2;i++){const{sl,tx,ms}=oc.c[i];if(!cor[i]){cor[i]={d:new Uint8Array(N*N*4),t:gl.createTexture()};gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,cor[i].t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
   const d=cor[i].d;const M=ms>.02?ms:.02,e=127/M;es[i]=M*2;for(let q=0,o=0;q<N*N*4;q+=4,o+=2){d[q]=127.5+sl[o]*e;d[q+1]=127.5+sl[o+1]*e;d[q+2]=tx[q+3]*255;d[q+3]=255}
   gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,cor[i].t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,d)}
  return va}
 // cilindro da costa
 function costa(vao,prog){const n=64,d=[];for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i/n,b=(i+1)/n,c=j/4,e=(j+1)/4;d.push(a,c,b,c,a,e,a,e,b,c,b,e)}return{v:vao(prog,new Float32Array(d),[['a',2]],2),n:d.length/2}}
 // o que entra por fer e o que é pintado por cima já sai igual nas duas imagens. Só o que tem shader próprio precisa de linha aqui
 // >>> iscas
 // <<< iscas
 // programa novo: junte no objeto devolvido abaixo
 // >>> corrico
 // <<< corrico
 return{COMUM,ESC,PROJ,CEU_V,CEU_F,COSTA_V,COSTA_F,MAR_V,MAR_F,BARCO_V,BARCO_F,traduz,prepara,ruido,renda,malha,mar,costa,get es(){return es}}})();
