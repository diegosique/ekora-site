'use strict';
(() => {
  const texts = {
    pt_BR: ['pt-BR','Venha jogar','EKORA está na Google Play.','Este link é de uma versão antiga. O EKORA agora funciona sem internet e não usa mais convites.','Instalar pela Google Play','Já instalei — abrir o jogo','É só instalar e jogar.','Privacidade','EKORA agora funciona sem internet e não usa mais convites.'],
    en_US: ['en-US','Come and play','EKORA is on Google Play.','This link is from an older version. EKORA now works offline and no longer uses invitations.','Install from Google Play','Already installed — open game',"Just install and play.",'Privacy','EKORA now works offline and no longer uses invitations.'],
    es_419: ['es-419','Ven a jugar','EKORA está en Google Play.','Este enlace es de una versión anterior. EKORA ahora funciona sin internet y ya no usa invitaciones.','Instalar desde Google Play','Ya lo instalé — abrir el juego','Solo instala y juega.','Privacidad','EKORA ahora funciona sin internet y ya no usa invitaciones.']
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
