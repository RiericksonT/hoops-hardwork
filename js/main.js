/* HhW — shell: roteador por abas, barra inferior, assinatura do store. */
(function () {
  'use strict';
  var HhW = window.HhW = window.HhW || {};
  var ui = HhW.ui;
  var h = ui.h;

  var ABAS = [
    { id: 'hoje', rotulo: 'Hoje', icone: 'hoje' },
    { id: 'agenda', rotulo: 'Agenda', icone: 'agenda' },
    { id: 'progresso', rotulo: 'Progresso', icone: 'progresso' },
    { id: 'dicas', rotulo: 'Dicas', icone: 'dicas', titulo: 'Dicas e Config' }
  ];
  var NOME = 'Hoops Hardwork';

  var main = document.getElementById('app');
  var nav = document.getElementById('nav');
  var ativa = 'hoje';
  var onboardRenderizado = false;

  function estado() {
    try { return HhW.store && HhW.store.get ? HhW.store.get() : null; } catch (e) { return null; }
  }
  function onboarded() {
    var s = estado();
    return !!(s && s.onboarded);
  }

  function abaDaHash() {
    var id = (location.hash || '').replace(/^#\/?/, '');
    return ABAS.some(function (a) { return a.id === id; }) ? id : 'hoje';
  }

  /* ---------- Barra inferior ---------- */
  function montarNav() {
    nav.textContent = '';
    var itens = [];
    function aba(a) {
      return h('li', null, h('button', {
        class: 'nav__aba', type: 'button', dataset: { aba: a.id },
        onclick: function () { HhW.nav.ir(a.id); }
      }, ui.icon(a.icone, { tamanho: 24 }), h('span', null, a.rotulo)));
    }
    itens.push(aba(ABAS[0]), aba(ABAS[1]));
    itens.push(h('li', null, h('button', {
      class: 'nav__mais', type: 'button', 'aria-label': 'Registrar: salto, handles, peso e sono, jogo',
      onclick: abrirRegistro
    }, ui.icon('mais', { tamanho: 30 }))));
    itens.push(aba(ABAS[2]), aba(ABAS[3]));
    nav.appendChild(h('ul', { class: 'nav__lista' }, itens));
  }

  function abrirRegistro() {
    if (HhW.registro && typeof HhW.registro.abrir === 'function') {
      try { HhW.registro.abrir(); } catch (e) { console.error(e); ui.toast('Não consegui abrir o registro.'); }
    } else {
      ui.toast('O registro rápido ainda não está disponível.');
    }
  }

  function marcarAba() {
    var mostrar = onboarded();
    nav.hidden = !mostrar;
    Array.prototype.forEach.call(nav.querySelectorAll('.nav__aba'), function (b) {
      if (b.dataset.aba === ativa) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }

  /* ---------- Render ---------- */
  function mensagem(titulo, texto) {
    main.textContent = '';
    main.appendChild(h('div', { class: 'vazio' },
      ui.icon('bola', { tamanho: 36 }),
      h('h2', null, titulo),
      h('p', null, texto),
      h('button', { class: 'btn btn--primario', type: 'button', onclick: function () { location.reload(); } }, 'Recarregar')
    ));
  }

  function renderizar(opcoes) {
    opcoes = opcoes || {};
    var scroll = opcoes.trocou ? 0 : window.scrollY;
    var tela;
    var nomeTela;
    if (!estado() && !(HhW.store)) {
      document.title = NOME;
      return mensagem('Dados indisponíveis', 'Não consegui carregar o armazenamento do app. Recarregue a página; se continuar, seus dados no aparelho não foram apagados.');
    }
    if (!onboarded()) {
      nomeTela = 'onboarding';
      tela = HhW.telas.onboarding;
      onboardRenderizado = true;
    } else {
      nomeTela = ativa;
      tela = HhW.telas[ativa];
      onboardRenderizado = false;
    }
    marcarAba();

    var cfg = ABAS.filter(function (a) { return a.id === nomeTela; })[0];
    var titulo = (tela && tela.titulo) || (cfg && (cfg.titulo || cfg.rotulo)) || 'Bem-vindo';
    document.title = titulo + ' · HhW';

    main.setAttribute('aria-label', titulo);
    if (!tela || typeof tela.render !== 'function') {
      return mensagem('Esta tela ainda não está pronta', 'A parte “' + titulo + '” não carregou. Tente outra aba ou recarregue o app.');
    }
    try {
      main.textContent = '';
      tela.render(main);
    } catch (e) {
      console.error('Erro ao renderizar ' + nomeTela, e);
      return mensagem('Algo deu errado aqui', 'Esta tela falhou ao abrir. Seus dados estão salvos no aparelho. Tente recarregar.');
    }
    if (opcoes.trocou) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, scroll);
    }
  }

  /* ---------- Navegação ---------- */
  function ir(id) {
    if (!ABAS.some(function (a) { return a.id === id; })) id = 'hoje';
    var mudou = id !== ativa;
    ativa = id;
    if (location.hash !== '#/' + id) {
      try { history.replaceState(null, '', '#/' + id); } catch (e) { location.hash = '#/' + id; }
    }
    renderizar({ trocou: true });
    return mudou;
  }
  HhW.nav = { ir: ir, atual: function () { return ativa; } };

  window.addEventListener('hashchange', function () {
    var id = abaDaHash();
    if (id !== ativa) { ativa = id; renderizar({ trocou: true }); }
  });

  /* ---------- Store ---------- */
  var ultimoOnboarded = null;
  function aoMudar() {
    var ok = onboarded();
    // Durante o onboarding a própria tela controla seus passos: só redesenha ao concluir.
    if (!ok && onboardRenderizado && ultimoOnboarded === ok) return;
    var virou = ultimoOnboarded !== null && ultimoOnboarded !== ok;
    ultimoOnboarded = ok;
    renderizar({ trocou: virou });
  }

  function iniciar() {
    montarNav();
    ativa = abaDaHash();
    if (HhW.store && typeof HhW.store.subscribe === 'function') {
      try { HhW.store.subscribe(aoMudar); } catch (e) { console.error(e); }
    }
    ultimoOnboarded = onboarded();
    renderizar({ trocou: true });
    // Pede ao navegador para não apagar os dados sozinho (sem efeito se ele negar).
    if (HhW.store && HhW.store.pedirArmazenamentoPersistente) HhW.store.pedirArmazenamentoPersistente();
  }

  /* ---------- Service worker ---------- */
  function registrarSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('SW não registrado', e); });
    });
  }

  iniciar();
  registrarSW();
})();
