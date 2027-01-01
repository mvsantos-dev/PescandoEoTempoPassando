// A imagem da Fossa das Marianas (FOSSA.V): água, cabine, painel, neve, farol, chão, parede, casco do navio e cabo. Desenha no contexto do jogo (FP.ctx), nas duas imagens, com um texto só de shader (GLSL do WebGL 1).
// Nasceu da prova em docs/fossa-das-marianas.md, seção 6. Isto é a base crua: o capricho é do pacote 2.
//   V.fatia(ms)    monta o que falta, uma peça por vez, e devolve V.pronto (0 a 1). V.solta() apaga tudo da placa. V.esquece() só larga: é para quando a placa se perdeu
//   V.desenha(d,olhar,painel)   olhar {y,p} em radianos a partir da frente do barco e {pes:0|1}; painel {luz:0 a 1}. Desenha no canvas da placa; quem copia para a tela é fossa-tela.js
//   V.malha(F,I,entradas,prog)  {v,vb,ib,n}: números de 32 bits e índice de 16. Sem entradas vale a do programa solido: p 3, n 3, c 4, e o quarto da cor é brilho próprio
//   V.prog   os programas prontos, para FP.ctx.set. V.kit   contas e formas que os bichos também usam
// Eixos do mundo lá fora: x direita, y cima, z para onde o barco apontava ao chegar. O barco fica em (0,0,0), e o mundo passa por ele. Nada passa de 120 m. Os olhos ficam OLHO metros acima do chão em que ele pousa.
// Texturas só na unidade 7. Nenhum uniform leva o mesmo nome no vértice e no ponto.
(()=>{if(typeof FOSSA=='undefined')return;
 const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,OLHO=1.2,FK=8,CINZA=[1,0,0,0,1,0,0,0,1];
 // colunas: direita, cima e frente, como no jogo
 const giro=(y,p,r)=>{const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r||0),sr=Math.sin(r||0),d=[cy,0,-sy],c=[-sy*sp,cp,-cy*sp],f=[sy*cp,sp,cy*cp];return[...d.map((v,i)=>v*cr+c[i]*sr),...c.map((v,i)=>v*cr-d[i]*sr),...f]};
 const vezes=(A,B)=>{const o=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++)o[j*3+i]=A[i]*B[j*3]+A[3+i]*B[j*3+1]+A[6+i]*B[j*3+2];return o},roda=(A,v)=>[0,1,2].map(i=>A[i]*v[0]+A[3+i]*v[1]+A[6+i]*v[2]);
 let se=7;const ac=()=>(se=(se*16807)%2147483647)/2147483647;
 const G2=Array.from({length:4096},ac),vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(0,1,x-i),v=sm(0,1,y-j),q=(a,b)=>G2[((b&63)<<6)+(a&63)];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)},fb=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1)*.3+vn(x*4.3,y*4.3+9)*.15;

 // ---------- Shaders ----------
 // sai: poucas cores, com os degraus na raiz do brilho. No escuro os degraus iguais do jogo viram xadrez
 const PIX=`precision mediump float;
float b2(vec2 a){a=mod(floor(a),4.);return fract(a.x*.5+a.y*a.y*.75);}float by(vec2 p){return b2(p*.5)*.25+b2(p);}
vec3 sai(vec3 c){c=floor(sqrt(clamp(c,0.,1.))*30.+by(gl_FragCoord.xy)*.94)*.03333;return c*c;}`;
 const VER=`precision highp float;uniform mat3 C;uniform vec3 cp;uniform float ft,asp;
vec4 proj(vec3 w){vec3 v=(w-cp)*C;const float n=.05,f=160.;return vec4(v.x/(ft*asp),v.y/ft,(v.z*(f+n)-2.*f*n)/(f-n),v.z);}`;
 // agua: a cor da água em cada direção. luz: o farol num ponto, com o que sobra depois do caminho todo. K: perda por metro, ajuste do jogo (a de verdade dá lama ciano)
 const AGUA=`uniform vec3 wt,wh,wb;vec3 agua(vec3 d){float u=max(d.y,0.);return mix(wb,wh,smoothstep(-.9,.12,d.y))+(wt-wh)*u*u;}`;
 const LUZ=`uniform vec3 fa[2],fd[2];uniform float fk;const vec3 K=vec3(.13,.05,.03);
float facho(vec3 p,int i,out float d){vec3 q=p-(i==0?fa[0]:fa[1]);d=length(q);return smoothstep(.72,.97,dot(q,i==0?fd[0]:fd[1])/max(d,.01))/(1.+d*d*.05);}
vec3 luz(vec3 p,vec3 n,float de){vec3 s=vec3(0.);for(int i=0;i<2;i++){float d,e=facho(p,i,d);vec3 l=normalize((i==0?fa[0]:fa[1])-p);s+=e*max(dot(n,l)*.8+.2,0.)*exp(-K*(d+de)-.035*(d+de));}s*=fk;return s/(1.+s*.55);}`;
 const T={
  agua:[VER+AGUA+`attribute vec2 a;varying vec3 f;void main(){vec3 d=normalize(C*vec3(a.x*ft*asp,a.y*ft,1.));f=agua(d);gl_Position=vec4(a,.99999,1.);}`,PIX+`varying vec3 f;void main(){gl_FragColor=vec4(sai(f),1.);}`],
  // a superfície vista de baixo: dentro da janela de Snell entra o céu; fora dela a água espelha o fundo. Vista de cima, só a cor do mar
  tona:[VER+AGUA+`attribute vec2 a;uniform vec4 on;varying vec4 uv;varying vec3 v,fo;varying vec2 k;
void main(){vec2 p=a;float r=length(p);vec2 q=p+on.xy;float h=.34*sin(q.x*.42+q.y*.21+on.z*1.1)+.2*sin(q.x*-.33+q.y*.7+on.z*1.5)+.11*sin(q.x*1.3+q.y*.9-on.z*2.1);h*=exp(-r*.012);
 vec3 w=vec3(p.x,on.w+h,p.y);gl_Position=proj(w);v=w-cp;float d=length(v);v/=d;k=vec2(exp(-d*.032),exp(-r*.02));fo=agua(v);uv=vec4(q*.045+on.z*vec2(.011,.007),q*.021-on.z*vec2(.004,.009));}`,
   PIX+`uniform sampler2D ru;uniform vec3 ceu,sol,ver;uniform vec2 sd;varying vec4 uv;varying vec3 v,fo;varying vec2 k;
void main(){vec4 a=texture2D(ru,uv.xy),b=texture2D(ru,uv.zw);vec2 s=(a.ra-.5)*.3+(b.ra-.5)*.26+(texture2D(ru,uv.xy*3.3).ra-.5)*.16;s*=.15+.5*k.y;vec3 d=normalize(v);
 float c=(d.y-dot(s,d.xz))*.97,sn=1.-c*c,t=1.-1.777*sn,j=smoothstep(.0,.16,t);
 vec2 e=d.xz*1.333+s*.55-sd;float so=dot(e,e);vec3 fora=ceu*(.72+.5*j)+sol*(exp(-so*26.)*1.5+exp(-so*4.)*.42);
 vec3 dentro=fo*(.66+.9*max(a.g-.45,0.)),cima=ver*(.5+1.1*a.g)+ceu*.5*pow(1.-abs(d.y),3.);gl_FragColor=vec4(sai(d.y<0.?mix(ceu*.8,cima,k.x):mix(fo,mix(dentro,fora,j),k.x)),1.);}`],
  // tudo que é sólido lá fora. R e P: giro e lugar. amb: luz de cima. nado: balanço do corpo ao longo de z (força, fase, ondas por metro, z de onde começa a mexer). nev: perda por metro. smb: quanto da água tapa. gr: dois tamanhos do grão, relevo e camadas de rocha. con: contraste do grão, 0 liso; em parede com par:1 ele é sempre cheio. bri: força do brilho próprio
  solido:[VER+AGUA+LUZ+`attribute vec3 p,n;attribute vec4 c;uniform mat3 R;uniform vec3 P,amb;uniform vec4 nado;uniform float nev,smb,par,bri;varying vec3 base,L,f;varying vec4 uv;varying float nv;
void main(){vec3 q=p,N=n;float m=max(0.,nado.w-p.z);q.y+=m*m*nado.x*sin(nado.y-m*nado.z);
 vec3 w=R*q+P;N=normalize(R*N);vec3 e=w-cp;float de=length(e);vec3 d=e/max(de,.01);
 L=amb*(.85+.5*N.y-.3*N.y*N.y)+luz(w,N,de)+c.w*bri;nv=exp(-de*nev);f=agua(d)*smb;base=c.rgb;float pa=par*step(abs(n.y),.6);uv=vec4(mix(q.xz,vec2(q.x+q.z*.35,q.y*1.25),pa),q.y,pa);gl_Position=proj(w);}`,
   PIX+`uniform sampler2D ru;uniform vec4 gr;uniform float con;varying vec3 base,L,f;varying vec4 uv;varying float nv;
void main(){vec4 a=texture2D(ru,uv.xy*gr.x),b=texture2D(ru,uv.xy*gr.y+.37);
 float h=a.g*.6+b.g*.4,h2=texture2D(ru,uv.xy*gr.x+vec2(.0,.012)).g*.6+b.r*.4;float k=mix(.97,.72+.5*h,max(con,uv.w))+(h-h2)*gr.z;
 k*=1.-gr.w*uv.w*smoothstep(.45,.62,texture2D(ru,vec2(uv.x*.012,uv.z*.11)).r);gl_FragColor=vec4(sai(mix(f,base*L*max(k,.15),nv)),1.);}`],
  // neve e faíscas. cx: a caixa que repete. ct: o meio dela e até onde se vê. an: quanto ela andou, de 0 a 1 em cada eixo. tp: tempo, tamanho, força do farol. amb: luz de fora, ou a luz do próprio bicho
  pontos:[VER+LUZ+`attribute vec4 s;uniform vec3 cx,an,amb,tp;uniform vec4 ct;varying vec3 f;
void main(){vec3 w=(fract(s.xyz+an)-.5)*cx+ct.xyz;w.xz+=.07*sin(s.wx*40.+tp.x*.7854);float de=length(w-cp),e=step(.98,s.w),sz=.35+s.w*s.w*1.4+e*1.5;vec3 l=vec3(0.);for(int i=0;i<2;i++){float d,g=facho(w,i,d);l+=g*exp(-K*(d+de)-.05*(d+de));}
 float px=tp.y*.0046*sz/max(de,.25),k=min(px*px,1.)*.9+.1;gl_PointSize=clamp(px,1.,5.);
 f=(l*fk*tp.z*k*1.5*sz+amb*k*.5)*smoothstep(.45,.9,de)*exp(-de*.05)*(1.-smoothstep(ct.w*.76,ct.w,de));gl_Position=proj(w);if(f.b<.006)gl_Position=vec4(2.,2.,2.,1.);}`,PIX+`varying vec3 f;void main(){gl_FragColor=vec4(sai(f),0.);}`],
  // o que é só luz: cone do farol, raios de sol
  feixe:[VER+`attribute vec3 p;attribute vec4 c;attribute vec2 u;uniform vec4 des;varying vec4 k;varying vec4 uv;void main(){k=c;uv=vec4(u*des.xy+des.zw,u.yx*des.yx*.43-des.zw*1.7);gl_Position=proj(p);}`,PIX+`uniform sampler2D ru;varying vec4 k;varying vec4 uv;void main(){gl_FragColor=vec4(sai(k.rgb*k.a*(.55+.9*texture2D(ru,uv.xy).g)),0.);}`],
  lama:0,
  // cabine, nos eixos do barco. m: que peça é (1 parede, 2 aro com parafusos, 4 luzinha, 5 console, 6 beirada do acrílico). mv: anda e estica, para o que balança
  cabine:[VER+`attribute vec3 p,n,c,m;uniform vec3 fora,pai;uniform vec4 mv;varying vec3 base,L;varying vec3 uv;
void main(){vec3 w=vec3(p.x,p.y*mv.w,p.z)+mv.xyz,q=w-vec3(0.,-.1,.16);float d=dot(q,q);vec3 l=vec3(0.,.0,.5)-w;L=fora*(.22+.78*max(dot(n,normalize(l)),0.))/(1.+dot(l,l)*7.)+pai*(.45+.55*max(dot(n,normalize(-q)),0.))/(1.+d*9.);base=c;uv=m;gl_Position=proj(w);}`,
   PIX+`uniform sampler2D ru;uniform vec3 fo2;uniform float pn;varying vec3 base,L;varying vec3 uv;
void main(){vec3 c=base*L;float m=uv.z;if(m<1.5){vec4 a=texture2D(ru,uv.xy);c*=.8+.4*a.g;c+=L*.3*a.b*step(.55,a.r);}
 else if(m<2.5){vec2 q=vec2(fract(uv.x)-.5,uv.y);float r=dot(q,q);c*=r<.03?(r<.008?.8:1.5):(r<.05?.4:1.);}
 else if(m<4.5)c=base*pn;else if(m<5.5)c*=.85+.3*texture2D(ru,uv.xy).g;
 else{float l=dot(fo2,vec3(.333));c=base*mix(fo2,vec3(l),.35)*(.34+.5*texture2D(ru,uv.xy).g);}gl_FragColor=vec4(sai(c),1.);}`],
  // painel: um retângulo direto na tela, um ponto da textura por pixel da imagem. ret: centro e metade do tamanho, de -1 a 1. Também faz o reflexo no vidro (kp pequeno, somado)
  painel:[`precision highp float;attribute vec2 a;uniform vec4 ret;uniform vec2 vir;varying vec2 u;void main(){u=vec2(.5+.5*a.x*vir.x,.5-.5*a.y*vir.y);gl_Position=vec4(ret.xy+a*ret.zw,-.99,1.);}`,PIX+`uniform sampler2D tl;uniform vec2 kp;varying vec2 u;void main(){vec3 c=texture2D(tl,u).rgb;gl_FragColor=vec4(kp.y>.5?c*kp.x+.012*kp.x:sai(c*kp.x),1.);}`],
  // o acrílico: umidade na beirada e gota
  vidro:[VER+`attribute vec2 a;uniform vec4 vz;varying vec2 q;void main(){q=a;gl_Position=proj(vec3(a*vz.x,vz.y)+vec3(0.,vz.z,0.));}`,
   PIX+`uniform sampler2D ru;uniform vec3 fora2;uniform float pin;varying vec2 q;void main(){float r=dot(q,q),g=texture2D(ru,q*1.4).g;vec3 c=(fora2*.16+.005)*smoothstep(.72,1.05,r+(g-.5)*.22)*g;vec4 b=texture2D(ru,q*.9+.2);c+=pin*(fora2*.5+.02)*smoothstep(.62,.8,b.g)*step(.5,b.a);gl_FragColor=vec4(sai(c),0.);}`]};
 // lama: dois desenhos andando para lados opostos, a nuvem enrola em vez de só passar. Ela tapa o que há atrás
 T.lama=[T.feixe[0],PIX+`uniform sampler2D ru;varying vec4 k;varying vec4 uv;void main(){vec4 m=texture2D(ru,uv.xy);float a=k.a*smoothstep(.34-.2*k.a,.85,m.g*.6+texture2D(ru,uv.zw).r*.4);gl_FragColor=vec4(sai(k.rgb*a),a*.9);}`];

 // ---------- Placa ----------
 let gl=null,P={},M={},tR=null,tP=null,fila=null,total=1,ult=null,vq=0;const V={pronto:0,prog:P};
 const SOL=[['p',3],['n',3],['c',4]],VEU=[['p',3],['c',4],['u',2]],CAB=[['p',3],['n',3],['c',3],['m',3]],A2=[['a',2]];
 function malha(F,I,en=SOL,pr='solido',solto){F=F instanceof Float32Array?F:new Float32Array(F);if(I&&!(I instanceof Uint16Array))I=new Uint16Array(I);const p=typeof pr=='string'?P[pr]:pr,v=gl.createVertexArray(),vb=gl.createBuffer(),ib=I?gl.createBuffer():null,st=en.reduce((a,l)=>a+l[1],0)*4;
  gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,F,solto?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);let o=0;for(const[n,s]of en){const l=gl.getAttribLocation(p.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,st,o)}o+=s*4}
  if(ib){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{v,vb,ib,n:I?I.length:F.length*4/st,by:F.byteLength+(I?I.byteLength:0)}}
 const apaga=m=>{if(!m)return;gl.deleteBuffer(m.vb);if(m.ib)gl.deleteBuffer(m.ib);gl.deleteVertexArray(m.v)};
 const traca=(m,modo)=>{gl.bindVertexArray(m.v);if(m.ib)gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);else gl.drawArrays(modo===undefined?gl.TRIANGLES:modo,0,m.usa||m.n);V.chamadas++;if(modo===undefined)V.tri+=(m.usa||m.n)/3};
 const textura=(w,h,d,f,mi)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);if(mi)gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mi?gl.LINEAR_MIPMAP_NEAREST:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);if(!mi)for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t};

 // ---------- Formas ----------
 // grade de pontos f(i/a, j/b) => [x,y,z,r,g,b,brilho]; a normal sai dos vizinhos
 const grade=(a,b,f,fl)=>{const pt=[],d=[],ix=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)pt.push(f(i/a,j/b));const g=(i,j)=>pt[Math.min(b,Math.max(0,j))*(a+1)+Math.min(a,Math.max(0,i))];
  for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const q=g(i,j),u=[0,1,2].map(k=>g(i+1,j)[k]-g(i-1,j)[k]),v=[0,1,2].map(k=>g(i,j+1)[k]-g(i,j-1)[k]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];let l=Math.hypot(...n)*(fl||1);if(Math.abs(l)<1e-7){n=[0,1,0];l=1}d.push(q[0],q[1],q[2],n[0]/l,n[1]/l,n[2]/l,q[3],q[4],q[5],q[6]||0)}
  for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;ix.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}return{d,ix}};
 const junta=(...g)=>{const d=[],ix=[];for(const x of g){const k=d.length/10;for(const v of x.d)d.push(v);for(const i of x.ix)ix.push(i+k)}return{d,ix}};
 const caixa=(x0,x1,y0,y1,z0,z1,c,br=0)=>{const d=[],ix=[];for(const[n,f]of[[[1,0,0],[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]],[[-1,0,0],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]],[[0,1,0],[[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]]],[[0,-1,0],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]],[[0,0,1],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]],[[0,0,-1],[[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]]]]){const k=d.length/10;for(const q of f)d.push(...q,...n,...c,br);ix.push(k,k+1,k+2,k,k+2,k+3)}return{d,ix}};
 // cano de n lados por uma lista de pontos [x,y,z], com raio e cor por ponto
 const tubo=(pts,r,cor,n=6)=>grade(n,pts.length-1,(u,v)=>{const i=Math.round(v*(pts.length-1)),p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],t=[0,1,2].map(k=>b[k]-a[k]),l=Math.hypot(...t)||1,e=Math.abs(t[1]/l)>.9?[1,0,0]:[0,1,0];let s=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];const q=Math.hypot(...s)||1;s=s.map(x=>x/q);const w=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]].map(x=>x/l),g=u*Math.PI*2,R=typeof r=='function'?r(v,i):r,c=typeof cor=='function'?cor(v,i):cor;return[0,1,2].map(k=>p[k]+(s[k]*Math.cos(g)+w[k]*Math.sin(g))*R).concat(c)},-1);

 const FORMA={
  // casco do navio de pesquisa visto de baixo: 50 m por 12 m, 4 m de calado (ajuste do jogo)
  casco(){const L=50,B=6,D=4,meia=u=>B*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(u-.42)/.58),2.2)),.8)*(.84+.16*sm(0,.2,u)),cal=u=>D*(.45+.55*sm(0,.26,u))*(1-.25*sm(.86,1,u));
   const c=grade(20,10,(u,v)=>{const s=v*2-1,a=Math.abs(s),b=meia(u)+.02,d=cal(u),x=b*Math.sign(s)*Math.pow(Math.sin(a*Math.PI/2),.62),y=-d*Math.pow(Math.cos(a*Math.PI/2),.5),q=.5+.5*fb(u*14,v*5),e=a>.9?sm(.9,1,a)*(.5+.5*fb(u*40,a)):0;return[x,y+(a>.999?.6:0),(u-.5)*L,.34*q+e*1.6,.22*q+e*2,.2*q+e*2.1,0]},-1);
   const par=[-1,1].flatMap(s=>[caixa(s*2.4-.1,s*2.4+.1,-3.7,-1.4,-24.4,-22.8,[.12,.09,.08]),caixa(s*2.4-.16,s*2.4+.16,-3,-2.6,-22.4,-15,[.09,.08,.08]),caixa(s*2.4-.9,s*2.4+.9,-3,-2.6,-22.6,-22.45,[.3,.22,.1])]);return junta(c,caixa(-.16,.16,-D-.42,-D+.2,-12,17,[.1,.07,.06]),...par)},
  // cabo de escuta: 60 m, com uma faixa de meio metro a cada 5 m. Vermelho, amarelo e branco se repetem a cada 15, e é por isso que ele pode andar em volta (z%15)
  cabo(){const pts=[[0,-30,0]],cs=[[.13,.13,.14,0]],F3=[[.9,.1,.06,0],[.9,.7,.08,0],[.95,.95,.9,0]];for(let y=-25;y<=25;y+=5){const c=F3[((y/5)%3+3)%3];for(const[o,k]of[[-.25,0],[-.24,1],[.24,1],[.25,0]]){pts.push([0,y+o,0]);cs.push(k?c:cs[0])}}pts.push([0,30,0]);cs.push(cs[0]);return tubo(pts,(v,i)=>cs[i]==cs[0]?.02:.03,(v,i)=>cs[i],5)},
  ponta(){return junta(caixa(-.16,.16,-.5,0,-.16,.16,[.5,.5,.5]),caixa(-.02,.03,-1.2,-.5,-.05,.05,[.9,.9,.86]))},
  // mergulhadora: um boneco de poucas caixas. O pacote 2 ou 3 faz melhor
  gente(){return junta(caixa(-.19,.19,-.35,.35,-.13,.13,[.08,.1,.12]),caixa(-.12,.12,.35,.62,-.12,.12,[.1,.12,.14]),caixa(-.1,.1,.42,.56,.1,.15,[.5,.7,.75]),caixa(-.14,.14,-.25,.3,-.32,-.13,[.85,.65,.1]),caixa(-.17,-.03,-1.15,-.35,-.08,.08,[.08,.1,.12]),caixa(.03,.17,-1.15,-.35,-.08,.08,[.08,.1,.12]),caixa(-.2,-.02,-1.25,-1.13,-.1,.5,[.05,.3,.8]),caixa(.02,.2,-1.25,-1.13,-.1,.5,[.05,.3,.8]),caixa(.19,.29,-.1,.32,-.05,.05,[.08,.1,.12]),caixa(.2,.28,.3,.72,-.05,.05,[.08,.1,.12]),caixa(-.29,-.19,-.3,.3,-.05,.05,[.08,.1,.12]))},
  boia(){return junta(grade(10,6,(u,v)=>{const a=u*6.2832,b=(v-.5)*Math.PI;return[Math.cos(a)*Math.cos(b)*.7,Math.sin(b)*.6,Math.sin(a)*Math.cos(b)*.7,.95,.72,.08,0]},-1),caixa(-.03,.03,-3.2,0,-.03,.03,[.7,.7,.7]))},
  // convés cru: chão, amurada, um guindaste e três pessoas de colete
  conves(){const g=[];for(const[x,z]of[[-1.6,4.4],[1.9,5.2],[.4,6.4]])g.push(caixa(x-.2,x+.2,-1.5,-.7,z-.12,z+.12,[.12,.14,.25]),caixa(x-.24,x+.24,-.7,-.05,z-.15,z+.15,[.95,.4,.08]),caixa(x-.12,x+.12,-.02,.24,z-.12,z+.12,[.95,.95,.9]));return junta(caixa(-7,7,-1.62,-1.5,-3,9,[.45,.5,.48]),caixa(-7,7,-1.5,-.55,8.9,9,[.9,.9,.88]),caixa(-7,-6.9,-1.5,-.55,-3,9,[.9,.9,.88]),caixa(6.9,7,-1.5,-.55,-3,9,[.9,.9,.88]),caixa(3.8,4.4,-1.5,6,7,7.6,[.85,.6,.1]),caixa(-.2,4.4,5.6,6,7,7.5,[.85,.6,.1]),...g)},
  // chão do fundo: lama quase lisa, 48 m de lado, que repete a cada 12 m
  chao(){const T2=Math.PI/6,N=40;return grade(N,N,(u,v)=>{const x=(u-.5)*48,z=(v-.5)*48,s=(a,b,f)=>Math.sin(x*T2*a+z*T2*b+f),y=(s(1,0,1)+s(0,1,2.1)+s(1,2,.4)+s(2,-1,3)*.8+s(3,1,5)*.6+s(-2,3,1.7)*.5)*.028,b=.97+.03*(s(2,1,1)+s(1,-3,2)+s(4,2,.3));return[x,y,z,.80*b,.745*b,.63*b,0]},-1)},
  // patamar: 48 m de chão até a quina, e a mesma malha dobra e desce 42 m. Coladas na pedra, as penas de pedra: pontinhos claros virados para baixo
  beira(){const A=36,B=66,C=38,par=(x,g)=>.1*Math.min(1,g*.5)+(fb(x*.35,g*.45+50)-.5)*1.6*sm(0,3,g)+Math.floor(g/2.7+fb(x*.2,1)*2)*.05,qui=x=>(fb(x*.22,3)-.5)*3+(vn(x*.9,8)-.5)*.7,
    m=grade(A,B,(u,v)=>{const x=(u-.5)*36,a=v*B,chao=a<=C;let y,z;if(chao){const t=1-a/C;z=-Math.pow(t,1.3)*48+qui(x)*sm(.25,0,t);y=((fb(x*.5,z*.5+20)-.5)*.34)*sm(0,1,t*30)}else{const g=Math.pow((a-C)/(B-C),1.1)*42;y=-g;z=par(x,g)+qui(x)}
     const b=fb(x*.8+3,a*.35),s=chao?1:sm(.58,.7,fb(x*.5,a*.3+9))*.5;return[x,y,z,...[mix(.25,.72,s),mix(.235,.66,s),mix(.22,.54,s)].map(q=>q*(.75+.5*b)),0]},-1),d=[],ix=[];
   for(let i=0;i<(FP.leve?300:900);i++){const x=(ac()-.5)*9,g=3+ac()*38,z=par(x,g)+qui(x)+.09,r=.012+ac()*.02,k=d.length/10;for(const[a,b]of[[-r,0],[r,0],[0,-r*3.4]])d.push(x+a,-g+b,z,0,.2,1,.95,.93,.86,0);ix.push(k,k+1,k+2)}return junta(m,{d,ix})},
  torrao(){return grade(5,4,(u,v)=>{const a=u*6.2832,b=(v-.5)*Math.PI,r=.16*(.8+.4*vn(u*5%5*1.3,v*3+2));return[Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r*.8,Math.sin(a)*Math.cos(b)*r,.72,.66,.54,0]},-1)}};
 const VZ=[.215,.3,.04];// raio, distância e altura do meio da vigia
 function cabine(){const d=[],ix=[],S=40,por=(pf,m,cor,uv)=>{const k=d.length/12;for(let j=0;j<pf.length;j++)for(let i=0;i<=S;i++){const a=i/S*Math.PI*2,[r,z]=pf[j],q=pf[Math.min(j+1,pf.length-1)],o=pf[Math.max(j-1,0)],dr=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dr,dz)||1,nr=dz/l,nz=-dr/l;d.push(Math.sin(a)*r,Math.cos(a)*r+VZ[2],z,Math.sin(a)*nr,Math.cos(a)*nr,nz,...cor,...uv(i/S,j/(pf.length-1),r,a),m)}for(let j=0;j<pf.length-1;j++)for(let i=0;i<S;i++){const q=k+j*(S+1)+i;ix.push(q,q+1,q+S+1,q+1,q+S+2,q+S+1)}};
  por([[VZ[0]-.002,VZ[1]+.026],[VZ[0]-.004,VZ[1]]],6,[.75,1,1],(u,v)=>[u*9,v]);por([[VZ[0]-.004,VZ[1]+.003],[VZ[0],VZ[1]-.014]],1,[.5,.52,.54],(u,v)=>[u*3,v*.1]);por([[VZ[0],VZ[1]-.014],[VZ[0]+.042,VZ[1]-.014]],2,[.46,.48,.5],(u,v)=>[u*8,(v-.5)*.55]);por([[VZ[0]+.042,VZ[1]-.014],[VZ[0]+.046,VZ[1]+.004]],1,[.3,.31,.32],(u,v)=>[u*3,v*.1]);
  por([[VZ[0]+.046,VZ[1]+.004],[.33,.285],[.46,.24],[.62,.15],[.78,0],[.9,-.2]],1,[.62,.66,.62],(u,v,r,a)=>[Math.sin(a)*r*1.6,Math.cos(a)*r*1.6]);
  const quad=(a,b,c,e,n,cor,m,uv=[[0,0],[1,0],[1,1],[0,1]])=>{const k=d.length/12;[a,b,c,e].forEach((p,i)=>d.push(...p,...n,...cor,...uv[i],m));ix.push(k,k+1,k+2,k,k+2,k+3)};
  const y0=-.108,y1=-.152,z0=.25,w=.235,n=[0,0,-1],Q=(x,t,e=0)=>[x,mix(y1,y0,t),z0-e];
  quad([-w*1.03,y1-.1,z0],[w*1.03,y1-.1,z0],Q(w,1),Q(-w,1),n,[.3,.33,.33],5,[[0,0],[2,0],[2,.5],[0,.5]]);quad(Q(-w,1),Q(w,1),[w*.94,y0+.004,.29],[-w*.94,y0+.004,.29],[0,1,0],[.4,.43,.43],5);
  for(const s of[-1,1]){quad([s*w*1.03,y1-.1,z0],[s*w*1.03,y1-.1,.34],[s*w*.94,y0,.34],Q(s*w,1),[s,0,0],[.22,.24,.24],5);for(let i=0;i<3;i++)quad(Q(s*(.168+i*.021)-.008,.1,.006),Q(s*(.168+i*.021)+.008,.1,.006),Q(s*(.168+i*.021)+.008,.5,.008),Q(s*(.168+i*.021)-.008,.5,.008),n,[.55,.56,.52],5)}
  // o bilhete do último peixe, colado à esquerda do aro
  quad([-.315,.055,.262],[-.245,.045,.27],[-.24,.105,.27],[-.31,.115,.262],n,[1.5,1.42,1.15],5);quad([-.306,.074,.259],[-.252,.066,.266],[-.249,.099,.266],[-.302,.107,.259],n,[.3,.32,.34],5);
  const cano=(x,y,z,X,Y,Z,r,cor)=>{const k=d.length/12,dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,ux=-dy/l*r,uy=dx/l*r;for(const[q,s]of[[0,-1],[0,0],[0,1],[1,-1],[1,0],[1,1]])d.push((q?X:x)+ux*s,(q?Y:y)+uy*s,(q?Z:z)-(s?0:r*1.2),ux/r*s*.8,uy/r*s*.8,s?-.3:-1,...cor,q,0,1);ix.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4)};
  cano(-.62,-.5,.06,-.38,.06,.25,.013,[.45,.3,.12]);cano(-.38,.06,.25,-.42,.6,.1,.013,[.45,.3,.12]);cano(-.66,-.4,.04,-.43,.08,.22,.009,[.25,.3,.34]);cano(-.43,.08,.22,-.47,.6,.08,.009,[.25,.3,.34]);cano(.36,-.1,.22,.36,.16,.22,.012,[.62,.5,.1]);cano(.36,-.1,.22,.35,-.12,.28,.012,[.62,.5,.1]);cano(.36,.16,.22,.35,.18,.28,.012,[.62,.5,.1]);return[d,ix]}
 // a porca no barbante: o barbante tem altura 1 para baixo e estica por mv.w
 const barbante=()=>[[-.0012,0,0,0,0,-1,1.3,1.2,1,0,0,1,.0012,0,0,0,0,-1,1.3,1.2,1,0,0,1,.0012,-1,0,0,0,-1,1.3,1.2,1,0,0,1,-.0012,-1,0,0,0,-1,1.3,1.2,1,0,0,1],[0,1,2,0,2,3]];
 const porca=()=>{const d=[],ix=[],r=.0105,R=.0052;for(let i=0;i<=6;i++){const a=i/6*6.2832,c=Math.cos(a),s=Math.sin(a);d.push(c*r,s*r,0,c*.4,s*.4,-.9,1.1,1,.75,0,0,1,c*R,s*R,-.002,0,0,-1,1.25,1.15,.85,0,0,1)}for(let i=0;i<6;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}return[d,ix]};

 // ---------- O que se monta, uma coisa por vez ----------
 function plano(){const l=[],pr=k=>l.push(()=>{P[k]=FP.ctx.prog(...T[k])}),f=k=>l.push(()=>{const g=FORMA[k]();M[k]=malha(g.d,g.ix)});
  l.push(()=>{const N=128,o=new Uint8Array(N*N*4),g=n=>Array.from({length:n*n},ac),L=[16,32,64].map(n=>g(n)),Mi=g(16),Pt=g(128),le=(n,G,x,y)=>{x=x/N*n;y=y/N*n;const i=Math.floor(x),j=Math.floor(y),u=sm(0,1,x-i),v=sm(0,1,y-j),q=(a,b)=>G[(b%n)*n+a%n];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)};
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4,f=le(16,L[0],x,y)*.5+le(32,L[1],x,y)*.3+le(64,L[2],x,y)*.2;o[k]=255*le(16,L[0],x,y);o[k+1]=255*sm(.2,.8,f);o[k+2]=Pt[y*N+x]>.985?255:0;o[k+3]=255*le(16,Mi,x,y)}tR=textura(N,N,o,gl.LINEAR,1);tP=textura(PW,PH,null,gl.NEAREST)});
  pr('cabine');l.push(()=>{M.cabine=malha(...cabine(),CAB,'cabine');M.barbante=malha(...barbante(),CAB,'cabine');M.porca=malha(...porca(),CAB,'cabine')});pr('painel');l.push(()=>{M.quadro=malha([-1,-1,1,-1,-1,1,1,1],[0,1,2,1,3,2],A2,'painel')});
  pr('agua');l.push(()=>{const a=[],ix=[],X=16,Y=10;for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++)a.push(i/X*2-1,j/Y*2-1);for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const k=j*(X+1)+i;ix.push(k,k+1,k+X+1,k+1,k+X+2,k+X+1)}M.agua=malha(a,ix,A2,'agua')});
  pr('solido');f('conves');pr('vidro');l.push(()=>{const a=[];for(let i=0;i<28;i++){const g=i/28*6.2832,h=(i+1)/28*6.2832;a.push(0,0,Math.sin(g),Math.cos(g),Math.sin(h),Math.cos(h))}M.vidro=malha(a,null,A2,'vidro')});
  pr('tona');l.push(()=>{const a=[],ix=[],R=22,S=40;for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const r=Math.pow(j/R,1.9)*130,g=i/S*Math.PI*2;a.push(Math.sin(g)*r,Math.cos(g)*r)}for(let j=0;j<R;j++)for(let i=0;i<S;i++){const k=j*(S+1)+i;ix.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1)}M.tona=malha(a,ix,A2,'tona')});
  pr('pontos');l.push(()=>{M.po=malha(Array.from({length:4*(FP.leve?900:2600)},ac),null,[['s',4]],'pontos');M.fa=malha(Array.from({length:26*4},(_,i)=>i%4==3?.55+ac()*.4:ac()),null,[['s',4]],'pontos')});
  pr('feixe');l.push(()=>{M.veu=malha(vb,null,VEU,'feixe',1)});pr('lama');l.push(()=>{M.nuvem=malha(new Float32Array(9*1100),null,VEU,'lama',1)});
  for(const k of['casco','cabo','ponta','gente','boia','beira','torrao','chao'])f(k);return l}
 V.fatia=(ms=2)=>{if(!FP.ok)return 0;const x=FP.ctx;if(gl!=x.gl){V.esquece();gl=x.gl}if(!fila){fila=plano();total=fila.length}const t=performance.now();gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE7);while(fila.length){fila[0]();fila.shift();if(performance.now()-t>=ms)break}
  const B=FOSSA.B;let b=1;if(!fila.length&&B&&B.fatia){const r=B.fatia(Math.max(0,ms-(performance.now()-t)));b=r===undefined?1:+r}return V.pronto=(total-fila.length)/total*(fila.length?.9:.9+.1*b)};
 V.esquece=()=>{P=V.prog={};M={};tR=tP=gl=fila=ult=null;V.pronto=0;if(FOSSA.B&&FOSSA.B.esquece)FOSSA.B.esquece()};
 V.solta=()=>{if(!gl)return;gl.bindVertexArray(null);if(FOSSA.B&&FOSSA.B.solta)FOSSA.B.solta();for(const k in M)apaga(M[k]);for(const k in P){for(const s of gl.getAttachedShaders(P[k].p)||[])gl.deleteShader(s);gl.deleteProgram(P[k].p)}gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,null);for(const t of[tR,tP])if(t)gl.deleteTexture(t);gl.useProgram(null);V.esquece()};
 V.malha=(F,I,en,pr,solto)=>malha(F,I,en,pr,solto);V.apaga=apaga;V.bytes=()=>Object.values(M).reduce((a,m)=>a+m.by,0);

 // ---------- Painel: 192 x 32 pontos, num canvas comum. Só vai para a placa quando muda ----------
 const PW=192,PH=32,F3={'0':'111101101101111','1':'010110010010111',A:'111101111101101',B:'110101110101110',C:'111100100100111',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'111100101101111',H:'101101111101101',I:'111010010010111',L:'100100100100111',M:'101111111101101',N:'111101101101101',O:'111101101101111',P:'111101111100100',R:'110101110101101',S:'111100111001111',T:'111010010010010',V:'101101101101010',' ':'000000000000000'},
  F5=['01110100011001110101110011000101110','00100011000010000100001000010001110','01110100010000100110010001000011111','01110100010000100110000011000101110','00010001100101010010111110001000010','11111100001111000001000011000101110','01110100001111010001100011000101110','11111000010001000100010000100001000','01110100011000101110100011000101110','01110100011000101111000010000101110'];
 let pc=null,px=null,pt=-9;
 const le3=(s,x,y,c)=>{px.fillStyle=c;for(const k of s){const f=F3[k]||F3[' '];for(let i=0;i<15;i++)if(f[i]=='1')px.fillRect(x+i%3,y+(i/3|0),1,1);x+=4}};
 const le5=(s,x,y,c)=>{px.fillStyle=c;for(const k of s){if(k==','){px.fillRect(x,y+6,1,2);x+=3;continue}if(k=='-'){px.fillRect(x+1,y+3,3,1);x+=6;continue}const f=F5[+k];if(f)for(let i=0;i<35;i++)if(f[i]=='1')px.fillRect(x+i%5,y+(i/5|0),1,1);x+=6}return x};
 function painel(d){if(!pc){pc=document.createElement('canvas');pc.width=PW;pc.height=PH;px=pc.getContext('2d')}
  const z=String(Math.max(0,Math.round(d.z))),a=String(Math.round(FOSSA.atm(Math.max(0,d.z)))),t=FOSSA.temp(d.z).toFixed(1).replace('.',','),c=d.chao===null?'---':String(Math.round(d.chao)),w=FOSSA.relogio(d),hm=Math.floor(w/20),es=d.som,vn_=es.some(s=>s.q=='toc'),vg=es.some(s=>s.q=='cri'),n=d.lz.n>.35?2:vn_?1:0,g=d.lz.g>.35?2:vg?1:0,s=d.seta;
  const ch=[z,a,t,c,d.ps,d.arr,d.subindo,hm,n,g,s?s.map(v=>v.toFixed(1)).join():''].join('|');if(ch==ult||Math.abs(d.T-pt)<.06&&d.T>pt)return;ult=ch;pt=d.T;
  px.fillStyle='#04100e';px.fillRect(0,0,PW,PH);px.fillStyle='#123a34';for(const x of[37,67,95])px.fillRect(x,2,1,16);for(const x of[119,158])px.fillRect(x,2,1,28);px.fillRect(3,19,112,1);const v='#3f9a84',k='#9cf5d0';
  le3('PROF',3,3,v);le5(z,3,10,k);le3('ATM',41,3,v);le5(a,41,10,k);le3('TEMP',71,3,v);le5(t,71,10,k);le3('CHAO',99,3,v);px.fillStyle=v;for(let i=0;i<4;i++)px.fillRect(106+i,1-i%2,1,1);le5(c,99,10,d.chao===null?'#2b6a5c':k);
  // as duas luzes: apagada, à espera, e a resposta
  const luz=(x,y,q,a,b,c)=>{px.fillStyle=q==2?c:q==1?b:a;px.fillRect(x+1,y,4,6);px.fillRect(x,y+1,6,4);if(q==2){px.fillStyle='#fff';px.fillRect(x+2,y+2,2,2)}};
  luz(4,22,n,'#0d2b2c','#1b6b70','#7df4ff');le3('NAVIO',13,23,n?'#9cf5d0':v);luz(40,22,g,'#2c240d','#7a5a16','#ffd24a');le3('GRILO',49,23,g?'#ffe59a':v);
  // a seta do Grilo: para o lado e para cima ou para baixo; um ponto quando é bem em frente
  if(s){const X=84,Y=25,l=Math.hypot(s[0],s[1]);px.fillStyle=g==2?'#ffd24a':'#a8842c';if(l>.2)for(let i=0;i<=6;i++)px.fillRect(Math.round(X+s[0]/l*i),Math.round(Y-s[1]/l*i),i>4?2:1,i>4?2:1);if(s[2]>.5)px.fillRect(X-1,Y-1,3,3)}
  le3('LASTRO',123,3,'#b8761f');for(let i=0;i<10;i++){px.fillStyle=i<d.ps?'#ffb040':'#3a2408';px.fillRect(123+i%5*6,10+(i/5|0)*5,4,3)}px.fillStyle=d.arr?'#ffb040':'#3a2408';px.fillRect(123,21,13,8);px.fillStyle=d.subindo?'#3a2408':'#ffb040';px.fillRect(139,21,13,8);
  // relógio de ponteiro: um ponto por pixel, sem suavizar
  const cx=175,cy=15;px.fillStyle='#e6dfc8';for(let y=-14;y<=14;y++){const m=Math.floor(Math.sqrt(14.5*14.5-y*y));px.fillRect(cx-m,cy+y,m*2+1,1)}px.fillStyle='#55503f';for(let i=0;i<12;i++){const a=i*Math.PI/6;px.fillRect(Math.round(cx+Math.sin(a)*12),Math.round(cy-Math.cos(a)*12),1,1)}
  const po=(a,r,c)=>{px.fillStyle=c;for(let i=0;i<=r;i+=.5)px.fillRect(Math.round(cx+Math.sin(a)*i),Math.round(cy-Math.cos(a)*i),1,1)};po(w/43200*6.2832,7,'#1c1a14');po(w/3600*6.2832,11,'#1c1a14');po(Math.floor(w%60)/60*6.2832,11,'#b02a18');
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tP);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pc)}
 V.tela=()=>pc;

 // ---------- Luz e cor ----------
 // a luz do dia que sobra em cada cor, e o olho que se acostuma: brilho na tela = luz elevada a 0,2 (ajuste do jogo). Piso de vermelho e de verde, senão vira néon
 const KD=[.245,.0489,.0168],corAgua=z=>{z=Math.max(0,z);const f=1-sm(560,900,z),c=[.13,.42,.66].map((b,i)=>b*Math.exp(-KD[i]*z*.2)*f);return[Math.max(c[0],c[2]*.16),Math.max(c[1],c[2]*.42),c[2]]};
 const vb=new Float32Array(9*6*420);const vv=(p,c,a,u,v)=>{if(vq+9>vb.length)return;vb[vq++]=p[0];vb[vq++]=p[1];vb[vq++]=p[2];vb[vq++]=c[0];vb[vq++]=c[1];vb[vq++]=c[2];vb[vq++]=a;vb[vq++]=u;vb[vq++]=v};
 const nuv={t:-9,l:-1,a:-1};let solido=null,U=null;
 const PAD={R:CINZA,P:[0,0,0],nado:[0,0,0,99],nev:.045,smb:1,par:0,bri:1,con:1,gr:[.11,.37,1.4,0]};
 // pinta(m,{R,P,...}): uma malha no programa solido, com a luz da fossa. É o que FOSSA.B recebe
 const pinta=(m,o)=>{if(!m)return;const{set}=FP.ctx;set(P.solido,{...PAD,amb:solido,...o});traca(m)};

 // ---------- Um quadro ----------
 V.desenha=(d,olhar={},pnl={})=>{if(!FP.ok||!gl||!P.vidro)return false;const{set}=FP.ctx,W=FP.W,H=FP.H,asp=W/H,ft=Math.max(.6,.66/asp),t=d.T,sw=typeof S!='undefined'&&S.sway!==undefined?S.sway:1;V.tri=V.chamadas=0;vq=0;
  const z=d.z,ar=z<0||d.f=='navio'||d.f=='conves',bal=d.bal*sw,g=d.gira*Math.PI/180,apa=1-d.apagado;
  // atitude do barco: balanço da onda, e quase nada no fundo
  // perto da tona ele pende de nariz para cima, até o peso de arranque cair: é o que deixa ver o navio indo embora e, na volta, a luz chegando (ajuste do jogo)
  // perto do chão, um pouco para baixo: senão o painel tapa o que está a 3 m
  const perto=d.i==10?1:d.i==11?1-sm(0,8,d.parede):d.i==9||d.i>11&&d.i<17?1-sm(2,9,FOSSA.chaoEm(d)):0,nariz=ar?0:.27*(1-sm(50,115,z))-.1*perto;
  const N=vezes(giro(g,0,0),giro(Math.sin(t*.11)*.02*(.15+Math.abs(bal)),-.06+nariz+bal*.05+Math.sin(t*.37)*.006,bal*.06+Math.sin(t*.29+1)*.006+d.tranco*.02*Math.sin(t*41)*(typeof S!='undefined'&&S.trem!==undefined?S.trem:1))),C=vezes(N,giro(olhar.y||0,(olhar.p||0)-(olhar.pes?1.134:0),0));
  const ca=corAgua(z),li=d.farol*apa*(d.f=='navio'?0:1),pn=(pnl.luz===undefined?1:pnl.luz)*apa*(1-.85*d.escuta),q6=Math.min(1,Math.max(0,(z-60)/540)),c0=FOSSA.chaoEm(d),alt=c0===null?99:Math.max(0,c0);
  // o alto do quadro cai mais devagar que o resto: é de lá que vem a última luz. Sempre caindo. Perto do chão, a luz do farol que ele devolve clareia o lado de baixo
  const cla=li*(1-sm(3,20,alt))*(d.i==10&&d.borda<2?0:1);let wt=ca.map(v=>v*1.5*Math.pow(3.33,q6)+.004),wh=ca.map((v,i)=>v*.42*Math.pow(1.48,q6)+[.004,.015,.028][i]+cla*[.006,.009,.009][i]),wb=ca.map((v,i)=>v*.1+[.003,.010,.019][i]+cla*[.075,.1,.095][i]);
  if(ar){wt=[.22,.5,.78];wh=[.72,.86,.92];wb=[.5,.66,.74]}
  if(d.apagado){const k=.04+.96*apa;wt=wt.map(v=>v*k);wh=wh.map(v=>v*k);wb=wb.map(v=>v*k)}
  // quem olha para os pés leva as lâmpadas junto: são outras duas, embaixo do barco
  const NL=olhar.pes?vezes(N,giro(0,-1.134,0)):N,ps=olhar.pes,LA=(ps?[[-.7,.35,.1],[.7,.35,.1]]:[[-1.35,1,1.1],[1.35,1,1.1]]).map(v=>roda(NL,v)),LD=(ps?[[.07,-.06,1],[-.07,-.06,1]]:[[.2,-.24,1],[-.2,-.24,1]]).map(v=>{const l=Math.hypot(...v);return roda(NL,v.map(q=>q/l))}),OL=[0,0,0];
  U={C,cp:OL,ft,asp,wt,wh,wb,fa:[...LA[0],...LA[1]],fd:[...LD[0],...LD[1]],fk:li*FK,ru:7,tl:7,z,N,ca};const fora=ar?[1,1,1].map(v=>v*.9):z<200?ca.map(v=>v*1.25):ca.map((v,i)=>v*.9+li*[.05,.085,.095][i]+cla*.05);
  gl.activeTexture(gl.TEXTURE7);painel(d);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // 1. cabine: fica parada, e tapa a água. Só o buraco do vidro paga o resto. Ela tem uma faixa de profundidade só dela: nada lá de fora entra, nem a linha d'água
  gl.depthRange(0,.05);const cab={C:CINZA,cp:OL,ft,asp},k=Math.max(1,Math.floor(Math.min(W*.96/PW,H*.84/PW))),pw=PW*k,ph=PH*k,py=Math.max(1,Math.round(H*.5*(1-.522/ft)-ph/2)),pxx=Math.round((W-pw)/2),ret=[(pxx+pw/2)/W*2-1,(py+ph/2)/H*2-1,pw/W,ph/H],cinza=(pn*.9+.03);
  gl.bindTexture(gl.TEXTURE_2D,tP);set(P.painel,{ret,vir:[1,1],kp:[.02+1.03*pn,1],tl:7});traca(M.quadro);V.ret=[pxx,H-py-ph,pw,ph];
  gl.bindTexture(gl.TEXTURE_2D,tR);set(P.cabine,{...cab,fora:fora.map(v=>v*(ar?1:apa)),fo2:fora.map(v=>v*(ar?1:apa)),pai:[.34*cinza,.42*cinza,.36*cinza],pn,ru:7,mv:[0,0,0,1]});traca(M.cabine);
  {const l=.085-.05*Math.max(0,d.porca)+.012*Math.min(0,d.porca)*-1,mx=-.235,my=.205;set(P.cabine,{mv:[mx,my,.262,l]});traca(M.barbante);set(P.cabine,{mv:[mx+Math.sin(t*1.9)*.0015*(.3+Math.abs(bal)),my-l-.009,.261,1]});traca(M.porca)}
  // 2. sólidos lá fora, do mais perto para o mais longe
  gl.depthRange(.05,1);  solido=ar?[.95,.95,.92]:ca.map(v=>v*.55);set(P.solido,U);const B=FOSSA.B;
  if(d.f=='navio'||d.f=='conves'||d.f=='gancho'&&d.t<12&&z<=0)pinta(M.conves,{P:[d.f=='gancho'?-Math.max(0,d.t-3)*1.1:0,d.f=='gancho'?z:0,0],nev:.0005,gr:[.05,.2,.3,0]});
  // no convés a água fica uns 5 m abaixo; no gancho, à distância que d.z diz
  const tona=z<150,ny=d.f=='navio'||d.f=='conves'?-5:d.f=='gancho'&&d.t<8?Math.min(-5,z):z+(d.i<4?d.onda*.25:0);
  if(!ar&&d.i<4&&z<12){const s=d.f=='queda1'&&d.k>1?d.aux:0,o=d.f=='queda1'&&d.k==0?Math.sin(t*6)*.05:0;pinta(M.gente,{R:giro(Math.PI-.3,.1,0),P:[.85+s*.05,z-4.1+o-.1+s*.25,2.6+s*.05],nev:.03,amb:ca.map(v=>v*1.6)})}
  else if(d.f=='queda1'&&d.k>1)pinta(M.gente,{R:giro(Math.PI-.3+d.aux*.06,-.3,0),P:[1.4,z-3.5+d.aux*.2,3.2],nev:.03,amb:ca.map(v=>v*1.6)});
  if(d.i>=2&&d.i<7&&z<212&&!d.subindo){const y=z%15;// o cabo do navio: o mundo sobe com a fundura, e as cores das faixas repetem a cada 15 m
   if(z<175)pinta(M.cabo,{P:[-.95,y,2],nev:.05,amb:ca.map(v=>v*1.8),gr:[.5,2,.2,0]});else{const e=z-200;pinta(M.cabo,{P:[-.95,y+15*Math.round((30+e-y)/15),2],nev:.05,amb:ca.map(v=>v*1.8),gr:[.5,2,.2,0]});pinta(M.ponta,{P:[-.95,e,2],nev:.05,amb:ca.map(v=>v*2)})}}
  if(!ar&&z<190&&!d.subindo)pinta(M.casco,{R:giro(1.15,0,0),P:[-9,ny,24],nev:.014,smb:.5+Math.min(.5,z*.003),amb:ca.map(v=>v*1.1),gr:[.03,.1,.5,0]});if(!ar&&d.i<4&&z<60)pinta(M.boia,{P:[.1,ny-.1,.9],nev:.03,amb:ca.map(v=>v*1.4)});
  const PEDRA={con:.3,gr:[.13,.43,1.1,.4],par:1,nev:.05};
  // no fim da parede o relógio corre: a fundura de d.z já não serve, e ela só recua
  if(d.i==9&&alt<40||d.f=='beirada'||d.f=='parede'&&(d.k<2||d.tr<7)){const r=d.f=='parede'&&d.k>1?d.tr:0;pinta(M.beira,{P:[0,(r?d.z1+r*.3:d.z)-FOSSA.LUGAR.pat-OLHO,d.borda-r*r*.35],...PEDRA})}
  if(d.f=='beirada'&&d.borda<2.5&&d.borda>-9){const s=(2.5-d.borda)*1.2;pinta(M.torrao,{R:giro(s,s*.7,0),P:[.35,-OLHO-L_(d)-.21*s*s,d.borda+.1+s*.12]})}
  if(d.i>=12&&d.i<17&&alt<24){const m=v=>((v%12)+12)%12;pinta(M.chao,{P:[-m(d.px||0),-alt-OLHO,-m(d.pz||0)],amb:solido.map((v,i)=>v+cla*[.05,.06,.055][i]),con:.22,gr:[.16,.55,.5,0]})}
  if(B&&B.desenha)B.desenha(d,U,pinta);
  // 3. água por trás de tudo
  gl.depthFunc(gl.LEQUAL);set(P.agua,U);traca(M.agua);if(tona){const q=Math.exp(-Math.max(0,z)*.01);set(P.tona,{...U,on:[(t*.3)%40,0,(t%80)*.7854,ny],ceu:[.55,.86,.98].map(v=>v*q),sol:[1,.97,.85].map(v=>v*q),ver:[.03,.14,.2],sd:[-.36,.34]});traca(M.tona)}
  // 4. o que é só luz soma; a lama tapa
  gl.depthMask(false);gl.enable(gl.BLEND);const solta=(pr,des,m)=>{if(!vq)return;gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,vb.subarray(0,vq));m.usa=vq/9;vq=0;gl.blendFunc(gl.ONE,gl.ONE);set(P[pr],{...U,des});traca(m)};
  if(!ar&&z<120){raios(z,t);solta('feixe',[1,1,(t*.006)%1,0],M.veu)}
  if(d.lama>.02&&alt<8){const nova=Math.abs(t-nuv.t)>.1||li!=nuv.l;if(nova){nuv.t=t;nuv.l=li;nuvem(C,d,li,t,-alt-OLHO);gl.bindBuffer(gl.ARRAY_BUFFER,M.nuvem.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,vb.subarray(0,vq));M.nuvem.usa=vq/9;vq=0}if(M.nuvem.usa){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);set(P.lama,{...U,des:[1,1,(t*.004)%1,-(t*.006)%1]});traca(M.nuvem)}}
  // pelos pés, com o chão colado, a lâmina do feixe apareceria cortada por ele
  if(li>.01&&!ar){const ca2=FOSSA.chaoEm(d);cone(C,LA,LD,ps&&ca2!==null?li*sm(1,7,ca2):li,t);solta('feixe',[1,1,0,(t*.01)%1],M.veu)}
  // 5. neve: anda com d.neve, na velocidade de verdade
  gl.blendFunc(gl.ONE,gl.ONE);const fr=v=>((v%1)+1)%1,por=FP.nivel>2?.6:1,pa=(m,n,o)=>{m.usa=Math.min(m.n,n);set(P.pontos,{...U,...o});traca(m,gl.POINTS)};
  if(!ar){const cx=z<60?14:11,mu=1+1.6*Math.exp(-Math.pow((z-500)/45,2));pa(M.po,Math.round((FP.leve?800:2200)*por*mu*(z>9000?.72:1)),{cx:[cx,cx,cx],ct:[0,0,0,cx/2],an:[fr(t*.0004-(d.px||0)/cx),fr(d.neve/cx),fr(-t*.0006-(d.pz||0)/cx)],tp:[t%80,H/ft/2,1],amb:z<700?[.5,.8,1].map(v=>v*(ca[2]*5.5+.03)):ca})}
  // luz de bicho: uma de vez em quando com o farol apagado (V.faisca), e muitas na volta, em três levas que não batem juntas. Cada uma dura menos de meio segundo e fica parada na água
  const viva=(t0,q,n,L)=>{const f=Math.sin(q/.45*3.14),o=roda(C,[0,0,L*.62]);pa(M.fa,n,{cx:[L,L,L],ct:[o[0],o[1]+q*d.v,o[2],L*1.2],an:[fr(t0*.37),fr(t0*.71),fr(t0*.13)],tp:[t%80,H/ft/2*5,0],amb:[.5*f,1.1*f,2*f],fk:0})};
  if(V.fai>t||V.fai<t-9)V.fai=-9;if(t-V.fai<.45&&V.fai>=0)viva(V.fai,t-V.fai,2,1.8);if(d.cena=='luzes')for(let g=0;g<3;g++){const x=t+g*.53,q=x%1.6;if(q<.45)viva(Math.floor(x/1.6)*1.7+g*5.3,q,16,4.5)}
  // 6. o acrílico e o reflexo do painel nele, quando fora está escuro
  set(P.vidro,{...cab,vz:[...VZ,0],fora2:fora,pin:d.pingo,ru:7});traca(M.vidro);const rf=.03*pn*(1-sm(.1,.5,Math.max(...ca)))*(1-.55*li)*(ar?0:1);if(rf>.002){gl.bindTexture(gl.TEXTURE_2D,tP);const f=1/(.3*ft);set(P.painel,{ret:[0,(.04-.615*.215)*f,.4545*.215*f/asp,.1925*.215*f],vir:[-1,-1],kp:[rf,0]});traca(M.quadro)}
  gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.depthRange(0,1);gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,null);return true};
 const L_=d=>FOSSA.LUGAR.pat-d.z;// quanto o barco está acima do patamar
 // chame com a faísca que passo avisou: V.faisca(d.T)
 V.faisca=t=>{V.fai=t};

 // raios de sol: fitas que descem da tona, abertas do lado do sol
 function raios(z,t){const k=Math.exp(-z*.028)*.2,D=[.3,-1,-.24];for(let i=0;i<14;i++){const g=i*2.399+.4,r=5+((i*7.13)%1)*3+i*.9,X=Math.sin(g)*r,Z=7+Math.cos(g)*r,w=.9+((i*3.7)%1)*1.6,a=k*(.35+.65*Math.abs(Math.sin(t*.35+i*1.7))),L=17+i%5*3,c3=[.55,.9,1],A=[X-w,z,Z],B=[X+w,z,Z],E=[X+D[0]*L-w*1.9,z+D[1]*L,Z+D[2]*L],F=[X+D[0]*L+w*1.9,z+D[1]*L,Z+D[2]*L],m=(a,b,q)=>a.map((v,j)=>mix(v,b[j],q)),m0=m(A,B,.5),m1=m(E,F,.5),at=q=>[m(A,E,q),m(m0,m1,q),m(B,F,q)],H3=[[at(0),0,0],[at(.2),a,.07],[at(1),0,.3]];
   for(let j=0;j<2;j++){const[[p0,q0,r0],ka,ua]=H3[j],[[p1,q1,r1],kb,ub]=H3[j+1],x=i*.3,y=x+.05;vv(p0,c3,0,x,ua);vv(q0,c3,ka,y,ua);vv(p1,c3,0,x,ub);vv(q0,c3,ka,y,ua);vv(q1,c3,kb,y,ub);vv(p1,c3,0,x,ub);vv(q0,c3,ka,y,ua);vv(r0,c3,0,x,ua);vv(r1,c3,0,x,ub);vv(q0,c3,ka,y,ua);vv(r1,c3,0,x,ub);vv(q1,c3,kb,y,ub)}}}
 // cone do farol: duas lâminas cruzadas ao longo de cada feixe; na beirada é zero
 function cone(C,LA,LD,li,t){for(let q=0;q<2;q++){const a=LA[q],d=LD[q],o=roda(C,[0,0,1]);let u=[d[1]*o[2]-d[2]*o[1],d[2]*o[0]-d[0]*o[2],d[0]*o[1]-d[1]*o[0]];const l=Math.hypot(...u)||1;u=u.map(v=>v/l);const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
   for(const[ei,pe]of[[u,1],[w,.5]]){const P=(s,k)=>a.map((v,j)=>v+d[j]*s+ei[j]*k*s*.5),br=s=>.30*pe*li*Math.exp(-s*.2)/(1+s*.35),N=7;for(let i=0;i<N;i++){const s0=.05+Math.pow(i/N,1.5)*15,s1=.05+Math.pow((i+1)/N,1.5)*15,c0=[.42*Math.exp(-s0*.3),.74*Math.exp(-s0*.06),.86],c1=[.42*Math.exp(-s1*.3),.74*Math.exp(-s1*.06),.86],tt=(t*.004)%1,u0=s0*.03-tt,u1=s1*.03-tt;for(const k of[-1,1]){
     vv(P(s0,0),c0,br(s0),u0,q);vv(P(s0,k),c0,0,u0,q+.2*k);vv(P(s1,0),c1,br(s1)*(i<N-1),u1,q);vv(P(s0,k),c0,0,u0,q+.2*k);vv(P(s1,k),c1,0,u1,q+.2*k);vv(P(s1,0),c1,br(s1)*(i<N-1),u1,q)}}}}}
 // lama levantada: bolos baixos e largos, e fitas que sobem devagar e entortam. Refeita 10 vezes por segundo
 function nuvem(C,d,li,t,y0){const Cx=C.slice(0,3),Cy=C.slice(3,6),la=d.lama,f=1-la*.6,n=FP.leve?6:9,tom=(p,r)=>{const q=Math.hypot(...p),lz=FK*.4*li*(.2+.8*sm(.9,2.6,r))/(1+q*q*.06);return[.92,.9,.78].map((v,j)=>Math.min(.95,v*lz*.42*Math.exp(-[.13,.05,.03][j]*q*1.7)))},G=d.gira*Math.PI/180;
  for(let i=0;i<n;i++){const g=G-.95+i*2.1/n+Math.sin(i*5.1)*.1,r=(1.7+(i*37%11)/11*2.2)*(.6+.4*f),s=1.6*(.5+.6*f),p=[Math.sin(g)*r,y0+.3*(.35+.65*f)+Math.sin(t*.1+i)*.04,Math.cos(g)*r+.4],cor=tom(p,r),al=.8*Math.min(1,la*1.3),e=(a,b)=>p.map((v,j)=>v+Cx[j]*a*s+Cy[j]*b*s*.42);let an=null;for(let k=0;k<=7;k++){const h=k/7*6.2832,q=e(Math.sin(h),Math.cos(h)),uu=[i*.37+Math.sin(h)*.13,i*.21+Math.cos(h)*.1];if(an){vv(e(0,0),cor,al,i*.37,i*.21);vv(an[0],cor,0,...an[1]);vv(q,cor,0,...uu)}an=[q,uu]}}
  for(let i=0;i<n;i++){const g=G-.8+i*1.8/n+Math.sin(i*3.7)*.12,r=2+(i*53%7)/7*1.9,al=(.3+.95*la)*Math.min(1,la*2)*(.7+(i*29%5)*.09),alt=(1+(i*31%7)/7*1.3)*(.3+.7*f),lg=.15+.3*f,o=[Math.sin(g)*r,y0-.1,Math.cos(g)*r+.4],cor=tom(o,r).map(v=>Math.min(.95,v*1.35));let an=null;
   for(let k=0;k<=7;k++){const q=k/7,dx=(Math.sin(q*3.4+i*1.9+t*.07)*.2+Math.sin(q*7.5+i*2.3+t*.05)*.11)*q*(.5+.5*f)*alt,w=lg*(.5+1.5*q-.9*q*q),y=q*alt,a=al*Math.pow(1-q,1.2)*Math.min(1,q*5+.15),pt=c=>o.map((v,j)=>v+Cx[j]*(dx+c*w)+Cy[j]*y),n=[pt(-1),pt(0),pt(1),a,i*.31,i*.17+q*.34];
    if(an)for(const c of[0,2]){vv(an[c],cor,0,an[4]+(c-1)*.07,an[5]);vv(an[1],cor,an[3],an[4],an[5]);vv(n[1],cor,a,n[4],n[5]);vv(an[c],cor,0,an[4]+(c-1)*.07,an[5]);vv(n[1],cor,a,n[4],n[5]);vv(n[c],cor,0,n[4]+(c-1)*.07,n[5])}an=n}}}
 V.kit={sm,mix,giro,vezes,roda,vn,fb,grade,caixa,junta,tubo,corAgua,traca,OLHO,FORMA};
 FOSSA.V=V})();
