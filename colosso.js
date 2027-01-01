// O Cerco (COLOSSO): o maior acontecimento do jogo e o único feito para dar medo. Pouco menos de cinco minutos de noite. Roteiro, medidas e fontes: docs/o-cerco.md.
// O corpo é de colosso3d.js, a noite é de noite.js (FP.noite, FP.prende, FP.clarao, FP.lampiao), a água que sobe e some é FP.queda (QUEDA, oceano.js) e os sons são SND.bicho (som.js). Aqui está só a história: o que acontece, quando, e o que a pessoa muda.
//   ?grande=o-cerco  (com &barco= &regiao= &t=segundo &fim=olhou|apertou|comeu)    ?cena=cerco  a cena pronta do Boletim
//   COLOSSO.sorteia(h,c)  a chance rara no jogo comum, uma vez por noite     COLOSSO.o  a cena que está correndo     COLOSSO.desenha(fer,U)  o que ela põe dentro do barco
// 0 a 62 s   noite boa: a névoa com a Lua atrás, uma pedra pequena na frente dela, um cachalote quieto; e os sons do mundo saem um por vez
// 62 a 122   o barco para, a pedra desce, um reflexo que não treme pisca na água
// 122 a 148  nada. O pingo que devia cair não cai
// 148 a 206  braços de pé nas costas de quem olha; a roda fecha; a água some e o barco cai dentro dele, ao lado da boca; uma ponta apalpa o que há a bordo e para diante da pessoa
// 206 a 248  ninguém; depois ele de pé contra o relâmpago; depois o olho, na borda
// 248 a 280  ele some num puxão, o barco cai no buraco, e um de três finais, conforme o que a pessoa fez
// Nada disso é avisado nem explicado na tela, e a escolha também não. Números de docs/o-cerco.md; tempos e forças são ajuste do jogo. Nada quebra, nada comprado se perde, e tudo que a cena liga ela desliga em fim(o), por qualquer saída.
// As medidas por barco saem todas de COLOSSO3D.med(barco), que escolhe pelo comprimento do casco. Não ponha lista de cinco aqui.
const COLOSSO=(()=>{
 const K=CENAS.kit,{ouve,depois,treme,vol,gotas,rumo,olhar,bicho,chama,alto}=K,{rd,cl}=GRANDES,PI=Math.PI,ID='o-cerco',CACH='physeter-macrocephalus',BI=SND.bicho,TJ=SND.tijolo;
 const mi=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},vira=a=>Math.atan2(Math.sin(a),Math.cos(a)),FASE=[0,62,122,206,248,280],FINAIS={olhou:1,apertou:2,comeu:4};
 let cur=null,marcas=[],hist=null,volta=null,beira=0;// beira: a pessoa foi levada até a borda e ainda não voltou

 // ---------- Lugares ----------
 const B_=()=>B3[S.boat],M_=()=>COLOSSO3D.med(),grande=()=>B_().b>1.5;// grande: do meio do convés a borda tapa a água de perto
 // l metros para a direita e z para a frente do barco, só pelo rumo: lugar no mundo; rel no mundo a partir do barco; a_ por rumo e distância
 const lugar=(l,z)=>{const h=FP.st.yaw,s=Math.sin(h),c=Math.cos(h);return[OFF.x+l*c+z*s,OFF.z+z*c-l*s]},rel=(l,z)=>{const p=lugar(l,z);return{x:p[0]-OFF.x,z:p[1]-OFF.z}},a_=(az,d)=>[OFF.x+Math.sin(az)*d,OFF.z+Math.cos(az)*d];
 // da posição no mundo (a partir do barco) para os eixos do barco
 const noBarco=p=>{const o=FP.casco([0,0,0]),d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]];return[[1,0,0],[0,1,0],[0,0,1]].map(e=>{const q=FP.casco(e);return d[0]*(q[0]-o[0])+d[1]*(q[1]-o[1])+d[2]*(q[2]-o[2])})};
 const olhos=()=>noBarco(FP.campo.olho),naVista=(a,l=.6)=>Math.abs(vira(a-olhar()))<l,vivo=b=>!!b&&!b.fim,para=(o,k)=>{const h=FP.st.yaw;return[Math.cos(h)*o.l*k,-Math.sin(h)*o.l*k]};
 // rumo aberto: água para a pedra e para o vulto. O mais perto do que se pediu
 const aberto=(a,l)=>{const m=M_();for(let i=0;i<16;i++){const b=a+l*(i>>1)*.3*(i&1?-1:1);if([m.pedra.dist,m.vulto.dist].every(d=>MARGEM.livre(Math.sin(b)*d,Math.cos(b)*d,3)))return b}return a};
 const no=(x,z,f)=>SND.em(x,z,f);
 // para onde ela pode ver: na cabine, o meio da janela mais perto do olhar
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
 // lugares de costume. No casco comprido é meia volta, do lado dele: se a pessoa olha para lá, o primeiro nasce do lado de cá, sozinho (o.n2)
 const nasceR=(o,k,q)=>{const m=M_();o.R[k].f=1;o.tr=o.T;(o.R[k].so?o.n2=COLOSSO3D.nasce({lado:-o.l}):o.n).ponta(o.R[k].so?0:k,{az:o.R[k].az,raio:m.roda.abre,alto:m.roda.alto,dobra:.12,...q});const p=naRoda(o,k);FP.EFE.mexe=[p[0],p[1],1.6,.5];return p};
 const naRoda=(o,k)=>{const a=FP.st.yaw+o.R[k].az,m=M_(),z=lugar(0,m.meio);return[z[0]+Math.sin(a)*m.roda.abre,z[1]+Math.cos(a)*m.roda.abre]};
 const fora=(o,k)=>Math.abs(vira(FP.st.yaw+o.R[k].az-olhar()));
 // onde está a boca, no mundo (a partir do barco)
 const naBoca=o=>{const r=rel(o.l*(hbf(B_(),o.bz)+M_().boca),o.bz);return[r.x,FP.agua(r.x,r.z).y+.35,r.z]};
 const abre=(o,t=1.5)=>{if(!vivo(o.n)||o.bl)return;o.n.boca({abre:1,t});const p=naBoca(o);no(p[0]+OFF.x,p[2]+OFF.z,()=>{SOM.boca(.8*alto());LEGENDA.diz('um sopro molhado',p[0],p[2],6)})},fecha_=(o,t=2)=>{if(!vivo(o.n)||o.bl)return;o.n.boca({abre:0,t});depois(t*.92,()=>{if(o.vai){BI.bico(.62);treme('t')}})};

 // ---------- Batida por batida: [segundo, o que acontece] ----------
 const BAT=[
  // o lado dele fica decidido aqui, até o fim: o de quem olha; olhando para a proa ou a popa, o da Lua. A névoa nasce a 25 graus do olhar, com a pedra na frente
  [0,o=>{const s=Math.sin(vira(FP.look.y)),L=sky.md?Math.sin(vira(Math.atan2(sky.md[0],sky.md[2])-FP.st.yaw)):1;o.l=Math.abs(s)>.12?Math.sign(s):L<0?-1:1;o.az=aberto(olhar()+o.l*.44,o.l);const m=M_(),p=a_(o.az,m.pedra.dist);
    FP.noite(1,{az:o.az,t:12,alto:.3,luz:.75});// a pedra sobe enquanto ainda está escuro na frente dela: quando a névoa acende, já estava lá
    o.n=COLOSSO3D.nasce({lado:o.l}).pedra({x:p[0]-OFF.x,z:p[1]-OFF.z,ja:naVista(o.az,.8)?0:1,t:6.5});o.som=1}],
  // ---- o cachalote: vem do rumo da pedra, cruza a proa e para do outro lado do barco. O barco fica no meio
  [12,o=>{const p=o.bl?a_(o.az-o.l*.3,95):a_(o.az-o.l*.12,31+B_().zf),b=o.ca=bicho(o,CACH,{x:p[0],z:p[1],rumo:rumo(p[0],p[1])+PI,fundo:1.4,escala:.78});if(b&&o.bl)b.nada(o.az+PI/2,1.4,.9);else if(b){b.preso=1;b.nada(b.E[3],2.6,.9);o.ro=1}}],
  // ---- os sons do mundo saem um por vez
  [44,o=>SND.some({ar:1})],[50,o=>SND.some({mar:1})],[56,o=>SND.some({casco:1})],[60,o=>SND.some({madeira:1})],
  // ---- o barco para
  [62,o=>FP.prende(1,{t:4})],
  [70,o=>{if(o.bl)return;BI.toc(.8*alto(),-.3);treme('u')}],
  [74,o=>{if(!o.bl)o.cardume={x:OFF.x,z:OFF.z,p:300,r:16,q:1}}],
  [76,o=>{if(o.bl)return;for(const t of[0,.42])depois(t,()=>{if(o.vai){BI.toc(.7*alto(),1.1+t);treme('u')}})}],
  [80,o=>vivo(o.n)&&o.n.desce({vel:M_().pedra.alto/27})],
  // ---- o segundo reflexo: o do lampião treme, este não
  [92,o=>{if(o.bl)return;doVidro(o);const e=olhos(),b=B_(),z=e[2]+.5,p=rel(o.l*(hbf(b,cl(z,b.za,b.zf))+M_().reflexo),z);if(BORDO.dentro){const a=FP.st.yaw+janelaDe(o).a*o.l,d=e[1]*2.9;p.x=FP.campo.olho[0]+Math.sin(a)*d;p.z=FP.campo.olho[2]+Math.cos(a)*d}o.re=p;o.rz=Math.atan2(p.x,p.z);o.r=COLOSSO3D.nasce({lado:o.l}).tona({...p,brilho:1}).olha('voce',{atraso:.9})}],
  [98,o=>vivo(o.r)&&o.r.pisca({fecha:.5,fica:.35,abre:.8})],
  [101,o=>{if(vivo(o.r)){const d=Math.hypot(o.re.x,o.re.z),k=(d-1.5)/d;o.r.vai({x:o.re.x*k,z:o.re.z*k,vel:.3})}}],
  [105.5,o=>vivo(o.r)&&o.r.pose({palpebra:0,brilho:0})],
  [108.6,o=>{if(vivo(o.r)){o.r.tira();o.r=null}}],
  // a névoa clareia e dá a volta toda, e não há pedra. Daqui em diante há claro atrás do que estiver de pé, em qualquer lado
  [110,o=>{if(vivo(o.n))o.n.tira();o.n=null;FP.nevoa({alto:.33,luz:1,larg:3.7,t:12})}],
  // ---- 122 a 148: nada. O pingo dos 140 e o dos 147 não caem, e o próximo é nas costas
  [148,o=>{if(o.bl)return;doVidro(o);const m=M_();o.n=COLOSSO3D.nasce({lado:o.l});o.R=COLOSSO3D.roda(S.boat,o.l).map(az=>({az}));let k=0;o.R.forEach((r,i)=>{if(fora(o,i)>fora(o,k))k=i});if(fora(o,k)<1.15&&o.R.length<8){k=o.R.length;o.R.push({az:vira(-o.l*PI/2+cl(vira(FP.look.y-o.l*PI/2),-.5,.5)),so:1})}
    const p=nasceR(o,k,{ja:1});no(p[0],p[1],()=>BI.pingo(.95));treme('h');o.tr=o.T+1}],
  // ---- a roda fecha
  [166,o=>{if(o.bl)return;const m=M_();o.R.forEach((r,k)=>{if(!r.f)nasceR(o,k,{t:3});(r.so?o.n2:o.n).ponta(r.so?0:k,{raio:m.roda.fecha,dobra:.42,t:4})});const p=lugar(o.l*(B_().b+1),olhos()[2]);no(p[0],p[1],()=>BI.couro(.6*alto(),3.2));treme('m')}],
  [170,o=>{COLOSSO3D.quieto(1,1);o.som=0}],
  // ---- a primeira queda. É o barco que sobe; depois a água vai embora
  [172.5,o=>{corta(o);if(porte(S.boat)==0&&NAV.anc){o.ferro=1;NAV.ancora()}treme('U');o.peso=1;o.bz=cl(olhos()[2]+.6,B_().za+.6,B_().zf*.6);const f=M_().cava.funda;
    o.qd=FP.queda({n:1,lado:o.l,cava:f,fundo:22,enche:8,cor:'#07090d',avisa:x=>{if(!o.vai)return;if(x=='cai'){o.peso=0;treme('z');COLOSSO3D.quieto(0,.6)}else if(x=='bate'){treme('Q');SND.dentroDele(1);o.gira=1}else if(x=='enche'){treme('O')}else if(x=='fim'){o.gira=0;SND.dentroDele(0)}}})}],
  [176.6,o=>{if(!vivo(o.n))return;const f=(1-(o.qd?o.qd.f:1))*M_().cava.funda;o.n.funil({t:2.8,dobra:.3});if(f>.2)depois(2.8,()=>o.vai&&vivo(o.n)&&o.n.funil({ergue:f,t:6}))}],
  // ---- a boca, ao lado do casco
  [180,o=>{if(!vivo(o.n)||o.bl)return;o.n.boca({z:o.bz});const p=naBoca(o);no(p[0]+OFF.x,p[2]+OFF.z,()=>{SOM.escorre(.8*alto());LEGENDA.diz('água escorrendo para dentro',p[0],p[2],8)});FP.EFE.mexe=[p[0]+OFF.x,p[2]+OFF.z,2.4,.8]}],
  [181,o=>{if(o.bl)return;const e=olhos(),b=B_();o.d=COLOSSO3D.braco({lado:o.l,z:cl(e[2]+1.75,b.za+.6,b.zf*.62)}).sobe({t:3})}],
  [183,o=>{if(vivo(o.d))o.d.pega({lado:o.l,z:cl(olhos()[2]+1.75,B_().za+.6,B_().zf*.62),t:3})}],
  [184,o=>abre(o)],
  [185.6,o=>{if(!vivo(o.d))return;for(let i=0;i<4;i++)depois(i*.22,()=>{if(o.vai&&o.d){const q=FP.casco(o.d.toque);no(q[0]+OFF.x,q[2]+OFF.z,()=>BI.ventosa(.7*alto(),i));i||treme('y')}})}],
  [186.4,o=>fecha_(o)],
  [193,o=>abre(o)],[195.6,o=>fecha_(o)],
  // ---- a ponta vai embora, tudo para, e a água volta
  [197.4,o=>{if(vivo(o.d)){o.d.aponta(null);o.d.desce({t:3.2})}}],
  [199.4,o=>COLOSSO3D.quieto(1,.8)],
  [201,o=>{COLOSSO3D.quieto(0,1);SND.dentroDele(.5)}],
  [202.6,o=>{if(vivo(o.n)){o.n.boca(null);o.n.fecha({q:0,t:2});o.n.funil({alto:M_().roda.alto*.8,oposto:M_().roda.alto*.8,teia:-.6,t:5})}}],
  [204.6,o=>{for(const n of[o.n,o.n2])if(vivo(n))for(let k=0;k<8;k++)n.ponta(k,null)}],
  [207,o=>FP.prende(0,{t:3})],
  [209.8,o=>{for(const n of[o.n,o.n2])if(vivo(n))n.tira();o.n=o.n2=null;o.som=.6;centra(o,3)}],
  [214,o=>centra(o,4)],
  // ---- de pé, contra o relâmpago. Fica no miolo da névoa, no rumo dela mais perto do olhar
  [219.8,o=>{o.som=0}],
  [220,o=>{const m=M_(),w=BORDO.dentro&&CABINE[S.boat],e=w&&olhos(),d=o.bl?110:w?cl((m.vulto.alto+.6-e[1])*(w.z-e[2])/Math.max(.05,w.v[0][3]-e[1]),m.vulto.dist,62)/* inteiro na altura do vidro */:m.vulto.dist,az=o.va=o.az+cl(vira(visto()-o.az),-.3,.3),p=a_(az,d),q={x:p[0]-OFF.x,z:p[1]-OFF.z,alto:o.bl?11:m.vulto.alto,ja:1};o.n=COLOSSO3D.nasce({lado:o.l,...(o.bl?{barco:0}:0)});o.n.vulto(1).depe(q);o.vq=q;FP.nevoa({az,alto:.44,luz:1,t:.01});FP.clarao({az,n:2,d:1.2,vao:2})}],
  [223.15,o=>vivo(o.n)&&o.n.depe({...o.vq,tomba:-.16})],
  [226,o=>vivo(o.n)&&o.n.desce({vel:o.vq.alto/3.1})],
  // ---- o olho, na borda. De dentro da cabine ele fica mais à frente, na altura de quem olha pelo vidro
  [229.6,o=>{if(vivo(o.n))o.n.tira();o.n=null;if(o.bl)return;if(/^(fight|haul)$/.test(G.st))corta(o);/* o peixe não fica com ele ao lado */doVidro(o);const m=M_(),b=B_(),e=olhos(),q={lado:o.l,t:5.2};if(BORDO.dentro){const w=janelaDe(o);o.jx=w.x;q.z=e[2]+(b.b+m.encosta.dist+m.olho*.5-e[0]*o.l)/Math.tan(w.a);q.olho=e[1]+.1}else q.z=cl(e[2]+.35,b.za+.6,b.zf*.6);o.n=COLOSSO3D.nasce({lado:o.l}).pose({palpebra:0,pupila:1,vulto:0}).encosta(q);o.ez=q.z;o.tomba=1;FP.prende(.3,{t:2});FP.nevoa({alto:.36,luz:.8,t:5});const p=lugar(o.l*(b.b+2),q.z);FP.EFE.mexe=[p[0],p[1],2,.6]}],
  [232,o=>{if(o.bl)return;BI.geme(.8,o.ez,2.8);treme('m')}],
  [233.4,o=>{if(!vivo(o.n))return;for(let i=0;i<5;i++)depois(i*.24,()=>{const h=o.vai&&vivo(o.n)&&o.n.maos[i%2];if(h){const q=FP.casco(h.toque);no(q[0]+OFF.x,q[2]+OFF.z,()=>BI.ventosa(.5*alto(),i))}})}],
  [235,o=>{if(!vivo(o.n))return;o.ol=1;o.n.pose({palpebra:1,pupila:1}).olha('voce',{atraso:.5});depois(.7,()=>o.vai&&vivo(o.n)&&o.n.pose({pupila:0}))}],
  [238,o=>daPele(o)],
  [241,o=>{if(vivo(o.n)&&!(o.fe>0))o.n.pisca({fecha:.6,fica:.3,abre:.9})}],
  [242.6,o=>{if(!vivo(o.n))return;const p=lugar(o.l*(B_().b+3),o.ez);no(p[0],p[1],()=>BI.folego(.7,7))}],
  [246,o=>{daPele(o);FP.prende(0,{t:2})}],
  // ---- o lugar onde ele estava
  [248,o=>{o.peso=1;treme('U');if(porte(S.boat)==0&&NAV.anc){o.ferro=1;NAV.ancora()}corta(o);o.qd=FP.queda({n:2,lado:o.l,cor:'#07090d',avisa:x=>{if(!o.vai)return;if(x=='cai')some_(o);else if(x=='bate')treme('Q');else if(x=='enche')treme('O')}})}],
  [253.8,o=>COLOSSO3D.quieto(1,.5)],
  [255,o=>{o.ol=2;if(vivo(o.n))o.n.pose({palpebra:0})}],
  [262,o=>{COLOSSO3D.quieto(0,1);o.final=o.pede2 in FINAIS?o.pede2:o.deu?'comeu':o.brigou?'apertou':'olhou';if(o.final=='apertou')for(const m of marcas)if(m.o===o)m.e=1}],
  // ---- o mundo volta na ordem contrária
  [263,o=>{const f=o.final=='olhou'&&!o.bl;FP.noite(f?.72:0,{t:f?7:11});/* ainda há escuro bastante para o olho acender mais uma vez */SND.some({madeira:0});if(o.ferro){o.ferro=0;if(!NAV.anc&&!S.boat)NAV.ancora()}}],[266,o=>SND.some({casco:0})],
  [268,o=>{if(o.final!='olhou'||o.bl)return;const a=FP.st.yaw+o.l*PI/2,b=a+cl(vira(olhar()-a),-1.2,1.2)*.9,B=B_().b,d=B>3?(B+8.5)/Math.max(.45,Math.cos(b-a)):9.5+B;/* no navio, entre as barras da grade */o.r=COLOSSO3D.nasce({lado:o.l}).tona({x:Math.sin(b)*d,z:Math.cos(b)*d,brilho:1}).olha('voce',{atraso:.9})}],
  [269,o=>SND.some({mar:0})],
  [272,o=>{if(vivo(o.r))o.r.pose({palpebra:0});if(o.final=='apertou'&&!o.bl){const q=BORDO.dentro?0:olhos()[2];SND.em(...lugar(-o.l*B_().b,q),()=>BI.toc(.9*alto(),q));treme('u');FP.prende(1,{t:.8,leva:para(o,2)})}}],
  [272.6,o=>SND.some({ar:0})],
  [273.6,o=>FP.noite(0,{t:6})],[274.6,o=>vivo(o.r)&&o.r.desce({vel:.5})],
  [276,o=>{if(o.final=='apertou')FP.prende(0,{t:3});conta(o)}],
  [277.4,o=>{if(vivo(o.r))o.r.tira();o.r=null}]];
 // a névoa vai atrás de quem olha para outro lado, devagar: a coisa tem de estar onde uma pessoa olharia
 const centra=(o,t)=>{const d=vira(visto()-o.az);if(Math.abs(d)>(BORDO.dentro?.1:.5)){o.az=aberto(o.az+d-Math.sign(d)*(BORDO.dentro?0:.2),1);FP.nevoa({az:o.az,alto:.44,luz:1,t})}else FP.nevoa({alto:.44,luz:1,t})};
 // o pingo da pele dele
 const daPele=o=>{if(o.bl)return;const p=lugar(o.l*(B_().b+1.4),o.ez+.5);SIN.anel(p[0],p[1],.3,1.5,.7);no(p[0],p[1],()=>BI.pingo(.6))};
 // a saída. O que ele segurava fica marcado na madeira até o fim da pescaria
 function some_(o){o.peso=0;treme('z');o.tomba=0;const n=o.n;o.ol=0;if(!vivo(n)||o.bl)return;for(const b of n.maos)if(b.pega_>.4)for(let i=0;i<4;i++)marcas.push({x:b.lado,z:cl(b.toque[2]+(i-1.5)*.25*n.esc+rd(-.03,.03),B_().za+.4,B_().zf*.8),y:i%2?0:.6+rd(.06),r:[.1,.085,.07,.052][i]*Math.min(1.5,n.esc),b:S.boat,s:S.saida,o,e:0});
  const p=lugar(o.l*(B_().b+3),o.ez);n.vaza({t:.35});no(p[0],p[1],()=>BI.puxao(1));o.n=n}
 // a linha na água se solta e a isca volta. Peixe na linha escapa vivo, para o diário
 const corta=o=>{if(PESCA.I&&G.st=='sink'||/^(fight|haul)$/.test(G.st)){PESCA.limpa();if(G.st!='idle')G.st='idle';SND.solta();treme('e')}};
 // o que a cena vale: igual nos três finais, e só no fim, para nenhuma moeda tocar no meio
 function conta(o){if(o.pago)return;o.pago=1;RITMO.viu(S.saida,ID);const v=S.viu[ID];S.viu[ID]={n:(v?v.n:0)+1,d:v?v.d:Date.now(),l:v?v.l:VIDA.lugar()};if(o.final&&S.gra)S.gra.f=(S.gra.f|0)|FINAIS[o.final];VIDA.ganha(12);ECON.cena(ID,'g');if(o.final=='comeu'&&!o.bl)volta={t:rd(240,360),s:S,sa:S.saida,b:S.boat};if(!G.prova)save()}

 // ---------- O que a pessoa faz ----------
 const mexe=()=>S.boat?LEME.liga>.1&&Math.abs(LEME.L.gas)>.12:NAV.remo&&NAV.remos.some(r=>Math.abs(r.act||0)>.1||r.na>.4),janela=T=>T>=185&&T<198||T>=235&&T<247.5;
 // o que há para fazer agora. Só o que faz sentido com o que ela olha: a ponta e a boca recebem peixe; o resto dele leva pancada
 function acoes(o,T){const l=[],E_=FP.campo.olho,v=[olhar(),FP.look.p||0],em=(q,t,f,k=1)=>l.push({p:q,t,f,k}),ang=q=>{const x=q[0]-E_[0],z=q[2]-E_[2];return Math.hypot(vira(Math.atan2(x,z)-v[0]),Math.atan2(q[1]-E_[1],Math.hypot(x,z))-v[1])};
  if(PESCA.I&&G.st=='sink'&&T>=166&&T<172.5){const h=olhar();em([E_[0]+Math.sin(h)*1.5,E_[1]+.1,E_[2]+Math.cos(h)*1.5],'Cortar a linha',()=>corta(o),.3)}
  if(o.bl||!janela(T)||!vivo(o.n))return l;const bate_=S.boat?'Bater com o gancho':'Bater com o remo';
  if(T<206){const pt=o.d&&vivo(o.d)&&o.d.pega_>.7?[...o.d.ponta]:null,bo=naBoca(o);if(!o.deu&&S.balde.length){em(bo,'Largar um peixe',()=>da(o),.8);if(pt)em(pt,'Largar um peixe',()=>da(o),.6)}else if(pt&&!(o.hit>0))em(pt,bate_,()=>bate(o,pt));
   if(!(o.hit>0)){let m=null,k=.6;for(const r of o.n.R)if(r)for(let i=3;i<r.P.length/4-1;i+=2){const q=[r.P[i*4],r.P[i*4+1],r.P[i*4+2]],d=ang(q);if(q[1]>E_[1]-1.2&&d<k){k=d;m=q}}if(m)em(m,bate_,()=>bate(o,m))}}
  // no encosto quem leva a pancada são os braços na borda: nenhuma marca da tela fica em cima do olho
  else if(!(o.hit>0))for(const b of o.n.maos)if(b.pega_>.5){const q=FP.casco([b.toque[0],b.toque[1]+.1,b.toque[2]]);em(q,bate_,()=>bate(o,q),.55)}return l}
 // o peixe mais barato do balde, um só. A ponta vem buscar e leva; sem ponta a bordo, vai direto para a boca, que abre fora de hora
 function da(o){let k=0;S.balde.forEach((f,i)=>{if(BALDE.vale(f)<BALDE.vale(S.balde[k]))k=i});const f=BALDE.tira(S,k);if(!f)return;o.deu=1;SND.grab();treme('c');const b=o.d&&vivo(o.d)&&o.d.pega_>.7&&o.T<195?o.d:null;o.pe={f,t:0,b,sp:SP[f.id],T:b?4.4:1.5};if(b){const e=olhos();b.aponta([mi(e[0],b.toque[0],.4),e[1]-.4,mi(e[2],b.toque[2],.45)])}else depois(.2,()=>o.vai&&abre(o,.6))}
 function bate(o,p){o.hit=2.6;SND.bate(1);SND.pancada();treme('P');gotas(p[0]+OFF.x,p[2]+OFF.z,12,2.2);reage(o)}
 // mexeu ou bateu: na roda as pontas se fecham por cima e o barco escorrega para a boca; no encosto o olho fecha e a borda desce mais um pouco. Depois volta
 function reage(o){o.brigou=1;const nova=!(o.fe>0),T=o.T;if(T<206){o.fe=5;if(nova&&vivo(o.n)){o.n.fecha({q:S.susto===0?.4:.8,t:1.5});if(!o.le){o.le=1;FP.prende(1,{t:.3,leva:para(o,.5)})}const p=lugar(o.l*(B_().b+1.5),olhos()[2]);no(p[0],p[1],()=>BI.couro(.75*alto(),1.8));treme('m')}}
  else{o.fe=3.6;if(nova&&vivo(o.n)){o.n.pose({palpebra:0});BI.geme(.8,o.ez,2);treme('m')}}}

 // ---------- A força dele na borda ----------
 // o ângulo que se quer vira força pela dureza de cada casco (FP.barco.K). A borda chega perto da água e ele cede, senão o bote encheria
 function puxa(o,dt){const q=o.tomba?(3.5+(o.fe>0&&o.T>229?3:0))/57.3:0;o.an+=(q-o.an)*Math.min(1,dt*(o.fe>0?1.1:.7));if(o.an<.001||!o.tomba)return;const B=FP.barco,b=B_(),z=cl(o.ez,b.za*.5,b.zf*.45),w=FP.casco([o.l*b.b*.98,b.s0,z]),h=w[1]-FP.agua(w[0],w[2]).y,f=b.s0*.32;
  o.ce+=(cl((h-f)/(b.s0*.18),0,1)-o.ce)*Math.min(1,dt*12);B.forca(w[0],w[1]-B.y,w[2],0,-B.K[2]*o.an*(1+5*NOITE.preso)/(b.b*.98)*o.ce*Math.max(0,1-(G.bail||0)/.25),0)}
 // a ponta que apalpa: lampião, balde, e a pessoa. De dentro da cabine, o vidro
 function apalpa(o,dt,T){const d=o.d;if(!vivo(d)||d.pega_<.75||o.pe&&o.pe.b||T>197.3)return;const e=olhos(),b=B_(),L=b.lamp,bl=LOOSE.list.find(q=>q.k=='balde'),dt_=BORDO.dentro;let p=null,k=0;
  if(dt_){const w=CABINE[S.boat]||{},z=(w.z===undefined?e[2]+.7:w.z)+.14;p=T<186.5?null:[cl(e[0]+o.l*.3*Math.cos(T*.6),-b.b*.5,b.b*.5),e[1]-.08+.1*Math.sin(T*.8),z+.1];k=T<193?1:0}
  else if(T<186)p=null;else if(T<189.4){p=L[1]<e[1]+1.2&&Math.abs(L[2]-e[2])<4?[L[0]+o.l*.07,L[1]-.04,L[2]]:[o.l*(hbf(b,e[2]+1)-.3),shf(b,e[2]+1)+.06,e[2]+1];k=1}
  else if(S.lampOff&&T>190.4){if(!o.cedo){o.cedo=1;d.aponta(null);d.desce({t:3.4})}return}
  else if(T<192.6){p=bl?[bl.x,b.fy+.42,bl.z]:[o.l*(hbf(b,e[2]+.7)-.35),shf(b,e[2]+.7)+.05,e[2]+.7];k=1}
  else{// para a 40 cm do rosto, no rumo do olhar, sem sair do barco
   const a=cl(vira(FP.look.y-o.l*.7),-.75,.75)+o.l*.7,R=.5,x=e[0]+Math.sin(a)*R,z=e[2]+Math.cos(a)*R,m=hbf(b,z)-.1;p=[cl(x,-m,m),e[1]-.13,z]}
  if(!o.al||!p||Math.hypot(p[0]-o.al[0],p[1]-o.al[1],p[2]-o.al[2])>.06){o.al=p;d.aponta(p)}d.pose({apalpa:k});
  // a luz balança com ela, e ela pega e larga
  if(!dt_&&T>187.2&&T<189.6&&k&&p[1]>L[1]-.2)FP.lampiao({k:.82+.22*Math.sin(T*5.1),dx:.2*Math.sin(T*2.7),dy:.05*Math.sin(T*3.9),dz:.16*Math.sin(T*2.1+1)});
  if(k&&T>187&&(o.vt-=dt)<0){o.vt=rd(.45,.8);o.vi=(o.vi|0)+1;const q=d.ponta;no(q[0]+OFF.x,q[2]+OFF.z,()=>BI.ventosa(.5*alto(),o.vi,o.vi%2));if(o.vi%3==1)treme('y')}}

 // ---------- Cada passo ----------
 // onde o relógio pode esperar, no máximo cinco segundos: até ela olhar
 const ESPERA=[[92.6,.2,o=>!o.bl,o=>naVista(o.rz)],[219.85,.1,()=>1,o=>naVista(o.az,.75)],[234.8,.15,o=>!o.bl,o=>{const p=lugar(o.l*(B_().b+3),o.ez);return naVista(rumo(p[0],p[1]),.7)}]],OCUPA=/^(bite|fight|haul|deck|mao)$/;
 function passo(o,dt){const T=o.T=o.i>4?280:FASE[o.i]+Math.min(o.e.tf,o.e.s[o.i]),b=S.boat;
  // trocou de barco, foi rebocado, saiu da primeira pessoa: acaba ali mesmo
  if(b!=o.bt||o.ox!==undefined&&Math.hypot(OFF.x-o.ox,OFF.z-o.oz)>5||!fpOn()||!PESCA.on||S!==o.s){o.nao=1;return}o.ox=OFF.x;o.oz=OFF.z;RITMO.A.fase='emerg';RITMO.A.dura=90;// nada mais começa agora, nem nos 90 s depois
  o.segura=0;if(!o.n&&!o.k){if(!COLOSSO3D.pronto&&(o.es0+=dt)<9){o.segura=1;return}}
  // peixe na linha ou na mão: a noite espera por ela antes de parar o barco
  if(T>61.4&&T<61.9&&OCUPA.test(G.st)&&(o.esP+=dt)<75)o.segura=1;
  ESPERA.forEach((q,i)=>{if(T>=q[0]&&T<q[0]+q[1]&&q[2](o)&&(o.esp[i]=(o.esp[i]||0)+dt)<5&&!q[3](o))o.segura=1});
  while(o.k<BAT.length&&BAT[o.k][0]<=T)BAT[o.k++][1](o);if(FLOATS.t<4)FLOATS.t=4;
  // o vento cai e o mar baixa até o que o barco aguenta. No fim volta, por último
  const vd=T>266?mi(2.5,o.v1,sv(268,280,T)):mi(o.v1,2.5,sv(0,14,T));CLIMA.forca.V=o.vx=vd;{const q=M_().mar;K.fora.h=q*.8;K.fora.m=q;if(T<266){const m=MAR.m,M=MAR.total();if(M>q){const k=1-dt*Math.min(.2,.08*M/q);m.H0*=k;m.h*=k;m.h2*=k}K.fora.k=sv(0,8,T)}else K.fora.k=1-sv(266,279.5,T)}
  // o pingo da vara, de sete em sete segundos, até o que não cai
  if(T>=o.pi&&T<136){o.pi+=7;pingo(o,.42)}if(T>210&&T<219&&T>=o.pi){o.pi=o.pi<210?213:o.pi+99;pingo(o,.42)}
  // o que dura: a chama, a nota que sobe com o barco, a água que corre em volta
  o.so_+=((o.som&&!S.lampOff?o.som*mi(.35,1,sv(40,66,T)):0)-o.so_)*Math.min(1,dt*(o.som?.6:5));if(o.so_>.01){const p=FP.casco(B_().lamp);BI.chama(o.so_*.8,p[0]+OFF.x,p[2]+OFF.z)}
  if(o.re_!=(T>40&&T<270))document.body.classList.toggle('recua',o.re_=T>40&&T<270);// placar e botões recuam para a noite caber na tela
  if(o.peso){o.pe_=Math.min(1,o.pe_+dt/4.6);BI.peso(o.pe_*.9)}else o.pe_=0;if(o.gira)BI.volta(.75*sv(179,182,T)*(1-sv(203,208,T)));
  FP.EFE.bio=(sky.night||0)*.055*(T>148&&T<262?1:0);
  if(o.cardume){const q=o.cardume;q.x=OFF.x;q.z=OFF.z;q.p=T<160?mi(60,9,sv(74,76.4,T)):q.p+dt*20;if(q.p>300)o.cardume=null}
  if(o.ca)nada_(o,dt,T);
  // a deriva não leva a pedra para longe; o remo, sim
  if(o.n&&T<110&&/^(pedra|desce)$/.test(o.n.modo)&&!mexe()&&o.dx!==undefined)for(const q of[o.n.q,o.n.de,o.n.pa]){q[0]+=OFF.x-o.dx;q[2]+=OFF.z-o.dz}o.dx=OFF.x;o.dz=OFF.z;
  // nenhum braço nasce à vista. Quem não vira a cabeça vê os últimos subirem da água
  if(o.R&&T>150&&T<166&&T-o.tr>1.3){let k=-1;o.R.forEach((r,i)=>{if(!r.f&&fora(o,i)>1.15&&(k<0||fora(o,i)<fora(o,k)))k=i});if(k>=0&&T<164){const p=nasceR(o,k,{ja:1});no(p[0],p[1],()=>BI.pingo(.5))}else if(T>158.6){k=o.R.findIndex(r=>!r.f);if(k>=0){nasceR(o,k,{t:5});o.tr=T-.6}}}
  // no barco alto o reflexo e a boca só se veem da borda: a pessoa vai até lá com calma, como na briga, e fica até ele ir embora. No leme, só quando a água some
  // do navio também se vai ver o cachalote, na borda do outro lado, e se volta
  const la=T>86&&T<276?o.l:T>21&&T<40&&porte(S.boat)>3?-o.l:0;
  if(la&&grande()&&!o.bl&&!BORDO.dentro&&(T>171||!NAV.remo)&&!/^(fight|haul)$/.test(G.st)){const e=BORDO.olho(B_()),x=la*(hbf(B_(),e[2])*.86-.12)-e[0];o.bx+=(x-o.bx)*Math.min(1,dt*(T<171?.7:T<176?1:2));PESCA.Q.x=o.bx;PESCA.Q.z=porte(S.boat)>3?(.5-((e[2]+2)/1.05)%1)*1.05*Math.min(1,o.bx/(x||1)):0/* entre dois paus da grade do navio (boatMesh) */;beira=1}else if(!la&&T>40){o.bx=0;meio(dt)}
  // o vidro seca sozinho antes de haver o que ver. No fim, o fôlego dele embaça por fora a janela em que está
  if(BORDO.dentro&&!o.bl){if(T>80&&T<242)BORDO.vidro(-dt*.14);else if(T>243.4&&T<248&&vivo(o.n))BORDO.vidro(dt*.3,o.jx)}
  // o que ela faz
  o.hit=Math.max(0,o.hit-dt);if(!o.bl&&janela(T)&&mexe()&&(o.mx+=dt)>.35){o.mx=.2;reage(o)}
  if(o.fe>0&&(o.fe-=dt)<=0){if(T<206){if(vivo(o.n))o.n.fecha({q:0,t:2.4})}else if(T<255&&vivo(o.n))o.n.pose({palpebra:1})}
  if(vivo(o.r))o.r.pose({vulto:.9*(1-cl(o.r.aberto()*1.5,0,1))});// de pálpebra fechada não se vê pele nenhuma na água, só o escuro
  if(o.ol==1&&vivo(o.n))segue(o,dt);puxa(o,dt);if(o.d&&!vivo(o.d))o.d=null;if(T>185)apalpa(o,dt,T);
  // a cena molha o fundo do barco, e só: o que entrar além disso escorre (ajuste do jogo)
  if((G.bail||0)>.1)G.bail=Math.max(.1,G.bail-dt*(G.bail>.16?.09:.012));
  if(o.pe){const q=o.pe;q.t+=dt;if(q.b&&!vivo(q.b))q.b=null;if(q.b){if(q.t>1.7&&!q.tem){q.tem=1;treme('c');BI.ventosa(.7*alto(),2)}if(q.t>2.4&&!q.vai){q.vai=1;abre(o,.7);const m=noBarco(naBoca(o));q.b.aponta([mi(q.b.toque[0],m[0],.75),q.b.toque[1]+.1,mi(q.b.toque[2],m[2],.7)])}}if(q.t>q.T){const p=naBoca(o);SND.plop();gotas(p[0]+OFF.x,p[2]+OFF.z,4,1.2);if(q.b){q.b.aponta(null);q.b.desce({t:3})}o.pe=null;depois(.5,()=>o.vai&&fecha_(o,.7))}}}
 // fica na borda até ele ir embora, e volta para o meio do convés andando. Com peixe na linha, quem manda no lugar dela é a pesca
 function meio(dt){if(!beira)return;const q=PESCA.Q;if(G.st=='fight'||G.st=='haul'){beira=0;return}const k=Math.max(0,1-dt*.8);q.x*=k;q.z*=k;if(Math.hypot(q.x,q.z)<.01){q.x=q.z=0;beira=0}}
 // o cachalote: passa pela frente da proa e para ao lado, de comprido. A onda que ele empurra encosta no barco. Depois afunda reto, sem levantar a cauda
 function nada_(o,dt,T){const b=o.ca;if(!vivo(b)){o.ca=null;return}if(T>50){b.tira();o.ca=null;return}if(o.bl){if(T>36&&o.ro!=9){o.ro=9;b.nada(b.E[3],1.4,9)}return}const B=B_(),w=b.wn?b.wn[1]*1.2:1.3,lado=-o.l*Math.max(B.b+w+(porte(S.boat)>3?7:1.5),Math.min(28,tapa(-o.l)+w*.7)),P=o.ro==1?lugar(o.l*.6,B.zf+b.L*.42+3.2):lugar(lado,B.zf*.2),d=Math.hypot(P[0]-b.E[0],P[1]-b.E[2]);
  if(o.ro<3){b.c.rumo=Math.atan2(P[0]-b.E[0],P[1]-b.E[2]);b.c.vel=o.ro==2&&d<9?1.5:2.9;b.preso=1;if(o.ro==1&&d<5)o.ro=2;else if(o.ro==2&&(d<2.2||T>32)){o.ro=3;b.faz('fica',{x:P[0],z:P[1],h:FP.st.yaw+(Math.cos(b.E[3]-FP.st.yaw)<0?PI:0),t:60,funda:.75});o.tq=T+1}}
  else{b.quer=0;if(T>o.tq&&!o.toc){o.toc=1;if(Math.abs(lado)>B.b+w+4)return;const f=para(o,FP.barco.m*.8);GRANDES.leva([-o.l*B.b,0,.2],f[0],0,f[1],1.1);SND.oco(.35*alto(),.2);treme('u')}if(T>36)b.c.dy-=dt*Math.min(.62,(T-36)*.2)}}
 // de barco alto, a borda tapa a água de perto: a que distância do meio do barco ela volta a aparecer, daquele lado
 const tapa=l=>{const e=olhos(),b=B_(),h=e[1]-shf(b,e[2]);return h<.1?28:Math.abs(l*hbf(b,e[2])-e[0])*(e[1]/h)+l*e[0]};
 // o olho fica na pessoa. O que mexe depressa no barco (a ponta da vara, a luz) o distrai um instante
 function segue(o,dt){const t=ROD.ok&&!BORDO.dentro?ROD.tip():null;let v=0;if(t){if(o.ut)v=Math.hypot(t[0]-o.ut[0],t[1]-o.ut[1],t[2]-o.ut[2])/dt;o.ut=t.slice()}if(o.lo!==undefined&&o.lo!==S.lampOff){o.dis=1.6;o.dp=FP.casco(B_().lamp)}o.lo=S.lampOff;if(v>2.2&&v<60&&!(o.dis>-1.5)){o.dis=1.1;o.dp=null}
  if(o.dis>-3)o.dis-=dt;const a=o.dis>0?o.dp||t:null;if(a)o.n.olha([a[0]+OFF.x,a[1],a[2]+OFF.z],{atraso:.35});else o.n.olha('voce',{atraso:.5})}

 // tudo que foi ligado se desliga aqui: a cena acabou, a pessoa viajou, trocou de barco, voltou ao porto
 function fim(o){o.vai=0;const fica=fpOn()&&S.boat==o.bt&&S===o.s;if(o.T>255&&!o.final)o.final=o.deu?'comeu':o.brigou?'apertou':'olhou';if(o.T>255)conta(o);if(o.qd&&o.qd.vivo)fica?o.qd.corta():o.qd.tira();
  for(const n of[o.n,o.n2,o.r])if(n)n.tira();if(o.d)o.d.tira();for(const b of o.b||[])b.tira&&b.tira();COLOSSO3D.quieto(0,.01);FP.apaga();document.body.classList.remove('recua');SND.cala=0;FP.EFE.bio=0;K.fora.k=0;K.fora.m=0;
  if(CLIMA.forca.V===o.vx){if(o.v0===undefined)delete CLIMA.forca.V;else CLIMA.forca.V=o.v0}if(o.l_&&G.lento===o.l_)G.lento=o.l0;
  if(o.s===S&&o.ferro&&!S.boat&&!NAV.anc)NAV.ancora();o.cardume=o.pe=null;if(cur==o)cur=null;if(beira&&!fica){PESCA.Q.x=PESCA.Q.z=0;beira=0}hist={final:o.final,brigou:o.brigou,deu:o.deu,T:o.T}}

 GRANDES.nova({id:ID,n:'O Cerco',tam:'g',longo:1,s:[62,60,84,42,32],onde:[6,5,16,13,14,9,12,10],hora:20,lua:14.8,h:6,arte:'nBK',pesca:{k:[.6,0,0,0,.3]},
  quando:c=>fpOn()&&PESCA.on&&!S.bl&&(c.hora>=20||c.hora<4)&&c.prof>200&&c.vento<=9&&c.chuva<.3&&!(TEMPORAL.agora.k>.2)&&S.catches>=25&&(S.boat>0||(G.bail||0)<.2)&&!/^(nibble|bite|fight|haul|deck|mao|covo)$/.test(G.st),
  texto:'Nanaimoteuthis nadou de 86 a 72 milhões de anos atrás, e só sobraram os bicos. Por eles há quem calcule até 18,6 m, e há cientista que contesta. O tamanho deste, e ele ainda estar vivo, são invenção do jogo.'},
 {ini(o){o.s=S;o.bt=S.boat;o.conta=1;o.vai=0;o.esp=[];if(!fpOn()||!PESCA.on){o.nao=1;return}COLOSSO3D.chama();NOITE.chama();chama(o,CACH);cur=o;volta=null;Object.assign(o,{vai:1,k:0,T:0,l:1,az:0,bl:!!S.bl,pi:7,so_:0,pe_:0,es0:0,esP:0,mx:0,hit:0,fe:0,an:0,ce:0,bx:0,vt:0,ez:0,bz:0,tr:0,dis:-3,deu:0,brigou:0});
   o.v0=CLIMA.forca.V;o.v1=Math.max(2.5,o.v0===undefined?CLIMA.ja('V'):o.v0);if(!((G.lento||1)<.5)){o.l0=G.lento||1;G.lento=o.l_=.12}},
  p:passo,fim,alvo(o){if(!o.vai||o.T===undefined)return null;const l=acoes(o,o.T);let m=null,k=.55;const e=FP.campo.olho,h=olhar(),p=FP.look.p||0;for(const a of l){const x=a.p[0]-e[0],y=a.p[1]-e[1],z=a.p[2]-e[2],d=Math.hypot(vira(Math.atan2(x,z)-h),Math.atan2(y,Math.hypot(x,z))-p)*a.k;if(d<k){k=d;m=a}}o.ac=m;if(!m)return m;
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
   const c=cl(ESPECIES.cm?ESPECIES.cm(q.sp,q.f.q||.3)/100:.3,.16,.7),R=fer.mul(fer.ry(FP.st.yaw+1.2),fer.rz(q.tem?1.1:.15));PEIXE3D.desenha(FP.ctx,U,m,R,P,c,undefined,{mol:1,fr:1})}}
 // fora da cena: as marcas valem até o fim da pescaria, e quem deu peixe ouve dois toques, uma vez, minutos depois
 function anda(dt){if(!cur)meio(dt);if(marcas.length)marcas=marcas.filter(m=>m.b==S.boat&&m.s===S.saida);if(!volta||cur)return;if(volta.s!==S||volta.b!=S.boat||volta.sa!==S.saida){volta=null;return}if((volta.t-=dt)<0&&!OCUPA.test(G.st)&&!CENAS.ativas.length){volta=null;for(const t of[0,.5])depois(t,()=>{SND.bicho.toc(.7*alto(),.4-t);treme('u')})}}
 // para fotos e testes: corre o jogo sem desenhar até o segundo pedido
 function ate(t,feito){const o=cur;if(!o)return;let n=0;const vai=()=>{const f=performance.now()+45;while(performance.now()<f&&cur==o&&(o.T||0)<t&&n++<6e4)globalThis.passo?globalThis.passo(TIQUE):FP.passo(TIQUE);if(cur==o&&(o.T||0)<t&&n<6e4)setTimeout(vai,0);else feito&&feito()};vai()}
 return{sorteia,desenha,anda,ate,SOM,ID,FINAIS,BAT,acoes,get o(){return cur},get so(){return!!cur&&cur.T>122&&cur.T<262},get hist(){return hist},get marcas(){return marcas},get volta(){return volta},limpa(){marcas=[];volta=null}}})();
