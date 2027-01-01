// Toda a arte do jogo é desenhada pixel a pixel por código.
const INK='#142c36';
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

// Buffer de pixels com contorno automático
class Buf{
 constructor(w,h){this.w=w|0;this.h=h|0;this.p=new Array(this.w*this.h).fill(null)}
 set(x,y,c){x=Math.round(x);y=Math.round(y);if(c&&x>=0&&y>=0&&x<this.w&&y<this.h)this.p[y*this.w+x]=c}
 get(x,y){x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<this.w&&y<this.h?this.p[y*this.w+x]:null}
 ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/(rx+.01))**2+((y-cy)/(ry+.01))**2<=1.02)this.set(x,y,typeof c=='function'?c(x,y):c)}
 line(x0,y0,x1,y1,c,t=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<t;a++)for(let b=0;b<t;b++)this.set(x+a-(t-1)/2,y+b-(t-1)/2,c)}}
 outline(c){const o=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!this.p[y*this.w+x]&&(this.get(x-1,y)||this.get(x+1,y)||this.get(x,y-1)||this.get(x,y+1)))o.push(y*this.w+x);o.forEach(i=>this.p[i]=c);return this}
 canvas(){const c=mk(this.w,this.h),g=c.getContext('2d');for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const v=this.p[y*this.w+x];if(v){g.fillStyle=v;g.fillRect(x,y,1,1)}}return c}
}

function fishBuf(a,L,wag){
 const [cb,cs,ce,cf,ca]=a.c,hh=L*a.h*.5*1.02,ex=' '+(a.ex||'')+' ',has=s=>ex.includes(' '+s+' ');
 const pad=Math.ceil(L*.34)+4,topPad=Math.ceil(Math.max(6,L*(a.dor&&a.dor[3]=='sail'||a.dor&&a.dor[3]=='rays'?.34:.24)));
 const longT=a.tail=='long',tl=L*(longT?.36:.23)*wag,bl=L*.78,W=bl+L*.36+pad+3,H=hh*2+topPad*2,B=new Buf(W,H),cy=H/2,xr=L*.36,xn=xr+bl;
 const k=a.k||.66,e=a.e||.75,bt=a.bt||1,tp=a.tp||1;
 const prof=u=>Math.max(u>.6?.2*(1-.15*(u-.6)):0,Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(clamp(u,.001,.999),k))),e));
 const topY=u=>cy-hh*prof(u)*tp*(has('hump')&&u<.3?1.12:1),botY=u=>cy+hh*prof(u)*bt;
 // cauda
 const T=a.tail||'fork',tc=a.tc||cf,th=hh*({fork:.95,fan:.72,round:.62,lun:1.25,shark:1.5,long:1.05}[T]||.9),pd=hh*.2;
 const thx=Math.max(th,L*.1);
 for(let i=0;i<=tl;i++){const t=i/tl,o=pd+(thx-pd)*(T=='lun'||T=='shark'?t*t:T=='round'?Math.sin(t*1.9):Math.pow(t,.8)),inn=T=='fork'||T=='long'?thx*.75*Math.max(0,t-.45)/.55:T=='lun'||T=='shark'?thx*.72*Math.max(0,t-.4)/.6:0;
  for(let y=-o;y<=o;y++){if(Math.abs(y)<inn)continue;if(T=='shark'&&y>o*.62)continue;const c=(Math.round(Math.abs(y))%3==0&&L>16)?mix(tc,INK,.2):t>.82?mix(tc,'#ffffff',.22):tc;B.set(xr+1-i,cy+y,c)}}
 // nadadeiras dorsal e anal
 const fin=(u0,u1,hr,ty,sgn)=>{const n=Math.max(2,Math.round((u1-u0)*bl));for(let i=0;i<=n;i++){const t=i/n,u=u0+(u1-u0)*t,x=xn-u*bl,b=sgn<0?topY(u):botY(u);let f=hh*hr;
  if(ty=='tri')f*=t<.35?t/.35:1-(t-.35)*.9;else if(ty=='spk')f*=(.55+.45*Math.sin(Math.PI*Math.min(1,t*1.1)))*(i%2?1:.72);else if(ty=='low')f*=Math.min(1,t*5,(1-t)*5+.5);else if(ty=='sail')f*=Math.pow(Math.sin(Math.PI*Math.min(1,t*.8+.16)),.6)*(i%3?1:.9);else if(ty=='rays'){if(i%2)continue;f*=.6+.4*Math.sin(Math.PI*t)}else if(ty=='two')f*=t<.45?(t/.1<1?t/.1:1-t*1.4):t<.55?.1:1-(t-.55)*1.4;
  f=Math.max(1,f);for(let y=0;y<=f;y++)B.set(x-(ty=='tri'||ty=='sail'?y*.45:ty=='rays'?y*.3:0),b+sgn*y,ty=='rays'&&(y>>1)%2?ce:y>f-1.5?mix(cf,INK,.25):cf)}};
 if(a.dor)fin(a.dor[0],a.dor[1],a.dor[2]*Math.max(1,.42/a.h*.8),a.dor[3],-1);
 if(T=='shark')fin(.78,.86,.4,'tri',-1);
 fin(.62,.8,.38,'tri',1);if(L>15&&!has('lion'))fin(.36,.46,.4,'tri',1);
 if(has('lobes')){B.ell(xn-bl*.45,botY(.45)+hh*.35,L*.035,hh*.42,cf);B.ell(xn-bl*.68,botY(.68)+hh*.3,L*.035,hh*.4,cf);B.ell(xn-bl*.72,topY(.72)-hh*.25,L*.035,hh*.36,cf)}
 if(has('finlets'))for(let u=.62;u<.97;u+=.07){B.set(xn-u*bl,topY(u)-1,'#f2c22c');B.set(xn-u*bl,botY(u)+1,'#f2c22c')}
 if(has('spines'))for(let q=.12;q<.86;q+=.1){B.set(xn-q*bl,topY(q)-2,cb);B.set(xn-q*bl,topY(q)-1,cb);B.set(xn-q*bl,botY(q)+1,cs);B.set(xn-q*bl,botY(q)+2,cs)}
 // corpo
 for(let i=0;i<=bl;i++){const u=i/bl,x=xn-i,t=topY(u),b=botY(u);for(let y=Math.round(t);y<=Math.round(b);y++){
  const v=(y-cy)/(hh*prof(u)*(y<cy?tp:bt)+.01),X=Math.round(x),d=((X+y)&1)*.14;
  let c=v<-.42+d?cb:v>.42-d?ce:cs;
  if(L>18&&v>-.42&&v<-.24&&((X+y)&1)&&u>.2)c=mix(cs,'#ffffff',.45);
  const n=(X*7+y*13)%17,q=u*10;
  switch(a.pat){
   case'line':if(Math.abs(v)<.12&&u>.25)c=ca;break;
   case'lines':if(v>-.5&&v<.4&&u>.28&&(y&1)&&L>16)c=mix(c,cb,.4);break;
   case'stripe':if(Math.abs(v+.05)<.2&&u>.24)c=ca;else if(v<.1&&n==3)c=INK;break;
   case'bars':if(u>.28&&Math.floor(u*13)%2==0&&v<.5)c=mix(c,ca,.45);break;
   case'bars2':if(Math.floor(u*17)%2==0)c=ca;else if(v<0)c=cs;break;
   case'tiger':if(v<-.05&&Math.floor(u*22+v*2)%2==0&&u>.22)c=ca;break;
   case'three':if(v<.35&&[.36,.54,.7].some(m=>Math.abs(u-m)<.035))c=ca;if(v>.3&&u<.5)c=mix(ce,'#e8663c',.45);break;
   case'spots':if(v<.45&&((X*5+y*3)%11==0||(X*5+y*3)%11==1&&y%2))c=ca;break;
   case'bigspots':if(v<.4&&u>.2&&(X%6<2)&&((y+Math.floor(X/6)*2)%5<2))c=ca;break;
   case'bigspotsl':if((X%7<2)&&((y+Math.floor(X/7)*3)%6<2)&&u>.2)c=ca;break;
   case'scale':if((X+y*2)%5==0&&v<.5&&u>.25)c=mix(c,ca,.6);break;
   case'koi':{const s=Math.sin(u*9+1)+Math.sin(v*2+u*4);c=v>.6?ce:s>.35?cb:cs;if(u>.55&&u<.62&&v<0)c='#2a2430';break}
   case'red':if(v>.0&&u<.62)c=(v>.12||((X+y)&1))?ce:cs;else if(v>.42)c=cs;break;
   case'dark':c=v<-.05+d?cb:v<.12+d?cs:ce;break;
   case'wavy':if(Math.floor((v*3+Math.sin(u*16)*.7)*1.6)%2==0&&u>.18&&L>14)c=mix(c,ca,.55);break;
   case'redscale':if(u>.5&&((X+y*2)%4==0||(u>.72&&(X+y)%2==0)))c=ca;else if((X+y*2)%5==0)c=mix(c,cb,.5);break;
   case'clown':{const w=.055;if([.25,.55,.86].some(m=>Math.abs(u-m+v*v*.03)<w))c='#ffffff';else if([.25,.55,.86].some(m=>Math.abs(u-m+v*v*.03)<w+.035))c='#22202a';break}
   case'tang':if(u>.25&&u<.9&&Math.abs(v+.42-Math.sin((u-.25)*4.6)*.3)<.24)c=ca;else c=v<.4?cs:ce;break;
   case'butter':if(Math.abs(u-.16)<.05)c=ca;else if(u>.84)c=ca;else if((X-y)%4==0&&u>.28)c=mix(c,ca,.4);break;
   case'parrot':if((X+y*2)%4==0&&u>.24)c=mix(c,ca,.5);if(u<.22&&v>0)c=ca;break;
   case'dots':if(v<.3&&v>-.3&&n==5||n==11&&v<0)c=ca;break;
   case'glow':if(v>.35&&v<.75&&X%3==0&&u>.15)c=ca;break;}
  if(has('ocel')&&L>20){const r=Math.hypot((u-.93)*bl,(y-cy));if(r<1.6)c='#1c1c22';else if(r<2.8)c='#fff0a0'}
  if(u>.265&&u<.265+1.3/bl&&v>-.3&&v<.38&&L>16&&a.pat!='clown')c=mix(c,INK,.32);
  B.set(x,y,c)}}
 if(has('hump'))B.ell(xn-bl*.15,cy-hh*.6,L*.1,hh*.4,(x,y)=>(x+y)%4==0?cb:cs);
 if(has('hammer')){for(let y=-hh*1.15;y<=hh*1.15;y++)for(let i=0;i<L*.075;i++)B.set(xn-L*.02-i,cy+y,y<0?cb:cs)}
 // peitoral
 if(has('lion'))for(let j=0;j<5;j++)B.line(xn-bl*.36,cy+hh*.2,xn-bl*(.45+j*.07),cy+hh*(1.75-j*.2),j%2?ca:cf);
 else{const pl=Math.max(2,L*.13);for(let i=0;i<pl;i++)for(let j=0;j<=i*.55;j++)B.set(xn-bl*.36-i*.8,cy+hh*.22+j+i*.25,j>i*.55-1&&L>18?mix(cf,INK,.25):cf)}
 // olho e boca
 const ey=has('hammer')?cy-hh*1.05:Math.round(cy-hh*(a.h>.6?.16:.24)*(has('hump')?.3:1)),exx=Math.round(xn-bl*(has('hammer')?.04:a.h>.55?.17:.13)),big=has('bigeye');
 if(L>=30&&!has('hammer')||big&&L>18){B.ell(exx,ey,big?2.3:1.5,big?2.3:1.5,'#ffffff');B.set(exx,ey,'#101820');B.set(exx+1,ey,'#101820');if(L>50||big){B.set(exx,ey+1,'#101820');B.set(exx+1,ey+1,'#101820')}}
 else if(L>=15){B.set(exx,ey,'#101820');B.set(exx-1,ey,'#ffffff');B.set(exx-1,ey-1,'#ffffff');B.set(exx,ey-1,'#ffffff')}
 else{B.set(exx,ey,'#101820');B.set(exx-1,ey,'#ffffff')}
 const my=cy+hh*.22;if(L>18){const ml=has('teeth')?.13:.07;for(let i=0;i<bl*ml;i++)B.set(xn-1-i,my,mix(cb,INK,.6));
  if(has('teeth'))for(let i=0;i<bl*ml;i+=2){B.set(xn-1-i,my+1,'#ffffff');if(i%4==0)B.set(xn-1-i,my-1,'#ffffff');if(has('lure')&&L>30)B.set(xn-1-i,my+2,'#ffffff')}}
 if(has('whisk')){B.line(xn-1,cy+hh*.35,xn+L*.09,cy+hh*.9,cb);B.line(xn-L*.05,cy+hh*.5,xn-L*.02,cy+hh*1.3,cb)}
 B.outline(L<16?mix(cb,INK,.65):INK);
 let gl=null;
 if(has('bill'))B.line(xn,cy,xn+L*.24,cy-L*.02,cb),B.line(xn,cy+1,xn+L*.1,cy+1,cs);
 if(has('lure')){const x0=xn-bl*.2,y0=topY(.2),x1=xn+L*.12,y1=y0-L*.1;B.line(x0,y0,x0+L*.1,y1-1,cs);B.line(x0+L*.1,y1-1,x1,y1+1,cs);B.ell(x1,y1+3,1.6,1.6,'#d8fff0');B.set(x1,y1+3,'#ffffff');gl=[x1,y1+3]}
 return{B,gl:gl||(a.pat=='glow'?[xn-bl*.5,cy+hh*.5]:null),nx:xn,ny:my};
}
function specialBuf(a,L,ph){
 const c=a.c,s=Math.sin(ph*Math.PI/2),s2=Math.cos(ph*Math.PI/2);let B,gl=null,nx,ny;
 if(a.t=='eel'){
  const th=L*a.th,H=th*2+L*.16+14,cy=H/2;B=new Buf(L+16,H);nx=L+6;ny=cy;const n=L*2,yy=u=>cy+Math.sin(u*(a.crest?9:7.5)-ph*Math.PI/2)*L*.045*(.25+u);
  if(!a.gulp)for(let i=0;i<=n;i++){const u=i/n,x=nx-u*L,y=yy(u),w=th*.5*(u<.06?.6+u*7:1-Math.pow(u,2.2)*.85);B.set(x,y-w-1,a.crest?c[3]:c[3]);if(!a.crest||u<.1)B.set(x,y-w-2,c[3])}
  for(let i=0;i<=n;i++){const u=i/n,x=nx-u*L,y=yy(u),w=Math.max(.5,th*.5*(u<.06?.6+u*7:1-Math.pow(u,2.2)*.85)*(a.gulp?.75:1));for(let q=-w;q<=w;q++){const v=q/w;let k=v<-.3?c[0]:v>.45?c[2]:c[1];if(a.pat==1&&((Math.round(x)*3+Math.round(y)*5)%7<2)&&v<.5)k=c[3];if(a.pat==2&&v>.4&&Math.round(x)%4==0)k=a.glow;B.set(x,y+q,k)}}
  if(a.crest)for(let j=0;j<4;j++)B.line(nx-3-j*2,yy(.03)-th*.4,nx-5-j*3,yy(.03)-th*.4-L*.08-j%2*2,c[3]);
  if(a.gulp){B.ell(nx-L*.09,cy+L*.05,L*.12,L*.085,(x,y)=>y>cy+L*.09?c[2]:c[1]);B.ell(nx-L*.05,cy+L*.05,L*.07,L*.045,'#1a1026');B.line(nx-L*.2,cy-1,nx+2,cy-L*.03,c[0],2);gl=[nx-L,yy(1)]}
  B.outline(INK);if(a.gulp){B.set(nx-L,yy(1),a.glow);B.set(nx-L+1,yy(1),a.glow)}
  const ex=Math.round(nx-L*.045),ey=Math.round(yy(.04)-th*.18-(a.gulp?2:0));B.set(ex,ey,'#101820');B.set(ex-1,ey,'#fff');B.set(ex-1,ey-1,'#fff');B.set(ex,ey-1,'#fff');
  if((a.ex||'').includes('teeth')){for(let i=0;i<L*.09;i++)B.set(nx-i,ny+th*.18,INK);for(let i=0;i<L*.09;i+=2)B.set(nx-i,ny+th*.18+1,'#fff')}
  if(a.pat==2){B.line(nx-3,ny+th*.5,nx+2,ny+th*.5+5,c[2]);B.set(nx+2,ny+th*.5+6,a.glow);B.set(nx+1,ny+th*.5+6,a.glow);gl=[nx-L*.4,cy]}
  if((a.ex||'').includes('zap')||a.crest)gl=[nx-L*.4,cy];
 }else if(a.t=='crab'){
  B=new Buf(L+10,L*.8+8);const cx=B.w/2,cy=B.h*.52;nx=cx+L*.3;ny=cy-2;
  for(const d of[-1,1]){for(let j=0;j<3;j++){const lx=cx+d*(L*.24+j*1.5),up=(j%2?s:-s);B.line(lx,cy+1,lx+d*(L*.14),cy-1+j+up*.6,c[0]);B.line(lx+d*L*.14,cy-1+j+up*.6,lx+d*(L*.17),cy+L*.2+j*.5,c[3])}
   B.line(cx+d*L*.24,cy-1,cx+d*L*.4,cy-L*.16,c[0],2);B.ell(cx+d*L*.38,cy-L*.27+s*.5,L*.09,L*.09,c[3]);B.set(cx+d*L*.38,cy-L*.36+s*.5,null);B.line(cx+d*L*.34,cy-L*.37,cx+d*L*.38,cy-L*.28,c[0])}
  B.ell(cx,cy,L*.33,L*.18,(x,y)=>y<cy-L*.05?c[0]:y>cy+L*.09?c[2]:(x+y)%5==0?c[0]:c[1]);B.line(cx-L*.42,cy,cx-L*.3,cy,c[0]);B.line(cx+L*.42,cy,cx+L*.3,cy,c[0]);
  B.outline(INK);for(const d of[-1,1]){B.set(cx+d*2,cy-L*.2,'#fff');B.set(cx+d*2,cy-L*.2+1,'#101820')}
 }else if(a.t=='octo'){
  B=new Buf(L*1.25+6,L*1.15+8);const cx=B.w*.5,cy=L*.36+3;nx=cx+L*.2;ny=cy+L*.12;
  for(let j=0;j<8;j++){const o=(j-3.5)/3.5,len=L*(.5+.08*(j%2));let x=cx+o*L*.18,y=cy+L*.18;for(let q=0;q<len;q++){const t=q/len;x+=o*.55+Math.sin(t*5+ph*Math.PI/2+j)*.55;y+=t>.75?-.15:.72;const w=t<.4?2:1;for(let b=0;b<=w;b++)B.set(x+b,y,j%2?c[0]:c[1]);if(q%3==0)B.set(x+w,y,c[2])}}
  if(a.ears)for(const d of[-1,1])B.ell(cx+d*L*.3,cy-L*.1+s*L*.05,L*.13,L*.08,c[0]);
  B.ell(cx,cy,L*.24,L*.32,(x,y)=>x<cx-L*.1?c[0]:x>cx+L*.08&&y<cy-L*.05?c[2]:(x*3+y*5)%13==0?c[3]:c[1]);
  B.outline(INK);for(const d of[-1,1]){const x=cx+d*L*.1+L*.04,y=cy+L*.13;B.ell(x,y,1.5,1.5,'#fff');B.set(x,y,'#101820');B.set(x+1,y,'#101820')}
 }else if(a.t=='squid'){
  B=new Buf(L*1.2+8,L*.5+8);const cy=B.h/2;nx=L*1.1;ny=cy;const b0=L*.62;
  for(let j=0;j<7;j++){let y=cy+(j-3)*L*.022;const ln=L*(j==1||j==5?.56:.38);for(let q=0;q<ln;q++){const t=q/ln;y+=(j-3)*.05+Math.sin(t*6+ph*Math.PI/2+j)*.22;B.set(b0+q,y,j%2?c[0]:c[1]);if(L>40)B.set(b0+q,y+1,q%3?c[1]:c[2])}if(j==1||j==5)B.ell(b0+ln,y,L*.03,L*.025,c[2])}
  for(let i=0;i<L*.2;i++){const w=Math.sin(i/(L*.2)*Math.PI)*L*.17*(1+s*.12)+1;for(let y=-w;y<=w;y++)B.set(4+i,cy+y,c[0])}
  for(let i=0;i<b0;i++){const t=i/b0,w=L*.1*Math.pow(Math.sin(Math.min(1,t*.8+.03)*Math.PI*.62),.7);for(let y=-w;y<=w;y++){const v=y/w;B.set(4+i,cy+y,v<-.45?c[0]:v>.5?c[2]:(i*5+Math.round(y)*7)%19==0?c[3]:c[1])}}
  B.outline(INK);const r=L>50?3.4:1.6,x=b0-L*.04;B.ell(x,cy-1,r,r,a.glow||'#fff');B.ell(x,cy-1,r*.5,r*.5,'#101820');B.set(x+1,cy-2,'#fff');if(a.glow)gl=[x,cy];
 }else if(a.t=='jelly'){
  B=new Buf(L*.9+6,L*1.35+6);const cx=B.w/2,cy=L*.34+2,w=L*(.36+.05*s),h=L*(.32-.04*s);nx=cx;ny=cy;gl=[cx,cy];
  for(let j=0;j<6;j++){let x=cx+(j-2.5)*w*.32;for(let q=0;q<L*(.6+.12*(j%3));q++){x+=Math.sin(q*.35+ph*Math.PI/2+j)*.4;B.set(x,cy+q,j%2?c[3]:c[1]);if(j%2==0&&q<L*.4)B.set(x+1,cy+q,c[2])}}
  B.ell(cx,cy,w,h,(x,y)=>y>cy+h*.35?null:x<cx-w*.45?c[0]:y<cy-h*.35&&x>cx?c[2]:(x+y)%6==0?c[0]:c[1]);for(let x=-w;x<=w;x++)B.set(cx+x,cy+h*.3+(Math.round(x)%3?0:1),c[3]);B.outline(mix(c[3],INK,.5));
 }else if(a.t=='ray'){
  B=new Buf(L*1.25+6,L*.75+8);const cy=B.h*.52,cx=L*.72;nx=cx+L*.36;ny=cy;const f=s*L*.12;
  for(let i=0;i<L*.6;i++)B.set(cx-L*.22-i,cy+Math.sin(i*.12+ph)*1.5,c[0]);
  for(let i=0;i<=L*.5;i++){const t=i/(L*.5),x=cx+L*.28-i,wt=Math.sin(Math.min(1,t*1.05)*Math.PI)*L*.3;for(let y=-wt;y<=wt*.55;y++){const o=Math.abs(y)/L;const X=Math.round(x-o*L*.35),Y=Math.round(cy+y+(y<0?-f:f*.5)*o*2.4);let k=y>wt*.3?c[2]:y<-wt*.8?c[3]:c[1];if((X%6<2)&&((Y+((X/6)|0)*2)%6<2)&&y<wt*.2)k=c[2];B.set(X,Y,k);B.set(X-1,Y,k)}}
  B.ell(cx+L*.27,cy,L*.1,L*.055,(x,y)=>y>cy?c[2]:c[0]);B.outline(INK);B.set(cx+L*.3,cy-1,'#fff');B.set(cx+L*.3+1,cy-1,'#101820');
 }else if(a.t=='horse'){
  B=new Buf(L*.8+6,L*1.35+6);const cx=B.w*.45;nx=B.w-3;ny=L*.24;
  const pts=[];for(let i=0;i<=40;i++){const t=i/40;pts.push([cx+Math.sin(t*3.6)*L*.13+(t>.7?-(t-.7)*L*.1:0),L*.3+t*L*.82,L*(t<.45?.08+t*.18:.17-(t-.45)*.24)])}
  B.ell(cx-L*.13,L*.6+s,L*.09,L*.1,c[3]);
  for(const[x,y,w]of pts)for(let q=-w;q<=w;q++)B.set(x+q,y,q>w*.3?c[2]:q<-w*.4?c[0]:Math.round(y)%3?c[1]:c[0]);
  let x=cx-L*.12,y=L*1.12;for(let i=0;i<12;i++){B.set(x,y,c[0]);B.set(x+1,y,c[1]);x+=Math.cos(i*.55)*1.1;y+=Math.sin(i*.55)*1.1}
  B.ell(cx+1,L*.24,L*.12,L*.11,c[1]);B.line(cx+L*.1,L*.26,cx+L*.36,L*.3,c[1],2);for(let j=0;j<3;j++)B.set(cx-1+j*2,L*.11,c[0]);B.outline(INK);B.set(cx+3,L*.22,'#101820');B.set(cx+2,L*.22,'#fff');
 }else if(a.t=='flat'){
  B=new Buf(L+10,L*.6+8);const cy=B.h/2;nx=L+4;ny=cy;
  for(let i=0;i<L*.18*(1+s*.1);i++)for(let y=-i*.6-1;y<=i*.6+1;y++)B.set(L*.2+4-i,cy+y,c[3]);
  B.ell(L*.58+4,cy,L*.42,L*.25,c[3]);B.ell(L*.6+4,cy,L*.38,L*.19,(x,y)=>(x*3+y*5)%11<2?c[0]:(x*5+y*3)%17==0?c[2]:y<cy?c[1]:mix(c[1],c[0],.3));B.outline(INK);
  for(const q of[0,4]){B.set(L*.86+q,cy-L*.09-q*.2,'#fff');B.set(L*.86+q+1,cy-L*.09-q*.2,'#101820')}B.line(L*.92+3,cy+L*.03,L*.98+3,cy+L*.01,INK);
 }else if(a.t=='moon'){
  B=new Buf(L+12,L*1.35+6);const cx=B.w*.52,cy=B.h/2;nx=cx+L*.4;ny=cy;const o=s*L*.05;
  for(const d of[-1,1])for(let i=0;i<L*.34;i++){const w=L*.09*(1-i/(L*.4));for(let q=-w;q<=w;q++)B.set(cx-L*.2-i*.15+q+o*d*i/(L*.34),cy+d*(L*.28+i),q<0?c[3]:c[0])}
  B.ell(cx-L*.3,cy,L*.08,L*.26,(x,y)=>Math.round(y)%5<1?c[3]:c[0]);
  B.ell(cx,cy,L*.38,L*.36,(x,y)=>{const v=(y-cy)/(L*.36),d=((x+y)&1)*.15;return (x*7+y*13)%29==0?c[2]:v<-.4+d?c[0]:v>.45-d?c[2]:c[1]});B.outline(INK);
  B.ell(cx+L*.24,cy-L*.07,2,2,'#fff');B.set(cx+L*.24,cy-L*.07,'#101820');B.set(cx+L*.24+1,cy-L*.07,'#101820');for(let i=0;i<4;i++)B.set(cx+L*.33+i*.5,cy+L*.03,INK);for(let i=0;i<L*.12;i++)for(let j=0;j<i*.5;j++)B.set(cx+L*.08-i,cy+L*.04+j,c[3]);
 }
 return{B,gl,nx,ny};
}
const shinyC=a=>{const g=['#e8a020','#ffd23f','#fff3b0','#ff9a2c','#fff8d8'];return{...a,c:a.c.map((_,i)=>g[i]||g[1]),glow:'#ffe98a',tc:a.tc&&'#ff9a2c'}};
const SPR={};
// devolve 4 quadros {cv, nx, ny, gl}
function sprite(sp,L,shiny){
 L=Math.round(L);const key=sp.id+L+(shiny?'*':'');if(SPR[key])return SPR[key];
 const a=shiny?shinyC(sp.a):sp.a,out=[];
 for(let i=0;i<4;i++){const o=a.m?moldeBuf(a,L,i):a.t?specialBuf(a,L,i):fishBuf(a,L,[1,.8,.55,.8][i]);out.push({cv:o.B.canvas(),nx:o.nx,ny:o.ny,gl:o.gl,glow:a.glow||(a.pat=='glow'?a.c[4]:'#b8ffe8')})}
 return SPR[key]=out;
}
function silhouette(cv,c){const o=mk(cv.width,cv.height),g=o.getContext('2d');g.drawImage(cv,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,o.width,o.height);return o}

// Ícones
const PAL={k:INK,w:'#ffffff',r:'#ff5d4a',R:'#b8322a',y:'#ffd23f',o:'#f28c28',g:'#4fbf67',G:'#23733f',b:'#4a9fe8',B:'#1f4f96',n:'#a86a3c',N:'#5c3a22',p:'#f7a1b0',P:'#c45a7a',m:'#a46be0',c:'#8fe8ec',s:'#c8d3d6',S:'#7c8f98',e:'#f2c79a',E:'#cf9566',h:'#e8c25a',H:'#b88a30',d:'#2f5f9c',D:'#234878'};
const ICO={
moeda:'..kkkkkk..|.kyyyyyyk.|kyywwyyyok|kywyyyyyok|kywyyyyyok|kyyyyyyyok|kyyyyyyyok|kyyyyyyook|.kyyooook.|..kkkkkk..',
mapa:'kk......kk|kgkkkkkkgk|kggbggybgk|kgbbgyybgk|kgbbgyygrk|kyybbyyrwk|kyygbbgrgk|kygggbbggk|kkygkkgbkk|..kk..kk..',
loja:'kkkkkkkkkk|krrwwrrwwk|krrwwrrwwk|kRRssRRssk|.kkkkkkkk.|.keeeekbk.|.kenNekbk.|.kenNekbk.|.kenNekkk.|.kkkkkkkk.',
album:'.kkkkkkkk.|kBbbbbbbbk|kBbwwwwwbk|kBbwbbwwbk|kBbwwbbwbk|kBbwbbwwbk|kBbwwwwwbk|kBbbbbbbbk|kBwwwwwwwk|.kkkkkkkk.',
aquario:'kkkkkkkkkk|kccccccwck|kcccocccck|kcococwcck|kooookocck|kcocoocgck|kcccocgcgk|kccccccggk|khhhhhhhhk|kkkkkkkkkk',
missao:'.kkkkkkkk.|kwwwwwwwsk|kwkkwgwgsk|kwwwwwgwsk|kwkkkkwwsk|kwwwwwwwsk|kwkkkkwwsk|kwwwwwrrsk|kssssRrRsk|.kkkkkkkk.',
ajuste:'...kkkk...|.kkkSSkkk.|kSskSSksSk|kkssssssk.|kSSskkssSk|kSSskkssSk|.kssssssk.|kSskSSksSk|.kkkSSkkk.|...kkkk...',
minhoca:'..........|..kkk.....|.kppPk....|.kpkkPk...|..k..kpk..|.....kPk..|..kk.kpk..|.kPpkpPk..|..kPpPk...|...kkk....',
massa:'....kk....|...kyyk...|..kyohyk..|..kohyok..|.kkyyhykk.|kgkhyoykgk|kggkyykggk|.kggkkggk.|..kggggk..|...kkkk...',
camarao:'..kkkk....|.krrrrkk..|krRrrrprk.|krrkkkrRrk|.kk...krrk|.....kkRrk|..kkkrrrk.|.kprRrrk..|kpkkkkk...|.k........',
sardinha:'..........|..kkkkk..k|.kbbbbbkbk|kbkbbbbbbk|kwwsssssbk|kswwwwwsbk|.kswwwskbk|..kkkkk..k|..........|..........',
colher:'......kk..|.....kSk..|....krrk..|...kwsk...|..kwwsk...|.kwwssk...|.kwssSk...|.kssSk.k..|..kkk..k..|.....kk...',
lula:'...kkk....|..kpppk...|.kppppPk..|.kpppPPk..|.kpkpkPk..|.kppppPk..|..kpPpk...|.kpkPkpk..|.kPkpkPk..|..k.k.k...',
lume:'...c..c...|.c.kkk..c.|..kcwck...|c.kwwwk.c.|..kcwck...|...kck....|..kSSSk...|..kSsSk...|...kSk....|....k.....',
ouro:'.kk....kk.|kooy..yook|koykkkkyok|.kkyyyykk.|.kyywwyyk.|koyywwyyok|k.kyyyyk.k|.kykkkkyk.|k.k....k.k|..........',
balde:'..kkkkkk..|.k......k.|k........k|kkkkkkkkkk|krrrrrrrRk|krwrrrrrRk|.krrrrrRk.|.krrrrrRk.|..krrrRk..|..kkkkkk..',
onda:'..........|...kkkkk..|..kbbbbbk.|.kbbwwkkbk|.kbwk...kk|kbbk......|kbbbk....k|kBbbbkkkbk|kBBbbbbbBk|kkkkkkkkkk',
som:'....kk....|...kwk..k.|kkkwwk...k|kwwwwk.k.k|kwwwwk.k.k|kssssk.k.k|kkkssk...k|...ksk..k.|....kk....|..........',
boia:'....kk....|....kk....|...kkkk...|..krrrrk..|.krwrrrRk.|.krrrrrRk.|.kwwwwwsk.|.kwwwwssk.|..kssssk..|...kkkk...',
ima:'....kh....|...kh.....|...kh.....|...kSSk...|..kSkkSk..|.kkkkkkkk.|krrrrrrrRk|kRRRRRRRRk|kssssssSSk|.kkkkkkkk.',
sonar:'.kkkkkkkk.|kGGGGGGGGk|kGgggggGGk|kGgGGwgGGk|kGgGwGgGGk|kGgwGGgGGk|kGgggggGGk|kGGGGGGrGk|kSSSSSSSSk|.kkkkkkkk.',
camera:'....kk....|...kSSk...|.kkkSSkkk.|kSSSSSSSSk|kSkkkkkkSk|kSkccbbkSk|kSkcwbbkyk|kSkbbbbkyk|kSSkkkkSSk|.kkkkkkkk.',
luvas:'..kkkk....|.knknkk...|.knknknk..|.knnnnnkk.|kknnnnnnnk|knnnnnnnk.|.knnnnnk..|.kEEEEEk..|.keeeeek..|..kkkkk...',
lanterna:'...kkkk...|..k....k..|.kkkkkkkk.|..kyyyyk..|..kywwyk..|..kywwyk..|..kyooyk..|..kyyyyk..|.kSSSSSSk.|.kkkkkkkk.',
amuleto:'.kkkkkkkk.|kBkwwwwwwk|kBkwbwwwwk|kBkbwbwwwk|kBkwwwbwbk|kBkwwwwbwk|kBkwwwwwwk|kBkrrwrrwk|kBkwwwwwwk|.kkkkkkkk.',
covo:'..kkkkkk..|.khhhhhhk.|khkhkhkhkk|knnnnnnnnk|khkhkhkhkk|kNkkkkkkNk|khkkkkkkhk|kNkhkhkkNk|khhhhhhhhk|kkkkkkkkkk',
lider:'.......kk.|......kck.|.....kwk..|....kck...|...kwk....|..kck.....|.kckkk....|.kwk..k...|.kccwck...|..kkkk....',
aco:'.......kk.|......kSk.|.....ksk..|....kSk...|...ksk....|..kSk.....|.kskkk....|.kSk..k...|.kssskk...|..kkkk....',
visor:'..kkkkkk..|.kSSSSSSk.|kSccccccSk|ksccwwccsk|kscwccccsk|.kscccrsk.|.kSccccSk.|..ksccsk..|..kSSSSk..|...kkkk...',
fundo:'..kkkkk...|.kSssSSk..|kSskkksSk.|kskccckskk|kskcwckskS|kskccckskk|kSskkksSk.|.kSssSSk..|..kkkkyk..|......kyk.',
hidrofone:'..kkkkkk..|.kyyyyyyk.|.kykkkkyk.|.kykcckyk.|.kyyyyyyk.|..kkkkkk..|.....k....|..kk..k...|.kSSk..k..|.kkkk.kk..',
chamariz:'..kkkkkk..|.kSsssSSk.|.kkkkkkkk.|.koyoyook.|..kooyok..|.kSssssSk.|.kSsrrsSk.|.kSsrrsSk.|.kSssssSk.|..kkkkkk..',
cafe:'..s..s....|...s..s...|..s..s....|.kkkkkkk..|.kNNNNNkkk|.kwwwwwk.k|.kwwwwwkkk|.kwwwwsk..|.kswwssk..|..kkkkk...',
reserva:'.kkkkkkkk.|.kSSSSSSk.|..kccbck..|..kcbcck..|..kbccbk..|..kccbck..|..kcbcck..|..kbccbk..|.kSSSSSSk.|.kkkkkkkk.',
bau:'..........|.kkkkkkkk.|knnnyynnnk|knnnyynnnk|kkkkyykkkk|kNNNkkNNNk|kNnNyyNnNk|kNnNNNNnNk|kkkkkkkkkk|..........',
garrafa:'....kkk...|....kbk...|....kck...|...kcwck..|...kcwck..|...kbbbk..|...kbwbk..|...kbbbk..|...kccck..|....kkk...',
bota:'..kkkkk...|..kNnnk...|..kNnnk...|..kNnnk...|..kNnnkk..|..kNnnnnk.|..kNnnnnnk|..kNNNNNNk|..kkkkkkkk|..........',
lata:'..........|..kkkkkk..|.kssssssk.|.krrwrrRk.|.krwwwrRk.|.krrwrrRk.|.kronrrRk.|.kSsssnSk.|..kkkkkk..|..........',
pneu:'...kkkk...|.kkSkkSkk.|.kkkkkkkk.|kSkk..kkSk|kkk....kkk|kkk....kkk|kSkk..kkSk|.kkkkkkkk.|.kkSkkSkk.|...kkkk...'};
const icc={};
function icon(id){if(icc[id])return icc[id];const r=ICO[id].split('|'),c=mk(10,10),g=c.getContext('2d');r.forEach((l,y)=>[...l].forEach((ch,x)=>{if(PAL[ch]){g.fillStyle=PAL[ch];g.fillRect(x,y,1,1)}}));return icc[id]=c}
// i: número de RODS ou nome de VARAS. A de praia sai fina e vai até o canto, a de fundo e a de corrico são curtas e grossas, e as de roldanas têm a roda na ponta
function rodIcon(i){const k='rod'+i;if(icc[k])return icc[k];const B=new Buf(16,16),v=typeof i=='string'?VARAS[i]:RODS[i],c=v.c,cu=i=='corrico'||i=='fundo'?2:0;B.line(3,13,13-cu,3+cu,c,i>1||cu?2:1);B.line(2,14,5,11,'#8a5a34',2);B.ell(7,12,1.5,1.5,'#7c8f98');for(const q of i=='praia'?[6,8,10]:cu?[7,9]:[7,10])B.set(q+1,16-q+1,'#fff');if(i==5||i=='corrico')for(const[x,y]of i==5?[[9,8],[13,4]]:[[11,6]]){B.ell(x+1,y+1,1.5,1.5,'#c8d3d6');B.set(x+1,y+1,'#33505c')}B.line(13-cu,3+cu,14-cu,9+cu,'#ffffff');B.outline(INK);return icc[k]=B.canvas()}
function lineIcon(i){const k='lin'+i;if(icc[k])return icc[k];const B=new Buf(16,16),c=LINES[i].c;B.ell(8,8,5,4,(x,y)=>(x+y)%3?c:mix(c,INK,.3));for(let y=3;y<13;y++){B.set(2,y,'#7c8f98');B.set(3,y,'#c8d3d6');B.set(13,y,'#7c8f98');B.set(12,y,'#c8d3d6')}B.outline(INK);return icc[k]=B.canvas()}
const show=(cv,z)=>{const c=mk(cv.width,cv.height);c.getContext('2d').drawImage(cv,0,0);c.style.width=cv.width*z+'px';c.style.height=cv.height*z+'px';return c};

// Pescador: 14x20, sem o braço da vara
const MAN='....hhhhh.....|...hhhhhhh....|...hrrrrrh....|.HhhhhhhhhhH...|..NNeeeee.....|..Neeekek.....|..NeeeeeeE....|...eeeeE......|...rrrrrr.....|..rrdrrdrr....|..rrdrrdrr....|..rRdddddr....|..eRdddddd....|...dddddd.....|...dddDdd.....|...ddD.dd.....|...dd..dd.....|...dd..dd.....|...yy..yy.....|...yyy.yyy....'.split('|');
let manC;function man(){if(manC)return manC;const B=new Buf(16,22);MAN.forEach((l,y)=>[...l].forEach((c,x)=>PAL[c]&&B.set(x+1,y+1,PAL[c])));B.outline(INK);return manC=B.canvas()}

// Cenário distante (acima da linha d'água), desenhado uma vez por ambiente
function farScene(ev,W,H){
 if(ev.id=='baia'){const c=mk(W,H),k=Math.min(1100,W*1.5),q=baiaPano(S.spot||0);c.getContext('2d').drawImage(q,1024-Math.min(W,900)*.5,0,Math.min(W,900),76,0,H-76,W,76);return c}
 const c=mk(W,H),g=c.getContext('2d'),R=rng(ev.dp*7+3),P=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const ridge=(base,amp,col,li,f,ph)=>{for(let x=0;x<W;x++){const h=base+amp*(Math.sin(x*f+ph)*.5+Math.sin(x*f*2.3+ph*2)*.3+Math.sin(x*f*5.1+ph)*.12);P(x,H-h,1,h,col);P(x,H-h,1,2,li);if((x+Math.round(h))%5==0)P(x,H-h+4+(x*7)%9,1,2,li)}};
 const tree=(x,b,h,t)=>{if(t=='arau'){P(x,b-h,2,h,'#4a3428');P(x,b-h,1,h,'#7a5540');const w=h*.5;for(let q=-w;q<=w;q++){const u=Math.abs(q)/w,y=b-h+2-u*u*4;P(x+q,y,1,4-u*1.5,(q+99|0)%4?'#2f7a4c':'#22603c');P(x+q,y-1,1,1,'#63ab62')}for(const[k,o]of[[.34,6],[.2,11]])for(let q=-h*k;q<=h*k;q++)P(x+q,b-h+o-Math.abs(q)*.25,1,2,'#22603c');for(const q of[-w,-w*.5,0,w*.5,w])P(x+q-2,b-h-3-Math.abs(q)*.25,5,3,'#3d8c55')}
  else if(t=='palm'){for(let i=0;i<h;i++)P(x+Math.sin(i/h*1.3)*5,b-i,2,1,i%4?'#a8784a':'#7f5632');const tx=x+5,ty=b-h;for(const[a,l]of[[-2.7,11],[-2.1,10],[-1,10],[-.4,11],[.2,8],[2.9,8]])for(let q=0;q<l;q++)P(tx+Math.cos(a)*q,ty+Math.sin(a)*q*.6+q*q*.055,2,2,q%3?'#3fa35a':'#23733f');P(tx-1,ty+1,2,2,'#8a5a34')}
  else if(t=='mang'){for(let i=0;i<5;i++){const d=i-2;for(let q=0;q<9;q++)P(x+d*(1+q*.42),b-9+q,1,1,'#5c4030')}P(x-1,b-h,3,h-8,'#6b4a36');for(let i=0;i<9;i++){const a=R()*6.3,r=R()*h*.4;const px=x+Math.cos(a)*r*1.3,py=b-h+Math.sin(a)*r*.5,s=3+R()*4;P(px-s,py-s*.6,s*2,s*1.2,i%2?'#3f7a45':'#57964f');P(px-s+1,py-s*.6-1,s*1.6,1,'#86b85c')}}
  else{P(x,b-h,3,h,'#5a4030');for(let i=0;i<12;i++){const a=R()*6.3,r=R()*h*.4,px=x+Math.cos(a)*r*1.2,py=b-h+Math.sin(a)*r*.6,s=4+R()*6;P(px-s,py-s*.55,s*2,s*1.1,['#1f6a3c','#2b8048','#1a5a36'][i%3]);P(px-s+2,py-s*.55,s,1,'#5fae58')}}};
 if(ev.id=='lago'){ridge(48,20,'#7fb0c4','#a8cdd6',.021,1);ridge(34,14,'#4f8f86','#74ad94',.03,3);ridge(22,9,'#357a55','#58a062',.05,5);for(let x=8;x<W;x+=17+R()*26)tree(x,H-6-R()*5,20+R()*16,'arau');ridge(6,3,'#2b6a48','#6bb35c',.09,2)}
 else if(ev.id=='mangue'){ridge(26,8,'#8fb8a8','#a9cbb4',.02,2);ridge(13,4,'#5d957c','#7bb08a',.06,1);for(let x=W*.36;x<W+10;x+=16+R()*18)tree(x,H,22+R()*12,'mang')}
 else if(ev.id=='rio'){ridge(44,10,'#5fa07c','#7dba8a',.04,2);for(let x=-4;x<W+10;x+=15+R()*8)tree(x,H-4,32+R()*22,'mata');for(let x=4;x<W+10;x+=19+R()*10)tree(x,H,18+R()*12,'mata');ridge(6,2,'#1a5a36','#3f9450',.13,1);for(let i=0;i<W/20;i++){const x=R()*W;for(let q=0;q<10+R()*14;q++)P(x+Math.sin(q*.4),H-44+q,1,1,'#2f7a40')}}
 else if(ev.id=='recife'){ridge(7,3,'#8fd0d8','#b8e4e4',.03,1);const x0=W*.5,w=W*.46;for(let x=0;x<w;x++){const h=Math.pow(Math.sin(x/w*Math.PI),.7)*11;P(x0+x,H-h,1,h,'#f2dfa8');P(x0+x,H-h,1,1,'#fff4cc');if(x>w*.2&&x<w*.8){const j=h+4+Math.sin(x*.4)*3+Math.sin(x*.13)*3;P(x0+x,H-j,1,j-8,'#3f9e56');P(x0+x,H-j,1,1,'#8fd15a')}}for(const[t,h]of[[.22,26],[.4,34],[.55,28],[.76,24]])tree(x0+w*t,H-7,h,'palm');P(x0+w*.62,H-19,14,9,'#d89a5a');P(x0+w*.62-2,H-23,18,5,'#b8783c');P(x0+w*.62+5,H-15,4,5,'#5c3a22')}
 else if(ev.id=='mar'){const x=W*.72,y=H;P(x,y-7,34,5,'#4c5a70');P(x+3,y-2,28,2,'#8a3a3a');P(x+22,y-15,8,8,'#dfe6ea');P(x+24,y-13,2,2,'#4a7a9c');P(x+26,y-19,3,4,'#c8503c');for(let i=0;i<3;i++)P(x+4+i*6,y-11,5,4,['#c8703c','#4a8a9c','#d0b050'][i])}
 else if(typeof CENARIO!='undefined')CENARIO.painel(g,ev.id,W,H);
 return c;
}
// Coluna d'água com fundo e objetos fixos
function waterScene(ev,W,D,ext){
 const H=D+ext,c=mk(W,H),g=c.getContext('2d'),R=rng(ev.dp*3+11),P=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 const back=mix(ev.w[1],ev.bed[0],.28),back2=mix(ev.w[1],ev.bed[0],.5);
 const hill=(b,a,f,p,k)=>{for(let x=0;x<W;x++){const h=b+a*(Math.sin(x*f+p)+.5*Math.sin(x*f*2.7+p*3));P(x,D-h,1,h+ext,k)}};
 hill(ev.dp*.2,ev.dp*.06,.025,ev.dp,back);hill(ev.dp*.1,ev.dp*.035,.05,2,back2);
 if(ev.id=='abismo'||ev.id=='mar')for(const s of[0,1])for(let y=D*.35;y<D;y++){const w=(y/D-.35)*W*.2+Math.sin(y*.09+s*2)*5+Math.sin(y*.31)*2;if(w>0)P(s?W-w:0,y,w,1,back2)}
 const bed=x=>D-9-4*Math.sin(x*.045+ev.dp)-2*Math.sin(x*.17);
 const rock=(x,r,k)=>{for(let y=-r;y<=0;y++){const w=Math.sqrt(r*r-y*y)*1.25;P(x-w,bed(x)+y+2,w*2,1,k);P(x-w,bed(x)+y+2,w*.5,1,mix(k,'#ffffff',.18));if(y>-r*.4)P(x+w*.4,bed(x)+y+2,w*.6,1,mix(k,'#000000',.25))}};
 if(ev.id=='mangue')for(let i=0;i<W/26;i++){const x=R()*W;for(let j=-2;j<=2;j++){let px=x;for(let y=0;y<34+R()*40;y++){px+=j*.22+Math.sin(y*.3+j)*.3;P(px,y,y<16?2:1,1,y%5?'#4a3a2e':'#6b5540')}}}
 if(ev.id=='rio'){for(let i=0;i<W/60;i++){const x=20+R()*W;for(let q=0;q<54;q++){P(x+q,D-14-q*.45,1,6,'#4a3220');P(x+q,D-14-q*.45,1,1,'#7a583a')}P(x+30,D-40,3,12,'#4a3220')}}
 for(let i=0;i<W/34;i++)rock(R()*W,3+R()*8,mix(ev.bed[1],ev.id=='recife'?'#8a7aa0':'#8f9aa0',.35));
 for(let x=0;x<W;x++){const y=bed(x);P(x,y,1,H-y,ev.bed[0]);P(x,y,1,1,mix(ev.bed[0],'#ffffff',.3));P(x,y+7+(x*7)%5,1,H,ev.bed[1]);if((x*13)%11==0)P(x,y+3+(x*5)%6,2,1,ev.bed[1])}
 if(ev.id=='recife'){const cc=['#ff6a6a','#ff9a4a','#f26ab0','#b06ae8','#ffd24a','#5ad0b0'];for(let x=4;x<W;x+=9+R()*9){const k=cc[R()*6|0],t=R(),y=bed(x),d=mix(k,'#402050',.35);if(t<.35){for(let j=-3;j<=3;j++){let px=x,l=8+R()*9;for(let q=0;q<l;q++){px+=j*.17;P(px,y-q,2,1,q>l-3?mix(k,'#ffffff',.4):j<0?d:k)}}}else if(t<.65){const r=4+R()*6;for(let q=0;q<=r;q++){const w=Math.sqrt(r*r-q*q);P(x-w,y-q,w*2,1,q%2?k:d)}P(x-r*.3,y-r,r*.6,1,'#ffffff')}else for(let q=0;q<3;q++){const h=8+R()*12;P(x+q*4,y-h,3,h,k);P(x+q*4,y-h,1,h,mix(k,'#ffffff',.3));P(x+q*4,y-h,3,1,d)}}}
 if(ev.id=='mar'){const x=W*.45,y=D-10;for(let i=0;i<84;i++){const h=12+Math.pow(i/84,3)*20+(i<10?(10-i):0)*.4;P(x+i,y-h-i*.12,1,h+3+i*.12,(i%13<1)?'#2a2c3c':'#54485a');P(x+i,y-h-i*.12,1,2,'#7f7288')}for(const h of[20,38,56])P(x+h,y-13,5,5,'#1a1c2c');for(let q=0;q<48;q++)P(x+34+q*.3,y-18-q,3,1,'#6b5c64');P(x+30,y-52,26,2,'#6b5c64')}
 if(ev.id=='abismo'){for(const f of[.2,.62,.86]){const x=W*f,h=30+R()*26;for(let q=0;q<h;q++){const w=5+(1-q/h)*9+Math.sin(q*.6)*1.5;P(x-w/2,D-8-q,w,1,q%7<2?'#3f3650':'#2f2840');P(x-w/2,D-8-q,2,1,'#564a6c')}P(x-2,D-9-h,4,2,'#ff8a3c')}const x=W*.32;for(let i=0;i<7;i++)for(let q=0;q<22-i;q++)P(x+i*7+Math.sin(q*.12)*7,D-9-q,2,1,'#c8c4b4');P(x-3,D-11,54,3,'#dcd8c8')}
 c.bed=bed;return c;
}

// ---------- Panorama 360° da Baía de Paranaguá ----------
// Desenho livre a partir da geografia real: Serra do Mar a oeste, porto, mangue, Ilha do Mel. alfa .75 = luz acesa à noite.
const panoC={};
function baiaPano(sp){
 if(panoC[sp])return panoC[sp];const W=2048,H=76,c=mk(W,H),g=c.getContext('2d',{willReadFrequently:true}),R=rng(91+sp*17),B=H-4,P=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 const luz=(x,y,k='255,226,150')=>{g.clearRect(Math.round(x),Math.round(y),1,1);g.fillStyle='rgba('+k+',.75)';g.fillRect(Math.round(x),Math.round(y),1,1)};
 const per=(x,n,p)=>Math.sin(x/W*6.2832*n+p);
 const serra=(k,col,li,x0=0,x1=W)=>{for(let x=x0;x<x1;x++){const e=Math.min(1,Math.min(x-x0,x1-x)/160),h=(k*(17+6*per(x,5,1)+5*per(x,11,2)+3.4*Math.abs(per(x,23,.6))*2+2*per(x,47,3))+4)*e;if(h<1)continue;P(x,B-h,1,h,col);P(x,B-h,1,1,li);if((x*7+Math.round(h))%6==0)P(x,B-h+2+(x*5)%7,1,3,li)}};
 const mata=(x0,x1,h,a='#4d7f58',b='#76a86a')=>{for(let x=x0;x<x1;x++){const e=Math.min(1,Math.min(x-x0,x1-x)/22),k=(h+Math.sin(x*.21)*1.6+Math.sin(x*.53+2)*1.4+R()*1.2)*e;if(k<1)continue;P(x,B-k,1,k,a);P(x,B-k,1,1,b);if(x%7<2)P(x,B-k*.55,1,k*.3,mix(a,INK,.25));if(x%3==0)P(x,B-2,1,3,'#5c4634')}P(x0,B+1,x1-x0,1,'#6b5a42')};
 const praia=(x0,x1)=>{for(let x=x0;x<x1;x++){const k=Math.min(3,(x-x0)*.1,(x1-x)*.1);P(x,B-k,1,k+2,'#ecd9a6')}};
 const casa=(x,w,h,k,t='#a8563a')=>{P(x,B-h-1,w,h,k);P(x-1,B-h-3,w+2,2,t);P(x,B-h-4,w,1,mix(t,'#ffffff',.2));for(let q=1;q<w-1;q+=3){P(x+q,B-h+1,1,2,'#33505c');if(R()<.6)luz(x+q,B-h+1)}};
 const igreja=(x,k='#f4f1e6')=>{P(x,B-9,12,9,k);P(x-1,B-11,14,2,'#a8563a');P(x+3,B-17,6,8,k);P(x+2,B-18,8,1,'#c9c4b2');P(x+4,B-22,4,4,k);P(x+5,B-26,1,4,'#8a8f94');P(x+4,B-25,3,1,'#8a8f94');P(x+5,B-15,2,3,'#3f6a7c');P(x+5,B-4,3,4,'#6b4a34');luz(x+5,B-14);luz(x+6,B-3)};
 const navio=(x,L,k,ct)=>{for(let q=0;q<L;q++){const y=q>L-7?(q-L+7)*.7:0;P(x+q,B-9-y,1,7+y,k);P(x+q,B-2,1,3,'#a03a30');P(x+q,B-9-y,1,1,mix(k,'#ffffff',.35))}P(x+3,B-21,9,12,'#f0f0ea');P(x+2,B-22,11,2,'#d8dcd8');P(x+5,B-27,3,5,'#e0a030');for(let y=0;y<4;y++)for(let q=0;q<4;q++)if(R()<.7)luz(x+4+q*2,B-19+y*3);
  if(ct)for(let q=15;q<L-9;q+=6)for(let y=0;y<2+R()*2;y++)P(x+q,B-12-y*3,5,2.6,['#c8503c','#3f7fae','#e0b04a','#5a8f6a','#d8d4c8'][R()*5|0]);else for(let q=18;q<L-12;q+=15){P(x+q,B-11,10,2,'#8a5a4a');P(x+q+12,B-19,1,10,'#d8b04a');P(x+q+6,B-18,7,1,'#d8b04a')}luz(x+L-3,B-13,'255,120,90')};
 const portei=(x,k)=>{P(x,B-28,2,28,k);P(x+11,B-28,2,28,k);P(x-22,B-29,46,2,k);P(x+5,B-39,2,10,k);for(let q=0;q<22;q++){P(x+5-q*1.15,B-39+q*.46,1,1,mix(k,'#ffffff',.3));P(x+7+q*.7,B-39+q*.46,1,1,mix(k,'#ffffff',.3))}P(x-4,B-27,4,3,'#e8ecec');P(x-3,B-24,1,8,'#5a666c');P(x,B-15,13,1,k);luz(x+5,B-40,'255,90,80');luz(x-22,B-28);luz(x+22,B-28)};
 const silos=(x,n)=>{for(let q=0;q<n;q++){P(x+q*8,B-17,7,17,'#e6e2d4');P(x+q*8,B-17,2,17,'#ffffff');P(x+q*8+5,B-17,2,17,'#b9b5a6');P(x+q*8+1,B-19,5,2,'#cfcabb')}P(x-2,B-22,n*8+4,2,'#8f9a9e');for(let q=0;q<n;q+=2)luz(x+q*8+3,B-21)};
 const tanques=(x,n)=>{for(let q=0;q<n;q++){P(x+q*13,B-9,11,9,'#eceeea');P(x+q*13,B-9,3,9,'#ffffff');P(x+q*13+9,B-9,2,9,'#b4bcbc');P(x+q*13+1,B-10,9,1,'#c9d0ce')}};
 const farol=x=>{for(let q=-34;q<=34;q++){const h=Math.pow(Math.cos(q/34*1.57),1.1)*22;P(x+q,B-h,1,h,'#4f8f56');P(x+q,B-h,1,1,'#86bb6a');if(q%4==0)P(x+q,B-h+3,1,h*.3,'#3b7347')}P(x-2,B-35,5,14,'#fbfaf4');P(x+2,B-35,1,14,'#c9ccc6');P(x-3,B-36,7,1,'#8a9298');P(x-1,B-39,3,3,'#e8d890');luz(x,B-38,'255,244,190');P(x-2,B-40,5,1,'#c8443a')};
 const barra=(x,k)=>{P(x,B-1,9,2,k);P(x+2,B-4,3,3,'#eef0ea');P(x+6,B-5,1,4,'#6b5a4a')};
 if(sp==0){serra(.95,'#8fb2bd','#a9c8cf',1180,2048);serra(.95,'#8fb2bd','#a9c8cf',0,420);serra(.5,'#6f9f9c','#8bb7ac',1250,2048);
  mata(0,300,8);mata(1500,2048,9);mata(1160,1480,7,'#5b8c62','#83b076');mata(330,700,6,'#5b8c62','#83b076');for(let x=700;x<1160;x++)P(x,B-3,1,4,x%9<1?'#7f8a8c':'#a9b2b0');
  casa(716,9,6,'#f0d9a0');casa(730,11,7,'#cfe0d8');igreja(752);casa(772,10,6,'#e8b8a0');casa(786,8,8,'#f4eed8');silos(810,8);tanques(884,4);portei(955,'#3f7fc0');portei(1003,'#3f7fc0');portei(1052,'#dfe6e8');navio(905,78,'#2f4a5c',0);navio(994,112,'#7a2f34',1);tanques(1112,3);barra(1290,'#d8703c');barra(620,'#3f8fb0')}
 if(sp==1){serra(1.7,'#86abb9','#a5c6cf');serra(1.05,'#639690','#84b3a2');serra(.5,'#4a8062','#6fa474');mata(0,820,8);mata(1240,2048,8);for(let x=820;x<1240;x++)P(x,B-3,1,4,'#b0a890');const K=['#f0c86a','#e8a08a','#9fc8d0','#f4eed8','#c8d8a0','#e8d0b0'];for(let i=0;i<24;i++){const x=832+i*16;if(i==11||i==12)continue;casa(x,10+R()*4,5+R()*4,K[i%6])}igreja(1010,'#fbf8ee');portei(1180,'#c8703c');barra(700,'#3f8fb0');barra(1330,'#e8b04a')}
 if(sp==2){serra(.75,'#93b7bf','#adcdd2',0,1100);serra(.4,'#6f9f9c','#8bb7ac',1000,2048);mata(0,880,11);mata(820,1120,8,'#5b8c62','#83b076');mata(1100,2048,12);for(let i=0;i<46;i++){const x=1130+R()*260,y=B-9-R()*6;P(x,y,2,1,'#f0402c');P(x+1,y-1,1,1,'#ff7a5a')}P(930,B-9,14,6,'#b98a5a');P(928,B-12,18,3,'#8a6a44');for(const q of[932,937,942])P(q,B-3,1,4,'#5c4634');luz(936,B-7);barra(900,'#c8443a')}
 if(sp==3){serra(.55,'#a4c3ca','#bcd5d8',0,700);mata(100,560,6,'#6f9f86','#93bd96');praia(860,1330);mata(880,1110,11);farol(1190);mata(1230,1320,6);casa(1080,9,5,'#f4eed8');casa(1096,8,5,'#9fc8d0');P(900,B-7,46,6,'#a59a84');P(900,B-8,46,1,'#c9bfa6');for(let q=902;q<944;q+=5)P(q,B-9,3,2,'#a59a84');P(918,B-6,4,5,'#4a4238');mata(1560,2048,7,'#6f9f86','#93bd96');navio(470,70,'#33505e',1);barra(790,'#e8b04a')}
 for(let x=0;x<W;x++){const h=g.getImageData(x,B-1,1,1).data[3];if(h>200){P(x,B+1,1,3,x%5<2?'#6b5a45':'#7c6a50')}}
 return panoC[sp]=c;
}
// Mapa ilustrado da baía
const GEO={x:l=>(l+48.80)/.70*240,y:a=>(-25.255-a)/.40*154};
// Mapa desenhado dos dados de verdade (baia.js). x0, z1: canto de cima à esquerda, em metros reais a partir do Rocio; m: metros por ponto
function cartaBaia(W,H,x0,z1,m){const c=mk(W,H),g=c.getContext('2d'),I=g.createImageData(W,H),p=I.data,E=BAIA.ESCALA,h3=(...a)=>a.map(hex),AG=h3('#8fd0c8','#62bcbe','#4a9fb4','#357f9f','#27668c'),TE={[BAIA.MANGUE]:h3('#4d7a48','#446d40'),[BAIA.CIDADE]:h3('#d9b89a','#cfa88a'),[BAIA.PORTO]:h3('#b9bcb4','#a9aca6'),[BAIA.LAMA]:h3('#b8a67c','#a8966e'),[BAIA.BREJO]:h3('#93ab5e','#88a056')},MA=h3('#7fae66','#74a55e','#6b985c','#5f8f62','#5a8a86');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=(x0+(x+.5)*m)*E,Z=(z1-(y+.5)*m)*E,d=BAIA.dist(X,Z),t=BAIA.tipo(X,Z),q=((x+y*2)&3)/4;let k;if(d>0){if(t==BAIA.LAMA)k=TE[t][(x+y)&1];else{const f=-BAIA.chao(X,Z),fora=clamp((BAIA.doMar(X,Z)<3?9-BAIA.doMar(X,Z)*3:0),0,9);k=AG[clamp((Math.max(f,fora)-1.2)/3+q*.8,0,4)|0]}if(d<m*E*.8)k=hex('#dff2e4')}
  else{const e=BAIA.serra(X/E,Z/E);k=TE[t]?TE[t][(x*7+y*3)%5?0:1]:MA[clamp((e-14)/90+q*.9,0,4)|0];const s=BAIA.serra(X/E-m*1.2,Z/E+m*1.2)-e;if(!TE[t]||t==BAIA.MANGUE){const f=clamp(1-s/(m*.55),.72,1.22);k=k.map(v=>v*f)}if(d>-m*E*.7&&t!=BAIA.MANGUE&&t!=BAIA.PORTO)k=k.map(v=>v*.86)}
  const o=(y*W+x)*4;p[o]=k[0];p[o+1]=k[1];p[o+2]=k[2];p[o+3]=255}g.putImageData(I,0,0);return c}
let mapC,mapR;function baiaMapa(){if(BAIA.pronto){if(mapR&&mapR.f==BAIA.faltam)return mapR.c;const[a,b]=[-48.80,-25.255],p=BAIA.pos(b,a).map(v=>v/BAIA.ESCALA),c=mk(240,154),g=c.getContext('2d');g.imageSmoothingEnabled=false;const l=cartaBaia(240,152,p[0],p[1],292.9);g.drawImage(l,0,0,240,154);mapR={c,f:BAIA.faltam};return c}if(mapC)return mapC;const W=240,H=154,c=mk(W,H),g=c.getContext('2d',{willReadFrequently:true}),R=rng(5);const poly=(pts,k)=>{g.fillStyle=k;const q=pts.map(([a,b])=>[GEO.x(a),GEO.y(b)]);for(let y=0;y<H;y++){const xs=[];for(let i=0;i<q.length;i++){const[a,b]=q[i],[d,e]=q[(i+1)%q.length];if((b<=y+.5)!=(e<=y+.5))xs.push(a+(y+.5-b)/(e-b)*(d-a))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)g.fillRect(Math.round(xs[i]),y,Math.round(xs[i+1])-Math.round(xs[i]),1)}};
 const agua=[[-48.735,-25.42],[-48.69,-25.41],[-48.65,-25.43],[-48.61,-25.448],[-48.56,-25.452],[-48.51,-25.452],[-48.475,-25.44],[-48.465,-25.40],[-48.475,-25.36],[-48.45,-25.32],[-48.42,-25.305],[-48.39,-25.33],[-48.36,-25.315],[-48.335,-25.295],[-48.31,-25.315],[-48.27,-25.30],[-48.235,-25.335],[-48.235,-25.40],[-48.25,-25.455],[-48.215,-25.45],[-48.15,-25.40],[-48.09,-25.35],[-48.09,-25.67],[-48.435,-25.67],[-48.395,-25.615],[-48.36,-25.58],[-48.365,-25.562],[-48.41,-25.55],[-48.45,-25.548],[-48.485,-25.545],[-48.505,-25.522],[-48.545,-25.502],[-48.59,-25.498],[-48.63,-25.497],[-48.68,-25.49],[-48.725,-25.475],[-48.745,-25.445]];
 g.fillStyle='#7fae66';g.fillRect(0,0,W,H);for(let i=0;i<900;i++){g.fillStyle=pick(['#6f9f5a','#8cba70','#74a55e']);g.fillRect(R()*W,R()*H,2+R()*3,1)}
 for(let i=0;i<70;i++){const x=R()*R()*110,y=R()*R()*70+(x>60?0:R()*30),s=4+R()*5;if(GEO.y(-25.40)<y+3&&x>18)continue;for(let q=0;q<s;q++){g.fillStyle='#5a8a86';g.fillRect(x-q,y+q,q,1);g.fillStyle='#3f6c6a';g.fillRect(x,y+q,q+1,1)}g.fillStyle='#dfece8';g.fillRect(x-1,y,2,1)}
 const off=(p,d)=>p.map(([a,b])=>[a,b+d]);poly(off(agua,-.004),'#4d7a48');poly(agua,'#4fb0b8');
 const ilhas=[[[-48.42,-25.455],[-48.415,-25.41],[-48.38,-25.375],[-48.33,-25.365],[-48.285,-25.385],[-48.262,-25.42],[-48.272,-25.462],[-48.32,-25.477],[-48.375,-25.475]],[[-48.368,-25.503],[-48.335,-25.496],[-48.308,-25.512],[-48.308,-25.53],[-48.288,-25.54],[-48.31,-25.55],[-48.322,-25.572],[-48.336,-25.576],[-48.335,-25.552],[-48.35,-25.54],[-48.37,-25.528]],[[-48.45,-25.528],[-48.41,-25.518],[-48.382,-25.528],[-48.41,-25.539],[-48.44,-25.54]],[[-48.495,-25.515],[-48.475,-25.505],[-48.455,-25.515],[-48.465,-25.53],[-48.488,-25.53]],[[-48.505,-25.532],[-48.492,-25.533],[-48.492,-25.542],[-48.503,-25.542]],[[-48.436,-25.48],[-48.428,-25.48],[-48.428,-25.487],[-48.436,-25.487]],[[-48.645,-25.47],[-48.625,-25.468],[-48.622,-25.48],[-48.642,-25.482]],[[-48.59,-25.468],[-48.578,-25.468],[-48.578,-25.476],[-48.59,-25.476]],[[-48.375,-25.335],[-48.355,-25.33],[-48.35,-25.35],[-48.37,-25.352]]];
 for(const i of ilhas){poly(off(i,-.0055),'#dff2e4');poly(i.map(([a,b])=>[a,b-.003]),'#ecd9a6');poly(i,'#6fa65c')}
 // profundidade: canal mais escuro até a Galheta
 const id=g.getImageData(0,0,W,H),px=id.data;const cn=[[-48.56,-25.487],[-48.50,-25.488],[-48.43,-25.497],[-48.385,-25.497],[-48.372,-25.535],[-48.35,-25.565],[-48.31,-25.592],[-48.25,-25.62],[-48.09,-25.64]].map(([a,b])=>[GEO.x(a),GEO.y(b)]);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;if(px[k]!=0x4f||px[k+1]!=0xb0)continue;let d=99;for(let i=0;i<cn.length-1;i++){const[a,b]=cn[i],[e,f]=cn[i+1],t=clamp(((x-a)*(e-a)+(y-b)*(f-b))/((e-a)**2+(f-b)**2),0,1);d=Math.min(d,Math.hypot(x-a-t*(e-a),y-b-t*(f-b)))}const o=x-GEO.x(-48.30)+(y-GEO.y(-25.50))*.7,sea=clamp(o/70,0,1);let q=Math.max(clamp(1-d/7,0,1)*.55,sea);const j=((x+y*2)&3)/4*.14;q=Math.floor((q+j)*6)/6;const co=hex(mix('#62bcbe','#1f5f94',clamp(q,0,1)));px[k]=co[0];px[k+1]=co[1];px[k+2]=co[2]}g.putImageData(id,0,0);
 g.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<46;i++){const x=R()*W|0,y=R()*H|0,q=g.getImageData(x,y,1,1).data;if(q[2]>140&&q[0]<110){g.fillRect(x,y,3,1);g.fillRect(x+3,y+1,2,1)}}
 const ic=(a,b,f)=>f(Math.round(GEO.x(a)),Math.round(GEO.y(b))),q=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
 ic(-48.52,-25.515,(x,y)=>{for(let i=0;i<9;i++){q(x-10+i*3-(i>5?8:0),y+4+(i%3)*3,3,3,'#f4eed8');q(x-10+i*3-(i>5?8:0),y+3+(i%3)*3,3,1,'#c8503c')}q(x+3,y-4,1,6,'#2f5f9c');q(x-1,y-4,8,1,'#2f5f9c')});ic(-48.71,-25.425,(x,y)=>{q(x-3,y-7,3,3,'#f4eed8');q(x-3,y-8,3,1,'#c8503c');q(x+2,y-9,3,3,'#f4eed8');q(x+2,y-10,3,1,'#c8503c')});ic(-48.293,-25.541,(x,y)=>{q(x,y-6,2,6,'#fff');q(x,y-7,2,1,'#e0402c')});
 return mapC=c}
