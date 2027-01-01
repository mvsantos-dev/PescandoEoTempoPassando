// O que a mão sente no celular: vibração onde o aparelho deixa e, em todos, sons curtos e graves no alto-falante do próprio celular.
// No iPhone o Safari não oferece navigator.vibrate. Até o iOS 26.4, ligar e desligar um interruptor escondido dá um toque; depois disso, fica só o som.
// A TV decide o momento e manda uma letra (veja sente em tv.js). Aqui só se decide como cada letra é sentida.
const TATO=(()=>{
 const GUARDA='mare-funda-tato',vibra=typeof navigator.vibrate=='function';
 let ac=null,sai=null,ruido=null,on=true,tc=0,tv=0,chave=null;try{on=localStorage.getItem(GUARDA)!='0'}catch(e){}
 // Precisa nascer dentro de um toque. "playback" faz o som sair mesmo com o iPhone no silencioso: quem não quiser desliga no botão
 function abre(){if(!on)return;try{if(!ac){if(navigator.audioSession)navigator.audioSession.type='playback';ac=new(window.AudioContext||window.webkitAudioContext)();sai=ac.createDynamicsCompressor();sai.threshold.value=-10;sai.connect(ac.destination);
   ruido=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ac.state!='running')ac.resume()}catch(e){ac=null}}
 const pronto=()=>on&&ac&&ac.state=='running';
 const forma=(g,t,d,a,sobe=.004)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a,t+sobe);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
 // pancada: tom que cai rápido, na faixa em que o alto-falante do celular faz o aparelho tremer
 function soco(f0,f1,d,a,q=0,tipo='triangle',sobe){if(!pronto())return;const t=ac.currentTime+q,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);forma(g,t,d,a,sobe);o.connect(g).connect(sai);o.start(t);o.stop(t+d+.02)}
 function sopro(f0,f1,d,a,q=0,Q=1.2,sobe){if(!pronto())return;const t=ac.currentTime+q,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;s.loop=true;b.type='bandpass';b.Q.value=Q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);forma(g,t,d,a,sobe);s.connect(b).connect(g).connect(sai);s.start(t,Math.random()*.4);s.stop(t+d+.02)}
 const estalo=(f,a,q)=>sopro(f,f*.8,.022,a,q,3);
 function toque(){if(vibra||!('switch'in HTMLInputElement.prototype))return;if(!chave){chave=document.createElement('label');chave.setAttribute('aria-hidden','true');chave.style.cssText='position:fixed;left:-99px;opacity:0;pointer-events:none';chave.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.append(chave)}chave.click()}
 const som=vibra?1:1.6;                                                       // sem vibração, o grave do alto-falante faz o papel dela
 let ocupa=0,vazio=0,volta=0;const varia=q=>1+(Math.random()-.5)*q,soma=p=>p.reduce((a,b)=>a+b,0);          // ocupa: até quando a mão está sentindo um acontecimento. vazio: a linha acabou, nada toca. volta: antes disso nem olha se a briga continuou com a linha reserva
 function treme(p,fundo){if(!on)return;const t0=performance.now();if(fundo){if(t0<ocupa)return}else ocupa=t0+soma(p);if(vibra){try{navigator.vibrate(p)}catch(e){}return}let t=0;for(let i=0;i<p.length;i+=2){setTimeout(toque,t);t+=p[i]+(p[i+1]||0)}}
 const FAZ={
  n(){treme([20]);soco(210,120,.06,.55)},                                                             // beliscou
  b(){treme([70,40,70,40,140]);for(const q of[0,.11,.22])soco(260,85,.1,1,q)},                        // mordeu: puxe agora
  f(){treme([150]);soco(300,60,.2,1);estalo(1800,.7)},                                                // fisgou
  l(){treme([45]);sopro(600,2600,.34,.5)},                                                            // arremesso
  s(){treme([30]);sopro(1500,500,.16,.4);soco(200,90,.07,.45)},                                       // a isca caiu na água
  p(){treme([14]);estalo(2600,.6);estalo(3400,.5,.03)},                                               // carga cheia: solte
  x(){treme([40,30,60]);sopro(900,2200,.3,.5);soco(240,90,.1,.8)},                                    // o peixe saltou
  r(){treme([24]);soco(150,85,.09,.5);sopro(800,350,.2,.22)},                                         // a pá entrou na água
  // ---------- O mar (cenas.js) ----------
  S(){treme([60,180,90,220,120]);soco(58,40,1.5,.5*som,0,'triangle',.7)},                                // sombra enorme por baixo do barco
  Q(){treme([320,40,160]);soco(120,34,.7,1);sopro(700,160,.9,.6,.02,.8,.03)},                          // a pancada na água: chega antes da onda
  O(){treme([90,50,130,50,170,60,130]);soco(70,52,1.2,.7*som,0,'triangle',.4);sopro(420,180,1.2,.4,.1,.8,.5)}, // a onda levanta o barco
  q(){treme([260]);estalo(3200,1);soco(320,50,.28,.9,.02)},                                           // perdeu o peixe
  v(){treme([50,60,50,60,180]);[392,523,659].forEach((f,i)=>soco(f,f,.16,.5,i*.11))},                // pegou
  U(){treme([20,180,30,150,40,120,60,90,80]);soco(60,90,3,.55*som,0,'triangle',2.2)},                 // o mar ergue o barco e não para: cada vez mais junto
  // ---------- A noite que dá medo ----------
  h(){estalo(1500,.5);soco(560,1050,.06,.4,.012,'sine',.006)},                                         // um pingo. Só se ouve, na mão: não vibra
  u(){treme([26]);soco(128,74,.18,.7,0,'triangle',.006)},                                              // encostou no casco, por baixo
  y(){treme([12,26,7]);soco(205,88,.07,.5,.01);sopro(850,280,.06,.35)},                                // ventosa pegando
  m(){treme([18,150,24,130,32,110,42,90,54,70,70]);soco(92,120,1.7,.5*som,0,'triangle',1.2);sopro(210,160,1.6,.22,0,4,.9)}, // aperto lento: a borda cedendo
  z(){treme([1,300,260,60,140]);soco(90,30,1,.9,.3,'sine',.25)},                                       // a água some: um nada, e o corpo cai
  // ---------- Pesca nova: cada bicho bate de um jeito ----------
  t(){treme([16]);const v=varia(.12);soco(235*v,150*v,.035,.6);estalo(2300*v,.28)},                    // corvina: batidinha seca
  P(){treme([190]);soco(175,46,.26,1);soco(92,48,.2,.8,.015);estalo(1500,.8)},                        // robalo: uma pancada só
  g(){treme([12,20,12,20,12,20,14,18,14,18,16,16,16,16,18]);soco(150,96,.55,.27*som,0,'triangle',.3)},    // miraguaia: peso chegando. Pulsos curtos colados parecem um toque fraco e comprido
  c(){treme([34]);const v=varia(.2);soco(190*v,78,.09,.7);sopro(520,240,.07,.25)},                     // cabeçada
  i(){treme([7,32,5]);const v=varia(.25);estalo(3000*v,.75);estalo(3700*v,.55,.03+Math.random()*.04)},  // siri beliscando
  o(){treme([55]);estalo(3600,1);soco(420,120,.045,.9);esvazia(2600)},                                  // a linha arrebentou: um estalo e mais nada
  e(){treme([16,60,8]);sopro(430,150,.4,.3,0,1.2,.05);soco(128,70,.2,.28);esvazia(1400)},               // o anzol soltou: afrouxa, sem estalo
  j(){treme([45,40,120]);sopro(900,280,.38,.5);soco(150,58,.2,.9,.06)},                               // passaguá acertou: água e peso
  k(){treme([22]);sopro(1500,520,.22,.4)},                                                            // passaguá errou: só água
  d(){treme([26,30+Math.random()*30,16]);const v=varia(.3);soco(125*v,62*v,.08,.8);soco(150*v,70*v,.06,.5,.06+Math.random()*.05)}}; // batendo no casco
 // letra nova: FAZ.Z=()=>{treme([...]);soco(...)}. A TV manda com sente(letra), em pesca.js, ou K.treme(letra), nas cenas. Livres: A, H, I, M, N, W, X, Y e Z
 // as letras da linha (n, b, t, o, e e q) são só dela: contra o casco é P, Q, O ou u
 // T, o peixe parou e pesa
 // toques que crescem e se juntam, como alguém se apoiando na linha, e ficam: nada de pancada. O som desce devagar
 FAZ.T=()=>{treme([10,60,16,46,26,34,42,24,70,16,130]);soco(150,74,.9,.6*som,0,'triangle',.3);soco(75,52,1,.5*som,.1,'triangle',.35)};
 // esvazia(ms), logo abaixo, cala o som da perda que vem em seguida
 // F, a focinhada
 // um encostão macio, sem estalo e bem abaixo da batidinha da corvina (t) e do siri (i): quem sente isto espera
 FAZ.F=()=>{treme([9]);const v=varia(.1);soco(156*v,108*v,.08,.12,0,'sine',.014)};
 // som: quanto o grave cresce em aparelho que não vibra
 // J, a batida com a isca caindo
 // (a letra h já é do pingo do cerco: a do jig é J.) O metal para de cair: um tique curto e seco, bem mais miúdo que a pancada, e nada depois. Quem sente, levanta
 FAZ.J=()=>{treme([24]);estalo(2100,.85);soco(260,120,.045,.75)};
 // varia(q): um pouco diferente a cada vez
 // L, a linha de trás armou: a vara verga e a catraca corre
 FAZ.L=()=>{treme([90,30,18,26,18,24,18,22,18,22,18,22,18]);soco(210,70,.16,.95);for(let i=0;i<8;i++)estalo(2500,.55,.1+i*.04)};
 // Fossa: a o navio respondeu, K o Grilo respondeu, w estalo miúdo, C o ímã soltou, D pesinho ou botão, E o estalo, G tocou a lama, R raspando, B balanço, V o vão (cala tudo). Quem manda é FOSSA.pega (fossa-som.js)
 FAZ.a=()=>{treme([34]);soco(200,120,.09,.7)};
 FAZ.K=()=>{treme([10,46,10]);estalo(3100,.5);estalo(3400,.5,.06)};
 FAZ.w=()=>{treme([8]);estalo(2200,.3)};
 FAZ.C=()=>{treme([60,30,110]);soco(180,70,.1,1);soco(95,48,.2,.8,.05)};
 FAZ.D=()=>{treme([14]);estalo(1900,.45)};
 FAZ.E=()=>{treme([240,50,90]);soco(90,36,.8,1);sopro(170,60,.5,.6,.02,.8)};
 FAZ.G=()=>{treme([50,40,24]);soco(90,52,.25,.6*som);sopro(380,140,.5,.35,.04,.8,.1)};
 FAZ.R=()=>{treme([6,26,6,30,6]);sopro(420,300,.25,.2)};
 FAZ.B=()=>{treme([24,90,16]);soco(74,58,.6,.35*som,0,'triangle',.25)};
 FAZ.V=()=>{if(vibra)try{navigator.vibrate(0)}catch(e){}};
 const esvazia=ms=>{const t=performance.now();vazio=t+ms;volta=t+600};
 const toca=k=>{if(on&&FAZ[k]&&!(k=='q'&&performance.now()<vazio))FAZ[k]()};
 // o que dura: a catraca do molinete enquanto recolhe e a linha saindo quando o peixe puxa, mais nervosa com a linha tensa
 function segue(m,s){if(!on)return;if(m.m){sente(m,s);return}const t=performance.now(),F=m.e=='fight',puxa=F&&m.q&&!/Cuidado/.test(m.k||''),T=m.T||0,reco=s&&(F||m.e=='sink'||m.e=='haul');if(!puxa&&!reco)return;
  if(t>tc){tc=t+(puxa?62-T*30:88);if(puxa){estalo(1300+T*1500,.25+T*.35);soco(130+T*70,95,.05,.2+T*.5)}else estalo(1900,.3)}
  if(t>tv&&(vibra||puxa)){tv=t+(puxa?130:150);treme([puxa?16+T*60|0:9])}}

 // Pesca nova: a mão lê a linha. Frouxa, silêncio. No verde, um pulso calmo. Acima, mais rápido e áspero. No vermelho, alarme.
 // A briga dura minutos: cada som fica mais baixo enquanto nada muda e volta inteiro quando muda, e nenhum se repete igual
 const vez={};let zona='',tz=0,tl=0;
 // chama f no ritmo ms, marcando um pouco antes para o relógio do navegador não fazer tropeçar
 function cada(k,ms,f){const t=performance.now();let q=vez[k]||0;if(q<t-60)q=t;q=Math.min(q,t+ms);while(q<t+24){f(Math.max(0,q-t)/1000);q+=ms*varia(.18)}vez[k]=q}
 function sente(m,s){const t=performance.now(),F=m.e=='fight',T=Math.max(0,Math.min(1,m.T||0)),z=F?m.z||'a':'',v=F?m.s||0:0,w=/^(sink|nibble|bite)$/.test(m.e)?m.w||0:0;if(z!=zona){zona=z;tz=t;vez.tensao=0}if(v<.15)tl=t;if(t<vazio){if(!F||T<.05||t<volta)return;vazio=0}
  const novo=ms=>Math.exp(-(t-tz)/ms);
  if(z=='b')cada('tensao',1150,q=>{const a=.4+.6*novo(5000);soco(140*varia(.1),92,.09,.1*a*som,q);treme([6],1)});
  else if(z=='v')cada('tensao',720-T*220,q=>{const a=.42+.58*novo(4500);soco((150+T*40)*varia(.1),95,.1,(.15+T*.1)*a*som,q);if(v<.5)treme([9+T*6|0],1)});
  else if(z=='c')cada('tensao',400-T*200,q=>{const a=.65+.35*novo(4500);soco((175+T*70)*varia(.14),100,.06,(.22+T*.2)*a*som,q);sopro((620+T*500)*varia(.2),420,.04,.2*a,q,2);if(v<1)treme([15+T*14|0],1)});
  else if(z=='r')cada('tensao',210-T*110,q=>{const a=.75+.25*novo(3000);soco((200+T*70)*varia(.1),130,.055,.36*a*som,q,'sawtooth');sopro(1700*varia(.2),1200,.035,.42*a,q,3);treme([30+T*32|0],1)});
  // o freio cantando: quanto mais rápido a linha sai, mais juntos os cliques. Corrida comprida vai ficando de fundo
  if(v>=.15){const a=.5+.5*Math.exp(-(t-tl)/3500);cada('linha',Math.max(26,150/(v+.25)),q=>estalo((1850+v*230)*varia(.08),(.2+v*.035)*a,q));if(z!='r')cada('puxa',Math.max(95,190-v*16),q=>{if(v>1.5)soco((150+v*10)*varia(.12),100,.05,(.09+v*.025)*a*som,q);treme([7+v*2.4|0],1)})}
  // a catraca do molinete. Com peso na linha ela roda mais devagar e mais grave
  else if(s&&/^(sink|nibble|bite|fight|haul)$/.test(m.e))cada('catraca',88+T*60,q=>{estalo((1900-T*500)*varia(.1),.15+T*.06,q);if(vibra&&(!F||z=='a'||z=='b'))treme([7],1)});
  // peso que cresce na ponta da vara, antes de fisgar
  if(w>.03)cada('peso',470-w*290,q=>{soco((130+w*50)*varia(.06),92,.2,(.08+w*.28)*som,q,'triangle',.05);treme([12+w*46|0],1)})}
 // Freio no dedo: um dente a cada 5%. Quanto mais preso, mais agudo: dá para ajustar sem olhar. No fim do curso, uma batida
 let td=0;
 function dente(v,fim){const t=performance.now();if(!on||t-td<24&&!fim)return;td=t;estalo(1350+v*1750,.6);if(fim)soco(v>.5?230:120,v>.5?150:80,.05,.5);treme([fim?20:7+v*5|0])}
 function cala(){if(vibra)try{navigator.vibrate(0)}catch(e){}}
 function troca(){on=!on;try{localStorage.setItem(GUARDA,on?'1':'0')}catch(e){}if(on){abre();setTimeout(()=>toca('n'),60)}else cala();return on}
 return{abre,toca,segue,dente,cala,troca,vibra,get on(){return on},get ac(){return ac},get sai(){return sai}}})();
