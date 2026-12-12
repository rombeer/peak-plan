/*!
 * Urknall-Scrollanimation für buch-luzerner-fasnacht.ch
 * Fächerförmige Explosion über dem Countdown, sobald man nach unten zur Section scrollt.
 * Einbinden: Datei hochladen und vor dem schliessenden body-Tag einbinden
 *   (script-Tag mit src="urknall-scroll.js" und defer).
 * Keine Abhängigkeiten. Bei "Bewegung reduzieren" bleibt alles wie bisher.
 */
(function () {
  'use strict';

  var CONFIG = {
    section: '.countdown',  // dunkle Section, in der es knallt
    inhalt: '.cd',          // Inhalt (Text + Kacheln), über dem der Fächer aufgeht
    kacheln: '#cd-tiles',   // diese wackeln beim Knall
    raum: 'clamp(15rem, 55vh, 32rem)', // Nachthimmel über dem Countdown für den Fächer
    ausloesen: 0.62,        // knallt, wenn der Ursprung über 62 % der Fensterhöhe gescrollt ist
    wiederholen: true,      // nach Hochscrollen beim nächsten Runterscrollen erneut
    farbe: '246,250,253',   // Strahlen: --weiss der Website
    akzent: '143,214,246'   // ein Teil der Funken: --hellblau
  };

  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sec = document.querySelector(CONFIG.section), inhalt = document.querySelector(CONFIG.inhalt);
  if (!sec || !inhalt) return;
  var kacheln = document.querySelector(CONFIG.kacheln) || inhalt;

  // Fächer nach dem Originalfoto vom Urknall: [Winkel ab Senkrechte in Grad, relative Länge]
  var FAN = [[-68,.65],[-62,.65],[-48.5,.66],[-45,.61],[-42,.70],[-33,.69],[-23.5,.68],[-13,.73],[-4,.65],
             [3.5,.66],[11,.77],[20,.78],[31.5,.77],[37.5,.72],[45.5,.70],[49,.76],[62.5,.79]];

  // ---------- Stil ----------
  var css = document.createElement('style');
  css.textContent =
    CONFIG.section + '{position:relative;overflow:hidden;isolation:isolate;padding-top:' + CONFIG.raum + '}' +
    '.uk-leinwand{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;display:block}' +
    CONFIG.inhalt + '{position:relative;z-index:1}' +
    '.uk-knall{animation:uk-knall .55s cubic-bezier(.3,1.6,.5,1)}' +
    '@keyframes uk-knall{0%{transform:none}18%{transform:scale(1.06) translate(-3px,2px)}' +
    '36%{transform:scale(.98) translate(3px,-2px)}54%{transform:scale(1.02) translate(-2px,1px)}100%{transform:none}}';
  document.head.appendChild(css);

  var cv = document.createElement('canvas');
  cv.className = 'uk-leinwand';
  cv.setAttribute('aria-hidden', 'true');
  sec.insertBefore(cv, sec.firstChild);
  var ctx = cv.getContext('2d');
  var sterne = document.createElement('canvas');
  var bloom = document.createElement('canvas'), bctx = bloom.getContext('2d');

  var W, H, dpr, u, ox, oy; // Masse in Canvas-Pixeln
  function rand(a, b) { return a + Math.random() * (b - a); }

  function messen() {
    var rs = sec.getBoundingClientRect(), ri = inhalt.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(2, Math.round(rs.width * dpr)); H = Math.max(2, Math.round(rs.height * dpr));
    u = Math.min(W, H, 900 * dpr) / 500;
    ox = (ri.left - rs.left + ri.width / 2) * dpr;
    oy = (ri.top - rs.top) * dpr - 14 * u;  // Ursprung knapp über dem Countdown-Text
  }
  function resize() {
    messen();
    if (cv.width !== W || cv.height !== H) {
      cv.width = W; cv.height = H; sterne.width = W; sterne.height = H;
      bloom.width = Math.ceil(W / 4); bloom.height = Math.ceil(H / 4);
      // ruhiger Sternenhimmel als Bühne
      var s = sterne.getContext('2d'), n = Math.round(W * H / (9000 * dpr * dpr));
      for (var i = 0; i < n; i++) {
        var z = (Math.random() * 1.1 + .4) * dpr;
        s.fillStyle = 'rgba(246,250,253,' + (.12 + Math.random() * .45) + ')';
        s.fillRect(Math.random() * W, Math.random() * oy, z, z);
      }
      if (!running) render();
    }
  }

  var glowCache = {};
  function glow(col) {
    if (glowCache[col]) return glowCache[col];
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(.22, 'rgba(' + col + ',.55)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    return (glowCache[col] = c);
  }

  var sparks = [], comets = [], flash = 0, running = false, last = 0;

  function knall() {
    messen();
    // so gross, dass der Fächer fast bis an den oberen Rand der Section und seitlich hinaus reicht
    var k = Math.min(oy * .97 / .733, W * .62 / .70);
    FAN.forEach(function (f) {
      var a = (f[0] + rand(-1.5, 1.5)) * Math.PI / 180;
      comets.push({ dx: Math.sin(a), dy: -Math.cos(a), L: f[1] * k * rand(.97, 1.03), T1: rand(.85, 1.05), age: 0, p: 0, ox: ox + rand(-4, 4) * u });
    });
    flash = 1;
    kacheln.classList.remove('uk-knall'); void kacheln.offsetWidth; kacheln.classList.add('uk-knall');
    if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  }

  function update(dt) {
    for (var i = comets.length - 1; i >= 0; i--) {
      var c = comets[i];
      c.age += dt;
      var f = Math.min(1, c.age / c.T1), p = 1 - Math.pow(1 - f, 2.2);
      var n = Math.ceil((p - c.p) * c.L / (.4 * u));
      for (var s = 1; s <= n; s++) {
        var q = c.p + (p - c.p) * s / n;
        var d = q * c.L, spread = u * (.4 + 6 * Math.pow(q, 1.6)) * (Math.random() + Math.random() - 1);
        var v = H * .015 * Math.random(), life = rand(1.7, 2.3) * (.7 + .5 * q);
        if (sparks.length < 16000) sparks.push({
          x: c.ox + c.dx * d - c.dy * spread, y: oy + c.dy * d + c.dx * spread,
          vx: c.dx * v + rand(-1, 1) * H * .004, vy: c.dy * v + rand(-1, 1) * H * .004,
          life: life, max: life, col: Math.random() < .25 ? CONFIG.akzent : CONFIG.farbe,
          size: u * (1.2 + 2.8 * q), amp: .3 + .9 * Math.pow(q, 1.1)
        });
      }
      c.p = p;
      if (c.age > c.T1 + .45) comets.splice(i, 1);
    }
    var k = Math.exp(-1.5 * dt), g = H * .025 * dt;
    for (var j = sparks.length - 1; j >= 0; j--) {
      var sp = sparks[j];
      sp.vx *= k; sp.vy = sp.vy * k + g;
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
      if (sp.life <= 0) { sparks[j] = sparks[sparks.length - 1]; sparks.pop(); }
    }
    flash *= Math.exp(-5 * dt);
  }

  function render() {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(sterne, 0, 0);
    if (!sparks.length && !comets.length && flash < .02) return;
    ctx.globalCompositeOperation = 'lighter';
    var col = '';
    for (var i = 0; i < sparks.length; i++) {
      var p = sparks[i], a = p.life / p.max;
      if (p.col !== col) { col = p.col; ctx.fillStyle = 'rgb(' + col + ')'; }
      ctx.globalAlpha = Math.min(1, a * p.amp);
      var s = p.size * (.6 + .4 * a);
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
    comets.forEach(function (c) {
      var hx = c.ox + c.dx * c.p * c.L, hy = oy + c.dy * c.p * c.L;
      ctx.globalAlpha = c.age < c.T1 ? 1 : Math.max(0, 1 - (c.age - c.T1) / .45);
      [[0, 30], [7, 24], [15, 18], [25, 13], [38, 9], [52, 6]].forEach(function (b) {
        var sz = b[1] * u;
        ctx.drawImage(glow(CONFIG.farbe), hx - c.dx * b[0] * u - sz / 2, hy - c.dy * b[0] * u - sz / 2, sz, sz);
      });
    });
    if (flash > .02) {
      var fs = Math.max(W, H) * 1.3;
      ctx.globalAlpha = flash * .75;
      ctx.drawImage(glow(CONFIG.farbe), ox - fs / 2, oy - fs / 2, fs, fs);
    }
    // Glühen
    ctx.globalAlpha = 1;
    bctx.clearRect(0, 0, bloom.width, bloom.height);
    bctx.filter = 'blur(3px)';
    bctx.drawImage(cv, 0, 0, bloom.width, bloom.height);
    bctx.filter = 'none';
    ctx.globalAlpha = .9;
    ctx.drawImage(bloom, 0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  function frame(now) {
    var dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
    last = now;
    update(dt); render();
    if (comets.length || sparks.length || flash > .02) requestAnimationFrame(frame);
    else { running = false; render(); }
  }

  // ---------- Auslöser beim Runterscrollen ----------
  var scharf = true, letzteY = scrollY, geplant = false;
  function pruefen() {
    geplant = false;
    var runter = scrollY > letzteY;
    letzteY = scrollY;
    var r = sec.getBoundingClientRect(), y = r.top + oy / dpr; // Ursprung im Fenster
    if (r.top > innerHeight) { if (CONFIG.wiederholen) scharf = true; return; }
    var amEnde = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    if (scharf && runter && r.bottom > 0 && (y < innerHeight * CONFIG.ausloesen || amEnde)) { scharf = false; knall(); }
  }
  addEventListener('scroll', function () { if (!geplant) { geplant = true; requestAnimationFrame(pruefen); } }, { passive: true });
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(sec);
  resize();
})();
