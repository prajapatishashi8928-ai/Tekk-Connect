/* =========================================================
   Tekk Connect — app.js
   Hash router · page transitions · filters/search · copy buttons ·
   login (demo or Firebase) · bookmarks · comments.
   You normally never need to edit this file. Edit js/data.js instead.
   ========================================================= */
(function () {
  'use strict';

  var SITE = window.SITE || {};
  var PROJECTS = window.PROJECTS || [];
  var NOTES = (window.NOTES || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- safe storage (can throw in private mode / file://) ---------- */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} },
    getJSON: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    setJSON: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) { return /^(https?:\/\/|mailto:)/i.test(u || '') ? u : ''; }
  function fmtDate(d) {
    try { return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return d; }
  }
  function timeAgo(ms) {
    var s = Math.max(1, Math.round((Date.now() - ms) / 1000));
    if (s < 60) return 'just now';
    var m = Math.round(s / 60); if (m < 60) return m + ' min ago';
    var h = Math.round(m / 60); if (h < 24) return h + ' h ago';
    var d = Math.round(h / 24); if (d < 30) return d + ' d ago';
    return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function readMins(text) { return Math.max(1, Math.round(String(text || '').split(/\s+/).length / 200)); }
  function uniq(arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); }
  function initials(name) { return (String(name || '?').trim().charAt(0) || '?').toUpperCase(); }

  var ICON_PATHS = {
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    up: '<polyline points="18 15 12 9 6 15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'
  };
  function ico(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- clipboard (works on file:// too) ---------- */
  function copyText(text) {
    return new Promise(function (resolve, reject) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          ok ? resolve() : reject();
        } catch (e) { reject(e); }
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(resolve, fallback);
      } else { fallback(); }
    });
  }

  /* =========================================================
     Mini markdown renderer (everything is escaped; no raw HTML)
     ========================================================= */
  function inline(s) {
    s = esc(s);
    var codes = [];
    s = s.replace(/\{\{(.+?)\}\}/g, function (m, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      u = u.replace(/&amp;/g, '&');
      if (!/^(https?:\/\/|mailto:|#|images\/)/i.test(u)) return t;
      var ext = /^https?:/i.test(u);
      return '<a href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + t + '</a>';
    });
    s = s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return '<code>' + codes[+i] + '</code>'; });
    return s;
  }

  function codeBlock(code, lang, file) {
    var label = file || (lang ? lang.toUpperCase() : 'CODE');
    return '<div class="code"><div class="code-head"><span>' + esc(label) + '</span>' +
      '<button class="copy-btn" type="button" data-action="copy-code" aria-label="Copy code">' + ico('copy') + '<span>Copy code</span></button></div>' +
      '<pre><code>' + esc(code) + '</code></pre></div>';
  }

  function md(src, ctx) {
    var lines = String(src || '').replace(/\r/g, '').split('\n'), out = [], i = 0, m;
    function isBlockStart(l) {
      return /^(#{2,3}\s|>\s?|\s*[-*]\s+|\s*\d+\.\s+|\||~~~|\[\[source\]\])/.test(l);
    }
    while (i < lines.length) {
      var ln = lines[i];
      if (/^\s*$/.test(ln)) { i++; continue; }

      if ((m = ln.match(/^~~~\s*([\w+#.-]*)\s*(?::\s*(.+?))?\s*$/))) {
        var buf = []; i++;
        while (i < lines.length && !/^~~~\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        out.push(codeBlock(buf.join('\n'), m[1], m[2]));
        continue;
      }
      if (/^\[\[source\]\]\s*$/.test(ln)) {
        if (ctx && ctx.source) out.push(codeBlock(ctx.source.code, ctx.source.language, ctx.source.file));
        i++; continue;
      }
      if (/^###\s/.test(ln)) { out.push('<h3>' + inline(ln.slice(4)) + '</h3>'); i++; continue; }
      if (/^##\s/.test(ln)) { out.push('<h2>' + inline(ln.slice(3)) + '</h2>'); i++; continue; }
      if (/^>\s?/.test(ln)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push('<blockquote><p>' + inline(q.join(' ')) + '</p></blockquote>'); continue;
      }
      if (/^\s*[-*]\s+/.test(ln)) {
        var ul = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { ul.push('<li>' + inline(lines[i].replace(/^\s*[-*]\s+/, '')) + '</li>'); i++; }
        out.push('<ul>' + ul.join('') + '</ul>'); continue;
      }
      if (/^\s*\d+\.\s+/.test(ln)) {
        var ol = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { ol.push('<li>' + inline(lines[i].replace(/^\s*\d+\.\s+/, '')) + '</li>'); i++; }
        out.push('<ol>' + ol.join('') + '</ol>'); continue;
      }
      if (/^\|/.test(ln)) {
        var rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        var cells = function (r) { return r.replace(/^\||\|\s*$/g, '').split('|').map(function (c) { return c.trim(); }); };
        var head = cells(rows[0]);
        var body = rows.slice(/^\|[\s:|-]+\|?\s*$/.test(rows[1] || '') ? 2 : 1);
        out.push('<div class="table-wrap"><table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') +
          '</tr></thead><tbody>' + body.map(function (r) { return '<tr>' + cells(r).map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div>');
        continue;
      }
      var p = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !(p.length && isBlockStart(lines[i]))) { p.push(lines[i]); i++; }
      out.push('<p>' + inline(p.join(' ')) + '</p>');
    }
    return out.join('\n');
  }

  /* =========================================================
     Auth + data backend (demo mode or Firebase)
     ========================================================= */
  var Auth = { mode: 'demo', user: null, bookmarks: [], fb: null, ready: false, _l: [] };
  Auth.onChange = function (fn) { Auth._l.push(fn); };
  Auth.emit = function () { Auth._l.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); };

  function firebaseConfigured() {
    var c = window.FIREBASE_CONFIG;
    return !!(c && c.apiKey && c.projectId && String(c.apiKey).indexOf('PASTE') === -1 && String(c.projectId).indexOf('PASTE') === -1 && /^https?:$/.test(location.protocol));
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }

  function demoLoad() {
    var u = store.getJSON('tc_demo_user', null);
    Auth.user = u;
    Auth.bookmarks = u ? store.getJSON('tc_bm_' + u.uid, []) : [];
  }

  function initAuth() {
    demoLoad();
    Auth.ready = true;
    if (!firebaseConfigured()) { Auth.emit(); return; }
    var V = '10.12.2', base = 'https://www.gstatic.com/firebasejs/' + V + '/';
    loadScript(base + 'firebase-app-compat.js')
      .then(function () { return loadScript(base + 'firebase-auth-compat.js'); })
      .then(function () { return loadScript(base + 'firebase-firestore-compat.js'); })
      .then(function () {
        var app = window.firebase.initializeApp(window.FIREBASE_CONFIG);
        Auth.fb = { auth: window.firebase.auth(), db: window.firebase.firestore(), fv: window.firebase.firestore.FieldValue };
        Auth.mode = 'firebase';
        Auth.user = null; Auth.bookmarks = [];
        Auth.emit();
        Auth.fb.auth.onAuthStateChanged(function (u) {
          if (u) {
            Auth.user = { uid: u.uid, name: u.displayName || (u.email || 'User').split('@')[0], photo: u.photoURL || '', email: u.email || '' };
            Auth.fb.db.collection('users').doc(u.uid).get().then(function (snap) {
              Auth.bookmarks = (snap.exists && snap.data().bookmarks) || [];
              Auth.emit();
            }).catch(function () { Auth.bookmarks = []; Auth.emit(); });
          } else { Auth.user = null; Auth.bookmarks = []; }
          Auth.emit();
        });
      })
      .catch(function (e) { console.warn('Firebase failed to load; staying in demo mode.', e); Auth.mode = 'demo'; demoLoad(); Auth.emit(); });
  }

  Auth.signInGoogle = function () {
    if (!Auth.fb) return Promise.reject(new Error('Firebase not ready'));
    var provider = new window.firebase.auth.GoogleAuthProvider();
    return Auth.fb.auth.signInWithPopup(provider);
  };
  Auth.signInDemo = function (name) {
    name = String(name || '').trim().slice(0, 40) || 'Guest';
    var u = { uid: 'demo-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: name, photo: '', email: '' };
    store.setJSON('tc_demo_user', u);
    demoLoad(); Auth.emit();
  };
  Auth.signOut = function () {
    if (Auth.mode === 'firebase' && Auth.fb) { return Auth.fb.auth.signOut(); }
    store.del('tc_demo_user'); demoLoad(); Auth.emit();
    return Promise.resolve();
  };
  Auth.isBookmarked = function (key) { return Auth.bookmarks.indexOf(key) > -1; };
  Auth.toggleBookmark = function (key) {
    var on = !Auth.isBookmarked(key);
    Auth.bookmarks = on ? Auth.bookmarks.concat([key]) : Auth.bookmarks.filter(function (k) { return k !== key; });
    Auth.emit();
    if (Auth.mode === 'firebase' && Auth.fb && Auth.user) {
      var ref = Auth.fb.db.collection('users').doc(Auth.user.uid);
      ref.set({ bookmarks: on ? Auth.fb.fv.arrayUnion(key) : Auth.fb.fv.arrayRemove(key) }, { merge: true })
        .catch(function () { toast('Could not save bookmark. Check your connection.'); });
    } else if (Auth.user) {
      store.setJSON('tc_bm_' + Auth.user.uid, Auth.bookmarks);
    }
    return on;
  };

  var Comments = {
    list: function (target) {
      if (Auth.mode === 'firebase' && Auth.fb) {
        return Auth.fb.db.collection('comments').where('target', '==', target).limit(100).get().then(function (snap) {
          var arr = snap.docs.map(function (d) {
            var x = d.data();
            return { id: d.id, uid: x.uid, name: x.name, photo: x.photo, text: x.text, at: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : Date.now() };
          });
          return arr.sort(function (a, b) { return b.at - a.at; });
        });
      }
      var all = store.getJSON('tc_demo_comments', {});
      return Promise.resolve((all[target] || []).slice());
    },
    add: function (target, text) {
      var u = Auth.user;
      if (Auth.mode === 'firebase' && Auth.fb) {
        var doc = { target: target, uid: u.uid, name: u.name, photo: u.photo || '', text: text, createdAt: window.firebase.firestore.FieldValue.serverTimestamp() };
        return Auth.fb.db.collection('comments').add(doc).then(function (ref) {
          return { id: ref.id, uid: u.uid, name: u.name, photo: u.photo, text: text, at: Date.now() };
        });
      }
      var all = store.getJSON('tc_demo_comments', {});
      var c = { id: 'c' + Date.now(), uid: u.uid, name: u.name, photo: '', text: text, at: Date.now() };
      all[target] = [c].concat(all[target] || []);
      store.setJSON('tc_demo_comments', all);
      return Promise.resolve(c);
    },
    remove: function (target, id) {
      if (Auth.mode === 'firebase' && Auth.fb) { return Auth.fb.db.collection('comments').doc(id).delete(); }
      var all = store.getJSON('tc_demo_comments', {});
      all[target] = (all[target] || []).filter(function (c) { return c.id !== id; });
      store.setJSON('tc_demo_comments', all);
      return Promise.resolve();
    }
  };

  /* =========================================================
     Meta tags (per-page title, description, social preview)
     ========================================================= */
  function setMeta(title, desc, image, route) {
    var full = title ? title + ' · ' + SITE.name : SITE.name + ' — ' + SITE.shortTitle;
    document.title = full;
    var d = desc || SITE.description || '';
    var base = (SITE.url || '').replace(/\/?$/, '/');
    var img = image ? (/^https?:/i.test(image) ? image : base + image.replace(/^\//, '')) : base + 'images/smart-bridge.png';
    var url = base + (route ? '#/' + route : '');
    function set(sel, attr, val) { var el = $(sel); if (el) el.setAttribute(attr, val); }
    set('meta[name="description"]', 'content', d);
    set('meta[property="og:title"]', 'content', full);
    set('meta[property="og:description"]', 'content', d);
    set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:image"]', 'content', img);
    set('meta[name="twitter:title"]', 'content', full);
    set('meta[name="twitter:description"]', 'content', d);
    set('meta[name="twitter:image"]', 'content', img);
    set('link[rel="canonical"]', 'href', url);
  }

  /* =========================================================
     View builders
     ========================================================= */
  function bmButton(key) {
    var on = Auth.isBookmarked(key);
    return '<button class="bm-btn' + (on ? ' on' : '') + '" type="button" data-action="bookmark" data-key="' + esc(key) + '" aria-pressed="' + on + '" aria-label="Bookmark" title="Bookmark">' + ico('bookmark') + '</button>';
  }
  function stackChips(arr) { return (arr || []).map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join(''); }
  function extBtn(url, label, icon, primary) {
    var u = safeUrl(url); if (!u) return '';
    return '<a class="btn ' + (primary ? 'btn-primary' : 'btn-ghost') + ' btn-sm" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + ico(icon) + label + '</a>';
  }

  function projectCard(p) {
    var thumb = (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + ' preview" loading="lazy" data-fallback="1">' : '') +
      '<span class="ph">' + esc(initials(p.title)) + '</span>';
    return '<article class="card p-card reveal" data-item data-cat="' + esc(p.category) + '" data-text="' + esc((p.title + ' ' + p.summary + ' ' + (p.stack || []).join(' ') + ' ' + p.category).toLowerCase()) + '">' +
      '<a class="card-link" href="#/projects/' + esc(p.slug) + '"><div class="thumb">' + thumb + '</div>' +
      '<div class="card-body"><div class="meta"><span class="chip chip-accent">' + esc(p.category) + '</span>' + (p.sample ? '<span class="chip chip-sample">Sample</span>' : '') + '</div>' +
      '<h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p><div class="stack">' + stackChips((p.stack || []).slice(0, 5)) + '</div></div></a>' +
      '<div class="card-actions"><a class="btn btn-primary btn-sm" href="#/projects/' + esc(p.slug) + '">Details' + ico('arrow') + '</a>' +
      extBtn(p.demo, 'Demo', 'external') + extBtn(p.code, 'Code', 'code') + '<span class="grow"></span>' + bmButton('project:' + p.slug) + '</div></article>';
  }

  function noteCard(n) {
    return '<article class="card n-card reveal" data-item data-cat="' + esc(n.category) + '" data-text="' + esc((n.title + ' ' + n.summary + ' ' + (n.tags || []).join(' ') + ' ' + n.category).toLowerCase()) + '">' +
      '<div class="meta"><span class="chip chip-accent">' + esc(n.category) + '</span>' + (n.sample ? '<span class="chip chip-sample">Sample</span>' : '') + '</div>' +
      '<h3><a href="#/notes/' + esc(n.slug) + '">' + esc(n.title) + '</a></h3><p>' + esc(n.summary) + '</p>' +
      '<div class="stack">' + stackChips(n.tags) + '</div>' +
      '<div class="foot"><span>' + esc(fmtDate(n.date)) + ' · ' + readMins(n.content) + ' min read</span>' + bmButton('note:' + n.slug) + '</div></article>';
  }

  function filterBar(items, withSearch, placeholder) {
    var cats = uniq(items.map(function (x) { return x.category; }));
    var html = '';
    if (withSearch) html += '<div class="search">' + ico('search') + '<input type="search" data-search placeholder="' + esc(placeholder) + '" aria-label="' + esc(placeholder) + '" autocomplete="off" maxlength="60"></div>';
    html += '<div class="filters" role="group" aria-label="Filter by category"><button class="chip chip-btn active" type="button" data-filter="all">All (' + items.length + ')</button>' +
      cats.map(function (c) {
        var n = items.filter(function (x) { return x.category === c; }).length;
        return '<button class="chip chip-btn" type="button" data-filter="' + esc(c) + '">' + esc(c) + ' (' + n + ')</button>';
      }).join('') + '</div>';
    return html;
  }

  function heroView() {
    var featured = PROJECTS.filter(function (p) { return p.featured; })[0] || PROJECTS[0];
    var cats = uniq(PROJECTS.map(function (p) { return p.category; }).concat(NOTES.map(function (n) { return n.category; })));
    var latest = NOTES.slice(0, 4);
    var lines = [
      '<span class="ln" style="animation-delay:.4s"><span class="c">// Tekk Connect</span></span>',
      '<span class="ln" style="animation-delay:.7s"><span class="k">const</span> me = {</span>',
      '<span class="ln" style="animation-delay:1s">  name: <span class="s">"' + esc(SITE.owner) + '"</span>,</span>',
      '<span class="ln" style="animation-delay:1.3s">  builds: [<span class="s">"IoT"</span>, <span class="s">"AI/ML"</span>, <span class="s">"Web"</span>],</span>',
      '<span class="ln" style="animation-delay:1.6s">  shares: <span class="s">"notes + code"</span></span>',
      '<span class="ln" style="animation-delay:1.9s">};</span>',
      '<span class="ln" style="animation-delay:2.2s"><span class="f">connect</span>(me); <span class="c">// ✓ online</span></span>'
    ].join('');

    return '' +
      '<section class="hero"><div class="orb o1"></div><div class="orb o2"></div><div class="wrap hero-inner">' +
        '<div><div class="eyebrow">Portfolio &amp; Tekk  Garden</div>' +
        '<h1>Hi, I\'m <span class="grad-text">' + esc(SITE.owner) + '</span>.</h1>' +
        '<p class="hero-typed">I build <span id="typed" class="grad-text"></span><span class="caret"></span></p>' +
        '<p class="typed-line">' + esc(SITE.headline) + '</p>' +
        '<div class="hero-cta"><a class="btn btn-primary" href="#/projects">Explore Projects' + ico('arrow') + '</a>' +
        '<a class="btn btn-ghost" href="#/notes">Read Tech  Notes</a>' +
        (SITE.resume ? '<a class="btn btn-ghost" href="' + esc(SITE.resume) + '" download>' + ico('download') + 'Resume</a>' : '') + '</div></div>' +
        '<div class="hero-art" aria-hidden="true"><div class="code-win"><div class="dots"><i></i><i></i><i></i></div>' + lines + '</div>' +
        '<div class="float-chip a">ESP32 · IoT</div><div class="float-chip b">Python · AI/ML</div></div>' +
      '</div></section>' +
      '<div class="marquee" aria-hidden="true"><div class="marquee-track">' +
        [0, 1].map(function () { return '<span>' + (SITE.stack || []).map(esc).join('</span><span>') + '</span>'; }).join('') +
      '</div></div>' +

      '<section class="section"><div class="wrap"><div class="sec-head"><h2>At a <span class="grad-text">glance</span></h2><a class="btn btn-ghost btn-sm" href="#/projects">All projects' + ico('arrow') + '</a></div>' +
      '<div class="bento">' +
        '<article class="card b-feat reveal"><a href="#/projects/' + esc(featured.slug) + '" style="display:flex;flex-direction:column;height:100%;color:inherit"><div class="feat-img">' +
          (featured.image ? '<img src="' + esc(featured.image) + '" alt="' + esc(featured.title) + '" data-fallback="1">' : '') + '</div>' +
          '<div class="feat-body"><div class="meta"><span class="chip chip-accent">Featured · ' + esc(featured.category) + '</span></div><h3>' + esc(featured.title) + '</h3><p>' + esc(featured.summary) + '</p>' +
          '<div class="stack">' + stackChips((featured.stack || []).slice(0, 4)) + '</div></div></a></article>' +

        '<article class="card b-notes reveal"><div class="label"><i></i>Latest notes</div><ul class="mini-list">' +
          latest.map(function (n) { return '<li><a href="#/notes/' + esc(n.slug) + '"><span>' + esc(n.title) + '</span><small>' + esc(n.category) + '</small></a></li>'; }).join('') +
        '</ul></article>' +

        '<article class="card b-stats reveal"><div class="label"><i></i>By the numbers</div><div class="stat-row">' +
          '<div><span class="stat-big grad-text" data-count="' + PROJECTS.length + '">0</span><small>Projects</small></div>' +
          '<div><span class="stat-big grad-text" data-count="' + NOTES.length + '">0</span><small>Notes</small></div></div></article>' +

        '<article class="card b-stack reveal"><div class="label"><i></i>Topics</div><div class="stack-cloud">' + cats.map(function (c) { return '<span class="chip chip-accent">' + esc(c) + '</span>'; }).join('') + '</div></article>' +

        '<article class="card b-about reveal"><div class="label"><i></i>About</div><div class="who"><span class="avatar">' + esc(initials(SITE.owner)) + '</span><div><strong>' + esc(SITE.owner) + '</strong><br><small style="color:var(--muted)">Student developer · IoT · AI · Web</small></div></div>' +
          '<p>' + esc((SITE.about || [])[0] || '') + '</p><a href="#/about">More about me →</a></article>' +

        '<article class="card b-connect reveal"><div class="label"><i></i>Connect</div><div class="link-list">' +
          '<button type="button" data-action="copy-email">' + ico('mail') + '<span>' + esc(SITE.email) + '</span></button>' +
          '<a href="' + esc(safeUrl(SITE.github)) + '" target="_blank" rel="noopener noreferrer">' + ico('github') + '<span>GitHub</span></a>' +
          '<a href="' + esc(safeUrl(SITE.linkedin)) + '" target="_blank" rel="noopener noreferrer">' + ico('linkedin') + '<span>LinkedIn</span></a></div></article>' +
      '</div></div></section>' +

      '<section class="section" style="padding-top:10px"><div class="wrap"><div class="sec-head"><h2>Selected <span class="grad-text">projects</span></h2><a class="btn btn-ghost btn-sm" href="#/projects">View all' + ico('arrow') + '</a></div>' +
        '<div class="grid">' + PROJECTS.slice(0, 3).map(projectCard).join('') + '</div></div></section>' +

      '<section class="section" style="padding-top:10px"><div class="wrap"><div class="card cta-band reveal"><h2>Let\'s build something <span class="grad-text">together</span></h2>' +
        '<p>Have an idea, a question about one of my notes, or a collaboration in mind? I\'d love to hear from you.</p><a class="btn btn-primary" href="#/contact">Get in touch' + ico('arrow') + '</a></div></div></section>';
  }

  function projectsView() {
    return '<section class="page-head"><div class="wrap"><div class="eyebrow">Projects</div><h1>Things I\'ve <span class="grad-text">built</span></h1>' +
      '<p>Hardware, AI and web projects, each with a full write-up. Filter by category below.</p></div></section>' +
      '<section class="section" style="padding-top:10px"><div class="wrap" data-filter-root>' + filterBar(PROJECTS, false) +
      '<div class="count-line" data-count-line></div><div class="grid">' + PROJECTS.map(projectCard).join('') +
      '<div class="empty" data-empty hidden>No projects match that filter yet.</div></div></div></section>';
  }

  function notesView() {
    return '<section class="page-head"><div class="wrap"><div class="eyebrow">Tech  Notes</div><h1>Study notes &amp; <span class="grad-text">Tech  writing</span></h1>' +
      '<p>Clear, structured notes with code you can copy. Search by keyword or filter by topic.</p></div></section>' +
      '<section class="section" style="padding-top:10px"><div class="wrap" data-filter-root>' + filterBar(NOTES, true, 'Search notes (e.g. normalization, ESP32, generators)') +
      '<div class="count-line" data-count-line></div><div class="grid">' + NOTES.map(noteCard).join('') +
      '<div class="empty" data-empty hidden>No notes match your search. Try a different keyword.</div></div></div></section>';
  }

  function pagerHtml(list, idx, base) {
    var prev = list[idx - 1], next = list[idx + 1];
    if (!prev && !next) return '';
    return '<nav class="pager" aria-label="More">' +
      (prev ? '<a class="card prev" href="#/' + base + '/' + esc(prev.slug) + '"><small>← Previous</small><strong>' + esc(prev.title) + '</strong></a>' : '<span></span>') +
      (next ? '<a class="card next" href="#/' + base + '/' + esc(next.slug) + '"><small>Next →</small><strong>' + esc(next.title) + '</strong></a>' : '<span></span>') + '</nav>';
  }

  function commentsShell(target) {
    return '<section class="comments" data-comments="' + esc(target) + '" aria-live="polite"><h2>Comments</h2><div data-cmt-body><p class="note-line">Loading comments…</p></div></section>';
  }

  function projectView(slug) {
    var idx = -1; PROJECTS.forEach(function (p, i) { if (p.slug === slug) idx = i; });
    if (idx < 0) return null;
    var p = PROJECTS[idx];
    setMeta(p.title, p.summary, p.image, 'projects/' + p.slug);
    return '<section class="article-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> / <a href="#/projects">Projects</a> / <span>' + esc(p.title) + '</span></nav>' +
      '<div class="meta"><span class="chip chip-accent">' + esc(p.category) + '</span>' + (p.sample ? '<span class="chip chip-sample">Sample</span>' : '') + '</div>' +
      '<h1 style="margin-top:14px">' + esc(p.title) + '</h1><p class="lead">' + esc(p.tagline || p.summary) + '</p>' +
      '<div class="stack" style="margin-top:14px">' + stackChips(p.stack) + '</div>' +
      '<div class="article-tools">' + extBtn(p.demo, 'Live demo', 'external', true) + extBtn(p.code, 'Source code', 'code', !p.demo) + bmButton('project:' + p.slug) +
      '<button class="btn btn-ghost btn-sm" type="button" data-action="copy-link">' + ico('link') + 'Copy link</button></div>' +
      ((p.facts && p.facts.length) ? '<div class="facts">' + p.facts.map(function (f) { return '<div class="card fact"><small>' + esc(f.k) + '</small><strong>' + esc(f.v) + '</strong></div>'; }).join('') + '</div>' : '') +
      '</div></section>' +
      '<section class="wrap">' +
      (p.image ? '<figure class="figure" data-figure><a href="' + esc(p.image) + '" target="_blank" rel="noopener"><img src="' + esc(p.image) + '" alt="' + esc(p.title) + ' project guide" data-fallback="figure"></a><figcaption>' + esc(p.imageCaption || '') + '</figcaption></figure>' : '') +
      '<div class="prose">' + md(p.body, p) + '</div>' + pagerHtml(PROJECTS, idx, 'projects') + commentsShell('project:' + p.slug) +
      '</section>';
  }

  function noteView(slug) {
    var idx = -1; NOTES.forEach(function (n, i) { if (n.slug === slug) idx = i; });
    if (idx < 0) return null;
    var n = NOTES[idx];
    setMeta(n.title, n.summary, null, 'notes/' + n.slug);
    return '<section class="article-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> / <a href="#/notes">Tech  Notes</a> / <span>' + esc(n.category) + '</span></nav>' +
      '<div class="meta"><span class="chip chip-accent">' + esc(n.category) + '</span>' + (n.sample ? '<span class="chip chip-sample">Sample</span>' : '') +
      '<span class="chip">' + esc(fmtDate(n.date)) + '</span><span class="chip">' + readMins(n.content) + ' min read</span></div>' +
      '<h1 style="margin-top:14px">' + esc(n.title) + '</h1><p class="lead">' + esc(n.summary) + '</p>' +
      '<div class="article-tools">' + bmButton('note:' + n.slug) + '<button class="btn btn-ghost btn-sm" type="button" data-action="copy-link">' + ico('link') + 'Copy link</button></div></div></section>' +
      '<section class="wrap"><article class="prose">' + md(n.content) + '</article>' + pagerHtml(NOTES, idx, 'notes') + commentsShell('note:' + n.slug) + '</section>';
  }

  function aboutView() {
    var skills = SITE.skills || {};
    return '<section class="page-head"><div class="wrap"><div class="eyebrow">About</div><h1>Hi, I\'m <span class="grad-text">' + esc(SITE.owner) + '</span></h1></div></section>' +
      '<section class="section" style="padding-top:10px"><div class="wrap"><div class="two-col">' +
        '<div class="card panel reveal"><h3>My story</h3>' + (SITE.about || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
          '<h3 style="margin-top:22px">Right now I\'m focused on</h3><ul class="prose" style="padding-left:20px;margin:0">' + (SITE.focus || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="card panel reveal"><h3>Tools I work with</h3>' + Object.keys(skills).map(function (g) {
          return '<div class="skill-group"><small>' + esc(g) + '</small><div class="stack">' + stackChips(skills[g]) + '</div></div>';
        }).join('') + '</div></div>' +
      '<div class="card cta-band reveal" style="margin-top:20px"><h2>Want to work together?</h2><p>Send a message, or check out what I\'ve built so far.</p>' +
        '<div class="hero-cta" style="justify-content:center"><a class="btn btn-primary" href="#/contact">Contact me</a><a class="btn btn-ghost" href="#/projects">See projects</a>' +
        (SITE.resume ? '<a class="btn btn-ghost" href="' + esc(SITE.resume) + '" download>' + ico('download') + 'Resume</a>' : '') + '</div></div></div></section>';
  }

  function contactView() {
    return '<section class="page-head"><div class="wrap"><div class="eyebrow">Contact</div><h1>Let\'s <span class="grad-text">connect</span></h1>' +
      '<p>Questions, feedback or collaboration ideas are all welcome.</p></div></section>' +
      '<section class="section" style="padding-top:10px"><div class="wrap"><div class="two-col">' +
        '<div class="card panel reveal"><h3>Find me online</h3><p>The quickest way is email. You can copy the address with one click.</p><div class="link-list">' +
          '<button type="button" data-action="copy-email">' + ico('copy') + '<span>' + esc(SITE.email) + ' (click to copy)</span></button>' +
          '<a href="' + esc(safeUrl(SITE.github)) + '" target="_blank" rel="noopener noreferrer">' + ico('github') + '<span>GitHub</span></a>' +
          '<a href="' + esc(safeUrl(SITE.linkedin)) + '" target="_blank" rel="noopener noreferrer">' + ico('linkedin') + '<span>LinkedIn</span></a></div></div>' +
        '<div class="card panel reveal"><h3>Send a message</h3><form class="form" id="contact-form" novalidate>' +
          '<label>Your name<input name="name" type="text" maxlength="80" autocomplete="name" required></label>' +
          '<label>Your email<input name="email" type="email" maxlength="120" autocomplete="email" required></label>' +
          '<label>Message<textarea name="message" rows="5" maxlength="2000" required></textarea></label>' +
          '<div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>' +
          '<div class="err" id="form-err" role="alert"></div>' +
          '<button class="btn btn-primary" type="submit">' + ico('mail') + 'Send message</button></form></div>' +
      '</div></div></section>';
  }

  function bookmarksView() {
    var head = '<section class="page-head"><div class="wrap"><div class="eyebrow">Saved</div><h1>Your <span class="grad-text">bookmarks</span></h1>' +
      '<p>Projects and notes you saved. They are linked to your account.</p></div></section>';
    if (!Auth.user) {
      return head + '<section class="section" style="padding-top:10px"><div class="wrap"><div class="card panel"><h3>Sign in to see your bookmarks</h3>' +
        '<p>Bookmarking and comments need a quick sign-in. Reading everything on the site never does.</p><button class="btn btn-primary" type="button" data-action="login">Sign in</button></div></div></section>';
    }
    var items = Auth.bookmarks.map(function (k) {
      var parts = k.split(':'), slug = parts[1];
      if (parts[0] === 'project') { var p = PROJECTS.filter(function (x) { return x.slug === slug; })[0]; return p ? projectCard(p) : ''; }
      var n = NOTES.filter(function (x) { return x.slug === slug; })[0]; return n ? noteCard(n) : '';
    }).join('');
    return head + '<section class="section" style="padding-top:10px"><div class="wrap">' +
      (items ? '<div class="grid">' + items + '</div>' : '<div class="empty">Nothing saved yet. Tap the bookmark icon on any project or note.</div>') + '</div></section>';
  }

  function notFoundView() {
    setMeta('Page not found', 'This page does not exist.', null, '');
    return '<section class="not-found"><div><div class="big grad-text">404</div><h1>Page not found</h1><p style="color:var(--muted)">That page does not exist or has moved.</p>' +
      '<a class="btn btn-primary" href="#/">Back to home</a></div></section>';
  }

  /* =========================================================
     Router + page transition
     ========================================================= */
  var view = $('#view'), curtain = $('#curtain'), typedTimer = null, busy = false, firstRender = true;

  function route() { return location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent); }

  function renderCurrent() {
    clearTimeout(typedTimer);
    var r = route(), html = null, key = r[0] || '';
    if (!r.length) { setMeta('', SITE.description, null, ''); html = heroView(); }
    else if (key === 'projects' && !r[1]) { setMeta('Projects', 'IoT, AI/ML, web and automation projects by ' + SITE.owner + '.', null, 'projects'); html = projectsView(); }
    else if (key === 'projects') { html = projectView(r[1]); }
    else if (key === 'notes' && !r[1]) { setMeta('Tech  Notes', 'Study notes and Tech  writing on Python, DBMS, Java and IoT.', null, 'notes'); html = notesView(); }
    else if (key === 'notes') { html = noteView(r[1]); }
    else if (key === 'about' && !r[1]) { setMeta('About', SITE.about && SITE.about[0], null, 'about'); html = aboutView(); }
    else if (key === 'contact' && !r[1]) { setMeta('Contact', 'Get in touch with ' + SITE.owner + '.', null, 'contact'); html = contactView(); }
    else if (key === 'bookmarks' && !r[1]) { setMeta('Bookmarks', 'Your saved projects and notes.', null, 'bookmarks'); html = bookmarksView(); }
    if (html == null) html = notFoundView();
    view.innerHTML = html;
    $$('#nav-links a').forEach(function (a) {
      var on = a.getAttribute('data-route') === (key === 'bookmarks' ? '__none' : key);
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('#nav').classList.remove('open'); $('#nav-toggle').setAttribute('aria-expanded', 'false');
    afterRender();
  }

  function goTransition() {
    if (firstRender) { firstRender = false; renderCurrent(); return; }
    if (reduceMotion) { renderCurrent(); window.scrollTo(0, 0); return; }
    if (busy) return;               // render() reads the latest hash when the curtain is down
    busy = true;
    curtain.className = 'cover';
    setTimeout(function () {
      renderCurrent();
      window.scrollTo(0, 0);
      busy = false;
      curtain.className = 'reveal';
      setTimeout(function () { if (curtain.className === 'reveal') curtain.className = ''; }, 700);
      view.focus({ preventScroll: true });
    }, 560);
  }

  /* ---------- after each render: reveal, filters, typing, counters, comments ---------- */
  var io;
  function afterRender() {
    // staggered scroll reveal
    if (io) io.disconnect();
    var els = $$('.reveal', view);
    if (!('IntersectionObserver' in window) || reduceMotion) { els.forEach(function (e) { e.classList.add('visible'); }); }
    else {
      var groups = new Map();
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target, parent = el.parentNode;
          var n = groups.get(parent) || 0; groups.set(parent, n + 1);
          el.style.transitionDelay = (Math.min(n, 5) * 90) + 'ms';
          el.classList.add('visible');
          io.unobserve(el);
          setTimeout(function () { el.style.transitionDelay = ''; }, 1300);
          setTimeout(function () { groups.set(parent, Math.max(0, (groups.get(parent) || 1) - 1)); }, 500);
          $$('[data-count]', el).forEach(countUp);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      els.forEach(function (e) { io.observe(e); });
    }
    if (reduceMotion) $$('[data-count]', view).forEach(function (e) { e.textContent = e.getAttribute('data-count'); });

    // typed headline
    var t = $('#typed', view);
    if (t) startTyping(t);

    // filters
    $$('[data-filter-root]', view).forEach(initFilter);

    // sync bookmark buttons + comments
    syncBookmarks();
    $$('[data-comments]', view).forEach(initComments);
  }

  function countUp(el) {
    var to = +el.getAttribute('data-count') || 0, start = null;
    if (reduceMotion || !to) { el.textContent = to; return; }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 900);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function startTyping(el) {
    var phrases = SITE.typed || ['things.'], pi = 0, ci = 0, del = false;
    if (reduceMotion) { el.textContent = phrases[0]; return; }
    function tick() {
      var full = phrases[pi];
      ci += del ? -1 : 1;
      el.textContent = full.slice(0, ci);
      var wait = del ? 28 : 55;
      if (!del && ci === full.length) { del = true; wait = 1700; }
      else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; wait = 350; }
      typedTimer = setTimeout(tick, wait);
    }
    typedTimer = setTimeout(tick, 600);
  }

  function initFilter(root) {
    var cat = 'all', q = '', timer;
    var items = $$('[data-item]', root), empty = $('[data-empty]', root), line = $('[data-count-line]', root), search = $('[data-search]', root);
    function update(first) {
      var apply = function () {
        var shown = 0;
        items.forEach(function (el) {
          var ok = (cat === 'all' || el.getAttribute('data-cat') === cat) && (!q || el.getAttribute('data-text').indexOf(q) > -1);
          el.hidden = !ok; if (ok) shown++;
        });
        if (empty) empty.hidden = shown > 0;
        if (line) line.textContent = 'Showing ' + shown + ' of ' + items.length;
        if (!first) {
          requestAnimationFrame(function () {
            var n = 0;
            items.forEach(function (el) {
              if (el.hidden) return;
              el.style.transitionDelay = (Math.min(n++, 8) * 45) + 'ms';
              el.classList.remove('fading');
              setTimeout(function () { el.style.transitionDelay = ''; }, 900);
            });
          });
        }
      };
      if (first || reduceMotion) { apply(); return; }
      items.forEach(function (el) { if (!el.hidden) el.classList.add('fading'); });
      clearTimeout(timer); timer = setTimeout(apply, 170);
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      cat = b.getAttribute('data-filter');
      $$('[data-filter]', root).forEach(function (x) { x.classList.toggle('active', x === b); });
      update();
    });
    if (search) search.addEventListener('input', function () { q = search.value.trim().toLowerCase(); update(); });
    update(true);
  }

  /* ---------- bookmarks UI ---------- */
  function syncBookmarks() {
    $$('.bm-btn').forEach(function (b) {
      var on = Auth.isBookmarked(b.getAttribute('data-key'));
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
      b.title = on ? 'Remove bookmark' : 'Bookmark';
    });
  }

  /* ---------- comments UI ---------- */
  var lastPost = 0;
  function initComments(box) {
    var target = box.getAttribute('data-comments'), body = $('[data-cmt-body]', box);
    var token = String(Date.now()) + Math.random(); box.setAttribute('data-token', token);

    function composer() {
      if (!Auth.user) {
        return '<div class="card composer"><p style="margin:0 0 12px;color:var(--muted)">Sign in to join the discussion. Reading is open to everyone.</p><button class="btn btn-primary btn-sm" type="button" data-action="login">Sign in to comment</button></div>';
      }
      return '<form class="card composer" data-cmt-form><label class="sr-only" for="cmt-text">Write a comment</label>' +
        '<textarea id="cmt-text" maxlength="1000" placeholder="Share a thought or question…" required></textarea>' +
        '<div class="row"><span>Commenting as <strong>' + esc(Auth.user.name) + '</strong></span><button class="btn btn-primary btn-sm" type="submit">Post comment</button></div></form>';
    }
    function item(c) {
      var mine = Auth.user && Auth.user.uid === c.uid;
      return '<div class="cmt" data-cid="' + esc(c.id) + '"><span class="avatar">' + (c.photo && safeUrl(c.photo) ? '<img src="' + esc(c.photo) + '" alt="" referrerpolicy="no-referrer" data-fallback="avatar">' : esc(initials(c.name))) + '</span>' +
        '<div class="cmt-body"><div class="cmt-top"><strong>' + esc(c.name) + '</strong><time>' + esc(timeAgo(c.at)) + '</time>' +
        (mine ? '<button class="link-btn" type="button" data-action="del-comment" data-id="' + esc(c.id) + '">Delete</button>' : '') + '</div>' +
        '<p class="cmt-text">' + esc(c.text) + '</p></div></div>';
    }
    function draw(list) {
      if (box.getAttribute('data-token') !== token) return;
      body.innerHTML = composer() +
        '<div data-cmt-list>' + (list.length ? list.map(item).join('') : '<p class="note-line">No comments yet. Be the first.</p>') + '</div>' +
        (Auth.mode === 'demo' ? '<p class="note-line">Demo mode: comments are saved only in this browser. Add your Firebase keys to make them public.</p>' : '');
      var f = $('[data-cmt-form]', box);
      if (f) f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ta = $('textarea', f), text = ta.value.trim().slice(0, 1000);
        if (!text) return;
        if (Date.now() - lastPost < 8000) { toast('Please wait a few seconds before posting again.'); return; }
        var btn = $('button[type=submit]', f); btn.disabled = true;
        Comments.add(target, text).then(function (c) {
          lastPost = Date.now(); list.unshift(c); draw(list); toast('Comment posted');
        }).catch(function () { btn.disabled = false; toast('Could not post comment. Please try again.'); });
      });
      box._list = list;
    }
    Comments.list(target).then(draw).catch(function () { body.innerHTML = '<p class="note-line">Comments could not be loaded right now.</p>'; });
    box._redraw = function () { draw(box._list || []); };
  }

  /* ---------- login modal ---------- */
  var loginBg = $('#login-bg'), lastFocus = null;
  function openLogin() {
    lastFocus = document.activeElement;
    var demo = Auth.mode === 'demo';
    $('#login-modal').innerHTML = '<button class="x" type="button" data-action="close-login" aria-label="Close">' + ico('close') + '</button>' +
      '<h3 id="login-title">Sign in to Tekk Connect</h3><p>Sign in to bookmark projects and notes, and to leave comments. Reading is always free and open.</p>' +
      (demo
        ? '<span class="demo-tag">Demo mode: Firebase keys not added yet</span><form id="demo-form"><input id="demo-name" type="text" maxlength="40" placeholder="Your name (demo only)" autocomplete="nickname" required><button class="btn btn-primary" type="submit">Continue in demo mode</button></form>' +
          '<p style="font-size:.82rem;margin:12px 0 0">Real Google sign-in turns on after you add your Firebase keys in <code>js/firebase-config.js</code> and publish the site.</p>'
        : '<button class="btn btn-primary" type="button" data-action="google-login">Continue with Google</button><p style="font-size:.82rem;margin:12px 0 0">We only use your name and profile photo to show your comments. See the <a href="privacy.html">Privacy Policy</a>.</p>');
    loginBg.classList.add('open'); loginBg.setAttribute('aria-hidden', 'false');
    setTimeout(function () { var f = $('#demo-name') || $('#login-modal .btn'); if (f) f.focus(); }, 60);
  }
  function closeLogin() {
    loginBg.classList.remove('open'); loginBg.setAttribute('aria-hidden', 'true');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- auth slot in nav ---------- */
  function renderAuthSlot() {
    var slot = $('#auth-slot');
    if (!Auth.user) {
      slot.innerHTML = '<button class="btn btn-ghost btn-sm" type="button" data-action="login">Sign in</button>';
      return;
    }
    var u = Auth.user;
    slot.innerHTML = '<div class="user-menu" id="user-menu"><button class="user-btn" type="button" data-action="user-menu" aria-haspopup="true" aria-expanded="false"><span class="avatar">' +
      (u.photo && safeUrl(u.photo) ? '<img src="' + esc(u.photo) + '" alt="" referrerpolicy="no-referrer" data-fallback="avatar">' : esc(initials(u.name))) + '</span><span class="nm">' + esc(u.name) + '</span></button>' +
      '<div class="dropdown"><div class="who"><strong>' + esc(u.name) + '</strong>' + (Auth.mode === 'demo' ? 'Demo account' : esc(u.email)) + '</div>' +
      '<a href="#/bookmarks">' + ico('bookmark') + ' Bookmarks (' + Auth.bookmarks.length + ')</a>' +
      '<button type="button" data-action="logout">' + ico('logout') + ' Sign out</button></div></div>';
  }

  /* ---------- contact form ---------- */
  var formShownAt = 0;
  function handleContact(form) {
    var err = $('#form-err'), d = new FormData(form);
    var name = String(d.get('name') || '').trim(), email = String(d.get('email') || '').trim(), message = String(d.get('message') || '').trim();
    err.textContent = '';
    if (d.get('website')) { toast('Thanks! Your message was sent.'); form.reset(); return; }      // honeypot: bots only
    if (Date.now() - formShownAt < 3000) { err.textContent = 'Please take a moment to fill in the form, then try again.'; return; }
    if (name.length < 2) { err.textContent = 'Please enter your name.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; return; }
    if (message.length < 10) { err.textContent = 'Your message is a bit short. Please add a few more words.'; return; }
    if (SITE.formEndpoint && /^https:\/\//.test(SITE.formEndpoint)) {
      var btn = $('button[type=submit]', form); btn.disabled = true;
      fetch(SITE.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ name: name, email: email, message: message }) })
        .then(function (r) { if (!r.ok) throw new Error(); toast('Thanks! Your message was sent.'); form.reset(); })
        .catch(function () { err.textContent = 'Could not send right now. Please email me directly.'; })
        .then(function () { btn.disabled = false; });
    } else {
      var body = message + '\n\n— ' + name + ' (' + email + ')';
      window.location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Message from ' + name + ' via Tekk Connect') + '&body=' + encodeURIComponent(body);
      toast('Opening your email app…');
    }
  }

  /* =========================================================
     Global events (delegated)
     ========================================================= */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-action]');
    if (!a) {
      var um = $('#user-menu'); if (um && !e.target.closest('#user-menu')) { um.classList.remove('open'); }
      if (e.target === loginBg) closeLogin();
      return;
    }
    var act = a.getAttribute('data-action');
    if (act === 'copy-code') {
      var code = $('pre', a.closest('.code')).textContent;
      copyText(code).then(function () {
        a.classList.add('copied'); $('span', a).textContent = 'Copied!';
        setTimeout(function () { a.classList.remove('copied'); $('span', a).textContent = 'Copy code'; }, 1800);
      }).catch(function () { toast('Press Ctrl+C to copy: select the code manually.'); });
    } else if (act === 'copy-email') {
      copyText(SITE.email).then(function () { toast('Email copied: ' + SITE.email); }, function () { toast(SITE.email); });
    } else if (act === 'copy-link') {
      copyText(location.href).then(function () { toast('Link copied'); }, function () { toast('Copy the address from your browser bar'); });
    } else if (act === 'bookmark') {
      if (!Auth.user) { openLogin(); return; }
      var on = Auth.toggleBookmark(a.getAttribute('data-key'));
      toast(on ? 'Saved to bookmarks' : 'Removed from bookmarks');
      if (route()[0] === 'bookmarks') renderCurrent();
    } else if (act === 'login') { openLogin(); }
    else if (act === 'close-login') { closeLogin(); }
    else if (act === 'google-login') {
      Auth.signInGoogle().then(closeLogin).catch(function (err) {
        toast(err && err.code === 'auth/popup-closed-by-user' ? 'Sign-in cancelled' : 'Google sign-in failed. Check your Firebase setup.');
      });
    } else if (act === 'user-menu') {
      var m = $('#user-menu'); var open = m.classList.toggle('open'); a.setAttribute('aria-expanded', String(open));
    } else if (act === 'logout') {
      Auth.signOut().then(function () { toast('Signed out'); if (route()[0] === 'bookmarks') renderCurrent(); });
    } else if (act === 'del-comment') {
      var box = a.closest('[data-comments]'), id = a.getAttribute('data-id');
      Comments.remove(box.getAttribute('data-comments'), id).then(function () {
        box._list = (box._list || []).filter(function (c) { return c.id !== id; }); box._redraw(); toast('Comment deleted');
      }).catch(function () { toast('Could not delete comment.'); });
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id === 'contact-form') { e.preventDefault(); handleContact(e.target); }
    else if (e.target.id === 'demo-form') { e.preventDefault(); Auth.signInDemo($('#demo-name').value); closeLogin(); toast('Signed in (demo mode)'); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (loginBg.classList.contains('open')) closeLogin(); var um = $('#user-menu'); if (um) um.classList.remove('open'); }
    if (e.key === 'Tab' && loginBg.classList.contains('open')) {          // simple focus trap
      var f = $$('#login-modal button, #login-modal input, #login-modal a'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // images that fail to load (e.g. screenshot not added yet) fall back gracefully
  document.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG') return;
    var fb = t.getAttribute('data-fallback'); if (!fb) return;
    var fig = t.closest('[data-figure]'); if (fig) fig.remove(); else t.remove();
  }, true);

  // spotlight on cards + ambient glow
  var raf = 0;
  document.addEventListener('pointermove', function (e) {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      document.body.style.setProperty('--gx', e.clientX + 'px');
      document.body.style.setProperty('--gy', e.clientY + 'px');
      var c = e.target.closest && e.target.closest('.card');
      if (c) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    });
  }, { passive: true });

  // scroll: progress bar, navbar background, back-to-top
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop, h = document.documentElement.scrollHeight - window.innerHeight;
      $('#progress').style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
      $('#nav').classList.toggle('scrolled', y > 12);
      $('#to-top').classList.toggle('show', y > 600);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    $('#theme-btn').innerHTML = ico(t === 'dark' ? 'sun' : 'moon');
    $('#theme-btn').setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#0B0D10' : '#f5f7fb');
  }
  var theme = store.get('tc_theme') === 'light' ? 'light' : 'dark';
  applyTheme(theme);
  $('#theme-btn').addEventListener('click', function () { theme = theme === 'dark' ? 'light' : 'dark'; store.set('tc_theme', theme); applyTheme(theme); });

  /* ---------- static chrome ---------- */
  $('#nav-toggle').innerHTML = ico('menu');
  $('#nav-toggle').addEventListener('click', function () {
    var nav = $('#nav'), open = nav.classList.toggle('open');
    this.setAttribute('aria-expanded', String(open)); this.innerHTML = ico(open ? 'close' : 'menu');
  });
  $('#to-top').innerHTML = ico('up');
  $('#to-top').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  $('#year').textContent = new Date().getFullYear();
  $('#foot-links').innerHTML =
    '<li><a href="' + esc(safeUrl(SITE.github)) + '" target="_blank" rel="noopener noreferrer">GitHub</a></li>' +
    '<li><a href="' + esc(safeUrl(SITE.linkedin)) + '" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>' +
    '<li><a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + '</a></li>';

  // storage notice
  if (!store.get('tc_notice')) { $('#notice').classList.add('show'); }
  $('#notice-ok').addEventListener('click', function () { store.set('tc_notice', '1'); $('#notice').classList.remove('show'); });

  /* ---------- auth changes refresh the UI ---------- */
  Auth.onChange(function () {
    renderAuthSlot(); syncBookmarks();
    $$('[data-comments]', view).forEach(function (b) { if (b._redraw) b._redraw(); });
    if (route()[0] === 'bookmarks') renderCurrent();
  });

  /* ---------- start ---------- */
  window.addEventListener('hashchange', goTransition);
  formShownAt = Date.now();
  var formWatch = new MutationObserver(function () { if ($('#contact-form', view)) formShownAt = Date.now(); });
  formWatch.observe(view, { childList: true });

  initAuth();
  renderAuthSlot();
  goTransition();
  onScroll();

  // intro loader
  var loaderStart = Date.now();
  function hideLoader() {
    var l = $('#loader'); if (!l) return;
    var wait = Math.max(0, 900 - (Date.now() - loaderStart));
    setTimeout(function () { l.classList.add('done'); setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 800); }, wait);
  }
  if (document.readyState === 'complete') hideLoader(); else window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 3500);
})();
