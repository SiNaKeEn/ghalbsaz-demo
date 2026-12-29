/* قالب‌ساز — پیگیری سفارش با کد */
(function () {
  'use strict';

  var GS = window.GS;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('track-form');
    if (!form) return;

    var input = document.getElementById('track-code');
    var errEl = document.getElementById('track-code-error');
    var submitBtn = document.getElementById('track-submit');
    var resultBox = document.getElementById('track-result');
    var sampleBox = form.parentNode.querySelector('.track-samples');
    var dialog = document.getElementById('preview-dialog');
    var lastCode = null;
    var timer = null;

    function showError(msg) {
      if (!errEl) return;
      if (msg) {
        errEl.innerHTML = GS.ic('x-circle') + '<span>' + GS.esc(msg) + '</span>';
        errEl.hidden = false;
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
      } else {
        errEl.hidden = true;
        errEl.textContent = '';
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
      }
    }

    function skeleton() {
      return '<div class="card skeleton-result" aria-hidden="true">' +
        '<div class="sk sk-title"></div>' +
        '<div class="sk sk-box"></div>' +
        '<div class="sk sk-line"></div>' +
        '<div class="sk sk-grid"><div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>' +
        '</div>';
    }

    function attHtml(att, label) {
      if (!att) return '';
      if (att.kind === 'image' && att.dataUrl) {
        return '<button type="button" class="att-thumb" data-preview="1" data-name="' + GS.esc(att.name) + '" data-size="' + GS.esc(GS.fmtSize(att.size)) + '" data-src="' + GS.esc(att.dataUrl) + '" aria-label="بزرگ‌نمایی ' + GS.esc(label) + '">' +
          '<img src="' + GS.esc(att.dataUrl) + '" alt="' + GS.esc(label + ' — ' + att.name) + '" loading="lazy">' +
          '<span class="att-thumb-tag">' + GS.esc(label) + '</span></button>';
      }
      if (att.kind === 'pdf') {
        return '<span class="att-file">' + GS.ic('file') + '<span>' + GS.esc(att.name) + ' · ' + GS.esc(label) + '</span></span>';
      }
      return '<div><span class="att-missing">پیش‌نمایش ' + GS.esc(label) + ' در دسترس نیست (حافظهٔ مرورگر پر بوده است).</span></div>';
    }

    function timelineHtml(order) {
      var decided = order.status === 'approved' || order.status === 'rejected';
      var midDone = decided;
      var endDone = decided;
      var endLabel = order.status === 'approved' ? 'تأیید شد' : (order.status === 'rejected' ? 'رد شد' : 'نتیجهٔ نهایی');
      var endCls = 'tl-item' + (endDone ? ' is-done' : '') + (order.status === 'rejected' ? ' is-danger' : '');
      var midDate = decided ? GS.fmtDate(order.decidedAt, false) : 'در حال بررسی';
      return '<ol class="timeline" aria-label="روند سفارش">' +
        '<li class="tl-item is-done"><span class="tl-dot">' + GS.ic('check') + '</span><span>ثبت سفارش</span><span class="tl-date">' + GS.esc(GS.fmtDate(order.createdAt, false)) + '</span></li>' +
        '<li class="tl-item' + (midDone ? ' is-done' : '') + '"><span class="tl-dot">' + GS.ic('check') + '</span><span>بررسی کارشناس</span><span class="tl-date">' + GS.esc(midDate) + '</span></li>' +
        '<li class="' + endCls + '"><span class="tl-dot">' + GS.ic('check') + '</span><span>' + GS.esc(endLabel) + '</span><span class="tl-date">' + (endDone ? GS.esc(GS.fmtDate(order.decidedAt, false)) : '') + '</span></li>' +
        '</ol>';
    }

    function decisionHtml(order) {
      if (order.status === 'approved') {
        return '<div class="decision-banner decision-banner--approved">' +
          '<div class="decision-text"><h3>از سمت ما تأیید شد</h3>' +
          '<p>سفارش شما بررسی و تأیید شد. کارشناسان ما برای هماهنگی جزئیات و شروع ساخت با شمارهٔ شما تماس می‌گیرند.</p></div>' +
          '<span class="stamp stamp--sm" aria-hidden="true">' + GS.ic('check') + '<span>از سمت ما تأیید شد</span></span>' +
          '</div>';
      }
      if (order.status === 'rejected') {
        return '<div class="decision-banner decision-banner--rejected">' +
          '<div class="decision-text"><h3>سفارش رد شد</h3>' +
          '<p>درخواست شما در حال حاضر قابل ساخت نیست.</p>' +
          '<span class="reject-reason">علت: ' + GS.esc(order.rejectReason || 'بدون توضیح') + '</span>' +
          '<p>می‌توانید پس از رفع این مورد، سفارش جدیدی ثبت کنید یا برای مشاوره با ما تماس بگیرید.</p></div>' +
          '</div>';
      }
      return '<div class="decision-banner decision-banner--pending">' +
        '<div class="decision-text"><h3>در انتظار بررسی</h3>' +
        '<p>درخواست شما ثبت شده و در صف بررسی کارشناسان است. نتیجه معمولاً ظرف 1 روز کاری اعلام می‌شود.</p></div>' +
        '</div>';
    }

    function resultHtml(order) {
      var st = GS.STATUS[order.status] || GS.STATUS.pending;
      var attachments = attHtml(order.blueprint, 'نقشه یا قالب اولیه') + attHtml(order.avatar, 'عکس فروشنده');
      var desc = order.description
        ? '<div class="order-desc">' + GS.esc(order.description) + '</div>'
        : '<p class="att-missing">توضیح اختصاصی ثبت نشده است.</p>';

      return '<article class="card result-card">' +
        '<div class="result-top">' +
          '<div class="result-title"><span>کد پیگیری سفارش</span><div class="result-code">' + GS.esc(order.code) + '</div>' +
          '<div class="result-date">ثبت شده در ' + GS.esc(GS.fmtDate(order.createdAt)) + '</div></div>' +
          '<span class="badge badge--' + st.cls + '">' + GS.esc(st.label) + '</span>' +
        '</div>' +

        decisionHtml(order) +
        timelineHtml(order) +

        '<section><h3 class="block-title">مشخصات فنی</h3><dl class="details-dl">' +
          '<div><dt>طول</dt><dd>' + GS.esc(GS.fmtNum(order.length)) + ' سانتی‌متر</dd></div>' +
          '<div><dt>عرض</dt><dd>' + GS.esc(GS.fmtNum(order.width)) + ' سانتی‌متر</dd></div>' +
          '<div><dt>ارتفاع</dt><dd>' + GS.esc(GS.fmtNum(order.height)) + ' سانتی‌متر</dd></div>' +
          '<div><dt>تعداد</dt><dd>' + GS.esc(GS.fmtNum(order.quantity)) + ' عدد</dd></div>' +
          '<div><dt>جنس</dt><dd>' + GS.esc(order.material || '—') + '</dd></div>' +
          '<div><dt>ضخامت</dt><dd>' + GS.esc(GS.fmtNum(order.thickness)) + ' میلی‌متر</dd></div>' +
          (order.templateName ? '<div class="span-all"><dt>قالب پایه</dt><dd><a class="text-link" href="/order.html?template=' + encodeURIComponent(order.template || '') + '">' + GS.esc(order.templateName) + '</a></dd></div>' : '') +
        '</dl></section>' +

        '<section><h3 class="block-title">اطلاعات تماس</h3><dl class="details-dl">' +
          '<div><dt>نام سفارش‌دهنده</dt><dd>' + GS.esc(order.name) + '</dd></div>' +
          '<div><dt>شمارهٔ موبایل</dt><dd dir="ltr" style="text-align:right">' + GS.esc(order.phone) + '</dd></div>' +
        '</dl></section>' +

        '<section><h3 class="block-title">توضیحات اختصاصی</h3>' + desc + '</section>' +

        (attachments ? '<section><h3 class="block-title">فایل‌های پیوست</h3><div class="att-row">' + attachments + '</div></section>' : '') +
        '</article>';
    }

    function notFoundHtml(code) {
      return '<div class="empty-state">' +
        '<span class="empty-icon">' + GS.ic('search') + '</span>' +
        '<h3>سفارشی با کد «' + GS.esc(code) + '» پیدا نشد</h3>' +
        '<p>کد را دوباره بررسی کنید؛ کدها با MD- و شش رقم هستند و نمونه‌های آماده با SAMPLE شروع می‌شوند.</p>' +
        '<button type="button" class="btn btn--line btn--sm" id="track-retry">' + GS.ic('refresh') + 'تلاش دوباره</button>' +
        '</div>';
    }

    function render(order, code) {
      if (order) {
        resultBox.innerHTML = resultHtml(order);
      } else {
        resultBox.innerHTML = notFoundHtml(code);
        var retry = document.getElementById('track-retry');
        if (retry) {
          retry.addEventListener('click', function () {
            input.focus();
            input.select();
          });
        }
      }
    }

    function search(rawCode, opts) {
      opts = opts || {};
      var code = GS.store.normalizeCode(rawCode);
      if (!code) {
        showError('کد سفارش را وارد کنید؛ مثلاً MD-123456');
        input.focus();
        return;
      }
      showError('');
      lastCode = code;
      if (opts.silent) {
        render(GS.store.get(code), code);
        return;
      }

      resultBox.innerHTML = skeleton();
      submitBtn.disabled = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        submitBtn.disabled = false;
        render(GS.store.get(code), code);
        try {
          var url = window.location.pathname + '?code=' + encodeURIComponent(code);
          window.history.replaceState(null, '', url);
        } catch (err) { /* ignore */ }
      }, 420);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      search(input.value);
    });

    input.addEventListener('input', function () {
      if (errEl && !errEl.hidden) showError('');
    });

    if (sampleBox) {
      sampleBox.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-code]');
        if (!chip) return;
        input.value = chip.dataset.code;
        search(chip.dataset.code);
      });
    }

    if (dialog) {
      resultBox.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-preview]');
        if (!btn) return;
        var img = dialog.querySelector('.dialog-preview-img');
        var title = dialog.querySelector('#preview-title');
        var metaName = dialog.querySelector('#preview-name');
        var metaSize = dialog.querySelector('#preview-size');
        img.src = btn.dataset.src;
        img.alt = btn.dataset.name || '';
        if (title) title.textContent = 'پیش‌نمایش فایل';
        if (metaName) metaName.textContent = btn.dataset.name || '';
        if (metaSize) metaSize.textContent = btn.dataset.size || '';
        GS.openDialog(dialog);
      });
    }

    GS.store.subscribe(function () {
      if (!lastCode || submitBtn.disabled) return;
      render(GS.store.get(lastCode), lastCode);
    });

    /* کد از نشانی صفحه */
    try {
      var initial = new URLSearchParams(window.location.search).get('code');
      if (initial) {
        input.value = initial;
        search(initial);
      }
    } catch (err) { /* ignore */ }
  });
})();
