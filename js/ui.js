/* HhW.ui — utilitários de interface compartilhados. Script clássico, sem módulos. */
(function () {
  'use strict';
  window.HhW = window.HhW || {};
  HhW.telas = HhW.telas || {};
  HhW.nav = HhW.nav || { ir: function () {} }; // main.js sobrescreve

  var SVG_NS = 'http://www.w3.org/2000/svg';

  /* ---------- h(): criador de elementos ---------- */
  function anexar(el, filho) {
    if (filho === null || filho === undefined || filho === false) return;
    if (Array.isArray(filho)) { filho.forEach(function (f) { anexar(el, f); }); return; }
    el.appendChild(filho instanceof Node ? filho : document.createTextNode(String(filho)));
  }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs && typeof attrs === 'object' && !(attrs instanceof Node) && !Array.isArray(attrs)) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class' || k === 'className') el.className = v;
        else if (k === 'dataset') Object.keys(v).forEach(function (d) { el.dataset[d] = v[d]; });
        else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (s) { el.style.setProperty(s, v[s]); });
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') el[k] = v;
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      });
      for (var i = 2; i < arguments.length; i++) anexar(el, arguments[i]);
    } else {
      for (var j = 1; j < arguments.length; j++) anexar(el, arguments[j]);
    }
    return el;
  }

  /* ---------- Ícones: SVG autorais, traço único (24x24, 2px, pontas redondas) ---------- */
  var ICONES = {
    hoje: '<path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    agenda: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
    progresso: '<path d="M3 20h18"/><path d="M4.5 16l5-5 3.5 3.5L20 7"/><path d="M15 7h5v5"/>',
    dicas: '<path d="M4 5.5h16v10H12l-4.5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    bola: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17"/><path d="M6 5.8c3 3.2 3 9.2 0 12.4M18 5.8c-3 3.2-3 9.2 0 12.4"/>',
    salto: '<path d="M12 20V6"/><path d="M7 11l5-5 5 5"/><path d="M5 20h14"/><path d="M8.5 3.5h7"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5"/><path d="M16 7l2.5 2.5M13.5 9.5L15 11"/>',
    download: '<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    upload: '<path d="M12 16V5"/><path d="M7 9l5-5 5 5"/><path d="M5 20h14"/>',
    lixeira: '<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    'seta-esq': '<path d="M15 5l-7 7 7 7"/>',
    'seta-dir': '<path d="M9 5l7 7-7 7"/>',
    relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>',
    chama: '<path d="M12 3c.5 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2 1-3 2-4 0 1.5.8 2.2 1.5 2.5C11 9 10.5 6 12 3z"/>',
    raio: '<path d="M13.5 3L5.5 13.5H11L10 21l8.5-11H13z"/>'
  };

  function icon(nome, opts) {
    var t = (opts && opts.tamanho) || 24;
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', t);
    svg.setAttribute('height', t);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    // conteúdo vem só da tabela acima, nunca de dados do usuário
    svg.innerHTML = ICONES[nome] || ICONES.bola;
    return svg;
  }

  /* ---------- Toast ---------- */
  function toast(msg) {
    var area = document.getElementById('toasts');
    if (!area) { area = h('div', { id: 'toasts', class: 'toasts', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(area); }
    var t = h('div', { class: 'toast' }, msg);
    area.appendChild(t);
    setTimeout(function () { t.classList.add('sai'); setTimeout(function () { t.remove(); }, 220); }, 3200);
  }

  /* ---------- Folha inferior ---------- */
  var folhaAtual = null;
  var focoAnterior = null;

  function fecharFolha() {
    var f = folhaAtual;
    if (!f) return;
    folhaAtual = null;
    if (f.open) f.close();
  }

  function abrirFolha(conteudo, opts) {
    if (folhaAtual) fecharFolha();
    var titulo = (opts && opts.titulo) || '';
    var idT = 'folha-titulo';
    focoAnterior = document.activeElement;
    var dlg = h('dialog', { class: 'folha', 'aria-labelledby': idT },
      h('div', { class: 'folha__topo' },
        h('h2', { class: 'folha__titulo', id: idT }, titulo),
        h('button', { class: 'folha__fechar', type: 'button', 'aria-label': 'Fechar', onclick: fecharFolha }, icon('fechar'))
      ),
      h('div', { class: 'folha__corpo' }, conteudo)
    );
    // toque fora (no backdrop) fecha
    dlg.addEventListener('click', function (e) { if (e.target === dlg) fecharFolha(); });
    dlg.addEventListener('close', function () {
      if (folhaAtual === dlg) folhaAtual = null;
      dlg.remove();
      if (focoAnterior && document.contains(focoAnterior) && typeof focoAnterior.focus === 'function') focoAnterior.focus();
    });
    document.body.appendChild(dlg);
    folhaAtual = dlg;
    dlg.showModal(); // modal: foco preso, Esc fecha, fundo inerte
    var primeiro = dlg.querySelector('.folha__corpo input, .folha__corpo select, .folha__corpo textarea, .folha__corpo button');
    (primeiro || dlg.querySelector('.folha__fechar')).focus();
    return dlg;
  }

  /* ---------- Confirmar ---------- */
  function confirmar(msg, opts) {
    return new Promise(function (resolve) {
      var resultado = false;
      var dlg = h('dialog', { class: 'folha folha--confirmar', 'aria-label': 'Confirmação' });
      var rotuloOk = (opts && opts.confirmar) || 'Confirmar';
      var rotuloNao = (opts && opts.cancelar) || 'Cancelar';
      var anterior = document.activeElement;
      var btnNao = h('button', { class: 'btn btn--sec', type: 'button', onclick: function () { dlg.close(); } }, rotuloNao);
      var btnOk = h('button', { class: 'btn btn--perigo', type: 'button', onclick: function () { resultado = true; dlg.close(); } }, rotuloOk);
      dlg.appendChild(h('div', { class: 'folha__corpo' }, h('p', null, msg), h('div', { class: 'folha__acoes' }, btnNao, btnOk)));
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () {
        dlg.remove();
        if (anterior && document.contains(anterior) && anterior.focus) anterior.focus();
        resolve(resultado);
      });
      document.body.appendChild(dlg);
      dlg.showModal();
      btnNao.focus(); // foco no lado seguro
    });
  }

  /* ---------- Datas e números (pt-BR) ---------- */
  var DIAS_LONGO = ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo'];
  var DIAS_CURTO = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  function nomeDoDia(dow, forma) {
    var i = ((Number(dow) % 7) + 7) % 7;
    return forma === 'longo' ? DIAS_LONGO[i] : DIAS_CURTO[i];
  }

  function fmtData(iso, forma) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    var dow = (d.getDay() + 6) % 7; // 0 = segunda
    var dia = ('0' + d.getDate()).slice(-2);
    if (forma === 'longa') return DIAS_LONGO[dow] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()];
    return DIAS_CURTO[dow] + ', ' + dia + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
  }

  function fmtNum(n, casas) {
    if (n === null || n === undefined || n === '' || isNaN(Number(n))) return '–';
    var c = casas === undefined ? 0 : casas;
    return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  }

  /* ---------- Campo padrão ---------- */
  var contadorCampo = 0;
  function campo(o) {
    o = o || {};
    var id = o.id || 'campo-' + (++contadorCampo);
    var tipo = o.tipo || 'text';
    var attrs = { id: id, type: tipo, name: id };
    if (o.valor !== undefined && o.valor !== null) attrs.value = String(o.valor);
    if (o.min !== undefined) attrs.min = o.min;
    if (o.max !== undefined) attrs.max = o.max;
    if (o.passo !== undefined) attrs.step = o.passo;
    if (o.placeholder) attrs.placeholder = o.placeholder;
    if (tipo === 'number') { attrs.inputmode = o.passo && o.passo < 1 ? 'decimal' : 'numeric'; }
    var input = tipo === 'textarea' ? h('textarea', { id: id, name: id, rows: 3 }, o.valor || '') : h('input', attrs);
    var el = h('div', { class: 'campo' },
      h('label', { for: id }, o.rotulo || ''),
      h('div', { class: 'campo__controle' }, input, o.sufixo ? h('span', { class: 'campo__sufixo', 'aria-hidden': 'true' }, o.sufixo) : null)
    );
    return { el: el, input: input };
  }

  HhW.ui = {
    h: h, icon: icon, toast: toast,
    abrirFolha: abrirFolha, fecharFolha: fecharFolha, confirmar: confirmar,
    fmtData: fmtData, fmtNum: fmtNum, campo: campo, nomeDoDia: nomeDoDia
  };
})();
