const get=id=>document.getElementById(id), write=(id,v)=>get(id).textContent=v
const seats=Array.from({length:70},()=>get('seats').appendChild(document.createElement('i')))
const options=[...document.querySelectorAll('[data-vote]')]
let language=0
const tr=(a,b)=>language?b:a
function venue(vote){
  const n=+get('sold').value,helpers=get('crew').checked?5:0,net=n*12-600-8*helpers,min=Math.ceil((600+8*helpers)/12)
  seats.forEach((x,j)=>x.classList.toggle('paid',j<n))
  write('count',n+' / 70')
  write('basis',helpers?'With volunteers':'Base case')
  write('balance',(net<0?'−':net>0?'+':'')+'¥'+Math.abs(net))
  get('balance').style.color=net<0?'#ffbe98':'#dafa83'
  write('need',n<min?(min-n)+' more '+(n===min-1?'ticket':'tickets')+' needed':net===0?'Break-even':'Costs covered')
  write('rule',n+' × ¥12 − ¥600'+(helpers?' − ¥40':''))
  get('sold').style.setProperty('--sold',100*n/70+'%')
  get('sold').setAttribute('aria-valuetext',n+' paid tickets')
  get('continueLab').href='lab.html#1/'+n+',600,'+helpers+'/'+tr('en','zh')
  options.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.vote===vote)))
  const feedback={
    50:'¥40 short. The tickets cover the room and 50 meals. Who pays for the volunteers?',
    53:'Just ¥4 short. One more ticket brings in ¥20 and costs ¥8 for dinner.',
    54:'Exactly. At 53 you lose ¥4. Ticket 54 adds ¥12 after dinner, leaving ¥8.'
  }
  write('explainVote',feedback[vote]||'')
  get('afterVote').hidden=!feedback[vote]
}
get('restore').onclick=()=>{get('sold').value=40;get('crew').checked=false;venue()}
get('sold').oninput=get('crew').onchange=()=>venue()
options.forEach(b=>b.onclick=()=>{
  get('crew').checked=true
  get('sold').value=b.dataset.vote
  venue(+b.dataset.vote)
})
venue()

const plans=[
  {
    tool:'Grok Chat',seats:24,minutes:60,cost:140,
    title:['Should the club sign the contract?','社团现在该签场地合同吗？'],
    plan:['I’d ask a club treasurer to take a vote. One partner checks the meals by hand. The other asks Grok to challenge their count. Then they swap budgets and try to break the other team’s estimate.','我想请一位社团财务负责人主持投票。一人手算餐费，另一人让 Grok 挑出遗漏，再交换两组预算，找出会让对方亏钱的条件。'],
    invite:['A club treasurer and first-year mentors. No coding experience needed.','邀请社团财务负责人和新生班助，零编程基础也能参加。'],
    flow:['5 min to vote, 10 to question Grok, 15 to test attendance, 15 to add volunteers, 10 for a team swap and 5 to make the booking call.','5 分钟投票，10 分钟提问，15 分钟试算到场人数，15 分钟加入志愿者，10 分钟交换验算，5 分钟决定是否签约。'],
    test:['Can 9 of 12 pairs explain the jump from 53 to 54? I’d ask a week later who ran the numbers for another event.','目标是 12 组中有 9 组能解释为什么 53 张不够而 54 张可以。一周后再问谁用它算过别的活动。'],
    take:['Take the calculator back to your club.','带一份预算工具回社团。'],
    line:['Enter your costs, check the seat limit and save a working copy for offline use.','换成自己的成本，检查座位够不够，保存后即可离线使用。'],
    link:['Open club budget ↗','打开社团预算 ↗']
  },{
    tool:'Grok Build',seats:20,minutes:75,cost:150,
    title:['How many extra sales make a discount worth it?','降价以后要多卖几本？'],
    plan:['I’d invite a student seller to bring a pricing problem. Teams would sketch a calculator, build it with Grok Build and let a rival team choose a price that makes a profit impossible.','邀请校园卖家带来一个定价问题。各组先画草图，再用 Grok Build 做个计算器，最后让另一组找出卖多少都无法赚钱的价格。'],
    invite:['Student sellers, an e-commerce club and former competition teammates. Four roles per team, including a tester and a presenter.','邀请校园卖家、电商社团和比赛队友，每组分为定价、搭建、测试和讲解四个角色。'],
    flow:['10 min to predict, 15 to model margins, 20 to build, 15 to test a zero margin, 10 for peer review and 5 for demos.','10 分钟预测，15 分钟试算毛利，20 分钟搭建，15 分钟测零毛利，10 分钟交叉测试，5 分钟演示。'],
    test:['Can 4 of 5 teams justify 26 sales after a ¥5 cut? Can 3 explain why a ¥22 cut makes the target impossible?','目标是 5 组中 4 组能算出降价 5 元后要卖 26 本，3 组能解释为什么降价 22 元后无解。'],
    take:['Give another team your price test.','把定价题交给另一组。'],
    line:['Set the discount to ¥22. Copy the challenge link and ask a partner to try it.','把降价设为 22 元，复制挑战链接，请搭档试一试。'],
    link:['Try a zero margin ↗','试试零毛利 ↗']
  },{
    tool:'Grok Bot',seats:16,minutes:60,cost:100,
    title:['Can a teammate reproduce your bug?','别人能复现你找到的问题吗？'],
    plan:['I’d show Grok Bot testing my planner, then pair a first-year student with a tech club member. Each pair writes a tricky schedule and hands the inputs to a different team.','先放 Grok Bot 测试我日程工具的录屏，再让新生与技术社团成员搭档，设计一组容易算错的日程，只把输入交给另一组复测。'],
    invite:['First-year classes and a tech club. Everyone works with sample schedules.','邀请新生班级和技术社团，全部使用示例日程。'],
    flow:['10 min for a demo, 15 to design edge cases, 15 to test schedules, 15 to reproduce a partner’s finding and 5 to vote.','10 分钟演示，15 分钟设计边界情况，15 分钟测试，15 分钟交换复现，5 分钟投票。'],
    test:['Can 6 of 8 pairs write a case another team can repeat? I’d save the exact inputs and compare the expected and observed minutes.','目标是 8 组中 6 组写出能被其他组复现的用例，保留输入并对照预期与实际分钟数。'],
    take:['Watch a second run with the same inputs.','看看相同输入的第二轮实测。'],
    line:['Compare the date before saving with the list after a refresh.','对照保存前的日期和刷新后的计划页。'],
    link:['Watch the retest ↓','查看复测 ↓']
  }
]
let selectedPlan=0
const tabs=[...document.querySelectorAll('[data-plan]')]
function renderPlan(){
  const p=plans[selectedPlan],loc=tr('en','zh'),s=selectedPlan+1
  get('campus').lang=tr('en','zh-CN')
  get('programLang').lang=tr('zh-CN','en')
  write('programLang',tr('中文','English'))
  get('campus').querySelector('small').textContent=tr('Campus Lab  /  Workshop proposal','校园实验室  /  活动提案')
  write('labTitle',tr('A lunch break at ZJSU.','浙商大的一次午休。'))
  write('labIntro',tr('I’d invite first-years I’ve mentored and my former robotics teammates to Jinshagang Dining Hall. Students could come solo. I’d pair them up over lunch to solve a club problem.','我想约带过的新生和机器人项目队友在金沙港餐厅见面。一个人来也行，现场组队，一起解决社团正遇到的问题。'))
  tabs.forEach((b,j)=>{
    b.setAttribute('aria-pressed',String(j===selectedPlan))
    b.children[1].textContent=tr(['Book a venue','Test a discount','Catch a time bug'][j],['社团订场','降价试算','日程找错'][j])
  })
  write('tool',p.tool)
  write('size',tr('Proposed for '+p.seats+' students · '+p.minutes+' min · ¥'+p.cost,p.seats+' 个名额 · '+p.minutes+' 分钟 · 预算 '+p.cost+' 元'))
  write('mission',p.title[language]);write('sessionPlan',p.plan[language])
  write('present',tr('Host the 12-minute round ↗','主持 12 分钟练习 ↗'))
  get('present').href='host.html#'+s+'/'+loc
  write('student',tr('Student view ↗','学生页 ↗'))
  get('student').href='lab.html#'+s+'/'+['40,600,0','20,5,30','15,30,60'][selectedPlan]+'/'+loc
  write('seePlan',tr('Full session plan','完整活动方案'))
  const dl=get('steps')
  dl.replaceChildren()
  for(const [title,details] of [[tr('Who I’d invite','拟邀请'),p.invite],[tr('In the room','流程'),p.flow],[tr('What I’d measure','目标'),p.test]]){
    const dt=document.createElement('dt'),dd=document.createElement('dd')
    dt.textContent=title;dd.textContent=details[language]
    dl.append(dt,dd)
  }
  write('promptName',p.tool+tr(' starter prompt',' 练习提示词'))
  get('startHere').value=[
    tr('Plan a student event. The room costs ¥600. Each paid ticket brings in ¥20. All paying guests and five extra volunteers eat a meal at ¥8 each. So far 70 are interested, but only 40 have paid. Can we book now if the event must pay for itself? Find the minimum number of paid tickets and check one fewer.','社团订场需要 600 元。每张付费票 20 元，每人餐费 8 元，付费观众和另 5 名免费志愿者都要吃饭。70 人接龙，40 人已付款。只考虑收支平衡，现在能订场吗？算出最少卖几张票，并少卖一张验算。'),
    tr('Build a single offline HTML calculator for a campus notebook seller. Start with 20 sales at ¥40 and a cost of ¥18 per book. Add a slider for a price cut, starting at ¥5. Show the fewest sales needed to preserve total gross profit. Handle zero or negative unit profit. Include two test cases.','为校园笔记本卖家制作单文件离线网页计算器。原价 40 元、成本 18 元、原销量 20 本。用滑块调节降价幅度，默认降 5 元，算出维持原总毛利至少要卖几本。处理单本毛利等于或小于零的情况，附两组测试。'),
    tr('In a clean browser, use only the demo at https://xjw041102-dev.github.io/lab.html#3/15,30,60/en. A 30-minute lecture starts 15 minutes into a 60-minute commute. Predict the occupied minutes if it starts 30 minutes late. Check the answer on the page. Repeat with a gap between the events. Record your inputs, expected and actual times. Do not send anything or access accounts.','在空白浏览器中仅访问 https://xjw041102-dev.github.io/lab.html#3/15,30,60/zh 。通勤 60 分钟，出发 15 分钟后开始的课程长 30 分钟。预测课程推迟 30 分钟后的总占用时间并在页面核验。再验证一个中间有空档的例子。记录输入、预期和实际值，不发消息，不使用任何账号。')
  ][selectedPlan]
  write('copyStart',tr('Copy prompt','复制问题'))
  write('copied','')
  write('takeTitle',p.take[language]);write('takeBody',p.line[language]);write('takeLink',p.link[language])
  get('takeLink').href=['ticket.html#'+loc,'lab.html#2/20,22,50/'+loc,'#retest'+tr('','-zh')][selectedPlan]
  write('continueLab',tr('Continue with my ticket numbers ↗','带着我的票数继续算 ↗'))
  get('continueLab').hidden=selectedPlan!==0
  write('nextWeek',tr('A week later I’d ask what the group reused. With permission, I’d send the Grok team a prompt that tripped someone up and a way to reproduce it.','一周后，我会问同学复用了什么、使用 Grok 时哪一步没看懂。得到许可后，再把具体例子反馈给产品团队。'))
  get('continueLab').href=get('continueLab').getAttribute('href').replace(/(en|zh)$/,loc)
}
tabs.forEach((b,j)=>b.onclick=()=>{selectedPlan=j;renderPlan()})
get('programLang').onclick=()=>{language=1-language;renderPlan()}
renderPlan()
get('copyStart').onclick=async()=>{
  const draft=get('startHere').value
  try{
    await navigator.clipboard.writeText(draft)
    if(draft===get('startHere').value)write('copied',tr('Copied','已复制'))
  }catch{
    get('startHere').select()
    write('copied',tr('Select Copy','请手动复制'))
  }
}
const items=[
 ['One hour, two activities','A 60-minute commute starts at 8. You listen to a 30-minute lecture. Move its start time.','Lecture starts at',90,15,'comprehensive-plan/tree/149ddde9c692e615d52e6709c53581805c8478fe'],
 ['What can I spend today?','You set aside ¥900 for ten days. Adjust what you have already spent with three days left.','Spent',1200,600,'youshu-finance'],
 ['When should I follow up?','You promised a classmate a prototype on March 1. Today is March 8. Set a reminder interval.','Remind me after',21,7,'relationship-notebook']
]
const param=get('param'),buttons=[...get('modes').children]
function pick(j){
 buttons.forEach((b,i)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})
 let [name,story,label,max,n,repo]=items[j];write('case',name);write('story',story)
 get('code').href='https://github.com/xjw041102-dev/'+repo
 get('code').textContent=j===0?'Planner v0.3.1 source ↗':'See the source ↗'
 param.max=max;param.min=j===2?1:0;param.value=n;param.step=j===1?15:1
 param.oninput=()=>{
 let x=+param.value,o=Math.max(0,Math.min(30,60-x)),left=900-x
 write('label',label+' '+[Math.floor((480+x)/60)+':'+String(x%60).padStart(2,'0'),'¥'+x,x+(x===1?' day':' days')][j])
 write('measure',[(90-o)+' minutes',left<0?'¥'+(-left)+' over':'¥'+left/3+' / day','March '+(1+x)][j])
 write('reason',[o+' shared minutes. Both tasks count. Shared time counts once.',left<0?'The three-day allowance is gone.':'¥'+left+' remaining across three days.',x===7?'Due today.':Math.abs(x-7)+(Math.abs(x-7)===1?' day':' days')+(x<7?' overdue.':' to go.')][j])
 const bar=document.createElement('i');bar.style.width=100*[ (90-o)/90,Math.max(0,left)/900,x/21 ][j]+'%';get('gauge').replaceChildren(bar)
 };param.oninput()
}
buttons.forEach((b,j)=>b.onclick=()=>pick(j));pick(0)
