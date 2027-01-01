// Missão da Fossa das Marianas (fossa.js) sem navegador. Uso: node testes/fossa.js [descidas por modo, 200]
// Confere as 22 linhas da seção 11.1 de docs/fossa-das-marianas.md: velocidade, som, pressão, duração, respostas, subida, fio, bichos, prêmio, save e textos.
// --linha [modo] [jogador] [semente] [segunda]  escreve a descida inteira, fase por fase, com tudo que aconteceu. Rode de novo sempre que mudar fossa.js.
const fs=require('fs'),R0=__dirname+'/../',FOSSA=require('../fossa.js'),DT=1/120,DG=1/30,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const mm=s=>(s/60|0)+':'+String(Math.floor(s%60)).padStart(2,0);

// ---------- Jogadores de mentira ----------
// rapido: quem não espera. Aperta 0,8 s depois que o botão aparece, segura o que é de segurar, empurra de pouco em pouco. segura: nunca larga o botão. larga: aperta e solta a toda hora.
// boia: manda soltar e não toca em mais nada. nada: não toca em nada desde o começo. calmo: demora, fecha os olhos, apaga tudo, passeia
function mao(jog,rnd){const m={agir:0,a:0,chama:0,farol:0,vigia:0,sobe:0,mexe:0};let lab='',t=0,cic=0,jaFoi=false,e=0;
 return(d,dt)=>{const b=FOSSA.agir(d);if(b.t!=lab){lab=b.t;t=0;cic=0;e=0;m.agir=jog=='segura'?1:0}t+=dt;
  const aperta=v=>{if(v&&!m.agir)m.a++;m.agir=v?1:0};
  if(jog=='nada')return m;
  if(jog=='boia'){if(!jaFoi&&t>.8&&b.t){aperta(!m.agir);if(b.t=='Pode soltar')jaFoi=true}else m.agir=0;return m}
  if(jog=='segura'){if(!b.t){m.agir=1;return m}if(b.s)aperta(1);else{cic+=dt;if(cic>.8){cic=0;aperta(0);aperta(1)}}if(b.s&&t<.3)m.agir=0;return m}
  if(jog=='larga'){cic+=dt;if(cic>(m.agir?.45:.4)){cic=0;aperta(!m.agir)}if(b.t=='Soltar o peso'||b.t=='Colher lama'||b.t=='Encher o tanque')aperta(t>.5);if(rnd()<.0004)m.chama++;if(rnd()<.0002)m.farol++;if(rnd()<.0002)m.vigia++;return m}
  // rapido e calmo
  const esp=jog=='calmo'?4:.8;if(!b.t||d.f=='conves'||b.t=='Fechar os olhos'&&jog!='calmo'){m.agir=0;return m}
  if(jog=='calmo'&&rnd()<.0002)m.chama++;
  if(t<esp){m.agir=0;return m}
  if(!b.s){cic+=dt;if(cic>.5){cic=0;aperta(!m.agir)}return m}
  if(b.t=='Empurrar'){e+=dt;aperta(e%2.9<2.4);return m}
  if(jog=='calmo'&&b.t=='Andar'&&d.f=='fica'){aperta(t%26<12);return m}
  if(jog=='calmo'&&(b.t=='Deixar descer'||b.t=='Descer')){aperta(t%9<7);return m}
  aperta(1);return m}}

// ---------- Uma descida ----------
const LINHA=process.argv[2]=='--linha',PASSO_=FOSSA.passo;
function joga(op){const d=FOSSA.novo(op.semente??5,{...op,prova:1}),rnd=sorte((op.semente??5)*77+3),m=mao(op.jog||'rapido',rnd),R={d,fases:[],T:0,ev:{},seco:0,secoCade:0,mal:[],inv:0,rel:{}};
 let f='',t0=0,ult=0,falas='',chao0=null,vs=0,tv=-99,dt=op.dt||DT;const lim=op.lim||4000;
 const nov=(d,o)=>{const q=d.T-ult;if(q>R.seco&&d.f!='cade'&&f!='cade'){R.seco=q;R.secoEm=f+' '+mm(ult)+' '+o}if(f=='cade'&&q>R.secoCade){R.secoCade=q}ult=d.T};
 const le=()=>{for(const n of d.ev){R.ev[n]=(R.ev[n]||0)+1;if(op.log&&n!='tique'&&n!='faisca'&&n!='clique')console.log('   ',mm(d.T).padStart(5),d.f.padEnd(9),(d.T-t0).toFixed(1).padStart(6),'z',d.z.toFixed(1).padStart(8),'v',d.v.toFixed(2),'r',d.ritmo.toFixed(0),n,n.startsWith('fala:')?FOSSA.FALAS[+n.slice(5)]:'');
   if(n.startsWith('fase:')){if(f)R.fases.push([f,d.T-t0]);f=n.slice(5);t0=d.T;R.rel[f]=d.rel}if(n!='tique'&&n!='faisca'&&n!='casco'&&n!='clique')nov(d,n);if(op.olha)op.olha(d,n)}d.ev.length=0};
 le();
 while(!d.fim&&d.T<lim){const q=m(d,dt);if(op.antes)op.antes(d,q);FOSSA.passo(d,dt,q);if(op.cada)op.cada(d,q);if((d.chao===null)!=(chao0===null)){chao0=d.chao;if(chao0!==null)nov(d,'CHÃO')}
  // sentido da velocidade
  const s=d.v>.05?1:d.v<-.05?-1:0;if(s&&s!=vs&&d.i>=3&&d.i<17&&!(d.subindo&&d.cena=='tona')&&d.f!='queda1'){if(vs&&d.T-tv<20)R.inv++;if(vs)tv=d.T;vs=s}
  le();for(const k of['z','v','rel','neve','ritmo','h','tq','porca','tranco','lama','gira','onda','bal'])if(!Number.isFinite(d[k]))R.mal.push(k);if(R.mal.length)break}
 R.fases.push([f,d.T-t0]);R.T=d.T;if(!d.fim)R.mal.push('não acabou: '+d.f+' k'+d.k);return R}
const sorte=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
module.exports={joga,mao,mm};if(require.main!==module)return;
if(LINHA){const[,,,modo='inteiro',jog='rapido',sem='5',seg]=process.argv,r=joga({modo,jog,semente:+sem,segunda:seg?1:0,log:1}),p=FOSSA.FASES[modo];
 console.log(r.fases.map(([f,t])=>{const q=p.find(x=>x.id==f).seg;return f+' '+t.toFixed(1)+' ('+q+')'}).join('\n'));console.log('total',mm(r.T),'previsto',mm(p.reduce((a,x)=>a+x.seg,0)),'sem novidade',r.seco.toFixed(0),r.secoEm,'cade',r.secoCade.toFixed(0),'relógio no fundo',(r.rel.grilo/3600).toFixed(2),'volta',((r.rel.conves-r.rel.subida)/60).toFixed(0),'min  inv',r.inv,r.mal.join());process.exit()}

let mal=0;const ok=(n,v,x='')=>{console.log((v?'ok    ':'ERRO  ')+n+(x?'  '+x:''));if(!v)mal++},T00=Date.now(),N=+process.argv[2]||200;
const perto=(a,b,e)=>Math.abs(a-b)<=e;

// 1. velocidade medida em 2012
{const obs=[[1219,2.11],[3810,1.80],[7071,1.44],[8230,1.29],[9754,1.03]];let pior=0;const d=FOSSA.novo(1,{z:700});d.tq=1;const l=[];
 for(const[z,v]of obs){const x=FOSSA.novo(1,{z});for(let i=0;i<60;i++){x.z=z;x.ps=10;x.alvo=null;FOSSA.passo(x,DT,{agir:0,a:0,chama:0,farol:0,vigia:0});}let u=x.v;l.push(u.toFixed(2));pior=Math.max(pior,Math.abs(u/v-1))}ok('1 velocidade contra a medida de 2012',pior<=.05,l.join(' ')+' m/s, pior erro '+(pior*100).toFixed(1)+'%')}
// 2 e 3
{let t=0,z=[],para=0,z1=0,d0;const r=joga({modo:'inteiro',jog:'rapido',semente:5,lim:200,cada(d){if(d.f=='queda1'&&d.k==2){t+=DT;if(t<DT*1.5)z1=d.z-4;for(const q of[10,20,30])if(t>=q&&t-DT<q)z.push(d.z-z1)}/* o cabo larga em qualquer altura da onda: conta-se dali */if(d.f=='agua'&&d.k==1&&!para)para=d.z;d0=d}});
 ok('2 queda1 aos 10, 20 e 30 s',z.length==3&&[15.4,31.9,48.8].every((q,i)=>Math.abs(z[i]/q-1)<=.05),z.map(x=>x.toFixed(1)).join(' ')+' m');
 const d=FOSSA.novo(3,{fase:'agua'});let zz=0,t2=0;while(!(d.f=='agua'&&d.k==1)&&t2<100){FOSSA.passo(d,DT,{agir:0,a:0});t2+=DT}zz=d.z;for(let i=0;i<120*10;i++)FOSSA.passo(d,DT,{agir:0,a:0});ok('3 parada na água fria',para>=115&&para<=132&&Math.abs(d.z-zz)<.5,para.toFixed(1)+' m, e anda '+(d.z-zz).toFixed(2)+' m em 10 s')}
// 4 e 5
{const tab=[[200,.3],[1000,1.3],[3445,4.6],[5372,7.1],[6508,8.6],[8178,10.7],[8932,11.6],[9400,12.2],[10610,13.7],[10884,14],[10927,14.1]],cri=[[5372,7.1,1200],[6508,5.7,1200],[8178,3.7,1200],[8932,2.9,1200],[9400,2.4,1200],[10610,1.6,1200],[10884,.1,55],[10927,0,3]];
 let p=0;for(const[z,t]of tab)p=Math.max(p,Math.abs(FOSSA.toc(z)-t));for(const[z,t,h]of cri){const d=FOSSA.novo(1,{});d.z=z;d.h=h;p=Math.max(p,Math.abs(FOSSA.cri(d)-t))}ok('4 toc e cri pela tabela 4.6',p<=.15,'pior '+p.toFixed(3)+' s');
 let a=0,b=0;for(const modo of['inteiro','curto','calmo']){let t=0,c=0;joga({modo,jog:'rapido',semente:5,lim:800,olha(d,n){if(d.cena=='meio'){if(n=='toc')t=d.T;if(n=='cri')c=d.T}}});b=Math.max(b,Math.abs(t-c));a+=t&&c?1:0}ok('5 o primeiro cri empata com o toc',a==3&&b<=.1,'diferença '+b.toFixed(3)+' s nos três modos')}
// 6
{const at=[[200,21],[600,61],[5372,541],[8178,829],[9400,955],[10610,1081],[10927,1114]],te=[[0,28.4],[200,20],[500,8.5],[1000,4.5],[2000,2.4],[4800,1.47],[5372,1.5],[8727,2.04],[10927,2.45]];
 const p=Math.max(...at.map(([z,a])=>Math.abs(FOSSA.atm(z)/a-1))),q=Math.max(...te.map(([z,a])=>Math.abs(FOSSA.temp(z)-a))),m=(FOSSA.atm(10854.7)-1)*10.1325;ok('6 pressão e temperatura',p<=.02&&q<=.15&&Math.abs(m/11161-1)<=.02,(p*100).toFixed(2)+'% e '+q.toFixed(2)+' °C; no ponto medido '+m.toFixed(0)+' dbar contra 11.161')}
// 7, 9, 10, 11, 14, 19 saem das mesmas descidas
const tudo=[],ruim=[],secos=[];const cedos=[];let respostas=0,cedo=0,invs=0,nBicho=0,foraB=[];
// peixe de verdade, para saber qual foi o último
const GIGA=['cachalote','sifonoforo','clarao','tubarao','fantasma','magna'],PEIXE=['xixarro','machado','tubarao','vibora','caracol'],vidaMa=[];let maisFundo=0,menosG=9;
// quem pergunta e quanto a resposta leva. A 19 chega com o barco já descendo: a ida do som é de onde se falou, a volta até onde se ouve. A fala que responde a cada aperto, e as que o barco ou o navio dizem por conta deles
const RESP={11:'parou',14:'Está pingando',15:'Tudo bem',16:'avisa',17:'fase:estalo',18:'Não sei',19:'Continuar',20:'clac',21:'Cheguei',22:'fase:parede',23:'Fundo',24:'Tem um fio aqui',25:'roca',26:'grilo-solto',27:'motor-para',29:'clac',41:'Tudo bem'};
const olha=S=>(d,n)=>{const q=S.q;
 // a conta é feita no fim do passo, e com o relógio correndo o barco anda uns 20 m nele: q[3] desconta
 if(n=='chama'){const u=2*Math.abs(d.v)*d.ritmo*DG/1500+DG;q.push(['toc',d.T,FOSSA.toc(d.z),u],['cri',d.T,FOSSA.cri(d),u])}
 if(n=='grilo-passa')q.push(['cri',d.T,0,0]);
 if(n=='toc'||n=='cri'){const i=q.findIndex(x=>x[0]==n);respostas++;if(i<0)cedo++,S.mal.push(n+' sem chamado em '+d.f+' '+mm(d.T));else{if(d.T-q[i][1]<q[i][2]-.05-q[i][3])cedo++,S.mal.push(n+' '+(d.T-q[i][1]).toFixed(2)+' e a conta dá '+q[i][2].toFixed(2));q.splice(i,1)}}
 if(n.startsWith('fala:')){const k=+n.slice(5);if(RESP[k]&&!(k==19&&d.f=='cade')){respostas++;const a=S.a[RESP[k]],falta=(k==29||k==20?FOSSA.toc(S.z0):k==19?(FOSSA.toc(S.zs)+FOSSA.toc(d.z))/2:FOSSA.toc(d.z))*.97-.1;if(a===undefined||d.T-a<falta){cedo++;S.mal.push('fala '+k+' em '+d.f+' depois de '+(d.T-a).toFixed(1)+' s')}}}
 S.a[n]=d.T;if(n=='clac')S.z0=d.z};
for(const modo of['inteiro','curto','calmo'])for(const jog of['segura','larga','boia']){const n=Math.ceil(N/3),L=[];let fins={};
 // as do node inteiro levariam minutos: as descidas de sobra repetem a conta com outra semente e com a segunda vez
 for(let i=0;i<n;i++)L.push({modo,jog,semente:i*131+7,segunda:i%3==1,ultimo:['cachalote','sifonoforo','atolla'][i%3]});
 for(const op of L){const S={q:[],a:{},mal:[]};let m0=0,fal=[];const r=joga({...op,dt:DG,lim:3600,antes(d,m){if(m.a!=m0){m0=m.a;S.a[FOSSA.agir(d).t]=d.T;if(FOSSA.agir(d).t=='Continuar')S.zs=d.z}},cada(d){for(const k in d.visto)if(!S[k]){S[k]=1;nBicho++;const b=FOSSA.BICHOS[k],c=FOSSA.chaoEm(d);if(!b.som&&(d.z<b.min-1||d.z>b.max+(b.fo||0)))foraB.push(k+' '+d.z.toFixed(0));if(b.chao&&!(d.parede>0)&&(c===null||c>100))foraB.push(k+' longe do chão '+d.z.toFixed(0));if(PEIXE.includes(k))S.px=[...(S.px||[]),[k,d.z]]}},olha(d,n){if(n.startsWith('encontro:')){S.en=[...(S.en||[]),n.slice(9)];if(d.f=='estalo'||d.f=='cade')vidaMa.push(n+' em '+d.f)}if(n.startsWith('fala:'))fal.push(+n.slice(5));olha(S)(d,n)}});
  const d=r.d;tudo.push(r);invs+=r.inv;cedos.push(...S.mal);fins[d.fim]=(fins[d.fim]||0)+1;
  if(r.mal.length)ruim.push(modo+' '+jog+' '+op.semente+': '+r.mal.join());
  // o último peixe aparece em toda descida que passa por ele, e depois dele não há outro. E quantas coisas maiores que a luz passaram
  if(d.mz>8200){const q=(S.px||[]).slice(-1)[0];if(!q||q[0]!='caracol')vidaMa.push('sem o último peixe: '+op.semente);else maisFundo=Math.max(maisFundo,q[1]);menosG=Math.min(menosG,(S.en||[]).filter(x=>GIGA.includes(x)).length)}
  if(jog=='boia'){if(!r.ev.alavanca&&d.quem!='navio')ruim.push('boia sem o navio soltar');if(!(d.dito[40]&&fal.filter(x=>x==39).length==2))ruim.push(modo+' '+op.semente+' sem as três falas');if(d.mz<9000)ruim.push('parou cedo '+d.mz)}
  else{if(d.fim!='grilo')ruim.push(modo+' '+jog+' '+op.semente+' sem o Grilo');secos.push([r.seco,r.secoEm,r.secoCade,modo,jog])}}}
{let r=joga({modo:'inteiro',jog:'nada',semente:4});const ic=r.d.f=='boia'&&r.d.fim=='voltou'&&r.d.saiu<0;
 ok('7 '+tudo.length+' descidas em três modos e três jogadores',!ruim.length&&ic,ruim.length?ruim.length+' ruins: '+ruim.slice(0,6).join(' | '):'todas acabam; quem só mandou soltar sobe pelo navio; quem não tocou em nada é içado aos '+mm(r.T))}
// 8
{const l=[],P={inteiro:[782,28],curto:[678,29]};let b=true;for(const modo of['inteiro','curto']){const v=[];for(let s=0;s<6;s++)v.push(joga({modo,jog:'rapido',semente:s*17+1}).T);const a=Math.min(...v),c=Math.max(...v),[m,e]=P[modo];if(a<m-e||c>m+e)b=false;l.push(modo+' '+mm(a)+' a '+mm(c)+' (meta '+mm(m)+' ± '+e+' s)')}ok('8 duração de quem não espera',b,l.join('; '))}
{const r=['inteiro','curto','calmo'].flatMap(modo=>[1,2,3].map(s=>joga({modo,jog:'rapido',semente:s}))),p=r.reduce((a,x)=>x.seco>a.seco?x:a),c=Math.max(...r.map(x=>x.secoCade));ok('9 trecho sem novidade',p.seco<=60&&c<=45,'maior '+p.seco.toFixed(0)+' s ('+p.secoEm+'); no cade '+c.toFixed(0)+' s');
 const f=r.map(x=>x.rel.grilo/3600),v=r.map(x=>(x.rel.conves-x.rel.subida)/60),a=x=>Math.min(...x).toFixed(2)+' a '+Math.max(...x).toFixed(2);ok('10 relógio do painel',f.every(x=>x>=2.25&&x<=2.5834)&&v.every(x=>x>=65&&x<=75),'fundo em '+a(f)+' h, volta em '+a(v)+' min')}
ok('11 nenhuma resposta antes da conta do som',!cedo&&respostas>tudo.length*8,respostas+' respostas, '+cedo+' cedo'+(cedo?': '+cedos.slice(0,8).join(' | '):''));
// 12. uma descida só, copiada a cada 5 s: em cada cópia a alavanca é puxada ali
{let n=0,b=[];for(const modo of['inteiro','curto']){const l=[];let p=1;joga({modo,jog:'rapido',semente:11,dt:DG,cada(d){if(d.T>=p&&d.i<16){p+=5;l.push(structuredClone(d))}}});
 for(const d of l){const i0=d.i,de=d.f+' '+mm(d.T),m={...d.m0,agir:0,sobe:1};let t=0;while(!d.fim&&t<400){FOSSA.passo(d,DG,m);d.ev.length=0;t+=DG}const q=premiado(d),foi=d.saiu>=0;n++;if(!d.fim||!Number.isFinite(d.z)||foi!=(q.moedas>0)||!foi&&i0>3)b.push(modo+' '+de+' '+d.f+' '+d.fim+' '+q.moedas)}}ok('12 subir a cada 5 s da missão',!b.length,n+' subidas'+(b.length?', ruins '+b.length+': '+b.slice(0,5).join(' | '):', todas chegam, e todas pagam depois de soltar'))}
// 13
{const faz=(seg,larga,vezes)=>{const d=FOSSA.novo(9,{fase:'grilo'}),m={agir:0,a:0};let t=0,e=0,o={roca:0,esc:0,para:0,solto:0},tr=0;while(!d.fim&&d.f=='grilo'&&t<200){const b=FOSSA.agir(d).t;let q=0;if(b=='Empurrar'){e+=DT;const x=e-.3,c=x%(seg+larga);q=x<0?0:x<(seg+larga)*vezes?c<seg:x%3.4<2.4&&!d.fio.roca}else if(b=='Andar')q=1;else if(b)q=t%1<.5;if(q&&!m.agir)m.a++;m.agir=q?1:0;FOSSA.passo(d,DT,m);t+=DT;for(const n of d.ev){if(n=='roca'){o.roca++;o.g=0}if(n=='escorrega'&&!o.esc){o.esc=1;o.ts=t-tr}if(n=='motor-para')o.para=1;if(n=='grilo-solto'&&!o.solto)o.solto=e}d.ev.length=0;if(d.fio.roca&&m.agir)tr=t;if(!d.fio.roca&&!o.esc)tr=t}return o};
 const a=faz(2.8,.5,99),b=faz(5,6,1),c=faz(10,4,1);ok('13 o fio',!a.roca&&a.solto>0&&b.roca==1&&b.esc&&Math.abs(b.ts-4)<.3&&!b.para&&b.solto>0&&c.para&&c.solto>0,'empurrões curtos: solta em '+a.solto.toFixed(1)+' s sem roçar; 5 s e larga: escorrega em '+(b.ts||0).toFixed(1)+' s; 10 s: o motor para e ele sai aos '+c.solto.toFixed(1)+' s')}
{for(const k in FOSSA.BICHOS){const b=FOSSA.BICHOS[k];if(!(b.min<b.max&&b.n&&b.c&&b.conta&&/^https:/.test(b.link)))foraB.push('ficha '+k)}ok('14 bichos na faixa da fonte e perto do chão',!foraB.length&&nBicho>tudo.length*4,nBicho+' encontros'+(foraB.length?', fora: '+[...new Set(foraB)].slice(0,8).join(' | '):''))}
// 15
function economia(){if(economia.E)return economia.E;const le=f=>fs.readFileSync(R0+f,'utf8').replace(/^if\(typeof module.*$/m,''),M0={exports:{}};
 new Function('module','clamp',['dados.js','especies-arte.js','especies.js','perfis.js','balde.js','coleta.js','economia.js','fossa.js'].map(le).join('\n')+'\nmodule.exports={ECON,FOSSA}')(M0,cl);return economia.E=M0.exports}
function save(){return{coins:0,xp:0,lv:1,fama:0,env:6,spot:0,rod:0,rods:[0],line:0,lines:[0],boat:4,boats:[0,4],bait:'minhoca',baits:{},gear:{},album:{},visto:{},balde:[],bcap:0,fuga:[],cl:null,...economia().ECON.NOVO(),...FOSSA.NOVO()}}
function premiado(d){const{ECON:E,FOSSA:F}=economia();E.agora=()=>100;return F.premio(save(),d)}
{const{ECON:E,FOSSA:F}=economia(),S=save(),d={mz:10927,grilo:{solto:1},pote:1,saiu:0,modo:'inteiro'},R=E.ref(6);let h=100;E.agora=()=>h;const l=[];let m1=0;for(let i=0;i<5;i++){const p=F.premio(S,d);if(!i)m1=p.moedas;l.push(p.fator);S.merc['c:fossa']={u:p.u+p.usa,t:E.jogadas(S,h)};h+=5}
 const c=[1,.85,.63,.49,.4],e0=l.map(x=>x/l[0]);ok('15 prêmio e curva',Math.abs(m1/(13*R*l[0])-1)<.01&&Math.abs(l[0]-1)<.06&&l.every((x,i)=>perto(x,c[i],.02)),'régua '+R+', primeira '+m1+' moedas ('+(m1/R).toFixed(2)+' × ref); '+l.map(x=>x.toFixed(2)).join(' ')+(typeof S.merc=='object'?'':' sem merc'))}
// 16
{const r=sorte(8),lixo=[null,undefined,NaN,-1,1e99,'x','',[],{},true,Infinity,-Infinity,2.7,[1],{a:1},3,10927,20000,'cachalote'],p=()=>lixo[r()*lixo.length|0];let b=0;for(let i=0;i<300;i++){let x=i%7?{}:p();if(x&&typeof x=='object'&&!Array.isArray(x)){for(const k of['e','q','m','b','f','a','t','u','c','g','h'])if(r()<.8)x[k]=p();if(r()<.4)x.b={cachalote:1,dragao:1,pepino:0};if(r()<.4)x.f=Array.from({length:r()*20|0},()=>r()<.5?{m:1,a:.2,d:3,s:5,h:9,z:'x'}:p())}
  const a=FOSSA.conserta(x),c=FOSSA.conserta(a),k=JSON.stringify(a);if(k!=JSON.stringify(c)||!Number.isInteger(a.e)||a.e<0||a.e>3||a.q<0||a.m<0||a.m>10927||a.g<0||!Number.isInteger(a.g)||a.e==3&&!a.g||!(a.h>=0&&a.h<=5)||a.f.length>12||Object.keys(a.b).some(q=>!FOSSA.BICHOS[q])||a.f.some(f=>Object.keys(f).join()!='m,a,d,s,h')||JSON.stringify(Object.keys(a))!=JSON.stringify(Object.keys(FOSSA.NOVO().fossa)))b++}ok('16 conserta com 300 saves estragados',!b,b?b+' ruins':'sempre ficha boa, e a segunda vez não muda nada')}
// 17
{const c=op=>{const l=[];const r=joga({...op,cada(d){if((d.T*120|0)%600==0)l.push(d.z,d.v,d.rel,d.porca,d.h)}});return JSON.stringify([l,r.T,r.ev,r.d])};const a={modo:'inteiro',jog:'larga',semente:42,segunda:1};ok('17 a mesma semente e os mesmos comandos',c(a)==c(a)&&c(a)!=c({...a,semente:43}),'idêntica, número por número')}
// 18
{const t=[...FOSSA.FALAS.slice(1),...Object.values(FOSSA.BICHOS).flatMap(b=>[b.n,b.conta]),...(()=>{const s=new Set(),d=FOSSA.novo(1,{});joga({modo:'inteiro',jog:'calmo',semente:2,cada(d){s.add(FOSSA.agir(d).t)}});joga({modo:'inteiro',jog:'rapido',semente:2,cada(d){s.add(FOSSA.agir(d).t)}});return[...s]})()],
 ruimT=t.filter(x=>/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]|cuidado|(^|[.!?] )calma\b|fique calm|limiting|triton|deepsea|challenger|trieste|fendouzhe|shinkai|kaiko|nereus|alvin|rolex|cameron|piccard|walsh|vescovo|titan\b/iu.test(x));ok('18 textos',!ruimT.length&&FOSSA.FALAS.length==43,t.length+' textos'+(ruimT.length?': '+ruimT.join(' | '):''))}
ok('19 a velocidade não vai e volta',!invs,invs+' vezes');
ok('20 o último peixe, e nada vivo no silêncio',!vidaMa.length&&maisFundo>8100&&maisFundo<=8179&&menosG>=2,'visto em todas, o mais fundo a '+maisFundo.toFixed(0)+' m; pelo menos '+menosG+' passagens maiores que a luz por descida'+(vidaMa.length?': '+[...new Set(vidaMa)].slice(0,5).join(' | '):''));
// 21. quem mora no escuro muda de uma descida para a outra
{const b=[];let novos=0,n=0;const junto=new Set(),volta=new Set(),prim=FOSSA.ESCURO.inteiro.filter(o=>FOSSA.VAGA[o.cena]).length;for(let s=0;s<120;s++){const a=FOSSA.novo(s,{}),v={};for(const k of[...a.vida,a.encontro])v[k]=1;junto.add(a.vida.join());if(a.vida.length<prim)b.push(s+' vazia na primeira');
  const c=FOSSA.novo(s+500,{segunda:1,ultimo:a.encontro,b:v}),x=c.vida.filter(k=>!v[k]).length;volta.add(c.vida.join());novos+=x;n++;if(!x)b.push(s+' repetida na segunda');
  for(const m of[{},{segunda:1}]){const g=FOSSA.novo(s,{...m,bl:1});if(g.vida.some(k=>FOSSA.GRANDE[k]))b.push(s+' bicho grande de perto')}}
 ok('21 a segunda descida traz outros',!b.length&&junto.size>=2&&volta.size>=4,junto.size+' combinações na primeira e '+volta.size+' na segunda, com '+(novos/n).toFixed(1)+' bichos que a pessoa não tinha visto'+(b.length?': '+b.slice(0,5).join(' | '):''))}
// 22. o teto de duração do pedido vale também para quem volta, e para cada encontro
{const l=[];let b=true;for(const[modo,m]of[['inteiro',860],['curto',690]]){let p=0;for(const e of['cachalote','sifonoforo','atolla'])for(const seg of[0,1])p=Math.max(p,joga({modo,jog:'rapido',semente:9,encontro:e,segunda:seg,dt:DG}).T);if(p>m)b=false;l.push(modo+' '+mm(p)+' (teto '+mm(m)+')')}ok('22 teto de duração com qualquer encontro',b,l.join('; '))}
console.log((mal?mal+' com erro':'tudo certo')+', '+((Date.now()-T00)/1000).toFixed(1)+' s');process.exit(mal?1:0);
