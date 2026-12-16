/* 计分与结果判定。纯函数，不碰 DOM，Node 里可直接跑（模拟脚本要用）。
   输入：answers = 每题选中的选项下标数组，长度等于题目数
   输出：{ primary, secondary, fit, ranking, answered }
*/
(function (g) {
  'use strict';

  /* 稳定哈希：同一个答题序列永远得到同一个结果（可复现），
     但平票时会近似随机地分配胜者，避免固定优先级让某张卡长期吃红利。 */
  function hashStr(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }

  /* 每张卡在全部题目里出现了几次 —— 用来算"机会分"（匹配度分母） */
  function opportunityMap(questions) {
    var map = {};
    for (var i = 0; i < questions.length; i++) {
      var opts = questions[i].options;
      for (var j = 0; j < opts.length; j++) {
        var scores = opts[j].scores || {};
        for (var k in scores) {
          if (Object.prototype.hasOwnProperty.call(scores, k)) {
            map[k] = (map[k] || 0) + scores[k];
          }
        }
      }
    }
    return map;
  }

  function compute(answers, questions) {
    questions = questions || g.QUESTIONS;
    if (!questions || !questions.length) {
      throw new Error('Score.compute: 缺少题库');
    }

    var cards = g.CARDS || [];
    var base = {};
    for (var c = 0; c < cards.length; c++) base[cards[c].key] = 0;

    for (var i = 0; i < questions.length; i++) {
      var idx = answers[i];
      if (idx === undefined || idx === null) continue;
      var opt = questions[i].options[idx];
      if (!opt) continue;
      var scores = opt.scores || {};
      for (var key in scores) {
        if (Object.prototype.hasOwnProperty.call(scores, key) && base[key] !== undefined) {
          base[key] += scores[key];
        }
      }
    }

    var seed = answers.join(',');
    var ranking = Object.keys(base).map(function (key) {
      return {
        key: key,
        score: base[key],
        /* 平票裁决：分数相同时用「答题序列 + 卡名」的哈希决定，结果可复现 */
        tie: hashStr(seed + '|' + key)
      };
    });

    ranking.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return b.tie - a.tie;
    });

    var opp = opportunityMap(questions);
    var top = ranking[0];
    var second = ranking[1];
    var topOpp = opp[top.key] || 0;

    /* 匹配度 = 你在"这张卡出现过的机会"里抓住了多少，映射到 72~99 */
    var ratio = topOpp > 0 ? top.score / topOpp : 0;
    var fit = Math.round(72 + 27 * ratio);
    if (fit > 99) fit = 99;
    if (fit < 72) fit = 72;

    var secondary = null;
    if (second && top.score > 0 && second.score >= top.score * 0.6) {
      secondary = second.key;
    }

    return {
      primary: top.key,
      secondary: secondary,
      fit: fit,
      ranking: ranking,
      base: base,
      opp: opp
    };
  }

  function card(key) {
    var cards = g.CARDS || [];
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].key === key) return cards[i];
    }
    return null;
  }

  g.Score = {
    compute: compute,
    card: card,
    opportunityMap: opportunityMap,
    hashStr: hashStr
  };
})(typeof window !== 'undefined' ? window : globalThis);
