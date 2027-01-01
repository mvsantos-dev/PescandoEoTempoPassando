// Confere o barco como corpo rígido (casco.js) e o que remo.js faz com ele: flutuação, energia, balanço, peso, âncora, temporal, remo e custo.
// node testes/barco.js        (cerca de meio minuto)
// O mar é o do jogo (oceano.js e mar.js). A primeira pessoa é imitada só no que o barco usa: ponto do casco no mundo e os seis números de st.
const fs=require('fs'),D=__dirname+'/../',le=f=>fs.readFileSync(D+f,'utf8'),dt=1/120,GR=57.2958;
const rng=le('arte.js').match(/^const rng=(.*?);$/m)[1],MAR=require(D+'mar.js');
let R=7;const sorte=()=>(R=(R*1103515245+12345)%2147483648)/2147483648;
const jogo=new Function('MAR','sorte','dt',`
 const rng=${rng},clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),nada=()=>{},S={boat:0,env:0,spot:0},E={id:'baia'},TIDE={},tide={cur:0,h:0},W=300,innerWidth=900,innerHeight=500,keys={},G={st:'idle',t:0,bail:0,D:0,az:0},CEL=undefined,toast=nada,save=nada,fade=f=>f(),bubble=nada,fpOn=()=>true,tip=()=>({x:0,y:0}),
 SND=new Proxy({},{get:()=>nada}),SIN=new Proxy({},{get:()=>nada}),el=()=>({addEventListener:nada,prepend:nada,style:{}}),document={getElementById:el,createElement:el},addEventListener=nada,CLIMA={ruido:()=>0},PESCA={ativa:false,Q:{x:0,z:0},reboca:()=>null,move:nada},LUGAR={abrigo:0,bate:()=>null,monta:nada},MARGEM={on:false};
 const DADOS=(()=>{${le('dados.js').replace(/^if\(typeof module.*$/m,'')};return{FB,BOATS}})(),FB=(b=S.boat)=>DADOS.FB(b);${le('oceano.js')};${le('casco.js').replace(/if\(typeof module.*$/m,'')};const WIND={x:0,z:0,sp:0,gust:0},FLOATS={list:[]};
 let oc=null;const FP={st:{y:0,vy:0,p:0,r:0,yaw:0},barco:null,agua:(x,z)=>oc?oc.agua(x,z):CALMA,height:(x,z)=>FP.agua(x,z).y,move:nada,pinga:nada,casco(p){const m=FP.barco.R;return[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2]+FP.barco.y,m[2]*p[0]+m[5]*p[1]+m[8]*p[2]]}},CALMA={y:0,ix:0,iz:0,vx:0,vy:0,vz:0};
 ${le('leme.js')};${le('remo.js')};
 const novo=i=>{if(NAV.remo&&!FB().remo)NAV.modo(false);S.boat=i;LEME.zera();LUGAR.coisas=[];PESCA.fundo=null;G.bail=0;G.st='idle';OFF.x=OFF.z=0;for(const k in keys)delete keys[k];if(NAV.anc)NAV.ancora();NAV.modo(false);for(let k=0;k<200;k++)FP.barco&&NAV.step(dt);LEME.zera();WIND.x=WIND.z=WIND.sp=0;tide.cur=0;return FP.barco=CASCO.novo(B3[i],i,hbf,shf)};
 // o mesmo que motion() faz em primeira.js
 const passo=(peixe)=>{const c=FP.barco,b=c.b;G.t+=dt;if(oc){oc.adianta(1);oc.anda(dt);const m=MAR.m;oc.longe(m.h*m.ser,m.t,m.d,dt,OFF.x-passo.x,OFF.z-passo.z);passo.x=OFF.x;passo.z=OFF.z;const k=NAV.corrente();oc.cor[0]=k[0];oc.cor[1]=k[1]}
  NAV.step(dt);c.ag=G.bail;c.gente(0,b.eye[1]+FB().pe*(1-NAV.e)*(1-NAV.senta)-.6,b.eye[2]+NAV.corpo);if(peixe)peixe(c);const solto=NAV.movel;c.passo(dt,FP.agua,WIND,solto);if(solto)NAV.anda(dt);const st=FP.st;st.y=c.y;st.p=c.p;st.r=c.r;st.yaw=c.h;NAV.alaga(dt)};
 const mar=(lug,U,sem=77,N=64)=>{if(!lug){oc=null;return}const s={baia:[12,38],recife:[30,82],mar:[400,150],abismo:[4000,180]}[lug];MAR.zera({lug,U,D:-.62,mare:[0,0],ruido:()=>0});oc=new Ocean(N);oc.build(sem,s[0],s[1]);const m=MAR.m;oc.espectro(m.H,m.T,m.D);oc.longe(m.h*m.ser,m.t,m.d,3,0,0);oc.pas=1/15;oc.inicia();passo.x=OFF.x;passo.z=OFF.z;return m};
 const vento=(U,de=-.62)=>{WIND.sp=U;WIND.x=-Math.sin(de)*U;WIND.z=-Math.cos(de)*U};
 return{BOATS:DADOS.BOATS,FB,LEME,PESCA,QUEDA,ONDA,B3,OFF,G,S,E,TIDE,tide,keys,WIND,NAV,FP,LUGAR,CASCO,novo,passo,mar,vento,get oc(){return oc}}`)(MAR,sorte,dt);
module.exports=jogo;
if(require.main===module){
 const{BOATS,FB,LEME,PESCA,B3,OFF,G,E,TIDE,tide,keys,NAV,FP,LUGAR,CASCO,novo,passo,mar,vento}=jogo,NOME=BOATS.map((b,i)=>['bote','lancha de alumínio','lancha','traineira','arrastão'][i]||b.n.toLowerCase()),MOTOR=BOATS.map((b,i)=>i).filter(i=>!FB(i).remo),cm=x=>(x*100).toFixed(1)+' cm',gr=x=>(x*GR).toFixed(1)+'°';
 let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++},anda=(s,f)=>{for(let i=0;i<s*120;i++)passo(f)};

 // ---------- Em água parada ----------
 for(let i=0;i<BOATS.length;i++){const c=novo(i);mar(0);c.y=.05*(1+FB(i).porte);let m=0,n=0;anda(30);for(let k=0;k<600;k++){passo();m+=c.y;n++}m/=n;
  ok(NOME[i]+': flutua na linha d\'água do desenho',Math.abs(m)<.02&&Math.abs(c.p)<.01&&Math.abs(c.r)<.01,cm(m)+', proa '+gr(c.p)+', lado '+gr(c.r)+'. Massa '+c.m0.toFixed(0)+' kg, calado '+c.T.toFixed(2)+' m')}
 // um empurrão e mais nada: a energia só pode cair, e o vaivém tem de ser perto do período de cada barco (per em B3)
 for(let i=0;i<BOATS.length;i++){const L=[];let bom=true;for(const[k,v,a,t]of[['r','vr',.14,0],['p','vp',.05,1],['y','vy',.05*(1+FB(i).porte),2]]){const c=novo(i);mar(0);c[k]=a;const E0=c.energia();let e=E0,sobe=0,z=[],ant=a;for(let n=0;n<120*90;n++){c.passo(dt,FP.agua,{x:0,z:0},false);const q=c[k];if(ant>0&&q<=0)z.push(n*dt);ant=q;const x=c.energia();sobe=Math.max(sobe,x-e);e=x}
   c.zera();const fundo=c.energia(),T=z.length>1?z[1]-z[0]:0,q=T/B3[i].per[t];bom=bom&&sobe<(E0-fundo)*2e-3&&e-fundo<(E0-fundo)*.02&&q>.85&&q<1.2;L.push({r:'balanço',p:'arfagem',y:'subida'}[k]+' '+T.toFixed(2)+' s (pedido '+B3[i].per[t]+'), sobra '+((e-fundo)/(E0-fundo)*100).toFixed(1)+'%')}
  ok(NOME[i]+': perde energia sozinho e balança no período certo',bom,L.join('; '))}
 // peso da pessoa e da água dentro
 {const c=novo(0);mar(0);c.gente(.2,c.gy,c.gz);for(let i=0;i<4800;i++)c.passo(dt,FP.agua,{x:0,z:0},false);const r=c.r;c.gente(0,c.gy,c.gz+1);for(let i=0;i<4800;i++)c.passo(dt,FP.agua,{x:0,z:0},false);ok('bote: a pessoa inclina o barco para onde vai',r>.03&&r<.3&&c.p<-.005,'20 cm para a direita: '+gr(r)+'; 1 m para a proa: '+gr(c.p))}
 {const f=q=>{const c=novo(0);mar(0);let t=0;for(let i=0;i<4800;i++){c.ag=q;c.passo(dt,FP.agua,{x:0,z:0},false)}return c},a=f(0),b=f(.5),c=f(1);ok('bote: água dentro afunda o barco',b.y<a.y-.03&&c.y<b.y-.03&&c.y>-.2,'cheio pela metade '+cm(b.y)+', cheio '+cm(c.y)+' ('+c.mA.toFixed(0)+' kg)');
  const lado=q=>{const c=novo(0);mar(0);for(let i=0;i<4800;i++){c.ag=q;c.forca(0,1,0,45,0,0);c.passo(dt,FP.agua,{x:0,z:0},false)}return c},s=lado(0),m=lado(.5);ok('bote: a água corre para o lado baixo e aumenta a inclinação',m.ax>.02&&m.r>s.r*1.02,'45 N de lado: seco '+gr(s.r)+', com água '+gr(m.r)+', água '+cm(m.ax)+' para o lado')}

 // ---------- Remo ----------
 {const c=novo(0);mar(0);NAV.modo(true);anda(1);keys.w=1;anda(6);let v=0;for(let i=0;i<120*6;i++){passo();v+=NAV.vel/720}ok('remar com os dois: perto de 1 m/s em água parada',v>.85&&v<1.2,v.toFixed(2)+' m/s, rumo '+gr(c.h));
  G.bail=1;c.ag=1;anda(8,()=>G.bail=1);let u=0;for(let i=0;i<720;i++){G.bail=1;passo();u+=NAV.vel/720}ok('cheio de água, o bote fica pesado',u<v*.85&&u>v*.4,u.toFixed(2)+' m/s');G.bail=0;keys.w=0;anda(4);const h=c.h;keys.a=1;anda(5);ok('um remo só vira o barco',c.h-h>.3&&c.h-h<1.4,gr(c.h-h)+' em 5 s');keys.a=0;keys.w=1;anda(6);keys.w=0;const w=NAV.vel;keys.s=1;anda(1.6);ok('S freia',NAV.vel<w*.55,w.toFixed(2)+' -> '+NAV.vel.toFixed(2)+' m/s');keys.s=0}

 // ---------- Canoa (barco 5) ----------
 // as metas do plano: docs/pesca-parte-2/plano.md, 7, C5, e barcos.md, 8. Uma de cada vez, com o remo de um lado só de verdade
 {const B=5,b=B3[B],e=b.eye[1]-.6,pe=FB(B).pe,parado=(y,f)=>{const c=novo(B);mar(0);for(let i=0;i<4800;i++){c.gente(0,y,c.gz);f&&f(c);c.passo(dt,FP.agua,{x:0,z:0},false)}return c},torce=c=>{c.forca(.05,0,0,0,-100,0);c.forca(-.05,0,0,0,100,0)};
  const c0=novo(B),gm=y=>10/(c0.m0*9.81*Math.abs(parado(y,torce).r)),dez=y=>parado(y,c=>c.gente(.1,y,c.gz)).r*GR,puxa=y=>parado(y,c=>c.forca(0,1.1,0,120,0,0)).r*GR,S_=gm(e),P_=gm(e+pe),ds=dez(e),dp=dez(e+pe),fs_=puxa(e),fp=puxa(e+pe);
  ok('canoa: calado de 0,11 m',Math.abs(c0.T-.11)<=.01,c0.T.toFixed(3)+' m com '+c0.m0.toFixed(0)+' kg');
  ok('canoa: em pé ela é bamba, sentado firma',P_>.25&&P_<.35&&S_>P_*1.3&&dp>4&&dp<6.5&&ds<dp,'altura metacêntrica '+P_.toFixed(2)+' m em pé e '+S_.toFixed(2)+' sentado; 10 cm para o lado deitam '+dp.toFixed(1)+'° e '+ds.toFixed(1)+'°');
  ok('canoa: 120 N de lado, sentado, deitam menos de 6 graus',fs_>1&&fs_<6&&fp>fs_*1.3,fs_.toFixed(2)+'° sentado, '+fp.toFixed(2)+'° em pé');
  let c=novo(B);mar(0);NAV.modo(true);anda(1);keys.w=1;anda(8);let v=0,mn=9,mx=-9,lados=new Set;for(let i=0;i<120*25;i++){passo();v+=NAV.vel/3000;mn=Math.min(mn,c.h);mx=Math.max(mx,c.h);lados.add(NAV.remos[0].d)}const fim=c.h;keys.w=0;let d=Math.hypot(OFF.x,OFF.z),n=0;while(NAV.vel>.3&&n++<7200)passo();d=Math.hypot(OFF.x,OFF.z)-d;
  ok('canoa: no remo, de 1,1 a 1,35 m/s, trocando de lado, e o rumo fica',v>1.1&&v<1.35&&NAV.remos.length==1&&lados.size==2&&Math.abs(fim)<.12&&mx-mn<.25,v.toFixed(2)+' m/s, rumo '+gr(fim)+' depois de 34 s, vaivém da proa '+gr(mx-mn)+'; largou o remo, desliza '+d.toFixed(1)+' m');
  const L=[];for(const[k,s]of[['a',1],['d',-1]]){c=novo(B);mar(0);NAV.modo(true);anda(1);const h0=c.h;let t=0,g=0,a=h0;keys[k]=1;while(Math.abs(g)<Math.PI/2&&t<60){passo();t+=dt;const q=c.h-a;g+=Math.atan2(Math.sin(q),Math.cos(q));a=c.h}keys[k]=0;L.push([t,g*s])}
  ok('canoa: 90 graus em menos de 20 s, para o lado pedido',L.every(([t,g])=>t<20&&Math.abs(g)>1.5)&&L[0][1]*L[1][1]>0,L.map(x=>x[0].toFixed(1)+' s').join(' e '));
  c=novo(B);mar(0);NAV.modo(true);anda(1);keys.w=1;anda(10);keys.w=0;const v0=NAV.vel;keys.s=1;anda(1.6);const v1=NAV.vel;anda(12);const re=c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h);keys.s=0;ok('canoa: a pá parada freia, e depois anda de ré',v1<v0*.55&&re<-.4&&re>-1.1,v0.toFixed(2)+' para '+v1.toFixed(2)+' m/s em 1,6 s; ré '+re.toFixed(2)+' m/s');
  // o remo nunca passa por dentro da madeira: onde o cabo ou a pá cruza a parede, está acima da borda. Vale remando reto, virando, freando, de ré e trocando de lado
  {let n=0,N=0,pior=0,alto=0;for(const[U,q]of[[0,'w'],[0,'a'],[0,'d'],[0,'s'],[0,'ad'],[6,'w'],[6,'a']]){novo(B);if(U){mar('baia',U,31);vento(U)}else mar(0);NAV.modo(true);anda(1.5);for(let i=0;i<120*9;i++){const k=q[(i/180|0)%q.length];for(const j of'wasd')keys[j]=j==k?1:0;passo();const[p,m]=NAV.remoC(NAV.remos[0]),l=Math.hypot(...m.map((v,i)=>v-p[i]));let f=0;alto=Math.max(alto,m[1]);for(let t=-.3;t<=l+.1;t+=.01){const[x,y,z]=p.map((v,i)=>v+(m[i]-v)*t/l),w=b.b*1.005*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(z-b.zm)/(b.zf-b.zm),(b.zp-z)*b.kp),2.1)),.72),s=b.s0;if(z>b.za&&z<b.zf&&y>.06&&y<s-.012&&Math.abs(x)<w&&Math.abs(x)>w-.034){f=1;pior=Math.max(pior,s-y)}}N++;n+=f}for(const j of'wasd')keys[j]=0}
   ok('canoa: o remo passa por cima da borda, nunca por dentro dela, e a mão não sobe até o rosto',n/N<.005&&alto<b.eye[1]-.1,(100*n/N).toFixed(2)+'% dos quadros, no pior '+cm(pior)+' abaixo da borda; mão até '+alto.toFixed(2)+' m, olho a '+b.eye[1].toFixed(2)+' m')}
  // sentar e levantar: o puxão senta, o alívio levanta; nos outros barcos nada muda
  const SE=i=>{novo(i);mar(0);G.st='fight';PESCA.B={T:FB(i).senta+30||200};anda(1.5);const a=NAV.senta;PESCA.B.T=10;anda(5);const z=NAV.senta;PESCA.B=null;G.st='idle';return[a,z]},q=SE(B),o=SE(0);anda(8);ok('canoa: senta quando o peixe puxa e levanta quando alivia; o bote não muda',q[0]>.99&&q[1]<.01&&!o[0]&&!o[1],'puxando '+q[0].toFixed(2)+', depois '+q[1].toFixed(2));
  // água: seca até 5 m/s; com 8 m/s, solta, enche. É o preço do silêncio
  const agua=(U,s,an)=>{novo(B);mar('baia',U,s);vento(U);if(an)NAV.ancora();G.bail=0;let t=0;for(let i=0;i<120*180;i++){passo();G.st='idle';if(G.bail>.985){t=i*dt;break}}return[G.bail,t]},m5=[31,62].map(s=>agua(5,s)[0]),m8=[31,62].map(s=>agua(8,s)[1]);
  ok('canoa: seca com 5 m/s de vento, cheia em menos de 3 min com 8',Math.max(...m5)<.05&&m8.every(t=>t>20&&t<180),'com 5 m/s, água '+m5.map(x=>x.toFixed(2)).join(' e ')+'; com 8, cheia em '+m8.map(x=>x.toFixed(0)+' s').join(' e '));novo(0);mar(0)}

 // ---------- Motor em marcha lenta ----------
 // cada barco: velocidade cheia, distância até parar em ponto morto e com a âncora, giro, ré, e o que o segura: pedra, fundo raso e a distância do ponto de chegada
 // barco feito para andar (marcha lenta acima de 3 m/s) tem o teto da própria ficha; nos outros vale o de sempre
 for(const i of MOTOR){const b=B3[i],vel=()=>Math.hypot(FP.barco.vx,FP.barco.vz),q=LEME.B4[i],anda_=q.v>3;let c=novo(i);mar(0);anda(5);const x0=OFF.x,z0=OFF.z;ok(NOME[i]+': parado, não sai do lugar',!NAV.movel&&!OFF.x&&!OFF.z&&!c.vx,'preso '+LEME.preso);
  NAV.modo(true);anda(1);keys.w=1;anda(26);const v=vel(),h=c.h;keys.w=0;let D=Math.hypot(OFF.x,OFF.z),n=0;while(vel()>.3&&n++<120*90)passo();const solto=Math.hypot(OFF.x,OFF.z)-D;
  keys.w=1;anda(22);keys.w=0;D=Math.hypot(OFF.x,OFF.z);NAV.modo(false);n=0;while(NAV.movel&&n++<120*60)passo();const an=Math.hypot(OFF.x,OFF.z)-D,ta=n/120;anda(3);
  ok(NOME[i]+': anda, para sozinho e a âncora prende',Math.abs(v-q.v)<q.v*.12&&v<(anda_?4:2.7)&&Math.abs(h)<.12&&solto>2&&solto<25&&an<16&&!NAV.movel&&LEME.preso&&!vel(),v.toFixed(2)+' m/s, rumo '+gr(h)+'; ponto morto até 0,3 m/s: '+solto.toFixed(1)+' m; âncora: '+an.toFixed(1)+' m em '+ta.toFixed(1)+' s');
  c=novo(i);mar(0);NAV.modo(true);anda(1);keys.w=1;anda(12);keys.d=1;const h0=c.h;let g=0,t90=0,ant=c.h;for(let k=0;k<120*60&&g<1.571;k++){passo();const e=c.h-ant;g+=Math.atan2(Math.sin(e),Math.cos(e));ant=c.h;t90=k/120}keys.d=0;keys.w=0;anda(14);keys.s=1;anda(12);const r=(c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h));keys.s=0;
  ok(NOME[i]+': o leme vira para o lado pedido e a ré anda para trás',g>=1.571&&t90>4&&t90<45&&r<-.3&&r>(anda_?-q.re*1.15:-1.2),'90° em '+t90.toFixed(1)+' s; ré '+r.toFixed(2)+' m/s');
  // fila de pedras no caminho: nenhum pedaço do casco entra nelas
  c=novo(i);mar(0);LUGAR.coisas=[-3,-2,-1,0,1,2,3].map(k=>({k:'pedra',x:k*5+.4,z:60,rc:3}));NAV.modo(true);anda(1);keys.w=1;let entra=0;for(let k=0;k<120*50;k++){passo();for(const[f,l]of LEME.casca())for(const o of LUGAR.coisas)entra=Math.max(entra,3+l-Math.hypot(OFF.x+Math.sin(c.h)*f-o.x,OFF.z+Math.cos(c.h)*f-o.z))}keys.w=0;const zp=OFF.z;keys.s=1;anda(10);keys.s=0;
  ok(NOME[i]+': não atravessa a pedra e sai de ré',entra<.25&&OFF.z<zp-1,'casco entrou '+cm(entra)+'; de ré andou '+(zp-OFF.z).toFixed(1)+' m');
  // o fundo sobe 1 m a cada 8 m a partir de 40 m
  c=novo(i);mar(0);const f=(x,z)=>Math.max(.05,8-Math.max(0,z+OFF.z-40)/8);PESCA.fundo=f;NAV.modo(true);anda(1);keys.w=1;anda(110);const qu=f(0,b.zf*.8),fo=f(0,0);keys.w=0;const ze=OFF.z;keys.s=1;anda(12);keys.s=0;
  ok(NOME[i]+': o raso segura o casco e a ré solta',qu>c.T-(anda_?.7:.6)&&fo>c.T*.8&&OFF.z<ze-1.5,'calado '+c.T.toFixed(2)+' m, parou com '+fo.toFixed(2)+' m de água no meio e '+qu.toFixed(2)+' m na proa')}
 // longe do ponto de chegada o rumo volta sozinho
 for(const i of[1,4]){const c=novo(i);mar(0);OFF.z=690;NAV.modo(true);anda(1);keys.w=1;let m=0;for(let k=0;k<120*400;k++){passo();m=Math.max(m,Math.hypot(OFF.x,OFF.z))}keys.w=0;ok(NOME[i]+': a mais de 700 m o rumo volta aos poucos',m<1000&&Math.hypot(OFF.x,OFF.z)<760,'foi até '+m.toFixed(0)+' m e depois de 400 s está a '+Math.hypot(OFF.x,OFF.z).toFixed(0)+' m')}
 // com mar e vento, a marcha lenta não quebra o casco
 {let r=0,p=0,b=0,v=0;for(const i of MOTOR){const c=novo(i);mar('recife',9,31+i);vento(9);NAV.modo(true);anda(1);keys.w=1;for(let k=0;k<120*25;k++){passo();if(k<600)continue;r=Math.max(r,Math.abs(c.r));p=Math.max(p,Math.abs(c.p));b+=c.bateu+c.falhas}keys.w=0;v=Math.max(v,Math.hypot(OFF.x,OFF.z)/25)}ok('motor com vento de 9 m/s: o casco não bate no batente',!b&&r<.45&&v>1,'lado até '+gr(r)+', proa até '+gr(p))}

 // só o acelerador apertado e vento de lado: quem pilota segura o rumo. Virou e soltou, segue no rumo novo
 {let pior=0,novoR=0;for(const i of MOTOR)for(const de of[-.62,.9,2.4]){const c=novo(i);mar('mar',9,31+i);vento(9,de);NAV.modo(true);anda(1);const des=(h,s)=>{let m=0;for(let k=0;k<120*s;k++){passo();const e=c.h-h;m=Math.max(m,Math.abs(Math.atan2(Math.sin(e),Math.cos(e))))}return m};keys.w=1;pior=Math.max(pior,des(c.h,30));keys.d=1;anda(5);keys.d=0;anda(4);novoR=Math.max(novoR,des(c.h,15));keys.w=0}
  ok('leme solto com vento de 9 m/s: o rumo fica',pior<.3&&novoR<.3,'foge até '+gr(pior)+' em 30 s; depois de virar e soltar, até '+gr(novoR))}

 // ---------- Lancha oceânica (barco 6) ----------
 // as metas do plano: docs/pesca-parte-2/plano.md, 7, D3: de 3,4 a 3,8 m/s, 90 graus em 4 a 8 s, 12 m/s de vento sem batente e menos triângulos que a traineira
 {const i=6,q=LEME.B4[i],vel=()=>Math.hypot(FP.barco.vx,FP.barco.vz);let c=novo(i);mar(0);NAV.modo(true);anda(1);keys.w=1;anda(26);const v=vel();
  const giro=l=>{keys[l]=1;const h0=c.h;let g=0,t=0,a=c.h;for(let k=0;k<120*40&&Math.abs(g)<1.571;k++){passo();const e=c.h-a;g+=Math.atan2(Math.sin(e),Math.cos(e));a=c.h;t=k/120}keys[l]=0;return[g,t]},d=giro('d');anda(12);const e=giro('a');keys.w=0;
  ok('oceânica: de 3,4 a 3,8 m/s em água parada',v>3.4&&v<3.8,v.toFixed(2)+' m/s');
  ok('oceânica: 90 graus de 4 a 8 s, dos dois lados e para o lado pedido',d[0]>0&&e[0]<0&&[d,e].every(w=>w[1]>4&&w[1]<8),d[1].toFixed(1)+' s e '+e[1].toFixed(1)+' s');
  c=novo(i);mar(0);NAV.modo(true);anda(1);keys.s=1;anda(20);const r=-(c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h));keys.s=0;let n=0;keys.w=1;while(c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h)<0&&n++<120*30)passo();keys.w=0;
  ok('oceânica: a ré fica perto da ficha e o motor a para',r>q.re*.85&&r<q.re*1.15&&n/120<12,r.toFixed(2)+' m/s de ré (ficha '+q.re+'), parada em '+(n/120).toFixed(1)+' s');
  let lado=0,proa=0,bate=0,pior=9;for(const de of[-2.2,-.62,.9,2.4])for(const onde of['recife','mar']){c=novo(i);mar(onde,12,51);vento(12,de);NAV.modo(true);anda(1);keys.w=1;let m=0;const o=[OFF.x,OFF.z];for(let k=0;k<120*36;k++){keys.d=k>120*20&&k<120*26?1:0;passo();if(k<600)continue;lado=Math.max(lado,Math.abs(c.r));proa=Math.max(proa,Math.abs(c.p));bate+=c.bateu+c.falhas}keys.w=keys.d=0;pior=Math.min(pior,Math.hypot(OFF.x-o[0],OFF.z-o[1])/36)}
  ok('oceânica: 12 m/s de vento de quatro lados, reto e virando, sem batente',!bate&&lado<.5&&proa<.45&&pior>1,'lado até '+gr(lado)+', proa até '+gr(proa)+', no pior caso '+pior.toFixed(1)+' m/s na média')}

 // ---------- Âncora ----------
 const segura=(U,F,s=60)=>{const c=novo(0);mar('baia',U*.95);vento(U,-1.4);NAV.ancora();const a={...NAV.anc};let g=0;for(let i=0;i<120*s;i++){passo(F?c=>c.forca(0,1.2,0,F*.95,-F*.3,0):null);G.bail=0;G.st='idle';g+=NAV.garra?dt:0}const b=NAV.anc||a;return{d:Math.hypot(b.x-a.x,b.z-a.z),g,b:Math.hypot(OFF.x-b.x,OFF.z-b.z),h:c.h}};
 {const a=segura(5,0),b=segura(8,0),c=segura(17,0),d=segura(3,60),e=segura(9,80);const t=o=>o.d.toFixed(1)+' m';ok('âncora segura com vento de 5 e 8 m/s',a.d<.1&&b.d<.1&&b.b<6,'andou '+t(a)+' e '+t(b)+'; barco a '+b.b.toFixed(1)+' m dela, proa '+gr(b.h));ok('âncora garra no temporal (17 m/s)',c.d>4,'andou '+t(c)+' em 1 min');ok('peixe de 60 N com vento fraco não arranca a âncora',d.d<.2,t(d));ok('peixe de 80 N com vento de 9 m/s arranca',e.d>2,t(e))}
 // solto: o vento leva, a onda sozinha não
 {novo(0);mar('baia',6);anda(60);const o=Math.hypot(OFF.x,OFF.z)/60;const c=novo(0);mar(0);vento(6,-1.57);anda(60);const v=Math.hypot(OFF.x,OFF.z)/60;ok('deriva: vem do vento, não da onda',o<.1&&v>.08&&v<.3,'onda '+o.toFixed(3)+' m/s, vento de 6 m/s de lado '+v.toFixed(2)+' m/s')}

 // ---------- Água dentro ----------
 // no mar liso, o peixe e a pessoa deitam o bote, mas não o enchem (o resgate acabaria com a briga); com onda, solto, enche
 {const enche=(U,F,s)=>{let m=0,r=0;for(const q of[31,62]){const c=novo(0);mar('baia',U,q);vento(U);for(let i=0;i<120*s;i++){if(i==600)G.bail=0;c.gente(.15,c.gy,c.gz);passo(F?c=>c.forca(0,2.3,0,Math.cos(c.h)*F,-F*.3,-Math.sin(c.h)*F):null);G.st='idle';r=Math.max(r,Math.abs(c.r))}m+=G.bail/2}return[m,r]},a=enche(2.5,40,60),b=enche(14,0,35),c=novo(0);mar('baia',14);vento(14);NAV.ancora();for(let i=0;i<120*35;i++){passo();G.st='idle'}
  ok('peixe de 40 N em mar liso inclina o bote e não o enche',a[0]<.01&&a[1]>.08,'água '+a[0].toFixed(2)+', lado até '+gr(a[1]));ok('com 14 m/s o bote solto enche; ancorado, bem menos',b[0]>.2&&G.bail<b[0]*.6,'solto '+b[0].toFixed(2)+', ancorado '+G.bail.toFixed(2)+' em 30 s')}

 // ---------- Temporal ----------
 // O batente e a guarda contra conta quebrada escondem o defeito, então o teste olha os contadores deles, e não só o ângulo. Os 5 s iniciais ficam fora: o barco nasce em y=0 no meio da onda
 // cada lugar com os barcos do tamanho que se espera ali: a remo na baía, até o porte da lancha no recife, dela para cima no mar, o navio no abismo
 for(const[lug,U,q]of[['baia',18,f=>f.remo],['recife',18,f=>f.porte<3],['mar',20,f=>f.porte>1],['abismo',20,f=>f.porte>3]])for(let i=0;i<BOATS.length;i++){if(!q(FB(i)))continue;let r=0,p=0,y=0,b=0,f=0;for(const an of FB(i).remo?[0,1]:[0])for(const s of[31,17]){const c=novo(i);mar(lug,U,s+i);vento(U);if(an)NAV.ancora();for(let k=0;k<120*25;k++){passo();G.st='idle';if(k<600)continue;r=Math.max(r,Math.abs(c.r));p=Math.max(p,Math.abs(c.p));y=Math.max(y,Math.abs(c.y-FP.agua(0,0).y))}b+=c.bateu;f+=c.falhas}ok(NOME[i]+' no temporal ('+lug+', '+U+' m/s): não quebra, não emborca nem precisa do batente',!f&&!b&&p<.45&&y<(FB(i).porte==4?1.4:1),'lado até '+gr(r)+', proa até '+gr(p)+', distância da água até '+y.toFixed(2)+' m')}

 // ---------- Custo ----------
 {const c=novo(0);mar('baia',8);let t=performance.now();for(let i=0;i<2e4;i++)c.passo(dt,FP.agua,{x:3,z:2},false);t=(performance.now()-t)/2e4*1e3;let v=0,a=performance.now();for(let i=0;i<4e5;i++)v+=FP.agua(i%7-3,i%5-2).y;a=(performance.now()-a)/4e5*1e3;console.log('custo: '+t.toFixed(1)+' µs por passo (metade dos '+CASCO.NP+' pontos pergunta à água a cada passo; uma pergunta '+a.toFixed(2)+' µs); '+(t*.12).toFixed(2)+' ms por segundo de jogo')}
 console.log(ruim?ruim+' com erro':'tudo certo');process.exitCode=ruim?1:0}
