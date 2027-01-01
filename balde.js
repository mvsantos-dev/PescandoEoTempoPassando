// Onde o peixe fica guardado (BALDE): balde, cooler, caixa térmica, geladeira e porão; peso, frescor e preço. Não usa tela; roda no node.
// Item do balde, em S.balde: {id, q, sh, kg, c (cm), p (preço na hora da captura, já com sequência e barco), cb (a parte do preço que veio da sequência e do barco), h (hora do jogo em que entrou), g (gasto, de 0 a 1), u (até que hora o gasto está contado)}
const BALDE=(()=>{
 // kg e un: quanto cabe. dura: horas do jogo a 22 graus até o frescor mínimo. barco: o menor que carrega. Tudo ajuste do jogo
 const TIPOS=[
  {n:'Balde',de:'no balde',o:'o balde',cost:0,kg:6,un:5,dura:30,barco:0,txt:'Balde com água do mar. O peixe perde o frescor em algumas horas.'},
  {n:'Cooler com gelo',de:'no cooler',o:'o cooler',cost:480,kg:20,un:12,dura:140,barco:0,txt:'Caixa pequena com gelo. O peixe aguenta uns cinco dias.'},
  {n:'Caixa térmica grande',de:'na caixa térmica',o:'a caixa térmica',cost:1700,kg:70,un:24,dura:260,barco:0,txt:'Parede grossa e muito gelo. Cabe peixe de verdade.'},
  {n:'Geladeira de bordo',de:'na geladeira',o:'a geladeira',cost:5200,kg:190,un:40,dura:900,barco:2,txt:'Ligada no motor. Quase não perde o frescor. Só cabe da lancha para cima.'},
  {n:'Porão com gelo',de:'no porão',o:'o porão',cost:12500,kg:1200,un:90,dura:600,barco:3,txt:'Um porão inteiro de gelo picado. Só na traineira e no navio.'}];
 const MIN=.4,cl=(v,a,b)=>v<a?a:v>b?b:v;
 // barco menor que o pedido: vale o maior que couber nele. O que já está guardado continua guardado
 const nivel=s=>{let k=cl(s.bcap|0,0,4);while(k&&k>FB(s.boat).guarda)k--;return k};
 const tipo=s=>TIPOS[nivel(s)],peso=s=>s.balde.reduce((a,f)=>a+(+f.kg||0),0);
 // por que não cabe: '' (cabe), 'peso' ou 'conta'
 const falta=(s,kg)=>{const t=tipo(s);return s.balde.length>=t.un?'conta':peso(s)+kg>t.kg+1e-9?'peso':''},cabe=(s,kg)=>!falta(s,kg);
 // calor do lugar: 1 a 22 graus. O sol do meio-dia gasta mais, o gelo da Antártica quase não gasta. Estimado
 const FRIO={norte:9,artico:0,antartida:-2,japao:16,medit:21,rio:27,africa:27,indico:29,caribe:29,recife:27,lago:19};
 const calor=(env,hora)=>{const t=(FRIO[env]??24)+5*Math.sin((hora-9)/24*6.2832);return cl(Math.pow(2,(t-22)/10),.12,2.2)};
 const fresco=f=>{const g=cl(+f.g||0,0,1);return 1-(1-MIN)*(g*g*(3-2*g)*.65+g*.35)};
 // conta o tempo que passou para todos. calor: o de agora
 function passa(s,agora,c=1){if(!isFinite(agora))return;if(typeof BORDO!='undefined')c*=BORDO.gelo(s,agora,c);const t=tipo(s);for(const f of s.balde){if(!isFinite(f.u)||f.u>agora){f.u=agora;continue}f.g=cl((+f.g||0)+Math.min(agora-f.u,240)*c/t.dura,0,1);f.u=agora}}
 // vale: preço da captura com o frescor. paga e total: o que entra de verdade agora, já com o mercado (economia.js), se ele estiver carregado
 const vale=f=>Math.max(1,Math.min(Math.round(+f.p||0)||1,Math.round((+f.p||0)*fresco(f)))),praca=s=>typeof ECON!='undefined'&&s.merc,it=f=>({id:f.id,v:Math.max(1,(+f.p||0)*fresco(f)),sh:f.sh}),
  paga=(s,f)=>praca(s)?ECON.quanto(s,[it(f)]):vale(f),total=s=>praca(s)?s.balde.length?ECON.quanto(s,s.balde.map(it)):0:s.balde.reduce((a,f)=>a+vale(f),0);
 // ainda vivo: só no balde com água, e por pouco tempo. Depois disso não dá para soltar nem pôr no aquário
 const vivo=(s,f,agora)=>nivel(s)==0&&agora-f.h<4&&agora>=f.h-1e-6;
 function guarda(s,f,agora){if(!cabe(s,f.kg))return false;if(!isFinite(f.h))f.h=agora;if(!isFinite(f.g))f.g=0;f.u=agora;s.balde.push(f);return true}
 const tira=(s,i)=>s.balde.splice(i,1)[0]||null;
 function vende(s,i){const f=tira(s,i);if(!f)return 0;if(praca(s))return ECON.vende(s,[it(f)]);const v=vale(f);s.coins+=v;return v}
 function vendeTudo(s){if(praca(s)){const l=s.balde.map(it);s.balde=[];return l.length?ECON.vende(s,l):0}const v=total(s);s.balde=[];s.coins+=v;return v}
 const pode=(s,k)=>k==(s.bcap|0)+1||k>(s.bcap|0)?FB(s.boat).guarda>=k:false;
 function compra(s,k){const t=TIPOS[k];if(!t||k<=(s.bcap|0)||FB(s.boat).guarda<k||s.coins<t.cost)return false;s.coins-=t.cost;s.bcap=k;return true}
 // ---------- Viveiro ----------
 // isca viva, em S.viv e no anzol em S.viva: {id, q, kg, v (vida, de 0 a 1), p (preço da captura)}. S.cos: 0 o anzol vai no nariz, 1 nas costas. Como ela nada e cansa na água está em pesca.js
 const ISCA=.35,viveiro=s=>s.gear&&s.gear.viveiro?FB(s.boat).viveiro:0;   // peso máximo de uma isca, em kg, e quantas cabem no barco de agora
 const serve=(f,sp)=>!!f&&typeof f=='object'&&!!sp[f.id]&&sp[f.id].modo=='pesca'&&isFinite(f.kg)&&f.kg>0&&f.kg<=ISCA,isca=f=>({id:f.id,q:cl(+f.q||0,0,1),kg:+f.kg,v:isFinite(f.v)&&f.v!==null?cl(+f.v,0,1):1,p:f.p>0&&isFinite(f.p)?+f.p:1});
 function poeVivo(s,f){if(!serve(f,SP)||s.viv.length>=viveiro(s))return false;s.viv.push(isca(f));return true}
 const tiraVivo=(s,i)=>s.viv.splice(i,1)[0]||null;
 // peixe que dá para iscar vivo: de pescar, sem cota, sem ser dourado, até 350 g e 28 cm (ajuste do jogo). f: item do balde ou o que NAMAO.item devolve
 const CM=28,iscavel=(f,sp=SP)=>serve(f,sp)&&!f.sh&&!sp[f.id].cota&&!((f.c||(sp[f.id].cm?ESPECIES.cm(sp[f.id],+f.q||0):0))>CM);
 // põe f no anzol. Devolve a isca que estava lá e não coube de volta no viveiro (quem chamou solta), null se não sobrou nenhuma, ou false se f não serve
 // quem já era isca (tem v) não é medido de novo: sem o comprimento arredondado da captura, um de 28,3 cm seria recusado depois de sair do viveiro e sumiria
 function iscar(s,f){if(!(f&&f.v!==undefined?serve(f,SP):iscavel(f)))return false;const a=s.viva;s.viva=isca(f);s.bait='viva';if(!a||a.v<=0)return null;if(s.viv.length<viveiro(s)){s.viv.push(a);return null}return a}
 // a do anzol acabou: vem a próxima do viveiro, e sem nenhuma volta a minhoca
 function outra(s){s.viva=s.viv.shift()||null;if(!s.viva&&s.bait=='viva')s.bait='minhoca';return s.viva}
 // no viveiro a água corre: em DESCANSO segundos jogados a cansada fica boa de novo (ajuste do jogo)
 const DESCANSO=420,descansa=(s,dt)=>{for(const f of s.viv)if(f.v<1)f.v=Math.min(1,f.v+dt/DESCANSO)};
 // peixe que morreu para o balde. velho: já não dá para soltar nem iscar de novo
 const praBalde=(s,f,agora)=>guarda(s,{id:f.id,q:f.q,sh:false,kg:f.kg,c:SP[f.id].cm?Math.round(ESPECIES.cm(SP[f.id],f.q)):undefined,p:f.p,cb:1,h:agora-5,g:0},agora);
 // viagem: ninguém leva peixe vivo de uma água para outra. O que cabe vai para o balde, o resto volta para a água antes de sair. Devolve {balde:[], solto:[]}
 function esvazia(s,agora){const l=[...(s.viva&&s.viva.v>0?[s.viva]:[]),...s.viv],o={balde:[],solto:[]};s.viva=null;s.viv=[];if(s.bait=='viva')s.bait='minhoca';for(const f of l)(praBalde(s,f,agora)?o.balde:o.solto).push(f);return o}
 // trocou de barco: o viveiro de agora pode ser menor. O que sobra segue o mesmo caminho
 function aperta(s,agora){const o={balde:[],solto:[]};for(const f of s.viv.splice(viveiro(s)))(praBalde(s,f,agora)?o.balde:o.solto).push(f);return o}
 // save: o que não cabe no viveiro do barco de agora vai para o balde, mesmo cheio: ninguém perde peixe por abrir o jogo
 function consertaVivo(s,sp){s.cos=s.cos===1?1:0;s.viva=serve(s.viva,sp)?isca(s.viva):null;const l=(Array.isArray(s.viv)?s.viv:[]).filter(f=>serve(f,sp)).map(isca),n=viveiro(s);s.viv=l.slice(0,n);for(const f of l.slice(n))s.balde.push({id:f.id,q:f.q,kg:f.kg,p:f.p})}

 // save: joga fora só o que não é peixe e completa o que faltar
 function conserta(s,sp){s.balde=(Array.isArray(s.balde)?s.balde:[]).filter(f=>f&&typeof f=='object'&&sp[f.id]&&isFinite(f.kg)&&f.kg>0);if(s.mao&&sp[s.mao.id]&&isFinite(s.mao.kg)){s.balde.push(s.mao);
   // ficou com ele: se é espécie de uma por saída, a de hoje já foi
   if(sp[s.mao.id].cota){const d=Math.floor((+s.mao.h||0)/24);if(!s.cota||s.cota.d!=d||!s.cota.l)s.cota={d,l:{}};s.cota.l[s.mao.id]=1}}s.mao=null;consertaVivo(s,sp);
  for(const f of s.balde){f.q=cl(+f.q||0,0,1);f.sh=!!f.sh;f.g=cl(+f.g||0,0,1);if(!isFinite(f.h))f.h=0;if(!(f.p>0&&isFinite(f.p)))f.p=Math.max(1,Math.round((sp[f.id].v||1)*(.7+.9*f.q)))}if(!s.foto||typeof s.foto!='object'||Array.isArray(s.foto))s.foto={};for(const k in s.foto)if(!sp[k]||!s.foto[k]||!isFinite(s.foto[k].k))delete s.foto[k]}
 return{TIPOS,MIN,nivel,tipo,peso,falta,cabe,calor,fresco,passa,vale,paga,total,vivo,guarda,tira,vende,vendeTudo,pode,compra,conserta,viveiro,poeVivo,tiraVivo,iscavel,iscar,outra,descansa,esvazia,aperta}})();
if(typeof module!='undefined')module.exports=BALDE;
