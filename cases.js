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
  const section = document.getElementById('replay')
  const find = id => document.getElementById(id)
  const english = new Map([...section.querySelectorAll('[data-zh]')].map(el => [el,el.textContent]))
  const labels = new Map([...section.querySelectorAll('[data-zh-label]')].map(el => [el,el.getAttribute('aria-label')]))
  const clip = find('nightFilm')
  const firstClip = find('plannerFilm')
  const moments = [...section.querySelectorAll('.nightMoments button')]
  const times = [[0,"Grok Bot starts with an empty list for Wednesday, December 30.","Grok Bot 从 12 月 30 日周三的空白计划开始。",-1],[2.4,"First, the club needs the poster by 01:59 tomorrow.","先输入“明天 01:59 前上传海报”。",0],[8,"The 01:59 task stays on Wednesday’s list. The label 次日 means “next day.”","01:59 留在周三，截止栏标明“次日”。",0],[11.2,"Grok Bot changes only the time, from 01:59 to 02:01.","只把截止时间从 01:59 改为 02:01。",1],[16.8,"Moving the deadline by two minutes puts the task on Thursday’s list, December 31.","相差两分钟，计划页切到了 12 月 31 日周四。",1],[19.24,"Grok Bot returns to Wednesday to test 02:00.","回到周三，准备测试 02:00。",1],[20.08,"Now Grok Bot tests the minute in between, exactly 02:00.","最后试两者中间的那一分钟，正好 02:00。",2],[25.68,"02:00 joins 01:59 on Wednesday’s list. Both deadlines are on Thursday.","02:00 和 01:59 都在周三的计划里，实际截止日期都是周四。",2],[28.12,"After a reload, Wednesday still shows 01:59 and 02:00.","刷新后，周三的计划里仍有 01:59 和 02:00。",3],[31.96,"Thursday shows one task at 02:01. All three entries survived the reload.","周四只有 02:01 这一条。刷新后，三条任务都保留了。",4]]
  const prompt = {"en":"In a fresh, isolated browser on your cloud computer, run the public v0.3.1 release of https://github.com/xjw041102-dev/comprehensive-plan in the Shanghai time zone. Use only the original UI, with no personal accounts, private data or changes to the code. Don’t infer results from the source.\nStarting from today’s list each time, enter these three sample tasks in order and click + after each one.\n明天 01:59 前上传海报\n明天 02:01 前上传海报\n明天 02:00 前上传海报\nRecord the proposed date, the deadline label and which list opens. Refresh, then show both lists with their dates. Return one continuous screen recording and a short report of what you observed. Don’t upload an actual poster, sync data, or publish anything.","zh":"请做一次独立的校园产品实测，并把实拍录屏作为附件发给我。只用你自己的云电脑、全新临时目录和空白浏览器。不要连接我的电脑、浏览器、账号、同步服务或私人文件。仅从 https://github.com/xjw041102-dev/comprehensive-plan 取公开版 v0.3.1，使用原版启动器，时区设为上海。不改源码或仓库，不发布。只操作网页可见控件，可以用 Playwright，不能注入页面、伪造时间或直接写存储。\n场景：校园社团深夜交海报。先别读源码猜答案。在同一个空白会话，跳过引导，从今日任务页开始录屏。按顺序逐字输入“明天 01:59 前上传海报”“明天 02:01 前上传海报”“明天 02:00 前上传海报”，每次核对预填日期和截止时间，停一秒，点＋，让结果停留两秒。每次添加前先回到今天。刷新后在镜头里依次看今天和明天，每页停三秒，确保拍到页首日期与任务行。仅添加这三条样例，不实际提交任何海报。不要预设结果，若有意外请按实报告。\n请直接在这里附上 campus-night.mp4（单段连续真实操作，约30–45秒，1280×800，中文清楚，H.264 静音，只有应用画面，无旁白、无字幕、无拼接）以及一段简短文字，写明版本提交号、三条实际输入、实际计划页日期与截止标签、刷新后两页结果、关键时间点和视频 SHA-256。遇到障碍如实告诉我，别用模拟画面。"}
  const prompts = [prompt.en, prompt.zh]
  const dateFirst = '2026-12-30'
  const dateBudget = '2026-12-28'
  let chinese = false
  let budget = location.hash === '#budget-test'
  let guess = ''
  let useWord = true
  const l = (en,zh) => chinese ? zh : en
  const say = (id, en, zh) => { find(id).textContent = l(en, zh) }
  const pressed = (el, on) => el.setAttribute('aria-pressed',String(on))
  const activePrompt = () => prompts[Number(chinese)]
  const two = n => String(n).padStart(2,'0')
  const minutes = t => Number(t.slice(0,2))*60 + Number(t.slice(3))
  const clock = n => two(Math.floor(n / 60)) + ':' + two(n % 60)
  const current = () => budget ? dateBudget : dateFirst

  function preview() {
    const time = find('tryTime').value
    say('tryHeadline',budget ? 'Change the wording':'Move the deadline',budget ? '换个说法试试':'改一分钟试试')
    say('tuneLabel',budget?'Start with “today”':'Calendar day',budget?'用“今天”开头':'截止日期')
    say('tryDateWord',budget?(useWord?'✓ Today':'Time first'):(useWord?'Tomorrow ⇄':'Today ⇄'),budget?(useWord?'✓ 今天':'时间开头'):(useWord?'明天 ⇄':'今天 ⇄'))
    find('tryDateWord').setAttribute('aria-label',budget?l('Start with today','用今天开头'):l('Due tomorrow','明天截止'))
    pressed(find('tryDateWord'),useWord)
    say('tryReadout','Planner v0.3.1 · Your input','综合计划 v0.3.1 · 你的输入')
    find('tryEnglish').hidden=chinese||!time
    if(!time){
      say('tryLine','Choose a time','请选择一个时间')
      for (const id of ['tryPlan','tryDue','tryTitle']) find(id).textContent='—'
      return
    }
    const phrase = budget ? (useWord?'今天 ':'')+time+' 前提交预算' : (useWord?'明天 ':'今天 ')+time+' 前上传海报'
    const out = window.plannerPreview(phrase,current())
    const delta = Math.round((Date.parse(out.day)-Date.parse(current()))/86400000)
    const due = delta + Number(out.clock.startsWith('次日 '))
    const day = offset => [l('Yesterday','昨天'),l('Today','今天'),l('Tomorrow','明天'),l('In two days','后天')][offset+1]
    find('tryLine').textContent=phrase
    find('tryEnglish').textContent=budget
      ? (useWord?'Today, submit the budget by '+time+'.':'By '+time+', submit the budget.')
      : 'Upload the poster by '+time+(useWord?' tomorrow.':' today.')
    find('tryPlan').textContent=out.check?'—':day(delta)
    find('tryDue').textContent=out.check?'—':day(due)+' '+out.time
    find('tryTitle').textContent=out.title
    if(!chinese && budget && out.title==='提交预算') find('tryTitle').textContent+=' · Submit the budget'
  }
  function resetParser(){
    useWord=true
    find('tryTime').value=budget?'15:00':'01:59'
    preview()
  }
  for (const [id,step] of [['beforeMin',-1],['afterMin',1]]) find(id).onclick=()=>{
    const t=find('tryTime')
    t.value=clock((minutes(t.value||(budget?'15:00':'01:59'))+1440+step)%1440)
    preview()
  }
  find('tryTime').oninput=preview
  find('tryDateWord').onclick=()=>{useWord=!useWord;preview()}
  find('resetParser').onclick=resetParser

  const lens = find('nightCrop')
  const context = lens.getContext('2d')
  let zoom = false
  function magnify(t) {
    if (!zoom || !context || clip.seeking || clip.readyState<2) return
    const thursday = (t >= 16.8 && t < 19.24) || t >= 31.96
    const adding = (t >= 11.2 && t < 16.8) || (t >= 20.08 && t < 25.68)
    const y = thursday ? 401 : adding ? 427 : 362
    const label = thursday ? l('Thursday · Dec 31','12 月 31 日 周四') : l('Wednesday · Dec 30','12 月 30 日 周三')
    const title = label + l('  /  Close-up','  /  任务特写')
    if(find('nightLensLabel').textContent!==title) find('nightLensLabel').textContent=title
    context.drawImage(clip,322,y,lens.width,lens.height,0,0,lens.width,lens.height)
    lens.parentElement.hidden=false
  }
  function annotate() {
    const t = clip.currentTime + .024
    magnify(t)
    const cue = times.filter(v => v[0] <= t).at(-1)
    const text = cue[chinese?2:1]
    if(find('nightCue').textContent!==text) find('nightCue').textContent=text
    moments.forEach((b,i)=>{
      const value=String(i===cue[3])
      if (b.getAttribute('aria-pressed')!==value) b.setAttribute('aria-pressed',value)
    })
  }
  function jump(i) {
    clip.pause()
    zoom=true
    find('resetNight').hidden=false
    if(clip.readyState===0) clip.preload='auto'
    clip.currentTime=Number(moments[i].dataset.jump)
    annotate()
  }
  moments.forEach((b,i)=>b.onclick=()=>jump(i))
  for (const event of ['timeupdate','seeked','loadedmetadata','play']) clip.addEventListener(event,annotate)
  clip.addEventListener('play',()=>{
    firstClip.pause()
    zoom=true
    find('resetNight').hidden=false
    annotate()
  })
  firstClip.addEventListener('play',()=>clip.pause())
  function renderGuess(){
    pressed(find('pickToday'),guess==='today')
    pressed(find('pickTomorrow'),guess==='tomorrow')
    find('pickToday').parentNode.classList.toggle('isDone',!!guess)
    find('resetNight').hidden=!guess&&!zoom
    say('missingDay',guess?'Today’s list':'?',guess?'今天的计划':'?')
    const verdict=find('verdict')
    if(!guess) {
      say('verdict','Pick a list to jump to the answer in the recording.','选一天，直接看 Grok Bot 实测的那一刻。')
      return
    }
    const lead=document.createElement('strong')
    lead.textContent=guess==='today'?l('Right, today’s list. ','猜对了。'):l('It’s on today’s list. ','它在今天的计划里。')
    verdict.replaceChildren(lead,l('The deadline is still tomorrow. My planner keeps late work together through 02:00. The next list starts at 02:01.','截止时间仍然是明天。为了把同一晚的任务放在一起，我把凌晨 02:00 也算进前一天的计划。02:01 才换页。'))
  }
  for (const [id,choice] of [['pickToday','today'],['pickTomorrow','tomorrow']]) find(id).onclick=()=>{
    guess=choice
    renderGuess()
    jump(2)
    useWord=true
    find('tryTime').value='02:00'
    preview()
  }
  find('resetNight').onclick=()=>{
    guess=''
    zoom=false
    lens.parentElement.hidden=true
    renderGuess()
    resetParser()
    clip.pause()
    clip.currentTime=0
    annotate()
  }
  function renderLang(){
    section.lang=chinese?'zh-CN':'en'
    for(const [el,val] of english) el.textContent=chinese?el.dataset.zh:val
    for(const [el,val] of labels) el.setAttribute('aria-label',chinese?el.dataset.zhLabel:val)
    find('testLang').lang=chinese?'en':'zh-CN'
    say('testLang','中文','English')
    find('promptStatus').textContent=''
    find('testBrief').textContent=activePrompt()
    renderGuess()
    annotate()
    preview()
    firstClip.dispatchEvent(new Event('planner-locale'))
  }
  find('testLang').onclick=()=>{chinese=!chinese;renderLang()}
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
    else firstClip.pause()
    budget=isBudget
    find('budget').hidden=!budget
    find('posterCase').hidden=budget
    pressed(find('nightTab'),!budget)
    pressed(find('budgetTab'),budget)
    resetParser()
  }
  function switchCase(isBudget){
    if(budget===isBudget) return
    show(isBudget)
    try{history.replaceState(null,'',isBudget?'#budget-test':'#replay')}catch{}
  }
  find('nightTab').onclick=()=>switchCase(false)
  find('budgetTab').onclick=()=>switchCase(true)
  window.addEventListener('hashchange',()=>{
    if(['#night','#replay','#budget-test'].includes(location.hash)) show(location.hash==='#budget-test')
  })
  show(budget)
  renderLang()
})()
