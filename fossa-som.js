// O som e o tato da Fossa das Marianas (FOSSA.A e FOSSA.pega), feitos por código. O que toca e quando: docs/fossa-das-marianas.md, seção 7. Confere: node testes/fossa-som.js
//   A.liga()          cria o nó próprio, que entra em SND.saida (o volume e o mudo do jogo valem)
//   A.quadro(d,dt)    uma vez por quadro: acerta os sons que duram pelo estado da descida
//   A.ev(nome,d)      um acontecimento de d.ev: som, legenda e letra do tato
//   A.desliga()       cala em meio segundo e para toda fonte
//   A.fita(curta)     toca a fita do Grilo fora do mergulho (álbum). Devolve os segundos, ou 0. A.calaFita() para no meio
//   A.RE              os sons soltos: (c contexto, s saída, t início, r sorteio de 0 a 1, x ajuste) => segundos que dura
//   A.CAM             os sons que duram: (c,g,t) => função que recebe {v,f,...} e muda a cor do som
//   A.VOL             o volume de cada um, em ventiladores. A.FORCA é o que a receita pura mede. Mudou a receita? Rode o teste com --mede e troque o número
//   FOSSA.pega()      a letra que a mão sente agora, no máximo uma a cada 90 ms. As letras estão em tato.js
// A régua é o ventilador da cabine, que vale 1: força é o décimo de segundo mais forte, com o peso que o ouvido dá a cada altura (BS.1770). Nada passa do estalo, que vale 4,5, e antes dele a cabine se cala. Tudo aqui é ajuste do jogo.
// Três regras:
// 1. O silêncio é o melhor som. O ventilador some no vão de cada queda e demora a voltar: cai-se ouvindo só a água.
// 2. toc (o navio) e cri (o Grilo) são a missão. Um é grave, seco e um só; o outro é agudo, tremido e duplo. Enquanto se espera, a cabine baixa; em volta deles nada mais toca. Nunca saem antes da conta do som: quem dá a hora é fossa.js.
// 3. Caixa de TV quase não toca abaixo de 100 Hz. Todo grave leva junto alguma coisa da cabine tremendo entre 130 e 410 Hz.
(()=>{if(typeof FOSSA=='undefined')return;
 // ---------- Tijolos ----------
 const todas=new Set(),guarda=o=>{todas.add(o);o.onended=()=>{todas.delete(o);try{o.disconnect()}catch(e){}};return o};      // toda fonte que ainda pode tocar, para calar na saída
 const G=(c,s,v)=>{const g=c.createGain();g.gain.value=v;g.connect(s);return g};
 const F=(c,s,tp,f,q=.7)=>{const b=c.createBiquadFilter();b.type=tp;b.frequency.value=f;b.Q.value=q;b.connect(s);return b};
 // chiado: uma fita só, de 2,7 s. Quem dura usa duas velocidades dela, para ninguém ouvir a volta. A raiz acerta a força: o mesmo chiado a 44.100 pontos por segundo seria mais forte que a 48.000
 let bu=null;const R=(c,s,t,d,a=1)=>{if(!bu||bu.sampleRate!=c.sampleRate){const k=c.sampleRate,n=Math.round(k*2.7);bu=c.createBuffer(1,n,k);const q=bu.getChannelData(0),v=Math.sqrt(k/48000);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*v}
  const n=guarda(c.createBufferSource());n.buffer=bu;n.loop=true;if(a!=1)n.playbackRate.value=a;n.connect(s);n.start(t,Math.random()*2.6);if(d)n.stop(t+d);return n};
 const O=(c,s,t,d,f,tp='sine')=>{const o=guarda(c.createOscillator());o.type=tp;o.frequency.setValueAtTime(f,t);o.connect(s);o.start(t);if(d)o.stop(t+d);return o};
 // env: sobe em a e morre em d. pata: sobe, fica e cai nos últimos b segundos. Os dois devolvem o ganho em que se liga a fonte
 const env=(c,s,t,v,a,d)=>{const g=G(c,s,0),p=g.gain;p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.exponentialRampToValueAtTime(Math.max(1e-5,v*.001),t+a+d);p.linearRampToValueAtTime(0,t+a+d+.01);return g};
 const pata=(c,s,t,v,a,d,b)=>{const g=G(c,s,0),p=g.gain;p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.setValueAtTime(v,t+Math.max(a,d-b));p.linearRampToValueAtTime(0,t+d);return g};
 const cai=(o,f,t)=>o.frequency.exponentialRampToValueAtTime(f,t);
 const lim=(v,a,b)=>v<a?a:v>b?b:v,sua=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};

 // ---------- A fala da Nair ----------
 // Não é fala: é o jeito da fala, tirado das letras do texto. Uma garganta só, três ressonâncias que andam de vogal em vogal, e chiado onde há s, f e ch
 const VOG={a:[760,1420],e:[470,2050],i:[310,2350],o:[490,960],u:[340,820]},SOPRA={s:[2450,.5],z:[2300,.3],x:[2100,.5],j:[1900,.3],f:[1500,.3],v:[1200,.15],c:[2450,.42],h:[1900,.25]},PAUSA={',':5,'.':8,'?':8,'!':8,'·':8};
 // segundos de voz: um pouco mais que as letras na tira, e sempre menos que o tempo da tira
 const tempoVoz=f=>f.length/FOSSA.LETRAS+.55;
 function voz(c,s,t,r,x){const f=String(x.f||''),z=x.z||0,L=f.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),A=f.toLowerCase(),T=tempoVoz(f),fundo=lim(z/9500,0,1);
  // o telefone: quanto mais fundo, mais estreito, com mais eco e mais chiado. De perto é voz no ar
  const sai=G(c,s,1),cor=F(c,F(c,F(c,sai,'lowpass',x.perto?6500:z>0?2900-900*fundo:3600,.6),'lowpass',x.perto?8000:z>0?3100-700*fundo:3800,.6),'highpass',x.perto?170:z>0?430:300,.6);
  if(z>0){const e=c.createDelay(1);e.delayTime.value=.19+.06*fundo;const volta=G(c,e,.08+.24*fundo);e.connect(volta);e.connect(G(c,sai,.3+.35*fundo));cor.connect(e);
   const h=pata(c,s,t,.012+.05*fundo,.12,T+.35,.3);R(c,F(c,h,'bandpass',1650,.8),t,T+.4,.83)}
  const gar=G(c,cor,0),ch=G(c,cor,0),f1=F(c,G(c,gar,1.5),'bandpass',500,4),v=O(c,f1,t,T+.1,200,'sawtooth'),f2=F(c,G(c,gar,1.35),'bandpass',1500,7),f3=F(c,G(c,gar,.6),'bandpass',2750,8),fs=F(c,ch,'bandpass',2300,1.4);
  v.connect(f2);v.connect(f3);R(c,fs,t,T+.1);R(c,G(c,f2,.05),t,T+.1,.9);
  let soma=0;const P=[...L].map((k,i)=>{const p=PAUSA[k]&&i<L.length-1?PAUSA[k]:/[a-z0-9]/.test(k)?1:.55;soma+=p;return p});
  const pas=T/soma,base=(x.perto?192:200)*(/!/.test(f)?1.16:1)*(.985+.03*r);let u=t+.02,falou=0,ult='';gar.gain.setValueAtTime(0,t);ch.gain.setValueAtTime(0,t);v.frequency.setValueAtTime(base,t);
  // cada frase desce um pouco até o ponto, e sobe se for pergunta
  let ini=0;const fim=i=>{for(let j=i;j<L.length;j++)if(/[.?!]/.test(L[j]))return j;return L.length};
  for(let i=0;i<L.length;i++){const k=L[i],d=P[i]*pas,q=fim(i);if(i>q||/[.?!]/.test(L[i-1]||''))ini=i;const m=lim((i-ini)/Math.max(1,q-ini),0,1);
   if(VOG[k]){const forte=A[i]!=k||/[bcdfghjklmnpqrstvxz]/.test(L[i-1]||'')&&!/[a-z]{3}/.test(L.slice(i+1,i+4))&&/[a-z]/.test(L[i+1]||''),[a,b]=VOG[k];
     f1.frequency.setTargetAtTime(a,u,.018);f2.frequency.setTargetAtTime(b,u,.022);gar.gain.setTargetAtTime(forte?.62:.42,u,.012);ch.gain.setTargetAtTime(0,u,.008);
     const sobe=L[q]=='?'?m>.72?1+(m-.72)*1.1:.98-.08*m:1.1-.24*m;v.frequency.setTargetAtTime(base*sobe*(forte?1.07:1)*(1+.02*Math.sin(i*2.3)),u,.03);falou=1}
   else if(SOPRA[k]){fs.frequency.setValueAtTime(SOPRA[k][0],u);gar.gain.setTargetAtTime(/[zjv]/.test(k)?.16:.02,u,.01);ch.gain.setTargetAtTime(SOPRA[k][1],u,.01);ch.gain.setTargetAtTime(0,u+d*.8,.012)}
   else if(/[mnlr]/.test(k)){f1.frequency.setTargetAtTime(300,u,.014);gar.gain.setTargetAtTime(k=='r'?.14:.24,u,.012)}
   else if(/[ptkqbdg0-9]/.test(k)){gar.gain.setTargetAtTime(/[bdg]/.test(k)?.08:0,u,.006);fs.frequency.setValueAtTime(k=='t'?2400:k=='p'||k=='b'?900:1700,u+d*.6);ch.gain.setValueAtTime(0,u+d*.6);ch.gain.linearRampToValueAtTime(.3,u+d*.6+.003);ch.gain.setTargetAtTime(0,u+d*.6+.005,.008)}
   else if(PAUSA[k])gar.gain.setTargetAtTime(0,u,.03);else if(k==' '&&ult)gar.gain.setTargetAtTime(.2,u,.012);
   u+=d;ult=k}
  gar.gain.setTargetAtTime(0,t+T-.06,.03);ch.gain.setTargetAtTime(0,t+T-.06,.02);return T+(z>0?.9:.15)}

 // ---------- Sons soltos ----------
 const RE={
  // o navio respondeu. Grave, seco e um só. x: 0 perto, 1 longe (a água come o agudo, e sobra um resto espalhado)
  toc(c,s,t,r,x=.5){const l=F(c,s,'lowpass',2600-1800*x,.5);cai(O(c,env(c,l,t,.5,.002,.17),t,.22,236),196,t+.1);O(c,env(c,l,t,.2,.001,.075),t,.1,612);O(c,env(c,l,t,.13,.001,.05),t,.08,415,'triangle');R(c,F(c,env(c,l,t,.12,.0008,.02),'bandpass',1500,1),t,.04);
   R(c,F(c,env(c,l,t+.05,.25+.45*x,.05,.75),'bandpass',208,7),t+.05,.85);return .95},
  // o Grilo respondeu. Agudo, duplo, e cada nota treme três vezes, como grilo. x: 0 longe (deixa um brilho na água), 1 ao lado (seco)
  cri(c,s,t,r,x=0){[[3100,0],[3400,.085]].forEach(([f,a])=>{const u=t+a,g=pata(c,s,u,.17,.003,.046,.012),m=G(c,g,.62);O(c,G(c,m.gain,.38),u,.06,78);const o=O(c,m,u,.05,f*.965);o.frequency.linearRampToValueAtTime(f,u+.03);O(c,G(c,m,.22),u,.05,f*2.01);
    O(c,env(c,s,u+.05,.03*(1-.75*x),.02,.5),u+.05,.55,f)});return .75},
  // o chamado da pessoa: assobia e vai embora
  chama(c,s,t){const g=env(c,s,t,.11,.03,.42),o=O(c,g,t,.5,1200);cai(o,1500,t+.28);[.3,.52,.8].forEach((a,i)=>{const l=F(c,env(c,s,t+a,.03/(1+i*.9),.05,.4),'lowpass',1700-400*i);cai(O(c,l,t+a,.5,1290+60*i),1500,t+a+.25)});return 1.35},
  // ímã: dois toques no ferro embaixo do banco, e uma mola. x: 1 com os sustos suaves
  clac(c,s,t,r,x){const a=x?.04:.002,q=x?.2:1;O(c,env(c,s,t,.45,a,.11),t,.2,182,'triangle');O(c,env(c,s,t+.055,.5,a+.001,.24),t+.055,.36,96);O(c,env(c,s,t+.055,.34,a,.16),t+.055,.25,192,'triangle');R(c,F(c,env(c,s,t,.4*q,a,.045),'bandpass',1350,1),t,.08+a);R(c,F(c,env(c,s,t+.055,.5*q,a,.06),'bandpass',640,1.2),t+.055,.1+a);O(c,env(c,s,t+.06,.055,.004,.42),t+.06,.5,388);O(c,env(c,s,t+.06,.02,.004,.3),t+.06,.4,931);return .6},
  pesinho(c,s,t,r=.5){const f=1850+120*r;O(c,env(c,s,t,.09,.0008,.18),t,.25,f);O(c,env(c,s,t,.03,.0008,.1),t,.15,f*2.76);R(c,F(c,pata(c,s,t+.04,.07,.03,.34,.2),'bandpass',900,1.6),t+.04,.36);return .42},
  // o estalo de 1960: abafado e muito mais grave do que se espera, de lugar nenhum. Atrás dele a cabine treme, duas coisas assentam e cai poeira do teto. x: 1 com os sustos suaves ou no modo calmo: metade e sem ataque
  estalo(c,s,t,r,x){const k=x?.5:1,a=x?.05:.006;cai(O(c,env(c,s,t,.26*k,a,1.05),t,1.3,64),38,t+.5);cai(O(c,env(c,s,t,.44*k,a,.6),t,.75,152),108,t+.4);O(c,env(c,s,t,.24*k,a,.36),t,.5,213);R(c,F(c,env(c,s,t,.9*k,a,.38),'lowpass',185),t,.55);R(c,F(c,env(c,s,t,1.9*k,a,.26),'bandpass',260,.9),t,.4);
   // o meio: caixa de TV corta abaixo de uns 120 Hz, e sem isto lá só chegava um baque. Um ferro que cede, e a cabine que responde
   cai(O(c,env(c,s,t,.3*k,a,.3),t,.45,392,'triangle'),286,t+.3);R(c,F(c,env(c,s,t,1.5*k,a,.15),'bandpass',560,1.1),t,.3);O(c,env(c,s,t+.07,.11*k,a+.02,.5),t+.07,.65,318);
   if(!x)R(c,F(c,env(c,s,t,.2,a,.05),'bandpass',700,.8),t,.12);
   const m=G(c,env(c,s,t+.04,3.4*k,.05,1.35),.6);O(c,G(c,m.gain,.4),t+.04,1.5,13);R(c,F(c,m,'bandpass',372,7),t+.04,1.5);
   [[.62,1750],[1.13,1420]].forEach(([q,f])=>O(c,env(c,s,t+q,.022*k,.001,.05),t+q,.08,f*(.95+.1*r),'triangle'));R(c,F(c,env(c,s,t+.5,.012*k,.5,1.9),'highpass',3800),t+.5,2.6);return 3},
  // o casco range: um estalinho fino, e o resto dele logo atrás. Nunca cresce nem acelera
  casco(c,s,t,r=.5){const um=(u,v,f)=>{O(c,env(c,s,u,.05*v,.0005,.04),u,.06,f,'triangle');O(c,env(c,s,u,.028*v,.0005,.07),u,.1,f*1.59);R(c,F(c,env(c,s,u,.1*v,.0004,.009),'bandpass',f*1.25,1.4),u,.02)},f=1250+450*r;um(t,1,f);um(t+.06+.05*r,.5,f*1.13);if(r>.6)um(t+.2,.25,f*.94);return .3},
  gota(c,s,t,r=.5){cai(O(c,env(c,s,t,.05,.002,.07),t,.1,700+450*r),1400+700*r,t+.05);O(c,env(c,s,t+.03,.012,.002,.12),t+.03,.15,430+90*r);return .2},
  oxigenio(c,s,t){R(c,F(c,pata(c,s,t,.05,.03,.42,.09),'bandpass',4200,1.1),t,.44);R(c,F(c,pata(c,s,t,.035,.02,.42,.09),'bandpass',1500,.8),t,.44,.8);O(c,env(c,s,t+.42,.04,.001,.03),t+.42,.05,1900);return .5},
  // a sonda. Nota pura e curta, sempre igual
  tique(c,s,t){O(c,pata(c,s,t,.05,.002,.014,.006),t,.016,2400);return .03},
  // chave do painel
  chave(c,s,t,r=.5){R(c,F(c,env(c,s,t,.12,.0006,.014),'bandpass',1700+500*r,1.6),t,.03);R(c,F(c,env(c,s,t+.045,.09,.0006,.02),'bandpass',1150,1.6),t+.045,.04);O(c,env(c,s,t+.045,.02,.001,.05),t+.045,.07,310);return .12},
  // estalo de cachalote: três batidas coladas (o som vai e volta dentro da cabeça dele; 5 ms para um bicho de 12 m, estimado), e o casco repete
  clique(c,s,t,r=.5){[1,.55,.26].forEach((v,i)=>{const u=t+i*.0052;O(c,env(c,s,u,.2*v,.0005,.007),u,.012,2700+500*r,'triangle');O(c,env(c,s,u,.16*v,.0005,.009),u,.014,1500+200*r,'triangle')});R(c,F(c,env(c,s,t+.001,.3,.0006,.04),'bandpass',900,2.2),t,.06);O(c,env(c,s,t+.004,.05,.001,.09),t+.004,.12,540);R(c,F(c,env(c,s,t+.06,.05,.02,.28),'bandpass',1300,1.2),t+.06,.34);return .42},
  // x 0: o tanque enche, grosso, e a água gorgoleja. x 1: a bomba aguda do tubo de entrada, que para de repente
  bomba(c,s,t,r,x=0){if(x){const d=3.4,g=pata(c,s,t,.05,.3,d,.05),o=O(c,F(c,g,'lowpass',1500),t,d,300,'sawtooth');cai(o,470,t+.5);o.frequency.setValueAtTime(470,t+d-1);o.frequency.linearRampToValueAtTime(505,t+d);R(c,F(c,pata(c,s,t,.07,.8,d,.06),'bandpass',760,1.2),t,d);O(c,env(c,s,t+d,.16,.002,.14),t+d,.2,165,'triangle');return d+.3}
   const d=4.6,l=F(c,pata(c,s,t,.06,.25,d,.5),'lowpass',420,2),o=O(c,l,t,d,30,'sawtooth');o.frequency.linearRampToValueAtTime(47,t+.5);o.frequency.setValueAtTime(47,t+d-.5);o.frequency.linearRampToValueAtTime(24,t+d);R(c,F(c,pata(c,s,t,.08,.6,d,.8),'bandpass',520,3),t,d);
   let u=t+.5;for(let i=0;i<18&&u<t+d-.3;i++){const f=210+Math.random()*330;cai(O(c,env(c,s,u,.07+.05*Math.random(),.012,.1),u,.14,f),f*1.7,u+.09);u+=.08+Math.random()*.34}return d},
  // 14 toneladas na lama: um tum seco, mais grave que tudo que se ouviu até ali, e só depois a lama que se espalha
  pouso(c,s,t,r,x=1){O(c,env(c,s,t,.3,.006,.6),t,.7,54);O(c,env(c,s,t,.34,.006,.42),t,.5,88);O(c,env(c,s,t,.62,.006,.3),t,.4,168,'triangle');R(c,F(c,env(c,s,t,1.6,.005,.22),'bandpass',230,.8),t,.3);R(c,F(c,env(c,s,t+.03,.3+.2*x,.1,1.1+.9*x),'bandpass',430,.8),t+.03,1.4+x);return 1.5+x},
  // a lama larga o Grilo: chupa, e solta
  bota(c,s,t){const o=O(c,env(c,s,t,.3,.09,.42),t,.6,300);cai(o,120,t+.38);const f=F(c,env(c,s,t,.3,.08,.45),'bandpass',950,2);f.frequency.exponentialRampToValueAtTime(250,t+.42);R(c,f,t,.6);cai(O(c,env(c,s,t+.44,.3,.004,.13),t+.44,.18,150),320,t+.53);R(c,F(c,env(c,s,t+.5,.08,.08,.8),'bandpass',420,.9),t+.5,1);return 1.4},
  raspa(c,s,t){R(c,F(c,pata(c,s,t,.09,.08,.6,.35),'bandpass',520,2),t,.62);return .65},
  // água no costado. x 0: uma onda comum. x 1: o barco fura a tona, com espuma
  onda(c,s,t,r=.5,x=0){const f=F(c,env(c,s,t,.2,.3,1.1+.6*x),'lowpass',480+120*r);R(c,f,t,1.9+.6*x);R(c,F(c,env(c,s,t+.16,.05+.1*x,.1,.7+x),'bandpass',950,.7),t+.16,1+x);if(x)R(c,F(c,env(c,s,t+.25,.06,.3,2.6),'highpass',2600),t+.25,3);return 1.8+1.5*x},
  // a terra ronca: cresce, e vai embora. x: segundos que dura
  terra(c,s,t,r,x=20){const a=x*.3,cresce=(v,q)=>{const g=G(c,s,0),p=g.gain;p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.exponentialRampToValueAtTime(v*.002,t+x*q);p.linearRampToValueAtTime(0,t+x*q+.05);return g};R(c,F(c,F(c,cresce(.6,1),'lowpass',75),'highpass',20),t,x+.1,.7);R(c,F(c,cresce(.6,.95),'bandpass',138,2.2),t,x+.1);
   const m=G(c,cresce(1.5,.85),.55);O(c,G(c,m.gain,.45),t,x+.1,10.6);R(c,F(c,m,'bandpass',392,6),t,x+.1,.9);return x+.2},
  // a única música: três notas longas que se encontram. x: segundos entre uma e outra
  musica(c,s,t,r,x=5.2){const e=c.createDelay(1);e.delayTime.value=.43;const v=G(c,F(c,e,'lowpass',1800),.5);e.connect(v);e.connect(G(c,s,.5));[196,247,294].forEach((f,i)=>{const u=t+i*x,g=pata(c,s,u,.07,2,7.5,4);g.connect(e);O(c,g,u,7.6,f);O(c,G(c,g,.5),u,7.6,f*1.0025);O(c,G(c,g,.28),u,7.6,f*2.002);O(c,G(c,g,.07),u,7.6,f*3.01)});return 2*x+9},
  voz,
  // a falha em que a voz some: sobra um aviso por minuto
  bipe(c,s,t){O(c,pata(c,s,t,.1,.02,.16,.06),t,.18,880);O(c,env(c,s,t+.2,.018,.03,.5),t+.2,.6,880);return .8},
  // a escotilha: ferro no ferro, e a borracha fecha
  tampa(c,s,t){O(c,env(c,s,t,.4,.002,.3),t,.4,118,'triangle');O(c,env(c,s,t,.09,.002,.5),t,.6,287);O(c,env(c,s,t,.04,.002,.35),t,.45,463);R(c,F(c,env(c,s,t,.45,.001,.05),'bandpass',820,1),t,.08);R(c,F(c,env(c,s,t+.22,.2,.06,.22),'bandpass',380,1.4),t+.22,.35);R(c,F(c,env(c,s,t+.5,.3,.001,.04),'bandpass',520,1.2),t+.5,.07);return .8},
  // o cabo de aço do guindaste range uma vez: prende e solta
  aco(c,s,t,r=.5){const g=pata(c,s,t,.07,.2,1.5,.6),a=F(c,g,'bandpass',610,5),b=F(c,G(c,g,.6),'bandpass',1180,7),o=O(c,a,t,1.55,31,'sawtooth');o.connect(b);o.frequency.linearRampToValueAtTime(46+6*r,t+.5);o.frequency.linearRampToValueAtTime(38,t+.9);o.frequency.linearRampToValueAtTime(21,t+1.5);return 1.6},
  // o guincho desce o barco. x: segundos
  guincho(c,s,t,r,x=5){const g=F(c,pata(c,s,t,.04,.25,x,.12),'lowpass',900),o=O(c,g,t,x,120,'sawtooth');cai(o,205,t+.6);O(c,G(c,g,.6),t,x,207.5,'sawtooth');R(c,F(c,pata(c,s,t,.05,.3,x,.12),'bandpass',420,1.5),t,x);O(c,env(c,s,t+x,.2,.002,.12),t+x,.16,150,'triangle');return x+.2},
  // dois dedos batem no acrílico, do lado de fora
  bate(c,s,t){[0,.19].forEach((a,i)=>{O(c,env(c,s,t+a,.2-.03*i,.001,.06),t+a,.08,392);O(c,env(c,s,t+a,.07,.001,.03),t+a,.05,1010);R(c,F(c,env(c,s,t+a,.12,.0006,.012),'bandpass',1500,1),t+a,.03)});return .35},
  // a água sobe pelo vidro
  mergulho(c,s,t){const f=F(c,env(c,s,t,.5,.12,2.2),'lowpass',1900);f.frequency.exponentialRampToValueAtTime(260,t+2);R(c,f,t,2.4);let u=t+.25;for(let i=0;i<16;i++){const q=260+Math.random()*600;cai(O(c,env(c,s,u,.08*(1-i/22),.01,.07),u,.1,q),q*1.8,u+.07);u+=.05+Math.random()*.16}return 2.6},
  // o motor da esquerda para
  para(c,s,t){const o=O(c,F(c,pata(c,s,t,.09,.02,1.5,1.3),'lowpass',750),t,1.55,240,'sawtooth');cai(o,48,t+1.45);R(c,F(c,env(c,s,t,.3,.002,.07),'bandpass',560,1.3),t,.1);return 1.6},
  pote(c,s,t){O(c,env(c,s,t,.06,.001,.22),t,.3,1620);O(c,env(c,s,t,.03,.001,.13),t,.2,2710);R(c,F(c,env(c,s,t+.25,.12,.002,.07),'bandpass',700,1.5),t+.25,.12);return .5},
  // a mão no vidro molhado
  pano(c,s,t){[0,.24].forEach(a=>{const f=F(c,pata(c,s,t+a,.07,.05,.24,.12),'bandpass',760,2.5);f.frequency.linearRampToValueAtTime(1150,t+a+.2);R(c,f,t+a,.26)});return .55},
  // o relé dos faróis: um golpe seco na parede, e a mola dele
  rele(c,s,t){R(c,F(c,env(c,s,t,.3,.0006,.018),'bandpass',880,1.3),t,.04);O(c,env(c,s,t,.3,.0008,.07),t,.1,214,'triangle');O(c,env(c,s,t+.004,.035,.001,.16),t+.004,.2,702);R(c,F(c,env(c,s,t+.05,.12,.0006,.014),'bandpass',1250,1.6),t+.05,.03);return .26},
  // um corpo grande e mole encosta no casco: um baque surdo, e depois o couro dele raspa devagar no ferro, prendendo e soltando. O casco inteiro responde
  encosta(c,s,t){O(c,env(c,s,t,.26,.02,.5),t,.6,74);O(c,env(c,s,t,.5,.014,.42),t,.5,163,'triangle');O(c,env(c,s,t+.02,.1,.01,1.5),t+.02,1.6,311);O(c,env(c,s,t+.02,.04,.01,1.1),t+.02,1.2,467);R(c,F(c,env(c,s,t,.7,.012,.16),'bandpass',260,1),t,.24);
   const g=pata(c,s,t+.35,.34,.5,2.9,1.5),m=G(c,g,.55),f=F(c,m,'bandpass',300,1.5);O(c,G(c,m.gain,.4),t+.35,2.9,5.3);f.frequency.setValueAtTime(260,t+.35);f.frequency.linearRampToValueAtTime(560,t+1.5);f.frequency.linearRampToValueAtTime(230,t+3.2);R(c,f,t+.35,2.9,.8);R(c,F(c,G(c,m,.5),'bandpass',830,3),t+.35,2.9);return 3.4},
  // fios finos arrastam no vidro: guincho de dedo molhado, baixinho, em três puxadas
  fios(c,s,t,r=.5){[[0,1.5,690],[1.9,1.2,820],[3.5,1.9,610]].forEach(([a,d,f],i)=>{const u=t+a,g=pata(c,s,u,.07,d*.35,d,d*.5),m=G(c,g,.6),o=O(c,m,u,d,f+40*r);o.frequency.linearRampToValueAtTime(f*1.22,u+d*.6);o.frequency.linearRampToValueAtTime(f*.96,u+d);O(c,G(c,m.gain,.45),u,d,31);O(c,G(c,g,.18),u,d,f*2.03);R(c,F(c,G(c,g,1.5),'bandpass',1250,2),u,d)});return 5.5},
  // água empurrada por uma coisa grande que passa perto
  vulto(c,s,t){const g=pata(c,s,t,.3,2.2,5.2,2.6),f=F(c,g,'bandpass',170,.9);f.frequency.linearRampToValueAtTime(420,t+2.6);f.frequency.linearRampToValueAtTime(150,t+5.2);R(c,f,t,5.3,.7);return 5.3},
  // alguma coisa roça do lado de fora, no escuro. Para, e roça outra vez, mais adiante. x: 1 mais longe
  roca(c,s,t,r=.5,x=0){[[0,.9],[1.5,.55],[2.3,1.3]].forEach(([a,d],i)=>{const u=t+a,f=F(c,pata(c,s,u,.14*(1-.25*i),d*.4,d,d*.45),'bandpass',430+150*i,2.2);f.frequency.linearRampToValueAtTime(760-130*i,u+d*.5);f.frequency.linearRampToValueAtTime(390,u+d);R(c,f,u,d,.85);R(c,F(c,env(c,s,u+d*.5,.05,.002,.05),'bandpass',900,3),u+d*.5,.07)});return 3.7},
  mesa(c,s,t){O(c,env(c,s,t,.3,.002,.09),t,.14,172,'triangle');R(c,F(c,env(c,s,t,.25,.0008,.03),'bandpass',560,1),t,.05);return .2},
  // tique do relógio do painel: só se ouve com tudo apagado
  relogio(c,s,t,r=.5){R(c,F(c,env(c,s,t,.06,.0004,.01),'bandpass',3600+500*r,3),t,.02);return .03},
  // lama e pedrinhas que passam rente ao casco, mais depressa que o barco: chega de cima, arranha e vai sumindo para baixo. Não bate em nada
  escorre(c,s,t){const f=F(c,pata(c,s,t,.16,1.1,4.6,3.2),'bandpass',1500,.9);f.frequency.setValueAtTime(1700,t+1);f.frequency.exponentialRampToValueAtTime(210,t+4.5);R(c,f,t,4.7,.8);for(let i=0;i<13;i++){const u=t+.7+i*.13+Math.random()*.1;R(c,F(c,env(c,s,u,.16*(1-i/16),.001,.03),'bandpass',900+Math.random()*900,2),u,.06)}return 4.8},
  // o ar que sai do tanque, do lado do vidro
  borbulha(c,s,t){const f=F(c,pata(c,s,t,.2,.12,3.4,2.4),'bandpass',520,.7);R(c,f,t,3.5,.9);let u=t+.05;for(let i=0;i<26;i++){const q=190+Math.random()*520;cai(O(c,env(c,s,u,.09*(1-i/32),.008,.06),u,.09,q),q*1.7,u+.06);u+=.05+Math.random()*.14}return 3.6},
  // baleia-de-bryde, de longe: um gemido de 40 a 34 Hz (as caixas só tocam os harmônicos dele) e um fio de metal que sobe. Lido: Allen e outros, 2024
  bryde(c,s,t){const g=pata(c,s,t,.3,.35,2.4,.9);[[1,1],[2,.5],[3,.5],[4,.5],[5,.46],[6,.34],[8,.2]].forEach(([n,v])=>{const o=O(c,G(c,g,v),t,2.45,40*n);o.frequency.linearRampToValueAtTime(34*n,t+2.3)});const m=pata(c,s,t+1.8,.03,.3,1.5,.6);[1,1.414].forEach((n,i)=>cai(O(c,G(c,m,1/(1+i)),t+1.8,1.55,600*n),2900*n,t+3.2));return 3.4},
  // navio muito longe, para a fita. x: segundos
  longe(c,s,t,r,x=2){const g=pata(c,s,t,.3,x*.45,x,x*.45),m=G(c,g,.6);O(c,G(c,m.gain,.4),t,x,7.5);R(c,F(c,m,'bandpass',430,.7),t,x);R(c,F(c,G(c,m,1.6),'lowpass',110),t,x);O(c,G(c,g,.3),t,x,104);O(c,G(c,g,.16),t,x,156);return x},
  // o que o Grilo gravou em dois dias e meio, em 12 s: quase nada. Uma baleia, uma hélice, um ronco de terra, o estalo ouvido de baixo, um motorzinho chegando. x: 1 inteira, .62 na descida curta. Só os vazios encolhem
  fita(c,s,t,r,x=1){const q=FITA(x),f=q.fim,v=(k)=>G(c,s,k);R(c,F(c,pata(c,s,t,.012,.03,f,.04),'highpass',2400),t,f);R(c,F(c,env(c,s,t,.2,.001,.03),'bandpass',1400,1),t,.05);R(c,F(c,env(c,s,t+f-.03,.2,.001,.03),'bandpass',1100,1),t+f-.03,.05);
   RE.bryde(c,v(.8),t+q.baleia);RE.longe(c,v(1.3),t+q.helice,r,1.5);RE.terra(c,v(2.6),t+q.terra,r,1.9);RE.estalo(c,F(c,v(.55),'lowpass',420),t+q.estalo,r,0);
   const g=F(c,pata(c,s,t+q.motor,.1,f-q.motor-.15,f-q.motor,.06),'lowpass',900),o=O(c,g,t+q.motor,f-q.motor,150,'sawtooth'),p=O(c,g,t+q.motor,f-q.motor,153.4,'sawtooth');for(const a of[o,p])a.frequency.linearRampToValueAtTime(218,t+f);return f+.1}};
 const FITA=x=>{const e=k=>k*(x<1?(x*12-7)/5:1),b=.5+e(.9),h=b+2.5+e(.7),T=h+1.2+e(.8),s=T+1.3+e(1.1),m=s+.9+e(1.1);return{baleia:b,helice:h,terra:T,estalo:s,motor:m,fim:m+.6+e(.4)+.5}};

 // ---------- Sons que duram ----------
 // Nascem quando alguém precisa deles e morrem depois de calados. Cada um devolve a função que muda a cor do som: p.v volume, e o que mais ele quiser
 const alvo=(c,a,v,k=.15)=>a.setTargetAtTime(v,c.currentTime,k),A0=()=>c.currentTime,poe=(a,v,k)=>alvo(c,a,v,k);
 const CAM={
  // a régua. g: o giro, de 0 a 1; parando, o zumbido desce junto
  ar(c,g,t){const l=F(c,g,'lowpass',900),f=F(c,l,'bandpass',260,.6);R(c,G(c,f,.72),t);R(c,G(c,f,.72),t,0,.77);const z=G(c,g,.072),h=[[118,1.25],[119.3,.45],[236,.5]].map(([q,v])=>[O(c,G(c,z,v),t,0,q),q]);return p=>{for(const[o,q]of h)alvo(c,o.frequency,q*(.35+.65*p.g),.5);alvo(c,f.frequency,150+110*p.g,.4)}},
  // água no casco. f: a altura dela. Cair é descer de tom
  agua(c,g,t){const f=F(c,g,'bandpass',500,.8);R(c,f,t);R(c,f,t,0,.71);return(p,k)=>alvo(c,f.frequency,p.f,k||.25)},
  // cada faixa do cabo de escuta que passa pelo vidro
  cabo(c,g,t){const f=F(c,g,'bandpass',1250,1);R(c,f,t,0,.93);return p=>alvo(c,f.frequency,p.f,.08)},
  // o gerador do navio, pelo cabo e pela água. Longe, sobra o grave. 156 a 380 Hz são o que a caixa da TV toca dele
  navio(c,g,t){const m=G(c,g,.85),l=F(c,m,'lowpass',900);O(c,G(c,m.gain,.15),t,0,2.1);R(c,F(c,G(c,l,1),'lowpass',115),t,0,.8);[[52,.11],[104,.1],[156,.06],[208,.045]].forEach(([f,v])=>O(c,G(c,l,v),t,0,f));R(c,F(c,G(c,l,.3),'bandpass',360,5),t,0,.9);return p=>alvo(c,l.frequency,p.f,.4)},
  // motores: dois, com uma batida entre eles. Parou o da esquerda, a batida some
  motor(c,g,t){const l=F(c,g,'lowpass',700),e=G(c,l,1),a=O(c,l,t,0,140,'sawtooth'),b=O(c,e,t,0,143,'sawtooth');return p=>{const f=140+110*p.m;alvo(c,a.frequency,f*(p.e?1:.86),.3);alvo(c,b.frequency,f*1.019,.3);alvo(c,e.gain,p.e?1:0,.2)}},
  // a parede: um grave que vem de tudo, e some com ela
  parede(c,g,t){const m=G(c,g,.75);O(c,G(c,m.gain,.25),t,0,.21);R(c,F(c,F(c,m,'lowpass',165),'highpass',85),t,0,.8);R(c,F(c,G(c,m,.5),'bandpass',140,4),t);R(c,F(c,G(c,m,.32),'bandpass',378,6),t,0,.9);return()=>{}},
  // hélice de um navio que não é o seu, a 9 km de altura
  helice(c,g,t){const m=G(c,g,.6);O(c,G(c,m.gain,.4),t,0,7.5);R(c,F(c,m,'bandpass',430,.7),t,0,.85);R(c,F(c,G(c,m,1.6),'lowpass',110),t);O(c,G(c,g,.16),t,0,104);O(c,G(c,g,.09),t,0,156);return()=>{}},
  // o mundo lá de fora. f: 5.000 com a escotilha aberta, perto de 400 com ela fechada
  fora(c,g,t){const l=F(c,g,'lowpass',5000,.5),m=G(c,l,.7);O(c,G(c,m.gain,.3),t,0,.13);R(c,F(c,m,'lowpass',600),t,0,.9);R(c,F(c,G(c,m,.3),'bandpass',2400,.5),t);return p=>alvo(c,l.frequency,p.f,.25)},
  // quem está dentro, respirando. f: entra mais agudo do que sai
  respira(c,g,t){const f=F(c,g,'bandpass',480,1.1);R(c,f,t,0,.9);R(c,F(c,G(c,g,.25),'bandpass',1150,1.4),t,0,.77);return p=>alvo(c,f.frequency,p.f,.2)},
  // o ferro do casco, apertado: três notas que incham e murcham, cada uma no seu tempo
  metal(c,g,t){[[171,.083,16,1],[313,.061,22,.75],[442,.137,26,.5]].forEach(([f,l,q,v])=>{const m=G(c,g,.5*v);O(c,G(c,m.gain,.45*v),t,0,l);R(c,F(c,G(c,m,3),'bandpass',f,q),t,0,.9)});return()=>{}},
  // a cabine inteira treme quando a água corre depressa
  treme(c,g,t){const m=G(c,g,.5),n=G(c,g,.28);O(c,G(c,m.gain,.45),t,0,16.3);O(c,G(c,n.gain,.26),t,0,23.7);R(c,F(c,m,'bandpass',196,2.4),t,0,.8);R(c,F(c,n,'bandpass',545,4),t);return()=>{}},
  // esqui na lama, e fio no vidro (f mais alto)
  raspa(c,g,t){const f=F(c,g,'bandpass',420,1.8);R(c,f,t,0,.9);return p=>alvo(c,f.frequency,p.f,.05)}};

 // ---------- Volumes ----------
 const VOL={toc:1.6,cri:1.35,chama:.85,clac:1.7,pesinho:.65,estalo:4.5,casco:.45,gota:.45,oxigenio:.55,tique:.5,chave:.5,clique:.9,bomba:.85,pouso:2.9,bota:1.4,raspa:.5,onda:.8,terra:.8,musica:.9,voz:1.45,bipe:.5,tampa:1.4,aco:.6,guincho:.6,bate:.8,mergulho:1.3,para:.8,pote:.5,pano:.45,mesa:.6,escorre:.5,borbulha:.75,relogio:.16,bryde:.7,longe:.5,fita:1.6,rele:.9,encosta:1.9,fios:.6,vulto:.75,roca:.5,
  ar:1,agua:.5,cabo:.42,navio:.8,motor:.6,parede:.7,helice:.26,fora:.8,esqui:.45,respira:.5,metal:.42,treme:.7};
 const FORCA={escorre:2.21,borbulha:1.77,toc:6.54,cri:4.78,chama:2.78,clac:7.91,pesinho:1.73,estalo:13.22,casco:0.527,gota:0.485,oxigenio:0.982,tique:0.791,chave:0.202,clique:1.2,bomba:2,pouso:10.81,bota:7.64,raspa:0.386,onda:1.06,terra:2.75,musica:3.32,voz:9.04,bipe:3.66,tampa:5.42,aco:0.283,guincho:1.77,bate:1.59,mergulho:5.23,para:2.63,pote:1.25,pano:0.35,mesa:2.29,relogio:0.053,bryde:12.04,longe:3.66,fita:9.64,ar:6.21,agua:9.04,cabo:11.96,navio:4.66,motor:41.25,parede:2.49,helice:7.74,fora:5.63,esqui:4.01,encosta:9.74,rele:2.1,fios:2.08,vulto:2.03,roca:0.753,respira:6.1,metal:2.45,treme:1.66};
 const AR=.26,K=n=>AR/.16*VOL[n]/(FORCA[n]||1);

 // ---------- Mesa de som ----------
 let c=null,no=null,fixo=null,cam=null,L={},soltos=[],fila=[],E=null,fitaS=null;
 const novoE=()=>({T:0,calado:0,ven:1,sem:0,ox:12,cl:0,surdo:0,esp:1,tq:0,cabo:0,dt:0,mx:1,vz:null,ft:null,ra:1,tr:0,rl:0,rr:0,nc:0,he:0,rn:0,tp:0,mus:0,bic:0,pre:0,as:0,h:0,f:''});
 // um som solto. v multiplica o volume da tabela. direto: sai mesmo no vão. lado: -1 a 1
 function toca(n,v=1,x,{direto,lado,del=0}={}){if(!no)return null;let s=direto?no:fixo;const o={};if(lado&&c.createStereoPanner){s=o.p=c.createStereoPanner();s.pan.value=lado;s.connect(direto?no:fixo)}o.g=G(c,s,v*K(n));const t=A0()+.01+del;o.ate=t+RE[n](c,o.g,t,Math.random(),x)+.4;soltos.push(o);return o}
 const cala=(o,k=.05)=>{if(o){poe(o.g.gain,0,k);o.ate=Math.min(o.ate,A0()+k*9)}};
 function dura(n,v,p){let o=L[n];v*=n=='raspa'?K('esqui'):K(n);if(!o){if(v<.0015)return;const a=new Set(todas);o=L[n]={g:G(c,n=='raspa'?fixo:cam,0),v:0,q:0};o.muda=CAM[n](c,o.g,A0());o.src=[...todas].filter(x=>!a.has(x));if(p)o.muda(p,.005)}
  if(Math.abs(v-o.v)>.012*Math.max(v,o.v)){o.v=v;poe(o.g.gain,v,p&&p.k||.15)}if(p&&v>0)o.muda(p);if(v<.0015){if((o.q+=E.dt)>1.5){const t=A0();for(const s of o.src)try{s.stop(t)}catch(e){}try{o.g.disconnect()}catch(e){}delete L[n]}}else o.q=0}
 // o vão: cala tudo em 80 ms. Volta quando o barco larga, e o ventilador só volta "sem" segundos depois
 const vao=()=>{E.calado=1e-6;E.ven=E.tq=0;const p=fixo.gain;p.cancelScheduledValues(A0());p.setTargetAtTime(0,A0(),.02)};
 const volta=(sem=0,k=.2)=>{E.calado=0;E.ven=0;E.sem=sem;const p=fixo.gain;p.cancelScheduledValues(A0());p.setTargetAtTime(1,A0(),k)};
 // em volta de uma resposta nada mais toca
 const quieto=d=>E.T<E.cl||d.som.some(s=>s.falta<2);
 const suave=()=>typeof S!='undefined'&&S.susto===0;

 // quanto de cada som há agora. Só lê d e E
 function mistura(d){const v=Math.min(3.4,Math.abs(d.v)),f=d.f,i=d.i,z=d.z,sub=d.subindo,aba=(1-d.escuta)*(1-d.apagado),m={},so=E.esp*(1-.75*E.surdo),fundo=i>=8&&i<16;
  // no "cadê o fundo" o ventilador vai sumindo sem ninguém notar
  const some=f=='cade'?1-.55*sua(4,45,d.t):1;
  // cada etapa é mais surda do que a de cima: o ventilador some aos poucos, a água perde o chiado, e no fundo sobram a respiração e o ferro
  // dos 5.000 m para baixo morre até o chiado do ar, tão devagar que só se nota quando já não há
  const su=sub?0:sua(250,5000,z),mor=sub?0:sua(5000,9300,z),vv=Math.abs(d.vv||0),co=sub||i<6?0:sua(2.6,22,vv);
  m.ar=[E.ven*aba*so*some*(1-.35*su)*(1-.86*mor)*(1+.05*Math.sin(E.T*.41)+.035*Math.sin(E.T*.173))*(f=='conves'?0:1),{g:Math.min(E.ven,aba),k:d.apagado||d.escuta>.02?.45:.2}];
  // a água. Nas quedas ela começa alta, escorrega para o grave e vira costume; sem o cabo, perde um tom na hora; quanto mais fundo, mais quieta; subindo, clareia
  const q=E.tq,fa=f=='queda1'?370+620*Math.exp(-q/11):f=='queda2'?(330+520*Math.exp(-q/12))*(d.cabo?.89:1):f=='parede'?320+480*Math.exp(-q/9):sub?330+420*sua(900,0,z):285+22*v,passa=.6+.4*Math.exp(-Math.max(0,q-9)/11),calma=f=='queda2'?passa*(d.cabo?.72:1):f=='queda1'||f=='parede'?passa:sub?.62:f=='cade'?.9-.6*sua(2,26,d.t):.6-.3*sua(300,5000,z)-.21*mor;
  m.agua=[z>.3&&i<17?(v*calma+1.5*co)*(1-.88*d.escuta)*(1-.35*d.olhos)*E.esp*(1-.6*E.surdo):0,{f:fa+(sub?0:900*co),k:.12}];
  // com o relógio correndo a água sobe de tom e de força, e a cabine treme; quando ele freia, tudo isso cai de uma vez
  m.treme=[co*E.esp,{k:.2}];
  // a respiração anda com o embaçado do vidro (fossa3d.js). No escuro do fundo ela para por uns segundos, e volta
  const r=(d.T*.19%1)*5.26,sai_=r<1.7?Math.sin(r/1.7*3.14):0,en=r>3&&r<4.6?Math.sin((r-3)/1.6*3.14):0,seg=d.apagado&&d.aux>7.5&&d.aux<12.4?0:1,pe=i<4||i==17||sub?0:.25+.75*sua(600,9000,z);m.respira=[pe*seg*(sai_+.62*en)*Math.max(E.esp,d.apagado?.9:0)*(1-.7*E.surdo)*(1+.35*d.apagado+.3*d.escuta),{f:en?640:430,k:.09}];
  // o ferro: geme em ondas de uns 20 s e cala entre elas. Contínuo, ele virava chiado de fundo, e sem silêncio nada assusta
  const gem=sua(-.35,.95,Math.sin(E.T*.31)+.45*Math.sin(E.T*.127+1));
  m.metal=[i<7||sub?0:sua(2500,9500,z)*(.1+.8*gem)*(1-.5*d.olhos)*E.esp*(1-.4*E.surdo)*(d.apagado?.5:1)*(f=='cade'?1.25:1),{k:.6}];
  // faixa do cabo: uma a cada 5 m, e só enquanto o relógio anda no passo normal
  const p=Math.abs(((z/5)%1+1)%1-.5)*2,cb=(f=='queda1'||f=='queda2')&&!sub&&z>5&&z<200&&d.ritmo<2.5&&v>.25;m.cabo=[cb?Math.min(1,v/1.7)*Math.pow(p,7):0,{f:1550-650*(1-p),k:.04}];
  // o navio fica para cima: cai com a distância, e o agudo vai primeiro. Largou, ele já ficou para trás: cai-se ouvindo a água chegar
  m.navio=[i<2?.28:sub||z>=230?i==17?.25:0:13/(9+Math.max(4,z))*(1-sua(150,230,z))*(f=='queda1'&&d.v>.02?.35:1)*(i<2||i==17?E.esp:1),{f:120+1100*Math.exp(-Math.max(0,z-4)/26),k:.35}];
  m.motor=[Math.pow(lim(d.motor,0,1),.8)*(d.apagado?0:1)*(f=='parede'?.5*sua(5,13,q):i==7?.5:1)*(E.T<E.pre?0:E.esp<.5?.5:1),{m:d.motor,e:d.motorE}];
  m.parede=[f=='parede'?sua(0,5,d.parede)*(1-sua(0,13,d.parede-FOSSA.MED[d.modo].parede-1)):0,{k:.4}];
  m.helice=[E.he,{k:.5}];
  m.fora=i==17?[E.esp,{f:5200}]:i<2?[E.esp*Math.max(1-.93*d.tampa,i?.3*(z<0?1:0):0),{f:420+4600*Math.pow(1-d.tampa,2)}]:!sub&&i<5?[.5*Math.exp(-z/11),{f:330}]:sub&&z<14?[.5*(1-z/14),{f:520}]:[0,{f:400}];
  // esqui: só quando ele anda colado no chão. O fio no vidro prende e solta
  const ch=FOSSA.chaoEm(d),e=ch===null||!fundo?0:lim(d.hv,0,1)*lim((.75-ch)/.4,0,1);m.raspa=d.fio.roca?[1.2*E.ra,{f:1750,k:.03}]:[e*E.ra,{f:420,k:.04}];return m}

 // ---------- Legenda e tato ----------
 // no mergulho os botões ficam onde a legenda costuma ficar: ela sobe, e fica escura para não clarear a cabine
 if(typeof document!='undefined'&&document.head){const e=document.createElement('style');e.textContent='body.fossa #leg{bottom:auto;top:calc(9vh + clamp(64px,13vh,150px));z-index:9}body.fossa #leg div{background:rgba(3,12,12,.82);color:#bfe9d8;box-shadow:0 0 0 3px #17323a}body.fossa #leg canvas,body.fossa #leg svg{filter:invert(1)}@media(max-aspect-ratio:1/1){body.fossa #leg{top:190px}}';document.head.append(e)}
 // seta só para o lado. Em cima e embaixo vão escritos
 const leg=(t,s,raro)=>{if(typeof LEGENDA=='undefined'||typeof S=='undefined'||!S.leg)return;if(s&&Math.abs(s[1])>.72)LEGENDA.diz(t+(s[1]>0?', em cima':', embaixo'),undefined,undefined,raro);else if(s&&typeof FP!='undefined'){const a=Math.atan2(s[0],s[2])+FP.look.y+FP.st.yaw;LEGENDA.diz(t,OFF.x+Math.sin(a)*9,OFF.z+Math.cos(a)*9,raro)}else LEGENDA.diz(t,undefined,undefined,raro)};
 // letras: a K w C D E G R B V e v. Miúda só entra se não houver outra na vez. Com o tremor desligado, a mão não recebe tranco, balanço nem raspado
 let letras=[],tl=-1e9;const hora=()=>performance.now(),mao=(k,miuda)=>{if(typeof S!='undefined'&&S.trem===0&&/[EBR]/.test(k))return;if(k=='V')letras=[];if(miuda&&letras.length||letras.length>3)return;letras.push([k,hora()])};
 FOSSA.pega=()=>{const n=hora();while(letras.length&&n-letras[0][1]>700)letras.shift();if(!letras.length||n-tl<90)return[];tl=n;return[letras.shift()[0]]};

 // ---------- Acontecimentos ----------
 const ima=(d,v)=>{mao('C');toca('clac',v*(suave()?.5:1),suave()?1:0,{direto:1})};
 const EV={
  toc(d){E.cl=E.T+2;mao('a');leg('toc do navio',[0,1,0]);toca('toc',1,lim(d.z/6000,0,1),{direto:1})},
  cri(d){E.cl=E.T+2;mao('K');leg('cri do Grilo',d.seta||[0,-1,0]);const p=1-lim(FOSSA.longe(d)/5700,0,1),s=d.seta;toca('cri',.85+.45*p*p,d.h<80?1:p*.6,{direto:1,lado:s?lim(s[0]*.6,-.6,.6):0})},
  chama(){mao('D');toca('chama')},
  fala(d,k){const f=FOSSA.FALAS[+k]||'';cala(E.vz);E.vz=toca('voz',+k==26?1.1:1,{f,z:d.i<2||d.i==17?0:d.z,perto:d.i==17});if(E.vz)E.vz.k=+k},
  // em queda1, o gancho abre com um clique, e por meio segundo não há som nenhum
  vao(d){mao('V');if(no)vao();if(d.f=='queda1')toca('clac',.34,1,{direto:1})},
  // a trava solta em queda1. Em queda2 é só o barco que escorrega: nada bate
  solta(d){if(d.f=='queda1')ima(d,.9);else toca('borbulha',1,0,{direto:1});E.tq=0;if(no)volta(d.f=='queda1'?6:5)},
  cai(){E.tq=0;if(no)volta(7)},
  clac(d){ima(d,1);if(d.f=='peso'&&no)vao()},
  // largou o peso com o barco no chão: a lama segura, e solta
  sobe(d){E.tq=0;if(no)volta(2.5);if(d.chao!==null&&d.chao<3){mao('v');toca('bota',.9,0,{direto:1})}},
  arranque(d){ima(d,.6)},
  // pouco antes do estalo o ventilador vai sumindo. Ninguém repara, até vir o som
  prende(d){E.pre=E.T+1.75},
  // e pouco antes de tocar o fundo os motores param, e ele desce o último metro calado
  quase(){E.pre=E.T+2},
  estalo(d){const q=d.modo=='calmo';E.pre=0;mao('E');leg('estalo');toca('estalo',q?.3:1,suave()||q?1:0,{direto:1});if(!q)E.surdo=suave()?.5:1},
  terra(d){leg('ronco comprido',0,30);if(d.f=='estalo')mao('B');toca('terra',1,d.f=='estalo'?14:20)},
  pesinho(){mao('D');toca('pesinho')},
  casco(d){espera(d,()=>{leg('estalinho no casco',0,6);toca('casco')})},
  gota(d){espera(d,()=>toca('gota'))},
  tique(){toca('tique')},
  'tique-para'(){leg('o tique parou')},
  clique(d){mao('w',1);leg('estalos, perto',0,12);
   // chega de longe, passa e fica para trás. O som vem antes do bicho
   E.bic=E.T+1.6;const n=E.nc++,v=d.cena=='camada'?Math.min(.55,.18+.035*n):lim(.55+.45*Math.sin(lim(d.tr/17,0,1)*3.14),0,1);toca('clique',v*(1-.5*sua(535,562,d.z)))},
  faisca(d){if(!d.subindo)mao('w',1)},
  // os faróis caem e voltam sozinhos com o relógio. Com um deles voltando, alguma coisa pode estar ali
  rele(){mao('D');toca('rele')},encosta(){mao('B');leg('baque no casco',0,8);toca('encosta')},'fio-vidro'(){mao('R',1);leg('guincho fino no vidro',0,8);toca('fios')},vulto(){toca('vulto')},esfrega(){leg('roçado do lado de fora',[-1,0,0],8);toca('roca',1,0,{lado:-.5})},
  farol(){mao('D');toca('chave')},vigia(){mao('D');toca('chave',.7)},copinho(){mao('D');toca('pesinho',.45)},apaga(){mao('D');toca('chave',1.5)},'luz-volta'(){toca('chave',.8)},limpou(){mao('D');toca('pano')},pote(){mao('D');toca('pote')},
  avisa(){toca('chave',.5)},alavanca(){mao('D');toca('chave',1.6,0,{direto:1})},
  // um punhado de lama escorrega debaixo do barco. O torrão que cai na borda não faz som nenhum, e é de propósito: ninguém ouve bater
  punhado(){toca('raspa',.5)},
  escorre(){leg('raspado por fora',[1,0,0]);toca('escorre',1,0,{lado:.45})},
  bomba(d){toca('bomba',d.i<3?.8:1,d.i<3?1:0)},
  pouso(d,k){E.pre=0;mao('G');if(k!='fumaca')E.as=E.T+1.7;toca('pouso',k=='duro'?1.25:k=='leite'?1:.8,k=='duro'?1:k=='leite'?.6:.2)},
  bota(){mao('v');E.esp=Math.min(E.esp,.5);toca('bota')},
  roca(){mao('R');leg('fio no vidro',0,8)},
  escorrega(){toca('raspa',.8)},
  'motor-para'(){leg('motor parando');toca('para')},
  onda(d){mao('B',1);toca('onda',d.i==1?.3:d.z>12?.5:.8)},
  tona(){mao('B');toca('onda',1,1)},
  mergulha(){toca('mergulho')},
  aco(){leg('aço rangendo');toca('aco')},larga(){toca('guincho',1,6)},bate(){mao('D');leg('dois toques no vidro',[0,0,1]);toca('bate')},
  'cabo-acaba'(){E.cabo=E.T+4},
  musica(d){leg('música');const o=toca('musica',1,d.modo=='curto'?3.2:5.2);if(o)o.ate+=2;E.mus=E.T+(d.modo=='curto'?13:17)},
  bipe(){toca('bipe')},
  fita(d){tocaFita(d.modo=='curto'?.62:1)},
  mesa(d,k){cala(E.ft,.08);E.ft=null;if(k!='nada')toca('mesa')},
  fim(){cala(E.ft,.2);if(c)for(const o of soltos)cala(o,.25)}};
 // adia um som miúdo até passar a resposta. Passou de 7 s, desiste
 const espera=(d,f)=>{if(quieto(d))fila.push({t:E.T+7,f});else f()};
 const TEXTO={baleia:'gemido comprido, na fita',helice:'hélice, na fita',terra:'ronco, na fita',estalo:'estalo, na fita',motor:'motorzinho, na fita'};
 function tocaFita(x){E.ft=toca('fita',1,x);const q=FITA(x);for(const k in TEXTO)E['q'+k]=E.T+q[k];E.qf=E.T+q.fim+.2;E.leg=Object.keys(TEXTO)}

 const A={RE,CAM,VOL,FORCA,FITA,tempoVoz,
  liga(){if(no||!SND.ac||!SND.saida)return;c=SND.ac;no=G(c,SND.saida,0);poe(no.gain,1,.4);fixo=G(c,no,1);cam=F(c,fixo,'lowpass',9000,.5);L={};soltos=[];fila=[];const e=novoE();if(E)e.T=E.T,e.f=E.f;E=e},
  quadro(d,dt){if(!E)E=novoE();E.T+=dt;if(!no)A.liga();
   if(E.f!=d.f){if(d.f=='boia')leg('ronco do navio',[0,1,0],60);E.f=d.f;if(d.f!='queda1'&&d.f!='queda2'&&d.f!='parede')E.tq=0;E.nc=0}
   // raspar na mão: seguido no começo, depois só lembra. Zumbido sem fim adormece a mão
   if(d.fio.roca||E.raspando){E.tp=0;if((E.tr+=dt)>Math.min(2.6,.45+.3*E.rn)){E.tr=0;E.rn++;mao('R',1)}}else if((E.tp+=dt)>1.5)E.rn=0;
   if(!no)return;
   for(let i=soltos.length;i--;)if(soltos[i].ate<A0()){const o=soltos[i];try{o.g.disconnect();if(o.p)o.p.disconnect()}catch(e){}soltos.splice(i,1)}
   if(E.calado&&(E.calado+=dt)>2.6)volta(2);
   // nas quedas ele volta pela metade: inteiro, só quando o barco para
   if(!E.calado){E.tq+=dt;if(E.sem>0)E.sem-=dt;else{const q=d.f=='queda1'||d.f=='queda2'||d.f=='parede'?.4:d.i==6||d.i==7?.7:1;E.ven+=lim(q-E.ven,-dt/4,dt/5)}}
   // esperando resposta, a cabine baixa devagar; meio segundo antes dela, prende a respiração
   // O que mais importa na hora manda no resto: a fita, a fala, a música e o silêncio do cabo também abaixam a cabine
   let vem=9,fala=E.vz;for(const s of d.som)if(s.q=='fala'){if(s.falta<.6)fala=1}else if(s.falta<vem)vem=s.falta;const pe=Math.min(vem<.5?.35:vem<9?.66:1,E.T<E.cl-1.1?.45:1,fala?.5:1,E.ft?.2:1,E.T<E.cabo?.5:1,E.T<E.mus?.5:1,E.T<E.bic?.55:1,E.T<E.pre?.06:1);E.esp+=(pe-E.esp)*Math.min(1,dt*(pe<E.esp?E.T<E.pre?3.2:vem<.5||E.ft?7:fala?5:1:.9));
   E.surdo=Math.max(0,E.surdo-dt/7);
   // a hélice só aparece para quem fica escutando: uns 6 s até chegar inteira
   E.he=d.f=='estalo'&&d.escuta>.6?Math.min(1,E.he+dt/6):Math.max(0,E.he-dt/1.5);if(E.he>.35)leg('hélice, longe, em cima',0,20);
   // raspar prende e solta
   if((E.rr-=dt)<0){E.rr=.03+Math.random()*.08;E.ra=.35+.65*Math.random()}
   // os sons que duram se acertam 20 vezes por segundo: quem alisa é o próprio áudio, e a TV não junta lixo a cada quadro
   if((E.mx+=dt)>=.045){E.dt=E.mx;E.mx=0;const m=mistura(d),z=d.z,vv=Math.abs(d.vv||0);poe(cam.frequency,d.i<2||d.i==17?9000:Math.max(390,(d.subindo?1500+3500*Math.exp(-z/500):330+5200*Math.exp(-z/420)+1100*Math.exp(-z/3600)))*(1+(d.i>5?vv/11:0)),.25);E.raspando=m.raspa[0]>.15&&!d.fio.roca;for(const n in m)dura(n,m[n][0],m[n][1])}
   // a escotilha encosta
   if(E.h<.97&&d.tampa>=.97&&d.i==1&&E.T>.5)toca('tampa');E.h=d.tampa;
   // quem passou adiante não ouve o resto da fala
   if(E.vz&&(!d.fala||d.fala.k!=E.vz.k)){cala(E.vz,d.i==17?.04:.15);E.vz=null}
   if(E.ft&&E.T>E.qf)E.ft=null;
   if(E.leg&&E.leg.length&&E.ft&&E.T>E['q'+E.leg[0]])leg(TEXTO[E.leg.shift()]);
   if(fila.length&&!quieto(d)){const o=fila.shift();if(E.T<o.t){o.f();E.cl=Math.max(E.cl,E.T+.5)}}
   // oxigênio: a cada 18 a 30 s, e nunca perto de uma resposta, num vão, num pico nem de ouvido aberto
   E.ox-=dt;if(E.ox<0&&!quieto(d)&&!E.calado&&d.z>20&&d.i<17&&d.escuta<.05&&!d.apagado&&!E.surdo&&!(d.subindo&&!d.passouG)&&!(E.tq<20&&/^(queda|parede|peso)/.test(d.f))){E.ox=18+Math.random()*12;toca('oxigenio')}
   // o ferro se acomoda depois do pouso, se ninguém estiver respondendo
   if(E.as&&E.T>E.as){E.as=0;if(!quieto(d)&&!E.calado)toca('casco',1.3)}
   // com tudo apagado, o relógio
   if(d.apagado>.5&&(E.rl-=dt)<0){E.rl+=1;if(E.rl<0)E.rl=1;toca('relogio')}},
  ev(n,d){if(!E)E=novoE();const i=n.indexOf(':'),k=i<0?n:n.slice(0,i);if(Object.prototype.hasOwnProperty.call(EV,k))EV[k](d,i<0?'':n.slice(i+1))},
  desliga(){letras=[];if(!no){E=null;return}const n=no,t=A0(),p=n.gain;p.cancelScheduledValues(t);p.setTargetAtTime(0,t,.1);for(const o of[...todas])try{o.stop(t+.6)}catch(e){}no=fixo=cam=null;L={};soltos=[];fila=[];E=null;setTimeout(()=>{todas.clear();try{n.disconnect()}catch(e){}},900)},
  fita(curta){if(!SND.ac||!SND.saida)return 0;A.calaFita();const k=SND.ac;fitaS=G(k,SND.saida,K('fita'));return RE.fita(k,fitaS,k.currentTime+.02,Math.random(),curta?.62:1)},
  calaFita(){if(!fitaS)return;const g=fitaS,k=SND.ac;fitaS=null;g.gain.setTargetAtTime(0,k.currentTime,.06);setTimeout(()=>{try{g.disconnect()}catch(e){}},500)},
  // para o teste
  get vivas(){return todas.size},get nos(){return{soltos:soltos.length,camadas:Object.keys(L),fila:fila.length}},get E(){return E}};
 FOSSA.A=A})();
