const level=()=>Number(location.hash.slice(1).split('/')[0])-1
const completed=new Set()
function readChallenge(){
 const parts=location.hash.slice(1).split('/')
 if(!specs[level()]||!parts[1])return init()
 const arr=parts[1].split(',').map(Number)
 if(arr.length!==3||!arr.every((x,j)=>Number.isInteger(x)&&x>=specs[level()][j][0]&&x<=specs[level()][j][1]))return init()
 v=arr;cn=parts[2]==='zh';init(false)
}
function challengeURL(){
 return 'https://xjw041102-dev.github.io/lab.html#'+(i+1)+'/'+v.join(',')+'/'+t('en','zh')
}
function refreshWorkshop(){
 $('myBudget').hidden=i!==0
 put('myBudget',t('Set your ticket price and check room capacity ↗','定票价、检查座位是否足够 ↗'))
 $('myBudget').href='ticket.html#'+t('en','zh')+'/'+[v[1],20,8,v[2],70,v[0]].join(',')
 if(typeof refreshFeedback === "function")refreshFeedback()
 put('host',t('Host a workshop ↗','主持工作坊 ↗'))
 $('host').href='host.html#'+(i+1)+'/'+t('en','zh')
 put('share',t('Copy challenge link ↗','复制挑战链接 ↗'));$('url').hidden=true
 put('pair',t('Your partner gets the same inputs, without your answer.','搭档将收到相同的参数，看不到你的答案。'))
 put('challenge',t('Try a twist','换个条件'))
 put('step',t('Solved this visit','本次已答对')+'　'+completed.size+' / 3')
 $('again').hidden=true
 put('again',t('Next experiment →','下一题 →'))
 put('switch',t('Compare with a partner','两人对照'))
 put('otherLabel',t('Partner’s prediction','搭档的预测'))
 $('second').value=''
 const [a,b,c]=v
 if(i===2){
 const clock=m=>String(8+Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 const span=Math.max(a+b,c)
 const lane=(s,d)=>'<div class="lane"><i style="margin-left:'+100*s/span+'%;width:'+100*d/span+'%"></i></div>'
 $('chart').innerHTML=t('Commute','通勤')+'　08:00 – '+clock(c)+lane(0,c)+t('Lecture','听课')+'　'+clock(a)+' – '+clock(a+b)+lane(a,b)
 }
 if(i===0&&Math.ceil((b+c*8)/12)>70)$('formula').textContent+=t(' More than 70 people would have to buy tickets.','回本所需票数超出目前 70 人的意向人数。')
}
$('share').onclick=async()=>{
 let url=challengeURL()
 try{await navigator.clipboard.writeText(url);put('share',t('Link copied ✓','已复制 ✓'))}
 catch{$('url').hidden=false;$('url').value=url;$('url').select();put('share',t('Select and copy','选中复制'))}
}
$('compare').onchange=()=>{$('other').hidden=!$('compare').checked;$('second').required=$('compare').checked;$('second').disabled=!$('compare').checked;put('msg','')}
$('challenge').onclick=()=>{
 let modes=[[[40,840,0],[70,600,5],[50,600,0]],[[20,22,50],[30,6,40],[10,25,90]],[[60,30,60],[15,30,60],[85,20,60]]][i]
 v=modes[(modes.findIndex(x=>String(x)===String(v))+1)%modes.length].slice();init(false)
}
$('again').onclick=()=>{if(completed.size===3)completed.clear();let j=1;while(j<3&&completed.has((i+j)%3))j++;location.hash=(i+(j===3?1:j))%3+1;window.scrollTo(0,0)}
$('judge').onsubmit=e=>{
 e.preventDefault()
 const checkOne=n=>n===correct?t('Correct ✓','正确 ✓'):correct===-1?t('Check the margin per item.','再看每件商品的贡献。'):n>correct?t('Too high.','偏高。'):t('Too low.','偏低。')
 let n=+$('answer').value,m=+$('second').value,pair=$('compare').checked
 let ok=n===correct&&(!pair||m===correct)
 put('msg',(pair?'A · ':'')+checkOne(n)+(pair?'　B · '+checkOne(m):''))
 if(ok){completed.add(i);$('detail').open=true;$('again').hidden=false;put('step',t('Solved this visit','本次已答对')+'　'+completed.size+' / 3');if(completed.size===3)put('again',t('Play again →','再来一轮 →'))}
 else{$('again').hidden=true;$('detail').open=false}
}
window.onhashchange=readChallenge;readChallenge()
