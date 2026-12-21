/* HhW.telas.dicas — Dicas e Config. Dono: agente D. */
(function () {
  'use strict';
  var HhW = (window.HhW = window.HhW || {});
  HhW.telas = HhW.telas || {};

  function h() { return HhW.ui.h.apply(null, arguments); }
  function ler(c) {
    var v = String(c.input.value || '').trim().replace(',', '.');
    if (v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : NaN;
  }
  function msg(box, t, ok) {
    box.textContent = t || '';
    box.hidden = !t;
    box.className = 'dicas-msg ' + (ok ? 'dicas-msg--ok' : 'dicas-msg--erro');
  }
  function faixa(t) { return h('h2', { class: 'faixa' }, t); }

  /* ---------- dicas ---------- */
  function secDicas(st) {
    var dicas = (st.dicas || []).slice().sort(function (a, b) { return a.criadaEm < b.criadaEm ? 1 : -1; }).slice(0, 8);
    var btn = h('button', { type: 'button', class: 'btn btn--primario btn--bloco' }, HhW.ui.icon('raio', { tamanho: 20 }), 'Gerar dica agora');
    btn.addEventListener('click', function () {
      btn.disabled = true;
      btn.textContent = 'Gerando dica…';
      var p = HhW.ai && HhW.ai.dicaAutomatica ? HhW.ai.dicaAutomatica('manual') : Promise.resolve();
      Promise.resolve(p).then(function () { HhW.ui.toast('Dica pronta'); }, function () {}).then(function () {
        if (btn.isConnected) { btn.disabled = false; btn.textContent = 'Gerar dica agora'; }
      });
    });
    var lista = dicas.length
      ? h('ul', { class: 'lista dicas-lista' }, dicas.map(function (d) {
          var ia = d.fonte === 'ia';
          return h('li', { class: 'dicas-item' },
            h('div', { class: 'dicas-item__topo' },
              h('span', { class: 'chip ' + (ia ? 'chip--info' : 'chip--bom') }, ia ? 'IA' : 'Regras do app'),
              h('span', { class: 'dicas-item__data' }, HhW.ui.fmtData(d.data, 'curta'))),
            h('p', { class: 'dicas-item__txt' }, d.texto));
        }))
      : h('div', { class: 'vazio' }, h('p', null, 'Nenhuma dica ainda. Toque em "Gerar dica agora" ou conclua um treino.'));
    return h('section', { class: 'dicas-sec' }, faixa('Dicas recentes'), btn, lista);
  }

  /* ---------- IA ---------- */
  function secIA(st) {
    var ia = st.ia || {};
    var PROV = {
      anthropic: { nome: 'Anthropic', rot: 'Chave de API da Anthropic', ph: 'sk-ant-…', modelo: 'claude-sonnet-5-5',
        ajuda: 'Cobrança por uso, direto na sua conta da Anthropic (console.anthropic.com). Dá para definir um limite de gasto lá.' },
      gemini: { nome: 'Google Gemini', rot: 'Chave de API do Google Gemini', ph: 'AIza…', modelo: 'gemini-2.5-flash',
        ajuda: 'Tem plano gratuito com limite de uso. Gere a chave no Google AI Studio (aistudio.google.com/apikey). No plano gratuito o Google pode usar o que você envia para melhorar os serviços dele; confira os termos.' }
    };
    var valores = {
      anthropic: { chave: ia.chave || '', modelo: ia.modelo || PROV.anthropic.modelo },
      gemini: { chave: ia.chaveGemini || '', modelo: ia.modeloGemini || PROV.gemini.modelo }
    };
    var atual = ia.provedor === 'gemini' ? 'gemini' : 'anthropic';

    var ativa = h('input', { type: 'checkbox', id: 'dicas-ia-ativa', class: 'dicas-check' });
    ativa.checked = !!ia.ativa;
    var prov = h('select', { id: 'dicas-prov' },
      h('option', { value: 'anthropic' }, 'Anthropic (Claude), pago por uso'),
      h('option', { value: 'gemini' }, 'Google Gemini, com plano gratuito'));
    prov.value = atual;
    var rotChave = h('label', { for: 'dicas-chave' }, PROV[atual].rot);
    var chave = h('input', { type: 'password', id: 'dicas-chave', autocomplete: 'off', spellcheck: 'false', placeholder: PROV[atual].ph, value: valores[atual].chave });
    var modelo = h('input', { type: 'text', id: 'dicas-modelo', autocomplete: 'off', value: valores[atual].modelo });
    var ajuda = h('p', { class: 'dicas-ajuda' }, PROV[atual].ajuda);
    var enviaPara = h('span', null, PROV[atual].nome);
    var aviso = h('p', { role: 'status', hidden: true });
    var preview = h('pre', { class: 'dicas-pre', tabindex: '0' });
    function atualizarPrevia() {
      var copia = JSON.parse(JSON.stringify(st));
      copia.ia = copia.ia || {};
      copia.ia.provedor = atual;
      try { preview.textContent = JSON.stringify(HhW.ai.payload(copia, 'manual'), null, 2); } catch (e) { preview.textContent = 'Prévia indisponível.'; }
    }
    atualizarPrevia();

    prov.addEventListener('change', function () {
      valores[atual] = { chave: chave.value.trim(), modelo: modelo.value.trim() || PROV[atual].modelo };
      atual = prov.value === 'gemini' ? 'gemini' : 'anthropic';
      rotChave.textContent = PROV[atual].rot;
      chave.placeholder = PROV[atual].ph;
      chave.value = valores[atual].chave;
      modelo.value = valores[atual].modelo;
      ajuda.textContent = PROV[atual].ajuda;
      enviaPara.textContent = PROV[atual].nome;
      atualizarPrevia();
    });

    function salvar(e) {
      e.preventDefault();
      valores[atual] = { chave: chave.value.trim(), modelo: modelo.value.trim() || PROV[atual].modelo };
      if (ativa.checked && !valores[atual].chave) { msg(aviso, 'Cole a chave de API para ligar a IA, ou desligue a opção.', false); chave.focus(); return; }
      HhW.store.configurarIA({
        ativa: ativa.checked, provedor: atual,
        chave: valores.anthropic.chave, modelo: valores.anthropic.modelo,
        chaveGemini: valores.gemini.chave, modeloGemini: valores.gemini.modelo
      });
      HhW.ui.toast(ativa.checked ? 'IA ligada (' + PROV[atual].nome + ')' : 'IA desligada');
    }
    return h('section', { class: 'dicas-sec' }, faixa('Dicas por IA'),
      h('form', { class: 'dicas-form', onsubmit: salvar, novalidate: true },
        h('label', { class: 'dicas-liga', for: 'dicas-ia-ativa' }, ativa, h('span', null, 'Usar IA para gerar dicas')),
        h('div', { class: 'campo' }, h('label', { for: 'dicas-prov' }, 'Serviço de IA'), prov),
        h('div', { class: 'campo' }, rotChave, chave),
        h('div', { class: 'campo' }, h('label', { for: 'dicas-modelo' }, 'Modelo'), modelo),
        ajuda,
        aviso,
        h('button', { type: 'submit', class: 'btn btn--sec btn--bloco' }, 'Salvar configuração da IA')),
      h('div', { class: 'dicas-aviso' },
        h('p', null, h('strong', null, 'O que sai do aparelho. '), 'Com a IA ligada, seus registros (salto, handles, peso, sono, jogos), seu nome e as notas livres são enviados a ', enviaPara, ' para gerar a dica. Sem chave, sem internet ou com a IA desligada, as dicas vêm das regras do próprio app e nada sai daqui.'),
        h('p', null, h('strong', null, 'Sobre a chave. '), 'Ela fica guardada só neste navegador e é enviada apenas ao serviço escolhido. Qualquer pessoa com acesso a este navegador pode vê-la: não use em aparelho compartilhado.')),
      h('details', { class: 'dicas-detalhe' }, h('summary', null, 'Ver o que seria enviado agora'), preview));
  }

  /* ---------- perfil ---------- */
  function secPerfil(st) {
    var p = st.perfil || {};
    var nome = HhW.ui.campo({ rotulo: 'Nome', tipo: 'text', valor: p.nome || '', id: 'perf-nome' });
    var altura = HhW.ui.campo({ rotulo: 'Altura (cm)', tipo: 'number', valor: p.altura || '', min: 100, max: 250, passo: 1, id: 'perf-altura' });
    var peso = HhW.ui.campo({ rotulo: 'Peso (kg)', tipo: 'number', valor: p.peso || '', min: 30, max: 300, passo: 0.1, id: 'perf-peso' });
    var parado = HhW.ui.campo({ rotulo: 'Alcance parado (cm)', tipo: 'number', valor: p.alcanceParado || '', min: 100, max: 400, passo: 0.5, id: 'perf-parado' });
    var dias = (p.diasSemana || []).slice();
    var rachao = h('select', { id: 'perf-rachao' }, [0, 1, 2, 3, 4, 5, 6].map(function (d) {
      var o = h('option', { value: String(d) }, HhW.ui.nomeDoDia(d, 'longo')); if (d === p.rachaoDia) o.selected = true; return o;
    }));
    var nivel = h('select', { id: 'perf-nivel' }, [['comecar', 'Começar'], ['construir', 'Construir'], ['avancar', 'Avançar']].map(function (x) {
      var o = h('option', { value: x[0] }, x[1]); if (x[0] === (p.nivel || 'comecar')) o.selected = true; return o;
    }));
    var aviso = h('p', { role: 'alert', hidden: true });
    var chips = h('div', { class: 'dicas-dias', role: 'group', 'aria-label': 'Dias de treino em casa' });
    [0, 1, 2, 3, 4, 5, 6].forEach(function (d) {
      var b = h('button', { type: 'button', class: 'dicas-dia', 'aria-pressed': dias.indexOf(d) >= 0 ? 'true' : 'false' }, HhW.ui.nomeDoDia(d, 'curto'));
      b.addEventListener('click', function () {
        var i = dias.indexOf(d);
        if (i >= 0) dias.splice(i, 1); else dias.push(d);
        b.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true');
      });
      chips.appendChild(b);
    });
    function salvar(e) {
      e.preventDefault();
      var a = ler(altura), pe = ler(peso), pa = ler(parado);
      if (a !== null && (isNaN(a) || a < 100 || a > 250)) return msg(aviso, 'Altura: informe um valor entre 100 e 250 cm.', false);
      if (pe !== null && (isNaN(pe) || pe < 30 || pe > 300)) return msg(aviso, 'Peso: informe um valor entre 30 e 300 kg.', false);
      if (pa !== null && (isNaN(pa) || pa < 100 || pa > 400)) return msg(aviso, 'Alcance parado: informe um valor entre 100 e 400 cm.', false);
      if (dias.length < 2 || dias.length > 3) return msg(aviso, 'Escolha 2 ou 3 dias de treino em casa.', false);
      var r = Number(rachao.value);
      if (dias.indexOf(r) >= 0) return msg(aviso, 'O dia do rachão não pode ser também dia de treino em casa.', false);
      msg(aviso, '');
      HhW.store.salvarPerfil({ nome: nome.input.value.trim(), altura: a || 0, peso: pe || 0, alcanceParado: pa || 0,
        diasSemana: dias.slice().sort(), diasPorSemana: dias.length, rachaoDia: r });
      if (nivel.value !== (p.nivel || 'comecar') && HhW.store.definirNivel) HhW.store.definirNivel(nivel.value);
      HhW.ui.toast('Perfil salvo');
    }
    return h('section', { class: 'dicas-sec' }, faixa('Perfil'),
      h('form', { class: 'dicas-form', onsubmit: salvar, novalidate: true },
        nome.el, h('div', { class: 'dicas-grade' }, altura.el, peso.el), parado.el,
        h('div', { class: 'campo' }, h('span', { class: 'dicas-rot' }, 'Dias de treino em casa (2 ou 3)'), chips),
        h('div', { class: 'campo' }, h('label', { for: 'perf-rachao' }, 'Dia do rachão'), rachao),
        h('div', { class: 'campo' }, h('label', { for: 'perf-nivel' }, 'Nível dos treinos'), nivel,
          h('p', { class: 'dicas-ajuda' }, 'Começar usa menos saltos e variações simples. O app sobe ou desce o nível quando você marca dois treinos seguidos como fáceis ou difíceis. Avançar só libera depois de 4 semanas no Construir.')),
        aviso,
        h('button', { type: 'submit', class: 'btn btn--sec btn--bloco' }, 'Salvar perfil')));
  }

  /* ---------- backup ---------- */
  function secBackup() {
    var aviso = h('p', { role: 'status', hidden: true });
    function exportar() {
      var txt = HhW.store.exportarJSON();
      var blob = new Blob([txt], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = h('a', { href: url, download: 'hhw-backup-' + HhW.store.hoje() + '.json' });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      HhW.store.marcarBackup();
      msg(aviso, 'Backup baixado. Guarde o arquivo em um lugar seguro.', true);
    }
    var arq = h('input', { type: 'file', accept: 'application/json,.json', class: 'sr-only', id: 'dicas-arq', tabindex: '-1' });
    arq.addEventListener('change', function () {
      var f = arq.files && arq.files[0];
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) { arq.value = ''; return msg(aviso, 'Arquivo grande demais para ser um backup do HhW.', false); }
      var rd = new FileReader();
      rd.onerror = function () { msg(aviso, 'Não consegui ler o arquivo. Tente de novo.', false); };
      rd.onload = function () {
        var txt = String(rd.result), obj;
        try { obj = JSON.parse(txt); } catch (e) { arq.value = ''; return msg(aviso, 'Esse arquivo não é um JSON válido.', false); }
        if (!obj || typeof obj !== 'object' || Array.isArray(obj) || !('perfil' in obj || 'saltos' in obj)) { arq.value = ''; return msg(aviso, 'Esse JSON não parece um backup do HhW.', false); }
        HhW.ui.confirmar('Importar "' + f.name + '"? Os dados atuais deste aparelho serão substituídos.').then(function (ok) {
          arq.value = '';
          if (!ok) return;
          var r = HhW.store.importarJSON(txt);
          if (r && r.ok) HhW.ui.toast('Backup importado');
          else msg(aviso, (r && r.erro) || 'Não foi possível importar esse backup.', false);
        });
      };
      rd.readAsText(f);
    });
    return h('section', { class: 'dicas-sec dicas-sec--backup', id: 'dicas-backup' }, faixa('Backup'),
      h('p', { class: 'dicas-txt' }, 'Seus dados ficam só neste aparelho. Exporte um backup uma vez por semana e guarde o arquivo no Drive ou mande para você mesmo.'),
      h('p', { class: 'dicas-ajuda' }, (function () {
        var u = HhW.store.ultimoBackup();
        return u ? 'Último backup: ' + HhW.ui.fmtData(u) + '.' : 'Você ainda não fez nenhum backup.';
      })()),
      h('div', { class: 'dicas-botoes' },
        h('button', { type: 'button', class: 'btn btn--sec', onclick: exportar }, HhW.ui.icon('download', { tamanho: 20 }), 'Exportar JSON'),
        h('label', { class: 'btn btn--sec', for: 'dicas-arq' }, HhW.ui.icon('upload', { tamanho: 20 }), 'Importar JSON')),
      arq, aviso,
      h('button', { type: 'button', class: 'btn btn--perigo btn--bloco dicas-apagar', onclick: function () {
        HhW.ui.confirmar('Apagar todos os dados (perfil, registros, dicas e chave da IA) deste aparelho? Isso não pode ser desfeito. Exporte um backup antes se quiser guardar.').then(function (ok) {
          if (ok) { HhW.store.apagarTudo(); HhW.ui.toast('Dados apagados'); }
        });
      } }, HhW.ui.icon('lixeira', { tamanho: 20 }), 'Apagar tudo'));
  }

  function secSobre() {
    return h('section', { class: 'dicas-sec' }, faixa('Sobre'),
      h('p', { class: 'dicas-txt' }, 'Hoops Hardwork (HhW): treinos curtos em casa, medidas de salto, handles, peso, sono e jogos, e dicas a partir dos seus números. Funciona offline, sem conta e sem servidor.'),
      h('p', { class: 'dicas-txt' }, 'As dicas não prometem centímetros: servem para treinar com constância e enxergar a evolução.'));
  }

  function render(container) {
    var st = HhW.store.get();
    container.textContent = '';
    container.classList.add('tela');
    container.appendChild(h('h1', { class: 'titulo-tela' }, 'Dicas e Config'));
    [secDicas(st), secIA(st), secPerfil(st), secBackup(), secSobre()].forEach(function (n) { container.appendChild(n); });
  }

  HhW.telas.dicas = { titulo: 'Dicas e Config', render: render };
})();
