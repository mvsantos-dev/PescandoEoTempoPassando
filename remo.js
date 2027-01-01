// Barco a remo: remos, âncora, encosto nas pedras, esteira e a troca entre remar e pescar.
// Aqui saem forças, em newtons; quem soma tudo e mexe o barco é o corpo rígido de casco.js.
// Os barcos a motor usam os mesmos comandos e passam por leme.js (LEME).
// A canoa (B3 com kp) usa um remo só, na mão: as contas dele ficam em "Remo de um lado só".
// O barco nunca sai da origem. Andar muda OFF (oceano.js), e tudo que está no mundo é deslocado para trás.
const NAV=(()=>{
 const LI=.62,LO=1.75,PA=LO-.26;                                  // do apoio ao punho, do apoio à ponta e do apoio ao meio da pá (m)
 const APOIO=[.66,.53,.3];                                        // forqueta, no barco (x muda de sinal no lado esquerdo)
 const CICLO=1.8,NAGUA=.45;                                       // duração de uma remada (s) e parte dela com a pá na água
 const AZ0=.64,AZ1=1.53,EL_AGUA=-.4,EL_AR=-.13;                   // giro da pá da proa para trás e altura dela, em radianos
 const K=100;                                                     // força da pá, em N por (m/s)²: ajuste do jogo, para o bote passar de 1 m/s
 const LIMITE=150;                                                // raio navegável em volta do ponto (m)
 const CABO=2,MOLA=120,SEGURA=170,ARRASTA=115;                    // cabo da âncora: folga (m) e rigidez (N/m). Fateixa pequena: força que ela aguenta e a que ainda faz depois de soltar do fundo (N), ajuste do jogo
 // a proa de cada barco a remo: onde o cabo puxa, de onde a âncora cai e onde ela descansa
 const PROA={cabo:[0,.55,2.4],cai:[0,0,2.4],fio:[0,.8,2.42],alvo:[.02,.42,1.95]},PROA_C={cabo:[0,.5,3.4],cai:[0,0,4],fio:[0,.69,3.72],alvo:[0,.2,2.98]},so=()=>B3[S.boat].kp!==undefined,proa=()=>so()?PROA_C:PROA;
 const sv=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},gira=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const novo=d=>({d,f:.93,act:0,az:AZ0,el:EL_AR,rl:1.3,lx:0,na:0,aj:0,forca:0,pos:[0,0,0],va:0});
 let lugar='',remo=false,e=0,anc=null,garra=false,T0=0,R=[novo(-1),novo(1)],andou=0,parou=0,rastro=0,Dc=99,antes='',avisou=false,ui=0,corpo=0;
 const pode=()=>FB().remo&&fpOn(),guia=()=>pode()||LEME.pode(),casco=()=>FP.barco||{h:0,w:0,vx:0,vz:0,wx:0,wz:0,zera(){}};

 // ---------- Entrada ----------
 // Mouse e toque: meio da tela rema com os dois, lados remam com um só. Arrastar rápido só olha.
 const dedos=new Map(),fv=document.getElementById('fv');
 fv.addEventListener('pointerdown',ev=>{if(!remo||G.modal||ev.button)return;const q=ev.clientX/innerWidth;dedos.set(ev.pointerId,{l:q<.66,r:q>.34,x:ev.clientX,y:ev.clientY,t:performance.now()-(ev.pointerType=='mouse'?999:0),olha:false})});
 fv.addEventListener('pointermove',ev=>{const p=dedos.get(ev.pointerId);if(p&&performance.now()-p.t<130&&Math.hypot(ev.clientX-p.x,ev.clientY-p.y)>14)p.olha=true});
 for(const t of['pointerup','pointercancel'])addEventListener(t,ev=>dedos.delete(ev.pointerId));
 addEventListener('blur',()=>{dedos.clear();for(const k of['a','d','w','s'])delete keys[k]});
 addEventListener('keydown',ev=>{if(ev.key.toLowerCase()=='r'&&!ev.repeat&&!ev.target.matches('textarea,input'))troca()});
 function comando(){const o={l:0,r:0,s:0};if(!remo||e<.9||G.modal||G.st!='idle')return o;
  if(keys.w)o.l=o.r=1;if(keys.a)o.l=1;if(keys.d)o.r=1;if(keys.s)o.s=1;let t=0;
  for(const p of dedos.values())if(!p.olha&&performance.now()-p.t>130){t=1;if(p.l)o.l=1;if(p.r)o.r=1}
  if(G.rema&&G.freia){o.s=1;return o}
  if(G.rema&&!t&&!dedos.size){const g=G.giro||0;o.l=clamp(1+(g+.22)*1.7,0,1);o.r=clamp(1-(g-.22)*1.7,0,1)}return o}

 // ---------- Sentar e levantar ----------
 // Na canoa quem pesca em pé se senta quando o peixe puxa (f.senta, em newtons) ou quando o mar deita demais o casco: em pé o mesmo puxão inclina quase o dobro. Aliviou, e pouco depois levanta.
 // Nenhum texto: vê-se o mundo baixar. v: 0 em pé, 1 sentado; s: o mesmo, com começo e fim macios. Ajuste do jogo
 const SENTA={v:0,q:0,t:0,get s(){const v=this.v;return v*v*(3-2*v)},passo(dt){const L=FB().senta;if(!L){this.v=this.q=0;return}const f=G.st!='fight'?0:PESCA.B?PESCA.B.T:G.F?G.F.T*45:0,r=Math.abs(FP.st.r);
  if(f>L||r>.17){if(!this.q)this.e=f>L?3:5;this.q=1;this.t=0}else if(f<25&&r<.09){if((this.t+=dt)>(this.e||2))this.q=0}else this.t=0;this.v=clamp(this.v+(this.q?dt/.6:-dt/1.1),0,1)}};

 // ---------- Remar ou pescar ----------
 function modo(x){if(x&&!guia()||x==remo||G.modal||G.st!='idle'&&!(G.st=='corrico'&&!FB().remo))return;remo=G.remo=x;G.rema=false;dedos.clear();SND.toc(1.2);if(!FB().remo){LEME.modo(x);return}if(x){R=so()?[novoC()]:[novo(-1),novo(1)];if(anc&&!avisou){avisou=true;toast('A âncora está na água. Olhe para ela na proa e aperte E para puxar.')}}}
 const nome=()=>so()?'o remo':'os remos';
 const troca=()=>{if(G.st!='idle'&&G.st!='corrico'&&guia()&&G.st!='menu')toast('Recolha a linha antes de '+(!FB().remo?'pegar o leme.':'pegar '+nome()+'.'));modo(!remo)};
 function ancora(){if(!FB().remo){LEME.ancora();return}garra=false;T0=0;const b=noMundo(proa().cai);if(anc){anc=null;SND.toc(2,2.3);SND.plop();SIN.anel(b[0]+OFF.x,b[2]+OFF.z,1.2,1.6)}else{anc={x:b[0]+OFF.x,z:b[2]+OFF.z};SND.plop();SND.agua(1);SIN.anel(anc.x,anc.z,1.8,2,1);SIN.espuma(anc.x,anc.z,.5,1.6);for(let i=0;i<12;i++)FP.pinga([b[0],.05,b[2]],[rnd(-1,1),rnd(1,2.8),rnd(-1,1)],.6)}}
 // devolve true se o alvo era do barco
 function usa(k){if(k=='remos'||k=='leme')modo(true);else if(k=='vara')modo(false);else if(k=='ancora')ancora();else return false;return true}
 const alvos=()=>pode()&&so()?[remo?['vara',[-.17,.4,.1]]:['remos',[.32,.23,-.6]],...(remo?[]:[['remos',[.31,.33,-.12]]]),['ancora',PROA_C.alvo]]:pode()?[remo?['vara',[-.17,.52,.3]]:['remos',[.36,.46,.35]],...(remo?[]:[['remos',[-.31,.46,.35]]]),['ancora',[.02,.42,1.95]]]:LEME.alvos(remo);
 // do barco para o desenho: gira com o casco, a origem continua no barco
 const noMundo=p=>FP.casco(p);

 // ---------- Física ----------
 // Corrente (m/s): a maré corre ao longo do canal. No rio ela é constante.
 const DIR=1.32;function corrente(){if(MARGEM.on)return MARGEM.corrente();const f=E.id=='rio'?.3:TIDE[E.id]?tide.cur*(E.id=='baia'?.2:.14)*(typeof CENAS=='undefined'?1:CENAS.corrente):0;return[Math.sin(DIR)*f,Math.cos(DIR)*f]}
 function pa(o,i,dt,cmd,u,h){const liga=i?cmd.r:cmd.l,re=cmd.re,freia=cmd.s&&!re,on=liga>.05||re||freia;if(on&&o.act<.12&&!freia)o.f=re?NAGUA+.03:.93;
  o.act+=((on?1:0)-o.act)*Math.min(1,dt*(on?9:6));let az=o.az,agua=0,pena=1.3;
  if(freia){az=1.36;agua=1;pena=0}
  else if(on||o.act>.15){o.f+=dt/CICLO*(re?-.85:1)*(on?1:.6);o.f=(o.f%1+1)%1;const q=o.f/NAGUA;if(o.f<NAGUA){az=AZ0+(AZ1-AZ0)*(.5-.5*Math.cos(q*Math.PI));agua=sv(0,.12,q)*(1-sv(.88,1,q));pena=0}else{const r=(o.f-NAGUA)/(1-NAGUA);az=AZ1+(AZ0-AZ1)*sv(0,1,r);pena=1.3*sv(.02,.25,r)*(1-sv(.78,.98,r))}}
  const a0=o.az;o.az+=(az-o.az)*Math.min(1,dt*16);o.va=(o.az-a0)/dt;o.el+=(EL_AR+(EL_AGUA+o.aj-EL_AR)*agua*o.act-o.el)*Math.min(1,dt*20);o.rl+=(pena*(freia?0:1)+(on?0:(1.3-pena)*(1-o.act))-o.rl)*Math.min(1,dt*16);
  const x=o.d*(APOIO[0]+Math.sin(o.az)*Math.cos(o.el)*PA),z=APOIO[2]+Math.cos(o.az)*Math.cos(o.el)*PA,y=APOIO[1]+Math.sin(o.el)*PA,p=o.pos=noMundo([x,y,z]),ag=FP.agua(p[0],p[2]).y,na=e>.9?clamp((ag+.09-p[1])/.13,0,1):0;
  // o remador procura a superfície: a pá sobe e desce com a onda
  o.aj=clamp(o.aj+(agua>.5?(ag-.05-p[1])*dt*9:-o.aj*dt*2),-.4,.25);
  // velocidade da pá em relação à água; só há força com ela molhada
  // De lado ela corta sem arrastar, e quem rema não deixa a pá segurar o barco no começo da puxada
  const rel=o.va*Math.sin(o.az)*PA-u,chapa=Math.cos(o.rl)**2*(on&&!freia&&rel*(re?-1:1)<0?.1:1);o.forca=(on&&!re&&!freia?liga:1)*na*chapa*Math.abs(Math.sin(o.az))*K*rel*(Math.abs(rel)+(freia?.8:.25));
  const X=p[0]+OFF.x,Z=p[2]+OFF.z,ff=clamp(Math.abs(rel)/2,.2,1);
  if(na>.4&&o.na<=.4){SND.agua(.35+.5*ff);SIN.anel(X,Z,.75,1.3,.7);for(let k=0;k<6;k++)FP.pinga([p[0],p[1]+.12,p[2]],[rnd(-.7,.7)-Math.sin(h)*.5,rnd(.7,1.9)*ff,rnd(-.7,.7)-Math.cos(h)*.5],rnd(.3,.55))}
  if(na<=.4&&o.na>.4){if(ff>.25)SIN.redemoinho(X,Z,.24+.16*ff,.95);SIN.espuma(X,Z,.22,1.8,.7);SND.agua(.18);if(Math.random()<.3)SND.creak()}
  if(na>.5&&Math.abs(rel)>.7&&Math.random()<dt*9)SIN.espuma(X,Z,rnd(.12,.24),1.2,.6);
  if(na==0&&o.act>.3&&o.f>NAGUA&&o.f<.8&&Math.random()<dt*22)FP.pinga([p[0],p[1]-.05,p[2]],[0,-.2,0],.5);
  o.na=na}
 // junta as forças deste passo: remos, âncora e a borda do lugar. Vento, água e peso o casco já conhece
 function fisica(dt,cmd){const B=casco(),h=B.h,w=B.w,co=Math.cos(h),si=Math.sin(h),rx=B.vx-B.wx,rz=B.vz-B.wz,u=rx*si+rz*co; // u: para a proa, em relação à água
  parou=cmd.s&&u<.14?parou+dt:0;if(so()!=(R.length==1))R=so()?[novoC()]:[novo(-1),novo(1)];   // trocou de barco
  cmd.re=cmd.s&&(parou>.35||R[0].re);R[0].re=cmd.re;
  if(R[1]&&cmd.l&&cmd.r&&R[0].act>.4&&R[1].act>.4){let q=R[0].f-R[1].f;q-=Math.round(q);R[1].f=(R[1].f+q*Math.min(1,dt*5)+1)%1}
  if(so())unico(dt,cmd,B,u,h,si,co);else{pa(R[0],0,dt,cmd,u+w*2,h);pa(R[1],1,dt,cmd,u-w*2,h);
  // a água empurra a pá, e a força entra no barco onde a pá está: um remo só faz girar. Com os dois, quem rema iguala as mãos e puxa mais do lado que segura o rumo
  {const m=(R[0].forca+R[1].forca)/2,j=cmd.l&&cmd.l==cmd.r,d=(R[0].forca-R[1].forca)/2*(j?.3:1)-(j?clamp(w*230,-.4*Math.abs(m),.4*Math.abs(m)):0);for(const o of R){const f=o.d<0?m+d:m-d,l=-o.d*f*clamp(Math.cos(o.az)/Math.max(.3,Math.sin(o.az)),-.9,.9)*.5,p=o.pos;if(f)B.forca(p[0],p[1]-FP.st.y,p[2],f*si+l*co,0,f*co-l*si)}}}
  if(anc)cabo_(dt,B,si,co);
  if(MARGEM.on){MARGEM.encosta(B);return}
  const r=Math.hypot(OFF.x,OFF.z);if(r>LIMITE){const k=(r-LIMITE)*12/r;B.forca(0,0,0,-OFF.x*k,0,-OFF.z*k)}}
 // ---------- Remo de um lado só (a canoa) ----------
 // Um remo curto, de pá em folha, sem forqueta: três remadas de um lado, três do outro. Quem rema sozinho acerta o rumo no fim de cada puxada, empurrando a água de lado com a pá (o "leme").
 // Com um lado só pedido, a pá abre longe do casco e termina puxada para a popa: a canoa vira para o outro lado. Números de força e de tempo: ajuste do jogo, medidos em testes/barco.js
 // az: a pá para a frente (1) ou para trás (-1); el: altura dela; lx: lado, de -1 a 1; ab: quanto ela abre; rl: giro da pá
 const CC=1.25,CN=.62/CC,CURSO=.65,KC=120,VEZES=3,novoC=()=>({d:1,lx:1,f:.9,n:0,act:0,az:.4,el:.5,rl:1,ab:0,na:0,aj:0,forca:0,va:0,troca:0,pos:[0,0,0]});let rumo=null,leva=0;
 // onde está o meio da pá e a mão de cima, no barco. A distância entre as duas é sempre HC. A mão fica sempre entre BAIXO e ALTO: com a pá no ar, o remo deita e a pá abre para fora, como quem rema faz;
 // na troca de lado ele passa deitado por cima da proa. Com a pá abaixo da borda, a mão vai para o lado dela o quanto for preciso para o cabo passar FOLGA além do meio da borda, e nunca por dentro da madeira. LONGE: o mais que a pá se afasta da mão
 const HC=1.2,ALTO=.86,BAIXO=.6,LONGE=1.15,FOLGA=.045;function remoC(o){const b=B3[S.boat],z=b.eye[2]+.62+o.az*.14,l=Math.abs(o.lx),d=o.lx<0?-1:1,a=1-l*l;let rx=l*(.46+.4*o.ab),rz=mist(.02+.5*o.az,.9,a);
  const r=Math.hypot(rx,rz),k=Math.sqrt(Math.max(0,HC*HC-(ALTO-o.el)**2))/r,m=Math.min(Math.max(k,1),LONGE/r,Math.sqrt(HC*HC-Math.max(0,BAIXO-o.el)**2)/r);rx*=m;rz*=m;const y=o.el+Math.sqrt(HC*HC-rx*rx-rz*rz),s=b.s0,t=clamp((y-s)/(y-o.el),0,1),x=Math.max(.05*l,o.el<s?b.b+FOLGA-rx*t:0)*d;return[[x+rx*d,o.el,z+rz],[x,y,z]]}
 function unico(dt,cmd,B,u,h,si,co){const o=R[0],b=B3[S.boat],re=cmd.re,freia=cmd.s&&!re,g=clamp(cmd.l-cmd.r,-1,1),vira=Math.abs(g)>.3&&!cmd.s,on=cmd.l>.05||cmd.r>.05||re||freia,w=B.w;
  // de que lado remar: o pedido, ou três de cada vez. Só troca com a pá fora d'água
  const noAr=o.f>=CN||o.act<.3;let quer=vira?(g>0?-1:1):o.d;if(!vira&&o.n>=VEZES)quer=-o.d;if(quer!=o.d&&noAr&&on){o.d=quer;o.n=0;o.troca=1;SND.toc(.35)}
  o.act+=((on?1:0)-o.act)*Math.min(1,dt*(on?9:5));{const q=dt*(o.el<.38&&o.lx*o.d<-.8?1.4:4.4);o.lx+=clamp(o.d-o.lx,-q,q)}o.ab+=((vira?Math.abs(g):0)-o.ab)*Math.min(1,dt*5);const pronto=Math.abs(o.lx-o.d)<.25;
  let az=.35,agua=0,pena=1.25,fim=0;
  if(freia){az=.1;agua=pronto?1:0;pena=0;o.f=CN*.5}
  else if(on||o.act>.15){const v=dt/CC*(re?-.9:1)*(on?1:.6);o.f+=pronto||o.f<CN?v:Math.min(v,Math.max(0,.97-o.f));if(o.f>=1||o.f<0){o.f=(o.f+1)%1;if(on)o.n++}const q=o.f/CN;
   if(o.f<CN){az=Math.cos(q*Math.PI);agua=pronto?sv(0,.1,q)*(1-sv(.9,1,q)):0;pena=0;fim=sv(.55,.8,q)*agua}else{const r=(o.f-CN)/(1-CN);az=-1+2*sv(0,1,r);pena=1.25*sv(.02,.3,r)*(1-sv(.75,.98,r))}}
  if(!on)agua=0;const a0=o.az;o.az+=(az-o.az)*Math.min(1,dt*18);o.va=-(o.az-a0)/dt*CURSO;const alto=o.lx*o.d<.85?.52:.14;   // trocando de lado, a pá sobe antes de passar por cima da borda e só desce depois dela
  o.el+=((agua>0?mist(alto,-.27+o.aj,agua*Math.min(1,o.act*1.5)):alto)-o.el)*Math.min(1,dt*17);o.rl+=(pena+(on?0:(1.1-pena)*(1-o.act))-o.rl)*Math.min(1,dt*15);
  const p=o.pos=noMundo(remoC(o)[0]),ag=FP.agua(p[0],p[2]).y,na=e>.9?clamp((ag+.16-p[1])/.26,0,1):0;o.aj=clamp(o.aj+(agua>.5?(ag-.27-p[1])*dt*9:-o.aj*dt*2),-.3,.25);
  // força da pá pela velocidade dela na água, como no bote. No começo da puxada a pá não segura a canoa
  const rel=o.va-u,mole=on&&!freia&&rel*(re?-1:1)<0?.1:1;o.forca=na*mole*Math.cos(o.rl)**2*KC*rel*(Math.abs(rel)+(freia?.8:.25))*(vira?.8:re?.6:1)*(on?Math.max(cmd.l,cmd.r,cmd.s?1:0):1);
  if(o.forca)B.forca(p[0],p[1]-FP.st.y,p[2],o.forca*si,0,o.forca*co);
  // o rumo: indo reto, guarda a proa de quando começou; virando, a proa nova é a de agora
  if(vira||!on)rumo=null;else if(rumo==null){if(Math.abs(w)<.12)rumo=h}else rumo=gira(rumo+g*.5*dt);
  {let l=0;if(vira)l=300*Math.abs(g)*-o.d*fim*(re?0:1);else if(rumo!=null&&(fim||freia))l=-clamp(gira(h-rumo)*4+w*3,-1,1)*(freia?40:70)*(freia?na:fim);leva+=(l*na-leva)*Math.min(1,dt*14);
   // de lado a força entra na popa: ali ela vira sem empurrar. leva > 0 puxa a popa para a esquerda e leva a proa para a direita
   if(Math.abs(leva)>.5){const a=noMundo([0,-.05,vira?-2.7:-2.2]);B.forca(a[0],a[1]-FP.st.y,a[2],-leva*co,0,leva*si)}}
  const X=p[0]+OFF.x,Z=p[2]+OFF.z,ff=clamp(Math.abs(rel)/2,.2,1);
  // pá que entra de ponta: pouco barulho e pouca água no ar
  if(na>.4&&o.na<=.4){SND.agua((.35+.5*ff)*.6);SIN.anel(X,Z,.5,1.2,.6);for(let k=0;k<3;k++)FP.pinga([p[0],ag+.05,p[2]],[rnd(-.4,.4)-si*.4,rnd(.5,1.2)*ff,rnd(-.4,.4)-co*.4],rnd(.25,.45))}
  if(na<=.4&&o.na>.4){if(ff>.25)SIN.redemoinho(X,Z,.2+.14*ff,.9);SND.agua(.11)}
  if(na==0&&o.act>.3&&o.f>CN&&o.f<.85&&Math.random()<dt*16)FP.pinga([p[0],p[1]-.2,p[2]],[0,-.2,0],.5);o.na=na}
 // esteira fina, sem espuma abaixo de 1 m/s
 function esteira(sp,co,si){for(const d of[-1,1]){if(sp>1){const p=noMundo([d*.2,0,-3.9]);SIN.espuma(p[0]+OFF.x,p[2]+OFF.z,.1,2+sp,clamp((sp-.9)*.7,.08,.4),{c:.1,vx:d*co*.1,vz:-d*si*.1})}const q=noMundo([d*.26,0,3.1]);SIN.poe(SIN.ANEL,q[0]+OFF.x,q[2]+OFF.z,{r:.14,c:.4,d:2,a:clamp((sp-.25)*.3,.05,.3),along:.9,vx:d*co*.12,vz:-d*si*.12})}}
 // âncora: o cabo puxa a proa como mola quando estica. Se a força passa do que ela segura, solta do fundo e vem arrastando até aliviar
 function cabo_(dt,B,si,co){const q=proa().cabo,a=noMundo(q),dx=anc.x-OFF.x-a[0],dz=anc.z-OFF.z-a[2],d=Math.hypot(dx,dz)||.01,nx=dx/d,nz=dz/d,ext=d-CABO;if(ext<=0){T0=0;garra=false;return}
  const vx=B.vx+B.w*q[2]*co,vz=B.vz-B.w*q[2]*si,T=Math.max(0,MOLA*ext*Math.min(1,ext/.25)-(vx*nx+vz*nz)*70*Math.min(1,ext/.25));T0+=(T-T0)*Math.min(1,dt*8);
  if(!garra&&T0>SEGURA){garra=true;SND.creak()}
  let F=T;if(garra){const s=clamp((MOLA*ext-ARRASTA)/MOLA*3,0,3)*dt;F=Math.min(T,ARRASTA+s/dt*60);anc.x-=nx*s;anc.z-=nz*s;if(T0<ARRASTA*.7)garra=false;else if(Math.random()<dt*.8)SND.creak()}
  B.forca(a[0],a[1]-FP.st.y,a[2],nx*F,-F*.35,nz*F)}
 // depois do passo do casco: encosta no que houver, desloca o mundo e deixa a esteira
 function anda(dt){if(!FB().remo){const c=corrente(),d=LEME.anda(dt,casco());move(d[0],d[1],c[0]*dt,c[1]*dt);return}const B=casco(),h=B.h,co=Math.cos(h),si=Math.sin(h),c=corrente();let dx=B.dx,dz=B.dz;
  const b=LUGAR.bate(OFF.x+dx,OFF.z+dz,h);if(b){dx+=b[0];dz+=b[1];const n=Math.hypot(b[0],b[1]),k=(B.vx*b[0]+B.vz*b[1])/n;if(k<0){if(k<-.3){SND.toc(-k*2);SND.creak()}B.vx-=b[0]/n*k*1.25;B.vz-=b[1]/n*k*1.25;B.wb*=.8}}
  move(dx,dz,anc?0:c[0]*dt,anc?0:c[1]*dt);
  // esteira: espuma que abre para os lados atrás do barco
  const sp=Math.hypot(B.vx-B.wx,B.vz-B.wz);andou+=remo?sp*dt:0;rastro+=sp*dt;if(so()){if(rastro>.5&&sp>.35){rastro=0;esteira(sp,co,si)}return}if(rastro>.42&&sp>.3){rastro=0;const a=clamp((sp-.25)*.8,.15,.9);for(const d of[-1,1]){const p=noMundo([d*.45,0,-1.75]);SIN.espuma(p[0]+OFF.x,p[2]+OFF.z,.2,3+sp*1.8,a*.8,{c:.16,vx:d*co*.2,vz:-d*si*.2});const q=noMundo([d*.5,0,1.7]);SIN.poe(SIN.ANEL,q[0]+OFF.x,q[2]+OFF.z,{r:.2,c:.55,d:2.2,a:a*.4,along:.8,vx:d*co*.18,vz:-d*si*.18})}}}
 // desloca o que está solto no mundo quando o barco anda; bx,bz: quanto a boia foi levada pela corrente
 function move(dx,dz,bx=0,bz=0){OFF.x+=dx;OFF.z+=dz;for(const o of FLOATS.list){o.x-=dx;o.z-=dz}FP.move(dx,dz);PESCA.move(dx,dz);const g=G.hs;if(g){const x=Math.sin(g.az)*g.d-dx,z=Math.cos(g.az)*g.d-dz;g.az=Math.atan2(x,z);g.d=Math.hypot(x,z)}
  const na=!PESCA.ativa&&['sink','nibble','bite','haul','fight'].includes(G.st);if(na&&antes=='fly')Dc=G.D0+1.2;antes=G.st;
  if(na&&G.D){const tp=tip(),q=clamp((G.hx-tp.x)/Math.max(10,(G.fx1||W)-tp.x),0,1.35);if(q>.12){const x=Math.sin(G.az)*G.D-dx+bx,z=Math.cos(G.az)*G.D-dz+bz;G.az=Math.atan2(x,z);G.D0=clamp((G.D0||12)+(Math.hypot(x,z)-G.D)/q,1.5,Dc)}}}

 // Temporal no barco a remo: a onda passa da borda e enche. Dá para tirar água com o balde, ancorar (a proa encara a onda)
 // ou remar para trás do mangue ou das pedras. Se encher de vez, alguém reboca: perde-se o lugar e um em cada três peixes do balde, que a água levou. Voltar antes, com menos, rende parecido (ajuste do jogo).
 // bo: respingo acima da água lisa, em metros. Só existe com onda: no mar liso, o bote inclinado pelo peixe não enche. O barco cheio já afunda por conta própria (casco.js), e isso é descontado aqui.
 let cheio=0;function alaga(dt){if(!pode()||G.st=='menu'||G.st=='trip'){cheio=0;return}const b=B3[S.boat],bo=.35*clamp(MAR.total()*(1-.6*LUGAR.abrigo)/.3,0,1)-.1*(G.bail||0);let ex=0;for(const d of[-1,1])for(const z of FB().ent){const p=noMundo([d*b.b,b.s0+.02,z]);ex+=Math.max(0,FP.agua(p[0],p[2]).y+bo-p[1])}
  if(ex>.02){G.bail=Math.min(1,(G.bail||0)+Math.min(ex,.6)*.25*(anc?.42:1)*dt);if(Math.random()<dt*7){const d=Math.random()<.5?-1:1,p=noMundo([d*b.b,b.s0+.1,rnd(-1,1.6)]);FP.pinga(p,[rnd(-1,1),rnd(.8,2),rnd(-1,1)],.6)}}
  cheio=G.bail>.985?cheio+dt:0;if(cheio>14&&!G.modal){cheio=0;G.st='trip';fade(()=>{G.f=G.o=G.F=null;G.hot=false;G.st='idle';S.pos=null;comeco();anc=null;remo=G.remo=false;e=0;G.hs=null;FLOATS.list=[];SIN.limpa();G.bail=.2;const n=S.balde.length/3|0;for(let i=0;i<n;i++)S.balde.splice(Math.random()*S.balde.length|0,1);save();toast('Outro pescador rebocou seu barco.'+(n?n>1?' '+n+' peixes foram com a água.':' Um peixe foi com a água.':' Nada se perdeu.'))},MARGEM.on&&BAIA.chama(...MARGEM.comeco(S.spot)))}}
 function step(dt){if(dt<=0)return;SENTA.passo(dt);if(remo&&!guia()){remo=G.remo=false}e+=((remo?1:0)-e)*Math.min(1,dt*5);if(remo&&e>.985)e=1;if(!remo&&e<.012)e=0;
  const tw=keys.w||keys.a||keys.d;if(G.w0){if(!tw&&!G.modal&&G.st=='idle')G.w0=false}   // a tecla da vara ainda apertada no fim da briga não pega os remos
  else if(!remo&&guia()&&G.st=='idle'&&!G.modal&&tw)modo(true);
  if(pode()&&G.st!='menu'){const c=comando();fisica(dt,c);corpo+=((e>.5?so()?R[0].az*.05:(R[0].az+R[1].az)/2-1.1:0)*(so()?1:.13)-corpo)*Math.min(1,dt*9)}else{corpo=0;if(LEME.pode()&&G.st!='menu')LEME.fisica(dt,casco(),remo,e,dedos)}
  ui-=dt;if(ui<0){ui=.2;bt.hidden=!guia();const t=remo?'Pescar':!FB().remo?'Navegar':'Remar';if(bt.textContent!=t)bt.textContent=t}}
 // no mapa de verdade o barco volta para onde estava; nos outros lugares começa no meio
 function comeco(){if(MARGEM.on){const p=MARGEM.inicio();OFF.x=p[0];OFF.z=p[1];casco().zera(p[2]);MARGEM.limpaCor()}else{OFF.x=OFF.z=0;casco().zera()}}
 function reset(){LUGAR.monta();const l=MARGEM.on?'real'+S.boat:S.env+'/'+S.spot;if(l==lugar)return;lugar=l;comeco();anc=null;remo=G.remo=false;e=0;LEME.zera();SIN.limpa()}
 // o save mudou ou a pessoa pediu para voltar: o próximo reset põe o barco no começo de novo
 const esquece=()=>{lugar=''};

 // ---------- Desenho ----------
 let mR=null,mA=null,mC=null,mP=null;
 function malhas(vao){const a=meshKit();a.tube([0,0,-LI],[0,0,-LI+.2],.019,'#e6c896',1,8);a.tube([0,0,-LI+.2],[0,0,LO-.5],.025,'#d8b07a',1,8);a.tube([0,0,-.07],[0,0,.07],.031,'#5a3a24',0,8);a.tube([0,0,-.085],[0,0,-.07],.036,'#4c565c',2,8);a.box(-.013,-.045,LO-.56,.013,.045,LO-.46,'#c99a62',1);a.box(-.012,-.085,LO-.46,.012,.085,LO-.1,'#c99a62',1);a.box(-.012,-.085,LO-.1,.012,.085,LO,'#d8463a',0);
  const b=meshKit();b.tube([0,0,0],[0,.34,0],.016,'#5a666c',2,8);b.tube([-.11,.29,0],[.11,.29,0],.011,'#5a666c',2,6);b.ring(0,.37,0,.035,.009,'#7c8a92');for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){b.tube([0,.01,0],[x*.12,.03,z*.12],.013,'#4c565c',2,6);b.tube([x*.12,.03,z*.12],[x*.15,.12,z*.15],.012,'#5a666c',2,6)}
  const f=k=>{const d=new Float32Array(k.V);return{v:vao(d),n:d.length/12}};mR=f(a);mA=f(b)}
 const mist=(a,b,t)=>a+(b-a)*t;
 // t: ferramentas do desenho em primeira pessoa
 function desenha(t,U){if(!FB().remo){LEME.desenha(t);return}if(so()){desenhaC(t,U);return}if(!mR)malhas(t.vao);const k=sv(0,1,e),sobe=Math.sin(k*Math.PI)*.3;
  for(const o of R){const g=o.d<0?[-.345,.415,-.62,.04,.045]:[.385,.415,-.55,-.016,.044],p=[mist(g[0],o.d*APOIO[0],k),mist(g[1],APOIO[1],k)+sobe,mist(g[2],APOIO[2],k)],az=mist(g[3],o.d*o.az,k),el=mist(g[4],o.el,k),rl=mist(1.5,o.rl,k)*o.d;t.pinta(mR,t.mul(t.Rb,t.mul(t.ry(az),t.mul(t.rx(el),t.rz(rl)))),noMundo(p))}
  if(!anc)t.pinta(mA,t.mul(t.Rb,t.mul(t.ry(.5),t.rx(-1.25))),noMundo([.03,.42,1.72]))}
 // remo caiçara: cabo roliço e pá em folha, com uma nervura no meio e a ponta fina. A origem é o meio da pá; o cabo sobe em y. Poita: pedra presa entre duas forquilhas
 function malhasC(vao){const k=meshKit(),M='#d3a869',E='#b98a4e',Y=[[-.3,0],[-.25,.035],[-.15,.072],[0,.085],[.13,.07],[.22,.036],[.3,.017]];k.tube([0,.24,0],[0,1.25,0],.0165,M,1,7);k.tube([0,1.23,0],[0,1.3,0],.022,E,1,7);
  for(let i=0;i<Y.length-1;i++){const[a,x]=Y[i],[c,z]=Y[i+1],uv=[[a*.3+.3,.02],[a*.3+.3,.12],[c*.3+.3,.12],[c*.3+.3,.02]];for(const d of[-1,1])for(const s of[-1,1])k.quad([0,a,s*.013],[d*x,a,s*.004],[d*z,c,s*.004],[0,c,s*.013],s>0?M:mix(M,E,.35),1,uv)}
  const b=meshKit(),P=(j,y,r,f)=>{const a=j*1.0472;return[Math.cos(a)*r*(1+.16*Math.sin(j*2.7+f)),y,Math.sin(a)*r*.8*(1+.14*Math.cos(j*3.1+f))]},N=[[0,.07,0],[.045,.115,1],[.11,.112,2],[.155,.06,3]];for(let i=0;i<3;i++)for(let j=0;j<6;j++)b.quad(P(j,N[i][0],N[i][1],N[i][2]),P(j+1,N[i][0],N[i][1],N[i][2]),P(j+1,N[i+1][0],N[i+1][1],N[i+1][2]),P(j,N[i+1][0],N[i+1][1],N[i+1][2]),['#77736a','#8a867b','#6b675f'][(i+j)%3],0);for(let j=0;j<6;j++)b.tri([0,.16,0],P(j,.155,.06,3),P(j+1,.155,.06,3),b.C('#8f8b80'),0,[[0,0],[1,0],[1,1]]);
  for(const s of[-1,1]){b.tube([-.15,.03,s*.1],[.16,.05,s*.095],.012,'#7a5632',1,5);b.tube([s*.13,.04,-.12],[s*.1,.2,0],.011,'#7a5632',1,5);b.tube([s*.13,.04,.12],[s*.1,.2,0],.011,'#7a5632',1,5)}b.tube([-.1,.2,0],[.1,.2,0],.013,'#cdb98a',0,5);b.ring(0,.225,0,.03,.008,'#cdb98a');
  const f=k=>{const d=new Float32Array(k.V);return{v:vao(d),n:d.length/12}};mC=f(k);mP=f(b)}
 // remo guardado: a pá apoiada na beira do banco do meio e a ponta do cabo no chão. Na mão: entre a mão de cima e a pá
 const GUARDA=[[.31,.31,-.12],[.345,.012,-1.385]];
 function desenhaC(t,U){if(!mC)malhasC(t.vao);const o=R[0],k=sv(0,1,e),sobe=Math.sin(k*Math.PI)*.22,m3=(a,c)=>a.map((v,i)=>mist(v,c[i],k)+(i==1?sobe:0)),viva=o.ab!==undefined,g=viva?remoC(o):GUARDA,p=m3(GUARDA[0],g[0]),c=m3(GUARDA[1],g[1]);
  let y=V.sub(c,p);y=y.map(v=>v/V.len(y));const gz=k>.02?[0,mist(1,0,k),mist(0,1,k)]:[0,1,0];let x=[y[1]*gz[2]-y[2]*gz[1],y[2]*gz[0]-y[0]*gz[2],y[0]*gz[1]-y[1]*gz[0]];const l=V.len(x)||1;x=x.map(v=>v/l);const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
  t.pinta(mC,t.mul(t.Rb,t.mul([...x,...y,...z],t.ry(viva?o.rl*Math.sign(o.lx||1)*k:0))),noMundo(p));
  // as mãos: a de cima perto da ponta do cabo, a do lado da pá logo acima dela. Cada uma vem do cotovelo, que fica embaixo da vista
  const q=sv(.3,.95,k);if(q>0&&viva&&U&&!BORDO.capa()){const F=BORDO.cena(t,U),C=U.C,vis=v=>[C[0]*v[0]+C[1]*v[1]+C[2]*v[2],C[3]*v[0]+C[4]*v[1]+C[5]*v[2],C[6]*v[0]+C[7]*v[1]+C[8]*v[2]],o0=noMundo([0,0,0]),cabo=vis(V.sub(noMundo(y),o0)),l=o.lx,s=l<0?-1:1;
   for(const[h,d,c]of[[HC,s,[-l*.26,-.46,.1]],[.5,-s,[l*.4,-.52,.24]]]){const P=noMundo(V.add(p,y,h)),e=vis(V.sub(P,U.cp));F.mao(V.add(P,[0,-.7*(1-q),0]),cabo,V.sub(e,c),d,.016,.016,c)}}
  if(anc&&U){const F=BORDO.cena(t,U),[a,b]=cabo(1);F.fio(a,V.add(b,[0,-.3,0]),3.5);F.fio(a,noMundo([.02,.36,2.5]),3.5)}else t.pinta(mP,t.mul(t.Rb,t.ry(.5)),noMundo([0,pisof(B3[S.boat],2.98)+.01,2.98]))}
 // cabo da âncora, da proa até entrar na água
 function cabo(c3){if(!anc||!FB().remo||so()&&!c3)return null;const a=noMundo(proa().fio),x=anc.x-OFF.x,z=anc.z-OFF.z,dx=x-a[0],dz=z-a[2],d=Math.hypot(dx,dz)||.01,k=Math.min(d,1.5)/d,b=[a[0]+dx*k,0,a[2]+dz*k];
  // na canoa a âncora pode ficar debaixo do casco: o cabo então desce pelo lado da proa, e não por dentro dela. Ali ele é uma peça em 3D (desenhaC), para o casco tapar o que tem de tapar
  if(so()){const h=casco().h,si=Math.sin(h),co=Math.cos(h),z=(dx*si+dz*co)/d,x=dx*co-dz*si,q=1-sv(-.2,.5,z);if(q>0){const c=noMundo([(x<0?-1:1)*.42,0,PROA_C.fio[2]-.2]);b[0]=mist(b[0],c[0],q);b[2]=mist(b[2],c[2],q)}}b[1]=FP.agua(b[0],b[2]).y;return[a,b]}
 // onde a vara descansa enquanto se rema: apoiada nos bancos, com a ponta para a proa
 const descanso=()=>!FB().remo?LEME.descanso():so()?[[-.2,.33,-1.35],[-.01,.2,.98]]:[[-.16,.35,-.6],[-.02,.19,1]];
 const dica=()=>!remo||(!FB().remo?LEME.andou:andou)>45?null:!FB().remo?()=>typeof CEL!='undefined'&&CEL.estado.st=='ligado'?'Segure o botão para andar. Incline ou aponte o celular para virar. Aponte para baixo para frear':G.touch?'Segure no meio para andar. Nos lados, vira':'W acelera. A e D viram o leme. S freia e dá ré':()=>typeof CEL!='undefined'&&CEL.estado.st=='ligado'?'Segure o botão para remar. Incline ou aponte o celular para virar. Aponte para baixo para frear':G.touch?so()?'Segure no meio para remar. Nos lados, rema daquele lado e vira':'Segure no meio para remar. Nos lados, rema com um remo só':so()?'W rema. A e D remam só daquele lado e viram a canoa. S freia':'W rema com os dois. A e D remam com um só. S freia';

 const bt=document.createElement('button');bt.id='remar';bt.hidden=true;bt.onclick=()=>{troca();bt.blur()};document.getElementById('side').prepend(bt);
 return{esquece,step,reset,alaga,desenha,cabo,descanso,alvos,usa,troca,modo,ancora,pode,get dica(){return dica()},get e(){return e},get h(){return casco().h},anda,get movel(){return !FB().remo?LEME.movel:pode()&&G.st!='menu'},get guia(){return guia()},get andou(){return LEME.andou},get corpo(){return corpo},get remo(){return remo},get anc(){return anc},get solto(){return !FB().remo?LEME.movel:pode()&&!anc},corrente,get vel(){if(!FB().remo&&!LEME.movel)return 0;const B=casco(),c=corrente();return Math.hypot(B.vx-B.wx+c[0],B.vz-B.wz+c[1])},get giro(){return casco().w},get garra(){return garra},get puxao(){return T0},get remos(){return R},get nome(){return nome()},remoC,GUARDA,SENTA,get senta(){return SENTA.s},poe(x,z,a=casco().h){move(x-OFF.x,z-OFF.z);const B=casco();B.h=a;B.vx=B.vz=B.w=B.wb=0;B.gira&&B.gira();if(!FB().remo)LEME.zera()},get livre(){return!remo&&e<.35}}})();
