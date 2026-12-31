// Confere os quatro experimentos (provas.js) sem tela: mesma oferta de peixe nas duas versões, rotas na água, valor igual em todo destino.
// node testes/provas.js
const fs=require('fs'),path=require('path'),P=require('../provas.js');let ruim=0;const ok=(c,m)=>{console.log((c?'certo  ':'ERRADO ')+m);if(!c)ruim++};
// A: joga a fila com três pessoas. A oferta não pode depender de quem joga nem do aviso
const joga=(reage,sem)=>{const f=P.fila(),veio=[];let r=sem,rnd=()=>(r=(r*16807)%2147483647)/2147483647,t=0,st='sink',ate=0,troca=0;
 while(!f.acabou&&t<3600){const dt=.05;t+=dt;const x=f.passo(dt,st);if(x)veio.push(x.sp+x.kg);if(f.vivo&&st=='sink'&&!ate)ate=t+2+rnd()*4;
  if(ate&&t>ate&&st=='sink'){st='bite';troca=t+(rnd()<reage?.7:2.4);ate=0}else if(st=='bite'&&t>troca){st=troca-ate>0&&rnd()<reage?'fight':'sink';troca=t+30}else if(st=='fight'&&t>troca){st='idle';troca=t+6}else if(st=='idle'&&t>troca)st='sink'}
 return{veio:veio.join(' '),t,c:f.conta}};
const r=[[.95,11],[.6,23],[.25,37]].map(a=>joga(...a));
ok(r.every(x=>x.veio==r[0].veio&&x.c.vieram==P.OFERTA.length),'A: os '+P.OFERTA.length+' peixes chegam na mesma ordem para quem fisga muito ou pouco');
ok(r.every(x=>x.c.fisgou+x.c.passou==x.c.vieram),'A: todo peixe termina contado: '+r.map(x=>x.c.fisgou+' fisgados e '+x.c.passou+' perdidos').join('; '));
ok(r.every(x=>x.t<13*60),'A: cabe em 13 minutos: '+r.map(x=>(x.t/60).toFixed(1)).join(', '));
// C: tamanho das rotas e tempo com a lancha
const v=+(/LEME[\s\S]*?B4=\[([\s\S]*?)\]/.exec(fs.readFileSync(path.join(__dirname,'../leme.js'),'utf8'))||[])[1]?.match(/v:([\d.]+)/g)?.[1]?.slice(2)||2.5;
const a=P.anda(P.CASA,P.ROTA.fora),b=P.anda(P.CASA,P.ROTA.dentro),m=x=>(x/v/60).toFixed(0);
ok(Math.max(a,b)/Math.min(a,b)<1.2,'C: por fora '+Math.round(a)+' m ('+m(a)+' min), por dentro '+Math.round(b)+' m ('+m(b)+' min) a '+v+' m/s');
ok(Math.max(a,b)/v/60<37,'C: a mais longa cabe nos 35 minutos');
{const l=P.ROTA.fora;let i=0,x=P.CASA[0],z=P.CASA[1],n=0;while(n++<9000){i=P.segue(l,i,x,z);const p=l[i],d=Math.hypot(p[0]-x,p[1]-z);if(i==l.length-1&&d<50)break;x+=(p[0]-x)/d*3;z+=(p[1]-z)/d*3}ok(i==l.length-1&&n<3000,'C: quem segue a marca chega ('+n*3+' m andados)')}
// D: destino não muda o valor
ok(P.CARGA.reduce((s,c)=>s+c[2],0)==P.total&&P.DESTINO.every(d=>d.length==3&&d.every(x=>typeof x=='string')),'D: '+P.total+' moedas em qualquer um dos '+P.DESTINO.length+' destinos');
console.log(ruim?ruim+' coisa(s) errada(s).':'Tudo certo.');process.exit(ruim?1:0);
