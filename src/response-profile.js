// Each answer gives 3 points to its main tendency and 1 to a related tendency.
const tendencyNames={A:'恪守',B:'审辨',C:'试探',D:'共感',E:'联结',F:'校准',G:'调适',H:'寻义'};
const related={A:'G',G:'A',B:'F',F:'B',C:'E',E:'C',D:'H',H:'D'};
function calculateProfile(picked){
 const keys=Object.keys(tendencyNames),points={},maximum={},scores={};
 keys.forEach(k=>{points[k]=0;maximum[k]=0});
 mapped.forEach(options=>keys.forEach(k=>{
   maximum[k]+=Math.max(...Array.from(options,primary=>primary===k?3:related[primary]===k?1:0));
 }));
 picked.forEach(primary=>{points[primary]+=3;points[related[primary]]+=1});
 keys.forEach(k=>{scores[k]=Math.round(points[k]/maximum[k]*100)});
 const ranking=keys.sort((a,b)=>scores[b]-scores[a] || points[b]-points[a] || picked.lastIndexOf(b)-picked.lastIndexOf(a));
 return {scores,ranking};
}
function renderProfile(scores,ranking){
 const keys=Object.keys(tendencyNames),ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 340 330');
 svg.setAttribute('role','img');svg.setAttribute('aria-label',keys.map(k=>tendencyNames[k]+' '+scores[k]+' 分').join('，'));
 function shape(tag,attrs){const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));svg.append(el);return el}
 const cx=170,cy=163,r=108;
 const point=(i,scale)=>[cx+Math.sin(i*Math.PI/4)*r*scale,cy-Math.cos(i*Math.PI/4)*r*scale];
 const polygon=scale=>keys.map((_,i)=>point(i,scale).join(',')).join(' ');
 [.25,.5,.75,1].forEach(s=>shape('polygon',{points:polygon(s),fill:'none',stroke:'#45627a','stroke-width':1}));
 keys.forEach((_,i)=>{const [x,y]=point(i,1);shape('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#45627a','stroke-width':1})});
 shape('polygon',{points:keys.map((k,i)=>point(i,scores[k]/100).join(',')).join(' '),fill:'#69c9f0','fill-opacity':.26,stroke:'#9edcff','stroke-width':2.5,'stroke-linejoin':'round'});
 keys.forEach((k,i)=>{
   const [x,y]=point(i,scores[k]/100);shape('circle',{cx:x,cy:y,r:3,fill:'#f2d59a'});
   const [tx,ty]=point(i,1.34);const label=shape('text',{x:tx,y:ty-3,'text-anchor':'middle',fill:'#f0f5fb','font-size':13,'font-weight':600});label.textContent=tendencyNames[k];
   const value=shape('text',{x:tx,y:ty+13,'text-anchor':'middle',fill:'#a9dfff','font-size':11});value.textContent=scores[k]+' 分';
 });
 $('scores').replaceChildren(svg);
 const list=document.createElement('div');list.className='tendency-list';
 ranking.forEach(k=>{const item=document.createElement('span');item.textContent=tendencyNames[k]+' · '+scores[k]+' 分';list.append(item)});$('scores').append(list);
}
