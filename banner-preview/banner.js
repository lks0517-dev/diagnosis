/* 신화8080 「말로 주문」 배너 로더 — 실제 내용은 banner.v2.js 에 있고, 항상 새 판을 불러옵니다. */
(function () {
  var s = document.createElement('script');
  s.src = 'https://lks0517-dev.github.io/diagnosis/banner-preview/banner.v2.js?v=' + Date.now();
  s.async = false;
  document.write(s.outerHTML);
})();
