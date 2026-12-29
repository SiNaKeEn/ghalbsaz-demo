/* قالب‌ساز — ابزارهای مشترک: آیکون، منو، اعلان، تاریخ، تصاویر، انیمیشن */
(function () {
  'use strict';

  var GS = (window.GS = window.GS || {});

  /* ---------- آیکون‌های SVG ---------- */
  var PATHS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    'arrow-left': '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5L5 20"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/>',
    ruler: '<path d="M3 16L16 3l5 5L8 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    'x-circle': '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5 5-5.5"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    refresh: '<path d="M4 12a8 8 0 0 1 13.6-5.7L20 8M20 4v4h-4M20 12a8 8 0 0 1-13.6 5.7L4 16M4 20v-4h4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    logout: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
  };

  GS.svg = function (name, cls) {
    var body = PATHS[name] || PATHS.info;
    return '<svg' + (cls ? ' class="' + cls + '"' : '') +
      ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + '</svg>';
  };

  GS.ic = function (name, cls) {
    return '<span class="icon' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + GS.svg(name) + '</span>';
  };

  GS.hydrateIcons = function (root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      if (el.dataset.iconDone === '1') return;
      el.innerHTML = GS.svg(el.dataset.icon);
      el.dataset.iconDone = '1';
    });
  };

  /* ---------- متن، عدد و تاریخ ---------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  GS.esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ESC[c]; });
  };

  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  GS.toLatinDigits = function (value) {
    return String(value == null ? '' : value).replace(/[۰-۹٠-٩]/g, function (ch) {
      var i = FA_DIGITS.indexOf(ch);
      if (i > -1) return String(i);
      return String(AR_DIGITS.indexOf(ch));
    });
  };

  var dtfDate = null, dtfTime = null, dtfYear = null;
  try {
    dtfDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    dtfTime = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { hour: '2-digit', minute: '2-digit', hour12: false });
    dtfYear = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { year: 'numeric' });
  } catch (err) {
    dtfDate = dtfTime = dtfYear = null;
  }

  GS.fmtDate = function (iso, withTime) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    if (!dtfDate) {
      var out = d.toLocaleDateString('fa-IR');
      return withTime === false ? out : out + '، ساعت ' + d.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    }
    var date = dtfDate.format(d);
    if (withTime === false) return date;
    return date + '، ساعت ' + dtfTime.format(d);
  };

  GS.jalaliYear = function () {
    try {
      if (dtfYear) return dtfYear.format(new Date());
    } catch (err) { /* ignore */ }
    return String(new Date().getFullYear());
  };

  GS.fmtSize = function (bytes) {
    var n = Number(bytes) || 0;
    if (n < 1024) return n + ' بایت';
    if (n < 1024 * 1024) return Math.max(1, Math.round(n / 1024)) + ' کیلوبایت';
    return (n / (1024 * 1024)).toFixed(1).replace('.0', '') + ' مگابایت';
  };

  /* ---------- اعلان ---------- */
  GS.toast = function (message, type) {
    var region = document.getElementById('toasts');
    if (!region) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' toast--error' : '');
    el.setAttribute('role', 'status');
    el.innerHTML = GS.ic(type === 'error' ? 'x-circle' : 'check-circle') + '<span>' + GS.esc(message) + '</span>';
    region.appendChild(el);
    window.setTimeout(function () {
      el.classList.add('is-out');
      window.setTimeout(function () { el.remove(); }, 300);
    }, 3200);
  };

  /* ---------- کپی ---------- */
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  GS.copy = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  };

  /* ---------- تصاویر با اسکلتون ---------- */
  GS.bindImage = function (img) {
    if (!img || img.dataset.bound === '1') return;
    img.dataset.bound = '1';
    var media = img.closest('.tpl-media');
    var done = function () {
      img.classList.add('is-loaded');
      if (media) media.classList.add('is-ready');
    };
    var fail = function () {
      if (media) media.classList.add('is-ready', 'is-error');
    };
    if (img.complete) {
      if (img.naturalWidth > 0) done(); else fail();
    } else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', fail, { once: true });
    }
  };

  GS.initImages = function (root) {
    (root || document).querySelectorAll('.tpl-media img, img[data-fade]').forEach(GS.bindImage);
  };

  /* ---------- ظاهر شدن تدریجی ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- منوی موبایل و لینک فعال ---------- */
  function initHeader() {
    var body = document.body;
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');

    if (toggle && nav) {
      var setOpen = function (open) {
        body.classList.toggle('nav-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
        toggle.innerHTML = GS.svg(open ? 'close' : 'menu');
      };
      setOpen(false);
      toggle.addEventListener('click', function (e) {
        /* دکمه آیکون خود را بازنویسی می‌کند؛ بدون توقف رویداد، بررسی «کلیک بیرون» منو را فوراً می‌بندد. */
        e.stopPropagation();
        setOpen(!body.classList.contains('nav-open'));
      });
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) setOpen(false);
      });
      document.addEventListener('click', function (e) {
        if (body.classList.contains('nav-open') && !e.target.closest('.site-header')) setOpen(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && body.classList.contains('nav-open')) {
          setOpen(false);
          toggle.focus();
        }
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth >= 900 && body.classList.contains('nav-open')) setOpen(false);
      });
    }

    var page = body.dataset.page || '';
    document.querySelectorAll('.site-nav .nav-link').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('#')[0].replace('.html', '').replace(/^\/+/, '');
      if (href === '' || href === 'index') href = 'index';
      if (href === page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  /* ---------- بازگشت به بالا ---------- */
  function initToTop() {
    var btn = document.querySelector('.to-top');
    if (!btn) return;
    var onScroll = function () {
      btn.classList.toggle('is-visible', window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    btn.addEventListener('click', function () {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- بستن دیالوگ‌ها ---------- */
  function initDialogs() {
    document.addEventListener('click', function (e) {
      var closer = e.target.closest('[data-close-dialog]');
      if (closer) {
        var dlg = closer.closest('dialog');
        if (dlg) dlg.close();
        return;
      }
      if (e.target && e.target.tagName === 'DIALOG' && e.target.open) e.target.close();
    });
  }

  /* ---------- سال پانویس ---------- */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = GS.jalaliYear();
    });
  }

  /* ---------- دیالوگ کمکی ---------- */
  GS.openDialog = function (dlg) {
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  };
  GS.closeDialog = function (dlg) {
    if (!dlg) return;
    if (typeof dlg.close === 'function' && dlg.open) dlg.close();
    else dlg.removeAttribute('open');
  };

  document.addEventListener('DOMContentLoaded', function () {
    GS.hydrateIcons();
    initHeader();
    GS.initImages();
    initReveal();
    initToTop();
    initDialogs();
    initYear();
  });
})();
