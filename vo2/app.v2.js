(function(){try{var l=document.createElement('link');l.rel='stylesheet';l.href='https://lks0517-dev.github.io/diagnosis/vo2/app.css?t='+(new Date().getTime());document.head.appendChild(l);}catch(e){}})();

(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var canVoice = !!SR;
  var canSpeak = ('speechSynthesis' in window);
  var AUDIO_BASE = 'https://lks0517-dev.github.io/diagnosis/vo2/audio/';
  var AUDIO_EXACT = {
    '안녕하세요. 신화8080입니다. 말로 편하게 주문하실 수 있어요. 먼저 출발지 주소를 알려 주세요.': 'intro',
    '출발지 주소를 알려 주세요. 동 이름까지 말씀해 주세요.': 'from',
    '출발지 어느 동, 어느 건물이세요?': 'from_detail',
    '도착지 주소를 알려 주세요. 동 이름까지 말씀해 주세요.': 'to',
    '도착지 어느 동, 어느 건물이세요?': 'to_detail',
    '출발지 전화번호를 알려 주세요.': 'from_phone',
    '도착지 전화번호를 아시면 알려 주세요. 모르시면 그냥 넘어가셔도 됩니다.': 'to_phone',
    '보내실 물건은 무엇인가요?': 'items',
    '차량은 어떻게 하면 될까요?': 'vehicle',
    '언제 보내실 건가요? 바로 하셔도 됩니다.': 'time',
    '접수 내용을 확인해 보세요.': 'confirm',
    '이 내용으로 접수할까요? 틀린 곳이 있으면 화면에서 고쳐 주세요.': 'submit',
    '네, 접수하겠습니다.': 'submitting',
    '접수되었습니다. 감사합니다.': 'done',
    '출발지 주소와 도착지 주소를 알려 주세요.': 'miss_from_to',
    '출발지 주소와 출발지 전화번호를 알려 주세요.': 'miss_from_phone',
    '도착지 주소와 출발지 전화번호를 알려 주세요.': 'miss_to_phone',
    '출발지 주소, 도착지 주소, 출발지 전화번호를 알려 주세요.': 'miss_all'
  };
  var clipAudio = null;
  function clipKeyFor(raw){
    var s = String(raw || '').replace(/\s+/g,' ').trim();
    if(AUDIO_EXACT[s]) return AUDIO_EXACT[s];
    if(/출발지 전화번호인가요\? 도착지 번호인가요\?/.test(s)) return 'phone_which';
    if(s.indexOf('죄송합니다, 잘 못 알아들었습니다') === 0) return 'retry';
    if(s === forSpeech('안녕하세요. 신화8080입니다. 말로 편하게 주문하실 수 있어요. 먼저 출발지 주소를 알려 주세요.')) return 'intro';
    return '';
  }
  function stopClip(){
    try{ if(clipAudio){ clipAudio.pause(); clipAudio.currentTime = 0; } }catch(e){}
  }
  function playClip(key, onok, onfail){
    try{
      stopClip();
      if(!clipAudio) clipAudio = new Audio();
      var settled = false;
      var wd = setTimeout(function(){ if(!settled){ settled = true; onfail(); } }, 2500);
      clipAudio.onplaying = function(){ if(wd){ clearTimeout(wd); wd = null; } };
      clipAudio.onended = function(){ if(!settled){ settled = true; if(wd) clearTimeout(wd); onok(); } };
      clipAudio.onerror = function(){ if(!settled){ settled = true; if(wd) clearTimeout(wd); onfail(); } };
      clipAudio.src = AUDIO_BASE + key + '.mp3';
      var p = clipAudio.play();
      if(p && typeof p.then === 'function'){
        p.then(function(){ if(wd){ clearTimeout(wd); wd = setTimeout(function(){ if(!settled){ settled = true; onok(); } }, 12000); } })
         .catch(function(){ if(!settled){ settled = true; if(wd) clearTimeout(wd); onfail(); } });
      }
    }catch(e){ onfail(); }
  }
  var OFFICE = '01090003963';
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  /* ── AI 중계소(Apps Script 웹앱) ───────────────
     열쇠는 여기 없다. 중계소가 Gemini를 부르고 결과만 돌려준다.
     연결이 안 되면 예전 규칙 기반 흐름으로 그대로 접수한다. */
  var AI_URL = 'https://script.google.com/macros/s/AKfycbxd0bzF0KGVxt-9mmc2KokLoU0OBcEtT1C8GgvSA251wOBUpWog7sY6VgM_To2wZ0zr/exec';
  var AI_TOKEN = 'swo-8f3c1a-2026';
  var AI_WAIT = 14000;

  /* ── 차량 이름 ───────────────────────────────
     인성 퀵(newquick.283.co.kr) 오더접수 화면과 같은 이름으로 맞춘다.
     인성 배송수단: 오토 / 다마스 / 라보 / 트럭(톤수 1t·1.4t·1t화물·1.4t화물·2.5t·3.5t·5t·8t·11t·14t·15t·18t·25t,
     차종 전체·카고·윙바디·탑·사다리·냉동탑·로베드 …)
     칩의 data-v(보내는 값)는 인성 이름, 화면 글씨는 손님에게 익숙한 말. */
  var VEH_CHIPS = [
    {v:'오토',   label:'오토바이'},
    {v:'다마스', label:'다마스'},
    {v:'라보',   label:'라보'},
    {v:'1t',     label:'1톤'},
    {v:'1.4t',   label:'1.4톤'},
    {v:'2.5t',   label:'2.5톤'},
    {v:'3.5t',   label:'3.5톤'},
    {v:'5t',     label:'5톤'},
    {v:'8t',     label:'8톤'},
    {v:'11t',    label:'11톤'},
    {v:'25t',    label:'25톤'}
  ];
  // 말로 들어온 차량 이름을 인성 이름으로 바꾼다(모르는 이름은 그대로 둔다)
  var VEH_NORM = {
    '오토바이':'오토', '오토':'오토', '오토바이짐받이':'오토',
    '다마스':'다마스', '라보':'라보',
    '1톤':'1t', '1t':'1t', '1톤화물':'1t화물', '1t화물':'1t화물',
    '1.5톤':'1.4t', '1.4톤':'1.4t', '1.4t':'1.4t', '1.4톤화물':'1.4t화물', '1.4t화물':'1.4t화물',
    '2.5톤':'2.5t', '2.5t':'2.5t', '3.5톤':'3.5t', '3.5t':'3.5t',
    '5톤':'5t', '5t':'5t', '8톤':'8t', '8t':'8t', '11톤':'11t', '25톤':'25t',
    '사다리차':'사다리', '사다리':'사다리', '윙바디':'윙바디', '탑차':'탑', '탑':'탑',
    '리프트':'리프트카고'
  };
  function vehName(v){
    var s = String(v || '').replace(/\s+/g, '');
    if(!s) return '';
    return VEH_NORM[s] || String(v).replace(/\s+/g, ' ').trim();
  }
  // 접수증에 보여 줄 차량 이름(인성 이름 → 손님 말)
  function vehLabel(v){
    var s = String(v || '');
    for(var i = 0; i < VEH_CHIPS.length; i++){ if(VEH_CHIPS[i].v === s) return VEH_CHIPS[i].label; }
    return s;
  }
  /* 차량은 칩 대신 드롭다운 한 칸으로 (칸 수를 줄인다) */
  function buildVehicleChips(){
    var box = $('chips');
    var inp = $('f_vehicle');
    if(box) box.innerHTML = '';
    if(!inp) return;
    inp.style.display = 'none';
    inp.setAttribute('aria-hidden', 'true');
    if($('vehsel')) return;
    var sel = document.createElement('select');
    sel.id = 'vehsel';
    sel.className = 'vehsel';
    var ph = document.createElement('option');
    ph.value = '';
    ph.textContent = '차량 선택';
    sel.appendChild(ph);
    VEH_CHIPS.forEach(function(c){
      var o = document.createElement('option');
      o.value = c.v;
      o.textContent = c.label;
      sel.appendChild(o);
    });
    inp.parentNode.insertBefore(sel, inp);
    sel.addEventListener('change', function(){
      state.data.vehicle = sel.value;
      inp.value = sel.value;
      buildMsg();
      $('warn').hidden = true;
      flashField('vehicle');
    });
  }

  /* ── 질문 목록 ─────────────────────────────── */
  var Q = [
    {key:'from',       q:'출발지 주소를 알려 주세요. 동 이름까지 말씀해 주세요.', hint:'예) 고양시 삼송동 123-4'},
    {key:'from_detail',q:'출발지 어느 동, 어느 건물이세요?',          hint:'층이나 호수도 같이요.'},
    {key:'to',         q:'도착지 주소를 알려 주세요. 동 이름까지 말씀해 주세요.', hint:'예) 일산 장항동 123'},
    {key:'to_detail',  q:'도착지 어느 동, 어느 건물이세요?',          hint:'층이나 호수도 같이요.'},
    {key:'from_phone', q:'출발지 전화번호를 알려 주세요.', hint:'예) 010-1234-5678, 붙여서 01012345678도 됩니다.'},
    {key:'to_phone',   q:'도착지 전화번호를 아시면 알려 주세요. 모르시면 그냥 넘어가셔도 됩니다.', hint:'예) 010-1234-5678, 붙여 쓰셔도 됩니다.'},
    {key:'items',      q:'보내실 물건은 무엇인가요?',             hint:'예) 냉장고 하나, 박스 세 개'},
    {key:'vehicle',    q:'차량은 어떻게 하면 될까요?',               hint:'모르시면 제가 맞춰 드립니다.'},
    {key:'time',       q:'언제 보내실 건가요? 바로 하셔도 됩니다.',               hint:'바로 하셔도 됩니다.'}
  ];
  // 꼭 있어야 넘어가는 칸. 나머지는 상담원이 확인한다.
  var REQUIRED = ['from','to','from_phone'];
  var REQ_NAME = {from:'출발지 주소', to:'도착지 주소', from_phone:'출발지 전화번호'};
  var PAY_CHOICES = ['현장결제','선불','카드'];

  var state = {
    step:'start', field:null, queue:[], pos:0, listening:false, sound:true,
    data:{from:'',from_detail:'',to:'',to_detail:'',items:'',vehicle:'',time:'',pay:'',phone:'',from_phone:'',to_phone:'',memo:''},
    msgs:[], aiMode:true, aiOff:false, busy:false, aiReply:'', skipKey:'', greeted:false
  };

  /* ── 음성 안내(읽어 주기) ───────────────────── */
  var voices = [];
  function loadVoices(){
    if(!canSpeak) return;
    try{
      var all = speechSynthesis.getVoices() || [];
      voices = all.filter(function(v){ return /^ko/i.test(v.lang); });
    }catch(e){}
  }
  if(canSpeak){
    loadVoices();
  try{ loadLastReceipt(); }catch(e){}
    try{ speechSynthesis.onvoiceschanged = loadVoices; }catch(e){}
  }
  // 화면에는 8080으로 쓰고, 소리로는 '팔공팔공'이라고 읽는다
  function forSpeech(t){
    return String(t || '').replace(/8080/g, '팔공팔공');
  }

  function speak(text, onend){
    var rawText = String(text || '').trim();
    var key = clipKeyFor(rawText);
    text = forSpeech(rawText);
    if(!state.sound || (!text && !key)){ if(onend) setTimeout(onend, 50); return; }
    // 내가 말하기 전에는 듣기를 멈춘다 (내 목소리를 손님 말로 알아듣지 않게)
    try{
      if(state.listening){ recStopping = true; clearRecTimer(); if(rec) rec.stop(); state.listening = false; }
      state.aiSpeaking = true; setMic(false);
      var done = false, started = false, wd = null, startWd = null;
      function finish(){
        if(done) return;
        done = true;
        try{ clearTimeout(wd); clearTimeout(startWd); }catch(e){}
        state.aiSpeaking = false; setMic(false);
        if(onend) onend();
      }
      function speakSynth(){
        if(!canSpeak || !text){ finish(); return; }
        function makeU(){
          var v = new SpeechSynthesisUtterance(text);
          v.lang = 'ko-KR'; v.rate = 0.95; v.pitch = 1; v.volume = 1;
          v.onstart = function(){ started = true; spokeOnce = true; };
          v.onend = v.onerror = finish;
          return v;
        }
        var u = makeU();
        var busyNow = false;
        try{ busyNow = !!(speechSynthesis.speaking || speechSynthesis.pending); }catch(e){}
        // 안전장치: 휴대폰 음성 엔진이 시작 신호를 아예 안 주거나(1.8초) 끝 신호를 안 주어도 멈추지 않게 한다
        wd = setTimeout(finish, Math.max(7000, (text.length * 330) + 5000));
        startWd = setTimeout(function(){ if(!started && !done) finish(); }, busyNow ? 2100 : 1800);
        function goSpeak(){
          if(done) return;
          try{ if(speechSynthesis.paused) speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){ finish(); }
        }
        if(busyNow){
          try{ speechSynthesis.cancel(); }catch(e){}
          setTimeout(goSpeak, 220);
        } else {
          goSpeak();
        }
      }
      if(key){
        try{ if(canSpeak) speechSynthesis.cancel(); }catch(e){}
        playClip(key, function(){ spokeOnce = true; finish(); }, speakSynth);
        return;
      }
      speakSynth();
    }catch(e){ state.aiSpeaking = false; setMic(false); if(onend) setTimeout(onend, 50); }
  }

  /* ── 말 풀어내기(규칙) ─────────────────────── */
  var NUM = {한:1,하나:1,일:1,두:2,둘:2,이:2,세:3,셋:3,삼:3,네:4,넷:4,사:4,다섯:5,오:5,
             여섯:6,육:6,일곱:7,칠:7,여덟:8,팔:8,아홉:9,구:9,열:10,십:10,스물:20,스무:20};

  var ITEMS = ['김치냉장고','와인냉장고','안마의자','공기청정기','냉장고','냉동고','세탁기','건조기','에어컨','실외기',
    '텔레비전','티브이','티비','침대','매트리스','소파','장롱','옷장','서랍장','책상','책장','의자','식탁','테이블',
    '피아노','정수기','자전거','화분','박스','이삿짐','가구','컴퓨터','모니터','밥솥','선반','거울','액자','카페트','러그',
    '문짝','철제','기계','부품','원자재','식자재','반찬','화물','서류','꽃','화환','이불','침구','커튼','조명','금고',
    '싱크대','변기','욕조','타일','시멘트','벽돌','목재','철근','드럼통','타이어','배터리','짐'];
  var UNITS = ['개','대','박스','군','점','벌','켤레','장','통','봉지','상자','세트','짝','층','건','곳'];
  var ITEM_SORTED = ITEMS.slice().sort(function(a,b){ return b.length - a.length; });
  var ITEM_RE = new RegExp('(' + ITEM_SORTED.join('|') + ')\\s*(?:이|가|은|는|을|를|도|랑|이랑|하고|와|과|좀|정도)?\\s*'
                 + '(\\d+|(?:[한두세네다섯여섯일곱여덟아홉열십스물]{1,3}))?\\s*(' + UNITS.join('|') + ')?','g');

  function parseItems(text){
    var t = String(text).replace(/\btv\b/gi,'티비').replace(/\bTV\b/g,'티비');
    var out = [], idx = {}, i, m;
    ITEM_RE.lastIndex = 0;
    while((m = ITEM_RE.exec(t)) !== null){
      var word = m[1], numRaw = m[2], unit = m[3];
      if(word === '이삿짐') word = '짐';
      var n = 0;
      if(numRaw){
        if(/^\d+$/.test(numRaw)) n = parseInt(numRaw,10);
        else n = NUM[numRaw] || 0;
      }
      if(!n) n = 1;
      var key = word;
      if(idx[key] === undefined){
        idx[key] = out.length;
        out.push({word:word, n:n, unit:unit || (word === '짐' ? '짐' : '개')});
      }else{
        out[idx[key]].n += n;
      }
      if(m.index === ITEM_RE.lastIndex) ITEM_RE.lastIndex++;
    }
    if(!out.length) return '';
    return out.map(function(o){
      if(o.n === 1 && o.unit === '짐') return o.word;
      return o.word + ' ' + o.n + o.unit;
    }).join(', ');
  }

  var VEH_RE = /(다마스|라보|포터|봉고|스타렉스|카니발|카고|윙바디|냉동탑차|냉장탑차|탑차|리프트|사다리차|사다리|크레인|용달|트럭|퀵서비스|퀵|오토바이|1\.5톤|2\.5톤|3\.5톤|4\.5톤|1톤|2톤|3톤|5톤|8톤|11톤|25톤|1t|2t|5t)/i;
  function parseVehicle(text){
    var m = String(text).match(VEH_RE);
    if(!m) return '';
    var v = m[1];
    v = v.replace(/t$/i,'톤').replace(/^1톤$/,'1톤');
    return v;
  }

  function dayWithDate(w){
    var add = {'오늘':0,'내일':1,'모레':2,'글피':3};
    if(add[w] === undefined) return w;
    var d = new Date(); d.setDate(d.getDate() + add[w]);
    return w + '(' + (d.getMonth()+1) + '/' + d.getDate() + ')';
  }
  function parseTime(text){
    var t = String(text);
    var day = '', part = '', hour = '';
    var dm = t.match(/(오늘|내일|모레|글피|이번\s*주|다음\s*주|월요일|화요일|수요일|목요일|금요일|토요일|일요일|(\d{1,2})\s*월\s*(\d{1,2})\s*일|(\d{1,2})\s*일)/);
    if(dm){
      day = dm[0].replace(/\s+/g,'');
      if(dm[2] && dm[3]) day = dm[2] + '월 ' + dm[3] + '일';
      else if(dm[4]) day = dm[4] + '일';
      else day = dayWithDate(day);
    }
    var pm = t.match(/(가능한\s*빨리|빨리|바로|지금|당장|새벽|아침|오전|점심|낮|오후|저녁|밤|자정|정오)/);
    if(pm) part = pm[0].replace(/\s+/g,' ');
    var hm = t.match(/(\d{1,2}|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열한|열두|열)\s*시\s*(반|\d{1,2}\s*분)?(?!\s*간)/);
    if(hm){
      var h = hm[1];
      if(!/^\d+$/.test(h)) h = NUM[h] || h;
      hour = h + '시' + (hm[2] ? (hm[2] === '반' ? ' 30분' : ' ' + hm[2].replace(/\s+/g,'')) : '');
    }
    var bits = [];
    if(day) bits.push(day);
    if(part && part !== hour) bits.push(part);
    if(hour) bits.push(hour);
    return bits.join(' ').trim();
  }

  var DIG = {'공':'0','영':'0','일':'1','이':'2','삼':'3','사':'4','오':'5','육':'6','륙':'6','칠':'7','팔':'8','구':'9'};
  function fmtPhone(d){
    if(d.length === 11) return d.slice(0,3) + '-' + d.slice(3,7) + '-' + d.slice(7);
    if(d.length === 10 && d.slice(0,2) === '02') return d.slice(0,2) + '-' + d.slice(2,6) + '-' + d.slice(6);
    if(d.length === 10) return d.slice(0,3) + '-' + d.slice(3,6) + '-' + d.slice(6);
    if(d.length === 8) return d.slice(0,4) + '-' + d.slice(4);
    if(d.length === 7 && d.slice(0,2) === '02') return d.slice(0,2) + '-' + d.slice(2);
    return d;
  }
  function parsePhone(text){
    var raw = String(text);
    // 1) 구분자가 있는 전화번호 모양을 먼저 찾음 (예: 010-1234-5678, 010 1234 5678)
    var m = raw.match(/(0(?:1[016789]|[2-6]\d?))[-.\s]?(\d{3,4})[-.\s]?(\d{4})/);
    if(m){
      var d0 = (m[1] + m[2] + m[3]).replace(/\D/g,'');
      if(d0.length >= 9) return fmtPhone(d0);
    }
    // 2) 토막 단위로 숫자만 있는 것들을 이어 붙임 (예: 공일공 삼구구사 공오일칠)
    var toks = raw.split(/[\s,]+/), runs = [], cur = '';
    for(var k=0;k<toks.length;k++){
      var tk = toks[k], s = '', ok = true;
      for(var i=0;i<tk.length;i++){
        var ch = tk[i];
        if(/[0-9]/.test(ch)) s += ch;
        else if(DIG[ch]) s += DIG[ch];
        else { ok = false; break; }
      }
      if(ok && s && s.length <= 4) cur += s;
      else { if(cur) runs.push(cur); cur = ''; }
    }
    if(cur) runs.push(cur);
    var best = '';
    for(var j=0;j<runs.length;j++){
      if(runs[j].length >= 8 && runs[j].length <= 11 && !best) best = runs[j];
    }
    if(!best){
      for(var q2=0;q2<runs.length;q2++){ if(runs[q2].length >= 7){ best = runs[q2]; break; } }
    }
    return best ? fmtPhone(best) : '';
  }

  function cleanPlace(raw){
    var t = String(raw).trim().replace(/[.?!,~]/g,'');
    t = t.replace(/^(음+|어+|아+|저기|여기|그|저)\s+/,'');
    t = t.replace(/\s*(이에요|예요|입니다|이요|가요|요)$/,'');
    t = t.replace(/\s*(에서|부터|까지|으로|로|에)$/,'');
    return t.trim();
  }
  function parsePlace(text, which){
    var toks = String(text).replace(/[.?!,]/g,'').split(/\s+/).filter(Boolean);
    var found = '';
    for(var i=0;i<toks.length;i++){
      var tk = toks[i];
      var p = '';
      if(tk === '에서' || tk === '부터'){ p = toks[i-1] || ''; }
      else if(tk === '까지' || tk === '으로' || tk === '로'){ p = toks[i-1] || ''; }
      else if(which === 'from' && /에서$/.test(tk) && tk.length > 2) p = tk.slice(0,-2);
      else if(which === 'from' && /부터$/.test(tk) && tk.length > 2) p = tk.slice(0,-2);
      else if(which === 'to' && /까지$/.test(tk) && tk.length > 2) p = tk.slice(0,-2);
      else if(which === 'to' && /으로$/.test(tk) && tk.length > 2) p = tk.slice(0,-2);
      if(!p) continue;
      if(which === 'to' && /(시|분|시간|요일|아침|오전|오후|저녁|밤|새벽|점심|낮|오늘|내일|모레)/.test(p)) continue;
      if(!/[가-힣A-Za-z]/.test(p)) continue;
      // 앞에 붙은 행정구역 살리기 (예: 경기도 파주시 / 서울 은평구 홍제동)
      var start = i - 1;
      if(tk !== '에서' && tk !== '부터' && tk !== '까지' && tk !== '으로' && tk !== '로') start = i - 1;
      for(var k=0;k<2 && start-1 >= 0;k++){
        var prev = toks[start-1];
        if(/(시|도|군|구|읍|면)$/.test(prev) && /^[가-힣]{2,5}$/.test(prev)){
          p = prev + ' ' + p; start--;
        } else if(/^(서울|부산|대구|인천|광주|대전|울산|세종)$/.test(prev)){
          p = prev + ' ' + p; start--;
        } else break;
      }
      found = p;
      break;
    }
    return found ? cleanPlace(found) : '';
  }

  function parsePay(text){
    var t = String(text);
    if(/카드|체크카드|신용카드/.test(t)) return '카드';
    if(/현장|도착하면|도착해서|다\s*주고|나중에|받고\s*드리|후불|가지고\s*가서/.test(t)) return '현장결제';
    if(/선불|미리|먼저|계좌|이체|입금|송금|앞으로/.test(t)) return '선불';
    return '';
  }

  function extractAll(text){
    var t = String(text);
    return {
      from:    parsePlace(t,'from'),
      to:      parsePlace(t,'to'),
      items:   parseItems(t),
      vehicle: parseVehicle(t),
      time:    parseTime(t),
      pay:     parsePay(t),
      phone:   parsePhone(t)
    };
  }

  /* ── 상태 도우미 ───────────────────────────── */
  // 동·읍·면·로·길·번지가 들어 있으면 상세를 더 묻지 않는다
  function addrEnough(v){
    var t = String(v || '').trim();
    if(!t) return false;
    return /(동|읍|면|리|로|길)\s*\d|\d+(-\d+)?$|시\s|구\s|동$|읍$|면$|로$|길$/.test(t) || t.length >= 9;
  }
  function filled(k){ return !!(state.data[k] && String(state.data[k]).trim()); }
  function allFilled(){ return REQUIRED.every(filled); }

  var FID = {from:'f_from', from_detail:'f_from_detail', to:'f_to', to_detail:'f_to_detail', items:'f_items', vehicle:'f_vehicle', time:'f_time', pay:'f_pay', phone:'f_phone', from_phone:'f_from_phone', to_phone:'f_to_phone'};
  function syncForm(){
    Object.keys(FID).forEach(function(k){
      var el = $(FID[k]);
      if(el && document.activeElement !== el) el.value = state.data[k] || '';
    });
    var vs = $('vehsel');
    if(vs && document.activeElement !== vs) vs.value = state.data.vehicle || '';
    document.querySelectorAll('#payChips .chip').forEach(function(c){
      c.classList.toggle('on', state.data.pay === c.getAttribute('data-pay'));
    });
    $('paynote').hidden = (state.data.pay !== '카드');
    buildMsg();
  }
  function flashField(k){
    var w = $('w_' + k);
    if(!w) return;
    w.classList.remove('flash');
    void w.offsetWidth;
    w.classList.add('flash');
  }
  function scrollToEl(el){
    if(!el) return;
    try{ el.scrollIntoView({behavior:'smooth', block:'start'}); }catch(e){ el.scrollIntoView(); }
  }

  /* ── 화면 그리기 ───────────────────────────── */
  function render(){
    var step = state.step;
    $('prog').hidden = (step !== 'ask');
    if(step === 'start'){
      if(state.greeted){
        $('q').textContent = '출발지 주소를 알려 주세요.';
        $('hint').hidden = false;
        $('hint').textContent = '예) 홍제동에서 일산까지 냉장고 하나, 내일 아침';
      } else {
        $('q').textContent = '안녕하세요, 신화8080입니다';
        $('hint').hidden = false;
        $('hint').textContent = '말로 편하게 주문하실 수 있어요.';
      }
      $('miccap').textContent = '말로 주문하기';
      $('ans').placeholder = '여기에 적어도 됩니다';
      $('ansrow').hidden = false;
      $('row').hidden = true;
      $('row').innerHTML = '';
      $('quick').hidden = true;
      $('quick').innerHTML = '';
      $('mic').hidden = false;
      $('miccap').hidden = false;
    } else if(step === 'ask'){
      var item = Q.filter(function(x){ return x.key === state.field; })[0] || {q:'',hint:''};
      $('q').textContent = state.aiReply || item.q;
      if(state.aiReply){ $('hint').hidden = true; $('hint').textContent = ''; }
      else { $('hint').hidden = false; $('hint').textContent = item.hint; }
      $('miccap').textContent = '말로 답하기';
      $('ans').placeholder = '답을 말하거나 적어 주세요';
      $('ans').value = '';
      $('ansrow').hidden = false;
      if(state.field === 'pay'){
        $('quick').hidden = false;
        $('quick').innerHTML = PAY_CHOICES.map(function(v){
          return '<button class="chip" type="button" data-pay="' + v + '">' + v + '</button>';
        }).join('');
        document.querySelectorAll('#quick .chip').forEach(function(c){
          c.onclick = function(){
            setField('pay', c.getAttribute('data-pay'));
            nextField(false);
          };
        });
      } else {
        $('quick').hidden = true;
        $('quick').innerHTML = '';
      }
      $('row').hidden = false;
      $('row').innerHTML = '<button class="ghost" id="skipBtn" type="button">건너뛰기</button>'
                         + '<button class="ghost" id="endBtn" type="button">그만 하고 접수하기</button>';
      $('skipBtn').onclick = function(){ skipAnswer(); };
      $('endBtn').onclick = function(){ finish('그만 하겠습니다. 접수 내용을 확인해 보세요.'); };
      $('mic').hidden = false;
      $('miccap').hidden = false;
      drawProgress();
    } else {
      $('q').textContent = '접수 내용을 확인해 보세요';
      $('hint').hidden = false;
      $('hint').textContent = '아래 표에서 틀린 곳을 고치신 뒤 접수 보내기를 눌러 주세요.';
      $('ansrow').hidden = true;
      $('row').hidden = false;
      $('row').innerHTML = '<button class="ghost wide" id="againBtn" type="button">처음부터 다시 하기</button>';
      $('againBtn').onclick = function(){
        if(!window.confirm('처음부터 다시 시작할까요?')) return;
        resetAll();
      };
      $('mic').hidden = true;
      $('miccap').hidden = true;
      $('heard').hidden = true;
      $('quick').hidden = true;
      $('quick').innerHTML = '';
    }
    var shop = (state.data.pay === '카드' && state.step === 'ask');
    $('talknote').hidden = !shop;
    $('paynote').hidden = (state.data.pay !== '카드');
    $('thinking').hidden = !state.busy;
    drawSofar();
  }

  /* 지금까지 들은 것 한 줄 */
  function drawSofar(){
    var d = state.data, bits = [];
    var f = d.from ? (d.from + (d.from_detail ? ' ' + d.from_detail : '')) : '';
    var t = d.to ? (d.to + (d.to_detail ? ' ' + d.to_detail : '')) : '';
    if(d.from || d.to) bits.push((f || '?') + ' → ' + (t || '?'));
    if(d.items) bits.push(d.items);
    if(d.time) bits.push(d.time);
    if(d.vehicle) bits.push(d.vehicle);
    if(d.pay) bits.push(d.pay);
    var el = $('sofar');
    if(!bits.length || state.step === 'start'){ el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = '<b>지금까지</b> ' + bits.map(esc).join(' · ');
  }
  function esc(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function drawProgress(){
    var dots = '', i;
    if(state.aiMode){
      var n = 0;
      for(i=0;i<REQUIRED.length;i++){
        var f = REQUIRED[i];
        if(filled(f)) n++;
        dots += '<i class="' + (filled(f) ? 'done' : (f === state.field ? 'now' : '')) + '"></i>';
      }
      $('dots').innerHTML = dots;
      $('progText').textContent = '받은 것 ' + n + ' / ' + REQUIRED.length;
      return;
    }
    for(i=0;i<state.queue.length;i++){
      dots += '<i class="' + (i < state.pos ? 'done' : (i === state.pos ? 'now' : '')) + '"></i>';
    }
    $('dots').innerHTML = dots;
    $('progText').textContent = '질문 ' + Math.min(state.pos + 1, state.queue.length) + ' / ' + state.queue.length;
  }

  function setMic(on){
    var b = $('mic');
    var lit = on || (state.wantMic && !state.aiSpeaking);
    if(lit) b.classList.add('listening'); else b.classList.remove('listening');
    b.classList.toggle('dim', !canVoice);
  }

  /* ── 대화 흐름 ─────────────────────────────── */
  function beginAsk(){
    state.queue = Q.filter(function(x){
      if(filled(x.key)) return false;
      if(allFilled() && x.key !== 'items' && x.key !== 'vehicle') return false;
      if(x.key === 'from_detail') return !addrEnough(state.data.from);
      if(x.key === 'to_detail')   return !addrEnough(state.data.to);
      return true;
    }).map(function(x){ return x.key; });
    state.pos = 0;
    if(!state.queue.length || Q.every(function(x){ return filled(x.key); })){ finish(receiptLine()); return; }
    state.step = 'ask';
    state.field = state.queue[0];
    render();
    askCurrent();
  }
  function askCurrent(){
    var item = Q.filter(function(x){ return x.key === state.field; })[0];
    var said = state.sayFirst ? state.sayFirst + ' ' + item.q : item.q;
    state.sayFirst = '';
    speak(said, function(){ setTimeout(function(){ if(state.step === 'ask') startListen(); }, 400); });
    scrollToEl($('q'));
  }
  function nextField(skipped){
    if(skipped && !filled(state.field) && REQ_NAME[state.field]){
      var must = REQ_NAME[state.field] + '가 꼭 있어야 접수가 됩니다. 다시 한 번 알려 주세요.';
      state.step = 'ask';
      speak(must, function(){ setTimeout(function(){ if(state.step === 'ask') startListen(); }, 400); });
      return;
    }
    state.pos++;
    if(skipped) state.sayFirst = '네, 그건 제가 상담원에게 전해 드릴게요.';
    if(Q.every(function(x){ return filled(x.key); })){ finish(receiptLine()); return; }
    if(state.pos >= state.queue.length){ finish('접수 내용을 확인해 보세요.'); return; }
    state.field = state.queue[state.pos];
    state.step = 'ask';
    render();
    askCurrent();
  }
  function handleConfirmTalk(text){
    var t = String(text).replace(/\s+/g,'');
    if(/^(네|예|응|어|그래|좋아|오케이|ㅇㅋ|접수해|접수해줘|접수해주세요|접수해주십시오|그렇게해|그렇게해줘|그렇게해주세요|맞아|맞아요|맞습니다|다맞|진행해|진행해줘|보내|보내줘|보내주세요|보내주십)/.test(t)){
      speak('네, 접수하겠습니다.', function(){ setTimeout(submitNow, 200); });
      return;
    }
    speak(quietLine(), function(){
      setTimeout(function(){ startRec(''); }, 50);
    });
  }
  /* 접수증 카드 — mode: 'sending' | 'failed' | 접수번호(20261210-0504-001) */
  function receiptLines(){
    var d = state.data, L = [];
    function spot(v, detail){ return (v || '상담원 확인') + (detail ? ' ' + detail : ''); }
    L.push('출발  ' + spot(d.from, d.from_detail));
    L.push('도착  ' + spot(d.to, d.to_detail));
    if(d.from_phone) L.push('출발지 전화  ' + d.from_phone);
    if(d.to_phone)   L.push('도착지 전화  ' + d.to_phone);
    if(d.items)      L.push('짐     ' + d.items);
    if(d.vehicle)    L.push('차량  ' + vehLabel(vehName(d.vehicle)));
    if(d.time)       L.push('시간  ' + d.time);
    if(d.pay)        L.push('결제  ' + d.pay);
    if(d.memo)       L.push('적요  ' + d.memo);
    return L;
  }

  function showReceipt(mode){
    state.wantMic = false; state.listening = false; setMic(false);
    var isNo = (typeof mode === 'string' && /^[0-9]{8}-[0-9]{4}-[0-9]{3}$/.test(mode));
    var L = receiptLines(), lines = L.slice();
    if(isNo){
      state.receiptNo = mode;
      lines.push('');
      lines.push('이 접수는 상담원에게 바로 전달됐습니다. 곧 전화드리겠습니다.');
    } else if(mode === 'failed'){
      state.receiptNo = '';
      lines.push('');
      lines.push('아래 초록 단추를 누르시면 문자로 보내집니다.');
    } else {
      state.receiptNo = '';
      lines.push('');
      lines.push('잠시만 기다려 주세요.');
    }
    try{ $('rc_top').textContent = isNo ? '접수되었습니다' : (mode === 'failed' ? '자동 접수가 안 됐습니다' : '접수 보내는 중입니다'); }catch(e){}
    try{ $('rc_no').textContent = isNo ? ('접수번호 ' + mode) : ''; }catch(e){}
    try{ $('rc_body').textContent = lines.join('\n'); }catch(e){}
    try{
      var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      var body = '[신화8080 접수' + (isNo ? ' ' + mode : '') + ']\n' + L.join('\n') + '\n상담원이 곧 확인합니다.';
      var tel = String(state.data.from_phone || state.data.phone || '').replace(/[^0-9]/g,'');
      var link = $('rcSms');
      if(link){
        link.setAttribute('href', 'sms:' + tel + (isIOS ? '&body=' : '?body=') + encodeURIComponent(body));
        link.hidden = !tel;
        if(!tel) link.textContent = '전화번호를 알려 주시면 문자로도 보내 드립니다';
      }
      try{ localStorage.setItem('shinhwa_last_receipt', JSON.stringify({no:state.receiptNo || '', body:body, lines:lines, at:Date.now()})); }catch(e){}
    }catch(e){}
    $('receipt').hidden = false;
    try{ $('receipt').scrollIntoView({behavior:'smooth', block:'start'}); }catch(e){}
  }

  function loadLastReceipt(){
    try{
      var raw = localStorage.getItem('shinhwa_last_receipt');
      if(!raw) return;
      var o = JSON.parse(raw);
      if(!o || !o.no) return;
      $('rc_top').textContent = '지난 접수 (이 화면은 확인용입니다)';
      $('rc_no').textContent = '접수번호 ' + o.no;
      $('rc_body').textContent = (o.lines || []).join('\n');
      $('receipt').hidden = false;
    }catch(e){}
  }

  function submitNow(){
    state.step = 'done';
    try{ $('send').click(); }catch(e){}          // 확인 패널을 연다
    speak('이 내용으로 접수할까요? 틀린 곳이 있으면 화면에서 고쳐 주세요.', function(){
      setTimeout(function(){ startRec(''); }, 50);
    });
  }

  function finish(line){
    state.step = 'confirm';
    state.field = null;
    render();
    syncForm();
    speak(line || '접수 내용을 확인해 보세요.');
    scrollToEl($('formCard'));
  }
  function resetAll(){
    state.step = 'start'; state.field = null; state.queue = []; state.pos = 0;
    state.msgs = []; state.aiReply = ''; state.skipKey = ''; state.aiOff = false; state.retry = 0;
    state.greeted = false; state.prevAsk = ''; state.repeat = 0;
    Object.keys(state.data).forEach(function(k){ state.data[k] = ''; });
    $('heard').hidden = true;
    $('heardText').textContent = '';
    $('ans').value = '';
    $('warn').hidden = true;
    $('sendpanel').hidden = true;
    $('confirmpanel').hidden = true;
    syncForm();
    render();
    window.scrollTo({top:0, behavior:'smooth'});
    greet();
  }

  /* 첫 인사 → 잠시 뒤 첫 질문 (화면·소리 둘 다) */
  var greetTimer = null, greetGen = 0, greetStarted = false;
  function greet(){
    if(greetTimer){ clearTimeout(greetTimer); greetTimer = null; }
    greetStarted = true;
    greetGen++; var gen = greetGen;
    state.greeted = true;
    if(state.step === 'start') render();
    var intro = '안녕하세요. 신화8080입니다. 말로 편하게 주문하실 수 있어요. 먼저 출발지 주소를 알려 주세요.';
    speak(intro, function(){
      if(gen !== greetGen) return;
      state.greetDone = true;
      setTimeout(function(){
        if(gen !== greetGen) return;
        if(state.busy || state.step === 'confirm' || state.msgs.length) return;
        startListen();
      }, 300);
    });
  }

  function isDoneWord(t){
    return /(다\s*됐|이제\s*됐|그만|끝|끝났|다\s*말했|이만|그게\s*다|더\s*없)/.test(t);
  }
  function isHesitation(t){
    var x = t.replace(/[\s.,?!~]/g,'');
    return x.length <= 6 && /^(음|어|아|그|저기|글쎄|잘|모|에|하)+$/.test(x);
  }
  function isSkipWord(t){
    return /^(몰라|몰라요|모르|모르겠|모름|없어|없어요|없습니다|됐어|됐어요|됐습니다|그냥|패스|skip|안\s*할|생략|다음|넘어)/.test(t.trim());
  }

  function answerFor(key, text){
    var v = '';
    switch(key){
      case 'from':    v = parsePlace(text,'from') || cleanPlace(text); break;
      case 'to':      v = parsePlace(text,'to')   || cleanPlace(text); break;
      case 'items':   v = parseItems(text) || cleanPlace(text); break;
      case 'vehicle': v = parseVehicle(text) || cleanPlace(text); break;
      case 'time':    v = parseTime(text) || cleanPlace(text); break;
      case 'pay':     v = parsePay(text) || cleanPlace(text); break;
      case 'from_detail': v = cleanPlace(text); break;
      case 'from_phone': v = parsePhone(text) || (/같/.test(text) ? '문자 발신번호와 같음' : ''); break;
      case 'phone_which': v = /도착|받는|받으실|수령|도착지/.test(text) ? 'to_phone' : 'from_phone'; break;
      case 'to_detail':   v = cleanPlace(text); break;
      case 'phone':   v = parsePhone(text); break;
    }
    return v || '';
  }
  function setField(k, v){
    state.data[k] = v;
    syncForm();
    flashField(k);
    var c = confirmLine(k, v);
    if(c) state.sayFirst = c;
  }
  // 알아들은 것을 그대로 되읽어 확인한다
  function confirmLine(k, v){
    if(!v) return '';
    if(k === 'from')       return '출발지' + (state.data.from_detail ? '' : '') + ' ' + v + ', 맞으시죠?';
    if(k === 'to')         return '도착지 ' + v + ', 맞으시죠?';
    if(k === 'phone')      return '의뢰자 번호 ' + v + ', 맞으시죠?';
    if(k === 'from_phone') return '출발지 번호 ' + v + ', 맞으시죠?';
    if(k === 'to_phone')   return '도착지 번호 ' + v + ', 맞으시죠?';
    if(k === 'from_detail')return '출발지 ' + (state.data.from||'') + ' ' + v + ', 맞으시죠?';
    if(k === 'to_detail')  return '도착지 ' + (state.data.to||'') + ' ' + v + ', 맞으시죠?';
    if(k === 'items')      return '짐은 ' + v + ', 맞으시죠?';
    if(k === 'vehicle')    return '차량은 ' + v + '으로 하겠습니다.';
    if(k === 'time')       return v + ' 접수로 하겠습니다.';
    return '';
  }
  // 마지막 확인: 이 내용으로 접수해 드릴까요?
  function receiptLine(){
    var d = state.data, a = [];
    if(d.from) a.push('출발지 ' + d.from);
    if(d.to) a.push('도착지 ' + d.to);
    if(d.items) a.push('짐은 ' + d.items);
    if(d.time) a.push(d.time + ' 접수');
    return (a.length ? a.join(', ') + '. ' : '') + '이상으로 접수해 드릴까요? 나머지는 상담원이 확인 후 바로 전화드리겠습니다.';
  }

  /* ── 말 한마디 처리: AI 먼저, 안 되면 규칙 ───────── */
  function setBusy(on){
    state.busy = on;
    $('thinking').hidden = !on;
    $('mic').classList.toggle('dim', !canVoice);
    $('ok').disabled = on;
    // 내가 생각하는 동안에도 마이크는 켜 둔다
    if(on && canVoice && state.wantMic && !state.listening && !state.aiSpeaking){
      recDone = false; recStopping = false;
      setTimeout(function(){ if(state.busy && !state.aiSpeaking && !state.listening) startRec(''); }, 50);
    }
  }

  function missingPrompt(missing){
    if(!missing || !missing.length) return '';
    var hasF = missing.indexOf('from') >= 0;
    var hasT = missing.indexOf('to') >= 0;
    var hasP = missing.indexOf('from_phone') >= 0;
    if(hasF && hasT && hasP) return '출발지 주소, 도착지 주소, 출발지 전화번호를 알려 주세요.';
    if(hasF && hasT) return '출발지 주소와 도착지 주소를 알려 주세요.';
    if(hasF && hasP) return '출발지 주소와 출발지 전화번호를 알려 주세요.';
    if(hasT && hasP) return '도착지 주소와 출발지 전화번호를 알려 주세요.';
    if(hasF) return '출발지 주소를 알려 주세요. 동 이름까지 말씀해 주세요.';
    if(hasT) return '도착지 주소를 알려 주세요. 동 이름까지 말씀해 주세요.';
    return '출발지 전화번호를 알려 주세요.';
  }

  function aiTurn(){
    var body = {
      token: AI_TOKEN,
      ask: state.field || (state.msgs.length <= 1 ? 'from' : ''),
      skip: state.skipKey || '',
      data: state.data,
      messages: state.msgs.slice(-6)
    };
    state.skipKey = '';
    var ctrl = (window.AbortController ? new AbortController() : null);
    var timer = setTimeout(function(){ if(ctrl){ try{ ctrl.abort(); }catch(e){} } }, AI_WAIT);
    var opt = {
      method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify(body),
      redirect:'follow',
      cache:'no-store'
    };
    if(ctrl) opt.signal = ctrl.signal;
    return fetch(AI_URL, opt).then(function(r){
      clearTimeout(timer);
      if(!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function(j){
      if(!j || !j.ok) throw new Error((j && j.error) || 'not_ok');
      return j;
    });
  }

  function applyAi(j){
    var before = {}, k;
    for(k in state.data){ if(state.data.hasOwnProperty(k)) before[k] = state.data[k]; }
    var got = j.data || {};
    for(k in got){
      if(!state.data.hasOwnProperty(k)) continue;
      state.data[k] = String(got[k] || '').replace(/\s+/g,' ').trim();
    }
    syncForm();
    var changedKeys = [];
    for(k in state.data){
      if(state.data.hasOwnProperty(k) && state.data[k] && state.data[k] !== before[k]){
        flashField(k);
        changedKeys.push(k);
      }
    }

    // 주문과 관계있는 값이 뽑혔을 때만 '들은 말'에 그 내용만 적고, 잡담·욕설만 했으면 지운다
    var LABELS = {from:'출발지', from_detail:'출발상세', to:'도착지', to_detail:'도착상세',
                  items:'짐', vehicle:'차량', time:'시간', pay:'결제', phone:'전화', from_phone:'출발전화', to_phone:'도착전화'};
    if(changedKeys.length){
      var picked = changedKeys.map(function(ck){ return (LABELS[ck] || ck) + ': ' + state.data[ck]; }).join(' · ');
      showHeard(picked);
    } else {
      $('heard').hidden = true;
      $('heardText').textContent = '';
      if(state.msgs.length && state.msgs[state.msgs.length - 1].role === 'user') state.msgs.pop();
    }

    // 번호를 하나만 말씀하셨으면 출발지 번호인지 도착지 번호인지 되묻는다
    if(state.data.phone && !state.data.from_phone && !state.data.to_phone){
      state.step = 'ask';
      state.field = 'phone_which';
      state.aiReply = '';
      render();
      var pq = '말씀하신 번호 ' + state.data.phone + ', 출발지 전화번호인가요? 도착지 번호인가요?';
      speak(pq, function(){ setTimeout(function(){ if(state.step === 'ask') startListen(); }, 400); });
      return;
    }

    var reply = String(j.reply || '').replace(/\s+/g,' ').trim();
    var ask = String(j.ask || '');

    // 빨간 필수 칸(출발지, 도착지, 출발지 전화번호) 중 빠진 게 있으면 1개든 2개든 3개든 한꺼번에 유도한다
    var missing = REQUIRED.filter(function(k){ return !filled(k); });
    if(missing.length){
      if(missing.length >= 2 || !changedKeys.length || REQUIRED.indexOf(ask) < 0 || ask === 'done'){
        ask = missing[0];
        reply = missingPrompt(missing);
      }
    }

    if(reply && changedKeys.length) state.msgs.push({role:'model', text:reply});

    if(!missing.length && (ask === 'done' || (!ask && allFilled()))){
      finish(reply || '접수 내용을 확인해 보세요.');
      return;
    }
    if(!ask){
      var nq = Q.filter(function(x){ return !filled(x.key); })[0];
      if(!nq){ finish(receiptLine()); return; }
      ask = nq.key;
    }

    // 같은 칸을 자꾸 되묻으면(알아듣기 어려운 말) 그만 묻고 손님이 한 말을 그대로 적어 둔다
    state.repeat = (ask === state.prevAsk) ? (state.repeat || 0) + 1 : 0;
    state.prevAsk = ask;

    state.step = 'ask';
    state.field = ask;
    state.aiReply = reply;
    render();
    if(reply){
      speak(reply, function(){
        setTimeout(function(){ if(state.step === 'ask') startListen(); }, 400);
      });
    } else {
      setTimeout(function(){ if(state.step === 'ask') startListen(); }, 300);
    }
    scrollToEl($('q'));
  }

  function handleUtterance(raw){
    var text = String(raw || '').trim();
    if(!text) return;
    showHeard(text);

    if(state.step === 'done'){
      return '접수됐습니다. 더 하실 말씀이 있으시면 편하게 말씀해 주세요.';
    }
    if(state.step === 'confirm'){ handleConfirmTalk(text); return; }
    if(state.step === 'done'){
      state.data.memo = ((state.data.memo || '') + ' ' + text).trim();
      try{ syncForm(); }catch(e){}
      speak('네, 상담원에게 함께 전달하겠습니다.', function(){ setTimeout(function(){ startRec(''); }, 50); });
      return;
    }

    if(isDoneWord(text)){
      state.msgs.push({role:'user', text:text});
      finish('그만 하겠습니다. 접수 내용을 확인해 보세요.');
      return;
    }

    state.msgs.push({role:'user', text:text});

    // 출발지·도착지 어느 번호인지 되묻는 중이면 그 답을 그 칸에 넣는다
    if(state.field === 'phone_which'){
      var num = parsePhone(text) || state.data.phone || '';
      var which = answerFor('phone_which', text);
      if(num) state.data[which] = num;
      state.data.phone = '';
      state.field = null;
      syncForm(); flashField(which);
      state.step = 'ask';
      speak((which === 'to_phone' ? '도착지 번호 ' : '출발지 번호 ') + num + '로 넣었습니다.', function(){
        setTimeout(function(){
          if(state.step !== 'ask') return;
          var miss = REQUIRED.filter(function(k){ return !filled(k); });
          if(miss.length){
            state.field = miss[0];
            var mp = missingPrompt(miss);
            state.aiReply = mp;
            render();
            speak(mp, function(){ setTimeout(function(){ if(state.step === 'ask') startListen(); }, 400); });
            return;
          }
          var nq = Q.filter(function(x){ return !filled(x.key); })[0];
          if(!nq){ finish(receiptLine()); return; }
          state.field = nq.key; render(); askCurrent();
        }, 400);
      });
      return;
    }

    if(state.aiOff || !window.fetch){ handleLocal(text); return; }

    // 같은 칸을 세 번 넘게 되물어도 잡담은 칸에 억지로 넣지 않는다 (전화번호는 숫자만 허용)
    if(state.field && (state.repeat || 0) >= 2 && !filled(state.field)){
      var forced = answerFor(state.field, text);
      if(state.field === 'from_phone' || state.field === 'to_phone' || state.field === 'phone') forced = parsePhone(text);
      if(forced && forced.length <= 40){ state.data[state.field] = forced; syncForm(); flashField(state.field); }
      state.repeat = 0;
    }

    askAiOnce(text, false, new Date().getTime());
  }

  function askAiOnce(text, retried, startedAt){
    setBusy(true);
    aiTurn().then(function(j){
      setBusy(false);
      applyAi(j);
    }, function(e){
      setBusy(false);
      try{ console.log('AI fallback:', (e && e.message) || e); }catch(x){}
      var quick = (new Date().getTime() - startedAt) < 4000;
      if(!retried && quick){
        // 금방 실패했으면(중계소가 잠에서 깨는 중 등) 짧게 쉬고 한 번 더
        setTimeout(function(){ askAiOnce(text, true, new Date().getTime()); }, 600);
        return;
      }
      state.aiOff = true;
      state.aiMode = false;
      handleLocal(text);
    });
  }

  function skipAnswer(){
    if(state.aiOff || !window.fetch || !state.field){ nextField(true); return; }
    state.msgs.push({role:'user', text:'(이건 건너뛰고 다음으로 넘어가 주세요)'});
    state.skipKey = state.field;
    state.aiReply = '';
    setBusy(true);
    aiTurn().then(function(j){
      setBusy(false);
      applyAi(j);
    }, function(e){
      setBusy(false);
      try{ console.log('AI fallback(skip):', (e && e.message) || e); }catch(x){}
      state.aiOff = true;
      state.aiMode = false;
      nextField(true);
    });
  }

  /* ── 예전 흐름(규칙): AI가 안 될 때 그대로 쓴다 ── */
  function handleLocal(raw){
    var text = String(raw || '').trim();
    if(!text) return;
    showHeard(text);

    if(state.step === 'start'){
      var got = extractAll(text);
      Object.keys(got).forEach(function(k){ if(got[k]) state.data[k] = got[k]; });
      syncForm();
      var newly = Object.keys(got).filter(function(k){ return got[k]; });
      newly.forEach(flashField);
      if(allFilled()){ finish('잘 들었습니다. 접수 내용을 확인해 보세요.'); return; }
      beginAsk();
      return;
    }

    if(state.step === 'ask'){
      if(isDoneWord(text)){ finish('그만 하겠습니다. 접수 내용을 확인해 보세요.'); return; }
      if(isSkipWord(text)){ nextField(true); return; }
      // 한 번에 여러 가지를 말해도 다 뽑아서 채운다 (끊지 않고 다 듣는다)
      var got = extractAll(text), added = false;
      Object.keys(got).forEach(function(k){
        if(got[k] && !filled(k)){ state.data[k] = got[k]; flashField(k); added = true;
          var c = confirmLine(k, got[k]); if(c) state.sayFirst = c; }
      });
      if(added) syncForm();
      if(filled(state.field)){ state.retry = 0; nextField(false); return; }
      // 필수는 다 받았는데 더 안 말하면 길게 끌지 않고 접수로 넘긴다
      if(allFilled() || isSkipWord(text) || isHesitation(text)){ finish(receiptLine()); return; }
      var v = answerFor(state.field, text);
      if(v){ setField(state.field, v); state.retry = 0; nextField(false); return; }
      // 알아듣지 못했으면 넘어가지 않고 한 번 더 묻는다
      state.retry = (state.retry || 0) + 1;
      if(state.retry >= 2){ state.retry = 0; nextField(true); return; }
      var it = Q.filter(function(x){ return x.key === state.field; })[0];
      state.aiReply = '';
      render();
      speak('죄송합니다, 잘 못 알아들었습니다. 한 번만 더 말씀해 주실래요? ' + (it ? it.q : ''), function(){
        setTimeout(function(){ if(state.step === 'ask') startListen(); }, 400);
      });
      return;
    }
  }

  function showHeard(text){
    $('heard').hidden = false;
    $('heardText').textContent = text;
  }

  /* ── 음성인식 ────────────────────────────────
     말이 끊겨도 4.5초는 기다린다. 휴대폰이 스스로 인식을 끊으면 이어서 다시 듣는다.
     다 말씀하셨으면 마이크를 한 번 더 누르면 바로 끝난다. */
  var rec = null;
  var recFinal = '', recInterim = '', recTimer = null, recDone = false;
  var recStopping = false, recRestart = 0, silentRestart = 0;
  var SILENCE_MS = 4500;

  function clearRecTimer(){
    if(recTimer){ clearTimeout(recTimer); recTimer = null; }
  }
  function armRecTimer(ms){
    clearRecTimer();
    recTimer = setTimeout(function(){
      recStopping = true;
      try{ if(rec) rec.stop(); }catch(e){}
    }, ms || SILENCE_MS);
  }

  function recOnStart(){
    state.listening = true; setMic(true);
    $('miccap').textContent = '듣고 있어요… 말씀 끝나시면 마이크를 누르세요';
  }
  function recOnResult(ev){
    var interim = '', fin = '';
    for(var i=ev.resultIndex;i<ev.results.length;i++){
      var r = ev.results[i];
      if(r.isFinal) fin += r[0].transcript;
      else interim += r[0].transcript;
    }
    if(fin) recFinal += fin;
    recInterim = interim;
    var shown = (recFinal + ' ' + interim).replace(/\s+/g,' ').trim();
    if(shown) showHeard(shown);
    if(fin) { recRestart = 0; silentRestart = 0; }   // 말이 들어올 때마다 다시 셈
    armRecTimer();
  }
  function recOnError(ev){
    clearRecTimer();
    state.listening = false; setMic(false);
    if(ev.error === 'not-allowed' || ev.error === 'service-not-allowed'){
      recStopping = true;
      $('hint').hidden = false;
      $('hint').textContent = '마이크 사용이 막혀 있습니다. 주소창 옆 자물쇠에서 마이크를 허용하시거나, 아래 칸에 적어 주세요.';
      return;
    }
    // 'aborted'·'network'는 휴대폰이 잠깐 인식을 접은 것뿐 — 끝난 것으로 치지 않는다
    if((ev.error === 'aborted' || ev.error === 'network' || ev.error === 'audio-capture') && !recStopping){
      return;
    }
    if(ev.error === 'no-speech' && !recStopping){
      // 아직 말이 없었을 뿐이니 조용히 다시 듣는다
      silentRestart++;
      setTimeout(function(){ startRec(recFinal); }, 50);
      return;
    }
    recStopping = true;
    if(ev.error === 'no-speech'){
      $('hint').hidden = false;
      $('hint').textContent = '듣고 있습니다. 편하게 말씀하세요.';
    }
  }
  function recOnEnd(){
    clearRecTimer();
    if(!state.wantMic){ state.listening = false; setMic(false); return; }
    var text = (recFinal + ' ' + recInterim).replace(/\s+/g,' ').trim();
    // 휴대폰이 스스로 끊은 경우 → 말이 남아 있으면 이어서 다시 듣는다
    if(!recStopping && text){
      recRestart++;
      setTimeout(function(){ startRec(text); }, 50);
      return;
    }
    // 아직 아무 말도 없었으면 계속 듣는다. 오래 조용하면 내가 먼저 말을 건다.
    if(!recStopping && !text){
      silentRestart++;
      // 조용해지면 바로 내가 먼저 말을 건다
      speak(quietLine(), function(){
        setTimeout(function(){ startRec(''); }, 50);
      });
      return;
    }
    state.listening = false; setMic(false);
    if(text && !recDone){ recDone = true; handleUtterance(text); return; }
    if(!text && !recDone && state.step !== 'confirm'){
      $('hint').hidden = false;
      $('hint').textContent = '듣고 있습니다. 편하게 말씀하세요.';
    }
  }
  // 지금까지 알아들은 것을 짧게 되읽는다
  function understoodLine(){
    var d = state.data, a = [];
    if(d.from) a.push('출발지 ' + d.from);
    if(d.to) a.push('도착지 ' + d.to);
    if(d.items) a.push('짐은 ' + d.items);
    if(!a.length) return '말씀하셔도 됩니다. 제가 다 받아 적습니다.';
    return '제가 ' + a.join(', ') + ' 이렇게 알아들었습니다. 맞으시죠?';
  }
  // 조용할 때 내가 먼저 건네는 말
  function quietLine(){
    if(state.step === 'done'){
      return '접수됐습니다. 더 하실 말씀이 있으시면 편하게 말씀해 주세요.';
    }
    if(state.step === 'confirm'){
      return silentRestart % 2 === 0
        ? '이상으로 접수해 드릴까요? 나머지는 상담원이 확인 후 바로 전화드리겠습니다.'
        : '접수하시려면 접수해 주세요라고 말씀하시거나, 화면의 접수 버튼을 눌러 주세요.';
    }
    var it = Q.filter(function(x){ return x.key === state.field; })[0];
    var lines = [
      understoodLine(),
      '듣고 있습니다. 편하게 말씀하세요.',
      it ? it.q : '필요한 것만 말씀해 주세요.'
    ];
    return lines[silentRestart % lines.length];
  }
  function startRec(prefix){
    try{ rec = new SR(); }catch(e){ return; }
    rec.lang = 'ko-KR';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;
    recFinal = prefix || ''; recInterim = '';
    rec.onstart = recOnStart;
    rec.onresult = recOnResult;
    rec.onerror = recOnError;
    rec.onend = recOnEnd;
    var tries = 0;
    (function go(){
      try{
        rec.start();
        armRecTimer(prefix ? SILENCE_MS : 9000);
      }catch(e){
        tries++;
        if(tries <= 3){
          setTimeout(go, 250);            // 아직 앞 인식이 살아 있으면 조금 뒤 다시
          return;
        }
        state.listening = false; setMic(false);
        var t = (recFinal || '').trim();
        if(t && !recDone){ recDone = true; handleUtterance(t); }
      }
    })();
  }

  function startListen(){
    if(state.busy){ return; }
    if(!canVoice){
      $('q').textContent = '이 휴대폰에서는 말로 하기가 안 됩니다';
      $('hint').hidden = false;
      $('hint').textContent = '아래 칸에 직접 적어 주세요. 똑같이 정리해 드립니다.';
      try{ $('ans').focus(); }catch(e){}
      return;
    }
    if(state.listening){
      // 손님이 일부러 끄면 꺼진다 — 다시 누를 때까지 듣지 않는다
      state.wantMic = false;
      clearRecTimer();
      recStopping = true;
      try{ rec.stop(); }catch(e){}
      state.listening = false;
      setMic(false);
      $('hint').hidden = false;
      $('hint').textContent = '잠시 멈췄습니다. 마이크를 다시 누르시면 이어서 듣습니다.';
      return;
    }
    recDone = false; recStopping = false; recRestart = 0; silentRestart = 0;
    state.wantMic = true;
    startRec('');
  }

  /* ── 접수 내용 보내기 ──────────────────────── */
  function buildMsg(){
    var d = state.data, L = ['[신화8080 접수]'];
    function spot(v, detail){
      var s = v || '미정';
      if(detail) s += ' (' + detail + ')';
      return s;
    }
    var CHK = '상담원 확인';
    L.push('출발: ' + spot(d.from, d.from_detail) + (d.from_phone ? '' : ' / 전화 ' + CHK));
    L.push('도착: ' + spot(d.to, d.to_detail) + (d.to_phone ? '' : ' / 전화 ' + CHK));
    if(d.from_phone) L.push('출발지 전화: ' + d.from_phone);
    if(d.to_phone)   L.push('도착지 전화: ' + d.to_phone);
    L.push('의뢰자 전화: 문자 발신번호');
    L.push('짐: ' + (d.items || CHK));
    L.push('차량: ' + (d.vehicle || CHK));
    L.push('접수시간: ' + (d.time || '바로 접수'));
    if(d.pay)  L.push('결제: ' + d.pay);
    if(d.memo) L.push('적요: ' + d.memo);
    L.push('');
    L.push('나머지는 상담원이 확인 후 바로 전화드리겠습니다.');
    var msg = L.join('\n');
    $('msg').textContent = msg;
    var href = 'sms:' + OFFICE + (isIOS ? '&body=' : '?body=') + encodeURIComponent(msg);
    $('sms').setAttribute('href', href);
    return msg;
  }

  function sendPanel(){
    var missing = REQUIRED.filter(function(k){ return !filled(k); });
    if(!filled('from') || !filled('to')){
      $('warn').hidden = false;
      $('warn').textContent = '출발지와 도착지는 꼭 적어 주세요.';
      var f = !filled('from') ? $('f_from') : $('f_to');
      try{ f.focus(); }catch(e){}
      return;
    }
    $('warn').hidden = missing.length === 0;
    if(missing.length){
      $('warn').textContent = '비어 있는 칸이 있습니다(' + missing.map(function(k){
        return ({from:'출발지',to:'도착지',items:'짐',time:'접수시간',pay:'결제',phone:'의뢰자 전화',from_phone:'출발지 전화',to_phone:'도착지 전화'})[k];
      }).join(', ') + '). 그대로 보내셔도 됩니다.';
    }
    buildMsg();
    $('sendpanel').hidden = false;
    scrollToEl($('sendpanel'));
    // 문자 앱을 거치지 않고 우리 쪽(중계소)으로 바로 보낸다. 문자 링크는 그대로 둔다.
    submitOrder();
  }

  /* ── 접수 바로 보내기 (문자 없이) ─────────────
     중계소가 시트에 한 줄 쌓고 대표님 메일을 보낸 뒤 접수번호를 돌려준다. */
  var orderState = {sending:false, uid:''};

  function newUid(){
    return 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function postOrder(){
    if(orderState.sending) return Promise.resolve(null);
    var d = state.data;
    var body = {
      token: AI_TOKEN,
      action: 'order',
      page: 'voice',
      uid: orderState.uid || (orderState.uid = newUid()),
      client_at: new Date().toISOString(),
      data: {
        from: d.from, from_detail: d.from_detail, to: d.to, to_detail: d.to_detail,
        from_phone: d.from_phone, to_phone: d.to_phone, items: d.items,
        vehicle: vehName(d.vehicle), time: d.time, pay: d.pay, memo: d.memo
      }
    };
    orderState.sending = true;
    var ctrl = (window.AbortController ? new AbortController() : null);
    var timer = setTimeout(function(){ if(ctrl){ try{ ctrl.abort(); }catch(e){} } }, 15000);
    var opt = {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow',
      cache: 'no-store'
    };
    if(ctrl) opt.signal = ctrl.signal;
    function done(){ try{ clearTimeout(timer); }catch(e){} orderState.sending = false; }
    return fetch(AI_URL, opt).then(function(r){
      done();
      if(!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function(j){
      if(!j || !j.ok) throw new Error((j && j.error) || 'not_ok');
      return j;                        // 성공: uid를 그대로 둔다(다시 눌러도 두 번 저장되지 않게)
    }, function(err){
      done();
      if(window.console) console.log('order failed', err && err.message);
      return null;
    });
  }

  function submitOrder(){
    try{ showReceipt('sending'); }catch(e){}
    speak('접수 보내는 중입니다. 잠시만 기다려 주세요.');
    postOrder().then(function(j){
      if(j && j.no){
        try{ showReceipt(String(j.no)); }catch(e){}
        try{
          var note = $('sendpanel') && $('sendpanel').querySelector('.note');
          if(note) note.innerHTML = '접수는 이미 끝났습니다. 문자로도 받으시려면 위 초록 단추를 누르세요.';
          var smsBtn = $('sms');
          if(smsBtn) smsBtn.textContent = '문자로도 받기';
        }catch(e){}
        speak('접수됐습니다. 접수번호 뒤 네 자리는 ' + String(j.no).slice(-4) + '입니다. 상담원이 확인하고 곧 전화드리겠습니다.', function(){
          setTimeout(function(){ startRec(''); }, 50);
        });
      } else {
        try{ showReceipt('failed'); }catch(e){}
        try{
          var a2 = $('sms');
          if(a2){ a2.hidden = false; a2.style.background = '#0a7d3f'; a2.textContent = '문자로 보내기'; }
        }catch(e){}
        speak('자동 접수가 안 됐습니다. 화면의 초록 단추를 눌러 문자로 보내 주세요. 불편을 드려 죄송합니다.', function(){
          setTimeout(function(){ startRec(''); }, 50);
        });
      }
    });
  }

  /* ── 보내기 전 마지막 확인 (여기서도 고칠 수 있다) ── */
  var CID = {from:'cf_from', from_detail:'cf_from_detail', to:'cf_to', to_detail:'cf_to_detail', items:'cf_items', vehicle:'cf_vehicle', time:'cf_time', pay:'cf_pay'};

  function openConfirm(){
    var miss = REQUIRED.filter(function(k){ return !filled(k); });
    if(miss.length){
      var line = '죄송합니다. ' + miss.map(function(k){ return REQ_NAME[k]; }).join(', ') + '가 없으면 접수가 안 됩니다.';
      $('warn').hidden = false;
      $('warn').textContent = line;
      var f = $(FID[miss[0]]);
      try{ if(f) f.focus(); }catch(e){}
      scrollToEl($('formCard'));
      speak(line + ' 말씀해 주세요.', function(){ state.step = 'ask'; });
      return;
    }
    Object.keys(CID).forEach(function(k){
      var el = $(CID[k]);
      if(el) el.value = state.data[k] || '';
    });
    $('warn').hidden = true;
    $('sendpanel').hidden = true;
    $('confirmpanel').hidden = false;
    buildMsg();
    scrollToEl($('confirmpanel'));
    speak('이 내용으로 보낼까요? 넘긴 뒤에는 고칠 수 없습니다.');
  }

  function closeConfirm(){
    $('confirmpanel').hidden = true;
    scrollToEl($('formCard'));
  }

  /* ── 이벤트 연결 ───────────────────────────── */
  $('mic').onclick = function(){
    // 손님이 마이크를 처음 누르면 그때 안내가 나가고, 이어서 마이크를 묻는다
    if(!soundOpened) openSound();
    if(!spokeOnce && !greetStarted && !state.msgs.length && state.step === 'start'){ greet(); return; }
    startListen();
  };

  $('ok').onclick = function(){
    var v = $('ans').value.trim();
    if(!v){
      if(canVoice){ startListen(); }
      return;
    }
    $('ans').value = '';
    handleUtterance(v);
  };
  $('ans').addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); $('ok').click(); }
  });

  Object.keys(FID).forEach(function(k){
    var el = $(FID[k]);
    el.addEventListener('input', function(){
      state.data[k] = el.value.trim();
      document.querySelectorAll('#chips .chip').forEach(function(c){
        c.classList.toggle('on', state.data.vehicle === c.getAttribute('data-v'));
      });
      buildMsg();
      $('warn').hidden = true;
    });
  });

  buildVehicleChips();

  document.querySelectorAll('#chips .chip').forEach(function(c){
    c.onclick = function(){
      var v = c.getAttribute('data-v');
      state.data.vehicle = (state.data.vehicle === v) ? '' : v;
      syncForm();
      flashField('vehicle');
    };
  });

  $('send').onclick = openConfirm;

  document.querySelectorAll('.cfrow input').forEach(function(el){
    el.addEventListener('input', function(){
      var k = null;
      for(var kk in CID){ if(CID[kk] === el.id) k = kk; }
      if(!k) return;
      state.data[k] = el.value.trim();
      syncForm();
      buildMsg();
      $('warn').hidden = true;
    });
  });

  $('cf_back').onclick = closeConfirm;
  $('cf_go').onclick = function(){
    var miss = REQUIRED.filter(function(k){ return !filled(k); });
    if(miss.length){
      $('confirmpanel').hidden = true;
      var line = '죄송합니다. ' + miss.map(function(k){ return REQ_NAME[k]; }).join(', ') + '가 없으면 접수가 안 됩니다.';
      $('warn').hidden = false;
      $('warn').textContent = line;
      var f = $(FID[miss[0]]);
      try{ if(f) f.focus(); }catch(e){}
      scrollToEl($('formCard'));
      speak(line + ' 말씀해 주세요.');
      return;
    }
    $('confirmpanel').hidden = true;
    sendPanel();
  };

  $('copy').onclick = function(){
    var t = buildMsg(), btn = $('copy');
    function done(ok){
      btn.textContent = ok ? '복사했어요 ✓' : '복사가 안 됐어요. 길게 눌러 복사해 주세요.';
      setTimeout(function(){ btn.textContent = '내용 복사하기'; }, 2200);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(t).then(function(){ done(true); }, function(){ fallback(); });
    } else { fallback(); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.top = '-1000px';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try{ ok = document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta);
      done(ok);
    }
  };

  var soundBtn = $('soundBtn');  function drawSound(){
    soundBtn.textContent = state.sound ? '🔊 소리 안내' : '🔇 소리 꺼짐';
  }
  try{ state.sound = true; }catch(e){}
  $('restartBtn').onclick = function(){
    try{ clearRecTimer(); if(rec) rec.stop(); }catch(e){}
    try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
    location.href = location.pathname + '?v=' + Date.now();
  };
  $('hearBtn').onclick = function(){
    var q = $('q').textContent || '';
    var h = ($('hint').hidden ? '' : ($('hint').textContent || ''));
    if(!state.sound){ state.sound = true; try{ localStorage.setItem('sv_sound','on'); }catch(e){} drawSound(); }
    speak((q + ' ' + h).trim());
  };

  drawSound();
  soundBtn.onclick = function(){
    // 이 단추는 소리를 켜고 지금 안내를 다시 들려주기만 한다 — 잘못 누르면 소리가 꺼지는 일이 없게
    openSound();
    if(!spokeOnce && !greetStarted && !state.msgs.length && state.step === 'start'){ greet(); return; }
    var q = $('q').textContent || '';
    var h = ($('hint').hidden ? '' : ($('hint').textContent || ''));
    speak((q + ' ' + h).trim());
  };

  /* 필수 표시 모양 미리보기 (?r=1~4) */
  (function(){
    var m = (location.search.match(/[?&]r=(\d)/) || [])[1];
    if(!m) return;
    var mkV = {'1':'*','2':'✱','3':'★','4':'✷'}[m] || '*';
    var els = document.querySelectorAll('.field label .req');
    for(var i=0;i<els.length;i++) els[i].textContent = mkV;
    if(m === '3' || m === '4'){ for(var j=0;j<els.length;j++) els[j].style.fontSize = '13px'; }
  })();

  /* 시작 */
  syncForm();
  render();
  setMic(false);

  // 휴대폰 브라우저는 손가락으로 한 번 누르기 전에는 소리를 내주지 않는다.
  // 화면을 가로막지 않고, 그냥 인사를 먼저 들려 주고 안 되면 작은 단추 하나만 띄운다.
  var soundOpened = false, spokeOnce = false, unlockTip = null;
  function openSound(){
    try{ state.sound = true; try{ localStorage.setItem('sv_sound','on'); }catch(e){} }catch(e){}
    drawSound();
    soundOpened = true;
  }
  // 소리가 안 나가도 화면을 가로막지 않고, 마이크 아래에 한 줄만 알려 준다
  function hintNoSound(){
    var h = document.getElementById('hint');
    if(!h) return;
    h.hidden = false;
    h.textContent = '마이크를 누르시면 안내가 시작됩니다.';
  }
  // 첫 클릭에서 소리를 열고 인사를 시작한다 (touchstart는 모바일 오디오 잠금 해제가 안 되고 click과 이중 호출돼 제외)
  function firstTouch(e){
    if(!soundOpened) openSound();
    var t = e && e.target;
    if(t && t.closest && t.closest('#mic, #soundBtn, #hearBtn, #restartBtn')) return;
    if(!spokeOnce && !greetStarted && state.step === 'start' && !state.msgs.length){ greet(); }
  }
  document.addEventListener('click', firstTouch, {once:true, capture:true});
  // 페이지를 열 때는 소리를 내지 않는다 — 손가락으로 처음 누른 순간에만 인사를 시작한다
  setTimeout(function(){ if(!spokeOnce && !greetStarted && !state.msgs.length) hintNoSound(); }, 2000);

  // 마이크는 인사가 실제로 나간 뒤에만 묻는다. 화면을 처음 눌렀다고 마이크 허용창을 띄우지 않는다.

  // 중계소를 미리 깨워 둔다 (첫 통화가 느려지지 않게). 실패해도 그냥 넘어간다.
  if(window.fetch){
    try{ fetch(AI_URL, {method:'GET', cache:'no-store'}).catch(function(){}); }catch(e){}
  }
})();
