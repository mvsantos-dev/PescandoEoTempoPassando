// Confere o ritmo da pescaria (ritmo.js): node testes/ritmo.js. Não desenha nada; cerca de 2 s.
// Pessoas de mentira fazem as três saídas prontas em duas versões: 1, convites a cada 5 minutos haja o que houver; 2, o mesmo convite espera a pessoa acabar.
// Mede o que docs/ritmo-emocional.md pede e dá para medir sem gente. Se foi bom, só gente responde: docs/teste-ritmo.md.
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../';let ruim=0;const ok=(n,c,x='')=>{console.log((c?'ok    ':'ERRO  ')+n,x);if(!c)ruim++};
let R=77;const sorte=()=>{R=(R+0x6D2B79F5)|0;let t=Math.imul(R^R>>>15,1|R);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rd=(a,b)=>a+sorte()*(b-a);
const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=sorte;const c=vm.createContext({console,Math:M,module:undefined});
for(const f of['dados.js','especies.js','eventos.js','ritmo.js'])vm.runInContext(fs.readFileSync(D+f,'utf8').replace(/if\(typeof module[^\n]*/,'')+(f=='especies.js'?'\nfor(const f of FISH)SP[f.id]=f;':''),c,{filename:f});
const RI=vm.runInContext('RITMO',c),EV=vm.runInContext('EVENTOS',c),SP=vm.runInContext('SP',c);

// ---------- As fases ----------
const h=.25,anda=(s,q)=>{for(let t=0;t<s;t+=h)RI.passo(h,q)};
RI.zera();ok('começa livre',RI.livre('g')&&RI.folga);
anda(3,{peixe:true});ok('peixe na linha: nada começa e o intervalo não corre',!RI.livre('p')&&!RI.folga&&RI.fase=='peixe');
anda(5,{});ok('acabou o peixe e a pessoa ainda não fez nada: continua em paz',!RI.livre('p')&&RI.fase=='respiro');RI.agiu();anda(.5,{});ok('voltou a agir: livre de novo',RI.livre('g'));
anda(8,{emerg:true});RI.agiu();anda(6,{});ok('depois da emergência, o respiro dura mais',!RI.livre('p'));anda(20,{});RI.agiu();anda(.5,{});ok('e acaba',RI.livre('g'));
RI.agiu();anda(30,{peixe:true});RI.perdeu(null,'robalo',3,'raiz','',1);anda(1,{});RI.agiu();anda(6,{});ok('perdeu um peixe bom: tempo de olhar a linha',!RI.livre('p'));anda(8,{});ok('depois segue',RI.livre('p'));
RI.zera();anda(130,{});ok('quem fica parado olhando não é incomodado por coisa grande, mas ainda vê bicho pequeno',RI.livre('p')&&!RI.livre('m')&&!RI.livre('g'));RI.agiu();ok('mexeu, volta',RI.livre('g'));
RI.zera();for(let i=0;i<8;i++){anda(40,{linha:true});RI.agiu()}ok('esperar com a linha na água é pescar, não é estar parado',RI.livre('g'));
RI.zera();RI.teto='p';ok('Café no mangue: nada grande',RI.livre('p')&&!RI.livre('m'));RI.teto='';
RI.zera();anda(200,{tela:true});ok('com um menu aberto o tempo não conta',RI.livre('g')&&RI.A.quieto==0);
ok('a intenção muda só a frequência',RI.INT.length==4&&RI.INT.every(i=>i.k>0&&i.n&&i.x));

// ---------- O diretor com o ritmo ----------
// uma pescaria: arremessa, espera, briga, olha o peixe, descansa. Emergência: água no barco de tempos em tempos, em mar aberto
function pescaria(min,q){RI.zera();RI.fixo=q.fixo||0;RI.int=q.int||0;RI.teto=q.teto||'';const d=EV.diretor(sorte),X={dois:0,urg:0,sobre:0,conv:[],briga:0,g:[],rec:[],em:[]},m=min*60;let fase='idle',t1=rd(3,8),em=0,prox=q.emerg?rd(400,900):1e9,fx=0,cv=0,fimE=-1;
 for(let t=0;t<m;t+=h){if((t1-=h)<0){const f={idle:['linha',rd(20,70)],linha:sorte()<.6?['peixe',rd(18,75)]:['idle',rd(3,12)],peixe:['mao',rd(5,14)],mao:['idle',rd(4,20)]}[fase];if(fase=='mao'||fase=='idle')RI.agiu();if(f[0]=='linha'||f[0]=='idle')RI.agiu();fase=f[0];t1=f[1]}
  if((prox-=h)<0&&em<=0){em=rd(30,70);prox=rd(700,1500)}if(em>0&&(em-=h)<=0){X.em.push(t);fimE=t}
  const pe=fase=='peixe'||fase=='mao',eme=em>0;RI.passo(h,{peixe:pe,emerg:eme,linha:fase=='linha',anda:false,tela:false});if(fimE>=0&&!eme&&RI.fase=='livre'){X.rec.push(t-fimE);fimE=-1}
  // convite que pede resposta: 25 s de atenção
  if(cv>0)cv-=h;if(!q.teto&&t>=(fx+1)*300&&(q.fixo||RI.livre('m'))){fx++;cv=25;X.conv.push(t);if(pe||eme)X.briga++}
  const u=(pe?1:0)+(eme?1:0)+(cv>0?1:0);if(u)X.urg+=h;if(u>1)X.sobre+=h;if(cv>0&&(pe||eme))X.cs=(X.cs||0)+h;
  const cx={env:q.env||0,hora:(9+t/330*24)%24,mes:8,vento:5,chuva:0,nuvem:.3,umid:.7,instavel:0,mar:.5,prof:q.env?60:9,corrente:.4,agua:25,lua:.4,vaza:true,canal:false,barra:false,aberto:true,briga:fase=='peixe',ocupado:false,catches:20};
  const cy=q.fixo?cx:{...cx,folga:RI.folga,vezes:RI.vezes,cabe:RI.livre},n=d.passo(h,cy);if(n&&n.id!='tubarao-rouba-peixe-fisgado'){(X[n.d.tam]=X[n.d.tam]||[]).push(t);if(n.d.tam!='p'&&(pe||eme))X.dir=(X.dir||0)+1}}
 RI.fixo=0;RI.int=0;RI.teto='';return X}
const SA=[['Café no mangue',12,{teto:'p'}],['O peixe perto das pedras',30,{}],['A última janela antes da frente',60,{env:5,emerg:1}]],soma=(l,k)=>l.reduce((a,x)=>a+(x[k]||0),0),N=40;
console.log('\nSobreposição: segundos com duas coisas urgentes ao mesmo tempo, por hora de pesca');
for(const[n,min,q]of SA){const a=[],b=[];for(let i=0;i<N;i++){a.push(pescaria(min,{...q,fixo:1}));b.push(pescaria(min,q))}const H=N*min/60,s=l=>soma(l,'sobre')/H,z=l=>soma(l,'cs')/H,cv=l=>l.reduce((x,y)=>x+y.conv.length,0)/N;
 console.log('      '+n.padEnd(34)+'versão 1: '+s(a).toFixed(0)+' s   versão 2: '+s(b).toFixed(0)+' s   (por causa de convite: '+z(a).toFixed(0)+' e '+z(b).toFixed(0)+')   convites por saída: '+cv(a).toFixed(1)+' e '+cv(b).toFixed(1));
 if(!q.teto){ok('  a espera corta pela metade ou mais a sobreposição que vem de convite',z(b)<=z(a)*.5&&s(b)<s(a));ok('  e a pessoa recebe quase os mesmos convites',cv(b)>=cv(a)*.85);ok('  nenhum convite no meio de peixe ou emergência',soma(b,'briga')==0&&soma(a,'briga')>0,'na versão 1: '+soma(a,'briga'))}else ok('  nenhum convite que pede resposta',cv(b)==0);
 if(q.emerg){const r=b.flatMap(x=>x.rec).sort((x,y)=>x-y);ok('  recuperação depois de uma emergência: 20 s ou mais, quase sempre menos de 3 min',r.length>20&&r[0]>=20&&r[r.length>>1]<180,'de '+(r[0]||0).toFixed(0)+' s, mediana '+(r[r.length>>1]||0).toFixed(0)+' s em '+r.length)}}
// o jogo aberto não pode ficar vazio por causa da espera
{const T=k=>{let p=0,m=0;for(let i=0;i<30;i++){const x=pescaria(60,{env:5,...k});p+=(x.p||[]).length;m+=(x.m||[]).length+(x.g||[]).length;}return[p/30,m/30]},a=T({fixo:1}),b=T({}),t=T({int:1}),v=T({int:3});console.log('\nAcontecimentos por hora em mar aberto (pequenos, médios e grandes)');
 for(const[n,x]of[['sem o ritmo',a],['com o ritmo',b],['plano Tranquila',t],['plano Aventura',v]])console.log('      '+n.padEnd(18)+x.map(y=>y.toFixed(1)).join(', '));
 const s=x=>x[0]+x[1];ok('com o ritmo o mar continua vivo (metade ou mais)',s(b)>=s(a)*.5);ok('Tranquila tem menos, Aventura tem mais',s(t)<s(b)*.75&&s(v)>s(b)*1.1)}

// ---------- A saída contada ----------
{const id=k=>k in SP?k:Object.keys(SP)[0],r=id('robalo'),o=RI.nova(0,1,50);ok('sem nada: não inventa pista',RI.pista(o)===''&&RI.resumo(o,'Rocio',k=>k+' kg').length>=1);
 for(let i=0;i<5;i++)RI.lance(o,0,'minhoca',0);ok('sem contato: diz o que falta ver',/Falta ver/.test(RI.pista(o)),RI.pista(o));RI.lance(o,1,'minhoca',0);RI.contato(o);RI.contato(o);ok('com contato: diz o que deu certo',/Deu certo/.test(RI.pista(o)),RI.pista(o));
 RI.perdeu(o,r,3,'solto','frouxa',0);ok('com perda: fala da perda',RI.pista(o).length>20,RI.pista(o));ok('peixe que ninguém viu não ganha nome',!RI.resumo(o,'',k=>k+' kg').join(' ').toLowerCase().includes(SP[r].n.toLowerCase()));
 RI.pegou(o,r,2.4);RI.soltou(o,r);const t=RI.resumo(o,'Rocio',k=>k+' kg').join(' ');ok('resumo com peixe solto',t.includes(SP[r].n.toLowerCase()),t);ok('save estragado não derruba',[null,5,{},{e:0},{e:0,s:0,t:0,n:0,c:0,p:1,f:[],v:[],q:{}}].every(x=>RI.conserta(x)===null)&&!!RI.conserta(JSON.parse(JSON.stringify(o))))}
console.log(ruim?'\n'+ruim+' erro(s)':'\nTudo certo.');process.exit(ruim?1:0);
