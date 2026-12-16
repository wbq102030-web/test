/* 流程状态机：封面（卡密）→ 答题 → 分析中 → 结果。
   只做 DOM 和状态，计分在 src/score.js，海报在 src/share-card.js。
*/
(function () {
  'use strict';

  /* 构建版本：页面底部会显示，用来确认线上跑的是哪一版、卡密表加载了几个 */
  var BUILD = 'v1.2';

  var QUESTIONS = window.QUESTIONS || [];
  var Score = window.Score;
  var Access = window.Access;
  var ShareCard = window.ShareCard;

  var $ = function (id) { return document.getElementById(id); };

  /* 手机上没法看控制台，所以把脚本错误直接显示在页面底部 */
  function showFatal(msg) {
    try {
      var d = document.createElement('div');
      d.className = 'fatal';
      d.textContent = '页面出错：' + msg;
      document.body.appendChild(d);
    } catch (e) { /* 显示失败就算了，不要再抛错 */ }
  }

  window.addEventListener('error', function (e) {
    showFatal((e && e.message) || '未知错误');
  });

  var state = {
    index: 0,
    answers: [],
    result: null,
    busy: false
  };

  /* ---------------- 屏幕切换 ---------------- */
  function showScreen(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.remove('is-active');
    }
    var target = $(id);
    if (target) target.classList.add('is-active');
    window.scrollTo(0, 0);
  }

  /* ---------------- 卡密闸门 ---------------- */
  function gateOpen() {
    /* 没配置任何卡密时放开闸门，方便本地预览；配置了卡密就必须解锁 */
    return Access.count() === 0 || Access.isUnlocked();
  }

  /* 从专属链接里取卡密：?c=XHS-XXXX-XXXX 或 #XHS-XXXX-XXXX
     推荐给买家发"专属链接"而不是让他手打码——手机中文输入法很容易把字母变成别的东西。 */
  function codeFromUrl() {
    try {
      var loc = window.location || {};
      var search = loc.search || '';
      var hash = loc.hash || '';
      var m = /[?&]c=([^&#]+)/.exec(search);
      var raw = m ? m[1] : hash.replace(/^#/, '');
      if (!raw) return '';
      return decodeURIComponent(raw);
    } catch (e) {
      return '';
    }
  }

  function tryUrlUnlock() {
    var raw = codeFromUrl();
    if (!raw) return false;
    var code = Access.normalize(raw);
    if (!code) return false;
    if (Access.isLegacyDemo && Access.isLegacyDemo(code)) return false;
    if (!Access.check(code)) return false;
    Access.unlock(code);
    return true;
  }

  function refreshGate() {
    var open = gateOpen();
    $('lock').style.display = open ? 'none' : 'block';
    $('btn-start').disabled = !open;
    $('btn-start').textContent = open ? '开始测试' : '输入激活码后开始';
  }

  function say(text, cls) {
    var msg = $('lock-msg');
    msg.className = 'lock-msg' + (cls ? ' ' + cls : '');
    msg.textContent = text;
  }

  function tryUnlock() {
    var input = $('code-input');
    var code = Access.normalize(input.value);

    if (!code) {
      say('请先输入激活码');
      return;
    }
    if (code.length < 10) {
      say('只识别到 ' + code.length + ' 位，请检查有没有打错或混入全角字符');
      return;
    }
    if (Access.isLegacyDemo && Access.isLegacyDemo(code)) {
      say('这是旧版演示码，已停用；请用店铺下单后收到的码');
      return;
    }
    if (Access.unlock(code)) {
      say('解锁成功，可以开始了', 'is-ok');
      input.value = '';
      refreshGate();
      $('btn-start').focus();
    } else {
      say('激活码不正确（已识别 ' + code.length + ' 位：' + code + '），请核对下单时收到的码');
    }
  }

  /* 边输边显示识别结果，方便自己看出是"没输进去"还是"码打错了" */
  function onCodeInput() {
    var code = Access.normalize($('code-input').value);
    if (!code) {
      say('');
      return;
    }
    say('已识别 ' + code.length + ' 位', 'is-hint');
  }

  /* 所见即所得：输入框里只允许留下大写字母和数字，
     全角字母、中文、空格、看不见的字符当场清掉，避免"看到的"和"实际校验的"不一致。 */
  var composing = false;

  function normalizeField() {
    var input = $('code-input');
    var raw = input.value;
    var code = Access.normalize(raw);
    if (code === raw) return false;
    input.value = code;
    return raw.replace(/[A-Za-z0-9]/g, '').length > 0;
  }

  /* ---------------- 答题 ---------------- */
  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function renderQuestion() {
    var total = QUESTIONS.length;
    var q = QUESTIONS[state.index];
    if (!q) return;

    $('q-counter').textContent = '第 ' + (state.index + 1) + ' / ' + total + ' 题';
    $('q-left').textContent = state.index + 1 >= total
      ? '最后一题'
      : '还剩 ' + (total - state.index - 1) + ' 题';
    $('q-progress').style.width = ((state.index + 1) / total) * 100 + '%';
    $('q-index').textContent = 'QUESTION ' + pad2(state.index + 1);
    $('q-title').textContent = q.title;

    var box = $('q-options');
    box.innerHTML = '';
    q.options.forEach(function (opt, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = opt.text;
      if (state.answers[state.index] === i) btn.classList.add('is-picked');
      btn.addEventListener('click', function () { pick(i); });
      box.appendChild(btn);
    });

    $('btn-back').disabled = state.index === 0;
  }

  function lockOptions() {
    var btns = $('q-options').querySelectorAll('.option');
    for (var i = 0; i < btns.length; i++) btns[i].disabled = true;
  }

  function pick(optionIndex) {
    if (state.busy) return;
    state.busy = true;
    state.answers[state.index] = optionIndex;

    var btns = $('q-options').querySelectorAll('.option');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-picked', i === optionIndex);
    }
    lockOptions();

    setTimeout(function () {
      state.busy = false;
      state.index++;
      if (state.index >= QUESTIONS.length) {
        startAnalyzing();
      } else {
        renderQuestion();
      }
    }, 170);
  }

  function goBack() {
    if (state.index === 0 || state.busy) return;
    state.index--;
    renderQuestion();
  }

  /* ---------------- 分析中 ---------------- */
  function startAnalyzing() {
    $('q-progress').style.width = '100%';
    showScreen('screen-loading');
    setTimeout(function () {
      state.result = Score.compute(state.answers, QUESTIONS);
      renderResult(state.result);
      showScreen('screen-result');
    }, 1200);
  }

  /* ---------------- 结果 ---------------- */
  function renderResult(result) {
    var card = Score.card(result.primary);
    var sec = result.secondary ? Score.card(result.secondary) : null;

    $('r-emoji').textContent = card.emoji;
    $('r-name').textContent = card.name;
    $('r-fit').textContent = '匹配度 ' + result.fit + '%';
    $('r-headline').textContent = card.headline;
    $('r-sub').textContent = sec
      ? '你是「' + card.name + '」，也带一点「' + sec.name + '」'
      : '';

    var ul = $('r-traits');
    ul.innerHTML = '';
    card.traits.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });

    var best = Score.card(card.best);
    var worst = Score.card(card.worst);
    $('r-best').textContent = best ? best.emoji + ' ' + best.name : '—';
    $('r-worst').textContent = worst ? worst.emoji + ' ' + worst.name : '—';
  }

  /* ---------------- 结果图 ---------------- */
  function shareData() {
    var card = Score.card(state.result.primary);
    var sec = state.result.secondary ? Score.card(state.result.secondary) : null;
    return { card: card, fit: state.result.fit, secondary: sec };
  }

  function isWeChat() {
    return /MicroMessenger/i.test(navigator.userAgent);
  }

  function isIOS() {
    var ua = navigator.userAgent;
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function openShareModal() {
    var url = ShareCard.toDataURL(shareData());
    $('share-img').src = url;
    $('share-hint').textContent = isWeChat()
      ? '长按图片保存到相册'
      : '长按图片保存到相册（或截图）';
    $('share-modal').classList.add('is-open');
  }

  function onShare() {
    if (!state.result) return;
    /* iOS / 微信内置浏览器不支持 a[download]，改用长按保存 */
    if (isIOS() || isWeChat()) {
      openShareModal();
      return;
    }
    if (!ShareCard.download(shareData())) {
      openShareModal();
    }
  }

  /* ---------------- 重测 ---------------- */
  function restart() {
    state.index = 0;
    state.answers = [];
    state.result = null;
    state.busy = false;
    renderQuestion();
    showScreen('screen-quiz');
  }

  /* ---------------- 启动 ---------------- */
  function startQuiz() {
    if (!gateOpen()) return;
    state.index = 0;
    state.answers = [];
    state.result = null;
    state.busy = false;
    renderQuestion();
    showScreen('screen-quiz');
  }

  function init() {
    if (!QUESTIONS.length || !Score || !Access) {
      document.body.innerHTML =
        '<p style="padding:40px;font:16px/1.7 sans-serif">页面数据没有加载成功，' +
        '请确认 data/ 与 src/ 目录完整，并且是双击 index.html 打开（不是单独打开某个 js）。</p>';
      return;
    }

    if (Access.count() === 0) {
      console.warn('[卡密闸门已关闭] data/access.js 里还没有任何卡密，任何人都能直接开始测试。上线售卖前请用 node scripts/gen-codes.js 生成卡密。');
    }

    refreshGate();

    var fromUrl = tryUrlUnlock();
    if (fromUrl) {
      refreshGate();
      say('已通过专属链接解锁，开始测试吧', 'is-ok');
    }

    var info = $('build-info');
    if (info) {
      info.textContent = '构建 ' + BUILD + ' · 卡密 ' + Access.count() + ' 个 · 脚本已加载';
    }

    $('btn-unlock').addEventListener('click', tryUnlock);
    $('code-input').addEventListener('input', function () {
      if (composing) return;
      normalizeField();
      onCodeInput();
    });
    $('code-input').addEventListener('compositionstart', function () {
      composing = true;
    });
    $('code-input').addEventListener('compositionend', function () {
      composing = false;
      var junk = normalizeField();
      if (junk) {
        say('检测到中文或全角字符，已自动清理，请把输入法切到英文再输', 'is-hint');
      } else {
        onCodeInput();
      }
    });
    $('code-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') tryUnlock();
    });
    $('btn-start').addEventListener('click', startQuiz);
    $('btn-back').addEventListener('click', goBack);
    $('btn-again').addEventListener('click', restart);
    $('btn-share').addEventListener('click', onShare);
    $('share-close').addEventListener('click', function () {
      $('share-modal').classList.remove('is-open');
    });
    $('share-modal').addEventListener('click', function (e) {
      if (e.target === $('share-modal')) $('share-modal').classList.remove('is-open');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
