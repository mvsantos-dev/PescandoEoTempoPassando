// Corrico (CORRICO): pescar com o barco andando e as linhas atrás. Estado G.st='corrico'.
// Por enquanto é só o alicerce: nunca está ligado, e nenhuma função faz nada. Os outros arquivos já chamam as que precisam.
//
//   on          há linha atrás do barco?            linhas     a lista das que estão na água
//   pode()      dá para começar agora?              solta()    põe as linhas na água. Devolve se pôs
//   recolhe(p)  traz tudo para dentro. p diz por quê: 'viagem', 'loja', 'cena', 'raso' ou 'tela'. Devolve se havia linha
//               Já é chamada por travel() e reset() (jogo.js). Não chame reset() de dentro dela
//   pega()      tira do suporte a vara em que o peixe bateu
//   passo(dt)   um passo da física (1/120 s), antes de qualquer pesca      quadro(dt)  um quadro: som e aparência
//   desenha(fer,U)  as varas, as linhas e as iscas em 3D, nas duas imagens (primeira.js)
//   prende(i,p)     muda de lugar a ponta da linha i: p é [x,y,z] nos eixos do barco
// A briga começa por PESCA.entra(o), que não mexe no leme nem no olhar. Os suportes são BORDO.PORTA. O leme fica solto com LEME.larga() e volta a ancorar quando LEME.L.deriva vira 0.
// Não se salva: ao abrir o jogo, as linhas estão guardadas.
const CORRICO=(()=>{
 const linhas=[],nao=()=>false,nada=()=>{};
 return{get on(){return false},linhas,pode:nao,solta:nao,recolhe:nao,pega:nao,passo:nada,quadro:nada,desenha:nada,prende:nada}})();
if(typeof module!='undefined')module.exports=CORRICO;
