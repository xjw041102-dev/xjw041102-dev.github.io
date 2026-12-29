/*! Comprehensive Plan v0.3.1
https://github.com/xjw041102-dev/comprehensive-plan/tree/149ddde9c692e615d52e6709c53581805c8478fe
MIT License

Copyright (c) 2026 Comprehensive Plan contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.*/
;(() => {
  'use strict'
  const TaskTime = {}
  const QuickTask = {};
(function (root) {
  function parse(value) {
    const s = String(value ?? '').normalize('NFKC').trim();
    if (!s) return '';
    const m = /^(\d{1,2}):?(\d{2})$/.exec(s);
    return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, '0') + ':' + m[2] : null;
  }
  // Only an explicit deadline at the start of a legacy title is recoverable here.
  function prefix(text) {
    return /^\s*((?:[01]?\d|2[0-3])[:：][0-5]\d)\s*(?:之前|以前|前)(?!后|往)\s*(?=\S)/u.exec(text || '');
  }
  function due(task) {
    const p = !task.parallelGroup && prefix(task.text);
    return parse(task.dueTime) || (p && parse(p[1])) || '';
  }
  function name(task) {
    const p = prefix(task.text);
    return p && (task.dueTime || !task.parallelGroup) ? task.text.slice(p[0].length) : task.text;
  }
  const dayMinutes = 24 * 60;
  const cutoff = 2 * 60;
  const lastMinute = dayMinutes + cutoff;
  function planMinute(clock) {
    if (!clock) return null;
    const minute = Number(clock.slice(0,2)) * 60 + Number(clock.slice(3));
    return minute <= cutoff ? dayMinutes + minute : minute;
  }
  function planDay(now = Date.now()) {
    // The full 02:00 minute belongs to the preceding plan, in Beijing time.
    return new Date(now + (8 * 60 - cutoff - 1) * 60000).toISOString().slice(0,10);
  }
  function display(clock) {
    return planMinute(clock) >= dayMinutes ? '次日 ' + clock : clock;
  }
  Object.assign(root,{planMinute,display,name});
})(TaskTime);
(function (root) {
  'use strict';
  const weekdays = '一二三四五六日';
  const days = {大后天: 3, 后天: 2, 明天: 1, 明日: 1, 今天: 0, 今日: 0, 昨天: -1};
  const dateWords = /\d{4}[-/]\d{1,2}[-/]\d{1,2}|(?:\d{4}年)?\d{1,2}月\d{1,2}[日号]?|(?:下下|下|上|本|这)?(?:周|星期|礼拜)[一二三四五六日天]|大后天|后天|明天|明日|今天|今日|昨天/g;
  const hours = /(?:(凌晨|清晨|早上|早晨|上午|中午|下午|傍晚|晚上|晚间)\s*)?([0-9一二两三四五六七八九十零〇]+)\s*(?::\s*(\d{2})|[点时](?:钟)?(?:\s*(半)|\s*([0-9一二两三四五六七八九十零〇]+)(?:\s*分)?)?)/g;
  const isoDay = d => d.toISOString().slice(0, 10);
  function fromParts(year, month, day) {
    const d = new Date(Date.UTC(year, month - 1, day));
    return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day ? isoDay(d) : '';
  }
  function shift(day, delta) {
    const d = new Date(day + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + delta);
    return isoDay(d);
  }
  function matchedDate(word, today) {
    if (Object.hasOwn(days, word)) return shift(today, days[word]);
    const week = /^(下下|下|上|本|这)?(?:周|星期|礼拜)([一二三四五六日天])$/.exec(word);
    if (week) {
      const weekday = (new Date(today + 'T12:00:00Z').getUTCDay() + 6) % 7;
      const offset = weekdays.indexOf(week[2].replace('天', '日')) - weekday;
      const weeks = {下下: 2, 下: 1, 上: -1, 本: 0, 这: 0};
      return shift(today, week[1] ? offset + 7 * weeks[week[1]] : (offset + 7) % 7);
    }
    const parts = word.match(/\d+/g).map(Number);
    if (parts.length === 3) return fromParts(...parts);
    const year = Number(today.slice(0, 4));
    const sameYear = fromParts(year, ...parts);
    return sameYear && sameYear < today ? fromParts(year + 1, ...parts) : sameYear;
  }
  function recognizedDate(text, today) {
    const matches = [...text.matchAll(dateWords)];
    if (/今明|明后|[至到~—-]\s*\d{1,2}[日号]/.test(text)) return {date: '', reviewDate: true};
    if (!matches.length) return {date: '', reviewDate: false};
    if (matches.length > 1 && new Set(matches.map(match => matchedDate(match[0], today))).size > 1) return {date: '', reviewDate: true};
    const match = matches[0], before = text.slice(0, match.index), after = text.slice(match.index + match[0].length);
    // A date named as the subject of a task (such as 整理昨天的笔记) is not its scheduled day.
    if (before && !/[\s,:;，：；（(]$/.test(before) && !/(?:安排在|定在|改到|放到|最迟|截至|截止到?|于|在)$/.test(before) &&
        !/^(?:凌晨|早上|上午|中午|下午|晚上|\s*[0-9]+[:点时]|之前|前完成)/.test(after)) return {date: '', reviewDate: false};
    const date = matchedDate(match[0], today);
    return {date, reviewDate: !date};
  }
  function number(word) {
    if (/^\d+$/.test(word)) return Number(word);
    const digits = word.replaceAll('两', '二').replaceAll('〇', '零').replace(/[零一二三四五六七八九]/g, c => '零一二三四五六七八九'.indexOf(c));
    const tens = /^(\d?)十(\d?)$/.exec(digits);
    return tens ? Number(tens[1] || 1) * 10 + Number(tens[2] || 0) : Number(digits);
  }
  function recognizedDeadline(text, matches) {
    if (matches.length !== 1) return '';
    const match = matches[0], before = text.slice(0, match.index), after = text.slice(match.index + match[0].length).trimStart();
    if (/[0-9一二三四五六七八九十点时]\s*(?:至|到|~|—|–|-)\s*$/.test(before)) return '';
    const prefix = before.replace(dateWords, '').trimEnd();
    if (!/^(?:以?前|之前)(?!后|往)/.test(after) && !/(?:最迟|不晚于|截至|截止(?:到|时间)?|DDL)\s*[:：]?\s*$/i.test(prefix)) return '';
    const [,period,h,minutes,half,m] = match;
    let hour = number(h);
    const minute = half ? 30 : number(minutes || m || '0');
    if (!Number.isInteger(hour) || hour > 23 || !Number.isInteger(minute) || minute > 59) return '';
    if (!period && !minutes && hour > 0 && hour < 12) return '';
    if (period) {
      if (/^(下午|傍晚|晚上|晚间)$/.test(period)) {
        if (!hour) return '';
        if (hour === 12 && period !== '下午') return '';
        if (hour < 12) hour += 12;
      } else if (period === '中午') {
        if (hour === 1 || hour === 2) hour += 12;
        else if (hour !== 11 && hour !== 12) return '';
      } else if (hour > 12) return '';
      else if (hour === 12 && period === '凌晨') hour = 0;
    }
    return [hour,minute].map(v => String(v).padStart(2,'0')).join(':');
  }
  function parse(text, today) {
    text = text.normalize('NFKC').trim().replace(/([今明])([早晚])/g, (_, day, period) => day + '天' + (period === '早' ? '早上' : '晚上'));
    const clocks = [...text.matchAll(hours)];
    const time = recognizedDeadline(text, clocks);
    const reviewTime = !time && (clocks.length > 1 || (clocks.length === 1 && /前|最迟|不晚于|截至|截止|DDL/i.test(text)));
    const day = recognizedDate(text, today);
    // An explicit calendar date names the occurrence. The form stores its owning plan date.
    if (day.date && TaskTime.planMinute(time) >= 1440) day.date = shift(day.date, -1);
    return {...day, time, reviewTime, mentionsTime:clocks.length > 0};
  }
  root.parse = parse;
})(QuickTask);
  window.plannerPreview = function(line, today) {
    const raw = line.trim()
    const result = QuickTask.parse(raw, today)
    const title = TaskTime.name({text:raw}) || raw
    return {
      day: result.reviewDate ? null : result.date || today,
      title, time: result.time,
      clock: result.time ? TaskTime.display(result.time) : '',
      check: result.reviewDate || result.reviewTime
    }
  }
})()
