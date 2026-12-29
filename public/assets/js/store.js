/* قالب‌ساز — ذخیره‌سازی سفارش‌ها در localStorage (دمو) */
(function () {
  'use strict';

  var GS = (window.GS = window.GS || {});
  var KEY = 'ghalbsaz_demo_orders_v1';

  GS.ORDERS_KEY = KEY;
  GS.ADMIN_SESSION_KEY = 'ghalbsaz_demo_admin';
  GS.STATUS = {
    pending: { label: 'در انتظار بررسی', cls: 'pending' },
    approved: { label: 'تأیید شد', cls: 'approved' },
    rejected: { label: 'رد شد', cls: 'rejected' }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  var SAMPLES = [
    {
      id: 'sample-1',
      code: 'SAMPLE-1',
      status: 'pending',
      template: 'cake-sphere',
      templateName: 'قالب نیم‌کرهٔ کیک',
      name: 'نگار محمدی',
      phone: '09121234567',
      description: 'برای کیک‌های مناسبتی و دسر استفاده می‌شود. لبه‌های قالب صاف و بدون پلیسه باشد و سطح داخلی کاملاً یکنواخت باشد.',
      length: 28,
      width: 18,
      height: 5,
      quantity: 2,
      material: 'سیلیکون غذایی',
      thickness: 4,
      blueprint: {
        name: 'blueprint-cake.svg',
        type: 'image/svg+xml',
        size: 2721,
        kind: 'image',
        dataUrl: '/assets/img/samples/sample-blueprint-1.svg'
      },
      avatar: {
        name: 'avatar-negar.svg',
        type: 'image/svg+xml',
        size: 859,
        kind: 'image',
        dataUrl: '/assets/img/samples/sample-avatar-1.svg'
      },
      createdAt: '2026-12-27T14:20:00',
      updatedAt: '2026-12-27T14:20:00',
      decidedAt: null,
      rejectReason: ''
    },
    {
      id: 'sample-2',
      code: 'SAMPLE-2',
      status: 'approved',
      template: 'rubber-gasket',
      templateName: 'قالب واشر لاستیکی',
      name: 'امیر رستگار',
      phone: '09351234568',
      description: 'برای تولید واشرهای لاستیکی با اندازهٔ یکسان. سطح داخلی کاملاً صاف باشد و حفره‌ها دقیقاً هم‌اندازه باشند.',
      length: 16,
      width: 12,
      height: 2,
      quantity: 4,
      material: 'لاستیک صنعتی',
      thickness: 3,
      blueprint: {
        name: 'blueprint-gasket.svg',
        type: 'image/svg+xml',
        size: 2244,
        kind: 'image',
        dataUrl: '/assets/img/samples/sample-blueprint-2.svg'
      },
      avatar: {
        name: 'avatar-amir.svg',
        type: 'image/svg+xml',
        size: 1062,
        kind: 'image',
        dataUrl: '/assets/img/samples/sample-avatar-2.svg'
      },
      createdAt: '2026-12-21T09:40:00',
      updatedAt: '2026-12-21T16:05:00',
      decidedAt: '2026-12-21T16:05:00',
      rejectReason: ''
    }
  ];

  var memory = null; // پشتیبان در صورت از کار افتادن کامل localStorage
  var subscribers = [];

  function readRaw() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return Array.isArray(data) ? data : null;
    } catch (err) {
      return null;
    }
  }

  /* کاهش پیش‌نمایش‌ها برای وقتی حافظهٔ مرورگر پر است */
  function reduceOrder(order) {
    var c = clone(order);
    ['blueprint', 'avatar'].forEach(function (key) {
      var att = c[key];
      if (att && att.kind === 'image' && typeof att.dataUrl === 'string' && att.dataUrl.indexOf('data:') === 0) {
        att.omitted = true;
        delete att.dataUrl;
      }
    });
    return c;
  }

  function persist(list) {
    var json;
    try {
      json = JSON.stringify(list);
      window.localStorage.setItem(KEY, json);
      return { ok: true, reduced: false, memoryOnly: false };
    } catch (err1) {
      try {
        json = JSON.stringify(list.map(reduceOrder));
        window.localStorage.setItem(KEY, json);
        return { ok: true, reduced: true, memoryOnly: false };
      } catch (err2) {
        memory = list;
        return { ok: false, reduced: true, memoryOnly: true };
      }
    }
  }

  function ensure() {
    if (memory) return memory;
    var data = readRaw();
    if (!data) {
      data = clone(SAMPLES);
      var res = persist(data);
      if (res.memoryOnly && memory) return memory;
    }
    return data;
  }

  function emit() {
    subscribers.forEach(function (fn) {
      try { fn(); } catch (err) { /* ignore */ }
    });
  }

  function normalizeCode(value) {
    var s = GS.toLatinDigits(value).toUpperCase().replace(/[\s\u200c\u200e\u200f]+/g, '');
    var m = s.match(/^MD-?(\d{6})$/);
    if (m) return 'MD-' + m[1];
    m = s.match(/^SAMPLE-?(\d+)$/);
    if (m) return 'SAMPLE-' + m[1];
    m = s.match(/^(\d{6})$/);
    if (m) return 'MD-' + m[1];
    return s;
  }

  function newCode(list) {
    var code;
    var tries = 0;
    do {
      code = 'MD-' + String(Math.floor(100000 + Math.random() * 900000));
      tries += 1;
    } while (tries < 50 && list.some(function (o) { return o.code === code; }));
    return code;
  }

  function findIn(list, code) {
    var wanted = normalizeCode(code);
    for (var i = 0; i < list.length; i += 1) {
      if (normalizeCode(list[i].code) === wanted) return list[i];
    }
    return null;
  }

  var api = {
    KEY: KEY,
    normalizeCode: normalizeCode,

    all: function () {
      return ensure().slice().sort(function (a, b) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    },

    get: function (code) {
      return findIn(ensure(), code);
    },

    add: function (input) {
      var list = ensure().slice();
      var now = new Date().toISOString();
      var order = {};
      Object.keys(input).forEach(function (k) { order[k] = input[k]; });
      order.id = 'ord-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
      order.code = newCode(list);
      order.status = 'pending';
      order.createdAt = now;
      order.updatedAt = now;
      order.decidedAt = null;
      order.rejectReason = '';
      list.push(order);
      var res = persist(list);
      emit();
      return { order: order, saved: res };
    },

    approve: function (code) {
      var list = ensure().slice();
      var item = findIn(list, code);
      if (!item) return null;
      var now = new Date().toISOString();
      item.status = 'approved';
      item.decidedAt = now;
      item.updatedAt = now;
      item.rejectReason = '';
      persist(list);
      emit();
      return item;
    },

    reject: function (code, reason) {
      var list = ensure().slice();
      var item = findIn(list, code);
      if (!item) return null;
      var now = new Date().toISOString();
      item.status = 'rejected';
      item.decidedAt = now;
      item.updatedAt = now;
      item.rejectReason = String(reason || '').trim();
      persist(list);
      emit();
      return item;
    },

    remove: function (code) {
      var list = ensure();
      var wanted = normalizeCode(code);
      var next = list.filter(function (o) { return normalizeCode(o.code) !== wanted; });
      if (next.length === list.length) return false;
      persist(next);
      emit();
      return true;
    },

    subscribe: function (fn) {
      if (typeof fn === 'function') subscribers.push(fn);
    },

    resetSamples: function () {
      var list = ensure();
      var hasSample = list.some(function (o) { return o.code === 'SAMPLE-1'; });
      if (hasSample) return false;
      persist(list.concat(clone(SAMPLES)));
      emit();
      return true;
    }
  };

  GS.store = api;

  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) {
      memory = null;
      emit();
    }
  });
})();
