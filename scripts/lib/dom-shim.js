/* 最小 DOM 沙箱：给验收脚本用。
   从真实 HTML 里提取 id / class 建树，这样 id 拼错会直接被测试抓出来。
*/
'use strict';

function El(tag) {
  this.tagName = (tag || 'div').toUpperCase();
  this.children = [];
  this.style = {};
  this._text = '';
  this._classes = new Set();
  this._listeners = {};
  this.value = '';
  this.disabled = false;
  this.src = '';
  this.type = '';
}

function splitClasses(cls) {
  return String(cls || '').split(/\s+/).filter(Boolean);
}

Object.defineProperty(El.prototype, 'className', {
  get() { return Array.from(this._classes).join(' '); },
  set(v) {
    this._classes = new Set(splitClasses(v));
  }
});

Object.defineProperty(El.prototype, 'classList', {
  get() {
    const self = this;
    return {
      add(...cs) { cs.forEach(c => self._classes.add(c)); },
      remove(...cs) { cs.forEach(c => self._classes.delete(c)); },
      contains(c) { return self._classes.has(c); },
      toggle(c, force) {
        const on = force === undefined ? !self._classes.has(c) : !!force;
        if (on) self._classes.add(c); else self._classes.delete(c);
        return on;
      }
    };
  }
});

Object.defineProperty(El.prototype, 'textContent', {
  get() { return this._text; },
  set(v) { this._text = String(v); this.children = []; }
});

Object.defineProperty(El.prototype, 'innerHTML', {
  get() { return ''; },
  set(v) { if (String(v) === '') this.children = []; }
});

El.prototype.appendChild = function (c) { this.children.push(c); return c; };
El.prototype.removeChild = function (c) {
  const i = this.children.indexOf(c);
  if (i >= 0) this.children.splice(i, 1);
};
El.prototype.addEventListener = function (type, fn) {
  (this._listeners[type] = this._listeners[type] || []).push(fn);
};
El.prototype.click = function () {
  (this._listeners.click || []).forEach(fn => fn({ target: this }));
};
El.prototype.focus = function () {};

El.prototype._walk = function (out) {
  this.children.forEach(c => { out.push(c); if (c._walk) c._walk(out); });
  return out;
};

El.prototype.querySelectorAll = function (selector) {
  const m = /^\.([\w-]+)$/.exec(selector);
  if (!m) return [];
  const cls = m[1];
  return this._walk([]).filter(el => el._classes.has(cls));
};

function buildDom(html) {
  const ids = {};
  const byClass = {};
  const all = [];

  const tagRe = /<([a-zA-Z][\w-]*)([^>]*)>/g;
  let m;
  while ((m = tagRe.exec(html))) {
    const attrs = m[2];
    const el = new El(m[1]);
    const idm = /\bid="([^"]*)"/.exec(attrs);
    const clm = /\bclass="([^"]*)"/.exec(attrs);
    if (clm) el.className = clm[1];
    if (idm) ids[idm[1]] = el;
    splitClasses(clm ? clm[1] : '').forEach(c => {
      (byClass[c] = byClass[c] || []).push(el);
    });
    all.push(el);
  }

  const body = new El('body');

  const document = {
    readyState: 'complete',
    body,
    documentElement: new El('html'),
    getElementById: id => ids[id] || null,
    querySelectorAll: sel => {
      if (sel === '.screen') return byClass.screen || [];
      const mm = /^\.([\w-]+)$/.exec(sel);
      return mm ? (byClass[mm[1]] || []) : [];
    },
    createElement: tag => new El(tag),
    addEventListener: () => {}
  };

  return { document, ids, byClass, all, body };
}

/* 安装浏览器全局变量（Node 里跑页面脚本必需） */
function installGlobals(document) {
  globalThis.document = document;
  globalThis.window = globalThis;

  /* Node 24 自带只读的 globalThis.navigator，得用 defineProperty 覆盖 */
  Object.defineProperty(globalThis, 'navigator', {
    value: { userAgent: 'node-smoke-test', platform: 'Linux', maxTouchPoints: 0 },
    configurable: true,
    writable: true
  });
  globalThis.scrollTo = () => {};

  /* location：专属链接解锁会读取 search / hash */
  Object.defineProperty(globalThis, 'location', {
    value: { search: '', hash: '', href: 'https://example.com/', pathname: '/' },
    configurable: true,
    writable: true
  });

  /* window.addEventListener：浏览器里 window 就是 globalThis，这里补一个可记录的版本 */
  const winListeners = {};
  globalThis.addEventListener = (type, fn) => {
    (winListeners[type] = winListeners[type] || []).push(fn);
  };
  globalThis.removeEventListener = (type, fn) => {
    const arr = winListeners[type] || [];
    const i = arr.indexOf(fn);
    if (i >= 0) arr.splice(i, 1);
  };

  const store = {};
  globalThis.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
}

module.exports = { El, buildDom, installGlobals };
