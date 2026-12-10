/* 말로 주문 — 최신 판을 바로 불러온다 (휴대폰 캐시에 옛 파일이 남지 않게)
   기본은 검증된 app.v2.js. 새 판은 주소에 new=1 을 붙였을 때만 app.v3.js 로 뜬다.
   v3가 불러오지 못하면 곧바로 v2로 되돌아간다. */
(function(){
  var base = 'https://lks0517-dev.github.io/diagnosis/vo2/';
  var useNew = /[?&]new=1/.test(location.search || '');
  function load(file, onerr){
    var s = document.createElement('script');
    s.src = base + file + '?v=' + Date.now();
    s.async = false;
    if(onerr) s.onerror = onerr;
    (document.head || document.body).appendChild(s);
    return s;
  }
  if(useNew){
    load('app.v3.js', function(){ load('app.v2.js'); });
  } else {
    load('app.v2.js');
  }
})();
