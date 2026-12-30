// Confere o barco como corpo rígido (casco.js) e o que remo.js faz com ele: flutuação, energia, balanço, peso, âncora, temporal, remo e custo.
// node testes/barco.js        (cerca de meio minuto)
// O mar é o do jogo (oceano.js e mar.js). A primeira pessoa é imitada só no que o barco usa: ponto do casco no mundo e os seis números de st.
const fs=require('fs'),D=__dirname+'/../',le=f=>fs.readFileSync(D+f,'utf8'),dt=1/120,GR=57.2958;
const rng=le('arte.js').match(/^const rng=(.*?);$/m)[1],MAR=require(D+'mar.js');
let R=7;const sorte=()=>(R=(R*1103515245+12345)%2147483648)/2147483648;
const jogo=new Function('MAR','sorte','dt',`
 const rng=${rng},clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),nada=()=>{},S={boat:0,env:0,spot:0},E={id:'baia'},TIDE={},tide={cur:0,h:0},W=300,innerWidth=900,innerHeight=500,keys={},G={st:'idle',t:0,bail:0,D:0,az:0},CEL=undefined,toast=nada,fade=f=>f(),bubble=nada,fpOn=()=>true,tip=()=>({x:0,y:0}),
 SND=new Proxy({},{get:()=>nada}),SIN=new Proxy({},{get:()=>nada}),el=()=>({addEventListener:nada,prepend:nada,style:{}}),document={getElementById:el,createElement:el},addEventListener=nada,CLIMA={ruido:()=>0},PESCA={ativa:false,Q:{x:0,z:0},reboca:()=>null,move:nada},LUGAR={abrigo:0,bate:()=>null,monta:nada},MARGEM={on:false};
 ${le('oceano.js')};${le('casco.js').replace(/if\(typeof module.*$/m,'')};const WIND={x:0,z:0,sp:0,gust:0},FLOATS={list:[]};
 let oc=null;const FP={st:{y:0,vy:0,p:0,r:0,yaw:0},barco:null,agua:(x,z)=>oc?oc.agua(x,z):CALMA,height:(x,z)=>FP.agua(x,z).y,move:nada,pinga:nada,casco(p){const m=FP.barco.R;return[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2]+FP.barco.y,m[2]*p[0]+m[5]*p[1]+m[8]*p[2]]}},CALMA={y:0,ix:0,iz:0,vx:0,vy:0,vz:0};
 ${le('remo.js')};
 const novo=i=>{S.boat=i;G.bail=0;G.st='idle';OFF.x=OFF.z=0;for(const k in keys)delete keys[k];if(NAV.anc)NAV.ancora();NAV.modo(false);WIND.x=WIND.z=WIND.sp=0;tide.cur=0;return FP.barco=CASCO.novo(B3[i],i,hbf,shf)};
 // o mesmo que motion() faz em primeira.js
 const passo=(peixe)=>{const c=FP.barco,b=c.b;G.t+=dt;if(oc){oc.adianta(1);oc.anda(dt);const m=MAR.m;oc.longe(m.h*m.ser,m.t,m.d,dt,OFF.x-passo.x,OFF.z-passo.z);passo.x=OFF.x;passo.z=OFF.z;const k=NAV.corrente();oc.cor[0]=k[0];oc.cor[1]=k[1]}
  NAV.step(dt);c.ag=G.bail;c.gente(0,b.eye[1]+(S.boat?0:.46*(1-NAV.e))-.6,b.eye[2]+NAV.corpo);if(peixe)peixe(c);const solto=NAV.movel;c.passo(dt,FP.agua,WIND,solto);if(solto)NAV.anda(dt);const st=FP.st;st.y=c.y;st.p=c.p;st.r=c.r;st.yaw=c.h;NAV.alaga(dt)};
 const mar=(lug,U,sem=77,N=64)=>{if(!lug){oc=null;return}const s={baia:[12,38],recife:[30,82],mar:[400,150],abismo:[4000,180]}[lug];MAR.zera({lug,U,D:-.62,mare:[0,0],ruido:()=>0});oc=new Ocean(N);oc.build(sem,s[0],s[1]);const m=MAR.m;oc.espectro(m.H,m.T,m.D);oc.longe(m.h*m.ser,m.t,m.d,3,0,0);oc.pas=1/15;oc.inicia();passo.x=OFF.x;passo.z=OFF.z;return m};
 const vento=(U,de=-.62)=>{WIND.sp=U;WIND.x=-Math.sin(de)*U;WIND.z=-Math.cos(de)*U};
 return{B3,OFF,G,S,E,TIDE,tide,keys,WIND,NAV,FP,LUGAR,CASCO,novo,passo,mar,vento,get oc(){return oc}}`)(MAR,sorte,dt);
module.exports=jogo;
if(require.main===module){
 const{B3,OFF,G,E,TIDE,tide,keys,NAV,FP,LUGAR,CASCO,novo,passo,mar,vento}=jogo,NOME=['bote','lancha de alumínio','lancha','traineira','arrastão'],cm=x=>(x*100).toFixed(1)+' cm',gr=x=>(x*GR).toFixed(1)+'°';
 let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++},anda=(s,f)=>{for(let i=0;i<s*120;i++)passo(f)};

 // ---------- Em água parada ----------
 for(let i=0;i<5;i++){const c=novo(i);mar(0);c.y=.05*(1+i);let m=0,n=0;anda(30);for(let k=0;k<600;k++){passo();m+=c.y;n++}m/=n;
  ok(NOME[i]+': flutua na linha d\'água do desenho',Math.abs(m)<.02&&Math.abs(c.p)<.01&&Math.abs(c.r)<.01,cm(m)+', proa '+gr(c.p)+', lado '+gr(c.r)+'. Massa '+c.m0.toFixed(0)+' kg, calado '+c.T.toFixed(2)+' m')}
 // um empurrão e mais nada: a energia só pode cair, e o vaivém tem de ser perto do período de cada barco (per em B3)
 for(let i=0;i<5;i++){const L=[];let bom=true;for(const[k,v,a,t]of[['r','vr',.14,0],['p','vp',.05,1],['y','vy',.05*(1+i),2]]){const c=novo(i);mar(0);c[k]=a;const E0=c.energia();let e=E0,sobe=0,z=[],ant=a;for(let n=0;n<120*90;n++){c.passo(dt,FP.agua,{x:0,z:0},false);const q=c[k];if(ant>0&&q<=0)z.push(n*dt);ant=q;const x=c.energia();sobe=Math.max(sobe,x-e);e=x}
   c.zera();const fundo=c.energia(),T=z.length>1?z[1]-z[0]:0,q=T/B3[i].per[t];bom=bom&&sobe<(E0-fundo)*2e-3&&e-fundo<(E0-fundo)*.02&&q>.85&&q<1.2;L.push({r:'balanço',p:'arfagem',y:'subida'}[k]+' '+T.toFixed(2)+' s (pedido '+B3[i].per[t]+'), sobra '+((e-fundo)/(E0-fundo)*100).toFixed(1)+'%')}
  ok(NOME[i]+': perde energia sozinho e balança no período certo',bom,L.join('; '))}
 // peso da pessoa e da água dentro
 {const c=novo(0);mar(0);c.gente(.2,c.gy,c.gz);for(let i=0;i<4800;i++)c.passo(dt,FP.agua,{x:0,z:0},false);const r=c.r;c.gente(0,c.gy,c.gz+1);for(let i=0;i<4800;i++)c.passo(dt,FP.agua,{x:0,z:0},false);ok('bote: a pessoa inclina o barco para onde vai',r>.03&&r<.3&&c.p<-.005,'20 cm para a direita: '+gr(r)+'; 1 m para a proa: '+gr(c.p))}
 {const f=q=>{const c=novo(0);mar(0);let t=0;for(let i=0;i<4800;i++){c.ag=q;c.passo(dt,FP.agua,{x:0,z:0},false)}return c},a=f(0),b=f(.5),c=f(1);ok('bote: água dentro afunda o barco',b.y<a.y-.03&&c.y<b.y-.03&&c.y>-.2,'cheio pela metade '+cm(b.y)+', cheio '+cm(c.y)+' ('+c.mA.toFixed(0)+' kg)');
  const lado=q=>{const c=novo(0);mar(0);for(let i=0;i<4800;i++){c.ag=q;c.forca(0,1,0,45,0,0);c.passo(dt,FP.agua,{x:0,z:0},false)}return c},s=lado(0),m=lado(.5);ok('bote: a água corre para o lado baixo e aumenta a inclinação',m.ax>.02&&m.r>s.r*1.02,'45 N de lado: seco '+gr(s.r)+', com água '+gr(m.r)+', água '+cm(m.ax)+' para o lado')}

 // ---------- Remo ----------
 {const c=novo(0);mar(0);NAV.modo(true);anda(1);keys.w=1;anda(6);let v=0;for(let i=0;i<120*6;i++){passo();v+=NAV.vel/720}ok('remar com os dois: perto de 1 m/s em água parada',v>.85&&v<1.2,v.toFixed(2)+' m/s, rumo '+gr(c.h));
  G.bail=1;c.ag=1;anda(8,()=>G.bail=1);let u=0;for(let i=0;i<720;i++){G.bail=1;passo();u+=NAV.vel/720}ok('cheio de água, o bote fica pesado',u<v*.85&&u>v*.4,u.toFixed(2)+' m/s');G.bail=0;keys.w=0;anda(4);const h=c.h;keys.a=1;anda(5);ok('um remo só vira o barco',c.h-h>.3&&c.h-h<1.4,gr(c.h-h)+' em 5 s');keys.a=0;keys.w=1;anda(6);keys.w=0;const w=NAV.vel;keys.s=1;anda(1.6);ok('S freia',NAV.vel<w*.55,w.toFixed(2)+' -> '+NAV.vel.toFixed(2)+' m/s');keys.s=0}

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
 for(const[lug,U,q]of[['baia',18,[0]],['recife',18,[0,1,2]],['mar',20,[2,3,4]],['abismo',20,[4]]])for(const i of q){let r=0,p=0,y=0,b=0,f=0;for(const an of i?[0]:[0,1])for(const s of[31,17]){const c=novo(i);mar(lug,U,s+i);vento(U);if(an)NAV.ancora();for(let k=0;k<120*25;k++){passo();G.st='idle';if(k<600)continue;r=Math.max(r,Math.abs(c.r));p=Math.max(p,Math.abs(c.p));y=Math.max(y,Math.abs(c.y-FP.agua(0,0).y))}b+=c.bateu;f+=c.falhas}ok(NOME[i]+' no temporal ('+lug+', '+U+' m/s): não quebra, não emborca nem precisa do batente',!f&&!b&&p<.45&&y<(i==4?1.4:1),'lado até '+gr(r)+', proa até '+gr(p)+', distância da água até '+y.toFixed(2)+' m')}

 // ---------- Custo ----------
 {const c=novo(0);mar('baia',8);let t=performance.now();for(let i=0;i<2e4;i++)c.passo(dt,FP.agua,{x:3,z:2},false);t=(performance.now()-t)/2e4*1e3;let v=0,a=performance.now();for(let i=0;i<4e5;i++)v+=FP.agua(i%7-3,i%5-2).y;a=(performance.now()-a)/4e5*1e3;console.log('custo: '+t.toFixed(1)+' µs por passo (metade dos '+CASCO.NP+' pontos pergunta à água a cada passo; uma pergunta '+a.toFixed(2)+' µs); '+(t*.12).toFixed(2)+' ms por segundo de jogo')}
 console.log(ruim?ruim+' com erro':'tudo certo');process.exitCode=ruim?1:0}
