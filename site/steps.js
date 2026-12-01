/* One small step: every passenger leaves a bootprint on the lunar surface.
   Two presentations for review:
   ?steps=a  landing moment right after boarding (full screen, ~4s, skippable)
   ?steps=b  earthrise ground at the bottom of the homepage footer            */
(function () {
  var Q = new URLSearchParams(location.search), MODE = Q.get('steps');
  if (MODE !== 'a' && MODE !== 'b') return;

  /* ---------- data ---------- */
  var ME = 0, N = 0;
  try { ME = +localStorage.getItem('blx-pax') || 0 } catch (e) {}
  function ready(cb) {
    var done = false, fin = function (n) { if (done) return; done = true; N = Math.max(n || 0, ME || 0, 12); if (!ME) ME = N + 1; cb() };
    fetch('/api/crew', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null }).then(function (j) { fin((j && j.n) || 44) }).catch(function () { fin(44) });
    setTimeout(function () { fin(44) }, 1800);
  }
  function pad(n) { return String(n).padStart(5, '0') }

  /* ---------- seeded random ---------- */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000 } }

  /* ---------- lunar ground renderer ---------- */
  function Ground(cv, hz, near) {
    near = near || .9;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, bg = document.createElement('canvas'), last = 0, me = ME;
    function P(u, v) { var hy = H * hz, y = hy + (H - hy) * Math.pow(v, 1.6), s = .22 + 1.05 * v, x = W / 2 + (u - .5) * W * (.45 + 1.05 * v); return { x: x, y: y, s: s } }
    function hzY(x) { var t = x / W - .5; return H * hz + t * t * H * .22 }
    function paintBg() {
      bg.width = W * dpr; bg.height = H * dpr; var b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.beginPath(); b.moveTo(0, H); b.lineTo(0, hzY(0)); for (var x = 0; x <= W; x += 8) b.lineTo(x, hzY(x)); b.lineTo(W, H); b.closePath(); b.save(); b.clip();
      var g = b.createLinearGradient(0, H * hz, 0, H); g.addColorStop(0, '#5b5b60'); g.addColorStop(.2, '#3d3d42'); g.addColorStop(.62, '#232327'); g.addColorStop(1, '#0e0e10'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      var lg = b.createRadialGradient(W * .22, H * hz, 0, W * .22, H * hz, W * .7); lg.addColorStop(0, 'rgba(230,236,255,.10)'); lg.addColorStop(1, 'rgba(230,236,255,0)'); b.fillStyle = lg; b.fillRect(0, 0, W, H);
      var R = rng(7);
      for (var m = 0; m < 26; m++) { var mu = R(), mv = .05 + R() * .95, mp = P(mu, mv), mr = (60 + R() * 220) * mp.s, dk = R() > .5; b.save(); b.translate(mp.x, mp.y); b.scale(1, .3); var mg = b.createRadialGradient(0, 0, 0, 0, 0, mr); mg.addColorStop(0, dk ? 'rgba(0,0,0,.22)' : 'rgba(235,238,245,.07)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = mg; b.beginPath(); b.arc(0, 0, mr, 0, 6.2832); b.fill(); b.restore() }
      for (var i = 0; i < 22; i++) { var u = R(), v = .06 + R() * .9, p = P(u, v), r = (6 + R() * 26) * p.s; b.save(); b.translate(p.x, p.y); b.scale(1, .34);
        var cg = b.createRadialGradient(-r * .25, -r * .3, r * .1, 0, 0, r); cg.addColorStop(0, 'rgba(0,0,0,.34)'); cg.addColorStop(.75, 'rgba(0,0,0,.18)'); cg.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = cg; b.beginPath(); b.arc(0, 0, r, 0, 6.2832); b.fill();
        b.strokeStyle = 'rgba(225,230,240,.16)'; b.lineWidth = Math.max(.6, r * .08); b.beginPath(); b.arc(0, 0, r * .92, .1, 2.2); b.stroke(); b.restore() }
      for (var k = 0; k < 9000; k++) { var u2 = R(), v2 = R(), q = P(u2, v2), sz = (.4 + R() * 1.2) * q.s, l = R() > .5; b.fillStyle = l ? 'rgba(235,238,245,' + (.04 + R() * .08) + ')' : 'rgba(0,0,0,' + (.08 + R() * .14) + ')'; b.fillRect(q.x, q.y, sz, sz * .6) }
      b.restore();
      b.strokeStyle = 'rgba(220,228,245,.28)'; b.lineWidth = 1; b.beginPath(); for (var x2 = 0; x2 <= W; x2 += 8) { x2 ? b.lineTo(x2, hzY(x2)) : b.moveTo(0, hzY(0)) } b.stroke();
      var hg = b.createLinearGradient(0, H * hz - 30, 0, H * hz + 10); hg.addColorStop(0, 'rgba(200,210,235,0)'); hg.addColorStop(1, 'rgba(200,210,235,.03)'); b.fillStyle = hg; b.fillRect(0, H * hz - 30, W, 40);
    }
    function stepPos(i, newest) {
      var k = newest - i, v = near - (near - .04) * (1 - Math.exp(-k / 30)), side = i % 2 ? 1 : -1;
      var u = .5 + .16 * Math.sin(k * .12) + .06 * Math.sin(k * .043 + .4) - .06 * Math.sin(.4) + side * .016 * (1.3 - v);
      return { u: u, v: v }
    }
    function boot(x, y, s, a, al, glow) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1, .62); ctx.rotate(a); ctx.scale(s, s);
      var L = 12, Wd = 4.8;
      function sole() { ctx.beginPath(); ctx.moveTo(0, -L); ctx.bezierCurveTo(Wd * 1.2, -L, Wd * 1.1, -L * .15, Wd * .8, L * .4); ctx.bezierCurveTo(Wd * .75, L, -Wd * .75, L, -Wd * .8, L * .4); ctx.bezierCurveTo(-Wd * 1.1, -L * .15, -Wd * 1.2, -L, 0, -L); ctx.closePath() }
      sole(); ctx.fillStyle = 'rgba(6,6,8,' + (.6 * al) + ')'; ctx.fill();
      ctx.lineWidth = 1.1 / s; ctx.strokeStyle = 'rgba(235,238,245,' + (.24 * al) + ')'; ctx.stroke();
      ctx.strokeStyle = 'rgba(205,210,222,' + (.2 * al) + ')'; ctx.lineWidth = .9 / s;
      for (var t = -L + 3; t < L - 2; t += 3.1) { ctx.beginPath(); ctx.moveTo(-Wd + 1.4, t); ctx.lineTo(Wd - 1.4, t); ctx.stroke() }
      if (glow) { ctx.shadowColor = 'rgba(210,225,255,.95)'; ctx.shadowBlur = 14; ctx.lineWidth = 1.6 / s; ctx.strokeStyle = 'rgba(245,248,255,' + glow + ')'; sole(); ctx.stroke() }
      ctx.restore();
    }
    var api = {
      pts: [], stamp: 0, dust: [],
      size: function () { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); paintBg() },
      draw: function (now) {
        ctx.clearRect(0, 0, W, H); ctx.drawImage(bg, 0, 0, W, H);
        var newest = Math.max(N, me), from = Math.max(1, newest - 170); api.pts = [];
        for (var i = from; i <= newest; i++) {
          var isMe = i === me; if (isMe && api.stamp === 0) continue;
          var q = stepPos(i, newest), p = P(q.u, q.v), q2 = stepPos(i + 2, newest), p2 = P(q2.u, q2.v);
          var a = Math.atan2(p2.x - p.x, -(p2.y - p.y) / .62), al = .3 + .7 * q.v, sc = p.s, glow = 0;
          if (isMe) { var e = Math.min(1, api.stamp); sc *= 1 + .7 * (1 - e) * (1 - e); al *= e; glow = .55 + .3 * Math.sin(now / 520) }
          boot(p.x, p.y, sc * 1.75, a, al, glow); api.pts.push({ x: p.x, y: p.y, n: i, me: isMe });
        }
        for (var d = api.dust.length - 1; d >= 0; d--) { var o = api.dust[d]; o.t += .016; if (o.t > 1) { api.dust.splice(d, 1); continue }
          ctx.fillStyle = 'rgba(210,214,222,' + (.35 * (1 - o.t)) + ')'; ctx.beginPath(); ctx.ellipse(o.x + o.vx * o.t * 40, o.y + o.vy * o.t * 14 - o.t * 6, (1.2 + o.t * 3) * o.s, (.8 + o.t * 1.6) * o.s, 0, 0, 6.2832); ctx.fill() }
      },
      mePoint: function () { var newest = Math.max(N, me), q = stepPos(me, newest); return P(q.u, q.v) },
      puff: function () { var p = api.mePoint(); for (var i = 0; i < 26; i++) { var a = Math.random() * 6.2832; api.dust.push({ x: p.x, y: p.y, vx: Math.cos(a) * (.4 + Math.random()), vy: Math.sin(a) * (.4 + Math.random()), t: Math.random() * .2, s: p.s }) } }
    };
    return api;
  }

  var CSS = '.st-lbl{position:absolute;pointer-events:none;white-space:nowrap;font:500 10px/1 Inter,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(230,234,242,.85);padding:6px 10px;border-radius:999px;background:rgba(12,13,17,.66);border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transform:translate(-50%,-150%);opacity:0;transition:opacity .4s}' +
    '#st-land{position:fixed;inset:0;z-index:99999;background:radial-gradient(120% 70% at 50% 0%,#0d0e13 0,#050507 70%);opacity:0;transition:opacity .7s ease}' +
    '#st-land.in{opacity:1}#st-land.out{opacity:0;transition:opacity .9s ease}' +
    '#st-land canvas.g{position:absolute;left:0;right:0;bottom:0;width:100%;height:62%}' +
    '#st-land .sky{position:absolute;inset:0;background-image:radial-gradient(1px 1px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 33% 9%,#fff6,transparent),radial-gradient(1.2px 1.2px at 58% 22%,#fff9,transparent),radial-gradient(1px 1px at 76% 12%,#fff5,transparent),radial-gradient(1px 1px at 88% 30%,#fff7,transparent),radial-gradient(1px 1px at 22% 34%,#fff4,transparent),radial-gradient(1px 1px at 47% 31%,#fff5,transparent),radial-gradient(1px 1px at 67% 37%,#fff4,transparent)}' +
    '#st-land .tx{position:absolute;left:0;right:0;top:19%;text-align:center;color:#e9ebf0}' +
    '#st-land .tx .k{font:500 11px/1 Inter,system-ui,sans-serif;letter-spacing:.32em;color:rgba(225,229,238,.6);opacity:0;transform:translateY(8px);transition:all .8s cubic-bezier(.22,1,.36,1)}' +
    '#st-land .tx .h{margin-top:18px;font:300 clamp(40px,5vw,72px)/1.02 Inter,system-ui,sans-serif;letter-spacing:-.035em;opacity:0;transform:translateY(10px);transition:all .9s cubic-bezier(.22,1,.36,1) .15s}' +
    '#st-land .tx .h em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;letter-spacing:-.01em}' +
    '#st-land .tx .s{margin-top:16px;font:300 17px/1.4 Inter,system-ui,sans-serif;color:rgba(214,217,223,.62);opacity:0;transition:opacity .9s ease .5s}' +
    '#st-land.say .k,#st-land.say .h{opacity:1;transform:none}#st-land.say .s{opacity:1}' +
    '#st-land .skip{position:absolute;right:28px;bottom:26px;font:500 11px/1 Inter,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(230,234,242,.7);background:rgba(12,13,17,.5);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:9px 14px;cursor:pointer}' +
    '#st-land .skip:hover{color:#fff;border-color:rgba(255,255,255,.35)}' +
    '#st-foot{position:absolute;left:0;right:0;bottom:0;height:300px;pointer-events:auto}' +
    '#st-foot canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#st-foot .cap{position:absolute;left:40px;bottom:64px;font:400 12px/1.5 Inter,system-ui,sans-serif;color:rgba(214,217,223,.6);opacity:0;transition:opacity .8s}' +
    '#st-foot .cap b{color:#eef0f4;font-weight:500}#st-foot.on .cap{opacity:1}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  /* ---------- A: landing moment ---------- */
  function visible() { try { var fe = window.frameElement; return !fe || fe.classList.contains('on') || fe.ownerDocument.body.classList.contains('skip') } catch (e) { return true } }
  function runA() {
    try { if (sessionStorage.getItem('blx-landed') && !Q.has('again')) return } catch (e) {}
    var L = document.createElement('div'); L.id = 'st-land';
    L.innerHTML = '<div class="sky"></div><canvas class="g"></canvas><div class="tx"><div class="k">Passenger ' + pad(ME) + '</div><div class="h">has <em>landed.</em></div><div class="s">One small step. Yours is the glowing one.</div></div><button class="skip" type="button">Skip</button>';
    document.body.appendChild(L);
    var g = Ground(L.querySelector('canvas'), .1), t0 = 0, raf = 0, ended = false;
    function end() { if (ended) return; ended = true; try { sessionStorage.setItem('blx-landed', '1') } catch (e) {} L.classList.add('out'); setTimeout(function () { cancelAnimationFrame(raf); L.remove() }, 950) }
    L.querySelector('.skip').onclick = end; addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter') { end(); removeEventListener('keydown', k) } });
    g.size(); addEventListener('resize', g.size);
    requestAnimationFrame(function () { L.classList.add('in') });
    function f(now) { if (!t0) t0 = now; var t = (now - t0) / 1000;
      if (t > 1.0 && g.stamp === 0) { g.stamp = .001; g.puff() } if (g.stamp > 0 && g.stamp < 1) g.stamp = Math.min(1, g.stamp + .06);
      if (t > 1.25) L.classList.add('say'); if (t > 4.6) end();
      g.draw(now); raf = requestAnimationFrame(f) }
    raf = requestAnimationFrame(f);
  }

  /* ---------- B: earthrise ground in the footer ---------- */
  function runB() {
    var foot = document.getElementById('contact'), gw = foot && foot.querySelector('.gwrap'); if (!foot) return;
    var F = document.createElement('div'); F.id = 'st-foot'; F.innerHTML = '<canvas></canvas><div class="cap"><b>' + N + '</b> travelers have walked here. <b>Yours</b> is the glowing one.</div><div class="st-lbl"></div>';
    gw && gw.nextSibling ? foot.insertBefore(F, gw.nextSibling) : foot.appendChild(F);
    var g = Ground(F.querySelector('canvas'), .22, .74), lbl = F.querySelector('.st-lbl'), vis = false, raf = 0, hover = null;
    g.size(); addEventListener('resize', g.size);
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting;
      if (vis && g.stamp === 0 && es[0].intersectionRatio > .6) { setTimeout(function () { g.stamp = .001; g.puff(); F.classList.add('on') }, 500) }
      if (vis && !raf) raf = requestAnimationFrame(f) }, { threshold: [0, .6, 1] }).observe(F);
    F.addEventListener('pointermove', function (e) { var r = F.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = null, bd = 18;
      g.pts.forEach(function (p) { var d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p } }); hover = best });
    F.addEventListener('pointerleave', function () { hover = null });
    function f(now) { if (!vis) { raf = 0; return } if (g.stamp > 0 && g.stamp < 1) g.stamp = Math.min(1, g.stamp + .05); g.draw(now);
      var show = hover || (g.stamp >= 1 ? g.pts.filter(function (p) { return p.me })[0] : null);
      if (show) { lbl.textContent = show.me ? 'You · Passenger ' + pad(show.n) : 'Passenger ' + pad(show.n); lbl.style.left = show.x + 'px'; lbl.style.top = show.y + 'px'; lbl.style.opacity = 1 } else lbl.style.opacity = 0;
      raf = requestAnimationFrame(f) }
  }

  ready(function () {
    if (MODE === 'b') { runB(); return }
    var iv = setInterval(function () { if (visible()) { clearInterval(iv); setTimeout(runA, 350) } }, 200);
  });
})();
