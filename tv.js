// Celular como vara, lado do jogo: painel em Ajustes, aviso na tela e a inclinação aplicada na vara.
// Não sabe como a conexão funciona (isso é do remoto.js). No jogo, só usa down, up, act, G.lean, G.vx, G.vy e FP.look.
//
// O celular manda {n: número do envio, x: graus para o lado, y: graus para cima (x e y faltam no envio só de botão),
// s: segurando (0 ou 1), c: quantas vezes apertou Segurar, p: quantas vezes apertou Pegar}.
const CEL=(()=>{
 const GUARDA='mare-funda-celular';                       // só o código, fora do save do jogo
 const LADO=25,CIMA=30;                                   // graus de inclinação para chegar ao máximo
 const VARA_CIMA=.5,VARA_BAIXO=.34;                       // quanto a vara sobe e desce na tela, em radianos
 const OLHO_X=.5,OLHO_CIMA=.2,OLHO_BAIXO=.45;             // quanto o olhar acompanha
 const VEZ=1500;                                          // ms de prioridade para mouse, teclado ou toque
 const lerp=(dt,v)=>1-Math.exp(-dt*v);
 let lig=null,est={st:'desligado',codigo:''},ax=0,ay=0,x=0,y=0,w=0,fx=1,fy=1,ant=0;
 let ult=-1,novo=true,c0=0,p0=0,seg=false,local=0,preso=false,mx=-1,my=-1;

 // ---------- Quem está no comando ----------
 const usou=()=>{local=performance.now()+VEZ};
 addEventListener('pointermove',e=>{if(e.screenX==mx&&e.screenY==my)return;mx=e.screenX;my=e.screenY;usou()},true);
 addEventListener('pointerdown',()=>{preso=true;usou()},true);
 for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{preso=false},true);
 addEventListener('keydown',e=>{if(e.code=='Space')preso=true;usou()},true);addEventListener('keyup',e=>{if(e.code=='Space')preso=false},true);

 // ---------- Botões do celular ----------
 function aperta(){seg=true;if(preso)return;
  if(G.st=='menu'){$('#play').click();return}
  if(G.modal=='card'){const f=document.activeElement;(f&&f.closest('#card button')||$('#sell')).click();return}
  down()}
 function solta(){seg=false;if(!preso)up()}
 function pega(){if(G.modal&&G.modal!='card')close_();else act()}
 function dados(m){if(!(m.n>ult))return;ult=m.n;if('x'in m){ax=clamp(+m.x/LADO||0,-1,1);ay=clamp(+m.y/CIMA||0,-1,1)}
  if(novo){novo=false;c0=m.c;p0=m.p}
  if(m.c>c0){c0=m.c;if(seg)solta();aperta();if(!m.s)solta()}else if(m.s&&!seg)aperta();else if(!m.s&&seg)solta();
  if(m.p>p0){p0=m.p;pega()}}

 // ---------- Inclinação ----------
 function quadro(t){requestAnimationFrame(quadro);const dt=clamp((t-ant)/1000,0,.05);ant=t;
  const livre=performance.now()>local,on=est.st=='ligado'&&livre,briga=G.st=='fight',arr=G.st=='charge'||G.st=='fly';
  w+=((on?1:0)-w)*lerp(dt,7);x+=(ax-x)*lerp(dt,20);y+=(ay-y)*lerp(dt,20);
  // na briga a vara obedece só ao G.lean, como no mouse; no arremesso ela já sobe sozinha
  fx+=((briga?0:1)-fx)*lerp(dt,8);fy+=((briga?0:arr?.3:1)-fy)*lerp(dt,8);
  if(w<.002){G.vx=G.vy=0;return}
  G.vx=x*w*fx;G.vy=y*w*fy*(y>0?VARA_CIMA:VARA_BAIXO);
  if(!livre||G.st=='menu')return;const k=on?1:w;      // sem sinal, a vara volta ao centro aos poucos
  if(on)G.touch=true;                                  // o alvo do Pegar passa a ser o centro da tela
  if(briga)G.lean=x*k;else{LK.ty=x*k*OLHO_X;LK.tp=y*k*(y>0?OLHO_CIMA:OLHO_BAIXO)}}

 // ---------- Conexão ----------
 function mudou(e){const antes=est.st;est=e;try{sessionStorage.setItem(GUARDA,e.codigo)}catch(_){}
  if(e.st=='ligado'&&antes!='ligado'){ult=-1;novo=true;toast('Celular conectado!','hot');if(G.modal=='celular')close_()}
  if(e.st!='ligado'&&antes=='ligado'){if(seg)solta();toast('O celular perdeu o sinal. Reconectando…')}
  mostra()}
 function liga(cod){if(lig||Remoto.falta())return;lig=Remoto.tv({codigo:cod,estado:mudou,dados});requestAnimationFrame(quadro)}

 // ---------- Tela ----------
 document.head.append(el('style','',`#cel{margin:3px;padding:6px 12px;font-size:18px;line-height:1.2;max-width:230px}#cel small{display:block;font-size:18px;color:var(--mute)}#cel.mal{background:var(--sun)}
#pcel{display:grid;grid-template-columns:auto minmax(0,1fr);gap:22px;align-items:center}#pcel canvas{width:264px;height:264px;background:#fff;box-shadow:0 0 0 3px var(--k)}
#pcel .cod{font-size:84px;line-height:1;letter-spacing:.12em;color:var(--coral2)}#pcel p{font-size:22px;margin:0 0 10px}#pcel .sit{background:var(--soft);padding:10px 12px;margin:12px 0 0}#pcel .sit.mal{background:#ffe99a}
@media(max-width:640px){#pcel{grid-template-columns:1fr;justify-items:center;text-align:center}}`));
 const chip=el('div','box');chip.id='cel';chip.hidden=true;$('#side').append(chip);
 const mal=()=>est.st=='caiu'||est.st=='falhou';
 function texto(){const a=est.atraso;return{desligado:['Celular desligado',''],abrindo:['Preparando a conexão…',''],esperando:['Esperando o celular','Código '+est.codigo],ligando:['Celular encontrado','Abrindo a conexão…'],
  ligado:['Celular conectado',a==null?'Medindo o atraso…':'Atraso: '+a+' ms'],caiu:['Celular sem sinal','Reconectando… Código '+est.codigo],falhou:['Celular não conectou',(est.motivo||'')+' '+(est.dica||'')]}[est.st]}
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
  liga();const p=el('div','','<canvas aria-label="QR code do controle"></canvas><div><p>1. Aponte a câmera do celular para o QR code e abra o link.</p><p>2. Toque em Começar e permita o sensor.</p><p>Sem câmera? Abra <b>'+esc(pagina().replace(/^https?:\/\//,''))+'</b> e digite:</p><div class="cod"></div><p class="sit"></p></div>');p.id='pcel';B.append(p);
  if(location.protocol!='https:')B.append(el('div','info','<p>O sensor do celular só funciona em endereço https. Este é de teste.</p>'));mostra()}

 // Se a página da TV recarregar, volta com o mesmo código e o celular reconecta sozinho
 try{const c=sessionStorage.getItem(GUARDA);if(c)liga(c)}catch(e){}
 return{linha,painel,get estado(){return est}}})();
