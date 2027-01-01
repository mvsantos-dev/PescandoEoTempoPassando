// Cenas (CENAS): mostra no mar os 48 acontecimentos que o diretor (eventos.js) escolhe e as visitas dos 42 gigantes (bichos.js).
// Aqui não se decide quando: só o que se vê, se ouve e se sente. Nunca há texto, corte de imagem nem câmera tomada: o jogador percebe ou não.
// Cada cena tem cinco fases (sinal, aproximação, auge, consequência, calma). f[i] roda ao entrar na fase; p roda a cada passo da física.
//
// CENAS.passo(dt) física  quadro(dt) aparência  aves() aves pequenas para o desenho de cima  pega() letras para o celular (tato.js)
// O que os outros arquivos perguntam: CENAS.vento (rajada), corrente (multiplica), fora (ondulação de tempestade), fome() e peixe(sp) (pesca), isca(x,z), alvos() e usa(a) (tecla E)
// ?evento=jubarte-salta&d=12&regiao=mar&auge   começa direto na cena, a queda a 12 m do barco (até 17, conforme o barco deriva), já perto do auge. &hora=22 e &semente=3 também valem
const CENAS=(()=>{
 const PI=Math.PI,SOM=340,mi=(a,b,t)=>a+(b-a)*t,sv=CLIMA.sv,FALTA={};
 // metros de água de costume em cada lugar, para o diretor. Na baía de verdade vale o mapa
 const PROF={0:9,1:4,2:14,3:8,4:26,5:400,6:4000,7:30,8:22,9:420,10:240,11:28,12:190,13:450,14:300,15:200,16:900,17:40};
 let D=null,V=[],sons=[],letras=[],chave='',acc=0,quieto=.6,resto=[],passaros=[],pedido=null,pede={},espera=0,cx={env:0},visita=null,vT=150+Math.random()*170,visto=new Map(),remada=0,manchaDe=null;
 const vento={a:0,az:null,k:0},fora={h:1,t:12,d:0,k:0};let corre=1;

 // ---------- Ferramentas das cenas ----------
 const olhar=()=>FP.look.y+FP.st.yaw,dist=(x,z)=>Math.hypot(x-OFF.x,z-OFF.z),rumo=(x,z)=>Math.atan2(x-OFF.x,z-OFF.z);
 const agua=(x,z,f)=>MARGEM.livre(x,z,f)&&(!MARGEM.on||BAIA.dist(x+OFF.x,z+OFF.z)>2);
 const treme=k=>{if(letras.length<4)letras.push(k)},alto=()=>S.susto===0?.55:1;
 const vol=(d,m=20)=>clamp(m/(m+d),0,1);
 // o som chega depois da luz: 340 m por segundo
 const ouve=(x,z,f)=>{const d=dist(x,z);sons.push({t:d/SOM,f:()=>SND.em(x,z,()=>f(d))})},depois=(t,f)=>sons.push({t,f});
 const gotas=(x,z,n,v=2,w)=>{const X=x-OFF.x,Z=z-OFF.z,y=FP.height(X,Z)+.05;for(let i=0;i<n;i++)FP.pinga([X+rnd(-.2,.2),y,Z+rnd(-.2,.2)],[rnd(-.45,.45)*v,rnd(.5,1.2)*v,rnd(-.45,.45)*v],rnd(.4,.8)*Math.sqrt(v),w)};
 // um lugar na água à frente de quem olha, entre a e b metros, com f metros de fundo. raio: tudo em volta também precisa ser água. Se não couber, abre o leque
 function frente(o,a,b,esp=.65,f=1.5,raio=0){if(S.bl&&(o.v&&GRANDE.test(o.id)||o.gr)){a=Math.max(a,48);b=Math.max(b,90);o.dist=o.dist?Math.max(48,o.dist):0}for(let i=0;i<90;i++){const e=esp+Math.max(0,i-22)*.05,az=olhar()+rnd(-e,e),d=o.dist?o.dist*(1+i*.012):rnd(a,b)*(i>60?.7:1),x=Math.sin(az)*d,z=Math.cos(az)*d;
   if(!agua(x,z,f)||raio&&![0,1,2,3,4,5].every(q=>agua(x+Math.sin(q*1.05)*raio,z+Math.cos(q*1.05)*raio,f))||MARGEM.on&&![.3,.55,.8].every(k=>agua(x*k,z*k,.4)))continue;o.x=x+OFF.x;o.z=z+OFF.z;o.az=az;o.d=d;return true}o.nao=1;return false}
 // da origem do barco até a borda do casco, no rumo az (m)
 const borda=az=>{let d=0;const s=Math.sin(az),c=Math.cos(az);while(d<30&&BICHOS.doCasco(OFF.x+s*d,OFF.z+c*d)<=0)d+=.5;return d};
 // a que distância o mar aparece por cima da amurada, no rumo az, para o que tem alto metros de altura (99: a borda tapa tudo)
 const aVista=(az,alto)=>{const s=Math.sin(az),c=Math.cos(az);for(let d=borda(az);d<62;d+=1)if(!FP.tapa([s*d,alto,c*d]))return d;return 99};
 // n: de quantos lugares bons escolher o mais perto dos olhos (pelo lado do barco se chega mais perto que pela proa), sem fugir do lado para onde se olha.
 // como frente, mas a e b contam a partir do casco, e o lugar precisa aparecer para quem está na borda: a própria amurada não pode tapar o que tem alto metros de altura
 function perto(o,a,b,esp=.5,f=1.5,raio=0,alto=0,n=1){let m=null;if(o.dist||S.bl&&o.gr)return frente(o,a,b,esp,f,raio);
  for(let i=0;i<45;i++){const e=esp+(m?0:Math.max(0,i-12)*.045),v=rnd(-e,e),az=olhar()+v,s=Math.sin(az),c=Math.cos(az),d=borda(az)+rnd(a,b),x=s*d,z=c*d,q=d+Math.abs(v)*2.4;if(!agua(x,z,f)||raio&&![0,1,2,3,4,5].every(q=>agua(x+Math.sin(q*1.05)*raio,z+Math.cos(q*1.05)*raio,f))||FP.tapa([x,alto,z])||MARGEM.on&&![.3,.55,.8].every(k=>agua(x*k,z*k,.4)))continue;if(!m||q<m[4])m=[x,z,az,d,q];if(!--n)break}
  // do meio do convés do navio a borda esconde tudo o que está perto: ali vale o primeiro ponto do mar que se vê, quase sempre para o lado
  if(!m)for(let i=0;i<60;i++){const v=rnd(-1.7,1.7),az=olhar()+v,s=Math.sin(az),c=Math.cos(az),d=Math.max(borda(az)+a,aVista(az,0)+rnd(2,5)+raio*.7),x=s*d,z=c*d,q=d+Math.abs(v)*9;if(d>62||m&&q>=m[4]||!agua(x,z,f)||raio&&![0,1,2,3,4,5].every(q=>agua(x+Math.sin(q*1.05)*raio,z+Math.cos(q*1.05)*raio,f))||MARGEM.on&&![.3,.55,.8].every(k=>agua(x*k,z*k,.4)))continue;m=[x,z,az,d,q]}
  if(m){o.x=m[0]+OFF.x;o.z=m[1]+OFF.z;o.az=m[2];o.d=m[3];return true}
  return frente(o,a+5,b+10,esp,f,raio)}
 // de vez em quando confere quais marcas ainda existem: com a lista cheia, a mais antiga sai (SIN.poe)
 const vivas=o=>(o.vi=(o.vi||0)+1)%30?null:new Set(SIN.lista);
 // o rumo mais parecido com h em que o bicho b anda 12 m sem chegar perto do casco
 const livra=(b,h)=>{for(const k of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.3,-2.3,PI]){const s=Math.sin(h+k),c=Math.cos(h+k);if([2,4,6.5,9,12].every(d=>BICHOS.doCasco(b.E[0]+s*d,b.E[2]+c*d)>3))return h+k}return rumo(b.E[0],b.E[2])};
 // a cada passo: quem vai a caminho do casco, a menos de 3 m, vira antes, mesmo no meio de um sopro
 const foge=l=>{for(const b of l){if(b.ar||!b.c||b.fim)continue;const h=b.E[3];if(BICHOS.doCasco(b.E[0]+Math.sin(h)*3.4,b.E[2]+Math.cos(h)*3.4)<3||BICHOS.doCasco(b.E[0],b.E[2])<2.2)b.c.rumo=livra(b,h)}};
 // o que está à deriva perto do barco não pode vir para cima dele: tira do rumo a parte que chega mais perto
 const semVir=(c,x,z)=>{const d=Math.hypot(x-OFF.x,z-OFF.z)||1,sx=(x-OFF.x)/d,sz=(z-OFF.z)/d,v=c.vx*sx+c.vz*sz;return v<0?{vx:c.vx-sx*v,vz:c.vz-sz*v}:c};
 // Ajustes, Bichos grandes: manter longe (S.bl)
 const GRANDE=/^(bala|eschr|eubal|megap|physe|orcin|pseud|globi|rhinc|carch|archi|mesony|miroun|odobe)/;
 const pelo=(o,az,d)=>[OFF.x+Math.sin(az)*d,OFF.z+Math.cos(az)*d];
 const bicho=(o,id,q)=>{const b=BICHOS.nasce(id,q);if(b)o.b.push(b);return b};
 // prepara a malha antes: a cena só começa quando ela estiver pronta
 const chama=(o,id)=>{BICHOS.chama(id);o.pede.push(id);if(GRANDE.test(id))o.gr=1};
 const bando=(o,id,n,q)=>{const g=BICHOS.grupo(id,n,q);o.b.push(...g.lista);return g};
 const coisa=(o,k,x,z,q)=>{const c=COISAS.poe(k,x,z,{g:rnd(6.28),...deriva(.5),vg:rnd(-.03,.03),...q});o.c.push(c);return c};
 // o que boia vai com a corrente e um pouco com o vento
 function deriva(k=1){const c=NAV.corrente();return{vx:c[0]+WIND.x*.018*k,vz:c[1]+WIND.z*.018*k}}
 // valor que muda de fase em fase, sem degrau
 const rampa=(o,v)=>mi(o.i?v[o.i-1]:0,v[o.i],sv(0,1,o.u));
 // jeito: [gira em espiral (sinal é o lado), alisa e arrepia a borda, rumo x e z das fileiras de espuma]
 const RETO=[0,0,0,0],mancha=(o,x,z,r,k,cor,jeito)=>{if(manchaDe&&manchaDe!=o&&V.includes(manchaDe))return;manchaDe=o;const e=FP.EFE;e.nod=[x,z,r,k];e.nco=cor;e.nog=jeito||RETO};
 const daqui=l=>l.find(([e])=>e.includes(S.env))||l[l.length-1];

 // peixe miúdo na superfície: pingos, anéis e saltinhos, com um crepitar que se ouve de perto. k: força de 0 a 1
 function ferve(x,z,r,k,dt,peixe=.05){const d=dist(x,z);if(k<=0||d>110)return;let n=k*dt*(5+r*7);for(;n>0;n--){if(Math.random()>n)continue;const a=rnd(6.283),q=r*Math.sqrt(Math.random()),X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q,u=Math.random();if(!agua(X-OFF.x,Z-OFF.z,.3))continue;if(u<.46)SIN.anel(X,Z,rnd(.25,.7),rnd(.8,1.3),.85);else if(u<.86)gotas(X,Z,3,rnd(1.2,2.4));else SIN.espuma(X,Z,rnd(.2,.55),rnd(1,2),.8);if(Math.random()<peixe)SIN.salto(X,Z)}SND.laco('ferve',k*vol(d,9)*.9,x,z)}

 // ---------- Aves pequenas ----------
 // Giram sobre um ponto e, com vontade, dobram a asa e caem na água. Vêm de longe e vão embora voando
 function aves(o,n,x,z,q={}){const g={x,z,r:q.r||7,alt:q.alt||9,merg:0,cor:q.cor||'#f4f6f2',ponta:q.ponta||'#39454c',asa:q.asa||.55,l:[],fica:1,o};const a0=rnd(6.283);for(let i=0;i<n;i++){const l=rnd(60,130)*(q.perto?.3:1);g.l.push({a:rnd(6.283),w:rnd(.45,.8)*(i%2?1:-1),e:rnd(.5,1.3),h:rnd(-1.5,3),x:x+Math.sin(a0)*l+rnd(-9,9),z:z+Math.cos(a0)*l+rnd(-9,9),y:rnd(8,20),m:0,t:0,f:rnd(6),dir:1,q:rnd(3)})}passaros.push(g);return g}
 function voa(dt){for(const g of passaros){for(const b of g.l){b.t+=dt;b.f+=dt*(b.m==3?11:7);
   if(b.m==0){b.a+=b.w*dt;const X=g.x+Math.cos(b.a)*g.r*b.e,Z=g.z+Math.sin(b.a)*g.r*b.e,Y=g.alt+b.h+Math.sin(b.a*2)*.6,dx=X-b.x,dy=Y-b.y,dz=Z-b.z,l=Math.hypot(dx,dy,dz)||1,v=Math.min(l*1.6,g.fica?13:15)*dt/l;b.x+=dx*v;b.y+=dy*v;b.z+=dz*v;b.dir=dx*Math.cos(olhar())-dz*Math.sin(olhar())>0?1:-1;
    if(g.merg&&l<6&&Math.random()<g.merg*dt){b.m=1;b.t=0;const a=rnd(6.283),r=g.r*.6*Math.sqrt(Math.random());b.X=g.x+Math.sin(a)*r;b.Z=g.z+Math.cos(a)*r;b.y0=b.y;b.x0=b.x;b.z0=b.z}}
   else if(b.m==1){const T=Math.sqrt(2*b.y0/9.8)*1.15,u=b.t/T,y=b.y0*(1-u*u);b.x=mi(b.x0,b.X,u);b.z=mi(b.z0,b.Z,u);b.y=y;if(u>=1){b.m=2;b.t=0;b.y=-1;SIN.anel(b.X,b.Z,1.1,1.6,1);gotas(b.X,b.Z,9,3.4);SIN.espuma(b.X,b.Z,.35,1.4,.9);ouve(b.X,b.Z,d=>{SND.mergulho(vol(d,16));LEGENDA.diz('aves mergulhando',b.X,b.Z,4)})}}
   else if(b.m==2){if(b.t>b.q*.5+.5){b.m=3;b.t=0;b.y=0;b.q=rnd(3);gotas(b.x,b.z,3,1.4)}}
   else{b.y+=dt*3.2;b.x+=Math.sin(b.a)*dt*4;b.z+=Math.cos(b.a)*dt*4;if(b.y>g.alt*.7)b.m=0}}
   if(g.fica&&Math.random()<dt*.16*g.l.length/6){const b=pick(g.l);ouve(b.x,b.z,d=>SND.ave(vol(d,24)))}
   if(!g.fica){g.x+=g.vx*dt;g.z+=g.vz*dt;g.alt+=dt*.8}}passaros=passaros.filter(g=>g.fica||dist(g.x,g.z)<240)}
 const solta=g=>{if(!g||!g.fica)return;g.fica=0;g.merg=0;const a=rnd(6.283);g.vx=Math.sin(a)*9;g.vz=Math.cos(a)*9};

 // ---------- As cenas ----------
 const C={};const cena=(id,q)=>{C[id]=q};
 const JUBA='megaptera-novaeangliae';
 // baleia caindo na água: som, onda em anel, tremor na mão, água no barco. Serve para todas as grandes
 function queda(q){const{b,x,z,forca:f,parte}=q,d=dist(x,z);if(b.L<4.5){ouve(x,z,D=>SND.tapa(clamp(f*2.2+.15,0,1)*vol(D,18)));if(b.L>1.5)SIN.anel(x,z,b.L*.8,2.2,1);return}
  ouve(x,z,D=>{SND.queda(f,vol(D,42)*alto());if(D<90)treme('Q')});
  if(parte=='corpo'||parte=='cauda'&&f>.12||parte=='nadadeira'&&f>.1){const H=ONDA.H.jogo*(parte=='corpo'?clamp(f*1.15,.25,1):clamp(f*.8,.12,.4)),w=FP.oc.solta({x,z,H,fr:b.L*.55,fi:.9});depois((d-3)/w.v,()=>{if(dist(x,z)<75)treme('O')})}
  // de perto o borrifo passa por cima do barco
  if(d<27&&parte!='nadadeira'){const p=clamp((27-d)/15,0,1)*f;depois(1+d*.035,()=>{if(S.agua!==0)FP.molha(Math.round(26*p),1);if(FB().porte<3)G.bail=clamp((G.bail||0)+.1*p,0,1);SND.agua(1);for(let i=0;i<40*p;i++)FP.pinga([rnd(-2,2),rnd(3,6),rnd(-2,3)],[rnd(-1,1),rnd(-3,0),rnd(-1,1)],1.2)})}
  // chuva do que subiu
  for(let i=0;i<4;i++)depois(1.2+i*.45+d/SOM,()=>SND.em(x,z,()=>SND.chuvisco(vol(dist(x,z),22)*f*(1-i*.2))))}
 function sopra(q){const{b,x,z}=q,L=b.L;if(b.ar)return;ouve(x,z,d=>SND.sopro(L,vol(d,L>4.5?48:14)));if(L>9&&dist(x,z)<16&&S.agua!==0&&Math.random()<.5)depois(.8,()=>FP.molha(5,.7))}

 cena('jubarte-salta',{
  // sopro ao longe, às vezes dois
  ini(o){chama(o,JUBA);o.quer=o.dist||0},
  f:[o=>{const q=o.dist;o.dist=0;if(!frente(o,55,95,.55,12))return;o.dist=q;const a=bicho(o,JUBA,{x:o.x,z:o.z,rumo:o.az+PI*.5*(rnd()<.5?1:-1)+rnd(-.4,.4),fundo:4,escala:rnd(.86,1.04)});a.respira({});o.a=a;o.esc=a.esc},
   // silêncio: ela mergulha e passa por baixo do barco. Quieto, vem mais perto; perseguida, vai para longe
   o=>{o.a.some();const d=o.quer||mi(50,14,quieto)+rnd(-2,7);o.dist=d;const az=o.az;if(!frente(o,d,d,.5,12)){return}o.dv=Math.max(12,o.d);
    const h=Math.atan2(o.x-OFF.x,o.z-OFF.z),fu=Math.min(8.5,MARGEM.on?MARGEM.fundo(0,0)-3:9),b=o.b2=bicho(o,JUBA,{x:OFF.x-Math.sin(h)*40+(S.bl?Math.cos(h)*52:0),z:OFF.z-Math.cos(h)*40-(S.bl?Math.sin(h)*52:0),rumo:h,fundo:fu,escala:o.esc});b.nada(h,5.2,fu)},
   null,
   o=>{o.fim3=1},
   o=>{const b=o.b2;if(!b)return;const u=rnd();o.mais=u<.25?'salta':u<.45?'nadadeira':u<.6?'cauda':u<.9?'respira':''}],
  p(o,dt,i,u){const b=o.b2;SND.cala=i==1?sv(0,.25,u)*.75:Math.max(0,SND.cala-dt*.8);
   if(i==1&&u>.5&&!o.bol){o.bol=1;o.morro=FP.oc.solta({tipo:3,x:o.x,z:o.z,H:0,r0:7,dura:60});ouve(o.x,o.z,d=>SND.borbulha(vol(d,24)));if(agua(o.x-OFF.x,o.z-OFF.z,3))for(let k=0;k<5;k++)depois(rnd(0,2),()=>SIN.salto(o.x+rnd(-6,6),o.z+rnd(-6,6)))}
   if(o.morro&&!o.foi){o.morro.A=Math.min(.55,o.morro.A+dt*.16);if(Math.random()<dt*14){const a=rnd(6.283),r=rnd(4.5);SIN.bolhas(o.x+Math.sin(a)*r,o.z+Math.cos(a)*r,rnd(.5,1.3),1)}if(Math.random()<dt*2)SIN.anel(o.x+rnd(-2,2),o.z+rnd(-2,2),rnd(2,4),2.4,.8)}
   // o salto começa um pouco antes do auge e o auge espera por ele
   if(i==1&&u>.72&&!o.pulo&&b){for(let k=0;k<7&&!o.pulo;k++){const l=o.dv+(o.quer&&o.quer<20?0:k*3),s=Math.sin(o.az),c=Math.cos(o.az),w=k%2?-1:1;// pedido de perto (?d=12): a queda é que fica a essa distância. Ela passa de lado e o corpo pode chegar mais perto do que no jogo normal
    o.pulo=b.salta(o.quer&&o.quer<20?{x:OFF.x+s*l-c*w*2.5,z:OFF.z+c*l+s*w*2.5,rumo:Math.atan2(c*w,-s*w),mn:Math.max(3,o.quer-9)}:{x:OFF.x+s*l,z:OFF.z+c*l})?1:0}if(!o.pulo){o.pulo=1;b.faz('cauda',{});o.sem=1}}
   doSalto(o,dt,i,u);
   if(i==4&&o.mais&&u>.12&&b&&b.livre){const m=o.mais;o.mais='';if(m=='salta'){if(!b.salta({x:o.x+rnd(8,22)*Math.sin(o.az),z:o.z+rnd(8,22)*Math.cos(o.az)}))b.respira({cauda:1})}else if(m=='respira')b.respira({cauda:1});else b.faz(m,{n:3})}},
  rompe(o,q){if(q.b!=o.b2)return;o.foi=1;if(o.morro)o.morro.t=o.morro.dura-7.9;ouve(q.x,q.z,d=>{SND.rompe(vol(d,40)*alto());if(d<70)treme('x')})},
  cai(o,q){if(q.b==o.b2&&q.parte!='cabeça')o.caiu=1;if(o.sem)o.caiu=1}});
 // o auge só começa quando o bicho rompe a água, e só acaba quando ele cai
 const doSalto=(o,dt,i,u)=>{if(o.pulo)o.ts=(o.ts||0)+dt;o.segura=o.ts<18&&(i==1&&u>.9&&!o.foi&&!o.sem||i==2&&u>.8&&!o.caiu)};
 // Passa ao lado soprando, fica de cabeça para baixo e bate a cauda. O rumo é o de quem se afasta: a cauda fica aberta de frente para o barco, e a pancada cai do lado de cá
 cena('jubarte-bate-cauda',{ini(o){chama(o,JUBA)},f:[o=>{if(!perto(o,13,17,.55,10,0,1.4,4))return;const h=o.h=o.az+PI/2*(rnd()<.5?1:-1),l=34;o.a=bicho(o,JUBA,{x:o.x-Math.sin(h)*l,z:o.z-Math.cos(h)*l,rumo:h,fundo:5});o.a.respira({rumo:h})},null,null,null,o=>{if(o.a.livre)o.a.respira({cauda:1})}],
  p(o,dt,i){const a=o.a;if(!a)return;if(!o.m){const l=(a.E[0]-o.x)*Math.sin(o.h)+(a.E[2]-o.z)*Math.cos(o.h);if(i==2||i&&l>-7){o.m=1;a.faz('cauda',{n:5,rumo:rumo(a.E[0],a.E[2])+rnd(-.22,.22)})}else if(a.livre)a.nada(o.h,2.1,4)}else if(i==3&&a.livre&&!o.fim3){o.fim3=1;a.respira({cauda:1})}},
  // a cauda abre um buraco na água e ela volta em leque, mais alta que o bicho
  cai(o,q){if(q.b!=o.a||q.parte!='cauda')return;const g=BICHOS._.fer.gota;for(let k=0;k<46;k++){const a=rnd(6.283),r=rnd(1.4,4.6),v=rnd(6,11);g(k%3?2:1,q.x+Math.sin(a)*r*.5,.2,q.z+Math.cos(a)*r*.5,Math.sin(a)*r,v,Math.cos(a)*r,rnd(1.2,2.1),rnd(.3,.7),rnd(1.2,2.8))}for(let k=0;k<5;k++)SIN.espuma(q.x+rnd(-3,3),q.z+rnd(-3,3),rnd(1.2,2.4),rnd(6,10),.9)}});
 cena('borrifo-de-cachalote',{ini(o){chama(o,'physeter-macrocephalus')},f:[o=>{if(!frente(o,45,95,.55,30))return;o.a=bicho(o,'physeter-macrocephalus',{x:o.x,z:o.z,rumo:rumo(o.x,o.z)+PI/2+rnd(-.4,.4),fundo:4});o.a.respira({})}],p(o,dt,i){if(o.a&&o.a.livre&&!o.fundo){o.pa=(o.pa||rnd(3,6))-dt;if(o.pa<0){o.pa=rnd(4,8);if(i>2){o.fundo=1;o.a.respira({cauda:1})}else o.a.respira({})}}}});
 // As grandes seguem ao fundo, todas no mesmo rumo. Uma mãe com o filhote passa perto: o sopro se ouve primeiro atrás, depois ao lado, e ela mostra a cauda ao mergulhar, logo depois de passar
 cena('migracao-de-baleias',{ini(o){chama(o,JUBA)},f:[o=>{if(!frente(o,58,100,.4,12,MARGEM.on?0:40))return;o.sg=rnd()<.5?1:-1;const h=o.az+PI/2*o.sg;o.l=[];for(let i=0;i<3;i++){const k=(i-1.6)*rnd(26,40),b=bicho(o,JUBA,{x:o.x+Math.sin(h)*k+Math.sin(o.az)*rnd(-10,16),z:o.z+Math.cos(h)*k+Math.cos(o.az)*rnd(-10,16),rumo:h,fundo:6,escala:rnd(.88,1.05)});b.nada(h,2.2,6);o.l.push({b,h,t:rnd(1,9),v:[11,19]})}},
   o=>{const q={e:o.e,id:o.id,gr:o.gr},s=o.e.s;if(!perto(q,13,18,.5,12,0,1))return;/* o rumo dela sai do lugar por onde passa: o ponto mais perto é aquele, e nunca o casco */const h=q.az+PI/2*o.sg;const l=2.2*(s[1]+s[2]*.4);for(const[e,a,f]of[[1,0,0],[.5,5,5]]){const b=bicho(o,JUBA,{x:q.x-Math.sin(h)*(l+f)+Math.sin(q.az)*a,z:q.z-Math.cos(h)*(l+f)+Math.cos(q.az)*a,rumo:h,fundo:5,escala:e});b.nada(h,2.2,4);o.l.push({b,h,t:a?3:6,v:a?[5,8]:[6,9],q:a?0:q,m:!a})}}],
  p(o,dt){for(const q of o.l||[]){const b=q.b;q.t-=dt;if(b.livre===false&&b.nome!='nada')continue;const l=q.q?(b.E[0]-q.q.x)*Math.sin(q.h)+(b.E[2]-q.q.z)*Math.cos(q.h):0;
   // no ponto mais perto ela sempre sobe para respirar
   if(q.q&&!q.f&&l>-25){q.f=1;q.t=-1}/* e levanta a cauda logo depois de passar, ainda perto */else if(q.m&&!q.c&&l>-9&&q.t>.1)q.t=.1;if(q.t<0){const c=q.m&&l>-9&&!q.c,g=c?rumo(b.E[0],b.E[2])-q.h:0;/* ao mergulhar ela abre para fora: a cauda se vê de trás, larga */q.t=rnd(...q.v);b.respira({rumo:q.h+clamp(Math.atan2(Math.sin(g),Math.cos(g)),-1.1,1.1),vel:2.2,cauda:q.q?(c?q.c=1:0):q.m===undefined&&rnd()<.4?1:0})}else if(b.livre)b.nada(q.h,2.2,q.q||q.m===false?3.4:6)}}});
 cena('orcas-cacando-cardume',{ini(o){chama(o,'orcinus-orca')},
  f:[o=>{if(!frente(o,42,75,.45,8,10))return;o.g=bando(o,'orcinus-orca',5,{x:o.x+Math.sin(o.az)*45,z:o.z+Math.cos(o.az)*45,rumo:o.az+PI,fundo:3});o.g.faz('respira',{rumo:o.az+PI})},
   o=>{o.av=aves(o,7,o.x,o.z,{r:9,alt:11})},o=>{o.av.merg=.14}],
  p(o,dt,i,u){const k=rampa(o,[.1,.5,1,.25,0]);ferve(o.x,o.z,6-k*2,k,dt,.16);if(i>2)return;for(const[j,b]of o.g.lista.entries())if(b.livre){const a=o.t*.22+j*1.26,r=i<1?26:11;if(i==2&&rnd()<.34)b.salta({x:o.x+Math.sin(a)*8,z:o.z+Math.cos(a)*8})||b.respira({});else if(i==2&&rnd()<.3)b.faz('cauda',{});else b.respira({rumo:Math.atan2(o.x+Math.sin(a+.7)*r-b.E[0],o.z+Math.cos(a+.7)*r-b.E[2])})}}});
 // elas nadam juntas na direção da placa e a onda derruba a foca
 cena('orcas-criam-ondas-contra-gelo',{ini(o){chama(o,'orcinus-orca');chama(o,'hydrurga-leptonyx')},
  f:[o=>{if(!frente(o,24,40,.4,20))return;o.pl=coisa(o,'placa',o.x,o.z,{e:4.6,ey:1.2,vx:0,vz:0,vg:.01,mole:0});for(let k=0;k<9;k++){const a=rnd(6.283),r=rnd(9,34);coisa(o,'placa',o.x+Math.sin(a)*r,o.z+Math.cos(a)*r,{e:rnd(1.2,3),vx:0,vz:0,vg:.01})}o.f=bicho(o,'hydrurga-leptonyx',{x:o.x,z:o.z,rumo:o.az+1.3,fundo:-1});o.f&&o.f.faz('gira',{alto:1,vel:0,mexe:.05});o.g=bando(o,'orcinus-orca',4,{x:o.x+Math.sin(o.az+1.2)*40,z:o.z+Math.cos(o.az+1.2)*40,rumo:o.az+1.2+PI,fundo:2.5,raio:4})},
   o=>{o.g.lista.forEach((b,j)=>b.faz(j<2?'espia':'respira',{rumo:o.az+1.2+PI,quanto:.24}))},
   o=>{o.h=o.az+1.2+PI;o.on=0},null,o=>{o.g.faz('respira',{rumo:o.az+rnd(-1,1)})}],
  p(o,dt,i,u){if(!o.f)return;const X=o.f.E;if(!o.caiu){const w=FP.agua(o.pl.x-OFF.x,o.pl.z-OFF.z);X[0]=o.pl.x;X[2]=o.pl.z;X[1]=w.y+.95;if(o.pl.sol===undefined)o.pl.sol=0}
   if(i==2){const n=Math.floor(u*4.1);if(n!=o.on&&n<4){o.on=n;const a=o.h;for(const[j,b]of o.g.lista.entries()){b.E[0]=o.x-Math.sin(a)*(26+j)+Math.cos(a)*(j-1.5)*2.6;b.E[2]=o.z-Math.cos(a)*(26+j)-Math.sin(a)*(j-1.5)*2.6;b.E[3]=a;b.novo=1;b.nada(a,7,1.1)}FP.oc.solta({tipo:2,x:o.x-Math.sin(a)*24,z:o.z-Math.cos(a)*24,dir:a,H:1.1,T:3,L:13,r0:6,dura:16,fi:.5});ouve(o.x,o.z,d=>SND.queda(.12,vol(d,30)))}
    if(u>.78&&!o.caiu){o.caiu=1;o.pl.tomba=.22;o.f.salta({x:o.x+Math.cos(o.h)*6,z:o.z-Math.sin(o.h)*6})||o.f.some();gotas(o.x,o.z,20,3);ouve(o.x,o.z,d=>{SND.foca(vol(d,30),1);SND.gelo(vol(d,30))})}}
   if(o.caiu)o.pl.tomba*=1-dt*.4}});
 const GOLF=()=>daqui([[[4,11,12],'stenella-longirostris'],[[8,5],'stenella-frontalis'],[[0,1],'sotalia-guianensis'],[[9,10,13,14],'delphinus-delphis'],[[],'tursiops-truncatus']])[1];
 // Vêm saltando de longe e, perto, correm de um lado para o outro na frente de quem olha: três ou quatro no ar ao mesmo tempo, cada um girando em torno do próprio corpo e largando água em roda
 cena('golfinhos-rotadores',{ini(o){o.id2='stenella-longirostris';chama(o,o.id2)},
  f:[o=>{if(!perto(o,24,34,.4,5,6,.6))return;/* D0: a que distância do casco eles correm. frente: o lado em que ficam; no navio, o lado em que nasceram, porque a proa tapa o mar */const q=aVista(o.az,.3)-borda(o.az);o.D0=FB().porte>3?clamp(q+3,8.5,36):8.5;o.lado=FB().porte>3?o.az-FP.st.yaw:null;o.g=bando(o,o.id2,8,{x:o.x,z:o.z,rumo:o.az+PI+rnd(-.3,.3),fundo:1.6});for(const b of o.g.lista){b.sl=rnd()<.5?1:-1;b.w=rnd(.3,3.5)}o.w=.5},null,null,o=>o.g.faz('proa',{t:30})],
  p(o,dt,i){if(o.g)foge(o.g.lista);if(!o.g||i>2)return;const pr=[],l0=o.g.lista;o.w-=dt;for(const b of l0){b.w-=dt;if(!(b.livre||b.nome=='nada'&&b.w<0)||b.vez)continue;
    // rumo: de longe, para o barco; perto, de lado, voltando quando sai da vista
    const x=b.E[0],z=b.E[2],d=BICHOS.doCasco(x,z),az=rumo(x,z),m=o.lado==null?olhar():o.lado+FP.st.yaw,f=Math.atan2(Math.sin(az-m),Math.cos(az-m));if(d<o.D0+15.5&&Math.abs(f)>.6)b.sl=f>0?-1:1;const h=az+(d>o.D0+8.5?PI+b.sl*.45:b.sl*(PI/2+clamp((d-o.D0)*.14,-.9,1)));b.hz=d<17?livra(b,h):h;b.dc=d;pr.push(b)}
   // salta quem está pronto, em grupo
   if(o.w<0&&pr.length>1){o.w=i==2?rnd(.7,1.3):rnd(1.2,2.2);pr.sort((a,b)=>a.dc-b.dc);const n=i==2?4:3;for(const b of pr.splice(0,n)){const s=Math.sin(b.hz),c=Math.cos(b.hz),e=[4,8,11].every(k=>BICHOS.doCasco(b.E[0]+s*k,b.E[2]+c*k)>3.6);if(e&&b.salta({rumo:b.hz}))b.w=0;else{b.nada(b.hz,4.6,.9);b.w=.7}}}
   for(const b of pr)if(b.livre||b.w<-.8){rnd()<.3?b.respira({rumo:b.hz,vel:4}):b.nada(b.hz,i<1?4:4.8,.8);b.w=rnd(.5,1)}}});
 // Sobe perto, de lado para o barco, sopra, fica com a cabeça de fora, vira para olhar quem está ali, sopra de novo e desce
 cena('tartaruga-respira',{ini(o){o.id2=daqui([[[4,8,11],pick(['eretmochelys-imbricata','chelonia-mydas'])],[[5,13,9,10],'caretta-caretta'],[[12,17],pick(['chelonia-mydas','lepidochelys-olivacea'])],[[14],'dermochelys-coriacea'],[[],'chelonia-mydas']])[1];chama(o,o.id2)},f:[o=>{if(!(FB().porte>2?perto(o,3.4,8,.72,1.4,0,-.3,16):perto(o,2,3,.75,1.4,0,.2,12)))return;const h=o.az+PI/2*(rnd()<.5?1:-1)+rnd(-.12,.12);o.a=bicho(o,o.id2,{x:o.x-Math.sin(h)*3,z:o.z-Math.cos(h)*3,rumo:h,fundo:1.6,escala:FB().porte>2?rnd(1.3,1.45):rnd(1.1,1.25)/* adulta das grandes; do convés alto, das maiores que existem */});o.a.nada(h,.6,1.5);for(let k=0;k<3;k++)depois(k*.8,()=>SIN.bolhas(o.x+rnd(-.3,.3),o.z+rnd(-.3,.3),rnd(.2,.35),1))}],p(o,dt,i,u){const a=o.a;if(a&&!o.s&&(i||u>.3)){const s=o.e.s;o.s=1;a.c.rumo=a.E[3];a.faz('sobe',{t:s[0]*.2+s[1]+s[2]-1,olha:1})}
  // rompeu a água: um colar de espuma, e depois anéis calmos enquanto ela boia
  if(o.s&&a&&!a.fim){const f=a.E[1]>-a.L*.3;if(f&&!o.f){for(let k=0;k<5;k++)SIN.espuma(a.E[0]+rnd(-.5,.5),a.E[2]+rnd(-.5,.5),rnd(.35,.6),rnd(1.6,3),.85);o.w=0}o.f=f;if(f&&(o.w-=dt)<0){o.w=rnd(1.1,1.7);SIN.anel(a.E[0],a.E[2],rnd(1.5,2.1),2.4,.75)}}}});
 cena('peixe-lua-na-superficie',{ini(o){chama(o,'mola-mola')},f:[o=>{if(!frente(o,9,17,.55,8))return;o.a=bicho(o,'mola-mola',{x:o.x,z:o.z,rumo:rnd(6.283),fundo:2.5});o.a.faz('flutua',{t:o.e.s[0]+o.e.s[1]+o.e.s[2]+4})},o=>{o.av=aves(o,2,o.x,o.z,{r:3,alt:4})}],p(o,dt,i){if(o.a&&i==2&&Math.random()<dt*.5)ouve(o.x,o.z,d=>SND.tapa(vol(d,10)*.25))}});
 cena('manta-em-voo-e-salto',{ini(o){chama(o,'mobula-birostris')},f:[o=>{if(!frente(o,13,28,.5,6))return;const h=rumo(o.x,o.z);o.a=bicho(o,'mobula-birostris',{x:OFF.x-Math.sin(h)*14,z:OFF.z-Math.cos(h)*14,rumo:h,fundo:3.4});o.a.nada(h,2.8,3)},null,null,o=>{if(rnd()<.45)depois(rnd(2,5),()=>o.a.salta({x:o.x+rnd(4,12)*Math.sin(o.az),z:o.z+rnd(4,12)*Math.cos(o.az)}))},o=>{if(o.a.livre)o.a.nada(o.az+rnd(-1,1),1.6,1)}],
  p(o,dt,i,u){if(!o.a)return;if(i==1&&u>.35&&!o.pulo){o.pulo=1;o.a.salta({x:o.x,z:o.z})||(o.sem=o.caiu=1,o.a.nada(o.az,3,1))}doSalto(o,dt,i,u)},rompe(o,q){if(q.b==o.a)o.foi=1},cai(o,q){if(q.b==o.a)o.caiu=1}});
 cena('tubarao-baleia-filtrando',{ini(o){chama(o,'rhincodon-typus')},f:[o=>{if(!frente(o,16,26,.6,8))return;o.a=bicho(o,'rhincodon-typus',{x:o.x+Math.sin(o.az)*20,z:o.z+Math.cos(o.az)*20,rumo:o.az+PI,fundo:3});o.a.nada(o.az+PI,1.4,2.2)},null,o=>{o.a.faz('lado',{lado:rnd()<.5?1:-1,t:o.e.s[2]+8,longe:22})},null,o=>{o.a.nada(rnd(6.283),1.2,4)}]});
 cena('focas-e-leoes-marinhos',{ini(o){o.id2=daqui([[[12],'zalophus-californianus'],[[13,14],'phoca-vitulina'],[[15],rnd()<.5?'odobenus-rosmarus':'phoca-vitulina'],[[16],'hydrurga-leptonyx'],[[],'otaria-flavescens']])[1];chama(o,o.id2)},
  f:[o=>{if(!frente(o,16,32,.6,3))return;const n=o.id2[0]=='h'?2:o.id2[0]=='o'?3:4;o.g=bando(o,o.id2,n,{x:o.x,z:o.z,rumo:o.az+PI,fundo:1.4});if(S.env>14)for(let k=0;k<4;k++)coisa(o,'placa',o.x+rnd(-14,14),o.z+rnd(-14,14),{e:rnd(1.4,3.4),vg:.01});o.g.faz('flutua',{t:14})}],
  p(o,dt,i){if(!o.g)return;if(i<4&&Math.random()<dt*(i==2?.42:.2)){const b=pick(o.g.lista);ouve(b.E[0],b.E[2],d=>SND.foca(vol(d,26),b.L>2.8?1:0))}for(const b of o.g.lista)if(b.livre){const u=rnd(),lobo=o.id2[0]=='z'||o.id2[0]=='o'&&o.id2[1]=='t';if(i>0&&i<3&&u<.3&&lobo&&b.salta({x:b.E[0]+rnd(-5,5),z:b.E[2]+rnd(-5,5)}));else if(u<.65)b.nada(rumo(b.E[0],b.E[2])+PI+rnd(-1.2,1.2),1.6,1.1),depois(rnd(3,6),()=>b.faz('flutua',{t:rnd(5,11)}));else b.faz('flutua',{t:rnd(5,11)})}}});

 // ---- peixe miúdo, caçador e ave
 const derivaO=(o,dt,k=1)=>{const v=deriva(k);o.x+=v.vx*dt;o.z+=v.vz*dt;for(const g of passaros)if(g.o==o&&g.fica){g.x=o.x;g.z=o.z}};
 cena('cardume-fervendo',{f:[o=>frente(o,13,32,.6,1.5,4),o=>{if(sky.night<.5)o.av=aves(o,3,o.x,o.z,{r:5,alt:6})},o=>{if(o.av)o.av.merg=.07},o=>solta(o.av)],
  p(o,dt,i){derivaO(o,dt);const k=rampa(o,[.18,.55,1,.3,0]);ferve(o.x,o.z,3.5+k*2,k,dt,.09);
   // o caçador vem de baixo e a água abre
   if(i>0&&i<4&&Math.random()<dt*k*1.1){const a=rnd(6.283),r=rnd(4),X=o.x+Math.sin(a)*r,Z=o.z+Math.cos(a)*r;SIN.redemoinho(X,Z,rnd(.6,1.3),1);gotas(X,Z,16,4);SIN.espuma(X,Z,.7,2,1);ouve(X,Z,d=>SND.tapa(vol(d,18)*rnd(.4,.8)))}}});
 // A bola: uma massa escura que gira logo abaixo da superfície e a estufa, com o clarão das barrigas correndo por ela a cada virada. O caçador atravessa, a água em cima abre num chuveiro de peixe miúdo e as aves caem
 cena('bola-de-sardinhas',{ini(o){o.id2=GOLF();chama(o,o.id2);if([7,5,12,13].includes(S.env)&&rnd()<.4)chama(o,o.bal='balaenoptera-edeni')},
  f:[o=>{if(!perto(o,6.8,9.5,.6,5,6.3,.3,6))return;const R=o.R=4.5;o.sg=rnd()<.5?1:-1;o.av=aves(o,12,o.x,o.z,{r:7,alt:9,asa:.7});o.w=FP.oc.solta({tipo:3,x:o.x,z:o.z,H:0,r0:R*.85,dura:900});o.l=[];for(let i=0;i<46;i++)o.l.push({a:rnd(6.283),r:R*Math.sqrt(rnd(.02,1)),v:rnd(.85,1.15)});o.ch=[];o.nc=1},
   o=>{o.g=bando(o,o.id2,5,{x:o.x+Math.sin(o.az)*26,z:o.z+Math.cos(o.az)*26,rumo:o.az+PI,fundo:1.5})},
   o=>{o.av.merg=.42;if(o.bal){const h=o.az+PI/2*o.sg,l=30;o.B=bicho(o,o.bal,{x:o.x-Math.sin(h)*l+Math.sin(o.az)*3,z:o.z-Math.cos(h)*l+Math.cos(o.az)*3,rumo:h,fundo:6});o.B.respira({rumo:h})}},o=>{o.av.merg=.08},o=>solta(o.av)],
  p(o,dt,i){if(!o.l)return;if(o.g)foge(o.g.lista);const v=semVir(deriva(),o.x,o.z),k=rampa(o,[.55,.9,1,.55,0]);o.x+=v.vx*dt;o.z+=v.vz*dt;if(o.av.fica){o.av.x=o.x;o.av.z=o.z}o.w.x=o.x-FP.oc.der.x;o.w.z=o.z-FP.oc.der.z;o.w.A=k*(.26+.05*Math.sin(o.t*2.1));mancha(o,o.x,o.z,o.R,k,[.03,.075,.11,.1]);ferve(o.x,o.z,o.R*.95,k,dt,.02);
   // cada marca é um punhado de peixe que segue a roda. br: o clarão que passa de um para o outro
   const vi=vivas(o);for(const q of o.l){q.a+=dt*o.sg*q.v*1.5/(1+q.r*.42);if(!q.m||vi&&!vi.has(q.m)){if(i>3)continue;q.m=SIN.poe(SIN.CARDUME,o.x,o.z,{r:rnd(.95,1.3),d:999,t:rnd(1,3),a:0,q:rnd(6)})}const m=q.m;m.x=o.x+Math.sin(q.a)*q.r;m.z=o.z+Math.cos(q.a)*q.r;m.giro=(o.sg>0?0:PI)-q.a;m.a=k;m.br=.92*Math.pow(Math.max(0,Math.sin(q.a*2-o.sg*o.t*2.4+q.r*.5)),4)}
   // chuveiro: o peixe miúdo salta para fora de uma vez
   if(i&&i<4&&(o.nc-=dt)<0){o.nc=i==2?rnd(.35,.9):rnd(1.2,2.6);const a=rnd(6.283),r=o.R*Math.sqrt(rnd())*.85;chuveiro(o,o.x+Math.sin(a)*r,o.z+Math.cos(a)*r)}
   for(const c of o.ch){c.vy-=9.8*dt;c.y+=c.vy*dt;if(c.y<c.y0){c.fim=1;COISAS.tira(c)}}if(o.ch.some(c=>c.fim))o.ch=o.ch.filter(c=>!c.fim);
   if(i&&i<4)for(const b of o.g.lista)if(b.livre||b.nome=='nada'&&(b.w-=dt)<0){const x=b.E[0],z=b.E[2],d=Math.hypot(o.x-x,o.z-z),a=Math.atan2(o.x-x,o.z-z);b.w=1;if(d<9&&i==2&&rnd()<.6&&[3,7,10].every(k=>BICHOS.doCasco(x+Math.sin(a)*k,z+Math.cos(a)*k)>3.6)&&b.salta({rumo:a}))depois(.8,()=>chuveiro(o,o.x+rnd(-2,2),o.z+rnd(-2,2)));else if(d<9||rnd()<.35)b.respira({rumo:livra(b,a+rnd(-.3,.3)),vel:4});else b.nada(livra(b,a+rnd(-.25,.25)),5,1)}},
  fim(o){if(o.w)o.w.t=o.w.dura;for(const c of o.ch||[])COISAS.tira(c);for(const q of o.l||[])if(q.m)q.m.d=q.m.t+1.6}});
 function chuveiro(o,x,z){const w=FP.height(x-OFF.x,z-OFF.z),c=COISAS.poe('sardinhas',x,z,{y:w-1.1,g:rnd(6.283),e:rnd(.85,1.25),mole:1,vx:rnd(-1,1),vz:rnd(-1,1)});c.y0=w-1.3;c.vy=rnd(5.2,6.6);o.ch.push(c);gotas(x,z,8,2.6);SIN.espuma(x,z,rnd(.5,.9),1.6,.8);SIN.anel(x,z,1.4,1.5,.9);ouve(x,z,d=>SND.tapa(vol(d,9)*.3))}
 cena('aves-mergulhando',{ini(o){if([4,7,8,11,12,5].includes(S.env))chama(o,o.id2='sula-leucogaster')},f:[o=>{if(!frente(o,14,36,.6,1.5,4))return;o.av=aves(o,9,o.x,o.z,{r:7,alt:11})},o=>{if(o.id2)for(let k=0;k<2;k++){const b=bicho(o,o.id2,{x:o.x+rnd(-30,30),z:o.z+rnd(-30,30)});b.faz('ronda',{t:rnd(4,9),raio:dist(o.x,o.z)})}},o=>{o.av.merg=.3},o=>{o.av.merg=.06},o=>solta(o.av)],
  p(o,dt,i){derivaO(o,dt);ferve(o.x,o.z,4,rampa(o,[.12,.35,.6,.2,0]),dt,.07);if(i==2)for(const b of o.b)if(b.livre)b.faz('mergulha',{x:o.x+rnd(-4,4),z:o.z+rnd(-4,4)})}});
 // Saem da água de uma vez, perto do barco, e planam rente às ondas com as asas abertas, dezenas de metros. Na saída a ponta de baixo da cauda ainda bate na água e deixa um fio de anéis; alguns repetem isso no fim e ganham mais um voo
 cena('peixes-voadores',{f:[o=>{if(!perto(o,3.2,FB().porte>2?7:5.5,.6,4,0,.8,6))return;o.l=[];o.n=o.e.s[0]*.6;o.s=rnd()<.5?1:-1}],
  p(o,dt,i){if(!o.l)return;
   // um bando por vez: nasce ao lado, cruza a frente de quem olha e se afasta
   if(i<3&&(o.n-=dt)<0&&!(i==2&&o.u>.9)){const n=i<1?4:7+(rnd(4)|0),h=o.az+o.s*rnd(1.05,1.3),x=o.x-Math.sin(h)*5.5,z=o.z-Math.cos(h)*5.5;o.n=i<1?1.6:rnd(1.5,2.1);if(rnd()<.4)o.s*=-1;ferve(x,z,2,1,.5,0);
    for(let k=0;k<n;k++){const w=rnd(-2.4,2.4),u=rnd(-1.5,1.5);depois(k*.11+rnd(.1),()=>{const X=x+Math.cos(h)*w+Math.sin(h)*u,Z=z-Math.sin(h)*w+Math.cos(h)*u;if(!V.includes(o)||BICHOS.doCasco(X,Z)<1.6)return;const c=COISAS.poe('voador',X,Z,{e:rnd(.5,.64)/* o maior de verdade tem perto de meio metro: um pouco a mais é ajuste do jogo */,g:h,y:FP.height(X-OFF.x,Z-OFF.z)-.1,mole:1});o.l.push({c,vy:rnd(2.4,3.1),v:rnd(8.5,11),h:h+rnd(-.12,.12),t:0,T:rnd(2.2,4),a:rnd(.45,1),f:rnd(6),n:0,q:rnd()<.45});gotas(X,Z,7,2.4);SIN.espuma(X,Z,.3,1.2,.8);ouve(X,Z,d=>SND.tapa(vol(d,8)*.16))})}}
   for(const f of o.l){const c=f.c,w=FP.height(c.x-OFF.x,c.z-OFF.z);f.t+=dt;/* quem vem na direção do casco vira antes */if(BICHOS.doCasco(c.x+Math.sin(f.h)*2.6,c.z+Math.cos(f.h)*2.6)<.9||BICHOS.doCasco(c.x,c.z)<.7)f.h+=(Math.sin(rumo(c.x,c.z)-f.h)<0?-1:1)*dt*3.4;c.vx=Math.sin(f.h)*f.v;c.vz=Math.cos(f.h)*f.v;f.v*=1-dt*.07;if(i>3){f.T=0;f.q=false}if(f.t<f.T){f.vy+=((w+f.a-c.y)*3-f.vy*1.7)*dt}else f.vy-=3.2*dt;c.y+=f.vy*dt;c.g=f.h;c.pe=Math.atan2(f.vy,f.v)+.09;c.tomba=(Math.sin(f.h-rumo(c.x,c.z))>0?1:-1)*.38+Math.sin(f.t*2.3+f.f)*.3;
    // o fio de anéis que a cauda deixa
    if(c.y<w+.3&&f.vy>-.5&&(f.n-=dt)<0){f.n=.05;SIN.anel(c.x-c.vx*.02,c.z-c.vz*.02,.4,.9,.8)}
    if(c.y<w-.04&&f.t>.35){if(f.q){f.q=false;f.vy=rnd(2.2,3);f.T=f.t+rnd(1,2);c.y=w;gotas(c.x,c.z,4,1.6)}else{f.fim=1;COISAS.tira(c);gotas(c.x,c.z,7,2);SIN.anel(c.x,c.z,.8,1.4,.9);const x=c.x,z=c.z;ouve(x,z,d=>SND.mergulho(vol(d,9)*.4))}}}
   if(o.l.some(f=>f.fim))o.l=o.l.filter(f=>!f.fim)},fim(o){for(const f of o.l||[])COISAS.tira(f.c)}});
 // o puxão muda, uma sombra passa e a linha fica leve
 cena('tubarao-rouba-peixe-fisgado',{ini(o){chama(o,'carcharodon-carcharias')},alvo(){const p=PESCA.on&&PESCA.B?PESCA.B.p:[Math.sin(G.az||0)*(G.D||9),0,Math.cos(G.az||0)*(G.D||9)];return[p[0]+OFF.x,p[2]+OFF.z,p[1]]},
  f:[o=>{const p=C[o.id].alvo(),a=rumo(p[0],p[1])+rnd(-1,1);if(!agua(p[0]-OFF.x,p[1]-OFF.z,2)){o.nao=1;return}o.a=bicho(o,'carcharodon-carcharias',{x:p[0]+Math.sin(a)*17,z:p[1]+Math.cos(a)*17,rumo:a+PI,fundo:2.2,escala:S.env==9||S.env==17||S.env==10||S.env==13?.9:rnd(.5,.62)});o.a.so=1;treme('c')},null,null,null,o=>o.a.nada(rnd(6.283),2,5)],
  p(o,dt,i,u){if(!o.a)return;if(i<2){if(G.st!='fight'){o.segura=0;if(!o.foi){o.foi=1;D.pula(o.e,4)}return}const p=C[o.id].alvo(),b=o.a,d=Math.hypot(p[0]-b.E[0],p[1]-b.E[2]);b.nada(Math.atan2(p[0]-b.E[0],p[1]-b.E[2]),i?clamp(d*.9,2.5,8):3,i&&d<9?.35:1.6);if(i&&u>.9)o.segura=d>1.6&&o.t<20?1:0;if(i&&Math.random()<dt*.8)treme('c')}
   else if(i==2&&!o.foi){o.foi=1;const p=C[o.id].alvo();SIN.redemoinho(p[0],p[1],1.6,1);SIN.espuma(p[0],p[1],1.3,4,1);gotas(p[0],p[1],34,4.5);SIN.anel(p[0],p[1],4,2.4,1);ouve(p[0],p[1],d=>SND.tapa(vol(d,30)));o.a.nada(rnd(6.283),6,1);if(G.st=='fight')rouba()}}});
 function rouba(){if(PESCA.on&&PESCA.B)PESCA.rouba();else if(G.F){const f=G.f;SND.snap();if(f)flee(f);G.f=null;G.F=null;G.st='idle';S.combo=0;G.lean=0;reset();hud();treme('o')}}
 cena('migracao-de-peixes',{f:[o=>{if(!frente(o,18,34,.3,1.6))return;o.h=o.az+PI/2*(rnd()<.5?1:-1);o.l=[];for(let k=0;k<4;k++)o.l.push({u:-60-k*26-rnd(12),w:rnd(-5,5),r:rnd(3,5)})},o=>{if(sky.night<.5)o.av=aves(o,4,o.x,o.z,{r:12,alt:9})},o=>{if(o.av)o.av.merg=.05},o=>solta(o.av)],
  p(o,dt,i){if(!o.l)return;const v=130/(o.e.s[1]+o.e.s[2]);for(const q of o.l){q.u+=v*dt;const x=o.x+Math.sin(o.h)*q.u+Math.cos(o.h)*q.w,z=o.z+Math.cos(o.h)*q.u-Math.sin(o.h)*q.w,k=1-sv(28,70,Math.abs(q.u));if(k>0&&agua(x-OFF.x,z-OFF.z,.6))ferve(x,z,q.r,k*.55,dt,.16);if(o.av&&q==o.l[1]&&o.av.fica){o.av.x=x;o.av.z=z}}}});
 // sinos transparentes, à deriva logo abaixo da superfície
 cena('agua-viva-em-massa',{f:[o=>{o.n=0}],p(o,dt,i){const k=rampa(o,[.25,.7,1,.5,0]);o.n+=dt*k*2.2;while(o.n>1){o.n--;const a=rnd(6.283),r=rnd(3,24)*Math.sqrt(rnd(.2,1)),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r;if(agua(x-OFF.x,z-OFF.z,.8)&&SIN.lista.filter(m=>m.k==SIN.MEDUSA).length<54)SIN.poe(SIN.MEDUSA,x,z,{r:rnd(.18,.5),d:rnd(18,34),a:rnd(.55,.95),giro:rnd(6.28),...deriva(.6)})}}});
 // As lulas sobem para a luz do barco. Cada uma vem do fundo como um vulto azulado, clareia, fica vermelha e branca conforme abre e fecha a cor, dá jatos de costas e desce de novo. Vêm em ondas, e de vez em quando um punhado salta para fora da água
 cena('lulas-subindo-a-noite',{f:[o=>{o.l=[];o.v=[];o.n=0;o.j=6}],
  p(o,dt,i){/* do convés alto se vê de mais longe: ali vêm as maiores (ajuste do jogo) */const al=FB().porte>3?1.9:FB().porte>2?1.4:1,k=rampa(o,[.35,.75,1,.6,0]),luz=()=>{let a=olhar()+rnd(-1,1)*(rnd()<.8?.9:PI),r=borda(a)+(FB().porte>2?1.7:0)+rnd(.7,1)*(rnd()<.6?rnd(.6,4):rnd(3,8));if(FB().porte>3){let q=aVista(a,0);if(q>50){a=olhar()+(rnd()<.5?1:-1)*rnd(1,1.9);q=aVista(a,0)}if(q<62)r=Math.max(r,q+2+rnd()*rnd(16))}const x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r;return[x,z,a]};
   // sobem em ondas: de 11 em 11 s vem um punhado maior
   o.n+=dt*k*(3+11*Math.max(0,Math.sin(o.t*.57)));while(o.n>1){o.n--;if(o.l.length>k*46)continue;const[x,z]=luz();if(!agua(x-OFF.x,z-OFF.z,1))continue;const h=rnd(6.283);o.l.push({h,v:0,f:rnd(6),T:rnd(7,13),b:0,m:SIN.poe(SIN.LULA,x,z,{r:rnd(.42,.74)*al,along:.42,d:99,a:0,fu:1,br:0,giro:h})})}
   const vi=vivas(o);for(const q of o.l){const m=q.m,u=m.t/q.T;if(u>=1||vi&&!vi.has(m)){q.fim=1;m.d=m.t;continue}
    // jato: arranca e desliza
    if((q.b-=dt)<0){q.b=rnd(.9,2.2);q.v=rnd(1.1,2.4)*(1-.5*m.fu);q.g=rnd(-.9,.9);if(m.fu<.25&&rnd()<.3)SIN.anel(m.x,m.z,.7,1.3,.8)}q.v*=1-dt*1.5;q.h+=(q.g||0)*dt*.8;const d=BICHOS.doCasco(m.x,m.z);if(d<m.r*.8+.4){const a=rumo(m.x,m.z);q.h+=clamp(Math.atan2(Math.sin(PI/2-a-q.h),Math.cos(PI/2-a-q.h)),-1,1)*dt*4}
    m.giro=q.h;m.vx=Math.cos(q.h)*q.v;m.vz=Math.sin(q.h)*q.v;m.fu=clamp(1.25*Math.pow(Math.abs(u*2-1),1.7),0,1);m.a=k*sv(0,.15,Math.min(u,1-u));m.br=clamp((.55+.45*Math.sin(o.t*2.6+q.f))*(1-.6*m.fu)*(1.15-(FB().porte>3?Math.max(0,d-24):d)*(FB().porte>2?.045:.07)),.05,.92)}
   if(o.l.some(q=>q.fim))o.l=o.l.filter(q=>!q.fim);
   // salto: três a seis de uma vez, de costas, com o jato atrás
   if(i&&i<4&&(o.j-=dt)<0){o.j=(i==2?rnd(2.2,4.5):rnd(5,8))/al;const[x,z,a]=luz(),h=a+(rnd()<.5?1:-1)*rnd(1.1,1.7),n=3+(rnd(4)|0);if(agua(x-OFF.x,z-OFF.z,1))for(let q=0;q<n;q++)depois(q*.12+rnd(.12),()=>{const X=x+rnd(-1.2,1.2),Z=z+rnd(-1.2,1.2);if(!V.includes(o)||BICHOS.doCasco(X,Z)<1)return;const c=COISAS.poe('lula',X,Z,{e:rnd(.62,.95)*al,g:h+rnd(-.15,.15),y:FP.height(X-OFF.x,Z-OFF.z)-.2,mole:1}),v=rnd(3.4,5);c.vy=rnd(3.4,4.8);c.vx=Math.sin(c.g)*v;c.vz=Math.cos(c.g)*v;c.v=v;o.v.push(c);gotas(X,Z,12,2.6);SIN.espuma(X,Z,.4,1.5,.9);ouve(X,Z,d=>SND.mergulho(vol(d,8)*.35))})}
   for(const c of o.v){c.vy-=9.8*dt;c.y+=c.vy*dt;c.pe=Math.atan2(c.vy,c.v);if(c.vy>0&&Math.random()<dt*40)FP.pinga([c.x-OFF.x-c.vx*.12,c.y-.05,c.z-OFF.z-c.vz*.12],[-c.vx*.2+rnd(-.3,.3),rnd(-.5,.5),-c.vz*.2+rnd(-.3,.3)],.5);if(c.y<FP.height(c.x-OFF.x,c.z-OFF.z)-.1&&c.vy<0){c.fim=1;COISAS.tira(c);gotas(c.x,c.z,9,2.2);SIN.anel(c.x,c.z,1,1.5,1);const x=c.x,z=c.z;ouve(x,z,d=>SND.mergulho(vol(d,8)*.4))}}
   if(o.v.some(c=>c.fim))o.v=o.v.filter(c=>!c.fim)},fim(o){for(const c of o.v||[])COISAS.tira(c);for(const q of o.l||[])q.m.d=Math.min(q.m.d,q.m.t+1.5)}});
 // faixa comprida de alga dourada, atravessada ao vento
 cena('habitat-de-sargaco-flutuante',{f:[o=>{if(!frente(o,15,30,.4,2))return;const h=WIND.az+PI/2;o.l=[];for(let k=0;k<44;k++){const u=rnd(-40,40),w=rnd(-1.9,1.9)*(1-Math.abs(u)/55);o.l.push(SIN.poe(SIN.ALGA,o.x+Math.sin(h)*u+Math.cos(h)*w,o.z+Math.cos(h)*u-Math.sin(h)*w,{r:rnd(.7,1.9),d:o.e.s.reduce((a,b)=>a+b)*1.4,a:0,giro:rnd(6.28),...deriva(.8)}))}}],p(o,dt,i){for(const m of o.l||[])m.a=Math.min(1,rampa(o,[1,1,1,1,0]));if(Math.random()<dt*.5){const m=pick(o.l);SIN.anel(m.x+rnd(-2,2),m.z+rnd(-2,2),rnd(.4,1),1.5,.7);if(rnd()<.2)SIN.salto(m.x,m.z)}},enrosca:(o,x,z)=>(o.l||[]).some(m=>Math.hypot(m.x-x,m.z-z)<m.r)?.5:0});

 // ---- brilho e cor da água
 cena('plancton-bioluminescente',{f:[o=>{o.n=0}],p(o,dt,i){const k=FP.EFE.bio=rampa(o,[.35,.8,1,.7,0]);o.n+=dt*k*4;while(o.n>1){o.n--;const a=rnd()<.6?olhar()+rnd(-.9,.9):rnd(6.283),r=rnd(3,20),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r,h=rnd(6.283),v=rnd(1.5,4);if(!agua(x-OFF.x,z-OFF.z,.6))continue;
   // cada peixe que corre risca um traço de luz
   for(let q=0;q<7;q++)depois(q*.09,()=>SIN.poe(SIN.LUZ,x+Math.sin(h)*v*q*.09,z+Math.cos(h)*v*q*.09,{r:.26+q*.04,a:k,d:1.3}))}
   // o que cai na água acende
   for(const m of SIN.lista)if(m.k==SIN.ANEL&&!m.l&&m.t<.2){m.l=1;SIN.poe(SIN.LUZ,m.x,m.z,{r:Math.max(.25,m.r),c:m.c*.8,a:.8*k,d:m.d*.7})}},fim(){FP.EFE.bio=0}});
 cena('mar-leitoso',{p(o){FP.EFE.leite=rampa(o,[.2,.7,1,.7,0])},fim(){FP.EFE.leite=0}});
 cena('floracao-nociva-de-algas',{f:[o=>{if(!frente(o,40,70,.5,1))return;o.r=18;o.l=[]}],p(o,dt,i){derivaO(o,dt);const k=rampa(o,[.6,.9,1,.8,0]);o.r+=(rampa(o,[26,60,95,95,95])-o.r)*dt*.3;o.x+=(OFF.x-o.x)*dt*.012*(i==1?1:0);o.z+=(OFF.z-o.z)*dt*.012*(i==1?1:0);mancha(o,o.x,o.z,o.r,k,[.34,.12,.06,.25]);if(i>0&&i<4&&o.l.length<9&&Math.random()<dt*.14){const a=rnd(6.283),r=o.r*rnd(.1,.8);o.l.push(SIN.poe(SIN.PEIXE,o.x+Math.sin(a)*r,o.z+Math.cos(a)*r,{r:rnd(.14,.3),along:.45,d:120,a:.9,giro:rnd(6.28),...deriva()}))}}});
 const FUNIL=[.02,.09,.1,0],AREIA=[.5,.58,.42,.3],LAMA=[.5,.46,.31,.3],VERDE=[.12,.36,.3,.55],BARRO=[.4,.31,.17,.8],AZUL=[.01,.07,.3,1],FRIO=[.05,.3,.29,1];
 cena('encontro-de-correntes-e-frente',{f:[o=>{if(!frente(o,14,26,.4,1.2))return;o.h=rumo(o.x,o.z);o.d0=o.d+34;o.cor=MARGEM.on&&MARGEM.cor.turb>.5?VERDE:[0,1,7].includes(S.env)?BARRO:VERDE;o.k0=[OFF.x,OFF.z];o.l=[]},o=>{if(sky.night<.4)o.av=aves(o,4,o.x,o.z,{r:9,alt:7})},o=>{if(o.av)o.av.merg=.06},null,o=>solta(o.av)],
  // a borda é um trecho de um círculo enorme: parece reta
  p(o,dt,i){const k=rampa(o,[.6,1,1,.8,0]),R=330,d=mi(o.d0,o.d-3,Math.min(1,o.t/(o.e.s[0]+o.e.s[1]))),bx=o.k0[0]+Math.sin(o.h)*d,bz=o.k0[1]+Math.cos(o.h)*d;mancha(o,bx+Math.sin(o.h)*R,bz+Math.cos(o.h)*R,R,k,o.cor);if(o.av&&o.av.fica){o.av.x=bx;o.av.z=bz}
   if(Math.random()<dt*5*k){const w=rnd(-34,34),x=bx+Math.cos(o.h)*w,z=bz-Math.sin(o.h)*w;if(agua(x-OFF.x,z-OFF.z,.5)){const v=deriva(.4),l=(rnd()<.5?1:-1)*rnd(.2,.5);if(rnd()<.75)SIN.espuma(x,z,rnd(.3,.9),rnd(4,9),.8,{vx:v.vx+Math.cos(o.h)*l,vz:v.vz-Math.sin(o.h)*l,c:.03});else SIN.poe(SIN.ALGA,x,z,{r:rnd(.25,.6),d:26,a:.9,giro:rnd(6.28),...v});if(rnd()<.05&&o.c.length<3)coisa(o,'toras',x,z,{e:rnd(.5,.9),mole:1})}}if(i>0&&i<4&&Math.random()<dt*.7){const w=rnd(-14,14);ferve(bx+Math.cos(o.h)*w,bz-Math.sin(o.h)*w,2,.9,.2,.2)}}});
 const funda=(id,cor,R,ave)=>cena(id,{f:[o=>{o.h=olhar()+rnd(-.5,.5);o.k0=[OFF.x,OFF.z];o.R=R},o=>{if(ave&&sky.night<.4){const p=pelo(o,o.h,24);o.av=aves(o,6,p[0],p[1],{r:9,alt:10})}},o=>{if(o.av)o.av.merg=.12},null,o=>solta(o.av)],
  p(o,dt,i){const k=rampa(o,[.35,.8,1,.7,0]),d=mi(120,-14,sv(0,1,o.t/(o.e.s[0]+o.e.s[1]+30)));mancha(o,o.k0[0]+Math.sin(o.h)*(d+R),o.k0[1]+Math.cos(o.h)*(d+R),R,k,cor);
   // riscos lisos e paralelos, como a água faz quando gira devagar
   if(Math.random()<dt*2.2*k){const a=rnd(6.283),r=rnd(8,45),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r;if(agua(x-OFF.x,z-OFF.z,1))SIN.espuma(x,z,rnd(.5,1.2),rnd(5,10),.45,{along:.18,giro:o.h+PI/2+r*.012,...deriva(.3)})}
   if(ave&&i>0&&i<4&&Math.random()<dt*.35){const p=pelo(o,olhar()+rnd(-.8,.8),rnd(10,34));if(agua(p[0]-OFF.x,p[1]-OFF.z,1))ferve(p[0],p[1],3,1,.3,.25)}}});
 funda('ressurgencia',[.1,.3,.24,.3],150,true);
 // Redemoinho oceânico: do barco não se vê a volta inteira, só a borda. Em mar azul ele traz água fria e esverdeada de baixo; em mar verde traz água quente e azul. De um lado a água de fora arrepiada, do outro faixas lisas e curvas; no meio, a linha onde as duas se juntam, com espuma, sargaço, lixo de rio e as aves que catam ali
 cena('eddy-oceanico',{f:[o=>{o.h=olhar()+rnd(-.35,.35);o.k0=[OFF.x,OFF.z];o.R=340;o.s=rnd()<.5?1:-1;const w=hex(E.w[1]);o.cor=w[2]>w[1]*1.35?FRIO:AZUL},o=>{if(sky.night<.4){const p=o.p||pelo(o,o.h,40);o.av=aves(o,9,p[0],p[1],{r:11,alt:8})}},o=>{if(o.av)o.av.merg=.07},null,o=>solta(o.av)],
  // a borda chega, fica à vista no auge e só depois passa pelo barco
  p(o,dt,i){const k=rampa(o,[.5,.9,1,.8,0]),T=o.e.s,d=mi(130,20+FB().porte*3,sv(0,1,o.t/(T[0]+T[1])))-34*sv(0,1,(o.t-T[0]-T[1]-T[2]*.55)/(T[2]*.6)),s=Math.sin(o.h),c=Math.cos(o.h),X=o.k0[0]+s*(d+o.R),Z=o.k0[1]+c*(d+o.R);mancha(o,X,Z,o.R,k,o.cor,[0,k,0,0]);
   const em=w=>{const a=w/o.R,r=o.R+rnd(-1.6,1.6);return[X-(s*Math.cos(a)-c*Math.sin(a))*r,Z-(c*Math.cos(a)+s*Math.sin(a))*r]};o.p=em(0);if(o.av&&o.av.fica){o.av.x=o.p[0];o.av.z=o.p[1]}
   // o que boia anda ao longo da borda, no sentido em que a água gira
   if(Math.random()<dt*7*k){const w=rnd(-60,60),[x,z]=em(w),v=deriva(.3),g=.5*o.s,u=rnd();if(Math.hypot(x-OFF.x,z-OFF.z)<90&&agua(x-OFF.x,z-OFF.z,1)){if(u<.5)SIN.espuma(x,z,rnd(.5,1.4),rnd(7,12),.9,{along:.3,giro:o.h+rnd(-.2,.2),vx:v.vx+c*g,vz:v.vz-s*g,c:.02});else SIN.poe(SIN.ALGA,x,z,{r:rnd(.5,1.3),d:34,a:.95,giro:rnd(6.28),vx:v.vx+c*g,vz:v.vz-s*g});if(u>.97&&o.c.length<4)coisa(o,rnd()<.6?'toras':'caixa',x,z,{e:rnd(.6,1),mole:1,vx:v.vx+c*g,vz:v.vz-s*g})}}
   // cardume miúdo encostado na linha
   if(i>0&&i<4&&Math.random()<dt*.5){const[x,z]=em(rnd(-26,26));if(agua(x-OFF.x,z-OFF.z,1))ferve(x,z,2.6,1,.3,.3)}}});

 // ---- tempo e mar bravo
 // Tromba-d'água: tubo liso e oco que desce de uma base de nuvem reta e escura, afina no meio e abre em cima. No mar, a mancha escura girando, o anel branco e a saia de borrifo que sobe em volta do pé
 cena('tromba-d-agua',{f:[o=>{o.dist=0;if(!frente(o,260,330,.35,2))return;const az=o.az;o.a0=az-.32*(rnd()<.5?1:-1);o.a1=az+(az-o.a0);o.min=rnd(95,130);o.l=[NEVOA.fita({oco:1,c:[.33,.37,.44]}),NEVOA.fita({c:[.8,.85,.9]}),...[0,1,2,3].map(j=>NEVOA.fita({esp:0,c:j<3?[.27,.3,.35]:[.36,.39,.45],s:j*3.7}))]}],
  p(o,dt,i,u){if(!o.l)return;const T=o.e.s,s=o.t,tot=T.reduce((a,b)=>a+b),q=s/tot,d=mi(320,o.min,1-Math.pow(Math.abs(q-.52)/.52,1.4)),az=mi(o.a0,o.a1,sv(.1,.9,q));o.x=OFF.x+Math.sin(az)*d;o.z=OFF.z+Math.cos(az)*d;const k=rampa(o,[.35,.95,1,.6,0]),desce=rampa(o,[.35,1,1,.8,0]),H=125;
   // eixo do funil: torto com o vento e ondulando devagar. Desce da nuvem no começo e recolhe no fim
   const eixo=v=>{const t=1-v;return[o.x+Math.sin(s*.5+v*5)*6*t*v*2+Math.sin(s*.23+v*2)*15*v+WIND.x*v*3,H*v,o.z+Math.cos(s*.4+v*4)*5*t*v*2+WIND.z*v*3]},[tu,sa,...nu]=o.l;
   tu.p=[];for(let j=0;j<=26;j++){const v=1-j/26*Math.min(1,desce*1.02),e=eixo(v),r=3.2+3*v+22*Math.pow(v,5)+1.6*Math.pow(1-v,8)+Math.sin(v*31-s*3)*.35;tu.p.push([...e,r,k*(desce>.99?1:sv(0,3,j<26?26-j:0))*(.97-.1*(1-v))])}
   sa.p=[];const pe=sv(.8,1,desce)*k;for(let j=0;j<=7;j++){const v=j/7*.17,e=eixo(v);sa.p.push([e[0],H*v-1.5,e[2],15-6*j/7+Math.sin(s*2+j)*.7,pe*.85*(1-Math.pow(j/7,1.5))])}
   const tx=Math.cos(az),tz=-Math.sin(az),m=eixo(1);nu.forEach((f,b)=>{f.p=[];for(let j=0;j<=16;j++){const g=j/8-1,w=g*(b<3?105+b*28:60)+Math.sin(s*.05+b*2)*14;f.p.push([m[0]+tx*w,H+(b<3?8+b*13:0)+Math.sin(g*4+b*2.3+s*.07)*3,m[2]+tz*w,(b<3?24+b*5:13)*(1-.5*g*g)+Math.sin(g*6+b)*2,Math.min(1,k*1.2)*(b<3?.92:.8)*(1-Math.pow(Math.abs(g),3))])}});
   mancha(o,o.x,o.z,20,k*sv(.55,1,desce),FUNIL,[1,0,0,0]);
   // o pé levanta borrifo em volta
   if(desce>.9&&NEVOA.lista.length<330)for(let c=dt*22*k;c>0;c--)if(Math.random()<c){const a=rnd(6.283),r=rnd(7,14);NEVOA.sopra(o.x+Math.sin(a)*r,rnd(.5,3),o.z+Math.cos(a)*r,{vx:Math.cos(a)*13,vz:-Math.sin(a)*13,vy:rnd(3,9),r:rnd(1.6,3.4),dr:2.4,d:rnd(1,2),a:.7,c:[.9,.94,.97],ar:0})}
   SND.laco('ronco',k*vol(d,90)*1.1,o.x,o.z);const f=sv(230,95,d)*k;vento.k=Math.max(vento.k,f);vento.a=7*f;vento.az=az+1.1;if(f>.4&&Math.random()<dt*.4)treme('c')},
  fim(o){for(const f of o.l||[])NEVOA.tira(f)}});
 // uma onda duas vezes maior que as outras, vinda de onde vêm as ondas
 cena('onda-excepcional-rogue',{f:[o=>{const m=MAR.m,az=(m.h*m.ser>m.H?m.d:m.D),Hs=MAR.total(),T=clamp(Math.max(m.T,m.h*m.ser>m.H?m.t:0),7,13);o.az=az;o.dir=az+PI;const L=1.56*T*T*.86;o.v=L/T/2;o.H=o.alt||clamp(Hs*2.15,3.4,FB().porte<2?4.2:8.5);const s=o.e.s,D0=o.v*(s[0]+s[1]+s[2]*.45);o.w=FP.oc.solta({tipo:2,x:OFF.x+Math.sin(az)*D0,z:OFF.z+Math.cos(az)*D0,dir:o.dir,H:o.H,T,L,r0:95,dura:60,sobe:4,fi:.6,fr:.8});o.D0=D0;depois(2,()=>SND.ronca(.35))},null,null],
  p(o,dt,i,u){if(!o.w)return;const d=o.D0-o.v*o.t;{const l=d>0?d:-d,g=o.dir+(d>0?PI:0);SND.laco('ronco',sv(130,10,l)*.8*alto(),OFF.x+Math.sin(g)*l,OFF.z+Math.cos(g)*l)};if(Math.floor(o.t/4)!=o.leg&&d>8&&d<o.D0-6){o.leg=Math.floor(o.t/4);LEGENDA.diz('onda grande vindo',OFF.x-Math.sin(o.dir)*d,OFF.z-Math.cos(o.dir)*d)}
   if(d<16&&!o.q1){o.q1=1;treme('O')}if(d<2&&!o.q2){o.q2=1;SND.queda(.8,.8*alto());treme('Q');if(S.agua!==0)FP.molha(FB().porte<4?22:9,1.2);if(FB().porte<3)G.bail=clamp((G.bail||0)+.12,0,1);for(let k=0;k<90;k++)FP.pinga([rnd(-3,3),rnd(1,4),rnd(1,6)],[Math.sin(o.dir)*5+rnd(-2,2),rnd(1,6),Math.cos(o.dir)*5+rnd(-2,2)],rnd(.8,1.6))}}});
 // Redemoinho de maré: funil fundo e escuro, braços de espuma que se enrolam para dentro, a orla rasgada em volta e outros pequenos que nascem ao lado. Do barco alto ele é maior e nasce mais longe, onde a borda do próprio barco não o esconde de quem está no meio do convés
 cena('redemoinho-de-mare',{f:[o=>{const G_=FB().porte>2,L=FB().porte>3;for(let k=0;k<12;k++){if(!frente(o,L?34:G_?19:14,L?46:G_?28:24,.45+k*.15,2.5,5)){if(!k)return;o.nao=0;break}if(!FP.tapa([o.x-OFF.x,0,o.z-OFF.z]))break}o.R=rnd(5.5,8)*(G_?1.5:1);o.s=rnd()<.5?1:-1;o.w=FP.oc.solta({tipo:3,x:o.x,z:o.z,H:0,r0:o.R*.6,dura:900});o.l=[];for(let k=0;k<26;k++)o.l.push({a:rnd(6.283),r:o.R*Math.sqrt(rnd(.04,1)),m:null})}],
  p(o,dt,i){if(!o.l)return;const k=rampa(o,[.3,.8,1,.6,0]);o.w.A=-(.3+.07*o.R)*k;mancha(o,o.x,o.z,o.R*1.12,k,FUNIL,[o.s,0,0,0]);if(i==1&&!o.av&&sky.night<.4)o.av=aves(o,6,o.x,o.z,{r:o.R+2,alt:6});if(o.av&&i==2)o.av.merg=.08;
   if(i<4&&Math.random()<dt*.9*k){const a=rnd(6.283),r=o.R*rnd(1.5,2.6),x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r;if(agua(x-OFF.x,z-OFF.z,1))rnd()<.5?SIN.redemoinho(x,z,rnd(.6,1.5),.9*k):ferve(x,z,1.2,1,.35,0)}
   SND.laco('ronco',k*vol(dist(o.x,o.z),o.R*1.6)*.5,o.x,o.z);
   for(const q of o.l){const w=1.9*k*o.s/Math.max(.35,q.r/o.R*1.4+.15);q.a+=w*dt*.6;q.r-=dt*.32*k;if(q.r<.5)q.r=o.R*rnd(.8,1);if(!q.m||q.m.t>=q.m.d-.05||!SIN.lista.includes(q.m))q.m=SIN.espuma(o.x,o.z,rnd(.35,.85),rnd(3,6),.75*k);const m=q.m;m.x=o.x+Math.sin(q.a)*q.r;m.z=o.z+Math.cos(q.a)*q.r;m.giro=-q.a;m.along=.4;m.a=.85*k}
   if(!o.c1&&k>.6){o.c1=coisa(o,'toras',o.x+o.R,o.z,{e:.6,mole:1,vx:0,vz:0});o.ca=0}if(o.c1){o.ca+=dt*.5*o.s*k;const r=o.R*(.75-.3*sv(0,60,o.t));o.c1.x=o.x+Math.sin(o.ca)*r;o.c1.z=o.z+Math.cos(o.ca)*r;o.c1.g=o.ca+1.5}
   // puxa o bote de lado e um pouco para dentro
   if(FB().remo){const dx=o.x-OFF.x,dz=o.z-OFF.z,d=Math.hypot(dx,dz)||1,f=k*150*Math.exp(-Math.pow(d/(o.R*1.7),2));if(f>2)FP.barco.forca(0,0,.6,(-dz/d*o.s+dx/d*.45)*f,0,(dx/d*o.s+dz/d*.45)*f)}},fim(o){if(o.w)o.w.t=o.w.dura}});
 cena('neblina-maritima',{f:[o=>{CLIMA.evento('neblina',{d:o.e.s.reduce((a,b)=>a+b),f:.95});o.bz=rnd(9,16);o.az=olhar()+rnd(-1,1)},null,o=>{o.dist=0;if(frente(o,24,34,.4,2)){const h=o.az+PI/2*(rnd()<.5?1:-1);o.bc=coisa(o,'barco',o.x-Math.sin(h)*34,o.z-Math.cos(h)*34,{g:h,vx:Math.sin(h)*1.7,vz:Math.cos(h)*1.7,vg:0,luz:[{p:[0,3,0],f:6,c:[1,.85,.6]}],so:1})}o.nao=0}],
  p(o,dt,i){if((o.bz-=dt)<0&&i<4){o.bz=rnd(17,26);const a=o.az+Math.sin(o.t*.05)*.4;SND.em(OFF.x+Math.sin(a)*90,OFF.z+Math.cos(a)*90,()=>SND.buzina(rnd(.25,.5),i==2?0:1))}if(o.bc){SND.laco('motor',vol(dist(o.bc.x,o.bc.z),14),o.bc.x,o.bc.z,{rpm:900,cil:2,pas:3});if(!o.si&&dist(o.bc.x,o.bc.z)<26){o.si=1;ouve(o.bc.x,o.bc.z,()=>SND.sino(.6))}}}});
 cena('raio-perto',{f:[o=>{o.dist=0;frente(o,150,280,.5,0);o.nao=0;if(o.x===undefined){const p=pelo(o,olhar(),200);o.x=p[0];o.z=p[1]}},o=>{},o=>{const d=dist(o.x,o.z);CLIMA.raios.push({km:.4,a:rumo(o.x,o.z),x:rnd()});ouve(o.x,o.z,()=>{SND.estalo(alto());treme('Q')});for(let k=0;k<26;k++)NEVOA.sopra(o.x+rnd(-4,4),rnd(0,6),o.z+rnd(-4,4),{vy:rnd(3,12),r:rnd(1.5,4),dr:2.4,d:rnd(2,5),a:.7,c:[.95,.97,1]});FP.oc.solta({x:o.x,z:o.z,H:.5,fr:6,fi:1})}],
  // antes de cair, a ponta da vara zumbe
  p(o,dt,i,u){if(i==1)SND.laco('chiado',sv(.3,1,u)*.5);if(i==1&&u>.6&&Math.random()<dt*3)treme('n')}});
 cena('fogo-de-santelmo',{p(o,dt,i){const k=rampa(o,[.3,.8,1,.6,0]);SND.laco('chiado',k*.32);if(NEVOA.lista.length>420)return;const h=FP.mao,p=[h.P[0]+h.D[0]*ROD.L,h.P[1]+h.D[1]*ROD.L,h.P[2]+h.D[2]*ROD.L],q=(p,r)=>NEVOA.sopra(p[0]+OFF.x+rnd(-.02,.02),p[1]+rnd(0,.06),p[2]+OFF.z+rnd(-.02,.02),{vy:rnd(.1,.5),r:rnd(.02,.05)*r,dr:.05*r,d:rnd(.12,.3),a:.9*k,c:[.55,.6,1],em:1,ar:.1});const t=ROD.tip?ROD.tip():p;for(let c=dt*46*k;c>0;c--)if(Math.random()<c){q(t,1);const m=FP.mastro();if(m)q(m,2.4)}}});
 cena('aurora',{p(o){FP.EFE.aur=rampa(o,[.25,.7,1,.6,0])},fim(){FP.EFE.aur=0}});
 // quanto a terra e o gelo parados sobem no céu, de 5 em 5 graus em volta do barco, medido de 10 em 10 (altura dividida pela distância). O paredão de gelo conta mais do que mede: gelo na frente de gelo some. Placa baixa não conta
 function serra(){const o=new Float32Array(72);if(typeof CENARIO=='undefined'||!CENARIO.tem(E.id))return o;const L=CENARIO.lugar(E.id);for(let k=0;k<72;k+=2){const s=Math.sin((k+1)*PI/36),c=Math.cos((k+1)*PI/36);for(let r=50;r<1300;r*=1.16){const x=OFF.x+s*r,z=OFF.z+c*r,f=-CENARIO.fundo(x,z);o[k]=Math.max(o[k],(f>0?f:CENARIO.terra(x,z)&&!L.bat.some(b=>Math.hypot(x-b.x,z-b.z)<=b.r)?70:0)/r)}o[k+1]=o[k]}
  for(const m of L.moveis)if(m.malha=='gelo'){const k=((rumo(m.x,m.z)*36/PI|0)+144)%72;for(const j of[71,0,1])o[(k+j)%72]=Math.max(o[(k+j)%72],.07)}return o}
 // onde o iceberg fica inteiro à vista: água livre em volta dele, nenhuma terra na frente e o mínimo dela atrás. Entre dois lugares parecidos, o mais perto de para onde se olha. Devolve [nota, x, z, rumo, distância, quanto da altura dele tem terra atrás, giro], e a menor nota é a melhor
 function aoLargo(o,a,b,e,ey,C){const v0=olhar(),fu=(x,z)=>typeof CENARIO!='undefined'&&CENARIO.tem(E.id)?CENARIO.fundo(x+OFF.x,z+OFF.z)>4:agua(x,z,4);let m=null;for(let i=0;i<150;i++){const v=i<90?rnd(-1,1):(i&1?1:-1)*(1+(i-90)*.026),az=v0+v,d=o.dist||Math.max(rnd(a,b),e*1.15+58),s=Math.sin(az),c=Math.cos(az),x=s*d,z=c*d,w=Math.atan(e*1.2/d)+.1,g=Math.abs(v);
   // a nota sai barata: só confere a água de quem ganharia do melhor até aqui
   let t=0;for(let l=-w;l<=w;l+=.06)t=Math.max(t,C[((Math.floor((az+l)*36/PI)%72)+72)%72]);const q=t/(ey/d),n=3*q+Math.max(0,q-.35)*7+g*1.1+Math.max(0,g-.9)*2.2;if(m&&n>=m[0])continue;let ok=agua(x,z,10);
   for(let q=0;ok&&q<12;q++){const s=Math.sin(q*.524),c=Math.cos(q*.524);ok=agua(x+s*(e*1.12+5),z+c*(e*1.12+5),8)&&agua(x+s*e*.6,z+c*e*.6,8)&&fu(x+s*(e*1.15+24),z+c*(e*1.15+24))}
   for(const l of[-w,0,w])for(let r=40;ok&&r<d-e;r+=12)ok=fu(Math.sin(az+l)*r,Math.cos(az+l)*r);if(ok)m=[n,x,z,az,d,q,g]}return m}
 cena('iceberg',{ini(o){o.C=serra()},f:[o=>{const q=o.dist,C=o.C;let k,e,ey,m=null;
   // três tentativas, cada uma com um gelo: perto, mais longe e maior, e um de pico, que passa por cima da terra de trás (a mesa é baixa)
   for(const[i,a,b,z]of[[0,105,160,1],[1,150,205,1.35],[2,105,160,1]]){if(m&&m[0]<1.7)break;const K=i>1?'gelo1':pick(['gelo0','gelo1','gelo2']),r=rnd(26,40)*z*(K=='gelo2'?1.3:1),h=r*(K=='gelo2'?.52:rnd(.85,1.2)),v=aoLargo(o,a,b,r,h,C);if(v&&(!m||v[0]<m[0])||!k){m=v;k=K;e=r;ey=h}}
   if(m){o.x=m[1]+OFF.x;o.z=m[2]+OFF.z;o.az=m[3];o.d=m[4];o.nota=m}else if(!frente(o,q||130,q||200,.4,10,MARGEM.on?0:45))return;o.G=coisa(o,k,o.x,o.z,{e,ey,vg:.002,vx:WIND.x*.008,vz:WIND.z*.008,longe:2500});o.e0=e;for(let j=0;j<16;j++){const a=rnd(6.283),r=e*1.1+rnd(4,70),x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r;if(agua(x-OFF.x,z-OFF.z,3)&&dist(x,z)>26)coisa(o,'placa',x,z,{e:rnd(1,3.4),...deriva(.3)})}},o=>{ouve(o.x,o.z,d=>SND.gelo(vol(d,90)))},
   // um pedaço se solta: primeiro se vê, depois se ouve, por último chega a onda
   o=>{const a=rumo(o.x,o.z)+PI+rnd(-.6,.6),r=o.e0*.93,x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r,m=Math.min(o.e0,o.G.ey);o.p=coisa(o,'gelo1',x,z,{e:m*.26,ey:m*.42,y:m*.52,mole:1,vx:0,vz:0});o.vy=0},null,o=>ouve(o.x,o.z,d=>SND.gelo(vol(d,70)*.6))],
  p(o,dt,i,u){if(Math.random()<dt*.06)ouve(o.x,o.z,d=>SND.gelo(vol(d,60)*rnd(.3,.8)));const p=o.p;if(p&&!o.caiu){o.vy-=9.8*dt;p.y+=o.vy*dt;p.tomba-=dt*.4;if(p.y<0){o.caiu=1;const d=dist(p.x,p.z),w=FP.oc.solta({x:p.x,z:p.z,H:2.6,r0:o.e0*.5,T:5,L:36,fr:o.e0*.5,fi:1,dura:140});for(let k=0;k<70;k++)NEVOA.sopra(p.x+rnd(-7,7),rnd(0,3),p.z+rnd(-7,7),{vx:rnd(-5,5),vy:rnd(6,17),vz:rnd(-5,5),g:9.8,r:rnd(1,3),dr:1.4,d:rnd(2,3.6),a:.85,ar:.1});ouve(p.x,p.z,d=>{SND.gelo(1*vol(d,90));SND.queda(1,vol(d,90)*alto())});depois((d-6)/w.v,()=>treme('O'))}}else if(p){p.y+=(-o.e0*.05*Math.cos(o.t*.8)*Math.exp(-o.ti*.05)-p.y)*dt*.8}}});
 cena('erupcao-submarina',{f:[o=>{o.dist=0;if(!frente(o,230,330,.35,20,MARGEM.on?0:40))return;o.n=0},o=>{o.b1=1},null,null,null],
  p(o,dt,i){if(o.x===undefined)return;const k=rampa(o,[.12,.45,1,.5,0]),d=dist(o.x,o.z);mancha(o,o.x,o.z,mi(20,130,sv(0,60,o.t)),Math.min(1,k*1.6),[.36,.44,.3,.6]);SND.laco('ronco',k*vol(d,170)*.9,o.x,o.z);
   if(NEVOA.lista.length<520)for(let c=dt*(8+44*k);c>0;c--)if(Math.random()<c){const q=Math.random();if(q<.6)NEVOA.sopra(o.x+rnd(-9,9),rnd(0,8),o.z+rnd(-9,9),{vx:rnd(-2,2),vy:rnd(12,34)*(.4+.6*k),vz:rnd(-2,2),r:rnd(5,9),dr:4.6,d:rnd(5,10),a:.85,c:q<.2?[.42,.41,.42]:[.86,.89,.92],ar:.12});else NEVOA.sopra(o.x+rnd(-7,7),1,o.z+rnd(-7,7),{vx:rnd(-13,13),vy:rnd(16,40)*k,vz:rnd(-13,13),g:9.8,r:rnd(1,2.6),dr:.7,d:rnd(3,6),a:.95,c:[.16,.15,.17],ar:.05})}
   if(i==2&&(o.n-=dt)<0){o.n=rnd(5,9);const w=FP.oc.solta({x:o.x,z:o.z,H:3.2,r0:40,T:6,L:50,fr:26,fi:1,dura:160});ouve(o.x,o.z,()=>{SND.boom(.9);treme('Q')});depois((d-10)/w.v,()=>treme('O'));if(sky.night>.4)sky.fl=Math.max(sky.fl,.4*S.clarao)}
   // depois vem a pedra-pomes boiando
   if(i>2&&Math.random()<dt*4){const a=rnd(6.283),r=rnd(4,40);SIN.poe(SIN.ALGA,OFF.x+Math.sin(a)*r,OFF.z+Math.cos(a)*r,{r:rnd(.2,.6),d:40,a:1,giro:rnd(6.28),t:0,cinza:1,...deriva()})}}});
 // Mar de tempestade distante: dia limpo, pouco vento e uma ondulação comprida que chega em séries. No rumo dela, a nuvem da tempestade deitada no horizonte; as aves passam fugindo e o mar traz folha e pau arrancados de longe
 cena('mar-de-tempestade-distante',{f:[o=>{CLIMA.evento('limpo',{d:o.e.s.reduce((a,b)=>a+b)});fora.h=rnd(2.3,3.1);fora.t=rnd(11,13.5);fora.d=-.3+(MARGEM.on?MARGEM.GIRO:0)+rnd(-.5,.5);o.ban=FP.EFE.ban={x:Math.sin(fora.d),z:Math.cos(fora.d),alt:.17,f:0};o.g=[]},o=>{if(sky.night<.5)for(let k=0;k<2;k++){const a=fora.d+rnd(-.35,.35),d=70+k*45,g=aves(o,7,OFF.x+Math.sin(a)*d,OFF.z+Math.cos(a)*d,{r:12,alt:9,asa:.8});g.vai=fora.d+PI+rnd(-.3,.3);o.g.push(g)}}],
  p(o,dt,i){const k=rampa(o,[.5,1,1,.6,0]);fora.k=k*(.76+.24*Math.sin(o.t*6.283/(fora.t*8)));o.ban.f=.85*k;SND.laco('ronco',fora.k*.12);
   for(const g of o.g)if(g.fica){g.x+=Math.sin(g.vai)*dt*4.2;g.z+=Math.cos(g.vai)*dt*4.2;if(dist(g.x,g.z)>150&&i>1)solta(g)}
   if(i>0&&i<4&&Math.random()<dt*.5*k){const p=pelo(o,fora.d+rnd(-1.1,1.1),rnd(14,60));if(agua(p[0]-OFF.x,p[1]-OFF.z,1)){if(rnd()<.12&&o.c.length<3)coisa(o,'toras',p[0],p[1],{e:rnd(.5,1.1),mole:1});else SIN.poe(SIN.ALGA,p[0],p[1],{r:rnd(.4,1),d:50,a:.9,giro:rnd(6.28),...deriva(.4)})}}},fim(o){fora.k=0;if(FP.EFE.ban==o.ban)FP.EFE.ban=null}});
 cena('mare-vazante-forte',{f:[o=>{o.n=0}],p(o,dt,i){const k=rampa(o,[.4,1,1,.6,0]);corre=1+.7*k;const c=NAV.corrente(),v=Math.hypot(c[0],c[1])||.1,h=Math.atan2(c[0],c[1]);SND.laco('ronco',k*.16);o.n+=dt*(5+k*8);while(o.n>1){o.n--;const a=rnd(6.283),r=rnd(3,34),x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r;if(!agua(x-OFF.x,z-OFF.z,.4))continue;const f=v*rnd(1.2,2.2)+.25;if(rnd()<.86)SIN.espuma(x,z,rnd(.3,.8),rnd(3,6),.6*k,{along:.22,giro:PI/2-h,vx:Math.sin(h)*f,vz:Math.cos(h)*f,c:.05});else SIN.redemoinho(x,z,rnd(.3,.8),.8*k)}if(Math.random()<dt*.06&&o.c.length<4){const p=pelo(o,h+PI+rnd(-.5,.5),rnd(18,30));if(agua(p[0]-OFF.x,p[1]-OFF.z,.6))coisa(o,'toras',p[0],p[1],{e:rnd(.4,.8),vx:c[0]*1.6,vz:c[1]*1.6})}},fim(){corre=1}});
 // Fileiras de crista branca quebrando num banco: a água ali é mais rasa e a areia levantada a deixa parda. A espuma da água é desenhada pelo mar (nog) e a crista de verdade (onda solta) sai no mesmo compasso: 26 m entre fileiras, uma a cada 8 s
 cena('arrebentacao-em-barra',{f:[o=>{o.dist=0;const m=MAR.m;o.dir=m.d+PI;for(let k=0;k<30;k++){const az=olhar()+rnd(-.7-k*.05,.7+k*.05),d=FB().porte>2?rnd(46,62):rnd(40,52);if((k>21||!FP.tapa([Math.sin(az)*d,0,Math.cos(az)*d]))&&MARGEM.livre(Math.sin(az)*d,Math.cos(az)*d,.8)){o.x=OFF.x+Math.sin(az)*d;o.z=OFF.z+Math.cos(az)*d;return}}o.nao=1},o=>{if(sky.night<.4)o.av=aves(o,6,o.x,o.z,{r:14,alt:7})}],
  p(o,dt,i){const k=rampa(o,[.5,.9,1,.7,0]),T=8,L=26,s=Math.sin(o.dir),c=Math.cos(o.dir);mancha(o,o.x,o.z,FB().porte>2?38:33,k*.9,S.env?AREIA:LAMA,[0,0,s*(.4+.6*k),c*(.4+.6*k)]);o.n=(o.n||0)-dt;if(o.n<0&&k>.05){o.n=T*rnd(1,1.2);const w=rnd(17,28),l=rnd(-9,9),f=.95+G.t%600/T,u0=L*(f-Math.floor(f))-20;
    FP.oc.solta({tipo:2,x:o.x+s*u0,z:o.z+c*u0,dir:o.dir,H:(1.2+.8*k)*Math.max(1,MAR.m.H||1),T,L,r0:w,dura:15,sobe:1.2,fr:1.1});
    for(let q=0;q<44*k+8;q++){const u=l+rnd(-w,w),f=rnd(0,7);depois(f,()=>{const a=u0+L/T*f+rnd(-1,1),x=o.x+c*u+s*a,z=o.z-s*u+c*a;if(q%3==0)SIN.espuma(x,z,rnd(1.6,3.2),rnd(4,7),1,{vx:s*1.4,vz:c*1.4,c:.3});NEVOA.sopra(x,.8,z,{vx:s*3.2,vz:c*3.2,vy:rnd(1.8,4.6),g:3.4,r:rnd(.9,2.1),dr:1.2,d:rnd(1.1,2),a:.95,ar:.25})})}ouve(o.x,o.z,d=>SND.rebenta(vol(d,60)*k))}}});
 cena('chuva-forte-e-rajada',{f:[o=>{const s=o.e.s;CLIMA.evento('pancada',{s:s[0]+s[1]*.8,d:s[1]*.2+s[2]+s[3]*.5,f:rnd(.75,1),dir:CLIMA.e.D+rnd(-1,1)})}]});

 // ---- gente e coisas
 // na baía o canal é estreito e faz curva: procura em todas as direções uma reta funda que passe entre 55 e 190 m do barco. Devolve o rumo, o meio da reta e a menor distância
 function canal(R){const L=[],ol=olhar(),v=a=>Math.abs(Math.atan2(Math.sin(a-ol),Math.cos(a-ol))),N=36*32*3,r0=rnd(N)|0;for(let i=0;i<N&&L.length<8;i++){const k=(i*1009+r0)%N,h=(k%36)*PI/18,j=(k/36|0)%32,e=(j<16?1:-1)*(55+j%16*9),m=((k/1152|0)-1)*90,s=Math.sin(h),c=Math.cos(h),x=c*e+s*m,z=-s*e+c*m;let bom=true;
   for(let u=0;u<=R&&bom;u+=22)for(const w of[u,-u])if(MARGEM.fundo(x+s*w,z+c*w)<(u<R*.67?6.5:3.5)){bom=false;break}if(bom)L.push({h,x,z,m,d:Math.abs(e),n:v(Math.atan2(c*e-s*230,-s*e-c*230))-.6*v(Math.atan2(c*e,-s*e))+rnd(.7)})}return L.sort((a,b)=>b.n-a.n)[0]}
 cena('navio-mercante-e-esteira',{f:[o=>{const q=o.dist,R=o.id=='nevoeiro-com-trafego'?220:330;o.dist=0;
   // precisa de um caminho reto e fundo que passe ao largo. Na neblina da baía basta um pedaço menor: ele sai do branco. Fora dela confere o caminho inteiro, senão ele entra numa ilha
   const M=MARGEM.on,R2=o.id=='nevoeiro-com-trafego'?420:R,C=M?canal(R):null;for(let k=0;k<(M?C?1:0:90);k++){const lg=k>30,ab=.5+k*.045,az=olhar()+rnd(-ab,ab),d=C?C.d:lg?rnd(100,290):(q||rnd(120,190))*(k>40?.75:1),g=lg?.5:.25,h=C?C.h:az+PI/2*(k%2?1:-1)+rnd(-g,g),x=C?C.x:Math.sin(az)*d,z=C?C.z:Math.cos(az)*d;let bom=true;for(let u=-R2;u<=R2&&bom&&!C;u+=22)if(!MARGEM.livre(x+Math.sin(h)*u,z+Math.cos(h)*u,6))bom=false;if(!bom)continue;
    const T=o.e.s[0]+o.e.s[1]+o.e.s[2]*.4,v=6.65,l=C?Math.min(v*T+C.m,R-20):Math.min(v*T,420);o.h=h;o.N=coisa(o,'navio',x+OFF.x-Math.sin(h)*l,z+OFF.z-Math.cos(h)*l,{g:h,vx:Math.sin(h)*v,vz:Math.cos(h)*v,vg:0,longe:2500,so:1,luz:[{p:[0,38,-67],f:150,c:[1,.96,.86]},{p:[-11,20,-60],f:60,c:[1,.3,.2]},{p:[11,20,-60],f:60,c:[.3,1,.5]}]});o.w=FP.oc.solta({tipo:1,x:o.N.x,z:o.N.z,dir:h,H:1.15,r0:30,mx:Math.sin(h)*v,mz:Math.cos(h)*v,dura:o.e.s.reduce((a,b)=>a+b)+40,fr:16});o.dn=d;return}o.nao=1},null,o=>{ouve(o.N.x,o.N.z,d=>SND.buzina(vol(d,150),1))}],
  p(o){if(!o.N)return;const d=dist(o.N.x,o.N.z);SND.laco('motor',vol(d,70)*1.3,o.N.x,o.N.z,{rpm:640,cil:6,red:4,pas:5,corte:210});if(d<o.dn*1.35&&!o.av1){o.av1=1;treme('O')}},fim(o){if(o.N)o.N.vai=1}});
 cena('rede-a-deriva',{f:[o=>{if(!frente(o,14,24,.45,1.5))return;const h=rnd(6.283);o.l=[];for(let k=-6;k<=6;k++){const x=o.x+Math.sin(h)*k*1.7+Math.sin(k*1.3)*.8,z=o.z+Math.cos(h)*k*1.7+Math.cos(k)*.8;o.l.push(SIN.poe(SIN.REDEP,x,z,{r:1.25,d:900,a:.9,giro:rnd(6.28),...deriva(.5)}));coisa(o,Math.abs(k)==6?'baliza':'bolinha',x,z,{...deriva(.5),mole:1,e:Math.abs(k)==6?1:1.7})}}],p(o,dt){if(!o.l)return;if(o.pego){for(const m of o.l)m.a=Math.max(0,m.a-dt);return}o.x=o.l[6].x;o.z=o.l[6].z},
  enrosca:(o,x,z)=>!o.pego&&(o.l||[]).some(m=>Math.hypot(m.x-x,m.z-z)<1.3)?1:0,alvo:o=>o.l&&!o.pego&&dist(o.x,o.z)<(!FB().remo?26:7.5)?{x:o.x,z:o.z,y:.2}:null,
  usa(o){o.pego=1;o.c.forEach(c=>c.vai=2);SND.agua(1);SND.grab();VIDA.ganha(6);toast('Você tirou a rede do mar. Fama +6 e '+fmt(ECON.ajuda(30))+' moedas pela rede.','hot');D.pula(o.e,4)}});
 cena('destroco-flutuante',{f:[o=>{if(!frente(o,10,22,.55,1))return;o.k=coisa(o,'toras',o.x,o.z,{e:rnd(.8,1.3)})}],p(o,dt,i){if(o.k&&Math.random()<dt*.5){const a=rnd(6.283);SIN.anel(o.k.x+Math.sin(a)*2.4,o.k.z+Math.cos(a)*2.4,.7,1.5,.7);if(rnd()<.12)SIN.salto(o.k.x+rnd(-3,3),o.k.z+rnd(-3,3))}}});
 // Boia inclinado: uma ponta para fora, com as portas, a ferrugem e a craca de meses no mar; a outra ponta some debaixo da água, e é aí que mora o perigo
 cena('conteiner-a-deriva',{f:[o=>{if(!perto(o,...(FB().porte>2?[15,18]:[10,14]),.45,3,6,.8,FB().porte>2?5:2))return;const v=semVir(deriva(.5),o.x,o.z);o.k=coisa(o,'conteiner',o.x,o.z,{...v,g:o.az+PI+rnd(.45,.8)*(rnd()<.5?1:-1),y:-.62,vg:rnd(-.006,.006),tomba:rnd(.12,.2)*(rnd()<.5?1:-1),pe:.2});o.f=rnd(6);o.n=0}],
  // o ar preso dentro faz ele subir e descer devagar, e a onda lava o teto
  p(o,dt){const k=o.k;if(!k)return;const w=.95;k.pe=.2+.045*Math.sin(o.t*w+o.f);k.y=-.62+.14*Math.sin(o.t*w*.8+o.f+1);if(Math.random()<dt*.22)ouve(k.x,k.z,d=>SND.metal(vol(d,22)));
   if((o.n-=dt)<0){o.n=rnd(.25,.6);const s=Math.sin(k.g),c=Math.cos(k.g),u=rnd(-3,4.6),l=(rnd()<.5?1:-1)*1.35,x=k.x+s*u+c*l,z=k.z+c*u-s*l;SIN.espuma(x,z,rnd(.4,.9),rnd(1.6,3),.8);if(rnd()<.35)gotas(x,z,4,1.5);if(rnd()<.25)SIN.anel(x,z,1.2,1.8,.6)}}});
 // o mastro só aparece onde é raso. No fundo, o que se vê são bolhas e uma película na água
 cena('naufragio-submerso',{f:[o=>{const r=(MARGEM.on?MARGEM.fundo(0,0):PROF[S.env])<33;if(!frente(o,12,24,.5,2))return;if(r)o.k=coisa(o,'mastro',o.x,o.z,{vx:0,vz:0,vg:0});o.r=r},o=>{if(sky.night<.5)o.av=aves(o,3,o.x,o.z,{r:3.5,alt:o.r?4.5:7})},null,null,o=>solta(o.av)],p(o,dt,i){if(o.x===undefined)return;if(Math.random()<dt*1.1)SIN.bolhas(o.x+rnd(-3,3),o.z+rnd(-3,3),rnd(.25,.6),1);if(Math.random()<dt*.35)SIN.espuma(o.x+rnd(-4,4),o.z+rnd(-4,4),rnd(.8,1.6),rnd(5,9),.3,{...deriva(.4)});if(i==2&&Math.random()<dt*.4)SIN.anel(o.x+rnd(-5,5),o.z+rnd(-5,5),1,1.7,.7);if(o.k&&Math.random()<dt*.12)ouve(o.x,o.z,d=>SND.madeira(vol(d,16)))}});
 const PISCA={p:[0,3.3,0],f:26,c:[1,.25,.18],pisca:1.7};
 cena('boia-de-navegacao',{f:[o=>{if(!frente(o,18,34,.5,2.5))return;o.k=coisa(o,'boiaN',o.x,o.z,{vx:0,vz:0,vg:.02,luz:[{...PISCA}]})}],p(o,dt){if(!o.k)return;const w=FP.agua(o.k.x-OFF.x,o.k.z-OFF.z),v=Math.hypot(w.ix,w.iz);if((o.si=(o.si||0)-dt)<0&&Math.random()<dt*(.12+v*3)){o.si=1.6;ouve(o.k.x,o.k.z,d=>SND.sino(vol(d,30)))}}});
 cena('boia-de-pesquisa',{f:[o=>{if(!frente(o,14,28,.5,3))return;o.k=coisa(o,'boiaP',o.x,o.z,{vx:0,vz:0,vg:.02,luz:[{p:[0,2.8,0],f:16,c:[1,.86,.4],pisca:1.1}]})}],alvo:o=>o.k&&!o.lida&&dist(o.k.x,o.k.z)<(!FB().remo?30:8)?{x:o.k.x,z:o.k.z,y:2.2}:null,usa(o){o.lida=1;SND.radio(.4);VIDA.ganha(4);toast('Você anotou os números da boia para os cientistas. Fama +4','hot')}});
 cena('embarcacao-pedindo-socorro',{f:[o=>{SND.radio(.5);if(!frente(o,!FB().remo?26:20,!FB().remo?40:34,.4,1.6,3))return;o.k=coisa(o,'barco',o.x,o.z,{vg:.02,luz:[{p:[0,3,0],f:20,c:[1,.4,.2],pisca:2}]});o.n=0}],
  p(o,dt,i){const k=o.k;if(!k)return;if(!o.ok){const p=[k.x+Math.sin(k.g)*-1.5,1.4,k.z+Math.cos(k.g)*-1.5];if(i<4&&Math.random()<dt*13)NEVOA.sopra(p[0]+rnd(-.2,.2),p[1],p[2]+rnd(-.2,.2),{vy:rnd(1,2),r:rnd(.25,.5),dr:.75,d:rnd(3,5.5),a:.75,c:[1,.42,.16],ar:.7});if((o.n-=dt)<0&&i<4){o.n=rnd(8,14);SND.radio(.28)}
    // sem remo quem vem é ele: a corrente o traz até perto. E a cena espera por quem está remando para ajudar
    if(!FB().remo&&i<3){const d=dist(k.x,k.z);if(d>15){k.x+=(OFF.x-k.x)/d*dt*.35;k.z+=(OFF.z-k.z)/d*dt*.35}}o.segura=i==2&&o.t<240&&FB().remo&&remada>.2?1:0}
   else{SND.laco('motor',vol(dist(k.x,k.z),16),k.x,k.z,{rpm:900+(o.vv||0)*500,cil:2});const v=Math.min(3.2,(o.vv=(o.vv||0)+dt*.5));k.vx=Math.sin(k.g)*v;k.vz=Math.cos(k.g)*v;if(Math.random()<dt*8)SIN.espuma(k.x-Math.sin(k.g)*3.6,k.z-Math.cos(k.g)*3.6,.5,2.6,.8)}},
  alvo:o=>o.k&&!o.ok&&dist(o.k.x,o.k.z)<(!FB().remo?20:8)?{x:o.k.x,z:o.k.z,y:1.4}:null,
  usa(o){o.ok=1;o.k.vg=.05;SND.coin();VIDA.ganha(12);toast('Você ajudou o barco a voltar para casa. Fama +12 e '+fmt(ECON.ajuda(120))+' moedas de agradecimento.','hot');depois(4,()=>{o.k.vg=0;SND.buzina(.3,0)});D.pula(o.e,3);save();hud()}});

 // ---------- Visitas: os gigantes que não têm um acontecimento só deles ----------
 // e: onde vive; m: meses. n: quantos juntos; faz: o que mostra; d: distância; esc: tamanho. Lugar e época aproximados a partir de docs/gigantes.json
 const VIS={
  'balaenoptera-musculus':{e:[9,11,12,14,16,17],d:[55,110]},'balaenoptera-physalus':{e:[5,9,10,14,16],d:[45,95]},'balaenoptera-borealis':{e:[5,9,13,14],d:[45,90]},'balaenoptera-acutorostrata':{e:[5,13,14,15],d:[25,60]},'balaenoptera-bonaerensis':{e:[16],d:[20,55]},'balaenoptera-edeni':{e:[4,5,7,8,11,12],d:[28,65]},
  'eschrichtius-robustus':{e:[13],m:[11,12,1,2,3,4,5],d:[25,60]},'eubalaena-australis':{e:[7,9,16,17],m:[6,7,8,9,10,11],d:[18,48],faz:['respira','nadadeira','cauda']},'eubalaena-glacialis':{e:[14],d:[25,60],faz:['respira','cauda']},'balaena-mysticetus':{e:[15],d:[30,70]},
  'physeter-macrocephalus':{e:[5,6,8,9,10,11,12,13],d:[35,80]},'orcinus-orca':{e:[12,13,14,15,16,17,9],n:4,d:[22,55],faz:['respira','respira','espia']},'pseudorca-crassidens':{e:[5,6,8,11,12,13,17],n:5,d:[18,45],faz:['respira','salta']},'globicephala-melas':{e:[9,10,14,16],n:6,d:[18,45]},'delphinapterus-leucas':{e:[15],n:5,d:[14,34]},'monodon-monoceros':{e:[15],n:4,d:[18,40]},
  'tursiops-truncatus':{e:[4,5,7,8,9,10,11,13,17],n:4,d:[10,30],faz:['respira','salta','proa']},'stenella-longirostris':{e:[4,8,11,12],n:7,d:[12,34],faz:['respira','salta']},'stenella-frontalis':{e:[4,5,7,8],n:5,d:[8,28],faz:['respira','proa','salta']},'sotalia-guianensis':{e:[0,1,7],n:3,d:[11,28],faz:['respira']},'delphinus-delphis':{e:[5,9,10,13,14,17],n:8,d:[12,36],faz:['respira','salta','proa']},
  'phoca-vitulina':{e:[13,14,15],n:2,d:[9,22],faz:['flutua']},'mirounga-leonina':{e:[16],n:1,d:[14,30],faz:['flutua']},'hydrurga-leptonyx':{e:[16],n:1,d:[9,24],faz:['flutua']},'otaria-flavescens':{e:[7],m:[5,6,7,8,9,10],n:2,d:[9,24],faz:['flutua']},'zalophus-californianus':{e:[12],n:2,d:[9,24],faz:['flutua','salta']},'odobenus-rosmarus':{e:[15],n:3,d:[14,32],faz:['flutua']},
  'dermochelys-coriacea':{e:[4,5,7,8,9,11,12,14,17],d:[8,18],faz:['sobe']},'chelonia-mydas':{e:[0,4,7,8,9,10,11,12,17],d:[6,14],faz:['sobe']},'caretta-caretta':{e:[5,7,8,9,10,13,17],d:[6,15],faz:['sobe']},'eretmochelys-imbricata':{e:[4,8,11,12,17],d:[6,13],faz:['sobe']},'lepidochelys-olivacea':{e:[5,7,9,11,12],d:[6,14],faz:['sobe']},
  'rhincodon-typus':{e:[4,5,8,11,12,13,17],d:[14,28],faz:['lado']},'carcharodon-carcharias':{e:[9,10,13,17],d:[9,20],faz:['ronda3']},'mobula-birostris':{e:[4,7,8,11,12,17],d:[8,20],faz:['asas']},'mola-mola':{e:[5,7,9,10,13,14,17],d:[8,18],faz:['flutua']},
  'architeuthis-dux':{e:[5,6,13,14],d:[9,18],faz:['jato'],noite:1,raro:5},'mesonychoteuthis-hamiltoni':{e:[16],d:[9,18],faz:['jato'],noite:1,raro:4},'diomedea-exulans':{e:[9,16,17],d:[18,30],faz:['plana']},'sula-leucogaster':{e:[4,5,7,8,11,12],d:[10,22],faz:['ronda','mergulha'],n:2},'spheniscus-magellanicus':{e:[7],m:[6,7,8,9],n:3,d:[7,18],faz:['pula','flutua']},
  'megaptera-novaeangliae':{e:Object.keys(EVENTOS.JUB).map(Number),jub:1,d:[45,90],faz:['respira']}};
 const vive=(id,c)=>{const v=VIS[id];return v.e.includes(c.env)&&(!v.m||v.m.includes(c.mes))&&(!v.jub||EVENTOS.JUB[c.env].includes(c.mes))&&(!v.noite||c.hora>19.5||c.hora<4.5)};
 // de vez em quando alguém passa. Quem ainda não foi visto tem preferência
 function chega(id){const v=VIS[id],o={e:{s:[8,20,40,10,8],i:0},b:[],c:[],t:0,id,v},n=v.n||1,ave=id=='diomedea-exulans'||id=='sula-leucogaster';if(BICHOS.pronto&&!BICHOS.pronto(id)){BICHOS.chama(id);return null}o.dist=pede.v||0;if(!frente(o,v.d[0],v.d[1],.55,id.includes('sotalia')||id.includes('chelonia')?1.5:3,MARGEM.on||ave?0:v.d[0]>40?22:10))return null;
  const h=o.az+PI/2*(rnd()<.5?1:-1)+rnd(-.35,.35);o.h=h;o.g=n>1?bando(o,id,n,{x:o.x-Math.sin(h)*12,z:o.z-Math.cos(h)*12,rumo:h,...(ave?{}:{fundo:2.5})}).lista:[bicho(o,id,{x:o.x,z:o.z,rumo:h,...(ave?{}:{fundo:v.faz?1.8:4})})];o.T=rnd(38,65);pede.v=0;return o}
 function acompanha(o,dt){o.t+=dt;const f=o.v.faz||['respira'];if(o.t>o.T||o.b.every(b=>b.fim)){for(const b of o.b)b.some();return true}
  for(const b of o.b)if(b.livre){let k=pick(f);if(k=='salta'&&rnd()<.6)k='respira';if(k=='ronda3'){b.nada(rumo(b.E[0],b.E[2])+PI/2+rnd(-.5,.8),1.9,.32);b.livre=false;depois(rnd(4,8),()=>{b.livre=true});continue}
   if(k=='respira')b.respira({rumo:o.h+rnd(-.2,.2),cauda:rnd()<.3&&b.L>9?1:0});else if(k=='salta'){if(!b.salta({x:b.E[0]+Math.sin(o.h)*6,z:b.E[2]+Math.cos(o.h)*6}))b.respira({rumo:o.h})}else if(k=='asas')b.faz('asas',{t:12,fundo:.8});else if(k=='jato')b.faz('jato',{t:20});else if(k=='flutua')b.faz('flutua',{t:rnd(9,16)});else if(!b.faz(k,{t:rnd(12,20)}))b.faz('vive',{})}
  if(/^(phoca|mirou|hydr|otar|zalo|odob)/.test(o.id)&&Math.random()<dt*.15){const b=pick(o.b);ouve(b.E[0],b.E[2],d=>SND.foca(vol(d,24),b.L>2.8?1:0))}return false}

 // ---------- Quem viu, viu ----------
 // bicho perto e dentro da vista por um segundo e meio entra no álbum
 function repara(dt){for(const b of BICHOS.lista||[]){if(b.so||b.fim||COLOSSO.o)continue;/* no cerco nada paga nem toca moeda: ele acerta a conta no fim */const d=dist(b.E[0],b.E[2]),a=Math.abs(Math.atan2(Math.sin(rumo(b.E[0],b.E[2])-olhar()),Math.cos(rumo(b.E[0],b.E[2])-olhar())));if(d<26+b.L*7&&a<.75&&(b.ar||b.E[1]>-b.L*.16-.5)){const t=(visto.get(b)||0)+dt;visto.set(b,t);if(t>1.5&&t<99){visto.set(b,999);VIDA.avistou(b.id);if(b.id=='rhincodon-typus')LENDAS.fotografa(b);ECON.viu(b,d)}}}
  for(const b of visto.keys())if(b.fim)visto.delete(b)}

 // ---------- O passo ----------
 // o que a pessoa está fazendo, para o ritmo (ritmo.js) saber se cabe coisa nova
 const OCUPADO=/^(nibble|bite|fight|haul|deck|mao|covo)$/;
 function ritmo(h){RITMO.int=S.plano;const T=!!G.modal||G.st=='trip';RITMO.passo(h,{tela:T,peixe:OCUPADO.test(G.st)||CORRICO.peixe,linha:G.st=='fly'||G.st=='sink'||G.st=='corrico',anda:NAV.pode()&&NAV.vel>.5&&!NAV.anc,emerg:(G.bail||0)>.6||WIND.sp>18||V.some(o=>o.e.d.tipo&&o.e.d.tam=='g'&&o.i>0&&o.i<4)});if(!T&&S.saida){S.saida.t+=h;S.saida.d=Date.now()}}
 function contexto(){const e=CLIMA.e,M=MARGEM.on,b=FB().remo;cx.env=S.env;cx.mes=EVENTOS.mes(CLIMA.agora);cx.hora=S.hour;cx.vento=WIND.sp;cx.nuvem=e.N;cx.chuva=sky.r||0;cx.instavel=e.I;cx.trovoada=e.T;cx.neblina=e.F;cx.lua=.5-.5*Math.cos(S.moon/29.53*2*PI);cx.mar=MAR.total();cx.prof=M?MARGEM.fundo(0,0):PROF[S.env];cx.corrente=Math.abs(M?MARGEM.ritmo():tide.cur);cx.vaza=(M?MARGEM.ritmo():tide.cur)<0;cx.briga=G.st=='fight';cx.folga=RITMO.folga;cx.vezes=RITMO.vezes;cx.cabe=RITMO.livre;
  if(M){const c=MARGEM.corrente(),km=BAIA.doMar(OFF.x,OFF.z);cx.aberto=cx.prof>3&&BAIA.dist(OFF.x,OFF.z)>60;cx.estreito=Math.hypot(c[0],c[1])>.22;cx.canal=cx.prof>7.5;cx.barra=km<7}else cx.aberto=cx.estreito=cx.canal=cx.barra=true;
  cx.ocupado=!!(G.modal||G.st=='menu'||G.st=='trip'||G.st=='mao'||G.st=='covo'||!pedido&&(PESCA.on&&PESCA.treinando||S.catches<2)||espera>0);return cx}
 const nova=e=>{const q=C[e.id],o={e,id:e.id,q,i:-1,ti:0,u:0,t:0,b:[],c:[],pede:[]};if(pede.d){o.dist=pede.d;pede.d=0}return o};
 function comeca(e){if(!C[e.id]){FALTA[e.id]=1;return}const o=nova(e);V.push(o);o.q.ini&&o.q.ini(o);return o}
 function acaba(o,ja){o.q&&o.q.fim&&o.q.fim(o);for(const b of o.b)ja?b.tira():b.some();for(const c of o.c)resto.push({c,t:0});for(const g of passaros)if(g.o==o)solta(g);if(manchaDe==o){manchaDe=null;FP.EFE.nod=[0,0,0,0]}}
 function limpa(){for(const o of V){D.acaba(o.e);acaba(o,1)}if(visita){visita.b.forEach(b=>b.tira());visita=null}V=[];sons=[];resto=[];passaros=[];COISAS.limpa();NEVOA.limpa();COLOSSO3D.limpa();vento.a=vento.k=0;vento.az=null;fora.k=fora.m=0;FP.EFE.ban=null;corre=1;SND.cala=0;FP.apaga&&FP.apaga();Object.assign(FP.EFE,{bio:0,leite:0,aur:0,nod:[0,0,0,0]});visto.clear();BICHOS.limpa&&BICHOS.limpa()}
 let ligado=false;function liga(){if(ligado)return true;if(!FP.ok||typeof BICHOS=='undefined')return false;ligado=true;D=EVENTOS.diretor(Math.random,S.dir);
  BICHOS.aoRomper=q=>{for(const o of V)o.q.rompe&&o.q.rompe(o,q);if(q.b.L>4.5&&!V.some(o=>o.q.rompe))ouve(q.x,q.z,d=>SND.rompe(vol(d,34)*alto()*.7))};BICHOS.aoImpacto=q=>{queda(q);for(const o of V)o.q.cai&&o.q.cai(o,q)};BICHOS.aoSoprar=sopra;BICHOS.aoPassar=q=>{if(q.b.L>4.5)treme('S')};return true}
 function passo(dt){if(!liga()||G.st=='menu')return;const k=S.env+'/'+S.spot;if(k!=chave){if(chave)limpa();chave=k;espera=pedido?1.5:8}espera-=dt;
  // quieto: sem remar nem correr, os bichos chegam mais perto
  const v=NAV.movel?NAV.vel:0;remada+=((v>.35?1:0)-remada)*dt*.8;quieto=clamp(quieto+(v>.35?-dt/14:dt/22),0,1);
  for(const s of sons)s.t-=dt;if(sons.some(s=>s.t<=0)){const l=sons.filter(s=>s.t<=0);sons=sons.filter(s=>s.t>0);for(const s of l)s.f()}
  vento.k=Math.max(0,vento.k-dt*.5);if(!vento.k){vento.a=0;vento.az=null}
  acc+=dt;if(acc>=.25){const h=acc;acc=0;ritmo(h);contexto();
   if(pedido&&espera<=0&&EVENTOS.POR[pedido]){const e=D.forca(pedido,{...cx});pedido=null;const o=comeca(e);if(pede.auge&&o)o.pula=1;pede.auge=0}
   else{const n=D.passo(h,cx);if(n)comeca(n)}
   if(cx.briga&&G.F){G.lT=(G.lT||0)+h;if(!G.lS&&G.lT>7&&(G.F.stam||1)<.75){G.lS=1;const kg=PESCA.on&&PESCA.B?PESCA.B.kg:G.f?G.f.kg||4:4,n=D.ladrao(cx,kg);if(n)comeca(n)}}else{G.lT=0;G.lS=0}
   if(!cx.ocupado&&!visita&&RITMO.livre('m')&&!V.some(o=>o.e.d.tam!='p')&&(vT-=h*RITMO.vezes)<0){const l=Object.keys(VIS).filter(id=>vive(id,cx)&&(!VIS[id].raro||rnd()<1/VIS[id].raro));if(l.length){const nv=l.filter(id=>!S.visto[id]),id=C._prox&&vive(C._prox,cx)?C._prox:LENDAS.quer()&&l.includes('rhincodon-typus')?'rhincodon-typus':pick(nv.length&&rnd()<.6?nv:l),o=chega(id);if(o){visita=o;C._prox=null;vT=rnd(260,520)}else{C._prox=id;vT=rnd(2,5)}}else vT=60}
   for(const r of resto){r.t+=h;const c=r.c,d=dist(c.x,c.z),a=Math.abs(Math.atan2(Math.sin(rumo(c.x,c.z)-olhar()),Math.cos(rumo(c.x,c.z)-olhar())));if(c.vai==2||d>420||d>25&&a>1.25&&r.t>4||r.t>400&&d>120){COISAS.tira(c);r.f=1}}resto=resto.filter(r=>!r.f);LENDAS.passo(h)}
  for(const o of V){if(o.pede.length&&(o.pede=o.pede.filter(id=>!BICHOS.pronto(id))).length){o.e.tf=0;continue}o.t+=dt;o.e.presa=!!o.segura;while(o.i<o.e.i&&!o.nao){o.i++;o.ti=0;const f=o.q.f&&o.q.f[o.i];f&&f(o)}if(o.nao){D.acaba(o.e);o.e.fim=true;D.livre[o.e.d.tam]=Math.min(D.livre[o.e.d.tam],12);continue}o.ti+=dt;o.u=clamp(o.e.tf/o.e.s[o.i],0,1);o.q.p&&o.q.p(o,dt,o.i,o.u);if(o.i==2&&!o.conta){o.conta=1;RITMO.viu(S.saida,o.id);const v=S.viu[o.id];S.viu[o.id]={n:(v?v.n:0)+1,d:v?v.d:Date.now(),l:v?v.l:VIDA.lugar()};if(!v)VIDA.ganha({p:3,m:6,g:15}[o.e.d.tam]);ECON.cena(o.id,o.e.d.tam)}
   if(o.pula&&o.i<2){o.pula=0;D.pula(o.e,1);o.i=0;if(o.id=='jubarte-salta')o.e.tf=o.e.s[1]*.15}}
  const f=V.filter(o=>o.e.fim||!D.ativos.includes(o.e));if(f.length){for(const o of f)acaba(o);V=V.filter(o=>!f.includes(o))}
  if(visita&&acompanha(visita,dt))visita=null;voa(dt)}
 const quadro=dt=>{if(ligado)repara(dt)};
 // ---------- Para os outros arquivos ----------
 return{passo,quadro,C,VIS,vive,limpa,vento,fora,FALTA,get corrente(){return corre},pega(){const l=letras;letras=[];return l},get ativas(){return V},get diretor(){return D},get visita(){return visita},get quieto(){return quieto},contexto,
  // começa agora, sem derrubar o que já corre (lendas.js)
  agora(id){if(!liga())return null;const o=comeca(D.nova(EVENTOS.POR[id],{...contexto()}));return o&&o.nao?null:o},
  chama(id,q={}){pedido=id;pede={d:q.d||0,auge:q.auge};espera=0},visite(id,q={}){C._prox=id;pede.v=q.d||0;vT=0;espera=0},
  // para o desenho de cima: aves pequenas e peixes-voadores
  aves(){const l=[];for(const g of passaros)for(const b of g.l)if(b.m!=2)l.push({x:b.x-OFF.x,y:b.y,z:b.z-OFF.z,f:Math.sin(b.f),fe:b.m==1,asa:g.asa,cor:g.cor,ponta:g.ponta});for(const o of V)if(o.q.pousos)l.push(...o.q.pousos(o));return l},voadores(){const l=[];for(const o of V)if(o.q.peixes)for(const f of o.q.peixes(o)||[])l.push({x:f.x-OFF.x,y:f.y,z:f.z-OFF.z,h:f.h,f:f.f+f.t*9});return l},
  // quanto o lugar inteiro morde mais ou menos, e quanto cada espécie pesa no sorteio
  fome(){if(!D)return 1;let k=1;for(const e of D.ativos){const p=e.d.pesca;k*=Array.isArray(p.k)?p.k[e.i]:p.k}return clamp(k,.05,1.9)},peixe:sp=>{let k=1;if(D)for(const e of D.ativos){const p=e.d.pesca;if(p.so&&e.i<4&&p.so(sp))k*=1+(p.x-1)*[.35,.7,1,.6][e.i]}return k},
  // perto do cardume morde mais; na alga e na rede a isca enrosca. x e z a partir do barco
  isca(x,z){const X=x+OFF.x,Z=z+OFF.z;let k=1,galho=0;for(const o of V){if(o.q.enrosca)galho=Math.max(galho,o.q.enrosca(o,X,Z));if(o.q.isca)k*=o.q.isca(o,X,Z);if(/cardume|sardinha|aves/.test(o.id)&&o.x!==undefined&&Math.hypot(o.x-X,o.z-Z)<9)k=1.7}return{k,galho}},
  alvos(){const l=[];for(const o of V)if(o.q.alvo){const a=o.q.alvo(o);if(a)l.push({o,t:a.t,p:[a.x-OFF.x,a.y,a.z-OFF.z]})}return l},nome:a=>a.o&&a.o.t||({'rede-a-deriva':'Tirar a rede do mar','boia-de-pesquisa':'Ler a boia','embarcacao-pedindo-socorro':'Ajudar o barco'})[a.o&&a.o.o&&a.o.o.id]||'Usar',usa(a){const o=a.o&&a.o.o;if(o&&V.includes(o))o.q.usa(o)},salva:()=>D?D.salva():S.dir||null,
  // ferramentas e porta de entrada dos encontros com o tempo (encontros.js)
  encontro(d,q){if(!liga())return null;const e=D.nova(d,{...contexto()}),o=nova(e);Object.assign(o,q);V.push(o);o.q.ini&&o.q.ini(o);return o},
  kit:{cena,chama,bicho,ferve,frente,coisa,ouve,depois,treme,rampa,vol,gotas,dist,rumo,olhar,agua,mancha,aves,solta,pelo,deriva,fora,vento,alto,set corre(v){corre=v}}}})();
