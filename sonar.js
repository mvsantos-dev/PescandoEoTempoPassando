// Sonar de pesca (SONAR): um feixe em cone para baixo. Cada batida vira uma coluna na borda direita; tudo à esquerda já é passado.
// A tela mostra distância, não lugar: alvo de lado volta depois e parece mais fundo, por isso quem passa por cima faz um arco e quem fica parado faz um risco comprido.
// Só aparece o que existe na água do jogo: fundo e estruturas (relevo.js), peixes e cardumes (PESCA.vizinhos), gigantes (BICHOS), cardume das cenas (CENAS). Nunca diz nome nem tamanho.
// A primeira parte é só conta e roda no node (testes/sonar.js); a segunda é o painel e a telinha no barco.
//   eco(R)  segundos de ida e volta     mancha(R)  diâmetro do feixe     volta(p,lado)  onde o eco cai na tela     coluna(q)  um eco inteiro em N linhas, de 0 (nada) a 7 (forte)     alvos()  o que está embaixo agora
// Som na água a 1.500 m/s: docs/exploracao-e-misterio.md. Abertura, faixas e forças: ajuste do jogo.
const SONAR=(()=>{
 const C=1500,ABRE=20*Math.PI/180,MEIO=ABRE/2,lim=(x,a,b)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const eco=R=>2*R/C,mancha=R=>2*R*Math.tan(MEIO),reta=(p,l)=>Math.hypot(p,l),ganho=(p,l)=>{const a=Math.atan2(Math.abs(l),p)/MEIO;return a>=1?0:Math.pow(1-a*a,.7)};
 // o arco de verdade é raso: com 20 graus, a ponta fica só 1,5% mais funda que o meio, menos de uma linha desta tela. Bicho solto (arco=1) tem essa diferença
 // aumentada ARCO vezes no desenho, para dar para ler; o tempo do eco e o fundo não mudam. Ajuste do jogo
 const ARCO=5,volta=(p,l,arco)=>p+(reta(p,l)-p)*(arco?ARCO:1);
 // q: {N linhas, F metros da faixa, fundo:[[lado,fundura,duro]], alvos:[[lado,fundura,força,espessura,arco]], camada:[fundura,espessura,força], mar: metros de bolha na superfície, chiado}
 const T=new Float32Array(512),B=new Float32Array(512);
 function coluna(q,rnd=Math.random,out){const N=q.N,F=q.F,v=out||new Uint8Array(N),m=N/F;T.fill(0,0,N+1);B.fill(0,0,N+1);let s=0,D=0,dz=0;
  for(const[l,p,d]of q.fundo){const g=ganho(p,l);s+=g;D+=g*p;dz+=g*d}if(s){D/=s;dz/=s}
  for(const[l,p,d]of q.fundo){const g=ganho(p,l);if(!g)continue;const i=reta(p,l)*m|0;if(i<N)B[i]+=g/s*3.4*(.42+.75*d);const j=reta(p,l)*2*m|0;if(j<N)B[j]+=g/s*1.5*d*d*sv(260,40,p)}   // chão duro devolve o eco duas vezes
  // chão duro tem cauda comprida; lama some logo
  const k=Math.exp(-1/Math.max(1.2,D*(.012+.085*dz*dz)*m+1));for(let i=1;i<N;i++)B[i]=Math.max(Math.min(.5+.62*dz,B[i]),B[i-1]*k);
  for(const[l,p,f,e,o]of q.alvos){const g=ganho(p,l);if(!g)continue;const r=volta(p,l,o)*m,w=Math.max(.5,(e||.3)*m*.5*(o?.5+.5*g:1)),a=f*(.35+.65*g);for(let i=Math.max(0,Math.floor(r-w));i<=r+w&&i<N;i++)T[i]=Math.max(T[i],a*(1-.45*Math.abs(i+.5-r)/(w+.5)),Math.min(1,T[i]+a*.35))}
  if(q.camada){const[p,e,f]=q.camada;for(let i=Math.max(0,(p-e)*m|0);i<Math.min(N,(p+e)*m);i++){const u=1-Math.abs(i/m-p)/e;T[i]=Math.max(T[i],f*(.4+.6*u)*(.35+rnd()*.65))}}
  const h=(q.mar||0)*m,ch=q.chiado||0;for(let i=0;i<N;i++){let a=Math.max(T[i],B[i]);if(a>.55)a-=rnd()*.1;if(i<h+1.5)a=Math.max(a,(.95-.6*i/(h+1.5))*(.5+rnd()*.5));if(rnd()<ch*(.4+.6*i/N))a=Math.max(a,.16+rnd()*.12);v[i]=lim(Math.round(a*7),0,7)}return v}

 // ---------- O que está embaixo ----------
 // faixas de cada lugar, em metros. Na maior o fundo quase sempre cabe; na fossa, nunca
 const FX=E=>E.id=='abismo'?[100,400,1000]:E.m>=250?[60,150,600]:E.m>=100?[50,120,300]:E.m>=40?[20,50,100]:[10,20,40];
 const vida=(X,Z,H,l,F)=>{for(const o of BICHOS.lista||[]){if(o.fim||o.ar)continue;const e=o.E,n=o.L>3?7:2,p=-e[1];if(p<-.2)continue;const s=Math.sin(e[3]||0),c=Math.cos(e[3]||0);for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*o.L*.8;l.push([e[0]+s*u,e[2]+c*u,Math.max(.4,p)+Math.abs(u)*.08,.72+.28*(i>1&&i<n-1),Math.max(.4,o.L*.11),o.L<8?1:0])}}
  for(const v of typeof CENAS!='undefined'?CENAS.ativas:[]){const q=v.cardume||(/cardume|sardinha/.test(v.id)&&v.x!==undefined&&v.i>=0&&v.i<4?{x:v.x,z:v.z,p:2.4,r:3.4,q:.8}:null);if(q)nuvem(q,l)}};
 // cardume: muitos ecos fracos juntos, que nunca se arrumam igual duas vezes
 function nuvem(q,l){const n=14+Math.round(18*(q.q||.6)),t=G.t;for(let i=0;i<n;i++){const a=RELEVO.ac(i,3,q.o?q.o.s:9)*6.283+t*.12*(i%2?1:-1),r=q.r*Math.sqrt(RELEVO.ac(i,5,2));l.push([q.x+Math.sin(a)*r,q.z+Math.cos(a)*r,Math.max(.6,q.p+(RELEVO.ac(i,7,4)-.5)*q.r*.9+Math.sin(t*.7+i)*.2),.34+.3*RELEVO.ac(i,9,1),.45])}}
 // tudo em metros de verdade para baixo e metros do jogo para os lados. H: rumo do barco
 function alvos(X=OFF.x,Z=OFF.z,F=60){const l=[];
  // só se conhecem os moradores de uns 12 m em volta: perto dessa borda o eco enfraquece, em vez de aparecer de repente no meio do feixe
  for(const p of PESCA.vizinhos(X,Z)){const b=sv(12.5,8,Math.hypot(p.X-X,p.Z-Z));if(b)l.push([p.X,p.Z,p.p,b*lim(.42+.19*Math.log10(Math.max(.05,p.kg)*8),.3,.92)*Math.min(1,Math.pow(25/Math.max(1,p.p),.35)),.25+Math.min(1.2,Math.cbrt(p.kg)*.09),1])}
  for(const c of RELEVO.cardumes(RELEVO.hora()))if(Math.hypot(c.x-X,c.z-Z)<c.r+F*.2+4)nuvem(c,l);vida(X,Z,0,l,F);
  const o=[],a=[];for(const[x,z,p,f,e,k]of l){const d=Math.hypot(x-X,z-Z);if(ganho(p,d))a.push([d,p,f,e,k])}
  // pontos da estrutura: os mesmos em toda passada
  for(const s of RELEVO.lista){const r=RELEVO.perto(s,X,Z),b=S.env<2?PESCA.fundo(s.x-OFF.x,s.z-OFF.z)+RELEVO.alto(s.x,s.z):RELEVO.chao(s.x,s.z)+(tide.h||0);if(r>s.L*.55+mancha(b)*.5+1)continue;let n=0,g=0;for(const[u,w,h,f]of s.P){const x=s.x+u*s.sn+w*s.c,z=s.z+u*s.c-w*s.sn,d=Math.hypot(x-X,z-Z),k=ganho(b-h,d);if(!k)continue;n++;g+=k;a.push([d,b-h,(s.k=='toras'?.62:1)*f,.35])}if(n)o.push({s,k:n/s.P.length,g})}
  return{a,o}}
 function chaoDe(X,Z){const p=RELEVO.real(X,Z),l=[[0,p,RELEVO.duro(X,Z)]],R=p*Math.tan(MEIO);for(let i=0;i<10;i++){const a=i*2.4,r=R*(i<4?.42:.88),x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r;l.push([r,RELEVO.real(x,z),RELEVO.duro(x,z)])}return l}
 // plâncton e peixinho de luz: em mar fundo formam uma faixa que sobe à noite e desce de dia (a hora muda a fundura; os números são estimados)
 const camada=E=>{if(E.m<200)return null;const n=1-sky.sunI<0?0:lim(1-sky.sunI*1.4,0,1),D=RELEVO.real(OFF.x,OFF.z),p=330+(55-330)*n;return p>D*.86?null:[p,p*.13+4,.36]};

 // ---------- Painel ----------
 const W=132,N=84,COR=[['#06161f','#0c3148','#13607e','#1f9a90','#93cb4c','#ffd84a','#f58a2e','#e23a2a'],['#000000','#1e1e1e','#454545','#747474','#a4a4a4','#d0d0d0','#ffffff','#ffe600']];
 const tem=()=>has('sonar');
 // nivel: o que o aparelho comprado mostra no barco de agora, de 0 (nenhum) a 6. O pequeno não leva os maiores (FB().sonda). S.sn 0 com sonar comprado é o de sempre, o 3
 const nivel=()=>tem()?Math.min(S.sn||3,FB().sonda):0;
 let c=null,x=null,fx=[1,1,1],quem='',ult=0,cols=0,rastro=[],visto=new Map(),aba=0,mao=0,larga=0,cx=null,cv=null,cg=null,atual=new Uint8Array(N),H_=[],ligado=0,tr=0,sig=0;
 const F=()=>FX(E)[f_()],f_=()=>lim(fx[0],0,2);
 const novoC=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q};
 // no lugar novo a tela começa vazia, na menor faixa que mostra o fundo dali. Em mar fundo começa na do meio, sem fundo: é onde estão os peixes, e um banco que sobe aparece sozinho
 function zera(){const D=RELEVO.real(OFF.x,OFF.z),l=FX(E),i=l.findIndex(v=>v>D*1.12);fx[0]=i<0||l[i]>300?1:i;mao=larga=0;H_=[];rastro=[];visto.clear();cols=0;if(x){x.fillStyle=COR[S.son.c][0];x.fillRect(0,0,W,N)}}
 function bate(){const X=OFF.x,Z=OFF.z;
  // enquanto ninguém mexe na faixa, ela diminui quando o fundo sobe. Para baixo não: fundo que some é notícia, e quem abre a faixa é a pessoa
  const i=f_();if(!mao&&S.view&&i&&RELEVO.real(X,Z)<FX(E)[i-1]*.8){if(++larga>4){larga=0;fx[0]=i-1;H_=[];repinta()}}else larga=0;const f=F(),{a,o}=lateral()||alvos(X,Z,f),v=NAV.movel?NAV.vel:0;coluna({N,F:f,fundo:S.view?chaoDe(X,Z):lado.f,alvos:a,camada:camada(E),mar:.25+MAR.total()*.45+sv(.6,2.4,v)*.5,chiado:.004+sv(.8,2.6,v)*.02+sky.r*.02},Math.random,atual);
  H_.push(atual.slice());if(H_.length>W)H_.shift();cols++;pinta(W-1,atual,1);passa(o)}
 function pinta(i,v,anda){const K=COR[S.son.c];if(anda)x.drawImage(c,-1,0);x.fillStyle=K[0];x.fillRect(i,0,1,N);for(let j=0;j<N;){const q=v[j];let e=j+1;while(e<N&&v[e]==q)e++;if(q){x.fillStyle=K[q];x.fillRect(i,j,1,e-j)}j=e}}
 const repinta=()=>{x.fillStyle=COR[S.son.c][0];x.fillRect(0,0,W,N);H_.forEach((v,i)=>pinta(W-H_.length+i,v))};
 // vista lateral: os peixes de lá, em volta do barco, com a mesma conta
 const lado={f:[]};function lateral(){if(S.view)return null;const m=E.m/E.dp,X=manX(),D=y=>y*m,k=E.m/E.dp>1?.35:m,a=[];lado.f=[];for(let i=-3;i<=3;i++)lado.f.push([Math.abs(i)*D(E.dp)*.05,D(bed.bed(clamp(X+i*6,0,innerWidth))),.4]);for(const p of fish)a.push([Math.abs(p.x-X)*k*.5,Math.max(.4,D(p.y)),lim(.3+p.L*.012,.25,.85),.3+p.L*.02*k]);return{a,o:[]}}
 // uma passada: começa quando a estrutura entra no feixe e acaba quando ela sai. Quem guarda no diário é achados.js
 function passa(l){for(const{s,k}of l){let p=visto.get(s.id);if(!p)visto.set(s.id,p={s,n:0,k:0,x:OFF.x,z:OFF.z,h:NAV.h,t:G.t});p.n++;p.k=Math.max(p.k,k);p.u=G.t;p.d=Math.hypot(OFF.x-p.x,OFF.z-p.z);if(p.d>1)p.r=Math.atan2(OFF.x-p.x,OFF.z-p.z)}
  for(const[id,p]of visto)if(G.t-p.u>Math.max(3,dc()*3)){visto.delete(id);if(typeof ACHADO!='undefined'&&p.n>5)ACHADO.passou(p)}}
 const dc=()=>Math.max(.2,eco(F())*1.12);                         // segundos entre duas colunas: a próxima batida só sai depois que o eco mais longe voltou
 function quadro(dt){const on=tem()&&G.st!='menu'&&!G.modal&&!G.remoto&&G.st!='trip';if(!tem()){if(cx)cx.hidden=true;if(bs)bs.hidden=true;return}if(!c){c=novoC(W,N);x=c.getContext('2d');x.fillStyle=COR[0][0];x.fillRect(0,0,W,N)}
  const k=S.env+'/'+S.spot+'/'+S.view;if(k!=quem&&G.st!='menu'&&G.st!='trip'){quem=k;zera()}
  if(on&&(tr-=dt)<0){let u=rastro[rastro.length-1];tr=.5;if(u&&Math.hypot(u.x-OFF.x,u.z-OFF.z)>40){rastro=[];u=null}if(!u||Math.hypot(u.x-OFF.x,u.z-OFF.z)>1.4||G.t-u.t>20){rastro.push({x:OFF.x,z:OFF.z,t:G.t,p:RELEVO.real(OFF.x,OFF.z),d:RELEVO.duro(OFF.x,OFF.z)});if(rastro.length>420)rastro.shift()}}
  if(on&&(ult-=dt)<=0){ult=Math.max(dc(),ult+dc());bate();sig++}painel(on)}
 // ---------- Tela aberta ----------
 // tela em pé: embaixo à esquerda; deitada e baixa: à direita, abaixo do nível. A vara fica livre nas duas
 function monta(){cx=document.createElement('div');cx.id='sonar';cx.className='box';cx.hidden=true;const st=document.createElement('style');st.textContent=`#sonar{position:fixed;right:15px;top:104px;width:288px;padding:8px;background:#22343c;color:#e8f2ec;font-size:16px;line-height:1.1}#sonar .t{position:relative}#sonar canvas{width:100%;display:block;box-shadow:0 0 0 2px #0a171d}#sonar .t span{position:absolute;right:30px;color:#fff;text-shadow:1px 1px 0 #000,-1px 0 0 #000,0 -1px 0 #000;pointer-events:none}#sonar .l{display:flex;align-items:center;gap:6px;margin:7px 0 5px}#sonar .l i{flex:1;height:8px;display:flex}#sonar .l i b{flex:1}
#sonar .b{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px}#sonar button{margin:0;min-height:40px;padding:3px 4px;font-size:16px;color:var(--k)}#sonar button[aria-pressed=true]{background:var(--sun)}#sonar #so-fecha{position:absolute;left:3px;top:3px;width:34px;min-height:34px;padding:0;font-size:22px;opacity:.85}
@media(max-width:760px),(max-height:520px){#sonar{top:92px;right:9px;width:206px;padding:6px;font-size:14px}#sonar .t span{right:23px}#sonar .l{margin:5px 0 4px}#sonar .b{grid-template-columns:auto auto auto;gap:7px 6px}#sonar button{min-height:40px;font-size:14px;padding:2px}}
@media(max-height:520px){#sonar{top:97px;width:188px}#sonar canvas{height:min(78px,calc(100vh - 307px))}#sonar .b{gap:5px}}@media(max-aspect-ratio:1/1){#sonar{top:auto;right:auto;left:9px;bottom:128px}}
/* telefone baixo: a tela encolhe para o × não ficar embaixo de Ajustes, e a dica cabe ao lado do painel */
@media(max-aspect-ratio:1/1) and (max-height:700px){#sonar canvas{height:clamp(56px,calc(100vh - 562px),112px)}}@media(max-aspect-ratio:1/1) and (max-width:760px){#sonar:not([hidden])~#hint{font-size:16px;bottom:101px}}
@media(max-height:520px){#sonar:not([hidden])~#hint{left:140px;right:206px;width:auto;font-size:18px}}@media(max-height:365px){#sonar .l{display:none}#sonar canvas{height:70px;margin-bottom:6px}}body.briga #sonar{display:none}`;document.head.append(st);
  cx.innerHTML='<div class="t"><canvas width="'+(W+14)+'" height="'+N+'"></canvas><span class="a"></span><span class="m"></span><span class="z"></span></div><div class="l"><span>eco fraco</span><i></i><span>forte</span></div><div class="b"></div>';cv=cx.querySelector('canvas');cg=cv.getContext('2d');document.body.insertBefore(cx,$('#hud'));for(const t of['pointerdown','wheel'])cx.addEventListener(t,e=>e.stopPropagation());
  const b=(id,t,f)=>{const e=document.createElement('button');e.id='so-'+id;e.textContent=t;e.onclick=e2=>{e2.stopPropagation();SND.click();f();rotulos();e.blur()};cx.querySelector('.b').append(e);return e};
  b('faixa','Faixa',()=>{mao=1;fx[0]=(f_()+1)%3;H_=[];repinta()});b('rastro','Rastro',()=>{aba=aba?0:1});b('cor','Contraste',()=>{S.son.c=S.son.c?0:1;repinta();save()});b('marca','Marcar',()=>ACHADO.marca());b('camera','Câmera',()=>ACHADO.camera());b('diario','Achados',()=>PESCA.abre('achados'));const z=b('fecha','×',()=>troca(0));z.setAttribute('aria-label','Fechar o sonar');cx.querySelector('.t').append(z);rotulos()}
 function rotulos(){sig++;const f=F(),L=cx.querySelectorAll('.t span'),n=v=>v+(v==f?' m':'');[[0,0],[1,f/2],[2,f]].forEach(([i,v])=>{L[i].textContent=aba?'':n(v);L[i].style.top=i==2?'auto':i?'calc(50% - 8px)':'2px';if(i==2)L[i].style.bottom='2px'});cx.querySelector('.l').style.visibility=aba?'hidden':'';
  cx.querySelector('.l i').innerHTML=COR[S.son.c].slice(1).map(k=>'<b style="background:'+k+'"></b>').join('');$('#so-rastro').setAttribute('aria-pressed',!!aba);$('#so-cor').setAttribute('aria-pressed',!!S.son.c);$('#so-faixa').textContent='Até '+f+' m';$('#so-camera').hidden=!has('camera')}
 function troca(v){if(!tem())return;S.son.a=v===undefined?(S.son.a?0:1):v;SND.click();if(cx)rotulos();save()}
 // botão ao lado do Navegar: só existe com o painel fechado
 let bs=null;function painel(on){if(!bs&&document.getElementById('side')){bs=document.createElement('button');bs.id='bsonar';bs.textContent='Sonar';bs.onclick=()=>{bs.blur();troca(1)};document.getElementById('side').prepend(bs)}const fe=!on||!!S.son.a||G.st=='fight';if(bs&&bs.hidden!=fe)bs.hidden=fe;const ab=on&&S.son.a&&!document.body.classList.contains('cam');if(ab&&!cx)monta();if(!cx)return;if(cx.hidden==ab){cx.hidden=!ab;if(ab)rotulos()}if(!ab)return;const k=quem+f_();if(cx.dataset.k!=k){cx.dataset.k=k;rotulos()}if(sig==ligado)return;ligado=sig;const K=COR[S.son.c];if(aba){mapa(cg,W+14,N);return}
  cg.drawImage(c,0,0);
  // a borda do eco novo: a mesma coluna, com o comprimento dizendo a força
  cg.fillStyle='#0a171d';cg.fillRect(W,0,14,N);cg.fillStyle='#dfeae6';cg.fillRect(W,0,1,N);for(let j=0;j<N;j++){const q=atual[j];if(q){cg.fillStyle=K[q];cg.fillRect(W+2,j,Math.round(q*12/7),1)}}for(let i=1;i<4;i++){cg.fillStyle='rgba(255,255,255,.5)';cg.fillRect(W-3,Math.round(N*i/4),3,1)}}
 // por onde o barco andou nos últimos minutos: a cor é o fundo (claro é raso) e o quadradinho é o que a pessoa marcou. Norte para cima
 function mapa(g,w,h){const K=S.son.c;g.fillStyle=K?'#000':'#0b2029';g.fillRect(0,0,w,h);const L=[...rastro,{x:OFF.x,z:OFF.z}];let a=1e9,b=-1e9,e=1e9,d=-1e9,p0=1e9,p1=-1e9;for(const r of L){a=Math.min(a,r.x);b=Math.max(b,r.x);e=Math.min(e,r.z);d=Math.max(d,r.z);if(r.p){p0=Math.min(p0,r.p);p1=Math.max(p1,r.p)}}
  const m=Math.max(40,(b-a)*1.15,(d-e)*1.15*w/h)/w,X=q=>Math.round(w/2+(q-(a+b)/2)/m),Z=q=>Math.round(h/2-(q-(e+d)/2)/m);
  for(const r of rastro){const u=1-(r.p-p0)/Math.max(.8,p1-p0),v=Math.round(70+u*175);g.fillStyle=K?'rgb('+v+','+v+','+v+')':'rgb('+Math.round(20+u*215)+','+Math.round(80+u*140)+','+Math.round(130-u*50)+')';g.fillRect(X(r.x)-1,Z(r.z)-1,3,3)}
  if(typeof ACHADO!='undefined')for(const q of ACHADO.marcas(S.env)){const x=X(q.x),z=Z(q.z);if(x<2||x>w-3||z<2||z>h-3)continue;g.fillStyle='#fff';g.fillRect(x-3,z-3,7,7);g.fillStyle='#d8463a';g.fillRect(x-2,z-2,5,5)}
  const s=Math.sin(NAV.h),o=Math.cos(NAV.h),x=X(OFF.x),z=Z(OFF.z);g.fillStyle='#fff';for(let i=-3;i<=4;i++)g.fillRect(Math.round(x+s*i),Math.round(z-o*i),i>1?1:2,i>1?1:2);
  // régua: um quarto da tela em metros redondos
  const R=[10,20,50,100,200,500].find(v=>v/m>w*.16)||1000;g.fillStyle='#fff';g.fillRect(4,h-5,Math.round(R/m),1);g.fillRect(4,h-7,1,3);g.fillRect(4+Math.round(R/m),h-7,1,3);letra(g,R+' m',7+Math.round(R/m),h-8)}
 const GL={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],5:[7,4,7,1,7],m:[0,0,30,21,21],' ':[0,0,0,0,0]};const letra=(g,t,x,y)=>{for(const k of t){const q=GL[k]||GL[0],w=k=='m'?5:3;for(let j=0;j<5;j++)for(let i=0;i<w;i++)if(q[j]>>(w-1-i)&1)g.fillRect(x+i,y+j,1,1);x+=w+1}};

 // ---------- Telinha no barco ----------
 // num pé, à esquerda da pessoa, virada para ela. A caixa é 3D; a imagem é a mesma do painel, colada nos cantos da tela
 let mC=null,P0=null,pB=-1;
 function lugar(){if(pB==S.boat)return P0;pB=S.boat;const b=B3[S.boat],z=b.eye[2]+1.12,l=Math.min(hbf(b,z)-.1,.92),y=(!FB().remo?b.fy+1.02:.66),g=Math.atan2(l*.75,-(z-b.eye[2])),r=-.32,s=Math.sin(g),c=Math.cos(g),cr=Math.cos(r),sr=Math.sin(r);
   // eixos da caixa: u para a direita de quem lê, v para cima, n para a pessoa
   const n=[s*cr,-sr,c*cr],u=[-c,0,s],v=[s*sr,cr,c*sr];return P0={o:[-l,y,z],u,v,n,b}}
 const em=(p,a,b,n)=>p.o.map((q,i)=>q+p.u[i]*a+p.v[i]*b+p.n[i]*n);
 function desenha(t){if(!tem()||G.remoto)return;const p=lugar();if(!mC||mC.k!=S.boat){const k=meshKit(),L=.17,A=.125,Q=(a,b,c,d,h)=>k.quad(a,b,c,d,h),e=(a,b,n)=>em(p,a,b,n),K='#26343b',F='#32454e';Q(e(-L,-A,0),e(L,-A,0),e(L,A,0),e(-L,A,0),K);Q(e(L,-A,-.07),e(-L,-A,-.07),e(-L,A,-.07),e(L,A,-.07),K);Q(e(L,-A,0),e(L,-A,-.07),e(L,A,-.07),e(L,A,0),F);Q(e(-L,-A,-.07),e(-L,-A,0),e(-L,A,0),e(-L,A,-.07),F);Q(e(-L,A,0),e(L,A,0),e(L,A,-.07),e(-L,A,-.07),F);Q(e(-L,-A,-.07),e(L,-A,-.07),e(L,-A,0),e(-L,-A,0),K);
   k.tube(e(0,-A,-.035),[p.o[0],p.b.fy+.02,p.o[2]],.022,'#8d9da5',2,6);const d=new Float32Array(k.V);mC={k:S.boat,v:t.vao(d),n:d.length/12}}t.pinta(mC,t.Rb,FP.casco([0,0,0]))}
 // chamada no desenho de cima (primeira.js): proj leva um ponto do mundo para a tela
 function tela(g,proj,casco){if(!tem()||!c||G.remoto)return;const p=lugar(),L=.15,A=.1,q=[em(p,-L,A+.008,.004),em(p,L,A+.008,.004),em(p,-L,-A+.004,.004)].map(v=>proj(casco(v)));if(q.some(v=>!v))return;const[a,b,d]=q,w=(b[0]-a[0])/W,wy=(b[1]-a[1])/W,h=(d[0]-a[0])/N,hy=(d[1]-a[1])/N;if(b[0]-a[0]<6)return;
   g.save();g.imageSmoothingEnabled=false;g.transform(w,wy,h,hy,a[0],a[1]);g.drawImage(c,0,0);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(W-1.5,0,1.5,N);g.restore()}
 const alvo=()=>tem()&&!G.remoto?[['sonar',lugar().o]]:[];
 // o desenho dos ecos de agora, reduzido, para o diário: 48 x 28 em texto, com repetição contada
 function foto(){const A=48,L=28,o=[],n=H_.length;for(let i=0;i<A;i++){const v=H_[n-1-Math.floor((A-1-i)*Math.min(n,96)/A)];for(let j=0;j<L;j++){let m=0;if(v)for(let q=0;q<3;q++)m=Math.max(m,v[j*3+q]);o.push(m)}}let s='';for(let i=0;i<o.length;){let e=i;while(e<o.length&&o[e]==o[i]&&e-i<26)e++;s+=o[i]+(e-i>1?String.fromCharCode(96+e-i):'');i=e}return s}
 function abre(s){const A=48,L=28,q=novoC(A,L),g=q.getContext('2d'),K=COR[S.son.c];let i=0;g.fillStyle=K[0];g.fillRect(0,0,A,L);for(const m of String(s||'').matchAll(/([0-7])([a-z]?)/g)){const n=m[2]?m[2].charCodeAt(0)-96:1;g.fillStyle=K[+m[1]];for(let e=0;e<n&&i<A*L;e++,i++)g.fillRect(i/L|0,i%L,1,1)}return q}
 // quatro telas pequenas feitas pela mesma conta, para o diário mostrar como se lê (achados.js)
 function exemplos(){const w=84,n=63,K=COR[S.son.c],v=new Uint8Array(n),f=(t,q)=>{const e=novoC(w,n),g=e.getContext('2d');g.fillStyle=K[0];g.fillRect(0,0,w,n);for(let i=0;i<w;i++){coluna({N:n,F:26,mar:.3,chiado:.002,alvos:[],...q(i)},Math.random,v);for(let j=0;j<n;j++)if(v[j]){g.fillStyle=K[v[j]];g.fillRect(i,j,1,1)}}return[e,t]},lama=[[0,23.5,.35]];
  return[f('barco andando: bicho vira arco',i=>({fundo:lama,alvos:[[Math.abs(i-42)*.1,18,.8,.5,1]]})),f('barco parado: risco comprido',()=>({fundo:lama,alvos:[[.4,18,.8,.5,1]]})),f('lama: eco fino',()=>({fundo:[[0,16,.1]]})),f('pedra ou ferro: eco grosso, que às vezes se repete',()=>({fundo:[[0,11,.97]]}))]}
 if(typeof addEventListener!='undefined')addEventListener('keydown',e=>{if(e.key.toLowerCase()=='q'&&!e.repeat&&!G.modal&&G.st!='menu'&&!e.target.matches('textarea,input'))troca()});
 return{C,ABRE,ARCO,eco,mancha,reta,volta,ganho,coluna,FX,alvos,chaoDe,camada,COR,W,N,quadro,troca,desenha,tela,alvo,foto,abre,exemplos,zera,dc,get faixa(){return F()},faixaN(i){mao=1;fx[0]=i;H_=[];if(x)repinta();if(cx)rotulos()},get atual(){return atual},get historia(){return H_},get rastro(){return rastro},get visto(){return visto},get tem(){return tem()},get nivel(){return nivel()},get aberto(){return !!S.son.a},texto:()=>S.son.a?'Fechar o sonar':'Abrir o sonar'}})();
if(typeof module!='undefined')module.exports=SONAR;
