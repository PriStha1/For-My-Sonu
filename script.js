(function(){
  var root = document.getElementById('root');
  if (typeof CONTENT === 'undefined'){
    root.innerHTML = '<p style="padding:2rem;text-align:center">The page could not read content.js. Check it for a missing quote, backtick or comma.</p>';
    return;
  }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var heart = function(){ return '<svg class="ic" aria-hidden="true"><use href="#heart"/></svg>'; };
  var state = CONTENT;
  var answered = false;
  try { answered = sessionStorage.getItem('yes') === '1'; } catch(e){}

  /* ---------- skeleton ---------- */
  root.innerHTML =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="heart" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3 1.7-1.9 3.4-3 5.4-3 3.6 0 5.8 3.7 4.2 7.3C19.5 16.4 12 21 12 21z"/></symbol></svg>' +
    '<main>' +
    '<section id="hero" class="center"></section>' +
    '<section id="moments" class="band"></section>' +
    '<section id="miles" class="miles center"></section>' +
    '<section id="letterSec" class="band"></section>' +
    '<section id="ask" class="ask center"></section>' +
    '</main><footer id="foot"></footer>';
  var fx = document.createElement('canvas'); fx.id = 'fx'; fx.setAttribute('aria-hidden','true'); document.body.appendChild(fx);

  /* ---------- sections ---------- */
  function photoHTML(i, cls){
    var p = state.photos[i];
    if (!p || !p.file) return '';
    return '<figure class="slot ' + cls + '"><div class="photo">' +
      '<img src="' + esc(p.file) + '" alt="' + esc(p.caption || 'A photo of us') + '" loading="lazy">' +
      '<button class="hit" data-act="zoom" data-i="' + i + '" aria-label="View photo larger"></button></div>' +
      (p.caption ? '<figcaption>' + esc(p.caption) + '</figcaption>' : '') + '</figure>';
  }

  function renderHero(){
    $('#hero').innerHTML = '<div class="wrap"><p class="eyebrow">' + esc(state.topLabel) + '</p>' +
      '<h1>For ' + esc(state.to || 'you') + '</h1>' +
      '<p class="lead">' + esc(state.intro) + '</p>' + photoHTML(0, 'cover') + '</div>';
  }

  function renderMoments(){
    var sec = $('#moments'), items = '';
    for (var i = 1; i < state.photos.length; i++) items += photoHTML(i, 'pol');
    if (!items){ sec.hidden = true; return; }
    sec.innerHTML = '<div class="wrap center"><p class="eyebrow">' + esc(state.photosLabel) + '</p><h2>' + esc(state.photosTitle) + '</h2>' +
      '<div class="wall">' + items + '</div></div>';
  }

  function daysFrom(iso){
    if (!iso) return null;
    var d = new Date(iso + 'T00:00:00'); if (isNaN(d)) return null;
    var t = new Date(); t = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return Math.round((d - t) / 864e5);
  }
  function renderMiles(){
    var sec = $('#miles');
    var any = state.cityA || state.cityB || state.miles || state.since || state.next;
    if (!any){ sec.hidden = true; return; }
    var a = state.cityA || '', b = state.cityB || '';
    var stats = '';
    if (state.miles) stats += '<div class="stat"><b>' + esc(state.miles) + '</b><span>miles between us</span></div>';
    var since = daysFrom(state.since);
    if (since !== null && since <= 0) stats += '<div class="stat"><b>' + Math.abs(since).toLocaleString() + '</b><span>days since we met</span></div>';
    var next = daysFrom(state.next);
    if (next !== null && next >= 0) stats += '<div class="stat"><b>' + (next === 0 ? 'Today' : next.toLocaleString()) + '</b><span>' + (next === 0 ? 'I get to see you' : (next === 1 ? 'day until I see you' : 'days until I see you')) + '</span></div>';
    sec.innerHTML = '<div class="wrap"><p class="eyebrow">' + esc(state.distanceLabel) + '</p><h2>' + esc(state.distanceTitle) + '</h2>' +
      '<svg viewBox="0 0 640 230" role="img" aria-label="A heart travelling between ' + esc(a) + ' and ' + esc(b) + '">' +
      '<path d="M90 170 Q320 -30 550 170" fill="none" stroke="var(--rose)" stroke-width="2.5" stroke-dasharray="1 10" stroke-linecap="round"/>' +
      '<circle cx="90" cy="170" r="8" fill="var(--rose)"/><circle cx="550" cy="170" r="8" fill="var(--rose)"/>' +
      '<g id="trav"><use href="#heart" x="-12" y="-12" width="24" height="24" fill="var(--rose)"/></g>' +
      '<text class="svgt" x="90" y="208">' + esc(a) + '</text><text class="svgt" x="550" y="208">' + esc(b) + '</text></svg>' +
      '<div class="stats">' + stats + '</div></div>';
    startTravel();
  }
  var travRAF = 0;
  function startTravel(){
    cancelAnimationFrame(travRAF);
    var g = $('#trav'); if (!g) return;
    function pt(t){ var u = 1 - t; return [u*u*90 + 2*u*t*320 + t*t*550, u*u*170 + 2*u*t*(-30) + t*t*170]; }
    function put(t){ var p = pt(t); g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + (p[1] - 2).toFixed(1) + ')'); }
    if (reduce){ put(.5); return; }
    var t0 = performance.now();
    (function loop(now){
      var k = ((now - t0) / 7000) % 2; var t = k < 1 ? k : 2 - k;
      put(t * t * (3 - 2 * t));
      travRAF = requestAnimationFrame(loop);
    })(t0);
  }

  var dodges = 0, tx = 0, ty = 0;
  var NO_TEXT = state.noButton;
  function renderAsk(){
    var sec = $('#ask');
    var body;
    if (answered){
      body = '<div class="answer"><div class="big">Yes!</div><p>' + esc(state.afterYes).replace(/https?:\/\/[^\s<]+/g, '<a href="$&" target="_blank" rel="noopener">$&</a>') + '</p></div>';
    } else {
      dodges = 0; tx = 0; ty = 0;
      body = '<div class="choices"><button class="btn yes" id="yes" data-act="yes">Yes</button><button class="btn no" id="no" type="button">' + esc(NO_TEXT[0]) + '</button></div>';
    }
    sec.innerHTML = '<div class="wrap"><p class="eyebrow">' + esc(state.questionLabel) + '</p><h2>' + esc(state.question) + '</h2>' + body + '</div>';
    var no = $('#no'); if (!no) return;
    var run = function(e){ if (e && e.type === 'click') e.preventDefault(); dodge(); };
    no.addEventListener('pointerenter', run);
    no.addEventListener('touchstart', run, { passive: true });
    no.addEventListener('click', run);
  }
  function dodge(){
    var no = $('#no'), yes = $('#yes'); if (!no || !yes) return;
    dodges++;
    no.textContent = NO_TEXT[Math.min(dodges, NO_TEXT.length - 1)];
    yes.style.setProperty('--s', Math.min(1 + dodges * 0.07, 1.5).toFixed(2));
    var r = no.getBoundingClientRect(), yr = yes.getBoundingClientRect();
    var best = null;
    for (var n = 0; n < 8; n++){
      var dx = (Math.random() * 2 - 1) * 170, dy = (Math.random() * 2 - 1) * 90;
      var L = Math.min(Math.max(12, r.left + dx), innerWidth - r.width - 12);
      var T = Math.min(Math.max(70, r.top + dy), innerHeight - r.height - 90);
      var clash = !(L + r.width < yr.left - 10 || L > yr.right + 10 || T + r.height < yr.top - 10 || T > yr.bottom + 10);
      best = [L - r.left, T - r.top];
      if (!clash && Math.hypot(best[0], best[1]) > 60) break;
    }
    tx += best[0]; ty += best[1];
    no.style.translate = tx + 'px ' + ty + 'px';
  }

  function renderLetter(){
    var sec = $('#letterSec');
    if (!state.letter.trim()){ sec.hidden = true; return; }
    sec.innerHTML = '<div class="wrap"><div class="paper"><span class="stamp">' + heart() + '</span>' +
      '<div class="letter-body">' + esc(state.letter) + '</div>' +
      (state.from ? '<p class="sign">' + esc(state.from) + '</p>' : '') + '</div></div>';
  }

  function renderFoot(){
    $('#foot').innerHTML = heart() + ' ' + (state.from ? 'Made with love by ' + esc(state.from) : 'Made with love');
  }

  /* ---------- gate ---------- */
  function mountGate(){
    if ($('.gate')) return;
    var g = document.createElement('button');
    g.className = 'gate'; g.type = 'button'; g.setAttribute('aria-label', 'Open your letter');
    g.innerHTML = '<div class="env"><div class="env-back"></div><div class="env-card">For ' + esc(state.to || 'you') + '</div><div class="env-front"></div><div class="env-flap"></div><span class="seal">' + heart() + '</span></div><small>Tap to open</small>';
    document.body.appendChild(g); document.body.classList.add('locked');
    g.addEventListener('click', function(){
      $('.env', g).classList.add('open');
      setTimeout(function(){
        g.classList.add('gone'); document.body.classList.remove('locked');
        window.scrollTo(0, 0); burst(innerWidth / 2, innerHeight * 0.4, 26);
        setTimeout(function(){ g.remove(); }, 900);
      }, reduce ? 60 : 1500);
    }, { once: true });
    g.focus();
  }
  /* ---------- background music ---------- */
  var music = new Audio(state.music);
  music.loop = true; music.preload = 'auto'; music.volume = state.volume;
  var musicOff = false;     // true once she pauses it herself
  var mbtn = document.createElement('button');
  mbtn.type = 'button'; mbtn.className = 'music off'; mbtn.textContent = '\u266B';
  mbtn.setAttribute('aria-label', 'Play music');
  document.body.appendChild(mbtn);
  function playMusic(){ var p = music.play(); if (p && p.catch) p.catch(function(){}); }
  function showMusic(){
    mbtn.classList.toggle('off', music.paused);
    mbtn.setAttribute('aria-label', music.paused ? 'Play music' : 'Pause music');
  }
  music.addEventListener('play', showMusic);
  music.addEventListener('pause', showMusic);
  music.addEventListener('error', function(){ mbtn.hidden = true; });
  mbtn.addEventListener('click', function(){
    if (music.paused){ musicOff = false; playMusic(); } else { musicOff = true; music.pause(); }
  });
  // Browsers usually block sound until the first tap or key press, so try again then.
  function unlockMusic(e){ if (!musicOff && music.paused && e.target !== mbtn) playMusic(); }
  document.addEventListener('click', unlockMusic, true);
  document.addEventListener('keydown', unlockMusic, true);
  playMusic();

  /* ---------- hearts ---------- */
  var ctx = fx.getContext('2d'), W = 0, H = 0, DPR = 1;
  var HEART = new Path2D('M12 21s-7.5-4.6-9.6-9.2C.8 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3 1.7-1.9 3.4-3 5.4-3 3.6 0 5.8 3.7 4.2 7.3C19.5 16.4 12 21 12 21z');
  var amb = [], parts = [];
  function size(){ DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; fx.width = W * DPR; fx.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  function tok(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#c2123f'; }
  function palette(){ return [tok('--rose'), tok('--blush'), '#FF4D7A', '#FFB3C7']; }
  function newAmb(y){ var c = palette(); return { x: Math.random() * W, y: y, s: 10 + Math.random() * 16, vy: .2 + Math.random() * .45, ph: Math.random() * 6.28, a: .14 + Math.random() * .2, c: c[Math.floor(Math.random() * c.length)], r: (Math.random() - .5) * .6 }; }
  function burst(x, y, n){
    if (reduce) return;
    var c = palette();
    for (var i = 0; i < n; i++){
      var ang = Math.random() * 6.28, sp = 4 + Math.random() * 8;
      parts.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 4, s: 12 + Math.random() * 18, r: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 0, max: 110 + Math.random() * 60, c: c[Math.floor(Math.random() * c.length)] });
    }
  }
  function drawHeart(x, y, s, r, col, a){
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.translate(x, y); ctx.rotate(r); ctx.scale(s / 24, s / 24); ctx.translate(-12, -12); ctx.fill(HEART); ctx.restore();
  }
  function frame(now){
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < amb.length; i++){
      var h = amb[i]; h.y -= h.vy; h.ph += .012;
      if (h.y < -30) amb[i] = newAmb(H + 30);
      drawHeart(h.x + Math.sin(h.ph) * 22, h.y, h.s, h.r + Math.sin(h.ph) * .2, h.c, h.a);
    }
    for (var j = parts.length - 1; j >= 0; j--){
      var p = parts[j]; p.life++; p.vy += .19; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      var k = p.life / p.max; if (k >= 1){ parts.splice(j, 1); continue; }
      drawHeart(p.x, p.y, p.s, p.r, p.c, 1 - k * k);
    }
    requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', size);
  if (!reduce){ for (var n = 0; n < 20; n++) amb.push(newAmb(Math.random() * H)); requestAnimationFrame(frame); }

  /* ---------- lightbox ---------- */
  function zoom(i){
    var p = state.photos[i]; if (!p.file) return;
    var lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Photo');
    var im = document.createElement('img'); im.src = p.file; im.alt = p.caption || 'A photo of us';
    lb.appendChild(im); document.body.appendChild(lb);
    var close = function(){ lb.remove(); document.removeEventListener('keydown', key); };
    var key = function(e){ if (e.key === 'Escape') close(); };
    lb.addEventListener('click', close); document.addEventListener('keydown', key);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'zoom') zoom(+b.dataset.i);
    else if (b.dataset.act === 'yes') sayYes(b);
  });
  function sayYes(btn){
    var r = btn.getBoundingClientRect();
    answered = true; try { sessionStorage.setItem('yes', '1'); } catch(e){}
    burst(r.left + r.width / 2, r.top + r.height / 2, 90);
    renderAsk();
    setTimeout(function(){ burst(innerWidth * .25, innerHeight * .5, 40); burst(innerWidth * .75, innerHeight * .5, 40); }, 350);
  }


  /* ---------- start ---------- */
  renderHero(); renderMoments(); renderMiles(); renderLetter(); renderAsk(); renderFoot();
  if (!answered) mountGate();
})();
