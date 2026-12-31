// Confere o corpo e os braços do colosso sem tela: node testes/colosso.js   (perto de 10 s)
// Malhas e triângulos, medidas do roteiro, curva sem dobra impossível, ponta onde mandaram, nada atravessa o casco, salto só com gravidade e custo.
// O sorteio tem semente fixa (node testes/colosso.js 7 usa outra): duas rodadas dão o mesmo resultado
let sem=(+process.argv[2]||1)*2654435761>>>0;Math.random=()=>{sem=sem+0x6D2B79F5|0;let t=Math.imul(sem^sem>>>15,1|sem);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),oc=fs.readFileSync(path.join(R,'oceano.js'),'utf8');
const casco=new Function(oc.match(/const B3=\[[\s\S]*?\n\];/)[0]+oc.match(/const hbf=.*?;/)[0]+';return{B3,hbf,shf}')();Object.assign(global,casco,{S:{boat:0}});
const C=require(path.join(R,'colosso3d.js')),{FORMA,conta,NV,GH,naCurva=C.naCurva,PULSO}=C._,DT=1/120,M=C.MEDIDA,NOME=['bote','voadeira','lancha','traineira','navio'];
let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c){ruim++;process.exitCode=1}},f=(v,n=2)=>(+v).toFixed(n),anda=(s,cada)=>{for(let i=0;i<s/DT;i++){C.passo(DT);if(cada)cada(i)}},P=[0,0,0,0],Q=[0,0,0,0];
// o barco balança durante os testes: eixos do casco, como FP.casco faz no jogo
const barco=(i,t=0,m=1)=>{const B=C.barco,p=.05*m*Math.sin(t*1.3),r=.1*m*Math.sin(t*1.9+1),h=.4,sp=Math.sin(p),cp=Math.cos(p),sr=Math.sin(r),cr=Math.cos(r),sh=Math.sin(h),ch=Math.cos(h);S.boat=i;B.i=i;B.b=B3[i];B.y=.12*m*Math.sin(t);const mul=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let k=0;k<3;k++)o[c*3+k]=a[k]*b[c*3]+a[3+k]*b[c*3+1]+a[6+k]*b[c*3+2];return o};
 B.M.set(mul([ch,0,-sh,0,1,0,sh,0,ch],mul([1,0,0,0,cp,-sp,0,sp,cp],[cr,-sr,0,sr,cr,0,0,0,1])));B.h=h;B.s=sh;B.c=ch};
const noBarco=(x,y,z)=>{const B=C.barco,m=B.M;y-=B.y;return[m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z]};

// 1. malhas
{const nan=[],nor=[],idx=[];for(const k in FORMA){const o=FORMA[k]();if(o.v.some(v=>!isFinite(v)))nan.push(k);for(let i=0;i<o.n;i++){const l=Math.hypot(o.v[i*12+3],o.v[i*12+4],o.v[i*12+5]);if(Math.abs(l-1)>.01){nor.push(k);break}}if(Math.max(...o.I)>=o.n||o.n>65535)idx.push(k)}
 ok('malhas sem número quebrado',!nan.length,nan.join());ok('normais com tamanho 1',!nor.length,nor.join());ok('índices dentro da malha',!idx.length,idx.join());
 const t=conta();ok('corpo inteiro com até 1.500 triângulos (imagem leve)',t.corpoInteiro<=1500,t.corpoInteiro+'; longe '+t.corpoInteiroLonge+'; perto, só na completa, '+t.corpoInteiroPerto);ok('braço com até 260 triângulos (imagem leve)',t.braco<=260&&t.clava<=260,'braço '+t.braco+', com clava '+t.clava+'; longe '+t.bracoL+'; perto, só na completa, '+t.bracoP)}

// 2. medidas
{const o=FORMA.corpoP(),eix=(k,q)=>{let a=1e9,b=-1e9;for(let i=0;i<o.n;i++)if(q(o.v[i*12+7],o.v[i*12+8])){a=Math.min(a,o.v[i*12+k]);b=Math.max(b,o.v[i*12+k])}return[a,b]},ma=eix(2,(t,p)=>t==0&&p==0),la=eix(0,(t,p)=>t==0&&p==0),na=eix(0,(t,p)=>p==1&&t==0),ca=eix(0,(t,p)=>t==0&&p==2);
 const perto=(n,v,q,e=.04)=>ok(n+' '+q+' m',Math.abs(v-q)<=q*e,f(v));perto('manto: comprimento',ma[1]-ma[0],M.neta.manto);perto('manto: largura',la[1]-la[0],M.neta.largura);perto('nadadeira: de ponta a ponta',na[1]-na[0],M.neta.nadadeira[0],.06);perto('cabeça: largura',ca[1]-ca[0],M.neta.cabeca[1],.18);
 barco(0,0,0);C.limpa();const n=C.nasce({x:0,z:0,rumo:0,fundo:20}).pose({tent:1,abre:0});n.E[9]=n.alvo.tent=1;n.E[6]=0;anda(6);C.arruma(1);let zt=1e9,zn=-1e9;const L=[];for(let i=0;i<10;i++){const p=n.L[i].P;let s=0;for(let j=1;j<NV;j++)s+=Math.hypot(p[(j+1)*4]-p[j*4],p[(j+1)*4+1]-p[j*4+1],p[(j+1)*4+2]-p[j*4+2]);L.push(s)}
 perto('comprimento total esticada',4.98+.62+Math.max(L[8],L[9]),M.neta.total,.02);ok('oito braços de 5,0 a 5,8 m',L.slice(0,8).every(v=>v>4.95&&v<5.85),L.slice(0,8).map(v=>f(v,1)).join(' '));
 const d=[0,1,2,3,4].map(i=>{barco(i,0,0);C.limpa();const b=C.braco({lado:1,z:0});b.sobe({t:2});anda(8,j=>{if(j%4==0){C.quadro(DT*4);C.arruma(1)}});return b.agr*2});ok('braço da avó: grossura na linha d\'água como no roteiro',d.every((v,i)=>Math.abs(v-M.linha[i])<M.linha[i]*.18),d.map((v,i)=>NOME[i]+' '+f(v*100,0)+' cm (pedido '+f(M.linha[i]*100,0)+')').join(', '))}

// 3. braços: a história toda em cada barco, com o casco balançando
{const nan=[],dobra=[],fura=[],chao=[],ponta=[],estica=[],alto=[],encosta=[];let pior=9,mole=9,pf=0,pp=0,sal=0,so='';
 for(let i=0;i<5;i++)for(let k=0;k<M.pega[i].length+1;k++)for(const mar of[0,1]){C.limpa();barco(i,0,mar);const[l,z]=M.pega[i][k]||[1,M.pega[i][0][1]],B=B3[i],b=C.braco({lado:l,z,clava:k==1&&mar?1:0}),q=NOME[i]+' '+k;let T=0,ant=null,topo=0;
   const olha=(j,fase)=>{T+=DT;barco(i,T,mar);if(j%4)return;C.quadro(DT*4);C.arruma(1);for(let a=0;a<GH*4;a++)if(!isFinite(b.P[a])||!isFinite(b.B[a])){nan.push(q);return}
    // raio da curva contra a grossura, pela curva que a placa desenha
    let A=null,D=null,E=null;for(let s=0;s<=150;s++){naCurva(b.P,s/150,P);if(A&&D){const u=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],w=[P[0]-D[0],P[1]-D[1],P[2]-D[2]],lu=Math.hypot(...u),lw=Math.hypot(...w);if(lu>1e-4&&lw>1e-4){const c=Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1]+u[2]*w[2])/lu/lw)),ra=(lu+lw)/2/Math.max(Math.acos(c),1e-6)/Math.max(D[3],.02);if(b.clava)mole=Math.min(mole,ra);else pior=Math.min(pior,ra);if(ra<(b.clava?.35:.8))dobra.push(q+' '+fase+' em '+f(s/150)+': raio '+f(ra))}
       // atravessou a parede abaixo da borda?
       const g=noBarco(...D),h=noBarco(...P),hb=hbf(B,Math.max(B.za,Math.min(B.zf,g[2]))),h2=hbf(B,Math.max(B.za,Math.min(B.zf,h[2]))),sh=shf(B,Math.max(B.za,Math.min(B.zf,g[2])));if(g[2]>B.za&&g[2]<B.zf&&h[2]>B.za&&h[2]<B.zf){if((Math.abs(g[0])>hb)!=(Math.abs(h[0])>h2)&&Math.min(g[1],h[1])<sh-.02&&Math.max(g[1],h[1])>-3){fura.push(q+' '+fase+' t='+f(T,1)+' '+f(sh-g[1]));pf=Math.max(pf,sh-g[1])}if(Math.abs(g[0])<hb-.05&&g[1]>-.6*0&&g[1]<B.fy-.02&&g[1]>-B.s0)chao.push(q+' '+fase+' '+f(B.fy-g[1]))}}A=D;D=P.slice()}
    const a=(NV)*4;if(ant){const d=Math.hypot(b.P[a]-ant[0],b.P[a+1]-ant[1],b.P[a+2]-ant[2])/(DT*4);if(d>sal){sal=d;so=q+' '+fase+' t='+f(T,2)}}ant=[b.P[a],b.P[a+1],b.P[a+2]];topo=Math.max(topo,b.P[a+1],b.P[a-7],b.P[a-15],b.P[a-23])};
   b.sobe({t:4});anda(6,j=>olha(j,'sobe'));const alt=Math.max(...Array.from({length:NV},(_,j)=>b.P[(j+1)*4+1]));if(Math.abs(alt-M.alt[i])>M.alt[i]*.2)alto.push(q+' '+f(alt)+' de '+M.alt[i]);
   b.pega({t:4});anda(6,j=>olha(j,'pega'));{naCurva(b.P,1,P);const e=b.toque;let m=9;for(let s=0;s<=200;s++){naCurva(b.P,s/200,P);const g=noBarco(P[0],P[1],P[2]);m=Math.min(m,Math.hypot(g[0]-e[0],g[1]-e[1],g[2]-e[2]))}if(m>.12+C.grossura(1)*.4*0)encosta.push(q+' '+f(m))}
   const al=[l*(hbf(B,z)-Math.min(.7,B.b*.8)),B.fy+.3,z+.35];b.aponta(al);anda(5,j=>olha(j,'aponta'));{const a=NV*4,g=noBarco(b.P[a],b.P[a+1],b.P[a+2]),d=Math.hypot(g[0]-al[0],g[1]-al[1],g[2]-al[2]);pp=Math.max(pp,d);if(d>.1)ponta.push(q+' '+f(d))}
   b.aperta(1);anda(2,j=>olha(j,'aperta'));b.escorrega({t:3});anda(4,j=>olha(j,'escorrega'));b.solta({t:2});anda(3,j=>olha(j,'solta'));b.desce();anda(14,j=>C.bracos.length&&olha(j,'desce'));if(C.bracos.length)estica.push(q+' não foi embora')}
 const u=a=>[...new Set(a)].slice(0,6).join('; ');ok('braços: nenhum número quebrado',!nan.length,u(nan));ok('braços: nenhuma dobra mais fechada que a grossura dele (na clava, que é mole, até 0,35)',!dobra.length,u(dobra)||'raio da curva mais fechada: '+f(pior)+' vezes o raio do braço; na clava '+f(mole));ok('braços: ninguém atravessa o casco',!fura.length,fura.length?fura.length+' vezes, até '+f(pf)+' m: '+u(fura):'');ok('braços: ninguém passa por baixo do piso',!chao.length,u(chao));
 ok('braços: altura fora da água como no roteiro',!alto.length,u(alto));ok('braços: encostam na borda',!encosta.length,u(encosta));ok('braços: a ponta chega aonde mandaram',!ponta.length,u(ponta)||'pior '+f(pp*100,1)+' cm');ok('braços: a ponta nunca dá pulo',sal<17,'no máximo '+f(sal,1)+' m/s, '+so);ok('braços: descem e somem',!estica.length,u(estica))}

// 4. olho, salto e sumiço
{const er=[];for(let i=0;i<5;i++)for(const lado of[-1,1])for(const frente of[1,-1]){barco(i,0,0);C.limpa();const n=C.nasce({x:30,z:0}).mostra({lado,frente,z:.5,ja:1});anda(7);C.arruma(1);const e=n.olho(n.lo),g=noBarco(...e),di=i>3?4:2.2;const D=lado*g[0]-hbf(B3[i],.5);if(Math.abs(D-di)>.25||Math.abs(e[1]+1.5)>.25||Math.abs(g[2]-.5)>.3)er.push(NOME[i]+' '+lado+' '+frente+': '+f(D)+' m do casco, '+f(e[1])+' de fundo, z '+f(g[2]));
  // o olho tem de estar voltado para cima e para o barco
  const x=n.lo?-1:1,no=[n.M[0]*x,n.M[1]*x,n.M[2]*x],pb=noBarco(no[0],no[1]+C.barco.y,no[2]);if(no[1]<.25||pb[0]*lado>0)er.push(NOME[i]+' '+lado+' '+frente+' vira o olho para '+pb.map(v=>f(v,1)))}
 ok('olho na flor d\'água, na distância pedida e virado para a pessoa',!er.length,er.slice(0,4).join('; '))}
{barco(0,0,0);C.limpa();const n=C.nasce({x:0,z:0});let saiu=0,caiu=0,topo=0,g=0,x0,y0=0,z0,vy=null,nan=0;n.aoRomper=()=>{saiu=n.t;x0=n.E[0];y0=n.E[1];z0=n.E[2];vy=null};n.aoCair=()=>{caiu=n.t};n.salta({x:0,z:34,rumo:1.2});let D=0;anda(8,i=>{if(!isFinite(n.E[1]))nan++;if(saiu&&!caiu){const v=n.v[1];if(vy!==null)g=Math.max(g,Math.abs((v-vy)/DT+9.81));vy=v;topo=Math.max(topo,n.E[1]);D=Math.hypot(n.E[0]-x0,n.E[2]-z0)}if(i%6==0){C.arruma(1);for(const l of n.L)if(l.P.some(v=>!isFinite(v)))nan++}});
 ok('salto: sai e cai',saiu>0&&caiu>saiu,f(caiu-saiu)+' s no ar');ok('salto: só a gravidade no ar',g<.01);ok('salto: sobe 7,6 m e anda perto de 17 m',Math.abs(topo-y0-7.6)<.6&&D>14&&D<20,'sobe '+f(topo-y0)+' m, a cabeça passa a '+f(topo)+' m da água, '+f(D)+' m para a frente até o nariz bater');ok('salto: nada quebra',!nan)}
{const p=Math.min(...Object.values(PULSO));ok('nenhuma luz pisca mais de uma vez por segundo',p>=1,'a mais rápida leva '+f(p,1)+' s')}

// 5. barco longe da origem do mundo e à deriva: a água tem de ser a do lugar do braço, e quem passa por baixo tem de passar por baixo
{barco(0,0,0);C.limpa();global.OFF={x:430,z:-220};const mar=(X,Z)=>.6*Math.sin(X*.31+Z*.17);global.FP={ok:true,st:{yaw:0},casco:p=>p.slice(),agua:(x,z)=>({y:mar(x+OFF.x,z+OFF.z),ix:0,iz:0})};
 const b=C.braco({lado:1,z:0});b.sobe({t:2});anda(6,i=>{if(i%4==0){b.dq=DT*4;C.arruma(1)}});ok('altura da água no lugar do braço',Math.abs(b.agy-mar(b.agx+OFF.x,b.agz+OFF.z))<1e-6&&b.cruza==1);C.limpa();
 const n=C.nasce({}).passa();let m=1e9;anda(40,()=>{OFF.x+=.7*DT;OFF.z+=.3*DT;m=Math.min(m,Math.hypot(n.E[0]-OFF.x,n.E[2]-OFF.z))});ok('passa por baixo mesmo com o barco à deriva',m<1,'cabeça a '+f(m)+' m do meio do barco');C.limpa();
 const o=C.nasce({}).mostra({lado:1,z:0});let pi=0;anda(25,i=>{OFF.x+=.9*DT;OFF.z+=.5*DT;if(i*DT>10&&i%10==0){C.arruma(1);pi=Math.max(pi,Math.abs(o.olho(o.lo)[0]-OFF.x-hbf(B3[0],0)-2.2))}});ok('olho acompanha o barco à deriva',pi<.5,'erra no máximo '+f(pi)+' m, a 1 m/s');C.limpa();delete global.FP;delete global.OFF}

// 6. a avó de boca para cima, a 14 m: nada dela pode furar a água nem chegar ao casco
{const m=[];for(const ja of[1,0]){barco(0,0,0);C.limpa();const n=C.nasce({escala:C.AVO}).leque({fundo:14,ja});anda(25,i=>{if(i%60==0){C.arruma(1);for(const l of n.L)for(let j=1;j<=NV;j++)m.push(l.P[j*4+1])}})}const a=Math.max(...m);ok('leque: tudo debaixo do barco',a<-2.5,'o braço mais alto passa a '+f(-a,1)+' m de fundo');C.limpa()}

// 7. custo de um quadro: 6 braços e a neta
{C.limpa();barco(3,1,1);C.nasce({x:9,z:0,fundo:2}).nada({rumo:1});for(let i=0;i<6;i++)C.braco({lado:i%2?1:-1,z:i-2}).pega();anda(2);const t=[];for(let i=0;i<400;i++){const a=performance.now();C.passo(DT);C.passo(DT);C.arruma(.5);t.push(performance.now()-a)}t.sort((a,b)=>a-b);ok('custo por quadro, com 6 braços e a neta',t[200]<1.5,'mediana '+f(t[200],3)+' ms')}
// 8. o acontecimento inteiro (colosso.js), lido do texto: horário das batidas, letras que o celular conhece e o que tem de ser desligado
{const fs=require('fs'),p=require('path').join(__dirname,'..'),t=fs.readFileSync(p+'/colosso.js','utf8'),ta=fs.readFileSync(p+'/tato.js','utf8'),i=t.indexOf('const BAT=['),h=[...t.slice(i,t.indexOf('\n ];',i)).matchAll(/(?:^ {1,2}|\],)\[(\d+(?:\.\d+)?),o=>/gm)].map(m=>+m[1]);
 ok('avó: batidas em ordem, sem buraco de mais de 17 s (o fim, depois dos 252 s, tem relógio próprio)',h.length>40&&h.every((x,j)=>!j||x>=h[j-1]&&(x-h[j-1]<=17||h[j-1]>=252))&&h[h.length-1]<300,h.length+' batidas, a última aos '+h[h.length-1]+' s');
 const l=[...new Set([...t.matchAll(/treme\('(.)'\)/g)].map(m=>m[1]))],fal=l.filter(x=>!new RegExp('(^|[^\\w])'+x+'(\\(\\w*\\)\\{|:)').test(ta));ok('avó: o celular conhece todas as letras',!fal.length,fal.join()||l.join(' '));
 const fim=t.slice(t.indexOf('function fim(o)'),t.indexOf('function fim(o)')+1800),de=['K.fora.k=0','SND.cala=0','EFE.bio=0','G.lento=','CLIMA.forca.V','.corta()','fixos','lampOff','NAV.ancora'].filter(x=>!fim.includes(x));ok('avó: no fim, tudo o que ela ligou se desliga',!de.length,de.join())}

console.log(ruim?ruim+' erro(s)':'tudo certo');
