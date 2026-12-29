// Céu, mar em perspectiva e coluna d'água por shader, em baixa resolução e com cores quantizadas (pixel art).
const HZ=30; // altura do horizonte acima do corte da água
const FS=`precision highp float;
uniform vec2 R;uniform float cam,t,dp,sw,nightK,cover,rain,fog,flash,sunI,turb,moonI;
uniform vec3 top,bot,w0,w1,lit,sunC;uniform vec2 sun,moon;uniform sampler2D tex;uniform vec2 texS;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=mod(p,512.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
float wv(float x){return sw*(sin(x*.045+t*1.1)+.5*sin(x*.09-t*1.6+1.)+.25*sin(x*.21+t*2.3));}
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float by(vec2 p){return b2(p*.5)*.25+b2(p);}
vec3 skyc(float e){return mix(bot,top,pow(clamp(e,0.,1.),.65));}
vec3 clouds(vec2 p,vec3 c,float e){float n=fb(vec2(p.x*.018+t*.012,e*5.5+3.)+vec2(0.,t*.003));float m=smoothstep(.78-cover*.42,.98-cover*.36,n+.12);
 float sh=fb(vec2(p.x*.018+t*.012+.12,e*5.5+3.35));vec3 cl=mix(mix(vec3(1.),bot,.35),mix(top,vec3(.32,.36,.42),.6),clamp(cover*.55+(sh-.42)*1.3,0.,1.));
 return mix(c,cl*mix(vec3(1.),lit,.8),m*.92);}
float hgt(vec2 p){float a=0.;p+=vec2(ns(p*.7+t*.2),ns(p*.6-t*.15))*1.2;a+=sin(p.x*.9+p.y*.7+t*1.3)*.5;a+=sin(p.x*1.7-p.y*1.1-t*1.7)*.3;a+=ns(p*2.3+vec2(t*.7,-t*.5))*.9;a+=ns(p*5.1-vec2(t*.9,t*.4))*.45;return a;}
void main(){
 vec2 f=vec2(floor(gl_FragCoord.x),R.y-1.-floor(gl_FragCoord.y));float x=f.x,y=f.y+cam,sy=wv(x);vec3 c;
 float skyH=max(60.,R.y*.54-${HZ}.);
 if(y<-${HZ}.){ // céu
  float up=-${HZ}.-y,e=up/skyH;c=skyc(e);
  float st=step(.9955,h2(vec2(x,floor(y)+400.)))*nightK*(1.-cover)*step(.05,e);c+=st*(.5+.5*sin(t*2.+h1(x)*40.));
  float ds=distance(vec2(x,y),sun);c+=sunC*sunI*(exp(-ds*ds/700.)*.5+exp(-ds*.03)*.22);if(ds<7.5)c=mix(c,mix(sunC,vec3(1.),.55),clamp(sunI*2.,0.,1.));
  float dm=distance(vec2(x,y),moon);c+=vec3(.6,.7,1.)*moonI*exp(-dm*.045)*.3;if(dm<6.5&&moonI>.05){float cr=ns(vec2(x,y)*.45);c=mix(c,vec3(.93,.94,.86)-step(.62,cr)*.16-step(5.,distance(vec2(x,y),moon+vec2(-1.5,-1.)))*.1,clamp(moonI*1.6,0.,1.));}
  c=clouds(vec2(x,y),c,e);
  vec2 q=vec2(x+.5,texS.y-up+.5)/texS;if(q.y>0.){vec4 s=texture2D(tex,q);c=mix(c,mix(s.rgb*lit,bot*mix(vec3(1.),lit,.5),clamp(fog*.75+rain*.25,0.,.92)),step(.5,s.a));}
  c+=flash*.55;
 }else if(y<sy){ // superfície até o horizonte
  float r=y+${HZ}.,z=${HZ}./(r+.8),k=1./(1.+z*.35);vec2 p=vec2((x-R.x*.5)*z*.07,z*3.2);
  float h=hgt(p),dx=hgt(p+vec2(.16,0.))-h,dz=hgt(p+vec2(0.,.22))-h;float am=.55+sw*.22;dx*=am;dz*=am;
  float e=.05+r/${HZ}.*.35+dz*.9*k+abs(dx)*.4*k;vec3 sk=skyc(e);sk=clouds(vec2(x+dx*30.,y),sk,clamp(e*1.3,0.,1.));
  vec3 body=mix(w0,w1,.45)*lit*(.72+h*.16);float fr=clamp(.86-r/${HZ}.*.52-dz*.75*k,.12,.95);c=mix(body,sk*.94,fr);
  // reflexo do cenário
  vec2 q=vec2(x+.5+dx*9.,texS.y-(r*2.1+dz*7.+1.))/texS;if(q.y>0.&&q.x>0.&&q.x<1.){vec4 s=texture2D(tex,q);c=mix(c,mix(s.rgb*lit*.72,body,.3),step(.5,s.a)*(1.-r/${HZ}.*.5)*(1.-fog)*.85);}
  // caminho de luz do sol e da lua
  float wid=5.+r*.9,ks=max(0.,1.-abs(x-sun.x+dx*14.)/wid),km=max(0.,1.-abs(x-moon.x+dx*14.)/(wid*.8));float gl=smoothstep(.02,.2,dz*k+dx*.5*k+.06);
  float low=clamp(1.3+(sun.y+${HZ}.)/skyH,.35,1.3);c+=sunC*sunI*low*(ks*ks*gl*1.1+ks*.12);c+=vec3(.75,.84,1.)*moonI*(km*km*gl*.85+km*.05);
  c+=sunC*sunI*step(.93,h2(floor(vec2(x,y+floor(t*5.)*3.))))*gl*.16;
  // cristas de espuma e pingos
  c=mix(c,vec3(.92,.97,1.)*lit,smoothstep(1.28,1.5,h+sw*.09+rain*.05)*clamp(sw*.22,0.,.8)*k*1.4);
  if(rain>.02){float g=h2(floor(vec2(x*.34,y*.8))+floor(t*9.)*7.);c+=step(1.-rain*.1,g)*.24*lit;}
  c=mix(c,bot*mix(vec3(1.),lit,.4),clamp((1.-r/7.)*.4+fog*.65*(1.-r/60.),0.,.95));c+=flash*.3;
 }else{ // coluna d'água
  float d=y-sy,q=clamp(d/dp,0.,1.);vec3 a=mix(w0,w1,pow(q,.62));float dl=dot(lit,vec3(.333));
  c=a*mix(lit,vec3(dl),.35)*(1.-.12*q);
  c+=(fb(vec2(x*.03+t*.05,y*.035))-.47)*.07*(1.-q);
  float sun2=clamp((sun.x-x)/R.x,-1.,1.),ang=(sun.x/R.x-.5)*.9;float sx=x-d*ang*-1.;
  float ry=ns(vec2(sx*.055+t*.10,t*.12))*ns(vec2(sx*.13-t*.16,t*.09+4.));ry=smoothstep(.2,.62,ry);
  float fade=exp(-d/(170.*(1.-turb*.62)))*(.35+.65*exp(-abs(x-sun.x)/R.x*1.4));c+=sunC*sunI*ry*fade*.62;c+=vec3(.45,.6,.95)*moonI*ry*fade*.22;
  float ca=pow(1.-abs(ns(vec2(x*.12+t*.3,d*.16-t*.25))*2.-1.),4.)*exp(-d/26.);c+=(sunC*sunI*.42+vec3(.3,.4,.6)*moonI*.3)*ca;
  if(d<1.2)c=mix(bot,vec3(1.),.45)*mix(vec3(1.),lit,.7);else if(d<3.2)c=mix(c,mix(bot,w0,.4)*lit,.6);
  float mp=step(.9972,h2(floor(vec2(x+floor(t*1.2+sin(y*.1)*2.),y-floor(t*3.)))));c+=mp*.16*(1.-q*.4)*(dl*.7+.3);c+=flash*.2*exp(-d/80.);
 }
 float N=26.;c=floor(clamp(c,0.,1.)*N+by(f)*.92)/N;gl_FragColor=vec4(c,1.);
}`;
const WATER=(()=>{let gl,cv,U={},pr,tx,ok=false,tw=1,th=1;
 function init(){try{cv=mk(4,4);gl=cv.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true});if(!gl)return;
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});ok=true}catch(e){console.warn('Sem shader:',e.message);ok=false}}
 return{init,scene(c){tw=c.width;th=c.height;if(ok)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)},
  draw(g,W,H,u,far){
   if(!ok||gl.isContextLost()){ // reserva simples sem WebGL
    const css=v=>'rgb('+v.map(q=>Math.round(clamp(q,0,1)*255))+')',m=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t),L=(a)=>a.map((q,i)=>q*u.lit[i]);
    for(let y=0;y<H;y+=4){const yy=y+u.cam;g.fillStyle=css(yy<-HZ?m(u.bot,u.top,clamp((-HZ-yy)/90,0,1)):yy<0?L(m(u.bot,u.w0,(yy+HZ)/HZ)):L(m(u.w0,u.w1,Math.pow(clamp(yy/u.dp,0,1),.6))));g.fillRect(0,y,W,4)}
    g.drawImage(far,0,-HZ-th-u.cam);return}
   if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);
   const s=(n,...v)=>{const l=U[n]===undefined?U[n]=gl.getUniformLocation(pr,n):U[n];if(l)gl['uniform'+v.length+'f'](l,...v)};
   s('R',W,H);s('texS',tw,th);for(const k in u)Array.isArray(u[k])?s(k,...u[k]):s(k,u[k]);
   gl.drawArrays(gl.TRIANGLES,0,3);g.drawImage(cv,0,0)}}})();
