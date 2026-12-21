/* HhW.telas.progresso — Salto, Handles, Corpo, Jogos. Dono: agente D. */
(function () {
  'use strict';
  var HhW = (window.HhW = window.HhW || {});
  HhW.telas = HhW.telas || {};

  var SECOES = [
    { id: 'salto', nome: 'Salto' },
    { id: 'handles', nome: 'Handles' },
    { id: 'corpo', nome: 'Corpo' },
    { id: 'jogos', nome: 'Jogos' }
  ];
  var secao = 'salto'; // sobrevive às re-renderizações do store

  function h() { return HhW.ui.h.apply(null, arguments); }
  function fmt(n, c) { return HhW.ui.fmtNum(n, c == null ? 0 : c); }
  function dm(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7); }
  function porData(a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; }
  var NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, texto) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (texto != null) el.textContent = texto;
    return el;
  }

  /* ---------- gráfico de linha autoral ---------- */
  // pontos: [{data, valor}] em ordem cronológica. Retorna <figure>.
  function grafico(pontos, o) {
    var W = 340, H = 220, L = 42, R = 16, T = 16, B = 34;
    var casas = o.casas || 0;
    var vals = pontos.map(function (p) { return p.valor; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var span = Math.max(max - min, o.spanMin || 4);
    var meio = (max + min) / 2;
    var lo = meio - span * 0.65, hi = meio + span * 0.65;
    var passo = nice(span * 1.3 / 4);
    lo = Math.floor(lo / passo) * passo; hi = Math.ceil(hi / passo) * passo;
    if (lo < 0 && min >= 0) lo = 0;

    var t0 = new Date(pontos[0].data + 'T12:00:00').getTime();
    var t1 = new Date(pontos[pontos.length - 1].data + 'T12:00:00').getTime();
    function X(d) {
      if (pontos.length === 1 || t1 === t0) return L + (W - L - R) / 2;
      return L + ((new Date(d + 'T12:00:00').getTime() - t0) / (t1 - t0)) * (W - L - R);
    }
    function Y(v) { return T + (1 - (v - lo) / (hi - lo)) * (H - T - B); }

    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'prog-graf__svg', role: 'img',
      'aria-label': o.titulo + ': ' + pontos.length + ' registros, de ' + fmt(vals[0], casas) + ' a ' + fmt(vals[vals.length - 1], casas) + ' ' + o.unidade });
    for (var v = lo; v <= hi + 1e-9; v += passo) {
      svg.appendChild(s('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: 'prog-graf__grade' }));
      svg.appendChild(s('text', { x: L - 6, y: Y(v) + 4, class: 'prog-graf__eixo', 'text-anchor': 'end' }, fmt(v, passo < 1 ? 1 : 0)));
    }
    svg.appendChild(s('text', { x: L, y: 10, class: 'prog-graf__eixo prog-graf__un' }, o.unidade));
    // eixo X: primeira e última data
    svg.appendChild(s('text', { x: pontos.length === 1 ? X(pontos[0].data) : L, y: H - 10, class: 'prog-graf__eixo', 'text-anchor': pontos.length === 1 ? 'middle' : 'start' }, dm(pontos[0].data)));
    if (pontos.length > 1) svg.appendChild(s('text', { x: W - R, y: H - 10, class: 'prog-graf__eixo', 'text-anchor': 'end' }, dm(pontos[pontos.length - 1].data)));

    if (pontos.length > 1) {
      var d = pontos.map(function (p, i) { return (i ? 'L' : 'M') + X(p.data).toFixed(1) + ' ' + Y(p.valor).toFixed(1); }).join(' ');
      svg.appendChild(s('path', { d: d, class: 'prog-graf__linha' }));
    }
    var iMax = vals.indexOf(max);
    pontos.forEach(function (p, i) {
      var ultimo = i === pontos.length - 1;
      var c = s('circle', { cx: X(p.data), cy: Y(p.valor), r: ultimo ? 5.5 : 3.5, class: 'prog-graf__ponto' + (ultimo ? ' prog-graf__ponto--ultimo' : '') });
      c.appendChild(s('title', {}, dm(p.data) + ': ' + fmt(p.valor, casas) + ' ' + o.unidade));
      svg.appendChild(c);
    });
    // rótulo do último valor, e do recorde se for outro ponto
    function rotulo(i, cls) {
      var p = pontos[i], x = X(p.data), anc = x > W - 50 ? 'end' : x < L + 30 ? 'start' : 'middle';
      svg.appendChild(s('text', { x: anc === 'end' ? x + 4 : anc === 'start' ? x - 4 : x, y: Y(p.valor) - 11, class: 'prog-graf__val ' + cls, 'text-anchor': anc }, fmt(p.valor, casas)));
    }
    if (o.recorde && iMax !== pontos.length - 1 && pontos.length > 1) rotulo(iMax, 'prog-graf__val--rec');
    rotulo(pontos.length - 1, '');

    return h('figure', { class: 'prog-graf' }, svg);
  }
  function nice(x) {
    var e = Math.pow(10, Math.floor(Math.log10(x))), f = x / e;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e;
  }

  /* ---------- blocos ---------- */
  function vazio(titulo, texto, tipo) {
    return h('div', { class: 'vazio prog-vazio' },
      h('p', { class: 'prog-vazio__titulo' }, titulo),
      h('p', null, texto),
      h('button', { type: 'button', class: 'btn btn--primario', onclick: function () { HhW.registro.abrir(tipo); } }, 'Registrar agora'));
  }

  function remover(tipo, id, rotulo) {
    return h('button', { type: 'button', class: 'prog-rm', 'aria-label': 'Remover ' + rotulo, onclick: function () {
      HhW.ui.confirmar('Remover ' + rotulo + '? Isso não pode ser desfeito.').then(function (ok) {
        if (ok) { HhW.store.removerRegistro(tipo, id); HhW.ui.toast('Registro removido'); }
      });
    } }, HhW.ui.icon('lixeira', { tamanho: 20 }));
  }

  function botaoRegistrar(tipo, texto) {
    return h('button', { type: 'button', class: 'btn btn--primario btn--bloco prog-reg', onclick: function () { HhW.registro.abrir(tipo); } }, HhW.ui.icon('raio', { tamanho: 20 }), texto);
  }

  function lista(itens) { return h('ul', { class: 'lista prog-lista' }, itens); }
  function item(esq, dir, tipo, id, rotulo, sub) {
    return h('li', { class: 'linha-item prog-item' },
      h('div', { class: 'prog-item__txt' }, h('span', { class: 'prog-item__data' }, HhW.ui.fmtData(esq, 'curta')), sub ? h('span', { class: 'prog-item__sub' }, sub) : null),
      h('span', { class: 'prog-item__val num' }, dir),
      remover(tipo, id, rotulo));
  }

  function secSalto(st) {
    var regs = (st.saltos || []).slice().sort(porData);
    if (!regs.length) return h('div', null, vazio('Nenhum teste de salto ainda', 'Marque o alcance parado e o alcance no salto na parede. Leva menos de 20 segundos.', 'salto'));
    var ult = HhW.store.ultimoSalto() || regs[regs.length - 1];
    var rec = HhW.store.recordeSalto();
    var vr = HhW.store.variacaoSalto();
    var delta = vr == null ? 'Primeiro teste' : (vr > 0 ? '+' : vr < 0 ? '−' : '') + fmt(Math.abs(vr), 1) + ' cm desde o teste anterior';
    return h('div', { class: 'prog-sec' },
      h('div', { class: 'tarja' },
        h('span', { class: 'tarja__rotulo' }, 'Salto vertical'),
        h('span', { class: 'tarja__valor num' }, fmt(ult.altura, 1), h('small', { class: 'prog-un' }, ' cm')),
        h('span', { class: 'tarja__delta' + (vr != null && vr < 0 ? ' tarja__delta--neg' : '') }, delta)),
      h('p', { class: 'prog-recorde' }, 'Recorde: ', h('strong', { class: 'num' }, fmt(rec, 1) + ' cm'), ' · ' + regs.length + (regs.length === 1 ? ' teste' : ' testes')),
      regs.length === 1
        ? h('p', { class: 'prog-dica' }, 'Com o segundo teste o gráfico mostra a evolução. Meça de novo daqui a alguns dias.')
        : null,
      grafico(regs.map(function (r) { return { data: r.data, valor: r.altura }; }), { titulo: 'Salto vertical', unidade: 'cm', casas: 1, recorde: true, spanMin: 6 }),
      botaoRegistrar('salto', 'Registrar salto'),
      h('h3', { class: 'prog-sub' }, 'Testes'),
      lista(regs.slice().reverse().map(function (r) {
        return item(r.data, fmt(r.altura, 1) + ' cm', 'saltos', r.id, 'o teste de ' + dm(r.data), 'alcance ' + fmt(r.alcanceSalto, 1) + ' − parado ' + fmt(r.alcanceParado, 1));
      })));
  }

  function secHandles(st) {
    var regs = (st.handles || []).slice().sort(porData);
    if (!regs.length) return vazio('Nenhum teste de handles ainda', 'Conte quantos crossovers você faz em 30 segundos e registre.', 'handles');
    var max = Math.max.apply(null, regs.map(function (r) { return r.reps; }));
    var ult = regs[regs.length - 1];
    return h('div', { class: 'prog-sec' },
      h('p', { class: 'prog-resumo' }, h('span', { class: 'prog-resumo__n num' }, String(ult.reps)), ' crossovers em 30 s no último teste · melhor: ', h('strong', { class: 'num' }, String(max))),
      regs.length === 1 ? h('p', { class: 'prog-dica' }, 'Faça um segundo teste para ver a linha de evolução.') : null,
      grafico(regs.map(function (r) { return { data: r.data, valor: r.reps }; }), { titulo: 'Handles', unidade: 'crossovers', casas: 0, recorde: true, spanMin: 6 }),
      botaoRegistrar('handles', 'Registrar handles'),
      h('h3', { class: 'prog-sub' }, 'Testes'),
      lista(regs.slice().reverse().map(function (r) { return item(r.data, r.reps + ' em 30 s', 'handles', r.id, 'o teste de ' + dm(r.data)); })));
  }

  function secCorpo(st) {
    var regs = (st.corpo || []).slice().sort(porData);
    if (!regs.length) return vazio('Nenhum check-in ainda', 'Registre peso e sono para acompanhar o corpo junto com o treino.', 'corpo');
    var pesos = regs.filter(function (r) { return r.peso != null; }).map(function (r) { return { data: r.data, valor: r.peso }; });
    var sonos = regs.filter(function (r) { return r.sono != null; }).map(function (r) { return { data: r.data, valor: r.sono }; });
    var media = sonos.length ? sonos.reduce(function (a, p) { return a + p.valor; }, 0) / sonos.length : null;
    return h('div', { class: 'prog-sec' },
      h('h3', { class: 'prog-sub' }, 'Peso'),
      pesos.length ? [
        h('p', { class: 'prog-resumo' }, h('span', { class: 'prog-resumo__n num' }, fmt(pesos[pesos.length - 1].valor, 1) + ' kg'), ' no último registro'),
        grafico(pesos, { titulo: 'Peso', unidade: 'kg', casas: 1, spanMin: 2 })
      ] : h('p', { class: 'prog-dica' }, 'Sem peso registrado.'),
      h('h3', { class: 'prog-sub' }, 'Sono'),
      sonos.length ? [
        h('p', { class: 'prog-resumo' }, h('span', { class: 'prog-resumo__n num' }, fmt(sonos[sonos.length - 1].valor, 1) + ' h'), ' na última noite · média ', h('strong', { class: 'num' }, fmt(media, 1) + ' h')),
        grafico(sonos, { titulo: 'Sono', unidade: 'horas', casas: 1, spanMin: 3 })
      ] : h('p', { class: 'prog-dica' }, 'Sem sono registrado.'),
      botaoRegistrar('corpo', 'Registrar peso e sono'),
      h('h3', { class: 'prog-sub' }, 'Check-ins'),
      lista(regs.slice().reverse().map(function (r) {
        var t = [r.peso != null ? fmt(r.peso, 1) + ' kg' : null, r.sono != null ? fmt(r.sono, 1) + ' h de sono' : null].filter(Boolean).join(' · ');
        return item(r.data, t, 'corpo', r.id, 'o check-in de ' + dm(r.data));
      })));
  }

  function secJogos(st) {
    var js = (st.jogos || []).slice().sort(porData);
    if (!js.length) return vazio('Nenhum jogo registrado', 'Depois do rachão, anote pontos, assistências, rebotes e arremessos. As dicas usam esses números.', 'jogo');
    function soma(k) { return js.reduce(function (a, j) { return a + (Number(j[k]) || 0); }, 0); }
    function med(k) { return soma(k) / js.length; }
    function pct(a, b) { var t = soma(b); return t ? fmt(soma(a) / t * 100, 0) + '%' : '—'; }
    function stat(rot, val) { return h('div', { class: 'prog-stat' }, h('dt', null, rot), h('dd', { class: 'num' }, val)); }
    return h('div', { class: 'prog-sec' },
      h('p', { class: 'prog-resumo' }, 'Médias de ' + js.length + (js.length === 1 ? ' jogo' : ' jogos')),
      h('dl', { class: 'prog-stats' },
        stat('Pontos', fmt(med('pts'), 1)), stat('Assistências', fmt(med('ast'), 1)),
        stat('Rebotes', fmt(med('reb'), 1)), stat('Erros', fmt(med('tov'), 1)),
        stat('Arremessos', pct('fgm', 'fga')), stat('3 pontos', pct('tpm', 'tpa'))),
      botaoRegistrar('jogo', 'Registrar jogo'),
      h('h3', { class: 'prog-sub' }, 'Jogos'),
      lista(js.slice().reverse().map(function (j) {
        var res = j.pts + ' pts · ' + j.ast + ' ast · ' + j.reb + ' reb · ' + j.tov + ' erros';
        var sub = j.fgm + '/' + j.fga + ' arremessos · ' + j.tpm + '/' + j.tpa + ' de 3 · cansaço ' + j.cansaco + '/10';
        return h('li', { class: 'linha-item prog-item prog-item--jogo' },
          h('div', { class: 'prog-item__txt' },
            h('span', { class: 'prog-item__data' }, HhW.ui.fmtData(j.data, 'curta')),
            h('span', { class: 'prog-item__val num' }, res),
            h('span', { class: 'prog-item__sub' }, sub),
            j.nota ? h('span', { class: 'prog-item__nota' }, j.nota) : null),
          remover('jogos', j.id, 'o jogo de ' + dm(j.data)));
      })));
  }

  var CORPOS = { salto: secSalto, handles: secHandles, corpo: secCorpo, jogos: secJogos };

  function render(container) {
    var st = HhW.store.get();
    container.textContent = '';
    container.classList.add('tela');
    var seg = h('div', { class: 'segmentos', role: 'group', 'aria-label': 'Seção do progresso' },
      SECOES.map(function (x) {
        return h('button', { type: 'button', class: 'prog-seg' + (x.id === secao ? ' ativo' : ''), 'aria-pressed': x.id === secao ? 'true' : 'false',
          onclick: function () { secao = x.id; render(container); } }, x.nome);
      }));
    container.appendChild(h('h1', { class: 'titulo-tela' }, 'Progresso'));
    container.appendChild(seg);
    container.appendChild(h('section', { class: 'prog-corpo', 'aria-label': SECOES.filter(function (x) { return x.id === secao; })[0].nome }, CORPOS[secao](st)));
  }

  HhW.telas.progresso = { titulo: 'Progresso', render: render };
})();
