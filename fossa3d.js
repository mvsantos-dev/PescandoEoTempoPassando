// A imagem da Fossa das Marianas (FOSSA.V): água, cabine, painel, neve, farol, chão, parede, casco do navio e cabo. Desenha no contexto do jogo (FP.ctx), nas duas imagens, com um texto só de shader (GLSL do WebGL 1). O plano é docs/fossa-das-marianas.md, seção 6.
//   V.fatia(ms)    monta o que falta, uma peça por vez, e devolve V.pronto (0 a 1). V.solta() apaga tudo da placa. V.esquece() só larga: é para quando a placa se perdeu
//   V.desenha(d,olhar,painel)   olhar {y,p} em radianos a partir da frente do barco, {pes:0 a 1}, quanto a vista já se inclinou para a janela de baixo, e {ve:0 a 1}, quanto a alavanca já desceu; painel {luz:0 a 1}. Desenha no canvas da placa; quem copia para a tela é fossa-tela.js
//   V.malha(F,I,entradas,prog)  {v,vb,ib,n}: números de 32 bits e índice de 16. Sem entradas vale a do programa solido: p 3, n 3, c 4, e o quarto da cor é brilho próprio
//   V.prog   os programas prontos, para FP.ctx.set. V.kit   contas e formas que os bichos também usam, e dois pedaços de shader: GL.sai (começa com a precisão) e GL.agua
// Eixos do mundo lá fora: x direita, y cima, z para onde o barco apontava ao chegar. O barco fica em (0,0,0), e o mundo passa por ele. Nada passa de 140 m. Os olhos ficam OLHO metros acima do chão em que ele pousa.
// Texturas só na unidade 7. Nenhum uniform leva o mesmo nome no vértice e no ponto: o do vértice começa com v_.
// O que faz sentir a queda é o que passa perto do vidro: a neve e o cabo andam com d.neve (a velocidade de verdade, nunca a do relógio), a parede com d.z. Falta placa? FP.nivel corta a poeira de longe (3) e depois a lama (4), nunca a neve perto do vidro nem o cabo.
(()=>{if(typeof FOSSA=='undefined')return;
 const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,mi3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),OLHO=1.2,FK=8,CINZA=[1,0,0,0,1,0,0,0,1],PI=Math.PI,T2=PI*2;
 // colunas: direita, cima e frente, como no jogo
 const giro=(y,p,r)=>{const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r||0),sr=Math.sin(r||0),d=[cy,0,-sy],c=[-sy*sp,cp,-cy*sp],f=[sy*cp,sp,cy*cp];return[...d.map((v,i)=>v*cr+c[i]*sr),...c.map((v,i)=>v*cr-d[i]*sr),...f]};
 const vezes=(A,B)=>{const o=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++)o[j*3+i]=A[i]*B[j*3]+A[3+i]*B[j*3+1]+A[6+i]*B[j*3+2];return o},roda=(A,v)=>[0,1,2].map(i=>A[i]*v[0]+A[3+i]*v[1]+A[6+i]*v[2]);
 let se=7;const ac=()=>(se=(se*16807)%2147483647)/2147483647;
 const G2=Array.from({length:4096},ac),vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(0,1,x-i),v=sm(0,1,y-j),q=(a,b)=>G2[((b&63)<<6)+(a&63)];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)},fb=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1)*.3+vn(x*4.3,y*4.3+9)*.15;

 // ---------- Shaders ----------
 // sai: poucas cores, com os degraus na raiz do brilho. No escuro os degraus iguais do jogo viram xadrez. lz: a sala clara. Levanta o que é escuro e deixa o preto no preto e o branco no branco (ajuste do jogo)
 const PIX=`precision mediump float;uniform float lz;
float b2(vec2 a){a=mod(floor(a),4.);return fract(a.x*.5+a.y*a.y*.75);}float by(vec2 p){return b2(p*.5)*.25+b2(p);}
vec3 sai(vec3 c){c=sqrt(clamp(c,0.,1.));c+=lz*c*(1.-c);c=floor(c*40.+by(gl_FragCoord.xy)*.94)*.025;return c*c;}`;
 const VER=`precision highp float;uniform mat3 C;uniform vec3 cp;uniform float ft,asp;
vec4 proj(vec3 w){vec3 v=(w-cp)*C;const float n=.05,f=160.;return vec4(v.x/(ft*asp),v.y/ft,(v.z*(f+n)-2.*f*n)/(f-n),v.z);}`;
 // agua: a cor da água em cada direção (wt em cima, wh no horizonte, wb embaixo; nad: quanto sobra de wb reto para baixo, onde o poço é mais preto). luz: o farol num ponto, com o que sobra depois do caminho todo. K: perda por metro, ajuste do jogo (a de verdade dá lama ciano)
 const AGUA=`uniform vec3 wt,wh,wb;uniform float nad;vec3 agua(vec3 d){float u=max(d.y,0.);return mix(wb*mix(nad,1.,smoothstep(-1.,-.5,d.y)),wh,smoothstep(-.6,.14,d.y))+(wt-wh)*(u*u*.7+u*.3);}`;
 const LUZ=`uniform vec3 fa[2],fd[2];uniform float fk,fe;uniform vec2 fz;const vec3 K=vec3(.13,.05,.03);
float facho(vec3 p,int i,out float d){vec3 q=p-(i==0?fa[0]:fa[1]);d=length(q);return smoothstep(fz.x,fz.y,dot(q,i==0?fd[0]:fd[1])/max(d,.01))*(i==0?fe:1.)/(1.+d*d*.05);}
vec3 luz(vec3 p,vec3 n,float de){vec3 s=vec3(0.);for(int i=0;i<2;i++){float d,e=facho(p,i,d);vec3 l=normalize((i==0?fa[0]:fa[1])-p);s+=e*max(dot(n,l)*.88+.12,0.)*exp(-K*(d+de)-.035*(d+de));}s*=fk;return s/(1.+s*.55);}`;
 const T={
  agua:[VER+AGUA+`attribute vec2 a;varying vec3 f;void main(){vec3 d=normalize(C*vec3(a.x*ft*asp,a.y*ft,1.));f=agua(d);gl_Position=vec4(a,.99999,1.);}`,PIX+`varying vec3 f;void main(){gl_FragColor=vec4(sai(f),1.);}`],
  // a superfície. De baixo: dentro da janela de Snell entra o céu; fora dela a água espelha o fundo. De cima: mar fundo, o céu onde o olhar raspa, e o sol em cacos. on: quanto a água andou, tempo, altura. nk: perda por metro até o horizonte
  tona:[VER+AGUA+`attribute vec2 a;uniform vec4 on;uniform float nk;varying vec4 uv;varying vec3 v,fo;varying vec2 k;
void main(){vec2 p=a;float r=length(p);vec2 q=p+on.xy;float h=.34*sin(q.x*.42+q.y*.21+on.z*1.1)+.2*sin(q.x*-.33+q.y*.7+on.z*1.5)+.11*sin(q.x*1.3+q.y*.9-on.z*2.1);h*=exp(-r*.012);
 vec3 w=vec3(p.x,on.w+h,p.y);gl_Position=proj(w);v=w-cp;float d=length(v);v/=d;k=vec2(exp(-d*nk),exp(-r*.02));fo=agua(v);uv=vec4(q*.045+on.z*vec2(.011,.007),q*.021-on.z*vec2(.004,.009));}`,
   PIX+`uniform sampler2D ru;uniform vec3 ceu,sol,ver,sv;uniform vec2 sd;varying vec4 uv;varying vec3 v,fo;varying vec2 k;
void main(){vec4 a=texture2D(ru,uv.xy),b=texture2D(ru,uv.zw),h=texture2D(ru,uv.xy*3.3);vec2 s=(a.ra-.5)*.3+(b.ra-.5)*.26+(h.ra-.5)*.16;vec3 d=normalize(v);
 if(d.y<0.){vec3 r=normalize(vec3(d.x+s.x*1.3,-d.y+.05,d.z+s.y*1.3));float c=1.-clamp(s.x*d.x+s.y*d.z-d.y,0.,1.);c*=c;float fr=.03+.8*c*c;
  vec3 m=mix(ver*(.7+.7*a.g),ceu,fr)+sol*(pow(max(dot(r,sv),0.),90.)*2.2+pow(max(dot(r,sv),0.),9.)*.22)+.3*smoothstep(.62,.95,a.g*.5+b.g*.3+h.g*.45)*k.y;gl_FragColor=vec4(sai(mix(fo,m,k.x)),1.);return;}
 s=(s*.8+(h.bg-.5)*.3+(b.bg-.5)*.16)*(.12+.6*k.y);float c=(d.y-dot(s,d.xz))*.97,sn=1.-c*c,t=1.-1.777*sn,j=smoothstep(.0,.1,t),w=abs(a.g*.8+b.g*.7+h.g*.45-1.),fio=1.-smoothstep(.0,.15,w);
 vec2 e=d.xz*1.333+s*.55-sd;float so=dot(e,e);vec3 fora=ceu*(.62+.3*j+.36*fio*k.y)+sol*(exp(-so*26.)*1.5+exp(-so*4.)*.42);
 vec3 dentro=fo*(.44+.5*b.g)+ceu*(.05+.25*fio*fio*k.y)*smoothstep(-.8,.02,t);gl_FragColor=vec4(sai(mix(fo,mix(dentro,fora,j),k.x)),1.);}`],
  // tudo que é sólido lá fora. v_cla: na sala clara, um contorno mais claro nos bichos e nos fios escuros, que sem ele somem no reflexo da tela (ajuste do jogo). R e P: giro e lugar. amb: luz de cima. nado: balanço do corpo ao longo de z (força, fase, ondas por metro, z de onde começa a mexer). nev: perda por metro. smb: quanto da água tapa. gr: dois tamanhos do grão e a força do relevo. con: contraste do grão. bri: força do brilho próprio. v_gor: metros a mais de grossura, para arame que ficaria mais fino que um ponto da imagem. par: 1 chão de lama, 2 parede de pedra com lama nas prateleiras (com a textura delas), 0 o resto
  solido:[VER+AGUA+LUZ+`attribute vec3 p,n;attribute vec4 c;uniform mat3 R;uniform vec3 P,amb;uniform vec4 nado,v_gr;uniform float nev,smb,v_par,bri,v_gor,v_cla;varying vec3 base,L,f;varying vec4 uv;varying vec2 nv;
void main(){vec3 q=p,N=n;float m=max(0.,nado.w-p.z);q.y+=m*m*nado.x*sin(nado.y-m*nado.z);
 vec3 w=R*(q+n*v_gor)+P;N=normalize(R*N);vec3 e=w-cp;float de=length(e);vec3 d=e/max(de,.01);
 L=amb*(.85+.5*N.y-.3*N.y*N.y)+luz(w,N,de)+c.w*bri;f=agua(d)*smb;base=c.rgb;if(v_cla>0.){float q=1.-abs(dot(N,d));L+=v_cla*q*q*vec3(.5,.62,.66);base+=v_cla*(.05+.2*q*q);}
 vec2 g=v_par>1.5?vec2(p.x+p.z*.4,p.y-p.z*.6):v_par>.5?p.xz+p.y*vec2(.35,1.):vec2(p.x+p.z*.6,p.y*1.1+p.z*.8);uv=vec4(g*v_gr.x,g*v_gr.y+.37);nv=vec2(exp(-de*nev),v_par>1.5?1.-smoothstep(.5,.85,abs(n.y)):0.);gl_Position=proj(w);}`,
   PIX+`uniform sampler2D ru;uniform vec4 gr;uniform float con,par;varying vec3 base,L,f;varying vec4 uv;varying vec2 nv;
void main(){vec4 a=texture2D(ru,uv.xy),b=texture2D(ru,uv.zw);float k;
 if(par<.5)k=mix(.97,.72+.3*a.g+.2*b.g,con)+(a.b+b.b-1.)*gr.z*.3;
 else k=mix((.74+.5*b.a)*(.5+a.r),(.35+.9*b.b)*(.12+1.1*a.g+.75*b.g),nv.y);
 gl_FragColor=vec4(sai(mix(f,base*L*max(k,.1),nv.x)),1.);}`],
  // neve, faíscas, bolhas e pó. Floco não é estrela: a um metro e meio ele tem contorno de trapo, com furo e fiapo (ha.x sorteia o desenho, ha.y diz o foco); colado no vidro é um borrão grande e fraco; longe, um pontinho apagado. s.w negativo é a ponta de baixo de um risco: ras metros abaixo do floco, apagada (é a neve que corre) cx: a caixa que repete. ct: o meio dela e até onde se vê. an: quanto ela andou, de 0 a 1 em cada eixo. tp: tempo, tamanho, força do farol, e quanto o grão foge de quem olha. viv: [vezes por segundo, duração em s] de quem acende, ou 0. per: de quanto a quanto o grão colado no olho some. amb: luz de fora, ou a luz do próprio bicho. jun: a sobra do farol em quem está colado no vidro
  pontos:[VER+LUZ+`attribute vec4 s;uniform vec3 cx,an,amb;uniform vec4 ct,tp;uniform vec2 viv,per;uniform float ras,jun;varying vec3 f;varying vec2 ha;
void main(){vec3 w=(fract(s.xyz+an)-.5)*cx+ct.xyz;float sw=abs(s.w);w.xz+=.006*cx.x*sin(vec2(sw,s.x)*40.+tp.x*.7854);w.xz+=w.xz/max(length(w.xz),.1)*tp.w*exp(-length(w)*.35);float de=length(w-cp),sz=.3+sw*sw*1.1+2.6*smoothstep(.86,1.,sw);vec3 l=vec3(jun*exp(-de*2.4));for(int i=0;i<2;i++){float d,g=facho(w,i,d);l+=g*exp(-K*(d+de)-.05*(d+de));}
 float px=tp.y*.0062*sz/max(de,.25),k=(min(px*px,1.)*.78+.22)*min(1.,2.4/px),v=1.;ha=vec2(ras!=0.||px<.85?0.:tp.z<.001?1.2:.06+.9*fract(sw*17.+s.z*5.),smoothstep(.45,1.1,de));if(s.w<0.){w.y-=ras;k=0.;}if(viv.x>0.){float y=fract(tp.x*viv.x+s.w*7.3+s.x*13.1)/(viv.x*viv.y);v=y<1.?sin(y*3.1416):0.;ha.x=2.;gl_PointSize=clamp(px,2.,15.);k=1.;}else gl_PointSize=clamp(px*mix(2.6,1.9,ha.y),1.,tp.y*.04);
 f=(l*fk*tp.z*k*vec3(.58,.58,.5)*sz*mix(.5,1.,ha.y)+amb*k*.5*v)*smoothstep(per.x,per.y,de)*exp(-de*.05)*(1.-smoothstep(ct.w*.76,ct.w,de));if(ha.x<1.5)f=f/(1.+f*.7);gl_Position=proj(w);if(f.b<.006&&abs(ras)<.001)gl_Position=vec4(2.,2.,2.,1.);}`,PIX+`uniform sampler2D ru;varying vec3 f;varying vec2 ha;void main(){vec3 c=f;vec2 q=gl_PointCoord-.5;if(ha.x>1.5){float r=dot(q,q)*4.;c*=max(0.,1.-r)*.35+step(r,.13);}
 else if(ha.x>1.){float r=dot(q,q)*4.;c*=step(r,1.)*(.3+.5*smoothstep(.3,.9,r)+1.1*step(length(q+vec2(.12,.16)),.14));}
 else if(ha.x>.02){float a=texture2D(ru,q*.17+ha.x*vec2(17.,29.)).g,b=ha.x*6.28;q=vec2(q.x*cos(b)+q.y*sin(b),(q.y*cos(b)-q.x*sin(b))*(1.+1.5*fract(ha.x*9.)));float r=dot(q,q)*4.;c*=mix(max(0.,1.-r)*(.4+a)*.8,smoothstep(.1,.42,a*1.15-r*.75)*1.25,ha.y);}gl_FragColor=vec4(sai(c),0.);}`],
  // neve que passa depressa: cada floco é uma mancha macia, da grossura dele, esticada no rumo da queda. Com traços de um ponto de largura, todos saíam iguais. s: como em pontos. q: canto da mancha. ras: metros que ela se estica. tp: tempo, meia grossura mínima na tela, força do farol
  rastro:[VER+LUZ+`attribute vec4 s;attribute vec2 q;uniform vec3 cx,an,amb;uniform vec4 ct,tp;uniform vec2 per;uniform float ras,jun;varying vec3 f;varying vec2 k;
void main(){vec3 w=(fract(s.xyz+an)-.5)*cx+ct.xyz,h=vec3(0.,ras*.5,0.),a=(w+h-cp)*C,b=(w-h-cp)*C;float de=length(w-cp),r=(.003+.006*s.w*s.w+.03*smoothstep(.88,1.,s.w))*1.7;k=q;f=vec3(0.);
 if(min(a.z,b.z)<.1){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 l=vec3(jun*exp(-de*2.4));for(int i=0;i<2;i++){float d,g=facho(w,i,d);l+=g*exp(-K*(d+de)-.05*(d+de));}
 vec2 A=a.xy/a.z,B=b.xy/b.z,D=A-B;float le=length(D),R=max(r/de,tp.y),fi=min(1.,r/de/tp.y);D=le>.0001?D/le:vec2(0.,1.);
 vec2 p=mix(B,A,q.y*.5+.5)+D*R*q.y+vec2(-D.y,D.x)*R*q.x;vec4 c=proj(w);gl_Position=vec4(p/vec2(ft*asp,ft)*c.w,c.zw);
 f=(l*fk*tp.z*vec3(.58,.58,.5)*mix(1.,.3,smoothstep(.8,1.,s.w))+amb)*(.15+.85*fi)*(.2+.8*pow(2.*R/(2.*R+le),.7))*smoothstep(per.x,per.y,de)*(.35+.65*smoothstep(.9,2.4,de))*exp(-de*.05)*(1.-smoothstep(ct.w*.76,ct.w,de));f=f/(1.+f*.7);}`,
   PIX+`varying vec3 f;varying vec2 k;void main(){vec2 a=1.-k*k;gl_FragColor=vec4(sai(f*a.x*a.x*a.y*mix(1.,a.y,.5)),0.);}`],
  // o que é só luz: os raios de sol
  feixe:[VER+`attribute vec3 p;attribute vec4 c;attribute vec2 u;uniform vec4 des;varying vec4 k;varying vec4 uv;void main(){k=c;uv=vec4(u*des.xy+des.zw,u.yx*des.yx*.43-des.zw*1.7);gl_Position=proj(p);}`,PIX+`uniform sampler2D ru;varying vec4 k;varying vec4 uv;void main(){gl_FragColor=vec4(sai(k.rgb*k.a*(.55+.9*texture2D(ru,uv.xy).r)),0.);}`],
  // a água que o farol acende: dois cones que nascem nos cantos de cima, um mais fraco, se encontram longe e morrem no preto em poucos metros. Nada de mancha: entre eles, e fora deles, o preto é liso. É a soma do que volta para o olho ao longo do olhar, vértice por vértice. v_tu: quanta poeira há na água, e uma camada mais leitosa: quanto, a altura dela em relação aos olhos e a grossura. v_ca: a luz de fora que a camada devolve. Ela fica a 1,7 m: o que está mais perto do que isso a tapa, e aparece como uma massa preta
  bruma:[VER+LUZ+`attribute vec2 a;uniform vec4 v_tu;uniform vec3 v_ca;varying vec3 f;varying vec4 g;varying vec2 w;
vec3 volta(vec3 p,float t){vec3 s=vec3(0.);for(int i=0;i<2;i++){float d,e=facho(p,i,d);s+=e*(1.+d*d*.05)/(.9+d*d*.3)*exp(-K*(t+d)*1.5-.1*(t+d));}return s;}
void main(){vec3 d=normalize(C*vec3(a.x*ft*asp,a.y*ft,1.)),s=vec3(0.);float t=.35,y=v_tu.z/v_tu.w,de=exp(-y*y);for(int j=0;j<13;j++){s+=volta(d*t,t)*t*.262;t*=1.3;}
 s*=(v_tu.x+v_tu.y*de*.35)*fk*.085;f=s/(1.+s*2.);
 float c=abs(d.y)<.06?.06:d.y;if(d.y<0.&&c>0.)c=-.06;float q=clamp(v_tu.z/c,.4,40.),la=v_tu.y*min(v_tu.w*1.77/abs(c),5.)*smoothstep(-.7,.7,v_tu.z*sign(c)/v_tu.w)*(1.-.6*de);
 vec3 o=(volta(d*q,q)*fk*.05+v_ca*exp(-q*.05))*la;g=vec4(o/(1.+o*2.6),.7-.7*smoothstep(5.,14.,q));w=d.xz*q*.11;gl_Position=vec4(a,.9418,1.);}`,PIX+`uniform sampler2D ru;varying vec3 f;varying vec4 g;varying vec2 w;
void main(){gl_FragColor=vec4(sai(f+g.rgb*(1.+(texture2D(ru,w).g-.5)*g.a)),0.);}`],
  lama:0,
  // cabine, nos eixos do barco. m: dois números e que peça é. 1 parede pintada, 2 ferro, 3 liso, 4 luzinha, 5 console, 6 beirada do acrílico, 7 a porca e as meias, que balançam (o primeiro número diz quanto cada ponto anda com mv), 8 a alavanca (idem, com alv), 9 o barbante esticado (idem, com bar). v_fio acerta a grossura dele para um número inteiro de pontos da imagem: mais fino que um, ele aparecia aos pedaços. Somado 10 é a parte de baixo, a dos pés: outra janela a ilumina, e v_cla diz quanto da luz de fora chega ali
  cabine:[VER+`attribute vec3 p,n,c,m;uniform vec3 fora,pai,cima,mv,jan;uniform float alv,bar,v_fio,v_cla;varying vec3 base,L;varying vec3 uv;
void main(){vec3 w=p;float pe=step(9.5,m.z),e=m.z-10.*pe;if(e>8.5)w.y+=sign(n.y)*v_fio-bar*m.x;else if(e>7.5)w+=vec3(0.,-.07,-.004)*alv*m.x;else if(e>6.5)w+=mv*m.x;vec3 q=w-vec3(0.,-.1,.16);float d=dot(q,q);vec3 l=mix(jan,vec3(0.,-.62,.37),pe)-w;
 L=fora*mix(1.,v_cla,pe)*(.2+.8*max(dot(n,normalize(l)),0.))/(1.+dot(l,l)*6.)+pai*(.4+.6*max(dot(n,normalize(-q)),0.))/(1.+d*8.)+cima*mix(1.,v_cla,pe)*(.3+.7*max(n.y*.8-n.z*.35,0.));base=c;uv=vec3(m.xy,e);gl_Position=proj(w);}`,
   PIX+`uniform sampler2D ru;uniform vec3 fo2;uniform float pn;varying vec3 base,L;varying vec3 uv;
void main(){vec3 c=base*L;float m=uv.z;if(m<1.5){vec4 a=texture2D(ru,uv.xy),b=texture2D(ru,uv.xy*vec2(2.7,.9)+.3);float g=b.g*.45+a.a*.35+b.b*.3;c*=.84+.2*a.g+.1*b.g;c=mix(c,L*vec3(.36,.2,.1)*(.7+.6*a.g),smoothstep(.735,.8,g)*.85);c*=1.-.14*smoothstep(.62,.73,g);}
 else if(m<2.5){vec4 a=texture2D(ru,uv.xy);c*=.86+.22*a.g+(a.b-.5)*.22;}
 else if(m<3.5);else if(m<4.5)c=base*pn;else if(m<5.5)c*=.8+.4*texture2D(ru,uv.xy).g;
 else if(m<6.5){float l=dot(fo2,vec3(.333));c=base*mix(fo2,vec3(l),.35)*(.42+.36*texture2D(ru,uv.xy).g);}gl_FragColor=vec4(sai(c),1.);}`],
  // painel e bilhete: dois retângulos colados no console (pl: quanto os olhos saíram do lugar, e a distância do plano). De frente, um ponto da textura por pixel da imagem; virou a cabeça, eles viram junto com a cabine. ret e re2: centro e metade do tamanho, de -1 a 1. vir maior que 1 deixa sobrar uma moldura da cor bor. kp: força de cada um, e se é pintado (1) ou somado (0, o reflexo no vidro). O painel ocupa as 32 primeiras linhas da textura, e o bilhete vem embaixo
  painel:[`precision highp float;attribute vec2 a;uniform vec4 ret,re2,pl;uniform vec2 vir;uniform mat3 C;uniform float ft,asp;varying vec3 u;void main(){float q=step(5.,a.x);vec2 b=a-vec2(10.*q,0.);vec4 r=q>.5?re2:ret;u=vec3(q<.5?.5+.5*b*vec2(vir.x,-vir.y):.5+.5*b*vec2(1.,-1.),q);b=r.xy+b*r.zw;vec3 v=(vec3(b.x*ft*asp,b.y*ft,1.)*pl.w-pl.xyz)*C;gl_Position=vec4(v.x/(ft*asp),v.y/ft,-.99*v.z,v.z);}`,PIX+`uniform sampler2D tl;uniform vec3 kp,bor;varying vec3 u;void main(){vec2 p=u.z<.5?clamp(u.xy,0.,.999)*vec2(1.,.4444):u.xy*vec2(.2917,.5556)+vec2(0.,.4444);vec3 c=texture2D(tl,p).rgb*(u.z<.5?kp.x:kp.y);vec2 e=abs(u.xy-.5);if(u.z<.5&&max(e.x,e.y)>.5)c=bor*(u.y<0.?1.6:u.y>1.?.5:1.);gl_FragColor=vec4(kp.z>.5?c+.01*kp.x:sai(c),1.);}`],
  // o acrílico: umidade na beirada, gotas que escorrem (pin: quanto, o risco da mão que limpou, e o sopro de agora), o bafo de quem olha, que no frio custa a sair (baf: a cor que o painel lhe dá, e quanto) e, ao entrar na água, a espuma colada do lado de fora (esp: força, altura da linha d'água de -1 a 1, quanto as bolhas subiram)
  vidro:[VER+`attribute vec2 a;uniform vec3 vm,vu;varying vec2 q;void main(){q=a;gl_Position=proj(vm+vec3(a.x*length(vu),0.,0.)+vu*a.y);}`,
   PIX+`uniform sampler2D ru;uniform vec3 fora2,esp,pin;uniform vec4 baf,tur;uniform float gt;varying vec2 q;void main(){float r=dot(q,q),g=texture2D(ru,q*1.4).g,al=0.;vec3 c=(fora2*.16+.005)*smoothstep(.72,1.05,r+(g-.5)*.22)*g;
 if(baf.w>.01){float b=texture2D(ru,q*.19+.37).r,h=length(q*vec2(.8,1.)-vec2(.05,-.72)),n=baf.w*(smoothstep(.55,1.15,r+(b-.5)*.3)*.4+pin.z*.62*(1.-smoothstep(.08,.64,h+(b-.5)*.42)));c+=(baf.rgb+fora2*.35)*n*(.85+.3*b);al=n*.5;}
 if(pin.x>.01){float co=floor(q.x*6.);vec4 a=texture2D(ru,vec2(co*.137+.06,.31));vec2 p=vec2(fract(q.x*6.),q.y*3.+gt*(.3+a.r)*step(.45,a.a));float li=floor(p.y);a=texture2D(ru,vec2(co*.137+.06,li*.191+.1));p=vec2(p.x-.5,fract(p.y)-.5)-(a.ra-.5)*.6;p.y*=2.-.7*step(0.,p.y);float s=dot(p,p),R=.012+.03*a.g,k=step(s,R)*step(1.02-pin.x*.6,fract(a.a*7.3+a.r*3.1));
  c+=k*(fora2*(.1+.38*smoothstep(-.02,.14,-p.y))+(fora2*.5+.03)*step(length(p-vec2(-.05,.07)),.028));al=max(al,k*.3);}
 if(pin.y>.01){float a=length(q-vec2(.9,-1.1)),b=smoothstep(.86,.9,a)*(1.-smoothstep(1.24,1.3,a))*(1.-smoothstep(.1,.6,q.x))*smoothstep(-.98,-.5,q.y);c+=pin.y*(fora2*.16+.004)*b*smoothstep(.35,.75,texture2D(ru,vec2(a*.8,q.x*.3)).g);}
 if(esp.x>.01&&esp.z<0.){float b=texture2D(ru,vec2(q.x*1.9,q.y*.42-esp.z*2.)).g*.62+texture2D(ru,vec2(q.x*4.3+.3,q.y*.8-esp.z*3.)).a*.38,a=smoothstep(.92-.75*esp.x,1.12-.6*esp.x,b)*min(1.,esp.x*1.6)*.88;c=mix(c,(fora2*.5+vec3(.3,.38,.38))*(.5+.6*b),a);al=max(al,a);}
 else if(esp.x>.01){float l=q.y-esp.y-(g-.5)*.16,b=texture2D(ru,vec2(q.x*.9+.06*sin(q.y*5.),q.y*.5-esp.z*2.)).g*.55+texture2D(ru,vec2(q.x*3.1+.3,q.y*1.9-esp.z*5.)).g*.45,a=step(l,0.)*smoothstep(.86-.5*esp.x,1.12-.5*esp.x,b+.4*smoothstep(-.3,0.,l))*min(1.,esp.x*2.)*.93;c=mix(c,(fora2*.35+vec3(.38,.5,.5))*(.5+.75*b),a);al=max(al,a);}
 if(tur.w>.01){float m=texture2D(ru,q*.55+vec2(esp.z,esp.z)).r*.6+texture2D(ru,q*1.7-vec2(esp.z,0.)).g*.4,a=clamp(tur.w*1.55-(1.-m)*.75,0.,.97);c=mix(c,tur.rgb*(.55+.75*m),a);al=max(al,a);}
 gl_FragColor=vec4(sai(c),al);}`]};
 // lama: dois desenhos andando para lados opostos, a nuvem enrola em vez de só passar. Ela tapa o que há atrás
 T.lama=[T.feixe[0],PIX+`uniform sampler2D ru;varying vec4 k;varying vec4 uv;void main(){vec4 m=texture2D(ru,uv.xy);float a=k.a*smoothstep(.34-.2*k.a,.85,m.g*.6+texture2D(ru,uv.zw).r*.4);gl_FragColor=vec4(sai(k.rgb*a),a*.9);}`];

 // ---------- Placa ----------
 let gl=null,P={},M={},tR=null,tP=null,tM=null,fila=null,total=1,ult=null,vq=0;const V={pronto:0,prog:P,lz:0};let lzA=null;
 const SOL=[['p',3],['n',3],['c',4]],VEU=[['p',3],['c',4],['u',2]],CAB=[['p',3],['n',3],['c',3],['m',3]],A2=[['a',2]];
 function malha(F,I,en=SOL,pr='solido',solto){F=F instanceof Float32Array?F:new Float32Array(F);if(I&&!(I instanceof Uint16Array))I=new Uint16Array(I);const p=typeof pr=='string'?P[pr]:pr,v=gl.createVertexArray(),vb=gl.createBuffer(),ib=I?gl.createBuffer():null,st=en.reduce((a,l)=>a+l[1],0)*4;
  gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,F,solto?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);let o=0;for(const[n,s]of en){const l=gl.getAttribLocation(p.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,st,o)}o+=s*4}
  if(ib){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{v,vb,ib,n:I?I.length:F.length*4/st,by:F.byteLength+(I?I.byteLength:0)}}
 const apaga=m=>{if(!m)return;gl.deleteBuffer(m.vb);if(m.ib)gl.deleteBuffer(m.ib);gl.deleteVertexArray(m.v)};
 const traca=(m,modo)=>{gl.bindVertexArray(m.v);if(m.ib)gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,(m.de||0)*2);else gl.drawArrays(modo===undefined?gl.TRIANGLES:modo,0,m.usa||m.n);V.chamadas++;if(modo===undefined)V.tri+=(m.usa||m.n)/3};
 const usaT=t=>gl.bindTexture(gl.TEXTURE_2D,t);
 const textura=(w,h,d,f,mi)=>{const t=gl.createTexture(),q=d&&d.getContext;gl.activeTexture(gl.TEXTURE7);usaT(t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);if(q)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);if(mi)gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mi?gl.LINEAR_MIPMAP_NEAREST:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);if(!mi)for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t};

 // ---------- Texturas ----------
 const NT=128,mo=(a,n)=>((a%n)+n)%n,rede=n=>Array.from({length:n*n},ac),le=(n,G,x,y,m=n)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(0,1,x-i),v=sm(0,1,y-j),q=(a,b)=>G[mo(b,m)*n+mo(a,n)];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)};
 const pinta4=f=>{const o=new Uint8Array(NT*NT*4);for(let y=0;y<NT;y++)for(let x=0;x<NT;x++){const r=f(x,y),k=(y*NT+x)*4;for(let i=0;i<4;i++)o[k+i]=255*Math.min(1,Math.max(0,r[i]))}return o};
 // ruído comum: r e a, duas nuvens largas; g, o grão; b, o mesmo grão com luz de um lado
 function ruido(){const L=[16,32,64].map(rede),Mi=rede(16),F=new Float32Array(NT*NT);for(let y=0;y<NT;y++)for(let x=0;x<NT;x++)F[y*NT+x]=le(16,L[0],x/8,y/8)*.5+le(32,L[1],x/4,y/4)*.3+le(64,L[2],x/2,y/2)*.2;
  return pinta4((x,y)=>[le(16,L[0],x/8,y/8),sm(.2,.8,F[y*NT+x]),.5+(F[mo(y+1,NT)*NT+x]-F[mo(y-1,NT)*NT+mo(x+1,NT)])*1.6,le(16,Mi,x/8,y/8)])}
 // chão e pedra, um quadro que repete. r: lama com montinhos e furos, já com luz de lado. a: manchas dela. g: pedra em camadas quebradas, com luz de cima. b: a cor da pedra, com as rachaduras
 function terra(){const L=[8,16,32,64].map(rede),H=new Float32Array(NT*NT),Q=new Float32Array(NT*NT),ra=new Float32Array(NT*NT),W=[];for(let i=0;i<26;i++)W.push([ac()*NT,ac()*NT,i<7?4+ac()*5:1.1+ac()*1.3,i<7?.5+ac()*.5:-1.5-ac()]);
  for(let y=0;y<NT;y++)for(let x=0;x<NT;x++){const k=y*NT+x,g=(n,i,sx,sy)=>le(n,L[i],x*n/NT*sx,y*n/NT*sy);let h=g(16,1,1,1)*.5+g(32,2,1,1)*.45+g(64,3,1,1)*.3;
   for(const[a,b,r,f]of W){let dx=Math.abs(x-a),dy=Math.abs(y-b);dx=Math.min(dx,NT-dx);dy=Math.min(dy,NT-dy);const q=(dx*dx+dy*dy)/(r*r);if(q<9)h+=f*Math.exp(-q)*.55}H[k]=h;
   // pedra: degraus deitados, entortados e quebrados, mais o grão
   const e=y/NT*7+(g(8,0,1,1)-.5)*1.7+(g(32,2,1,1)-.5)*.5,fe=e-Math.floor(e),c1=1-Math.abs(2*g(16,1,1,.5)-1),c2=1-Math.abs(2*g(8,0,2,1)-1),c=Math.max(sm(.93,.99,c1),sm(.94,.99,c2)*.8);ra[k]=c;Q[k]=(1-fe)*.55+sm(.9,1,fe)*.3+g(32,2,1,1)*.5+g(64,3,1,1)*.35-c*.32}
  return pinta4((x,y)=>{const k=y*NT+x,i=(a,b)=>mo(b,NT)*NT+mo(a,NT),d=H[i(x+1,y-1)]-H[i(x-1,y+1)],e=Q[i(x,y+1)]-Q[i(x,y-1)];return[.5+d*.34,.42-e*.55-ra[k]*.12,sm(0,1,.2+.45*le(16,L[1],x/8,y/4)+.5*le(32,L[2],x/4,y/4)-ra[k]*.3),le(8,L[0],x/16,y/16)*.7+le(32,L[2],x/4,y/4)*.3]})}

 // ---------- Formas ----------
 // grade de pontos f(i/a, j/b) => [x,y,z,r,g,b,brilho]; a normal sai dos vizinhos
 const grade=(a,b,f,fl)=>{const pt=[],d=[],ix=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)pt.push(f(i/a,j/b));const g=(i,j)=>pt[Math.min(b,Math.max(0,j))*(a+1)+Math.min(a,Math.max(0,i))];
  for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const q=g(i,j),u=[0,1,2].map(k=>g(i+1,j)[k]-g(i-1,j)[k]),v=[0,1,2].map(k=>g(i,j+1)[k]-g(i,j-1)[k]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];let l=Math.hypot(...n)*(fl||1);if(Math.abs(l)<1e-9){n=[0,1,0];l=1}d.push(q[0],q[1],q[2],n[0]/l,n[1]/l,n[2]/l,q[3],q[4],q[5],q[6]||0)}
  for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;ix.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}return{d,ix}};
 const junta=(...g)=>{const d=[],ix=[];for(const x of g){const k=d.length/10;for(const v of x.d)d.push(v);for(const i of x.ix)ix.push(i+k)}return{d,ix}};
 const caixa=(x0,x1,y0,y1,z0,z1,c,br=0)=>{const d=[],ix=[];for(const[n,f]of[[[1,0,0],[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]],[[-1,0,0],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]],[[0,1,0],[[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]]],[[0,-1,0],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]],[[0,0,1],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]],[[0,0,-1],[[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]]]]){const k=d.length/10;for(const q of f)d.push(...q,...n,...c,br);ix.push(k,k+1,k+2,k,k+2,k+3)}return{d,ix}};
 // cano de n lados por uma lista de pontos [x,y,z], com raio e cor por ponto
 const tubo=(pts,r,cor,n=6)=>grade(n,pts.length-1,(u,v)=>{const i=Math.round(v*(pts.length-1)),p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],t=[0,1,2].map(k=>b[k]-a[k]),l=Math.hypot(...t)||1,e=Math.abs(t[1]/l)>.9?[1,0,0]:[0,1,0];let s=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];const q=Math.hypot(...s)||1;s=s.map(x=>x/q);const w=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]].map(x=>x/l),g=u*PI*2,R=typeof r=='function'?r(v,i):r,c=typeof cor=='function'?cor(v,i):cor;return[0,1,2].map(k=>p[k]+(s[k]*Math.cos(g)+w[k]*Math.sin(g))*R).concat(c)},-1);
 // bola esticada. c pode ser função da altura (0 embaixo a 1 em cima). fr: de onde a onde, para fazer meia bola
 const ovo=(x,y,z,rx,ry,rz,c,n=7,m=5,fr=[0,1])=>{const g=grade(n,m,(u,v)=>{const a=u*T2,b=(mix(fr[0],fr[1],v)-.5)*PI;return[x+Math.cos(a)*Math.cos(b)*rx,y+Math.sin(b)*ry,z+Math.sin(a)*Math.cos(b)*rz,...(typeof c=='function'?c(v):c),0]});for(let i=0;i<g.d.length;i+=10){const n=[(g.d[i]-x)/rx/rx,(g.d[i+1]-y)/ry/ry,(g.d[i+2]-z)/rz/rz],l=Math.hypot(...n)||1;for(let k=0;k<3;k++)g.d[i+3+k]=n[k]/l}return g};
 const anda=(g,[x,y,z],s=1,ry=0)=>{const c=Math.cos(ry),e=Math.sin(ry),d=g.d.slice();for(let i=0;i<d.length;i+=10){const a=d[i]*s,b=d[i+2]*s,n=d[i+3],m=d[i+5];d[i]=x+a*c+b*e;d[i+1]=y+d[i+1]*s;d[i+2]=z-a*e+b*c;d[i+3]=n*c+m*e;d[i+5]=-n*e+m*c}return{d,ix:g.ix}};
 // sol já pintado na cor: só para o que não gira e fica ao ar livre
 const SOLV=[.42,.72,-.55],assa=(g,am=.62,di=.66)=>{for(let i=0;i<g.d.length;i+=10){const k=am+di*Math.max(0,g.d[i+3]*SOLV[0]+g.d[i+4]*SOLV[1]+g.d[i+5]*SOLV[2]);for(let j=6;j<9;j++)g.d[i+j]*=k}return g};
 // fita fina no chão, por uma lista de pontos [x,z], na altura que y(x,z) diz
 const trilha=(pts,w,y,c0,c1)=>{const d=[],ix=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w,nz=(b[0]-a[0])/l*w;for(const[s,c]of[[-1,c1],[0,c0],[.9,c0],[1.9,c1]])d.push(p[0]+nx*s,y(p[0],p[1])+(s==1.9?.02:s==-1?.012:0),p[1]+nz*s,0,1,0,...c,0);if(i)for(let j=0;j<3;j++){const k=i*4+j;ix.push(k-4,k-3,k,k-3,k+1,k)}});return{d,ix}};

 // o patamar e a parede: onde fica a quina em cada x, e quanto a pedra sai para fora em cada ponto. A parede repete a cada 12 m
 const qui=x=>(fb(x*.22,3)-.5)*3+(vn(x*.9,8)-.5)*.5+(vn(x*2.7,5)-.5)*.26,CAM=[0,1.3,3.3,4.4,6.8,8.5,10.3,12],SAI=[.2,.34,.15,.75,.35,1,.2],NC=7,ond=(x,i)=>((vn(x*.42+(i%NC)*5.3,i%NC+2)-.5)*1.3+(vn(x*1.7+(i%NC)*3.1,i%NC+40)-.5)*.5)*(i%NC?1:.3);
 // costelas que descem a parede inteira, e quanto de prateleira há em cada lugar: em metade da largura não há nenhuma, e a pedra cai lisa
 const cost=(x,y)=>(vn(x*.8+4,11+Math.sin(y*T2/12)*.8)-.5)*1.5+(vn(x*2.1,21+Math.cos(y*T2/12)*1.3)-.5)*.8+(vn(x*4.3,31+Math.sin(y*T2/6)*2)-.5)*.3,prat=(x,c)=>1.25*sm(.42,.8,vn(x*.5+c*9.7,c*3+1));
 // uma linha da parede: camada i e t de 0 (prateleira, recuada) a 1. Devolve [metros para baixo, metros para fora, lama 0 a 1, sombra]
 const pedra=(x,i,t)=>{const c=i%NC,b=(c+NC-1)%NC,g=mix(CAM[c]+ond(x,c),CAM[c+1]+ond(x,c+1),t),lab=prat(x,c),ab=prat(x,b),y=Math.min(g,12),x0=2.1+Math.sin(y*T2/6)*.45+Math.sin(y*T2/12)*.3,fen=-1.5*Math.exp(-Math.pow((x-x0)/.2,2))*sm(2.2,3.6,y)*(1-sm(8,10.2,y));
  const z=(t<.01?-.12+SAI[b]*ab*.3:SAI[c]*lab*(t<.1?1:t<.6?.8:.6)+(fb(x*1.5+c*7.3,t*2+c)-.5)*.42)+cost(x,y)-1.15;return[g,z+fen,t<.1?.75*Math.min(1,lab*1.4):t<.6?.22*sm(.4,.75,vn(x*1.9,c*4)):0,(t<.01?.8:t>.9?.7:1)*(fen<-.4?.35:1)*Math.max(.3,Math.min(1.25,.62+cost(x,y)*.75+.5*(vn(x*3.3+c*7,y*1.9)-.5)))]};
 const ROCHA=[[.17,.158,.145],[.35,.325,.285]],LAMA=[.66,.6,.49];
 const ychao=(x,z)=>{const t=PI/6,s=(a,b,f)=>Math.sin(x*t*a+z*t*b+f);return(s(1,0,1)+s(0,1,2.1)+s(1,2,.4)+s(2,-1,3)*.8+s(3,1,5)*.6+s(-2,3,1.7)*.5)*.028},ypat=(x,z)=>(fb(x*.5,z*.5+20)-.5)*.34;
 // rastro de bicho: um risco fino que anda, faz volta e volta; e montinhos com um furo no meio
 const rastros=(y,k,z0,passa)=>{const g=[],C0=[.44,.4,.33],C1=[.84,.78,.66];const pu=FP.leve?2:1;for(const[x,z,a0,n,w]of k){let a=a0,X=x,Z=z;const p=[];for(let i=0;i<n;i++){if(i%pu==0)p.push([X,Z]);a+=.17*Math.sin(i*.23+a0*3)+.2*Math.exp(-Math.pow((i-n*.55)/5,2))*2;X+=Math.sin(a)*.17;Z+=Math.cos(a)*.17}g.push(trilha(p,w,(x,z)=>y(x,z)+.03,C0,C1))}
  for(let i=0;i<(FP.leve?9:18);i++){const x=(vn(i*3.7,1)-.5)*13,z=z0+(vn(i*2.3,9)*1.25-.15)*15,r=.05+.11*vn(i,5);if(passa&&!passa(x,z))continue;g.push(grade(7,2,(u,v)=>{const a=u*T2,q=v==0?r*2.2:v<.6?r*.75:r*.2,h=v==0?.02:v<.6?r*.62+.02:r*.3;return[x+Math.cos(a)*q,y(x,z)+h,z+Math.sin(a)*q,...(v==1?[.2,.18,.14]:[.8,.74,.62]),0]},-1))}return junta(...g)};

 // gente de convés, de colete. De frente para -z, sem os braços: eles vão à parte, com o ombro na origem, para fazerem gestos
 const COLETE=[1,.38,.06],M1=[.1,.115,.2],M2=[.07,.07,.08],PELE=[.78,.54,.4];
 const marujo=(cap,cor=COLETE,pele=PELE)=>{return junta(...[-1,1].map(s=>tubo([[s*.1,-.62,0],[s*.11,-1.0,.02],[s*.12,-1.22,0],[s*.12,-1.45,0],[s*.12,-1.48,-.1]],(v,i)=>[.1,.075,.07,.06,.05][i],(v,i)=>[...(i<2?M1:M2),0],5)),tubo([[0,-.66,0],[0,-.5,0],[0,-.2,0],[0,-.06,0]],(v,i)=>[.15,.19,.2,.1][i],(v,i)=>[...(i?cor:M1),0],7),caixa(-.2,.2,-.38,-.34,-.2,.2,[.85,.88,.8]),ovo(0,.06,0,.09,.115,.1,pele),ovo(0,.1,0,.125,.13,.14,cap,7,3,[.5,1]),caixa(-.1,.1,.095,.115,-.19,-.08,cap))};

 const FORMA={
  // casco do navio de pesquisa visto de baixo: 50 m por 12 m, 4 m de calado (ajuste do jogo). Quase preto: quem o mostra é a luz em volta
  casco(){const L=50,B=6,D=4,meia=u=>B*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(u-.42)/.58),2.2)),.8)*(.84+.16*sm(0,.2,u)),cal=u=>D*(.45+.55*sm(0,.26,u))*(1-.25*sm(.86,1,u));
   const c=grade(20,10,(u,v)=>{const s=v*2-1,a=Math.abs(s),b=meia(u)+.02,d=cal(u),x=b*Math.sign(s)*Math.pow(Math.sin(a*PI/2),.62),y=-d*Math.pow(Math.cos(a*PI/2),.5),q=.5+.5*fb(u*14,v*5),e=a>.97?.35:0;return[x,y+(a>.999?.6:0),(u-.5)*L,.17*q+e*.6,.1*q+e,.1*q+e*1.05,0]},-1),HE=[.16,.12,.07];
   const par=[-1,1].flatMap(s=>[caixa(s*2.4-.08,s*2.4+.08,-3.9,-1.4,-24.6,-23.3,[.08,.06,.06]),tubo([[s*2.4,-2.7,-22.6],[s*2.4,-2.7,-15]],.14,[.07,.06,.06,0],5),ovo(s*2.4,-2.7,-22.75,.2,.2,.34,HE,6,3),...[0,1,2,3].map(i=>{const a=i*PI/2+.5*s,c=Math.cos(a),e=Math.sin(a),p=(r,w,z)=>[s*2.4+c*r-e*w,-2.7+e*r+c*w,-22.75+z];return{d:[p(.15,-.1,.1),p(.15,.1,-.1),p(.95,.28,-.14),p(1.05,-.1,.16)].flatMap(q=>[...q,0,.3,-.9,...HE,0]),ix:[0,1,2,0,2,3]}})]);
   return junta(c,caixa(-.16,.16,-D-.42,-D+.2,-12,17,[.06,.05,.05]),...par)},
  // cabo de escuta: 46 m, com três faixas juntas a cada 5 m, vermelha, amarela e branca: na descida morre primeiro a vermelha, depois a amarela vira verde e some, e a branca fica azul (elas se repetem, e é por isso que ele pode andar em volta), uma braçadeira por metro e a franja de fios que cabo assim leva para não vibrar na água. São as coisas miúdas que dizem a velocidade
  cabo(){const pts=[],cs=[],CZ=[.1,.1,.105,0],F3=[[.95,.12,.07,0],[.95,.74,.1,0],[1,1,.94,0]],g=[];for(let y=-20;y<=25;y+=5)for(const[o,c]of[[-.64,CZ],[-.63,F3[2]],[-.22,F3[2]],[-.21,F3[1]],[.21,F3[1]],[.22,F3[0]],[.63,F3[0]],[.64,CZ]]){pts.push([0,y+o,0]);cs.push(c)}
   for(let y=-19;y<24;y++)if(mo(y,5))g.push(tubo([[0,y-.035,0],[0,y+.035,0]],.036,[.42,.43,.42,0],4));const d=[],ix=[];for(let y=-16,i=0;y<20;y+=.13,i++){if(mo(y+.75,5)<1.5)continue;const k=d.length/10,l=.09+.12*((i*37%11)/11),a=i*2.4,x=Math.cos(a)*.8+.3,z=Math.sin(a)*.5;for(const[q,o,h]of[[.01,0,0],[.01,0,.016],[l,1,.05+.07*((i*23%7)/7)]])d.push(x*q,y+h,z*q,0,.3,-.95,.34,.33,.29,0);ix.push(k,k+1,k+2)}
   return junta(tubo(pts,(v,i)=>cs[i]==CZ?.024:.034,(v,i)=>cs[i],FP.leve?5:6),...g,{d,ix})},
  // a ponta: o aparelho de escuta, um peso e uma fita branca. Mais nada
  ponta(){const A=[.5,.51,.5,0],g=[tubo([[0,.1,0],[0,-.08,0],[0,-.1,0],[0,-.5,0],[0,-.52,0],[0,-.64,0]],(v,i)=>[.03,.05,.16,.16,.06,.05][i],(v,i)=>i>3?[.08,.08,.08,0]:i?A:[.15,.15,.15,0],8),ovo(0,-.86,0,.13,.15,.13,[.16,.16,.17],7,4)];for(let i=0;i<4;i++){const a=i*PI/2+.4,x=Math.cos(a)*.19,z=Math.sin(a)*.19;g.push(tubo([[x*.4,-.02,z*.4],[x,-.08,z],[x,-.56,z],[x*.5,-.72,z*.5]],.012,[.85,.5,.1,0],4))}
   g.push({d:[[.16,-.2,-.05],[.16,-.28,-.05],[.42,-.17,-.12],[.42,-.26,-.1],[.68,-.27,-.03],[.68,-.35,-.05]].flatMap(q=>[...q,0,.5,-.8,1,1,.95,0]),ix:[0,1,2,1,3,2,2,3,4,3,5,4]});return junta(...g)},
  // mergulhadora: deitada ao longo de z, cabeça em +z, garrafa amarela nas costas (+y), nadadeira azul. As pernas batem com nado
  gente(){const R=[.1,.108,.125,0],RC=[.62,.5,.1,0],PE=[.6,.4,.28,0],g=[tubo([[0,0,-.42],[0,0,-.28],[0,.01,0],[0,.01,.22],[0,0,.32],[0,0,.38]],(v,i)=>[.13,.165,.155,.2,.13,.06][i],(v,i)=>i==2?RC:R,7),ovo(0,0,.5,.1,.115,.13,[.1,.108,.125],7,5),ovo(0,-.045,.575,.078,.05,.05,PE,6,4),ovo(0,.012,.59,.088,.05,.055,[.5,.72,.78],7,4),caixa(-.1,.1,-.012,.0,.53,.6,[.9,.66,.08]),tubo([[0,.24,-.32],[0,.24,-.28],[0,.24,.2],[0,.24,.27],[0,.24,.33]],(v,i)=>[.05,.095,.095,.05,.03][i],[.9,.66,.08,0],7),tubo([[0,.24,.31],[-.16,.12,.42],[-.1,-.08,.52],[0,-.14,.52]],.018,[.05,.05,.05,0],4)];
   for(const s of[-1,1]){g.push(tubo([[s*.09,0,-.38],[s*.1,-.03,-.72],[s*.1,0,-1.05],[s*.1,-.02,-1.16]],(v,i)=>[.1,.072,.05,.045][i],R,6));const k=[[.05,-1.1],[.1,-1.4],[.14,-1.72]].flatMap(([w,z])=>[[s*.1-w,-.02,z],[s*.1+w,-.02,z]]);g.push({d:k.flatMap((q,i)=>[...q,0,.9,0,...(i>3?[.14,.36,.66]:[.08,.22,.46]),0]),ix:[0,1,2,1,3,2,2,3,4,3,5,4]})}
   return junta(...g)},
  // os braços dela, com o ombro na origem
  nado1(){return tubo([[0,0,0],[.13,-.16,.06],[.04,-.4,.2],[0,-.52,.26]],(v,i)=>[.065,.055,.042,.045][i],(v,i)=>i==3?[.6,.4,.28,0]:[.1,.108,.125,0],5)},
  nado2(){return tubo([[0,0,0],[-.16,-.08,-.19],[-.1,-.22,-.36],[-.08,-.28,-.42]],(v,i)=>[.065,.055,.042,.045][i],(v,i)=>i==3?[.6,.4,.28,0]:[.1,.108,.125,0],5)},
  // a boia: o cabo sai por baixo. Presa, ele aponta para o barco; solta, cai reto
  boia(){return junta(ovo(0,.05,0,.75,.62,.75,v=>v>.42&&v<.62?[.95,.95,.9]:[.95,.68,.07],10,6),tubo([[0,-.5,0],[0,-1.6,.02],[.02,-3,0],[0,-4.4,.03],[0,-4.8,0],[0,-4.82,0],[0,-4.9,0]],(v,i)=>[.014,.014,.014,.014,.014,.035,.03][i],(v,i)=>i>4?[.7,.12,.08,0]:[.6,.58,.48,0],5))},
  // a proa do navio: convés, borda de aço, o costado que desce até a água, guindaste, guincho, gente, um balde e cabo enrolado. Os olhos ficam 1,5 m acima do convés, e a água 4,2 abaixo dos olhos. Ajuste do jogo
  conves(){const N=12,z_=v=>-5+v*22.6,hw=z=>Math.max(.05,6.4*(1-Math.pow(Math.max(0,(z-4)/13.6),2.1))),dy=z=>-1.5+.0045*Math.pow(Math.max(0,z+2),2),g=[],BR=[.86,.88,.86],VD=[.2,.34,.3],q=(c,k)=>c.map(v=>v*k);
   g.push(grade(8,N,(u,v)=>{const z=z_(v),n=.78+.4*fb(u*9,z*.9),r=sm(.62,.72,fb(u*5+3,z*.5));return[(u*2-1)*hw(z),dy(z),z,...mi3(q(VD,n),[.34,.2,.12],r*.6),0]},-1));
   for(const s of[-1,1]){const p=(v,o,h,c)=>{const z=z_(v);return[s*Math.max(0,hw(z)-o),dy(z)+h,z,...c,0]},f=s;
    g.push(grade(N,1,(u,w)=>p(u,.14,w*.92,q(BR,w?.95:.62)),f),grade(N,1,(u,w)=>p(u,.16-w*.22,.93,[.5,.32,.2]),f),grade(N,4,(u,w)=>{const z=z_(u),k=w*4,o=[-.03,0,.35,1.15,1.9][k],b=[.93,0,-1.35,-2.75-dy(z)-1.5,-4.4-dy(z)-1.5][k],fe=sm(.5,.8,vn(z*1.7,3))*(k>0&&k<3?1:0),c=k<2?BR:k<3?[.8,.83,.82]:k<4?[.5,.13,.08]:[.4,.1,.07];return p(u,o*Math.min(1,hw(z)/2.5),b,mi3(c,[.45,.24,.12],fe*.55))},-f));
    for(let i=0;i<5;i++){const z=-3+i*4,h=hw(z)-.12;if(h<1)continue;g.push(caixa(s*h-.05,s*h+.05,dy(z),dy(z)+.9,z-.06,z+.06,q(BR,.7)))}
    g.push(tubo([[s*4.6,dy(6)+.02,6],[s*4.6,dy(6)+.3,6],[s*4.6,dy(6)+.34,6]],(v,i)=>[.13,.1,.17][i],[.12,.12,.13,0],7),tubo([[s*4.6,dy(6.6)+.02,6.6],[s*4.6,dy(6.6)+.3,6.6],[s*4.6,dy(6.6)+.34,6.6]],(v,i)=>[.13,.1,.17][i],[.12,.12,.13,0],7))}
   const AM=[.93,.62,.07];// guindaste: coluna, lança que sobe para trás de quem olha, e o pistão
   g.push(tubo([[4.1,-1.45,5.6],[4.1,-.9,5.6],[4.1,1.1,5.6],[4.1,2.5,5.6]],(v,i)=>[.62,.42,.38,.38][i],(v,i)=>i?[...AM,0]:[.3,.3,.3,0],9),tubo([[4.3,2.3,5.9],[2.6,4.6,3.6],[.2,6.9,.4]],(v,i)=>[.34,.28,.2][i],[...AM,0],4),tubo([[3.9,1.1,5.3],[2.9,3.8,4]],.09,[.8,.82,.84,0],5),caixa(3.55,4.05,.1,.75,4.95,5.25,[.16,.2,.22]));
   // guincho e carretel, cabo enrolado, balde, caixa
   g.push(...[0,1].map(i=>tubo([[-3.9+i*1.25,-.85,9],[-3.9+i*1.25+.08,-.85,9]],.62,[.2,.34,.5,0],10)),tubo([[-3.85,-.85,9],[-3.5,-.85,9],[-2.95,-.85,9],[-2.6,-.85,9]],(v,i)=>i%3?.44:.42,[.78,.74,.6,0],9),caixa(-4.2,-2.4,-1.42,-1.2,8.5,9.5,[.24,.3,.34]));
   for(let i=0;i<3;i++)g.push(tubo(Array.from({length:11},(_,k)=>{const a=k/10*T2;return[2.2+Math.cos(a)*(.42-.03*i),-1.4+i*.09,3.9+Math.sin(a)*(.42-.03*i)]}),.05,[.8,.66,.36,0],4));
   g.push(tubo([[-.95,-1.48,3.3],[-.95,-1.14,3.3],[-.95,-1.13,3.3]],(v,i)=>[.12,.16,.13][i],(v,i)=>i==2?[.1,.1,.12,0]:[.16,.34,.72,0],8),caixa(-5.2,-4.3,-1.46,-.9,4.3,5.1,[.84,.84,.8]),caixa(-5.22,-4.28,-1.0,-.92,4.28,5.12,[.7,.2,.12]));
   return assa(junta(...g))},
  marujo(){return assa(marujo([.95,.95,.9]))},marujo2(){return assa(marujo([.95,.78,.12]))},
  braco(){return assa(tubo([[0,0,0],[.015,-.26,.01],[0,-.48,-.07],[0,-.55,-.1]],(v,i)=>[.064,.056,.044,.04][i],(v,i)=>i>2?[...PELE,0]:[...M1,0],5))},
  // mesa de aço no convés, com uma xícara
  mesa(){const A=[.6,.64,.66];return assa(junta(caixa(-1.05,1.05,-.64,-.59,.95,1.75,A),caixa(-1.07,1.07,-.665,-.625,.93,.95,[.4,.43,.45]),...[[-1,1],[1,1],[-1,1.7],[1,1.7]].map(([x,z])=>caixa(x-.03,x+.03,-1.5,-.64,z-.03,z+.03,[.45,.48,.5])),tubo([[.66,-.59,1.3],[.66,-.585,1.3],[.66,-.5,1.3],[.66,-.495,1.3]],(v,i)=>[.01,.035,.043,.036][i],(v,i)=>i==3?[.25,.13,.06,0]:[.92,.9,.84,0],9),tubo([[.7,-.52,1.3],[.735,-.53,1.3],[.735,-.56,1.3],[.695,-.57,1.3]],.007,[.92,.9,.84,0],4)))},
  // o navio a 1,5 km, para a volta: 50 m, pintado por inteiro a 60 m de distância na escala certa (1/25)
  naviozinho(){const B=[.9,.92,.92],g=[caixa(-1,1,-.02,.1,-.12,.12,[.12,.18,.3]),caixa(-1,1,.1,.13,-.12,.12,B),caixa(-.72,-.1,.13,.3,-.09,.09,B),caixa(-.6,-.22,.3,.42,-.08,.08,B),caixa(-.5,-.3,.42,.5,-.06,.06,[.8,.83,.84]),caixa(-.42,-.4,.5,.72,-.01,.01,[.5,.5,.5]),caixa(.5,.54,.13,.44,-.02,.02,[.9,.6,.1]),caixa(.5,.86,.42,.45,-.02,.02,[.9,.6,.1])];return assa(junta(...g))},
  // chão do fundo: lama quase lisa, 48 m de lado, que repete a cada 12 m
  chao(){const N=FP.leve?32:42;return grade(N,N,(u,v)=>{const x=(u-.5)*48,z=(v-.5)*48,b=.97+.05*(Math.sin(x*PI/6*2+z*PI/6+1)+Math.sin(x*PI/6-z*PI/2+2));return[x,ychao(x,z),z,.8*b,.745*b,.63*b,0]},-1)},
  riscos(){return rastros(ychao,[[-2.2,1.2,.9,64,.02],[2.6,4.2,-.7,58,.028],[-3.4,9,1.4,50,.022]],1.5)},
  // patamar: 48 m de chão que acaba num corte torto, com o beiço da lama e o começo da pedra
  beira(){const A=FP.leve?26:34,C=FP.leve?20:28,BE=[[.01,.03],[-.05,.1],[-.19,.08],[-.45,-.16],[-.95,-1.5]],
   // o beiço não é reto: torrões que sobraram em pé e mordidas de onde a lama já caiu. A parede começa 30 cm abaixo, e nenhuma mordida passa disso
   beico=x=>.42*Math.pow(vn(x*.75+3,31),2)+.3*(vn(x*2.3,17)-.45)+.12*(vn(x*6.1,5)-.5)-.24*sm(.6,.82,vn(x*.62+9,2));const m=grade(A,C+BE.length,(u,v)=>{const s_=u*2-1,x=Math.sign(s_)*Math.pow(Math.abs(s_),1.95)*18,j=Math.round(v*(C+BE.length));let y,z,c;if(j<=C){const t=1-j/C,s=Math.pow(t,1.45);z=-s*48+qui(x)*(1-sm(.0,.3,t));y=ypat(x,z)*sm(0,.06,t)+(.05+beico(x))*(1-sm(0,.035,t));c=mi3([.8,.745,.63],[.62,.57,.47],.5*fb(x*.8+3,z*.7))}else{const[a,b]=BE[j-C-1];y=a+beico(x)*(1-.2*(j-C));z=qui(x)+b+(vn(x*2.3,j*3)-.5)*.14+(vn(x*6.7,j*1.7)-.5)*.2;c=mi3(mi3([.62,.57,.47],ROCHA[1],sm(.1,.8,(j-C)/BE.length)),[.2,.18,.15],.6*vn(x*4.1,j*2))}return[x,y,z,...c,0]},-1);
   return junta(m,rastros(ypat,[[-1.9,-17.5,.5,56,.022],[2.7,-15,-.9,52,.026],[-3.6,-9.5,1.2,40,.022]],-20,(x,z)=>z<-1.5))},
  // parede: um pedaço de 12 m, com prateleiras, lama pousada em cima delas, uma fenda e, penduradas por baixo, as penas de pedra (bichos de uma célula só)
  muro(){const A=FP.leve?22:30,Tt=[0,.07,.45,.94],L=NC*4,X=u=>{const s=u*2-1;return Math.sign(s)*Math.pow(Math.abs(s),1.45)*10};const m=grade(A,L,(u,v)=>{const x=X(u),j=Math.round(v*L),i=j>>2,[g,z,la,so]=pedra(x,i%NC,Tt[j%4]),c=mi3(mi3(ROCHA[0],ROCHA[1],fb(x*.8,(i%NC)*2+j%4)),LAMA,la).map(q=>q*so);return[x,-(i>=NC?12+ond(x,0):g),z+qui(x),...c,0]},-1),d=[],ix=[];
   // em tufos: poucos, fechados e maiores, com vazios entre eles. A ponta é mais clara que o pé
   const n=FP.leve?300:700,por=FP.leve?15:25;for(let i=0;i<n/por;i++){const x0=(ac()-.5)*7.5,c=Math.floor(ac()*NC),l=.07+ac()*.13,hh=.06+ac()*.09;for(let j=0;j<por;j++){const e=ac()-.5,x=x0+e*l,t=.9+ac()*.06,[g,z]=pedra(x,c,t),h=hh*(1.15-1.5*Math.abs(e))*(.7+.5*ac()),r=.004+ac()*.006,k=d.length/10,Z=z+qui(x)+.02+ac()*.06;for(const[a,b,q]of[[-r,0,.5],[r,0,.5],[e*hh*.9+(ac()-.5)*.02,-h,1]])d.push(x+a,-g+b,Z,0,.1,1,.84*q,.8*q,.7*q,0);ix.push(k,k+1,k+2)}}return junta(m,{d,ix})},
  torrao(){return grade(7,5,(u,v)=>{const a=u*T2,b=(v-.5)*PI,r=.17*(.72+.5*vn(u*7%7*1.3,v*3+2));return[Math.cos(a)*Math.cos(b)*r*1.3,Math.sin(b)*r*.75,Math.sin(a)*Math.cos(b)*r,.8,.74,.6,0]},-1)}};
 const VZ=[.215,.3,.04];// raio, distância e altura do meio da vigia
 // a cabeça vira de verdade: BAIXA é o quanto ela se abaixa para a vigia dos pés (48 graus), e os olhos andam um pouco. A vigia dos pés fica a 60 graus para baixo, entre os joelhos: meio, raio, o lado de cima dela e para onde ela olha
 const BAIXA=.838,PV={m:[0,-.515,.31],r:.204,u:[0,.5,.866],a:[0,-.866,.5]};
 // a cabine, parada na frente dos olhos: aro com parafusos, parede de ferro cor de creme, canos, console, alavanca vermelha, cobertor dobrado, um par de meias e a porca no barbante
 function cabine(){const d=[],ix=[],S=FP.leve?30:36,por=(pf,m,cor,uv,corta)=>{const k=d.length/12;for(let j=0;j<pf.length;j++)for(let i=0;i<=S;i++){const a=i/S*T2,[r,z]=pf[j],q=pf[Math.min(j+1,pf.length-1)],o=pf[Math.max(j-1,0)],dr=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dr,dz)||1,nr=dz/l,nz=-dr/l;d.push(Math.sin(a)*r,Math.cos(a)*r+VZ[2],z,Math.sin(a)*nr,Math.cos(a)*nr,nz,...cor,...uv(i/S,j/(pf.length-1),r,a),m)}for(let j=0;j<pf.length-1;j++)for(let i=0;i<S;i++){const q=k+j*(S+1)+i,c=[q,q+1,q+S+1,q+S+2];if(corta&&c.every(e=>Math.abs(d[e*12])<.33&&d[e*12+1]<-.19))continue;ix.push(q,q+1,q+S+1,q+1,q+S+2,q+S+1)}};
  const FE=[.56,.57,.54],CR=[.9,.84,.68];
  por([[VZ[0]-.002,VZ[1]+.026],[VZ[0]-.004,VZ[1]]],6,[.75,1,1],(u,v)=>[u*9,v]);por([[VZ[0]-.004,VZ[1]+.003],[VZ[0],VZ[1]-.014]],2,[.6,.62,.6],(u,v)=>[u*6,v*.1]);por([[VZ[0],VZ[1]-.014],[VZ[0]+.042,VZ[1]-.014]],2,FE,(u,v)=>[u*9,v*.18]);por([[VZ[0]+.042,VZ[1]-.014],[VZ[0]+.046,VZ[1]+.004]],2,[.3,.31,.3],(u,v)=>[u*6,v*.1]);
  por([[VZ[0]+.046,VZ[1]+.004],[.322,.289],[.33,.279],[.34,.284],[.46,.24],[.62,.15],[.78,0],[.9,-.2]],1,CR,(u,v,r,a)=>[Math.sin(a)*r*1.9,Math.cos(a)*r*1.9],1);
  const quad=(a,b,c,e,n,cor,m,uv=[[0,0],[1,0],[1,1],[0,1]])=>{const k=d.length/12;[a,b,c,e].forEach((p,i)=>d.push(...p,...n,...(Array.isArray(cor[0])?cor[i]:cor),...uv[i],m));ix.push(k,k+1,k+2,k,k+2,k+3)},NZ=[0,0,-1];
  // parafusos sextavados, com arruela
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4,X=Math.sin(a)*.2375,Y=Math.cos(a)*.2375+VZ[2],Z=VZ[1]-.0145,an=i*1.1,r=.0125,h=.0085,pt=(k,R,z)=>[X+Math.cos(an+k*PI/3)*R,Y+Math.sin(an+k*PI/3)*R,z];
   const k0=d.length/12;for(let k=0;k<6;k++)d.push(...pt(k,.0195,Z),0,0,-1,.3,.3,.28,0,0,3);for(let k=1;k<5;k++)ix.push(k0,k0+k,k0+k+1);const k1=d.length/12;for(let k=0;k<6;k++)d.push(...pt(k,r,Z-h),0,0,-1,.74,.73,.66,0,0,3);for(let k=1;k<5;k++)ix.push(k1,k1+k,k1+k+1);
   for(let k=0;k<6;k++){const m=an+(k+.5)*PI/3;quad(pt(k,r,Z-h),pt(k+1,r,Z-h),pt(k+1,r,Z),pt(k,r,Z),[Math.cos(m),Math.sin(m),-.15],[.62,.6,.54],3)}}
  // console: tampo inclinado, frente, lados, chaves
  const y0=-.108,y1=-.152,z0=.25,w=.235,Q=(x,t,e=0)=>[x,mix(y1,y0,t),z0-e],CO=[.33,.38,.36];
  const yb=y1-.042;quad([-w*1.02,yb,z0],[w*1.02,yb,z0],Q(w,1),Q(-w,1),NZ,CO,5,[[0,2.3],[3,2.3],[3,2.8],[0,2.8]]);quad([-w*1.02,yb,z0],[-w*1.02,yb,.4],[w*1.02,yb,.4],[w*1.02,yb,z0],[0,-1,0],[.1,.11,.11],3);quad(Q(-w,1),Q(w,1),[w*.94,y0+.004,.29],[-w*.94,y0+.004,.29],[0,1,-.1],[.44,.49,.46],5,[[0,.9],[3,.9],[3,1.1],[0,1.1]]);quad(Q(-w,1.0),Q(w,1.0),Q(w,.955,.0005),Q(-w,.955,.0005),[0,.6,-.8],[.62,.68,.64],3);
  for(const s of[-1,1]){quad([s*w*1.02,yb,z0],[s*w*1.02,yb,.4],[s*w*.94,y0,.34],Q(s*w,1),[s,0,0],[.22,.24,.24],5);
   for(let i=0;i<3;i++){const x=s*(.176+i*.021);quad(Q(x-.0085,.12,.001),Q(x+.0085,.12,.001),Q(x+.0085,.66,.001),Q(x-.0085,.66,.001),NZ,[.16,.18,.18],3);quad(Q(x-.0035,.38,.002),Q(x+.0035,.38,.002),Q(x+.003,i==1?.2:.72,.009),Q(x-.003,i==1?.2:.72,.009),[0,i==1?-.5:.5,-.8],[[.5,.5,.48],[.5,.5,.48],[.9,.9,.84],[.9,.9,.84]],3)}}
  // cobertor dobrado, preso com uma cinta, no alto à direita
  for(let i=0;i<4;i++){const y=.083+i*.0165,X0=.207-i*.002,X1=.285,c=i==1?[.62,.16,.12]:[.66,.58,.42],pf=[[0,0],[.004,-.011],[.0125,-.011],[.0165,0]].map(([b,e])=>[b,.262+e]);for(let j=0;j<3;j++){const n=[[0,-.8,-.6],NZ,[0,.8,-.6]][j];quad([X0,y+pf[j][0],pf[j][1]],[X1,y+pf[j][0],pf[j][1]],[X1,y+pf[j+1][0],pf[j+1][1]],[X0,y+pf[j+1][0],pf[j+1][1]],n,c.map(v=>v*[.62,1,1.15][j]),5,[[i*.3,j*.1],[i*.3+.9,j*.1],[i*.3+.9,j*.1+.1],[i*.3,j*.1+.1]])}}
  quad([.236,.08,.2495],[.243,.08,.2495],[.243,.153,.2495],[.236,.153,.2495],NZ,[.2,.15,.1],3);quad([.234,.112,.249],[.245,.112,.249],[.245,.12,.249],[.234,.12,.249],NZ,[.75,.68,.45],3);
  // canos
  const cano=(x,y,z,X,Y,Z,r,cor)=>{const k=d.length/12,dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,ux=-dy/l*r,uy=dx/l*r;for(const[q,s]of[[0,-1],[0,0],[0,1],[1,-1],[1,0],[1,1]])d.push((q?X:x)+ux*s,(q?Y:y)+uy*s,(q?Z:z)-(s?0:r*1.2),ux/r*s*.8,uy/r*s*.8,s?-.3:-1,...cor,q*2,0,3);ix.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4)},CB=[.66,.4,.17],AZ=[.3,.4,.44];
  cano(-.281,-.62,.262,-.281,.3,.262,.0075,CB);cano(-.264,-.62,.266,-.264,.06,.266,.005,AZ);cano(-.264,.06,.266,-.3,.1,.266,.005,AZ);cano(.281,-.62,.262,.281,.072,.262,.0075,[.72,.62,.2]);cano(.265,-.62,.266,.265,.03,.266,.005,AZ);cano(.265,.03,.266,.32,.07,.266,.005,AZ);for(const[x,y]of[[-.281,.13],[-.281,-.07],[.281,.0]])quad([x-.011,y-.005,.2515],[x+.011,y-.005,.2515],[x+.011,y+.005,.2515],[x-.011,y+.005,.2515],NZ,[.5,.5,.46],2);
  // meias de lã, penduradas no cano da esquerda
  for(const[x,y]of[[-.262,.034],[-.246,.03]]){const LA=[.6,.58,.52],VM=[.6,.16,.12],e=.0065,z=.253;quad([x-e,y-.006,z],[x+e,y-.006,z],[x+e,y,z],[x-e,y,z],NZ,VM,5);const B=[[.34,0],[.34,0],[.25,0],[.25,0]];quad([x-e,y-.036,z],[x+e,y-.036,z],[x+e,y-.006,z],[x-e,y-.006,z],NZ,LA,7,[[.25,0],[.25,0],[0,0],[0,0]]);quad([x-e,y-.049,z],[x+e+.011,y-.05,z],[x+e+.009,y-.04,z],[x-e,y-.036,z],NZ,LA,7,B);quad([x-e,y-.049,z-.0003],[x-e+.005,y-.049,z-.0003],[x-e+.003,y-.038,z-.0003],[x-e,y-.038,z-.0003],NZ,VM,7,B)}
  // alavanca vermelha: a haste e a bola descem juntas quando ela é puxada
  {const x=.131,VE=[.95,.13,.08];quad(Q(x-.014,.06,.001),Q(x+.014,.06,.001),Q(x+.014,.84,.001),Q(x-.014,.84,.001),NZ,[.5,.1,.07],3);quad(Q(x-.0045,.12,.002),Q(x+.0045,.12,.002),Q(x+.0045,.78,.002),Q(x-.0045,.78,.002),NZ,[.05,.05,.05],3);
   const k=d.length/12;for(const[q,s]of[[0,-1],[0,0],[0,1],[1,-1],[1,0],[1,1]])d.push(x+s*.0032,q?-.09:-.126,(q?.229:.2475)-(s?0:.003),s*.8,.1,s?-.4:-1,.72,.74,.72,q,0,8);ix.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4);
   const b=d.length/12,nb=8,mb=5;for(let j=0;j<=mb;j++)for(let i=0;i<=nb;i++){const a=i/nb*T2,e=(j/mb-.5)*PI,n=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)];d.push(x+n[0]*.0115,-.084+n[1]*.0105,.228+n[2]*.0115,...n,...VE.map(v=>v*(n[1]>.6&&n[2]<0?1.25:1)),1,0,8)}for(let j=0;j<mb;j++)for(let i=0;i<nb;i++){const q=b+j*(nb+1)+i;ix.push(q,q+1,q+nb+1,q+1,q+nb+2,q+nb+1)}}
  // a porca no barbante
  {const X=-.139,Z=.246,Y=.103,BA=[1.5,1.35,1.1],k=d.length/12;for(const[s,y,q]of[[-1,.3,0],[1,.3,0],[1,Y+.008,1],[-1,Y+.008,1]])d.push(X+s*.0011,y,Z,0,0,-1,...BA,q,0,7);ix.push(k,k+1,k+2,k,k+2,k+3);
   const r=.0115,R=.0052,e=.006,p=(i,q,z)=>[X+Math.cos(i*PI/3)*q,Y+Math.sin(i*PI/3)*q,z],poe=(ps,n,c)=>{const k=d.length/12;for(const q of ps)d.push(...q,...n,...c,1,0,7);ix.push(k,k+1,k+2,k,k+2,k+3)};for(let i=0;i<6;i++){const m=(i+.5)*PI/3;poe([p(i,r,Z-e),p(i+1,r,Z-e),p(i+1,r,Z+e),p(i,r,Z+e)],[Math.cos(m),Math.sin(m),-.2],[.8,.74,.56]);poe([p(i,r,Z-e),p(i+1,r,Z-e),p(i+1,R,Z-e),p(i,R,Z-e)],[Math.cos(m)*.3,Math.sin(m)*.3,-.95],[1.15,1.05,.78]);poe([p(i,R,Z-e),p(i+1,R,Z-e),p(i+1,R,Z+e),p(i,R,Z+e)],[-Math.cos(m),-Math.sin(m),-.2],[.45,.4,.3])}}
  // outro barbante, esticado de um parafuso a outro, por cima do vidro. A bola de titânio encolhe com a pressão, e ele fica frouxo: desce reto e chega ao fundo com barriga. Na volta estica de novo. Ninguém fala dele
  {const N=12,x=(i,y=0)=>(i/N*2-1)*.2194,B=[1.25,1.15,.95],k=d.length/12;for(let i=0;i<=N;i++)for(const q of[-1,1])d.push(x(i),.1309+q*.0009,.2765,0,q*.3,-.95,...B.map(v=>v*(i%2?1:.86)),4*(i/N)*(1-i/N),0,9);for(let i=0;i<N;i++){const q=k+i*2;ix.push(q,q+2,q+1,q+2,q+3,q+1)}
   for(const s of[-1,1]){const X=s*.2194,Y=.1309;for(const[a,b,c,e]of[[-.0135,.0135,-.0016,.0012],[-.0125,.013,.0022,.0044],[-.0015,.0015,-.022,-.002]])quad([X+a,Y+c,.2755],[X+b,Y+c,.2755],[X+b,Y+e,.2755],[X+a,Y+e,.2755],NZ,B.map(v=>v*.9),3)}}
  // quem olha para os pés não vê o alto da cabine, e quem olha para a frente não vê os pés. Os triângulos ficam nesta ordem: o alto, o meio e os pés. Vai para a placa só o pedaço que aparece, numa chamada só
  const bx=[],al=[];for(let i=0;i<ix.length;i+=3){const c=[ix[i],ix[i+1],ix[i+2]];(c.every(q=>d[q*12+1]+.03>.05*Math.abs(d[q*12+2]-.03))?al:bx).push(...c)}
  const k=d.length/12,[dp,ip]=pes_();for(let i=0;i<dp.length;i++)d.push(i%12==11?dp[i]+10:dp[i]);return[d,[...al,...bx,...ip.map(i=>i+k)],al.length,al.length+bx.length]}
 // a vigia dos pés: outra janela, menor, com o aro dela, na parede curva entre os joelhos. De um lado e do outro as pernas de quem está sentado, e os pés de meia encostados no aro
 function pes_(){const d=[],ix=[],S=FP.leve?20:28,{m,r:R,u,a:A}=PV,poe=(x,y,z)=>[m[0]+x,m[1]+y*u[1]+z*A[1],m[2]+y*u[2]+z*A[2]],vira=(x,y,z)=>[x,y*u[1]+z*A[1],y*u[2]+z*A[2]];
  const por=(pf,pc,cor,uv)=>{const k=d.length/12;for(let j=0;j<pf.length;j++)for(let i=0;i<=S;i++){const a=i/S*T2,[r,z]=pf[j],q=pf[Math.min(j+1,pf.length-1)],o=pf[Math.max(j-1,0)],dr=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dr,dz)||1,nr=dz/l,nz=-dr/l;let w=poe(Math.sin(a)*r,Math.cos(a)*r,z);/* não sobe por trás da vigia da frente */const al=v=>v[1]+.7*v[2]-.03;if(al(w)>0){const b=poe(Math.sin(a)*R,Math.cos(a)*R,0),f=al(b)/(al(b)-al(w));w=w.map((v,i)=>mix(b[i],v,f))}d.push(...w,...vira(Math.sin(a)*nr,Math.cos(a)*nr,nz),...cor,...uv(i/S,j/(pf.length-1),r,a),pc)}for(let j=0;j<pf.length-1;j++)for(let i=0;i<S;i++){const q=k+j*(S+1)+i;ix.push(q,q+1,q+S+1,q+1,q+S+2,q+S+1)}};
  por([[R-.002,.03],[R-.004,0]],6,[.75,1,1],(u,v)=>[u*9,v]);por([[R-.004,.003],[R+.002,-.016]],2,[.6,.62,.6],(u,v)=>[u*6,v*.1]);por([[R+.002,-.016],[R+.05,-.016]],2,[.5,.51,.48],(u,v)=>[u*9,v*.18]);por([[R+.05,-.016],[R+.055,.006]],2,[.3,.31,.3],(u,v)=>[u*6,v*.1]);
  por([[R+.055,.006],[.36,-.02],[.52,-.09],[.74,-.24],[1,-.5]],1,[1.25,1.17,.95],(u,v,r,a)=>[Math.sin(a)*r*1.9+.3,Math.cos(a)*r*1.9]);
  for(let i=0;i<6;i++){const a=(i+.5)*PI/3,X=Math.sin(a)*(R+.026),Y=Math.cos(a)*(R+.026),pt=(k,q,z)=>poe(X+Math.cos(i+k*PI/3)*q,Y+Math.sin(i+k*PI/3)*q,z),k0=d.length/12,n0=vira(0,0,-1);for(let k=0;k<6;k++)d.push(...pt(k,.016,-.026),...n0,.74,.73,.66,0,0,3);for(let k=1;k<5;k++)ix.push(k0,k0+k,k0+k+1);for(let k=0;k<6;k++){const k1=d.length/12,h=i+(k+.5)*PI/3,n=vira(Math.cos(h),Math.sin(h),-.15);for(const q of[pt(k,.016,-.026),pt(k+1,.016,-.026),pt(k+1,.018,-.016),pt(k,.018,-.016)])d.push(...q,...n,.5,.49,.44,0,0,3);ix.push(k1,k1+1,k1+2,k1,k1+2,k1+3)}}
  const CAL=[.42,.47,.62,0],LA=[1,.95,.84,0],VM=[.95,.26,.19,0];
  for(const s of[-1,1]){const g=junta(tubo([[s*.1,-.5,-.3],[s*.17,-.43,-.1],[s*.225,-.385,.03],[s*.252,-.38,.1],[s*.272,-.405,.165],[s*.282,-.43,.235],[s*.284,-.447,.28]],(v,i)=>[.09,.088,.078,.072,.062,.05,.047][i],(v,i)=>i==3?CAL.map(c=>c*1.18):CAL,FP.leve?6:8),
    tubo([[s*.284,-.44,.265],[s*.284,-.452,.295],[s*.283,-.462,.325],[s*.28,-.44,.37],[s*.276,-.405,.415],[s*.274,-.375,.445],[s*.274,-.362,.455]],(v,i)=>[.036,.039,.044,.043,.04,.03,.008][i],(v,i)=>i==1||i==5?VM:LA,FP.leve?6:8)),k=d.length/12;
   for(let i=0;i<g.d.length;i+=10)d.push(...g.d.slice(i,i+9),g.d[i]*7+g.d[i+2]*9,g.d[i+1]*9,5);for(const i of g.ix)ix.push(i+k)}
  return[d,ix]}

 // ---------- O que se monta, uma coisa por vez ----------
 function plano(){const l=[],pr=k=>l.push(()=>{P[k]=FP.ctx.prog(...T[k])}),f=k=>l.push(()=>{const g=FORMA[k]();M[k]=malha(g.d,g.ix)});
  l.push(()=>{tR=textura(NT,NT,ruido(),gl.LINEAR,1);tP=textura(PW,PH+BH,null,gl.NEAREST);gl.texSubImage2D(gl.TEXTURE_2D,0,0,PH,gl.RGBA,gl.UNSIGNED_BYTE,pb=bilhete())});l.push(()=>{tM=textura(NT,NT,terra(),gl.LINEAR,1)});
  pr('cabine');l.push(()=>{const[d,ix,a,b]=cabine();M.cabine=malha(d,ix,CAB,'cabine');M.cabine.cor=[a,b,ix.length]});pr('painel');l.push(()=>{M.quadro=malha([-1,-1,1,-1,-1,1,1,1],[0,1,2,1,3,2],A2,'painel');M.dois=malha([-1,-1,1,-1,-1,1,1,1,9,-1,11,-1,9,1,11,1],[0,1,2,1,3,2,4,5,6,5,7,6],A2,'painel')});
  pr('agua');l.push(()=>{const a=[],ix=[],X=FP.leve?18:24,Y=FP.leve?14:18;for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++)a.push(i/X*2-1,j/Y*2-1);for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const k=j*(X+1)+i;ix.push(k,k+1,k+X+1,k+1,k+X+2,k+X+1)}M.agua=malha(a,ix,A2,'agua');M.liso=malha([-1,-1,1,-1,-1,1,1,1],[0,1,2,1,3,2],A2,'agua');V.gr=[a,ix]});
  pr('solido');f('conves');f('mesa');pr('vidro');l.push(()=>{const a=[];for(let i=0;i<28;i++){const g=i/28*T2,h=(i+1)/28*T2;a.push(0,0,Math.sin(g),Math.cos(g),Math.sin(h),Math.cos(h))}M.vidro=malha(a,null,A2,'vidro')});
  pr('tona');l.push(()=>{const a=[],ix=[],R=FP.leve?18:22,S=FP.leve?34:40;for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const r=Math.pow(j/R,1.9)*138,g=i/S*T2;a.push(Math.sin(g)*r,Math.cos(g)*r)}for(let j=0;j<R;j++)for(let i=0;i<S;i++){const k=j*(S+1)+i;ix.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1)}M.tona=malha(a,ix,A2,'tona')});
  pr('pontos');l.push(()=>{M.po=malha(Array.from({length:4*(FP.leve?1200:2600)},ac),null,[['s',4]],'pontos');M.fa=malha(Array.from({length:300*4},(_,i)=>i%4==3?.3+ac()*.6:ac()),null,[['s',4]],'pontos');M.colar=malha(Array.from({length:48},(_,i)=>{const q=i/47;return[.5+(Math.sin(q*5)*.16+(q-.5)*.3),.5+(q-.5)*.55,.5+Math.cos(q*4)*.08,.3+.6*mo(i*.021,1)]}).flat(),null,[['s',4]],'pontos')});
  pr('rastro');l.push(()=>{const a=[],ix=[];for(let i=0,n=FP.leve?760:1300;i<n;i++){const s=[ac(),ac(),ac(),ac()],k=i*4;for(const q of[[-1,-1],[1,-1],[-1,1],[1,1]])a.push(...s,...q);ix.push(k,k+1,k+2,k+1,k+3,k+2)}M.ra=malha(a,ix,[['s',4],['q',2]],'rastro');M.ra.nt=ix.length});
  pr('bruma');l.push(()=>{const[a,ix]=V.gr;V.gr=null;M.bruma=gl.getAttribLocation(P.bruma.p,'a')==gl.getAttribLocation(P.agua.p,'a')?M.agua:malha(a,ix,A2,'bruma')});pr('feixe');l.push(()=>{M.veu=malha(vb,null,VEU,'feixe',1)});pr('lama');l.push(()=>{M.nuvem=malha(new Float32Array(9*1100),null,VEU,'lama',1);cumulo();M.cumulo=malha(vb.slice(0,vq),null,VEU,'lama');vq=0});
  for(const k of['marujo','marujo2','braco','casco','cabo','ponta','gente','nado1','nado2','boia','naviozinho','beira','muro','torrao','chao','riscos'])f(k);return l}
 V.fatia=(ms=2)=>{if(!FP.ok)return 0;const x=FP.ctx;if(gl!=x.gl){V.esquece();gl=x.gl}if(!fila){fila=plano();total=fila.length}const t=performance.now();gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE7);while(fila.length){fila[0]();fila.shift();if(performance.now()-t>=ms)break}
  const B=FOSSA.B;let b=1;if(!fila.length&&B&&B.fatia){const r=B.fatia(Math.max(0,ms-(performance.now()-t)));b=r===undefined?1:+r}return V.pronto=(total-fila.length)/total*(fila.length?.9:.9+.1*b)};
 V.esquece=()=>{lzA=null;P=V.prog={};M={};tR=tP=tM=gl=fila=ult=null;V.pronto=0;if(FOSSA.B&&FOSSA.B.esquece)FOSSA.B.esquece()};
 V.solta=()=>{if(!gl)return;gl.bindVertexArray(null);if(FOSSA.B&&FOSSA.B.solta)FOSSA.B.solta();for(const m of new Set(Object.values(M)))apaga(m);for(const k in P){for(const s of gl.getAttachedShaders(P[k].p)||[])gl.deleteShader(s);gl.deleteProgram(P[k].p)}gl.activeTexture(gl.TEXTURE7);usaT(null);for(const t of[tR,tP,tM])if(t)gl.deleteTexture(t);gl.useProgram(null);V.esquece()};
 V.malha=(F,I,en,pr,solto)=>malha(F,I,en,pr,solto);V.apaga=apaga;V.bytes=()=>[...new Set(Object.values(M))].reduce((a,m)=>a+m.by,0);

 // ---------- Painel: 192 x 32 pontos, num canvas comum. Só vai para a placa quando muda ----------
 const PW=192,PH=32,BW=56,BH=40,F3={'0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','.':'000000000000010',A:'111101111101101',B:'110101110101110',C:'111100100100111',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'111100101101111',H:'101101111101101',I:'111010010010111',L:'100100100100111',M:'101111111101101',N:'111101101101101',O:'111101101101111',P:'111101111100100',R:'110101110101101',S:'111100111001111',T:'111010010010010',U:'101101101101111',V:'101101101101010',X:'101101010101101',Z:'111001010100111',' ':'000000000000000'},
  F5=['01110100011001110101110011000101110','00100011000010000100001000010001110','01110100010000100110010001000011111','01110100010000100110000011000101110','00010001100101010010111110001000010','11111100001111000001000011000101110','01110100001111010001100011000101110','11111000010001000100010000100001000','01110100011000101110100011000101110','01110100011000101111000010000101110'];
 let pc=null,pb=null,px=null,pt=-9;
 const le3=(s,x,y,c)=>{px.fillStyle=c;for(const k of s){const f=F3[k]||F3[' '];for(let i=0;i<15;i++)if(f[i]=='1')px.fillRect(x+i%3,y+(i/3|0),1,1);x+=4}};
 const le5=(s,x,y,c)=>{px.fillStyle=c;for(const k of s){if(k==','){px.fillRect(x,y+6,1,2);x+=3;continue}if(k=='-'){px.fillRect(x+1,y+3,3,1);x+=6;continue}const f=F5[+k];if(f)for(let i=0;i<35;i++)if(f[i]=='1')px.fillRect(x+i%5,y+(i/5|0),1,1);x+=6}return x};
 // o bilhete do último peixe: uma foto pequena, de um peixe pálido na lama, e a letra de alguém. Ninguém fala dele
 function bilhete(){const c=document.createElement('canvas'),g=px;c.width=BW;c.height=BH;px=c.getContext('2d');const r=(x,y,w,h,k)=>{px.fillStyle=k;px.fillRect(x,y,w,h)};r(0,0,BW,BH,'#14130f');r(1,1,BW-2,BH-2,'#d9cda9');r(1,BH-3,BW-2,2,'#bfb18a');r(BW-4,BH-5,3,4,'#a3966f');r(4,3,48,20,'#f2ead2');r(5,4,46,18,'#0b1a22');
  for(let y=14;y<22;y++)for(let x=5;x<51;x++){const k=vn(x*.35,y*.8);px.fillStyle=k>.62?'#6c6a5c':k>.35?'#57564b':'#454840';px.fillRect(x,y,1,1)}
  // o peixe: cabeça redonda e mole, corpo que afina, nadadeira baixa
  for(let x=0;x<27;x++){const h=x<7?2.2+1.5*Math.sin((x+.6)/7*1.9):3.6*Math.pow(1-(x-7)/20,.85),y=13.5+Math.sin(x*.22+.5)*1.1,a=Math.round(y-h*.9),b=Math.max(1,Math.round(h*1.7));r(14+x,a,1,b,x<9?'#f4dcd6':'#e8c9c6');r(14+x,a+b-1,1,1,'#b58f92')}r(17,12,1,1,'#1a1216');r(20,16,4,2,'#d9b3b3');r(15,19,20,1,'#2c2f2a');
  r(22,0,12,3,'#c9b98366');le3('8.178 M',4,25,'#23305a');le3('ULTIMO PEIXE',4,32,'#23305a');r(5,31,1,1,'#23305a');px=g;return c}
 function painel(d){if(!pc){pc=document.createElement('canvas');pc.width=PW;pc.height=PH;px=pc.getContext('2d')}
  const esc=d.apagado>.5||d.escuta>.72,z=String(Math.max(0,Math.round(d.z))),a=String(Math.round(FOSSA.atm(Math.max(0,d.z)))),t=FOSSA.temp(d.z).toFixed(1).replace('.',','),c=d.chao===null?'---':String(Math.round(d.chao)),w=FOSSA.relogio(d),hm=Math.floor(w/20),es=d.som,vn_=es.some(s=>s.q=='toc'),vg=es.some(s=>s.q=='cri'),nt=d.i||d.segunda?6:d.fala&&d.fala.k==2?Math.max(0,Math.min(6,Math.floor((d.fala.t-1.5)/.24))):d.dito[2]?6:0,n=d.lz.n>.35?2:vn_?1:0,g=d.lz.g>.35?2:vg?1:0,s=d.seta,lz_=d.i<3||d.i>16?0:d.farol&&d.lus>.4?2:!d.farol&&d.mexFarol&&d.i>6&&d.i<16?d.T%1<.55?3:0:0;
  const ch=[esc,nt,z,a,t,c,d.ps,d.arr,d.subindo,hm,n,g,lz_,s?s.map(v=>v.toFixed(1)).join():''].join('|');if(ch==ult||Math.abs(d.T-pt)<.06&&d.T>pt)return;ult=ch;pt=d.T;
  const cx=175,cy=15,po=(a,r,c)=>{px.fillStyle=c;for(let i=0;i<=r;i+=.5)px.fillRect(Math.round(cx+Math.sin(a)*i),Math.round(cy-Math.cos(a)*i),1,1)},H=[w/43200*T2,w/3600*T2,Math.floor(w%60)/60*T2];
  // tudo apagado: só a tinta dos ponteiros, que brilha sozinha
  if(esc){px.fillStyle='#000';px.fillRect(0,0,PW,PH);px.fillStyle='#57a870';for(let i=0;i<12;i++){const a=i*PI/6;px.fillRect(Math.round(cx+Math.sin(a)*12),Math.round(cy-Math.cos(a)*12),1,1)}po(H[0],7,'#9dffb0');po(H[1],11,'#9dffb0')}
  else{px.fillStyle='#04100e';px.fillRect(0,0,PW,PH);px.fillStyle='#123a34';for(const x of[37,67,95])px.fillRect(x,2,1,16);for(const x of[119,158])px.fillRect(x,2,1,28);px.fillRect(3,19,88,1);const v='#4bab94',k='#a6ffd8';
   le3('PROF',3,3,v);le5(z,3,10,k);le3('ATM',41,3,v);le5(a,41,10,k);le3('TEMP',71,3,v);le5(t,71,10,k);le3('CHAO',99,3,v);px.fillStyle=v;for(let i=0;i<4;i++)px.fillRect(106+i,1-i%2,1,1);le5(c,99,10,d.chao===null?'#2f7a69':k);
   // as duas luzes: apagada, à espera, e a resposta
   const luz=(x,y,q,a,b,c)=>{px.fillStyle=q==2?c:q==1?b:a;px.fillRect(x+1,y,4,6);px.fillRect(x,y+1,6,4);if(q==2){px.fillStyle='#fff';px.fillRect(x+2,y+2,2,2)}};
   luz(3,22,n,'#0d2b2c','#1b6b70','#7df4ff');le3('NAVIO',11,23,n?'#9cf5d0':v);luz(32,22,g,'#2c240d','#7a5a16','#ffd24a');le3('GRILO',40,23,g?'#ffe59a':v);
   // a do farol: acesa com ele. Apagado pela mão de alguém, ela pisca em vermelho até ele voltar
   luz(71,22,lz_,lz_==3?'#e0442a':'#1d2622','#4b5a50','#f2f6e4');le3('LUZ',79,23,lz_==2?'#d8efe0':lz_==3?'#ff7a5c':v);
   // a seta do Grilo: para o lado e para cima ou para baixo; um ponto quando é bem em frente
   if(s){const X=66,Y=25,l=Math.hypot(s[0],s[1]);px.fillStyle=g==2?'#ffd24a':'#a8842c';if(l>.2)for(let i=0;i<=6;i++)px.fillRect(Math.round(X+s[0]/l*i),Math.round(Y-s[1]/l*i),i>4?2:1,i>4?2:1);if(s[2]>.5)px.fillRect(X-1,Y-1,3,3)}
   le3('LASTRO',123,3,'#c98424');for(let i=0;i<10;i++){px.fillStyle=i<d.ps?'#ffb040':'#3a2408';px.fillRect(123+i%5*6,10+(i/5|0)*5,4,3)}px.fillStyle=d.arr?'#ffb040':'#3a2408';px.fillRect(123,21,13,8);px.fillStyle=d.subindo?'#3a2408':'#ffb040';px.fillRect(139,21,13,8);
   // a fita de papel embaixo do CHÃO: quem está dentro anota a lápis o número que a Nair diz. Ninguém fala dela quando a fundura passa dele
   px.fillStyle='#8d845f';px.fillRect(93,20,25,10);px.fillStyle='#a79c72';px.fillRect(93,20,25,8);px.fillStyle='#04100e';px.fillRect(93,20,1,2);px.fillRect(117,27,1,3);px.fillRect(93,25,1,1);for(let i=0,x=94;i<nt;i++){const k='10.910'[i];le3(k,x,22+[0,1,0,0,1,0][i],'#26242c');x+=k=='.'?3:4}
   // relógio de ponteiro: um ponto por pixel, sem suavizar
   px.fillStyle='#e6dfc8';for(let y=-14;y<=14;y++){const m=Math.floor(Math.sqrt(14.5*14.5-y*y));px.fillRect(cx-m,cy+y,m*2+1,1)}px.fillStyle='#55503f';for(let i=0;i<12;i++){const a=i*PI/6;px.fillRect(Math.round(cx+Math.sin(a)*12),Math.round(cy-Math.cos(a)*12),1,1)}
   po(H[0],7,'#1c1a14');po(H[1],11,'#1c1a14');po(H[2],11,'#b02a18')}
  gl.activeTexture(gl.TEXTURE7);usaT(tP);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,pc)}
 V.tela=()=>pc;V.bilhete=()=>pb;
 // onde ficam o painel e o bilhete numa imagem de W por H pontos: um ponto da textura por ponto da imagem, ou dois, ou três. De baixo para cima, como a placa conta
 V.lugar=(W,H)=>{const asp=W/H,ft=Math.max(.6,.66/asp),k=Math.max(1,Math.floor(Math.min(W*.96/PW,H*.84/PW))),pw=PW*k,ph=PH*k,py=Math.max(1,Math.round(H*.5*(1-.51/ft)-ph/2)),pxx=Math.round((W-pw)/2),lado=W>pw+2*(BW+12);return{k,pw,ph,py,pxx,b:3*k,bx:lado?pxx-BW-9:Math.round((W-BW)/2),by:Math.max(lado?2:-99,lado?py-5:py-BH-9),bw:BW,bh:BH}};

 // ---------- Luz e cor ----------
 // a luz do dia que sobra em cada cor, e o olho que se acostuma: brilho na tela = luz elevada a 0,165 (ajuste do jogo). Piso de vermelho e de verde, senão vira néon
 const KD=[.245,.0489,.0168],corAgua=z=>{z=Math.max(0,z);const f=1-sm(560,900,z),c=[.13,.42,.66].map((b,i)=>b*Math.exp(-KD[i]*z*.165)*f);return[Math.max(c[0],c[2]*.16),Math.max(c[1],c[2]*.42),c[2]]};
 const vb=new Float32Array(9*6*460);const vv=(p,c,a,u,v)=>{if(vq+9>vb.length)return;vb[vq++]=p[0];vb[vq++]=p[1];vb[vq++]=p[2];vb[vq++]=c[0];vb[vq++]=c[1];vb[vq++]=c[2];vb[vq++]=a;vb[vq++]=u;vb[vq++]=v};
 const nuv={t:-9,l:-1},cab={};let solido=null,U=null,fT=-9,fN=0,fC=0,tFa=-9;
 const PAD={R:CINZA,P:[0,0,0],nado:[0,0,0,99],nev:.045,smb:1,par:0,bri:1,gor:0,cla:0,con:1,gr:[.11,.37,1.4,0]},TERRA={con:.3,gr:[1,.25,0,0],nev:.07};
 // pinta(m,{R,P,...}): uma malha no programa solido, com a luz da fossa. É o que FOSSA.B recebe
 const pinta=(m,o)=>{if(!m)return;const{set}=FP.ctx;if(o.par)usaT(tM);set(P.solido,{...PAD,amb:solido,...o});traca(m);if(o.par)usaT(tR)};
 // a barriga do barbante, em metros. Lido: no fundo, a cabine de 1,46 m mede 6 mm a menos (mergulhos.md). Conta: um fio de 44 cm que sobra 1,8 mm faz 17 mm de barriga, a raiz de 3/8 x fio x sobra
 const barriga=z=>Math.sqrt(.375*.4388*.4388*.006/1.46*Math.max(0,z)/10927);
 // quanta neve há: o que cai de cima vai sendo comido no caminho, e perto do chão a lama que anda sobe de novo (ajuste do jogo). A luz do farol aparece menos onde há menos neve
 const ralo=z=>1-.55*sm(900,6500,z)+.4*sm(9300,10600,z),fr=v=>((v%1)+1)%1,volta15=v=>mo(v+7.5,15)-7.5;
 // a poeira fina que faz o farol virar nuvem. Lido (Oguri e outros, 2013, fossa do Japão): a água clareia diante da câmera dos 6.400 m para baixo, e de uma vez nos últimos 30 m, onde a poeira fica em camadas de 30 a 50 m. Quanto em cada fundura é ajuste do jogo
 const turva=z=>(1-.85*sm(8120,8176,z)*(1-sm(8240,8700,z)))*(.5+.5*sm(440,500,z)*(1-sm(520,640,z))+.08*sm(900,2000,z)+.3*sm(6400,10300,z));
 // camadas mais leitosas, finas como a da água que esfria: fundura, grossura e força. Vê-se a de baixo chegando como um chão, e ela não é chão. A dos 10.898 m fica 30 m acima do fundo de verdade. O lugar das outras é ajuste do jogo
 const CAM_=[[133,3,.55],[3454,2.6,.8],[5393,3.2,1.1],[8942,2.6,.8],[9447,3,.9],[10898.6,2,.7]];
 const leite=z=>{let m=null,b=45;for(const c of CAM_){const q=Math.abs(c[0]-z);if(q<b){b=q;m=c}}return m};
 const pano=(n,z,k)=>{const q=mo(n,170);let m=null,b=40;for(const[a,f,g]of[[24,4,3.2],[71,3,2.2],[128,5,4]]){const y=mo(a-q+85,170)-85;if(Math.abs(y)<b){b=Math.abs(y);m=[z+y,g,f*k]}}return m};
 // o cabo anda com a neve. A cor das faixas precisa casar com a ponta, aos 200 m: a diferença é desfeita aos poucos, sem ninguém notar
 let lad_=1,golpe=-9;
 function cabo(d){const dn=d.neve-fN,dt=d.T-fT;fN=d.neve;fT=d.T;if(dt<0||dt>.5||Math.abs(dn)>3)fC=d.z;else{fC+=dn;const e=volta15(d.z-fC),k=Math.abs(dn)*(d.z>175?.6:.15);fC+=Math.max(-k,Math.min(k,e))}return volta15(fC)}

 // ---------- Um quadro ----------
 V.desenha=(d,olhar={},pnl={})=>{if(!FP.ok||!gl||!P.vidro)return false;const{set}=FP.ctx,W=FP.W,H=FP.H,asp=W/H,ft=Math.max(.6,.66/asp),t=d.T,cf=(k,p)=>typeof S!='undefined'&&S[k]!==undefined?S[k]:p,sw=cf('sway',1),leve=FP.leve;V.tri=V.chamadas=0;vq=0;if(lzA!==V.lz){lzA=V.lz;for(const k in P)set(P[k],{lz:lzA})}
  const z=d.z,navio=d.f=='navio',fora_=d.f=='conves',gan=d.f=='gancho',sobe=d.subindo,ton=d.cena=='tona'&&d.k==1,ps=Math.min(1,Math.max(0,+olhar.pes||0)),pk=d.pisca>.45?.05:1;
  // onde está a linha d'água, em metros acima dos olhos. No convés ela fica 4,2 m abaixo; no gancho, à distância que d.z diz; na volta o barco salta para fora, afunda de novo e boia com o vidro meio fora (ajuste do jogo)
  const n0=navio||fora_?-4.2:gan&&!d.k?-4.2+z*.3:ton?z-1.3*sm(0,.8,d.aux)-.9*Math.min(1,sw)*Math.sin(Math.min(1,d.aux/1.1)*PI)-d.onda*.35:z+(d.i<4?d.onda*.25:0);
  // com os olhos bem na linha d'água a malha da superfície cortaria a vista ao meio, e sobraria uma faixa chapada. Boiando, ou se está dentro ou se está fora: a passagem é num golpe, atrás da água que escorre
  if(ton){const q=n0<0?-1:1;if(q!=lad_){lad_=q;golpe=d.aux}}else{lad_=1;golpe=-9}
  const ny=ton?lad_*Math.max(.62,Math.abs(n0)):n0,ar=ny<0,zz=Math.max(0,ny);
  const bal=d.bal*sw,g=d.gira*PI/180,apa=1-d.apagado,c0=FOSSA.chaoEm(d),alt=c0===null||d.i==11&&d.k>1?99:Math.max(0,c0);
  // atitude do barco: balanço da onda, e quase nada no fundo. Solto do cabo aos 123 m, ele mergulha de nariz. Perto da tona ele pende de nariz para cima, até o peso de arranque cair: é o que deixa ver o navio indo embora e, na volta, a luz chegando (ajuste do jogo). Perto do chão, um pouco para baixo: senão o painel tapa o que está a 3 m. Na beirada ele baixa mais, e a pessoa vê a quina passar por baixo e não vê nada depois dela
  const perto=d.i==10?1:d.i==11?1-sm(0,8,d.parede):d.i==9||d.i>11&&d.i<17?1-sm(2,9,alt):0,beiral=d.i==10?(1-sm(3.5,11,d.borda))*sm(-3.2,-.8,d.borda):0,nariz=ar&&!ton?gan?-.05:0:ton?.1:(.26+.15*sm(5,19,zz))*(1-sm(60,118,zz))-.1*perto-.4*beiral+(d.i==5?-.2*sm(.8,1.7,d.t)*(1-sm(3.5,9,d.t))*Math.min(1,sw):0);
  const emp=d.i==5||d.i==6?sm(198,208.5,zz)*(1-sm(215,231,zz)):0,N=vezes(giro(g,0,0),giro(Math.sin(t*.11)*.02*(.15+Math.abs(bal)),-.06+nariz+bal*.05+Math.sin(t*.37)*.006+(ton?Math.sin(t*1.1)*.05*sw:0)+1.05*emp*(d.modo=='calmo'?.45:1),bal*.06+Math.sin(t*.29+1)*.006+(ton?Math.sin(t*.83+1)*.06*sw:0)+d.tranco*.02*Math.sin(t*41)*cf('trem',1)));
  // a cabeça: gira dentro da cabine, e os olhos andam um pouco para o lado contrário, como quem procura ver mais longe pela vigia. Depois da ponta do cabo é o barco que empina, e a pessoa vai junto
  const oy=olhar.y||0,op=olhar.p||0,HC=giro(oy,op-BAIXA*ps,0),C=vezes(N,HC),olho=[-.14*Math.sin(oy),-.14*Math.sin(op)-.03*ps,.03*ps];
  // com o relógio correndo a cabine treme, e a porca bate no barbante. O tremor anda de ponto inteiro em ponto inteiro: no meio do caminho as letras do painel perderiam uma linha
  {const q=sm(3,24,Math.abs(d.vv||0))*(d.i>5&&!sobe?1:0)*cf('trem',1);const u=.6*ft/H;olho[0]+=Math.round(.0011*q*Math.sin(t*57)/u)*u;olho[1]+=Math.round(.0014*q*Math.sin(t*71+1)/u)*u}
  // a cor da água. O alto do quadro cai mais devagar que o resto: é de lá que vem a última luz. Sempre caindo. Embaixo, nos primeiros 200 m, ainda é azul: um azul que não acaba em nada. Perto do chão, o que ele devolve do farol clareia o lado de baixo, e é assim que se sabe dele antes de vê-lo
  const FZ=[mix(.9,.962,ps),mix(.993,.9985,ps)],li=d.farol*(d.lus===undefined?1:d.lus)*apa*(navio?0:1)*pk,tre=sm(3,24,Math.abs(d.vv||0))*(d.i>5&&!sobe?1:0)*cf('trem',1),pn=(pnl.luz===undefined?1:pnl.luz)*apa*(1-.85*d.escuta)*(pk<1?.55:1),ca=corAgua(zz),q6=sm(20,600,zz),cla=li*(1-sm(2,19,alt))*(d.i==10?sm(5,16,d.borda):1);
  // da tona até o escuro o azul da altura dos olhos fica um pouco mais aceso do que a conta manda: é ele que fica atrás de tudo que passa, e com a sala clara o que é preto some se o fundo também for. O preto continua onde estava, e o azul continua só caindo (ajuste do jogo, medido com 2% de claridade da sala por cima da tela)
  const az=1+(.27*sm(0,240,zz)+.14*sm(400,600,zz))*(1-sm(560,800,zz));
  let wt=ca.map(v=>v*1.7*Math.pow(2.75,q6)+.003),wh=ca.map((v,i)=>v*.5*az*Math.pow(2.7,q6)+[.003,.011,.021][i]+cla*[.008,.017,.018][i]),fb_=.13+.24*Math.exp(-zz/110),wb=ca.map((v,i)=>v*fb_*[.5,.8,1][i]+[.002,.006,.012][i]+cla*[.1,.19,.19][i]);
  // na ponta do cabo o barco empina e a vigia vê o alto. Ali o alto escurece junto: a água nunca clareia enquanto se desce
  if(emp)wt=wt.map((v,i)=>mix(v,wh[i]*.97,sm(0,.3,emp)));
  if(ar){wt=[.2,.47,.78];wh=[.74,.87,.93];wb=[.5,.66,.74]}
  if(!ar)wb=wb.map(v=>v*(1+ps*(1-cla)));
  if(d.apagado){const k=.04+.96*apa;for(const w of[wt,wh,wb])for(let i=0;i<3;i++)w[i]*=k}
  // quem olha para os pés leva as lâmpadas junto: são outras duas, embaixo do barco. Entre a parede e o chão elas balançam devagar, e a luz varre o vazio sem achar nada
  const bf=d.i==12?sm(0,5,d.t)*(1-sm(3,9,alt))*Math.min(1,sw):0,NL=vezes(N,giro(.1*bf*Math.sin(t*.83),-1.134*ps+.07*bf*Math.sin(t*.61+1),0)),LA=[-1,1].map(s=>roda(NL,[s*mix(1.35,.7,ps),mix(1,.35,ps),mix(1.1,.1,ps)])),LD=[1,-1].map(s=>[s*mix(.2,.07,ps),mix(-.24,.0,ps),1]).map(v=>{const l=Math.hypot(...v);return roda(NL,v.map(q=>q/l))}),OL=[0,0,0];
  U={C,cp:roda(N,olho),ft,asp,wt,wh,wb,nad:mix(.16,1.1,cla),fa:[...LA[0],...LA[1]],fd:[...LD[0],...LD[1]],fk:li*FK*mix(1,mix(.24,.62,sm(.3,3.5,alt))*(d.i==11||d.i==10?1+4*sm(1,2.4,-d.borda):1),ps),fe:mix(.42,.7,ps),fz:[mix(.72,mix(.1,.8,sm(0,2.2,Math.max(0,alt))),ps),mix(.97,.995,ps)],ras:0,ru:7,tl:7,z,N,ca,ar,ps};
  const fora=ar?[.86,.94,1]:ca.map((v,i)=>v*mix(1.3,.9,sm(120,260,zz))*apa+li*[.08,.13,.14][i]+cla*.06),cima=(1-d.tampa)*(d.i<2&&!sobe?1:0);
  gl.activeTexture(gl.TEXTURE7);painel(d);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);

  // 1. cabine: fica parada, e tapa a água. Só o buraco do vidro paga o resto. Ela tem uma faixa de profundidade só dela: nada lá de fora entra, nem a linha d'água
  // O corpo balança dentro dela: num tranco é a cabine que anda na frente dos olhos, e o mar lá fora quase não
  const so=(d.so||0)*.0125*cf('trem',1)*Math.min(1,sw)*(cf('susto',1)?1:.6);gl.depthRange(0,.05);Object.assign(cab,{C:HC,cp:[olho[0],so+olho[1],olho[2]],ft,asp});const vira=Math.abs(oy)+Math.abs(op)+ps>.004;
  if(!fora_){const{pw,ph,pxx,bx,b,...l}=V.lugar(W,H),de=Math.round(-so/.25/ft*H/2),py=l.py+de,by=l.by+de,esc=d.escuta>.72?1:pn,cz=pn*.9+.03,br=.3*cz+.32*cima+.05*(ar?1:ca[2]);
   // o bilhete fica à esquerda do painel, ou embaixo dele no telefone em pé. Aos 8.178 m ele clareia um pouco: quem está dentro olha para ele (ajuste do jogo)
   const kx=d.apagado>.5||d.escuta>.72?1.15+V.lz:.02+1.03*esc,ky=.03+.5*pn+.3*cima+.42*li*sm(8166,8175,z)*(1-sm(8181,8215,z)),bor=[br*.5,br*.58,br*.54];
   // com a resolução baixa (FP.nivel), quem põe os dois na tela é fossa-tela.js, no tamanho de sempre: V.pin diz a força de cada um
   V.pin={kx,ky,bor,de:de/H,em:(x,y)=>{const v=[x*ft*asp*.25,y*ft*.25,.25].map((q,i)=>q-olho[i]),q=[0,1,2].map(j=>HC[j*3]*v[0]+HC[j*3+1]*v[1]+HC[j*3+2]*v[2]);return q[2]>.02?[q[0]/q[2]/ft/asp,q[1]/q[2]/ft]:null}};if(!pnl.fora){usaT(tP);const fi=vira?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fi);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,fi);set(P.painel,{C:HC,ft,asp,pl:[...olho,.25],ret:[(pxx+pw/2)/W*2-1,(py+ph/2)/H*2-1,(pw+2*b)/W,(ph+2*b)/H],re2:[(bx+BW/2)/W*2-1,(by+BH/2)/H*2-1,BW/W,BH/H],vir:[1+2*b/pw,1+2*b/ph],kp:[kx,ky,0],bor,tl:7});traca(M.dois);V.ret=[pxx,H-l.py-ph,pw,ph,W]}
   // com tudo apagado, a beirada do acrílico guarda um resto do verde dos ponteiros: sem ela não se sabe onde está a janela
   const escu=Math.max(sm(.5,1,d.apagado),d.f=='estalo'&&d.estalou?1-li:0,.8*d.escuta);
   usaT(tR);const fo=ar?fora:fora.map(v=>v*1.15);set(P.cabine,{...cab,fora:fo,fo2:escu>.01?fo.map((v,i)=>v+escu*[.5,1,.75][i]*(.007+.03*V.lz)):fo,pai:[.5*cz,.67*cz,.54*cz],cima:[.95*cima,.98*cima,.92*cima],pn,ru:7,jan:[0,0,.5],cla:ar?.42:1,alv:sobe?1:Math.min(1,olhar.ve||0),fio:(Math.max(1,Math.round(.0018*H/(.553*ft)))+.04)*.2765*ft/H-.0009,bar:barriga(z)+.004*(d.osc||0)*Math.sin(t*7.3)+.0022*tre*Math.sin(t*83),mv:[.0022*tre*Math.sin(t*61)+Math.sin(t*1.9)*.0016*(.3+Math.abs(bal))+Math.sin(t*5.3)*.014*(d.osc||0),.05*d.porca+.003*tre*Math.abs(Math.sin(t*37)),Math.cos(t*4.1)*.01*(d.osc||0)]});{const m=M.cabine,[a,b,c]=m.cor;V.baixa=op-BAIXA*ps-Math.atan(ft)<-.6;m.de=op-BAIXA*ps+Math.atan(ft)<-.2?a:0;m.n=(V.baixa?c:b)-m.de}traca(M.cabine)}

  // 2. sólidos lá fora, do mais perto para o mais longe
  usaT(tR);gl.depthRange(.05,1);solido=ar?[1,1,1]:ca.map(v=>v*.6);if(li&&alt<3||d.i==11)solido=solido.map((v,i)=>v+li*[.02,.024,.021][i]);set(P.solido,U);const B=FOSSA.B;
  if(ar){// o convés sai de baixo, para a esquerda; o costado fica ali enquanto se desce
   if(navio||fora_||gan){const k=gan?sm(4.2,d.modo=='curto'?8.6:10,d.t):0;pinta(M.conves,{P:[-12.6*k,ny+4.2,.5*k],nev:.0004,gr:[.09,.4,.25,0]});if(k<.8)tripula(d,t,[-12.6*k,ny+4.2,.5*k]);if(fora_)pinta(M.mesa,{gr:[.5,1.5,.25,0],nev:0})}
   else if(ton)pinta(M.naviozinho,{P:[9,ny+.1,62],R:giro(.5,0,0),nev:.006,gr:[.3,1,.1,0]})}
  else if(!sobe){
   const pertinho=[.85*Math.exp(-.07*zz),1.0*Math.exp(-.03*zz),1.1].map((v,i)=>Math.max(ca[i]*[.55,1.1,1.7][i],v*ca[2]*1.35)+.006),ag=d.f=='queda1'?1:gan?0:sm(0,1,d.t/2.4),ir=d.f=='queda1'&&d.k>1?d.aux:0,ac_=d.f=='queda1'&&!d.k?1:0,solta=ir?0:1;
   // a mergulhadora: espera perto da boia, vem até o vidro, e nada embora para o lado do navio quando larga
   if(d.i<4&&z<26){const s=sm(0,2.2,ir),a=mix(PI+.22,.9+T2*0,s);const Rg=giro(a,mix(.02+(1-ag)*.1,.28,s),mix(.1+ac_*Math.sin(t*5)*.14,0,s)),Pg=[mix(2.3,.4,ag)+ir*.5*s,(ir?ny-4.2:0)+mix(.9,.06,ag)+Math.sin(t*.9)*.05+ir*.1,mix(6.5,1.95,ag)+ir*.42*s],qg={nev:.035,amb:pertinho,gr:[1.2,3,.1,0]},tb=d.modo=='curto'?1.9:2.5,bt=d.f=='boia'?Math.exp(-Math.pow((d.t-tb)/.16,2))+Math.exp(-Math.pow((d.t-tb-.42)/.16,2)):0,ac2=Math.max(ac_,ir?1-s:0);pinta(M.gente,{R:Rg,P:Pg,nado:[.16,-t*4.4,2.1,-.3],...qg});
    // uma mão no vidro: ela bate duas vezes, e acena antes de largar. A outra rema para a onda não levá-la
    for(const[m,o,g]of[['nado1',[.2,0,.24],giro(.25*ac2*Math.sin(t*6.5)+.06*Math.sin(t*1.3),.1*Math.sin(t*.9)-.35*bt-.5*ac2,0)],['nado2',[-.2,0,.24],giro(.3*Math.sin(t*1.7),.35*Math.sin(t*1.7+1),.2*Math.sin(t*1.7+.5))]])pinta(M[m],{R:vezes(Rg,g),P:roda(Rg,o).map((v,j)=>v+Pg[j]),...qg})}
   if(d.i<7&&z<246){
    // a deriva afasta o barco do cabo antes do fim: colada no vidro a ponta passaria num susto. A três metros e meio, quem olha para os pés a vê vir de longe, pendurada no vazio
    const y=cabo(d),e=z-200,am=pertinho.map(v=>v*mix(1,1.5,sm(150,190,z))*(1+1.3*ps)),af=sm(140,178,z),X=gan?mix(-1.5,-.62,sm(0,3.4,z)):mix(-.62,-.95,af),Z=mix(1.35,3.5,af)+.1*Math.sin(t*.5)*af,nv=mix(.05,.035,af);pinta(M.cabo,{P:[X,z>186?e+20:y,Z],nev:nv,amb:am,gr:[2,6,.15,0]});if(z>170)pinta(M.ponta,{R:giro(t*.05,0,0),P:[X,e,Z],nev:nv,amb:am})}
   if(d.i<4&&z<40){const p=ir?Math.exp(-ir*.5)*Math.cos(ir*1.6):sm(1.5,3.6,z);pinta(M.boia,{R:giro(.3,-.4*p,.1*p),P:[.72,ny-.05,2.7],nev:.03,amb:pertinho,gr:[.6,2,.15,0]})};
   // o navio começa colado à esquerda e vai ficando para trás
   if(z<(FP.leve?128:190)){const q=sm(0,1,gan?z/4*.12:d.i==2?.12+Math.min(20,d.t)/20*.6:.72+Math.min(8,ir)/8*.28);pinta(M.casco,{R:giro(q*1.15,0,0),P:[mix(-12.4,-9,q),ny,mix(-7,26,q)],nev:.013,smb:.55+Math.min(.45,zz*.0035),amb:ca.map(v=>v*.9),gr:[.06,.21,.4,0]})}}
  // o patamar, a beirada e a parede. No fim da parede o relógio corre: a fundura de d.z já não serve, e ela passa na velocidade da água e recua até a luz não chegar nela
  const re=d.f=='parede'&&d.k>1?d.tr:0,yl=(re?d.z1+d.neve-d.n1:z)-FOSSA.LUGAR.pat-OLHO,zl=d.borda-re*re*.055;
  if(d.i==9&&alt<32||d.i==10||d.i==11&&zl>-11){if(yl<(ps>.6?.5:5.3))pinta(M.beira,{P:[0,yl,zl],...TERRA,par:1});
   // a pedra repete a cada 12 m, e por isso a queda não acaba
   if(d.i>9&&d.borda<-.7){const lo=Math.min(leve?.9:9,re*re*.05),so=(ps>.45?-13:-7)-.6*lo,ci=(ps>.6?-2.4:4)+.5*lo;for(let k=Math.max(0,Math.floor((yl-.3-ci)/12));k<99;k++){const y=yl-.3-12*k;if(y<so)break;pinta(M.muro,{P:[0,y,zl],...TERRA,gr:[.61,.17+.05*((k*7)%4),0,0],par:2,nev:.05+re*.006,smb:1})}}
   if(d.tor>=0&&d.tor<14){const q=torr(d,yl,zl),r=d.tor*.8;pinta(M.torrao,{R:giro(r,r*.7,r*.3).map(v=>v*1.25),P:q,...TERRA,par:1,nev:.05})}}
  if(d.i==12)procura(d,z);
  if(d.i>=12&&d.i<17&&alt<(d.i==12?13.5:24)){const x=-(d.px||0),zc=-(d.pz||0),fl={...TERRA,par:1,amb:solido.map((v,i)=>v+cla*[.045,.055,.05][i])};pinta(M.chao,{P:[mo(x+6,12)-6,-alt-OLHO,mo(zc+6,12)-6],...fl});if(alt<9&&zc>-16)pinta(M.riscos,{P:[x,-alt-OLHO,zc],...fl})}
  if(B&&B.desenha)B.desenha(d,U,pinta);

  // 3. água por trás de tudo, e a superfície
  gl.depthFunc(gl.LEQUAL);set(P.agua,U);traca(z>1300?M.liso:M.agua);// lá embaixo o fundo é um preto só: quatro cantos bastam
  if(ny<150){const q=Math.exp(-zz*.011),s=d.i<2||fora_?[.42,.72,-.55]:[-.34,.5,.8],l=Math.hypot(...s);set(P.tona,{...U,nk:ar?.0035:.013,on:[(t*.3)%40,d.i<2||fora_?-(t*.5)%40:0,(t%80)*.7854,ny],ceu:ar?[.66,.82,.9]:[.5,.84,.96].map(v=>v*q),sol:[1,.96,.84].map(v=>v*q),ver:ar?[.02,.115,.2]:[.03,.14,.2],sd:[-.34,.42],sv:s.map(v=>v/l)});traca(M.tona)}
  // 4. o que é só luz soma; a lama tapa
  gl.depthMask(false);gl.enable(gl.BLEND);
  if(ar&&ps<.5){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);set(P.lama,{...U,des:[1,1,(t*.0005)%1,0]});traca(M.cumulo)}
  // pelos pés, com o chão colado, a lâmina do feixe apareceria cortada por ele
  let qd=0;
  if(!ar){if(zz<120)raios(zz,t);
   // a água acesa pelo farol, no lugar dos dois fachos lisos que havia: nas bordas ela brilha, e no meio fica o buraco
   // Caindo depressa, as camadas da água viram panos de poeira que sobem de encontro ao barco como um chão, e ele passa por dentro (ajuste do jogo)
   qd=d.cena=='corre'&&(d.i==7||d.i==9)&&z>1200?sm(3.5,8,Math.abs(d.vv||0)):0;const ly=qd>.02?pano(d.neve,z,qd):leite(z),lq=ly?ly[2]*(1-sm(26,42,Math.abs(ly[0]-z))):0;if(li>.01||lq>.01&&zz<300){
    const tu=turva(z)*(1+.7*ps)*(d.f=='cade'?mix(1,.5,sm(10900,10902.5,z))*mix(1,1.5,sm(10908,10916,z)):1)*(c0!==null?mix(1,sm(1,7,c0),ps):1)*(d.i==11?mix(.5,.16,ps):d.i==10?mix(1,mix(.5,.16,ps),1-sm(-.6,1.2,d.borda)):1);
    set(P.bruma,{...U,fz:FZ,tu:[tu,lq,ly?z-ly[0]:99,ly?ly[1]:1],ca:ca.map((v,i)=>v*[.3,.42,.5][i])});
    gl.blendFunc(gl.ONE,gl.ONE);traca(M.bruma)}
   if(vq){gl.bindBuffer(gl.ARRAY_BUFFER,M.veu.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,vb.subarray(0,vq));M.veu.usa=vq/9;vq=0;gl.blendFunc(gl.ONE,gl.ONE);set(P.feixe,{...U,des:[1,1,0,0]});traca(M.veu)}}
  const lam=d.lama*(d.i==10?sm(1,5,d.borda):1);if(lam>.02&&alt<8&&FP.nivel<4){if(Math.abs(t-nuv.t)>.1||li!=nuv.l){nuv.t=t;nuv.l=li;nuvem(C,d,lam,li,t,-alt-OLHO);gl.bindBuffer(gl.ARRAY_BUFFER,M.nuvem.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,vb.subarray(0,vq));M.nuvem.usa=vq/9;vq=0}if(M.nuvem.usa){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);set(P.lama,{...U,des:[1,1,(t*.004)%1,-(t*.006)%1]});traca(M.nuvem)}}
  // a lama que o barco soltou ao passar escorre da quina como fumaça, e a poeira que o torrão deixa atrás dele
  if((d.i==10||d.i==11&&re<4)&&d.derr>0&&d.derr<26){nuv.t=-9;escorre(d,li,t,yl,zl);if(vq){gl.bindBuffer(gl.ARRAY_BUFFER,M.nuvem.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,vb.subarray(0,vq));M.nuvem.usa=vq/9;vq=0;gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);set(P.lama,{...U,des:[1,1,0,0]});traca(M.nuvem)}}
  // 5. neve: anda com d.neve, na velocidade de verdade, e mais depressa quando o relógio corre. Parada, são flocos; passando, riscos que apontam para onde se cai. Duas camadas: a que passa perto do vidro e uma poeira longe, que dá o tamanho do vazio
  gl.blendFunc(gl.ONE,gl.ONE);const tam=H/ft/2,pa=(m,n,o)=>{if(n<1)return;m.usa=Math.min(m.n,Math.round(n));set(P.pontos,{...U,fz:FZ,jun:.11,viv:[0,1],...o});traca(m,o.ras?gl.LINES:gl.POINTS)},va=Math.abs(d.vv||0),cor_=sm(.9,2.2,va)*(d.i>4||sobe?1:0);
  const ban_=d.i==6?Math.exp(-Math.pow((z-502)/17,2)):0;if(!ar){const cego=zz>700&&li<.01,cx=zz<60?12:cego?3:zz>700?11:7,cr=zz>700&&!cego?10:7,ban=ban_,am=zz<750?ca.map((v,i)=>v*[2.4,2.7,2.3][i]*mix(1,2.6,q6)+[.004,.008,.011][i]*(1-sm(500,750,zz))):cego?[.03,.045,.04].map(v=>v*pn*(1+5*tre)):OL,an=c=>[fr(t*.0004-(d.px||0)/c),fr(d.neve/c),fr(-t*.0006-(d.pz||0)/c)];
   // na queda comprida entra uma segunda, mais rala e colada no vidro: é a que passa maior e mais depressa
   if(cor_>.02)for(const[c,n,de,f]of qd>.02&&!cego?[[8,1,0,3.6],[4,.5*qd,.31,2]]:[[cr,1,0,1]]){M.ra.n=6*Math.round(M.ra.nt/6*n*(cego?.4:1)*(qd?1:Math.max(.9,ralo(z)))*cor_);set(P.rastro,{...U,fz:FZ,jun:.11,cx:[c,c,c],ct:[0,0,0,c/2],an:an(c).map((v,i)=>fr(v+i*.17+.4+de)),tp:[t%80,1.25*ft/H,(zz>700?2.6:1.5)*f,0],ras:va*.022,per:[.3,.9],amb:am});traca(M.ra)}
   // no escuro, caindo: um ou outro bicho bate no casco, acende e fica para cima, até onde alguém viu brilho
   // na volta é a mesma coisa, mais rala: a água preta passando de baixo para cima sem nada para ver parecia tela desligada
   if((d.i==7&&!sobe||d.cena=='vazio')&&li<.5&&va>3&&z>600){const b=sm(3,7,va)*(1-li*2)*(sobe?.25+.5*(1-sm(3600,8200,z)):1-sm(5700,6150,z));if(b>.02&&sobe){const o=roda(C,[0,0,2.6]);pa(M.po,80+420*(1-sm(3600,9200,z)),{cx:[6,4.6,5],ct:[...o,5],an:an2(d,6,4.6,5,o),tp:[t%80,tam*9,0,0],viv:[.4,.42],per:[.5,1],amb:[.25*b,1.2*b,1.9*b],fk:0})}
    else if(b>.02)pa(M.fa,70,{cx:[6,6,6],ct:[0,0,0,3],an:an(6),tp:[t%80,tam*7,0,0],viv:[.5,.3],per:[.4,1],amb:[.2*b,.95*b,1.3*b],fk:0})}
   if(d.tor>.2&&d.tor<11){const q=torr(d,yl,zl),h=Math.min(2.6,d.tor*.9);pa(M.po,leve?90:160,{cx:[.34+h*.12,h,.34+h*.12],ct:[q[0],q[1]+h*.5,q[2],22],an:[0,fr(d.tor*.1),0],tp:[t%80,tam*1.5,2.2,0],per:[.3,.8],amb:OL})}
   if(d.i>3||sobe||z>5.5)pa(M.po,(cego?260:leve?1150:2600)*(1-.72*cor_)*(1-sm(3,6,va))*(1+.45*ban)*ralo(z)*(z<30?.7:1)*(d.i<4&&!sobe?sm(5.5,8,z):1),{cx:[cx,cx,cx],ct:[0,0,0,cx/2],an:an(cx),tp:[t%80,tam*(zz>700?2.1:1.55),zz>700?2.8:1,ban*.9*Math.max(.3,li)],per:[.14,.42],amb:am});
   if(zz>60&&alt>20&&!cego&&FP.nivel<3&&cor_<.6)pa(M.po,(leve?420:1300)*ralo(z),{cx:[20,20,20],ct:[0,0,0,10],an:an(20).map((v,i)=>fr(v+i*.31+.2)),tp:[t%80,tam*1.9,zz>700?3:1.5,0],per:[2.6,4],amb:am.map(v=>v*1.3)})}
  if(d.i==12&&z>LA0&&z<LA0+10){const e=(z-LA0)/.85,y=5-1.62*e;for(const[n,a,b,c,v]of[[leve?90:170,3,9.5,2.8,3.6],[leve?170:330,1.35,5,1.3,4.6]])pa(M.po,n,{cx:[a,b,c],ct:[1.15,y+(b-5)*.4,1.5,30],an:[fr(t*.012),fr(-e*.03),0],tp:[t%80,tam*v,.55,0],per:[.4,.8],amb:OL})}
  // a camada de bichinhos dos 500 m: pontos maiores, perto do vidro, que se abrem para os lados quando o barco chega
  if(ban_>.03){const o=roda(C,[0,0,1.75]);pa(M.po,leve?520:800,{cx:[3.4,2.6,2.8],ct:[...o,3],an:an2(d,3.4,2.6,2.8,o),tp:[t%80,tam*2.9,.8,1.1],per:[.35,.8],amb:ca.map((v,i)=>v*[8,8.5,6.5][i]*ban_)})}
  // bolhas: a coluna do cilindro da mergulhadora e a nuvem de quem acabou de entrar na água
  if(!ar&&!sobe&&d.i<4&&z<5.5){const ent=gan?1-sm(1,4,z):0,ir=d.f=='queda1'&&d.k>1?d.aux:0;if(ent>.01)pa(M.fa,300*ent,{cx:[3,3.4,2.6],ct:[0,.5,1.35,9],an:[fr(Math.sin(t*1.3)*.012),fr(t*.26+z*.3),0],tp:[t%80,tam*4.4,0,0],per:[.3,.6],amb:[1,1.35,1.4]});else pa(M.fa,46,{cx:[.45,5.5,.45],ct:[.62+ir*.5,(ir?ny-4.2:0)+2.6,2.1+ir*.42,9],an:[0,fr(t*.14),0],tp:[t%80,tam*3,0,0],per:[.3,.6],amb:ca.map(v=>(v*1.7+.1)*(1-sm(4.9,5.5,z)))})}
  // o ar que sai do tanque quando ele enche: sobe rente ao vidro, e mais depressa quando o barco cai
  if((d.f=='agua'||d.f=='queda2')&&d.tq>0&&d.tq<1){const k=sm(0,.06,d.tq)*(1-sm(.6,1,d.tq)),o=roda(C,[0,0,1.5]);pa(M.fa,300*k,{cx:[2.6,3.4,2],ct:[...o,9],an:[fr(Math.sin(t*.9)*.01),fr((d.neve+t*.42)/3.4),0],tp:[t%80,tam*5.5,0,0],per:[.35,.7],amb:ca.map(v=>v*3+.13)})}
  // o pó que o tranco solta do teto da cabine: cai devagar, na frente do vidro
  const te=d.t-FOSSA.VEM;if(d.f=='estalo'&&te>0&&te<11&&d.falha!='voz'){const k=Math.min(1,te*6)*(1-sm(5,11,te));gl.depthRange(0,.05);pa(M.fa,150,{C:CINZA,cx:[.46,.42,.12],ct:[0,.05,.2,3],an:[fr(Math.sin(t*.5)*.02),fr(-te*.11),0],tp:[t%80,tam*.3,0,0],per:[.01,.03],amb:[.95*k*pn,.88*k*pn,.66*k*pn],fk:0});gl.depthRange(.05,1)}
  // luz de bicho: uma de vez em quando com o farol apagado (V.faisca), e muitas na volta, cada uma na hora dela, mais um colar comprido. Nenhuma dura meio segundo, e o quadro nunca pisca inteiro
  if(tFa>t||tFa<t-9)tFa=-9;const q=t-tFa;if(q<.45&&tFa>=0){const f=Math.sin(q/.45*PI),o=roda(C,[0,0,1.25]);pa(M.fa,2,{cx:[1.5,1.1,1.5],ct:[o[0],o[1]+q*d.v,o[2],3],an:[fr(tFa*.37),fr(tFa*.71),fr(tFa*.13)],tp:[t%80,tam*10,0,0],viv:[.1,-1],per:[.1,.3],amb:[.35*f,1.5*f,1.9*f],fk:0})}
  if(d.cena=='luzes'){const k=sm(0,2,d.tr);{const o=roda(C,[0,0,2.6]);pa(M.po,leve?850:1500,{cx:[6,4.6,5],ct:[...o,5],an:an2(d,6,4.6,5,o),tp:[t%80,tam*9.5,0,0],viv:[.4,.42],per:[.5,1],amb:[.3*k,1.35*k,2.1*k],fk:0})}pa(M.colar,48,{cx:[20,20,20],ct:[Math.sin(t*.05)*.5,mo(d.neve*.35,13)-6.5,3.4,12],an:OL,tp:[t%80,tam*9,0,0],viv:[.5,.45],per:[.5,1],amb:[.25*k,.9*k,1.9*k],fk:0})}
  // 6. o acrílico e o reflexo do painel nele, quando fora está escuro. Logo depois de entrar na água, a linha d'água passa pelo vidro e a espuma custa a descolar
  // na tona, a água que desce do casco passa uma vez na frente do vidro, como um lençol branco, e sobram gotas
  // o bafo aparece quando a água esfria a cabine, e cada sopro abre um círculo embaixo, na frente da boca (ajuste do jogo)
  if(!fora_){const so=(t*.19%1)*5.26,frio=ar?0:(1-sm(3,6.5,FOSSA.temp(zz)))*(1-.5*d.limpo),en=gan&&d.k?ny<-.3?0:Math.exp(-zz*.9):ton?Math.max(Math.exp(-Math.max(0,d.aux-.25)*.9),Math.exp(-Math.max(0,d.aux-golpe-.12)*1.7)):0;const pv=ps>.5;set(P.vidro,{...cab,vm:pv?PV.m:[0,VZ[2],VZ[1]],vu:pv?PV.u.map(v=>v*PV.r):[0,VZ[0],0],fora2:fora,pin:[Math.max(d.pingo,ton&&ar?.85*Math.exp(-d.aux*.16):0),d.limpo*Math.exp(-d.lp/4),so<1.7?sm(0,1.7,so):Math.exp(1.7-so)],baf:[.135*pn,.17*pn,.16*pn,frio],gt:ton?d.aux*.35:d.pingo>.01&&!d.limpo?(t*.05)%40:0,tur:[.56,.64,.57].map(v=>v*(.03+.3*li*pn)).concat(ar?0:d.turvo||0),esp:[en,Math.max(-2,Math.min(2,(ny-VZ[2])/VZ[0])),ton?-.001-(d.aux*.3)%1:(t*.5)%1],ru:7});gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);traca(M.vidro);
   const rf=.03*pn*(1-sm(.08,.4,Math.max(...ca)))*(1-.55*li)*(ar||alt<9?0:1);if(rf>.002){gl.blendFunc(gl.ONE,gl.ONE);usaT(tP);const f=1/(.3*ft);set(P.painel,{C:HC,ft,asp,pl:[...olho,.3],ret:[0,(.04-.615*.215-so)*f,.4545*.215*f/asp,.1925*.215*f],vir:[-1,-1],kp:[rf,0,1]});traca(M.quadro)}}
  gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.depthRange(0,1);gl.bindVertexArray(null);usaT(null);return true};
 // os três do convés: um faz sinal para o guindaste, o do rádio fala com a mão livre quando a Nair fala, e o do fundo puxa cabo, mão depois de mão
 // quando a fita começa, os três param o que estão fazendo, se viram para a mesa e escutam
 function tripula(d,t,o){const fa=d.fala?1:0,es=d.mesa?d.mesa.id=='fita'?sm(3.4,5,d.mesa.t):d.mesa.id=='foto'?1-sm(1.5,3,d.mesa.t):0:0,s1=sm(-.2,.5,Math.sin(t*.55+1));[[-2.3,5.4,.3,'marujo',.25+.06*Math.sin(t*.9),mix(.3,2.5,s1)+.28*s1*Math.sin(t*4.2),.15+.3*s1*Math.cos(t*4.2)],[1.55,6.3,-.2,'marujo2',2.45+.05*Math.sin(t*1.3),.2+fa*(.7+.35*Math.sin(t*3.1)),.2],[-.15,8.6,.9,'marujo',1.05+.5*Math.sin(t*1.9),1.05-.5*Math.sin(t*1.9),.02]].forEach(([x,z,ry,m,a,b,r],i)=>{
  ry=mix(ry+.09*Math.sin(t*.43+i*2),[-.35,.2,-.02][i],es);a=mix(a,[.12,.1,.14][i],es);b=mix(b,[.1,.14,1.9][i],es);r=mix(r,[.1,.1,-.5][i],es);
  const R=giro(ry,(i==2?.1+.05*Math.sin(t*3.8):.02*Math.sin(t*.8+i))*(1-es),.02*Math.sin(t*.6+i)),P=[o[0]+x,o[1],o[2]+z],q={nev:.0004,gr:[.09,.4,.25,0]};pinta(M[m],{R,P,...q});for(const[s,g]of[[-1,a],[1,b]])pinta(M.braco,{R:vezes(R,giro(0,-g,s>0?r:i==1?.3:-.16).map(v=>v*(i==1&&s<0?.66:1))),P:roda(R,[s*.215,-.15,0]).map((v,j)=>v+P[j]),...q})})}
 // quanto andou uma caixa de pontos posta na frente de quem olha (o: o meio dela). Descontar o meio deixa cada ponto parado na água quando a vista vira
 const an2=(d,a,b,c,o)=>{const f=v=>mo(v,1);return[f((-(d.px||0)-o[0])/a),f((d.neve-o[1])/b),f((-(d.pz||0)-o[2])/c)]};
 // chame com a faísca que passo avisou: V.faisca(d.T)
 V.faisca=t=>{tFa=t};

 // "Cadê o fundo": o que passa pelo vidro entre a parede e o chão. A parede volta de um lado, perto, e vai embora de vez. Lama solta lá de cima desce mais depressa que o barco, e some embaixo sem ninguém ouvir bater
 const LA0=10903.2;
 function procura(d,z){const q=sm(10900.6,10904.4,z)*(1-sm(10905.6,10909.8,z));
  if(q>.02){const X=mix(8.5,2.5,q),y=mo(z-10890,12),fl={...TERRA,R:giro(-PI/2+.16*(1-q),0,0),par:2,gr:[.61,.2,0,0],nev:.085,smb:1};for(let k=0;k<2;k++)pinta(M.muro,{...fl,P:[X,y-12*k,1.5]})}
  const e=(z-LA0)/.85;if(e>0&&e<11)for(let i=0;i<(FP.leve?2:3);i++){const y=4.2-1.75*e+[0,-1.3,1.1][i]-i*.1*e,g=d.T*(1.1+i*.5)+i*2;if(y<3&&y>-15)pinta(M.torrao,{R:giro(g,g*.6+i,g*.3),P:[1.25-i*.42,y,1.15+i*.5],...TERRA,par:1,nev:.05})}}
 // raios de sol: fitas que descem da tona, abertas do lado do sol
 function raios(z,t){const k=Math.exp(-z*.026)*.3,D=[.3,-1,-.36];for(let i=0;i<14;i++){const g=i*2.399+.4,r=5+((i*7.13)%1)*3+i*.9,X=Math.sin(g)*r,Z=7+Math.cos(g)*r,w=.9+((i*3.7)%1)*1.6,a=k*(.35+.65*Math.abs(Math.sin(t*.35+i*1.7))),L=17+i%5*3,c3=[.5,.86,1],A=[X-w,z,Z],B=[X+w,z,Z],E=[X+D[0]*L-w*1.9,z+D[1]*L,Z+D[2]*L],F=[X+D[0]*L+w*1.9,z+D[1]*L,Z+D[2]*L],m=(a,b,q)=>a.map((v,j)=>mix(v,b[j],q)),m0=m(A,B,.5),m1=m(E,F,.5),at=q=>[m(A,E,q),m(m0,m1,q),m(B,F,q)],H3=[[at(0),a*.6,0],[at(.2),a,.07],[at(1),0,.3]];
   for(let j=0;j<2;j++){const[[p0,q0,r0],ka,ua]=H3[j],[[p1,q1,r1],kb,ub]=H3[j+1],x=i*.3+(t*.006)%1,y=x+.05;vv(p0,c3,0,x,ua);vv(q0,c3,ka,y,ua);vv(p1,c3,0,x,ub);vv(q0,c3,ka,y,ua);vv(q1,c3,kb,y,ub);vv(p1,c3,0,x,ub);vv(q0,c3,ka,y,ua);vv(r0,c3,0,x,ua);vv(r1,c3,0,x,ub);vv(q0,c3,ka,y,ua);vv(r1,c3,0,x,ub);vv(q1,c3,kb,y,ub)}}}
 // nuvens de tempo bom, longe: bolos de base reta. Ficam prontas na placa
 function cumulo(){const R=rede(16),f=(x,y)=>le(16,R,x,y);for(let i=0;i<15;i++){const a=(i*.618%1)*T2,e=.07+.5*Math.pow(f(i*1.7,3),1.5),D=118,n=3+i%3,lg=7+11*f(i*2.3,8);for(let j=0;j<n;j++){const b=a+(j-(n-1)/2)*lg*.0052+.01*f(j*3,i),s=lg*(.55+.5*f(i*3,j*2))*(j==0||j==n-1?.6:1),cy=e*D,P_=(x,y)=>[Math.sin(b)*D+Math.cos(b)*x,cy+y,Math.cos(b)*D-Math.sin(b)*x];let an=null;const u0=i*.37+j*.13,v0=i*.21;
   for(let k=0;k<=10;k++){const h=k/10*T2,x=Math.cos(h)*s,y=Math.sin(h)*s*(Math.sin(h)<0?.16:.62),cr=Math.sin(h)<-.1?[.7,.79,.86]:[1,1,.99],q=[P_(x,y),cr,u0+x*.014,v0+y*.02];if(an){vv(P_(0,s*.12),[.97,.98,.98],1.25,u0,v0);vv(an[0],an[1],0,an[2],an[3]);vv(q[0],q[1],0,q[2],q[3])}an=q}}}}
 // lama levantada: bolos baixos e largos, e fitas que nascem do nada rente ao chão, sobem devagar e entortam. Refeita 10 vezes por segundo
 // o torrão: pega velocidade em meio segundo e desce a 1,2 m/s (estimado, para um punhado de lama frouxa de um palmo)
 const torr=(d,yl,zl)=>{const s=d.tor;return[.35,yl-.12-1.2*(s-.5*(1-Math.exp(-s*2))),zl+qui(.35)+.22+.05*s+.06*Math.sin(s*1.7)]};
 // fitas de lama que descem da quina, cada uma com o seu comprimento, rente à pedra. Elas se abrem e somem
 function escorre(d,li,t,yl,zl){const n=FP.leve?4:6,S=7,tom=q=>{const r=Math.hypot(...q),e=U.fk*.5*li/(1+r*r*.05);return[.92,.9,.78].map((v,j)=>Math.min(.8,v*e*.3*Math.exp(-[.13,.05,.03][j]*r*1.8)))};
  for(let i=0;i<n;i++){const x=[.3,-.55,1.3,-1.5,2.2,-2.4][i],L=Math.min(6.5-i*.5,Math.max(0,d.derr-i*.35)*.62),al=(.85-i*.08)*(1-sm(9+i*1.5,16+i*2,d.derr)),z=zl+qui(x)+.16,o=i*.37;if(L<.15||al<.02)continue;let an=null;
   for(let k=0;k<=S;k++){const q=k/S,y=yl-.02-q*L,w=.1+.12*i%.07+.34*q*Math.sqrt(L),X=x+Math.sin(q*4+i*2+t*.4)*.09*q*L*.4,Z=z+.1*q*L*.5+.05*Math.sin(q*5+t*.6+i),c=tom([X,y,Z]),a=al*sm(0,.12,q)*Math.pow(1-q,.8),v=q*L*.11-t*.045,nn=[[X-w,y,Z],[X,y,Z+w*.5],[X+w,y,Z],c,a,v];
    if(an)for(const m of[0,2]){const u=o+(m-1)*.11;vv(an[m],an[3],0,u,an[5]);vv(an[1],an[3],an[4],o,an[5]);vv(nn[1],c,a,o,v);vv(an[m],an[3],0,u,an[5]);vv(nn[1],c,a,o,v);vv(nn[m],c,0,u,v)}an=nn}}}
 function nuvem(C,d,la,li,t,y0){const Cx=C.slice(0,3),Cy=C.slice(3,6),f=1-la*.6,n=FP.leve?6:9,tom=(p,r)=>{const q=Math.hypot(...p),lz=FK*.4*li*(.2+.8*sm(.9,2.6,r))/(1+q*q*.06);return[.92,.9,.78].map((v,j)=>Math.min(.95,v*lz*.42*Math.exp(-[.13,.05,.03][j]*q*1.7)))},G=d.gira*PI/180;
  for(let i=0;i<n;i++){const g=G-.95+i*2.1/n+Math.sin(i*5.1)*.1,r=(1.7+(i*37%11)/11*2.2)*(.6+.4*f),s=1.6*(.5+.6*f),p=[Math.sin(g)*r,y0+.3*(.35+.65*f)+Math.sin(t*.1+i)*.04,Math.cos(g)*r+.4],cor=tom(p,r),al=.8*Math.min(1,la*1.3),e=(a,b)=>p.map((v,j)=>v+Cx[j]*a*s+Cy[j]*b*s*(b<0?.16:.42));let an=null;for(let k=0;k<=7;k++){const h=k/7*T2,q=e(Math.sin(h),Math.cos(h)),uu=[i*.37+Math.sin(h)*.13,i*.21+Math.cos(h)*.1];if(an){vv(e(0,0),cor,al,i*.37,i*.21);vv(an[0],cor,0,...an[1]);vv(q,cor,0,...uu)}an=[q,uu]}}
  for(let i=0;i<n;i++){const g=G-.8+i*1.8/n+Math.sin(i*3.7)*.12,r=2+(i*53%7)/7*1.9,al=(.3+.95*la)*Math.min(1,la*2)*(.7+(i*29%5)*.09),alt=(1+(i*31%7)/7*1.3)*(.3+.7*f),lg=.15+.3*f,o=[Math.sin(g)*r,y0+.02,Math.cos(g)*r+.4],cor=tom(o,r).map(v=>Math.min(.95,v*1.35));let an=null;
   for(let k=0;k<=7;k++){const q=k/7,dx=(Math.sin(q*3.4+i*1.9+t*.07)*.2+Math.sin(q*7.5+i*2.3+t*.05)*.11)*q*(.5+.5*f)*alt,w=lg*(.85+.9*q-.7*q*q),y=q*alt,a=al*Math.pow(1-q,1.2)*Math.pow(Math.min(1,q*2.6),2)*1.15,pt=c=>o.map((v,j)=>v+Cx[j]*(dx+c*w)+Cy[j]*y),n=[pt(-1),pt(0),pt(1),a,i*.31,i*.17+q*.34];
    if(an)for(const c of[0,2]){vv(an[c],cor,0,an[4]+(c-1)*.07,an[5]);vv(an[1],cor,an[3],an[4],an[5]);vv(n[1],cor,a,n[4],n[5]);vv(an[c],cor,0,an[4]+(c-1)*.07,an[5]);vv(n[1],cor,a,n[4],n[5]);vv(n[c],cor,0,n[4]+(c-1)*.07,n[5])}an=n}}}
 V.kit={sm,mix,giro,vezes,roda,vn,fb,grade,caixa,junta,tubo,ovo,corAgua,traca,OLHO,FORMA,GL:{sai:PIX,agua:AGUA}};
 FOSSA.V=V})();
