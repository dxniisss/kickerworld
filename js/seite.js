(function () {
  'use strict';
  var $ = function (s, w) { return (w || document).querySelector(s); };
  var $$ = function (s, w) { return Array.prototype.slice.call((w || document).querySelectorAll(s)); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Kommt man über „Zurück“ wieder, stellt der Browser die Eingaben her. Dann rechnet alles neu */
  var wieder = function (f) { addEventListener('pageshow', function () { setTimeout(f, 0); }); };
  /* Zahl antippen heißt Zahl ersetzen */
  var markiere = function (n) { n.addEventListener('focus', function () { setTimeout(function () { if (document.activeElement === n) n.select(); }, 0); }); };

  /* ---- Kopf wird fest, sobald die Bühne vorbei ist ---- */
  var kopf = $('.kopf'), buehne = $('.buehne, .held, .ue-kopf');
  if (buehne) new IntersectionObserver(function (l) { kopf.classList.toggle('fest', !l[0].isIntersecting); }, { rootMargin: '-90px 0px 0px' }).observe(buehne);

  /* ---- Dialoge ---- */
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-oeffne]');
    if (o) { e.preventDefault(); $$('dialog[open]').forEach(function (d) { d.close(); }); $('#' + o.getAttribute('data-oeffne')).showModal(); return; }
    var d = e.target.closest('dialog');
    if (e.target.closest('[data-zu]') || (d && e.target.closest('dialog a'))) { if (d) d.close(); return; }
    if (e.target.nodeName === 'DIALOG') { var r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); }
  });

  /* ---- Seitenwechsel: angetipptes Foto wandert mit, sonst zieht der Rasenvorhang ---- */
  var getippt = null, html = document.documentElement;
  var namenWeg = function () { $$('[data-vt]').forEach(function (n) { n.style.viewTransitionName = ''; n.removeAttribute('data-vt'); }); };
  document.addEventListener('click', function (e) { getippt = e.target.closest('a[href]'); }, true);
  addEventListener('pageswap', function (e) {
    if (!e.viewTransition) return;
    var karte = getippt && getippt.closest('.angebot'), b = getippt && (getippt.querySelector('img') || (karte && karte.querySelector('.a-foto img'))), t = b && (b.closest('.p-bild, .sorten li, .weiter li, .schnell li, .a-foto') || getippt), r = t && t.getBoundingClientRect();
    if (t && r.width && r.bottom > 0 && r.top < innerHeight) { namenWeg(); $$('.b-foto, .bu-bild').forEach(function (n) { n.style.viewTransitionName = 'none'; n.setAttribute('data-vt', ''); }); t.style.viewTransitionName = 'foto'; t.setAttribute('data-vt', ''); }
  });
  addEventListener('pagereveal', function (e) { if (e.viewTransition) { e.viewTransition.ready.catch(function () {}); e.viewTransition.finished.then(namenWeg, namenWeg); } });
  if (!ruhig && !('PageSwapEvent' in window)) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || !/(\.html|\/)$/.test(a.pathname) || (a.pathname === location.pathname && a.hash)) return;
      e.preventDefault(); try { sessionStorage.kwWechsel = 1; } catch (x) {}
      html.classList.remove('kommt'); html.classList.add('geht');
      setTimeout(function () { location.href = a.href; }, 250); setTimeout(function () { html.classList.remove('geht'); }, 5000);
    });
    addEventListener('pageshow', function (e) { if (e.persisted) html.classList.remove('geht', 'kommt'); });
  }

  /* ---- Auftritte: Linien ziehen, Schirme gehen an, Buchstaben fallen um ---- */
  var seh = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('da'); seh.unobserve(x.target); } }); }, { threshold: .3 });
  $$('[data-da], .fuss').forEach(function (n) { if (ruhig) n.classList.add('da'); else seh.observe(n); });
  $$('[data-fall]').forEach(function (n) {
    /* fällt, sobald die Schrift gut im Bild steht, und stellt sich außer Sicht wieder auf */
    new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.intersectionRatio > .62) n.classList.add('da'); else if (!x.isIntersecting) n.classList.remove('da'); }); }, { threshold: [0, .62] }).observe(n);
  });

  /* ---- Schwarzlicht: kurz hell, dann geht das Licht aus. Der Schalter gehört den Gästen ---- */
  $$('[data-licht]').forEach(function (n) {
    var k = $('[data-schalter]', n), wort = $('span', k), warte;
    var schalte = function (an) { n.classList.toggle('aus', !an); k.setAttribute('aria-pressed', an); wort.textContent = an ? 'Licht aus' : 'Licht an'; };
    schalte(true);
    k.addEventListener('click', function () { clearTimeout(warte); warte = -1; schalte(n.classList.contains('aus')); });
    new IntersectionObserver(function (l, o) { if (l[0].isIntersecting && !warte) { warte = setTimeout(function () { schalte(false); }, ruhig ? 0 : 1100); o.disconnect(); } }, { threshold: .55 }).observe(n);
  });

  /* ---- Schwarzlichtlampe folgt Maus und Finger ---- */
  $$('[data-lampe] .l-bild').forEach(function (n) {
    var f = 0, x, y, zeig = function (e) {
      x = e.clientX; y = e.clientY;
      if (!f) f = requestAnimationFrame(function () { f = 0; var r = n.getBoundingClientRect(); n.classList.add('gefuehrt'); n.style.setProperty('--lx', ((x - r.left) / r.width * 100).toFixed(1) + '%'); n.style.setProperty('--ly', ((y - r.top) / r.height * 100).toFixed(1) + '%'); });
    };
    ['pointermove', 'pointerdown'].forEach(function (t) { n.parentNode.addEventListener(t, zeig); });
  });

  /* ---- Was gerade nicht zu sehen ist, ruht ---- */
  var ruhe = new IntersectionObserver(function (l) { l.forEach(function (x) { x.target.classList.toggle('ruht', !x.isIntersecting); }); });
  $$('.feldplan, .stadtplan, .l-bild').forEach(function (n) { ruhe.observe(n); });

  /* ---- Öffnungsstand nach Berliner Zeit ---- */
  var ZEIT = [[11, 22, 16, 21, 16], [11, 22, 16, 21, 16], [11, 22, 16, 21, 16], [11, 23, 16, 21, 16], [11, 23, 16, 21, 16], [9, 23, 10, 21, 11], [9, 22, 10, 21, 11]];
  function berlin() {
    var t = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (p) { t[p.type] = +p.value; });
    return tag(Date.UTC(t.year, t.month - 1, t.day), t.hour + t.minute / 60);
  }
  function tag(ms, h) { var x = new Date(ms); return { j: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), h: h, wt: (x.getUTCDay() + 6) % 7, ms: ms }; }
  function feiertag(b) {
    var fest = ['1.1', '8.3', '1.5', '3.10', '24.12', '25.12', '26.12', '31.12'];
    if (fest.indexOf(b.d + '.' + b.m) > -1) return true;
    var a = b.j % 19, c = Math.floor(b.j / 100), e = b.j % 100, h = (19 * a + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (c % 4) + 2 * Math.floor(e / 4) - h - e % 4) % 7, n = Math.floor((a + 11 * h + 22 * l) / 451), x = h + l - 7 * n + 114;
    var ostern = Date.UTC(b.j, Math.floor(x / 31) - 1, x % 31 + 1), tag = Date.UTC(b.j, b.m - 1, b.d);
    return [-2, 0, 1, 39, 49, 50].indexOf(Math.round((tag - ostern) / 864e5)) > -1;
  }
  function stand() {
    var b = berlin(), z = ZEIT[b.wt], txt, offen = false;
    if (feiertag(b)) txt = 'Heute gelten vielleicht Sonderzeiten. Ruft kurz an: 030\u00a074\u00a074\u00a042\u00a024';
    else if (b.h < z[0]) txt = 'Fußballhalle heute ab ' + z[0] + ' Uhr geöffnet';
    else if (b.h < z[1]) { offen = true; txt = 'Fußballhalle geöffnet, heute bis ' + z[1] + ' Uhr'; }
    else if (feiertag(tag(b.ms + 864e5))) txt = 'Fußballhalle für heute geschlossen. Morgen gelten vielleicht Sonderzeiten';
    else txt = 'Fußballhalle morgen ab ' + ZEIT[(b.wt + 1) % 7][0] + ' Uhr wieder geöffnet';
    $$('[data-stand]').forEach(function (n) { n.textContent = txt; n.insertBefore(document.createElement('i'), n.firstChild); n.classList.toggle('offen', offen); });
    $$('[data-zeiten] tr[data-tag]').forEach(function (r) {
      var h = +r.getAttribute('data-tag') === b.wt; r.classList.toggle('heute', h);
      $$('.jetzt', r).forEach(function (n) { n.remove(); });
      if (h && b.h >= 9) $$('.balken', r).forEach(function (n) { var i = document.createElement('i'); i.className = 'jetzt'; i.style.left = ((b.h - 9) / 15 * 100) + '%'; n.appendChild(i); });
    });
  }
  stand(); setInterval(stand, 60000);

  /* ---- Filmschleifen laufen nur im Bild und lassen sich anhalten ---- */
  $$('[data-film]').forEach(function (f) {
    var v = $('video', f), k = $('button', f), aus = ruhig;
    var knopf = function () { k.toggleAttribute('data-zu-an', aus); k.setAttribute('aria-label', aus ? 'Film abspielen' : 'Film anhalten'); };
    var los = function () { var p = v.play(); if (p) p.catch(function (e) { if (e.name !== 'AbortError') { aus = true; knopf(); } }); };
    k.addEventListener('click', function () { aus = !aus; knopf(); if (aus) v.pause(); else los(); });
    new IntersectionObserver(function (l) { if (l[0].isIntersecting && !aus) los(); else v.pause(); }, { threshold: .15 }).observe(f);
    knopf();
  });

  /* ---- Finder: wählt aus fertigen Karten die drei passendsten und rechnet den Preis für die Gruppe aus ---- */
  var form = $('[data-finder]');
  if (form) {
    var ziel = $('[data-treffer]'), spruch = $('[data-satz]'), anz = $('[data-anzahl]', form), wer = $('[data-wer]', form), was = $('[data-was]', form), zuletzt = 10, warte, wandel, benutzt = false;
    var stufen = function (li) { return (li.dataset.staffel || '').split(' ').filter(Boolean).map(function (x) { return x.split(':').map(Number); }); };
    var karten = $$('li', $('[data-vorrat]').content).map(function (li) { var d = li.dataset; return { id: d.id, sport: d.sport, von: +d.von, bis: +d.bis, wer: d.wer.split(' '), li: li }; });
    var normal = stufen(karten.filter(function (a) { return a.id === 'bubble'; })[0].li);
    var RANG = { freunde: ['court', 'p500', 'bubble', 'padel', 'schwarz', 'fevent', 'bearly'], kinder: ['fkinder1', 'bkinder', 'pkids500', 'fkinder2', 'pkids250', 'bearly'], firma: ['anfrage', 'fevent', 'pevent', 'bevent', 'schwarz', 'court'], jga: ['pevent', 'schwarz', 'bevent', 'fevent', 'p500'] };
    var geld = function (x) { return x.toLocaleString('de-DE', x % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}) + '\u00a0€'; };
    var stufe = function (s, n) { return s.filter(function (x) { return x[0] >= n; })[0]; };
    var rechne = function (li, n, kinder) {
      var s = stufen(li), t = s.length && n >= s[0][0] && stufe(s, n), p = $('.preis', li), neu;
      if (!p.dataset.ab) p.dataset.ab = p.innerHTML;
      if (!t) neu = p.dataset.ab;
      else {
        var kopf = Math.round(t[1] / n * 100) / 100, glatt = Math.abs(kopf * n - t[1]) < .001, alt = li.dataset.id === 'bearly' && stufe(normal, n);
        neu = geld(t[1]) + (alt ? ' <s aria-label="statt ' + geld(alt[1]) + '">' + geld(alt[1]) + '</s>' : '') + ' <small>' + (t[0] > n ? 'für bis zu ' + t[0] + ' Spieler' : 'für ' + n + (kinder ? ' Kinder' : ' Spieler') + ', je ' + (glatt ? geld(kopf) : 'rund ' + geld(Math.round(kopf)))) + '</small>';
      }
      if (p.dataset.jetzt === neu) return;
      p.dataset.jetzt = neu; p.innerHTML = neu; p.classList.toggle('euer', !!t); p.classList.remove('pop');
      if (benutzt) { void p.offsetWidth; p.classList.add('pop'); }
    };
    var such = function () {
      if (anz.value === '') return;
      var n = Math.max(2, Math.min(250, parseInt(anz.value, 10) || zuletzt)), w = wer.value, s = was.value, r = RANG[w], text = 'Dann passt das zu euch:';
      zuletzt = n;
      var fuer = karten.filter(function (a) { return (!s || a.sport === s) && a.wer.indexOf(w) > -1; });
      fuer.sort(function (a, b) { var x = r.indexOf(a.id), y = r.indexOf(b.id); return (x < 0 ? 50 : x) - (y < 0 ? 50 : y); });
      var t = fuer.filter(function (a) { return n >= a.von && n <= a.bis; });
      if (!s) { var da = {}; t = t.filter(function (a) { if (da[a.sport]) return false; da[a.sport] = 1; return true; }); }
      t = t.slice(0, 3);
      var frage = karten.filter(function (a) { return a.id === 'anfrage'; });
      if (!t.length && s && fuer.length) {
        var min = Math.min.apply(0, fuer.map(function (a) { return a.von; }));
        if (n < min) { text = s + ' geht hier ab ' + min + (w === 'kinder' ? ' Kindern.' : ' Personen.') + ' Holt noch jemanden dazu:'; t = fuer.filter(function (a) { return a.von === min; }).slice(0, 3); }
        else { text = 'So viele? Das planen wir am besten gemeinsam:'; t = frage; }
      } else if (!t.length || (n > 12 && t.indexOf(frage[0]) < 0)) t = t.slice(0, 2).concat(frage);
      if (spruch.textContent !== text) spruch.textContent = text;
      var preise = function () { $$('li', ziel).forEach(function (li) { rechne(li, n, w === 'kinder'); }); };
      if (t.map(function (a) { return a.id; }).join() === $$('li', ziel).map(function (li) { return li.dataset.id; }).join()) return preise();
      var name = function (li, an) { li.style.viewTransitionName = an ? 'karte-' + li.dataset.id : ''; };
      var setze = function () { ziel.className = 'pakete n' + t.length; ziel.replaceChildren.apply(ziel, t.map(function (a) { return a.li; })); preise(); };
      if (!benutzt || ruhig || !document.startViewTransition) return setze();
      $$('li', ziel).forEach(function (li) { name(li, true); });
      var v = wandel = document.startViewTransition(function () { $$('li', ziel).forEach(function (li) { name(li); }); setze(); $$('li', ziel).forEach(function (li) { name(li, true); }); });
      v.ready.catch(function () {});
      v.finished.then(function () { if (wandel === v) $$('li', ziel).forEach(function (li) { name(li); }); });
    };
    var dreh = function (d) { benutzt = true; anz.value = Math.max(2, Math.min(250, (parseInt(anz.value, 10) || zuletzt) + d)); such(); };
    $('[data-minus]', form).addEventListener('click', function () { dreh(-1); });
    $('[data-plus]', form).addEventListener('click', function () { dreh(1); });
    form.addEventListener('input', function (e) { benutzt = true; clearTimeout(warte); warte = setTimeout(such, e.target === anz ? 300 : 0); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    anz.addEventListener('blur', function () { if (benutzt) dreh(0); });
    markiere(anz); such(); wieder(such);
  }

  /* ---- Gutschein: füllt sich beim Tippen, kippt mit der Maus und legt die Angaben in die Mail ---- */
  /* ---- Event-Anfrage: Plakat, Gästepunkte und fertiger Mailtext ---- */
  $$('[data-planer]').forEach(function (f) {
    var h = $('.bu h1'), fakten = $('.bu-fakten'), buehneBild = $('.bu-bild'), punkte = $('.pl-koepfe', f), regler = $('[data-regler]', f), kurz = $('[data-kurz]', f), stand = $('[data-meldung]', f), kopie = $('[data-kopie]', f), zuviel = $('[data-zuviel]', f), vorbei = $('[data-vorbei]', f), letzte = 40;
    var h0 = h.textContent, fakten0 = fakten.innerHTML, fotoJetzt = '', angefasst = false, MAX = 250;
    var heute = new Date(); f.datum.min = new Date(heute - heute.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    var an = function (n) { return $$('[name=' + n + ']:checked', f).map(function (x) { return x.value; }); };
    var tag = function () { var d = f.datum.value && f.datum.validity.valid && new Date(f.datum.value + 'T12:00'); return d && !isNaN(d) ? d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
    var gaeste = function () { return Math.max(2, Math.min(MAX, parseInt(f.gaeste.value, 10) || letzte)); };
    var titel = function () { var a = an('art')[0]; return (!a || a === 'Noch offen' ? 'Euer Event' : a) + ' für ' + gaeste() + ' Gäste'; };
    var zeig = function (e) {
      var n = gaeste(), art = an('art')[0], spiel = an('spiel'), essen = an('essen'), felder = $$('.pl-teil', f);
      if (e) { angefasst = true; if (e.target === regler) f.gaeste.value = n = +regler.value; if (f.gaeste.value) letzte = n; if (e.target === regler || e.target === f.gaeste) zuviel.hidden = !(+f.gaeste.value > MAX); if (f.datum.validity.valid) vorbei.hidden = true; }
      regler.value = n; regler.style.setProperty('--weg', (n - 2) / (MAX - 2) * 100 + '%');
      punkte.style.setProperty('--r', Math.floor(n / 50)); punkte.style.setProperty('--s', n % 50);
      felder[0].classList.toggle('fertig', !!art); felder[1].classList.toggle('fertig', !!tag()); felder[2].classList.toggle('fertig', spiel.length > 0); felder[3].classList.toggle('fertig', essen.length > 0); felder[4].classList.toggle('fertig', !!f.name.value.trim());
      if (!angefasst) return;
      var l = [tag(), f.beginn.value && 'ab ' + f.beginn.value + ' Uhr', f.dauer.value].concat(spiel, essen).filter(Boolean), t = titel();
      if (h.textContent !== t) { h.textContent = t; h.classList.remove('frisch'); void h.offsetWidth; h.classList.add('frisch'); }
      var neu = l.length ? l.map(function (x) { return '<li>' + x + '</li>'; }).join('') : fakten0;
      if (fakten.innerHTML !== neu) fakten.innerHTML = neu;
      kurz.textContent = t; if (l.length) { var s = document.createElement('span'); s.textContent = l.join(', '); kurz.appendChild(s); }
      var q = e.target.dataset.foto && e.target.checked ? e.target : null;
      if (!q && fotoJetzt && !$(':checked[data-foto="' + fotoJetzt + '"]', f)) { q = $$(':checked[data-foto]', f).pop(); if (!q) { fotoJetzt = ''; $$('.neu', buehneBild).forEach(function (x) { x.remove(); }); } }
      if (q && q.dataset.foto !== fotoJetzt) {
        fotoJetzt = q.dataset.foto;
        var b = new Image(); b.alt = ''; b.className = 'neu'; b.style.objectPosition = q.dataset.lage; b.src = 'bilder/' + fotoJetzt + '.webp';
        b.decode().then(function () { if (b.src.indexOf('/' + fotoJetzt + '.webp') < 0) return; buehneBild.appendChild(b); setTimeout(function () { $$('.neu', buehneBild).forEach(function (x) { if (x !== b && x.compareDocumentPosition(b) & 4) x.remove(); }); }, 750); }, function () {});
      }
    };
    var text = function () {
      var z = function (n, w) { return w ? n + ': ' + w + '\n' : ''; };
      return ('Hallo KiCKERWorld,\n\nwir möchten bei euch feiern und freuen uns auf ein Angebot.\n\n' + z('Art', an('art')[0]) + z('Gäste', gaeste()) + z('Datum', tag() || 'noch offen') + z('Beginn', f.beginn.value && f.beginn.value + ' Uhr') + z('Dauer', f.dauer.value) + z('Spielen', an('spiel').join(', ')) + z('Essen und Trinken', an('essen').join(', ')) + z('Wünsche', f.wunsch.value.trim()) + '\n' + z('Name', f.name.value.trim()) + z('Firma', f.firma.value.trim()) + z('Telefon', f.telefon.value.trim())).replace(/\u00a0/g, ' ');
    };
    f.addEventListener('input', zeig);
    f.gaeste.addEventListener('blur', function () { f.gaeste.value = gaeste(); });
    f.datum.addEventListener('blur', function () { vorbei.hidden = f.datum.validity.valid; });
    markiere(f.gaeste);
    /* Enter springt ins nächste Feld, verschickt wird nur über den Knopf */
    f.addEventListener('keydown', function (e) {
      var t = e.target; if (e.key !== 'Enter' || t.nodeName !== 'INPUT') return;
      e.preventDefault(); if (/radio|checkbox/.test(t.type)) return t.click();
      var l = $$('input,select,textarea,button', f), i = l.indexOf(t) + 1; while (l[i] && (l[i] === regler || l[i].hidden)) i++;
      if (l[i]) l[i].focus();
    });
    wieder(function () {
      var anders = $$('input,select,textarea', f).some(function (x) { return x === regler ? false : /radio|checkbox/.test(x.type) ? x.checked !== x.defaultChecked : x.nodeName === 'SELECT' ? x.selectedIndex > 0 : x.value !== x.defaultValue; });
      if (anders) zeig({ target: $$(':checked[data-foto]', f).pop() || f.gaeste });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      location.href = 'mailto:' + f.dataset.mail + '?subject=' + encodeURIComponent('Eventanfrage: ' + titel().replace(/^Euer /, '') + (f.datum.value ? ', ' + tag() : '')) + '&body=' + encodeURIComponent(text().replace(/\n/g, '\r\n'));
      stand.textContent = 'Euer Mailprogramm sollte jetzt offen sein. Dort nur noch auf Senden drücken. Nichts passiert? Dann kopiert den Text und schickt ihn an ' + f.dataset.mail + '.';
    });
    if (navigator.clipboard) { kopie.hidden = false; kopie.addEventListener('click', function () { navigator.clipboard.writeText(text()).then(function () { stand.textContent = 'Kopiert. Einfach in eine Mail an ' + f.dataset.mail + ' einfügen.'; }, function () { stand.textContent = 'Das Kopieren hat nicht geklappt. Schreibt uns einfach an ' + f.dataset.mail + '.'; }); }); }
    zeig();
  });

  $$('[data-gutschein]').forEach(function (w) {
    var karte = $('[data-kippen]', w), f = $('form', w), feld = function (n) { return $('[data-g=' + n + ']', w); }, leer = {}, mails = $$('[data-gmail]'), basis = mails[0].href;
    ['fuer', 'von', 'betrag'].forEach(function (n) { leer[n] = feld(n).textContent; });
    var zeig = function () {
      var fuer = f.fuer.value.trim(), von = f.von.value.trim(), roh = f.betrag.value.replace(/[^\d.,]/g, '').replace(/^[0.,]+/, ''), geld = roh.replace(/\.(?=\d{3}(\D|$))/g, '').replace(/\./g, ',').replace(/(,\d{0,2}).*/, '$1');
      if (f.betrag.value !== roh) f.betrag.value = roh;
      feld('fuer').textContent = fuer ? 'für ' + fuer : leer.fuer;
      feld('von').textContent = von ? 'von ' + von : leer.von;
      var summe = geld.replace(/,$/, '').replace(/,(\d)$/, ',$10');
      feld('betrag').textContent = summe ? summe + ' €' : leer.betrag;
      $$('.g-foto img', w).forEach(function (b, i) { b.classList.toggle('an', i === +f.motiv.value); });
      var ziel = basis + encodeURIComponent((summe ? '\nBetrag: ' + summe + ' €' : '') + (fuer ? '\nFür: ' + fuer : '') + (von ? '\nVon: ' + von : '') + '\n');
      mails.forEach(function (m) { m.href = ziel; });
    };
    f.addEventListener('input', zeig); f.addEventListener('submit', function (e) { e.preventDefault(); });
    f.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.target.type === 'radio') return; e.preventDefault(); var l = $$('input:not([type=radio])', f), n = l[l.indexOf(e.target) + 1] || mails.filter(function (m) { return m.offsetParent; }).pop(); if (n) n.focus(); });
    zeig(); wieder(zeig);
    if (ruhig || !matchMedia('(hover:hover)').matches) return;
    karte.parentNode.addEventListener('pointermove', function (e) { var r = karte.parentNode.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5; karte.style.setProperty('--ky', x * 16 + 'deg'); karte.style.setProperty('--kx', (.5 - (e.clientY - r.top) / r.height) * 12 + 'deg'); karte.style.setProperty('--gl', (x * -120).toFixed(0)); });
    karte.parentNode.addEventListener('pointerleave', function () { ['--kx', '--ky', '--gl'].forEach(function (n) { karte.style.removeProperty(n); }); });
  });

  /* ---- Buchungskalender: Ladebild, Hilfe bei Störung, Überschrift je Schritt ---- */
  $$('[data-kalender]').forEach(function (k) {
    var w = $('booking-widget', k), t0 = Date.now(), titel = $('.bu-innen h2'), text = $$('.bu-text, .bu-schmal'), jetzt = 'zeit';
    var WORT = { zeit: titel && titel.textContent, cart: 'Passt alles?', addons: 'Noch was dazu?', contact: 'Wer bucht?', shipping: 'Wohin damit?', payment: 'Fast geschafft', fertig: 'Bis bald auf dem Platz!' };
    var schritt = function (r) {
      var c = r.querySelector('.regiondo-checkout'), m = c && /regiondo-checkout--(\w+)/.exec(c.className);
      var n = m ? m[1] : r.querySelector('.regiondo-steps') ? 'zeit' : r.querySelector('.regiondo-button-checkout') ? 'fertig' : jetzt;
      if (n === jetzt || !titel) return;
      jetzt = n; titel.textContent = WORT[n] || WORT.zeit; text.forEach(function (x) { x.hidden = n !== 'zeit'; });
      if (titel.getBoundingClientRect().top < 0) titel.scrollIntoView({ block: 'start', behavior: ruhig ? 'auto' : 'smooth' });
    };
    (function guck() {
      var r = w.shadowRoot;
      if (r && r.querySelector('.regiondo-step, .regiondo-checkout, .regiondo-sold-out, .regiondo-calendar')) {
        k.classList.remove('kaputt'); k.classList.add('bereit'); $('.k-panne', k).hidden = true;
        var f = 0; new MutationObserver(function () { if (!f) f = requestAnimationFrame(function () { f = 0; schritt(r); }); }).observe(r, { childList: true, subtree: true });
        return;
      }
      if (Date.now() - t0 > 14000 && !k.classList.contains('kaputt')) { k.classList.add('kaputt'); $('.k-panne', k).hidden = false; }
      if (Date.now() - t0 < 90000) setTimeout(guck, 200);
    })();
  });

  /* Nur ein Video zur Zeit */
  $$('video[controls]').forEach(function (v) { v.addEventListener('play', function () { $$('video[controls]').forEach(function (o) { if (o !== v) o.pause(); }); }); });
})();
