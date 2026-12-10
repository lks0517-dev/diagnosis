/* 말로 주문 — 최신 판을 바로 불러온다 (휴대폰 캐시에 옛 파일이 남지 않게) */
(function(){
  var s = document.createElement('script');
  s.src = 'https://lks0517-dev.github.io/diagnosis/vo2/app.v2.js?v=' + Date.now();
  s.async = false;
  (document.head || document.body).appendChild(s);
})();
