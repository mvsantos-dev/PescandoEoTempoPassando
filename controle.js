// Celular como vara, lado do celular. Lê a inclinação, cuida dos botões e manda tudo pela conexão do remoto.js.
(()=>{
const $=s=>document.querySelector(s),INTERVALO=34; // ms entre envios: no máximo 30 por segundo
let lig=null,st='',cru=null,n=0,s=0,c=0,p=0,r=0,a=0,f=0,h=0,o=0,k=0,j=0,meio=0,tv={e:'idle',r:-1},trava=null,inicio=0,ouvindo=false;
const mudo=()=>!cru&&performance.now()-inicio>3000; // o sensor não mandou nada

// ---------- Sensor ----------
// As contas do movimento ficam em gesto.js. O arremesso e a fisgada são reconhecidos aqui, sem depender da rede: a TV recebe pronto.
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mao=MAO((q,forca)=>{if(q=='a'){a++;f=forca}else{if(q=='h')h++;j=forca}envia(saida())}); // H só corrige a força da última fisgada
let lado=0;const saida=()=>mao.saida(lado),remando=()=>mao.remando();
function sensor(e){if(e.beta==null||e.gamma==null)return;cru=1;mao.orienta(e.alpha||0,e.beta,e.gamma,performance.now())}
function mexeu(e){const q=e.acceleration;if(q&&q.x!=null)mao.tranco(Math.hypot(q.x,q.y,q.z),performance.now())}
// Precisa ser chamada direto do toque: o iPhone só mostra o pedido assim
async function permite(){
 if(!isSecureContext)return'O sensor só funciona em endereço https. Abra o link que aparece na TV.';
 if(typeof DeviceOrientationEvent=='undefined')return'Este aparelho não tem sensor de inclinação.';
 if(DeviceOrientationEvent.requestPermission){let r;try{r=await DeviceOrientationEvent.requestPermission()}catch(e){r='erro'}
  if(r!='granted')return'O sensor não foi liberado. Recarregue a página, toque em Começar e depois em Permitir. Se o iPhone não perguntar de novo, feche o Safari e abra outra vez.'}
 // a mesma permissão vale para o acelerômetro. Sem ele, só deixa de valer o puxão sem girar
 try{if(typeof DeviceMotionEvent!='undefined'&&DeviceMotionEvent.requestPermission)await DeviceMotionEvent.requestPermission()}catch(e){}
 if(!ouvindo){ouvindo=true;addEventListener('deviceorientation',sensor);addEventListener('devicemotion',mexeu)}return''}
async function acesa(){try{trava=await navigator.wakeLock.request('screen')}catch(e){trava=null}}

// ---------- Envio ----------
// A inclinação sai só aqui, no ritmo do INTERVALO. Os botões mandam apenas o estado deles, na hora.
const envia=x=>{if(lig&&st=='ligado')lig.envia({n:++n,...x,s,c,p,r,a,f,h,o,k,j,d:Math.round(fr),dn})};
let saidas=[]; // horário dos últimos 30 envios: garante o limite mesmo se o relógio do navegador oscilar
function inclinou(i){const t=performance.now();if(tv.l&&++meio%2)return; // rede lenta: metade dos envios, para não formar fila
 if(st!='ligado'||saidas.length>29&&t-saidas[0]<1000)return;saidas.push(t);if(saidas.length>30)saidas.shift();envia(i)}
setInterval(()=>{if(st=='ligado')TATO.segue(tv,s)},16);
setInterval(()=>inclinou({...saida(),u:Math.round(ux*1000)/1000,v:Math.round(uy*1000)/1000}),INTERVALO);

// ---------- Telas ----------
// O botão grande diz o que faz agora. Na briga ele repete a ordem da TV, com a barra de tensão e o fôlego do peixe
const FAZ={idle:['Arremessar','puxe o celular para trás e jogue, como uma vara. Ou segure e solte. Deslize para olhar em volta'],charge:['Solte!','quando o alvo na água estiver no lugar'],fly:['Arremessando',''],sink:['Espere…','quando a boia afundar, puxe o celular ou toque. Segurar sobe a linha'],haul:['Puxar','segure'],card:['Escolher','deslize para mudar, toque para confirmar'],tela:['Escolher','deslize para mudar, toque para confirmar'],menu:['Jogar',''],trip:['Viajando','']};
FAZ.nibble=['Espere…','está beliscando'];FAZ.bite=['Fisgar!','toque, ou puxe o celular para cima'];
FAZ.deck=['No barco',''];FAZ.mao=['Escolher','incline para girar o peixe. Deslize para mudar, toque para confirmar'];
// Pesca nova (m:1): sem ordens. O botão diz o que faz e só; o resto se lê na vara, na linha, na água, no som e na mão
const PESCA=/^(sink|nibble|bite|fight)$/,NOVO=['Recolher','segure'];
let sentiu=null;
function dados(m){if(!m.e)return;const de=tv;tv=m;const i=m.i||'';if(i!==sentiu){if(sentiu!==null)TATO.toca(i.slice(-1));sentiu=i}const b=$('#segurar'),F=m.e=='fight',nova=!!m.m,pesca=nova&&PESCA.test(m.e),mar=m.e=='fossa',[t,d]=mar?[m.A?'Segure':m.B||'Olhar',m.A?'um segundo, para subir':m.B?m.D||'':'incline']:pesca?NOVO:F?[m.k||'Recolha!',/Incline/.test(m.k)?'ou deslize o dedo para lá':/Solte/.test(m.k)?'tire o dedo':/Cuidado/.test(m.k)?'o peixe vai puxar':'segure o botão']:m.r==1&&m.e=='idle'?[m.g?'Andar':'Remar','segure. Incline ou deslize para virar']:FAZ[m.e]||FAZ.idle;
 if(m.e!=de.e||m.r!=de.r||m.m!=de.m){
  mao.estado(m.e,mar?-1:m.r,nova);
  if(dedo){dedo.x0=dedo.x;dedo.y0=dedo.y;lado=0}}
 if(b.dataset.t!=t+d){b.dataset.t=t+d;b.firstChild.data=t;b.lastChild.textContent=d}b.classList.toggle('alivia',!nova&&(F&&!!m.q||m.e=='bite'));
 $('#jogar').classList.toggle('nova',pesca);$('#freio').hidden=$('#linha').hidden=!pesca;if(nova)daTV(m);
 if(pesca){const L=$('#linha');L.classList.toggle('fora',!F||m.b===0);if(F){L.dataset.z=m.z||'';L.firstChild.style.left=lim(m.T||0,0,1)*100+'%'}}
 $('#briga').hidden=!F||nova;if(F&&!nova){$('#tens b').style.left=m.T*100+'%';$('#folego i').style.width=m.v*100+'%'}
 const P=$('#pegar'),R=$('#remar'),N=$('#menu'),aberto=m.e=='tela'||m.e=='card';P.disabled=!m.p;P.textContent=m.p||'Pegar';R.hidden=m.r<0||pesca;R.disabled=m.e!='idle';R.textContent=m.r==1?'Pescar':m.g?'Navegar':'Remar';N.textContent=m.e=='tela'?'Fechar':'Menu';N.disabled=m.e=='card'||!aberto&&m.e!='idle'&&m.e!='sink';
 // >>> fossa: lá embaixo os quatro botões ficam no mesmo lugar e mudam de nome. Nada aqui precisa ser lido: um toque na mão confirma cada um
 const C=$('#centro');C.textContent=mar?'Vigia':'Olhar à frente';C.disabled=mar&&!!(m.h&4);N.classList.toggle('go',mar&&!!m.A);if(mar){b.classList.toggle('alivia',!!m.A);P.disabled=!!(m.h&1);R.hidden=false;R.disabled=!!(m.h&2);R.textContent='Farol';N.textContent='Subir';N.disabled=!m.U}
 // <<< fossa
}
const aviso=(t,mal)=>{const a=$('#aviso');a.hidden=!t;a.className='box'+(mal?' mal':'');a.textContent=t||''};
function mudou(e){const antes=st;st=e.st;const porque=(e.motivo?e.motivo+' '+e.dica:'');
 if(st=='ligado'){if(antes!='ligado'&&$('#jogar').hidden){mao.zera(1);$('#entrar').hidden=true;$('#jogar').hidden=false;aviso('')}
  $('#st').textContent=mudo()?'Conectado, mas o sensor não respondeu.':'Conectado';$('#ms').textContent=e.atraso==null||!e.rota?'':e.rota+', '+e.atraso+' ms'}
 else if(e.fim){solta();lig=null;$('#jogar').hidden=true;$('#entrar').hidden=false;$('#comecar').disabled=false;aviso(porque,true)}
 else if(!$('#jogar').hidden){solta();$('#st').textContent='Sem sinal. Reconectando… '+porque;$('#ms').textContent=''}
 else if(st=='falhou'||porque){$('#comecar').disabled=false;aviso(porque+' Tentando de novo…',true)}
 else aviso(st=='ligando'?'TV encontrada. Abrindo a conexão…':'Procurando a TV…');
 $('#sit').className='box'+(st=='ligado'&&!mudo()?'':' mal')}
async function comecar(){const cod=Remoto.limpa($('#codigo').value);$('#codigo').value=cod;$('#codigo').blur();
 if(cod.length<4){aviso('Digite os 4 caracteres que aparecem na TV.',true);return}
 if(Remoto.falta()){aviso('Este navegador não tem WebRTC. Atualize o celular ou use outro navegador.',true);return}
 TATO.abre();const b=$('#comecar');b.disabled=true;const erro=await permite();if(erro){b.disabled=false;aviso(erro,true);return}
 acesa();inicio=performance.now();
 let quem='';try{quem=localStorage.getItem('mare-funda-quem')||'';if(!quem){quem=Math.random().toString(36).slice(2,12);localStorage.setItem('mare-funda-quem',quem)}}catch(e){quem=Math.random().toString(36).slice(2,12)}
 if(lig)lig.fecha();st='';lig=Remoto.celular({codigo:cod,quem,estado:mudou,dados})}

// ---------- Freio (pesca nova) ----------
// Arrastar em qualquer ponto da faixa soma ou tira: não precisa achar a bolinha. Cada 5% é um dente no som e na mão.
// Vale o que o dedo pôs. O valor da TV só entra se ela mexeu por conta própria (dz) ou com o dedo fora, depois que ela já recebeu o nosso.
let fr=25,dn=0,dz=null,df=null,soltei=0;
const fe=$('#freio'),mostraFreio=()=>{const v=Math.round(fr);if(fe.dataset.v==v)return;fe.dataset.v=v;fe.setAttribute('aria-valuenow',v);const T=fe.querySelector('.trilho');T.firstChild.style.width=T.lastChild.style.left=v+'%'};
function poeFreio(v){const a=Math.round(fr),b=fr;fr=lim(v,0,100);const q=Math.round(fr);if(q==a)return;dn++;const fim=q==0||q==100;if(fim||Math.floor(b/5)!=Math.floor(fr/5))TATO.dente(fr/100,fim);mostraFreio()}
function daTV(m){if(m.d==null)return;const v=lim(+m.d||0,0,100),mudou=m.dz!=dz;dz=m.dz;if(!mudou&&Math.round(v)==Math.round(fr))soltei=0;
 if(mudou||!df&&performance.now()>soltei){soltei=0;fr=v}mostraFreio()}
fe.addEventListener('pointerdown',e=>{e.preventDefault();if(df)return;try{fe.setPointerCapture(e.pointerId)}catch(_){}df={id:e.pointerId,x:e.clientX,x0:e.clientX,m:false};fe.classList.add('on')});
fe.addEventListener('pointermove',e=>{if(!df||e.pointerId!=df.id)return;if(!df.m){if(Math.abs(e.clientX-df.x0)<5)return;df.m=true;df.x=e.clientX;return}  // encostar não muda nada
 const d=e.clientX-df.x;df.x=e.clientX;poeFreio(fr+d/(fe.clientWidth||320)*100)});
function largaFreio(){if(!df)return;if(df.m){soltei=performance.now()+1500;envia()}df=null;fe.classList.remove('on')}
for(const t of['pointerup','pointercancel','lostpointercapture'])fe.addEventListener(t,e=>{if(df&&e.pointerId==df.id)largaFreio()});
fe.addEventListener('touchstart',e=>e.preventDefault(),{passive:false}); // sem isto, arrastar da beirada faz o Safari voltar de página
fe.addEventListener('keydown',e=>{const q=/Right|Up/.test(e.key)?5:/Left|Down/.test(e.key)?-5:0;if(q&&/^Arrow/.test(e.key)){e.preventDefault();poeFreio(fr+q);soltei=performance.now()+1500}});
mostraFreio();

// ---------- Botões ----------
// s diz se está segurando; c e p contam os toques, para nenhum se perder.
// O botão grande faz duas coisas, para dar para jogar sem olhar: segurar age, deslizar mira.
// Na pesca nova, com a isca na água, o toque age na hora: a vista segue a boia sozinha.
// Na briga e no remo, deslizar soma com a inclinação. Olhando em volta, o dedo vira a vista e não arremessa.
let dedo=null,espera=0,ux=0,uy=0;
function aperta(){if(s)return;s=1;c++;sg.classList.add('on');envia(saida())}
function solta(){clearTimeout(espera);espera=0;dedo=null;lado=0;if(!s)return;s=0;sg.classList.remove('on');envia()}
const sg=$('#segurar'),olha=()=>/^(sink|haul)$/.test(tv.e)&&!tv.m||tv.e=='idle'&&tv.r!=1,nav=()=>/^(tela|card|mao)$/.test(tv.e);
sg.addEventListener('pointerdown',e=>{e.preventDefault();if(dedo)return;try{sg.setPointerCapture(e.pointerId)}catch(_){}dedo={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,m:false,nav:nav()};
 if(dedo.nav)return;if(olha())espera=setTimeout(()=>{espera=0;aperta()},130);else aperta()});
sg.addEventListener('pointermove',e=>{if(!dedo||e.pointerId!=dedo.id)return;const dx=e.clientX-dedo.x,dy=e.clientY-dedo.y;dedo.x=e.clientX;dedo.y=e.clientY;const X=dedo.x-dedo.x0,Yy=dedo.y-dedo.y0,l=sg.clientWidth||320;
 if(!dedo.m){if(Math.hypot(X,Yy)<10)return;dedo.m=true;if(espera){clearTimeout(espera);espera=0}}
 if(tv.e=='fight'||remando()){const q=tv.m&&!remando()?26:10;lado=lim((X-Math.sign(X)*Math.min(q,Math.abs(X)))/60,-1,1)}  // na pesca nova o polegar fica minutos no botão e escorrega: só conta deslizar de verdade
 else if(!s||tv.e=='charge'||tv.e=='sink'){const g=tv.e=='charge'?.5:1;ux+=dx/l*g;uy+=dy/l*g}});
for(const t of['pointerup','pointercancel','lostpointercapture'])sg.addEventListener(t,e=>{if(!dedo||e.pointerId!=dedo.id)return;if(dedo.nav&&!dedo.m&&t=='pointerup'){aperta()}solta()});
$('#pegar').addEventListener('pointerdown',e=>{e.preventDefault();if(e.currentTarget.disabled)return;p++;envia()});
$('#remar').addEventListener('pointerdown',e=>{e.preventDefault();if(e.currentTarget.disabled)return;r++;envia()});
$('#menu').addEventListener('pointerdown',e=>{e.preventDefault();if(e.currentTarget.disabled)return;k++;envia()});
$('#centro').addEventListener('pointerdown',e=>{e.preventDefault();if(e.currentTarget.disabled)return;if(tv.e=='fossa'){o++;envia();return}mao.zera(1);o++;envia(saida())});  // na fossa ele troca de vigia, e não pode entortar o olhar
const rotulo=()=>{const b=$('#tato');b.textContent=(TATO.vibra?'Vibrar: ':'Som: ')+(TATO.on?'sim':'não');b.setAttribute('aria-pressed',TATO.on)};
$('#tato').addEventListener('click',()=>{TATO.troca();rotulo()});rotulo();
addEventListener('pointerdown',()=>TATO.abre(),true);addEventListener('touchend',()=>TATO.abre(),true); // o iPhone às vezes suspende o som: qualquer toque acorda
$('#comecar').addEventListener('click',comecar);
$('#codigo').addEventListener('keydown',e=>{if(e.key=='Enter')comecar()});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){solta();largaFreio();TATO.cala()}else if(lig)acesa()});

const doLink=()=>{const h=Remoto.limpa(location.hash.slice(1)||new URLSearchParams(location.search).get('c'));if(h&&!lig){$('#codigo').value=h}};
addEventListener('hashchange',doLink);doLink();
})();
