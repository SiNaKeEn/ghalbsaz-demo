/* قالب‌ساز — فرم صفحهٔ تماس */
(function () {
  'use strict';

  var GS = window.GS;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var success = document.getElementById('contact-success');
    var submitBtn = document.getElementById('contact-submit');
    var msg = document.getElementById('c-message');
    var counter = document.getElementById('c-message-count');

    var rules = {
      'c-name': function (v) {
        if (!v) return 'نام و نام خانوادگی را وارد کنید.';
        if (v.length < 3) return 'نام باید حداقل 3 حرف باشد.';
        return '';
      },
      'c-phone': function (v) {
        var digits = GS.toLatinDigits(v).replace(/[^\d]/g, '');
        if (!v) return 'شمارهٔ موبایل را وارد کنید.';
        if (!/^09\d{9}$/.test(digits)) return 'شمارهٔ موبایل باید 11 رقم و با 09 شروع شود.';
        return '';
      },
      'c-subject': function (v) {
        if (!v) return 'موضوع پیام را انتخاب کنید.';
        return '';
      },
      'c-message': function (v) {
        if (!v) return 'متن پیام را بنویسید.';
        if (v.length < 10) return 'پیام باید حداقل 10 حرف باشد.';
        return '';
      }
    };

    function fieldError(id, message) {
      var el = document.getElementById(id);
      var err = document.getElementById(id + '-error');
      if (!el) return;
      if (message) {
        el.classList.add('is-invalid');
        el.setAttribute('aria-invalid', 'true');
        if (err) {
          err.innerHTML = GS.ic('x-circle') + '<span>' + GS.esc(message) + '</span>';
          err.hidden = false;
        }
      } else {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
        if (err) {
          err.hidden = true;
          err.textContent = '';
        }
      }
    }

    function validate(id) {
      var el = document.getElementById(id);
      if (!el) return true;
      var value = (el.value || '').trim();
      var message = rules[id](value);
      fieldError(id, message);
      return !message;
    }

    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('blur', function () {
        if ((el.value || '').trim() !== '' || el.classList.contains('is-invalid')) validate(id);
      });
      el.addEventListener('input', function () {
        if (el.classList.contains('is-invalid')) validate(id);
        if (el === msg && counter) counter.textContent = GS.toLatinDigits(String(el.value.length));
      });
      el.addEventListener('change', function () {
        if (el.tagName === 'SELECT') validate(id);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(rules).forEach(function (id) {
        var ok = validate(id);
        if (!ok && !firstBad) firstBad = document.getElementById(id);
      });

      if (firstBad) {
        if (success) success.hidden = true;
        firstBad.focus();
        GS.toast('چند مورد در فرم نیاز به اصلاح دارد.', 'error');
        return;
      }

      var name = document.getElementById('c-name').value.trim();
      submitBtn.disabled = true;
      var original = submitBtn.innerHTML;
      submitBtn.textContent = 'در حال ارسال…';

      window.setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = original;
        if (GS.hydrateIcons) GS.hydrateIcons(submitBtn);

        form.reset();
        if (counter) counter.textContent = '0';
        Object.keys(rules).forEach(function (id) { fieldError(id, ''); });

        if (success) {
          var nameSlot = success.querySelector('[data-contact-name]');
          if (nameSlot) nameSlot.textContent = name;
          success.hidden = false;
          if (success.setAttribute) success.setAttribute('tabindex', '-1');
          success.focus({ preventScroll: false });
        }
        GS.toast('پیام شما ثبت شد؛ به‌زودی پاسخ می‌دهیم.', 'ok');
      }, 450);
    });
  });
})();
