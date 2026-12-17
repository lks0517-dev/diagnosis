/* 신화8080 · 「피클 전용 화물 주문 접수」 배너 (AI 접수용 · 낮은 높이판)
   ─ 기존 「말로 주문」 배너(banner.js)와 같은 방식(한 줄 스크립트)으로 부르는 **새 파일**입니다. 기존 배너 파일은 건드리지 않습니다.
   ─ 이 파일 하나만 고치면 이 배너를 부르는 모든 사이트가 같이 바뀝니다.
   ─ 사용법(그누보드 배너 '내용'은 <script>가 지워져 iframe으로 부릅니다):
       <iframe src="https://lks0517-dev.github.io/diagnosis/ai/frame.html" width="100%" height="68" …></iframe>
       모바일 자리: …/ai/frame.html?m=1 · height="58"
   ─ 크기(2026-12-17 대표님 지시): 폭은 100% 그대로, **높이만** 낮춥니다.
       PC: 테두리 5px·안여백 8/18·제목 18px·설명 11.5px 한 줄·단추 12.5px → 약 67px (기존 95px)
       520px 이하: 테두리 3px·안여백 5/10·제목 12.5px·설명 10px 한 줄·단추 10px → 약 57px (기존 74px)
   ─ 모바일 자리(폭이 넓게 나오는 곳)에서도 잘리지 않게 `?m=1`로 부르면 폭과 상관없이 모바일 모양으로 그립니다.
*/
(function () {
  /* 정지 스위치: false면 이 배너를 부르는 모든 사이트에서 나오지 않습니다. */
  var BANNER_ON = true;
  if (!BANNER_ON) return;

  /* 접수 페이지 주소 — 이 배너가 가리키는 곳(모든 사이트가 이 한 곳) */
  var HREF = 'https://www.1599-3963.com/bbs/content.php?co_id=ai';

  /* 문구 (대표님 승인 A안을 높이에 맞게 설명만 짧게 줄였습니다) */
  var COPY = {
    A: {
      title: '피클 전용 화물 주문 접수',
      desc: '전화 없이 AI가 바로 접수',
      badge: '24시간 접수',
      btn: 'AI 접수 바로가기 →'
    },
    B: {
      title: '피클·AI 비서 전용 접수',
      desc: '출발지·도착지·전화만 넣으면 접수 끝',
      badge: '상담원 확인',
      btn: 'AI 접수 바로가기 →'
    },
    C: {
      title: 'AI 화물 접수 — 피클 전용',
      desc: 'AI가 대신 넣는 용달·화물 주문',
      badge: '전국 용달',
      btn: 'AI 접수 바로가기 →'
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

  /* 아이콘: 초록 원 안의 「AI」 글자 (PC만 보이고 모바일에서는 숨김) */
  var iconHtml = '<span class="ai-icon" style="display:block;flex:0 0 auto;width:38px;height:38px;border-radius:50%;background:' +
    STYLE.iconBg + ';color:' + STYLE.iconColor + ';text-align:center;line-height:38px;font-weight:900;font-size:12.5px;letter-spacing:-0.3px;font-family:\'Malgun Gothic\',\'맑은 고딕\',sans-serif;">AI</span>';

  var html =
    '<div class="ai-wrap" style="width:100%;box-sizing:border-box;margin:0;">' +
      '<a class="ai-a" href="' + HREF + '" style="display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;box-sizing:border-box;padding:8px 18px;border:5px solid ' + STYLE.border + ';border-radius:8px;background-color:' + STYLE.bg1 + ';background-image:linear-gradient(100deg,' + STYLE.bg1 + ' 0%,' + STYLE.bg2 + ' 60%,' + STYLE.bg3 + ' 100%);color:#ffffff;text-decoration:none;font-family:\'Malgun Gothic\',\'맑은 고딕\',\'Apple SD Gothic Neo\',sans-serif;">' +
        '<span class="ai-left" style="display:flex;align-items:center;gap:12px;flex:1 1 auto;min-width:0;">' +
          iconHtml +
          '<span class="ai-texts" style="display:block;min-width:0;">' +
            '<span class="ai-title" style="display:block;font-size:18px;font-weight:800;line-height:1.3;letter-spacing:-0.5px;color:#ffffff;word-break:keep-all;">' + C.title + '</span>' +
            '<span class="ai-descrow" style="display:flex;align-items:center;gap:10px;margin-top:2px;">' +
              '<span class="ai-desc" style="display:block;min-width:0;font-size:11.5px;line-height:1.35;color:' + STYLE.descColor + ';word-break:keep-all;">' + C.desc + '</span>' +
              '<strong class="ai-badge" style="flex:0 0 auto;font-size:11.5px;font-weight:700;line-height:1.35;color:' + STYLE.badgeColor + ';white-space:nowrap;">' + C.badge + '</strong>' +
            '</span>' +
          '</span>' +
        '</span>' +
        '<span class="ai-btn" style="display:inline-block;flex:0 0 auto;box-sizing:border-box;text-align:center;padding:6px 16px;border-radius:999px;background-color:' + STYLE.btnBg + ';color:' + STYLE.btnColor + ';font-size:12.5px;font-weight:800;line-height:1.25;white-space:nowrap;">' + C.btn.replace('바로가기', '<span class="ai-bt">바로가기</span>') + '</span>' +
      '</a>' +
    '</div>' +
    '<style>' + mobileCss() + '</style>';

  /* 작은 폭(모바일) 모양 — 520px 이하일 때, 그리고 데스크톱 폭의 '모바일 자리'에서 부를 때(body.force-m) 같은 규칙을 씁니다.
     구조: ① 제목 한 줄 ② 설명 한 줄 + 오른쪽 단추 (「24시간 접수」는 자리가 없어 모바일에서만 뺍니다) */
  function mobileCss() {
    var rules = [
      ['.ai-wrap', ['margin:0']],
      ['.ai-a', ['display:flex', 'flex-wrap:nowrap', 'align-items:center', 'gap:8px', 'padding:5px 10px', 'border-width:2px', 'border-radius:7px', 'box-shadow:0 1px 2px rgba(11,32,58,0.12)']],
      ['.ai-left', ['display:flex', 'align-items:center', 'flex:1 1 auto', 'min-width:0']],
      ['.ai-icon', ['display:none']],
      ['.ai-texts', ['display:block', 'min-width:0', 'flex:1 1 auto']],
      ['.ai-title', ['display:block', 'flex:0 1 auto', 'padding:0', 'font-size:12px', 'line-height:1.25', 'letter-spacing:-0.3px', 'white-space:nowrap', 'overflow:hidden', 'text-overflow:ellipsis']],
      ['.ai-descrow', ['display:none']],
      ['.ai-bt', ['display:none']],
      ['.ai-btn', ['display:inline-block', 'flex:0 0 auto', 'margin:0', 'min-width:0', 'padding:5px 9px', 'border-radius:999px', 'font-size:10px', 'line-height:1.2']]
    ];
    function build(prefix) {
      var out = '';
      for (var i = 0; i < rules.length; i++) {
        var decls = [];
        for (var j = 0; j < rules[i][1].length; j++) decls.push(rules[i][1][j] + ' !important');
        out += prefix + rules[i][0] + '{' + decls.join(';') + '}';
      }
      return out;
    }
    return '@media (max-width:520px){' + build('') + '}' + build('body.force-m ');
  }

  /* 이 스크립트가 놓인 자리에 그대로 그립니다. */
  if (document.currentScript && document.currentScript.parentNode) {
    var box = document.createElement('div');
    box.innerHTML = html;
    document.currentScript.parentNode.insertBefore(box, document.currentScript.nextSibling);
  } else {
    document.write(html);
  }
})();
