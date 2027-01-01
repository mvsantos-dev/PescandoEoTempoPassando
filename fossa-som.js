// O som da Fossa das Marianas (FOSSA.A), feito por código. Isto é a base crua: o capricho é do pacote 4 (docs/fossa-das-marianas.md, seção 7).
//   A.liga()          liga os sons contínuos num nó próprio, que entra em SND.saida (o volume e o mudo do jogo valem)
//   A.quadro(d,dt)    chamado a cada quadro: acerta ventilador, água e motores pelo estado da descida
//   A.ev(nome,d)      chamado para cada nome que sai de d.ev
//   A.desliga()       cala em meio segundo e joga tudo fora
//   A.RE              as receitas, cada uma (c contexto, s saída, t início, r sorteio de 0 a 1, x número livre) => segundos que dura
//   A.VOL            o volume de cada som, em vezes o ventilador. A.FORCA é o que a receita pura mede (mudou a receita? meça de novo e troque o número)
// Volumes: o ventilador é a régua, 1. Nada passa do estalo, que é 3. Tudo aqui é ajuste do jogo. Calar o mundo de cima (SND.hidro) é de fossa-tela.js
// O mais importante são dois sons: toc (o navio respondeu, grave e seco) e cri (o Grilo respondeu, agudo e duplo). A diferença de tempo entre eles é a missão.
(()=>{if(typeof FOSSA=='undefined')return;
 const G=(c,s,v)=>{const g=c.createGain();g.gain.value=v;g.connect(s);return g};
 const F=(c,s,tp,f,q=.7)=>{const b=c.createBiquadFilter();b.type=tp;b.frequency.value=f;b.Q.value=q;b.connect(s);return b};
 // vivas: as fontes sem fim, para parar em desliga
 let bu=null,vivas=[];const ruido=(c,s,t,d)=>{if(!bu||bu.sampleRate!=c.sampleRate){const k=c.sampleRate;bu=c.createBuffer(1,k*2,k);const a=bu.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const n=c.createBufferSource();n.buffer=bu;n.loop=true;n.connect(s);n.start(t,Math.random()*1.9);if(d)n.stop(t+d);else vivas.push(n);return n};
 const O=(c,s,t,d,f,tp='sine')=>{const o=c.createOscillator();o.type=tp;o.frequency.setValueAtTime(f,t);o.connect(s);o.start(t);if(d)o.stop(t+d);else vivas.push(o);return o};
 // envelope: sobe em a, cai até quase nada em d
 const env=(g,t,v,a,d)=>{g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(Math.max(1e-5,v*.001),t+a+d)};
 // patamar: sobe, fica e cai
 const pata=(g,t,v,a,d,b)=>{g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,d-b));g.gain.linearRampToValueAtTime(0,t+d)};
 const RE={
  toc(c,s,t){const g=G(c,s,0);env(g,t,.5,.003,.16);const o=O(c,g,t,.22,220);o.frequency.exponentialRampToValueAtTime(150,t+.12);const h=G(c,s,0);env(h,t,.16,.001,.03);O(c,h,t,.05,660);const e=G(c,s,0);env(e,t+.19,.07,.02,.5);O(c,e,t+.19,.6,205);return .8},
  cri(c,s,t){[[3100,0],[3400,.085]].forEach(([f,a])=>{const g=G(c,s,0);pata(g,t+a,.17,.004,.045,.012);O(c,g,t+a,.05,f);const h=G(c,s,0);pata(h,t+a,.05,.004,.045,.012);O(c,h,t+a,.05,f*2.01);const e=G(c,s,0);env(e,t+a+.07,.028,.02,.45);O(c,e,t+a+.07,.55,f)});return .7},
  chama(c,s,t){const g=G(c,s,0);env(g,t,.11,.03,.75);const o=O(c,g,t,.85,1200);o.frequency.exponentialRampToValueAtTime(1500,t+.28);const f=F(c,g,'lowpass',5000);f.frequency.setValueAtTime(5000,t);f.frequency.exponentialRampToValueAtTime(900,t+.8);ruido(c,G(c,f,.05),t,.3);return .9},
  clac(c,s,t,r){const g=G(c,s,0);env(g,t,.5,.002,.11);O(c,g,t,.2,180,'triangle');const h=G(c,s,0);env(h,t+.055,.6,.003,.22);O(c,h,t+.055,.35,95);const n=G(c,s,0);env(n,t,.3,.001,.05);ruido(c,F(c,n,'bandpass',1400,1),t,.08);const m=G(c,s,0);env(m,t+.07,.05,.004,.4);O(c,m,t+.07,.5,388);return .6},
  pesinho(c,s,t,r=.5){const g=G(c,s,0);env(g,t,.09,.001,.16);O(c,g,t,.25,1850+120*r);const n=G(c,s,0);pata(n,t+.03,.05,.02,.32,.18);ruido(c,F(c,n,'bandpass',900,1.5),t+.03,.34);return .4},
  // abafado e muito mais grave que o esperado, com a cabine tremendo atrás. Com os sustos desligados, x=1: metade e sem o estalo seco
  estalo(c,s,t,r,x){const k=x?.5:1,a=x?.04:.006;const g=G(c,s,0);env(g,t,.75*k,a,1.1);const o=O(c,g,t,1.4,62);o.frequency.exponentialRampToValueAtTime(38,t+.5);const n=G(c,s,0);env(n,t,1.5*k,a,.4);ruido(c,F(c,n,'lowpass',190),t,.6);const b=G(c,s,0);env(b,t,.3*k,a,.12);ruido(c,F(c,b,'bandpass',640,.9),t,.2);const v=G(c,s,0);env(v,t+.05,.16*k,.05,1.5);ruido(c,F(c,v,'bandpass',360,5),t+.05,1.7);return 1.9},
  casco(c,s,t,r=.5){const g=G(c,s,0);env(g,t,.045*(.7+.5*r),.001,.05);O(c,g,t,.09,1500+900*r,'triangle');const h=G(c,s,0);env(h,t+.004,.02,.001,.12);O(c,h,t+.004,.2,2900+700*r);return .2},
  gota(c,s,t,r=.5){const g=G(c,s,0);env(g,t,.05,.002,.07);const o=O(c,g,t,.1,700+500*r);o.frequency.exponentialRampToValueAtTime(1500+700*r,t+.05);return .15},
  oxigenio(c,s,t){const g=G(c,s,0);pata(g,t,.05,.03,.4,.08);ruido(c,F(c,g,'bandpass',4200,1.1),t,.42);const k=G(c,s,0);env(k,t+.4,.04,.001,.03);O(c,k,t+.4,.05,1900);return .5},
  tique(c,s,t){const g=G(c,s,0);pata(g,t,.05,.002,.014,.006);O(c,g,t,.016,2400);return .03},
  clique(c,s,t,r=.5){const g=G(c,s,0);env(g,t,.12,.0006,.018);ruido(c,F(c,g,'bandpass',2600+1600*r,2),t,.03);const h=G(c,s,0);env(h,t+.006,.06,.0006,.02);ruido(c,F(c,h,'bandpass',5200,2),t+.006,.03);return .05},
  bomba(c,s,t,r,d=4){const g=G(c,s,0);pata(g,t,.05,.25,d,.5);const l=F(c,g,'lowpass',420,2),o=O(c,l,t,d,30,'sawtooth');o.frequency.linearRampToValueAtTime(47,t+.5);o.frequency.setValueAtTime(47,t+d-.5);o.frequency.linearRampToValueAtTime(24,t+d);const n=G(c,s,0);pata(n,t,.06,.6,d,.8);ruido(c,F(c,n,'bandpass',520,3),t,d);return d},
  pouso(c,s,t){const g=G(c,s,0);env(g,t,.3,.02,.45);O(c,g,t,.6,90);const n=G(c,s,0);env(n,t+.03,.09,.15,1.5);ruido(c,F(c,n,'bandpass',480,.8),t+.03,1.8);return 1.9},
  bota(c,s,t){const g=G(c,s,0);env(g,t,.4,.05,.6);const o=O(c,g,t,.8,300);o.frequency.exponentialRampToValueAtTime(120,t+.35);const n=G(c,s,0);env(n,t,.25,.05,.5);const f=F(c,n,'bandpass',900,2);f.frequency.exponentialRampToValueAtTime(260,t+.45);ruido(c,f,t,.7);return .8},
  raspa(c,s,t){const n=G(c,s,0);pata(n,t,.09,.08,.6,.3);ruido(c,F(c,n,'bandpass',420,2),t,.62);return .7},
  onda(c,s,t){const n=G(c,s,0);env(n,t,.2,.35,1.3);ruido(c,F(c,n,'lowpass',520),t,1.8);return 1.8},
  terra(c,s,t){const g=G(c,s,0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+6);g.gain.exponentialRampToValueAtTime(.002,t+20);ruido(c,F(c,F(c,g,'lowpass',75),'highpass',20),t,20);const v=G(c,s,0);v.gain.setValueAtTime(0,t+1);v.gain.linearRampToValueAtTime(.06,t+6);v.gain.exponentialRampToValueAtTime(.0005,t+17);ruido(c,F(c,v,'bandpass',390,6),t+1,17);return 21},
  nota(c,s,t,r,f=196){const g=G(c,s,0);pata(g,t,.07,2,6,2.5);O(c,g,t,6.1,f);O(c,G(c,g,.25),t,6.1,f*2.003);return 6},
  // a Nair pelo telefone de água: o jeito da fala, e não a fala. x: {s sílabas, z fundura}
  voz(c,s,t,r,x){const z=x.z||0,e=c.createDelay(1);e.delayTime.value=.23;const fb=G(c,e,.1+.24*Math.min(1,z/6000));e.connect(fb);const sai=G(c,s,.55);e.connect(sai);const g=F(c,F(c,sai,'lowpass',z<0?4200:2600),'highpass',z<0?200:420);g.connect(e);let u=t;for(let i=0;i<x.s;i++){const d=.09+Math.random()*.12,f=178+Math.random()*46-(i%7)*5,k=G(c,F(c,g,'bandpass',560+Math.random()*1000,3),0);env(k,u,.55,.025,d);O(c,k,u,d+.1,f,'sawtooth');const h=G(c,g,0);env(h,u,.05,.02,d*.8);ruido(c,F(c,h,'bandpass',1900,1),u,d+.1);u+=d+.045+Math.random()*.05+(i%6==5?.16:0)}if(z>0){const h=G(c,s,.004+.014*Math.min(1,z/9000));ruido(c,F(c,h,'bandpass',1500,.9),t,u-t+.3)}return u-t+1}};

 // força: o RMS do décimo de segundo mais forte de cada receita, em vezes um ventilador de ganho .16, medido fora do tempo
 const FORCA={toc:5.3,cri:3.1,chama:1.8,clac:7.3,pesinho:.9,estalo:14.3,casco:.27,gota:.35,oxigenio:.66,tique:.44,clique:.165,bomba:1.1,pouso:4.5,bota:7.4,raspa:.34,onda:1.1,terra:1.8,nota:2.1,voz:1.5};
 const VOL={toc:2,cri:1.7,chama:.7,clac:1.6,pesinho:.6,estalo:3,casco:.4,gota:.4,oxigenio:.5,tique:.5,clique:.9,bomba:.8,pouso:.9,bota:1.1,raspa:.5,onda:.8,terra:.7,nota:.5,voz:1.2},AR=.26;
 let c=null,no=null,fixo=null,L=null,calado=0,ox=12,cl=0,prox=0;
 const agora=()=>c.currentTime;
 // um som solto. v multiplica o volume da tabela. fixo: sai mesmo no vão, para o que o próprio vão anuncia
 function toca(n,v=1,x,direto){if(!no)return 0;const g=G(c,direto||fixo,v*(AR/.16)*VOL[n]/FORCA[n]),d=RE[n](c,g,agora()+.01,Math.random(),x);setTimeout(()=>{try{g.disconnect()}catch(e){}},(d+1.5)*1000);return d}
 const vai=(p,v,k=.15)=>p.setTargetAtTime(v,agora(),k);
 const volta=()=>{calado=0;fixo.gain.cancelScheduledValues(agora());fixo.gain.setTargetAtTime(1,agora(),.3)};
 const A={RE,VOL,FORCA,liga(){if(no||!SND.ac||!SND.saida)return;c=SND.ac;no=G(c,SND.saida,0);vai(no.gain,1,.4);fixo=G(c,no,1);const t=agora(),n=(s,v)=>G(c,s||fixo,v===undefined?0:v);L={};calado=0;ox=12;prox=0;
   L.ar=n();ruido(c,F(c,F(c,G(c,L.ar,1),'lowpass',900),'bandpass',260,.6),t);const z=G(c,L.ar,.075);O(c,z,t,0,118);O(c,z,t,0,119.3);O(c,G(c,L.ar,.037),t,0,236);
   L.agua=n();L.af=F(c,L.agua,'bandpass',500,.8);ruido(c,L.af,t);
   L.motor=n();L.mo=O(c,F(c,L.motor,'lowpass',700),t,0,140,'sawtooth');
   L.parede=n();ruido(c,F(c,F(c,L.parede,'lowpass',160),'highpass',80),t);ruido(c,F(c,G(c,L.parede,.35),'bandpass',380,6),t);
   L.navio=n();ruido(c,F(c,L.navio,'lowpass',110),t);O(c,G(c,L.navio,.1),t,0,52);O(c,G(c,L.navio,.08),t,0,104);L.fios=1},
  quadro(d,dt){if(!no){A.liga();if(!no)return}if(calado&&(calado+=dt)>2.6)volta();const aba=(1-d.escuta)*(1-d.apagado),v=Math.min(2.4,Math.abs(d.v)),fora=d.z>0||d.f=='boia';
   vai(L.ar.gain,AR*aba);vai(L.agua.gain,fora?.055*v*(1-.6*d.escuta):0);vai(L.af.frequency,260+230*v,.4);vai(L.motor.gain,.03*Math.max(0,d.motor));vai(L.mo.frequency,140+110*d.motor,.3);
   vai(L.parede.gain,d.f=='parede'?.5*Math.min(1,d.t/3):0,.8);vai(L.navio.gain,d.z>=0&&d.z<260?.5*(1-d.z/260):0,.5);
   // nos 2 s em volta de uma resposta nada mais toca: toc e cri são a missão
   const perto=d.som.some(s=>s.falta<2)||d.T<cl;ox-=dt;if(ox<0&&!perto&&d.z>20&&aba>.5){ox=18+Math.random()*12;toca('oxigenio')}
   if(d.escuta>.7&&!perto&&(prox-=dt)<0){prox=2+Math.random()*3;toca('casco',.8)}},
  ev(n,d){if(!no)return;const q=n.split(':'),k=q[0],su=typeof S!='undefined'&&!S.susto;switch(k){
   case'toc':cl=d.T+2;toca('toc');break;
   case'cri':cl=d.T+2;toca('cri',d.h<80?1.2:1);break;
   case'chama':toca('chama');break;
   case'fala':{const f=FOSSA.FALAS[+q[1]]||'';toca('voz',1,{s:Math.min(40,Math.max(2,Math.round(f.length/2.9))),z:d.z});break}
   // o vão: cala tudo em 80 ms e fica assim até o ímã soltar
   case'vao':calado=1;fixo.gain.cancelScheduledValues(agora());fixo.gain.setTargetAtTime(0,agora(),.022);break;
   case'solta':fixo.gain.cancelScheduledValues(agora());fixo.gain.setTargetAtTime(1,agora()+.25,.5);calado=0;toca('clac',su?.5:1,0,no);break;
   case'clac':case'arranque':toca('clac',su?.5:1,0,no);break;
   case'estalo':toca('estalo',d.modo=='calmo'?.15:1,su||d.modo=='calmo'?1:0);break;
   case'pesinho':case'copinho':toca('pesinho',k=='copinho'?.4:1);break;
   case'casco':toca('casco',1);break;case'gota':toca('gota',1);break;case'tique':toca('tique',1);break;case'clique':toca('clique',1);break;
   case'bomba':toca('bomba',1);break;case'pouso':toca('pouso',1);break;case'bota':toca('bota',1);break;case'roca':toca('raspa',1);break;
   case'onda':case'tona':case'mergulha':toca('onda',k=='onda'?.7:1.3);break;case'terra':toca('terra');break;
   case'musica':[196,247,294].forEach((f,i)=>setTimeout(()=>toca('nota',1,f),i*5200));break;
   case'bipe':case'farol':case'aco':case'bate':toca('tique',k=='bipe'?1.2:.7);break}
   if(calado&&k=='cai')volta()},
  desliga(){if(!no)return;const n=no,vv=vivas;vivas=[];n.gain.cancelScheduledValues(agora());n.gain.setTargetAtTime(0,agora(),.12);no=fixo=L=null;setTimeout(()=>{for(const o of vv)try{o.stop()}catch(e){}n.disconnect()},700)}};
 FOSSA.A=A})();
