/* قالب‌ساز — دادهٔ نمونه‌های قالب و کارت مشترک */
(function () {
  'use strict';

  var GS = (window.GS = window.GS || {});

  GS.categories = [
    { id: 'all', label: 'همه' },
    { id: 'kitchen', label: 'آشپزخانه' },
    { id: 'sweets', label: 'شیرینی و شکلات' },
    { id: 'craft', label: 'صنایع دستی و هنری' },
    { id: 'industrial', label: 'صنعتی' }
  ];

  GS.materials = [
    'سیلیکون غذایی',
    'سیلیکون صنعتی',
    'رزین اپوکسی',
    'گچ معماری',
    'لاستیک صنعتی',
    'آلومینیوم'
  ];

  GS.templates = [
    {
      slug: 'cake-sphere',
      name: 'قالب نیم‌کرهٔ کیک',
      category: 'kitchen',
      desc: 'قالب سیلیکونی نیم‌کره برای کیک‌های سه‌بعدی و دسرهای مناسبتی. سطح داخلی صاف است و جزئیات را یکنواخت به خمیر منتقل می‌کند.',
      length: 28, width: 18, height: 5, quantity: 2, material: 'سیلیکون غذایی', thickness: 4,
      image: '/assets/img/templates/cake-sphere.svg'
    },
    {
      slug: 'dessert-ring',
      name: 'قالب حلقهٔ دسر',
      category: 'kitchen',
      desc: 'قالب حلقه‌ای برای دسر، ژله و کیک‌های لایه‌ای. لبه‌های گرد دارد و جدا شدن دسر از قالب آسان است.',
      length: 24, width: 24, height: 6, quantity: 4, material: 'سیلیکون غذایی', thickness: 4,
      image: '/assets/img/templates/dessert-ring.svg'
    },
    {
      slug: 'chocolate-bar',
      name: 'قالب تخته‌شکلات',
      category: 'sweets',
      desc: 'قالب صفحه‌ای با خانه‌های منظم برای تخته‌شکلات دست‌ساز و شکلات مغزدار. خانه‌ها هم‌اندازه‌اند تا وزن تکه‌ها برابر شود.',
      length: 20, width: 10, height: 1.5, quantity: 6, material: 'سیلیکون غذایی', thickness: 3,
      image: '/assets/img/templates/chocolate-bar.svg'
    },
    {
      slug: 'chocolate-bites',
      name: 'قالب شکلات تکه‌ای',
      category: 'sweets',
      desc: 'قالب چندحفره با نقش‌های قلب، ستاره و شش‌گوش برای شکلات‌های کوچک، پرالین و تزئین کیک.',
      length: 26, width: 16, height: 2, quantity: 3, material: 'سیلیکون غذایی', thickness: 3,
      image: '/assets/img/templates/chocolate-bites.svg'
    },
    {
      slug: 'soap-leaf',
      name: 'قالب برگ برای صابون',
      category: 'craft',
      desc: 'قالب طرح برگ با رگه‌های طبیعی برای صابون دست‌ساز و کارهای رزینی. رگه‌ها با جزئیات روی محصول می‌افتند.',
      length: 9, width: 6, height: 2.5, quantity: 5, material: 'سیلیکون صنعتی', thickness: 3,
      image: '/assets/img/templates/soap-leaf.svg'
    },
    {
      slug: 'resin-oval',
      name: 'قالب بیضی رزین',
      category: 'craft',
      desc: 'قالب بیضی با لبهٔ شیب‌دار برای زیرلیوانی، جاکلیدی و لوازم رزینی. سطح صاف و بدون حباب تحویل می‌شود.',
      length: 14, width: 10, height: 1.8, quantity: 4, material: 'رزین اپوکسی', thickness: 3,
      image: '/assets/img/templates/resin-oval.svg'
    },
    {
      slug: 'rubber-gasket',
      name: 'قالب واشر لاستیکی',
      category: 'industrial',
      desc: 'قالب چندحفره برای تولید واشر لاستیکی با اندازهٔ یکسان. سطح تمیز و بدون پلیسه دارد.',
      length: 16, width: 12, height: 2, quantity: 4, material: 'لاستیک صنعتی', thickness: 3,
      image: '/assets/img/templates/rubber-gasket.svg'
    },
    {
      slug: 'aluminum-hex',
      name: 'قطعهٔ آلومینیومی شش‌گوش',
      category: 'industrial',
      desc: 'قطعهٔ فلزی شش‌گوش برای ساخت بوش و قطعهٔ صنعتی. با ماشین‌کاری دقیق و اندازهٔ یکنواخت ساخته می‌شود.',
      length: 12, width: 12, height: 4, quantity: 2, material: 'آلومینیوم', thickness: 5,
      image: '/assets/img/templates/aluminum-hex.svg'
    }
  ];

  GS.categoryLabel = function (id) {
    for (var i = 0; i < GS.categories.length; i += 1) {
      if (GS.categories[i].id === id) return GS.categories[i].label;
    }
    return '';
  };

  GS.templateBySlug = function (slug) {
    for (var i = 0; i < GS.templates.length; i += 1) {
      if (GS.templates[i].slug === slug) return GS.templates[i];
    }
    return null;
  };

  GS.dimsText = function (item) {
    return GS.fmtNum(item.length) + '×' + GS.fmtNum(item.width) + '×' + GS.fmtNum(item.height) + ' سانتی‌متر';
  };

  /* عدد اعشاری ساده با نقطهٔ لاتین */
  GS.fmtNum = function (n) {
    var num = Number(n);
    if (!isFinite(num)) return '—';
    return String(Math.round(num * 100) / 100);
  };

  /* نرمال‌سازی متن برای جست‌وجوی فارسی */
  GS.normText = function (value) {
    return GS.toLatinDigits(String(value || ''))
      .replace(/[يی]/g, 'ی')
      .replace(/[كک]/g, 'ک')
      .replace(/[ۀهة]/g, 'ه')
      .replace(/[أإآا]/g, 'ا')
      .replace(/[ؤو]/g, 'و')
      .replace(/[\u200c\u200e\u200f\u064b-\u065f]/g, ' ')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  };

  GS.templateCard = function (tpl) {
    var name = GS.esc(tpl.name);
    var specs = GS.esc(GS.dimsText(tpl));
    var material = GS.esc(tpl.material);
    var cat = GS.esc(GS.categoryLabel(tpl.category));
    return '' +
      '<article class="tpl-card" data-cat="' + GS.esc(tpl.category) + '">' +
        '<div class="tpl-media">' +
          '<img src="' + GS.esc(tpl.image) + '" alt="نمونهٔ ' + name + '" width="400" height="300" decoding="async">' +
        '</div>' +
        '<div class="tpl-body">' +
          '<h3 class="tpl-name"><a href="/order.html?template=' + encodeURIComponent(tpl.slug) + '">' + name + '</a></h3>' +
          '<p class="tpl-desc">' + GS.esc(tpl.desc) + '</p>' +
          '<p class="tpl-specs">' + GS.ic('ruler') + '<span>' + specs + '</span><span class="sep">·</span><span>' + material + '</span></p>' +
          '<div class="tpl-foot">' +
            '<span class="tpl-cat">' + cat + '</span>' +
            '<span class="tpl-link">سفارش این قالب' + GS.ic('arrow-left') + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
  };
})();
