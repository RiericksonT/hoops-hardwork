/* HhW.plan — agenda semanal e montagem dos treinos. Dono: B (reescrito com as decisões do conselho).
 *
 * Estrutura:
 *  - 3 encaixes: A = salto + força, B = força + handles, C = handles (só em semanas de 3 treinos). 2 treinos = A e B.
 *  - 3 níveis (comecar, construir, avancar) mudam as variações e o limite de contatos de salto por treino.
 *  - Ciclo de 4 semanas: semanas 1-3 sobem o volume, semana 4 é leve (~60%) com reteste de salto e handles.
 *  - O treino A fica de 48 a 72 h antes do rachão; no dia anterior ao rachão só handles (ou B reduzido).
 *  - Sono < 6 h no dia corta 30% das séries de salto.
 * ATENÇÃO: a lista e os números NÃO foram validados por um treinador. São boas práticas gerais.
 */
(function () {
  'use strict';
  window.HhW = window.HhW || {};

  // ---------- datas (segunda = 0 ... domingo = 6) ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parse(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3], 12);
    return isNaN(d.getTime()) ? null : d;
  }
  function fmt(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hojeISO() { return fmt(new Date()); }
  function valida(iso) { var d = parse(iso); return d ? fmt(d) : hojeISO(); }
  function somarDias(iso, n) {
    var d = parse(iso) || new Date();
    d.setDate(d.getDate() + (Number(n) || 0));
    return fmt(d);
  }
  function dow(iso) { return ((parse(iso) || new Date()).getDay() + 6) % 7; }
  function segunda(iso) { iso = valida(iso); return somarDias(iso, -dow(iso)); }
  function diasEntre(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }

  // ---------- ciclo de 4 semanas ----------
  function semanaAbsoluta(iso, perfil) {
    var inicio = perfil && perfil.inicioPlano ? perfil.inicioPlano : segunda(hojeISO());
    return Math.floor(diasEntre(segunda(inicio), segunda(iso)) / 7);
  }
  function cicloDe(iso, perfil) {
    var n = semanaAbsoluta(iso, perfil);
    var sem = (((n % 4) + 4) % 4) + 1;
    return { semana: sem, deload: sem === 4, absoluta: n };
  }

  // ---------- progressão ----------
  // base = [series, reps]. Semana 1: base; 2: +1 rep; 3: +1 série; 4 (leve): ~60% das séries.
  function progride(base, sem) {
    var s = base[0], r = base[1];
    if (sem === 2) r += 1;
    else if (sem === 3) s += 1;
    else if (sem === 4) s = Math.max(1, Math.round(s * 0.6));
    return [s, r];
  }
  // handles por tempo: base = [series, segundos]. Semana 2 e 3: +10 s; semana 4: ~60% das séries.
  function progrideTempo(base, sem) {
    var s = base[0], seg = base[1];
    if (sem === 2 || sem === 3) seg += 10;
    else if (sem === 4) s = Math.max(1, Math.round(s * 0.6));
    return [s, seg];
  }

  var NIVEL_ROTULO = { comecar: 'Começar', construir: 'Construir', avancar: 'Avançar' };
  var TETO = { comecar: 60, construir: 100, avancar: 120 }; // contatos de salto por treino (referência)
  var RESTRICAO = [
    '',
    '',
    'Esta semana, faça com uma restrição: pise num degrau baixo, ou segure uma bola de tênis na outra mão, ou olhe um ponto fixo à frente.',
    ''
  ];
  var HABILIDADE = ['Dentro e fora (in-and-out)', 'Oito entre as pernas', 'Pound com duas bolas', 'Hesitação e saída'];

  // ---------- montagem dos exercícios ----------
  // Cada item: { id, nome, series, reps, nota, min, contatos, corte }
  // corte = ordem em que o item sai quando o treino passa de 30 min (menor sai primeiro).
  function item(id, nome, series, reps, nota, min, contatos, corte) {
    return { id: id, nome: nome, series: series, reps: reps, nota: nota || '', min: min, contatos: contatos || 0, corte: corte || 0 };
  }
  function porNivel(nivel, a, b, c) { return nivel === 'avancar' ? c : nivel === 'construir' ? b : a; }

  function mobilidade() {
    return item('aq-mobilidade', 'Mobilidade e ativação', 1, '3 min',
      'Círculos de tornozelo, quadril e ombro, agachamento profundo com pausa e ponte de glúteo. Faça antes de qualquer salto.', 3);
  }

  function aterrissagem(ctx) {
    var uni = ctx.nivel !== 'comecar';
    var base = porNivel(ctx.nivel, [2, 4], [2, 3], [2, 3]);
    var p = progride(base, ctx.sem), s = ctx.fatorSalto(p[0]);
    var por = uni ? ' por perna' : '';
    return item('aterrissagem', uni ? 'Aterrissagem firme em uma perna' : 'Aterrissagem firme',
      s, p[1] + por,
      uni ? 'Salto curto, aterrisse num pé só e segure 2 s. Joelho alinhado com o pé, quadril para trás, som baixo.'
          : 'Pulo curto, aterrisse nos dois pés e segure 2 s. Joelhos macios na direção dos pés, quadril para trás, som baixo.',
      3, s * p[1] * (uni ? 2 : 1));
  }

  function cmj(ctx) {
    var base = porNivel(ctx.nivel, [2, 5], [3, 5], [3, 5]);
    var p = progride(base, ctx.sem), s = ctx.fatorSalto(p[0]);
    return item('cmj', 'Salto com contramovimento', s, String(p[1]),
      'Agache rápido e salte com intenção máxima, braços ajudando. Descanse 60 a 90 s entre séries. Pare a série se a altura cair mais de 10%.',
      4, s * p[1]);
  }

  function caixote(ctx) {
    var base = porNivel(ctx.nivel, [2, 4], [3, 5], [3, 5]);
    var p = progride(base, ctx.sem), s = ctx.fatorSalto(p[0]);
    return item('caixote', 'Salto no caixote, descendo andando', s, String(p[1]),
      'Escolha um degrau ou caixote em que você aterrisse estável, sem afundar. Desça andando, nunca pulando. Descanse 60 a 90 s.',
      4, s * p[1]);
  }

  function profundidade(ctx) {
    var p = progride([2, 3], ctx.sem), s = ctx.fatorSalto(p[0]);
    return item('profundidade', 'Salto de profundidade baixo (20 a 30 cm)', s, String(p[1]),
      'Desça do degrau baixo, toque o chão e salte na hora, o mais alto possível. Chão rápido, sem afundar. Descanse 90 s. Pare ao sentir dor no joelho.',
      3, s * p[1], 3);
  }

  function unilateral(ctx) {
    var p = progride([2, 3], ctx.sem), s = ctx.fatorSalto(p[0]);
    return item('salto-unilateral', 'Salto em um pé no degrau', s, p[1] + ' por perna',
      'Um pé no degrau, empurre forte e use o braço oposto. Aterrisse macio. Troque de perna a cada série.',
      4, s * p[1] * 2, 2);
  }

  function pogos(ctx, leve1) {
    var base = leve1 ? [1, 10] : porNivel(ctx.nivel, [1, 10], [2, 10], [2, 10]);
    var p = leve1 ? base : progride(base, ctx.sem), s = ctx.fatorSalto(p[0]);
    return item('pogos', 'Saltos de tornozelo (pogos)', s, String(p[1]),
      'Joelhos quase retos, pouco tempo no chão, ritmo constante, como se o chão queimasse.',
      leve1 ? 2 : 3, s * p[1], leve1 ? 0 : 4);
  }

  function afundo(ctx) {
    var base = porNivel(ctx.nivel, [2, 8], [3, 8], [3, 6]);
    var p = progride(base, ctx.sem), s = ctx.fatorForca(p[0]);
    var nome = porNivel(ctx.nivel, 'Afundo (split squat)', 'Afundo búlgaro', 'Afundo búlgaro com mochila');
    var nota = 'Desça em 3 s, suba rápido, joelho na direção do pé.' +
      (ctx.nivel === 'avancar' ? ' Mochila com peso nas costas. Se for à academia, pode trocar por halteres.' : '');
    return item('afundo', nome, s, p[1] + ' por perna', nota, 5);
  }

  function stepup(ctx) {
    var base = porNivel(ctx.nivel, [2, 8], [3, 8], [3, 8]);
    var p = progride(base, ctx.sem), s = ctx.fatorForca(p[0]);
    return item('stepup', ctx.nivel === 'avancar' ? 'Step-up no degrau com mochila' : 'Step-up no degrau', s, p[1] + ' por perna',
      'Suba só com a perna de cima, sem se impulsionar com a de baixo. Desça devagar.', 5);
  }

  function romeno(ctx) {
    var base = porNivel(ctx.nivel, [2, 10], [3, 8], [3, 8]);
    var p = progride(base, ctx.sem), s = ctx.fatorForca(p[0]);
    var nome = porNivel(ctx.nivel, 'Levantamento romeno com mochila', 'Levantamento romeno em uma perna', 'Levantamento romeno em uma perna com mochila');
    return item('romeno', nome, s, String(p[1]) + (ctx.nivel === 'comecar' ? '' : ' por perna'),
      'Quadril para trás, costas retas, mochila perto das pernas. Sinta a parte de trás da coxa alongar.', 4);
  }

  function posterior(ctx) {
    var comecar = ctx.nivel === 'comecar';
    var base = comecar ? [2, 12] : porNivel(ctx.nivel, [2, 12], [2, 5], [3, 5]);
    var p = progride(base, ctx.sem), s = ctx.fatorForca(p[0]);
    return item('posterior', comecar ? 'Ponte de glúteo' : 'Nordic regressivo, com apoio',
      s, String(p[1]),
      comecar ? 'Quadril alto, aperte o glúteo no topo, sem arquear a lombar.'
              : 'Peça apoio nos pés (sob o sofá ou com ajuda), desça o corpo bem devagar e use as mãos para voltar.',
      4);
  }

  function panturrilha(ctx) {
    var base = porNivel(ctx.nivel, [2, 15], [3, 15], [3, 12]);
    var p = progride(base, ctx.sem), s = ctx.fatorForca(p[0]);
    return item('panturrilha', 'Panturrilha no degrau', s, String(p[1]) + (ctx.nivel === 'avancar' ? ' por perna' : ''),
      'Calcanhar fora do degrau, desça até alongar e suba na ponta do pé com pausa de 1 s.', 3, 0, 2);
  }

  function equilibrio() {
    return item('equilibrio', 'Equilíbrio em um pé', 2, '20 s por perna',
      'Olhos à frente, joelho macio. Depois de dominar, feche os olhos por 5 s. Protege o tornozelo no jogo.', 3);
  }

  function handlesBase(ctx) {
    var p = progrideTempo([3, 45], ctx.sem);
    var nome = porNivel(ctx.nivel, 'Handles: bola no chão e crossover', 'Handles: crossover, entre as pernas e atrás das costas', 'Handles: combos e duas bolas');
    var nota = 'Cabeça erguida, bola baixa. Uma variação por série.' + (RESTRICAO[ctx.sem - 1] ? ' ' + RESTRICAO[ctx.sem - 1] : '');
    return item('handles-base', nome, p[0], p[1] + ' s', nota, 6);
  }

  function handlesFinal(ctx) {
    var p = progrideTempo([2, 45], ctx.sem);
    return item('handles-final', 'Handles para terminar', p[0], p[1] + ' s',
      'Bola baixa e olhos à frente. Termine o treino com o controle fresco na cabeça.', 4, 0, 1);
  }

  function handlesTeste(ctx) {
    if (ctx.deload) {
      return item('handles-teste', 'Teste de handles: crossovers em 30 s', 2, '30 s',
        'Conte só os crossovers limpos (a bola bate no chão, sem andar). Vale o melhor de 2. Depois toque em "+" e registre em Handles.', 3);
    }
    return item('handles-ensaio', 'Ensaio do teste: crossovers em 30 s', 2, '30 s',
      'Mesmo exercício do teste. Foque em limpeza, não em velocidade.', 3);
  }

  function habilidade(ctx) {
    return item('handles-habilidade', 'Habilidade da semana: ' + HABILIDADE[((ctx.absoluta % 4) + 4) % 4], 2, '30 s',
      'Comece devagar e só acelere quando a bola estiver obedecendo.', 4);
  }

  function maoFraca(ctx) {
    return item('handles-mao-fraca', 'Mão fraca: crossover e saída', 3, '8 por lado',
      'Drible com a mão fraca, cruze e saia em dois passos curtos.', 4);
  }

  function testeSalto() {
    return item('teste-salto', 'Teste de salto na parede', 3, '1',
      'Descanse bem entre tentativas. Vale a melhor das 3. Depois toque em "+" e registre em Salto.', 2, 3, 1);
  }

  function montarTreino(tipo, ctx) {
    var lista = [];
    if (tipo === 'A') {
      lista = [mobilidade(), aterrissagem(ctx), cmj(ctx), caixote(ctx)];
      if (ctx.nivel === 'avancar') lista.push(profundidade(ctx), unilateral(ctx));
      lista.push(pogos(ctx), afundo(ctx), panturrilha(ctx), handlesFinal(ctx));
      if (ctx.deload) lista.push(testeSalto());
    } else if (tipo === 'B') {
      lista = [mobilidade(), stepup(ctx), romeno(ctx), posterior(ctx), panturrilha(ctx), handlesBase(ctx), handlesTeste(ctx)];
    } else {
      lista = [mobilidade(), equilibrio(), handlesBase(ctx), handlesTeste(ctx), habilidade(ctx), maoFraca(ctx)];
      if (!ctx.somaJuntoDeA) lista.push(pogos(ctx, true));
    }
    // corta o que passar de 30 min (sai primeiro o de menor "corte")
    function total() { return lista.reduce(function (s, e) { return s + e.min; }, 0); }
    while (total() > 30) {
      var alvo = -1;
      lista.forEach(function (e, i) { if (e.corte > 0 && (alvo < 0 || e.corte < lista[alvo].corte)) alvo = i; });
      if (alvo < 0) break;
      lista.splice(alvo, 1);
    }
    return lista;
  }

  var TIPOS = {
    A: { id: 'salto-forca', nome: 'Salto e força', foco: 'salto' },
    B: { id: 'forca-handles', nome: 'Força e handles', foco: 'forca' },
    C: { id: 'handles', nome: 'Handles', foco: 'handles' }
  };

  function treinoDoDia(iso, tipo, perfil, opc) {
    opc = opc || {};
    var ciclo = cicloDe(iso, perfil);
    var nivel = perfil && NIVEL_ROTULO[perfil.nivel] ? perfil.nivel : 'comecar';
    var fatorSono = opc.sonoBaixo ? 0.7 : 1;
    var fatorForca = opc.vespera ? 0.6 : 1;
    var ctx = {
      nivel: nivel, sem: ciclo.semana, deload: ciclo.deload, absoluta: ciclo.absoluta,
      somaJuntoDeA: !!opc.somaJuntoDeA,
      fatorSalto: function (s) { return Math.max(1, Math.round(s * fatorSono)); },
      fatorForca: function (s) { return Math.max(1, Math.round(s * fatorForca)); }
    };
    var exs = montarTreino(tipo, ctx);
    var min = exs.reduce(function (s, e) { return s + e.min; }, 0);
    var contatos = exs.reduce(function (s, e) { return s + e.contatos; }, 0);
    var t = TIPOS[tipo];
    var avisos = [];
    if (ciclo.deload) avisos.push('Semana leve: menos séries e reteste. Seu corpo se adapta no descanso.');
    if (opc.sonoBaixo) avisos.push('Você dormiu menos de 6 h: os saltos foram reduzidos em cerca de 30% hoje.');
    if (opc.vespera) avisos.push('Véspera do rachão: faça leve e pare antes de cansar.');
    return {
      id: t.id, nome: t.nome, foco: t.foco,
      minutos: Math.max(20, Math.min(30, min)),
      exercicios: exs.map(function (e) { return { id: e.id, nome: e.nome, series: e.series, reps: e.reps, nota: e.nota }; }),
      nivel: nivel, nivelRotulo: NIVEL_ROTULO[nivel],
      semanaCiclo: ciclo.semana, rotuloCiclo: 'Semana ' + ciclo.semana + ' de 4', deload: ciclo.deload,
      contatos: contatos, tetoContatos: TETO[nivel],
      avisos: avisos
    };
  }

  // ---------- distribuição semanal ----------
  function diasDeTreino(perfil) {
    perfil = perfil || {};
    var n = perfil.diasPorSemana === 2 ? 2 : 3;
    var rach = Number.isInteger(perfil.rachaoDia) && perfil.rachaoDia >= 0 && perfil.rachaoDia <= 6 ? perfil.rachaoDia : 5;
    var escolhidos = [];
    (Array.isArray(perfil.diasSemana) ? perfil.diasSemana : []).forEach(function (d) {
      if (Number.isInteger(d) && d >= 0 && d <= 6 && d !== rach && escolhidos.indexOf(d) < 0) escolhidos.push(d);
    });
    escolhidos.sort(function (a, b) { return a - b; });
    while (escolhidos.length < n) {
      var melhor = -1, melhorDist = -1;
      for (var d = 0; d < 7; d++) {
        if (d === rach || escolhidos.indexOf(d) >= 0) continue;
        var dist = 7;
        escolhidos.forEach(function (e) { dist = Math.min(dist, Math.min(Math.abs(d - e), 7 - Math.abs(d - e))); });
        if (dist > melhorDist) { melhorDist = dist; melhor = d; }
      }
      if (melhor < 0) break;
      escolhidos.push(melhor);
      escolhidos.sort(function (a, b) { return a - b; });
    }
    if (escolhidos.length > n) {
      var out = [];
      for (var i = 0; i < n; i++) out.push(escolhidos[Math.round(i * (escolhidos.length - 1) / (n - 1))]);
      escolhidos = out;
    }
    return escolhidos;
  }

  function rachaoDoPerfil(perfil) {
    var r = perfil && perfil.rachaoDia;
    return Number.isInteger(r) && r >= 0 && r <= 6 ? r : 5;
  }

  // Devolve { dow: 'A'|'B'|'C' }. A fica de 48 a 72 h antes do rachão; o dia de véspera é o mais leve.
  function tiposDosDias(dias, rach) {
    var tipos = {};
    if (!dias.length) return tipos;
    var ate = function (d) { return (rach - d + 7) % 7; }; // dias até o rachão (1..6)
    var alvoA = dias[0], melhor = 99;
    dias.forEach(function (d) {
      var a = ate(d);
      if (a < 2) return; // nunca A na véspera
      var dist = Math.abs(a - 2.5);
      if (dist < melhor) { melhor = dist; alvoA = d; }
    });
    tipos[alvoA] = 'A';
    var restantes = dias.filter(function (d) { return d !== alvoA; });
    restantes.sort(function (a, b) { return ate(a) - ate(b); }); // mais perto do rachão primeiro
    if (restantes.length === 1) {
      tipos[restantes[0]] = 'B';
    } else if (restantes.length >= 2) {
      tipos[restantes[0]] = 'C'; // o mais perto do rachão fica só com handles
      tipos[restantes[1]] = 'B';
    }
    return tipos;
  }

  function estado() {
    var s = window.HhW.store;
    return s && typeof s.get === 'function' ? s.get() : null;
  }
  function temJogo(est, iso) {
    return !!(est && Array.isArray(est.jogos) && est.jogos.some(function (j) { return j && j.data === iso; }));
  }
  function sonoDoDia(est, iso) {
    var r = est && Array.isArray(est.corpo) ? est.corpo.filter(function (c) { return c && c.data === iso; })[0] : null;
    return r && typeof r.sono === 'number' ? r.sono : null;
  }
  function adjacentes(a, b) { var d = Math.abs(a - b); return d === 1 || d === 6; }

  function dia(dataISO) {
    var iso = valida(dataISO);
    var est = estado() || {};
    var perfil = est.perfil || {};
    var d = dow(iso);
    var rach = rachaoDoPerfil(perfil);
    var dias = diasDeTreino(perfil);
    var hoje = hojeISO();
    var futuro = iso > hoje;
    var registro = est.treinos && est.treinos[iso];
    var tipo, treino = null, status;

    if (d === rach) {
      tipo = 'rachao';
      status = temJogo(est, iso) ? 'feito' : futuro ? 'futuro' : iso === hoje ? 'pendente' : 'pulado';
    } else if (dias.indexOf(d) >= 0) {
      tipo = 'treino';
      var tipos = tiposDosDias(dias, rach);
      var letra = tipos[d] || 'A';
      var diaA = null;
      Object.keys(tipos).forEach(function (k) { if (tipos[k] === 'A') diaA = Number(k); });
      var sono = sonoDoDia(est, iso);
      treino = treinoDoDia(iso, letra, perfil, {
        sonoBaixo: sono !== null && sono < 6,
        vespera: letra === 'B' && ((rach - d + 7) % 7) === 1,
        somaJuntoDeA: letra === 'C' && diaA !== null && adjacentes(d, diaA)
      });
      if (registro && registro.concluido === true) status = 'feito';
      else if (futuro) status = 'futuro';
      else if (iso === hoje) status = 'pendente';
      else status = 'pulado';
    } else {
      tipo = 'descanso';
      status = futuro ? 'futuro' : 'feito';
    }
    return { data: iso, dow: d, tipo: tipo, treino: treino, status: status };
  }

  function semana(dataISO) {
    var seg = segunda(dataISO), out = [];
    for (var i = 0; i < 7; i++) out.push(dia(somarDias(seg, i)));
    return out;
  }

  function progressoDia(dataISO) {
    var dd = dia(dataISO);
    if (!dd.treino) return { feitos: 0, total: 0 };
    var est = estado() || {};
    var reg = est.treinos && est.treinos[dd.data];
    var feitosMap = reg && reg.feitos && typeof reg.feitos === 'object' ? reg.feitos : {};
    var feitos = dd.treino.exercicios.filter(function (e) { return feitosMap[e.id] === true; }).length;
    return { feitos: feitos, total: dd.treino.exercicios.length };
  }

  window.HhW.plan = {
    // lista de referência (nível Começar, semana 1) para quem precisar do catálogo
    EXERCICIOS: [],
    NIVEIS: NIVEL_ROTULO,
    dia: dia, semana: semana, progressoDia: progressoDia,
    ciclo: function (iso) { var e = estado() || {}; return cicloDe(valida(iso), e.perfil); },
    segunda: segunda, somarDias: somarDias
  };
})();
