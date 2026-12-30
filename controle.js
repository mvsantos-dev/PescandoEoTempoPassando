// Celular como vara, lado do celular. Lê a inclinação, cuida dos botões e manda tudo pela conexão do remoto.js.
(()=>{
const $=s=>document.querySelector(s),INTERVALO=34; // ms entre envios: no máximo 30 por segundo
let lig=null,st='',cru=null,n=0,s=0,c=0,p=0,r=0,a=0,f=0,h=0,o=0,k=0,meio=0,tv={e:'idle',r:-1},trava=null,inicio=0,ouvindo=false;
const mudo=()=>!cru&&performance.now()-inicio>3000; // o sensor não mandou nada

// ---------- Sensor ----------
// Para o lado valem dois movimentos, somados: inclinar (a borda desce) e apontar (a ponta vai para o lado), como numa vara de verdade.
// Inclinar vem da gravidade e não deriva. Apontar vem do giroscópio, que deriva devagar: por isso o centro se refaz sozinho (ver zera e segue).
const RAD=Math.PI/180,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),as=v=>Math.asin(lim(v,-1,1))/RAD,volta=a=>((a+540)%360+360)%360-180;
let zero=null,zs=0,rumo=0,tAnt=0,lado=0,alto=0,sai={x:0,y:0,w:0},L=0,Y=0,rapido=0,parado=0,zeraEm=0,preso=null,desde=null,passado=[];
// Filtro que segura o tremor com a mão parada e não atrasa quando ela se move
const suave=()=>{let v=null,d=0;return{poe(x,dt){if(v==null){v=x;return x}const q=(x-v)/dt;d+=(q-d)*(1-Math.exp(-dt*12));v+=(x-v)*(1-Math.exp(-6.28*(1.3+Math.abs(d)*.12)*dt));return v},zera(){v=0;d=0}}};
const fL=suave(),fY=suave();
function sensor(e){if(e.beta==null||e.gamma==null)return;const t=performance.now(),dt=lim((t-tAnt)/1000,.004,.1),b=e.beta*RAD,g=e.gamma*RAD,al=(e.alpha||0)*RAD,cb=Math.cos(b);tAnt=t;
 const n={x:as(cb*Math.sin(g)),y:as(Math.sin(b)),p:Math.atan2(Math.sin(b),cb*Math.cos(g))/RAD,hx:-cb*Math.sin(al),hy:cb*Math.cos(al)};
 // rumo da ponta, contínuo. Com o celular quase em pé a ponta não aponta para lado nenhum: o rumo espera
 if(cru&&Math.hypot(n.hx,n.hy)>.25&&Math.hypot(cru.hx,cru.hy)>.25)rumo+=Math.atan2(n.hx*cru.hy-n.hy*cru.hx,n.hx*cru.hx+n.hy*cru.hy)/RAD;
 n.c=Math.abs(cb);n.h=rumo;cru=n;if(!zero)zera();mede(t,dt);gesto(n.p,t,dt)}
// a posição de agora vira o centro. A TV recebe a conta zs e guarda a direção em que já estava olhando: a imagem não pula
function zera(){if(!cru)return;zero={x:cru.x,y:cru.y,h:cru.h};zs++;fL.zera();fY.zera();L=Y=0;passado=[];preso=null;zeraEm=0;parado=0}
const remando=()=>tv.r==1&&tv.e=='idle',MIRA=()=>tv.r!=1&&(tv.e=='idle'||tv.e=='charge'),ESPERA=/^(sink|haul|card|tela|menu|trip)$/,LUTA=/^(nibble|bite|fight)$/;
function mede(t,dt){
 const dx=cru.x-zero.x,dh=as(cru.c*Math.sin(lim(volta(cru.h-zero.h),-90,90)*RAD)),l0=L,y0=Y;
 L=fL.poe(dx*dh<0?dx+dh:Math.sign(dx||dh)*Math.hypot(dx,dh),dt);Y=fY.poe(cru.y-zero.y,dt);
 rapido+=((Math.abs(L-l0)+Math.abs(Y-y0))/dt-rapido)*(1-Math.exp(-dt*8));parado=rapido<9?parado+dt:0;
 if(zeraEm&&t>zeraEm){zeraEm=0;if(tv.e!='fight'||Math.abs(L)<12)return zera()}      // já entrou na briga inclinando de propósito: não mexe
 // O centro acompanha a mão quando a direção não importa. Na fisgada e na briga ele fica quieto
 const segue=(q,T)=>{const v=1-Math.exp(-dt/T);if(q!='y'){if(q!='h')zero.x+=(cru.x-zero.x)*v;zero.h+=(cru.h-zero.h)*v}if(q=='y'||!q)zero.y+=(cru.y-zero.y)*v};
 if(ESPERA.test(tv.e))segue('',3);
 else if(remando()){segue('h',9);if(Math.abs(Y)<12)segue('y',6)}
 else if(!LUTA.test(tv.e)&&parado>.3){if(Y>0)segue('y',2.5);else if(Y>-10)segue('y',7);
  if(Math.abs(L)>42&&parado>1.2)return zera()}
 passado.push([t,L,Y]);while(passado[0][0]<t-600)passado.shift()}
const antes=ms=>{const t=performance.now()-ms;let q=passado[0];for(const u of passado)if(u[0]<=t)q=u;return q?{x:q[1],y:q[2]}:{x:0,y:0}};
// O que vai para a TV: x e y do olhar em graus, w a vara subindo ou descendo
function saida(){let x=L,y=Y;
 if(preso){x=preso.x;y=preso.y}                                                       // arremessando: a mira fica onde estava antes do braço se mexer
 else if(tv.e=='charge'&&desde){x=desde.x+(L-desde.x)*.5;y=desde.y}                    // carregando pelo botão: mira fina
 if(tv.e=='fight'||remando())x=lim(x+lado*25,-45,45);
 const q=v=>Math.round(v*10)/10;return{x:q(x),y:q(y),w:q(lim(cru?cru.p-base:0,-40,60)),z:zs,g:armado?1:0}}

// ---------- Movimentos ----------
// Reconhecidos aqui, sem depender da rede: a TV recebe o arremesso com a força pronta ou a fisgada pronta.
// Arremesso: levanta a ponta e joga para a frente. A força vem da velocidade máxima. Fisgada: puxão da ponta para cima.
// base é a altura em que a pessoa costuma segurar o celular. Levantou acima dela, a vara está armada e a mira trava.
const M={sobe:12,cai:26,vCai:210,vForte:700,puxa:14,vPuxa:165,descanso:700,cedo:1.6,arma:6000}; // graus e graus por segundo; cedo: fisgar antes da hora exige puxão mais forte
let hist=[],vmax=0,livre=0,base=0,armado=0,desarma=0;
function gesto(p,t,dt){const u=hist[hist.length-1];if(u){p=u[1]+volta(p-u[1]);if(t-u[0]>250)hist=[]}
 if(!u)base=p;hist.push([t,p]);while(hist[0][0]<t-900)hist.shift();const b=hist.find(q=>q[0]>=t-60);if(b[0]==t)return;const v=(p-b[1])/(t-b[0])*1000,curto=hist.filter(q=>q[0]>t-400);
 cru.p=p;
 if(armado){if(p-base>6)desarma=t+300;if(t>armado+M.arma){base=p;armado=0;zera()}else if(t>desarma||!MIRA()){armado=0;if(!zeraEm)preso=null}}
 else{if(Math.abs(v)<40||!MIRA())base+=(p-base)*(1-Math.exp(-dt/(MIRA()?1:.5)));if(MIRA()&&t>livre&&p-base>M.sobe){armado=t;desarma=t+300;preso=antes(180)}}
 if(t<livre)return;
 if(tv.e=='nibble'||tv.e=='bite'){const d=tv.e=='bite'?1:M.cedo;if(v>M.vPuxa*d&&p-Math.min(...curto.map(q=>q[1]))>M.puxa*d){h++;fim(t)}return}
 if(!MIRA()||v>-60){vmax=0;return}
 vmax=Math.max(vmax,-v);const topo=Math.max(...hist.map(q=>q[1]));
 if(armado&&vmax>M.vCai&&topo-p>M.cai&&topo-base>M.sobe&&(-v<vmax*.6||topo-p>70)){f=Math.round(Math.min(1,.3+.7*(vmax-M.vCai)/(M.vForte-M.vCai))*100)/100;a++;zeraEm=t+650;fim(t)}}
function fim(t){vmax=0;hist=[];livre=t+M.descanso;envia(saida())}
// Precisa ser chamada direto do toque: o iPhone só mostra o pedido assim
async function permite(){
 if(!isSecureContext)return'O sensor só funciona em endereço https. Abra o link que aparece na TV.';
 if(typeof DeviceOrientationEvent=='undefined')return'Este aparelho não tem sensor de inclinação.';
 if(DeviceOrientationEvent.requestPermission){let r;try{r=await DeviceOrientationEvent.requestPermission()}catch(e){r='erro'}
  if(r!='granted')return'O sensor não foi liberado. Recarregue a página, toque em Começar e depois em Permitir. Se o iPhone não perguntar de novo, feche o Safari e abra outra vez.'}
 if(!ouvindo){ouvindo=true;addEventListener('deviceorientation',sensor)}return''}
async function acesa(){try{trava=await navigator.wakeLock.request('screen')}catch(e){trava=null}}

// ---------- Envio ----------
// A inclinação sai só aqui, no ritmo do INTERVALO. Os botões mandam apenas o estado deles, na hora.
const envia=x=>{if(lig&&st=='ligado')lig.envia({n:++n,...x,s,c,p,r,a,f,h,o,k})};
let saidas=[]; // horário dos últimos 30 envios: garante o limite mesmo se o relógio do navegador oscilar
function inclinou(i){const t=performance.now();if(tv.l&&++meio%2)return; // rede lenta: metade dos envios, para não formar fila
 if(st!='ligado'||saidas.length>29&&t-saidas[0]<1000)return;saidas.push(t);if(saidas.length>30)saidas.shift();envia(i)}
setInterval(()=>{if(st=='ligado')TATO.segue(tv,s)},16);
setInterval(()=>inclinou({...saida(),u:Math.round(ux*1000)/1000,v:Math.round(uy*1000)/1000}),INTERVALO);

// ---------- Telas ----------
// O botão grande diz o que faz agora. Na briga ele repete a ordem da TV, com a barra de tensão e o fôlego do peixe
const FAZ={idle:['Arremessar','segure e solte, ou jogue o celular como uma vara. Deslize para olhar em volta'],charge:['Solte!','quando o alvo na água estiver no lugar'],fly:['Arremessando',''],sink:['Espere…','quando a boia afundar, puxe o celular ou toque. Segurar sobe a linha'],haul:['Puxar','segure'],card:['Escolher','deslize para mudar, toque para confirmar'],tela:['Escolher','deslize para mudar, toque para confirmar'],menu:['Jogar',''],trip:['Viajando','']};
FAZ.nibble=['Espere…','está beliscando'];FAZ.bite=['Fisgar!','toque, ou puxe o celular para cima'];
let sentiu=null;
function dados(m){if(!m.e)return;const de=tv;tv=m;const i=m.i||'';if(i!==sentiu){if(sentiu!==null)TATO.toca(i.slice(-1));sentiu=i}const b=$('#segurar'),F=m.e=='fight',[t,d]=F?[m.k||'Recolha!',/Incline/.test(m.k)?'ou deslize o dedo para lá':/Solte/.test(m.k)?'tire o dedo':/Cuidado/.test(m.k)?'o peixe vai puxar':'segure o botão']:m.r==1&&m.e=='idle'?['Remar','segure. Incline ou deslize para virar']:FAZ[m.e]||FAZ.idle;
 if(m.e!=de.e||m.r!=de.r){
  if(m.e=='charge')desde={x:L,y:Y};
  if(m.e=='fly'){if(!preso)preso=desde?{x:desde.x+(L-desde.x)*.5,y:desde.y}:{x:L,y:Y};if(!zeraEm)zeraEm=performance.now()+450}
  else if(m.e=='fight')zeraEm=performance.now()+500;                             // depois do puxão da fisgada a mão para em outro lugar
  else if(de.e=='fight'||m.r!=de.r)zera();
  if(m.e!='charge')desde=null;
  if(dedo){dedo.x0=dedo.x;dedo.y0=dedo.y;lado=0}}
 if(b.dataset.t!=t+d){b.dataset.t=t+d;b.firstChild.data=t;b.lastChild.textContent=d}b.classList.toggle('alivia',F&&!!m.q||m.e=='bite');
 $('#briga').hidden=!F;if(F){$('#tens b').style.left=m.T*100+'%';$('#folego i').style.width=m.v*100+'%'}
 const P=$('#pegar'),R=$('#remar'),N=$('#menu'),aberto=m.e=='tela'||m.e=='card';P.disabled=!m.p;P.textContent=m.p||'Pegar';R.hidden=m.r<0;R.disabled=m.e!='idle';R.textContent=m.r==1?'Pescar':'Remar';N.textContent=m.e=='tela'?'Fechar':'Menu';N.disabled=m.e=='card'||!aberto&&m.e!='idle'&&m.e!='sink'}
const aviso=(t,mal)=>{const a=$('#aviso');a.hidden=!t;a.className='box'+(mal?' mal':'');a.textContent=t||''};
function mudou(e){const antes=st;st=e.st;const porque=(e.motivo?e.motivo+' '+e.dica:'');
 if(st=='ligado'){if(antes!='ligado'&&$('#jogar').hidden){zera();$('#entrar').hidden=true;$('#jogar').hidden=false;aviso('')}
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

// ---------- Botões ----------
// s diz se está segurando; c e p contam os toques, para nenhum se perder.
// O botão grande faz duas coisas, para dar para jogar sem olhar: segurar age, deslizar mira.
// Na briga e no remo, deslizar soma com a inclinação. Olhando em volta, o dedo vira a vista e não arremessa.
let dedo=null,espera=0,ux=0,uy=0;
function aperta(){if(s)return;s=1;c++;sg.classList.add('on');envia(saida())}
function solta(){clearTimeout(espera);espera=0;dedo=null;lado=0;if(!s)return;s=0;sg.classList.remove('on');envia()}
const sg=$('#segurar'),olha=()=>/^(sink|haul)$/.test(tv.e)||tv.e=='idle'&&tv.r!=1,nav=()=>tv.e=='tela'||tv.e=='card';
sg.addEventListener('pointerdown',e=>{e.preventDefault();if(dedo)return;try{sg.setPointerCapture(e.pointerId)}catch(_){}dedo={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,m:false,nav:nav()};
 if(dedo.nav)return;if(olha())espera=setTimeout(()=>{espera=0;aperta()},130);else aperta()});
sg.addEventListener('pointermove',e=>{if(!dedo||e.pointerId!=dedo.id)return;const dx=e.clientX-dedo.x,dy=e.clientY-dedo.y;dedo.x=e.clientX;dedo.y=e.clientY;const X=dedo.x-dedo.x0,Yy=dedo.y-dedo.y0,l=sg.clientWidth||320;
 if(!dedo.m){if(Math.hypot(X,Yy)<10)return;dedo.m=true;if(espera){clearTimeout(espera);espera=0}}
 if(tv.e=='fight'||remando())lado=lim((X-Math.sign(X)*Math.min(10,Math.abs(X)))/60,-1,1);
 else if(!s||tv.e=='charge'||tv.e=='sink'){const g=tv.e=='charge'?.5:1;ux+=dx/l*g;uy+=dy/l*g}});
for(const t of['pointerup','pointercancel','lostpointercapture'])sg.addEventListener(t,e=>{if(!dedo||e.pointerId!=dedo.id)return;if(dedo.nav&&!dedo.m&&t=='pointerup'){aperta()}solta()});
$('#pegar').addEventListener('pointerdown',e=>{e.preventDefault();if(e.currentTarget.disabled)return;p++;envia()});
$('#remar').addEventListener('pointerdown',e=>{e.preventDefault();if(e.currentTarget.disabled)return;r++;envia()});
$('#menu').addEventListener('pointerdown',e=>{e.preventDefault();if(e.currentTarget.disabled)return;k++;envia()});
$('#centro').addEventListener('pointerdown',e=>{e.preventDefault();zera();if(cru)base=cru.p;o++;envia(saida())});
const rotulo=()=>{const b=$('#tato');b.textContent=(TATO.vibra?'Vibrar: ':'Som: ')+(TATO.on?'sim':'não');b.setAttribute('aria-pressed',TATO.on)};
$('#tato').addEventListener('click',()=>{TATO.troca();rotulo()});rotulo();
addEventListener('pointerdown',()=>TATO.abre(),true);addEventListener('touchend',()=>TATO.abre(),true); // o iPhone às vezes suspende o som: qualquer toque acorda
$('#comecar').addEventListener('click',comecar);
$('#codigo').addEventListener('keydown',e=>{if(e.key=='Enter')comecar()});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){solta();TATO.cala()}else if(lig)acesa()});

const doLink=()=>{const h=Remoto.limpa(location.hash.slice(1)||new URLSearchParams(location.search).get('c'));if(h&&!lig){$('#codigo').value=h}};
addEventListener('hashchange',doLink);doLink();
})();
