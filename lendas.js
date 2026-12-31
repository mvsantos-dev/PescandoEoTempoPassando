// Peixes lendários e reencontros (LENDAS). Quatro histórias, cada uma com indivíduos de verdade: o mesmo tamanho, as mesmas marcas, um lugar de cada vez.
// Lendário é a história, não um atributo: espécie real, sem força, vida nem preço a mais. A primeira metade não usa tela e roda no node (testes/lendas.js).
//   onde(id,h,cur,hr)  {e, i lugar, ok aparece agora?} ou null (está fora). h: hora do mundo (CLIMA.agora), cur: corrente, hr: hora do dia. Uma resposta só: nunca em dois lugares
//   mora(X,Z)          peixes da história perto de onde a isca caiu (pesca.js)     fugiu, pegou, soltou   o que houve com ele
//   passo(h)           de vez em quando ele passa e se deixa ver                   fotografa(b)           tubarão-baleia visto de perto (cenas.js)
//   tela(B)            a aba Histórias do álbum
// Save: S.lenda[id]={v:[registros], q deixou de lado, foi levado, mao na mão agora, n fugas, a anzol, c já confirmado}.
// Registro: {k, i canto, l lugar, h hora, d data, g hora do mundo, m maré, r rumo, kg, b isca, p foi visto, f foto {s animal, l lado}}.
// Rotas, horários e tamanhos: ajuste do jogo. docs/peixes-lendarios.md diz o que é estudo e o que é proposta.
const LENDAS=(()=>{
 const T2=Math.PI*2,lim=(x,a,b)=>x<a?a:x>b?b:x,ac=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296};
 const MES=h=>(7+Math.floor(h/24/5))%12+1,RUMO=['norte','nordeste','leste','sudeste','sul','sudoeste','oeste','noroeste'],rumoN=a=>RUMO[Math.round(((a%T2)+T2)%T2/(T2/8))%8],volta=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
 // ---------- As quatro histórias ----------
 // casa: mora em poucos cantos ligados, em ordem (metros do jogo). bloco: horas em cada um. mare: corrente em que aparece em cada canto (0: qualquer uma, andando)
 const L=[
  {id:'curva',n:'O robalo da curva',sp:'robalo',e:0,kg:[11.4,12.9],bloco:96,fora:.3,casa:[[94,85],[86,113],[250,107]],nomes:['na parede da bacia funda, ao lado do porto','na ponta da curva, onde a bacia encontra o canal','rente à margem do porto, adiante da curva'],mare:[1,0,-1],
   relato:'Ao lado do porto o raso acaba de repente e a margem faz uma curva. Quem rema até lá conta de um robalo que passa rente à beira, sempre com a água correndo. Um disse que cabia um remo entre a cabeça e a cauda. Outro jura que era sombra de galho.',
   marca:['um corte antigo no lobo de cima da cauda','uma falha na linha escura do flanco, perto da cauda','uma cicatriz clara atrás da cabeça'],dica:['O relato só diz: na curva ao lado do porto, com a maré andando.','Ele muda de canto a cada poucos dias. Na enchente e na vazante usa lados diferentes.']},
  {id:'atuns',n:'A passagem dos atuns',sp:'thunnus-albacares',kg:[54,66],
   // mês (1 a 12) para o lugar: um cardume só, dando a volta no Atlântico. passa: em quantos dos dias
   rota:{8:5,9:5,10:5,11:5,12:9,1:9,2:9,3:9,4:8,5:8,6:8,7:8},horas:[[5.6,9],[15.5,18.4]],passa:.4,
   relato:'O mesmo cardume de atuns-amarelos aparece em portos diferentes, em meses diferentes. Num deles vai um peixe com uma etiqueta de estudo presa junto à nadadeira.',
   marca:['a etiqueta de estudo número '],dica:['Os relatos falam do começo da manhã e do fim da tarde, em água azul.','Anote mês e rumo. A volta é sempre para o mesmo lado.']},
  {id:'manchas',n:'O visitante de manchas',sp:'rhincodon-typus',ver:1,
   rotas:[{4:8,5:8,6:8,7:8,8:4,9:4,10:4,11:4,12:5,1:5,2:5,3:5},{10:11,11:11,12:11,1:11,2:17,3:17,4:17,5:17,6:17,7:11,8:11,9:11},{1:12,2:12,3:12,4:12,5:12,6:12,7:13,8:13,9:13,10:13,11:12,12:12}],
   relato:'Cada tubarão-baleia tem um desenho de manchas só dele. Quem guarda a foto do flanco pode saber, anos depois e do outro lado do mar, se é o mesmo.',
   marca:['o desenho das manchas atrás das guelras'],dica:['Fique perto e olhe para o flanco. Só dá para comparar o mesmo lado.','Se a foto nova mostra o outro lado, a dúvida fica. Uma terceira visita resolve.']},
  {id:'praia',n:'O grande peixe da praia',sp:'nematistius-pectoralis',e:12,kg:[37,43],bloco:120,fora:.35,casa:[[191,178],[193,90],[216,38]],nomes:['na ponta norte da praia escura','no meio da praia escura, diante da cachoeira','na ponta sul da praia escura'],horas:[[5.2,8.4],[16.4,19]],
   relato:'No Pacífico, gente que pesca da areia fala de um galo-de-penacho que persegue a isca até a espuma e volta na última hora. Ninguém precisou de barco grande para vê-lo.',
   marca:['dois fios do penacho partidos na ponta','uma mordida antiga na nadadeira de trás','uma falha na segunda faixa escura'],dica:['O relato fala da praia escura ao pé da cachoeira, cedo ou no fim da tarde.','Ele troca de canto na mesma praia. O arremesso vale mais que o equipamento.']}];
 const POR=Object.fromEntries(L.map(l=>[l.id,l]));L.forEach((l,i)=>l.k=i+1);
 const ESTADO=['Relato','Avistamento','Candidato a reencontro','Reencontro confirmado','Ausência prolongada'],TRI=[0,1,2,1];
 // referência do mundo real, segundo a IGFA (docs/peixes-lendarios.md). Só comparação: nada do jogo vale como recorde
 const HIST={robalo:'24,32 kg, Costa Rica, 1978',atum:'cerca de 679 kg, Nova Escócia, no Canadá, 1979','istiompax-indica':'cerca de 708 kg, Peru, 1953'};
 let sem=1;
 const semente=s=>{sem=(s|0)||1},marca=id=>{const l=POR[id],m=l.marca[Math.floor(ac(sem,l.k,3)*l.marca.length)];return id=='atuns'?m+(1200+Math.floor(ac(sem,2,4)*7800)):m};
 // peso do indivíduo. Cresce um pouco a cada encontro contado, nunca além do que a espécie chega
 const peso=(id,n=0)=>{const l=POR[id];return+Math.min((l.kg[0]+(l.kg[1]-l.kg[0])*ac(sem,l.k,1))*(1+.012*Math.min(n,8)),l.id=='curva'?14:1e9).toFixed(2)};
 function onde(id,h,cur=1,hr=((h%24)+24)%24){const l=POR[id];if(!l||l.ver)return null;const hora=!l.horas||l.horas.some(q=>hr>=q[0]&&hr<q[1]);
  if(l.rota){const b=Math.floor(h/24);return{e:l.rota[MES(h)],i:0,ok:hora&&ac(sem,l.k,b+50)<l.passa,b}}
  const b=Math.floor(h/l.bloco)+Math.floor(ac(sem,l.k,2)*4);if(ac(sem,l.k,b+50)<l.fora)return null;const i=TRI[((b%4)+4)%4],m=l.mare?l.mare[i]:0;
  return{e:l.e,i,ok:hora&&(!l.mare||(m?cur*m>.18:Math.abs(cur)>.18)),b}}
 // tubarões-baleia: qual dos três anda neste lugar neste mês. -1: nenhum dos conhecidos
 const qual=(e,h)=>POR.manchas.rotas.findIndex(r=>r[MES(h)]==e);
 // o peixe que aprendeu: a mesma isca, vinda do mesmo lado, pouco tempo depois. De 0 a 1; mexe só na desconfiança (mordida.js), nunca na força
 const aprendeu=(f,isca,az,horas)=>f&&f.b&&f.b==isca?Math.exp(-Math.max(0,horas)/20)*(isFinite(f.r)&&volta(f.r-az)>.7?.35:1):0;

 // ---------- O diário ----------
 const novo=()=>({v:[],q:0,n:0,a:0}),de=(s,id)=>{const o=s.lenda||(s.lenda={});return o[id]||(o[id]=novo())};
 function conserta(s){const o=s.lenda;if(!o||typeof o!='object'||Array.isArray(o)){s.lenda={};return}for(const k in o){const x=o[k];if(!POR[k]||!x||typeof x!='object'||!Array.isArray(x.v)){delete o[k];continue}
   x.v=x.v.filter(r=>r&&typeof r=='object'&&typeof r.k=='string'&&isFinite(r.d)&&isFinite(r.h)&&isFinite(r.g)&&(!r.f||isFinite(r.f.s)&&(r.f.l===0||r.f.l===1))).slice(-14);for(const r of x.v){r.i=lim(r.i|0,0,2);r.l=typeof r.l=='string'?r.l.slice(0,60):'?'}x.n=Math.max(0,x.n|0);for(const q of['q','a','c','foi','mao'])x[q]=x[q]?1:0}}
 // cabem 14: sai o avistamento mais velho, nunca o primeiro registro. Dois avistamentos seguidos no mesmo canto são a mesma visita
 function anota(s,id,r){const x=de(s,id),u=x.v[x.v.length-1];if(u&&r.k=='viu'&&u.k=='viu'&&u.i==r.i&&r.g-u.g<12)x.v[x.v.length-1]=r;else x.v.push(r);if(x.v.length>14){const i=x.v.findIndex((r,i)=>i>0&&r.k=='viu');x.v.splice(i>0?i:1,1)}if(estado(s,id)==3)x.c=1;return x}
 // o que duas fotos provam. 2: mesmo lado, mesmas manchas. 1: lados opostos, fica a dúvida. 0: mesmo lado, outro animal
 const compara=(a,b)=>a.f.l!=b.f.l?1:a.f.s==b.f.s?2:0;
 function par(v){const f=v.filter(r=>r.f);let m=null;for(let i=f.length;i--;)for(let j=i;j--;){const c=compara(f[i],f[j]);if(!m||c>m[2])m=[f[j],f[i],c]}return m}
 function estado(s,id,h){const x=s.lenda&&s.lenda[id];if(!x||!x.v.length)return 0;const v=x.v,u=v[v.length-1];let e=1;
  if(x.c)e=3;else if(POR[id].ver){const p=par(v);e=p?[1,2,3][p[2]]:1}
  else{const mao=v.filter(r=>r.k=='pegou').length,perto=v.filter(r=>r.k!='levou').length;e=mao>1||mao&&(x.a||v.some(r=>r.k=='fugiu'&&r.p))?3:perto>1?2:1}
  return h!==undefined&&h-u.g>480&&!x.foi&&e<3?4:e}
 // o que o último registro ensina. Falhar também deixa uma informação
 const hh=h=>Math.floor(h)+'h';
 function pista(s,id){const l=POR[id],x=s.lenda&&s.lenda[id];if(!x||!x.v.length)return l.dica[0];const u=x.v[x.v.length-1];if(x.foi)return'Você ficou com ele. O canto está vazio, e a história terminou aqui.';
  if(l.ver){const p=par(x.v);return!p?l.dica[0]:p[2]==2?'O mesmo lado, o mesmo desenho: é ele.':p[2]?l.dica[1]:'O mesmo lado, outro desenho: são dois animais.'}
  const m=u.m?u.m>0?'na enchente':'na vazante':'';if(l.rota)return'Da última vez: '+u.l+', perto das '+hh(u.h)+(isFinite(u.r)?', indo para '+rumoN(u.r):'')+'. '+l.dica[1];
  return'Da última vez: '+l.nomes[u.i]+(m?', '+m:'')+', perto das '+hh(u.h)+(isFinite(u.r)?', nadando para '+rumoN(u.r):'')+'. '+l.dica[u.k=='viu'?0:1]}
 // desenho das manchas: sempre o mesmo para o mesmo animal e o mesmo lado. Devolve [x, y, raio] de 0 a 1
 function manchas(s,l){const o=[];for(let c=0;c<9;c++)for(let i=0;i<5;i++){const a=ac(s,c*31+i,l?7:3),b=ac(s,c*31+i,l?17:13);if(ac(s,c*31+i,l?27:23)<.24)continue;o.push([(c+.2+a*.6)/9,(i+.2+b*.6)/5,.012+.02*ac(s,i*7+c,l?37:33)])}return o}
 const nucleo={L,POR,ESTADO,HIST,semente,marca,peso,onde,qual,aprendeu,conserta,anota,estado,pista,par,novo,de,MES,rumoN,manchas};
 if(typeof document=='undefined')return nucleo;

 // ---------- No jogo ----------
 let tp=20,passa=null,forca=null;
 const agora=()=>CLIMA.agora,ligada=()=>{if(G.prova&&!forca)return false;semente(CLIMA.e.s);return true},esta=id=>forca&&forca.id==id?forca.o:onde(id,agora(),tide.cur,S.hour),fora=x=>x&&(x.q||x.foi||x.mao);
 // sem o mapa de verdade, os cantos do robalo são as pedras do cenário antigo
 function ponto(l,i){if(l.e==0&&!MARGEM.on){const p=(LUGAR.pontos||[]).filter(p=>p.tipo=='pedra');return p.length?[p[i%p.length].x,p[i%p.length].z]:null}return l.casa[i]}
 const reg=(l,k,o={})=>({k,l:VIDA.lugar(),h:+S.hour.toFixed(1),d:Date.now(),g:Math.round(agora()),...(l.mare?{m:Math.sign(tide.cur)}:{}),...o});
 const peixe=(l,x,az)=>{const u=x.v.filter(r=>r.k=='fugiu').pop(),kg=peso(l.id,x.n+x.v.filter(r=>r.k=='pegou').length);return{sp:l.sp,kg,env:S.env,apr:u?aprendeu(u,S.bait,az,(Date.now()-u.d)/36e5):0,fuga:{lenda:l.id,sp:l.sp,kg,n:x.n,a:x.a,t:Date.now(),...(x.v.some(r=>r.k=='pegou'||r.k=='fugiu'&&r.p)?{}:{nv:1})}}};
 function mora(X,Z){if(!ligada())return[];const o=[],az=Math.atan2(X-OFF.x,Z-OFF.z);for(const l of L){const x=S.lenda[l.id];if(l.ver||fora(x))continue;const p=esta(l.id);if(!p||p.e!=S.env||!p.ok)continue;
   if(l.rota){if(passa&&passa.env==S.env&&G.t-passa.t<240&&Math.hypot(X-passa.x,Z-passa.z)<30){for(let i=0;i<3;i++)o.push({sp:l.sp,kg:+(44+22*Math.random()).toFixed(1),env:S.env,fuga:null});if(forca||ac(sem,p.b,9)<.55)o.unshift(peixe(l,x||novo(),az))}continue}
   const c=ponto(l,p.i);if(c&&Math.hypot(X-c[0],Z-c[1])<14)o.push(peixe(l,x||novo(),az))}return o}
 function grava(id,r){const a=estado(S,id),x=anota(S,id,r),b=estado(S,id);if(b>a)VIDA.ganha([0,5,10,25][b]);if(!G.prova)save();return x}
 const canto=id=>{const o=esta(id);return o?o.i:0};
 // f: a ficha do peixe na linha. p: posição dele a partir do barco. visto: apareceu na tela antes de ir embora. anzol: a linha partiu e o anzol foi junto
 function fugiu(f,m,p,visto,anzol){const l=POR[f.lenda],x=de(S,l.id);x.n++;if(anzol)x.a=1;grava(l.id,reg(l,'fugiu',{i:canto(l.id),r:+Math.atan2(p[0],p[2]).toFixed(2),p:visto?1:0,b:S.bait}))}
 function pegou(f,kg){const l=POR[f.lenda],x=de(S,l.id);x.mao=1;grava(l.id,reg(l,'pegou',{i:canto(l.id),kg}))}
 // voltou para a água: a história segue, e o anzol antigo saiu. Vale na hora ou depois, se ele ainda estava vivo no balde
 function soltou(sp,kg){for(const l of L){const x=S.lenda[l.id];if(l.sp!=sp||!x||!x.mao&&!x.foi)continue;const u=x.v.filter(r=>r.k=='pegou').pop();if(!u||Math.abs(u.kg-kg)>kg*.002)continue;x.a=x.mao=x.foi=0;x.v=x.v.filter(r=>r.k!='levou');return true}return false}
 // a linha da ficha do peixe na mão. O registro desta captura já foi feito
 function frase(f){const x=S.lenda[f.lenda],n=x?x.v.filter(r=>r.k=='pegou').length:0;return'Tem '+marca(f.lenda)+'. '+(x&&x.c?'É ele: '+nomeDe(f.lenda)+(n>1?', na sua mão pela '+n+'ª vez.':'.'):'Pode ser '+nomeDe(f.lenda)+'. A marca fica anotada para a próxima vez.')}
 const nomeDe=id=>POR[id].n[0].toLowerCase()+POR[id].n.slice(1),olhar=()=>FP.look.y+FP.st.yaw,naVista=(x,z)=>volta(Math.atan2(x,z)-olhar())<.8;
 // ele se mostra: uma sombra comprida cruza na frente do barco, do lado de onde vem a corrente, o flanco clareia e a água fecha em roda
 function mostra(l,p){const c=ponto(l,p.i);if(!c)return false;let x=c[0]-OFF.x,z=c[1]-OFF.z,d=Math.hypot(x,z);if(d>42)return false;if(d>8.5){const k=8.5/d;x*=k;z*=k}if(!MARGEM.livre(x,z,.8))return false;
  const v=NAV.corrente(),az=Math.atan2(x,z),c0=Math.hypot(v[0],v[1])>.03?Math.atan2(-v[0],-v[1]):ac(sem,p.b,5)*T2,a=az+(Math.sin(c0-az)<0?-1:1)*1.35,s=1.3,X=x+OFF.x-Math.sin(a)*s*2.6,Z=z+OFF.z-Math.cos(a)*s*2.6,r=1.3*Math.cbrt(peso(l.id)/11),env=S.env,dep=CENAS.kit.depois;
  SIN.poe(SIN.SOMBRA,X,Z,{r,along:.42,giro:Math.PI/2-a,vx:Math.sin(a)*s,vz:Math.cos(a)*s,d:5.4,a:.95,c:0});
  dep(2.1,()=>SIN.poe(SIN.PEIXE,X+Math.sin(a)*s*2.1,Z+Math.cos(a)*s*2.1,{r:r*.9,along:.4,giro:Math.PI/2-a,vx:Math.sin(a)*s,vz:Math.cos(a)*s,d:.7,a:.85,c:0}));
  dep(2.8,()=>{if(S.env!=env)return;const q=[X+Math.sin(a)*s*2.8,Z+Math.cos(a)*s*2.8],u=q[0]-OFF.x,w=q[1]-OFF.z;SIN.redemoinho(q[0],q[1],1.3,1);SIN.anel(q[0],q[1],2.2,2.4,1);SND.em(q[0],q[1],()=>SND.agua(.5));FP.pinga([u,FP.height(u,w)+.05,w],[0,1.4,0],.6);
   if(naVista(u,w)&&!fora(S.lenda[l.id]))grava(l.id,reg(l,'viu',{i:p.i,r:+a.toFixed(2)}))});return true}
 function passo(h){if(G.st=='menu'||G.st=='trip'||!ligada())return;
  // saiu da mão sem voltar para a água: ficou com a pessoa
  if(!S.mao&&!/deck|mao/.test(G.st))for(const l of L){const x=S.lenda[l.id];if(x&&x.mao){x.mao=0;if(!forca){x.foi=1;anota(S,l.id,reg(l,'levou',{i:0}));save()}}}
  if(passa){if(passa.env!=S.env)passa=null;else if(passa.o){const o=passa.o;if(!CENAS.ativas.includes(o))passa.o=null;else if(o.i>=1){passa.x=o.x;passa.z=o.z;passa.t=G.t;if(o.i==2&&!passa.v&&naVista(o.x-OFF.x,o.z-OFF.z)){passa.v=1;grava('atuns',reg(POR.atuns,'viu',{i:0,r:+(ROTA_R[S.env]??0).toFixed(2)}))}}}}
  if(G.modal||S.catches<3&&!forca||(tp-=h*RITMO.vezes)>0||!RITMO.livre('p'))return;tp=12;
  for(const l of L){if(l.ver||fora(S.lenda[l.id]))continue;const p=esta(l.id);if(!p||p.e!=S.env||!p.ok)continue;
   if(l.rota){if(passa&&passa.b==p.b||CENAS.ativas.length)continue;const o=CENAS.agora('cardume-fervendo');if(o)passa={b:p.b,env:S.env,o,t:-1e9,x:1e9,z:1e9};continue}
   if((forca||Math.random()<.45)&&mostra(l,p))tp=rnd(60,150)}}
 // para onde o cardume segue a partir de cada lugar: alto-mar, África, Caribe e de volta
 const ROTA_R={5:Math.PI/2,9:-Math.PI*.35,8:Math.PI*.8};
 // ---------- Tubarão-baleia ----------
 // quem passa neste mês e neste lugar é sempre o mesmo. Fora da rota dos três, é um desconhecido com o desenho dele
 const quer=()=>ligada()&&!fora(S.lenda.manchas)&&S.visto['rhincodon-typus']&&qual(S.env,agora())>=0&&Math.random()<.35;
 let vistoB=null;function fotografa(b){if(!ligada()||vistoB==b)return;vistoB=b;const x=OFF.x-b.E[0],z=OFF.z-b.E[2],H=b.rumo,l=Math.cos(H)*x-Math.sin(H)*z>0?1:0,q=qual(S.env,agora()),s=q>=0?ac(sem,q+1,77)*1e9|0:Math.floor(Math.random()*1e9);
  const u=S.lenda.manchas&&S.lenda.manchas.v.slice(-1)[0];if(u&&u.f&&u.f.s==s&&agora()-u.g<20)return;grava('manchas',reg(POR.manchas,'foto',{i:0,f:{s,l}}))}
 // o retrato do flanco: guelras à frente, manchas claras em fileiras. l: 0 esquerda, 1 direita
 function retrato(f){const W=84,H=44,c=mk(W,H),x=c.getContext('2d'),px=(p,y,w,h,k)=>{x.fillStyle=k;x.fillRect(Math.round(f.l?W-p-w:p),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
  for(let y=0;y<H;y++)px(0,y,W,1,mix('#3c5468','#8fa9b4',Math.pow(y/H,1.6)));for(let i=0;i<5;i++)for(let y=9;y<30;y++)px(6+i*4+Math.sin(y*.12)*2,y,1,1,'#26384a');
  for(let i=0;i<8;i++)px(29+i*7,4,1,H-14,'rgba(214,232,232,.28)');for(const[a,b,r]of manchas(f.s,f.l)){const R=r*W*1.1;px(27+a*(W-30)-R/2,4+b*(H-14)-R/2,R,R,'#e4f0f0')}for(let i=0;i<14;i++)px(18+i,33+i*.7,14-i*.7,1,'#31465a');return c}

 // ---------- Tela ----------
 const NOMEK={viu:'Passou perto',fugiu:'Escapou',pegou:'Na mão',levou:'Ficou com você',foto:'Fotografado'};
 function tela(B){semente(CLIMA.e.s);B.append(el('p','','Espécies de verdade, sem força nem preço a mais. O que faz um peixe virar história é o tamanho, o lugar ou encontrar o mesmo de novo.'));
  for(const l of L){const x=S.lenda[l.id]||novo(),e=estado(S,l.id,agora()),d=el('div','info'),sp=SP[l.sp]||VIDA.GIG.find(g=>g.id==l.sp),sabe=x.v.length>0,cv=sprite(sp,34)[0].cv,t=el('div');t.style.cssText='display:flex;gap:12px;align-items:center';
   const f=show(sabe?cv:silhouette(cv,'#6f938d'),2);f.style.flex='none';t.append(f,el('div','','<b>'+l.n+'</b> <span class="tag r'+[0,1,1,3,0][e]+'">'+ESTADO[e]+'</span><p>'+l.relato+'</p>'));d.append(t);
   if(l.ver&&sabe){const p=par(x.v),w=el('div');w.style.cssText='display:flex;gap:12px;flex-wrap:wrap;margin:8px 0';for(const r of p?[p[0],p[1]]:x.v.filter(r=>r.f).slice(-1)){const q=el('figure');q.style.margin='0';q.append(show(retrato(r.f),2),el('figcaption','','Lado '+(r.f.l?'direito':'esquerdo')+'. '+esc(r.l)+', '+VIDA.dT(r.d)));w.append(q)}d.append(w);
    if(p)d.append(el('p','',p[2]==2?'<b>Mesmo lado, mesmas manchas.</b> É o mesmo animal.':p[2]?'<b>Lados opostos.</b> Pode ser o mesmo, mas estas fotos não provam.':'<b>Mesmo lado, manchas diferentes.</b> São dois animais.'))}
   else if(sabe)d.append(el('p','','<b>Marca:</b> '+(x.v.some(r=>r.k=='pegou'||r.p)?marca(l.id)+'.':'ainda não deu para ver de perto.')));
   d.append(el('p','','<b>O que se sabe:</b> '+esc(pista(S,l.id))));if(e==4)d.append(el('p','','Faz tempo que ninguém o vê. Isso não quer dizer que ele se foi.'));
   if(sabe)d.append(el('p','',x.v.slice(-6).reverse().map(r=>NOMEK[r.k]+': '+esc(r.l)+', '+hh(r.h)+', '+VIDA.dT(r.d)+(r.kg?', '+kgT(r.kg)+' na balança':r.k=='fugiu'&&!r.p?', sem ninguém ver':'')+'.').join('<br>')));
   if(!x.foi){const b=el('button','',x.q?'Voltar a procurar':'Deixar de lado');b.onclick=()=>{const y=de(S,l.id);y.q=y.q?0:1;SND.click();save();render()};d.append(b)}B.append(d)}
  B.append(el('p','','Deixar de lado não apaga nada: ele só para de aparecer até você querer.'))}
 // ?lenda=curva | atuns | manchas | praia: começa perto dele, com ele presente. Nada é gravado
 function testa(id){const l=POR[id];if(!l)return false;S.catches=Math.max(3,S.catches);
  if(l.ver){forca={id,o:null};S.visto[l.sp]=S.visto[l.sp]||{n:1};return ATALHO.vai({gigante:l.sp,regiao:'caribe',mes:5,hora:10,d:16})}
  forca={id,o:{e:l.rota?5:l.e,i:0,ok:true,b:1}};tp=4;ATALHO.vai(l.e===0?{regiao:'baia',hora:9,clima:'limpo'}:{regiao:ENVS[forca.o.e].id,hora:7,mes:9,clima:'limpo'});
  if(l.casa){const p=ponto(l,0);if(p)l.e?NAV.poe(p[0]-20,p[1]+4,Math.atan2(20,-4)):NAV.poe(p[0]-11,p[1]+9,Math.atan2(11,-9))}return true}
 const url=new URLSearchParams(location.search).get('lenda');if(url){let n=0;const v=()=>{if(!FP.ok||!TERRA.on&&n++<160){setTimeout(v,250);return}if(!testa(url))console.warn('Histórias:',L.map(l=>l.id).join(' '))};setTimeout(v,700)}
 Object.defineProperty(nucleo,'passa',{get:()=>passa});return Object.assign(nucleo,{mora,fugiu,pegou,soltou,frase,passo,quer,fotografa,retrato,tela,testa,esta,ponto,prova(id,q){forca=id?{id,o:q}:null;tp=30}})})();
if(typeof module!='undefined')module.exports=LENDAS;
