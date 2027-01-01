// Quatro experimentos (PROVAS): pescarias curtas, em duas versões, para gente jogar e comparar. Roteiro: docs/teste-experimentos.md.
// Cada um muda uma coisa só; mar, barco, equipamento, peixe e pagamento ficam iguais. Rodam como saída pronta (saidas.js), em sessão à parte: nada mexe no save.
//   boia      A, 12 min   1: um aviso escrito diz a hora         2: só boia, som e linha
//   passagem  B, 25 min   1: marca exata em cima do robalo        2: relato e sinais na água
//   distante  C, 35 min   1: uma rota só                          2: por fora ou por dentro, e dá para voltar
//   volta     D, 10 min   1: vende e pronto                       2: cada peixe pode ter um destino, valendo o mesmo; vender tudo continua a um toque
// O computador só confere que cada um abre, termina e anota (testes/provas.js). Se foi bom, só gente diz. Minutos, pesos e valores: ajuste do jogo.
const PROVAS=(()=>{
 // ---------- Contas (rodam no node) ----------
 // A: os peixes que chegam, sempre os mesmos e na mesma ordem. esp: segundos de isca na água até ele aparecer, contados desde o anterior
 const OFERTA=[['corvina',1.1,16],['corvina',1.8,26],['robalo',1.6,34],['corvina',.9,14],['robalo',2.2,40],['corvina',2.4,22],['robalo',1.2,30],['corvina',1.5,38]];
 function fila(){let i=0,t=0,vivo=null,bite=0;const conta={vieram:0,fisgou:0,passou:0,cedo:0,seco:0,reac:[]};
  // st: estado da pesca agora. tem: quantos peixes ainda há em volta da isca (puxada cedo espanta o peixe da vez).
  // Devolve o peixe que acabou de chegar, '' quando o de agora foi embora, ou null
  return{conta,get vivo(){return vivo},get acabou(){return i>=OFERTA.length&&!vivo},passo(dt,st,tem=1){const agua=st=='sink'||st=='nibble'||st=='bite';
   if(vivo){if(st=='bite'&&tem){bite+=dt;return null}if(bite){const f=/fight|haul|deck|mao/.test(st);if(f){conta.fisgou++;conta.reac.push(+bite.toFixed(2))}else conta.passou++;bite=0;vivo=null;t=0;return''}
    if(/fight|haul/.test(st)){conta.fisgou++;vivo=null;t=0;return''}
    if(agua&&!tem){conta.passou++;vivo=null;t=0;return''}return null}
   if(!agua||i>=OFERTA.length)return null;if((t+=dt)<OFERTA[i][2])return null;const[sp,kg]=OFERTA[i++];t=0;conta.vieram++;return vivo={sp,kg}}}}
 // C: de Pontal do Sul à barra do Superagui, nas metades do mapa (m do jogo). Por fora passa ao sul da Ilha do Mel e segue pelo mar; por dentro contorna pelo norte
 const CASA=[3525,-1200],FIM=[5665,910],ROTA={
  fora:[[3725,-1360],[3925,-1550],[4325,-1600],[4640,-1520],[4860,-1200],[4960,-700],[4960,-100],[5060,275],[5350,420],[5620,700],FIM],
  dentro:[[3375,-1000],[3165,-750],[3125,-200],[2965,20],[3050,215],[3320,340],[4000,345],[4600,345],[5060,360],[5350,480],[5620,700],FIM]};
 const anda=(p,l)=>{let d=0,a=p;for(const q of l){d+=Math.hypot(q[0]-a[0],q[1]-a[1]);a=q}return d};
 // o próximo ponto da rota: passou perto, ou já está mais perto do seguinte, vai para ele
 function segue(l,i,x,z){while(i<l.length-1){const a=l[i],b=l[i+1],d=Math.hypot(x-a[0],z-a[1]),e=Math.hypot(b[0]-a[0],b[1]-a[1]),f=Math.hypot(b[0]-x,b[1]-z);if(d<45||f<e&&d<e*.6&&f<d+e*.4&&d+f<e*1.25)i++;else break}return i}
 // D: o porão da volta. O valor é o mesmo em qualquer destino
 const CARGA=[['robalo',2.1,80],['corvina',1.4,50],['corvina',1.9,60],['robalo',1.2,50]],DESTINO=[['venda','Vender','O balcão pesou e pagou.'],['mesa','Pôr na mesa','Virou almoço no trapiche, e a cozinha pagou o que o balcão pagaria.'],['pesquisa','Dar à pesquisa','A pesquisadora mediu, anotou o lugar e a hora, e pagou o mesmo.'],['mural','Contar no mural','Foi para o mural do trapiche, com peso, lugar e maré. O peixe saiu pelo mesmo preço.']];
 const total=CARGA.reduce((a,c)=>a+c[2],0);
 const nucleo={OFERTA,fila,ROTA,CASA,FIM,anda,segue,CARGA,DESTINO,total};
 if(typeof document=='undefined'||typeof SAIDAS=='undefined')return nucleo;

 // ---------- No jogo ----------
 let O=null,alvo=null,rot=null,txt='';
 const css=document.createElement('style');css.textContent='#rumo14,#fala14{position:fixed;z-index:6;pointer-events:none;color:#fff;font-size:21px;text-shadow:2px 2px 0 var(--k),-1px 1px 0 var(--k),1px -1px 0 var(--k)}#rumo14{transform:translate(-50%,-100%)}#fala14{left:50%;top:31%;transform:translateX(-50%);background:#ffd23f;color:var(--k);text-shadow:none;padding:8px 18px;box-shadow:0 0 0 3px var(--k);font-size:27px;text-align:center}#lado14{position:fixed;right:14px;top:112px;display:grid;gap:12px;justify-items:end}#lado14 button{font-size:18px;min-height:44px}';document.head.append(css);
 const mk_=id=>{const e=el('div');e.id=id;e.hidden=true;document.body.append(e);return e},R=mk_('rumo14'),F=mk_('fala14');
 const fala=t=>{if(t==txt)return;txt=t;F.textContent=t;F.hidden=!t},longe=(x,z)=>Math.hypot(x-OFF.x,z-OFF.z);
 // a marca no mundo: um losango e a distância, como nos jogos com marcador. Fora da vista, encosta na borda do lado certo
 function desenha(proj,g,W,H,h){if(!O||!alvo||G.modal||G.st=='trip'){R.hidden=true;return}const x=alvo[0]-OFF.x,z=alvo[1]-OFF.z,d=Math.hypot(x,z),q=proj([x,(d<60?h(x,z):0)+Math.min(14,1.4+d*.035),z]),s=Math.max(3,Math.round(H/60));let X,Y;
  if(q&&q[0]>s*2&&q[0]<W-s*2){X=Math.round(q[0]);Y=Math.round(Math.max(H*.12,Math.min(H*.8,q[1])))}else{const a=Math.atan2(x,z)-FP.look.y-FP.st.yaw;X=Math.sin(a)<0?s*2:W-s*2;Y=Math.round(H*.4)}
  for(let i=-s-1;i<=s+1;i++){const w=s+2-Math.abs(i);g.fillStyle='#14212b';g.fillRect(X-w,Y+i,w*2+1,1)}for(let i=-s;i<=s;i++){const w=s-Math.abs(i);g.fillStyle='#ffd23f';g.fillRect(X-w,Y+i,w*2+1,1)}
  R.hidden=false;R.textContent=(alvo[2]?alvo[2]+', ':'')+(d<10?'aqui':Math.round(d/5)*5+' m');R.style.left=Math.max(70,Math.min(innerWidth-70,X/W*innerWidth))+'px';R.style.top=(Y-s-3)/H*innerHeight+'px'}
 const acaba=()=>{const b=document.getElementById('encerra');setTimeout(()=>{if(O&&b&&!b.hidden)b.onclick()},1600)};
 const kit={rod:1,line:1,bait:'camarao'};
 // todo mundo com o mesmo equipamento, seja qual for o save. As ajudas (anzol, fisgada segurando, vista) continuam as da pessoa
 function igual(){S.rod=kit.rod;S.line=kit.line;S.eq=[1,1,1];S.cl=undefined;S.bait=kit.bait;S.baits=S.baits||{};S.baits[kit.bait]=99;S.gear={...S.gear,sonar:0,boia:0,amuleto:0,ima:0,lider:0};S.sn=0;S.conj=[{v:kit.rod,l:kit.line,d:S.gear.aco?2:0,e:[1,1,1],z:S.anz}];S.cj=0;S.viva=null;S.viv=[];S.balde=[];S.fuga=[];S.lenda={};S.pesca=1;S.combo=0;S.mao=null;S.guara=1}
 const min=t=>{const m=Math.round(t/60);return m<2?'um minuto':m+' minutos'};

 const L=[
  {id:'boia',n:'Pesca na baía',min:12,x:'Oito peixes, um de cada vez, com a mesma vara e a mesma isca. O que muda é como você sabe a hora de puxar.',c:{env:0,boat:0,hora:8.4,lento:.03,lugar:'cobras',semente:61,mudo:1,plano:1,teto:'p',forca:{V:2.2,R:0,F:0,N:.3}},
   pronta(o){igual();o.f=fila();PESCA.prova={vivos:()=>o.f.vivo?[{...o.f.vivo,env:0,fuga:null}]:[],puxou(r){const c=o.f.conta;if(!r.ok){if(r.motivo=='nada')c.seco++;else c.cedo++}SAIDAS.anota('puxou',{r:r.ok?'pegou':r.motivo})}}},
   passo(o,dt){const c=o.f.passo(dt,G.st,PESCA.naIsca);if(c!==null){PESCA.oferece(c?[{...c,env:0,fuga:null}]:[]);if(c)SAIDAS.anota('veio',c);else SAIDAS.anota(o.f.conta.fisgou>(o.fi||0)?'fisgou':'passou',{s:o.f.conta.reac[o.f.conta.reac.length-1]});o.fi=o.f.conta.fisgou}
    if(o.v==1){const B=PESCA.B;fala(G.modal?'':G.st=='nibble'?'Beliscou. Espere.':G.st=='bite'?'Levou a isca. Puxe agora!':G.st=='fight'&&B&&B.sai>.5?'Ele corre. Deixe ir.':'')}
    if(o.f.acabou&&['idle','sink'].includes(G.st)&&!o.fim){o.fim=1;acaba()}},
   nota(o){const c=o.f.conta;o.x=c;return!c.vieram?'Nenhum peixe chegou a aparecer: a isca ficou pouco tempo na água.':(c.vieram>1?c.vieram+' peixes levaram':'Um peixe levou')+' a isca. Você fisgou '+(c.fisgou||'nenhum')+(c.passou?', e '+c.passou+(c.passou>1?' foram':' foi')+' embora.':'.')}},

  {id:'passagem',n:'O robalo da passagem',min:25,x:'Um robalo grande passa ao lado do porto, sempre com a água correndo. Reme até lá e tente encontrá-lo.',c:{env:0,boat:0,hora:9.2,lento:.012,lugar:'porto',semente:62,mudo:1,plano:2,teto:'p',forca:{V:2.6,R:0,F:0,N:.3}},
   pronta(o){igual();const k=SAIDAS.le().filter(r=>r.id=='passagem').length%2,i=k?2:0;o.canto=i;if(k)NAV.poe(48,176,1.9);LENDAS.prova('curva',{e:0,i,ok:true,b:1});o.p=LENDAS.POR.curva.casa[i];S.lenda={};o.t0=0;if(o.v==1)alvo=[o.p[0],o.p[1],'Robalo'];else{botoes(o);setTimeout(()=>O==o&&escolhe(),1500)}},
   passo(o){if(!o.la&&longe(...o.p)<18){o.la=o.t;SAIDAS.anota('chegou')}const v=(S.lenda.curva||{v:[]}).v;if(v.length!=(o.nv||0)){o.nv=v.length;SAIDAS.anota('lenda',{k:v[v.length-1].k});if(v[v.length-1].k=='pegou'||v[v.length-1].k=='mao')o.peg=1}},
   nota(o){const v=(S.lenda.curva||{v:[]}).v,n=k=>v.filter(q=>q.k==k).length;o.x={canto:o.canto,la:o.la?Math.round(o.la):null,viu:n('viu'),fugiu:n('fugiu')+n('perdeu'),peg:v.some(q=>/pegou|mao/.test(q.k))};return o.x.peg?'Você encontrou o robalo da passagem e pôs a mão nele.':o.la?'Você chegou ao canto dele em '+min(o.la)+(o.x.viu?' e o viu passar.':'. Ele não se mostrou desta vez.'):'O canto do robalo ficou para outro dia.'},
   fim(){botoes(null);LENDAS.prova(null)}},

  {id:'distante',n:'Porto distante',so:1,min:35,x:'Leve gelo e mantimentos do Pontal do Sul até o Superagui, de lancha, com vento de leste. O piloto segura o rumo se você quiser.',c:{env:0,boat:2,hora:9,lento:.03,lugar:'pontal',pos:[CASA[0],CASA[1],1.57],semente:63,mudo:1,plano:3,teto:'p',assist:1,forca:{V:10,R:0,F:0,N:.45}},
   pronta(o){igual();S.gear.sonar=1;S.sn=3;S.son.p=0;o.r=o.v==1?'dentro':'';o.i=0;o.pil=0;o.tro=0;botoes(o);if(o.v==1)setTimeout(()=>O==o&&toast('A carga vai pela rota marcada, por dentro da baía.'),1500);else setTimeout(()=>O==o&&escolhe(),1500)},
   passo(o,dt){const l=o.r=='casa'?[CASA]:ROTA[o.r];if(!l){alvo=null;return}const m=MAR.total();o.pior=Math.max(o.pior||0,m);o.i=segue(l,o.i,OFF.x,OFF.z);const p=l[o.i];alvo=[p[0],p[1],o.i==l.length-1?o.r=='casa'?'Pontal do Sul':'Superagui':''];
    if(o.i==l.length-1&&longe(...p)<60&&!o.fim){o.fim=1;o.fez=o.r;SAIDAS.anota('chegou',{r:o.r});alvo=null;pil(o,0);acaba()}},
   nota(o){o.x={r:o.r,fim:o.fez||null,trocas:o.tro,onda:+(o.pior||0).toFixed(2),piloto:o.usou?1:0};const f=o.fez;return f=='casa'?'Você voltou ao Pontal com a carga inteira. O frete espera, e paga os mesmos '+240+' na próxima.':f?'A carga chegou ao Superagui em '+min(o.t)+', por '+f+'. O frete pagou 240 moedas.':'A viagem parou no meio. A carga está inteira, e o frete espera.'},
   fim(o){botoes(null);pil(o,0)}},

  {id:'volta',n:'A volta',so:1,min:10,x:'Fim de tarde, quatro peixes no balde e o trapiche do Rocio logo ali. Reme até lá.',c:{env:0,boat:0,hora:16.9,lento:.05,lugar:'porto',semente:64,mudo:1,plano:1,teto:'p',forca:{V:2,R:0,F:0,N:.35}},
   pronta(o){igual();const h=CLIMA.agora;S.balde=CARGA.map(([id,kg,p])=>({id,q:.5,sh:false,kg,p,cb:1,h}));NAV.poe(120,140,-1.75);o.l=CARGA.map(()=>'');alvo=[-26,84,'Trapiche']},
   passo(o){if(!o.la&&longe(-26,84)<17){o.la=o.t;SAIDAS.anota('chegou');alvo=null;if(NAV.remo)NAV.modo(false);setTimeout(()=>{if(O==o&&!G.modal&&G.st=='idle'){o.ab=performance.now();G.modal='prova';$('#veil').hidden=false;$('#sheet').hidden=false;$('#card').hidden=true;render()}else o.la=0},500)}},
   nota(o){const n={};for(const k of o.l)if(k)n[k]=(n[k]||0)+1;o.x={la:o.la?Math.round(o.la):null,tela:o.dt||null,d:n};return!o.la?'Os peixes ficaram no balde. Amanhã tem trapiche de novo.':o.l.some(k=>k&&k!='venda')?'O balde rendeu '+total+' moedas, e nem tudo foi para o balcão.':o.l[0]?'O balde rendeu '+total+' moedas.':''}}];

 // ---------- C: rota e piloto ----------
 let bR=null,bP=null;const lado=el('div');lado.id='lado14';document.getElementById('side').after(lado);
 function botoes(o){for(const b of[bR,bP])b&&b.remove();bR=bP=null;if(!o)return;const s=lado,b=(t,f)=>{const e=el('button','',t);e.onclick=()=>{e.blur();SND.click();f()};s.append(e);return e};if(o.s.id=='passagem'){bR=b('O que contam',()=>escolhe());return}bP=b('Piloto: não',()=>pil(o,o.pil?0:1));if(o.v==2)bR=b('Rota',()=>escolhe())}
 // o piloto segue a marca até alguém mexer no leme (leme.js, L.auto)
 function pil(o,x){if(!o||o.pil==x)return;o.pil=x;if(bP)bP.textContent='Piloto: '+(x?'sim':'não');if(!x){LEME.L.auto=null;return}o.usou=1;if(!NAV.remo)NAV.modo(true);LEME.L.auto=()=>{if(!alvo)return{g:0,l:0,s:0};const e=Math.atan2(alvo[0]-OFF.x,alvo[1]-OFF.z)-NAV.h,a=Math.atan2(Math.sin(e),Math.cos(e));return{g:Math.abs(a)>1.2?.6:1,l:clamp(a*1.5,-1,1),s:0}}}
 function escolhe(){if(!O||G.modal||G.st=='trip')return;G.modal='prova';$('#veil').hidden=false;$('#sheet').hidden=false;$('#card').hidden=true;render()}
 function rota(o,r){const l=r=='casa'?[CASA]:ROTA[r];if(o.r)o.tro++;SAIDAS.anota('rota',{r});o.r=r;
  // entra na rota pelo trecho mais perto de onde o barco está
  let i=0,m=1e9;l.forEach((p,k)=>{const d=longe(...p);if(d<m){m=d;i=k}});o.i=o.tro?i:0;SND.click();close_()}
 function tela(B,ti){const o=O;if(!o){ti.textContent='Experimento';return}
  if(o.s.id=='passagem'){const l=LENDAS.POR.curva;ti.textContent='O que contam do robalo';B.append(el('p','',l.relato),el('p','','<b>O que se sabe:</b> '+LENDAS.pista(S,'curva')));const b=el('button','go','Ir procurar');b.onclick=()=>{SND.click();close_()};B.append(b);return}
  if(o.s.id=='distante'){ti.textContent=o.r?'Mudar de rota':'Por onde ir?';const aqui=[OFF.x,OFF.z],v=B3&&LEME.B4[2].v,tempo=l=>Math.round((o.r?Math.hypot(FIM[0]-OFF.x,FIM[1]-OFF.z)*1.15:anda(aqui,l))/v/60);
   const li=(r,n,x)=>row(show(icon(r=='fora'?'onda':r=='casa'?'boia':'mapa'),4),'<b>'+n+'</b><p>'+x+'</p>',o.r==r?'Em uso':'Ir',()=>rota(o,r),o.r==r,o.r==r);
   li('fora','Por fora','Pelo sul da Ilha do Mel e depois mar aberto. '+(o.r?'':'Uns '+tempo(ROTA.fora)+' minutos. ')+'O vento de leste levanta onda de frente e de lado. Passa pelas Encantadas e pelo Farol das Conchas.');
   li('dentro','Por dentro','Pelo norte da Ilha do Mel, dentro da baía. '+(o.r?'':'Uns '+tempo(ROTA.dentro)+' minutos. ')+'A ilha segura a onda. Passa pela Fortaleza e pela Ilha das Peças.');
   if(o.r)li('casa','Voltar ao Pontal do Sul','A carga e o frete esperam. Voltar não custa nada.');B.append(el('p','','O frete é de 240 moedas por qualquer caminho, e dá para mudar no meio.'));return}
  // a chegada no trapiche
  ti.textContent='Trapiche do Rocio';const fim=()=>{o.dt=+((performance.now()-o.ab)/1000).toFixed(1);SAIDAS.anota('destino',{l:o.l.join(' '),s:o.dt});S.balde=[];SND.coin();close_();acaba()};
  B.append(el('p','',o.v==1?'O balcão está aberto. Quatro peixes, '+total+' moedas.':'O balcão está aberto, e tem gente no trapiche. Qualquer destino paga o mesmo: '+total+' moedas pelos quatro.'));
  const b=el('button','go','Vender tudo, '+total);b.onclick=()=>{o.l=o.l.map(k=>k||'venda');fim()};
  B.append(b);if(o.v==1){CARGA.forEach(([id,kg,p])=>row(show(sprite(SP[id],26)[0].cv,1.8),'<b>'+SP[id].n+', '+kgT(kg)+'</b><p>'+p+' moedas</p>'));return}
  CARGA.forEach(([id,kg,p],i)=>{const k=o.l[i],D=DESTINO.find(d=>d[0]==k),w=el('div');w.className='row';w.style.cssText='display:flex;flex-wrap:wrap';w.append(show(sprite(SP[id],26)[0].cv,1.8));w.append(el('div','','<b>'+SP[id].n+', '+kgT(kg)+'</b><p>'+(D?D[2]:p+' moedas em qualquer destino')+'</p>'));
   if(!k){const c=el('div');c.style.cssText='display:flex;flex-wrap:wrap;gap:6px';for(const d of DESTINO){const e=el('button','',d[1]);e.onclick=()=>{o.l[i]=d[0];SND.click();if(o.l.every(x=>x))setTimeout(()=>G.modal=='prova'&&fim(),2200);render()};c.append(e)}w.append(c)}B.append(w)})}
 function entra(o){O=o;alvo=null;fala('')}
 function sai(){const o=O;O=null;alvo=null;R.hidden=true;fala('');PESCA.prova=null;if(o&&o.s.fim)o.s.fim(o);LEME.L.auto=null}
 for(const s of L)SAIDAS.junta({...s,prova:1,c:{...s.c}});
 for(const[k,f]of[['O',()=>O],['alvo',()=>alvo]])Object.defineProperty(nucleo,k,{get:f});return Object.assign(nucleo,{L,entra,sai,desenha,tela,escolhe,rota,pil})})();
if(typeof module!='undefined')module.exports=PROVAS;
