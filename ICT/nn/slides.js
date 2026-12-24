/* OSINT Toolkit — presentation engine
   Navigation (fragments + slides), overview grid, speaker notes, help, fullscreen, hash sync. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var stage = document.getElementById('stage');
  var deck = document.getElementById('deck');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var total = slides.length;

  var ov = document.getElementById('overview');
  var ovGrid = document.getElementById('ovGrid');
  var notes = document.getElementById('notes');
  var notesBody = document.getElementById('notesBody');
  var notesTitle = document.getElementById('notesTitle');
  var notesCount = document.getElementById('notesCount');
  var help = document.getElementById('helpModal');
  var bar = document.getElementById('progressBar');
  var hudNum = document.getElementById('hudNum');
  var hudTotal = document.getElementById('hudTotal');
  var hudTitle = document.getElementById('hudTitle');
  var hudSec = document.getElementById('hudSec');

  var cur = 0, step = 0;
  var ovOpen = false, ovBuilt = false, ovSel = 0, notesOpen = false, helpOpen = false;

  // ---- Fragment model: "g:key" groups share one step; other values = own step.
  var frags = slides.map(function (s) {
    var els = Array.prototype.slice.call(s.querySelectorAll('[data-frag]'));
    var keys = {}, stepOf = [], count = 0;
    els.forEach(function (el, i) {
      var v = el.getAttribute('data-frag');
      var key = v.indexOf('g:') === 0 ? v : '__' + i;
      if (!(key in keys)) { keys[key] = count++; }
      stepOf.push(keys[key]);
    });
    return { els: els, stepOf: stepOf, count: count };
  });
  if (hudTotal) hudTotal.textContent = String(total);

  // ---- Fit 1280x720 stage into any viewport
  function fit() {
    var w = window.innerWidth, h = window.innerHeight;
    var s = Math.min(w / 1280, h / 720);
    stage.style.setProperty('--scale', s.toFixed(4));
  }
  window.addEventListener('resize', fit);
  fit();

  // ---- Hash sync (#slide-7)
  function parseHash() {
    var m = /slide-(\d+)/.exec(location.hash || '');
    if (m) {
      var n = parseInt(m[1], 10) - 1;
      if (n >= 0 && n < total) return n;
    }
    return 0;
  }
  function writeHash() {
    try { history.replaceState(null, '', '#slide-' + (cur + 1)); } catch (e) { }
  }

  // ---- Render
  function render() {
    for (var i = 0; i < total; i++) {
      var active = i === cur;
      slides[i].classList.toggle('active', active);
      slides[i].setAttribute('aria-hidden', active ? 'false' : 'true');
      if (!active) {
        frags[i].els.forEach(function (el) { el.classList.remove('on'); });
      }
    }
    var f = frags[cur];
    f.els.forEach(function (el, i) { el.classList.toggle('on', f.stepOf[i] < step); });

    hudNum.textContent = String(cur + 1).padStart(2, '0');
    hudTitle.textContent = slides[cur].dataset.title || '';
    hudSec.textContent = slides[cur].dataset.sec || '';
    bar.style.width = ((cur + 1) / total * 100).toFixed(2) + '%';
    document.title = (cur + 1) + '/' + total + ' · ' + (slides[cur].dataset.title || 'OSINT Toolkit') + ' — OSINT Toolkit Slides';
    document.body.classList.toggle('has-notes', notesOpen);
    if (notesOpen) fillNotes();
    if (ovOpen) highlightOv();
  }

  function go(i, keepStep) {
    i = Math.max(0, Math.min(total - 1, i));
    cur = i;
    step = keepStep || 0;
    render();
    writeHash();
  }
  function next() {
    var f = frags[cur];
    if (step < f.count) { step++; render(); }
    else if (cur < total - 1) { go(cur + 1); }
  }
  function prev() {
    if (step > 0) { step--; render(); }
    else if (cur > 0) { cur--; step = frags[cur].count; render(); writeHash(); }
  }

  // ---- Notes drawer
  function fillNotes() {
    var n = slides[cur].querySelector('.notes');
    notesTitle.textContent = slides[cur].dataset.title || ('Slide ' + (cur + 1));
    notesCount.textContent = 'Slide ' + (cur + 1) + ' of ' + total;
    notesBody.innerHTML = n ? n.innerHTML : '<p>No speaker notes for this slide.</p>';
    notesBody.scrollTop = 0;
  }
  function toggleNotes(force) {
    notesOpen = (typeof force === 'boolean') ? force : !notesOpen;
    notes.hidden = !notesOpen;
    notes.classList.toggle('open', notesOpen);
    document.body.classList.toggle('has-notes', notesOpen);
    if (notesOpen) { if (ovOpen) toggleOv(false); fillNotes(); }
  }

  // ---- Overview grid (cloned, scaled thumbnails)
  function buildOv() {
    if (ovBuilt) return;
    ovBuilt = true;
    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ov-item';
      b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      var th = document.createElement('div');
      th.className = 'ov-thumb';
      var c = s.cloneNode(true);
      c.removeAttribute('id');
      c.classList.remove('active');
      c.classList.add('ov-clone');
      c.removeAttribute('aria-hidden');
      Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
      Array.prototype.forEach.call(c.querySelectorAll('.notes'), function (el) { el.remove(); });
      th.appendChild(c);
      var lab = document.createElement('div');
      lab.className = 'ov-lab';
      var num = document.createElement('i');
      num.textContent = String(i + 1).padStart(2, '0');
      var t = document.createElement('span');
      t.textContent = s.dataset.title || '';
      lab.appendChild(num); lab.appendChild(t);
      b.appendChild(th); b.appendChild(lab);
      b.addEventListener('click', function () { toggleOv(false); go(i); });
      b.addEventListener('mouseenter', function () { ovSel = i; highlightOv(); });
      ovGrid.appendChild(b);
    });
  }
  function highlightOv() {
    Array.prototype.forEach.call(ovGrid.children, function (el, i) {
      el.classList.toggle('sel', i === ovSel);
      el.classList.toggle('cur', i === cur);
      if (i === ovSel && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }
  function toggleOv(force) {
    ovOpen = (typeof force === 'boolean') ? force : !ovOpen;
    if (ovOpen) { buildOv(); ovSel = cur; if (notesOpen) toggleNotes(false); if (helpOpen) toggleHelp(false); }
    ov.hidden = !ovOpen;
    ov.classList.toggle('open', ovOpen);
    if (ovOpen) highlightOv();
  }

  // ---- Help
  function toggleHelp(force) {
    helpOpen = (typeof force === 'boolean') ? force : !helpOpen;
    if (helpOpen && ovOpen) toggleOv(false);
    help.hidden = !helpOpen;
    help.classList.toggle('open', helpOpen);
  }

  // ---- Fullscreen
  function toggleFs() {
    var el = doc;
    if (!document.fullscreenElement) {
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) { var p = req.call(el); if (p && p.catch) p.catch(function () { }); }
    } else {
      var exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document);
    }
  }
  document.addEventListener('fullscreenchange', function () {
    document.body.classList.toggle('is-fs', !!document.fullscreenElement);
  });

  // ---- UI wiring
  var notesClose = document.getElementById('notesClose');
  if (notesClose) notesClose.addEventListener('click', function () { toggleNotes(false); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-act]'), function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.act;
      if (a === 'prev') prev();
      else if (a === 'next') next();
      else if (a === 'overview') toggleOv();
      else if (a === 'notes') toggleNotes();
      else if (a === 'fs') toggleFs();
      else if (a === 'help') toggleHelp();
      if (b.blur) b.blur();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-close');
      if (t === 'ov') toggleOv(false);
      else if (t === 'help') toggleHelp(false);
      else if (t === 'notes') toggleNotes(false);
    });
  });
  ov.addEventListener('click', function (e) { if (e.target === ov) toggleOv(false); });
  help.addEventListener('click', function (e) { if (e.target === help) toggleHelp(false); });

  // ---- Keyboard
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k === 'Escape') {
      if (helpOpen) { toggleHelp(false); e.preventDefault(); return; }
      if (ovOpen) { toggleOv(false); e.preventDefault(); return; }
      if (notesOpen) { toggleNotes(false); e.preventDefault(); return; }
      return;
    }
    if (k === '?' || (k === '/' && e.shiftKey)) { e.preventDefault(); toggleHelp(); return; }
    if (k === 'o' || k === 'O') { e.preventDefault(); toggleOv(); return; }
    if (k === 'n' || k === 'N') { e.preventDefault(); toggleNotes(); return; }
    if (k === 'f' || k === 'F') { e.preventDefault(); toggleFs(); return; }
    if (helpOpen) return;
    if (ovOpen) {
      if (k === 'ArrowRight' || k === 'ArrowDown' || k === ' ') { e.preventDefault(); ovSel = Math.min(total - 1, ovSel + 1); highlightOv(); }
      else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); ovSel = Math.max(0, ovSel - 1); highlightOv(); }
      else if (k === 'Enter') { e.preventDefault(); toggleOv(false); go(ovSel); }
      else if (k === 'Home') { e.preventDefault(); ovSel = 0; highlightOv(); }
      else if (k === 'End') { e.preventDefault(); ovSel = total - 1; highlightOv(); }
      return;
    }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(total - 1); }
    else if (k === 'p' || k === 'P') { e.preventDefault(); window.print(); }
  });

  // ---- Touch swipe (left/right)
  var tx = 0, ty = 0;
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (helpOpen || ovOpen || notesOpen || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (dx < 0) next(); else prev(); }
  }, { passive: true });

  // ---- Init
  cur = parseHash();
  step = 0;
  render();
  window.addEventListener('hashchange', function () { var n = parseHash(); if (n !== cur) go(n); });
  if (window.matchMedia) {
    // keep print output complete: reveal everything while printing
    window.addEventListener('beforeprint', function () { doc.classList.add('printing'); });
    window.addEventListener('afterprint', function () { doc.classList.remove('printing'); });
  }
})();
