'use strict';
// A mordida que não era peixe: uma tartaruga que ronda a isca e, se ela ficar na água, às vezes vem na linha.
// A primeira parte (TARTARUGA) é o peso vivo na ponta da linha e não usa tela; roda no node (testes/tartaruga.js). A segunda é a cena.
// Ela não é peixe: sem corrida, sem cabeçada, sem barra de cansaço. Quem a traz é a calma, e ela alivia a linha sempre que sobe para respirar.
// Nunca passa por NAMAO.pega, balde, preço, recorde, diário de peixe ou S.fuga. Quem garante é larga() em pesca.js.
const TARTARUGA=(()=>{
 const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),R2=Math.PI*2;
 // Forças em partes do limite da linha, para a escolha valer com qualquer equipamento (ajuste do jogo; não achei medida de força de tartaruga fisgada).
 // peso: o que ela segura de saída. calma: o quanto isso baixa com ela tranquila. quieta: abaixo disto ela se acalma. brava: acima disto ela luta. arrasto: água no casco. junto e vem: quanto ela ajuda depois de se acalmar
 const N={peso:.34,calma:.27,quieta:.3,brava:.34,luta:1.2,arrasto:.5,embaixo:[6,9],respira:3.2,torce:1.7,junto:.65,vem:1.4,cansa:150};
 const MIOLO=.74,ATRITO=.2;                                                             // os mesmos de briga.js
 // o que entra no lugar das funções da Briga (pesca.js, agarra)
 const LINHA={calma:.12,raiva:0,forcado:0,est:0,ci:5,em:.6,lado:1,sopros:0,rede:0,pe:99,tp:0,
  acaba(m){this.fim=m;this.T=0;return m},
  emenda(){return false},
  // no passaguá: perto, na flor d'água e tranquila. Assustada, ela desce
  passagua(){const B=this;if(B.fim||B.rede)return null;if(!B.aoAlcance())return'longe';if(B.calma<.22){B.est=0;B.ci=6;B.calma=Math.max(0,B.calma-.05);return'bravo'}B.rede=1;return'pegou'},
  aoAlcance(){return this.dh<3.3&&this.p[1]>-.8},
  step(h,i){const B=this;if(B.fim)return B.fim;const{p,v}=B,R=i.R,D=i.D,L0=B.lim0;B.t+=h;B.Rx=R[0];B.Rz=R[2];
   const dx=p[0]-R[0],dy=p[1]-R[1],dz=p[2]-R[2],d=Math.hypot(dx,dy,dz)||.01,co=lim((D[0]*dx+D[1]*dy+D[2]*dz)/d,-1,1),an=Math.acos(co),b=Math.atan2(dx,dz);B.d=d;B.ang=an;B.b=b;B.fase+=h*R2*.42;   // uma remada a cada 2,4 s
   if(B.rede){B.T=B.ent=B.raspa=0;B.sai*=1-Math.min(1,h*9);B.folga=.3;B.L=d+.3;B.cor='a';v[0]=v[1]=v[2]=0;B.dh=Math.min(4,B.longe());return null}
   // a linha, a vara, o freio e a manivela são os mesmos de qualquer briga
   const C=(B.L/B.EA+(co<0?1:Math.max(.02,1-co*co))/B.kr+.004)*B.luva,s=d-B.L;B.T=s>0?s/C*(1+.06*Math.sin(B.fase)):0;B.folga=Math.max(0,-s);
   const m2=1-MIOLO*MIOLO;B.rv=Math.sqrt((1-m2*18/B.car)/(1-m2*lim(B.L/B.car,0,1)));const Fd=B.Fd=B.freio*B.rv*Math.exp(ATRITO*an);let sai=0;if(B.T>Fd){sai=Math.min(6,(B.T-Fd)*C*30);B.L+=sai*h}B.sai+=(sai-B.sai)*Math.min(1,h*18);
   B.pat=lim(B.pat+(i.rec&&B.T>B.man*.9?h:-h*1.5),0,3);if(i.rec&&B.pat>1.2)B.torce('manivela',h*.085*B.gasta);if(!i.rec)B.coca=Math.max(0,B.coca-h*.18);
   const a0=B.L;if(i.rec){if(B.sai>.1)B.torce('freio',h*.055*N.torce*B.gasta*Math.min(1,.35+B.sai*1.5));else B.L=Math.max(.9,a0-B.rec*Math.max(0,1-B.T/B.man)*h)}B.ent+=((a0-B.L)/h-B.ent)*Math.min(1,h*14);
   const k=B.T/L0;if(B.T>B.lim*.88)B.come('limite',h*.03*B.gasta);if(B.T>B.anz)B.abre+=h*(B.T-B.anz)/L0*5.5;B.lim=L0*(1-B.desg)*(1-.6*B.coca);
   B.az=L0*.04;B.lo=L0*.05;B.hi=L0*N.quieta;B.cor=B.T<B.az?'a':B.T<=B.hi?'v':'c';
   // a cabeça dela: linha leve acalma, linha dura e manivela forçada assustam
   B.calma=lim(B.calma+h*(k<N.quieta?.075*(1-k/N.quieta)-(B.forcado>1.6||i.rec&&B.sai>.1?.09:0):-(k-N.quieta)*.34),0,1);
   B.forcado=lim(B.forcado+(i.rec&&B.est==0&&k>.2?h:-h*1.1),0,4);B.raiva=lim(B.raiva+h*(B.forcado>1.6?.14:k>N.brava&&B.sai<.12?(k-N.brava+.05)*.5:-.2),0,1);   // duas coisas a deixam brava: a manivela que não para enquanto ela desce e a linha presa que não cede
   // embaixo, subindo, respirando. É na subida e na superfície que a linha alivia
   B.dh=B.longe();const perto=B.dh<4.4&&B.calma>.24&&B.raiva<.15,top=p[1]>-.2;B.ci-=h;
   if(B.est==0&&(B.ci<0||perto)){B.est=1;B.ci=9}else if(B.est==1&&(top||B.ci<0)){B.est=2;B.ci=N.respira;B.sopros++}else if(B.est==2&&B.ci<0){if(perto){B.ci=5+3*B.rnd();B.sopros++}else{B.est=0;B.ci=(N.embaixo[0]+B.rnd()*(N.embaixo[1]-N.embaixo[0]))*(1-.35*B.calma);B.lado=-B.lado}}
   B.em+=((B.est==0?1:B.est==1?.16:.03)-B.em)*Math.min(1,h*1.3);
   const seg=B.raiva<.2?lim((B.calma-.3)/.5,0,1):0,F=L0*((N.peso-N.calma*B.calma)*B.em+N.luta*B.raiva*(.35+.65*B.em)),a=b+B.lado*(.35+.5*B.calma),m=B.kg*.9,w=Math.hypot(v[0],v[2]),cd=L0*N.arrasto*(1-N.junto*seg)*w*(1+2*w*w),pu=B.T*(1+N.vem*seg),ux=dx/d,uz=dz/d;   // seg: tranquila, ela nada para onde a linha pede, em vez de ser arrastada. Sem isso o bote solto ao vento a levaria para longe para sempre
   v[0]+=(Math.sin(a)*F-ux*pu-cd*(v[0]-(i.vx||0)))/m*h;v[2]+=(Math.cos(a)*F-uz*pu-cd*(v[2]-(i.vz||0)))/m*h;
   const fu=Math.max(.35,B.fundo-.7),y=B.est?-.07:-Math.min(fu,.9+2.6*(1-B.calma)+1.5*B.raiva);v[1]+=(lim((y-p[1])*.9,-.5,.5)-v[1])*Math.min(1,h*2.2);
   p[0]+=v[0]*h;p[1]=Math.min(-.04,p[1]+v[1]*h);p[2]+=v[2]*h;
   if(B.dh<1.6){const n=Math.hypot(dx,dz)||1,e=(1.6-B.dh)*Math.min(1,h*4);p[0]+=dx/n*e;p[2]+=dz/n*e}
   // para onde a cabeça aponta: embaixo, para longe; aliviada ou trazida, a boca vem na direção da linha
   {const q=B.est==0&&B.em>.4?b+B.lado*.85:b+Math.PI-B.lado*(perto?1:.5),g=Math.atan2(Math.sin(q-B.psi),Math.cos(q-B.psi));B.psi+=lim(g,-1,1)*h*.85}
   if(B.T>B.lim)return B.acaba(B.desg+.6*B.coca>.2?'puida':'estourou');if(B.abre>1)return B.acaba('abriu');if(B.L>B.car)return B.acaba('acabou');
   if(B.dh<B.pe-.6){B.pe=B.dh;B.tp=B.t}else if(B.dh>B.pe+3)B.pe=B.dh;   // quem a está trazendo ganha tempo
   if(B.t>N.cansa&&(B.t-B.tp>20||B.t>N.cansa+50))return B.acaba('soltou');return null}};
 return{N,LINHA}})();
if(typeof module!='undefined')module.exports=TARTARUGA;

if(typeof CENAS!='undefined'){const{chama,bicho,frente,coisa,ouve,vol,gotas,dist,agua,alto,olhar}=CENAS.kit,{rd,cl,gira}=GRANDES,PI=Math.PI,_=BICHOS._,F=_.fer,{X,Y,Z,H,P}=_.ind,{DT}=F,vivo=b=>!!b&&!b.fim&&!b.morre;
 const CAB='caretta-caretta',VER='chelonia-mydas',ID='tartaruga-no-anzol';
 // No espinhel do Brasil: 0,8 cabeçuda por mil anzóis circulares contra 1,9 no anzol J, e 6% contra 25% engoliram o anzol (conservationevidence.com, estudo 10471).
 // São números de espinhel comercial; aqui só a proporção entre os dois anzóis vale. A chance de base é ajuste do jogo
 const CHANCE=.75,CIRC=.8/1.9,ENGOLE=[.25,.06],circ=()=>S.anz===1&&!MORDIDA.METAL[S.bait]?1:0;
 // 95,5% das cabeçudas do espinhel tinham menos de 70 cm de casco (ICMBio, Sales e outros, 2008). O casco é perto de 0,78 do bicho em 3D: 0,92 dá 68 cm e 76 kg. A verde sai menor (ajuste do jogo)
 const TAMANHO={[CAB]:.92,[VER]:.84},qual=()=>S.env==0||S.env==4?VER:CAB;
 const isca=()=>PESCA.on&&['sink','nibble','bite'].includes(G.st)&&PESCA.I&&!PESCA.I.seco?PESCA.I:null;
 const CIMA=[.62,.1,0,0],RETO=[.06,0,0,0];
 // o corpo segue o que a cena manda em o.em: lugar do meio do corpo, fundura, rumo e bo (0 nadando, 1 boiando com a cabeça para fora)
 _.CENA.conduz=function*(b,o){const{E,c,e,L}=b,q=o.em,fd=[0,0,0],fe=[0,0,0];F.solta(b);F.naPose(b,3);b.preso=1;c.k=6;b.fd=fd;b.fe=fe;b.fk=9;b.forca=.02;E[X]=q.x;E[Z]=q.z;E[H]=q.h;E[Y]=-q.y;c.am=1;const boia=L*.03;
  for(;;){const k=q.bo,w=b.T*2*PI*(.26+.24*q.fo),s=Math.sin(w),a=(1-k)*(.45+.5*q.fo)+.14*k;c.px=q.x;c.pz=q.z;c.h=q.h;c.dy=-q.y+(boia+(q.firme?.05:0)+q.y)*k;c.p=q.p*(1-k)+.13*k;c.r=q.r;c.incl=.75*k;c.onda=.4+.6*k;c.kv=k>.3?q.firme?320:90:16;b.dob=k>.4?CIMA:RETO;
   fd[0]=-.15+s*.75*a;fd[1]=-Math.cos(w)*.25;fd[2]=-.25-.35*Math.cos(w)*a;for(let j=0;j<3;j++)fe[j]=fd[j];b.pt=.3*Math.cos(w)*a;if(q.so){q.so=0;b.quer=1}yield}};
 // respirou: som, anel e um bafo que se vê de longe, maior que o de verdade (ajuste do jogo)
 const respira=(o,forte=.7)=>{const q=o.em,b=o.a;if(!vivo(b))return;q.so=1;o.ur=o.t;const fx=Math.sin(q.h)*b.L*.5,fz=Math.cos(q.h)*b.L*.5,y=Math.max(b.E[Y],FP.height(b.E[X]-OFF.x,b.E[Z]-OFF.z))+.12;if(o.m!='rede'&&o.m!='descansa'&&dist(b.E[X],b.E[Z])>5)for(let i=0;i<5;i++)NEVOA.sopra(b.E[X]+fx,y,b.E[Z]+fz,{vx:fx*.5+rd(-.12,.12),vz:fz*.5+rd(-.12,.12),vy:.7+i*.3,r:.06+i*.01,dr:.17,d:.8+i*.12,a:.6*forte/.7,ar:.5});SIN.anel(b.E[X]+Math.sin(q.h)*.4,b.E[Z]+Math.cos(q.h)*.4,.9,1.8,.8);ouve(b.E[X],b.E[Z],d=>SND.sopro(1.5,vol(d,9)*alto(forte)));gotas(b.E[X]+Math.sin(q.h)*.42,b.E[Z]+Math.cos(q.h)*.42,5,.7)};
 // nada até um ponto: vira devagar, dá a volta no casco e não encosta na terra
 function nada(q,dt,x,z,v,y){const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);let a=d>.25?Math.atan2(dx,dz):q.h;const fx=q.x+Math.sin(q.h)*1.3,fz=q.z+Math.cos(q.h)*1.3;const K=BICHOS.doCasco,k0=K(q.x,q.z);let n=null;if(k0<4){n=Math.atan2(K(q.x+.2,q.z)-K(q.x-.2,q.z),K(q.x,q.z+.2)-K(q.x,q.z-.2));if(k0<1||K(fx,fz)<1.2)a=n+cl(gira(a-n),-.9,.9)}   // perto do casco, só rumo que abre dele
  if((q.te-=dt)<0){q.te=.4;const X3=q.x+Math.sin(q.h)*4-OFF.x,Z3=q.z+Math.cos(q.h)*4-OFF.z;q.seco=!agua(X3,Z3,.9)}if(q.seco)a=q.h+1.2;let g=gira(a-q.h);if(n!=null&&Math.abs(g)>1.6&&g*gira(n-q.h)<0)g=-g;   // meia-volta sempre pelo lado do mar, senão ela fica presa no costado
  q.wh+=(cl(g*1.3,-.8,.8)-q.wh)*Math.min(1,dt*2.2);q.h+=q.wh*dt;q.v+=((d>.3?v:v*d/.3)-q.v)*Math.min(1,dt*.9);const nx=q.x+Math.sin(q.h)*q.v*dt,nz=q.z+Math.cos(q.h)*q.v*dt;if(K(nx,nz)>.55||K(nx,nz)>K(q.x,q.z)){q.x=nx;q.z=nz}
  const vy=cl((y-q.y)*.8,-q.vd,q.vd);q.y+=vy*dt;q.p+=(-vy*.7-q.p)*Math.min(1,dt*2);q.fo=cl(q.v/.8,.15,1);q.r=-q.wh*.35}
 // o barco balança e gira: parada ao lado, ela é empurrada para fora em vez de entrar no casco
 const afasta=(q,m,dt)=>{const K=BICHOS.doCasco,j=K(q.x,q.z),e=m-j;if(e<=0)return;const n=j>.05?Math.atan2(K(q.x+.2,q.z)-K(q.x-.2,q.z),K(q.x,q.z+.2)-K(q.x,q.z-.2)):Math.atan2(q.x-OFF.x,q.z-OFF.z),k=e*Math.min(1,dt*5);q.x+=Math.sin(n)*k;q.z+=Math.cos(n)*k};
 const boia=(q,dt,k)=>{q.bo+=(k-q.bo)*Math.min(1,dt*1.5)};
 // o casco na flor d'água deixa um risco: é por ele que se segue a tartaruga de longe
 const risca=(o,dt)=>{const q=o.em;if((o.ri=(o.ri||0)-dt)>0||q.v<.2)return;o.ri=.55;SIN.anel(q.x-Math.sin(q.h)*.3,q.z-Math.cos(q.h)*.3,.75,1.9,.55)};
 // rumo de saída com água até 28 m
 function foge(o){const q=o.em,a0=Math.atan2(q.x-OFF.x,q.z-OFF.z);let a=a0;for(const k of[.25,-.25,.7,-.7,1.2,-1.2,1.8,-1.8]){if([8,16,28].every(d=>agua(q.x-OFF.x+Math.sin(a0+k)*d,q.z-OFF.z+Math.cos(a0+k)*d,1.2))){a=a0+k;break}}q.ax=q.x+Math.sin(a)*70;q.az=q.z+Math.cos(a)*70}
 // primeiro ponto naquele rumo fora do casco e que se enxerga de onde a pessoa está
 function beira(az,m,ve){const s=Math.sin(az),c=Math.cos(az);for(let d=.6;d<34;d+=.2){const x=OFF.x+s*d,z=OFF.z+c*d;if(BICHOS.doCasco(x,z)<m)continue;if(ve&&d<26){const w=FP.dentro([s*d,-.12,c*d]);if(w&&w[1]<.05)continue}return[x,z]}return[OFF.x+s*8,OFF.z+c*8]}
 // no passaguá ela vem pelo costado até o lado de quem pesca, um pouco à frente. No navio fica mais aberta, com cabo comprido: até onde se enxerga por cima da borda. Devolve o lugar a partir do barco e o rumo para fora
 function costado(o){const s=Math.sin(NAV.h),c=Math.cos(NAV.h),e=BORDO.olho(B3[S.boat]),z=e[2]+(FB().porte?.5:.75)*Math.cos(FB().vira);o.sg=o.sg||(o.rx*c-o.rz*s<0?-1:1);let d;for(let l=.2;l<13;l+=.1){const x=o.sg*l,X=x*c+z*s,Z=z*c-x*s;if((d=BICHOS.doCasco(X+OFF.x,Z+OFF.z))>(FB().porte>3?3.2:.78)&&(FB().porte<4||d>7.4||!FP.tapa([X-o.sg*c*2.6,0,Z+o.sg*s*2.6])))return[X,Z,NAV.h+o.sg*PI/2]}return[o.rx,o.rz,NAV.h+o.sg*PI/2]}
 const perto=(o,m)=>{if(!o.w||o.t>o.tw){o.tw=o.t+1.5;o.w=beira(o.az,m,1)}return o.w};
 // ao lado do barco, no rumo em que o casco é curto: atrás da proa ela ficaria tapada
 const ladeia=(o,m)=>{if(!o.w||o.t>o.tw){o.tw=o.t+1.5;const f=k=>beira(o.az+k,m,1),d=w=>dist(w[0],w[1]);if(o.ka==null){let n=1e9;for(const k of[0,.35,-.35,.55,-.55,.75,-.75]){const v=d(f(k))+Math.abs(k);if(v<n){n=v;o.ka=k}}}o.w=f(o.ka)}return o.w};
 const vai=(o,m)=>{o.m=m;o.tm=0;o.w=null};
 function embora(o,como){if(o.m=='vai')return;o.em.firme=0;o.como=o.como||como;o.em.vd=.45;foge(o);vai(o,'vai');o.nv=0;pula(o,2)}
 // o barco vem andando em cima dela: mergulha antes do casco chegar e segue por baixo
 const foge2=o=>{o.em.vd=1.1;embora(o,'passou');o.nv=2;o.ur=o.t-9;SIN.redemoinho(o.em.x,o.em.z,.5,1)},
  // quanto o casco se aproxima dela, em m/s: o mesmo ponto medido contra o casco de antes e o de agora
  atropela=(o,q,dt)=>{const K=BICHOS.doCasco,g=o.ga;if(g&&dt>0)o.ap=(o.ap||0)+((g[2]-K(g[0],g[1]))/dt-(o.ap||0))*Math.min(1,dt*3);const k=K(q.x,q.z);o.ga=[q.x,q.z,k];return o.ap>.5&&k<1.6+o.ap*2.8};
 const pula=(o,n)=>{if(o.i<n)CENAS.diretor.pula(o.e,n)};

 // ---------- O que a linha faz com ela ----------
 // quem vem na linha para pesca.js. sp só empresta um nome interno que existe; nada dele aparece
 const fisgada=o=>({sp:'mero',kg:o.a.kg||70,comp:o.a.L,pos:[o.em.x-OFF.x+Math.sin(o.em.h)*o.a.L*.44,-cl(o.em.y,.4,9),o.em.z-OFF.z+Math.cos(o.em.h)*o.a.L*.44],linha:TARTARUGA.LINHA,
  botao:B=>B.rede?o.tirou?null:'anzol':B.aoAlcance()?'passagua':B.visto?'corta':null,
  usa(B){if(B.rede){if(!o.tirou)o.tirou=.01}else if(B.aoAlcance())PESCA.passagua();else if(B.visto)B.acaba('corte');else BORDO.troca()},
  fim(m){solta(o,m)}});
 // acabou, bem ou mal. p já saiu de PESCA; a cena guardou o lugar dela
 function solta(o,m){o.B=null;if(o.m!='linha'&&o.m!='rede')return;o.segura=0;const q=o.em;q.r=0;guarda(o,m);
  if(m=='livre'){o.como='livre';vai(o,'descansa');VIDA.ganha(o.funda?9:11);ECON.ajuda(20)}
  else{if(m=='corte'){VIDA.ganha(4);o.leva=1}embora(o,m);if(o.leva)q.vd=.9}if(m=='livre')pula(o,3)}
 function guarda(o,m){if(m=='parou')return;const q=o.em;S.tart={e:S.env,x:Math.round(q.x),z:Math.round(q.z),h:Math.round(CLIMA.agora*10)/10};if(S.saida)S.saida.tart=1}   // a marca na saída de agora some quando começa outra
 const igual=()=>S.tart&&S.tart.e==S.env?S.tart:null;
 // marca clara no casco: a mesma tartaruga em cada lugar (ajuste do jogo)
 function marca(o){const b=o.a,k=o.mk;if(!k||!vivo(b))return;const w=b.lugar(.44,.07*b.L*(S.env%2?1:-1),b.e.f(.44,2)*b.L*.985);k.x=w[0];k.y=w[1];k.z=w[2];k.g=b.E[H];k.pe=-b.E[P];k.e=.8}

 // da traineira e do navio a borda tapa a água de perto, e olhando para a proa tapa até longe. Lá ela só aparece se dá para ver onde a isca está (sem isca, se dá para ver algum lugar): senão a mordida viria sem aviso nenhum
 const seve=(x,z)=>!FP.tapa([x,0,z]);
 const ve=()=>{if(FB().porte<3)return true;const I=PESCA.I;if(I&&!I.seco)return seve(I.x,I.z);for(let k=-4;k<5;k++){const a=olhar()+k*.35;if(seve(Math.sin(a)*17,Math.cos(a)*17))return true}return false};
 // o lugar do sinal: de 10 a 20 m do barco, de 4 a 9 m da isca se houver, com água em volta e à vista de quem está a bordo
 function acha(o,I){for(let i=0;i<240;i++){const q=i/240;let x,z;if(I){const a=rd(2*PI),d=rd(4,9);x=I.x+Math.sin(a)*d;z=I.z+Math.cos(a)*d}else{const a=olhar()+rd(-1,1)*(.4+1.2*q),d=rd(10,13+9*q);x=Math.sin(a)*d;z=Math.cos(a)*d}
   const D=Math.hypot(x,z);if(D<9.5||D>(q<.4?FB().porte>3?19:13:22)||BICHOS.doCasco(x+OFF.x,z+OFF.z)<5||q<.85&&!seve(x,z)||!agua(x,z,1.6)||I&&Math.abs(gira(Math.atan2(x,z)-Math.atan2(I.x,I.z)))>.75)continue;o.x=x+OFF.x;o.z=z+OFF.z;o.az=Math.atan2(x,z);return true}return false}
 // tartaruga demais viraria castigo por pescar. Em muito lugar ela é a única desta lista, e aí o peso h não segura nada: por isso há horas em que ela anda por ali e horas em que não, sorteadas de 40 em 40 horas do mundo (9 minutos de jogo).
 // Depois de uma na linha, por 330 horas (75 minutos): no mesmo ponto pode voltar; quem mudou de ponto quase não a vê (ajustes do jogo)
 const recente=()=>{const t=igual();return t&&typeof CLIMA!='undefined'&&CLIMA.agora-t.h<330?dist(t.x,t.z)<130?1:2:0},
  anda=()=>{if(typeof CLIMA=='undefined'||!CLIMA.e)return true;const u=Math.sin(Math.floor(CLIMA.agora/40)*127.1+S.env*311.7+(CLIMA.e.s||0)%997)*43758.5;return u-Math.floor(u)<[.25,.4,.08][recente()]};
 GRANDES.nova({id:ID,n:'A mordida que não era peixe',tam:'m',s:[15,34,64,34,22],onde:[5,7,10,14,17,0,4],hora:10,barco:2,h:3,arte:'b '+CAB,quando:c=>c.mar<2.2&&anda()&&c.vento<11&&c.prof>(c.env?2.6:1.6)&&ve(),
  pesca:{k:[1,1,.7,.7,1]}},{
  ini(o){o.id2=qual();chama(o,o.id2);o.como='';o.tem=o.puxa=o.sumiu=0;o.m='sobe';o.tm=0;const t=igual();
   // em outra saída, a que já esteve na linha pode só subir ao lado do barco e respirar
   o.velha=!!(t&&!(S.saida&&S.saida.tart)&&rd()<.55)},
  // quanto a isca morde perto dela: os peixes miúdos somem
  isca(o,x,z){return!o.velha&&o.i<3&&o.em&&Math.hypot(x-o.em.x,z-o.em.z)<9?.12:1},
  f:[o=>{const I=isca();let ok;
    ok=acha(o,o.velha?null:I);
    if(!ok&&!frente(o,10,12.5,.4,1.6,2))return;
    for(let i=0;i<30&&BICHOS.doCasco(o.x,o.z)<6;i++){o.x+=Math.sin(o.az)*.6;o.z+=Math.cos(o.az)*.6}   // barco comprido: 10 m do meio dele ainda é o convés
    o.em={x:o.x,z:o.z,h:o.az+PI*.75,y:2.1,p:.1,r:0,bo:0,so:0,fo:.4,v:.3,wh:0,te:0,vd:.34,seco:false,ax:0,az:0};
    o.a=bicho(o,o.id2,{x:o.x,z:o.z,rumo:o.em.h,fundo:2.1,escala:TAMANHO[o.id2]});if(!o.a){o.nao=1;return}o.a.faz('conduz',{em:o.em});
    o.mk=coisa(o,'cracas',o.x,o.z,{y:-3,e:.01,vx:0,vz:0,vg:0,mole:1})},
   o=>{if(o.m=='sobe')vai(o,o.velha?'lado':'ronda')},
   // a hora da mordida: só se a isca ficou na água perto dela
   o=>{if(o.m!='ronda')return;const I=isca(),q=o.em;if(I&&o.tem>7&&Math.hypot(I.x+OFF.x-q.x,I.z+OFF.z-q.z)<7.5){o.quer=rd()<CHANCE*(circ()?CIRC:1);vai(o,'cheira')}else if(!I&&o.tem<1)vai(o,'passa');else embora(o,'passou')},
   o=>{if(o.m!='rede'&&o.m!='descansa')embora(o,'passou')},
   null],
  p(o,dt){const q=o.em,b=o.a;if(!q||!vivo(b))return;o.tm+=dt;const I=isca(),ix=I?I.x+OFF.x:o.x,iz=I?I.z+OFF.z:o.z,di=Math.hypot(ix-q.x,iz-q.z);marca(o);
   // o barco mudou de lugar de uma vez (rebocado, no escuro da tela): ela ficou para trás
   if(o.ox!=null&&Math.hypot(OFF.x-o.ox,OFF.z-o.oz)>3&&!o.B){const a=Math.atan2(q.x-OFF.x,q.z-OFF.z);q.x=OFF.x+Math.sin(a)*45;q.z=OFF.z+Math.cos(a)*45;q.y=3;o.ga=null;embora(o,'passou');o.nv=2;o.ur=o.t-9}o.ox=OFF.x;o.oz=OFF.z;
   if(/sobe|ronda|passa|lado/.test(o.m)){if(atropela(o,q,dt)&&o.t>1)foge2(o);else afasta(q,.95,dt)}
   if(o.m=='sobe'){// o sinal: a cabeça fora da água, um sopro forte e o olhar na isca
    if(o.tm<1)return;q.y+=cl(.02-q.y,-.6,.6)*dt*1.1;boia(q,dt,q.y<.7?1:0);if(q.y<.55&&!o.n0){o.n0=1;respira(o,.85);SIN.bolhas(q.x,q.z,.5,1)}if(o.n0==1&&o.t-o.ur>6.5){o.n0=2;respira(o,.7)}
    const a=o.velha?Math.atan2(OFF.x-q.x,OFF.z-q.z):Math.atan2(ix-q.x,iz-q.z);q.h+=cl(gira(a-q.h),-1,1)*Math.min(1,dt*.55);q.fo=.2;q.v=0}
   // recolheu a isca com ela por perto: perde o interesse e segue
   if(o.m=='ronda'||o.m=='cheira'){if(I)o.tem+=dt;o.puxa=I&&G.held&&G.st=='sink'?o.puxa+dt:Math.max(0,o.puxa-dt*.6);o.sumiu=!I&&G.st=='idle'?o.sumiu+dt:0;if(PESCA.B||dist(q.x,q.z)>60)embora(o,'passou');else if(o.tem>1.5&&(o.puxa>1.7||o.sumiu>.8)){embora(o,'evitou');VIDA.ganha(3)}}
   if(o.m=='ronda'){if(!I&&o.tm>9&&o.tem<1){const w=perto(o,5.5);o.x+=(w[0]-o.x)*dt*.2;o.z+=(w[1]-o.z)*dt*.2}   // sem isca na água ela só passa perto
    // roda junto da isca, do lado de cá (nos barcos altos em volta dela mesma, que de perto a borda tapa), com o casco riscando a superfície, e levanta a cabeça a cada volta para respirar
    const D=Math.hypot(ix-OFF.x,iz-OFF.z)||1,s=I&&FB().porte<3?1-Math.min(2.6,D*.17)/D:1,cx=OFF.x+(ix-OFF.x)*s,cz=OFF.z+(iz-OFF.z)*s,r=I?2.7-.8*o.u:2.4,a=Math.atan2(q.x-cx,q.z-cz)+.75*(o.gi=o.gi||(gira(q.h-Math.atan2(q.x-cx,q.z-cz))<0?-1:1)),so=o.t-o.ur>9.5&&di<r+4.5;boia(q,dt,so||o.t-o.ur<2.6?1:.75);nada(q,dt,cx+Math.sin(a)*r,cz+Math.cos(a)*r,o.t-o.ur<2.2||so?.16:di>r+4?.8:.5,.12);risca(o,dt);if(so&&q.bo>.9)respira(o,.6)}
   else if(o.m=='passa'){o.segura=0;const w=perto(o,4.5);nada(q,dt,w[0],w[1],.45,.12);risca(o,dt);const so=o.t-o.ur>10;boia(q,dt,so||o.t-o.ur<2.4?1:.75);if(so&&q.bo>.9)respira(o,.65);if(o.tm>30)embora(o,'passou')}
   else if(o.m=='cheira'){// chega na isca. Ou morde, ou olha de perto e vai embora
    o.segura=1;boia(q,dt,0);const y=I?Math.min(I.dp,11):.6;q.vd=.85;
    // o barco solto arrasta a isca: ela nada junto, senão nunca chega
    const vi=o.vi||(o.vi=[0,0,ix,iz]);if(dt>0){const e=Math.min(1,dt*1.5),f=[(ix-vi[2])/dt,(iz-vi[3])/dt];if(Math.hypot(f[0],f[1])<4)for(const j of[0,1])vi[j]+=(cl(f[j],-1.2,1.2)-vi[j])*e;vi[2]=ix;vi[3]=iz}
    {const tx=ix-Math.sin(q.h)*b.L*.44,tz=iz-Math.cos(q.h)*b.L*.44,e=Math.min(1,dt*.9);if(di>(BICHOS.doCasco(ix,iz)<2.5?3.6:1.7))nada(q,dt,ix+vi[0]*1.5,iz+vi[1]*1.5,.6+Math.hypot(vi[0],vi[1]),Math.max(.45,y));else{   // isca rente ao casco: vai direto, sem o desvio
      afasta(q,.6,dt);q.v*=1-e;q.wh*=1-e;q.x+=(tx-q.x)*e+vi[0]*dt;q.z+=(tz-q.z)*e+vi[1]*dt;if(di>.2)q.h+=cl(gira(Math.atan2(ix-q.x,iz-q.z)-q.h),-1,1)*e;q.y+=cl((Math.max(.45,y)-q.y)*.8,-q.vd,q.vd)*dt;q.p+=(-q.p)*e;q.fo=.25}}const bo=Math.hypot(ix-q.x-Math.sin(q.h)*b.L*.44,iz-q.z-Math.cos(q.h)*b.L*.44),junto=(bo<.55||bo<4.5&&BICHOS.doCasco(ix,iz)<.7)&&Math.abs(q.y-Math.max(.45,y))<.7;
    // a corrente às vezes leva a isca para baixo do casco: ela a pega pela beirada, sem entrar ali
    if(o.tm>26||!o.quer&&(junto&&(o.ch=(o.ch||0)+dt)>1.6)){o.segura=0;embora(o,'passou')}
    else if(o.quer&&junto&&I&&G.st!='bite'){// a linha só fica pesada: nem beliscão, nem tranco
     o.mo=(o.mo||0)+dt;const f=cl(o.mo/2,0,1);I.tq=Math.max(I.tq||0,f*7);if(o.mo>.25&&!o.pu){o.pu=1;SIN.anel(ix,iz,.7,1.6,.6)}
     if(o.mo>2.1){const B=PESCA.agarra(fisgada(o));if(B){o.B=B;o.funda=rd()<ENGOLE[circ()];B.lado=rd()<.5?1:-1;B.psi=q.h;vai(o,'linha');o.so=0}else{o.segura=0;embora(o,'passou')}}}
    else if(o.mo)o.mo=Math.max(0,o.mo-dt)}
   else if(o.m=='linha'){const B=o.B;if(!B||PESCA.B!==B){solta(o,'parou');return}o.segura=1;const p=B.p;q.h=B.psi;q.x=p[0]+OFF.x-Math.sin(q.h)*b.L*.44;q.z=p[2]+OFF.z-Math.cos(q.h)*b.L*.44;{const e=.5-BICHOS.doCasco(q.x,q.z);if(e>0){const n=Math.hypot(q.x-OFF.x,q.z-OFF.z)||1,k=e*Math.min(1,dt*6),x=(q.x-OFF.x)/n*k,z=(q.z-OFF.z)/n*k;p[0]+=x;p[2]+=z;q.x+=x;q.z+=z}}q.y=Math.max(.2,-p[1]);boia(q,dt,B.est&&p[1]>-.5?1:0);q.p+=(-B.v[1]*.9-q.p)*Math.min(1,dt*2);q.fo=cl(.25+B.em*.45+B.raiva,0,1.3);q.r=0;
    if(B.sopros>o.so&&q.bo>.6){o.so=B.sopros;respira(o,.8)}
    if(B.rede){vai(o,'rede');o.rx=q.x-OFF.x;o.rz=q.z-OFF.z;q.firme=1;o.pu2=coisa(o,FB().porte>3?'pucac':'puca',q.x,q.z,{y:-1,e:1,vx:0,vz:0,vg:0,mole:1});pula(o,3)}}
   else if(o.m=='rede'){// encostada no casco, na flor d'água, com a cabeça de fora. Nunca pendurada pela linha (NOAA)
    const B=o.B;if(!B||PESCA.B!==B){solta(o,'parou');return}o.segura=1;const w=costado(o),k=Math.min(1,dt*1.3),az=w[2],kd=Math.min(k,1.7*dt/(Math.hypot(w[0]-o.rx,w[1]-o.rz)||1));o.rx+=(w[0]-o.rx)*kd;o.rz+=(w[1]-o.rz)*kd;q.x=o.rx+OFF.x;q.z=o.rz+OFF.z;afasta(q,FB().porte>3?1.4:.72,dt*3);o.rx=q.x-OFF.x;o.rz=q.z-OFF.z;boia(q,dt,1);q.y=.2;q.fo=.12;q.r=0;
    const h=az+PI/2*(o.la=o.la||(gira(q.h-az)<0?-1:1));q.h+=cl(gira(h-q.h),-1,1)*k;B.p[0]=q.x-OFF.x+Math.sin(q.h)*b.L*.44;B.p[1]=-.06;B.p[2]=q.z-OFF.z+Math.cos(q.h)*b.L*.44;B.psi=q.h;if(o.t-o.ur>5)respira(o,.6);
    const c=o.pu2;c.x=q.x;c.z=q.z;c.g=az;c.y=FP.height(q.x-OFF.x,q.z-OFF.z)+.05-.5*Math.max(0,1-o.tm*2);
    if(!o.tirou&&o.tm>15)o.tirou=.01;if(o.tirou){o.tirou+=dt;if(!o.n1){o.n1=1;SND.creak()}
     // o anzol sai do canto da boca. Engolido, fica: a linha é cortada curta e ela vai assim mesmo (NOAA)
     if(o.funda&&o.tirou>1.4&&!o.n2){o.n2=1;SND.creak()}if(o.tirou>(o.funda?3:1.5)){if(o.funda)SND.snap();B.acaba('livre')}}}
   else if(o.m=='descansa'){// o aro desce e ela ainda fica um pouco ali
    boia(q,dt,1);afasta(q,.75,dt);q.v=0;q.fo=.1;const c=o.pu2;if(c){c.x=q.x;c.z=q.z;c.y-=dt*(o.tm>.5?.55:0);if(o.tm>3){c.vai=2;o.pu2=null}}if(o.tm>2.2&&o.n3!=1){o.n3=1;respira(o,.7)}if(o.tm>5)embora(o,'livre')}
   else if(o.m=='lado'){// a conhecida: vem até perto, fica boiando ao lado, respira e olha
    const w=ladeia(o,FB().porte>2?3:2),d=Math.hypot(w[0]-q.x,w[1]-q.z);if(d<1.2)o.ch=1;const so=o.t-o.ur>(o.ch?6:10);if(o.ch){q.x+=(w[0]-q.x)*dt*.4;q.z+=(w[1]-q.z)*dt*.4;q.h+=cl(gira(Math.atan2(OFF.x-q.x,OFF.z-q.z)+.9-q.h),-1,1)*dt*.5;q.v=0;q.fo=.15;q.y=.2;boia(q,dt,1);afasta(q,1.1,dt)}else{nada(q,dt,w[0],w[1],.7,.12);risca(o,dt);boia(q,dt,so||o.t-o.ur<2.4?1:.75)}if(so&&q.bo>.9)respira(o,.7);if(o.tm>70)embora(o,'velha')}
   else if(o.m=='vai'){if(o.i==2&&o.conta&&!o.segura)pula(o,3);const so=o.leva&&!o.nv?o.tm>1:o.tm>7&&o.nv<2&&o.t-o.ur>8;boia(q,dt,so||o.t-o.ur<2&&o.nv?1:o.nv>1?0:.75);nada(q,dt,q.ax,q.az,so?.4:.8,o.nv>1&&o.t-o.ur>4?4:.12);if(o.nv<2)risca(o,dt);if(q.y<2.6)afasta(q,.6,dt);if(so&&q.bo>.9){o.nv++;respira(o,.6)}
    if(o.pu2){o.pu2.vai=2;o.pu2=null}
    if(o.leva&&!o.fi)o.fi=coisa(o,'fio',q.x,q.z,{y:-.02,e:1,vx:0,vz:0,vg:0,mole:1})}
   if(o.fi){const c=o.fi,s=.42;c.x=q.x+Math.sin(q.h)*s;c.z=q.z+Math.cos(q.h)*s;c.g=q.h;c.y=FP.height(c.x-OFF.x,c.z-OFF.z)+.03-Math.max(0,q.y-.5)}},
  fim(o){if(o.B&&PESCA.B===o.B){const B=o.B;o.m='fim';B.acaba('soltou')}for(const k of['mk','pu2','fi'])if(o[k])o[k].vai=2;
   // a agenda não repete a última cena. Onde só existe esta, ela nunca mais voltaria
   const A=S.gra;if(A&&A.u==ID){const c=CENAS.contexto();if(!GRANDES.LISTA.some(e=>e.id!=ID&&!e.linha&&GRANDES.pode(e.id,c)))A.u=''}}});
 // com a isca na água e sem peixe ela entra um pouco mais no sorteio; com ela já conhecida dali, o lugar conta outra vez
 Object.defineProperty(GRANDES.POR[ID],'h',{enumerable:true,get(){return(PESCA.on&&PESCA.I&&G.st=='sink'?2.2:3)*[1,.6,1.8][recente()]}});
 Object.assign(TARTARUGA,{ID,CHANCE,CIRC,ENGOLE,anda})}
