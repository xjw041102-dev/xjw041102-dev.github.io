(() => {
  const el = id => document.getElementById(id)
  const range = el('distance'), presets = [...document.querySelectorAll('[data-cm]')]
  let busy = false, chinese = false
  const t = (en, zh) => chinese ? zh : en
  const text = (id, en, zh) => { el(id).textContent = t(en, zh) }
  function paint() {
    const d = Number(range.value), alert = d < 25
    const x = 100 + 2.8 * d, dy = 3 + d * 0.12
    el('reading').value = d + t(' cm', ' 厘米')
    range.setAttribute('aria-valuetext', el('reading').value)
    el('beam').setAttribute('d', 'M100 52L'+x+' '+(52-dy)+'v'+(2*dy)+'Z')
    el('ray').setAttribute('d', 'M100 52H'+x)
    el('obstacle').setAttribute('transform', 'translate('+x+' 0)')
    el('robot').classList.toggle('alert', alert)
    el('queued').setAttribute('aria-pressed', String(!busy))
    el('running').setAttribute('aria-pressed', String(busy))
    presets.forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset.cm) === d)))
    const chat = [t('Answer the child','回答孩子的问题'),1]
    const sensor = [alert ? t('Log a distance alert','记录距离预警') : t('Read the sensor','读取常规数据'), alert ? 0 : 3]
    const order = alert && !busy ? [sensor,chat] : [chat,sensor]
    order.forEach(([label,priority], idx) => {
      const row = el(idx ? 'last':'first')
      const tag = document.createElement('span')
      tag.textContent = 'P' + priority
      row.replaceChildren(label,tag)
      row.classList.toggle('urgent',priority === 0)
    })
    if (!alert) text('takeaway','At 25 cm or farther, the sensor reading is routine. The story goes first.','距离达到 25 厘米时，传感器只做常规记录。故事排在前面。')
    else if (busy) text('takeaway','The alert has top priority, but the story has started. The alert waits until the reply finishes.','预警的优先级最高，但回答已经开始。程序要等回答结束才能记录预警。')
    else text('takeaway','Below 25 cm, the alert jumps ahead of the waiting story. Now start the chat first.','不足 25 厘米，预警会排到故事前面。再看看对话已经开始时会怎样。')
  }
  function render() {
    el('robot').lang = t('en','zh-CN')
    el('robotLang').lang = t('zh-CN','en')
    text('robotLang','中文','English')
    text('robotTag','Personal project / Companion robot simulator','个人项目 / 陪伴机器人模拟器')
    text('robotTitle','Can a robot interrupt itself?','机器人能打断自己吗？')
    text('sensorLabel','Distance to obstacle','障碍物距离')
    text('robotIntro','A child asks for a story. A sensor reading arrives a moment later. Which task goes first?','孩子想听故事，随后传感器上报了距离。机器人先处理哪一件事？')
    el('queued').parentNode.setAttribute('aria-label',t('Chat status','对话状态'))
    text('queued','Chat waiting','对话排队中')
    text('running','Chat in progress','对话已开始')
    text('context','Software simulation · P0 is highest. Alerts only log an event.','软件模拟 · P0 优先级最高。预警只做记录，不控制硬件。')
    text('csvLink','218 test cases ↓ CSV','下载 218 组测试数据 ↓ CSV')
    paint()
  }
  range.addEventListener('input',paint)
  presets.forEach(btn => btn.onclick = () => { range.value = btn.dataset.cm; paint() })
  el('queued').onclick = () => { busy = false; paint() }
  el('running').onclick = () => { busy = true; paint() }
  el('robotLang').onclick = () => { chinese = !chinese; render() }
  render()
})()

;(() => {
  const film = document.getElementById('plannerFilm')
  const points = [...document.querySelectorAll('#budget [data-frame]')]
  const caption = document.getElementById('filmCaption')
  const intro = caption.textContent
  const lens = document.getElementById('taskDetail')
  const context = lens.getContext('2d')
  const poster = new Image()
  const steps = [
    'Grok Bot types “Submit the budget by 15:00 today.” Watch the deadline field.',
    'Grok Bot drops “today” and starts with the time. The deadline stays at 15:00.',
    'Grok Bot changes “today” to “tomorrow.” The date field switches to December 29.'
  ]
  // Follow the input field or the saved rows in the original 1280 × 800 recording.
  function crop(source, t) {
    let y = 358
    if (t >= 8.72 && t < 12.2) y = 427
    if (t >= 14.6 && t < 18.52) y = 491
    if (t >= 18.52 && t < 20.96) y = 392
    if (context) context.drawImage(source, 322, y, lens.width, lens.height, 0, 0, lens.width, lens.height)
  }
  poster.onload = () => { if (!film.currentTime && film.paused) crop(poster, 23) }
  poster.src = film.poster

  const cnInput = ['Grok Bot 输入“今天 15:00 前提交预算”。留意截止时间栏。','这次去掉“今天”，截止时间仍然是 15:00。','把“今天”换成“明天”，日期自动变成 12 月 29 日。']
  const cnResult = ['第一条任务里出现了两个 15:00，分别在截止栏和标题中。','15:00 放在开头，标题只剩“提交预算”。','页面切换到 12 月 29 日，标题里又出现了 15:00。','刷新后回到 12 月 28 日，两个标题依然不同。']
  film.addEventListener('planner-locale',()=>update())
  function update(t = film.currentTime) {
    const active = points.filter(point => Number(point.dataset.start) <= t).pop()
    const typing = steps[points.indexOf(active)]
    let text = active ? active.dataset.text : intro
    if (typing && t < Number(active.dataset.result)) text = typing
    if (document.getElementById('replay').lang==='zh-CN') {
      text = !active ? '看 Grok Bot 用三种写法添加同一条预算任务。' : typing && t < Number(active.dataset.result) ? cnInput[points.indexOf(active)] : cnResult[points.indexOf(active)]
    }
    if (text !== caption.textContent) caption.textContent = text
    for (const point of points) {
      const selected = String(point === active)
      if (point.getAttribute('aria-pressed') !== selected) point.setAttribute('aria-pressed',selected)
    }
    if (!film.seeking && film.readyState >= 2) crop(film,t)
  }
  points.forEach(point => point.addEventListener('click', () => {
    film.pause()
    if (film.readyState === 0) film.preload = 'auto'
    film.currentTime = Number(point.dataset.frame)
    update()
  }))
  film.addEventListener('seeked', () => update())
  film.addEventListener('pause', () => update())
  if (film.requestVideoFrameCallback) {
    const paint = (_, frame) => {
      update(frame.mediaTime)
      film.requestVideoFrameCallback(paint)
    }
    film.addEventListener('play', () => film.requestVideoFrameCallback(paint), {once:true})
  } else {
    film.addEventListener('timeupdate', () => update())
  }
})()

;(() => {
  const section=document.getElementById('replay')
  const find=id=>document.getElementById(id)
  const all=sel=>[...section.querySelectorAll(sel)]
  const english=new Map(all('[data-zh]').map(el=>[el,el.textContent]))
  const labels=new Map(all('[data-zh-label]').map(el=>[el,el.getAttribute('aria-label')]))
  const clip=find('nightFilm'), budgetFilm=find('plannerFilm')
  const moments=all('.nightMoments button'), stages=all('#trace button')
  const captions=[[0,"Grok Bot starts with an empty list for Wednesday, December 30.","Grok Bot 从 12 月 30 日周三的空白计划开始。",-1],[2.4,"First, the club needs the poster by 01:59 tomorrow.","先输入“明天 01:59 前上传海报”。",0],[8,"The 01:59 task stays on Wednesday’s list. The label 次日 means “next day.”","01:59 留在周三，截止栏标明“次日”。",0],[11.2,"Grok Bot changes only the time, from 01:59 to 02:01.","只把截止时间从 01:59 改为 02:01。",1],[16.8,"Moving the deadline by two minutes puts the task on Thursday’s list, December 31.","相差两分钟，计划页切到了 12 月 31 日周四。",1],[19.24,"Grok Bot returns to Wednesday to test 02:00.","回到周三，准备测试 02:00。",1],[20.08,"Now Grok Bot tests the minute in between, exactly 02:00.","最后试两者中间的那一分钟，正好 02:00。",2],[25.68,"02:00 joins 01:59 on Wednesday’s list. Both deadlines are on Thursday.","02:00 和 01:59 都在周三的计划里，实际截止日期都是周四。",2],[28.12,"After a reload, Wednesday still shows 01:59 and 02:00.","刷新后，周三的计划里仍有 01:59 和 02:00。",3],[31.96,"Thursday shows one task at 02:01. All three entries survived the reload.","周四只有 02:01 这一条。刷新后，三条任务都保留了。",4]]
  const prompts={"en":"In a fresh, isolated browser on your cloud computer, run the public v0.3.1 release of https://github.com/xjw041102-dev/comprehensive-plan in the Shanghai time zone. Use only the original UI, with no personal accounts, private data or changes to the code. Verify commit 149ddde9c692e615d52e6709c53581805c8478fe before you start. Stop if it differs. Don’t infer results from the source.\nStarting from today’s list each time, enter these three sample tasks in order and click + after each one.\n明天 01:59 前上传海报\n明天 02:01 前上传海报\n明天 02:00 前上传海报\nRecord the proposed date, the deadline label and which list opens. Refresh, then show both lists with their dates. Return one continuous screen recording and a short report of what you observed. Don’t upload an actual poster, sync data, or publish anything.","zh":"请做一次独立的校园产品实测，并把实拍录屏作为附件发给我。只用你自己的云电脑、全新临时目录和空白浏览器。不要连接我的电脑、浏览器、账号、同步服务或私人文件。仅从 https://github.com/xjw041102-dev/comprehensive-plan 取公开版 v0.3.1，使用原版启动器，时区设为上海。不改源码或仓库，不发布。只操作网页可见控件，可以用 Playwright，不能注入页面、伪造时间或直接写存储。\n场景：校园社团深夜交海报。先别读源码猜答案。在同一个空白会话，跳过引导，从今日任务页开始录屏。按顺序逐字输入“明天 01:59 前上传海报”“明天 02:01 前上传海报”“明天 02:00 前上传海报”，每次核对预填日期和截止时间，停一秒，点＋，让结果停留两秒。每次添加前先回到今天。刷新后在镜头里依次看今天和明天，每页停三秒，确保拍到页首日期与任务行。仅添加这三条样例，不实际提交任何海报。不要预设结果，若有意外请按实报告。\n请直接在这里附上 campus-night.mp4（单段连续真实操作，约30–45秒，1280×800，中文清楚，H.264 静音，只有应用画面，无旁白、无字幕、无拼接）以及一段简短文字，写明版本提交号、三条实际输入、实际计划页日期与截止标签、刷新后两页结果、关键时间点和视频 SHA-256。遇到障碍如实告诉我，别用模拟画面。"}
  const again="请做一次独立的校园产品实测，并把实拍录屏作为附件发给我。只用你自己的云电脑、全新临时目录和空白浏览器。不要连接我的电脑、浏览器、账号、同步服务或私人文件。仅从 https://github.com/xjw041102-dev/comprehensive-plan 取公开版 v0.3.1，使用原版启动器，时区设为上海。不改源码或仓库，不发布。只操作网页可见控件，可以用 Playwright，不能注入页面、伪造时间或直接写存储。\n场景：校园社团深夜交海报。先别读源码猜答案。在同一个空白会话，跳过引导，从今日任务页开始录屏。按顺序逐字输入“明天 01:59 前上传海报”“明天 02:01 前上传海报”“明天 02:00 前上传海报”，每次核对预填日期和截止时间，停一秒，点＋，让结果停留两秒。每次添加前先回到今天。刷新后在镜头里依次看今天和明天，每页停三秒，确保拍到页首日期与任务行。仅添加这三条样例，不实际提交任何海报。不要预设结果，若有意外请按实报告。\n请直接在这里附上 campus-night.mp4（单段连续真实操作，约30–45秒，1280×800，中文清楚，H.264 静音，只有应用画面，无旁白、无字幕、无拼接）以及一段简短文字，写明版本提交号、三条实际输入、实际计划页日期与截止标签、刷新后两页结果、关键时间点和视频 SHA-256。遇到障碍如实告诉我，别用模拟画面。\n本次只复测旧版，开始前请比对 v0.3.1 的完整提交号必须为 149ddde9c692e615d52e6709c53581805c8478fe。不一致就停止，不要使用 main、新版或其他仓库。请从零运行，附件改名为 campus-night-retest.mp4，以便与原片区分。请把每次点击＋之前界面预填的日期和截止时间也写在同一条回复里。"
  const reels=[
    {src:'campus-night',start:[0,2.44,8,11.2,16.8,19.24,20.08,25.68,28.12,31.96],duration:36.72,
      frames:[9,18,26,30,34],forms:[7.2,15.98,24.97]},
    {src:'campus-night-retest',start:[0,1.72,7.08,9.96,15.32,17.44,18.2,23.56,25.72,29.48],duration:33.52,
      frames:[8,16,24,27,31],forms:[6.32,14.65,22.86]}
  ]
  const times=['01:59','02:01','02:00']
  let chinese=false, budget=false, run=0, guess='',useWord=true,prototype=false
  const l=(en,zh)=>chinese?zh:en
  function say(id,en,zh){
    const el=find(id), value=l(en,zh)
    if(el.textContent!==value)el.textContent=value
  }
  function pressed(el,on){
    if(el.getAttribute('aria-pressed')!==String(on)) el.setAttribute('aria-pressed',String(on))
  }
  const activePrompt=()=>chinese?(run?again:prompts.zh):prompts.en
  const two=n=>String(n).padStart(2,'0')
  const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
  const clock=n=>two(Math.floor(n/60))+':'+two(n%60)
  function calendar(date,offset=0){
    const d=new Date(Date.parse(date)+offset*86400000)
    return d.toLocaleDateString(chinese?'zh-CN':'en-US',{month:'short',day:'numeric',weekday:'short',timeZone:'UTC'})
  }
  function preview(){
    const time=find('tryTime').value
    say('tryHeadline',budget?'Change the wording':'Move the deadline',budget?'换个说法试试':'改一分钟试试')
    say('tuneLabel',budget?'Start with “today”':'Calendar day',budget?'用“今天”开头':'截止日期')
    say('tryDateWord',budget?(useWord?'✓ Today':'Time first'):(useWord?'Tomorrow ⇄':'Today ⇄'),budget?(useWord?'✓ 今天':'时间开头'):(useWord?'明天 ⇄':'今天 ⇄'))
    find('tryDateWord').setAttribute('aria-label',budget?l('Start with today','用今天开头'):l('Due tomorrow','明天截止'))
    pressed(find('tryDateWord'),useWord)
    pressed(find('actualView'),!prototype)
    pressed(find('ideaView'),prototype)
    say('tryReadout','Your input','你的输入')
    find('tryEnglish').hidden=chinese||!time
    find('showMatch').hidden=budget||!useWord||!times.includes(time)
    say('showMatch','See '+time+' in the recording ↑','看 '+time+' 的录屏 ↑')
    find('displayWhy').hidden=!prototype||!time
    find('tryTitle').lang=chinese||!prototype?'zh-CN':'en'
    if(!time){
      say('tryLine','Choose a time','请选择一个时间')
      for(const id of ['tryPlan','tryDue','tryTitle']) find(id).textContent='—'
      return
    }
    const current=budget?'2026-12-28':'2026-12-30'
    const phrase=budget?(useWord?'今天 ':'')+time+' 前提交预算':(useWord?'明天 ':'今天 ')+time+' 前上传海报'
    const out=window.plannerPreview(phrase,current)
    const delta=Math.round((Date.parse(out.day)-Date.parse(current))/86400000)
    const due=delta+Number(out.clock.startsWith('次日 '))
    const day=offset=>[l('Yesterday','昨天'),l('Today','今天'),l('Tomorrow','明天'),l('In two days','后天')][offset+1]
    find('tryLine').textContent=phrase
    find('tryEnglish').textContent=budget
      ? (useWord?'Today, submit the budget by '+time+'.':'By '+time+', submit the budget.')
      : 'Upload the poster by '+time+(useWord?' tomorrow.':' today.')
    const viewDay=n=>prototype?calendar(current,n):day(n)
    find('tryPlan').textContent=out.check?'—':viewDay(delta)
    find('tryDue').textContent=out.check?'—':viewDay(due)+' '+out.time
    find('tryTitle').textContent=prototype?(budget?l('Submit the budget','提交预算'):l('Upload the poster','上传海报')):out.title
    if(!prototype&&!chinese&&out.title==='提交预算')find('tryTitle').textContent+=' · Submit the budget'
    if(budget) say('displayWhy','I’d keep the time in one place, whichever word comes first.','无论时间写在句首还是句中，我都只在截止栏显示一次。')
    else say('displayWhy','“Tomorrow” changes meaning overnight. I’d keep the same list and show the calendar date next to the deadline.','过了一夜，“明天”就变了。我会保留原来的计划归属，把明确日期放在截止时间旁。')
  }
  function resetParser(){
    useWord=true
    prototype=false
    find('tryTime').value=budget?'15:00':'01:59'
    preview()
  }
  for(const [id,step] of [['beforeMin',-1],['afterMin',1]])find(id).onclick=()=>{
    const t=find('tryTime')
    t.value=clock((minutes(t.value||(budget?'15:00':'01:59'))+1440+step)%1440)
    preview()
  }
  find('tryTime').oninput=preview
  find('tryDateWord').onclick=()=>{useWord=!useWord;preview()}
  find('resetParser').onclick=resetParser
  find('ideaView').onclick=()=>{prototype=true;preview()}
  find('actualView').onclick=()=>{prototype=false;preview()}

  const lens=find('nightCrop'), context=lens.getContext('2d')
  let zoom=false, task=2, phase=1, pending=null, rendered=''
  const reel=()=>reels[run]
  function highlight(t){
    const stamps=reel().start
    let i=0
    while(i+1<stamps.length && t+.015>=stamps[i+1])i++
    return i
  }
  function magnify(i){
    if(!zoom||!context||clip.seeking||clip.readyState<2||pending!==null)return
    const thursday=i===4||i===9
    const entry=i===1||i===3||i===6
    const y=thursday?401:i===3||i===6?427:362
    const label=entry?l('Input field','输入框'):thursday?l('Thursday · Dec 31','12 月 31 日 周四'):l('Wednesday · Dec 30','12 月 30 日 周三')
    const title=label+l('  /  Close-up','  /  任务特写')
    if(find('nightLensLabel').textContent!==title)find('nightLensLabel').textContent=title
    context.drawImage(clip,322,y,lens.width,lens.height,0,0,lens.width,lens.height)
    lens.parentElement.hidden=false
  }
  function annotate(){
    const t=pending??clip.currentTime
    const i=highlight(t)
    const cue=captions[i]
    const selected=cue[3]
    if(selected>=0&&selected<3&&i!==5)task=selected
    if(i===5)task=2
    if(selected===3&&task===1)task=2
    if(selected===4)task=1
    phase=i>=8?2:([1,3,6].includes(i)?0:1)
    let text=cue[chinese?2:1]
    if(phase===0&&t>=reel().forms[task]-.35){
      const date=task===1?'31':'30'
      text=l('Before saving, the form shows Dec '+date+' and '+times[task]+'.','点「＋」前，日期预填为 12 月 '+date+' 日，截止时间是 '+times[task]+'。')
    }
    if(find('nightCue').textContent!==text)find('nightCue').textContent=text
    moments.forEach((b,k)=>pressed(b,k===selected))
    stages.forEach((b,k)=>pressed(b,k===phase))
    renderGuess()
    magnify(i)
  }
  function seek(t){
    clip.pause()
    pending=t
    if(clip.readyState>=1){
      pending=null
      clip.currentTime=t
    }else clip.preload='auto'
    annotate()
  }
  clip.addEventListener('loadedmetadata',()=>{
    if(pending!==null)seek(pending)
    else annotate()
  })
  function jump(k){
    zoom=true
    if(k<3)task=k
    else if(k===4)task=1
    else if(task===1)task=2
    if(!budget){useWord=true;find('tryTime').value=times[task];preview()}
    seek(reel().frames[k])
  }
  moments.forEach((b,i)=>b.onclick=()=>jump(i))
  find('showMatch').onclick=()=>{
    const k=times.indexOf(find('tryTime').value)
    if(k<0||!useWord||budget)return
    jump(k)
    stages[1].focus({preventScroll:true})
    lens.parentElement.parentElement.scrollIntoView({block:'center',behavior:'instant'})
  }
  stages.forEach((b,i)=>b.onclick=()=>{
    if(i===0)seek(reel().forms[task])
    else jump(i===1?task:task===1?4:3)
  })
  for(const event of ['timeupdate','seeked','loadeddata','pause'])clip.addEventListener(event,annotate)
  clip.addEventListener('play',()=>{
    budgetFilm.pause()
    zoom=true
    annotate()
  })
  budgetFilm.addEventListener('play',()=>clip.pause())
  function chooseRun(n){
    if(n===run)return
    clip.pause()
    const old=reel(),t=pending??clip.currentTime
    const idx=highlight(t)
    const pos=[...old.frames,...old.forms].findIndex(x=>Math.abs(x-t)<.12)
    const frac=(t-old.start[idx])/((old.start[idx+1]??old.duration)-old.start[idx])
    run=n
    const dst=reel()
    const mapped=dst.start[idx]+frac*((dst.start[idx+1]??dst.duration)-dst.start[idx])
    pending=pos>=0?[...dst.frames,...dst.forms][pos]:Math.max(0,Math.min(mapped,dst.duration-.05))
    lens.parentElement.hidden=true
    clip.poster=dst.src+'.jpg'
    clip.src=dst.src+'.mp4'
    clip.preload='auto'
    clip.load()
  }
  function filmLabels(){
    pressed(find('firstRun'),run===0)
    pressed(find('repeatRun'),run===1)
    find('filmDownload').href=reel().src+'.mp4'
    say('runLabel','Grok Bot · '+(run?'09:12':'02:16')+' Shanghai time','Grok Bot · 北京时间 '+(run?'09:12':'02:16'))
    moments.forEach((b,k)=>{
      b.dataset.jump=reel().frames[k]
      b.querySelector('time').textContent='0:'+two(reel().frames[k])
    })
    clip.setAttribute('aria-label',l('Grok Bot testing poster deadlines, '+(run?'retest':'first run'),'Grok Bot 海报截止时间'+(run?'复测':'首测')))
  }
  function renderGuess(){
    const key=[guess,zoom,chinese,task].join('/')
    if(key===rendered)return
    rendered=key
    pressed(find('pickToday'),guess==='today')
    pressed(find('pickTomorrow'),guess==='tomorrow')
    find('pickToday').parentNode.classList.toggle('isDone',!!guess)
    find('resetNight').hidden=!guess&&!zoom
    find('trace').hidden=!zoom
    find('pickToday').parentElement.hidden=zoom
    say('traceTask',times[task],times[task])
    say('missingDay',guess?'Today’s list':'?',guess?'今天的计划':'?')
    const verdict=find('verdict')
    if(!zoom){
      say('verdict','Pick a list to jump to the answer in the recording.','选一天，直接看 Grok Bot 实测的那一刻。')
      return
    }
    const lead=document.createElement('strong')
    if(task===1){
      lead.textContent=l('02:01 goes on tomorrow’s list. ','02:01 排在明天。')
      verdict.replaceChildren(lead,l('The title still says “tomorrow” on Thursday’s page. Try my prototype below to see how I’d make the deadline clear.','打开周四的计划，标题里还写着“明天”。切到下方的“我的原型”，看看用具体日期会怎样。'))
    }else{
      const intro=task===2&&guess==='today'?l('Right! ','猜对了。'):''
      lead.textContent=intro+times[task]+l(' goes on today’s list. ',' 排在今天。')
      verdict.replaceChildren(lead,l('It’s still due tomorrow. I keep work from the same night together through 02:00. The next list starts at 02:01.','实际截止时间仍然是明天。为了把同一晚的事放在一起，我把凌晨 02:00 也算进前一天的计划。02:01 才换页。'))
    }
  }
  for (const [id,choice] of [['pickToday','today'],['pickTomorrow','tomorrow']]) find(id).onclick=()=>{
    guess=choice
    jump(2)
    stages[1].focus({preventScroll:true})
  }
  find('resetNight').onclick=()=>{
    guess=''
    zoom=false
    lens.parentElement.hidden=true
    renderGuess()
    resetParser()
    find('pickToday').focus({preventScroll:true})
    clip.pause()
    task=2
    seek(0)
  }
  function renderLang(){
    section.lang=chinese?'zh-CN':'en'
    for(const [el,val] of english) el.textContent=chinese?el.dataset.zh:val
    for(const [el,val] of labels) el.setAttribute('aria-label',chinese?el.dataset.zhLabel:val)
    find('testLang').lang=chinese?'en':'zh-CN'
    say('testLang','中文','English')
    find('promptStatus').textContent=''
    find('testBrief').textContent=activePrompt()
    filmLabels()
    renderGuess()
    annotate()
    preview()
    budgetFilm.dispatchEvent(new Event('planner-locale'))
  }
  find('testLang').onclick=()=>{chinese=!chinese;renderLang();remember()}
  find('copyTest').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(activePrompt())
      say('promptStatus','Copied','已复制')
    }catch{
      const sel=window.getSelection(),r=document.createRange()
      r.selectNodeContents(find('testBrief'))
      sel.removeAllRanges(); sel.addRange(r)
      say('promptStatus','Text selected. Copy to use.','已选中，请手动复制。')
    }
  }
  function show(isBudget){
    if(isBudget) clip.pause()
    else budgetFilm.pause()
    budget=isBudget
    find('budget').hidden=!budget
    find('posterCase').hidden=budget
    pressed(find('nightTab'),!budget)
    pressed(find('budgetTab'),budget)
    resetParser()
  }
  function remember(){
    const id=(budget?'#budget-test':run?'#retest':'#replay')+(chinese?'-zh':'')
    try{history.replaceState(null,'',id)}catch{}
  }
  function switchCase(isBudget){
    if(budget===isBudget)return
    show(isBudget)
    if(!budget&&zoom){find('tryTime').value=times[task];preview()}
    remember()
  }
  function route(){
    const id=location.hash.replace(/-zh$/,'')
    if(!['#retest','#replay','#night','#budget-test'].includes(id))return
    chinese=location.hash.endsWith('-zh')
    chooseRun(Number(id==='#retest'))
    show(id==='#budget-test')
    renderLang()
  }
  find('nightTab').onclick=()=>switchCase(false)
  find('budgetTab').onclick=()=>switchCase(true)
  for(const [n,b] of [find('firstRun'),find('repeatRun')].entries()){
    b.onclick=()=>{chooseRun(n);renderLang();remember()}
  }
if(['#retest','#budget-test','#replay','#night'].includes(location.hash.replace(/-zh$/,'')))find('caseByline').hidden=false
  window.addEventListener('hashchange',()=>{
    if(!['#retest','#budget-test','#replay','#night'].includes(location.hash.replace(/-zh$/,'')))clip.pause()
  })
  find('watch').addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    if(location.hash!=='#retest')history.pushState(null,'','#retest')
    route()
    find('resetNight').click()
    const watch=()=>{
      if(!budget&&run===1&&location.hash==='#retest'){
        clip.play().catch(()=>{})
        clip.focus({preventScroll:true})
        clip.scrollIntoView({block:'center'})
      }
    }
    clip.scrollIntoView({block:'center'})
    if(clip.readyState>=1)watch()
    else clip.addEventListener('loadedmetadata',watch,{once:true})
  })
  window.addEventListener('hashchange',route)
  show(false)
  renderLang()
  route()
})()
