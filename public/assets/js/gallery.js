/* قالب‌ساز — گالری: فیلتر دسته و جست‌وجو */
(function () {
  'use strict';

  var GS = window.GS;

  function haystack(tpl) {
    return GS.normText([
      tpl.name,
      tpl.desc,
      tpl.material,
      GS.categoryLabel(tpl.category)
    ].join(' '));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('gallery-grid');
    if (!grid) return;

    var chipsBox = document.getElementById('gallery-chips');
    var search = document.getElementById('gallery-search');
    var clearBtn = document.getElementById('gallery-clear');
    var countEl = document.getElementById('gallery-count');
    var empty = document.getElementById('gallery-empty');
    var emptyText = document.getElementById('gallery-empty-text');
    var resetBtn = document.getElementById('gallery-reset');

    var all = GS.templates;
    var state = { cat: 'all', q: '' };

    /* دسته از نشانی صفحه */
    try {
      var params = new URLSearchParams(window.location.search);
      var catParam = params.get('cat');
      var qParam = params.get('q');
      if (catParam && GS.categories.some(function (c) { return c.id === catParam; })) state.cat = catParam;
      if (qParam) state.q = qParam;
    } catch (err) { /* ignore */ }

    /* ساخت چیپ‌های دسته */
    if (chipsBox) {
      chipsBox.innerHTML = GS.categories.map(function (c) {
        var count = c.id === 'all' ? all.length : all.filter(function (t) { return t.category === c.id; }).length;
        return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (state.cat === c.id ? 'true' : 'false') + '">' +
          GS.esc(c.label) + ' <span class="chip-count">' + count + '</span></button>';
      }).join('');
      chipsBox.addEventListener('click', function (e) {
        var chip = e.target.closest('.chip');
        if (!chip) return;
        state.cat = chip.dataset.cat;
        chipsBox.querySelectorAll('.chip').forEach(function (c) {
          c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
        });
        render();
      });
    }

    function syncClear() {
      if (clearBtn) clearBtn.hidden = !(search && search.value.length > 0);
    }

    function render() {
      var tokens = GS.normText(state.q).split(' ').filter(Boolean);
      var list = all.filter(function (t) {
        if (state.cat !== 'all' && t.category !== state.cat) return false;
        if (!tokens.length) return true;
        var hay = haystack(t);
        return tokens.every(function (tok) { return hay.indexOf(tok) !== -1; });
      });

      grid.innerHTML = list.map(GS.templateCard).join('');
      GS.initImages(grid);
      grid.hidden = list.length === 0;

      if (countEl) {
        countEl.setAttribute('aria-live', 'polite');
        if (list.length) {
          countEl.innerHTML = 'نمایش <strong>' + list.length + '</strong> نمونه از ' + all.length + ' نمونه';
        } else {
          countEl.textContent = 'نمونه‌ای با این مشخصات پیدا نشد';
        }
      }

      if (empty) {
        empty.hidden = list.length !== 0;
        if (list.length === 0 && emptyText) {
          var q = state.q.trim();
          emptyText.textContent = q
            ? 'برای «' + q + '» نمونه‌ای پیدا نشد. عبارت دیگری را امتحان کنید یا دسته را عوض کنید.'
            : 'در این دسته هنوز نمونه‌ای ثبت نشده است.';
        }
      }
    }

    if (search) {
      search.value = state.q;
      var timer = null;
      search.addEventListener('input', function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          state.q = search.value;
          syncClear();
          render();
        }, 120);
      });
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && search.value) {
          search.value = '';
          state.q = '';
          syncClear();
          render();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (search) {
          search.value = '';
          search.focus();
        }
        state.q = '';
        syncClear();
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.cat = 'all';
        state.q = '';
        if (search) search.value = '';
        if (chipsBox) {
          chipsBox.querySelectorAll('.chip').forEach(function (c) {
            c.setAttribute('aria-pressed', c.dataset.cat === 'all' ? 'true' : 'false');
          });
        }
        syncClear();
        render();
      });
    }

    syncClear();
    render();
  });
})();
