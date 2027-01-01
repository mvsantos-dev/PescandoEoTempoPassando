// Bichos e coisas da Fossa das Marianas (FOSSA.B), com a luz da fossa. Isto é a base crua, em formas simples: o capricho é do pacote 3 (docs/fossa-das-marianas.md, seções 3, 4.1 e 12).
//   B.fatia(ms)          monta uma malha por vez e devolve de 0 a 1. V.fatia chama depois que o lugar está pronto
//   B.desenha(d,U,pinta) chamado por V depois do chão e antes da água. pinta(malha,{R,P,amb,gr,nado,nev,smb,bri}): giro, lugar em metros a partir do barco nos eixos do mundo, e o que mudar do padrão
//                        U traz C (a câmera), N (o barco), ca (a cor da água ali), z, fk (força do farol)
//   B.solta()            apaga da placa. B.esquece() só larga, para quando a placa se perdeu
//   B.foto(ficha)        canvas de 160 x 100 com a última foto do Grilo. ficha {m fundura, a ângulo, d distância, s semente, h hora}
//   B.objeto(id)         canvas de 96 x 72 com o que está na mesa: 'tampa','lama','copinho','fio','fita','foto','nada'. B.copo(i): o copinho com o desenho i, de 0 a 2
//   B.gancho(fer)        o Tatuí pendurado no navio, no convés do jogo, com o pinta de primeira.js
(()=>{if(typeof FOSSA=='undefined')return;
 const M={};let fila=null,total=1,longe=15,fio=0;const k=()=>FOSSA.V.kit;
 const FORMA={
  // cachalote de 12 m, cabeça em +z. Perfil em alturas e larguras ao longo do corpo (ajuste do jogo, só para a silhueta)
  cachalote(){const{grade,junta,mix,fb}=k(),T=[[0,.05,.05,0],[.02,.9,.62,.1],[.1,1.12,.86,.05],[.25,1.2,1,0],[.36,1.16,1.06,-.02],[.5,1.05,1,0],[.64,.78,.7,.04],[.78,.46,.36,.08],[.9,.24,.15,.06],[1,.1,.08,.04]],le=(u,q)=>{let i=0;while(i<T.length-2&&T[i+1][0]<u)i++;const a=T[i],b=T[i+1];return mix(a[q],b[q],(u-a[0])/(b[0]-a[0]))},E=.8,c=grade(18,10,(u,v)=>{const a=v*Math.PI*2,q=.11+.05*fb(u*9,v*6);return[Math.sin(a)*le(u,2)*E,(Math.cos(a)*le(u,1)+le(u,3)*4)*E,(.5-u)*12,q,q*1.05,q*1.12,0]},-1),
    asa=(p,ix)=>({d:p.flatMap(q=>[...q,0,1,0,.1,.1,.11,0]),ix});return junta(c,...[-1,1].map(s=>asa([[0,.16,-5.5],[0,.16,-6.1],[s*1.9,.2,-6.7],[s*1.1,.2,-5.7]],[0,1,2,0,2,3])),...[-1,1].map(s=>asa([[s*.64,-.5,2.5],[s*.64,-.5,1.7],[s*1.36,-1,1.4]],[0,1,2])))},
  // sifonóforo: um fio de 18 m com gomos claros
  sifonoforo(){const p=[];for(let i=0;i<=70;i++){const t=i/70;p.push([(t-.5)*18,Math.sin(t*9)*.7,Math.cos(t*6)*.9])}return k().tubo(p,(v,i)=>.03+.035*(i%2),(v,i)=>i%2?[.75,.8,.85,.1]:[.5,.3,.35,.02],5)},
  atolla(){return k().grade(12,6,(u,v)=>{const a=u*6.2832,r=.075*Math.sin(v*2.2),f=1+.12*Math.sin(u*20*6.2832)*v;return[Math.cos(a)*r*f,.05*Math.cos(v*2.2),Math.sin(a)*r*f,.5,.08,.1,.05]},-1)},
  pepino(){return k().grade(8,10,(u,v)=>{const a=u*Math.PI*2,r=.035*Math.pow(Math.sin(Math.PI*(v*.94+.03)),.5)*(1+.12*Math.sin(v*40));return[Math.cos(a)*r,.035+Math.sin(a)*r,(v-.5)*.13,.7,.5,.56,.02]},1)},
  xeno(){const{grade,vn}=k();return grade(9,6,(u,v)=>{const a=u*6.2832,b=(v-.5)*Math.PI,r=.06*(.75+.5*vn(u*9%9,v*5));return[Math.cos(a)*Math.cos(b)*r,.045+Math.sin(b)*r*.8,Math.sin(a)*Math.cos(b)*r,.6,.53,.42,0]},-1)},
  camarao(){const{tubo,junta,caixa}=k();return junta(tubo(Array.from({length:7},(_,i)=>{const a=i/6*2.4-.6;return[Math.cos(a)*.011,Math.sin(a)*.007,0]}),v=>.0022+.0028*Math.sin(v*3),[.95,.88,.8,.12],5),...[0,1,2,3].map(i=>caixa(-.006+i*.003,-.0055+i*.003,-.009,0,-.0003,.0003,[.9,.85,.8],.1)))},
  // o Grilo: dois globos de vidro numa moldura amarela, com dois pés. A lâmpada é outra malha, para poder piscar
  grilo(){const{grade,junta,caixa}=k(),bola=(x,y,z,r,c)=>grade(8,6,(u,v)=>{const a=u*6.2832,b=(v-.5)*Math.PI;return[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r,z+Math.sin(a)*Math.cos(b)*r,...c,0]},-1),A=[.9,.66,.08],g=[];for(const x of[-.42,.42])for(const z of[-.3,.3])g.push(caixa(x-.025,x+.025,-.5,.75,z-.025,z+.025,A));for(const y of[0,.72])g.push(caixa(-.44,.44,y-.025,y+.025,-.325,-.275,A),caixa(-.44,.44,y-.025,y+.025,.275,.325,A));
   return junta(...g,bola(-.2,.34,0,.19,[.85,.88,.9]),bola(.2,.34,0,.19,[.85,.88,.9]),caixa(-.5,.5,-.54,-.48,-.36,.36,[.35,.34,.3]))},
  lampada(){return k().caixa(-.035,.035,-.035,.035,-.035,.035,[1,.95,.75],3)},
  fio(){const p=[];for(let i=0;i<=24;i++){const t=i/24;p.push([Math.sin(t*3)*.12*t,t*t*26,t*.8+Math.sin(t*5)*.1])}return k().tubo(p,.016,[.9,.72,.06,0],5)}};
 const B={};
 B.fatia=(ms=2)=>{const V=FOSSA.V;if(!V||!V.prog.solido)return 0;if(!fila){fila=Object.keys(FORMA);total=fila.length}const t=performance.now();while(fila.length){const n=fila.shift(),g=FORMA[n]();M[n]=V.malha(g.d,g.ix);if(performance.now()-t>=ms)break}return 1-fila.length/total};
 B.esquece=()=>{for(const n in M)delete M[n];fila=null};
 B.solta=()=>{for(const n in M)FOSSA.V.apaga(M[n]);B.esquece()};
 B.desenha=(d,U,pinta)=>{const{giro,roda,OLHO}=k(),z=d.z,c0=FOSSA.chaoEm(d),chao=c0===null?-99:-c0-OLHO,bl=typeof S!='undefined'&&S.bl,t=d.T;
  // cachalote: mergulha de cabeça para baixo a 1,45 m/s, e o barco o ultrapassa. Com o farol aceso ele fica longe
  if(d.f=='penumbra'&&d.encontro=='cachalote'&&!bl&&z>505&&z<600){longe+=((d.farol?38:15)-longe)*.01;const y=(z-531)*.33;pinta(M.cachalote,{R:giro(.7,-Math.PI/2+.06,0),P:[1.5,y,longe],nado:[.004,t*1.9,.35,2],nev:.022,gr:[.05,.2,.3,0],amb:U.ca.map(v=>v*1.1+.004)})}
  if(d.cena=='sifonoforo'||d.cena=='encontro'&&d.encontro=='sifonoforo'){const q=d.tr;pinta(M.sifonoforo,{R:giro(.25,.1,0),P:[1,-9+q*1.5,7],nev:.05,nado:[.0006,t*.8,.4,9],amb:[.03,.05,.08]})}
  if(d.cena=='encontro'&&d.encontro=='atolla')pinta(M.atolla,{P:[.35,-2.2+d.tr*.33,1.9],bri:1+6*Math.max(0,Math.sin(d.tr*1.1-3)),amb:[.02,.03,.05]});
  const no=(n,x,zz,o)=>{const Z=zz-d.pz;if(Z>-1&&Z<26)pinta(M[n],{P:[x-d.px,chao,Z],gr:[1,3,.4,0],...o})};
  if(c0!==null&&c0<12){if(d.i==9||d.i==10){no('pepino',.55,4.6,{R:giro(1.1+t*.01,0,0)});if(d.borda<20&&d.i==10)no('pepino',-1.4,d.pz+d.borda-6,{R:giro(2,0,0)})}
   if(d.i>=13&&d.i<16){const x=d.f=='fica'?14-d.andou:99;if(x>-1&&x<20)pinta(M.xeno,{P:[.5,chao,x],gr:[2,5,1,0]});no('pepino',1.6,16,{R:giro(.4,0,0)})}}
  // o Grilo: torto na lama, e a luz dele pisca a cada 2 s
  if(d.i>=12&&d.i<17){const g=d.grilo,D=Math.hypot(g.x,g.y,g.z);if(D<45&&d.i>12||d.f=='subida'&&D<60){const R=giro(.5+(g.solto?t*.25:0),0,(1-g.vem)*.3+(g.solto?Math.sin(t*.8)*.12:0)),P=[g.x,g.y-OLHO*(g.alto<20?1:0)+.28+g.vem*.2,g.z];pinta(M.grilo,{R,P,gr:[.6,2,.3,0]});if(t%2<.3){const e=Math.max(1,D/7);pinta(M.lampada,{R:R.map(v=>v*e),P:roda(R,[0,.795,0]).map((v,i)=>v+P[i]),nev:.02})}}}
  // o fio amarelo: sai da lama atrás do Grilo e sobe para dentro do preto. Quando roça, vem para o vidro
  if(d.f=='grilo'&&c0!==null||d.f=='fica'&&d.andou<12){const w=d.fio,g=d.grilo;fio+=((w.roca?1:0)-fio)*.03;const a=d.f=='grilo'?g.z+1.1:3.9-d.andou,X=mix(w.lado*.75+(d.f=='grilo'?g.x:0),w.lado*.16,fio),Z=mix(a,.62,fio);if(Z>-1)pinta(M.fio,{R:giro(w.lado*.4,0,-w.lado*.06),P:[X,chao,Z],gr:[.5,2,.2,0]})}
  if(d.camarao&&d.f=='fica'&&d.apagado<1){const a=d.aux>20?(d.T%40)*.02:0;pinta(M.camarao,{R:U.N,P:roda(U.N,[-.05+a*.02,.02+a*.03,.36]),amb:[.35,.35,.33],gr:[9,20,.1,0],nev:0})}};
 const mix=(a,b,q)=>a+(b-a)*q;
 const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,(X,Y,W,H,cor)=>{x.fillStyle=cor;x.fillRect(Math.round(X),Math.round(Y),Math.round(W),Math.round(H))},(X,Y,R,cor)=>{x.fillStyle=cor;for(let y=-R;y<=R;y++){const m=Math.floor(Math.sqrt(R*R-y*y));x.fillRect(Math.round(X)-m,Math.round(Y)+y,m*2+1,1)}});return c};
 B.copo=(i=0)=>tela(96,72,(x,r)=>{for(let y=0;y<26;y++){const w=10+y*.25;r(48-w,24+(25-y),w*2,1,y%7==0?'#d9d6ca':'#efece0')}r(39,30,18,1,'#b9b5a6');const c=['#c0392b','#2e86ab','#3a7d44'][i%3];if(i==0){r(43,37,8,5,c);r(44,36,6,7,c);r(51,38,2,3,c);r(53,36,2,7,c);r(45,39,1,1,'#efece0')}else if(i==1)for(let k=0;k<5;k++)r(41+k*3,39+(k%2)*2,3,2,c);else{r(47,34,2,9,c);r(44,37,8,2,c)}});
 const OBJ={tampa:(x,r,c)=>{c(48,36,20,'#a9c6cf');c(48,36,15,'#cfe3e8');for(let i=0;i<26;i++)r(34+i,26+i*.8+(i%5<2?2:0),1,2,'#3c5960')},lama:(x,r,c)=>{r(20,46,56,10,'#8c3b2f');c(48,40,13,'#c9b892');r(37,44,24,8,'#b5a37c')},fio:(x,r)=>{for(let i=0;i<58;i++)r(19+i,36+Math.sin(i*.2)*7,2,4,i%9<2?'#8a6a06':'#e0b414')},fita:(x,r,c)=>{r(26,24,44,28,'#2c3a3f');c(38,38,7,'#d9d4c2');c(58,38,7,'#d9d4c2');c(38,38,2,'#2c3a3f');c(58,38,2,'#2c3a3f')},nada:()=>{}};
 B.foto=f=>tela(160,100,(x,r,c)=>{const q=(f&&f.s||1)>>>0;r(0,0,160,100,'#020609');for(let y=62;y<100;y++)r(0,y,160,1,'rgb('+[40,46,44].map(v=>Math.round(v*(y-55)/40)).join()+')');for(let i=0;i<40;i++)r((i*67+q)%160,64+(i*29)%34,2,1,'#3b423e');const X=80+Math.sin((f&&f.a)||0)*30;c(X,22,3,'#123038');r(X-1,21,2,2,'#dff6ff')});
 B.objeto=id=>id=='copinho'?B.copo(0):id=='foto'?B.foto():tela(96,72,OBJ[id]||OBJ.nada);
 B.gancho=()=>{};
 FOSSA.B=B})();
