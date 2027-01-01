// Varas, linhas, líder e conjuntos prontos (TRALHA). Único arquivo que lê os números de vara e linha: os outros pedem TRALHA.jeito().
// Por enquanto é só o alicerce: tudo devolve o que o jogo já fazia, e nenhuma tela muda. Não usa tela para as contas; roda no node.
//
//   jeito()     os números do conjunto na mão, já multiplicados (vara, linha e líder). O objeto devolvido é reaproveitado: guarde os números, não ele.
//     lance  velocidade do arremesso      arr   arrasto do ar na isca            cai    barulho da isca batendo na água
//     crava  força da fisgada             rasga quanto a boca já vem rasgada     puxa   força da manivela e da vara
//     gasta  desgaste da linha            sente quanto a mordida mexe a ponta    mexe   quanto a ponta anda no jig
//     viva   chance de a isca viva ficar no anzol ao lançar                      afunda velocidade de descida da isca     fina   grossura da linha na água
//     quieta 0 a 1: quanto o peixe velho deixa de desconfiar (0 é como sempre)   est    perda da fisgada com linha que estica     no     limite da linha (um nó a mais baixa)
//     m      posição em MATERIA           cL e cV  classe da linha e da vara, de 0 a 5 (PERFIL.CLASSE)
//     vis(v) visibilidade da linha, depois do líder                              aco    dente não corta
//     Valem 1 (quieta vale 0) quando a peça não muda nada.
//   vara(k)     os mesmos números de uma vara de VARAS com a força inteira de S.rod e S.line (sem S.cl), num objeto novo, ou null se a pessoa não comprou
//   suporte()   a vara do suporte do corrico: a de corrico, se comprada, ou uma sem jeito próprio. Nos dois casos, a força inteira da pessoa
//   veste(i)    troca para o conjunto i. Devolve se trocou        arruma(k)  monta sozinho: 'discreto', 'longe' ou 'fundo'
//   loja(aba)   desenha a aba 'vara' ou 'linha' da loja. Devolve se desenhou: se não, vale a tela de sempre (jogo.js)
//   janela()    as primeiras linhas da janela "Escolher isca"     painel(B)  a aba Tralha. Devolve se desenhou (pesca.js)
//   NEUTRO      jeito que não muda nada: é o do treino            NOVO()     os campos de save de quem começa
//   conserta(s,o)  save: o é o que veio gravado, s o que fix() já completou
//
// Save: rods e lines são o que se comprou no caminho da força; vg, as varas de VARAS; conj, de 1 a 5 conjuntos {v,l,d,e,z,t}:
//   v vara (número de RODS ou nome em VARAS)  l linha  d líder (0 nenhum, 1 fluorcarbono, 2 aço)  e [grossura, ação, chumbo]  z anzol  t força máxima (pode faltar)
//   cj é o da mão. S.eq, S.anz e S.cl são a cópia dele, para quem já lia.
// FORCA: enquanto é falso, S.rod e S.line continuam sendo a peça em uso, e conj[0] é só um espelho deles (x:1), refeito a cada vez que o jogo abre.
//   Com ela ligada, S.rod e S.line passam a ser a maior peça comprada, e o espelho vira o primeiro conjunto, uma vez só. Quem usava peça mais leve que a melhor fica com ela em t e em S.cl.
const TRALHA=(()=>{
 const FORCA=false,lim=(v,a,b)=>v<a?a:v>b?b:v,obj=o=>!!o&&typeof o=='object'&&!Array.isArray(o);
 // classe que vale: o melhor da loja ou, se a pessoa quis, um mais leve (S.cl)
 const usa=i=>Math.min(lim(i|0,0,5),Number.isInteger(S.cl)?lim(S.cl,0,5):5);
 const UM=()=>({lance:1,arr:1,cai:1,crava:1,rasga:1,puxa:1,gasta:1,sente:1,quieta:0,mexe:1,viva:1,afunda:1,fina:1,est:1,no:1}),igual=v=>v;
 const NEUTRO=Object.freeze({...UM(),m:0,cL:0,cV:0,vis:igual,aco:false}),J={...UM(),m:0,cL:0,cV:0,vis:igual,aco:false};
 function jeito(){J.m=J.cL=usa(S.line);J.cV=usa(S.rod);J.aco=!!S.gear.aco;return J}
 const solta=()=>({...UM(),m:lim(S.line|0,0,5),cL:lim(S.line|0,0,5),cV:lim(S.rod|0,0,5),vis:igual,aco:!!S.gear.aco});
 function vara(k){const v=S.vg&&S.vg[k]&&VARAS[k];if(!v)return null;const q=solta(),o={...q,...v.j,cV:Math.min(q.cV,v.f)};if(Array.isArray(o.lance))o.lance=o.lance[S.eq[2]];return o}
 const suporte=()=>vara('corrico')||solta();
 const veste=i=>false,arruma=k=>false,loja=aba=>false,janela=()=>{},painel=B=>false;

 // ---------- Save ----------
 const unico=()=>({v:0,l:0,d:0,e:[1,1,1],z:0}),NOVO=()=>({vg:{},conj:[FORCA?unico():{...unico(),x:1}],cj:0});
 // um conjunto gravado: peça que não se tem vira a primeira, e o chumbo extra só fica com a vara de fundo
 function confere(s,c){const v=typeof c.v=='string'&&s.vg[c.v]?c.v:s.rods.includes(c.v)?c.v:0,e=Array.isArray(c.e)?c.e:[],n=(x,m)=>{const q=INTEIRO(x,m);return q<0?1:q};
  const o={v,l:s.lines.includes(c.l)?c.l:0,d:c.d===1&&s.gear.lider||c.d===2&&s.gear.aco?c.d:0,e:[n(e[0],3),n(e[1],3),n(e[2],v=='fundo'?4:3)],z:c.z===1?1:0};if(INTEIRO(c.t,6)>=0)o.t=INTEIRO(c.t,6);return o}
 function conserta(s,o,forca=FORCA){
  for(const[k,l,T]of[['rod','rods',RODS],['line','lines',LINES]]){s[l]=POSSE(s[l],T.length);const v=INTEIRO(s[k],T.length);s[k]=v<0?Math.max(...s[l]):v;if(!s[l].includes(s[k]))s[l].push(s[k])}
  const g=s.vg;s.vg={};if(obj(g))for(const k in VARAS)if(g[k])s.vg[k]=1;
  const R=Math.max(...s.rods),L=Math.max(...s.lines),gr=o&&Array.isArray(o.conj)?o.conj.filter(obj):[];
  if(!forca||!gr.length||gr[0].x){
   // quem escolheu um conjunto leve continua leve: com S.cl, vale ele; sem ele e com as duas peças abaixo da melhor, vale a maior das duas em uso. Ninguém fica mais fraco
   const t=Number.isInteger(s.cl)?lim(s.cl,0,5):s.rod<R&&s.line<L?Math.max(s.rod,s.line):-1,c={v:s.rod,l:s.line,d:s.gear.aco?2:0,e:[...s.eq],z:s.anz};if(t>=0)c.t=t;s.conj=[c];s.cj=0;
   if(!forca){c.x=1;return s}
  }else{s.conj=gr.slice(0,5).map(c=>confere(s,c));s.cj=Math.max(0,INTEIRO(s.cj,s.conj.length))}
  const c=s.conj[s.cj];s.rod=R;s.line=L;s.eq=[...c.e];s.anz=c.z;s.cl=c.t===undefined?null:c.t;return s}
 return{FORCA,NEUTRO,NOVO,jeito,vara,suporte,veste,arruma,loja,janela,painel,conserta}})();
if(typeof module!='undefined')module.exports=TRALHA;
