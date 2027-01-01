// Sinais na água: marolas, sombras de peixe, bolhas, espuma, redemoinhos e o rastro do barco.
// São marcas desenhadas sobre a superfície 3D, escondidas atrás do casco como qualquer objeto. As posições são do mundo, não do barco.
const SIN=(()=>{
 const ANEL=0,SOMBRA=1,REDE=2,ESPUMA=3,BOLHAS=4,MEDUSA=5,LUZ=6,ALGA=7,PEIXE=8,REDEP=9,FILHOTE=10,CARDUME=11,LULA=12,PE=13,MAX=240;
 let L=[],pr=null,vb=null,va=null,ctx0=null;
 // Dos acontecimentos (cenas.js): MEDUSA água-viva, LUZ brilho na água, ALGA sargaço (cinza: pedra-pomes), PEIXE morto, REDEP rede perdida, FILHOTE de tartaruga visto de cima (nada sozinho: t é o tempo das nadadeiras)
 // CARDUME punhado de peixe miúdo logo abaixo da água (br: clarão das barrigas, q: desenho). LULA vista de cima, a ponta das abas para o lado de giro (fu: 0 em cima, 1 no fundo; br: o quanto está clara)
 // PE a água em volta do que está de pé nela (colosso3d.js): lambe o pé, que tem raio 1/3,4 da marca, e sai em marolas
 // k: tipo; x,z: centro; r: raio em metros; d: duração; a: força; c: crescimento; giro, along: rotação e comprimento relativo; vx,vz: deriva
 const poe=(k,x,z,o)=>{if(L.length>=MAX)L.shift();const m={k,x,z,t:0,r:.5,d:1.5,a:1,c:0,giro:0,along:1,vx:0,vz:0,...o};L.push(m);return m};
 const anel=(x,z,r=.8,d=1.6,a=.8)=>poe(ANEL,x,z,{r:r*.15,c:r/d,d,a});
 const bolhas=(x,z,r=.35,a=1)=>poe(BOLHAS,x,z,{r,d:rnd(1,1.8),a,giro:rnd(6)});
 const espuma=(x,z,r=.4,d=2,a=.8,o)=>poe(ESPUMA,x,z,{r,c:.12,d,a,giro:rnd(6),...o});
 const redemoinho=(x,z,r=.34,a=.9)=>poe(REDE,x,z,{r,c:.05,d:2.6,a});

 // ---------- Peixes da simulação perto da isca ----------
 // A simulação 2D continua por trás. Aqui ela vira posição na água: a distância segue a linha e cada peixe tem um desvio lateral, que some quando ele chega na isca.
 const lado=f=>f.lt===undefined?(f.lt=rnd(-3.2,3.2)):f.lt;
 function onde(f){const tp=tip(),b=B3[S.boat],esc=Math.max(10,(G.fx1||W)-tp.x),D=b.zf*.55+2+(G.D0||12)*clamp((f.x-tp.x)/esc,-.1,1.5),k=clamp((Math.abs(f.x-G.hx)-6)/50,0,1),l=lado(f)*k,s=Math.sin(G.az||0),c=Math.cos(G.az||0);return[s*D+c*l,c*D-s*l]}
 let bT=0;
 function peixes(dt){if(PESCA.on||!['sink','nibble','bite'].includes(G.st))return;bT-=dt;const tp=tip(),raso=FB().porte<4?86:120;
  for(const f of fish){if(f.x<tp.x-20||f.st=='hook')continue;const d=Math.hypot(f.x-G.hx,f.y-G.hy),perto=f.st=='look'||f.st=='come'||f.st=='nib';
   if(bT<0&&d<120&&f.y>=raso*.7&&Math.random()<(perto?.6:.08)){const p=onde(f);bolhas(p[0]+rnd(-.4,.4)+OFF.x,p[1]+rnd(-.4,.4)+OFF.z,rnd(.18,.4),perto?1:.7)}
   // rente à superfície, o peixe empurra uma marola
   if(f.y<30&&Math.random()<dt*(perto?3:1)){const p=onde(f);anel(p[0]+OFF.x,p[1]+OFF.z,rnd(.7,1.4),1.8,.75)}}
  if(bT<0)bT=.45}
 function sombras(){if(PESCA.on)return PESCA.sombras();if(!['sink','nibble','bite','fight'].includes(G.st))return[];const o=[],tp=tip(),raso=86;for(const f of fish){if(f.y>raso||f.x<tp.x-20||f.st=='hook'&&f.y<4)continue;const p=onde(f),m=clamp(f.L/26,.5,3.4);o.push({k:SOMBRA,x:p[0]+OFF.x,z:p[1]+OFF.z,r:.8*m,along:.5,giro:-(G.az||0)+Math.PI/2+(f.dir<0?Math.PI:0)+Math.sin(f.ph)*.12,a:1.15*(1-f.y/raso),t:f.ph*.12,d:1e9,c:0})}return o}

 // peixe que salta ao longe
 // quem: a espécie certa do cardume (uma de SP); sem ela, um peixe comum dali. m: comprimento em metros; sem ele, o do desenho
 let J=[];const salto=(x,z,quem,m)=>{const c=quem?[quem]:FISH.filter(f=>f.es.includes(S.env)&&f.r==0&&f.tipo=='p'&&f.modo!='observar');if(!c.length)return;const sp=pick(c);J.push({x,z,m,t:0,T:rnd(.65,.95),sp,L:sp.L*rnd(.9,1.2),dir:Math.random()<.5?1:-1,h:rnd(.5,1)});anel(x,z,1,1.6,.9);gotas(x,z)};
 const gotas=(x,z)=>{for(let i=0;i<7;i++)FP.pinga([x-OFF.x,FP.height(x-OFF.x,z-OFF.z)+.05,z-OFF.z],[rnd(-.8,.8),rnd(1,2.6),rnd(-.8,.8)],rnd(.4,.7))};
 function saltos(proj,alt,sh,atras){for(const j of J){const v=j.t/j.T,X=j.x-OFF.x+j.dir*(v-.5)*.9,Z=j.z-OFF.z,y=alt(X,Z),q=proj([X,y,Z]);if(!q||atras&&atras([X,y+j.h*Math.sin(v*Math.PI),Z]))continue;const k=q[3]/q[2],s=sprite(j.sp,j.L,false)[Math.floor(j.t*12)%4].cv,w=Math.max(4,k*(j.m||clamp(j.L/26,.45,1.6))),e=w/s.width;g.save();g.beginPath();g.rect(0,0,1e4,q[1]+1);g.clip();g.translate(q[0],q[1]-Math.sin(v*Math.PI)*k*j.h);g.scale(j.dir,1);g.rotate((v-.5)*1.7);g.drawImage(s,-w/2,-s.height*e/2,w,s.height*e);g.restore()}}
 function step(dt){for(const j of J){j.t+=dt;if(j.t>=j.T){anel(j.x+j.dir*.45,j.z,1.3,1.9,1);gotas(j.x+j.dir*.45,j.z)}}J=J.filter(j=>j.t<j.T);for(const m of L){m.t+=dt;m.r+=m.c*dt;m.x+=m.vx*dt;m.z+=m.vz*dt}L=L.filter(m=>m.t<m.d);peixes(dt)}

 // ---------- Desenho ----------
 const VS=P=>`#version 300 es
precision highp float;in vec3 p;in vec2 q;in vec4 i;${P}out vec2 uv;out vec4 f;void main(){uv=q;f=i;gl_Position=proj(p);gl_Position.z-=.0006*gl_Position.w;}`;
 const FS=C=>C+`in vec2 uv;in vec4 f;out vec4 o;void main(){float r=length(uv),k=f.x,vida=f.y,a=f.z,s=f.w;vec3 c=vec3(.93,.97,1.)*(lit*.9+sunC*sunI*.1);float m=0.;
 if(k<.5){if(r>1.)discard;float e=abs(r-.82);m=smoothstep(.17,.02,e)*(1.-vida)+smoothstep(.12,.02,abs(r-.45))*.45*(1.-vida);}
 else if(k<1.5){float x=uv.x,y=uv.y+sin(x*3.-s*9.)*.1*(1.-x)*.5;float w=.62*pow(max(0.,1.-pow(abs(x-.12)/.86,2.)),.6);float ca=smoothstep(.0,.14,-x-.62)*smoothstep(.75,.2,abs(y)-(-x-.62)*.9)*step(-1.,x);m=max(smoothstep(w,w*.45,abs(y)),ca*.8)*.85;c=w1*lit*.13;}
 else if(k<2.5){if(r>1.)discard;float an=atan(uv.y,uv.x);float es=sin(an*2.+r*9.-s*7.*(1.-vida*.6));m=smoothstep(.25,.8,es)*smoothstep(1.,.55,r)*(1.-vida);float mi=smoothstep(.3,.0,r);c=mix(c,w1*lit*.3,mi);m=max(m,mi*.7*(1.-vida));}
 else if(k<3.5){if(r>1.)discard;float n=fb(uv*2.6+s)+ns(uv*7.+s*3.)*.35;m=smoothstep(.42+r*.42+vida*.45,.72+r*.42+vida*.45,n+.12);}
 else if(k>4.5){if(r>1.)discard;float q=k-floor(k);
  if(k<5.5){float p=.86+.1*sin(vida*60.+s),d=r/p;if(d>1.)discard;float a4=atan(uv.y,uv.x)+s;m=.3+.45*smoothstep(.7,1.,d)+.5*smoothstep(.09,.03,abs(length(uv)-.36-.09*cos(a4*4.)))*step(d,.7)+.12*sin(a4*16.)*smoothstep(.55,.95,d);c=mix(vec3(.78,.84,.95),vec3(.95,.72,.84),smoothstep(.55,.2,abs(d-.4)))*(lit*.85+.06);}
  else if(k<6.5&&q>.1){float x=uv.x,y=uv.y,w=.34*pow(max(0.,1.-pow(abs(x-.3)/.62,2.)),.5),te=step(x,-.2)*smoothstep(.1,.04,abs(abs(y)-.12-.05*sin(x*9.+s*9.)))*step(-1.,x),al=smoothstep(.6,.72,x)*step(x,.9)*step(abs(y),(.95-x)*1.5);m=max(max(smoothstep(w,w*.7,abs(y)),te*.8),al);c=mix(vec3(.95,.62,.56),vec3(1.,.93,.88),smoothstep(.2,.0,abs(y)))*(lit*.95+.17);}
  else if(k<6.5){m=smoothstep(1.,.25,r);c=mix(vec3(.12,.7,1.),vec3(.9,1.15,1.1),m*m)*1.25;}
  else if(k<7.5){float n=fb(uv*2.4+s)+ns(uv*8.+s*3.)*.42;m=smoothstep(.62+r*.42,.8+r*.42,n+.3);float cl=ns(uv*17.+s);c=(q>.1?mix(vec3(.36,.35,.35),vec3(.66,.64,.62),cl):mix(vec3(.3,.2,.05),vec3(.78,.58,.16),cl))*(lit*.9+sunC*sunI*.12);}
  else if(k<8.5){float x=uv.x,y=uv.y,w=.62*pow(max(0.,1.-pow(abs(x-.1)/.84,2.)),.6),ca=smoothstep(.0,.14,-x-.6)*smoothstep(.75,.2,abs(y)-(-x-.6)*.9);m=max(smoothstep(w,w*.8,abs(y)),ca);c=mix(vec3(.82,.86,.84),vec3(.5,.56,.55),smoothstep(-.1,.4,y))*(lit*.95+.03);}
  else if(k>12.95){if(r>1.)discard;float d=r*3.4;vec2 e=uv/max(r,.05),P=uv*s;float n1=ns(e*1.7+vec2(4.,t*.4)),n3=ns(e*2.6+vec2(t*.1,9.)),fio=smoothstep(.15,.03,abs(ns(P*3.3+vec2(t*.3,1.))-ns(P.yx*2.9+vec2(7.,t*.25)))),po=smoothstep(.56,.76,ns(P*10.+vec2(t*.5,-t*.4)));
   m=max(smoothstep(1.2+1.7*n1*n1,1.,d)*max(fio,po),smoothstep(.5,1.,sin(d*6.5-t*1.9+n3*2.))*smoothstep(3.3,1.1,d)*smoothstep(.36,.66,n3)*.4);c*=.72;}
  else if(k>11.5){float x=uv.x,y=uv.y*1.02,ay=abs(y),fu=q/.9,w=.33*pow(max(0.,1.-pow(abs(x-.36)/.62,2.6)),.6),ab=smoothstep(.02,.0,ay-.86*min((.98-x)*1.25,(x-.42)*2.2))*step(.42,x),ca=smoothstep(1.,.75,length(vec2(x+.27,y)/vec2(.14,.23)));
   // braços: seis fios que se abrem e se fecham atrás da cabeça
   float br=0.;if(x<-.3){float u=(-.3-x)/.68,l=.12+.36*u*(.6+.4*sin(s*3.2));br=smoothstep(.34,.12,abs(fract(ay/l*1.75+.12)-.5))*step(ay,l)*smoothstep(1.,.86,u);}
   float co=smoothstep(w,w*.8,ay)*step(-.22,x);m=max(max(co,ab*.9),max(ca,br*.9));float pi=ns(vec2(x*15.+s,y*17.));vec3 cl=mix(vec3(.68,.17,.13),vec3(1.,.9,.82),clamp(vida*1.25-.42+(pi-.5)*.8,0.,1.));cl=mix(cl,cl*.55,smoothstep(.45,1.,ay/max(w,.05))*co);
   float ol=smoothstep(.1,.05,length(vec2(x+.27,ay-.17)));cl=mix(cl,vec3(.55,1.,.85),ol);c=mix(cl*(lit*.75+.15+.5*vida),vec3(.08,.42,.55)*(lit*.6+.2+.7*vida),fu);m*=mix(1.,.5,fu);
   // clarão em volta do corpo, na água
   float ha=.34*(1.-fu)*(.35+vida)*smoothstep(1.,.15,length(vec2(x-.1,y*1.1)));if(ha>m){c=vec3(.16,.62,.74)*(.4+.6*vida);m=ha;}}
  else if(k>10.5){if(r>1.)discard;float y=uv.y*5.5,li=floor(y),h=h2(vec2(li,3.)),x=uv.x*2.6+h*5.+sin(s*2.+li*1.7)*.25,co=floor(x),h3=h2(vec2(co,li)+7.),fx=fract(x)-.5,fy=fract(y)-.5+(h3-.5)*.3;
   float w=.36*pow(max(0.,1.-pow(abs(fx-.04)/.4,2.)),.6),ra=smoothstep(.0,.1,-fx-.3)*step(abs(fy),(-fx-.26)*1.6)*step(-.48,fx);m=max(smoothstep(w,w*.6,abs(fy)),ra)*smoothstep(1.,.62,r+(h3-.5)*.4);
   float bi=smoothstep(.0,.35,vida*1.25-h3*.55)*step(.02,vida);c=mix(vec3(.05,.13,.18)*(lit+.05),vec3(.86,.96,1.)*(lit*1.02+sunC*sunI*.22+.04),bi);m*=.62+.38*bi;}
  else if(k>9.5){float x=uv.x,y=abs(uv.y),b=sin(s*8.)*.32,ca=length(vec2((x+.08)/.52,uv.y/.4)),ce=length(vec2(x-.56,uv.y)/vec2(.19,.15)),na=length(vec2(x-.2+(y-.3)*b,(y-.52)*.62)/vec2(.15,.27)),nt=length(vec2(x+.56,y-.28)/vec2(.15,.13));float t=min(min(ca,ce),min(na,nt));if(t>1.)discard;m=1.;c=mix(vec3(.1,.12,.15),vec3(.93,.92,.84),smoothstep(.62,.9,t))*(lit*.7+.42);}
  else{vec2 g=uv*7.+vec2(ns(uv*2.+s),ns(uv*2.+9.+s))*2.2,e=abs(fract(g)-.5);m=max(smoothstep(.36,.46,max(e.x,e.y)),.3)*smoothstep(1.,.72,r+ns(uv*3.+s)*.35);c=mix(vec3(.2,.5,.42),vec3(.62,.88,.74),ns(uv*11.))*(lit*.95+.04);}}
 else{if(r>1.)discard;vec2 g=uv*3.2,id=floor(g);float h=h2(id+floor(s*7.)),ph=fract(h*7.+vida*2.2);vec2 c2=fract(g)-.5+vec2(h2(id+3.)-.5,h2(id+9.)-.5)*.5;float d=length(c2);m=smoothstep(.1,.02,abs(d-.26*ph))*step(.45,h)*(1.-ph*.4);}
 m*=a;m=floor(m*6.+by(gl_FragCoord.xy)*.95)/6.;if(m<.08)discard;o=vec4(outc(c).rgb,min(m,.92));}`;
 // a placa recusou o programa: o jogo segue sem as marcas na água
 function prepara(x){ctx0=x;pr=null;const{gl,prog,PROJ}=x;try{pr=prog(VS(PROJ),FS(x.comum))}catch(e){console.warn('SIN sem imagem:',e&&e.message);return}va=gl.createVertexArray();vb=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);let o=0;for(const[n,s]of[['p',3],['q',2],['i',4]]){const l=gl.getAttribLocation(pr.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,36,o)}o+=s*4}gl.bindVertexArray(null)}
 // malha de 2x2 por marca, colada na altura da onda
 const G3=[-1,0,1],T3=[];for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=j*3+i;T3.push(a,a+3,a+1,a+1,a+3,a+4)}
 // tipo acima de 9: bicho que nada sozinho, e o último número é o tempo das nadadeiras. A luz sobe um pouco mais, para a crista da malha não a cobrir
 // escrito direto numa lista que só cresce: num acontecimento com cem marcas, criar listas a cada quadro pesava na TV
 let buf=new Float32Array(216*32);const P9=new Float64Array(27);
 function desenha(x,U,eye){if(ctx0!=x)prepara(x);if(!pr)return;const{gl,set}=x,S_=sombras(),ns=S_.length,nt=ns+L.length;if(buf.length<nt*216)buf=new Float32Array(nt*216*2);let n=0;
  for(let q=0;q<nt;q++){const m=q<ns?S_[q]:L[q-ns],X=m.x-OFF.x,Z=m.z-OFF.z,D=Math.hypot(X-eye[0],Z-eye[2]);if(D>95||(X-eye[0])*U.C[6]-eye[1]*U.C[7]+(Z-eye[2])*U.C[8]<-m.r*1.5-3)continue;const co=Math.cos(m.giro),si=Math.sin(m.giro),sobe=.012+D*.0022+(m.k==LUZ?.07:0),vida=clamp(m.t/m.d,0,1),al=(m.k==SOMBRA&&m.d<1e8||m.k==MEDUSA?m.a*Math.min(1,Math.sin(vida*Math.PI)*2.2):m.k==LUZ?m.a*(m.cinza?Math.sin(vida*Math.PI):1-vida)*Math.min(1,m.t*9):m.k>LUZ?m.a*Math.min(1,m.t*.5,(m.d-m.t)*.5):m.a)*clamp(1.4-D/80,0,1),k=m.cinza?m.k+.25:m.k==LULA?m.k+m.fu*.9:m.k,vd=m.br===undefined?vida:m.br,w=m.k==CARDUME?(m.t+m.q)%7.854:m.k==PE?m.r:m.k==SOMBRA||m.k==REDE?m.t:m.k>9?m.t%7.854:m.giro;
   if(al<=0)continue;for(let j=0;j<9;j++){const u=G3[j%3]*m.r,v=G3[j/3|0]*m.r*m.along,a=X+u*co-v*si,b=Z+u*si+v*co;P9[j*3]=a;P9[j*3+1]=FP.height(a,b)+sobe+(m.k==PE&&j==4?m.r*.16:0);P9[j*3+2]=b}
   for(let i=0;i<24;i++){const j=T3[i];buf[n]=P9[j*3];buf[n+1]=P9[j*3+1];buf[n+2]=P9[j*3+2];buf[n+3]=G3[j%3];buf[n+4]=G3[j/3|0];buf[n+5]=k;buf[n+6]=vd;buf[n+7]=al;buf[n+8]=w;n+=9}}
  if(!n)return;
  set(pr,U);gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,n/9);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
 return{poe,anel,bolhas,espuma,redemoinho,salto,saltos,step,desenha,limpa(){L=[]},get lista(){return L},ANEL,SOMBRA,REDE,ESPUMA,BOLHAS,MEDUSA,LUZ,ALGA,PEIXE,REDEP,FILHOTE,CARDUME,LULA,PE}})();
