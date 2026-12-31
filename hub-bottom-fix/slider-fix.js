/* news8080 PC 하단 슬라이드(#bottom_slides) 12개 배너 3장면(4칸×3) 넘김 보정 (2026-12-31)
 * - 기존 4칸 슬롯 CSS(cf_add_script)는 그대로 두고, 한 줄(ul) 폭·li 폭만 SliderKit 인라인 값에 맞춰 덮어씀
 * - SliderKit 옵션을 shownavitems:4, scroll:1(1칸씩), autospeed:7000(7초) 로 변경
 * - 적용: 관리자 cf_add_script 끝에 <script src="https://lks0517-dev.github.io/diagnosis/hub-bottom-fix/slider-fix.js?v=3"></script> 한 줄
 * - 12개(4칸×3장면) 기준 폭: ul 2760px(=230×12), li 230px
 */
(function () {
  var d = document;
  if (!d.getElementById('bbsfix-css') && d.head) {
    var s = d.createElement('style');
    s.id = 'bbsfix-css';
    s.textContent =
      '#bottom_slides .sliderkit-nav-clip>ul.sliderkit-box{width:2760px!important;}' +
      '#bottom_slides .sliderkit-nav-clip>ul.sliderkit-box>li{width:230px!important;}';
    d.head.appendChild(s);
  }
  var jq = window.jQuery;
  if (!jq) return;
  jq(function () {
    var orig = jq.fn.sliderkit;
    if (!orig || orig.__bbsfix) return;
    var wrapped = function (opts) {
      if (this[0] && this[0].id === 'bottom_slides' && opts) {
        opts.shownavitems = 4;
        opts.scroll = 1; /* 2026-12-31 대표님: 한 장면(4칸) 통째로 말고 1칸(230px)씩 */
        opts.autospeed = 7000; /* 2026-12-31 대표님: 3.5초는 너무 빠름 → 7초 (scrollspeed 1500은 그대로) */
      }
      return orig.call(this, opts);
    };
    wrapped.__bbsfix = true;
    jq.fn.sliderkit = wrapped;
  });
})();
