// Simula dias de clima com sementes diferentes, sem navegador. Uso: node testes/clima.js [dias por semente] [sementes] [lugar]
const C=require('../clima.js'),M=require('../mar.js');const DIAS=+(process.argv[2]||5),SEM=+(process.argv[3]||20),LUG=process.argv[4]||'baia';
const WK={lago:.6,rio:.55,mangue:.65,baia:.9}[LUG]||1.15,T={},seg={};let n=0,maxH=0,maxV=0,brV=0,brN=0,brR=0,brH=0,pior=0,piorS=0,ruimMax=0,trocas=0,total=0,primT=[],ev={},falsos=0;const seqs=[];
for(let s=1;s<=SEM;s++){const e=C.inicia(null,7.5,s*7919+13);let ruim=0,antes='',hist=[],ini=0,seq='',vistos=new Set(),prim=null;M.zera({lug:LUG,U:e.V*WK,D:e.D,ruido:C.ruido});
 for(let i=0;i<DIAS*330/C.PASSO;i++){const q=e.t;C.tick();const t=q+C.HORA*C.PASSO,U=e.V*WK,mare=Math.cos(6.2832*e.t/12.42)*.2;M.step(C.PASSO,{lug:LUG,U,D:e.D,mare:[.97*mare,.25*mare],ruido:C.ruido,boca:process.argv[5]=='boca'});
  for(const v of e.ev)if(!v.v){v.v=1;ev[v.k]=(ev[v.k]||0)+1;if(v.x)falsos++}
  const k=C.tipo();T[k]=(T[k]||0)+1;n++;const onda=M.total()*1.6;maxH=Math.max(maxH,onda);maxV=Math.max(maxV,U);if(k=='tempestade'&&prim===null)prim=e.t/24;
  hist.push([U,e.N,e.R,M.total()]);if(hist.length>40){const a=hist[hist.length-41],b=hist[hist.length-1];brV=Math.max(brV,Math.abs(b[0]-a[0]));brN=Math.max(brN,Math.abs(b[1]-a[1]));brR=Math.max(brR,Math.abs(b[2]-a[2]));brH=Math.max(brH,Math.abs(b[3]-a[3]))}
  ruim=e.R>.4||U>9||e.F>.6?ruim+C.PASSO:0;ruimMax=Math.max(ruimMax,ruim);if(k!=antes){trocas++;(seg[antes]=seg[antes]||[]).push(ini);ini=0;antes=k;seq+=k[0]}ini+=C.PASSO}
 primT.push(prim);seqs.push(seq.slice(0,14))}
const f=(x,c=1)=>x.toFixed(c).replace('.',',');console.log(DIAS*SEM+' dias, '+SEM+' sementes, '+LUG);for(const k of['sol','nublado','chuva','tempestade','neblina','calmaria'])console.log(k.padEnd(11),f(100*(T[k]||0)/n).padStart(5)+'%',' dura em média '+f((seg[k]||[0]).reduce((a,b)=>a+b,0)/Math.max(1,(seg[k]||[]).length),0)+' s');
console.log('maior onda '+f(maxH)+' m | vento máximo '+f(maxV*1.944,0)+' nós | trocas por dia '+f(trocas/(DIAS*SEM)));console.log('mudança mais brusca em 10 s: vento '+f(brV*1.944,0)+' nós, nuvem '+f(brN*100,0)+'%, chuva '+f(brR*100,0)+'%, mar '+f(brH,2)+' m');
console.log('mais tempo seguido de clima ruim '+f(ruimMax,0)+' s | eventos',JSON.stringify(ev),'alarmes falsos',falsos);const p=primT.filter(x=>x!==null).sort((a,b)=>a-b);console.log('primeira tempestade: dia '+(p.length?f(p[0]):'-')+' na mais azarada, '+p.length+' de '+SEM+' sementes tiveram | começos',new Set(seqs).size,'diferentes de',SEM);
