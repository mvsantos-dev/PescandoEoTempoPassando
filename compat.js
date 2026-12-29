// Aviso na tela inicial quando o navegador da TV não dá conta do jogo.
// Escrito em JavaScript antigo de propósito: precisa rodar justamente onde o resto não roda.
(function(){
 var jogo=true,gl=true,rtc=true,m;
 try{jogo=typeof G=='object'&&typeof FP=='object';if(jogo)gl=!!FP.ok}catch(e){jogo=false}
 try{rtc=!Remoto.falta()}catch(e){rtc=!!window.RTCPeerConnection}
 if(jogo&&gl&&rtc)return;
 if(!jogo)m='<b>Este navegador é antigo demais para o jogo.</b><br>Abra num notebook ligado na TV pelo cabo HDMI, com Chrome, Edge ou Safari atualizado.';
 else{m='';
  if(!gl)m+='<b>A primeira pessoa não abriu nesta TV.</b><br>O jogo abre na vista de lado. O celular funciona com o botão e com o movimento de arremessar e fisgar.<br>';
  if(!rtc)m+='<b>Este navegador não tem WebRTC.</b><br>O celular não consegue se conectar.<br>';
  m+='Para jogar com tudo, use um notebook ligado na TV pelo cabo HDMI.';
  if(!gl)try{var i=FP.info();m+='<br><small style="font-size:18px">'+String(i.porque+' | '+i.gpu+' | '+navigator.userAgent).replace(/[<&]/g,'')+'</small>'}catch(e){}}
 var d=document.createElement('div'),s=document.getElementById('start');
 d.id='compat';d.setAttribute('role','alert');d.innerHTML='<span>'+m+'</span>';
 d.style.cssText='display:block;max-width:760px;margin:0 auto;padding:12px 18px;background:#ffd23f;color:#17323a;font-size:24px;line-height:1.3;text-align:center;border:3px solid #17323a';
 if(s)s.insertBefore(d,s.lastElementChild)})();
