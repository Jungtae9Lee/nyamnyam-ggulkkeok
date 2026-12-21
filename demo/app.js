'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), dialog = $('dialog'), phone = $('#phone')
const map = (list, fn) => list.map(fn).join('')
const range = n => Array.from({length:n},(_,i)=>i)
const escapeText = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad = n=>String(n).padStart(2,'0')
const clock = () => new Date().toTimeString().slice(0,5)
const time = t => (Number(t.slice(0,2))<12?'오전 ':'오후 ')+(Number(t.slice(0,2))%12||12)+t.slice(2)
const now = new Date(), dayMs=86400000
const today = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/dayMs
const date = d=>new Date(d*dayMs)
const iso = d=>date(d).toISOString().slice(0,10)
const label = d=>`${date(d).getUTCMonth()+1}월 ${date(d).getUTCDate()}일`
const weekdays = [...'일월화수목금토']
const slots = ['아침','점심','저녁','자기 전']
const titles = ['오늘','기록','가족','설정']
const cards=window.CARDS, total=cards.length, card=Object.fromEntries(cards.map(([n,t,g])=>[n,{t,g}]))
const grades=[['L','전설',300],['E','영웅',500],['R','희귀',2200],['C','일반',7000]]
const gradeName=g=>grades.find(x=>x[0]===g)[1]
const paths = [
'M4 12l8-8a5.66 5.66 0 0 1 8 8l-8 8a5.66 5.66 0 0 1-8-8Z M8 8l8 8',
'M6 4h12q3 0 3 3v11q0 3-3 3H6q-3 0-3-3V7q0-3 3-3 M3 9h18M8 2v4M16 2v4',
'M14 21a6 6 0 0 0-12 0M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q7 4 0 8M16 15q5 0 6 6',
'M3 7h11m3 0h4M3 17h4m3 0h11M15 5v4M9 15v4',
'M9 11l7-5M9 13l7 5M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0']
const icon = i=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="${paths[i]}"/></svg>`
function cat(r=0,big=false){
 const level=!r?0:r===1?4:r>=.75?3:r>=.5?2:1
 const mouths=['M69 95Q75 102 82 96Q89 102 95 95','M69 93Q82 105 95 93','M69 93Q82 105 95 93','M63 91Q82 112 101 91','M61 90Q82 97 103 90C98 115 66 115 61 90Z']
 return `<svg class="cat ${big?'big':''}" viewBox="0 0 165 132" role="img" aria-label="${['흰 고양이','미소 짓는 고양이','눈웃음 짓는 고양이','활짝 웃는 고양이','기뻐하는 고양이'][level]}">
 <ellipse fill="#537e9f38" cx="83" cy="117" rx="76" ry="11"/>
 <g stroke="#537e9f" stroke-width="3" stroke-linecap="round">
 <path fill="#fbfdff" d="M17 54C9 39 13 11 20 11Q28 7 52 28C66 24 89 22 105 26Q129 4 136 13Q144 24 143 49C172 86 144 116 82 118C27 119-2 93 17 54Z"/>
 <path d="M28 76L3 68M26 88L3 90M137 76L160 68M139 88L162 90" stroke-width="2"/>
 <path fill="#d781a4" stroke-width="2" d="M48 29C12-1 12 33 20 42Q26 50 48 36C78 50 82 36 75 19Q69 8 48 29Z"/>
 <path stroke="#244361" fill="${level===4?'#d781a4':'none'}" d="${mouths[level]}"/>
 ${level>=2?'<path stroke="#244361" fill="none" d="M48 77Q55 64 62 77M100 77Q107 64 114 77"/>':''}</g>
 <circle fill="#f5bad4" cx="48" cy="32" r="7"/><ellipse fill="#edbf7e" cx="82" cy="85" rx="5" ry="3.5"/>
 ${map([39,124],x=>`<ellipse fill="#f4b9c7" cx="${x}" cy="85" rx="10" ry="4"/>`)}
 ${level<2?map([55,107],x=>`<ellipse fill="#244361" cx="${x}" cy="74" rx="3.5" ry="5.5"/>`):''}</svg>`
}
const button=(action,content,cls='',attrs='')=>`<button type="button" data-do="${action}" class="${cls}" ${attrs}>${content}</button>`
const chip=(action,content,on)=>button(action,content,'choice',`aria-pressed="${on}"`)
const line=(action,title,sub='')=>button(action,`<span>${title}${sub?`<small>${sub}</small>`:''}</span>`,'line')
const track=r=>`<div class="track"><i style="width:${100*r}%"></i></div>`
const avatar=i=>`<i class="avatar" aria-hidden="true" style="--color:${['#b4d6ff','#ffd2ad','#ffdf87','#a2e5d7'][i%4]}">${['👨🏻','👩🏻','👦🏻','🙂'][i%4]}</i>`
let state, tab, filter, person, expanded, completed, chosen, monthly, drinkMonth, charts, month, toastTimer, origin
const name=i=>escapeText(state.people[i])
const who=i=>i<0?'가족 전체':name(i)
function seed(){
 state={people:['나','엄마','아들'],owner:-1,slots:['09:00','12:30','20:00','22:00'],size:1,alarm:true,
  choices:['아이스 아메리카노','따뜻한 아메리카노','바닐라 라떼','카페 라떼','디카페인'],
  meds:[[0,'비타민 B',0],[1,'유산균',0],[2,'어린이 비타민',0],[0,'비타민 C',0],[1,'알레르기 약',2]].map(([p,title,slot])=>({p,title,slot,amount:'1알',days:[0,1,2,3,4,5,6],start:today-34})),
  logs:{},cups:[],cards:{},created:false,joined:-1}
 tab=0;filter=-1;person=-1;expanded=completed=monthly=drinkMonth=charts=false
 chosen=today;month=today-date(today).getUTCDate()+1
 let card=0
 for(let ago=0;ago<=34;ago++){
  const d=today-ago, count=ago===0?3:ago<=6?5:2+ago%3
  doses(d).slice(0,count).forEach((m,i)=>state.logs[m.key]=ago===0?clock():['08:10','09:03','12:12','09:15','20:22'][i])
  if(count===5) state.cards[d]=[21,22,23,26,27,24][card++]
  for(let i=0;i<(ago?3+ago%6:2);i++)state.cups.push({p:ago?i%3:1,d,type:i<3||i%2?'물':state.choices[ago%5],at:ago?pad(8+i)+':10':clock()})
 }
}
function doses(d,p=-1){
 return state.meds.flatMap((m,i)=>{
  if((p>=0&&m.p!==p)||m.start>d||m.end<=d||!m.days.includes(date(d).getUTCDay()))return []
  const key=d+'_'+i
  return [{...m,key,i,at:state.logs[key],when:m.slot<0?m.custom:state.slots[m.slot]}]
 }).sort((a,b)=>a.when.localeCompare(b.when))
}
const cups=(d,p)=>state.cups.filter(c=>c.d===d&&(p<0||p===c.p))
const taken=list=>list.filter(m=>m.at).length
const ratio=list=>taken(list)/(list.length||1)
const earned=()=>Object.entries(state.cards).filter(([,id])=>id>=0).reverse()
function reward(){
 const all=ratio(doses(today))===1
 if(!all&&state.cards[today]!=null){state.saved=state.cards[today];delete state.cards[today]}
 if(all&&state.cards[today]==null){
  const owned=Object.values(state.cards)
  let hash=0
  for(const ch of 'local'+iso(today)) hash=(31*hash+ch.charCodeAt(0))|0
  const roll=(hash%10000+10000)%10000
  let acc=0, grade=grades.find(([,,odds])=>roll<(acc+=odds))[0]
  let pool=cards.filter(c=>c[2]===grade&&!owned.includes(c[0])).map(c=>c[0])
  if(!pool.length)pool=cards.filter(c=>!owned.includes(c[0])).map(c=>c[0])
  if(!pool.length)pool=cards.map(c=>c[0])
  const at=Math.floor(Math.abs(hash)/10000)
  state.cards[today]=state.saved??pool[at%pool.length]
  return true
 }
 return false
}
const picture=(id,cls='',alt=card[id].t)=>`<img class="${cls}" src="../assets/cards/${String(id).padStart(3,'0')}.webp" alt="${alt}">`
const award=()=>`<div class="center">${picture(state.cards[today],'award')}<span class="grade g${card[state.cards[today]].g}">오늘의 카드 · ${gradeName(card[state.cards[today]].g)}</span><b>오늘 예정된 약을 모두 챙겼어요</b></div>`
function gallery(){
 const got=Object.fromEntries(earned().map(([d,id])=>[id,+d]))
 sheet('동물 도감 · '+Object.keys(got).length+'/'+total,'<p>아직 못 모은 카드는 그림이 흐리고 이름이 은색 막에 가려져 있어요.</p>'+map(grades,([g,label])=>{
  const ids=cards.filter(c=>c[2]===g).map(c=>c[0])
  return `<h3><span class="grade g${g}">${label}</span> ${ids.filter(i=>got[i]!=null).length}/${ids.length}장</h3><div class="dex">${map(ids,i=>got[i]!=null?`<div class="g${g}">${picture(i)}<b>${card[i].t}</b><small>${iso(got[i])}</small></div>`:`<div class="g${g} missing">${picture(i,'','')}<b aria-label="아직 못 모은 카드">? ? ?</b></div>`)}</div>`
 }))
}
const people=()=>range(state.people.length).sort((a,b)=>Number(b===state.owner)-Number(a===state.owner))
const personButtons=(action,all=false)=>map(all?[-1,...people()]:people(),i=>button(action+':'+i,(i>=0?avatar(i):'')+who(i),'full'))
const drinkPerson=()=>filter>=0?filter:state.owner>=0?state.owner:person
const field=(id,title,value='',type='text',extra='')=>`<label>${title}<input id="${id}" type="${type}" value="${escapeText(value)}" autocomplete="off" maxlength="24" ${extra}></label>`
const countCups=list=>list.filter(c=>c.type==='물').length
function hydration(){
 const p=drinkPerson()
 if(p<0)return button('pick','물·음료 기록할 가족 선택')
 const list=cups(today,p), water=countCups(list)
 return `<h3>${name(p)}의 물·음료</h3>${filter<0&&state.owner<0?button('pick','다른 가족 선택'):''}
 <div class="split">${button('water','물 '+water+'잔 ＋','outline water')}${button('types',expanded?'음료 닫기':'음료 '+(list.length-water)+'잔 ＋','outline other')}</div>
 ${expanded?`<div class="card"><p>어떤 음료를 마셨어요? 누르면 지금 시각으로 기록해요</p><div class="wrap">${map(state.choices,(c,i)=>`<div class="wrap">${chip('drink:'+i,escapeText(c),state.last===c)}${button('remove:'+i,'×','',`aria-label="${escapeText(c)} 목록에서 빼기"`)}</div>`)}</div>${field('custom','직접 적기 (예: 녹차)')}${button('custom','추가하고 기록','primary full')}</div>`:''}
 ${list.length?button('cups','마신 기록 보기 · '+list.length+'잔'):''}`
}
function doseRow(m){
 const schedule=(m.slot>=0?slots[m.slot]+' ':'')+time(m.when)
 const same=doses(Number(m.key.split('_')[0]),m.p).filter(v=>v.title===m.title)
 return `<div class="row dose">${avatar(m.p)}<div><b>${name(m.p)} · ${escapeText(m.title)}</b><small>${escapeText(m.amount)} ${m.at?'· '+schedule:''}</small>
 ${m.at?`<small>✓ 완료 · ${time(m.at)}</small>`:`<small>${taken(same)}/${same.length} 완료</small>`}</div>
 ${m.at?button('edit:'+m.key,'수정')+button('undo:'+m.key,'취소'):button('eat:'+m.i,'먹자','primary',`aria-label="${name(m.p)} ${escapeText(m.title)} 먹자"`)}</div>`
}
function home(){
 const all=doses(today), list=doses(today,filter), progress=ratio(all)
 let last=''
 return `<section class="wash"><div class="row"><h2>오늘 먹은 약 ${taken(all)}/${all.length}</h2>${cat(progress)}</div>
 ${progress<1?`<small>${all.length-taken(all)}개 남았어요</small>`:''}${track(progress)}
 ${progress===1?'<b>오늘도 잘 챙겼다냥!</b>':''}</section>
 ${filter>=0?button('filter:-1','‹ 가족 전체'):''}
 ${map(people().filter(p=>filter<0||filter===p),p=>{
 const own=doses(today,p)
 return button('filter:'+(filter===p?-1:p),`<div class="row">${avatar(p)}<span>${name(p)}</span><small>${own.length?taken(own)+'/'+own.length+' 완료':'예정 없음'}</small></div>${track(ratio(own))}`,'person')
 })}
 ${map(list.filter(m=>!m.at),m=>{const title=last!==m.when?`<h3 class="pad">${time(m.when)}</h3>`:'';last=m.when;return title+doseRow(m)})}
 <div class="pad">${hydration()}<div>${taken(list)?button('complete','완료 기록 '+taken(list)+'건 '+(completed?'접기':'펼치기')):''}</div></div>
 ${completed?map(list.filter(m=>m.at),doseRow):''}
 <div class="pad">${filter<0&&state.cards[today]!=null?award():''}${line('gallery','동물 도감 · '+earned().length+'/'+total)}</div>`
}
function cupRows(list){
 const water=countCups(list)
 return `<h3>물 ${water}잔 · 음료 ${list.length-water}잔</h3><div class="card">${map([...list].sort((a,b)=>a.at.localeCompare(b.at)),c=>{
 const i=state.cups.indexOf(c)
 return `<div class="row"><span>${name(c.p)} · ${escapeText(c.type)} · ${time(c.at)}</span>${button('change:'+i,'수정')}${button('cancel:'+i,'취소')}</div>`
 })}</div>`
}
const monthDays=()=>range(new Date(Date.UTC(date(month).getUTCFullYear(),date(month).getUTCMonth()+1,0)).getUTCDate()).map(i=>month+i)
const week=()=>range(7).map(i=>today-6+i)
const monthTitle=()=>date(month).getUTCFullYear()+'년 '+(date(month).getUTCMonth()+1)+'월'
function bars(days,values){
 const max=Math.max(1,...values.flat())
 const ticks=days.length===7?range(7):[0,7,14,21,days.length-1]
 return `<div class="bars">${map(values,(v,i)=>`<div role="img" aria-label="${label(days[i])} ${v.length===1?v[0]+'회':'물 '+v[0]+'잔 음료 '+v[1]+'잔'}" title="${label(days[i])} · ${v.join(' / ')}">${map(v,n=>`<i style="height:${100*n/max}%"></i>`)}</div>`)}</div><div class="ticks">${map(ticks,i=>`<span style="left:${(i+.5)*100/days.length}%">${date(days[i]).getUTCDate()}일</span>`)}</div>`
}
function graph(drink){
 const long=drink?drinkMonth:monthly, action=drink?'period':'range'
 const days=long?monthDays().filter(d=>drink||d<=today):week()
 const tabs=`<div class="wrap">${chip(action+':0',drink?'일주일':'최근 7일',!long)}${chip(action+':1','한 달',long)}</div>`
 if(drink){
 const lists=days.map(d=>cups(d,filter)),all=lists.flat(),water=countCups(all)
 const totals=new Map()
 for(const c of all)if(c.type!=='물')totals.set(c.type,(totals.get(c.type)||0)+1)
 return `<h3>물·음료 그래프</h3><div class="card">${tabs}<b>${long?monthTitle():'최근 7일'} · ${who(filter)}</b><div class="wrap"><span class="water">● 물 ${water}잔</span><span class="other">● 음료 ${all.length-water}잔</span></div>
 ${bars(days,lists.map(l=>[countCups(l),l.length-countCups(l)]))}
 <p>${[...totals].sort(([a,n],[b,k])=>k-n||a.localeCompare(b,'ko')).map(([c,n])=>escapeText(c)+' '+n+'잔').join(' · ')}</p></div>`
 }
 const logs=days.map(d=>doses(d,filter).filter(m=>m.at)),counts=[0,0,0,0]
 logs.flat().forEach(m=>counts[Math.floor(Number(m.at.slice(0,2))/6)]++)
 const maximum=Math.max(1,...counts.slice(1))
 return `<h3>시간대별 복약</h3><div class="card">${tabs}
 ${long?monthTitle()+' · 날짜별 복약 완료'+bars(monthDays(),monthDays().map((d,i)=>[logs[i]?.length||0])):''}
 <div>복약 ${logs.flat().length}회 · ${days.length}일 평균</div>
 ${map([1,2,3],i=>`<div class="row avg"><small>${pad(i*6)}–${(i+1)*6}시</small>${track(counts[i]/maximum)}<small>${(counts[i]/days.length).toFixed(2)}회/일</small></div>`)}</div>`
}
function history(){
 const days=monthDays(), all=days.filter(d=>d<=today).flatMap(d=>doses(d,filter)), recent=week().flatMap(d=>doses(d,filter))
 let streak=0
 for(let d=today;d>=today-34;d--){
 const list=doses(d,filter)
 if(ratio(list)===1)streak++
 else if(list.length&&d<today)break
 }
 const list=doses(chosen,filter), drinks=cups(chosen,filter)
 return `<div class="pad"><div class="wrap">${map([-1,...people()],i=>chip('filter:'+i,who(i),filter===i))}</div>
 ${line('review','최근 7일 복약','예정 '+recent.length+'회 중 '+taken(recent)+'회 기록')}
 <div>연속 완료 ${streak}일 · ${date(month).getUTCMonth()+1}월 ${all.length?'완료 '+Math.round(ratio(all)*100)+'%':'예정 없음'}</div>
 <div class="card"><div class="row">${button('month:-1','‹','','aria-label="이전 달" '+(month<=today-34?'disabled':''))}<b class="grow center">${monthTitle()}</b>${button('month:1','›','','aria-label="다음 달" '+(days.at(-1)>=today?'disabled':''))}</div>
 <div class="calendar">${map(weekdays,w=>'<b>'+w+'</b>')}${'<i></i>'.repeat(date(month).getUTCDay())}
 ${map(days,d=>{
 const l=d<=today?doses(d,filter):[],r=ratio(l)
 return button('day:'+d,`<span class="${r===1?'all':''}" style="--done:${100*r}%">${date(d).getUTCDate()}</span>`,'',`aria-label="${label(d)} ${taken(l)}/${l.length}" ${chosen===d?'aria-current="date"':''} ${d>today?'disabled':''}`)
 })}</div><small>● 모두 기록　◔ 일부　○ 기록 없음</small></div>
 ${graph(false)}${line('charts',charts?'물·음료 그래프 접기':'물·음료 그래프')}${charts?graph(true):''}
 <section id="day"><div class="row"><div><h3>${label(chosen)} ${weekdays[date(chosen).getUTCDay()]}요일</h3><small>예정 ${list.length}회 중 ${taken(list)}회 기록</small></div>
 ${button('day:'+(chosen-1),'‹','','aria-label="이전 날" '+(chosen<=today-34?'disabled':''))}${button('day:'+(chosen+1),'›','','aria-label="다음 날" '+(chosen>=today?'disabled':''))}</div>
 ${map(list,doseRow)}${drinks.length?cupRows(drinks):''}</section></div>`
}
const active=p=>state.meds.filter(m=>m.p===p&&m.end==null)
const options=(items,sel)=>map(items,(v,i)=>`<option value="${i}" ${sel===i?'selected':''}>${v}</option>`)
const ownerSelect=()=>`<label>이 휴대폰 사용자<select id="owner" required><option value="">선택해 주세요</option>${options(peopleById(),state.owner)}</select></label>`
const peopleById=()=>state.people.map((_,i)=>name(i))
const sample='DEMO01'
function family(){
 return `<div class="pad"><p>누가 무엇을 먹는지 정해요</p><h3>구성원 ${state.people.length}명</h3>
 <div class="card">${map(peopleById(),(n,p)=>line('member:'+p,`<div class="row">${avatar(p)}<div>${n}<small>${active(p).map(m=>escapeText(m.title)).join(', ')}</small></div>${active(p).length}개</div>`))}</div>
 ${button('add',icon(2)+' ＋ 가족 추가')}${cat(0,true)}
 <h3>여러 휴대폰에서</h3><div class="card"><b>가족 휴대폰과 함께 보기</b><p>예시 코드로만 체험해요. 실제 전송이나 동기화는 없어요.</p>
 ${state.created?`<div>${escapeText(state.family)} · 공유 시작 예시</div>`:''}
 ${state.joined>=0?`<div>${name(state.joined)} · 참여 완료 (예시)</div>`:''}
 ${button(state.created?'invite':'start',state.created?'초대 코드 만들기':'공유 시작하기','primary full')}
 ${button('join','초대 코드로 참여')}</div></div>`
}
function member(p){
 sheet(name(p),`<h3>약·영양제 ${active(p).length}개</h3>${map(active(p),m=>line('med:'+state.meds.indexOf(m),escapeText(m.title),time(m.slot<0?m.custom:state.slots[m.slot])+' · '+(m.days.length===7?'매일':m.days.map(d=>weekdays[d]).join(' '))))}
 ${button('new:'+p,'＋ 약·영양제 추가','primary full')}${button('view:'+p,'오늘 복약 보기')}${button('records:'+p,'기록 보기')}`)
}
function nextAlarm(){
 if(!state.alarm)return '알림을 껐어요.'
 for(let delta=0;delta<=7;delta++){
 const m=doses(today+delta).find(m=>!m.at&&(delta||m.when>clock()))
 if(m)return '다음 알림 예시 · '+label(today+delta)+' '+time(m.when)+' · '+name(m.p)+' · '+escapeText(m.title)
 }
 return '예정된 알림이 없어요.'
}
const warning='<p>예시 이름만 사용해 주세요. 새로고침하면 사라져요.</p>'
function medEditor(p,id=-1){
 const med=state.meds[id]??{title:'',amount:'',slot:0,days:range(7)}
 form(id<0?'약·영양제 추가':'약·영양제 수정',warning+field('titleInput','이름',med.title,'text','required placeholder="예: 유산균"')+
 `<div class="wrap">${map(['종합비타민','비타민 C','오메가3','유산균'],(v,i)=>button('preset:'+i,v,'choice'))}</div>
 ${field('amount','한 번에 먹는 양',med.amount)}
 <label>먹는 시각<select id="slot">${options([...slots.map((v,i)=>v+' · '+time(state.slots[i])),'시각 직접 정하기'],med.slot<0?4:med.slot)}</select></label>
 <div id="direct" ${med.slot<0?'':'hidden'}>${field('customTime','시각 직접 정하기',med.custom||'09:00','time')}</div>
 <h3>먹는 요일</h3><div class="wrap">${map([1,2,3,4,5,6,0],d=>`<label><input type="checkbox" name="days" value="${d}" ${med.days.includes(d)?'checked':''}> ${weekdays[d]}</label>`)}</div>`,id<0?'등록하기':'저장',()=>{
 const days=[...dialog.querySelectorAll('input:checked')].map(e=>+e.value)
 const title=value('titleInput'),slot=+value('slot')
 if(!days.length||!title||slot===4&&!value('customTime'))return fail('이름과 먹는 시각, 요일을 확인해 주세요.')
 const next={p,title,days,slot:slot===4?-1:slot,custom:value('customTime'),amount:value('amount'),start:today}
 if(id>=0){
 med.end=today
 const old=today+'_'+id
 if(state.logs[old]&&days.includes(date(today).getUTCDay()))state.logs[today+'_'+state.meds.length]=state.logs[old]
 delete state.logs[old]
 }
 state.meds.push(next)
 if(ratio(doses(today))!==1)reward()
 render();member(p)
 })
 $('#slot').onchange=e=>$('#direct').hidden=e.target.value!=='4'
}
function invite(){
 sheet('가족 초대 코드',`<p>가족 휴대폰에서 ‘초대 코드로 참여’를 누르고 이 코드를 넣으면 돼요.</p><div class="code">${sample}</div><p>체험 전용 코드예요. 실제 앱에서는 한 시간 동안 쓸 수 있는 코드가 만들어져요.</p><div class="split">${button('copy','복사 예시','outline')}${button('send','코드 보내기','primary')}</div><p id="simulation" role="status">실제로 복사하거나 전송하지 않아요.</p>${button('join','초대 코드로 참여','full')}`)
}
function settings(){
 return `<div class="pad"><h3>이 휴대폰</h3>${line('owner','이 휴대폰 사용자',(state.owner>=0?name(state.owner)+' · ':'')+'선택한 사람이 오늘 맨 위에 보여요')}
 <h3>보기</h3><div class="card">글자 크기<div class="wrap">${map(['작게','보통','크게','아주 크게','최대'],(v,i)=>chip('size:'+i,v,i===state.size))}</div></div>
 <h3>알림</h3><div class="card">${chip('alarm','복용 시간 알림 · '+(state.alarm?'켜짐':'꺼짐'),state.alarm)}<p>${nextAlarm()}</p><p>시간 설정만 체험해요. 기기에 알림을 보내지 않아요.</p></div>
 <h3>우리 집 시간대</h3><div class="card">${map(slots,(s,i)=>line('slot:'+i,s+' · '+time(state.slots[i])))}</div>
 ${button('reset','예시 데이터 초기화','outline full')}</div>`
}
function render(top=false){
 const focus=document.activeElement?.dataset?.do,scroll=main.scrollTop
 phone.classList.toggle('backgroundCat',tab===1||tab===3)
 if(!$('#backgroundCat'))main.insertAdjacentHTML('beforebegin','<div aria-hidden="true" id="backgroundCat">'+cat(0,true)+'</div>')
 phone.style.fontSize=[14.4,16,18.4,20.8,24][state.size]+'px'
 $('header').innerHTML=`<h1>${tab?titles[tab]:label(today)}</h1>`+(tab?'':button('pickFilter',icon(2),'','aria-label="복약 목록 가족 선택"')+button('share',icon(4),'','aria-label="오늘 현황 보내기 예시"'))
 $('nav').innerHTML=map(titles,(title,i)=>button('tab:'+i,icon(i)+title,'',i===tab?'aria-current="page"':''))
 main.innerHTML=[home,history,family,settings][tab]()
 main.scrollTop=top?0:scroll
 if(!dialog.open&&focus)restore(focus)
}
function restore(key){
 if(!key)return
 if(key.startsWith('eat:'))key='complete'
 if(key==='pick'&&main.querySelector('[data-do=water]'))key='water'
 if(key==='start'&&state.created)key='invite'
 if(key.startsWith('drink:')||key==='custom')key='types'
 const target=[...phone.querySelectorAll('button')].find(b=>b.dataset.do===key&&!dialog.contains(b))
 ;(target||main).focus({preventScroll:true})
}
function sheet(title,html){
 if(!dialog.open)origin=document.activeElement?.dataset?.do||'gallery'
 dialog.innerHTML=`<div class="row"><h2 id="title">${title}</h2>${button('close','닫기')}</div>${html}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('button').focus()
}
dialog.onclose=()=>{if(!dialog.open)restore(origin)}
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
const value=id=>$('#'+id).value.trim().replace(/\s+/g,' ')
function fail(message){$('#error').textContent=message}
function form(title,body,action,submit){
 sheet(title,`<form autocomplete="off">${body}<p role="alert" id="error"></p><button class="primary full">${action}</button></form>`)
 dialog.querySelector('form').onsubmit=e=>{e.preventDefault();submit()}
}
function toast(text){
 clearTimeout(toastTimer);$('#notice').textContent=text
 toastTimer=setTimeout(()=>$('#notice').textContent='',2200)
}
function update(top=false){
 if(dialog.open)dialog.close()
 render(top)
}
function go(t,p=-1){
 toast('')
 tab=t;filter=p;expanded=completed=false
 update(true)
}
function addCup(type){
 const p=drinkPerson()
 state.cups.push({p,d:today,type,at:clock()})
 if(type!=='물')state.last=type
 expanded=false;render()
 toast(state.people[p]+' · '+type+' 한 잔 기록했어요')
}
function editTime(title,initial,save){
 form(title,field('when','시각',initial,'time','required'),'저장',()=>{save(value('when'));update()})
}
function showCups(){
 sheet(name(drinkPerson())+'의 물·음료',cupRows(cups(today,drinkPerson())))
}
function finishDose(key){
 state.logs[key]=clock()
 const won=reward()
 render(won&&tab===0)
 if(won)toast('')
 if(won)sheet('오늘도 잘 챙겼다냥!',award()+button('gallery','동물 도감 · '+earned().length+'/'+total,'primary full'))
 else toast('복약 완료 · '+time(state.logs[key]))
}
document.addEventListener('click',e=>{
 const control=e.target.closest('[data-do]')
 if(!control)return
 const [action,arg]=control.dataset.do.split(':'),i=Number(arg)
 const d=tab===1?chosen:today
 if(action!=='drink'&&action!=='water')toast('')
 switch(action){
 case 'close':return dialog.close()
 case 'reset':return sheet('처음부터 다시 해 볼까요?',`<p>추가한 기록과 설정이 사라지고 처음 예시로 돌아가요.</p>${button('confirm','초기화','primary full')}`)
 case 'confirm':seed();toast('초기화했어요');return update(true)
 case 'tab':return go(i)
 case 'filter':filter=i;expanded=false;return update(true)
 case 'pickFilter':return sheet('가족 선택',personButtons('filter',true))
 case 'share':return sheet('오늘 현황 보내기',`<p>미리보기예요. 실제로 전송하지 않아요.</p>${map(people(),p=>`<div class="card">${name(p)} · ${taken(doses(today,p))}/${doses(today,p).length} 완료</div>`)}`)
 case 'pick':return sheet('물·음료 기록할 가족',personButtons('person'))
 case 'person':person=i;expanded=false;update();return $('[data-do=water]').scrollIntoView({block:'nearest'})
 case 'eat':{
 const key=d+'_'+i
 if(state.logs[key])return
 if(d<today)return editTime('실제로 먹은 시각',state.slots[0],t=>state.logs[key]=t)
 return finishDose(key)
 }
 case 'undo':delete state.logs[arg];if(d===today)reward();toast('복약 기록을 취소했어요');break
 case 'edit':return editTime('복약 시각 수정',state.logs[arg],t=>state.logs[arg]=t)
 case 'complete':completed=!completed;render()
 if(completed)$('[data-do=complete]').scrollIntoView({block:'start'})
 return
 case 'gallery':return gallery()
 case 'water':return addCup('물')
 case 'types':expanded=!expanded;render()
 if(expanded)$('[data-do=types]').scrollIntoView({block:'start'})
 return
 case 'drink':return addCup(state.choices[i])
 case 'remove':{
 const draft=$('#custom').value
 state.choices.splice(i,1);render();$('#custom').value=draft;return
 }
 case 'custom':{
 const type=value('custom')
 if(!type||type==='물')return toast('물 이외의 음료 이름을 적어 주세요')
 if(!state.choices.includes(type))state.choices.push(type)
 return addCup(type)
 }
 case 'cups':return showCups()
 case 'cancel':state.cups.splice(i,1);if(dialog.open){render();return showCups()}break
 case 'change':return editTime('마신 시각 수정',state.cups[i].at,t=>state.cups[i].at=t)
 case 'range':monthly=!!i;break
 case 'period':drinkMonth=!!i;break
 case 'charts':charts=!charts;render()
 if(charts)$('[data-do=charts]').scrollIntoView({block:'start'})
 return
 case 'day':
 chosen=i;month=chosen-date(chosen).getUTCDate()+1;update()
 return $('#day').scrollIntoView({block:'start'})
 case 'month':
 month=i<0?month-date(month-1).getUTCDate():month+monthDays().length
 chosen=Math.min(today,monthDays().at(-1),month+date(chosen).getUTCDate()-1)
 break
 case 'review':return sheet('최근 7일 복약',map(week().reverse(),d=>line('day:'+d,label(d),taken(doses(d,filter))+'/'+doses(d,filter).length+' 완료')))
 case 'member':return member(i)
 case 'view':return go(0,i)
 case 'records':return go(1,i)
 case 'new':return medEditor(i)
 case 'med':return medEditor(state.meds[i].p,i)
 case 'preset':$('#titleInput').value=control.innerText;return
 case 'add':return form('가족 추가',warning+field('nickname','이름 또는 호칭','','text','required placeholder="예: 이모"'),'추가하기',()=>{
 const n=value('nickname')
 if(!n||state.people.includes(n))return fail('서로 다른 예시 호칭을 적어 주세요.')
 state.people.push(n);render();member(state.people.length-1)
 })
 case 'start':return form('가족 공유 시작','<h3>가족 휴대폰과 함께 챙겨요</h3><p>실제 앱에서는 참여한 가족이 기록을 함께 보고 고칠 수 있어요. 코드는 가족에게만 보내 주세요.</p><p>체험판은 예시 코드만 만들어요. 기록은 전송하지 않아요.</p>'+field('familyName','가족 이름','우리 가족')+ownerSelect(),'가족 공유 시작하기',()=>{
 state.family=value('familyName')||'우리 가족';state.owner=+value('owner');state.created=true;render();invite()
 })
 case 'invite':return invite()
 case 'copy':$('#simulation').textContent='복사 예시 · '+sample+' (클립보드 변경 없음)';return
 case 'send':$('#simulation').textContent='메시지 미리보기 · 우리 가족 초대 코드 '+sample+' (전송 안 됨)';return
 case 'join':return form('초대 코드로 참여','<p>다른 휴대폰에서 참여하는 예시예요. 실제 코드는 입력하지 마세요.</p><p>체험 전용 코드 <b>'+sample+'</b></p><label>영문과 숫자 6자리<input id="code" class="code" maxlength="6" autocomplete="off" required></label>','참여하기',()=>{
 if(value('code').toUpperCase()!==sample)return fail('코드가 맞지 않아요. 예시 코드 DEMO01을 입력해 주세요.')
 sheet('이 휴대폰 사용자','<p>가족 기록에 참여할 예시 구성원을 골라 주세요. 실제 기기 연결은 없어요.</p>'+personButtons('joined'))
 })
 case 'joined':state.joined=i;update();return sheet('참여 완료',`<p>${name(i)} 님이 예시 가족에 참여했어요. 실제 공유는 시작되지 않았어요.</p>${button('view:'+i,'오늘 복약 보기','primary full')}`)
 case 'owner':return sheet('이 휴대폰 사용자',personButtons('setOwner')+button('setOwner:-1','선택 안 함','full'))
 case 'setOwner':state.owner=i;person=-1;return update()
 case 'alarm':state.alarm=!state.alarm;break
 case 'size':state.size=i;break
 case 'slot':return editTime(slots[i]+' 알림 시간',state.slots[i],v=>state.slots[i]=v)
 }
 render()
})
seed()
render()
