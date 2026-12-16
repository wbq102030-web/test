/* 卡密闸门（纯前端版）。
   ------------------------------------------------------------------
   ⚠️ 这是"纯静态"方案的已知短板：懂技术的人查看网页源码就能白嫖。
   适合：单价低、用户是普通消费者、短期没人专门来扒。
   要堵住这个口子，把 check() 改成调用服务端接口即可（见 README 的升级路径）。
   ------------------------------------------------------------------
   怎么加卡密：
     1. node scripts/gen-codes.js 20        # 生成 20 个新卡密
     2. 把控制台打印的哈希数组粘到下面 CODE_HASHES 里
     3. 把 _codes/ 里的明文卡密发给买家（这个文件不要上传！）
*/
(function (g) {
  'use strict';

  var CODE_HASHES = [
    /* ↓↓↓ 把 gen-codes.js 生成的哈希粘贴到这里 ↓↓↓

       批次 2026-12-08（20 个）—— 明文卡密在：
       _codes/codes-2026-12-08T08-11-40.txt
       ⚠️ 这个 txt 不要上传到托管平台，也不要提交到公开仓库。 */

    835003931,
    768516705,
    1926100866,
    1924382918,
    53579073,
    1724976142,
    888842927,
    495881173,
    1214799608,
    1031783570,
    661596767,
    1884160362,
    1566828195,
    1280918637,
    721688848,
    714097294,
    632639680,
    319073271,
    990515226,
    1783074410
  ];

  var STORE_KEY = 'xhs_mind_unlock_v1';

  /* 旧的演示码，已停用 —— 用来给出"这个码过期了"的明确提示，而不是笼统的"不正确" */
  var LEGACY_DEMO = ['XHSTEST0001', 'XHSTEST0002', 'XHSTEST0003'];

  /* 归一化：全角转半角（中文输入法下极易打出全角字母数字）、去掉空格和横线、统一大写 */
  function normalize(input) {
    var s = String(input == null ? '' : input);
    s = s
      .replace(/[\uFF01-\uFF5E]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) - 0xfee0);
      })
      .replace(/\u3000/g, ' ');
    return s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function hashOf(code) {
    var fn = g.Score && g.Score.hashStr;
    if (fn) return fn(code);
    var h = 5381;
    for (var i = 0; i < code.length; i++) h = ((h << 5) + h + code.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function check(code) {
    var n = normalize(code);
    if (!n) return false;
    return CODE_HASHES.indexOf(hashOf(n)) !== -1;
  }

  function isUnlocked() {
    try {
      return !!g.localStorage.getItem(STORE_KEY);
    } catch (e) {
      return false;
    }
  }

  function unlock(code) {
    if (!check(code)) return false;
    try {
      g.localStorage.setItem(STORE_KEY, String(hashOf(normalize(code))));
    } catch (e) {
      /* 隐私模式写不进去也不影响本次使用 */
    }
    return true;
  }

  function lock() {
    try {
      g.localStorage.removeItem(STORE_KEY);
    } catch (e) {}
  }

  g.Access = {
    check: check,
    isUnlocked: isUnlocked,
    unlock: unlock,
    lock: lock,
    hashOf: hashOf,
    normalize: normalize,
    isLegacyDemo: function (code) {
      return LEGACY_DEMO.indexOf(normalize(code)) !== -1;
    },
    count: function () {
      return CODE_HASHES.length;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
