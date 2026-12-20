'use strict'
const $=s=>document.querySelector(s)
function setupMetrics(){
 const toggle=$('#privacy')
 try{
  const blocked=navigator.doNotTrack==='1'||navigator.globalPrivacyControl
  localStorage.removeItem('anilink:web')
  const source=new URLSearchParams(location.search).get('from')
  const channel=['bilibili','xiaohongshu','github'].includes(source)?source:source?'other':document.referrer.startsWith('https://github.com/')?'github':'direct'
  const disabled=()=>blocked||localStorage.getItem('anilink:disabled')==='1'
  function send(kind,tag='',fields={}){
   try{
    if(disabled())return
    const body=JSON.stringify({src:'web',channel,ver:'1.0.0',rows:[{event:crypto.randomUUID().replaceAll('-',''),ts:Math.floor(Date.now()/1000),kind,tag,...fields}]})
    fetch('https://stats.aniheat.dev/v2/events',{method:'POST',body,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{})
   }catch{}
  }
  const sync=()=>toggle.textContent=blocked?'已遵循浏览器隐私设置':disabled()?'开启统计':'关闭统计'
  toggle.disabled=!!blocked
  toggle.onclick=()=>{
   localStorage.setItem('anilink:disabled',disabled()?'0':'1')
   sync()
  }
  sync()
  document.querySelectorAll('.cta').forEach((a,i)=>a.addEventListener('click',()=>send('download',i?'bottom':'top')))
  document.addEventListener('click',e=>{
   const a=e.target.closest('a')
   if(!a||a.matches('.cta'))return
   const href=a.getAttribute('href')
   const tag=href==='#atlas'?'atlas':href==='#play'?'play':href==='./'?'home':href==='art/atlas.jpg'?'image':href.endsWith('/issues')?'feedback':href.includes('/releases/')?'release':href.endsWith('/AniLink')?'github':'series'
   send('click',tag)
  })
  send('view')
  return send
 }catch{toggle.hidden=true;return ()=>{}}
}
const metric=setupMetrics()
const quiz=[
 [10014,'阿尼亚',10,'芙莉莲',['食物偏好','同声优','生日缘分','名字组合'],[1],'两人的日语配音都是种崎敦美。'],
 ['w1529','孤独摇滚！','w1742','葬送的芙莉莲',['同动画公司','共同 UP','同导演','相同地点'],[2],'两部动画的第一季都由斋藤圭一郎执导。'],
 [152,'路飞',8730,'中野五月',['生日缘分','同声优','名字组合','食物偏好'],[0,3],'两人都在 5 月 5 日过生日，也都爱吃肉。'],
 [8,'七海建人',2763,'巴麻美',['生日缘分','相同地点','名字组合','同声优'],[2],'「七海」和「麻美」拼起来，就是《租借女友》里的七海麻美。'],
 ['w1529','孤独摇滚！','w1883','Girls Band Cry',['相同地点','共同 UP','同导演','同动画公司'],[0],'两部动画都能在下北泽找到对应实景。'],
 [354,'乔巴',8725,'中野三玖',['同声优','食物偏好','名字组合','相同地点'],[1],'乔巴喜欢巧克力，中野三玖却讨厌它。']
]
let round=0,points=0,streak=0
function draw(){
 const [a,x,b,y,choices,valid,note]=quiz[round]
 $('#counter').textContent='在线试玩　'+(round+1)+' / '+quiz.length
 $('#result').replaceChildren()
 $('.pair').innerHTML=[[a,x],[b,y]].map(([id,name])=>'<figure><img src="art/'+id+'.webp" alt=""><figcaption>'+name+'</figcaption></figure>').join('')
 $('#options').replaceChildren(...choices.map((title,i)=>{
  const button=document.createElement('button')
  button.textContent=title
  button.onclick=()=>{
   const ok=valid.includes(i)
   const key=label=>({'同声优':'voice','食物偏好':'food','生日缘分':'birthday','名字组合':'names','同动画公司':'company','共同 UP':'up','同导演':'director','相同地点':'place'})[label]
   const subject=id=>typeof id==='number'?'r'+id:id
   metric('trial',ok?'right':'wrong',{lhs:subject(a),rhs:subject(b),relation:key(choices[valid[0]]),choice:key(title),answers:valid.map(j=>key(choices[j])).join(','),options:choices.map(key).join(',')})
   points+=Number(ok)
   streak=ok?streak+1:0
   $('#score').textContent=streak+' 连对'
   $('#options').replaceChildren()
   const last=round===quiz.length-1
   $('#result').innerHTML='<b>'+(ok?'答对了！':'答案是 ')+valid.map(i=>choices[i]).join('、')+'</b><br>'+note+'<br><button id="next">'+(last?'答对 '+points+' 题 · 再来一次':'下一题 →')+'</button>'
   $('#next').onclick=()=>{
    metric('click',last?'restart':'next')
    if(last){round=points=streak=0;$('#score').textContent='0 连对'}
    else round++
    draw()
   }
  }
  return button
 }))
}
draw()
const map=$('.map'),stage=$('.stage')
const pins=[
 ['七海建人',746,500,'七海建人喜欢面包，特拉法尔加·罗却讨厌它。'],
 ['芙莉莲',1670,560,'芙莉莲和阿尼亚的日语配音都是种崎敦美。'],
 ['后藤一里',416,976,'和她同样由青山吉能配音的，还有《不死者之王》里的涅亚。'],
 ['路飞',388,1880,'5 月 5 日是路飞和中野五月共同的生日。'],
 ['五条悟',1477,1935,'五条悟和《排球少年！！》的黑尾铁朗都由中村悠一配音。'],
 ['葬送的芙莉莲',2450,535,'第一季导演斋藤圭一郎也执导了《孤独摇滚！》。'],
 ['我推的孩子',3450,585,'和《天使降临到了我身边！》一样，动画制作名单里有动画工房。'],
 ['咒术回战',2420,1880,'《咒术回战》第一季和《高校之神》的导演都是朴性厚。'],
 ['孤独摇滚！',3460,1900,'在下北泽，也能找到《Girls Band Cry》的取景原型。']
]
for(const [name,x,y,story] of pins){
 const pin=document.createElement('button')
 pin.textContent=name
 pin.style.left=x/38.4+'%'
 pin.style.top=y/24+'%'
 pin.onclick=e=>{
  if(e.isTrusted)metric('click','pin',{n:pins.findIndex(p=>p[0]===name)+1})
  for(const el of stage.querySelectorAll('button'))el.setAttribute('aria-pressed',String(pin===el))
  $('.story').innerHTML='<b>'+name+'</b>'+story
 }
 stage.append(pin)
}
stage.lastChild.click()
let z=1,x=0,y=0,drag
function paint(){
 x=Math.max(map.clientWidth*(1-z),Math.min(0,x))
 y=Math.max(map.clientHeight*(1-z),Math.min(0,y))
 stage.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
 stage.style.setProperty('--inverse',1/z)
 map.style.touchAction=z>1?'none':'pan-y'
 if(z>1&&!stage.firstChild.src.endsWith('/atlas.jpg'))stage.firstChild.src='art/atlas.jpg'
}
function zoom(f){
 const n=Math.max(1,Math.min(4,z*f)),w=map.clientWidth/2,h=map.clientHeight/2
 x=w-(w-x)*n/z;y=h-(h-y)*n/z;z=n;paint()
}
document.querySelectorAll('.tools button').forEach((el,i)=>el.onclick=()=>{metric('click',['out','in','reset'][i]);zoom([1/1.5,1.5,0][i])})
map.onpointerdown=e=>{
 if(z<=1||e.target.closest('button'))return
 map.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y]
}
map.onpointermove=e=>{
 if(drag&&map.hasPointerCapture(e.pointerId)){x=e.clientX-drag[0];y=e.clientY-drag[1];paint()}
}
map.onlostpointercapture=()=>drag=null
window.addEventListener('resize',()=>zoom(0))
