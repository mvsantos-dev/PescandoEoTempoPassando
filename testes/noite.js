// Confere a noite que dá medo (noite.js): liga e desliga sem resto, tempos do relâmpago, alcance do lampião, o barco que para e a queda que segura o barco no fundo, nos 5 barcos.
// node testes/noite.js        (cerca de 15 s)      node testes/noite.js 0   só a parte sem mar      node testes/noite.js 1 40   outro mar (semente)
// O mar, a queda e o casco são os do jogo, pela bancada de testes/barco.js. Só aparência e som não passam por aqui.
const J=require('./barco.js'),MAR=require('../mar.js'),NOITE=require('../noite.js'),{B3,OFF,FP,G,QUEDA,NAV,WIND,keys,S,novo,passo,mar,vento}=J,dt=1/120,GR=57.2958;
const N=['bote','voadeira','lancha','traineira','navio'],HM=[.2,.5,.7,1.1,1.6],CV=[2.4,2.6,3,3.8,4.6];let ruim=0;
const ok=(n,c,d='')=>{if(!c)ruim++;console.log((c?'  ok   ':'FALHOU ')+n+(d?': '+d:''))};
// ---------- Sem mar ----------
{const EFE={bio:0,breu:0,nev:{az:0,larg:1.1,alto:.36,k:0,luz:0,c:[...NOITE.COR.nevoa]},mexe:null},g=globalThis;g.FP={EFE,look:{y:.3},st:{yaw:.2},ok:false,height:()=>0};g.OFF={x:0,z:0};g.S={boat:0,clarao:1,susto:1};g.G={t:0};g.sky={lit:[.4,.45,.7]};
 const U0=()=>({top:[.1,.1,.2],bot:[.2,.2,.4],lit:[.4,.4,.7],w0:[.1,.3,.4],w1:[0,.1,.2],wind:4,turb:.2,moonI:.3,md:[0,1,0],lua:1,lampP:[1,2,3],fog:0}),anda=s=>{for(let i=0;i<s*60;i++)NOITE.quadro(1/60)},igual=()=>{const U=U0();return NOITE.pinta(U,sky)===null&&JSON.stringify(U)==JSON.stringify(U0())};
 NOITE.quadro(1/60);ok('desligada, não mexe em nada do que vai para a placa',igual());
 NOITE.noite(1,{t:4});anda(2);const m=EFE.breu;anda(2.1);ok('liga em 4 s, macio',Math.abs(m-.5)<.03&&EFE.breu==1&&EFE.nev.k==1&&Math.abs(EFE.nev.az-.5)<1e-6,'no meio '+m.toFixed(2)+', no fim '+EFE.breu);
 {const U=U0();NOITE.pinta(U,sky);ok('no escuro o céu e a luz perdem o azul',U.top[2]-U.top[0]<.05&&U.lit[2]/U.lit[0]<1.3)}
 let x=0,q=0,dur=0,ant=0;NOITE.clarao({n:2,d:1.2,vao:2});let sobe=0;for(let i=0;i<60*6;i++){NOITE.quadro(1/60);const k=NOITE.raio.k;x=Math.max(x,k);if(!sobe&&k>.9)sobe=(i+1)/60;if(k>.03&&ant<=.03)q++;if(k>.03)dur+=1/60;ant=k}ok('relâmpago: duas luzes, sobe em menos de 0,12 s e some',q==2&&x>.95&&sobe<.12&&dur<2.4&&NOITE.raio.k==0,q+' luzes, pico '+x.toFixed(2)+' em '+sobe.toFixed(2)+' s, '+dur.toFixed(1)+' s acesas');
 for(const[n,p]of[['clarão no mínimo',{clarao:.12,susto:1}],['susto desligado',{clarao:1,susto:0}]]){Object.assign(S_(),p);let v=0,a=0,mx=0;NOITE.clarao({n:1});for(let i=0;i<60*5;i++){NOITE.quadro(1/60);const k=NOITE.raio.k;v=Math.max(v,(k-a)*60);a=k;mx=Math.max(mx,k)}ok(n+': a névoa só clareia devagar',v<1&&mx>.5,'no máximo '+v.toFixed(2)+' por segundo')}Object.assign(S_(),{clarao:1,susto:1});
 {NOITE.lampiao({k:.3,dx:.2});anda(1);const a=NOITE.lamp.k;anda(6);ok('lampião enfraquece e volta sozinho',a<.35&&NOITE.lamp.k==1&&NOITE.lamp.x==0,'no meio '+a.toFixed(2))}
 NOITE.noite(0,{t:3});anda(3.2);ok('desliga em 3 s, sem resto',igual()&&EFE.breu==0&&EFE.nev.k==0&&!NOITE.bancos.length);
 NOITE.noite(1,{t:1});NOITE.clarao({});NOITE.prende(1,{t:1});EFE.mexe=[1,1,1,1];EFE.bio=.12;anda(1.5);NOITE.apaga();ok('FP.apaga: tudo a zero na hora',igual()&&EFE.breu==0&&EFE.bio==0&&EFE.mexe===null&&NOITE.preso==0&&NOITE.raio.k==0);
 function S_(){return g.S}for(const k of['FP','OFF','S','G','sky'])delete g[k]}
if(process.argv[2]=='0')process.exit(ruim?1:0);
// ---------- Com mar ----------
const SEM=+process.argv[3]||0,calmo=(i,sem=7)=>{const c=novo(i),hs=HM[i];mar('mar',4+hs*2,sem+SEM);vento(2.5);J.oc.amp=Math.min(3,hs/Math.hypot(MAR.m.H,MAR.m.h));MAR.m.h*=J.oc.amp;for(let t=0;t<840;t++)passo();G.bail=0;return c};
const seg=q=>c=>NOITE.segura(dt,{c,oc:J.oc,q,solto:NAV.movel,ox:OFF.x,oz:OFF.z});
// preso contra solto, com a mesma água: quanto sobe e desce, inclina e anda, e a força no remo ou no motor
for(let i=0;i<5;i++){const r=[];for(const k of[0,1]){NOITE.apaga();const c=calmo(i);NAV.modo(true);for(let t=0;t<240;t++)passo();if(k){NOITE.prende(1,{t:3});}for(let t=0;t<480;t++)passo(seg(null));keys.w=1;const x0=OFF.x,z0=OFF.z;let y=0,n=0,am=0;for(let t=0;t<120*20;t++){passo(seg(null));y+=c.vy*c.vy;const g=Math.hypot(c.r,c.p)*GR;n++;am=Math.max(am,g)}keys.w=0;r.push({anda:Math.hypot(OFF.x-x0,OFF.z-z0),y:Math.sqrt(y/n)*100,am,f:c.falhas})}
 ok(N[i]+' preso: nem '+(i?'motor':'remo')+' tira do lugar',r[1].anda<1&&r[0].anda>8&&!r[1].f&&r[1].y<r[0].y*.5&&r[1].am<r[0].am+.5,'anda '+r[1].anda.toFixed(2)+' m em 20 s (solto '+r[0].anda.toFixed(0)+' m), sobe e desce a '+r[1].y.toFixed(1)+' cm/s (solto '+r[0].y.toFixed(1)+'), inclina até '+r[1].am.toFixed(1)+'° (solto '+r[0].am.toFixed(1)+')')}
// a queda que segura
for(let i=0;i<5;i++)for(const lado of[1,-1]){NOITE.apaga();const c=calmo(i,7+lado);NOITE.prende(1,{t:2});for(let t=0;t<360;t++)passo(seg(null));const y0=c.y,q=QUEDA.nova(J.oc,{n:1,barco:i,rumo:lado*Math.PI/2,cava:CV[i],fica:22,enche:8}),D=[];while(q.vivo){passo(seg(q));D.push([q.t,c.y,Math.hypot(c.r,c.p)*GR])}for(let t=0;t<240;t++)passo(seg(null));
 const F=D.filter(d=>d[0]>q.fundo+3&&d[0]<q.enche),M=F.reduce((a,d)=>a+d[1],0)/F.length,E=D.filter(d=>d[0]>q.fundo+1),de=y0-M,an=Math.max(...F.map(d=>d[2])),ae=Math.max(...E.map(d=>d[2])),va=Math.max(...F.map(d=>d[1]))-Math.min(...F.map(d=>d[1]));
 ok(N[i]+' '+(lado>0?'direita':'esquerda')+': fica 22 s no fundo',Math.abs(de-CV[i])<CV[i]*.3&&an<=5&&ae<=9&&G.bail<=.1&&!c.falhas&&Math.abs(c.y-y0)<.6+HM[i]*.6,'desce '+de.toFixed(1)+' m, lá embaixo mexe '+va.toFixed(2)+' m e inclina até '+an.toFixed(1)+'°, com o fundo assentando e enchendo até '+ae.toFixed(1)+'°, água '+G.bail.toFixed(2))}
// solta: volta a balançar
{NOITE.apaga();const c=calmo(1);NAV.modo(true);NOITE.prende(1,{t:1});for(let t=0;t<600;t++)passo(seg(null));NOITE.prende(0,{t:3});for(let t=0;t<600;t++)passo(seg(null));keys.w=1;const x=OFF.x,z=OFF.z;for(let t=0;t<1200;t++)passo(seg(null));keys.w=0;ok('solto de novo, o barco anda e nada segura',Math.hypot(OFF.x-x,OFF.z-z)>4&&NOITE.preso==0&&!NOITE.segurou,Math.hypot(OFF.x-x,OFF.z-z).toFixed(0)+' m em 10 s')}
console.log(ruim?ruim+' falhas':'tudo certo');process.exit(ruim?1:0);
