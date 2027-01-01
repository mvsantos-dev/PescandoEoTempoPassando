// Saídas (SAIDAS): o resumo de quem para de pescar, o plano da saída e as saídas prontas para experimentar (sessões à parte do boletim).
// Quem decide a hora das coisas é ritmo.js. Aqui fica a tela e o que cada saída pronta prepara. Minutos: ajuste do jogo.
// Registro das saídas prontas: 'mare-funda-testes' no navegador, fora do save. Fica só ali, até a pessoa copiar ou apagar.
const SAIDAS=(()=>{
 const KT='mare-funda-testes',L=[
  {id:'cafe',n:'Café no mangue',min:12,x:'O dia nascendo na Ilha da Cotinga, no barco a remo. Nada urgente vai aparecer.',c:{env:0,boat:0,hora:6.1,lugar:'cotinga',semente:41,mudo:1,plano:1,teto:'p',forca:{V:2.4,R:0,F:.12,N:.25}}},
  {id:'pedras',n:'O peixe perto das pedras',min:30,x:'Um robalo grande escapou aqui ontem e enroscou a linha na pedra. Ele costuma ficar no mesmo canto. Barco a remo, Farol das Conchas, na Ilha do Mel.',c:{env:0,boat:0,hora:14.5,lento:.03,lugar:'farol',semente:57,mudo:1,plano:2,forca:{V:4,R:0,F:0,N:.35}},
   pronta(o){const p=canto();o.p=p;S.fuga=[{sp:'robalo',kg:5.4,e:0,s:S.spot,x:Math.round(p[0]),z:Math.round(p[1]),t:Date.now(),n:1,a:1,m:'raiz'}]},
   nota:o=>o.ev.some(e=>e[1]=='pegou'&&e[2].id=='robalo'&&e[2].kg>4.8)?'Era ele: o robalo das pedras.':o.ev.some(e=>e[1]=='perdeu'&&e[2].id=='robalo'&&e[2].kg>4.8)?'Ele pegou a isca e foi embora de novo. O canto continua sendo o dele.':'O robalo das pedras ficou para outro dia.'},
  {id:'frente',n:'A última janela antes da frente',min:60,x:'Uma frente fria chega daqui a uns 40 minutos. Peixe bom fica do lado de fora da Ilha do Mel, e o abrigo, atrás dela. Voltar cedo com menos peixe ou insistir: você escolhe.',c:{env:0,boat:2,hora:9,lento:.03,lugar:'mel',semente:73,plano:3,assist:1},
   // relógio do tempo junto com o do sol: 1 hora em 7,6 minutos. A chuva encosta perto dos 36 min e o centro da frente passa aos 48.
   // abrigo: o ponto de partida. Com o vento forte já soprando e o barco longe dali, a carga vai se perdendo: caixa que vira, gelo que derrete
   pronta(o){S.balde=[];const h=CLIMA.e.t;G.relogio=()=>h+o.t*24/330*.03;o.ab=[OFF.x,OFF.z];o.fora=0;o.pior=0;for(const t of[...TEMPORAL.lista])TEMPORAL.tira(t);TEMPORAL.nasce('frente-sul',{em:0,d:0,falta:6.3,vm:17,rm:90,id:'saida'})},
   passo(o,dt){const v=WIND.sp;o.pior=Math.max(o.pior,v);if(v>13&&Math.hypot(OFF.x-o.ab[0],OFF.z-o.ab[1])>250)o.fora+=dt;if(v>13)o.veio=1},
   nota(o){const t=BALDE.total(S),k=Math.min(.45,o.fora/480*.45),q=Math.round(t*(1-k));o.carga=[t,q];if(!t)return'Sem peixe guardado, não há carga para vender. O mar mostrou a frente chegando.';
    return'A carga vale '+fmt(t)+' moedas'+(k>.02?', mas o mar bravo estragou uma parte: chegam '+fmt(q)+'.':o.veio?' e chegou inteira: a frente passou com você abrigado.':' e está inteira.')}}];
 let O=null,ver=0;const POR=Object.fromEntries(L.map(s=>[s.id,s]));
 // o canto de pedra: água de mais de meio metro colada na margem alta ou na rocha, a uma remada do barco
 function canto(){let m=null,n=1e9;if(MARGEM.on)for(let r=20;r<170;r+=6)for(let i=0;i<36;i++){const a=i*.1745,x=OFF.x+Math.sin(a)*r,z=OFF.z+Math.cos(a)*r,d=BAIA.dist(x,z);if(d<1.5||d>16||MARGEM.fundo(x-OFF.x,z-OFF.z)<.5)continue;
   let k=8;for(let j=0;j<8;j++){const X=x+Math.sin(j*.785)*(d+4),Z=z+Math.cos(j*.785)*(d+4),t=BAIA.tipo(X,Z);if(t==BAIA.ROCHA)k=0;else if(t==BAIA.MATA&&BAIA.topo(X,Z)>6)k=Math.min(k,2)}
   const p=d+k+r*.06;if(p<n){n=p;m=[x,z]}}return m||[OFF.x+12,OFF.z+12]}

 // ---------- Registro ----------
 const le=()=>{try{const l=JSON.parse(localStorage.getItem(KT));return Array.isArray(l)?l:[]}catch(e){return[]}},grava=l=>{try{localStorage.setItem(KT,JSON.stringify(l.slice(-30)))}catch(e){}};
 const anota=(k,x)=>{if(O&&O.ev.length<600)O.ev.push([Math.round(O.t),k,...(x?[x]:[])])};
 function fecha(){if(!O||O.gravou)return;O.gravou=1;const n=k=>O.ev.filter(e=>e[1]==k).length,l=le();l.push({id:O.s.id,v:O.v,d:Date.now(),t:Math.round(O.t),arremessos:n('lance'),contatos:n('contato'),peixes:n('pegou'),perdas:n('perdeu'),dois:Math.round(RITMO.A.dois),convites:n('viu'),carga:O.carga||null,...(O.x?{x:O.x}:{}),ev:O.ev});grava(l)}

 // ---------- Ligação com o boletim ----------
 function entra(c){fecha();if(O&&O.s.prova)PROVAS.sai();O=c.saida&&POR[c.saida]?{s:POR[c.saida],c,v:c.vs||2,t:0,ev:[],pr:0,fx:0}:null;S.saida=RITMO.nova(c.env,S.spot,S.coins);RITMO.zera();RITMO.teto=c.teto||'';RITMO.fixo=c.fixo||0;RITMO.ao=O?anota:null}
 function pronta(){if(O&&!O.pr){O.pr=1;if(O.s.prova)PROVAS.entra(O);O.s.pronta&&O.s.pronta(O)}}
 function passo(dt){if(!O||!O.pr||G.modal)return;O.t+=dt;O.s.passo&&O.s.passo(O,dt);
  // versão de comparação: um convite a cada 5 minutos, haja o que houver. Na outra, o mesmo convite espera a pessoa acabar
  if(!O.c.teto&&O.t>=(O.fx+1)*300){if(O.c.fixo||RITMO.livre('m')){O.fx++;convida()}}
  const f=O.t>O.s.min*60;if(f&&!O.passou){O.passou=1;$('#encerra').textContent='Encerrar (já deu '+O.s.min+' min)'}}
 function convida(){if(CENAS.ativas.some(o=>o.e.d.tam!='p'))return;const cx=CENAS.contexto(),l=EVENTOS.LISTA.filter(e=>e.tam=='m'&&e.h&&e.onde.includes(S.env)&&e.quando(cx));if(l.length)CENAS.chama(l[(O.fx*7+O.c.semente)%l.length].id)}
 const nota=()=>{if(!O)return[];const l=[O.s.nota?O.s.nota(O):''];if(O.s.so)return l;l.push(...RITMO.resumo(S.saida,'',kgT).slice(0,2));const p=RITMO.pista(S.saida);if(p)l.push(p);return l};
 function sai(){fecha();if(O&&O.s.prova)PROVAS.sai();O=null;RITMO.teto='';RITMO.fixo=0;RITMO.ao=null;RITMO.zera()}

 // ---------- Telas ----------
 function vai(s){SND.click();BOLETIM.sai({assist:1,...s.c,saida:s.id,nome:s.n,vs:ver==1?1:2,fixo:ver==1&&!s.prova?1:0})}
 function junta(s){L.push(s);POR[s.id]=s}
 function lista(B){B.append(el('p','','<b>Saídas prontas</b><br>Uma pescaria inteira, com começo e fim. Termine quando quiser: o tempo é só uma ideia.'));const uma=s=>row(show(icon(s.id=='frente'?'onda':s.id=='cafe'?'cafe':'boia'),4),'<b>'+s.n+', '+s.min+' min</b><p>'+s.x+'</p>','Sair',()=>vai(s),false,false,true);L.filter(s=>!s.prova).forEach(uma);
  B.append(el('p','','<b>Quatro experimentos</b><br>Pescarias curtas para comparar dois jeitos de fazer a mesma coisa. O equipamento é igual para todo mundo.'));L.filter(s=>s.prova).forEach(uma);
  const l=le();row(show(icon('album'),4),'<b>Para comparar</b><p>'+['Versão 2.','Versão 1.'][ver]+' Vale para todas as saídas acima. Mar, peixe e pagamento são iguais, e uma coisa só muda. Jogue uma, depois a outra, e veja qual foi melhor.</p>','Mudar',()=>{ver=ver?0:1;SND.click();render()});
  if(l.length){row(show(icon('album'),4),'<b>Registro: '+l.length+(l.length>1?' saídas':' saída')+'</b><p>Fica só neste aparelho. Copie para mandar a alguém.</p>','Copiar',async e=>{const b=e.target;try{await navigator.clipboard.writeText(JSON.stringify(l));b.textContent='Copiado'}catch(x){b.textContent='Não deu para copiar'}})}}
 function planos(B){B.append(el('p','','<b>A saída de hoje</b><br>Se quiser, diga o que procura. Muda só de quanto em quanto tempo o mar chama.'));RITMO.INT.forEach((p,i)=>row(show(icon(['mapa','cafe','boia','onda'][i]),4),'<b>'+p.n+'</b><p>'+p.x+'</p>',S.plano==i?'Em uso':'Escolher',()=>{S.plano=i;RITMO.int=i;SND.click();save();render()},S.plano==i,S.plano==i))}
 function linha(){if(BOLETIM.P)return;row(show(icon('album'),4),'<b>Parar por hoje</b><p>Mostra como foi a pescaria. O progresso já está guardado, sempre.</p>','Ver',()=>{SND.click();save();G.modal='saida';render()})}
 function tela(B,ti){ti.textContent='A pescaria de hoje';const o=S.saida;for(const t of RITMO.resumo(o,VIDA.lugar(),kgT))B.append(el('p','',esc(t)));
  if(o&&o.v.length){const n=o.v.map(id=>EVENTOS.POR[id]?EVENTOS.POR[id].n:ENCONTROS.POR[id]?ENCONTROS.POR[id].n:GRANDES.POR[id]?GRANDES.POR[id].n:'').filter(Boolean);if(n.length)B.append(el('p','','<b>Você viu:</b> '+n.join(', ').toLowerCase()+'.'))}
  const p=RITMO.pista(o);if(p)B.append(el('p','','<b>Para a próxima:</b> '+esc(p)));
  B.append(el('p','',G.semSave?'Este navegador não deixou salvar. Antes de fechar, copie o código do progresso em Ajustes.':'Está tudo guardado. Pode fechar quando quiser: nada se perde por parar, e o mar espera do mesmo jeito.'));
  const b=(t,k,f)=>{const e=el('button',k,t);e.onclick=f;e.style.marginRight='8px';B.append(e)};b('Continuar pescando','go',()=>{SND.click();close_()});b('Voltar à tela inicial','',()=>{save();location.reload()})}
 // ?saida=cafe | pedras | frente   &versao=1 começa direto
 {const q=new URLSearchParams(location.search);if(q.get('saida')){let n=0,s;const v=()=>{if(!(s=POR[q.get('saida')]))return;if(!FP.ok||!s.c.env&&BAIA.pronto!==false&&!TERRA.on&&n++<160){setTimeout(v,250);return}if(!$('#start').hidden)$('#play').onclick();ver=q.get('versao')=='1'?1:0;vai(s)};setTimeout(v,600)}}
 return{entra,pronta,passo,nota,sai,lista,planos,linha,tela,vai,junta,anota,L,POR,le,get O(){return O}}})();
