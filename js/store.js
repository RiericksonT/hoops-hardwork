/* HhW.store — estado, persistência em localStorage, migração, assinantes, backup JSON. Dono: B. */
(function () {
  'use strict';
  window.HhW = window.HhW || {};

  var CHAVE = 'hhw.v1';
  var VERSAO = 1;
  var MAX_DICAS = 100;
  var MODELO_PADRAO = 'claude-sonnet-5-5';
  var MODELO_GEMINI = 'gemini-2.5-flash';
  var assinantes = [];

  // ---------- utilidades ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dataISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hoje() { return dataISO(new Date()); }
  function dataValida(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.getFullYear() === +p[0] && d.getMonth() === +p[1] - 1 && d.getDate() === +p[2];
  }
  function num(v, def, min, max) {
    if (typeof v === 'string' && v.trim() !== '') v = Number(v.replace(',', '.'));
    if (typeof v !== 'number' || !isFinite(v)) return def;
    if (min != null && v < min) return min;
    if (max != null && v > max) return max;
    return v;
  }
  function inteiro(v, def, min, max) {
    var n = num(v, null, min, max);
    return n === null ? def : Math.round(n);
  }
  function arred(n) { return Math.round(n * 10) / 10; }
  function txt(v, max) { return typeof v === 'string' ? v.trim().slice(0, max || 500) : ''; }
  function ehObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
  function novoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  var NIVEIS = ['comecar', 'construir', 'avancar'];
  var SENSACOES = ['facil', 'certo', 'dificil'];

  // ---------- estado padrão e saneamento ----------
  function padrao() {
    return {
      v: VERSAO,
      onboarded: false,
      perfil: { nome: '', altura: 0, peso: 0, diasPorSemana: 3, diasSemana: [0, 2, 4], rachaoDia: 5, alcanceParado: 0,
                nivel: 'comecar', nivelDesde: '', inicioPlano: '' },
      saltos: [], handles: [], corpo: [], jogos: [], treinos: {}, dicas: [],
      ia: { ativa: false, chave: '', modelo: MODELO_PADRAO }
    };
  }

  function dias(v, def) {
    if (!Array.isArray(v)) return def.slice();
    var vistos = {}, out = [];
    v.forEach(function (d) {
      d = inteiro(d, null, 0, 6);
      if (d !== null && !vistos[d]) { vistos[d] = 1; out.push(d); }
    });
    out.sort(function (a, b) { return a - b; });
    return out.length ? out : def.slice();
  }

  function sanPerfil(p, base) {
    p = ehObj(p) ? p : {};
    base = base || padrao().perfil;
    var m = {};
    Object.keys(base).forEach(function (k) { m[k] = base[k]; });
    Object.keys(p).forEach(function (k) { m[k] = p[k]; });
    var out = {
      nome: txt(m.nome, 60),
      altura: num(m.altura, 0, 0, 260),
      peso: num(m.peso, 0, 0, 400),
      diasPorSemana: inteiro(m.diasPorSemana, 3, 2, 3),
      diasSemana: dias(m.diasSemana, [0, 2, 4]),
      rachaoDia: inteiro(m.rachaoDia, 5, 0, 6),
      alcanceParado: num(m.alcanceParado, 0, 0, 400),
      nivel: NIVEIS.indexOf(m.nivel) >= 0 ? m.nivel : 'comecar',
      nivelDesde: dataValida(m.nivelDesde) ? m.nivelDesde : '',
      inicioPlano: dataValida(m.inicioPlano) ? m.inicioPlano : ''
    };
    var meta = num(m.metaSalto, 0, 0, 200); // opcional (extensão do contrato)
    if (meta > 0) out.metaSalto = meta;
    return out;
  }

  function lista(v) { return Array.isArray(v) ? v.filter(ehObj) : []; }
  function ordenar(arr) {
    // ordena por data mantendo a ordem de inserção entre datas iguais
    return arr.map(function (x, i) { return [x, i]; })
      .sort(function (a, b) { return a[0].data < b[0].data ? -1 : a[0].data > b[0].data ? 1 : a[1] - b[1]; })
      .map(function (x) { return x[0]; });
  }
  function comIds(arr) {
    var vistos = {};
    arr.forEach(function (r) {
      if (typeof r.id !== 'string' || !r.id || vistos[r.id]) r.id = novoId() + Math.random().toString(36).slice(2, 5);
      vistos[r.id] = 1;
    });
    return arr;
  }

  function sanSaltos(v) {
    return comIds(ordenar(lista(v).map(function (r) {
      var s = num(r.alcanceSalto, 0, 0, 500), p = num(r.alcanceParado, 0, 0, 500);
      if (!dataValida(r.data) || s <= 0 || s <= p) return null;
      return { id: r.id, data: r.data, alcanceSalto: s, alcanceParado: p, altura: arred(s - p) };
    }).filter(Boolean)));
  }
  function sanHandles(v) {
    return comIds(ordenar(lista(v).map(function (r) {
      var reps = inteiro(r.reps, 0, 0, 500);
      if (!dataValida(r.data) || reps <= 0) return null;
      return { id: r.id, data: r.data, reps: reps };
    }).filter(Boolean)));
  }
  function sanCorpo(v) {
    return comIds(ordenar(lista(v).map(function (r) {
      var peso = num(r.peso, null, 20, 400), sono = num(r.sono, null, 0, 24);
      if (!dataValida(r.data) || (peso === null && sono === null)) return null;
      return { id: r.id, data: r.data, peso: peso, sono: sono };
    }).filter(Boolean)));
  }
  function sanJogo(r) {
    if (!ehObj(r) || !dataValida(r.data)) return null;
    var fga = inteiro(r.fga, 0, 0, 200), fgm = Math.min(inteiro(r.fgm, 0, 0, 200), fga);
    var tpa = Math.min(inteiro(r.tpa, 0, 0, 200), fga), tpm = Math.min(inteiro(r.tpm, 0, 0, 200), tpa, fgm);
    return {
      id: r.id, data: r.data,
      pts: inteiro(r.pts, 0, 0, 200), ast: inteiro(r.ast, 0, 0, 100), reb: inteiro(r.reb, 0, 0, 100),
      tov: inteiro(r.tov, 0, 0, 100), fgm: fgm, fga: fga, tpm: tpm, tpa: tpa,
      cansaco: inteiro(r.cansaco, null, 1, 10), nota: txt(r.nota, 1000)
    };
  }
  function sanJogos(v) { return comIds(ordenar(lista(v).map(sanJogo).filter(Boolean))); }

  function sanTreinos(v) {
    var out = {};
    if (!ehObj(v)) return out;
    Object.keys(v).forEach(function (d) {
      var t = v[d];
      if (!dataValida(d) || !ehObj(t)) return;
      var feitos = {};
      if (ehObj(t.feitos)) Object.keys(t.feitos).forEach(function (k) { if (t.feitos[k] === true) feitos[k] = true; });
      out[d] = { feitos: feitos, concluido: t.concluido === true, rpe: inteiro(t.rpe, null, 1, 10),
                  sensacao: SENSACOES.indexOf(t.sensacao) >= 0 ? t.sensacao : null };
    });
    return out;
  }
  function sanDicas(v) {
    var arr = lista(v).map(function (r) {
      var texto = txt(r.texto, 4000);
      if (!texto) return null;
      var criada = typeof r.criadaEm === 'string' && !isNaN(Date.parse(r.criadaEm)) ? r.criadaEm : new Date().toISOString();
      return {
        id: r.id, data: dataValida(r.data) ? r.data : criada.slice(0, 10), criadaEm: criada,
        fonte: r.fonte === 'ia' ? 'ia' : 'regras',
        gatilho: r.gatilho === 'treino' || r.gatilho === 'jogo' ? r.gatilho : 'manual',
        texto: texto
      };
    }).filter(Boolean);
    arr.sort(function (a, b) { return a.criadaEm < b.criadaEm ? -1 : a.criadaEm > b.criadaEm ? 1 : 0; });
    return comIds(arr).slice(-MAX_DICAS);
  }
  function sanIA(v) {
    v = ehObj(v) ? v : {};
    var chave = txt(v.chave, 300), modelo = txt(v.modelo, 80) || MODELO_PADRAO;
    return {
      ativa: v.ativa === true,
      provedor: v.provedor === 'gemini' ? 'gemini' : 'anthropic',
      chave: chave, modelo: modelo,
      chaveGemini: txt(v.chaveGemini, 300),
      modeloGemini: txt(v.modeloGemini, 80) || MODELO_GEMINI
    };
  }

  // Migrações: MIGRACOES[n] leva da versão n para n+1.
  var MIGRACOES = {};
  function migrar(o) {
    var v = inteiro(o.v, 1, 1, 1e6);
    while (v < VERSAO && MIGRACOES[v]) { o = MIGRACOES[v](o) || o; v++; }
    o.v = VERSAO;
    return o;
  }

  function sanear(o) {
    o = migrar(o);
    var base = padrao();
    return {
      v: VERSAO,
      onboarded: o.onboarded === true,
      perfil: sanPerfil(o.perfil, base.perfil),
      saltos: sanSaltos(o.saltos), handles: sanHandles(o.handles), corpo: sanCorpo(o.corpo),
      jogos: sanJogos(o.jogos), treinos: sanTreinos(o.treinos), dicas: sanDicas(o.dicas),
      ia: sanIA(o.ia)
    };
  }

  // ---------- persistência ----------
  function ls() { try { return window.localStorage || null; } catch (e) { return null; } }

  function carregar() {
    var s = ls(), bruto = null;
    if (!s) return padrao();
    try { bruto = s.getItem(CHAVE); } catch (e) { return padrao(); }
    if (!bruto) return padrao();
    try {
      var o = JSON.parse(bruto);
      if (!ehObj(o)) throw new Error('formato');
      return sanear(o);
    } catch (e) {
      try { s.setItem(CHAVE + '.corrompido', bruto); } catch (e2) { /* sem espaço: segue */ }
      return padrao();
    }
  }

  var estado = carregar();

  function salvar() {
    var s = ls();
    if (!s) return false;
    try { s.setItem(CHAVE, JSON.stringify(estado)); return true; } catch (e) { return false; }
  }
  function mudou() {
    salvar();
    assinantes.slice().forEach(function (fn) {
      try { fn(estado); } catch (e) { if (window.console) console.error('[HhW.store] assinante falhou', e); }
    });
  }

  // ---------- API ----------
  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    assinantes.push(fn);
    return function () {
      var i = assinantes.indexOf(fn);
      if (i >= 0) assinantes.splice(i, 1);
    };
  }

  function salvarPerfil(parcial) {
    estado.perfil = sanPerfil(parcial, estado.perfil);
    mudou();
    return estado.perfil;
  }
  function segundaDe(iso) {
    var p = iso.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2], 12);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function diasEntre(a, b) {
    var pa = a.split('-').map(Number), pb = b.split('-').map(Number);
    return Math.round((new Date(pb[0], pb[1] - 1, pb[2], 12) - new Date(pa[0], pa[1] - 1, pa[2], 12)) / 864e5);
  }
  function concluirOnboarding() {
    estado.onboarded = true;
    if (!estado.perfil.inicioPlano) estado.perfil.inicioPlano = segundaDe(hoje());
    if (!estado.perfil.nivelDesde) estado.perfil.nivelDesde = hoje();
    mudou();
  }

  // Nível: sempre começa em "comecar". Muda só pela sensação do jogador ("fácil" ou "difícil" 2 vezes seguidas)
  // ou manualmente em Config. "avancar" exige 4 semanas no nível "construir".
  function definirNivel(nivel) {
    if (NIVEIS.indexOf(nivel) < 0) return null;
    estado.perfil.nivel = nivel;
    estado.perfil.nivelDesde = hoje();
    mudou();
    return nivel;
  }
  function registrarSensacao(data, sensacao) {
    if (!dataValida(data) || SENSACOES.indexOf(sensacao) < 0) return null;
    var t = treinoDe(data);
    t.sensacao = sensacao;
    var resultado = { nivel: estado.perfil.nivel, mudou: null };
    var desde = estado.perfil.nivelDesde || '';
    var recentes = Object.keys(estado.treinos).filter(function (d) {
      var r = estado.treinos[d];
      return r.concluido && r.sensacao && d > desde;
    }).sort().slice(-2);
    if (recentes.length === 2) {
      var ambas = function (v) { return recentes.every(function (d) { return estado.treinos[d].sensacao === v; }); };
      var i = NIVEIS.indexOf(estado.perfil.nivel);
      if (ambas('facil') && i < NIVEIS.length - 1) {
        var podeAvancar = NIVEIS[i + 1] !== 'avancar' || (desde && diasEntre(desde, hoje()) >= 28);
        if (podeAvancar) { estado.perfil.nivel = NIVEIS[i + 1]; estado.perfil.nivelDesde = hoje(); resultado.mudou = 'subiu'; }
      } else if (ambas('dificil') && i > 0) {
        estado.perfil.nivel = NIVEIS[i - 1]; estado.perfil.nivelDesde = hoje(); resultado.mudou = 'desceu';
      }
    }
    resultado.nivel = estado.perfil.nivel;
    mudou();
    return resultado;
  }

  function dataOuHoje(d) { return dataValida(d) ? d : hoje(); }

  function addSalto(alcanceSalto, data, alcanceParado) {
    var s = num(alcanceSalto, 0, 0, 500);
    var informado = num(alcanceParado, 0, 0, 500);
    var parado = informado > 0 ? informado : estado.perfil.alcanceParado;
    if (s <= 0 || parado <= 0 || s <= parado) return null;
    if (informado > 0 && informado !== estado.perfil.alcanceParado) estado.perfil.alcanceParado = informado;
    var r = { id: novoId(), data: dataOuHoje(data), alcanceSalto: s, alcanceParado: parado, altura: arred(s - parado) };
    estado.saltos = ordenar(estado.saltos.concat([r]));
    mudou();
    return r;
  }
  function addHandles(reps, data) {
    var n = inteiro(reps, 0, 0, 500);
    if (n <= 0) return null;
    var r = { id: novoId(), data: dataOuHoje(data), reps: n };
    estado.handles = ordenar(estado.handles.concat([r]));
    mudou();
    return r;
  }
  function addCorpo(obj, data) {
    obj = ehObj(obj) ? obj : {};
    var peso = num(obj.peso, null, 20, 400), sono = num(obj.sono, null, 0, 24);
    if (peso === null && sono === null) return null;
    var d = dataOuHoje(data);
    var r = { id: novoId(), data: d, peso: peso, sono: sono };
    estado.corpo = ordenar(estado.corpo.filter(function (x) { return x.data !== d; }).concat([r]));
    mudou();
    return r;
  }
  function addJogo(obj) {
    obj = ehObj(obj) ? obj : {};
    var r = sanJogo({
      id: novoId(), data: dataOuHoje(obj.data), pts: obj.pts, ast: obj.ast, reb: obj.reb, tov: obj.tov,
      fgm: obj.fgm, fga: obj.fga, tpm: obj.tpm, tpa: obj.tpa, cansaco: obj.cansaco, nota: obj.nota
    });
    if (!r) return null;
    estado.jogos = ordenar(estado.jogos.concat([r]));
    mudou();
    return r;
  }
  function removerRegistro(tipo, id) {
    if (['saltos', 'handles', 'corpo', 'jogos'].indexOf(tipo) < 0) return false;
    var antes = estado[tipo].length;
    estado[tipo] = estado[tipo].filter(function (r) { return r.id !== id; });
    if (estado[tipo].length === antes) return false;
    mudou();
    return true;
  }

  function treinoDe(d) {
    if (!estado.treinos[d]) estado.treinos[d] = { feitos: {}, concluido: false, rpe: null, sensacao: null };
    return estado.treinos[d];
  }
  function toggleExercicio(data, exId) {
    if (!dataValida(data) || typeof exId !== 'string' || !exId) return false;
    var t = treinoDe(data);
    if (t.feitos[exId]) delete t.feitos[exId]; else t.feitos[exId] = true;
    mudou();
    return !!t.feitos[exId];
  }
  function concluirTreino(data, opcoes) {
    if (!dataValida(data)) return null;
    var t = treinoDe(data);
    t.concluido = true;
    t.rpe = inteiro(ehObj(opcoes) ? opcoes.rpe : null, null, 1, 10);
    mudou();
    return t;
  }
  function reabrirTreino(data) {
    if (!dataValida(data) || !estado.treinos[data]) return null;
    var t = estado.treinos[data];
    t.concluido = false;
    t.rpe = null;
    t.sensacao = null;
    mudou();
    return t;
  }

  function addDica(d) {
    d = ehObj(d) ? d : {};
    var texto = txt(d.texto, 4000);
    if (!texto) return null;
    var agora = new Date();
    var r = {
      id: novoId(), data: dataISO(agora), criadaEm: agora.toISOString(),
      fonte: d.fonte === 'ia' ? 'ia' : 'regras',
      gatilho: d.gatilho === 'treino' || d.gatilho === 'jogo' ? d.gatilho : 'manual',
      texto: texto
    };
    estado.dicas = estado.dicas.concat([r]).slice(-MAX_DICAS);
    mudou();
    return r;
  }
  function configurarIA(p) {
    p = ehObj(p) ? p : {};
    var atual = estado.ia, novo = {
      ativa: p.ativa === undefined ? atual.ativa : p.ativa === true,
      provedor: p.provedor === undefined ? atual.provedor : p.provedor,
      chave: p.chave === undefined ? atual.chave : p.chave,
      modelo: p.modelo === undefined ? atual.modelo : p.modelo,
      chaveGemini: p.chaveGemini === undefined ? atual.chaveGemini : p.chaveGemini,
      modeloGemini: p.modeloGemini === undefined ? atual.modeloGemini : p.modeloGemini
    };
    estado.ia = sanIA(novo);
    mudou();
    return estado.ia;
  }

  // Backup: a chave de API NÃO vai no arquivo (evita vazar a chave por e-mail/nuvem).
  function exportarJSON() {
    var copia = JSON.parse(JSON.stringify(estado));
    copia.ia.chave = '';
    copia.ia.chaveGemini = '';
    copia.exportadoEm = new Date().toISOString();
    return JSON.stringify(copia, null, 2);
  }
  function importarJSON(texto) {
    var o;
    try { o = JSON.parse(texto); } catch (e) { return { ok: false, erro: 'O arquivo não é um JSON válido.' }; }
    if (!ehObj(o)) return { ok: false, erro: 'O arquivo não parece um backup do HhW.' };
    var chaves = ['perfil', 'saltos', 'handles', 'corpo', 'jogos', 'treinos', 'dicas'];
    if (!chaves.some(function (k) { return k in o; })) return { ok: false, erro: 'O arquivo não parece um backup do HhW.' };
    if (o.v !== undefined && (typeof o.v !== 'number' || o.v < 1 || o.v > VERSAO)) {
      return { ok: false, erro: 'Versão do backup não suportada. Atualize o app e tente de novo.' };
    }
    if (o.perfil !== undefined && !ehObj(o.perfil)) return { ok: false, erro: 'Backup com perfil inválido.' };
    var erroLista = ['saltos', 'handles', 'corpo', 'jogos', 'dicas'].filter(function (k) { return o[k] !== undefined && !Array.isArray(o[k]); });
    if (erroLista.length) return { ok: false, erro: 'Backup com dados inválidos em: ' + erroLista.join(', ') + '.' };
    if (o.treinos !== undefined && !ehObj(o.treinos)) return { ok: false, erro: 'Backup com treinos inválidos.' };
    var novo;
    try { novo = sanear(o); } catch (e) { return { ok: false, erro: 'Não foi possível ler o backup.' }; }
    novo.ia = sanIA({ ativa: estado.ia.ativa, provedor: estado.ia.provedor, chave: estado.ia.chave, modelo: novo.ia.modelo, chaveGemini: estado.ia.chaveGemini, modeloGemini: novo.ia.modeloGemini });
    if (o.onboarded === undefined) novo.onboarded = novo.perfil.altura > 0 || novo.saltos.length > 0;
    estado = novo;
    mudou();
    return { ok: true };
  }
  // Último backup: chave própria (não entra no JSON exportado nem some ao importar).
  var CHAVE_BACKUP = CHAVE + '.backup';
  function marcarBackup() {
    var l = ls();
    if (l) { try { l.setItem(CHAVE_BACKUP, hoje()); } catch (e) { /* ignora */ } }
  }
  function ultimoBackup() {
    var l = ls(), v = null;
    if (l) { try { v = l.getItem(CHAVE_BACKUP); } catch (e) { v = null; } }
    return dataValida(v) ? v : null;
  }
  function dataMaisAntiga() {
    var ds = [];
    ['saltos', 'handles', 'corpo', 'jogos'].forEach(function (k) {
      (estado[k] || []).forEach(function (r) { if (r && dataValida(r.data)) ds.push(r.data); });
    });
    Object.keys(estado.treinos || {}).forEach(function (d) { if (dataValida(d)) ds.push(d); });
    return ds.length ? ds.sort()[0] : null;
  }
  // Dias desde o último backup (ou desde o primeiro registro, se nunca exportou). null = nada a proteger.
  function diasSemBackup() {
    var ref = ultimoBackup() || dataMaisAntiga();
    if (!ref) return null;
    var p = ref.split('-'), q = hoje().split('-');
    var dias = Math.round((new Date(+q[0], +q[1] - 1, +q[2]) - new Date(+p[0], +p[1] - 1, +p[2])) / 86400000);
    return dias < 0 ? 0 : dias;
  }
  function pedirArmazenamentoPersistente() {
    try {
      if (navigator.storage && navigator.storage.persist) return navigator.storage.persist().catch(function () { return false; });
    } catch (e) { /* ignora */ }
    return Promise.resolve(false);
  }
  function apagarTudo() {
    estado = padrao();
    var s = ls();
    if (s) { try { s.removeItem(CHAVE); s.removeItem(CHAVE + '.corrompido'); s.removeItem(CHAVE_BACKUP); } catch (e) { /* ignora */ } }
    mudou();
  }

  // ---------- derivados do salto ----------
  function recordeSalto() {
    if (!estado.saltos.length) return null;
    return estado.saltos.reduce(function (m, s) { return s.altura > m ? s.altura : m; }, -Infinity);
  }
  function ultimoSalto() { return estado.saltos.length ? estado.saltos[estado.saltos.length - 1] : null; }
  function variacaoSalto() {
    var n = estado.saltos.length;
    return n < 2 ? null : arred(estado.saltos[n - 1].altura - estado.saltos[n - 2].altura);
  }

  window.HhW.store = {
    get: function () { return estado; },
    hoje: hoje,
    subscribe: subscribe,
    salvarPerfil: salvarPerfil, concluirOnboarding: concluirOnboarding,
    addSalto: addSalto, addHandles: addHandles, addCorpo: addCorpo, addJogo: addJogo, removerRegistro: removerRegistro,
    toggleExercicio: toggleExercicio, concluirTreino: concluirTreino, reabrirTreino: reabrirTreino,
    definirNivel: definirNivel, registrarSensacao: registrarSensacao,
    addDica: addDica, configurarIA: configurarIA,
    exportarJSON: exportarJSON, importarJSON: importarJSON, apagarTudo: apagarTudo,
    marcarBackup: marcarBackup, ultimoBackup: ultimoBackup, diasSemBackup: diasSemBackup, pedirArmazenamentoPersistente: pedirArmazenamentoPersistente,
    recordeSalto: recordeSalto, ultimoSalto: ultimoSalto, variacaoSalto: variacaoSalto
  };
})();
