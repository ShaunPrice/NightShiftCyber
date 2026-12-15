import {startApplication} from './hiring.js'
import {reviewPaper,present,speakingBlock} from './conference.js'
import {workplace} from './workplace-dialogue.js'
import {practical} from './practical.js'
import {context,allowed} from './terminology.js'
import {employerDefaults,resolve,checkFrameworks,describe,activeStandards} from './frameworks.js'
import {workplaces} from './workplaces.js'
import {additional,enrich,assignment,retireShift,inCampaign,shortlist,stamp} from './season.js'
import {cases} from './cases.js'
import {events} from './events.js'
Object.assign(cases,workplaces)
export const paths = {
  ...additional,
  soc:['SOC operator','Monitor threats and coordinate incident response.','SOC analyst','Incident responder','SOC manager','Head of security operations'],
  test:['Penetration tester','Plan authorised tests and verify fixes.','Associate tester','Penetration tester','Assurance lead','Head of security testing'],
  design:['Security designer','Build safe workflows that people can use.','Design analyst','Security designer','Lead security designer','Principal security designer'],
  arch:['Security architect','Secure applications, identities and cloud services.','Security engineer','Security architect','Lead security architect','Principal security architect'],
  enterprise:['Enterprise security architect','Set standards across the whole organisation.','Domain analyst','Domain architect','Enterprise security architect','Chief enterprise security architect'],
  audit:['Security auditor','Check the evidence behind security claims.','Audit associate','Security auditor','Audit manager','Director of technology audit'],
  ciso:['CISO','Lead security strategy, budgets and people.','Risk adviser','Security manager','Deputy CISO','Chief information security officer']
}
export const levels = ['Workplace basics','Cyber foundations','Specialist','Professional','Leadership','Executive']
export const fields = ['People','Process','Technology','Practical']
export const ranks = [['Beginner','I’m new to cyber security.',1],['Intermediate','I understand the basics of cyber defence.',2],['Advanced','I work in IT or cyber security.',3],['Expert','I lead security teams or design systems.',5]]
export const stats = {trust:'Trust',energy:'Energy',network:'Network',skill:'Skill',weeks:'weeks'}
export const activities=[
  ['study','Self-study','Practise with synthetic incident records.',{weeks:1,skill:6,energy:-4}],
  ['course','Formal training','Finish a supervised incident response course.',{weeks:4,skill:14,trust:4,energy:-7}],
  ['meet','Network locally','Meet a mentor at a security community night.',{weeks:1,network:9,energy:-4}],
  ['summit','Attend a conference','Compare handover practices with other teams.',{weeks:2,network:12,skill:5,energy:-6}],
  ['present','Present a talk','Share a sanitised case with prior approval.',{weeks:3,network:15,trust:10,energy:-9}],
  ['mentor','Mentor a colleague','Run a handover drill with the overnight team.',{weeks:2,trust:9,network:5,energy:-4}],
  ['leave','Take leave','Arrange cover and spend time away from work.',{weeks:2,energy:28}]
]
export function activityBlock(s,id){
  if(id==='leave')return s.energy>=100?'Fully rested':''
  if(s.energy<12)return 'Take leave to recover'
  if(id==='present')return speakingBlock(s)
  if(id==='course'||id==='summit'){
    if(s.holds.travel>s.week && id==='summit')return 'Travel paused until week '+s.holds.travel
    if(s.holds.freeze>s.week)return 'Budget frozen until week '+s.holds.freeze
  }
  return s.plans>=2?'Two activities used at this level':''
}
export const labs=[
 {title:'Verify the caller', brief:'Payroll received two messages about an account change. Open both records and choose a trusted way to verify the request.',items:[['Voice message · 09:04','“It’s Mel from Payroll. My pay is going to the wrong bank. Please call me back on extension 381 right away.”'],['Internal directory · Verified','Mel Tran  /  Payroll  /  Extension 318. Bank updates require a verified callback and a second approver.']],hint:'Which extension should you call?',good:'The trusted directory confirms 318. Keep the change on hold until Mel and a second approver confirm it.',bad:'Use a contact from a source you already trust. The number supplied in a new message may lead back to the sender.'},
 {title:'Override the bot',brief:'Our AI triage assistant has cleared the inbox. Review the four signals and flag the two that still need a human response.',items:['A customer export went to a personal mailbox.','An approved drill generated its scheduled test alert.','Payroll received an urgent bank change by voice note.','The backup job passed its scheduled checks.'],correct:[0,2],hint:'Select two signals to escalate.',good:'The export and payment change both need investigation. Known, verified scheduled activity can stay closed.',bad:'Compare the activity with confirmed schedules. Look for unexpected movement of data or money.'},
 {title:'Contain the leak',brief:'A service account is sending files outside Meridian. Arrange the response steps in the order required by our incident plan.',items:['Restore restricted access and monitor','Activate incident command and retain logs','Verify scope and replace exposed credentials','Suspend outbound sharing under the response plan'],correct:[1,3,2,0],hint:'Plan • Declare and preserve, contain, remediate, then recover. Tap in order.',good:'Containment limits further harm. The team verifies the cause and scope before restoring the service with monitoring.',bad:'Meridian requires incident activation before emergency changes. Stop the transfer before investigating the full scope and restore access last.'},
 {title:'Scope the assistant',brief:'A new assistant will summarise support tickets. Give it only the permissions it needs to prepare a draft.',items:['Read all customer history','Read the assigned, redacted ticket','Send replies without review','Write a private draft for review','Change ticket permissions'],correct:[1,3],hint:'Enable the minimum access. A human sends each reply.',good:'The assistant can read a redacted ticket and draft a summary. Separate human approval limits what a misleading ticket can cause.',bad:'A summary needs a narrow input and a draft destination. Review who can send, modify permissions or access unrelated records.'},
 {title:'Follow the sun',brief:'Our night shift is moving offshore. Divide six funded positions across the three teams without leaving a gap in cover.',items:['Sydney escalation leads','Overnight analysts','AI quality reviewers'],hint:'Two leads must stay local. Night coverage needs at least three analysts. A human must check AI decisions.',good:'A staffed night shift, named escalation leads and a dedicated human reviewer protect both teams from silent handover gaps.',bad:'Meet each minimum with all six people. An automated queue still needs a reviewer independent of the overnight analysts.'},
 {title:'Fund the recovery',brief:'The board has capped spending. Choose a portfolio that meets all three recovery objectives within budget.',items:['Isolated backups · $40k','AI triage licence · $25k','Joint recovery exercise · $20k','Offshore cover agreement · $30k','Operations wall upgrade · $20k'],cost:[40,25,20,30,20],correct:[0,2,3],hint:'$90k cap • Recover clean data, rehearse the plan and guarantee overnight staffing.',good:'Restore capacity, tested procedures and named overnight staff provide evidence the organisation can recover. Schedule a follow-up exercise.',bad:'Each purchase needs to cover a stated objective. Triage speed and wall displays cannot demonstrate a reliable recovery.'}
]
export function checkLab(level,input){
  if(level===1)return input==='318'
  if(level===5)return input[0]===2 && input[1]===3 && input[2]===1
  const target=labs[level-1].correct
  return target.length===input.length && target.every((v,i)=>level===3 ? input[i]===v : input.includes(v))
}
export const role=s=>s.level<=2?['Staff member','Cyber trainee'][s.level-1]:paths[s.path][s.level-1]
export const key=s=>s.level<3?'core':s.path
export const index=s=>(s.level<3?s.level-1:s.level-3)*3+s.step
export function current(s){
 if(s.phase==='event')return workplace(s.frameworks,clip(s),events[s.event])
 const c=s.step===3?labs[s.level-1]:cases[key(s)][index(s)]
 if(!c||s.phase!=='case')return c
 return s.step===3?practical(context(s.frameworks,clip(s)),c,s.level):workplace(s.frameworks,clip(s),c)
}
export const clip=s=>s.phase==='event'?'events-'+s.event:s.step===3?'lab-'+s.level:key(s)+'-'+index(s)
export function fresh(path,level,frameworks=resolve(employerDefaults())){
  return enrich({version:1,frameworks,path,level,start:level,week:1,phase:'case',step:0,energy:82,trust:70,network:8*level,skill:10*level,history:[],holds:{},plans:0,turn:0,retries:0,bookmarks:{},decisions:{},earned:[],attempts:0,clean:0,feedback:null,offshore:false,ai:false,order:[],market:'Steady',marketEnd:0})
}
export const effectsText=d=>Object.entries(d).filter(([,v])=>v).map(([k,v])=>(v>0?'+':'')+v+' '+(k==='weeks'&&v===1?'week':stats[k])).join('   ·   ')
export function apply(s,d,what,notes=''){
  const before={...s}
  for(const [k,v] of Object.entries(d)){
    if(k==='weeks')s.week+=v
    else s[k]=Math.max(0,Math.min(100,s[k]+v))
  }
  let actual=Object.fromEntries(Object.keys(d).map(k=>[k,k==='weeks'?s.week-before.week:s[k]-before[k]]))
  s.history.unshift({week:s.week,field:s.step,what,notes,delta:effectsText(actual),path:s.path,level:s.level})
  if(s.marketEnd<=s.week)s.market='Steady'
  reviewPaper(s)
  return effectsText(actual)
}
export function activity(s,id){
  const item=activities.find(a=>a[0]===id)
  if(!item||activityBlock(s,id))return
  if(id==='present')return present(s,apply)
  if(id!=='leave')s.plans++
  const person={meet:'peer',summit:'sponsor',present:'sponsor',mentor:'mentor'}[id]
  if(person)s.friends[person]=Math.min(10,s.friends[person]+2)
  return apply(s,item[3],item[1],item[2])
}
export function assess(s,ok,choice,why){
  const c=current(s)
  s.attempts++
  const delta=ok?{trust:3,skill:s.retries?3:5,energy:-3,weeks:2}:{energy:-3,trust:-3,weeks:1}
  if(ok&&!s.retries)s.clean++
  if(!ok)s.retries++
  s.feedback={ok,choice,why,delta:apply(s,delta,(ok?'Passed · ':'Review · ')+c.title,c.context.title+' · '+c.context.record+' · '+why)}
}
// Conditions persist across cases and transfers. Week numbers are absolute.
function trigger(s,id){
  let w=s.week, hold=(k,n)=>s.holds[k]=Math.max(s.holds[k]||0,w+n)
  switch(id){
    case 'offshore':s.offshore=true;return 'Night operations now run offshore. Future transfers benefit from a wider network.'
    case 'automation':s.ai=true;return 'AI now handles initial triage. Specialist progression requires extra training.'
    case 'travel':hold('travel',14);return 'New conference travel requests are suspended for 14 weeks.'
    case 'talk':hold('talk',12);return 'New external speaking requests are paused for 12 weeks.'
    case 'freeze':hold('freeze',16);s.market='Hiring freeze';s.marketEnd=w+16;return 'Promotion, transfers and course funding are frozen for 16 weeks.'
    case 'pay':hold('freeze',10);s.market='Downturn';s.marketEnd=w+15;return 'The downturn delays promotions and new hires for 10 weeks.'
    case 'boom':s.market='Boom';s.marketEnd=w+16;s.holds.freeze=w;return 'Hiring reopens. Transfers are four weeks faster during the boom.'
    case 'breach':s.market='Attack surge';s.marketEnd=w+9;hold('travel',9);return 'Incident coverage takes priority over travel for nine weeks.'
    case 'redundancy':return 'Your skills and completed challenges carry over. A new employer requires an interview.'
    case 'model':s.ai=true;return 'The new model makes AI quality checks part of the promotion review.'
    default:return ''
  }
}
// An earlier choice can pay off (or fall due) months later.
export function followUp(s){
 const id=events[s.event]?.id
 const d=s.decisions||{}
 const notes={
   vendor:['The paired handover earned you an ally in Manila. They offer to help onboard Pune.',{network:6,trust:4}],
   model:['Your earlier supervision work caught a change in the evaluation data.',{skill:5,energy:4}],
   breach:['Your response training means you can relieve another shift lead.',{trust:6,energy:3}],
   keynote:['Your revised draft earned you a contact on the programme committee.',{network:6}],
   redundancy:['The contacts you made during the hiring freeze have already lined up interviews.',{weeks:-3,network:5}],
   pay:['Keeping a sponsor on the project gives you a voice in the budget meeting.',{trust:5}]
 }
 const triggers={vendor:['offshore',0],model:['automation',0],breach:['training',0],keynote:['talk',0],redundancy:['freeze',2],pay:['boom',2]}
 const [prior,choice]=triggers[id]||[]
 if(prior && d[prior]===choice)return notes[id]
 if(id==='vendor'&&d.offshore===1)return ['The rushed earlier handover left gaps. You spend a week rebuilding working agreements.',{weeks:1,energy:-4}]
 if(id==='model'&&d.automation===2)return ['Your incident records give the reviewers a baseline to compare versions.',{trust:5}]
 if(id==='boom'&&d.politics===0)return ['The co-authored fraud analysis appears in your portfolio. The recruiter recognises it.',{network:5}]
 return null
}
export function eventDelta(s,i){
 const e=events[s.event], changes=e.choices[i][2]
 const d={...changes,weeks:changes.weeks||1}
 if(e.id==='redundancy'&&i===0)d.weeks=Math.max(2,d.weeks+6-Math.floor(s.network/20))
 const follow=followUp(s)
 if(follow)for(const [k,v] of Object.entries(follow[1]))d[k]=(d[k]||0)+v
 d.weeks=Math.max(1,d.weeks)
 return d
}
export function decide(s,i){
 const e=current(s), [choice,why]=e.choices[i]
 const d=eventDelta(s,i),note=followUp(s)?.[0]||''
 const delta=apply(s,d,e.title,[e.context?.title,choice,why,note].filter(Boolean).join(' '))
 s.decisions??={}
 s.decisions[e.id]=i
 const consequence=trigger(s,e.id)
 s.feedback={ok:true,choice,why,delta,consequence}
}
const sequence=['offshore','childcare','automation','politics','training','freeze','illness','travel','talk','breach','boom','redundancy','grief','vendor','model','network','pay','keynote']
// External applications from story events use the same hiring panel as voluntary moves.
export function newJobAfterEvent(s){
 if(s.phase!=='event'||!s.feedback?.ok)return false
 const id=events[s.event].id
 return ['boom','redundancy'].includes(id)&&s.decisions[id]===0
}
export function proceed(s,employer){
 if(!s.feedback||s.application)return
 if(newJobAfterEvent(s)&&employer)return startApplication(s,s.path,employer,true)
 const ok=s.feedback.ok
 s.feedback=null
 s.order=[]
 if(!ok)return
 s.retries=0
 if(s.phase==='event'){
   if(s.step===3){s.phase='review';return}
   retireShift(s)
   s.step++;s.phase=(s.step<3&&inCampaign(s))?'rest':'case';return
 }
 if(s.step===3){
   s.phase='review'
   const stamp=key(s)+'-'+s.level
   if(!s.earned.includes(stamp)){
     s.earned.push(stamp)
     s.records.unshift({kind:'level',level:s.level,path:s.path,role:role(s),week:s.week,issued:Date.now()})
   }
   if(s.level===3||s.level===5){
     s.event=events.findIndex(e=>e.id===(s.level===3?'recovery':'board'))
     s.phase='event'
   }
   return
 }
 assignment(s)
}
export function afterAssignment(s,misses){
 apply(s,{weeks:1,skill:misses?1:3,energy:-2},'Completed shift assignment',misses?misses+' corrections made':'All decisions correct first time')
 const id=sequence[s.turn++%sequence.length]
 s.event=events.findIndex(e=>e.id===id)
 s.phase='event'
}
export function blockers(s){
 const r=[]
 if(s.holds.freeze>s.week)r.push(['Wait for hiring to reopen',{weeks:s.holds.freeze-s.week,energy:10}])
 if(s.energy<28)r.push(['Arrange cover and recover',{weeks:2,energy:36}])
 if(s.trust<55)r.push(['Rebuild trust with a peer review',{weeks:3,trust:18}])
 const required=15*s.level+(s.ai?10:0)
 if(s.skill<required)r.push(['Complete a supervised AI lab',{weeks:2,skill:15}])
 if(s.level>=4&&s.network<25)r.push(['Find a cross-team sponsor',{weeks:2,network:10}])
 return r
}
export function promote(s,random=Math.random){
 if(s.application||s.phase!=='review')return
 const issue=blockers(s)[0]
 if(issue){apply(s,issue[1],issue[0]);return}
 if(s.level===6){s.phase='won';apply(s,{},'Career complete · '+role(s));return}
 const fit=shortlist(s)
 if(fit.need)return
 if(!fit.pass||random()*100>=fit.chance){
   s.interviews[stamp(s)]=fit.rounds+1
   apply(s,{weeks:5,trust:3,skill:4,network:2},'Appointment deferred',fit.pass?'Another candidate won the vacancy. Your chance was '+fit.chance+'%. You completed a five-week rotation.':'The panel assigned a five-week rotation to build experience before the next vacancy.')
   return 'deferred'
 }
 s.level++;s.step=0;s.phase=(inCampaign(s)&&s.nextShift>Date.now())?'rest':'case';s.plans=0;s.order=[]
 s.records.unshift({kind:'promotion',level:s.level,path:s.path,role:role(s),week:s.week+6,issued:Date.now()})
 apply(s,{weeks:6,energy:18},'Promoted · '+role(s),'Selected with a '+fit.chance+'% chance.')
 return 'promoted'
}
const retained=['level','step','phase','plans','retries','order']
export const externalMove=(from,to)=>from===to||Object.hasOwn(additional,from)||Object.hasOwn(additional,to)
export function employerName(s,path){
 const kind=path==='mssp'?'Managed services':Object.hasOwn(additional,path)?paths[path][0]:'In-house employer'
 return kind+' '+((s.employerNumber||1)+1)
}
function joinEmployer(s,employer){
 const previous=s.frameworks
 const next=employer?.frameworks||resolve(employerDefaults())
 checkFrameworks(next)
 // Exams are historical records. Keep their original wording, even for
 // unfinished attempts. Only compatible recall items appear in the new job.
 for(const exam of [s.exam,...s.examRecords])if(exam)exam.frameworks??=structuredClone(previous)
 for(const card of s.recall){
  if(!allowed(next,card.id)||card.focus&&!activeStandards(next).includes(card.focus)){
   card.frameworks??=structuredClone(previous)
  }
 }
 s.frameworks=next
 s.profile.company=employer?.name||employerName(s,s.path)
 s.employerNumber=(s.employerNumber||1)+1
 apply(s,{},'Joined '+s.profile.company,describe(next))
}
export function transferCost(s,p,newCompany=false){
 if(p===s.path&&!newCompany)return 0
 return Math.max(1,(s.level<3?3:p===s.path||s.bookmarks[p]?4:10)-(s.market==='Boom'?4:0)-Math.floor(s.network/(s.offshore?15:25)))
}
export function transfer(s,p,employer){
 if(s.application||!Object.hasOwn(paths,p)||(s.path===p&&!employer)||s.feedback||!['case','review','won'].includes(s.phase)||s.holds.freeze>s.week)return
 const changing=!!employer||externalMove(s.path,p)
 if(changing)return startApplication(s,p,employer||{name:employerName(s,p),frameworks:resolve(employerDefaults())},false)
 move(s,p)
}
export function finishApplication(s,accept=false){
 const a=s.application
 if(!a||accept&&(a.status!=='offer'||s.holds.freeze>s.week))return false
 delete s.application
 if(!accept&&a.status==='interview')apply(s,{weeks:1},'Application withdrawn',a.employer.name)
 if(a.event){
  if(accept)joinEmployer(s,a.employer)
  proceed(s)
 }else if(accept)move(s,a.path,a.employer)
 return true
}
function move(s,p,employer){
 const changing=!!employer
 const weeks=transferCost(s,p,changing)
 if(s.level>=3&&p!==s.path){
  s.bookmarks[s.path]=Object.fromEntries(retained.map(k=>[k,s[k]]))
  const post=s.bookmarks[p]||{level:3,step:0,phase:'case',plans:0,retries:0,order:[]}
  for(const k of retained)s[k]=post[k]
 }
 s.path=p
 apply(s,{weeks,energy:-4,skill:2},'Transferred · '+paths[p][0],'Cross-training and onboarding')
 if(changing)joinEmployer(s,employer)
}

export function legacyChoice(s,text){
 return cases[key(s)][index(s)].options.findIndex(([value])=>value===text)
}
