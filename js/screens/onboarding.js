/* Primeiro uso em 3 passos. Estado local em memória; só grava no store ao final. */
(function () {
  'use strict';
  var HhW = (window.HhW = window.HhW || {});
  HhW.telas = HhW.telas || {};

  var est = {
    passo: 1,
    nome: '', altura: '', peso: '',
    dias: 3, diasSemana: [0, 2, 4], rachaoDia: 5,
    parado: '', salto: '',
    erro: ''
  };

  function num(v) {
    var n = parseFloat(String(v).replace(',', '.'));
    return isFinite(n) ? n : 0;
  }

  function render(container) {
    var ui = HhW.ui, h = ui.h;
    container.textContent = '';
    container.className = 'tela onb';

    var passos = h('ol', { class: 'onb-passos', 'aria-label': 'Passos do primeiro uso' },
      [1, 2, 3].map(function (n) {
        var rot = ['Perfil', 'Alcance parado', 'Primeiro salto'][n - 1];
        return h('li', {
          class: 'onb-passo' + (n === est.passo ? ' onb-passo--atual' : '') + (n < est.passo ? ' onb-passo--feito' : ''),
          'aria-current': n === est.passo ? 'step' : null
        }, h('span', { class: 'onb-passo__n num' }, String(n)), h('span', { class: 'onb-passo__t' }, rot));
      }));

    container.appendChild(h('h1', { class: 'titulo-tela' }, 'Bem-vindo ao HhW'));
    container.appendChild(passos);
    var corpo = est.passo === 1 ? passo1() : est.passo === 2 ? passo2() : passo3();
    container.appendChild(corpo);

    function erro() {
      return est.erro ? h('p', { class: 'onb-erro', role: 'alert' }, est.erro) : null;
    }

    function ir(n) { est.passo = n; est.erro = ''; render(container); window.scrollTo(0, 0); }

    function passo1() {
      var cNome = ui.campo({ rotulo: 'Seu nome', tipo: 'text', valor: est.nome, id: 'onb-nome' });
      cNome.input.setAttribute('autocomplete', 'given-name');
      cNome.input.addEventListener('input', function () { est.nome = cNome.input.value; });
      var cAlt = ui.campo({ rotulo: 'Altura', tipo: 'number', valor: est.altura, min: 120, max: 230, passo: 1, sufixo: 'cm', id: 'onb-altura' });
      cAlt.input.setAttribute('inputmode', 'numeric');
      cAlt.input.addEventListener('input', function () { est.altura = cAlt.input.value; });
      var cPeso = ui.campo({ rotulo: 'Peso', tipo: 'number', valor: est.peso, min: 30, max: 250, passo: 0.1, sufixo: 'kg', id: 'onb-peso' });
      cPeso.input.setAttribute('inputmode', 'decimal');
      cPeso.input.addEventListener('input', function () { est.peso = cPeso.input.value; });

      var seg = h('div', { class: 'segmentos', role: 'group', 'aria-label': 'Treinos em casa por semana' },
        [2, 3].map(function (n) {
          return h('button', {
            type: 'button', 'aria-pressed': String(est.dias === n),
            class: est.dias === n ? 'ativo' : '',
            onclick: function () {
              est.dias = n;
              est.diasSemana = est.diasSemana.slice(0, n);
              est.erro = '';
              render(container);
            }
          }, n + ' por semana');
        }));

      var chips = h('div', { class: 'onb-dias', role: 'group', 'aria-label': 'Dias de treino' },
        [0, 1, 2, 3, 4, 5, 6].map(function (d) {
          var on = est.diasSemana.indexOf(d) >= 0;
          return h('button', {
            type: 'button', class: 'onb-dia' + (on ? ' onb-dia--on' : ''),
            'aria-pressed': String(on),
            'aria-label': ui.nomeDoDia(d, 'longo'),
            onclick: function () {
              if (d === est.rachaoDia) { est.erro = 'Esse é o dia do rachão. Escolha outro dia de treino.'; return render(container); }
              est.erro = '';
              var i = est.diasSemana.indexOf(d);
              if (i >= 0) est.diasSemana.splice(i, 1);
              else if (est.diasSemana.length < est.dias) est.diasSemana.push(d);
              else { est.diasSemana.shift(); est.diasSemana.push(d); }
              est.diasSemana.sort();
              render(container);
            }
          }, ui.nomeDoDia(d, 'curto'));
        }));

      var rachao = h('div', { class: 'onb-dias', role: 'group', 'aria-label': 'Dia do rachão' },
        [0, 1, 2, 3, 4, 5, 6].map(function (d) {
          var on = est.rachaoDia === d;
          return h('button', {
            type: 'button', class: 'onb-dia onb-dia--rachao' + (on ? ' onb-dia--on' : ''),
            'aria-pressed': String(on),
            'aria-label': ui.nomeDoDia(d, 'longo'),
            onclick: function () { est.rachaoDia = d; est.erro = ''; est.diasSemana = est.diasSemana.filter(function (x) { return x !== d; }); render(container); }
          }, ui.nomeDoDia(d, 'curto'));
        }));

      return h('section', { class: 'onb-bloco' },
        h('h2', { class: 'onb-h' }, 'Quem joga'),
        cNome.el, h('div', { class: 'onb-par' }, cAlt.el, cPeso.el),
        h('h2', { class: 'onb-h' }, 'Treinos em casa'),
        h('p', { class: 'onb-ajuda' }, 'Cada treino leva de 20 a 30 minutos. Quantos por semana?'),
        seg,
        h('p', { class: 'onb-ajuda' }, 'Escolha ' + est.dias + ' dias (' + est.diasSemana.length + ' marcados).'),
        chips,
        h('h2', { class: 'onb-h' }, 'Dia do rachão'),
        h('p', { class: 'onb-ajuda' }, 'Dia em que você joga na quadra. Ele não conta como treino em casa.'),
        rachao,
        erro(),
        h('button', {
          type: 'button', class: 'btn btn--primario btn--bloco',
          onclick: function () {
            var a = num(est.altura), p = num(est.peso);
            if (!est.nome.trim()) { est.erro = 'Diga seu nome para continuar.'; return render(container); }
            if (a < 120 || a > 230) { est.erro = 'Altura entre 120 e 230 cm.'; return render(container); }
            if (p < 30 || p > 250) { est.erro = 'Peso entre 30 e 250 kg.'; return render(container); }
            if (est.diasSemana.length !== est.dias) { est.erro = 'Marque exatamente ' + est.dias + ' dias de treino.'; return render(container); }
            ir(2);
          }
        }, 'Continuar'));
    }

    function passo2() {
      var c = ui.campo({ rotulo: 'Alcance parado', tipo: 'number', valor: est.parado, min: 150, max: 330, passo: 1, sufixo: 'cm', id: 'onb-parado' });
      c.input.setAttribute('inputmode', 'numeric');
      c.input.addEventListener('input', function () { est.parado = c.input.value; });
      return h('section', { class: 'onb-bloco' },
        h('h2', { class: 'onb-h' }, 'Marque na parede em pé'),
        h('ol', { class: 'onb-instr' },
          h('li', null, 'Encoste o ombro na parede, de pé, com os calcanhares no chão.'),
          h('li', null, 'Estique o braço para cima e marque a ponta dos dedos (fita ou lápis).'),
          h('li', null, 'Meça do chão até a marca com uma trena e digite em centímetros.')),
        h('p', { class: 'onb-ajuda' }, 'Isso é feito uma vez só. O salto vertical é o alcance no salto menos esse valor.'),
        c.el, erro(),
        h('div', { class: 'onb-acoes' },
          h('button', { type: 'button', class: 'btn btn--sec', onclick: function () { ir(1); } }, 'Voltar'),
          h('button', {
            type: 'button', class: 'btn btn--primario',
            onclick: function () {
              var v = num(est.parado);
              if (v < 150 || v > 330) { est.erro = 'Informe um valor entre 150 e 330 cm.'; return render(container); }
              ir(3);
            }
          }, 'Continuar')));
    }

    function passo3() {
      var parado = num(est.parado);
      var out = h('output', { class: 'onb-resultado', 'aria-live': 'polite' });
      var c = ui.campo({ rotulo: 'Alcance no salto', tipo: 'number', valor: est.salto, min: 150, max: 400, passo: 1, sufixo: 'cm', id: 'onb-salto' });
      c.input.setAttribute('inputmode', 'numeric');
      function atualizar() {
        var s = num(est.salto), d = s - parado;
        out.textContent = '';
        if (!s) { out.appendChild(h('span', { class: 'onb-resultado__ajuda' }, 'Digite o ponto mais alto que você marcou.')); return; }
        if (d <= 0) { out.appendChild(h('span', { class: 'onb-resultado__ajuda' }, 'O alcance no salto precisa ser maior que o parado (' + parado + ' cm).')); return; }
        out.appendChild(h('span', { class: 'onb-resultado__n num' }, ui.fmtNum(d, 0)));
        out.appendChild(h('span', { class: 'onb-resultado__u' }, 'cm de salto vertical'));
      }
      c.input.addEventListener('input', function () { est.salto = c.input.value; est.erro = ''; atualizar(); });
      atualizar();
      return h('section', { class: 'onb-bloco' },
        h('h2', { class: 'onb-h' }, 'Seu primeiro teste'),
        h('ol', { class: 'onb-instr' },
          h('li', null, 'Fique de lado para a parede, dedos com giz ou lápis.'),
          h('li', null, 'Agache, salte com força e toque a parede no ponto mais alto.'),
          h('li', null, 'Meça do chão até essa marca e digite abaixo.')),
        h('p', { class: 'onb-ajuda' }, 'Seu alcance parado: ' + ui.fmtNum(parado, 0) + ' cm.'),
        c.el, out, erro(),
        h('p', { class: 'onb-ajuda' }, 'Você começa no nível Começar, com poucos saltos. A cada treino você marca como fácil, certo ou difícil, e o app ajusta o nível. A cada 4 semanas há uma semana leve com reteste.'),
        h('div', { class: 'onb-acoes' },
          h('button', { type: 'button', class: 'btn btn--sec', onclick: function () { ir(2); } }, 'Voltar'),
          h('button', {
            type: 'button', class: 'btn btn--primario',
            onclick: function () {
              var s = num(est.salto);
              if (s <= parado) { est.erro = 'O alcance no salto precisa ser maior que ' + parado + ' cm.'; return render(container); }
              var st = HhW.store;
              st.salvarPerfil({
                nome: est.nome.trim(), altura: num(est.altura), peso: num(est.peso),
                diasPorSemana: est.dias, diasSemana: est.diasSemana.slice(), rachaoDia: est.rachaoDia,
                alcanceParado: parado
              });
              st.addSalto(s, st.hoje(), parado);
              st.addCorpo({ peso: num(est.peso), sono: null }, st.hoje());
              st.concluirOnboarding();
            }
          }, 'Gerar minha agenda')));
    }
  }

  HhW.telas.onboarding = { titulo: 'Primeiro uso', render: render };
})();
