/* Home page behaviour — vanilla port of the logic class of Main.dc.html (same data, same timings). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = '/assets/img/';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var T = {
    icon: { label: 'icon', per: 2, path: 'Assets/UI/Icons/' },
    texture: { label: 'texture', per: 2, path: 'Assets/Generated/Textures/' },
    '3d': { label: '3D model', per: 5, path: 'Assets/Props/' },
    terrain: { label: 'terrain', per: 0, path: 'Assets/Terrains/' },
    script: { label: 'C# script', per: 1, path: 'Assets/Scripts/' },
    menu: { label: 'menu', per: 1, path: 'Assets/UI/Menus/' }
  };
  var S = { type: 'icon', variants: 4, editing: false, ti: 0, tc: 0, tdel: false, step: 1, auto: true, stop: 1, tick: 0 };
  var ideas = ['a round healing potion, red liquid, cork stopper', 'mossy castle wall, tileable', 'a wooden supply crate with iron corners', 'pause menu with resume, options and quit', 'a door that opens when the player is near'];

  function renderPrompt() {
    var t = T[S.type];
    var multi = S.type === 'icon' || S.type === 'texture' || S.type === '3d';
    var v = multi ? S.variants : 1;
    var c = t.per * v;
    $$('[data-type]').forEach(function (b) { var on = b.getAttribute('data-type') === S.type; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    $$('[data-v]').forEach(function (b) { var on = +b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    $('[data-type-label]').textContent = t.label;
    $('[data-unity-path]').textContent = t.path;
    $('[data-cost]').textContent = c === 0 ? 'free' : c + ' cr.';
  }
  $$('[data-type]').forEach(function (b) { b.addEventListener('click', function () { S.type = b.getAttribute('data-type'); renderPrompt(); }); });
  $$('[data-v]').forEach(function (b) { b.addEventListener('click', function () { S.variants = +b.getAttribute('data-v'); renderPrompt(); }); });

  var typingBtn = $('[data-typing]'), typed = $('[data-typed]'), ta = $('#hero-prompt');
  typingBtn.addEventListener('click', function () { S.editing = true; typingBtn.hidden = true; ta.hidden = false; ta.focus(); });
  if (!reduce) setInterval(function () {
    if (S.editing) return;
    var full = ideas[S.ti];
    if (!S.tdel) {
      if (S.tc < full.length) { S.tc++; typed.textContent = full.slice(0, S.tc); }
      else if (S.tc < full.length + 28) S.tc++;
      else { S.tdel = true; S.tc = full.length; }
    } else {
      if (S.tc > 0) { S.tc = Math.max(0, S.tc - 2); typed.textContent = full.slice(0, S.tc); }
      else { S.tdel = false; S.tc = 0; S.ti = (S.ti + 1) % ideas.length; }
    }
  }, 60); else typed.textContent = ideas[0];

  // Belts
  var A = [
    ['ico-potion', 'ICO_Potion', 'Assets/UI/Icons/', '.png', true], ['t-stone', 'T_Stone', 'Assets/Generated/Textures/', '.png', true],
    ['sm-crate', 'SM_Crate', 'Assets/Props/', '.fbx', false], ['ico-gem', 'ICO_Gem', 'Assets/UI/Icons/', '.png', true],
    ['t-wallmoss', 'T_WallMoss', 'Assets/Generated/Textures/', '.png', false], ['sm-chest', 'SM_Chest', 'Assets/Props/', '.fbx', true],
    ['ico-sword', 'ICO_Sword', 'Assets/UI/Icons/', '.png', true], ['t-wood', 'T_Wood', 'Assets/Generated/Textures/', '.png', true],
    ['sm-barrel', 'SM_Barrel', 'Assets/Props/', '.fbx', false], ['tr-north', 'TR_North', 'Assets/Terrains/', '.asset', true],
    ['ico-apple', 'ICO_Apple', 'Assets/UI/Icons/', '.png', true], ['t-lava', 'T_Lava', 'Assets/Generated/Textures/', '.png', false],
    ['sm-mushroom', 'SM_Mushroom', 'Assets/Props/', '.fbx', true], ['ico-coin', 'ICO_Coin', 'Assets/UI/Icons/', '.png', true],
    ['t-sand', 'T_Sand', 'Assets/Generated/Textures/', '.png', true], ['t-stone-n', 'T_Stone_N', 'Assets/Generated/Textures/', '.png', false]
  ];
  var belt = A.concat(A).map(function (a, i) {
    return '<div class="tile" style="width: 150px; height: 150px; flex: none"' + (i >= A.length ? ' aria-hidden="true"' : '') + '><img src="' + IMG + a[0] + '.png" alt="' + (i >= A.length ? '' : a[1]) + '" width="150" height="150" loading="lazy"><span class="tag">' + a[1] + '</span>' + (a[4] ? '<span class="ping" style="position: absolute; right: 8px; top: 8px"></span>' : '') + '</div>';
  }).join('');
  $('[data-belt]').innerHTML = belt;
  var rev = A.slice().reverse();
  $('[data-belt2]').innerHTML = rev.concat(rev).map(function (a) {
    return '<div class="box" style="display: flex; align-items: center; gap: 10px; flex: none; padding: 8px 14px 8px 8px; box-shadow: 4px 4px 0 #050506"><img src="' + IMG + a[0] + '.png" alt="" width="28" height="28" loading="lazy" style="width: 28px; height: 28px; border: 2px solid #26272C; image-rendering: pixelated"><span class="mono" style="font-size: 11.5px; color: #A9A9AF; white-space: nowrap">' + a[2] + a[1] + a[3] + '</span><span class="g mono" style="font-size: 11px">OK</span></div>';
  }).join('');

  // Stat counters
  var counters = $$('[data-count]');
  if (!reduce) { var p = 0; counters.forEach(function (c) { c.textContent = '0'; }); var ci = setInterval(function () { p = Math.min(1, p + 0.05); counters.forEach(function (c) { c.textContent = Math.round(+c.getAttribute('data-count') * p); }); if (p >= 1) clearInterval(ci); }, 40); }

  // Watch steps
  var chats = ['', 'loot icons for a survival game: food, potions, coins, a chest', 'loot icons for a survival game: food, potions, coins, a chest', 'make the crate and the barrel match my icons', 'send everything to my Unity project'];
  var loot = ['ico-potion', 'ico-apple', 'ico-loot', 'sm-mushroom', 'ico-coin', 'ico-gem', 'ico-sword', 'sm-chest'];
  $('[data-loot]').innerHTML = loot.map(function (id, i) { return '<div class="tile pop" style="aspect-ratio: 1; animation-delay: ' + (i * 0.08).toFixed(2) + 's"><img src="' + IMG + id + '.png" alt="Variant ' + (i + 1) + '" loading="lazy"><span class="tag">0' + (i + 1) + '</span></div>'; }).join('');
  var sent = [['ico-potion', 'Assets/UI/Icons/ICO_Potion.png'], ['ico-apple', 'Assets/UI/Icons/ICO_Apple.png'], ['t-stone', 'Assets/Generated/Textures/T_Stone.png'], ['sm-crate', 'Assets/Props/SM_Crate.fbx'], ['sm-barrel', 'Assets/Props/SM_Barrel.fbx'], ['t-wood', 'Assets/Generated/Textures/T_Wood.png']];
  $('[data-sent]').innerHTML = sent.map(function (f, i) { return '<div class="row pop" style="animation-delay: ' + (i * 0.1).toFixed(2) + 's"><div style="display: flex; align-items: center; gap: 12px; min-width: 0"><img src="' + IMG + f[0] + '.png" alt="" width="32" height="32" loading="lazy" style="width: 32px; height: 32px; border: 2px solid #26272C; image-rendering: pixelated; flex: none"><span class="mono" style="font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">' + f[1] + '</span></div><span class="mono g" style="font-size: 11.5px; white-space: nowrap">free</span></div>'; }).join('');

  function renderStep() {
    $$('[data-step]').forEach(function (b) {
      var on = +b.getAttribute('data-step') === S.step;
      b.classList.toggle('on', on); b.classList.toggle('auto', on && S.auto); b.setAttribute('aria-selected', String(on));
      var pr = b.querySelector('.ptab-prog'); if (pr) { pr.style.animation = 'none'; void pr.offsetWidth; pr.style.animation = ''; }
    });
    $$('[data-show]').forEach(function (d) {
      var show = +d.getAttribute('data-show') === S.step; d.hidden = !show;
      if (show) $$('.pop', d).forEach(function (e) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
    });
    $('[data-chat]').textContent = chats[S.step];
  }
  $$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { S.step = +b.getAttribute('data-step'); S.auto = false; renderStep(); }); });
  setInterval(function () { if (S.auto && !reduce) { S.step = S.step % 4 + 1; renderStep(); } }, 4500);
  renderStep();

  // Sound wave
  var wave = $('[data-wave]');
  function renderWave() {
    var h = '';
    for (var i = 0; i < 40; i++) {
      var v = 16 + Math.round(Math.abs(Math.sin(i * 0.55 + S.tick * 0.7) * Math.cos(i * 0.21 - S.tick * 0.3)) * 80);
      h += '<span style="flex: 1; height: ' + v + '%; background: ' + (i < 16 ? '#3ECF8E' : '#26272C') + '"></span>';
    }
    wave.innerHTML = h;
  }
  renderWave(); if (!reduce) setInterval(function () { S.tick++; renderWave(); }, 260);

  // Price slider
  var STOPS = [
    ['C# script', '1', 'credit', 'a door that opens when the player is near', '→ Assets/Scripts/DoorTrigger.cs', 'cheapest'],
    ['Icon', '2', 'credits', 'a red healing potion icon', '→ Assets/UI/Icons/ICO_Potion.png', 'per variant'],
    ['Texture', '2', 'credits', 'mossy castle wall, tileable', '→ Assets/Generated/Textures/T_WallMoss.png', 'with normal map'],
    ['3D', '5', 'credits', 'a wooden crate with iron corners', '→ Assets/Props/SM_Crate.fbx', 'prototype'],
    ['3D HD', '50', 'credits', 'the hero sword, ready to ship', '→ Assets/Props/SM_HeroSword.fbx', 'Pro & Ultra'],
    ['Terrain', 'free', '', 'a mountain valley with erosion', '→ Assets/Terrains/TR_North.asset', 'still free']
  ];
  var stopsEl = $('[data-stops]');
  STOPS.forEach(function (x, i) {
    var b = document.createElement('button'); b.className = 'stop'; b.type = 'button';
    b.innerHTML = '<span aria-hidden="true" class="knob"></span>' + x[0];
    b.addEventListener('click', function () { S.stop = i; renderStops(); });
    stopsEl.appendChild(b);
  });
  function renderStops() {
    $$('.stop', stopsEl).forEach(function (b, i) {
      b.classList.toggle('on', S.stop === i); b.setAttribute('aria-pressed', String(S.stop === i));
      var k = b.querySelector('.knob'); k.style.background = S.stop >= i ? '#3ECF8E' : '#26272C'; k.style.boxShadow = '0 0 0 2px ' + (S.stop === i ? '#3ECF8E' : 'transparent');
    });
    var cur = STOPS[S.stop];
    $('[data-track]').style.width = (S.stop / (STOPS.length - 1) * 88) + '%';
    $('[data-example]').textContent = '"' + cur[3] + '"';
    $('[data-example-note]').textContent = cur[4];
    $('[data-stamp]').textContent = cur[5];
    var big = $('[data-big]'); big.textContent = cur[1]; big.style.fontSize = cur[1] === 'free' ? '40px' : '76px';
    $('[data-big-unit]').textContent = cur[2];
    [big, $('[data-example]')].forEach(function (e) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
  }
  renderStops();

  // Billing toggle
  $$('[data-period]').forEach(function (b) {
    b.addEventListener('click', function () {
      var y = b.getAttribute('data-period') === 'yearly';
      $$('[data-period]').forEach(function (x) { var on = (x.getAttribute('data-period') === 'yearly') === y; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      $('[data-price-pro]').textContent = y ? '209 €' : '19.99 €';
      $('[data-price-ultra]').textContent = y ? '629 €' : '59.99 €';
      $$('[data-period-label]').forEach(function (e) { e.textContent = y ? ' / year' : ' / month'; });
      $$('[data-plan-link]').forEach(function (a) { a.href = '/pricing?plan=' + a.getAttribute('data-plan-link') + (y ? '&period=yearly' : ''); });
    });
  });

  // FAQ accordion (one open at a time, as on the design)
  var faqs = $$('[data-faq] .faq');
  faqs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wasOpen = btn.getAttribute('aria-expanded') === 'true';
      faqs.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); o.lastElementChild.textContent = '+'; document.getElementById(o.getAttribute('aria-controls')).hidden = true; });
      if (!wasOpen) { btn.setAttribute('aria-expanded', 'true'); btn.lastElementChild.textContent = '−'; document.getElementById(btn.getAttribute('aria-controls')).hidden = false; }
    });
  });

  // Pixel aurora (WebGL, quantised to cells + ordered dither) — identical shader to the design
  (function startAurora() {
    var cv = document.getElementById('pf-aurora'); if (!cv || reduce) return;
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
    var VS = 'attribute vec2 position; void main(){ gl_Position = vec4(position, 0.0, 1.0); }';
    var FS = 'precision highp float;\nuniform float uTime; uniform float uAmplitude; uniform float uBlend; uniform vec2 uRes; uniform float uPx;\nuniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;\n' +
      'vec3 permute(vec3 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }\n' +
      'float snoise(vec2 v){ const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439); vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx); vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0); vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0); vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)); vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m = m * m; m = m * m; vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox; m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h); vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw; return 130.0 * dot(m, g); }\n' +
      'float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }\nfloat bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }\n' +
      'void main(){ vec2 cell = floor(gl_FragCoord.xy / uPx); vec2 uv = (cell + 0.5) * uPx / uRes; float height = snoise(vec2(uv.x * 2.0 + uTime * 0.12, uTime * 0.22)) * 0.5 * uAmplitude; height = exp(height); height = uv.y * 2.0 - height + 0.2; float intensity = 0.6 * height; float a = smoothstep(0.2 - uBlend * 0.5, 0.2 + uBlend * 0.5, intensity); float lv = clamp(a * 3.0 + (bayer4(cell) - 0.5) * 0.9, 0.0, 2.999); vec3 col = vec3(0.0); float al = 0.0; if (lv >= 1.0) { col = uC1; al = 0.85; } if (lv >= 2.0) { col = uC2; al = 1.0; } gl_FragColor = vec4(col * al, al); }\n';
    function mk(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram(); gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'position'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = function (n) { return gl.getUniformLocation(prog, n); };
    var uT = U('uTime'), uR = U('uRes'), uP = U('uPx');
    var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };
    gl.uniform3fv(U('uC1'), hex('#1E8F5E')); gl.uniform3fv(U('uC2'), hex('#3ECF8E'));
    gl.uniform1f(U('uAmplitude'), 1.3); gl.uniform1f(U('uBlend'), 0.4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function resize() { var dpr = Math.min(window.devicePixelRatio || 1, 2); var w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.uniform2f(uR, w, h); gl.uniform1f(uP, 8 * dpr); }
    resize(); window.addEventListener('resize', resize);
    var t0 = performance.now();
    (function frame() { requestAnimationFrame(frame); gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); })();
  })();
})();
