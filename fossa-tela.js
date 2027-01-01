// A tela da Fossa das Marianas: convite, gancho, tela de entrada, controles (mouse, teclado, toque e celular), falas, volta, pagamento e álbum. Plano: docs/fossa-das-marianas.md, seções 5, 8, 9 e 10.
//   FOSSA.painel({prova})   a tela de entrada, janela comum do jogo. Enquanto está aberta a imagem já vai se montando. prova: nada é gravado
//   FOSSA.desce({modo,prova,z,fase,semente,segunda,ultimo,parado,limpo,farol})   começa. Devolve falso se não dá
//   FOSSA.quadro(dt,real)   uma vez por quadro, no lugar de update e draw: anda a descida em passos de 1/120 s, reparte d.ev, desenha
//   FOSSA.sobe(motivo)      volta ao jogo como ele estava. 'fim', 'placa' (a placa se perdeu: conta como voltou), 'quebra' (a placa recusou um programa: o mesmo, e a missão não se abre mais ali) ou 'sai' (só teste: não conta)
//   FOSSA.pausa(liga)       Esc ou o botão Pausa: a descida e o som param onde estão
//   FOSSA.tela(B,ti)        o que vai dentro das duas janelas daqui: 'mergulho' (a entrada) e 'fundo' (Fundo do mar, no álbum). Quem chama é render()
//   FOSSA.pode() aBordo() linha(B) album(B)   pode(): '' se dá para entrar, o motivo, ou null se há outra coisa acontecendo (aí o gancho nem acende)
//   FOSSA.cel(m,manda)      o que o celular mandou (tv.js). null quando a conexão começa de novo. FOSSA.diz(): o que ele precisa mostrar
//   FOSSA.Q                 para testar e fotografar: {d, mando, olhar, anda(segundos,mao), olha(y,p,pes), ve(), troca({fase,...})}, com ?fossa&parado
// Imagem (V), bichos (B) e som (A) podem faltar: sem V aparece um quadro cinza com os números.
// Endereço: ?fossa=queda1 (ou qualquer fase ou trecho), &z=8200, &modo=curto, &semente=5, &farol=0, &parado (não anda), &limpo (sem falas nem botões). ?saida=fossa abre a sessão à parte
(()=>{if(typeof FOSSA=='undefined')return;
 const PASSO=1/120,GR=Math.PI/180,LADO=22*GR,ALTO=15*GR,ALAV=1.5,VIRA=.65,LER=3.2,DIA=12;   // LER: segundos da última linha na tela. DIA: horas do mundo até ele descer de novo, depois de salvo (o convite é só de manhã, então é no dia seguinte)
 const COPO='Amarrar o copinho';
 let d=null,gu=null,op={},resta=0,ui=null,esc=1,fim=0,pis=0,mexeu=0,ult='',mesa='',rolo=-1,copo=-1,dedo=false,pago=0,foto=null,nivel=0;
 const MEIO=.42,fontes=new Set(),olhar={y:0,p:0,pes:0,tx:0,ty:0,ve:0},mando={agir:0,a:0,chama:0,farol:0,vigia:0,sobe:0,mexe:0},seta={x:0,y:0};let sub=0,puxa=false,ry=0,rp=0,arr=null,lugar='',tampo='',parada=false,mi=0,mi0=null,lg=null;
 document.head.append(el('style','',`body.fossa #dock,body.fossa #hud,body.fossa #side,body.fossa #hint,body.fossa #act,body.fossa #depth,body.fossa #toast{display:none!important}
#fos{position:fixed;inset:0;touch-action:none;user-select:none;-webkit-user-select:none;color:#bfe9d8;font-size:24px;line-height:1.2;cursor:crosshair}#fos.quieto{cursor:none}
#fos p{position:absolute;left:50%;top:9vh;transform:translateX(-50%);width:max-content;max-width:min(30em,calc(100% - 28px));margin:0;padding:.3em .7em;font-size:clamp(23px,min(4.3vh,5.6vw),52px);background:rgba(3,12,12,.82);box-shadow:0 0 0 3px #17323a;min-height:1.8em}#fos p.sem{top:auto;bottom:var(--pb,16px);font-size:19px;color:#ffd48a}
@media(min-aspect-ratio:1/1){#fos.pes p:not(.sem){top:22vh}}/* celular deitado: a legenda cabe entre o Subir e a Pausa */@media(min-aspect-ratio:1/1) and (max-height:430px){#fos p:not(.sem){left:calc(50% + 22px);max-width:min(30em,calc(100% - 250px))}}#fos button{position:absolute;margin:0;background:#0b1f20;color:#bfe9d8;box-shadow:0 0 0 3px #2b4b4b;font-size:20px;min-height:48px;touch-action:none}#fos button b{font-weight:400;color:#6fa391;margin-right:7px}#fos .ag b{margin:0;color:inherit}#fos.dedo button b{display:none}
#fos .ag{right:14px;bottom:var(--agb,16px);width:var(--agw,210px);min-height:76px;padding:6px 8px;font-size:25px;line-height:1.05;color:#ffd48a;box-shadow:0 0 0 3px #7a5a16;overflow:hidden}#fos .ag small{display:block;margin-top:3px;font-size:17px;color:#a98b4c}#fos .ag.on{background:#3a2a08}
#fos .ch{left:16px;bottom:var(--le,16px)}#fos .fa{left:16px;bottom:calc(var(--le,16px) + 58px)}#fos .vi{left:16px;bottom:calc(var(--le,16px) + 116px)}#fos .su{left:16px;bottom:calc(var(--le,16px) + 174px);color:#ffb3a6;box-shadow:0 0 0 3px #7c2c22;overflow:hidden}#fos .su i{position:absolute;left:0;top:0;bottom:0;width:0;background:#c93a30;opacity:.55}#fos .su.on{background:#4a130d;box-shadow:0 0 0 3px #ff8d7a}#fos .su small{font-size:15px;margin-left:7px;color:#c98a7e}
#fos .pz{right:16px;top:14px;min-height:44px;font-size:18px}#fos .ch,#fos .fa,#fos .vi,#fos .su,#fos .pz{transition:opacity .9s}#fos.quieto .ch,#fos.quieto .fa,#fos.quieto .vi,#fos.quieto .su,#fos.quieto .pz{opacity:.24}#fos.negro .ch,#fos.negro .fa,#fos.negro .vi,#fos.negro .su,#fos.negro .pz{opacity:0;transition:opacity .25s}#fos button.perto{opacity:1!important;transition:opacity .15s}#fos.negro button.perto{opacity:.6!important}#fos .su.ja,#fos .su.on{opacity:1!important;transition:none}
#fos .pa{position:absolute;inset:0;background:rgba(0,0,0,.72);display:grid;place-content:center;justify-items:center;gap:14px;padding:0 20px;text-align:center;font-size:30px}#fos .pa[hidden]{display:none}#fos .pa button{position:static;min-width:min(260px,70vw);min-height:60px;font-size:24px}
#fos canvas{position:absolute;left:50%;bottom:var(--mb,8vh);transform:translate(-50%,0);width:min(56vw,480px,80vh);height:auto;image-rendering:pixelated}#fos canvas.deita{transform:translate(-50%,33%) perspective(620px) rotateX(54deg) scale(.84);filter:drop-shadow(0 1.1vh 0 #10181b) drop-shadow(1vh 1.4vh 0 rgba(0,0,0,.3))}#fos canvas.pousa{transform:translate(-50%,6%) scale(.74);transform-origin:50% 100%}
#fos .co{position:absolute;right:16px;bottom:var(--cob,110px);display:flex;gap:10px}#fos .co canvas{position:static;transform:none;width:84px;padding:4px;background:#0b1f20;box-shadow:0 0 0 3px #2b4b4b;cursor:pointer}#fos .co canvas.on{box-shadow:0 0 0 4px #ffd48a}#fos .co[hidden]{display:none}
#fos h3{position:absolute;left:0;right:0;top:46%;margin:0;padding:0 20px;text-align:center;font-size:36px;font-weight:400;line-height:1.25;color:#dff3ea;transition:opacity .7s;opacity:0}#fos h3.on{opacity:1}
@media(max-aspect-ratio:1/1){#fos .ag{left:16px;right:16px;bottom:10px;width:auto;min-height:66px}#fos .ch,#fos .fa,#fos .vi,#fos .su{bottom:84px;padding:4px 0;width:calc(25% - 17px);text-align:center}#fos .su small{display:block;margin:0;line-height:1}#fos p{top:70px}#fos .ch{left:16px}#fos .fa{left:calc(25% + 8px)}#fos .vi{left:calc(50% + 2px)}#fos .su{left:calc(75% - 2px)}#fos .co{right:0;left:0;bottom:146px;justify-content:center}}@media(max-aspect-ratio:1/1) and (max-height:700px){#fos .ag{min-height:62px}#fos .ch,#fos .fa,#fos .vi,#fos .su{bottom:88px;min-height:46px}#fos .co{left:18px;right:auto;bottom:88px;gap:9px}#fos .co canvas{width:64px}}
.fcena{display:grid;gap:12px}.fcena p{margin:0}#fent{display:block;width:100%;height:auto;image-rendering:pixelated;box-shadow:0 0 0 3px var(--k)}@media(max-height:480px){.fcena{display:block}#fent{float:right;width:40%;margin:3px 3px 0 16px}.fcena p{margin:0 0 7px;font-size:20px}.fjeito button{min-height:52px}}.fjeito{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.fjeito button{margin:3px;min-height:64px;font-size:23px}@media(max-width:620px){.fjeito{grid-template-columns:1fr;gap:6px}}
.ffotos{display:flex;flex-wrap:wrap;gap:14px;padding:4px}.ffotos canvas{width:240px;max-width:100%;height:auto;image-rendering:pixelated;box-shadow:0 0 0 3px var(--k)}`));

 // ---------- Controles ----------
 const liga=(k,on)=>{const a=fontes.size;if(on)fontes.add(k);else fontes.delete(k);if(on&&!a)mando.a++;mando.agir=fontes.size?1:0};
 const solta=()=>{fontes.clear();mando.agir=0;sub=0;puxa=false;arr=null;seta.x=seta.y=0};
 // alguém usou um botão ou mexeu na vista: eles voltam a aparecer. O botão grande não conta: é ele que se segura quase o tempo todo
 const escuro=()=>d&&(d.apagado>.05||d.olhos>.3);
 // com tudo apagado eles somem na hora, e só um toque ou uma tecla os traz, por 3 s. O mouse acende só o botão de que chega perto (beira): virar a vista não pode clarear a cabine. Botão que não se vê não age: o primeiro toque só o traz
 let pediu=0;const aqui=()=>{mexeu=0;pediu=1;if(ui)ui.classList.remove('quieto','negro')};
 const beira=(x,y)=>{const R=d&&escuro()?6:80;for(const k of['ch','fa','vi','su','pz']){const b=ui.q[k],r=b.hidden?null:b.getBoundingClientRect();b.classList.toggle('perto',!!r&&x>r.left-R&&x<r.right+R&&y>r.top-R&&y<r.bottom+R)}};
 let suja=0;addEventListener('resize',()=>{suja=performance.now()+700});        // parado, ninguém desenha: se a tela mudou de tamanho, desenha de novo
 FOSSA.pausa=on=>{if(!FOSSA.on||!ui||d.fim||on==parada)return;parada=on;solta();aqui();ui.q.pa.hidden=!on;const A=SND.ac;if(A)try{on?A.suspend():A.resume()}catch(e){}if(on)ui.q.pa.lastChild.focus()};
 const noMar=()=>d&&d.i>=3&&d.i<17,daSubir=()=>d&&!d.subindo&&d.i<16&&!d.fim,escolhe=q=>{mando.copo=((q%3)+3)%3};
 const tecla=e=>{if(!FOSSA.on)return;const k=e.key.toLowerCase(),b=e.type=='keydown';if(k=='escape'||k=='p'){if(b&&!e.repeat){e.preventDefault();FOSSA.pausa(!parada)}return}if(parada){if(b&&k.startsWith('arrow')){e.preventDefault();const l=[...ui.q.pa.querySelectorAll('button')];l[(l.indexOf(document.activeElement)+1)%l.length].focus()}return}const s={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,1],arrowdown:[0,-1]}[k];
  // Espaço, ou o E do resto do jogo
  if(e.code=='Space'||k==' '||k=='e'&&!(b&&(e.ctrlKey||e.metaKey||e.altKey))){e.preventDefault();if(!e.repeat)liga(k=='e'?'e':'esp',b);return}
  if(b)aqui();
  if(s){e.preventDefault();if(s[0])seta.x=b?s[0]:0;if(s[1])seta.y=b?s[1]:0;if(b&&!e.repeat&&s[0]&&ui&&!ui.q.co.hidden)escolhe(d.copo+s[0]);return}
  if(k=='r'){puxa=b&&daSubir();return}if(!b||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(k=='c')mando.chama++;else if(k=='f'||k=='l')mando.farol++;else if(k=='v')mando.vigia++};
 addEventListener('keydown',tecla,true);addEventListener('keyup',tecla,true);addEventListener('blur',()=>FOSSA.on&&solta());addEventListener('pointerup',e=>{if(!FOSSA.on)return;liga('p'+e.pointerId,false);liga('m',false);puxa=false;if(arr&&arr.id==e.pointerId)arr=null},true);addEventListener('pointercancel',()=>FOSSA.on&&solta(),true);
 const comDedo=e=>{dedo=e.pointerType!='mouse';ui.classList.toggle('dedo',dedo)};
 function monta(){ui=el('div');ui.id='fos';dedo=!!G.touch;const q={};for(const[k,t,s]of[['ch','Chamar','C'],['fa','Farol','F'],['vi','Vigia','V'],['su','Subir','R'],['pz','Pausa','Esc'],['ag','','']]){const b=q[k]=el('button',k,(s?'<b>'+s+'</b>':'')+t+(k=='su'?'<small>segure</small><i></i>':''));b.type='button';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.on();comDedo(e);if(k!='ag'){const some=ui.classList.contains('negro')&&!b.classList.contains('perto');aqui();if(some)return}if(k=='pz'){FOSSA.pausa(true);return}if(k=='ch')mando.chama++;if(k=='fa')mando.farol++;if(k=='vi')mando.vigia++;if(k=='su'&&daSubir())puxa=true;if(k=='ag')liga('p'+e.pointerId,true)});ui.append(b)}
  q.ag.hidden=true;q.p=el('p');q.p.hidden=true;q.p.setAttribute('role','status');q.m=el('canvas');q.m.hidden=true;q.h=el('h3');q.s=el('p','sem','O celular perdeu o sinal. Reconectando…');q.s.hidden=true;
  // o desenho do copinho: tocar no desenho, seta do teclado ou inclinar o celular
  q.co=el('div','co');q.co.hidden=true;if(FOSSA.B&&FOSSA.B.copo)for(let i=0;i<3;i++){const c=FOSSA.B.copo(i);c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();comDedo(e);escolhe(i)});q.co.append(c)}
  q.pa=el('div','pa','<span>Parado aqui.</span>');q.pa.hidden=true;{const b=el('button','','Continuar');b.type='button';b.onclick=()=>{SND.on();FOSSA.pausa(false)};for(const n of['pointerdown','pointermove'])q.pa.addEventListener(n,e=>e.stopPropagation());
   // o jogo só tem som ligado ou desligado, e é o que se oferece aqui. Continuar fica por último: é nele que o foco começa
   const m=el('button','som'),diz=()=>{m.textContent='Som: '+(S.mute?'desligado':'ligado')};m.type='button';m.onclick=()=>{S.mute=!S.mute;SND.mute();const P=BOLETIM.P;if(P){const o=JSON.parse(P.s);o.mute=S.mute;P.s=JSON.stringify(o)}else if(!G.prova)save();diz()};diz();q.pa.append(m,sala(),b)}
  ui.append(q.m,q.p,q.s,q.co,q.h,q.pa);ui.q=q;ui.classList.toggle('dedo',dedo);
  // mouse: a vista segue o ponteiro, e o botão age. Dedo: arrastar vira a vista
  ui.addEventListener('pointerdown',e=>{e.preventDefault();SND.on();comDedo(e);if(e.pointerType=='mouse'){if(!e.button)liga('m',true);return}aqui();if(!arr)arr={id:e.pointerId,x:e.clientX,y:e.clientY,a:olhar.tx,b:olhar.ty}});
  // MEIO: a altura do meio da vigia na tela. Ponteiro ali é vista reta: no meio da tela ela já subia, e o pé do painel saía
  ui.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){beira(e.clientX,e.clientY);const y=e.clientY/innerHeight;olhar.tx=(e.clientX/innerWidth*2-1)*LADO;olhar.ty=(MEIO-y)/(y<MEIO?MEIO:1-MEIO)*ALTO}else if(arr&&arr.id==e.pointerId){olhar.tx=clamp(arr.a-(e.clientX-arr.x)*.003,-LADO,LADO);olhar.ty=clamp(arr.b+(e.clientY-arr.y)*.003,-ALTO,ALTO)}});
  ui.addEventListener('contextmenu',e=>e.preventDefault());document.body.append(ui)}

 // ---------- Celular ----------
 // m vem de controle.js: x e y graus, s e c o botão grande, p chamar, r farol, o vigia, k a alavanca, z quantas vezes o centro mudou. São contas: a primeira mensagem só diz de onde contar.
 // velho: o dedo já estava no botão grande quando a descida começou ou quando a alavanca foi armada. Ele não conta até soltar
 let cl=null;const ARMA=4000,FIRME=1000,MUDO=1500;
 FOSSA.cel=(m,manda=true)=>{if(!m){cl=null;liga('cel',false);return}const t=performance.now();
  // parado: o botão grande é Continuar, e os outros não guardam nada para depois
  if(parada&&cl){const foi=m.c>cl.c;Object.assign(cl,{c:m.c,p:m.p,r:m.r,o:m.o,k:m.k,z:m.z,s:m.s?1:0,velho:m.s?1:0,arma:0,conf:0,h:[],t});if(foi)FOSSA.pausa(false);return}
  if(!cl)cl={c:m.c,p:m.p,r:m.r,o:m.o,k:m.k,z:m.z,s:m.s,velho:m.s?1:0,arma:0,conf:0,h:[],ja:0,vira:0};cl.t=t;cl.s=m.s?1:0;
  if(m.p>cl.p){cl.p=m.p;mando.chama++}if(m.r>cl.r){cl.r=m.r;mando.farol++}if(m.o>cl.o){cl.o=m.o;mando.vigia++;cl.ja=t;cl.h=[]}
  if(m.k>cl.k){cl.k=m.k;if(daSubir()){cl.arma=t+ARMA;cl.conf=0;cl.velho=m.s?1:0;liga('cel',false)}}
  if(m.c>cl.c){cl.c=m.c;cl.velho=0;if(cl.arma)cl.conf=t;else{liga('cel',false);liga('cel',true)}}
  else if(m.s&&!cl.velho&&!cl.arma)liga('cel',true);
  if(!m.s){cl.velho=cl.conf=0;liga('cel',false)}
  if(!('x'in m)||!d)return;const x=clamp(+m.x||0,-60,60),y=clamp(+m.y||0,-60,60);
  if(m.z!=cl.z){cl.z=m.z;cl.h=[]}
  if(manda){olhar.tx=clamp(x/30,-1,1)*LADO;olhar.ty=clamp(y/25,-1,1)*ALTO;
   if(ui&&!ui.q.co.hidden){if(Math.abs(x)<5)cl.vira=0;else if(!cl.vira&&Math.abs(x)>10){cl.vira=1;escolhe(d.copo+Math.sign(x))}}}
  // apontar depressa para o chão leva a vista aos pés, e levantar depressa a traz de volta. Estimado, para afinar com a mão
  cl.h.push([t,y]);while(cl.h[0][0]<t-600)cl.h.shift();if(t-cl.ja>900&&d.i>0&&d.i<17){const pes=d.vigia=='pes',v=cl.h.map(q=>q[1]);if(pes?y-Math.min(...v)>=18:Math.max(...v)-y>=22){mando.vigia++;cl.ja=t;cl.h=[]}}};
 const armada=()=>!!cl&&cl.arma>0;
 function celular(){if(!cl)return;const t=performance.now();if(t-cl.t>MUDO){if(cl.s||cl.arma||fontes.has('cel')){liga('cel',false);cl.s=cl.arma=cl.conf=0;cl.velho=1}return}
  if(!cl.arma)return;if(!daSubir()){cl.arma=cl.conf=0;return}if(cl.conf){if(t-cl.conf>=FIRME){mando.sobe=1;cl.arma=cl.conf=0;cl.velho=1}}else if(t>cl.arma)cl.arma=0}
 // B o nome do botão grande, D se é toque ou segurar, A a alavanca armada, U se dá para subir, h os que agora não fazem nada: 1 Chamar, 2 Farol, 4 Vigia (somados)
 FOSSA.diz=()=>{if(parada)return{e:'fossa',r:0,p:'Chamar',B:'Continuar',D:'toque',A:0,U:0,h:7};const a=d?FOSSA.agir(d):{},t=a.off?'':a.t||'';return{e:'fossa',r:0,p:'Chamar',B:t,D:!t?'':a.s?'segure':'toque',A:armada()?1:0,U:daSubir()?1:0,h:(noMar()?0:3)+(d&&d.i>0&&d.i<17?0:4)}};

 // ---------- Entrar e sair ----------
 FOSSA.desce=(o={})=>{if(FOSSA.on||!FP.ok||G.st!='idle')return false;if(G.modal)close_();if(G.modal)return false;op=o={...o,prova:o.prova||G.prova?1:0};
  // segunda vez é de quem já ouviu o estalo. Quem subiu antes dele faz a primeira descida inteira, com tudo que ela tem
  const s=S.fossa;if(o.hora===undefined)o.hora=S.hour;if(!o.prova){if(o.segunda===undefined)o.segunda=s.m>=FOSSA.LUGAR.estalo?1:0;if(o.ultimo===undefined)o.ultimo=s.u;o.salvo=s.g>0?1:0;o.b={...s.b}}if(o.bl===undefined)o.bl=S.bl?1:0;// b: os já vistos, para a próxima descida trazer outros. bl: bicho grande fica longe
  gu={hidro:SND.hidro,bi:BICHOS.lista.splice(0),base:FP.look.base,ty:FP.look.ty,tp:FP.look.tp,hud:$('#hud').hidden,view:S.view};
  // a missão é só em primeira pessoa: da vista de lado, a câmera troca e volta no fim
  FOSSA.vista=S.view;if(!S.view){S.view=1;resize();$('#fv').hidden=false;$('#cv').hidden=true}// quem troca a tela no jogo é ui(), que não roda aqui embaixo
  d=FOSSA.novo(o.semente===undefined?(Math.random()*1e9|0):o.semente,o);if(o.farol!==undefined)d.farol=+o.farol?1:0;if(o.vigia)d.vigia=o.vigia;
  solta();cl=null;Object.assign(mando,{a:0,chama:0,farol:0,vigia:0,sobe:0,mexe:0});delete mando.copo;Object.assign(olhar,{y:0,p:0,pes:0,tx:0,ty:0,ve:0});mi=0;mi0=lg=null;parada=false;resta=0;esc=1;fim=pago=nivel=0;foto=null;falta=-1;olhar.pes=pis=d.vigia=='pes'?1:0;ult=mesa=lugar=tampo='';copo=-1;mexeu=0;ry=rp=0;dedo=!!(G.touch||G.cel);
  FOSSA.on=1;G.modal='fossa';document.body.classList.add('fossa');$('#hud').hidden=true;SND.canta(0,true);SND.hidro=1/.68;monta();if(o.limpo)ui.hidden=true;document.activeElement&&document.activeElement.blur();return true};
 FOSSA.sobe=(motivo='sai')=>{if(!FOSSA.on)return;FOSSA.pausa(false);const e=d,lado=!gu.view;if(motivo!='sai'){confere(e);paga(e);horas(1e9)}
  if(FOSSA.A)FOSSA.A.desliga();if(FOSSA.V)joga(motivo=='placa'||!FP.ok);
  BICHOS.lista.length=0;BICHOS.lista.push(...gu.bi);SND.hidro=gu.hidro;Object.assign(FP.look,{base:gu.base,ty:gu.ty,tp:gu.tp});ui.remove();ui=null;document.body.classList.remove('fossa');$('#hud').hidden=gu.hud;G.held=false;G.modal=null;S.view=gu.view;FOSSA.vista=undefined;FOSSA.on=0;folha(true);d=gu=null;solta();cl=null;if(lado)resize();hud();dock();acabou(e,motivo)};
 // apaga a imagem da placa. Se ela recusar até isso, só larga: nada aqui pode parar o jogo
 const joga=so=>{try{so?FOSSA.V.esquece():FOSSA.V.solta()}catch(e){try{FOSSA.V.esquece()}catch(f){}}};
 // a placa de vídeo recusou um programa da missão: avisa uma vez, guarda, e a entrada passa a dizer por que não abre
 const quebrou=e=>{FOSSA.quebrou=1;console.warn('a fossa não abre aqui: '+(e&&e.message||e))};
 // o convés do jogo aparece aos poucos. Na sessão à parte a tela fica escura até o jogo da pessoa estar de volta
 function veu(ate){const v=el('div'),t=performance.now();v.id='fveu';v.style.cssText='position:fixed;inset:0;background:#000;z-index:6;transition:opacity .6s';document.body.append(v);const vai=()=>{if(ate&&ate()&&performance.now()-t<12000){setTimeout(vai,60);return}v.style.opacity=0;setTimeout(()=>v.remove(),650)};setTimeout(vai,90)}
 const daSaida=()=>!!(BOLETIM.P&&SAIDAS.O&&SAIDAS.O.s.id=='fossa');
 function acabou(e,motivo){if(daSaida()){veu(()=>!!BOLETIM.P);BOLETIM.volta();return}veu();if(motivo!='sai'&&e.saiu>=0)RITMO.passo(0,{emerg:1});if(motivo=='quebra')avisa(TEXTO.nao);if(nivel){nivel=0;SND.level()}}

 // ---------- Carreira: o que entra no save ----------
 // Bicho visto entra na hora. save() guarda a vista de antes (FOSSA.vista). Dinheiro, fama, experiência e ficha entram de uma vez, quando a pessoa pisa no convés. Nada disso vale na sessão à parte
 function confere(e){if(e.prova)return;const b=S.fossa.b;let n=0;if(e.i>0)for(const k in e.visto)if(FOSSA.BICHOS[k]&&!b[k]){b[k]=1;n=1}if(n)save()}
 function paga(e){if(pago)return;pago=1;if(e.prova||e.saiu<0)return;const p=FOSSA.premio(S,e),s=S.fossa,g=e.grilo.solto?1:0;
  ECON.recebe(S,p.moedas,'x');S.merc['c:fossa']={u:p.u+p.usa,t:ECON.jogadas(S,p.h)};
  // ele só fica "salvo" até o dia seguinte: depois desce outra vez, e prende. g conta quantas vezes voltou
  s.e=g?3:2;s.g+=g;s.q++;s.m=Math.max(s.m,Math.floor(e.mz));if(e.pote)s.a++;s.t=CLIMA.agora;s.u=e.encontro||'';s.c=e.copo+1;if(g&&foto)s.f=[...s.f,foto].slice(-12);
  // as notícias (nível novo, lugar novo) esperam a pessoa voltar ao convés do jogo
  RITMO.passo(0,{emerg:1});VIDA.ganha(p.fama);const lv=S.lv,som=SND.level;SND.level=()=>{};try{addXP(p.xp)}finally{SND.level=som}nivel=S.lv>lv?1:0;s.h=FOSSA.horas(e);falta=s.h*330/24;nova=1;save()}
 // as horas da missão no mundo (5 numa descida inteira), em fatias e com a tela escura, pelos passos de sempre (dorme, em bordo.js). O peixe do balde não perde frescor e o prazo do contrato espera: descer não pode custar a pescaria
 let falta=-1,nova=0,desde=0;
 function horas(ms){if(falta<0)return true;const a=performance.now(),H=24/330;if(nova){nova=0;desde=CLIMA.agora;BALDE.passa(S,CLIMA.agora,BALDE.calor(E.id,S.hour))}
  while(falta>0&&performance.now()-a<ms){const q=Math.min(.25,falta);falta-=q;S.hour=(S.hour+q*H)%24;S.moon=(S.moon+q*1.3/330)%29.53;CLIMA.sinc(S.hour);CLIMA.step(q)}if(falta>0)return false;
  falta=-1;S.fossa.h=0;const n=CLIMA.agora;for(const f of S.balde)f.u=n;if(S.gelo)S.gelo.u=n;if(S.contr)S.contr.ate+=n-desde;updSky(0);if(FP.ok)FP.env();save();return true}

 // ---------- Um quadro ----------
 const reparte=mudo=>{for(const n of d.ev){if(n=='apaga')mexeu=9;if(!mudo&&FOSSA.A)FOSSA.A.ev(n,d);if(n=='faisca'&&FOSSA.V)FOSSA.V.faisca(d.T);
   // a última foto do Grilo: só números. Ele olha para o barco que vem de cima
   if(n=='grilo-solto'){const g=d.grilo;foto={m:Math.round(FOSSA.LUGAR.fundo),a:+Math.atan2(-g.x,-g.z).toFixed(3),d:+Math.hypot(g.x,g.z).toFixed(1),s:d.semente>>>0,h:+(FOSSA.relogio(d)/3600).toFixed(2)}}}d.ev.length=0};
 const dentro=(a,b,q)=>a+(b-a)*q;
 FOSSA.quadro=(dt,real)=>{if(!FP.ok){FOSSA.sobe('placa');return}const V=FOSSA.V;if(!op.parado)FP.perf(real);
  // a imagem se monta aos poucos, com a tela escura. A descida só começa com ela pronta
  if(V&&V.pronto<1){try{V.fatia(14)}catch(e){quebrou(e);FOSSA.sobe('quebra');return}if(V.pronto<1){tinta(1);return}}
  if(parada){const A=SND.ac;if(A&&A.state=='running')try{A.suspend()}catch(e){}if(performance.now()<suja){desenha();textos()}return}
  celular();
  if(!op.parado&&!d.fim){resta+=dt;let k=0;while(resta>=PASSO&&k++<12){resta-=PASSO;FOSSA.passo(d,PASSO,mando);if(d.fim)break}if(k>12)resta=0;reparte();confere(d);if(d.i==17)paga(d);let n=Math.min(12,k);while(n-->0)BICHOS.passo(PASSO);BICHOS.quadro(dt)}
  SND.segue(dt);if(FOSSA.A)FOSSA.A.quadro(d,dt);if(LEGENDA.quadro)LEGENDA.quadro();
  // alavanca: segurar 1,5 s. Quem só encosta vê que ela se mexe e volta: por isso ela desce devagar
  if(puxa&&daSubir()){sub=Math.max(sub,.16)+dt;if(sub>=ALAV){mando.sobe=1;sub=0;puxa=false}}else{sub=daSubir()?Math.max(0,sub-dt*.9):0;if(d.subindo)mando.sobe=0}
  if(seta.x||seta.y){olhar.tx=clamp(olhar.tx+seta.x*dt*.7,-LADO,LADO);olhar.ty=clamp(olhar.ty+seta.y*dt*.5,-ALTO,ALTO)}
  olhar.y=dentro(olhar.y,olhar.tx,1-Math.exp(-dt*9));olhar.p=dentro(olhar.p,olhar.ty,1-Math.exp(-dt*9));if(Math.hypot(olhar.y-ry,olhar.p-rp)>3*GR){ry=olhar.y;rp=olhar.p;mando.mexe++}
  // os botões que ninguém usa somem quase de todo, e de todo quando a cena é o escuro. Continuam funcionando
  mexeu+=dt;if(ui){ui.classList.toggle('pes',olhar.pes>.5);ui.classList.toggle('quieto',mexeu>3);if(!escuro())pediu=0;ui.classList.toggle('negro',(mexeu>3||!pediu)&&escuro()||mexeu>4&&(d.i==7||d.i==8||d.i==12))}
  // a vista se inclina sozinha para os pés (d.mira). Mexeu na vista, a pessoa manda: volta devagar até a próxima vez
  if(d.mira<=0)mi0=null;else if(!mi0)mi0=[olhar.tx,olhar.ty,0];if(mi0&&Math.hypot(olhar.tx-mi0[0],olhar.ty-mi0[1])>7*GR)mi0[2]=1;mi+=((mi0&&!mi0[2]?d.mira:0)-mi)*(1-Math.exp(-dt*(mi0&&mi0[2]?2.2:9)));if(mi<.002)mi=0;
  // trocar de vigia: a cabeça desce até os pés, e a cabine passa diante dos olhos
  pis=clamp(pis+(d.vigia=='pes'?dt:-dt)/VIRA,0,1);olhar.pes=Math.max(mi,pis*pis*(3-2*pis));olhar.ve=puxa||armada()?Math.min(1,sub/ALAV+(armada()?.3:0)):sub/ALAV;
  esc=Math.max(0,esc-dt/.9);if(d.fim){fim+=dt;esc=Math.min(1,fim/1.2)}
  if(d.fim&&fim>1.3)tinta(1);else try{desenha(dt)}catch(e){quebrou(e);FOSSA.sobe('quebra');return}
  textos(dt);
  // no fim a tela escurece, diz como foi, e só volta com tudo solto: quem chega segurando o botão não arremessa. No máximo 4 s
  if(d.fim){if(!pago)paga(d);const foi=d.saiu>=0,ate=foi?LER:1.4,ok=fim<1.3||horas(12);if(ok&&fim>ate&&(!(fontes.size||cl&&cl.s)||fim>ate+4))FOSSA.sobe('fim')}};
 const tinta=a=>{const x=$('#fv').getContext('2d');x.fillStyle='rgba(0,0,0,'+a+')';x.fillRect(0,0,x.canvas.width,x.canvas.height)};
 // tranco: a imagem inteira sacode e assenta em menos de um segundo, um pouco maior para não mostrar a beirada. Menos com o tremor reduzido em Ajustes
 // Quando o aparelho não acompanha, o jogo baixa a resolução (FP.nivel), e o painel, que tem um ponto por ponto da imagem, crescia até tomar a tela. Então a tela de cima fica do tamanho de sempre: o mar e a cabine entram ampliados, e o painel e o bilhete são postos por cima, um para um
// devolve: na saída, a tela volta ao tamanho que o jogo usa
// a medida do painel é a que o aparelho tem ao começar: nível 0 na imagem completa, nível 1 na leve. e diz quanto ele é ampliado quando a TV dá conta e a resolução sobe
function folha(devolve){const f=$('#fv'),b=Math.min(innerWidth,innerHeight)/300,s=Math.max(1.4,b*(1+.3*(FP.nivel||0))),s0=devolve?s:Math.max(1.4,FP.leve?b*1.3:b),r=s/s0,fora=Math.abs(r-1)>.01,t=r>1.01?s0:s,W=r>1.01?Math.ceil(innerWidth/s0):FP.W,H=r>1.01?Math.ceil(innerHeight/s0):FP.H;
 if(f.width!=W||f.height!=H){f.width=W;f.height=H;f.style.width=W*t+'px';f.style.height=H*t+'px';f.getContext('2d').imageSmoothingEnabled=false}return{W,H,r:Math.max(1,r),e:Math.max(1,1/r),fora}}
function porCima(x,W,H,e){const V=FOSSA.V,p=V.pin,l=V.lugar(W,H);if(!p)return;x.scale(e,e);x.imageSmoothingEnabled=e>1;const y=q=>H-q-Math.round(p.de*H);{const r=[l.pxx,H-l.py-l.ph-Math.round(p.de*H),l.pw,l.ph],N=(X,Y)=>{const v=p.em(X/W*2-1,1-Y/H*2);return v&&[(v[0]+1)/2*W,(1-v[1])/2*H]},a=N(r[0],r[1]+r[3]/2),b=N(r[0]+r[2],r[1]+r[3]/2),c=N(r[0]+r[2]/2,r[1]),f=N(r[0]+r[2]/2,r[1]+r[3]);if(!a||!b||!c||!f)return;const A=(b[0]-a[0])/r[2],B=(b[1]-a[1])/r[2],C=(f[0]-c[0])/r[3],D=(f[1]-c[1])/r[3],X=r[0]+r[2]/2,Y=r[1]+r[3]/2,m=N(X,Y);if(Math.abs(A-1)+Math.abs(B)+Math.abs(C)+Math.abs(D-1)+Math.abs(m[0]-X)+Math.abs(m[1]-Y)>.02){x.transform(A,B,C,D,m[0]-A*X-C*Y,m[1]-B*X-D*Y);x.imageSmoothingEnabled=true}}
 const po=(c,X,Y,w,h,k)=>{x.fillStyle='#000';x.fillRect(X,Y,w,h);x.globalAlpha=Math.max(0,Math.min(1,k));x.drawImage(c,X,Y,w,h);x.globalAlpha=1},cor=k=>'rgb('+p.bor.map(v=>Math.min(255,v*k*255|0))+')',Y=y(l.py+l.ph);
 x.fillStyle=cor(1);x.fillRect(l.pxx-l.b,Y-l.b,l.pw+2*l.b,l.ph+2*l.b);x.fillStyle=cor(1.6);x.fillRect(l.pxx-l.b,Y-l.b,l.pw+2*l.b,l.b);x.fillStyle=cor(.5);x.fillRect(l.pxx-l.b,Y+l.ph,l.pw+2*l.b,l.b);
 po(V.tela(),l.pxx,Y,l.pw,l.ph,p.kx);po(V.bilhete(),l.bx,y(l.by+l.bh),l.bw,l.bh,p.ky);x.imageSmoothingEnabled=false;V.ret=[l.pxx,H-l.py-l.ph,l.pw,l.ph,W]}
function desenha(){const V=FOSSA.V,{W,H,r,e:am,fora}=folha(),x=$('#fv').getContext('2d');if(V&&V.desenha(d,olhar,{luz:1,fora})){const k=Math.pow(d.tranco,1.5)*(S.trem===undefined?1:S.trem),c=FP.ctx.gl.canvas,w=r>1?FP.W*r:W,h=r>1?FP.H*r:H;if(k>.01){const m=W*.022*k,a=Math.sin(d.T*47)*m*.55,b=Math.sin(d.T*61+1)*m*.9,e=m*H/W*1.6;x.setTransform((W+2*m)/W,0,0,(H+2*e)/H,a-m,b-e)}x.drawImage(c,0,0,w,h);if(fora&&d.f!='conves')porCima(x,Math.ceil(W/am),Math.ceil(H/am),am);x.setTransform(1,0,0,1,0,0)}else{const k=Math.round(90*Math.exp(-Math.max(0,d.z)/300)+12);x.fillStyle='rgb('+k+','+k+','+k+')';x.fillRect(0,0,W,H);x.fillStyle='#9cf5d0';x.font='10px monospace';x.fillText(d.f+'  '+d.z.toFixed(0)+' m  '+d.v.toFixed(2)+' m/s  '+(d.chao===null?'---':d.chao.toFixed(0))+(d.farol?'  farol':''),8,H-10)}
  const a=1-(1-esc)*(1-d.olhos*.985);if(a>.004)tinta(a)}
 // sem janela e sem nome de tecla nas falas: letra por letra, e a tira some no fim
 // os botões nunca tapam o painel nem o bilhete à esquerda dele (bx e BW em fossa3d.js): se não cabem ao lado, sobem
 // --mb: onde fica o tampo da mesa do convés, que com a tela em pé está mais alto
 function ajeita(){const r=FOSSA.V&&FOSSA.V.ret,mb=Math.round(innerHeight*(.5-.252/Math.max(.6,.66*innerHeight/innerWidth)))+'px';if(mb!=tampo)ui.style.setProperty('--mb',tampo=mb);if(!r)return;const k=innerWidth/r[4],j=[innerWidth,innerHeight,ui.q.ag.offsetHeight,...r].join();if(j==lugar)return;lugar=j;const e=r[0]*k,di=innerWidth-(r[0]+r[2])*k,ac=innerHeight-r[1]*k+12,cabe=di>=150,b=cabe?16:ac,v=(n,x)=>ui.style.setProperty(n,Math.round(x)+'px');v('--agw',cabe?Math.min(230,di-26):210);v('--agb',b);v('--pb',ac);v('--le',e<124?ac:r[4]>r[2]+136?Math.min(ac+6*k,innerHeight-236):16);v('--cob',Math.max(b+(ui.q.ag.offsetHeight||76)+14,di>=300?0:ac))}
 // quão alto a fita toca no segundo s: gemido, hélice, ronco, estalo e motorzinho, nas horas que fossa-som.js dá
 const daFita=(s,x)=>{const q=FOSSA.A&&FOSSA.A.FITA?FOSSA.A.FITA(x):null;let v=.1;if(q)for(const[k,n,f]of[['baleia',2.6,.62],['helice',1.5,.5],['terra',1.9,.72],['estalo',.9,1],['motor',q.fim-q.motor,.58]]){const a=(s-q[k])/n;if(a>0&&a<1)v=Math.max(v,k=='estalo'?1-a*.8:f*(k=='motor'?.3+.7*a:Math.sin(Math.PI*a)))}return s>(q?q.fim:0)?0:v};
 const mostra=(e,on)=>{if(e.hidden==on)e.hidden=!on};
 // a fala fica na tela mais uns segundos depois da última letra, se não vier outra. Só a leitura: o relógio da missão não espera por isso. No convés, sai junto com a voz, para não tapar a mesa
 const FICA=2.6,PREPARA={2:1,3:1,17:1,18:1,23:1,36:1};
 function textos(dt=0){if(!ui||op.limpo)return;ajeita();const q=ui.q;if(d.fala)lg={k:d.fala.k,t:d.fala.t,r:d.i>=17?0:FICA+(PREPARA[d.fala.k]?1:0)};else if(lg&&(lg.r-=dt)<=0)lg=null;const f=d.fim?null:d.fala||lg,t=f?String(FOSSA.FALAS[f.k]).slice(0,d.fala?Math.ceil(f.t*FOSSA.LETRAS):999):'';if(q.p.textContent!=t)q.p.textContent=t;mostra(q.p,!!t);
  const a=d.fim?{}:FOSSA.agir(d),s=a.off||!a.t?'':a.t+'|'+a.s;if(s!=ult){ult=s;if(s)q.ag.innerHTML=a.t.replace(/</g,'')+'<small>'+(a.s?'segure':'toque')+' <b>Espaço</b></small>'}mostra(q.ag,!!s);q.ag.classList.toggle('on',!!mando.agir&&!!s);
  const m=noMar()&&!d.fim;if(m&&q.ch.hidden)aqui();mostra(q.ch,m);mostra(q.fa,m);mostra(q.vi,!d.fim&&d.i>0&&d.i<17);mostra(q.su,daSubir());mostra(q.pz,!d.fim);const ar=armada();q.su.classList.toggle('on',ar);q.su.classList.toggle('ja',sub>.01);q.su.lastChild.style.width=Math.min(100,ar?(cl.conf?(performance.now()-cl.conf)/FIRME*100:0):sub/ALAV*100)+'%';
  mostra(q.s,typeof CEL!='undefined'&&CEL.estado.st=='caiu'&&!d.fim);
  mostra(q.co,a.t==COPO&&q.co.childElementCount>0);if(!q.co.hidden&&copo!=d.copo){copo=d.copo;[...q.co.children].forEach((c,i)=>c.classList.toggle('on',i==copo))}
  const id=d.mesa&&!d.fim?d.mesa.id:'';if(id!=mesa){mesa=id;q.m.hidden=!id||id=='nada'||!FOSSA.B;if(!q.m.hidden){const c=id=='foto'&&foto?FOSSA.B.foto(foto):FOSSA.B.objeto(id,d.copo);q.m.width=c.width;q.m.height=c.height;q.m.className=/^(tampa|fita|fio)$/.test(id)?'deita':id=='foto'?'':'pousa';q.m.getContext('2d').drawImage(c,0,0)}rolo=-1}
  // enquanto a fita toca, os carretéis rodam, aos pulinhos, e as luzinhas do nível sobem com o que o Grilo ouviu
  if(id=='fita'&&d.tocaFita&&FOSSA.B){const s=d.mesa.t-4,n=Math.floor(s*10);if(n!=rolo){rolo=n;q.m.getContext('2d').drawImage(FOSSA.B.objeto('fita',n*.21,daFita(s,d.modo=='curto'?.62:1)+.05*(n*7%3)),0,0)}}
  if(d.fim&&d.saiu>=0&&fim>1.1&&!q.h.textContent){q.h.textContent=d.grilo.solto?'O Grilo voltou.':'Você voltou. O Grilo ainda está lá.';q.h.offsetWidth;q.h.classList.add('on')}}
 // para testar: anda sem som nem tela, e devolve d. mao(d,mando) decide os botões a cada passo
 FOSSA.Q={get d(){return d},get cl(){return cl},mando,olhar,anda(s,mao){for(let i=Math.round(s/PASSO);i-->0&&!d.fim;){if(mao)mao(d,mando);FOSSA.passo(d,PASSO,mando);reparte(1)}mando.agir=0;mi=d.mira;pis=d.vigia=='pes'?1:0;olhar.pes=pis||mi;esc=0;lg=null;return d},olha(y=0,p=0,pes){olhar.y=olhar.tx=y*GR;olhar.p=olhar.ty=p*GR;if(pes!==undefined)olhar.pes=pes?1:0},ve(){desenha();textos()},
  // começa outra descida no lugar desta, sem montar a imagem de novo
  troca(o={}){const p=op.prova;d=FOSSA.novo(o.semente===undefined?5:+o.semente,{prova:p===undefined?1:p,...o});if(o.farol!==undefined)d.farol=+o.farol?1:0;solta();Object.assign(mando,{a:0,chama:0,farol:0,vigia:0,sobe:0,mexe:0});esc=fim=resta=pago=0;falta=-1;foto=null;mi=0;mi0=lg=null;pis=d.vigia=='pes'?1:0;FOSSA.pausa(false);if(ui){ui.q.h.textContent='';ui.q.h.classList.remove('on')}return d}};

 // ---------- Tela de entrada ----------
 // Janela comum: Esc, Fechar, tocar fora e o Menu do celular já funcionam nela. Fechou sem descer, a imagem começada é jogada fora; na sessão à parte, a pessoa volta ao jogo dela
 let daqui=0,olho=0,banner=null;
 FOSSA.painel=(o={})=>{if(!FP.ok||FOSSA.on||G.st!='idle')return;/* com linha na água o botão não faria nada */daqui=o.prova||G.prova?1:0;if(G.modal&&G.modal!='mergulho')close_();open_('mergulho');if(G.modal=='mergulho'&&!olho){olho=1;requestAnimationFrame(espera)}};
 // o jogo continua desenhando atrás da janela e lembra qual programa deixou ligado na placa: é preciso devolver o mesmo
 function larga(){if(!FOSSA.V||!FP.ok)return;const g=FP.ctx.gl,p=g.getParameter(g.CURRENT_PROGRAM);joga(0);g.useProgram(p)}
 function espera(){if(FOSSA.on){olho=0;return}if(G.modal!='mergulho'){olho=0;larga();if(daSaida()){veu(()=>!!BOLETIM.P);BOLETIM.volta()}return}if(FOSSA.V&&FP.ok&&!FOSSA.quebrou&&FOSSA.V.pronto<1)try{FOSSA.V.fatia(2)}catch(e){quebrou(e);larga();render()}requestAnimationFrame(espera)}
 // o desenho de cima: o navio, a água que escurece e uma luz pequena lá embaixo
 function faixa(){if(banner)return banner;const W=280,H=92,c=mk(W,H),x=c.getContext('2d'),r=(a,b,w,h,q)=>{x.fillStyle=q;x.fillRect(a,b,w,h)},T=[[0,[88,190,214]],[.12,[40,128,178]],[.3,[14,62,112]],[.52,[5,20,48]],[.75,[2,6,16]],[1,[1,2,5]]];r(0,0,W,16,'#bfe6f4');r(0,12,W,4,'#dff3ea');
  for(let y=16;y<H;y++){const u=(y-16)/(H-17);let i=0;while(i<T.length-2&&T[i+1][0]<u)i++;const k=(u-T[i][0])/(T[i+1][0]-T[i][0]);for(let a=0;a<W;a+=2){const g=Math.min(1,Math.max(0,k+((a*7+y*13)%5-2)*.05)),p=T[i][1].map((v,j)=>Math.round((v+(T[i+1][1][j]-v)*g)/5)*5);r(a,y,2,1,'rgb('+p+')')}}
  for(let a=0;a<W;a+=9)r(a+(a*5)%4,15+(a%2),5,1,'#eefaf6');
  r(36,10,52,7,'#a33b2c');r(40,17,44,2,'#5c231c');r(33,9,58,2,'#f2efe2');r(42,3,15,6,'#f2efe2');r(44,4,2,2,'#2f5f72');r(49,4,2,2,'#2f5f72');r(54,4,2,2,'#2f5f72');r(80,1,2,8,'#e0a52a');r(80,1,14,1,'#e0a52a');r(93,1,1,5,'#6b6f6a');
  // as duas encostas da fossa, só um tom acima do preto
  for(let y=46;y<H;y++){const u=(y-46)/(H-46),a=Math.round(20+70*u*u+((y*7)%5)),b=Math.round(14+52*u+((y*11)%6));r(0,y,a,1,'rgba(20,44,58,'+(.5-.34*u)*Math.min(1,u*5)+')');r(W-b,y,b,1,'rgba(20,44,58,'+(.46-.3*u)*Math.min(1,u*5)+')')}
  for(const[a,b]of[[120,40],[203,35],[166,58],[96,66],[222,70],[150,78],[184,84],[128,88]])r(a,b,1,1,'#5f9fb4');
  // o Tatuí: uma bola clara com a vigia acesa
  for(const[R,q]of[[13,.05],[9,.08],[6,.12]])for(let y=-R;y<=R;y++){const m=Math.floor(Math.sqrt(R*R-y*y));r(176-m,68+y,m*2+1,1,'rgba(255,226,150,'+q+')')}r(173,64,7,8,'#c9d2c4');r(172,66,9,4,'#c9d2c4');r(174,62,5,2,'#e0a52a');r(175,67,3,3,'#ffe28a');r(174,72,5,1,'#55605c');c.id='fent';c.setAttribute('aria-hidden','true');return banner=c}
 const MODOS=[['inteiro','Inteiro, 13 min'],['curto','Curto, 11 min'],['calmo','Calmo, 13 min']];
 // Na claridade do dia o escuro daqui vira um vidro preto. Em vez de clarear a missão para todos, a pessoa acerta pela figura: ela tem de quase sumir. O quadradinho usa a mesma conta da imagem (sai, em fossa3d.js)
 const LZ=[0,.3,.6],SALA=['escura','com luz','clara'];
 function sala(){const s=S.fossa,z=el('div'),c=mk(150,30),b=el('button'),x=c.getContext('2d');b.type='button';z.style.cssText='display:flex;gap:8px 12px;align-items:center;justify-content:center;flex-wrap:wrap';c.style.cssText='position:static;transform:none;width:200px;height:40px;image-rendering:pixelated';c.setAttribute('role','img');c.setAttribute('aria-label','Figura quase invisível, para acertar o brilho');
  const pinta=()=>{const g=(v,...r)=>{let q=Math.sqrt(v);q+=LZ[s.l]*q*(1-q);q*=q*255;x.fillStyle='rgb('+[.75,1,1.05].map(k=>Math.round(q*k))+')';x.fillRect(...r)};x.fillStyle='#000';x.fillRect(0,0,150,30);for(const[v,X]of[[.022,44],[.045,90]]){for(let i=-5;i<6;i++){const h=Math.round(Math.sqrt(30-i*i));g(v,X+i+8,11-h,1,h*2)}g(v,X+7,0,1,6);for(const[a,y,w]of[[1,14,2],[-1,18,2],[-3,22,2],[-4,26,2],[14,14,2],[16,18,2],[18,22,2],[19,26,2],[8,16,1],[8,20,1],[8,24,1]])g(v,X+a,y,w,4)}b.textContent='Sala: '+SALA[s.l];if(FOSSA.V)FOSSA.V.lz=LZ[s.l]};
  b.onclick=()=>{SND.click();s.l=(s.l+1)%3;const P=BOLETIM.P;if(P){const o=JSON.parse(P.s);if(o.fossa){o.fossa.l=s.l;P.s=JSON.stringify(o)}}else if(!G.prova)save();pinta();if(FOSSA.on)FOSSA.Q.ve()};pinta();const t=el('small','','Das duas figuras, a da esquerda tem de quase sumir.');t.style.cssText='flex:1 1 9em;max-width:13em;font-size:17px;line-height:1.2;text-align:left';z.append(c,t,b);return z}
 function entrada(B,ti){ti.textContent='Fossa das Marianas';const z=el('div','fcena');B.append(z);z.append(faixa(),el('p','','Mar fundo, escuro, lugar apertado e sensação de queda. Dá para subir a qualquer hora, pela alavanca vermelha.'),el('p','','O relógio do painel anda mais depressa que o seu: passam nele mais de três horas.'));
  if(FOSSA.quebrou){z.append(el('p','','<b>'+TEXTO.nao+'</b>'));const n=el('button','','Voltar');n.onclick=()=>{SND.click();close_()};B.append(n);return}
  if(daqui)z.append(el('p','','Nada desta sessão mexe no seu progresso.'));z.append(sala());const g=el('div','fjeito');for(const[m,t]of MODOS){const b=el('button',m=='inteiro'?'go':'',t);b.onclick=()=>{SND.on();SND.click();FOSSA.desce({modo:m,prova:daqui})};g.append(b)}const n=el('button','','Hoje não');n.onclick=()=>{SND.click();close_()};B.append(g,n)}
 FOSSA.tela=(B,ti)=>(G.modal=='fundo'?fundo:entrada)(B,ti);

 // ---------- No navio: convite, gancho e a aba Missões ----------
 const TEXTO={mar:'Com este mar não dá.',cedo:'Ainda está escuro. Ele desce de manhã.',tarde:'Hoje já é tarde. De manhã.',volta:'O Grilo está a bordo. Amanhã ele desce de novo.',nao:'O mergulho não abre neste aparelho: a placa de vídeo recusou a imagem dele.',entra:'Entrar no Tatuí',chama:'Chamado no rádio: o Grilo não subiu.'},GANCHO=[[1.45,7.8,10.3],[2.5,7.9,8.7],[1,6.9,10],[2,6.8,9.6],[1.6,6.1,9.9]],ALVO=95;      // o meio do casco, a janela, a barriga e os esquis, no lugar em que B.gancho o pendura
 FOSSA.aBordo=()=>FP.ok&&S.env==6&&FB().porte>3&&!G.remoto&&G.st!='menu'&&G.st!='trip';
 // ele volta a prender no dia seguinte: é o que traz a pessoa de novo, e o que a tela e a Nair dizem
 const aSalvo=()=>S.fossa.e>2&&CLIMA.agora-S.fossa.t<DIA&&CLIMA.agora>=S.fossa.t;
 // mar até 1,5 m e das 7 às 12 h (são 4 horas de relógio até voltar, e quem volta encontra dia claro): ajuste do jogo. RITMO.folga e não livre('g'): quem ficou olhando o mar parado também pode entrar
 FOSSA.pode=()=>{if(!FOSSA.aBordo()||G.st!='idle'||NAV.remo||BORDO.dentro||CENAS.visita||CENAS.ativas.some(o=>o.e.d.tam!='p')||ENCONTROS.A.f>0||TEMPORAL.agora.k>.35||!RITMO.folga)return null;return FOSSA.quebrou?TEXTO.nao:aSalvo()?TEXTO.volta:MAR.total()>1.5?TEXTO.mar:S.hour<7?TEXTO.cedo:S.hour>=12?TEXTO.tarde:''};
 {const al=BORDO.alvos;BORDO.alvos=()=>{const l=al();if(FOSSA.aBordo()&&FOSSA.pode()!==null)for(const p of GANCHO)l.push(['fossa',FP.casco(p),0,ALVO]);return l};
  const us=BORDO.usa;BORDO.usa=f=>{if(!f||f.k!='fossa')return us(f);if(FOSSA.pode()==='')FOSSA.painel();return true};
  const de=BORDO.desenha;BORDO.desenha=(fer,U)=>{const r=de(fer,U);if(FOSSA.B&&FOSSA.aBordo())FOSSA.B.gancho(fer);return r};
  ACT.fossa=()=>FOSSA.pode()||TEXTO.entra;
  const mi=ECON.missoes;ECON.missoes=B=>{const r=mi(B);if(!r)FOSSA.linha(B);return r};
  const ab=VIDA.album;VIDA.album=(B,t)=>{const r=ab(B,t);if(S.fossa.q)FOSSA.album(B);return r}}
 // dois minutos jogados ali, e numa hora em que nada acontece. Uma vez só
 let ali=0;const AQUI=120;setInterval(()=>{if(G.prova||document.hidden||G.modal||FOSSA.on)return;
  // a página fechou no convés, com o dinheiro já pago: as horas daquela descida passam agora
  if(S.fossa.h){falta=S.fossa.h*330/24;nova=1;horas(1e9)}if(!FOSSA.aBordo()||S.fossa.e){if(S.env!=6)ali=0;return}if(++ali<AQUI||!RITMO.livre('g')||CENAS.visita||CENAS.ativas.some(o=>o.e.d.tam!='p'))return;S.fossa.e=1;SND.radio(.3);avisa(TEXTO.chama,'hot');save()},1000);
 // por que o gancho nem acende, para quem abre Missões longe dele
 const fora=()=>!FP.ok?'Só dá para descer em primeira pessoa.':S.env!=6?'O navio fica na '+ENVS[6].n+'.':FB().porte<=3?'O gancho é do navio.':BORDO.dentro?'O gancho fica lá fora, na proa.':'Agora não. Espere o mar sossegar em volta.';
 const desenho=c=>{c.style.width='64px';c.style.height='auto';c.style.imageRendering='pixelated';return c};
 FOSSA.linha=B=>{const s=S.fossa;if(!s.e)return;const p=FOSSA.pode(),q=aSalvo()?'<b>O Grilo voltou.</b><p>Maior fundura: '+fmt(s.m)+' m.</p>':s.g?'<b>O Grilo prendeu de novo.</b><p>Você já o trouxe '+(s.g>1?s.g+' vezes':'uma vez')+'. Maior fundura: '+fmt(s.m)+' m.</p>':'<b>O Grilo não subiu.</b><p>Um aparelho ficou preso no fundo da Fossa das Marianas. O navio tem um submersível de um lugar, no gancho da proa.</p>';
  row(show(icon('onda'),4),q+(p===null?'<p>'+fora()+'</p>':p?'<p>'+p+'</p>':''),p===''?TEXTO.entra:'',()=>FOSSA.painel(),false,false,true)};

 // ---------- Álbum: Fundo do mar ----------
 const abre=k=>{SND.click();if(FOSSA.A&&FOSSA.A.calaFita)FOSSA.A.calaFita();G.modal=k;render();$('#body').scrollTop=0},visto=()=>Object.keys(FOSSA.BICHOS).filter(k=>S.fossa.b[k]).length,total=()=>Object.keys(FOSSA.BICHOS).length,metros=v=>fmt(Math.round(v))+' m';
 const faixaDe=b=>b.som?'só o som':b.min==b.max?metros(b.min):!b.min?'até '+metros(b.max):'de '+metros(b.min)+' a '+metros(b.max);
 FOSSA.album=B=>{const s=S.fossa;row(s.c&&FOSSA.B?desenho(FOSSA.B.copo(s.c-1)):show(icon('onda'),4),'<b>Fundo do mar</b><p>'+visto()+' de '+total()+' bichos. Maior fundura: '+metros(s.m)+'.</p>','Abrir',()=>abre('fundo'))};
 // régua: da tona ao fundo da fossa, e onde o bicho vive
 const regua=b=>{const c=mk(14,46),x=c.getContext('2d'),F=FOSSA.LUGAR.fundo;for(let y=0;y<46;y++){const k=Math.pow(1-y/46,3);x.fillStyle='rgb('+[10+60*k,26+150*k,42+160*k].map(Math.round)+')';x.fillRect(3,y,8,1)}const a=Math.round(Math.min(b.min,F)/F*43),e=Math.max(a+2,Math.round(Math.min(b.max,F)/F*46));x.fillStyle='#ffd23f';x.fillRect(0,a,2,e-a);x.fillRect(12,a,2,e-a);x.fillRect(0,a,14,1);x.fillRect(0,e-1,14,1);return c};
 const RETRATO={};
 function fundo(B,ti){const s=S.fossa;ti.textContent='Fundo do mar: '+visto()+' de '+total();const v=el('button','','Voltar ao álbum');v.onclick=()=>abre('album');B.append(v);
  B.append(el('p','','<b>Maior fundura: '+metros(s.m)+'.</b> Descidas: '+s.q+'.'+(s.a?' Potes de lama: '+s.a+'.':'')));
  if(s.f.length&&FOSSA.B){const g=el('div','ffotos');for(const f of s.f.slice().reverse()){const c=FOSSA.B.foto(f);c.setAttribute('role','img');c.setAttribute('aria-label','A última foto do Grilo, a '+metros(f.m));g.append(c)}B.append(g)}
  if(s.g)row(FOSSA.B?desenho(FOSSA.B.objeto('fita')):show(icon('som'),4),'<b>A fita do Grilo</b>',FOSSA.A&&FOSSA.A.fita?'Ouvir':'',()=>{SND.on();FOSSA.A.fita()});
  // o retrato de quem já foi visto entra depois, um por vez: montar todos de uma vez travaria a tela da TV. O lugar dele já fica guardado, para o texto não pular
  const falta=[];
  for(const k in FOSSA.BICHOS){const b=FOSSA.BICHOS[k],ja=s.b[k],ic=el('div');ic.style.cssText='display:flex;gap:8px;align-items:center';ic.append(show(regua(b),1.2));if(ja&&FOSSA.B){const q=el('div');q.style.cssText='width:72px;height:54px;flex:none';ic.append(q);if(RETRATO[k])q.append(RETRATO[k]);else falta.push([q,k])}row(ic,ja?'<b>'+b.n+'</b><p>'+(/^[A-Z][a-z]+( [a-z]+)?$/.test(b.c)&&!/idae$/.test(b.c)?'<i>'+b.c+'</i>':b.c)+', '+faixaDe(b)+'</p><p>'+b.conta+'</p>':'<b>?</b><p>'+faixaDe(b)+'</p>')}
  (function um(){const f=falta.shift();if(!f||G.modal!='fundo'||!f[0].isConnected)return;try{const c=RETRATO[f[1]]=FOSSA.B.retrato(f[1],96,72);if(c){c.style.width='72px';c.style.imageRendering='pixelated';f[0].append(c)}}catch(e){}setTimeout(um,30)})();
  B.append(el('p','','Um aparelho ficou mesmo preso aqui, em 2019. Ele também subiu.'),el('p','','O degrau é nosso. Degraus assim existem ali.'))}
 // a fita para de tocar quando a janela fecha
 new MutationObserver(()=>{if($('#veil').hidden&&FOSSA.A&&FOSSA.A.calaFita)FOSSA.A.calaFita()}).observe($('#veil'),{attributes:true,attributeFilter:['hidden']});

 // ---------- Sessão à parte ----------
 // qualquer pessoa desce, com qualquer barco e em qualquer nível. O mundo é uma cópia: no fim, ou em Hoje não, BOLETIM.volta() devolve o save como estava
 SAIDAS.junta({id:'fossa',n:'A Fossa das Marianas',min:'14',x:'Descer até o lugar mais fundo do mar, num submersível de um lugar. Nada fica gravado.',so:1,
  c:{env:6,boat:4,hora:9,semente:5,mudo:1,teto:'p',forca:{V:3,N:.2,R:0,F:0,T:0}},pronta(){FOSSA.painel({prova:1})},nota:()=>''});

 const U=new URLSearchParams(location.search);
 if(U.has('fossa'))setTimeout(()=>{if(!FP.ok)return;G.prova=1;ATALHO.vai({regiao:'abismo',hora:11,clima:'limpo',barco:4});const o={prova:1,semente:U.has('semente')?+U.get('semente'):5,modo:U.get('modo')||'inteiro',parado:U.has('parado'),limpo:U.has('limpo')};if(U.get('fossa'))o.fase=U.get('fossa');for(const k of['z','farol','vigia','encontro'])if(U.has(k))o[k]=U.get(k);if(U.has('segunda'))o.segunda=1;if(!FOSSA.desce(o))console.warn('a fossa não abriu: '+G.st+' '+G.modal)},FP.ok?600:1500)})();
