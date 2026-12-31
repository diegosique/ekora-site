'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let parado = false; const quieto = () => parado || calmo.matches;

  // parar e ligar as animações
  const parar = $('.parar');
  const rotulo = () => { parar.hidden = calmo.matches; raiz.classList.toggle('sem-anim', parado); parar.setAttribute('aria-pressed', parado); parar.setAttribute('aria-label', parado ? parar.dataset.off : parar.dataset.on); };
  parar.addEventListener('click', () => { parado = !parado; rotulo(); }); calmo.addEventListener('change', rotulo); rotulo();

  // seção fora da tela não anima; a barra aparece quando nenhum botão grande está à vista
  const barra = $('.barra'), perto = new Set(), foco = {};
  if ('IntersectionObserver' in window) {
    const v = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('dorme', !e.isIntersecting); e.target.classList.toggle('vista', e.isIntersecting); if (e.target.id === 'luta') { foco.luta = e.isIntersecting; if (!e.isIntersecting && foco.solta) foco.solta(); } }));
    $$('main>section').forEach(s => v.observe(s));
    const b = new IntersectionObserver(es => { es.forEach(e => perto[e.isIntersecting ? 'add' : 'delete'](e.target)); barra.classList.toggle('on', !perto.size); });
    [$('.hero-b .selo'), $('.fim .miolo'), $('.rodape')].forEach(x => b.observe(x));
    // depois da abertura, quem ainda não chegou ao primeiro botão também conta como perto
  }

  // trailer: a capa fica parada; o YouTube só entra depois do toque
  const filme = $('.filme'), tela = $('.tela', filme), capa = tela.firstElementChild;
  $$('[data-trailer]').forEach(a => a.addEventListener('click', ev => { if (!filme.showModal) return; ev.preventDefault(); filme.showModal(); }));
  $('.fechar', filme).addEventListener('click', () => filme.close());
  filme.addEventListener('click', ev => { if (ev.target === filme) { const r = filme.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) filme.close(); } });
  filme.addEventListener('close', () => tela.replaceChildren(capa));
  capa.addEventListener('click', () => {
    const f = document.createElement('iframe'); f.title = $('#t-filme').textContent;
    f.src = `https://www.youtube-nocookie.com/embed/${filme.dataset.v}?autoplay=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; tela.replaceChildren(f); f.focus();
  });

  // biomas
  const trilho = $('.trilho'), mapa = $('.mapa'), minis = $$('.minis button'), quadros = $$('.b'); let atual = 0; mapa.hidden = false;
  const vai = i => { atual = (i + quadros.length) % quadros.length; const q = quadros[atual]; trilho.scrollTo({ left: q.offsetLeft - (trilho.clientWidth - q.clientWidth) / 2, behavior: quieto() ? 'auto' : 'smooth' }); };
  minis.forEach((m, i) => m.addEventListener('click', () => vai(i))); $$('.seta').forEach(s => s.addEventListener('click', () => vai(atual + +s.dataset.d)));
  let espera; trilho.addEventListener('scroll', () => { cancelAnimationFrame(espera); espera = requestAnimationFrame(() => { const c = trilho.scrollLeft + trilho.clientWidth / 2; atual = quadros.reduce((m, q, i) => Math.abs(q.offsetLeft + q.clientWidth / 2 - c) < Math.abs(quadros[m].offsetLeft + quadros[m].clientWidth / 2 - c) ? i : m, 0); minis.forEach((m, i) => i === atual ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')); }); }, { passive: true });

  // ---- a luta: arraste uma peça pelo tabuleiro; ao soltar, os trios viram golpes, como no jogo
  const jogo = $('.jogo'), grade = $('.grade', jogo), arena = $('.arena', jogo), jogar = $('.jogar', jogo), fala = $('[role=status]', jogo), chefe = $('.chefe', jogo), foto = $('img', chefe), bum = $('.bum', jogo), grito = $('.grito', jogo), barraVida = $('.vida u', jogo), nome = $('.vida b', jogo);
  const N = 6, L = 5, E = ['fogo', 'agua', 'folha', 'metal'], NOMES = JSON.parse(jogo.dataset.chefes), PECAS = JSON.parse(jogo.dataset.pecas), ORDEM = Object.keys(NOMES);
  let g = Array.from({ length: L }, () => Array(N)), ocupado = false, jogando = false, vida = 100, qual = 0, mao = null, cursor = null;
  const dorme = ms => new Promise(r => setTimeout(r, ms));
  const poe = (p, l, c) => { g[l][c] = p; p.l = l; p.c = c; p.style.setProperty('--l', l); p.style.setProperty('--c', c); p.style.transform = ''; };
  $$('.pc', grade).forEach(p => poe(p, +p.style.getPropertyValue('--l'), +p.style.getPropertyValue('--c')));
  const anima = (el, q, o) => quieto() ? Promise.resolve() : el.animate(q, o).finished.catch(() => {});
  let calaGrito; const grita = (q, ms) => { if (!quieto()) return grito.animate(q, ms); clearTimeout(calaGrito); grito.style.opacity = 1; calaGrito = setTimeout(() => { grito.style.opacity = ''; }, ms); };   // movimento reduzido: o aviso só aparece e some
  const trios = () => {
    const m = new Set(), t = (l, c) => g[l] && g[l][c] && g[l][c].dataset.e;
    for (let l = 0; l < L; l++) for (let c = 0; c < N; c++) { const e = t(l, c); if (e && t(l, c + 1) === e && t(l, c + 2) === e) [0, 1, 2].forEach(k => m.add(g[l][c + k])); if (e && t(l + 1, c) === e && t(l + 2, c) === e) [0, 1, 2].forEach(k => m.add(g[l + k][c])); }
    const grupos = []; const resto = new Set(m);
    while (resto.size) { const a = resto.values().next().value, f = [a], gr = []; resto.delete(a); while (f.length) { const p = f.pop(); gr.push(p); resto.forEach(q => { if (q.dataset.e === p.dataset.e && Math.abs(q.l - p.l) + Math.abs(q.c - p.c) === 1) { resto.delete(q); f.push(q); } }); } grupos.push(gr); }
    return grupos;
  };
  const troca = (a, b) => { const l = a.l, c = a.c, m = b.l, d = b.c; poe(a, m, d); poe(b, l, c); };
  const golpe = async (e, combo, tam) => {
    const eco = $(`[data-l=${e}]`, arena), r = eco.getBoundingClientRect(), t = chefe.getBoundingClientRect(), dx = t.left - r.left + t.width * .02 - r.width * .35, dy = (t.top + t.height * .5 - r.top - r.height / 2) * .55;
    grito.textContent = combo > 1 ? `${jogo.dataset.combo} x${combo}!` : ''; fala.textContent = `${PECAS[e]}: Echo ${jogo.dataset.ataca}. ${combo > 1 ? `${jogo.dataset.combo} x${combo}.` : ''}`;
    if (combo > 1) grita([{ opacity: 1, scale: .5 }, { opacity: 1, scale: 1.12, offset: .25 }, { opacity: 1, scale: 1, offset: .8 }, { opacity: 0, scale: 1 }], 800);
    eco.style.zIndex = 5;
    anima(eco, [{ transform: 'none' }, { transform: 'translate(-10px,4px) rotate(-8deg)', offset: .2 }, { transform: `translate(${dx}px,${dy}px) rotate(10deg)`, offset: .5 }, { transform: `translate(${dx * .96}px,${dy}px) rotate(4deg)`, offset: .62 }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' }).then(() => { eco.style.zIndex = ''; });
    await dorme(quieto() ? 60 : 210);
    if (!quieto()) { bum.animate([{ opacity: 1, scale: .3 }, { opacity: 1, scale: 1.1, offset: .5 }, { opacity: 0, scale: 1.25 }], 300); chefe.animate([{ transform: 'none' }, { transform: 'translateX(14px) rotate(4deg)' }, { transform: 'translateX(-6px) rotate(-2deg)' }, { transform: 'none' }], 260); }
    vida = Math.max(0, vida - (9 + tam * 2) * (1 + (combo - 1) * .25)); barraVida.style.transform = `scaleX(${vida / 100})`; await dorme(quieto() ? 60 : 130);
  };
  const proximo = async () => {
    grito.textContent = jogo.dataset.caiu; fala.textContent = `${nome.textContent}: ${jogo.dataset.caiu}`; grita([{ opacity: 1, scale: .4 }, { opacity: 1, scale: 1.1, offset: .2 }, { opacity: 1, scale: 1, offset: .85 }, { opacity: 0, scale: 1 }], 1500);
    await anima(chefe, [{ transform: 'none' }, { transform: 'rotate(12deg) translateY(4px)', offset: .3 }, { transform: 'translate(60%,30%) rotate(70deg)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' }); await dorme(500);
    qual = (qual + 1) % ORDEM.length; const n = ORDEM[qual], im = new Image(); im.src = `assets/${n}-640.webp`; try { await im.decode(); } catch (_) {}
    foto.removeAttribute('srcset'); foto.src = im.src; foto.width = im.naturalWidth; foto.height = im.naturalHeight; foto.alt = nome.textContent = NOMES[n]; arena.dataset.c = n; vida = 100; barraVida.style.transform = ''; chefe.getAnimations().forEach(a => a.cancel());
    await anima(chefe, [{ transform: 'translateX(120%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.3,.5,1)' });
  };
  const resolve = async () => {
    ocupado = true; let combo = 0;
    for (;;) {
      const gs = trios(); if (!gs.length) break;
      for (const gr of gs) { combo++; gr.forEach(p => p.classList.add('some')); await golpe(gr[0].dataset.e, combo, gr.length); gr.forEach(p => { g[p.l][p.c] = null; }); }
      const novas = gs.flat();
      for (let c = 0; c < N; c++) {
        let d = L - 1; for (let l = L - 1; l >= 0; l--) { const p = g[l][c]; if (p) { if (d !== l) { g[l][c] = null; p.classList.add('cai'); poe(p, d, c); } d--; } }
        for (let k = d; k >= 0; k--) { const p = novas.pop(), e = E[Math.random() * 4 | 0]; p.style.transition = 'none'; p.classList.remove('some'); p.dataset.e = e; p.firstElementChild.src = `assets/peca-${e}.webp`; poe(p, k, c); p.style.transform = `translate(${c * 100}%,${(k - d - 1.4) * 100}%)`; p.offsetWidth; p.style.transition = ''; p.classList.add('cai'); p.style.transform = ''; }
      }
      await dorme(quieto() ? 40 : 330); $$('.cai', grade).forEach(p => p.classList.remove('cai')); if (vida <= 0) await proximo();
    }
    if (!combo && jogando) fala.textContent = jogo.dataset.falta; ocupado = false; return combo;
  };
  // jogada pronta: a menor troca que fecha um trio
  const acha = () => { const o = []; for (let l = 0; l < L; l++) for (let c = 0; c < N; c++) for (const [m, d] of [[l, c + 1], [l + 1, c]]) { if (m >= L || d >= N) continue; const a = g[l][c], b = g[m][d]; [a.dataset.e, b.dataset.e] = [b.dataset.e, a.dataset.e]; const t = trios().flat().length; [a.dataset.e, b.dataset.e] = [b.dataset.e, a.dataset.e]; if (t) o.push([t, a, b]); } return o.sort((x, y) => y[0] - x[0])[0]; };
  const embaralha = () => { const ps = g.flat(); do { ps.forEach(p => { p.dataset.e = E[Math.random() * 4 | 0]; p.firstElementChild.src = `assets/peca-${p.dataset.e}.webp`; }); } while (trios().length || !acha()); };
  const sozinho = async () => { if (!jogando && !ocupado && foco.luta && !quieto() && !document.hidden) { const j = acha(); if (!j) embaralha(); else { ocupado = true; j[1].classList.add('pega'); await dorme(260); j[1].classList.remove('pega'); if (!jogando) { troca(j[1], j[2]); await dorme(220); await resolve(); } else ocupado = false; } } setTimeout(sozinho, 1500); };
  if ('IntersectionObserver' in window) setTimeout(sozinho, 1200);

  // jogar de verdade
  const celula = ev => { const r = grade.getBoundingClientRect(); return [Math.min(L - 1, Math.max(0, (ev.clientY - r.top) / r.height * L | 0)), Math.min(N - 1, Math.max(0, (ev.clientX - r.left) / r.width * N | 0))]; };
  const segue = ev => { const r = grade.getBoundingClientRect(), w = r.width / N, h = r.height / L; mao.style.transform = `translate(${Math.min(r.width - w / 2, Math.max(-w / 2, ev.clientX - r.left - w / 2))}px,${Math.min(r.height - h / 2, Math.max(-h / 2, ev.clientY - r.top - h * .62))}px)`; };
  const larga = () => { if (!mao) return; mao.classList.remove('pega'); mao.style.transform = ''; mao = null; resolve().then(() => { if (!acha()) embaralha(); }); };
  foco.solta = () => { if (mao) larga(); jogando = false; cursor = null; $$('.foco', grade).forEach(p => p.classList.remove('foco')); jogo.classList.remove('jogando'); raiz.classList.remove('na-luta'); grade.removeAttribute('tabindex'); grade.removeAttribute('role'); jogar.hidden = false; };
  jogar.hidden = false;
  jogar.addEventListener('click', ev => { jogando = true; jogo.classList.add('jogando'); raiz.classList.add('na-luta'); jogar.hidden = true; grade.tabIndex = 0; grade.setAttribute('role', 'application'); grade.setAttribute('aria-label', $('.dica').textContent + ' ' + TEC); if (ev.detail === 0) grade.focus(); });
  const TEC = jogo.dataset.tec;
  grade.addEventListener('pointerdown', ev => { if (!jogando || ocupado || mao || ev.button) return; const [l, c] = celula(ev); mao = g[l][c]; mao.classList.add('pega'); try { grade.setPointerCapture(ev.pointerId); } catch (_) {} segue(ev); ev.preventDefault(); });
  grade.addEventListener('pointermove', ev => { if (!mao || !ev.isTrusted && !ev.pointerId) return; const [l, c] = celula(ev); while (mao.l !== l || mao.c !== c) { const m = mao.l + Math.sign(l - mao.l), d = m === mao.l ? mao.c + Math.sign(c - mao.c) : mao.c; troca(mao, g[m][d]); } segue(ev); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => grade.addEventListener(n, larga));
  grade.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[ev.key]; if (!jogando || ocupado) { if (d) ev.preventDefault(); return; }
    if (!cursor) cursor = g[2][2];
    if (d) { ev.preventDefault(); const l = cursor.l + d[0], c = cursor.c + d[1]; if (!g[l] || !g[l][c]) return; if (cursor.classList.contains('pega')) troca(cursor, g[l][c]); else cursor = g[l][c]; }
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (cursor.classList.contains('pega')) { mao = cursor; cursor = null; larga(); } else cursor.classList.add('pega'); }
    else if (ev.key === 'Escape') { foco.solta(); jogar.focus(); return; } else return;
    $$('.foco', grade).forEach(p => p.classList.remove('foco')); if (cursor) { cursor.classList.add('foco'); fala.textContent = PECAS[cursor.dataset.e]; }
  });
})();
