/* 신화8080 · 「말로 주문」 공용 배너 (B안 · 실제 적용본)
   이 파일 하나만 고치면 이 배너를 불러다 쓰는 모든 사이트가 동시에 바뀝니다.
   사용법(사이트 배너 「내용」에 한 줄):
   <script src="https://lks0517-dev.github.io/diagnosis/banner-preview/banner.js"></script>
   ※ 크기: PC는 홈의 무료 진단 배너와 같게(테두리 6px, 안여백 15/24, 제목 21px, 설명 13px, 단추 161.27x44.5=아래 배너 단추와 같은 폭),
          520px 이하는 1599 휴대폰 배너(무료 진단)와 같은 결로 작게(테두리 3px, 안여백 5/10, 제목 12.5px, 설명 10px)
*/
(function () {
  /* 정지 스위치: true면 나옴, false면 모든 사이트에서 배너가 나오지 않음 */
  var BANNER_ON = true;
  if (!BANNER_ON) return;

  /* 챗GPT 요금조회 배너 숨김 (뉴스8080은 대표님이 직접 빼시므로 건드리지 않음) */
  var hideFare = true;
  if (hideFare && location.hostname.indexOf('news8080') < 0 && document.querySelectorAll) {
    var fs = document.querySelectorAll('a[href*="shinwa8080-fare"]');
    for (var i = 0; i < fs.length; i++) {
      var w = fs[i].parentElement;
      killBanner(w || fs[i]);
    }
  }


  /* 무료 진단 배너 숨김 — 말로 주문 배너 하나만 보이게 (되돌리려면 false) */
  var hideDiag = true;
  if (hideDiag && document.querySelectorAll) {
    var ds = document.querySelectorAll('a[href*="co_id=diagnosis"]');
    for (var j = 0; j < ds.length; j++) {
      var t = (ds[j].innerText || ds[j].textContent || '');
      if (t.indexOf('\uBB34\uB8CC\uB85C \uACB0\uACFC \uBCF4\uAE30') >= 0) {
        var pw = ds[j].parentElement;
        killBanner(pw || ds[j]);
        killBanner(ds[j]);
      }
    }
  }


  function killBanner(el) {
    if (!el) return;
    el.style.setProperty('display', 'none', 'important');
    el.setAttribute('hidden', 'hidden');
    el.style.setProperty('visibility', 'hidden', 'important');
    el.style.setProperty('height', '0', 'important');
    el.style.setProperty('margin', '0', 'important');
  }

  var CFG = {
    href: '/bbs/content.php?co_id=voice',
    title: 'AI 시대, 말로 주문하세요',
    desc: '출발지·도착지만 말씀하시면 접수 끝.',
    badge: '24시간 접수',
    btn: '말로 주문하기 →',
    border: '#03C75A',
    bg1: '#0B2A55',
    bg2: '#0E4A63',
    bg3: '#0F7A4B',
    descColor: '#CFE2FA',
    badgeColor: '#FFD84D',
    btnBg: '#FFD84D',
    btnColor: '#0B2A55',
    iconBg: '#fc0106',
    iconColor: '#ffffff'
  };

  var micSvg = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="' + CFG.iconColor + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle">'
    + '<path d="M12 3.4a3.4 3.4 0 0 0-3.4 3.4v5.1a3.4 3.4 0 0 0 6.8 0V6.8A3.4 3.4 0 0 0 12 3.4z"/>'
    + '<path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0"/>'
    + '<path d="M12 17.9V21"/><path d="M8.6 21h6.8"/></svg>';

  var html =
    '<div class="vo-wrap" style="width:100%;box-sizing:border-box;margin:0;">' +
      '<a class="vo-a" href="' + CFG.href + '" style="display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;width:100%;box-sizing:border-box;padding:15px 24px;border:6px solid ' + CFG.border + ';border-radius:10px;background-color:' + CFG.bg1 + ';background-image:linear-gradient(100deg,' + CFG.bg1 + ' 0%,' + CFG.bg2 + ' 45%,' + CFG.bg3 + ' 100%);color:#ffffff;text-decoration:none;font-family:\'Malgun Gothic\',\'맑은 고딕\',\'Apple SD Gothic Neo\',sans-serif;">' +
        '<span class="vo-left" style="display:flex;align-items:center;gap:14px;flex:1 1 420px;min-width:240px;">' +
          '<span class="vo-icon" style="display:block;flex:0 0 auto;width:44px;height:44px;border-radius:50%;background:' + CFG.iconBg + ';text-align:center;line-height:44px;">' + micSvg + '</span>' +
          '<span class="vo-texts" style="display:block;min-width:0;">' +
            '<span class="vo-title" style="display:block;font-size:21px;font-weight:800;line-height:1.35;letter-spacing:-0.6px;color:#ffffff;">' + CFG.title + '</span>' +
            '<span class="vo-descrow" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:5px;">' +
              '<span class="vo-desc" style="display:block;min-width:0;font-size:13px;line-height:1.5;color:' + CFG.descColor + ';">' + CFG.desc + '</span>' +
              '<strong class="vo-badge" style="flex:0 0 auto;font-size:13px;font-weight:700;line-height:1.5;color:' + CFG.badgeColor + ';white-space:nowrap;">' + CFG.badge + '</strong>' +
            '</span>' +
          '</span>' +
        '</span>' +
        '<span class="vo-btn" style="display:inline-block;flex:0 0 auto;box-sizing:border-box;min-width:161.27px;text-align:center;padding:11px 20px;border-radius:24px;background-color:' + CFG.btnBg + ';color:' + CFG.btnColor + ';font-size:15px;font-weight:800;white-space:nowrap;">' + CFG.btn + '</span>' +
      '</a>' +
    '</div>' +
    '<style>' +
    // 520px 이하는 아래 「무료 진단」 배너(co_id=diagnosis)와 같은 구성·높이로 그린다
    // (제목 12.5px 한 줄 → 설명 10px 한 줄 + 오른쪽 단추, 아이콘 숨김, 테두리 3px, 안여백 5/10)
    '@media (max-width:520px){' +
      '.vo-wrap{margin:5px 0 !important}' +
      '.vo-a{display:flex !important;flex-wrap:wrap !important;align-items:center !important;gap:0 !important;padding:5px 10px !important;border-width:3px !important;border-radius:8px !important;box-shadow:0 1px 2px rgba(11,32,58,0.14) !important}' +
      '.vo-left{display:contents !important}' +
      '.vo-icon{display:none !important}' +
      '.vo-texts{display:contents !important}' +
      '.vo-title{display:block !important;flex:0 0 100% !important;padding:0 0 5px !important;font-size:12.5px !important;line-height:1.25 !important;letter-spacing:-0.3px !important;word-break:keep-all !important}' +
      '.vo-descrow{display:contents !important}' +
      '.vo-desc{display:block !important;flex:0 1 auto !important;min-width:0 !important;font-size:10px !important;line-height:1.25 !important;letter-spacing:-0.1px !important;word-break:keep-all !important}' +
      '.vo-badge{display:inline-block !important;flex:0 0 auto !important;margin-left:6px !important;font-size:10px !important;font-weight:700 !important;line-height:1.25 !important;white-space:nowrap !important}' +
      '.vo-btn{display:inline-block !important;flex:0 0 auto !important;margin:0 0 0 auto !important;min-width:98.5px !important;padding:5px 10px !important;border-radius:999px !important;font-size:10px !important;line-height:1.2 !important}' +
    '}' +
    '</style>';

  // 이 스크립트가 놓인 자리에 그대로 그린다
  if (document.currentScript && document.currentScript.parentNode) {
    var box = document.createElement('div');
    box.innerHTML = html;
    document.currentScript.parentNode.insertBefore(box, document.currentScript.nextSibling);
  } else {
    document.write(html);
  }
})();
