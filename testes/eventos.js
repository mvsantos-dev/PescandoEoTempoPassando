// Simula 1.000 horas de jogo com o clima e o mar de verdade e confere o diretor de eventos (eventos.js).
// node testes/eventos.js [horas]      (cerca de 1 minuto; divide em 4 processos)
const D=__dirname+'/../',cp=require('child_process'),EV=require(D+'eventos.js');
const HORAS=+process.argv[2]||1000,parte=process.argv[3];
const PROF={0:9,1:4,2:14,3:8,4:26,5:400,6:4000,7:30,8:22,9:420,10:240,11:28,12:190,13:450,14:300,15:200,16:900,17:40};
const VENTO={0:.9,1:.75,2:.8,3:.7,4:1,5:1.25,6:1.3,7:.95,8:.95,9:1.25,10:.9,11:.95,12:1.05,13:1.1,14:1.25,15:.9,16:1.3,17:1.1};
const LUG=['baia','mangue','lago','rio','recife','mar','abismo','costa','caribe','africa','medit','indico','pacifico','japao','norte','artico','antartida','australia'];
if(parte!==undefined){
 const CLIMA=require(D+'clima.js'),MAR=require(D+'mar.js');let R=(+parte+1)*7919;const sorte=()=>{R=(R+0x6D2B79F5)|0;let t=Math.imul(R^R>>>15,1|R);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const hs=HORAS/4,cont={},fora=[],G=[],tempo={},elig={},prim=[];let dois=0,rep=0,ant=null,vivo=0,rouba=0,brigas=0;
 // cada partida dura 25 horas e passeia pelos lugares; a cada 25 a 40 minutos o jogador viaja
 for(let p=0;p<hs/25;p++){CLIMA.inicia(null,7.5,(+parte)*1000+p+1);const d=EV.diretor(sorte);let env=0,troca=0,m=null,jan=0,vistas=0,ultG=null,saidas=0,viu=0;
  for(let s=0;s<25*3600;s++){CLIMA.step(1);if(s>=troca){troca=s+(25+15*sorte())*60;env=s<3600?[0,1,7][sorte()*3|0]:sorte()*18|0;MAR.zera({lug:LUG[env],U:4,D:-.6,mare:[0,0],ruido:()=>0})}
   const e=CLIMA.e,h=e.h,mare=CLIMA.agora/12.42*2*Math.PI,cor=Math.abs(Math.sin(mare));if(s%3==0)m=MAR.step(3,{lug:LUG[env],U:e.V*VENTO[env],D:e.D,mare:[0,0],ruido:CLIMA.ruido});
   const mes=EV.mes(CLIMA.agora),dia=(CLIMA.agora/24)%29.53,briga=s%150<28,c={env,mes,hora:h,vento:e.V*VENTO[env],nuvem:e.N,chuva:e.R,instavel:e.I,trovoada:e.T,neblina:e.F,lua:.5-.5*Math.cos(dia/29.53*2*Math.PI),mar:Math.hypot(m.H,m.h*m.ser),corrente:cor,vaza:Math.sin(mare)<0,prof:PROF[env],briga,aberto:env==0&&s%3000<800,barra:env==0&&s%3000<800,estreito:env==0&&s%3000>2400,canal:env==0&&s%3000<2000};
   if(s==troca-1);let n=d.passo(1,c);if(briga&&s%150==20){brigas++;const l=d.ladrao(c,sorte()*12);if(l){rouba++;n=l}}
   tempo[env]=(tempo[env]||0)+1;const J=env>3&&(EV.JUB[env]||[]).includes(mes);if(J)jan++;
   if(n){cont[n.id]=(cont[n.id]||0)+1;const lua=c.lua;
    // regras escritas de novo, sem usar as do diretor
    const gelo=[14,15,16].includes(env),no=h>18.8||h<5.2,R={'iceberg':gelo,'aurora':gelo&&no,'jubarte-salta':env>3&&env!=15&&env!=10,'jubarte-bate-cauda':env>3&&env!=15&&env!=10,'migracao-de-baleias':env>3,'orcas-criam-ondas-contra-gelo':env==16&&[12,1,2].includes(mes),'plancton-bioluminescente':no,'mar-leitoso':no&&[11,12,13].includes(env),'lulas-subindo-a-noite':no&&PROF[env]>60,'tromba-d-agua':!gelo&&env!=9&&e.N>.5,'golfinhos-rotadores':[4,8,11,12].includes(env),'borrifo-de-cachalote':PROF[env]>200,'onda-excepcional-rogue':env>4&&c.mar>1.6,'mare-vazante-forte':env<2,'raio-perto':e.T>.3,'fogo-de-santelmo':e.T>.3,'erupcao-submarina':env==12||env==13,'habitat-de-sargaco-flutuante':[4,5,8].includes(env),'navio-mercante-e-esteira':env!=1&&env!=2&&env!=3,'manta-em-voo-e-salto':[4,7,8,11,12,17].includes(env),'peixe-lua-na-superficie':env>3&&!no}[n.id];
    if(R===false||(env==2||env==3)&&!['raio-perto','chuva-forte-e-rajada'].includes(n.id))fora.push(n.id+' em '+LUG[env]+' às '+h.toFixed(1));
    if(d.ativos.filter(x=>x.d.tam=='g').length>1)dois++;if(n.d.tam=='g'){if(ultG==n.id)rep++;ultG=n.id;G.push(n.id)}if(n.id=='jubarte-salta')vistas++}
   if(d.ativos.length)vivo++}
  prim.push([jan/3600,vistas,d.jub.s])}
 process.stdout.write(JSON.stringify({cont,fora,dois,rep,tempo,prim,vivo,rouba,brigas,seg:hs*3600}));process.exit()}

let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++};
const doc=require(D+'docs/eventos.json').eventos;ok('48 eventos, os mesmos do arquivo',EV.LISTA.length==48&&doc.every(e=>EV.POR[e.id]),EV.LISTA.length+'');ok('cinco fases em todos',EV.LISTA.every(e=>e.s&&e.s.length==5&&e.s.every(x=>x>0)));
ok('sempre um sinal antes',EV.LISTA.every(e=>e.s[0]>=3),'o mais curto: '+Math.min(...EV.LISTA.map(e=>e.s[0]))+' s');
// primeira baleia até a segunda saída
{let tarde=0,n=0;for(let i=0;i<400;i++){const d=EV.diretor();const c=e=>({env:e,mes:9,hora:10,vento:4,nuvem:.3,chuva:0,instavel:.1,trovoada:0,neblina:0,lua:.5,mar:.8,corrente:.2,prof:PROF[e],briga:false});let v=0;for(const e of[0,5,0,5])for(let s=0;s<900;s++){const x=d.passo(1,c(e));if(x&&x.id=='jubarte-salta'&&!v)v=1}n++;if(!v)tarde++}ok('a primeira baleia perto vem até a segunda saída ao mar aberto na época dela',tarde==0,(n-tarde)+' de '+n+' partidas')}
const t0=Date.now();Promise.all([0,1,2,3].map(i=>new Promise(r=>{let o='';const p=cp.spawn(process.execPath,[__filename,HORAS,i]);p.stdout.on('data',x=>o+=x);p.stderr.on('data',x=>process.stderr.write(x));p.on('close',()=>r(JSON.parse(o)))}))).then(L=>{
 const S={cont:{},fora:[],dois:0,rep:0,tempo:{},prim:[],vivo:0,seg:0,rouba:0,brigas:0};for(const l of L){for(const k in l.cont)S.cont[k]=(S.cont[k]||0)+l.cont[k];for(const k in l.tempo)S.tempo[k]=(S.tempo[k]||0)+l.tempo[k];S.fora.push(...l.fora);S.dois+=l.dois;S.rep+=l.rep;S.prim.push(...l.prim);S.vivo+=l.vivo;S.seg+=l.seg;S.rouba+=l.rouba;S.brigas+=l.brigas}
 console.log('\n'+(S.seg/3600)+' horas simuladas, passeando pelos 18 lugares. Quantas vezes cada evento apareceu:');
 for(const t of['p','m','g'])console.log({p:'pequenos',m:'médios',g:'enormes'}[t]+': '+EV.LISTA.filter(e=>e.tam==t).map(e=>e.n+' '+(S.cont[e.id]||0)).join(', '));
 const n=t=>EV.LISTA.filter(e=>e.tam==t).reduce((s,e)=>s+(S.cont[e.id]||0),0),H=S.seg/3600,j=S.prim.reduce((a,p)=>[a[0]+p[0],a[1]+p[1]],[0,0]);console.log('');
 ok('os 48 aparecem',EV.LISTA.every(e=>S.cont[e.id]),EV.LISTA.filter(e=>!S.cont[e.id]).map(e=>e.id).join(', '));ok('nada em lugar errado',!S.fora.length,S.fora.slice(0,5).join('; '));ok('nunca dois enormes juntos',!S.dois);ok('nenhum enorme repetido em seguida',!S.rep);
 ok('pequenos com frequência, médios às vezes, enormes raros',n('p')>n('m')*.9&&n('m')>n('g')*3,'um pequeno a cada '+(H*60/n('p')).toFixed(0)+' min, um médio a cada '+(H*60/n('m')).toFixed(0)+' min, um enorme a cada '+(H/n('g')).toFixed(1)+' h');
 ok('jubarte: uma a cada 2 ou 3 horas de mar aberto na época dela',j[0]/j[1]>=2&&j[0]/j[1]<=3,(j[0]/j[1]).toFixed(1)+' h ('+j[1]+' em '+j[0].toFixed(0)+' h)');
 console.log('mar com alguma coisa acontecendo: '+(S.vivo/S.seg*100).toFixed(0)+'% do tempo. Tubarão ladrão: '+S.rouba+' de '+S.brigas+' brigas ('+(S.rouba/S.brigas*100).toFixed(1)+'%). '+((Date.now()-t0)/1000).toFixed(0)+' s de conta');
 console.log(ruim?ruim+' com erro':'tudo certo');process.exit(ruim?1:0)});
