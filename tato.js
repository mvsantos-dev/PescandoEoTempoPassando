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
 const forma=(g,t,d,a)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
 // pancada: tom que cai rápido, na faixa em que o alto-falante do celular faz o aparelho tremer
 function soco(f0,f1,d,a,q=0,tipo='triangle'){if(!pronto())return;const t=ac.currentTime+q,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);forma(g,t,d,a);o.connect(g).connect(sai);o.start(t);o.stop(t+d+.02)}
 function sopro(f0,f1,d,a,q=0,Q=1.2){if(!pronto())return;const t=ac.currentTime+q,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;s.loop=true;b.type='bandpass';b.Q.value=Q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);forma(g,t,d,a);s.connect(b).connect(g).connect(sai);s.start(t,Math.random()*.4);s.stop(t+d+.02)}
 const estalo=(f,a,q)=>sopro(f,f*.8,.022,a,q,3);
 function toque(){if(vibra||!('switch'in HTMLInputElement.prototype))return;if(!chave){chave=document.createElement('label');chave.setAttribute('aria-hidden','true');chave.style.cssText='position:fixed;left:-99px;opacity:0;pointer-events:none';chave.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.append(chave)}chave.click()}
 function treme(p){if(!on)return;if(vibra){try{navigator.vibrate(p)}catch(e){}return}let t=0;for(let i=0;i<p.length;i+=2){setTimeout(toque,t);t+=p[i]+(p[i+1]||0)}}
 const FAZ={
  n(){treme([20]);soco(210,120,.06,.55)},                                                             // beliscou
  b(){treme([70,40,70,40,140]);for(const q of[0,.11,.22])soco(260,85,.1,1,q)},                        // mordeu: puxe agora
  f(){treme([150]);soco(300,60,.2,1);estalo(1800,.7)},                                                // fisgou
  l(){treme([45]);sopro(600,2600,.34,.5)},                                                            // arremesso
  s(){treme([30]);sopro(1500,500,.16,.4);soco(200,90,.07,.45)},                                       // a isca caiu na água
  p(){treme([14]);estalo(2600,.6);estalo(3400,.5,.03)},                                               // carga cheia: solte
  x(){treme([40,30,60]);sopro(900,2200,.3,.5);soco(240,90,.1,.8)},                                    // o peixe saltou
  r(){treme([24]);soco(150,85,.09,.5);sopro(800,350,.2,.22)},                                         // a pá entrou na água
  q(){treme([260]);estalo(3200,1);soco(320,50,.28,.9,.02)},                                           // perdeu o peixe
  v(){treme([50,60,50,60,180]);[392,523,659].forEach((f,i)=>soco(f,f,.16,.5,i*.11))}};                // pegou
 const toca=k=>{if(on&&FAZ[k])FAZ[k]()};
 // o que dura: a catraca do molinete enquanto recolhe e a linha saindo quando o peixe puxa, mais nervosa com a linha tensa
 function segue(m,s){if(!on)return;const t=performance.now(),F=m.e=='fight',puxa=F&&m.q&&!/Cuidado/.test(m.k||''),T=m.T||0,reco=s&&(F||m.e=='sink'||m.e=='haul');if(!puxa&&!reco)return;
  if(t>tc){tc=t+(puxa?62-T*30:88);if(puxa){estalo(1300+T*1500,.25+T*.35);soco(130+T*70,95,.05,.2+T*.5)}else estalo(1900,.3)}
  if(t>tv&&(vibra||puxa)){tv=t+(puxa?130:150);treme([puxa?16+T*60|0:9])}}
 function cala(){if(vibra)try{navigator.vibrate(0)}catch(e){}}
 function troca(){on=!on;try{localStorage.setItem(GUARDA,on?'1':'0')}catch(e){}if(on){abre();setTimeout(()=>toca('n'),60)}else cala();return on}
 return{abre,toca,segue,cala,troca,vibra,get on(){return on},get ac(){return ac},get sai(){return sai}}})();
