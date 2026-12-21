/* HhW.ilus — ilustrações passo a passo dos exercícios (SVG gerado no código, sem imagens externas).
 * Cada exercício vira uma sequência de 2 a 3 quadros: boneco de camisa vermelha, degrau, bola, setas.
 * HhW.ilus.montar(idDoExercicio) devolve um elemento DOM, ou null se não houver desenho. */
(function () {
  'use strict';
  var HhW = window.HhW = window.HhW || {};

  var AZUL = '#2a3f9e', INK = '#1b1636', FAR = '#7b72a0', SHIRT = '#d7263d', PAPER = '#fff8e8', ORANGE = '#f26a1b', GOLD = '#ffc72c', WOOD = '#c99a52';

  /* Poses: pontos [x, y] num quadro de 100 de largura, chão em y = 120.
     h cabeça, n pescoço, p quadril; k joelho, f pé; e cotovelo, d mão (lado de perto);
     k2 f2 e2 d2 = lado de longe. s:false = vista de frente. */
  var STAND = {
    h: [50, 36], n: [50, 48], p: [50, 76],
    k: [51, 98], f: [52, 120], k2: [49, 98], f2: [47, 120],
    e: [56, 62], d: [64, 74], e2: [54, 62], d2: [62, 74]
  };
  function mk(o) {
    var r = {};
    Object.keys(STAND).forEach(function (k) { r[k] = STAND[k]; });
    Object.keys(o || {}).forEach(function (k) { r[k] = o[k]; });
    return r;
  }

  var P = {
    stand: mk(),
    squat: mk({ h: [44, 50], n: [42, 62], p: [28, 86], k: [52, 92], f: [46, 120], k2: [50, 92], f2: [44, 120], e: [32, 72], d: [22, 82], e2: [30, 72], d2: [20, 82] }),
    deep: mk({ h: [43, 60], n: [40, 72], p: [26, 100], k: [52, 94], f: [46, 120], k2: [50, 94], f2: [44, 120], e: [54, 76], d: [68, 74], e2: [52, 78], d2: [66, 76] }),
    air: mk({ h: [50, 14], n: [50, 26], p: [50, 54], k: [51, 76], f: [52, 98], k2: [49, 76], f2: [47, 98], e: [62, 22], d: [68, 6], e2: [60, 24], d2: [66, 8] }),
    fall: mk({ k: [51, 96], f: [53, 116], k2: [49, 96], f2: [48, 116], e: [52, 64], d: [58, 74], e2: [50, 64], d2: [56, 74] }),
    soft: mk({ h: [48, 46], n: [44, 58], p: [34, 84], k: [52, 96], f: [48, 120], k2: [50, 96], f2: [46, 120], e: [50, 70], d: [62, 72], e2: [48, 70], d2: [60, 72] }),
    soft1: mk({ h: [48, 46], n: [44, 58], p: [34, 84], k: [52, 96], f: [48, 120], k2: [40, 98], f2: [28, 108], e: [50, 70], d: [62, 72], e2: [48, 70], d2: [60, 72] }),
    air1: mk({ h: [50, 14], n: [50, 26], p: [50, 54], k: [51, 76], f: [52, 98], k2: [60, 66], f2: [56, 80], e: [62, 22], d: [68, 6], e2: [60, 24], d2: [66, 8] }),
    toes: mk({ f: [52, 116], f2: [47, 116] }),
    hop: mk({ h: [50, 28], n: [50, 40], p: [50, 68], k: [51, 88], f: [52, 104], k2: [49, 88], f2: [47, 104], e: [56, 54], d: [64, 66], e2: [54, 54], d2: [62, 66] }),
    lunge: mk({ h: [47, 48], n: [47, 60], p: [46, 88], k: [66, 96], f: [66, 120], k2: [36, 104], f2: [22, 116], e: [52, 76], d: [50, 88], e2: [44, 76], d2: [48, 88] }),
    step1: mk({ k: [62, 86], f: [62, 100], e: [52, 66], d: [58, 78], e2: [48, 66], d2: [54, 78] }),
    step2: mk({ k2: [62, 80], f2: [58, 94], e: [60, 60], d: [68, 54], e2: [44, 60], d2: [38, 54] }),
    stepTop: mk({ k2: [60, 84], f2: [56, 96] }),
    hinge: mk({ h: [78, 66], n: [68, 68], p: [34, 76], k: [40, 98], f: [42, 120], k2: [38, 98], f2: [40, 120], e: [70, 84], d: [70, 100], e2: [68, 84], d2: [68, 100] }),
    hold: mk({ d: [53, 82], d2: [46, 82], e: [51, 66], e2: [47, 66] }),
    bridge0: mk({ h: [14, 115], n: [24, 115], p: [56, 115], k: [78, 92], f: [82, 119], k2: [76, 92], f2: [80, 119], e: [38, 117], d: [50, 117], e2: [36, 117], d2: [48, 117] }),
    bridge1: mk({ h: [14, 115], n: [24, 115], p: [56, 96], k: [80, 90], f: [82, 119], k2: [78, 90], f2: [80, 119], e: [38, 117], d: [50, 117], e2: [36, 117], d2: [48, 117] }),
    nordic: mk({ h: [86, 104], n: [76, 100], p: [52, 94], k: [52, 118], f: [34, 119], k2: [50, 118], f2: [32, 119], e: [86, 110], d: [94, 118], e2: [84, 110], d2: [92, 118] }),
    ankle: mk({ k2: [56, 96], f2: [60, 112] }),
    balance: mk({ k2: [60, 88], f2: [56, 106], e: [62, 60], d: [82, 62], e2: [38, 60], d2: [18, 62] }),
    reach: mk({ e: [60, 50], d: [78, 26] }),
    reachAir: mk({ h: [50, 14], n: [50, 26], p: [50, 54], k: [51, 76], f: [52, 98], k2: [49, 76], f2: [47, 98], e: [62, 10], d: [78, -6], e2: [50, 38], d2: [48, 50] }),
    guardaD: { s: false, h: [50, 34], n: [50, 46], p: [50, 74], k: [38, 92], f: [34, 120], k2: [62, 92], f2: [66, 120], e: [64, 62], d: [68, 90], e2: [36, 62], d2: [30, 76] },
    guardaE: { s: false, h: [50, 34], n: [50, 46], p: [50, 74], k: [38, 92], f: [34, 120], k2: [62, 92], f2: [66, 120], e: [64, 62], d: [70, 76], e2: [36, 62], d2: [32, 90] },
    guardaM: { s: false, h: [50, 34], n: [50, 46], p: [50, 74], k: [36, 92], f: [30, 120], k2: [64, 92], f2: [70, 120], e: [56, 64], d: [52, 86], e2: [44, 64], d2: [48, 86] }
  };

  /* ---------- peças do desenho ---------- */
  function ln(a, b, cor, w, op) {
    return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + cor + '" stroke-width="' + w + '" stroke-linecap="round"' + (op ? ' opacity="' + op + '"' : '') + '/>';
  }
  function pl(a, b, c, cor, w) {
    return '<polyline points="' + a.join(',') + ' ' + b.join(',') + ' ' + c.join(',') + '" fill="none" stroke="' + cor + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function ponto(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function pe(f) {
    // tênis: sola de tinta e cabedal claro
    return ln(f, [f[0] + 9, f[1]], INK, 8) + ln([f[0] + 1, f[1]], [f[0] + 8, f[1]], PAPER, 3.5);
  }
  // Onde fica cada grupo muscular, calculado a partir da pose.
  function focoPonto(nome, o) {
    if (nome === 'gluteo') return [o.p[0] - 3, o.p[1] - 1];
    if (nome === 'quad') return ponto(o.p, o.k, 0.5);
    if (nome === 'post') return ponto(o.p, o.k, 0.45);
    if (nome === 'pant') return ponto(o.k, o.f, 0.5);
    if (nome === 'core') return ponto(o.n, o.p, 0.5);
    if (nome === 'ombro') return o.n;
    return null;
  }
  function boneco(o, dx, dy, foco) {
    var lado = o.s !== false;
    var longe = lado ? FAR : INK;
    var s = '<g transform="translate(' + (dx || 0) + ',' + (dy || 0) + ')">';
    // lado de longe
    s += pl(o.p, o.k2, o.f2, longe, 6);
    s += ln(o.p, ponto(o.p, o.k2, 0.45), lado ? '#3c4a9e' : AZUL, 9);
    if (lado) s += ln(o.f2, [o.f2[0] + 8, o.f2[1]], longe, 6);
    s += pl(o.n, o.e2, o.d2, longe, 5);
    // tronco: camisa vermelha com gola clara e detalhe da bermuda
    s += ln(o.n, o.p, SHIRT, 14);
    s += ln(ponto(o.n, o.p, 0.04), ponto(o.n, o.p, 0.04), PAPER, 7);
    s += ln(ponto(o.n, o.p, 0.78), o.p, AZUL, 15);
    // lado de perto
    s += pl(o.p, o.k, o.f, INK, 6);
    s += ln(o.p, ponto(o.p, o.k, 0.45), AZUL, 10);
    if (lado) s += pe(o.f);
    s += pl(o.n, o.e, o.d, INK, 5);
    s += '<circle cx="' + o.d[0] + '" cy="' + o.d[1] + '" r="3.2" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.5"/>';
    // cabeça: faixa vermelha e olho virado para a frente
    s += '<circle cx="' + o.h[0] + '" cy="' + o.h[1] + '" r="9" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="3"/>';
    s += '<path d="M' + (o.h[0] - 8.5) + ' ' + (o.h[1] - 3) + 'h17" stroke="' + SHIRT + '" stroke-width="3.2"/>';
    if (lado) s += '<circle cx="' + (o.h[0] + 4) + '" cy="' + (o.h[1] + 2) + '" r="1.3" fill="' + INK + '"/>';
    else s += '<circle cx="' + (o.h[0] - 3) + '" cy="' + (o.h[1] + 2) + '" r="1.2" fill="' + INK + '"/><circle cx="' + (o.h[0] + 3) + '" cy="' + (o.h[1] + 2) + '" r="1.2" fill="' + INK + '"/>';
    // músculo em foco: anel laranja
    (foco || []).forEach(function (nm) {
      var pt = focoPonto(nm, o);
      if (pt) s += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="10" fill="' + ORANGE + '" fill-opacity=".32" stroke="' + ORANGE + '" stroke-width="2.4" stroke-dasharray="3 2.5"/>';
    });
    return s + '</g>';
  }
  function chao() {
    return '<line x1="0" y1="122" x2="100" y2="122" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M4 127h8M24 127h8M44 127h8M64 127h8M84 127h8" stroke="' + WOOD + '" stroke-width="3"/>';
  }
  function caixa(x, y, w, h) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="3"/>';
  }
  function bola(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + ORANGE + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M' + x + ' ' + (y - 8) + 'v16M' + (x - 8) + ' ' + y + 'h16" stroke="' + INK + '" stroke-width="1.5"/>';
  }
  function seta(x1, y1, x2, y2) {
    var a = Math.atan2(y2 - y1, x2 - x1), t = 7;
    var p1 = [x2 - t * Math.cos(a - 0.5), y2 - t * Math.sin(a - 0.5)];
    var p2 = [x2 - t * Math.cos(a + 0.5), y2 - t * Math.sin(a + 0.5)];
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + SHIRT + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + p1.join(',') + ' ' + p2.join(',') + '" fill="' + SHIRT + '"/>';
  }
  function parede() {
    return '<rect x="86" y="-12" width="12" height="134" fill="#e9dcc0" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M86 100h6M86 80h6M86 60h6M86 40h6M86 20h6M86 0h6" stroke="' + INK + '" stroke-width="2"/>';
  }
  function marca(y, cor) {
    return '<line x1="70" y1="' + y + '" x2="98" y2="' + y + '" stroke="' + cor + '" stroke-width="4"/>';
  }
  function relogio(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M' + x + ' ' + y + 'V' + (y - 6) + 'M' + x + ' ' + y + 'l5 3" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>';
  }

  /* ---------- sequências ---------- */
  // q(pose, { dx, dy, antes, extra, foco }, titulo, detalhe)
  function q(pose, op, titulo, detalhe) {
    op = op || {};
    return { pose: pose, dx: op.dx, dy: op.dy, antes: op.antes || '', extra: op.extra || '', foco: op.foco || [], t: titulo, d: detalhe || '' };
  }

  var CX = caixa(60, 100, 36, 20);     // caixote à direita
  var CXE = caixa(4, 104, 36, 16);     // degrau baixo à esquerda
  var DEGRAU = caixa(28, 104, 44, 16); // degrau da panturrilha

  var SEQ = {
    'aq-mobilidade': [
      q(P.deep, { foco: ['gluteo', 'quad'] }, 'Agachamento fundo', 'Calcanhares no chão, tronco erguido. Segure 2 s.'),
      q(P.bridge1, { foco: ['gluteo'], extra: seta(56, 84, 56, 68) }, 'Ponte de glúteo', 'Suba o quadril apertando o glúteo. 8 repetições.'),
      q(P.ankle, { extra: seta(70, 112, 70, 102) }, 'Círculos de tornozelo', '10 voltas para cada lado, devagar.')
    ],
    'aterrissagem': [
      q(P.stand, null, 'Posição inicial', 'Pés na largura dos ombros, olhar à frente.'),
      q(P.air, { dy: 8, extra: seta(80, 50, 80, 24) }, 'Pulo curto', 'Sem buscar altura: o foco é a técnica.'),
      q(P.soft, { foco: ['quad', 'gluteo'] }, 'Pouse e segure 2 s', 'Joelhos macios para a frente, quadril para trás, som baixo.')
    ],
    'cmj': [
      q(P.stand, null, 'Em pé', 'Pés na largura do quadril, braços soltos.'),
      q(P.squat, { foco: ['quad', 'gluteo'] }, 'Desça rápido', 'Um quarto a meio agachamento, braços para trás.'),
      q(P.air, { extra: seta(82, 60, 82, 24), foco: ['quad', 'pant'] }, 'Exploda', 'Estenda quadril, joelho e tornozelo. Braços sobem juntos.'),
      q(P.soft, { foco: ['quad'] }, 'Pouse macio', 'Absorva o impacto e recomece com calma.')
    ],
    'caixote': [
      q(P.squat, { dx: -12, antes: CX, foco: ['quad', 'gluteo'] }, 'Agache rápido', 'Braços para trás, olhar no caixote.'),
      q(P.air, { dx: 16, dy: -6, antes: CX, foco: ['pant'] }, 'Salte sobre o caixote', 'Braços sobem e os pés passam por cima da borda.'),
      q(P.soft, { dx: 28, dy: -20, antes: CX, foco: ['quad'] }, 'Pouse em cima', 'Dois pés juntos, joelhos macios, sem afundar.'),
      q(P.stand, { dx: 4, antes: CX, extra: seta(62, 86, 34, 100) }, 'Desça andando', 'Um pé de cada vez. Nunca pule para baixo.')
    ],
    'profundidade': [
      q(P.stand, { dx: -26, dy: -16, antes: CXE }, 'Suba no degrau baixo', '20 a 30 cm, na beirada.'),
      q(P.fall, { dx: 6, dy: -8, antes: CXE, extra: seta(76, 56, 76, 90) }, 'Passo para fora', 'Deixe o corpo cair, sem pular.'),
      q(P.air, { dx: 24, antes: CXE, extra: seta(90, 66, 90, 28), foco: ['pant', 'quad'] }, 'Toque e salte', 'Chão rápido e salto máximo, quase sem afundar.')
    ],
    'salto-unilateral': [
      q(P.soft1, { dx: -12, antes: CX, foco: ['quad'] }, 'Agache em um pé', 'Joelho alinhado com o pé, braços para trás.'),
      q(P.air1, { dx: 16, dy: -6, antes: CX, foco: ['pant'] }, 'Salte para o degrau', 'A outra perna fica dobrada, sem tocar.'),
      q(P.stepTop, { dx: 28, dy: -20, antes: CX, foco: ['quad'] }, 'Pouse em um pé só', 'Equilibre 1 s e desça andando.')
    ],
    'pogos': [
      q(P.toes, { extra: seta(84, 112, 84, 96), foco: ['pant'] }, 'Posição', 'Joelho quase reto, peso na ponta dos pés.'),
      q(P.hop, { foco: ['pant'] }, 'Salte e volte rápido', 'Pequenos saltos, como uma mola, só com os tornozelos.')
    ],
    'afundo': [
      q(P.hold, null, 'Em pé', 'Mãos na cintura, tronco reto.'),
      q(P.lunge, { extra: seta(36, 66, 36, 92), foco: ['quad', 'gluteo'] }, 'Passo e desça', 'Joelho de trás quase toca o chão; o da frente fica sobre o pé.')
    ],
    'stepup': [
      q(P.step1, { antes: CX, foco: ['quad', 'gluteo'] }, 'Pé inteiro no degrau', 'Apoie todo o pé; o de baixo só acompanha.'),
      q(P.step2, { dx: 18, dy: -20, antes: CX, foco: ['gluteo'] }, 'Suba e leve o joelho', 'No topo, fique em pé e desça devagar.')
    ],
    'romeno': [
      q(P.hold, null, 'Em pé', 'Joelhos levemente dobrados, mochila perto das pernas.'),
      q(P.hinge, { extra: seta(14, 70, 14, 86), foco: ['post', 'gluteo'] }, 'Quadril para trás', 'Costas retas até sentir a coxa alongar.')
    ],
    'posterior': [
      q(P.bridge0, null, 'Deite e apoie os pés', 'Joelhos dobrados, braços ao lado do corpo.'),
      q(P.bridge1, { extra: seta(56, 84, 56, 66), foco: ['gluteo', 'post'] }, 'Suba o quadril', 'Linha do ombro ao joelho. Segure 1 a 2 s.'),
      q(P.nordic, { extra: seta(58, 78, 76, 86), foco: ['post'] }, 'Versão Nordic', 'Ajoelhado, desça o corpo bem devagar com as mãos prontas.')
    ],
    'panturrilha': [
      q(P.stand, { dy: -16, antes: DEGRAU, foco: ['pant'] }, 'Calcanhar desce', 'Ponta do pé no degrau, desça devagar.'),
      q(P.toes, { dy: -18, antes: DEGRAU, extra: seta(84, 94, 84, 76), foco: ['pant'] }, 'Suba na ponta', 'Segure 1 s no topo e desça em 2 a 3 s.')
    ],
    'equilibrio': [
      q(P.balance, { foco: ['core'] }, 'Um pé só', 'Olhos num ponto fixo, joelho de apoio solto. 20 s.')
    ],
    'handles-base': [
      q(P.guardaD, { extra: bola(70, 100) }, 'Postura baixa', 'Joelhos dobrados, quique na altura do joelho.'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) }, 'Cruze na frente', 'Rápido e baixo, com a ponta dos dedos.'),
      q(P.guardaD, { extra: bola(70, 100) + seta(42, 104, 58, 104) }, 'Volte e erga a cabeça', 'Olhe para frente, não para a bola.')
    ],
    'handles-final': [
      q(P.guardaD, { extra: bola(70, 100) }, 'Bola baixa', 'Postura baixa e bola controlada.'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) }, 'Troque de mão', 'Mantenha o ritmo e o olhar erguido.')
    ],
    'handles-teste': [
      q(P.guardaD, { extra: bola(70, 100) + relogio(16, 16) }, 'Cronometre 30 s', 'Comece com a bola numa mão.'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) + relogio(84, 16) }, 'Conte cada troca', 'Cada passagem de mão conta 1.')
    ],
    'handles-ensaio': [
      q(P.guardaD, { extra: bola(70, 100) + relogio(16, 16) }, 'Cronometre 30 s', 'Ensaio: treine o teste sem pressão.'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) + relogio(84, 16) }, 'Conte cada troca', 'Cada passagem de mão conta 1.')
    ],
    'handles-habilidade': [
      q(P.guardaD, { extra: bola(70, 100) }, 'Comece de lado', 'Bola baixa, postura firme.'),
      q(P.guardaM, { extra: bola(50, 106) + seta(68, 100, 56, 108) }, 'Passe pelas pernas', 'Movimento da habilidade da semana, devagar.'),
      q(P.guardaE, { extra: bola(32, 100) }, 'Saia na outra mão', 'Já com a cabeça erguida.')
    ],
    'handles-mao-fraca': [
      q(P.guardaE, { extra: bola(32, 100) }, 'Quique com a mão fraca', 'Postura baixa, só a mão fraca.'),
      q(P.guardaD, { extra: bola(70, 100) + seta(42, 104, 58, 104) }, 'Cruze e saia', 'Sem passar a bola logo para a mão forte.')
    ],
    'teste-salto': [
      q(P.reach, { antes: parede(), extra: marca(26, INK) }, 'Parado: marque o alto', 'Calcanhares no chão, braço esticado.'),
      q(P.reachAir, { antes: parede(), extra: marca(26, INK) + marca(-6, SHIRT), foco: ['pant', 'quad'] }, 'Salte e marque', 'A distância entre as marcas é o seu salto.')
    ]
  };

  /* ---------- textos de apoio ---------- */
  var DET = {
    'aq-mobilidade': {
      foco: 'Tornozelos, quadril, glúteos e ombros',
      passos: ['Faça 10 círculos com cada tornozelo, de pé, apoiado numa parede se precisar.', 'Agache o mais fundo que conseguir, com os calcanhares no chão, e segure 2 s.', 'Deite de costas com os pés apoiados e suba o quadril apertando o glúteo, 8 vezes.', 'Faça círculos lentos com os braços e com o quadril para soltar as articulações.'],
      erros: ['Pular essa parte para ganhar tempo: ela prepara tornozelos e joelhos para saltar.', 'Forçar o agachamento até doer.']
    },
    'aterrissagem': {
      foco: 'Quadríceps e glúteos (absorver o impacto)',
      passos: ['Fique em pé, pés na largura dos ombros.', 'Dê um pulo curto, sem buscar altura.', 'Pouse no meio do pé, com os joelhos macios apontando na direção dos pés e o quadril para trás.', 'Segure a posição por 2 s antes de repetir. O som do pouso deve ser baixo.'],
      erros: ['Joelhos entrando para dentro ao pousar.', 'Pousar com as pernas esticadas ou fazendo barulho.', 'Pular alto demais: aqui o objetivo é a técnica.']
    },
    'cmj': {
      foco: 'Quadríceps, glúteos e panturrilhas',
      passos: ['Fique em pé, pés na largura do quadril.', 'Desça rápido até um agachamento curto, jogando os braços para trás.', 'Exploda para cima estendendo quadril, joelho e tornozelo, com os braços subindo juntos.', 'Pouse macio, como na aterrissagem, e descanse de 60 a 90 s.'],
      erros: ['Descer devagar e fundo demais: perde a elasticidade.', 'Continuar a série cansado: pare quando a altura cair mais de 10%.', 'Pousar com o joelho entrando.']
    },
    'caixote': {
      foco: 'Quadríceps, glúteos e panturrilhas',
      passos: ['Escolha uma altura em que você pouse estável, sem afundar.', 'Agache rápido com os braços para trás.', 'Salte e pouse em cima do caixote com os dois pés, joelhos macios.', 'Fique em pé por 1 s e desça andando, um pé de cada vez.'],
      erros: ['Caixote alto demais, obrigando a pousar muito agachado.', 'Descer pulando: aumenta o impacto sem ganho.', 'Caixote instável ou piso escorregadio.']
    },
    'profundidade': {
      foco: 'Panturrilhas, quadríceps e tendões (reatividade)',
      passos: ['Suba num degrau baixo, de 20 a 30 cm.', 'Dê um passo para fora, sem pular, e deixe o corpo cair.', 'Assim que os pés tocarem o chão, salte o mais alto possível, com contato rápido.', 'Pouse macio e descanse 90 s.'],
      erros: ['Afundar ao tocar o chão: o contato deve ser curto.', 'Usar degrau alto demais.', 'Fazer com dor no joelho: pare na hora.']
    },
    'salto-unilateral': {
      foco: 'Quadríceps e glúteos de uma perna só',
      passos: ['Fique de frente para o degrau, apoiado em um pé.', 'Agache um pouco nessa perna e jogue os braços para trás.', 'Salte e suba no degrau pousando no mesmo pé, com o joelho alinhado ao pé.', 'Equilibre 1 s, desça andando e repita. Depois troque de perna.'],
      erros: ['Joelho caindo para dentro.', 'Apoiar a outra perna para se ajudar.', 'Degrau alto demais.']
    },
    'pogos': {
      foco: 'Panturrilhas e tornozelos',
      passos: ['Fique em pé, joelhos quase retos, braços soltos.', 'Salte pouco, empurrando o chão só com os tornozelos.', 'Pouse na ponta do pé e já salte de novo, como uma mola.', 'Mantenha o ritmo rápido e o barulho baixo.'],
      erros: ['Dobrar muito os joelhos.', 'Pousar com o calcanhar.', 'Saltos grandes e lentos: aqui são pequenos e rápidos.']
    },
    'afundo': {
      foco: 'Quadríceps e glúteos',
      passos: ['Fique em pé, mãos na cintura, tronco reto.', 'Dê um passo largo à frente.', 'Desça até o joelho de trás quase tocar o chão, com o joelho da frente acima do pé.', 'Empurre o chão com a perna da frente para voltar. Alterne as pernas.'],
      erros: ['Joelho da frente passando muito do pé.', 'Tronco inclinando para frente.', 'Passo curto demais.']
    },
    'stepup': {
      foco: 'Glúteos e quadríceps',
      passos: ['Apoie o pé inteiro no degrau.', 'Suba usando só a perna de cima, sem se impulsionar com a de baixo.', 'No topo, leve o joelho da outra perna para cima.', 'Desça devagar, controlando. Repita e troque de perna.'],
      erros: ['Empurrar com o pé de baixo.', 'Joelho caindo para dentro.', 'Subir rápido e descer sem controle.']
    },
    'romeno': {
      foco: 'Parte de trás da coxa e glúteos',
      passos: ['Fique em pé, joelhos levemente dobrados, mochila perto das pernas.', 'Leve o quadril para trás, como se fechasse uma porta com o glúteo.', 'Desça mantendo as costas retas, até sentir a parte de trás da coxa alongar.', 'Volte apertando o glúteo e empurrando o quadril para frente.'],
      erros: ['Curvar as costas.', 'Transformar em agachamento, dobrando demais os joelhos.', 'Mochila longe do corpo.']
    },
    'posterior': {
      foco: 'Glúteos e parte de trás da coxa',
      passos: ['Deite de costas, joelhos dobrados e pés apoiados.', 'Suba o quadril apertando o glúteo, até formar uma linha do ombro ao joelho.', 'Segure 1 a 2 s no topo e desça devagar.', 'Na versão Nordic: ajoelhado com os pés presos, incline o corpo para frente o mais devagar que puder, apoiando as mãos no chão.'],
      erros: ['Arquear a lombar no topo.', 'Subir rápido demais.', 'No Nordic, deixar o corpo cair de uma vez.']
    },
    'panturrilha': {
      foco: 'Panturrilhas',
      passos: ['Apoie a ponta dos pés na beirada do degrau, com os calcanhares para fora.', 'Desça os calcanhares devagar, abaixo do degrau.', 'Suba o mais alto que der, na ponta dos pés.', 'Segure 1 s no topo e desça em 2 a 3 s. Segure em algo para equilibrar.'],
      erros: ['Fazer rápido e sem amplitude.', 'Dobrar os joelhos.', 'Perder o equilíbrio por falta de apoio.']
    },
    'equilibrio': {
      foco: 'Tornozelo, quadril e tronco (estabilidade)',
      passos: ['Em pé, tire um pé do chão.', 'Abra os braços para ajudar e olhe para um ponto fixo.', 'Mantenha o joelho de apoio levemente dobrado.', 'Segure 20 s e troque de perna.'],
      erros: ['Olhar para o chão.', 'Travar o joelho de apoio.', 'Prender a respiração.']
    },
    'handles-base': {
      foco: 'Mãos, antebraços e coordenação',
      passos: ['Afaste os pés, dobre joelhos e quadril, com o tronco levemente inclinado.', 'Quique a bola baixa, na altura do joelho, com a ponta dos dedos.', 'Cruze a bola de uma mão para a outra na frente do corpo, rápido e baixo.', 'Levante a cabeça: olhe para frente, não para a bola.'],
      erros: ['Bater na bola com a palma da mão.', 'Quicar alto e lento.', 'Olhar sempre para a bola.', 'Ficar em pé, sem postura baixa.']
    },
    'handles-final': {
      foco: 'Mãos e controle da bola',
      passos: ['Fique em postura baixa, com a bola controlada.', 'Faça crossovers e outras trocas de mão em ritmo constante.', 'Mantenha a cabeça erguida.', 'Termine devagar, controlando a bola, para fechar bem o treino.'],
      erros: ['Acelerar e perder o controle.', 'Olhar para a bola.']
    },
    'handles-teste': {
      foco: 'Velocidade de mãos (30 segundos)',
      passos: ['Marque 30 s no cronômetro do celular.', 'Faça crossovers contínuos, de uma mão para a outra, na frente do corpo.', 'Conte cada troca (cada vez que a bola muda de mão).', 'Anote o número no registro de handles, no botão da bola.'],
      erros: ['Contar errado: peça para alguém contar ou grave um vídeo.', 'Quicar alto para ganhar tempo.', 'Mudar a regra entre um teste e outro.']
    },
    'handles-ensaio': {
      foco: 'Velocidade de mãos (30 segundos)',
      passos: ['Marque 30 s no cronômetro do celular.', 'Faça crossovers contínuos, de uma mão para a outra.', 'Conte cada troca, só para sentir o ritmo.', 'Este é um ensaio da semana do teste: o número não precisa ser registrado.'],
      erros: ['Quicar alto para ganhar tempo.', 'Perder a postura baixa.']
    },
    'handles-habilidade': {
      foco: 'Mãos e coordenação',
      passos: ['Veja no texto do exercício qual é a habilidade da semana.', 'Faça devagar primeiro, com a bola controlada.', 'Aumente a velocidade só quando a bola obedecer.', 'Repita para os dois lados, sem olhar para a bola.'],
      erros: ['Acelerar antes de dominar o movimento.', 'Treinar só com a mão forte.']
    },
    'handles-mao-fraca': {
      foco: 'Mão fraca e coordenação',
      passos: ['Use só a mão fraca para quicar, em postura baixa.', 'Faça o crossover e a saída com ela.', 'Mantenha a cabeça erguida.', 'Repita 8 vezes de cada lado.'],
      erros: ['Passar a bola logo para a mão forte.', 'Quicar alto.']
    },
    'teste-salto': {
      foco: 'Potência de salto (o número do seu salto)',
      passos: ['Fique ao lado de uma parede lisa, com giz ou fita na ponta dos dedos.', 'De pé, calcanhares no chão e braço esticado, marque o ponto mais alto: é o alcance parado.', 'Faça um salto com contramovimento e toque a parede o mais alto possível.', 'Meça a distância entre as duas marcas. Faça 3 tentativas e registre a melhor.'],
      erros: ['Tirar os calcanhares do chão na marca parada.', 'Dar passos de impulso: o teste é parado.', 'Testar cansado ou sem aquecer.']
    }
  };

  /* ---------- montagem ---------- */
  function svgQuadro(f) {
    return '<svg viewBox="0 -12 100 142" role="img" aria-label="' + f.t + '" focusable="false">' +
      '<rect x="0" y="-12" width="100" height="134" fill="#fff3d6"/>' +
      chao() + f.antes + boneco(f.pose, f.dx, f.dy, f.foco) + f.extra +
      '</svg>';
  }

  function lis(arr, ord) {
    var t = ord ? 'ol' : 'ul';
    return '<' + t + ' class="ilus__lista">' + arr.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</' + t + '>';
  }

  function montar(id) {
    var seq = SEQ[id];
    if (!seq) return null;
    var el = document.createElement('div');
    el.className = 'ilus';
    var html = '<div class="ilus__quadros">';
    seq.forEach(function (f, i) {
      html += '<figure class="ilus__q">' + svgQuadro(f) +
        '<figcaption><span class="ilus__n">' + (i + 1) + '</span> <strong>' + f.t + '</strong>' +
        (f.d ? '<span class="ilus__d">' + f.d + '</span>' : '') + '</figcaption></figure>';
    });
    html += '</div>';
    var det = DET[id];
    if (det) {
      html += '<div class="ilus__texto">';
      if (det.foco) html += '<p class="ilus__foco"><span class="ilus__anel" aria-hidden="true"></span><strong>Trabalha:</strong> ' + det.foco + '</p>';
      html += '<h4 class="ilus__h">Passo a passo</h4>' + lis(det.passos, true);
      html += '<h4 class="ilus__h ilus__h--erro">Erros comuns</h4>' + lis(det.erros, false);
      html += '</div>';
    }
    el.innerHTML = html; // conteúdo estático, gerado aqui (nada vem do usuário)
    return el;
  }

  // Bloco recolhível "Ver como fazer", ou null se o exercício não tiver desenho.
  function detalhes(id) {
    var ilu = montar(id);
    if (!ilu) return null;
    var d = document.createElement('details');
    d.className = 'ilus-det';
    var sm = document.createElement('summary');
    sm.textContent = 'Ver como fazer';
    d.appendChild(sm);
    d.appendChild(ilu);
    return d;
  }

  HhW.ilus = { montar: montar, detalhes: detalhes, tem: function (id) { return !!SEQ[id]; }, ids: function () { return Object.keys(SEQ); } };
})();
