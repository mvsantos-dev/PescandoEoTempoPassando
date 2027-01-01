// A noite que dá medo (NOITE): névoa baixa com a Lua atrás, escuro sem azul, relâmpago longe e mudo, lampião de alcance curto, água preta e lisa, o barco que para.
// Aqui ficam as contas, os pedaços de shader e o que liga e desliga. Quem desenha é primeira.js e leve.js; quem conta a história chama por FP.
//
// FP.noite(k,{t,az,...})     tudo de uma vez, com força de 0 a 1 em t segundos: escuro e névoa. FP.noite(0,{t}) devolve a noite de antes. Aceita também o que FP.nevoa aceita
// FP.nevoa({az,larg,alto,k,luz,pe,baixa,t})   só a parede de névoa. az: rumo do meio (rad, mundo). larg: meia largura (rad, 1,1; de 3,7 em diante dá a volta toda).
//                            alto: altura do topo (rad, 0,30 baixa, 0,44 a da silhueta). luz: quanto a Lua acende o miolo. pe: a que distância (m) ela nasce da água. baixa: força dos bancos rentes ao mar, 0 a 1
// FP.nevoa(null,{t})         apaga só a névoa
// FP.EFE.nev                 {az,larg,alto,k,luz,c}: como ela está agora. c é a cor dela no pé do horizonte, já com o relâmpago
// FP.EFE.breu                0 a 1: céu, mar e luz do mundo sem azul e quase pretos; estrelas e nuvens somem; a Lua passa para trás da névoa
// FP.fio({az,d,alto,larg,junta,fica,sai,anda})   um fio de névoa a d metros, com larg radianos para cada lado: esconde o que vai aparecer ali
// FP.clarao({az,n,d,vao})    relâmpago longe e mudo: n luzes de d segundos, com vao segundos entre elas. Acende a névoa e a beirada do que é molhado
// FP.lampiao({k,dx,dy,dz})   força e lugar da luz do lampião, em metros a partir dele. Volta sozinho em 2 s
// FP.cabine(k,{t,falha})      0 a 1: a luz de dentro da cabine e da ponte, a que se vê pelas janelas. falha: ela não apaga nem acende de uma vez, engasga antes
// FP.EFE.mexe                [x,z,raio,força]: onde alguma coisa empurra a água (mundo). Só ali, na espuma e no casco o plâncton (FP.EFE.bio, até 0,12) acende
// FP.prende(k,{t,leva:[dx,dz]})   0 a 1: o barco para, e nem remo nem motor o tiram do lugar. leva: o quanto ele escorrega preso (m, mundo)
// FP.apaga()                 desliga tudo na hora, sem resto, e devolve os sons do mundo (SND.some, SND.dentroDele)
//
// Custa zero desligada: os programas da placa são outros (NOITE), montados um por quadro na primeira vez ou por NOITE.chama(), e só entram em uso enquanto há o que mostrar.
// Cores, tempos e distâncias: ajuste do jogo, escolhidos pelo contraste contra uma silhueta preta (#0b090c): névoa 2,6, miolo 3,9, relâmpago 7,7.
const NOITE=(()=>{
 const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),mi=(a,b,t)=>a+(b-a)*t,m3=(a,b,t)=>[mi(a[0],b[0],t),mi(a[1],b[1],t),mi(a[2],b[2],t)],cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,PI=Math.PI,co=q=>q<=0?0:q>=1?1:.5-.5*Math.cos(PI*q);
 const COR={alto:hx('#0a0d13'),baixo:hx('#1a2029'),nevoa:hx('#46546a'),miolo:hx('#5f6f86'),raio:hx('#c3d0dc'),bio:hx('#3f5a54'),lit:[.2,.215,.25],w0:[.1,.12,.155],w1:[.05,.06,.08]};
 const LAMP=[1,1,1.25,2,3];                                        // lampião de barco maior fica mais longe do convés: aqui ele rende mais, senão a borda some no escuro
 const PO=()=>typeof S=='undefined'||typeof porte=='undefined'?0:porte(S.boat|0);  // as listas daqui são por porte do casco (oceano.js)
 const ALC=8;                                                      // alcance do lampião (m): a luz cai com o quadrado da distância e acaba aqui

 // ---------- Pedaços de shader ----------
 const gl3=c=>'vec3('+c.map(v=>v.toFixed(3)).join(',')+')';
 // nvo: rumo (x,z), altura do topo e força. nel: cosseno da borda de dentro e da de fora, luz do miolo e relâmpago. nra: rumo do relâmpago e distância do pé. neb: escuro, força do lampião e luz da cabine. mex: água empurrada
 // N: leitura de um ruído suave, a que cada imagem já tem pronta. Uma leitura só, e nenhuma acima da névoa
 const CEU=N=>`#ifdef NOITE
uniform vec4 nvo,nel;uniform vec3 nec,nem,nre,nra,neb;
vec3 nevoa_(vec3 c,vec3 d,bool liso){if(nvo.w<=.004||d.y>nvo.z*1.5)return c;vec2 h=normalize(d.xz+1e-3);float a=smoothstep(nel.y,nel.x,dot(h,nvo.xy))*nvo.w;if(a<=0.)return c;
 float n=.5;if(!liso)n=${N};float y=max(d.y,0.)/(nvo.z*(.65+.7*n));a*=smoothstep(1.05,.35,y);float e=1.-.088*nvo.z*nvo.z;vec3 q=d-vec3(nvo.x*e,nvo.z*.42,nvo.y*e);float r=dot(q,q);
 vec3 k=mix(nec,nem,nel.z*exp(-r*5.))*(.88+.24*n);k+=nem*clamp(nel.z*1.9-.9,0.,1.)*.5*smoothstep(.0068,.0003,r);return mix(c,mix(k,nre*(.86+.28*n),nel.w*(.6+.4*smoothstep(-.3,.9,dot(h,nra.xy)))),a);}
// no reflexo a água já embaralha tudo: a névoa vai lisa, sem a leitura do ruído
#define nevoa(c,d) nevoa_(c,d,false)
#define nevoaL(c,d) nevoa_(c,d,true)
float lampada(float d){float w=clamp(1.-d*d*d*d*${(1/ALC**4).toFixed(7)},0.,1.);return neb.y*mix(1.,w*w,neb.x);}
// à noite não há arco-íris nem aurora: saem do programa. ESCURO e LUA: quanto do mundo já apagou e quanto sobra da Lua de sempre
#define polar(c,d) (c)
#define iris(c,d) (c)
#define ESCURO neb.x
#define LUA max(0.,1.-2.*neb.x)
// luz atrás do vidro: fraca, ela fica alaranjada, e o vidro sem ela é preto com um resto de céu
#define JANELA neb.z
#define VIDRO (vec3(1.,.55+.2*neb.z,.15+.2*neb.z)*neb.z)
#else
#define nevoa(c,d) (c)
#define nevoaL(c,d) (c)
#define lampada(d) 1.
#define ESCURO 0.
#define LUA 1.
#define JANELA 1.
#define VIDRO vec3(1.,.75,.35)
#endif
`;

 // ---------- Estado ----------
 // cada valor anda do que era até o que pediram, macio, no tempo pedido
 const V={},NOME=['breu','k','luz','larg','alto','pe','baixa','az'],ZERO={breu:0,k:0,luz:.8,larg:1.1,alto:.36,pe:60,baixa:1,az:0};
 const zera=()=>{for(const n of NOME)V[n]={v:ZERO[n],a:ZERO[n],b:ZERO[n],t:1,d:1}};zera();
 const vai=(n,b,d)=>{const o=V[n];if(n=='az')b=o.v+Math.atan2(Math.sin(b-o.v),Math.cos(b-o.v));o.a=o.v;o.b=b;o.d=Math.max(d,.001);o.t=0},poeV=(n,b)=>Object.assign(V[n],{v:b,a:b,b,t:1,d:1});
 const lam={k:1,x:0,y:0,z:0,ak:1,ax:0,ay:0,az:0,q:0},ra={k:0,L:[],az:0,ma:0},cab={k:1,a:1,b:1,t:1,d:1,f:0},MEX=[0,0,1,0];
 let E=null,mandou=0,G_=0;                                          // E: FP.EFE. mandou: o escuro que FP.noite pôs por último
 const estado=()=>E||(E=typeof FP!='undefined'?FP.EFE:null);
 function nevoa(o,q={}){if(!o){vai('k',0,q.t===undefined?4:q.t);vai('baixa',0,q.t===undefined?4:q.t);return}const t=o.t===undefined?4:o.t,novo=V.k.v<.01&&V.k.b<.01;
  for(const n of['az','larg','alto','luz','pe','baixa'])if(o[n]!==undefined)novo&&n!='baixa'?poeV(n,o[n]):vai(n,o[n],t);else if(novo&&n!='az')n=='baixa'?vai(n,1,t):poeV(n,n=='pe'?pe():ZERO[n]);
  vai('k',o.k===undefined?1:o.k,t);chama()}
 // onde a névoa começa a tapar a água: um pouco depois da pedra, por barco
 const pe=()=>[55,55,65,77,94][PO()];
 function noite(k,o={}){const t=o.t===undefined?4:o.t;V.breu.v=estado()?E.breu:V.breu.v;vai('breu',cl(k),t);if(k>0){if(o.az===undefined&&V.k.v<.01&&typeof FP!='undefined')o={...o,az:FP.look.y+FP.st.yaw};nevoa({...o,k:cl(k)*(o.k===undefined?1:o.k),t})}else nevoa(null,{t})}
 // quem se incomoda com clarão (S.clarao) ou com susto (S.susto) vê a névoa clarear devagar, uma vez por luz
 const manso=()=>typeof S!='undefined'&&(S.clarao<.5||S.susto===0);
 function clarao({az,n=2,d=1.2,vao=2}={}){ra.az=az===undefined?V.az.v:az;ra.L=[];for(let i=0;i<n;i++)ra.L.push({t:-i*(d+vao),d});chama();return ra}
 const curva=(t,d,m)=>t<=0?0:m?t<1.5?co(t/1.5)*.8:co(1-(t-1.5)/d)*.8:t<.05?t/.05:t<.17?1-.6*(t-.05)/.12:t<.23?.4+.55*(t-.17)/.06:t<d?.95*Math.pow(1-(t-.23)/(d-.23),1.5):0;// dois golpes de luz, como o de verdade, e depois morre
 function lampiao({k=1,dx=0,dy=0,dz=0}={}){Object.assign(lam,{ak:k,ax:dx,ay:dy,az:dz,q:2});chama()}
 // a luz que morre engasga três vezes e esfria; a que volta pega na segunda tentativa. Nunca mais de três piscadas num segundo, e quem se incomoda com clarão vê só ela cair ou subir. Ajuste do jogo
 const MORRE=[[0,1],[.04,.5],[.12,.92],[.34,.85],[.37,.18],[.47,.7],[.62,.55],[.65,.08],[.76,.28],[1,0]],VOLTA=[[0,0],[.06,.4],[.2,.06],[.45,.04],[.5,.75],[.62,.45],[1,1]];
 function cabine(k,{t=0,falha=0}={}){Object.assign(cab,{a:cab.k,b:cl(k),t:0,d:Math.max(t,.001),f:falha});if(!(t>0)){cab.k=cab.b;cab.t=cab.d}}
 const engasga=(L,u)=>{let i=1;while(i<L.length-1&&L[i][0]<u)i++;const[a,x]=L[i-1],[b,y]=L[i];return mi(x,y,cl((u-a)/(b-a)))};
 // liga: há o que mostrar? Sem nada disso a imagem é a de sempre, com os programas de sempre
 const liga=()=>!!E&&(E.breu>.002||V.k.v>.002||Math.abs(lam.k-1)+Math.abs(lam.x)+Math.abs(lam.y)+Math.abs(lam.z)>.002||ra.k>.002&&V.k.v>.002||cab.k<.998);

 // ---------- Bancos rentes ao mar ----------
 // Quatro faixas deitadas (NEVOA.fita), da cor da névoa, que passam devagar na frente do pé do que está de pé lá fora. Transparência de verdade: em pontinhos, o vulto parecia furado
 let B=[];const FX=[[.21,.7,.55,.045],[.45,1,.7,-.03],[.6,1.2,.75,.022],[.85,1.7,.85,-.016]],NP=13;     // por faixa: distância (fração de pe), altura (m), força e quanto anda (rad/s). Entre 0,26 e 0,41 fica quem está de pé lá fora: faixa que passa por dentro dele aparece cortada a faca
 const PERTO=[1,1,1,.6,.12];// a faixa mais perto, vista do alto, era um aro claro desenhado na água: no barco alto ela quase some
 function bancos(dt){const q=V.k.v*V.baixa.v;if(q<.02||typeof NEVOA=='undefined'){if(B.length){for(const f of B)NEVOA.tira(f);B=[]}return}
  if(!B.length||!NEVOA.fitas.includes(B[0]))B=FX.map((_,i)=>NEVOA.fita({p:Array.from({length:NP},()=>[0,0,0,1,0]),c:[.3,.3,.3],esp:0,s:i*2.7}));
  const l=litR(),c=corR(l),vo=V.larg.v,la=mi(Math.min(vo,PI),1.2*PI,cl((vo-2.4)/(PI-2.4))),T=G.t;/* volta inteira: as duas pontas passam uma pela outra e cada uma some enquanto a outra aparece, senão o horizonte tinha um corte de cima a baixo */B.forEach((f,i)=>{const[d,h,a,w]=FX[i],D=V.pe.v*d;f.c=i?c:c.map(v=>v*(1-.55*ra.k));/* a da frente não acende no relâmpago: ele continua preto até a água */
   f.p.forEach((p,j)=>{const u=j/(NP-1)*2-1,g=V.az.v+u*la,x=Math.sin(g)*D,z=Math.cos(g)*D,n=.5+.5*Math.sin(g*5.3+T*w*5+i*2.1)*Math.sin(g*2.7-T*w*3+i);p[0]=OFF.x+x;p[2]=OFF.z+z;p[3]=h*(.65+.7*n);p[1]=(FP.ok?FP.height(x,z):0)+p[3]*.38;p[4]=q*a*(1-.6*ra.k)*(i?1:PERTO[PO()])*(.35+.65*n)*Math.min(1,(1-Math.abs(u))*3)})})}
 // um fio de névoa solto, na frente do que ainda não pode ser visto nascer: junta, fica, e vai embora de lado. Segundos, metros e radianos
 let FIO=[];
 const fio=o=>{const f={az:0,d:30,alto:4,larg:.4,junta:3,fica:1,sai:5,anda:.05,a:1,t:0,...o};if(typeof NEVOA!='undefined'){f.F=[0,1,2,3].map(i=>NEVOA.fita({p:Array.from({length:9},()=>[OFF.x,-9,OFF.z,1,0]),c:[.3,.3,.3],esp:1,s:i*4.1+1}));FIO.push(f)}return f};
 function fios(dt){if(!FIO.length)return;const l=litR(),z=cl(E.breu*1.7),c=corR(l).map((v,i)=>mi((sky.bot[i]*1.1+.035)/(.98*.86*l[i]+.004),v,z));/* antes de a noite fechar, a cor é a do horizonte, um pouco mais clara */FIO=FIO.filter(f=>{f.t+=dt;const s=f.t-f.junta-f.fica,k=s<0?co(Math.min(1,f.t/f.junta)):co(1-s/f.sai);if(s>f.sai){for(const q of f.F)NEVOA.tira(q);return false}f.F.forEach((q,i)=>{q.c=c;q.p.forEach((p,j)=>{const u=j/4-1,g=f.az+u*f.larg+f.anda*Math.max(0,s)+(i-.5)*.03,d=f.d+i*1.5,x=Math.sin(g)*d,z=Math.cos(g)*d,n=.5+.5*Math.sin(g*9+i*2+G.t*.11);p[0]=OFF.x+x;p[2]=OFF.z+z;p[3]=f.alto*(.78+.2*n)*(1+.25*Math.max(0,s)/f.sai);p[1]=(FP.ok?FP.height(x,z):0)+f.alto*[.34,.46,.1,-.02][i]/* as duas de baixo fecham o pé, na tela e no reflexo */;p[4]=f.a*k*Math.min(1,(1-Math.abs(u))*2.1)})});return true})}
 const litN=()=>{const b=E.breu;return sky.lit.map((v,i)=>v+(COR.lit[i]-v)*b)};
 // a luz do mundo no relâmpago, a mesma que pinta manda para a placa. Sem ela na conta, faixa e fio ficavam três vezes mais claros que a névoa: uma tarja branca no horizonte
 const LITR=[.5,.55,.62],raio_=()=>ra.k*ra.k*(manso()?.35:.72)*V.k.v,litR=()=>m3(litN(),LITR,raio_()*.8);
 // a cor que a faixa precisa ter para sair na tela igual à névoa atrás dela
 const corR=l=>m3(COR.nevoa,COR.raio,ra.k*.96*.82).map((v,i)=>v/(.98*.86*l[i]+.004));

 // ---------- A cada quadro: só aparência ----------
 function quadro(dt){if(!estado())return;for(const n of NOME){const o=V[n];if(o.t<o.d){o.t=Math.min(o.d,o.t+dt);const v=mi(o.a,o.b,co(o.t/o.d));if(n=='breu')E.breu=v;o.v=v}}
  if(lam.q>0)lam.q-=dt;else{lam.ak=1;lam.ax=lam.ay=lam.az=0}{const k=Math.min(1,dt*(lam.q>0?9:2.4));lam.k+=(lam.ak-lam.k)*k;for(const[a,b]of[['x','ax'],['y','ay'],['z','az']])lam[a]+=(lam[b]-lam[a])*k;if(lam.q<=0&&Math.abs(lam.k-1)+Math.abs(lam.x)+Math.abs(lam.y)+Math.abs(lam.z)<.01){lam.k=1;lam.x=lam.y=lam.z=0}}
  const m=manso();if(cab.t<cab.d){cab.t=Math.min(cab.d,cab.t+dt);const u=cab.t/cab.d;cab.k=cab.f&&!m?cab.b<cab.a?mi(cab.b,cab.a,engasga(MORRE,u)):mi(cab.a,cab.b,engasga(VOLTA,u)):mi(cab.a,cab.b,co(u))}ra.k=0;ra.L=ra.L.filter(l=>{l.t+=dt;ra.k=Math.max(ra.k,curva(l.t,l.d,m));return l.t<l.d+(m?1.6:.02)});if(ra.L.length==0)ra.k=0;
  const N=E.nev;N.az=V.az.v;N.larg=V.larg.v;N.alto=V.alto.v;N.k=V.k.v;N.luz=V.luz.v;N.c=m3(COR.nevoa,COR.raio,ra.k*.96);bancos(dt);fios(dt);monta()}

 // ---------- Programas ----------
 let fila=null,P=null,pronto=false;
 const def=(s,d)=>s.startsWith('#version')?s.replace(/\n/,'\n'+d):d+s;
 function*obra(){const{prog,P:p,fonte,leve}=P.x,D='#define NOITE\n',C=D+'#define COLOSSO\n';const faz=function*(n,vs,fs,d,ig){try{P[n]=prog(def(vs,d),def(fs,d),ig)}catch(e){P[n]=null;console.warn('NOITE sem '+n+':',e&&e.message)}yield};
  yield*faz('sky',...fonte.sky,D,p.sky);yield*faz('boat',...fonte.boat,D,p.boat);if(leve)yield*faz('costa',...fonte.costa,D,p.costa);yield*faz('sea',...fonte.sea,leve?C:D,p.sea);if(leve&&p.seaJ)yield*faz('seaJ',...fonte.sea,C+'#define JEITO\n',p.sea)}
 // chame uns segundos antes de precisar: monta um programa por quadro
 function chama(){if(P||typeof FP=='undefined'||!FP.ok)return;P={x:FP.ctx.fontes()};fila=obra();pronto=false}
 // a placa foi trocada ou perdida: monta de novo quando precisar
 function monta(){if(!P){if(liga())chama();return}if(P.x.gl!=FP.ctx.gl){P=null;fila=null;pronto=false;return}if(fila&&fila.next().done){fila=null;pronto=!!(P.boat!=null&&P.sky&&P.sea)}}

 // ---------- O que vai para a placa ----------
 // Muda U no lugar. Devolve os programas da noite, ou null para usar os de sempre
 const nev4=[0,1,.3,0],nel4=[1,0,0,0],nra3=[0,1,60],neb2=[0,1,1],mex4=[0,0,1,0];
 // quanto de Lua há atrás da névoa: na nova o disco não aparece, e o miolo fica fraco. Ela só acende depois que a Lua de sempre já apagou, senão haveria duas no céu
 const lua=()=>typeof S=='undefined'||!(S.moon>=0)?1:.47+.53*(1-Math.cos(S.moon/29.53*2*PI))/2,sobe=b=>cl((b-.45)*2);
 function pinta(U,sky){if(!estado()||!liga())return null;const b=E.breu,k=V.k.v,az=V.az.v,s=Math.sin(az),c=Math.cos(az),lu=V.luz.v*lua()*sobe(b),luz=lu*k;
  if(b>0){U.top=m3(U.top,COR.alto,b);U.bot=m3(U.bot,COR.baixo,b);U.lit=m3(U.lit,COR.lit,b);U.w0=m3(U.w0,COR.w0,b);U.w1=m3(U.w1,COR.w1,b);U.wind=U.wind*(1-.7*b);U.turb=U.turb*(1-b);
   // a Lua de sempre apaga na primeira metade; na segunda, a luz já vem de trás da névoa
   if(b<.5)U.moonI*=1-2*b;else{const e=V.alto.v*.42,q=Math.cos(e);U.md=[s*q,Math.sin(e),c*q];U.moonI=luz*(2*b-1)*.34;U.lua=1}}
  if(U.lampP[1]>-500){U.lampP=[U.lampP[0]+lam.x,U.lampP[1]+lam.y,U.lampP[2]+lam.z]}
  // o relâmpago acende o céu todo, e não só a névoa: ele continua preto
  if(ra.k>0){const f=raio_();U.top=m3(U.top,COR.raio,f*.62);U.bot=m3(U.bot,COR.raio,f*.8);U.lit=m3(U.lit,LITR,f*.8)}
  nev4[0]=s;nev4[1]=c;nev4[2]=V.alto.v;nev4[3]=k;const l=V.larg.v;{const u=cl((l-PI)*2);nel4[0]=mi(Math.cos(Math.min(PI,l)*.6),-1.2,u);nel4[1]=mi(Math.cos(Math.min(PI,l*1.2)),-1.4,u)}nel4[2]=lu;nel4[3]=ra.k*.96;nra3[0]=Math.sin(ra.az);nra3[1]=Math.cos(ra.az);nra3[2]=V.pe.v;neb2[0]=b;neb2[1]=lam.k*mi(1,LAMP[PO()],b);neb2[2]=cab.k;
  const M=E.mexe||MEX;mex4[0]=M[0]-OFF.x;mex4[1]=M[1]-OFF.z;mex4[2]=Math.max(M[2],.2);mex4[3]=M[3];
  Object.assign(U,{nvo:nev4,nel:nel4,nec:COR.nevoa,nem:COR.miolo,nre:COR.raio,nra:nra3,neb:neb2,mex:mex4,lamK:lam.k,breu:b});return pronto?P:null}
 // quanto a névoa cobre num rumo do mundo (0 a 1): serve para o que está longe sumir na cor certa
 const cobre=a=>{const d=Math.cos(a-V.az.v),i=nel4[0],o=nel4[1],x=cl((d-o)/(i-o));return V.k.v*x*x*(3-2*x)};
 // o que é terra ou ilha ao longe some na névoa, ou no escuro de onde não há névoa
 function longe(U,rumo){const k=cobre(rumo),f=[0,1,2].map(i=>1+(U.lit[i]-1)*.35),c=estado()?E.nev.c:COR.nevoa;return{...U,fog:Math.max(U.fog,.55*Math.max(V.k.v,E.breu)),bot:m3(U.bot,c.map((v,i)=>v/f[i]),k)}}

 // ---------- O barco para ----------
 // Por baixo, uma força em quatro cantos do casco contra a velocidade dele; de lado, uma mola até o ponto em que ele parou. A água continua andando.
 // Na subida e no fundo da queda (QUEDA) ele acompanha a água do buraco; enquanto o chão some, ninguém segura
 const pr={k:0,a:0,b:0,t:1,d:1,v:0,x:0,z:0,lx:0,lz:0,ax:0,az:0,s:0};
 function prende(k,{t=4,leva}={}){pr.a=pr.k;pr.b=cl(k);pr.t=0;pr.d=Math.max(t,.001);if(leva){pr.ax=leva[0];pr.az=leva[1]}}
 function segura(dt,o){if(pr.t<pr.d){pr.t=Math.min(pr.d,pr.t+dt);pr.k=mi(pr.a,pr.b,co(pr.t/pr.d))}
  const{c,oc,q,solto,ox,oz}=o,livre=q&&q.vivo&&(q.fase=='cai'||q.fase=='fundo'&&q.t<q.fundo+2);pr.s+=((livre?0:1)-pr.s)*Math.min(1,dt*(livre?30:.9));const k=pr.k*pr.s;
  if(pr.k<.001){pr.v=0;pr.lx=pr.lz=pr.ax=pr.az=0;return}if(!pr.v){pr.v=1;pr.x=ox;pr.z=oz}
  pr.lx+=(pr.ax-pr.lx)*Math.min(1,dt*.8);pr.lz+=(pr.az-pr.lz)*Math.min(1,dt*.8);
  // os cantos ficam em volta do centro de gravidade: assim segurar a subida não inclina, e segurar a inclinação não sobe. Casco meio fora da água leva menos água junto e pesa menos na mão
  const b=c.b,m=c.m,R=c.R,F=PRESO,Z0=R[6]*c.cx+R[7]*c.cy+R[8]*c.cz,h=(b.zf*.6-b.za*.7)/2,X1=b.b*.8,up=F.cima*c.K[0]*.25*(m+c.A3*c.w1)/(m+c.A3),gr=F.giro*c.K[2]/(4*X1*X1),gp=F.giro*c.K[1]/(4*h*h),v0=c.vy+c.vp*Z0;
  for(const X of[-X1,X1])for(const D of[h,-h]){const Z=Z0+D,x=R[0]*X+R[6]*Z,y=R[1]*X+R[7]*Z,z=R[2]*X+R[8]*Z,w=q&&q.vivo?q.sobe(x,z):0,fy=up*(v0-w)+gp*(c.vp+F.nivel*c.p)*D-gr*(c.vr+F.nivel*c.r)*X;
   let fx=0,fz=0;if(solto){fx=-m*.25*k*(F.lado*(c.vx+c.w*z)+F.mola*(ox-pr.x-pr.lx));fz=-m*.25*k*(F.lado*(c.vz-c.w*x)+F.mola*(oz-pr.z-pr.lz))}
   c.forca(x,y,z,fx,-k*cl(fy,-30*m,30*m),fz)}}
 // cima e giro: em quantos segundos a mão que o segura deixaria a água levá-lo (a rigidez de cada casco vem de casco.js). nivel: quanto ele é mantido em pé, que casco erguido da água perde o apoio. lado e mola: por segundo e por segundo ao quadrado. Ajuste do jogo
 const PRESO={cima:4.5,giro:2,nivel:2.5,lado:6,mola:9};

 function apaga(){zera();Object.assign(pr,{k:0,a:0,b:0,t:1,d:1,v:0,lx:0,lz:0,ax:0,az:0,s:0});Object.assign(lam,{k:1,x:0,y:0,z:0,ak:1,ax:0,ay:0,az:0,q:0});cabine(1);ra.L=[];ra.k=0;if(typeof SND!='undefined'&&SND.some){SND.some(null);SND.dentroDele(0)}if(typeof NEVOA!='undefined'){for(const f of B)NEVOA.tira(f);for(const o of FIO)for(const f of o.F)NEVOA.tira(f)}B=[];FIO=[];if(estado()){E.breu=0;E.bio=0;E.mexe=null;Object.assign(E.nev,{k:0,luz:0,c:COR.nevoa.slice()})}}
 
 // ---------- Ver sem esperar ----------
 // ?ar=nevoa | clarao | queda | prende | sons, com &barco= &regiao= &hora= &k= &alto= &luz=. Um cone preto de 9 m a 24 m faz as vezes do bicho; com &caixas, três caixas pretas de 2 x 4 m a 10, 20 e 40 m. Nada é gravado
 let prova=null;
 function cone(){const d=[],n=10,c=[.2,.17,.21];const P=(a,y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r],L=[[-1,2.1],[2,2.2],[5,1.7],[7.6,.95],[9,.2]];for(let j=0;j<L.length-1;j++)for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,q=[P(a,...L[j]),P(b,...L[j]),P(b,...L[j+1]),P(a,...L[j+1])];for(const k of[0,1,2,0,2,3])d.push(...q[k],Math.sin(a),.2,Math.cos(a),...c,0,0,8)}return d}
 function caixa(){const d=[],c=[.2,.17,.21];for(const[u,v,e]of[[[1,0,0],[0,1,0],[0,0,1]],[[1,0,0],[0,1,0],[0,0,-1]],[[0,0,1],[0,1,0],[1,0,0]],[[0,0,1],[0,1,0],[-1,0,0]],[[1,0,0],[0,0,1],[0,1,0]]])for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])d.push(u[0]*a+v[0]*b+e[0],2*(u[1]*a+v[1]*b+e[1])+1.8,u[2]*a+v[2]*b+e[2],...e,...c,0,0,8);return d}
 function poeProva(L){const M={};prova=L&&L.length?(f,esp)=>{for(const o of L){let m=M[o.k];if(!m||m.leve!=FP.leve){const d=new Float32Array(o.k=='cone'?cone():caixa());m=M[o.k]={v:f.vao(d),n:d.length/12,leve:FP.leve}}const e=o.e||1;f.pinta(m,[e,0,0,0,e,0,0,0,e],[o.x-OFF.x,0,o.z-OFF.z])}}:null}
 function teste(q){const v=q.get('ar'),n=(k,d)=>q.has(k)?+q.get(k):d,B=n('barco',0);if(!ATALHO.vai({regiao:q.get('regiao')||'mar',hora:n('hora',20),barco:B,clima:'limpo'}))return;S.moon=14.8;Object.assign(CLIMA.forca,{V:n('vento',2.5)});
  const az=FP.st.yaw+(B?PI/2:.5),D=[24,24,28,34,42][porte(B)],p=(d,a)=>({x:OFF.x+Math.sin(az+a)*d,z:OFF.z+Math.cos(az+a)*d});setTimeout(()=>FP.look.base=az-FP.st.yaw-.12,250);
  poeProva(q.has('caixas')?[{k:'caixa',...p(10,-.5)},{k:'caixa',...p(20,-.17)},{k:'caixa',...p(40,.1)}]:[{k:'cone',e:[9,9,11,13,15][porte(B)]/9,...p(D,0)}]);const mal=n('t',1.5);noite(n('k',1),{az,alto:n('alto',.44),luz:n('luz',.8),larg:n('larg',1.1),t:mal});FP.EFE.bio=.12;
  const alt=[.2,.5,.7,1.1,1.6][porte(B)],fo=CENAS.fora;{const m=MAR.m,k=Math.min(1,alt/MAR.total());m.H0*=k;m.h*=k;m.h2*=k}Object.assign(fo,{h:alt*.8,m:alt,k:1});
  const cada=(s,f)=>{const g=()=>{if(!prova)return;f();setTimeout(g,s*1000)};setTimeout(g,2500)};if(v=='clarao')cada(6,()=>clarao({}));if(v=='prende')prende(1,{t:4});if(v=='queda'){prende(1,{t:2});cada(46,()=>FP.queda({n:1,lado:B?1:1,cava:[2.4,2.6,3,3.8,4.6][porte(B)],fundo:22,enche:8,cor:'#07090d'}))}if(v=='sons'&&SND.bicho)SND.bicho.mostra()}
 if(typeof location!='undefined'){const q=new URLSearchParams(location.search);if(q.has('ar')){const g=()=>typeof ATALHO!='undefined'&&FP.ok?teste(q):setTimeout(g,300);setTimeout(g,900)}}
 return{CEU,COR,ALC,gl3,poeProva,get prova(){return prova},noite,nevoa,fio,clarao,lampiao,cabine,prende,apaga,quadro,pinta,longe,cobre,segura,chama,curva,PRESO,V,get pronto(){return pronto},get liga(){return liga()},get preso(){return pr.k},get segurou(){return pr.v||pr.t<pr.d},get lamp(){return lam},get janela(){return cab.k},get raio(){return ra},get bancos(){return B},get fios(){return FIO}}})();
if(typeof module!='undefined')module.exports=NOITE;
