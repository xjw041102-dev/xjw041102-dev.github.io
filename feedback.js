const refreshFeedback = (() => {
  let scenario, revision = 0
  const choices = [...document.querySelectorAll('#feedback [name=reuse]')]
  const issue = $('unclear'), line = $('feedbackLine'), quote = $('quoteOK')
  const preview = $('feedbackPreview'), copy = $('feedbackCopy')
  function clearDraft() {
    choices.forEach(x => x.checked = false)
    issue.selectedIndex = 0
    line.value = ''
    quote.checked = false
  }
  function update() {
    revision++
    put('feedbackStatus','')
    const reuse = choices.find(x => x.checked)
    const rows = ['Campus Lab · ' + $('q').textContent, challengeURL()]
    if (reuse) rows.push($('reuseTitle').textContent + ' ' + reuse.nextElementSibling.textContent)
    if (issue.selectedIndex > 0) rows.push($('unclearTitle').textContent + ' ' + issue.selectedOptions[0].textContent)
    if (line.value.trim()) rows.push(line.value.trim())
    copy.disabled = rows.length === 2
    rows.push(quote.checked ? t('You may quote this feedback anonymously.','允许匿名引用这条反馈。') : t('Private to the host. Please do not quote.','仅供主持人查看，请勿引用。'))
    preview.value = rows.join('\n')
  }
  $('feedback').addEventListener('input', update)
  $('feedbackClear').onclick = () => { clearDraft(); update() }
  copy.onclick = async () => {
    const version = revision
    try {
      await navigator.clipboard.writeText(preview.value)
      if (version === revision) put('feedbackStatus', t('Copied. Paste it into a message if you want to share it.','已复制。需要分享时，请自行粘贴发送。'))
    } catch {
      if (version !== revision) return
      preview.focus()
      preview.select()
      put('feedbackStatus', t('Select and copy the preview above.','请选中并复制上方预览。'))
    }
  }
  return () => {
    const next = [i,...v].join(',')
    if (scenario !== next) {
      clearDraft()
      $('feedback').open = false
      scenario = next
    }
    put('feedbackTitle', t('Feedback · Optional','课后反馈 · 自愿填写'))
    put('feedbackPrivacy', t('Only you see this draft. Copy it before changing the exercise or inputs. Nothing is sent automatically.','草稿仅自己可见，不会自动发送。换题或调整参数会清空草稿，请先复制。'))
    put('reuseTitle', t('Would you use this again?','以后还会用吗？'))
    put('reuseYes',t('Yes','会'))
    put('reuseMaybe',t('Maybe','不确定'))
    put('reuseNo',t('No','不会'))
    put('unclearTitle',t('What was unclear?','哪一步没看懂？'))
    const topics = [
      [t('Interest vs. paid tickets','意向人数与付费票数'),t('Volunteer costs','志愿者成本'),t('Break-even point','回本票数')],
      [t('Contribution per book','每本的贡献'),t('Minimum orders','最低订单量'),t('When more sales cannot help','为什么多卖也没用')],
      [t('Lecture delay','课程推迟时间'),t('Overlapping minutes','重叠分钟数'),t('Gaps between activities','两件事之间的空档')]
    ][i]
    const current = Math.max(0, issue.selectedIndex)
    issue.replaceChildren(...[t('Choose a step…','选择步骤…'),...topics,t('Checking the AI answer','核对 AI 的答案'),t('Nothing was unclear','都看懂了')].map(text => new Option(text)))
    issue.selectedIndex = current
    put('lineTitle',t('One change you’d make (optional)','最想改进的一点（选填）'))
    line.placeholder = t('Leave out names and contact details.','请勿填写姓名或联系方式。')
    put('previewTitle',t('Your message to the host','给主持人的消息预览'))
    put('permissionText',t('Allow the host to quote this feedback anonymously.','允许主持人匿名引用本条反馈。'))
    put('feedbackCopy',t('Copy feedback','复制反馈'))
    put('feedbackClear',t('Clear','清空'))
    update()
  }
})()
