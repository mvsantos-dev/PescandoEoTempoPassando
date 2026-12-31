// Tempestades que existem no mundo (TEMPORAL). Cada uma tem lugar em latitude e longitude, rota, tamanho e força, e anda com o relógio do jogo
// esteja a pessoa onde estiver, inclusive no porto. O tempo e a ondulação de cada região saem da distância até elas. Não usa tela; roda no node.
//   passo(h)      põe o mundo na hora h (horas de jogo, CLIMA.agora)       campo(i,h)  o que elas fazem na região i de ENVS na hora h
//   celula({...}) pancada pequena, em metros, que atravessa o mapa local    perto(x,z)  o que as pancadas fazem num ponto do mapa local
//   previsao(i,h) o que o boletim diz para daqui a h horas (erra mais quanto mais longe)   lista  as tempestades de agora
// Posições das regiões e épocas: aproximadas. Forma do vento: Holland 1980, com tamanho e força de costume. Frequências, rotas e tamanho das ondas: ajuste do jogo.
// Referências de escala (docs/oceano-mundial.md): furacão Sam, 40,5 m/s e ondas acima de 14,2 m; olho de 32 a 64 km; categoria só pelo vento.
const TEMPORAL=(()=>{
 const PI=Math.PI,lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},volta=a=>Math.atan2(Math.sin(a),Math.cos(a)),RAD=PI/180;
 // região de ENVS: latitude, longitude. O lago e o rio ficam em terra: só a frente fria chega
 const ONDE=[[-25.5,-48.4],[-25.4,-48.3],[-20,-47],[-3.2,-60],[-8.8,-34.8],[-28,-42],[-31,-24],[-26.8,-47.6],[17,-66],[-35,18.5],[38.2,6],[-14,56],[20,-157],[33,139],[57,-20],[74,8],[-62,-60],[-38.5,150]];
 // categoria pelo vento máximo em 1 minuto (km/h): 119, 154, 178, 209 e 252
 const CAT=v=>{const k=v*3.6;return k<63?-1:k<119?0:k<154?1:k<178?2:k<209?3:k<252?4:5};
 // bacias: k tipo; em: regiões que podem ser o alvo; m: meses; v: km/h; vm: vento máximo (m/s); rm: raio dele (km); dias: um a cada tantos dias de jogo no modo Aventura; ru: para onde anda (rumo em graus); alem: distância com que passa da região (km)
 const BACIA=[
  {id:'frente-sul',k:'frente',n:'Frente fria',em:[0,1,2,5,7],m:0,v:[30,42],vm:[9,16],rm:[70,120],dias:3.4,ru:[35,60],alem:[0,120]},
  {id:'baixa-norte',k:'baixa',n:'Tempestade do Atlântico Norte',em:[14],m:[9,10,11,12,1,2,3,4],v:[35,55],vm:[19,31],rm:[180,320],dias:3.6,ru:[55,85],alem:[60,520]},
  {id:'baixa-artico',k:'baixa',n:'Baixa polar',em:[15],m:[10,11,12,1,2,3,4],v:[25,40],vm:[17,27],rm:[60,140],dias:5,ru:[60,130],alem:[60,380]},
  {id:'baixa-austral',k:'baixa',n:'Tempestade austral',em:[16,9,17,6],m:0,v:[40,60],vm:[19,32],rm:[180,340],dias:3.6,ru:[95,125],alem:[80,620]},
  {id:'mistral',k:'baixa',n:'Vendaval do Mediterrâneo',em:[10],m:[10,11,12,1,2,3,4],v:[22,36],vm:[15,24],rm:[90,180],dias:4.6,ru:[90,130],alem:[60,260]},
  {id:'furacao-atlantico',k:'ciclone',n:'Furacão',em:[8],m:[6,7,8,9,10,11],v:[17,26],vm:[33,72],rm:[24,48],dias:9,ru:[280,300],curva:.55,alem:[260,560]},
  {id:'tufao',k:'ciclone',n:'Tufão',em:[13],m:[6,7,8,9,10,11],v:[18,30],vm:[33,72],rm:[26,55],dias:9,ru:[325,350],curva:.6,alem:[260,560]},
  {id:'ciclone-indico',k:'ciclone',n:'Ciclone',em:[11],m:[11,12,1,2,3,4],v:[14,22],vm:[33,68],rm:[24,48],dias:11,ru:[245,265],curva:-.5,alem:[260,560]},
  {id:'ciclone-australia',k:'ciclone',n:'Ciclone',em:[17],m:[12,1,2,3,4],v:[16,26],vm:[28,48],rm:[30,60],dias:14,ru:[150,170],curva:-.2,alem:[320,700]},
  {id:'furacao-pacifico',k:'ciclone',n:'Furacão',em:[12],m:[7,8,9,10],v:[18,26],vm:[33,60],rm:[24,42],dias:15,ru:[275,290],curva:.2,alem:[300,640]}];
 const POR=Object.fromEntries(BACIA.map(b=>[b.id,b]));

 let e=null,cel=[],h0=0,modo=1,aqui=0;const novo=s=>({r:s|0,l:[],prox:{},n:0});
 const sorte=()=>{e.r=(e.r+0x6D2B79F5)|0;let t=Math.imul(e.r^e.r>>>15,1|e.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},entre=(a,b)=>a+(b-a)*sorte();
 // estraga nada: o que vier torto do save é jogado fora
 const boa=t=>t&&POR[t.b]&&['la','lo','ru','v','vm','rm','tc','d'].every(k=>isFinite(t[k]));
 function inicia(salvo,semente,h=0){e=salvo&&isFinite(salvo.r)&&Array.isArray(salvo.l)?{...novo(salvo.r),...salvo,prox:{...(salvo.prox||{})},l:salvo.l.filter(boa).map(t=>({...t}))}:novo((semente||1)*7919);h0=h;cel=[];return e}
 const salva=()=>e?{r:e.r,n:e.n,prox:{...e.prox},l:e.l.map(t=>({...t}))}:null;
 const mes=h=>(7+Math.floor(h/24/5))%12+1;

 // ---------- Rota ----------
 // Passa a "alem" km da região alvo na hora tc, a v km/h. curva: graus que o rumo muda por 100 km (os ciclones viram para longe do equador)
 // la, lo: a região alvo. d: distância da passagem, com sinal (para que lado). vida: horas antes e depois de tc
 function rota(t,h){const s=(h-t.tc)*t.v,c=t.cu*RAD/100,r=t.ru*RAD;let x,y;// arco: a integral de um rumo que muda por igual
  if(Math.abs(c)<1e-6){x=Math.sin(r)*s;y=Math.cos(r)*s}else{x=(-Math.cos(r+c*s)+Math.cos(r))/c;y=(Math.sin(r+c*s)-Math.sin(r))/c}
  x+=Math.cos(r)*t.d;y-=Math.sin(r)*t.d;const la=t.la+y/111.2,q=Math.max(.2,Math.cos(lim((la+t.la)/2,-85,85)*RAD));return[la,t.lo+x/(111.2*q),r+c*s]}
 // força de 0 a 1: nasce fraca, cresce, e murcha no fim
 const vida=(t,h)=>sv(t.tc-t.a,t.tc-t.a*.45,h)*(1-sv(t.tc+t.p*.4,t.tc+t.p,h));
 // quem olha pode estar fora do ponto da região: k são quilômetros a leste e ao norte dele (boletim.js)
 const km=(p,k)=>k?[p[0]-k[0],p[1]-k[1]]:p;let desl=null;
 // km a leste e a norte, da região até a tempestade
 const ate=(la,lo,p)=>{const y=(p[0]-la)*111.2,dl=((p[1]-lo+540)%360+360)%360-180;return[dl*111.2*Math.cos((p[0]+la)/2*RAD),y]};

 // ---------- Nascimento ----------
 // uma agenda por bacia. Na Aventura vêm mais vezes e mais perto de onde a pessoa está; na Expedição, só o ritmo da estação
 function nasce(b,h,q={}){const alvo=q.em!==undefined?q.em:b.em.includes(aqui)&&(modo!=0||sorte()<.5)?aqui:b.em[Math.floor(sorte()*b.em.length)],[la,lo]=ONDE[alvo],v=entre(...b.v),cu=b.curva||0,ci=b.k=='ciclone',d=q.d!==undefined?q.d:entre(...b.alem)*(sorte()<.5?-1:1);
  const falta=q.falta!==undefined?q.falta:b.k=='frente'?entre(20,34):ci?entre(46,80):entre(26,48),t={i:++e.n,b:b.id,la,lo,em:alvo,ru:entre(...b.ru),cu:cu*entre(.7,1.3),v,vm:q.vm||entre(...b.vm)*(ci?Math.pow(sorte(),.25)*.25+.75:1),rm:q.rm||entre(...b.rm),d,tc:h+falta,a:falta+entre(6,24),p:q.p||(b.k=='frente'?entre(26,40):entre(48,90)),er:entre(-1,1),e2:entre(-1,1)};if(q.id)t.x=q.id;e.l.push(t);return t}
 function agenda(h){const ritmo=[2.1,1,1][modo];for(const b of BACIA){const na=!b.m||b.m.includes(mes(h));let p=e.prox[b.id];if(p===undefined)p=e.prox[b.id]=h+b.dias*24*ritmo*entre(.12,.9);if(h<p)continue;if(!na){e.prox[b.id]=h+entre(10,60);continue}
   e.prox[b.id]=h+b.dias*24*ritmo*entre(.65,1.4);if(!e.l.some(t=>t.b==b.id&&!t.x))nasce(b,h)}}
 function passo(h){if(!e)return;h0=h;agenda(h);if(e.l.length)e.l=e.l.filter(t=>h<t.tc+t.p)}

 // ---------- O que uma tempestade faz num lugar ----------
 // No ciclone, cen é o rumo até o centro e seg o rumo de onde vem a segunda parede; ao e lat, em raios do vento máximo: quanto o centro já passou (negativo: ainda vem) e a que distância ele passa
 // Vento de Holland: sobe até o raio do vento máximo e cai devagar para fora. No olho, quase nada
 // OLHO: quanto o vento despenca da parede para dentro. Com 0,6 ele caía devagar e a calma durava 50 s; assim passa de 80 s sem mexer no relógio. Ajuste do jogo
 const OLHO=2.5;
 const perfil=(r,rm,B)=>{const x=Math.pow(rm/Math.max(r,1),B);return Math.sqrt(x*Math.exp(1-x))};
 // onda junto da tempestade e longe dela: Sam tinha 40,5 m/s e ondas acima de 14,2 m, aqui 40 m/s dão 10 m de altura significativa. ajuste do jogo
 const onda=(t,r)=>t.k2=='baixa'?.28*t.vm*Math.pow(420/(420+r),.8):.25*t.vm*Math.pow(130/(130+r),.72);
 const r0={vx:0,vz:0,vm:0,k:0,V:0,D:0,R:0,N:0,T:0,F:0,P:0,I:0,raj:0,h:0,t:12,d:0,fase:'',quem:null,dist:1e9,cen:0,seg:0,ao:0,lat:0,cort:null,ban:null};
 function sopro(i,h,o={}){const q={...r0},[la,lo]=ONDE[i],nor=la<0?-1:1,dentro=i==2||i==3;let qual=0;
  for(const t of e?e.l:[]){const b=POR[t.b],f=vida(t,h);if(f<.02)continue;t.k2=b.k;const er=o.er?o.er*(t.er+t.e2*.4):0,p=rota(t,h+er),[x,y]=km(ate(la,lo,p),o.km),r=Math.hypot(x,y),vm=t.vm*f;
   if(b.k=='frente'){// uma linha comprida: conta a distância até ela, de frente. Antes esquenta e venta de norte; depois vira para o sul, esfria e a ondulação chega
    const s=x*Math.sin(p[2])+y*Math.cos(p[2]),lado=Math.abs(-x*Math.cos(p[2])+y*Math.sin(p[2])),L=(1-sv(900,1500,lado))*f;if(L<.02||s<-700||s>900)continue;
    // s negativo: ainda vem vindo
    const pre=sv(-420,-60,s)*(1-sv(-30,10,s)),em=sv(-55,5,s)*(1-sv(t.rm*.8,t.rm*2.1,s)),pos=sv(-10,40,s)*(1-sv(260,760,s)),k=L*Math.max(pre*.6,em,pos*.85),sp=vm*Math.max(pre*.55,em,pos*.8),de=pre>Math.max(em,pos)*.9?p[2]+nor*.35:p[2]+PI+nor*.45;// antes, o vento vem de onde a frente vai; depois, de onde ela vem
    junta(q,de,sp*L,k);q.R=Math.max(q.R,.72*em*L);q.N=Math.max(q.N,L*Math.max(pre*.45,em,pos*.5));q.T=Math.max(q.T,.45*L*sv(-50,-5,s)*(1-sv(10,60,s)));q.P=Math.min(q.P,-.9*L*Math.max(pre,em));q.I=Math.max(q.I,.7*L*Math.max(em,pre*.5));q.raj=Math.max(q.raj,.45*em*L);
    if(s<8&&s>-90)q.cort={dir:volta(p[2]+PI),m:Math.max(20,-s*9),f:.8*L*sv(-90,-70,s)*(1-sv(-6,8,s))};
    pinta(q,p[2]+PI,.1+.42*sv(-420,-20,s),L*sv(-560,-240,s)*(1-sv(-4,16,s)));
    if(!dentro){const H=.13*vm*L*pos*1.4;if(H>q.h){q.h=H;q.t=9.5+vm*.16;q.d=p[2]+PI}}
    if(k>qual){qual=k;q.fase=pre>em&&pre>pos?'antes':em>.35?'em cima':'depois';q.quem=t;q.dist=r}continue}
   const ci=b.k=='ciclone',rm=t.rm,B=ci?1.45:.95,w=vm*perfil(r,rm,B)*(1-sv(rm*(ci?8:4),rm*(ci?19:9),r))*(ci&&r<rm?Math.pow(r/rm,OLHO):1),a=Math.atan2(x,y);// a: rumo até o centro
   // gira contra o relógio no norte e a favor no sul, entrando um pouco para o centro. Quem olha para o centro sente o vento vir da esquerda, no norte
   const k=lim(w/9,0,1);junta(q,a-nor*(PI/2+(ci?.35:.5)),w,k);
   if(!dentro){// faixas de chuva em espiral, a parede e o olho
    const u=r/rm,esp=.5+.5*Math.sin((nor*a*2+Math.log(Math.max(u,.3))*7.5)+h*.35),fora=1-sv(ci?9:3.2,ci?15:5.5,u),R=ci?Math.max(sv(.62,.92,u)*(1-sv(1.5,2.3,u)),sv(1.5,2.4,u)*fora*Math.pow(esp,1.6)*.85):sv(.1,.4,u)*fora*(.3+.5*esp)*(nor*Math.sin(a-p[2])>-.4?1:.45),olho=ci?1-sv(.5,.8,u):0;
    q.R=Math.max(q.R,R*f);q.N=Math.max(q.N,f*(1-olho*.85)*(1-sv(ci?11:4,ci?20:7,u)));q.P=Math.min(q.P,-f*Math.exp(-u/(ci?5:2.2))*(ci?1.6:1.2));q.T=Math.max(q.T,ci?.5*f*R*sv(1.5,3,u):.25*f*R);q.I=Math.max(q.I,R*f*.6);q.raj=Math.max(q.raj,R*f*.6);
    if(ci&&u<1.3){// de dentro, a parede dá a volta inteira e é mais alta do lado que está mais perto. Ela só some quando já está em cima
     const m=Math.min(.46,u*.75);q.ban={x:-Math.sin(a)*m,z:-Math.cos(a)*m,alt:.44+.2*sv(.45,.85,u),f:f*(1-sv(.95,1.3,u))}}
    if(!ci||u>.95)pinta(q,a,.07+.4*(1-sv(1.5,ci?12:4,u)),f*(1-sv(ci?13:3.4,ci?24:6.5,u))*sv(.8,1.4,u));
    if(k>qual||r<q.dist&&ci){qual=Math.max(k,qual);q.fase=ci?(olho>.5?'olho':u<1.6?'parede':u<9?'faixa':'longe'):u<1.4?'em cima':u<4?'perto':'longe';q.quem=t;q.dist=r;q.cen=a;q.seg=volta(p[2]+PI);q.ao=(x*Math.sin(p[2])+y*Math.cos(p[2]))/rm;q.lat=Math.abs(x*Math.cos(p[2])-y*Math.sin(p[2]))/rm}
    // a ondulação que chega agora saiu de lá faz tempo: anda metade da velocidade da crista. Duas voltas acham a hora da partida
    let te=h,T=12,rr=r,aa=a,ff=f;for(let n=0;n<3;n++){const p2=rota(t,te+er),[x2,y2]=km(ate(la,lo,p2),o.km);rr=Math.hypot(x2,y2);aa=Math.atan2(x2,y2);ff=vida(t,te);T=lim(4.1*Math.sqrt(.25*t.vm*Math.max(ff,.2)),9,17.5);te=h-rr/(1.5613*T/2*3.6)}
    const H=onda({...t,vm:t.vm*ff},rr);if(H>q.h){q.h=H;q.t=T;q.d=aa}}}
  q.V=Math.min(Math.hypot(q.vx,q.vz),q.vm*1.1);if(q.V>.01)q.D=Math.atan2(q.vx,q.vz);q.h*=sv(.05,.5,q.h);return q}
 // soma ventos como flechas. de: de onde vem; k: quanto ele manda no vento de costume do lugar
 function junta(q,de,v,k){q.vx+=Math.sin(de)*v;q.vz+=Math.cos(de)*v;q.vm=Math.max(q.vm,v);q.k=Math.max(q.k,lim(k,0,1))}
 // a nuvem que se vê de longe: fica a mais forte
 function pinta(q,dir,alt,f){if(f>.02&&(!q.ban||f>q.ban.f))q.ban={x:Math.sin(dir),z:Math.cos(dir),alt,f}}
 const campo=(i,h=h0)=>sopro(i,h);
 // o boletim erra: a hora prevista escorrega até umas 5 horas a cada dia de antecedência
 const previsao=(i,dh)=>sopro(i,h0+dh,{er:dh/24*5});

 // ---------- Pancadas pequenas, em metros ----------
 // {k, x, z, vx, vz (m/s), r (m), V, de (rumo de onde sopra), R, T, F, N, dura, entra}. Ficam no mapa local: dá para ver chegando, desviar e se abrigar
 function celula(o){const c={k:'chuva',t:0,r:120,V:0,R:0,T:0,F:0,N:.8,dura:200,entra:8,sai:20,...o};cel.push(c);return c}
 function anda(dt){for(const c of cel){c.t+=dt;c.x+=c.vx*dt;c.z+=c.vz*dt}if(cel.some(c=>c.t>c.dura))cel=cel.filter(c=>c.t<=c.dura)}
 const c0={V:0,D:0,R:0,T:0,F:0,N:0,k:0,cort:null,ban:null};
 function perto(x,z){const q={...c0};if(!cel.length)return q;let vx=0,vz=0,best=1e9;for(const c of cel){const dx=c.x-x,dz=c.z-z,d=Math.hypot(dx,dz),f=sv(0,c.entra,c.t)*(1-sv(c.dura-c.sai,c.dura,c.t)),k=f*(1-sv(c.r*.72,c.r*1.12,d)),kv=f*(1-sv(c.r*.9,c.r*1.5,d));vx+=Math.sin(c.de)*c.V*kv;vz+=Math.cos(c.de)*c.V*kv;q.k=Math.max(q.k,kv);q.R=Math.max(q.R,c.R*k);q.T=Math.max(q.T,c.T*f*(1-sv(c.r*1.2,c.r*4,d)));q.F=Math.max(q.F,c.F*k);q.N=Math.max(q.N,c.N*f*(1-sv(c.r,c.r*3.2,d)));
   const m=d-c.r*.85;if(c.R>.1&&f>.05&&m<900&&m<best){best=m;if(m>-c.r*.3)q.ban={x:dx/(d||1),z:dz/(d||1),alt:Math.min(.6,(c.alto||150)/Math.max(d,150)*.8),f:Math.min(1,c.N*1.2)*f*(1-k)};q.cort={dir:Math.atan2(dx,dz),m:Math.max(20,m),f:Math.min(1,c.R*1.2)*f*(m>0?1:1-k)}}}q.V=Math.hypot(vx,vz);if(q.V>.01)q.D=Math.atan2(vx,vz);return q}

 // ---------- No tempo do jogo ----------
 // Solta no mundo, uma hora de tempestade dura 14 s e a calma do olho passaria em 20 e poucos. Com a pessoa lá dentro só a tempestade anda mais devagar, para a calma durar perto de CALMA segundos; parede e faixas ficam
 // como eram, e o relógio do mundo (gelo, covo, contratos) não muda. As sessões têm relógio próprio (boletim.js). CALMO: até onde vai a calma, em raios do vento máximo. Ajuste do jogo
 const CALMA=76,CALMO=.48;
 function demora(dh,dt){const t=agora.quem;if(!t||mudo||t.x=='sessao'||POR[t.b].k!='ciclone'||!(dh>0&&dh<.5))return;const u=agora.dist/t.rm,c=CALMO*Math.sqrt(1-Math.min(.9,(agora.lat/.56)**2));if(u<1)t.tc+=dh*(1-lim(2*c*t.rm/t.v*dt/dh/CALMA,.05,1))*(1-sv(.55,1,u))*(1-sv(.42,.55,agora.lat))}
 // Chamado pelo clima a cada passo dele. a: {N,V,D,R,F,I,T,P} que o clima ia usar. Devolve se tem tempestade grande por cima (o clima para de sortear a dele)
 let mapaXZ=()=>[0,0],hora=null;const usa=(a,dt)=>{if(hora){const h=hora();demora(h-h0,dt);passo(h)}anda(dt);const m=mudo?{...r0}:sopro(aqui,h0,{km:desl}),p=mapaXZ(),c=perto(p[0],p[1]);agora=m;local=c.ban;
  if(m.k>.01||m.N>.02){const k=m.k,vx=Math.sin(a.D)*a.V*(1-k)+Math.sin(m.D)*m.V,vz=Math.cos(a.D)*a.V*(1-k)+Math.cos(m.D)*m.V;a.V=Math.hypot(vx,vz);a.D=Math.atan2(vx,vz);a.R=Math.max(a.R*(1-k*.6),m.R);a.N=Math.max(a.N*(m.fase=='olho'?.2:1),m.N);if(m.cort)a.cort=m.cort;a.T=Math.max(a.T*(1-k*.5),m.T);a.P=Math.min(a.P,m.P);a.I=Math.max(a.I,m.I);a.F=Math.max(a.F*(1-k),m.R*.35);a.raj=m.raj}
  if(c.k>.01){const k=c.k,vx=Math.sin(a.D)*a.V*(1-k*.7)+Math.sin(c.D)*c.V,vz=Math.cos(a.D)*a.V*(1-k*.7)+Math.cos(c.D)*c.V;a.V=Math.hypot(vx,vz);a.D=Math.atan2(vx,vz)}
  a.R=Math.max(a.R,c.R);a.T=Math.max(a.T,c.T);a.F=Math.max(a.F,c.F);a.N=Math.max(a.N,c.N);if(c.cort)a.cort=c.cort;return m.k>.35};
 let agora={...r0},local=null,mudo=false;const nada={x:0,z:0,alt:.2,f:0},banco=()=>local&&(!agora.ban||local.f>agora.ban.f)?local:agora.ban||nada;
 return{ONDE,BACIA,POR,CAT,inicia,salva,passo,campo,previsao,rota,vida,nasce:(id,q)=>e&&nasce(POR[id],h0,q),olha:h=>sopro(aqui,h),tira(t){if(e)e.l=e.l.filter(x=>x!=t)},celula,perto,limpa(){cel=[]},usa,mes,ate,
  poe(o){if(o.modo!==undefined)modo=o.modo;if(o.mudo!==undefined)mudo=o.mudo;if(o.aqui!==undefined&&o.aqui!=aqui){aqui=o.aqui;cel=[];local=null;agora=e&&!mudo?sopro(aqui,h0,{km:desl}):{...r0}}if(o.km!==undefined)desl=o.km;if(o.xz)mapaXZ=o.xz;if(o.hora)hora=o.hora},get lista(){return e?e.l:[]},get celulas(){return cel},banco,get agora(){return agora},get hora(){return h0},get modo(){return modo}}})();
if(typeof module!='undefined')module.exports=TEMPORAL;
