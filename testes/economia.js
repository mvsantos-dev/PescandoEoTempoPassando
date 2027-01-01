// Economia (economia.js) sem navegador. Uso: node testes/economia.js [partidas por caso, 200]. --regras: só as regras. --jeitos [lances, 2500] [parte/partes]: quanto rendem o jig, a isca viva e o corrico contra o arremesso de cada lugar (testes/jeitos.js)
// Confere as regras (mercado, encomenda, viagem, pontos, motivo, save), mede moedas por minuto em cada caminho e simula partidas inteiras de 12 horas:
// quatro caminhos (venda, esporte, observação, exploração e apoio) com três habilidades, e quatro compradores. Quem mexer em economia.js, preços ou espécies roda de novo.
const fs=require('fs'),R0=__dirname+'/../',le=f=>fs.readFileSync(R0+f,'utf8').replace(/^if\(typeof module.*$/m,''),M0={exports:{}};
new Function('module','clamp',['dados.js','especies-arte.js','especies.js','perfis.js','balde.js','coleta.js','economia.js','mordida.js','corrico.js'].map(le).join('\n')+'\nmodule.exports={SP,FISH,ENVS,SPOTS,ESPECIES,PERFIL,BALDE,COLETA,ECON,BAITS,RMUL,RODS,LINES,BOATS,TRONCO,GEAR,VARAS,SONARES,VENDE,MORDIDA,CORRICO}')(M0,(v,a,b)=>Math.min(b,Math.max(a,v)));
const{SP,ENVS,ESPECIES,PERFIL,BALDE,COLETA,ECON,BAITS,RMUL,RODS,LINES,BOATS,TRONCO,GEAR,VARAS,SONARES,VENDE,MORDIDA,CORRICO}=M0.exports,N=+process.argv[2]||200;
const fala=console.log;if(process.argv[2]=='--jeitos')console.log=()=>{};                                                 // nesse modo só a tabela dos jeitos aparece
let mal=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)mal++};
const sorte=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const Q=(a,p)=>a.length?[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]:NaN,med=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,HS=24/330;
// o save de quem começa (os campos de NEW que a economia lê)
const novo=o=>({coins:0,xp:0,lv:1,fama:0,env:0,spot:0,rod:0,rods:[0],line:0,lines:[0],boat:0,boats:[0],bait:'minhoca',baits:{},gear:{},album:{},visto:{},balde:[],bcap:0,fuga:[],cl:null,...ECON.NOVO(),...o});
// As contas que não moram em arquivo do node são lidas do próprio jogo, para a simulação não ficar com uma cópia velha. Se o texto de lá mudar de forma, isto para e avisa
const acha=(f,re,q)=>{const m=le(f).match(re);if(!m){console.log('ERRO  '+q+' mudou de forma em '+f+': ajuste a leitura em testes/economia.js');process.exit(1)}return m};
const{price:preco,stars:estrelas,need}=new Function('RMUL','ESPECIES',acha('jogo.js',/^const price=.*$/m,'o preço')[0]+'\n'+acha('jogo.js',/^const need=.*$/m,'o nível')[0]+'\nreturn{price,stars,need}')(RMUL,ESPECIES);
for(const f of['jogo.js','pesca.js'])acha(f,/Math\.min\(10,(Math\.max\(0,)?S\.combo-1\)+\*\.08/,'o prêmio da sequência');
// quanto cada contrato paga e pede, em encontros.js
const CONTR={};for(const k of['registro','entrega','volta','boias','mar']){const m=acha('encontros.js',new RegExp("de\\('"+k+"',\\{([^}]*)\\}"),'o contrato '+k)[1],v=c=>(m.match(new RegExp('\\b'+c+':(.*?)(?=,\\w+:|$)'))||[])[1]||'0';CONTR[k]=new Function('BOATS','S','i','VIDA','const FB=()=>BOATS[S.boat].f;return{paga:'+v('paga')+',m:'+v('m')+'}').bind(null,BOATS)}

// ---------- Tempo de pesca medido ----------
// Espera até a mordida de verdade, em segundos (10, 50 e 90%): "node testes/mordida.js", média dos nove jeitos de morder.
const ESPERA=[11,24,56];
// Briga: a luta() de testes/briga.js com o equipamento certo, 284 espécies, 5 brigas de cada por jogador (4.260), no nível padrão. O iniciante é o de testes/estilos.js: quem nunca pescou e ainda erra o freio e o lado da vara. Para medir de novo: node testes/economia.js --mede [jogador] (uns 3 minutos).
// [captura %, e segundos em 10, 50 e 90% das capturas, mais os segundos de quem perde] por raridade e por terço do tamanho sorteado
const BRIGA={
 iniciante:[[[99,7,10,16,5],[94,8,11,17,2],[95,9,12,20,4]],[[85,11,17,30,6],[85,15,24,42,7],[87,13,32,60,23]],[[80,19,33,75,16],[83,28,55,142,58],[81,33,84,168,73]],[[76,32,84,252,49],[63,63,139,309,76],[52,79,183,316,55]],[[61,92,197,440,83],[39,92,376,704,149],[48,276,352,540,109]]],
 mediano:[[[100,7,11,17,10],[97,8,12,22,3],[100,10,13,24,10]],[[99,11,19,29,3],[100,14,25,38,22],[99,15,30,62,37]],[[97,18,31,71,3],[97,27,50,138,89],[98,37,75,158,38]],[[96,33,75,206,14],[88,55,131,297,84],[95,66,143,314,256]],[[82,71,192,340,86],[87,87,269,431,119],[74,117,314,508,216]]],
 bom:[[[100,8,11,18,10],[100,8,12,21,10],[100,10,13,25,10]],[[100,11,19,29,20],[100,14,24,35,20],[100,15,29,52,20]],[[99,17,29,58,18],[98,26,47,108,59],[100,33,62,147,113]],[[99,29,67,164,224],[98,58,115,256,302],[90,50,139,267,119]],[[95,80,133,273,198],[100,78,159,372,90],[96,92,243,381,305]]]};
// fração das mordidas que a pessoa fisga, calma perto de bicho grande e quanto cumpre de um contrato. O "bom" de testes/mordida.js prende 100%; os outros dois são estimados
const JOG={iniciante:{fis:.55,calma:.65,cumpre:.6,acima:.15},mediano:{fis:.85,calma:.85,cumpre:.85,acima:.3},bom:{fis:.98,calma:.95,cumpre:.95,acima:.5}};
const entre=(R,[a,b,c])=>{const u=R();return u<.1?a*(.8+2*u):u<.5?a+(b-a)*(u-.1)/.4:u<.9?b+(c-b)*(u-.5)/.4:c*(1+(u-.9)*3)};
// segundos gastos em cada gesto e em cada tela. Estimado
const T={joga:9,guarda:7,solta:13,vende:20,viaja:14,foto:8.5};
// o que passa sem ninguém chamar, medido por "node testes/eventos.js 200": um pequeno a cada 8 min, um médio a cada 17, um enorme a cada 3,2 h; visita de bicho grande a cada 260 a 520 s (cenas.js)
const PASSA=[['p',480],['m',1020],['g',11520]];
if(process.argv[2]=='--mede'){const B=require('./briga.js'),o={};B.FISH.filter(f=>f.modo=='pesca'||f.modo=='solta').forEach((s,i)=>{if(s.kg&&!s.cm)return;for(let k=0;k<5;k++)for(const[n,jog]of[['iniciante','iniciante'],['mediano','mediano'],['bom','bom']].filter(j=>!process.argv[3]||j[0]==process.argv[3])){const r=B.mk(i*31+k*7919),q=Math.pow((k+r())/5,1.47);let x;try{x=B.EST.luta({sp:s.id,kg:B.ESPECIES.peso(s,q),jog,rnd:r})}catch(e){continue}((((o[n]=o[n]||{})[s.r]=o[n][s.r]||{})[q<.34?0:q<.67?1:2]=o[n][s.r][q<.34?0:q<.67?1:2]||[]).push([x.fim=='pegou',x.t]))}});
 for(const n in o)for(const r in o[n])console.log(n,'raridade',r,[0,1,2].map(q=>{const l=o[n][r][q]||[],g=l.filter(x=>x[0]).map(x=>x[1]);return Math.round(g.length/l.length*100)+'% '+[.1,.5,.9].map(p=>Math.round(Q(g,p))).join('/')+' perde '+Math.round(Q(l.filter(x=>!x[0]).map(x=>x[1]),.5))}).join(' | '));process.exit()}

// ---------- Um jogador de mentira ----------
// isca que a pessoa leva em cada região: [moedas por mordida, quanto a espera cresce]. Na baía, minhoca, que é de graça
const iscaDe=e=>({3:[10,1.1],4:[6,1.05],7:[6,1.05],5:[38,1.05],6:[90,1.05],14:[90,1.05]}[e]||(e<3?[0,1.3]:[38,1.05])),MIX={};
const quem=(s,e,R)=>{const k=e+(s.gear.fundo?'f':'');MIX[k]=MIX[k]||[false,true].map(noite=>ESPECIES.naAgua({env:e,noite,fundo:!!s.gear.fundo}));return ESPECIES.escolhe(MIX[k][R()<.42?1:0],R)};
const J0=j=>({s:novo(j.s),t:0,comb:0,isca:0,...j});
const hora=j=>(j.t-(j.para||0))*HS+j.s.pulo;                       // relógio do jogo: o que se jogou, sem o tempo em janela aberta (visor, loja, mapa), que para o relógio, mais o que a viagem adiantou
const parado=(j,t)=>{j.t+=t;j.para=(j.para||0)+t};
// Quem escapou continua ali e pode morder de novo, já maior (moradores, em pesca.js): até 4 deles, no meio de uns 5 vizinhos. PESO: quanto cada um morde em relação a um peixe comum,
// medido com mordida.js em 1.040 fisgadas (0,55 a 0,64, porque desconfia). PERTO: a isca cair a menos de 15 m de onde ele fugiu. Estimado
const VOLTA={peso:.6,perto:.6,moram:5};
function dequem(j){const l=j.esc=j.esc||[],k=Math.min(4,l.length),w=VOLTA.peso*VOLTA.perto*k;return k&&j.R()<w/(w+VOLTA.moram)?l[Math.floor(j.R()*k)]:null}
// uma mordida: espera, fisga, briga. Devolve o peixe ou null
function pesca(j){const{s,R,J,B}=j,[ic,iw]=iscaDe(s.env);if(s.coins>=ic){s.coins-=ic;j.t+=T.joga+entre(R,ESPERA)*iw}else j.t+=T.joga+entre(R,ESPERA)*1.6;
 const ja=dequem(j),sp=ja?ja.sp:quem(s,s.env,R);if(!sp)return null;if(R()>J.fis){j.comb=0;return null}
 const q=ja?Math.min(1,ja.q*1.02):ESPECIES.sorteia(R),kg=ESPECIES.peso(sp,q),b=B[sp.r][q<.34?0:q<.67?1:2],falta=Math.max(0,PERFIL.classe(sp.id,kg)-Math.min(s.line,s.rod)),dente=PERFIL.JEITO[PERFIL.estilo(sp.id)]?.dente&&!s.gear.aco,p=b[0]/100*Math.pow(J.acima,falta)*(dente?.5:1);
 if(j.finge&&!ja&&j.esc.length<4){j.t+=10;j.comb=0;j.esc.unshift({sp,q,n:1});return null}
 if(R()>p){j.t+=b[4];j.comb=0;j.fuga++;if(ja)ja.n++;else{j.esc.unshift({sp,q,n:1});j.esc.sort((a,b)=>b.n-a.n||ESPECIES.peso(b.sp,b.q)-ESPECIES.peso(a.sp,a.q));j.esc.length=Math.min(j.esc.length,14)}if(falta||dente)s.fuga.unshift({sp:sp.id,kg,e:s.env,x:0,z:0,n:1,m:dente?'cortou':'estourou'});s.fuga.length=Math.min(s.fuga.length,12);return null}
 j.t+=entre(R,b.slice(1,4));j.comb++;if(ja){j.esc.splice(j.esc.indexOf(ja),1);j.volta=(j.volta||0)+1;ECON.recaptura(s,ja,s.env,hora(j))}j.peixes=(j.peixes||0)+1;const st=estrelas(q);s.fama+=(s.album[sp.id]?1:[8,11,16,26,40][sp.r])+(st==3?4*(sp.r+1):0);xp(s,ENVS[s.env].xp*[1,1.7,3,6,12][sp.r]*(s.album[sp.id]?1:2));s.album[sp.id]={n:1};
 const cb=(1+Math.min(10,j.comb-1)*.08)*(1+BOATS[s.boat].b);return{id:sp.id,q,kg,sp,solta:sp.modo=='solta',cb,p:Math.round(preco(sp,q)*cb)}}
const xp=(s,n)=>{s.xp+=Math.round(n);for(let k;s.xp>=(k=need(s.lv));){s.xp-=k;s.lv++}};
const ganho=j=>j.s.rend.v+j.s.rend.e+j.s.rend.o+j.s.rend.x;
// guarda; se não cabe, vende tudo antes e entrega as encomendas
function guarda(j,f){const{s}=j;if(!BALDE.cabe(s,f.kg))vende(j);if(!BALDE.guarda(s,{id:f.id,q:f.q,kg:f.kg,p:f.p,h:hora(j)},hora(j)))ECON.vende(s,[{id:f.id,v:f.p}],hora(j));j.t+=T.guarda}
function vende(j){const{s}=j,h=hora(j);parado(j,T.vende);BALDE.passa(s,h,1);for(const o of[...ECON.encomendas(s,h,j.R)])j.enc+=ECON.entrega(s,o).fim?1:0;if(s.balde.length){ECON.vende(s,s.balde.map(f=>({id:f.id,v:f.p*BALDE.fresco(f)})),h);s.balde=[]}}
// o que passa por perto, para qualquer caminho: quem está pescando repara em um terço
function passou(j,dt,olha){const{s,R,J}=j;j.pv=(j.pv??390)-dt;if(j.pv<0){j.pv=260+R()*260;const L=GIG[s.env];if(L.length&&R()<olha){const id=L[Math.floor(R()*L.length)],calma=J.calma*(.7+.4*R());ECON.avista(s,id,8,14,Math.min(1,calma),R()>J.calma+.1,s.env,hora(j));if(!s.visto[id]){s.visto[id]={n:1};s.fama+=30}}}
 if(s.env>3)for(const[k,c]of PASSA)if(R()<dt/c*olha*1.4){const id=k+Math.floor(R()*7);ECON.presencia(s,id,k,s.env,hora(j));s.fama+=1}}
// quais gigantes passam em cada região: a lista VIS de cenas.js
const GIG=ENVS.map(()=>[]);for(const m of fs.readFileSync(R0+'cenas.js','utf8').matchAll(/'([a-z]+-[a-z]+)':\{e:\[([\d,]+)\]/g))for(const e of m[2].split(','))GIG[+e].push(m[1]);
const viaja=(j,para)=>{const{s}=j,de={e:s.env,x:0,z:0},pa={e:para,x:para==1?6e3:9e3,z:2e3},r=ECON.rotas(s,de,pa).l.filter(o=>o.ok),o=r.find(o=>o.k==1&&o.b==s.boat)||r[0];if(!o){if(!para)j.preso++;return false}ECON.cobra(s,o);j.comb$+=o.c;s.pulo+=o.h;parado(j,T.viaja);s.env=para;j.esc=[];return true};
// ---------- Os quatro caminhos ----------
// cada um devolve o controle depois de um pedaço de alguns minutos
const CAM={
 venda(j){const f=pesca(j);if(!f)return;if(f.solta){j.t+=T.guarda;return}guarda(j,f)},
 // fotografa e devolve tudo, também o que se poderia vender
 esporte(j){const f=pesca(j);if(!f)return;j.t+=T.solta;ECON.devolve(j.s,f.sp,f.q,j.s.env,hora(j),f.cb);xp(j.s,ENVS[j.s.env].xp*1.5);if(f.solta)j.s.fama+=5*(f.sp.r+1)},
 // metade do tempo no visor (o relógio do jogo para enquanto ele está aberto), metade parado no convés olhando o mar. Sem visor, ou com mais de 60 m e sem o equipamento que desce a câmera, pesca e vende
 observa(j){const{s,R}=j;if(!s.gear.visor||FD(s.env)>60&&!s.gear.fundo){CAM.venda(j);return}for(let k=0;k<11;k++){parado(j,T.foto);const sp=COLETA.passa({env:s.env,noite:R()<.42,f:FD(s.env),prof:!!s.gear.fundo},R);if(!sp||R()>J1(j))continue;ECON.pesquisa(s,sp,s.env,hora(j),aponta(j));if(sp.modo=='observar'&&!s.visto[sp.id]){s.visto[sp.id]={n:1};s.fama+=[8,11,16,26,40][sp.r]}}j.t+=90},
 // contratos do boletim, um atrás do outro; o peixe que eles pedem fica com a pessoa. Sem contrato, pesca e vende
 apoio(j){const{s,R,J}=j,h=hora(j);if(h>=(j.of||0)){j.of=h+72;const o=[];o.push('registro','entrega','volta');if(s.env>3&&R()<.5)o.push('boias');if(s.boat>=2&&s.env>3&&R()<.4)o.push('mar');j.ofe=o}const c=j.ofe.shift();if(!c){CAM.venda(j);return}
  const i=s.env,V={ORDEM},ct=CONTR[c](s,i,V),paga=(v,k,e=s.env)=>{ECON.recebe(s,Math.round(ECON.apoio(v,e)*k*(R()<J.cumpre?1.2:1)),'x');s.fama+=Math.round(8*k)};
  // durante um registro dá para pescar: metade do tempo rende
  if(c=='registro'||c=='mar'||c=='boias'){const f=j.t+75+100+R()*200;while(j.t<f)R()<.5?CAM.venda(j):j.t+=45;paga(ct.paga,J.cumpre)}
  else{const m=ct.m||2;let n=0,f0=j.t+900;while(n<m&&j.t<f0){const f=pesca(j);if(f){n++;if(f.solta)j.t+=T.guarda;else guarda(j,f)}}if(n>=m){parado(j,T.viaja);paga(ct.paga,1,c=='entrega'?0:s.env)}}}};
// metros de água debaixo do barco, como em coleta.js: na baía e no mangue, onde se costuma parar
// foto: v, a chance de não apertar antes da hora; e, a de esperar o brilho em vez de apertar assim que o bicho para; r, quanto demora para reagir ao brilho (média e desvio, s). Estimado; as janelas são as do jogo (COLETA.MOM)
const FOTO={iniciante:{v:.75,e:.6,r:[.58,.2]},mediano:{v:.9,e:.85,r:[.46,.13]},bom:{v:.97,e:.95,r:[.38,.09]}},sino=R=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R());
// quem aperta sem olhar (cego) acerta por sorte: a passagem inteira leva uns 12 s
const aponta=j=>{const{R}=j,p=j.J.foto,M=COLETA.MOM;if(j.cego)return COLETA.momento(R()*12-4);if(R()>p.v)return 0;return COLETA.momento(R()>p.e?M.sobe+Math.max(.1,p.r[0]+p.r[1]*sino(R))*.5:M.brilha[0]+Math.max(.15,p.r[0]+p.r[1]*sino(R)))};for(const k in JOG)JOG[k].foto=FOTO[k];
const FD=e=>[5,3][e]||ENVS[e].m;
const ORDEM=[0,1,2,3,7,4,5,8,9,10,11,12,13,17,14,6,15,16],J1=j=>.6+.4*j.J.fis;
function anda(j,cam,ate){let u=j.t;while(j.t<ate){const p0=j.para;CAM[cam](j);if(j.rende)j.t=u+(j.para-p0)+(j.t-u-(j.para-p0))/j.rende;const dt=j.t-u-(j.para-p0);passou(j,Math.max(0,dt),cam=='observa'&&j.s.gear.visor?.9:.35);u=j.t}}
const monta=(o,hab,sem)=>({t:0,comb:0,fuga:0,enc:0,para:0,comb$:0,preso:0,ofe:[],s:novo(o),R:sorte(sem),J:JOG[hab],B:BRIGA[hab]});

// ---------- 0. As regras ----------
const anel=(n,f)=>Array.from({length:n},(_,i)=>f(i)),muda=(a,R)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const k=Math.floor(R()*(i+1));[b[i],b[k]]=[b[k],b[i]]}return b};
{const R=sorte(11),ids=['bagre','robalo','corvina','carpa','mahi','piranha'].filter(i=>SP[i]);let dif=0,qd=0,sob=0;
 for(let k=0;k<400;k++){const l=anel(3+Math.floor(R()*14),()=>{const id=ids[Math.floor(R()*ids.length)];return{id,v:preco(SP[id],R())*(.4+.6*R())}}),a=novo(),b=novo(),c=novo();const q=ECON.quanto(a,l,5);ECON.vende(a,l,5);for(const f of l)ECON.vende(b,[f],5);const m=muda(l,R);ECON.vende(c,m.slice(0,2),5);ECON.vende(c,m.slice(2),5);dif=Math.max(dif,Math.abs(a.coins-b.coins),Math.abs(a.coins-c.coins));qd=Math.max(qd,Math.abs(q-a.coins));sob=Math.max(sob,a.coins-l.reduce((x,f)=>x+f.v,0))}
 ok('vender um por um, em outra ordem ou tudo de uma vez dá a mesma soma',!dif,'400 baldes, diferença '+dif);ok('o valor mostrado é o que entra',!qd);ok('o mercado nunca paga acima do preço do peixe',sob<=1e-6);
 const s=novo(),c=[];for(let i=0;i<30;i++){c.push(ECON.cotacao(s,'bagre',5));ECON.vende(s,[{id:'bagre',v:22*KQ()}],5)}ok('a queda é leve e tem chão',c[0]==1&&c[1]==1&&c.every((v,i)=>!i||v<=c[i-1])&&c[29]>=ECON.M.chao&&Math.min(...c.slice(1).map((v,i)=>v/c[i]))>.9,'depois de 5, 10 e 30 iguais: '+[5,10,29].map(i=>Math.round(c[i]*100)+'%').join(', '));
 const u=h=>ECON.cotacao(s,'bagre',h),v0=u(5);let h=5;while(u(h)<.98&&h<1000)h++;ok('recupera em dias do jogo',h-5>48&&h-5<264,'de '+Math.round(v0*100)+'% a 98% em '+((h-5)/24).toFixed(1)+' dias do jogo ('+Math.round((h-5)*330/24/60)+' minutos jogados)');
 s.pulo=100;ok('viajar adianta o relógio, mas não recupera o preço',Math.abs(u(105)-v0)<1e-9);
 const f=novo({fiado:50,coins:0});ECON.vende(f,[{id:'robalo',v:80}],5);ok('o fiado sai da venda seguinte, sem juros',f.fiado==0&&f.coins==30);
 const g=novo({fiado:900,coins:0,boat:1,boats:[0,1,3]});ECON.cobra(g,ECON.rotas(g,{e:0,x:-15e3,z:5e3},{e:0,x:0,z:0}).l[1]);ok('trocar para um barco menor não apaga o que se deve',g.fiado==900,'900 viram '+g.fiado);
 const d=novo(),v=preco(SP.robalo,.9,true)*1.8;ok('peixe dourado paga cheio e não derruba a cotação da espécie',ECON.quanto(d,[{id:'robalo',v,sh:true}],5)==Math.floor(v)&&ECON.vende(d,[{id:'robalo',v,sh:true}],5)==Math.floor(v)&&ECON.cotacao(d,'robalo',5)==1)}
function KQ(){return 1.14}
{const R=sorte(23);let n=0,e=[],falta=0,volta=0,caro=0;for(let k=0;k<600;k++){const b=k%BOATS.length,v=BOATS[b].f.vai,s=novo({boat:b,boats:[0,b],lv:[2,6,8,11,15][v],fama:[0,60,200,900,1500][v],bcap:v,env:0}),l=ECON.encomendas(s,10,R);if(l.length<2||l.length>3)e.push('quantas '+l.length);
  for(const o of[...l]){n++;if(!ECON.pode(s,o.e)||!ESPECIES.naAgua({env:o.e,noite:false,fundo:!!s.gear.fundo,modos:['pesca']}).some(([p])=>p.id==o.id))e.push(o.id+' em '+ENVS[o.e].id);if(o.ate<100)e.push('prazo');
   // entrega aos pedaços e de uma vez: a mesma soma; o peixe sai do balde
   const s2=JSON.parse(JSON.stringify(s)),o2=s2.enco.l.find(x=>x.id==o.id),kg=ESPECIES.peso(SP[o.id],.35),m=o.k=='un'?o.n:Math.ceil(o.n/kg+1e-9),peixe=()=>({id:o.id,q:.35,kg,p:9,h:0,g:0,u:0});let c1=0,c2=0;for(let i=0;i<m;i++)s.balde.push(peixe());c1=ECON.entrega(s,o).c;if(s.balde.length)e.push('sobrou '+o.id);for(let i=0;i<m;i++){s2.balde.push(peixe());c2+=ECON.entrega(s2,o2).c}if(c1!=c2||c1!=o.paga)volta++;if(ECON.entrega(s,o).c&&!s.balde.length)falta++;
   const livre=(o.k=='un'?o.n:o.n/kg)*SP[o.id].v*RMUL[SP[o.id].r]*KQ();if(o.paga<livre*1.05)caro++}}
 ok(n+' encomendas: 2 ou 3 por vez, de peixe que existe onde a pessoa alcança',!e.length,[...new Set(e)].slice(0,5).join(', '));ok('entregar em partes ou de uma vez paga igual, e o peixe entregue não vende de novo',!volta&&!falta);ok('a encomenda paga mais que a venda comum',caro<n*.02,caro+' de '+n+' pagam menos');
 const s=novo();ECON.encomendas(s,10,R);const a=s.enco.l.map(o=>o.id).join();ECON.encomendas(s,60,R);ok('a encomenda fica até o prazo mostrado',a.split(',').every(i=>s.enco.l.some(o=>o.id==i)));const v=novo({balde:[{id:'bagre',kg:1,p:10,g:.9,q:.5,h:0,u:0}]});v.enco.l=[{id:'bagre',e:0,k:'un',n:1,f:0,q:.8,ate:99,paga:50}];ok('peixe passado do frescor pedido não serve',ECON.entrega(v,v.enco.l[0]).n==0&&v.balde.length==1);
 const g=novo({boats:[0,2],boat:0,lv:8,fama:200});g.enco.l=[{id:'budiao',e:4,k:'un',n:30,f:0,q:.6,ate:99,paga:50}];ok('avisa antes se o barco ou o balde não dão conta',/barco/.test(ECON.aviso(g,g.enco.l[0]))&&/partes/.test(ECON.aviso(g,g.enco.l[0])),ECON.aviso(g,g.enco.l[0]))}
{const A={e:0,x:0,z:0},B={e:0,x:-14e3,z:6e3};let e=[];for(let b=0;b<BOATS.length;b++){if(BOATS[b].f.remo)continue;const[l,c,p]=ECON.passos(ECON.km(A,B),b);if(!(c.l<l.l&&c.l<p.l&&l.h>c.h&&c.h>p.h))e.push(b)}ok('o consumo menor é no cruzeiro, nem no mais devagar nem no mais rápido',!e.length,'voadeira do Rocio a uns 17 km: '+ECON.passos(ECON.km(A,B),1).map(p=>p.n+' '+p.c+' moedas e '+p.h.toFixed(1)+' h').join(', '));
 ok('dentro da mesma região a viagem é só o que separa os dois pontos',Math.abs(ECON.km({e:1,x:0,z:0},{e:1,x:600,z:0})-.69)<1e-9&&ECON.km({e:1,x:9e3,z:0},{e:3,x:0,z:0})==40&&!ECON.rotas(novo({env:2}),{e:2,x:0,z:0},{e:2,x:900,z:0}).l[0].terra);
 ok('o bote não paga nada',ECON.passos(20,0).every(p=>!p.c));let ruim=[];
 for(let b=0;b<BOATS.length;b++)for(let de=0;de<ENVS.length;de++){const s=novo({boat:b,boats:[0,b],env:de,coins:0,lv:20,fama:2e3});if(ENVS[de].boat>BOATS[b].f.vai)continue;const r=ECON.rotas(s,{e:de,x:9e3,z:0},A).l.filter(o=>o.ok);if(!r.length)ruim.push('volta '+b+'/'+de);for(let i=0;i<60;i++){const o=ECON.rotas(s,{e:de,x:9e3,z:0},A).l.find(o=>o.ok);ECON.cobra(s,o)}if(s.fiado>BOATS[b].f.teto||s.coins<0)ruim.push('fiado '+b)}
 ok('sem uma moeda dá para voltar para casa de qualquer lugar, e o fiado tem teto',!ruim.length,ruim.slice(0,5).join(', '));for(let b=0;b<BOATS.length;b++){const s=novo({boat:b,boats:[0,b]});if(!ECON.rotas(s,A,B).l.some(o=>o.ok&&BOATS[o.b].f.remo))ruim.push('baía '+b)}ok('sem uma moeda dá para andar na baía de bote',!ruim.length);
 ok('minhoca, linha, vara e bote do começo não custam e não acabam',!BAITS.minhoca.pack&&!BAITS.minhoca.cost&&!LINES[0].cost&&!RODS[0].cost&&!BOATS[0].cost)}
{// zero moeda, sem isca, balde vazio: em quanto tempo a pessoa volta a ter dinheiro
 const m=[];for(let i=0;i<400;i++){const j=monta({env:0},'iniciante',i*37+5);while(!j.s.coins&&j.t<7200){CAM.venda(j);if(j.s.balde.length)vende(j)}m.push(j.s.coins?j.t/60:999)}ok('do zero absoluto, até o pior iniciante volta a ganhar',Math.max(...m)<60,'metade em '+Q(m,.5).toFixed(1)+' min, 90% em '+Q(m,.9).toFixed(1)+', o pior em '+Math.max(...m).toFixed(1))}
{const s=novo();let q;for(let i=0;i<50;i++)q=ECON.marca(s,{e:0,s:0,x:i*30,z:0,f:4,h:7,m:1},i%10);ok('no máximo '+ECON.LIM+' pontos',s.pontos.length==ECON.LIM&&q===null);ECON.marca(s,{e:0,s:0,x:3,z:2,f:4,h:7,m:1},5);ok('marcar no mesmo lugar só troca a nota',s.pontos.length==ECON.LIM&&s.pontos.find(p=>p.x==0).n==5);ECON.pescou(s,{e:0,s:0,x:10,z:4,id:'bagre',kg:.4,h:8,m:-1});ok('o ponto guarda o último peixe, a maré e a hora',s.pontos.find(p=>p.x==0).u?.id=='bagre'&&!s.pontos.find(p=>p.x==90).u)}
{const f=(sp,kg,m)=>({sp,kg,m,n:1}),de=o=>{const m=ECON.motivo(novo(o),10);return m&&m.aba+' '+m.i};ok('motivo: só do que a pessoa viveu',de({})===null&&de({fuga:[f('bagre',.4,'estourou')]})===null);
 const c=[[{fuga:[f('caranx-hippos',14,'cortou')]},'item aco'],[{fuga:[f('caranx-hippos',14,'estourou')]},'linha 1'],[{line:1,fuga:[f('caranx-hippos',14,'raiz')]},'vara 1'],[{cl:0,line:3,rod:3,fuga:[f('caranx-hippos',14,'estourou')]},null],[{sinais:{cheio:4}},'guardar 1'],[{pontos:[{e:0,s:0,x:2400,z:900,n:0}]},'barco 1']];
 // os cinco sinais: conta certa, nada antes da hora, nada que a pessoa já tem, nada que não está à venda, e o da canoa depois de todos
 const OC=VENDE(BOATS[6])?'barco 6':null;c.push([{sinais:{susto:2,lento:3,bulha:2,mar:39,iscou:2},boat:3,boats:[0,1,3]},null],[{sinais:{susto:3}},'item lider'],[{sinais:{susto:3},conj:[{v:0,l:3,d:0,e:[1,1,1],z:0}],cj:0},'vara leve'],[{sinais:{susto:3},gear:{lider:1}},null],[{sinais:{susto:6},gear:{lider:1}},'vara leve'],[{sinais:{susto:6},gear:{lider:1},vg:{leve:1}},null],[{sinais:{iscou:3},boat:1,boats:[0,1]},'item viveiro'],[{sinais:{iscou:3}},null],[{sinais:{iscou:3},boat:1,boats:[0,1],gear:{viveiro:1}},null],[{sinais:{lento:4}},'vara fundo'],[{sinais:{lento:4},vg:{fundo:1}},null],[{sinais:{mar:83.5},boat:3,boats:[0,3]},OC],[{sinais:{mar:83.5},boat:3,boats:[0,3,6]},null],[{sinais:{bulha:3}},'barco 5'],[{sinais:{bulha:3},boats:[0,5]},null],[{sinais:{bulha:3,susto:3}},'item lider'],[{sinais:{bulha:3,cheio:4}},'guardar 1']);
 {const a=BOATS[3].f,b=BOATS[6].f,v=b.vel/a.vel,g=b.lkm/a.lkm,s=novo({boat:3,boats:[0,3],coins:900}),o=ECON.rotas(s,{e:0,x:0,z:0},{e:5,x:0,z:0}).l[1];ECON.cobra(s,o);ok('a lancha oceânica faz o caminho em um quarto do tempo e gasta mais que o dobro, como o motivo diz; as horas da traineira em viagem são somadas',v>3.5&&v<4.7&&g>2&&g<2.5&&Math.abs(s.sinais.mar-o.h)<.1,'anda '+v.toFixed(1)+' vezes mais e gasta '+g.toFixed(1)+' vezes; '+s.sinais.mar+' h')}
 {const a=BOATS[4].f,b=BOATS[6].f,m=ECON.motivo(novo({sinais:{mar:50},boat:4,boats:[0,3,4]}),10),v=b.vel/a.vel,g=b.lkm/a.lkm;ok('para quem viaja de navio o motivo compara com o navio',/um terço do tempo e gasta um pouco mais/.test(m.t)&&v>2.7&&v<3.4&&g>1.1&&g<1.5,m.t)}
 for(const[o,q]of c){const v=de(o);if(v!=q)ok('motivo '+JSON.stringify(o).slice(0,70),false,'deu '+v+', esperado '+q)}for(const[o]of c){const m=ECON.motivo(novo(o),10);if(m)console.log('      '+m.n+': '+m.t)}
 for(const o of[{},{line:3},{line:1,rod:1},{line:2,rod:2,bcap:2,boat:1,boats:[0,1],env:3},{line:5,rod:5,bcap:4,boat:4,boats:[0,4],env:5}])console.log('      balcão: '+ECON.limita(novo(o)).t);
 for(const[q,i]of[['vara',2],['linha',3],['barco',0],['barco',1],['barco',4],['item','luvas']])console.log('      '+q+' '+i+': '+ECON.pratica(q,i))}
{const ruim={...novo(),pontos:[{e:99},null,{e:0,x:'a',z:1},{e:0,x:1,z:2,n:77,u:{id:'nada'}}],merc:{bagre:{u:NaN,t:1},xx:{u:1,t:1},'e:bagre':{u:1,t:2},robalo:{u:2,t:3}},enco:'x',fiado:-4,troco:7,pulo:null,rend:[1],torn:{n:99,p:'a'},sinais:null,ult:{id:'zz'}};const s=ECON.conserta(ruim,SP);ok('save quebrado é consertado',s.pontos.length==1&&s.pontos[0].n==9&&!s.pontos[0].u&&Object.keys(s.merc).join()=='e:bagre,robalo'&&!s.enco.l.length&&!s.fiado&&!s.troco&&!s.pulo&&s.rend.v===0&&s.torn.n==4&&!s.torn.p&&!s.ult);const v=ECON.conserta({coins:123,balde:[],pontos:undefined},SP);ok('save de antes ganha os campos e não perde moeda',v.coins==123&&v.pontos.length==0&&v.enco.l.length==0)}
{const s=novo(),sp=SP.bagre;let r=[];for(let i=0;i<12;i++)r.push(ECON.devolve(s,sp,.5,0,5));const f=r.filter(x=>x.fim);ok('rodada de cinco peixes contra o próprio recorde',f.length==2&&f[0].n==5&&s.torn.n==2);ok('devolver o mesmo peixe sem parar rende cada vez menos',r[11].c<r[0].c*.6,r[0].c+' e depois '+r[11].c);
 {let mal=0;for(const de of[4,5,6,12])for(let b=0;b<BOATS.length;b++){if(BOATS[b].f.vai<ENVS[de].boat)continue;const r=ECON.rotas(novo({boat:0,boats:[0,b],env:de,coins:0}),{e:de,x:0,z:0},{e:0,x:0,z:0}).l.filter(o=>o.ok);if(!r.length||r.some(o=>!o.b))mal++}ok('trocar para o bote no alto-mar não faz voltar remando: volta o barco que chega lá, mesmo sem moeda',!mal)}
 {let mal=0;const R=sorte(77);for(let k=0;k<200;k++){const s=novo({bcap:4,boat:4});for(let i=0;i<8;i++){const p=['bagre','robalo','corvina'][i%3];s.balde.push({id:p,q:.5,kg:1,p:Math.round(5+R()*90),h:0,g:0,u:0,c:40})}const a=BALDE.total(s),um=BALDE.paga(s,s.balde[0]);if(k%2){let v=0,c=s.coins;while(s.balde.length)v+=BALDE.vende(s,0);if(Math.abs(v-a)>1||s.coins-c!=v)mal++}else if(BALDE.vendeTudo(s)!=a||s.balde.length||um>a)mal++}ok('o balde mostra o que paga: vender tudo e vender um por um dão a mesma soma (até 1 moeda guardada como troco)',!mal,mal+' diferenças')}
 {const r=(f,n=1)=>{const s=novo();let c=0;for(let i=0;i<n;i++)c=ECON.recaptura(s,f,5,5);return c};ok('peixe que escapou e voltou rende um registro; o que a pessoa soltou, ou o da história, não',r({n:1})>0&&!r({n:0})&&!r(null)&&!r({n:2,lenda:'curva'})&&r({n:1},5)<r({n:1})*.6,'em '+ENVS[5].n+': '+[1,2,5].map(n=>r({n:1},n)).join(', ')+' na primeira, na segunda e na quinta seguida');
  const s=novo();ok('foto no brilho paga cheio, com o bicho parado paga metade, de relance quase nada',ECON.pesquisa(novo(),SP.robalo,0,5,2)>ECON.pesquisa(novo(),SP.robalo,0,5,1)*1.8&&ECON.pesquisa(novo(),SP.robalo,0,5,1)>ECON.pesquisa(s,SP.robalo,0,5,0)*3)}
 {const m={};ok('um grupo da mesma espécie rende uma vez só, e outra espécie ou outra hora rende de novo',!ECON.doBando(m,'a',10)&&ECON.doBando(m,'a',12)&&ECON.doBando(m,'a',200)&&ECON.doBando(m,'a',430)&&!ECON.doBando(m,'b',430)&&!ECON.doBando(m,'a',700))}
 ok('tartaruga de 1 m rende perto da metade de um bicho de 8 m, e de 3 m para cima não muda',(()=>{const v=L=>ECON.avista(novo(),'a',L,30,1,false,5,5);return v(1)<v(8)*.5&&v(1)>v(8)*.2&&v(3)>v(8)*.8})());
 ok('quem persegue o bicho não recebe; quem fica longe e quieto recebe mais',ECON.avista(novo(),'a',12,30,1,true,5,5)==0&&ECON.avista(novo(),'a',12,30,.2,false,5,5)==0&&ECON.avista(novo(),'a',12,30,1,false,5,5)>ECON.avista(novo(),'a',12,5,1,false,5,5));
 ok('contrato e resgate nunca pagam menos que antes',ENVS.every((e,i)=>ECON.apoio(120,i)>=120),'120 viram '+[0,4,5,6].map(i=>ECON.apoio(120,i)+' em '+ENVS[i].n).join(', '))}

// ---------- Os jeitos novos contra o arremesso (testes/jeitos.js) ----------
const JEITOS=require('./jeitos.js')({...M0.exports,BRIGA,JOG,entre,sorte,preco,novo,ok,HS});
if(process.argv[2]=='--jeitos'){console.log=fala;const[a,b]=(process.argv[4]||'1/1').split('/').map(Number);JEITOS.roda(+process.argv[3]||2500,a,b);console.log(mal?mal+' ERROS':'Tudo certo');process.exit(mal?1:0)}

// ---------- 1. Moedas por minuto em cada caminho ----------
const NIVEL=[[0,0,0,2],[1,0,1,3],[3,1,1,5],[7,1,2,6],[4,2,2,8],[8,3,3,10],[5,3,3,11],[13,3,4,13],[6,4,4,15]],CAMS=['venda','esporte','observa','apoio'],NOME={venda:'venda',esporte:'esporte',observa:'observação',apoio:'exploração'};
let EN=0;
const VENDA={};
function bancada(n=60,min=60){const o={};for(const hab in JOG){console.log('moedas por minuto, '+hab+'   '+CAMS.map(c=>NOME[c].padStart(11)).join('')+'   contra a venda');const S={};for(const[e,b,q,lv]of NIVEL){const L=CAMS.map((c,ci)=>{const G=[];let en=0,ma=0;for(let i=0;i<n;i++){const j=monta({env:e,boat:b,boats:TRONCO.slice(0,b+1),rod:q,line:q,bcap:Math.min(q,4),lv,fama:1500,coins:1000,gear:{visor:1,aco:q>1,...(e==6||c=='observa'&&FD(e)>60?{fundo:1}:{})}},hab,i*7919+e*131+ci);anda(j,c,min*60);vende(j);G.push(ganho(j)/min);en+=j.enc}if(!ci)EN=en/n;return med(G)});VENDA[hab+e]=L[0];L.forEach((v,k)=>(S[CAMS[k]]=S[CAMS[k]]||[]).push(v/L[0]));console.log('  '+ENVS[e].n.padEnd(24)+BOATS[b].n.slice(0,10).padEnd(11)+L.map(v=>v.toFixed(v<100?1:0).padStart(11)).join('')+'   '+L.map(v=>(v/L[0]).toFixed(2)).join(' ')+'  encomendas por hora '+EN.toFixed(1))}
  o[hab]=CAMS.map(c=>med(S[c]));console.log('  média contra a venda'.padEnd(37)+o[hab].map(v=>v.toFixed(2).padStart(11)).join(''))}return o}
if(process.argv[2]=="--regras")process.exit(mal?1:0);
const TX=bancada();
for(const hab in TX){const m=med(TX[hab]),l=TX[hab].map(v=>v/m),d=Math.max(...l.map(v=>Math.abs(v-1)));ok(hab+': os quatro caminhos rendem parecido (até '+(hab=='mediano'?25:30)+'% da média dos quatro)',d<=(hab=='mediano'?.25:.3),l.map((v,i)=>NOME[CAMS[i]]+' '+Math.round(v*100)+'%').join(', '));if(hab=='mediano'){ok('o caminho mais lucrativo não domina',Math.max(...TX[hab])/[...TX[hab]].sort((a,b)=>b-a)[1]<1.3,'o melhor rende '+(Math.max(...TX[hab])/[...TX[hab]].sort((a,b)=>b-a)[1]).toFixed(2)+' vez o segundo')}}
// ---------- Atalhos ----------
// covo puxado sem parar, a cada 4, 6, 10 ou 24 h do jogo, durante 30 dias, com o mercado e o descanso do lugar: nunca mais que a pesca de quem é mediano ali
{const r=[];for(const[e,b]of NIVEL)if(e!=6)for(const h of[4,6,10,24]){const s=novo();let t=7;for(let k=0;t<727;k++){const l=COLETA.conteudo({e,h:t,s:k*7919+e*31+h,i:'sardinha',f:Math.max(FD(e),3),l:1,p:1,g:COLETA.sobra(s,e,t)},t+h);t+=h;COLETA.tirou(s,e,l.length,t);if(l.length)ECON.vende(s,l.map(o=>({id:o.id,v:preco(SP[o.id],o.q,false,COLETA.valor(SP[o.id],e))*(1+BOATS[b].b)})),t)}r.push([s.rend.v/(720*330/24/60)/VENDA['mediano'+e],e,h])}
 r.sort((a,b)=>b[0]-a[0]);ok('puxar o covo sem parar nunca rende mais que pescar',r[0][0]<1,'o pior caso é '+ENVS[r[0][1]].n+' a cada '+r[0][2]+' h: '+Math.round(r[0][0]*100)+'% da pesca; uma vez por dia, de '+[...r].filter(o=>o[2]==24).map(o=>Math.round(o[0]*100)).sort((a,b)=>a-b).filter((v,i,l)=>!i||i==l.length-1).join('% a ')+'%')}
// perder de propósito para ganhar o registro da volta (10 s, o que leva para o anzol soltar com a linha frouxa), e apertar o botão da foto sem olhar: os dois têm de render bem menos que jogar
{const corre=(e,b,q,lv,hab,cam,x)=>{let t=0;const n=40;for(let i=0;i<n;i++){const j=Object.assign(monta({env:e,boat:b,boats:TRONCO.slice(0,b+1),rod:q,line:q,bcap:Math.min(q,4),lv,fama:1500,coins:1000,gear:{visor:1,aco:1,...(e==6||cam=='observa'&&FD(e)>60?{fundo:1}:{})}},hab,i*7919+e*131),x);anda(j,cam,3600);vende(j);t+=ganho(j)/60}return t/n};
 const A=[0,3,7,13].map(e=>NIVEL.find(n=>n[0]==e)),r=[];for(const h of['mediano','bom'])for(const n of A)r.push(corre(...n,h,'venda',{finge:1})/corre(...n,h,'venda',{}));ok('perder peixe de propósito para pegar de novo não compensa',Math.max(...r)<.95,'rende de '+Math.round(Math.min(...r)*100)+'% a '+Math.round(Math.max(...r)*100)+'% de pescar direito: '+r.map(v=>Math.round(v*100)).join(' '));
 const f=A.map(n=>corre(...n,'mediano','observa',{cego:1})/corre(...n,'mediano','observa',{}));ok('fotografar sem olhar rende menos da metade',Math.max(...f)<.5,f.map(v=>Math.round(v*100)+'%').join(', '))}


// quanto uma região só engole as outras, com tudo comprado
{const l=ENVS.map((e,i)=>{const G=[];for(let k=0;k<24;k++){const j=monta({env:i,boat:4,boats:[...TRONCO],rod:5,line:5,bcap:4,lv:20,fama:2e3,coins:5e3,gear:{aco:1,...(i==6?{fundo:1}:{})}},'mediano',k*7919+i*131);anda(j,'venda',3600);vende(j);G.push(ganho(j)/60)}return[med(G)-(i?ECON.passos(ECON.KM[i],4)[1].c*2/60:0),e.n]}).sort((a,b)=>b[0]-a[0]);console.log('      venda por região, navio e tudo comprado, já sem o combustível: '+l.slice(0,5).map(x=>x[1]+' '+Math.round(x[0])).join(', ')+'. O melhor rende '+(l[0][0]/l[1][0]).toFixed(2)+' vez o segundo e '+(l[0][0]/l[4][0]).toFixed(2)+' vez o quinto')}

// ---------- 2. Partidas inteiras ----------
// a lista de compras de quem joga: o que abre lugar ou segura peixe, na ordem de preço. Quem observa começa pelo visor
const LISTA=[['line',1],['rod',1],['bcap',1],['boat',1],['gear','aco'],['line',2],['rod',2],['gear','visor'],['boat',2],['bcap',2],['line',3],['rod',3],['boat',3],['bcap',3],['line',4],['rod',4],['boat',4],['bcap',4],['line',5],['rod',5]];
const custo=([k,i,c])=>c??(k=='line'?LINES[i].cost:k=='rod'?RODS[i].cost:k=='boat'?BOATS[i].cost:k=='gear'?GEAR[i].cost:k=='isca'?BAITS[i].cost:k=='vara'?VARAS[i].cost:k=='sonar'?SONARES[i].cost-(i>1?SONARES[i-1].cost/2:0):BALDE.TIPOS[i].cost),PEDE=[0,0,0,1,1,2,3,1,2,3,3,3,3,3,3,4,4,3],DEMORA=[0,8,14,20];
function compra(j){const{s}=j;let mx=0;for(;;){const it=j.lista[0];if(!it||s.coins<custo(it)+(s.boat?BOATS[s.boat].f.teto*.3:0)){if(mx){j.compras.push([(j.t-j.uc)/60,mx]);j.uc=j.t}return}mx=Math.max(mx,custo(it));j.lista.shift();s.coins-=custo(it);const[k,i]=it;if(k=='gear')s.gear[i]=1;else if(k=='isca')s.baits[i]=1;else if(k=='vara'||k=='sonar')s[k+i]=1;else if(k=='boat'&&i>4){s.boats.push(i);j.quando['b'+i]=j.t/3600}else{s[k]=i;if(k=='boat'){s.boats.push(i);j.quando[i]=j.t/3600}}if(!j.lista.length)j.quando[5]=j.t/3600}}
// O jeito da próxima saída. tudo: um dos que a pessoa já pode, na sorte. cor: o corrico sempre que houver. O barco vai junto: no corrico, a oceânica ou o que leva mais linhas; no resto, o maior
const escolhe=(j,q)=>{const{s}=j,M=Math.max(...s.boats.filter(b=>b<5)),cb=s.gear.corrico?[6,3,2,1].find(b=>s.boats.includes(b)):0,L=['arr'];if(cb)L.push('cor');if(s.baits.jig)L.push('jig');if(s.gear.viveiro&&BOATS[M].f.viveiro)L.push('viva');const k=q=='cor'?cb?'cor':'arr':q=='tudo'?L[Math.floor(j.R()*L.length)]:'arr';s.boat=k=='cor'?cb:M;return k};
// quanto ele rende ali em relação ao arremesso (testes/jeitos.js); 0 é não mexer na conta. Sem corrico naquela água, a pessoa arremessa
const rende=(s,k,e)=>{const r=JEITOS.RENDE[ENVS[e].id];if(!r||k=='arr')return 0;if(k!='cor')return r[k];const b=Object.keys(r.cor).map(Number);return r.cor[b.includes(s.boat)?s.boat:b[b.length-1]]};
function partida(cam,hab,sem,horas=12,quer=null){const j=monta({},hab,sem);j.compras=[];j.quando=[];j.saidas=0;j.uc=0;j.seco=0;j.gasto=0;j.lista=(quer?quer.lista:LISTA).map(x=>[...x]);if(cam=='observa'){j.lista.sort((a,b)=>(b[1]=='visor')-(a[1]=='visor'));j.lista.splice(j.lista.findIndex(x=>x[0]=='boat'&&x[1]==3)+1,0,['gear','fundo'])}let g0=0,m=0;
 while(j.t<horas*3600){const{s}=j;// uma saída de uns 25 minutos: escolhe o lugar que paga melhor entre os que o barco, a fama e a linha alcançam; volta, vende, compra
  const jt=quer&&escolhe(j,quer.jeito);
  const c=ENVS.map((e,i)=>i).filter(i=>ECON.pode(s,i,s.boat)&&Math.min(s.line,s.rod)>=PEDE[i]&&(cam!='observa'||i!=3)).sort((a,b)=>ECON.ref(b)*(jt=='cor'?rende(s,'cor',b)||.01:1)-ECON.ref(a)*(jt=='cor'?rende(s,'cor',a)||.01:1)).slice(0,3),al=c[Math.floor(j.R()*c.length)];if(al!=s.env)viaja(j,al);if(quer){j.rende=rende(s,jt,s.env);if(jt=='cor'&&j.rende)j.andou=(j.andou||0)+1;if(!(j.rende>.3)&&quer.jeito!='tudo')j.rende=0}
  anda(j,cam,j.t+1500);if(s.env)viaja(j,0);vende(j);compra(j);const g=ganho(j);j.saidas++;j.fila=g>g0?0:(j.fila||0)+1;j.seco+=g>g0?0:1;j.pior=Math.max(j.pior||0,j.fila);g0=g}
 // a espera que ainda corria no fim também conta: sem ela, quem demora demais sumiria da medida
 if(j.lista.length)j.compras.push([(j.t-j.uc)/60,custo(j.lista[0])]);return j}
console.log('\npartidas de 12 horas: '+N+' por caso. Minutos entre uma compra e a próxima (metade e 90%), por faixa de preço, com a espera que ainda corria no fim');
let presos=0,secos=0,saidas=0,pior=0,cm=0,gt=0;const FX=[[0,500],[500,1500],[1500,5000],[5000,30000]];
for(const cam of CAMS)for(const hab in JOG){const C=FX.map(()=>[]),H=[];for(let i=0;i<N;i++){const j=partida(cam,hab,i*104729+cam.length*31+hab.length);presos+=j.preso;secos+=j.seco;saidas+=j.saidas;pior=Math.max(pior,j.pior);H.push(j.quando);cm+=j.comb$;gt+=ganho(j);for(const[t,c]of j.compras)C[FX.findIndex(f=>c>=f[0]&&c<f[1])].push(t);}
 console.log('  '+NOME[cam].padEnd(12)+hab.padEnd(11)+C.map((l,i)=>('até '+FX[i][1]+': '+(l.length?Math.round(Q(l,.5))+'/'+Math.round(Q(l,.9)):'-')).padEnd(18)).join('')+' voadeira, lancha, traineira, navio e tudo, em horas: '+[1,2,3,4,5].map(b=>{const l=H.map(q=>q[b]??99),v=Q(l,.5);return v>12?'-':v.toFixed(1)}).join(' '))}

// ---------- 3. Quatro compradores ----------
// só o tronco é a lista de cima, a de sempre. tudo: a ordem de docs/pesca-parte-2/loja.md, 9.4, e a pessoa usa o que comprou. andando: o que serve ao corrico, e a oceânica antes do navio. nada novo: a loja inteira de antes, e nenhum jeito novo
// Sonar, vara e líder só custam aqui: quem os usa bem ganha um pouco mais do que isto mostra
const COMPRA={
 tudo:{jeito:'tudo',lista:[['line',1],['rod',1],['gear','lider'],['vara','leve'],['bcap',1],['boat',5],['sonar',1],['boat',1],['vara','praia'],['gear','aco'],['gear','viveiro'],['line',2],['rod',2],['gear','visor'],['isca','jig'],['vara','jig'],['boat',2],['sonar',2],['sonar',3],['bcap',2],['vara','fundo'],['line',3],['rod',3],['boat',3],['gear','corrico'],['vara','corrico'],['sonar',4],['bcap',3],['line',4],['rod',4],['sonar',5],['boat',6],['boat',4],['bcap',4],['line',5],['rod',5],['sonar',6]]},
 andando:{jeito:'cor',lista:[['line',1],['rod',1],['bcap',1],['boat',1],['gear','corrico'],['gear','aco'],['line',2],['rod',2],['boat',2],['bcap',2],['line',3],['rod',3],['boat',3],['vara','corrico'],['bcap',3],['line',4],['rod',4],['boat',6],['boat',4],['bcap',4],['line',5],['rod',5]]},
 'nada novo':{jeito:'arr',lista:[...LISTA,['gear','covo'],['gear','boia'],['gear','ima'],['isca','colher'],['sonar',3,SONARES[3].cost],['gear','hidrofone'],['gear','luvas'],['gear','camera'],['gear','lanterna'],['gear','amuleto'],['gear','fundo']].sort((a,b)=>custo(a)-custo(b))}};
console.log('\nquatro compradores, pescando e vendendo: '+N+' partidas de 14 horas por caso. Horas até cada barco (metade das partidas) e minutos entre compras');
{const P={};for(const q of[null,...Object.keys(COMPRA)])for(const hab in JOG){const H=[],E=[];let n=0,an=0,sa=0;for(let i=0;i<N;i++){const j=partida('venda',hab,i*104729+155+hab.length,14,q&&COMPRA[q]);H.push(j.quando);n+=j.preso;an+=j.andou||0;sa+=j.saidas;for(const[t]of j.compras)E.push(t)}presos+=n;const h=b=>{const v=Q(H.map(x=>x[b]??99),.5);return v>14?99:v},nm=q||'só o tronco';P[nm+' '+hab]={navio:h(4),fim:h(5),oce:h('b6'),e:Q(E,.9)};
  console.log('  '+nm.padEnd(12)+hab.padEnd(11)+[['voadeira',1],['lancha',2],['traineira',3],['oceânica','b6'],['navio',4],['última compra',5]].map(([t,b])=>t+' '+(h(b)>14?'-':h(b).toFixed(1))).join('   ')+'   espera '+Math.round(Q(E,.5))+'/'+Math.round(Q(E,.9))+(an?'   saídas no corrico '+Math.round(an/sa*100)+'%':''))}
 const m=k=>P[k+' mediano'];ok('só o tronco: o navio chega em até 4,9 horas (mediano)',m('só o tronco').navio<=4.9,m('só o tronco').navio.toFixed(1)+' h');
 ok('quem compra tudo ainda tem o que querer depois de 6 horas e acaba em até 10 (mediano)',m('tudo').fim>=6&&m('tudo').fim<=10,m('tudo').fim.toFixed(1)+' h');
 const e=['só o tronco',...Object.keys(COMPRA)].map(k=>[k,m(k).e]);ok('9 em cada 10 esperas entre compras do mediano são de até 60 minutos, nos quatro',e.every(x=>x[1]<=60),e.map(x=>x[0]+' '+Math.round(x[1])).join(', '))}
ok('ninguém fica preso sem poder ir ou voltar',!presos,presos+' vezes');ok('saída de 25 minutos sem ganhar nada é rara, e nunca três seguidas',secos/saidas<.005&&pior<3,(secos/saidas*100).toFixed(2)+'% das saídas, no máximo '+pior+' em seguida');console.log('      combustível: '+(cm/gt*100).toFixed(1)+'% do que se ganhou');
console.log(mal?mal+' ERROS':'Tudo certo');process.exitCode=mal?1:0;
