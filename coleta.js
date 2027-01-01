// Bicho que não morde anzol (COLETA): covo (caranguejo, siri, lagosta, polvo), catação na maré baixa (ostra, mexilhão, vieira) e visor de fundo (os que só se olham).
// A parte de cima são contas e roda no node; a de baixo é tela. Números sem fonte: ajuste do jogo.
// Covo em S.covo: {e, x, z (mundo), h (hora em que caiu), s (semente), i (isca), f (metros de fundo), l (qualidade do lugar), p (vara do anzol profundo), g (0 a 1: quanto bicho sobra ali depois do que já se tirou), o (horas entre o relógio do sol e o do mundo quando ele caiu: é o do sol que diz se é noite)}. Só um por vez.
const COLETA=(()=>{
 const ISCA={sardinha:1.35,viva:1.35,lula:1.2,camarao:1.1,massa:.75,minhoca:.7,colher:.3,jig:.3,lume:.55},MAX=5,DIA=30;
 // número de 0 a 1 que só depende da semente e da conta: abrir o covo duas vezes dá o mesmo bicho
 const sor=(s,n)=>{let t=Math.imul(s^n*374761393,668265263)|0;t=Math.imul(t^t>>>13,1274126177);return((t^t>>>16)>>>0)/4294967296};
 const noite=h=>{h=((h%24)+24)%24;return h>18.5||h<5.5};
 // de 0 (dia claro) a 1 (noite): escurece das 17 às 19 h e clareia das 5 às 7 h. É na beira da noite que os bichos de toca saem
 const escuro=h=>{h=((h%24)+24)%24;return h<12?Math.min(1,Math.max(0,(7-h)/2)):Math.min(1,Math.max(0,(h-17)/2))};
 // Quem mais entra no covo, por lugar: [espécie, peso]. A tabela de especies.js só guarda o lugar principal de cada bicho.
 // Lido em fonte: Callinectes danae da Paraíba ao Rio Grande do Sul, até 75 m (Naturalis); Panulirus laevicauda até Santa Catarina, de 0 a 53 m (Plazi, SeaLifeBase); Bathynomus giganteus em covo com isca
 // no talude do Sul, de 250 a 700 m (Soto e Mincarone, 2001); merluza-negra em covo na Geórgia do Sul, com menos captura que no espinhel (Agnew e outros, 2001). Lago, rio e peixe-gelo: estimado
 const TOCA={2:[['lambari',58],['tilapia',34],['cascudo',34],['traira',18]],3:[['piranha',50],['pacu',30]],5:[['bathynomus-giganteus',11]],7:[['siri',12],['panulirus-laevicauda',14]],16:[['chaenocephalus-aceratus',14],['dissostichus-eleginoides',6]]},
  // quanto cada um anda de dia em relação à noite. Lagosta: 7 vistas de dia contra 16 à noite, em Abrolhos. Siri: mais à noite em São Vicente (Nauplius, 2020), sem número aqui. Polvo: fica na toca de dia, mas sai para a isca
  // (os 8 de um ensaio feito de manhã pegaram a isca, em 12 minutos na média; Scientia Marina 85) e usa o próprio covo de toca. Fora a lagosta, os números são ajuste do jogo
  DEDIA=sp=>/^(panulirus|palinurus|jasus|homarus)/.test(sp.id)?.44:sp.c=='n'?.4:/^(siri|callinectes)/.test(sp.id)?.7:1,
  FUNIL=.4,BOCA=12;                                               // o que passa na boca do covo: do peixe, só o pequeno (q); de qualquer bicho, até 12 kg. Ajuste do jogo
 // quem está ali para cada jeito de pegar. fundo: metros; prof: tem o equipamento de mar profundo; esc: quanto está escuro (só o covo)
 function quem(modo,o){if(modo!='armadilha')return ESPECIES.naAgua({env:o.env,noite:o.noite,fundo:o.prof,modos:[modo],lamina:o.f});
  const k=o.esc??(o.noite===false?0:1),L=ESPECIES.naAgua({env:o.env,fundo:o.prof,modos:[modo],lamina:o.f}),T=(TOCA[o.env]||[]).map(([i,w])=>[SP[i],w]).filter(([p])=>!L.some(l=>l[0]==p));return[...L,...T].map(([p,w])=>[p,w*(DEDIA(p)+(1-DEDIA(p))*k)])}
 // o tamanho que cabe: peixe de vara só entra pequeno
 const cabe=(sp,q)=>{if(sp.modo=='pesca')q*=FUNIL;while(q>.01&&ESPECIES.peso(sp,q)>BOCA)q*=.85;return+q.toFixed(3)};
 // o que entrou no covo até agora: a cada hora do jogo, uma chance. De noite entram mais: quase todos saem da toca no escuro
 function conteudo(c,agora){const l=[],n=Math.min(DIA,Math.floor(agora-c.h));for(let k=1;k<=n&&l.length<MAX;k++){const h=c.h+k,esc=escuro(h+(c.o||0)),L=quem('armadilha',{env:c.e,esc,prof:c.p,f:Math.max(c.f,3)});if(!L.length)continue;
   if(sor(c.s,k*3)>.3*(ISCA[c.i]??.6)*(.55+.75*(c.l??.6))*(.75+.7*esc)*(c.g??1))continue;const v=sor(c.s,k*3+1),t=sor(c.s,k*3+2),sp=ESPECIES.escolhe(L,()=>v);l.push({id:sp.id,q:cabe(sp,Math.pow(t,1.7))})}return l}
 // Quem morava ali perto já foi pego: covo que volta logo ao mesmo lugar acha menos bicho, e isso passa em cerca de um dia do jogo. Sem isso, puxar a cada minuto rendia mais que pescar. Ajuste do jogo.
 // k: conta em merc (economia.js), a mesma que esquece com as horas jogadas. O fator vai em c.g quando o covo cai
 const CALMA={volta:12,meio:3},sobra=(s,e,h)=>+(1/(1+ECON.cheio(s,'k:'+e,h,CALMA)/CALMA.meio)).toFixed(3),tirou=(s,e,n,h)=>{if(n)s.merc['k:'+e]={u:ECON.cheio(s,'k:'+e,h,CALMA)+n,t:ECON.jogadas(s,h)}};
 // quanto demora para puxar: fundo e peso. Mais de 60 m, o guincho do barco grande ajuda
 const puxa=(f,kg)=>Math.min(9,2.2+Math.min(f,60)/12+kg*.12);
 // o covo trabalha sozinho, por isso o bicho dele vale menos, nunca mais do que se paga no lugar e nunca mais que TETO de um peixe médio dali (ECON.ref): sem isso, no Ártico, puxar o covo a cada minuto rendia 5 vezes a pesca.
 // Peixe que entra é pequeno: vale no máximo como um incomum. Ajuste do jogo
 const TETO=.46,valor=(sp,env)=>Math.min(Math.min(sp.v,ENVS[env].v)*.7*(sp.modo=='pesca'?Math.min(1,2/RMUL[sp.r]):1),ECON.ref(env)*TETO/RMUL[sp.r]);
 // Catação: só na maré baixa e encostado. Cada pedra dá 3 por dia do jogo
 const POR=3;
 // Visor: de quanto em quanto tempo passa um bicho e quem é. Os de só olhar aparecem bem mais do que na natureza, senão ninguém os veria
 const passa=(o,R=Math.random)=>{const a=quem('observar',o),b=ESPECIES.naAgua({env:o.env,noite:o.noite,fundo:o.prof,modos:['pesca','solta','armadilha'],lamina:o.f});if(a.length&&(R()<.3||!b.length))return ESPECIES.escolhe(a,R);return b.length?ESPECIES.escolhe(b,R):null};

 // O momento da foto: cada bicho para uma vez, se vira para a luz e, no meio disso, brilha. Segundos desde que parou; sobra é o perdão para quem aperta um pouco depois. momento(mt, atraso da rede): 2 no brilho, 1 parado, 0 de relance. Ajuste do jogo
 const MOM={sobe:.35,brilha:[.75,1.35],fim:1.6,some:2,sobra:.13},momento=(mt,f=0)=>mt>MOM.brilha[0]-.04&&mt-f<MOM.brilha[1]+MOM.sobra?2:mt>.1&&mt-f<MOM.fim+MOM.sobra?1:0;

 // ---------- Tela ----------
 const REACH=2.7;
 let ob=null,foi=0,vis=null,des=null,M=null,bancos=[],bx=1e9,bz=1e9,bt=0,mt=0,alvo=null;
 const agora=()=>CLIMA.agora,prof=()=>has('fundo'),
  // fora da baía vale o fundo do cenário: perto da ilha é mais raso, e a corda curta alcança
  cena=()=>typeof CENARIO!='undefined'?CENARIO.fundo(OFF.x,OFF.z):null,fundo=()=>{if(MARGEM.on)return Math.max(0,MARGEM.fundo(0,0));if(S.env==1)return Math.max(1,PESCA.fundo(0,0));const f=cena();return f==null?E.m:Math.max(0,f+(tide.h||0))};
 const ocupa=()=>!!ob;
 // ponto no costado, virado para (x,z), nos eixos do barco: ali a corda sobe
 function borda(x,z){const b=B3[S.boat],h=FP.st.yaw,c=Math.cos(h),s=Math.sin(h),lx=x*c-z*s,lz=x*s+z*c,e=b.eye[2];let k=.2;for(;k<30;k+=.08){const X=lx-0,n=Math.hypot(X,lz-e)||1,px=X/n*k,pz=e+(lz-e)/n*k;if(pz>b.zf-.05||pz<b.za+.05||Math.abs(px)>hbf(b,clamp(pz,b.za,b.zf)))return[px+X/n*.22,shf(b,clamp(pz,b.za,b.zf)),pz+(lz-e)/n*.22]}return[b.b+.2,b.s0,e]}
 // por onde a corda sobe. Da canoa ninguém sai do banco de ré: é por cima da borda do lado, ao alcance do braço, e não lá da proa. Com uma casa no meio do barco, é na parte do convés em que a pessoa está (ate, em bordo.js)
 const sobe=(x,z)=>{const p=borda(x,z),b=B3[S.boat],e=b.eye[2],A=FB().senta?[e-.8,e+.8]:BORDO.ate,q=A?clamp(p[2],A[0],A[1]):0;return!A||p[2]==q?p:[(p[0]<0?-1:1)*(hbf(b,q)+.22),shf(b,q),q]};
 const doCasco=(x,z)=>{const p=borda(x,z),w=FP.casco([p[0],0,p[2]]);return Math.max(0,Math.hypot(x,z)-Math.hypot(w[0],w[2]))};
 // ---------- Covo ----------
 // da cabine ou da ponte de comando não se alcança a borda: sem isto a pessoa atravessava a parede
 const preso=()=>fpOn()&&BORDO.dentro?'Saia para o convés antes.':'';
 const temIsca=()=>S.bait=='minhoca'||S.baits[S.bait]>0;
 function porque(){if(!has('covo'))return'Compre um covo na loja, em Itens.';if(S.covo)return'O covo já está na água.';if(G.st!='idle')return'Recolha a linha antes.';if(preso())return preso();const f=fundo();if(f<.7)return'Raso demais: o covo ficaria no seco.';if(f>FB().corda)return'A corda deste barco não chega neste fundo'+(cena()==null?'.':': perto da pedra é mais raso.');return''}
 function larga(){const w=porque();if(w){toast(w);return}let a=FP.ok?Math.atan2(Math.sin(FP.look.y),Math.cos(FP.look.y)):0;{const m=FB().vira?1.75:1;if(Math.abs(a)<m)a=a>.05?m+.1:-m-.1}/* nunca para dentro do próprio barco: pela proa nos outros, pela casa em quem pesca na popa */a+=FP.ok?FP.st.yaw:0;const p=FP.ok?FP.casco(borda(Math.sin(a)*9,Math.cos(a)*9)):[2,0,2],l=MARGEM.on?MARGEM.lugar(0,0):{mangue:0,pedra:0},q=MARGEM.on?0:LUGAR.coisas.reduce((m,c)=>Math.max(m,1-clamp((Math.hypot(c.x-OFF.x,c.z-OFF.z)-4)/16,0,1)),0);
  let x=p[0],z=p[2];{const n=Math.hypot(x,z)||1;x+=x/n*.7;z+=z/n*.7}S.covo={e:S.env,x:OFF.x+x,z:OFF.z+z,h:agora(),s:Math.random()*2147483647|0,o:+(S.hour-agora()%24).toFixed(2),i:S.bait,f:+Math.min(fundo(),9999).toFixed(1),l:+(.4+.6*Math.max(l.mangue,l.pedra,q)).toFixed(2),p:prof()?1:0,g:sobra(S,S.env,agora())};
  useBait();if(FP.ok){SIN.anel(S.covo.x,S.covo.z,1.5,1.7,.9);for(let i=0;i<16;i++)FP.pinga([x+rnd(-.3,.3),.1,z+rnd(-.3,.3)],[rnd(-1,1),rnd(1.4,3),rnd(-1,1)],rnd(.5,.9))}SND.agua(.9);SND.plop();tiraDoConves();
  if(!S.covoN){S.covoN=1;toast('Covo na água. A boia laranja marca o lugar: volte daqui a algumas horas.','hot')}save();dock()}
 // a isca atrai aos poucos; quem abre cedo acha pouco. Preço como o do peixe, sem a sequência
 const bicho=(id,q)=>{const sp=SP[id],k=kg(sp,q);return{sp,q,kg:k,p:Math.max(1,Math.round(price(sp,q,false,valor(sp,S.env))*(1+BOATS[S.boat].b)))}};
 // Mão sobre mão: a cada PUXO segundos uma mão traz alguns palmos de corda (f.passo, de cada barco) e a outra volta para pegar mais embaixo. A corda anda o que a mão andou e o covo vem na ponta dela. Primeiro a pessoa vai até a borda (w s); no fim as duas mãos passam o covo para dentro (BOR s).
 // Costado alto pede mais puxões, senão o covo já nasceria fora da água. Tempos e medidas: ajuste do jogo
 const PUXO=.5,BOR=.55,suave=u=>u*u*(3-2*u),traz=u=>suave(Math.min(1,u/.84)),lon=.6;
 function ritmo(d,x,z){const p=FB().passo;if(!FP.ok)return{t:0,d,w:0,n:Math.ceil(d/PUXO),p,q:0};const o=sobe(x,z),e=BORDO.olho(B3[S.boat]),a=Math.max(0,Math.hypot(o[0]-e[0],o[2]-e[2])-lon),w=Math.max(.3,a/3),h=FP.casco(o)[1]-FP.agua(x,z).y,n=Math.min(17,Math.max(Math.ceil((d-BOR)/PUXO),Math.ceil((h+.6)/.65/p)));return{t:0,w,n,p,q:-1,d:w+n*PUXO+BOR,v:{b:FP.look.base,y:FP.look.ty,p:FP.look.tp,t:0}}}
 // metros de corda que já entraram, e qual puxão é este
 const veio=o=>{const k=clamp((o.t-o.w)/PUXO,0,o.n),n=Math.min(o.n-1,Math.floor(k));return[(n+traz(k-n))*o.p,n,k-n]};
 function puxaCovo(){const c=S.covo;if(!c||G.st!='idle'||G.modal)return;if(preso()){toast(preso());return}const l=conteudo(c,agora()).map(o=>bicho(o.id,o.q)),x=c.x-OFF.x,z=c.z-OFF.z,k=l.reduce((a,o)=>a+o.kg,0);G.st='covo';G.held=false;if(NAV.remo)NAV.modo(false);ob={k:'covo',l,b:FP.ok?sobe(x,z):[1,.5,0],c,...ritmo(puxa(c.f,k),x,z)};SND.grab();SND.agua(.4)}
 function chegaCovo(){const o=ob,l=o.l;ob=null;S.covo=null;G.st='idle';vis=o.v;tirou(S,o.c.e,l.length,agora());for(const b of l){const r=VIDA.registra(b.sp,b.kg,b.q,false);b.neu=r.neu;b.rec=r.rec;b.st=r.st;addXP(Math.round(E.xp*[1,1.7,3,6,12][b.sp.r]*(r.neu?2:1)))}
  if(!l.length){SND.lose();toast(agora()-o.c.h<3?'O covo veio vazio. Deixe mais tempo na água.':o.c.g<.5?'O covo veio vazio. Você já tirou muito bicho daqui: dê um dia ao lugar.':'O covo veio vazio. Tente perto de mangue ou pedra, ou à noite.');save();return}
  SND.win(Math.max(...l.map(b=>b.sp.r)));S.pote=l.map(b=>({id:b.sp.id,q:b.q,kg:b.kg,p:b.p}));save();
  if(l.length==1){S.pote=null;const b=l[0];NAMAO.pega({sp:b.sp,q:b.q,sh:false,kg:b.kg,p:b.p,cb:1+BOATS[S.boat].b,neu:b.neu,rec:b.rec,st:b.st,antiga:1});return}
  des=l;open_('covo')}
 // guarda o que cabe, solta o que é para soltar e vende o que sobrou: nada se perde se a pessoa fechar a janela
 const resolve=(b,solta)=>{const de=VIDA.destino(b.sp);if(de.solta){VIDA.ganha(de.fama);return}if(solta){addXP(Math.round(E.xp*.6));return}if(!BALDE.guarda(S,{id:b.sp.id,q:b.q,sh:false,kg:b.kg,p:b.p,cb:1+BOATS[S.boat].b,h:agora()},agora()))ECON.vende(S,[{id:b.sp.id,v:b.p}]);VIDA.guardou(b.sp)};
 function fecha(){if(!des)return;const l=des;des=null;S.pote=null;for(const b of l)resolve(b,0)}
 function painel(B,ti){const l=des||[];ti.textContent=l.length==1?'Um bicho no covo':l.length+' bichos no covo';
  l.forEach(b=>{const de=VIDA.destino(b.sp),s=sprite(b.sp,clamp(20+b.sp.L*.3,20,38),false)[0].cv;row(show(s,2),'<b>'+b.sp.n+(b.neu?' <small>espécie nova</small>':b.rec?' <small>sua nova marca</small>':'')+'</b><p>'+kgT(b.kg)+(de.solta?'. '+de.txt:', vale '+fmt(b.p)+' moedas')+'</p>',de.solta?'Soltar, +'+de.fama+' de fama':'Soltar',()=>{des=des.filter(o=>o!=b);resolve(b,1);SND.agua(.6);if(!des.length)close_();else{S.pote=des.map(o=>({id:o.sp.id,q:o.q,kg:o.kg,p:o.p}));save();render()}})});
  const T=BALDE.tipo(S);let kgs=BALDE.peso(S),n=S.balde.length,ok=1;for(const b of l)if(!VIDA.destino(b.sp).solta){kgs+=b.kg;n++}if(kgs>T.kg||n>T.un)ok=0;const g=el('button','go',ok?'Guardar tudo '+T.de:'Guardar o que couber e vender o resto');g.onclick=()=>{SND.coin();close_()};B.append(g)}
 // ---------- Catação ----------
 // Ostra e mexilhão moram na faixa que a maré cobre e descobre. A margem aqui é rasa e o barco encalha antes da raiz: por isso o cacho fica numa pedra um pouco para fora, de topo 15 a 25 cm abaixo da maré média, sempre no mesmo lugar
 const chave=(x,z)=>S.env+'/'+Math.round(x)+'/'+Math.round(z);
 const beiras=()=>MARGEM.on?MARGEM.coisas():LUGAR.coisas.concat(typeof CENARIO!='undefined'&&CENARIO.beiras?CENARIO.beiras():[]);
 function cachos(){if(Math.hypot(OFF.x-bx,OFF.z-bz)<4&&bt>0)return bancos;bx=OFF.x;bz=OFF.z;bt=3;bancos=[];if(!quem('coleta',{env:S.env,noite:isNight()}).length)return bancos;
  for(const c of beiras()){const d=Math.hypot(c.x-OFF.x,c.z-OFF.z);if(d>30||c.k=='junco')continue;const h=(Math.round(c.x*1.7)*73856093^Math.round(c.z*1.7)*19349663)>>>0;if(MARGEM.on&&h%100>46)continue;let x,z,y;
   if(MARGEM.on){const gx=BAIA.dist(c.x+1.5,c.z)-BAIA.dist(c.x-1.5,c.z),gz=BAIA.dist(c.x,c.z+1.5)-BAIA.dist(c.x,c.z-1.5),n=Math.hypot(gx,gz)||1;let k=0;for(;k<24;k+=.4){y=BAIA.chao(c.x+gx/n*k,c.z+gz/n*k);if(y<-.9)break}if(k>=24||y<-2.4)continue;x=c.x+gx/n*k;z=c.z+gz/n*k;if(bancos.some(b=>Math.hypot(b.x-x,b.z-z)<5))continue;y=-.14-h%7*.02}
   else{const n=d||1,e=c.rc*.82;x=c.x-(c.x-OFF.x)/n*e;z=c.z-(c.z-OFF.z)/n*e;y=-.16}
   if(bancos.length<24)bancos.push({x,z,y,g:h%628/100,k:chave(x,z)})}return bancos}
 const nivelMar=()=>MARGEM.on?tide.h:(tide.h||0)*.45,resta=b=>{const c=S.cata[b.k];return c&&agora()-c[0]<24&&agora()>=c[0]?POR-c[1]:POR},seco=b=>b.y-nivelMar()>-.03;
 // barco grande fica mais longe da pedra: usa o gancho de cabo comprido (ajuste do jogo)
 function maisPerto(){let m=REACH+.6+FB().gancho,r=null;for(const b of cachos()){if(!seco(b)||!resta(b))continue;const d=doCasco(b.x-OFF.x,b.z-OFF.z);if(d<m){m=d;r=b}}return r}
 function cata(b){if(G.st!='idle'||G.modal||!resta(b)||preso())return;G.st='covo';if(NAV.remo)NAV.modo(false);ob={k:'cata',t:0,d:1.5,b,tr:.25};SND.grab()}
 function catou(){const b=ob.b;ob=null;G.st='idle';const L=quem('coleta',{env:S.env,noite:isNight()});if(!L.length)return;const c=S.cata[b.k],n=c&&agora()-c[0]<24&&agora()>=c[0]?c:[+agora().toFixed(1),0];n[1]++;S.cata[b.k]=n;for(const k in S.cata)if(!(agora()-S.cata[k][0]<48))delete S.cata[k];
  const o=bicho(ESPECIES.escolhe(L).id,Math.pow(Math.random(),1.6)),r=VIDA.registra(o.sp,o.kg,o.q,false);addXP(Math.round(E.xp*.6*(r.neu?2:1)));save();NAMAO.pega({sp:o.sp,q:o.q,sh:false,kg:o.kg,p:o.p,cb:1+BOATS[S.boat].b,neu:r.neu,rec:r.rec,st:r.st,antiga:1})}
 // ---------- Alvos do E ----------
 const covoAqui=()=>S.covo&&S.covo.e==S.env;
 function alvos(){const l=[];if(G.st!='idle'||BORDO.dentro)return l;if(covoAqui()){const x=S.covo.x-OFF.x,z=S.covo.z-OFF.z;if(Math.hypot(x,z)<40&&doCasco(x,z)<REACH)l.push(['puxa',[x,FP.height(x,z)+.2,z]])}if(alvo&&seco(alvo)&&resta(alvo))l.push(['cata',[alvo.x-OFF.x,alvo.y-nivelMar()+.1,alvo.z-OFF.z],alvo]);return l}
 function usa(f){if(f.k=='puxa')puxaCovo();else if(f.k=='cata'){const b=f.o||alvo;if(b)cata(b)}else if(f.k=='covo')larga();else return false;return true}
 // ---------- O tempo passa ----------
 const LC={k:'covo',vx:0,vz:0,r:.3,a:.1,fixo:1};
 function tiraDoConves(){const i=LOOSE.list.indexOf(LC);if(i>=0)LOOSE.list.splice(i,1)}
 function arruma(){const quer=has('covo')&&!S.covo&&FP.ok;if(!quer){tiraDoConves();return}if(LOOSE.list.includes(LC))return;const b=B3[S.boat],q=FB().covo;LC.z=q[1]??b.zf-q;LC.x=q[0]??(!FB().remo?-Math.min(hbf(b,LC.z)*.45,Math.max(0,hbf(b,LC.z+.3)*.86-.42)):0);LC.vx=LC.vz=0;LOOSE.list.push(LC)}
 function quadro(dt){bt-=dt;ECON.presenca();if((mt-=dt)<0){mt=.35;arruma();alvo=G.st=='idle'&&fpOn()?maisPerto():null}
  // largou a corda: a pessoa volta da borda para o lugar
  if(foi&&!(ob&&ob.k=='covo')){const Q=PESCA.Q,k=Math.max(0,1-dt*3.2);if(PESCA.ativa||G.st=='mao')foi=0;else{Q.x*=k;Q.z*=k;if(Math.hypot(Q.x,Q.z)<.004)Q.x=Q.z=foi=0}}
  // e os olhos voltam para onde estavam, sem pulo. Quem mexe na vista antes disso fica com a dele
  if(vis&&!ob){const L=FP.look,v=vis,k=Math.min(1,dt*6),d=(G.cel||G.st=='mao'?v.b+v.y-L.ty:v.b)-L.base;L.base+=Math.atan2(Math.sin(d),Math.cos(d))*k;if(G.st!='mao'&&(!v.u||v.u[0]==L.tp&&v.u[1]==L.ty)){L.tp+=(v.p-L.tp)*k;if(!G.cel)L.ty+=(v.y-L.ty)*k;v.u=[L.tp,L.ty]}else v.u=[NaN];if((v.t+=dt)>1.1)vis=null}
  if(!ob)return;if(G.st!='covo'){vis=ob.v;ob=null;return}ob.t+=dt;const f=ob.t/ob.d;
  if(ob.k=='cata'){if((ob.tr-=dt)<0){ob.tr=rnd(.42,.62);SND.slap(.25)}}else if(FP.ok){const o=ob,L=FP.look,e=BORDO.olho(B3[S.boat]),x=o.b[0]-e[0],z=o.b[2]-e[2],n=Math.hypot(x,z)||1,a=Math.max(0,n-lon)*suave(clamp(o.t/o.w,0,1))/n,k=Math.min(1,dt*4),w=FP.casco(o.b),ag=FP.agua(w[0],w[2]).y,m=mede(o),r=veio(o)[1];
   // vai até a borda e olha para baixo, para a corda
   foi=1;PESCA.Q.x=x*a;PESCA.Q.z=z*a;const g=Math.atan2(x,z)-L.base-L.ty;L.base+=Math.atan2(Math.sin(g),Math.cos(g))*k;L.ty*=1-k;L.tp+=((FB().trilho?-.62:-.74)-L.tp)*k;
   const cai=(y,q,l)=>FP.pinga([w[0]+rnd(-q,q),y,w[2]+rnd(-q,q)],[rnd(-.15,.15),rnd(-.3,.2),rnd(-.15,.15)],l);
   if(o.t>o.w&&r!=o.q){o.q=r;SND.madeira(.35+.3*Math.random());for(let i=0;i<4;i++)cai(ag+rnd(.1,m.y0-ag),.03,rnd(.3,.6));SIN.anel(w[0]+OFF.x,w[2]+OFF.z,rnd(.4,.8),1.1,.6)}
   if((o.go=(o.go||0)-dt)<0&&o.t>o.w){o.go=.09;cai(rnd(m.y0-.1,m.y1),.03,.5);if(o.sai)cai(Math.max(ag+.05,m.anel-.36),.3,.5)}
   if(!o.sai&&m.anel>ag+.05){o.sai=1;SND.agua(.9);SIN.anel(w[0]+OFF.x,w[2]+OFF.z,1.8,1.6,.9);for(let i=0;i<22;i++)FP.pinga([w[0]+rnd(-.35,.35),ag+.15,w[2]+rnd(-.35,.35)],[rnd(-1,1),rnd(1,2.8),rnd(-1,1)],rnd(.5,1))}}
  if(f>=1){if(ob.k=='covo')chegaCovo();else catou()}}
 // ---------- Desenho em 3D (as duas imagens): boia, corda, covo e cachos na pedra ----------
 function gaiola(k){const A='#9a6a3c',B='#6f4a28',R='#d9cba4';for(const y of[0,.36])for(const z of[-.24,.24])k.tube([-.36,y,z],[.36,y,z],.022,A,0,5);for(const x of[-.36,0,.36])for(const z of[-.24,.24])k.tube([x,0,z],[x,.36,z],.02,B,0,5);for(const y of[0,.36])for(const x of[-.36,0,.36])k.tube([x,y,-.24],[x,y,.24],.018,B,0,5);
  for(const z of[-.24,.24])for(let i=0;i<6;i++){const x=-.36+i*.12;k.tube([x,0,z],[x+.12,.36,z],.006,R,0,3);k.tube([x+.12,0,z],[x,.36,z],.006,R,0,3)}for(const x of[-.36,.36])for(let i=0;i<4;i++){const z=-.24+i*.12;k.tube([x,0,z],[x,.36,z+.12],.006,R,0,3);k.tube([x,0,z+.12],[x,.36,z],.006,R,0,3)}for(let i=0;i<6;i++){const x=-.36+i*.12;k.tube([x,.36,-.24],[x+.12,.36,.24],.006,R,0,3);k.tube([x+.12,.36,-.24],[x,.36,.24],.006,R,0,3)}
  k.ring(0,.38,0,.07,.012,'#e8dcc0','y')}
 const PECA={covo:gaiola,
  boia(k){k.tube([0,-.16,0],[0,.02,0],.15,'#ff6a22',0,9);k.tube([0,.02,0],[0,.1,0],.152,'#f6f1e2',0,9);k.tube([0,.1,0],[0,.2,0],.13,'#ff6a22',0,9);k.quad([-.09,.2,-.09],[-.09,.2,.09],[.09,.2,.09],[.09,.2,-.09],'#ff8a4a');k.tube([0,.2,0],[0,.62,0],.014,'#e8e4d0',0,4);k.quad([.01,.6,0],[.01,.44,0],[.22,.52,.02],[.22,.52,.02],'#ffd23f');k.quad([.22,.52,.02],[.22,.52,.02],[.01,.44,0],[.01,.6,0],'#ffd23f')},
  corda(k){for(let i=0;i<34;i++)k.tube([0,-i*.12,0],[0,-(i+1)*.12,0],.011,i%2?'#d8c79a':'#a88f5c',0,4)},
  gomoa(k){k.tube([0,0,0],[0,1,0],.011,'#d8c79a',0,5)},gomob(k){k.tube([0,0,0],[0,1,0],.011,'#a88f5c',0,5)},volta(k){k.ring(0,0,0,.17,.013,['#cdbb8c','#a0875a'],'y')},
  pelada(k){const R=rng(41),r=(a,b)=>a+R()*(b-a);{const n=8,a=[];for(const[y,e]of[[-1.7,.62],[-.7,.52],[-.22,.44],[-.02,.3],[.05,0]]){const l=[];for(let j=0;j<n;j++){const b=j/n*6.283,q=e*r(.8,1.2);l.push([Math.cos(b)*q,y+(e?r(-.04,.04):0),Math.sin(b)*q])}a.push(l)}for(let i=0;i<4;i++)for(let j=0;j<n;j++){const m=(j+1)%n;k.quad(a[i][j],a[i+1][j],a[i+1][m],a[i][m],[['#3a3f38','#434a3e'],['#4d5247','#565b4e'],['#66655a','#5b5c50'],['#7a776a','#6d6b5f']][i][j%2])}}},
  cacho(k){PECA.pelada(k);const R=rng(43),r=(a,b)=>a+R()*(b-a);for(let i=0;i<26;i++){const a=r(0,6.283),d=Math.sqrt(R())*.44,x=Math.cos(a)*d,z=Math.sin(a)*d,y=.03-Math.pow(d/.42,2)*.24,s=r(.055,.1),t=r(-.6,.6),c=['#8d8a80','#b9b4a4','#6f7168','#d9d3c0','#57605a'][i%5],n=6,p=[];for(let j=0;j<n;j++){const b=j/n*6.283;p.push([x+Math.cos(b)*s*(j%2?.8:1.25),y+Math.sin(b+t)*s*.75,z+Math.sin(b)*s*.8])}for(let j=0;j<n;j++)k.quad([x,y+s*.45,z],[x,y+s*.45,z],p[j],p[(j+1)%n],c)}}};
 // o navio tem corrimão: os braços passam por cima dele e o covo fica pendurado do lado de fora
 // alturas no mundo: onde a mão pega (y0), até onde traz (y1), o anel do covo e quanto falta erguer para passar da borda
 const mede=o=>{const G_=FP.casco(o.b)[1],y1=FP.campo.olho[1]-(FB().trilho?.16:.42),y0=y1-o.p,e=suave(clamp((o.t-o.d+BOR)/BOR,0,1));return{G_,y1,y0,e,anel:y0-.07-(o.n*o.p-veio(o)[0])+e*(FB().trilho?.12:clamp(G_+.5-y0,.15,.8))}};
 function peca(k,vao){if(!M)M={};if(!M[k]){const m=meshKit();PECA[k](m);const d=new Float32Array(m.V);M[k]={v:vao(d),n:d.length/12}}return M[k]}
 // as mãos, a corda e o covo na ponta. A corda molhada sobe reta até a mão que puxa, dobra para dentro e cai no rolo, no chão do barco
 function puxando(t,U,poe){const o=ob,F=BORDO.cena(t,U),C=U.C,b=B3[S.boat],w=FP.casco(o.b),m=mede(o),[d,n,u]=veio(o),e=BORDO.olho(b),dx=e[0]-o.b[0],dz=e[2]-o.b[2],l=Math.hypot(dx,dz)||1,ix=dx/l,iz=dz/l,cima=[C[1],C[4],C[7]],em=FP.W<FP.H?.7:1,
   dentro=(k,y,s=0)=>FP.casco([o.b[0]+ix*k+iz*s,y,o.b[2]+iz*k-ix*s]),z=dentro(FB().trilho?-.1:-.05+.47*m.e,o.b[1]),A=[z[0],m.anel,z[2]],puxa_=m.y0+traz(u)*o.p,T=.05+(m.e?m.anel+.17:puxa_+(m.y1-puxa_)*(n?1-suave(Math.min(1,u/.35)):0));
  // o rolo cresce com o que entrou
  const mais=(k,m,o)=>t.outra(peca(k,t.vao),m,o);
  const LAD=.8,ch=b.fy+.02,no=Math.min(7,1+Math.floor(d/.9));for(let i=0;i<no;i++)(i?mais:poe)('volta',t.mul(t.Rb,t.ry(i*1.9)),dentro(.42+(i%3-1)*.02,ch+.022*i,LAD+(i%2)*.025));
  // os pedaços da corda andam com ela: q conta gomos de 12 cm a partir da ponta
  const p0=[A[0],T,A[2]],p3=dentro(.42,ch+.022*no,LAD+.17),q1=dentro(.16,0,LAD*.3),p1=[q1[0],T+.1,q1[2]],q2=dentro(.4,0,LAD),p2=[q2[0],p3[1]+.45,q2[2]],B=k=>{const a=1-k;return[0,1,2].map(i=>a*a*a*p0[i]+3*a*a*k*p1[i]+3*a*k*k*p2[i]+k*k*k*p3[i])},L=[[0,p0]];for(let i=1;i<=14;i++){const c=B(i/14),a=L[i-1];L.push([a[0]+Math.hypot(...V_.sub(c,a[1])),c])}
  const onde=s=>{if(s<=0)return[A[0],T+s,A[2]];for(let i=1;i<L.length;i++)if(s<=L[i][0]){const a=L[i-1],c=L[i],k=(s-a[0])/(c[0]-a[0]||1);return a[1].map((v,j)=>v+(c[1][j]-v)*k)}return L[14][1]},mt=T-d,fim=L[14][0];let q=2*Math.floor(mt/.24);const y0=d+q*.12,baixo=y0-Math.max(m.anel,y0-4.08);
  if(y0>m.anel)t.outra({v:peca('corda',t.vao).v,n:Math.max(1,Math.ceil(baixo/.12))*24},[1,0,0,0,1,0,0,0,1],[A[0],y0,A[2]]);
  for(let i=0;i<24;i++,q++){const a=q*.12-mt,c=Math.min(fim,a+.12);if(a>=fim)break;const f=onde(a),g=onde(c),v=V_.sub(g,f),k=Math.hypot(...v);if(k<.004)continue;const y=v.map(x=>x/k),h=Math.abs(y[1])>.9?[1,0,0]:[0,1,0],x=V_.nor(V_.cruz(h,y));mais(q&1?'gomob':'gomoa',[...x,...v,...V_.cruz(x,y)],f)}
  if(m.anel>FP.agua(w[0],w[2]).y-.6)mais('covo',t.ry(FP.st.yaw+Math.atan2(ix,iz)+Math.sin(o.t*2.3)*.12*(1-m.e)),[A[0],m.anel-.38,A[2]]);
  // as mãos chegam de baixo; a que solta abre, desvia da corda e desce. X e Y levam a palma até a corda: sem isso só a ponta dos dedos encosta
  const vem=suave(clamp((o.t-o.w+.3)/.4,0,1));for(const k of[0,1]){const s=k?-1:1,pu=n%2==k,v=suave(Math.min(1,u/.84)),de=pu||m.e?0:Math.sin(v*Math.PI);let y=pu?puxa_:m.y1-v*o.p;if(m.e){const a=m.anel+(pu?.17:.07);y=y+(a-y)*Math.min(1,m.e*4)}
   const c=V_.add([A[0],y,A[2]],[C[0]*-s*.1*de-C[6]*.05*de,0,C[2]*-s*.1*de-C[8]*.05*de]),f=F.W(-s*.3*em,-.75,.35),g=c.map((a,i)=>f[i]+(a-f[i])*vem),ab=de>.15;const X=s*.029,Y=.017;F.mao([g[0]+C[0]*X+C[6]*Y,g[1],g[2]+C[2]*X+C[8]*Y],cima,[s*.86,0,.5],s,ab?.03:.016,ab?.05:.04,[-s*.34*em,FB().trilho?-.3:-.52,.12])}}
 const V_={add:(a,b)=>a.map((v,i)=>v+b[i]),sub:(a,b)=>a.map((v,i)=>v-b[i]),nor:a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cruz:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
 function desenha(t,U){const poe=(k,m,o)=>t.pinta(peca(k,t.vao),m,o);
  if(covoAqui()&&!(ob&&ob.k=='covo')){const x=S.covo.x-OFF.x,z=S.covo.z-OFF.z;if(Math.hypot(x,z)<FB().longe+160){const a=FP.agua(x,z),y=a.y,m=t.mul(t.rx(a.iz*.8),t.rz(-a.ix*.8));poe('boia',t.mul(m,t.ry(1.2+Math.sin(G.t*.4)*.3)),[x,y,z])}}
  if(ob&&ob.k=='covo'&&U&&ob.v)puxando(t,U,poe);
  const nv=nivelMar();for(const b of bancos){if(b.y-nv<-.7)continue;poe(resta(b)?'cacho':'pelada',t.ry(b.g),[b.x-OFF.x,b.y-nv,b.z-OFF.z])}}
 const malhaItem=()=>{const k=meshKit();gaiola(k);k.tube([.2,.4,.05],[-.12,.4,-.08],.05,'#ff6a22',0,8);k.tube([-.12,.4,-.08],[-.2,.4,-.11],.052,'#f6f1e2',0,8);return new Float32Array(k.V)};
 // ---------- Visor de fundo ----------
 let V=null;const RIT=[5,12];
 function visor(B,ti){const f=fundo(),cabo=f>28;if(cabo&&!prof()&&f>60){ti.textContent='Visor de fundo';B.append(el('p','','Aqui o fundo está longe demais: só se vê azul. Com o anzol profundo, uma câmera desce pelo cabo.'));V=null;return}ti.textContent=cabo?'Câmera no cabo, '+fmt(f)+' m':'Visor de fundo, '+f.toFixed(1).replace('.',',')+' m';
  const c=mk(220,150);c.id='visor';c.style.cssText='width:100%;height:auto;max-width:calc(56vh*1.47);margin:0 auto;display:block;image-rendering:pixelated';B.append(c);const R=rng((S.env+1)*977+Math.round(OFF.x/6)*31+Math.round(OFF.z/6)*17);
  V={t:0,px:.8,l:[],f,cabo,flash:0,sol:isNight()||cabo?0:1,R,ch:[],po:[],leg:''};for(let i=0;i<16;i++)V.ch.push([R()*220,R(),R()]);for(let i=0;i<26;i++)V.po.push([R()*220,R()*150,R()]);
  const leg=el('p','','');leg.id='vleg';leg.style.minHeight='1.3em';B.append(leg);const b=el('button','go','Fotografar');b.onclick=foto;B.append(b);B.append(el('p','','O que passa debaixo do barco. Alguns bichos só se conhecem assim: olhando. A foto boa é a de quando o bicho para e se vira para a luz; a melhor, a do instante em que ele brilha.'))}
 const luz=o=>o.mt>0&&o.mt<MOM.some?Math.min(1,o.mt/MOM.sobe,(MOM.some-o.mt)/(MOM.some-MOM.fim)):0;
 const nome=o=>VIDA.sabe(o.sp)?o.sp.n:'O que será?';
 function visto(o,fo){if(o.sp.modo!='observar')return;const nova=VIDA.avistou(o.sp.id,fo,VIDA.NOVA[o.sp.r]);if(nova){SND.win(o.sp.r);save()}}
 function foto(){if(!V)return;V.flash=1;SND.click();SND.toc(.8);let m=null;const em=o=>momento(o.mt,G.folga||0),vale=o=>(o.pg?0:900)+em(o)*400+o.w;for(const o of V.l)if(o.x>40&&o.x<180&&(!m||vale(o)>vale(m)))m=o;if(!m){V.leg='Só água. Espere passar alguma coisa.';V.lt=2.5;return}visto(m,true);V.leg=(VIDA.sabe(m.sp)?m.sp.n:'Ainda sem nome no álbum')+(m.sp.modo=='observar'?'. '+m.sp.f:'.');V.lt=6;const boa=em(m),c=m.pg?0:ECON.fotografou(m.sp,boa);if(!m.pg)V.leg+=[' Saiu de relance',' Boa foto',' No instante certo'][boa]+(c?': +'+fmt(c)+(c==1?' moeda.':' moedas.'):'.');m.pg=1}
 function tela(dt){const c=$('#visor');if(!c||!V)return;const v=V,x=c.getContext('2d'),W=220,H=150;v.t+=dt;v.flash=Math.max(0,v.flash-dt*3);if((v.lt=(v.lt||0)-dt)<0)v.leg='';
  if((v.px-=dt)<0&&v.l.length<5){v.px=RIT[0]+Math.random()*(RIT[1]-RIT[0]);const sp=passa({env:S.env,noite:isNight(),f:Math.max(3,v.f),prof:prof()});if(sp){const cm=sp.cm?ESPECIES.cm(sp,Math.pow(Math.random(),1.4)):sp.L,w=clamp(13+Math.pow(cm,.62)*2.1,14,104),chao=sp.d[0]>.7||'cko'.includes(sp.tipo),d=Math.random()<.5?1:-1,dz=Math.random();v.l.push({sp,w,d,dz,x:d>0?-w:W+w,y:chao?H-20-dz*8-w*.12:28+Math.random()*(H-78),v:(chao?7:15)*(1.25-dz*.5)*(1-Math.min(.45,w/260)),p:Math.random()*6,chao,vi:0,mx:70+Math.random()*80,mt:0})}}
  const A=v.cabo?'#0c2436':E.w[0],D=v.cabo?'#04090f':E.w[1],no=v.sol?0:v.cabo?0:.55;for(let y=0;y<H;y++){x.fillStyle=mix(mix(A,D,y/H*.85),'#050b14',no);x.fillRect(0,y,W,1)}
  if(v.sol){x.fillStyle='rgba(255,255,230,.09)';for(let i=0;i<4;i++){const a=22+i*52+Math.sin(v.t*.5+i)*7;x.beginPath();x.moveTo(a,0);x.lineTo(a+16,0);x.lineTo(a-6,H);x.lineTo(a-34,H);x.fill()}}
  for(let q=0;q<W;q++){const h=17+Math.sin(q*.05)*4+Math.sin(q*.13)*2;x.fillStyle=mix(mix(E.bed[0],D,.35),'#050b14',no);x.fillRect(q,H-h|0,1,h+1);if(q%5==0){x.fillStyle=mix(mix(E.bed[1],D,.4),'#050b14',no);x.fillRect(q,(H-h+4+q%9)|0,3,1)}}
  for(const[a,b,e]of v.ch){const h=6+b*20,cor=mix(mix(E.weed[e>.5?1:0],D,.4),'#050b14',no);if(e>.35)for(let q=0;q<h;q++){x.fillStyle=cor;x.fillRect(Math.round(a+Math.sin(v.t*1.1+q*.22+a)*q*.09),H-15-q,2,1)}else{x.fillStyle=mix(mix(E.bed[1],'#8a8f8a',.4),D,.4+no*.4);x.fillRect(a|0,(H-15-b*6)|0,6+b*9|0,8);x.fillRect((a+2)|0,(H-17-b*6)|0,3+b*6|0,3)}}
  v.l.sort((a,b)=>b.dz-a.dz);for(const o of v.l){if(o.mt||(o.x-o.mx)*o.d>=0)o.mt+=dt;const g=luz(o);o.x+=o.d*o.v*dt*(1-g*.95);o.p+=dt*(o.chao?3:7)*(1-g*.7);const s=sprite(o.sp,o.w,false)[Math.floor(o.p)%4].cv;x.save();x.globalAlpha=1-o.dz*.45;x.translate(Math.round(o.x),Math.round(o.y+(o.chao?0:Math.sin(o.p*.22)*3)));if(o.d<0)x.scale(-1,1);if(g){x.translate(0,-(o.chao?4:2)*g);x.rotate(-(o.chao?.1:.16)*g);x.scale(1+.12*g,1+.12*g)}x.drawImage(s,-s.width/2|0,-s.height/2|0);if(g){x.globalCompositeOperation='lighter';x.globalAlpha*=.6*g;x.drawImage(s,-s.width/2|0,-s.height/2|0)}x.restore();if(o.mt>MOM.brilha[0]&&o.mt<MOM.brilha[1]){const k=Math.sin((o.mt-MOM.brilha[0])/(MOM.brilha[1]-MOM.brilha[0])*Math.PI),r=2+Math.round(k*5),a=Math.round(o.x+o.d*o.w*.2),b=Math.round(o.y-Math.min(10,s.height*.2)-(o.chao?4:2));x.fillStyle='rgba(255,255,240,'+(.35+.65*k).toFixed(2)+')';x.fillRect(a-r,b,2*r+1,1);x.fillRect(a,b-r,1,2*r+1);x.fillRect(a-1,b-1,3,3)}if(o.x>60&&o.x<160){o.vi+=dt;if(o.vi>1.1&&!o.ok){o.ok=1;visto(o,false);if(v.lt<=0){v.leg=nome(o);v.lt=4}}}}v.l=v.l.filter(o=>o.x>-o.w-6&&o.x<W+o.w+6);
  x.fillStyle='rgba(230,245,240,.5)';for(const p of v.po){p[1]-=dt*(2+p[2]*4);p[0]+=Math.sin(v.t+p[2]*9)*dt*3;if(p[1]<0)p[1]=H;x.fillRect(p[0]|0,p[1]|0,1,1)}
  if(!v.sol){const g=x.createRadialGradient(W/2,H/2,18,W/2,H/2,92);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,5,10,.82)');x.fillStyle=g;x.fillRect(0,0,W,H)}
  if(v.flash>0){x.fillStyle='rgba(255,255,255,'+(v.flash*.75).toFixed(2)+')';x.fillRect(0,0,W,H)}
  // o vidro é redondo: o resto é o balde por dentro
  for(let y=0;y<H;y++){const k=Math.sqrt(Math.max(0,1-Math.pow((y-H/2)/(H/2-3),2)))*(W/2-26);x.fillStyle='#16262c';const a=W/2-k|0;x.fillRect(0,y,a,1);x.fillRect(W-a,y,a+1,1);x.fillStyle='#5f777d';x.fillRect(a,y,2,1);x.fillRect(W-a-2,y,2,1)}
  const e=$('#vleg');if(e&&e.textContent!=v.leg)e.textContent=v.leg}
 // ---------- Linhas no painel de iscas ----------
 const ondeEsta=()=>{const c=S.covo;if(c.e!=S.env)return noLugar(ENVS[c.e].n);const x=c.x-OFF.x,z=c.z-OFF.z,d=Math.hypot(x,z);return d<12?'bem aqui':'a '+fmt(Math.round(d/10)*10||10)+' m, para '+['o norte','o nordeste','o leste','o sudeste','o sul','o sudoeste','o oeste','o noroeste'][((Math.round(Math.atan2(x,z)/.7854)%8)+8)%8]};
 const BUSCA=40;function linhas(){if(has('covo')){if(S.covo){const h=Math.max(0,Math.floor(agora()-S.covo.h)),perto=covoAqui()&&(!fpOn()||doCasco(S.covo.x-OFF.x,S.covo.z-OFF.z)<REACH);row(show(icon('covo'),4),'<b>Covo na água</b><p>Está '+ondeEsta()+', há '+(h<1?'menos de uma hora':h==1?'uma hora':h+' horas')+'. Isca: '+BAITS[S.covo.i].n.toLowerCase()+'.</p>',perto?'Puxar':'Mandar buscar vazio, '+BUSCA,()=>{if(perto){close_();puxaCovo()}else if(S.coins>=BUSCA){S.coins-=BUSCA;S.covo=null;SND.coin();save();render()}},!perto&&S.coins<BUSCA,false,perto)}
   else{const w=porque();row(show(icon('covo'),4),'<b>Covo</b><p>'+(w||(S.env==2||S.env==3?'Aqui entra peixe pequeno de fundo.':'Pega caranguejo, siri, lagosta e polvo.')+' Leva a isca em uso e trabalha sozinho; à noite rende mais.')+'</p>','Largar aqui',()=>{close_();larga()},!!w,false,!w)}}
  if(has('visor'))row(show(icon('visor'),4),'<b>Visor de fundo</b><p>Olhe o que nada embaixo do barco.</p>','Olhar',()=>{SND.click();G.modal='visor';render()},false,false)}
 // save: o que não for do formato certo sai; bicho que ficou no meio do caminho vai para o balde
 function conserta(s,sp){const c=s.covo;if(!c||typeof c!='object'||![c.x,c.z,c.h,c.s,c.f].every(Number.isFinite)||!(c.e>=0&&c.e<ENVS.length&&c.e%1==0))s.covo=null;else{if(!BAITS[c.i])c.i='minhoca';if(!isFinite(c.l))c.l=.6;if(!(c.g>0&&c.g<=1))c.g=1;if(!Number.isFinite(c.o))delete c.o}
  if(!s.cata||typeof s.cata!='object'||Array.isArray(s.cata))s.cata={};for(const k in s.cata)if(!Array.isArray(s.cata[k])||!s.cata[k].every(Number.isFinite))delete s.cata[k];
  if(Array.isArray(s.pote))for(const b of s.pote)if(b&&sp[b.id]&&isFinite(b.kg)&&b.kg>0)s.balde.push({id:b.id,q:+b.q||0,sh:false,kg:b.kg,p:b.p>0?b.p:1});s.pote=null}
 return{ISCA,MAX,DIA,POR,TOCA,TETO,PUXO,veio,sor,noite,escuro,quem,conteudo,sobra,tirou,MOM,momento,valor,puxa,passa,conserta,larga,puxaCovo,alvos,usa,quadro,desenha,tela,painel,visor,linhas,fecha,malhaItem,cachos,porque,seco,get ocupa(){return ocupa()},get maos(){return!!ob&&ob.k=='covo'},get ob(){return ob},get V(){return V}}})();
if(typeof module!='undefined')module.exports=COLETA;
