const get=id=>document.getElementById(id), write=(id,v)=>get(id).textContent=v
const seats=Array.from({length:70},()=>get('seats').appendChild(document.createElement('i')))
function venue(){
 get('continueLab').href='lab.html#1/'+get('sold').value+',600,'+(get('crew').checked?5:0)+'/en'
 const n=+get('sold').value,c=get('crew').checked?40:0,net=n*12-600-c,min=Math.ceil((600+c)/12)
 seats.forEach((x,j)=>x.classList.toggle('paid',j<n))
 write('count',n+' / 70');write('balance',(net<0?'−':net>0?'+':'')+'¥'+Math.abs(net))
 get('balance').style.color=net<0?'#ffbf9c':'#dafa83'
 write('need',n<min?(min-n)+' more to cover costs':net===0?'Break-even':'Costs covered')
}
get('restore').onclick=()=>{get('sold').value=40;get('crew').checked=false;venue()}
get('sold').oninput=get('crew').onchange=venue;venue()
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
