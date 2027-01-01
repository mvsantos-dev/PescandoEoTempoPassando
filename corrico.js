// Corrico (CORRICO): pescar com o barco andando e as linhas esticadas atrás. As contas (até "O que anda") rodam no node.
//   on          há linha na água, peixe esperando no suporte ou vara na mão vinda de lá. Com isso verdadeiro a âncora não desce
//   linhas      as que estão fora: {i, L metros atrás da popa, x,z a partir do barco, y fundura, v m/s da isca na água, p peixe ou null, g quem vem atrás ou null, vem entrando}
//   pode()      dá para soltar agora: alguém no leme, sem linha na água, com as iscas compradas e num barco que leva linhas
//   solta()     solta todas        recolhe(por)  guarda. por: 'pessoa', 'cena' e 'raso' trazem aos poucos; 'viagem', 'loja' e 'tela' guardam na hora. Devolve se havia linha. Nunca chama reset()
//   pega()      vai até a vara do suporte que tem peixe e começa a briga (PESCA.entra)       usa()  o gesto único: soltar, pegar a vara ou recolher
//   passo(dt)   no passo fixo      quadro(dt)  som, botão e rastro      desenha(fer,U)  varas em 3D      risca(t)  linhas e iscas por cima da imagem
//   prende(i,p) põe a saída da linha i num ponto do barco [x,y,z] (asas da lancha oceânica); null devolve ao suporte
//   asas        as varas laterais da lancha oceânica: {k, 0 em pé a 1 aberta; q, para onde vai}, ou null em barco que não as tem. Abrem com as linhas e fecham sozinhas sem espaço dos lados      abre(x)  a pessoa abre ou fecha
//   briga       a vara na mão veio do suporte: a isca do anzol não foi usada
//   conta       as tabelas e as contas, para o teste e para quem acerta os números
// Estado do jogo: G.st=='corrico'. O acelerador que fica onde parou está em leme.js. Nada disso se grava: ao abrir o jogo as linhas estão guardadas.
// Nenhum texto avisa peixe: ouve-se a catraca e vê-se a vara vergar. O botão diz "Recolher linhas" com ou sem peixe.
// Plano e fontes: docs/pesca-parte-2/pesca.md, seção 2. O que está marcado lá como [ajuste] é ajuste do jogo aqui também.
const CORRICO=(()=>{
 const lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},faixa=(a,b,c,d,x)=>sv(a,b,x)*(1-sv(c,d,x));
 // ---------- Conta ----------
 // por linha, da primeira à sétima: metros atrás da popa (perto da metade da real), fundura da isca em metros a 2,5 m/s e quanto ela vale no encontro. Ajuste do jogo
 const DIST=[12,16,20,26,30,34,40],FUN=[.8,3,1.4,4.5,.6,2,1],PESO=[1,.9,.5,.3,.15,.15,.1];
 // de que lado cada linha corre, conforme quantas são: -1 esquerda, 1 direita, 0 meio
 const LADO=[[],[0],[-1,1],[-1,1,0],[-.6,.6,-1,1],[-.6,.6,-1,1,0],[-.5,.5,-.8,.8,-1.1,1.1],[-.5,.5,-.8,.8,-1.1,1.1,0]];
 // velocidade da isca em que cada estilo de peixe corre atrás, em m/s: começa, cheio, cheio, acaba. Ajuste do jogo a partir das fontes 2, 4, 8 e 9 de pesca.md
 const FAIXA={serrador:[1.6,2.8,4.6,6],acrobata:[1.3,2.2,4.2,5.4],foguete:[1.2,2.1,3.6,5],circulo:[.7,1.1,2.5,3.5],trem:[.7,1.1,2.5,3.5]},ROBALO=[.5,.9,1.8,2.7];
 // quanto cada lugar rende. Onde está 0, ninguém persegue isca que corre. Ajuste do jogo, pela conta de "node testes/economia.js --jeitos": no mar aberto e no canal da baía, de 75% a 125% do arremesso dali; no rio, na pedra e no coral, de 30% a 70%
 const ONDE={baia:.8,rio:.5,costa:1.25,recife:.36,mar:.47,caribe:2,indico:1.75,pacifico:.9,japao:1.25,norte:1.5,medit:3.5,mangue:0,lago:0,abismo:0,artico:0,antartida:0};
 const P0=.045,QUAD=12,KG=.4,CARDUME=2.2,MAR2=.75;                     // chance por quadrado de 12 m; menor peixe que ataca (kg); perto de cardume; com 2 m de mar
 const SEG=.45,RETO=.05,MUDA=.35,VIU=[3,8],DV=.3;                     // parte dos ataques em que o peixe aparece antes; decide por segundo, reto e mudando a velocidade; quanto tempo ele segue; quanto é mudar (m/s)
 // MUDA era .16 no plano: com o tempo que uma pessoa leva para ver a sombra e virar, a curva quase não rendia (testes/corrico.js, reto contra quem vira)
 // de quem aparece e vê a isca sempre igual, só esta parte ataca: a média de 1-e^(-RETO t) entre os dois tempos de VIU. Dividir por ela mantém a tabela para quem anda reto
 const MEDIA=1-(Math.exp(-RETO*VIU[0])-Math.exp(-RETO*VIU[1]))/(RETO*(VIU[1]-VIU[0]));
 const fundura=(i,v)=>Math.min(7,FUN[i]*Math.pow(2.5/Math.max(.35,v),.6));
 // toma colher e sardinha, e é rápido: corre atrás. Robalo e peva entram à parte, devagar
 const guarda=new Map(),robalo=id=>id=='robalo'||id=='peva';
 function ficha(sp,env){const k=env+'/'+sp.id;let f=guarda.get(k);if(!f){const m=PERFIL.morde(sp.id,env),i=m&&m.isca,e=PERFIL.estilo(sp.id),rb=robalo(sp.id),B=rb?ROBALO:FAIXA[e],r=rb?.6:i&&(i.colher||0)>=.45&&(i.sardinha||0)>=.45?m.mov.rapido||0:0;
  guarda.set(k,f={r:ESPECIES.peso(sp,.8)>=KG?r:0,B})}return f}
 const corre=(sp,env,v)=>{const f=ficha(sp,env);return f.r&&f.B?f.r*faixa(...f.B,v):0};
 // peixe que vale muito mais que o peixe médio dali é mais raro também aqui, pela mesma conta da isca viva. Muda quem ataca, nunca de quanto em quanto tempo: sem isto, na baía, um xaréu pagava por muitos peixes, e o corrico só não rendia demais com um ataque a cada meia hora
 const pouco=(s,env)=>typeof MORDIDA=='undefined'||typeof ECON=='undefined'?1:MORDIDA.raro(s.v*RMUL[s.r]*1.14,ECON.ref(env));
 // lista: [[espécie, peso], ...] de quem está na fundura da isca. p: chance de um ataque neste quadrado
 function chance(lista,env,v,i,onde=ONDE[ENVS[env].id]??1){let T=0,C=0,V=0,W=0;const w=[];for(const[s,q]of lista){const c=q*corre(s,env,v);T+=q;C+=q*ficha(s,env).r;V+=c;w.push(c&&c*pouco(s,env));W+=w[w.length-1]}return{p:V&&onde?conta.P0*Math.sqrt(C/T)*V/C*PESO[i]*onde:0,w,V:W}}
 const quem=(lista,c,R=Math.random)=>{let u=R()*c.V,h=0;while(h<c.w.length-1&&(u-=c.w[h])>0)h++;return lista[h][0]};
 // as três primeiras espécies têm portes próprios (dados.js), iguais aos de pesca.js
 function peso(sp,R=Math.random){const P=typeof PEIXE!='undefined'&&PEIXE[sp.id]&&PEIXE[sp.id].portes,en=(a,b)=>a+(b-a)*R(),f=()=>{if(!P)return+ESPECIES.peso(sp,ESPECIES.sorteia(R)).toPrecision(4);const u=R();return+(u<.42?en(P[0]*1.2,P[1]):u<.88?en(P[1],P[2]):P[2]+(P[3]-P[2])*Math.pow(R(),1.8)).toFixed(2)};let k=f();for(let z=0;z<6&&k<KG;z++)k=f();return Math.max(KG,k)}
 // quem anda em cardume bate em duas linhas ao mesmo tempo mais vezes
 const BANDO=/^(Dourado-(do-mar|pequeno)|Bonito|Serra|Xaréu|Atum)/,dupla=sp=>BANDO.test(sp.n)&&ESPECIES.peso(sp,.8)<30?.35:.08;
 // o barco fisga: seguir andando de 1 a 3 s firma o anzol, e depois de 5 s a boca vai rasgando
 const firme=t=>.45+.35*lim((t-.3)/2.7,0,1),rasgo=t=>Math.min(.8,Math.max(0,t-5)*.06);
 // O caminho da popa na água: um fio de pontos que só cresce para a frente. A isca anda por ele, L metros atrás. Dando ré, o fio encolhe
 function trilha(){let P=[],S=0;const A=.5;return{get S(){return S},zera(){P=[];S=0},
  anda(x,z){const n=P.length;if(!n){P.push({x,z,s:0});return S=0}const e=P[n-1],a=Math.hypot(x-e.x,z-e.z);if(a>8)return null;if(n>1){const b=P[n-2],d=Math.hypot(x-b.x,z-b.z);if(d<e.s-b.s&&a<1){P.pop();return S=b.s+d}}
   if(a>=A){P.push({x,z,s:e.s+a});if(P.length>260)P.splice(0,60)}return S=e.s+a},
  // ponto em s e o rumo do fio ali, medido entre 2 m antes e 2 m depois, para não tremer
  em(s,o){const f=(s,k)=>{const n=P.length;if(s<=P[0].s){o[k]=P[0].x;o[k+1]=P[0].z;return}let a=0,b=n-1;while(b-a>1){const m=a+b>>1;if(P[m].s<=s)a=m;else b=m}const p=P[a],q=P[b],u=q.s>p.s?lim((s-p.s)/(q.s-p.s),0,1):0;o[k]=p.x+(q.x-p.x)*u;o[k+1]=p.z+(q.z-p.z)*u};
   f(s-2,0);f(s+2,2);const dx=o[2]-o[0],dz=o[3]-o[1],l=Math.hypot(dx,dz);if(l>.3){o[4]=dx/l;o[5]=dz/l}f(s,0);return o}}}
 const conta={DIST,FUN,PESO,LADO,FAIXA,ROBALO,ONDE,P0,QUAD,SEG,RETO,MUDA,MEDIA,VIU,DV,KG,CARDUME,fundura,ficha,corre,chance,quem,peso,dupla,firme,rasgo,trilha};

 // ---------- O que anda ----------
 const linhas=[],T=trilha(),visto=new Map(),saidas={},passou=[],q_=[0,0,0,0,0,1];
 let ativo=false,cx=0,cz=0,lutou=false,indo=null,vem=null,dois=null,solo=0,vE=-1,tc=0,tg=0,cheio=0,vb=0,bx=null,bz=0,stA='',mar=0,cena=false,quaseS=0,rs=0,usos=0,tso=-99;
 const on=()=>ativo,comPeixe=()=>linhas.some(l=>l.p),rd=(a,b)=>a+(b-a)*Math.random();
 const n_=()=>FB().linhas|0;
 // ---------- De onde cada linha sai ----------
 // barco aberto: nos cantos da popa. Barco com cabine e sem lugar na popa: nas bordas do convés, logo à frente dela, com a vara para fora. p: pé da vara nos eixos do barco, d: para onde ela aponta
 let sup=null,supB='';
 // barco com muitas linhas: os suportes um por um, [x da direita, z, para onde a vara aponta], entre os das varas prontas (PORTA, bordo.js). A linha do meio sai do canto do espelho. Conferido na imagem; ajuste do jogo
 const ENCAIXE=[];ENCAIXE[6]=[[2.2,-5.5,[.62,.62,-.55]],[2.2,-5.5,[.62,.62,-.55]],[2.27,-4.5,[.42,.82,-.3]],[2.27,-4.5,[.42,.82,-.3]],[2.3,-4.05,[.3,.9,-.05]],[2.3,-4.05,[.3,.9,-.05]],[1.3,-6.47,[.06,.84,-.5]]];
 function suportes(){const b=B3[S.boat],n=n_(),k=S.boat+'/'+n;if(supB==k)return sup;supB=k;const L=LADO[n]||[],cab=typeof CABINE!='undefined'&&CABINE[S.boat],popa=!cab||typeof BORDO!='undefined'&&BORDO.POSTOS[S.boat].some(p=>p.id=='popa'),par={};
  sup=L.map((a,i)=>{const fixo=ENCAIXE[S.boat]&&ENCAIXE[S.boat][i];if(fixo){const e=a<0?-1:1,l=Math.hypot(...fixo[2]);return{p:[fixo[0]*e,shf(b,fixo[1])+.01,fixo[1]],d:fixo[2].map((v,j)=>v*(j?1:e)/l)}}const s=Math.sign(a),m=par[s]=(par[s]||0)+1,fora=Math.abs(a)>=.95;let z,x,d;
   if(popa){z=b.za+b.b*.16+.14+(fora||!s?0:.55+b.b*.35)*(n>3?1:0);if(!s){x=0;d=[0,.8,-.55]}else{x=s*(hbf(b,z)-.05);d=[s*(fora?.62:.4),.72,fora?-.42:-.6]}}
   else{z=cab.z+1.9+b.b*.28*(fora?0:1.6);x=s*(hbf(b,z)-.07);d=[s*(fora?.85:.62),.62,fora?-.22:-.4]}
   const l=Math.hypot(...d);return{p:[x,shf(b,z)-.05,z],d:d.map(v=>v/l)}});sup.popa=popa;return sup}
 const COMP=1.75,compr=()=>S.vg&&S.vg.corrico?1.6:COMP;
 // a vara do pé à ponta, em pontos nos eixos do barco: metade dura, metade verga para onde a linha puxa. k: quanto verga
 function vara(l,puxa,k){const s=suportes()[l.i],C=compr(),o=[s.p],N=5;let p=s.p.map((v,i)=>v+s.d[i]*C*.42);o.push(p);for(let j=1;j<=N;j++){const w=k*Math.pow(j/N,1.25),d=s.d.map((v,i)=>v*(1-w)+puxa[i]*w),n=Math.hypot(...d)||1;p=p.map((v,i)=>v+d[i]/n*C*.58/N);o.push(p)}return o}
 const noBarco=(x,y,z)=>{const h=FP.st.yaw,s=Math.sin(h),c=Math.cos(h);return[x*c-z*s,y-FP.st.y,x*s+z*c]};
 function ponta(l){const a=saidas[l.i]||noBarco(l.x,-l.y,l.z),s=suportes()[l.i].p,d=[a[0]-s[0],a[1]-s[1],a[2]-s[2]],n=Math.hypot(...d)||1,puxa=d.map(v=>v/n);l.f3=vara(l,puxa,lim(l.k,0,1));const p=saidas[l.i]||l.f3[l.f3.length-1];return l.tip=FP.casco(p)}

 // ---------- Asas ----------
 // As varas laterais compridas da lancha oceânica: em pé na viagem, abertas no corrico, com duas linhas presas em cada uma. Só levam a linha para longe do casco: quantas linhas há e o que elas rendem continua nas tabelas de cima.
 // p: o pé; f: a ponta em pé; a: a ponta aberta (lado direito, nos eixos do barco; o esquerdo é o espelho). l: em que parte do comprimento cada linha se prende. Medidas de docs/pesca-parte-2/barcos.md, 4.5, ajuste do jogo
 // LARGA: metros livres de cada lado do casco para ficarem abertas, e VOLTA a mais para abrirem de novo. ABRE: segundos de uma ponta à outra. PORTE, PASSA e FUNDO: bicho de quantos metros fecha as asas, a quantos a mais que LARGA, e até que fundura. Ajuste do jogo
 const ASA=[];ASA[6]={p:[1.86,3.5,-1.2],f:[2.4,11.8,-5.6],a:[10.5,6,-4.2],L:9.5,l:{2:.62,3:.62,4:.985,5:.985}};
 const LARGA=12,VOLTA=3,ABRE=3,PORTE=4.4,PASSA=5,FUNDO=20,asa={k:0,q:0,t:0,livre:true,bom:0,mao:false,era:false,b:-1,ran:0};
 const temAsas=()=>!!ASA[S.boat],rumoAsa=()=>{const A=ASA[S.boat],u=sv(0,1,asa.k),d=A.p.map((v,i)=>(A.f[i]-v)*(1-u)+(A.a[i]-v)*u),n=Math.hypot(...d);return d.map(v=>v/n)};
 // ponto a u do comprimento, do lado e (-1 esquerda, 1 direita)
 const naAsa=(e,u)=>{const A=ASA[S.boat],d=rumoAsa();return A.p.map((v,i)=>(v+d[i]*A.L*u)*(i?1:e))};
 // há m metros livres dos dois lados do casco? Margem, cais, navio atracado, pedra e ilha vêm do que já para o barco; barco, boia e gelo soltos, de COISAS. Olha também adiante: fechar leva 3 segundos e o barco anda
 function folga(m){const b=B3[S.boat],h=FP.st.yaw,r=m+b.b,Z=[-4,2+Math.min(4,vb||0)*1.5];if(LEME.bate(OFF.x,OFF.z,h,Z.map(z=>[z,r])))return false;const s=Math.sin(h),c=Math.cos(h);
  // baleia, orca e tubarão grande também: sem isto a jubarte que salta a 12 m do casco passa pela ponta da asa. Cabeça, meio e rabo; PASSA é o que ela chega mais perto enquanto fecha; a mais de FUNDO m não sobe a tempo
  if(typeof BICHOS!='undefined'&&BICHOS.lista.some(o=>o.L>PORTE&&[0,4,8].some(i=>{const x=o.nx[i*3]-OFF.x,z=o.nx[i*3+2]-OFF.z,t=lim(x*s+z*c,Z[0],Z[1]);return o.nx[i*3+1]>-FUNDO&&Math.hypot(x-s*t,z-c*t)<r+PASSA})))return false;if(typeof COISAS=='undefined')return true;
  return!COISAS.lista.some(o=>{if(!(o.raio>=1))return false;const q=o.raio*(/^(g|placa)/.test(o.k)?o.e:1)+r+Math.hypot(o.vx||0,o.vz||0)*ABRE,x=o.x-OFF.x,z=o.z-OFF.z,t=lim(x*s+z*c,Z[0],Z[1]);return Math.hypot(x-s*t,z-c*t)<q})}
 const fechaAsas=()=>{asa.k=asa.q=0;asa.mao=asa.era=false;asa.bom=0;for(const i in saidas)delete saidas[i]};
 // por que elas não abrem agora: '' quando abrem. É o texto de A bordo, com o botão apagado
 const naProa=()=>{const P=typeof BORDO=='undefined'?null:BORDO.POSTOS[S.boat][BORDO.posto];return!ativo&&!!P&&P.id=='proa'};
 const impede=()=>cena?'Agora não dá.':naProa()?'Com você na proa elas ficam recolhidas.':folga(LARGA)?'':'Falta espaço dos lados do barco.';
 // a pessoa abre ou fecha. Sem espaço, ou com bicho grande por perto, não abre
 function abre(x){if(!temAsas()||x&&impede())return false;asa.q=x?1:0;asa.mao=!x||!ativo;asa.livre=true;return true}
 function asas(dt){if(asa.b!=S.boat){fechaAsas();asa.b=S.boat}if(!temAsas())return;if(!fpOn()||G.st=='menu'||G.st=='trip'){if(asa.k||asa.q)fechaAsas();return}
  // abrem com as linhas e fecham com elas; o que a pessoa fez à mão vale até a próxima vez
  if(ativo!=asa.era){asa.era=ativo;asa.mao=false;asa.q=ativo?1:0;asa.t=0}
  if((asa.t-=dt)<0){asa.t=.4;const proa=naProa();asa.livre=folga(LARGA);asa.bom=asa.livre&&folga(LARGA+VOLTA)?asa.bom+.4:0;if(!asa.livre||cena||proa)asa.q=0;else if(ativo&&!asa.mao&&asa.bom>3)asa.q=1}
  const k0=asa.k;asa.k=lim(asa.k+(asa.q?dt:-dt)/ABRE,0,1);
  if(asa.k!=k0){if((asa.ran-=dt)<0){asa.ran=.34;const t=FP.casco(naAsa(1,0));em_(t,()=>SND.dente(.15))}if(asa.k==1||!asa.k){const t=FP.casco(naAsa(1,0));em_(t,()=>SND.toc(.6))}}
  // a linha sobe da vara até o prendedor quando a asa chega ao fim do caminho, e cai dele se a asa fecha, se a linha entra ou se o peixe pega
  for(const i in ASA[S.boat].l){const l=linhas.find(l=>l.i==i);if(!l){delete saidas[i];continue}l.sol=Math.max(0,(l.sol||0)-dt);const sobe=asa.k==1&&!l.p&&!l.vem&&!(l.d>0)&&l.L>8&&!l.sol;if(sobe)l.pr=Math.min(1,(l.pr||0)+dt/1.8);else if(l.pr&&(l.p||l.vem||asa.k<.93))desprende(l,l.p?20:0);poePresa(l)}}
 function poePresa(l){const u=ASA[S.boat]&&ASA[S.boat].l[l.i];if(!u||!l.pr){delete saidas[l.i];return}const q=naAsa(l.i%2?1:-1,u);if(l.pr<1){const s=suportes()[l.i],k=sv(0,1,l.pr),c=compr();saidas[l.i]=q.map((v,j)=>(s.p[j]+s.d[j]*c)*(1-k)+v*k)}else saidas[l.i]=q}
 // abriu o prendedor: um estalo seco lá em cima, a linha cai frouxa (fx) e a vara do suporte leva o tranco. Depois do peixe, quem está na ponte a prende de novo em s segundos
 function desprende(l,s=0){const p=saidas[l.i];if(p){const t=FP.casco(p);em_(t,()=>SND.dente(1))}l.pr=0;l.sol=s;l.fx=1;delete saidas[l.i]}
 const em_=(t,f)=>SND.em?SND.em(OFF.x+t[0],OFF.z+t[2],f):f();
 // onde a linha l corre, de lado: atrás da ponta da vara, ou atrás do prendedor. Muda aos poucos (ps), senão a isca pularia de lugar
 const deLado=(l,pé,at)=>{const u=temAsas()&&ASA[S.boat].l[l.i];if(!u)return pé.p[0]+pé.d[0]*compr()*.9+l.a*.15*at;const A=ASA[S.boat],k=l.ps||0;return(pé.p[0]+pé.d[0]*compr()*.9+l.a*.15*at)*(1-k)+(Math.sign(l.a)*(A.p[0]+(A.a[0]-A.p[0])*u)+l.a*.03*at)*k};

 // ---------- Soltar e recolher ----------
 const grande=()=>{if(typeof COLOSSO!='undefined'&&COLOSSO.o)return true;if(typeof CENAS=='undefined')return false;return CENAS.ativas.some(o=>{const d=o.e&&o.e.d;return d&&(d.tam!='p'&&typeof GRANDES!='undefined'&&GRANDES.POR[o.id]||d.tam=='g'&&typeof ENCONTROS!='undefined'&&ENCONTROS.POR[o.id])})};
 const pode=()=>!ativo&&G.st=='idle'&&!G.modal&&fpOn()&&!G.remoto&&NAV.remo&&!FB().remo&&n_()>0&&has('corrico')&&PESCA.on&&!PESCA.prova&&!LEME.preso&&!LEME.desce&&!cena;
 const nova=(i,a,d)=>({i,a,d,L:0,s:T.S,x:0,y:0,z:0,v:0,ux:0,uz:0,vl:0,qx:null,qz:0,ac:0,k0:'',k:0,f:20,tf:Math.random()*.25,p:null,g:null,vem:0,ar:0,ras:0,tr:Math.random()*.5,out:0,tip:null,f3:null,raiz:0});
 function solta(){if(ativo&&G.st=='corrico'&&!comPeixe()&&vem&&NAV.remo){/* mudou de ideia no meio: as que faltam voltam para a água */vem=null;for(const l of linhas)l.vem=0;const L=LADO[n_()]||[];L.forEach((a,i)=>{if(!linhas.some(l=>l.i==i))linhas.push(nova(i,a,i*.25))});SND.dente(.5);return true}
  if(!pode())return false;ativo=true;usos++;tso=G.t;G.st='corrico';T.zera();cx=cz=0;bx=null;if(vE!=S.env){vE=S.env;visto.clear()}/* recolher e soltar de novo não sorteia outra vez a mesma água */solo=rs=0;vem=dois=indo=null;lutou=false;LEME.corrico(true);(LADO[n_()]||[]).forEach((a,i)=>linhas.push(nova(i,a,i*.35)));SND.dente(.5);return true}
 function some(g){if(g&&g.m){g.m.d=g.m.t+.7;g.m=null}}
 function guardaTudo(){for(const l of linhas){some(l.g);delete saidas[l.i]}linhas.length=0;ativo=false;vem=dois=indo=null;lutou=false;solo=0;if(G.st=='corrico')G.st='idle';LEME.corrico(false);LEME.L.deriva=0}
 function recolhe(por){if(!ativo)return false;const tinha=linhas.length>0||!!indo;
  if(por=='pessoa'||por=='cena'||por=='raso'){if(por=='cena')for(const l of linhas)if(l.p&&!(indo&&indo.l==l))solto(l);if(!vem||vem.cada>.4)vem={cada:por=='raso'?1.5:.35,t:0,tudo:por!='raso'};return tinha}
  guardaTudo();return tinha}
 // o gesto único. No corrico ninguém escolhe linha: vale a que tem peixe há mais tempo
 function usa(){if(G.modal)return false;if(typeof RITMO!='undefined')RITMO.agiu();SND.on();if(!ativo)return solta();if(G.st!='corrico')return false;if(indo)return true;if(comPeixe())return pega();if(vem&&vem.tudo&&NAV.remo)return solta();recolhe('pessoa');SND.dente(.3);return true}

 // ---------- O peixe ----------
 const lado=(l,f)=>SND.em?SND.em(OFF.x+l.x,OFF.z+l.z,f):f(),som=(l,f)=>{const t=l.tip||FP.casco(suportes()[l.i].p);SND.em?SND.em(OFF.x+t[0],OFF.z+t[2],f):f()};
 function ataca(l,sp,kg,seg){some(l.g);l.g=null;if(l.pr)desprende(l,20);const X=OFF.x+l.x,Z=OFF.z+l.z,c=Math.cbrt(kg);l.p={sp,kg,t:0,and:0,seg:!!seg,d:Math.max(l.L+8,rd(24,38)-Math.max(0,-B3[S.boat].za-8)*.3),fa:Math.random()*9,cl:0,na:0};l.L0=l.L;
  if(l.y<2.6){SIN.redemoinho(X,Z,.35+c*.2,1);SIN.espuma(X,Z,.3+c*.12,1.8,.9);SIN.anel(X,Z,1+c*.5,1.8,1)}for(let i=0;i<8+c*5;i++)FP.pinga&&l.y<2&&FP.pinga([l.x,.05,l.z],[rd(-1.2,1.2),rd(1,2.6+c*.5),rd(-1.2,1.2)],.6);
  lado(l,()=>SND.agua(Math.min(1,.35+c*.15)));som(l,()=>SND.armou(Math.min(1,.5+c*.12)));PESCA.sente&&PESCA.sente('L');if(typeof LEGENDA!='undefined'){const t=l.tip||[0,0,0];LEGENDA.diz('catraca cantando',OFF.x+t[0],OFF.z+t[2],6)}
  if(!seg&&!linhas.some(o=>o!=l&&o.p))dois=Math.random()<dupla(sp)?{t:rd(1,6),l,sp}:null}
 // largou o anzol. Ninguém conta isso: a vara desverga e a catraca cala
 function solto(l){l.p=null;l.ac=0;som(l,()=>SND.solta());SIN.anel(OFF.x+l.x,OFF.z+l.z,.8,1.4,.6)}
 function segue(l,sp,kg){const c=Math.cbrt(kg*1000/.011)/100;l.g={sp,kg,t:0,T:rd(...VIU),vr:l.vl,mu:0,d:rd(2.4,3.6),l:rd(-.5,.5),c:lim(c,.25,2.8),m:null}}
 // quanto a velocidade tem de mudar para ele reparar. Com onda a isca já dança, e é preciso mais (ajuste do jogo)
 const muda=()=>DV*(1+.3*Math.max(0,mar-.7));
 const livreL=l=>!l.vem&&!l.p&&!l.g&&l.L>7;
 function rola(l){const X=OFF.x+l.x,Z=OFF.z+l.z,k=Math.round(X/QUAD)+'/'+Math.round(Z/QUAD)+'/'+l.i,t=visto.get(k);if(t!==undefined&&k!=l.k0&&G.t-t<240)return;l.k0=k;visto.set(k,G.t);if(visto.size>600)for(const[a,b]of visto)if(G.t-b>240)visto.delete(a);
  const L=PESCA.quem(l.x,l.z,l.y);if(!L.length)return;const c=chance(L,S.env,l.v,l.i);if(!c.p)return;let p=c.p*(mar>=2?MAR2:1);if(RELEVO.cardumes(RELEVO.hora()).some(o=>Math.hypot(o.x-X,o.z-Z)<40))p*=CARDUME;
  const r=Math.random();if(r<p*(1-SEG)){const s=quem(L,c);ataca(l,s,peso(s))}else if(r<p*(1-SEG+SEG/MEDIA)){const s=quem(L,c);segue(l,s,peso(s))}}

 // ---------- A vara na mão ----------
 // onde a pessoa vai para brigar: a popa; sem ela, a borda do lado em que o peixe está
 function posto(l){const P=typeof BORDO=='undefined'?[]:BORDO.POSTOS[S.boat],i=P.findIndex(p=>p.id=='popa');if(i>=0)return i;const x=noBarco(l.x,0,l.z)[0],j=P.findIndex(p=>p.id==(x<0?'bombordo':'boreste'));return j>=0?j:0}
 function pega(){if(!ativo||indo||G.modal||G.st!='corrico')return false;const l=linhas.filter(l=>l.p).sort((a,b)=>a.p.seg-b.p.seg||b.p.t-a.p.t)[0];if(!l)return false;if(NAV.remo&&!LEME.larga())return false;LEME.L.deriva=1;G.held=G.rema=false;indo={l,t:0,i:posto(l),foi:0};if(typeof BORDO!='undefined'&&!BORDO.mov)indo.foi=BORDO.vai(indo.i,1)?1:0;vem={cada:4,t:2.5,tudo:false};return true}
 function chega(dt){const o=indo,l=o.l,p=l.p;o.t+=dt;if(!p||!linhas.includes(l)){indo=null;return}if(typeof BORDO!='undefined'){if(BORDO.mov){if(o.t>6)indo=null;return}if(!o.foi){o.foi=1;if(BORDO.vai(o.i,1))return}}
  const d=Math.hypot(l.x,l.z)||1,e=lim(d,25,45)/d,f0=PESCA.fr,c=(p.seg?.9-.15*lim((p.t-8)/60,0,1):1);PESCA.freio(.1,false);
  if(!PESCA.entra({sp:p.sp,kg:p.kg,firme:firme(p.and),rasgo:rasgo(p.and),pos:[l.x*e,-Math.max(.4,l.y),l.z*e],jeito:TRALHA.suporte()})){PESCA.freio(f0,false);if(o.t>3)indo=null;return}
  if(PESCA.B){PESCA.B.stam=Math.min(PESCA.B.stam,c)}cheio=.12;indo=null;lutou=true;some(l.g);linhas.splice(linhas.indexOf(l),1)}
 // o freio vem no ponto que o peixe aguenta: com o de sempre, linha forte rasgava a boca de peixe de 8 kg em segundos. Depois é com a pessoa
 const freioDe=B=>lim((B.lo+(B.hi-B.lo)*.6)/1.3/B.lim0,.04,.25);
 function acerta(dt){const B=PESCA.B;if(!B){cheio=0;return}if((cheio-=dt)>0||!(B.hi>0))return;cheio=0;PESCA.freio(freioDe(B),false)}

 // barco de cabine: o peixe vem sempre de trás, e a pessoa está na borda, à frente dela. Ele contorna o casco pelo lado em vez de encalhar na popa, e ela não atravessa a cabine para chegar perto (ajuste do jogo)
 function contorna(dt){const B=PESCA.B,w=typeof CABINE!='undefined'&&CABINE[S.boat],p=B&&B.p;if(!p||!w||suportes().popa)return;const b=B3[S.boat],q=noBarco(p[0],0,p[2]),e=BORDO.olho(b),Q=PESCA.Q;
  if(q[2]>b.za-7&&q[2]<w.z+3&&p[1]>-b.fy*.6-.6){const la=q[2]>b.za?hbf(b,q[2]):hbf(b,b.za)*lim((q[2]-b.za+7)/5,0,1),s=Math.sign(Math.abs(q[0])<la*.6?e[0]||q[0]:q[0])||1,f=la+1.3-q[0]*s;if(f>0){const d=s*Math.min(f,(q[2]>b.za?4:1.6)*dt),h=FP.st.yaw;p[0]+=Math.cos(h)*d;p[2]-=Math.sin(h)*d}}
  const z=w.z+.7-e[2];if(Q.z<z)Q.z=z}

 // ---------- O passo ----------
 function passo(dt){asas(dt);const st=G.st;if(!ativo){if(st!=stA){if(st=='sink'&&passou.length)assusta();stA=st}return}stA=st;
  if(!fpOn()||FB().remo||st=='menu'||st=='trip'){recolhe('tela');return}
  if(cheio>0)acerta(dt);
  if(lutou)contorna(dt);
  if(lutou&&!PESCA.B&&(st=='idle'||st=='corrico'))lutou=false;
  if(st=='idle'&&linhas.length)G.st='corrico';
  if(!linhas.length&&!indo&&!lutou){guardaTudo();return}
  {const tw=keys.w||keys.a||keys.d;if(!tw)G.w0=false;else if(G.st=='corrico'&&!indo&&!NAV.remo&&!G.modal&&!G.w0)NAV.modo(true)}   // a tecla da vara ainda apertada no fim da briga não pega o leme
  // sem ninguém no leme e sem peixe: daqui a pouco elas entram e a âncora desce
  if(!NAV.remo&&!LEME.L.auto&&G.st=='corrico'&&!indo&&!comPeixe()){if((solo+=dt)>20&&!vem)recolhe('pessoa')}else solo=0;
  if((tg+=dt)>.5){tg=0;mar=MAR.total();cena=grande();if(cena&&!(vem&&vem.tudo)&&!lutou)recolhe('cena')}
  // o rastro é medido na água que leva o casco, com o vaivém da onda junto: a isca balança com ela. Medido só contra a corrente, mar de 0,5 m já mudava a velocidade da isca sem ninguém mexer no leme
  const b=B3[S.boat],B=FP.barco,c=B?[B.wx,B.wz]:NAV.corrente(),p=FP.casco([0,0,b.za]);cx+=c[0]*dt;cz+=c[1]*dt;
  const wx=OFF.x-cx,wz=OFF.z-cz;if(bx!==null){const a=Math.hypot(wx-bx,wz-bz);if(a>3){recolhe('tela');return}vb+=(a/dt-vb)*Math.min(1,dt*3)}bx=wx;bz=wz;
  if(T.anda(p[0]+wx,p[2]+wz)===null){recolhe('tela');return}
  // por onde o barco passou no raso: quem mora ali fica arisco um tempo
  if((tc+=vb*dt)>9){tc=0;const f=LEME.fundo(OFF.x,OFF.z);if(f<8){passou.push([OFF.x,OFF.z,G.t]);if(passou.length>40)passou.shift()}}
  if(indo)chega(dt);
  if(vem&&(vem.t-=dt)<=0){const l=linhas.filter(l=>!l.vem&&!l.p).sort((a,b)=>a.L-b.L)[0];if(l){vem.t=vem.cada;l.vem=1;some(l.g);l.g=null;som(l,()=>SND.reel(.5))}else if(!vem.tudo&&!comPeixe())vem=null}
  if(rs>0)rs-=dt;
  if(dois&&(dois.t-=dt)<=0){const d=dois;dois=null;if(d.l.p&&vb>.8){const l=linhas.filter(livreL).sort((a,b)=>Math.abs(a.L-d.l.L)-Math.abs(b.L-d.l.L))[0];if(l){let s=d.sp;if(dupla(s)<.3){const L=PESCA.quem(l.x,l.z,l.y),c=chance(L,S.env,Math.max(l.v,1.2),l.i);if(c.V)s=quem(L,c)}ataca(l,s,peso(s),1)}}}
  const peixe=comPeixe(),raso=LEME.fundo(OFF.x+p[0],OFF.z+p[2])<2.5;
  T.em(T.S-2,q_);const ruP=Math.atan2(q_[4],q_[5]);
  for(let i=linhas.length-1;i>=0;i--){const l=linhas[i];if(l.d>0){l.d-=dt;if(l.d>0){l.s=T.S;const t=FP.casco([suportes()[l.i].p[0],0,b.za-.5]);l.x=t[0];l.z=t[2];continue}som(l,()=>SND.dente(.2))}
   if(l.vem){l.L-=9*dt;if(l.L<1.4){linhas.splice(i,1);som(l,()=>SND.toc(.35));continue}}
   else if(l.p){const q=l.p,v=Math.max(0,q.d-l.L)>.05?(q.t<3.5?4.2:1.4)*(vb>.6?1:.75):0;q.na=v;l.L=Math.min(q.d,l.L+v*dt)}
   else l.L+=lim(DIST[l.i]-l.L,-2.5*dt,4*dt);
   l.ps=(l.ps||0)+lim((l.pr||0)-(l.ps||0),-dt/6,dt/6);l.fx=Math.max(0,(l.fx||0)-dt/1.4);
   l.s=Math.min(T.S,Math.max(l.s,T.S-l.L));T.em(l.s,q_);
   // na curva a linha corta por dentro em vez de seguir o rastro: metade do ângulo entre a popa e a isca, com teto (ajuste do jogo)
   const at=T.S-l.s,ru=Math.atan2(q_[4],q_[5]),vi=at>3?Math.atan2(Math.sin(ruP-ru),Math.cos(ruP-ru)):0,pé=suportes()[l.i],larg=deLado(l,pé,at)+lim(vi/2,-.12,.12)*at+(l.bl=(l.bl||0)+lim((l.p?Math.sin(G.t*.9+l.p.fa)*lim(at*.06,0,1.6)*(l.p.t<9?1:.5):0)-(l.bl||0),-1.8*dt,1.8*dt))/* o peixe leva a linha para os lados; aos poucos, para ela não pular quando ele pega ou escapa */,x=q_[0]+q_[5]*larg,z=q_[1]-q_[4]*larg;
   if(l.qx!==null){const a=x-l.qx,c=z-l.qz;if(Math.abs(a)+Math.abs(c)<2){/* a média é do rumo e não só do tamanho: o vaivém da popa na onda se anula em vez de somar */const k=Math.min(1,dt/.8);l.ux+=(a/dt-l.ux)*k;l.uz+=(c/dt-l.uz)*k;l.v=Math.hypot(l.ux,l.uz);l.vl+=(l.v-l.vl)*Math.min(1,dt/1.2);if(livreL(l)&&!peixe)l.ac+=l.v*dt}}l.qx=x;l.qz=z;l.x=x+cx-OFF.x;l.z=z+cz-OFF.z;
   if((l.tf-=dt)<0){l.tf=.25;l.f=LEME.fundo(OFF.x+l.x,OFF.z+l.z)}
   const fu=Math.min(fundura(l.i,l.v)*lim(at/8,.15,1)+(l.p?Math.min(3,l.p.t*.3)*(l.p.kg>4?1:.4):0),Math.max(.15,l.f-.4));l.y+=lim(fu-l.y,-1.1*dt,.55*dt);if(l.y>l.f-.15)l.y=Math.max(.1,l.f-.15);
   // raspou no fundo: entram sozinhas, uma a cada 1,5 s
   if(!l.vem&&!l.p&&(raso||l.f<2.5&&at>4)&&rs<=0){rs=1.5;l.vem=1;some(l.g);l.g=null;som(l,()=>{SND.lodo();SND.reel(.4)});/* acabou de soltar: sem isto parece que o botão não pegou */if(G.t-tso<8){tso=-99;if(typeof toast=='function')toast('Aqui é raso demais para as linhas.')}}
   if(l.p){const q=l.p;q.t+=dt;if(vb>.8&&!indo)q.and+=dt;q.esp=(q.esp||0)+(lutou||indo?dt:0);const pegando=indo&&indo.l==l,tx=pegando?0:q.seg||lutou?q.t>40?.03:.012:q.t>12?.06:0;if(Math.random()<tx*dt){solto(l);continue}}
   else if(l.g){const g=l.g;g.t+=dt;g.vr+=(l.vl-g.vr)*Math.min(1,dt/5);g.mu-=dt;if(Math.abs(l.vl-g.vr)>muda())g.mu=2.5;if(g.mu>0)g.t=Math.min(g.t,g.T);if(peixe||g.t>g.T||l.vem){some(g);l.g=null}else if(Math.random()<(g.mu>0?MUDA:RETO)*dt){ataca(l,g.sp,g.kg)}}
   else if(l.ac>=QUAD){l.ac-=QUAD;rola(l)}}
  if(!linhas.length&&!indo&&!lutou)guardaTudo()}
 // isca nova onde o barco acabou de passar
 function assusta(){const a=PESCA.alvo;while(passou.length&&G.t-passou[0][2]>90)passou.shift();if(!a||!PESCA.M)return;const X=a[0]+OFF.x,Z=a[2]+OFF.z;if(passou.some(p=>Math.hypot(p[0]-X,p[1]-Z)<25))PESCA.M.susto(.6)}

 // ---------- Som, botão e rastro ----------
 let bt=null,tb=0;
 const texto=()=>ativo?G.st=='corrico'&&!indo?vem&&vem.tudo&&NAV.remo&&!comPeixe()?'Soltar linhas':'Recolher linhas':'':pode()?'Soltar linhas':'';
 function quadro(dt){
  // quem vai pegar a vara já se vira para o peixe no caminho, devagar no começo: a briga pega a vista quase no lugar
  if(indo&&indo.t>.1&&FP.look){const L=FP.look,l=indo.l,a=Math.atan2(l.x,l.z)-FP.st.yaw-L.base-L.ty;L.base+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*3*lim(indo.t/.7,0,1)))}
 if((tb-=dt)<0&&typeof document!='undefined'){tb=.15;if(!ativo)cena=grande();if(!bt){bt=document.createElement('button');bt.id='linhas';bt.hidden=true;bt.onclick=()=>{usa();bt.blur()};const r=document.getElementById('remar');r?r.after(bt):document.getElementById('side').prepend(bt)}const t=texto();bt.hidden=!t;if(t&&bt.textContent!=t)bt.textContent=t}
  if(!ativo)return;let m=0;
  for(const l of linhas){if(l.d>0)continue;const X=OFF.x+l.x,Z=OFF.z+l.z,w=FP.agua(l.x,l.z),q=l.p;
   // mar grosso: na crista a isca de cima sai da água, e o rastro some e volta
   l.med=l.med===undefined?w.y:l.med+(w.y-l.med)*Math.min(1,dt*.5);l.out+=((mar>1.3&&l.y<1.7&&w.y-l.med>mar*.2?1:0)-l.out)*Math.min(1,dt*5);l.ya=w.y;
   if(!q&&l.out<.4&&l.v>.45&&m<4){m++;if((l.tr-=dt)<0){l.tr=.5;if(l.y<1.7){const a=lim(l.v*.36,.25,.9);T.em(l.s,q_);const gi=Math.PI/2-Math.atan2(q_[4],q_[5]);SIN.espuma(X,Z,.4+.14*l.v,2.2+l.v*.8,a,{c:.08,along:.5,giro:gi});if(l.v>1.4)SIN.bolhas(X,Z,.34,1)}else{/* a de barbela vai funda: o que risca é a linha entrando na água */const t=l.tip||[0,2,0],u=lim(t[1]/(t[1]+l.y),.1,.9),ex=t[0]+(l.x-t[0])*u,ez=t[2]+(l.z-t[2])*u;SIN.anel(OFF.x+ex,OFF.z+ez,.22,.9,.35)}}}
   // quanto a vara verga: a isca puxa pouco, o peixe muito, aos trancos
   const al=q?lim(.5+Math.cbrt(q.kg)*.12+(q.na>0?.12:0)+.1*Math.sin(G.t*7.3+q.fa)*Math.sin(G.t*2.1+q.fa),.35,.98)*(q.esp>3?.86+.14*Math.sin(G.t*1.3):1):.04+.035*l.v*(l.y>1.7?1.7:1);l.k+=(al-l.k)*Math.min(1,dt*(q?9:5));
   const t=l.tip;if(q&&t){const TX=OFF.x+t[0],TZ=OFF.z+t[2];if(q.na>.5)SND.laco('catraca',lim(.45+q.na*.12,0,1),TX,TZ,{v:q.na});else if((q.cl-=dt)<0){q.cl=rd(1.6,4.5);const n=1+(Math.random()*3|0);som(l,()=>{for(let i=0;i<n;i++)SND.catraca(.6,i*.11)})}
    if(l.y<2&&Math.random()<dt*2.2){SIN.anel(X+rd(-.5,.5),Z+rd(-.5,.5),.5+Math.cbrt(q.kg)*.2,1.3,.7);if(Math.random()<.3)SIN.espuma(X,Z,.25,1.1,.7)}}
   sombra(l,dt)}}
 // quem vem atrás: a sombra do tamanho do corpo, e a água que ele empurra quando a isca é rasa
 function sombra(l,dt){const g=l.g;if(!g)return;g.d+=((g.mu>0?.7:1.5)+.35*Math.sin(G.t*1.7+g.T)-g.d)*Math.min(1,dt*1.2);const d=Math.hypot(l.x,l.z)||1,h=T.em(l.s,q_),ux=-h[4],uz=-h[5],la=g.l*Math.sin(G.t*.8+g.T),x=l.x+ux*(g.d+g.c*.5)+uz*la,z=l.z+uz*(g.d+g.c*.5)-ux*la,v=FP.dentro?FP.dentro([x,-Math.max(.35,l.y*.8),z]):[0,.6],a=lim(1.35*Math.pow(v?v[1]:0,.6),0,1)*sv(0,.8,g.t);
  if(!g.m)g.m=SIN.poe(SIN.SOMBRA,x+OFF.x,z+OFF.z,{r:g.c*.8,along:.5,giro:0,d:1e9,a:0});Object.assign(g.m,{x:x+OFF.x,z:z+OFF.z,giro:Math.PI/2-Math.atan2(-ux,-uz),a,t:1});
  if(l.y<1.7&&(g.an=(g.an||0)-dt)<0){g.an=.55;SIN.anel(x+OFF.x-ux*g.c*.3,z+OFF.z-uz*g.c*.3,.25+g.c*.25,1,.5)}}

 // ---------- Desenho ----------
 let M=null,mc='';
 function malhas(vao){const c=S.vg&&S.vg.corrico?VARAS.corrico.c:'#7a4a30',k=c+compr();if(M&&mc==k)return M;mc=k;const f=h=>{const K=meshKit();h(K);const d=new Float32Array(K.V);return{v:vao(d),n:d.length/12}},C=compr();
  return M={pe:f(K=>{K.tube([0,-.2,0],[0,.06,0],.034,'#4c565c',2,6);K.tube([0,-.14,0],[0,.3,0],.019,'#c9a070',1,5);K.tube([0,.3,0],[0,C*.42,0],.0165,c,0,5);K.tube([-.055,.14,.05],[.055,.14,.05],.05,'#2c3a44',2,8);K.tube([-.06,.14,.05],[-.045,.14,.05],.058,'#c9a24a',2,8);K.tube([.055,.14,.05],[.1,.14,.05],.01,'#c3ced2',2,4);K.tube([.1,.1,.05],[.1,.18,.05],.008,'#c3ced2',2,4)}),seg:f(K=>K.tube([0,0,0],[0,1,0],1,c,0,5)),an:f(K=>K.tube([0,-1,0],[0,1,0],1,'#e8eef0',2,5))}}
 const eixos=(d,r,len)=>{const n=Math.hypot(...d)||1,y=d.map(v=>v/n),a=Math.abs(y[1])<.9?[0,1,0]:[1,0,0];let x=[y[1]*a[2]-y[2]*a[1],y[2]*a[0]-y[0]*a[2],y[0]*a[1]-y[1]*a[0]];const m=Math.hypot(...x);x=x.map(v=>v/m);const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];return[x[0]*r,x[1]*r,x[2]*r,y[0]*len,y[1]*len,y[2]*len,z[0]*r,z[1]*r,z[2]*r]};
 // as varas ficam nos suportes enquanto o modo estiver ligado: a que está na mão da pessoa sai do dela
 function desenha(fer){if(G.remoto)return;if(temAsas())desenhaAsas(fer);if(!ativo)return;const m=malhas(fer.vao);let prim=true;for(const l of linhas){if(l.pr)poePresa(l);ponta(l);const P=l.f3.map(p=>FP.casco(p)),dif=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];fer.pinta(m.pe,eixos(dif(P[1],P[0]),1,1),P[0]);const n=P.length-1;
   for(let j=1;j<n;j++){const d=dif(P[j+1],P[j]),r=.0135-.0095*j/n,R=eixos(d,r,Math.hypot(...d)*1.03);j==1?fer.pinta(m.seg,R,P[j]):fer.outra(m.seg,R,P[j])}
   for(let j=2;j<=n;j++){const d=dif(P[j],P[j-1]),R=eixos(d,.019-.0015*j,.012);j==2?fer.pinta(m.an,R,P[j]):fer.outra(m.an,R,P[j])}}}
 // a asa: dois pedaços de vara, a cruzeta com os estais de aço e os dois prendedores. Uma malha só, girada para cada lado; x é de lado e y vai do pé à ponta
 let mAsa=null;const noMeio=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function malhaAsa(K){const c='#e8edf0',s='#c3ced2';K.tube([0,-.12,0],[0,.2,0],.065,'#4c565c',2,5);K.tube([0,0,0],[0,4.6,0],.042,c,2,5);K.tube([0,4.6,0],[0,9.5,0],.026,c,2,5);K.tube([-.42,2.9,0],[.42,2.9,0],.016,s,2,3);for(const e of[-1,1]){K.tube([e*.05,.3,0],[e*.42,2.9,0],.009,s,2,3);K.tube([e*.42,2.9,0],[0,6.6,0],.009,s,2,3)}for(const u of[.62,.985])K.tube([0,9.5*u-.06,0],[0,9.5*u+.06,0],.06,'#d8463a',0,4)}
 function desenhaAsas(fer){if(!mAsa){const K=meshKit();malhaAsa(K);const d=new Float32Array(K.V);mAsa={v:fer.vao(d),n:d.length/12}}for(const e of[-1,1]){const y=rumoAsa();y[0]*=e;let x=noMeio(y,[0,0,1]);const n=Math.hypot(...x);x=x.map(v=>v/n);const z=noMeio(x,y);fer.pinta(mAsa,fer.mul(fer.Rb,[...x,...y,...z]),FP.casco(naAsa(e,0)))}}
 // para-brisa de cada barco, nos eixos dele: [x0,y0,z0,x1,y1,z1]. Na imagem ele é um espelho opaco, e quem está no leme olhando para trás não veria as iscas: o rastro e a sombra são pintados por cima, como através do vidro
 const VIDRO=[null,null,[-.5,1.75,-1.25,.5,2.25,-.95],null,null,null,null];
 const vidro=(p,e)=>!!VIDRO[S.boat]&&caixa(p,e,...VIDRO[S.boat]);
 // a cabine e o motor tapam o que está atrás deles: a linha é pintada por cima da imagem e não saberia
 const MOTOR=[[],[[-.2,.55,-2.45,.2,1.25,-2]],[[-.57,1,-3.95,-.13,1.85,-3.4],[.13,1,-3.95,.57,1.85,-3.4]]];   // motor de popa (oceano.js), nos eixos do barco
 // na oceânica: a casa, o piso da ponte, o painel, o teto e a cadeira
 MOTOR[6]=[[-1.7,.75,-3.1,1.7,3,3.2],[-1.84,3,-3.35,1.84,3.1,.45],[-.72,3.1,-1.84,.72,4.2,-1.3],[-1.72,5.2,-2.95,1.72,5.29,.1],[-.3,1.3,-4.64,.3,1.98,-4.06]];
 const cabine=(p,e)=>{for(const m of MOTOR[S.boat]||[])if(caixa(p,e,...m))return true;const w=typeof CABINE!='undefined'&&CABINE[S.boat];if(w&&caixa(p,e,w.d[0],w.d[1],w.d[2],w.d[3],w.d[4],w.z))return true;/* e o ajudante em pé no convés, ou na ponte */const al=typeof BORDO!='undefined'&&BORDO._&&BORDO._.ALTO[S.boat],a=(w||al)&&typeof BORDO!='undefined'&&BORDO._.aj,f=al?al.y:B3[S.boat].fy;return!!a&&caixa(p,e,a.x-.24,f,a.z-.24,a.x+.24,f+1.75,a.z+.24)};
 // a reta do olho ao ponto passa por dentro da caixa?
 function caixa(p,e,...c){const a=noBarco(...e),b=noBarco(...p),lo=c.slice(0,3),hi=c.slice(3);let t0=0,t1=1;for(let i=0;i<3;i++){const v=b[i]-a[i];if(Math.abs(v)<1e-6){if(a[i]<lo[i]||a[i]>hi[i])return false;continue}let u=(lo[i]-a[i])/v,w_=(hi[i]-a[i])/v;if(u>w_)[u,w_]=[w_,u];t0=Math.max(t0,u);t1=Math.min(t1,w_)}return t0<t1&&t1>.02}
 // t: {proj,sh,dentro,px,pline,some,olho}. Dezessete pontos por linha: fora d'água com a barriga que o peso dela faz, e o pedaço de baixo pela refração. A linha só entra na água perto da isca: quanto mais funda, mais longe dela
 function risca(t){if(!ativo||G.remoto)return;const cor=LINES[Math.max(0,Math.min(5,S.line|0))].c,den=typeof BORDO!='undefined'&&BORDO.dentro&&!!(typeof CABINE=='undefined'||CABINE[S.boat])/* o comando aberto não tem vidro: ali a casa e o mestre também tapam */,NA=14;
  for(const l of linhas){if(l.d>0)continue;const A=saidas[l.i]?FP.casco(saidas[l.i]):l.tip||ponta(l),w=l.ya||0,by=w-l.y*(1-l.out)+l.out*.12,dx=l.x-A[0],dz=l.z-A[2],dist=Math.hypot(dx,dz)||1,ent=lim(1-(.25+l.y*(l.p?.9:1.5))/dist,.25,1),E=[A[0]+dx*ent,0,A[2]+dz*ent];E[1]=FP.agua(E[0],E[2]).y+.02;if(l.out>.5)E[1]=by;const bar=(l.p?.008:.05/(1+l.v*.5))*dist*(l.vem?1.4:1)*(1+4*(l.fx||0));let u=null;
   // da vara do suporte até o prendedor, lá em cima
   if(saidas[l.i]&&l.f3){const P=FP.casco(l.f3[l.f3.length-1]);let a=null;for(let i=0;i<=8;i++){const k=i/8,p=P.map((v,j)=>v+(A[j]-v)*k);p[1]-=.3*k*(1-k);const q=!t.some(p[0],p[1],p[2])&&(den||!cabine(p,t.olho))?t.proj(p):null;if(a&&q){g.globalAlpha=.7;t.pline(a[0],a[1],q[0],q[1],t.sh(cor))}a=q}}
   for(let i=0;i<=NA+3;i++){const em=i<=NA,k=em?i/NA:(i-NA)/3,P=em?A:E,Q=em?E:[l.x,by,l.z],p=P.map((v,j)=>v+(Q[j]-v)*k);if(em&&i<NA)p[1]-=4*bar*k*(1-k);const d=em?null:t.dentro(p),a=d?d[1]*.75:1,q=(a>.03||!d)&&!(!d&&t.some(p[0],p[1],p[2]))&&(den||!cabine(p,t.olho))?t.proj(d?d[0]:p):null;if(u&&q){g.globalAlpha=Math.min(.92,a);t.pline(u[0],u[1],q[0],q[1],t.sh(cor))}u=q}
   g.globalAlpha=1;
   if(l.y<1.7&&l.out<.5&&!l.p&&vidro([l.x,w,l.z],t.olho)){const h=T.em(l.s,q_),ux=-h[4],uz=-h[5],r=Math.floor(G.t*6);for(let k=0;k<9;k++){const d=k*.55+((G.t*l.v)%.55),j=Math.sin((r+k)*12.9+l.i*4)*.16,q=t.proj([l.x+ux*d-uz*j,w+.02,l.z+uz*d+ux*j]);if(q){const s=Math.max(1,q[3]/q[2]*(.07+.03*((k*7+r)%3)));g.globalAlpha=lim(l.v*.4,0,.9)*(1-k/10);t.px(q[0]-s,q[1],t.sh('#eef8fa'),s*2,Math.max(1,s*.4))}}
    if(l.g&&l.g.m){const o=l.g,q=t.proj([o.m.x-OFF.x,w,o.m.z-OFF.z]);if(q){const s=q[3]/q[2]*o.c*.5;g.globalAlpha=o.m.a*.6;g.fillStyle=t.sh('#0c2a38');g.beginPath();g.ellipse(q[0],q[1],Math.max(2,s),Math.max(1,s*.22),0,0,7);g.fill()}}g.globalAlpha=1}
   // a isca: lula de saia nas rasas, peixinho de barbela nas fundas
   if(!l.p){const o=l.out>.5?[[l.x,by,l.z],t.some(l.x,by,l.z)?0:1]:t.dentro([l.x,w-Math.max(.04,l.y),l.z]);if(o&&o[1]>.05&&(den||!cabine(o[0],t.olho))){const q=t.proj(o[0]);if(q){const s=Math.max(1,Math.round(q[3]/q[2]*.055));g.globalAlpha=Math.min(1,o[1]*1.2);if(l.i%2){t.px(q[0]-s,q[1],t.sh('#dfe6e2'),s*2,s);t.px(q[0]-s,q[1]-Math.ceil(s/2),t.sh('#3f7fb0'),s*2,Math.ceil(s/2))}else{t.px(q[0]-s*.5,q[1]-s,t.sh('#ff7fa8'),s,s);t.px(q[0]-s,q[1],t.sh('#ff9fc0'),s*2,s)}g.globalAlpha=1}}}}}

 function prende(i,p){if(!(i>=0&&i<DIST.length))return false;if(p)saidas[i]=p.slice(0,3);else delete saidas[i];return true}
 // as primeiras dezenas de metros dizem os comandos, como o leme faz
 let andou=0;const dica=()=>{if(!ativo||G.st!='corrico'||!NAV.remo||usos>2)return null;const cel=typeof CEL!='undefined'&&CEL.estado.st=='ligado';return()=>cel?'O botão grande sobe a marcha e ela fica. Segure e aponte para baixo para parar. Incline para virar':G.touch?G.t%12<7?'Segure para subir a marcha. Ela fica onde você deixar':'Puxe para baixo para descer. Arraste para virar':'W sobe a marcha e S desce. Ela fica onde você deixar. A e D viram'};
 const _={conta,T,get vb(){return vb},get indo(){return indo},get vem(){return vem},get lutou(){return lutou},get dois(){return dois},get passou(){return passou},visto,ataca,segue,rola,muda,suportes,posto,grande,freioDe};
 return{get on(){return on()},linhas,pode,solta,recolhe,pega,usa,passo,quadro,desenha,risca,prende,texto,abre,malhaAsa,get asas(){return temAsas()?asa:null},folga:m=>folga(m===undefined?LARGA:m),impede,naAsa,get dica(){return dica()},get peixe(){return ativo&&comPeixe()},get briga(){return lutou},get esperando(){return ativo&&G.st=='corrico'},conta,_}})();
if(typeof module!='undefined')module.exports=CORRICO;
