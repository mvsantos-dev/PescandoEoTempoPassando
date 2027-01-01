// Pesca nova: da isca na água ao peixe no barco. Junta mordida.js (antes da fisgada) e briga.js (depois) com a vara, o mar e a tela.
// Vale em todos os lugares, para toda espécie de modo 'pesca' ou 'solta': quem mora ali sai de quem(), como cada uma morde e briga sai de perfis.js.
// A pesca antiga continua em jogo.js. PESCA.on diz qual das duas vale; nas duas, G.st usa os mesmos nomes.
// O jogador só mexe em quatro coisas: vara (PESCA.vara), carretel (G.held), freio (PESCA.freio) e fisgada (PESCA.fisga). Mouse, teclado, toque e celular chamam só isso.
const PESCA=(()=>{
 const sv=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},gira=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const LINHA=['sink','nibble','bite','fight'],DEVAGAR=.55,CHEIO=1.7,RAPIDO=2.6,VOLTA=.7;   // recolher com a isca na água, em m/s: no começo, com a mão no ritmo e com dois toques; metros de linha por volta da manivela (ajuste do jogo)
 const ELM=.62,EL0=.02,EL1=1.25,LADO=.95;                                                        // altura da vara (meio, mínimo, máximo) e abertura para os lados, em radianos
 const ELI=1.02;                                                                                // esperando a mordida ela não sobe mais que isto: é na ponta que se lê o peixe, então a ponta tem de caber na tela
 let W=300,H=200;                                                                              // tamanho da imagem em primeira pessoa, atualizado a cada desenho
 let M=null,B=null,I=null,r=null,arma=false,V={el:ELM,l:0,ael:ELM,al:0,q:13},fr=.25,dz=0,ev=[],perda=null,rede=null,conves=null,treino=null,de=null,la=null,pend=null,P={y:0,v:0},clk=0,cat=0,puxou=0,olha=0,toque2=0,rapido=false,seg=false,lic=0,rit=0,giro_=0,rastro=0,ficha={},noVerde=0,enxame=null;
 // ligada de saída, também para quem já tinha partida: S.pn marca que isso já foi feito e que daí em diante vale a escolha da pessoa
 const on=()=>{if(!S.pn){S.pn=1;S.pesca=1}return!!S.pesca&&fpOn()},ativa=()=>on()&&(LINHA.includes(G.st)||G.st=='deck');
 const eq=()=>({b:BITOLAS[S.eq[0]],a:ACOES[S.eq[1]],c:CHUMBOS[S.eq[2]],m:MATERIA[TRALHA.jeito().m]}),morde=sp=>!!sp&&(sp.modo=='pesca'||sp.modo=='solta');
 // equipamento em uso: o melhor da loja ou, se a pessoa quiser, um mais leve (S.cl). Linha e vara de marlim rasgam a boca de peixe miúdo
 const teto=()=>Number.isInteger(S.cl)?clamp(S.cl,0,5):5,usa=i=>Math.min(clamp(i|0,0,5),teto()),passoF=q=>q*(usa(S.line)?clamp(fr/.25,.3,1):1);   // passoF: em linha grossa, freio frouxo pede passo miúdo
 const sente=k=>{if(ev.length<12)ev.push(k)};

 // ---------- Vara e freio ----------
 // el e l de -1 a 1: onde o jogador quer a vara. Ela vai atrás depressa, mas com peso
 function vara(l,el){V.q=13;V.al=clamp(l,-1,1);V.ael=el>0?ELM+(EL1-ELM)*Math.min(1,el):ELM+(ELM-EL0)*Math.max(-1,el)}
 // celular: e é a altura da mão em radianos, a partir de onde ela descansa. Vai direto, sem o peso que o mouse precisa
 function punho(l,e){V.q=45;V.al=clamp(l,-1,1);V.ael=clamp(ELM+e,EL0,EL1)}
 function anda(dt){const k=1-Math.exp(-dt*V.q);V.el+=clamp(((I?Math.max(EL0,Math.min(V.ael,ELI)-(jig()&&!I.seco?JIG.baixa:0))+toque():V.ael)-V.el)*k,-7*dt,7*dt);V.l+=clamp((V.al-V.l)*k,-7*dt,7*dt)}
 function freio(q,daqui=true){const a=fr;fr=clamp(q,.03,.95);if(B)B.freio=fr*B.lim0;if(daqui&&fr!=a)dz++;const d=Math.floor(fr*20)-Math.floor(a*20);if(d&&daqui)SND.dente(fr);return fr!=a}

 // ---------- Lugar ----------
 // fundo em metros: canal fundo, raso perto de raiz e pedra. Sobe e desce com a maré
 // fora da baía são E.pf metros de linha, que valem os E.m metros de verdade (ESPECIES.real), com relevo largo e manso. Lago e rio têm fundura própria (ajuste do jogo)
 function fundo(x,z){if(MARGEM.on)return Math.max(.3,MARGEM.fundo(x,z)-RELEVO.alto(x+OFF.x,z+OFF.z));const X=x+OFF.x,Z=z+OFF.z;if(S.env>1)return RELEVO.fundo(X,Z);
  let f=E.id=='mangue'?6:8;if(FB().remo){for(const p of LUGAR.pontos)if(p.tipo=='canal')f+=3.4*(1-sv(5,19,Math.hypot(X-p.x,Z-p.z)));for(const c of LUGAR.coisas)f=Math.min(f,1.5+Math.max(0,Math.hypot(X-c.x,Z-c.z)-c.rc)*.5)}return Math.max(1.3,f+(tide.h||0)*.5)}
 // chão descoberto: quanto ele está acima da água, em metros, e se é duro (pedra, gelo, cais) ou lama. null onde há água para a isca. Na baía a maré baixa descobre a lama; fora dela, a terra é a de cenarios.js
 function seco(x,z,m=.15){const X=x+OFF.x,Z=z+OFF.z;if(MARGEM.on){if(MARGEM.fundo(x,z)>m)return null;const d=TERRA.solido(X,Z);return{y:d?0:clamp(BAIA.chao(X,Z)-(tide.h||0),0,3),duro:d}}
  if(!(S.env>1)||typeof CENARIO=='undefined')return null;const f=CENARIO.fundo(X,Z);return f===null||f>m?null:{y:clamp(-f,0,12),duro:true}}
 const PEDRA=/recife|caribe|indico|pacifico|medit|africa|japao|norte/;
 // perto de naufrágio ou laje vale como pedra (relevo.js)
 const lugar=(x,z)=>{const l=lugar0(x,z),a=RELEVO.abrigo(x+OFF.x,z+OFF.z);return a?{...l,pedra:Math.max(l.pedra,a)}:l};
 function lugar0(x,z){if(MARGEM.on)return MARGEM.lugar(x,z);if(S.env>1)return{mangue:E.id=='rio'?.3:0,pedra:PEDRA.test(E.id)?.6:.2,canal:.5};const o={mangue:0,pedra:0,canal:0},X=x+OFF.x,Z=z+OFF.z;if(FB().remo){for(const c of LUGAR.coisas){const k=c.k=='junco'?'mangue':c.k;o[k]=Math.max(o[k],1-sv(3,13,Math.hypot(X-c.x,Z-c.z)))}for(const p of LUGAR.pontos)if(p.tipo=='canal')o.canal=Math.max(o.canal,1-sv(6,20,Math.hypot(X-p.x,Z-p.z)))}else o.canal=.5;return o}
 // Quem pode estar em (x,z): [[espécie, peso], ...] para ESPECIES.escolhe. y: fundura da isca em metros do jogo; sem ela, a coluna toda. Mesmos fatores de weights() em jogo.js
 function quem(x,z,y){if(RELEVO.protegido(x+OFF.x,z+OFF.z)||seco(x,z))return[];const l=lugar(x,z),k=['mangue','pedra','canal'].sort((a,b)=>l[b]-l[a])[0],f=fundo(x,z),am=(has('amuleto')?1.5:1)*(G.hot?1.5:1),cl=1+(S.clean[E.id]||0)*.04,de=S.env==0?(MARGEM.on?MARGEM.cor.peixe:SPOTS[S.spot].boost)||{}:{},m=v=>E.pf?ESPECIES.real(E,v):v;
  const o={env:S.env,noite:isNight(),chuva:sky.r,fundo:has('fundo'),lugar:S.env<2&&l[k]>.35?k:undefined};if(E.pf||S.env<2){o.lamina=m(Math.max(f,1.5));if(y!==undefined)o.y=Math.min(m(y),o.lamina)}
  return ESPECIES.naAgua(o).map(([p,q])=>[p,q*(p.r>=2?am*cl:1)*(de[p.id]||1)*(p.r?LUGAR.k.r:1)*LUGAR.peso(p)*RELEVO.atrai(p,x+OFF.x,z+OFF.z)])}
 // as três primeiras têm tamanhos próprios (portes em dados.js); as outras, os do peixe de verdade
 const kgDe=sp=>{if(PERFIL(sp.id).auto)return+ESPECIES.peso(sp,ESPECIES.sorteia()).toPrecision(4);const p=PEIXE[sp.id].portes,u=Math.random();return+(u<.42?rnd(p[0]*1.2,p[1]):u<.88?rnd(p[1],p[2]):p[2]+(p[3]-p[2])*Math.pow(Math.random(),1.8)).toFixed(2)};
 const novo=(x,z,y)=>{const sp=ESPECIES.escolhe(quem(x,z,y));return sp?{sp:sp.id,kg:kgDe(sp),env:S.env,fuga:null}:null};
 // quem mora em cada pedaço de água (12 m). Fica guardado na sessão: insistir no mesmo lugar é falar com os mesmos peixes
 const casa=new Map(),chave=(x,z)=>S.env+'/'+S.spot+'/'+Math.round((x+OFF.x)/12)+'/'+Math.round((z+OFF.z)/12);
 // prova: {vivos()} de provas.js. Num experimento só existem os peixes da lista dele, e nada de siri, galho ou onda puxando
 let prova=null;
 function moradores(x,z){if(prova)return prova.vivos();if(seco(x,z))return[];const X=x+OFF.x,Z=z+OFF.z,k=chave(x,z);let c=casa.get(k);
  if(!c||c.t<G.t-600){const n=3+Math.round(3*Math.min(1.4,LUGAR.k.n)*Math.random()+.4+2*RELEVO.abrigo(X,Z));c={t:G.t,l:[]};for(let i=0;i<n;i++){const p=novo(x,z);if(p)c.l.push(p)}casa.set(k,c)}
  // o que escapou continua por aqui, maior e com o seu anzol
  const f=S.fuga.filter(f=>f.e==S.env&&f.s==(S.env?0:S.spot)&&Math.hypot(f.x-X,f.z-Z)<15).sort(antes).slice(0,4).map(f=>({sp:f.sp,kg:cresce(f),env:S.env,fuga:f,apr:LENDAS.aprendeu(f,S.bait,Math.atan2(x,z),(Date.now()-f.t)/36e5)}));
  c.l=c.l.filter(p=>!p.foi);return[...LENDAS.mora(X,Z),...f,...c.l].slice(0,8)}
 // os mesmos moradores, com lugar e fundura (m de verdade), para o sonar. Com a isca na água, quem está em volta dela é o cardume de mordida.js
 // r (até 30 m): quem quer ver mais longe que os 9 quadrados de sempre. Os de fora nascem um por chamada, para não sortear todos no mesmo quadro. Quem tem história (fuga, lenda) vale em mais de um quadrado: de longe não conta, senão apareceria repetido
 const ANEL=[];for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)ANEL.push([i,j,Math.abs(i)>1||Math.abs(j)>1]);ANEL.sort((a,b)=>a[2]-b[2]||(a[2]?Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]):0));
 function vizinhos(X,Z,r){const l=[],m=(v,f,x,z)=>RELEVO.nado(x,z,v,f),t=G.t,D=S.view?fundo(X-OFF.x,Z-OFF.z):0,perto=r||3+m(D,D,X,Z)*.18;if(!S.view)return l;if(casa.size>400)casa.delete(casa.keys().next().value);
  if(B&&!B.ar)l.push({X:B.p[0]+OFF.x,Z:B.p[2]+OFF.z,p:m(Math.max(.3,-B.p[1]),fundo(B.p[0],B.p[2]),B.p[0]+OFF.x,B.p[2]+OFF.z),kg:B.kg,o:B});else if(I&&M){
   // mordida.js sabe a que distância da isca cada um está e em que altura da água ele anda. Isca na altura dele: está em volta dela, a d metros. Fora da altura: ele fica na dele, e a tela mostra isso
   const q=I.dp/Math.max(I.f,.3),jg=jig(),IX=I.x+OFF.x,IZ=I.z+OFF.z;for(const s of M.peixes){const e=s.e,[a,b]=no(s,s.d),y=jg?[MORDIDA.altura(s)]:s.y!=null&&e.auto?[s.y-.1,s.y+.1]:e.fundo?[1-.4/Math.max(I.f,.5),1]:e.fx||[.26,.76];l.push({X:a,Z:b,p:clamp(m(clamp(jg?y[0]:clamp(q,y[0]+s.vai,y[1]+s.vai),0,1)*I.f,I.f,IX,IZ)+Math.sin(s.a*3+s.lar*9)*s.d*.45,.4,Math.max(.4,m(I.f,I.f,IX,IZ)-.15)),kg:s.kg,o:s})}}
  const k0=I?chave(I.x,I.z):'';let um=1;for(const[i,j,fora]of ANEL){if(fora&&(!r||prova))break;const x=(Math.round(X/12)+i)*12,z=(Math.round(Z/12)+j)*12,k=chave(x-OFF.x,z-OFF.z);if(k==k0)continue;if(fora){if(Math.hypot(x-X,z-Z)>perto+10)continue;const c=casa.get(k);if(!c||c.t<t-600){if(!um||seco(x-OFF.x,z-OFF.z))continue;um=0}}
   moradores(x-OFF.x,z-OFF.z).forEach((p,n)=>{if(fora&&p.fuga)return;const c=PERFIL(p.sp).casa,a=RELEVO.ac(x,z,n),b=RELEVO.ac(z,x,n+9),w=.1+.25*b,u=x+(a-.5)*12+Math.sin(t*w+n)*1.2,v=z+(b-.5)*12+Math.cos(t*w*.8+n)*1.2;if(Math.hypot(u-X,v-Z)>perto)return;
   // a fundura é a do chão onde o peixe está, não a de onde o barco está: senão ele subiria quando o barco passa por cima de um casco
   const f=fundo(u-OFF.x,v-OFF.z);l.push({X:u,Z:v,p:m(clamp(f*(c===undefined?.7:c)+Math.sin(t*.2+n)*.3,.4,Math.max(.4,f-.25)),f,u,v),kg:p.kg,o:p})})}return l}
 // a isca como o sonar a vê: lugar no mundo, fundura em metros de verdade e força do eco. null sem isca na água. Anzol, chumbo e isca devolvem pouco som (ajuste do jogo)
 const naAgua=()=>on()&&I&&!I.seco?{x:I.x+OFF.x,z:I.z+OFF.z,p:RELEVO.nado(I.x+OFF.x,I.z+OFF.z,I.dp,I.f),eco:jig()?.5:viv()&&!I.vz?.35:.28}:null;
 // de tempos em tempos passa alguém que anda na altura em que a isca está: em lugar fundo, quem espera no meio da água não fica falando só com peixe de fundo
 function visita(){if(prova||jig()&&Math.random()>.35)return;const p=viv()&&!I.vz&&Math.random()<MORDIDA.VIVA.chama&&cacador()||novo(I.x,I.z,I.dp),c=casa.get(chave(I.x,I.z));if(!p)return;if(c){c.l=c.l.filter(q=>!q.foi);if(c.l.length>5)c.l.shift();c.l.push(p)}
  // quem já está por perto continua, com o medo e a vontade que tinha. Com a água cheia, vai embora o mais distante
  const ja=M.peixes,v=ja.filter(f=>!f.fuga&&!f.vem).sort((a,b)=>b.d-a.d)[0];M.povoa([...(ja.length>5&&v?ja.filter(f=>f!=v):ja).map(f=>({sp:f.sp,kg:f.kg,env:S.env,fuga:f.fuga,yj:f.yj})),...alturas([{...p,y:jig()?undefined:I.dp/I.f}])])}
 // quem escapou vem antes de quem foi solto; depois, os maiores. A lista guarda 14: sobra para os que menos fazem falta
 const antes=(a,b)=>(b.n>0)-(a.n>0)||b.kg-a.kg;
 function lembra(f){S.fuga.unshift(f);if(S.fuga.length>14){const p=S.fuga.slice(1).sort(antes).pop();S.fuga=S.fuga.filter(x=>x!=p)}}
 const cresce=f=>{const h=Math.max(0,Date.now()-f.t)/36e5;return +Math.min(PEIXE[f.sp].portes[3]*1.15,f.kg*(1.03+.03*Math.sqrt(h))).toFixed(2)};

 // ---------- Isca viva ----------
 // Um peixe pequeno que a própria pessoa pegou (balde.js guarda, S.viva é o do anzol). Ele nada num círculo, puxa de leve e cansa. Quando um caçador chega a menos de 4 m (r.nervo, de mordida.js) as batidas aceleram de 1,2 para 5 por segundo e ele corre para os lados: se treme, há peixe
 // viv: a isca do anzol, se está viva. isk: o que ela vale agora; morta, é sardinha fresca naquele arremesso. ate: até que fundura a isca desce sozinha
 const viv=()=>S.bait=='viva'&&S.viva&&S.viva.v>0?S.viva:null,isk=()=>S.bait!='viva'?S.bait:viv()?'viva':'sardinha',ate=()=>viv()&&!I.vz?Math.max(.3,S.cos?I.f-.4:I.f*.5):I.f;
 // [no nariz, nas costas]. vive: segundos na água; anda: velocidade que ela aguenta, em m/s; custa: segundos para morrer 1 m/s acima disso. Tudo ajuste do jogo
 const VIV={vive:[480,300],anda:[1.8,.5],custa:[20,30],raio:1.25};
 // passa por perto alguém que comeria esta isca: gosta de peixe e pesa dez vezes mais
 function cacador(){const m=S.viva.kg*MORDIDA.VIVA.vezes,q=quem(I.x,I.z,I.dp).filter(([p])=>p.kg[1]>=m&&MORDIDA.gosta(p.id,S.env,'viva')>=MORDIDA.VIVA.gosto);if(q.length)for(let i=0;i<12;i++){const sp=ESPECIES.escolhe(q),kg=sp?kgDe(sp):0;if(kg>=m)return Math.random()<MORDIDA.raro(sp.v*RMUL[sp.r]*1.14,ECON.ref(S.env))?{sp:sp.id,kg,env:S.env,fuga:null}:null}return null}
 // arremesso forte machuca, e às vezes ela se solta no ar. A vara de fibra de vidro perdoa (TRALHA.jeito().viva)
 function lancada(f,j){const p=clamp((1-j.viva)/.15,0,1);Object.assign(I,{vz:0,nf:rnd(1),tr:0,tb:-9,ng:rnd(6.28),nl:Math.random()<.5?-1:1,ox:0,oz:0,nv:0,vr:0});if((G.pw||0)<=.6||!p)return;f.v=Math.max(0,f.v-.4*p);
  if(Math.random()<.15*p){I.vz=1;M.perde();const g=rnd(6.28);SIN.anel(I.x+OFF.x,I.z+OFF.z,.35,1,.5);SIN.poe(SIN.SOMBRA,I.x+OFF.x,I.z+OFF.z,{r:compr(f.kg)*.9,along:.5,giro:Math.PI/2-g,vx:Math.sin(g)*1.4,vz:Math.cos(g)*1.4,d:1.3,a:.7})}}
 function nada(dt){I.tr=I.nv=0;const f=viv();if(!f||I.vz||!M)return;const c=S.cos?1:0,n=r?r.nervo:0,presa=!!r&&!r.falso&&/leva|belisca/.test(r.st);
  f.v=Math.max(0,f.v-dt/VIV.vive[c]-dt*Math.max(0,(I.vr||0)-VIV.anda[c])/VIV.custa[c]);if(!f.v||presa)return;
  const k=.55+.45*f.v,a=I.nf,X=I.x+OFF.x,Z=I.z+OFF.z;I.nf+=dt*(1.2+3.8*n)*(.7+.3*f.v);const u=I.nf%1;I.tr=u<.5?(.13+.42*n)*k*clamp(Math.sqrt(f.kg/.08),.7,1.7)*Math.sin(Math.PI*u/.5)**2:0;
  if(Math.floor(I.nf)>Math.floor(a)){I.tb=G.t;SND.rabo(.2+.8*n);if(n>.3)SIN.anel(X,Z,.2+.16*n,.8,.45);
   // rasa e com medo: espirra água na tona
   if(n>.45&&I.dp<1.6){SIN.espuma(X,Z,.16+.1*n,.8,.6);for(let i=0;i<4+5*n;i++)FP.pinga([I.x,.03,I.z],[rnd(-.7,.7),rnd(.6,1.7),rnd(-.7,.7)],.35);SND.agua(.1+.12*n)}}
  if(I.solta)return;
  // de um lado para o outro num raio de pouco mais de um metro; perto do barco, para fora
  const v=(.26+1.05*n)*k;I.ng+=dt*(.6*I.nl+4.4*n*Math.sin(I.nf*2.3));if(G.D<4.5)I.ng+=gira(G.az-I.ng)*Math.min(1,dt*2);else if(Math.hypot(I.ox,I.oz)>VIV.raio)I.ng+=gira(Math.atan2(-I.ox,-I.oz)-I.ng)*Math.min(1,dt*3);
  const x=Math.sin(I.ng)*v*dt,z=Math.cos(I.ng)*v*dt;I.ox+=x;I.oz+=z;I.x+=x;I.z+=z;I.nv=v}
 const ESTADO=v=>v>.7?'Está esperta.':v>.4?'Já cansou um pouco.':v>.15?'Está cansada.':'Quase não nada mais.',foto_=f=>show(sprite(SP[f.id],24)[0].cv,1.5);
 const viva={
  // f: item do balde, ou o que acabou de sair da água. A que estava no anzol e não coube no viveiro volta para a água
  isca(f){const v=BALDE.iscar(S,f);if(v!==false)ECON.sinal('iscou');if(v){const a=FP.look.y+FP.st.yaw,x=Math.sin(a)*2.6+OFF.x,z=Math.cos(a)*2.6+OFF.z;SND.plop();SIN.anel(x,z,.5,1.2,.7);toast('A isca que estava no anzol voltou para a água.')}return v!==false},
  // as batidas dela para o celular: cada uma dura um instante, com a força do nervoso
  get pulso(){return I&&I.tr!==undefined&&G.t-I.tb<.12&&viv()?+(.08+.87*(r?r.nervo:0)).toFixed(2):0},get v(){return viv()},
  lado(){return S.cos?['nas costas','Ela desce até perto do fundo. Vive uns 5 minutos na água e não aguenta ser puxada.']:['no nariz','Ela fica do meio da água para cima. Vive uns 8 minutos e aguenta ser puxada devagar.']},
  troca(){S.cos=S.cos?0:1},
  // linhas da janela "Escolher isca"
  janela(){const ag=!!(I||B),n=BALDE.viveiro(S),linha=(f,t,bt,fn,on,x='')=>row(foto_(f),'<b>'+t+': '+SP[f.id].n.toLowerCase()+', '+kgT(f.kg)+'</b><p>'+ESTADO(f.v===undefined?1:f.v)+x+'</p>',bt,()=>{SND.click();fn()},on||ag,on,!on),poe=f=>{viva.isca(f);save();close_();dock()};
   if(S.viva&&S.viva.v>0){const e=linha(S.viva,'Isca viva',S.bait=='viva'?'Em uso':'Usar',()=>{S.bait='viva';close_()},S.bait=='viva'),b=el('button','','Soltar');b.disabled=ag;b.onclick=()=>{S.viva=null;if(S.bait=='viva')S.bait='minhoca';SND.plop();save();render();dock()};e.append(b);e.style.gridTemplateColumns='auto minmax(0,1fr) auto auto';
    const[l,x]=viva.lado();row(icone('limpo'),'<b>Anzol na isca viva: '+l+'</b><p>'+x+'</p>','Trocar',()=>{SND.click();viva.troca();save();render()},ag)}
   if(n)S.viv.forEach((f,i)=>linha(f,'No viveiro ('+(i+1)+' de '+n+')','Iscar',()=>poe(BALDE.tiraVivo(S,i))));
   for(const f of S.balde)if(BALDE.vivo(S,f,CLIMA.agora)&&BALDE.iscavel(f))linha({...f,v:1},'Vivo no balde','Iscar',()=>{S.balde=S.balde.filter(x=>x!=f);poe(f)})},
  // o viveiro não atravessa de uma água para outra, e no barco menor cabem menos: o que foi para o balde e o que voltou para a água
  sobrou(o,viagem){const a=o.balde.length,b=o.solto.length,n=a+b;if(!n)return;const q=(k,u,v)=>k==1?u:k+v,t=a&&b?q(a,'Um foi',' foram')+' para o balde e '+q(b,'um voltou',' voltaram')+' para a água.':a?(n==1?'Ele foi':'Foram todos')+' para o balde.':(n==1?'Ele voltou':'Todos voltaram')+' para a água.',f=[...o.balde,...o.solto].sort((x,y)=>y.kg-x.kg)[0];
   ficha=null;anota({sp:f.id,kg:f.kg,m:'viveiro',n,v:viagem?1:0,x:t});avisa((viagem?'Peixe vivo não vai de uma água para outra. ':FB().viveiro?'O viveiro deste barco é menor. ':'Este barco não leva viveiro. ')+t)}};

 // ---------- Jig ----------
 // Metal pesado que desce em pé, debaixo da ponta da vara, e trabalha subindo e descendo. Parar: botão. Toque: a vara para cima e de volta, ou um aperto curto. Descer mais: E.
 // desce: m/s com cada chumbo. peso: o que ele pesa na ponta, em newtons, aumentado para se ver. pende: quanto por segundo ele volta para debaixo da ponta. alto, sobe e desceV: o toque pronto, em metros e segundos. curto: até quantos segundos o aperto é toque e não recolher. puxa: a ponta subindo a isto, em m/s, depois da batida, é a fisgada. baixa: a vara trabalha mais deitada, em radianos, para a ponta caber na tela e ter para onde subir. Tudo ajuste do jogo
 const JIG={desce:[1.6,2,2.4,2.8],peso:[3.2,4.2,5.2,6.5],pende:[.12,.15,.18,.22],alto:.5,sobe:.45,volta:.6,curto:.25,puxa:.6,baixa:.24};
 const jig=()=>S.bait=='jig';
 // quanto o toque pronto levanta a vara agora, em radianos
 const toque=()=>{const t=I.tp;return t>=0?I.tA*(sv(0,JIG.sobe,t)-sv(JIG.sobe+.04,JIG.sobe+JIG.volta,t)):0};
 // dá um toque pronto. Devolve se o aperto era para isso: com peixe no metal, não é
 function toca(){if(!jig()||!I||I.seco||I.solta||G.modal||M.certa||r&&r.falso)return false;if(!(I.tp>=0&&I.tp<JIG.sobe+.12)){I.tp=0;I.tA=clamp(JIG.alto/(ROD.L*Math.max(.3,Math.cos(V.el))),.2,.38)}return true}
 // o pé da linha: debaixo da ponta da vara, ou rente ao casco quando a ponta está por cima do barco
 const foraDe=a=>borda(B3[S.boat],[0,0,0],noBarco([Math.sin(a)*30,0,Math.cos(a)*30]))+.45;
 function pe(R){const a=Math.atan2(R[0],R[2]),d=Math.max(Math.hypot(R[0],R[2]),foraDe(a));return[Math.sin(a)*d,Math.cos(a)*d]}
 // o metal trabalha rente ao casco: no barco largo a pessoa vai com calma até a borda e a ponta da vara fica por cima da água. Nunca atravessa a cabine
 let fora=0;function naBorda(dt){fora=1;const b=B3[S.boat],e=BORDO.olho(b),p=noBarco([I.x,0,I.z]),x=p[0]-e[0],z=p[2]-e[2],n=Math.hypot(x,z)||1,k=Math.min(1,dt*1.5),cb=CABINE[S.boat];let a=Math.max(0,Math.min(n,borda(b,e,p))-.3)/n;if(cb&&z<0)a=Math.min(a,Math.max(0,e[2]-cb.z-.4)/-z);Q.x+=(x*a-Q.x)*k;Q.z+=(z*a-Q.z)*k}
 // a isca voltou ou o peixe foi embora: quem andou até a borda volta ao lugar
 function aoLugar(dt){if(!fora)return;if(!['idle','charge','fly'].includes(G.st)){fora=0;return}const k=Math.max(0,1-dt*3.2);Q.x*=k;Q.z*=k;if(Math.hypot(Q.x,Q.z)<.004)Q.x=Q.z=fora=0}
 // barco alto: a borda tapou a boia. Quem pesca vai até lá olhar, e fica até a isca sair da água. No caminho a linha entra, para não sobrar
 function olhaBoia(dt){if(!I.bo){I.tap=FP.tapa([I.x,FP.agua(I.x,I.z).y+.04,I.z])?(I.tap||0)+dt:0;if(I.tap<.4)return;I.bo=1}const a=Math.hypot(Q.x,Q.z);naBorda(dt);if(!I.solta&&!I.preso)I.L-=Math.max(0,Math.hypot(Q.x,Q.z)-a)*.9}
 // a altura em que cada peixe anda, de 0 a 1: a de costume da espécie ou, com um cardume do relevo embaixo, a dele. É a mesma que o sonar mostra
 function alturas(l){if(!jig())return l;const X=I.x+OFF.x,Z=I.z+OFF.z,f=I.f,c=RELEVO.cardumes(RELEVO.hora()).find(c=>Math.hypot(c.x-X,c.z-Z)<c.r+3);let n=0,y0=0;if(c){let a=0,b=f;for(let i=0;i<20;i++){const m=(a+b)/2;RELEVO.nado(X,Z,m,f)<c.p?a=m:b=m}y0=a/f}
  return l.map(p=>{const u=p.kg*997%1,h=PERFIL(p.sp).casa,no=c&&n<4&&MORDIDA.gosta(p.sp,S.env,'jig')>.05&&++n;return{...p,yj:clamp(no?y0+(u-.2)*1.5/f:(h===undefined?.7:h)+(u-.5)*.1,.05,1-.3/Math.max(f,1))}})}

 // ---------- Isca na água ----------
 // Boia corrediça: a linha passa por dentro dela. Puxar levanta primeiro a isca; puxar devagar no fundo só arrasta.
 function caiu(x,z){const q=eq(),j=TRALHA.jeito(),se=prova?null:seco(x,z);M=M||MORDIDA(Math.random);const f=fundo(x,z);I={x,z,seco:null,dp:.1,L:0,hs:1e9,solta:true,f,y0:.1,vy:0,vh:0,vR:0,R0:null,fo:0,tq:0,gr:'',arr:[0,0],roc:0,mordeu:0,fs:0,sg:null,tenso:0,noFundo:false,t:0,ta:0,va:0,preso:0,solto:0};B=null;r=null;pend=null;rapido=seg=G.held=false;
  // caiu na lama ou na pedra: um baque, nenhum anel na água e ninguém para morder. É só recolher
  if(se){M.caiu({forca:0,prof:.1});G.hot=false;V.ael=V.el;G.st='sink';G.idle=0;pousa(se);return}
  // o cardume do último peixe ainda está ali: os irmãos dele disputam a isca
  const e=!prova&&enxame&&enxame.env==S.env&&G.t-enxame.t<240&&Math.hypot(x+OFF.x-enxame.x,z+OFF.z-enxame.z)<16?enxame:null,mora=moradores(x,z);if(!e)enxame=null;else{const n=Math.min(3,e.n);mora.unshift(...Array.from({length:n},()=>({sp:e.sp,kg:kgDe(SP[e.sp]),env:S.env,fuga:null})))}
  I.vi=rnd(8,16);M.povoa(alturas(mora));if(prova)for(const f of M.peixes)f.ja=true;M.caiu({forca:clamp((.12+q.c.g*.016+(G.pw||.5)*.15)*j.cai,0,1),prof:.1,junto:e&&e.sp});{const f=viv();if(f)lancada(f,j)}
  // chegou fazendo barulho e já jogou a isca: no raso, o peixe mais perto costuma ir embora. Os outros esquecem em uns 15 s (ajuste do jogo). É isso que a canoa evita
  if(!e&&!prova&&f<8&&G.t-zoada<20)M.susto(.5*FB().ruido);
  G.hot=false;if(G.hs&&Math.abs(gira(G.az-G.hs.az))<.24&&Math.abs(Math.hypot(x,z)-G.hs.d)<G.hs.d*.34)G.hot=true;V.ael=V.el;G.st='sink';G.idle=0;SND.plop();sente('s')}
 // a isca saiu da água ou voltou para ela, porque foi arrastada ou porque a maré mexeu
 function pousa(se){M.povoa([]);I.seco=se;r=pend=null;I.sg=null;I.ras=0;I.dp=.1;I.solta=false;I.hs=1e9;I.vy=I.preso=0;if(G.st!='sink')G.st='sink';if(se.duro){SND.pedra(1);SND.toc(.5)}else{SND.lodo();SND.batida(.3)}sente('n')}
 function molha(){I.seco=null;I.dp=.1;I.solta=true;I.hs=1e9;I.vi=rnd(8,16);M.povoa(alturas(moradores(I.x,I.z)));M.caiu({forca:.05,prof:.1});SIN.anel(I.x+OFF.x,I.z+OFF.z,.7,1.3,.7);SND.agua(.15);sente('s')}
 // no seco só a mão traz a isca: ela risca a lama, engancha de leve e volta suja. Onda, corrente e peixe não chegam ali
 function riscaLama(dt){const R=ROD.tip(),h=I.seco.y,l=()=>Math.hypot(R[0]-I.x,R[1]-h,R[2]-I.z);I.t+=dt;r=null;if(!G.held)seg=rapido=false;if(!(I.L>0))I.L=l()+.2;let v=0;
  if(seg&&(I.ta+=dt)>.16){v=rapido?RAPIDO:DEVAGAR+(CHEIO-DEVAGAR)*sv(2,3.6,I.ta);if(l()<I.L-.15)v=RAPIDO;I.L-=v*dt}manivela(v,dt);
  const a=l(),de=Math.hypot(R[0]-I.x,R[2]-I.z)||.01,m=Math.min(de,Math.max(0,a-I.L)*a/de);I.x+=(R[0]-I.x)*m/de;I.z+=(R[2]-I.z)*m/de;I.L=Math.max(.3,I.L);I.tenso+=((m>1e-5?1:0)-I.tenso)*Math.min(1,dt*10);I.vh=m/dt;I.va+=(I.vh-I.va)*Math.min(1,dt*9);I.fo=Math.max(0,I.L-l());I.dp=.1;I.f=.3;I.noFundo=true;I.tq*=Math.exp(-dt*15);
  I.arr[I.seco.duro?1:0]+=m*(I.seco.duro?1:3);if((I.ras+=m)>.42){I.ras=0;I.tq=I.seco.duro?1.4:.8;if(I.seco.duro){SND.pedra(.5);sente('c')}else{SND.lodo();sente('n')}}
  const casco=encosto();if(casco||G.D<2.6||Math.hypot(I.x-R[0],I.z-R[2])<1.1)chegou()}
 // barco grande: a ponta da vara fica em cima do convés. A isca encosta no casco e sobe pelo lado de fora, nunca atravessa a madeira
 function encosto(){let casco=false;if(FB().beira){const b=B3[S.boat],e=BORDO.olho(b),p=noBarco([I.x,0,I.z]),n=Math.hypot(p[0]-e[0],p[2]-e[2])||1,q=borda(b,e,p)+.25;if(casco=n<q){const u=e[0]+(p[0]-e[0])*q/n,w=e[2]+(p[2]-e[2])*q/n,s=Math.sin(NAV.h),c=Math.cos(NAV.h);I.x=u*c+w*s;I.z=w*c-u*s}}G.az=Math.atan2(I.x,I.z);G.D=Math.hypot(I.x,I.z);return casco}
 // o botão desceu: trava a linha na fundura em que a isca está. Dois toques e segurar: recolhe rápido. Vale mesmo que ele já tenha subido
 function aperta(){seg=true;if(conves&&conves.t>1.1){carta();return}if(!I)return;I.ta=0;I.parou=I.solta;/* com o peixe no metal, o mesmo aperto é a fisgada */if(jig()&&!I.seco&&!I.solta&&M.certa){seg=false;decide(M.certa,1);return}rapido=G.t-toque2<.38;toque2=G.t;if(I.solta){I.solta=false;I.hs=jig()?1e9:I.dp;const R=ROD.tip();I.L=Math.hypot(R[0]-I.x,R[1]-FP.agua(I.x,I.z).y,R[2]-I.z)+I.dp;SND.dente(.4)}}
 function isca(dt){if(!prova){const se=seco(I.x,I.z,I.seco?.25:.12);if(se&&!I.seco)pousa(se);else if(I.seco&&!se)molha();else if(se)I.seco.y=se.y;if(I.seco){const f=viv();if(f)f.v=Math.max(0,f.v-dt/25);return riscaLama(dt)}}
  nada(dt);
  const q=eq(),j=TRALHA.jeito(),jg=jig(),R=ROD.tip(),h=FP.agua(I.x,I.z).y,reta=()=>Math.hypot(R[0]-I.x,R[1]-h,R[2]-I.z),mx=jg?j.mexe:1;if(jg){if(!I.lm)I.lm=reta();I.lm+=(reta()-I.lm)*dt/3;if(I.tp>=0&&(I.tp+=dt)>JIG.sobe+JIG.volta+.1)I.tp=-1;if(seg&&!G.held&&I.ta<=JIG.curto&&!I.parou)toca()}
  // a vara de jig aumenta quanto a ponta anda em volta da posição de costume (mexe)
  const dist=()=>jg?I.lm+(reta()-I.lm)*mx:reta(),pega_=jg&&!!r&&r.queda>0;let l=dist();I.t+=dt;const x0=I.x,z0=I.z,d0=I.dp,fd=1+Math.max(0,I.f-12)/12,ft=1+Math.max(0,I.dp-9)/12,vs=jg?JIG.desce[S.eq[2]]*(1+(fd-1)*.5)*j.afunda:[.45,.8,1.2,2.5][S.eq[2]]*fd*j.afunda;   // lugar fundo: a isca desce e volta mais depressa, senão é só espera
  I.f+=(fundo(I.x,I.z)-I.f)*Math.min(1,dt*3);
  // segurar recolhe devagar (veja aperta)
  if(!G.held)seg=rapido=false;if(seg)I.ta+=dt;let gira_=0;
  // vR: quanto a ponta da vara se afasta da isca, em m/s. É mão puxando tanto quanto a manivela
  if(I.R0)I.vR+=(clamp(((R[0]-I.R0[0])*(R[0]-I.x)+(R[1]-I.R0[1])*(R[1]-h)+(R[2]-I.R0[2])*(R[2]-I.z))/Math.max(.5,l)/dt,-3,3)-I.vR)*Math.min(1,dt*9);I.R0=R.slice();
  // engoliu e nada para o barco: a linha sobra e a boia deita
  const vem=!!r&&r.vem>0;if(vem){if(I.solta){I.solta=false;I.hs=I.dp;I.L=l+I.dp}const n=Math.hypot(I.x,I.z)||1;I.x-=I.x/n*r.vem*dt;I.z-=I.z/n*r.vem*dt}
  const galho=r&&r.falso=='galho',c=NAV.corrente();if(!galho){if(I.preso){I.L=Math.max(I.L,l+I.dp-.05);I.preso=0}I.solto=I.solto||rnd(7,13)}
  if(!galho){I.x+=(c[0]+WIND.x*.012)*dt;I.z+=(c[1]+WIND.z*.012)*dt}
  // a isca viva na boca dele: a linha sai da mão devagar, e mais depressa quando ele engole e vira. Recolhendo, não sai
  if(r&&r.foge>0){const a=G.az+1.15*Math.sign(r.lado||1),d=r.foge*dt;if(I.solta){I.solta=false;I.hs=I.dp;I.L=l+I.dp}I.x+=Math.sin(a)*d;I.z+=Math.cos(a)*d;if(!seg){I.L+=d;if((I.sai=(I.sai||0)+d)>.2){I.sai=0;SND.dente(.15+.4*Math.min(1,r.foge))}}}
  else if(r&&r.st=='leva'){const a=G.az+Math.PI/2*Math.sign(r.lado||1)*.8;I.x+=Math.sin(a)*Math.abs(r.lado)*.5*dt;I.z+=Math.cos(a)*Math.abs(r.lado)*.5*dt}
  // ele abocanhou o metal na queda: a linha para de sair antes da hora e sobra. Ele sobe um palmo com o metal na boca
  if(pega_){if(I.solta){I.solta=false;I.hs=1e9;I.L=l+I.dp+.2}I.qt=(I.qt||0)+dt;if(I.qt<.7)I.dp=Math.max(.4,I.dp-.4*dt)}else I.qt=0;
  if(I.solta){I.dp+=vs*dt;if(jg&&Math.floor(I.dp)>Math.floor(d0))SND.metro();I.L=l+I.dp;I.tenso=0;const A=ate();if(A<I.f){if(I.dp>=A){I.solta=false;I.hs=I.dp;I.L=l+I.dp}}else if(I.dp>=I.f){I.solta=false;I.dp=I.f;I.L=l+I.dp+(jg?.04:.25);SND.fundo();sente('n');const cai=I.f/vs;if(!jg&&S.eq[2]&&cai>14&&I.t<cai+3)ECON.sinal('lento')}}
  else{if(seg&&I.ta>(jg?JIG.curto:.16)){
    // a mão começa devagar e pega o ritmo: segurar pouco trabalha a isca, segurar muito traz tudo de volta. Preso no fundo, a manivela pesa e quase para
    gira_=(rapido?RAPIDO:DEVAGAR+(CHEIO-DEVAGAR)*sv(2,3.6,I.ta))*(galho?1-.85*sv(2,14,I.preso):ft);if(I.fo>.15&&!galho)gira_=Math.max(gira_,RAPIDO);I.L-=gira_*dt}   // linha frouxa não pesa: a manivela corre
   l=dist();const e=l+I.dp-I.L;I.tenso+=((e>1e-4?1:0)-I.tenso)*Math.min(1,dt*10);
   if(e>0&&!galho){const v=e/dt,cho=I.dp>I.f-.12,de=Math.hypot(R[0]-I.x,R[2]-I.z),s=de<.8||jg&&I.dp>.7?1:cho?sv(.55,1.2,v/ft):.1+.62*sv(.55,1.2,v/ft),k=Math.min(1,e*(1-s)/Math.max(.5,de));I.dp=Math.max(.15,I.dp-e*s);I.x+=(R[0]-I.x)*k;I.z+=(R[2]-I.z)*k}
   else if(galho){// a linha e a vara esticam como mola até o que prendeu largar, de uma vez
    I.preso=Math.max(0,e)*MOLA;if(I.preso>I.solto){M.larga();SND.pancada();sente('n');SIN.anel(I.x+OFF.x,I.z+OFF.z,1.1,1.5,.9);I.dp=Math.max(.2,I.dp-.3);I.L=l+I.dp;I.preso=I.solto=0}}
   else if(!vem&&!pega_){const b=Math.min(I.hs,I.f,I.dp+Math.max(0,-e));if(I.dp<b)I.dp=Math.min(b,I.dp+vs*dt);else if(I.dp>I.f)I.dp=I.f}}
  // o metal pende: puxado pelo peso, volta para debaixo da ponta. Com o barco correndo na deriva a linha abre
  if(jg&&!galho){const[x,z]=pe(R),k=1-Math.exp(-dt*JIG.pende[S.eq[2]]*(I.solta?.4:1));I.x+=(x-I.x)*k;I.z+=(z-I.z)*k;I.pe=Math.hypot(I.x-x,I.z-z);if(FB().beira&&!I.seco)naBorda(dt)}else if(!jg&&FB().beira)olhaBoia(dt);
  manivela(gira_,dt);
  I.fo=I.solta?0:Math.max(0,I.L-dist()-I.dp);I.dp=Math.min(I.dp,I.f);I.noFundo=I.dp>I.f-.12;if(jg)I.ps=(I.ps||0)+((I.solta||I.fo>.05?.1:1)-(I.ps||0))*Math.min(1,dt*16);I.vy=(d0-I.dp)/dt;I.vh=Math.hypot(I.x-x0,I.z-z0)/dt;if(I.nv>0)I.vh=Math.max(0,I.vh-I.nv);I.vr=I.vh;I.va+=(Math.hypot(I.vy,I.vh)-I.va)*Math.min(1,dt*9);if((rastro+=jg&&I.dp>1?0:I.vh*dt)>.34){rastro=0;SIN.anel(I.x+OFF.x,I.z+OFF.z,.3+.16*Math.min(2,I.vh),.9,.45);if(I.vh>1.1)SIN.espuma(I.x+OFF.x,I.z+OFF.z,.14,.9,.5)}
  const casco=encosto();
  I.L=Math.max(.3,I.L);if(!I.solta&&I.dp<.7&&(jg?I.pe<1.2:casco||G.D<2.6||Math.hypot(I.x-R[0],I.z-R[2])<1.1)||G.D<2.1&&!jg){chegou();return}
  // o peixe
  const u=lic-=dt;if(u<0){lic=.25;I.lug=lugar(I.x,I.z);roca(R)}chao(dt);
  if((I.vi-=dt*LUGAR.k.v)<0&&(!r||r.st=='nada'||r.st=='ronda')){I.vi=rnd(14,26);visita()}
  if(has('sonar')&&!B&&G.t-(G.pg||0)>2.6&&M.peixes.some(f=>f.vem&&f.d<3)){G.pg=G.t;SND.ping()}
  const cn=RELEVO.isca(I.x+OFF.x,I.z+OFF.z,I.dp,CENAS.isca(I.x,I.z),I.vh||0),kf=jg?1:Math.max(1,I.solta?fd:ft);
  r=M.passo(dt,{rec:jg?rit:rit+Math.max(0,I.vR),pe:I.pe||0,folga:I.fo,longe:G.D,anzol:S.anz,facil:S.fs,prof:I.dp,fundo:I.f,vy:I.vy/kf,vh:I.vh,barulho:clamp((NAV.vel-.5)*.6*FB().ruido+(rapido?.25:0),0,1),
   isca:isk(),viva:viv()&&!I.vz?{kg:S.viva.kg,vida:S.viva.v,costas:S.cos}:undefined,quieta:j.quieta,vis:j.vis(clamp(q.b.vis*q.m.vis,0,1)),mare:TIDE[E.id]?Math.abs(tide.cur):.4,luz:clamp(1-sky.night*.85-sky.c*.2,0,1)*(E.pf?Math.exp(-ESPECIES.real(E,I.dp)/90):1),lugar:I.lug,onda:MAR.total()*.55,ondaT:4,enrosca:prova?0:cn.galho*(jg?1.5:1),limpo:prova||COLOSSO.so?1:0,/* no cerco, nem siri nem galho quebram o silêncio */apetite:clamp(.55+.5*LUGAR.k.v,.5,1.35)*(G.cham>0?1.25:1)*(G.hot?1.4:1)*CENAS.fome()*cn.k});
  if(r.fisgou&&r.fisgou.ok){const o=r.fisgou;SND.creak();sente('g');pegou(o);return}
  // para quem não consegue o puxão rápido: segurar o botão enquanto ele leva também fisga
  I.fs=S.fs&&seg&&r.st=='leva'&&(!S.anz||MORDIDA.METAL[S.bait])?I.fs+dt:0;if(I.fs>.35&&M.certa){decide(M.certa,1);if(!I)return}
  // jig: a levantada que vem depois da batida é a fisgada, feita com a mão, com o mouse, com as setas ou no celular
  if(jg&&r.st=='leva'&&M.certa){if(I.vR<.2)I.pr=1;if(I.pr&&I.vR>JIG.puxa){decide(M.certa,1);if(!I)return}}else I.pr=0;
  acompanha(dt);
  const st=r.st=='leva'?'bite':r.st=='belisca'?'nibble':'sink';if(st!=G.st)G.st=st;if(st!='sink'&&!I.tocou){I.tocou=1;RITMO.contato(S.saida)}if(r.sinal)sinal(r.sinal);if(r.roubou)S.isca0=1;
  if(pend&&G.t>=pend.t){const f=pend.f;pend=null;decide(f)}}
 // o chumbo lê o fundo. Cada pedaço de chão tem sempre a mesma pedra ou a mesma lama: passar de novo no mesmo rumo repete a leitura
 function chao(dt){I.tq*=Math.exp(-dt*15);if(!I.noFundo||I.solta||!I.lug)return;const pd=I.lug.pedra,X=Math.round((I.x+OFF.x)/1.1),Z=Math.round((I.z+OFF.z)/1.1),k=X+'/'+Z;I.arr[pd>.4?1:0]+=I.vh*dt;if(k==I.gr)return;const ini=!I.gr;I.gr=k;if(ini)return;
  const s=Math.sin(X*127.1+Z*311.7+S.env*17.3)*43758.5,u=s-Math.floor(s);if(u<.06+.55*pd){I.tq=1.1+1.6*u;SND.pedra(.3+u);sente('c')}else if(u>.8-.25*I.lug.mangue){I.tq=.5;SND.lodo();sente('n')}}
 // linha encostada em pedra ou raiz: range, treme e gasta. Olhando para onde ela passa se vê por quê
 function roca(R){if(!FB().remo||I.va<.08)return;for(const c of LUGAR.coisas){if(c.k=='junco')continue;const x=c.x-OFF.x,z=c.z-OFF.z,dx=I.x-R[0],dz=I.z-R[2],t=clamp(((x-R[0])*dx+(z-R[2])*dz)/Math.max(.01,dx*dx+dz*dz),0,1);if(Math.hypot(x-R[0]-dx*t,z-R[2]-dz*t)>c.rc*(t<.97?.75:1)+(t<.97?0:.3))continue;I.roc+=.25;I.tq=.9;if(Math.random()<.6){SND.raspa();sente('c')}return}}
 // quem acompanha a isca sem tocar: sombra logo atrás dela, nada na linha. Desistiu, vira e some
 const compr=kg=>.44*Math.cbrt(kg);
 function acompanha(dt){const f=r&&r.segue,n=G.D||1,a=I.x/n,b=I.z/n;if(f){const d=.35+f.d*.8,l=(Math.floor(f.kg*997)%2?1:-1)*(.62+.3*Math.sin(G.t*1.3+f.kg)),X=I.x+a*d+b*l,Z=I.z+b*d-a*l;if(!I.sg)I.sg={x:X+a*1.6,z:Z+b*1.6,a:0,kg:f.kg,g:0};const s=I.sg,k=1-Math.exp(-dt*2.4);s.x+=(X-s.x)*k;s.z+=(Z-s.z)*k;s.a=Math.min(1,s.a+dt*1.3);s.g=Math.atan2(-a,-b)+Math.cos(G.t*1.3+f.kg)*.25}
  else if(I.sg){const s=I.sg,v=FP.dentro([s.x,-I.dp,s.z]),h=s.g+(Math.random()<.5?1.9:-1.9);I.sg=null;if(s.kg>=1)I.foi=3;if(v&&v[1]>.05&&!/leva|belisca/.test(r.st))SIN.poe(SIN.SOMBRA,s.x+OFF.x,s.z+OFF.z,{r:compr(s.kg)*.8,along:.5,giro:Math.PI/2-h,vx:Math.sin(h)*1.9,vz:Math.cos(h)*1.9,d:1.5,a:Math.min(1,1.3*Math.pow(v[1],.7))})}
  // foi embora mesmo: três segundos sem voltar e sem morder (ECON.sinal)
  if(I.foi>0){if(f||/leva|belisca/.test(r.st))I.foi=0;else if((I.foi-=dt)<=0)ECON.sinal('susto')}}
 // manivela: gira a linha que entrou e estala a cada pedaço de volta. Se ela gira, a linha está vindo
 const MOLA=11;                                                                                  // linha e vara juntas, em N por metro (ajuste do jogo)
 function manivela(v,dt){rit+=(v-rit)*Math.min(1,dt*8);if(rit<.02)return;const a=rit*dt/VOLTA*6.2832;G.reelA=(G.reelA||0)+a;if((giro_+=a)>1.05){giro_=0;SND.reel(clamp(.12+rit*.12+(I.preso||0)*.05,0,1))}}
 const no=(s,d)=>{const a=s.a+G.az;return[I.x+Math.sin(a)*d+OFF.x,I.z+Math.cos(a)*d+OFF.z]};
 // cada sinal vira alguma coisa na água, na vara ou no som. Nenhum vira texto
 function sinal(s){const[x,z]=no(s,s.d),X=I.x+OFF.x,Z=I.z+OFF.z;
  if(s.k=='toque'){SIN.anel(X,Z,.55+.4*s.f,1.2,.8);SND.batida(s.f);sente('t')}
  else if(s.k=='pancada'){SIN.anel(X,Z,1.8,1.9,1);SIN.espuma(X,Z,.35,1.4,.8);for(let i=0;i<12;i++)FP.pinga([I.x,.05,I.z],[rnd(-1,1),rnd(1,2.8),rnd(-1,1)],.5);SND.pancada();sente('P')}
  else if(s.k=='peso'){SND.creak();sente('g')}
  else if(s.k=='siri'){SIN.anel(X,Z,.35,.8,.45);sente('i')}
  // jig: na queda, um tique seco e a linha bamba. Na subida, o tranco
  else if(s.k=='queda'){SIN.anel(X,Z,.2,.7,.35);SND.trisca();sente('J')}
  else if(s.k=='sobe'){SIN.anel(X,Z,.5,1,.6);SND.pancada();sente('P')}
  else if(s.k=='galho'){SND.creak();sente('n')}
  else if(s.k=='roca'){SIN.anel(X,Z,.3,.8,.4);sente('i')}
  else if(s.k=='bolha')SIN.bolhas(x,z,.2+.25*s.f,.9);
  else if(s.k=='anel'){SIN.anel(x,z,.5+.9*s.f,1.8,.7)}
  else if(s.k=='sombra'){const g=rnd(6.3),v=rnd(.3,.7);SIN.poe(SIN.SOMBRA,x,z,{r:.4+.7*s.f,along:.5,giro:Math.PI/2-g,vx:Math.sin(g)*v,vz:Math.cos(g)*v,d:rnd(2.4,4),a:.8})}
  else if(s.k=='cospe'){I.mordeu=1;SIN.bolhas(X,Z,.4,1);SIN.anel(X,Z,.7,1.4,.7);SND.agua(.2);sente('n')}
  else if(s.k=='foge'){if(G.t-zoada<20&&ECON.pode(S,S.env,0)){zoada=-99;ECON.sinal('bulha')}const a=rnd(6.3);SIN.redemoinho(x,z,.3+.3*s.f,.9);SIN.poe(SIN.SOMBRA,x,z,{r:.6,along:.5,giro:Math.PI/2-a,vx:Math.sin(a)*2.6,vz:Math.cos(a)*2.6,d:1.4,a:.8});SND.agua(.35)}
  // x, z: onde está o peixe; X, Z: onde está a isca, no mundo
  // focinhada: a boia afunda até a metade e volta e a ponta da vara dá um cabeceio só (a força vem em r.puxa), com um anel miúdo e um toque surdo, sem o estalo da batida. Em água limpa se vê quem foi, recuando sem pressa; quem já vinha atrás da isca (I.sg) continua desenhado lá
  else if(s.k=='focinho'){const h=s.a+G.az,v=FP.dentro([x-OFF.x,-I.dp,z-OFF.z]);SIN.anel(X,Z,.22+.14*s.f,1,.42);SND.tijolo.N(168,.1,'sine',.016+.016*s.f,102,0,.014);sente('F');
   if(!I.sg&&v&&v[1]>.05)SIN.poe(SIN.SOMBRA,x,z,{r:compr(s.kg||.5)*.8,along:.5,giro:Math.PI/2-h,vx:Math.sin(h)*.45,vz:Math.cos(h)*.45,d:1.7,a:Math.min(.8,1.1*Math.pow(v[1],.7))});
   if(!I.tocou){I.tocou=1;RITMO.contato(S.saida)}}   // a isca foi tocada: o resumo da saída não pode dizer que nada tocou nela
 }
 // a isca chegou no barco: o que sobrou no anzol conta a história
 function chegou(){const f=M?M.isca:1;SND.toc(.4);if(f<.06){mostra('limpo',1.9);useBait()}else if(S.bait=='viva'&&!viv()){if(I.mordeu)mostra('mordida',1.6);useBait()}else if(f<.55)mostra('comida',1.6);else if(I.mordeu)mostra('mordida',1.6);else if(I.roc>1)mostra('ralou',1.6);else if(I.arr[1]>3)mostra('lascou',1.3);else if(I.arr[0]>3)mostra('lama',1.3);G.hot=false;I=null;r=null;G.st='idle';G.vx=G.vy=0}

 // ---------- Fisgada ----------
 // f: 1 é um puxão médio. espera: segundos para a força terminar de subir (o celular avisa antes do pico)
 function fisga(f,espera=0){if(!on()||G.modal||!['sink','nibble','bite'].includes(G.st)||!I)return;if(espera){pend={t:G.t+espera,f};return}decide(f)}
 const forte=f=>{if(pend&&f>pend.f)pend.f=f};
 function decide(f,certo){const q=eq(),j=TRALHA.jeito(),F=certo?f:clamp(f*q.a.fis*j.crava*(1-.5*q.m.el*j.est*Math.min(1.5,(I.L||10)/20)),0,1.8);
  const so=jig()&&!M.certa&&!(r&&r.falso);if(!so){puxou=.28;SND.puxao(F)}if(r&&r.falso=='galho'){SND.creak()}
  const o=M.fisga(F,(G.folga||0)+.12+(has('boia')?.15:0));if(prova&&prova.puxou)prova.puxou(o);if(o.ok&&o.motivo=='boa'&&o.firme>.85)prog('perf');
  // levantar o metal sem peixe é só o toque
  if(so&&!o.ok)return;
  // o puxão levanta a isca do lugar
  if(!o.ok){I.dp=Math.max(.2,I.dp-.35*F);/* saiu da boca dele: a isca viva sente o puxão */if(viv()&&/cedo|circular/.test(o.motivo))S.viva.v=Math.max(0,S.viva.v-MORDIDA.VIVA.perde);if(o.motivo=='rasgou'){mostra('rasgou',1.9);S.combo=0;anota({sp:o.sp,kg:o.kg,m:'arrancou',nv:1})}else if(/cedo|tarde|circular|folga/.test(o.motivo)){S.combo=0;if(o.motivo!='folga')I.mordeu=1}return}
  pegou(o)}
 // anzol circular no canto da boca segura melhor (ajuste do jogo)
 const pegou=o=>{comeca({sp:o.sp,kg:o.kg,firme:o.motivo=='circular'?Math.min(1,o.firme+.08):o.firme,rasgo:o.rasgo,fuga:o.fuga,...(o.fundo?{engoliu:1}:{}),pos:[I.x,-Math.max(.4,I.dp),I.z]})};

 // ---------- Briga ----------
 function pedras(){let i=0;for(const c of FB().remo||MARGEM.on||LEME.andou?LUGAR.coisas:[]){if(c.k=='junco')continue;const o=B.coisas[i]||(B.coisas[i]={});o.x=c.x-OFF.x;o.z=c.z-OFF.z;o.r=c.rc;i++}B.coisas.length=i}
 // o.jeito: a vara que não está na mão (a do suporte do corrico). Sem ele vale o conjunto em uso
 function comeca(o){const q=eq(),j=o.treino?TRALHA.NEUTRO:o.jeito||TRALHA.jeito(),h=FP.mao,cl=o.treino||o.cede?PERFIL.classe(o.sp,o.kg):0,iL=o.treino?cl:Math.max(j.cL,cl),iV=o.treino?cl:Math.max(j.cV,cl),L=PERFIL.linha(q.b,o.jeito?MATERIA[j.m]:q.m,iL,S.eq[0]),A=PERFIL.vara(q.a,iV);   // no treino o equipamento certo é emprestado
  ficha=o;G.st='fight';if(!o.treino&&o.fuga==null){for(const c of casa.values())for(const p of c.l)if(p.sp==o.sp&&p.kg==o.kg)p.foi=1}
  B=new BRIGA.Briga({...o,rasgo:(o.rasgo||0)*j.rasga,
   linha:{...L,N:L.N*j.no,abr:L.abr/j.gasta,mm:L.mm*j.fina,aco:j.aco||!!o.treino},
   vara:{...A,cl:(A.cl||1)*j.puxa,rec:(A.rec||1)*j.puxa,luva:has('luvas')},
   cafe:!o.treino&&!o.bicho&&S.cafe>0,nivel:S.nivel,sabe:S.trv/8,real:(f=>E.pf?ESPECIES.real(E,f):f)(fundo(o.pos[0],o.pos[2])),R:[0,1,2].map(i=>h.P[i]+h.D[i]*ROD.L),fundo:fundo(o.pos[0],o.pos[2])});
  B.visto=B.vt=0;B.cl=-1;B.fl=1;B.nome=o.sp;B.va=PERFIL.CLASSE[iV];freio(fr,false);B.mx=0;pedras();G.F={T:0,mode:'rest',jump:0,side:1,stam:1,novo:1};P.y=P.v=0;noVerde=0;I=null;r=null;rede=null;S.brigas=(S.brigas||0)+1;if(B.cafe>1)S.cafe--;SND.bite();
  const p=o.pos;SIN.redemoinho(p[0]+OFF.x,p[2]+OFF.z,.6,1);SIN.anel(p[0]+OFF.x,p[2]+OFF.z,1.6,1.7,1)}
 // veio na isca um bicho que não é peixe (tartaruga.js): a mesma vara, a mesma linha e o mesmo freio, com o passo e o desfecho de quem chamou.
 // q: {sp espécie que empresta o nome interno,kg,comp,pos onde está a boca, a partir do barco,linha: funções que entram no lugar das da Briga,botao(B),usa(B),fim(motivo,p)}. Nunca vira captura, diário, fuga nem recorde
 function agarra(q){if(!I||I.seco||B||!ativa())return null;comeca({sp:q.sp,kg:q.kg,firme:1,rasgo:0,fuga:null,bicho:q,pos:q.pos});B.sp={...B.sp,bat:'',cabF:.42,toca:0};B.comp=q.comp;Object.assign(B,q.linha);return B}
 // briga que começa sem isca na água: o peixe bateu numa linha de corrico, ou a pessoa pegou a vara do suporte. Não mexe no leme, no olhar, na altura da vara nem no freio: isso é de quem chama
 // o: {sp id do jogo ou do arquivo,kg,firme 0 a 1,rasgo 0 a 1,pos [x,y,z] da boca a partir do barco, com y negativo,fuga,jeito: TRALHA.suporte()}. Devolve se começou: nunca com janela aberta, com a isca na água, com a pessoa no leme (antes, LEME.larga()) nem na cabine (antes, BORDO.vai)
 function entra(o){const sp=o&&acha(o.sp&&o.sp.id||o.sp);if(!sp||!(o.kg>0)||!Array.isArray(o.pos)||!on()||G.modal||B||I||NAV.remo||BORDO.dentro||G.st!='idle'&&G.st!='corrico')return false;comeca({firme:.8,rasgo:0,fuga:null,...o,sp});return true}
 // aro que o jogador vê: onde a linha entra na água. Peixe fundo e perto deixa a linha quase em pé; peixe correndo para longe, deitada
 function entrada(){const T=ROD.tip(),p=B.p;if(p[1]>-.08)return p;const t=clamp(T[1]/(T[1]-p[1]),.02,1);return[T[0]+(p[0]-T[0])*t,0,T[2]+(p[2]-T[2])*t]}
 // metros do ponto e até a beirada do casco, na direção de p
 const Q={x:0,z:0};
 // posição no mundo (a partir do barco) vista nos eixos do barco: a proa quase nunca aponta para z
 const noBarco=p=>{const h=NAV.h,s=Math.sin(h),c=Math.cos(h);return[p[0]*c-p[2]*s,p[1],p[0]*s+p[2]*c]};
 function borda(b,e,p){const n=Math.hypot(p[0]-e[0],p[2]-e[2])||1,s=(p[0]-e[0])/n,c=(p[2]-e[2])/n;let a=0,f=40;for(let i=0;i<9;i++){const m=(a+f)/2,x=e[0]+s*m,z=e[2]+c*m;if(z>b.za&&z<b.zf&&Math.abs(x)<hbf(b,z))a=m;else f=m}return a}
 function luta(dt){fora=1;const h=FP.mao,R=[h.P[0]+h.D[0]*ROD.L,h.P[1]+h.D[1]*ROD.L,h.P[2]+h.D[2]*ROD.L],b=B3[S.boat],c=NAV.corrente(),p=B.p,pb=noBarco(p);pedras();
  // barco maior: conta a distância a partir de quem segura a vara
  const e0=FB().beira?BORDO.olho(b):[0,0,0],q0=borda(b,e0,pb),s=Math.sin(NAV.h),k=Math.cos(NAV.h);B.C=[e0[0]*k+e0[2]*s,e0[2]*k-e0[0]*s,Math.max(0,q0-.7)];
  // com o peixe perto, a pessoa anda até a beirada para enxergar a água. No bote, só se inclina para a frente. Na canoa também, e pouco: ninguém sai do banco de ré (ajuste do jogo)
  // peixe fundo quase embaixo do casco: a linha entraria pelo convés. Vai para a beirada também, conforme onde ela entraria com a pessoa no lugar de costume
  {let w=sv(9,4.5,B.dh);if(FB().beira){const T=noBarco(R),x=T[0]-Q.x,z=T[2]-Q.z,t=pb[1]>-.08?1:clamp(T[1]/(T[1]-pb[1]),.02,1);w=Math.max(w,sv(2,.4,Math.hypot(x+(pb[0]-x)*t-e0[0],z+(pb[2]-z)*t-e0[2])-q0))}const n=Math.hypot(pb[0]-e0[0],pb[2]-e0[2])||1,a=Math.min((q0-.1)*(FB().beira?1:.65)*w,BORDO.apoia>1?0:FB().senta?.35:99)/n,k=Math.min(1,dt*1.6);Q.x+=((pb[0]-e0[0])*a-Q.x)*k;Q.z+=((pb[2]-e0[2])*a-Q.z)*k}
  if((B.tf=(B.tf||0)-dt)<0){B.tf=.2;B.fundo+=(fundo(p[0],p[2])-B.fundo)*.5;ve(.2)}
  if(MARGEM.on)MARGEM.barra(B,dt);
  // quanto a pessoa tem onde se apoiar: 1 em pé, mais na cadeira. briga.js lê em i.apoia
  const apoia=BORDO.apoia;
  const fim=B.step(dt,{R,D:h.D,el:V.el,l:V.l*LADO,rec:G.held&&!rede,vx:c[0],vz:c[1],apoia});
  B.mx=Math.max(B.mx,B.T);
  G.F.T=B.T/60/B.lin.cl;G.F.q=B.T/B.lim;G.F.stam=B.stam;G.F.mode=B.sai>.12?'pull':'rest';G.F.jump=B.ar>0?1:0;const e=entrada();G.az=Math.atan2(e[0],e[2]);G.D=Math.hypot(e[0],e[2]);
  // ponteiro com peso: mola amortecida atrás da tensão de verdade
  P.v+=(260*(B.T-P.y)-17*P.v)*dt;P.y+=P.v*dt;if(P.y<0){P.y=0;P.v=Math.abs(P.v)*.2}
  // som: o freio estala por palmo de linha que sai; a catraca, por palmo que entra
  clk+=B.sai*B.rv*dt;if(clk>.13){clk=0;SND.freio(B.sai)}cat-=dt;
  // a manivela só gira e estala com a linha entrando. Pesado demais para ela, para no lugar e a vara range
  G.reelA=(G.reelA||0)+B.ent*dt/VOLTA*6.2832;if(G.held&&cat<0){if(B.ent>.07){cat=.085+B.T/B.lin.cl*.004;SND.reel(Math.min(1,B.T/40/B.lin.cl))}else if(B.sai<.12&&B.T>B.man*.85){cat=rnd(.7,1.3);SND.creak()}}
  // virou de lado para quem olha: o flanco pega a luz por um instante
  {const f=Math.abs(B.ht||0);B.cl-=dt;if(f>.8&&B.fl<=.8&&B.cl<-.4)B.cl=CLARAO;B.fl=f}
  SND.canta(B.T/B.lim,B.folga>.1);
  for(const k of B.ev)acontece(k);B.ev.length=0;
  // peixe perto de cima empurra água
  const v=Math.hypot(B.v[0],B.v[2]);if(!B.ar&&p[1]>-1.1&&v>.9&&Math.random()<dt*9){SIN.anel(p[0]+OFF.x,p[2]+OFF.z,.5+v*.25,1.3,.7);if(p[1]>-.5)for(let i=0;i<3;i++)FP.pinga([p[0],.04,p[2]],[rnd(-.8,.8),rnd(.8,1.4+v*.5),rnd(-.8,.8)],.5)}
  // raspando: a linha treme e range
  if((B.raspa||B.torc>.35&&Math.random()<B.torc)&&Math.random()<dt*7){SND.raspa();sente('c')}
  if(rede&&!rede.foi&&rede.t>.17){rede.foi=1;const q=B.passagua();if(q=='pegou'){sente('j');SND.agua(1);SND.plop()}else{sente('k');SND.agua(.7)}}
  pulso(dt);if(fim&&!emendou())acaba(fim)}
 const CLARAO=.34;
 // o que cada estilo faz sem parar, fora dos acontecimentos: batida de cauda, cardume em volta e a manivela áspera
 let pc=0,pt=0,pm=0;
 function pulso(dt){const p=B.p,b=B.sp.bat,X=p[0]+OFF.x,Z=p[2]+OFF.z;pt-=dt;
  // peixe de cauda forte: um baque macio por batida nos que não param nunca, um tique ligeiro nos que rodam. De perto da superfície cada batida incha a água
  if(b=='cauda'&&!B.ar&&B.T>B.az&&!/descansa|entregue|finge/.test(B.plano)){const c=Math.floor(B.fase/6.2832);if(c!=pc){pc=c;if(B.sp.cabF<2.6){SND.batida(.25);sente('t');if(p[1]>-2.2)SIN.anel(X,Z,.7+B.comp*.5,1.8,.55)}else if(B.plano=='roda'&&c%2){sente('t');if(p[1]>-1.6)SIN.anel(X,Z,.4+B.comp*.3,1.1,.4)}}}
  // os irmãos do cardume correm junto: riscos miúdos e reflexos em volta do que está na linha
  if(b=='treme'){if(pt<0&&B.T>B.az){pt=rnd(.18,.34);sente('t')}if(B.mais>0&&p[1]>-2.4&&Math.random()<dt*(2+2*B.mais)){const a=rnd(6.3),d=rnd(.5,1.9);SIN.anel(X+Math.sin(a)*d,Z+Math.cos(a)*d,.22,.7,.5);if(Math.random()<.3){SIN.poe(SIN.SOMBRA,X+Math.sin(a)*d,Z+Math.cos(a)*d,{r:B.comp*.62,along:.5,giro:Math.PI/2-B.psi,vx:B.v[0]*1.2,vz:B.v[2]*1.2,d:rnd(.5,1),a:.6})}}}
  // linha torcendo na manivela: cada meia volta raspa, no ouvido e na mão, cada vez mais grosso. Largou, passa
  if(B.coca>AVISO&&G.held&&(pm-=dt*(B.ent>.07?1+B.ent:1.6))<0){pm=.34-.16*B.coca;SND.raspa();if(B.coca>.5)SND.creak();sente('i')}}
 const AVISO=.22;                                                                               // coca a partir da qual a manivela fica áspera, bem antes de a linha correr risco
 // a linha reserva: partiu na mão, emenda e a briga continua. Ouve-se o estalo e o peso some por um instante; o aviso escrito espera o fim da briga
 function emendou(){if(ficha.treino||!(S.cons&&S.cons.reserva>0)||!B.emenda())return false;const n=--S.cons.reserva;if(!n)delete S.cons.reserva;SND.snap();sente('o');P.v=0;fila.push(['A linha arrebentou e você emendou com a reserva.'+(n?' Sobra'+(n>1?'m ':' ')+n+'.':' Era a última.')]);save();dock();return true}
 // já deu para ver o que é? No ar, de lado na flor d'água ou através da água, conforme a transparência do lugar e o tamanho dele na vista
 function ve(dt){if(B.visto)return;const d=B.ar>0?null:FP.dentro(B.p),v=B.fora>.3||!d?1:d[1],a=B.comp/Math.max(1,Math.hypot(B.p[0],B.p[2]));if(v>.3&&a>(v==1?.02:.04)&&(B.vt+=dt)>.35)B.visto=1}
 function acontece(k){const p=B.p,X=p[0]+OFF.x,Z=p[2]+OFF.z;
  if(k=='salto'||k=='cai'){SIN.anel(X,Z,1.6+B.comp,1.9,1);SIN.espuma(X,Z,.5,1.8,.9);for(let i=0;i<14+B.kg*2;i++)FP.pinga([p[0],.05,p[2]],[rnd(-1.6,1.6),rnd(1.4,4),rnd(-1.6,1.6)],.7);SND.agua(1);if(k=='cai')SND.plop();sente('x')}
  // cabeçada: três a cinco batidas secas. Com a mão mexendo na hora da batida, a vara range e o tique vem junto: é o furo do anzol abrindo. Perto do fundo levanta lama; perto de cima, sacode a água
  else if(k=='soco'){SND.batida(.55+.45*B.stam);sente('c');if(B.vw>.7||G.held){SND.creak();sente('i')}if(p[1]>-1.7)SIN.anel(X,Z,.5+B.comp*.5,1,.7);else if(p[1]<-B.fundo+.9&&Math.random()<.3)SIN.bolhas(X,Z,.3,.8)}
  // arrancos soltos, sem ritmo: um tique seco cada um
  else if(k=='puxa'){SND.batida(.12);if(Math.random()<.6)sente('t');if(p[1]>-1.3)SIN.anel(X,Z,.25,.7,.4)}
  // sacudida de tubarão e barracuda: a linha serra para os dois lados e o flanco pisca
  else if(k=='sacode'){SND.raspa();SND.batida(1);sente('c');sente('c');B.cl=CLARAO;if(p[1]>-2){SIN.espuma(X,Z,.35+B.comp*.2,1.2,.8);SND.agua(.5)}}
  // uma volta do corpo na linha: a barriga clara aparece e some, e a linha range
  else if(k=='volta'){SND.batida(.2);if(Math.random()<.4)SND.raspa();sente('i');if(B.cl<-.25)B.cl=CLARAO;if(p[1]>-1.5)SIN.anel(X,Z,.3+B.comp*.3,.8,.5)}
  // a bexiga inchou na subida: bolhas em cima dele, e ele não desce mais
  else if(k=='gas')SIN.bolhas(X+rnd(-.3,.3),Z+rnd(-.3,.3),.3+.25*B.inch,.9)
  else if(k=='cabeca'||k=='firme'&&Math.random()<.5)sente('c');
  else if(k=='gira'||k=='trem'||k=='pesa'){SND.creak();sente('c')}
  else if(k=='dente'){SND.raspa();sente('c')}
  else if(k=='pica'){if(B.sp.bat!='treme'&&Math.random()<.5)sente('t')}
  // prendeu: baque surdo e areia que sobe. Descolou ou saiu: a vara dá um pulo
  else if(k=='tocou'||k=='grudou'){SND.toc(1);SND.creak();sente('n');SIN.bolhas(X,Z,.5,1)}
  else if(k=='saiu'||k=='descolou'){SND.pancada();sente('P');SIN.anel(X,Z,1,1.5,.8)}
  else if(k=='jato'){if(p[1]>-3){SIN.anel(X,Z,.4+B.comp,1.1,.7);SND.agua(.12)}sente('i')}
  else if(k=='tinta')tinta(X,Z)
  else if(/^(corre|raiz|ultima|dispara)$/.test(k)&&p[1]>-2.5){SIN.redemoinho(X,Z,.5+B.comp*.3,1);SND.agua(.6)}
  // a linha estava frouxa e a mão achou o peso de novo
  else if(k=='firmou'){SND.creak();SND.batida(.5);sente('g')}
  else if(k=='casco'){SIN.redemoinho(X,Z,.8,1);SND.agua(.7);SND.creak()}
  else if(k=='calmo'){SIN.anel(X,Z,.5+B.comp*.5,1.8,.6);SND.agua(.15)}
  else if(k=='viu'){SIN.redemoinho(X,Z,.8,1);SND.agua(.9)}
  // p: o peixe a partir do barco; X, Z: no mundo
  // parou e pesa: a vara desce devagar e geme, o anel na água é largo e calmo; no fundo, sobe areia. Puxou nessa hora: a vara range a cada pedaço que o furo cede. Largou: a vara endireita
  else if(k=='travou'){if(!B.jaT){B.jaT=1;if(S.trv<8)S.trv++}SND.travou(Math.min(1,.55+B.kg*.03));sente('T');if(p[1]>-2.5)SIN.anel(X,Z,1.2+B.comp*.7,2.6,.45);else if(p[1]<-B.fundo+.9)SIN.bolhas(X,Z,.35,.8)}
  else if(k=='abre'){SND.creak();sente('i')}
  else if(k=='largou'){SND.batida(.3);sente('t');if(p[1]>-2.5)SIN.anel(X,Z,.4+B.comp*.4,1.2,.6)}
 }
 // nuvem de tinta: manchas escuras que se abrem e somem devagar. Vem de baixo, por isso aparece mesmo com a lula funda
 function tinta(X,Z){const k=clamp(.75+B.comp*1.2,.9,2);for(let i=0;i<11;i++){const a=i*2.4+rnd(.8),d=k*.52*Math.sqrt(i);SIN.poe(SIN.SOMBRA,X+Math.sin(a)*d,Z+Math.cos(a)*d,{r:k*rnd(.45,.95),along:rnd(1,1.6),giro:a,c:.17*k,vx:Math.sin(a)*.07,vz:Math.cos(a)*.07,d:rnd(4,8),a:rnd(.4,.72)})}SIN.bolhas(X,Z,.4*k,.8);SND.agua(.55);sente('x')}
 // o tubarão levou (cenas.js), ou a orca (orcas.js, q='orca'): o peso some de uma vez. Às vezes volta a cabeça
 function rouba(q){if(!B||B.fim||ficha&&(ficha.bicho||ficha.fuga&&ficha.fuga.lenda))return;SIN.redemoinho(B.p[0]+OFF.x,B.p[2]+OFF.z,1.4,1);SND.agua(1);acaba(q=='orca'?Math.random()<.55?'orcacabeca':'orca':Math.random()<.35?'cabeca':'roubado')}
 // já se conheciam? O lendário visto pela primeira vez ainda não é reencontro
 const deNovo=o=>o.fuga&&(!o.fuga.lenda||o.fuga.n)?1:0,olho=k=>'uns '+kgT(k<1?Math.max(.05,Math.round(k*10)/10):k<10?Math.round(k):Math.round(k/5)*5);
 const LINHA_FOI=/estourou|puida|salto|raiz|acabou|torceu|cortou/;
 function larga(m,p){const q=ficha.bicho,foi=LINHA_FOI.test(m)||m=='corte';if(foi){SND.snap();sente('o')}else{SND.solta();sente('e')}useBait();B2=B;B=null;rede=null;G.f=null;G.lean=0;G.st='idle';fr=.25;dz++;q.fim(m,p);save();hud();dock()}
 function acaba(m){const o=ficha,p=B.p.slice();SND.canta(0,true);G.F=null;G.hot=false;G.w0=true;if(o.bicho)return larga(m,p);if(m=='pegou'){if(!o.treino){const e=enxame&&enxame.sp==o.sp?enxame.n-1:B.mais;enxame=e>0?{sp:o.sp,n:e,env:S.env,t:G.t,x:p[0]+OFF.x,z:p[2]+OFF.z}:null}
   conves={t:0,sp:o.sp,kg:o.kg,comp:B.comp,o,rot:rnd(6),pul:0,vy:0,y:0,x:.05};G.st='deck';anota({sp:o.sp,kg:o.kg,m,t:B.t,mx:B.mx,f:deNovo(o)});B2=B;B=null;fr=.25;dz++;return}
  const arrebentou=LINHA_FOI.test(m);if(arrebentou){SND.snap();sente('o');if(!o.treino)ENCONTROS.perdeu()}else{SND.solta();sente('e')}
  RITMO.perdeu(o.treino?null:S.saida,o.sp,o.kg,m,B.causa,B.visto);mostra(m,3.3);anota({sp:o.sp,kg:o.kg,m,t:B.t,mx:B.mx,f:deNovo(o),...(B.causa?{c:B.causa}:{}),...(B.visto||o.treino||o.fuga&&!o.fuga.nv?{}:{nv:1})});
  if(!o.treino){S.combo=0;useBait();if(/roubado|cabeca|orca/.test(m)){if(o.fuga)S.fuga=S.fuga.filter(x=>x!=o.fuga)}else foge(o,m,p)}B2=B;B=null;G.f=null;G.lean=0;G.st='idle';fr=.25;dz++;save();hud();dock();if(o.treino)depois(3400)}
 let B2=null;
 // o leão-marinho levou (costeiros.js): inteiro, ou rasgado se a pessoa segurou forte. Peixe de história ele larga
 function toma(rasga){if(!B||B.fim||ficha&&(ficha.bicho||ficha.fuga&&ficha.fuga.lenda))return false;acaba(rasga?'leao_cabeca':'leao_roubado');return true}
 // o que escapou fica onde estava, com o anzol na boca se a linha arrebentou
 function foge(o,m,p){const f=o.fuga;if(f&&f.lenda){LENDAS.fugiu(f,m,p,B&&B.visto,LINHA_FOI.test(m)||m=='acabou');SIN.redemoinho(p[0]+OFF.x,p[2]+OFF.z,.7,1);return}if(f)S.fuga=S.fuga.filter(x=>x!=f);lembra({sp:o.sp,kg:o.kg,e:S.env,s:S.env?0:S.spot,x:Math.round(p[0]+OFF.x),z:Math.round(p[2]+OFF.z),t:Date.now(),n:(f?f.n:0)+1,a:LINHA_FOI.test(m)||m=='acabou'?1:f?f.a:0,m,b:S.bait,r:+Math.atan2(p[0],p[2]).toFixed(2),...(!B||B.visto||f&&!f.nv?{}:{nv:1})});
  SIN.redemoinho(p[0]+OFF.x,p[2]+OFF.z,.7,1)}
 const anota=x=>{if(ficha&&ficha.treino&&x.m!='arrancou')x.tr=1;S.diario.unshift({...x,q:Date.now(),l:S.env?ENVS[S.env].n:MARGEM.on?MARGEM.nome():SPOTS[S.spot].n});S.diario.length=Math.min(S.diario.length,40)};

 // ---------- Embarcar ----------
 const perto=()=>G.st=='fight'&&B&&!B.fim&&B.dh<3.7&&B.p[1]>-1.6&&aqui(),aqui=()=>{const a=BORDO.ate;if(!a)return true;const z=noBarco(B.p)[2];return z>a[0]-4&&z<a[1]+3.4};   // aqui: onde a casa fecha o resto do convés, o passaguá só vale no trecho em que a pessoa está; fora dele o E a leva até lá
 function passagua(){if(G.st!='fight'||!B||rede)return;rede={t:0,foi:0}}
 function bate(dt){const c=conves;c.t+=dt;c.pul-=dt;c.vy-=9.8*dt;c.y+=c.vy*dt;const f=Math.exp(-c.t*.42);if(c.y<=0){c.y=0;if(c.vy<-.5)c.vy*=-.2;else c.vy=0;if(c.pul<0){c.pul=rnd(.16,.6)/(.35+f);c.vy=rnd(.6,1.7)*f*Math.min(1.1,1.5/Math.cbrt(c.kg));c.vr=rnd(-7,7)*f;c.lado=-(c.lado||1);SND.toc(.5+f);SND.bate(f);sente('d')}}c.rot+=(c.vr||0)*dt*(c.y>0?1:0);c.x=clamp(c.x+(c.y>0?(c.lado||1)*.25*dt:0),-.18,.22);
  if(c.t>(NAMAO.jeito(c.kg)=='a'?.2:3.8))carta()}
 const qual=(sp,k)=>{if(!sp.cm)return Math.pow(clamp((k-sp.kg[0])/(sp.kg[1]-sp.kg[0]),0,1),1/1.15);let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;ESPECIES.peso(sp,m)<k?a=m:b=m}return(a+b)/2};
 function carta(){const c=conves,sp=SP[c.sp],q=qual(sp,c.kg),o=c.o;G.held=false;conves=null;G.f=G.F=null;G.st='idle';const cm=Math.round(c.comp*100),tr=o.treino,f=o.fuga;let neu=false,rec=false;
  if(!tr){const g=VIDA.registra(sp,c.kg,q,false);neu=g.neu;rec=g.rec;S.combo++;S.best=Math.max(S.best,S.combo);S.catches++;RITMO.pegou(S.saida,sp.id,c.kg);ENCONTROS.peixe();LUGAR.pescou();useBait();if(f&&f.lenda)LENDAS.pegou(f,c.kg);else if(f)S.fuga=S.fuga.filter(x=>x!=f);prog('fish',{sp,st:stars(q)});addXP(Math.round(E.xp*[1,1.7,3,6,12][sp.r]*(neu?2:1)*(c.kg>PEIXE[c.sp].portes[2]?2:1)));save()}
  const p=Math.round(price(sp,q,false)*(1+Math.min(10,Math.max(0,S.combo-1))*.08)*(1+BOATS[S.boat].b));SND.win(sp.r);rede=null;
  NAMAO.pega({sp,q,sh:false,kg:c.kg,c:cm,comp:c.comp,p,cb:(1+Math.min(10,Math.max(0,S.combo-1))*.08)*(1+BOATS[S.boat].b),neu,rec,fuga:f,...(o.engoliu?{engoliu:1}:{}),treino:tr&&{outra:()=>treina(c.sp,treino&&treino.kg),para:()=>{para();SND.click()}},de:NAMAO.pose(c)})}
 // o que você solta também cresce por aqui
 function solta(c,quieto){RITMO.soltou(S.saida,c.sp);const e=[Math.sin(FP.look.y+FP.st.yaw)*3+OFF.x,Math.cos(FP.look.y+FP.st.yaw)*3+OFF.z];if(!quieto||!FP.ok||!S.view){SIN.anel(e[0],e[1],1.3,1.8,1);SIN.redemoinho(e[0],e[1],.6,1);SND.agua(.9);SND.plop()}addXP(Math.round(E.xp*1.5));{const d=S.diario.find(d=>d.m=='pegou'&&d.sp==c.sp&&Math.abs(d.kg-c.kg)<=c.kg*.001);if(d)d.s=1}
  if(LENDAS.soltou(c.sp,c.kg))return;lembra({sp:c.sp,kg:c.kg,e:S.env,s:S.env?0:S.spot,x:Math.round(e[0]),z:Math.round(e[1]),t:Date.now(),n:0,a:0,m:'solto'})}

 // ---------- Treino: direto na briga ----------
 // acha a espécie pelo id do jogo, pelo id do JSON ou pelo nome do estilo (o exemplo dele)
 const acha=t=>{t=String(t||'').toLowerCase();const e=PERFIL.EXEMPLO[t]||t,s=SP[e]||ESPECIES.porJid[e];return morde(s)?s.id:null};
 // o treino é ali mesmo onde a pessoa está, com equipamento emprestado que dá conta do peixe
 // entre pedir o peixe e ele entrar na linha passa meio segundo: quem nesse tempo foi para a vista de lado ou pegou o leme fica sem ele
 const segue=()=>on()&&G.st=='idle'&&!G.modal&&!NAV.remo;
 function treina(sp,kg){sp=acha(sp)||'corvina';const pf=PERFIL(sp),pedra=sp=='robalo'||(pf.ini||[]).includes('raiz');const c=PEIXE[sp].portes;if(!treino)de=FB().remo&&MARGEM.on?[+OFF.x.toFixed(1),+OFF.z.toFixed(1),+NAV.h.toFixed(2)]:null;treino={sp,kg};const k=kg>0?clamp(kg,c[0],c[3]*1.2):+rnd(c[1]*1.1,c[2]).toPrecision(3);
  if(!S.view){S.view=1;resize()}reset();NAV.troca&&NAV.remo&&NAV.modo(false);let az=FP.look.y+FP.st.yaw,d=rnd(12,17);
  // o robalo mora na raiz: o barco vai para perto do mangue
  const no=MARGEM.on&&FB().remo&&pedra&&MARGEM.raiz(),m=!MARGEM.on&&FB().remo&&pedra&&LUGAR.coisas.filter(c=>c.k!='junco');if(m&&m.length){const a=m.reduce((q,c)=>Math.hypot(c.x,c.z)<Math.hypot(q.x,q.z)?c:q),n=Math.hypot(a.x,a.z),h=Math.atan2(a.x,a.z);NAV.poe(a.x*(1-20/n),a.z*(1-20/n),h);if(NAV.anc)NAV.ancora();NAV.ancora();FP.look.y=FP.look.base=FB().vira;FP.look.ty=0;az=h+(Math.random()<.5?-.35:.35);d=11}
  else if(no){NAV.poe(no[0],no[1],no[2]);if(NAV.anc)NAV.ancora();NAV.ancora();FP.look.y=FP.look.base=FB().vira;FP.look.ty=0;az=no[2]+(Math.random()<.5?-.3:.3);d=Math.min(11,MARGEM.alcance(az,11))}
  // os outros dois brigam em água limpa: procura, a partir de onde se olha, o lado sem raiz nem pedra por perto
  else if(FB().remo){const q=MARGEM.on&&MARGEM.largo();if(q){NAV.poe(q[0],q[1],q[2]);if(NAV.anc)NAV.ancora();NAV.ancora();FP.look.y=FP.look.base=FB().vira;FP.look.ty=0;az=q[2]}const livre=a=>Math.min(MARGEM.on&&MARGEM.alcance(a,d+6)<d+5?0:40,...LUGAR.coisas.filter(c=>c.k!='junco').map(c=>Math.hypot(c.x-OFF.x-Math.sin(a)*(d+9),c.z-OFF.z-Math.cos(a)*(d+9))-c.rc));let m=livre(az),a0=az;for(const g of[.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1])if(m<20&&livre(a0+g)>m){m=livre(a0+g);az=a0+g}}
  la=[OFF.x,OFF.z];fr=.25;dz++;V.el=V.ael=ELM;V.l=V.al=0;arma=true;const p=[Math.sin(az)*d,-(f=>pf.auto?clamp(f*pf.casa,.6,f-.3):Math.min(sp=='robalo'?1.6:9,f-.3))(fundo(Math.sin(az)*d,Math.cos(az)*d)),Math.cos(az)*d];const go=()=>{arma=false;if(!segue()){if(!on())toast('O treino só vale em primeira pessoa.');return}comeca({sp,kg:k,firme:rnd(.72,.95),rasgo:.04,fuga:null,pos:p,treino:1})};G.st='idle';setTimeout(go,650)}
 // peixe já fisgado, para uma cena pronta (encontros.js). O equipamento certo vem junto. az: rumo no mundo, d: metros
 function prende(sp,kg,az,d){sp=acha(sp);if(!sp||!on()||G.st!='idle')return false;reset();if(NAV.remo)NAV.modo(false);fr=.25;dz++;V.el=V.ael=ELM;V.l=V.al=0;arma=true;const f=fundo(Math.sin(az)*d,Math.cos(az)*d),p=[Math.sin(az)*d,-Math.min(1.6,Math.max(.5,f-.3)),Math.cos(az)*d];FP.look.base=az-FP.st.yaw;FP.look.ty=0;setTimeout(()=>{arma=false;if(segue())comeca({sp,kg,firme:.9,rasgo:.04,fuga:null,pos:p,cede:1})},500);return true}
 // o treino leva o barco para outro lugar: guarda de onde ele saiu, para voltar no fim. Quem remou para longe dali fica onde está
 function para(){const v=treino&&volta();treino=de=null;if(v){NAV.poe(v[0],v[1],v[2]);if(NAV.anc)NAV.ancora();NAV.ancora()}}
 const fecha=()=>{if(treino&&!B&&!arma)para()},volta=()=>de&&la&&Math.hypot(OFF.x-la[0],OFF.z-la[1])<60?de:null;
 let tz=0;function depois(ms){clearTimeout(tz);tz=setTimeout(()=>{if(treino&&G.st=='idle'&&!G.modal){abre('treino')}},ms)}

 // ---------- Um passo e um quadro ----------
 function passo(dt){anda(dt);if(!B&&(Q.x||Q.z)&&!(I&&(jig()||I.bo)&&!I.seco)){const k=Math.max(0,1-dt*3.2);Q.x*=k;Q.z*=k;if(Math.hypot(Q.x,Q.z)<.004)Q.x=Q.z=0}puxou=Math.max(0,puxou-dt);if(rede&&(rede.t+=dt)>.75)rede=null;if(G.st=='fight'){if(!B){G.st='idle';return}luta(dt)}else if(G.st=='deck'){if(conves)bate(dt);else G.st='idle'}else if(I)isca(dt);else G.st='idle'}
 // esperando a mordida, o olhar sobe o que faltar para a ponta da vara caber na tela, sem perder a boia
 function ponta(){if(!I)return 0;const{olho:e,ft}=FP.campo,T=ROD.tip(),L=FP.look,h=Math.atan(ft),a=Math.atan2(T[1]-e[1],Math.hypot(T[0]-e[0],T[2]-e[2])),b=Math.atan2(-e[1],Math.hypot(I.x-e[0],I.z-e[2])),n=G.D||10,base=-.42*(1-sv(2.5,10,n))+.36*sv(.45,1.2,V.el)*sv(2.5,7,n);return clamp(Math.min(a-h*(jig()&&innerHeight>innerWidth?.5:.86),b+h*(jig()?.9:I.bo?.5:.74))+.11-base,-.3,jig()?.7:.45)}
 // a vista vai atrás da boia ou do peixe, a não ser que a pessoa esteja olhando em volta
 let zoada=-99;                                                                                  // a última vez em que o barco fez barulho andando: o mesmo limite de 0,2 da mordida (ECON.sinal)
 function quadro(dt){if((NAV.vel-.5)*.6*FB().ruido>.2)zoada=G.t;if(perda&&(perda.t+=dt)>perda.d)perda=null;if(!B&&fila.length){for(const a of fila)toast(...a);fila=[]}document.body.classList.toggle('briga',on()&&(G.st=='fight'||G.st=='deck'));puxao(performance.now());if(!ativa()){if(B||I||conves)limpa();return}olha=Math.max(0,olha-dt);const L=FP.look,k=Math.min(1,dt*(G.st=='fight'?1.7:1.1));
  if(G.st=='deck'){L.tp+=(-.62-L.tp)*Math.min(1,dt*3);L.base+=gira(FB().vira-L.base-L.ty)*Math.min(1,dt*4);L.ty*=1-Math.min(1,dt*4);return}if(olha)return;
  // peixe entre a pessoa e a ponta da vara: visto da ponta, o rumo aponta para dentro do barco. De perto vale o rumo a partir dos olhos
  let a=B?B.b:G.az;if(B&&B.dh<6){const e=FP.campo.olho;a+=gira(Math.atan2(B.p[0]-e[0],B.p[2]-e[2])-a)*(1-sv(4,6,B.dh))}L.base+=gira(a-FP.st.yaw-L.base-L.ty)*k;L.ty*=1-k;
  // de barco alto se olha mais para baixo
  const n=B?B.dh:G.D||10,b={eye:BORDO.olho(B3[S.boat])},p=B&&noBarco(B.p),al=B?clamp(Math.atan2(b.eye[1]+FB().pe*(1-NAV.senta),Math.hypot(p[0]-b.eye[0]-Q.x,p[2]-b.eye[2]-Q.z)),.36,1.1):.42;L.tp+=(-al*(1-sv(2.5,10,n))+.36*sv(.45,1.2,V.el)*sv(2.5,7,n)+ponta()-L.tp)*Math.min(1,dt*3.2)}
 // a briga parou no meio (o barco afundou, a imagem caiu, a pessoa viajou): o peixe vai embora, mas continua por ali
 function limpa(){if(B&&!B.fim&&ficha&&ficha.bicho)ficha.bicho.fim('parou',B.p);else if(B&&!B.fim&&ficha&&!ficha.treino){const o=ficha;anota({sp:o.sp,kg:o.kg,m:'parou',t:B.t,mx:B.mx,f:deNovo(o)});foge(o,'parou',B.p)}if(ativa())G.st='idle';Q.x=Q.z=0;B=I=r=rede=conves=pend=null;arma=false;SND.canta(0,true)}
 // o barco andou: o que está na água fica para trás
 function move(dx,dz){if(I){I.x-=dx;I.z-=dz}if(B){B.p[0]-=dx;B.p[2]-=dz;if(B.toca){B.toca[0]-=dx;B.toca[2]-=dz}}}
 // força na ponta da vara, em newtons, e a mesma força como vetor: é ela que puxa o barco, na direção do peixe (t: ponta da vara)
 // vara mais forte verga igual com mais força: o desenho recebe a força dividida pela classe dela
 const forca=()=>{if(B)return B.T/(B.va||1)*(B.coca>AVISO&&G.held?1+.22*B.coca*Math.sin(G.t*47):1);if(I){// a boia e o chumbo pesam conforme a velocidade ao quadrado, e a cada volta da manivela a ponta balança. Aumentado para se ver (ajuste do jogo)
   const a=jig()&&!I.seco?JIG.peso[S.eq[2]]*(I.ps||0)*clamp(1+.45*I.vy,.5,1.9):I.solta?0:I.tenso*(.35+eq().c.g*.012+2.1*Math.min(4,I.va*I.va));return((r?r.puxa:0)+(I.tr||0))*TRALHA.jeito().sente+a*(1+.22*Math.sin(G.reelA||0)*Math.min(1,rit))+.03+(I.preso||0)+(I.tq||0)+(puxou>.12?5:0)}return 0};
 function reboca(t){if(!B||!(B.T>0))return null;const u=[0,1,2].map(i=>B.p[i]-t[i]),f=Math.min(B.T,FB().reb)/(Math.hypot(...u)||1);return u.map(v=>v*f)}
 const folga=()=>B?B.folga:I&&jig()&&!I.seco?r&&r.queda?1.3:I.solta?.12:clamp(I.fo*2,0,.5):I&&!I.tenso&&!(r&&r.puxa>.3)?.5:0;

 // ---------- Desenho ----------
 const INKB='#10202a';
 // marca de sombra do peixe para o sinais.js
 // mais funda ou em água turva, mais apagada, até sumir
 // a lanterna submarina, presa do lado do barco para onde se olha: um clarão esverdeado dentro da água
 const facho=()=>{if(!(sky.night>.15&&has('lanterna')&&(I&&!I.seco||B)))return[];const b=B3[S.boat],a=B?B.b:G.az,n=(FB().beira?borda(b,[0,0,0],noBarco([Math.sin(a)*30,0,Math.cos(a)*30])):b.zf*.55)+1.7;return[{k:SIN.LUZ,x:Math.sin(a)*n+OFF.x,z:Math.cos(a)*n+OFF.z,r:2.6,along:1,giro:0,a:.5*sky.night,t:.5,d:1,c:0}]};
 function sombras(){return facho().concat(sombras0())}
 function sombras0(){if(I&&I.sg){const q=I.sg,v=FP.dentro([q.x,-I.dp,q.z]);return v&&v[1]>.05?[{k:SIN.SOMBRA,x:q.x+OFF.x,z:q.z+OFF.z,r:compr(q.kg)*.8,along:.5,giro:Math.PI/2-q.g,a:q.a*Math.min(1,1.3*Math.pow(v[1],.7)),t:G.t*.3,d:1e9,c:0}]:[]}
  if(!B||B.ar||ficha.bicho)return[];const y=-B.p[1],s=B.comp,Y=Math.min(9,FP.limpido*2.5);if(y>Y)return[];return[{k:SIN.SOMBRA,x:B.p[0]+OFF.x,z:B.p[2]+OFF.z,r:s*.62,along:.5,giro:Math.PI/2-B.psi,a:1.2*(1-y/Y),t:B.fase*.05,d:1e9,c:0}]}
 const u0=()=>Math.max(1,Math.round(H/170));
 function peixe(q,s,rot,vira,corta){const k=q[3]/q[2]*s;const S2=sprite(SP[B?B.nome:conves.sp],clamp(26+s*30,30,90),false)[Math.floor(G.t*(B&&B.ar?14:7))%4].cv,e=Math.max(8,k)/S2.width;g.save();if(corta){g.beginPath();g.rect(0,0,1e4,corta);g.clip()}g.translate(q[0],q[1]);g.scale(vira,1);g.rotate(rot);g.drawImage(S2,-S2.width*e/2,-S2.height*e/2,S2.width*e,S2.height*e);g.restore();return k}
 function desenha(proj,sh,casco){W=FP.W;H=FP.H;const u=u0();
  if(B){const p=B.p,W0=proj([p[0],FP.height(p[0],p[2]),p[2]]);
   if(B.ar&&W0){const q=proj(p);if(q){const dir=lado(proj,p);peixe(q,B.comp,clamp(-B.v[1]*.22,-1.1,1.1)+Math.sin(B.fase)*.5,dir,W0[1]+1)}}
   else if(B.fora>.03&&W0){// cansado, do lado do barco: vira de lado e a cabeça sobe e desce. Boca para fora é a hora
    const c=Math.cos(B.gir),s=clamp(B.fora,0,1),q=proj([p[0],FP.height(p[0],p[2])+(-.16+.2*s*(c*.5+.5))*Math.min(1.4,B.comp),p[2]]);if(q){const a=-.25-.45*s*(c*.5+.5),l=lado(proj,p,1);g.globalAlpha=.42*Math.min(1,s*2);peixe(q,B.comp,a,l);g.globalAlpha=1;peixe(q,B.comp,a,l,W0[1]+Math.max(1,q[3]/q[2]*.03))}}
   else if(B.cl>0){const v=FP.dentro(p),q=v&&v[1]>.06&&proj(v[0]);if(q){const w=q[3]/q[2]*B.comp,h=Math.max(1,w*.09),c=(a,b,c)=>px(q[0]-w*a,q[1]+h*b,c,Math.max(1,w*a*2),h);g.globalAlpha=Math.min(.95,v[1]*2.6)*Math.sin(Math.PI*clamp(B.cl/CLARAO,0,1));c(.26,-1,'#cfe9e0');c(.4,0,'#ffffff');c(.3,1,'#b4d6cc');g.globalAlpha=1}}}
  if(rede){const p=B?B.p:B2?B2.p:[0,0,2],a=proj([p[0],0,p[2]])||[W/2,H*.7,2,100],t=clamp(rede.t/.17,0,1),v=rede.t>.17?clamp((rede.t-.17)/.5,0,1):0,s=redeSpr(),k=Math.max(1,Math.round(H/110)),x=W*.86+(a[0]-W*.86)*t,y=H*1.15+(a[1]-H*1.15)*t-v*H*.12+v*v*H*.5;g.drawImage(s,Math.round(x-13*k),Math.round(y-12*k),s.width*k,s.height*k)}
  if(conves&&!NAMAO.noConves()){const c=conves,b=B3[S.boat],w=casco([c.x,b.fy+.1+c.y,b.eye[2]+FB().zd]),q=proj(w);if(q)peixe(q,Math.min(c.comp,.95),c.y>0?Math.sin(c.rot)*.7:Math.sin(c.rot)*.18,(c.lado||1)>0?1:-1)}
  if(B&&S.nivel<2&&!B.rede)barra(u,proj);else bx=null;if(perda)imagem(u)}
 // para que lado da tela o peixe está virado
 const lado=(proj,p,barco)=>{if(barco)return p[0]*Math.cos(FP.look.y+FP.st.yaw)-p[2]*Math.sin(FP.look.y+FP.st.yaw)>0?-1:1;const a=proj(p),b=proj([p[0]+B.v[0]*.1,p[1],p[2]+B.v[2]*.1]);return a&&b&&b[0]<a[0]?-1:1};
 // boia: afunda conforme a força da boca. Reserva pequena: até o siri mexe nela
 function boia(q,sh){if(jig()&&I&&!I.seco)return;/* o jig não leva boia: a linha entra direto na água */W=FP.W;H=FP.H;const b=Math.max(H>300?3:2,Math.round(q[3]/q[2]*.11)),F=(r?r.puxa:0)+(I&&I.tr||0),dn=b*3.7*(1-Math.exp(-F/1.15)),deita=I&&(I.seco||r&&r.vem>0&&I.fo>.12);if(deita){const s=Math.round(Math.sin(G.t*3)*b*.2),y=q[1]-b+s*.5;px(q[0]-b*2,y,sh('#ffffff'),b*2,b);px(q[0],y,sh('#ff5d4a'),b*2,b);px(q[0]+b*2,y+b*.3,sh('#ffd23f'),b,Math.max(1,b*.3));return}const x=q[0]+(r&&F>.1?r.lado*b*.9:0)+(F>.1&&F<1?Math.sin(G.t*31)*b*.12:0);if(dn>b*3)return;g.save();g.beginPath();g.rect(0,0,W,q[1]+1);g.clip();px(x-b,q[1]-b*2+dn,sh('#ff5d4a'),b*2,b);px(x-b,q[1]-b+dn,sh('#ffffff'),b*2,Math.max(1,b-dn*.5));px(x,q[1]-b*3+dn,sh('#ffd23f'),Math.max(1,b*.3),b);g.restore()}
 // Barra: um tubo de vidro ao lado da vara, mais grosso quando se joga do sofá. De baixo para cima: frouxa (azul), verde, limite da linha (vermelho). O traço claro é o freio
 let bx=null,bt=0;
 function barra(u,proj){const m=proj(ROD.at(.42)),dt=clamp(G.t-bt,0,.1),longe=G.cel?1.4:1,al=W>H?clamp((m?m[0]:W*.6)+W*.085,W*.12,W*.9):W*.08;bt=G.t;bx=bx===null||Math.abs(bx-al)>W*.6?al:bx+(al-bx)*Math.min(1,dt*5);
  const h=Math.round(H*(W>H?.36:.25)*Math.sqrt(longe)),w=Math.round(4*u*longe),x0=Math.round(bx),y0=Math.round(H*(W>H?.63:.5)+Math.sin(G.t*1.3)*u*.4),E1=B.lim0,Y=T=>Math.round(h*Math.pow(clamp(T/E1,0,1),.82)),z=(a,b,c,c2)=>{const A=Y(a),D=Y(b);if(D<=A)return;px(x0,y0-D,c,w,D-A);px(x0,y0-D,c2,u,D-A)};
  px(x0-u,y0-h-u,INKB,w+2*u,h+2*u);px(x0-u*2,y0-h,INKB,w+4*u,h);px(x0,y0-h,'#24404c',w,h);
  z(0,B.A?B.az:E1*.055,'#3f86c8','#7db8ea');z(B.lo,Math.min(B.hi,B.lim*.985),'#4fae5a','#93dc7c');z(Math.max(B.lim*.9,0),E1,'#c93a30','#ff8a70');
  // dentes: o vidro marcado
  for(let i=1;i<5;i++)px(x0+w-u,y0-Math.round(h*i/5),'rgba(255,255,255,.22)',u,1);
  // freio: garra dos dois lados do tubo
  const f=y0-Y(B.Fd||B.freio);px(x0-3*u,f-u,INKB,3*u,2*u+1);px(x0+w,f-u,INKB,3*u,2*u+1);px(x0-3*u+1,f,'#ffe08a',3*u,Math.max(1,u));px(x0+w,f,'#ffe08a',3*u-1,Math.max(1,u));
  // ponteiro: chumbo pesado que corre no tubo
  const ta=B.raspa||B.torc>.5||B.coca>AVISO&&G.held?Math.sin(G.t*70)*u*.8:0,p=y0-Y(P.y)+ta,c=B.T>B.lim*.86&&Math.sin(G.t*36)>0?'#ff8a70':'#ffffff';px(x0-2*u,p-2*u,INKB,w+4*u,4*u);px(x0-u,p-u,c,w+2*u,2*u);px(x0-u,p,'#b9c6cc',w+2*u,u)}

 // ---------- O que voltou na linha ----------
 // sem texto: a imagem mostra o erro. Linha puída, linha estourada, anzol aberto, anzol limpo, pedaço de boca, carretel vazio
 const IMG={};
 function anzol(k){if(IMG[k])return IMG[k];const b=new Buf(38,46),L='#e6f0f0',A='#c3ced2',arco=(cx,cy,ra,a0,a1,c,w=2)=>{for(let i=0;i<=24;i++){const a=a0+(a1-a0)*i/24;b.line(cx+Math.cos(a)*ra,cy+Math.sin(a)*ra,cx+Math.cos(a)*ra+.5,cy+Math.sin(a)*ra,c,w)}};
  if(k=='torceu'){for(let i=0;i<70;i++){const t=i/69,w=1.5+t*4.5,x=19+Math.sin(t*26)*w,y=2+t*27;b.set(x,y,L);b.set(x+1,y,Math.cos(t*26)>0?'#ffffff':A)}arco(19,34,5,0,6.3,L,1);arco(23,37,4,0,4.6,A,1)}
  else if(k=='cortou'){b.line(19,1,19,20,L,2);b.line(17,21,22,18,'#ffffff',2);for(let i=0;i<5;i++){const x=5+i*6,y=30-Math.abs(i-2)*2;for(let j=0;j<7;j++)b.line(x-3+j*.5,y+j,x+3-j*.5,y+j,j<5?'#f4f0e0':'#cfc6ae',1)}arco(19,24,16,.35,2.8,'#c9606a',3)}
  else if(/estourou|salto/.test(k)){for(let i=0;i<34;i++){const t=i/33;b.set(19+Math.sin(t*9)*(1+t*5),2+t*30,L);b.set(20+Math.sin(t*9)*(1+t*5),2+t*30,L)}arco(16,34,4,0,5.2,L,1);if(k=='salto'){for(const[x,y]of[[28,26],[31,33],[8,30]]){b.line(x,y,x,y+3,'#7db8ea',2)}}}
  else if(/puida|raiz/.test(k)){const D='#d9c9a0';b.line(17,1,18,12,L,3);b.line(18,12,19,20,'#fff6dc',2);b.line(19,20,19,27,'#fff6dc',1);b.line(16,9,13,6,D,1);b.line(20,14,24,11,D,1);b.line(17,17,13,15,D,1);b.line(20,20,24,18,D,1);b.line(19,27,14,33,'#fff6dc',1);b.line(14,33,13,39,D,1);b.line(19,27,20,42,'#fff6dc',1);b.line(19,27,25,32,D,1);b.line(25,32,27,38,'#fff6dc',1);if(k=='raiz'){b.line(6,33,31,29,'#7a5a3c',3);b.line(22,30,28,37,'#7a5a3c',2);b.line(12,32,9,40,'#5f8a45',2)}}
  else if(k=='acabou'){arco(19,24,14,0,6.3,A,2);arco(19,24,7,0,6.3,'#7c8a92',2);for(let i=0;i<8;i++){const a=i*.785;b.line(19+Math.cos(a)*8,24+Math.sin(a)*8,19+Math.cos(a)*13,24+Math.sin(a)*13,'#56666e',1)}b.set(19,24,'#26323c')}
  // pedaço de peixe com rodelas de ventosa na pele (fundo.js)
  else if(k=='ventosa'){b.line(6,1,6,17,L,1);for(let x=0;x<30;x++){const h=x<22?10+Math.sin(x/22*3.1)*4:11-(x-22)*.9;b.line(4+x,25-h*.75,4+x,25+h,x<2?'#f2a0a0':x<4?'#d86a70':'#6f7f88',1);b.line(4+x,25+h*.3,4+x,25+h,x<2?'#f2a0a0':'#aebcc2',1)}for(const[x,y,r]of[[11,21,3.4],[19,20,3],[15,29,3.2],[24,28,2.6],[27,20,2.1]])arco(x,y,r,0,6.3,'#f3d9cf',1),b.set(x,y,'#c9606a')}
  else{b.line(23,1,23,13,L,1);arco(23,15,1.6,0,6.3,A,1);b.line(23,17,23,29,A,2);
   if(k=='abriu'){b.line(23,29,20,36,A,2);b.line(20,36,11,42,A,2);b.line(11,42,5,42,A,1);b.line(9,41,11,38,A,1)}
   else{arco(17,29,6,0,3.14,A,2);b.line(11,29,11,22,A,1);b.line(11,23,14,26,A,1)}
   if(k=='rasgou'){b.line(9,24,14,22,'#f2a0a0',3);b.line(9,27,12,27,'#d86a70',2);b.line(12,21,15,20,'#f7c0b8',1)}
   if(/cabeca/.test(k)){for(let i=0;i<15;i++){const h=9-Math.abs(i-8)*.5|0;b.line(4+i,33-h*.6,4+i,33+h*.7,i<3?'#d86a70':i<5?'#f2a0a0':'#8fa9b4',1);b.line(4+i,33+h*.2,4+i,33+h*.7,i<5?'#f2a0a0':'#dfe8ea',1)}b.set(14,31,'#101820');b.set(15,31,'#ffffff')}
   if(/^(roubado|orca)$/.test(k)){for(const[x,y]of[[8,34],[14,37],[26,35],[29,30],[11,41]])b.set(x,y,'#dfe8ea')}
   if(k=='mordida'){b.line(12,34,20,35,'#ff9a7a',3);b.line(20,34,24,30,'#ff9a7a',3);b.line(24,30,25,26,'#ffb49a',2);for(const[x,y]of[[13,33],[15,33],[17,33],[14,36],[16,36]])b.set(x,y,'#7a2a20')}
   if(k=='ralou'){for(const[x,y,d]of[[23,4,-5],[24,7,5],[22,10,-6],[24,11,4]])b.line(x,y,x+d,y-2,'#d9c9a0',1);b.line(23,5,23,11,'#fff6dc',1)}
   if(k=='lascou'){b.line(23,17,23,23,'#7d8a92',6);b.line(21,18,21,22,'#aab6bd',2);b.line(20,20,25,18,'#ffffff',1);b.line(21,23,26,20,'#e8eef0',1)}
   if(k=='lama'){b.line(11,31,20,35,'#6b5637',4);b.line(21,33,24,28,'#7d6643',3);b.line(12,30,14,28,'#8a7450',2);b.set(15,39,'#6b5637');b.set(15,41,'#6b5637');b.set(20,40,'#7d6643')}
   if(k=='comida'){b.line(13,34,20,35,'#ff9a7a',3);b.line(20,33,23,30,'#ffb49a',2);b.set(12,33,'#7a2a20')}
   if(/soltou|limpo/.test(k)){b.line(30,20,30,26,'#ffffff',1);b.line(27,23,33,23,'#ffffff',1)}}
  return IMG[k]=b.outline(INK).canvas()}
 function mostra(k,d){perda={k,t:0,d}}
 function imagem(u){const s=anzol(perda.k),t=perda.t,k=Math.max(1,Math.round(H/190)),w=(s.width+10)*k,h=(s.height+8)*k,e=sv(0,.22,t)*(1-sv(perda.d-.3,perda.d,t)),x=Math.round(W/2-w/2),y=Math.round(H*.6-h/2+(1-e)*H*.6);px(x-k,y,INK,w+2*k,h);px(x,y-k,INK,w,h+2*k);px(x,y,'#f6efdc',w,h);px(x,y+h-k*2,'#dccfae',w,k*2);const bal=Math.round(Math.sin(t*5)*Math.exp(-t*1.2)*k*2);g.drawImage(s,x+5*k+bal,y+4*k,s.width*k,s.height*k)}
 let redeC=null;function redeSpr(){if(redeC)return redeC;const b=new Buf(52,60);for(let i=0;i<=40;i++){const a=i/40*6.283,x=13+Math.cos(a)*12,y=12+Math.sin(a)*7;b.line(x,y,x+.6,y,'#d8a860',2)}for(let i=0;i<6;i++){b.line(3+i*4,14,7+i*2.6,27,'#e6eef0',1);b.line(23-i*4,14,19-i*2.6,27,'#c9d8dc',1)}b.line(7,27,20,27,'#c9d8dc',1);b.line(22,17,50,57,'#a0713e',3);b.line(23,17,50,55,'#c9975a',1);return redeC=b.outline(INK).canvas()}

 // ---------- Painel: tralha, treino e diário ----------
 let aba='tralha';
 // o que aparece no treino: um exemplo de cada estilo (PERFIL.EXEMPLO) e as duas outras espécies feitas à mão
 const JEITOS={foguete:'Corre longe e reto.',acrobata:'Salta sem parar e sacode o anzol.',pedra:'Mergulha para a toca. Preso lá dentro, dê folga ou puxe de lado.',cabecada:'Bate a cabeça em séries. Mão firme na batida, traga na pausa.',circulo:'Roda embaixo do barco. Vara para o lado contrário.',colado:'Gruda no fundo. Puxão firme e curto, ou uma pausa.',enrola:'Rola na linha, cada vez mais depressa, e torce. Alivie para destorcer.',serrador:'Corta a linha com o dente. Só o líder de aço aguenta.',cardume:'Leve, treme sem parar, e os outros vêm logo atrás.',beliscador:'Rouba a isca e briga em arrancos curtos.',peso_morto:'Pesado e lento. Trazido depressa, pesa o dobro.',trem:'Não para nunca.',jato:'Solta tinta e escapa se a linha afrouxa.',robalo:'Corre para a raiz e salta.',miraguaia:'Desce e pesa.'};
 const MOT={pegou:['Embarcado',''],estourou:['A linha estourou','Força demais para a linha. Solte um pouco o freio ou baixe a vara antes do limite.'],puida:['Linha puída','Ela foi perdendo força: recolher com ele correndo ou forçar a manivela com ele pesado torce a linha, e raspar em pedra, raiz ou casco come. Quando a manivela ficar áspera, largue por uns segundos: a linha destorce.'],salto:['Estourou no salto','Quando ele pula, baixe a vara e dê folga por um instante.'],raiz:['Enroscou','Ele chegou na raiz, na pedra ou na toca. Aperte o freio cedo e puxe de lado para virar a cabeça dele. Preso lá dentro, dê linha frouxa por uns segundos ou puxe para um lado só: puxar reto rala a linha.'],
  torceu:['A linha torceu até partir','Ele roda na linha. Quando o limite começar a descer, alivie a força até ela destorcer.'],cortou:['Cortou a linha no dente','Esse tem dente. O líder de aço da loja aguenta.'],
  acabou:['Acabou a linha','Ele levou o carretel inteiro. Mais freio, ou solte a âncora e vá atrás.'],soltou:['O anzol soltou','Linha frouxa por muito tempo, ou fisgada fraca.'],rasgou:['Rasgou a boca','Puxado acima do verde por muito tempo, ou fisgada forte demais. Com linha e vara de peixe grande a mão tem de ser leve; em Tralha dá para usar um conjunto menor.'],abriu:['O anzol abriu','Aguentou mais que o ferro do anzol.'],parou:['A briga parou no meio','Ele ficou com a isca e foi embora.'],roubado:['Um tubarão levou','Ele sentiu o peixe se debatendo. Traga o peixe mais rápido, ou mude de lugar se o tubarão continuar rondando.'],cabeca:['Só voltou a cabeça','Um tubarão mordeu o peixe na linha. Traga o peixe mais rápido, ou mude de lugar.'],orca:['Uma orca levou','Elas esperam o peixe subir. Afrouxe e deixe ele fundo até elas perderem o interesse, ou traga de uma vez.'],orcacabeca:['Só voltou a cabeça','Uma orca tirou o resto da linha, com cuidado. Fundo, elas não vão buscar.'],arrancou:['Arrancou a isca da boca','Fisgada forte demais para esse peixe.']};
 // o que gastou a linha ou soltou o anzol naquela briga, quando dá para saber (B.causa, em briga.js)
 const CAUSA={fraca:'A fisgada foi fraca e o anzol pegou só na beirada.',frouxa:'A linha ficou frouxa e o anzol escorregou.',forte:'A fisgada foi forte demais e abriu um rasgo.',vermelho:'Muito tempo de força acima do verde.',batida:'A vara ou a manivela andou enquanto ele batia a cabeça, e o furo do anzol foi abrindo. Mão firme na batida, traga na pausa.',travado:'Ele travou e pesou, e a vara ou a manivela continuou puxando: o furo do anzol foi abrindo. Mão firme enquanto ele pesa, traga quando ele larga.',toco:'A linha ralou em pedra, raiz ou na toca.',casco:'A linha ralou no casco quando ele passou por baixo do barco. Leve a vara para o lado em que ele saiu.',freio:'A manivela girou enquanto ele levava linha, e isso torce a linha até ela partir.',manivela:'A manivela foi forçada com ele pesado demais e torceu a linha.',limite:'Tempo demais perto do limite da linha.',dente:'O dente foi cortando aos poucos.',incerto:'Não deu para saber o que foi.'};
 Object.assign(MOT,{leao_roubado:['Um leão-marinho levou','Ele segue o barco e espera a briga. Traga o peixe mais rápido, dê linha quando o peso mudar ou vá pescar longe dele.'],leao_cabeca:['Só voltou a cabeça','Um leão-marinho puxou de um lado e você do outro. Com linha solta ele às vezes larga o peixe.']});
 // peixe que ninguém chegou a ver: só a força na linha dá uma ideia
 const vulto=kg=>kg<1?'Era leve.':kg<5?'Pesava como um peixe médio.':kg<20?'Era pesado.':'Era muito pesado.';
 const icone=k=>show(anzol(k),1.35);
 // a folha cresce com a lista e passava da tela sem rolar (a altura máxima dela é relativa a uma linha de grade que também cresce)
 function painel(B0,ti){B0.parentElement.style.maxHeight='calc(100vh - 36px)';ti.textContent='Pesca nova';tabs([['tralha','Tralha'],['treino','Treino'],['diario','Diário'],['achados','Achados'],['como','Como funciona']],aba,v=>aba=v);
  if(aba=='tralha'&&!TRALHA.painel(B0)){
   row(show(icon('boia'),4),'<b>Pesca nova</b><p>'+(S.pesca?(on()?'Ligada, em todos os lugares e com todos os peixes.':'Ligada, mas só vale em primeira pessoa.'):'Desligada: vale a pesca de antes.')+'</p>',S.pesca?'Desligar':'Ligar',()=>{SND.click();S.pesca=S.pesca?0:1;S.pn=1;reset();save();render();dock()},false,!!S.pesca,!S.pesca);
   row(show(icon('mapa'),4),'<b>Nível: '+NIVEIS[S.nivel].n+'</b><p>'+NIVEIS[S.nivel].txt+'</p>','Mudar',()=>{SND.click();S.nivel=(S.nivel+1)%3;save();render()});
   const L=(ti,arr,i,ic)=>{const o=arr[S.eq[i]];row(ic,'<b>'+ti+': '+o.n.toLowerCase()+'</b><p>'+o.txt+'</p>','Trocar',()=>{SND.click();do S.eq[i]=(S.eq[i]+1)%arr.length;while(!VENDE(arr[S.eq[i]]));save();render()})};
   const mc=Math.max(S.line,S.rod);
   if(mc){const u=Math.min(teto(),mc);row(show(lineIcon(usa(S.line)),3),'<b>Conjunto: '+LINES[usa(S.line)].n.toLowerCase()+' e '+RODS[usa(S.rod)].n.toLowerCase()+'</b><p>'+(u<mc?'Mais leve que o melhor que você tem.':'O melhor que você tem.')+' Pesado aguenta peixe grande e rasga a boca de peixe miúdo.</p>','Trocar',()=>{SND.click();S.cl=u>0?u-1:mc;if(S.cl==mc)delete S.cl;save();render()})}
   L('Linha',BITOLAS,0,show(lineIcon(usa(S.line)),3));
   L('Vara',ACOES,1,show(rodIcon(usa(S.rod)),3));
   L('Chumbo',CHUMBOS,2,show(icon('boia'),4));
   row(icone('limpo'),'<b>Anzol: '+(S.anz?'circular':'comum')+'</b><p>'+(S.anz?'Quando ele levar, recolha devagar e sem parar: o anzol vira e prende sozinho. Puxão tira da boca. Solta menos na briga. Com isca de metal não vale.':'Prende no puxão da vara.')+'</p>','Trocar',()=>{SND.click();S.anz=S.anz?0:1;save();render()});
   row(show(icon('boia'),4),'<b>Fisgada: '+(S.fs?'segurando':'no puxão')+'</b><p>'+(S.fs?'Segure o botão enquanto ele leva a isca. O tempo para fisgar é maior.':'Um movimento rápido para cima. Dá para trocar por segurar o botão.')+'</p>','Trocar',()=>{SND.click();S.fs=S.fs?0:1;save();render()});
   B0.append(el('p','','Nada aqui é melhor que o resto. Cada escolha ganha de um lado e perde do outro. O que aguenta mais é a linha e a vara da loja: com as suas, a linha vai até '+puxaT(BITOLAS[S.eq[0]].N*PERFIL.CLASSE[usa(S.line)])+'. Peixe de alto-mar pede as melhores.'))}
  else if(aba=='treino'){B0.append(el('p','','Abre direto na briga, sem esperar a mordida, com linha e vara emprestadas. Não vale moeda nem álbum. Um peixe de cada jeito de brigar:'));for(const[k,txt]of Object.entries(JEITOS)){const sp=acha(k),c=PEIXE[sp].portes,s=SP[sp],ro=row(show(sprite(s,26)[0].cv,1.6),'<b>'+s.n+'</b><p>'+txt+' Médio de '+kgT(c[1])+' a '+kgT(c[2])+'.</p>','Médio',()=>vaiTreino(sp,0),false,false,true),t=el('button','','Troféu');t.onclick=()=>vaiTreino(sp,+rnd(c[2]*1.08,c[2]+(c[3]-c[2])*.7).toPrecision(3));const d=el('div'),b=ro.lastChild;d.style.cssText='display:flex;gap:10px';ro.replaceChild(d,b);d.append(b,t)}}
  else if(aba=='diario'){if(S.fuga.some(f=>f.n))B0.append(el('p','','<b>Ainda estão por aí</b>'));for(const f of S.fuga.filter(f=>f.n).slice(0,5))row(f.nv?icone('limpo'):show(sprite(SP[f.sp],24)[0].cv,1.5),'<b>'+(f.nv?'Um peixe que você não viu':SP[f.sp].n+', '+olho(f.kg)+' quando escapou')+'</b><p>'+(S.env==f.e?'':ENVS[f.e].n+'. ')+'Fugiu '+(f.n>1?f.n+' vezes':'uma vez')+(f.a?' e leva o seu anzol na boca':'')+'. Continua perto de onde você o perdeu.</p>');
   if(!S.diario.length)B0.append(el('p','','Ainda não há história. Cada briga, ganha ou perdida, fica anotada aqui.'));else B0.append(el('p','','<b>Histórias</b>'));for(const d of S.diario){const s=SP[d.sp],m=MOT[d.m]||MOT.soltou,q=new Date(d.q);if(!s)continue;if(d.m=='viveiro'){row(show(sprite(s,24)[0].cv,1.5),'<b>'+(d.v?'O viveiro ficou vazio':'Viveiro menor')+'</b><p>'+(d.v?'Peixe vivo não vai de uma água para outra. ':'')+esc(d.x||'')+' '+esc(d.l)+', '+q.toLocaleDateString('pt-BR')+'.</p>');continue}row(d.m=='pegou'?show(sprite(s,24)[0].cv,1.5):icone(d.m=='arrancou'?'rasgou':d.m),'<b>'+(d.m=='pegou'?s.n+', '+kgT(d.kg):m[0])+'</b><p>'+(d.m=='pegou'?(d.f?'Reencontrado. ':'')+(d.s?'Solto. ':''):(d.nv?'Não deu para ver o que era. '+vulto(d.kg):s.n+' de '+olho(d.kg)+', no olho.')+' '+(CAUSA[d.c]||m[1])+' ')+(d.t?'Briga de '+(d.t<90?Math.round(d.t)+' s':(d.t/60).toFixed(1).replace('.',',')+' min')+', puxão mais forte de '+puxaT(d.mx)+'. ':'')+(d.tr?'Treino. ':'')+esc(d.l)+', '+q.toLocaleDateString('pt-BR')+'.</p>')}}
  else if(aba=='achados')ACHADO.painel(B0);
  else B0.append(el('div','info',`<p><b>Isca.</b> Ela afunda sozinha. Um toque trava a linha naquela fundura. Segurar recolhe: devagar nos primeiros segundos, bom para trabalhar a isca, e depois mais rápido, até ela chegar no barco. Dois toques e segurar recolhe rápido desde o começo e espanta. Se enroscar no fundo, continue puxando até soltar. E solta a linha de novo. Levante a vara de leve para dar toques. Cada peixe prefere um jeito.</p><p><b>Isca viva.</b> Um peixe pequeno que você pegou, de até 350 g, pode ir vivo para o anzol: escolha na mão, no balde com água ou no viveiro. Ela nada sozinha e treme a linha de leve. Tudo o que pesa dez vezes mais que ela e come peixe pode vir. Quando é tomada, o tremor para e a linha sai devagar: espere ele virar e pesar, e só então puxe. Com anzol circular, recolha devagar. Arremesse com calma, porque a força machuca.</p><p><b>Jig.</b> O metal desce em pé, debaixo da ponta da vara. Com pouca força no arremesso, ele cai rente ao barco. A linha sai sempre na mesma velocidade: dá para contar e saber a fundura. Um aperto curto para a linha. Depois, cada aperto curto é um toque, igual a levantar a vara e deixar cair. E solta mais linha, e segurar recolhe. Só se interessa quem anda perto daquela altura. Quase sempre ele ataca na queda: a linha para antes da hora e fica bamba, e a ponta da vara sobe. Levante em seguida. Anzol circular não vale com metal.</p><p><b>Mordida.</b> Olhe a boia e a ponta da vara. Corvina bate duas vezes e puxa. Robalo dá uma pancada. Miraguaia é um peso que cresce. Peixe miúdo treme a ponta, o que rouba isca belisca, a lula abraça e pesa. Siri, galho e onda enganam. Fisgue com um movimento rápido para cima, nem fraco nem forte demais. Se a boia deitar e a linha amolecer, ele levou a isca para o seu lado: recolha a sobra até sentir o peso. Colher é tomada com você recolhendo: continue, que prende.</p><p><b>Briga.</b> Levante a vara para trazer o peixe e abaixe recolhendo para guardar a linha. Vara parada descansa o peixe. Não recolha com ele correndo nem force a manivela: a linha torce e enfraquece. Se a manivela ficar áspera, largue uns segundos e ela destorce. Puxe a vara para o lado contrário ao que ele nada. No salto, baixe a vara. Se a linha amolecer de repente, ele veio para o barco: recolha até achar o peso. Se ele passar por baixo do casco, leve a vara para o lado em que ele saiu. Se ele grudar no fundo ou entrar na toca, pare e pense: folga, puxão firme ou puxar de lado.</p><p><b>Fundura.</b> Tem peixe de cima, de meio e de fundo. Para os de cima, trave a linha logo que a isca cair.</p><p><b>Barra.</b> O peso branco é a força na linha. Verde cansa o peixe, vermelho arrebenta, azul solta o anzol. A garra amarela é o freio: a força que faz a linha sair.</p><p><b>Mouse.</b> Mover: vara. Botão esquerdo: recolhe. Roda: freio. Botão direito arrastando: olhar em volta. E: passaguá. <b>Toque.</b> Arraste o dedo na água: vara. Deslize rápido para cima: fisga. Botões: recolher, freio e passaguá. <b>Teclado.</b> Setas: vara. Espaço: recolhe. Mais e menos: freio. F: fisga.</p><p><b>Celular.</b> Incline: vara. Puxão: fisga. Botão grande: recolhe. Faixa de baixo: freio.</p>`))}
 // o gesto de fisgar, com a isca na água e até o primeiro peixe: a mesma frase o tempo todo, para ensinar o gesto sem avisar da mordida
 const gesto=()=>!S.catches&&ativa()&&I&&!B&&!jig()&&!treino&&!prova&&['sink','nibble','bite'].includes(G.st)?'Quando a boia afundar, '+(S.fs?'segure o botão':S.anz?'recolha devagar e sem parar':G.cel?'puxe o celular rápido para cima':G.touch?'deslize o dedo rápido para cima':'puxe o mouse rápido para cima ou aperte F'):'';
 function vaiTreino(sp,kg){SND.click();S.pn=S.pesca=1;G.modal=null;$('#veil').hidden=true;dock();treina(sp,kg);if(kg)treino.kg=kg}
 const linha=()=>row(show(icon('boia'),4),'<b>Pesca nova</b><p>'+(S.pesca?'Ligada. Dá para voltar à pesca de antes.':'Desligada: vale a pesca de antes.')+' Tralha, treino e diário.</p>','Abrir',()=>{SND.click();G.modal='pesca';render()},false,false,true);

 // ---------- Mouse, teclado e toque ----------
 // Fisgar com o mouse é um movimento rápido para cima: a velocidade é a força. Lê o pico, por isso espera uns centésimos
 let H0=[],ult=0,fila=[];
 function flick(y,t){H0.push([t,y]);while(H0.length&&H0[0][0]<t-110)H0.shift();if(H0.length<2||t<ult)return;const a=H0[0],d=a[1]-y,v=d/Math.max(.02,(t-a[0])/1000);if(d>.13&&v>2.6){if(!flick.t0){flick.t0=t;flick.v=0}flick.v=Math.max(flick.v,v)}if(flick.t0&&v<flick.v*.7)puxada(t);else puxao(t)}
 // o puxão acaba quando a mão desacelera ou depois de 70 ms, mesmo que o mouse pare de vez
 const puxao=t=>{if(flick.t0&&t-flick.t0>70)puxada(t)},puxada=t=>{const f=clamp(.35+(flick.v-2.6)*.17,.35,1.8);flick.t0=0;ult=t+450;H0=[];fisga(f)};
 function aponta(e,nx,ny){if(!ativa()||G.st=='deck'||e.pointerType!='mouse'||e.buttons&2)return false;vara(nx*1.25,-ny*1.2);if(G.st!='fight')for(const c of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])flick(c.clientY/innerHeight*2-1,c.timeStamp||performance.now());return true}
 function arrasta(dx,dy){if(!ativa())return false;vara(V.al+dx/(innerWidth*.26),(V.ael>ELM?(V.ael-ELM)/(EL1-ELM):(V.ael-ELM)/(ELM-EL0))-dy/(innerHeight*.2));return true}
 function teclas(dt){if(!ativa()||G.st=='deck')return false;const l=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),v=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);if(l||teclas.l)V.al=clamp(l?V.al+l*dt*4.5:V.al*(1-dt*3),-1,1);teclas.l=l||teclas.l&&Math.abs(V.al)>.05;if(v)V.ael=clamp(V.ael+v*dt*2.2,EL0,EL1);const f=(keys['+']||keys['=']?1:0)-(keys['-']?1:0);if(f)freio(fr+passoF(f*dt*.25));return true}
 // solta a linha de novo: a isca volta a descer
 const podeSoltar=()=>on()&&I&&!I.solta&&G.st=='sink'&&I.dp<ate()-.5;
 function soltaLinha(){if(!podeSoltar())return false;I.solta=true;I.hs=1e9;SND.dente(.1);return true}
 // com a isca na água, E pega o que está marcado na tela (balde com água, coisa boiando); sem nada marcado, solta a linha
 function acao(q){if(G.st=='fight'){if(B&&ficha.bicho){ficha.bicho.usa(B);return true}if(perto())passagua();else BORDO.troca();return true}if(G.st=='sink'&&(q||FP.foc))return false;soltaLinha();return true}
 function inicia(){
  const fv=$('#fv');fv.addEventListener('wheel',e=>{if(!ativa()||G.modal)return;e.preventDefault();freio(fr-passoF(clamp(e.deltaY/(e.deltaMode?3:100),-3,3)*.025))},{passive:false});
  addEventListener('keydown',e=>{if(G.modal||e.repeat||e.target.matches('textarea,input'))return;if(e.key.toLowerCase()=='f'&&!toca())fisga(.95)});
  const st=el('style','',`#ptoque{position:fixed;right:14px;bottom:14px;display:none;gap:10px;z-index:2}#ptoque button{min-width:64px;min-height:64px;font-size:24px}#ptoque .rec{min-width:120px}#act,#ptoque button{touch-action:none}body.ptoque #ptoque{display:flex}body.ptoque #dock,body.briga #dock,body.briga #side{display:none}`);document.head.append(st);
  const d=el('div');d.id='ptoque';const bt=(t,c,a,b)=>{const e=el('button',c,t);e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();a()});if(b)for(const k of['pointerup','pointercancel','pointerleave'])e.addEventListener(k,b);d.append(e)};
  bt('Freio −','',()=>freio(fr-passoF(.05)));bt('Freio +','',()=>freio(fr+passoF(.05)));bt('Recolher','rec go',()=>down(),()=>{G.held=false});document.body.append(d);
  // puxão no toque: vale cada movimento do dedo na hora em que aconteceu. Aparelho lento junta tudo num aviso só, e a fisgada não saía
  let dedo=null,rec=null,tr=-1e4;for(const z of[fv,$('#act')])z.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse')dedo=e.pointerId});
  addEventListener('pointermove',e=>{if(e.pointerId!==dedo||!ativa()||G.st=='fight'||G.st=='deck')return;const c=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of c.length?c:[e])flick(q.clientY/innerHeight*2-1,q.timeStamp)});
  // jig: um toque curto em qualquer lugar da água vale como o botão: para a linha, dá o toque ou fisga. Arrastar continua movendo a vara
  let tj=null;fv.addEventListener('pointerdown',e=>{tj=e.pointerType=='mouse'?null:[e.pointerId,e.clientX,e.clientY,performance.now()]});
  addEventListener('pointerup',e=>{const a=tj;if(!a||e.pointerId!==a[0])return;tj=null;if(ativa()&&jig()&&I&&!G.modal&&performance.now()-a[3]<260&&Math.hypot(e.clientX-a[1],e.clientY-a[2])<14)aperta()});
  // com um dedo na vara o navegador não faz clique do segundo dedo, e o passaguá não saía. O botão responde ao próprio dedo e o clique que vier junto não conta
  let at=null,ta=-1e4;$('#act').addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'||!ativa())return;if(G.st=='fight'){ta=performance.now();act()}else at=[e.pointerId,e.clientX,e.clientY]});
  addEventListener('pointerup',e=>{if(at&&e.pointerId===at[0]){if(ativa()&&G.st!='fight'&&Math.hypot(e.clientX-at[1],e.clientY-at[2])<14){ta=performance.now();act()}at=null}},true);
  addEventListener('click',e=>{if(performance.now()-ta<700&&e.target.closest&&e.target.closest('#act')){e.preventDefault();e.stopPropagation()}},true);
  // quando a isca chega, Recolher some e o menu aparece embaixo do mesmo dedo: esse toque não pode abrir nada
  d.addEventListener('pointerdown',e=>{rec=e.pointerId;tr=performance.now()},true);for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId===rec)tr=performance.now()},true);
  addEventListener('click',e=>{if(performance.now()-tr<600&&e.target.closest&&e.target.closest('#dock,#side')){e.preventDefault();e.stopPropagation()}},true);
  // direto na briga pelo endereço: ?briga=robalo&kg=10, com qualquer espécie, ou ?briga=foguete, com qualquer estilo
  const q=new URLSearchParams(location.search),bri=q.get('briga'),pl=$('#play');
  if(q.has('pesca')||bri!==null){S.pn=S.pesca=1;if(S.view!=1&&FP.ok){S.view=1;resize()}}
  const nv=NIVEIS.findIndex(n=>n.n.toLowerCase()==(q.get('nivel')||'').toLowerCase());if(nv>=0)S.nivel=nv;
  if(bri!==null){const sp=acha(bri)||'corvina',f=pl.onclick;pl.textContent='Brigar: '+SP[sp].n.toLowerCase();pl.onclick=()=>{f();treina(sp,+q.get('kg')||0);if(+q.get('kg'))treino.kg=+q.get('kg')}}}
 // o que se move e aparece na tela: o desenho mistura os dois últimos passos (primeira.js)
 function campos(){const l=[[P,'y'],[V,'l']];if(I&&I.sg)l.push([I.sg,'x'],[I.sg,'z']);if(B)l.push([B.p,0],[B.p,1],[B.p,2],[B,'psi',1],[B,'fora'],[B,'fase'],[B,'lo'],[B,'hi'],[B,'Fd']);if(I)l.push([I,'x'],[I,'z']);if(conves)l.push([conves,'y'],[conves,'rot']);return l}
 // botão da tela (e do celular): passaguá com o peixe perto; soltar a linha com a isca parada no meio da água
 function botao(){if(G.modal)return null;const e=(k,x,y)=>({k,x:FP.W*x,y:FP.H*y});const bi=G.st=='fight'&&B&&ficha.bicho,bk=bi&&bi.botao(B);return bi?bk?e(bk,.5,.88):null:G.st=='fight'?perto()?e('passagua',.5,.62):(G.touch||G.cel)&&BORDO.muda?{...e('bposto',FP.W>FP.H?.2:.5,.88),o:BORDO.muda}:null:G.st=='sink'&&FP.foc?FP.foc:podeSoltar()&&G.touch?e('solta',.5,.8):null}
 // o que o olhar pode marcar enquanto se pesca
 const marca=k=>!ativa()||G.st=='sink'&&(k=='cena'||k=='item'||k=='hidrofone'||k=='balde'&&(G.bail||0)>.04);
 function abre(a){aba=a;G.modal='pesca';$('#veil').hidden=false;$('#sheet').hidden=false;$('#card').hidden=true;render();$('#body').scrollTop=0}
 return{viva,gesto,aoLugar,embarca(){if(conves)carta()},toca,rouba,toma,agarra,entra,naAgua,solta,vizinhos,seco,terra:(x,z)=>{const s=on()&&!prova&&seco(x,z);return s?s.y:-99},oferece(l){if(I&&M){M.povoa(l);for(const f of M.peixes)f.ja=true}},get naIsca(){return M?M.peixes.length:0},get prova(){return prova},set prova(v){prova=v;casa.clear();enxame=null},get treinando(){return!!treino},get bicho(){return!!(B&&ficha&&ficha.bicho)},get on(){return on()},get ativa(){return ativa()},get vale(){return arma||on()&&LINHA.includes(G.st)},get alvo(){return B?B.p:I?[I.x,0,I.z]:null},campos,botao,marca,abre,vara,punho,aperta,freio,fisga,forte,passagua,passo,quadro,caiu,limpa,move,forca,reboca,folga,sombras,desenha,boia,painel,linha,inicia,aponta,arrasta,teclas,acao,soltaLinha,podeSoltar,treina,prende,fecha,get volta(){return volta()},mostra,fundo,perto,sente,guarda(a){if(!B)return false;fila.push(a);return true},
  olhou(){olha=3},get mx(){return V},get fr(){return fr},get dz(){return dz},get ev(){return ev},pega(){const e=ev;ev=[];return e},get B(){return B},get M(){return M},casa,quem,get enxame(){return enxame},get I(){return I},get r(){return r},get P(){return P},get perda(){return perda},Q,get conves(){return conves},get noAr(){return B&&B.ar>0?B.p:null},get el(){return V.el},get l(){return V.l*LADO},
  // o arremesso com o peso do chumbo: leve carrega pouco a vara e o ar segura; pesado sai mais devagar e o vento quase não mexe
  tiro(){const g=eq().c.g,j=TRALHA.jeito();return on()?{v:Math.sqrt(g/(g+10)/(g+40)/(18/28/58))*j.lance,cd:.021*Math.pow(18/g,.8)*j.arr}:null},
  // o jig, com pouca força, cai rente ao barco: é só soltar. m: a velocidade de saída, em m/s; pw: a força; az: o rumo; T: a ponta da vara
  rente(m,pw,az,T){if(!on()||!jig()||!T||!(pw<.5))return m;const c=Math.cos(.72),s=Math.sin(.72),d=Math.max(.3,foraDe(az)+.1-T[0]*Math.sin(az)-T[2]*Math.cos(az));let v=.3;while(v<9&&v*c*(v*s+Math.sqrt(v*v*s*s+19.6*Math.max(.3,T[1])))/9.8<d)v+=.2;return Math.min(m,v+(m-v)*sv(.1,.5,pw))}}})();
