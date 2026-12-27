const $=id=>document.getElementById(id), put=(id,x)=>$(id).textContent=x;
let cn=false,i=0,v=[],correct;
const t=(en,zh)=>cn?zh:en, fmt=x=>x<0?'−¥'+(-x):'¥'+x;
const specs=[[[0,100,40],[300,1200,600],[0,20,0]],[[1,100,20],[0,35,5],[0,200,30]],[[0,120,15],[5,90,30],[15,120,60]]];
function init(reset=true){
 i=Number(location.hash.slice(1))-1;if(![0,1,2].includes(i))i=0;
 if(reset)v=specs[i].map(a=>a[2]);
 document.documentElement.lang=cn?'zh-CN':'en';
 put('lang',t('中文','English'));put('inputs',t('Change one assumption','改变一个条件'));put('reset',t('Reset','重置'));
 $('tabs').replaceChildren();
 [t('Venue','订场'),t('Discount','折扣'),t('Planner','日程')].forEach((x,j)=>{let b=document.createElement('button');b.textContent='0'+(j+1)+' / '+x;b.className=j===i?'active':'';b.setAttribute('aria-pressed',j===i);b.onclick=()=>location.hash=j+1;$('tabs').append(b)});
 put('q',[t('Would you book the room?','这间场地，你会订吗？'),t('Will a discount pay off?','打折后要卖多少单？'),t('Can two tasks fit in one hour?','两件事能在一小时内完成吗？')][i]);
 put('brief',[t('70 students are interested. Each ticket pays ¥20. Each guest costs ¥8, including volunteers.','70 人表示有兴趣。每张票 20 元，每人支出 8 元，免费入场的志愿者也有成本。'),t('A club sells notebooks for ¥40 each. Each costs ¥18. Ignore fixed costs and returns.','社团出售笔记本，原价 40 元，每本成本 18 元。暂不考虑固定成本和退货。'),t('A commute starts at 08:00. Listen to a lecture on the way. Count every occupied minute once.','早上八点出发，路上听课。同一分钟只计一次，计算实际占用时间。')][i]);
 const names=[[t('Paid tickets','付费票数'),t('Room fee (¥)','场地费（元）'),t('Volunteers','志愿者人数')],[t('Original orders','原订单数'),t('Price cut per book (¥)','每本降价（元）'),t('Orders after discount','折后订单量')],[t('Lecture starts after (min)','出发多久后开始听课（分钟）'),t('Lecture length (min)','课程时长（分钟）'),t('Commute (min)','通勤时长（分钟）')]][i];
 $('controls').innerHTML=names.map((x,j)=>'<label for="r'+j+'">'+x+'<output id="o'+j+'"></output></label><input id="r'+j+'" type=range min='+specs[i][j][0]+' max='+specs[i][j][1]+' value='+v[j]+'>').join('');
 v.forEach((_,j)=>$('r'+j).oninput=e=>{v[j]=+e.target.value;draw()});
 put('ai',t('Partner test / Ask Grok','搭档测试 / 向 Grok 提问'));put('explain',t('Predict first. Copy the prompt to Grok, then enter its numeric answer below. You can also solve it offline.','先预测，再复制到 Grok，将回答中的数字填入下方核对。也可离线手算。'));put('go',t('Open Grok ↗','打开 Grok ↗'));put('check',t('Check','核验'));put('why',t('Show the calculation','展开验算'));put('privacy',t('Sample data · Calculated locally · No automatic AI requests','示例数据 · 本地计算 · 不自动请求 AI'));draw()
}
function draw(){
 const [a,b,c]=v;let r,f,p,w,why,labels,nums;
 v.forEach((n,j)=>put('o'+j,n));$('answer').value='';put('msg','');$('detail').open=false;put('copy',t('Copy prompt','复制问题'));
 if(i===0){
 let k=Math.ceil((b+8*c)/12);r=fmt(12*a-b-8*c);f=t('Break-even at '+k+' paid tickets.','回本需要 '+k+' 张付费票。')+' '+a+' × 12 − '+b+' − '+8*c+' = '+(12*a-b-8*c);
 labels=[t('Ticket revenue','票款'),t('Total cost','总支出')];nums=[20*a,b+8*(a+c)];
 correct=Math.ceil((b+8*(c+5))/12);w=t('Add five more volunteers. How many paid tickets now?','再增加五名志愿者，需要多少张付费票才能回本？');
 p=t('Room ¥'+b+', ticket ¥20, cost ¥8 per person. We have '+a+' paid guests and '+c+' unpaid volunteers. Add five more unpaid volunteers. Find the minimum total paid tickets to cover costs. Check one fewer.','场地费 '+b+' 元，票价 20 元，每人支出 8 元。已有 '+a+' 名付费观众、'+c+' 名免费志愿者。再加五名免费志愿者，最少总共要卖多少张票？少一张验算。');why='⌈('+b+' + 8 × '+(c+5)+') / 12⌉ = '+correct+' · '+(correct-1)+' → '+fmt((correct-1)*12-b-8*(c+5))
 }else if(i===1){
 let m=22-b,g=22*a;r=fmt(m*c-g);f=t('Change in contribution. Each discounted sale adds ','总贡献变化。每卖一本折后贡献 ')+fmt(m)+'.';
 labels=[t('Original contribution','原总贡献'),t('After discount','折后总贡献')];nums=[g,m*c];correct=m>0?Math.ceil(g/m):-1;
 w=t('How many orders match or beat the original total? Enter −1 if impossible.','折后至少多少单才能达到原贡献？无法达到填 −1。');
 p=t('We sold '+a+' books at ¥40. Unit cost is ¥18. Cut the price by ¥'+b+'. At '+c+' orders what changes? Find the minimum orders to match or beat original total contribution, or return -1 if impossible. Explain.','原售 '+a+' 本，每本 40 元，成本 18 元。每本降价 '+b+' 元，卖 '+c+' 本的总贡献变化多少？达到原贡献的最低订单量是多少？不可能请答 -1，并解释。');why=m>0?'⌈'+g+' / '+m+'⌉ = '+correct:t('Each sale contributes zero or less. More orders cannot recover a positive total.','每单贡献不大于零，无法恢复原来的正贡献。')
 }else{
 const overlap=(x)=>Math.max(0,Math.min(b,c-x));let o=overlap(a);r=(b+c-o)+t(' min',' 分钟');f=t('Shared time','重叠时长')+' '+o+' · '+c+' + '+b+' − '+o+' = '+(b+c-o);
 labels=[t('Naive sum','简单相加'),t('Unique minutes','实际占用')];nums=[b+c,b+c-o];correct=b+c-overlap(a+30);w=t('Delay the lecture by 30 minutes. How many unique minutes?','课程推迟 30 分钟，实际共占用几分钟？');
 p=t('A commute starts at 08:00 for '+c+' minutes. A '+b+' minute lecture starts '+a+' minutes after departure and is then delayed by 30 minutes. Find the total minutes occupied by either activity. Exclude gaps and count overlap once. Give a test case for a planner.','通勤 08:00 开始，共 '+c+' 分钟。课程长 '+b+' 分钟，原定出发 '+a+' 分钟后开始，现推迟 30 分钟。求两段时间并集的分钟数，排除空档并去重，给出日程测试用例。');why=c+' + '+b+' − '+overlap(a+30)+' = '+correct;
 }
 put('label',[t('Event surplus / loss','活动结余或亏损'),t('Change vs. original','较原方案变化'),t('Time occupied','占用时间')][i]);put('result',r);put('formula',f);put('task',w);$('prompt').value=p;put('target',t('Numeric answer','填写数字'));put('solution',why);
 $('chart').innerHTML=nums.map((x,j)=>'<div class=line>'+labels[j]+'<b>'+(i===2?x:fmt(x))+'</b></div><div class=track><i style="background:'+(x<0?'#ffad92':'#dafa83')+';width:'+100*Math.abs(x)/Math.max(1,...nums.map(Math.abs))+'%"></i></div>').join('')
}
$('judge').onsubmit=e=>{e.preventDefault();put('msg',+$('answer').value===correct?t('Correct. Ask your partner to change one input.','正确。换搭档改一个条件再试。'):t('Check the changed assumption and try again.','请核对变化的条件再试一次。'))};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('prompt').value);put('copy',t('Copied','已复制'))}catch{$('prompt').select();put('copy',t('Press ⌘C or Ctrl+C','按 ⌘C 或 Ctrl+C'))}};
$('lang').onclick=()=>{cn=!cn;init(false)};$('reset').onclick=()=>init();window.onhashchange=()=>init();init()
