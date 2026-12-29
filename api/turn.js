// Função da Vercel: entrega um passe temporário do servidor intermediário (TURN) da Cloudflare.
// A chave verdadeira fica só nas variáveis de ambiente da Vercel, TURN_KEY_ID e TURN_KEY_API_TOKEN. Nunca no código.
// Sem elas, responde uma lista vazia e o jogo segue só com rede local e internet direta.
const HORAS=6;
module.exports=async(req,res)=>{
 const h=req.headers||{},site=h['sec-fetch-site'],id=process.env.TURN_KEY_ID,chave=process.env.TURN_KEY_API_TOKEN;
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');
 const diz=(c,o)=>{res.statusCode=c;res.end(JSON.stringify(o))};
 // só para as páginas do próprio jogo: atrapalha quem quiser gastar a cota em outro site
 let de='';try{de=new URL(h.referer).host}catch(e){}
 if(req.method!='GET')return diz(405,{erro:'só GET'});
 if(site?site!='same-origin':de!=h.host)return diz(403,{erro:'só para o jogo'});
 if(!id||!chave)return diz(200,{iceServers:[],horas:0});
 try{
  const r=await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/'+encodeURIComponent(id)+'/credentials/generate-ice-servers',{method:'POST',headers:{Authorization:'Bearer '+chave,'Content-Type':'application/json'},body:JSON.stringify({ttl:HORAS*3600}),signal:AbortSignal.timeout(5000)});
  if(!r.ok){console.error('TURN: a Cloudflare respondeu',r.status);return diz(502,{erro:'intermediário indisponível'})}
  const j=await r.json(),l=[].concat(j.iceServers||[]).filter(s=>s&&s.username&&s.credential);
  diz(200,{iceServers:l,horas:HORAS})}
 catch(e){console.error('TURN:',e.name);diz(502,{erro:'intermediário indisponível'})}};
