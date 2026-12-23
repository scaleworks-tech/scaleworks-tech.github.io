(function () {
  var cfg = window.SCALEWORKS || {};

  /* Mobile menu */
  var menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  if (menu) menu.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  });

  /* Hero map: the same business, run from the owner's head or from a system */
  var svg = document.getElementById('map');
  if (svg) {
    var NS = 'http://www.w3.org/2000/svg', W = 116, H = 44;
    var nodes = {
      Owner:      [[240, 212], [240, 34]],
      Sales:      [[78, 62],   [74, 220]],
      Purchase:   [[252, 40],  [240, 220]],
      Stores:     [[402, 112], [406, 220]],
      Production: [[398, 312], [406, 350]],
      Dispatch:   [[228, 384], [240, 350]],
      Accounts:   [[76, 316],  [74, 350]]
    };
    var tangle = [['Sales','Owner',18],['Purchase','Owner',-14],['Stores','Owner',22],['Production','Owner',-20],['Dispatch','Owner',16],['Accounts','Owner',-18],
      ['Sales','Purchase',-26],['Sales','Accounts',34],['Purchase','Production',-60],['Stores','Dispatch',-70],['Accounts','Dispatch',30],['Sales','Dispatch',48]];
    var chain = [['Sales','Purchase'],['Purchase','Stores'],['Stores','Production'],['Production','Dispatch'],['Dispatch','Accounts']];
    var el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };

    var defs = el('defs', {}), m = el('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M1 1L9 5L1 9', fill: 'none', stroke: '#e2723b', 'stroke-width': 2 }, m);
    var gBefore = el('g', {}), gAfter = el('g', {}), gNodes = el('g', {});
    var tLines = tangle.map(function (t) { return el('path', { fill: 'none', stroke: '#8a8a86', 'stroke-width': 1.5 }, gBefore); });
    [74, 240, 406].forEach(function (x) { el('path', { d: 'M' + x + ' 150V330', stroke: '#c9c9c5', 'stroke-width': 2 }, gAfter); });
    el('path', { d: 'M240 56V106', stroke: '#c9c9c5', 'stroke-width': 2 }, gAfter);
    el('rect', { x: 16, y: 106, width: 448, height: 44, rx: 6, fill: '#e2723b' }, gAfter);
    el('text', { x: 240, y: 129, style: 'fill:#2a2a28' }, gAfter).textContent = 'One shared record';
    chain.forEach(function (c) {
      var a = nodes[c[0]][1], b = nodes[c[1]][1], dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
      el('path', { d: 'M' + (a[0] + dx * W / 2) + ' ' + (a[1] + dy * H / 2) + 'L' + (b[0] - dx * (W / 2 + 3)) + ' ' + (b[1] - dy * (H / 2 + 3)), stroke: '#e2723b', 'stroke-width': 2.5, 'marker-end': 'url(#arr)' }, gAfter);
    });
    var boxes = {};
    Object.keys(nodes).forEach(function (n) {
      var g = el('g', {}, gNodes);
      var r = el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: 6, fill: n === 'Owner' ? '#2a2a28' : '#fff', stroke: n === 'Owner' ? '#2a2a28' : '#8a8a86', 'stroke-width': 1.5 }, g);
      var t = el('text', { y: 1 }, g); t.textContent = n;
      if (n === 'Owner') t.style.fill = '#fff';
      boxes[n] = { g: g, r: r, t: t };
    });

    var cap = document.getElementById('map-cap'), quit = document.getElementById('quit');
    var bA = document.getElementById('m-before'), bB = document.getElementById('m-after');
    var state = 0, gone = false, t = 0, raf = 0;
    var words = [
      ['Every order, stock query and payment goes through the owner. It works, until the owner is busy.',
       'The stock counts, supplier habits and pending orders were in one person’s head. Now everyone asks the owner.'],
      ['Work passes from one team to the next in a known order. The owner reads the record instead of being it.',
       'The stock register, reorder levels and written procedure are still there. The next person starts from them.']
    ];
    function draw() {
      var pos = {};
      for (var n in nodes) {
        var a = nodes[n][0], b = nodes[n][1];
        pos[n] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        boxes[n].g.setAttribute('transform', 'translate(' + pos[n] + ')');
      }
      tangle.forEach(function (l, i) {
        var a = pos[l[0]], b = pos[l[1]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
        tLines[i].setAttribute('d', 'M' + a + 'Q' + [(a[0] + b[0]) / 2 - dy / d * l[2], (a[1] + b[1]) / 2 + dx / d * l[2]] + ' ' + b);
      });
      gBefore.setAttribute('opacity', Math.max(0, 1 - t * 2));
      gAfter.setAttribute('opacity', Math.max(0, t * 2 - 1));
    }
    function paint() {
      bA.setAttribute('aria-pressed', state === 0); bB.setAttribute('aria-pressed', state === 1);
      cap.textContent = words[state][gone ? 1 : 0];
      quit.textContent = gone ? 'Bring the store manager back' : 'See what happens when the store manager resigns';
      var lost = gone && state === 0, s = boxes.Stores;
      s.r.setAttribute('fill', lost ? '#fdf0e9' : '#fff');
      s.r.setAttribute('stroke', gone ? '#bd4d1a' : '#8a8a86');
      s.r.setAttribute('stroke-dasharray', lost ? '6 5' : 'none');
      s.t.textContent = lost ? 'Nobody' : gone ? 'New hire' : 'Stores';
      tangle.forEach(function (l, i) {
        var hit = lost && l.indexOf('Stores') > -1;
        tLines[i].setAttribute('stroke', hit ? '#bd4d1a' : '#8a8a86');
        tLines[i].setAttribute('stroke-dasharray', hit ? '6 5' : 'none');
      });
    }
    function go(s) {
      state = s; paint(); cancelAnimationFrame(raf);
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) { t = s; return draw(); }
      var from = t, t0 = performance.now();
      raf = requestAnimationFrame(function step(now) {
        var k = Math.max(0, Math.min(1, (now - t0) / 750)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        t = from + (s - from) * e; draw();
        if (k < 1) raf = requestAnimationFrame(step);
      });
    }
    bA.onclick = function () { go(0); };
    bB.onclick = function () { go(1); };
    quit.onclick = function () { gone = !gone; paint(); };
    draw(); paint();
  }

  /* Contact details from config.js */
  var direct = document.getElementById('direct');
  if (direct) {
    var add = function (label, href) {
      var p = document.createElement('p'), a = document.createElement('a');
      a.href = href; a.textContent = label; p.appendChild(a); direct.appendChild(p);
    };
    if (cfg.bookingUrl) add('Pick a time on the calendar', cfg.bookingUrl);
    if (cfg.email) add(cfg.email, 'mailto:' + cfg.email);
    if (cfg.phone) add(cfg.phone, 'tel:' + cfg.phone.replace(/[^+\d]/g, ''));
    if (cfg.bookingUrl || cfg.email || cfg.phone) direct.hidden = false;
  }

  /* Diagnostic form */
  var form = document.getElementById('diag');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var note = document.getElementById('note'), btn = form.querySelector('.btn'), data = new FormData(form);
    if (cfg.formEndpoint) {
      btn.disabled = true; note.textContent = 'Sending your request.';
      fetch(cfg.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } }).then(function (r) {
        if (!r.ok) throw 0;
        form.reset(); note.textContent = 'Your request has been sent. We’ll reply to fix a time.';
      }).catch(function () {
        note.textContent = 'Your request wasn’t sent. Check your connection and try again' + (cfg.email ? ', or write to ' + cfg.email + '.' : '.');
      }).then(function () { btn.disabled = false; });
    } else if (cfg.email) {
      var lines = [], seen = {};
      data.forEach(function (v, k) { if (v && !seen[k]) { seen[k] = 1; lines.push(k + ': ' + data.getAll(k).join('; ')); } });
      location.href = 'mailto:' + cfg.email + '?subject=' + encodeURIComponent('Systems diagnostic: ' + data.get('Business')) + '&body=' + encodeURIComponent(lines.join('\n'));
      note.textContent = 'Your email app should open with your answers filled in. Press send there to finish. If nothing opened, write to ' + cfg.email + '.';
    } else {
      note.textContent = 'This form isn’t connected yet, so nothing was sent. Site owner: add an email or form endpoint in assets/config.js.';
    }
  });
})();
