/* HhW.registro — folha de registro rápido (salto, handles, corpo, jogo). Dono: agente D. */
(function () {
  'use strict';
  var HhW = (window.HhW = window.HhW || {});

  var TIPOS = [
    { id: 'salto', nome: 'Salto' },
    { id: 'handles', nome: 'Handles' },
    { id: 'corpo', nome: 'Peso e sono' },
    { id: 'jogo', nome: 'Jogo' }
  ];

  function h() { return HhW.ui.h.apply(null, arguments); }

  // Lê número de um campo; vazio vira null, inválido vira NaN.
  function ler(campo) {
    var v = String(campo.input.value || '').trim().replace(',', '.');
    if (v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : NaN;
  }

  function campo(o) {
    var c = HhW.ui.campo(o);
    if (c.input) c.input.setAttribute('inputmode', o.passo && o.passo < 1 ? 'decimal' : 'numeric');
    return c;
  }

  function erroBox() {
    return h('p', { class: 'reg-erro', role: 'alert', hidden: true });
  }
  function mostrarErro(box, msg) {
    box.textContent = msg || '';
    box.hidden = !msg;
    if (msg && box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
  }

  function inteiro(n) { return n !== null && !isNaN(n) && Math.floor(n) === n; }

  /* ---------- formulários ---------- */
  function formSalto(fim) {
    var st = HhW.store.get();
    var parado = campo({ rotulo: 'Alcance parado (cm)', tipo: 'number', valor: st.perfil.alcanceParado || '', min: 100, max: 400, passo: 0.5, id: 'reg-parado' });
    var salto = campo({ rotulo: 'Alcance no salto (cm)', tipo: 'number', valor: '', min: 100, max: 500, passo: 0.5, id: 'reg-salto' });
    var dif = h('p', { class: 'reg-dif', 'aria-live': 'polite' });
    var erro = erroBox();

    function atualizar() {
      var p = ler(parado), s = ler(salto);
      if (p && s && !isNaN(p) && !isNaN(s)) {
        var d = s - p;
        dif.textContent = d > 0 ? 'Salto: ' + HhW.ui.fmtNum(d, 1) + ' cm' : 'O alcance no salto precisa ser maior que o parado.';
        dif.classList.toggle('reg-dif--ruim', d <= 0);
      } else {
        dif.textContent = 'Informe os dois alcances para ver o salto.';
        dif.classList.remove('reg-dif--ruim');
      }
    }
    parado.input.addEventListener('input', atualizar);
    salto.input.addEventListener('input', atualizar);
    atualizar();

    function salvar(e) {
      e.preventDefault();
      var p = ler(parado), s = ler(salto);
      if (p === null || isNaN(p) || p < 100 || p > 400) return mostrarErro(erro, 'Alcance parado: informe um valor entre 100 e 400 cm.');
      if (s === null || isNaN(s) || s < 100 || s > 500) return mostrarErro(erro, 'Alcance no salto: informe um valor entre 100 e 500 cm.');
      if (s <= p) return mostrarErro(erro, 'O alcance no salto precisa ser maior que o alcance parado.');
      if (s - p > 120) return mostrarErro(erro, 'Salto de ' + HhW.ui.fmtNum(s - p, 1) + ' cm parece alto demais. Confira as duas marcas na parede.');
      HhW.store.addSalto(s, HhW.store.hoje(), p);
      HhW.ui.toast('Salto de ' + HhW.ui.fmtNum(s - p, 1) + ' cm registrado');
      fim();
    }
    return h('form', { class: 'reg-form', novalidate: true, onsubmit: salvar },
      h('p', { class: 'reg-ajuda' }, 'Marque na parede o ponto mais alto da mão em pé e depois no salto.'),
      parado.el, salto.el, dif, erro,
      h('button', { type: 'submit', class: 'btn btn--primario btn--bloco' }, 'Salvar salto'));
  }

  function formHandles(fim) {
    var reps = campo({ rotulo: 'Crossovers em 30 s', tipo: 'number', valor: '', min: 1, max: 200, passo: 1, id: 'reg-handles' });
    var erro = erroBox();
    function salvar(e) {
      e.preventDefault();
      var n = ler(reps);
      if (!inteiro(n) || n < 1 || n > 200) return mostrarErro(erro, 'Informe um número inteiro de 1 a 200.');
      HhW.store.addHandles(n, HhW.store.hoje());
      HhW.ui.toast(n + ' crossovers registrados');
      fim();
    }
    return h('form', { class: 'reg-form', novalidate: true, onsubmit: salvar },
      h('p', { class: 'reg-ajuda' }, 'Conte os crossovers feitos em 30 segundos.'),
      reps.el, erro,
      h('button', { type: 'submit', class: 'btn btn--primario btn--bloco' }, 'Salvar handles'));
  }

  function formCorpo(fim) {
    var st = HhW.store.get(), hoje = HhW.store.hoje();
    var exist = (st.corpo || []).filter(function (c) { return c.data === hoje; })[0] || {};
    var peso = campo({ rotulo: 'Peso (kg)', tipo: 'number', valor: exist.peso != null ? exist.peso : '', min: 30, max: 300, passo: 0.1, id: 'reg-peso' });
    var sono = campo({ rotulo: 'Sono da última noite (horas)', tipo: 'number', valor: exist.sono != null ? exist.sono : '', min: 0, max: 24, passo: 0.5, id: 'reg-sono' });
    var erro = erroBox();
    function salvar(e) {
      e.preventDefault();
      var p = ler(peso), s = ler(sono);
      if (p === null && s === null) return mostrarErro(erro, 'Preencha o peso, o sono ou os dois.');
      if (p !== null && (isNaN(p) || p < 30 || p > 300)) return mostrarErro(erro, 'Peso: informe um valor entre 30 e 300 kg.');
      if (s !== null && (isNaN(s) || s < 0 || s > 24)) return mostrarErro(erro, 'Sono: informe um valor entre 0 e 24 horas.');
      HhW.store.addCorpo({ peso: p, sono: s }, hoje);
      HhW.ui.toast('Check-in de hoje salvo');
      fim();
    }
    return h('form', { class: 'reg-form', novalidate: true, onsubmit: salvar },
      h('p', { class: 'reg-ajuda' }, 'Um registro por dia: salvar de novo substitui o de hoje.'),
      peso.el, sono.el, erro,
      h('button', { type: 'submit', class: 'btn btn--primario btn--bloco' }, 'Salvar check-in'));
  }

  function formJogo(fim) {
    var c = {
      pts: campo({ rotulo: 'Pontos', tipo: 'number', valor: '', min: 0, max: 150, passo: 1, id: 'reg-pts' }),
      ast: campo({ rotulo: 'Assistências', tipo: 'number', valor: '', min: 0, max: 50, passo: 1, id: 'reg-ast' }),
      reb: campo({ rotulo: 'Rebotes', tipo: 'number', valor: '', min: 0, max: 50, passo: 1, id: 'reg-reb' }),
      tov: campo({ rotulo: 'Erros', tipo: 'number', valor: '', min: 0, max: 50, passo: 1, id: 'reg-tov' }),
      fgm: campo({ rotulo: 'Arremessos certos', tipo: 'number', valor: '', min: 0, max: 100, passo: 1, id: 'reg-fgm' }),
      fga: campo({ rotulo: 'Arremessos tentados', tipo: 'number', valor: '', min: 0, max: 100, passo: 1, id: 'reg-fga' }),
      tpm: campo({ rotulo: '3 pontos certos', tipo: 'number', valor: '', min: 0, max: 50, passo: 1, id: 'reg-tpm' }),
      tpa: campo({ rotulo: '3 pontos tentados', tipo: 'number', valor: '', min: 0, max: 50, passo: 1, id: 'reg-tpa' }),
      cansaco: campo({ rotulo: 'Cansaço (1 a 10)', tipo: 'number', valor: '', min: 1, max: 10, passo: 1, id: 'reg-cansaco' })
    };
    var nota = h('textarea', { id: 'reg-nota', rows: 3, maxlength: 400, placeholder: 'Como foi o jogo? (opcional)' });
    var erro = erroBox();
    var nomes = { pts: 'Pontos', ast: 'Assistências', reb: 'Rebotes', tov: 'Erros', fgm: 'Arremessos certos', fga: 'Arremessos tentados', tpm: '3 pontos certos', tpa: '3 pontos tentados' };

    function salvar(e) {
      e.preventDefault();
      var v = {}, k;
      for (k in nomes) {
        v[k] = ler(c[k]);
        if (v[k] === null) v[k] = 0;
        if (!inteiro(v[k]) || v[k] < 0 || v[k] > Number(c[k].input.max || 150)) {
          c[k].input.focus();
          return mostrarErro(erro, nomes[k] + ': informe um número inteiro de 0 a ' + (c[k].input.max || 150) + '.');
        }
      }
      if (v.fgm > v.fga) { c.fgm.input.focus(); return mostrarErro(erro, 'Os arremessos certos não podem passar dos tentados.'); }
      if (v.tpm > v.tpa) { c.tpm.input.focus(); return mostrarErro(erro, 'Os 3 pontos certos não podem passar dos tentados.'); }
      if (v.tpa > v.fga) { c.tpa.input.focus(); return mostrarErro(erro, 'Os 3 pontos tentados já contam nos arremessos tentados: o total não pode ser menor.'); }
      if (v.tpm > v.fgm) { c.tpm.input.focus(); return mostrarErro(erro, 'Os 3 pontos certos já contam nos arremessos certos: o total não pode ser menor.'); }
      var cans = ler(c.cansaco);
      if (!inteiro(cans) || cans < 1 || cans > 10) { c.cansaco.input.focus(); return mostrarErro(erro, 'Cansaço: escolha de 1 (leve) a 10 (exausto).'); }
      v.cansaco = cans;
      v.nota = String(nota.value || '').trim();
      v.data = HhW.store.hoje();
      HhW.store.addJogo(v);
      HhW.ui.toast('Jogo registrado');
      fim();
      if (HhW.ai && HhW.ai.dicaAutomatica) { try { HhW.ai.dicaAutomatica('jogo'); } catch (x) { /* nunca quebra o registro */ } }
    }
    return h('form', { class: 'reg-form', novalidate: true, onsubmit: salvar },
      h('p', { class: 'reg-ajuda' }, 'Os 3 pontos também entram nos arremessos totais.'),
      h('div', { class: 'reg-grade' }, c.pts.el, c.ast.el, c.reb.el, c.tov.el, c.fgm.el, c.fga.el, c.tpm.el, c.tpa.el),
      c.cansaco.el,
      h('div', { class: 'campo' }, h('label', { for: 'reg-nota' }, 'Nota'), nota),
      erro,
      h('button', { type: 'submit', class: 'btn btn--primario btn--bloco' }, 'Salvar jogo'));
  }

  var FORMS = { salto: formSalto, handles: formHandles, corpo: formCorpo, jogo: formJogo };

  function abrir(tipoInicial) {
    var atual = FORMS[tipoInicial] ? tipoInicial : 'salto';
    var corpo = h('div', { class: 'reg-corpo' });
    var seg = h('div', { class: 'segmentos', role: 'group', 'aria-label': 'Tipo de registro' });
    var botoes = {};

    function fim() { HhW.ui.fecharFolha(); }
    function mostrar(tipo) {
      atual = tipo;
      TIPOS.forEach(function (t) {
        botoes[t.id].setAttribute('aria-pressed', t.id === tipo ? 'true' : 'false');
        botoes[t.id].classList.toggle('ativo', t.id === tipo);
      });
      corpo.textContent = '';
      corpo.appendChild(FORMS[tipo](fim));
    }
    TIPOS.forEach(function (t) {
      botoes[t.id] = h('button', { type: 'button', class: 'reg-seg', 'aria-pressed': 'false', onclick: function () { mostrar(t.id); } }, t.nome);
      seg.appendChild(botoes[t.id]);
    });
    var raiz = h('div', { class: 'reg' }, seg, corpo);
    HhW.ui.abrirFolha(raiz, { titulo: 'Registrar' });
    mostrar(atual);
  }

  HhW.registro = { abrir: abrir };
})();
