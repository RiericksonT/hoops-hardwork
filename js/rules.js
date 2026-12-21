/* HhW.rules — dicas determinísticas em pt-BR (fallback da IA). Dono: B. */
(function () {
  'use strict';
  window.HhW = window.HhW || {};

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dias(a, b) { // b - a em dias
    var pa = String(a).split('-'), pb = String(b).split('-');
    return Math.round((new Date(+pb[0], +pb[1] - 1, +pb[2], 12) - new Date(+pa[0], +pa[1] - 1, +pa[2], 12)) / 86400000);
  }
  function arr(v) { return Array.isArray(v) ? v.filter(function (x) { return x && typeof x === 'object' && typeof x.data === 'string'; }) : []; }
  function numero(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function media(l) { return l.length ? l.reduce(function (s, x) { return s + x; }, 0) / l.length : null; }
  function f1(n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); }
  function ult(l, n) { return l.slice(-n); }
  function soma(l, k) { return l.reduce(function (s, x) { return s + (numero(x[k]) || 0); }, 0); }
  function plural(n, s, p) { return n === 1 ? s : p; }

  function gerar(estado) {
    var e = estado && typeof estado === 'object' ? estado : {};
    var perfil = e.perfil && typeof e.perfil === 'object' ? e.perfil : {};
    var saltos = arr(e.saltos).filter(function (s) { return numero(s.altura) !== null; });
    var handles = arr(e.handles).filter(function (h) { return numero(h.reps) !== null; });
    var corpo = arr(e.corpo);
    var jogos = arr(e.jogos);
    var treinos = e.treinos && typeof e.treinos === 'object' ? e.treinos : {};
    var hoje = iso(new Date());
    var out = [];
    function add(prio, id, tom, titulo, texto) { out.push({ prio: prio, id: id, tom: tom, titulo: titulo, texto: texto }); }

    // --- falta de dados ---
    if (saltos.length === 0) {
      add(1, 'sem-salto', 'info', 'Registre o seu primeiro salto',
        'Marque o alcance parado e o alcance no salto na parede. Sem esse número eu não tenho como medir o que está funcionando.');
    } else if (saltos.length === 1) {
      add(2, 'um-salto', 'info', 'Falta um segundo ponto',
        'Com uma medida só não dá para ver tendência. Meça de novo daqui a uma semana, no mesmo horário e com a mesma marca na parede.');
    }
    if (handles.length === 0) {
      add(8, 'sem-handles', 'info', 'Faça o teste de handles',
        'Conte quantos crossovers você faz em 30 s e registre. Fica sendo o ponto de partida para os próximos treinos.');
    }
    if (jogos.length === 0) {
      add(9, 'sem-jogo', 'info', 'Registre o rachão',
        'Depois do próximo jogo, anote pontos, assistências, erros e arremessos. É com isso que eu leio como o treino aparece em quadra.');
    }

    // --- salto ---
    if (saltos.length >= 2) {
      var recorde = Math.max.apply(null, saltos.map(function (s) { return s.altura; }));
      var ultimo = saltos[saltos.length - 1];
      var janela = saltos.filter(function (s) { return dias(s.data, hoje) <= 21 && dias(s.data, hoje) >= 0; });
      var alturasJ = janela.map(function (s) { return s.altura; });
      var span = janela.length >= 2 ? dias(janela[0].data, janela[janela.length - 1].data) : 0;
      var estagnado = janela.length >= 2 && span >= 14 && (Math.max.apply(null, alturasJ) - Math.min.apply(null, alturasJ)) <= 1;
      var quedaPico = ultimo.altura <= recorde - 2 && saltos.length >= 3 && dias(ultimo.data, hoje) <= 21;

      if (quedaPico) {
        add(2, 'queda-pico', 'alerta', 'Salto abaixo do seu melhor',
          'Seu último salto (' + f1(ultimo.altura) + ' cm) ficou ' + f1(recorde - ultimo.altura) + ' cm abaixo do recorde de ' + f1(recorde) +
          ' cm. Oscilação é normal, mas veja o sono e o cansaço dos últimos dias. Se estiver pesado, tire um dia de pliometria e meça de novo descansado.');
      } else if (estagnado) {
        add(2, 'estagnado', 'alerta', 'Salto parado há 3 semanas',
          'Seu salto ficou em torno de ' + f1(alturasJ[alturasJ.length - 1]) + ' cm nas últimas semanas. Varie o estímulo: troque a ordem dos exercícios, ' +
          'mude a altura do caixote e garanta um dia de descanso completo antes de medir.');
      } else if (ultimo.altura >= recorde) {
        add(3, 'recorde', 'bom', 'Novo melhor salto: ' + f1(ultimo.altura) + ' cm',
          'Esse é o seu recorde registrado. Mantenha a rotina que te trouxe aqui e não aumente tudo de uma vez.');
      }

      // ritmo e meta
      var primeiro = saltos[0], semanas = dias(primeiro.data, ultimo.data) / 7;
      var meta = numero(perfil.metaSalto);
      if (semanas >= 2) {
        var ritmo = (ultimo.altura - primeiro.altura) / semanas;
        if (meta && meta > 0 && meta > ultimo.altura) {
          if (ritmo > 0.05) {
            var faltam = Math.ceil((meta - ultimo.altura) / ritmo);
            add(4, 'ritmo-meta', 'info', 'Rumo aos ' + f1(meta) + ' cm',
              'Você está subindo cerca de ' + f1(ritmo) + ' cm por semana. Nesse ritmo, faltariam umas ' + faltam + ' ' + plural(faltam, 'semana', 'semanas') +
              ', mas o ritmo costuma desacelerar. Tome como referência e não como promessa.');
          } else {
            add(4, 'ritmo-meta', 'alerta', 'Meta de ' + f1(meta) + ' cm parada',
              'Seu salto não está subindo no ritmo que a meta pede. Revise constância de treino, sono e descanso antes de mexer em volume.');
          }
        } else if (ritmo > 0.05) {
          add(5, 'ritmo', 'info', 'Salto em alta',
            'De ' + f1(primeiro.altura) + ' para ' + f1(ultimo.altura) + ' cm em ' + Math.round(semanas) + ' semanas, algo como ' + f1(ritmo) +
            ' cm por semana. Esse ritmo cai com o tempo, o que é esperado.');
        }
      }
    }

    // --- handles ---
    if (handles.length >= 2) {
      var h1 = handles[handles.length - 1], h0 = handles[handles.length - 2];
      if (h1.reps > h0.reps) {
        add(6, 'handles-sobe', 'bom', 'Handles evoluindo',
          'Foram ' + h1.reps + ' crossovers em 30 s, contra ' + h0.reps + ' no teste anterior. Segue controlando a bola antes de acelerar.');
      } else if (h1.reps < h0.reps - 2) {
        add(6, 'handles-cai', 'info', 'Handles abaixo do último teste',
          h1.reps + ' contra ' + h0.reps + ' do teste anterior. Pode ser cansaço. Refaça o teste num dia descansado antes de se preocupar.');
      }
    }

    // --- sono ---
    var sonos = ult(corpo.filter(function (c) { return numero(c.sono) !== null && dias(c.data, hoje) <= 7 && dias(c.data, hoje) >= 0; }), 7)
      .map(function (c) { return c.sono; });
    if (sonos.length >= 3) {
      var ms = media(sonos);
      if (ms < 7) {
        add(3, 'sono-baixo', 'alerta', 'Sono curto na semana',
          'Média de ' + f1(ms) + ' h por noite nos últimos dias. Sono é onde o corpo recupera da pliometria, então ' +
          (ms < 6 ? 'considere trocar um treino pesado por um leve até normalizar.' : 'tente chegar perto de 8 h nos dias de treino.'));
      } else if (ms >= 8) {
        add(7, 'sono-bom', 'bom', 'Sono em dia', 'Média de ' + f1(ms) + ' h por noite. Isso ajuda a recuperar e a render nos treinos.');
      }
    }

    // --- constância ---
    var alvo = perfil.diasPorSemana === 2 ? 2 : 3;
    var feitos7 = 0, feitos14 = 0;
    Object.keys(treinos).forEach(function (d) {
      var t = treinos[d];
      if (!t || t.concluido !== true) return;
      var dd = dias(d, hoje);
      if (dd >= 0 && dd <= 6) feitos7++;
      if (dd >= 0 && dd <= 13) feitos14++;
    });
    var temAlgum = Object.keys(treinos).some(function (d) { return treinos[d] && treinos[d].concluido === true; });
    if (feitos7 >= alvo) {
      add(4, 'constancia-boa', 'bom', 'Semana cumprida',
        feitos7 + ' ' + plural(feitos7, 'treino feito', 'treinos feitos') + ' nos últimos 7 dias. Constância é o que mais move o salto.');
    } else if (temAlgum && feitos14 === 0) {
      add(3, 'constancia-parada', 'alerta', 'Treinos parados',
        'Faz duas semanas sem treino concluído. Não precisa recomeçar do zero: faça só uma sessão curta hoje e retome o ritmo.');
    } else if (!temAlgum && saltos.length + handles.length + jogos.length > 0) {
      add(5, 'constancia-inicio', 'info', 'Marque os treinos que fizer',
        'Ainda não há treino concluído. Termine o de hoje e marque os exercícios para eu acompanhar a sua constância.');
    }

    // --- jogos ---
    var recentes = ult(jogos, 3);
    var cans = recentes.map(function (j) { return numero(j.cansaco); }).filter(function (c) { return c !== null; });
    if (cans.length >= 2 && media(cans) >= 8) {
      add(3, 'cansaco-alto', 'alerta', 'Você sai muito cansado do rachão',
        'Cansaço médio de ' + f1(media(cans)) + ' de 10 nos últimos jogos. Dê prioridade ao descanso no dia anterior e evite pliometria pesada logo antes de jogar.');
    }
    var cincoJ = ult(jogos, 5);
    var fga = soma(cincoJ, 'fga'), fgm = soma(cincoJ, 'fgm');
    if (fga >= 10) {
      var pct = Math.round(100 * fgm / fga);
      if (pct < 35) {
        add(5, 'arremesso-baixo', 'alerta', 'Arremesso em ' + pct + '% no rachão',
          fgm + ' em ' + fga + ' nos últimos jogos. Em casa, repita o trabalho de forma de perto e priorize arremessos de bom ritmo, sem forçar.');
      } else if (pct >= 50) {
        add(6, 'arremesso-bom', 'bom', 'Arremesso em ' + pct + '% no rachão',
          fgm + ' em ' + fga + ' nos últimos jogos. Siga escolhendo bons arremessos.');
      }
    }
    var tr = soma(recentes, 'tov'), as = soma(recentes, 'ast');
    if (recentes.length >= 2 && tr >= 4 && tr > as) {
      add(4, 'erros', 'alerta', 'Mais erros do que assistências',
        tr + ' erros contra ' + as + ' assistências nos últimos jogos. O trabalho de handles com a mão fraca e o drible sem olhar a bola ajuda a segurar a posse.');
    }

    // ordena por relevância (prio menor = mais relevante), estável
    var ordenado = out.map(function (x, i) { return [x, i]; })
      .sort(function (a, b) { return a[0].prio - b[0].prio || a[1] - b[1]; })
      .map(function (x) { return x[0]; })
      .slice(0, 6)
      .map(function (x) { return { id: x.id, tom: x.tom, titulo: x.titulo, texto: x.texto }; });

    if (!ordenado.length) {
      ordenado.push({ id: 'seguir', tom: 'info', titulo: 'Siga o plano',
        texto: 'Nada fora do normal nos seus números. Faça os treinos da semana, registre o salto uma vez por semana e leve o rachão como teste.' });
    }
    return ordenado;
  }

  window.HhW.rules = { gerar: gerar };
})();
