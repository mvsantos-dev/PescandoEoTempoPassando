// Vida marinha no jogo (VIDA): fama e regiões, cota por saída, o que se vende e o que se solta, álbum e lista de lugares.
// As espécies em si estão em especies.js.
const VIDA=(()=>{
 // do mais perto ao mais longe. Lago e rio são passeio de água doce, fora das 12 regiões
 const ORDEM=[0,1,2,3,7,4,5,8,9,10,11,12,13,17,14,6,15,16];
 const pode=i=>{const e=ENVS[i];return S.boat>=e.boat&&(e.fama?S.fama>=e.fama:S.lv>=e.lv)};
 const falta=i=>{const e=ENVS[i],o=[];if(e.fama&&S.fama<e.fama)o.push('fama '+e.fama+' (você tem '+fmt(S.fama)+')');if(!e.fama&&S.lv<e.lv)o.push('nível '+e.lv);if(S.boat<e.boat)o.push('o barco '+BOATS[e.boat].n);return o.length?'Precisa de '+o.join(' e de ').replace('de o ','do ')+'.':''};
 const grau=()=>Math.min(6,Math.round(ORDEM.indexOf(S.env)*(S.env<4?1:.62)+(S.env<4?0:1.4)));
 // save de antes da fama: quem já podia ir a um lugar pelo nível continua podendo
 const herda=s=>Math.max(s.lv>=13?1400:s.lv>=10?230:s.lv>=7?115:s.lv>=3?42:0,Object.keys(s.album||{}).length*4);
 function conserta(s,o){
  for(const[v,g]of Object.entries(ESPECIES.GIGANTE))if(s.album[v]&&!s.visto[g])s.visto[g]={n:s.album[v].n};
  if(!isFinite(o.fama)&&(s.lines.includes(5)||s.boats.includes(4)))s.gear.fundo=1;           // quem já pescava no abismo já tinha o equipamento
  s.miss=s.miss.filter(m=>m&&(m.t!='sp'||SP[m.id]&&SP[m.id].modo=='pesca'));s.bcap=clamp(s.bcap|0,0,4);if(s.cota&&(typeof s.cota!='object'||!s.cota.l))s.cota=null}

 // ---------- Fama ----------
 const NOVA=[8,11,16,26,40];                                      // ajuste do jogo: fama por espécie nova, da comum à lendária
 function ganha(n){if(!(n>0))return 0;n=Math.round(n);const a=S.fama;S.fama+=n;const l=ORDEM.filter(i=>ENVS[i].fama>a&&ENVS[i].fama<=S.fama);if(l.length)toast('Sua fama chegou longe: '+l.map(i=>ENVS[i].n).join(' e ')+(S.boat<ENVS[l[0]].boat?', quando você tiver o barco '+BOATS[ENVS[l[0]].boat].n:'')+'.','hot');return n}
 const dia=()=>Math.floor((CLIMA.agora||0)/24);
 const cheia=sp=>!!(sp.cota&&S.cota&&S.cota.d==dia()&&S.cota.l[sp.id]);
 // o que acontece com quem subiu ao barco. solta: só mede e devolve
 function destino(sp){if(sp.modo=='solta')return{solta:1,fama:5*(sp.r+1),txt:'No jogo ela é de pegar e soltar: mede, fotografa e devolve. Rende fama, não dinheiro.'};if(cheia(sp))return{solta:1,fama:3,txt:'Espécie vulnerável: só uma por saída. Esta volta para a água.'};return{solta:0,fama:0,txt:sp.cota?'Espécie vulnerável: só uma por saída.':''}}
 const guardou=sp=>{if(!sp.cota)return;if(!S.cota||S.cota.d!=dia())S.cota={d:dia(),l:{}};S.cota.l[sp.id]=1};
 // anota no álbum. Devolve se é nova, se é recorde e a fama que rendeu
 function registra(sp,k,q,sh){const A=S.album[sp.id],st=stars(q),neu=!A,rec=!!A&&k>A.k,cm=sp.cm?Math.round(ESPECIES.q?ESPECIES.cm(sp,q):0):0,novo=!A||k>A.k;
  S.album[sp.id]={n:(A?A.n:0)+1,k:Math.max(k,A?A.k:0),s:Math.max(st,A?A.s:0),g:(A&&A.g)||sh||false,...(novo?{c:cm,l:lugar(),h:+S.hour.toFixed(1),d:Date.now()}:{c:A.c,l:A.l,h:A.h,d:A.d})};
  return{neu,rec,st,fama:ganha((neu?NOVA[sp.r]:1)+(st==3?4*(sp.r+1):0)+(rec?2:0))}}
 const lugar=()=>S.env?ENVS[S.env].n:MARGEM.on?MARGEM.nome():SPOTS[S.spot].n;
 // viu de perto ou fotografou: entra no álbum sem encostar no bicho
 function avistou(id,foto){const v=S.visto[id],nova=!v;S.visto[id]={n:(v?v.n:0)+1,l:v&&v.l||lugar(),h:v&&v.h!=null?v.h:+S.hour.toFixed(1),d:v&&v.d||Date.now(),f:v&&v.f||foto?1:0};if(nova)ganha(30);return nova}
 const sabe=sp=>!!(S.album[sp.id]||S.visto[sp.id]);

 // ---------- Lista de lugares ----------
 function lugares(B){const um=i=>{const e=ENVS[i],c=mk(64,40),x=c.getContext('2d');x.fillStyle='#bfe6f4';x.fillRect(0,0,64,22);x.drawImage(farScene(e,64,40),0,-18);for(let y=0;y<18;y++){x.fillStyle=mix(e.w[0],e.w[1],y/18);x.fillRect(0,22+y,64,1)}
   const l=FISH.filter(f=>f.es.includes(i)),p=l.filter(f=>f.e==i&&f.tipo=='p'&&f.r<3),f=p[(i*7+3)%p.length]||l[0],sp=sprite(f,24)[0].cv;x.drawImage(sabe(f)?sp:silhouette(sp,'#dff0ee'),32-sp.width/2|0,31-sp.height/2|0);
   const ok=pode(i),q=falta(i);row(show(c,innerWidth<560?1.6:2),'<b>'+e.n+'</b><p>'+e.txt+'</p><p>'+l.filter(sabe).length+' de '+l.length+' espécies'+(S.clean[e.id]?', limpeza '+S.clean[e.id]+'/10':'')+(q?'. '+q:'')+'</p>',i==S.env?'Você está aqui':ok?'Navegar':'Bloqueado',()=>travel(i,0),i==S.env||!ok,i==S.env,ok)};
  B.append(el('p','','Sua fama: <b>'+fmt(S.fama)+'</b>. Espécie nova, troféu, peixe devolvido e bicho grande visto de perto aumentam a fama. Fama e barco abrem os lugares, nesta ordem.'));
  REGIOES.forEach((r,n)=>{B.append(el('p','','<b>'+(n+1)+'. '+r.n+'</b>'));r.envs.forEach(um)});B.append(el('p','','<b>Água doce</b>'));[2,3].forEach(um)}

 // ---------- Álbum ----------
 const m1=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:v<20?1:0}),cmT=v=>v>=100?(v/100).toLocaleString('pt-BR',{maximumFractionDigits:2})+' m':m1(v)+' cm',est=(sp,k)=>sp.est&&sp.est.includes(k)?' (estimado)':'';
 const hT=h=>String(Math.floor(h)).padStart(2,'0')+'h',dT=d=>new Date(d).toLocaleDateString('pt-BR');
 const MODO={solta:'Pegar e soltar: rende fama.',armadilha:'Só no covo.',coleta:'Catada na mão, na maré baixa.',observar:'Só para observar.'};
 function fundura(sp){if(!sp.pr)return'';const[a,b,u,w]=sp.pr,i=u??a,j=w??b;return i==null&&j==null?'':' Fundura: '+(i==null?'até '+fmt(j)+' m':j==null?'a partir de '+fmt(i)+' m':fmt(i)+' a '+fmt(j)+' m')+'.'}
 let sel=null;
 function info(sp){const a=S.album[sp.id],v=S.visto[sp.id],k=a||v,d=el('div','info'),cd={n:'Só aparece à noite.',d:'Só aparece de dia.',c:'Só aparece quando chove.'}[sp.c]||'',f=ESPECIES.faixa(sp,sp.e),mid=(f[0]+f[1])/2;
  d.innerHTML='<b>'+(k?sp.n:'Espécie desconhecida')+'</b> <span class="tag r'+sp.r+'">'+RAR[sp.r]+'</span>'+(k?(sp.ci?'<p><i>'+sp.ci+'</i></p>':'')+'<p>'+sp.f+'</p>':'')+
   (a?'<p>Pescados: '+a.n+'. Recorde: '+(a.c?cmT(a.c)+', ':'')+kgT(a.k)+', '+a.s+(a.s>1?' estrelas':' estrela')+(a.g?'. Versão dourada encontrada!':'')+(a.l?'. '+a.l+', '+hT(a.h)+', em '+dT(a.d):'')+'.</p>':v?'<p>Visto '+v.n+(v.n>1?' vezes':' vez')+(v.l?'. Primeira vez: '+v.l+', '+hT(v.h)+', em '+dT(v.d):'')+'.</p>':'')+
   (k&&sp.cm?'<p>Comum: '+cmT(sp.cm[0])+est(sp,'comum_cm')+'. Máximo: '+cmT(sp.cm[1])+est(sp,'max_cm')+', '+kgT(sp.kgs[1])+est(sp,'max_kg')+'.'+fundura(sp)+'</p>':'')+
   (k&&sp.modo!='observar'&&sp.modo!='coleta'?'<p>Iscas: '+sp.b.map(k=>BAITS[k].n.toLowerCase()).join(', ')+'.</p>':'')+
   '<p>'+(sp.amb?'Onde vive: '+sp.amb+'. ':'Vive '+(mid<.35?'perto da superfície':mid<.65?'a meia profundidade':'perto do fundo')+'. ')+cd+' '+(MODO[sp.modo]||'')+(sp.cota?' Uma por saída.':'')+(sp.fundo?' Pede equipamento de mar profundo.':'')+'</p>';return d}
 function grade(B,list,sabe,arte,nome){const g=el('div','grid');list.forEach(f=>{const k=sabe(f),b=el('button',f==sel?'sel':''),s=arte(f);b.append(show(k?s:silhouette(s,'#6f938d'),2),el('span','',k?nome(f):'???'));b.firstChild.style.maxWidth='100%';b.firstChild.style.height='auto';b.onclick=()=>{sel=f;SND.click();render()};g.append(b)});B.append(g)}
 const DOCE=12;
 function album(B,ti){const b=ESPECIES.base;ti.textContent='Álbum: '+b.filter(sabe).length+' de '+b.length;if(!(tab.album<=DOCE+2))tab.album=0;const abas=REGIOES.map((r,i)=>[i,r.n]);abas.push([DOCE,'Água doce e extras']);if(typeof BICHO!='undefined')abas.push([DOCE+1,'Gigantes']);if(typeof EVENTOS!='undefined')abas.push([DOCE+2,'Acontecimentos']);
  tabs(abas,tab.album,v=>{tab.album=v;sel=null});if(tab.album>DOCE){(tab.album==DOCE+1?BICHO:EVENTOS).album(B);return}
  const list=tab.album==DOCE?ESPECIES.extra.filter(f=>!f.gigante):ESPECIES.da(tab.album);if(!list.includes(sel))sel=list.find(sabe)||list[0];B.append(info(sel),el('p','',list.filter(sabe).length+' de '+list.length+' nesta parte.'));grade(B,list,sabe,f=>sprite(f,Math.min(40,24+f.L*.25))[0].cv,f=>f.n)}
 return{ORDEM,pode,falta,grau,herda,conserta,ganha,destino,guardou,cheia,registra,avistou,sabe,lugar,dia,lugares,album,grade,info,cmT,hT,dT,get sel(){return sel},set sel(v){sel=v}};
})();
