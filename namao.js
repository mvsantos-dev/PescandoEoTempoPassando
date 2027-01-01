// O peixe na mão (NAMAO): a mão levanta o peixe até os olhos, a pessoa gira ele em 3D e escolhe guardar, soltar, pôr no aquário ou vender.
// Também cuida do balde no convés (cooler, caixa, geladeira e porão em 3D), da lista do balde, da parte da loja que vende e das fotos do álbum.
// As contas de peso, frescor e preço estão em balde.js; a malha do peixe, em peixe3d.js.
// Estado: G.st=='mao' enquanto dura. O mar e o barco continuam. d é o peixe: {sp, q, sh, kg, c (cm), comp (m), p (preço), cb, neu, rec, st, fuga, treino, antiga, item (se veio do balde), anzol}
// Jeito de segurar, pelo peso: m uma mão, b dois braços (12 kg), c apoiado no convés ou na borda (40 kg), a na água, preso pelo líder (150 kg). Ajuste do jogo.
const NAMAO=(()=>{
 const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mi=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},gira=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(dt,v)=>1-Math.exp(-dt*v),m3=(a,b,t)=>[mi(a[0],b[0],t),mi(a[1],b[1],t),mi(a[2],b[2],t)];
 // matrizes 3 x 3 em colunas
 const mul=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o},mv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
 const RX=a=>[1,0,0,0,Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a)],RY=a=>[Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)],RZ=a=>[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1],rot=(g,p,r)=>mul(RX(p),mul(RY(g),RZ(r)));
 const nor=v=>{const l=Math.hypot(...v)||1;return v.map(k=>k/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 // mistura dois giros e endireita os eixos
 const mixR=(A,B,t)=>{if(t<=0)return A;if(t>=1)return B;let x=A.slice(0,3).map((v,i)=>mi(v,B[i],t)),y=A.slice(3,6).map((v,i)=>mi(v,B[i+3],t));if(Math.hypot(...x)<.05)x=[x[0]+.1,x[1]+.1,x[2]];x=nor(x);const k=V.dot(x,y);y=nor(y.map((v,i)=>v-x[i]*k));const z=cruz(x,y),s=A[6]*(A[1]*A[5]-A[2]*A[4])+A[7]*(A[2]*A[3]-A[0]*A[5])+A[8]*(A[0]*A[4]-A[1]*A[3])<0?-1:1;return[...x,...y,...z.map(v=>v*s)]};
 let d=null,m=null,fase='',t=0,modo='m',g=0,p=0,vg=0,vp=0,zo=1,tz=1,baixa=0,mexeu=0,des2=false,R0=null,P0=null,aco=null,base0=0,volta=null,cansa=0,agita=0,tremeu=0,fr=1,mol=1,fila=[],hy=0,lado=1,gt=0,pt=0,uy=0,tp=0,arr=null,cel=0,cbase=0,celx=0,fov=1,dist=.5,sinal=0,pronto=0,ang=0,velo=1,caixa2=null;
 // fase: sobe (a mão pega e levanta), mao (girando e escolhendo), vai (a animação da escolha), fim (a vista volta)
 const on=()=>fase!='';
 // a traineira e o navio têm guincho: neles o peixe enorme sobe para o convés
 const jeito=kg=>kg>FB().ica?'a':kg>40?'c':kg>12?'b':'m';
 const dura=()=>modo=='a'?1:.75+Math.min(1.2,Math.pow(d.kg/12,.6)*.7);
 const olhoB=()=>{const b=B3[S.boat];return[b.eye[0],b.eye[1]+FB().pe*(1-NAV.senta),b.eye[2]]};
 const luz=U=>{const k=U.nightK*.42+(1-U.nightK)*.04*(1-U.sunI);return[k,k*.92,k*.78]};
 const piso=(b,z)=>pisof(b,z);

 // ---------- Começar ----------
 // o que a mão segura, em pontos do corpo. x: posição ao longo do peixe
 function corpo(M,x){let a=1e9,b=-1e9,w=0;const V3=M.V,N=PEIXE3D.NF;for(let i=0;i<V3.length;i+=N){if(V3[i+9]!=0&&V3[i+9]!=3||Math.abs(V3[i]-x)>.055)continue;if(M.mole||M.duro||M.deita||Math.abs(V3[i+2])<.02||1){a=Math.min(a,V3[i+1]);b=Math.max(b,V3[i+1]);w=Math.max(w,Math.abs(V3[i+2]))}}return b<a?{y:M.pega.y,h:M.pega.h,w:M.pega.w}:{y:a,h:(b-a)/2,w}}
 function completa(o){const sp=o.sp;o.c=o.c||Math.round(sp.cm?ESPECIES.cm(sp,o.q):0)||Math.round(Math.cbrt(o.kg/.012)*4.4)*2.2|0;o.comp=o.comp||o.c/100;o.st=o.st||stars(o.q);return o}
 // de fora: um peixe acabou de subir ao barco
 function pega(o){completa(o);ECON.fisgou(o);if(!fpOn()){ficha(o);return}if(on())larga();d=o;modo=jeito(o.kg);fr=o.item?BALDE.fresco(o.item):1;mol=o.item?.35:1;m=PEIXE3D.de(o.sp,o.sh);fase='sobe';t=0;g=0;p=0;vg=vp=0;zo=tz=1;mexeu=0;des2=false;cansa=0;agita=o.item?0:1;tremeu=0;aco=null;hy=0;lado=1;gt=pt=0;celx=0;cbase=0;velo=1;pronto=0;ang=0;
  G.st='mao';G.held=false;G.rema=false;G.lean=0;if(NAV.remo)NAV.modo(false);const L=FP.look;base0=L.base+=L.ty;L.ty=0;if(FB().vira&&BORDO.posto)base0=FB().vira;BORDO.aoPeixe(modo=='c'||modo=='a');arr=[corpo(m,.2),corpo(m,-.24)];if(o.de){P0=o.de.p;R0=o.de.R}else P0=R0=null;
  // guarda no save já na mão: se a TV desligar agora, o peixe vai para o balde (balde.js, conserta)
  if(!o.item&&!o.treino&&!VIDA.destino(o.sp).solta){S.mao=item(o);save()}monta();SND.agua(.25);if(modo=='a')SND.queda&&SND.queda(.12,.35)}
 const item=o=>({id:o.sp.id,q:+o.q.toFixed(4),sh:!!o.sh,kg:+(+o.kg).toPrecision(4),c:Math.round(o.c),p:o.p,cb:o.cb||1,h:+(CLIMA.agora||0).toFixed(3),g:0});

 // ---------- As escolhas ----------
 function aquario(o){const g0=tankGot();S.coins+=g0;S.tt=Date.now();S.tank.push({id:o.sp.id,q:o.q,sh:!!o.sh});if(!o.item)VIDA.guardou(o.sp)}
 function tiraItem(o){const i=S.balde.indexOf(o.item);if(i>=0)BALDE.tira(S,i)}
 // engoliu o anzol fundo (isca viva, fisgada tarde demais): solto assim ele rende metade
 const dest=o=>{const d=VIDA.destino(o.sp);return o.engoliu&&d.fama?{...d,fama:Math.ceil(d.fama/2)}:d};
 function opcoes(o){const de=dest(o),L=[],T=BALDE.tipo(S),cheio=S.tank.length>=S.cap,pg=o.engoliu?{...o,cb:(o.cb||1)/2}:o,volta=()=>{ECON.solto(pg);if(o.antiga)addXP(Math.round(E.xp*1.5));else PESCA.solta({sp:o.sp.id,kg:o.kg},1)},b=(t,anim,faz,go)=>L.push({t,anim,faz,go}),mais=ECON.valeSolto(pg),ganha=mais?' e '+fmt(mais)+' moedas':'',iscar='Iscar vivo, '+PESCA.viva.lado()[0];
  if(o.treino){b('Outra briga','',()=>o.treino.outra(),1);b('Parar o treino','',()=>o.treino.para());return L}
  if(o.item){b('Pôr de volta','guarda',()=>{},1);if(BALDE.vivo(S,o.item,CLIMA.agora)){if(BALDE.iscavel(o.item))b(iscar,'guarda',()=>{tiraItem(o);PESCA.viva.isca(o.item)});b('Soltar','solta',()=>{tiraItem(o);volta()});L.push({t:cheio?'Aquário cheio':'Aquário',nao:cheio,anim:'guarda',faz(){tiraItem(o);aquario(o)}})}return L}
  if(de.solta){b('Soltar, +'+de.fama+' de fama'+ganha,'solta',()=>{VIDA.ganha(de.fama);if(!o.antiga)volta();else ECON.solto(pg)},1);return L}
  if(BALDE.cabe(S,o.kg))b('Guardar '+T.de,'guarda',()=>{BALDE.guarda(S,item(o),CLIMA.agora);o.novo=S.balde[S.balde.length-1];VIDA.guardou(o.sp);if(S.catches<4)toast('Guardado '+T.de+'. Venda na loja ou no mapa quando quiser.')},1);
  else b('Vender por '+fmt(ECON.quanto(S,[{id:o.sp.id,v:o.p,sh:o.sh}])),'desce',()=>{ECON.vende(S,[{id:o.sp.id,v:o.p,sh:o.sh}]);VIDA.guardou(o.sp);SND.coin()},1);
  // peixe pequeno: serve de isca viva, na hora ou guardado no viveiro. O que já tem história com a pessoa não
  if(!o.fuga){const f=item(o),n=BALDE.viveiro(S);if(BALDE.iscavel(f)){b(iscar,'guarda',()=>{VIDA.guardou(o.sp);PESCA.viva.isca(f)});if(S.viv.length<n)b('Pôr no viveiro, '+S.viv.length+' de '+n,'guarda',()=>{VIDA.guardou(o.sp);BALDE.poeVivo(S,f)})}}
  L.push({t:cheio?'Aquário cheio':'Aquário',nao:cheio,anim:'guarda',faz(){aquario(o)}});b(mais?'Soltar, +'+fmt(mais)+' moedas':'Soltar','solta',volta);
  // o lendário: soltar vem primeiro, porque a história continua
  if(o.fuga&&o.fuga.lenda){const s=L.pop();for(const q of L)q.go=0;s.go=1;L.unshift(s)}return L}
 // vale uma vez só: depois da escolha não há mais nada a decidir
 function escolhe(k){if(!d||fase!='mao'||pronto<.3)return;const o=d,L=opcoes(o)[k];if(!L||L.nao)return;S.mao=null;L.faz();save();hud();dock();SND.click();des2=false;tira2();$('#mao').hidden=true;if(!L.anim){acaba();return}vai(L.anim)}
 // foi interrompido (o barco afundou, a pessoa viajou, a imagem caiu): resolve sozinho, sem perder o peixe
 function larga(guarda){const o=d,f=fase;fase='';baixa=baixa&&0;if($('#mao'))$('#mao').hidden=true;tira2();document.body.classList.remove('namao');d=null;if(!o||f!='sobe'&&f!='mao')return null;if(guarda)return o;if(!o.item&&!o.treino){const de=VIDA.destino(o.sp);S.mao=null;if(de.solta)VIDA.ganha(de.fama);else{if(!BALDE.guarda(S,item(o),CLIMA.agora))ECON.vende(S,[{id:o.sp.id,v:o.p,sh:o.sh}]);VIDA.guardou(o.sp)}save()}return null}
 function acaba(){fase='';PESCA.Q.x=PESCA.Q.z=0;if(volta!=null){const L=FP.look;L.base+=gira(volta-L.base);volta=null}d=null;document.body.classList.remove('namao');$('#mao').hidden=true;if(G.st=='mao')G.st='idle';hud();dock()}

 // ---------- Animações da escolha ----------
 function vai(k){volta=modo=='m'||modo=='b'?FP.look.base:base0;aco={k,t:0,P:null,R:null,foi:0};fase='vai';t=0;const b=B3[S.boat];if(k=='solta'){// do lado mais perto de onde a pessoa olha
   const y=gira(FP.look.y);aco.s=modo=='a'?ang:y>=0?1:-1;aco.alto=modo!='a'&&(FB().porte>1||modo=='c');aco.d=1;if(modo=='a'&&ult){const e=eixos();if(ult.R[0]*e[6]+ult.R[2]*e[8]<0)aco.d=-1}aco.v=0;aco.y=0}
  if(k=='guarda'){aco.l=lugarDoBalde();SND.creak&&BALDE.nivel(S)&&SND.creak()}}
 const mundo=p=>FP.casco(p);
 let RB=null;const eixos=()=>{const o=mundo([0,0,0]);return RB=[...V.sub(mundo([1,0,0]),o),...V.sub(mundo([0,1,0]),o),...V.sub(mundo([0,0,1]),o)]};

 // ---------- Um quadro ----------
 let prox=0,ultB=null;
 function quadro(dt){if((prox-=dt)<0){prox=1;BALDE.passa(S,CLIMA.agora,BALDE.calor(E.id,S.hour))}
  // o peixe fica pronto antes de subir, em pedaços, para não travar
  {const B=PESCA.B,c=PESCA.conves;if(c)PEIXE3D.apronta(SP[c.sp],false);else if(B&&B.dh<9)PEIXE3D.apronta(SP[B.nome],false);else if(!PESCA.on&&G.st=='fight'&&G.f)PEIXE3D.apronta(G.f.sp,G.f.sh)}
  tampa+=((fase=='vai'&&aco&&aco.k=='guarda'&&aco.t<1.25?1:0)-tampa)*lerp(dt,7);onda=Math.max(0,onda-dt*.7);
  const quer=on()&&fase!='fim'||COLETA.maos?1:0;baixa+=cl(quer-baixa,-dt*2.6,dt*3);
  if(!on())return;if(G.st!='mao'){larga();return}
  const L=FP.look,k=lerp(dt,5),Q=PESCA.Q,ao=modo=='c'&&FB().vira&&(fase=='sobe'||fase=='mao')?1:0;Q.x+=(.62*ao-Q.x)*lerp(dt,3.2);Q.z+=(.8*ao-Q.z)*lerp(dt,3.2);dt*=velo;// quem pescava foi até a borda: volta ao lugar. Perto do espelho da popa, abre espaço para o peixe grande e fica ao lado da cadeira
 t+=dt;uy+=dt;document.body.classList.add('namao');
  // no convés, o peixe empurra a caixa e o balde que estavam onde ele deitou
  if(modo=='c'&&fase!='fim'&&!aoLongo()){const z=lugarGrande()[2];for(const o of LOOSE.list)if(!o.fixo&&Math.abs(o.x)<d.comp*.5+o.r){const v=o.z-z,f=m.pega.h*d.comp+o.r+.04-Math.abs(v);if(f>0)o.z+=(v<0?-1:1)*Math.min(f,1.6*dt)}}
  // debate no começo, em arrancos cada vez mais fracos; depois só respira e mexe a cauda de vez em quando
  if(!d.item&&fase!='vai'){agita=Math.max(0,agita-dt*(modo=='a'?.09:.13));tremeu-=dt;if(tremeu<-.25-rnd(1.1)*(1.4-agita)){if(agita>.06||rnd()<.12){tremeu=.3+rnd(.35);sinal=(.35+agita)*Math.min(1,.55+d.kg/9);if(agita>.1){SND.bate(agita*.8);fila.push('d')}for(let i=0;i<4+agita*8;i++)gota(1.6*agita)}else tremeu=0}}
  sinal*=1-lerp(dt,tremeu>0?.8:5);mol=Math.max(.45,mol-dt*.018);if(!d.item&&rnd()<dt*(6*Math.exp(-uyT()*.5)+.12))gota(.1);
  if(fase=='sobe'){const D=dura()+(modo=='m'||modo=='b'?.3:0);if(t>D){fase='mao';t=0;pronto=0;mostra()}}
  if(fase=='mao'){pronto+=dt;const s=1/(1+d.kg/38);
   if(performance.now()-cel<400){// o celular: inclinar gira junto; além de 20 graus ele continua girando
    cbase+=Math.sign(celx)*Math.max(0,Math.abs(celx)-20)*.09*dt;gt=cbase+celx*.05;g+=(gt-g)*lerp(dt,9*s+2);p+=(pt-p)*lerp(dt,9*s+2);mexeu=1}
   else{g+=vg*dt;p+=vp*dt;const f=lerp(dt,2.2+3*s);vg-=vg*f;vp-=vp*f;if(!mexeu)g=(innerHeight>innerWidth?.75*sv(0,1.2,t):-.05)+.3*Math.sin(uyT()*.55)*sv(0,1.5,t)}
   p=cl(p,-1.25,1.25);zo+=(tz-zo)*lerp(dt,9);cansa=Math.min(1,cansa+dt*d.kg/420)}
  if(fase=='vai')anda(dt);
  // para onde olhar
  let a=fase=='sobe'&&P0?-.62*(1-sv(.38,1,t/dura())):-.02,y=null;if(fase=='vai'&&aco.olha){[y,a]=aco.olha}else if(modo=='c'||modo=='a'){const q=V.sub(lugarGrande(),olhoB());if(FB().vira){q[0]-=Q.x;q[2]-=Q.z}y=Math.atan2(q[0],q[2]);a=Math.atan2(q[1],Math.hypot(q[0],q[2]))+.1}
  if(fase=='fim'&&volta!=null)y=volta;L.tp+=(a-L.tp)*k;if(y!=null)L.base+=gira(y-L.base)*k;L.ty*=1-k;
  if(fase=='fim'&&t>.45){acaba();return}}
 const uyT=()=>fase=='sobe'?t:t+1;
 // quem pesca olhando para a popa não tem lugar na frente: o peixe da água fica quase ao lado
 const adiante=m=>FB().vira?-Math.min(m,.3):m;
 // onde fica o peixe que a mão não levanta, em metros do barco
 // na canoa, mais comprido que a boca do casco: deita ao longo, em cima dos bancos, com o lado para cima
 const aoLongo=()=>modo=='c'&&!!B3[S.boat].sp&&d.comp>.9;
 function lugarGrande(){const b=B3[S.boat],z=b.eye[2];if(modo=='a'){if(!ang)ang=gira(FP.look.y)>=0?1:-1;const e=olhoB()[1];return[ang*(Math.max(b.b+.62,b.b*e/Math.max(.3,e-b.s0-.06)+.1)+d.comp*.12),.05,z+adiante(.55+FB().porte*.25)]}
  if(aoLongo())return[0,b.s0-.02+d.comp*Math.min(m.pega.w,m.pega.h)*.95,z+.75+d.comp*.5];
  // na lancha, peixe mais comprido que o corredor deita em cima dos bancos
  const zb=z+FB().zb;return[0,(FB().porte<2?Math.max(b.fy,b.s0-.04):S.boat==2&&d.comp>1.1?1.05:piso(b,zb))+d.comp*Math.min(m.pega.w,m.pega.h)*.95,zb]}
 function gota(f){if(!ult||des2||modo=='a'&&f<.3)return;const q=(rnd()-.55)*.6*d.comp,P=V.add(ult.P,mv(ult.R,[q,(m.pega.y+rnd(m.pega.h*.8))*d.comp,0]));FP.pinga(P,[rnd(-1,1)*f,rnd(.2,1)*f,rnd(-1,1)*f],.3+rnd(.3))}

 // guardar e soltar: o caminho do peixe depois da escolha, em metros do mundo
 function anda(dt){const A=aco;A.t+=dt;const T=A.t,b=B3[S.boat],e=olhoB();
  if(A.k=='desce'){if(T>.5){fase='fim';t=0}return}
  if(A.k=='guarda'){const l=A.l,q=V.sub(l,e);A.olha=[Math.atan2(q[0],q[2]),Math.atan2(q[1]+.1,Math.hypot(q[0],q[2]))+.1];if(T>1&&!A.foi){A.foi=1;onda=1;SND.agua(.5+Math.min(.5,d.kg*.1));if(BALDE.nivel(S))SND.toc(.8);else SND.plop();for(let i=0;i<14;i++)FP.pinga(mundo([l[0]+rnd(-.08,.08),l[1]+alturaB(),l[2]+rnd(-.08,.08)]),[rnd(-.7,.7),rnd(.6,1.9),rnd(-.7,.7)],.5)}
   if(T>1.75){fase='fim';t=0}return}
  // soltar
  const s=A.s,z=e[2]+adiante(.5+FB().porte*.2),x=s*forDaBorda(T);A.olha=[Math.atan2(x-e[0],z+(T>1.8?(T-1.8)*.55*A.d:0)-e[2]),-Math.atan2(e[1],Math.abs(x)+.25)+.1];
  // borda alta: o olhar fica nela, porque a água ao lado do casco não aparece dali
  if(A.alto){const k=FB().porte>2?0:sv(.7,1.2,T);A.olha[1]=mi(-Math.atan2(e[1]-alturaBorda()-d.comp*.1,b.b+.3)+.08,A.olha[1],k)}
  const w=mundo([x,0,z]),ag=FP.agua(w[0],w[2]).y;
  if(A.alto){// barco alto: escorrega da borda e cai
   if(T>.75){A.v-=9.8*dt;A.y+=A.v*dt;if(!A.foi&&alturaBorda()+A.y<ag){A.foi=1;espirra(w,1);A.t1=T}}}
  else if(T>1&&!A.foi){A.foi=.5;SND.agua(.4);SIN.anel(w[0]+OFF.x,w[2]+OFF.z,.3+d.comp*.4,1.3,.6)}
  else if(T>2&&A.foi==.5){A.foi=1;A.t1=T;espirra(w,0)}
  if(A.t1&&T>A.t1+(A.alto&&FB().porte>2?.55:1.25)){fase='fim';t=0}}
 // o ponto da água mais perto do barco que a borda não tampa
 const forDaBorda=T=>{const b=B3[S.boat],e=olhoB(),x=Math.min(b.b+1.6,b.b*e[1]/Math.max(.3,e[1]-b.s0-.06)+.12+d.comp*.07);return modo=='a'?Math.abs(lugarGrande()[0]):aco.alto?mi(b.b+.2,x,sv(.6,1.3,T)):x};
 const alturaBorda=()=>B3[S.boat].s0+.25;
 function espirra(w,f){const k=cl(d.comp,.15,3);SIN.redemoinho(w[0]+OFF.x,w[2]+OFF.z,.3+k*.35,1);if(f){SIN.anel(w[0]+OFF.x,w[2]+OFF.z,.6+k*.5,1.5,1);SND.mergulho(cl(.4+k*.3,0,1));SND.tapa(cl(k*.4,0,1));for(let i=0;i<18;i++)FP.pinga([w[0]+rnd(-.2,.2),w[1]+.05,w[2]+rnd(-.2,.2)],[rnd(-.9,.9),rnd(1,2.6),rnd(-.9,.9)],.6)}else{SND.agua(.8);for(let i=0;i<8;i++)FP.pinga([w[0]+rnd(-.2,.2),w[1]+.05,w[2]+rnd(-.2,.2)],[rnd(-.6,.6),rnd(.5,1.4),rnd(-.6,.6)],.5)}fila.push('k')}

 // ---------- Onde está o peixe neste instante ----------
 let ult=null,U0=null;
 function calcula(U){const C=U.C,eye=U.cp,B=[C[0],C[1],C[2],C[3],C[4],C[5],-C[6],-C[7],-C[8]],cam=q=>V.add(eye,mv(C,q)),Rb=eixos(),cx=(m.caixa[0]+m.caixa[1])/2,cy=(m.caixa[2]+m.caixa[3])/2,comp=d.comp,larg=(m.caixa[1]-m.caixa[0])*comp,alt=(m.caixa[3]-m.caixa[2])*comp,pe=U.R[1]>U.R[0];
  const rapido=G.t*(tremeu>0?27:0),j={amp:.012+.02*Math.max(0,Math.sin(uy*.9)-.55)+sinal*(modo=='a'?.11:.2),fase:uy*2.2+rapido,curva:m.longo?.25*Math.sin(uy*.4):0,cai:m.longo&&(modo=='m'||modo=='b')?.42:m.mole?.12:0,resp:d.item?0:.1*Math.max(0,Math.sin(uy*(2.6+agita*3)))+.02,pt:Math.sin(uy*1.7)*.35+sinal*Math.sin(uy*31)};if(m.duro){j.amp*=.25;j.resp=0}if(d.item){j.amp=0;j.pt=0}
  const o={j,maos:[],ag:null};let P,R=mul(B,rot(g+sinal*.1*Math.sin(uy*23),p+sinal*.06*Math.sin(uy*19),0));
  if(modo=='m'||modo=='b'){const f0=U.ft,fx=pe?.9:.62;dist=cl(Math.max(larg/(fx*2*f0*U.asp),alt/((pe?.34:.46)*2*f0)),.26,pe?1.75:modo=='b'?1.15:.95)/zo;dist=Math.max(dist,m.pega.w*comp+.13);
   const y=(pe?.24:.17)*f0*dist-(modo=='b'?.05:.02)-cansa*(modo=='b'?.09:.05)*(1-.35*Math.sin(uy*.8))+.004*Math.sin(uy*1.3);P=cam([sinal*.012*Math.sin(uy*29)-(pe?cx*comp*Math.cos(g)*.42:0),y,dist])}
  else if(modo=='c'){P=mundo(lugarGrande());o.ch=1;if(aoLongo()){const x=Rb.slice(6),z=Rb.slice(3,6);R=mul([...x,...cruz(z,x),...z],mul(RY(cl(p*.45,-.6,.6)),RX(g*.8+sinal*.3*Math.sin(uy*9))))}// apoiado: o ponto mais baixo encosta
   let lo=0;for(const[a,k]of[[m.boca[0]*.8,.45],[0,1],[m.rabo.x*.85,.3]])lo=Math.min(lo,R[1]*a-k*Math.hypot(R[4]*m.pega.h,R[7]*m.pega.w));P[1]+=Math.max(0,-lo-Math.min(m.pega.w,m.pega.h)*.95)*comp}
  else{const q=mundo(lugarGrande()),w=FP.agua(q[0],q[2]).y,ld=C[0]*Rb[6]+C[2]*Rb[8]<0?-1:1,xr=nor([C[0]*.2+Rb[6]*ld*.8,0,C[2]*.2+Rb[8]*ld*.8]),zt=nor([eye[0]-q[0],0,eye[2]-q[2]]),zr=nor(cruz(xr,[0,1,0])),zz=V.dot(zr,zt)<0?zr.map(v=>-v):zr;P=[q[0],w+comp*m.pega.h*.12+.02*Math.sin(uy*1.1)*comp,q[2]];R=mul([...xr,0,1,0,...zz],mul(RY(cl(p*.45,-.6,.6)),RX(g+.45+sinal*.3*Math.sin(uy*9))));o.ag=w}
  const PM=P,RM=R;
  if(fase=='sobe'){const D=dura(),e=modo=='m'||modo=='b'?.3:0,s=modo=='a'?1:sv(e,D+e,t),s2=s+Math.sin(s*PI)*.05;
   if(modo=='a'){P=[PM[0],mi(PM[1]-.7*comp*.3-.5,PM[1],sv(0,D,t)),PM[2]];agita=1}
   else{const Pi=P0?mundo(P0):cam([.22,-.85,.8]),Ri=R0?mul(Rb,R0):mul(B,rot(-1.1,.5,.4));P=m3(Pi,PM,s2);P[1]+=Math.sin(s*PI)*.05;R=mixR(Ri,RM,sv(.15,.95,s))}o.pre=cl(t/.28,0,1)}
  if(fase=='vai'){const A=aco,T=A.t;
   if(A.k=='desce')P=V.add(PM,mv(C,[.05,-1.4*sv(0,.5,T)*dist*1.4,0]));
   if(A.k=='guarda'){const l=A.l,topo=mundo([l[0],l[1]+alturaB()+.06+comp*(m.caixa[1])*1,l[2]]),fundo=mundo([l[0],l[1]+alturaB()-comp*(-m.caixa[0])-.02,l[2]]),x=[0,-1,0],y=nor([C[6],0,C[8]]).map(v=>-v),R1=[...x,...y,...cruz(x,y).map(v=>-v)],s=sv(0,.8,T);P=m3(PM,topo,s);P[1]+=Math.sin(s*PI)*.12;R=mixR(RM,R1,sv(.05,.72,T));if(T>.8){const q=(T-.8)/.38;P=m3(topo,fundo,cl(q*q,0,1.15))}o.solto=T>.9;if(T>1.25)o.some=1}
   if(A.k=='solta'){const b=B3[S.boat],e=olhoB(),z=e[2]+adiante(.5+FB().porte*.2),xb=A.s*forDaBorda(T),n=A.t1?T-A.t1:0,f=n>0?n*n*.9*Math.max(.7,comp)+n*.25:0,q=mundo([xb,0,z+f*A.d]),w=FP.agua(q[0],q[2]).y,frente=nor([Rb[6]*A.d,0,Rb[8]*A.d]),R1=[...frente,0,1,0,...cruz(frente,[0,1,0])],s=sv(0,.9,T);
     const Pa=[q[0],A.alto&&!A.t1?Math.max(w-.1,mundo([xb,alturaBorda()+A.y,z])[1]):w-.02-comp*m.pega.h*.35-(n>0?n*n*.42+(A.alto?.12:0):0),q[2]];
     P=m3(PM,Pa,s);if(!A.alto)P[1]+=Math.sin(s*PI)*.1;let R2=R1;if(A.alto&&!A.t1)R2=mul(R1,RZ(-.5*sv(.75,1.2,T)));if(n>0)R2=mul(R1,RZ(-.42*sv(0,.7,n)));R=mixR(RM,R2,s);o.ag=w;o.solto=A.alto?T>.75:T>2;if(!d.item&&!m.duro){const v=T<1?0:T<2?(T-1)*.6:1.2;j.amp=.02+.13*v;j.fase=uy*4+T*T*3.2*v}}}
  if(fase=='fim'){o.some=1;o.solto=1}
  // mãos: o ponto da barriga onde encosta e o giro da mão em volta dele
  if(modo=='m'||modo=='b'){const k=!o.solto&&(fase!='vai'||aco.k!='guarda'||aco.t<.9),sai=fase=='fim'?sv(0,.4,t):o.solto?sv(0,.35,fase=='vai'?(aco.k=='solta'?aco.t-(aco.alto?.75:2):aco.t-.9):1):0,f=Math.sin(g)*Math.sign(Math.cos(g)||1),h0=Math.asin(cl(f,-1,1));hy=h0;const Mh=fase=='vai'&&aco.k!='desce'?R:mul(B,mul(RX(p*.75),RY(h0)));
   if(modo=='m')o.maos.push({c:arr0(),w:V.add(P,mv(R,[0,m.pega.y*comp,0])),R:Mh,e:fase=='vai'&&aco.k!='desce'?[.2+.3*sv(0,.5,aco.t),-.6,.16+.12*sv(0,.5,aco.t)]:[.2,-.62,.12],s:1,sai});
   else{lado+=((C[0]*R[0]+C[1]*R[1]+C[2]*R[2]>=0?1:-1)-lado)*.16;for(const s of[1,-1]){const u=(s*lado+1)/2,x=mi(-.24,.2,u),y=mi(arr[1].y,arr[0].y,u);o.maos.push({c:u>.5?arr[0]:arr[1],w:V.add(P,mv(R,[x*comp,y*comp-.0,0])),R:Mh,e:[s*.34,-.62,.1],s,sai})}}
   // para devolver à água, a mão passa para as costas dele e o braço vai por cima da borda
   if(fase=='vai'&&aco.k=='solta'&&!aco.alto){const s=sv(.25,.85,aco.t),n=o.maos.length;o.maos.forEach((q,i)=>{const x=n<2?0:(i?-.2:.22)*comp;q.w=m3(q.w,V.add(P,V.add(mv(R,[x,0,0]),[0,m.pega.h*comp*.75,0])),s);q.R=mixR(q.R,mul(B,mul(RY(q.s*.25),RX(2.5))),s);q.e=m3(q.e,[q.s*.36,-.5,.3],s)})}
   if(o.pre!=null&&o.pre<1)for(const q of o.maos)q.sai=1-o.pre}
  else if(modo=='c'){const sai=fase=='vai'?sv(0,.4,aco.t):fase=='fim'?1:fase=='sobe'?1-sv(.2,.9,t):0;for(const s of[1,-1]){const x=s*.17*comp,q=corpo2(x/comp*(Math.cos(g)>=0?1:-1)),w=V.add(P,V.add(mv(B,[x*Math.max(.35,Math.abs(Math.cos(g))),q.h*comp*.5,0]),mv(B,[0,0,q.w*comp*.75])));o.maos.push({c:{w:.09,h:.12},w,R:mul(B,mul(RX(2.25),RY(0))),e:[s*.36,-.6,.15],s,sai,cima:1})}}
  else{const s=ang||1,b=B3[S.boat],hz=olhoB()[2]+adiante(.42+FB().porte*.2),w=mundo([s*(hbf(b,hz)-.02),shf(b,hz)+.1,hz]),sai=fase=='vai'?sv(0,.5,aco.t):fase=='fim'?1:fase=='sobe'?1-sv(.1,.7,t):0;if(FB().porte<2)o.maos.push({c:{w:.004/d.comp,h:.008/d.comp},w,R:mul(B,RY(.5)),e:[s*.2,-.62,.1],s:1,sai});if(!sai)o.lider=[w,V.add(P,mv(R,[m.boca[0]*comp,m.boca[1]*comp,0]))]}
  // no barco com guincho, é o cabo que leva o peixe enorme até a borda
  if(modo=='c'&&FB().gui&&fase=='vai'&&!o.solto){const q=V.add(P,mv(R,[-.05*comp,m.pega.h*comp*.8,0]));o.lider=[V.add(q,[0,6,0]),q]}
  o.P=V.sub(P,mv(R,[(modo=='m'||modo=='b')&&fase!='vai'?0:0,0,0]));o.R=R;if(modo=='m'||modo=='b'||modo=='c'){const k=fase=='vai'&&aco.k=='guarda'?1-sv(.1,.7,aco.t):fase=='vai'?1-sv(0,.8,aco.t):1;const v=mv(R,[cx*comp*k*Math.abs(Math.cos(g)),cy*comp*k,0]);o.P=V.sub(P,v);for(const q of o.maos)if(!q.cima)q.w=V.sub(q.w,v)}
  return ult=o}
 let c0=null,c1=null;const arr0=()=>{if(c0!=m){c0=m;c1=corpo(m,0)}return c1};const cor2=new Map();let c2=null;function corpo2(x){if(c2!=m){c2=m;cor2.clear()}const k=Math.round(x*20);let v=cor2.get(k);if(!v)cor2.set(k,v=corpo(m,k/20));return v}

 // ---------- Desenho em 3D (as duas imagens) ----------
 let gls=null,vaos={},maos=[];const vao=(fer,k,f)=>{const gl=FP.ctx.gl;if(gls!=gl){gls=gl;vaos={};maos=[]}if(!vaos[k]){const a=f();vaos[k]={v:fer.vao(a),n:a.length/12};
  // cada grossura de peixe tem a sua mão, e cada espécie o seu rabo no balde: guarda só os últimos, para a memória da TV não crescer a cada captura
  if(k[0]=='m'||k[0]=='r'){vaos[k].b=gl.getParameter(gl.ARRAY_BUFFER_BINDING);maos.push(k);if(maos.length>12){const q=maos.shift(),o=vaos[q];gl.deleteVertexArray(o.v);gl.deleteBuffer(o.b);delete vaos[q]}}}return vaos[k]};
 // antes: 1 na passada que ainda respeita o barco e a água, 0 depois que a frente é limpa
 function desenha(fer,U,antes){U0=U;if(antes){noDeck(fer,U);cacareco(fer,U)}if(!on()||!m){ult=null;caixa2=null;return}
  // cadeia: no convés, na água e nas animações o barco pode tampar o peixe. Na mão, não
  const tras=modo=='c'||modo=='a'||fase=='vai'&&aco.k!='desce';if(antes)calcula(U);if(!ult||!!antes!=!!tras)return;const o=ult,cb=luz(U),x={lit:U.lit.map((v,i)=>v*1.22+cb[i]*.9)};
  for(const q of o.maos){if(q.sai>=1)continue;mao(fer,U,q,x)}
  if(o.lider)fio(fer,o.lider[0],o.lider[1],x,modo=='c'?3:1);
  if(o.ch&&fase!='fim'&&!o.some)sombra(U,m,o.R,o.P,d.comp,o.j,piso(B3[S.boat],lugarGrande()[2])+.018,fase=='vai'?sv(0,.4,aco.t):fase=='sobe'?1-sv(.5,1,t/dura()):0);
  if(!o.some&&!des2)PEIXE3D.desenha(FP.ctx,U,m,o.R,o.P,d.comp,o.j,{mol,fr,cabo:cb,ag:o.ag==null?null:o.ag,cor:U.w0});marcaTela(U)}
 // sombra no chão do barco: o mesmo corpo achatado na altura y do convés, em pontos alternados. some: 1 não desenha
 function sombra(U,M,R,P,comp,j,y,some=0){if(some>.6)return;const Rb=eixos(),o=mundo([0,0,0]),v=V.sub(P,o),up=[Rb[3],Rb[4],Rb[5]],h=V.dot(v,up),ch=q=>{const k=V.dot(q,up);return q.map((a,i)=>a-up[i]*k*.97)};PEIXE3D.desenha(FP.ctx,U,M,[...ch(R.slice(0,3)),...ch(R.slice(3,6)),...ch(R.slice(6,9))],V.add(P,up,y-h+.03*comp),comp,j,{sombra:1})}
 // o retângulo do peixe na tela: o que a imagem pinta por cima (gaivota) não passa na frente dele
 function marcaTela(U){const o=ult,C=U.C;let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const x of[m.caixa[0],m.caixa[1]])for(const y of[m.caixa[2],m.caixa[3]]){const q=V.sub(V.add(o.P,mv(o.R,[x*d.comp,y*d.comp,0])),U.cp),z=C[6]*q[0]+C[7]*q[1]+C[8]*q[2];if(z<.1)continue;const X=(C[0]*q[0]+C[1]*q[1]+C[2]*q[2])/(z*U.ft*U.asp),Y=(C[3]*q[0]+C[4]*q[1]+C[5]*q[2])/(z*U.ft);a=Math.min(a,X);b=Math.max(b,X);c=Math.min(c,Y);e=Math.max(e,Y)}caixa2=b>a&&!o.some?[(a*.5+.5)*U.R[0],(.5-e*.5)*U.R[1],(b-a)*.5*U.R[0],(e-c)*.5*U.R[1]]:null}
 // o peixe batendo no convés, antes de a mão pegar
 function pose(c){const b=B3[S.boat],sp=SP[c.sp],M=PEIXE3D.apronta(sp,false)&&PEIXE3D.de(sp,false);if(!M)return null;const w=c.comp*Math.min(M.pega.w,M.pega.h)*.9,z=b.eye[2]+FB().zd,cabe=c.comp<b.b*1.5,y=(cabe?.35:1.2)*(c.lado||1)+Math.sin(c.rot)*.22,x=[Math.cos(y)*(c.lado||1),c.y>0?Math.sin(c.rot)*.35:0,Math.sin(y)*(c.lado||1)],X=nor(x),Z=[0,1,0],Y=nor(cruz(Z,X)),zz=cruz(X,Y);return{M,p:[c.x,piso(b,z)+.03+w+c.y,z],R:[...X,...Y,...zz]}}
 function noDeck(fer,U){const c=PESCA.conves;if(!c||jeito(c.kg)=='a')return;const q=pose(c);if(!q)return;const Rb=eixos(),f=Math.exp(-c.t*.35),R=mul(Rb,q.R),P=mundo(q.p),j={amp:(c.y>0?.24:.05)*f+.02,fase:G.t*(9+14*f),curva:c.y>0?.5*f*Math.sin(G.t*13):0,cai:0,resp:.08*Math.max(0,Math.sin(G.t*6)),pt:Math.sin(G.t*20)*f};sombra(U,q.M,R,P,c.comp,j,piso(B3[S.boat],q.p[2])+.018);PEIXE3D.desenha(FP.ctx,U,q.M,R,P,c.comp,j,{mol:1,fr:1,cabo:luz(U)})}
 const noConves=()=>{const c=PESCA.conves;return!!c&&(jeito(c.kg)=='a'||PEIXE3D.apronta(SP[c.sp],false))};
 function fio(fer,a,b,x,e=1){const v=V.sub(b,a),l=Math.hypot(...v)||1,y=v.map(k=>k/l),X=nor(cruz(y,[0,0,1])),Z=cruz(X,y);fer.pinta(vao(fer,'fio',()=>{const k=meshKit();k.tube([0,0,0],[0,1,0],.004,'#e8efe8',0,4);return new Float32Array(k.V)}),[...X.map(k=>k*e),...y.map(k=>k*l),...Z.map(k=>k*e)],a,x)}

 // ---------- A mão ----------
 // origem na barriga do peixe; x ao longo dele, y para cima, z para quem olha. Os dedos abraçam a elipse w por h por trás e o polegar pela frente
 const PELE=['#f2c79a','#cf9566','#ffe0bd','#ebbb8c'],LUVA=['#9a6a3a','#6f4a28','#b98a52','#8f6134'],MANGA='#d24a3c',MANG2='#a5342b';
 // luz macia: cada ponto usa a média dos lados que se encontram ali, menos em quina viva
 function macia(V,q=.3){const m=new Map(),ch=i=>(Math.round(V[i]*5e3)+3e4)*4e9+(Math.round(V[i+1]*5e3)+3e4)*6e4+Math.round(V[i+2]*5e3)+3e4;for(let i=0;i<V.length;i+=12){const k=ch(i);let l=m.get(k);if(!l)m.set(k,l=[]);l.push(V[i+3],V[i+4],V[i+5])}const o=new Float32Array(V);for(let i=0;i<V.length;i+=12){const l=m.get(ch(i)),a=V[i+3],b=V[i+4],c=V[i+5];let x=0,y=0,z=0;for(let j=0;j<l.length;j+=3){const d=l[j]*a+l[j+1]*b+l[j+2]*c;if(Math.abs(d)<q)continue;const s=d<0?-1:1;x+=l[j]*s;y+=l[j+1]*s;z+=l[j+2]*s}const n=Math.hypot(x,y,z)||1;o[i+3]=x/n;o[i+4]=y/n;o[i+5]=z/n}return o}
 function malhaMao(w,h,luva){const k=meshKit(),c=luva?LUVA:PELE,cone=(p,q,r0,r1,cor,n=6,tampa)=>{const e=nor(V.sub(q,p)),a=Math.abs(e[1])<.9?[0,1,0]:[1,0,0],u=nor(cruz(a,e)),v=cruz(e,u),P=(o,s,r)=>[0,1,2].map(j=>o[j]+(u[j]*Math.cos(s)+v[j]*Math.sin(s))*r);for(let i=0;i<n;i++){const s=i/n*2*PI,f=(i+1)/n*2*PI;k.quad(P(p,s,r0),P(q,s,r1),P(q,f,r1),P(p,f,r0),Array.isArray(cor)?cor[i<n/2?0:1]:cor);if(tampa)k.tri(q.map((x,j)=>x+e[j]*r1*.7),P(q,s,r1),P(q,f,r1),k.C(Array.isArray(cor)?cor[0]:cor),0,[[0,0],[0,0],[0,0]])}};
  const gordo=1+(luva?.16:0),
   // peixe miúdo é seguro na ponta dos dedos: a palma fica mais embaixo
   dy=.036*(1-sv(.018,.045,h)),pt=(a,f)=>{const W=w+.0095*gordo,H=h+.0095*gordo;return[0,h-H*Math.cos(a),f*W*Math.sin(a)]},anda=(x,s0,len,f,n,inc=0)=>{const o=dy>.004?[[x*1.05,-dy-.008,f*.01]]:[];let a=0,s=0,ult=pt(0,f);let prox=s0,i=o.length;while(i<=n&&a<PI*.98){const b=a+.02,q=pt(b,f);s+=Math.hypot(q[1]-ult[1],q[2]-ult[2]);a=b;ult=q;if(s>=prox){o.push([x+inc*i,q[1],q[2]]);i++;prox+=len/n}}while(o.length<=n){const u=o[o.length-1]||[x,0,0];o.push([u[0],u[1]+len/n*.9,u[2]*.96])}return o};
  const alto=cl(h*(dy>.004?1.5:2.1),.022,.088);
  [-.031,-.0105,.0105,.03].forEach((x,i)=>{const L=alto*[.86,1,.97,.78][i],q=anda(x,.013,L,-1,3);const r=[.0108,.0104,.0096,.0084].map(v=>v*gordo);for(let s=0;s<3;s++)cone(q[s],q[s+1],r[s],r[s+1],i%2?c[0]:c[3],8,s==2)});
  {const L=cl(h*(dy>.004?1.1:1.7),.016,.058),q=anda(.026,.012,L,1,2,-.011),r=[.0118,.0108,.0088].map(v=>v*gordo);for(let s=0;s<2;s++)cone(q[s],q[s+1],r[s],r[s+1],c[0],8,s==1);if(!luva){const a=q[2],b=q[1],e=nor(V.sub(a,b)),z=.0088;if(alto>.03)k.quad([a[0]-.0045,a[1]-.009,a[2]+z],[a[0]+.0045,a[1]-.009,a[2]+z],[a[0]+.004,a[1]+.002,a[2]+z*.9],[a[0]-.004,a[1]+.002,a[2]+z*.9],c[2])}}
  // palma: anéis do punho até embaixo do peixe
  const an=[[-.078,.026,.019,0],[-.058,.03,.02,0],[-.036,.038,.021,.001],[-.016,.041,.0205,.001],[-.0045,.037,.0165,0]].map(a=>[a[0]-dy,...a.slice(1)]),N=9,z0=Math.min(w,.02)*.15,Q=([y,rx,rz,z],s)=>[Math.cos(s)*rx*gordo,y,Math.sin(s)*rz*gordo+z+z0*(1+(y+dy)/.08)];for(let i=0;i<4;i++)for(let j=0;j<N;j++){const s=j/N*2*PI,f=(j+1)/N*2*PI;k.quad(Q(an[i],s),Q(an[i+1],s),Q(an[i+1],f),Q(an[i],f),i==1&&j%3==1?c[1]:c[0])}for(let j=0;j<N;j++){const s=j/N*2*PI,f=(j+1)/N*2*PI;k.tri([0,-.001-dy,z0],Q(an[4],s),Q(an[4],f),k.C(c[1]),0,[[0,0],[0,0],[0,0]])}
  // base do polegar e nós dos dedos
  cone([.029,-.05-dy,.008],[.027,-.014-dy*.9,Math.min(w,.03)*.4+.012],.0145*gordo,.013*gordo,[c[0],c[1]],7);for(const x of[-.031,-.0105,.0105,.03])cone([x,-.02-dy,-.011],[x,-.007-dy,-.013-w*.12],.0105*gordo,.0098*gordo,[c[1],c[0]],5);
  if(luva)k.tube([0,-.09,0],[0,-.068,0],.034,LUVA[1],0,9);return macia(k.V)}
 // antebraço de altura 1, do punho para baixo: pele, punho da manga e manga
 function malhaBraco(){const k=meshKit(),an=[[0,.0245,'#f2c79a'],[-.1,.027,'#f2c79a'],[-.2,.031,'#cf9566'],[-.2,.041,MANG2],[-.25,.044,MANGA],[-.6,.052,MANGA],[-1,.06,MANG2]],N=9;for(let i=0;i<an.length-1;i++)for(let j=0;j<N;j++){const s=j/N*2*PI,f=(j+1)/N*2*PI,P=(a,t)=>[Math.cos(t)*a[1],a[0],Math.sin(t)*a[1]*.86];k.quad(P(an[i],s),P(an[i+1],s),P(an[i+1],f),P(an[i],f),i==4&&j%3==0?MANG2:an[i][2])}return macia(k.V)}
 function mao(fer,U,q,x){const C=U.C,w=cl(Math.round(q.c.w*(q.cima?1:d.comp)/.004)*.004,.002,.11),h=cl(Math.round(q.c.h*(q.cima?1:d.comp)/.006)*.006,.008,.2),lv=S.gear.luvas?1:0,k='m'+w.toFixed(3)+h.toFixed(3)+lv,M=vao(fer,k,()=>malhaMao(w,h,lv)),e=V.add(U.cp,mv(C,q.e));let W=q.w,R=q.R;
  // saindo: a mão desce para o cotovelo e some embaixo da tela
  if(q.sai>0)W=m3(W,V.add(U.cp,mv(C,[q.e[0]*1.2,-.95,.35])),q.sai);
  if(q.s<0)R=[-R[0],-R[1],-R[2],R[3],R[4],R[5],R[6],R[7],R[8]];fer.pinta(M,R,W,x);
  const pu=V.add(W,mv(R,[0,-.074-.036*(1-sv(.018,.045,h)),0])),v=V.sub(pu,e),l=Math.hypot(...v)||1,y=v.map(n=>n/l),X=nor(cruz(y,[C[6],C[7],C[8]])),Z=cruz(X,y);fer.pinta(vao(fer,'braco',malhaBraco),[...X,...y.map(n=>n*l),...Z],pu,x)}

 // ---------- Balde, cooler, caixa térmica, geladeira e porão no convés ----------
 let tampa=0,onda=0;const ALT=[.25,.3,.42,.62,.13],alturaB=()=>ALT[BALDE.nivel(S)]-.03;
 // o balde vermelho de tirar água vai junto com todos
 function baldinho(k,x,z,s=.72){const N=10,P=(t,r,y)=>[x+Math.cos(t)*r*s,y*s,z+Math.sin(t)*r*s];for(let j=0;j<N;j++){const a=j/N*2*PI,e=(j+1)/N*2*PI;k.quad(P(a,.095,0),P(e,.095,0),P(e,.13,.25),P(a,.13,.25),'#d8463a');k.quad(P(a,.09,.02),P(e,.09,.02),P(e,.122,.25),P(a,.122,.25),'#8f2c26');k.tri(P(0,0,.02),P(a,.09,.02),P(e,.09,.02),k.C('#7a241f'),0,[[0,0],[0,0],[0,0]])}k.ring(x,.25*s,z,.13*s,.008,'#ff8a78','y')}
 function gelo(k,x0,z0,x1,z1,y){k.quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],'#cfeaf2');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<16;i++){const x=mi(x0+.03,x1-.03,r()),z=mi(z0+.03,z1-.03,r()),a=.014+r()*.012;k.box(x-a,y-.01,z-a,x+a,y+.012+r()*.01,z+a,i%3?'#e8f7fb':'#b5dbe8')}}
 const oco=(k,X,H,Z,e,cor,dentro)=>{for(const[a,b,c,f]of[[-X,-Z,X,-Z+e],[-X,Z-e,X,Z],[-X,-Z,-X+e,Z],[X-e,-Z,X,Z]])k.box(a,0,b,c,H,f,cor);k.quad([-X+e,.02,-Z+e],[-X+e,.02,Z-e],[X-e,.02,Z-e],[X-e,.02,-Z+e],dentro)};
 const DIM=[0,[.22,.3,.15,.025],[.35,.42,.21,.035],[.3,.62,.25,.04],[.46,.13,.36,.05]];
 function caixa(n){const k=meshKit(),[X,H,Z,e]=DIM[n];
  if(n==1){oco(k,X,H-.02,Z,e,'#2f7fb8','#dfeaec');k.box(-X-.004,H*.55,-Z-.004,X+.004,H*.72,Z+.004,'#f2f6f4');k.box(-X-.004,0,-Z-.004,X+.004,.03,Z+.004,'#1d5a88');gelo(k,-X+e,-Z+e,X-e,Z-e,H-.07);baldinho(k,X+.13,0)}
  if(n==2){oco(k,X,H-.02,Z,e,'#e4e8e2','#cfd9d8');for(const x of[-X-.012,X])k.box(x,H*.5,-.07,x+.012,H*.62,.07,'#3a4a52');k.box(-X-.004,.05,-Z-.004,X+.004,.1,Z+.004,'#2f7fb8');for(const x of[-.2,.16])k.box(x,H-.09,-Z-.014,x+.04,H,-Z,'#2a363c');gelo(k,-X+e,-Z+e,X-e,Z-e,H-.08);baldinho(k,X+.13,-.04)}
  if(n==3){oco(k,X,H-.03,Z,e,'#dfe6e6','#b9c6c8');k.box(-X+.05,.05,-Z-.006,X-.05,.2,-Z,'#56666e');for(let i=0;i<5;i++)k.box(-X+.06,.065+i*.027,-Z-.01,X-.06,.076+i*.027,-Z-.004,'#8fa0a6');k.box(X-.12,H-.13,-Z-.008,X-.08,H-.1,-Z,'#5fd06a');k.box(-X+.06,H-.14,-Z-.008,-X+.18,H-.09,-Z,'#24343c');gelo(k,-X+e,-Z+e,X-e,Z-e,H-.12);baldinho(k,X+.13,-.06)}
  if(n==4){oco(k,X,H,Z,e,'#b07a48','#2a3438');gelo(k,-X+e,-Z+e,X-e,Z-e,H-.06);baldinho(k,X+.14,-.1)}return new Float32Array(k.V)}
 // a tampa gira na dobradiça de trás; a origem dela é a dobradiça
 function malhaTampa(n){const k=meshKit(),[X,,Z]=DIM[n],q=[0,['#f2f6f4','#2f7fb8'],['#f0f3ee','#d23f36'],['#eef3f2','#8fa0a6'],['#c48a54','#7a4e2c']][n];k.box(-X-.012,-.022,-2*Z-.012,X+.012,.026,.012,q[0]);if(n==1){k.tube([-.09,.055,-Z],[.09,.055,-Z],.011,q[1]);for(const x of[-.09,.09])k.tube([x,.02,-Z],[x,.055,-Z],.01,q[1])}if(n==2)k.box(-X+.05,.026,-2*Z+.05,X-.05,.034,-.05,'#dfe5e0');if(n==3){k.box(-.12,-.005,-2*Z-.03,.12,.015,-2*Z-.012,q[1])}if(n==4){for(let i=1;i<5;i++)k.box(-X+i*2*X/5-.006,.026,-2*Z,-X+i*2*X/5+.006,.03,0,q[1]);k.ring(0,.05,-Z*1.7,.04,.008,'#c3ced2')}return new Float32Array(k.V)}
 function lugarDoBalde(){const b=B3[S.boat],o=LOOSE.list.find(o=>o.k=='balde');return o?[o.x,piso(b,o.z)+.01,o.z,o.a]:[.24,b.fy,b.eye[2]+1.3,0]}
 // chamado pelo LOOSE.reset: o que é grande não escorrega e fica encostado na borda
 function arruma(l){const o=l.find(o=>o.k=='balde'),n=BALDE.nivel(S),b=B3[S.boat];if(!o||!n)return;o.r=[0,.27,.4,.42,.55][n];const so=FB().solto;if(so&&so.parado){if(n>1){[o.x,o.z]=so.parado;o.fixo=1}return}if(so){o.a=PI/2;o.r=.2;return}if(n==1&&FB().remo)o.x=.2;if(n>=2){const z=o.z+(!FB().remo?.15:-.12)-(n>2?.35:0);o.fixo=1;o.z=z;o.x=Math.max(0,hbf(b,z)*.86-DIM[n][0]-(n<4?.26:.32));
  // no bote a caixa vai de comprido, entre o banco e quem pesca
  if(FB().remo){o.a=PI/2;o.x=.17;o.r=.27}}}
 const malhaItem=n=>caixa(n),peca=()=>{const n=BALDE.nivel(S);return n?'guarda'+n:'balde'};
 // tampa, água do balde e rabos de peixe para fora
 const rabos=new Map();
 function malhaRabo(sp){const k=meshKit(),c=sp.a.c||['#8fa0a6'],h=x=>x&&x.length==4?'#'+x[1]+x[1]+x[2]+x[2]+x[3]+x[3]:x,a=h(c[0]),b=h(c[2]||c[0]),f=h(c[3]||c[1]||c[0]),N=6,an=[[-.12,.03,.05],[0,.026,.042],[.08,.012,.017]];for(let i=0;i<2;i++)for(let j=0;j<N;j++){const s=j/N*2*PI,e=(j+1)/N*2*PI,P=(q,t)=>[Math.sin(t)*q[2],q[0],Math.cos(t)*q[1]];k.quad(P(an[i],s),P(an[i+1],s),P(an[i+1],e),P(an[i],e),s<PI*.95?a:b)}for(const s of[1,-1]){k.tri([0,.06,0],[s*.075,.19,0],[s*.012,.125,0],k.C(f),0,[[0,0],[0,0],[0,0]]);k.tri([0,.06,0],[s*.012,.125,0],[0,.12,0],k.C(f),0,[[0,0],[0,0],[0,0]]);k.tri([s*.075,.19,0],[s*.05,.172,0],[s*.012,.125,0],k.C(mix(f,INK,.3)),0,[[0,0],[0,0],[0,0]])}return new Float32Array(k.V)}
 function cacareco(fer,U){if(!LOOSE.list.length||G.st=='menu'&&!S.balde.length)return;const n=BALDE.nivel(S),l=lugarDoBalde(),Rb=eixos(),Ro=mul(Rb,RY(l[3]||0));
  if(n){const[,H,Z]=DIM[n],a=-1.75*tampa;fer.pinta(vao(fer,'tampa'+n,()=>malhaTampa(n)),mul(Ro,RX(-a)),V.add(mundo(l),mv(Ro,[0,H+.012,Z])))}
  else{let a=S.balde;if(d&&(fase!='vai'||aco.k!='guarda'||aco.t<1.1))a=a.filter(f=>f!=(d.item||fase=='vai'&&d.novo));if(a.length||onda>0){fer.pinta(vao(fer,'agua',()=>{const k=meshKit(),N=12;for(let j=0;j<N;j++){const s=j/N*2*PI,e=(j+1)/N*2*PI;k.tri([0,0,0],[Math.cos(s)*.117,0,Math.sin(s)*.117],[Math.cos(e)*.117,0,Math.sin(e)*.117],k.C('#3f8a94'),5,[[0,0],[1,0],[1,1]])}return new Float32Array(k.V)}),mul(Ro,mul(RX(onda*.35*Math.sin(G.t*13)),RZ(onda*.3*Math.sin(G.t*11+1)))),V.add(mundo(l),mv(Ro,[0,.19,0])),{bail:.04});
    a.slice(-4).forEach((f,i,q)=>{const s=cl(Math.cbrt(f.kg/.6),.45,1.6),an=i/q.length*6.28+1,r=mul(Ro,mul(RY(an),RZ(-.3-.12*i)));fer.pinta(vao(fer,'r'+f.id,()=>malhaRabo(SP[f.id])),r.map(v=>v*s),V.add(mundo(l),mv(Ro,[Math.cos(an)*.045,.17+.05*s,-Math.sin(an)*.045])))})}}}

 // ---------- Faixa com os dados e os botões ----------
 {const s=document.createElement('style');s.textContent=`#mao{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:min(980px,calc(100vw - 20px));display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 18px;align-items:center;padding:10px 16px 12px;z-index:3;font-size:19px}#mao[hidden]{display:none}
#mao h2{margin:0;font-size:30px;line-height:1.05;display:inline}#mao .tag{margin-left:8px;vertical-align:4px}#mao p{margin:2px 0 0}#mao .st{font-size:22px}#mao .cu{font-size:18px;line-height:1.15;color:var(--mute)}#mao .new{background:var(--sun);padding:1px 8px;margin-right:8px;box-shadow:0 0 0 2px var(--k)}
#mao .bt{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;max-width:430px}#mao .bt button{font-size:20px}#mao .bt .p{font-size:17px;padding-inline:9px;min-width:44px}#mao .bt i{flex-basis:100%;height:0}
#mao2{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:2;background:var(--sea);padding:22px 26px;box-shadow:0 0 0 4px var(--k)}#mao2 canvas{display:block}#flash{position:fixed;inset:0;background:#fff;pointer-events:none;z-index:4;opacity:0}
@media(min-width:761px){body.namao #toast{top:10px;gap:6px}}body.namao #dock,body.namao #remar,body.namao #hint,body.namao #act,body.namao #gear,body.namao #power{display:none!important}.fres{height:8px;background:#0002;box-shadow:0 0 0 2px var(--k);margin:5px 0 3px;max-width:190px}.fres i{display:block;height:100%}#card .gi{cursor:grab;touch-action:none}
@media(min-width:441px) and (max-width:760px),(max-height:560px){#mao .bt i{display:none}}@media(max-width:760px){#mao{grid-template-columns:1fr;font-size:17px;padding:8px 12px 10px;bottom:8px}#mao h2{font-size:26px}#mao .bt{justify-content:flex-start;max-width:none;gap:6px}#mao .bt button,#mao .bt .p{font-size:16px;padding:9px 7px}#mao .cu{font-size:16px}}@media(max-height:560px){#mao .cu{display:none}#mao h2{font-size:24px}#mao{bottom:6px;padding:6px 12px}#mao .bt{max-width:560px;gap:7px}#mao .bt button{font-size:17px;padding:6px 10px}}`;document.head.append(s);const a=document.createElement('section');a.id='mao';a.className='box';a.hidden=true;const f=document.createElement('div');f.id='flash';document.body.append(a,f)}
 const ESTR=n=>n+(n>1?' estrelas':' estrela')+' de 3';
 function linhas(o){const de=VIDA.destino(o.sp),L=[];if(o.fuga&&!o.fuga.lenda)L.push('Você já conhecia este: '+(o.fuga.n?'escapou '+(o.fuga.n>1?o.fuga.n+' vezes':'antes'):'você o soltou')+', com '+kgT(o.fuga.kg)+'.'+(o.fuga.a?' O seu anzol ainda estava na boca.':'')+(o.reg?' O registro da volta rendeu '+fmt(o.reg)+' moedas.':''));if(o.engoliu)L.push('Engoliu o anzol fundo. Solto assim, rende metade.');if(o.treino)L.push('Treino: ele volta para a água.');else if(de.txt&&!o.item)L.push(de.txt);
  if(!o.treino&&!o.item&&!de.solta&&!BALDE.cabe(S,o.kg))L.push('Não cabe '+BALDE.tipo(S).de+(BALDE.falta(S,o.kg)=='conta'?': está cheio.':o.kg>BALDE.tipo(S).kg?': aguenta até '+fmt(BALDE.tipo(S).kg)+' kg.':': pesa mais do que o espaço que sobrou.'));return L}
 // na balança, medido. Peixe que ficou na água, preso pelo líder, só dá para estimar
 const quanto=kg=>jeito(kg)=='a'?'cerca de '+kgT(Math.round(kg/10)*10)+' (estimado, ele não saiu da água)':kgT(kg);
 const medidas=o=>(o.c?VIDA.cmT(o.c)+', ':'')+quanto(o.kg)+', '+ESTR(o.st)+(o.item?', frescor '+Math.round(BALDE.fresco(o.item)*100)+'%':'');
 function monta(){const a=$('#mao'),o=d;a.hidden=true;$('#card').textContent='';a.textContent='';const e=el('div','',(o.neu?'<span class="new">Espécie nova</span>':o.rec?'<span class="new">Sua nova marca</span>':'')+'<h2>'+o.sp.n+(o.sh?' dourado':'')+'</h2><span class="tag r'+o.sp.r+'">'+RAR[o.sp.r]+'</span><p class="st">'+medidas(o)+'</p>'+(o.fuga&&o.fuga.lenda?'<p class="st">'+LENDAS.frase(o.fuga)+'</p>':'')+(!o.item&&!o.treino&&S.combo>1&&!VIDA.destino(o.sp).solta?'<p class="cu">Sequência x'+S.combo+': preço '+Math.round(Math.min(10,S.combo-1)*8)+'% maior.</p>':'')+linhas(o).map(l=>'<p class="cu">'+l+'</p>').join('')+'<p class="cu">'+o.sp.f+'</p>'),bt=el('div','bt');
  const L=opcoes(o);L.forEach((q,i)=>{const b=el('button',q.go?'go':'',q.t);b.disabled=!!q.nao;if(q.go)b.id='sell';b.onclick=()=>escolhe(i);if(q.anim=='solta')o.rot=()=>{b.textContent=opcoes(o)[i].t};bt.append(b)});if(L.length>1)bt.append(el('i'));const v=el('button','p','Desenho');v.setAttribute('aria-label','Trocar entre 3D e o desenho com a régua');v.onclick=e=>{sel(e);des2=!des2;v.textContent=des2?'3D':'Desenho';SND.click();tira2();if(des2)mostra2()};const f=el('button','p','Foto');f.onclick=e=>{sel(e);foto(o,g,p)};if(!o.treino)bt.append(v,f);else bt.append(v);a.append(e,bt)}
 // depois de um clique em 2D ou Foto, o teclado volta para a escolha principal
 const sel=e=>{const s=$('#sell');if(e.detail&&s)s.focus({preventScroll:true})};
 function mostra(){const a=$('#mao');a.hidden=false;const s=$('#sell');if(s)s.focus({preventScroll:true})}
 const tira2=()=>{const e=$('#mao2');if(e)e.remove()};
 function mostra2(){const c=regua(d),k=Math.max(1,Math.floor(Math.min(5,innerHeight*.42/c.height,(innerWidth-90)/c.width))),b=el('div');b.id='mao2';b.append(show(c,k));document.body.append(b)}
 // o desenho com a régua: um risco a cada 10 cm, do focinho à cauda
 function regua(o){const L=cl(34+o.comp*30,40,86),s=sprite(o.sp,L,!!o.sh)[0].cv,k=mk(s.width+8,s.height+15),x=k.getContext('2d');x.drawImage(s,4,0);const D=x.getImageData(0,0,k.width,s.height).data,cheio=i=>{for(let j=0;j<s.height;j++)if(D[(j*k.width+i)*4+3])return j;return-1};let a=0,b0=k.width-1;while(a<b0&&cheio(a)<0)a++;while(b0>a&&cheio(b0)<0)b0--;
  const y=s.height+4,n=Math.max(4,Math.min(60,Math.round(o.c/10)));x.fillStyle='#f4d48a';x.fillRect(a-2,y,b0-a+5,9);x.fillStyle='#7a5a2c';x.fillRect(a-2,y+8,b0-a+5,1);for(let i=0;i<=n;i++)x.fillRect(a+Math.round(i/n*(b0-a)),y,1,i%5?3:6);
  if(o.fuga&&o.fuga.a){x.fillStyle='#dfe8ea';const m=cheio(b0)+2;x.fillRect(b0+1,m,1,5);x.fillRect(b0-2,m+5,3,1);x.fillRect(b0-2,m+3,1,2);x.fillRect(b0+1,m-4,1,3)}return k}

 // ---------- Foto: no save fica só o ângulo, o tamanho e o lugar. O desenho é refeito no álbum ----------
 function foto(o,g,p){if(!o.item){o.ft=1;o.rot&&o.rot()}const a=S.foto[o.sp.id];const f=$('#flash');f.style.transition='none';f.style.opacity=.85;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .45s';f.style.opacity=0}));SND.dente(.6);if(a&&a.k>o.kg+1e-6){toast('O álbum já tem a foto de um maior: '+kgT(a.k)+'.');return}
  S.foto[o.sp.id]={g:+gira(g).toFixed(2),p:+p.toFixed(2),k:+(+o.kg).toPrecision(4),c:Math.round(o.c),sh:o.sh?1:0,l:VIDA.lugar(),h:+S.hour.toFixed(1),d:Date.now()};save();toast('Foto guardada no álbum.')}
 function fotoDe(sp){const f=S.foto[sp.id];if(!f)return null;const w=132,h=88,c=mk(w,h),x=c.getContext('2d'),fig=el('div'),n=f.h<5.5||f.h>19;fig.style.cssText='background:#f7f4e8;padding:8px 8px 6px;display:inline-block;box-shadow:0 0 0 3px var(--k);margin:8px 0;max-width:100%';x.fillStyle=n?'#14233a':'#9fd3e0';x.fillRect(0,0,w,h);x.fillStyle=n?'#0f3148':'#2f8fa8';x.fillRect(0,h*.58|0,w,h);x.fillStyle=n?'#1d4a63':'#58b3c4';for(let i=0;i<22;i++)x.fillRect(i*37%w,(h*.6|0)+i*11%(h*.38|0),6+i%5,1);const v=viva(c,2);v.style.height='auto';fig.append(v,el('div','',(f.c?VIDA.cmT(f.c)+', ':'')+kgT(f.k)+'<br><small>'+esc(f.l)+', '+VIDA.dT(f.d)+'</small>'));
  const anda=()=>{if(!fig.isConnected&&anda.n++>90)return;if(!PEIXE3D.apronta(sp,!!f.sh,96)){requestAnimationFrame(anda);return}const t=mk(w,h);PEIXE3D.tela(t,PEIXE3D.de(sp,!!f.sh,96),{g:f.g,p:f.p,zoom:.94});x.drawImage(t,0,0)};anda.n=0;requestAnimationFrame(anda);return fig}

 // canvas que continua sendo pintado: o show() da interface copia, este não
 const viva=(c,k)=>{c.style.cssText='width:'+c.width*k+'px;height:'+c.height*k+'px;max-width:100%;image-rendering:pixelated';return c};
 // ---------- Ficha: vista de lado, ou aparelho sem a primeira pessoa ----------
 function ficha(o){completa(o);G.modal='card';$('#veil').hidden=false;$('#sheet').hidden=true;$('#mao').textContent='';const C=$('#card');C.hidden=false;C.textContent='';const pic=el('div','pic');if(o.neu)pic.append(el('span','new','Espécie nova'));else if(o.rec)pic.append(el('span','new','Sua nova marca'));if(!o.item&&!o.treino&&!VIDA.destino(o.sp).solta){S.mao=item(o);save()}
  const w=212,h=124,c=mk(w,h),v=viva(c,Math.min(1.7,(Math.min(innerWidth,420)-30)/w));v.classList.add('gi');const rg=show(regua(o),1);{const q=regua(o),k=Math.min(3,170/q.height,(Math.min(innerWidth,420)-50)/q.width);rg.style.width=q.width*k+'px';rg.style.height=q.height*k+'px'}rg.hidden=true;rg.style.display='none';pic.append(v,rg);C.append(pic,el('h2','',o.sp.n+(o.sh?' dourado':'')),el('div','','<span class="tag r'+o.sp.r+'">'+RAR[o.sp.r]+'</span>'),el('p','st',medidas(o)));for(const l of linhas(o))C.append(el('p','',l));C.append(el('p','',o.sp.f));if(S.combo>1&&!o.item&&!o.treino&&!VIDA.destino(o.sp).solta)C.append(el('p','','Sequência x'+S.combo+': preço '+Math.round(Math.min(10,S.combo-1)*8)+'% maior.'));
  const bt=el('div','bt'),t0=performance.now();let a=-.4,b=.1,va=.9,pega=null,duas=false,lento=0,n=0,ant=t0,ul=0,vivo=1;
  opcoes(o).forEach((q,i)=>{const k=el('button',q.go?'go':'',q.t);if(q.anim=='solta')o.rot=()=>{k.textContent=opcoes(o)[i].t};if(q.go)k.id='sell';k.disabled=!!q.nao;k.onclick=()=>{if(!vivo||performance.now()-t0<450)return;vivo=0;S.mao=null;q.faz();if(q.anim=='guarda')SND.plop();else if(q.anim=='solta')SND.agua(.8);G.modal=null;$('#veil').hidden=true;C.hidden=true;save();hud();dock()};bt.append(k)});
  const tr=el('button','','Desenho');tr.onclick=()=>{duas=!duas;tr.textContent=duas?'3D':'Desenho';v.style.display=duas?'none':'';rg.hidden=!duas;rg.style.display=duas?'':'none';SND.click()};bt.append(tr);if(!o.treino){const f=el('button','','Foto');f.onclick=()=>foto(o,a,b);bt.append(f)}C.append(bt);$('#sell').focus({preventScroll:true});
  v.onpointerdown=e=>{pega=[e.clientX,e.clientY];va=0;try{v.setPointerCapture(e.pointerId)}catch(_){}};v.onpointermove=e=>{if(!pega)return;a+=(e.clientX-pega[0])*.012;b=cl(b+(e.clientY-pega[1])*.01,-1.2,1.2);pega=[e.clientX,e.clientY]};v.onpointerup=v.onpointercancel=()=>{pega=null};
  // aparelho lento demais para o 3D sem placa: o desenho gira encolhendo a largura e virando de lado
  const x=c.getContext('2d'),spr=sprite(o.sp,cl(30+o.sp.L*.75,40,86),!!o.sh);let M=null;const roda=n0=>{if(!vivo||C.hidden||!v.isConnected)return;requestAnimationFrame(roda);const dt=Math.min(.1,(n0-ant)/1000);ant=n0;if(performance.now()-cel<400){a+=(celx*.06-a)*lerp(dt,8);b+=(pt-b)*lerp(dt,8)}else{if(keys.arrowleft)a-=dt*2.4;if(keys.arrowright)a+=dt*2.4;if(keys.arrowup)b=cl(b-dt*2,-1.2,1.2);if(keys.arrowdown)b=cl(b+dt*2,-1.2,1.2);a+=va*dt}if(duas||n0-ul<(lento>16?90:32))return;ul=n0;
   if(!M&&lento<60){if(PEIXE3D.apronta(o.sp,!!o.sh))M=PEIXE3D.de(o.sp,!!o.sh)}
   if(M&&lento<60){const q=performance.now();PEIXE3D.tela(c,M,{g:a,p:b,zoom:.94,fr:o.item?BALDE.fresco(o.item):1,j:{amp:.05,fase:n0*.004,curva:0,cai:0,resp:.05*Math.max(0,Math.sin(n0*.003)),pt:Math.sin(n0*.004)*.5}});if(n++>2)lento=lento*.7+(performance.now()-q)*.3}
   else{const s=spr[Math.floor(n0/160)%4].cv,k=Math.min(2,w*.9/s.width,h*.9/s.height),q=Math.cos(a),lg=Math.max(.06,Math.abs(q));x.clearRect(0,0,w,h);x.imageSmoothingEnabled=false;x.save();x.translate(w/2,h/2);x.scale((q<0?-1:1)*lg*k,k);x.drawImage(s,-s.width/2,-s.height/2);x.restore()}};requestAnimationFrame(roda)}

 // ---------- Lista do balde e loja ----------
 const barra=f=>{const v=BALDE.fresco(f);return'<div class="fres" role="img" aria-label="Frescor '+Math.round(v*100)+'%"><i style="width:'+Math.round((v-BALDE.MIN)/(1-BALDE.MIN)*94+6)+'%;background:'+(v>.85?'#4fbf67':v>.62?'#ffd23f':'#ff7a5a')+'"></i></div>'};
 const conta=()=>S.balde.length+(S.balde.length==1?' peixe, ':' peixes, ')+kgT(BALDE.peso(S)||0);
 const ICO3=[['.kkkkkkkk.','kssssssssk','krrrrrrrrk','krrrrrrrrk','.krrrrrrk.','.krrrrrrk.','.kRrrrrRk.','..kRRRRk..','..kkkkkk..','..........'],['..kkkkkk..','.k......k.','kkkkkkkkkk','kwwwwwwwwk','kkkkkkkkkk','kbbbbbbbbk','kwwwwwwwwk','kbbbbbbbbk','kBBBBBBBBk','kkkkkkkkkk'],['..........','kkkkkkkkkk','kwwwwwwwwk','kkkkkkkkkk','kssksskssk','kssssssssk','kssssssssk','kbbbbbbbbk','kssssssssk','kkkkkkkkkk'],['kkkkkkkkkk','kwwwwwwwwk','kwwwwwwgwk','kkkkkkkkkk','kwsssssswk','kwsssssswk','kwSSSSSSwk','kwSkSkSSwk','kwSSSSSSwk','kkkkkkkkkk'],['..........','kkkkkkkkkk','knnnnnnnnk','kNwcwcwcNk','kNcwcwcwNk','kNwcwcwcNk','kNcwcwcwNk','knnnnnnnnk','kkkkkkkkkk','..........']],PC={k:INK,w:'#ffffff',r:'#ff5d4a',R:'#b8322a',s:'#c8d3d6',S:'#7c8f98',b:'#4a9fe8',B:'#1f4f96',g:'#4fbf67',n:'#a86a3c',N:'#5c3a22',c:'#8fe8ec'};
 const icone=n=>{const c=mk(10,10),x=c.getContext('2d');ICO3[n].forEach((l,y)=>[...l].forEach((k,i)=>{if(PC[k]){x.fillStyle=PC[k];x.fillRect(i,y,1,1)}}));return c};
 function peixes(vende){BALDE.passa(S,CLIMA.agora,BALDE.calor(E.id,S.hour));S.balde.slice().sort((a,b)=>BALDE.vale(b)-BALDE.vale(a)).forEach(f=>{const sp=SP[f.id],v=BALDE.paga(S,f),r=row(show(sprite(sp,26,f.sh)[0].cv,1.6),'<b>'+sp.n+(f.sh?' dourado':'')+'</b><p>'+(f.c?VIDA.cmT(f.c)+', ':'')+kgT(f.kg)+'</p>'+barra(f)+'<p>Vale '+fmt(v)+(v<f.p?' de '+fmt(f.p):'')+'.'+ECON.fala(f.id)+'</p>',vende?'Vender '+fmt(v):'Pegar na mão',()=>{const i=S.balde.indexOf(f);if(i<0)return;if(vende){BALDE.vende(S,i);SND.coin();save();render();dock()}else mostraItem(f)},false,false,vende);
   if(vende){const b=el('button','','Olhar');b.onclick=()=>mostraItem(f);r.append(b);r.style.gridTemplateColumns='auto minmax(0,1fr) auto auto'}})}
 function mostraItem(f){SND.click();close_();const o={sp:SP[f.id],q:f.q,sh:f.sh,kg:f.kg,c:f.c,p:BALDE.paga(S,f),item:f};if(fpOn()&&G.st!='idle')return ficha(o);if(fpOn()){const l=lugarDoBalde();o.de={p:[l[0],l[1]+.2,l[2]],R:[0,1,0,1,0,0,0,0,-1]}}pega(o)}
 // faixa de venda: aparece no alto da loja e no mapa quando há peixe guardado
 function vendas(){if(!S.balde.length)return;BALDE.passa(S,CLIMA.agora,BALDE.calor(E.id,S.hour));const v=BALDE.total(S);row(show(icone(BALDE.nivel(S)),4),'<b>'+BALDE.tipo(S).de[0].toUpperCase()+BALDE.tipo(S).de.slice(1)+': '+conta()+'</b><p>O preço é o da hora da pesca, menos o frescor perdido e o que a espécie baixou no mercado.'+ECON.recado()+'</p>','Vender tudo, '+fmt(v),()=>{duplo(-1);BALDE.vendeTudo(S);SND.coin();save();render();dock()},false,false,true)}
 function painel(B,ti){const T=BALDE.tipo(S);ti.textContent=T.n+': '+conta();B.append(el('p','','Cabem '+T.un+' peixes e '+T.kg+' kg. '+T.txt));if(!S.balde.length)B.append(el('p','','Está vazio. Depois de pescar, escolha "Guardar".'));else peixes(false);const b=el('button','go',S.balde.length?'Vender ou trocar '+T.o:'Ver outros na loja');b.onclick=()=>{SND.click();tab.loja='guardar';G.modal='loja';render()};B.append(b)}
 function loja(){const n=S.bcap|0;BALDE.TIPOS.forEach((T,k)=>{const meu=k==n,tem=k<=n,pode=FB().guarda>=k;row(show(icone(k),4),'<b>'+T.n+'</b><p>'+T.txt+'</p><p>'+T.un+' peixes, '+fmt(T.kg)+' kg.'+(pode?'':' Não cabe no barco de agora.')+'</p>',meu?pode?'Em uso':'Não cabe neste barco':tem?'Já tem melhor':fmt(T.cost),()=>{if(S.coins<T.cost||duplo(T.cost)||!BALDE.compra(S,k))return;SND.coin();LOOSE.reset();save();render()},tem||!pode||S.coins<T.cost,meu&&pode,!tem&&pode)});if(S.balde.length){$('#body').append(el('p','','<b>Peixes guardados</b>'));peixes(true)}}

 // ---------- Comandos ----------
 let dedos=new Map(),pin=0;
 function ponteiro(e,tipo){if(!on())return false;if(tipo=='down'){if(fase!='mao'){velo=fase=='vai'?2.4:1.8;return true}dedos.set(e.pointerId,[e.clientX,e.clientY]);pin=0;vg=vp=0}
  else if(tipo=='up'){dedos.delete(e.pointerId);pin=0}
  else{const a=dedos.get(e.pointerId);if(!a||e.pointerType=='mouse'&&!e.buttons){dedos.delete(e.pointerId);return true}const dx=e.clientX-a[0],dy=e.clientY-a[1];a[0]=e.clientX;a[1]=e.clientY;if(fase!='mao')return true;if(dedos.size>1){const q=[...dedos.values()],l=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);if(pin)tz=cl(tz*l/pin,.75,2.4);pin=l}else{const k=6.4/Math.min(innerWidth,1100)/(1+d.kg/60);if(!mexeu){mexeu=1;vg=0}g+=dx*k;p=cl(p+dy*k,-1.25,1.25);const w=1000/Math.max(8,e.timeStamp-(a[2]||e.timeStamp-16));vg=mi(vg,cl(dx*k*w,-9,9),.4);vp=mi(vp,cl(dy*k*w,-6,6),.4);a[2]=e.timeStamp}}return true}
 function teclas(dt){if(!on())return false;if(fase!='mao')return true;const s=1/(1+d.kg/50),x=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),y=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);if(x||y){mexeu=1;if(x)vg=mi(vg,x*2.6*s,lerp(dt,9));if(y)vp=mi(vp,y*2*s,lerp(dt,9))}return true}
 function roda(e){e.preventDefault();tz=cl(tz*Math.exp(-e.deltaY*.0012),.75,2.4)}
 // celular: x graus para o lado, y graus para cima. Gira o peixe da mão e o da ficha
 function inclina(x,y){cel=performance.now();celx=Math.sign(x)*Math.max(0,Math.abs(x)-1.5);pt=cl(-y*.035,-1.2,1.2)}
 const olha=()=>on()||G.modal=='card';
 addEventListener('wheel',e=>{if(on()&&e.target.tagName=='CANVAS')roda(e)},{passive:false});

 return{malhaMao,malhaBraco,pega,ficha,larga,quadro,desenha,ponteiro,teclas,inclina,olha,noConves,pose,jeito,regua,foto,fotoDe,painel,loja,vendas,arruma,peca,malhaItem,lugarDoBalde,opcoes,escolhe,item,
  get on(){return on()},get fase(){return fase},get d(){return d},get baixa(){return baixa},get caixa(){return caixa2},sente(){const l=fila;fila=[];return l},
  // o que a câmera fecha para o peixe pequeno encher a vista
  get zoom(){if(!on()||fase=='fim')return 1;if(fase=='vai')return aco.k=='desce'?fov:cl(.55+d.comp*.3+FB().porte*.03,.6,1);const w=m?(m.caixa[1]-m.caixa[0])*d.comp:.5;fov=innerHeight>innerWidth?1:modo=='m'?cl(.42+.5*w,.46,1):modo=='b'?1:cl(w/(modo=='c'?2.6:3.4),.5,1);return fov},
  acao:()=>{const n=S.balde.length;return(['Balde','Cooler','Caixa térmica','Geladeira','Porão'][BALDE.nivel(S)])+(n?' ('+n+')':'')},
  // para as fotos de teste: parado no tempo, andando q segundos por vez
  _dbg:{pula(q){velo=1;for(let i=0;i<8;i++)quadro(q/8);velo=0},ve:()=>({fase,t,modo,g,p,dist,agita}),poe(a,b,z){mexeu=1;vg=vp=0;g=a;p=b;if(z)tz=zo=z}}}})();
