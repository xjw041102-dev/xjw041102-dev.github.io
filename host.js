const workshopTopics = [
  {
    name:['Venue','场地'], title:['Would you book the room?','这间场地，你会订吗？'],
    brief:['70 students say yes. Only 40 pay. Tickets are ¥20. Meals cost ¥8 per person, including five volunteers who get in free. How many paid tickets cover the ¥600 room and all meals?',
      '70 人接龙，40 人付款。场地费 600 元，票价 20 元，每人餐费 8 元。另有 5 名志愿者免费用餐。至少要卖多少张票才能回本？'],
    options:[50,53,54],unit:['tickets','张票'],
    ask:['Ask Grok how many tickets cover the venue and every meal. Check one fewer ticket. Did it include all five volunteers?',
      '问 Grok 最少卖几张票才能覆盖场地和所有人的餐费。再少卖一张试试，它算进 5 名志愿者的餐费了吗？'],
    proof:[['53 tickets','53 张票'],['54 tickets','54 张票']], results:[['−¥4','−4 元'],['+¥8','+8 元']],
    outcome:['54 paid tickets','54 张付费票'],
    why:['A ticket leaves ¥12 after food. The room and five extra meals cost ¥640. At 53 tickets you have ¥636. At 54 you have ¥648.',
      '一张票扣掉餐费后剩 12 元。场地和 5 份志愿者餐食共 640 元。卖 53 张剩 636 元，卖 54 张剩 648 元。'],
    change:['The room now costs ¥840. You still feed five volunteers. Can the 70 people who said yes cover the cost?','场地涨到 840 元，仍有 5 名志愿者。即使接龙的 70 人都买票，能回本吗？'],
    solution:['No. At 70 tickets you are ¥40 short. It takes 74 paid tickets.','不能。70 张票还亏 40 元，需要 74 张付费票。']
  },
  {
    name:['Discount','折扣'], title:['Is ¥5 off worth it?','便宜 5 元，值得吗？'],
    brief:['A club sells 20 notebooks at ¥40 each. Each costs ¥18. After a ¥5 price cut, how many sales would match or beat the original total margin?',
      '社团原来卖出 20 本笔记本，每本售价 40 元、成本 18 元。每本降价 5 元后，最少卖几本才能达到原来的总毛利？'],
    options:[20,25,26],unit:['books','本'],
    ask:['Ask Grok how many units make up for the discount. Check whether it kept sales revenue or total margin constant.',
      '请 Grok 算一算需要卖出多少本才能补回折扣。检查它维持不变的是销售额还是总毛利。'],
    proof:[['25 books','25 本'],['26 books','26 本']],results:[['¥425','425 元'],['¥442','442 元']],
    outcome:['26 sales, six more than before','26 本，比原来多 6 本'],
    why:['The original margin was 20 × ¥22 = ¥440. Each discounted sale now contributes ¥17. Selling 25 falls short by ¥15 and 26 clears the target by ¥2.',
      '原毛利是 20 × 22 = 440 元。降价后每本贡献 17 元。卖 25 本还差 15 元，卖 26 本多 2 元。'],
    change:['What if the discount is ¥22? Try selling 50 books. What would you need to change besides volume?','如果每本降价 22 元，卖到 50 本有用吗？除销量外还得改什么？'],
    solution:['Each sale now adds ¥0. You need a higher price or a lower cost to earn a positive margin.','每本毛利为零，卖得再多也无法回到原毛利。需要提高售价或降低成本。']
  },
  {
    name:['Planner','日程'],title:['How long did it take?','一共占了多久？'],
    brief:['Your commute runs from 08:00 to 09:00. A 30-minute lecture was due to start at 08:15 but starts 30 minutes late. How many minutes does your calendar actually cover?',
      '通勤从 08:00 到 09:00。原定 08:15 开始的 30 分钟课程推迟了 30 分钟。两件事合计实际占用多少分钟？'],
    options:[60,75,90],unit:['minutes','分钟'],
    ask:['Ask Grok to draw both intervals after the delay. Which minutes would a planner count twice if it simply added the durations?',
      '请 Grok 画出推迟后的两段时间。如果日程软件直接把时长相加，会重复计算哪几分钟？'],
    proof:[['Overlap','重叠时长'],['Time occupied','实际占用']],results:[['15 min','15 分钟'],['75 min','75 分钟']],
    outcome:['75 minutes','75 分钟'],
    why:['The lecture runs from 08:45 to 09:15. The commute ends at 09:00, so the two overlap for 15 minutes. Count 60 + 30 − 15.',
      '课程改到 08:45 至 09:15，通勤在 09:00 结束。重叠 15 分钟，只计一次，合计 60 + 30 − 15。'],
    change:['Suppose the lecture starts at 09:10 instead. Should a planner count the ten-minute gap?','如果改成 09:10 才开课，空出来的十分钟要算进去吗？'],
    solution:['No. The two activities occupy 90 minutes in total. The gap belongs to neither task.','不算。两项活动一共占 90 分钟，中间的空档不属于任何一项任务。']
  }
];
const get = id => document.getElementById(id);
const put = (id, text) => { get(id).textContent = text; };
const parts = location.hash.slice(1).split('/');
let topic = ['1','2','3'].includes(parts[0]) ? Number(parts[0])-1 : 0;
let lang = parts[1] === 'zh' ? 1 : 0;
const tr = (en,zh) => lang ? zh : en;
const loc = () => tr('en','zh');
const data = (n=topic) => campusCodes[(n+1)+'/'+loc()];
const slots=[120,240,240,120];
const votes=workshopTopics.map(()=>[0,0,0]);
let step=0, left=slots[0], finish=null;
function qr(n) {
  const [,size,path] = data(n);
  return '<svg viewBox="0 0 '+size+' '+size+'" role="img" aria-label="'+tr('Open experiment','打开实验')+' '+(n+1)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="#103b34" d="'+path+'"/></svg>';
}
function tick(){
  if (finish!==null) {
    left=Math.max(0,Math.ceil((finish-Date.now())/1000));
    if(!left) finish=null;
  }
  const digits=n=>String(n).padStart(2,'0');
  const stamp=digits(Math.floor(left/60))+':'+digits(left%60);
  if(get('counter').textContent!==stamp)put('counter',stamp);
  get('counter').classList.toggle('done',!left);
  const action=finish!==null ? tr('Pause','暂停') : !left ? tr('Restart','重新计时') : left===slots[step] ? tr('Start','开始') : tr('Resume','继续');
  if(get('timer').textContent!==action) put('timer',action);
}
function restart(){finish=null; left=slots[step];tick();}
get('timer').onclick=()=>{
  if(finish!==null){tick();finish=null;}
  else {if(!left)left=slots[step];finish=Date.now()+left*1000;}
  tick();
};
get('reset').onclick=restart;
setInterval(tick,250);
function updateCounts(){
  const rows=votes[topic],sum=rows.reduce((s,n)=>s+n,0);
  rows.forEach((n,j)=>{
    put('n'+j,n);
    get('less'+j).disabled=n===0;
  });
  put('total',tr('Count raised hands · '+sum+' votes','举手计票 · 共 '+sum+' 票'));
}
function buildPoll(item){
  get('content').innerHTML='<div class="poll">'+item.options.map((v,j)=>
    '<div><span>'+item.unit[lang]+'</span><strong>'+v+'</strong><section><button id="less'+j+'" aria-label="'+tr('Remove one vote for ','减少一票 ')+v+'">−</button><output class="n" id="n'+j+'"></output><button id="more'+j+'" aria-label="'+tr('Add one vote for ','增加一票 ')+v+'">+</button></section></div>').join('')+
    '</div><div class="note" id="total" aria-live="polite"></div>';
  item.options.forEach((v,j)=>{
    get('more'+j).onclick=()=>{votes[topic][j]++;updateCounts();};
    get('less'+j).onclick=()=>{votes[topic][j]=Math.max(0,votes[topic][j]-1);updateCounts();};
  });
  updateCounts();
}
function paper(){
  const blocks=workshopTopics.map((o,n)=>'<section><div><div class="id">0'+(n+1)+' / '+o.name[lang]+'</div><h2>'+o.title[lang]+'</h2><p>'+o.brief[lang]+'</p>'+
    '<div>'+tr('Mine','我的预测')+' <span class="blank"></span> '+tr('Partner','搭档')+' <span class="blank"></span> '+tr('Checked','验算后')+' <span class="blank"></span></div></div>'+
    '<a href="'+data(n)[0]+'">'+qr(n)+tr('Open challenge','扫码做题')+' ↗</a></section>').join('');
  get('paper').innerHTML='<header><b>Campus Lab</b><span>Gary Xia · Zhejiang Gongshang University</span></header><h1>'+tr('Two students. One decision.','两个人，一起做个决定。')+'</h1><p class="first">'+
    tr('Pick one challenge. Guess separately, compare with Grok and check by hand. Then change an input and swap roles.','任选一题。各自预测，再和 Grok 的回答比较，一起手算验证。改一个条件，交换角色再试一次。')+'</p>'+blocks+
    '<div class="bottom">'+tr('What changed your mind? Write one assumption your partner could test again.','哪个条件改变了你的判断？写下一条搭档可以再次检验的假设。')+'<br><br></div><footer><a href="https://xjw041102-dev.github.io/">xjw041102-dev.github.io</a><span>'+tr('12-minute pair exercise','12 分钟双人练习')+'</span></footer>';
}
function render(){
  document.documentElement.lang=tr('en','zh-CN');
  const item=workshopTopics[topic];
  const steps=[tr('Vote','投票'),tr('Ask Grok','提问'),tr('Check','验算'),tr('Remix','改条件')];
  get('modes').setAttribute('aria-label',tr('Experiments','实验'));
  get('modes').replaceChildren();
  workshopTopics.forEach((o,n)=>{
    const btn=document.createElement('button');
    btn.textContent='0'+(n+1)+' / '+o.name[lang];
    btn.setAttribute('aria-pressed',String(n===topic));
    btn.onclick=()=>{if(n!==topic){topic=n;step=0;restart();render();}};
    get('modes').appendChild(btn);
  });
  put('lang',tr('中文','English'));
  put('step','0'+(step+1)+' / 04  ·  '+steps[step]);
  put('duration',tr('12-minute workshop','12 分钟工作坊'));
  document.querySelectorAll('.progress i').forEach((e,n)=>e.classList.toggle('active',n<=step));
  put('title',[item.title[lang],tr('What does Grok predict?','Grok 怎么算？'),item.outcome[lang],tr('Change one assumption.','换一个条件。')][step]);
  put('brief',[item.brief[lang],item.ask[lang],item.why[lang],item.change[lang]][step]);
  const content=get('content');
  if(step===0)buildPoll(item);
  if(step===1)content.innerHTML='<div class="task">'+item.brief[lang]+'</div><div class="note">'+tr('One partner copies the prompt from the lab. The other checks the numbers by hand.','一人从实验页复制问题给 Grok，另一人独立手算。')+'</div>';
  if(step===2)content.innerHTML='<div class="proof">'+item.proof.map((s,k)=>'<div>'+s[lang]+'<strong>'+item.results[k][lang]+'</strong></div>').join('')+'</div><div class="note">'+tr('Which assumption accounted for the difference?','你们的结果相差在哪里？')+'</div>';
  if(step===3)content.innerHTML='<details class="task"><summary>'+tr('Reveal the answer','展开答案')+'</summary><p>'+item.solution[lang]+'</p></details><div class="note">'+tr('Swap roles. Which number would your own team change first?','交换角色。带回你们的团队，最想先改哪个数字？')+'</div>';
  if(step===3&&topic===0){
    const a=document.createElement('a')
    a.href='ticket.html#'+loc()
    a.textContent=tr('Use the budget with your own club ↗','用自己的社团预算再算一遍 ↗')
    content.append(a)
  }
  get('prev').disabled=step===0;
  get('prev').setAttribute('aria-label',tr('Previous step','上一步'));
  get('reset').setAttribute('aria-label',tr('Reset timer','计时复位'));
  put('next',step===3?tr('Back to vote','回到投票'):steps[step+1]+' →');
  put('scan',tr('Scan to play','扫码做题'));
  const [url]=data();
  get('code').innerHTML=qr(topic);get('code').href=url;
  get('open').href=url; put('open',tr('Student view ↗','学生页 ↗'));
  get('link').value=url;get('link').hidden=true;
  put('copy',tr('Copy link','复制链接'));
  put('join',step===3?tr('Want to share feedback? Open Feedback at the bottom of the student page and copy your note to the host.','想反馈的话，在学生页底部展开“课后反馈”，复制后自行发给主持人。'):tr('Pair up. Predict first, then compare. No account needed for the lab.','两人一组，先各自预测，再对照结果。实验页无需注册。'));
  put('local',tr('Vote totals stay in this tab until you reload.','票数仅在当前页面保留，刷新后归零。'));
  put('export',tr('Download votes','下载票数'));get('export').disabled=!votes.flat().some(Boolean);
  put('print',tr('Print worksheet','打印练习单'));
  document.title='Campus Lab · '+item.name[lang]+' · '+tr('Workshop','工作坊');
  const nextHash='#'+(topic+1)+'/'+loc();
  if(location.hash!==nextHash)history.replaceState(null,'',nextHash);
  paper();tick();
}
get('content').addEventListener('click',()=>{get('export').disabled=!votes.flat().some(Boolean);});
get('prev').onclick=()=>{step=Math.max(0,step-1);restart();render();};
get('next').onclick=()=>{step=(step+1)%4;restart();render();};
get('lang').onclick=()=>{lang=1-lang;render();};
get('copy').onclick=async()=>{
  const url=data()[0];
  try{await navigator.clipboard.writeText(url);if(url===data()[0])put('copy',tr('Copied ✓','已复制 ✓'));}
  catch{get('link').hidden=false;get('link').select();}
};
get('export').onclick=()=>{
  const lines=[tr('Challenge,Prediction,Votes','实验,预测值,票数')];
  votes.forEach((row,n)=>{
    if(!row.some(Boolean))return;
    row.forEach((count,k)=>lines.push([workshopTopics[n].name[lang],workshopTopics[n].options[k],count].join(',')));
  });
  if(lines.length===1)return;
  const file=new Blob(['\uFEFF'+lines.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Campus-Lab-votes.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
get('print').onclick=()=>window.print();
window.addEventListener('hashchange',()=>{
  const [n,code]=location.hash.slice(1).split('/');
  const next=['1','2','3'].includes(n)?Number(n)-1:0;
  if (topic!==next) {topic=next;step=0;restart();}
  lang=code==='zh'?1:0;
  render();
});
render();

