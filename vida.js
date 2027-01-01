// Vida marinha no jogo (VIDA): fama e regiões, cota por saída, o que se vende e o que se solta, álbum e lista de lugares.
// As espécies em si estão em especies.js.
const VIDA=(()=>{
 // do mais perto ao mais longe. Lago e rio são passeio de água doce, fora das 12 regiões
 const ORDEM=[0,1,2,3,7,4,5,8,9,10,11,12,13,17,14,6,15,16];
 const pode=i=>{const e=ENVS[i];return FB().vai>=e.boat&&(e.fama?S.fama>=e.fama:S.lv>=e.lv)};
 const falta=i=>{const e=ENVS[i],o=[];if(e.fama&&S.fama<e.fama)o.push('fama '+e.fama+' (você tem '+fmt(S.fama)+')');if(!e.fama&&S.lv<e.lv)o.push('nível '+e.lv);if(FB().vai<e.boat)o.push('o barco '+BOATS[e.boat].n);return o.length?'Precisa de '+o.join(' e de ').replace('de o ','do ')+'.':''};
 const grau=()=>Math.min(6,Math.round(ORDEM.indexOf(S.env)*(S.env<4?1:.62)+(S.env<4?0:1.4)));
 // save de antes da fama: quem já podia ir a um lugar pelo nível continua podendo
 const herda=s=>Math.max(s.lv>=13?1400:s.lv>=10?230:s.lv>=7?115:s.lv>=3?42:0,Object.keys(s.album||{}).length*4);
 function conserta(s,o){
  if(typeof GRANDES!='undefined')for(const k in GRANDES.VELHO)if(s.viu[k]){const n=GRANDES.VELHO[k];if(!s.viu[n]&&typeof s.viu[k]=='object')s.viu[n]=s.viu[k];delete s.viu[k]}// acontecimento que mudou de nome
  for(const[v,g]of Object.entries(ESPECIES.GIGANTE))if(s.album[v]&&!s.visto[g])s.visto[g]={n:s.album[v].n};
  if(!isFinite(o.fama)&&(s.lines.includes(5)||s.boats.includes(4)))s.gear.fundo=1;           // quem já pescava no abismo já tinha o equipamento
  s.miss=s.miss.filter(m=>m&&(m.t!='sp'||SP[m.id]&&SP[m.id].modo=='pesca'));s.bcap=clamp(s.bcap|0,0,4);if(s.cota&&(typeof s.cota!='object'||!s.cota.l))s.cota=null}

 // ---------- Fama ----------
 const NOVA=[8,11,16,26,40];                                      // ajuste do jogo: fama por espécie nova, da comum à lendária
 function ganha(n){if(!(n>0))return 0;n=Math.round(n);const a=S.fama;S.fama+=n;const l=ORDEM.filter(i=>ENVS[i].fama>a&&ENVS[i].fama<=S.fama);if(l.length&&!(typeof G!='undefined'&&G.prova))(typeof avisa=='undefined'?toast:avisa)('Sua fama chegou longe: '+l.map(i=>ENVS[i].n).join(' e ')+(FB().vai<ENVS[l[0]].boat?', quando você tiver o barco '+BOATS[ENVS[l[0]].boat].n:'')+'.','hot');return n}
 const dia=()=>Math.floor((CLIMA.agora||0)/24);
 const cheia=sp=>!!(sp.cota&&S.cota&&S.cota.d==dia()&&S.cota.l[sp.id]);
 // o que acontece com quem subiu ao barco. solta: só mede e devolve
 function destino(sp){if(sp.modo=='solta')return{solta:1,fama:5*(sp.r+1),txt:'No jogo ela é de pegar e soltar: mede, fotografa e devolve. Rende fama, não dinheiro.'};if(cheia(sp))return{solta:1,fama:3,txt:'Espécie vulnerável: só uma por saída. Esta volta para a água.'};return{solta:0,fama:0,txt:sp.cota?'Espécie vulnerável: só uma por saída.':''}}
 const guardou=sp=>{if(!sp.cota)return;if(!S.cota||S.cota.d!=dia())S.cota={d:dia(),l:{}};S.cota.l[sp.id]=1};
 // o maior de cada lugar, até 12 lugares: sai o que pesa menos
 function melhor(A,k){const b={...(A&&A.b&&typeof A.b=='object'?A.b:{})},l=lugar();b[l]=Math.max(+b[l]||0,+(+k).toPrecision(4));const n=Object.keys(b);if(n.length>12)delete b[n.filter(x=>x!=l).sort((x,y)=>b[x]-b[y])[0]];return b}
 // anota no álbum. Devolve se é nova, se é recorde e a fama que rendeu
 function registra(sp,k,q,sh){const A=S.album[sp.id],st=stars(q),neu=!A,rec=!!A&&k>A.k,cm=sp.cm?Math.round(ESPECIES.q?ESPECIES.cm(sp,q):0):0,novo=!A||k>A.k;
  S.album[sp.id]={n:(A?A.n:0)+1,k:Math.max(k,A?A.k:0),s:Math.max(st,A?A.s:0),g:(A&&A.g)||sh||false,...(novo?{c:cm,l:lugar(),h:+S.hour.toFixed(1),d:Date.now(),...(NAMAO.jeito(k)=='a'?{e:1}:{})}:{c:A.c,l:A.l,h:A.h,d:A.d,...(A.e?{e:1}:{})}),b:melhor(A,k)};
  return{neu,rec,st,fama:ganha((neu?NOVA[sp.r]:1)+(st==3?4*(sp.r+1):0)+(rec?2:0))}}
 const lugar=()=>S.env?ENVS[S.env].n:MARGEM.on?MARGEM.nome():SPOTS[S.spot].n;
 // viu de perto ou fotografou: entra no álbum sem encostar no bicho
 function avistou(id,foto,fama=30){const v=S.visto[id],nova=!v;S.visto[id]={n:(v?v.n:0)+1,l:v&&v.l||lugar(),h:v&&v.h!=null?v.h:+S.hour.toFixed(1),d:v&&v.d||Date.now(),f:v&&v.f||foto?1:0};if(nova)ganha(fama);return nova}
 const sabe=sp=>!!(S.album[sp.id]||S.visto[sp.id]);

 // ---------- Lista de lugares ----------
 function lugares(B){const um=i=>{const e=ENVS[i],c=mk(64,40),x=c.getContext('2d');x.fillStyle='#bfe6f4';x.fillRect(0,0,64,22);x.drawImage(farScene(e,64,40),0,-18);for(let y=0;y<18;y++){x.fillStyle=mix(e.w[0],e.w[1],y/18);x.fillRect(0,22+y,64,1)}
   const l=FISH.filter(f=>f.es.includes(i)),p=l.filter(f=>f.e==i&&f.tipo=='p'&&f.r<3),f=p[(i*7+3)%p.length]||l[0],sp=sprite(f,24)[0].cv;x.drawImage(sabe(f)?sp:silhouette(sp,'#dff0ee'),32-sp.width/2|0,31-sp.height/2|0);
   const ok=pode(i),q=falta(i);row(show(c,innerWidth<560?1.6:2),'<b>'+e.n+'</b><p>'+e.txt+'</p><p>'+l.filter(sabe).length+' de '+l.length+' espécies'+(S.clean[e.id]?', limpeza '+S.clean[e.id]+'/10':'')+(q?'. '+q:'')+'</p>',i==S.env?'Você está aqui':ok?'Navegar':'Bloqueado',()=>travel(i,0),i==S.env||!ok,i==S.env,ok)};
  B.append(el('p','','Sua fama: <b>'+fmt(S.fama)+'</b>. Espécie nova, troféu, peixe devolvido e bicho grande visto de perto aumentam a fama. Fama e barco abrem os lugares, nesta ordem.'));
  REGIOES.forEach((r,n)=>{B.append(el('p','','<b>'+(n+1)+'. '+r.n+'</b>'));r.envs.forEach(um)});B.append(el('p','','<b>Água doce</b>'));[2,3].forEach(um)}

 // ---------- Créditos ----------
 // textos obrigatórios das fontes: docs/creditos.md e docs/LEIA-vida-marinha.md
 function creditos(B,ti){ti.textContent='Créditos';const t=(a,b)=>B.append(el('div','info','<b>'+a+'</b>'+b.map(x=>'<p>'+x+'</p>').join('')));
  t('Peixes e outros bichos',['Froese, R. e D. Pauly (eds.). FishBase, versão 04/2019. www.fishbase.org. Licença CC BY-NC 4.0.','Palomares, M.L.D. e D. Pauly (eds.). SeaLifeBase, versão 04/2019. www.sealifebase.org.','Salto da jubarte: Segre et al., 2020, eLife 9:e51760.','A licença do FishBase não permite uso comercial. Antes de vender o jogo ou pôr anúncio, peça autorização ou troque a fonte dos números.','Estilo de briga, raridade, cor, fome e preço são escolhas do jogo. O que aparece como estimado foi calculado por aproximação.','As regras de captura valem só para o jogo. Não são orientação para pesca de verdade.']);
  t('Mapa da baía',['Costa, ilhas, rios, porto e boias: © OpenStreetMap contributors, licença ODbL 1.0.','Mangue: Global Mangrove Watch v3, ano 2020 (Bunting e outros, 2022), licença CC BY 4.0, junto com o OpenStreetMap.','Relevo: Copernicus DEM GLO-30. <small>produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved</small>','Mapa do mundo do boletim: Natural Earth, domínio público.','Não serve para navegar: as distâncias são cinco vezes menores e as profundidades são estimadas.']);
  t('Programas usados',['PeerJS, licença MIT, liga o celular à TV. QR Code Generator for JavaScript, © 2009 Kazuhiko Arase, licença MIT. Os dois estão na pasta lib, sem mudança. QR Code é marca registrada da DENSO WAVE INCORPORATED.','Desenho, som, nomes e textos do jogo são originais.']);
  const b=el('button','','Voltar aos ajustes');b.onclick=()=>{SND.click();G.modal='ajuste';render()};B.append(b)}

 // ---------- Álbum ----------
 const m1=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:v<20?1:0}),cmT=v=>v>=100?(v/100).toLocaleString('pt-BR',{maximumFractionDigits:2})+' m':m1(v)+' cm',est=(sp,k)=>sp.est&&sp.est.includes(k)?' (estimado)':'';
 const hT=h=>String(Math.floor(h)).padStart(2,'0')+'h',dT=d=>new Date(d).toLocaleDateString('pt-BR');
 const MODO={solta:'Pegar e soltar: rende fama.',armadilha:'Só no covo.',coleta:'Catada na mão, na maré baixa.',observar:'Só para observar.'};
 function fundura(sp){if(!sp.pr)return'';const[a,b,u,w]=sp.pr,i=u??a,j=w??b;return i==null&&j==null?'':' Fundura: '+(i==null?'até '+fmt(j)+' m':j==null?'a partir de '+fmt(i)+' m':fmt(i)+' a '+fmt(j)+' m')+'.'}
 let sel=null;
 function info(sp){const a=S.album[sp.id],v=S.visto[sp.id],k=a||v,d=el('div','info'),cd={n:'Só aparece à noite.',d:'Só aparece de dia.',c:'Só aparece quando chove.'}[sp.c]||'',f=ESPECIES.faixa(sp,sp.e),mid=(f[0]+f[1])/2;
  d.innerHTML='<b>'+(k?sp.n:'Espécie desconhecida')+'</b> <span class="tag r'+sp.r+'">'+RAR[sp.r]+'</span>'+(k?(sp.ci?'<p><i>'+sp.ci+'</i></p>':'')+'<p>'+sp.f+'</p>':'')+
   (a?'<p>Pescados: '+a.n+'. Sua marca: '+(a.c?cmT(a.c)+', ':'')+(a.e?'cerca de '+kgT(Math.round(a.k/10)*10)+', estimado na água':kgT(a.k)+', na balança')+', '+a.s+(a.s>1?' estrelas':' estrela')+(a.g?'. Versão dourada encontrada!':'')+(a.l?'. '+a.l+', '+hT(a.h)+', em '+dT(a.d):'')+'.'+(a.b&&a.b[lugar()]&&a.l!=lugar()?' O maior daqui, '+esc(lugar())+': '+kgT(a.b[lugar()])+'.':'')+'</p>':v?'<p>Visto '+v.n+(v.n>1?' vezes':' vez')+(v.l?'. Primeira vez: '+v.l+', '+hT(v.h)+', em '+dT(v.d):'')+'.</p>':'')+
   (k&&sp.cm?'<p>Comum: '+cmT(sp.cm[0])+est(sp,'comum_cm')+'. Máximo: '+cmT(sp.cm[1])+est(sp,'max_cm')+', '+kgT(sp.kgs[1])+est(sp,'max_kg')+'.'+fundura(sp)+'</p>':'')+(k&&LENDAS.HIST[sp.id]?'<p>Referência histórica: '+LENDAS.HIST[sp.id]+', segundo a IGFA. Serve só de comparação: nada do jogo vale como recorde oficial.</p>':'')+
   (k&&sp.modo!='observar'&&sp.modo!='coleta'?'<p>Iscas: '+sp.b.map(k=>BAITS[k].n.toLowerCase()).join(', ')+'.</p>':'')+
   '<p>'+(sp.amb?'Onde vive: '+sp.amb+'. ':'Vive '+(mid<.35?'perto da superfície':mid<.65?'a meia profundidade':'perto do fundo')+'. ')+cd+' '+(MODO[sp.modo]||'')+(sp.cota?' Uma por saída.':'')+(sp.fundo?' Pede equipamento de mar profundo.':'')+'</p>';const ft=NAMAO.fotoDe(sp);if(ft)d.append(ft);return d}
 // as figuras entram aos poucos: fazer 40 desenhos novos de uma vez travaria a TV
 function grade(B,list,sabe,arte,nome){const g=el('div','grid'),fila=[];list.forEach(f=>{const k=sabe(f),b=el('button',f==sel?'sel':''),l=el('i');b.append(l,el('span','',k?nome(f):'???'));fila.push(()=>{const s=arte(f),c=show(k?s:silhouette(s,'#6f938d'),2);c.style.maxWidth='100%';c.style.height='auto';l.replaceWith(c)});b.onclick=()=>{sel=f;SND.click();render()};g.append(b)});B.append(g);
  const anda=()=>{const t=performance.now();while(fila.length&&performance.now()-t<10)fila.shift()();if(fila.length)requestAnimationFrame(anda)};anda()}

 // ---------- Gigantes: só se veem ----------
 // id | nome | nome científico | medida (c comprimento, l largura) | adulto em metros | maior | adulto em kg | maior. De docs/gigantes.json
 const GIG=`megaptera-novaeangliae|Baleia-jubarte|Megaptera novaeangliae|c|15~18|18.898|35000~50000|35000
balaenoptera-musculus|Baleia-azul|Balaenoptera musculus|c|33.53|33|149685|160000
balaenoptera-physalus|Baleia-fin|Balaenoptera physalus|c|22.86~25.91|27|36287~72575|75000
balaenoptera-borealis|Baleia-sei|Balaenoptera borealis|c|12.19~18.29|18|45359|30000
balaenoptera-acutorostrata|Baleia-minke|Balaenoptera acutorostrata|c|10.67|10.7|9072|14000
balaenoptera-bonaerensis|Baleia-minke-antártica|Balaenoptera bonaerensis|c||10||9000
balaenoptera-edeni|Baleia-de-Bryde|Balaenoptera edeni|c||15.5||25000
eschrichtius-robustus|Baleia-cinzenta|Eschrichtius robustus|c||15||35000
eubalaena-australis|Baleia-franca-austral|Eubalaena australis|c||17||100000
eubalaena-glacialis|Baleia-franca-do-Atlântico-Norte|Eubalaena glacialis|c||18||100000
balaena-mysticetus|Baleia-da-Groenlândia|Balaena mysticetus|c||18||100000
physeter-macrocephalus|Cachalote|Physeter macrocephalus|c|12.19~15.85|24|13608~40823|57000
orcinus-orca|Orca|Orcinus orca|c||9.8||10000
pseudorca-crassidens|Falsa-orca|Pseudorca crassidens|c||6||2000
globicephala-melas|Baleia-piloto-de-aleta-longa|Globicephala melas|c||6.7||2000
delphinapterus-leucas|Beluga|Delphinapterus leucas|c||5.5||1600
monodon-monoceros|Narval|Monodon monoceros|c||4.7||1600
tursiops-truncatus|Golfinho-nariz-de-garrafa|Tursiops truncatus|c||3.8||650
stenella-longirostris|Golfinho-rotador|Stenella longirostris|c|1.22~2.13|2.4|59~77|77
stenella-frontalis|Golfinho-pintado-do-Atlântico|Stenella frontalis|c||2.3||143
sotalia-guianensis|Boto-cinza|Sotalia guianensis|c||2.1||100
delphinus-delphis|Golfinho-comum|Delphinus delphis|c||2.6||135
phoca-vitulina|Foca-comum|Phoca vitulina|c|1.52~1.83|1.9|82~129|150
mirounga-leonina|Elefante-marinho-do-sul|Mirounga leonina|c||6.85||5000
hydrurga-leptonyx|Foca-leopardo|Hydrurga leptonyx|c||3||450
otaria-flavescens|Leão-marinho-do-sul|Otaria flavescens|c||2.6||350
zalophus-californianus|Leão-marinho-da-Califórnia|Zalophus californianus|c||2.4||390
odobenus-rosmarus|Morsa|Odobenus rosmarus|c||3.8||1883
dermochelys-coriacea|Tartaruga-de-couro|Dermochelys coriacea|c|1.52~1.83|1.83|340~454|650
chelonia-mydas|Tartaruga-verde|Chelonia mydas|c|0.91~1.22|1.22|113~181|230
caretta-caretta|Tartaruga-cabeçuda|Caretta caretta|c|0.76~1.07|1.07|91~159|159
eretmochelys-imbricata|Tartaruga-de-pente|Eretmochelys imbricata|c|0.61~1.07|0.9|45~68|120
lepidochelys-olivacea|Tartaruga-oliva|Lepidochelys olivacea|c||0.76||43.4
rhincodon-typus|Tubarão-baleia|Rhincodon typus|c|12|17||34000
carcharodon-carcharias|Tubarão-branco|Carcharodon carcharias|c||6.4||2000
mobula-birostris|Raia-manta-oceânica|Mobula birostris|l|7.9|9.1|2404|3000
mola-mola|Peixe-lua|Mola mola|c|3|3.33|2000|2300
architeuthis-dux|Lula-gigante|Architeuthis dux|c||16.76||220
mesonychoteuthis-hamiltoni|Lula-colossal|Mesonychoteuthis hamiltoni|c||4.2||495
diomedea-exulans|Albatroz-errante|Diomedea exulans|c||1.35||8.81
sula-leucogaster|Atobá-pardo|Sula leucogaster|c||0.8||1.8
spheniscus-magellanicus|Pinguim-de-magalhães|Spheniscus magellanicus|c||0.7||4.1`.split('\n').map(l=>{const[id,n,ci,md,m,mx,kg,k]=l.split('|');return{id,n,ci,md,m:m.split('~').map(Number),mx,kg:kg?kg.split('~').map(Number):[],k,a:typeof ARTE!='undefined'?ARTE[id]:null,L:30}});
 const MES=['','janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],num=v=>(+v).toLocaleString('pt-BR',{maximumFractionDigits:v<10?1:0}),onde=l=>[...new Set(l.map(e=>ENVS[e].n))].join(', ');
 const pesa=k=>k>=2000?num(k/1000)+' toneladas':num(k)+' kg';
 function gigantes(B){if(!GIG.includes(sel))sel=GIG.find(g=>S.visto[g.id])||GIG[0];const v=S.visto[sel.id],w=CENAS.VIS[sel.id],d=el('div','info');
  d.innerHTML='<b>'+(v?sel.n:'Ainda não visto')+'</b>'+(v?'<p><i>'+sel.ci+'</i></p><p>'+(typeof CURIO!='undefined'&&CURIO[sel.id]||'')+'</p><p>'+({c:'Comprimento',l:'Largura'}[sel.md]||'Tamanho')+(sel.m[0]?' de adulto: '+num(sel.m[0])+(sel.m[1]>sel.m[0]?' a '+num(sel.m[1]):''):': até '+num(sel.mx))+' m. Peso: '+(sel.kg.length?pesa(sel.kg[0])+(sel.kg[1]>sel.kg[0]?' a '+pesa(sel.kg[1]):''):'até '+pesa(sel.k))+'.</p><p>Visto '+v.n+(v.n>1?' vezes':' vez')+(v.l?'. Primeira vez: '+v.l+', '+hT(v.h)+', em '+dT(v.d):'')+'.</p>':'<p>Chegue perto e olhe por um instante. Quieto, o bicho chega mais perto.</p>')+
   (w?'<p>Onde vive: '+onde(w.jub?Object.keys(EVENTOS.JUB).map(Number):w.e)+(w.m?', de '+MES[w.m[0]]+' a '+MES[w.m[w.m.length-1]]:'')+(w.noite?', à noite':'')+'.</p>':'')+'<p>Só para observar.</p>';
  B.append(d,el('p','',GIG.filter(g=>S.visto[g.id]).length+' de '+GIG.length+' gigantes vistos.'));grade(B,GIG,g=>!!S.visto[g.id],g=>sprite(g,g.L)[0].cv,g=>g.n)}

 // ---------- Acontecimentos: um cartão-postal de cada ----------
 // b: bicho na água; as outras letras são traços do desenho (veja cartao)
 const CARTAO={'cardume-fervendo':'f','bola-de-sardinhas':'fv','aves-mergulhando':'v','peixes-voadores':'p','tubarao-rouba-peixe-fisgado':'b carcharodon-carcharias','orcas-cacando-cardume':'fb orcinus-orca','orcas-criam-ondas-contra-gelo':'gb orcinus-orca','jubarte-salta':'Sb megaptera-novaeangliae','jubarte-bate-cauda':'c','borrifo-de-cachalote':'sb physeter-macrocephalus','golfinhos-rotadores':'Sb stenella-longirostris','tartaruga-respira':'b chelonia-mydas','peixe-lua-na-superficie':'b mola-mola','manta-em-voo-e-salto':'Sb mobula-birostris','tubarao-baleia-filtrando':'b rhincodon-typus','focas-e-leoes-marinhos':'b otaria-flavescens','migracao-de-peixes':'ff','migracao-de-baleias':'ss','agua-viva-em-massa':'j','lulas-subindo-a-noite':'nb architeuthis-dux','habitat-de-sargaco-flutuante':'a','plancton-bioluminescente':'nB','mar-leitoso':'nL','floracao-nociva-de-algas':'R','tromba-d-agua':'tT','onda-excepcional-rogue':'O','redemoinho-de-mare':'D','encontro-de-correntes-e-frente':'E','ressurgencia':'Ev','eddy-oceanico':'Z','neblina-maritima':'N','raio-perto':'tr','fogo-de-santelmo':'nF','aurora':'nA','iceberg':'G','erupcao-submarina':'V','mar-de-tempestade-distante':'o','mare-vazante-forte':'w','arrebentacao-em-barra':'W','chuva-forte-e-rajada':'tC','navio-mercante-e-esteira':'M','rede-a-deriva':'k','destroco-flutuante':'x','conteiner-a-deriva':'X','naufragio-submerso':'m','boia-de-navegacao':'i','boia-de-pesquisa':'I','embarcacao-pedindo-socorro':'h'};
 const postal={};function cartao(id){if(postal[id])return postal[id];const[k,b]=(CARTAO[id]||typeof GRANDES!='undefined'&&GRANDES.POR[id]&&GRANDES.POR[id].arte||'').split(' '),t=k.replace(/b$/,b?'':'b'),c=mk(44,30),x=c.getContext('2d'),P=(h,a,b,w=1,d=1)=>{x.fillStyle=h;x.fillRect(a,b,w,d)},T=q=>t.includes(q),H=16,R=rng(id.length*77+id.charCodeAt(3)),n=T('n'),f=T('t');
  P(n?'#10203c':f?'#5a6a78':'#8fd0e6',0,0,44,H);P(n?'#1b3154':f?'#7d8b95':'#c4e8ee',0,H-5,44,5);P(n?'#0c2f4a':f?'#2f5a68':'#1f7f9f',0,H,44,14);P(n?'#123f5e':f?'#3b6b78':'#2f97b4',0,H,44,3);for(let i=0;i<16;i++)P(n?'#1d5576':'#6fc2d2',R()*42|0,H+1+(R()*12|0),2+R()*3|0);
  if(n)for(let i=0;i<14;i++)P('#dfe9ff',R()*44|0,R()*12|0);const ave=(a,b)=>{P('#ffffff',a-2,b-1,2);P('#ffffff',a+1,b-1,2);P('#ffffff',a,b)},bolha=(q,m,h)=>{for(let i=0;i<q;i++)P(h,8+R()*28|0,H+m+(R()*7|0),1+R()*2|0)};
  if(T('A'))for(let i=0;i<44;i++){const y=5+Math.sin(i*.3)*2.4|0;P('#4fe0a0',i,y,1,4);P('#8a6ae0',i,y-2,1,2)}if(T('B'))bolha(30,1,'#7ff0ff');if(T('L')){P('#bfeee4',0,H,44,14);P('#e6fff6',0,H,44,2)}if(T('R')){P('#7a2f22',0,H+2,44,12);bolha(12,3,'#a8503c')}
  if(T('E')){P('#7a6a3c',0,H+7,44,7);for(let i=0;i<44;i+=2)P('#f4f8f0',i,H+6+(R()*2|0),2)}if(T('Z'))for(let i=0;i<70;i++){const a=i*.35,r=i*.17;P('#0f4a78',22+Math.cos(a)*r*1.4|0,H+7+Math.sin(a)*r*.5|0,2)}if(T('D')){for(let i=0;i<60;i++){const a=i*.4,r=i*.16;P(i%3?'#e6f6f4':'#0f4f66',22+Math.cos(a)*r*1.5|0,H+7+Math.sin(a)*r*.55|0,2)}P('#0a3446',20,H+6,5,2)}
  if(T('O')){for(let i=0;i<44;i++){const h=Math.exp(-(((i-20)/9)**2))*15|0;P('#17637f',i,H-h,1,h+2);P('#eafaf8',i,H-h,1,h>9?3:1)}}if(T('o')||T('w')||T('W'))for(let j=0;j<4;j++)for(let i=0;i<44;i++){const y=H+1+j*3.4+Math.sin(i*.24+j*1.7)*(T('o')?1.6:.8)|0;P(T('W')?'#f4fcfa':'#8fd4dc',i,y,1,T('W')&&j?2:1)}
  if(T('G')){for(let i=0;i<20;i++){const h=5+(i*7%6)+(i<11?i*.5:(20-i)*.6)|0;P(i%5==2?'#bfe0ea':'#f4fafc',12+i,H-h,1,h);P('#6fc4d4',12+i,H,1,3)}}if(T('g')){P('#f4fafc',5,H-2,13,3);P('#8fd0e0',6,H+1,11,2);P('#6f7f88',9,H-4,4,2)}
  if(T('V')){for(let i=0;i<60;i++){const v=R();P(v<.3?'#5a5452':'#dfe6e8',22+(R()-.5)*(4+(1-v)*0+18*R()*v+3)|0,H-R()*15|0,2,2)}P('#b4c48a',10,H+1,24,4)}if(T('T'))for(let y=0;y<H;y++){const w=1+(1-y/H)**3*9|0;P('#46525c',24-w/2+Math.sin(y*.5)|0,y,w)}if(T('T'))P('#e6f0f2',20,H-2,9,3);
  if(T('r')){let a=26;for(let y=0;y<H;y+=2){P('#fff6b0',a,y,1,2);a+=R()<.5?-1:1}}if(T('C'))for(let i=0;i<50;i++)P('#cfe2ea',R()*44|0,R()*26|0,1,3);if(T('N')){for(let y=4;y<26;y+=2)P('rgba(228,236,236,.72)',0,y,44,2)}if(T('F')){for(let i=0;i<22;i++)P('#8a6a3c',12+i*.8|0,28-i|0);P('#9fb0ff',28,4,3,3);P('#ffffff',29,3,1,3)}
  if(T('s'))for(const a of k.startsWith('ss')?[12,30]:[30]){for(let i=0;i<9;i++)P('#f4fcfc',a-(i>5?2:1)+(R()*2|0),H-1-i,i>5?4:2);if(!b)P('#26343e',a-6,H-1,9,2)}
  if(T('c')){P('#1f2c36',20,H-9,4,10);for(let i=0;i<8;i++){P('#1f2c36',21-i,H-10-(i>5?i-5:0),1,3-(i>6));P('#1f2c36',22+i,H-10-(i>5?i-5:0),1,3-(i>6))}P('#eafaf8',16,H,12,2)}
  if(T('p'))for(const[a,q]of[[10,11],[21,8],[33,12]]){P('#3f7f9f',a,q,5,1);P('#dfeef2',a+1,q-2,3,1);P('#f4fcfc',a-3,H,2)}if(T('j'))for(let i=0;i<7;i++){const a=4+i*6,q=H+2+(R()*8|0);P('#f0c8dc',a,q,4,2);P('#fff0f6',a+1,q-1,2);P('#d8a0c0',a+1,q+2,1,2)}if(T('a'))for(let i=0;i<46;i++)P(R()<.5?'#c9963a':'#7a5a1c',i,H+4+Math.sin(i*.3)*1.5+R()*3|0,2,1);
  if(T('f'))for(let j=0;j<(k.startsWith('ff')?3:1);j++)for(let i=0;i<16;i++){const a=(j?6+j*13:14)+R()*15|0,q=H+1+j*3+R()*4|0;P('#eafcfa',a,q,1+R()*2|0);if(i%4==0)P('#9fb8c8',a,q-3,2)}if(T('v')){ave(12,6);ave(21,4);ave(31,7);P('#ffffff',26,8,1,4);P('#ffffff',17,9,1,4);bolha(8,0,'#eafcfa')}
  // o vulto de pé contra a névoa, e um barco pequeno com a luz acesa. O corpo não tem luz nenhuma
  if(T('K')){for(let i=0;i<46;i++){const g=Math.abs(i-27)/22,h=Math.round(20*(1-g*g*.7)+R()*2);for(let j=0;j<h;j++)P(j>h*.7?'#1d2735':g<.45&&j<h*.6?'#5f6f86':'#46546a',i,H-j)}[0,1,1,2,3,3,4,7,8,7,5,4,4,4,5,6,5,5,6,6,7,8].forEach((w,j)=>P('#0b090c',28-w-(j<6?1:0),H-20+j,w*2+1));P('#46546a',26,H-4,1,5);P('#46546a',31,H-3,1,4);P('#07090d',0,H+1,46,2);P('#b9c6d6',31,H-7);P('#4a3322',5,H-2,12,3);P('#6b4a30',4,H-3,14,1);P('#ffd27a',15,H-6,2,2);P('#0d1116',9,H-6,2,3)}
  if(T('M')){P('#22384a',6,H-5,30,5);P('#8c2f28',7,H-1,28,2);['#b5452f','#2f6f9f','#d8a23a','#4f8a5a','#c9ccc4'].forEach((h,i)=>P(h,8+i*4,H-9,4,4));P('#f2f4ee',30,H-12,5,7);P('#eafaf8',0,H+2,8)}if(T('k')){for(let i=0;i<30;i++)for(let j=0;j<8;j++)if((i+j)%3==0||(i-j+9)%3==0)P('#3f8f7c',7+i,H+3+j);for(const a of[8,18,28,35])P('#ff7a2a',a,H+2,2,2)}
  if(T('x')){P('#6b4a30',9,H+1,24,3);P('#8a6240',9,H+1,24,1);P('#6b4a30',26,H-3,2,4);P('#c99a62',14,H+5,10,2)}if(T('X')){P('#a8432f',12,H-5,20,7);for(let i=0;i<9;i++)P('#7f3022',13+i*2,H-4,1,6);P('#eafaf8',10,H+2,24)}if(T('m')){P('#7a4a30',21,H-12,2,15);P('#7a4a30',16,H-8,11,1);P('#6a4028',28,H-1,9,3);bolha(8,3,'#dff4f4')}
  if(T('i')){P('#c23a2c',18,H-3,8,5);P('#c23a2c',20,H-9,4,6);P('#ffd23f',21,H-12,2,3)}if(T('I')){P('#f2c22e',16,H-2,12,4);P('#e8e4d0',20,H-10,1,8);P('#e8e4d0',24,H-10,1,8);P('#24406a',19,H-8,7,3);P('#c3ced2',22,H-14,1,5)}if(T('h')){P('#e9e4d2',12,H-3,19,4);P('#7a2a24',13,H+1,17,2);P('#f2efe2',17,H-9,8,6);P('#7fb8cc',18,H-7,6,2);for(let i=0;i<16;i++)P(i%2?'#ff7a3a':'#ffb070',30+R()*8*i/16|0,H-4-i*.7|0,2,2)}
  if(b){const s=sprite({id:b,a:ARTE[b],L:24},24)[0].cv,S_=T('S');x.save();x.beginPath();x.rect(0,0,44,S_?H+2:30);x.clip();x.translate(22,S_?H-6:H+4);if(S_)x.rotate(-.75);const e=Math.min(1,26/s.width);x.drawImage(s,-s.width*e/2|0,-s.height*e/2|0,s.width*e|0,s.height*e|0);x.restore();if(S_)for(let i=0;i<16;i++)P('#f4fcfc',12+R()*20|0,H-R()*5|0,2)}
  x.strokeStyle='#1c2b33';x.strokeRect(.5,.5,43,29);return postal[id]=c}
 function acontecimentos(B,l=EVENTOS.LISTA,q='acontecimentos vistos.'){if(!l.includes(sel))sel=l.find(e=>S.viu[e.id])||l[0];const v=S.viu[sel.id],d=el('div','info');d.innerHTML='<b>'+(v?sel.n:'Ainda não visto')+'</b>'+(v?'<p>Visto '+v.n+(v.n>1?' vezes':' vez')+(v.l?'. Primeira vez: '+v.l+(v.d?', em '+dT(v.d):''):'')+'.</p>':'<p>O mar mostra quando quiser. Um sinal sempre vem antes.</p>')+(v&&sel.texto?'<p>'+sel.texto+'</p>':'')+(v&&sel.longo?'<p aria-hidden="true">'+[1,2,4].map(b=>'<i style="display:inline-block;width:12px;height:12px;margin-right:8px;box-shadow:0 0 0 2px var(--k);background:'+(S.gra&&S.gra.f&b?'#4fd8ff':'transparent')+'"></i>').join('')+'</p>':'')+'<p>Onde acontece: '+onde(sel.onde)+'.</p>';
  B.append(d,el('p','',l.filter(e=>S.viu[e.id]).length+' de '+l.length+' '+q));grade(B,l,e=>!!S.viu[e.id],e=>cartao(e.id),e=>e.n)}
 const DOCE=12;
 function album(B,ti){const b=ESPECIES.base;ti.textContent='Álbum: '+b.filter(sabe).length+' de '+b.length;if(!(tab.album<=DOCE+4))tab.album=0;const abas=REGIOES.map((r,i)=>[i,r.n]);abas.push([DOCE,'Água doce e extras']);abas.push([DOCE+1,'Gigantes'],[DOCE+2,'Acontecimentos'],[DOCE+4,'Grandes encontros'],[DOCE+3,'Histórias']);
  tabs(abas,tab.album,v=>{tab.album=v;sel=null});if(tab.album>DOCE){(tab.album==DOCE+1?gigantes:tab.album==DOCE+3?LENDAS.tela:tab.album==DOCE+4?B=>acontecimentos(B,GRANDES.LISTA,'grandes encontros vistos.'):acontecimentos)(B);return}
  const list=tab.album==DOCE?ESPECIES.extra.filter(f=>!f.gigante):ESPECIES.da(tab.album);if(!list.includes(sel))sel=list.find(sabe)||list[0];B.append(info(sel),el('p','',list.filter(sabe).length+' de '+list.length+' nesta parte.'));grade(B,list,sabe,f=>sprite(f,Math.min(40,24+f.L*.25))[0].cv,f=>f.n)}
 return{GIG,NOVA,CARTAO,cartao,ORDEM,pode,falta,grau,herda,conserta,ganha,destino,guardou,cheia,registra,avistou,sabe,lugar,dia,lugares,creditos,album,grade,info,cmT,hT,dT,get sel(){return sel},set sel(v){sel=v}};
})();
