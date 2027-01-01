// O que o mapa de verdade (baia.js) muda no jogo: maré, corrente, fundo, encalhe, abrigo do vento, pontos de pesca, cor da água e onde o barco está.
// Vale na baía inteira: Antonina, Paranaguá, Laranjeiras, Guaraqueçaba, Ilha do Mel e o mar logo depois da Galheta. Nos outros ambientes tudo continua como era.
const MARGEM=(()=>{
 const E1=BAIA.ESCALA,{sv,acaso}=BAIA;
 const AREA=[-22700,35400,-14700,30300].map(v=>v*E1);             // até onde se rema: oeste, leste, sul e norte (m do jogo)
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
 // há água para o que boia ou nada neste ponto? Fora do mapa de verdade, quem diz é o cenário do lugar
 const livre=(x,z,m=1)=>vale()?fundo(x,z)>m:typeof CENARIO=='undefined'||CENARIO.livre(x+OFF.x,z+OFF.z,m);
 // a isca pode cair neste ponto? Não em seco, nem dentro do mato, nem em cima de um navio
 const isca=(x,z)=>!vale()||fundo(x,z)>.35&&BAIA.dist(x+OFF.x,z+OFF.z)>.5;
 // o casco encosta no fundo: ele segura o peso e a lama freia. Quem encalha espera a maré ou rema de volta
 // Os pontos do fundo que raspam são de cada barco (pes, na ficha)
 let preso=0;
 function encosta(B){let n=0;const T=B.T||.15;for(const[px,pz]of FB().pes){const p=FP.casco([px,-T,pz]),pen=seco(p[0]+OFF.x,p[2]+OFF.z)-p[1];if(pen<=0)continue;const vx=B.vx+B.w*p[2],vz=B.vz-B.w*p[0],N=Math.max(0,5200*Math.min(pen,.3)-700*(B.vy||0)),v=Math.hypot(vx,vz)+.09,a=-.42*N/v;n+=N;B.forca(p[0],p[1]-FP.st.y,p[2],vx*a,N,vz*a)}
  const era=preso;preso+=((n>260?1:0)-preso)*.03;if(preso>.5&&era<=.5){SND.toc(1.4);SND.raspa&&SND.raspa()}
  // borda do mapa: uma corrente mansa traz de volta
  const l=Math.max(0,AREA[0]-OFF.x)-Math.max(0,OFF.x-AREA[1]),m=Math.max(0,AREA[2]-OFF.z)-Math.max(0,OFF.z-AREA[3]);if(l||m)B.forca(0,0,0,l*14,0,m*14)}
 // barranco, cais, navio e boia param o barco. Lama que apareceu porque a maré desceu não empurra ninguém: isso é com encosta. Devolve o quanto ele precisa voltar
 // cas: [metros para a proa, meia largura] de cada pedaço do casco. Sem ela, vale a do barco a remo (cir, na ficha)
 function bate(x,z,h,cas=FB().cir){let bx=0,bz=0;const s=Math.sin(h),c=Math.cos(h);for(const[f,r]of cas){const X=x+bx+s*f,Z=z+bz+c*f,q=Math.max(.5,r-.12),m=BAIA.dist(X,Z),t=seco(X,Z),a=m<q?.16+Math.min(.5,q-m)*.4:t>.16&&t>seco(OFF.x+s*f,OFF.z+c*f)+1e-4?t:0;if(a>.16){const gx=BAIA.dist(X+2,Z)-BAIA.dist(X-2,Z),gz=BAIA.dist(X,Z+2)-BAIA.dist(X,Z-2),n=Math.hypot(gx,gz)||1,q=Math.min(.02,(a-.16)*1.2);bx+=gx/n*q;bz+=gz/n*q}
   const b=TERRA.empurra(X,Z,r);if(b){bx+=b[0];bz+=b[1]}}return bx||bz?[bx,bz]:null}

 // ---------- Vento ----------
 // atrás do mato, do morro ou do cais o vento chega mais fraco: mede a terra do lado de onde ele vem
 function abrigo(){const n=WIND.sp||1,vx=-WIND.x/n,vz=-WIND.z/n;for(let r=3;r<62;r+=4){const x=OFF.x+vx*r,z=OFF.z+vz*r;if(BAIA.dist(x,z)<0||TERRA.solido(x,z))return.85*(1-sv(8,58,r))}return 0}

 // ---------- Cenário para a pesca ----------
 // raiz e pedra da margem viram obstáculos redondos em volta do barco: o peixe se enrosca neles e o robalo mora ali
 let C=[],cx=1e9,cz=1e9;function coisas(){if(Math.hypot(OFF.x-cx,OFF.z-cz)<9)return C;cx=OFF.x;cz=OFF.z;C=[];const e=4.2,i0=Math.round(cx/e),j0=Math.round(cz/e);
  for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){const a=(i0+i)*e,b=(j0+j)*e,d=BAIA.dist(a,b);if(d>-.3||d<-4.5)continue;const t=BAIA.tipo(a,b),k=t==BAIA.MANGUE||t==BAIA.BREJO?'mangue':t==BAIA.PORTO||t==BAIA.ROCHA||t==BAIA.MATA&&(BAIA.topo(a,b)>16||acaso(i0+i,j0+j,5)<.25)?'pedra':'';if(k)C.push({k,i:0,x:a,z:b,g:0,e:1,rc:k=='mangue'?2.1:1.8})}
  for(const s of TERRA.solidos)if(!s.l&&Math.hypot(s.x-cx,s.z-cz)<55)C.push({k:'pedra',i:0,x:s.x,z:s.z,g:0,e:1,rc:s.r});return C}
 // Pontos invisíveis, sempre os mesmos: beira de mangue, costão, cais e a queda do canal. São ficção em cima do ambiente certo
 // A baía é grande: cada quadrado de 512 m sorteia os seus quando o barco chega perto, e guarda
 const LADO=BAIA.PT.c*BAIA.PT.n*E1,QX=BAIA.PT.x*E1,QZ=BAIA.PT.z*E1,Q=new Map(),VAZIO=[];
 function quadra(i,j){const k=i+'/'+j;let P=Q.get(k);if(P)return P;const x0=QX+i*LADO,z1=QZ-j*LADO;if(!BAIA.ha(i,j)||!BAIA.veio(x0+LADO/2,z1-LADO/2,LADO/2+30))return VAZIO;P=[];Q.set(k,P);const e=14,longe=(x,z,r)=>P.every(p=>Math.hypot(p.x-x,p.z-z)>r),pt=(tipo,x,z,b,r)=>P.push({tipo,x,z,b,r,frio:0,s:acaso(x|0,z|0,1)*2,f:acaso(x|0,z|0,2)*9,v:0});
  for(const n of SPOT){const p=BAIA.PARTIDA[n],x=p[0]*E1+6,z=p[1]*E1+8;if(x>=x0&&x<x0+LADO&&z<=z1&&z>z1-LADO)pt('largada',x,z,.5,9)}
  for(let b=Math.ceil((z1-LADO)/e);b*e<z1;b++)for(let a=Math.ceil(x0/e);a*e<x0+LADO;a++){const h=acaso(a,b,11),x=a*e+(h-.5)*8,z=b*e+(acaso(a,b,12)-.5)*8,d=BAIA.dist(x,z);if(d<3.5||d>90)continue;const y=-BAIA.chao(x,z);
   if(d<24&&y>.75){const gx=BAIA.dist(x+3,z)-BAIA.dist(x-3,z),gz=BAIA.dist(x,z+3)-BAIA.dist(x,z-3),n=Math.hypot(gx,gz)||1,lx=x-gx/n*(d+4),lz=z-gz/n*(d+4),t=BAIA.tipo(lx,lz);if(t==BAIA.MANGUE&&d<17&&longe(x,z,52))pt('mangue',x,z,.6+.4*acaso(a,b,13),8);else if((t==BAIA.PORTO||t==BAIA.ROCHA||t==BAIA.MATA&&BAIA.topo(lx-gx/n*14,lz-gz/n*14)>16)&&longe(x,z,46))pt('pedra',x,z,.7+.35*acaso(a,b,13),7)}
   else if(y>6.5&&d>24){const q=-BAIA.chao(x+12,z),w=-BAIA.chao(x,z+12);if(Math.hypot(q-y,w-y)>1.5&&longe(x,z,74))pt('canal',x,z,.72+.28*acaso(a,b,13),11)}}return P}
 // os pontos até r metros do barco
 function pontos(r=900){const o=[];for(let j=Math.floor((QZ-OFF.z-r)/LADO);j<=Math.floor((QZ-OFF.z+r)/LADO);j++)for(let i=Math.floor((OFF.x-r-QX)/LADO);i<=Math.floor((OFF.x+r-QX)/LADO);i++)for(const p of quadra(i,j))if(Math.hypot(p.x-OFF.x,p.z-OFF.z)<r)o.push(p);return o}
 const perto=(r=135)=>pontos(r);
 // o que há em volta de onde a isca caiu, de 0 a 1
 function lugar(x,z){const o={mangue:0,pedra:0,canal:0},X=x+OFF.x,Z=z+OFF.z;for(const c of coisas())o[c.k]=Math.max(o[c.k],1-sv(3,13,Math.hypot(X-c.x,Z-c.z)));o.canal=sv(5.5,10,-BAIA.chao(X,Z));return o}
 // de cara para o barranco nem o arremesso mais curto cai na água: vale o rumo com água mais perto daquele
 function rumo(a,r=B3[S.boat].zf*.55+3.5){let o=a,m=-99;for(let i=0;i<32;i++){const b=a+(i%2?.2:-.2)*Math.ceil(i/2);let v=9;for(const q of[r-2,r,r+2]){const x=Math.sin(b)*q,z=Math.cos(b)*q;v=Math.min(v,fundo(x,z)-.35,BAIA.dist(x+OFF.x,z+OFF.z)-.5)}if(v>0)return b;if(v>m+.1){m=v;o=b}}return o}
 // até onde a isca chega nesta direção antes de cair em seco
 function alcance(az,D){const s=Math.sin(az),c=Math.cos(az);let u=0;for(let r=1.5;r<=D+.01;r+=.5){const x=OFF.x+s*r,z=OFF.z+c*r;if(seco(x,z)<-.35&&BAIA.dist(x,z)>.5&&!TERRA.solido(x,z))u=r;else if(r>3&&u)break}return Math.max(1.5,Math.min(D,u))}
 // água aberta até a margem de onde o vento vem, em metros de verdade: é ela que diz o tamanho da onda. Guarda 16 direções e só refaz quando o barco anda
 let F=[],fx=1e9,fz=1e9;function pista(a){if(Math.hypot(OFF.x-fx,OFF.z-fz)>25){fx=OFF.x;fz=OFF.z;for(let i=0;i<16;i++)F[i]=BAIA.pista(fx,fz,i*Math.PI/8)}const u=((a/Math.PI*8)%16+16)%16,i=u|0,f=u-i;return F[i%16]*(1-f)+F[(i+1)%16]*f}
 // para o treino do robalo: lugar do barco a uns 14 m da raiz mais perto, já virado para ela. Na Ilha do Mel e na Galheta o mangue fica longe: vale a pedra
 function raiz(){if(!BAIA.veio(OFF.x,OFF.z,200))return null;for(const[t,r]of[['mangue',900],['pedra',900],['mangue',2200]]){const L=pontos(r).filter(p=>p.tipo==t).sort((a,b)=>Math.hypot(a.x-OFF.x,a.z-OFF.z)-Math.hypot(b.x-OFF.x,b.z-OFF.z));for(const f of[1.8,1.1])for(const p of L.slice(0,60)){const gx=BAIA.dist(p.x+3,p.z)-BAIA.dist(p.x-3,p.z),gz=BAIA.dist(p.x,p.z+3)-BAIA.dist(p.x,p.z-3),n=Math.hypot(gx,gz)||1,k=14-BAIA.dist(p.x,p.z),x=p.x+gx/n*k,z=p.z+gz/n*k;if(BAIA.dist(x,z)>11&&seco(x,z)<-f&&seco(p.x,p.z)<-.45&&!TERRA.solido(x,z))return[x,z,Math.atan2(-gx,-gz)]}}return null}
 // para o treino dos outros dois: a água aberta de 5 a 9 m mais perto. Nada a fazer se o barco já está nela
 function largo(){const bom=(x,z,m)=>{const y=-seco(x,z);return y>m&&y<9.5&&BAIA.dist(x,z)>34&&!TERRA.solido(x,z)};if(bom(OFF.x,OFF.z,4))return null;for(let r=10;r<900;r+=10)for(let i=0,n=Math.min(48,r*.6|0);i<n;i++){const a=i/n*6.283,x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r;if(x>AREA[0]&&x<AREA[1]&&z>AREA[2]&&z<AREA[3]&&bom(x,z,5))return[x,z,a]}return null}
 // o peixe não sobe na terra: perto do seco ele é empurrado de volta para a água. Cansado, dá para arrastar pelo raso
 function barra(B,dt){const p=B.p,X=p[0]+OFF.x,Z=p[2]+OFF.z,a=seco(X,Z)+.3;if((a<=0||B.stam<.15)&&!TERRA.solido(X,Z))return;const gx=BAIA.dist(X+2,Z)-BAIA.dist(X-2,Z),gz=BAIA.dist(X,Z+2)-BAIA.dist(X,Z-2),n=Math.hypot(gx,gz)||1,k=B.v[0]*gx/n+B.v[2]*gz/n,s=Math.min(1.5,.4+a)*dt;if(k<0){B.v[0]-=gx/n*k;B.v[2]-=gz/n*k}p[0]+=gx/n*s;p[2]+=gz/n*s}
 // onda pequena que bate na beira
 function espuma(dt){if(Math.random()<dt*(1.2+WIND.sp*.25)){const a=rnd(6.3),r=rnd(4,42),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r,d=seco(x,z);if(d<.02&&d>-.4)SIN.espuma(x,z,rnd(.3,.8),rnd(1.4,2.8),.6)}}

 // ---------- Água e nome do lugar ----------
 // barro: a chuva dos últimos tempos desce dos rios e demora a clarear
 let barro=0,cor=null,tc=0;function agua(dt){const R=sky.r||0;barro+=(R-barro)*Math.min(1,dt/(R>barro?70:260));if((tc-=dt)>0&&cor)return;tc=.4;const a=BAIA.regiao(OFF.x,OFF.z,Math.min(1,barro*1.8));if(!cor){cor=a;return}for(const k of['c0','c1'])for(let i=0;i<3;i++)cor[k][i]+=(a[k][i]-cor[k][i])*.12;cor.turb+=(a.turb-cor.turb)*.12;cor.peixe=a.peixe;cor.id=a.id;if(S.spot!=qual(OFF.x/E1,OFF.z/E1))guarda();acode()}
 // o mapa geral é grosso: quem remou antes de o pedaço chegar, ou abriu um save de longe, pode acabar em terra. Vai para a água mais perto
 function acode(){if(G.st=='menu'||G.st=='trip'||BAIA.dist(OFF.x,OFF.z)>-.5)return;const p=acerta([OFF.x,OFF.z,NAV.h])||comeco(S.spot);NAV.poe(p[0],p[1],p[2])}
 const NOME={rocio:'Rocio, Paranaguá',porto:'Porto de Paranaguá',itibere:'Rio Itiberê',valadares:'Ilha dos Valadares',cotinga:'Ilha da Cotinga',cotinga2:'Canal da Cotinga',rasa:'Ilha Rasa da Cotinga',cobras:'Ilha das Cobras',norte:'Baía de Paranaguá',teixeira:'Baía de Paranaguá',antonina:'Antonina',felix:'Ponta do Félix',curral:'Baía das Laranjeiras',laranjeiras:'Baía das Laranjeiras',medeiros:'Enseada dos Medeiros',itaqui:'Enseada do Itaqui',guaraquecaba:'Guaraqueçaba',guaraquecaba2:'Baía de Guaraqueçaba',pecas:'Ilha das Peças',pinheiros:'Baía dos Pinheiros',pinheiros2:'Baía dos Pinheiros',superagui:'Barra do Superagui',pontal:'Pontal do Sul',baguacu:'Ilha do Mel',fortaleza:'Fortaleza, Ilha do Mel',mel:'Ilha do Mel',farol:'Farol das Conchas, Ilha do Mel',encantadas:'Encantadas, Ilha do Mel',galheta:'Barra da Galheta',mar:'Mar aberto, fora da Galheta',mar2:'Mar aberto, Ilha do Mel'};
 // os quatro lugares do mapa da tela, na ordem de SPOTS (dados.js), e de qual deles é um ponto (metros reais)
 const SPOT=['rocio','antonina','laranjeiras','mel'],qual=(X,Z)=>X<-8500?1:X>5200&&Z>6500?2:X>12500?3:0;
 const nome=()=>NOME[cor?cor.id:'rocio']||'Baía de Paranaguá';

 // ---------- Onde o barco começa ----------
 // O save guarda o lugar. Barco sem remo não chega à beira: fica fundeado na água funda de cada lugar. so: só pergunta, antes de o mapa chegar
 const URLL=new URLSearchParams(location.search).get('lugar');let usou=false;
 const agua0=(x,z)=>BAIA.mare(S.hour,S.moon,BAIA.doMar(x,z))-BAIA.chao(x,z);                 // fundo com a maré da hora, sem depender do barco
 const dentro=(x,z,m=0)=>x>AREA[0]-m&&x<AREA[1]+m&&z>AREA[2]-m&&z<AREA[3]+m;
 const cabe=(x,z)=>dentro(x,z)&&BAIA.dist(x,z)>1&&!TERRA.solido(x,z)&&agua0(x,z)>FB().cabe;
 // o casco inteiro também: a traineira tem 37 m, e com o meio em água funda a popa podia nascer no raso. h: rumo da proa. Pede 25 cm a mais que o calado (casco.js), que é onde leme.js já segura o barco
 const inteiro=(x,z,h)=>{if(FB().remo)return true;const b=B3[S.boat],s=Math.sin(h),c=Math.cos(h);for(let i=0;i<=8;i++){const f=b.za+(b.zf-b.za)*i/8,X=x+s*f,Z=z+c*f,l=b.b*(i>6?.5:.95);if(BAIA.dist(X,Z)<b.b+1.5||TERRA.empurra(X,Z,b.b+.6))return false;for(const u of[-l,0,l])if(agua0(X+c*u,Z-s*u)<FB().cala)return false}return true};
 // o lugar guardado ou, se ali não cabe mais (maré baixa, barco maior, borda), o mais perto que serve. Antes de ir mais longe, tenta virar a proa. A traineira procura num raio maior
 const VIRA=[0,.4,-.4,.8,-.8,1.2,-1.2,1.57];
 function acerta(p){const[X,Z]=p,R=FB().raio;for(let r=0;r<=R;r+=r<70?3.5:7)for(let i=0,n=r?Math.min(28,8+r*.5|0):1;i<n;i++){const a=i/n*6.283,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r;if(cabe(x,z))for(const v of VIRA)if(inteiro(x,z,(p[2]||0)+v))return[x,z,(p[2]||0)+v]}return null}
 const de=k=>{const p=BAIA.PARTIDA[k];return[p[0]*E1,p[1]*E1,p[2]*Math.PI/180]},FUNDEIO=[[-260,1250,1.2],[-15900,7020,4.9],[18950,12700,1.1],[23500,-1900,2.5]].map(p=>[p[0]*E1,p[1]*E1,p[2]]);
 // começo do lugar i de SPOTS para o barco b (o boletim pergunta antes de trocar de barco)
 const comeco=(i,b=S.boat)=>!FB(b).remo?FUNDEIO[i]:de(SPOT[i]);
 // Save antigo guardava só o lugar escolhido no mapa (S.spot), e S.pos podia ser de outro: vale o lugar escolhido
 // já dá para julgar este ponto? Antes de o pedaço dele chegar, não
 const sabe=(x,z)=>BAIA.veio(x,z,1);
 function inicio(so){if(!usou&&URLL&&BAIA.PARTIDA[URLL]&&FB().remo){usou=!so;return de(URLL)}const p=S.pos,i=clamp(S.spot|0,0,3),q=Array.isArray(p)&&dentro(p[0],p[1],60)&&qual(p[0]/E1,p[1]/E1)==i?so||!sabe(p[0],p[1])?p:acerta(p):null;if(q)return q;const c=comeco(i);return so||!sabe(c[0],c[1])?c:acerta(c)||c}
 const guarda=()=>{if(vale()&&G.st!='menu'&&G.st!='trip'){const p=S.pos=PESCA.volta||[+OFF.x.toFixed(1),+OFF.z.toFixed(1),+(NAV.h||0).toFixed(2)];S.spot=qual(p[0]/E1,p[1]/E1)}};
 // Viagem pelo mapa: escreve no save onde o barco vai aparecer e devolve a espera pelos pedaços de lá. fica: volta para onde estava, se for do mesmo lugar
 function vai(i,fica){if(!BAIA.pronto)return null;const p=S.pos;S.spot=i;if(!(fica&&p&&qual(p[0]/E1,p[1]/E1)==i)){S.pos=comeco(i)}const q=S.pos;return BAIA.chama(q[0],q[1]).then(()=>TERRA.planeja())}
 // peixe que escapou nos cenários antigos (posição a partir do centro de cada um) vai para o mesmo lugar do mapa de verdade
 function muda(){if(BAIA.pronto)for(const f of S.fuga)if(!f.e&&f.s&&Math.hypot(f.x,f.z)<900){const p=de(SPOT[f.s]);f.x=Math.round(f.x+p[0]);f.z=Math.round(f.z+p[1])}}
 // ---------- Mapa da tela ----------
 // a baía inteira vista de cima, do mapa geral: 160 m reais por ponto. x e z: canto de cima, à esquerda. Pinta aos poucos depois que o jogo abre; quem pede antes recebe pronto
 const CARTA={x:-27200,z:31000,m:160,W:440,H:300};let tela=null,obra=null;
 function* pinta(){const{W,H,x,z,m}=CARTA,c=mk(W,H),g=c.getContext('2d'),I=g.createImageData(W,H),p=I.data,h3=(...a)=>a.map(hex),AG=h3('#a5dccf','#76c7c2','#52a9b9','#3a88a6','#296a90','#1f4f78'),TE={[BAIA.MANGUE]:h3('#4d7a48','#446d40'),[BAIA.CIDADE]:h3('#e0b698','#d3a486'),[BAIA.PORTO]:h3('#b9bcb4','#a9aca6'),[BAIA.LAMA]:h3('#b8a67c','#a8966e'),[BAIA.BREJO]:h3('#93ab5e','#88a056'),[BAIA.AREIA]:h3('#eedfab','#e2d098'),[BAIA.ROCHA]:h3('#8d8a80','#807d74')},MA=h3('#7fae66','#74a55e','#6b985c','#5f8f62','#5a8a86','#6f97a0');
  for(let j=0;j<H;j++){for(let i=0;i<W;i++){const X=x+(i+.5)*m,Z=z-(j+.5)*m,[d,t,h,f]=BAIA.geral(X,Z),q=((i+j*2)&3)/4;let k;if(d>0){k=t==BAIA.LAMA?TE[t][(i+j)&1]:AG[clamp((-f-.8)/3.2+q*.8,0,5)|0];if(d<m*.7)k=[223,242,228]}
    else{k=TE[t]?TE[t][(i*7+j*3)%5?0:1]:MA[clamp((h-14)/150+q*.9,0,5)|0];if(!TE[t]||t==BAIA.MANGUE){const s=BAIA.geral(X-m*1.2,Z+m*1.2)[2]-h,u=clamp(1-s/(m*.8),.7,1.24);k=k.map(v=>v*u)}if(d>-m*.6&&t!=BAIA.MANGUE&&t!=BAIA.AREIA)k=k.map(v=>v*.84)}
    const o=(j*W+i)*4;p[o]=k[0];p[o+1]=k[1];p[o+2]=k[2];p[o+3]=255}if(j%6==5)yield}g.putImageData(I,0,0);tela=c}
 // por cima vai o que a pessoa mediu com o sonar de fundo (S.fnd, sonda.js). Cada casa de 12 m ocupa um ponto inteiro: nesta escala é menor que isso, mas o caminho dela tem de aparecer. A escala vai de 0 a 16 m e dá mais cores ao raso, que é quase toda a baía
 // as cores fogem do azul da água e do verde da terra: claro é raso, escuro é fundo
 const MEDE=['#fff6b8','#ffe07a','#ffc04f','#fb9646','#ea6a5a','#c8467a','#96328c','#612a80','#33195c'];let medida=null,mk_='';function carta(){if(!tela){obra=obra||pinta();while(!obra.next().done);}const l=Object.keys(S.fnd||{}).filter(k=>k.startsWith('0/'));if(!l.length)return tela;const u=l.length+l[l.length-1]+S.fnd[l[l.length-1]];if(u!=mk_){mk_=u;medida=medida||mk(CARTA.W,CARTA.H);const g=medida.getContext('2d'),m=CARTA.m*E1;g.drawImage(tela,0,0);
  SONDA.casas(0,(x,z)=>{g.fillStyle=MEDE[clamp(Math.sqrt(Math.max(0,fundo(x-OFF.x,z-OFF.z)))*2.2|0,0,8)];g.fillRect((x-CARTA.x*E1)/m|0,(CARTA.z*E1-z)/m|0,1,1)})}return medida}
 // o recorte do mapa pequeno, na escala que GEO (dados.js) usa
 function antigo(){const p=BAIA.pos(-25.255,-48.8),k=292.9/CARTA.m,c=mk(240,154),g=c.getContext('2d');g.drawImage(carta(),(p[0]/E1-CARTA.x)/CARTA.m,(CARTA.z-p[1]/E1)/CARTA.m,240*k,152*k,0,0,240,154);return c}
 function adianta(){if(tela)return;obra=obra||pinta();if(!obra.next().done)setTimeout(adianta,40)}
 // nomes do mapa, em metros reais. Os quatro lugares de viagem são botões e não estão aqui. Quarto número: 1 só no mapa de perto, 2 só no da baía inteira, 3 só no de perto em tela larga
 const NOMES=[[-14300,4300,'Ponta do Félix'],[1900,250,'Porto',1],[1750,-1750,'Centro',1],[2406,-3300,'Valadares',1],[6300,-2050,'Cotinga'],[8600,-900,'Rasa da Cotinga',1],[10150,3150,'Ilha das Cobras'],[7600,1650,'Canal de navios',1],[21500,24300,'Guaraqueçaba'],[24200,7600,'Ilha das Peças',2],[31600,11200,'Superagui',2],[23900,1100,'Fortaleza',2],[34800,-4300,'Farol das Conchas',2],[25400,-7000,'Encantadas',2],[14800,-8300,'Pontal do Sul'],[20500,-11800,'Barra da Galheta'],[-150,-250,'Rocio',1],[-18300,7400,'Antonina',1],[19500,-200,'Ilha do Mel',1],[26000,-3650,'Farol das Conchas',1],[21800,-6600,'Encantadas',1],[22900,-250,'Fortaleza',1],[2400,4500,'Amparo',1],[19900,5000,'Vila das Peças',1],[28900,5000,'Vila de Superagui',1],[21900,-3900,'Nova Brasília',3],[12500,19000,'Ilha Rasa',1]];
 return{carta,antigo,adianta,CARTA,NOMES,get on(){return vale()},AREA,GIRO,mare,ritmo,corrente,fundo,livre,isca,encosta,bate,abrigo,coisas,pontos,perto,pista,raiz,largo,barra,lugar,rumo,alcance,espuma,agua,nome,inicio,guarda,cabe,FUNDEIO,de,vai,muda,comeco,qual,SPOT,get preso(){return preso>.5},get barro(){return barro},get cor(){return cor||(cor=BAIA.regiao(OFF.x,OFF.z,0))},limpaCor(){cor=null},rumoCorrente(){const c=corrente();return Math.atan2(c[0],c[1])}}})();
