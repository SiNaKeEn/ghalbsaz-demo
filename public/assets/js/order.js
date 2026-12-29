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
