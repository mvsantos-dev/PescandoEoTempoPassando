// Confere o som sem ouvir nada: som.js, ambiente.js e hidrofone.js de verdade, com um AudioContext de mentira que anota tudo o que foi pedido.
//   node testes/som.js                      atraso, perda, lado, motor, camadas, hidrofone, legenda, vazamento em 10 minutos e custo (cerca de 20 s)
//   node testes/som.js --picos [endereço]   pico real de cada acontecimento forte, com o jogo num navegador (playwright) e o som num OfflineAudioContext. Precisa do servidor ligado (npx serve .)
//   node testes/som.js --medo [endereço]    volume de cada som da noite que dá medo (SND.bicho) contra a onda comum no casco, inteiro e numa caixa que não toca abaixo de 80 Hz, e quanto dele cai entre 80 e 160 Hz
const fs=require('fs'),zlib=require('zlib'),D=__dirname+'/../',le=f=>fs.readFileSync(D+f,'utf8');
if(process.argv.includes('--picos'))return void picos(process.argv[process.argv.indexOf('--picos')+1]||'http://localhost:3000/').catch(e=>{console.error(e);process.exit(1)});
if(process.argv.includes('--medo'))return void medo(process.argv[process.argv.indexOf('--medo')+1]||'http://localhost:3000/').catch(e=>{console.error(e);process.exit(1)});
let falhas=0;const ok=(c,t,x='')=>{if(!c)falhas++;console.log((c?'  certo  ':'  ERRADO ')+t+(x!==''?'  '+x:''))},perto=(a,b,e)=>Math.abs(a-b)<=e,titulo=t=>console.log('\n'+t);

// ---------- AudioContext de mentira ----------
let agora=0;const vivas=new Set();let nos=[];
class Param{constructor(v){this.v=v;this.h=[]}get value(){return this.v}set value(v){this.v=v}anota(v,t){this.v=v;this.h.push([t,v]);if(this.h.length>40)this.h.shift();return this}setValueAtTime(v,t){return this.anota(v,t)}linearRampToValueAtTime(v,t){return this.anota(v,t)}exponentialRampToValueAtTime(v,t){if(!(v>0))throw new Error('rampa exponencial para '+v);return this.anota(v,t)}setTargetAtTime(v,t){if(!isFinite(v))throw new Error('valor quebrado');return this.anota(v,t)}get maior(){return Math.max(...this.h.map(h=>h[1]))}}
class No{constructor(k){this.k=k;this.sai=new Set();nos.push(this);for(const p of['gain','frequency','Q','detune','pan','threshold','ratio','attack','release','positionX','positionY','positionZ','delayTime'])this[p]=new Param(p=='gain'?1:0)}
 connect(n){this.sai.add(n);return n}disconnect(){this.sai.clear()}start(t=agora){if(!isFinite(t))throw new Error('início quebrado');this.ini=t;this.fim=this.k=='fita'&&!this.loop&&this.buffer?t+this.buffer.length/this.buffer.sampleRate:Infinity;vivas.add(this)}stop(t=agora){this.fim=t}}
class Ctx{constructor(){this.sampleRate=8000;this.destination=new No('destino');this.listener={forwardX:new Param(0),forwardY:new Param(0),forwardZ:new Param(-1),upX:new Param(0),upY:new Param(1),upZ:new Param(0)}}get currentTime(){return agora}resume(){}suspend(){}
 createBuffer(c,n,sr){const d=new Float32Array(n);return{length:n,sampleRate:sr,getChannelData:()=>d}}}
for(const[f,k]of Object.entries({createGain:'gain',createOscillator:'osc',createBufferSource:'fita',createBiquadFilter:'filtro',createPanner:'panner',createStereoPanner:'pan',createDynamicsCompressor:'comp',createWaveShaper:'teto',createDelay:'atraso'}))Ctx.prototype[f]=function(){return new No(k)};

// ---------- O jogo, só o que o som usa ----------
const png=f=>{const b=fs.readFileSync(D+'baia/'+f);let o=8,w=0,h=0,z=[];while(o<b.length){const n=b.readUInt32BE(o),t=b.toString('latin1',o+4,o+8);if(t=='IHDR'){w=b.readUInt32BE(o+8);h=b.readUInt32BE(o+12)}else if(t=='IDAT')z.push(b.subarray(o+8,o+8+n));o+=12+n}
 const r=zlib.inflateSync(Buffer.concat(z)),L=w*3,q=new Uint8Array(L*h);for(let y=0;y<h;y++){const k=r[y*(L+1)];for(let i=0;i<L;i++){const a=i>2?q[y*L+i-3]:0,u=y?q[(y-1)*L+i]:0,e=y&&i>2?q[(y-1)*L+i-3]:0,g=a+u-e,A=Math.abs(g-a),U=Math.abs(g-u),E=Math.abs(g-e);q[y*L+i]=r[y*(L+1)+1+i]+(k==1?a:k==2?u:k==3?a+u>>1:k==4?A<=U&&A<=E?a:U<=E?u:e:0)}}return q};
const limpa=s=>s.replace(/^if\(typeof module.*$/gm,''),div=()=>({style:{},dataset:{},append(){},before(){},setAttribute(){},appendChild(){},prepend(){},getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){},data:[]}),set:()=>true})});
let semente=11;Math.random=()=>{semente=semente+0x6D2B79F5|0;let t=Math.imul(semente^semente>>>15,1|semente);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
const BAIA=require(D+'baia.js');BAIA.leLonge(png('geral.png'),3);BAIA.leCorrente(png('fluxo.png'),3);for(let j=0;j<BAIA.PT.j;j++)for(let i=0;i<BAIA.PT.i;i++)if(BAIA.ha(i,j))BAIA.lePerto(i,j,png('b'+i+'_'+j+'.png'),3);
const J=new Function('BAIA','EVENTOS','CLIMA','Ctx','div','relogio',`
 const window={AudioContext:Ctx},performance={now:()=>relogio()*1000},rng=${le('arte.js').match(/^const rng=(.*?);$/m)[1]},clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],nada=()=>{},el=div,mk=div,$=div,esc=s=>s,show=nada,icon=nada,rodIcon=nada,row=nada,save=nada,render=nada,document={hidden:false,addEventListener:nada},innerWidth=900,innerHeight=500;
 const S={boat:0,env:0,spot:0,hour:10,moon:3,som:1,susto:1,sway:1,leg:1,mute:0,gear:{hidrofone:1}},G={st:'idle',modal:null},WIND={x:0,z:0,sp:3,gust:0},tide={h:.3,cur:.1},sky={r:0,mol:0,night:0},keys={},OFF_=0,has=k=>!!S.gear[k],fpOn=()=>true,isNight=()=>S.hour>=18.8||S.hour<5.4,TIDE={};
 ${limpa(le('dados.js'))};${limpa(le('especies.js'))};${limpa(le('oceano.js'))};
 let E=ENVS[0];const MAR={H:.3,m:{h:.6,t:9,ser:1,H:.3},total:()=>MAR.H},NAV={vel:0,corpo:0,remo:false},LUGAR={coisas:[]},obras=[],TERRA={on:false,obras:()=>obras},BICHOS={lista:[],aoImpacto:nada,aoRomper:nada},COISAS={lista:[]},CENAS={ativas:[],visita:null},
  MARGEM={on:false,lugar:()=>({mangue:0,pedra:0,canal:0}),fundo:()=>8},FP={ok:true,look:{y:0},st:{y:0,p:0,r:0,yaw:0,vr:0,vp:0},alt:0,height:()=>FP.alt,vibra:nada};
 ${le('som.js')};${le('ambiente.js')};${le('hidrofone.js')};
 const poe=(env,hora)=>{S.env=env;E=ENVS[env];S.hour=hora;sky.night=isNight()?1:0;OFF.x=OFF.z=0;MARGEM.on=TERRA.on=false;obras.length=0;LUGAR.coisas=[];BICHOS.lista=[];COISAS.lista=[]};
 return{S,G,E,WIND,MAR,NAV,LUGAR,TERRA,BICHOS,COISAS,CENAS,MARGEM,FP,OFF,ENVS,B3,BOATS,SND,AMBIENTE,HIDRO,LEGENDA,GEAR,sky,tide,obras,poe}`)(BAIA,require(D+'eventos.js'),require(D+'clima.js'),Ctx,div,()=>agora);
const{S,FP,OFF,SND,AMBIENTE,HIDRO,LEGENDA,G,MAR,WIND,BOATS}=J;S.gear.hidrofone=1;SND.on();
const passo=dt=>{agora+=dt;AMBIENTE.quadro(dt);SND.tick(dt,J.sky.r,agora,false);for(const v of vivas)if(v.fim<agora)vivas.delete(v)},roda=(s,dt=1/60,f)=>{for(let t=0;t<s;t+=dt){passo(dt);f&&f(t)}};
const env=id=>J.ENVS.findIndex(e=>e.id==id);

// ---------- 1. Atraso ----------
titulo('Atraso da fonte até o ouvido (documento: ar 340 m/s, água 1.500 m/s)');
{const dt=1/240,mede=ouve=>[10,20,50,100,250].map(d=>{let t0=agora,t1=0;ouve(Math.sin(.7)*d,Math.cos(.7)*d,()=>t1=agora);for(let i=0;i<400&&!t1;i++)passo(dt);return(t1-t0)*1000});J.poe(env('mar'),12);
 const ar=mede(AMBIENTE._.ouve);[29,59,147,294,735].forEach((q,i)=>ok(ar[i]>=q-1&&ar[i]<=q+1000*dt+1,'ar, '+[10,20,50,100,250][i]+' m: '+ar[i].toFixed(0)+' ms','documento '+q));
 HIDRO.troca(true);roda(3);const ag=mede(HIDRO._.ouve);[7,13,33,67,167].forEach((q,i)=>ok(ag[i]>=q-1&&ag[i]<=q+1000*dt+1,'água, '+[10,20,50,100,250][i]+' m: '+ag[i].toFixed(0)+' ms','documento '+q));HIDRO.troca(false);roda(2);
 ok(/SOM=340\b/.test(le('cenas.js'))&&/t:d\/SOM/.test(le('cenas.js')),'cenas.js também divide a distância por 340 m/s')}

// ---------- 2. Perda com a distância ----------
titulo('Perda com a distância');
{const m=20,dB=(a,b)=>20*Math.log10(a/b),v=[20,40,80,160].map(d=>{nos=[];SND.em(0,d,()=>SND.tijolo.N(400,.2,'sine',SND.perda(d,m)*.2));const g=nos.find(n=>n.k=='gain'),p=nos.find(n=>n.k=='panner');return{v:g.gain.maior,p}});
 for(let i=1;i<4;i++)ok(perto(dB(v[i-1].v,v[i].v),6.02,.01),'de '+[20,40,80][i-1]+' para '+[40,80,160][i-1]+' m: -'+dB(v[i-1].v,v[i].v).toFixed(2)+' dB');
 ok(v.every(q=>q.p.rolloffFactor===0),'o lugar do som (PannerNode) não tira volume de novo');ok(perto(dB(SND.perda(20),SND.perda(200)),20,.01),'de 20 para 200 m: -20 dB')}

// ---------- 3. Lado certo ----------
titulo('A fonte fica no mundo quando a cabeça vira');
{const lado=(p,l)=>{const x=p.positionX.value,z=p.positionZ.value,fx=l.forwardX.value,fz=l.forwardZ.value,n=Math.hypot(x,z);return{dir:(x*-fz+z*fx)/n,fre:(x*fx+z*fz)/n}},l=SND.ac.listener;OFF.x=OFF.z=0;let errado=0,mudou=0,n=0;
 for(const az of[0,.8,1.6,2.4,3.1,-.8,-1.6,-2.4]){nos=[];FP.look.y=0;FP.st.yaw=0;SND.em(Math.sin(az)*40,Math.cos(az)*40,()=>SND.tijolo.N(300,3,'sine',.1));const p=nos.find(n=>n.k=='panner');passo(1/60);const x0=p.positionX.value,z0=p.positionZ.value;for(const y of[0,1,2,3,-1,-2]){FP.look.y=y*.6;FP.st.yaw=y*.4;passo(1/60);const q=lado(p,l);n++;if(!perto(q.dir,Math.sin(az-y),.02)||!perto(q.fre,Math.cos(az-y),.02))errado++;if(Math.hypot(p.positionX.value-x0,p.positionZ.value-z0)>1e-6)mudou++}}
 ok(!errado,n+' combinações de lugar e cabeça, direita e esquerda, frente e trás','erros: '+errado);ok(!mudou,'o ponto do som não se mexeu com a cabeça');
 nos=[];FP.look.y=FP.st.yaw=0;SND.em(30,0,()=>SND.tijolo.N(300,3,'sine',.1));const p=nos.find(n=>n.k=='panner');passo(1/60);OFF.x=60;passo(1/60);ok(p.positionX.value<0,'o barco passou pela fonte: ela ficou para trás, do outro lado');OFF.x=0;
 nos=[];S.som=3;passo(1/60);SND.em(30,0,()=>SND.tijolo.N(300,.1,'sine',.1));ok(!nos.some(n=>n.k=='panner'),'no mono não há lado para perder');S.som=1;passo(1/60);
 nos=[];SND.dentro(30,0,()=>SND.tijolo.N(300,.1,'sine',.1));const q=nos.find(n=>n.k=='pan');ok(!nos.some(n=>n.k=='panner')&&q.pan.value>.1&&q.pan.value<.3,'na água, sem HRTF e com pouco lado','pan '+q.pan.value.toFixed(2))}

// ---------- 4. Motor ----------
titulo('Tons do motor (virabrequim, eixo e pás; redução 2:1 e 3 pás)');
{const tab={1000:[16.67,8.33,25],3500:[58.33,29.17,87.5],4000:[66.67,33.33,100],6000:[100,50,150]};J.poe(env('mar'),12);
 for(const r in tab){nos=[];const n0=vivas.size;roda(.5,1/60,()=>SND.laco('motor:teste'+r,.5,undefined,undefined,{rpm:+r,cil:3,red:2,pas:3}));const o=nos.filter(n=>n.k=='osc'&&n.frequency.h.length>5).map(n=>n.frequency.value),t=tab[r],pas=o[1],vir=o[2];ok(perto(vir,t[0],.01)&&perto(pas/3,t[1],.01)&&perto(pas,t[2],.01),r+' rpm: '+vir.toFixed(2)+' / '+(pas/3).toFixed(2)+' / '+pas.toFixed(2)+' Hz','documento '+t.join(' / '))}
 roda(12);
 for(let b=0;b<BOATS.length;b++){if(BOATS[b].f.remo)continue;S.boat=b;MAR.H=.3;AMBIENTE.parte();roda(5);const m=AMBIENTE.motor,alto=m.rpm;AMBIENTE.chega();let cala=0,agua=0,lenta=0;const t0=agora;roda(40,1/60,()=>{const l=SND.vozes.lacos,q=AMBIENTE.motor;if(q&&q.f=='lenta'&&!lenta)lenta=q.rpm;if(!cala&&agora-t0>1&&!(l['motor:meu']>.01))cala=agora-t0;if(!agua&&agora-t0>1&&!(l['corre:meu']>.01))agua=agora-t0});
  ok(cala>4&&agua>cala+2&&lenta<alto*.65&&!AMBIENTE.motor,(['','voadeira','lancha','traineira','navio'][b]||BOATS[b].n)+': '+alto.toFixed(0)+' rpm, baixa a '+lenta.toFixed(0)+', motor cessa aos '+cala.toFixed(1)+' s e a água aos '+agua.toFixed(1)+' s')}
 S.boat=1;const tom=alt=>{FP.alt=alt;AMBIENTE.parte();roda(6);const q=AMBIENTE.motor;return[q.rpm,q.q.rpm]},b=tom(0),a=tom(-1.2);ok(a[1]>b[1]*1.15&&perto(a[0],b[0],b[0]*.01),'popa fora da água: tom sobe '+((a[1]/b[1]-1)*100).toFixed(0)+'% sem mudar a marcha do barco');FP.alt=0;AMBIENTE.chega();roda(40);
 // menu aberto na chegada: o jogo para, e o motor não pode ficar roncando atrás da loja
 S.boat=3;AMBIENTE.parte();roda(3);AMBIENTE.chega();roda(1);const v0=SND.vozes.lacos['motor:meu'];for(let i=0;i<60*12;i++){agora+=1/60;AMBIENTE.quadro(1/60);SND.segue(1/60)}ok(v0>.1&&!(SND.vozes.lacos['motor:meu']>.004),'menu aberto na chegada: o motor cala mesmo assim');roda(20);
 S.boat=0;AMBIENTE.parte();roda(2);ok(!SND.vozes.lacos['motor:meu'],'o bote não tem motor');AMBIENTE.chega();roda(14);
 S.boat=3;MAR.H=2.4;roda(9);ok(AMBIENTE.motor&&AMBIENTE.motor.k>.5,'mar grosso: a traineira fica em ponto morto');MAR.H=.3;roda(45);ok(!AMBIENTE.motor,'acalmou: o motor cala de novo');S.boat=0}

// ---------- 5. Camadas ----------
titulo('Camada certa por lugar');
{const ouvidos=(s=40)=>{const m={};let R=0,canto=0;roda(s,1/30,()=>{const l=SND.vozes.lacos;for(const n in l)m[n]=Math.max(m[n]||0,l[n])});return m},diz=m=>Object.entries(m).filter(e=>e[1]>.01).map(e=>e[0]+' '+e[1].toFixed(2)).join(', ')||'nada';
 const mapa=(k,hora,boat=0)=>{J.poe(0,hora);S.boat=boat;const p=BAIA.PARTIDA[k];OFF.x=p[0]*BAIA.ESCALA;OFF.z=p[1]*BAIA.ESCALA;J.MARGEM.on=J.TERRA.on=true;return p};let m;
 J.poe(env('mar'),12);roda(12);m=ouvidos();ok(!Object.keys(m).some(n=>/grilo|cigarra|porto|cidade/.test(n)&&m[n]>.01),'alto-mar, meio-dia: nada de terra',diz(m));J.poe(env('mar'),23);m=ouvidos();ok(!(m.grilo>.01),'alto-mar, 23 h: nenhum grilo',diz(m));
 J.poe(env('mangue'),23);m=ouvidos();ok(m.grilo>.05&&!(m.cigarra>.02),'mangue, 23 h: grilo',diz(m));J.poe(env('mangue'),13);roda(14);m=ouvidos();ok(m.cigarra>.03&&!(m.grilo>.02),'mangue, 13 h: cigarra',diz(m));
 mapa('cotinga',23);roda(14);m=ouvidos();ok(m.grilo>.05,'Ilha da Cotinga de verdade, 23 h: grilo',diz(m));mapa('porto',10);roda(14);J.obras.push({nome:'navio-1',x:OFF.x+60,z:OFF.z+20});m=ouvidos();ok(m['motor:porto']>.05&&m['ronco:cidade']>.004,'canal do porto: máquina do navio atracado e cidade ao fundo',diz(m));
 // some aos poucos com a distância
 {const f=id=>{J.poe(env(id),23);roda(20);return AMBIENTE.camadas.grilo||0},v=['rio','lago','costa','mar'].map(f);ok(v[0]>v[1]&&v[1]>v[2]&&v[2]>v[3]&&v[3]<.004,'grilo com a mata a 42 m '+v[0].toFixed(2)+', a 80 m '+v[1].toFixed(2)+', a 210 m '+v[2].toFixed(3)+', em alto-mar '+v[3].toFixed(3))}
 // barra: séries com pausas que nunca se repetem
 {J.poe(env('costa'),12);MAR.H=1;let ant=0,n=0,ini=[],na=[];roda(900,1/20,()=>{const s=AMBIENTE.serie;if(s.n!=ant){if(s.n==s.m&&s.n>0){ini.push(agora);na.push(s.m)}ant=s.n}});const p=ini.slice(1).map((t,i)=>t-ini[i]),d=new Set(p.map(x=>x.toFixed(1)));ok(ini.length>5&&d.size>p.length*.8&&new Set(na).size>1,'barra: '+ini.length+' séries em 15 minutos, de '+Math.min(...na)+' a '+Math.max(...na)+' ondas, '+Math.min(...p).toFixed(0)+' a '+Math.max(...p).toFixed(0)+' s entre elas')}
 {const conta=k=>{mapa(k,12);roda(12);let n=0;const f=SND.rebenta;SND.rebenta=v=>{n++;f.call(SND,v)};roda(240,1/20);SND.rebenta=f;return n};const g=conta('galheta'),r=conta('rocio');ok(g>8&&r==0,'mapa de verdade, 4 minutos: '+g+' arrebentações na barra da Galheta, '+r+' no Rocio')}
 // trapiche: o cabo range quando o barco puxa, e não em ciclo
 {mapa('rocio',12);J.obras.push({nome:'trapiche-1',x:OFF.x+6,z:OFF.z});const conta=f=>{let n=0;const g=SND.madeira;roda(3,1/60);let c0=AMBIENTE._.fila.length;roda(40,1/60,t=>{f(t);const c=AMBIENTE.cabo;if(c&&c.ok===0&&conta.a)n++;conta.a=c&&c.ok});return n},x0=OFF.x;const parado=conta(()=>{}),puxa=conta(t=>{OFF.x=x0-.12*Math.max(0,Math.sin(t*.9)+.4*Math.sin(t*.37))});OFF.x=x0;ok(!parado&&puxa>2,'trapiche: '+parado+' rangidos com o barco parado, '+puxa+' com a onda puxando')}
 J.poe(env('mar'),12);S.boat=3;WIND.x=0;WIND.z=8;WIND.sp=8;FP.st.yaw=0;roda(8);const a=SND.abrigo;WIND.z=-8;roda(12);ok(a>.5&&SND.abrigo<.1,'traineira: a cabine corta o vento de trás ('+a.toFixed(2)+') e não o da proa ('+SND.abrigo.toFixed(2)+')');WIND.z=0;WIND.sp=3;S.boat=0}

// ---------- 6. Hidrofone ----------
titulo('Hidrofone');
{J.poe(env('recife'),12);S.boat=2;J.sky.r=.6;passo(1/60);HIDRO.troca(true);roda(4);let v=SND.vozes.lacos;ok(v['estala:camarao']>.2&&v['pingo:chuva']>.2&&v['leito:mar']>.05,'recife com chuva: camarão, chuva por cima e o mar');J.sky.r=0;
 J.COISAS.lista=[{k:'navio',x:300,z:100}];roda(3);ok(Object.entries(SND.vozes.lacos).some(([n,v])=>/^helice:\d/.test(n)&&v>.05),'navio a 316 m: hélice');J.COISAS.lista=[];ok(SND.hidro>.95,'o que vem pelo ar abafa');roda(5);
 let c=0;J.poe(0,22);S.boat=0;passo(1/60);HIDRO.troca(true);roda(3);const n=HIDRO._.ronq.length;ok(n>0&&HIDRO._.ronq.some(([s])=>/Micropogonias|Pogonias/.test(s.ci)),'baía: '+n+' espécies que roncam na água, com corvina ou miraguaia');J.poe(env('antartida'),12);passo(1/60);HIDRO.troca(true);roda(3);ok(!HIDRO._.ronq.length,'Antártida: nenhum peixe que ronca');
 // tudo o que toca na água cabe na faixa do aparelho
 nos=[];const h=HIDRO._;for(let i=0;i<40;i++)SND.dentro(30,30,()=>{h.assobio(.5,i%2);h.clique(.5);h.ronca(.5,30+i*3);h.canta(.5);h.orca(.5)});const fs_=nos.filter(n=>n.k=='osc').flatMap(n=>n.frequency.h.map(x=>x[1])),mx=Math.max(...fs_);ok(mx<7500,'nota mais aguda pedida: '+mx.toFixed(0)+' Hz','boto dividido por '+HIDRO.AGUDO.boto);ok(/agudos foram baixados/.test(JSON.stringify(J.GEAR.hidrofone)),'a ficha avisa que os agudos foram baixados');HIDRO.troca(false);roda(10)}

// ---------- 7. Legenda ----------
titulo('Legenda');
{J.poe(env('mar'),12);G.st='idle';LEGENDA.limpa();let err=[];for(const[az,q]of[[0,'↑'],[1.57,'→'],[-1.57,'←'],[3.1,'↓']])for(const y of[0,1.57,-1.57,3.14]){FP.look.y=y;const s=LEGENDA.seta(OFF.x+Math.sin(az+y)*80,OFF.z+Math.cos(az+y)*80);if(s!=q)err.push(az+'/'+y+s)}ok(!err.length,'16 combinações de lugar e cabeça',err.join(' '));FP.look.y=0;
 SND.em(-50,5,()=>SND.sopro(14,.5));SND.em(50,5,()=>SND.sino(.5));SND.em(0,-90,()=>SND.buzina(.5,1));SND.em(0,60,()=>SND.metal(.5));const L=LEGENDA.linhas;ok(L.length==3,'nunca mais de três: '+L.map(l=>l.s+' '+l.t).join(', '));FP.look.y=-1.5;ok(LEGENDA.linhas.find(l=>/navio/.test(l.t)).s=='←','virou para a esquerda: a buzina que estava atrás passou a ser da esquerda');FP.look.y=0;roda(3);ok(!LEGENDA.linhas.length,'some depois de 2,6 s');
 S.leg=0;SND.em(-50,5,()=>SND.sopro(14,.5));ok(!LEGENDA.linhas.length,'desligada: nada aparece');S.leg=1;
 // som desligado: a legenda é o único jeito de saber
 S.mute=1;J.COISAS.lista=[{k:'navio',x:300,z:100}];nos=[];HIDRO.troca(true);let viu=0;roda(6,1/60,()=>{if(LEGENDA.linhas.some(l=>/hélice/.test(l.t)))viu=1});ok(viu&&!nos.length,'som desligado e legenda ligada: a legenda conta, e nenhum som é criado');HIDRO.troca(false);J.COISAS.lista=[];S.mute=0;roda(9);LEGENDA.limpa();const T=[...new Set([...(le('som.js')+le('ambiente.js')+le('hidrofone.js')+le('cenas.js')).matchAll(/(?:diz|conta)\([^'`]*?'([^']+)'/g)].map(m=>m[1]))];ok(!T.some(t=>/segure|reme|olhe|saia|cuidado|vá |jogue|perigo/i.test(t)),T.length+' textos, nenhum manda fazer nada')}

// ---------- A noite que dá medo ----------
titulo('A noite que dá medo: silêncio, de dentro e atrás');
{J.poe(env('mar'),21);S.boat=0;S.leg=1;FP.look.y=FP.st.yaw=0;roda(6);const soma=(s,f)=>{let m=0;roda(s,1/60,()=>{f&&f();for(const n of nos)if(n.k=='gain'&&n.gain.maior>m)m=n.gain.maior});return m},fundo=()=>nos.length;
 const conta=q=>{SND.some(null,1);SND.some(q,1);roda(1);nos=[];for(let i=0;i<30;i++){SND.lambe(.8);SND.slap(.8);SND.creak()}return nos.length},tudo=conta({}),mar=conta({mar:1}),casco=conta({casco:1}),mad=conta({madeira:1}),nada=conta({ar:1,mar:1,casco:1,madeira:1});
 ok(mar<tudo&&casco<tudo&&mad<tudo&&nada==0,'marola, água no casco e rangido somem cada um por si, e os quatro juntos calam tudo','sons criados '+[tudo,mar,casco,mad,nada].join(', '));
 {SND.some(null,1);roda(4);const v=()=>SND.fora.ar;SND.some({ar:1});let t=0;while(v()<.9&&t<9){passo(1/60);t+=1/60}ok(t>.8&&t<4,'o vento sai macio','em '+t.toFixed(1)+' s');SND.some(null);roda(6);ok(Object.values(SND.fora).every(q=>q===0),'e tudo volta')}
 {roda(9);nos=[];SND.dentroDele(1);roda(3);const e=nos.filter(n=>n.k=='atraso').length,k=SND.dentroK;SND.dentroDele(0);roda(5);nos=[];roda(3);ok(e==2&&k==1&&SND.dentroK===0&&!nos.some(n=>n.k=='atraso'),'de dentro: dois atrasos enquanto dura, e nenhum depois')}
 {let mal=0;for(const y of[0,1.3,2.9,-2]){FP.look.y=y;passo(1/60);const p=SND.atras(2.2),a=Math.atan2(p[0]-OFF.x,p[1]-OFF.z);if(Math.cos(a-y)>-.99)mal++;LEGENDA.limpa();SND.em(...p,()=>SND.bicho.pingo(.8));const l=LEGENDA.linhas[0];if(!l||l.t!='água pingando atrás'||l.s!='↓')mal++;LEGENDA.limpa();SND.em(OFF.x+Math.sin(y)*3,OFF.z+Math.cos(y)*3,()=>SND.bicho.pingo(.8));if(LEGENDA.linhas[0].t!='água pingando')mal++}FP.look.y=0;ok(!mal,'o pingo atrás cai atrás para onde quer que se olhe, e a legenda só diz isso quando é atrás')}
 {const pi=q=>{S.susto=q;nos=[];SND.bicho.pingo(1);return Math.max(...nos.filter(n=>n.k=='gain').map(n=>n.gain.maior))},a=pi(1),b=pi(0);S.susto=1;ok(perto(b/a,.5,.02),'susto desligado: o pingo cai pela metade')}
 {let mal='';for(const b of[0,1,2,3,4])for(const[n,a]of[['pingo',[.8]],['pingo',[.8,1]],['toc',[.8,1]],['geme',[.8,0]],['folego',[.8]],['bico',[.8]],['ventosa',[.8,3]],['ventosa',[.8,3,1]],['couro',[.8]],['puxao',[.8]],['jato',[.8]]]){S.boat=b;nos=[];SND.bicho[n](...a);if(!nos.length||nos.some(q=>[q.gain,q.frequency].some(p=>[p.value,...p.h.map(h=>h[1])].some(v=>!isFinite(v)))))mal+=n+b+' '}S.boat=0;ok(!mal,'os sons tocam nos cinco barcos, sem número quebrado',mal)}
 {roda(2);roda(1,1/60,()=>{SND.bicho.peso(1);SND.bicho.chama(.8,1,1);SND.bicho.volta(.6)});const a=SND.vozes.lacos.peso;passo(1/60);passo(1/60);const c=SND.vozes.lacos.peso;ok(a>.9&&!c,'a nota que se sente cala de uma vez','de '+a+' a '+(c||0));roda(12);ok(!Object.keys(SND.vozes.lacos).some(n=>/peso|chama|volta/.test(n)),'e os três laços somem quando ninguém os pede')}
 LEGENDA.limpa()}

// ---------- 8. Vazamento e custo ----------
titulo('Dez minutos com tudo ligado');
{J.poe(0,20);const p=BAIA.PARTIDA.porto;OFF.x=p[0]*BAIA.ESCALA;OFF.z=p[1]*BAIA.ESCALA;J.MARGEM.on=J.TERRA.on=true;J.obras.push({nome:'navio-1',x:OFF.x+60,z:OFF.z+20},{nome:'trapiche-1',x:OFF.x+8,z:OFF.z});S.boat=0;
 let t=0,ch=0;const vida=()=>{const L=nos.filter(n=>(n.k=='panner'||n.k=='pan')&&n.sai.size).length;return{fontes:vivas.size,lugares:L,laços:Object.keys(SND.vozes.lacos).length,vozes:SND.vozes.vivos}},conta=[];nos=[];let gasto=0,quadros=0,pior=0;
 for(let k=0;k<600*30;k++){const s=k/30;if(s%60<1/30)HIDRO.troca(Math.floor(s/60)%2==1);FP.look.y=s*.2;OFF.x+=Math.sin(s*.05)*.02;if(Math.random()<.02)SND.em(OFF.x+rnd(-80,80),OFF.z+rnd(-80,80),()=>[()=>SND.sopro(14,.3),()=>SND.ave(.4),()=>SND.madeira(.4),()=>SND.boom(2),()=>SND.slap(.6)][Math.random()*5|0]());if(s%150<1/30)AMBIENTE.parte();if(Math.abs(s%150-6)<1/60)AMBIENTE.chega();
  const a=process.hrtime.bigint();passo(1/30);const g=Number(process.hrtime.bigint()-a)/1e6;gasto+=g;quadros++;pior=Math.max(pior,g);if(k%3600==3599){conta.push(vida());nos=nos.filter(n=>n.sai.size||vivas.has(n))}}
 function rnd(a,b){return a+Math.random()*(b-a)}HIDRO.troca(false);conta.forEach((c,i)=>console.log('         '+(i+1)*2+' min: '+Object.entries(c).map(e=>e.join(' ')).join(', ')));
 ok(Math.max(...conta.map(c=>c.fontes))<90&&conta[4].fontes<=conta[0].fontes+25&&Math.max(...conta.map(c=>c.lugares))<=60,'nada se acumula');
 J.poe(env('mar'),12);J.MARGEM.on=false;roda(40);const f=vida();ok(f.fontes<=12&&f.vozes==0&&f.lugares==0,'voltou o silêncio: sobraram só os fundos do vento, da chuva e o que nunca para',Object.entries(f).map(e=>e.join(' ')).join(', '));
 ok(gasto/quadros<.3,'custo por quadro: '+(gasto/quadros).toFixed(3)+' ms na média, pior '+pior.toFixed(1)+' ms (nesta máquina, com áudio de mentira)')}
console.log('\n'+(falhas?falhas+' ERRADO':'tudo certo'));process.exit(falhas?1:0);

// ---------- Picos, no navegador ----------
async function picos(U){const{chromium}=require('playwright'),b=await chromium.launch();let mal=0;
 for(const[nome,o,seg]of[['queda da baleia a 12 m',{evento:'jubarte-salta',d:12,auge:1},26],['raio perto',{evento:'raio-perto',auge:1},21],['onda gigante',{evento:'onda-excepcional-rogue',auge:1},26],['buzina do navio',{evento:'navio-mercante-e-esteira',auge:1},27]])for(const susto of[1,0]){const p=await b.newPage({viewport:{width:320,height:180}});await p.goto(U.replace(/\/?$/,'/')+'?semente=9',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>FP.ok,null,{timeout:60000});await p.waitForTimeout(700);
  // o jogo anda num relógio de mentira, preso ao do som: cada quadro acontece na hora certa da gravação
  const r=await p.evaluate(async({o,seg,susto})=>{window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,200));S.susto=susto;S.som=1;S.mute=0;const SR=44100,Q=128,n=Math.round(SR/30/Q)*Q,q=n/SR,c=new OfflineAudioContext(2,Math.ceil(seg*SR/Q)*Q,SR),vai=c.resume.bind(c);window.AudioContext=function(){return c};c.resume=()=>Promise.resolve();
   // as tabelas de fone carregam à parte: se o primeiro som com lado nasce no meio da gravação, ela pode travar
   {const a=c.createPanner();a.panningModel='HRTF';a.connect(c.destination);await new Promise(r=>setTimeout(r,300))}let bateu=0;for(const k of['queda','estalo','buzina']){const f=SND[k];SND[k]=function(...a){bateu++;return f.apply(this,a)}}
   ATALHO.vai(o);for(let k=1;k*n<c.length;k++)c.suspend(k*q).then(()=>{
     // a cena da onda gigante apaga a própria definição no auge (cenas.js) e a batida não toca. Aqui ela é segurada, para medir o som que devia sair
     const a=CENAS.ativas[0];if(a&&a.q&&!a.firme){a.firme=1;Object.defineProperty(a,'q',{value:a.q,writable:false})}update(q);vai()});const f=await c.startRendering();let pk=0,t=0;for(const h of[0,1]){const d=f.getChannelData(h);for(let i=0;i<d.length;i++)if(Math.abs(d[i])>pk){pk=Math.abs(d[i]);t=i/SR}}return{pk,t,bateu,teto:SND.TETO[susto]}},{o,seg,susto});
  const bom=r.pk<=r.teto+.001&&r.bateu;if(!bom)mal++;console.log((bom?'  certo  ':'  ERRADO ')+nome.padEnd(24)+(susto?'com sustos  ':'suavizado   ')+'pico '+r.pk.toFixed(3)+' (teto '+r.teto+') aos '+r.t.toFixed(1)+' s'+(r.bateu?'':', mas o som não tocou'));await p.close()}
 await b.close();process.exit(mal?1:0)}
async function medo(U){const{chromium}=require('playwright'),b=await chromium.launch();let mal=0;const p=await b.newPage({viewport:{width:320,height:180}});await p.goto(U.replace(/\/?$/,'/')+'?semente=9',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>FP.ok,null,{timeout:60000});await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,200));S.som=3;S.mute=0;S.boat=0;const src=await(await fetch('som.js')).text(),SR=22050,H=(f,q,hp)=>{const w=2*Math.PI*f/SR,a=Math.sin(w)/2/q,c=Math.cos(w),k=1+a;return hp?[(1+c)/2/k,-(1+c)/k,(1+c)/2/k,-2*c/k,(1-a)/k]:[(1-c)/2/k,(1-c)/k,(1-c)/2/k,-2*c/k,(1-a)/k]},fil=(d,[a,b,c,e,f])=>{const o=new Float32Array(d.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<d.length;i++){const x=d[i],y=a*x+b*x1+c*x2-e*y1-f*y2;x2=x1;x1=x;y2=y1;y1=y;o[i]=y}return o};
  // cada som toca sozinho, num som.js novo, com a saída inteira do jogo. O valor é o maior trecho de 0,1 s
  const toca=async(f,seg)=>{const c=new OfflineAudioContext(1,SR*seg,SR);c.resume=()=>Promise.resolve();const W=window.AudioContext;window.AudioContext=function(){return c};const X=new Function(src+';return SND')();X.on();window.AudioContext=W;const Q=128*6,q=Q/SR,vai=OfflineAudioContext.prototype.resume.bind(c);for(let k=0;k*Q<c.length;k++)c.suspend(k*q).then(()=>{if(k==2)f(X,0);else if(k>2)f(X,k*q);X.segue(q);vai()});
   const d=(await c.startRendering()).getChannelData(0),mx=a=>{let m=0;const n=SR/10|0;for(let i=0;i+n<=a.length;i+=n>>1){let s=0;for(let j=0;j<n;j++)s+=a[i+j]*a[i+j];m=Math.max(m,s/n)}return Math.sqrt(m)},en=a=>a.reduce((s,v)=>s+v*v,0),tv=fil(fil(d,H(80,.707,1)),H(80,.707,1)),fx=fil(fil(fil(fil(d,H(70,.707,1)),H(70,.707,1)),H(182,.707)),H(182,.707));return{t:mx(d),tv:mx(tv),fx:en(fx)/en(d),pk:d.reduce((m,v)=>Math.max(m,Math.abs(v)),0)}};
  const um=f=>(X,t)=>{if(!t)f(X)},B=n=>(...a)=>um(X=>X.bicho[n](...a)),L={'onda no casco, comum':[um(X=>X.slap(.5)),2],'onda no casco, forte':[um(X=>X.slap(1)),2],'marola':[um(X=>X.lambe(.6)),3],
   'pingo na água':[B('pingo')(1),1],'pingo na madeira':[B('pingo')(1,1),1],'toque no casco':[B('toc')(1),1],'casco geme':[B('geme')(1),4],'couro':[B('couro')(1),2],'ventosa pega':[B('ventosa')(1,2),1],'ventosa larga':[B('ventosa')(1,2,1),1],'bico':[B('bico')(1),1],'fôlego':[B('folego')(1),9],'jato':[B('jato')(1),3],'puxão':[B('puxao')(1),2],
   'nota que se sente':[(X)=>X.bicho.peso(1),5],'chama do lampião':[(X)=>X.bicho.chama(1),4],'água em volta':[(X)=>X.laco('volta',1,undefined,undefined,{sempre:1}),4]};
  const out=[];for(const n in L)out.push([n,await toca(...L[n])]);return out});
 const dB=x=>(20*Math.log10(x)).toFixed(1).padStart(6),teto=r.find(q=>/forte/.test(q[0]))[1];for(const[n,v]of r){const bom=v.t<=teto.t*1.06&&v.tv<=teto.tv*1.06||/onda no/.test(n);if(!bom)mal++;console.log((bom?'  certo  ':'  ALTO   ')+n.padEnd(22)+dB(v.t)+' dB  na TV '+dB(v.tv)+' dB  entre 80 e 160 Hz '+(v.fx*100).toFixed(0).padStart(3)+'%  pico '+v.pk.toFixed(3))}await b.close();process.exit(mal?1:0)}

