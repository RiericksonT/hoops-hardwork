/* HhW.ai — dicas por IA (Anthropic ou Google Gemini, chamada direta do navegador), com fallback por regras. Dono: B. */
(function () {
  'use strict';
  window.HhW = window.HhW || {};

  var URL_ANTHROPIC = 'https://api.anthropic.com/v1/messages';
  var URL_GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models/';
  var NOME_PROV = { anthropic: 'Anthropic', gemini: 'Google Gemini' };
  var INTERVALO_MS = 60 * 1000;
  var TIMEOUT_MS = 30 * 1000;
  var CHAVE_ULTIMA = 'hhw.ai.ultima';
  var ultimaChamada = 0;
  var emAndamento = false;

  var SISTEMA = [
    'Você é o treinador pessoal de um jogador casual de basquete que treina em casa 2 a 3 vezes por semana e joga um rachão por semana.',
    'Prioridades dele: 1) salto vertical, 2) handles, 3) arremesso. Em casa ele tem bola, degrau/caixote e o peso do corpo.',
    'Responda em português do Brasil, em tom direto de parceiro de treino, com 3 a 5 frases curtas, sem listas e sem markdown.',
    'Baseie-se só nos dados enviados. Se faltar dado, diga o que registrar. Nunca prometa ganho de centímetros nem invente números.',
    'Dê no máximo uma ação concreta para os próximos dias. Não dê diagnóstico médico.'
  ].join(' ');

  var ROTULO = { treino: 'o jogador acabou de concluir um treino em casa', jogo: 'o jogador acabou de registrar um jogo (rachão)', manual: 'o jogador pediu uma dica' };

  function ehObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function gat(g) { return g === 'treino' || g === 'jogo' ? g : 'manual'; }
  function store() { return window.HhW.store; }

  // ---------- payload (transparência) ----------
  function dados(estado, gatilho) {
    var e = ehObj(estado) ? estado : {};
    var p = ehObj(e.perfil) ? e.perfil : {};
    var hojeISO = store() && store().hoje ? store().hoje() : new Date().toISOString().slice(0, 10);
    var treinos = ehObj(e.treinos) ? e.treinos : {};
    var recentes = Object.keys(treinos).sort().slice(-14).map(function (d) {
      var t = treinos[d] || {};
      return { data: d, concluido: t.concluido === true, exerciciosFeitos: ehObj(t.feitos) ? Object.keys(t.feitos).length : 0, rpe: t.rpe == null ? null : t.rpe };
    });
    var salto = lista(e.saltos);
    var alturas = salto.map(function (s) { return s && s.altura; }).filter(function (n) { return typeof n === 'number'; });
    var regras = [];
    try { regras = window.HhW.rules.gerar(e).slice(0, 4).map(function (r) { return r.titulo + ': ' + r.texto; }); } catch (err) { regras = []; }
    return {
      gatilho: gat(gatilho),
      contexto: ROTULO[gat(gatilho)],
      hoje: hojeISO,
      jogador: { nome: p.nome || '', alturaCm: p.altura || null, pesoKg: p.peso || null, treinosPorSemana: p.diasPorSemana || null, alcanceParadoCm: p.alcanceParado || null },
      salto: {
        recordeCm: alturas.length ? Math.max.apply(null, alturas) : null,
        historico: salto.slice(-12).map(function (s) { return { data: s.data, alturaCm: s.altura }; })
      },
      handles30s: lista(e.handles).slice(-8).map(function (h) { return { data: h.data, reps: h.reps }; }),
      corpo: lista(e.corpo).slice(-14).map(function (c) { return { data: c.data, pesoKg: c.peso, sonoHoras: c.sono }; }),
      jogos: lista(e.jogos).slice(-6).map(function (j) {
        return { data: j.data, pts: j.pts, ast: j.ast, reb: j.reb, erros: j.tov, arremessos: j.fgm + '/' + j.fga, triplos: j.tpm + '/' + j.tpa, cansaco: j.cansaco, nota: j.nota || '' };
      }),
      treinosRecentes: recentes,
      sinaisDasRegras: regras,
      dicasAnteriores: lista(e.dicas).slice(-3).map(function (d) { return d.texto; })
    };
  }

  function iaDe(e) { return ehObj(e) && ehObj(e.ia) ? e.ia : {}; }
  function provedorDe(ia) { return ia.provedor === 'gemini' ? 'gemini' : 'anthropic'; }
  function chaveDe(ia) { return String((provedorDe(ia) === 'gemini' ? ia.chaveGemini : ia.chave) || '').trim(); }
  function modeloDe(ia) {
    return provedorDe(ia) === 'gemini' ? (ia.modeloGemini || 'gemini-2.5-flash') : (ia.modelo || 'claude-sonnet-5-5');
  }

  // Corpo do pedido, no formato de cada provedor (também usado na prévia "o que seria enviado").
  function payload(estado, gatilho) {
    var e = ehObj(estado) ? estado : (store() ? store().get() : {});
    var ia = iaDe(e);
    var usuario = 'Dê uma dica para o jogador com base nestes dados (JSON):\n' + JSON.stringify(dados(e, gatilho), null, 2);
    if (provedorDe(ia) === 'gemini') {
      return {
        systemInstruction: { parts: [{ text: SISTEMA }] },
        contents: [{ role: 'user', parts: [{ text: usuario }] }],
        generationConfig: { maxOutputTokens: 1200 }
      };
    }
    return {
      model: modeloDe(ia),
      max_tokens: 400,
      system: SISTEMA,
      messages: [{ role: 'user', content: usuario }]
    };
  }

  function disponivel(estado) {
    var e = ehObj(estado) ? estado : (store() ? store().get() : {});
    var online = typeof navigator === 'undefined' || navigator.onLine !== false;
    return iaDe(e).ativa === true && chaveDe(iaDe(e)) !== '' && online;
  }

  // ---------- chamada à API ----------
  function mensagemDeErro(status, corpo, prov) {
    var detalhe = ehObj(corpo) && ehObj(corpo.error) && typeof corpo.error.message === 'string' ? corpo.error.message : '';
    var nome = NOME_PROV[prov] || 'da IA';
    if (status === 401 || status === 403 || (prov === 'gemini' && status === 400 && /api key/i.test(detalhe))) return 'A chave de API foi recusada. Confira a chave nas configurações.';
    if (status === 404) return 'Modelo não encontrado. Confira o nome do modelo nas configurações.';
    if (status === 429) return 'Limite de uso da API atingido. Tente de novo mais tarde.';
    if (status === 529 || status >= 500) return 'A API (' + nome + ') está instável. Tente de novo em instantes.';
    return 'A API recusou o pedido (' + status + ')' + (detalhe ? ': ' + detalhe : '.');
  }

  function gerarDica(estado, gatilho) {
    var e = ehObj(estado) ? estado : (store() ? store().get() : {});
    if (!disponivel(e)) return Promise.reject(new Error('IA indisponível: ative a IA, informe a chave e conecte-se à internet.'));
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
    var ia = iaDe(e), prov = provedorDe(ia), corpo;
    try { corpo = JSON.stringify(payload(e, gatilho)); } catch (err) { return Promise.reject(new Error('Não foi possível montar os dados da dica.')); }
    var url, headers;
    if (prov === 'gemini') {
      url = URL_GEMINI + encodeURIComponent(modeloDe(ia)) + ':generateContent';
      headers = { 'x-goog-api-key': chaveDe(ia), 'content-type': 'application/json' };
    } else {
      url = URL_ANTHROPIC;
      headers = {
        'x-api-key': chaveDe(ia),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
        'content-type': 'application/json'
      };
    }

    return fetch(url, {
      method: 'POST',
      headers: headers,
      body: corpo,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (json) {
        if (!res.ok) throw new Error(mensagemDeErro(res.status, json, prov));
        var texto = '';
        if (prov === 'gemini') {
          var cand = ehObj(json) ? lista(json.candidates)[0] : null;
          var partes = cand && ehObj(cand.content) ? lista(cand.content.parts) : [];
          texto = partes.filter(function (b) { return b && typeof b.text === 'string' && !b.thought; })
            .map(function (b) { return b.text; }).join('\n').trim();
        } else {
          var blocos = ehObj(json) ? lista(json.content) : [];
          texto = blocos.filter(function (b) { return b && b.type === 'text' && typeof b.text === 'string'; })
            .map(function (b) { return b.text; }).join('\n').trim();
        }
        if (!texto) throw new Error('A IA respondeu sem texto.');
        return { texto: texto };
      });
    }, function (err) {
      if (err && err.name === 'AbortError') throw new Error('A IA demorou demais para responder.');
      throw new Error('Sem conexão com a API. Verifique a internet.');
    }).then(function (r) { if (timer) clearTimeout(timer); return r; },
            function (err) { if (timer) clearTimeout(timer); throw err; });
  }

  // ---------- automático com limite e fallback ----------
  function lerUltima() {
    var v = ultimaChamada;
    try { v = Math.max(v, Number(window.localStorage.getItem(CHAVE_ULTIMA)) || 0); } catch (err) { /* sem storage */ }
    return v;
  }
  function marcarChamada() {
    ultimaChamada = Date.now();
    try { window.localStorage.setItem(CHAVE_ULTIMA, String(ultimaChamada)); } catch (err) { /* sem storage */ }
  }

  function gravarRegras(gatilho) {
    var s = store();
    var estado = s.get();
    var dicas = [];
    try { dicas = window.HhW.rules.gerar(estado); } catch (err) { dicas = []; }
    var d = dicas[0];
    if (!d) return;
    var texto = d.titulo + '. ' + d.texto;
    var ultima = estado.dicas && estado.dicas[estado.dicas.length - 1];
    // evita repetir a mesma dica no mesmo dia
    if (ultima && ultima.texto === texto && ultima.data === s.hoje()) return;
    s.addDica({ fonte: 'regras', gatilho: gat(gatilho), texto: texto });
  }

  function dicaAutomatica(gatilho) {
    var g = gat(gatilho);
    try {
      var s = store();
      if (!s) return Promise.resolve();
      var estado = s.get();
      var podeIA = disponivel(estado) && !emAndamento && Date.now() - lerUltima() >= INTERVALO_MS;
      if (!podeIA) { gravarRegras(g); return Promise.resolve(); }
      emAndamento = true;
      marcarChamada();
      return gerarDica(estado, g).then(function (r) {
        s.addDica({ fonte: 'ia', gatilho: g, texto: r.texto });
      }).catch(function () {
        try { gravarRegras(g); } catch (err) { /* nunca lança */ }
      }).then(function () { emAndamento = false; }, function () { emAndamento = false; });
    } catch (err) {
      emAndamento = false;
      try { gravarRegras(g); } catch (err2) { /* nunca lança */ }
      return Promise.resolve();
    }
  }

  window.HhW.ai = { payload: payload, dados: dados, gerarDica: gerarDica, disponivel: disponivel, dicaAutomatica: dicaAutomatica };
})();
