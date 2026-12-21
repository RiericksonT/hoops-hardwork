/* Tela Agenda: semana em 7 linhas, navegação entre semanas, detalhe do dia inline. */
(function () {
  'use strict';
  var HhW = (window.HhW = window.HhW || {});
  HhW.telas = HhW.telas || {};

  var local = { semana: null, aberto: null };

  var FOCO = { salto: 'Salto', handles: 'Handles', arremesso: 'Arremesso', forca: 'Força', aquecimento: 'Aquecimento' };
  var STATUS = {
    feito: ['Feito', 'bom'], pendente: ['Pendente', 'alerta'],
    pulado: ['Pulado', 'alerta'], futuro: ['Agendado', 'info']
  };

  function render(container) {
    var ui = HhW.ui, h = ui.h, store = HhW.store, plan = HhW.plan;
    var hoje = store.hoje();
    var estado = store.get();
    if (!local.semana) local.semana = plan.segunda(hoje);
    var semana = plan.semana(local.semana);
    var ehAtual = local.semana === plan.segunda(hoje);

    container.textContent = '';
    container.className = 'tela agenda';
    container.appendChild(h('h1', { class: 'titulo-tela' }, 'Agenda'));

    var fim = semana[6].data;
    container.appendChild(h('div', { class: 'agenda-nav' },
      h('button', { type: 'button', class: 'btn btn--sec agenda-nav__b', 'aria-label': 'Semana anterior', onclick: function () { mover(-7); } }, ui.icon('seta-esq', { tamanho: 22 })),
      h('div', { class: 'agenda-nav__txt' },
        h('span', { class: 'agenda-nav__faixa num' }, ui.fmtData(semana[0].data, 'curta') + ' a ' + ui.fmtData(fim, 'curta')),
        h('span', { class: 'agenda-nav__sub' }, ehAtual ? 'Esta semana' : 'Fora da semana atual')),
      h('button', { type: 'button', class: 'btn btn--sec agenda-nav__b', 'aria-label': 'Próxima semana', onclick: function () { mover(7); } }, ui.icon('seta-dir', { tamanho: 22 }))));
    if (!ehAtual) {
      container.appendChild(h('button', { type: 'button', class: 'btn btn--sec btn--bloco agenda-voltar',
        onclick: function () { local.semana = plan.segunda(hoje); local.aberto = null; render(container); } }, 'Voltar para esta semana'));
    }

    var temTreino = semana.some(function (d) { return d.tipo === 'treino' && d.treino; });
    if (!temTreino) {
      container.appendChild(h('div', { class: 'vazio' },
        h('p', null, 'Nenhum treino nesta semana.'),
        h('p', null, 'Os dias de treino e do rachão vêm do seu perfil. Ajuste em Dicas e Config.')));
    }

    container.appendChild(h('ul', { class: 'lista agenda-lista' }, semana.map(linha)));

    function mover(n) {
      local.semana = plan.somarDias(local.semana, n);
      local.aberto = null;
      render(container);
    }

    function linha(d) {
      var aberto = local.aberto === d.data;
      var ehHoje = d.data === hoje;
      var titulo, sub, chip;
      if (d.tipo === 'treino' && d.treino) {
        titulo = d.treino.nome;
        sub = (FOCO[d.treino.foco] || d.treino.foco) + ' · ' + d.treino.minutos + ' min';
        var st = STATUS[d.status] || STATUS.futuro;
        chip = h('span', { class: 'chip chip--' + st[1] }, st[0]);
      } else if (d.tipo === 'rachao') {
        titulo = 'Rachão'; sub = 'Jogo na quadra';
        chip = d.data > hoje ? h('span', { class: 'chip chip--info' }, 'Agendado') : null;
      } else {
        titulo = 'Descanso'; sub = 'Recuperação'; chip = null;
      }
      var li = h('li', { class: 'agenda-dia agenda-dia--' + d.tipo + (ehHoje ? ' agenda-dia--hoje' : '') + (aberto ? ' agenda-dia--aberto' : '') });
      var podeAbrir = d.tipo === 'treino' && d.treino;
      var cab = h('button', {
        type: podeAbrir ? 'button' : 'button', class: 'agenda-dia__cab',
        'aria-expanded': podeAbrir ? String(aberto) : null,
        disabled: podeAbrir ? null : 'disabled',
        onclick: function () { local.aberto = aberto ? null : d.data; render(container); }
      },
        h('span', { class: 'agenda-dia__data' },
          h('span', { class: 'agenda-dia__dow' }, ui.nomeDoDia(d.dow, 'curto')),
          h('span', { class: 'agenda-dia__dia num' }, d.data.slice(8))),
        h('span', { class: 'agenda-dia__txt' },
          h('span', { class: 'agenda-dia__titulo' }, titulo),
          h('span', { class: 'agenda-dia__sub' }, (ehHoje ? 'Hoje · ' : '') + sub)),
        chip);
      li.appendChild(cab);
      if (aberto && podeAbrir) li.appendChild(detalhe(d));
      return li;
    }

    function detalhe(d) {
      var reg = (estado.treinos && estado.treinos[d.data]) || { feitos: {} };
      var marcavel = d.data <= hoje;
      var prog = plan.progressoDia(d.data);
      var box = h('div', { class: 'agenda-det' });
      box.appendChild(h('p', { class: 'agenda-det__resumo' },
        ui.fmtData(d.data, 'longa') + ' · ' + prog.feitos + ' de ' + prog.total + ' exercícios'
        + (reg.concluido && reg.rpe ? ' · esforço ' + reg.rpe + '/10' : '')));
      box.appendChild(h('ul', { class: 'lista hoje-ex' }, d.treino.exercicios.map(function (ex) {
        var on = !!(reg.feitos && reg.feitos[ex.id]);
        var conteudo = [
          h('span', { class: 'hoje-ex__caixa' + (marcavel ? '' : ' hoje-ex__caixa--off'), 'aria-hidden': 'true' }, on ? ui.icon('check', { tamanho: 22 }) : null),
          h('span', { class: 'hoje-ex__txt' },
            h('span', { class: 'hoje-ex__nome' }, ex.nome),
            h('span', { class: 'hoje-ex__meta num' }, ex.series + ' × ' + ex.reps),
            ex.nota ? h('span', { class: 'hoje-ex__nota' }, ex.nota) : null)
        ];
        var ver = HhW.ilus ? HhW.ilus.detalhes(ex.id) : null;
        if (!marcavel) return h('li', null, h('div', { class: 'hoje-ex__item hoje-ex__item--leitura' }, conteudo), ver);
        return h('li', null, h('button', {
          type: 'button', class: 'hoje-ex__item' + (on ? ' hoje-ex__item--on' : ''),
          role: 'checkbox', 'aria-checked': String(on),
          onclick: function () { store.toggleExercicio(d.data, ex.id); }
        }, conteudo), ver);
      })));
      if (!marcavel) box.appendChild(h('p', { class: 'agenda-det__aviso' }, 'Dá para marcar os exercícios a partir do próprio dia.'));
      return box;
    }
  }

  HhW.telas.agenda = { titulo: 'Agenda', render: render };
})();
