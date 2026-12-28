/* ===== 신화8080 무료 안내 위젯 v3 (2026-12-26) — 용달 6곳 + 1599-3963.com 공용 =====
   불러오는 곳: https://lks0517-dev.github.io/diagnosis/qm/qm.js  (7곳 공용)
   v2(12-26): FAQ 7가지(추가 비용 문항) + 6 지도에서 보기(네이버·카카오 영업소 4곳) + 3번 문자 상담 접수 + 반높이 '전화 상담 1599-3963' 배너 + 모바일 전체 화면·자동 맞춤
   v3(12-26): 네이버 지도 링크를 지도 앱/지도로 바로 열리는 주소로 변경
   v4(12-26): 버튼 순서 변경 — 1 카카오톡 상담 → 2 문자 상담 → 3 말로 주문 → 4 요금 조회 → 5 FAQ → 6 지도 (강조 qm-pri는 1번 카카오톡으로, 요금 조회는 기본 버튼으로)
   v5(12-27): 1번 카카오톡 주문 접수 바로 밑에 '카톡 채널 추가' 버튼(44px, 연노랑) + 맨 아래 '전화 주문 1599-3963' 버튼 48px·17px로 키움 + 고양 본점 채널 친구추가 QR(qm/qr-goyang.png) + 2번 '문자 주문 접수'·1번 '카카오톡 주문 접수' 문구 + PC에서 안내판이 화면 위로 넘치지 않게 높이 제한
   v6(12-27): 홈이 아닌 상세·목록 등 페이지에서도 전화 버튼 크기·문구를 홈과 같게(전용 스타일 #sh8080-tel-css + fixTel). 안내 위젯은 홈(/?index.php)에서만 뜬다. 되돌리기: git에서 이전 커밋의 qm/qm.js로 복원
   v7(12-28): shinwa.kr(www.shinwa.kr 포함)만 홈이 아닌 전체 페이지에서도 빠른 안내 위젯 표시(다른 7곳은 그대로 홈에서만)
   ========================================================================================= */
/* ===== 신화8080 무료 안내 위젯 (2026-12-25 시범 · 1599-3963.com 홈 첫 화면 전용) =====
   불러오는 곳: https://lks0517-dev.github.io/diagnosis/qm/qm.js
   1599-3963.com 관리자 스크립트/스타일 추가설정(cf_add_script) 맨 끝 한 줄로 불러온다.
   원본: work/quickmenu-widget-20261225/widget-block.html (고칠 때는 원본을 고쳐 이 파일을 다시 만든다)
   ========================================================================================= */
(()=>{
if(window.SH8080QM)return;
var h=location.hostname.replace(/^www\./,'').toLowerCase(),p=location.pathname,HOME=(h==='shinwa.kr'||p==='/'||p==='/index.php');
var fixTel=()=>{
  var t=document.getElementById('sh8080-tel');
  if(!t)return;
  var x=t.querySelector('.pc'),y=t.querySelector('.m'),L='전화 1:1 상담';
  if(x&&x.textContent!==L)x.textContent=L;
  if(y&&y.textContent!==L)y.textContent=L;
};
if(!HOME){
  window.SH8080QM=1;
  var TCSS="#sh8080-float #sh8080-kakao,#sh8080-float #sh8080-tel{box-sizing:border-box;width:154px;min-width:154px;padding:13px 19px;gap:7px;border-radius:30px;font-size:15px;line-height:1;justify-content:center;white-space:nowrap}\n#sh8080-float #sh8080-kakao svg,#sh8080-float #sh8080-tel svg{width:20px;height:20px;flex:0 0 20px}\n@media (max-width:768px){\n#sh8080-float #sh8080-kakao,#sh8080-float #sh8080-tel{width:141px;min-width:141px;padding:11px 16px;font-size:14px}\n}";
  if(!document.getElementById('sh8080-tel-css')){var ts=document.createElement('style');ts.id='sh8080-tel-css';ts.textContent=TCSS;(document.head||document.documentElement).appendChild(ts);}
  var n=0,tm=setInterval(()=>{fixTel();var x=document.querySelector('#sh8080-tel .pc');if((x&&x.textContent==='전화 1:1 상담')||++n>50)clearInterval(tm);},120);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fixTel);else fixTel();
  window.addEventListener('load',fixTel);
  return;
}
window.SH8080QM=1;
var CSS="#sh8080-qm-w{position:fixed;right:24px;bottom:24px;z-index:999999;display:flex;justify-content:flex-end}\n#sh8080-qm-w>a{display:flex;align-items:center;gap:7px;padding:13px 19px;border-radius:30px;background:#12395c;color:#fff!important;font:700 15px/1 -apple-system,BlinkMacSystemFont,\"Malgun Gothic\",\"맑은 고딕\",sans-serif;text-decoration:none!important;box-shadow:0 4px 14px rgba(0,0,0,.25);transition:transform .2s ease;cursor:pointer}\n#sh8080-qm-w>a:hover{transform:translateY(-2px)}\n#sh8080-qm-w>a svg{width:20px;height:20px;flex:0 0 20px}\n#sh8080-float #sh8080-qm-btn{background:#12395c;color:#fff!important}\n#sh8080-qm-p{position:fixed;right:24px;bottom:160px;z-index:1000000;width:344px;max-width:calc(100vw - 16px);max-height:calc(100vh - 120px);overflow-y:auto;-webkit-overflow-scrolling:touch;background:#fff;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.30);font-family:\"Malgun Gothic\",\"맑은 고딕\",-apple-system,BlinkMacSystemFont,sans-serif;color:#222;box-sizing:border-box;display:none}\n#sh8080-qm-p.on{display:block}\n#sh8080-qm-p *{box-sizing:border-box}\n#sh8080-qm-p .qm-hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 12px 12px 16px;background:#12395c;color:#fff;border-radius:18px 18px 0 0}\n#sh8080-qm-p .qm-hd b{display:block;font-size:17px;line-height:1.3;letter-spacing:-.3px}\n#sh8080-qm-p .qm-hd small{display:block;font-size:12px;opacity:.88;margin-top:3px}\n#sh8080-qm-p .qm-x{width:44px;height:44px;flex:0 0 44px;border:0;border-radius:50%;background:rgba(255,255,255,.2);color:#fff;font-size:22px;line-height:44px;text-align:center;cursor:pointer;padding:0}\n#sh8080-qm-p .qm-b{padding:12px 12px 10px}\n#sh8080-qm-p a.qm-it,#sh8080-qm-p details.qm-fq>summary{display:flex;align-items:center;gap:11px;width:100%;min-height:58px;padding:11px 13px;margin:0 0 8px;border:2px solid #d8e6dc;border-radius:14px;background:#fff;color:#12395c!important;text-decoration:none!important;font:700 17px/1.3 \"Malgun Gothic\",\"맑은 고딕\",sans-serif;text-align:left;cursor:pointer;letter-spacing:-.3px}\n#sh8080-qm-p a.qm-it:hover{border-color:#0BA360;text-decoration:none!important}\n#sh8080-qm-p .qm-it i,#sh8080-qm-p .qm-fq>summary i{display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:#eef4ff;color:#12395c;font-style:normal;font-size:16px;font-weight:700}\n#sh8080-qm-p .qm-it em,#sh8080-qm-p .qm-fq>summary em{display:block;font-style:normal;font-size:13px;font-weight:400;color:#555;margin-top:3px;line-height:1.35}\n#sh8080-qm-p a.qm-pri{background:#12395c;border-color:#12395c;color:#fff!important}\n#sh8080-qm-p a.qm-pri i{background:rgba(255,255,255,.22);color:#fff}\n#sh8080-qm-p a.qm-pri em{color:#dbe7f2}\n#sh8080-qm-p a.qm-tel{background:#0BA360;border-color:#0BA360;color:#fff!important}\n#sh8080-qm-p a.qm-tel i{background:rgba(255,255,255,.24);color:#fff}\n#sh8080-qm-p a.qm-tel em{color:#e3f5ec}\n#sh8080-qm-p a.qm-ka{background:#FEE500;border-color:#FEE500;color:#191919!important}\n#sh8080-qm-p a.qm-ka i{background:rgba(0,0,0,.08);color:#191919}\n#sh8080-qm-p a.qm-ka em{color:#3a3a3a}\n#sh8080-qm-p details.qm-fq{margin:0 0 8px}\n#sh8080-qm-p details.qm-fq>summary{list-style:none;margin:0}\n#sh8080-qm-p details.qm-fq>summary::-webkit-details-marker{display:none}\n#sh8080-qm-p details.qm-fq>summary:after{content:\"+\";margin-left:auto;font-size:22px;font-weight:400;color:#0BA360;line-height:1}\n#sh8080-qm-p details.qm-fq[open]>summary:after{content:\"-\"}\n#sh8080-qm-p .qm-fa{padding:2px 2px 0}\n#sh8080-qm-p details.qm-q{border-top:1px solid #e3ede6;padding:0}\n#sh8080-qm-p details.qm-q>summary{list-style:none;cursor:pointer;padding:13px 4px;font:700 15px/1.4 \"Malgun Gothic\",\"맑은 고딕\",sans-serif;color:#12395c}\n#sh8080-qm-p details.qm-q>summary::-webkit-details-marker{display:none}\n#sh8080-qm-p details.qm-q>summary:before{content:\"Q. \";color:#0BA360}\n#sh8080-qm-p details.qm-q>p{margin:0 4px 13px;padding:10px 12px;background:#f7fbf8;border-radius:10px;font-size:14px;line-height:1.65;color:#333;word-break:keep-all}\n#sh8080-qm-p .qm-ft{padding:6px 4px 2px;font-size:12.5px;line-height:1.7;color:#666;text-align:center}\n#sh8080-qm-p .qm-ft a{color:#12395c;font-weight:700;text-decoration:underline}\n#sh8080-qm-bub{position:fixed;right:24px;bottom:180px;z-index:999998;display:none;max-width:250px;padding:12px 40px 12px 14px;background:#fff;border:2px solid #0BA360;border-radius:16px 16px 4px 16px;box-shadow:0 6px 20px rgba(0,0,0,.2);font:600 14px/1.45 \"Malgun Gothic\",\"맑은 고딕\",sans-serif;color:#12395c;cursor:pointer;box-sizing:border-box}\n#sh8080-qm-bub.on{display:block}\n#sh8080-qm-bub button{position:absolute;top:0;right:0;width:44px;height:44px;border:0;background:none;color:#888;font-size:20px;line-height:44px;text-align:center;cursor:pointer;padding:0}\n@media (max-width:768px){\n#sh8080-qm-w{right:16px;bottom:16px}\n#sh8080-qm-w>a{padding:12px 16px;font-size:14px}\n#sh8080-qm-p{left:0;right:0;top:0;bottom:0;width:auto;max-width:none;max-height:none;height:100%;border-radius:0;box-shadow:none}\n#sh8080-qm-p .qm-hd{border-radius:0}\n#sh8080-qm-bub{right:16px;max-width:236px}\n}\n#sh8080-float #sh8080-kakao,#sh8080-float #sh8080-tel{box-sizing:border-box;width:154px;min-width:154px;padding:13px 19px;gap:7px;border-radius:30px;font-size:15px;line-height:1;justify-content:center;white-space:nowrap}\n#sh8080-float #sh8080-kakao svg,#sh8080-float #sh8080-tel svg{width:20px;height:20px;flex:0 0 20px}\n@media (max-width:768px){\n#sh8080-float #sh8080-kakao,#sh8080-float #sh8080-tel{width:141px;min-width:141px;padding:11px 16px;font-size:14px}\n}\n#sh8080-qm-p details.qm-mapd{border:2px solid #cfe6d7;border-radius:16px;background:linear-gradient(180deg,#f3fbf6 0%,#fff 60%);margin:0 0 8px;padding:0 12px;overflow:hidden}\n#sh8080-qm-p details.qm-mapd>summary{border:0;background:transparent;margin:0;padding:11px 0;border-radius:0}\n#sh8080-qm-p .qm-drw{padding:0 0 6px}\n#sh8080-qm-p details.qm-sub{border-top:1px solid #e2f0e8;padding:0}\n#sh8080-qm-p details.qm-sub>summary{list-style:none;display:flex;align-items:center;gap:8px;padding:11px 2px;cursor:pointer;font:700 15px/1.2 \"Malgun Gothic\",\"맑은 고딕\",sans-serif;color:#12395c}\n#sh8080-qm-p details.qm-sub>summary::-webkit-details-marker{display:none}\n#sh8080-qm-p details.qm-sub>summary b{display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:7px;font:800 12px/1 sans-serif;color:#fff;background:#03C75A}\n#sh8080-qm-p details.qm-sub.qm-kk>summary b{background:#191919;color:#FEE500}\n#sh8080-qm-p details.qm-sub>summary em{font-style:normal;font-weight:400;font-size:12px;color:#667;margin-left:auto;margin-right:4px}\n#sh8080-qm-p details.qm-sub>summary:after{content:\"+\";font-size:19px;font-weight:400;color:#0BA360;line-height:1}\n#sh8080-qm-p details.qm-sub[open]>summary:after{content:\"-\"}\n#sh8080-qm-p .qm-drs{padding:0 2px 8px}\n#sh8080-qm-p a.qm-dl{display:flex;align-items:center;gap:6px;padding:10px 11px;margin:0 0 5px;border-radius:10px;background:#f2f8f4;color:#12395c!important;text-decoration:none!important;font:700 14px/1.2 \"Malgun Gothic\",\"맑은 고딕\",sans-serif;letter-spacing:-.3px}\n#sh8080-qm-p details.qm-kk a.qm-dl{background:#f4f4f4}\n#sh8080-qm-p a.qm-dl small{margin-left:auto;font-weight:400;font-size:11.5px;color:#667}\n#sh8080-qm-p a.qm-call{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;height:48px;margin:0 0 6px;border-radius:10px;background:#0BA360;color:#fff!important;text-decoration:none!important;font:700 17px/1 \"Malgun Gothic\",\"맑은 고딕\",sans-serif;letter-spacing:-.2px}\n#sh8080-qm-p a.qm-call svg{width:20px;height:20px;flex:0 0 20px}\n#sh8080-qm-p a.qm-add{display:flex;align-items:center;justify-content:flex-start;gap:7px;width:100%;height:44px;margin:-4px 0 8px;padding:0 12px 0 59px;border:1.5px solid #F5D200;border-radius:13px;background:linear-gradient(180deg,#FFFCEB 0%,#FFEE94 100%);color:#191919!important;text-decoration:none!important;font:700 17px/1.2 \"Malgun Gothic\",\"맑은 고딕\",sans-serif;letter-spacing:-.3px;box-shadow:0 2px 7px rgba(254,229,0,.38);transition:background .15s ease,box-shadow .15s ease,transform .15s ease}\n#sh8080-qm-p a.qm-add svg{width:26px;height:26px;flex:0 0 26px}\n#sh8080-qm-p a.qm-add:hover{background:linear-gradient(180deg,#FFFDF5 0%,#FFF6BD 100%);box-shadow:0 3px 10px rgba(254,229,0,.55);transform:translateY(-1px)}\n#sh8080-qm-p .qm-qr{display:flex;flex-direction:column;align-items:center;gap:3px;margin:0 0 4px}\n#sh8080-qm-p .qm-qr img{display:block;width:92px;height:92px}\n#sh8080-qm-p .qm-qr span{font-size:12px;line-height:1.25;color:#666;text-align:center}\n";
if(!document.getElementById('sh8080-qm-css')){var st=document.createElement('style');st.id='sh8080-qm-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);}

var CFG={
  variant:'B',
  tel:'01090003963',
  tel2:'15993963',
  smsmobile:'https://shinwa8080-moving-mobile.news8080.chatgpt.site/',
  fare:'https://shinwa8080-fare.news8080.chatgpt.site/',
  voice:'https://www.1599-3963.com/bbs/content.php?co_id=voice',
  kakao:'https://pf.kakao.com/_xhxdxfwxl/chat',
  kakaoAdd:'https://pf.kakao.com/_xhxdxfwxl/friend',
  qr:'https://lks0517-dev.github.io/diagnosis/qm/qr-goyang.png',
  naver:'https://map.naver.com/p/entry/place/13026382',
  naverAnyang:'https://map.naver.com/p/entry/place/1679860173',
  naverNamyangju:'https://map.naver.com/p/entry/place/1518650819',
  naverPaju:'https://map.naver.com/p/entry/place/1405031585',
  kakaoMap:'https://place.map.kakao.com/12697495',
  kakaoAnyang:'https://place.map.kakao.com/718981663',
  kakaoNamyangju:'https://place.map.kakao.com/191808524',
  kakaoPaju:'https://place.map.kakao.com/1837678779',
  greet:'용달·화물 견적·배차, 여기서 바로 확인하세요',
  faq:[
   ['당일 배차도 되나요?','네. 24시간 접수·배차하고, 접수 뒤 보통 20~30분 안에 차량을 연결합니다.'],
   ['요금은 어떻게 정해지나요?','거리, 차량, 짐 양, 상하차 방식에 따라 달라집니다. 관내(15km 이내) 1톤은 40,000원부터이고, 정확한 금액은 위의 요금 조회에서 바로 확인할 수 있습니다.'],
   ['기사 도움·계단·대기 등 추가 비용은?','짐 양과 층수, 계단·엘리베이터 여부, 대기 시간에 따라 달라서 정해진 금액이 따로 없습니다. 접수하실 때 말씀해 주시면 안내해 드리고, 정확한 금액은 상담 후 결정됩니다.'],
   ['어떤 차량이 있나요?','다마스, 라보, 1톤, 1.4톤, 2.5톤, 3.5톤, 5톤, 8톤, 11톤, 25톤까지 상담합니다.'],
   ['이사도 되나요?','네. 원룸·소형 이사부터 기업 납품까지 상담합니다. 짐의 종류와 수량, 양쪽 층수와 엘리베이터, 기사도움 여부를 알려주시면 차량과 운임을 안내합니다.'],
   ['결제와 세금계산서는 되나요?','카드결제, 현금영수증, 세금계산서, 법인 월결제 모두 가능합니다.'],
   ['어디까지 가나요?','전국 운송을 연결합니다. 본점은 경기도 고양시 덕양구 삼원로 63 2층 F216호(원흥동)이고, 남양주 별내·파주 운정·안양에 사업장이 있습니다.']
  ]
};
var m=(location.search||'').match(/[?&]qm=([ABab])/);
var V=m?m[1].toUpperCase():CFG.variant;
var mk=(t,a,h)=>{var e=document.createElement(t);e.id=a||'';if(h)e.innerHTML=h;return e;};
var ic='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.7 5.2 4.2 6.7l-1 3.7 4.3-2.9c.8.1 1.6.2 2.5.2 5.5 0 10-3.6 10-8S17.5 3 12 3zm-4 9.2a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4zm4 0a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4zm4 0a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4z"/></svg>';
var faq=CFG.faq.map(q=>'<details class="qm-q"><summary>'+q[0]+'</summary><p>'+q[1]+'</p></details>').join('');
var P='<div class="qm-hd"><div><b>신화8080 빠른 안내</b><small>24시간 · 전국 용달·화물</small></div><button type="button" class="qm-x" aria-label="안내 닫기">×</button></div>'+
'<div class="qm-b">'+
'<a class="qm-it qm-pri qm-ka" href="'+CFG.kakao+'" target="_blank" rel="noopener"><i>1</i><span>카카오톡 주문 접수<em>카톡으로 물어보기</em></span></a>'+
'<a class="qm-add" href="'+CFG.kakaoAdd+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.7 5.2 4.2 6.7l-1 3.7 4.3-2.9c.8.1 1.6.2 2.5.2 5.5 0 10-3.6 10-8S17.5 3 12 3z" fill="#FEE500" stroke="#E0B800" stroke-width="1.2" stroke-linejoin="round"/><path d="M11.25 7.9h1.5v2.35h2.85v1.5h-2.85v2.35h-1.5v-2.35H8.4v-1.5h2.85z" fill="#191919"/></svg><span>카톡 채널 추가</span></a>'+
'<a class="qm-it qm-tel" href="'+CFG.smsmobile+'" target="_blank" rel="noopener"><i>2</i><span>문자 주문 접수<em>출발지·도착지 넣고 문자로 요청</em></span></a>'+
'<a class="qm-it" href="'+CFG.voice+'" target="_blank" rel="noopener"><i>3</i><span>말로 주문 접수<em>주소를 말하면 접수 끝</em></span></a>'+
'<a class="qm-it" href="'+CFG.fare+'" target="_blank" rel="noopener"><i>4</i><span>요금 조회<em>출발지·도착지 넣고 바로 확인</em></span></a>'+
'<details class="qm-fq"><summary><i>5</i><span>자주 묻는 질문</span></summary><div class="qm-fa">'+faq+'</div></details>'+
'<details class="qm-fq qm-mapd"><summary><i>6</i><span>지도에서 보기<em>네이버 지도 · 카카오맵</em></span></summary>'+
'<div class="qm-fa qm-drw">'+
'<details class="qm-sub qm-nv"><summary><b>N</b>네이버 지도<em>영업소 4곳</em></summary><div class="qm-drs">'+
'<a class="qm-dl" href="'+CFG.naver+'" target="_blank" rel="noopener"><b>고양 원흥동</b><small>본점</small></a>'+
'<a class="qm-dl" href="'+CFG.naverAnyang+'" target="_blank" rel="noopener"><b>안양</b><small>영업소</small></a>'+
'<a class="qm-dl" href="'+CFG.naverNamyangju+'" target="_blank" rel="noopener"><b>남양주</b><small>영업소</small></a>'+
'<a class="qm-dl" href="'+CFG.naverPaju+'" target="_blank" rel="noopener"><b>파주</b><small>영업소</small></a>'+
'</div></details>'+
'<details class="qm-sub qm-kk"><summary><b>K</b>카카오맵<em>영업소 4곳</em></summary><div class="qm-drs">'+
'<a class="qm-dl" href="'+CFG.kakaoMap+'" target="_blank" rel="noopener"><b>고양 원흥동</b><small>본점</small></a>'+
'<a class="qm-dl" href="'+CFG.kakaoAnyang+'" target="_blank" rel="noopener"><b>안양</b><small>영업소</small></a>'+
'<a class="qm-dl" href="'+CFG.kakaoNamyangju+'" target="_blank" rel="noopener"><b>남양주</b><small>영업소</small></a>'+
'<a class="qm-dl" href="'+CFG.kakaoPaju+'" target="_blank" rel="noopener"><b>파주</b><small>영업소</small></a>'+
'</div></details>'+
'</div></details>'+
'<a class="qm-call" href="tel:'+CFG.tel2+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span>전화 주문 1599-3963</span></a>'+
'<div class="qm-qr"><img src="'+CFG.qr+'" alt="신화8080 카카오 채널 추가 QR" width="92" height="92"><span>폰 카메라로 스캔해 채널 추가</span></div>'+
'<div class="qm-ft">24시간 연중무휴 · (주)신화8080</div>'+
'</div>';
var panel=mk('div','sh8080-qm-p',P); panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','신화8080 빠른 안내'); panel.setAttribute('aria-hidden','true');
var btn=mk('a','sh8080-qm-btn',ic+'<span>빠른 안내</span>'); btn.href='#'; btn.setAttribute('role','button'); btn.setAttribute('aria-haspopup','dialog'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','sh8080-qm-p'); btn.title='신화8080 빠른 안내';
var bub=mk('div','sh8080-qm-bub','<button type="button" aria-label="인사말 닫기">×</button><span>'+CFG.greet+'</span>');
var fl=null,w=null,A=(V==='A'),done=false;
var place=()=>{
  if(!fl)fl=document.getElementById('sh8080-float');
  fixTel();
  if(!A&&w){var fr=fl?fl.getBoundingClientRect():null;w.style.bottom=(fr&&fr.height)?(window.innerHeight-fr.top+12)+'px':'24px';}
  var r=btn.getBoundingClientRect();
  if(r.height){
    var gap=window.innerHeight-r.top;
    bub.style.bottom=(gap+10)+'px';
    if(window.innerWidth>768){
      var pb=gap+10,av=window.innerHeight-pb-12;
      if(panel.className==='on'&&panel.scrollHeight>av){pb=12;av=window.innerHeight-24;}
      panel.style.maxHeight=Math.max(240,av)+'px';
      panel.style.bottom=pb+'px';
    }else{panel.style.maxHeight='';panel.style.bottom='';}
  }
};
var hideBub=()=>{bub.className='';};
var fit=()=>{
  var b=panel.querySelector('.qm-b'), hd=panel.querySelector('.qm-hd');
  if(!b||!hd)return;
  b.style.zoom='';b.style.width='';
  if(window.innerWidth>768)return;
  if(panel.querySelector('details[open]'))return;
  var avail=panel.clientHeight-hd.offsetHeight;
  if(avail<=0)return;
  var i,z=1;
  for(i=0;i<4;i++){var h=b.scrollHeight*z; if(h<=avail+1)break; z=z*avail/h*0.995;}
  if(z<0.999){z=Math.floor(z*100)/100; if(z<0.6)z=0.6; b.style.zoom=z;}
};
var setOpen=(o)=>{
  panel.className=o?'on':'';
  panel.setAttribute('aria-hidden',o?'false':'true');
  btn.setAttribute('aria-expanded',o?'true':'false');
  if(o){hideBub();place();panel.scrollTop=0;fit();}
};
var build=()=>{
  if(done)return;done=true;
  fl=document.getElementById('sh8080-float');
  if(A&&fl){fl.insertBefore(btn,fl.firstChild);}
  else{ w=mk('div','sh8080-qm-w'); w.appendChild(btn); document.body.appendChild(w); }
  document.body.appendChild(panel);
  document.body.appendChild(bub);
  btn.addEventListener('click',ev=>{ev.preventDefault();setOpen(panel.className!=='on');});
  panel.querySelector('.qm-x').addEventListener('click',()=>setOpen(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.keyCode===27)setOpen(false);});
  document.addEventListener('click',e=>{if(panel.className==='on'&&!panel.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))setOpen(false);});
  bub.addEventListener('click',ev=>{ev.stopPropagation();if(ev.target.tagName==='BUTTON'){hideBub();return;}setOpen(true);});
  var K='sh8080_qm_greet1',seen=false;
  try{seen=localStorage.getItem(K)==='1';}catch(e){}
  if(!seen){place();bub.className='on';try{localStorage.setItem(K,'1');}catch(e){}setTimeout(hideBub,15000);}
  place();
  window.addEventListener('resize',()=>{place();if(panel.className==='on')fit();});
  panel.addEventListener('toggle',()=>{setTimeout(()=>{if(panel.className==='on')fit();},30);},true);
  window.addEventListener('scroll',place,{passive:true});
  var n=0,t=setInterval(()=>{place();if(++n>12)clearInterval(t);},250);
};
var go=()=>{
  if(document.body)build();
  else document.addEventListener('DOMContentLoaded',build);
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
