// Barco a remo: remos, âncora, encosto nas pedras, esteira e a troca entre remar e pescar.
// Aqui saem forças, em newtons; quem soma tudo e mexe o barco é o corpo rígido de casco.js.
// Os barcos a motor usam os mesmos comandos e passam por leme.js (LEME).
// O barco nunca sai da origem. Andar muda OFF (oceano.js), e tudo que está no mundo é deslocado para trás.
const NAV=(()=>{
 const LI=.62,LO=1.75,PA=LO-.26;                                  // do apoio ao punho, do apoio à ponta e do apoio ao meio da pá (m)
 const APOIO=[.66,.53,.3];                                        // forqueta, no barco (x muda de sinal no lado esquerdo)
 const CICLO=1.8,NAGUA=.45;                                       // duração de uma remada (s) e parte dela com a pá na água
 const AZ0=.64,AZ1=1.53,EL_AGUA=-.4,EL_AR=-.13;                   // giro da pá da proa para trás e altura dela, em radianos
 const K=100;                                                     // força da pá, em N por (m/s)²: ajuste do jogo, para o bote passar de 1 m/s
 const LIMITE=150;                                                // raio navegável em volta do ponto (m)
 const CABO=2,MOLA=120,SEGURA=170,ARRASTA=115;                    // cabo da âncora: folga (m) e rigidez (N/m). Fateixa pequena: força que ela aguenta e a que ainda faz depois de soltar do fundo (N), ajuste do jogo
 const sv=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},gira=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const novo=d=>({d,f:.93,act:0,az:AZ0,el:EL_AR,rl:1.3,na:0,aj:0,forca:0,pos:[0,0,0],va:0});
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

 // ---------- Remar ou pescar ----------
 function modo(x){if(x&&!guia()||x==remo||G.modal||G.st!='idle')return;remo=G.remo=x;G.rema=false;dedos.clear();SND.toc(1.2);if(!FB().remo){LEME.modo(x);return}if(x){R=[novo(-1),novo(1)];if(anc&&!avisou){avisou=true;toast('A âncora está na água. Olhe para ela na proa e aperte E para puxar.')}}}
 const troca=()=>{if(G.st!='idle'&&guia()&&G.st!='menu')toast('Recolha a linha antes de '+(!FB().remo?'pegar o leme.':'pegar os remos.'));modo(!remo)};
 function ancora(){if(!FB().remo){LEME.ancora();return}garra=false;T0=0;const b=noMundo([0,0,2.4]);if(anc){anc=null;SND.toc(2,2.3);SND.plop();SIN.anel(b[0]+OFF.x,b[2]+OFF.z,1.2,1.6)}else{anc={x:b[0]+OFF.x,z:b[2]+OFF.z};SND.plop();SND.agua(1);SIN.anel(anc.x,anc.z,1.8,2,1);SIN.espuma(anc.x,anc.z,.5,1.6);for(let i=0;i<12;i++)FP.pinga([b[0],.05,b[2]],[rnd(-1,1),rnd(1,2.8),rnd(-1,1)],.6)}}
 // devolve true se o alvo era do barco
 function usa(k){if(k=='remos'||k=='leme')modo(true);else if(k=='vara')modo(false);else if(k=='ancora')ancora();else return false;return true}
 const alvos=()=>pode()?[remo?['vara',[-.17,.52,.3]]:['remos',[.36,.46,.35]],...(remo?[]:[['remos',[-.31,.46,.35]]]),['ancora',[.02,.42,1.95]]]:LEME.alvos(remo);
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
  parou=cmd.s&&u<.14?parou+dt:0;cmd.re=cmd.s&&(parou>.35||R[0].re);R[0].re=cmd.re;
  if(cmd.l&&cmd.r&&R[0].act>.4&&R[1].act>.4){let q=R[0].f-R[1].f;q-=Math.round(q);R[1].f=(R[1].f+q*Math.min(1,dt*5)+1)%1}
  pa(R[0],0,dt,cmd,u+w*2,h);pa(R[1],1,dt,cmd,u-w*2,h);
  // a água empurra a pá, e a força entra no barco onde a pá está: um remo só faz girar. Com os dois, quem rema iguala as mãos e puxa mais do lado que segura o rumo
  {const m=(R[0].forca+R[1].forca)/2,j=cmd.l&&cmd.l==cmd.r,d=(R[0].forca-R[1].forca)/2*(j?.3:1)-(j?clamp(w*230,-.4*Math.abs(m),.4*Math.abs(m)):0);for(const o of R){const f=o.d<0?m+d:m-d,l=-o.d*f*clamp(Math.cos(o.az)/Math.max(.3,Math.sin(o.az)),-.9,.9)*.5,p=o.pos;if(f)B.forca(p[0],p[1]-FP.st.y,p[2],f*si+l*co,0,f*co-l*si)}}
  if(anc)cabo_(dt,B,si,co);
  if(MARGEM.on){MARGEM.encosta(B);return}
  const r=Math.hypot(OFF.x,OFF.z);if(r>LIMITE){const k=(r-LIMITE)*12/r;B.forca(0,0,0,-OFF.x*k,0,-OFF.z*k)}}
 // âncora: o cabo puxa a proa como mola quando estica. Se a força passa do que ela segura, solta do fundo e vem arrastando até aliviar
 function cabo_(dt,B,si,co){const a=noMundo([0,.55,2.4]),dx=anc.x-OFF.x-a[0],dz=anc.z-OFF.z-a[2],d=Math.hypot(dx,dz)||.01,nx=dx/d,nz=dz/d,ext=d-CABO;if(ext<=0){T0=0;garra=false;return}
  const vx=B.vx+B.w*2.4*co,vz=B.vz-B.w*2.4*si,T=Math.max(0,MOLA*ext*Math.min(1,ext/.25)-(vx*nx+vz*nz)*70*Math.min(1,ext/.25));T0+=(T-T0)*Math.min(1,dt*8);
  if(!garra&&T0>SEGURA){garra=true;SND.creak()}
  let F=T;if(garra){const s=clamp((MOLA*ext-ARRASTA)/MOLA*3,0,3)*dt;F=Math.min(T,ARRASTA+s/dt*60);anc.x-=nx*s;anc.z-=nz*s;if(T0<ARRASTA*.7)garra=false;else if(Math.random()<dt*.8)SND.creak()}
  B.forca(a[0],a[1]-FP.st.y,a[2],nx*F,-F*.35,nz*F)}
 // depois do passo do casco: encosta no que houver, desloca o mundo e deixa a esteira
 function anda(dt){if(!FB().remo){const c=corrente(),d=LEME.anda(dt,casco());move(d[0],d[1],c[0]*dt,c[1]*dt);return}const B=casco(),h=B.h,co=Math.cos(h),si=Math.sin(h),c=corrente();let dx=B.dx,dz=B.dz;
  const b=LUGAR.bate(OFF.x+dx,OFF.z+dz,h);if(b){dx+=b[0];dz+=b[1];const n=Math.hypot(b[0],b[1]),k=(B.vx*b[0]+B.vz*b[1])/n;if(k<0){if(k<-.3){SND.toc(-k*2);SND.creak()}B.vx-=b[0]/n*k*1.25;B.vz-=b[1]/n*k*1.25;B.wb*=.8}}
  move(dx,dz,anc?0:c[0]*dt,anc?0:c[1]*dt);
  // esteira: espuma que abre para os lados atrás do barco
  const sp=Math.hypot(B.vx-B.wx,B.vz-B.wz);andou+=remo?sp*dt:0;rastro+=sp*dt;if(rastro>.42&&sp>.3){rastro=0;const a=clamp((sp-.25)*.8,.15,.9);for(const d of[-1,1]){const p=noMundo([d*.45,0,-1.75]);SIN.espuma(p[0]+OFF.x,p[2]+OFF.z,.2,3+sp*1.8,a*.8,{c:.16,vx:d*co*.2,vz:-d*si*.2});const q=noMundo([d*.5,0,1.7]);SIN.poe(SIN.ANEL,q[0]+OFF.x,q[2]+OFF.z,{r:.2,c:.55,d:2.2,a:a*.4,along:.8,vx:d*co*.18,vz:-d*si*.18})}}}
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
 function step(dt){if(dt<=0)return;if(remo&&!guia()){remo=G.remo=false}e+=((remo?1:0)-e)*Math.min(1,dt*5);if(remo&&e>.985)e=1;if(!remo&&e<.012)e=0;
  const tw=keys.w||keys.a||keys.d;if(G.w0){if(!tw&&!G.modal&&G.st=='idle')G.w0=false}   // a tecla da vara ainda apertada no fim da briga não pega os remos
  else if(!remo&&guia()&&G.st=='idle'&&!G.modal&&tw)modo(true);
  if(pode()&&G.st!='menu'){const c=comando();fisica(dt,c);corpo+=((e>.5?(R[0].az+R[1].az)/2-1.1:0)*.13-corpo)*Math.min(1,dt*9)}else{corpo=0;if(LEME.pode()&&G.st!='menu')LEME.fisica(dt,casco(),remo,e,dedos)}
  ui-=dt;if(ui<0){ui=.2;bt.hidden=!guia();const t=remo?'Pescar':!FB().remo?'Navegar':'Remar';if(bt.textContent!=t)bt.textContent=t}}
 // no mapa de verdade o barco volta para onde estava; nos outros lugares começa no meio
 function comeco(){if(MARGEM.on){const p=MARGEM.inicio();OFF.x=p[0];OFF.z=p[1];casco().zera(p[2]);MARGEM.limpaCor()}else{OFF.x=OFF.z=0;casco().zera()}}
 function reset(){LUGAR.monta();const l=MARGEM.on?'real'+S.boat:S.env+'/'+S.spot;if(l==lugar)return;lugar=l;comeco();anc=null;remo=G.remo=false;e=0;LEME.zera();SIN.limpa()}
 // o save mudou ou a pessoa pediu para voltar: o próximo reset põe o barco no começo de novo
 const esquece=()=>{lugar=''};

 // ---------- Desenho ----------
 let mR=null,mA=null;
 function malhas(vao){const a=meshKit();a.tube([0,0,-LI],[0,0,-LI+.2],.019,'#e6c896',1,8);a.tube([0,0,-LI+.2],[0,0,LO-.5],.025,'#d8b07a',1,8);a.tube([0,0,-.07],[0,0,.07],.031,'#5a3a24',0,8);a.tube([0,0,-.085],[0,0,-.07],.036,'#4c565c',2,8);a.box(-.013,-.045,LO-.56,.013,.045,LO-.46,'#c99a62',1);a.box(-.012,-.085,LO-.46,.012,.085,LO-.1,'#c99a62',1);a.box(-.012,-.085,LO-.1,.012,.085,LO,'#d8463a',0);
  const b=meshKit();b.tube([0,0,0],[0,.34,0],.016,'#5a666c',2,8);b.tube([-.11,.29,0],[.11,.29,0],.011,'#5a666c',2,6);b.ring(0,.37,0,.035,.009,'#7c8a92');for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){b.tube([0,.01,0],[x*.12,.03,z*.12],.013,'#4c565c',2,6);b.tube([x*.12,.03,z*.12],[x*.15,.12,z*.15],.012,'#5a666c',2,6)}
  const f=k=>{const d=new Float32Array(k.V);return{v:vao(d),n:d.length/12}};mR=f(a);mA=f(b)}
 const mist=(a,b,t)=>a+(b-a)*t;
 // t: ferramentas do desenho em primeira pessoa
 function desenha(t){if(!FB().remo){LEME.desenha(t);return}if(!mR)malhas(t.vao);const k=sv(0,1,e),sobe=Math.sin(k*Math.PI)*.3;
  for(const o of R){const g=o.d<0?[-.345,.415,-.62,.04,.045]:[.385,.415,-.55,-.016,.044],p=[mist(g[0],o.d*APOIO[0],k),mist(g[1],APOIO[1],k)+sobe,mist(g[2],APOIO[2],k)],az=mist(g[3],o.d*o.az,k),el=mist(g[4],o.el,k),rl=mist(1.5,o.rl,k)*o.d;t.pinta(mR,t.mul(t.Rb,t.mul(t.ry(az),t.mul(t.rx(el),t.rz(rl)))),noMundo(p))}
  if(!anc)t.pinta(mA,t.mul(t.Rb,t.mul(t.ry(.5),t.rx(-1.25))),noMundo([.03,.42,1.72]))}
 // cabo da âncora, da proa até entrar na água
 function cabo(){if(!anc||!FB().remo)return null;const a=noMundo([0,.8,2.42]),x=anc.x-OFF.x,z=anc.z-OFF.z,dx=x-a[0],dz=z-a[2],d=Math.hypot(dx,dz)||.01,k=Math.min(d,1.5)/d,b=[a[0]+dx*k,0,a[2]+dz*k];b[1]=FP.agua(b[0],b[2]).y;return[a,b]}
 // onde a vara descansa enquanto se rema: apoiada nos bancos, com a ponta para a proa
 const descanso=()=>!FB().remo?LEME.descanso():[[-.16,.35,-.6],[-.02,.19,1]];
 const dica=()=>!remo||(!FB().remo?LEME.andou:andou)>45?null:!FB().remo?()=>typeof CEL!='undefined'&&CEL.estado.st=='ligado'?'Segure o botão para andar. Incline ou aponte o celular para virar. Aponte para baixo para frear':G.touch?'Segure no meio para andar. Nos lados, vira':'W acelera. A e D viram o leme. S freia e dá ré':()=>typeof CEL!='undefined'&&CEL.estado.st=='ligado'?'Segure o botão para remar. Incline ou aponte o celular para virar. Aponte para baixo para frear':G.touch?'Segure no meio para remar. Nos lados, rema com um remo só':'W rema com os dois. A e D remam com um só. S freia';

 const bt=document.createElement('button');bt.id='remar';bt.hidden=true;bt.onclick=()=>{troca();bt.blur()};document.getElementById('side').prepend(bt);
 return{esquece,step,reset,alaga,desenha,cabo,descanso,alvos,usa,troca,modo,ancora,pode,get dica(){return dica()},get e(){return e},get h(){return casco().h},anda,get movel(){return !FB().remo?LEME.movel:pode()&&G.st!='menu'},get guia(){return guia()},get andou(){return LEME.andou},get corpo(){return corpo},get remo(){return remo},get anc(){return anc},get solto(){return !FB().remo?LEME.movel:pode()&&!anc},corrente,get vel(){if(!FB().remo&&!LEME.movel)return 0;const B=casco(),c=corrente();return Math.hypot(B.vx-B.wx+c[0],B.vz-B.wz+c[1])},get giro(){return casco().w},get garra(){return garra},get puxao(){return T0},get remos(){return R},poe(x,z,a=casco().h){move(x-OFF.x,z-OFF.z);const B=casco();B.h=a;B.vx=B.vz=B.w=B.wb=0;B.gira&&B.gira();if(!FB().remo)LEME.zera()},get livre(){return!remo&&e<.35}}})();
