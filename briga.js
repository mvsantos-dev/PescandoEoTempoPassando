// A briga: peixe, linha, vara, freio e anzol em newtons e metros. Não usa tela; roda no node (node testes/briga.js).
// Nada aqui é medidor por regra: a tensão nasce do quanto a linha e a vara estão esticadas entre a mão e a boca do peixe.
// Coordenadas a partir do barco: x para a direita, y para cima (a água é 0), z para a frente.
//
// Três coisas impedem ganhar só segurando o botão, e as três são físicas:
//  1. a manivela não tem força (MANIVELA) para arrastar peixe médio. Quem traz o peixe é a vara (bombear); o molinete só guarda a linha que ela ganhou;
//  2. o freio de saída (1/4 da linha) escorrega antes de a força chegar na faixa que cansa um peixe médio;
//  3. recolher com o freio cedendo, ou forçar a manivela com o peixe pesado, não traz nada e ainda gasta a linha.
// E com a vara parada ele se apoia na linha e descansa (apoio): apertar o freio uma vez e esperar também não ganha.
const BRIGA=(()=>{
 const MANIVELA=15,RECOLHE=2.1;                                   // força máxima da manivela em N e velocidade dela sem peso, em m/s
 const ATRITO=.2;                                                 // linha dobrada nos passadores: vara em pé segura mais que apontada para o peixe
 const ANZOL=52,CARRETEL=130;                                     // força que abre o anzol, em N, e metros de linha no carretel
 // Tabelas pelo porte g: 0 o menor, 1 começa o médio, 2 começa o troféu, 3 o maior. Um valor a cada meio
 const FC=[6,12,26.5,31,34.5,37,39];                                  // força que cansa o peixe, em N (meio do verde com ele inteiro)
 const LARG=[.44,.4,.3,.25,.21,.19,.17];                           // metade da largura do verde, em partes de FC
 const TC=[3.2,4.2,7.5,15.5,33,52,76];                                // segundos no meio do verde para acabar com ele
 const tab=(t,g)=>{const q=clamp(g,0,3)*2,i=Math.min(5,q|0);return t[i]+(t[i+1]-t[i])*(q-i)};
 const porte=(sp,kg)=>{const c=PEIXE[sp].portes;return kg<c[1]?clamp((kg-c[0])/(c[1]-c[0]),0,1):kg<c[2]?1+(kg-c[1])/(c[2]-c[1]):2+clamp((kg-c[2])/(c[3]-c[2]),0,1)};
 const braco=el=>.6*(1-clamp(el/1.1,0,1));                       // vara baixa, braços esticados para a frente; vara alta, mãos no peito
 const gira=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // esf: esforço em partes de FC. dur: segundos. sac: tamanho da cabeçada
 const PLANO={corre:{esf:1.55,dur:[1.6,3.4],sac:.25},raiz:{esf:1.42,dur:[2.2,3.8],sac:.1},lado:{esf:1.3,dur:[2,4],sac:.3},fundo:{esf:1.2,dur:[1.8,3.6],sac:.4},firme:{esf:1.16,dur:[5,11],sac:.35},cabeca:{esf:.9,dur:[1.6,3.4],sac:1},
  vem:{esf:.95,dur:[1.4,2.6],sac:.1},salta:{esf:1.4,dur:[1.6,2.6],sac:.2},descansa:{esf:.17,dur:[1,2],sac:.05},finge:{esf:.08,dur:[2.4,4.6],sac:.12},ultima:{esf:1.6,dur:[1.8,3.2],sac:.4},entregue:{esf:.03,dur:[2,3],sac:0}};

 class Briga{
  // o: {sp,kg,firme,rasgo,linha:{N,el,abr,mm},vara:{k},nivel,pos,R,fundo,coisas:[{x,z,r}],rnd}. R é a ponta da vara sem carga
  constructor(o){this.rnd=o.rnd||Math.random;const s=this.sp=PEIXE[o.sp];this.id=o.sp;this.kg=o.kg;this.g=porte(o.sp,o.kg);this.m=o.kg*1.25;this.comp=s.comp*Math.cbrt(o.kg);
   const r=()=>.93+this.rnd()*.14;this.Fc=tab(FC,this.g)*s.f*r();this.Tc=tab(TC,this.g)*r();this.lar=tab(LARG,this.g)*NIVEIS[o.nivel??1].lar;this.gasta=NIVEIS[o.nivel??1].gasta;
   this.vb=s.v*(.8+.12*this.g);this.cd=1.55*this.Fc/this.vb/this.vb;
   this.lin=o.linha;this.lim0=this.lim=o.linha.N;this.EA=o.linha.N/o.linha.el;this.kr=o.vara.k;this.freio=this.lim0*.25;
   this.firme=o.firme??1;this.fundura=1+(this.g<1?1.4*(1-this.g):1.45*(this.g-1));   // anzol: peixe pequeno não tem peso para tirar, no grande ele entra fundo; o médio é o que mais solta
   this.ras=o.rasgo||0;this.sol=this.tz=0;this.abre=0;this.desg=0;this.enr=0;this.pat=0;this.apoio=0;this.me=this.ml=0;
   this.p=o.pos.slice();this.v=[0,0,0];this.fundo=o.fundo||8;this.coisas=o.coisas||[];this.cena=0;
   this.stam=1;this.w={...s.planos};this.t=0;this.T=0;this.sai=0;this.folga=0;this.al=0;this.lo=0;this.hi=0;this.fase=this.rnd()*9;this.ond=this.rnd()*9;this.ar=0;this.arT=1;this.fora=0;this.gir=0;this.vistas=0;this.fingiu=0;this.tV=0;
   this.ev=[];this.fim=null;this.sac=0;this.raspa=0;this.fila=s.ini.slice();this.plano='descansa';this.tp=0;this.psi=Math.atan2(this.p[0],this.p[2]);this.pit=0;this.side=this.rnd()<.5?-1:1;this.alvo=this.psi;this.med={d:0,v:0,f:0};this.b=this.psi;this.ang=1;this.ht=0;this.cor='b';
   const d=Math.hypot(this.p[0]-o.R[0],this.p[1]-o.R[1],this.p[2]-o.R[2]);this.L=d-.25;this.d=d;this.dh=this.longe()}
  // distância até quem segura a vara. C: [x, z, quanto o casco afasta], só nos barcos maiores
  longe(){const c=this.C;return c?Math.max(0,Math.hypot(this.p[0]-c[0],this.p[2]-c[1])-c[2]):Math.hypot(this.p[0],this.p[2])}

  // ---------- A cabeça do peixe ----------
  perto(){let m=null,q=1e9;for(const c of this.coisas){const d=Math.hypot(c.x-this.p[0],c.z-this.p[2])-c.r;if(d<q){q=d;m=c}}return m&&q<26?m:null}
  // cada plano é julgado pelo que rendeu: linha tomada e folga contam a favor, tempo cansando conta contra. O que não funciona, ele larga
  julga(){const a=this.plano;if(this.w[a]===undefined)return;const n=(this.dh-this.med.d)*.1+this.med.f*.5-this.med.v*.3;this.w[a]=clamp(this.w[a]*Math.exp(clamp(n,-.8,.6)),this.sp.planos[a]*.15,this.sp.planos[a]*3)}
  escolhe(){this.julga();const r=this.rnd,ativo=!/descansa|entregue|finge/.test(this.plano);let n;
   if(this.stam<=.05)n='entregue';
   else if(this.fila.length)n=this.fila.shift();
   else if(this.plano=='finge')n='corre',this.mais=1.15;
   else if(ativo)n=this.fingiu<(this.g>1.5?2:1)&&this.stam<.55&&this.stam>.14&&this.g>.8&&r()<.3?(this.fingiu++,'finge'):'descansa';
   else{const W={...this.w};if(!this.perto())W.raiz=0;if(this.stam<.22||this.p[1]<-7)W.salta=0;if(this.dh<9)W.vem=0;if(-this.p[1]>this.fundo*.8)W.fundo=(W.fundo||0)*.35;let T=0;for(const k in W)T+=W[k];let q=r()*T;n='corre';for(const k in W){q-=W[k];if(q<=0){n=k;break}}}
   if(n=='raiz'&&!this.perto())n='corre';this.vai(n)}
  vai(n){const r=this.rnd,P=PLANO[n],b=Math.atan2(this.p[0]-this.Rx,this.p[2]-this.Rz)||0;this.plano=n;let d=P.dur[0]+r()*(P.dur[1]-P.dur[0]);
   if(n=='descansa')d*=(this.sp.desc[0]+r()*(this.sp.desc[1]-this.sp.desc[0]))*(1.5-.7*this.stam);if(n=='firme')d*=.7+.25*this.g;this.tp=d;this.side=r()<.5?-1:1;const s=this.side;this.pit=0;
   this.alvo=b+(n=='corre'||n=='ultima'?s*(.35+r()*.7):n=='lado'?s*1.3:n=='fundo'?s*.6:n=='firme'?s*(.35+r()*.4):n=='cabeca'?s*.6:n=='vem'?Math.PI-s*.35:n=='finge'||n=='entregue'?Math.PI-s*.5:s*.9);
   this.pit=n=='fundo'?-.9:n=='firme'||n=='cabeca'?-.25:n=='salta'?1.25:n=='ultima'?-.35:0;this.med={d:this.dh,v:0,f:0};if(!/descansa|entregue|finge/.test(n))this.ev.push(n);if(n!='corre')this.mais=1}

  // ---------- Um passo ----------
  // i: {R: ponta da vara sem carga, D: direção da vara, el e l: a mão, em radianos (altura e lado), rec: recolhendo, vx, vz: velocidade da água}
  step(h,i){if(this.fim)return this.fim;const{p,v,sp}=this,R=i.R,D=i.D;this.t+=h;this.Rx=R[0];this.Rz=R[2];
   // --- linha e vara: duas molas em série. A vara só amortece quando está de lado para a linha; apontada para o peixe, sobra a linha
   const dx=p[0]-R[0],dy=p[1]-R[1],dz=p[2]-R[2],d=Math.hypot(dx,dy,dz)||.01,u=[dx/d,dy/d,dz/d],co=clamp(D[0]*u[0]+D[1]*u[1]+D[2]*u[2],-1,1),an=Math.acos(co);this.d=d;this.ang=an;
   const sin2=Math.max(.02,1-co*co),C=this.L/this.EA+(co<0?1:sin2)/this.kr+.004;
   this.fase+=h*6.2832*sp.cabF*(.85+.3*this.stam);this.sac+=(PLANO[this.plano].sac*(.35+.65*this.stam)-this.sac)*h*6;
   const lat=Math.abs((v[0]*u[2]-v[2]*u[0])),arr=Math.min(5,60*this.lin.mm*1e-3*Math.max(0,this.L-3)*lat*lat*.35);   // linha comprida arrastada de lado na água pesa na ponta
   const s=d-this.L+Math.sin(this.fase)*this.sac*(sp.cabA+.03*this.g);this.T=s>0?s/C+arr:0;this.folga=Math.max(0,this.L-d);
   // --- molinete: passou do freio, a linha sai
   const Fd=this.freio*Math.exp(ATRITO*an);this.Fd=Fd;let sai=0;if(this.T>Fd){sai=Math.min(14,(this.T-Fd)*C*30);this.L+=sai*h}this.sai+=(sai-this.sai)*Math.min(1,h*18);
   // manivela forçada com o peixe pesado do outro lado não ganha nada e torce a linha
   this.pat=clamp(this.pat+(i.rec&&this.T>MANIVELA*.9?h:-h*1.5),0,3);if(i.rec&&this.pat>1.2)this.desg+=h*.022*this.gasta;
   if(i.rec){if(this.sai>.12)this.desg+=h*.02*this.gasta*Math.min(1,this.sai*1.5);else this.L=Math.max(.9,this.L-RECOLHE*Math.max(0,1-this.T/MANIVELA)*h)}
   const T=this.T,ativo=!/descansa|entregue|finge/.test(this.plano);
   // --- lado: de onde a vara puxa em relação ao rumo do peixe. al>0 é o lado contrário (certo), al<0 ajuda ele
   const b=Math.atan2(dx,dz),ht=Math.sin(this.psi-b),pl=(D[0]*Math.cos(b)-D[2]*Math.sin(b));this.b=b;this.ht=ht;this.al+=(clamp(-pl*ht*2.1,-1,1)*(T>2?1:0)-this.al)*Math.min(1,h*8);const al=this.al,mais=Math.max(0,al),menos=Math.max(0,-al);
   // --- vara parada: ele se apoia na linha, acha o equilíbrio e descansa. Mudar a altura ou o lado da vara tira esse apoio
   const me=i.el===undefined?1:Math.hypot(i.el-this.me,i.l-this.ml);if(i.el!==undefined){const k=h/2.5;this.me+=(i.el-this.me)*k;this.ml+=(i.l-this.ml)*k}
   this.apoio=clamp(this.apoio+h*(me<.12?(ativo?.1:.32):-(me-.12)*5),0,1);const ap=this.apoio;
   // --- o verde: a força que cansa este peixe agora. Baixa com o cansaço, sobe quando ele corre, passeia no troféu
   this.ond+=h*(.5+.12*this.g);const x=Math.max(0,this.g-1.2),cen=this.Fc*(.6+.4*this.stam)*(ativo?1.04:.86)*(1-.09*mais+.12*menos)*(1+Math.sin(this.ond)*.07*x+Math.sin(this.ond*2.3)*.03*x),la=this.Fc*this.lar*(1+.3*(1-this.stam))*(1+.22*mais-.3*menos)*(1-.45*ap);
   const k=Math.min(1,h*3);this.lo+=(cen-la-this.lo)*(this.lo?k:1);this.hi+=(cen+la-this.hi)*(this.hi?k:1);const q=(T-this.lo)/(this.hi-this.lo);
   this.cor=T<Math.min(this.lim0*.055,this.lo*.5)?'a':q<0?'b':q<=1?'v':'c';
   if(this.cor=='v'){this.stam-=h*(-.12+1.5*q*(1-.85*ap))/this.Tc*(1+.75*mais)*(1-.6*menos);this.tV+=h;this.med.v+=h}else if(q<0)this.stam+=h*(.16+.22*clamp(-q,0,1))/this.Tc*(ativo?.5:1.2)*(1+menos);
   this.stam=clamp(this.stam,0,1);
   // --- o que se estraga
   // frouxa por um instante não é nada; quanto mais tempo seguido, mais o anzol dança no furo
   if(this.cor=='a'){this.tz+=h;this.sol+=h*Math.min(1.7,.1+this.tz*.75)*(.8+this.sac)/(9*this.firme*sp.furo*this.fundura);this.med.f+=h}else this.tz=Math.max(0,this.tz-h*4);
   if(q>1)this.ras+=h*(T-this.hi)/this.Fc*.26/(sp.boca*this.firme);
   if(T>ANZOL)this.abre+=h*(T-ANZOL)*.12;
   this.raspa=0;for(const c of this.coisas){const e=Math.hypot(c.x-p[0],c.z-p[2]);if(e<c.r+.7){this.raspa=1;this.enr+=h;this.desg+=h*.045*this.gasta/this.lin.abr*(.35+T/this.lim0)}}if(!this.raspa)this.enr=Math.max(0,this.enr-h);
   // linha no casco: peixe embaixo do barco com a vara do outro lado
   if(p[1]<-.7&&this.dh<3&&T>3&&Math.abs(gira(b-Math.atan2(p[0],p[2])))>.9){this.raspa=2;this.desg+=h*.05*this.gasta/this.lin.abr}
   if(T>this.lim*.88)this.desg+=h*.03*this.gasta;this.lim=this.lim0*(1-this.desg);
   // --- força do peixe
   if((this.tp-=h)<=0&&!this.ar)this.escolhe();const P=PLANO[this.plano],pi=this.plano;
   if(pi=='raiz'){const c=this.perto();if(c)this.alvo=Math.atan2(c.x-p[0],c.z-p[2])}
   // pressão do lado certo vira a cabeça dele para o barco e encurta a corrida; do lado errado, embala
   const vira=sp.giro*(1-.45*mais);this.psi+=clamp(gira(this.alvo-this.psi)*3,-vira,vira)*h;if(ativo&&mais>.1){const gi=mais*clamp(T/this.Fc,0,1.3)*(1.3-.6*this.stam);this.psi-=Math.sign(ht)*gi*1.5*h;this.alvo-=Math.sign(ht)*gi*.5*h;this.tp-=h*gi*.7}
   let F=this.Fc*P.esf*(this.mais||1)*(pi=='ultima'?Math.max(.7,.4+.6*this.stam):.38+.62*this.stam)*(1+.25*menos);
   const no=Math.min(this.fundo,this.fundo+1);let ay=0,pit=this.pit;
   if(this.ar){this.ar-=h;const w=clamp((this.arT-this.ar-.3)/.15,0,1)*(.35+.65*Math.abs(Math.sin(this.fase*.5)));ay=-9.8;F=0;
    // fora da água a cabeça sacode solta: linha esticada ali é tranco na linha e no anzol
    if(w&&T>this.lim*.22){this.ras+=h*.45*(T/this.lim)/(sp.boca*this.firme);if(T*(1+.7*w)>this.lim){this.desg+=.02;return this.acaba('salto')}}else this.tz=0;
    if(p[1]<0&&v[1]<0){this.ar=0;p[1]=-.05;v[1]*=.3;this.ev.push('cai');this.plano='descansa';this.tp=.5+this.rnd()*.8}}
   else{if(pi=='salta'&&p[1]>-.35&&this.stam>.1){const V=3.8+1.4*this.rnd();v[1]=V*(.75+.25*this.stam);this.ar=this.arT=2*v[1]/9.8;this.ev.push('salto')}
    if(p[1]>-.4&&pit>0&&pi!='salta')pit=0;if(p[1]<-this.fundo+.5&&pit<0)pit=0}
   const cw=this.ar?0:this.cd,cp=Math.cos(pit),ar2=cw?.7+.85*this.m*(ativo?.3:1):0,wx=v[0]-(i.vx||0),wz=v[2]-(i.vz||0),sv=Math.hypot(wx,v[1],wz),m=this.m;
   v[0]+=((F*Math.sin(this.psi)*cp-cw*sv*wx-ar2*wx)-T*u[0])/m*h;v[1]+=((F*Math.sin(pit)-cw*sv*v[1]*1.4-3*v[1]*(cw?1:0))-T*u[1]*(this.ar?.35:1))/m*h+ay*h;v[2]+=((F*Math.cos(this.psi)*cp-cw*sv*wz-ar2*wz)-T*u[2])/m*h;
   // sem linha puxando para cima, ele volta para a fundura de que gosta
   if(!this.ar&&ativo&&pi!='salta')v[1]+=(-this.fundo*.7-p[1])*.12*h;for(let k=0;k<3;k++)p[k]+=v[k]*h;
   if(p[1]<-this.fundo){p[1]=-this.fundo;if(v[1]<0)v[1]=0}if(!this.ar&&p[1]>-.1){p[1]=-.1;if(v[1]>0)v[1]=0}
   this.dh=this.longe();if(this.dh<1.7&&p[1]>-1.2){const c=this.C||[0,0,0],n=Math.hypot(p[0]-c[0],p[2]-c[1])||.01,e=(1.7+c[2])/n;p[0]=c[0]+(p[0]-c[0])*e;p[2]=c[1]+(p[2]-c[1])*e;this.dh=1.7}
   // --- perto do barco: viu o casco, última corrida
   if(this.dh<5.6&&p[1]>-4&&this.vistas<(this.g<1?1:this.g<2?2:3)&&this.t-(this.tv||-9)>5&&pi!='ultima'&&this.stam<.8&&!this.ar){this.vistas++;this.tv=this.t;this.stam=Math.max(this.stam,.1+.05*this.g);this.ev.push('viu');this.vai('ultima')}
   const tonto=this.stam<.16,el=D[1];this.gir+=h*(1.5+.5*Math.sin(this.ond*1.7));this.fora=clamp(this.fora+h*(tonto&&this.dh<3.3&&el>.55&&T>1.5?1.5:-1.8),0,1);if(this.fora>.05)p[1]+=(-.12-p[1])*h*3*this.fora;
   // --- como acaba
   if(T>this.lim)return this.acaba(this.desg>.2?'puida':'estourou');if(this.abre>1)return this.acaba('abriu');if(this.ras>1)return this.acaba('rasgou');if(this.sol>1)return this.acaba('soltou');if(this.enr>5)return this.acaba('raiz');if(this.L>CARRETEL)return this.acaba('acabou');return null}
  acaba(m){this.fim=m;this.T=0;return m}
  // passaguá: 'pegou', ou o que deu errado. Errar assusta o peixe e mexe no anzol
  passagua(){if(this.fim)return null;if(this.dh>3.4)return'longe';const calmo=this.stam<.18,cab=this.fora>.55&&Math.cos(this.gir)>(this.g<1?-.5:-.05);if(calmo&&cab){this.acaba('pegou');return'pegou'}
   this.ras+=calmo?.18:.32;if(!calmo||this.rnd()<.5){this.stam=Math.min(1,Math.max(this.stam,.12)+.03);this.vai('ultima')}this.fora=0;return calmo?'errou':'cedo'}
  ajusta(q){const a=this.freio;this.freio=clamp(this.freio+q*this.lim0,this.lim0*.03,this.lim0*.95);return this.freio!=a}
 }
 return{Briga,porte,PLANO,MANIVELA,gira,braco}})();
if(typeof module!='undefined')module.exports=BRIGA;
