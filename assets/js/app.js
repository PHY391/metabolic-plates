/* 代谢图志 · Metabolic Plates — 应用层 */
(function () {
  'use strict';

  /* ============================== 基础工具 ============================== */
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var MODULE_NAMES = { carb: '糖类代谢', lipid: '脂质代谢', nitrogen: '氮与尿素', regulatory: '能量与调控' };
  var MODULE_COLORS = { carb: '#B8791F', lipid: '#B54B5E', nitrogen: '#2F5FA8', regulatory: '#6E5597' };
  var KIND_NAMES = { metabolite: '代谢物', cofactor: '辅因子', regulator: '变构调节物', enzyme: '关键酶', signal: '调控信号' };
  var STEP_LABELS = {
    gluconeogenesis: '4 个绕行反应 + 可逆糖酵解',
    glycogenesis: '4 步（含分支）',
    oxphos: '5 个呼吸链复合体',
    cori: '3 个环节',
    fa_syn: '3 个阶段 · 7 轮循环',
    beta_ox: '4 类反应 · 7 轮循环',
    ketogenesis: '生成 3 步 + 利用 3 步',
    cholesterol: '20+ 步 · 表中为限速步',
    phospholipid: '2 个阶段',
    lipoprotein: '3 个运输环节',
    urea: '5 步循环 + 3 步穿梭',
    alanine_cycle: '3 个环节'
  };
  var EXTRA_PATHS = {
    atp: ['glycolysis', 'tca', 'oxphos', 'gluconeogenesis', 'pdh'],
    nadh: ['glycolysis', 'pdh', 'tca', 'beta_ox', 'oxphos', 'lactate'],
    nadph: ['ppp', 'fa_syn', 'cholesterol'],
    f26bp: ['glycolysis', 'gluconeogenesis'],
    insulin: ['glycolysis', 'glycogenesis', 'fa_syn', 'cholesterol', 'tag'],
    glucagon: ['glycogenolysis', 'gluconeogenesis', 'beta_ox', 'ketogenesis'],
    ampk: ['fa_syn', 'cholesterol', 'beta_ox', 'oxphos']
  };

  function escapeHTML(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function moduleTag(m) {
    return '<span class="tag tag-' + m + '"><i style="--c:' + MODULE_COLORS[m] + '"></i>' + MODULE_NAMES[m] + '</span>';
  }
  function nodeName(id) {
    var n = NODE_MAP[id];
    return n ? n.name : id;
  }
  function pathName(id) { return PATH_MAP[id] ? PATH_MAP[id].name : id; }

  /* ============================== 数据派生 ============================== */
  var NODES = [];
  var NODE_MAP = {};
  var EDGES = [];
  var PATHWAYS = window.PATHWAYS.slice();
  var PATH_MAP = {};
  var ENZYMES = window.ENZYMES.slice();
  var ENZYME_MAP = {};
  var HEAT_LINKS = 0;

  function buildData() {
    NODES = window.METABOLITES.concat(window.ENZYME_NODES, window.SIGNALS);
    NODE_MAP = {};
    NODES.forEach(function (n) { NODE_MAP[n.id] = n; });

    PATHWAYS.forEach(function (p) { PATH_MAP[p.id] = p; });
    ENZYMES.forEach(function (e) { ENZYME_MAP[e.id] = e; });

    var edgeMap = {};
    function addReaction(from, to, enzyme, pathId, extra) {
      if (!NODE_MAP[from] || !NODE_MAP[to] || from === to) return;
      var key = [from, to].sort().join('|');
      if (edgeMap[key]) {
        var ex = edgeMap[key];
        if (ex.a === to && ex.b === from) ex.bidir = true;
        if (ex.enzymes.indexOf(enzyme) < 0) ex.enzymes.push(enzyme);
        if (ex.paths.indexOf(pathId) < 0) ex.paths.push(pathId);
        if (extra && ex.notes.indexOf(extra) < 0) ex.notes.push(extra);
        return;
      }
      var e = {
        key: key, a: from, b: to, type: 'reaction',
        enzyme: enzyme, enzymes: [enzyme], pathway: pathId, paths: [pathId],
        notes: extra ? [extra] : [], bidir: false
      };
      edgeMap[key] = e;
      EDGES.push(e);
    }

    PATHWAYS.forEach(function (p) {
      p.steps.forEach(function (s) {
        if (s.from && s.to) addReaction(s.from, s.to, s.enzyme, p.id, s.note);
      });
      (p.extraEdges || []).forEach(function (s) {
        if (s.from && s.to) addReaction(s.from, s.to, s.enzyme, p.id, s.note);
      });
    });

    window.ENZYME_LINKS.forEach(function (l) {
      if (NODE_MAP[l.from] && NODE_MAP[l.to]) {
        EDGES.push({ key: 'enz:' + l.from + '|' + l.to, a: l.from, b: l.to, type: 'enzyme', enzymes: [], paths: [] });
      }
    });
    window.REG_EDGES.forEach(function (r) {
      if (NODE_MAP[r.from] && NODE_MAP[r.to]) {
        EDGES.push({
          key: 'reg:' + r.from + '|' + r.to, a: r.from, b: r.to, type: r.type,
          label: r.label, enzymes: [], paths: []
        });
      }
    });

    // 节点所属通路：显式节点表 + 反应端点 + 手工补充
    NODES.forEach(function (n) {
      var set = {};
      if (n.pathways && n.pathways.length) n.pathways.forEach(function (p) { set[p] = true; });
      PATHWAYS.forEach(function (p) {
        if (p.nodes.indexOf(n.id) >= 0) set[p.id] = true;
        p.steps.forEach(function (s) {
          if (s.from === n.id || s.to === n.id) set[p.id] = true;
        });
      });
      (EXTRA_PATHS[n.id] || []).forEach(function (p) { if (PATH_MAP[p]) set[p] = true; });
      n.pathways = Object.keys(set).filter(function (id) { return !!PATH_MAP[id]; });
    });

    // 跨通路连接：被两条以上通路共用，或跨越不同代谢模块的反应边
    HEAT_LINKS = EDGES.filter(function (e) {
      if (e.type !== 'reaction') return false;
      var a = NODE_MAP[e.a], b = NODE_MAP[e.b];
      if (!a || !b) return false;
      return (e.paths && e.paths.length > 1) || a.module !== b.module;
    }).length;
  }

  function moduleNodeCount(m) {
    return NODES.filter(function (n) { return n.module === m; }).length;
  }

  function edgesFor(id) {
    return EDGES.filter(function (e) { return e.a === id || e.b === id; });
  }
  function neighborsOf(id) {
    var out = [];
    EDGES.forEach(function (e) {
      if (e.type !== 'reaction') return;
      if (e.a === id) out.push({ dir: 'out', other: e.b, enzyme: e.enzyme });
      else if (e.b === id) out.push({ dir: 'in', other: e.a, enzyme: e.enzyme });
    });
    var seen = {};
    return out.filter(function (r) {
      var k = r.dir + r.other;
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    });
  }

  /* ============================== 图表初始化 ============================== */
  var graph = null;
  var panel = null;
  var panelContent = null;

  function initGraph() {
    panel = $('#node-panel');
    panelContent = $('#panel-content');
    if (!window.AtlasGraph) return;
    graph = new window.AtlasGraph($('#graph-canvas'), {
      onSelect: function (n) {
        if (n) openNodePanel(n.id);
        else closeNodePanel();
      }
    });
    graph.setData(NODES, EDGES);
    if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
      graph.fit(false, 0.4);
    }
    $('#visible-count').textContent = NODES.length;
    $('#edge-count').textContent = EDGES.length;
  }

  /* ============================== 数字动画 ============================== */
  function animateNumber(el, target) {
    var start = performance.now();
    var dur = 1100;
    function step(t) {
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderStats() {
    var map = {
      nodes: NODES.length,
      pathways: PATHWAYS.length,
      enzymes: ENZYMES.length,
      links: HEAT_LINKS
    };
    $$('[data-count]').forEach(function (el) {
      animateNumber(el, map[el.getAttribute('data-count')] || 0);
    });
  }

  function renderModuleCounts() {
    $$('#module-filter .chip').forEach(function (btn) {
      var m = btn.getAttribute('data-module');
      var em = btn.querySelector('em');
      if (em) em.textContent = m === 'all' ? NODES.length : moduleNodeCount(m);
    });
  }

  /* ============================== 工具栏 ============================== */
  function initToolbar() {
    $$('#module-filter .chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.getAttribute('data-module');
        $$('#module-filter .chip').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        if (graph) {
          graph.setModule(m === 'all' ? null : m);
          graph.setPathway(null);
          graph.select(null);
          if (m === 'all') {
            graph.fit(true);
          } else {
            var ids = NODES.filter(function (n) { return n.module === m; }).map(function (n) { return n.id; });
            graph.focusNodes(ids, true);
          }
        }
        closeNodePanel();
        hidePathwayBanner();
        var count = m === 'all' ? NODES.length : moduleNodeCount(m);
        $('#visible-count').textContent = count;
      });
    });

    var labels = ['auto', 'all', 'off'];
    var labelText = { auto: '标签 · 自动', all: '标签 · 全部', off: '标签 · 关闭' };
    var labelIdx = 0;
    var labelBtn = $('#label-toggle');
    if (labelBtn) {
      labelBtn.addEventListener('click', function () {
        labelIdx = (labelIdx + 1) % labels.length;
        labelBtn.textContent = labelText[labels[labelIdx]];
        if (graph) graph.setLabelMode(labels[labelIdx]);
      });
    }

    $('#zoom-in') && $('#zoom-in').addEventListener('click', function () { graph && graph.zoomBy(1.28); });
    $('#zoom-out') && $('#zoom-out').addEventListener('click', function () { graph && graph.zoomBy(1 / 1.28); });
    $('#zoom-fit') && $('#zoom-fit').addEventListener('click', function () { graph && graph.fit(true); });
    $('#pathway-clear') && $('#pathway-clear').addEventListener('click', function () {
      if (graph) graph.setPathway(null);
      hidePathwayBanner();
    });
  }

  /* ============================== 节点知识卡 ============================== */
  function openNodePanel(id) {
    var n = NODE_MAP[id];
    if (!n || !panel) return;
    if (graph) graph.select(id);
    panelContent.innerHTML = nodePanelHTML(n);
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    $("#node-panel .panel-scroll").scrollTop = 0;
    document.body.classList.add('panel-open');
    bindPanelActions();
  }

  function closeNodePanel() {
    if (!panel) return;
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('panel-open');
  }

  function hidePathwayBanner() {
    var b = $('#pathway-banner');
    if (b) b.hidden = true;
  }

  function nodePanelHTML(n) {
    var isEnzyme = n.kind === 'enzyme';
    var isSignal = n.kind === 'signal';
    var meta = [];
    if (isEnzyme) {
      meta.push('<span><b>EC</b>' + escapeHTML(n.ec) + '</span>');
      if (n.gene) meta.push('<span><b>基因</b>' + escapeHTML(n.gene) + '</span>');
      if (n.comp) meta.push('<span><b>定位</b>' + escapeHTML(n.comp) + '</span>');
    } else {
      if (n.formula) meta.push('<span><b>分子式</b>' + escapeHTML(n.formula) + '</span>');
      if (n.mw) meta.push('<span><b>分子量</b>' + escapeHTML(n.mw) + '</span>');
    }
    meta.push('<span><b>类型</b>' + KIND_NAMES[n.kind] + '</span>');

    var html = '';
    html += '<div class="panel-head">';
    html += '<div><p class="panel-eyebrow" style="--c:' + MODULE_COLORS[n.module] + '">' + MODULE_NAMES[n.module] + ' · ' + KIND_NAMES[n.kind] + '</p>';
    html += '<h3>' + escapeHTML(n.name) + '</h3>';
    html += '<p class="panel-en">' + escapeHTML(n.en) + '</p></div>';
    html += '<button class="panel-close" type="button" data-close-panel aria-label="关闭知识卡">×</button>';
    html += '</div>';
    html += '<div class="panel-meta">' + meta.join('') + '</div>';
    html += '<p class="panel-role">' + escapeHTML(n.role || '') + '</p>';

    if (isEnzyme) {
      html += '<div class="panel-block"><h4>催化反应</h4><p class="mono-ish">' + escapeHTML(n.reaction) + '</p></div>';
      html += '<div class="panel-block"><h4>调控</h4><p>' + escapeHTML(n.reg) + '</p></div>';
      if (n.drug) html += '<div class="panel-block"><h4>药物 / 靶点</h4><p>' + escapeHTML(n.drug) + '</p></div>';
    } else {
      html += '<div class="panel-block"><h4>功能与机制</h4><p>' + escapeHTML(n.detail || '') + '</p></div>';
    }

    if (n.pathways && n.pathways.length) {
      html += '<div class="panel-block"><h4>' + (isSignal ? '影响的通路' : '所属通路') + '</h4><div class="panel-chips">';
      n.pathways.forEach(function (p) {
        html += '<button class="mini-chip" type="button" data-pathway="' + p + '">' + escapeHTML(pathName(p)) + '<i>↗</i></button>';
      });
      html += '</div></div>';
    }

    if (!isEnzyme) {
      var rel = neighborsOf(n.id);
      if (rel.length) {
        html += '<div class="panel-block"><h4>反应网络</h4><div class="rel-list">';
        rel.slice(0, 10).forEach(function (r) {
          html += '<button class="rel-item" type="button" data-node="' + r.other + '">';
          html += '<span class="rel-dir ' + r.dir + '">' + (r.dir === 'in' ? '←' : '→') + '</span>';
          html += '<span class="rel-name">' + escapeHTML(nodeName(r.other)) + '</span>';
          html += '<span class="rel-enzyme">' + escapeHTML(r.enzyme) + '</span>';
          html += '</button>';
        });
        html += '</div></div>';
      }
    }

    var regs = EDGES.filter(function (e) {
      return (e.type === 'activate' || e.type === 'inhibit') && (e.a === n.id || e.b === n.id);
    });
    if (regs.length) {
      html += '<div class="panel-block"><h4>变构与激素调控</h4><ul class="reg-list">';
      regs.slice(0, 8).forEach(function (e) {
        var out = e.a === n.id;
        var other = out ? e.b : e.a;
        html += '<li><b class="' + e.type + '">' + (e.type === 'activate' ? '激活' : '抑制') + '</b>';
        html += escapeHTML(out ? '→ ' + nodeName(other) : nodeName(other) + ' → 本节点');
        html += '<small>' + escapeHTML(e.label || '') + '</small></li>';
      });
      html += '</ul></div>';
    }

    if (n.clinical) {
      html += '<div class="panel-callout"><b>临床关联</b><p>' + escapeHTML(n.clinical) + '</p></div>';
    }

    html += '<div class="panel-actions"><button class="btn-mini" type="button" data-focus-node="' + n.id + '">在图谱中定位 ↺</button>';
    if (isEnzyme) html += '<span class="panel-hint">酶节点的标签使用 EC 编号</span>';
    html += '</div>';
    return html;
  }

  function bindPanelActions() {
    panelContent.onclick = function (ev) {
      var t = ev.target.closest('[data-close-panel]');
      if (t) { closeNodePanel(); if (graph) graph.select(null); return; }
      t = ev.target.closest('[data-node]');
      if (t) { locateNode(t.getAttribute('data-node'), false); return; }
      t = ev.target.closest('[data-pathway]');
      if (t) { openPathway(t.getAttribute('data-pathway')); return; }
      t = ev.target.closest('[data-focus-node]');
      if (t) {
        var id = t.getAttribute('data-focus-node');
        if (graph) graph.focusNodes([id], true);
        return;
      }
    };
  }

  function locateNode(id, scroll) {
    var n = NODE_MAP[id];
    if (!n) return;
    if (graph) {
      graph.setModule(null);
      graph.setPathway(null);
      $$('#module-filter .chip').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-module') === 'all'); });
      $('#visible-count').textContent = NODES.length;
      graph.select(id);
      graph.focusNodes([id], true);
    }
    hidePathwayBanner();
    openNodePanel(id);
    if (scroll) scrollToSection('explorer');
  }

  /* ============================== 通路卡片 ============================== */
  function previewChain(p) {
    var seq = [];
    p.steps.forEach(function (s) {
      if (!s.from || !s.to) return;
      if (!seq.length) seq.push(s.from);
      if (seq[seq.length - 1] !== s.to) seq.push(s.to);
    });
    if (seq.length < 2) seq = p.nodes.slice(0, 5);
    return { shown: seq.slice(0, 5), total: seq.length };
  }

  function renderPathways(filter) {
    var grid = $('#pathway-grid');
    if (!grid) return;
    var list = PATHWAYS.filter(function (p) { return !filter || filter === 'all' || p.module === filter; });
    grid.innerHTML = list.map(function (p) {
      var chainData = previewChain(p);
      var chain = chainData.shown.map(function (id) {
        return '<span>' + escapeHTML(nodeName(id)) + '</span>';
      }).join('<i class="chain-arrow">→</i>');
      if (chainData.total > chainData.shown.length) chain += '<i class="chain-more">+' + (chainData.total - chainData.shown.length) + '</i>';
      return '<article class="pathway-card revealable" data-pathway-card="' + p.id + '" style="--accent:' + MODULE_COLORS[p.module] + '">' +
        '<div class="pw-card-top">' +
        '<span class="pw-no">' + p.no + '</span>' +
        moduleTag(p.module) +
        '<span class="pw-comp">' + escapeHTML(p.compartment) + '</span>' +
        '</div>' +
        '<h3>' + escapeHTML(p.name) + '</h3>' +
        '<p class="pw-en">' + escapeHTML(p.en) + '</p>' +
        '<p class="pw-summary">' + escapeHTML(p.summary) + '</p>' +
        '<div class="pw-chain">' + chain + '</div>' +
        '<div class="pw-foot"><span>' + (STEP_LABELS[p.id] || p.steps.length + ' 个反应步骤') + '</span><span class="pw-open">查看反应链 <i>↗</i></span></div>' +
        '</article>';
    }).join('');
    grid.querySelectorAll('[data-pathway-card]').forEach(function (card) {
      card.addEventListener('click', function () { openPathway(card.getAttribute('data-pathway-card')); });
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPathway(card.getAttribute('data-pathway-card')); }
      });
    });
    observeReveal(grid);
  }

  function initPathwayFilter() {
    $$('#pathway-filter .chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('#pathway-filter .chip').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        renderPathways(btn.getAttribute('data-module'));
      });
    });
  }

  /* ============================== 通路弹窗 ============================== */
  var modal = null, modalContent = null, lastFocus = null;

  function openModal(html, narrow) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modalContent.innerHTML = html;
    modal.querySelector('.modal-dialog').classList.toggle('is-narrow', !!narrow);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    var close = modal.querySelector('.modal-close');
    if (close) close.focus();
    bindModalActions();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function bindModalActions() {
    modalContent.onclick = function (ev) {
      var t = ev.target.closest('[data-focus-pathway]');
      if (t) {
        var pid = t.getAttribute('data-focus-pathway');
        closeModal();
        focusPathway(pid);
        return;
      }
      t = ev.target.closest('[data-node]');
      if (t) { closeModal(); locateNode(t.getAttribute('data-node'), true); return; }
      t = ev.target.closest('[data-enzyme]');
      if (t) { closeModal(); openEnzyme(t.getAttribute('data-enzyme')); return; }
      t = ev.target.closest('[data-pathway]');
      if (t) { openPathway(t.getAttribute('data-pathway')); return; }
      if (ev.target.closest('[data-close-modal]')) closeModal();
    };
  }

  function openPathway(id) {
    var p = PATH_MAP[id];
    if (!p) return;
    var stepRows = p.steps.map(function (s, i) {
      var rx;
      if (s.from && s.to) {
        rx = '<span class="rx-node">' + escapeHTML(nodeName(s.from)) + '</span><i class="rx-arrow">→</i><span class="rx-node">' + escapeHTML(nodeName(s.to)) + '</span>';
      } else {
        rx = '<span class="rx-text">' + escapeHTML(s.text || '') + '</span>';
      }
      if (s.note) rx += '<small class="rx-note">' + escapeHTML(s.note) + '</small>';
      return '<tr class="' + (s.from ? '' : 'is-text-step') + '">' +
        '<td class="step-no" data-label="#">' + pad(i + 1) + '</td>' +
        '<td class="step-rx" data-label="反应">' + rx + '</td>' +
        '<td class="step-enzyme" data-label="酶">' + escapeHTML(s.enzyme) + '<small>' + escapeHTML(s.ec || '') + '</small></td>' +
        '<td class="step-cof" data-label="辅因子">' + escapeHTML(s.cof || '—') + '</td>' +
        '<td class="step-dg" data-label="ΔG°′">' + escapeHTML(s.dG || '—') + '</td>' +
        '</tr>';
    }).join('');

    var nodeChips = p.nodes.map(function (nid) {
      return '<button class="mini-chip" type="button" data-node="' + nid + '">' + escapeHTML(nodeName(nid)) + '</button>';
    }).join('');

    var html = '<div class="pw-modal">' +
      '<div class="pw-modal-head" style="--accent:' + MODULE_COLORS[p.module] + '">' +
      '<p class="eyebrow">PATHWAY ' + p.no + ' · ' + MODULE_NAMES[p.module] + '</p>' +
      '<h2 id="modal-title">' + escapeHTML(p.name) + '</h2>' +
      '<p class="pw-modal-en">' + escapeHTML(p.en) + '</p>' +
      '<div class="pw-modal-meta"><span>' + escapeHTML(p.compartment) + '</span><span>' + (STEP_LABELS[p.id] || p.steps.length + ' 个反应步骤') + '</span><span>' + p.nodes.length + ' 个节点</span></div>' +
      '<p class="pw-modal-summary">' + escapeHTML(p.summary) + '</p>' +
      '</div>' +
      '<div class="pw-modal-body">' +
      '<div class="pw-modal-main">' +
      '<h4 class="block-title">反应链 <em>REACTION CHAIN</em></h4>' +
      '<div class="step-table-wrap"><table class="step-table"><thead><tr><th>#</th><th>反应</th><th>酶</th><th>辅因子 / 能量</th><th>ΔG°′</th></tr></thead><tbody>' + stepRows + '</tbody></table></div>' +
      '<p class="step-note">ΔG°′ 单位为 kJ·mol⁻¹，取文献近似值；体内实际 ΔG 受底物/产物浓度与区室 pH 影响。</p>' +
      '<div class="net-box"><span>净反应 NET</span><code>' + escapeHTML(p.net) + '</code></div>' +
      '</div>' +
      '<aside class="pw-modal-side">' +
      '<div class="side-block"><h4>能量结算</h4><p>' + escapeHTML(p.energy) + '</p></div>' +
      '<div class="side-block"><h4>调控</h4>' +
      '<p class="reg-label act">激活</p><ul class="side-list">' + p.regulation.act.map(function (x) { return '<li>' + escapeHTML(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="reg-label inh">抑制</p><ul class="side-list">' + p.regulation.inh.map(function (x) { return '<li>' + escapeHTML(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="reg-label hor">激素</p><p class="side-text">' + escapeHTML(p.regulation.hormone) + '</p></div>' +
      '<div class="side-block"><h4>临床关联</h4><p>' + escapeHTML(p.disease) + '</p></div>' +
      '<div class="side-block"><h4>涉及节点</h4><div class="panel-chips">' + nodeChips + '</div></div>' +
      '<button class="btn-mini wide" type="button" data-focus-pathway="' + p.id + '">在图谱中聚焦整条通路 ↺</button>' +
      '</aside>' +
      '</div></div>';
    openModal(html);
  }

  function focusPathway(id) {    var p = PATH_MAP[id];
    if (!p || !graph) return;
    graph.setModule(null);
    $$('#module-filter .chip').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-module') === 'all'); });
    $('#visible-count').textContent = NODES.length;
    graph.setPathway(id, p.nodes);
    graph.select(null);
    closeNodePanel();
    graph.focusNodes(p.nodes, true);
    var banner = $('#pathway-banner');
    if (banner) {
      $('#pathway-banner-name').textContent = p.no + ' · ' + p.name;
      banner.hidden = false;
    }
    scrollToSection('explorer');
  }

  /* ============================== 生理情境 ============================== */
  function renderContexts() {
    var grid = $('#context-grid');
    if (!grid) return;
    grid.innerHTML = window.CONTEXTS.map(function (c) {
      var chips = c.pathways.slice(0, 5).map(function (pid) {
        return '<button class="mini-chip" type="button" data-pathway="' + pid + '">' + escapeHTML(pathName(pid)) + '</button>';
      }).join('');
      if (c.pathways.length > 5) chips += '<span class="mini-more">另 ' + (c.pathways.length - 5) + ' 条</span>';
      return '<article class="context-card revealable" id="context-' + c.id + '">' +
        '<div class="ctx-head"><span class="ctx-glyph">' + c.glyph + '</span>' +
        '<div><h3>' + escapeHTML(c.name) + '</h3><p>' + escapeHTML(c.en) + '</p></div>' +
        '<span class="ctx-hormone">' + escapeHTML(c.hormones) + '</span></div>' +
        '<p class="ctx-tagline">' + escapeHTML(c.tagline) + '</p>' +
        '<div class="ctx-metrics">' +
        metric('糖', c.metrics.carb, '#B8791F') + metric('脂', c.metrics.lipid, '#B54B5E') + metric('氮', c.metrics.nitrogen, '#2F5FA8') +
        '</div>' +
        '<div class="panel-chips ctx-chips">' + chips + '</div>' +
        '<p class="ctx-note">' + escapeHTML(c.note) + '</p>' +
        '</article>';
    }).join('');

    grid.querySelectorAll('[data-pathway]').forEach(function (b) {
      b.addEventListener('click', function () { openPathway(b.getAttribute('data-pathway')); });
    });
    observeReveal(grid);

    $$('.organ-node').forEach(function (g) {
      g.addEventListener('click', function () {
        var id = g.getAttribute('data-organ');
        var card = document.getElementById('context-' + id);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.classList.add('flash');
          setTimeout(function () { card.classList.remove('flash'); }, 1600);
        }
      });
    });
  }
  function metric(label, value, color) {
    return '<div class="metric"><span>' + label + '</span><div class="metric-bar"><i style="width:' + value + '%;--c:' + color + '"></i></div><b>' + value + '</b></div>';
  }

  /* ============================== 枢纽 ============================== */
  function renderHubs() {
    var grid = $('#hub-grid');
    if (!grid) return;
    grid.innerHTML = window.HUBS.map(function (h, i) {
      var n = NODE_MAP[h.id];
      var flows = h.flows.map(function (f) { return '<li>' + escapeHTML(f) + '</li>'; }).join('');
      var paths = h.paths.map(function (pid) {
        return '<button class="mini-chip" type="button" data-pathway="' + pid + '">' + escapeHTML(pathName(pid)) + '</button>';
      }).join('');
      return '<article class="hub-card revealable" style="--accent:' + (n ? MODULE_COLORS[n.module] : '#B8791F') + '">' +
        '<div class="hub-top"><span class="hub-index">' + pad(i + 1) + '</span>' +
        '<div class="hub-name"><b>' + escapeHTML(h.label) + '</b><em>' + escapeHTML(n ? n.name : h.title) + '</em></div>' +
        '<button class="hub-locate" type="button" data-locate="' + h.id + '" aria-label="在图谱中定位">↗</button></div>' +
        '<h3>' + escapeHTML(h.title) + '</h3>' +
        '<p class="hub-why">' + escapeHTML(h.why) + '</p>' +
        '<ul class="hub-flows">' + flows + '</ul>' +
        '<div class="panel-chips hub-paths">' + paths + '</div>' +
        '</article>';
    }).join('');

    grid.querySelectorAll('[data-locate]').forEach(function (b) {
      b.addEventListener('click', function () { locateNode(b.getAttribute('data-locate'), true); });
    });
    grid.querySelectorAll('[data-pathway]').forEach(function (b) {
      b.addEventListener('click', function () { openPathway(b.getAttribute('data-pathway')); });
    });
    observeReveal(grid);
  }

  function renderCoupling() {
    var wrap = $('#coupling-list');
    if (!wrap) return;
    var pairs = [];
    for (var i = 0; i < PATHWAYS.length; i++) {
      for (var j = i + 1; j < PATHWAYS.length; j++) {
        var a = PATHWAYS[i], b = PATHWAYS[j];
        var shared = a.nodes.filter(function (id) { return b.nodes.indexOf(id) >= 0; });
        if (shared.length >= 2) pairs.push({ a: a, b: b, shared: shared });
      }
    }
    pairs.sort(function (x, y) { return y.shared.length - x.shared.length; });
    var top = pairs.slice(0, 10);
    wrap.innerHTML = top.map(function (p, idx) {
      var shared = p.shared.slice(0, 7).map(function (id) {
        return '<button class="mini-chip tiny" type="button" data-node="' + id + '">' + escapeHTML(nodeName(id)) + '</button>';
      }).join('');
      if (p.shared.length > 7) shared += '<span class="mini-more">+' + (p.shared.length - 7) + '</span>';
      return '<div class="coupling-row revealable">' +
        '<span class="cp-rank">' + pad(idx + 1) + '</span>' +
        '<div class="cp-pair"><b>' + escapeHTML(p.a.name) + '</b><i>↔</i><b>' + escapeHTML(p.b.name) + '</b></div>' +
        '<div class="cp-shared">' + shared + '</div>' +
        '<span class="cp-count">' + p.shared.length + '<em>共享</em></span>' +
        '</div>';
    }).join('');
    wrap.querySelectorAll('[data-node]').forEach(function (b) {
      b.addEventListener('click', function () { locateNode(b.getAttribute('data-node'), true); });
    });
    observeReveal(wrap);
  }

  /* ============================== 索引 ============================== */
  var indexState = { tab: 'metabolites', query: '' };

  function renderIndex() {
    var head = $('#index-head');
    var body = $('#index-body');
    var empty = $('#table-empty');
    if (!head || !body) return;
    var q = indexState.query.trim().toLowerCase();
    var rows = [];
    var headers = [];
    var count = 0;

    if (indexState.tab === 'metabolites') {
      headers = ['分子', '英文名', '分子式 / 类型', '分子量', '模块', '所属通路'];
      var list = NODES.filter(function (n) {
        if (n.kind === 'enzyme') return false;
        if (!q) return true;
        return (n.name + ' ' + n.en + ' ' + (n.abbr || '') + ' ' + (n.formula || '') + ' ' + MODULE_NAMES[n.module]).toLowerCase().indexOf(q) >= 0;
      });
      count = list.length;
      rows = list.map(function (n) {
        var paths = n.pathways.slice(0, 3).map(pathName).join(' · ');
        if (n.pathways.length > 3) paths += ' +' + (n.pathways.length - 3);
        return '<tr data-row-type="node" data-row-id="' + n.id + '" tabindex="0">' +
          '<td class="cell-name"><b>' + escapeHTML(n.name) + '</b><small>' + escapeHTML(n.abbr || '') + '</small></td>' +
          '<td class="cell-en">' + escapeHTML(n.en) + '</td>' +
          '<td class="cell-formula">' + escapeHTML(n.formula || '—') + '</td>' +
          '<td class="cell-num">' + escapeHTML(n.mw || '—') + '</td>' +
          '<td>' + moduleTag(n.module) + '</td>' +
          '<td class="cell-paths">' + escapeHTML(paths || '—') + '</td>' +
          '</tr>';
      });
    } else if (indexState.tab === 'enzymes') {
      headers = ['酶', 'EC', '基因', '定位', '相关疾病'];
      var elist = ENZYMES.filter(function (e) {
        if (!q) return true;
        return (e.name + ' ' + e.en + ' ' + e.ec + ' ' + e.gene + ' ' + e.comp + ' ' + e.disease).toLowerCase().indexOf(q) >= 0;
      });
      count = elist.length;
      rows = elist.map(function (e) {
        return '<tr data-row-type="enzyme" data-row-id="' + e.id + '" tabindex="0">' +
          '<td class="cell-name"><b>' + escapeHTML(e.name) + '</b><small>' + escapeHTML(e.en) + '</small></td>' +
          '<td class="cell-ec">' + escapeHTML(e.ec) + '</td>' +
          '<td class="cell-gene">' + escapeHTML(e.gene) + '</td>' +
          '<td class="cell-comp">' + escapeHTML(e.comp) + '</td>' +
          '<td class="cell-disease">' + escapeHTML(e.disease) + '</td>' +
          '</tr>';
      });
    } else {
      headers = ['编号', '通路', '区室', '步骤', '模块'];
      var plist = PATHWAYS.filter(function (p) {
        if (!q) return true;
        return (p.name + ' ' + p.en + ' ' + p.no + ' ' + p.compartment + ' ' + p.summary).toLowerCase().indexOf(q) >= 0;
      });
      count = plist.length;
      rows = plist.map(function (p) {
        return '<tr data-row-type="pathway" data-row-id="' + p.id + '" tabindex="0">' +
          '<td class="cell-no">' + p.no + '</td>' +
          '<td class="cell-name"><b>' + escapeHTML(p.name) + '</b><small>' + escapeHTML(p.en) + '</small></td>' +
          '<td class="cell-comp">' + escapeHTML(p.compartment) + '</td>' +
          '<td class="cell-num">' + p.steps.length + '</td>' +
          '<td>' + moduleTag(p.module) + '</td>' +
          '</tr>';
      });
    }

    head.innerHTML = '<tr>' + headers.map(function (h, i) { return '<th' + (i === 0 ? ' class="first"' : '') + '>' + h + '</th>'; }).join('') + '</tr>';
    body.innerHTML = rows.join('');
    empty.hidden = rows.length !== 0;
    $('#index-count').textContent = count;

    body.querySelectorAll('tr[data-row-id]').forEach(function (tr) {
      var open = function () {
        var type = tr.getAttribute('data-row-type');
        var id = tr.getAttribute('data-row-id');
        if (type === 'node') locateNode(id, true);
        else if (type === 'enzyme') openEnzyme(id);
        else openPathway(id);
      };
      tr.addEventListener('click', open);
      tr.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }

  function initIndex() {
    $$('.index-tabs .tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.index-tabs .tab').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        indexState.tab = btn.getAttribute('data-tab');
        renderIndex();
      });
    });
    var input = $('#index-search');
    if (input) {
      input.addEventListener('input', function () {
        indexState.query = input.value;
        renderIndex();
      });
    }
    $$('.index-tabs .tab').forEach(function (b, i) {
      var counts = [
        NODES.filter(function (n) { return n.kind !== 'enzyme'; }).length,
        ENZYMES.length,
        PATHWAYS.length
      ];
      var em = b.querySelector('em');
      if (em) em.textContent = counts[i];
    });
    renderIndex();
  }

  /* ============================== 酶详情 ============================== */
  function openEnzyme(id) {
    var e = ENZYME_MAP[id];
    if (!e) return;
    if (NODE_MAP[id] && NODE_MAP[id].kind === 'enzyme') { locateNode(id, true); return; }
    var paths = e.pathways.map(function (pid) {
      return '<button class="mini-chip" type="button" data-pathway="' + pid + '">' + escapeHTML(pathName(pid)) + '</button>';
    }).join('');
    var html = '<div class="enzyme-modal">' +
      '<div class="pw-modal-head" style="--accent:' + MODULE_COLORS[(PATH_MAP[e.pathways[0]] || {}).module || 'carb'] + '">' +
      '<p class="eyebrow">ENZYME · ' + escapeHTML(e.ec) + '</p>' +
      '<h2 id="modal-title">' + escapeHTML(e.name) + '</h2>' +
      '<p class="pw-modal-en">' + escapeHTML(e.en) + '</p>' +
      '<div class="pw-modal-meta"><span>' + escapeHTML(e.gene) + '</span><span>' + escapeHTML(e.comp) + '</span></div>' +
      '</div>' +
      '<div class="enzyme-body">' +
      '<div class="enzyme-grid">' +
      '<div class="side-block"><h4>催化反应</h4><p class="mono-ish">' + escapeHTML(e.reaction) + '</p></div>' +
      '<div class="side-block"><h4>调控</h4><p>' + escapeHTML(e.reg) + '</p></div>' +
      '<div class="side-block"><h4>临床关联</h4><p>' + escapeHTML(e.disease) + '</p></div>' +
      '<div class="side-block"><h4>药物 / 靶点</h4><p>' + escapeHTML(e.drug || '—') + '</p></div>' +
      '</div>' +
      '<div class="side-block"><h4>所属通路</h4><div class="panel-chips">' + paths + '</div></div>' +
      (NODE_MAP[id] ? '<button class="btn-mini" type="button" data-node="' + id + '">在图谱中定位 ↺</button>' : '') +
      '</div></div>';
    openModal(html, true);
  }

  /* ============================== 搜索 ============================== */
  var searchIndex = [];
  var searchOverlay = null, searchInput = null, searchResults = null;
  var searchActive = -1, searchList = [];

  function buildSearch() {
    searchIndex = [];
    NODES.forEach(function (n) {
      searchIndex.push({
        type: 'node', id: n.id, title: n.name, sub: n.en,
        meta: MODULE_NAMES[n.module] + ' · ' + KIND_NAMES[n.kind],
        hay: (n.name + ' ' + n.en + ' ' + (n.abbr || '') + ' ' + (n.formula || '') + ' ' + MODULE_NAMES[n.module]).toLowerCase(),
        score0: 0
      });
    });
    PATHWAYS.forEach(function (p) {
      searchIndex.push({
        type: 'pathway', id: p.id, title: p.name, sub: p.en,
        meta: '通路 ' + p.no + ' · ' + p.compartment,
        hay: (p.name + ' ' + p.en + ' ' + p.no + ' ' + p.summary).toLowerCase(),
        score0: 1
      });
    });
    ENZYMES.forEach(function (e) {
      if (NODE_MAP[e.id]) return; // 图谱酶节点已在节点结果中
      searchIndex.push({
        type: 'enzyme', id: e.id, title: e.name, sub: e.en,
        meta: 'EC ' + e.ec + ' · ' + e.gene,
        hay: (e.name + ' ' + e.en + ' ' + e.ec + ' ' + e.gene).toLowerCase(),
        score0: 2
      });
    });
  }

  function initSearch() {
    searchOverlay = $('#search-overlay');
    searchInput = $('#search-input');
    searchResults = $('#search-results');
    buildSearch();

    $('#search-trigger').addEventListener('click', openSearch);
    $$('[data-close-search]').forEach(function (b) { b.addEventListener('click', closeSearch); });
    if (searchInput) {
      searchInput.addEventListener('input', function () { doSearch(searchInput.value); });
      searchInput.addEventListener('keydown', onSearchKey);
    }
    document.addEventListener('keydown', function (e) {
      var meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
      if (e.key === '/' && !isTyping(e.target)) { e.preventDefault(); openSearch(); return; }
      if (e.key === 'Escape') {
        if (searchOverlay && searchOverlay.classList.contains('is-open')) closeSearch();
        else if (modal && modal.classList.contains('is-open')) closeModal();
        else {
          closeNodePanel();
          if (graph) graph.select(null);
        }
      }
    });
  }

  function isTyping(el) {
    if (!el) return false;
    var tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || el.isContentEditable;
  }

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.add('is-open');
    searchOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    searchInput.value = '';
    doSearch('');
    setTimeout(function () { searchInput.focus(); }, 30);
  }

  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.remove('is-open');
    searchOverlay.setAttribute('aria-hidden', 'true');
    if (!(modal && modal.classList.contains('is-open'))) document.body.classList.remove('modal-open');
  }

  function doSearch(q) {
    var query = q.trim().toLowerCase();
    var list;
    if (!query) {
      list = window.HUBS.map(function (h) {
        var n = NODE_MAP[h.id];
        return { type: 'node', id: h.id, title: h.label + ' · ' + n.name, sub: h.title, meta: '枢纽 · ' + MODULE_NAMES[n.module], score: 0 };
      });
      list = list.concat(PATHWAYS.slice(0, 6).map(function (p) {
        return { type: 'pathway', id: p.id, title: p.name, sub: p.en, meta: '通路 ' + p.no, score: 1 };
      }));
    } else {
      list = searchIndex.map(function (item) {
        var pos = item.hay.indexOf(query);
        if (pos < 0) return null;
        var score = (item.title.toLowerCase().indexOf(query) === 0) ? 0
          : (item.title.toLowerCase().indexOf(query) > 0) ? 2
          : (item.sub.toLowerCase().indexOf(query) === 0) ? 3 : 4;
        return Object.assign({}, item, { score: score });
      }).filter(Boolean);
      list.sort(function (a, b) { return a.score - b.score || a.score0 - b.score0; });
    }
    list = list.slice(0, 14);
    searchList = list;
    searchActive = list.length ? 0 : -1;
    $('#search-total').textContent = query ? list.length + ' 个结果' : '常用枢纽与通路';
    if (!list.length) {
      searchResults.innerHTML = '<p class="search-empty">没有找到“' + escapeHTML(q) + '”。试试“糖酵解”“尿素”“乙酰 CoA”或 EC 编号。</p>';
      return;
    }
    searchResults.innerHTML = list.map(function (item, i) {
      var node = item.type === 'node' ? NODE_MAP[item.id] : null;
      var badge = item.type === 'node' ? (node && node.kind === 'enzyme' ? '酶' : '节点') : item.type === 'pathway' ? '通路' : '酶';
      return '<button class="search-item' + (i === 0 ? ' is-active' : '') + '" type="button" data-idx="' + i + '">' +
        '<span class="si-badge ' + item.type + '">' + badge + '</span>' +
        '<span class="si-main"><b>' + escapeHTML(item.title) + '</b><small>' + escapeHTML(item.sub) + '</small></span>' +
        '<span class="si-meta">' + escapeHTML(item.meta) + '</span>' +
        '</button>';
    }).join('');
    $$('.search-item', searchResults).forEach(function (b) {
      b.addEventListener('mouseenter', function () {
        searchActive = parseInt(b.getAttribute('data-idx'), 10);
        highlightSearch();
      });
      b.addEventListener('click', function () {
        openSearchResult(list[parseInt(b.getAttribute('data-idx'), 10)]);
      });
    });
  }

  function highlightSearch() {
    $$('.search-item', searchResults).forEach(function (b, i) {
      b.classList.toggle('is-active', i === searchActive);
      if (i === searchActive) b.scrollIntoView({ block: 'nearest' });
    });
  }

  function onSearchKey(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!searchList.length) return;
      searchActive = (searchActive + 1) % searchList.length;
      highlightSearch();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!searchList.length) return;
      searchActive = (searchActive - 1 + searchList.length) % searchList.length;
      highlightSearch();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (searchList[searchActive]) openSearchResult(searchList[searchActive]);
    }
  }

  function openSearchResult(item) {
    if (!item) return;
    closeSearch();
    if (item.type === 'node') locateNode(item.id, true);
    else if (item.type === 'pathway') openPathway(item.id);
    else openEnzyme(item.id);
  }

  /* ============================== 导航 / 滚动 ============================== */
  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - 74;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function initScrollSpy() {
    var header = $('#site-header');
    var ids = ['atlas', 'pathways', 'contexts', 'hubs', 'index'];
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var update = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      var y = window.scrollY + 150;
      var current = 'atlas';
      sections.forEach(function (s) {
        if (s.getBoundingClientRect().top + window.pageYOffset <= y) current = s.id;
      });
      $$('#site-nav a').forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('data-nav') === current);
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function initMenu() {
    var btn = $('#menu-toggle');
    var nav = $('#site-nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#site-nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('nav-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initModalShell() {
    modal = $('#modal');
    modalContent = $('#modal-content');
    if (!modal) return;
    $$('[data-close-modal]', modal).forEach(function (b) {
      b.addEventListener('click', closeModal);
    });
  }

  function renderRefs() {
    var box = $('#footer-refs');
    if (!box) return;
    box.innerHTML += window.REFERENCES.map(function (r) {
      var inner = '<span>' + escapeHTML(r.label) + '</span><small>' + escapeHTML(r.note) + '</small>';
      return r.url ? '<a href="' + r.url + '" target="_blank" rel="noopener">' + inner + '</a>' : '<div class="ref-item">' + inner + '</div>';
    }).join('');
  }

  /* ============================== 入场动画 ============================== */
  var revealObserver = null;
  function observeReveal(scope) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    $$('.revealable', scope || document).forEach(function (el) {
      el.classList.add('revealable');
      revealObserver.observe(el);
    });
  }

  function initSectionReveal() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('.section-head').forEach(function (el) { el.classList.add('revealable'); });
    $$('.organ-map, .index-shell, .coupling-head').forEach(function (el) { el.classList.add('revealable'); });
    observeReveal(document);
  }

  /* ============================== 启动 ============================== */
  function boot() {
    buildData();
    initGraph();
    initToolbar();
    initPathwayFilter();
    initModalShell();
    initIndex();
    initSearch();
    initScrollSpy();
    initMenu();

    renderStats();
    renderModuleCounts();
    renderPathways('all');
    renderContexts();
    renderHubs();
    renderCoupling();
    renderRefs();
    initSectionReveal();

    var kbd = $('#search-trigger kbd');
    if (kbd && navigator.platform && !/Mac|iPhone|iPad/i.test(navigator.platform)) {
      kbd.textContent = 'Ctrl K';
    }

    if (graph) {
      setTimeout(function () {
        var mobile = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
        graph.fit(false, mobile ? 0.36 : 0);
      }, 120);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
