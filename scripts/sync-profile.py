"""Update the standalone page with the response profile and result presentation."""
from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = root / 'index.html'
html = page.read_text(encoding='utf-8')
marker = '// Response profile\n'
start = html.index(marker) if marker in html else html.index('function finish(gender){')
end = html.index('// Inserted into the standalone page', start)
profile = (root / 'src/response-profile.js').read_text(encoding='utf-8')
finish = """function finish(gender){
 if(rows.some((_,i)=>answers[i]===undefined))return;
 const picked=answers.map((n,i)=>mapped[i][n]);
 const {scores,ranking}=calculateProfile(picked);
 const t=types[ranking[0]];$('result-name').textContent=t.name;$('quote').textContent='「'+t.quote+'」';
 $('summary').textContent=t.summary;$('trigger').textContent=t.trigger;$('advice').textContent=t.advice;
 $('portrait').src=portraitSource(t.file,gender==='random'?(Math.random()<.5?'m':'f'):gender);$('portrait').alt=t.name+'的人格插画';
 renderDepth(ranking[0]);renderProfile(scores,ranking);show('result');
}
"""
html = html[:start] + '// Response profile\n' + profile + '\n' + finish + html[end:]
html = html.replace('得分最高的倾向作为主画像。同分时优先采用最后一道相关选择；其他倾向也可以同时存在。', '八个词代表不同的应对方式。每个选择为主要倾向加 3 分，为相关倾向加 1 分，按各项可得最高分换算为 0–100 分。分数越高，说明你的选择越贴近该倾向。最高分决定主画像，同分时参考最近的选择。')
html = html.replace('</style>', '''#scores svg{display:block;width:min(100%,420px);height:auto;margin:12px auto}.tendency-list{display:flex;flex-wrap:wrap;gap:8px}.tendency-list span{background:#19334c;border:1px solid #35516a;border-radius:18px;padding:5px 11px;color:#d8edff;font-size:13px}
</style>''', 1) if '#scores svg' not in html else html
replacements = {
    '找一位转行过的朋友吃饭，听听准备过程。': '找一位转行过的朋友吃饭，听听准备过程。',
    '找处境不同的两位朋友交流，听完后写下自己的判断。': '为重要决定写下自己的底线，区分他人的期待与自己的需要，再设一个做决定的期限。',
    '保留恢复精力的习惯，给新变化安排一个固定的小入口。': '固定休息和学习时段，每月检查一次现有安排是否仍能承接变化。',
    '选条件相近的参照，定期记录自己的长期进展。': '选定条件相近的参照，记录起点和资源差异，每月用自己的进展校准判断。',
}
for old, new in replacements.items():
    html = html.replace(old, new)
page.write_text(html, encoding='utf-8')
