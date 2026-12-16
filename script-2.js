
      /* ===== Teste de mercado: Firebase Analytics + feedback (opcional, nunca bloqueia o jogo) ===== */
      (function(){
      // Preencha estes links (Google Forms, Tally, etc.). Se ficarem vazios, o botão correspondente some.
      var FEEDBACK_URL='';   // ex.: 'https://forms.gle/seuFormularioDeFeedback'
      var WAITLIST_URL='';   // ex.: 'https://forms.gle/seuFormularioDeListaDeEspera'
      // Só necessário fora do Firebase Hosting. No Hosting a configuração é lida sozinha.
      var FIREBASE_CONFIG=null; // ex.: {apiKey:'...',authDomain:'...',projectId:'...',appId:'...',measurementId:'G-XXXX'}

      var queue=[],fa=null;
      function track(n,p){try{if(fa)fa.logEvent(n,p||{});else if(queue.length<50)queue.push([n,p||{}])}catch(e){}}
      window.npTrack=track;

      function loadScript(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
      function getConfig(){
        if(FIREBASE_CONFIG)return Promise.resolve(FIREBASE_CONFIG);
        return fetch('/__/firebase/init.json').then(function(r){if(!r.ok)throw 0;return r.json()});
      }
      getConfig().then(function(cfg){
        if(!cfg||!cfg.measurementId)throw 0;
        var v='10.12.2',b='https://www.gstatic.com/firebasejs/'+v+'/';
        return loadScript(b+'firebase-app-compat.js').then(function(){return loadScript(b+'firebase-analytics-compat.js')}).then(function(){
          firebase.initializeApp(cfg);fa=firebase.analytics();
          queue.splice(0).forEach(function(q){fa.logEvent(q[0],q[1])});
        });
      }).catch(function(){queue.length=0}); // sem Firebase (arquivo local, bloqueador de anúncios): o jogo segue normal

      // Eventos do jogo, sem mexer no código original
      function wrap(name,fn){try{var o=window[name];if(typeof o!=='function')return;window[name]=function(){try{fn.apply(null,arguments)}catch(e){}return o.apply(this,arguments)}}catch(e){}}
      function plain(t){return String(t).replace(/<[^>]*>/g,'').slice(0,60)}
      wrap('startStage',function(){track('battle_start',{mode:S.tw?'torre':'historia',floor:S.tw?S.fl:S.st})});
      wrap('pickReg',function(i,c){track('city_select',{region:i,city:c})});
      wrap('ov',function(t){track('dialog',{title:plain(t)})});
      wrap('choice',function(t){track('dialog',{title:plain(t)})});

      // Botão flutuante de feedback
      var css=document.createElement('style');
      css.textContent='#npfb{position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:12;font-size:14px;min-height:40px;padding:6px 12px;background:var(--pn);opacity:1;border:1px solid var(--ou);box-shadow:0 2px 8px rgba(0,0,0,.5)}'+
      '#npd{position:fixed;inset:0;background:rgba(0,0,0,.7);display:none;align-items:center;justify-content:center;padding:16px;z-index:20}'+
      '#npd>div{background:var(--pn);color:var(--tx);border:1px solid var(--ou);max-width:420px;width:100%;padding:18px}'+
      '#npd h2{margin:0 0 8px;font-size:20px;color:var(--ou)}#npd p{margin:0 0 10px}#npd button,#npd a.b{display:block;width:100%;margin:0 0 8px;text-align:center;text-decoration:none;color:var(--tx);border:1px solid var(--ou);padding:9px 8px;min-height:42px;font:14px Cinzel,Georgia,serif;background:transparent;cursor:pointer;box-sizing:border-box}'+
      '#npd a.b:hover{background:var(--ou);color:#15110a}#npd .r{display:grid;grid-template-columns:1fr 1fr;gap:8px}#npd .r button{margin:0}#npd small{color:var(--mt);font-size:12px}';
      document.head.appendChild(css);

      var btn=document.createElement('button');btn.id='npfb';btn.textContent='💬 Feedback';btn.setAttribute('aria-label','Enviar feedback sobre o jogo');
      var dlg=document.createElement('div');dlg.id='npd';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');
      function close(){dlg.style.display='none';btn.focus()}
      function open(){
        track('feedback_open');
        var h='<div><h2>Está curtindo?</h2><p>Esta é uma versão de testes. Sua opinião ajuda a decidir os próximos passos do jogo.</p>'+
          '<div class="r"><button data-r="up">👍 Gostei</button><button data-r="down">👎 Não gostei</button></div><p id="npm" style="margin:8px 0;color:var(--mt)"></p>';
        if(FEEDBACK_URL)h+='<a class="b" id="npf" target="_blank" rel="noopener" href="'+FEEDBACK_URL+'">Escrever um feedback</a>';
        if(WAITLIST_URL)h+='<a class="b" id="npw" target="_blank" rel="noopener" href="'+WAITLIST_URL+'">Quero ser avisado da versão completa</a>';
        h+='<button id="npx">Fechar</button><small>Coletamos dados anônimos de uso (como fases jogadas) para melhorar o jogo.</small></div>';
        dlg.innerHTML=h;dlg.style.display='flex';
        dlg.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){track('rating',{value:b.dataset.r});dlg.querySelector('#npm').textContent='Obrigado!'}});
        var f=dlg.querySelector('#npf'),w=dlg.querySelector('#npw');
        if(f)f.onclick=function(){track('feedback_click')};
        if(w)w.onclick=function(){track('waitlist_click')};
        dlg.querySelector('#npx').onclick=close;dlg.querySelector('#npx').focus();
      }
      btn.onclick=open;
      dlg.onclick=function(e){if(e.target===dlg)close()};
      addEventListener('keydown',function(e){if(e.key==='Escape'&&dlg.style.display==='flex')close()});
      document.body.appendChild(btn);document.body.appendChild(dlg);
      })();
    