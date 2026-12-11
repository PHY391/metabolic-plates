/* 代谢图志 · Metabolic Plates — Canvas 力导向 / 可缩放知识图谱引擎
 * 无第三方依赖。世界坐标布局 + 屏幕空间标签避让。
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function hexToRgb(hex) {
    var v = hex.replace('#', '');
    if (v.length === 3) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    return {
      r: parseInt(v.slice(0, 2), 16),
      g: parseInt(v.slice(2, 4), 16),
      b: parseInt(v.slice(4, 6), 16)
    };
  }

  function rgba(hex, a) {
    var c = hexToRgb(hex);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }

  function AtlasGraph(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = options || {};
    this.nodes = [];
    this.nodeMap = {};
    this.edges = [];
    this.adj = {};
    this.state = {
      module: null,
      pathway: null,
      pathwaySet: null,
      selected: null,
      hover: null,
      labelMode: 'auto'
    };
    this.view = { x: 0, y: 0, k: 0.6 };
    this.targetView = null;
    this.tween = null;
    this.pointers = {};
    this.dragNode = null;
    this.panning = false;
    this.pinching = false;
    this.pinchStart = null;
    this.moved = 0;
    this.lastPointer = { x: 0, y: 0 };
    this.time = 0;
    this.stars = [];
    this.visible = true;
    this.dpr = 1;
    this.w = 0;
    this.h = 0;
    this._frame = null;
    this._bind();
    this._observe();
  }

  AtlasGraph.prototype._observe = function () {
    var self = this;
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(function () { self.resize(); });
      this._ro.observe(this.canvas.parentElement || this.canvas);
    } else {
      window.addEventListener('resize', function () { self.resize(); });
    }
    if (typeof IntersectionObserver !== 'undefined') {
      this._io = new IntersectionObserver(function (entries) {
        self.visible = entries[0].isIntersecting;
        if (self.visible) self.start();
      }, { threshold: 0.02 });
      this._io.observe(this.canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) self.start();
    });
  };

  AtlasGraph.prototype._bind = function () {
    var self = this;
    var c = this.canvas;

    c.addEventListener('pointerdown', function (e) {
      c.setPointerCapture(e.pointerId);
      self.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var pts = Object.keys(self.pointers);
      if (pts.length === 2) {
        var a = self.pointers[pts[0]];
        var b = self.pointers[pts[1]];
        self.dragNode = null;
        self.panning = false;
        self.pinching = true;
        self.pinchStart = {
          dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
          midX: (a.x + b.x) / 2,
          midY: (a.y + b.y) / 2,
          k: self.view.k,
          vx: self.view.x,
          vy: self.view.y
        };
        c.style.cursor = 'grabbing';
        return;
      }
      var n = self.hitTest(e);
      self.moved = 0;
      self.lastPointer = { x: e.clientX, y: e.clientY };
      if (n) {
        self.dragNode = n;
        n._dragStart = { x: n.x, y: n.y };
        c.style.cursor = 'grabbing';
      } else {
        self.panning = true;
        c.style.cursor = 'grabbing';
      }
      self.start();
    });

    c.addEventListener('pointermove', function (e) {
      var prev = self.pointers[e.pointerId];
      if (prev) {
        self.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      }
      if (self.pinching && self.pinchStart) {
        var keys = Object.keys(self.pointers);
        if (keys.length >= 2) {
          var a = self.pointers[keys[0]];
          var b = self.pointers[keys[1]];
          var dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          var midX = (a.x + b.x) / 2;
          var midY = (a.y + b.y) / 2;
          var rect = c.getBoundingClientRect();
          var start = self.pinchStart;
          var wx = (start.midX - rect.left - start.vx) / start.k;
          var wy = (start.midY - rect.top - start.vy) / start.k;
          var nk = clamp(start.k * (dist / start.dist), 0.16, 3.2);
          self.view.k = nk;
          self.view.x = (midX - rect.left) - wx * nk;
          self.view.y = (midY - rect.top) - wy * nk;
          self.tween = null;
          self.start();
        }
        return;
      }
      var dx = e.clientX - self.lastPointer.x;
      var dy = e.clientY - self.lastPointer.y;
      if (self.dragNode) {
        var w = self.screenToWorld(e.clientX, e.clientY);
        self.dragNode.x = w.x;
        self.dragNode.y = w.y;
        self.moved += Math.abs(dx) + Math.abs(dy);
        self.lastPointer = { x: e.clientX, y: e.clientY };
        self.start();
        return;
      }
      if (self.panning && prev) {
        self.view.x += dx;
        self.view.y += dy;
        self.moved += Math.abs(dx) + Math.abs(dy);
        self.lastPointer = { x: e.clientX, y: e.clientY };
        self.tween = null;
        self.start();
        return;
      }
      self.lastPointer = { x: e.clientX, y: e.clientY };
      var n = self.hitTest(e);
      if ((n && n.id) !== (self.state.hover && self.state.hover.id)) {
        self.setHover(n);
      }
      c.style.cursor = n ? 'pointer' : 'grab';
    });

    function endPointer(e) {
      delete self.pointers[e.pointerId];
      if (self.pinching) {
        if (Object.keys(self.pointers).length < 2) {
          self.pinching = false;
          self.pinchStart = null;
        }
        self.dragNode = null;
        self.panning = false;
        c.style.cursor = 'grab';
        return;
      }
      if (self.dragNode) {
        if (self.moved < 5) {
          self.select(self.dragNode.id);
          if (self.opts.onSelect) self.opts.onSelect(self.dragNode);
        } else {
          self.dragNode._baseX = self.dragNode.x;
          self.dragNode._baseY = self.dragNode.y;
        }
      } else if (self.panning && self.moved < 5) {
        self.select(null);
        if (self.opts.onSelect) self.opts.onSelect(null);
      }
      self.dragNode = null;
      self.panning = false;
      c.style.cursor = 'grab';
    }
    c.addEventListener('pointerup', endPointer);
    c.addEventListener('pointercancel', endPointer);
    c.addEventListener('pointerleave', function () {
      if (!self.dragNode && !self.panning) self.setHover(null);
    });

    c.addEventListener('wheel', function (e) {
      e.preventDefault();
      var factor = Math.pow(1.0015, -e.deltaY);
      self.zoomAt(e.clientX, e.clientY, factor);
    }, { passive: false });

    c.addEventListener('dblclick', function (e) {
      var n = self.hitTest(e);
      if (!n) self.fit();
    });

    c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  };

  AtlasGraph.prototype.setData = function (nodes, edges) {
    this.nodes = nodes;
    this.edges = edges;
    this.nodeMap = {};
    this.adj = {};
    var self = this;
    nodes.forEach(function (n) {
      n.r = n.kind === 'enzyme' ? 9.5 : n.kind === 'signal' ? 13 : 8;
      n._baseX = n.x;
      n._baseY = n.y;
      n._phase = hash(n.id) * TAU;
      self.nodeMap[n.id] = n;
      self.adj[n.id] = {};
    });
    edges.forEach(function (e) {
      if (self.adj[e.a] && self.adj[e.b]) {
        self.adj[e.a][e.b] = true;
        self.adj[e.b][e.a] = true;
      }
    });
    // 度数决定节点大小
    nodes.forEach(function (n) {
      var d = Object.keys(self.adj[n.id]).length;
      n.degree = d;
      if (n.kind === 'enzyme') n.r = 9.5;
      else if (n.kind === 'signal') n.r = 13;
      else n.r = 8.5 + Math.min(10, Math.sqrt(d) * 2.6);
      n.hub = d >= 5;
    });
    this._relax();
    this.resize();
    this.fit(false);
    this.start();
    return this;
  };

  /* 以手工坐标为骨架，仅做重叠消解，保持通路空间语义 */
  AtlasGraph.prototype._relax = function () {
    var nodes = this.nodes;
    for (var iter = 0; iter < 220; iter++) {
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = b.x - a.x;
          var dy = b.y - a.y;
          if (dx === 0 && dy === 0) { dx = 0.1; dy = 0.1; }
          var d2 = dx * dx + dy * dy;
          var min = a.r + b.r + (a.kind === 'enzyme' || b.kind === 'enzyme' ? 20 : 34);
          if (d2 < min * min) {
            var d = Math.sqrt(d2) || 0.01;
            var push = (min - d) * 0.5;
            var ux = dx / d;
            var uy = dy / d;
            a.x -= ux * push;
            a.y -= uy * push;
            b.x += ux * push;
            b.y += uy * push;
          }
        }
      }
      for (var k = 0; k < nodes.length; k++) {
        var n = nodes[k];
        n.x += (n._baseX - n.x) * 0.035;
        n.y += (n._baseY - n.y) * 0.035;
      }
    }
  };

  AtlasGraph.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._makeStars();
    if (!this._fitted) this.fit(false);
    this.start();
  };

  AtlasGraph.prototype._makeStars = function () {
    this.stars = [];
    var count = Math.round((this.w * this.h) / 11000);
    for (var i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 1.15 + 0.2,
        a: Math.random() * 0.5 + 0.12,
        p: Math.random() * TAU,
        speed: 0.4 + Math.random()
      });
    }
  };

  AtlasGraph.prototype.screenToWorld = function (sx, sy) {
    var rect = this.canvas.getBoundingClientRect();
    var x = sx - rect.left;
    var y = sy - rect.top;
    return {
      x: (x - this.view.x) / this.view.k,
      y: (y - this.view.y) / this.view.k
    };
  };

  AtlasGraph.prototype.worldToScreen = function (wx, wy) {
    return { x: wx * this.view.k + this.view.x, y: wy * this.view.k + this.view.y };
  };

  AtlasGraph.prototype.hitTest = function (e) {
    var p = this.screenToWorld(e.clientX, e.clientY);
    var best = null;
    var bestD = Infinity;
    var pad = 10 / this.view.k;
    for (var i = 0; i < this.nodes.length; i++) {
      var n = this.nodes[i];
      if (this._isDim(n)) continue;
      var dx = n.x - p.x;
      var dy = n.y - p.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < n.r + pad && d < bestD) { best = n; bestD = d; }
    }
    return best;
  };

  AtlasGraph.prototype._isDim = function (n) {
    if (this.state.module && n.module !== this.state.module) return true;
    if (this.state.pathwaySet && !this.state.pathwaySet[n.id]) return true;
    return false;
  };

  AtlasGraph.prototype.setModule = function (m) {
    this.state.module = m || null;
    this.start();
  };

  AtlasGraph.prototype.setPathway = function (id, ids) {
    this.state.pathway = id || null;
    if (id && ids) {
      this.state.pathwaySet = {};
      ids.forEach(function (n) { this.state.pathwaySet[n] = true; }, this);
    } else {
      this.state.pathwaySet = null;
    }
    this.start();
  };

  AtlasGraph.prototype.setLabelMode = function (mode) {
    this.state.labelMode = mode;
    this.start();
  };

  AtlasGraph.prototype.select = function (id) {
    if (id === undefined) return;
    var n = id ? this.nodeMap[id] : null;
    this.state.selected = n || null;
    this.start();
    return n;
  };

  AtlasGraph.prototype.setHover = function (n) {
    this.state.hover = n || null;
    this.start();
    if (this.opts.onHover) this.opts.onHover(n || null);
  };

  AtlasGraph.prototype._active = function () {
    return this.state.hover || this.state.selected;
  };

  AtlasGraph.prototype._neighbor = function (a, b) {
    return !!(this.adj[a] && this.adj[a][b]);
  };

  AtlasGraph.prototype._edgeVisible = function (e) {
    if (this.state.pathwaySet && e.pathway && !this.state.pathwaySet[e.a] && !this.state.pathwaySet[e.b]) {
      return 0.02;
    }
    var a = this.nodeMap[e.a];
    var b = this.nodeMap[e.b];
    if (!a || !b) return 0;
    var dimA = this._isDim(a);
    var dimB = this._isDim(b);
    if (dimA && dimB) return 0.025;
    if (dimA || dimB) return 0.06;
    var act = this._active();
    if (act) {
      if (e.a === act.id || e.b === act.id) return 1;
      return 0.12;
    }
    if (e.type === 'reaction') return 1;
    return 0.7;
  };

  /* ---------------- 视图变换 ---------------- */
  AtlasGraph.prototype.fit = function (animate, minScale) {
    if (!this.nodes.length || !this.w) return;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    this.nodes.forEach(function (n) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x);
      maxY = Math.max(maxY, n.y);
    });
    var padX = 64;
    var padY = 54;
    var bw = Math.max(1, maxX - minX + padX * 2);
    var bh = Math.max(1, maxY - minY + padY * 2);
    var k = Math.min(this.w / bw, this.h / bh);
    k = clamp(k, 0.18, 1.5);
    var cx = (minX + maxX) / 2;
    var cy = (minY + maxY) / 2;
    if (minScale && k < minScale) {
      k = minScale;
      cx = 1150;
      cy = 820;
    }
    this._animateView({ x: this.w / 2 - cx * k, y: this.h / 2 - cy * k, k: k }, animate ? 700 : 0);
    this._fitted = true;
  };

  AtlasGraph.prototype.focusNodes = function (ids, animate) {
    var nodes = ids.map(function (id) { return this.nodeMap[id]; }, this).filter(Boolean);
    if (!nodes.length) return;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodes.forEach(function (n) {
      minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x); maxY = Math.max(maxY, n.y);
    });
    var bw = Math.max(1, maxX - minX + 260);
    var bh = Math.max(1, maxY - minY + 240);
    var k = clamp(Math.min(this.w / bw, this.h / bh), 0.35, 1.35);
    var cx = (minX + maxX) / 2;
    var cy = (minY + maxY) / 2;
    this._animateView({ x: this.w / 2 - cx * k, y: this.h / 2 - cy * k, k: k }, animate === false ? 0 : 650);
  };

  AtlasGraph.prototype.zoomAt = function (sx, sy, factor) {
    var rect = this.canvas.getBoundingClientRect();
    var x = sx - rect.left;
    var y = sy - rect.top;
    var k0 = this.view.k;
    var k1 = clamp(k0 * factor, 0.16, 3.2);
    if (k1 === k0) return;
    this.view.x = x - (x - this.view.x) * (k1 / k0);
    this.view.y = y - (y - this.view.y) * (k1 / k0);
    this.view.k = k1;
    this.tween = null;
    this.start();
  };

  AtlasGraph.prototype.zoomBy = function (factor) {
    this.zoomAt(this.canvas.getBoundingClientRect().left + this.w / 2, this.canvas.getBoundingClientRect().top + this.h / 2, factor);
  };

  AtlasGraph.prototype._animateView = function (target, duration) {
    if (!duration) {
      this.view = target;
      this.tween = null;
      this.start();
      return;
    }
    this.tween = {
      from: { x: this.view.x, y: this.view.y, k: this.view.k },
      to: target,
      t0: performance.now(),
      duration: duration
    };
    this.start();
  };

  /* ---------------- 主循环 ---------------- */
  AtlasGraph.prototype.start = function () {
    if (this._frame || !this.visible || document.hidden) return;
    var self = this;
    this._frame = requestAnimationFrame(function (t) { self._frame = null; self.tick(t); });
  };

  AtlasGraph.prototype.tick = function (t) {
    this.time = t || 0;
    if (this.tween) {
      var p = clamp((this.time - this.tween.t0) / this.tween.duration, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      var f = this.tween.from;
      var to = this.tween.to;
      this.view = {
        x: f.x + (to.x - f.x) * e,
        y: f.y + (to.y - f.y) * e,
        k: f.k + (to.k - f.k) * e
      };
      if (p >= 1) this.tween = null;
    }
    this.draw();
    if (this.visible && !document.hidden) this.start();
  };

  AtlasGraph.prototype._drawStars = function () {
    // 纸本主题不使用星空；保留方法以兼容主题切换。
    return;
  };

  AtlasGraph.prototype._curve = function (e) {
    var a = this.nodeMap[e.a];
    var b = this.nodeMap[e.b];
    if (!a || !b) return null;
    var ax = a.x, ay = a.y, bx = b.x, by = b.y;
    var dx = bx - ax, dy = by - ay;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var bow = (hash(e.key) - 0.5) * Math.min(46, len * 0.22);
    if (e.bidir) bow = Math.abs(bow) * (e.flip ? -1 : 1);
    var cx = (ax + bx) / 2 + nx * bow;
    var cy = (ay + by) / 2 + ny * bow;
    return { ax: ax, ay: ay, cx: cx, cy: cy, bx: bx, by: by };
  };

  AtlasGraph.prototype._arrow = function (c, color, alpha) {
    var ctx = this.ctx;
    var t = 0.82;
    var x = (1 - t) * (1 - t) * c.ax + 2 * (1 - t) * t * c.cx + t * t * c.bx;
    var y = (1 - t) * (1 - t) * c.ay + 2 * (1 - t) * t * c.cy + t * t * c.by;
    var dx = 2 * (1 - t) * (c.cx - c.ax) + 2 * t * (c.bx - c.cx);
    var dy = 2 * (1 - t) * (c.cy - c.ay) + 2 * t * (c.by - c.cy);
    var ang = Math.atan2(dy, dx);
    var s = 6 / this.view.k;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-s, s * 0.45);
    ctx.lineTo(-s, -s * 0.45);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.restore();
  };

  AtlasGraph.prototype.draw = function () {
    var ctx = this.ctx;
    var k = this.view.k;
    ctx.clearRect(0, 0, this.w, this.h);
    this._drawStars();

    ctx.save();
    ctx.translate(this.view.x, this.view.y);
    ctx.scale(k, k);
    ctx.lineCap = 'round';

    var moduleColors = {
      carb: '#8B5A16',
      lipid: '#9E3D50',
      nitrogen: '#2A5596',
      regulatory: '#5B437F'
    };
    var px = 1 / k;

    /* ---- 边 ---- */
    for (var i = 0; i < this.edges.length; i++) {
      var e = this.edges[i];
      var c = this._curve(e);
      if (!c) continue;
      var vis = this._edgeVisible(e);
      if (vis <= 0.001) continue;
      var a = this.nodeMap[e.a];
      var color = moduleColors[a.module] || '#8A8275';
      var alpha = 0.72 * vis;
      var width = 1.6;

      if (e.type === 'reaction') {
        if (this.state.pathwaySet && e.pathway && this.state.pathwaySet[e.a] && this.state.pathwaySet[e.b]) {
          alpha = 0.85;
          width = 1.95;
        }
        ctx.strokeStyle = rgba(color, Math.min(0.94, alpha + 0.08));
      } else if (e.type === 'enzyme') {
        ctx.strokeStyle = 'rgba(35,32,43,' + (0.25 * vis) + ')';
        width = 1.15;
        ctx.setLineDash([2 * px, 5 * px]);
      } else if (e.type === 'activate') {
        ctx.strokeStyle = 'rgba(79,125,90,' + (0.78 * vis) + ')';
        width = 1.55;
        ctx.setLineDash([5 * px, 4 * px]);
      } else if (e.type === 'inhibit') {
        ctx.strokeStyle = 'rgba(185,69,47,' + (0.74 * vis) + ')';
        width = 1.55;
        ctx.setLineDash([5 * px, 4 * px]);
      }

      ctx.lineWidth = width * px;
      ctx.beginPath();
      ctx.moveTo(c.ax, c.ay);
      ctx.quadraticCurveTo(c.cx, c.cy, c.bx, c.by);
      ctx.stroke();
      ctx.setLineDash([]);

      if (e.type === 'activate' || e.type === 'inhibit') {
        this._arrow(c, e.type === 'activate' ? '#4F7D5A' : '#B9452F', Math.min(0.85, 0.4 * vis + 0.14));
      }
    }

    /* ---- 节点 ---- */
    var act = this._active();
    for (var j = 0; j < this.nodes.length; j++) {
      var n = this.nodes[j];
      var dim = this._isDim(n);
      var alphaN = dim ? 0.2 : 1;
      if (act && !dim) {
        if (n.id !== act.id && !this._neighbor(n.id, act.id)) alphaN = 0.4;
      }
      var color = moduleColors[n.module] || '#8A8275';
      var x = n.x, y = n.y, r = n.r;

      var glow = n.hub || (act && (n.id === act.id || this._neighbor(n.id, act.id)));
      if (!dim) {
        var gr = r * (glow ? 3.8 : 2.9);
        var ga = glow ? 0.14 : 0.055;
        var g = ctx.createRadialGradient(x, y, r * 0.4, x, y, gr);
        g.addColorStop(0, rgba(color, ga));
        g.addColorStop(0.55, rgba(color, ga * 0.35));
        g.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, gr, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = alphaN;

      if (n.kind === 'enzyme') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.rect(-r, -r, r * 2, r * 2);
        ctx.fillStyle = '#FFFDF8';
        ctx.fill();
        ctx.strokeStyle = rgba(color, 0.92);
        ctx.lineWidth = 1.8 * px;
        ctx.stroke();
        ctx.restore();
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, TAU);
        ctx.fillStyle = rgba(color, 0.95);
        ctx.fill();
      } else if (n.kind === 'signal') {
        ctx.beginPath();
        for (var s = 0; s < 6; s++) {
          var ang = Math.PI / 6 + s * TAU / 6;
          var hx = x + Math.cos(ang) * r;
          var hy = y + Math.sin(ang) * r;
          if (s === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fillStyle = '#FFFDF8';
        ctx.fill();
        ctx.strokeStyle = rgba(color, 0.95);
        ctx.lineWidth = 1.6 * px;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, TAU);
        ctx.fillStyle = rgba(color, 0.95);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        var fill = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
        fill.addColorStop(0, 'rgba(255,253,248,.99)');
        fill.addColorStop(1, 'rgba(249,244,235,.99)');
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = rgba(color, n.hub ? 0.98 : 0.92);
        ctx.lineWidth = (n.hub ? 2.4 : 1.8) * px;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2, r * 0.24), 0, TAU);
        ctx.fillStyle = rgba(color, 0.95);
        ctx.fill();
        if (n.kind === 'cofactor') {
          ctx.beginPath();
          ctx.arc(x, y, r + 3, 0, TAU);
          ctx.strokeStyle = rgba(color, 0.34);
          ctx.lineWidth = 1 * px;
          ctx.stroke();
        }
      }

      if (n.hub) {
        ctx.beginPath();
        ctx.arc(x, y, r + 4.5, 0, TAU);
        ctx.strokeStyle = rgba(color, 0.28);
        ctx.lineWidth = 1 * px;
        ctx.stroke();
      }

      if (this.state.selected && this.state.selected.id === n.id) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(this.time / 2600);
        ctx.beginPath();
        ctx.arc(0, 0, r + 8, 0, TAU);
        ctx.setLineDash([4 * px, 5 * px]);
        ctx.strokeStyle = rgba(color, 0.95);
        ctx.lineWidth = 1.1 * px;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (this.state.hover && this.state.hover.id === n.id) {
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, TAU);
        ctx.strokeStyle = rgba(color, 0.55);
        ctx.lineWidth = 1 * px;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }

    ctx.restore();

    this._drawLabels();
  };

  AtlasGraph.prototype._drawLabels = function () {
    var ctx = this.ctx;
    var k = this.view.k;
    var act = this._active();
    var labels = [];
    var mode = this.state.labelMode;
    if (mode === 'off') return;

    var threshold = 0;
    if (mode === 'auto') {
      threshold = k < 0.4 ? 6 : k < 0.55 ? 1 : 0;
    }

    for (var i = 0; i < this.nodes.length; i++) {
      var n = this.nodes[i];
      if (this._isDim(n)) continue;
      var isAct = act && n.id === act.id;
      var isNeighbor = act && this._neighbor(n.id, act.id);
      if (!isAct && !isNeighbor && n.kind !== 'enzyme' && n.degree < threshold) continue;
      var p = this.worldToScreen(n.x, n.y);
      if (p.x < -80 || p.x > this.w + 80 || p.y < -40 || p.y > this.h + 40) continue;
      var priority = isAct ? 100 : isNeighbor ? 60 : n.kind === 'enzyme' ? 55 : n.hub ? 50 : n.degree;
      labels.push({ n: n, p: p, priority: priority, isAct: isAct, isNeighbor: isNeighbor });
    }
    labels.sort(function (a, b) { return b.priority - a.priority; });

    var boxes = [];
    var moduleColors = { carb: '#8B5A16', lipid: '#9E3D50', nitrogen: '#2A5596', regulatory: '#5B437F' };
    for (var j = 0; j < labels.length; j++) {
      var L = labels[j];
      var n = L.n;
      var fontSize = n.kind === 'enzyme' ? 10.5 : 11;
      ctx.font = (n.kind === 'enzyme' ? 'italic ' : '500 ') + fontSize + 'px "Inter","HarmonyOS Sans","PingFang SC","Microsoft YaHei",sans-serif';
      var text = n.name;
      var tw = ctx.measureText(text).width;
      var offset = (n.r * k) + 7;
      var lx = L.p.x + offset;
      var ly = L.p.y + 3.6;
      if (lx + tw > this.w - 8) lx = L.p.x - offset - tw;
      var box = { x: lx - 2, y: ly - fontSize, w: tw + 4, h: fontSize + 5 };
      var hit = false;
      for (var b = 0; b < boxes.length; b++) {
        var o = boxes[b];
        if (box.x < o.x + o.w && box.x + box.w > o.x && box.y < o.y + o.h && box.y + box.h > o.y) { hit = true; break; }
      }
      if (hit && !L.isAct) continue;
      boxes.push(box);

      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(252,250,246,.96)';
      ctx.lineWidth = 3.6;
      ctx.strokeText(text, lx, ly);
      var col = n.kind === 'enzyme' ? rgba(moduleColors[n.module], 1) : (n.hub ? '#1E1B26' : '#3A3442');
      if (L.isAct) col = '#0E0C14';
      ctx.fillStyle = col;
      ctx.globalAlpha = L.isNeighbor ? 1 : 0.94;
      ctx.fillText(text, lx, ly);
      ctx.globalAlpha = 1;
    }
  };

  AtlasGraph.prototype.destroy = function () {
    if (this._ro) this._ro.disconnect();
    if (this._io) this._io.disconnect();
    if (this._frame) cancelAnimationFrame(this._frame);
  };

  window.AtlasGraph = AtlasGraph;
})();
