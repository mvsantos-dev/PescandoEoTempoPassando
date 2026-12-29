// Estado do mar: o vento cria a onda aos poucos, ela demora a baixar, e uma ondulação de longe corre por conta própria.
// Só contas, sem tela. oceano.js transforma isto em espectro; primeira.js desenha.
const MAR=(()=>{
 const g=9.81,lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},volta=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // pista: quanto de água aberta o vento tem para trabalhar (m). ond: quanto da ondulação de fora chega aqui. teto: maior onda de vento (m)
 const LUG={baia:[7000,.05,.75],mangue:[1400,.02,.4],lago:[2200,0,.5],rio:[900,0,.35],recife:[30000,.45,1.6],mar:[350000,1,4],abismo:[600000,1.15,4.6]};
 const novo=()=>({H:.12,T:1.8,D:-.62,h:.6,t:8,d:-.3,ser:1,op:0});
 let m=novo();
 // altura e período de equilíbrio para o vento U com pista F (JONSWAP), sem passar do mar plenamente desenvolvido
 function pleno(U,F){U=Math.max(U,.3);const x=g*F/(U*U);return[Math.min(.0016*Math.sqrt(x)*U*U/g,.0214*U*U),Math.min(U/g/(3.5*Math.pow(x,-.33)),2*Math.PI*U/(.877*g))]}
 // o: {lug, U, D (de onde vem), mare [vx,vz] em m/s, boca: na saída da baía, ruido}
 function step(dt,o){const[F,ond,teto]=LUG[o.lug]||LUG.baia;let[H,T]=pleno(o.U,F);H=Math.min(H,teto);
  // vento contra a maré encurta e levanta a onda
  const vx=-Math.sin(o.D),vz=-Math.cos(o.D),cor=o.mare||[0,0],op=lim(-(vx*cor[0]+vz*cor[1])*5,-.5,1)*sv(2,6,o.U)*(o.boca?1.6:1);m.op+=(op-m.op)*Math.min(1,dt/12);H*=1+.3*m.op;T*=1-.2*Math.max(0,m.op);
  // cresce em meio minuto e leva uns dois para baixar
  const k=(a,b,up,dn)=>a+(b-a)*(1-Math.exp(-dt/(b>a?up:dn)));m.H=k(m.H,H,26+F/16000,75+F/7000);m.T=k(m.T,Math.max(1.1,T),34,70);m.D=volta(m.D+volta(o.D-m.D)*(1-Math.exp(-dt/(18+30*sv(.3,2,m.H)))));
  // ondulação: nasce em tempestades longe daqui, muda em dias e não liga para o vento local
  const r=o.ruido;const alt=ond*(o.boca?4:1)*lim(1.15+.9*r(21,52)+.35*r(22,15),.15,2.6);m.h=k(m.h,alt,20,20);m.t=k(m.t,9+2.6*r(23,47),30,30);m.d+=volta(-.3+1*r(24,60)-m.d)*(1-Math.exp(-dt/40));
  // séries: às vezes vem um grupo de ondas maiores
  m.ser=.84+.55*Math.pow(sv(-.1,.95,r(25,3.4)),2)+.14*r(26,1.4);return m}
 // altura significativa total; a maior onda de uma série passa disso
 const total=()=>Math.hypot(m.H*(.92+.08*m.ser),m.h*m.ser);
 return{step,pleno,total,LUG,get m(){return m},zera(o){m=novo();if(o)for(let i=0;i<300;i++)step(1,o)},poe(x){m={...novo(),...x}}}})();
if(typeof module!='undefined')module.exports=MAR;
