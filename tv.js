// Celular como vara, lado do jogo: painel em Ajustes, aviso na tela e a inclinação aplicada na vara.
// Não sabe como a conexão funciona (isso é do remoto.js). No jogo, só usa down, up, act, G.lean, G.vx, G.vy e FP.look.
//
// O celular manda {n: número do envio, x: graus para o lado, y: graus para cima, w e W: quanto a vara subiu, em graus, e a velocidade dela, g: 1 com a vara armada para arremessar, q: a força guardada, de 0 a 100,
// z: quantas vezes o centro mudou, u e v: quanto o dedo já deslizou, em larguras do botão (estes faltam no envio só de botão),
// s: segurando (0 ou 1), c: quantas vezes apertou Segurar, p: Pegar, r: Remar ou Pescar, o: Olhar à frente, k: Menu,
// a: quantos arremessos fez com o movimento, f: força do último (0 a 1), h: quantas fisgadas}. São contas, e não avisos soltos,
// porque um envio pode se perder: o próximo traz a mesma conta e nada fica para trás.
// O movimento é reconhecido no celular. Assim o arremesso e a fisgada chegam prontos, mesmo com a rede lenta.
// Na pesca nova o celular manda também {d: freio de 0 a 100, dn: quantas vezes o dedo mexeu nele, j: a força da última fisgada, de 0 a 1.8}, e a TV põe na resposta
// {m: 1, d: freio, dz: quantas vezes a TV mexeu nele, e na briga T: força na linha pelo limite dela, z: faixa da barra, s: linha saindo em m/s, b: 0 sem barra; na mordida w: peso na linha}, sem k, q e v.
// A TV responde {e: estado do jogo, r: remando ou no leme (1), pescando (0) ou sem nada disso (-1), g: 1 se o barco é a motor, i: o que a mão deve sentir (conta e letra), p: o que o Pegar faz agora, l: rede lenta, e na briga k: ordem, q: 1 se é para aliviar, T: tensão, v: fôlego}.
const CEL=(()=>{
 const GUARDA='mare-funda-celular';                       // só o código, fora do save do jogo
 const DEDO_X=1.3,DEDO_Y=.7;                              // quanto a vista vira se o dedo cruza o botão inteiro, em radianos
 const GRAU=Math.PI/180;
 // Olhar: fino perto do centro, largo na ponta. 10 graus na mão viram 10 na tela; 30 viram 45
 const mira=x=>{const a=Math.abs(x),t=a<1.6?a*a/3.2:a-.8;return Math.sign(x)*Math.min(60,t*.9+t*t*.022)*GRAU};
 const alto=y=>y>4?Math.min(.2,(y-4)*.01):y<-4?Math.max(-.6,(y+4)*.021):0;
 const puxa=x=>clamp(Math.sign(x)*Math.max(0,Math.abs(x)-1.5)/9,-1,1);  // briga: 4 graus já contam, 10 é o máximo
 const VEZ=1500;                                          // ms de prioridade para mouse, teclado ou toque
 const lerp=(dt,v)=>1-Math.exp(-dt*v);
 let lig=null,est={st:'desligado',codigo:''},ax=0,ay=0,aw=0,av=0,veio=0,x=0,y=0,va=0,w=0,fx=1,fy=1,ant=0,zs=0,du=0,dv=0,dy=0,brigou=false,remou=false,mao=false,nx=0,ny=0;
 let ult=-1,novo=true,c0=0,p0=0,r0=0,a0=0,h0=0,o0=0,k0=0,u0=0,v0=0,dn0=0,lento=false,dito='',disse=0,seg=false,fundo=false,local=0,preso=false,mx=-1,my=-1;

 // ---------- Quem está no comando ----------
 const usou=()=>{local=performance.now()+VEZ};
 addEventListener('pointermove',e=>{if(e.screenX==mx&&e.screenY==my)return;mx=e.screenX;my=e.screenY;usou()},true);
 addEventListener('pointerdown',()=>{preso=true;usou()},true);
 for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{preso=false},true);
 addEventListener('keydown',e=>{if(e.code=='Space')preso=true;usou()},true);addEventListener('keyup',e=>{if(e.code=='Space')preso=false},true);

 // ---------- Botões do celular ----------
 function aperta(){seg=true;if(preso)return;
  if(G.st=='menu'){$('#play').click();return}
  if(NAMAO.on&&NAMAO.fase!='mao'){NAMAO.ponteiro({},'down');return}if(G.modal||menu||NAMAO.on){const f=atual();if(f)f.click();if(!G.modal)fecha();return}
  down()}
 // Soltar o arremesso: a pessoa solta pelo que vê, e o que ela vê já está atrasado
 function solta(){seg=false;if(preso)return;if(G.st=='charge'&&G.cel&&!G.arma){const q=Math.max(0,G.pt-1.15*((G.folga||0)/2+.03))%2;G.pow=q<1?q:2-q}up()}
 function pega(){if(G.modal)return;if(!balde()&&linhas()){CORRICO.usa();return}act(balde()?{k:'balde'}:0)}
 // entrando muita água, o balde fica à mão sem precisar olhar para ele. Uma cena que pede a mão vem antes
 const balde=()=>(G.bail||0)>.3&&fpOn()&&!G.modal&&!(FP.foc&&FP.foc.k=='cena')&&['idle','sink','corrico'].includes(G.st);
 // no leme de um barco que leva linhas, com ele andando, não há o que mirar: o botão solta e recolhe as de corrico
 // parado, ou com uma cena pedindo a mão, vale o que se olha
 const linhas=()=>{const f=FP.foc;return G.modal||f&&(f.k=='cena'||G.st=='idle'&&NAV.vel<.8)?'':CORRICO.texto()};
 const pegar=()=>{if(balde())return ACT.balde();{const t=linhas();if(t)return t}if(PESCA.ativa){const b=PESCA.botao();return b?ACT[b.k](b):''}const f=fpOn()&&!G.modal&&!['menu','fight','bite','charge','fly'].includes(G.st)&&FP.foc;return f?ACT[f.k](f):''};

 // ---------- Menus pelo celular ----------
 // Deslizar o dedo anda pelos botões da tela e tocar escolhe. O botão Menu abre a barra de baixo ou fecha a janela.
 let menu=false,sel=null;
 const botoes=()=>[...document.querySelectorAll(NAMAO.on?'#mao button':G.modal=='card'?'#card button':G.modal?'#sheet button':'#dock button,#gear,#encerra'+(SONAR.aberto?',#sonar .b button,#so-fecha':''))].filter(b=>!b.disabled&&b.offsetWidth);
 // comprar redesenha a lista e apaga o botão escolhido: na mesma aba da loja a marca fica no lugar, senão o toque seguinte compraria a primeira peça da lista
 let la=null;const meio=b=>{const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},perto=L=>{let q=null,d=1e9;for(const b of L)if(b.closest('#body')){const[x,y]=meio(b),k=Math.abs(x-la.p[0])+Math.abs(y-la.p[1]);if(k<d){d=k;q=b}}return q};
 function atual(){const L=botoes(),o=G.modal=='loja'?tab.loja:'';if(sel&&L.includes(sel)){la=o&&sel.closest('#body')?{p:meio(sel),o}:null;return sel}if(la&&la.o==o){const q=perto(L);if(q)return q}la=null;return(G.modal=='card'||NAMAO.on)&&L.includes($('#sell'))?$('#sell'):G.modal?L.find(b=>b.closest('#body')&&b.className=='go')||L.find(b=>b.closest('#body'))||L[0]:L.find(b=>b.closest('#dock'))||L[0]}
 function marca(b){if(sel==b&&(!b||b.classList.contains('cf')))return;for(const q of document.querySelectorAll('.cf'))q.classList.remove('cf');sel=b;if(b){b.classList.add('cf');b.scrollIntoView({block:'nearest'})}}
 function fecha(){menu=false;marca(null)}
 function abreMenu(){if(G.modal){if(G.modal!='card')close_();fecha();return}if(menu){fecha();return}if(!['idle','sink','corrico'].includes(G.st))return;menu=true;SND.click();marca(atual())}
 // vai para o botão mais perto naquela direção
 function anda(x,y){const a=atual();if(!a)return;const m=b=>{const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[X,Y]=m(a);let me=null,q=1e9;for(const b of botoes()){if(b==a)continue;const[p,t]=m(b),d=(p-X)*x+(t-Y)*y,l=Math.abs((p-X)*y)+Math.abs((t-Y)*x);if(d<6)continue;const c=d+l*(x?2.5:.6);if(c<q){q=c;me=b}}if(me){SND.click();marca(me)}else if(y)for(const q of['#body','#sheet'])$(q).scrollTop+=y*170}
 function desliza(u,v){nx+=u;ny+=v;const P=.13;if(Math.abs(nx)>P||Math.abs(ny)>P){if(Math.abs(nx)>Math.abs(ny))anda(Math.sign(nx),0);else anda(0,Math.sign(ny));nx=ny=0}}
 // o arremesso já vem com a força. Se o botão estava seguro, vale a força do movimento
 function arremessa(f){if(preso||G.modal||!NAV.livre)return;fecha();if(G.st=='idle')down();if(G.st!='charge')return;G.pow=clamp(+f||0,.12,1);mao=true;up()}
 function fisga(j){if(PESCA.on){if(!preso)PESCA.fisga(clamp(+j||1,.3,1.8),.15);return}if(preso||G.modal||G.st!='nibble'&&G.st!='bite')return;down();if(!seg)up()}
 // Olhar à frente: a vista volta para a proa
 function proa(){if(PESCA.ativa){x=ax=0;return}LK.base=Math.round(LK.base/6.28319)*6.28319;LK.ty=0;x=ax=0;dy=0}
 function dados(m){if(!(m.n>ult))return;ult=m.n;
  // lá embaixo, na fossa, quem lê o celular é fossa-tela.js. Na volta contam só os toques novos, e o dedo que ficou no botão não arremessa
  if(FOSSA.on){if(seg)solta();novo=fundo=true;FOSSA.cel(m,performance.now()>local);return}
  if('x'in m){ax=clamp(+m.x||0,-60,60);ay=clamp(+m.y||0,-60,60);aw=clamp(+m.w||0,-60,120);av=clamp(+m.W||0,-900,900);veio=performance.now();G.arma=m.g?1:0;G.forca=clamp((+m.q||0)/100,.12,1);
   // o celular refez o centro: a vista fica onde está e passa a contar dali
   if(!novo&&m.z!=zs){if(G.st!='fight'&&!PESCA.ativa&&!NAMAO.on){if(performance.now()>local&&!NAV.remo)LK.base+=mira(x);LK.ty=0}x=ax}zs=m.z}
  if(novo){novo=false;c0=m.c;p0=m.p;r0=m.r;a0=m.a;h0=m.h;o0=m.o;k0=m.k;u0=+m.u||0;v0=+m.v||0;dn0=+m.dn||0;if(fundo){fundo=false;seg=!!m.s}}
  if(PESCA.on){if(m.dn>dn0){dn0=m.dn;PESCA.freio(clamp(+m.d||0,0,100)/100,false)}if(m.h==h0)PESCA.forte(clamp(+m.j||0,0,1.8))}
  if('u'in m){const u=+m.u-u0||0,v=+m.v-v0||0;u0=+m.u||0;v0=+m.v||0;if(u||v){if(G.modal||menu||NAMAO.on)desliza(u,v);else{du+=u*DEDO_X;dv-=v*DEDO_Y}}}
  if(m.o>o0){o0=m.o;proa()}if(m.k>k0){k0=m.k;abreMenu()}
  if(m.c>c0){c0=m.c;if(seg)solta();aperta();if(!m.s)solta()}else if(m.s&&!seg)aperta();else if(!m.s&&seg)solta();
  if(m.a>a0){a0=m.a;arremessa(m.f)}if(m.h>h0){h0=m.h;fisga(m.j)}if(m.r>r0){r0=m.r;NAV.troca()}
  if(m.p>p0){p0=m.p;pega()}}

 // ---------- Inclinação ----------
 function quadro(t){requestAnimationFrame(quadro);const dt=clamp((t-ant)/1000,0,.1);ant=t;
  const livre=performance.now()>local,on=est.st=='ligado'&&livre,rema=NAV.remo,nova=PESCA.ativa,naMao=NAMAO.on,covo=COLETA.maos,briga=G.st=='fight'||nova||naMao||covo;// puxando o covo, os olhos seguem a corda e não a mão
  conta(t);G.cel=on;G.folga=on?Math.min(.35,(est.atraso||0)/1000):0;if(!on)G.arma=0;
  if(FOSSA.on){marca(null);menu=false;G.vx=G.vy=G.giro=G.freia=0;return}
  if(menu&&(!on||G.modal||!['idle','sink','corrico'].includes(G.st)))menu=false;if(on&&(G.modal||menu||naMao))marca(atual());else if(sel)marca(null);
  // rede lenta chega aos trancos: suaviza mais
  const m=lento?11:22;w+=((on?1:0)-w)*lerp(dt,7);x+=(ax-x)*lerp(dt,m);y+=(ay-y)*lerp(dt,m);
  // a vara segue a mão 1 para 1. O envio chega atrasado: a velocidade diz onde a mão já está.
  // O TIQUE a mais compensa o desenho, que mostra um instante entre os dois últimos passos da física
  va+=(aw+clamp(av*Math.min(60,performance.now()-veio+Math.min(40,(est.atraso||0)/2)+1000*TIQUE)/1000,-30,30)-va)*lerp(dt,lento?14:40);G.giro=rema&&on?clamp(x/22,-1,1):0;G.freia=rema&&on&&y<-20;
  // o dedo vira a vista aos poucos, sem trancos
  {if(nova)du=dv=0;const k=lerp(dt,16),a=du*k,b=dv*k;du-=a;dv-=b;if(on&&!briga){LK.base+=a;dy=clamp(dy+b,-.8,.35)}}
  if(rema!=remou){remou=rema;if(on)proa()}
  // depois da briga a vista já virou para o peixe: continua dali
  if(brigou&&!briga&&on)LK.base+=LK.ty-mira(x);brigou=briga;
  // na briga a vara obedece só ao G.lean, como no mouse; no arremesso ela já sobe sozinha
  fx+=((briga?0:1)-fx)*lerp(dt,8);fy+=((briga?0:!G.arma&&(G.st=='charge'||G.st=='fly'&&!mao)?.3:1)-fy)*lerp(dt,8);if(G.st!='fly'&&G.st!='idle')mao=false;
  if(w<.002){G.vx=G.vy=0;return}
  G.vx=clamp(x/25,-1,1)*w*fx;G.vy=clamp(va,-35,112)*GRAU*w*fy*(va>0?1:.6);
  if(!livre||G.st=='menu')return;const k=on?1:w;      // sem sinal, a vara volta ao centro aos poucos
  if(on)G.touch=true;                                  // o alvo do Pegar passa a ser o centro da tela
  if(G.st=='fly'||rema)dy*=1-lerp(dt,1.5);
  if(covo){dy=0;return}
  // pesca nova: a altura da mão é a altura da vara, grau por grau; inclinar 20 graus abre a vara toda para o lado
  // com o peixe na mão, ou na ficha, inclinar gira o peixe
  if(naMao||G.modal=='card'){if(on)NAMAO.inclina(x,y);if(naMao){dy=0;return}}
  if(nova){if(on)PESCA.punho(clamp(Math.sign(x)*Math.max(0,Math.abs(x)-2)/18,-1,1),va*GRAU)}
  else if(briga)G.lean=puxa(x)*k;else{LK.ty=mira(x)*k*(rema?.45:1);LK.tp=clamp(alto(y)*k+dy,-.85,.4)}}

 // ---------- O que a mão sente ----------
 // Uma letra por acontecimento, com uma conta na frente para o celular saber que é novo. As letras estão em tato.js
 let ev=0,letra='',eA='',nA=0,cheia=false,pulou=false,pas=[0,0],rT=0,corda=-1;
 let fila=[],tL=0;
 function sente(){const d=k=>{ev++;letra=k},e=G.st;if(PESCA.on){fila=fila.concat(PESCA.pega()).slice(-4);if(e!=eA){if(e=='fight')d('f');else if(e=='fly')d('l');else if(eA=='deck'&&(G.modal=='card'||e=='mao'))d('v');eA=e;nA=0;tL=performance.now()}else if(fila.length&&performance.now()-tL>50){tL=performance.now();d(fila.shift())}comum();return}
  if(e!=eA){if(e=='bite')d('b');else if(e=='fight')d('f');else if(e=='fly')d('l');else if(e=='sink'&&eA=='fly')d('s');else if(eA=='fight')d(G.modal=='card'||e=='mao'?'v':'q');eA=e}
  const n=e=='nibble'?G.nj||0:0;if(n>nA+.01)d('n');nA=n;comum();const j=e=='fight'&&G.F&&G.F.jump>0;if(j&&!pulou)d('x');pulou=j;
  if(NAV.remo){const p=NAV.remos.map(o=>o.na>.4?1:0);if(p.some((v,i)=>v&&!pas[i])&&G.t-rT>.6){rT=G.t;d('r')}pas=p}}
 function comum(){const d=k=>{ev++;letra=k},e=G.st,q=COLETA.maos?COLETA.ob.q:-1;if(q!=corda){corda=q;if(q>=0)d('r')}for(const k of CENAS.pega())d(k);for(const k of NAMAO.sente())d(k);const c=(e=='charge'||e=='idle'&&G.arma&&!NAV.remo)&&(G.arma?G.forca:G.pow)>.93;if(c&&!cheia)d('p');cheia=c;if(PESCA.on&&NAV.remo){const p=NAV.remos.map(o=>o.na>.4?1:0);if(p.some((v,i)=>v&&!pas[i])&&G.t-rT>.6){rT=G.t;d('r')}pas=p}}

 // ---------- O que o celular precisa saber ----------
 function conta(t){if(est.st!='ligado')return;const a=est.atraso||0;lento=a>(lento?60:90);
  // na fossa: e 'fossa', B o nome do botão grande, D 'segure' ou 'toque', A a alavanca armada, U se dá para subir, h os botões que agora não fazem nada, p o nome do Pegar, i e l como sempre
  if(FOSSA.on){for(const k of FOSSA.pega()){ev++;letra=k}const o={...FOSSA.diz(),l:lento?1:0};if(ev)o.i=ev+letra;const s=JSON.stringify(o);if(s==dito&&t-disse<600||t-disse<30)return;dito=s;disse=t;lig.envia(o);return}
  const F=G.st=='fight'&&G.F,o={e:G.modal=='card'?'card':G.modal||menu?'tela':G.st=='corrico'?'idle':G.st,r:NAV.guia?NAV.remo?1:0:-1,g:!FB().remo?1:0,l:lento?1:0},p=pegar();sente();if(p)o.p=p;if(ev)o.i=ev+letra;const N=PESCA.on,B=PESCA.B,m=PESCA.r;if(N){o.m=1;o.d=Math.round(PESCA.fr*100);o.dz=PESCA.dz;if(S.nivel==2)o.b=0;if(B)o.z=B.T>B.lim*.86?'r':B.cor}else if(F){o.k=F.cmd||'';o.q=F.mode=='pull'||F.warn||F.jump?1:0}
  const s=JSON.stringify(o),mudou=s!=dito;if(!mudou&&t-disse<(F||N&&m?100:600)||t-disse<30)return;if(N){if(B){o.T=Math.round(clamp(B.T/B.lim,0,1)*100)/100;o.s=Math.round(Math.min(6,B.sai)*10)/10}else if(m&&(G.st=='nibble'||G.st=='bite'))o.w=Math.round(clamp((m.peso||m.puxa/9)*TRALHA.jeito().sente,0,1)*100)/100}else if(F){o.T=Math.round(F.T*100)/100;o.v=Math.round(F.stam*100)/100}
  // a isca viva nervosa e o peso do jig: o.w de 0 a 1 com G.st em sink. m é PESCA.r, o resultado da mordida; o celular já lê w em sink
  if(N&&m&&G.st=='sink'){const w=PESCA.viva.pulso;if(w)o.w=w}
  dito=s;disse=t;lig.envia(o)}

 // ---------- Conexão ----------
 function mudou(e){const antes=est.st,outro=e.vez!==est.vez;est=e;document.body.classList.toggle('cel',e.st=='ligado');try{sessionStorage.setItem(GUARDA,e.codigo)}catch(_){}
  // outra aba ou outro navegador do mesmo celular troca a conexão sem ela cair, e as contas dele recomeçam do zero
  if(e.st=='ligado'&&(antes!='ligado'||outro)){if(seg)solta();ult=-1;novo=true;FOSSA.cel(null);if(antes!='ligado')toast('Celular conectado!','hot');if(G.modal=='celular')close_()}
  if(e.st!='ligado'&&antes=='ligado'){if(seg)solta();toast('O celular perdeu o sinal. Reconectando…')}
  mostra()}
 function liga(cod){if(lig||Remoto.falta())return;lig=Remoto.tv({codigo:cod,estado:mudou,dados});requestAnimationFrame(quadro)}

 // ---------- Tela ----------
 document.head.append(el('style','',`#cel{margin:3px;padding:6px 12px;font-size:18px;line-height:1.2;max-width:230px}#cel small{display:block;font-size:18px;color:var(--mute)}#cel.mal{background:var(--sun)}.cf{outline:5px solid var(--sun)!important;outline-offset:3px;box-shadow:0 0 0 3px var(--k),0 0 0 11px var(--k)!important}
body.cel #fight{width:min(680px,86vw)}body.cel #cmd{font-size:60px;margin-bottom:18px}body.cel #tens{height:34px}body.cel #stam{height:14px}body.cel #fl{font-size:26px}
#pcel{display:grid;grid-template-columns:auto minmax(0,1fr);gap:22px;align-items:center}#pcel canvas{width:264px;height:264px;background:#fff;box-shadow:0 0 0 3px var(--k)}
#pcel .cod{font-size:84px;line-height:1;letter-spacing:.12em;color:var(--coral2)}#pcel p{font-size:22px;margin:0 0 10px}#pcel .sit{background:var(--soft);padding:10px 12px;margin:12px 0 0}#pcel .sit.mal{background:#ffe99a}
@media(max-width:640px){#pcel{grid-template-columns:1fr;justify-items:center;text-align:center}}`));
 const chip=el('div','box');chip.id='cel';chip.hidden=true;$('#side').append(chip);
 const mal=()=>est.st=='caiu'||est.st=='falhou';
 function texto(){const a=est.atraso;return{desligado:['Celular desligado',''],abrindo:['Preparando a conexão…',''],esperando:['Esperando o celular','Código '+est.codigo],ligando:['Celular encontrado','Abrindo a conexão…'],
  ligado:['Celular conectado',a==null||!est.rota?'Medindo o atraso…':est.rota[0].toUpperCase()+est.rota.slice(1)+', '+a+' ms'],caiu:['Celular sem sinal','Reconectando… Código '+est.codigo],falhou:['Celular não conectou',(est.motivo||'')+' '+(est.dica||'')]}[est.st]}
 function mostra(){const[a,b]=texto();chip.hidden=!lig;chip.className='box'+(mal()?' mal':'');chip.textContent=a;if(b)chip.append(el('small','',esc(b)));
  const s=$('#pcel .sit');if(s){s.className='sit'+(mal()?' mal':'');s.textContent=a+(b?(/…$/.test(a)?' ':'. ')+b:'');const c=$('#pcel .cod');if(c.textContent!=est.codigo){c.textContent=est.codigo;qr()}}}
 // Na Vercel e no "npx serve" a página é /controle. No servidor do Python, só existe /controle.html
 const pagina=()=>new URL(location.protocol=='https:'?'controle':'controle.html',location.href).href.replace(/[?#].*$/,'');
 let libQR=null;
 async function qr(){const c=$('#pcel canvas');if(!c||!est.codigo)return;
  try{await(libQR=libQR||new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/qrcode.js';s.onload=ok;s.onerror=no;document.head.append(s)}))}catch(e){libQR=null;c.hidden=true;return}
  const q=qrcode(0,'M');q.addData(pagina()+'#'+est.codigo);q.make();const n=q.getModuleCount(),m=4,k=8;c.width=c.height=(n+m*2)*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.width);g.fillStyle='#000';
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect((j+m)*k,(i+m)*k,k,k)}
 function linha(){row(show(rodIcon(S.rod),3),'<b>Celular como vara</b><p>'+(est.st=='ligado'?'Conectado. '+texto()[1]+'.':'Jogue do sofá, inclinando o celular.')+'</p>',est.st=='ligado'?'Ver conexão':'Conectar celular',()=>{SND.click();G.modal='celular';render()},false,false,true)}
 function painel(B,ti){ti.textContent='Conectar celular';const f=Remoto.falta();
  if(f){B.append(el('div','info','<b>Este navegador não tem '+f+'</b><p>Sem isso, o celular não consegue se conectar. Abra o jogo num notebook ligado na TV pelo cabo HDMI, no Chrome, Edge ou Safari. Mouse, teclado e toque continuam funcionando aqui.</p>'));return}
  liga();const p=el('div','','<canvas aria-label="QR code do controle"></canvas><div><p>1. Aponte a câmera do celular para o QR code e abra o link.</p><p>2. Toque em Começar e permita o sensor.</p><p>Vale Wi-Fi, 4G ou 5G. No mesmo Wi-Fi responde mais rápido.</p><p>Sem câmera? Abra <b>'+esc(pagina().replace(/^https?:\/\//,''))+'</b> e digite:</p><div class="cod"></div><p class="sit"></p></div>');p.id='pcel';B.append(p);
  if(location.protocol!='https:')B.append(el('div','info','<p>O sensor do celular só funciona em endereço https. Este é de teste.</p>'));mostra()}

 // Se a página da TV recarregar, volta com o mesmo código e o celular reconecta sozinho
 try{const c=sessionStorage.getItem(GUARDA);if(c)liga(c)}catch(e){}
 return{linha,painel,get estado(){return est}}})();
