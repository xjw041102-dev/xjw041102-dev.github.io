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
  const points = [...document.querySelectorAll('[data-frame]')]
  function select(active) {
    points.forEach(point => point.setAttribute('aria-pressed', String(active === point)))
  }
  points.forEach(point => point.onclick = () => {
    film.pause()
    film.currentTime = Number(point.dataset.frame)
    select(point)
  })
  film.addEventListener('play', () => select(null))
  film.addEventListener('seeked', () => {
    const active = points.find(point => Math.abs(film.currentTime - Number(point.dataset.frame)) < .1)
    select(film.paused ? active : null)
  })
})()
