// Inserted into the standalone page by the page enhancement step.
const details={
A:{strength:'你能在变化中保留连续性。熟悉的工作方法和长期积累，常常是团队里可靠的支点。',blind:'当环境已经改变，继续投入可能让调整成本越来越高。留意自己是在等待合理的回报，还是因为过去投入太多而难以转向。',practice:['列出目前积累的三项能力，分别写下它们还能用在哪些场景。','为现有路线设一个月后的复盘日，提前确定观察指标。','每周留一小时了解一个备选方向。']},
B:{strength:'你擅长把混乱的信息整理成可理解的路径，能看见选择背后不同的条件。',blind:'信息收集有时会变成没有终点的准备。现实中有些答案需要行动后才能获得。',practice:['写下眼下最需要回答的一个问题。','限定一小时收集三个可靠的信息来源。','选择一个可逆的小决定，用实际反馈补全地图。']},
C:{strength:'你能把抽象的不确定变成具体的尝试。小规模行动让你较快获得反馈，也能降低一次决定的压力。',blind:'连续开启许多实验可能分散精力。短期反馈也未必能代表长期价值。',practice:['选一个两小时内能完成的小实验。','开始前写下想验证的问题和投入上限。','结束后记录结果，再决定继续、调整或停止。']},
D:{strength:'你能从他人的处境中发现自己遗漏的条件，也更容易留意选择对关系和感受的影响。',blind:'当周围人的期待彼此冲突，你可能花太多精力寻找所有人都认可的答案。留意自己的需要有没有在讨论中被挤到后面。',practice:['遇到分歧时先写下自己的底线和可调整空间。','把听到的建议分成事实、对方的期待和自己的感受。','为一项决定设定期限，到期按自己的条件做选择。']},
E:{strength:'你善于发现不同能力之间的连接。已有经验、新工具和伙伴的资源可以组合出新的机会。',blind:'合作越多，沟通和协调的成本越高。注意有没有为了维持连接而接下超出精力的任务。',practice:['列出自己和伙伴各自能提供的一项能力。','选一个范围清楚的小项目，约定分工与时间。','项目结束后一起复盘实际收益和投入。']},
F:{strength:'你会利用数据、案例和外部参照校准判断。适当的比较能帮助你理解机会出现的条件。',blind:'如果参照对象不断变化，自己的进展可能始终显得不够。公开结果也常常省略了起点与成本。',practice:['选一个与你条件相近的参照，写下差异。','建立只记录自身进展的月度清单。','遇到刺眼的结果时，先补问对方的资源和时间线。']},
G:{strength:'你能为自己保留稳定的节奏。规律安排和清楚的边界，有助于在外部要求变化时维持精力。',blind:'稳定的安排有时也可能挡住值得尝试的新机会。留意哪些边界在保护你，哪些已经不再适用。',practice:['保留一项每天能恢复精力的习惯。','为新变化安排每周一次的固定探索时间。','每月检查一次现有安排是否仍符合你的需要。']},
H:{strength:'你会追问目标背后的理由，能辨认哪些选择与自己重视的生活方向一致。',blind:'重新寻找意义需要时间。面对现实开支和责任时，也可以允许自己做阶段性的妥协。',practice:['为当前最重要的目标写下三个个人理由。','区分自己想要的部分和外界期待的部分。','留一段不设考核指标的时间，做一件单纯喜欢的事。']}
};
const reflection={
A:'你的确定感可能来自一条已经走过的路。面对岗位变化或回报延迟，你会先盘点已有积累，判断哪些环节仍值得坚持。给自己设定复盘节点，可以让坚持保留调整的余地。',
B:'你可能希望先理解变化的规则，再决定把精力放在哪里。面对互相矛盾的建议，你会比较条件、整理线索。清晰的地图能减轻选择压力，但地图永远只能覆盖一部分现实。',
C:'你倾向于把选择看作可以验证的假设。相比反复推演，你更容易从一次试做中发现真实限制。给实验设定投入上限，有助于在保持好奇的同时保护精力。',
D:'你可能通过交流获得理解处境的语言。听见别人如何处理相似问题，会让选择出现更多具体细节。别人的路径各有条件，最终可以把听到的经验转化为自己的判断。',
E:'你会留意单独看起来普通的能力如何连接。面对人岗错配，你可能想到合作、跨领域项目或工具组合。明确合作边界，能让这些连接持续发挥作用。',
F:'你会借助外部坐标确认自己的位置。看到新机会时，你可能会追问起点、资源和时间线。把参照范围限定在条件相近的人群，有助于减少结果比较带来的噪声。',
G:'你需要一定的生活秩序来承接变化。固定的休息、预算和学习安排，可以为选择保留空间。定期检查这些安排是否仍然适用，能让稳定与探索同时存在。',
H:'你会留意外部目标和内在动机之间的距离。即使某个结果很受认可，你也可能想确认它是否符合自己的生活愿望。允许阶段性妥协，也给真正重视的事情留出时间。'
};
let currentType=null;
function renderDepth(key){
  currentType=key;
  const d=details[key];$('strength').textContent=d.strength;$('blindspot').textContent=d.blind;
  $('reflection').textContent=reflection[key];
  $('practice').replaceChildren();
  d.practice.forEach(text=>{const li=document.createElement('li');li.textContent=text;$('practice').append(li)});
  $('share-status').textContent='';
}
function portraitSource(file,gender){
  const key=file+'-'+(gender==='m'?'m':'f');
  return portraitData && portraitData[key] ? portraitData[key] : 'assets/immersive/'+key+'.webp';
}
async function previewImage(wallpaperOnly){
  if(!currentType)return;
  const t=types[currentType], img=$('portrait');
  try{
    await img.decode();
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,1080,1920);
    if(!wallpaperOnly){
      const shade=ctx.createLinearGradient(0,1400,0,1920);
      shade.addColorStop(0,'rgba(22,29,28,0)');shade.addColorStop(.55,'rgba(22,29,28,.78)');shade.addColorStop(1,'rgba(22,29,28,.94)');
      ctx.fillStyle=shade;ctx.fillRect(0,1400,1080,520);ctx.textAlign='center';
      ctx.fillStyle='#e9c78c';ctx.font='28px "Microsoft YaHei",sans-serif';ctx.fillText('焦虑人格测试',540,1630);
      ctx.fillStyle='#fff3dc';ctx.font='bold 68px "Microsoft YaHei",sans-serif';ctx.fillText(t.name,540,1720);
      ctx.font='30px "Microsoft YaHei",sans-serif';ctx.fillStyle='#eee3d0';ctx.fillText('「'+t.quote+'」',540,1790,950);
    }
    const url=canvas.toDataURL('image/png');
    $('share-preview').src=url;$('share-title').textContent=wallpaperOnly?'无字壁纸预览':'分享图片预览';
    $('save-link').href=url;$('save-link').download=t.name+(wallpaperOnly?'_壁纸':'_分享图')+'.png';
    $('share-dialog').showModal();
  }catch(e){$('share-status').textContent='图片生成失败，请刷新页面后重试。'}
}
$('share-image').onclick=()=>previewImage(false);
$('wallpaper').onclick=()=>previewImage(true);
$('close-share').onclick=()=>$('share-dialog').close();
