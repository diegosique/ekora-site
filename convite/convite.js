'use strict';
(() => {
  const texts = {
    pt_BR: ['pt-BR','Convite para a aventura','Um amigo espera por você.','Instale o EKORA pela Google Play. Seu convite será lido quando você abrir o jogo.','Instalar pela Google Play','Já instalei — abrir o jogo','Se o convite não aparecer, use no jogo o código enviado pelo seu amigo.','Privacidade','Este convite não pôde ser reconhecido. Você pode instalar e jogar normalmente.'],
    en_US: ['en-US','An invitation to adventure','A friend is waiting for you.','Install EKORA from Google Play. Your invitation will be read when you open the game.','Install from Google Play','Already installed — open game',"If the invitation does not appear, enter your friend's code in the game.",'Privacy','This invitation could not be recognized. You can still install and play normally.'],
    es_419: ['es-419','Una invitación a la aventura','Un amigo te espera.','Instala EKORA desde Google Play. La invitación se leerá al abrir el juego.','Instalar desde Google Play','Ya lo instalé — abrir el juego','Si no aparece la invitación, ingresa en el juego el código que te envió tu amigo.','Privacidad','No se pudo reconocer esta invitación. Puedes instalar y jugar normalmente.']
  };
  const params = new URLSearchParams(location.search);
  const requested = params.get('lang');
  const locale = Object.hasOwn(texts, requested) ? requested : /^es/i.test(navigator.language) ? 'es_419' : /^en/i.test(navigator.language) ? 'en_US' : 'pt_BR';
  const t = texts[locale];
  document.documentElement.lang = t[0];
  const ids = ['eyebrow','title','message','install','open','help','privacy'];
  ids.forEach((id,i) => { document.getElementById(id).textContent=t[i+1]; });
  document.title = `${t[1]} · EKORA`;
  const token = params.getAll('i').length===1 ? params.get('i') : '';
  const valid = /^[0-9a-f]{64}$/.test(token || '');
  const store = new URL('https://play.google.com/store/apps/details?id=com.ekora.game');
  if (valid) store.searchParams.set('referrer', new URLSearchParams({ekora_invite:token}).toString());
  document.getElementById('install').href=store.href;
  if (valid) {
    const launch=document.getElementById('open');
    launch.href=`intent://ekoragame.online/convite/?i=${token}#Intent;scheme=https;package=com.ekora.game;S.browser_fallback_url=${encodeURIComponent(store.href)};end`;
    launch.hidden=false;
  } else document.getElementById('message').textContent=t[8];
  document.querySelectorAll('[data-lang]').forEach(a => {
    const p=new URLSearchParams({lang:a.dataset.lang});
    if (valid) p.set('i',token);
    a.href=`?${p}`;
    if (a.dataset.lang===locale) a.setAttribute('aria-current','page');
  });
})();
