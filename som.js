// Som do jogo (SND): efeitos, vento, chuva e o que vem de um lugar do mundo. Tudo é feito na hora por código; não há gravação.
// Três caminhos (docs/imersao-sensorial.md): pelo ar até o ouvido, pelo casco até o convés e pela água até o hidrofone.
//
// SND.em(x,z,f)        tudo o que tocar dentro de f sai do ponto x,z do mundo. Virar a cabeça muda o lado; a fonte fica onde está
// SND.laco(n,k,x,z,q)  som que dura (ferve, ronco, motor, chiado, corre...). Quem quer que ele continue chama a cada passo; parou de chamar, ele some
//                      'motor:meu' é outro motor, com a mesma receita. q.via: 'casco' ou 'agua' muda o caminho
// SND.dentro(x,z,f)    como o em, mas debaixo d'água: só o hidrofone ouve, e quase sem lado
// SND.oco(v,z)         o casco soando pelo material dele. z: onde bateu, em metros do barco (proa positiva). Quem bate no barco (slap, toc, bate, creak) já chama
// SND.hidro 0 a 1: o fone na água. SND.abrigo 0 a 1: cabine entre a pessoa e o vento. SND.baixa 0 a 1: a música cede lugar
// SND.cala             0 a 1: o silêncio antes de algo grande
// SND.vao              0 a 1: o mesmo silêncio, mas da queda (primeira.js). Vale o maior dos dois, para um não desligar o do outro
// SND.some({ar,mar,casco,madeira})   0 a 1 cada: quanto já sumiu do vento, da marola, da água no casco e do rangido. Saem macios, um por vez, e a música sai junto. SND.some(null) traz tudo de volta
// SND.dentroDele(k)    0 a 1: o mundo ouvido de dentro de alguma coisa: tudo acima de 700 Hz se perde e volta um eco curto
// SND.junto(x,z,f)     como o em, mas para o que está do lado de cá, dentro também: não passa por esse filtro
// SND.atras(d,l)       [x,z] a d metros atrás de quem olha agora, l metros para a direita
// SND.bicho            os sons da noite que dá medo, no fim deste arquivo
// SND.segue(dt)        no lugar do tick quando há menu aberto: os laços continuam ou somem, sem música nem marola nova
// A perda pela distância entra uma vez só: ou quem chama já manda o volume certo, ou nada. O atraso (340 m/s) é de quem chama.
const SND=(()=>{let A,out,veu,cas,fun,fim,teto,amb,rainG,tamb,asso,fio=null,casT=1,mus=0,step=0,alvo=null,ruido=null,modo=1,cala=0,yaw=0,LL={},vivos=[],fat=1,vao=0,onde=null,nasc=[],hidro=0,abrigo=0,baixa=0,bxa=0,jun,den=0,dem=0,eco=null;const fo={ar:0,mar:0,casco:0,madeira:0},fa={ar:0,mar:0,casco:0,madeira:0};const para=()=>alvo||out,W=window;
 const N=(f,d,ty='square',v=.08,to,del=0,sobe=0)=>{if(!A||S.mute)return;v*=fat;const t=A.currentTime+del,o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);if(sobe){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+sobe)}else g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(para());o.start(t);o.stop(t+d+.02)};
 const branco=()=>{if(ruido)return ruido;const b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return ruido=b};
 // todos os chiados que duram tocam a mesma fita de 3 s. Se dois caem quase no mesmo ponto dela, um apaga pedaços do outro e a água soa oca: cada um pega o seu ponto, longe dos demais
 let nf=0;const fase=()=>(A.currentTime+nf++*1.8541)%3;
 const noise=(cut,q)=>{const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=branco();s.loop=true;f.type=q;f.frequency.value=cut;g.gain.value=0;s.connect(f).connect(g).connect(out);s.start(0,fase());g.fc=f;return g};
 // sopro de ruído: o corte vai de f0 a f1 em d segundos. sobe: tempo até o ponto mais forte
 const R=(ty,f0,f1,d,v,sobe=.008,del=0,Q=.9)=>{v*=fat;if(!A||S.mute||v<.0015)return;const t=A.currentTime+del,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=branco();s.loop=true;f.type=ty;f.Q.value=Q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+sobe);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(f).connect(g).connect(para());s.start(t,Math.random()*2.5);s.stop(t+d+.03)};
 // nota que se sustenta: buzina, sirene
 const T=(fs,d,v,ty='sawtooth',corte=900,sobe=.12)=>{if(!A||S.mute||v<.0015)return;const t=A.currentTime,g=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=corte;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+sobe);g.gain.setValueAtTime(v,t+d-.25);g.gain.linearRampToValueAtTime(.0001,t+d);f.connect(g).connect(para());for(const h of fs){const o=A.createOscillator();o.type=ty;o.frequency.setValueAtTime(h*.97,t);o.frequency.linearRampToValueAtTime(h,t+.2);o.connect(f);o.start(t);o.stop(t+d+.02)}};

 // ---------- Som com lugar ----------
 // Espalhamento esférico: 6,02 dB a menos a cada vez que a distância dobra, uma vez só (o PannerNode está com rolloff 0). m: até uns 0,7 m metros o som chega inteiro.
 // Ambiente e hidrofone usam esta conta. As cenas (cenas.js) têm a delas, m/(m+d), que cai menos de perto e igual de longe
 const perda=(d,m=20)=>Math.min(1,.7*m/Math.max(d,.01));
 // O ouvido fica na origem do barco e olha para onde a pessoa olha. No WebAudio o z cresce para trás: por isso o sinal trocado.
 // Atrás da cabeça e longe, o agudo se perde: é o que ajuda a separar frente de trás quando não há fone
 const FONE=1,CAIXA=2,MONO=3;
 const qual=()=>S.som?S.som:typeof FP!='undefined'&&FP.leve?CAIXA:FONE;
 function corte(x,z){const dx=x-OFF.x,dz=z-OFF.z,d=Math.hypot(dx,dz)||1,c=(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d;return Math.min(17000,Math.max(700,17000*Math.exp(-d/230)*(1-.5*Math.max(0,-c))))}
 function ponto(x,z,via){if(via=='agua')return molhado(x,z);const f=A.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.frequency.value=corte(x,z);const vai=via=='junto'?jun:out;if(modo==MONO){f.connect(vai);return{ent:f,f,x,z}}const p=A.createPanner();p.panningModel=modo==FONE?'HRTF':'equalpower';p.distanceModel='linear';p.rolloffFactor=0;p.refDistance=1;const o={ent:f,f,p,x,z};lugar(o);f.connect(p);p.connect(vai);return o}
 // Debaixo d'água o som chega igual aos dois ouvidos (1.500 m/s) e não há orelha que ajude: sobra um pouco de esquerda e direita (ajuste do jogo)
 function molhado(x,z){const f=A.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.connect(fun);const o={ent:f,f,x,z,m:1};if(A.createStereoPanner){f.disconnect();const p=o.pan=A.createStereoPanner();f.connect(p);p.connect(fun)}lugar(o);return o}
 function lugar(o){if(o.m){const dx=o.x-OFF.x,dz=o.z-OFF.z,d=Math.hypot(dx,dz)||1;o.f.frequency.value=Math.max(500,9000*Math.exp(-d/900));if(o.pan)o.pan.pan.value=modo==MONO?0:.26*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/d;return}if(!o.p)return;const dx=o.x-OFF.x,dz=o.z-OFF.z,d=Math.hypot(dx,dz)||1,k=Math.min(1,d/.8)/d*2;if(o.p.positionX){o.p.positionX.value=dx*k;o.p.positionY.value=0;o.p.positionZ.value=-dz*k}else o.p.setPosition(dx*k,0,-dz*k)}
 function vira(){const l=A.listener,s=Math.sin(yaw),c=-Math.cos(yaw);if(l.forwardX){l.forwardX.value=s;l.forwardY.value=0;l.forwardZ.value=c;l.upX.value=0;l.upY.value=1;l.upZ.value=0}else l.setOrientation(s,0,c,0,1,0)}
 function em(x,z,f,via){const w=onde;onde=via&&via!='junto'?null:[x,z];if(!A||S.mute||!isFinite(x)||!isFinite(z)){try{f()}finally{onde=w}return}const o=ponto(x,z,via),a=alvo;alvo=o.ent;try{f()}finally{alvo=a;onde=w}o.ate=A.currentTime+7;vivos.push(o);if(vivos.length>40)solta(vivos.shift())}
 const solta=o=>{try{(o.pan||o.p||o.f).disconnect()}catch(e){}};
 // legenda opcional (ambiente.js): diz o que tocou e de que lado. Som que mal se ouve não ganha legenda
 const diz=(t,v=1,raro=0,x=onde&&onde[0],z=onde&&onde[1])=>{if(v>.045&&typeof LEGENDA!='undefined')LEGENDA.diz(t,x===null?undefined:x,z===null?undefined:z,raro)};

 // ---------- Pelo casco ----------
 // O que bate no barco chega por dois caminhos: pelo ar, como sempre, e pelo que está debaixo dos pés, quase na mesma hora (por isso não há atraso nem eco aqui).
 // A batida é uma só, então a energia se reparte: o ar fica com AR do volume de antes e o casco soa com o resto. O total não cresce (testes/som.js --picos confere).
 // Tons de cada casco: [Hz, volume, segundos]. Madeira abafa logo, alumínio canta, fibra faz tum, aço ressoa comprido. Ajuste do jogo
 const AR=.74,CASCO=[
  [[148,1,.13],[262,.5,.09],[431,.22,.06]],
  [[196,.8,.26],[447,.6,.34],[883,.34,.3],[1410,.16,.22]],
  [[112,1,.16],[218,.42,.11],[356,.16,.07]],
  [[84,1,.2],[151,.55,.15],[247,.24,.1]],
  [[58,.9,.42],[129,.7,.55],[243,.4,.48],[412,.2,.36]]];
 // >>> canoa: CASCO[5]=[[Hz, volume, segundos],...];
 // tronco maciço, mais surdo que a tábua do bote. Ajuste do jogo
 CASCO[5]=[[132,1,.11],[236,.45,.08],[398,.18,.05]];
 // <<< canoa
 // antes de sq, que mede todos
 // >>> oceanica: CASCO[6]
 // fibra grossa e oca: mais surda que a da lancha. Ajuste do jogo
 CASCO[6]=[[86,1,.2],[168,.42,.13],[290,.15,.08]];
 // <<< oceanica
 // mais forte perto da pessoa. Sem z, foi ali por perto
 const perto=z=>{const p=typeof B3=='undefined'?0:B3[S.boat].eye[2]+(typeof NAV=='undefined'?0:NAV.corpo||0);return 1/(1+(z===undefined?1:Math.abs(z-p))/2.6)};
 // A energia é a da pancada, não uma a mais: o casco é dividido pelo próprio tamanho (sq), então aço ressoa mais comprido, não mais alto. e: volume da pancada x raiz da duração
 const sq=CASCO.map(c=>Math.sqrt(c.reduce((s,[,g,d])=>s+g*g*d,0)));
 function vibra(e,z){if(!A||S.mute||(e*=perto(z))<.0015)return;const a=alvo,k=fat,j=rnd(.96,1.04),b=CASCO[S.boat]?S.boat:0;alvo=cas;fat=1;for(const[f,g,d]of CASCO[b])N(f*j,d*rnd(.92,1.08),'sine',.78*e*g/sq[b],f*j*.97,0,.004);alvo=a;fat=k}
 const oco=(v,z)=>vibra(.118*Math.min(1,v),z);
 const bateu=(v,d,z,f)=>{fat=AR;try{f()}finally{fat=1}vibra(v*Math.sqrt(d),z)};

 // ---------- Sons que duram ----------
 // Cada laço nasce na primeira vez em que é pedido. k é o volume pedido neste quadro; o maior pedido vence
 const osc=(ty,f,g)=>{const o=A.createOscillator(),v=A.createGain();o.type=ty;o.frequency.value=f;v.gain.value=g;o.connect(v);o.start();v.o=o;nasc.push(o);return v},rui=(ty,f,Q=.8)=>{const s=A.createBufferSource(),b=A.createBiquadFilter();s.buffer=branco();s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=Q;s.connect(b);s.start(0,fase());nasc.push(s);return b};
 const FAZ={
  // peixe miúdo batendo na superfície: chiado picotado
  ferve:g=>{rui('bandpass',2900,.7).connect(g);return(k,t,o)=>k*.13*(.35+.65*Math.abs(Math.sin(t*23)*Math.sin(t*37.7)))},
  ronco:g=>{const a=rui('lowpass',120,.4);a.connect(g);return(k,t)=>k*.85*(.75+.25*Math.sin(t*1.7)*Math.sin(t*.61))},
  chiado:g=>{rui('highpass',5200,.5).connect(g);osc('sawtooth',118,.12).connect(g);return(k,t)=>k*.05*(.4+.6*Math.abs(Math.sin(t*61)*Math.sin(t*17)))},
  // água que corre no casco e o vento de deslocamento
  corre:g=>{rui('bandpass',620,.6).connect(g);return(k,t,o)=>k*.16*(1-(o.pt?0:fo.casco))},
  fole:g=>{rui('lowpass',520,.5).connect(g);return k=>k*.2},
  // motor: rotação, explosões e passagem das pás (rpm/60, redução e número de pás). q: {rpm, cil, red, pas, ar, corte}
  // Os tons de marcha lenta ficam abaixo de 40 Hz e a caixa da TV não os toca. Quem conta o motor ali é o sopro do escape: ruído médio que bate uma vez por explosão
  motor:g=>{const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.connect(g);const a=osc('sawtooth',60,.5),b=osc('triangle',25,.7),c=osc('square',30,.16),r=rui('bandpass',330,.6),rg=A.createGain(),p=A.createGain(),s=A.createBiquadFilter();rg.gain.value=.5;for(const n of[a,b,c])n.connect(f);const l=osc('sawtooth',25,-.5);p.gain.value=.5;l.connect(p.gain);r.connect(p);p.connect(s);s.connect(rg);rg.connect(g);s.type='lowpass';s.frequency.value=1200;return(k,t,o)=>{const q=o.q||{},v=(q.rpm||1100)/60,n=A.currentTime;a.o.frequency.setTargetAtTime(v*(q.cil||3)/2,n,.08);b.o.frequency.setTargetAtTime(Math.max(22,v/(q.red||2)*(q.pas||3)),n,.08);c.o.frequency.setTargetAtTime(v,n,.08);l.o.frequency.setTargetAtTime(v*(q.cil||3)/2,n,.08);f.frequency.setTargetAtTime(q.corte||300+v*7,n,.1);s.frequency.setTargetAtTime((q.corte||420)*3,n,.1);rg.gain.setTargetAtTime(5.5+(q.ar||0)*3,n,.1);return k*.2}}};
 // >>> corrico: som que dura: FAZ.nome=g=>{...;return(k,t,o)=>volume}. Quem toca chama SND.laco(nome,k,x,z,q) a cada quadro
 FAZ.catraca=g=>{/* o dente do molinete correndo: ruído estreito picado uma vez por dente. q.v: metros de linha por segundo */const a=rui('bandpass',2300,2.4),b=rui('bandpass',4700,3),p=A.createGain(),l=osc('square',34,.5),q=A.createGain();q.gain.value=.5;p.gain.value=.5;l.connect(p.gain);a.connect(p);b.connect(q);q.connect(p);p.connect(g);return(k,t,o)=>{const v=(o.q&&o.q.v)||2;l.o.frequency.setTargetAtTime(14+v*9,A.currentTime,.1);return k*.3}};
 // <<< corrico
 // fica mudo sozinho quando ninguém chama
 // >>> iscas: som que dura
 // <<< iscas
 function laco(n,k,x,z,q){if(!(k>.004))return;if(x!==undefined&&k>.1){if(n=='motor')diz(q&&q.red==4?'motor de navio':'motor de barco',k,30,x,z);else if(n=='ferve')diz('água fervilhando',k,30,x,z)}if(!A||S.mute)return;let o=LL[n];if(!o){const g=A.createGain();g.gain.value=0;nasc=[];o=LL[n]={g,k:0,v:0,f:FAZ[n.split(':')[0]](g),fora:true,via:q&&q.via,sempre:q&&q.sempre,s0:0,nasc}}if(k>o.k){o.k=k;o.q=q;if(x!==undefined){if(!o.pt){o.g.disconnect();o.pt=ponto(x,z,o.via);o.g.connect(o.pt.ent)}o.pt.x=x;o.pt.z=z;o.fora=false}else if(o.fora){o.g.connect(o.via=='casco'?cas:o.via=='agua'?fun:out);o.fora=false}}}
 // quem ficou calado some de vez: laço parado ainda gasta conta no som, e a TV sente
 const acaba=n=>{const o=LL[n];for(const f of o.nasc)try{f.stop();f.disconnect()}catch(e){}o.g.disconnect();if(o.pt)solta(o.pt);delete LL[n]};
 function quadro(dt){if(!A)return;const m=qual();if(m!=modo){modo=m;for(const o of Object.values(LL))if(o.pt){solta(o.pt);o.pt=ponto(o.pt.x,o.pt.z,o.via);o.g.disconnect();o.g.connect(o.pt.ent)}}
  if(typeof FP!='undefined'&&FP.ok){const y=FP.look.y+FP.st.yaw;if(isFinite(y)){yaw=y;vira()}}const t=A.currentTime;for(const o of vivos){lugar(o);if(!o.m)o.f.frequency.value=corte(o.x,o.z)}if(vivos.length&&vivos[0].ate<t){for(const o of vivos)if(o.ate<t)solta(o);vivos=vivos.filter(o=>o.ate>=t)}
  for(const n in LL){const o=LL[n];if(o.q&&o.q.corta&&!o.k)o.v=0;o.v+=(o.k-o.v)*Math.min(1,dt*(o.k>o.v?5:2.2));o.k=0;const v=o.v<.003?0:o.f(o.v,t,o)*(o.sempre?1:1-Math.max(cala,vao)*.8);o.g.gain.setTargetAtTime(v,t,.03);if(o.pt){lugar(o.pt);if(!o.pt.m)o.pt.f.frequency.value=corte(o.pt.x,o.pt.z)}if(v)o.s0=0;else if((o.s0+=dt)>8)acaba(n)}
  if(teto&&S.susto!=susto)teto.curve=curva(susto=S.susto)}
 // Teto: abaixo da metade dele o som passa igual; dali para cima dobra e nunca passa. Com os sustos suavizados o teto é metade
 let susto=1;const TETO=[.45,.9],curva=q=>{const T=TETO[q?1:0],n=2049,c=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*4,a=Math.abs(x),h=T*.5;c[i]=Math.sign(x)*(a<h?a:h+h*Math.tanh((a-h)/h))}return c};
 // de dentro: a entrada do eco só existe enquanto se está lá. Dois atrasos curtos, que voltam um no outro, fazem uma parede perto de todos os lados
 function dentro(dt){if(Math.abs(dem-den)<.002&&den==dem&&!eco)return;den+=(dem-den)*Math.min(1,dt*3);if(Math.abs(dem-den)<.004)den=dem;
  if(den>0&&!eco&&A.createDelay){const a=A.createDelay(.2),b=A.createDelay(.2),f=A.createBiquadFilter(),r=A.createGain(),e=A.createGain();a.delayTime.value=.029;b.delayTime.value=.047;f.type='lowpass';f.frequency.value=820;r.gain.value=.42;e.gain.value=0;veu.connect(e);jun.connect(e);e.connect(a);a.connect(f);f.connect(b);b.connect(r);r.connect(a);f.connect(fim);b.connect(fim);eco={e,n:[e,a,b,f,r],t:0}}
  if(eco){eco.e.gain.setTargetAtTime(.5*den,A.currentTime,.05);if(den)eco.t=0;else if((eco.t+=dt)>1.2){for(const n of eco.n)n.disconnect();try{veu.disconnect(eco.e);jun.disconnect(eco.e)}catch(e){}veu.disconnect();veu.connect(fim);jun.disconnect();jun.connect(fim);eco=null}}mergulha()}
 // o fone na água abafa o que vem de cima e abre o que vem de baixo
 const mergulha=()=>{if(!A)return;const t=A.currentTime;veu.frequency.setTargetAtTime(Math.min(18000*Math.pow(.022,hidro),18000*Math.pow(.0389,den)),t,.05);jun.gain.setTargetAtTime(1-.68*hidro,t,.05);out.gain.setTargetAtTime(1-.68*hidro,t,.05);cas.gain.setTargetAtTime(1-.4*hidro,t,.05);fun.gain.setTargetAtTime(hidro,t,.05)};

 return{on(){if(A){A.resume&&A.resume();return}try{A=new(W.AudioContext||W.webkitAudioContext)();fim=A.createGain();fim.gain.value=S.mute?0:.9;
   // três caminhos: ar (out, com um véu para quando o fone está na água), casco (cas) e água (fun, na faixa que o hidrofone barato alcança: ajuste do jogo)
   out=A.createGain();veu=A.createBiquadFilter();veu.type='lowpass';veu.Q.value=.3;veu.frequency.value=18000;out.connect(veu);veu.connect(fim);cas=A.createGain();cas.connect(fim);jun=A.createGain();jun.connect(fim);
   fun=A.createGain();fun.gain.value=0;const b1=A.createBiquadFilter(),b2=A.createBiquadFilter();b1.type='highpass';b1.frequency.value=70;b2.type='lowpass';b2.frequency.value=7500;fun.connect(b1);b1.connect(b2);b2.connect(fim);
   // ninguém leva susto por volume: o que passa do ponto é segurado
   const l=A.createDynamicsCompressor();l.threshold.value=-13;l.ratio.value=7;l.attack.value=.004;l.release.value=.22;fim.connect(l);const d4=A.createGain();d4.gain.value=.25;l.connect(d4);teto=A.createWaveShaper();teto.curve=curva(susto=S.susto);d4.connect(teto);teto.connect(A.destination);modo=qual();amb=noise(420,'lowpass');rainG=noise(3400,'highpass');tamb=noise(700,'lowpass');asso=noise(900,'bandpass');asso.fc.Q.value=5}catch(e){A=null}},
 // com um menu aberto o jogo para, mas o motor termina de parar e o laço que ninguém mais pede some
 segue(dt){quadro(dt)},
 mute(){if(fim)fim.gain.value=S.mute?0:.9},em,laco,oco,perda,diz,vibra,junto:(x,z,f)=>em(x,z,f,'junto'),atras:(d=2.2,l=0)=>[OFF.x-Math.sin(yaw)*d+Math.cos(yaw)*l,OFF.z-Math.cos(yaw)*d-Math.sin(yaw)*l],peloCasco(f){const a=alvo;alvo=cas;try{f()}finally{alvo=a}},
 some(q,ja){for(const k in fa)if(!q)fa[k]=0;else if(q[k]!==undefined)fa[k]=clamp(q[k],0,1);if(ja)Object.assign(fo,fa)},get fora(){return fo},dentroDele(k){dem=clamp(k,0,1)},get dentroK(){return den},dentro:(x,z,f)=>em(x,z,f,'agua'),tijolo:{N,R,T,osc,rui,FAZ,get nasc(){return nasc}},get hidro(){return hidro},set hidro(v){if(v!=hidro){hidro=v;mergulha()}},get abrigo(){return abrigo},set abrigo(v){abrigo=v},get baixa(){return baixa},set baixa(v){baixa=v},TETO,CASCO,get cala(){return cala},set cala(v){cala=v},get vao(){return vao},set vao(v){vao=v},get ac(){return A},get saida(){return fim},get vozes(){return{vivos:vivos.length,modo,yaw,onde,lacos:Object.fromEntries(Object.entries(LL).map(([n,o])=>[n,+o.v.toFixed(3)]))}},
 // vento: grave na brisa, assobio na ventania. Chuva: chiado na garoa, tambor no aguaceiro. Casco: marola que lambe a madeira
 tick(dt,rain,t,under){if(!A)return;quadro(dt);dentro(dt);for(const k in fo){fo[k]+=(fa[k]-fo[k])*Math.min(1,dt*1.3);if(Math.abs(fa[k]-fo[k])<.004)fo[k]=fa[k]}if(S.mute)return;const cal=Math.max(cala,vao),v=WIND.sp,q=(under?.4:1)*(1-cal),g=1+.3*WIND.gust,ga=(n,x)=>n.gain.value+=(x-n.gain.value)*Math.min(1,dt*4);ga(amb,(.016+v*.0052*g)*q*(1-.6*abrigo)*(1-fo.ar));amb.fc.frequency.value=(260+v*42*(1+.25*WIND.gust))*(1-.4*abrigo);ga(asso,clamp((v-7.5)*.0042*g,0,.05)*q*(1-.85*abrigo)*(1-fo.ar));asso.fc.frequency.value=620+v*38+WIND.gust*170;
  ga(rainG,Math.min(rain,.5)*.05*q);ga(tamb,Math.pow(rain,1.6)*.085*q);tamb.fc.frequency.value=520+rain*300;const H=MAR.total();casT-=dt;if(casT<0){casT=rnd(.7,1.7)/(.7+Math.min(H,1.2));this.lambe(clamp(.12+H*.8,.1,1)*(1-cal*.7))}bxa+=(baixa-bxa)*Math.min(1,dt*.8);mus-=dt;if(mus<=0){mus=.62;step++;const m=(1-.7*bxa)*(1-hidro);if(cal>.2||m<.05||fo.ar+fo.mar+fo.casco+fo.madeira+den>.2)return;const sc=[0,3,5,7,10,12,15],ro=[196,174.6,155.6,174.6][(step>>4)%4];if(step%16==0)N(ro/2,2.4,'triangle',.05*m);if(Math.random()<.42)N(ro*Math.pow(2,pick(sc)/12),1.1,'triangle',.028*m)}},
 // água do remo e da âncora: chiado curto que cai de tom
 agua:v=>R('bandpass',rnd(1100,1500),340,.45,.07+.17*clamp(v,0,1)),
 slap:f=>(f*=1-fo.casco)<.02&&fo.casco||bateu(.1+.1*f,.35,typeof B3=='undefined'?3:B3[S.boat].zf*.9,()=>{N(95,.35,'triangle',.1+.1*f,38);N(1800,.22,'sawtooth',.012+.02*f,300)}),creak:()=>fo.madeira>.5||bateu(.012,.18,undefined,()=>N(rnd(150,210),.3,'sawtooth',.012,rnd(110,140))),toc:(v,z)=>bateu(Math.min(.12,.04+v*.05),.045,z,()=>N(120,.09,'triangle',Math.min(.12,.04+v*.05),70)),grab:()=>{N(380,.08,'triangle',.1,560);N(760,.12,'triangle',.07,0,.07)},cast:()=>N(300,.25,'sawtooth',.04,900),plop:()=>{N(420,.16,'sine',.16,110);N(900,.08,'sine',.05,300,.05)},nib:()=>{N(700,.05,'square',.04);N(240,.09,'sine',.07,120)},ping:()=>N(1240,.16,'sine',.05,1160),bite:()=>{N(880,.09,'square',.09);N(1320,.14,'square',.09,0,.09)},reel:v=>N(150+v*260,.025,'square',.025),warn:()=>N(1500,.05,'square',.04),
 // pesca nova: cada som é um pedaço da briga. Linha esticada canta fino, freio estala por palmo de linha
 canta(q,z){if(!A)return;const t=A.currentTime;if(!fio){const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';f.type='bandpass';f.Q.value=9;g.gain.value=0;o.connect(f).connect(g).connect(out);o.start();fio={o,f,g,t:0}}if(z!==true&&t-fio.t<.04)return;fio.t=t;const v=S.mute||z?0:clamp((q-.4)*.075,0,.045),h=170+clamp(q,0,1)*560;fio.g.gain.setTargetAtTime(v,t,z?.02:.06);fio.o.frequency.setTargetAtTime(h,t,.05);fio.f.frequency.setTargetAtTime(h*2.1,t,.05)},
 freio:v=>{N(1500+Math.min(v,8)*130,.022,'square',.035+Math.min(v,6)*.004);N(420,.02,'triangle',.03)},dente:q=>N(700+q*900,.02,'square',.04),fundo:()=>N(105,.12,'sine',.09,62),pedra:f=>N(rnd(1250,1700),.015,'square',.01+.018*f),lodo:()=>N(80,.17,'sine',.05,50),batida:f=>{N(230,.07,'sine',.05+.07*f,120);N(760,.03,'square',.012+.014*f)},pancada:()=>{N(130,.24,'triangle',.17,48);N(420,.12,'sawtooth',.03,140)},
 puxao:f=>N(240,.15,'sawtooth',.018+.02*f,760),raspa:()=>N(rnd(480,900),.05,'sawtooth',.02,300),solta:()=>{N(520,.12,'triangle',.08,230);N(180,.2,'sine',.06,90,.06)},bate:f=>bateu(.05+.09*f,.045,undefined,()=>N(rnd(95,130),.09,'triangle',.05+.09*f,55)),
 snap:()=>{N(1200,.3,'sawtooth',.12,60)},lose:()=>{N(330,.18,'triangle',.12);N(247,.3,'triangle',.12,0,.17)},coin:()=>{N(988,.07,'square',.06);N(1319,.22,'square',.06,0,.07)},click:()=>N(520,.04,'square',.03),
 win:r=>{[523,659,784,1047,1319,1568].slice(0,3+r).forEach((f,i)=>N(f,.2,'square',.07,0,i*.09))},level:()=>[392,523,659,784,1047].forEach((f,i)=>N(f,.25,'triangle',.13,0,i*.1)),
 // ---------- Bichos, água e coisas do mar (cenas.js) ----------
 // v é o volume que chega ao ouvido, de 0 a 1, já com a distância
 // sopro: ar saindo com força e, logo depois, o ar entrando. Quanto maior o bicho, mais grave e comprido
 sopro(L,v){diz(L>4.5?'sopro de baleia':'sopro curto na água',v);const g=clamp(L/16,.08,1.6),d=.22+g*1.15;R('bandpass',2300-g*1150,900-g*430,d,.62*v,.03+g*.05,0,.7);if(L>4.5)R('lowpass',260,110,d*1.2,.5*v,.05);R('bandpass',700,1500-g*500,d*.55,.11*v,d*.2,d+.12,1.4)},
 // A queda: o chão some. Um grave que desce com o barco e um sopro que cresce e corta. f: tamanho (0 a 1), T: segundos até o fundo. O tom de cima existe para a caixa pequena, que não toca 40 Hz
 suga(f,T){f*=S.susto===0?.55:1;N(78,T*1.1,'sine',.5*f,31,0,T*.3);N(156,T*.8,'triangle',.07*f,60,0,T*.3);R('lowpass',640,70,T,.3*f,T*.75)},
 // o fundo: o casco inteiro bate de uma vez
 baque(f){const k=S.susto===0;f*=k?.55:1;N(54,.9,'sine',.55*f,28,0,k?.15:.012);N(108,.35,'triangle',.1*f,52,0,k?.15:.008);oco(f)},
 // corpo caindo: golpe grave no peito, tapa da água e a chuva que sobra
 queda(f,v){if(f>.1)diz(f>.3?'estrondo na água':'pancada na água',v);const g=clamp(f,.05,1);N(66-20*g,1.1+g*.7,'sine',.62*v*Math.sqrt(g),25);R('lowpass',1300,110,1+g*1.2,.75*v*Math.sqrt(g),.006);R('bandpass',2600,900,1.5+g*1.6,.2*v*g,.16,.05,.5)},
 rompe(v){diz('corpo rompendo a água',v);R('bandpass',380,1700,1.15,.42*v,.5,0,.6);R('lowpass',180,320,1.2,.4*v,.4)},
 chuvisco:v=>R('highpass',2600,3600,1.3,.13*v,.3),
 borbulha(v){for(let i=0;i<16;i++)N(rnd(150,360),rnd(.09,.2),'sine',.09*v,rnd(380,720),i*.13+rnd(.1))},
 tapa(v){R('bandpass',1700,420,.2,.5*v,.004,0,.6);N(150,.16,'sine',.3*v,58)},
 mergulho(v){R('bandpass',2200,520,.17,.26*v,.004,0,.8);N(340,.12,'sine',.09*v,110)},
 rebenta(v){diz('arrebentação',v,25);R('lowpass',1500,260,2.8,.5*v,.7);R('bandpass',2400,1100,2.2,.12*v,1)},ronca:v=>R('lowpass',95,60,5,.8*v,2),
 ave(v){diz('gaivota',v,20);const n=1+(rnd(3)|0),f=rnd(1500,2100);for(let i=0;i<n;i++){N(f*rnd(.95,1.08),.17,'triangle',.05*v,f*.66,i*.21,.03);N(f*2.02,.13,'sine',.014*v,f*1.3,i*.21,.03)}},
 foca(v,g){diz('latido de foca',v,8);const n=g?1:2+(rnd(3)|0),f=g?rnd(75,105):rnd(210,300);for(let i=0;i<n;i++){N(f,g?.9:.24,'sawtooth',.09*v,f*.72,i*.33,.04);R('bandpass',g?420:900,g?260:600,g?.9:.22,.1*v,.03,i*.33,2)}},
 // coisas
 gelo(v){diz('gelo estalando',v,8);for(let i=0;i<4;i++)R('highpass',3400,900,.07,.42*v,.002,i*rnd(.04,.12));N(170,.5,'sawtooth',.07*v,48,.05);R('lowpass',420,70,3,.7*v,.5,.1)},
 metal(v){diz('metal batendo',v,8);const f=rnd(92,120);[1,2.32,4.25,6.63].forEach((k,i)=>N(f*k,1.5-i*.28,'sine',.13*v/(i+1)));R('lowpass',500,140,.25,.3*v)},
 madeira:v=>{diz('madeira rangendo',v,12);N(rnd(86,110),.7,'sawtooth',.045*v,rnd(118,140),0,.12)},sino(v){diz(typeof COISAS!='undefined'&&COISAS.lista.some(c=>c.k=='boiaN')?'sino de boia':'sino de barco',v,6);[1,1.19,1.5,2,2.74,3.76].forEach((k,i)=>N(526*k,2.8-i*.34,'sine',.12*v/(1+i*.6)))},
 // >>> trava: som curto: travou(v){...}, com vírgula no fim. N: tom, R: ruído, T: nota; diz(texto,v): legenda
 // a vara vergando devagar com peso parado: um gemido que desce e estalos da fibra cada vez mais espaçados
 travou(v){diz('vara gemendo',v,2);N(190,.95,'sawtooth',.015*v,96,0,.14);N(128,1.1,'triangle',.065*v,72,0,.18);for(let i=0;i<5;i++)R('bandpass',900-90*i,420,.05,.16*v,.003,.06+i*(.1+.035*i),5)},
 // <<< trava
 // cada som é uma função do próprio SND
 // >>> sonar: bipe por nível e os sons dos aparelhos. ping() é o de hoje
 // no feixe largo o bipe é mais grave. agulha: risco no papel, mais comprido no fundo duro (d de 0 a 1). varre: a varredura, com um tom para cada lado. tique: a batida rápida do ao vivo. toque: o relevo cruzou algo alto
 // Todos baixos, e só tocam com o painel aberto. Os que duram (sondagiro, sondaservo, sondamapa) estão em sonda.js
 ping:()=>{const l=typeof SONAR!='undefined'&&SONAR.largo;N(l?820:1240,l?.2:.16,'sine',.05,l?765:1160)},agulha:d=>{R('bandpass',5400,3600,.03+.3*Math.min(.5,d),.022,.004,0,1.6);N(2300,.015,'triangle',.005,1900)},varre:l=>N(l<0?1350:l>0?1700:1500,.1,'sine',.011,l<0?2900:l>0?3650:3300,0,.02),tique:()=>N(2700,.014,'triangle',.0055,2300),toque:()=>{N(392,.8,'sine',.026,392,0,.06);N(588,1,'sine',.016,588,.07,.08)},
 // <<< sonar
 // ligação de tom: N(Hz, segundos, forma, volume, Hz no fim, atraso, subida)
 // >>> iscas: jig caindo, isca viva nervosa, a água do viveiro
 // a batida do rabo da isca viva, que vem pela linha: um toque surdo, quase nada quando ela está calma
 rabo(v){N(92+46*v,.07,'sine',.006+.022*v,70,0,.012);if(v>.45)R('bandpass',420,260,.05,.03*v,.006,0,1.4)},
 // jig: o metal parou na queda, um tique seco e miúdo. metro: a linha que sai do carretel, um estalido por metro; quem conta sabe a fundura
 trisca(){R('highpass',3600,3000,.016,.05,.001);N(1750,.03,'triangle',.03,1300);N(230,.05,'sine',.03,150,.006)},
 metro(){R('bandpass',2600,2300,.02,.011,.003,0,3)},
 // <<< iscas
 // ruído: R(filtro, Hz, Hz no fim, segundos, volume, subida, atraso, Q)
 // >>> corrico: linha armando, catraca do suporte, linha no casco
 armou(v){N(92,.3,'triangle',.16*v,58);R('lowpass',520,160,.22,.4*v,.004);N(310,.16,'sawtooth',.03*v,720,.03);for(let i=0;i<5;i++)this.catraca(v,.05+i*.035)},catraca:(v=1,t=0)=>{N(2300,.02,'square',.022*v,1700,t);R('bandpass',3100,2300,.022,.11*v,.001,t,2)},
 // <<< corrico
 buzina(v,grande){diz(grande?'buzina de navio':'buzina de barco',v);if(grande)T([87,110,131],3.6,.3*v,'sawtooth',520,.3);else T([311,392],1.2,.12*v,'sawtooth',1500,.05)},
 radio(v){diz('rádio chamando',v,8);for(let i=0;i<7;i++){const q=i*.19+rnd(.05);R('bandpass',1700,1500,.17,.1*v,.01,q,1.4);if(rnd()<.8)N(rnd(300,640),.13,'square',.02*v,rnd(260,560),q)}},
 estalo(v){diz('raio bem perto',v);R('highpass',1400,500,.24,1.05*v,.002);R('lowpass',2400,120,1.7,1.1*v,.01,.03);this.boom(.55)},
 // trovão: estalo seco de perto, ronco comprido e abafado de longe. Um quarto da taxa basta: nada nele passa de 2,6 kHz, e a conta fica quatro vezes menor
 boom:(km=2)=>{if(km>.56&&onde)diz(Math.hypot(onde[0]-OFF.x,onde[1]-OFF.z)>550?'trovão':'estrondo');if(!A||S.mute)return;const D=1.6+Math.min(km,12)*.28,q=A.sampleRate/4,b=A.createBuffer(1,q*D|0,q),d=b.getChannelData(0),n=d.length;let l=0,e=1;for(let i=0;i<n;i++){if(i%600==0)e=.35+Math.random()*.9;l+=((Math.random()-.5)*e-l)*.82;d[i]=l*Math.pow(1-i/n,1.7)*Math.min(1,i/(100+km*225))}const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),t=A.currentTime;s.buffer=b;f.type='lowpass';f.frequency.setValueAtTime(clamp(2600/km,150,2600),t);f.frequency.exponentialRampToValueAtTime(clamp(420/km,70,400),t+D*.7);g.gain.value=clamp(1.5/(km*.55+.7),.12,1.1);s.connect(f).connect(g).connect(para());s.start(t)},
 // marola: o ruído é o mesmo de todos, só o volume e o corte mudam. Isto toca a cada segundo e não pode pesar na TV
 lambe:v=>{v=(.035+.13*v)*fat*(1-fo.mar);if(!A||S.mute||v<.0015)return;const D=.5+v*2.2,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),t=A.currentTime;s.buffer=branco();s.loop=true;f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(rnd(260,420),t);f.frequency.exponentialRampToValueAtTime(rnd(500,800),t+D*.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+D*.5);g.gain.linearRampToValueAtTime(0,t+D);s.connect(f).connect(g).connect(para());s.start(t,Math.random()*2.5);s.stop(t+D+.02)}}})();
// ---------- A noite que dá medo (SND.bicho) ----------
// Nada aqui é voz: o bicho não grita nem ronca. É água, couro, madeira e ar. Nenhum passa do volume de uma onda comum no casco (testes/som.js --medo mede no navegador).
// Tudo que é grave tem par entre 80 e 160 Hz, porque a caixa da TV não toca o que está abaixo. v: volume de 0 a 1, já com a distância. O lugar é de quem chama: SND.em(x,z,()=>SND.bicho.pingo(.7)).
// pingo(v,seco)       um pingo. seco: cai na madeira; sem isso, na água
// toc(v,z)            encostou no casco, por baixo. z em metros do barco, proa positiva
// geme(v,z,T)         o casco reclamando de peso por T segundos, na voz do material de cada barco
// folego(v,T)         ar que sai e entra, longe e grande
// bico(v)             duas placas fechando uma vez, embaixo do barco: seco, molhado e abafado
// ventosa(v,i,larga)  pega ou larga a madeira. i: a ordem dela na fileira (o tom sobe)
// couro(v,T)          couro molhado que arrasta e agarra
// puxao(v)            some num puxão: a água fecha onde ele estava
// jato(v)             a água que ele empurra para sair
// Os que duram, chamados a cada quadro (parou de chamar, some): chama(k,x,z) a chama do lampião; peso(k) a nota que mais se sente do que se ouve, e cala de uma vez; volta(k) água correndo em volta, por dentro
// mostra()            toca um por um, para ouvir (?ar=sons)
SND.bicho=(()=>{const{N,R,FAZ,osc,rui}=SND.tijolo,su=()=>S.susto===0?.5:1,sala=(a,b)=>a+Math.random()*(b-a),diz=(...a)=>SND.diz(...a);
 FAZ.chama=g=>{rui('bandpass',360,.7).connect(g);return(k,t)=>k*.075*(.45+.4*Math.abs(Math.sin(t*5.3)*Math.sin(t*8.9+1))+.15*Math.sin(t*19)*Math.sin(t*2.7))};
 // 41 Hz para quem tem caixa boa; 82, 123 e 164 para a TV. Os pares batem devagar um contra o outro: é o que se sente no peito
 FAZ.peso=g=>{for(const[f,v]of[[41,.3],[82,.34],[82.6,.3],[123,.24],[123.7,.2],[164,.1]])osc('sine',f,v).connect(g);return k=>k*.074};
 FAZ.volta=g=>{rui('bandpass',480,.7).connect(g);rui('lowpass',170,.6).connect(g);return(k,t)=>k*.17*(.7+.3*Math.sin(t*1.9)*Math.sin(t*.7))};
 const casco=f=>SND.peloCasco(f),longe=(x,z)=>x===undefined?false:Math.cos(Math.atan2(x-OFF.x,z-OFF.z)-SND.vozes.yaw)<-.45;
 const B={
  pingo(v,seco){v*=su();const a=SND.vozes.onde;diz('água pingando'+(a&&longe(...a)?' atrás':''),v,5);
   if(seco){R('bandpass',2300,1200,.03,.22*v,.001,0,1.4);N(260,.07,'triangle',.11*v,150);N(1500,.035,'sine',.03*v,900,.004)}
   else{const f=sala(560,700);R('highpass',3000,2200,.018,.1*v,.001);N(f,.075,'sine',.17*v,f*1.9,.012,.006);N(f*2.3,.045,'sine',.045*v,f*3.4,.03,.004)}},
  toc(v,z){diz('batida embaixo do casco',v,5);v*=.88;casco(()=>{N(128,.2,'triangle',.11*v,84,0,.004);N(236,.09,'sine',.04*v,170);R('lowpass',340,120,.12,.12*v,.004)});SND.oco(.6*v,z)},
  geme(v,z,T=2.6){diz(FB().remo||FB().porte==3?'madeira':'casco rangendo',v,6);v*=.85;const c=SND.CASCO[S.boat]||SND.CASCO[0],n=Math.max(4,T*5|0);casco(()=>{
   // o corpo do gemido: chiado estreito nos tons do próprio casco, que sobe um pouco enquanto o peso cresce e cai quando alivia
   for(const[f,g]of c.slice(0,3)){const q=f<90?f*2:f;R('bandpass',q*.86,q*1.1,T*.62,v*Math.sqrt(g),T*.4,0,16);R('bandpass',q*1.1,q*.9,T*.45,.66*v*Math.sqrt(g),T*.05,T*.55,16)}
   // e a fibra cedendo, em estalos que apertam
   for(let i=0;i<n;i++){const u=i/n,t=T*.8*Math.sqrt(u)+sala(0,.05);N(sala(88,120)*(1+u*.35),.09,'sawtooth',.03*v*(.4+.6*u),sala(120,150),t,.012)}})},
  folego(v,T=9){diz('um sopro, longe',v,8);v*=.8;R('lowpass',230,110,T*.62,.26*v,T*.3,0,.6);R('bandpass',158,104,T*.6,.5*v,T*.28,.1,2.4);R('bandpass',430,250,T*.5,.08*v,T*.2,0,.8);R('bandpass',240,380,T*.34,.09*v,T*.2,T*.66,1)},
  bico(v){v*=S.susto===0?.6:1;diz('estalo molhado embaixo do barco',v,8);casco(()=>{for(const[t,k]of[[0,1],[.034,.7]]){R('bandpass',1250,520,.045,.42*v*k,.0015,t,1.6);N(196,.085,'triangle',.17*v*k,92,t)}R('lowpass',620,160,.26,.2*v,.03,.05);R('bandpass',1500,480,.16,.05*v,.03,.08,2)})},
  ventosa(v,i=0,larga){const f=205*Math.pow(1.08,i%9)*sala(.97,1.03);if(larga){N(f*.7,.05,'triangle',.12*v,f*1.7);R('bandpass',520,1500,.055,.3*v,.02,0,2);R('highpass',2400,3200,.02,.05*v,.001,.05)}else{R('bandpass',850+i*60,280,.06,.26*v,.006,0,1.4);N(f,.07,'triangle',.15*v,f*.42,.012)}},
  couro(v,T=1.4){diz('couro molhado',v,6);const n=Math.max(3,T/.15|0);R('lowpass',420,190,T,.13*v,T*.3);for(let i=0;i<n;i++){const u=i/n,f=sala(150,240)*(1+.25*Math.sin(u*9));R('bandpass',f,f*sala(.82,1.2),.15,.42*v*(.55+.45*Math.sin(Math.PI*(u+.12))),.035,i*.15+sala(0,.05),8);if(i%3==1)R('bandpass',900,520,.05,.09*v,.01,i*.15+.08,2)}},
  puxao(v){const k=S.susto===0;v*=k?.37:.66;diz('pancada surda na água',v*1.5);R('lowpass',90,420,.34,.2*v,k?.3:.24);N(152,.62,'triangle',.05*v,88,.28,k?.12:.02);N(118,.7,'sine',.085*v,62,.28,k?.12:.02);R('lowpass',520,80,.7,.15*v,k?.14:.02,.28);N(84,1.1,'sine',.045*v,66,.34,.05)},
  jato(v){diz('jato de água',v,5);R('bandpass',380,2300,.5,.13*v,.22,0,.7);R('bandpass',1900,600,1.8,.08*v,.1,.42,.7);R('lowpass',260,110,1.5,.2*v,.12,.05)},
  chama:(k,x,z)=>SND.laco('chama',k,x,z,{sempre:1}),peso:k=>SND.laco('peso',k,undefined,undefined,{corta:1,sempre:1}),
  volta(k){const t=(G.t||0)*.55;SND.laco('volta',k,OFF.x+Math.sin(t)*6,OFF.z+Math.cos(t)*6,{via:'junto',sempre:1})},
  mostra(){SND.on();const L=[['pingo na água',()=>B.pingo(.7)],['pingo atrás',()=>SND.em(...SND.atras(2.2),()=>B.pingo(.8))],['pingo na madeira',()=>B.pingo(.7,1)],['toque no casco',()=>B.toc(.7,1)],['o casco geme',()=>B.geme(.8,0)],['couro',()=>B.couro(.8)],['ventosas pegam',()=>{for(let i=0;i<6;i++)setTimeout(()=>B.ventosa(.8,i),i*170)}],['ventosas largam',()=>{for(let i=0;i<4;i++)setTimeout(()=>B.ventosa(.8,i,1),i*230)}],['o bico, embaixo',()=>B.bico(.8)],['fôlego',()=>B.folego(.8),9],['jato',()=>B.jato(.7)],['o puxão',()=>B.puxao(.9)]];let i=0;const g=()=>{const o=L[i++%L.length];console.log('som:',o[0]);o[1]();setTimeout(g,((o[2]||2)+1.4)*1000)};g()}};
 return B})();
