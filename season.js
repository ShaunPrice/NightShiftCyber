import {visibility,present,speakingBlock} from './conference.js'
import {initFrameworks,studyDomain,topicsForShift,studyTopics,focusSlots,recordSkills,sources} from './frameworks.js'
import {context,examCopy} from './terminology.js'
import {banks} from './exambank.js'
import {dialogue,needs} from './dialogue.js'
import {enquiries,researchChoices} from './research-dialogue.js'
import {research} from './research.js'

export const firms={
 strategy:['Strategy consulting','Top-tier board advisory and transactions.','Strategy analyst','Engagement manager','Associate partner','Strategy partner'],
 assurance:['Global advisory','Large multidisciplinary audit and consulting firm.','Advisory associate','Advisory manager','Advisory director','Advisory partner'],
 integrator:['Major technology firm','Large-scale IT transformation and cyber delivery.','Implementation analyst','Delivery consultant','Programme lead','Consulting director'],
 regional:['Mid-tier consulting','Regional clients and growing practices.','Regional analyst','Senior adviser','Regional principal','Practice partner'],
 boutique:['Small consultancy','Hands-on work in a small specialist team.','Junior consultant','Senior consultant','Principal consultant','Managing partner'],
 vendor:['Vendor consulting','Product implementation and customer success.','Solutions associate','Solutions consultant','Principal consultant','Head of professional services']
}
export const additional={...firms,mssp:['MSSP','Defend multiple clients at a managed security provider.','Managed SOC analyst','Service lead','Client security director','Head of managed security']}
export const credentials={cism:'Security management',cissp:'Security professional',cisp:'Information security practice',sabsa:'Business-driven architecture',applied:'Standards, architecture, AI and quantum'}
export const associations={
 leaders:['Security leaders forum','Sponsor roundtables and board briefings.','sponsor'],
 practitioners:['Defenders guild','Incident simulation and peer exchange.','peer'],
 designers:['Architecture circle','Design critiques and mentoring.','mentor']
}
export const contacts={peer:'Shift colleague',mentor:'Senior adviser',sponsor:'Practice sponsor'}
export const gatherings=[
 ['After-work coffee','peer',2,4,'An informal introduction helps you meet the next shift.'],
 ['Community dinner','peer',3,7,'You swap career stories and arrange a follow-up.'],
 ['Technical meetup','mentor',2,5,'A reviewer offers feedback on your design portfolio.'],
 ['Regional conference','sponsor',3,9,'You connect with leaders across three organisations.'],
 ['Conference papers','sponsor',4,9,'Submit a proposal or present an accepted paper.'],
 ['Volunteer at a chapter','mentor',4,7,'You co-host a practical clinic for new members.']
]
export const technical=p=>!['audit','ciso','strategy','assurance','regional'].includes(p)
export const specialism=p=>['arch','enterprise','design'].includes(p)?'sabsa':['test','soc','integrator','mssp'].includes(p)?'cissp':['ciso','strategy','assurance','regional'].includes(p)?'cism':'cisp'
export const route=s=>s.level<3?'core':s.path
export const stamp=s=>route(s)+'-'+s.level
export const shiftKey=s=>stamp(s)+'-'+s.step
export function enrich(s){
 if(!s)return s
 initFrameworks(s)
 s.profile??={name:'Operator',team:'Night crew',company:'The mutual',pace:'self'}
 s.awards??=[];s.mentoring??={};s.certificates??={};s.memberships??={};s.friends??={peer:0,mentor:0,sponsor:0}
 s.examRecords??=[];s.tracks??={};s.records??=[];s.interviews??={};s.meetings??={};s.shifts??={};s.practised??=[];s.earned??=[];s.decisions??={}
 s.recall??=[];s.retained??=0;s.started??=Date.now();s.appointments??=[]
 return s
}
export function shuffle(values){
 let a=values.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export const pool=()=>Object.values(banks).flat()
let questions
function item(id){
 questions??=new Map(pool().map(q=>[q.id,q]))
 return questions.get(id)
}
export function examSet(s,k,focus=s.frameworks.standards[0]){
 if(k==='applied'&&(s.needsFrameworks||s.frameworks.policy==='board'||s.frameworks.delivery==='board'))throw Error('Framework choice pending')
 if(!s.frameworks.standards.includes(focus))throw Error('Select an active standard')
 const f=s.frameworks
 const deck=banks[k],previous=new Set(s.examRecords.filter(a=>a.key===k).slice(0,2).flatMap(a=>a.ids))
 const ids=[],groups=new Set()
 // Keep the tier mix while covering all eight CISSP domains. The fractional
 // 13% slots rotate so no one tied domain always loses its third question.
 if(k==='applied'||k==='cissp'){
  const fewer=shuffle([3,4,5,7])[0]
  const slots=k==='applied'?focusSlots(f,focus):shuffle([1,2,3,4,5,6,7,8].flatMap(d=>Array([2,6,8,fewer].includes(d)?2:3).fill(d)))
  const tiers=k==='applied'?[1,2,2,3,2,1,3,2,2,3,1,2,3,2,2,1,1,2,3,3]:shuffle([1,1,1,1,1,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3])
  slots.forEach((slot,i)=>{
   const candidates=deck.filter(q=>q.tier===tiers[i]&&(k==='applied'?q.topic:studyDomain(q))===slot&&!groups.has(q.id.slice(0,q.id.lastIndexOf('-'))))
   const q=shuffle(candidates).sort((a,b)=>Number(previous.has(a.id))-Number(previous.has(b.id)))[0]
   ids.push(q.id);groups.add(q.id.slice(0,q.id.lastIndexOf('-')))
  })
 }else for(const tier of [1,2,3]){
  const options=shuffle(deck.filter(q=>q.tier===tier)).sort((a,b)=>Number(previous.has(a.id))-Number(previous.has(b.id)))
  const n=[0,5,9,6][tier]
  let taken=0
  for(const q of options){
   const g=q.id.slice(0,q.id.lastIndexOf('-'))
   if(groups.has(g))continue
   ids.push(q.id);groups.add(g)
   if(++taken===n)break
  }
 }
 if(ids.length!==20)throw Error('Incomplete bank')
 s.exam={key:k,ids,...(k==='applied'?{focus:studyTopics(f,focus)}:{}),orders:ids.map(()=>shuffle([0,1,2,3])),picks:[]}
}
export function examQuestion(s){
 const e=s.exam
 return examCopy(e.frameworks||s.frameworks,item(e.ids[e.picks.length]),e.focus?.[0])
}
export function examPick(s,i){
 const e=s.exam;if(!e||!Number.isInteger(i)||i<0||i>3)return
 e.picks.push(e.orders[e.picks.length][i])
 if(e.picks.length<20)return
 const score=e.picks.filter(x=>x===0).length
 const result={...e,score,week:s.week,issued:Date.now()}
 s.examRecords.unshift(result);s.examRecords.length=Math.min(24,s.examRecords.length)
 if(score>=16&&!s.certificates[e.key])s.certificates[e.key]={score,week:s.week,issued:result.issued}
 recordSkills(s,result,banks[e.key])
 s.exam=null
 return result
}
export const reviewExam=(s,e)=>e.ids.map((id,i)=>({q:examCopy(e.frameworks||s.frameworks,item(id),e.focus?.[0]),chosen:e.picks[i]}))
export const days=s=>new Set(Object.values(s.shifts).map(v=>new Date(v).toDateString())).size
export const inCampaign=s=>s.profile.pace==='daily'
export const restDue=s=>s.phase==='rest'&&inCampaign(s)&&s.nextShift>Date.now()
export function retireShift(s){
 s.shifts[shiftKey(s)]=Date.now()
 let midnight=new Date();midnight.setHours(24,0,0,0)
 s.nextShift=midnight.getTime()
}
export function assignment(s){
 const ids=[],i=s.step
 if(s.level===6){
  const j=technical(s.path)
  // Every executive track covers directors and privacy obligations.
  const legal=j?[[0,4],[10,12],[13,16]][i]:[[0,2,4,6],[1,5,10,12],[3,8,13,16]][i]
  const rotation=['soc','test','design','arch','enterprise','integrator','boutique','vendor','mssp','audit','ciso','strategy','assurance','regional'].indexOf(s.path)
  const rotate=(n,lo,count)=>lo+((n-lo+rotation)%count)
  for(let n of legal)ids.push('law:'+(n<4?rotate(n,0,4):n<10?rotate(n,4,6):n<12?rotate(n,10,2):n===12?12:rotate(n,13,5)))
  if(j)for(const k of [0,1])ids.push('cloud:'+(6*i+(rotation*2+k)%6))
 }else{
  const levels=[[1,1,1,2],[1,1,2,2],[1,2,2,3],[2,2,3,3],[2,3,3,3]][s.level-1]
  const keys=['cisp',specialism(s.path),['cism','sabsa','cissp'][i],specialism(s.path)]
  for(let n=0;n<4;n++){
   const choices=shuffle(banks[keys[n]].filter(q=>q.tier===levels[n]&&!ids.includes(q.id))).sort((a,b)=>Number(s.practised.includes(a.id))-Number(s.practised.includes(b.id)))
   ids.push(choices[0].id)
  }
 }
 // Keep the legal and cloud research intact. Add a pair of workplace
 // questions to every shift. Freeze the draw until the assignment ends.
 const tier=s.level<3?1:s.level<5?2:3
 for(const topic of topicsForShift(s)){
  const candidates=shuffle(banks.applied.filter(q=>q.topic===topic&&q.tier===tier&&!ids.includes(q.id)))
  const next=candidates.sort((a,b)=>Number(s.practised.includes(a.id))-Number(s.practised.includes(b.id)))[0]
  ids.push(next.id)
 }
 s.assignment={ids,pos:0,orders:ids.map(()=>shuffle([0,1,2,3])),misses:0}
 s.phase='assignment'
}
export function task(s,selected){
 const a=s.assignment,id=a.ids[a.pos], [k,i]=id.split(':')
 if(k==='law'||k==='cloud'){
  const source=research[k][i], c=context(s.frameworks,id)
  const {text,context:resolved}=dialogue(c,enquiries[k][i],k)
  const choices=researchChoices(c,k,i)
  const options=choices.map((value,j)=>[value,source.options[j][1]+' '+(k==='law'?'Check the governing instrument before updating ':'Verify the service evidence before revising ')+needs[c.scope]+'.'])
  return {...source,id,brief:text,options,context:resolved,tag:k==='law'?'Australian law':'Cloud architecture'}
 }
 const q=examCopy(s.frameworks,item(id),selected)
 return {id,context:q.context,cissp:studyDomain(q),subject:q.topic,sources:q.topic?[sources[q.topic]]:undefined,tag:q.topic?'Applied defence':'Applied practice',title:q.domain,brief:q.q,options:q.choices.map((v,i)=>[v,q.reasons[i]]),evidence:'',topic:k.split('-')[0].toUpperCase()}
}
export function assessTask(s,position){
 const a=s.assignment, c=task(s), chosen=a.orders[a.pos][position]
 if(!Number.isInteger(chosen)||a.result)return
 if(chosen!==0){a.misses++;s.energy=Math.max(0,s.energy-2)}
 a.result={chosen}
}
export function advanceTask(s){
 const a=s.assignment
 if(!a.result)return
 if(a.result.chosen!==0){a.orders[a.pos]=shuffle([0,1,2,3]);a.result=null;return}
 s.practised.push(a.ids[a.pos]);a.pos++;a.result=null
 if(a.pos<a.ids.length)return
 const misses=a.misses;s.assignment=null
 return {misses}
}
export function eventLock(s,id){
 const what=gatherings[id]
 if(!what)return 'Unavailable'
 if(s.energy<10)return 'Rest before your next event'
 if(id===3&&(s.holds.freeze>s.week||s.holds.travel>s.week))return 'Conference travel paused'
 if(id===4)return speakingBlock(s)
 if(id===5&&!Object.keys(s.memberships).length)return 'Join a professional group first'
 if((s.meetings[id]||0)>s.week)return 'Next invitation in week '+s.meetings[id]
 return ''
}
export function meet(s,id,apply){
 if(eventLock(s,id))return false
 if(id===4)return present(s,apply)
 const [t,who,bond,gain,d]=gatherings[id]
 const bonus=Object.keys(s.memberships).some(k=>associations[k]?.[2]===who)?1:0
 s.friends[who]=Math.min(10,s.friends[who]+bond+bonus)
 s.meetings[id]=s.week+5
 apply(s,{weeks:id>=3?2:1,energy:-gain,network:gain+bonus*2},t,d)
 return true
}
export function shortlist(s){
 const cert=specialism(s.path),held=!!s.certificates[cert],any=Object.keys(s.certificates).length
 const required=s.level===3
 const need=required&&!held, rounds=s.interviews[stamp(s)]||0
 const friend=s.friends.sponsor,ally=s.friends.peer,advisor=s.friends.mentor
 const skill=Math.floor(.39*s.skill+.19*s.trust)+Math.min(6,Math.floor(s.clean/3))
 const relation=Math.min(23,Math.floor(.1*s.network+friend+ally*.55+advisor*.35))
 const paper=(held?9:0)+Math.min(5,(any-Number(held))*3)
 const target=[0,21,34,52,61,70,0][s.level]
 const score=skill+relation+paper+Math.min(45,rounds*8)
 const {socialBonus,talkBonus}=visibility(s)
 const pass=!need&&score>=target
 // Panel eligibility is deterministic. Draw only when the player applies.
 const chance=pass?Math.min(98,Math.min(68,44+score-target+rounds*4)+socialBonus+talkBonus):0
 return {cert,held,any,need,required,rounds,skill,relation,paper,target,score,pass,chance,socialBonus,talkBonus}
}
