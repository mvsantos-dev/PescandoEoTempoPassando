// O fone na água (HIDRO). Olhar para o hidrofone no barco e apertar E baixa a ponta: o que vem pelo ar abafa e entra o que vem por baixo.
// Cada som sai do que existe de verdade ali perto: bichos (BICHOS), navio e barco (COISAS), peixe que ronca (ESPECIES.naAgua), jubarte na época (EVENTOS), chuva, pedra e mangue.
// Embaixo o som anda a 1.500 m/s e quase não tem lado: sem HRTF, só um pouco de esquerda e direita (som.js). A banda é a de um aparelho barato: 70 Hz a 7,5 kHz.
// O que passa disso foi baixado para caber: AGUDO diz por quanto cada voz foi dividida. A ficha do item avisa. O resto dos números é ajuste do jogo.
const HIDRO=(()=>{
 const AGUA=1500,PI=Math.PI,sv=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},vol=SND.perda,dist=(x,z)=>Math.hypot(x-OFF.x,z-OFF.z);
 const{N,R,osc,rui,FAZ}=SND.tijolo;
 // boto-cinza assobia até 66,7 kHz; golfinho, até uns 20 kHz; o estalo do camarão e a chuva fina passam de 10 kHz (estimado)
 const AGUDO={boto:8,golfinho:3,camarao:2.5,chuva:2.5};
 // onde ele fica em cada barco, em metros do barco: perto da pessoa e fora do caminho da caixa e do balde
 const ONDE=[[-.36,.31,.48],[.42,.44,1.46],[-.78,1.06,1.6],[-1,1.51,3],[-.9,4.73,8.4]];
 ONDE[5]=[-.34,.29,0];
 ONDE[6]=[-1.88,.76,-3.38];
 let on=false,k=0,fila=[],B='',G0=null,ouviu=false;
 const ouve=(x,z,f)=>{const d=dist(x,z);fila.push({t:d/AGUA,f:()=>SND.dentro(x,z,()=>f(d))})},conta=(t,raro)=>LEGENDA.diz(t,undefined,undefined,raro);
 const pode=()=>has('hidrofone')&&fpOn();

 // ---------- Laços ----------
 // o mar falando sozinho: vento e onda lá em cima viram um chiado grave
 FAZ.leito=g=>{const f=rui('lowpass',520,.3);f.connect(g);return(k,t)=>k*.5*(.85+.15*Math.sin(t*.7))};
 // camarão-de-estalo: fritura. Estalos curtos sorteados uma vez e repetidos em 3 s
 FAZ.estala=g=>{const A=SND.ac,n=A.sampleRate*3|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let j=0;j<330;j++){const i0=Math.random()*(n-400)|0,a=.12+.88*Math.random()**5,m=60+Math.random()*180|0;for(let i=0;i<m;i++)d[i0+i]+=a*(Math.random()*2-1)*Math.exp(-i/(m*.18))}
  const s=A.createBufferSource(),f=A.createBiquadFilter();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=4200;f.Q.value=.5;s.connect(f);f.connect(g);s.start();SND.tijolo.nasc.push(s);return k=>k*.5};
 FAZ.pingo=g=>{const f=rui('bandpass',5600,.6);f.connect(g);rui('bandpass',1500,1.2).connect(g);return(k,t)=>k*.3*(.7+.3*Math.abs(Math.sin(t*19)*Math.sin(t*31.3)))};
 // hélice: a água ferve nas pás e o chiado pulsa na passagem delas (rpm/60/red x pas)
 FAZ.helice=g=>{const A=SND.ac,f=rui('bandpass',620,.35),m=A.createGain(),l=osc('sine',12,.42),r=rui('lowpass',95,.6);m.gain.value=.58;f.connect(m);l.connect(m.gain);m.connect(g);r.connect(g);return(k,t,o)=>{const q=o.q||{},v=(q.rpm||700)/60/(q.red||3)*(q.pas||4);l.o.frequency.setTargetAtTime(v,A.currentTime,.1);return k*.5}};
 FAZ.fluxo=g=>{rui('lowpass',330,.4).connect(g);return(k,t)=>k*.8*(.7+.3*Math.sin(t*3.1)*Math.sin(t*1.3))};

 // ---------- Vozes ----------
 // família da corvina e da pescada: bate na bexiga como num tambor. Peixe maior, mais grave e mais lento
 const RONCA=/^(Micropogonias|Pogonias|Cynoscion|Menticirrhus|Isopisthus|Argyrosomus|Sciaen|Umbrina|Larimus|Stellifer|Bairdiella|Macrodon|Nebris|Paralonchurus|Atractoscion|Plagioscion)/;
 const ronca=(v,cm)=>{const f=clamp(5200/cm,55,260)*rnd(.92,1.08),n=4+rnd(6)|0,p=clamp(cm/900,.045,.13);for(let i=0;i<n;i++){const t=i*p*rnd(.95,1.05);N(f,p*.8,'triangle',.34*v,f*.82,t,.005);R('bandpass',f*2.6,f*2,p*.7,.4*v,.005,t,2.5)}};
 const assobio=(v,boto)=>{let t=0;for(let i=0,n=1+rnd(2.4)|0;i<n;i++){const f=boto?rnd(2900,4300):rnd(2300,3600),a=rnd(1.25,1.6);if(boto){N(f,.26,'sine',.12*v,f*a,t,.03);t+=rnd(.4,.8)}else{N(f,.34,'sine',.12*v,f*a,t,.05);N(f*a,.36,'sine',.1*v,f*rnd(.8,1),t+.27,.05);t+=rnd(.8,1.3)}}},
  buzina=(v,n=16)=>{let t=0,p=.09;for(let i=0;i<n;i++){R('bandpass',5200,4600,.012,.55*v,.001,t,2);t+=p;p=Math.max(.018,p*.88)}};
 const clique=v=>{R('bandpass',2600,2100,.02,1.3*v,.001,0,1.2);R('bandpass',2300,1900,.016,.5*v,.001,.026,1.2)};
 const orca=v=>{const f=rnd(620,820);N(f,.5,'sawtooth',.06*v,f*1.5,0,.03);N(f*1.5,.42,'sawtooth',.06*v,f*1.15,.42,.03);N(f*2.1,.8,'sine',.05*v,f*2.8,.05,.1)},gemido=(v,a,b,d)=>{N(a,d,'sine',.5*v,b,0,d*.3);N(a*2,d*.9,'triangle',.12*v,b*2,.03,d*.3)};
 // canto da jubarte: frases que se repetem algumas vezes antes de mudar, com o eco fraco do fundo. Frase nova a cada sessão
 let tema=null;const verso=()=>Array.from({length:3+rnd(3)|0},()=>pick([[rnd(180,300),rnd(320,620),rnd(.9,1.8)],[rnd(420,700),rnd(180,260),rnd(1,2.2)],[rnd(110,160),rnd(95,130),rnd(.7,1.3)],[rnd(700,1100),rnd(1100,1700),rnd(.4,.8)]]));
 function canta(v){if(!tema||tema.n--<=0)tema={n:2+rnd(3)|0,u:verso()};let t=0;for(const[a,b,d]of tema.u){N(a,d,'sine',.3*v,b,t,d*.25);N(a*2.01,d*.9,'triangle',.07*v,b*2.01,t+.02,d*.3);N(a,d,'sine',.09*v,b,t+.55,d*.3);t+=d+rnd(.25,.7)}return t}

 // ---------- Quem está lá ----------
 let lista=[],tl=0,cam=0,ronq=[],lua=0,jub=null,tR=2,tJ=3,tA=2,tM=4,tK=0,nh=0;const T={};
 const especie=id=>/^(tursiops|stenella|delphinus|steno|pseudorca|globicephala|delphinapterus|monodon)/.test(id)?'golfinho':/^sotalia/.test(id)?'boto':/^physeter/.test(id)?'cachalote':/^orcinus/.test(id)?'orca':/^megaptera/.test(id)?'jubarte':/^(balaen|eubalaena|eschrichtius)/.test(id)?'baleia':'';
 const PEDRA=/recife|caribe|indico|pacifico|medit|africa|japao|australia|costa/;
 function repara(){lista=BICHOS.lista.filter(b=>!b.fim&&!b.mudo&&!b.calado&&especie(b.id)).map(b=>({b,k:especie(b.id)}));
  const l=S.env<2?MARGEM.on?MARGEM.lugar(0,0):{mangue:0,pedra:0,canal:0}:null;let p=PEDRA.test(E.id)?.6:0;if(S.env<2){p=Math.max(.12,l.pedra,l.mangue*.8);if(!MARGEM.on)for(const c of LUGAR.coisas)p=Math.max(p,vol(dist(c.x,c.z),14)*.9)}else if(S.env<4)p=0;cam=p;
  const o={env:S.env,noite:isNight(),lamina:S.env<2?Math.max(1.5,MARGEM.on?MARGEM.fundo(0,0):8):undefined,lugar:l?(['mangue','pedra','canal'].find(q=>l[q]>.35)):undefined,modos:['pesca','solta','observar']};
  const tudo=ESPECIES.naAgua(o);let t=0;for(const v of tudo)t+=v[1];ronq=tudo.filter(([s])=>RONCA.test(s.ci||'')&&s.cm);lua=t?ronq.reduce((a,v)=>a+v[1],0)/t:0;
  // jubarte ao longe: fica parada num ponto do mundo enquanto a sessão durar
  const mes=EVENTOS.mes(CLIMA.agora);if((EVENTOS.JUB[S.env]||[]).includes(mes)){if(!jub){const a=rnd(2*PI),r=rnd(700,2400);jub={x:OFF.x+Math.sin(a)*r,z:OFF.z+Math.cos(a)*r}}}else jub=null}
 function vozes(dt){if((tl-=dt)<0){tl=.7;repara()}const vento=WIND.sp,H=MAR.total(),v=Math.hypot(NAV.vel||0),L=(n,k,q)=>SND.laco(n,k,undefined,undefined,{via:'agua',...q});
  L('leito:mar',.12+.3*sv(0,13,vento)+.2*sv(.1,1.6,H));L('estala:camarao',cam);L('pingo:chuva',sky.r>.03?Math.pow(sky.r,.7)*.9:0);L('fluxo:casco',sv(.12,1.2,v)*.9+sv(.35,1,Math.abs(tide.cur))*.08);
  // hélices: as três mais perto. O som na água vai longe. Cada barco guarda o seu número, senão um som pula de um para o outro quando a ordem muda
  const N0=COISAS.lista.filter(c=>c.k=='navio'||c.k=='barco'&&Math.hypot(c.vx||0,c.vz||0)>.3).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z)).slice(0,3);N0.forEach(c=>{const g=c.k=='navio',d=dist(c.x,c.z),w=vol(d,g?260:90)*(g?1:.7);SND.laco('helice:'+(c.helice=c.helice||++nh),w,c.x,c.z,{via:'agua',...(g?{rpm:640,red:4,pas:5}:{rpm:1500,red:2,pas:3})});if(w>.12)conta(g?'hélice de navio, na água':'hélice de barco, na água',30)});
  const M=AMBIENTE.motor;if(M&&M.k&&M.q)L('helice:meu',M.k*.9,M.q);
  if((tR-=dt)<0){const c=ronq.length?lua*(.6+.9*sky.night)*(S.env<2?1:.7):0;tR=c>.02?rnd(1.4,5)/clamp(c*2.2,.25,1.6):8;const s=c>.02&&ESPECIES.escolhe(ronq);if(s){const a=rnd(2*PI),r=rnd(5,42),cm=ESPECIES.cm(s,ESPECIES.sorteia());for(let i=0,n=1+rnd(3)|0;i<n;i++)fila.push({t:i*rnd(.7,1.6),f:()=>ouve(OFF.x+Math.sin(a)*r,OFF.z+Math.cos(a)*r,D=>{ronca(vol(D,12),cm);conta('ronco de peixe, embaixo',20)})})}}
  for(const{b,k}of lista){const x=b.E[0],z=b.E[2],d=dist(x,z);let t=T[b.id+k];if(t===undefined)t=T[b.id+k]=rnd(.5,3);if((T[b.id+k]=t-dt)>0)continue;
   if(k=='golfinho'||k=='boto'){T[b.id+k]=rnd(1.2,5);if(d<420)ouve(x,z,D=>{const w=vol(D,60);if(rnd()<.62){assobio(w,k=='boto');conta(k=='boto'?'assobio de boto, embaixo':'assobio de golfinho, embaixo',10)}else buzina(w)})}
   else if(k=='cachalote'){T[b.id+k]=rnd(.55,.8);if(d<3000)ouve(x,z,D=>{clique(vol(D,220));conta('cliques de cachalote, embaixo',14)})}
   else if(k=='orca'){T[b.id+k]=rnd(3,9);ouve(x,z,D=>{orca(vol(D,110));conta('chamado de orca, embaixo',12)})}
   else if(k=='jubarte'){T[b.id+k]=rnd(9,16);ouve(x,z,D=>{canta(vol(D,160)*.9);conta('canto de baleia, embaixo',14)})}
   else{T[b.id+k]=rnd(8,18);ouve(x,z,D=>{/^euba|^balaena-/.test(b.id)?gemido(vol(D,160),85,175,1):gemido(vol(D,200),rnd(64,78),rnd(50,58),rnd(2,3.4));conta('gemido de baleia, embaixo',14)})}}
  if(jub&&!lista.some(o=>o.k=='jubarte')&&(tJ-=dt)<0){tJ=9;const d=dist(jub.x,jub.z);ouve(jub.x,jub.z,D=>{tJ=canta(vol(D,420))+rnd(1.2,4);conta('canto de baleia, longe',25)})}
  if((tA-=dt)<0){tA=rnd(2,7);ouve(OFF.x+rnd(-3,3),OFF.z+rnd(-3,3),()=>{for(let i=0,n=2+rnd(5)|0;i<n;i++)N(rnd(180,420),rnd(.06,.15),'sine',.05,rnd(420,760),i*rnd(.05,.12),.01)})}}
 // o que cai, sopra ou rompe também chega por baixo, e chega antes: na água o som anda mais de 4 vezes mais depressa
 function liga(){if(ouviu)return;ouviu=true;for(const[n,f]of[['aoImpacto',q=>ouve(q.x,q.z,D=>SND.queda(clamp(q.forca||.2,.05,1),vol(D,60)*.8))],['aoRomper',q=>ouve(q.x,q.z,D=>SND.borbulha(vol(D,30)))]]){const a=BICHOS[n];BICHOS[n]=q=>{a(q);if(k>.2)f(q)}}}

 // ---------- Baixar e recolher ----------
 function troca(x=!on){if(x==on||x&&!pode())return;on=x;if(on){liga();tl=0;tR=rnd(1,3);tJ=rnd(1,3);tA=.6;SND.plop();SND.agua(.4);for(const k in T)delete T[k]}else{SND.agua(.5);SND.grab()}}
 function quadro(dt){if(on&&(!pode()||G.st=='trip'||B!=S.boat+'/'+S.env)){on=false;jub=null}B=S.boat+'/'+S.env;
  // na briga a pessoa tira o fone do ouvido
  const x=on&&G.st!='fight'&&G.st!='deck'?1:0;k+=(x-k)*(1-Math.exp(-dt/(x?.55:.25)));if(k<.004&&!x)k=0;SND.hidro=k;
  if(k>.03&&(!S.mute||S.leg))vozes(dt);if(!k){fila=[];return}
  if(fila.length){for(const s of fila)s.t-=dt;const v=fila.filter(s=>s.t<=0);if(v.length){fila=fila.filter(s=>s.t>0);for(const s of v)s.f()}}}
 // cabo: da caixa até a borda, folgado, e dali até a água, com a boinha que segura a ponta. Borda alta: ele corre pelo convés e sobe a parede. b: onde está a boinha; vazio quando a borda a esconde de quem está no barco
 function fio(casco){if(!on||!pode())return null;const p=ONDE[S.boat],b=B3[S.boat],l=p[0]<0?-1:1,h=hbf(b,p[2]),s=shf(b,p[2])+.05,a=casco([p[0]+l*.08,p[1]+.09,p[2]]),c=casco([l*(h+.02),s,p[2]]),w=casco([l*(h+.7),0,p[2]+.4]),e=b.eye[1]+FB().pe*(1-NAV.senta);w[1]=FP.height(w[0],w[2])+.03;
  const cai=(A,B,q)=>[.25,.5,.75].map(k=>A.map((v,i)=>v+(B[i]-v)*k-(i==1?q*4*k*(1-k):0))),pe=s-b.fy>.55?[[p[0]+l*.16,b.fy+.03,p[2]+.03],[l*h*.94,b.fy+.03,p[2]+.1]].map(casco):cai(a,c,.05),ve=e-e*h/(h+.7)>s+.04;return{p:[a,...pe,c,...(ve?[...cai(c,w,.09),w]:[])],b:ve?w:null}}
 return{troca,quadro,fio,AGUDO,get on(){return on},get k(){return k},get onde(){return pode()?ONDE[S.boat]:null},texto:()=>on?'Recolher o hidrofone':'Baixar o hidrofone',_:{ouve,ronca,assobio,buzina,clique,orca,gemido,canta,get fila(){return fila},get lista(){return lista},get ronq(){return ronq},get jub(){return jub}}}})();
