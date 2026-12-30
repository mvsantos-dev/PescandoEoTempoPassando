// O que o mapa de verdade (baia.js) muda no jogo: maré, corrente, fundo, encalhe, abrigo do vento, pontos de pesca, cor da água e onde o barco está.
// Só vale no primeiro trecho pronto: do Rocio até a Ilha das Cobras. Nos outros lugares tudo continua como era.
const MARGEM=(()=>{
 const E1=BAIA.ESCALA,{sv,acaso}=BAIA;
 const AREA=[-5600,11900,-5400,5200].map(v=>v*E1);                 // até onde se rema neste trecho: oeste, leste, sul e norte (m do jogo)
 const GIRO=2.3;                                                  // o vento de costume vem do leste, como em Paranaguá. Nos outros lugares o rumo 0 do jogo não é o norte
 const vale=()=>TERRA.on;
 const nivel=()=>tide.h||0,seco=(x,z)=>BAIA.chao(x,z)-nivel();     // altura do chão acima da água; negativo é profundidade
 const km=()=>BAIA.doMar(OFF.x,OFF.z);

 // ---------- Maré e corrente ----------
 // dh: horas a partir de agora
 const mare=(dh=0)=>BAIA.mare(S.hour+dh,S.moon+dh/24,km()),ritmo=()=>clamp(BAIA.sobe(S.hour,S.moon,km())/.46,-1,1);
 const cs=[0,0,-1];                                               // a corrente é pedida várias vezes por passo: guarda por instante
 function corrente(){if(cs[2]!=G.t){const c=BAIA.corrente(OFF.x,OFF.z,BAIA.sobe(S.hour,S.moon,km()));const f=typeof CENAS=='undefined'?1:CENAS.corrente;cs[0]=c[0]*f;cs[1]=c[1]*f;cs[2]=G.t}return[cs[0],cs[1]]}

 // ---------- Fundo e encalhe ----------
 // metros de água num ponto, a partir do barco
 const fundo=(x,z)=>Math.max(.05,-seco(x+OFF.x,z+OFF.z)-(TERRA.solido(x+OFF.x,z+OFF.z)?9:0));
 // há água para o que boia ou nada neste ponto? Fora do mapa de verdade, sempre
 const livre=(x,z,m=1)=>!vale()||fundo(x,z)>m;
 // a isca pode cair neste ponto? Não em seco, nem dentro do mato, nem em cima de um navio
 const isca=(x,z)=>!vale()||fundo(x,z)>.35&&BAIA.dist(x+OFF.x,z+OFF.z)>.5;
 // o casco encosta no fundo: ele segura o peso e a lama freia. Quem encalha espera a maré ou rema de volta
 const PES=[[0,-1.35],[-.4,-.3],[.4,-.3],[0,.7],[0,1.7]];let preso=0;
 function encosta(B){let n=0;const T=B.T||.15;for(const[px,pz]of PES){const p=FP.casco([px,-T,pz]),pen=seco(p[0]+OFF.x,p[2]+OFF.z)-p[1];if(pen<=0)continue;const vx=B.vx+B.w*p[2],vz=B.vz-B.w*p[0],N=Math.max(0,5200*Math.min(pen,.3)-700*(B.vy||0)),v=Math.hypot(vx,vz)+.09,a=-.42*N/v;n+=N;B.forca(p[0],p[1]-FP.st.y,p[2],vx*a,N,vz*a)}
  const era=preso;preso+=((n>260?1:0)-preso)*.03;if(preso>.5&&era<=.5){SND.toc(1.4);SND.raspa&&SND.raspa()}
  // borda do trecho: uma corrente mansa traz de volta
  const l=Math.max(0,AREA[0]-OFF.x)-Math.max(0,OFF.x-AREA[1]),m=Math.max(0,AREA[2]-OFF.z)-Math.max(0,OFF.z-AREA[3]);if(l||m)B.forca(0,0,0,l*14,0,m*14)}
 // barranco, cais, navio e boia param o barco. Lama que apareceu porque a maré desceu não empurra ninguém: isso é com encosta. Devolve o quanto ele precisa voltar
 function bate(x,z,h){let bx=0,bz=0;const s=Math.sin(h),c=Math.cos(h);for(const f of[1.9,.6,-1.2]){const X=x+bx+s*f,Z=z+bz+c*f,m=BAIA.dist(X,Z),t=seco(X,Z),a=m<.5?.16+Math.min(.5,.5-m)*.4:t>.16&&t>seco(OFF.x+s*f,OFF.z+c*f)+1e-4?t:0;if(a>.16){const gx=BAIA.dist(X+2,Z)-BAIA.dist(X-2,Z),gz=BAIA.dist(X,Z+2)-BAIA.dist(X,Z-2),n=Math.hypot(gx,gz)||1,q=Math.min(.02,(a-.16)*1.2);bx+=gx/n*q;bz+=gz/n*q}
   const b=TERRA.empurra(X,Z,.62);if(b){bx+=b[0];bz+=b[1]}}return bx||bz?[bx,bz]:null}

 // ---------- Vento ----------
 // atrás do mato, do morro ou do cais o vento chega mais fraco: mede a terra do lado de onde ele vem
 function abrigo(){const n=WIND.sp||1,vx=-WIND.x/n,vz=-WIND.z/n;for(let r=3;r<62;r+=4){const x=OFF.x+vx*r,z=OFF.z+vz*r;if(BAIA.dist(x,z)<0||TERRA.solido(x,z))return.85*(1-sv(8,58,r))}return 0}

 // ---------- Cenário para a pesca ----------
 // raiz e pedra da margem viram obstáculos redondos em volta do barco: o peixe se enrosca neles e o robalo mora ali
 let C=[],cx=1e9,cz=1e9;function coisas(){if(Math.hypot(OFF.x-cx,OFF.z-cz)<9)return C;cx=OFF.x;cz=OFF.z;C=[];const e=4.2,i0=Math.round(cx/e),j0=Math.round(cz/e);
  for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){const a=(i0+i)*e,b=(j0+j)*e,d=BAIA.dist(a,b);if(d>-.3||d<-4.5)continue;const t=BAIA.tipo(a,b),k=t==BAIA.MANGUE||t==BAIA.BREJO?'mangue':t==BAIA.PORTO||t==BAIA.ROCHA||t==BAIA.MATA&&(BAIA.topo(a,b)>16||acaso(i0+i,j0+j,5)<.25)?'pedra':'';if(k)C.push({k,i:0,x:a,z:b,g:0,e:1,rc:k=='mangue'?2.1:1.8})}
  for(const s of TERRA.solidos)if(!s.l&&Math.hypot(s.x-cx,s.z-cz)<55)C.push({k:'pedra',i:0,x:s.x,z:s.z,g:0,e:1,rc:s.r});return C}
 // Pontos invisíveis da baía inteira do trecho, sempre os mesmos: beira de mangue, costão, cais e a queda do canal. São ficção em cima do ambiente certo
 let P=null,quando=-1;function pontos(){const f=BAIA.faltam==0?1:0;if(P&&quando==f)return P;quando=f;P=[];const e=14,longe=(x,z,r)=>P.every(p=>Math.hypot(p.x-x,p.z-z)>r),pt=(tipo,x,z,b,r)=>P.push({tipo,x,z,b,r,frio:0,s:acaso(x|0,z|0,1)*2,f:acaso(x|0,z|0,2)*9,v:0});
  {const p=BAIA.PARTIDA.rocio;pt('largada',p[0]*E1+6,p[1]*E1+8,.5,9)}
  for(let j=Math.ceil(AREA[2]/e);j*e<AREA[3];j++)for(let i=Math.ceil(AREA[0]/e);i*e<AREA[1];i++){const h=acaso(i,j,11),x=i*e+(h-.5)*8,z=j*e+(acaso(i,j,12)-.5)*8,d=BAIA.dist(x,z);if(d<3.5||d>90)continue;const y=-BAIA.chao(x,z);
   if(d<24&&y>.75){const gx=BAIA.dist(x+3,z)-BAIA.dist(x-3,z),gz=BAIA.dist(x,z+3)-BAIA.dist(x,z-3),n=Math.hypot(gx,gz)||1,lx=x-gx/n*(d+4),lz=z-gz/n*(d+4),t=BAIA.tipo(lx,lz);if(t==BAIA.MANGUE&&d<17&&longe(x,z,52))pt('mangue',x,z,.6+.4*acaso(i,j,13),8);else if((t==BAIA.PORTO||t==BAIA.MATA&&BAIA.topo(lx-gx/n*14,lz-gz/n*14)>16)&&longe(x,z,46))pt('pedra',x,z,.7+.35*acaso(i,j,13),7)}
   else if(y>6.5&&d>24){const q=-BAIA.chao(x+12,z),w=-BAIA.chao(x,z+12);if(Math.hypot(q-y,w-y)>1.5&&longe(x,z,74))pt('canal',x,z,.72+.28*acaso(i,j,13),11)}}return P}
 const perto=(r=135)=>pontos().filter(p=>Math.hypot(p.x-OFF.x,p.z-OFF.z)<r);
 // o que há em volta de onde a isca caiu, de 0 a 1
 function lugar(x,z){const o={mangue:0,pedra:0,canal:0},X=x+OFF.x,Z=z+OFF.z;for(const c of coisas())o[c.k]=Math.max(o[c.k],1-sv(3,13,Math.hypot(X-c.x,Z-c.z)));o.canal=sv(5.5,10,-BAIA.chao(X,Z));return o}
 // até onde a isca chega nesta direção antes de cair em seco
 function alcance(az,D){const s=Math.sin(az),c=Math.cos(az);let u=0;for(let r=1.5;r<=D+.01;r+=.5){const x=OFF.x+s*r,z=OFF.z+c*r;if(seco(x,z)<-.35&&BAIA.dist(x,z)>.5&&!TERRA.solido(x,z))u=r;else if(r>3&&u)break}return Math.max(1.5,Math.min(D,u))}
 // água aberta até a margem de onde o vento vem, em metros de verdade: é ela que diz o tamanho da onda. Guarda 16 direções e só refaz quando o barco anda
 let F=[],fx=1e9,fz=1e9;function pista(a){if(Math.hypot(OFF.x-fx,OFF.z-fz)>25){fx=OFF.x;fz=OFF.z;for(let i=0;i<16;i++)F[i]=BAIA.pista(fx,fz,i*Math.PI/8)}const u=((a/Math.PI*8)%16+16)%16,i=u|0,f=u-i;return F[i%16]*(1-f)+F[(i+1)%16]*f}
 // para o treino do robalo: lugar do barco a uns 14 m da raiz mais perto, já virado para ela
 function raiz(){const L=pontos().filter(p=>p.tipo=='mangue').sort((a,b)=>Math.hypot(a.x-OFF.x,a.z-OFF.z)-Math.hypot(b.x-OFF.x,b.z-OFF.z));for(const f of[1.8,1.1])for(const p of L.slice(0,60)){const gx=BAIA.dist(p.x+3,p.z)-BAIA.dist(p.x-3,p.z),gz=BAIA.dist(p.x,p.z+3)-BAIA.dist(p.x,p.z-3),n=Math.hypot(gx,gz)||1,k=14-BAIA.dist(p.x,p.z),x=p.x+gx/n*k,z=p.z+gz/n*k;if(BAIA.dist(x,z)>11&&seco(x,z)<-f&&seco(p.x,p.z)<-.45)return[x,z,Math.atan2(-gx,-gz)]}return null}
 // para o treino dos outros dois: a água aberta de 5 a 9 m mais perto. Nada a fazer se o barco já está nela
 function largo(){const bom=(x,z,m)=>{const y=-seco(x,z);return y>m&&y<9.5&&BAIA.dist(x,z)>34&&!TERRA.solido(x,z)};if(bom(OFF.x,OFF.z,4))return null;for(let r=10;r<900;r+=10)for(let i=0,n=Math.min(48,r*.6|0);i<n;i++){const a=i/n*6.283,x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r;if(x>AREA[0]&&x<AREA[1]&&z>AREA[2]&&z<AREA[3]&&bom(x,z,5))return[x,z,a]}return null}
 // o peixe não sobe na terra: perto do seco ele é empurrado de volta para a água. Cansado, dá para arrastar pelo raso
 function barra(B,dt){const p=B.p,X=p[0]+OFF.x,Z=p[2]+OFF.z,a=seco(X,Z)+.3;if((a<=0||B.stam<.15)&&!TERRA.solido(X,Z))return;const gx=BAIA.dist(X+2,Z)-BAIA.dist(X-2,Z),gz=BAIA.dist(X,Z+2)-BAIA.dist(X,Z-2),n=Math.hypot(gx,gz)||1,k=B.v[0]*gx/n+B.v[2]*gz/n,s=Math.min(1.5,.4+a)*dt;if(k<0){B.v[0]-=gx/n*k;B.v[2]-=gz/n*k}p[0]+=gx/n*s;p[2]+=gz/n*s}
 // onda pequena que bate na beira
 function espuma(dt){if(Math.random()<dt*(1.2+WIND.sp*.25)){const a=rnd(6.3),r=rnd(4,42),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r,d=seco(x,z);if(d<.02&&d>-.4)SIN.espuma(x,z,rnd(.3,.8),rnd(1.4,2.8),.6)}}

 // ---------- Água e nome do lugar ----------
 // barro: a chuva dos últimos tempos desce dos rios e demora a clarear
 let barro=0,cor=null,tc=0;function agua(dt){const R=sky.r||0;barro+=(R-barro)*Math.min(1,dt/(R>barro?70:260));if((tc-=dt)>0&&cor)return;tc=.4;const a=BAIA.regiao(OFF.x,OFF.z,Math.min(1,barro*1.8));if(!cor){cor=a;return}for(const k of['c0','c1'])for(let i=0;i<3;i++)cor[k][i]+=(a[k][i]-cor[k][i])*.12;cor.turb+=(a.turb-cor.turb)*.12;cor.peixe=a.peixe;cor.id=a.id}
 const NOME={rocio:'Rocio, Paranaguá',porto:'Porto de Paranaguá',itibere:'Rio Itiberê',valadares:'Ilha dos Valadares',cotinga:'Ilha da Cotinga',cotinga2:'Canal da Cotinga',rasa:'Ilha Rasa da Cotinga',cobras:'Ilha das Cobras',norte:'Baía de Paranaguá'};
 const nome=()=>NOME[cor?cor.id:'rocio']||'Baía de Paranaguá';

 // ---------- Onde o barco começa ----------
 // o save guarda o lugar. Barco sem remo não chega à beira: fica fundeado em frente ao Rocio, na água funda. so: só pergunta, antes de o mapa chegar
 const URLL=new URLSearchParams(location.search).get('lugar');let usou=false;
 const agua0=(x,z)=>BAIA.mare(S.hour,S.moon,BAIA.doMar(x,z))-BAIA.chao(x,z);                 // fundo com a maré da hora, sem depender do barco
 const cabe=(x,z)=>x>AREA[0]&&x<AREA[1]&&z>AREA[2]&&z<AREA[3]&&BAIA.dist(x,z)>1&&!TERRA.solido(x,z)&&agua0(x,z)>(S.boat?3.4:.25);
 // o lugar guardado ou, se ali não cabe mais (maré baixa, barco maior, borda), o mais perto que serve
 function acerta(p){const[X,Z]=p;for(let r=0;r<=70;r+=3.5)for(let i=0,n=r?Math.min(28,8+r*.5|0):1;i<n;i++){const a=i/n*6.283,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r;if(cabe(x,z))return[x,z,p[2]]}return null}
 const de=k=>{const p=BAIA.PARTIDA[k];return[p[0]*E1,p[1]*E1,p[2]*Math.PI/180]},FUNDEIO=[-260*E1,1250*E1,1.2];
 function inicio(so){if(!usou&&URLL&&BAIA.PARTIDA[URLL]&&!S.boat){usou=!so;return de(URLL)}const p=S.pos,q=Array.isArray(p)&&p[0]>AREA[0]-60&&p[0]<AREA[1]+60&&p[1]>AREA[2]-60&&p[1]<AREA[3]+60?so?p:acerta(p):null;return q||(S.boat?FUNDEIO:de('rocio'))}
 const guarda=()=>{if(vale()&&G.st!='menu'&&G.st!='trip')S.pos=PESCA.volta||[+OFF.x.toFixed(1),+OFF.z.toFixed(1),+(NAV.h||0).toFixed(2)]};
 return{get on(){return vale()},AREA,GIRO,mare,ritmo,corrente,fundo,livre,isca,encosta,bate,abrigo,coisas,pontos,perto,pista,raiz,largo,barra,lugar,alcance,espuma,agua,nome,inicio,guarda,cabe,FUNDEIO,de,get preso(){return preso>.5},get barro(){return barro},get cor(){return cor||(cor=BAIA.regiao(OFF.x,OFF.z,0))},limpaCor(){cor=null},rumoCorrente(){const c=corrente();return Math.atan2(c[0],c[1])}}})();
