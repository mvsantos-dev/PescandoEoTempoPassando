// O celular como vara: acha o centro, segura o tremor, mira e reconhece o arremesso e a fisgada.
// Não usa tela nem rede; roda no node (node testes/gesto.js). Ângulos em graus, tempo em ms.
//
// Arremesso em três partes, como numa vara de verdade:
//  1. levantou a ponta acima da altura de costume: a vara está armada. Quanto mais para trás, mais longe. O alvo na TV mostra onde cai;
//  2. parou com a vara armada: a força e a mira ficam guardadas. Mexer devagar para o lado ajusta a mira;
//  3. jogou para a frente: vale o que estava guardado. O embalo do braço não muda nem a força nem a direção.
// Quem joga direto, sem parar, usa o ponto mais alto do movimento.
const MAO=avisa=>{
 const RAD=Math.PI/180,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),as=v=>Math.asin(lim(v,-1,1))/RAD,volta=a=>((a+540)%360+360)%360-180,junto=(dt,T)=>1-Math.exp(-dt/T);
 const M={arma:12,desarma:6,vJoga:215,vFirme:42,firme:.15,embalo:22,        // arremesso
  puxa:10,vPuxa:150,lado:11,vLado:170,tranco:12,cedo:1.6,reflexo:90,       // fisgada; cedo: antes da hora, só um puxão bem mais forte conta
  colo:7000,descanso:700,espera:5000,esperaAlto:12000};
 const FORCA=s=>lim(.15+(s-15)/47*.85,.12,1);                                // 15 graus para trás: pertinho. 62: o máximo
 const ESPERA=/^(sink|haul|card|tela|menu|trip)$/,LUTA=/^(nibble|bite|fight)$/;
 let e='idle',r=-1,desdeE=0,c=null,zero=null,zs=0,rumo=0,tA=0,L=0,Y=0,parado=0,rapido=0,zeraEm=0,preso=null,desde=null,passado=[],agora=0;
 let colo=null,tColo=0,tBaixo=0,novaBase=null,frente=null,hist=[],base=0,armado=0,baixo=0,livre=0,quieto=0,segura=null,forca=0,vm=0,tr=0;
 // Filtro que segura o tremor com a mão parada e não atrasa quando ela se move
 const suave=()=>{let v=null,d=0;return{poe(x,dt){if(v==null){v=x;return x}const q=(x-v)/dt;d+=(q-d)*junto(dt,.083);v+=(x-v)*(1-Math.exp(-6.28*(1.3+Math.abs(d)*.12)*dt));return v},zera(){v=0;d=0}}},fL=suave(),fY=suave();
 const remando=()=>r==1&&e=='idle',mira=()=>r!=1&&(e=='idle'||e=='charge');

 // ---------- Entrada ----------
 // Para o lado valem dois movimentos, somados: inclinar (a borda desce) e apontar (a ponta vai para o lado).
 // Inclinar vem da gravidade e não deriva. Apontar vem do giroscópio, que deriva devagar: por isso o centro se refaz sozinho.
 function orienta(alfa,beta,gama,t){const dt=lim((t-tA)/1000,.004,.1),a=alfa*RAD,b=beta*RAD,g=gama*RAD,cb=Math.cos(b);if(t-tA>250)hist=[];tA=agora=t;
  // d: para onde a ponta de cima do celular aponta (leste, norte, cima)
  const n={x:as(cb*Math.sin(g)),y:as(Math.sin(b)),p:0,d:[-cb*Math.sin(a),cb*Math.cos(a),Math.sin(b)],c:Math.abs(cb)};
  const h=Math.hypot(n.d[0],n.d[1]);
  // frente: para onde a pessoa costuma apontar. Com ela, a altura da ponta (p) passa dos 90 graus quando o celular vai para trás da cabeça,
  // e não muda quando o pulso gira nem quando se aponta para o lado
  if(!frente)frente=h>.1?[n.d[0]/h,n.d[1]/h]:[0,1];else if(!armado&&h>.4&&t>livre){const v=junto(dt,.8),x=frente[0]+(n.d[0]/h-frente[0])*v,y=frente[1]+(n.d[1]/h-frente[1])*v,q=Math.hypot(x,y);if(q>.1)frente=[x/q,y/q]}
  n.p=Math.atan2(n.d[2],h*lim((n.d[0]*frente[0]+n.d[1]*frente[1])/Math.max(h,.001)*3.3,-1,1))/RAD;
  if(c){n.p=c.p+volta(n.p-c.p);const k=Math.hypot(c.d[0],c.d[1]);
   // rumo da ponta, contínuo. Com o celular quase em pé a ponta não aponta para lado nenhum: o rumo espera
   if(h>.25&&k>.25)rumo+=Math.atan2(n.d[0]*c.d[1]-n.d[1]*c.d[0],n.d[0]*c.d[0]+n.d[1]*c.d[1])/RAD}else base=n.p;
  n.h=rumo;c=n;if(!zero)zera();
  hist.push({t,p:n.p,d:n.d});while(hist[0].t<t-1000)hist.shift();mede(t,dt);gesto(t,dt)}
 // puxão seco sem girar o celular: só o acelerômetro percebe (m/s², sem a gravidade)
 function tranco(ac,t){if(e=='bite'&&t>livre&&t-desdeE>M.reflexo&&ac>M.tranco){if(++tr>1)fisga(t)}else tr=0}
 // o estado do jogo decide o que cada movimento quer dizer
 function estado(E,R){if(E==e&&R==r)return;const de=e,dr=r;e=E;r=R;desdeE=agora;tr=0;
  if(e=='charge')desde={x:L,y:Y};
  if(e=='fly'){if(!preso)preso=desde?{x:desde.x+(L-desde.x)*.5,y:desde.y}:{x:L,y:Y};if(!zeraEm)zeraEm=agora+450}
  else if(e=='fight')zeraEm=agora+500;                                       // depois do puxão da fisgada a mão para em outro lugar
  else if(de=='fight'||r!=dr)zera();
  if(e!='charge')desde=null}

 // ---------- Centro e mira ----------
 // a posição de agora vira o centro. A TV recebe a conta zs e guarda a direção em que já estava olhando: a imagem não pula
 function zera(tudo){if(!c)return;zero={x:c.x,y:c.y,h:c.h};zs++;fL.zera();fY.zera();L=Y=0;passado=[];preso=null;zeraEm=0;parado=0;if(tudo){base=c.p;armado=0}}
 function mede(t,dt){const dx=c.x-zero.x,dh=as(c.c*Math.sin(lim(volta(c.h-zero.h),-90,90)*RAD)),l0=L,y0=Y;
  L=fL.poe(dx*dh<0?dx+dh:Math.sign(dx||dh)*Math.hypot(dx,dh),dt);Y=fY.poe(c.y-zero.y,dt);
  rapido+=((Math.abs(L-l0)+Math.abs(Y-y0))/dt-rapido)*junto(dt,.125);parado=rapido<9?parado+dt:0;
  if(zeraEm&&t>zeraEm){zeraEm=0;if(e!='fight'||Math.abs(L)<12)return zera()}  // já entrou na briga inclinando de propósito: não mexe
  // O centro acompanha a mão quando a direção não importa. Na fisgada e na briga ele fica quieto
  const segue=(q,T)=>{const v=junto(dt,T);if(q!='y'){if(q!='h')zero.x+=(c.x-zero.x)*v;zero.h+=(c.h-zero.h)*v}if(q=='y'||!q)zero.y+=(c.y-zero.y)*v};
  if(ESPERA.test(e))segue('',3);
  else if(remando()){segue('h',9);if(Math.abs(Y)<12)segue('y',6)}
  else if(!LUTA.test(e)&&!armado&&parado>.3){if(Y>0)segue('y',2.5);else if(Y>-10)segue('y',7);else if(parado>M.colo/1000)segue('y',1.5);if(Math.abs(L)>42&&parado>1.2)return zera()}
  passado.push([t,L,Y]);while(passado[0][0]<t-600)passado.shift()}
 const antes=ms=>{let q=passado[0];for(const u of passado)if(u[0]<=agora-ms)q=u;return q?{x:q[1],y:q[2]}:{x:0,y:0}};

 // ---------- Gestos ----------
 const ha=ms=>{let q=hist[0];for(const u of hist)if(u.t<=agora-ms)q=u;return q},entre=(a,b)=>Math.acos(lim(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1))/RAD;
 const topo=ms=>{let m=-1e9;for(const u of hist)if(u.t>=agora-ms)m=Math.max(m,u.p);return m-base};
 function gesto(t,dt){const u=ha(30),k=ha(60);if(u.t==t)return;const v=entre(c.d,u.d)/(t-u.t)*1000,vp=(c.p-u.p)/(t-u.t)*1000,s=c.p-base;quieto=entre(c.d,k.d)/(t-k.t)*1000<M.vFirme?quieto+dt:0;
  if(e=='nibble'||e=='bite'){if(t<livre||t-desdeE<M.reflexo)return;const q=e=='bite'?1:M.cedo,w=hist.filter(h=>h.t>=t-250);
   if(vp>0&&v>M.vPuxa*q&&c.p-Math.min(...w.map(h=>h.p))>M.puxa*q||e=='bite'&&v>M.vLado&&entre(c.d,w[0].d)>M.lado)fisga(t);return}
  // Apontar para baixo é olhar o barco, não é nova posição: a altura de costume quase não acompanha.
  // Senão a vara subia sozinha na TV e, na volta, parecia que a pessoa estava armando o arremesso
  if(!armado){if(Math.abs(vp)<40||!mira())base+=(c.p-base)*junto(dt,!mira()?.5:s>=-9?1.6:t-tBaixo>M.colo&&parado>1?1.2:22);
   if(s>=-9)tBaixo=t;else if(quieto>.25){colo=c.p;tColo=t}
   if(mira()&&t>livre&&(s>M.arma||colo!=null&&t-tColo<1200&&c.p-colo>40)){armado=t;baixo=t;segura=null;vm=0;preso=antes(180);novaBase=colo!=null&&t-tColo<1200?colo:null;colo=null}else return}
  // saiu do colo direto para trás, sem parar no meio: está jogando dali, e a força conta a partir dali
  if(novaBase!=null)base+=(novaBase-base)*junto(dt,.08);
  if(!mira()){armado=0;if(!zeraEm)preso=null;return}
  // parou com a vara armada: guarda a força e, mexendo devagar, ajusta a mira
  if(quieto>M.firme&&s>M.arma*.8){if(!segura||segura.fim)segura={s,L,x:preso.x,fim:0};segura.s+=(s-segura.s)*junto(dt,.12);preso.x=segura.x+(L-segura.L)*.7}else if(segura&&!segura.fim)segura.fim=t;
  const alto=topo(600);if(vp>-60)forca=FORCA(segura&&(!segura.fim||t-segura.fim<700&&alto<segura.s+M.embalo)?segura.s:topo(300));
  if(vp<-60){vm=Math.max(vm,v);const andou=alto-s;
   if(vm>M.vJoga&&andou>lim(alto*.45,14,45)&&(v<vm*.9||s<6||andou>70)){armado=0;zeraEm=t+650;livre=t+M.descanso;avisa('a',Math.round(forca*100)/100);return}}
  else if(vp>-20)vm=0;
  if(s>M.desarma)baixo=t;
  if(t-baixo>300){armado=0;preso=null}
  else if(t-armado>(s<22?M.espera:M.esperaAlto)&&quieto>.5){armado=0;zera(1)}}   // ficou assim muito tempo: é a nova posição de segurar
 function fisga(t){livre=t+M.descanso;tr=0;avisa('h')}

 // ---------- Saída ----------
 // x e y do olhar; w quanto a ponta está acima do costume e W a velocidade dela; g armada e q a força (0 a 100); z a conta do centro
 function saida(lado=0){let x=L,y=Y;if(preso){x=preso.x;y=preso.y}else if(e=='charge'&&desde){x=desde.x+(L-desde.x)*.5;y=desde.y}   // carregando pelo botão: mira fina
  if(e=='fight'||remando())x=lim(x+lado*25,-45,45);const q=v=>Math.round(v*10)/10,u=c&&ha(30);
  return{x:q(x),y:q(y),w:c?q(lim(c.p-base,-60,120)):0,W:u&&u.t<agora?Math.round((c.p-u.p)/(agora-u.t)*1000):0,g:armado?1:0,q:armado?Math.round(forca*100):0,z:zs}}
 return{orienta,tranco,estado,zera,saida,FORCA,remando,get pronto(){return!!c}}};
if(typeof module!='undefined')module.exports=MAO;
