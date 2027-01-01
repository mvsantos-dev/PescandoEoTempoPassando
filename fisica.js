// Passo da física, em segundos. Tudo que é movimento anda sempre de um em um, não importa quantos quadros a tela faz (update em jogo.js).
const TIQUE=1/120;

// ---------- Vento ----------
// Sopra da mesma direção de onde vêm as ondas, gira devagar e tem rajadas. Empurra a isca no ar, a linha, a chuva, o barco e a fita.
const WIND={x:0,z:0,sp:3,gust:0,az:-.62};
// força e direção vêm do clima; as rajadas têm segundos de duração e ficam mais bravas com o tempo instável
const ventoLugar=()=>({lago:.6,rio:.55,mangue:.65,baia:.9,costa:.95,caribe:.95,medit:.9,indico:.95,artico:.9,pacifico:1.05,africa:1.25,norte:1.25,antartida:1.3}[E.id]||1.15);
function stepWind(dt){const r=CLIMA.ruido,h=CLIMA.agora,q=(CLIMA.e.raj||0)+CLIMA.ja('I')*.35;
 WIND.gust=r(31,.42,h)*1.1+r(32,.15,h)*.6*(1+q);const V=CLIMA.ja('V'),k=CLIMA.sv(11,20,V),g=WIND.gust*(.24+.2*q),tgt=Math.max(.12,V*ventoLugar()*(1+g+(Math.max(-.3,Math.min(.4,g))-g)*k));   // em vento forte a rajada passa no máximo uns 40% do médio, como no furacão Sam (40,5 e 56,5 m/s)
 WIND.sp+=(tgt-WIND.sp)*Math.min(1,dt*1.3);
 WIND.az=CLIMA.ja('D')+r(33,.5,h)*.16+r(34,.17,h)*.07*(1+q);
 // rajada de um acontecimento (tromba-d'água): soma e puxa a direção
 if(typeof CENAS!='undefined'&&CENAS.vento.a>0){const c=CENAS.vento;WIND.sp+=(Math.max(WIND.sp,c.a+tgt*.6)-WIND.sp)*Math.min(1,dt*1.8);if(c.az!==null)WIND.az+=Math.atan2(Math.sin(c.az-WIND.az),Math.cos(c.az-WIND.az))*c.k}
 WIND.x=-Math.sin(WIND.az)*WIND.sp;WIND.z=-Math.cos(WIND.az)*WIND.sp}
const V={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len:a=>Math.hypot(a[0],a[1],a[2]),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};

// ---------- Corda (Verlet): linha de pesca e fita de vento ----------
class Rope{constructor(n){this.n=n;this.p=[];this.o=[];for(let i=0;i<n;i++){this.p.push([0,0,0]);this.o.push([0,0,0])}}
 put(a,b){for(let i=0;i<this.n;i++){const q=i/(this.n-1);this.p[i]=[0,1,2].map(k=>a[k]+(b[k]-a[k])*q);this.o[i]=this.p[i].slice()}}
 // o: {a: ponta fixa, b: outra ponta fixa ou null, L: comprimento, w: peso relativo da ponta, cd: arrasto do ar, da: quanto da velocidade sobra a cada 1/60 s, sea: a água (oc.agua)}
 step(dt,o){const n=this.n,p=this.p,q=this.o,seg=o.L/(n-1),h=clamp(dt,.004,.033),da=Math.pow(o.da||.995,h*60),S=this.S||(this.S=new Float32Array(n*3)),hh=h*h;if(!isFinite(p[n-1][0]+p[1][1]))this.put(o.a,V.add(o.a,[0,-o.L*.9,0]));
  for(let i=1;i<n;i++){const c=p[i],e=q[i],cd=i==n-1?o.cdEnd??o.cd:o.cd,dx=c[0]-e[0],dy=c[1]-e[1],dz=c[2]-e[2];e[0]=c[0];e[1]=c[1];e[2]=c[2];c[0]+=dx*da+(WIND.x-dx/h)*cd*hh;c[1]+=dy*da+(-9.8-dy/h*cd)*hh;c[2]+=dz*da+(WIND.z-dz/h)*cd*hh}
  // cada ponto pergunta pela água uma vez por passo. Quem boia vai junto com ela
  if(o.sea)for(let i=1;i<n-1;i++){const w=o.sea(p[i][0],p[i][2]);S[i*3]=w.y+.01;S[i*3+1]=w.vx*h;S[i*3+2]=w.vz*h}
  const A=p[0],B=p[n-1];for(let it=0;it<(o.it||14);it++){A[0]=o.a[0];A[1]=o.a[1];A[2]=o.a[2];if(o.b){B[0]=o.b[0];B[1]=o.b[1];B[2]=o.b[2]}
   for(let i=0;i<n-1;i++){const a=p[i],b=p[i+1],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.sqrt(x*x+y*y+z*z)||1e-6;if(l<=seg&&!o.rigid)continue;const wa=i==0?0:1,wb=i==n-2?(o.b?0:o.w):1,s=(l-seg)/l/(wa+wb||1),u=s*wa,v=s*wb;a[0]+=x*u;a[1]+=y*u;a[2]+=z*u;b[0]-=x*v;b[1]-=y*v;b[2]-=z*v}
   if(o.sea&&it%5==4)for(let i=1;i<n-1;i++){const c=p[i];if(c[1]<S[i*3]){c[1]=S[i*3];q[i][0]=c[0]-S[i*3+1];q[i][2]=c[2]-S[i*3+2]}}}}}

// ---------- Vara ----------
// Curva elástica de uma viga cônica (Euler-Bernoulli com grandes deformações). Em cada trecho a curvatura é M/EI:
// M é o momento da força da linha na ponta e EI cai do cabo para a ponta. Com pouca carga só a ponta verga; com muita, a curva desce até o cabo.
// A carga chega à vara por um sistema de 2ª ordem amortecido (f = frequência natural em Hz, z = amortecimento da vara mais o da mão).
// acao: 0 lenta e parabólica, 1 rápida, que verga só na ponta. ei: rigidez.
const ROD_FIS=[{f:2.4,z:.72,acao:0,ei:1.55},{f:2.6,z:.72,acao:.25,ei:1.65},{f:2.9,z:.74,acao:.55,ei:1.8},{f:3.2,z:.76,acao:.8,ei:2.0},{f:3.4,z:.78,acao:.9,ei:2.1},{f:3.6,z:.8,acao:1,ei:2.2}];
const ROD={L:1.95,n:20,p:[],F:[0,0,0],vF:[0,0,0],P:[0,0,0],D:[0,0,1],ok:false,Rv:[0,0,0],viga:null,N:60,
 reset(P,D){this.p=[];for(let i=0;i<=this.n;i++)this.p.push(V.add(P,D,this.L*i/this.n));this.F=[0,0,0];this.vF=[0,0,0];this.R=V.add(P,D,this.L);this.Rv=[0,0,0];this.Ra=[0,0,0];this.ok=true},
 // load: força na ponta, 1 = limite da linha. Na pesca nova viga vem de ACOES e load é a força em newtons dividida por ROD.N
 step(dt,P,D,load){const R=V.add(P,D,this.L);if(!this.ok||!(V.len(V.sub(this.R,R))<1.6)||!isFinite(this.p[this.n][0]))this.reset(P,D);const c=this.viga||ROD_FIS[S.rod],h=Math.max(dt,.004);
  // inércia da própria vara e da isca: aceleração da mão, filtrada, empurra a ponta para trás (é o que carrega a vara no arremesso)
  const k=Math.min(1,h*14),v=V.sub(R,this.R).map(q=>clamp(q/h,-12,12));for(let i=0;i<3;i++){const nv=this.Rv[i]+(v[i]-this.Rv[i])*k,a=(nv-this.Rv[i])/h;this.Ra[i]+=(a-this.Ra[i])*k;this.Rv[i]=nv}
  let ine=this.Ra.map(a=>-a*.0016);const il=V.len(ine);if(il>.16)ine=ine.map(q=>q*.16/il);
  const T=[0,1,2].map(i=>load[i]+ine[i]+(i==1?-.012:0)+(i==0?WIND.x:i==2?WIND.z:0)*.0004),w=6.2832*c.f,m=Math.max(1,Math.ceil(dt/.008)),d=dt/m;
  for(let s=0;s<m;s++)for(let i=0;i<3;i++){this.vF[i]+=(w*w*(T[i]-this.F[i])-2*c.z*w*this.vF[i])*d;this.F[i]+=this.vF[i]*d}
  this.P=P;this.D=D;this.R=R;const n=this.n,ds=this.L/n,ex=1.5+c.acao*1.5;let tip=V.add(this.p[n],V.sub(P,this.p[0]));
  let prev=1e9,mx=.3;for(let it=0;it<26;it++){let dir=D.slice(),pt=P.slice();const N=[pt];for(let i=0;i<n;i++){const q=(i+.5)/n;if(q>.13){const r=V.sub(tip,pt),F=this.F,M=[r[1]*F[2]-r[2]*F[1],r[2]*F[0]-r[0]*F[2],r[0]*F[1]-r[1]*F[0]],EI=c.ei*(.085+.6*Math.pow(1-q*.93,ex)),g=ds/EI;let t=[(M[1]*dir[2]-M[2]*dir[1])*g,(M[2]*dir[0]-M[0]*dir[2])*g,(M[0]*dir[1]-M[1]*dir[0])*g];const l=V.len(t);if(l>.3)t=t.map(x=>x*.3/l);dir=V.add(dir,t);const e=V.len(dir);dir=dir.map(x=>x/e)}pt=V.add(pt,dir,ds);N.push(pt)}
   this.p=N;const er=V.len(V.sub(N[n],tip));if(er<.0015)break;if(er>prev*.9)mx=Math.max(.05,mx*.7);prev=er;tip=V.add(tip,V.sub(N[n],tip),mx)}},
 at(q){const u=clamp(q,0,1)*this.n,i=Math.min(this.n-1,Math.floor(u));return V.add(this.p[i],V.sub(this.p[i+1],this.p[i]),u-i)},tip(){return this.p[this.n]}};

// ---------- Objetos soltos no convés: escorregam conforme o barco inclina ----------
// solto (ficha do barco): na canoa cada coisa tem o lugar certo dela e só corre entre os dois bancos
const LOOSE={list:[],reset(){const b=B3[S.boat],z=b.eye[2],s=FB().es,q=FB().solto;this.list=[{k:'caixa',x:q?q.caixa[0]:-.2,z:q?q.caixa[1]:z+1.15*s,vx:0,vz:0,r:.17,a:.3},{k:'balde',x:q?q.balde[0]:.24,z:q?q.balde[1]:z+1.3*s,vx:0,vz:0,r:.14,a:0}];if(typeof NAMAO!='undefined')NAMAO.arruma(this.list);if(typeof BORDO!='undefined')BORDO.prende(S,this.list)},
 step(dt,roll,pitch){const b=B3[S.boat];for(const o of this.list){const ax=9.8*Math.sin(roll),az=-9.8*Math.sin(pitch),mu=o.k=='balde'?1.15:1.5,sp=Math.hypot(o.vx,o.vz),drv=Math.hypot(ax,az);
   if(o.fixo||sp<.02&&drv<mu*.62){o.vx=o.vz=0;continue}o.vx+=ax*dt;o.vz+=az*dt;const s2=Math.hypot(o.vx,o.vz)||1,fr=Math.min(s2,mu*dt);o.vx-=o.vx/s2*fr;o.vz-=o.vz/s2*fr;o.x+=o.vx*dt;o.z+=o.vz*dt;o.a+=o.vx*dt*1.5;
   const q=FB().solto,zm=q?q.z[0]:b.eye[2]+.75,zx=q?q.z[1]:b.eye[2]+FB().zx;const lim=Math.max(.05,Math.min(hbf(b,o.z)*.84,q&&q.x||1.5)-o.r);if(Math.abs(o.x)>lim){o.x=Math.sign(o.x)*lim;if(Math.abs(o.vx)>.35)SND.toc(Math.abs(o.vx));o.vx*=-.25}if(o.z<zm){o.z=zm;o.vz*=-.25}if(o.z>zx){o.z=zx;o.vz*=-.25}}
  const[a,c]=this.list,dx=c.x-a.x,dz=c.z-a.z,d=Math.hypot(dx,dz)||.01,m=a.fixo?0:a.r+c.r+.03;if(d<m&&c.fixo){a.x-=dx*(m-d)/d;a.z-=dz*(m-d)/d}else if(d<m){const k=(m-d)/2/d;a.x-=dx*k;a.z-=dz*k;c.x+=dx*k;c.z+=dz*k}}};

// ---------- Itens boiando: o vento e a corrente trazem para perto ----------
const FLOATS={list:[],t:12,kinds:[['caixote',26],['barril',22],['garrafa',24],['boia',10],['bau',7]],
 spawn(){if(typeof COLOSSO!='undefined'&&COLOSSO.o)return;const T=this.kinds.reduce((a,k)=>a+k[1]*(k[0]=='bau'&&has('ima')?2:1),0);let r=rnd(T),k='caixote';for(const[a,w]of this.kinds){r-=w*(a=='bau'&&has('ima')?2:1);if(r<0){k=a;break}}
  const b=B3[S.boat],sd=pick([-1,1]),a=FP.look.y+FP.st.yaw+rnd(-.35,.35)+sd*.25,d=b.zf+rnd(9,14);if(!MARGEM.livre(Math.sin(a)*d,Math.cos(a)*d,.4))return;this.list.push({k,x:Math.sin(a)*d,z:Math.cos(a)*d,tx:sd*(b.b+rnd(.7,1.3)),tz:b.eye[2]+(FB().vira?rnd(-.3,.6):rnd(.9,1.8)),a:rnd(6),w:rnd(-.3,.3),st:0,t:0});if(S.floats===undefined&&!G.prova){S.floats=1;toast('Tem algo boiando! Chegue perto com o olhar e aperte E.','hot')}},
 step(dt){this.t-=dt;if(this.t<0&&this.list.length<2&&G.st!='mao'&&G.st!='covo'){this.spawn();this.t=rnd(24,44)}const b=B3[S.boat],c=Math.cos(FP.st.yaw),s=Math.sin(FP.st.yaw);for(const o of this.list){o.t+=dt;let dx=o.tx*c+o.tz*s-o.x,dz=o.tz*c-o.tx*s-o.z,d=Math.hypot(dx,dz);const v=(.75+WIND.sp*.05)*(o.st?1:clamp(d/3,.12,1))*(NAV.vel>.35?.2:1);if(!o.st){if(d<.25)o.st=1,o.t=0;o.x+=dx/d*v*dt;o.z+=dz/d*v*dt}else if(o.t>16){o.z-=dt*.8;o.x+=Math.sign(o.x)*dt*.25}o.a+=o.w*dt;
   // a onda leva para a frente na crista e traz de volta no vale
   const ag=FP.agua(o.x,o.z),co=NAV.corrente();o.x+=(ag.vx-co[0])*dt;o.z+=(ag.vz-co[1])*dt;
   // não atravessa o casco
   const lx=o.x*c-o.z*s,lz=o.x*s+o.z*c,m=b.b+.32;if(lz>b.za-.2&&lz<b.zf&&Math.abs(lx)<m){const k=(lx<0?-m:m)-lx;o.x+=k*c;o.z-=k*s}}
  this.list=this.list.filter(o=>!(o.st&&o.t>30)&&MARGEM.livre(o.x,o.z,.1))}};
