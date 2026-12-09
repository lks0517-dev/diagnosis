/* 신화8080 · 「말로 주문」 공용 배너 (B안)
   이 파일 하나만 고치면 이 배너를 불러다 쓰는 모든 사이트가 동시에 바뀝니다.
   사용법(사이트 배너 「내용」에 한 줄):
   <script src="https://lks0517-dev.github.io/diagnosis/banner-preview/banner.js"></script>
   ※ 크기는 홈의 무료 진단 배너와 같게 맞춤
     (테두리 6px, 안여백 15px 24px, 제목 21px/1.35, 설명 13px/1.5, 단추 11px 20px·15px)
*/
(function () {
  var CFG = {
    href: 'https://www.1599-3963.com/bbs/content.php?co_id=voice',
    title: '전화 기다리지 마시고, 말로 주문하세요',
    desc: '출발지와 도착지만 말씀하시면 접수까지 한 번에 끝납니다.',
    badge: '24시간 접수',
    btn: '말로 주문하기 →',
    border: '#03C75A',
    bg1: '#0B2A55',
    bg2: '#0E4A63',
    bg3: '#0F7A4B',
    descColor: '#CFE2FA',
    badgeColor: '#FFD84D',
    btnBg: '#FFD84D',
    btnColor: '#0B2A55'
  };

  var micSvg = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M12 3.4a3.4 3.4 0 0 0-3.4 3.4v5.1a3.4 3.4 0 0 0 6.8 0V6.8A3.4 3.4 0 0 0 12 3.4z"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0"/><path d="M12 17.9V21"/><path d="M8.6 21h6.8"/></svg>';

  var html =
    '<div style="width:100%;box-sizing:border-box;margin:10px 0 0;">' +
    '<a href="' + CFG.href + '" style="display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;width:100%;box-sizing:border-box;padding:15px 24px;border:6px solid ' + CFG.border + ';border-radius:10px;background-color:' + CFG.bg1 + ';background-image:linear-gradient(100deg,' + CFG.bg1 + ' 0%,' + CFG.bg2 + ' 45%,' + CFG.bg3 + ' 100%);color:#ffffff;text-decoration:none;font-family:\'Malgun Gothic\',\'맑은 고딕\',\'Apple SD Gothic Neo\',sans-serif;">' +
      '<span style="display:flex;align-items:center;gap:14px;flex:1 1 420px;min-width:240px;">' +
        '<span style="display:block;flex:0 0 auto;width:44px;height:44px;border-radius:50%;background:' + CFG.border + ';text-align:center;line-height:44px;">' + micSvg + '</span>' +
        '<span style="display:block;min-width:0;">' +
          '<span style="display:block;font-size:21px;font-weight:800;line-height:1.35;letter-spacing:-0.6px;color:#ffffff;">' + CFG.title + '</span>' +
          '<span style="display:block;margin-top:5px;font-size:13px;line-height:1.5;color:' + CFG.descColor + ';">' + CFG.desc + ' <strong style="color:' + CFG.badgeColor + ';font-weight:700;">' + CFG.badge + '</strong></span>' +
        '</span>' +
      '</span>' +
      '<span style="display:inline-block;flex:0 0 auto;box-sizing:border-box;min-width:176px;text-align:center;padding:11px 20px;border-radius:24px;background-color:' + CFG.btnBg + ';color:' + CFG.btnColor + ';font-size:15px;font-weight:800;white-space:nowrap;">' + CFG.btn + '</span>' +
    '</a>' +
    '</div>';

  // 이 스크립트가 놓인 자리에 그대로 그린다
  if (document.currentScript && document.currentScript.parentNode) {
    var box = document.createElement('div');
    box.innerHTML = html;
    document.currentScript.parentNode.insertBefore(box, document.currentScript.nextSibling);
  } else {
    document.write(html);
  }
})();
