// Atalho para ver qualquer acontecimento ou gigante sem esperar (ATALHO). Nada do que acontece depois dele é gravado: o save da pessoa fica como estava.
//   ?evento=jubarte-salta&d=12&auge        chama o acontecimento a 12 m e pula para o auge
//   ?gigante=physeter-macrocephalus&d=30   chama o gigante
//   ?regiao=mar  &hora=22  &mes=1  &barco=3  &clima=limpo   escolhem o lugar (id de ENVS), a hora, o mês, o barco e o tempo
// Sem eles, valem um lugar, uma hora e um mês em que aquilo pode acontecer. O painel de teste (?painel) usa a mesma função.
const ATALHO=(()=>{
 const NOITE=/lulas|bioluminescente|leitoso|aurora|santelmo/;
 function vai(o){const E=o.evento&&EVENTOS.POR[o.evento],V=o.gigante&&CENAS.VIS[o.gigante];if(o.evento&&!E||o.gigante&&!V)return false;G.prova=1;
  const lug=E?E.onde:V?V.e:null,quer=ENVS.findIndex(e=>e.id==o.regiao),env=quer>=0?quer:lug?lug.includes(S.env)&&(S.env||!V)?S.env:lug[0]:S.env,mes=+o.mes||(o.evento=='jubarte-salta'||V&&V.jub?(EVENTOS.JUB[env]||[8])[1]:V&&V.m?V.m[1]:0),
   hora=o.hora!==undefined&&o.hora!==''?+o.hora:NOITE.test(o.evento||'')||V&&V.noite?22:lug&&(S.hour<7||S.hour>16)?10:S.hour;
  if($('#start')&&!$('#start').hidden)$('#play').onclick();if(G.modal)close_();
  TEMPORAL.poe({mudo:true});S.catches=Math.max(S.catches,3);S.hour=hora;CLIMA.e.h=hora;if(mes)CLIMA.e.t=CLIMA.e.t%120+(mes+4)%12*120;if(/bioluminescente|leitoso|aurora/.test(o.evento||''))S.moon=0;
  const mi=env==7?1:env==6||env>14?4:3;S.boat=o.barco!==undefined&&o.barco!==''?clamp(+o.barco,0,BOATS.length-1):env<2||FB().vai>=mi?S.boat:mi;
  for(const k in CLIMA.forca)delete CLIMA.forca[k];if(o.clima=='limpo'||V)Object.assign(CLIMA.forca,{N:.25,R:0,F:0,T:0});if(o.evento=='raio-perto'||o.evento=='fogo-de-santelmo')Object.assign(CLIMA.forca,{N:1,T:.7,V:9});if(o.evento=='tromba-d-agua')Object.assign(CLIMA.forca,{N:.85,V:4,R:0});
  if(env!=S.env){S.env=env;S.spot=0}reset();buildEnv();hud();CENAS.limpa();if(E)CENAS.chama(o.evento,{d:+o.d||0,auge:!!o.auge});if(V)CENAS.visite(o.gigante,{d:+o.d||0});return true}
 const q=new URLSearchParams(location.search);
 if(q.has('evento')||q.has('gigante')||q.has('regiao')){const o={auge:q.has('auge')};for(const k of['evento','gigante','regiao','hora','mes','barco','clima','d'])if(q.has(k))o[k]=q.get(k);setTimeout(()=>{if(!vai(o))console.warn('não achei. Acontecimentos:',EVENTOS.LISTA.map(e=>e.id).join(' '),'Gigantes:',Object.keys(CENAS.VIS).join(' '))},FP.ok?600:1500)}
 return{vai}})();
