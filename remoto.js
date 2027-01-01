// Conexão entre a TV (jogo) e o celular (/controle).
// Este é o único arquivo que conhece o PeerJS. Para trocar de tecnologia, mantenha as três funções
// do final (falta, tv e celular) com os mesmos parâmetros: o jogo e o controle não precisam mudar.
//
// Caminho dos dados, do melhor para o pior: rede local, internet direta (STUN) e intermediário (TURN).
// O próprio WebRTC testa todos ao mesmo tempo e fica com o melhor que abrir, nesta ordem; se surgir um melhor, troca.
// O passe do intermediário vem de /api/turn, que guarda a chave na Vercel. Sem ele, os dois primeiros continuam valendo.
// Para testar só o intermediário, abra o jogo com ?rede=turn.
//
// Os dois lados recebem o andamento em estado({st, codigo, atraso, rota, motivo, dica}). st pode ser:
//   'abrindo'    falando com o servidor que apresenta os aparelhos
//   'esperando'  (só na TV) pronta, esperando um celular
//   'ligando'    um achou o outro, abrindo a conexão direta
//   'ligado'     funcionando; atraso é a metade do tempo de ida e volta, em ms, e rota é
//                'rede local', 'internet direta' ou 'intermediário' (null até descobrir)
//   'caiu'       perdeu o sinal e está reconectando sozinho
//   'falhou'     não deu; motivo e dica explicam. Se fim for true, parou de tentar
const Remoto=(()=>{
 const PREFIXO='mare-funda-tv-',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem I, O, 0 e 1, que confundem
 const LIB='lib/peerjs.min.js';
 const T={ping:1000,mudoTV:1200,mudoCel:3000,servidor:12000,direta:18000,rota:2500};
 const DICA='Tente de novo e desligue a VPN, se tiver. Pode ser Wi-Fi, 4G ou 5G; no mesmo Wi-Fi só fica mais rápido.';
 // STUN só conta a cada aparelho qual é o endereço dele na internet
 const STUN={urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']},SO_TURN=/[?&]rede=turn\b/.test(location.search);
 let passe=[],vence=0,pedindo=null;
 const pede=()=>{if(Date.now()<vence)return Promise.resolve();return pedindo||(pedindo=Promise.race([fetch('api/turn').then(r=>r.ok?r.json():null),new Promise(ok=>setTimeout(ok,4000))]).then(j=>{if(j&&j.iceServers){passe=j.iceServers;vence=Date.now()+(j.horas||.2)*18e5}}).catch(()=>{}).then(()=>{pedindo=null}))};
 const rede=()=>({iceServers:[STUN,...passe],...(SO_TURN&&passe.length?{iceTransportPolicy:'relay'}:{})});
 const sorteia=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>LETRAS[b%LETRAS.length]).join('');
 const limpa=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);
 const espera=n=>Math.min(6000,700*Math.pow(1.7,n));
 const manda=(c,m)=>{if(!c||!c.open)return false;const d=c.dataChannel;if(d&&d.bufferedAmount>4096)return false;try{c.send(m);return true}catch(e){return false}};

 let lib=null;
 const carrega=()=>window.Peer?Promise.resolve():lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>{lib=null;s.remove();no(new Error('arquivo do PeerJS não carregou'))};document.head.append(s)}));

 // Por que a conexão falhou, em português
 function explica(e){const t=(e&&e.type)||'',d=(e&&e.message)||String(e||'');
  if(t=='sem-tv')return{motivo:'Nenhuma TV aberta com este código.',dica:'Confira o código na tela da TV e se o jogo continua aberto.'};
  if(t=='ocupada')return{motivo:'Outro celular já está conectado nesta TV.',dica:'Feche a página do controle no outro celular e tente de novo.'};
  if(t=='trocada')return{motivo:'O controle foi aberto em outra aba.',dica:'Use a outra aba ou toque em Começar para voltar a usar esta.'};
  if(t=='direta')return{motivo:'Os aparelhos se acharam, mas nenhum caminho entre eles abriu ('+d+').',dica:DICA};
  if(t=='browser-incompatible')return{motivo:'Este navegador não tem WebRTC.',dica:'Atualize o navegador ou use outro aparelho.'};
  return{motivo:'Não consegui falar com o servidor do PeerJS ('+(t||d)+').',dica:'Confira a internet. O servidor é público e às vezes sai do ar.'}}
 const erro=(type,message)=>({type,message:message||''});
 const ice=c=>{const p=c&&c.peerConnection;return p?'rede: '+({new:'não começou',checking:'procurando caminho',disconnected:'perdeu o caminho',failed:'nenhum caminho funcionou'}[p.iceConnectionState]||p.iceConnectionState):'sem resposta'};

 // Por onde os dados estão passando
 const particular=a=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|127\.|f[cd]|fe80|::1$)|\.local$/i.test(a);
 async function rota(c){try{const m=new Map,L=[];(await c.peerConnection.getStats()).forEach(s=>{m.set(s.id,s);L.push(s)});
  const t=L.find(s=>s.type=='transport'&&s.selectedCandidatePairId),p=t?m.get(t.selectedCandidatePairId):L.find(s=>s.type=='candidate-pair'&&(s.selected||s.nominated&&s.state=='succeeded'));if(!p)return null;
  const a=m.get(p.localCandidateId)||{},b=m.get(p.remoteCandidateId)||{},ip=x=>x.address||x.ip||'',A=ip(a),B=ip(b);
  if(a.candidateType=='relay'||b.candidateType=='relay')return'intermediário';
  if(particular(B))return'rede local';
  // endereços públicos (IPv6) ou escondidos pelo navegador: é a mesma rede se os dois saem pelo mesmo lugar
  const bloco=x=>x.split(':').slice(0,4).join(':');if(A.includes(':')&&B.includes(':'))return bloco(A)==bloco(B)?'rede local':'internet direta';
  if(a.candidateType=='host'&&b.candidateType=='host')return'rede local';
  const fora=k=>L.filter(s=>s.type==k&&s.candidateType=='srflx').map(ip).filter(Boolean),F=fora('local-candidate');if(fora('remote-candidate').some(x=>F.includes(x)))return'rede local';
  return a.candidateType=='prflx'||b.candidateType=='prflx'?'talvez':'internet direta'}catch(e){return null}}

 // Conexão aberta: mede o atraso e percebe quando o outro lado fica mudo
 function elo(c,mudoMs,mudou,dados){let visto=performance.now(),am=[],mudo=false,ping=0,olhei=0,talvez=0; // talvez: logo ao abrir, o navegador ainda não sabe que o outro lado é da mesma rede
  
  const E={atraso:null,rota:null,get mudo(){return mudo},get silencio(){return performance.now()-visto},
   recebe(m){visto=performance.now();if(mudo){mudo=false;mudou()}
    if(!m||typeof m!='object')return;if('_p'in m)manda(c,{_r:m._p});else if('_r'in m){am.push((visto-m._r)/2);if(am.length>5)am.shift();E.atraso=Math.round([...am].sort((a,b)=>a-b)[am.length>>1]);mudou()}else dados(m)},
   fim(){clearInterval(rel)}};
  const rel=setInterval(()=>{const t=performance.now();if(t-ping>=T.ping){ping=t;manda(c,{_p:t})}if(t-olhei>(E.rota?T.rota:400)){olhei=t;rota(c).then(r=>{if(r=='talvez'){if(++talvez<6)return;r='internet direta'}else talvez=0;if(r&&r!=E.rota){E.rota=r;mudou()}})}if(!mudo&&t-visto>mudoMs){mudo=true;mudou()}},200);return E}

 // ---------- Lado da TV ----------
 function tv({codigo,estado,dados}){
  let peer=null,con=null,e=null,dono=null,fim=false,falhas=0,relogio=0,ultimo=null,vez=0,teimosia=limpa(codigo).length==4?4:0;codigo=limpa(codigo);if(codigo.length<4)codigo=sorteia(4);
  const diz=(st,x)=>{if(!fim)estado({st,codigo,vez,atraso:e?e.atraso:null,rota:e?e.rota:null,...ultimo,...x})};
  const situa=()=>{if(con)e.mudo?diz('caiu'):(ultimo=null,diz('ligado'));else if(dono)diz('caiu');else diz('esperando')};
  const larga=()=>{if(e)e.fim();e=null;const c=con;con=null;if(c)try{c.close()}catch(_){}};
  // O servidor só apresenta os aparelhos. Se ele cair, a conexão com o celular continua e a TV volta a se registrar.
  function refaz(x){if(fim)return;if(x&&!con){ultimo=explica(x);diz('falhou')}if(relogio)return;
   relogio=setTimeout(()=>{relogio=0;if(fim)return;if(peer&&!peer.destroyed){if(peer.disconnected)peer.reconnect()}else abre()},espera(falhas++))}
  async function abre(){if(!con)diz('abrindo');try{await Promise.all([carrega(),pede()])}catch(x){refaz(x);return}if(fim)return;
   const p=peer=new Peer(PREFIXO+codigo,{debug:0,config:rede()});
   p.on('open',()=>{falhas=0;teimosia=12;if(!con)ultimo=null;situa()});
   p.on('disconnected',()=>refaz());
   p.on('error',x=>{if(p!==peer)return;
    // depois de recarregar a página, o servidor pode segurar o código antigo por alguns segundos
    if(x.type=='unavailable-id'){if(!con&&teimosia--<=0){codigo=sorteia(4);dono=null;falhas=0;p.destroy()}refaz();return}
    if(x.type=='peer-unavailable'||x.type=='webrtc')return;refaz(x)});
   p.on('connection',chega)}
  function chega(c){const quem=String((c.metadata||{}).quem||c.peer);let acabou=false;
   if(con&&!e.mudo&&dono!==quem){c.on('open',()=>{manda(c,{_nao:'ocupada'});setTimeout(()=>c.close(),600)});return}
   if(!con)diz('ligando');
   const falha=m=>{if(acabou)return;acabou=true;clearTimeout(lim);if(!con){ultimo=explica(erro('direta',m));diz('falhou')}try{c.close()}catch(_){}};
   const lim=setTimeout(()=>falha(ice(c)),T.direta);
   c.on('open',()=>{if(acabou)return;acabou=true;clearTimeout(lim);const velho=con;if(velho&&velho!==c)manda(velho,{_nao:'trocada'});if(e)e.fim();con=c;vez++;dono=quem;e=elo(c,T.mudoTV,situa,dados);situa();if(velho&&velho!==c)setTimeout(()=>velho.close(),400)});
   c.on('data',m=>{if(c===con)e.recebe(m)});
   c.on('error',()=>falha(ice(c)));
   c.on('close',()=>{if(c===con){larga();situa()}else falha(ice(c))})}
  // o passe do intermediário vence: renova antes, para o próximo celular que chegar
  const passes=setInterval(()=>{if(Date.now()>vence)pede().then(()=>{if(peer&&!peer.destroyed&&peer.options)peer.options.config=rede()})},60000);
  const voltou=()=>{falhas=0;clearTimeout(relogio);relogio=0;if(peer&&(peer.disconnected||peer.destroyed))refaz()};addEventListener('online',voltou);
  abre();
  return{get codigo(){return codigo},envia:m=>manda(con,m),fecha(){fim=true;clearTimeout(relogio);clearInterval(passes);removeEventListener('online',voltou);larga();if(peer)peer.destroy()}}}

 // ---------- Lado do celular ----------
 function celular({codigo,quem,estado,dados}){
  let peer=null,con=null,e=null,fim=false,ligou=false,falhas=0,relogio=0,lim=0,ultimo=null;codigo=limpa(codigo);
  const diz=(st,x)=>{if(!fim)estado({st,codigo,atraso:e?e.atraso:null,rota:e?e.rota:null,...ultimo,...x})};
  const larga=()=>{clearTimeout(lim);clearTimeout(relogio);relogio=0;if(e)e.fim();e=null;con=null;const p=peer;peer=null;if(p)try{p.destroy()}catch(_){}};
  const para=x=>{ultimo=explica(x);diz('falhou',{fim:true});fim=true;larga()};
  function falha(x){if(fim)return;larga();
   if(x&&(x.type=='ocupada'||x.type=='trocada'||x.type=='browser-incompatible'||x.type=='sem-tv'&&!ligou)){para(x);return}
   if(x)ultimo=explica(x);diz(ligou?'caiu':'falhou');if(!document.hidden)relogio=setTimeout(tenta,espera(falhas++))}
  async function tenta(){if(fim)return;larga();diz(ligou?'caiu':'abrindo');try{await Promise.all([carrega(),pede()])}catch(x){falha(x);return}if(fim||peer)return;
   const p=peer=new Peer('mare-funda-cel-'+sorteia(12),{debug:0,config:rede()}),meu=f=>(...a)=>{if(p===peer)f(...a)};
   lim=setTimeout(meu(()=>falha(erro('','sem resposta'))),T.servidor);
   p.on('error',meu(x=>{if(con&&con.open)return;falha(x.type=='peer-unavailable'?erro('sem-tv'):x.type=='webrtc'?erro('direta',x.message):x)}));
   p.on('open',meu(()=>{if(con)return;clearTimeout(lim);diz(ligou?'caiu':'ligando');
    const c=con=p.connect(PREFIXO+codigo,{serialization:'json',reliable:false,metadata:{quem}});
    lim=setTimeout(meu(()=>falha(erro('direta',ice(c)))),T.direta);
    c.on('open',meu(()=>{clearTimeout(lim);ligou=true;falhas=0;ultimo=null;e=elo(c,T.mudoCel,meu(()=>{if(e.mudo)falha();else diz('ligado')}),dados);diz('ligado')}));
    c.on('data',meu(m=>{if(m&&m._nao)falha(erro(m._nao));else if(e)e.recebe(m)}));
    c.on('error',meu(()=>{if(!e)falha(erro('direta',ice(c)))}));
    c.on('close',meu(()=>falha(e?null:erro('direta',ice(c)))))}))}
  // O iPhone congela a página com a tela apagada ou em outro app. Ao voltar, reconecta na hora.
  const volta=()=>{if(fim||document.hidden)return;if(!con||!con.open||!e||e.mudo){falhas=0;tenta()}},some=()=>larga();
  // Trocou de rede (Wi-Fi para 4G): se o silêncio passar de um instante, refaz a conexão com o mesmo código, sem esperar o limite
  const troca=()=>setTimeout(()=>{if(!fim&&!document.hidden&&(!e||e.silencio>1300)){falhas=0;tenta()}},1500),rd=navigator.connection;if(rd&&rd.addEventListener)rd.addEventListener('change',troca);
  document.addEventListener('visibilitychange',volta);addEventListener('online',volta);addEventListener('pagehide',some);addEventListener('pageshow',volta);
  tenta();
  return{envia:m=>manda(con,m),fecha(){fim=true;larga();if(rd&&rd.removeEventListener)rd.removeEventListener('change',troca);document.removeEventListener('visibilitychange',volta);removeEventListener('online',volta);removeEventListener('pagehide',some);removeEventListener('pageshow',volta)}}}

 return{limpa,falta:()=>typeof RTCPeerConnection=='undefined'||!('createDataChannel'in RTCPeerConnection.prototype)?'WebRTC':null,tv,celular}})();
