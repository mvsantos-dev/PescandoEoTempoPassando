// Barcos em proporção real com o pescador (1,70 m = 20 px).
// Cada um devolve {back, front, wl (linha d'água), ax (x do pescador), deck (altura dos pés), lamp}
function hull(B,o){
 const n=o.x1-o.x0;for(let i=0;i<=n;i++){const t=i/n,x=o.x0+i,a=o.sheer(t),b=o.keel(t);if(b<=a)continue;
  for(let y=Math.round(a);y<=Math.round(b);y++){const r=y-a,v=r/(b-a+.01);let c;
   if(y>o.wl)c=o.low;else{c=o.col;for(const s of o.stripes||[])if(r>=s[0]&&r<s[1])c=s[2]}
   // volume: claro no topo, escuro perto da água e na curva da proa
   if(y<=o.wl){if(v>.62)c=mix(c,INK,.14);if(y>o.wl-2)c=mix(c,INK,.3);const e=o.esq?1-t:t;if(e>.8)c=mix(c,INK,(e-.8)*.9);if(e<.05)c=mix(c,INK,.25)}   // esq: proa à esquerda
  
   else c=mix(c,INK,.12+.3*v);
   if(o.plank&&r>1&&Math.floor(r)%o.plank==0)c=mix(c,INK,.26);
   if(o.plank&&(x*7+Math.floor(r/o.plank)*23)%29==0&&r>1)c=mix(c,INK,.2);
   if(o.shine&&r>=o.shine&&r<o.shine+1&&(x%9<6))c=mix(c,'#ffffff',.55);
   B.set(x,y,c)}
  B.set(x,a-1,o.rail);B.set(x,a,mix(o.rail,INK,.28));if(o.rub){B.set(x,a+o.rub,mix(o.rail,INK,.45))}
 }
}
const boatC={};
function boatSprite(i,water){
 const key=i+water;if(boatC[key])return boatC[key];
 const S2=[[70,40],[88,44],[118,64],[172,104],[250,132],[108,40],[184,138]][i],F=new Buf(...S2),K=new Buf(...S2);let wl,ax,deck,lamp,seat=0,jan=null;// jan: janelas que acendem de noite, [x,y,largura,altura]
 
 const rect=(B,x,y,w,h,c)=>{for(let a=0;a<w;a++)for(let b=0;b<h;b++)B.set(x+a,y+b,typeof c=='function'?c(a,b):c)};
 const win=(B,x,y,w,h)=>rect(B,x,y,w,h,(a,b)=>a==0||b==0||a==w-1||b==h-1?'#26343e':a+b<w*.55?'#a8d4e2':a+b<w*.75?'#d8f0f4':'#4f8296');
 const wall=(B,x,y,w,h,c)=>rect(B,x,y,w,h,(a,b)=>a>w-3?mix(c,INK,.22):b<1?mix(c,'#ffffff',.5):b>h-3?mix(c,INK,.16):(a*7+b*3)%37==0?mix(c,INK,.1):c);
 if(i==0){wl=30;ax=33;deck=-4;seat=1;
  const sh=t=>21-Math.pow(Math.abs(t-.42)*1.7,2.4)*5.5;
  for(let x=5;x<63;x++){const t=(x-4)/60,a=sh(t);for(let y=a-3;y<a+3;y++)K.set(x,y,(x%12<1)?'#4a3020':'#6e4a30');K.set(x,a-4,'#c08a54')}
  for(const x of[17,31,47]){rect(K,x,18,7,2,'#b98450')}
  hull(F,{x0:4,x1:65,wl,sheer:sh,keel:t=>34-Math.pow(Math.max(0,t-.6)/.4,2)*12-Math.pow(Math.max(0,.14-t)/.14,2)*7,col:'#a86a3c',low:'#7a4128',rail:'#dba566',plank:3,shine:2});
  F.line(46,20,68,32,'#d8b07a');F.line(46,21,66,32,'#a87c48');rect(F,64,30,5,5,(a,b)=>a+b>7?null:'#e2bd86');F.ell(44,20,1.4,1.4,'#55626a');
  F.line(6,17,3,22,'#d8cfb0');lamp=[60,13];rect(K,59,12,3,5,'#4a5258');K.set(60,14,'#ffe08a');K.set(60,13,'#ffe08a');
 }else if(i==1){wl=33;ax=56;deck=-8;
  const sh=t=>21-Math.pow(Math.max(0,t-.35)/.65,2)*5;
  for(let x=14;x<78;x++){const t=(x-12)/72,a=sh(t);for(let y=a-2;y<a+3;y++)K.set(x,y,x%14<1?'#58666e':'#7f8e96');K.set(x,a-3,'#c3ced2')}
  rect(K,24,17,9,2,'#4a5a63');rect(K,40,16,9,2,'#4a5a63');rect(K,34,14,6,7,(a,b)=>b<1?'#ff9484':a>4?'#a3322a':'#d8463a');
  hull(F,{x0:12,x1:84,wl,sheer:sh,keel:t=>37-Math.pow(Math.max(0,t-.55)/.45,2)*17,col:'#a9b8bf',low:'#6f7f88',rail:'#e3ecee',stripes:[[4,6,'#1f7f6a']],shine:2,rub:7});
  for(let x=18;x<78;x+=9)F.set(x,sh((x-12)/72)+3,'#5d6c75');
  rect(F,3,12,8,11,(a,b)=>b<1?'#5a6a78':a>5?'#141c26':b==4?'#e8e4d8':'#28343f');rect(F,5,23,4,12,(a)=>a>2?'#2a343c':'#6b7a84');F.ell(6,36,3,1.4,'#8d9aa0');F.line(11,15,19,13,'#28343f');
  lamp=[78,11];rect(K,77,10,3,6,'#4a5258');K.set(78,11,'#ffe08a');K.set(78,12,'#ffe08a');
 }else if(i==2){wl=52;ax=88;deck=-14;
  const sh=t=>38-Math.pow(Math.max(0,t-.3)/.7,1.7)*7;
  for(let x=70;x<112;x+=8)K.line(x,29-(x-70)*.06,x,37,'#b9c6cc');K.line(70,29,110,26,'#eef4f5');
  // teto e console
  for(const x of[34,40,58,64])K.line(x,13,x-2,38,'#9fb0b8');rect(K,28,9,42,4,(a,b)=>b<1?'#ffffff':b>2?'#93a5ad':'#dfe8ea');rect(K,44,4,2,5,'#9fb0b8');K.ell(45,4,3,1.6,'#eef4f5');K.line(66,9,72,-2,'#dfe8ea');
  wall(K,48,24,14,14,'#eef2f0');rect(K,57,17,8,8,(a,b)=>a>=b*.5?(a-b*.5<2?'#e8f6f8':'#6fb0c4'):null);rect(K,34,27,9,11,(a,b)=>b<3?'#f6efe2':a<2?'#c9bfae':'#e2d8c6');K.ell(63,27,1.5,2.6,'#2b3a42');
  hull(F,{x0:12,x1:116,wl,sheer:sh,keel:t=>58-Math.pow(Math.max(0,t-.5)/.5,1.9)*27,col:'#f4f7f5',low:'#1f4d78',rail:'#ffffff',stripes:[[5,8,'#1b78b8'],[9,10,'#ff6a4a']],shine:3});
  rect(F,4,25,10,15,(a,b)=>b<2?'#6a7884':a>7?'#121a22':b==6||b==7?'#e04a3a':'#26323c');rect(F,7,40,4,14,a=>a>2?'#26323c':'#66757e');F.ell(8,56,4,1.6,'#aab6ba');
  for(let q=0;q<13;q++)F.set(24+q*1.4,46,'#174f78');lamp=[45,3];
 }else if(i==3){wl=86;ax=138;deck=-22;
  const sh=t=>66-Math.pow(Math.max(0,t-.45)/.55,1.8)*15-Math.pow(Math.max(0,.25-t)/.25,2)*4;
  // casaria
  wall(K,28,34,46,34,'#f0ece0');rect(K,24,30,54,4,(a,b)=>b<1?'#ff9a84':b>2?'#8a2f28':'#c84a3c');wall(K,40,14,30,16,'#f0ece0');rect(K,37,11,36,3,(a,b)=>b>1?'#8a2f28':'#c84a3c');
  for(const x of[43,52,61])win(K,x,17,8,7);win(K,34,40,9,8);win(K,47,40,9,8);rect(K,61,42,9,24,(a,b)=>a==0||b==0||a==8?'#5c3a22':a==6&&b==12?'#ffd23f':'#8a5a34');
  // mastro, pau de carga e cabos
  K.line(92,2,92,64,'#8a5a34',2);K.line(93,2,93,64,'#c08a54');K.line(92,20,126,8,'#a8733f',2);K.line(92,4,126,8,'#5a4a40');K.line(92,4,160,50,'#7a6a5c');K.line(92,4,55,11,'#7a6a5c');K.line(124,9,120,34,'#5a4a40');
  rect(K,54,2,1,9,'#c3ced2');rect(K,64,5,1,6,'#c3ced2');K.ell(48,8,5,1.5,'#dfe6e8');
  // rede e boias
  for(let a=0;a<30;a++){const h=6+Math.sin(a*.42)*3+3;for(let b=0;b<h;b++)K.set(98+a,65-b,(a+b)%3?'#2f8a6a':'#7fd0a8')}for(let q=0;q<5;q++)K.ell(100+q*6,56+q%2*2,2,2,q%2?'#ff9a3c':'#ffd23f');
  hull(F,{x0:6,x1:168,wl,sheer:sh,keel:t=>98-Math.pow(Math.max(0,t-.72)/.28,2)*44-Math.pow(Math.max(0,.1-t)/.1,2)*10,col:'#2c74a8',low:'#8a3428',rail:'#f4ead0',stripes:[[0,3,'#f4ead0'],[3,5,'#d8443c']],plank:4,shine:6,rub:11});
  for(const x of[40,66,96])for(const[r,c]of[[4,'#20282e'],[1.7,'#2c74a8']])F.ell(x,77,r,r,c);
  F.line(152,60,158,64,'#d8cfb0');for(let q=0;q<16;q++)F.set(142+q,64+(q%4==0?1:0),'#f4ead0');for(let q=0;q<5;q++)F.set(30,80+q,'#7a5138');lamp=[92,2];
 }else if(i==4){wl=112;ax=224;deck=-40;
  const sh=t=>78-Math.pow(Math.max(0,t-.6)/.4,1.7)*16;
  const S=(x,y,w,h)=>wall(K,x,y,w,h,'#eef1ee');
  S(40,52,96,28);S(50,32,76,20);S(62,14,54,18);
  for(let q=0;q<10;q++)K.ell(48+q*9,65,2.2,2.2,'#26343e'),K.set(47+q*9,64,'#a8d4e2');for(let q=0;q<7;q++)win(K,54+q*10,37,7,7);for(let q=0;q<6;q++)win(K,65+q*8,18,8,7);
  for(const[y,a,b]of[[50,36,142],[30,46,132],[12,58,120]]){rect(K,a,y,b-a,2,(q,w)=>w?'#93a2a8':'#ffffff');for(let x=a;x<b;x+=6)K.line(x,y-6,x,y,'#b9c6cc');K.line(a,y-6,b,y-6,'#dfe8ea')}
  rect(K,68,-2,14,14,(a,b)=>b<3?'#26343e':a>10?'#b0381f':'#e85a34');K.line(98,-20,98,12,'#c3ced2',2);K.line(92,2,105,2,'#c3ced2');rect(K,90,-1,16,2,'#eef1ee');K.line(98,2,112,12,'#93a2a8');
  // guindaste de popa e proa
  K.line(14,40,14,80,'#ffb52a',3);K.line(28,40,28,80,'#d88f1a',3);K.line(12,40,30,40,'#ffb52a',3);K.line(21,42,21,60,'#5a666c');rect(K,17,60,9,7,'#ffd23f');
  K.line(156,44,156,80,'#ffb52a',3);K.line(156,46,196,30,'#ffb52a',2);K.line(156,52,180,37,'#d88f1a');K.line(194,31,194,54,'#5a666c');
  rect(K,146,70,12,10,(a,b)=>a%4==0?'#1f6a5a':'#2f9a80');rect(K,164,71,14,9,(a,b)=>a%4==0?'#8a2f28':'#c84a3c');
  for(let x=182;x<244;x+=7){const y=sh((x-8)/238);K.line(x,y-8,x,y,'#b9c6cc')}K.line(182,69,243,56,'#eef4f5');
  hull(F,{x0:8,x1:246,wl,sheer:sh,keel:t=>128-Math.pow(Math.max(0,t-.8)/.2,1.5)*62-Math.pow(Math.max(0,.06-t)/.06,2)*14,col:'#1d3f66',low:'#9a3a2c',rail:'#eef1ee',stripes:[[0,2,'#eef1ee'],[5,7,'#ff7a4a']],shine:10});
  for(let y=98;y<111;y+=4)F.line(226,y,228,y,'#eef1ee');F.ell(228,84,2,2,'#0f2236');F.line(228,86,228,94,'#93a2a8');F.line(225,92,231,92,'#93a2a8');F.line(225,92,226,94,'#93a2a8');
  for(let q=0;q<9;q++)F.ell(60+q*15,98,1.6,1.6,'#0f2236');for(const x of[88,133,190])for(let q=0;q<7;q++)F.set(x+(q>4?1:0),101+q,'#7a4a38');for(let x=20;x<240;x+=34)for(let y=88;y<112;y+=2)F.set(x,y,'#18365a');lamp=[98,-1];
 }else if(i==5){wl=29;ax=32;deck=-2;seat=1;
  // canoa caiçara: 8 m, baixa, com a proa mais alta que a popa. X(z)=7+(z+4)*11,76, as mesmas medidas do casco em 3D (oceano.js)
  const sh=t=>24.6-Math.pow(Math.max(0,t-.625)/.375,2)*3.9-Math.pow(Math.max(0,.375-t)/.375,2)*2;
  for(let x=9;x<97;x++){const t=(x-7)/94,a=sh(t);for(let y=a-1;y<a+4;y++)K.set(x,y,y<a?'#5d7763':'#7f9c84')}
  for(const x of[28,53,80])rect(K,x,23,5,2,(a,b)=>b?'#94693c':'#c2935c');
  hull(F,{x0:7,x1:101,wl,sheer:sh,keel:t=>32.5-Math.pow(Math.max(0,t-.9)/.1,2)*9-Math.pow(Math.max(0,.03-t)/.03,2)*2,col:'#e9dfc8',low:'#9a957f',rail:'#c2935c',stripes:[[0,2.2,'#c2402f']],shine:9});
  for(const x of[54,81])rect(F,x,24,3,1,'#c2935c');
  // remo de pá em folha, atravessado na borda, e o lampião no banco da proa
  F.line(40,24,57,21,'#d3a869');F.line(40,25,57,22,'#a87c48');for(let q=0;q<7;q++){const h=[1,1.6,2,2,1.6,1,.5][q];for(let y=-h;y<=h;y++)F.set(57+q,20.6-q*.18+y,y>0?'#b98a4e':'#d3a869')}
  K.line(82,24,82,15,'#4c565c');rect(K,81,14,3,5,'#4a5258');K.set(82,15,'#ffe08a');K.set(82,16,'#ffe08a');lamp=[82,15];
 }else if(i==6){wl=116;ax=162;deck=-9;
  // lancha oceânica: proa à esquerda, porque se pesca por cima da popa. X e Y são as mesmas medidas da malha em 3D (oceano.js), 11,76 pontos por metro
  const X=z=>176-(z+6.6)*11.76,Y=y=>116-y*11.76,z_=t=>7.9-t*14.5,bo=z=>{const u=clamp((z+3.5)/1.8,0,1),s=1.35+.34*u*u*(3-2*u);return s+(2.4-s)*Math.pow(Math.max(0,(z-1)/6.9),2)},sh=t=>Y(bo(z_(t))),B='#f4f6f3',T='#dfe8ea',V='#20323c',lin=(a,b,c,w)=>K.line(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),c||T,w);
  // entre duas linhas, de cima para baixo: [z, y de cima, y de baixo]
  const faixa=(L,c)=>{for(let j=1;j<L.length;j++){const[p,q]=[L[j-1],L[j]],a=Math.round(X(p[0])),b=Math.round(X(q[0]));for(let x=a;x<=b;x++){const u=b>a?(x-a)/(b-a):0,y0=Y(p[1]+(q[1]-p[1])*u),y1=Y(p[2]+(q[2]-p[2])*u);for(let y=Math.round(y0);y<=Math.round(y1);y++)K.set(x,y,typeof c=='function'?c(x,y,y-y0):c)}}};
  // dentro da popa, banco e bancada, escada e cadeira
  rect(K,136,100,38,9,(a,b)=>b>6?'#a5744a':'#d3dbd9');wall(K,135,96,6,13,'#eef1ee');rect(K,135,94,2,7,'#41708c');for(const z of[-3.83,-3.66])lin([z,.75],[z+.44,3.95]);for(let y=1.2;y<3.2;y+=.34)K.set(X(-3.75+.44*(y-.75)/3.2),Y(y),'#c3ced2');
  rect(K,149,101,2,8,'#c3ced2');rect(K,146,99,8,2,'#bd8d5c');rect(K,145,92,2,8,'#a5744a');rect(K,146,96,7,1,'#bd8d5c');
  // casa com o vidro escuro em volta, ponte com o resguardo, o painel e o teto
  faixa([[3.75,1.7,1.5],[3.2,2.06,1.5],[1.68,3.02,1.5],[-3.1,3.02,1.5]],(x,y,r)=>r<1?'#ffffff':B);faixa([[3.1,2.08,2.06],[2.02,2.74,2.06],[-2.1,2.74,2.06],[-2.75,2.74,2.7]],(x,y)=>(x+y)%23<2&&x<84?'#5f8796':(x*3+y*7)%61==0?'#3f5f6c':V);
  faixa([[1.98,3.12,3],[-3.35,3.12,3]],'#ffffff');faixa([[1.95,3.16,3.12],[1.6,3.78,3.12],[.4,3.74,3.12],[-2.3,3.42,3.12]],(x,y,r)=>r<1?'#ffffff':y>77?'#d5dedb':B);faixa([[-1.3,4.2,3.12],[-1.46,4.28,3.12],[-1.84,3.9,3.12]],'#dfe6e4');lin([-1.45,4.26],[-1.84,3.9],V);rect(K,X(-2.3),Y(3.85),1,8,'#c3ced2');rect(K,X(-2.3)-1,Y(3.85),6,1,T);rect(K,X(-2.86)-1,Y(4.34),2,6,T);
  for(const[a,b]of[[[-2.15,3.45],[-2.6,5.2]],[[.4,3.74],[.1,5.2]]])lin(a,b);faixa([[.95,5.32,5.2],[-2.95,5.32,5.2]],(x,y,r)=>r<1?'#ffffff':'#c3ced2');
  // torre
  for(const f of[[[-2.7,5.3],[-1.9,7.3],[-1.75,9.35]],[[.35,5.3],[-.46,7.3],[-.55,9.35]]]){lin(f[0],f[1]);lin(f[1],f[2])}lin([-2.3,6.3],[-.05,6.3]);lin([-1.82,8.28],[-.5,8.28]);rect(K,103,30,20,1,B);rect(K,105,Y(8.2),3,3,B);rect(K,103,5,18,1,B);rect(K,109,2,8,3,(a,b)=>b?B:'#ffffff');K.line(119,5,122,-14,T);
  // a vara lateral do corrico, recolhida
  lin([-1.2,3.5],[-4.6,9.9],'#e8edf0');
  // guarda-corpo e bico da proa
  {const R=z=>[z,bo(z)+.5],L=[2.5,4,5.4,6.6,7.5];lin([1.5,bo(1.5)],R(2.5));L.forEach((z,j)=>{if(j)lin(R(L[j-1]),R(z));lin([z,bo(z)],R(z),'#b9c6cc')});rect(K,1,87,13,1,'#ffffff')}
  for(const z of[-6,-5,-4.05])K.line(X(z),99,X(z)+1,97,'#c3ced2');
  hull(F,{x0:5,x1:176,wl,sheer:sh,esq:1,keel:t=>{const z=z_(t);return z>6.6?Y(bo(z)*Math.pow((z-6.6)/1.3,.69)):116+10*(1-Math.pow(Math.max(0,(z-2.6)/4),2))-(z<-5.6?(-5.6-z)*2:0)},col:'#1c4468',low:'#7a342c',rail:B,stripes:[[0,1.5,B]],shine:5});
  for(let x=5;x<177;x++)for(const y of[113,114])if(F.p[y*F.w+x]&&(x>20||y<114))F.set(x,y,B);for(let j=0;j<3;j++)F.line(116,101+j*1.5,127-j,101+j*1.5,'#0f2a42');
  rect(K,X(-2.7)-1,55,4,2,'#4a5258');K.set(130,57,'#ffe08a');K.set(131,57,'#ffe08a');lamp=[130,57];jan=[82,92,102,112].map(x=>[x,86,7,4]);
 }
 for(const B of[F,K]){for(let y=wl+1;y<B.h;y++)for(let x=0;x<B.w;x++){const q=y*B.w+x;if(B.p[q])B.p[q]=mix(B.p[q],water,.42+Math.min(.3,(y-wl)*.02))}}
 F.outline(INK);K.outline('#26343e');
 for(let y=wl+1;y<F.h;y++)for(let x=0;x<F.w;x++){const q=y*F.w+x;if(F.p[q]==INK)F.p[q]=mix(INK,water,.5)}
 return boatC[key]={back:K.canvas(),front:F.canvas(),wl,ax,deck,lamp,seat,jan,w:S2[0],h:S2[1]};
}
