/* 25 道题。改题目只改这个文件。
   结构：{ id, title, options: [{ text, scores: { 卡片key: 分值 } }] }
   计分规则：选中的选项给对应卡片加分，最后总分最高的卡就是你的主人格。
   分布约束（改题后必须重新跑 node scripts/simulate.js 检验）：
     wish 8 / sink 8 / night 8 / mouth 8 / spark 8
     robot 7 / battery 7 / saver 7 / mood 7 / busy 7
   每张卡出现在 7~8 个选项里，保证没有测不出来的死卡，也没有一家独大。
*/
(function (g) {
  var QUESTIONS = [
    {
      id: 1,
      title: '朋友临时约你周六出门，你第一反应是',
      options: [
        { text: '「白天太清醒了，约晚上吧」', scores: { night: 2 } },
        { text: '「行」，然后问要不要我带点什么', scores: { wish: 2 } },
        { text: '先答应，心里已经在算怎么推掉', scores: { sink: 2 } }
      ]
    },
    {
      id: 2,
      title: '同事在群里被领导点名批评，你会',
      options: [
        { text: '立刻私聊他，顺手想到一个能解决的办法', scores: { spark: 2 } },
        { text: '直接在群里替他把话怼回去', scores: { mouth: 2 } },
        { text: '先判断该不该我插手，再决定要不要动', scores: { robot: 2 } }
      ]
    },
    {
      id: 3,
      title: '连续三天的社交之后，你的状态是',
      options: [
        { text: '已经不想说话了，谁找我都是负担', scores: { saver: 2 } },
        { text: '反而越聊越兴奋，人散了才回过神', scores: { mood: 2 } },
        { text: '还是很能接住别人，只是自己越来越空', scores: { battery: 2 } }
      ]
    },
    {
      id: 4,
      title: '周一早上打开电脑，你第一件事是',
      options: [
        { text: '先看一遍有没有人留言要我帮忙', scores: { wish: 2 } },
        { text: '打开，然后坐着，看屏幕发呆十分钟', scores: { sink: 2 } },
        { text: '先把这周要交付的东西全部排一遍', scores: { busy: 2 } }
      ]
    },
    {
      id: 5,
      title: '你最近一次熬夜是为了',
      options: [
        { text: '研究一个新东西，停不下来', scores: { spark: 2 } },
        { text: '想一件事，想通的那一刻已经三点了', scores: { night: 2 } },
        { text: '回一个消息，那段话我实在看不下去', scores: { mouth: 2 } }
      ]
    },
    {
      id: 6,
      title: '你处理情绪的方式是',
      options: [
        { text: '先放一边，把该做的事做完，情绪以后再说', scores: { robot: 2 } },
        { text: '关掉手机，一个人待着，等它自己过去', scores: { saver: 2 } },
        { text: '先听别人说完，自己的就忍下去了', scores: { battery: 2 } }
      ]
    },
    {
      id: 7,
      title: '聚会里，你一定在做的事是',
      options: [
        { text: '在群里确认流程、时间、谁开车', scores: { busy: 2 } },
        { text: '帮大家拿东西、倒水、照顾喝多的人', scores: { wish: 2 } },
        { text: '想办法让所有人都能插上话', scores: { mood: 2 } }
      ]
    },
    {
      id: 8,
      title: '有人当面跟你说了句很难听的话，你会',
      options: [
        { text: '当场就说回去，当场结束', scores: { mouth: 2 } },
        { text: '不当场回，回家路上在脑子里演练二十遍', scores: { night: 2 } },
        { text: '笑一下，心里已经把这个人归好类了', scores: { sink: 2 } }
      ]
    },
    {
      id: 9,
      title: '你的手机里，哪一类东西最多',
      options: [
        { text: '各种待办和记录，分类清清楚楚', scores: { robot: 2 } },
        { text: '一堆没回的消息和朋友的聊天记录', scores: { battery: 2 } },
        { text: '收藏的教程和「以后一定要学」的清单', scores: { spark: 2 } }
      ]
    },
    {
      id: 10,
      title: '周末两天，你最理想的过法是',
      options: [
        { text: '约上人，去一个没去过的地方', scores: { mood: 2 } },
        { text: '把攒了一周的事清完，才算真的休息', scores: { busy: 2 } },
        { text: '不出门，不见人，手机调静音', scores: { saver: 2 } }
      ]
    },
    {
      id: 11,
      title: '你答应别人一件事，后来发现自己做不到',
      options: [
        { text: '先拖着，拖到对方自己忘了', scores: { sink: 2 } },
        { text: '当天晚上想通了该怎么开口，第二天还是没开口', scores: { night: 2 } },
        { text: '硬着头皮做完，不好意思说做不了', scores: { wish: 2 } }
      ]
    },
    {
      id: 12,
      title: '看到一条让你很不认同的评论，你会',
      options: [
        { text: '看一眼，划走，不值得消耗', scores: { robot: 2 } },
        { text: '想写一篇长文反驳，写到一半打开了别的软件', scores: { spark: 2 } },
        { text: '回他，而且回得很有条理', scores: { mouth: 2 } }
      ]
    },
    {
      id: 13,
      title: '朋友跟你说「我最近好累」',
      options: [
        { text: '约他出来，说「出来玩一天就好了」', scores: { mood: 2 } },
        { text: '立刻问怎么了，然后陪到他说完', scores: { battery: 2 } },
        { text: '想接这句话，但实在没力气，只回了个抱抱', scores: { saver: 2 } }
      ]
    },
    {
      id: 14,
      title: '你最容易在哪件事上失去耐心',
      options: [
        { text: '任何需要「坚持」的事', scores: { sink: 2 } },
        { text: '效率低的人和绕来绕去的流程', scores: { busy: 2 } },
        { text: '别人明明很为难，还硬不肯开口', scores: { wish: 2 } }
      ]
    },
    {
      id: 15,
      title: '关于「你想太多了」这句话',
      options: [
        { text: '我一般不憋着，憋着会出事', scores: { mouth: 2 } },
        { text: '我想得很快，但只想到前三步', scores: { spark: 2 } },
        { text: '我不是想太多，我是想得太清楚', scores: { night: 2 } }
      ]
    },
    {
      id: 16,
      title: '你最怕别人说你',
      options: [
        { text: '「你太把别人当回事了」', scores: { battery: 2 } },
        { text: '「你怎么总是一个人」', scores: { saver: 2 } },
        { text: '「冷血、不近人情」', scores: { robot: 2 } }
      ]
    },
    {
      id: 17,
      title: '你的日程表是什么样的',
      options: [
        { text: '大多数是空的，因为随时可能有人找我', scores: { wish: 2 } },
        { text: '写得很满，但一半是别人的事', scores: { busy: 2 } },
        { text: '几乎不写，但我总能到', scores: { mood: 2 } }
      ]
    },
    {
      id: 18,
      title: '深夜有人给你发「在吗」',
      options: [
        { text: '回，而且能一路聊到天亮', scores: { night: 2 } },
        { text: '回，但先把白天那句没说完的说清楚', scores: { mouth: 2 } },
        { text: '看一眼，明天回，明天也不一定回', scores: { sink: 2 } }
      ]
    },
    {
      id: 19,
      title: '你学一样新东西，通常',
      options: [
        { text: '先问一圈谁也需要，能不能一起学', scores: { battery: 2 } },
        { text: '第一天投入 200%，第七天想不起来', scores: { spark: 2 } },
        { text: '先看说明书，按步骤来', scores: { robot: 2 } }
      ]
    },
    {
      id: 20,
      title: '面对一个全是不认识的人的饭局',
      options: [
        { text: '去，顺便把这桌人的资源都摸清楚', scores: { busy: 2 } },
        { text: '能不去就不去，去了也是坐在角落', scores: { saver: 2 } },
        { text: '去，那基本就是我的主场', scores: { mood: 2 } }
      ]
    },
    {
      id: 21,
      title: '你手上已经很多事了，还有人请你帮忙',
      options: [
        { text: '先想清楚这件事值不值，然后决定「不值得」', scores: { night: 2 } },
        { text: '还是会答应，然后自己加班做', scores: { wish: 2 } },
        { text: '回「我看一下」，然后这件事就不了了之', scores: { sink: 2 } }
      ]
    },
    {
      id: 22,
      title: '在争论里，你通常是',
      options: [
        { text: '一开始很投入，后来发现没意义就撤了', scores: { spark: 2 } },
        { text: '只在有证据的时候才开口', scores: { robot: 2 } },
        { text: '很少输，也很少让人舒服', scores: { mouth: 2 } }
      ]
    },
    {
      id: 23,
      title: '你觉得朋友会怎么形容你',
      options: [
        { text: '「认识很多年了，但还是不太了解他」', scores: { saver: 2 } },
        { text: '「找他就对了，他一定在」', scores: { battery: 2 } },
        { text: '「他到哪都是最热闹的那个」', scores: { mood: 2 } }
      ]
    },
    {
      id: 24,
      title: '如果明天所有事都临时取消了',
      options: [
        { text: '终于有空了，先想想能帮谁', scores: { wish: 2 } },
        { text: '太好了，躺到下午再说', scores: { sink: 2 } },
        { text: '反而有点慌，不知道要干什么', scores: { busy: 2 } }
      ]
    },
    {
      id: 25,
      title: '你最想对这个世界说的一句话是',
      options: [
        { text: '「我什么都懂，只是不想说」', scores: { night: 2 } },
        { text: '「下一个想做的事，已经在路上了」', scores: { spark: 2 } },
        { text: '「有话说清楚，别绕」', scores: { mouth: 2 } }
      ]
    }
  ];

  g.QUESTIONS = QUESTIONS;
})(typeof window !== 'undefined' ? window : globalThis);
