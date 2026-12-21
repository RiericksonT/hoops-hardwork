/* HhW.ilus — ilustrações passo a passo dos exercícios (SVG gerado no código, sem imagens externas).
 * Cada exercício vira uma sequência de 2 a 3 quadros: boneco de camisa vermelha, degrau, bola, setas.
 * HhW.ilus.montar(idDoExercicio) devolve um elemento DOM, ou null se não houver desenho. */
(function () {
  'use strict';
  var HhW = window.HhW = window.HhW || {};

  var INK = '#1b1636', FAR = '#7b72a0', SHIRT = '#d7263d', PAPER = '#fff8e8', ORANGE = '#f26a1b', GOLD = '#ffc72c', WOOD = '#c99a52';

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
  function boneco(o, dx, dy) {
    var lado = o.s !== false;
    var longe = lado ? FAR : INK;
    var s = '<g transform="translate(' + (dx || 0) + ',' + (dy || 0) + ')">';
    s += pl(o.p, o.k2, o.f2, longe, 6);
    if (lado) s += ln(o.f2, [o.f2[0] + 8, o.f2[1]], longe, 5);
    s += pl(o.n, o.e2, o.d2, longe, 5);
    s += ln(o.n, o.p, SHIRT, 13);
    s += pl(o.p, o.k, o.f, INK, 6);
    if (lado) s += ln(o.f, [o.f[0] + 8, o.f[1]], INK, 5);
    s += pl(o.n, o.e, o.d, INK, 5);
    s += '<circle cx="' + o.h[0] + '" cy="' + o.h[1] + '" r="9" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="3"/>';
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
  function q(pose, op, legenda) {
    op = op || {};
    return { pose: pose, dx: op.dx, dy: op.dy, antes: op.antes || '', extra: op.extra || '', t: legenda };
  }

  var CX = caixa(60, 100, 36, 20);     // caixote à direita
  var CXE = caixa(4, 104, 36, 16);     // degrau baixo à esquerda
  var DEGRAU = caixa(28, 104, 44, 16); // degrau da panturrilha

  var SEQ = {
    'aq-mobilidade': [
      q(P.deep, null, 'Agache fundo e segure 2 s'),
      q(P.bridge1, null, 'Ponte: suba o quadril'),
      q(P.ankle, { extra: seta(70, 112, 70, 102) }, 'Círculos com o tornozelo')
    ],
    'aterrissagem': [
      q(P.stand, null, 'Pulo curto'),
      q(P.air, { dy: 8, extra: seta(80, 50, 80, 24) }, 'No ar'),
      q(P.soft, null, 'Pouse macio e segure 2 s')
    ],
    'cmj': [
      q(P.squat, null, 'Agache rápido, braços atrás'),
      q(P.air, { extra: seta(82, 60, 82, 24) }, 'Exploda para cima'),
      q(P.soft, null, 'Pouse macio')
    ],
    'caixote': [
      q(P.squat, { dx: -12, antes: CX }, 'Agache, braços atrás'),
      q(P.air, { dx: 16, dy: -6, antes: CX }, 'Salte sobre o caixote'),
      q(P.stand, { dx: 28, dy: -20, antes: CX }, 'Pouse em cima e desça andando')
    ],
    'profundidade': [
      q(P.stand, { dx: -26, dy: -16, antes: CXE }, 'Suba no degrau baixo'),
      q(P.fall, { dx: 6, dy: -8, antes: CXE, extra: seta(76, 56, 76, 90) }, 'Desça sem pular'),
      q(P.air, { dx: 24, antes: CXE, extra: seta(90, 66, 90, 28) }, 'Toque o chão e salte já')
    ],
    'salto-unilateral': [
      q(P.soft1, { dx: -12, antes: CX }, 'Agache em um pé'),
      q(P.air1, { dx: 16, dy: -6, antes: CX }, 'Salte para o degrau'),
      q(P.stepTop, { dx: 28, dy: -20, antes: CX }, 'Pouse em um pé só')
    ],
    'pogos': [
      q(P.toes, { extra: seta(84, 112, 84, 96) }, 'Joelho quase reto, na ponta'),
      q(P.hop, null, 'Salte pouco e rápido')
    ],
    'afundo': [
      q(P.hold, null, 'Em pé, mãos na cintura'),
      q(P.lunge, { extra: seta(36, 66, 36, 92) }, 'Passo à frente, desça o joelho de trás')
    ],
    'stepup': [
      q(P.step1, { antes: CX }, 'Pé inteiro no degrau'),
      q(P.step2, { dx: 18, dy: -20, antes: CX }, 'Suba e leve o joelho')
    ],
    'romeno': [
      q(P.hold, null, 'Em pé, peso à frente'),
      q(P.hinge, { extra: seta(14, 70, 14, 86) }, 'Quadril para trás, costas retas')
    ],
    'posterior': [
      q(P.bridge0, null, 'Deite, pés apoiados'),
      q(P.bridge1, { extra: seta(56, 84, 56, 66) }, 'Suba o quadril'),
      q(P.nordic, { extra: seta(58, 78, 76, 86) }, 'Nordic: desça o corpo devagar')
    ],
    'panturrilha': [
      q(P.stand, { dy: -16, antes: DEGRAU }, 'Calcanhar desce'),
      q(P.toes, { dy: -18, antes: DEGRAU, extra: seta(84, 94, 84, 76) }, 'Suba na ponta dos pés')
    ],
    'equilibrio': [
      q(P.balance, null, 'Um pé só, olhos num ponto fixo')
    ],
    'handles-base': [
      q(P.guardaD, { extra: bola(70, 100) }, 'Bola baixa, quadril baixo'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) }, 'Cruze rápido na frente'),
      q(P.guardaD, { extra: bola(70, 100) + seta(42, 104, 58, 104) }, 'Cabeça erguida')
    ],
    'handles-final': [
      q(P.guardaD, { extra: bola(70, 100) }, 'Bola baixa'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) }, 'Troque de mão sem olhar')
    ],
    'handles-teste': [
      q(P.guardaD, { extra: bola(70, 100) + relogio(16, 16) }, 'Cronometre 30 s'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) + relogio(84, 16) }, 'Cada troca conta 1')
    ],
    'handles-ensaio': [
      q(P.guardaD, { extra: bola(70, 100) + relogio(16, 16) }, 'Cronometre 30 s'),
      q(P.guardaE, { extra: bola(32, 100) + seta(58, 104, 42, 104) + relogio(84, 16) }, 'Cada troca conta 1')
    ],
    'handles-habilidade': [
      q(P.guardaD, { extra: bola(70, 100) }, 'Comece com a bola de lado'),
      q(P.guardaM, { extra: bola(50, 106) + seta(68, 100, 56, 108) }, 'Passe a bola por entre as pernas'),
      q(P.guardaE, { extra: bola(32, 100) }, 'Saia na outra mão')
    ],
    'handles-mao-fraca': [
      q(P.guardaE, { extra: bola(32, 100) }, 'Quique com a mão fraca'),
      q(P.guardaD, { extra: bola(70, 100) + seta(42, 104, 58, 104) }, 'Cruze e saia sem olhar')
    ],
    'teste-salto': [
      q(P.reach, { antes: parede(), extra: marca(26, INK) }, 'Parado: marque o ponto alto'),
      q(P.reachAir, { antes: parede(), extra: marca(26, INK) + marca(-6, SHIRT) }, 'Salte e marque mais alto')
    ]
  };

  /* ---------- montagem ---------- */
  function svgQuadro(f) {
    return '<svg viewBox="0 -12 100 142" role="img" aria-label="' + f.t + '" focusable="false">' +
      '<rect x="0" y="-12" width="100" height="134" fill="#fff3d6"/>' +
      chao() + f.antes + boneco(f.pose, f.dx, f.dy) + f.extra +
      '</svg>';
  }

  function montar(id) {
    var seq = SEQ[id];
    if (!seq) return null;
    var el = document.createElement('div');
    el.className = 'ilus';
    var html = '';
    seq.forEach(function (f, i) {
      html += '<figure class="ilus__q">' + svgQuadro(f) +
        '<figcaption><span class="ilus__n">' + (i + 1) + '</span> ' + f.t + '</figcaption></figure>';
    });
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
