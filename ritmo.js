// Ritmo da pescaria (RITMO): decide se é hora de o mar oferecer alguma coisa nova, e conta a história da saída.
// Não usa tela; roda no node (testes/ritmo.js). Quem mostra é saidas.js.
//   passo(h,q)  a cada 0,25 s   q: {peixe, emerg, linha, anda, tela}      agiu()  a pessoa voltou a fazer algo por vontade dela
//   livre(tam)  pode começar um convite deste tamanho ('p', 'm' ou 'g')?   folga   o intervalo entre acontecimentos pode correr?
//   vezes       quanto a intenção da saída multiplica a frequência dos convites. A força deles nunca muda
// O que já começou não para: tempestade, baleia e navio seguem o caminho deles. Aqui só espera o que ainda não apareceu.
// Tempos: ajuste do jogo. As proporções de docs/ritmo-emocional.md são hipóteses do autor, sem medida.
const RITMO=(()=>{
 // respiro depois de cada coisa, em segundos. Conta junto com a vontade da pessoa: os dois têm de acontecer
 const RESP={peixe:4,fuga:12,emerg:25},PARADO=100;
 const INT=[{n:'Sem plano',k:1,x:'O mar no ritmo de sempre.'},{n:'Tranquila',k:.35,x:'Convites raros. Boa para ficar olhando a água.'},{n:'Atrás de um peixe',k:.6,x:'Menos coisa em volta, para prestar atenção em um só.'},{n:'Aventura',k:1.6,x:'O mar chama mais vezes. A força das coisas continua igual.'}];
 let A,int=0,teto='',fixo=0,ao=null;const conta=(k,x)=>ao&&ao(k,x);   // ao: quem anota a saída de teste (saidas.js). fixo: versão de comparação, em que o convite não espera ninguém
 const zera=()=>{A={fase:'livre',de:'',t:0,min:0,agiu:true,quieto:0,dura:0,dois:0}};zera();
 function passo(h,q){if(q.tela)return;const o=q.peixe?'peixe':q.emerg?'emerg':'';
  if(o){if(q.peixe&&q.emerg)A.dois+=h;if(A.fase!=o){if(A.fase=='livre'||A.fase=='respiro')A.dura=0;A.fase=o;A.t=0;A.agiu=false}if(q.emerg)A.dura=Math.max(A.dura,RESP.emerg);A.t+=h;A.quieto=0;return}
  if(A.fase=='peixe'||A.fase=='emerg'){A.de=A.fase;A.min=Math.max(A.dura,RESP[A.fase]);A.dura=0;A.fase='respiro';conta('fim',{de:A.de});A.t=0;A.agiu=false}
  if(q.anda)A.agiu=true;
  if(A.fase=='respiro'&&(A.t+=h)>=A.min&&A.agiu){A.fase='livre';conta('volta',{de:A.de,s:A.t});A.t=0}
  // linha na água ou barco andando é atividade. Parado de verdade, a pessoa escolheu a calma
  A.quieto=q.linha||q.anda?0:A.quieto+h}
 const TAM={p:0,m:1,g:2},livre=tam=>!!fixo||A.fase=='livre'&&(tam=='p'||A.quieto<PARADO)&&(!teto||TAM[tam]<=TAM[teto]);

 // ---------- A saída ----------
 // o que aconteceu desde que o barco chegou: arremessos, contatos, peixes, perdas e o que passou perto. Guardada em S.saida
 // Quem volta mais de 4 horas depois começa outra.
 // {e,s lugar  d última vez (relógio de verdade)  t segundos jogados  n arremessos  c contatos  p peixes [id,kg,solto]  f perdas [id,kg,motivo,causa,visto]  v acontecimentos  m moedas  q {condição:[arremessos,contatos]}}
 const nova=(e,s,m)=>({e:e|0,s:s|0,t:0,n:0,c:0,p:[],f:[],v:[],m:m|0,q:{},d:Date.now()});
 function conserta(o){if(!o||typeof o!='object'||!isFinite(o.e+o.t+o.n+o.c)||![o.p,o.f,o.v].every(Array.isArray)||!o.q||typeof o.q!='object')return null;const id=x=>Array.isArray(x)&&SP[x[0]]&&isFinite(x[1]);o.p=o.p.filter(id).slice(-40);o.f=o.f.filter(id).slice(-20);o.v=o.v.filter(x=>typeof x=='string').slice(-12);for(const k in o.q)if(!Array.isArray(o.q[k])||!isFinite(o.q[k][0]+o.q[k][1]))delete o.q[k];o.e=ENVS[o.e]?o.e|0:0;o.s|=0;o.d=+o.d||0;return o}
 // condição em que a isca caiu: maré, isca e luz
 const MARE=['a maré parada','a maré enchendo','a maré vazando'],chave=(mare,isca,noite)=>[mare,isca,noite?1:0].join();
 let ult='';
 function lance(o,mare,isca,noite){conta('lance');if(!o)return;ult=chave(mare,isca,noite);o.n++;(o.q[ult]=o.q[ult]||[0,0])[0]++}
 function contato(o){conta('contato');if(!o)return;o.c++;if(o.q[ult])o.q[ult][1]++}
 // depois de uma perda dura o respiro é maior: dá tempo de olhar a linha
 function perdeu(o,id,kg,m,causa,visto){conta('perdeu',{id,kg,m});A.dura=Math.max(A.dura,RESP.fuga);if(o){o.f.push([id,kg,m,causa||'',visto?1:0]);if(o.f.length>20)o.f.shift()}}
 function pegou(o,id,kg){conta('pegou',{id,kg});if(o){o.p.push([id,kg,0]);if(o.p.length>40)o.p.shift()}}
 function soltou(o,id){if(!o)return;for(let i=o.p.length-1;i>=0;i--)if(o.p[i][0]==id&&!o.p[i][2]){o.p[i][2]=1;return}}
 function viu(o,id){conta('viu',{id,fase:A.fase});if(o&&!o.v.includes(id)){o.v.push(id);if(o.v.length>12)o.v.shift()}}

 // ---------- A próxima pista ----------
 // Só o que aconteceu mesmo. Sem perda e sem arremesso não há o que dizer, e aí não diz nada
 const DICA={frouxa:'Quando a linha calar, ele pode estar vindo para o barco: recolha a sobra antes de achar que acabou.',fraca:'A fisgada pegou só na beirada. Um puxão mais firme segura melhor.',forte:'O puxão foi forte demais para a boca dele. Mais curto da próxima vez.',vermelho:'A força ficou acima do verde tempo demais. Freio um pouco mais solto aguenta mais.',travado:'Ele para e pesa de vez em quando. Nessa hora a mão firme ganha; a manivela espera ele largar.',toco:'A linha ralou em pedra ou raiz. Mudar o barco de lado antes de insistir abre outro ângulo.',casco:'Ele passou por baixo do barco. A vara do lado em que ele sai tira a linha do casco.',freio:'A linha gastou de recolher enquanto ele corria. Deixe a corrida acabar.',manivela:'A manivela forçada gastou a linha. Levante a vara e recolha na descida.',limite:'A linha trabalhou perto do limite por tempo demais. Freio mais solto e paciência.',dente:'O dente cortou a linha. Existe ponta de aço para isso.'},
  MOT={roubado:'Um tubarão ficou com ele. Perto de tubarão, briga curta.',cabeca:'Um tubarão ficou com ele. Perto de tubarão, briga curta.',orca:'Uma orca ficou com ele. Elas só pegam perto da superfície.',orcacabeca:'Uma orca ficou com ele. Elas só pegam perto da superfície.',raiz:'Ele chegou na estrutura. Freio firme no começo segura a cabeça dele do lado de fora.',salto:'Ele estourou a linha no salto. Vara baixa na hora do pulo.',acabou:'Ele levou a linha toda. Ou freio mais firme, ou linha mais forte.',cortou:'O dente cortou a linha. Existe ponta de aço para isso.'};
 const isca=k=>BAITS[k]?BAITS[k].n.toLowerCase():'essa isca';
 function pista(o){if(!o)return'';const f=o.f[o.f.length-1];if(f){const d=DICA[f[3]]||MOT[f[2]];if(d)return d}
  const L=Object.entries(o.q).map(([k,v])=>[...k.split(','),...v]);if(!L.length)return'';
  const bom=L.filter(l=>l[4]>1).sort((a,b)=>b[4]/b[3]-a[4]/a[3])[0];if(bom)return'Deu certo com '+isca(bom[1])+' e '+MARE[bom[0]]+(+bom[2]?', à noite':'')+': '+bom[4]+' contatos em '+bom[3]+(bom[3]>1?' arremessos.':' arremesso.');
  const nada=L.filter(l=>!l[4]).sort((a,b)=>b[3]-a[3])[0];if(nada&&nada[3]>3){const m=new Set(L.map(l=>+l[0])),b=new Set(L.map(l=>l[1]));
   return nada[3]+' arremessos com '+isca(nada[1])+' e '+MARE[nada[0]]+', e nada tocou. '+(!m.has(1)||!m.has(2)?'Falta ver com '+MARE[!m.has(1)?1:2]+'.':b.size<2?'Falta ver com outra isca.':'Falta ver outra profundidade ou outro lugar.')}
  return''}
 // resumo curto. lugar: nome; kgT: como o jogo escreve peso
 function resumo(o,lugar,kgT){if(!o)return[];const l=[],n=o.p.length,min=Math.round(o.t/60);l.push((lugar?lugar+'. ':'')+(min<1?'Menos de um minuto':min+(min>1?' minutos':' minuto'))+' de pesca.');
  if(n){const g=o.p.reduce((a,b)=>b[1]>a[1]?b:a),s=o.p.filter(p=>p[2]).length;l.push((n>1?n+' peixes no barco. O maior: ':'Um peixe no barco: ')+SP[g[0]].n.toLowerCase()+' de '+kgT(g[1])+'.'+(s?' '+(s==n?n>1?'Todos voltaram':'Ele voltou':s>1?s+' voltaram':'Um voltou')+' para a água.':''))}else l.push(o.n?o.c?'Nenhum peixe no barco desta vez, mas a isca foi tocada '+(o.c>1?o.c+' vezes.':'uma vez.'):'Nenhum peixe desta vez.':'A linha não foi para a água. Também vale.');
  const f=o.f[o.f.length-1];if(f)l.push((o.f.length>1?o.f.length+' escaparam. O último: ':'Escapou: ')+(f[4]?SP[f[0]].n.toLowerCase()+' de uns '+kgT(f[1]):'um que não deu para ver')+'. Continua por lá.');return l}
 return{passo,livre,zera,agiu(){A.agiu=true;A.quieto=0},get folga(){return A.fase=='livre'},get cheio(){return A.fase!='livre'},get parado(){return A.quieto>=PARADO},get fase(){return A.fase},get A(){return A},
  get vezes(){return INT[int].k},get int(){return int},set int(v){int=INT[v]?v|0:0},get teto(){return teto},set teto(v){teto=TAM[v]===undefined?'':v},get fixo(){return fixo},set fixo(v){fixo=v?1:0},set ao(f){ao=f},INT,RESP,PARADO,nova,conserta,lance,contato,perdeu,pegou,soltou,viu,pista,resumo,MARE}})();
