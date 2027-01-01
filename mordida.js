// A cabeça do peixe antes de estar fisgado: o que ele acha da isca, o medo, os sinais, a mordida de cada espécie, as mordidas falsas
// e o julgamento da fisgada. Não usa tela, nem estado do jogo, nem sorte própria: recebe rnd e roda no node (node testes/mordida.js).
//
// Tudo que o jogador precisa saber está na FORMA da força (puxa, em newtons) ao longo do tempo:
//  corvina: duas batidinhas secas, pausa e uma puxada que anda para o lado.   robalo: uma pancada só, forte, sem aviso na linha.
//  miraguaia: peso que nasce do nada e vai crescendo com a isca parada.       siri: beliscadinhas fracas, muitas, sem ritmo, andando de lado.
// Nas outras espécies quem escolhe a cena e os números é PERFIL.morde (perfis.js), pelo estilo e pela boca:
//  succao: um tup leve, linha mole e o peso que volta firme.      corrida: a linha vai embora de uma vez, cada vez mais depressa.
//  tranco: dois ou três puxões brutos, sem ritmo.                 tremida: a ponta treme miúdo e rápido.
//  belisca: beliscões secos que comem a isca, com uma chance curta no fim.   abraco: a isca fica pesada e pulsa devagar.
//  galho: peso que chega de uma vez com a isca andando e fica igual, sem vida. onda: puxadinha fraca, sempre no mesmo compasso.
//
//  vem: engole e nada para o barco. A linha amolece, a boia anda sozinha, e o peso só aparece depois que a mão recolhe a sobra.
// Mais duas coisas mudam a resposta certa. Isca de metal tomada andando: a mão já está puxando, e continuar recolhendo prende. Anzol circular: tranco tira da boca,
// recolher devagar e sem parar é que prende. Nas duas o peixe entra em r.fisgou, sem ninguém dar o puxão.
// Focinhada: o peixe que veio e ainda não decidiu encosta o focinho na isca (sinal 'focinho', um toque só, bem fraco, com r.st em 'ronda' ou 'nada').
// Não é mordida nem mordida falsa: o peixe existe, tem espécie e peso, e pode morder em seguida. Puxar nessa hora assusta. Sem peixe perto ela nunca acontece.
// Isca viva (q.viva): quem treme a ponta é ela, e quem desenha é pesca.js. Daqui sai r.nervo, de 0 a 1: quanto o caçador mais perto que a comeria já chegou (4 m ou mais: 0). Sem caçador é sempre 0.
//  engole: o tremor para de repente (r.nervo cai a 0 na hora), a linha sai devagar (r.foge, m/s) enquanto ele vira e engole, e só depois pesa e corre. Puxar antes tira a isca da boca; puxar muito depois pega fundo (fundo:1 no resultado).
// Jig (q.isca 'jig'; q.pe: metros entre o metal e o pé da linha, debaixo da ponta da vara): metal pesado que sobe e desce em pé. Vale só para quem come peixe, está a menos de 2,5 m da altura dele e quase embaixo do barco. Nada de siri, beliscão nem onda.
//  queda: 7 em cada 10. O metal para antes da hora e a linha fica bamba (r.queda 1, sinal 'queda'); quem levanta em seguida prende bem.   sobe: um tranco na subida (sinal 'sobe').
//  Levantar sem peixe é só o toque: não assusta. Quem levanta no mesmo compasso, sem perceber a batida, prende só na beirada; e o mesmo compasso por muito tempo cansa o peixe.
// r.segue é o peixe que acompanha a isca sem tocar: quem desenha põe a sombra atrás dela. Na linha não chega nada. Mudar o ritmo é o que mais o decide.
//
// Uso: const M=MORDIDA(rnd); M.povoa([{sp,kg,env,fuga,y}]); M.caiu({forca,prof,junto}); a cada passo r=M.passo(1/120,q); ao puxar a vara, M.fisga(forca).
const MORDIDA=(()=>{
 const lim=(x,a,b)=>x>a?x<b?x:b:a,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};   // número quebrado (NaN) vira o mínimo
 const faixa=(a,b,c,d,x)=>sv(a,b,x)*(1-sv(c,d,x)),PI2=Math.PI*2;                                  // sobe de a até b, desce de c até d

 // ---------- Espécies ----------
 // Ajuste do jogo, não medida de verdade.
 // mov: quanto gosta de cada movimento. isca: quanto gosta de cada isca (BAITS em dados.js; o que falta vale .2).
 // lugar: quanto cada lugar soma, em cima de casa. escuro: quanto a luz atrapalha. grande: peso em kg de um peixe velho e esperto.
 // linha e ouvido: quanto a linha grossa e o barulho assustam. repara e pega: chance por segundo de notar a isca e, já de cara com ela, de morder.
 // janela: segundos bons para fisgar depois que ele leva a isca (na miraguaia, o fim conta de quando o peso ficou cheio). boca: força ideal da fisgada (mínimo e máximo); acima de rasga, arranca.
 const ESP={
  corvina:{fundo:1,mov:{parada:.86,toques:.22,arrasto:1,lento:.12},isca:{camarao:1,minhoca:.94,lula:.5,sardinha:.4,viva:.4,jig:.29,massa:.3,lume:.25,colher:.12,ouro:1},
   casa:.8,lugar:{canal:.3,pedra:.25,mangue:.15},escuro:.05,grande:4.5,linha:.6,ouvido:.8,repara:.036,pega:.2,janela:[.08,1.1],boca:[.45,.95],rasga:1.25},
  robalo:{fundo:0,mov:{parada:.3,toques:1,arrasto:.3,lento:.92},isca:{camarao:1,sardinha:1,viva:1,colher:.92,jig:.83,lula:.4,minhoca:.35,lume:.4,massa:.08,ouro:1},
   casa:.55,lugar:{mangue:.5,pedra:.4,canal:.1},escuro:.12,grande:14,linha:.75,ouvido:1,repara:.036,pega:.2,janela:[.03,.5],boca:[.6,1.15],rasga:1.5},
  miraguaia:{fundo:1,mov:{parada:1,toques:.1,arrasto:.14,lento:.05},isca:{camarao:1,lula:1,sardinha:.5,viva:.5,jig:.36,minhoca:.35,lume:.35,massa:.1,colher:.06,ouro:1},
   casa:.6,lugar:{canal:.45,pedra:.25,mangue:.1},escuro:.38,grande:45,linha:.75,ouvido:.9,repara:.053,pega:.28,janela:[0,1.8],boca:[.85,1.5],rasga:1.85}};
 const perfil=(id,env)=>ESP[id]||(typeof PERFIL!='undefined'&&PERFIL.morde(id,env))||null,SECO={robalo:1,corrida:1};   // SECO: não avisa nada na linha antes de levar
 const METAL={colher:1,jig:1};                                                                              // isca artificial: só engana andando
 // Números da focinhada, ajuste do jogo. d: até que distância (m) o peixe que veio pode ir cheirar; k: chance por segundo; n: vezes por peixe em cada arremesso; gap: segundos entre duas (mais juntas pareceriam a batidinha da corvina);
 // f: força (N), bem abaixo da batida da corvina (1,5 a 3); t: duração (s); fome: quanto fica mais curioso; vai: chance de desistir (com estes dois a espera média é a mesma de antes de existir focinhada). sem: o jig tem a queda e a isca viva tem o nervoso
 const FOCINHO={d:1.5,k:.5,n:2,gap:1.5,f:[.3,.9],t:[.06,.1],fome:.2,vai:.03,sem:{jig:1,viva:1}};
 // Isca viva, ajuste do jogo. vezes: o caçador pesa no mínimo isto em relação a ela; gosto: e gosta de sardinha no mínimo isto; d: a quantos metros dele ela fica nervosa; nota: o quanto ela nadando vale como movimento;
 // chama: de quem passa por perto (visita, pesca.js), quantos vêm por causa dela. caro: mas peixe que vale mais que isto em relação ao peixe médio dali continua raro também para ela, na mesma proporção (nasce.raro); sem isto um xaréu de alto preço vinha atrás de cada peixinho da baía, e a isca viva rendia o dobro de qualquer outra. vem, pega e chega: quanto ele demora mais para reparar, para decidir e para encostar (bicho vivo foge dele, e ele estuda). Cansada, a isca chama menos. engole: segundos do miúdo e do grande (gr, em kg); fundo: segundos depois disso até engolir fundo; larga: e até desistir
 const VIVA={vezes:10,gosto:.5,d:4,nota:.85,vem:.6,pega:.4,chega:.4,chama:.6,caro:1.5,engole:[1.5,4],gr:30,fundo:4,larga:7,cedo:.3,perde:.35};
 // Jig, ajuste do jogo. alto: metros de água, para cima e para baixo do peixe, em que ele repara no metal; pe: a que distância (m) do pé da linha ainda vale; vem: chance por segundo de reparar; anda: m/s com que chega; pega: chance por segundo de atacar, de perto;
 // cai: das batidas, quantas vêm na queda; bom e meio: segundos depois da batida em que levantar prende bem, e prende mais ou menos; fecha: quando ele cospe; solto: quanto o compasso alarga para quem varia o intervalo; igual: toques no mesmo compasso até cansar; raso: com menos água (m) que isto rende bem menos
 const JIG={alto:2.5,pe:4,vem:.05,anda:1.1,pega:.18,cai:.7,bom:.9,meio:2,fecha:[2.2,3],igual:12,solto:1.35,raso:4};
 const COME={viva:0,minhoca:1,massa:1,camarao:1.1,sardinha:.9,lula:.8,lume:.3,ouro:0,colher:0,jig:0};               // o quanto o siri gosta; colher é de metal, ninguém come

 // jig. yj: a altura em que o peixe anda, de 0 (em cima) a 1 (pesca.js); sem ela vale a de costume da espécie
 const altura=f=>f.yj!=null?f.yj:f.y!=null?f.y:f.e.fundo?.93:f.e.fx?(f.e.fx[0]+f.e.fx[1])/2:.5;

 function nasce(rnd){
  const en=(a,b)=>a+(b-a)*rnd(),mais=()=>rnd()<.5?-1:1;
  const r={st:'nada',puxa:0,lado:0,sinal:null,peso:0,falso:null,roubou:false,vem:0,segue:null,fisgou:null,nervo:0,foge:0,queda:0};
  const N={parada:0,toques:0,arrasto:0,lento:0,rapido:0,chao:0,troca:0};                                     // notas de 0 a 1 do que a isca anda fazendo
  let P=[],isca=1,cena=null,tarde=0,ult=null,calma=0,pressao=0,acc=0,prox=5,fila=[],ronda=0,resto=0,fase=0,rouba=0,dentro=false,fo=null,descansa=0,nv=0,arma=null;const J={};
  let animo=en(-1.1,1.1),my=0,mh=0,mv=0,mr=0,v1=0,v2=0,muda=0,quieta=0,ritmo=0,sobe=0,sobeT=0,sobeV=0,desde=9;     // animo: fome do lugar; o resto é o medidor do movimento

  // ---------- Sinais ----------
  // Cada passo entrega no máximo um. O próximo acaso é sorteado a cada sinal e nunca passa de 11 s: a espera não fica vazia. A focinhada não adia a bolha de quem está em outra altura
  const emite=(k,d,a,f,kg)=>{const s={k,d:lim(d,.1,30),a,f:lim(f,0,1)};if(kg)s.kg=kg;if(r.sinal||!dentro){if(fila.length<4)fila.push(s)}else r.sinal=s;if(k!='focinho')prox=ronda>.35?en(1.8,7.5):en(3,11)};
  // sinal pequeno: muitas vezes é um peixe de verdade, mostrado onde ele está; outras não é nada
  // isca passando longe da altura de quem a comeria: quase sempre é esse peixe que se mostra, embaixo (bolha) ou em cima (aro)
  function acaso(q){const fora=P.filter(f=>f.fora&&f.d<6),L=fora.length&&rnd()<.75?fora:P,f=L.length&&rnd()<(L==fora?.9:.62)?L[Math.floor(rnd()*L.length)%L.length]:null,u=rnd();let d=en(1.5,9),a=rnd()*PI2,k;
   if(f){d=f.d;a=f.a;const raso=(f.e.fundo?q.fundo:q.prof)<3&&q.luz>.25;k=d<.9&&u<.5?'roca':f.e.fundo?(raso&&u<.3?'sombra':u<.82?'bolha':'anel'):u<.45&&raso?'sombra':u<.85?'anel':'bolha'}
   else k=u<.45?'bolha':u<.75?'anel':u<.87&&q.luz>.25?'sombra':'roca';
   if(k=='roca'){d=en(.1,.4);if(!cena)resto=en(.12,.3)}                                                 // esbarrou na linha: a ponta mal se mexe
   emite(k,d,a,f?lim(.35+.3*f.kg/f.e.grande+.2*rnd(),0,1):en(.15,.55))}

  // ---------- O movimento da isca ----------
  function mede(h,q){const k=1-Math.exp(-h/1.2),vy=q.vy,vh=q.vh,cima=vy>0?vy:vy*-.4;                   // afundar sozinha é normal: assusta menos
   {const v=vh+(vy>0?vy:0);v1+=(v-v1)*(1-Math.exp(-h/.22));v2+=(v-v2)*(1-Math.exp(-h/1.8));muda+=(sv(.05,.24,Math.abs(v1-v2))-muda)*(1-Math.exp(-h/.35))}   // quebra de ritmo: parou, acelerou. Afundar sozinha não conta
   my+=(vy-my)*k;mh+=(vh-mh)*k;mv+=(Math.abs(vy)+vh-mv)*k;mr+=(Math.sqrt(vh*vh+cima*cima)-mr)*(1-Math.exp(-h/.7));
   // toque: subida curta e ligeira que depois cai. Balanço de onda sobe devagar demais e não conta
   ritmo*=1-h/4.5;desde+=h;
   if(vy>.12){sobeT+=h;sobe+=vy*h;sobeV=Math.max(sobeV,vy)}
   else if(vy<.03&&sobeT){const b=sv(.05,.14,sobe)*(1-sv(.8,1.5,sobe))*sv(.2,.42,sobeV)*(1-sv(.7,1.3,sobeT))*(.25+.75*sv(.3,.9,desde));ritmo+=(1-ritmo)*.55*b;if(b>.1)desde=0;sobe=sobeT=sobeV=0}}
  // as notas saem do medidor 20 vezes por segundo e andam devagar: nenhuma pula de um valor para outro
  function nota(h,q){const anda=Math.sqrt(mh*mh+(my>0?my*my:0)),vai=Math.sqrt(mh*mh+my*my)+.25*mv,s=1-Math.exp(-h/.6),tq=sv(.08,.55,ritmo),chao=1-sv(.25,.9,q.fundo-q.prof);
   N.chao+=(chao-N.chao)*s;N.troca+=(muda-N.troca)*(1-Math.exp(-h/(muda>N.troca?.5:3)));N.toques+=(tq-N.toques)*s;N.rapido+=(sv(.85,1.6,mr)-N.rapido)*s;
   N.parada+=((1-sv(.06,.24,vai))*(1-.85*tq)-N.parada)*s;
   N.arrasto+=(chao*faixa(.03,.1,.42,.85,mh)*(1-.5*tq)-N.arrasto)*s;
   N.lento+=((1-.85*chao)*faixa(.1,.22,.6,1.05,anda)*(1-.6*tq)-N.lento)*s;
   quieta=lim(quieta+(N.parada>.5?h*(N.parada*2-1):-h*4*(1-N.parada)),0,40)}

  // ---------- A cabeça de cada peixe ----------
  // gosto e medo são contínuos. O gosto menos o medo aproxima ou afasta o peixe, e de perto decide se ele morde.
  function serve(e,q,fy,vai){const m=e.mov;
   const mov=q.viva?VIVA.nota:Math.max(m.parada*N.parada*(e.fundo&&e.escuro>.3?.25+.75*sv(1,7,quieta):1),m.toques*N.toques,m.arrasto*N.arrasto,m.lento*N.lento,(m.rapido||0)*N.rapido,(e.fundo?0:.95)*Math.min(1,N.troca*1.6));
   const agua=naAltura(e,q,fy,vai);
   const l=q.lugar,lug=lim(e.casa+e.lugar.mangue*l.mangue+e.lugar.pedra*l.pedra+e.lugar.canal*l.canal,0,1.05);
   return(e.auto?.28+.72*mov:.06+.94*mov)*agua*lug*(1-e.escuro*q.luz)*(.8+.2*faixa(.02,.35,.8,1.4,q.mare))*(.35+.65*isca)}
  // a isca está na altura em que ele anda? De .25 a 1
  const naAltura=(e,q,fy,vai=0)=>{const y=q.prof/Math.max(q.fundo,.3)-vai;return fy!=null&&e.auto?.25+.75*faixa(fy-.24,fy-.1,fy+.1,fy+.24,y):e.fundo?1-.75*sv(.4,2.2,q.fundo-q.prof+vai*q.fundo):e.fx?.25+.75*faixa(e.fx[0]-.14,e.fx[0]+.02,e.fx[1]-.02,e.fx[1]+.16,y):.3+.7*faixa(.08,.26,.76,1,y)};
  // a isca viva só interessa a quem gosta de peixe e é bem maior que ela
  const cacador=(f,gi,q)=>gi>=VIVA.gosto&&f.kg>=q.vkg*VIVA.vezes;
  function mente(dt,q){const vis=Math.pow(q.vis,1.2)*(.45+.55*q.luz),vi=q.viva,kr=vi?VIVA.vem*(.6+.4*q.vida):1,kp=vi?VIVA.pega:1;let perto=0,quem=null,atras=null,ner=0;pressao*=1-dt/100;calma-=dt;
   animo+=-animo*dt/25+(rnd()+rnd()-1)*Math.sqrt(dt)*.5;const clima=Math.exp(.95*animo-.2);           // o lugar todo tem horas de fome e horas mortas
   for(const f of P){const e=f.e,gi=e.isca[q.isca]===undefined?.2:e.isca[q.isca],velho=lim(f.kg/e.grande,0,1.2);
    f.fome+=-f.fome*dt/8+(rnd()+rnd()-1)*Math.sqrt(dt)*.22;                                          // a fome vai e vem sozinha: ninguém adivinha a hora
    const nao=vi&&!cacador(f,gi,q),alvo=isca>.02&&!nao?lim(serve(e,q,f.y,f.vai)*(.35+.65*gi)*q.apetite*(f.jeito+f.fome),0,1.2):0;
    // a linha só assusta de perto; isca estranha, idade, já ter sido fisgado e gente insistindo assustam sempre
    const teme=e.linha*vis*(.8+.5*velho)*(1-sv(2,7,f.d))+.18*(1-gi)*(1-gi)+.21*velho*(1-(q.quieta||0))+(f.fuga?f.apr===undefined?.16:.04+.22*f.apr:0)+.3*pressao+.7*N.rapido*(1-(e.mov.rapido||0));
    // isca que ele come passando fora da altura dele: aos poucos vem ver, sem sair muito de onde gosta
    f.fora=!nao&&gi>.3&&naAltura(e,q,f.y,f.vai)<.55;if(f.fora){const y=q.prof/Math.max(q.fundo,.3),c=f.y!=null&&e.auto?f.y:e.fundo?1:e.fx?(e.fx[0]+e.fx[1])/2:.5;f.vai=lim(f.vai+Math.sign(y-c-f.vai)*dt*(e.fundo?.006:.022),e.fundo?-.12:-.5,.5)}
    f.m+=(teme-f.m)*(1-Math.exp(-dt/(teme>f.m?2.5:15)))+q.barulho*e.ouvido*.1*dt*Math.exp(-f.d/9);f.m=lim(f.m,0,1.3);
    if(nao){f.vem=0;f.seg=false;f.g+=-f.g*dt/5;f.d=lim(f.d+(f.lar-f.d)/7*dt,.25,14);f.a+=(rnd()-.5)*Math.sqrt(dt)*.4;continue}
    if(cena&&cena.f==f)continue;if(fo&&fo.f==f){if(f.seg)atras=f;continue}
    if(f.ja){f.vem=1;f.g=1;f.m=0;f.d=Math.max(.25,f.d-dt);if(vi&&isca>.02)ner=Math.max(ner,1-f.d/VIVA.d);if(!cena&&!quem&&calma<=0&&f.d<.9&&isca>.02&&rnd()<1.3*dt)quem=f;continue}      // o cardume está em cima: disputam a isca
    // repara na isca, vem ver e às vezes desiste. Tudo errado só torna raro, nunca impossível: a chance cai suave
    const quer=alvo-f.m;if(!f.vem){if(isca>.02&&rnd()<kr*e.repara*(.1+.9*Math.exp(2.7*(quer-.75)))*clima*dt)f.vem=1}else if(isca<=.02||rnd()<(.025+.22*sv(.1,-.4,quer))*dt)f.vem=0;
    f.g+=((f.vem?alvo:alvo*.35)-f.g)*(1-Math.exp(-dt/(f.vem?2:5)));const v=f.g-f.m;
    f.d=lim(f.d+(f.vem?-lim(.3+.55*v,.08,.85)*(vi&&f.d<VIVA.d?VIVA.chega:1):(f.lar-f.d)/7)*dt+(rnd()-.5)*Math.sqrt(dt)*(f.d<1?.35:.9),.25,14);f.a+=(rnd()-.5)*Math.sqrt(dt)*(f.d<2?1.2:.4);
    if(vi&&f.vem&&isca>.02)ner=Math.max(ner,1-f.d/VIVA.d);
    if(f.vem&&f.d<3)perto=Math.max(perto,1-sv(1.5,3,f.d));const anda=f.vem&&!e.fundo&&f.d<2.4&&mh>(f.seg?.05:.14);f.seg=anda;if(anda&&(!atras||f.d<atras.d))atras=f;
    if(f.m>.9&&f.d<3&&f.vem)foge(f,.5);
    if(!cena&&!quem&&!fo&&calma<=0&&f.vem&&f.d<.8&&rnd()<kp*e.pega*(.16+.84*Math.exp(1.8*(v-.7)))*(1.15-.3*velho)*(anda?.6+2.6*muda:1)*clima*dt)quem=f;
    // isca parada ou à deriva com o barco (mh até .35), na altura dele, e ele ainda sem decidir: vai lá cheirar. Isca que a manivela traz é só seguida
    else if(!cena&&!quem&&!fo&&calma<=0&&descansa<=0&&isca>.02&&f.vem&&!f.fora&&f.d<FOCINHO.d&&f.fn<FOCINHO.n&&mh<.35&&my>-.3&&!FOCINHO.sem[q.isca]&&rnd()<FOCINHO.k*dt)cheira(f)}
   ronda=perto;nv=ner;r.segue=atras&&!quem&&!cena?atras:null;if(quem)comeca(vi?'engole':quem.kg>.25&&q.longe>7&&q.fundo-q.prof>.3&&VEM[quem.e.cena||quem.tipo]&&rnd()<.17?'vem':quem.e.cena||quem.tipo,quem);
   // mordidas falsas
   else if(!cena&&!fo&&calma<=0&&!q.limpo){const l=q.lugar,siri=isca>.02?.02*N.chao*(.25+.75*N.parada)*(COME[q.isca]===undefined?.5:COME[q.isca])*(1+.5*l.mangue):0,
    galho=.075*N.chao*sv(.04,.2,mh)*(.1+.8*l.mangue+.6*l.pedra)+.8*(q.enrosca||0),onda=.05*sv(.03,.5,q.onda),u=rnd();
    if(u<siri*dt)comeca('siri');else if(u<(siri+galho)*dt)comeca('galho');else if(u<(siri+galho+onda)*dt)comeca('onda')}}
  // ---------- Jig ----------
  // J: t segundos desde a última levantada, m e h o intervalo e a altura de costume, s o quanto o intervalo varia (fração de m), n quantas, ig quantas iguais, cai e sub quanto o metal já caiu e subiu agora, y de que altura se trabalha
  const novoJ=()=>{arma=null;Object.assign(J,{t:9,iv:0,m:0,h:0,s:.15,n:0,ig:0,cai:0,sub:0,up:0,y:0})};novoJ();
  // em água abrigada o balanço do barco sobe devagar e não conta como levantada. Com onda perto de 1 m o próprio barco trabalha o metal: com a mão parada ele rende perto da metade (medido no jogo, com cardume embaixo)
  function lev(h,q){const v=q.vy;J.t+=h;if(v>(J.up?.1:.35)){if(!J.up){J.up=1;J.sub=0;J.iv=J.t;J.t=0;if(Math.abs(q.prof-J.y)>1){J.y=q.prof;J.ig=0}}J.sub+=v*h;J.cai=0}
   else{if(J.up){J.up=0;if(J.sub>.12&&J.iv<8){const d=Math.abs(J.iv-J.m)/(J.m||1),a=Math.abs(J.sub-J.h)/(J.h||1);J.ig=J.n>1&&d<.1&&a<.1?J.ig+1:Math.max(0,J.ig-4);const k=J.n?.35:1;if(J.n)J.s+=(Math.min(.6,d)-J.s)*.3;J.m+=(J.iv-J.m)*k;J.h+=(J.sub-J.h)*k;J.n++}}if(v<-.1)J.cai-=v*h}
   if(J.t>Math.max(J.m,.6)+1)J.ig=0}
  // levantou no compasso de sempre? De 0 a 1. Quem sente a batida levanta fora dele. Mão que varia muito tem compasso mais largo: sem isto, bastava subir e descer fora de ritmo, às cegas, para prender como quem sente
  const compasso=()=>{if(J.n<3)return 0;const k=lim(JIG.solto*J.s,.1,.35);return sv(2.3*k,k,Math.abs(J.t-J.m)/J.m)};
  // o metal à altura do peixe e quase embaixo do barco
  function menteJ(dt,q){pressao*=1-dt/100;calma-=dt;animo+=-animo*dt/25+(rnd()+rnd()-1)*Math.sqrt(dt)*.5;const clima=Math.exp(.4*animo),raso=sv(.5,2*JIG.raso,q.fundo)*.5+.5*sv(.5,JIG.raso*1.05,q.fundo),vivo=.06+.94*Math.max(N.toques,.8*sv(.5,1.3,-my)),ted=J.ig>=JIG.igual?.5:1;let quem=null,perto=0;
   for(const f of P){const e=f.e,gi=e.isca.jig||0,dy=Math.abs(q.prof-altura(f)*q.fundo),ve=gi>.05&&(f.ja&&f.yj==null||dy<JIG.alto&&q.pe<JIG.pe);f.seg=false;f.fora=gi>.05&&!ve;
    f.fome+=-f.fome*dt/8+(rnd()+rnd()-1)*Math.sqrt(dt)*.22;f.m+=-f.m*dt/12+q.barulho*e.ouvido*.1*dt*Math.exp(-f.d/9);f.m=lim(f.m,0,1.3);f.a+=(rnd()-.5)*Math.sqrt(dt)*(f.d<2?1:.4);if(cena&&cena.f==f)continue;
    // fora da altura dele ou longe do pé do barco ele nem vira
    if(!ve){f.vem=0;f.g+=-f.g*dt/4;f.d=lim(f.d+(f.lar-f.d)/7*dt,.25,14);if(arma&&arma.f==f)arma=null;continue}
    const alvo=f.ja?1:lim(gi*(1-.45*(dy/JIG.alto)**2)*(1-.6*sv(2,JIG.pe,q.pe))*vivo*raso*ted*(1-.5*e.escuro*q.luz)*lim(.45+.55*q.apetite,.3,1.5)*(f.jeito+.5*f.fome)-.5*f.m-.2*pressao,0,1.3);
    if(f.ja)f.vem=1;else if(!f.vem){if(rnd()<JIG.vem*alvo*clima*dt)f.vem=1}else if(rnd()<(.03+.5*sv(.3,.05,alvo))*dt)f.vem=0;
    f.g+=((f.vem?alvo:alvo*.35)-f.g)*(1-Math.exp(-dt/1.5));f.d=lim(f.d+(f.vem?-JIG.anda*(.4+.6*alvo):(f.lar-f.d)/7)*dt+(rnd()-.5)*Math.sqrt(dt)*(f.d<1?.35:.9),.25,14);
    if(f.vem&&f.d<3)perto=Math.max(perto,1-sv(1.5,3,f.d));
    if(!cena&&!arma&&calma<=0&&f.vem&&f.d<.9&&rnd()<(f.ja?1.3:JIG.pega*alvo*clima)*dt)quem=f}
   ronda=perto;r.segue=null;nv=0;
   // decidiu. Falta o metal cair, ou subir, na frente dele
   if(quem)arma={f:quem,k:rnd()<JIG.cai?'queda':'sobe',x:en(.06,.3),t:0};else if(arma&&(arma.t+=dt)>7){arma.f.vem=0;arma.f.g*=.5;arma=null}
   if(!cena&&!arma&&calma<=0&&!q.limpo&&rnd()<(.075*N.chao*sv(.04,.2,mh)*(.1+.8*q.lugar.mangue+.6*q.lugar.pedra)+.8*(q.enrosca||0))*dt)comeca('galho')}
  // levantou com ele na boca. Logo depois da batida prende firme; demorou, ele já está cuspindo; no compasso, sem ter percebido, pega de raspão. atraso: o da rede, em segundos
  function prendeJ(c,F,atraso){const x=Math.max(0,c.t-atraso),q=compasso(),[a,b]=c.f.e.boca,ra=c.f.e.rasga;let p=c.k=='sobe'?.78+.17*rnd():x<=JIG.bom?1-.2*x/JIG.bom:.6-.15*sv(JIG.meio,JIG.fecha[1],x);p+=(.45+.15*rnd()-p)*q;if(F<.5*a)p=Math.min(p,.5);const f=tira(c);return diz(true,F<.5*a||q>.6?'fraca':F>b?'forte':'boa',f,lim(p,.3,1),F>b?.05+.35*lim((F-b)/(ra-b),0,1):0)}

  // ele chega em t segundos, encosta e recua. Enquanto isso ninguém morde: uma coisa de cada vez na linha
  function cheira(f){const p=(.6*Math.sqrt(lim(f.kg/f.e.grande,0,1))+.4*rnd())*miudo(f);fo={f,t:-(.2+.35*f.d),T:en(...FOCINHO.t),F:FOCINHO.f[0]+(FOCINHO.f[1]-FOCINHO.f[0])*p,l:en(-.15,.15),i:0};f.fn++}
  function encosta(h){const o=fo,f=o.f;o.t+=h;if(!o.i){if(!f.vem||!P.includes(f)){fo=null;return}f.d=lim(f.d+(.28-f.d)*h*6,.25,14)}if(o.t<0)return;
   if(!o.i){o.i=1;emite('focinho',f.d,f.a,o.F/FOCINHO.f[1],f.kg);f.fome+=FOCINHO.fome;if(rnd()<FOCINHO.vai)f.vem=0}
   if(o.t<o.T){r.puxa=Math.max(r.puxa,o.F*Math.sin(o.t/o.T*Math.PI));r.lado=o.l}else{fo=null;descansa=FOCINHO.gap;f.d=lim(f.d+en(.1,.5),.25,14)}}
  function foge(f,k){emite('foge',f.d,f.a,k);f.d=lim(f.d+en(4,8)*k,.25,14);f.m=lim(f.m+.6*k,0,1.3);f.g*=.35;f.vem=0}

  // ---------- As mordidas ----------
  // ini sorteia o que vai acontecer; anda escreve a força e devolve true quando acaba. abre: instante em que ele leva a isca de vez
  const miudo=f=>f.e.auto?lim(.34+.5*Math.pow(f.kg/3,.3),.34,1):1;                                      // peixe pequeno bate mais fraco
  const tam=(c,a,b)=>lim(a+(b-a)*(.75*Math.sqrt(lim(c.f.kg/c.f.e.grande,0,1))+.35*rnd()),a,b)*c.x;
  const batida=(c,q,n,k)=>{const y=c.t-q.t;if(y>=0&&y<q.d){r.puxa=Math.max(r.puxa,q.f*Math.sin(y/q.d*Math.PI));r.lado=q.l;if(c.i==n){c.i++;emite(k,.1,c.f.a,q.f/(k=='toque'?3:12));return true}}};
  const VEM={corrida:1,robalo:1,succao:1,tranco:1};
  const CENA={
   // toma e vem para o barco: nada na linha. A sobra (q.folga, em metros) só some se a mão recolher; aí o peso aparece e a janela abre
   vem:{ini(c){c.T=en(3.6,5.6);c.v=en(.55,.95);c.F=tam(c,5,10);c.w=0},
    anda(c,h,q){if(c.abre>1e8){r.st='belisca';r.vem=c.v*sv(0,.5,c.t);if(!c.i){c.i=1;emite('anel',.2,c.f.a,.5)}if(c.t>.55&&q.folga<.12&&q.rec>.1)c.w+=h;if(c.w>.1){c.abre=c.t;c.fecha=c.t+c.f.e.janela[1]+.3;emite('peso',.1,c.f.a,.6)}else if(c.t>c.T)c.fecha=c.t;return}
     const x=c.t-c.abre;r.st='leva';r.puxa=c.F*sv(-.02,.16,x);r.lado=c.dir*sv(0,.5,x)}},
   corvina:{ini(c){const u=rnd(),n=u<.15?1:u<.83?2:3;let t=0;c.tq=[];for(let i=0;i<n;i++){const d=en(.05,.07);c.tq.push({t,d,f:en(1.5,3)*c.x,l:en(-.2,.2)});t+=d+en(.25,.7)}
     const z=c.tq[n-1];c.abre=z.t+z.d+en(.3,.9);c.fecha=c.abre+c.f.e.janela[1];c.F=tam(c,4.1,6.5)},
    anda(c){const x=c.t-c.abre;if(x<0){r.st='belisca';for(let i=0;i<c.tq.length;i++){const q=c.tq[i],y=c.t-q.t;if(y>=0&&y<q.d){r.puxa=q.f*Math.sin(y/q.d*Math.PI);r.lado=q.l;if(c.i==i){c.i++;emite('toque',.1,c.f.a,q.f/3)}}}}
     // a puxada é firme e vai embora com a isca, para um lado só
     else{r.st='leva';r.puxa=c.F*sv(-.01,.11,x)*(1-.07*Math.sin(x*19)*sv(.1,.3,x));r.lado=c.dir*(.15+.85*sv(0,.75,x))}}},
   robalo:{ini(c){c.abre=en(.5,1.5);c.fecha=c.abre+c.f.e.janela[1];c.F=tam(c,8.2,14);c.av=en(0,c.abre-.4)},
    anda(c){const x=c.t-c.abre;if(x<0){r.st='ronda';if(!c.i&&c.t>c.av){c.i=1;emite(rnd()<.55?'sombra':'anel',en(.5,1.6),c.f.a,en(.3,.65))}}
     else{if(c.i<2){c.i=2;emite('pancada',.1,c.f.a,c.F/14)}r.st='leva';r.puxa=c.F*sv(-.012,.035,x)*(.42+.58*Math.exp(-Math.max(0,x-.035)/.2));r.lado=c.dir*(.35+.65*sv(0,.3,x))}}},
   miraguaia:{ini(c){c.T=en(2.5,4);c.abre=c.T*.5336;c.fecha=c.T+c.f.e.janela[1];c.F=tam(c,5.2,6.8);c.w=en(3,4.4)},                 // .5336: onde a subida passa de 55%
    anda(c){const p=sv(0,c.T,c.t);r.peso=p;r.st=c.t<c.abre?'belisca':'leva';r.puxa=c.F*p*(1+.035*p*Math.sin(c.t*c.w));r.lado=c.dir*.35*sv(.3,1.3,c.t/c.T);if(p>[.04,.5,.97][c.i]){c.i++;emite('peso',.1,c.f.a,p)}}},
   // peixe que engole sugando: um tup, a linha amolece e o peso volta
   succao:{ini(c){c.tq={t:0,d:en(.07,.11),f:en(1,2)*c.x,l:en(-.15,.15)};c.abre=c.tq.d+en(.35,1);c.fecha=c.abre+c.f.e.janela[1];c.F=tam(c,4,8)},
    anda(c){const x=c.t-c.abre;if(x<0){r.st='belisca';batida(c,c.tq,0,'toque')}else{if(c.i<2){c.i=2;emite('peso',.1,c.f.a,.5)}r.st='leva';r.puxa=c.F*sv(-.02,.3,x);r.lado=c.dir*(.1+.5*sv(.2,1,x))}}},
   // passa levando: nada antes, e a linha corre cada vez mais forte para um lado
   corrida:{ini(c){c.abre=en(.4,1.3);c.fecha=c.abre+c.f.e.janela[1];c.F=tam(c,6,12)},
    anda(c){const x=c.t-c.abre;if(x<0){r.st='ronda';if(!c.i){c.i=1;emite(rnd()<.6?'sombra':'anel',en(.6,2),c.f.a,en(.3,.7))}}
     else{if(c.i<2){c.i=2;emite('pancada',.1,c.f.a,c.F/16)}r.st='leva';r.puxa=c.F*sv(-.02,.14,x)*(.55+.45*sv(.1,1,x));r.lado=c.dir*(.5+.5*sv(0,.35,x))}}},
   // abocanha e sacode: trancos brutos sem ritmo, com peso entre um e outro
   tranco:{ini(c){const n=2+(rnd()<.45?1:0);let t=0;c.tq=[];for(let i=0;i<n+3;i++){const d=en(.09,.16);c.tq.push({t,d,f:tam(c,5.5,11)*en(.75,1),l:c.dir*en(.1,.6)});t+=d+en(.16,.5)}c.abre=c.tq[1].t;c.fecha=c.abre+c.f.e.janela[1];c.F=tam(c,2.4,4.4)},
    anda(c){const x=c.t-c.abre;r.st=x<0?'belisca':'leva';if(x>=0){r.puxa=c.F*sv(-.02,.1,x);r.lado=c.dir*.4}for(let i=0;i<c.tq.length;i++)batida(c,c.tq[i],i,'pancada')}},
   tremida:{ini(c){c.abre=en(.3,.8);c.fecha=c.abre+c.f.e.janela[1];c.F=tam(c,1.8,3.6);c.w=en(8,12)},
    anda(c){const x=c.t-c.abre;r.st=x<0?'belisca':'leva';const s=Math.abs(Math.sin(c.t*c.w*Math.PI));r.puxa=c.F*(x<0?.4*s:.35*sv(0,.2,x)+.65*s);r.lado=c.dir*.5*Math.sin(c.t*2.6);if(c.t>c.i*.4){c.i++;emite('toque',.1,c.f.a,.3)}}},
   // cada beliscão come um pedaço: quem demora puxa anzol limpo
   belisca:{ini(c){const n=3+Math.floor(rnd()*4);let t=0;c.tq=[];for(let i=0;i<n;i++){const d=en(.04,.07);c.tq.push({t,d,f:en(.9,2.2)*c.x,l:en(-.3,.3)});t+=d+en(.1,.5)}c.abre=t+en(.05,.35);c.fecha=c.abre+c.f.e.janela[1];c.F=tam(c,3.2,6)},
    anda(c){const x=c.t-c.abre;if(x<0){r.st='belisca';for(let i=0;i<c.tq.length;i++)if(batida(c,c.tq[i],i,'toque'))come(en(.1,.25)*c.f.e.belisca);return isca<=0}r.st='leva';r.puxa=c.F*sv(-.01,.06,x)*(.7+.3*Math.sin(x*30)*Math.exp(-x*3));r.lado=c.dir*.5*sv(0,.3,x)}},
   // lula e polvo: não bate, abraça. Pesa um pouco e pulsa
   abraco:{ini(c){c.T=en(.7,1.5);c.abre=c.T*.45;c.fecha=c.T+c.f.e.janela[1];c.F=tam(c,2.2,4.6);c.w=en(6,9)},
    anda(c){const p=sv(0,c.T,c.t);r.peso=p;r.st=c.t<c.abre?'belisca':'leva';r.puxa=c.F*p*(.72+.28*Math.sin(c.t*c.w));r.lado=c.dir*.2;if(p>[.08,.6][c.i]){c.i++;emite('peso',.1,c.f.a,p*.6)}}},
   // isca viva: abocanha de lado, e o tremor dela para de uma vez. Nada na linha por um instante; depois ela sai devagar, leve, sempre para o mesmo lado. Quando ele engole, vira e vai embora: o peso chega e a linha corre
   engole:{ini(c){const[a,b]=VIVA.engole;c.T=lim(a+(b-a)*(.85*Math.sqrt(lim(c.f.kg/VIVA.gr,0,1))+.3*rnd()),a,b);c.abre=c.T;c.fecha=c.T+VIVA.fundo+VIVA.larga;c.F=tam(c,1.6,3);c.G=tam(c,5,9)},
    anda(c){const x=c.t-c.abre;r.lado=c.dir*(.6*sv(.3,1.2,c.t)+.4*sv(0,.6,x));if(x<0){r.st='belisca';r.foge=.35*sv(.3,1,c.t);r.puxa=c.F*sv(.3,1.1,c.t)}
     else{if(!c.i){c.i=1;emite('peso',.1,c.f.a,.7)}r.st='leva';r.foge=.35+.75*sv(0,1,x);r.puxa=c.F+(c.G-c.F)*sv(0,.7,x)}}},
   // jig, na queda: ele abocanha o metal por baixo e sobe um pouco com ele. A linha para e fica bamba, sem puxão nenhum; só depois de um instante ele mastiga, leve, e cospe
   queda:{ini(c){c.abre=0;c.fecha=en(...JIG.fecha);c.w=en(2.2,3.4)},anda(c){r.st='leva';r.queda=1;r.lado=c.dir*.12*sv(.5,1.6,c.t);r.puxa=.7*c.x*sv(.9,1.5,c.t)*Math.max(0,Math.sin(c.t*c.w*Math.PI))**3;if(!c.i){c.i=1;emite('queda',.1,c.f.a,.5,c.f.kg)}}},
   // jig, na subida: um tranco contra a mão, e o peso fica
   sobe:{ini(c){c.abre=0;c.fecha=en(1,1.5);c.F=tam(c,5,11)},anda(c){r.st='leva';r.puxa=c.F*sv(-.01,.04,c.t)*(.3+.7*Math.exp(-Math.max(0,c.t-.04)/.16));r.lado=c.dir*.3*sv(0,.4,c.t);if(!c.i){c.i=1;emite('sobe',.1,c.f.a,c.F/11,c.f.kg)}}},
   siri:{ini(c){c.fim=en(3,8);c.n=0;c.d=en(.09,.24);c.F=en(.2,.6);c.l=en(-.3,.3)},
    anda(c,h){r.st='belisca';r.falso='siri';if(rnd()<.35*h)c.dir=-c.dir;c.l=lim(c.l+c.dir*h*.22,-1,1);r.lado=c.l;const y=c.t-c.n;
     if(y>=c.d){c.n=c.t+(rnd()<.3?en(.5,1.3):en(.08,.42));c.d=en(.09,.24);c.F=en(.2,.6);c.i=0}
     else if(y>=0){r.puxa=c.F*Math.sin(y/c.d*Math.PI);if(!c.i){c.i=1;emite('siri',.1,0,c.F);come(en(.012,.05))}}
     return c.t>c.fim||isca<=0}},
   galho:{ini(c){c.F=en(2.4,5.6);c.fim=en(5,16);c.s=en(.07,.16);c.l=en(-.12,.12)},                       // sem vida: chega de uma vez e fica igual
    anda(c,h){r.st='belisca';r.falso='galho';if(!c.i){c.i=1;emite('galho',.1,0,c.F/6)}r.puxa=c.F*sv(0,c.s,c.t)*(1-.12*sv(0,4,c.t));r.lado=c.l;return c.t>c.fim||rnd()<.25*mv*h}},
   onda:{ini(c){c.fim=Math.ceil(en(1.2,5));c.F=en(.85,1.15);fase=0},
    anda(c,h,q){r.st='belisca';r.falso='onda';const a=fase;fase+=h/lim(q.ondaT,1,20);const s=Math.sin((fase%1)*Math.PI);r.puxa=lim(2.6*q.onda*c.F,0,2.4)*s*s*s;if((a%1)<.5&&(fase%1)>=.5)emite('onda',.1,0,r.puxa/2.4);return fase>=c.fim}}};
  function comeca(k,f){cena={k,f:f||null,t:0,i:0,abre:1e9,fecha:1e9,dir:mais(),x:f?miudo(f):1};CENA[k].ini(cena);if(f){f.d=.25;cena.metal=METAL[Q.isca]&&(mh>.2||k=='sobe');arma=null;cena.mt=0;if(Q.anzol||Q.facil)cena.mais=.9}}
  // a mão que recolhe prende sozinha: no metal, na hora; no anzol circular, depois de um instante de força crescente e só se for devagar
  function sozinho(c,h){if(!c.f)return;if(c.k=='engole'){// pode recolher desde que o tremor parou: o anzol só vira quando ele já engoliu
     if(!Q.anzol)return;c.mt=Q.rec>.08&&Q.rec<1.8?c.mt+h:Math.max(0,c.mt-h);if(c.mt>.42&&c.t>=c.abre+.1)r.fisgou=engoliu(c,.6,'circular');return}
   if(c.t<c.abre+c.f.e.janela[0])return;const circ=Q.anzol,bom=circ?Q.rec>.08&&Q.rec<1.5||c.F>8&&c.k!='robalo':c.metal&&Q.rec>.25;c.mt=bom?c.mt+h:Math.max(0,c.mt-h);
   if(c.mt>(circ?.42:.2)){const[a,b]=c.f.e.boca,o=julga(c,a+(b-a)*.45);o.firme*=circ?(c.f.e.cena=='belisca'?.72:1):.82;o.motivo=circ?'circular':'mao';r.fisgou=o}}
  // a isca acaba: siri comeu ou peixe levou. Metal ninguém come
  function come(x){if(METAL[Q.isca]||isca<=0)return;isca-=x;if(isca<.03){isca=0;if(dentro)r.roubou=true;else rouba=1}}
  const acaba=()=>{cena=null;calma=Math.max(calma,en(2,8))};
  // passou da hora: ele sente o anzol e cospe. Quase metade das vezes leva a isca junto
  function cospe(){const f=cena.f,viva=cena.k=='engole';ult=cena;acaba();tarde=viva||/queda|sobe/.test(ult.k)?0:1;emite('cospe',.2,f.a,.6);come(viva||rnd()<.45?1:en(.15,.4));if(viva)f.ja=false;f.d=en(2,5);f.m=lim(f.m+en(.3,.6),0,1.3);f.g*=.4;f.vem=0}

  // ---------- Isca viva: a fisgada ----------
  function tira(c){const f=c.f;cena=null;tarde=0;ult=null;calma=en(3,8);r.st='nada';r.peso=0;r.puxa=resto=0;P.splice(P.indexOf(f),1);return f}
  // ele já engoliu: pega bem com qualquer puxão. Muito depois disso o anzol entrou fundo: não rasga, mas o peixe sofre mais, e solto vale menos
  function engoliu(c,F,motivo){const x=c.t-c.abre,fundo=x>VIVA.fundo?1:0,[,b]=c.f.e.boca,ra=c.f.e.rasga,f=tira(c),o=diz(true,motivo||(F>b?'forte':'boa'),f,.85+.15*sv(0,.8,x),F>b?(.08+.4*lim((F-b)/(ra-b),0,1))*(fundo?.3:.6):0);o.fundo=fundo;return o}
  // ele ainda está virando a isca na boca: metade das vezes ela sai. Ele volta uma vez, se ela não morreu no puxão
  function antes(c,F){const f=c.f;if(!Q.anzol&&rnd()<.5)return diz(true,'fraca',tira(c),VIVA.cedo,.1);
   acaba();if(f.volta||Q.vida<=VIVA.perde){f.ja=false;foge(f,.8)}else{f.volta=1;f.ja=true;f.d=en(1.2,2.4);calma=en(1.5,3)}return diz(false,Q.anzol?'circular':'cedo',f)}

  // ---------- Uso ----------
  const Q={viva:0,vkg:0,vida:0,rec:0,folga:0,longe:0,anzol:0,facil:0,prof:0,fundo:1,vy:0,vh:0,barulho:0,isca:'',pe:0,quieta:0,vis:0,mare:0,luz:0,lugar:{mangue:0,pedra:0,canal:0},onda:0,ondaT:4,apetite:1},VAZIO={};
  function passo(h,q){h=lim(h,0,.1);q=q||VAZIO;const l=q.lugar||VAZIO,o=Q.lugar;
   Q.fundo=lim(q.fundo||5,.1,2e3);Q.prof=lim(q.prof,0,Q.fundo);Q.vy=lim(+q.vy||0,-6,6);Q.vh=lim(Math.abs(q.vh),0,8);Q.barulho=lim(q.barulho,0,1);Q.rec=lim(q.rec,0,8);Q.folga=lim(q.folga,0,99);Q.longe=lim(q.longe,0,999);Q.anzol=q.anzol===1&&!METAL[q.isca]?1:0;Q.facil=q.facil?1:0;Q.isca=q.isca;Q.pe=lim(q.pe,0,99);{const v=q.viva;Q.viva=v&&v.kg>0?1:0;Q.vkg=Q.viva?+v.kg:0;Q.vida=Q.viva?lim(v.vida,0,1):0}Q.quieta=lim(q.quieta||0,0,1);Q.vis=lim(q.vis,0,1);Q.mare=lim(q.mare,0,1);Q.luz=lim(q.luz,0,1);
   o.mangue=lim(l.mangue,0,1);o.pedra=lim(l.pedra,0,1);o.canal=lim(l.canal,0,1);Q.onda=lim(q.onda,0,8);Q.ondaT=lim(q.ondaT,1,20);Q.apetite=q.apetite>=0?lim(q.apetite,0,3):1;Q.enrosca=lim(q.enrosca||0,0,1);Q.limpo=q.limpo?1:0;if(Q.limpo)isca=1;
   dentro=true;r.sinal=fila.length?fila.shift():null;r.roubou=!!rouba;rouba=0;r.st='nada';r.falso=null;r.peso=0;r.puxa=0;r.vem=0;r.foge=0;r.queda=0;r.fisgou=null;r.lado*=1-h*8;
   mede(h,Q);if(tarde>0)tarde-=h;descansa-=h;acc+=h;const jg=Q.isca=='jig';if(jg)lev(h,Q);if(acc>=.05){nota(acc,Q);if(jg)menteJ(acc,Q);else mente(acc,Q);acc=0}if(jg&&arma&&!cena&&(arma.k=='queda'?J.cai>arma.x&&Q.vy<-.1:J.up&&J.sub>.08+arma.x*.5))comeca(arma.k,arma.f);
   if(cena){cena.t+=h;const c=cena,fim=CENA[c.k].anda(c,h,Q);resto=Math.max(resto,r.puxa);if(fim)acaba();else if(c.t>=c.fecha+(c.mais&&c.abre<1e8?c.mais:0))cospe();else sozinho(c,h)}
   else if(ronda>.35)r.st='ronda';
   if(!cena){if(resto>.004){resto*=Math.exp(-h*22);r.puxa=resto}if(fo)encosta(h)}else{resto=r.puxa;fo=null}                               // a linha não perde a força de um passo para o outro
   if(Q.viva&&!(cena&&cena.k=='engole'))r.nervo+=((isca>.02?lim(nv,0,1):0)-r.nervo)*(1-Math.exp(-h/.45));else r.nervo=0;
   prox-=h;if(prox<=0)acaso(Q);dentro=false;return r}
  const diz=(ok,motivo,f,firme,rasgo)=>({ok,motivo,firme:firme||0,rasgo:rasgo||0,sp:f?f.sp:null,kg:f?f.kg:0,fuga:f?f.fuga:null});
  // folga: atraso da rede em segundos (G.folga, celular). Quem puxou na hora certa não perde o peixe por causa da rede
  function fisga(forca,folga=0){const F=lim(forca,0,1.8),c=cena;if(F<.08)return diz(false,'nada');
   if(!c||!c.f||SECO[c.k]&&c.t<c.abre){
    if(!c&&Q.isca=='jig')return diz(false,'nada');                                                     // levantar o metal sem peixe é só o toque
    if(!c&&tarde>0){const u=ult.f;if(1-tarde<=lim(folga,0,.4)&&P.includes(u))return julga(ult,F);tarde=0;susto(.25);return diz(false,'tarde',u)}
    if(c&&c.k=='siri'){acaba();come(.08);susto(.2);return diz(false,'siri')}
    if(c&&c.k=='galho'){if(rnd()<.25+.35*F)acaba();susto(.25);return diz(false,'galho')}
    pressao=lim(pressao+.08,0,1);susto(.25+.3*F);return diz(false,'nada')}
   if(c.k=='queda'||c.k=='sobe')return prendeJ(c,F,lim(folga,0,.4));
   if(c.k=='engole')return c.t<c.abre||Q.anzol&&F>.5?antes(c,F):engoliu(c,F);
   if(c.k=='vem'&&c.abre>1e8){if(Q.folga>.35){r.st='belisca';return diz(false,'folga',c.f)}c.abre=c.t-c.f.e.janela[0];c.fecha=c.t+1}   // linha frouxa: o puxão levanta a sobra e não chega no anzol
   if(c.t-c.abre<c.f.e.janela[0]){const f=c.f;acaba();come(en(.1,.35));pressao=lim(pressao+.1,0,1);                    // tirou a isca da boca
    if(rnd()<.68)foge(f,en(.7,1));else{f.d=en(.8,1.8);f.m=lim(f.m+.22,0,1.3)}return diz(false,'cedo',f)}
   if(Q.anzol&&F>.5){const f=c.f;acaba();if(rnd()<.55)foge(f,.7);else f.d=en(1,2.4);come(en(.1,.3));return diz(false,'circular',f)}   // o tranco puxa o anzol circular para fora antes de ele virar
   return julga(c,F)}
  function julga(c,F){const f=c.f,e=f.e,[a,b]=e.boca,x=lim((c.t-c.abre-e.janela[0])/(c.fecha-c.abre-e.janela[0]),0,1);cena=null;tarde=0;ult=null;calma=en(3,8);r.st='nada';r.peso=0;r.puxa=resto=0;
   if(F>e.rasga){foge(f,1);come(rnd()<.5?1:.2);return diz(false,'rasgou',f)}
   P.splice(P.indexOf(f),1);const meio=.8+.2*sv(0,.1,x)*(1-sv(.8,1,x));                                 // no começo e no fim da janela o anzol pega só na beirada
   if(F<a)return diz(true,'fraca',f,lim((.3+.6*sv(.25*a,a,F))*meio,.3,1),0);
   if(F>b)return diz(true,'forte',f,lim((1-.15*sv(b,e.rasga,F))*meio,.3,1),.08+.62*lim((F-b)/(e.rasga-b),0,1));
   return diz(true,'boa',f,lim((.9+.1*sv(a,(a+b)/2,F))*meio,.3,1),0)}
  // barulho pontual. Quem está perto e ouve bem vai embora; quem estava só beliscando larga
  function susto(x){x=lim(x,0,1);let pior=null,pk=0;for(const f of P){const k=x*f.e.ouvido*Math.exp(-f.d/8);f.m=lim(f.m+.5*k,0,1.3);f.g*=1-.4*k;if(f.d<4&&k>pk&&(!cena||cena.f!=f)){pk=k;pior=f}}
   if(cena&&cena.f&&cena.t<cena.abre&&x*cena.f.e.ouvido>.42){const f=cena.f;acaba();foge(f,.8)}else if(pior&&pk>.3)foge(pior,lim(pk*1.2,.3,1))}
  // o que estava preso no fundo largou a isca, de tanto puxar
  const larga=()=>{if(cena&&cena.k=='galho')acaba();r.falso=null;r.puxa=resto=0};
  const zera=()=>{cena=fo=null;novoJ();descansa=0;ult=null;tarde=0;calma=en(.5,2.5);fila=[];prox=en(2,7);resto=0;ronda=0;rouba=0;my=mh=mv=mr=quieta=ritmo=sobe=sobeT=sobeV=0;desde=9;for(const k in N)N[k]=0;r.st='nada';r.puxa=r.lado=r.peso=r.nervo=r.foge=r.queda=nv=0;r.sinal=r.falso=null;r.roubou=false};
  // junto: a espécie do cardume que veio atrás do último peixe. Ela disputa a isca assim que cai
  function caiu(o){const F=lim(o&&o.forca,0,1),raso=1-.4*sv(2,8,o&&o.prof);zera();isca=1;
   for(const f of P){f.d=en(1.2,8);f.a=rnd()*PI2;f.g*=.3;f.vem=0;f.fn=f.volta=0;f.ja=!!(o&&o.junto)&&f.sp===o.junto;if(f.ja)f.d=en(.8,2.4)}susto(F*.75*raso);pressao=lim(pressao+.05+.07*F,0,1)}     // isca nova em outro lugar: cada peixe está a uma distância dela
  // y: a altura (0 em cima, 1 no fundo) em que ele anda agora, se já se sabe; sem ela vale a de costume da espécie
  // peixe que já estava aqui (mesma espécie e peso) continua com o medo que tinha. Lugar todo novo não sabe de nada
  function povoa(lista){const V=P;P=(Array.isArray(lista)?lista:[]).filter(x=>x).slice(0,8).map(x=>{const e=perfil(x.sp,x.env)||ESP.corvina,tipo=ESP[x.sp]?x.sp:'corvina',kg=e.auto?lim(x.kg,.003,3e3):lim(x.kg,.05,200),i=V.findIndex(v=>v.sp===x.sp&&v.kg===kg);
    if(i>=0){const v=V.splice(i,1)[0];v.yj=x.yj;v.fuga=x.fuga===undefined?null:x.fuga;if(x.apr!==undefined)v.apr=x.apr;return v}
    return{sp:x.sp,tipo,e,kg,y:x.y,yj:x.yj,fuga:x.fuga===undefined?null:x.fuga,apr:x.apr,d:en(2,7),a:rnd()*PI2,g:0,m:0,vem:0,vai:0,fn:0,lar:en(3,8),fome:en(-.15,.15),jeito:en(.85,1.15)}});
   if(cena&&cena.f&&!P.includes(cena.f))acaba();if(ult&&!P.includes(ult.f)){ult=null;tarde=0}if(P.length&&P.every(f=>!f.v))pressao=0;for(const f of P)f.v=1}
  // a isca se perdeu sem ninguém comer: caiu do anzol no arremesso
  const perde=()=>{isca=0;nv=0};
  return{caiu,povoa,passo,fisga,susto,larga,perde,get isca(){return isca},get notas(){return N},get peixes(){return P},get certa(){return cena&&cena.f?(cena.f.e.boca[0]+cena.f.e.boca[1])/2:0}}}
 nasce.ESP=ESP;nasce.FOCINHO=FOCINHO;nasce.VIVA=VIVA;nasce.JIG=JIG;nasce.METAL=METAL;nasce.altura=altura;
 // v: o preço de tabela do peixe que a isca viva chamou; ref: o do peixe médio do lugar. A chance de ele vir mesmo
 nasce.raro=(v,ref)=>v>0&&ref>0?Math.min(1,VIVA.caro*ref/v):1;
 // o quanto a espécie gosta de uma isca, de 0 a 1
 nasce.gosta=(id,env,b)=>{const e=perfil(id,env);return e&&e.isca[b]||0};return nasce})();
if(typeof module!='undefined')module.exports=MORDIDA;
