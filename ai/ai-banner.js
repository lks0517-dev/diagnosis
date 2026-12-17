/* 신화8080 · 「피클 전용 화물 주문 접수」 배너 (AI 접수용)
   ─ 기존 「말로 주문」 배너(banner.js)와 같은 방식·같은 규격으로 만든 **새 파일**입니다.
   ─ 기존 배너 파일은 건드리지 않습니다. 이 파일 하나만 고치면 이 배너를 부르는 모든 사이트가 같이 바뀝니다.
   ─ 사용법(사이트 배너 「내용」에 한 줄):
       <script src="https://www.1599-3963.com/data/banner/ai-banner.js"></script>
   ─ 문구 바꾸기: 아래 COPY 안의 A/B/C 중 하나를 기본값으로 두거나, 부를 때 고릅니다.
       <script src=".../ai-banner.js" data-copy="B"></script>
   ─ 크기: PC는 기존 말로 주문 배너와 같게(테두리 6px, 안여백 15/24, 제목 21px, 설명 13px, 단추 같은 폭),
           520px 이하는 모바일 배너와 같은 결로 작게(테두리 3px, 안여백 5/10, 제목 12.5px, 설명 10px)
*/
(function () {
  /* 정지 스위치: false면 이 배너를 부르는 모든 사이트에서 나오지 않습니다. */
  var BANNER_ON = true;
  if (!BANNER_ON) return;

  /* 접수 페이지 주소 — 이 배너가 가리키는 곳 */
  var HREF = 'https://www.1599-3963.com/bbs/content.php?co_id=ai';

  /* 문구 후보 3가지 (대표님이 고르시면 DEFAULT_COPY만 바꾸면 됩니다) */
  var COPY = {
    A: {
      title: '피클 전용 화물 주문 접수',
      desc: 'AI 비서가 손님 대신 넣는 주문 — 전화 없이 바로 접수',
      badge: '24시간 접수',
      btn: 'AI 접수 바로가기 →'
    },
    B: {
      title: '피클·AI 비서 전용 접수 창구',
      desc: '물어보기만 하지 말고, 출발지·도착지·전화만 넣으면 접수 끝',
      badge: '상담원 확인',
      btn: '피클 접수 바로가기 →'
    },
    C: {
      title: 'AI 화물 접수 — 피클 전용',
      desc: 'AI가 대신 넣는 용달·화물 주문, 24시간 접수',
      badge: '전국 용달',
      btn: '접수 창구 열기 →'
    }
  };
  var DEFAULT_COPY = 'A';

  var STYLE = {
    border: '#FFD84D',
    bg1: '#0B2A55',
    bg2: '#12395C',
    bg3: '#0E4A63',
    descColor: '#CFE2FA',
    badgeColor: '#FFD84D',
    btnBg: '#FFFFFF',
    btnColor: '#0B2A55',
    iconBg: '#03C75A',
    iconColor: '#FFFFFF'
  };

  var key = DEFAULT_COPY;
  try {
    var me = document.currentScript;
    if (me && me.getAttribute) {
      var want = String(me.getAttribute('data-copy') || '').toUpperCase();
      if (COPY[want]) key = want;
      var h = me.getAttribute('data-href');
      if (h) HREF = h;
    }
  } catch (e) {}
  var C = COPY[key] || COPY.A;

  /* 아이콘: 초록 원 안의 「AI」 글자 (이미지 파일 없이 글자로) */
  var iconHtml = '<span class="ai-icon" style="display:block;flex:0 0 auto;width:44px;height:44px;border-radius:50%;background:' +
    STYLE.iconBg + ';color:' + STYLE.iconColor + ';text-align:center;line-height:44px;font-weight:900;font-size:15px;letter-spacing:-0.5px;font-family:\'Malgun Gothic\',\'맑은 고딕\',sans-serif;">AI</span>';

  /* 작은 폭용(모바일) 모양 — 520px 이하일 때, 그리고 데스크톱 폭의 '모바일 자리'에서 부를 때(body.force-m) 같은 규칙을 씁니다.
     구조: ① 제목 한 줄 ② 설명 한 줄 ③ 왼쪽 「24시간 접수」 · 오른쪽 단추 */
  var MOBILE_RULES = [
    ['.ai-wrap', 'margin:5px 0'],
    ['.ai-a', 'display:flex;flex-wrap:wrap;align-items:center;gap:0;padding:5px 10px;border-width:3px;border-radius:8px;box-shadow:0 1px 2px rgba(11,32,58,0.14)'],
    ['.ai-left', 'display:contents'],
    ['.ai-icon', 'display:none'],
    ['.ai-texts', 'display:contents'],
    ['.ai-title', 'display:block;flex:0 0 100%;padding:0 0 5px;font-size:12.5px;line-height:1.25;letter-spacing:-0.3px;word-break:keep-all'],
    ['.ai-descrow', 'display:contents'],
    ['.ai-desc', 'display:block;flex:0 0 100%;min-width:0;font-size:10px;line-height:1.25;letter-spacing:-0.1px;word-break:keep-all'],
    ['.ai-badge', 'display:inline-block;flex:0 0 auto;margin:3px 0 0;font-size:10px;font-weight:700;line-height:1.25;white-space:nowrap'],
    ['.ai-btn', 'display:inline-block;flex:0 0 auto;margin:3px 0 0 auto;min-width:98.5px;padding:5px 10px;border-radius:999px;font-size:10px;line-height:1.2']
  ];
  function rulesCss(prefix) {
    var out = '';
    for (var i = 0; i < MOBILE_RULES.length; i++) {
      var decls = MOBILE_RULES[i][1].split(';');
      var line = [];
      for (var j = 0; j < decls.length; j++) {
        var d = decls[j].replace(/^\s+|\s+$/g, '');
        if (d) line.push(d + ' !important');
      }
      out += prefix + MOBILE_RULES[i][0] + '{' + line.join(';') + '}';
    }
    return out;
  }
  var mobileCss = '@media (max-width:520px){' + rulesCss('') + '}' + rulesCss('body.force-m ');

  var html =
    '<div class="ai-wrap" style="width:100%;box-sizing:border-box;margin:0;">' +
      '<a class="ai-a" href="' + HREF + '" style="display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;width:100%;box-sizing:border-box;padding:15px 24px;border:6px solid ' + STYLE.border + ';border-radius:10px;background-color:' + STYLE.bg1 + ';background-image:linear-gradient(100deg,' + STYLE.bg1 + ' 0%,' + STYLE.bg2 + ' 60%,' + STYLE.bg3 + ' 100%);color:#ffffff;text-decoration:none;font-family:\'Malgun Gothic\',\'맑은 고딕\',\'Apple SD Gothic Neo\',sans-serif;">' +
        '<span class="ai-left" style="display:flex;align-items:center;gap:14px;flex:1 1 420px;min-width:240px;">' +
          iconHtml +
          '<span class="ai-texts" style="display:block;min-width:0;">' +
            '<span class="ai-title" style="display:block;font-size:21px;font-weight:800;line-height:1.35;letter-spacing:-0.6px;color:#ffffff;">' + C.title + '</span>' +
            '<span class="ai-descrow" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:5px;">' +
              '<span class="ai-desc" style="display:block;min-width:0;font-size:13px;line-height:1.5;color:' + STYLE.descColor + ';">' + C.desc + '</span>' +
              '<strong class="ai-badge" style="flex:0 0 auto;font-size:13px;font-weight:700;line-height:1.5;color:' + STYLE.badgeColor + ';white-space:nowrap;">' + C.badge + '</strong>' +
            '</span>' +
          '</span>' +
        '</span>' +
        '<span class="ai-btn" style="display:inline-block;flex:0 0 auto;box-sizing:border-box;min-width:161.27px;text-align:center;padding:11px 20px;border-radius:24px;background-color:' + STYLE.btnBg + ';color:' + STYLE.btnColor + ';font-size:15px;font-weight:800;white-space:nowrap;">' + C.btn + '</span>' +
      '</a>' +
    '</div>' +
    '<style>' + mobileCss + '</style>';

  /* 이 스크립트가 놓인 자리에 그대로 그립니다. */
  if (document.currentScript && document.currentScript.parentNode) {
    var box = document.createElement('div');
    box.innerHTML = html;
    document.currentScript.parentNode.insertBefore(box, document.currentScript.nextSibling);
  } else {
    document.write(html);
  }
})();
