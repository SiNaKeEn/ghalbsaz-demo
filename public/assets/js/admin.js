/* قالب‌ساز — پنل مدیریت دمو */
(function () {
  'use strict';

  var GS = window.GS;
  var DEMO_PASSWORD = '1234';

  document.addEventListener('DOMContentLoaded', function () {
    var loginBox = document.getElementById('admin-login');
    if (!loginBox) return;

    var loginForm = document.getElementById('admin-login-form');
    var passInput = document.getElementById('admin-pass');
    var passError = document.getElementById('admin-pass-error');
    var panel = document.getElementById('admin-panel');
    var logoutBtn = document.getElementById('admin-logout');
    var statsBox = document.getElementById('admin-stats');
    var tabsBox = document.getElementById('admin-tabs');
    var listBox = document.getElementById('admin-list');
    var emptyBox = document.getElementById('admin-empty');

    var previewDlg = document.getElementById('admin-preview-dialog');
    var rejectDlg = document.getElementById('reject-dialog');
    var rejectForm = document.getElementById('reject-form');
    var rejectCode = document.getElementById('reject-code');
    var rejectReason = document.getElementById('reject-reason');
    var rejectError = document.getElementById('reject-reason-error');
    var rejectConfirm = document.getElementById('reject-confirm');
    var deleteDlg = document.getElementById('delete-dialog');
    var deleteCode = document.getElementById('delete-order-code');
    var deleteConfirm = document.getElementById('delete-confirm');

    var filter = 'all';
    var rejectTarget = null;
    var deleteTarget = null;

    /* ---------- نشست دمو ---------- */
    function hasSession() {
      try { return sessionStorage.getItem(GS.ADMIN_SESSION_KEY) === '1'; } catch (err) { return false; }
    }
    function setSession(on) {
      try {
        if (on) sessionStorage.setItem(GS.ADMIN_SESSION_KEY, '1');
        else sessionStorage.removeItem(GS.ADMIN_SESSION_KEY);
      } catch (err) { /* ignore */ }
    }

    function passErrorShow(msg) {
      if (!msg) {
        passError.hidden = true;
        passError.textContent = '';
        passInput.classList.remove('is-invalid');
        passInput.removeAttribute('aria-invalid');
        return;
      }
      passError.innerHTML = GS.ic('x-circle') + '<span>' + GS.esc(msg) + '</span>';
      passError.hidden = false;
      passInput.classList.add('is-invalid');
      passInput.setAttribute('aria-invalid', 'true');
    }

    /* ---------- رندر ---------- */
    function counts(list) {
      var c = { all: list.length, pending: 0, approved: 0, rejected: 0 };
      list.forEach(function (o) { if (c[o.status] !== undefined) c[o.status] += 1; });
      return c;
    }

    function statHtml(c) {
      return '<div class="stat"><div class="stat-num">' + GS.fmtNum(c.all) + '</div><div class="stat-label">همهٔ درخواست‌ها</div></div>' +
        '<div class="stat stat--pending"><div class="stat-num">' + GS.fmtNum(c.pending) + '</div><div class="stat-label">در انتظار بررسی</div></div>' +
        '<div class="stat stat--approved"><div class="stat-num">' + GS.fmtNum(c.approved) + '</div><div class="stat-label">تأییدشده</div></div>' +
        '<div class="stat stat--rejected"><div class="stat-num">' + GS.fmtNum(c.rejected) + '</div><div class="stat-label">ردشده</div></div>';
    }

    function updateTabs(c) {
      tabsBox.querySelectorAll('.tab').forEach(function (tab) {
        var key = tab.dataset.filter;
        var countEl = tab.querySelector('.tab-count');
        if (countEl) countEl.textContent = GS.fmtNum(c[key] || 0);
        tab.setAttribute('aria-selected', key === filter ? 'true' : 'false');
      });
    }

    function metaRow(label, value, ltr) {
      return '<div><dt>' + GS.esc(label) + '</dt><dd' + (ltr ? ' class="ltr" dir="ltr"' : '') + '>' + GS.esc(value) + '</dd></div>';
    }

    function attHtml(att, label, shortLabel) {
      if (!att) return '';
      if (att.kind === 'image' && att.dataUrl) {
        return '<button type="button" class="att-thumb" data-action="preview" data-src="' + GS.esc(att.dataUrl) + '" data-name="' + GS.esc(att.name) + '" data-size="' + GS.esc(GS.fmtSize(att.size)) + '" data-title="' + GS.esc(label) + '" aria-label="بزرگ‌نمایی ' + GS.esc(label) + '">' +
          '<img src="' + GS.esc(att.dataUrl) + '" alt="' + GS.esc(label + ' — ' + att.name) + '" loading="lazy">' +
          '<span class="att-thumb-tag">' + GS.esc(shortLabel) + '</span></button>';
      }
      if (att.kind === 'pdf') {
        return '<span class="att-file">' + GS.ic('file') + '<span>' + GS.esc(att.name) + ' · ' + GS.esc(label) + '</span></span>';
      }
      return '<span class="att-missing">' + GS.esc(label) + ': پیش‌نمایش در دسترس نیست.</span>';
    }

    function decisionHtml(order) {
      if (order.status === 'approved') {
        return '<div class="decision decision--approved">' + GS.ic('check-circle') +
          '<div>از سمت ما تأیید شد<small>تأیید در ' + GS.esc(GS.fmtDate(order.decidedAt, true)) + '</small></div></div>';
      }
      if (order.status === 'rejected') {
        return '<div class="decision decision--rejected">' + GS.ic('x-circle') +
          '<div>رد شد — علت: ' + GS.esc(order.rejectReason || 'بدون توضیح') +
          '<small>رد در ' + GS.esc(GS.fmtDate(order.decidedAt, true)) + '</small></div></div>';
      }
      return '';
    }

    function orderCardHtml(order) {
      var st = GS.STATUS[order.status] || GS.STATUS.pending;
      var attachments = attHtml(order.blueprint, 'نقشه یا قالب اولیه', 'نقشه') + attHtml(order.avatar, 'عکس فروشنده', 'عکس فروشنده');
      var isPending = order.status === 'pending';

      return '<article class="card order-card" data-code="' + GS.esc(order.code) + '">' +
        '<div class="order-head">' +
          '<div class="order-head-start">' +
            '<span class="order-code">' + GS.esc(order.code) + '</span>' +
            '<span class="badge badge--' + st.cls + '">' + GS.esc(st.label) + '</span>' +
            '<span class="order-date">' + GS.esc(GS.fmtDate(order.createdAt, true)) + '</span>' +
          '</div>' +
        '</div>' +

        '<dl class="order-meta">' +
          metaRow('نام سفارش‌دهنده', order.name) +
          metaRow('شمارهٔ موبایل', order.phone, true) +
          metaRow('ابعاد (طول×عرض×ارتفاع)', GS.fmtNum(order.length) + '×' + GS.fmtNum(order.width) + '×' + GS.fmtNum(order.height) + ' سانتی‌متر') +
          metaRow('تعداد', GS.fmtNum(order.quantity) + ' عدد') +
          metaRow('جنس', order.material || '—') +
          metaRow('ضخامت', GS.fmtNum(order.thickness) + ' میلی‌متر') +
          (order.templateName ? metaRow('قالب پایه', order.templateName) : '') +
        '</dl>' +

        (order.description ? '<div class="order-desc">' + GS.esc(order.description) + '</div>' : '') +

        (attachments ? '<div class="order-attachments"><h3 class="block-title">پیوست‌ها</h3><div class="att-row">' + attachments + '</div></div>' : '') +

        decisionHtml(order) +

        '<div class="order-actions">' +
          (isPending
            ? '<button type="button" class="btn btn--primary btn--sm" data-action="approve" data-code="' + GS.esc(order.code) + '">' + GS.ic('check') + 'تأیید سفارش</button>' +
              '<button type="button" class="btn btn--line btn--sm" data-action="reject" data-code="' + GS.esc(order.code) + '">' + GS.ic('x-circle') + 'رد با علت</button>'
            : '') +
          '<a class="btn btn--line btn--sm" href="/track.html?code=' + encodeURIComponent(order.code) + '" target="_blank" rel="noopener">' + GS.ic('eye') + 'نمای پیگیری</a>' +
          '<button type="button" class="btn btn--danger btn--sm btn--delete" data-action="delete" data-code="' + GS.esc(order.code) + '">' + GS.ic('trash') + 'حذف</button>' +
        '</div>' +
      '</article>';
    }

    function emptyHtml(c, list) {
      if (c.all === 0) {
        var noSamples = !list.some(function (o) { return /^SAMPLE-/.test(o.code); });
        return '<span class="empty-icon">' + GS.ic('box') + '</span>' +
          '<h3>هنوز درخواستی در پنل نیست</h3>' +
          '<p>هر سفارشی که در صفحهٔ «سفارش قالب اختصاصی» ثبت شود، همین‌جا برای بررسی نمایش داده می‌شود.</p>' +
          (noSamples ? '<button type="button" class="btn btn--line btn--sm" data-action="restore">' + GS.ic('refresh') + 'بازگرداندن سفارش‌های نمونه</button>' : '');
      }
      return '<span class="empty-icon">' + GS.ic('filter') + '</span>' +
        '<h3>در این وضعیت سفارشی وجود ندارد</h3>' +
        '<p>در حال حاضر سفارشی با وضعیت «' + GS.esc(GS.STATUS[filter] ? GS.STATUS[filter].label : '') + '» ثبت نشده است.</p>' +
        '<button type="button" class="btn btn--line btn--sm" data-action="show-all">' + GS.ic('grid') + 'نمایش همهٔ سفارش‌ها</button>';
    }

    function render() {
      var list = GS.store.all();
      var c = counts(list);
      statsBox.innerHTML = statHtml(c);
      updateTabs(c);

      var shown = filter === 'all' ? list : list.filter(function (o) { return o.status === filter; });
      if (shown.length === 0) {
        listBox.innerHTML = '';
        emptyBox.innerHTML = emptyHtml(c, list);
        emptyBox.hidden = false;
      } else {
        emptyBox.hidden = true;
        emptyBox.innerHTML = '';
        listBox.innerHTML = shown.map(orderCardHtml).join('');
      }
    }

    function showPanel() {
      loginBox.hidden = true;
      panel.hidden = false;
      passErrorShow('');
      render();
    }

    function showLogin(focus) {
      panel.hidden = true;
      loginBox.hidden = false;
      passInput.value = '';
      passErrorShow('');
      if (focus) passInput.focus();
    }

    /* ---------- ورود و خروج ---------- */
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var pass = GS.toLatinDigits(passInput.value).replace(/\s+/g, '');
      if (!pass) {
        passErrorShow('رمز ورود را وارد کنید.');
        passInput.focus();
        return;
      }
      if (pass !== DEMO_PASSWORD) {
        passErrorShow('رمز اشتباه است. رمز دمو 1234 است.');
        passInput.focus();
        passInput.select();
        return;
      }
      setSession(true);
      showPanel();
      GS.toast('به پنل مدیریت خوش آمدید.', 'ok');
      var heading = panel.querySelector('h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus();
      }
    });

    passInput.addEventListener('input', function () {
      if (!passError.hidden) passErrorShow('');
    });

    logoutBtn.addEventListener('click', function () {
      setSession(false);
      filter = 'all';
      showLogin(true);
      GS.toast('از پنل خارج شدید.', 'ok');
    });

    /* ---------- تب‌ها ---------- */
    tabsBox.addEventListener('click', function (e) {
      var tab = e.target.closest('.tab');
      if (!tab) return;
      filter = tab.dataset.filter || 'all';
      render();
    });

    /* ---------- دکمه‌های کارت‌ها و حالت خالی ---------- */
    function openPreview(btn) {
      var img = previewDlg.querySelector('.dialog-preview-img');
      var title = previewDlg.querySelector('#admin-preview-title');
      var name = previewDlg.querySelector('#admin-preview-name');
      var size = previewDlg.querySelector('#admin-preview-size');
      img.src = btn.dataset.src || '';
      img.alt = btn.dataset.name || '';
      if (title) title.textContent = btn.dataset.title ? 'پیش‌نمایش ' + btn.dataset.title : 'پیش‌نمایش فایل';
      if (name) name.textContent = btn.dataset.name || '';
      if (size) size.textContent = btn.dataset.size || '';
      GS.openDialog(previewDlg);
    }

    function openReject(code) {
      rejectTarget = code;
      rejectCode.textContent = code;
      rejectReason.value = '';
      rejectError.hidden = true;
      rejectError.textContent = '';
      rejectReason.classList.remove('is-invalid');
      rejectReason.removeAttribute('aria-invalid');
      GS.openDialog(rejectDlg);
      window.setTimeout(function () { rejectReason.focus(); }, 30);
    }

    function openDelete(code) {
      deleteTarget = code;
      deleteCode.textContent = code;
      GS.openDialog(deleteDlg);
      window.setTimeout(function () { deleteConfirm.focus(); }, 30);
    }

    panel.addEventListener('click', function (e) {
      var el = e.target.closest('[data-action]');
      if (!el) return;
      var action = el.dataset.action;
      var code = el.dataset.code || '';

      if (action === 'preview') {
        openPreview(el);
      } else if (action === 'approve') {
        var approved = GS.store.approve(code);
        if (approved) GS.toast('سفارش ' + approved.code + ' تأیید شد.', 'ok');
      } else if (action === 'reject') {
        openReject(code);
      } else if (action === 'delete') {
        openDelete(code);
      } else if (action === 'show-all') {
        filter = 'all';
        render();
      } else if (action === 'restore') {
        if (GS.store.resetSamples()) GS.toast('سفارش‌های نمونه بازگردانده شدند.', 'ok');
      }
    });

    /* ---------- دیالوگ رد با علت ---------- */
    function rejectErrorShow(msg) {
      if (!msg) {
        rejectError.hidden = true;
        rejectError.textContent = '';
        rejectReason.classList.remove('is-invalid');
        rejectReason.removeAttribute('aria-invalid');
        return;
      }
      rejectError.innerHTML = GS.ic('x-circle') + '<span>' + GS.esc(msg) + '</span>';
      rejectError.hidden = false;
      rejectReason.classList.add('is-invalid');
      rejectReason.setAttribute('aria-invalid', 'true');
    }

    rejectReason.addEventListener('input', function () {
      if (!rejectError.hidden) rejectErrorShow('');
    });

    rejectForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var reason = rejectReason.value.trim();
      if (!reason) {
        rejectErrorShow('علت رد را بنویسید تا برای سفارش‌دهنده نمایش داده شود.');
        rejectReason.focus();
        return;
      }
      if (reason.length < 3) {
        rejectErrorShow('علت رد باید حداقل 3 حرف باشد.');
        rejectReason.focus();
        return;
      }
      if (!rejectTarget) return;
      var item = GS.store.reject(rejectTarget, reason);
      GS.closeDialog(rejectDlg);
      if (item) GS.toast('سفارش ' + item.code + ' رد شد و علت ثبت شد.', 'ok');
      rejectTarget = null;
    });

    rejectDlg.addEventListener('close', function () {
      rejectTarget = null;
    });

    /* ---------- دیالوگ حذف ---------- */
    deleteConfirm.addEventListener('click', function () {
      if (!deleteTarget) return;
      var code = deleteTarget;
      var done = GS.store.remove(code);
      GS.closeDialog(deleteDlg);
      deleteTarget = null;
      if (done) GS.toast('سفارش ' + code + ' حذف شد.', 'ok');
    });

    deleteDlg.addEventListener('close', function () {
      deleteTarget = null;
    });

    /* ---------- همگام‌سازی با تغییرات ذخیره‌سازی ---------- */
    GS.store.subscribe(function () {
      if (!panel.hidden) render();
    });

    /* ---------- وضعیت اولیه ---------- */
    if (hasSession()) showPanel();
    else showLogin(false);
  });
})();
