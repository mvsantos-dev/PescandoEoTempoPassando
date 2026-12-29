// Celular como vara, lado do celular. Lê a inclinação, cuida dos botões e manda tudo pela conexão do remoto.js.
(()=>{
const $=s=>document.querySelector(s),INTERVALO=34; // ms entre envios: no máximo 30 por segundo
let lig=null,st='',cru=null,zero=null,n=0,s=0,c=0,p=0,trava=null,inicio=0,ouvindo=false;
const mudo=()=>!cru&&performance.now()-inicio>3000; // o sensor não mandou nada

// ---------- Sensor ----------
// A inclinação vem da direção da gravidade, que não deriva como a bússola: quanto a borda direita desce e quanto a ponta de cima sobe.
// Funciona igual com o celular deitado na mão ou quase em pé.
function sensor(e){if(e.beta==null||e.gamma==null)return;const r=Math.PI/180,b=e.beta*r,g=e.gamma*r,as=v=>Math.asin(Math.max(-1,Math.min(1,v)))/r;
 cru={x:as(Math.cos(b)*Math.sin(g)),y:as(Math.sin(b))};if(!zero)zero=cru}
const inclina=()=>cru?{x:Math.round((cru.x-zero.x)*10)/10,y:Math.round((cru.y-zero.y)*10)/10}:{x:0,y:0};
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
const envia=x=>{if(lig&&st=='ligado')lig.envia({n:++n,...x,s,c,p})};
let saidas=[]; // horário dos últimos 30 envios: garante o limite mesmo se o relógio do navegador oscilar
function inclinou(i){const t=performance.now();if(st!='ligado'||saidas.length>29&&t-saidas[0]<1000)return;saidas.push(t);if(saidas.length>30)saidas.shift();envia(i)}
setInterval(()=>{const i=inclina(),q=(v,m)=>Math.max(-1,Math.min(1,v/m))*36;inclinou(i);$('#nivel i').style.transform='translate('+q(i.x,25)+'px,'+-q(i.y,30)+'px)'},INTERVALO);

// ---------- Telas ----------
const aviso=(t,mal)=>{const a=$('#aviso');a.hidden=!t;a.className='box'+(mal?' mal':'');a.textContent=t||''};
function mudou(e){const antes=st;st=e.st;const porque=(e.motivo?e.motivo+' '+e.dica:'');
 if(st=='ligado'){if(antes!='ligado'&&$('#jogar').hidden){zero=cru;$('#entrar').hidden=true;$('#jogar').hidden=false;aviso('')}
  $('#st').textContent=mudo()?'Conectado, mas o sensor não respondeu.':'Conectado à TV';$('#ms').textContent=e.atraso==null?'':e.atraso+' ms'}
 else if(e.fim){solta();lig=null;$('#jogar').hidden=true;$('#entrar').hidden=false;$('#comecar').disabled=false;aviso(porque,true)}
 else if(!$('#jogar').hidden){solta();$('#st').textContent='Sem sinal. Reconectando… '+porque;$('#ms').textContent=''}
 else if(st=='falhou'||porque){$('#comecar').disabled=false;aviso(porque+' Tentando de novo…',true)}
 else aviso(st=='ligando'?'TV encontrada. Abrindo a conexão…':'Procurando a TV…');
 $('#sit').className='box'+(st=='ligado'&&!mudo()?'':' mal')}
async function comecar(){const cod=Remoto.limpa($('#codigo').value);$('#codigo').value=cod;$('#codigo').blur();
 if(cod.length<4){aviso('Digite os 4 caracteres que aparecem na TV.',true);return}
 if(Remoto.falta()){aviso('Este navegador não tem WebRTC. Atualize o celular ou use outro navegador.',true);return}
 const b=$('#comecar');b.disabled=true;const erro=await permite();if(erro){b.disabled=false;aviso(erro,true);return}
 acesa();inicio=performance.now();
 let quem='';try{quem=localStorage.getItem('mare-funda-quem')||'';if(!quem){quem=Math.random().toString(36).slice(2,12);localStorage.setItem('mare-funda-quem',quem)}}catch(e){quem=Math.random().toString(36).slice(2,12)}
 if(lig)lig.fecha();st='';lig=Remoto.celular({codigo:cod,quem,estado:mudou,dados:()=>{}})}

// ---------- Botões ----------
// s diz se está segurando; c e p contam os toques, para nenhum se perder.
function solta(){if(!s)return;s=0;$('#segurar').classList.remove('on');envia()}
const sg=$('#segurar');
sg.addEventListener('pointerdown',e=>{e.preventDefault();try{sg.setPointerCapture(e.pointerId)}catch(_){}if(s)return;s=1;c++;sg.classList.add('on');envia()});
for(const t of['pointerup','pointercancel','lostpointercapture'])sg.addEventListener(t,solta);
$('#pegar').addEventListener('pointerdown',e=>{e.preventDefault();p++;envia()});
$('#centro').addEventListener('pointerdown',e=>{e.preventDefault();zero=cru});
$('#comecar').addEventListener('click',comecar);
$('#codigo').addEventListener('keydown',e=>{if(e.key=='Enter')comecar()});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)solta();else if(lig)acesa()});

const doLink=()=>{const h=Remoto.limpa(location.hash.slice(1)||new URLSearchParams(location.search).get('c'));if(h&&!lig){$('#codigo').value=h}};
addEventListener('hashchange',doLink);doLink();
})();
