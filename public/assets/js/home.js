/* قالب‌ساز — نمونه‌های صفحهٔ اصلی */
(function () {
  'use strict';

  var GS = window.GS;
  var FEATURED = ['cake-sphere', 'chocolate-bar', 'soap-leaf', 'rubber-gasket'];

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('home-templates');
    if (!grid) return;
    var list = FEATURED.map(GS.templateBySlug).filter(Boolean);
    grid.innerHTML = list.map(GS.templateCard).join('');
    GS.initImages(grid);
  });
})();
