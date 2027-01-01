// Os seis aparelhos de sonar (SONDA): a tabela, as contas de cada tela, a linha da loja e o save. O painel e o nível 3, que é o sonar de hoje, ficam em sonar.js.
// Por enquanto é só o alicerce: nada aqui aparece no jogo. Não usa tela para as contas; roda no node.
//
//   L         a tabela, na ordem do nível (SONARES, em dados.js): L[0] é não ter sonar
//   giro()    nível 1, o mostrador que gira: só o agora              lados()   nível 4, a imagem dos dois lados        lupa()   nível 4, o fundo de perto
//   vivo()    nível 5, o leque que se mexe                           fileira() nível 6, uma fileira do relevo          relevo() nível 6, o relevo juntado
//             Quem fizer cada tela diz aqui o que entra e o que sai. Enquanto não existe, devolve null
//   loja()    a linha do sonar na aba Itens. Devolve se desenhou: se não, vale a linha de sempre (jogo.js)
//   conserta(s,o)  save: o é o que veio gravado, s o que fix() já completou
//
// Save: sn é o nível comprado, de 0 a 6. O que vale no barco de agora é SONAR.nivel. son.p é a tela aberta. gear.sonar continua, e diz só se há algum.
//   fnd é a carta do nível 6: {'chave':'64 letras'}, até 120 pedaços. Sai o que entrou primeiro, então a chave precisa ter uma barra ('3/-2'): chave só de número o navegador põe na frente.
// Regra: mordida.js, briga.js e PESCA.quem nunca leem o sonar. O aparelho mostra e não muda a pesca.
const SONDA=(()=>{
 const nada=()=>null,PEDACOS=120,LETRAS=64,TELAS=9;
 function conserta(s,o){const v=o&&o.sn!==undefined?INTEIRO(o.sn,SONARES.length):-1;s.sn=v>0?v:s.gear.sonar?3:0;if(s.sn)s.gear.sonar=1;
  const p=s.son&&INTEIRO(s.son.p,TELAS+1);if(s.son)s.son.p=p>0?p:0;
  const f=s.fnd&&typeof s.fnd=='object'&&!Array.isArray(s.fnd)?s.fnd:{};s.fnd=Object.fromEntries(Object.entries(f).filter(([k,t])=>k.includes('/')&&k.length<40&&typeof t=='string'&&t.length==LETRAS).slice(-PEDACOS));return s}
 return{L:SONARES,PEDACOS,LETRAS,giro:nada,lados:nada,lupa:nada,vivo:nada,fileira:nada,relevo:nada,loja:()=>false,conserta}})();
if(typeof module!='undefined')module.exports=SONDA;
