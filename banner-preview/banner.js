/* 신화8080 · 「말로 주문」 공용 배너 (B안)
   이 파일 하나만 고치면 이 배너를 불러다 쓰는 모든 사이트가 동시에 바뀝니다.
   사용법(사이트 배너 「내용」에 한 줄):
   <script src="https://lks0517-dev.github.io/diagnosis/banner-preview/banner.js"></script>
*/
(function () {
  var CFG = {
    // 배너를 누르면 갈 곳 (우리 도메인의 말로 주문 페이지)
    href: 'https://www.1599-3963.com/bbs/content.php?co_id=voice',
    title: '전화 기다리지 마시고, 말로 주문하세요',
    desc: '출발지와 도착지만 말씀하시면 접수까지 한 번에 끝납니다.',
    badge: '24시간 접수',
    btn: '말로 주문하기 →',
    // 색 (필요하면 여기만 바꾸면 됩니다)
    border: '#03C75A',
    bg1: '#0B2A55',
    bg2: '#0E4A63',
    bg3: '#0F7A4B',
    descColor: '#C8EFD9',
    badgeColor: '#9BFFC4',
    btnBg: '#FFD84D',
    btnColor: '#0B2A55',
    // 모바일에서 이 폭 이하일 때 글씨·여백을 줄입니다
    mobileMax: 520
  };

  var phoneSvg = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M6.6 3.5h2.2l1.5 3.9-1.9 1.3a11.6 11.6 0 0 0 5.6 5.6l1.3-1.9 3.9 1.5v2.2c0 1.2-1 2.2-2.2 2.2A15.6 15.6 0 0 1 4.4 5.7c0-1.2 1-2.2 2.2-2.2z"/></svg>';

  var html =
    '<style>' +
    '@media (max-width:' + CFG.mobileMax + 'px){' +
    '.vo-banner{padding:14px 16px !important}' +
    '.vo-banner>span:nth-of-type(1){width:38px !important;height:38px !important;line-height:38px !important}' +
    '.vo-banner>span:nth-of-type(2){flex:1 1 150px !important;min-width:140px !important}' +
    '.vo-banner>span:nth-of-type(2)>span:nth-of-type(1){font-size:17px !important;line-height:1.4 !important}' +
    '.vo-banner>span:nth-of-type(2)>span:nth-of-type(2){font-size:12px !important}' +
    '.vo-banner>span:nth-of-type(3){padding:9px 15px !important;font-size:13px !important}' +
    '}' +
    '</style>' +
    '<a class="vo-banner" href="' + CFG.href + '" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;width:100%;box-sizing:border-box;padding:15px 24px;border:6px solid ' + CFG.border + ';border-radius:10px;background-color:' + CFG.bg1 + ';background-image:linear-gradient(100deg,' + CFG.bg1 + ' 0%,' + CFG.bg2 + ' 45%,' + CFG.bg3 + ' 100%);color:#fff;text-decoration:none;font-family:\'Malgun Gothic\',\'맑은 고딕\',\'Apple SD Gothic Neo\',sans-serif;margin-bottom:12px">' +
      '<span style="display:block;flex:0 0 auto;width:46px;height:46px;border-radius:50%;background:' + CFG.border + ';text-align:center;line-height:46px">' + phoneSvg + '</span>' +
      '<span style="display:block;flex:1 1 380px;min-width:220px;word-break:keep-all;overflow-wrap:break-word">' +
        '<span style="display:block;font-size:21px;font-weight:800;line-height:1.35;letter-spacing:-0.6px;color:#fff">' + CFG.title + '</span>' +
        '<span style="display:block;margin-top:5px;font-size:13px;line-height:1.5;color:' + CFG.descColor + '">' + CFG.desc + ' <strong style="color:' + CFG.badgeColor + ';font-weight:700">' + CFG.badge + '</strong></span>' +
      '</span>' +
      '<span style="display:inline-block;flex:0 0 auto;padding:11px 20px;border-radius:24px;background:' + CFG.btnBg + ';color:' + CFG.btnColor + ';font-size:15px;font-weight:800;white-space:nowrap">' + CFG.btn + '</span>' +
    '</a>';

  // 이 스크립트가 놓인 자리에 그대로 그린다
  if (document.currentScript && document.currentScript.parentNode) {
    var box = document.createElement('div');
    box.innerHTML = html;
    document.currentScript.parentNode.insertBefore(box, document.currentScript.nextSibling);
  } else {
    document.write(html);
  }
})();
