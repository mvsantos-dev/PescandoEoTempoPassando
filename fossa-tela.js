// A tela da Fossa das Marianas: o laço, os controles, as falas e a saída. Isto é o alicerce: convite, gancho, celular, carreira, pagamento, sessão à parte e álbum são do pacote 5 (docs/fossa-das-marianas.md, seções 5, 8, 9 e 10).
//   FOSSA.desce({modo,prova,z,fase,semente,segunda,parado,limpo,farol})   começa. Devolve falso se não dá
//   FOSSA.quadro(dt,real)   uma vez por quadro, no lugar de update e draw: anda a descida em passos de 1/120 s, reparte d.ev, desenha
//   FOSSA.sobe(motivo)      volta ao jogo como ele estava. 'fim', 'sai' ou 'placa'
//   FOSSA.painel({prova})   a tela de entrada, janela comum do jogo. FOSSA.tela(B,ti) é o que vai dentro; quem chama é render()
//   FOSSA.Q                 para testar e fotografar: {d, mando, olhar, anda(segundos,mao), olha(y,p,pes), ve(), troca({fase,...})}, com ?fossa&parado
// Imagem (V), bichos (B) e som (A) podem faltar: sem V aparece um quadro cinza com os números.
// Endereço: ?fossa=queda1 (ou qualquer fase ou trecho), &z=8200, &modo=curto, &semente=5, &farol=0, &parado (não anda), &limpo (sem falas nem botões)
(()=>{if(typeof FOSSA=='undefined')return;
 const PASSO=1/120,GR=Math.PI/180,LADO=22*GR,ALTO=15*GR,ALAV=1.5,PISCA=.2;
 let d=null,gu=null,op={},resta=0,ui=null,esc=1,fim=0,pis=0,vis='frente',mexeu=0,ult='',mesa='';
 const fontes=new Set(),olhar={y:0,p:0,pes:0,tx:0,ty:0},mando={agir:0,a:0,chama:0,farol:0,vigia:0,sobe:0,mexe:0};let sub=0,ry=0,rp=0,arr=null;
 document.head.append(el('style','',`body.fossa #dock,body.fossa #hud,body.fossa #side,body.fossa #hint,body.fossa #act,body.fossa #depth,body.fossa #toast{display:none!important}
#fos{position:fixed;inset:0;touch-action:none;color:#bfe9d8;font-size:24px;line-height:1.2;cursor:crosshair}#fos.quieto{cursor:none}
#fos p{position:absolute;left:50%;top:14px;transform:translateX(-50%);width:max-content;max-width:min(720px,calc(100% - 28px));margin:0;padding:7px 16px;background:rgba(3,12,12,.82);box-shadow:0 0 0 3px #17323a;min-height:42px}
#fos button{position:absolute;margin:0;background:#0b1f20;color:#bfe9d8;box-shadow:0 0 0 3px #2b4b4b;font-size:20px;min-height:48px;touch-action:none}#fos button b{font-weight:400;color:#6fa391;margin-right:7px}
#fos .ag{right:16px;bottom:16px;min-width:210px;min-height:76px;font-size:26px;color:#ffd48a;box-shadow:0 0 0 3px #7a5a16;overflow:hidden}#fos .ag small{display:block;font-size:17px;color:#a98b4c}#fos .ag.on{background:#3a2a08}
#fos .ch{left:16px;bottom:16px}#fos .fa{left:16px;bottom:74px}#fos .vi{left:16px;bottom:132px}#fos .su{left:16px;bottom:190px;color:#ffb3a6;box-shadow:0 0 0 3px #7c2c22;overflow:hidden}#fos .su i{position:absolute;left:0;top:0;bottom:0;width:0;background:#c93a30;opacity:.55}
#fos canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(56vw,480px);height:auto}
@media(max-aspect-ratio:1/1){#fos .ag{left:16px;right:16px;bottom:16px}#fos .ch,#fos .fa,#fos .vi,#fos .su{bottom:108px;padding:6px 8px}#fos .fa{left:27%}#fos .vi{left:51%}#fos .su{left:75%}}`));

 // ---------- Controles ----------
 const liga=(k,on)=>{const a=fontes.size;if(on)fontes.add(k);else fontes.delete(k);if(on&&!a)mando.a++;mando.agir=fontes.size?1:0};
 const solta=()=>{fontes.clear();mando.agir=0;sub=0;arr=null};
 const tecla=e=>{if(!FOSSA.on)return;const k=e.key.toLowerCase(),b=e.type=='keydown';if(e.code=='Space'||k==' '){e.preventDefault();if(!e.repeat)liga('esp',b);return}if(k=='r'){sub=b?sub||1e-6:0;return}if(!b||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(k=='c')mando.chama++;else if(k=='f'||k=='l')mando.farol++;else if(k=='v')mando.vigia++};
 addEventListener('keydown',tecla,true);addEventListener('keyup',tecla,true);addEventListener('blur',()=>FOSSA.on&&solta());addEventListener('pointerup',e=>{if(!FOSSA.on)return;liga('p'+e.pointerId,false);liga('m',false);sub=0;if(arr&&arr.id==e.pointerId)arr=null},true);addEventListener('pointercancel',()=>FOSSA.on&&solta(),true);
 function monta(){ui=el('div');ui.id='fos';const q={};for(const[k,t,s]of[['ch','Chamar','C'],['fa','Farol','F'],['vi','Vigia','V'],['su','Subir','R'],['ag','','']]){const b=q[k]=el('button',k,(s?'<b>'+s+'</b>':'')+t+(k=='su'?'<i></i>':''));b.type='button';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(k=='ch')mando.chama++;if(k=='fa')mando.farol++;if(k=='vi')mando.vigia++;if(k=='su')sub=1e-6;if(k=='ag')liga('p'+e.pointerId,true)});ui.append(b)}
  q.ag.hidden=true;q.p=el('p');q.p.hidden=true;q.p.setAttribute('role','status');q.m=el('canvas');q.m.hidden=true;ui.append(q.p,q.m);ui.q=q;
  // mouse: a vista segue o ponteiro, e o botão age. Dedo: arrastar vira a vista
  ui.addEventListener('pointerdown',e=>{e.preventDefault();SND.on();if(e.pointerType=='mouse'){if(!e.button)liga('m',true)}else arr={id:e.pointerId,x:e.clientX,y:e.clientY,a:olhar.tx,b:olhar.ty}});
  ui.addEventListener('pointermove',e=>{mexeu=0;ui.classList.remove('quieto');if(e.pointerType=='mouse'){olhar.tx=(e.clientX/innerWidth*2-1)*LADO;olhar.ty=-(e.clientY/innerHeight*2-1)*ALTO}else if(arr&&arr.id==e.pointerId){olhar.tx=clamp(arr.a-(e.clientX-arr.x)*.003,-LADO,LADO);olhar.ty=clamp(arr.b+(e.clientY-arr.y)*.003,-ALTO,ALTO)}});
  ui.addEventListener('contextmenu',e=>e.preventDefault());document.body.append(ui)}

 // ---------- Entrar e sair ----------
 FOSSA.desce=(o={})=>{if(FOSSA.on||!FP.ok||G.st!='idle')return false;if(G.modal)close_();if(G.modal)return false;op=o;
  gu={hidro:SND.hidro,bi:BICHOS.lista.splice(0),base:FP.look.base,ty:FP.look.ty,tp:FP.look.tp,hud:$('#hud').hidden};
  d=FOSSA.novo(o.semente===undefined?(Math.random()*1e9|0):o.semente,o);if(o.farol!==undefined)d.farol=+o.farol?1:0;if(o.vigia)d.vigia=o.vigia;
  solta();Object.assign(mando,{a:0,chama:0,farol:0,vigia:0,sobe:0,mexe:0});delete mando.copo;Object.assign(olhar,{y:0,p:0,pes:0,tx:0,ty:0});resta=0;esc=1;fim=0;pis=0;vis=d.vigia;olhar.pes=vis=='pes'?1:0;ult=mesa='';mexeu=0;ry=rp=0;
  FOSSA.on=1;G.modal='fossa';document.body.classList.add('fossa');$('#hud').hidden=true;SND.canta(0,true);SND.hidro=1/.68;monta();if(o.limpo)ui.hidden=true;document.activeElement&&document.activeElement.blur();return true};
 // o que fazer com a descida que acabou (prêmio, horas, fotos, ficha) entra aqui, no pacote 5
 let acabou=(d,motivo)=>{};
 FOSSA.sobe=(motivo='sai')=>{if(!FOSSA.on)return;const e=d;if(FOSSA.A)FOSSA.A.desliga();if(FOSSA.V){if(motivo=='placa'||!FP.ok)FOSSA.V.esquece();else FOSSA.V.solta()}
  BICHOS.lista.length=0;BICHOS.lista.push(...gu.bi);SND.hidro=gu.hidro;Object.assign(FP.look,{base:gu.base,ty:gu.ty,tp:gu.tp});ui.remove();ui=null;document.body.classList.remove('fossa');$('#hud').hidden=gu.hud;G.held=false;G.modal=null;FOSSA.on=0;d=gu=null;solta();acabou(e,motivo)};

 // ---------- Um quadro ----------
 const reparte=mudo=>{for(const n of d.ev){if(!mudo&&FOSSA.A)FOSSA.A.ev(n,d);if(n=='faisca'&&FOSSA.V)FOSSA.V.faisca(d.T)}d.ev.length=0};
 const dentro=(a,b,q)=>a+(b-a)*q;
 FOSSA.quadro=(dt,real)=>{if(!FP.ok){FOSSA.sobe('placa');return}const V=FOSSA.V;if(!op.parado)FP.perf(real);
  // a imagem se monta aos poucos, com a tela escura. A descida só começa com ela pronta
  if(V&&V.pronto<1){V.fatia(14);if(V.pronto<1){tinta(1);return}}
  if(!op.parado){resta+=dt;let k=0;while(resta>=PASSO&&k++<12){resta-=PASSO;FOSSA.passo(d,PASSO,mando);if(d.fim)break}if(k>12)resta=0;reparte();let n=Math.min(12,k);while(n-->0)BICHOS.passo(PASSO);BICHOS.quadro(dt)}
  SND.segue(dt);if(FOSSA.A)FOSSA.A.quadro(d,dt);if(LEGENDA.quadro)LEGENDA.quadro();
  // alavanca: segurar 1,5 s
  if(sub){sub+=dt;if(sub>=ALAV){mando.sobe=1;sub=0}}else if(d.subindo)mando.sobe=0;
  olhar.y=dentro(olhar.y,olhar.tx,1-Math.exp(-dt*9));olhar.p=dentro(olhar.p,olhar.ty,1-Math.exp(-dt*9));if(Math.hypot(olhar.y-ry,olhar.p-rp)>3*GR){ry=olhar.y;rp=olhar.p;mando.mexe++}
  if((mexeu+=dt)>3&&ui)ui.classList.add('quieto');
  // trocar de vigia: uma piscada escura de 0,4 s, e a vista troca no meio dela
  if(d.vigia!=vis){pis=Math.min(1,pis+dt/PISCA);if(pis>=1){vis=d.vigia;olhar.pes=vis=='pes'?1:0}}else pis=Math.max(0,pis-dt/PISCA);
  esc=Math.max(0,esc-dt/.9);desenha();textos();
  // no fim a tela escurece, e só volta com tudo solto: quem chega segurando o botão não arremessa. No máximo 4 s
  if(d.fim){fim+=dt;esc=Math.min(1,fim/1.2);if(fim>1.4&&(!fontes.size||fim>5.4))FOSSA.sobe('fim')}};
 const tinta=a=>{const x=$('#fv').getContext('2d');x.fillStyle='rgba(0,0,0,'+a+')';x.fillRect(0,0,FP.W,FP.H)};
 function desenha(){const V=FOSSA.V,x=$('#fv').getContext('2d'),W=FP.W,H=FP.H;if(V&&V.desenha(d,olhar,{luz:1}))x.drawImage(FP.ctx.gl.canvas,0,0);else{const k=Math.round(90*Math.exp(-Math.max(0,d.z)/300)+12);x.fillStyle='rgb('+k+','+k+','+k+')';x.fillRect(0,0,W,H);x.fillStyle='#9cf5d0';x.font='10px monospace';x.fillText(d.f+'  '+d.z.toFixed(0)+' m  '+d.v.toFixed(2)+' m/s  '+(d.chao===null?'---':d.chao.toFixed(0))+(d.farol?'  farol':''),8,H-10)}
  const a=1-(1-esc)*(1-pis)*(1-d.olhos*.985);if(a>.004)tinta(a)}
 // sem janela e sem nome de tecla nas falas: letra por letra, e a tira some no fim
 function textos(){if(!ui||op.limpo)return;const q=ui.q,f=d.fala,t=f?String(FOSSA.FALAS[f.k]).slice(0,Math.ceil(f.t*FOSSA.LETRAS)):'';if(q.p.textContent!=t)q.p.textContent=t;q.p.hidden=!t;
  const a=FOSSA.agir(d),s=a.off||!a.t?'':a.t+'|'+a.s;if(s!=ult){ult=s;q.ag.hidden=!s;if(s)q.ag.innerHTML=a.t.replace(/</g,'')+'<small>'+(a.s?'segure':'toque')+'</small>'}q.ag.classList.toggle('on',!!mando.agir&&!!s);
  const m=d.i>=3&&d.i<17;q.ch.hidden=q.fa.hidden=!m;q.vi.hidden=!(d.i>0&&d.i<17);q.su.hidden=!!d.subindo||d.i>15;q.su.lastChild.style.width=Math.min(100,sub/ALAV*100)+'%';
  const id=d.mesa?d.mesa.id:'';if(id!=mesa){mesa=id;q.m.hidden=!id||id=='nada'||!FOSSA.B;if(!q.m.hidden){const c=FOSSA.B.objeto(id);q.m.width=c.width;q.m.height=c.height;q.m.getContext('2d').drawImage(c,0,0)}}}
 // para testar: anda sem som nem tela, e devolve d. mao(d,mando) decide os botões a cada passo
 FOSSA.Q={get d(){return d},mando,olhar,anda(s,mao){for(let i=Math.round(s/PASSO);i-->0&&!d.fim;){if(mao)mao(d,mando);FOSSA.passo(d,PASSO,mando);reparte(1)}mando.agir=0;vis=d.vigia;olhar.pes=vis=='pes'?1:0;pis=0;esc=0;return d},olha(y=0,p=0,pes){olhar.y=olhar.tx=y*GR;olhar.p=olhar.ty=p*GR;if(pes!==undefined)olhar.pes=pes?1:0},ve(){desenha();textos()},
  // começa outra descida no lugar desta, sem montar a imagem de novo
  troca(o={}){d=FOSSA.novo(o.semente===undefined?5:+o.semente,{prova:1,...o});if(o.farol!==undefined)d.farol=+o.farol?1:0;solta();Object.assign(mando,{a:0,chama:0,farol:0,vigia:0,sobe:0,mexe:0});esc=fim=resta=pis=0;return d}};

 // ---------- Tela de entrada ----------
 let daqui=0;
 FOSSA.painel=(o={})=>{daqui=o.prova?1:0;open_('mergulho')};
 FOSSA.tela=(B,ti)=>{ti.textContent='Fossa das Marianas';B.append(el('p','','Mar fundo, escuro, lugar apertado e sensação de queda. Dá para subir a qualquer hora, pela alavanca vermelha.'),el('p','','O relógio do painel anda mais depressa que o seu: mais de três horas cabem em 16 minutos.'));
  for(const[m,t]of[['inteiro','Inteiro, 16 min'],['curto','Curto, 12 min'],['calmo','Calmo, 16 min']]){const b=el('button',m=='inteiro'?'go':'',t);b.onclick=()=>FOSSA.desce({modo:m,prova:daqui});B.append(b)}const n=el('button','','Hoje não');n.onclick=()=>close_();B.append(n)};

 const U=new URLSearchParams(location.search);
 if(U.has('fossa'))setTimeout(()=>{if(!FP.ok)return;G.prova=1;ATALHO.vai({regiao:'abismo',hora:11,clima:'limpo',barco:4});const o={prova:1,semente:U.has('semente')?+U.get('semente'):5,modo:U.get('modo')||'inteiro',parado:U.has('parado'),limpo:U.has('limpo')};if(U.get('fossa'))o.fase=U.get('fossa');for(const k of['z','farol','vigia','encontro'])if(U.has(k))o[k]=U.get(k);if(U.has('segunda'))o.segunda=1;if(!FOSSA.desce(o))console.warn('a fossa não abriu: '+G.st+' '+G.modal)},FP.ok?600:1500)})();
