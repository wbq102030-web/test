/* 10 张人格卡文案。改文案只改这个文件，不动逻辑。
   字段说明：
   key      唯一标识，questions.js 里用它计分，不要随便改
   name     卡片名（结果页大标题）
   emoji    结果页与分享图的主视觉
   headline 一句话人设（结果页副标题）
   traits   3 条特质描述（要让人"对号入座"）
   keywords 分享图上的 3 个关键词（短，2~4 字）
   best     最合拍的卡（key）
   worst    最冲突的卡（key）
   分布：能量流向（向外输出 / 向内回收）× 行动力（行动派 / 摆烂派）
*/
(function (g) {
  var CARDS = [
    {
      key: 'wish',
      name: '人形许愿池',
      emoji: '🪙',
      quadrant: '向外 · 行动派',
      headline: '别人的愿望都应验，自己的愿望在排队',
      traits: [
        '开口求你帮忙的人，最后都会说一句"你真好"',
        '你的"没事我来"是条件反射，不是深思熟虑',
        '忙完所有人的事之后，才想起来问自己想要什么'
      ],
      keywords: ['有求必应', '把自己的事排最后', '不会说"不"'],
      best: 'mood',
      worst: 'sink'
    },
    {
      key: 'mood',
      name: '气氛组组长',
      emoji: '🎉',
      quadrant: '向外 · 行动派',
      headline: '有我在的场子，冷不下来',
      traits: [
        '你一开口，尴尬就散了',
        '群里的第一个表情包永远来自你',
        '散场以后你一句话都不想说'
      ],
      keywords: ['全场热场', '外放型能量', '散场即断电'],
      best: 'wish',
      worst: 'saver'
    },
    {
      key: 'battery',
      name: '人形充电宝',
      emoji: '🔋',
      quadrant: '向外 · 摆烂派',
      headline: '所有人没电都来找你，你自己长期低电量',
      traits: [
        '你擅长接住别人，不擅长麻烦别人',
        '别人的消息你秒回，自己的事一直往后拖',
        '电是满的，只是全都输出给别人了'
      ],
      keywords: ['情绪容器', '只进不出', '低电量运行'],
      best: 'mouth',
      worst: 'robot'
    },
    {
      key: 'mouth',
      name: '嘴替型选手',
      emoji: '🗣️',
      quadrant: '向外 · 摆烂派',
      headline: '自己懒得动，替别人出头很凶',
      traits: [
        '朋友受了委屈，你比本人还生气',
        '自己的事拖三天，别人的事当场解决',
        '嘴上很强硬，心里其实很怕冲突'
      ],
      keywords: ['代人出征', '当场就回', '嘴硬心软'],
      best: 'battery',
      worst: 'busy'
    },
    {
      key: 'night',
      name: '深夜哲学家',
      emoji: '🌙',
      quadrant: '向内 · 行动派',
      headline: '白天正常上班，凌晨三点想通人生',
      traits: [
        '你的灵感全部在零点之后上线',
        '想通了一整件事，然后什么都没做',
        '第二天照常上班，像什么都没发生过'
      ],
      keywords: ['零点开机', '想通但不行动', '白天正常'],
      best: 'sink',
      worst: 'mood'
    },
    {
      key: 'busy',
      name: '假装很忙的人',
      emoji: '🏃',
      quadrant: '向内 · 行动派',
      headline: '一直在动，动的大多是别人安排的事',
      traits: [
        '日程表很满，但没有一件真正是自己的',
        '一有空闲就会不安，所以你把空闲填满',
        '你真正想做的事，一直排在"下周"'
      ],
      keywords: ['日程排满', '为别人忙', '不敢停下来'],
      best: 'battery',
      worst: 'mouth'
    },
    {
      key: 'sink',
      name: '清醒的摆烂者',
      emoji: '🛋️',
      quadrant: '向内 · 摆烂派',
      headline: '全都看透了，就是不动',
      traits: [
        '你不是懒，你是提前看到了结局',
        '对"努力有用吗"这个问题你早有答案',
        '躺得很清醒，也躺得很安心'
      ],
      keywords: ['人间清醒', '提前看到结局', '躺得安心'],
      best: 'night',
      worst: 'wish'
    },
    {
      key: 'saver',
      name: '人形省电模式',
      emoji: '🔌',
      quadrant: '向内 · 摆烂派',
      headline: '能不出门就不出门，能不说话就不说话',
      traits: [
        '出门社交前，要给自己充电三小时',
        '恢复能量的方式是把所有人都静音',
        '小组作业里你不发言，但交得最准'
      ],
      keywords: ['社交省电', '静音回血', '沉默但靠谱'],
      best: 'night',
      worst: 'mood'
    },
    {
      key: 'robot',
      name: '情绪稳定的机器',
      emoji: '🤖',
      quadrant: '特例',
      headline: '不是没情绪，是不外泄',
      traits: [
        '事情在你这里只会被"处理"，不会被"感受"',
        '别人崩溃的时候你异常可靠',
        '你唯一崩溃的时候，没有人知道'
      ],
      keywords: ['看起来很稳', '情绪内循环', '可靠到吓人'],
      best: 'wish',
      worst: 'battery'
    },
    {
      key: 'spark',
      name: '三分钟热度选手',
      emoji: '✨',
      quadrant: '特例',
      headline: '一阵一阵地热爱，然后换下一个热爱',
      traits: [
        '你上手的速度比所有人都快',
        '你的收藏夹里全是没开始的计划',
        '热情退场的时候，你自己都拦不住'
      ],
      keywords: ['上手最快', '收藏夹吃灰', '热情限时'],
      best: 'mood',
      worst: 'robot'
    }
  ];

  g.CARDS = CARDS;
})(typeof window !== 'undefined' ? window : globalThis);
