/* قالب‌ساز — فرم چندمرحله‌ای سفارش قالب اختصاصی */
(function () {
  'use strict';

  var GS = window.GS;
  var STEP_LABELS = ['نقشه', 'عکس فروشنده', 'مشخصات', 'تماس', 'بررسی نهایی'];
  var NEXT_LABELS = [
    'مرحلهٔ بعد: عکس فروشنده',
    'مرحلهٔ بعد: ابعاد و مشخصات فنی',
    'مرحلهٔ بعد: توضیحات و اطلاعات تماس',
    'بررسی نهایی سفارش',
    'درخواست طراحی و ساخت قالب'
  ];
  var MAX_BYTES = 8 * 1024 * 1024;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('order-form');
    if (!form) return;

    function $(id) { return document.getElementById(id); }

    var wizardCard = $('wizard');
    var wizardView = $('wizard-view');
    var stepper = $('stepper');
    var backBtn = $('btn-back');
    var nextBtn = $('btn-next');
    var panels = Array.prototype.slice.call(form.querySelectorAll('.wizard-panel'));
    var reviewBox = $('review');
    var successBox = $('success');

    var step = 1;
    var state = { template: null, blueprint: null, avatar: null, submitting: false };

    var inputs = {
      length: $('length'),
      width: $('width'),
      height: $('height'),
      quantity: $('quantity'),
      material: $('material'),
      thickness: $('thickness'),
      desc: $('desc'),
      name: $('name'),
      phone: $('phone')
    };

    /* ---------- خطاها ---------- */
    function setError(id, msg) {
      var err = $(id + '-error');
      var field = $(id);
      if (err) {
        if (msg) {
          err.innerHTML = GS.ic('x-circle') + '<span>' + GS.esc(msg) + '</span>';
          err.hidden = false;
        } else {
          err.hidden = true;
          err.textContent = '';
        }
      }
      if (field) {
        field.classList.toggle('is-invalid', !!msg);
        if (msg) field.setAttribute('aria-invalid', 'true');
        else field.removeAttribute('aria-invalid');
      }
      var box = field && field.closest('.upload');
      if (box) box.classList.toggle('has-error', !!msg);
    }

    function focusField(id) {
      var target = (id === 'blueprint' || id === 'avatar') ? $(id + '-dropzone') : $(id);
      if (target && typeof target.focus === 'function') {
        try { target.focus(); } catch (err) { /* ignore */ }
      }
    }

    /* ---------- عدد و موبایل ---------- */
    function parseNumber(raw) {
      var s = GS.toLatinDigits(raw).trim().replace(/[٫,]/g, '.').replace(/\s+/g, '');
      if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
      return Number(s);
    }

    function checkDim(id, label) {
      var raw = inputs[id].value.trim();
      if (!raw) { setError(id, label + ' را وارد کنید.'); return false; }
      var n = parseNumber(raw);
      if (isNaN(n)) { setError(id, label + ' باید عدد باشد؛ مثلاً 12.5'); return false; }
      if (n < 0.5 || n > 500) { setError(id, label + ' باید بین 0.5 تا 500 سانتی‌متر باشد.'); return false; }
      setError(id, '');
      return true;
    }

    function normalizePhone(raw) {
      var s = GS.toLatinDigits(raw).replace(/[\s\-()._]/g, '');
      if (s.indexOf('+98') === 0) s = '0' + s.slice(3);
      else if (s.indexOf('0098') === 0) s = '0' + s.slice(4);
      else if (s.indexOf('98') === 0 && s.length === 12) s = '0' + s.slice(2);
      else if (s.indexOf('9') === 0 && s.length === 10) s = '0' + s;
      return s;
    }

    function checkName() {
      var v = inputs.name.value.trim().replace(/\s+/g, ' ');
      if (!v) { setError('name', 'نام و نام خانوادگی را وارد کنید.'); return false; }
      if (v.length < 3) { setError('name', 'نام باید حداقل 3 حرف باشد.'); return false; }
      setError('name', '');
      return true;
    }

    function checkPhone() {
      var raw = inputs.phone.value.trim();
      if (!raw) { setError('phone', 'شمارهٔ موبایل را وارد کنید.'); return false; }
      var p = normalizePhone(raw);
      if (!/^09\d{9}$/.test(p)) {
        setError('phone', 'شمارهٔ موبایل باید 11 رقم باشد و با 09 شروع شود؛ مثلاً 09121234567.');
        return false;
      }
      setError('phone', '');
      return true;
    }

    /* ---------- اعتبارسنجی هر مرحله ---------- */
    function validateStep(n) {
      var firstBad = null;
      function bad(id) { if (!firstBad) firstBad = id; }

      if (n === 1) {
        if (!state.blueprint) {
          setError('blueprint', 'فایل نقشه یا قالب اولیه را بارگذاری کنید.');
          bad('blueprint');
        } else {
          setError('blueprint', '');
        }
      }

      if (n === 3) {
        if (!checkDim('length', 'طول')) bad('length');
        if (!checkDim('width', 'عرض')) bad('width');
        if (!checkDim('height', 'ارتفاع')) bad('height');

        var qRaw = inputs.quantity.value.trim();
        if (!qRaw) { setError('quantity', 'تعداد را وارد کنید.'); bad('quantity'); }
        else {
          var q = parseNumber(qRaw);
          if (isNaN(q) || Math.floor(q) !== q || q < 1 || q > 5000) {
            setError('quantity', 'تعداد باید عددی صحیح بین 1 تا 5000 باشد.');
            bad('quantity');
          } else setError('quantity', '');
        }

        if (!inputs.material.value) { setError('material', 'جنس قالب را انتخاب کنید.'); bad('material'); }
        else setError('material', '');

        var thRaw = inputs.thickness.value.trim();
        if (!thRaw) { setError('thickness', 'ضخامت را وارد کنید.'); bad('thickness'); }
        else {
          var th = parseNumber(thRaw);
          if (isNaN(th)) { setError('thickness', 'ضخامت باید عدد باشد؛ مثلاً 3'); bad('thickness'); }
          else if (th < 0.5 || th > 100) {
            setError('thickness', 'ضخامت باید بین 0.5 تا 100 میلی‌متر باشد.');
            bad('thickness');
          } else setError('thickness', '');
        }
      }

      if (n === 4) {
        if (!checkName()) bad('name');
        if (!checkPhone()) bad('phone');
        if (inputs.desc.value.length > 600) {
          setError('desc', 'توضیحات حداکثر می‌تواند 600 نویسه باشد.');
          bad('desc');
        } else setError('desc', '');
      }

      if (firstBad) {
        focusField(firstBad);
        return false;
      }
      return true;
    }

    /* ---------- نوار مراحل و دکمه‌ها ---------- */
    function buildStepper() {
      stepper.innerHTML = STEP_LABELS.map(function (label, i) {
        return '<div class="stepper-item" role="listitem" data-step="' + (i + 1) + '">' +
          '<span class="stepper-num"><span class="num-text">' + (i + 1) + '</span>' + GS.ic('check') + '</span>' +
          '<span>' + label + '</span></div>';
      }).join('');
    }

    function updateChrome() {
      stepper.querySelectorAll('.stepper-item').forEach(function (item, i) {
        var n = i + 1;
        item.classList.toggle('is-active', n === step);
        item.classList.toggle('is-done', n < step);
        if (n === step) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });

      backBtn.hidden = step === 1;
      nextBtn.textContent = NEXT_LABELS[step - 1];
      nextBtn.disabled = state.submitting;

      var bar = $('aside-progress-bar');
      var txt = $('aside-progress-text');
      var pct = $('aside-progress-pct');
      if (bar) bar.style.width = (step * 20) + '%';
      if (txt) txt.textContent = 'مرحلهٔ ' + step + ' از 5';
      if (pct) pct.textContent = (step * 20) + ' درصد';
    }

    function scrollToWizard() {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var header = document.querySelector('.site-header');
      var h = header ? header.offsetHeight : 64;
      var top = wizardCard.getBoundingClientRect().top + window.pageYOffset - h - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    }

    function goTo(n, opts) {
      opts = opts || {};
      step = Math.max(1, Math.min(5, n));
      panels.forEach(function (p) {
        p.hidden = Number(p.dataset.step) !== step;
      });
      if (step === 5) renderReview();
      updateChrome();
      if (opts.scroll !== false) scrollToWizard();
    }

    /* ---------- خلاصهٔ کناری ---------- */
    function renderAside() {
      var card = $('aside-tpl-card');
      if (!card) return;
      var t = state.template;
      if (!t) {
        card.hidden = true;
        return;
      }
      card.hidden = false;
      var img = $('aside-tpl-img');
      img.src = t.image;
      img.alt = 'نمونهٔ ' + t.name;
      $('aside-tpl-name').textContent = t.name;
      $('aside-tpl-meta').textContent = GS.dimsText(t) + ' · ' + t.material;
    }

    function applyTemplate(slug, opts) {
      var t = GS.templateBySlug(slug);
      state.template = t;
      var sel = $('order-template');
      if (sel) sel.value = t ? t.slug : '';
      if (t) {
        inputs.length.value = GS.fmtNum(t.length);
        inputs.width.value = GS.fmtNum(t.width);
        inputs.height.value = GS.fmtNum(t.height);
        inputs.quantity.value = GS.fmtNum(t.quantity);
        inputs.material.value = t.material;
        inputs.thickness.value = GS.fmtNum(t.thickness);
        ['length', 'width', 'height', 'quantity', 'material', 'thickness'].forEach(function (id) { setError(id, ''); });
        if (opts && opts.toast) GS.toast('مشخصات «' + t.name + '» در مرحلهٔ سوم پر شد؛ می‌توانید تغییر دهید.');
      }
      renderAside();
    }

    /* ---------- آپلود فایل ---------- */
    function showPreview(kind) {
      var att = state[kind];
      var preview = $(kind + '-preview');
      if (!preview) return;
      if (!att) {
        preview.hidden = true;
        return;
      }
      var img = preview.querySelector('img.upload-thumb');
      var fileThumb = preview.querySelector('.upload-thumb--file');
      var nameEl = preview.querySelector('.upload-name');
      var metaEl = preview.querySelector('.upload-meta');

      if (att.kind === 'image' && att.dataUrl) {
        img.src = att.dataUrl;
        img.alt = 'پیش‌نمایش ' + att.name;
        img.hidden = false;
        fileThumb.hidden = true;
      } else {
        img.hidden = true;
        img.removeAttribute('src');
        fileThumb.hidden = false;
        fileThumb.innerHTML = GS.ic('file');
      }
      nameEl.textContent = att.name;
      nameEl.title = att.name;
      metaEl.textContent = (att.kind === 'pdf' ? 'فایل PDF' : 'تصویر') + ' · ' + GS.fmtSize(att.size);
      preview.hidden = false;
    }

    function acceptFile(kind, file) {
      if (!file) return;
      var name = file.name || 'file';
      var type = (file.type || '').toLowerCase();
      var isPdf = type === 'application/pdf' || /\.pdf$/i.test(name);
      var isImg = /^image\/(png|jpe?g|webp)$/.test(type) || (!type && /\.(png|jpe?g|webp)$/i.test(name));

      if (!isPdf && !isImg) {
        setError(kind, 'فقط تصویر (PNG، JPG، WEBP) یا فایل PDF پذیرفته می‌شود.');
        focusField(kind);
        return;
      }
      if (file.size === 0) {
        setError(kind, 'این فایل خالی است. فایل دیگری انتخاب کنید.');
        focusField(kind);
        return;
      }
      if (file.size > MAX_BYTES) {
        setError(kind, 'حجم فایل ' + GS.fmtSize(file.size) + ' است؛ حداکثر حجم مجاز 8 مگابایت است.');
        focusField(kind);
        return;
      }

      setError(kind, '');

      if (isPdf) {
        state[kind] = { name: name, type: 'application/pdf', size: file.size, kind: 'pdf' };
        showPreview(kind);
        return;
      }

      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var maxSide = 520;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          var scale = Math.min(1, maxSide / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * scale));
          var ch = Math.max(1, Math.round(h * scale));
          var canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          var dataUrl = canvas.toDataURL('image/jpeg', 0.74);
          URL.revokeObjectURL(url);
          state[kind] = {
            name: name,
            type: 'image/jpeg',
            size: file.size,
            kind: 'image',
            dataUrl: dataUrl,
            width: w,
            height: h
          };
          showPreview(kind);
        } catch (err) {
          URL.revokeObjectURL(url);
          setError(kind, 'پردازش تصویر ممکن نشد. تصویر دیگری انتخاب کنید.');
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        setError(kind, 'تصویر انتخاب‌شده باز نشد. فایل دیگری انتخاب کنید.');
      };
      img.src = url;
    }

    function setupUpload(kind) {
      var input = $(kind + '-input');
      var zone = $(kind + '-dropzone');
      var preview = $(kind + '-preview');
      if (!input || !zone || !preview) return;
      var box = zone.closest('.upload');
      var removeBtn = preview.querySelector('[data-remove]');

      input.addEventListener('change', function () {
        if (input.files && input.files.length) acceptFile(kind, input.files[0]);
        input.value = '';
      });

      ['dragenter', 'dragover'].forEach(function (evt) {
        box.addEventListener(evt, function (e) {
          e.preventDefault();
          e.stopPropagation();
          box.classList.add('is-dragover');
        });
      });
      ['dragleave', 'dragend'].forEach(function (evt) {
        box.addEventListener(evt, function (e) {
          e.preventDefault();
          e.stopPropagation();
          box.classList.remove('is-dragover');
        });
      });
      box.addEventListener('drop', function (e) {
        e.preventDefault();
        e.stopPropagation();
        box.classList.remove('is-dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          acceptFile(kind, e.dataTransfer.files[0]);
        }
      });

      removeBtn.addEventListener('click', function () {
        state[kind] = null;
        input.value = '';
        preview.hidden = true;
        setError(kind, '');
        focusField(kind);
      });
    }

    /* ---------- بررسی نهایی ---------- */
    function fileBlock(att, emptyText) {
      if (!att) return '<span class="att-missing">' + GS.esc(emptyText) + '</span>';
      var meta = (att.kind === 'pdf' ? 'PDF' : 'تصویر') + ' · ' + GS.fmtSize(att.size);
      var thumb = (att.kind === 'image' && att.dataUrl)
        ? '<img src="' + GS.esc(att.dataUrl) + '" alt="پیش‌نمایش ' + GS.esc(att.name) + '">'
        : '<span class="file-chip">' + GS.ic('file') + '</span>';
      return '<div class="review-file">' + thumb +
        '<div><div class="review-file-name">' + GS.esc(att.name) + '</div>' +
        '<div class="review-file-meta">' + meta + '</div></div></div>';
    }

    function row(label, valueHtml) {
      return '<dt>' + GS.esc(label) + '</dt><dd>' + valueHtml + '</dd>';
    }

    function renderReview() {
      if (!reviewBox) return;
      var t = state.template;
      var desc = inputs.desc.value.trim();

      var html = '';

      html += '<section class="review-block">' +
        '<div class="review-head"><h3>نقشه و عکس فروشنده</h3>' +
        '<button type="button" class="link-btn" data-goto="1">ویرایش</button></div>' +
        '<dl class="review-dl">' +
        row('نقشه یا قالب اولیه', fileBlock(state.blueprint, 'بارگذاری نشده')) +
        row('عکس پروفایل فروشنده', state.avatar ? fileBlock(state.avatar, '') : '<span class="att-missing">بارگذاری نشده (اختیاری)</span>') +
        '</dl></section>';

      html += '<section class="review-block">' +
        '<div class="review-head"><h3>ابعاد و مشخصات فنی</h3>' +
        '<button type="button" class="link-btn" data-goto="3">ویرایش</button></div>' +
        '<dl class="review-dl">' +
        row('طول', GS.fmtNum(parseNumber(inputs.length.value)) + ' سانتی‌متر') +
        row('عرض', GS.fmtNum(parseNumber(inputs.width.value)) + ' سانتی‌متر') +
        row('ارتفاع', GS.fmtNum(parseNumber(inputs.height.value)) + ' سانتی‌متر') +
        row('تعداد', GS.fmtNum(parseNumber(inputs.quantity.value)) + ' عدد') +
        row('جنس', GS.esc(inputs.material.value || '—')) +
        row('ضخامت', GS.fmtNum(parseNumber(inputs.thickness.value)) + ' میلی‌متر') +
        (t ? row('قالب پایه', GS.esc(t.name)) : '') +
        '</dl></section>';

      html += '<section class="review-block">' +
        '<div class="review-head"><h3>توضیحات و اطلاعات تماس</h3>' +
        '<button type="button" class="link-btn" data-goto="4">ویرایش</button></div>' +
        '<dl class="review-dl">' +
        row('نام و نام خانوادگی', GS.esc(inputs.name.value.trim())) +
        row('شمارهٔ موبایل', '<span dir="ltr">' + GS.esc(normalizePhone(inputs.phone.value)) + '</span>') +
        row('توضیحات', desc ? GS.esc(desc) : '<span class="att-missing">ندارد</span>') +
        '</dl></section>';

      html += '<p class="review-note">' + GS.ic('info') +
        '<span>این نسخه نمایشی است. با ثبت سفارش، کد پیگیری می‌گیرید و درخواست شما در پنل مدیریت ثبت می‌شود.</span></p>';

      reviewBox.innerHTML = html;
    }

    if (reviewBox) {
      reviewBox.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-goto]');
        if (!btn) return;
        goTo(Number(btn.dataset.goto));
      });
    }

    /* ---------- ثبت سفارش ---------- */
    function submitOrder() {
      for (var i = 1; i <= 4; i += 1) {
        if (!validateStep(i)) {
          goTo(i);
          return;
        }
      }
      state.submitting = true;
      updateChrome();
      nextBtn.textContent = 'در حال ثبت سفارش…';

      var payload = {
        template: state.template ? state.template.slug : null,
        templateName: state.template ? state.template.name : '',
        blueprint: state.blueprint,
        avatar: state.avatar,
        length: parseNumber(inputs.length.value),
        width: parseNumber(inputs.width.value),
        height: parseNumber(inputs.height.value),
        quantity: parseNumber(inputs.quantity.value),
        material: inputs.material.value,
        thickness: parseNumber(inputs.thickness.value),
        description: inputs.desc.value.trim(),
        name: inputs.name.value.trim().replace(/\s+/g, ' '),
        phone: normalizePhone(inputs.phone.value)
      };

      window.setTimeout(function () {
        var res = GS.store.add(payload);
        state.submitting = false;
        showSuccess(res.order, res.saved);
      }, 450);
    }

    function showSuccess(order, saved) {
      wizardView.hidden = true;
      successBox.hidden = false;

      $('success-code').textContent = order.code;
      var trackLink = $('track-link');
      if (trackLink) trackLink.href = '/track.html?code=' + encodeURIComponent(order.code);

      var note = $('success-note');
      if (note) {
        if (saved && saved.reduced) {
          note.hidden = false;
          note.innerHTML = GS.ic('info') + '<span>حافظهٔ مرورگر پر بود؛ سفارش ثبت شد ولی ممکن است پیش‌نمایش تصویرها در پیگیری نمایش داده نشود.</span>';
        } else if (saved && !saved.ok) {
          note.hidden = false;
          note.innerHTML = GS.ic('info') + '<span>مرورگر اجازهٔ ذخیرهٔ دائمی نداد؛ سفارش فقط تا بسته شدن این صفحه در دسترس است.</span>';
        }
      }

      var bar = $('aside-progress-bar');
      var txt = $('aside-progress-text');
      var pct = $('aside-progress-pct');
      if (bar) bar.style.width = '100%';
      if (txt) txt.textContent = 'سفارش ثبت شد';
      if (pct) pct.textContent = '100 درصد';

      var h2 = successBox.querySelector('h2');
      if (h2) {
        h2.setAttribute('tabindex', '-1');
        try { h2.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }
      scrollToWizard();
      GS.toast('سفارش با کد ' + order.code + ' ثبت شد.');
    }

    /* ---------- رویدادها ---------- */
    nextBtn.addEventListener('click', function () {
      if (state.submitting) return;
      if (!validateStep(step)) return;
      if (step < 5) {
        goTo(step + 1);
        return;
      }
      submitOrder();
    });

    backBtn.addEventListener('click', function () {
      if (state.submitting) return;
      goTo(step - 1);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (state.submitting) return;
      if (step < 5) nextBtn.click();
      else submitOrder();
    });

    ['length', 'width', 'height', 'quantity', 'material', 'thickness', 'name', 'phone'].forEach(function (id) {
      var evt = id === 'material' ? 'change' : 'input';
      inputs[id].addEventListener(evt, function () { setError(id, ''); });
    });

    inputs.desc.addEventListener('input', function () {
      var counter = $('desc-count');
      if (counter) counter.textContent = inputs.desc.value.length + ' از 600';
      if (inputs.desc.value.length <= 600) setError('desc', '');
    });

    var tplSelect = $('order-template');
    if (tplSelect) {
      tplSelect.innerHTML = '<option value="">سفارش اختصاصی بدون نمونهٔ پایه</option>' + GS.templates.map(function (t) {
        return '<option value="' + GS.esc(t.slug) + '">' + GS.esc(t.name) + '</option>';
      }).join('');
      tplSelect.addEventListener('change', function () {
        applyTemplate(tplSelect.value);
      });
    }

    var materialSel = inputs.material;
    if (materialSel) {
      materialSel.innerHTML = '<option value="" disabled selected>انتخاب کنید</option>' + GS.materials.map(function (m) {
        return '<option value="' + GS.esc(m) + '">' + GS.esc(m) + '</option>';
      }).join('');
    }

    var copyBtn = $('copy-code');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var code = $('success-code').textContent.trim();
        GS.copy(code).then(function (ok) {
          GS.toast(ok ? 'کد سفارش کپی شد: ' + code : 'کپی خودکار ممکن نشد؛ کد را دستی یادداشت کنید.', ok ? 'ok' : 'error');
        });
      });
    }

    /* جلوگیری از باز شدن فایل رهاشده در جای دیگر صفحه */
    ['dragover', 'drop'].forEach(function (evt) {
      window.addEventListener(evt, function (e) {
        if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') !== -1) e.preventDefault();
      });
    });

    /* ---------- راه‌اندازی ---------- */
    buildStepper();
    setupUpload('blueprint');
    setupUpload('avatar');
    renderAside();
    goTo(1, { scroll: false });

    try {
      var slug = new URLSearchParams(window.location.search).get('template');
      if (slug && GS.templateBySlug(slug)) applyTemplate(slug);
    } catch (err) { /* ignore */ }
  });
})();
