// O Cerco (COLOSSO): o maior acontecimento do jogo e o único feito para dar medo. Quatro minutos de noite. Roteiro, medidas e fontes: docs/o-cerco.md.
// O corpo é de colosso3d.js, a noite é de noite.js (FP.noite, FP.prende, FP.clarao, FP.lampiao), a água que sobe e some é FP.queda (QUEDA, oceano.js) e os sons são SND.bicho (som.js). Aqui está só a história: o que acontece, quando, e o que a pessoa muda.
//   ?grande=o-cerco  (com &barco= &regiao= &t=segundo &fim=olhou|apertou|comeu)    ?cena=cerco  a cena pronta do Boletim
//   COLOSSO.sorteia(h,c)  a chance rara no jogo comum, uma vez por noite     COLOSSO.o  a cena que está correndo     COLOSSO.desenha(fer,U)  o que ela põe dentro do barco
// 0 a 50 s   noite boa: a névoa com a Lua atrás, uma pedra pequena na frente dela, um cachalote quieto; e os sons do mundo saem um por vez
// 50 a 91    o barco para, a pedra desce, um reflexo que não treme pisca na água
// 91 a 112   nada. O pingo que devia cair não cai
// 112 a 167  braços de pé nas costas de quem olha; a roda fecha; a água some e o barco cai dentro dele, ao lado da boca; uma ponta apalpa o que há a bordo e para diante da pessoa
// 167 a 205  ninguém; depois ele de pé contra o relâmpago, com os braços em volta; depois o olho, na borda
// 205 a 249  ele some num puxão, o barco cai no buraco, e um de três finais, conforme o que a pessoa fez
// Nada disso é avisado nem explicado na tela, e a escolha também não. Números de docs/o-cerco.md; tempos e forças são ajuste do jogo. Nada quebra, nada comprado se perde, e tudo que a cena liga ela desliga em fim(o), por qualquer saída.
// As medidas por barco saem todas de COLOSSO3D.med(barco), que escolhe pelo comprimento do casco. Não ponha lista de cinco aqui.
const COLOSSO=(()=>{
 const K=CENAS.kit,{ouve,depois,treme,vol,gotas,rumo,olhar,bicho,chama,alto}=K,{rd,cl}=GRANDES,PI=Math.PI,ID='o-cerco',CACH='physeter-macrocephalus',BI=SND.bicho,TJ=SND.tijolo;
 const mi=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},vira=a=>Math.atan2(Math.sin(a),Math.cos(a)),FASE=[0,50,91,167,205,249],FINAIS={olhou:1,apertou:2,comeu:4};
 let cur=null,marcas=[],hist=null,volta=null,beira=0;// beira: a pessoa foi levada até a borda e ainda não voltou

 // ---------- Lugares ----------
 const B_=()=>B3[S.boat],M_=()=>COLOSSO3D.med(),grande=()=>B_().b>1.5;// grande: do meio do convés a borda tapa a água de perto
 // l metros para a direita e z para a frente do barco, só pelo rumo: lugar no mundo; rel no mundo a partir do barco; a_ por rumo e distância
 const lugar=(l,z)=>{const h=FP.st.yaw,s=Math.sin(h),c=Math.cos(h);return[OFF.x+l*c+z*s,OFF.z+z*c-l*s]},rel=(l,z)=>{const p=lugar(l,z);return{x:p[0]-OFF.x,z:p[1]-OFF.z}},a_=(az,d)=>[OFF.x+Math.sin(az)*d,OFF.z+Math.cos(az)*d];
 // da posição no mundo (a partir do barco) para os eixos do barco
 const noBarco=p=>{const o=FP.casco([0,0,0]),d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]];return[[1,0,0],[0,1,0],[0,0,1]].map(e=>{const q=FP.casco(e);return d[0]*(q[0]-o[0])+d[1]*(q[1]-o[1])+d[2]*(q[2]-o[2])})};
 const olhos=()=>noBarco(FP.campo.olho),naVista=(a,l=.6)=>Math.abs(vira(a-olhar()))<l,vivo=b=>!!b&&!b.fim,para=(o,k)=>{const h=FP.st.yaw;return[Math.cos(h)*o.l*k,-Math.sin(h)*o.l*k]};
 // metros do casco até um ponto (eixos do barco), e o lugar mais perto em que cabe uma coisa que precisa de fo metros de folga, de radianos à esquerda do olhar: nada dele nasce onde ninguém está olhando, nem atrás da vara.
 // No barco pequeno o lado dele é o que a pessoa olha agora; no grande ela já está na borda, e o lado não muda
 const doCasco=(x,z)=>{const b=B_();let d=99;for(let i=0;i<=24;i++){const q=mi(b.za,b.zf,i/24);d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x)-hbf(b,q)),z-q))}return d};
 const posto=(o,fo,de=.36)=>{const e=olhos(),y=vira(FP.look.y-de);let a;if(grande()){const m=o.l*PI/2;a=m+cl(vira(y-m),-1.1,1.1)}else{const s=Math.sin(y)<0?-1:1;a=Math.abs(Math.sin(y))<.4?s*(Math.cos(y)>0?.41:PI-.41):y;o.l=s}
  let r=.6,x=0,z=0;for(;r<30;r+=.1){x=e[0]+Math.sin(a)*r;z=e[2]+Math.cos(a)*r;if(doCasco(x,z)>=fo)break}return{x,z,a,r}};
 // o que há no corrimão (boatMesh, oceano.js), por porte: onde começa, de quanto em quanto há um pau, quanto fica para dentro da borda e a que altura estão as barras
 const GRADE=[,,{z:.6,a:.55,d:.05,h:[.42]},,{z:-2,a:1.05,d:.12,h:[.28,.55]}];
 // a borda, ou o corrimão, está na frente de um ponto? Eixos do barco
 const tapado=(e,p)=>{const b=B_(),g=GRADE[porte(S.boat)],d=g?g.d:0,em=k=>[0,1,2].map(i=>mi(e[i],p[i],k)),fo=k=>{const q=em(k);return Math.abs(q[0])-hbf(b,q[2])+d};let a=0,c=1;if(fo(1)<0)return 1;for(let i=1;i<=30;i++)if(fo(i/30)>0){c=i/30;break}else a=i/30;for(let i=0;i<8;i++){const m=(a+c)/2;fo(m)>0?c=m:a=m}const q=em(c),h=q[1]-shf(b,q[2]);if(h<.04)return 1;if(!g||q[2]<g.z-.05||h>g.h[g.h.length-1]+.05)return 0;const w=(q[2]-g.z)/g.a;return g.h.some(v=>Math.abs(h-v)<.05)||Math.abs(w-Math.round(w))*g.a<.06?1:0};
 // onde o olho espia: o mais perto do olhar e do casco em que nem a borda nem o corrimão passa na frente dele, com a testa inteira do lado de fora. r é a distância da pessoa
 const mirante=(o,fo)=>{const e=olhos(),m=M_(),y=m.esc*.28,w=m.olho*.42;let b=null,k=9;const de=posto(o,fo,.3);for(let i=0;i<=16;i++){const a=de.a+(i+1>>1)*(i&1?1:-1)*.07;if(grande()&&Math.abs(vira(a-o.l*PI/2))>1.2)continue;const s=Math.sin(a),c=Math.cos(a);if(s*o.l<.3)continue;let r0=0;for(let r=.6;r<16;r+=.2){const x=e[0]+s*r,z=e[2]+c*r;if([-1.5,0,1.5].some(q=>doCasco(x+c*q*m.esc,z-s*q*m.esc)<(q?.4:fo)))continue;r0=r0||r;if(r-r0>4)break;let t=0;for(const[u,v]of[[0,0],[0,w],[0,-w],[w,0],[-w,0]])t+=tapado(e,[x+c*u,y+v,z-s*u]);const n=Math.abs(a-de.a)*1.3+(r-r0)*.14+t*.35+(grande()?r*.12:0)/* da borda alta ele já fica longe: melhor um pouco de lado que miúdo */;if(n<k){k=n;b={x,z,a,r}}}}return b||de};
 // onde o braço passa a borda: perto do rumo do olhar, e nunca colado em quem está a bordo
 const naBorda=o=>{const e=olhos(),b=B_(),a=vira(FP.look.y+.12),s=Math.cos(a)<-.35&&e[2]-1.25>b.za+.5?-1:1,k=Math.abs(Math.tan(a)),d=cl(Math.abs(o.l*b.b-e[0])/Math.max(k,.2),1.15,2);return cl(e[2]+s*d,b.za+.5,b.zf*.62)};
 // rumo aberto: água para a pedra e para o vulto. O mais perto do que se pediu
 const aberto=(a,l)=>{const m=M_();for(let i=0;i<16;i++){const b=a+l*(i>>1)*.3*(i&1?-1:1);if([m.pedra.dist,m.vulto.dist].every(d=>MARGEM.livre(Math.sin(b)*d,Math.cos(b)*d,3)))return b}return a};
 const no=(x,z,f)=>SND.em(x,z,f);
 // para onde ela pode ver: na cabine, o meio da janela mais perto do olhar
 // atrás de um vidro. O comando e a torre da lancha oceânica são abertos: lá vale a conta de quem está fora
 const noVidro=()=>BORDO.dentro&&!!CABINE[S.boat];
 const visto=()=>{const v=BORDO.dentro&&CABINE[S.boat]?.v;if(!v)return olhar();const e=olhos(),y=vira(FP.look.y),z=CABINE[S.boat].z-e[2];let a=0,d=9;for(const q of v){const g=Math.atan2((q[0]+q[2])/2-e[0],z),k=Math.abs(vira(g-y));if(k<d){d=k;a=g}}return FP.st.yaw+a};
 // de dentro da cabine só se vê pelo vidro: o corpo que nasce agora vem do lado que tem janela
 // e a janela desse lado, perto dos 45 graus: o ângulo a partir da proa e o lugar dela na parede
 const janelaDe=o=>{const w=CABINE[S.boat],e=olhos();let a=.8,x=0,d=9;if(w)for(const v of w.v){const c=(v[0]+v[2])/2,g=Math.atan2((c-e[0])*o.l,w.z-e[2]),k=Math.abs(g-.75);if(g>0&&k<d){d=k;a=g;x=c}}return{a,x}};
 const doVidro=o=>{const v=BORDO.dentro&&CABINE[S.boat]?.v;if(!v)return;const m=v.reduce((s,q)=>s+(q[0]+q[2])/2,0)/v.length;if(Math.abs(m)>.2)o.l=Math.sign(m)};

 // ---------- Sons que só esta cena tem ----------
 const SOM={// a boca abrindo ao lado do casco: ar molhado que sai devagar, e a água que escorre para dentro
  boca:v=>{TJ.R('lowpass',260,120,2.4,.3*v,1);TJ.R('bandpass',540,260,2,.12*v,.8,.1,1.6)},escorre:v=>{TJ.R('bandpass',760,240,3.4,.16*v,.3,0,.9);TJ.R('lowpass',320,130,3.2,.2*v,.6)}};
 // um pingo na ponta da vara, sempre na frente de quem está a bordo. Sem vara à mão, cai da beirada
 const pingo=(o,v=.5)=>{const d=BORDO.dentro,t=!d&&ROD.ok&&!NAV.remo?ROD.tip():null,p=t?[t[0]+OFF.x,t[2]+OFF.z]:a_(olhar(),1.6),X=p[0]-OFF.x,Z=p[1]-OFF.z;if(t&&!d)FP.pinga(t.slice(),[0,-.1,0],1);depois(t?.4:.1,()=>{if(!o.vai)return;SIN.anel(p[0],p[1],.3,1.5,.7);no(p[0],p[1],()=>BI.pingo(v))})};

 // ---------- A roda: os braços de pé em volta do barco ----------
 // lugares de costume: oito, a volta toda (VOLTA, colosso3d.js)
 const nasceR=(o,k,q)=>{const m=M_();o.R[k].f=1;o.ult=k;o.tr=o.T;o.n.ponta(k,{raio:m.roda.abre,alto:m.roda.alto,dobra:.12,...q});const p=naRoda(o,k);FP.EFE.mexe=[p[0],p[1],1.6,.5];return p};
 const naRoda=(o,k)=>{const a=FP.st.yaw+o.R[k].az,m=M_(),z=lugar(0,m.meio),r=m.roda.abre*m.roda.volta[k][1];return[z[0]+Math.sin(a)*r,z[1]+Math.cos(a)*r]};
 const fora=(o,k)=>Math.abs(vira(FP.st.yaw+o.R[k].az-olhar()));
 // onde está a boca, no mundo (a partir do barco)
 const naBoca=o=>{const r=rel(o.bo.x,o.bo.z);return[r.x,FP.agua(r.x,r.z).y+.35,r.z]};
 const abre=(o,t=1.5)=>{if(!vivo(o.n)||o.bl)return;o.n.boca({abre:1,t});const p=naBoca(o);no(p[0]+OFF.x,p[2]+OFF.z,()=>{SOM.boca(.8*alto());LEGENDA.diz('um sopro molhado',p[0],p[2],6)})},fecha_=(o,t=2)=>{if(!vivo(o.n)||o.bl)return;o.n.boca({abre:0,t});depois(t*.92,()=>{if(o.vai){BI.bico(.62);treme('u')}})};

 // ---------- Batida por batida: [segundo, o que acontece] ----------
 const BAT=[
  // o lado dele fica decidido aqui, até o fim: o de quem olha; olhando para a proa ou a popa, o da Lua. A névoa nasce a 25 graus do olhar, com a pedra na frente
  [0,o=>{const s=Math.sin(vira(FP.look.y)),L=sky.md?Math.sin(vira(Math.atan2(sky.md[0],sky.md[2])-FP.st.yaw)):1;o.l=Math.abs(s)>.12?Math.sign(s):L<0?-1:1;o.az=aberto(olhar()+o.l*.44,o.l);const m=M_(),p=a_(o.az,m.pedra.dist);
    FP.noite(1,{az:o.az,t:12,alto:.3,luz:.75});// um fio de névoa se junta na frente do lugar da pedra. Ela nasce atrás dele: quando ele vai embora, já estava lá
    o.vp=p;if(naVista(o.az,1))FP.fio({az:o.az,d:m.pedra.dist*.86,alto:m.pedra.alto*1.25,larg:.4,a:1.7,junta:3.4,fica:1.3,sai:7,anda:.045*o.l});o.som=1}],
  [3.6,o=>{o.n=COLOSSO3D.nasce({lado:o.l}).pedra({x:o.vp[0]-OFF.x,z:o.vp[1]-OFF.z,ja:1})}],
  // ---- o cachalote: vem do rumo da pedra, cruza a proa e para do outro lado do barco. O barco fica no meio
  [12,o=>{const p=o.bl?a_(o.az-o.l*.3,95):a_(o.az-o.l*.12,31+B_().zf),b=o.ca=bicho(o,CACH,{x:p[0],z:p[1],rumo:rumo(p[0],p[1])+PI,fundo:1.4,escala:.78});if(b&&o.bl)b.nada(o.az+PI/2,1.4,.9);else if(b){b.preso=1;b.faz('nada',{vel:2.6,fundo:.9});o.ro=1}}],
  // ---- os sons do mundo saem um por vez
  [40,o=>SND.some({ar:1})],[43,o=>SND.some({mar:1})],[46,o=>SND.some({casco:1})],[48.6,o=>SND.some({madeira:1})],
  // ---- o barco para
  [50,o=>FP.prende(1,{t:4})],
  [57,o=>{if(o.bl)return;BI.toc(.8*alto(),-.3);treme('u')}],
  [60.4,o=>{if(!o.bl)o.cardume={x:OFF.x,z:OFF.z,p:300,r:16,q:1}}],
  [62.5,o=>{if(o.bl)return;for(const t of[0,.42])depois(t,()=>{if(o.vai){BI.toc(.7*alto(),1.1+t);treme('u')}})}],
  [64,o=>vivo(o.n)&&o.n.desce({vel:M_().pedra.alto/21})],
  [66,o=>{const s=Math.sin(FP.look.y);if(Math.abs(s)>.12)o.l=Math.sign(s)}],
  // ---- o segundo reflexo: o do lampião treme, este não. Perto, e à esquerda do olhar
  [74,o=>{if(o.bl)return;doVidro(o);let p;if(noVidro()){const e=olhos(),a=FP.st.yaw+janelaDe(o).a*o.l,d=e[1]*2.9;p={x:FP.campo.olho[0]+Math.sin(a)*d,z:FP.campo.olho[2]+Math.cos(a)*d}}else{const q=mirante(o,M_().reflexo),k=(q.r+.9)/q.r,e=olhos();o.rp=rel(q.x,q.z);p=rel(mi(e[0],q.x,k),mi(e[2],q.z,k))/* nasce quase um metro mais longe, e vem */}o.re=p;o.rz=Math.atan2(p.x,p.z);o.r=COLOSSO3D.nasce({lado:o.l}).tona({...p,brilho:.5,palpebra:.44}).olha('voce',{atraso:.9})}],
  // uma fresta; fecha; e então abre inteiro, uma vez só, com a pupila fina e a íris à mostra. Vem um pouco para perto enquanto olha
  [78.6,o=>vivo(o.r)&&o.r.pose({palpebra:1.3,pupila:.1}).pisca({fecha:.5,fica:.6,abre:1.7})],
  [82,o=>{if(vivo(o.r)&&o.rp)o.r.vai({...o.re=o.rp,vel:.3})}],
  // a pálpebra fecha e, mal encosta, ele afunda: a água se junta em cima
  [86.2,o=>vivo(o.r)&&o.r.pisca({fecha:.8,fica:9})],[87.15,o=>{if(!vivo(o.r))return;o.r.desce({vel:1.1});const x=o.re.x+OFF.x,z=o.re.z+OFF.z;FP.EFE.mexe=[x,z,1.8,.5];for(const t of[.5,1,1.6])depois(t,()=>o.vai&&SIN.anel(x,z,.5,2.6,.5))}],
  [91,o=>{if(vivo(o.r)){o.r.tira();o.r=null}}],
  // a névoa clareia e dá a volta toda, e não há pedra. Daqui em diante há claro atrás do que estiver de pé, em qualquer lado
  [91.4,o=>{if(vivo(o.n))o.n.tira();o.n=null;FP.nevoa({alto:.33,luz:1,larg:3.7,t:12})}],
  // ---- 91 a 112: nada. O pingo dos 105 e o dos 112 não caem, e o próximo é nas costas
  [112,o=>{if(o.bl)return;doVidro(o);const m=M_();o.n=COLOSSO3D.nasce({lado:o.l});o.R=COLOSSO3D.roda(S.boat,o.l).map(az=>({az}));let k=0;o.R.forEach((r,i)=>{if(fora(o,i)>fora(o,k))k=i});
    const p=nasceR(o,k,{ja:1});no(p[0],p[1],()=>BI.pingo(.95));treme('h');o.tr=o.T+1}],
  // ---- a roda fecha
  [127,o=>{if(o.bl)return;const m=M_();o.R.forEach((r,k)=>{if(!r.f)nasceR(o,k,{t:3});o.n.ponta(k,{raio:m.roda.fecha,dobra:.42,t:4})});const p=lugar(o.l*(B_().b+1),olhos()[2]);no(p[0],p[1],()=>BI.couro(.6*alto(),3.2));treme('m')}],
  [131,o=>{COLOSSO3D.quieto(1,1);o.som=0}],
  // ---- a primeira queda. É o barco que sobe; depois a água vai embora
  [133.5,o=>{corta(o);ferro(o);treme('U');o.peso=1;const q=o.bl?null:posto(o,M_().boca,.3);if(vivo(o.n))o.n.lado=o.l;if(q)o.bo=q;if(noVidro())o.bo={x:o.l*(hbf(B_(),olhos()[2]+.6)+M_().boca),z:olhos()[2]+.6};const f=M_().cava.funda;
    o.qd=FP.queda({n:1,lado:o.l,cava:f,fundo:22,enche:8,cor:'#07090d',avisa:x=>{if(!o.vai)return;if(x=='cai'){o.peso=0;treme('z');COLOSSO3D.quieto(0,.6)}else if(x=='bate'){treme('Q');SND.dentroDele(1);o.gira=1}else if(x=='enche'){treme('O')}else if(x=='fim'){o.gira=0;SND.dentroDele(0)}}})}],
  // ---- a luz de dentro do barco engasga e morre enquanto a parede sobe. Só volta no fim
  [137,o=>FP.cabine(0,{t:3.4,falha:1})],
  [137.6,o=>{if(!vivo(o.n))return;const f=(1-(o.qd?o.qd.f:1))*M_().cava.funda;o.n.funil({t:2.8,dobra:.3});if(f>.2)depois(2.8,()=>o.vai&&vivo(o.n)&&o.n.funil({ergue:f,t:6}))}],
  // ---- a boca, ao lado do casco, onde a pessoa já olhava
  [141,o=>{if(!vivo(o.n)||o.bl)return;o.n.boca({x:o.bo.x,z:o.bo.z});const p=naBoca(o);no(p[0]+OFF.x,p[2]+OFF.z,()=>{SOM.escorre(.8*alto());LEGENDA.diz('água escorrendo para dentro',p[0],p[2],8)});FP.EFE.mexe=[p[0]+OFF.x,p[2]+OFF.z,2.4,.8]}],
  [142,o=>{if(o.bl)return;o.zb=naBorda(o);o.d=COLOSSO3D.braco({lado:o.l,z:o.zb}).sobe({t:3})}],
  [144,o=>{if(vivo(o.d))o.d.pega({lado:o.l,z:o.zb,t:3})}],
  [145,o=>abre(o)],
  [146.6,o=>{if(!vivo(o.d))return;for(let i=0;i<4;i++)depois(i*.22,()=>{if(o.vai&&o.d){const q=FP.casco(o.d.toque);no(q[0]+OFF.x,q[2]+OFF.z,()=>BI.ventosa(.7*alto(),i));i||treme('y')}})}],
  [147.4,o=>fecha_(o)],
  [154,o=>abre(o)],[156.6,o=>fecha_(o)],
  // ---- a ponta vai embora, tudo para, e a água volta
  [158.4,o=>{if(vivo(o.d)){o.d.aponta(null);o.d.desce({t:3.2})}}],
  [160.4,o=>COLOSSO3D.quieto(1,.8)],
  [162,o=>{COLOSSO3D.quieto(0,1);SND.dentroDele(.5)}],
  [163.6,o=>{if(vivo(o.n)){o.n.boca(null);o.n.fecha({q:0,t:2});o.n.funil({alto:M_().roda.alto*.8,oposto:M_().roda.alto*.8,teia:-.6,t:5})}}],
  [165.6,o=>{if(vivo(o.n))for(let k=0;k<8;k++)o.n.ponta(k,null)}],
  [168,o=>FP.prende(0,{t:3})],
  [170.8,o=>{if(vivo(o.n))o.n.tira();o.n=null;o.som=.6;centra(o,3)}],
  [175,o=>centra(o,4)],
  // ---- de pé, contra o relâmpago, com alguns braços soltos em volta. Fica no miolo da névoa, no rumo dela mais perto do olhar
  [180.8,o=>{o.som=0}],
  [181,o=>{const m=M_(),w=BORDO.dentro&&CABINE[S.boat],e=w&&olhos(),d=o.bl?110:w?cl((m.vulto.alto+.6-e[1])*(w.z-e[2])/Math.max(.05,w.v[0][3]-e[1]),m.vulto.dist,62)/* inteiro na altura do vidro */:m.vulto.dist,az=o.va=o.az+cl(vira(visto()-.1-o.az),-.45,.45),p=a_(az,d),q={x:p[0]-OFF.x,z:p[1]-OFF.z,alto:o.bl?11:m.vulto.alto,h:.75,ja:1};o.n=COLOSSO3D.nasce({lado:o.l,...(o.bl?{barco:0}:0)});o.n.vulto(1).depe(q);if(!o.bl)o.n.cerca({az:vira(az-FP.st.yaw),d,alto:m.vulto.alto,t:5});o.vq=q;FP.nevoa({az,alto:.44,luz:1,t:.01});FP.clarao({az,n:3,d:1.3,vao:2.1})}],[183.6,o=>COLOSSO3D.quieto(1,1)],
  [184.3,o=>{COLOSSO3D.quieto(0,1.5);if(vivo(o.n))o.n.depe({...o.vq,tomba:-.18,ja:0,t:3.4})}],
  [187.4,o=>{if(!vivo(o.n))return;o.n.desce({vel:o.vq.alto/2.7});for(let k=0;k<6;k++)if(o.n.R[k]){o.n.R[k].des=2.4;o.n.ponta(k,null)}}],
  // ---- o olho, na borda, em cima de quem está a bordo. De dentro da cabine ele fica mais à frente, na altura de quem olha pelo vidro
  [190.6,o=>{if(vivo(o.n))o.n.tira();o.n=null;if(o.bl)return;if(/^(fight|haul)$/.test(G.st))corta(o);/* o peixe não fica com ele ao lado */doVidro(o);const m=M_(),b=B_(),e=olhos(),q={t:4.6};let x,z;if(noVidro()){const w=janelaDe(o);o.jx=w.x;q.z=z=e[2]+(b.b+m.encosta.dist+1.1*m.esc+m.olho*.5-e[0]*o.l)/Math.tan(w.a);q.olho=e[1]+.1;x=o.l*(b.b+2)}else{const p=posto(o,m.encosta.dist+1.05*m.esc+(FB().porte==3?.42:.2),.34);x=q.x=p.x;z=q.z=p.z;q.h=.34}q.lado=o.l;
    o.n=COLOSSO3D.nasce({lado:o.l}).pose({palpebra:0,pupila:1,vulto:0}).encosta(q);o.ez=z;o.ex=x;o.tomba=1;FP.prende(.3,{t:2});FP.nevoa({alto:.36,luz:.8,t:5});const p=dele(o);FP.EFE.mexe=[p[0],p[1],2,.6]}],
  [192.8,o=>{if(o.bl)return;BI.geme(.8,o.ez,2.8);treme('m')}],
  [194,o=>{if(!vivo(o.n))return;for(let i=0;i<5;i++)depois(i*.24,()=>{const h=o.vai&&vivo(o.n)&&o.n.maos[i%2];if(h){const q=FP.casco(h.toque);no(q[0]+OFF.x,q[2]+OFF.z,()=>BI.ventosa(.5*alto(),i))}})}],
  // abre; a pupila fecha com a luz; ele se ergue e vem por cima da borda; respira
  [195.5,o=>{if(!vivo(o.n))return;o.ol=1;o.n.pose({palpebra:1,pupila:1}).olha('voce',{atraso:.5});depois(.9,()=>o.vai&&vivo(o.n)&&o.n.pose({pupila:0}))}],
  [198.4,o=>{daPele(o);if(!vivo(o.n)||o.fe>0)return;if(!BORDO.dentro)o.n.debruca({sobe:.5,tomba:.13,t:3.6});BI.geme(.5,o.ez,1.6);treme('m')}],
  [200.8,o=>{if(!vivo(o.n))return;const p=dele(o);no(p[0],p[1],()=>BI.folego(.8,4.6))}],
  [202.4,o=>{if(vivo(o.n)&&!(o.fe>0))o.n.pisca({fecha:.5,fica:.25,abre:.7})}],
  [203.6,o=>{daPele(o);FP.prende(0,{t:1.4})}],
  // ---- o lugar onde ele estava
  [205,o=>{o.peso=1;corta(o);treme('U');ferro(o);o.qd=FP.queda({n:2,lado:o.l,cor:'#07090d',luar:1,avisa:x=>{if(!o.vai)return;if(x=='cai')some_(o);else if(x=='bate')treme('Q');else if(x=='enche')treme('O')}})}],
  [210.8,o=>COLOSSO3D.quieto(1,.5)],
  [211.7,o=>{o.ol=2;if(vivo(o.n))o.n.pisca({fecha:.6,fica:9})}],
  [219,o=>{COLOSSO3D.quieto(0,1);o.final=o.pede2 in FINAIS?o.pede2:o.deu?'comeu':o.brigou?'apertou':'olhou';if(o.final=='apertou')for(const m of marcas)if(m.o===o)m.e=1}],
  // ---- o mundo volta na ordem contrária
  [220,o=>{const f=o.final=='olhou'&&!o.bl;FP.noite(f?.72:.6,{t:7});/* ainda há escuro bastante para o olho acender mais uma vez */SND.some({madeira:0});if(o.ferro){o.ferro=0;if(!NAV.anc&&FB().remo)NAV.ancora()}}],[223,o=>SND.some({casco:0})],
  [225,o=>{if(o.final!='olhou'||o.bl)return;const a=FP.st.yaw+o.l*PI/2,b=grande()?a+cl(vira(olhar()-a),-1.2,1.2)*.9:olhar()-.2,B=B_().b,d=B>3?(B+8.5)/Math.max(.45,Math.cos(b-a)):Math.min(9.5+B,NOITE.V.pe.v*.21-3.1*M_().esc);/* no navio, entre as barras da grade. Nos pequenos, antes da primeira faixa de névoa (0,21 de pe): ela cortava o lombo, e as pontas dele ficavam de vidro */o.r=COLOSSO3D.nasce({lado:o.l}).tona({x:Math.sin(b)*d,z:Math.cos(b)*d,brilho:1}).olha('voce',{atraso:.9})}],
  [227,o=>SND.some({mar:0})],
  [229,o=>{if(vivo(o.r))o.r.pose({palpebra:0});if(o.final=='apertou'&&!o.bl){const q=BORDO.dentro?0:olhos()[2];SND.em(...lugar(-o.l*B_().b,q),()=>BI.toc(.9*alto(),q));treme('u');FP.prende(1,{t:.8,leva:para(o,2)})}}],
  // a cor volta devagar, com um resto de névoa no horizonte, que é o último a sair
  [230.6,o=>{FP.noite(0,{t:15});FP.nevoa({k:.62,alto:.27,luz:.45,t:7})}],[231.6,o=>vivo(o.r)&&o.r.desce({vel:.5})],
  [233,o=>{if(o.final=='apertou')FP.prende(0,{t:3})}],
  [233.8,o=>FP.cabine(1,{t:2.4,falha:1})],[234,o=>SND.some({ar:0})],[234.4,o=>{if(vivo(o.r))o.r.tira();o.r=null}],[238,o=>{FP.nevoa(null,{t:10})}]];
 // onde ele está agora, encostado no barco (mundo)
 const dele=o=>{const p=rel(o.ex,o.ez);return[p.x+OFF.x,p.z+OFF.z]};
 // a âncora do bote sobe antes da queda
 const ferro=o=>{if(porte(S.boat)==0&&NAV.anc){o.ferro=1;NAV.ancora()}};
 // a névoa vai atrás de quem olha para outro lado, devagar: a coisa tem de estar onde uma pessoa olharia
 const centra=(o,t)=>{const d=vira(visto()-o.az);if(Math.abs(d)>(BORDO.dentro?.1:.5)){o.az=aberto(o.az+d-Math.sign(d)*(BORDO.dentro?0:.2),1);FP.nevoa({az:o.az,alto:.44,luz:1,t})}else FP.nevoa({alto:.44,luz:1,t})};
 // o pingo da pele dele
 const daPele=o=>{if(o.bl)return;const p=rel(o.ex*.8,o.ez+.4);p[0]=p.x+OFF.x;p[1]=p.z+OFF.z;SIN.anel(p[0],p[1],.3,1.5,.7);no(p[0],p[1],()=>BI.pingo(.6))};
 // a saída. O que ele segurava fica marcado na madeira até o fim da pescaria
 function some_(o){o.peso=0;treme('z');o.tomba=0;const n=o.n;o.ol=0;if(!vivo(n)||o.bl)return;for(const b of n.maos)if(b.pega_>.4)for(let i=0;i<4;i++)marcas.push({x:b.lado,z:cl(b.toque[2]+(i-1.5)*.25*n.esc+rd(-.03,.03),B_().za+.4,B_().zf*.8),y:i%2?0:.6+rd(.06),r:[.1,.085,.07,.052][i]*Math.min(1.5,n.esc),b:S.boat,s:S.saida,o,e:0});
  const p=dele(o),e=n.esc;n.vaza({t:.27});no(p[0],p[1],()=>BI.puxao(1));o.n=n;
  // a água se fecha em cima dele: corre de volta para o meio, bate e respinga para cima
  depois(.1,()=>{if(!o.vai)return;const gota=(r,v,q)=>{const a=rd(PI);NEVOA.sopra(p[0]+Math.sin(a)*r,FP.agua(p[0]-OFF.x,p[1]-OFF.z).y+.05,p[1]+Math.cos(a)*r,{vx:-Math.sin(a)*v,vz:-Math.cos(a)*v,g:9.8,ar:0,c:[.85,.92,1],...q})};for(let i=0;i<20;i++)gota(rd(.5,1.3)*e,rd(1.6,3),{vy:rd(.8,2.2),r:rd(.05,.13)*e,dr:.1,d:rd(.4,.7),a:.5});SIN.espuma(p[0],p[1],1.1*e,3,.55);SIN.anel(p[0],p[1],2.4*e,1.6,.7);depois(.22,()=>{for(let i=0;i<26;i++)gota(rd(.6)*e,-rd(.4,1.8),{vy:rd(1.2,3.6),r:rd(.025,.06)*e,dr:.05,d:rd(.6,1),a:.5});SIN.espuma(p[0],p[1],.7*e,4,.7);SIN.anel(p[0],p[1],3.4*e,2.6,.8)})})}
 // a linha na água se solta e a isca volta. Peixe na linha escapa vivo, para o diário
 const corta=o=>{if(PESCA.I&&G.st=='sink'||/^(fight|haul)$/.test(G.st)){PESCA.limpa();if(G.st!='idle')G.st='idle';SND.solta();treme('e')}};
 // o que a cena vale: igual nos três finais, e só no fim, para nenhuma moeda tocar no meio
 function conta(o){if(o.pago)return;o.pago=1;RITMO.viu(S.saida,ID);const v=S.viu[ID];S.viu[ID]={n:(v?v.n:0)+1,d:v?v.d:Date.now(),l:v?v.l:VIDA.lugar()};if(o.final&&S.gra)S.gra.f=(S.gra.f|0)|FINAIS[o.final];VIDA.ganha(12);ECON.cena(ID,'g');if(o.final=='comeu'&&!o.bl)volta={t:rd(240,360),s:S,sa:S.saida,b:S.boat};if(!G.prova)save()}

 // ---------- O que a pessoa faz ----------
 const mexe=()=>!FB().remo?LEME.liga>.1&&Math.abs(LEME.L.gas)>.12:NAV.remo&&NAV.remos.some(r=>Math.abs(r.act||0)>.1||r.na>.4),janela=T=>T>=146&&T<159||T>=195.5&&T<204.6;
 // o que há para fazer agora. Só o que faz sentido com o que ela olha: a ponta e a boca recebem peixe; o resto dele leva pancada
 function acoes(o,T){const l=[],E_=FP.campo.olho,v=[olhar(),FP.look.p||0],em=(q,t,f,k=1)=>l.push({p:q,t,f,k}),ang=q=>{const x=q[0]-E_[0],z=q[2]-E_[2];return Math.hypot(vira(Math.atan2(x,z)-v[0]),Math.atan2(q[1]-E_[1],Math.hypot(x,z))-v[1])};
  if(PESCA.I&&G.st=='sink'&&T>=127&&T<133.5){const h=olhar();em([E_[0]+Math.sin(h)*1.5,E_[1]+.1,E_[2]+Math.cos(h)*1.5],'Cortar a linha',()=>corta(o),.3)}
  if(o.bl||!janela(T)||!vivo(o.n))return l;const bate_=FB().remo?'Bater com o remo':'Bater com o gancho';
  if(T<167){const pt=o.d&&vivo(o.d)&&o.d.pega_>.7?[...o.d.ponta]:null,bo=naBoca(o);if(!o.deu&&S.balde.length){em(bo,'Largar um peixe',()=>da(o),.8);if(pt)em(pt,'Largar um peixe',()=>da(o),.6)}else if(pt&&!(o.hit>0))em(pt,bate_,()=>bate(o,pt,o.d));
   if(!(o.hit>0)){let m=null,k=.6,R_=null;for(const r of o.n.R)if(r&&!r.vai)for(let i=3;i<r.P.length/4-1;i+=2){const q=[r.P[i*4],r.P[i*4+1],r.P[i*4+2]],d=ang(q);if(q[1]>E_[1]-1.2&&d<k){k=d;m=q;R_=r}}if(m)em(m,bate_,()=>bate(o,m,R_))}}
  // no encosto quem leva a pancada são os braços na borda: nenhuma marca da tela fica em cima do olho
  else if(!(o.hit>0))for(const b of o.n.maos)if(b.pega_>.5){const q=FP.casco([b.toque[0],b.toque[1]+.1,b.toque[2]]);em(q,bate_,()=>bate(o,q,b),.55)}return l}
 // o peixe mais barato do balde, um só. A ponta vem buscar e leva; sem ponta a bordo, vai direto para a boca, que abre fora de hora
 function da(o){let k=0;S.balde.forEach((f,i)=>{if(BALDE.vale(f)<BALDE.vale(S.balde[k]))k=i});const f=BALDE.tira(S,k);if(!f)return;o.deu=1;SND.grab();treme('c');const b=o.d&&vivo(o.d)&&o.d.pega_>.7&&o.T<156?o.d:null;o.pe={f,t:0,b,sp:SP[f.id],T:b?4.4:1.5};if(b){const e=olhos();b.aponta([mi(e[0],b.toque[0],.4),e[1]-.4,mi(e[2],b.toque[2],.45)])}else depois(.2,()=>o.vai&&abre(o,.6))}
 // quem leva: a ponta que apalpa, um dos braços de pé (k) ou a mão na borda. Ele encolhe na hora; segue um segundo e meio de nada; e só então vem a resposta, maior que a pancada
 function bate(o,p,q){o.hit=3.4;o.brigou=1;SND.bate(1);SND.pancada();treme('P');gotas(p[0]+OFF.x,p[2]+OFF.z,12,2.2);FP.EFE.mexe=[p[0]+OFF.x,p[2]+OFF.z,1.6,.8];
  if(q&&q.k=='braco'&&!q.dono){q.aponta(null);q.desce({t:1.3})}else if(q&&q.sai&&vivo(o.n)){const h=q.alto.v;o.n.ponta(q.k,{alto:h*.34,dobra:1.3,t:.9});/* a beira da pele desce junto */depois(1.5,()=>o.vai&&o.T<158&&vivo(o.n)&&o.n.ponta(q.k,{alto:h*1.1,dobra:.5,t:1.1}))}else if(vivo(o.n)&&o.T>190)o.n.pose({palpebra:0});
  COLOSSO3D.quieto(1,.25);depois(1.5,()=>{if(!o.vai)return;if(!(o.T>131&&o.T<134||o.T>203.4))COLOSSO3D.quieto(0,.4);if(o.T<204)reage(o,1)})}
 // mexeu ou bateu: na roda as pontas se fecham por cima e o barco escorrega para a boca, que se abre inteira; no encosto o olho fecha e a borda desce mais um pouco. Depois volta
 function reage(o,forte){o.brigou=1;const nova=forte||!(o.fe>0),T=o.T;if(T<167){o.fe=5;if(nova&&vivo(o.n)){o.n.fecha({q:S.susto===0?.4:forte?.85:.7,t:forte?.9:1.5});if(!o.le){o.le=1;FP.prende(1,{t:.3,leva:para(o,forte?.9:.5)})}const p=naBoca(o);no(p[0]+OFF.x,p[2]+OFF.z,()=>BI.couro(.75*alto(),1.8));depois(.5,()=>o.vai&&treme('m'));if(forte&&T>144&&T<158){abre(o,.5);depois(1.9,()=>o.vai&&fecha_(o,.5))}}}
  else{o.fe=forte?2.6:3.6;if(nova&&vivo(o.n)){o.n.pose({palpebra:0});BI.geme(.8,o.ez,2);depois(.5,()=>o.vai&&treme('m'));if(forte){FP.prende(.3,{t:.3});o.an*=1.5}}}}

 // ---------- A força dele na borda ----------
 // o ângulo que se quer vira força pela dureza de cada casco (FP.barco.K). A borda chega perto da água e ele cede, senão o bote encheria
 function puxa(o,dt){const q=o.tomba?(3.5+(o.T>198.4?1.5:0)+(o.fe>0&&o.T>190?3:0))/57.3:0;o.an+=(q-o.an)*Math.min(1,dt*(o.fe>0?1.1:.7));if(o.an<.001||!o.tomba)return;const B=FP.barco,b=B_(),z=cl(o.ez,b.za*.5,b.zf*.45),w=FP.casco([o.l*b.b*.98,b.s0,z]),h=w[1]-FP.agua(w[0],w[2]).y,f=b.s0*.32;
  o.ce+=(cl((h-f)/(b.s0*.18),0,1)-o.ce)*Math.min(1,dt*12);B.forca(w[0],w[1]-B.y,w[2],0,-B.K[2]*o.an*(1+5*NOITE.preso)/(b.b*.98)*o.ce*Math.max(0,1-(G.bail||0)/.25),0)}
 // a ponta que apalpa: lampião, balde, e a pessoa. De dentro da cabine, o vidro
 function apalpa(o,dt,T){const d=o.d;if(!vivo(d)||d.pega_<.75||o.pe&&o.pe.b||T>158.3)return;const e=olhos(),b=B_(),L=b.lamp,bl=LOOSE.list.find(q=>q.k=='balde'),dt_=noVidro();let p=null,k=0;
  if(dt_){const w=CABINE[S.boat]||{},z=(w.z===undefined?e[2]+.7:w.z)+.14;p=T<147.5?null:[cl(e[0]+o.l*.3*Math.cos(T*.6),-b.b*.5,b.b*.5),e[1]-.08+.1*Math.sin(T*.8),z+.1];k=T<154?1:0}
  else if(T<147)p=null;else if(T<150.4){p=L[1]<e[1]+1.2&&Math.abs(L[2]-e[2])<4?[L[0]+o.l*.07,L[1]-.04,L[2]]:[o.l*(hbf(b,e[2]+1)-.3),shf(b,e[2]+1)+.06,e[2]+1];k=1}
  else if(S.lampOff&&T>151.4){if(!o.cedo){o.cedo=1;d.aponta(null);d.desce({t:3.4})}return}
  else if(T<153.6){p=bl?[bl.x,b.fy+.42,bl.z]:[o.l*(hbf(b,e[2]+.7)-.35),shf(b,e[2]+.7)+.05,e[2]+.7];k=1}
  else{// para a 40 cm do rosto, no rumo do olhar, sem sair do barco
   const a=cl(vira(FP.look.y-o.l*.7),-.75,.75)+o.l*.7,R=.5,x=e[0]+Math.sin(a)*R,z=e[2]+Math.cos(a)*R,m=hbf(b,z)-.1;p=[cl(x,-m,m),e[1]-.13,z]}
  if(!o.al||!p||Math.hypot(p[0]-o.al[0],p[1]-o.al[1],p[2]-o.al[2])>.06){o.al=p;d.aponta(p)}d.pose({apalpa:k});
  // a luz balança com ela, e ela pega e larga
  if(!dt_&&T>148.2&&T<150.6&&k&&p[1]>L[1]-.2)FP.lampiao({k:.82+.22*Math.sin(T*5.1),dx:.2*Math.sin(T*2.7),dy:.05*Math.sin(T*3.9),dz:.16*Math.sin(T*2.1+1)});
  if(k&&T>148&&(o.vt-=dt)<0){o.vt=rd(.45,.8);o.vi=(o.vi|0)+1;const q=d.ponta;no(q[0]+OFF.x,q[2]+OFF.z,()=>BI.ventosa(.5*alto(),o.vi,o.vi%2));if(o.vi%3==1)treme('y')}}

 // ---------- Cada passo ----------
 // onde o relógio pode esperar, no máximo cinco segundos: até ela olhar
 // onde o relógio para de propósito: de quando, e por quantos segundos. Ele de pé contra a névoa, sem se mexer; a terceira luz o apanha começando a tombar
 const PARA=[[184.1,3.7]],ESPERA=[[76.2,.2,o=>!o.bl,o=>naVista(o.rz)],[180.85,.1,()=>1,o=>naVista(o.az,.75)],[195.3,.15,o=>!o.bl,o=>{const p=dele(o);return naVista(rumo(p[0],p[1]),.7)}]],OCUPA=/^(bite|fight|haul|deck|mao)$/;
 function passo(o,dt){const T=o.T=Math.max(o.T,o.i>4?FASE[5]:FASE[o.i]+Math.min(o.e.tf,o.e.s[o.i]))/* no último passo o diretor zera o relógio da fase: o daqui não volta */,b=S.boat;
  // trocou de barco, foi rebocado, saiu da primeira pessoa: acaba ali mesmo
  if(b!=o.bt||o.ox!==undefined&&Math.hypot(OFF.x-o.ox,OFF.z-o.oz)>5||!fpOn()||!PESCA.on||S!==o.s){o.nao=1;return}o.ox=OFF.x;o.oz=OFF.z;RITMO.A.fase='emerg';RITMO.A.dura=90;// nada mais começa agora, nem nos 90 s depois
  if(S.bl&&!o.bl)longe_(o);
  o.segura=0;if(!o.n&&!o.k){if(!COLOSSO3D.pronto&&(o.es0+=dt)<9){o.segura=1;return}}
  // peixe na linha ou na mão: a noite espera por ela antes de parar o barco
  if(T>49.3&&T<49.8&&OCUPA.test(G.st)&&(o.esP+=dt)<75)o.segura=1;
  ESPERA.forEach((q,i)=>{if(T>=q[0]&&T<q[0]+q[1]&&q[2](o)&&(o.esp[i]=(o.esp[i]||0)+dt)<5&&!q[3](o))o.segura=1});
  for(const q of PARA)if(T>=q[0]&&T<q[0]+.15&&(o.par=(o.par||0)+dt)<q[1])o.segura=1;
  while(o.k<BAT.length&&BAT[o.k][0]<=T)BAT[o.k++][1](o);if(FLOATS.t<4)FLOATS.t=4;
  // o vento cai e o mar baixa até o que o barco aguenta. No fim volta, por último
  const vd=T>223?mi(2.5,o.v1,sv(227,248,T)):mi(o.v1,2.5,sv(0,14,T));CLIMA.forca.V=o.vx=vd;{const q=M_().mar;K.fora.h=q*.8;K.fora.m=q;if(T<223){const m=MAR.m,M=MAR.total();if(M>q){const k=1-dt*Math.min(.2,.08*M/q);m.H0*=k;m.h*=k;m.h2*=k}K.fora.k=sv(0,8,T)}else K.fora.k=1-sv(225,248,T)}
  // o pingo da vara, de sete em sete segundos, até o que não cai
  if(T>=o.pi&&T<100){o.pi+=7;pingo(o,.42)}if(T>171&&T<180&&T>=o.pi){o.pi=o.pi<171?174:o.pi+99;pingo(o,.42)}
  // o que dura: a chama, a nota que sobe com o barco, a água que corre em volta
  o.so_+=((o.som&&!S.lampOff?o.som*mi(.35,1,sv(36,53,T)):0)-o.so_)*Math.min(1,dt*(o.som?.6:5));if(o.so_>.01){const p=FP.casco(B_().lamp);BI.chama(o.so_*.8,p[0]+OFF.x,p[2]+OFF.z)}
  {const r=T>30&&T<244;if(o.re_!=r)document.body.classList.toggle('recua',o.re_=r)}// placar e botões somem para a noite caber na tela, e só voltam no fim, depois da cor
  if(o.peso){o.pe_=Math.min(1,o.pe_+dt/4.6);BI.peso(o.pe_*.9)}else o.pe_=0;if(o.gira)BI.volta(.75*sv(140,143,T)*(1-sv(164,169,T)));
  FP.EFE.bio=(sky.night||0)*.035*(T>112&&T<169?1:0);
  // quem ajuda, na traineira e no navio, também vê: recua, agacha e olha para cima, e se levanta quando acaba
  if(!o.bl){const m=M_(),q=T>113.6&&T<172?1:T>182.3&&T<217?2:0;let p;if(q==2)p=T<190?[Math.sin(o.va-FP.st.yaw)*m.vulto.dist,m.vulto.alto,Math.cos(o.va-FP.st.yaw)*m.vulto.dist]:[o.ex||0,m.encosta.olho+1.5,o.ez||0];else if(q){const l=o.R||[],r=l[T<141?o.ult||0:(T/3.4|0)*3%8],a=r?r.az:o.l*PI/2;p=[Math.sin(a)*m.roda.fecha,m.parede.alto,m.meio+Math.cos(a)*m.roda.fecha]}BORDO.assusta(q,p)}
  if(o.cardume){const q=o.cardume;q.x=OFF.x;q.z=OFF.z;q.p=T<120?mi(60,9,sv(60.5,62.8,T)):q.p+dt*20;if(q.p>300)o.cardume=null}
  if(o.ca)nada_(o,dt,T);
  // a deriva não leva a pedra para longe; o remo, sim
  if(o.n&&T<91&&/^(pedra|desce)$/.test(o.n.modo)&&!mexe()&&o.dx!==undefined)for(const q of[o.n.q,o.n.de,o.n.pa]){q[0]+=OFF.x-o.dx;q[2]+=OFF.z-o.dz}o.dx=OFF.x;o.dz=OFF.z;
  // nenhum braço nasce à vista. Quem não vira a cabeça vê os últimos subirem da água
  if(o.R&&T>114&&T<127&&T-o.tr>1.1){let k=-1;o.R.forEach((r,i)=>{if(!r.f&&fora(o,i)>1.15&&(k<0||fora(o,i)<fora(o,k)))k=i});if(k>=0&&T<125.4){const p=nasceR(o,k,{ja:1});no(p[0],p[1],()=>BI.pingo(.5))}else if(T>120.4){k=o.R.findIndex(r=>!r.f);if(k>=0){nasceR(o,k,{t:5});o.tr=T-.6}}}
  // no barco alto o reflexo e a boca só se veem da borda: a pessoa vai até lá com calma, como na briga, e fica até ele ir embora. No leme, só quando a água some
  // também se vai ver o cachalote, na borda do lado em que ele passa, e se volta: de trás da amurada só se via o lombo
  const la=T>66&&T<233?o.l:T>18&&T<40&&grande()?o.cl||0:0;
  if(la&&grande()&&!o.bl&&!BORDO.dentro&&(T>132||!NAV.remo)&&!/^(fight|haul)$/.test(G.st)){const e=BORDO.olho(B_()),deb=porte(S.boat)>3&&T<89?.42:0/* no navio ela se debruça no corrimão para ver o cachalote e o olho por cima dele, e não entre os paus. Sai cedo, porque o lugar do olho se escolhe de onde ela vai estar (mirante) */,x=la*(hbf(B_(),e[2])*.86-.12+deb)-e[0];o.bx+=(x-o.bx)*Math.min(1,dt*(T<132?.7:T<137?1:2));PESCA.Q.x=o.bx;PESCA.Q.z=porte(S.boat)>3?(.5-((e[2]+2)/1.05)%1)*1.05*Math.min(1,o.bx/(x||1)):0/* entre dois paus da grade do navio (boatMesh) */;beira=1}else if(!la&&T>40){o.bx=0;meio(dt)}
  // o vidro seca sozinho antes de haver o que ver. No fim, o fôlego dele embaça por fora a janela em que está
  if(noVidro()&&!o.bl){if(T>60&&T<200.4)BORDO.vidro(-dt*.14);else if(T>200.9&&T<205&&vivo(o.n))BORDO.vidro(dt*.3,o.jx)}
  // o que ela faz
  o.hit=Math.max(0,o.hit-dt);if(!o.bl&&janela(T)&&mexe()&&(o.mx+=dt)>.35){o.mx=.2;reage(o)}
  if(o.fe>0&&(o.fe-=dt)<=0){if(T<167){if(vivo(o.n))o.n.fecha({q:0,t:2.4})}else if(T<212&&vivo(o.n))o.n.pose({palpebra:1})}
  if(o.ol==1&&vivo(o.n))segue(o,dt);puxa(o,dt);if(o.d&&!vivo(o.d))o.d=null;if(T>146)apalpa(o,dt,T);
  // a cena molha o fundo do barco, e só: o que entrar além disso escorre (ajuste do jogo)
  if((G.bail||0)>.1)G.bail=Math.max(.1,G.bail-dt*(G.bail>.16?.09:.012));
  if(o.pe){const q=o.pe;q.t+=dt;if(q.b&&!vivo(q.b))q.b=null;if(q.b){if(q.t>1.7&&!q.tem){q.tem=1;treme('c');BI.ventosa(.7*alto(),2)}if(q.t>2.4&&!q.vai){q.vai=1;abre(o,.7);const m=noBarco(naBoca(o));q.b.aponta([mi(q.b.toque[0],m[0],.75),q.b.toque[1]+.1,mi(q.b.toque[2],m[2],.7)])}}if(q.t>q.T){const p=naBoca(o);SND.plop();gotas(p[0]+OFF.x,p[2]+OFF.z,4,1.2);if(q.b){q.b.aponta(null);q.b.desce({t:3})}o.pe=null;depois(.5,()=>o.vai&&fecha_(o,.7))}}}
 // fica na borda até ele ir embora, e volta para o meio do convés andando. Com peixe na linha, quem manda no lugar dela é a pesca
 function meio(dt){if(!beira)return;const q=PESCA.Q;if(G.st=='fight'||G.st=='haul'){beira=0;return}const k=Math.max(0,1-dt*.8);q.x*=k;q.z*=k;if(Math.hypot(q.x,q.z)<.01){q.x=q.z=0;beira=0}}
 // o cachalote: vem reto, raspando o casco por fora, e para no lugar em que passa mais perto de quem olha. Nunca vira ao lado do barco: o corpo dele é comprido, e a cauda entraria no costado. Depois afunda reto, sem levantar a cauda
 // rumo (eixos do barco) da reta que sai de u,v e deixa o casco inteiro a m metros, com ele à direita (l 1) ou à esquerda (-1)
 const rente=(u,v,l,m)=>{const B=B_(),a0=Math.atan2(-u,(B.za+B.zf)/2-v);let th=-9;for(let i=0;i<=16;i++){const z=mi(B.za,B.zf,i/16);for(const s of[-1,1]){const x=s*hbf(B,z)-u,w=z-v;th=Math.max(th,vira(Math.atan2(x,w)-a0)*l+Math.asin(Math.min(1,m/Math.hypot(x,w))))}}return a0+l*th};
 function nada_(o,dt,T){const b=o.ca;if(!vivo(b)){o.ca=null;return}if(T>50){b.tira();o.ca=null;return}if(o.bl){if(T>36&&o.ro!=9){o.ro=9;b.nada(b.E[3],1.4,9)}return}
  const B=B_(),c=b.c,x=b.E[0]-OFF.x,z=b.E[2]-OFF.z,h=FP.st.yaw,s=Math.sin(h),k=Math.cos(h),u=x*k-z*s,v=x*s+z*k,w=o.cw||(o.cw=Math.max(...b.wn)),m=w+(B.b>3?3.7:1.75)/* na borda alta, mais longe: rente, a amurada tapava metade dele */+B.b*.25,e=olhos(),pe=a=>{const D=(e[0]-u)*Math.sin(a)+(e[2]-v)*Math.cos(a);return[u+Math.sin(a)*D,v+Math.cos(a)*D,D]};
  if(o.ro==1){b.preso=1;if(!o.rl){const L=[-1,1].map(l=>{const a=rente(u,v,l,m),p=pe(a);return{l,c:Math.hypot(p[0]-e[0],p[1]-e[2])+5*Math.abs(vira(Math.atan2(p[0]-e[0],p[1]-e[2])-FP.look.y)),x:p[0]}}).sort((a,b)=>a.c-b.c);o.rl=L[0].l;o.cl=Math.sign(L[0].x)}
   if(o.ra===undefined||Math.hypot(u,v)>B.zf+b.L*.6+4)o.ra=rente(u,v,o.rl,m)+h;c.rumo=o.ra;const D=pe(o.ra-h)[2];c.vel=D<7?1.5:2.9;if(D<(B.b>3?5:grande()?3.6:1.4)/* no barco grande a cabeça para na frente de quem olha, e não já para trás */||T>33){o.ro=3;b.faz('fica',{x:b.E[0]+Math.sin(b.E[3])*1.2,z:b.E[2]+Math.cos(b.E[3])*1.2,h:b.E[3],t:60,funda:.75});o.tq=T+1}}
  else if(o.ro==3){b.quer=0;if(T>o.tq&&!o.toc){o.toc=1;const q=Math.hypot(e[0]-u,e[2]-v)||1,f=FP.barco.m*.8*Math.min(1,9/q),X=(e[0]-u)/q,Z=(e[2]-v)/q;GRANDES.leva([-Math.sign(X)*B.b*.7,0,cl(v,B.za*.5,B.zf*.5)],(X*k+Z*s)*f,0,(Z*k-X*s)*f,1.1);SND.oco(.35*alto(),.2);treme('u')}
   // afunda na hora dele, ou antes, se alguém levar o barco para cima dele
   let g=9;for(let i=0;i<9;i+=2){const X=b.nx[i*3]-OFF.x,Z=b.nx[i*3+2]-OFF.z;g=Math.min(g,doCasco(X*k-Z*s,X*s+Z*k)-b.wn[i])}if(g<.6)o.foge=1;if(T>36||o.foge)c.dy-=dt*(o.foge?1.1:Math.min(.62,(T-36)*.2))}}
 // o olho fica na pessoa. O que mexe depressa no barco (a ponta da vara, a luz) o distrai um instante
 function segue(o,dt){const t=ROD.ok&&!BORDO.dentro?ROD.tip():null;let v=0;if(t){if(o.ut)v=Math.hypot(t[0]-o.ut[0],t[1]-o.ut[1],t[2]-o.ut[2])/dt;o.ut=t.slice()}if(o.lo!==undefined&&o.lo!==S.lampOff){o.dis=1.6;o.dp=FP.casco(B_().lamp)}o.lo=S.lampOff;if(v>2.2&&v<60&&!(o.dis>-1.5)){o.dis=1.1;o.dp=null}
  if(o.dis>-3)o.dis-=dt;const a=o.dis>0?o.dp||t:null;if(a)o.n.olha([a[0]+OFF.x,a[1],a[2]+OFF.z],{atraso:.35});else o.n.olha('voce',{atraso:.5})}

 // a pessoa ligou "Bichos grandes: longe" no meio da cena: tudo que estiver perto afunda já, e daqui em diante ela corre de longe
 function longe_(o){o.bl=1;BORDO.assusta(0);for(const n of[o.n,o.r])if(vivo(n)&&n.modo!='pedra'){for(const b of n.maos)b.escorrega({t:1.5});for(let k=0;k<8;k++){if(n.R[k])n.R[k].des=2;n.ponta(k,null)}n.funil({teia:-.6,t:2});n.boca(null);if(!n.some)n.desce({vel:3})}if(vivo(o.d)){o.d.aponta(null);o.d.desce({t:2})}o.tomba=0;o.ol=0;o.cardume=o.pe=null;if(vivo(o.ca)){o.ca.faz('nada',{vel:1.6,fundo:12});o.ro=9}}

 // tudo que foi ligado se desliga aqui: a cena acabou, a pessoa viajou, trocou de barco, voltou ao porto
 function fim(o){o.vai=0;const fica=fpOn()&&S.boat==o.bt&&S===o.s;if(o.T>212&&!o.final)o.final=o.deu?'comeu':o.brigou?'apertou':'olhou';if(o.T>212)conta(o);FLOATS.t=Math.max(FLOATS.t,45);/* nenhum baú boiando logo depois */if(o.qd&&o.qd.vivo)fica?o.qd.corta():o.qd.tira();
  for(const n of[o.n,o.r])if(n)n.tira();if(o.d)o.d.tira();for(const b of o.b||[])b.tira&&b.tira();COLOSSO3D.quieto(0,.01);FP.apaga();FP.cabine(1);BORDO.assusta(0);document.body.classList.remove('recua');SND.cala=0;FP.EFE.bio=0;K.fora.k=0;K.fora.m=0;
  if(CLIMA.forca.V===o.vx){if(o.v0===undefined)delete CLIMA.forca.V;else CLIMA.forca.V=o.v0}if(o.l_&&G.lento===o.l_)G.lento=o.l0;
  if(o.s===S&&o.ferro&&FB().remo&&!NAV.anc)NAV.ancora();o.cardume=o.pe=null;if(cur==o)cur=null;if(beira&&!fica){PESCA.Q.x=PESCA.Q.z=0;beira=0}hist={final:o.final,brigou:o.brigou,deu:o.deu,T:o.T}}

 GRANDES.nova({id:ID,n:'O Cerco',tam:'g',longo:1,s:[50,41,76,38,44],onde:[6,5,16,13,14,9,12,10],hora:20,lua:14.8,h:6,arte:'nBK',pesca:{k:[.6,0,0,0,.3]},
  quando:c=>fpOn()&&PESCA.on&&!S.bl&&(c.hora>=20||c.hora<2)&&c.prof>200&&c.vento<=9&&c.chuva<.3&&!(TEMPORAL.agora.k>.2)&&S.catches>=25&&(!FB().remo||(G.bail||0)<.2)&&!/^(nibble|bite|fight|haul|deck|mao|covo)$/.test(G.st),
  texto:'Nanaimoteuthis nadou de 86 a 72 milhões de anos atrás, e só sobraram os bicos. Por eles há quem calcule até 18,6 m, e há cientista que contesta. O tamanho deste, e ele ainda estar vivo, são invenção do jogo.'},
 {ini(o){o.s=S;o.bt=S.boat;o.conta=1;o.vai=0;o.esp=[];if(!fpOn()||!PESCA.on){o.nao=1;return}COLOSSO3D.chama();NOITE.chama();chama(o,CACH);cur=o;volta=null;Object.assign(o,{vai:1,k:0,T:0,l:1,az:0,bl:!!S.bl,pi:7,so_:0,pe_:0,es0:0,esP:0,mx:0,hit:0,fe:0,an:0,ce:0,bx:0,vt:0,ez:0,ex:0,bo:{x:0,z:0},tr:0,dis:-3,deu:0,brigou:0});
   o.v0=CLIMA.forca.V;o.v1=Math.max(2.5,o.v0===undefined?CLIMA.ja('V'):o.v0);if(!((G.lento||1)<.5)){o.l0=G.lento||1;G.lento=o.l_=.04}},
  p:passo,fim,alvo(o){if(!o.vai||o.T===undefined)return null;const l=acoes(o,o.T);let m=null,k=.55;const e=FP.campo.olho,h=olhar(),p=FP.look.p||0;for(const a of l){const x=a.p[0]-e[0],y=a.p[1]-e[1],z=a.p[2]-e[2],d=Math.hypot(vira(Math.atan2(x,z)-h),Math.atan2(y,Math.hypot(x,z))-p)*a.k*(o.ac&&o.ac.t==a.t?.65:1);/* o que já está no botão fica, até outro estar bem mais perto do olhar: na roda os braços passam, e o nome trocava debaixo do dedo */if(d<k){k=d;m=a}}o.ac=m;if(!m)return m;
   // a marca fica a meio caminho entre a coisa e o olhar: não se exige pontaria, e ele ganha dos remos e da âncora
   const x=m.p[0]-e[0],y=m.p[1]-e[1],z=m.p[2]-e[2],R=Math.hypot(x,z),A=h+vira(Math.atan2(x,z)-h)*.35,P=p+(Math.atan2(y,R)-p)*.35;return{x:e[0]+Math.sin(A)*R+OFF.x,y:e[1]+Math.tan(P)*R,z:e[2]+Math.cos(A)*R+OFF.z,t:m.t}},usa(o){const a=o.ac;if(a){o.ac=null;a.f()}}});

 // ---------- Quando ele vem no jogo comum ----------
 // Fora da fila dos outros. Uma vez por noite, num lugar da lista, com a semente do mundo: 4%, ou 12% depois de 8 noites sem vir. Nunca duas vezes em 6 horas jogadas
 const acaso=n=>{const s=Math.sin((S.clima&&S.clima.s||7)*12.9898+n*78.233)*43758.5453;return s-Math.floor(s)};
 function sorteia(h,c){const A=S.gra;A.cj=(A.cj||0)+h;if(!GRANDES.pode(ID,c))return false;const n=Math.floor((CLIMA.agora+(4-S.hour<0?24-S.hour+4:0))/24);if(A.cn===n&&A.cv!==1)return false;if(A.cn!==n){A.cn=n;A.cv=0;if(A.cu!==undefined&&A.cj-A.cu<21600)return false;A.cs=(A.cs|0)+1;if(acaso(n)<(A.cs>8?.12:.04))A.cv=1}
  if(!A.cv||c.briga||CENAS.visita||CENAS.ativas.length||ENCONTROS.A.f>0||c.cabe&&!c.cabe('g'))return false;const o=GRANDES.chama(ID);if(o&&!o.nao){A.cv=0;A.cs=0;A.cu=A.cj;return true}return false}

 // ---------- Dentro do barco ----------
 // a marca da ventosa na madeira, por dentro da borda: aro seco e dentinhos em volta. Arrastada (e), ela risca um palmo
 let mv_=null;function malha(fer){const g=FP.ctx.gl;if(mv_&&mv_.gl==g)return mv_;const k=meshKit();for(const[r,w,c]of[[1,.085,'#a89e8a'],[.62,.03,'#8b7f6c']]){const n=20;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,P=(q,t)=>[0,Math.cos(t)*q,Math.sin(t)*q];k.quad(P(r-w,a),P(r+w,a),P(r+w,b),P(r-w,b),c);k.quad(P(r-w,b),P(r+w,b),P(r+w,a),P(r-w,a),c)}}for(let i=0;i<14;i++){const a=i/14*2*PI,y=Math.cos(a)*1.17,z=Math.sin(a)*1.17;k.box(-.012,y-.035,z-.035,.012,y+.035,z+.035,'#b8ad96')}const d=new Float32Array(k.V);return mv_={v:fer.vao(d),n:d.length/12,gl:g}}
 function desenha(fer,U){for(const m of marcas){if(m.b!=S.boat)continue;const b=B_(),s=m.r,ar=m.e?2.6:1,h=hbf(b,m.z),y=shf(b,m.z),x0=h*.86,x1=h-[.05,.04,.09,.13,.2][porte(m.b)];// a tábua de dentro é inclinada (boatMesh, oceano.js). Duas na tábua e duas no piso, ao pé dela
   fer.pinta(malha(fer),fer.mul(fer.Rb,fer.rz(m.y?Math.atan2(-m.x*(x1-x0),y-b.fy):PI/2)).map((v,i)=>v*s*(i>5?ar:1)),FP.casco(m.y?[m.x*(mi(x0,x1,m.y)-.02),mi(b.fy,y,m.y),m.z]:[m.x*(x0-s*1.5),b.fy+.03,m.z]))}
  const o=cur,q=o&&o.pe;if(q&&q.sp&&PEIXE3D.apronta(q.sp,!!q.f.sh)){const m=PEIXE3D.de(q.sp,!!q.f.sh),e=U.cp,C=U.C,F=[0,1,2].map(i=>e[i]+C[i]*.12-C[3+i]*.24-C[6+i]*.6),Bo=naBoca(o);let P;if(q.b){const k=q.tem?1:sv(.9,1.7,q.t);P=F.map((v,i)=>mi(v,q.b.ponta[i],k));const w=sv(3.5,q.T,q.t);P=P.map((v,i)=>mi(v,Bo[i],w))}else{const w=cl(q.t/q.T,0,1);P=F.map((v,i)=>mi(v,Bo[i],w)+(i==1?1.1*w*(1-w)*2:0))}
   const c=cl(ESPECIES.cm(q.sp,q.f.q||.3)/100,.16,.7),R=fer.mul(fer.ry(FP.st.yaw+1.2),fer.rz(q.tem?1.1:.15));PEIXE3D.desenha(FP.ctx,U,m,R,P,c,undefined,{mol:1,fr:1})}}
 // fora da cena: as marcas valem até o fim da pescaria, e quem deu peixe ouve dois toques, uma vez, minutos depois
 function anda(dt){if(!cur)meio(dt);if(marcas.length)marcas=marcas.filter(m=>m.b==S.boat&&m.s===S.saida);if(!volta||cur)return;if(volta.s!==S||volta.b!=S.boat||volta.sa!==S.saida){volta=null;return}if((volta.t-=dt)<0&&!OCUPA.test(G.st)&&!CENAS.ativas.length){volta=null;for(const t of[0,.5])depois(t,()=>{SND.bicho.toc(.7*alto(),.4-t);treme('u')})}}
 // para fotos e testes: corre o jogo sem desenhar até o segundo pedido
 function ate(t,feito){const o=cur;if(!o)return;let n=0;const vai=()=>{const f=performance.now()+45;while(performance.now()<f&&cur==o&&(o.T||0)<t&&n++<6e4)globalThis.passo?globalThis.passo(TIQUE):FP.passo(TIQUE);if(cur==o&&(o.T||0)<t&&n<6e4)setTimeout(vai,0);else feito&&feito()};vai()}
 return{sorteia,desenha,anda,ate,SOM,ID,FINAIS,BAT,acoes,get o(){return cur},get so(){return cur&&cur.T>91&&cur.T<219?janela(cur.T)?2:1:0},get mudo(){return!!cur&&!G.touch&&(cur.T>190||cur.T<149.5)},get hist(){return hist},get marcas(){return marcas},get volta(){return volta},limpa(){marcas=[];volta=null}}})();
