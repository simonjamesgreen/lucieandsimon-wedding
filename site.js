(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Critical styles (self-sufficient for pages without style.css) ── */
  var css = document.createElement('style');
  css.textContent =
    '#scroll-progress{position:fixed;top:0;left:0;right:0;height:2px;background:#A8834B;transform:scaleX(0);transform-origin:left;z-index:300;pointer-events:none;}' +
    'body.page-enter{opacity:0;}body.page-enter-active{opacity:1;transition:opacity .45s ease;}body.page-exit{opacity:0;transition:opacity .26s ease;}' +
    '#lightbox{position:fixed;inset:0;background:rgba(20,18,14,.94);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .3s ease;z-index:400;cursor:zoom-out;}' +
    '#lightbox.open{opacity:1;pointer-events:auto;}' +
    '#lightbox img{max-width:min(92vw,1100px);max-height:88vh;border:1px solid rgba(168,131,75,.5);padding:10px;background:#F7F4EC;transform:scale(.96);transition:transform .3s cubic-bezier(.2,.6,.2,1);}' +
    '#lightbox.open img{transform:scale(1);}' +
    '#lb-close{position:absolute;top:20px;right:28px;font-weight:300;font-size:34px;color:#F7F4EC;cursor:pointer;line-height:1;font-family:sans-serif;}' +
    '::-webkit-scrollbar{width:10px;height:10px;}' +
    '::-webkit-scrollbar-track{background:#F7F4EC;}' +
    '::-webkit-scrollbar-thumb{background:#A8834B;border:2px solid #F7F4EC;border-radius:6px;}' +
    '::-webkit-scrollbar-thumb:hover{background:#8A6B39;}' +
    'html{scrollbar-color:#A8834B #F7F4EC;scrollbar-width:thin;}' +
    '#brass-cursor{position:fixed;width:22px;height:22px;border:1px solid #A8834B;border-radius:50%;pointer-events:none;z-index:500;transform:translate(-50%,-50%);transition:width .25s,height .25s,background .25s,opacity .25s;opacity:0;}' +
    '#brass-cursor.on{opacity:1;}' +
    '#brass-cursor.hover{width:38px;height:38px;background:rgba(168,131,75,.12);}' +
    '#chapter-mark{position:fixed;bottom:18px;right:22px;font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-size:12px;color:rgba(29,27,22,.35);z-index:90;letter-spacing:.06em;pointer-events:none;}' +
    '@media (max-width:760px){#chapter-mark{display:none;}}';
  document.head.appendChild(css);

  /* ── Custom brass cursor (desktop, fine-pointer only) ── */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    var cur = document.createElement('div');
    cur.id = 'brass-cursor';
    document.body.appendChild(cur);
    var curOn = false;
    document.addEventListener('mousemove', function(e){
      if (!curOn) { cur.classList.add('on'); curOn = true; }
      cur.style.left = e.clientX + 'px';
      cur.style.top = e.clientY + 'px';
    });
    document.addEventListener('mouseover', function(e){
      cur.classList.toggle('hover', !!e.target.closest('a, button, .btn, input, textarea, .hotel-card, .nav-links a'));
    });
    document.addEventListener('mouseleave', function(){ cur.classList.remove('on'); curOn = false; });
  }

  /* ── Chapter mark: page position, like a printed book ── */
  var CHAPTERS = { '/': 'I', '/our-story': 'II', '/the-day': 'III', '/travel': 'IV',
    '/accommodation': 'V', '/weekend': 'VI', '/rsvp': 'VII', '/photos': 'VIII', '/faqs': 'IX' };
  var path = location.pathname.replace(/\/$/, '') || '/';
  var num = CHAPTERS[path];
  if (num) {
    var ch = document.createElement('div');
    ch.id = 'chapter-mark';
    ch.textContent = num + ' / IX';
    document.body.appendChild(ch);
  }

  /* ── Evening mode: quietly shifts to the dark palette after 7pm local time ── */
  var hr = new Date().getHours();
  if ((hr >= 19 || hr < 5) && !sessionStorage.getItem('ls_evening_dismissed')) {
    var eve = document.createElement('style');
    eve.id = 'evening-mode';
    eve.textContent =
      ':root{--ivory:#12201B!important;--ink:#F2EFE6!important;--ink-dim:rgba(242,239,230,.8)!important;--brass-ink:#D9BE8C!important;' +
      '--brass:#D9BE8C!important;--brass-line:rgba(217,190,140,.5)!important;--brass-faint:rgba(217,190,140,.2)!important;}' +
      'body::before{opacity:.05!important;}' +
      '.nav{background:linear-gradient(to bottom,#12201B 60%,rgba(18,32,27,0))!important;}' +
      '.nav.scrolled{background:rgba(18,32,27,.9)!important;}' +
      '.topnav{background:linear-gradient(to bottom,#12201B 72%,rgba(18,32,27,0))!important;}' +
      '#event-strip{background:#0B1511!important;color:#F2EFE6!important;}' +
      '#event-strip .es-link{color:#D9BE8C!important;border-bottom-color:rgba(217,190,140,.6)!important;}';
    document.head.appendChild(eve);

    // Externally-referenced SVGs (the seal) can't inherit page CSS variables —
    // swap to a matching dark variant so the monogram stays legible.
    document.querySelectorAll('img[src="/images/wax-seal.svg"]').forEach(function(img){
      img.src = '/images/wax-seal-dark.svg';
    });
  }

  /* ── Live event strip: one persistent thread across every page ── */
  (function(){
    var WEDDING_START = new Date('2027-06-26T00:00:00+01:00');
    var DAY_END = new Date('2027-06-27T02:00:00+01:00');
    var REVEAL_AT = new Date('2027-06-27T09:00:00+01:00');
    var n = LS_NOW();
    var SCHEDULE = LS_SCHEDULE;

    var text = null, href = '/the-day';

    if (n < WEDDING_START) {
      var days = Math.ceil((WEDDING_START - n) / 864e5);
      var replied = false; try { replied = !!localStorage.getItem('ls_rsvp_sent'); } catch(e){}
      text = days + ' day' + (days===1?'':'s') + ' to go &middot; ' +
        (replied ? 'You&rsquo;ve replied &#10003;' : (n < new Date('2027-04-02T00:00:00+01:00') ? '<span class="es-link">RSVP by 1 April</span>' : '<span class="es-link">RSVP</span>'));
      href = '/rsvp';
    } else if (n < DAY_END) {
      var current = null;
      for (var i = 0; i < SCHEDULE.length; i++) {
        if (n >= new Date(SCHEDULE[i][0])) current = SCHEDULE[i][1];
      }
      text = (current ? 'Now: ' + current.replace('&', '&amp;') : (LS_EVE ? 'See you from 7:30pm' : 'It&rsquo;s today! Ceremony at 12 noon')) + ' &middot; Full schedule';
      href = '/the-day';
    } else if (n < REVEAL_AT) {
      text = 'The reveal is almost here &middot; Add your last photos';
      href = '/photos';
    }

    if (text) {
      var strip = document.createElement('div');
      strip.id = 'event-strip';
      strip.innerHTML = text;
      strip.addEventListener('click', function(){ window.location.href = href; });
      document.body.insertBefore(strip, document.body.firstChild);
      document.body.classList.add('has-strip');
    }
  })();

  /* ── On the day: the homepage becomes a "what's happening now" page ── */
  (function(){
    var el = document.getElementById('today');
    if (!el) return;
    var from = new Date('2027-06-26T00:00:00+01:00'), to = new Date('2027-06-27T02:00:00+01:00');
    if (LS_NOW() < from || LS_NOW() >= to) return;
    document.documentElement.classList.add('wedding-day');
    document.title = 'Today! \u00b7 Lucie & Simon';
    el.hidden = false;
    function time(iso){ return new Date(iso).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Europe/London' }).replace(/\s/g, ''); }
    function safe(t){ return t.replace(/&/g, '&amp;'); }
    function draw(){
      var n = LS_NOW(), cur = null, next = null;
      LS_SCHEDULE.forEach(function(x){ if (n >= new Date(x[0])) cur = x; else if (!next) next = x; });
      document.getElementById('td-now').innerHTML = cur ? '<span>Happening now</span>' + safe(cur[1]) : '<span>It\u2019s today</span>' + (LS_EVE ? 'See you this evening' : 'See you at the church');
      document.getElementById('td-next').innerHTML = next ? 'Next, at ' + time(next[0]) + ': ' + safe(next[1]) : 'Thank you for celebrating with us';
      document.getElementById('td-church').hidden = LS_EVE || n >= new Date('2027-06-26T13:30:00+01:00');
    }
    draw(); setInterval(draw, 30000);
  })();

  /* ── Scroll progress bar ── */
  var bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.appendChild(bar);
  function progress(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? h.scrollTop / max : 0) + ')';
  }
  document.addEventListener('scroll', progress, { passive: true });
  progress();

  /* ── Phone and tablet: a menu button on the left, RSVP on the right, full-screen menu ── */
  var bar0 = document.querySelector('.nav, .topnav');
  if (bar0) {
    var home = bar0.classList.contains('topnav');
    if (path !== '/rsvp') {
      var pill = document.createElement('a');
      pill.className = 'nav-rsvp'; pill.href = '/rsvp'; pill.textContent = 'RSVP';
      bar0.appendChild(pill);
    }
    var mb = document.createElement('button');
    mb.type = 'button'; mb.className = 'menu-btn';
    mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-controls', 'site-menu');
    mb.innerHTML = '<span class="mb-lines" aria-hidden="true"><i></i><i></i></span>Menu';
    bar0.insertBefore(mb, bar0.firstChild);

    var ITEMS = [['/', 'Home'], ['/our-story', 'Our Story'], ['/the-day', LS_EVE ? 'The Evening' : 'The Day'], ['/travel', 'Travel'],
      ['/accommodation', 'Where to Stay'], ['/weekend', 'The Weekend'], ['/photos', 'Photos'], ['/faqs', 'FAQs']];
    var mm = document.createElement('div');
    mm.id = 'site-menu'; mm.hidden = true;
    mm.setAttribute('role', 'dialog'); mm.setAttribute('aria-modal', 'true'); mm.setAttribute('aria-label', 'Menu');
    mm.innerHTML = '<button type="button" class="menu-close" aria-label="Close menu">Close <span aria-hidden="true">&times;</span></button>' +
      '<nav>' + ITEMS.map(function(i){ return '<a href="' + i[0] + '"' + (i[0] === path ? ' aria-current="page"' : '') + '>' + i[1] + '</a>'; }).join('') + '</nav>' +
      '<a class="mm-rsvp" href="/rsvp">RSVP</a>';
    document.body.appendChild(mm);
    var openMenu = function(on){
      mm.hidden = !on; mb.setAttribute('aria-expanded', String(on));
      document.body.style.overflow = on ? 'hidden' : '';
      (on ? mm.querySelector('.menu-close') : mb).focus({ preventScroll: true });
    };
    mb.addEventListener('click', function(){ openMenu(true); });
    mm.querySelector('.menu-close').addEventListener('click', function(){ openMenu(false); });
    document.addEventListener('keydown', function(e){
      if (mm.hidden) return;
      if (e.key === 'Escape') openMenu(false);
      if (e.key === 'Tab') {
        var f = mm.querySelectorAll('a, button'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('pageshow', function(e){ if (e.persisted && !mm.hidden) openMenu(false); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function(e){ if (e.matches && !mm.hidden) openMenu(false); });
  }

  /* ── RSVP everywhere: a filled button in the menu, and a "replied" state once sent ── */
  function rsvpState(){
    var replied = false; try { replied = !!localStorage.getItem('ls_rsvp_sent'); } catch(e){}
    document.documentElement.classList.toggle('rsvp-replied', replied);
    document.querySelectorAll('.nav-links a[href="/rsvp"], .topnav > a[href="/rsvp"]:not(.nav-rsvp)').forEach(function(a){
      a.classList.add('menu-rsvp');
      a.innerHTML = replied ? 'RSVP &#10003;' : 'RSVP';
    });
    var p = document.querySelector('.nav-rsvp');
    if (p) { p.innerHTML = replied ? 'Replied &#10003;' : 'RSVP'; p.setAttribute('aria-label', replied ? 'You have replied. View or change your RSVP' : 'RSVP'); }
    var hero = document.querySelector('main.page a.rsvp[href="/rsvp"]');
    if (hero) hero.innerHTML = replied ? 'Your RSVP &#10003;' : 'RSVP';
    var mr = document.querySelector('.mm-rsvp');
    if (mr) mr.innerHTML = replied ? 'You&rsquo;ve replied &#10003;' : 'RSVP';
    var card = document.querySelector('.plan-card[href="/rsvp"] .pc-t');
    if (card && replied) card.textContent = 'You\u2019ve replied. Change it any time.';
  }
  rsvpState();
  document.addEventListener('rsvp-sent', rsvpState);
  /* ── Nav scroll state ── */
  var nav = document.querySelector('.nav');
  if (nav) {
    function navState(){ nav.classList.toggle('scrolled', window.scrollY > 24); }
    document.addEventListener('scroll', navState, { passive: true });
    navState();
  }

  /* ── Page cross-fade transitions ── */
  if (!reduced) {
    document.body.classList.add('page-enter');
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ document.body.classList.add('page-enter-active'); });
    });
    document.addEventListener('click', function(e){
      var a = e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (a.target === '_blank' || href.startsWith('#') || href.startsWith('http') ||
          href.startsWith('mailto:') || href.startsWith('tel:') || href.endsWith('.ics') || a.hasAttribute('download') ||
          e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      document.body.classList.add('page-exit');
      setTimeout(function(){ window.location.href = href; }, 260);
    });
    window.addEventListener('pageshow', function(e){
      if (e.persisted) document.body.classList.remove('page-exit');
    });
  }

  /* ── Lightbox (all framed photos + photo wall) ── */
  var lb = document.createElement('div');
  lb.id = 'lightbox';
  lb.innerHTML = '<img alt=""><span id="lb-close" aria-label="Close">&times;</span>';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector('img');

  document.addEventListener('click', function(e){
    var img = e.target.closest('.photo-pair img, .photo-full img, .gallery img');
    if (!img) return;
    lbImg.src = img.src;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  });

  function closeLb(){
    lb.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function(){ lbImg.src = ''; }, 300);
  }
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeLb(); });
})();
