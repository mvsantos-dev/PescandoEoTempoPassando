// Confere o corpo, a teia, a boca e os braços do bicho do cerco sem tela: node testes/colosso.js   (perto de 15 s)
// Malhas e triângulos, medidas do roteiro, contorno do corpo de pé, olho em cima da pessoa, nada dentro do casco (roda, funil, encosto e braço a bordo), parada, saída e custo.
// O sorteio tem semente fixa (node testes/colosso.js 7 usa outra): duas rodadas dão o mesmo resultado
let sem=(+process.argv[2]||1)*2654435761>>>0;Math.random=()=>{sem=sem+0x6D2B79F5|0;let t=Math.imul(sem^sem>>>15,1|sem);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),oc=fs.readFileSync(path.join(R,'oceano.js'),'utf8');
const casco=new Function(oc.match(/const B3=\[[\s\S]*?\n\];/)[0]+oc.match(/const hbf=.*?;/)[0]+oc.match(/const PORTE=.*/)[0]+';return{B3,hbf,shf,porte}')();Object.assign(global,casco,{S:{boat:0}});
const C=require(path.join(R,'colosso3d.js')),{FORMA,conta,NV,GH,NVE,TOPO,vertice,FS}=C._,naCurva=C.naCurva,DT=1/120,MED=C.MED,NOME=['bote','voadeira','lancha','traineira','navio'];
let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c){ruim++;process.exitCode=1}},f=(v,n=2)=>(+v).toFixed(n),anda=(s,cada)=>{for(let i=0;i<s/DT;i++){C.passo(DT);if(cada)cada(i)}},P=[0,0,0,0],u6=a=>[...new Set(a)].slice(0,6).join('; ');
// o barco balança durante os testes: eixos do casco, como FP.casco faz no jogo
const barco=(i,t=0,m=1)=>{const B=C.barco,p=.05*m*Math.sin(t*1.3),r=.1*m*Math.sin(t*1.9+1),h=.4,sp=Math.sin(p),cp=Math.cos(p),sr=Math.sin(r),cr=Math.cos(r),sh=Math.sin(h),ch=Math.cos(h);S.boat=i;B.i=i;B.b=B3[i];B.y=.12*m*Math.sin(t);const mul=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let k=0;k<3;k++)o[c*3+k]=a[k]*b[c*3]+a[3+k]*b[c*3+1]+a[6+k]*b[c*3+2];return o};
 B.M.set(mul([ch,0,-sh,0,1,0,sh,0,ch],mul([1,0,0,0,cp,-sp,0,sp,cp],[cr,-sr,0,sr,cr,0,0,0,1])));B.h=h;B.s=sh;B.c=ch};
const noBarco=(x,y,z)=>{const B=C.barco,m=B.M;y-=B.y;return[m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z]};
// quanto um ponto com raio r entrou no casco (m). Acima da borda ou fora do comprimento não conta
const dentro=(i,x,y,z,r)=>{const B=B3[i],g=noBarco(x,y,z);if(g[2]<B.za||g[2]>B.zf||g[1]>shf(B,g[2])+r*.6||g[1]<-B.s0-.1)return 0;return hbf(B,g[2])+r-Math.abs(g[0])};

// 1. malhas
{const nan=[],nor=[],idx=[];for(const k in FORMA){const o=FORMA[k]();if(o.v.some(v=>!isFinite(v)))nan.push(k);for(let i=0;i<o.n;i++){const l=Math.hypot(o.v[i*NVE+6],o.v[i*NVE+7],o.v[i*NVE+8]);if(Math.abs(l-1)>.01){nor.push(k);break}}if(Math.max(...o.I)>=o.n||o.n>65535||o.v.length!=o.n*NVE)idx.push(k)}
 ok('malhas sem número quebrado',!nan.length,nan.join());ok('normais com tamanho 1',!nor.length,nor.join());ok('índices dentro da malha',!idx.length,idx.join());
 const t=conta();ok('imagem leve: corpo inteiro até 1.500 triângulos, braço até 260, pior hora até 2.500',t.inteiro<=1500&&t.braco<=260&&t.roda<=260&&Math.max(t.funil,t.encosta)<=2500,'corpo '+t.inteiro+', braço '+t.braco+', funil '+t.funil+', encosto '+t.encosta);
 ok('imagem completa: pior hora até 5.000 triângulos',Math.max(t.funilP,t.encostaP)<=5000,'funil '+t.funilP+', encosto '+t.encostaP);
 ok('nada nele fica mais claro que osso velho (#b7a688), fora o ponto molhado',/min\(c,vec3\(\.72,\.65,\.533\)\)/.test(FS('',0)))}

// 2. medidas, por barco
{const er=[],o=FORMA.corpoP(),eix=(k,q)=>{let a=1e9,b=-1e9;for(let i=0;i<o.n;i++)if(q(o.v[i*NVE+10],o.v[i*NVE+11])){a=Math.min(a,o.v[i*NVE+k]);b=Math.max(b,o.v[i*NVE+k])}return b-a},ma=eix(2,(t,p)=>t==0&&p==0),la=eix(0,(t,p)=>t==0&&p==0),ca=eix(2,(t,p)=>t==0&&p==2),cl_=eix(1,(t,p)=>t==0&&p==2);
 MED.forEach((m,i)=>{for(const[n,v,q,e]of[['manto',ma*m.esc,m.manto[0],.08],['largura',la*m.esc,m.manto[1],.12],['cabeça',ca*m.esc,m.cabeca[0],.12],['largura da cabeça',cl_*m.esc,m.cabeca[1],.25]])if(Math.abs(v-q)>q*e)er.push(NOME[i]+' '+n+' '+f(v)+' de '+q);if(m.total>30)er.push(NOME[i]+' passa de 30 m')});
 ok('corpo com as medidas do roteiro, e nunca acima de 30 m',!er.length,u6(er)||'no bote: manto '+f(ma)+' x '+f(la)+' m, cabeça '+f(ca)+' x '+f(cl_)+' m')}

// 3. contorno de quem está de pé: um sino só, da ponta do capuz à barba que abre, sem pescoço (foi o pescoço que o fazia parecer seta ou chapéu). Larguras vistas do barco, em oito alturas
{const lar=(n,cols=8)=>{C.arruma(1);const L=Array.from({length:cols},()=>[1e9,-1e9]),A=n.pos,d=Math.hypot(A[0],A[2]),tx=A[2]/d,tz=-A[0]/d,H=n.med.vulto.alto,poe=(x,y,z,r)=>{const k=Math.floor(y/H*cols);if(k<0||k>=cols)return;const v=x*tx+z*tz;L[k][0]=Math.min(L[k][0],v-r);L[k][1]=Math.max(L[k][1],v+r)};const o=FORMA.corpoP();for(let i=0;i<o.n;i++)poe(...vertice(n,o,i),0);for(const l of n.L)for(let s=0;s<=60;s++){naCurva(l.P,s/60,P);poe(P[0],P[1],P[2],P[3])}return L.map(q=>Math.max(0,q[1]-q[0]))};
 const er=[];let tx='';for(let i=0;i<5;i++)for(const h of[.75,1.3]){barco(i,0,0);C.limpa();const m=MED[i],n=C.nasce({barco:i}).depe({x:0,z:m.vulto.dist,h,ja:1});anda(1);const w=lar(n),e=m.esc,base=w[0];if(!tx)tx=w.map(v=>f(v,1)).join(' ');
if(process.env.VER)console.log(NOME[i],h,w.map(v=>f(v,1)).join(' '));
  if(base<Math.max(...w.slice(4))*1.15)er.push(NOME[i]+' '+h+': barba não abre ('+f(base)+' contra '+f(Math.max(...w.slice(4)))+')');for(let k=1;k<6;k++)if(w[k]<Math.max(...w.slice(k+1))*.78)er.push(NOME[i]+' '+h+': cintura na faixa '+k+' ('+f(w[k])+')');if(w[7]>Math.max(w[4],w[5])*.75)er.push(NOME[i]+' '+h+': ponta larga');const al=n.pos[1]+TOPO*e*n.M[7];if(Math.abs(al-m.vulto.alto)>.5*e)er.push(NOME[i]+' altura '+f(al))}
 ok('contorno: ponta fina, nenhuma cintura e barba que abre, em todos os barcos',!er.length,u6(er)||'no bote, de baixo para cima (m): '+tx);C.limpa()}

// 4. roda e funil: nada entra no casco, com o barco balançando e a água embaixo dele descendo
{const nan=[],fura=[];let folga=9,qf='';global.FP={ok:true,st:{yaw:.4},campo:{olho:[0,1.2,0]},casco:null,agua:null};let agora=0;FP.agua=(x,z)=>({y:-agora*Math.exp(-((x*x+z*z)/(40+S.boat*60))),ix:0,iz:0});global.OFF={x:300,z:-90};
 for(let i=0;i<5;i++)for(const lado of[1,-1]){C.limpa();agora=0;let T=0;const Bz=C.barco,pose=()=>{const f0=FP;delete global.FP;barco(i,T,1);global.FP=f0;Bz.y=-agora+.12*Math.sin(T);FP.casco=p=>{const m=Bz.M;return[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2]+Bz.y,m[2]*p[0]+m[5]*p[1]+m[8]*p[2]]}};pose();const n=C.nasce({barco:i,lado}),m=MED[i];C.roda(i,lado).forEach((a,k)=>n.ponta(k,{dobra:.3,t:4}));
  const olha=j=>{T+=DT;pose();if(j%8)return;C.arruma(1);for(const r of n.R){if(!r)continue;for(let a=0;a<GH*4;a++)if(!isFinite(r.P[a]+r.B[a])){nan.push(NOME[i]);return}for(let s=0;s<=48;s++){naCurva(r.P,s/48,P);const d=dentro(i,P[0],P[1],P[2],P[3]*.8);if(d>.05)fura.push(NOME[i]+' braço '+r.k+' '+f(d)+' m t='+f(T,1));if(d&&-d<folga){folga=-d;qf=NOME[i]}}}
   for(let v=0;v<n.vaos;v++)if(n.teia)for(let q=0;q<5;q++){const a=(v*5+q)*4,b=(((v+1)%8)*5+q)*4;for(const h of[0,.25,.5,.75])  {const d=dentro(i,n.WR[a]+(n.WR[b]-n.WR[a])*h,n.WR[a+1]+(n.WR[b+1]-n.WR[a+1])*h,n.WR[a+2]+(n.WR[b+2]-n.WR[a+2])*h,.02);if(d>.02)fura.push(NOME[i]+' teia '+v+' '+f(d))}}};
  anda(6,olha);n.funil({t:3});anda(5,j=>{agora=Math.min(m.cava.funda,agora+DT*m.cava.funda/3);olha(j)});n.fecha({q:1,t:2});n.funil({ergue:m.cava.funda*.3,t:2});anda(4,olha);agora=0;anda(2,olha)}
 ok('roda e funil: nenhum número quebrado',!nan.length,u6(nan));ok('roda e funil: nem braço nem teia dentro do casco',!fura.length,fura.length?fura.length+' vezes: '+u6(fura):'o que passa mais perto fica a '+f(folga)+' m ('+qf+')');

 // 4b. as pontas de pé enrolam e desenrolam devagar, cada uma na sua hora, e acabam finas. Em comprimentos do braço: barco maior, braço maior e mais lento
 {const er=[];let mx=0,mn=9,fi=0;for(let i=0;i<5;i++){C.limpa();agora=0;S.boat=i;FP.casco=p=>p.slice();const n=C.nasce({barco:i}),m=MED[i],A=m.roda.alto,a=NV*4,ant=[],cx=[],vol=[];C.roda(i,1).forEach((q,k)=>n.ponta(k,{ja:1,dobra:.12,raio:m.roda.abre,alto:A}));
   anda(24,j=>{if(j%12)return;C.arruma(1);n.R.forEach((r,k)=>{const p=[r.P[a],r.P[a+1],r.P[a+2]];if(ant[k]){const v=Math.hypot(...p.map((x,c)=>x-ant[k][c]))/(12*DT);mx=Math.max(mx,v/A);if(v/A>.45)er.push(NOME[i]+' '+k+': '+f(v)+' m/s')}ant[k]=p;const c=cx[k]||(cx[k]=[1e9,-1e9,1e9,-1e9,1e9,-1e9]);p.forEach((x,d)=>{c[d*2]=Math.min(c[d*2],x);c[d*2+1]=Math.max(c[d*2+1],x)});fi=Math.max(fi,r.P[a+3]/m.esc);(vol[k]=vol[k]||[]).push(p[1])})});
   cx.forEach((c,k)=>{const q=Math.hypot(c[1]-c[0],c[3]-c[2],c[5]-c[4])/A;mn=Math.min(mn,q);if(q<.15)er.push(NOME[i]+' '+k+' quase não se mexe: '+f(q*A)+' m')});
   // vizinho que sobe e desce junto com o outro é poste no mesmo vento
   const cor=(u,w)=>{const n=u.length,s=v=>v.reduce((x,y)=>x+y,0)/n,a=s(u),b=s(w);let x=0,y=0,z=0;u.forEach((v,q)=>{x+=(v-a)*(w[q]-b);y+=(v-a)**2;z+=(w[q]-b)**2});return x/Math.sqrt(y*z)};let jun=0;for(let k=0;k<7;k++)if(cor(vol[k],vol[k+1])>.9)jun++;if(jun>2)er.push(NOME[i]+': '+jun+' pares juntos')}
  if(fi>.03)er.push('ponta rombuda: '+f(fi*200,1)+' cm');ok('roda: pontas finas que enrolam devagar, cada uma na sua hora',!er.length,u6(er)||'a mais rápida anda '+f(mx)+' da altura por segundo; a que menos anda, '+f(mn)+' da altura em 24 s; ponta de '+f(fi*200,1)+' cm no bote')}

 // 5. encosto: olho na altura e na distância pedidas, em cima da pessoa, e o corpo do lado de fora
 const er=[],den=[];let pior=0;for(let i=0;i<5;i++)for(const lado of[1,-1]){C.limpa();agora=0;let T=0;const Bz=C.barco,pose=()=>{const f0=FP;delete global.FP;barco(i,T,.6);global.FP=f0;FP.casco=p=>{const m=Bz.M;return[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2]+Bz.y,m[2]*p[0]+m[5]*p[1]+m[8]*p[2]]};FP.campo.olho=FP.casco(B3[i].eye)};pose();const m=MED[i],n=C.nasce({barco:i,lado}).encosta({lado,t:5}).olha('voce',{atraso:.5}),o=FORMA.corpo();
  anda(14,j=>{T+=DT;pose();if(j%30)return;C.arruma(1);for(let v=0;v<o.n;v+=2){const p=vertice(n,o,v),d=dentro(i,...p,0);if(d>0)den.push(NOME[i]+' corpo '+f(d))}for(const l of n.L)for(let s=0;s<=20;s++){naCurva(l.P,s/20,P);const d=dentro(i,P[0],P[1],P[2],P[3]*.9);if(d>.02)den.push(NOME[i]+' barba '+f(d))}});
  C.arruma(1);const e=n.oc,g=noBarco(...e),D=lado*g[0]-hbf(B3[i],g[2]);if(Math.abs(D-m.encosta.dist)>.6*m.esc)er.push(NOME[i]+' '+lado+': olho a '+f(D)+' m do casco');if(Math.abs(e[1]-m.encosta.olho)>.4*m.esc)er.push(NOME[i]+' '+lado+': olho a '+f(e[1])+' m da água');
  const v=FP.campo.olho,d=[v[0]-e[0],v[1]-e[1],v[2]-e[2]],L=Math.hypot(...d),M_=n.M,gx=n.olh[0],gy=n.olh[1],gz=Math.sqrt(Math.max(0,1-gx*gx-gy*gy)),w=[0,1,2].map(c=>M_[c]*gz+M_[3+c]*gy+M_[6+c]*gx),an=Math.acos(Math.min(1,(w[0]*d[0]+w[1]*d[1]+w[2]*d[2])/L))*57.3;pior=Math.max(pior,an);if(n.maos.length!=2||n.maos.some(b=>b.pega_<.8))er.push(NOME[i]+' '+lado+': os dois braços não chegaram à borda')}
 ok('encosto: olho no lugar pedido e os dois braços na borda',!er.length,u6(er));ok('encosto: o olho fica a menos de 3 graus da pessoa',pior<3,'pior '+f(pior,1)+' graus');ok('encosto: corpo e barba do lado de fora',!den.length,u6(den));

 // 6. tudo parado antes da queda, e a saída
 {S.boat=0;barco(0,0,0);C.limpa();agora=0;const n=C.nasce({barco:0}).encosta({ja:1});C.roda(0,1).forEach((a,k)=>k%2&&n.ponta(k,{ja:1}));anda(4);C.quieto(1,.5);anda(3);const foto=()=>{C.arruma(1);const l=[];for(const r of n.R)if(r)l.push(...r.P);for(const q of n.L)l.push(...q.P);for(const b of n.maos)l.push(...b.P);return l},a=foto();anda(1);const b=foto();let mx=0;a.forEach((v,j)=>mx=Math.max(mx,Math.abs(v-b[j])));ok('parado é parado: em 1 s nada anda 1 cm',mx<.01,f(mx*1000,1)+' mm');C.quieto(0,1.5);anda(2);
  n.vaza({t:.35});let q=0;anda(1.2,j=>{C.arruma(1);if(n.vis||n.R.some(r=>r&&r.fora)||C.bracos.length)q=j*DT});ok('saída: em meio segundo não há mais nada fora da água',q<.55,f(q)+' s')}
 C.limpa();delete global.FP;delete global.OFF}

// 7. braços que entram no barco: a história toda em cada barco, com o casco balançando
{// onde os braços sobem em cada barco: lado e distância da pessoa, da popa para a proa
 const PEGA=[[[-1,.4],[1,1],[-1,-1.2]],[[-1,.6],[1,1.4],[-1,-1.5]],[[-1,-.4],[1,.4],[-1,-2.5]],[[-1,.6],[1,3.1],[1,-1.3]],[[-1,8.4],[1,4.2],[1,-.4],[-1,1.8]]];
 const nan=[],dobra=[],fura=[],chao=[],ponta=[],estica=[],alto=[],encosta=[];let pior=9,pf=0,pp=0,sal=0,so='';
 for(let i=0;i<5;i++)for(let k=0;k<PEGA[i].length+1;k++)for(const mar of[0,1]){C.limpa();barco(i,0,mar);const[l,z]=PEGA[i][k]||[1,PEGA[i][0][1]],B=B3[i],b=C.braco({lado:l,z}),q=NOME[i]+' '+k;let T=0,ant=null;
   const olha=(j,fase)=>{T+=DT;barco(i,T,mar);if(j%4)return;C.quadro(DT*4);for(const x of C.bracos)x.dq=DT*4;C.arruma(1);for(let a=0;a<GH*4;a++)if(!isFinite(b.P[a])||!isFinite(b.B[a])){nan.push(q);return}
    // raio da curva contra a grossura, pela curva que a placa desenha
    let A=null,D=null;for(let s=0;s<=150;s++){naCurva(b.P,s/150,P);if(A&&D){const u=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],w=[P[0]-D[0],P[1]-D[1],P[2]-D[2]],lu=Math.hypot(...u),lw=Math.hypot(...w);if(lu>1e-4&&lw>1e-4){const c=Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1]+u[2]*w[2])/lu/lw)),ra=(lu+lw)/2/Math.max(Math.acos(c),1e-6)/Math.max(D[3],.02);pior=Math.min(pior,ra);if(ra<.5)dobra.push(q+' '+fase+' em '+f(s/150)+': raio '+f(ra))}
       const g=noBarco(...D),h=noBarco(...P),hb=hbf(B,Math.max(B.za,Math.min(B.zf,g[2]))),h2=hbf(B,Math.max(B.za,Math.min(B.zf,h[2]))),sh=shf(B,Math.max(B.za,Math.min(B.zf,g[2])));if(g[2]>B.za&&g[2]<B.zf&&h[2]>B.za&&h[2]<B.zf){if((Math.abs(g[0])>hb)!=(Math.abs(h[0])>h2)&&Math.min(g[1],h[1])<sh-.02&&Math.max(g[1],h[1])>-3){fura.push(q+' '+fase+' t='+f(T,1)+' '+f(sh-g[1]));pf=Math.max(pf,sh-g[1])}if(Math.abs(g[0])<hb-.05&&g[1]>0&&g[1]<B.fy-.02&&g[1]>-B.s0)chao.push(q+' '+fase+' '+f(B.fy-g[1]))}}A=D;D=P.slice()}
    const a=NV*4;if(ant){const d=Math.hypot(b.P[a]-ant[0],b.P[a+1]-ant[1],b.P[a+2]-ant[2])/(DT*4);if(d>sal){sal=d;so=q+' '+fase+' t='+f(T,2)}}ant=[b.P[a],b.P[a+1],b.P[a+2]]};
   b.sobe({t:4});anda(6,j=>olha(j,'sobe'));const alt=Math.max(...Array.from({length:NV},(_,j)=>b.P[(j+1)*4+1]));if(Math.abs(alt-MED[i].bordo.alt)>MED[i].bordo.alt*.2)alto.push(q+' '+f(alt)+' de '+MED[i].bordo.alt);
   b.pega({t:4});anda(6,j=>olha(j,'pega'));{const e=b.toque;let m=9;for(let s=0;s<=200;s++){naCurva(b.P,s/200,P);const g=noBarco(P[0],P[1],P[2]);m=Math.min(m,Math.hypot(g[0]-e[0],g[1]-e[1],g[2]-e[2]))}if(m>.14)encosta.push(q+' '+f(m))}
   const al=[l*(hbf(B,z)-Math.min(.7,B.b*.8)),B.fy+.3,z+.35];b.aponta(al);anda(5,j=>olha(j,'aponta'));{const a=NV*4,g=noBarco(b.P[a],b.P[a+1],b.P[a+2]),d=Math.hypot(g[0]-al[0],g[1]-al[1],g[2]-al[2]);pp=Math.max(pp,d);if(d>.1)ponta.push(q+' '+f(d))}
   b.pose({apalpa:1});anda(3,j=>olha(j,'apalpa'));b.pose({apalpa:0}).aperta(1);anda(2,j=>olha(j,'aperta'));b.escorrega({t:3});anda(4,j=>olha(j,'escorrega'));b.solta({t:2});anda(3,j=>olha(j,'solta'));b.desce();anda(14,j=>C.bracos.length&&olha(j,'desce'));if(C.bracos.length)estica.push(q+' não foi embora')}
 ok('braços: nenhum número quebrado',!nan.length,u6(nan));ok('braços: nenhuma dobra mais fechada que metade da grossura dele',!dobra.length,u6(dobra)||'raio da curva mais fechada: '+f(pior)+' vezes o raio do braço');ok('braços: ninguém atravessa o casco',!fura.length,fura.length?fura.length+' vezes, até '+f(pf)+' m: '+u6(fura):'');ok('braços: ninguém passa por baixo do piso',!chao.length,u6(chao));
 ok('braços: altura fora da água como no roteiro',!alto.length,u6(alto));ok('braços: encostam na borda',!encosta.length,u6(encosta));ok('braços: a ponta chega aonde mandaram',!ponta.length,u6(ponta)||'pior '+f(pp*100,1)+' cm');ok('braços: a ponta nunca dá pulo',sal<17,'no máximo '+f(sal,1)+' m/s, '+so);ok('braços: descem e somem',!estica.length,u6(estica))}

// 8. barco longe da origem do mundo e à deriva: a água tem de ser a do lugar do braço, e o olho acompanha o barco
{barco(0,0,0);C.limpa();global.OFF={x:430,z:-220};const mar=(X,Z)=>.6*Math.sin(X*.31+Z*.17);global.FP={ok:true,st:{yaw:0},campo:{olho:[0,1.2,0]},casco:p=>p.slice(),agua:(x,z)=>({y:mar(x+OFF.x,z+OFF.z),ix:0,iz:0})};
 const b=C.braco({lado:1,z:0});b.sobe({t:2});anda(6,i=>{if(i%4==0){b.dq=DT*4;C.arruma(1)}});ok('altura da água no lugar do braço',Math.abs(b.agy-mar(b.agx+OFF.x,b.agz+OFF.z))<1e-6&&b.cruza==1);C.limpa();
 const o=C.nasce({}).encosta({lado:1,z:0,maos:0});let a=1e9,z=-1e9;anda(20,i=>{OFF.x+=.9*DT;OFF.z+=.5*DT;if(i*DT>10&&i%10==0){C.arruma(1);a=Math.min(a,o.oc[0]);z=Math.max(z,o.oc[0])}});ok('encostado, ele acompanha o barco à deriva',z-a<.5,'varia '+f(z-a)+' m, a 1 m/s');
 // a pedra não sobe nem desce com a onda
 C.limpa();const p=C.nasce({}).pedra({x:0,z:46});let c=1e9,d=-1e9;anda(8,i=>{if(i%6==0){C.arruma(1);const y=p.pos[1];c=Math.min(c,y);d=Math.max(d,y)}});ok('pedra: parada enquanto o mar passa',d-c<.001&&p.mo[0]==1,'altura '+f(p.pos[1]+TOPO*p.M[7])+' m');C.limpa();delete global.FP;delete global.OFF}

// 9. custo de um quadro na pior hora: corpo, oito braços em volta, teia, boca e três a bordo
{C.limpa();barco(0,1,1);const n=C.nasce({barco:0}).encosta({ja:1});C.roda(0,1).forEach((a,k)=>n.ponta(k,{ja:1}));n.funil({ja:1});n.boca({ja:1,abre:1});for(let i=0;i<3;i++)C.braco({lado:i%2?1:-1,z:i-1}).pega();anda(2);const t=[];for(let i=0;i<400;i++){const a=performance.now();C.passo(DT);C.passo(DT);C.arruma(.5);t.push(performance.now()-a)}t.sort((a,b)=>a-b);ok('custo por quadro na pior hora',t[200]<1.5,'mediana '+f(t[200],3)+' ms');C.limpa()}

// 10. o cerco inteiro (colosso.js), lido do texto: horário das batidas, letras que o celular conhece e o que tem de ser desligado
{const le=n=>fs.readFileSync(path.join(R,n),'utf8'),t=le('colosso.js'),ta=le('tato.js'),i=t.indexOf('const BAT=['),h=[...t.slice(i,t.indexOf('}]];',i)+4).matchAll(/(?:^ {1,2}|\],)\[(\d+(?:\.\d+)?),o=>/gm)].map(m=>+m[1]);
 // vãos grandes só onde outra parte do arquivo conta a história: o cachalote (12 a 40), o silêncio de propósito (91 a 112) e os braços que sobem um a um (112 a 127)
 const bu=h.flatMap((x,j)=>j&&x-h[j-1]>13?[h[j-1]+' a '+x]:[]);ok('cerco: batidas em ordem, sem buraco fora dos três de propósito',h.length>50&&h.every((x,j)=>!j||x>=h[j-1])&&bu.join()=='12 a 40,91.4 a 112,112 a 127'&&h[h.length-1]<240,h.length+' batidas, a última aos '+h[h.length-1]+' s; vãos: '+bu.join(', '));
 const l=[...new Set([...t.matchAll(/treme\('(.)'\)/g)].map(m=>m[1]))],fal=l.filter(x=>!new RegExp('(^|[^\\w])'+x+'(\\(\\w*\\)\\{|:)').test(ta));ok('cerco: o celular conhece todas as letras',!fal.length,fal.join()||l.join(' '));
 const p=t.indexOf('function fim(o)'),fim=t.slice(p,p+1300),de=['FP.apaga()','FP.cabine(1)',"remove('recua')",'quieto(0','.tira()','.corta()','SND.cala=0','EFE.bio=0','K.fora.k=0','CLIMA.forca.V','G.lento=','NAV.ancora','cur=null'].filter(x=>!fim.includes(x));ok('cerco: no fim, tudo o que ele ligou se desliga',!de.length,de.join());
 // as medidas saem do casco mais parecido no comprimento: barco novo não precisa de linha nova
 const n=B3.length,L=i=>B3[i].zf-B3[i].za;ok('cerco: cada barco pega a coluna do seu comprimento',[0,1,2,3,4].every(i=>porte(i)==i&&C.med(i)===MED[i]),[0,1,2,3,4].map(i=>f(L(i),1)+' m -> '+porte(i)).join(', '));
 const er=[];for(const[za,zf,q]of[[-3,3.2,1],[-6,6.5,3],[-14,16,4],[-1.6,1.9,0]]){B3.push({...B3[0],za,zf});if(porte(n)!=q||C.med(n)!==MED[q])er.push(f(zf-za,1)+' m foi para '+porte(n));B3.pop()}ok('cerco: barco que ainda não existe acha a sua',!er.length,u6(er));
 const nu=['avó','neta','kraken','Lovecraft','luz=o'].filter(x=>new RegExp(x,'i').test(t));ok('cerco: nada da história antiga nem de obra dos outros',!nu.length,nu.join())}

console.log(ruim?ruim+' erro(s)':'tudo certo');
