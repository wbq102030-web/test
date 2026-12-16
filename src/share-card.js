/* 结果海报：手写 canvas 生成 1080×1440 竖图，零依赖。
   用 fillText 直接画 emoji，不依赖 html2canvas / 字体文件，导出即高清 png。
*/
(function (g) {
  'use strict';

  var W = 1080;
  var H = 1440;

  var COLOR = {
    bgTop: '#fff7f0',
    bgBottom: '#ffe0cc',
    ink: '#2b2118',
    muted: '#8a7a6d',
    brand: '#ff6b4a',
    brand2: '#ffb03a',
    white: '#ffffff'
  };

  var FONT_STACK = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  var EMOJI_STACK = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
  }

  /* 按宽度折行，返回行数组 */
  function wrapText(ctx, text, maxWidth) {
    var lines = [];
    var line = '';
    for (var i = 0; i < text.length; i++) {
      var next = line + text[i];
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = text[i];
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function pill(ctx, text, x, y, font, fg, bg) {
    ctx.font = font;
    var padX = 26;
    var w = ctx.measureText(text).width + padX * 2;
    var h = 64;
    ctx.fillStyle = bg;
    roundRect(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + padX, y + h / 2 + 1);
    return w;
  }

  function render(data) {
    var card = data.card;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    /* 背景 */
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, COLOR.bgTop);
    bg.addColorStop(1, COLOR.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    /* 顶部柔光 */
    var glow = ctx.createRadialGradient(W / 2, 240, 40, W / 2, 240, 520);
    glow.addColorStop(0, 'rgba(255, 176, 58, 0.34)');
    glow.addColorStop(1, 'rgba(255, 176, 58, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 760);

    /* 小标题 */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLOR.muted;
    ctx.font = '30px ' + FONT_STACK;
    ctx.fillText('我 的 精 神 状 态', W / 2, 130);

    /* emoji */
    ctx.font = '170px ' + EMOJI_STACK;
    ctx.textBaseline = 'middle';
    ctx.fillText(card.emoji, W / 2, 330);

    /* 卡片名 */
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLOR.ink;
    ctx.font = 'bold 88px ' + FONT_STACK;
    ctx.fillText(card.name, W / 2, 520);

    /* 匹配度胶囊 */
    ctx.font = 'bold 34px ' + FONT_STACK;
    var fitText = '匹配度 ' + data.fit + '%';
    var fitW = ctx.measureText(fitText).width + 60;
    ctx.fillStyle = 'rgba(255, 107, 74, 0.12)';
    roundRect(ctx, (W - fitW) / 2, 566, fitW, 70, 35);
    ctx.fill();
    ctx.fillStyle = COLOR.brand;
    ctx.textBaseline = 'middle';
    ctx.fillText(fitText, W / 2, 602);
    ctx.textBaseline = 'alphabetic';

    /* headline */
    ctx.font = '38px ' + FONT_STACK;
    ctx.fillStyle = COLOR.muted;
    var hl = wrapText(ctx, card.headline, W - 200);
    hl.forEach(function (line, i) {
      ctx.fillText(line, W / 2, 720 + i * 58);
    });

    /* 关键词胶囊 */
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    var pillFont = 'bold 30px ' + FONT_STACK;
    var kwBoxW = [];
    card.keywords.forEach(function (k) {
      ctx.font = pillFont;
      kwBoxW.push(ctx.measureText(k).width + 52);
    });
    var gap = 20;
    var totalW = kwBoxW.reduce(function (a, b) { return a + b; }, 0) + gap * (card.keywords.length - 1);
    var px = (W - totalW) / 2;
    card.keywords.forEach(function (k, i) {
      pill(ctx, k, px, 890, pillFont, COLOR.ink, 'rgba(255, 255, 255, 0.86)');
      px += kwBoxW[i] + gap;
    });

    /* 分割线 */
    ctx.strokeStyle = 'rgba(43, 33, 24, 0.12)';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(150, 1050);
    ctx.lineTo(W - 150, 1050);
    ctx.stroke();
    ctx.setLineDash([]);

    /* 副属性 */
    if (data.secondary) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = COLOR.muted;
      ctx.font = '32px ' + FONT_STACK;
      ctx.fillText('也带一点「' + data.secondary.name + '」', W / 2, 1120);
    }

    /* 底部 */
    ctx.textAlign = 'center';
    ctx.fillStyle = COLOR.ink;
    ctx.font = 'bold 34px ' + FONT_STACK;
    ctx.fillText('25 道题 · 3 分钟测出你的精神状态', W / 2, 1250);

    ctx.fillStyle = 'rgba(43, 33, 24, 0.45)';
    ctx.font = '26px ' + FONT_STACK;
    ctx.fillText('仅供娱乐 · 不构成心理或医学诊断', W / 2, 1300);

    return canvas;
  }

  function toDataURL(data) {
    return render(data).toDataURL('image/png');
  }

  /* 桌面 / 安卓：直接触发下载 */
  function download(data) {
    try {
      var url = toDataURL(data);
      var a = document.createElement('a');
      a.href = url;
      a.download = '精神状态-' + data.card.name + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return true;
    } catch (e) {
      return false;
    }
  }

  g.ShareCard = {
    render: render,
    toDataURL: toDataURL,
    download: download,
    size: { width: W, height: H }
  };
})(typeof window !== 'undefined' ? window : globalThis);
