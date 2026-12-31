// Estado do mar: o vento cria a onda aos poucos, ela demora a baixar, e uma ondulação de longe corre por conta própria.
// Só contas, sem tela. oceano.js transforma isto em espectro; primeira.js desenha.
// Fontes: crescimento com a pista, Hasselmann et al. 1973 (JONSWAP); limites de quebra, DNV-RP-C205 (3.4.6) e Thornton e Guza 1983;
// empinamento e corrente, teoria linear (coastalwiki.org, "Shallow-water wave theory"). O que é escolha nossa está marcado como "ajuste do jogo".
const MAR=(()=>{
 const g=9.81,PI2=2*Math.PI,lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},volta=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // pista média: água aberta que o vento tem para trabalhar (m). ond: quanto da ondulação de fora chega aqui. teto: maior onda de vento (m)
 const LUG={baia:[7000,.05,.75],mangue:[1400,.02,.4],lago:[2200,0,.5],rio:[900,0,.35],recife:[30000,.45,1.6],mar:[350000,1,4],abismo:[600000,1.15,4.6],
  costa:[60000,.7,2.2],caribe:[40000,.45,1.8],africa:[200000,1,3.6],medit:[120000,.15,2.2],indico:[80000,.5,2],pacifico:[250000,.9,3],japao:[150000,.7,3],australia:[150000,.8,2.8],norte:[400000,1,4.4],artico:[30000,.3,1.4],antartida:[300000,1,4.2]};
 // Pista por direção: metros de água até a margem, olhando para onde o vento nasce. Oito setores de 45°, a partir do rumo 0 do jogo e girando para a direita.
 // Ajuste do jogo, até o contorno de costa chegar. Na baía o rumo 0 fica perto do sudeste e o vento de costume vem do leste.
 const SETOR={rocio:[5000,1500,1000,6000,5000,4000,6500,9000],antonina:[2500,1800,1500,1500,1500,2000,3500,6000],laranjeiras:[4000,5000,3000,2500,3000,3500,3000,3000],mel:[14000,6000,5000,9000,8000,5000,4000,12000],
  mangue:[1000,1500,2600,1400,900,1400,2600,1500],lago:[2000,2600,2200,1500,1500,2200,2800,2400],rio:[600,1000,1800,900,600,1000,1800,1000]};
 // Quem conhece o mapa troca as duas: mapa.pista(rumo, lugar, ponto) em metros e mapa.fundo(x, z) em metros de água, com x e z a partir do barco
 const mapa={pista:null,fundo:null};
 const tabela=(a,lug,ponto)=>{const t=SETOR[ponto]||SETOR[lug=='baia'?'rocio':lug];if(!t)return(LUG[lug]||LUG.baia)[0];const u=((a/PI2*8)%8+8)%8,i=Math.floor(u),f=u-i;return t[i]*(1-f)+t[(i+1)%8]*f};
 const pista=(a,lug='baia',ponto)=>(mapa.pista||tabela)(a,lug,ponto),fundo=(x,z)=>mapa.fundo?mapa.fundo(x,z):Infinity;
 // o vento também levanta onda um pouco de lado: média em 60° para cada lado, com peso cos². Uma ponta de terra não muda a onda de uma vez
 const util=(a,lug,ponto)=>{let s=0,p=0;for(let i=-3;i<=3;i++){const q=i*.349,w=Math.cos(q)**2;s+=w*Math.max(50,pista(a+q,lug,ponto));p+=w}return s/p};

 // H0 e T0: onda que o vento criou. H, T e D: a mesma onda já com o efeito da corrente, que é a que vai para o espectro. h, t, d: ondulação de longe
 // h2, t2, d2: a ondulação de outra tempestade, que cruza a primeira (mar cruzado). gr: mar grande, em metros: quanto o teto do lugar sobe na tempestade
 // c: corrente ao longo da onda (m/s, contra é negativa). qb: quanto as cristas quebram por causa dela
 const novo=()=>({H0:.12,T0:1.8,H:.12,T:1.8,D:-.62,h:.6,t:8,d:-.3,h2:0,t2:11,d2:1,ser:1,c:0,qb:0});
 let m=novo();
 // altura e período de equilíbrio para o vento U com pista F (JONSWAP), sem passar do mar plenamente desenvolvido
 function pleno(U,F){U=Math.max(U,.3);const x=g*F/(U*U);return[Math.min(.0016*Math.sqrt(x)*U*U/g,.0214*U*U),Math.min(U/g/(3.5*Math.pow(x,-.33)),2*Math.PI*U/(.877*g))]}

 // ---------- Quebra, corrente e raso ----------
 // Maior altura significativa que cabe numa onda de número k em d metros de água. Em água funda, a onda mais alta do grupo (1,86 vez a significativa) chega a 1/7 do comprimento;
 // no raso, a altura para em 0,6 da profundidade (Hrms = 0,42 d), que é a onda alta do grupo quebrando em 0,78 d
 const cabe=(k,d)=>.0763*PI2/k*Math.tanh(1.25*k*Math.min(d,1e4));
 const corta=x=>1/Math.pow(1+x*x*x*x*x*x,1/6);
 // Corrente U ao longo da onda: o período visto de um ponto parado não muda, e a ação da onda se conserva. Contra ela, a onda encurta e sobe até quebrar.
 // Devolve altura, período visto por quem vai com a água (o que o espectro usa) e o quanto passou do limite
 function corre(H,T,U){const c0=g*T/PI2,u=Math.max(U/c0,-.22),r=.5*(1+Math.sqrt(1+4*u)),a=H/Math.sqrt(r*(r+2*u)),k=PI2/(g*T*T/PI2*r*r),L=cabe(k,1e4);return[a*corta(a/L),T*r,a/L]}
 // número de onda em d metros para o período T (Fenton e McKee 1990, erro abaixo de 2%), e quanto a altura muda desde a água funda
 const kd=(T,d)=>{const w=PI2/T,a=w*w*d/g;return a>9?a:a/Math.pow(Math.tanh(Math.pow(a,.75)),2/3)};
 const sobe=q=>q>9?1:1/Math.sqrt((1+2*q/Math.sinh(2*q))*Math.tanh(q));
 // O que d metros de água fazem com o mar de agora, comparado com a profundidade base da malha. Enche s:
 // 0 altura e 1 encurtamento (menos 1) da onda do vento, 2 quebra (0 a 1), 3 altura e 4 encurtamento (menos 1) da ondulação, 5 vaivém horizontal da ondulação sobre a altura dela
 // Cada onda tem o próprio limite: a curta quebra por ficar em pé, a longa só por falta de água; as duas juntas param em 0,6 d.
 // Conta só o que muda em relação à profundidade base, que já está no espectro. A onda curta perderia até 8% da altura antes de crescer; aqui ela só cresce (ajuste do jogo)
 function raso(d,base,s){if(!(d<900)){s[0]=s[3]=1;s[1]=s[2]=s[4]=0;s[5]=1/Math.tanh(Math.min(base,900)*PI2*PI2/(g*m.t*m.t));return s}d=Math.max(d,.03);
  const q=kd(m.T,d),Q=kd(m.T,base),p=kd(m.t,d),P=kd(m.t,base),a=Math.max(1,sobe(q)/sobe(Q)),b=sobe(p)/sobe(P),h=Math.hypot(m.h,m.h2)*m.ser,x=Math.hypot(m.H*a/cabe(q/d,d),h*b/cabe(p/d,d)),X=Math.hypot(m.H/cabe(Q/base,base),h/cabe(P/base,base)),k=corta(x)/corta(X);
  s[0]=a*k;s[1]=lim(q/d/(Q/base)-1,-.3,.9);s[2]=Math.max(0,sv(.7,1.25,x)-sv(.7,1.25,X));s[3]=b*k;s[4]=lim(p/d/(P/base)-1,-.3,2);s[5]=1/Math.tanh(p);return s}

 // A corrente do jogo é fraca, para dar para remar (0,2 m/s; a de verdade passa de 1 m/s). A onda sente COR vezes mais, e mais ainda na boca da baía. Ajuste do jogo
 const COR=2,BOCA=1.6;
 // fora: {h, t, d, k} ondulação que uma tempestade distante manda; k de 0 a 1
 // fora.m: altura do mar inteiro, vento e ondulação juntos (mar escolhido na tempestade livre). O vento faz a parte dele e a ondulação completa; em água abrigada chega o que o lugar deixa entrar
 // temp: {h, t, d} ondulação das tempestades que andam no mundo (temporal.js), em mar aberto. fora também pode trazer h2, t2 e d2 (mar cruzado das cenas)
 // o: {lug, ponto, U, D (de onde vem), mare [vx,vz] em m/s, boca: na saída da baía, abre: quanto da ondulação de fora entra até aqui (0 a 1), no: quanto o norte do mapa gira em relação ao rumo 0 de costume, ruido}
 function step(dt,o){const[,ond,te0]=LUG[o.lug]||LUG.baia,U=Math.max(o.U,.3),te=o.temp,M=o.fora&&o.fora.k>.01&&o.fora.m||0,perto=te&&te.k>.2&&ond>.4;
  // tempestade grande por cima de lugar aberto: a onda do vento passa do teto de costume e a de fora entra quase inteira, até os recifes
  const teto=M?Math.min(M*.9,Math.max(te0,M)):perto?Math.max(te0,Math.min(4.6,.19*U)):te0;
  // na água em que a onda passaria do teto do lugar, vale a pista que dá esse teto: altura e período continuam combinando
  const F=Math.min(util(o.D,o.lug,o.ponto),(teto*g/.0016)**2/(g*U*U)),[H,T]=pleno(U,F);
  // cresce em meio minuto e leva uns dois para baixar
  const k=(a,b,up,dn)=>a+(b-a)*(1-Math.exp(-dt/(b>a?up:dn)));m.H0=k(m.H0,H,26+F/16000,75+F/7000);m.T0=k(m.T0,Math.max(1.1,T),34,70);m.D=volta(m.D+volta(o.D-m.D)*(1-Math.exp(-dt/(18+30*sv(.3,2,m.H0)))));
  const cor=o.mare||[0,0],c=-(Math.sin(m.D)*cor[0]+Math.cos(m.D)*cor[1])*COR*(o.boca?BOCA:1);m.c+=(c-m.c)*Math.min(1,dt/12);
  const r=corre(m.H0,m.T0,m.c);m.H=r[0];m.T=Math.max(.9,r[1]);m.qb=sv(.75,1.2,r[2]);
  // ondulação: nasce em tempestades longe daqui, muda em dias e não liga para o vento local
  const n=o.ruido,alt=(o.abre===undefined?ond*(o.boca?4:1):.6*o.abre)*lim(1.15+.9*n(21,52)+.35*n(22,15),.15,2.6);const F2=o.fora&&o.fora.k>.01?o.fora:null,q=F2?F2.k:0,hf=F2?(M?Math.sqrt(Math.max(M*M*.12,M*M-m.H*m.H)):F2.h)*F2.k*(o.abre===undefined?1:o.abre):0,pt=9+2.6*n(23,47),pd=-.3+(o.no||0)+1*n(24,60);
  m.h=k(m.h,M?hf:Math.hypot(alt,hf),20,20);m.t=k(m.t,F2?pt+(F2.t-pt)*q:pt,30,30);m.d+=volta((F2?pd+volta(F2.d-pd)*q:pd)-m.d)*(1-Math.exp(-dt/40));
  // a segunda ondulação chega de outro lado. Entra até aqui na mesma medida da primeira
  const ab=o.abre===undefined?Math.min(1,ond*(o.boca?4:1)):o.abre,hc=F2&&F2.h2?F2.h2*q*ab:0,ht=te&&te.h?te.h*(ond>.4&&o.abre===undefined?Math.max(ab,.55+.35*te.k):ab):0,c2=hc>ht;if(m.h2<.03){m.t2=c2?F2.t2:te&&te.t||11;m.d2=c2?F2.d2:te?te.d:0}
  const X=c2?hc:ht;m.h2=k(m.h2,X>.02?X:0,20,26);if(m.h2<.004)m.h2=0;if(X>.02){m.t2=k(m.t2,c2?F2.t2:te.t,30,30);m.d2+=volta((c2?F2.d2:te.d)-m.d2)*(1-Math.exp(-dt/40))}
  // séries: às vezes vem um grupo de ondas maiores
  m.ser=.84+.55*Math.pow(sv(-.1,.95,n(25,3.4)),2)+.14*n(26,1.4);return m}
 // altura significativa total; a maior onda de uma série passa disso
 const total=()=>Math.hypot(m.H*(.92+.08*m.ser),m.h*m.ser,m.h2*m.ser);
 return{step,pleno,pista,util,fundo,mapa,corre,raso,cabe,total,LUG,get m(){return m},zera(o){m=novo();if(o)for(let i=0;i<300;i++)step(1,o)},poe(x){m={...novo(),...x}}}})();
if(typeof module!='undefined')module.exports=MAR;
