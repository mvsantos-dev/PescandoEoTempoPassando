// Sonar de pesca (SONAR): um feixe em cone para baixo. Cada batida vira uma coluna na borda direita; tudo à esquerda já é passado.
// A tela mostra distância, não lugar: alvo de lado volta depois e parece mais fundo, por isso quem passa por cima faz um arco e quem fica parado faz um risco comprido.
// Só aparece o que existe na água do jogo: fundo e estruturas (relevo.js), peixes e cardumes (PESCA.vizinhos), gigantes (BICHOS), cardume das cenas (CENAS). Nunca diz nome nem tamanho.
// A primeira parte é só conta e roda no node (testes/sonar.js); a segunda é o painel, a troca de tela e a telinha no barco. As contas das telas que não são este desenho ficam em sonda.js.
//   eco(R)  segundos de ida e volta     mancha(R)  diâmetro do feixe     volta(p,lado)  onde o eco cai na tela     coluna(q)  um eco inteiro em N linhas, de 0 (nada) a 7 (forte)     alvos()  o que está embaixo agora
//   As contas do feixe aceitam outra abertura: me é a metade do ângulo. Sem ela vale a de sempre (20 graus), que é o nível 3
// Som na água a 1.500 m/s: docs/exploracao-e-misterio.md. Abertura, faixas e forças: ajuste do jogo.
const SONAR=(()=>{
 const C=1500,ABRE=20*Math.PI/180,MEIO=ABRE/2,lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const eco=R=>2*R/C,mancha=(R,me=MEIO)=>2*R*Math.tan(me),reta=(p,l)=>Math.hypot(p,l),ganho=(p,l,me=MEIO)=>{const a=Math.atan2(Math.abs(l),p)/me;return a>=1?0:Math.pow(1-a*a,.7)};
 // o arco de verdade é raso: com 20 graus, a ponta fica só 1,5% mais funda que o meio, menos de uma linha desta tela. Bicho solto (arco=1) tem essa diferença
 // aumentada ARCO vezes no desenho, para dar para ler; o tempo do eco e o fundo não mudam. Ajuste do jogo
 const ARCO=5,volta=(p,l,arco)=>p+(reta(p,l)-p)*(arco?ARCO:1);
 // pul: comprimento do pulso em metros: o que está mais perto que isso vira uma coisa só (níveis 1 e 2). Sem ele, a conta é a do nível 3
 // q: {N linhas, F metros da faixa, fundo:[[lado,fundura,duro]], alvos:[[lado,fundura,força,espessura,arco]], camada:[fundura,espessura,força], mar: metros de bolha na superfície, chiado, me, pul}
 const T=new Float32Array(512),B=new Float32Array(512);
 function coluna(q,rnd=Math.random,out){const N=q.N,F=q.F,me=q.me||MEIO,pu=q.pul||0,v=out||new Uint8Array(N),m=N/F;T.fill(0,0,N+1);B.fill(0,0,N+1);let s=0,D=0,dz=0;
  for(const[l,p,d]of q.fundo){const g=ganho(p,l,me);s+=g;D+=g*p;dz+=g*d}if(s){D/=s;dz/=s}
  for(const[l,p,d]of q.fundo){const g=ganho(p,l,me);if(!g)continue;const i=reta(p,l)*m|0;if(i<N)B[i]+=g/s*3.4*(.42+.75*d);const j=reta(p,l)*2*m|0;if(j<N)B[j]+=g/s*1.5*d*d*sv(260,40,p)}   // chão duro devolve o eco duas vezes
  if(pu){const w=pu*m|0;for(let i=N-1;i>0;i--)for(let j=Math.max(0,i-w);j<i;j++)if(B[j]>B[i])B[i]=B[j]}
  // chão duro tem cauda comprida; lama some logo
  const k=Math.exp(-1/Math.max(1.2,D*(.012+.085*dz*dz)*m+1));for(let i=1;i<N;i++)B[i]=Math.max(Math.min(.5+.62*dz,B[i]),B[i-1]*k);
  for(const[l,p,f,e,o]of q.alvos){const g=ganho(p,l,me);if(!g)continue;const r=volta(p,l,o)*m,w=Math.max(.5,(pu?Math.max(pu,(e||.3)*3*pu):e||.3)*m*.5*(o?.5+.5*g:1)),a=f*(.35+.65*g);for(let i=Math.max(0,Math.floor(r-w));i<=r+w&&i<N;i++)T[i]=Math.max(T[i],a*(1-.45*Math.abs(i+.5-r)/(w+.5)),Math.min(1,T[i]+a*.35))}
  if(q.camada){const[p,e,f]=q.camada;for(let i=Math.max(0,(p-e)*m|0);i<Math.min(N,(p+e)*m);i++){const u=1-Math.abs(i/m-p)/e;T[i]=Math.max(T[i],f*(.4+.6*u)*(.35+rnd()*.65))}}
  const h=(q.mar||0)*m,ch=q.chiado||0;for(let i=0;i<N;i++){let a=Math.max(T[i],B[i]);if(a>.55)a-=rnd()*.1;if(i<h+1.5)a=Math.max(a,(.95-.6*i/(h+1.5))*(.5+rnd()*.5));if(rnd()<ch*(.4+.6*i/N))a=Math.max(a,.16+rnd()*.12);v[i]=lim(Math.round(a*7),0,7)}return v}

 // ---------- O que está embaixo ----------
 // faixas de cada lugar, em metros. Na maior o fundo quase sempre cabe; na fossa, nunca
 const FX=E=>E.id=='abismo'?[100,400,1000]:E.m>=250?[60,150,600]:E.m>=100?[50,120,300]:E.m>=40?[20,50,100]:[10,20,40];
 const vida=(X,Z,H,l,F)=>{for(const o of BICHOS.lista||[]){if(o.fim||o.ar)continue;const e=o.E,n=o.L>3?7:2,p=-e[1];if(p<-.2)continue;const s=Math.sin(e[3]||0),c=Math.cos(e[3]||0);for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*o.L*.8;l.push([e[0]+s*u,e[2]+c*u,Math.max(.4,p)+Math.abs(u)*.08,.72+.28*(i>1&&i<n-1),Math.max(.4,o.L*.11),o.L<8?1:0])}}
  for(const v of typeof CENAS!='undefined'?CENAS.ativas:[]){const q=v.cardume||(/cardume|sardinha/.test(v.id)&&v.x!==undefined&&v.i>=0&&v.i<4?{x:v.x,z:v.z,p:2.4,r:3.4,q:.8}:null);if(q)nuvem(q,l)}};
 // cardume: muitos ecos fracos juntos, que nunca se arrumam igual duas vezes
 function nuvem(q,l){const n=14+Math.round(18*(q.q||.6)),t=G.t;for(let i=0;i<n;i++){const a=RELEVO.ac(i,3,q.o?q.o.s:9)*6.283+t*.12*(i%2?1:-1),r=q.r*Math.sqrt(RELEVO.ac(i,5,2));l.push([q.x+Math.sin(a)*r,q.z+Math.cos(a)*r,Math.max(.6,q.p+(RELEVO.ac(i,7,4)-.5)*q.r*.9+Math.sin(t*.7+i)*.2),.34+.3*RELEVO.ac(i,9,1),.45])}}
 // tudo em metros de verdade para baixo e metros do jogo para os lados. o: {me abertura, r até onde se conhecem os peixes, per metros de lado que não contam}
 const gordo=kg=>.25+Math.min(1.2,Math.cbrt(kg)*.09),brilho=(kg,p)=>lim(.42+.19*Math.log10(Math.max(.05,kg)*8),.3,.92)*Math.min(1,Math.pow(25/Math.max(1,p),.35));
 // o que não é morador: cardume de estrutura, bicho grande e cardume de uma cena
 function outros(X,Z,F,l,k=.2){for(const c of RELEVO.cardumes(RELEVO.hora()))if(Math.hypot(c.x-X,c.z-Z)<c.r+F*k+4)nuvem(c,l);vida(X,Z,0,l,F);return l}
 // a isca devolve pouco som, e longe do aparelho some (11 m: ajuste do jogo)
 const isca=()=>PESCA.naAgua?PESCA.naAgua():null;
 function alvos(X=OFF.x,Z=OFF.z,F=60,o={}){const l=[],me=o.me||MEIO,R=o.r,per=o.per||0;
  // só se conhecem os moradores de uns 12 m em volta (ou de R): perto dessa borda o eco enfraquece, em vez de aparecer de repente no meio do feixe
  for(const p of PESCA.vizinhos(X,Z,R)){const d=Math.hypot(p.X-X,p.Z-Z),b=R?sv(R+.5,R*.72,d):sv(12.5,8,d);if(b)l.push([p.X,p.Z,p.p,b*brilho(p.kg,p.p),gordo(p.kg),1])}
  outros(X,Z,F,l,o.me?Math.tan(me)*1.1:.2);const i=isca();if(i){const d=Math.hypot(i.x-X,i.z-Z);if(d<11)l.push([i.x,i.z,i.p,i.eco*sv(11,5,d),.12,0])}
  const q=[],a=[];for(const[x,z,p,f,e,k]of l){const d=Math.max(0,Math.hypot(x-X,z-Z)-per);if(ganho(p,d,me))a.push([d,p,f,e,k])}
  // pontos da estrutura: os mesmos em toda passada
  for(const s of RELEVO.lista){const r=RELEVO.perto(s,X,Z),b=S.env<2?PESCA.fundo(s.x-OFF.x,s.z-OFF.z)+RELEVO.alto(s.x,s.z):RELEVO.chao(s.x,s.z)+(tide.h||0);if(r>s.L*.55+mancha(b,me)*.5+1)continue;let n=0,g=0;for(const[u,w,h,f]of s.P){const x=s.x+u*s.sn+w*s.c,z=s.z+u*s.c-w*s.sn,d=Math.hypot(x-X,z-Z),k=ganho(b-h,d,me);if(!k)continue;n++;g+=k;a.push([d,b-h,(s.k=='toras'?.62:1)*f,.35])}if(n)q.push({s,k:n/s.P.length,g})}
  return{a,o:q}}
 function chaoDe(X,Z,me=MEIO){const p=RELEVO.real(X,Z),l=[[0,p,RELEVO.duro(X,Z)]],R=p*Math.tan(me);for(let i=0;i<10;i++){const a=i*2.4,r=R*(i<4?.42:.88),x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r;l.push([r,RELEVO.real(x,z),RELEVO.duro(x,z)])}return l}
 // plâncton e peixinho de luz: em mar fundo formam uma faixa que sobe à noite e desce de dia (a hora muda a fundura; os números são estimados)
 const camada=E=>{if(E.m<200)return null;const n=1-sky.sunI<0?0:lim(1-sky.sunI*1.4,0,1),D=RELEVO.real(OFF.x,OFF.z),p=330+(55-330)*n;return p>D*.86?null:[p,p*.13+4,.36]};

 // ---------- Painel ----------
 const W=132,N=84,PW=W+14,GR=Math.PI/180,COR=[['#06161f','#0c3148','#13607e','#1f9a90','#93cb4c','#ffd84a','#f58a2e','#e23a2a'],['#000000','#1e1e1e','#454545','#747474','#a4a4a4','#d0d0d0','#ffffff','#ffe600']];
 const tem=()=>has('sonar');
 // nivel: o que o aparelho comprado mostra no barco de agora, de 0 (nenhum) a 6. O pequeno não leva os maiores (FB().sonda). S.sn 0 com sonar comprado é o de sempre, o 3
 const nivel=()=>tem()?Math.min(S.sn||3,FB().sonda):0;
 // a tela aberta (SONDA.TELAS): 1 mostrador, 2 papel, 3 cores, 4 rastro, 5 lados, 6 lupa, 7 ao vivo, 8 relevo. As 2, 3 e 4 saem das mesmas colunas, guardadas em H_; as outras têm batida própria
 const qual=()=>SONDA.qual(S.son.p,nivel(),!S.view),GIRO=[20,40,60],PAPEL=[30,60,120],VIVO=[10,20,30],DC=[0,1/8,0,0,0,1/3,0,1/8,1/2];
 let c=null,x=null,fx=[1,1,1],quem='',ult=0,cols=0,rastro=[],visto=new Map(),mao=[0,0,0],larga=0,cx=null,cv=null,cg=null,atual=new Uint8Array(N),H_=[],ligado=0,tr=0,sig=0,rolo=0,largo=0,tt=-1,ut=0,tp=0,longe=0;
 const fi=t=>t==1?1:t==7?2:0,faixas=t=>t==1?GIRO:t==7?VIVO:nivel()==1?GIRO:nivel()==2&&E.m>=100?PAPEL:FX(E),f_=(t=3)=>lim(fx[fi(t)],0,2),F=(t=3)=>faixas(t)[f_(t)];
 const novoC=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q},pal=()=>tt==2?SONDA.PAPEL[S.son.c]:COR[S.son.c];
 // as telas que não são coluna moram numa lista de pontos só, colada de uma vez (mostra). Nada é criado por batida
 let im=null,px=null,ci=null,xi=null,vg=null,bg=null,vl=null,ln=null,Z_=null,COR32=null;
 function apronta(){SONDA.sons();c=novoC(W,N);x=c.getContext('2d');x.fillStyle=COR[0][0];x.fillRect(0,0,W,N);ci=novoC(PW,N);xi=ci.getContext('2d');im=xi.createImageData(PW,N);px=new Uint32Array(im.data.buffer);vg=new Uint8Array(SONDA.NG);bg=new Float32Array(SONDA.NG);vl=new Uint8Array(PW*N);ln=new Uint8Array(PW);Z_=new Float32Array(SONDA.NF*SONDA.NL).fill(NaN);COR32=COR.map(l=>Uint32Array.from(l.map(u32)))}
 const u32=h=>{const n=parseInt(h.slice(1),16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0},mostra=()=>xi.putImageData(im,0,0);
 // no lugar novo a tela começa vazia, na menor faixa que mostra o fundo dali. Em mar fundo começa na do meio, sem fundo: é onde estão os peixes, e um banco que sobe aparece sozinho
 function zera(){const D=RELEVO.real(OFF.x,OFF.z);const l=faixas(3),i=l.findIndex(v=>v>D*1.12),g=GIRO.findIndex(v=>v>D*1.12);fx=[i<0?nivel()<3?2:1:l[i]>300?1:i,g<0?2:g,1];mao=[0,0,0];larga=longe=0;H_=[];rastro=[];visto.clear();cols=0;limpa();limpa8();if(x)repinta()}
 function limpa(){rolo=dl=0;trilha=[];delado.clear();if(!px)return;const c=S.son.c;vl.fill(0);bg.fill(0);px.fill(tt==5?SONDA.DOU[c][0]:COR32[c][0]);mostra()}
 function limpa8(){if(Z_)Z_.fill(NaN);fila=[];nl=0;rz=null;fat=0}
 // trocou de tela, de aparelho ou de barco
 function entra(t){tt=t;if(t>1&&t<5){rolo=0;repinta()}else limpa();fat=ut=0;if(cx)rotulos()}
 // o que o feixe deste aparelho alcança. O largo (G, nas cores) abre 45 graus: mostra mais e borra mais
 const feixe=()=>nivel()==1?{me:15*GR}:largo&&nivel()>2?{me:22.5*GR,r:lim(RELEVO.real(OFF.x,OFF.z)*.42+2,12.5,30)}:undefined;
 function bate(){const X=OFF.x,Z=OFF.z;
  // enquanto ninguém mexe na faixa, ela diminui quando o fundo sobe. Para baixo não: fundo que some é notícia, e quem abre a faixa é a pessoa
  const i=f_();if(!mao[0]&&S.view&&i&&RELEVO.real(X,Z)<faixas(3)[i-1]*.8){if(++larga>4){larga=0;fx[0]=i-1;H_=[];repinta()}}else larga=0;const f=F(),b=feixe(),{a,o}=lateral()||alvos(X,Z,f,b),v=NAV.movel?NAV.vel:0;passa(o);if(nivel()<2)return;
  coluna({N,F:f,fundo:S.view?chaoDe(X,Z,b&&b.me):lado.f,alvos:a,camada:camada(E),mar:.25+MAR.total()*.45+sv(.6,2.4,v)*.5,chiado:.004+sv(.8,2.6,v)*.02+sky.r*.02,me:b&&b.me,pul:tt==2?.5:0},Math.random,atual);
  H_.push(atual.slice());if(H_.length>W*4)H_.shift();cols++;if(rolo&&++rolo>H_.length-W*.5){rolo=0;repinta()}else if(!rolo)pinta(W-1,atual,1);if(tt==2&&aberto_())SND.agulha(atual.reduce((n,k)=>n+(k>5),0)/N)}
 function pinta(i,v,anda){const K=pal();if(anda)x.drawImage(c,-1,0);x.fillStyle=K[0];x.fillRect(i,0,1,N);for(let j=0;j<N;){const q=v[j];let e=j+1;while(e<N&&v[e]==q)e++;if(q){x.fillStyle=K[q];x.fillRect(i,j,1,e-j)}j=e}}
 // rolo: quantas colunas para trás está a borda direita (tela de papel)
 const repinta=()=>{x.fillStyle=pal()[0];x.fillRect(0,0,W,N);const n=H_.length-rolo;for(let i=Math.max(0,n-W);i<n;i++)pinta(W-n+i,H_[i])};
 // vista lateral: os peixes de lá, em volta do barco, com a mesma conta
 const lado={f:[]};function lateral(){if(S.view)return null;const m=E.m/E.dp,X=manX(),D=y=>y*m,k=E.m/E.dp>1?.35:m,a=[];lado.f=[];for(let i=-3;i<=3;i++)lado.f.push([Math.abs(i)*D(E.dp)*.05,D(bed.bed(clamp(X+i*6,0,innerWidth))),.4]);for(const p of fish)a.push([Math.abs(p.x-X)*k*.5,Math.max(.4,D(p.y)),lim(.3+p.L*.012,.25,.85),.3+p.L*.02*k]);if(G.st=='sink'||G.st=='nibble'||G.st=='bite')a.push([Math.abs(G.hx-X)*k*.5,Math.max(.3,D(G.hy)),.28,.12]);return{a,o:[]}}
 // uma passada: começa quando a estrutura entra no feixe e acaba quando ela sai. Quem guarda no diário é achados.js
 function passa(l){for(const{s,k}of l){let p=visto.get(s.id);if(!p)visto.set(s.id,p={s,n:0,k:0,x:OFF.x,z:OFF.z,h:NAV.h,t:G.t});p.n++;p.k=Math.max(p.k,k);p.u=G.t;p.d=Math.hypot(OFF.x-p.x,OFF.z-p.z);if(p.d>1)p.r=Math.atan2(OFF.x-p.x,OFF.z-p.z)}
  for(const[id,p]of visto)if(G.t-p.u>Math.max(3,dc()*3)){visto.delete(id);if(typeof ACHADO!='undefined'&&p.n>5)ACHADO.passou(p)}}
 const dc=()=>Math.max(.2,eco(F())*1.12);                         // segundos entre duas colunas: a próxima batida só sai depois que o eco mais longe voltou

 // ---------- As outras telas ----------
 const aberto_=()=>!!cx&&!cx.hidden;
 // 1. o aparelho pende de uma vara, do lado em que se pesca, 1,5 m além de onde a linha desce. É ali que cai a isca de arremesso curto. A folga de 1 m perto do aparelho é ajuste do jogo
 function pende(){const i=isca(),a=i?Math.atan2(i.x-OFF.x,i.z-OFF.z):G.az||0,d=B3[S.boat].zf*.55+3.5;return[OFF.x+Math.sin(a)*d,OFF.z+Math.cos(a)*d]}
 function b1(){const[X,Z]=S.view?pende():[OFF.x,OFF.z],i=f_(1),me=15*GR;if(!mao[1]&&S.view&&i&&RELEVO.real(X,Z)<GIRO[i-1]*.8){if(++longe>12){longe=0;fx[1]=i-1}}else longe=0;
  coluna({N:SONDA.NG,F:F(1),fundo:S.view?chaoDe(X,Z,me):lado.f,alvos:(lateral()||alvos(X,Z,F(1),{me,per:1})).a,mar:.3+MAR.total()*.3,chiado:.004+sky.r*.01,me,pul:1},Math.random,vg);SONDA.giro(vg,bg,px,S.son.c);mostra()}
 // 5. os dois lados. Uma fileira nova em cima, as outras descem
 let delado=new Map();function b5(){const X=OFF.x,Z=OFF.z,l=[];for(const p of PESCA.vizinhos(X,Z,24))l.push([p.X,p.Z,p.p,brilho(p.kg,p.p),.5]);outros(X,Z,100,l,.4);vl.copyWithin(PW,0,PW*(N-1));px.copyWithin(PW,0,PW*(N-1));SONDA.lados(X,Z,NAV.h,ln,{peixes:l});vl.set(ln);const K=SONDA.DOU[S.son.c];for(let i=0;i<PW;i++)px[i]=K[ln[i]];mostra();cruza();if(aberto_())SND.varre(cols++&1?1:-1)}
 // uma passada lateral boa: reta, de 1,2 a 2,7 m/s, com a estrutura inteira de um lado. Vale como segunda passada no diário
 function cruza(){const h=NAV.h,s=Math.sin(h),c=Math.cos(h),v=NAV.movel?NAV.vel:0;for(const o of RELEVO.lista){const a=(o.x-OFF.x)*s+(o.z-OFF.z)*c,b=Math.abs((o.x-OFF.x)*c-(o.z-OFF.z)*s),d=Math.abs(Math.cos(h-o.h)),m=d*o.L/2+Math.sqrt(1-d*d)*o.b/2,w=Math.sqrt(1-d*d)*o.L/2+d*o.b/2;let p=delado.get(o.id);if(b+w>SONDA.LADO||Math.abs(a)>70||RELEVO.chao(o.x,o.z)>SONDA.FIM){delado.delete(o.id);continue}
   if(!p)delado.set(o.id,p={s:o,u:0,ok:0});if(Math.abs(a)<m)p.u=G.t;const reto=v>1.2&&v<2.7&&b-w>1&&(!p.ok||Math.abs(Math.atan2(Math.sin(h-p.h),Math.cos(h-p.h)))<.2);if(a>m){p.h=h;p.ok=reto?1:0;p.a=a;p.bom=null}else if(!reto)p.ok=0;else if(a<-m&&p.ok){p.ok=0;p.bom={s:o,n:9,d:p.a-a,h,r:h,lado:1};if(typeof ACHADO!='undefined')ACHADO.passou(p.bom)}}}
 // o que acabou de passar na tela Lados: {s estrutura, p a passada, se foi boa}
 const aoLado=()=>{if(qual()!=5)return null;let m=null;for(const p of delado.values())if(p.u&&G.t-p.u<25&&(!m||p.u>m.u))m=p;return m&&{s:m.s,p:m.bom}};
 // 6. lupa: a janela prende no fundo sem a estrutura
 let dl=0,n6=0;function b6(){const X=OFF.x,Z=OFF.z,D=RELEVO.real(X,Z)+RELEVO.alto(X,Z),f=FX(E)[2],v=vl;if(!dl||Math.abs(D-dl)>8)dl=D;dl+=(D-dl)*.25;v.copyWithin(0,1);px.copyWithin(0,1);if(D<f)SONDA.lupa({D:dl,fundo:chaoDe(X,Z),alvos:alvos(X,Z,f).a},atual6);else atual6.fill(0);const K=COR32[S.son.c];for(let j=0;j<N;j++){v[j*PW+PW-1]=atual6[j];px[j*PW+PW-1]=K[atual6[j]]}mostra();if(aberto_()&&n6++%2)SND.varre(0)}
 const atual6=new Uint8Array(N);
 // 7. ao vivo: o leque vai atrás da isca e, sem ela, de para onde se olha, a 40 graus por segundo
 let az7=null,y7=0,J7=12,trilha=[],lembra7=new Map();const ch7=new Float32Array(98),O7=[0,0];
 function b7(){const X=OFF.x,Z=OFF.z,i=isca(),alc=F(7),q={alc,peixes:[],pontos:[],rastro:[],isca:null,chao:ch7,t:G.t},A=i?Math.atan2(i.x-X,i.z-Z):FP.look.y+FP.st.yaw;if(az7===null)az7=A;const g=lim(gira(A-az7),-5*GR,5*GR);az7+=g;if(aberto_()){if(Math.abs(g)>.02)SND.laco('sondaservo',.5);SND.tique()}
  const s=Math.sin(az7),c=Math.cos(az7);let D=0;for(let k=0;k<49;k++){const u=(k+.5)/49*alc,h=RELEVO.alto(X+s*u,Z+c*u),p=RELEVO.real(X+s*u,Z+c*u);ch7[k*2]=p;ch7[k*2+1]=h;if(k<20)D=Math.max(D,p+h)}
  const J=SONDA.janela(D,alc),y=SONDA.desce(i?i.p:Math.min(D,J)*.5,D,J);J7+=(J-J7)*.2;y7=Math.abs(y-y7)>60?y:y7+(y-y7)*lim(Math.abs(y-y7)*2.5/J7,.16,1);if(y7<.05)y7=0;q.y0=y7;q.J=J7;
  for(const p of PESCA.vizinhos(X+s*alc/2,Z+c*alc/2,alc/2+2)){const v=SONDA.leque(p.X-X,p.Z-Z,az7,alc);if(!v)continue;const m=lembra7.get(p.o)||{d:v[0]%2<1?-1:1,f:v[0]*3,u:v[0]};m.d+=(lim((v[0]-m.u)*8/.25,-1,1)-m.d)*.22;if(Math.abs(m.d)<.25&&Math.abs(v[0]-m.u)<.01)m.d*=1.2;m.u=v[0];m.t=G.t;if(p.o)lembra7.set(p.o,m);q.peixes.push([v[0],p.p,Math.cbrt(p.kg/11)*1.7,m.d,brilho(p.kg,p.p)*(.45+.55*v[2]),m.f])}
  const l=[];outros(X+s*alc/2,Z+c*alc/2,100,l,.2);for(const p of l){const v=SONDA.leque(p[0]-X,p[1]-Z,az7,alc);if(v)q.pontos.push([v[0],p[2],p[3]*(.5+.5*v[2])])}
  if(i){trilha.push([i.x,i.z,i.p]);if(trilha.length>26)trilha.shift();const v=SONDA.leque(i.x-X,i.z-Z,az7,alc);if(v)q.isca=[v[0],i.p];for(const t of trilha){const v=SONDA.leque(t[0]-X,t[1]-Z,az7,alc);if(v)q.rastro.push([v[0],t[2]])}}else trilha=[];
  if(lembra7.size>60)for(const[k,m]of lembra7)if(G.t-m.t>2)lembra7.delete(k);SONDA.vivo(q,px,S.son.c);mostra()}
 const gira=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // 8. relevo: uma fileira a cada 0,9 m de caminho, também com o painel fechado. Parado, só a última se refaz. Ao chegar, a primeira medida vale por uma tira: sozinha não se veria
 let rz=null,fila=[],nl=0,fat=9,vira=0,alto8=0;const q8={Z:null,p0:0,p1:1,lado:0,pontos:[]},PASSO=.9;
 function mede(){const X=OFF.x,Z=OFF.z,h=NAV.h,NF=SONDA.NF,NL=SONDA.NL;if(rz&&Math.hypot(X-rz[0],Z-rz[1])>25){Z_.fill(NaN);fila=[];rz=null}const d=rz?Math.hypot(X-rz[0],Z-rz[1]):9,k=Math.min(4,rz?d/PASSO|0:1),v=Z_.subarray(NF*(NL-1));
  if(!k&&rz){SONDA.fileira(X,Z,h,v);return}const a=rz||[X,Z];let R=0;if(!rz)for(let i=2;i<8;i++)SONDA.fileira(X,Z,h,Z_.subarray(NF*(NL-i),NF*(NL-i+1)));for(let i=1;i<=k;i++){const x=a[0]+(X-a[0])*i/k,z=a[1]+(Z-a[1])*i/k;Z_.copyWithin(0,NF);R=SONDA.fileira(x,z,h,v);nl++;const c=Math.cos(h),s=-Math.sin(h);for(let w=-R;w<=R+.1;w+=6)SONDA.anota(S,S.env,x+c*w,z+s*w)}rz=[X,Z];
  // cardume e peixe por cima da fileira de agora
  const c=Math.cos(h),s=Math.sin(h),l=[];for(const p of PESCA.vizinhos(X,Z,14))l.push([p.X,p.Z,p.p]);outros(X,Z,100,[],.2).forEach((p,i)=>{if(i%3==0)l.push(p)});for(const p of l){const e=p[0]-X,g=p[1]-Z,u=e*s+g*c,w=e*c-g*s;if(Math.abs(u)<PASSO*k*.6&&Math.abs(w)<R)fila.push([nl,16+w/R*16,p[2]])}fila=fila.filter(p=>nl-p[0]<NL-1);if(fila.length>90)fila.splice(0,fila.length-90);
  let p0=1e9,p1=-1e9;for(const p of Z_)if(p>0){if(p<p0)p0=p;if(p>p1)p1=p}const m=Math.max(3,p1-p0);q8.p0=p0;q8.p1=p0+m;let t=1e9;for(const p of v)t=Math.min(t,p);if(tt==8&&aberto_()&&v[16]-t>2.5&&!alto8)SND.toque();alto8=v[16]-t>2.5;if(tt==8)fat=0}
 function figura8(){q8.Z=Z_;q8.lado=vira;const n=37;SONDA.relevo(q8,px,fat*n,Math.min(PW,(fat+1)*n),S.son.c);if(++fat<4)return;q8.pontos=fila.map(p=>[SONDA.NL-1-(nl-p[0]),p[1],p[2]]);if(rz)SONDA.pontos(q8,px,S.son.c);mostra();fat=9;sig++}

 function quadro(dt){const on=tem()&&G.st!='menu'&&!G.modal&&!G.remoto&&G.st!='trip';if(!tem()){if(cx)cx.hidden=true;if(bs)bs.hidden=true;return}if(!c)apronta();
  const n=nivel(),t=qual(),k=S.env+'/'+S.spot+'/'+S.view+(n<3?'/'+n:'');if(t!=tt)entra(t);if(k!=quem&&G.st!='menu'&&G.st!='trip'){quem=k;zera()}
  if(on&&(tr-=dt)<0){let u=rastro[rastro.length-1];tr=.5;if(u&&Math.hypot(u.x-OFF.x,u.z-OFF.z)>40){zera();u=null}if(!u||Math.hypot(u.x-OFF.x,u.z-OFF.z)>1.4||G.t-u.t>20){rastro.push({x:OFF.x,z:OFF.z,t:G.t,p:RELEVO.real(OFF.x,OFF.z),d:RELEVO.duro(OFF.x,OFF.z)});if(rastro.length>420)rastro.shift()}}
  if(on){// uma batida por quadro, no máximo. A coluna anda na metade do ritmo enquanto outra tela está aberta, e a outra tela na metade com o painel fechado
   const a=aberto_(),m=n>1&&(t==1||t>4)?2:1,q=[0,b1,0,0,0,b5,b6,b7][t]||0,Q=(DC[t]||dc())*(a?1:2);ult-=dt;ut-=dt;if(n>5&&S.view)tp-=dt;
   if(ult<=0){ult=Math.max(dc()*m,ult+dc()*m);bate();sig++}else if(q&&ut<=0){ut=Math.max(Q*.5,ut+Q);q();sig++}else if(tp<0){tp=.5;mede()}else if(t==8&&fat<4)figura8();
   if(a){if(t==1)SND.laco('sondagiro',.5,undefined,undefined,{f:f_(1)});if(t==8)SND.laco('sondamapa',.5)}if(t==2&&(ult/dc()*5|0)!=ag){ag=ult/dc()*5|0;sig++}}
  painel(on)}
 let ag=0;
 // ---------- Tela aberta ----------
 // tela em pé: embaixo à esquerda; deitada e baixa: à direita, abaixo do nível. A vara fica livre nas duas
 function monta(){globalThis.addEventListener?.('resize',()=>{cx.dataset.k=''});cx=document.createElement('div');cx.id='sonar';cx.className='box';cx.hidden=true;const st=document.createElement('style');st.textContent=`#sonar{position:fixed;right:15px;top:104px;width:288px;padding:8px;background:#22343c;color:#e8f2ec;font-size:16px;line-height:1.1}#sonar .t{position:relative}#sonar canvas{width:100%;display:block;background:#1c2a30;box-shadow:0 0 0 2px #0a171d}#sonar .t span{position:absolute;color:#fff;text-shadow:1px 1px 0 #000,-1px 0 0 #000,0 -1px 0 #000;pointer-events:none}#sonar .l{display:flex;align-items:center;gap:6px;margin:7px 0 5px}#sonar .l i{flex:1;height:8px;display:flex}#sonar .l i b{flex:1}
#sonar .b{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 6px}#sonar button{margin:0;min-width:0;min-height:40px;padding:3px 2px;font-size:16px;color:var(--k)}#sonar #so-tela{grid-column:span 2}#sonar #so-cor{font-size:.94em;letter-spacing:-.3px}#sonar button[aria-pressed=true]{background:var(--sun)}#sonar #so-fecha{position:absolute;left:3px;top:3px;width:34px;min-height:34px;padding:0;font-size:22px;opacity:.85}#sonar #so-fecha::after{content:'';position:absolute;inset:-5px -9px -9px -5px}
@media(max-width:760px),(max-height:520px){#sonar{top:92px;right:9px;width:206px;padding:6px;font-size:14px}#sonar .l{margin:5px 0 4px}#sonar .b{grid-template-columns:repeat(3,1fr);gap:7px 6px}#sonar button{min-height:40px;font-size:14px;padding:2px}}
@media(max-height:520px){#sonar{top:97px;width:clamp(226px,31vw,250px)}#sonar canvas{height:min(78px,calc(100vh - 307px))}#sonar .b{grid-template-columns:repeat(4,1fr);gap:5px 4px}#sonar button{font-size:13px;padding:1px}}@media(max-aspect-ratio:1/1){#sonar{top:auto;right:auto;left:9px;bottom:128px}}
/* telefone baixo: a tela encolhe para o × não ficar embaixo de Ajustes, e a dica cabe ao lado do painel */
@media(max-aspect-ratio:1/1) and (max-height:700px){#sonar canvas{height:clamp(56px,calc(100vh - 562px),112px)}}@media(max-aspect-ratio:1/1) and (max-width:760px){#sonar:not([hidden])~#hint{font-size:16px;bottom:101px}/* em pé o painel sobe até a coluna de botões: com ele aberto ela passa para a direita */#sonar:not([hidden])~#side{left:auto;right:14px;justify-items:end}#sonar:not([hidden])~#toast{top:100px}}
@media(max-height:520px){#sonar:not([hidden])~#hint{left:140px;right:clamp(244px,32vw + 12px,272px);width:auto;font-size:17px}}@media(max-height:365px){#sonar .l{display:none}#sonar canvas{height:70px;margin-bottom:6px}}body.briga #sonar{display:none}`;document.head.append(st);
  cx.innerHTML='<div class="t"><canvas width="'+PW+'" height="'+N+'"></canvas><span></span><span></span><span></span><span></span></div><div class="l"><span>eco fraco</span><i></i><span>forte</span></div><div class="b"></div>';cv=cx.querySelector('canvas');cg=cv.getContext('2d');document.body.insertBefore(cx,$('#hud'));for(const t of['pointerdown','wheel'])cx.addEventListener(t,e=>e.stopPropagation());
  const b=(id,t,f)=>{const e=document.createElement('button');e.id='so-'+id;e.textContent=t;e.onclick=e2=>{e2.stopPropagation();SND.click();f();rotulos();e.blur()};cx.querySelector('.b').append(e);return e};
  b('faixa','Faixa',()=>{const i=fi(tt);mao[i]=1;fx[i]=(f_(tt)+1)%3;if(!i){H_=[];rolo=0;repinta()}});b('tela','Tela',()=>vai(SONDA.proxima(qual(),nivel(),!S.view)));b('modo','Feixe',()=>modo());b('cor','Contraste',()=>{S.son.c=S.son.c?0:1;tinge();save()});b('marca','Marcar',()=>ACHADO.marca());b('camera','Câmera',()=>ACHADO.camera());b('diario','Achados',()=>PESCA.abre('achados'));const z=b('fecha','×',()=>troca(0));z.setAttribute('aria-label','Fechar o sonar');cx.querySelector('.t').append(z);rotulos()}
 function vai(t){S.son.p=t;if(c)entra(qual());save()}
 // o contraste vale para o que já está na tela
 function tinge(){const c=S.son.c,K=tt==5?SONDA.DOU[c]:COR32[c];repinta();if(tt==5||tt==6){for(let i=0;i<px.length;i++)px[i]=K[vl[i]];mostra()}if(tt==8)fat=0;ut=0}
 // o botão de cada tela (tecla G)
 function modo(){if(tt==2){rolo=rolo+W<H_.length-W*.25?rolo+W:0;repinta()}else if(tt==3)largo=largo?0:1;else if(tt==4)tudo=tudo?0:1;else if(tt==8){vira=(vira+1)%4;fat=0}}
 const MODO=()=>tt==2?'Rolo':tt==3&&nivel()>2?'Feixe '+(largo?45:20)+'°':tt==4&&nivel()>5?tudo?'De perto':'Tudo':tt==8?'Girar':'';
 function tecla(k,sh){if(!aberto_())return;const b=$('#so-'+(k=='g'?'modo':sh?'faixa':'tela'));if(b&&!b.hidden)b.click()}
 // a régua é o único número da tela: [texto, lugar]
 const DIR='right:'+100*16/PW+'%;',eti=t=>{const f=F(t),m=v=>v+(v==f?' m':''),r=(a,b,c)=>[[a,DIR+'top:2px'],[b,DIR+'top:calc(50% - 8px)'],[c,DIR+'bottom:2px']];
  if(t==1){const r=(cv&&cv.clientHeight||164)*.494,l='calc(50% + '+Math.round(r*.65)+'px)',e='calc(50% + '+Math.round(r+5)+'px)';return[['0','left:'+l+';top:0'],[f/4,'left:'+e+';top:calc(50% - 8px)'],[f/2+' m','left:'+l+';bottom:0'],[f*3/4,'right:'+e+';top:calc(50% - 8px)']]}if(t==2||t==3)return r(0,m(f/2),m(f));if(t==5)return[[SONDA.LADO+' m','left:3px;bottom:2px'],[SONDA.LADO+' m','right:3px;bottom:2px']];
  if(t==6)return[[Math.round(dl-SONDA.ACIMA)+' m','right:3px;top:2px'],[Math.round(dl)+' m','right:3px;bottom:'+100*(SONDA.JAN-SONDA.ACIMA)/SONDA.JAN+'%']];if(t==7)return[[Math.round(y7),'left:42px;top:2px'],[Math.round(y7+J7)+' m','left:3px;bottom:2px'],[f+' m','right:3px;top:2px']];return[]};
 const regua=t=>t==6?Math.round(dl):t==7?Math.round(y7)+'/'+Math.round(J7):t==8?(rz?1:0)+'/'+Math.round(q8.p0)+'/'+Math.round(q8.p1):t==4&&nivel()>5?Math.round(med4[0])+'/'+Math.round(med4[1]):'';
 function rotulos(){sig++;const t=tt,n=nivel();cv.style.objectFit=t==1?'contain':'';const L=cx.querySelectorAll('.t span'),l=eti(t),c=S.son.c,e=cx.querySelectorAll('.l span'),b=(id,v)=>{$('#so-'+id).hidden=!v},um=SONDA.proxima(t,n,!S.view)==t,md=MODO();L.forEach((e,i)=>{e.textContent=l[i]?l[i][0]:'';e.style.cssText=l[i]?l[i][1]:''});
  cx.querySelector('.l').style.visibility=t==4&&(n<6||!med4[1])||t==8&&!rz?'hidden':'';const pr=t==8?[q8.p0,q8.p1]:t==4?med4:null;e[0].textContent=pr?Math.round(pr[1])+' m':'eco fraco';e[1].textContent=pr?Math.round(pr[0])+' m':'forte';const K=t==1?SONDA.AMBAR[c]:t==2?SONDA.PAPEL[c]:t==5?SONDA.DOURO[c]:t==7?SONDA.VIVO[c].slice(2,6):pr?[0,...SONDA.TERRA[c]]:COR[c];cx.querySelector('.l i').innerHTML=K.slice(1).map(k=>'<b style="background:'+k+'"></b>').join('');
  $('#so-tela').textContent='Tela: '+(SONDA.TELAS[t]?SONDA.TELAS[t].n.toLowerCase():'');b('tela',!um);$('#so-modo').textContent=md;b('modo',md);$('#so-modo').setAttribute('aria-pressed',!!(t==2?rolo:t==3?largo:t==4?tudo:0));$('#so-cor').setAttribute('aria-pressed',!!c);$('#so-faixa').textContent='Até '+F(t)+' m';b('faixa',t<4||t==7);b('camera',has('camera'))}
 function troca(v){if(!tem())return;S.son.a=v===undefined?(S.son.a?0:1):v;SND.click();if(cx)rotulos();save()}
 // botão ao lado do Navegar: só existe com o painel fechado
 let bs=null;function painel(on){if(!bs&&document.getElementById('side')){bs=document.createElement('button');bs.id='bsonar';bs.textContent='Sonar';bs.onclick=()=>{bs.blur();troca(1)};document.getElementById('side').prepend(bs)}const fe=!on||!!S.son.a||G.st=='fight';if(bs&&bs.hidden!=fe)bs.hidden=fe;const ab=on&&S.son.a&&!document.body.classList.contains('cam');if(ab&&!cx)monta();if(!cx)return;if(cx.hidden==ab){cx.hidden=!ab;if(ab)rotulos()}if(!ab)return;const t=tt,k=quem+t+f_(t)+regua(t)+nivel();if(cx.dataset.k!=k){cx.dataset.k=k;rotulos()}if(sig==ligado)return;ligado=sig;if(t==4){mapa(cg,PW,N);return}if(t==1||t>4){cg.drawImage(ci,0,0);return}
  const K=pal();cg.drawImage(c,0,0);if(t==2){maquina(cg);return}
  // a borda do eco novo: a mesma coluna, com o comprimento dizendo a força
  cg.fillStyle='#0a171d';cg.fillRect(W,0,14,N);cg.fillStyle='#dfeae6';cg.fillRect(W,0,1,N);for(let j=0;j<N;j++){const q=atual[j];if(q){cg.fillStyle=K[q];cg.fillRect(W+2,j,Math.round(q*12/7),1)}}for(let i=1;i<4;i++){cg.fillStyle='rgba(255,255,255,.5)';cg.fillRect(W-3,Math.round(N*i/4),3,1)}}
 // a sonda de papel: borda picotada, o rolo de onde o papel sai e a agulha descendo junto com o eco
 function maquina(g){const c=S.son.c;g.fillStyle=c?'#000':'#22343c';for(let i=0;i<W;i+=4){g.fillRect(i,0,2,1);g.fillRect(i,N-1,2,1)}g.fillStyle=c?'#000':'#1b2429';g.fillRect(W,0,14,N);g.fillStyle=c?'#555':'#46565e';g.fillRect(W+3,0,8,N);g.fillStyle=c?'#aaa':'#6f828b';g.fillRect(W+4,0,2,N);g.fillStyle='rgba(255,255,255,.45)';for(let i=1;i<4;i++)g.fillRect(W+11,Math.round(N*i/4),3,1);if(rolo)return;const y=Math.round((1-lim(ult/dc(),0,1))*(N-3));g.fillStyle=c?'#fff':'#c9d4d8';g.fillRect(W,y+1,7,1);g.fillStyle='#000';g.fillRect(W-2,y,3,3)}
 // por onde o barco andou nos últimos minutos: a cor é o fundo (claro é raso) e o quadradinho é o que a pessoa marcou. Norte para cima. No nível 6, por baixo, tudo o que ela já mediu aqui
 const rgb=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0,ret=(x,y,w,h,k)=>{const a=Math.min(PW,x+w),b=Math.min(N,y+h);for(let j=Math.max(0,y);j<b;j++)for(let i=Math.max(0,x);i<a;i++)px[j*PW+i]=k};let tudo=0;const guarda=new Map();
 // a fundura de cada casa é medida uma vez só; a cor vai do mais raso ao mais fundo do que cabe na tela
 const med4=[0,0];function carta(X,Z,m,w,h){const c=S.son.c,C=SONDA.CASA,l=Math.max(1,Math.ceil(C/m)),L=[];let p0=1e9,p1=0;for(const k in S.fnd){const[e,a,b]=k.split('/').map(Number);if(e!==S.env||X((a+1)*C*16)<0||X(a*C*16)>w||Z(b*C*16)<0||Z((b+1)*C*16)>h)continue;const t=S.fnd[k];let q=guarda.get(k);if(!q){if(guarda.size>140)guarda.clear();guarda.set(k,q={t:'',a,b,p:new Float32Array(256)})}
   if(q.t!=t){for(let i=0;i<256;i++)q.p[i]=parseInt(t[i>>2],16)>>(i&3)&1?q.p[i]||RELEVO.real((a*16+(i&15)+.5)*C,(b*16+(i>>4)+.5)*C):0;q.t=t}L.push(q);for(const p of q.p)if(p){if(p<p0)p0=p;if(p>p1)p1=p}}
  if(!L.length){med4[0]=med4[1]=0;return}med4[0]=p0;med4[1]=p1=Math.max(p1,p0+2);for(const q of L)for(let i=0;i<256;i++)if(q.p[i])ret(X((q.a*16+(i&15))*C),Z((q.b*16+(i>>4)+1)*C),l,l,SONDA.cor32(q.p[i]-p0,p1-p0,c))}
 function mapa(g,w,h){const K=S.son.c,med=nivel()>5;px.fill(K?rgb(0,0,0):rgb(11,32,41));const L=[...rastro,{x:OFF.x,z:OFF.z}];let a=1e9,b=-1e9,e=1e9,d=-1e9,p0=1e9,p1=-1e9;for(const r of L){a=Math.min(a,r.x);b=Math.max(b,r.x);e=Math.min(e,r.z);d=Math.max(d,r.z);if(r.p){p0=Math.min(p0,r.p);p1=Math.max(p1,r.p)}}
  if(med&&tudo)for(const k in S.fnd){const[v,i,j]=k.split('/').map(Number),C=SONDA.CASA*16;if(v===S.env){a=Math.min(a,i*C);b=Math.max(b,i*C+C);e=Math.min(e,j*C);d=Math.max(d,j*C+C)}}
  const m=Math.max(40,(b-a)*1.15,(d-e)*1.15*w/h)/w,X=q=>Math.round(w/2+(q-(a+b)/2)/m),Z=q=>Math.round(h/2-(q-(e+d)/2)/m);if(med)carta(X,Z,m,w,h);
  for(const r of rastro){const u=1-(r.p-p0)/Math.max(.8,p1-p0),v=Math.round(70+u*175);ret(X(r.x)-1,Z(r.z)-1,med?1:3,med?1:3,med?rgb(255,255,255):K?rgb(v,v,v):rgb(Math.round(20+u*215),Math.round(80+u*140),Math.round(130-u*50)))}
  if(typeof ACHADO!='undefined')for(const q of ACHADO.marcas(S.env)){const x=X(q.x),z=Z(q.z);if(x<2||x>w-3||z<2||z>h-3)continue;ret(x-3,z-3,7,7,rgb(255,255,255));ret(x-2,z-2,5,5,rgb(216,70,58))}
  const s=Math.sin(NAV.h),o=Math.cos(NAV.h),x=X(OFF.x),z=Z(OFF.z),BR=rgb(255,255,255);for(let i=-3;i<=4;i++)ret(Math.round(x+s*i),Math.round(z-o*i),i>1?1:2,i>1?1:2,BR);
  // régua: um quarto da tela em metros redondos
  const R=[10,20,50,100,200,500,1000,2000].find(v=>v/m>w*.16)||5000,r=Math.round(R/m);ret(4,h-5,r,1,BR);ret(4,h-7,1,3,BR);ret(4+r,h-7,1,3,BR);letra(R+' m',7+r,h-8,BR);mostra();g.drawImage(ci,0,0)}
 const GL={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],5:[7,4,7,1,7],m:[0,0,30,21,21],' ':[0,0,0,0,0]};const letra=(t,x,y,c)=>{for(const k of t){const q=GL[k]||GL[0],w=k=='m'?5:3;for(let j=0;j<5;j++)for(let i=0;i<w;i++)if(q[j]>>(w-1-i)&1)ret(x+i,y+j,1,1,c);x+=w+1}};

 // ---------- Telinha no barco ----------
 // num pé, à esquerda da pessoa, virada para ela (em quem pesca olhando para a popa, entre ela e o espelho). A caixa é 3D; a imagem é a mesma do painel, colada nos cantos da tela. Redonda no nível 1, com o rolo de papel em cima no 2, a de sempre no 3, larga do 4 para cima
 let mC=null,P0=null,pB=-1;const JEITO=()=>{const n=nivel();return n>3?4:n};
 function lugar(){if(pB==S.boat)return P0;pB=S.boat;const b=B3[S.boat],pr=!FB().vira,z=b.eye[2]+(pr?1.12:-.78),l=Math.min(hbf(b,z)-.1,.92)*(pr?1:-1),y=(!FB().remo?b.fy+1.02:.66),g=Math.atan2(l*.75,-(z-b.eye[2])),r=-.32,s=Math.sin(g),c=Math.cos(g),cr=Math.cos(r),sr=Math.sin(r);
   // eixos da caixa: u para a direita de quem lê, v para cima, n para a pessoa
   const n=[s*cr,-sr,c*cr],u=[-c,0,s],v=[s*sr,cr,c*sr];return P0={o:[-l,y,z],u,v,n,b}}
 const em=(p,a,b,n)=>p.o.map((q,i)=>q+p.u[i]*a+p.v[i]*b+p.n[i]*n);
 function desenha(t){if(!tem()||G.remoto)return;const p=lugar(),j=JEITO(),ch=S.boat+'/'+j;if(!mC||mC.k!=ch){const k=meshKit(),L=j==4?.205:.17,A=j==4?.135:.125,Q=(a,b,c,d,h)=>k.quad(a,b,c,d,h),e=(a,b,n)=>em(p,a,b,n),K=j==2?'#5a4a34':j==4?'#1d262b':'#26343b',F=j==2?'#6e5b41':j==4?'#2a363d':'#32454e';
   if(j==1){const R=.15,q=(i,n,r=R)=>{const a=i/16*6.2832;return e(Math.sin(a)*r,Math.cos(a)*r,n)};for(let i=0;i<16;i++){Q(q(i,0,R*.86),q(i+1,0,R*.86),q(i+1,0),q(i,0),'#a8823a');Q(q(i,-.09),q(i+1,-.09),q(i+1,0),q(i,0),'#8a6a2e');Q(e(0,0,-.09),q(i,-.09),q(i+1,-.09),e(0,0,-.09),K);Q(e(0,0,-.002),q(i+1,-.002,R*.88),q(i,-.002,R*.88),e(0,0,-.002),'#10181c')}}
   else{Q(e(-L,-A,0),e(L,-A,0),e(L,A,0),e(-L,A,0),K);Q(e(L,-A,-.07),e(-L,-A,-.07),e(-L,A,-.07),e(L,A,-.07),K);Q(e(L,-A,0),e(L,-A,-.07),e(L,A,-.07),e(L,A,0),F);Q(e(-L,-A,-.07),e(-L,-A,0),e(-L,A,0),e(-L,A,-.07),F);Q(e(-L,A,0),e(L,A,0),e(L,A,-.07),e(-L,A,-.07),F);Q(e(-L,-A,-.07),e(L,-A,-.07),e(L,-A,0),e(-L,-A,0),K)}
   if(j==2){k.tube(e(-L*.86,A+.028,-.035),e(L*.86,A+.028,-.035),.034,'#e4d9bd',2,8);k.tube(e(-L*.97,A+.028,-.035),e(L*.97,A+.028,-.035),.012,'#8d9da5',2,6)}
   if(j==4)for(let i=0;i<5;i++){const a=-.16+i*.08;Q(e(a-.018,-A+.008,.004),e(a+.018,-A+.008,.004),e(a+.018,-A+.022,.004),e(a-.018,-A+.022,.004),'#55666f')}
   k.tube(e(0,j==1?-.15:-A,-.035),[p.o[0],p.b.fy+.02,p.o[2]],.022,'#8d9da5',2,6);const d=new Float32Array(k.V);mC={k:ch,v:t.vao(d),n:d.length/12}}t.pinta(mC,t.Rb,FP.casco([0,0,0]))}
 // chamada no desenho de cima (primeira.js): proj leva um ponto do mundo para a tela
 function tela(g,proj,casco){if(!tem()||!c||G.remoto)return;const j=JEITO(),t=tt,col=t>1&&t<5,im=col?c:ci,w0=j==1?N:col?W:PW,L=j==1?.126:j==4?.186:.15,A=j==1?.126:j==4?.109:.1,dy=j==4?.014:.008,dz=j==4?.014:.004,p=lugar(),q=[em(p,-L,A+(j==1?0:dy),.004),em(p,L,A+(j==1?0:dy),.004),em(p,-L,-A+(j==1?0:dz),.004)].map(v=>proj(casco(v)));if(q.some(v=>!v))return;const[a,b,d]=q,w=(b[0]-a[0])/w0,wy=(b[1]-a[1])/w0,h=(d[0]-a[0])/N,hy=(d[1]-a[1])/N;if(b[0]-a[0]<6)return;
   g.save();g.imageSmoothingEnabled=false;g.transform(w,wy,h,hy,a[0],a[1]);if(j==1){g.beginPath();g.arc(42,42,41.5,0,6.2832);g.clip();g.drawImage(im,(PW-N)/2,0,N,N,0,0,N,N)}else{g.drawImage(im,0,0);if(col){g.fillStyle=t==2?'rgba(0,0,0,.8)':'rgba(255,255,255,.75)';g.fillRect(W-1.5,0,1.5,N)}}g.restore()}
 const alvo=()=>tem()&&!G.remoto?[['sonar',lugar().o]]:[];

 // ---------- Retrato para o diário ----------
 // números com repetição contada. Sem letra na frente é o eco de sempre (48 x 28); p é a tira de papel, g o mostrador, l os dois lados
 const junta=o=>{let s='';for(let i=0;i<o.length;){let e=i;while(e<o.length&&o[e]==o[i]&&e-i<26)e++;s+=o[i]+(e-i>1?String.fromCharCode(96+e-i):'');i=e}return s};
 function foto(){const A=48,L=28,o=[],n=H_.length,t=tt;if(t==1&&vg)return'g'+junta(Array.from(vg,(v,i)=>Math.max(v,Math.min(7,Math.round(bg[i])))));if(t==5){for(let i=0;i<A;i++)for(let j=0;j<L;j++)o.push(vl[j*3*PW+1+i*3]);return'l'+junta(o)}for(let i=0;i<A;i++){const v=H_[n-1-Math.floor((A-1-i)*Math.min(n,96)/A)];for(let j=0;j<L;j++){let m=0;if(v)for(let q=0;q<3;q++)m=Math.max(m,v[j*3+q]);o.push(m)}}return(t==2?'p':'')+junta(o)}
 function abre(s){s=String(s||'');const A=48,L=28,c=S.son.c,k=s[0],v=[];for(const m of s.matchAll(/([0-7])([a-z]?)/g)){const n=m[2]?m[2].charCodeAt(0)-96:1;for(let e=0;e<n&&v.length<A*L;e++)v.push(+m[1])}if(k=='g')return cola((o)=>SONDA.giro(v,new Float32Array(SONDA.NG),o,c));const q=novoC(A,L),g=q.getContext('2d'),K=k=='p'?SONDA.PAPEL[c]:k=='l'?SONDA.DOURO[c]:COR[c];g.fillStyle=K[0];g.fillRect(0,0,A,L);v.forEach((m,i)=>{g.fillStyle=K[m];g.fillRect(i/L|0,i%L,1,1)});return q}
 const cola=f=>{const q=novoC(PW,N),g=q.getContext('2d'),I=g.createImageData(PW,N);f(new Uint32Array(I.data.buffer));g.putImageData(I,0,0);return q};

 // ---------- Figuras ----------
 // feitas pela mesma conta, com um casco, peixes e fundo inventados só para elas: a loja (sonda.js) e "Como ler o sonar" (achados.js)
 let lab=null;const inventa=()=>{if(lab)return lab;const o=RELEVO.prepara({id:'figura',k:'casco',L:26,b:7,alt:6.5,h:0,x:0,z:0},77),f=(x,z)=>17.5+.9*Math.sin(z*.05+1)+.6*Math.sin(x*.11);return lab={o,f,le(x,z,q){const[u,w]=RELEVO.local(o,x,z);q[1]=Math.abs(u)<o.L*.5?RELEVO.forma(o,u,w):0;q[0]=f(x,z);return q},duro:(x,z)=>.35,peixes:[[-1.3,-22,8.5,.75,.4],[-1.6,-17.5,6,.7,.3],[-.9,-14.6,11.5,.8,.4],[1.6,16,13.6,.8,.5],[.3,2,6.6,.75,.35],[1,6.5,7.6,.7,.3]]}};
 // uma passada por cima do casco, de atravessado
 function passada(w,K,q0){const l=inventa(),v=new Uint8Array(N),e=novoC(w,N),g=e.getContext('2d'),q=[0,0];g.fillStyle=K[0];g.fillRect(0,0,w,N);for(let i=0;i<w;i++){const u=(i-w*.56)*.34,X=u*.1+.4,Z=u,a=[],f=[];for(const[x,z,p,k,t]of l.peixes)a.push([Math.hypot(x-X,z-Z),p,k,t,1]);for(const[u,w,h,k]of l.o.P)a.push([Math.hypot(w-X,u-Z),l.f(w,u)-h,k,.35]);for(let b=0;b<9;b++){const r=b?b<4?1.3:2.6:0,x=X+Math.sin(b*2.4)*r,z=Z+Math.cos(b*2.4)*r;l.le(x,z,q);f.push([r,q[0]-q[1],q[1]>.3?.95:.35])}
   coluna({N,F:26,mar:.4,chiado:.004,alvos:a,fundo:f,...q0},Math.random,v);for(let j=0;j<N;j++)if(v[j]){g.fillStyle=K[v[j]];g.fillRect(i,j,1,1)}}return e}
 const mostrador=(a,f=[[0,16,.4]])=>cola(o=>{const v=new Uint8Array(SONDA.NG);coluna({N:SONDA.NG,F:20,mar:.3,chiado:.003,fundo:f,alvos:a,me:15*GR,pul:1},Math.random,v);SONDA.giro(v,new Float32Array(SONDA.NG),o,S.son.c)});
 function figura(n){const c=S.son.c,l=inventa();if(n==1)return mostrador([[.3,5.6,.28,.12,0],[.5,8.6,.85,.6,1]]);if(n<4)return passada(PW,n==2?SONDA.PAPEL[c]:COR[c],n==2?{pul:.5}:{});
  if(n==4)return cola(o=>{const v=new Uint8Array(PW),K=SONDA.DOU[c];for(let j=0;j<N;j++){SONDA.lados(-17,(42-j)*.6,0,v,{m:l,peixes:[[-26,8,15,.8,.6],[-27.5,7,14,.7,.6],[-25,6.4,15,.8,.6],[-28,-9,15,.7,.6]]});for(let i=0;i<PW;i++)o[j*PW+i]=K[v[i]]}});
  if(n==5)return cola(o=>{const ch=[],q=[0,0];for(let i=0;i<49;i++){l.le(0,(i+.5)/49*30-22,q);ch.push(q[0]-q[1],q[1])}SONDA.vivo({alc:30,y0:0,J:21,chao:ch,peixes:[[11.6,7.2,.9,-.9,.9,1],[13.4,8.4,.7,-.8,.7,2],[15.2,6.6,1,-1,.9,3],[17.4,9.2,.7,.7,.6,4],[21,11,1.2,1,.8,5]],pontos:[],isca:[9.4,8.2],rastro:Array.from({length:16},(_,i)=>[9.4+Math.sin(i*.5)*.12,.6+i*.48]),t:2},o,c)});
  return cola(o=>{const Z=new Float32Array(SONDA.NF*SONDA.NL),q={Z,p0:0,p1:1,lado:0,pontos:[]};for(let j=0;j<SONDA.NL;j++)SONDA.fileira(-3,(j-30)*.75,0,Z.subarray(j*SONDA.NF,(j+1)*SONDA.NF),{le:(x,z,q)=>{l.le(x,z,q);q[0]+=3.5*sv(6,26,x);return q}});let a=1e9,b=0;for(const p of Z){a=Math.min(a,p);b=Math.max(b,p)}q.p0=a;q.p1=b;for(let i=0;i<9;i++)q.pontos.push([26+i*1.7+i%3,18+(i*7%5),9.4+(i*3%4)*.6]);SONDA.relevo(q,o,0,PW,c);SONDA.pontos(q,o,c)})}
 // telas pequenas para o diário mostrar como se lê, as do aparelho de agora
 function exemplos(n=nivel()){const w=84,h=63,K=n==2?SONDA.PAPEL[S.son.c]:COR[S.son.c],v=new Uint8Array(h),f=(t,q)=>{const e=novoC(w,h),g=e.getContext('2d');g.fillStyle=K[0];g.fillRect(0,0,w,h);for(let i=0;i<w;i++){coluna({N:h,F:26,mar:.3,chiado:.002,alvos:[],pul:n==2?.5:0,...q(i)},Math.random,v);for(let j=0;j<h;j++)if(v[j]){g.fillStyle=K[v[j]];g.fillRect(i,j,1,1)}}return[e,t]},lama=[[0,23.5,.35]];
  if(n==1)return[[mostrador([[.3,6,.28,.12,0]]),'risco fino e apagado: a isca descendo'],[mostrador([[.3,6,.28,.12,0],[.4,7.9,.9,.7,1]]),'risco grosso: bicho chegando perto dela'],[mostrador([],[[0,9,.95]]),'faixa larga: o fundo. Pedra acende mais e se repete']];
  const l=[f('barco andando: bicho vira arco',i=>({fundo:lama,alvos:[[Math.abs(i-42)*.1,18,.8,.5,1]]})),f('barco parado: risco comprido',()=>({fundo:lama,alvos:[[.4,18,.8,.5,1]]})),f('lama: eco fino',()=>({fundo:[[0,16,.1]]})),f('pedra ou ferro: eco grosso, que às vezes se repete',()=>({fundo:[[0,11,.97]]}))];
  if(n>3){l.push([figura(4),'lados: claro é duro, preto atrás é sombra. Sombra comprida, coisa alta']);l.push([cola(o=>{const q=new Uint8Array(N);for(let i=0;i<PW;i++){SONDA.lupa({D:18,fundo:[[0,18,.4],[1.5,18.05,.4]],alvos:[[Math.abs(i-50)*.05,17.6,.75,.3,1],[Math.abs(i-104)*.05,15.5,.7,.3,1]]},q);for(let j=0;j<N;j++)o[j*PW+i]=u32(COR[S.son.c][q[j]])}}),'lupa: o bicho colado no fundo se solta dele'])}if(n>4)l.push([figura(5),'ao vivo: o ponto claro é a isca. Mancha que chega e volta desistiu']);if(n>5)l.push([figura(6),'relevo: azul é fundo, vermelho é alto. Cada ponto solto é um bicho']);return l}
 if(typeof addEventListener!='undefined')addEventListener('keydown',e=>{if(e.key.toLowerCase()=='q'&&!e.repeat&&!G.modal&&G.st!='menu'&&!e.target.matches('textarea,input'))troca()});
 return{C,ABRE,ARCO,eco,mancha,reta,volta,ganho,coluna,FX,alvos,outros,brilho,chaoDe,camada,COR,W,N,quadro,troca,desenha,tela,alvo,foto,abre,exemplos,figura,tecla,vai,aoLado,zera,dc,GIRO,pende,get faixa(){return F()},faixaN(i){mao[0]=1;fx[0]=i;H_=[];if(x)repinta();if(cx)rotulos()},get atual(){return atual},get historia(){return H_},get rastro(){return rastro},get visto(){return visto},get tem(){return tem()},get nivel(){return nivel()},get qual(){return tt},get largo(){return largo&&tt==3&&nivel()>2?1:0},set largo(v){largo=v?1:0},get aberto(){return !!S.son.a},texto:()=>S.son.a?'Fechar o sonar':'Abrir o sonar',_:{get px(){return px},get fila(){return fila},get q8(){return q8},get Z(){return Z_},get mostrador(){return vg},get delado(){return delado},get az(){return az7}}}})();
if(typeof module!='undefined')module.exports=SONAR;
