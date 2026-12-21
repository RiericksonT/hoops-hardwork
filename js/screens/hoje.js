/* Tela Hoje: treino do dia, salto atual, check-in e dica mais recente. */
(function () {
  'use strict';
  var HhW = (window.HhW = window.HhW || {});
  HhW.telas = HhW.telas || {};

  var local = { rpeAberto: false, rpe: null, sensacao: null, gerandoDica: false, dataRef: null };

  function num(v) {
    var n = parseFloat(String(v).replace(',', '.'));
    return isFinite(n) ? n : null;
  }

  function render(container) {
    var ui = HhW.ui, h = ui.h, store = HhW.store, plan = HhW.plan;
    var estado = store.get();
    var data = store.hoje();
    if (local.dataRef !== data) { local.dataRef = data; local.rpeAberto = false; local.rpe = null; local.sensacao = null; }
    var dia = plan.dia(data);
    var reg = (estado.treinos && estado.treinos[data]) || { feitos: {}, concluido: false, rpe: null };
    var prog = plan.progressoDia(data);

    container.textContent = '';
    container.className = 'tela hoje';

    var nome = (estado.perfil && estado.perfil.nome) || '';
    container.appendChild(h('h1', { class: 'titulo-tela' }, nome ? 'Bora, ' + nome : 'Hoje'));
    container.appendChild(h('p', { class: 'hoje-data' }, ui.fmtData(data, 'longa')));

    container.appendChild(blocoBackup());
    container.appendChild(blocoSalto());
    container.appendChild(blocoDia());
    container.appendChild(blocoCheckin());
    container.appendChild(blocoDica());

    /* ---------- lembrete de backup ---------- */
    function blocoBackup() {
      var dias = store.diasSemBackup();
      if (dias === null || dias < 7) return document.createDocumentFragment();
      var u = store.ultimoBackup();
      return h('section', { class: 'hoje-backup', role: 'status' },
        h('p', { class: 'hoje-backup__t' }, u ? 'Faz ' + dias + ' dias sem backup' : 'Você ainda não fez backup'),
        h('p', { class: 'hoje-backup__p' }, 'Seus dados só existem neste aparelho. Se o navegador limpar, você perde tudo.'),
        h('button', { type: 'button', class: 'btn btn--primario', onclick: function () {
          HhW.nav.ir('dicas');
          setTimeout(function () { var el = document.getElementById('dicas-backup'); if (el) el.scrollIntoView({ block: 'center' }); }, 60);
        } }, 'Fazer backup agora'));
    }

    /* ---------- salto ---------- */
    function blocoSalto() {
      var ult = store.ultimoSalto();
      if (!ult) {
        return h('section', { class: 'vazio hoje-vazio', 'aria-label': 'Salto atual' },
          h('p', { class: 'hoje-vazio__t' }, 'Sem teste de salto ainda'),
          h('p', null, 'Marque o ponto mais alto na parede e o app calcula a diferença para o seu alcance parado.'),
          h('button', { type: 'button', class: 'btn btn--primario', onclick: function () { HhW.registro && HhW.registro.abrir('salto'); } },
            ui.icon('salto', { tamanho: 20 }), ' Registrar salto'));
      }
      var delta = store.variacaoSalto();
      var rec = store.recordeSalto();
      var txtDelta = delta === null ? 'primeiro teste' :
        (delta > 0 ? '+' : delta < 0 ? '−' : '') + ui.fmtNum(Math.abs(delta), 0) + ' cm vs. anterior';
      return h('section', { class: 'tarja hoje-tarja', 'aria-label': 'Salto atual' },
        h('span', { class: 'tarja__rotulo' }, 'Salto vertical'),
        h('span', { class: 'tarja__valor num' }, ui.fmtNum(ult.altura, 0), h('small', { class: 'hoje-tarja__un' }, ' cm')),
        h('span', { class: 'tarja__delta' + (delta !== null && delta < 0 ? ' tarja__delta--neg' : '') }, txtDelta),
        h('span', { class: 'hoje-tarja__rec' }, 'Recorde ' + ui.fmtNum(rec, 0) + ' cm' + (rec === ult.altura ? ' (agora)' : '')));
    }

    /* ---------- treino / descanso / rachão ---------- */
    function blocoDia() {
      if (dia.tipo === 'descanso' || (dia.tipo === 'treino' && !dia.treino)) {
        var semGerado = dia.tipo === 'treino';
        return h('section', { class: 'card hoje-dia' },
          h('h2', { class: 'hoje-h' }, semGerado ? 'Sem treino gerado' : 'Dia de descanso'),
          h('p', null, semGerado
            ? 'Não há treino para hoje. Confira a semana na Agenda.'
            : 'Hoje o corpo se recupera. Dormir bem rende mais salto do que treinar cansado.'),
          proximo());
      }
      if (dia.tipo === 'rachao') {
        return h('section', { class: 'card hoje-dia hoje-dia--rachao' },
          h('h2', { class: 'hoje-h' }, 'Dia de rachão'),
          h('p', null, 'Sem treino em casa hoje. Jogue, e depois registre o jogo para o app aprender com ele.'),
          h('button', { type: 'button', class: 'btn btn--primario btn--bloco', onclick: function () { HhW.registro && HhW.registro.abrir('jogo'); } },
            ui.icon('bola', { tamanho: 20 }), ' Registrar jogo'));
      }
      var t = dia.treino;
      var pct = prog.total ? Math.round(100 * prog.feitos / prog.total) : 0;
      var sec = h('section', { class: 'card hoje-dia' });
      sec.appendChild(h('div', { class: 'hoje-dia__topo' },
        h('h2', { class: 'hoje-h' }, t.nome),
        h('span', { class: 'chip chip--info' }, ui.icon('relogio', { tamanho: 16 }), ' ' + t.minutos + ' min')));
      sec.appendChild(h('div', { class: 'hoje-prog' },
        h('div', { class: 'hoje-prog__barra', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(prog.total), 'aria-valuenow': String(prog.feitos), 'aria-label': 'Exercícios feitos' },
          h('span', { class: 'hoje-prog__cheio', style: 'width:' + pct + '%' })),
        h('span', { class: 'hoje-prog__txt num' }, prog.feitos + '/' + prog.total)));

      sec.appendChild(h('p', { class: 'hoje-ciclo' },
        'Nível ' + t.nivelRotulo + ' · ' + t.rotuloCiclo + (t.contatos ? ' · cerca de ' + t.contatos + ' saltos' : '')));
      (t.avisos || []).forEach(function (av) { sec.appendChild(h('p', { class: 'hoje-aviso hoje-aviso--ciclo' }, av)); });

      if (reg.concluido) {
        sec.appendChild(h('p', { class: 'hoje-feito' }, ui.icon('check', { tamanho: 20 }),
          ' Treino concluído' + (reg.rpe ? ' · esforço ' + reg.rpe + '/10' : '')));
      }

      sec.appendChild(h('ul', { class: 'lista hoje-ex' }, t.exercicios.map(function (ex) {
        var on = !!(reg.feitos && reg.feitos[ex.id]);
        return h('li', null, h('button', {
          type: 'button', class: 'hoje-ex__item' + (on ? ' hoje-ex__item--on' : ''),
          role: 'checkbox', 'aria-checked': String(on),
          onclick: function () { store.toggleExercicio(data, ex.id); }
        },
          h('span', { class: 'hoje-ex__caixa', 'aria-hidden': 'true' }, on ? ui.icon('check', { tamanho: 22 }) : null),
          h('span', { class: 'hoje-ex__txt' },
            h('span', { class: 'hoje-ex__nome' }, ex.nome),
            h('span', { class: 'hoje-ex__meta num' }, ex.series + ' × ' + ex.reps),
            ex.nota ? h('span', { class: 'hoje-ex__nota' }, ex.nota) : null)),
          HhW.ilus ? HhW.ilus.detalhes(ex.id) : null);
      })));

      sec.appendChild(h('p', { class: 'hoje-legal' },
        'Treinos baseados em boas práticas gerais, ainda não validados por um treinador. Aterrisse macio, em piso firme, e pare se sentir dor aguda, tontura ou dor no peito.'));

      if (reg.concluido) {
        sec.appendChild(h('button', { type: 'button', class: 'btn btn--sec btn--bloco',
          onclick: function () { local.rpeAberto = false; local.sensacao = null; store.reabrirTreino(data); } }, 'Reabrir treino'));
      } else if (local.rpeAberto) {
        sec.appendChild(blocoRpe());
      } else {
        sec.appendChild(h('button', { type: 'button', class: 'btn btn--primario btn--bloco',
          onclick: function () { local.rpeAberto = true; render(container); } },
          'Concluir treino'));
        if (prog.feitos < prog.total) sec.appendChild(h('p', { class: 'hoje-aviso' }, 'Faltam ' + (prog.total - prog.feitos) + ' exercícios. Você pode concluir mesmo assim.'));
      }
      return sec;
    }

    function proximo() {
      var sem = plan.semana(data), prox = null, i;
      var seguinte = plan.semana(plan.somarDias(plan.segunda(data), 7));
      var todos = sem.concat(seguinte);
      for (i = 0; i < todos.length; i++) {
        if (todos[i].data > data && todos[i].tipo === 'treino') { prox = todos[i]; break; }
      }
      if (!prox) return null;
      return h('p', { class: 'hoje-prox' }, 'Próximo treino: ' + ui.fmtData(prox.data, 'curta') + (prox.treino ? ' · ' + prox.treino.nome : ''));
    }

    function blocoRpe() {
      var sens = [['facil', 'Fácil'], ['certo', 'Certo'], ['dificil', 'Difícil']];
      return h('div', { class: 'hoje-rpe', role: 'group', 'aria-label': 'Como foi o treino' },
        h('p', { class: 'hoje-rpe__t' }, 'Como foi o treino para você?'),
        h('div', { class: 'hoje-sens' }, sens.map(function (x) {
          return h('button', {
            type: 'button', class: 'hoje-sens__b' + (local.sensacao === x[0] ? ' hoje-sens__b--on' : ''),
            'aria-pressed': String(local.sensacao === x[0]),
            onclick: function () { local.sensacao = x[0]; render(container); }
          }, x[1]);
        })),
        h('p', { class: 'hoje-rpe__t hoje-rpe__t--sec' }, 'Esforço de 1 a 10 (opcional)'),
        h('div', { class: 'hoje-rpe__grade' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
          return h('button', {
            type: 'button', class: 'hoje-rpe__n num' + (local.rpe === n ? ' hoje-rpe__n--on' : ''),
            'aria-pressed': String(local.rpe === n),
            onclick: function () { local.rpe = local.rpe === n ? null : n; render(container); }
          }, String(n));
        })),
        h('div', { class: 'hoje-rpe__acoes' },
          h('button', { type: 'button', class: 'btn btn--sec', onclick: function () { local.rpeAberto = false; local.rpe = null; local.sensacao = null; render(container); } }, 'Voltar'),
          h('button', {
            type: 'button', class: 'btn btn--primario', disabled: local.sensacao ? null : 'disabled',
            onclick: function () {
              var sv = local.sensacao; if (!sv) return;
              var r = local.rpe;
              local.rpeAberto = false; local.rpe = null; local.sensacao = null; local.gerandoDica = true;
              store.concluirTreino(data, { rpe: r });
              var res = store.registrarSensacao(data, sv);
              var rot = { comecar: 'Começar', construir: 'Construir', avancar: 'Avançar' };
              if (res && res.mudou === 'subiu') ui.toast('Treino concluído. Você subiu para o nível ' + rot[res.nivel] + '!');
              else if (res && res.mudou === 'desceu') ui.toast('Treino concluído. Voltamos para o nível ' + rot[res.nivel] + ' para você ganhar base.');
              else ui.toast('Treino concluído. Bom trabalho!');
              var fim = function () { local.gerandoDica = false; if (container.isConnected) render(container); };
              try { Promise.resolve(HhW.ai && HhW.ai.dicaAutomatica('treino')).then(fim, fim); } catch (e) { fim(); }
            }
          }, 'Concluir')));
    }

    /* ---------- check-in ---------- */
    function blocoCheckin() {
      var hojeCorpo = (estado.corpo || []).filter(function (c) { return c.data === data; })[0] || {};
      var cp = ui.campo({ rotulo: 'Peso', tipo: 'number', valor: hojeCorpo.peso != null ? hojeCorpo.peso : '', min: 30, max: 250, passo: 0.1, sufixo: 'kg', id: 'hoje-peso' });
      cp.input.setAttribute('inputmode', 'decimal');
      var cs = ui.campo({ rotulo: 'Sono', tipo: 'number', valor: hojeCorpo.sono != null ? hojeCorpo.sono : '', min: 0, max: 24, passo: 0.5, sufixo: 'h', id: 'hoje-sono' });
      cs.input.setAttribute('inputmode', 'decimal');
      var salvo = hojeCorpo.peso != null || hojeCorpo.sono != null;
      return h('section', { class: 'card hoje-checkin' },
        h('h2', { class: 'hoje-h' }, 'Check-in de hoje'),
        h('form', {
          class: 'hoje-checkin__form',
          onsubmit: function (e) {
            e.preventDefault();
            var p = num(cp.input.value), s = num(cs.input.value);
            if (p === null && s === null) { ui.toast('Digite o peso ou as horas de sono.'); return; }
            if ((p !== null && (p < 30 || p > 250)) || (s !== null && (s < 0 || s > 24))) { ui.toast('Confira os valores digitados.'); return; }
            store.addCorpo({ peso: p, sono: s }, data);
            ui.toast('Check-in salvo.');
          }
        },
          h('div', { class: 'hoje-checkin__campos' }, cp.el, cs.el),
          h('button', { type: 'submit', class: 'btn btn--sec btn--bloco' }, salvo ? 'Atualizar check-in' : 'Salvar check-in')));
    }

    /* ---------- dica ---------- */
    function blocoDica() {
      var sec = h('section', { class: 'card hoje-dica', 'aria-live': 'polite' });
      sec.appendChild(h('h2', { class: 'hoje-h' }, 'Dica do treinador'));
      if (local.gerandoDica) {
        sec.appendChild(h('div', { class: 'hoje-dica__carregando', role: 'status' },
          h('span', { class: 'hoje-sk' }), h('span', { class: 'hoje-sk hoje-sk--curto' }),
          h('span', { class: 'sr-only' }, 'Gerando dica')));
        return sec;
      }
      var dicas = estado.dicas || [];
      var ult = dicas.slice().sort(function (a, b) { return String(b.criadaEm).localeCompare(String(a.criadaEm)); })[0];
      if (ult) {
        sec.appendChild(h('p', { class: 'hoje-dica__texto' }, ult.texto));
        sec.appendChild(h('p', { class: 'hoje-dica__meta' },
          h('span', { class: 'chip chip--info' }, ult.fonte === 'ia' ? 'IA' : 'Regras'),
          ' ' + ui.fmtData(ult.data, 'curta')));
      } else {
        var r = HhW.rules && HhW.rules.gerar ? HhW.rules.gerar(estado) : [];
        if (r.length) {
          sec.appendChild(h('p', { class: 'hoje-dica__titulo' }, r[0].titulo));
          sec.appendChild(h('p', { class: 'hoje-dica__texto' }, r[0].texto));
          sec.appendChild(h('p', { class: 'hoje-dica__meta' }, h('span', { class: 'chip chip--' + (r[0].tom || 'info') }, 'Regras')));
        } else {
          sec.appendChild(h('p', { class: 'hoje-dica__texto' }, 'Ainda sem dicas. Conclua um treino ou registre um jogo e o app escreve a primeira.'));
        }
      }
      sec.appendChild(h('button', { type: 'button', class: 'btn btn--sec', onclick: function () { HhW.nav && HhW.nav.ir('dicas'); } }, 'Ver todas as dicas'));
      return sec;
    }
  }

  HhW.telas.hoje = { titulo: 'Hoje', render: render };
})();
