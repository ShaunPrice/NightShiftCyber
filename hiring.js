import {behaviour} from './behaviour.js'
import {banks} from './exambank.js'
import {research} from './research.js'
import {cases} from './cases.js'
import {workplace} from './workplace-dialogue.js'
import {task,shuffle,technical,specialism} from './season.js'
import {checkFrameworks} from './frameworks.js'
import {experience,qualifications} from './conference.js'

export const targetLevel=(s,path)=>path===s.path||s.level<3?s.level:s.bookmarks[path]?.level||3
const tierFor=level=>level<=2?1:level<=4?2:3
function pool(path,level){
 const tier=tierFor(level)
 const bank=banks[specialism(path)].filter(q=>q.tier===tier).map(q=>q.id)
 const emerging=banks.applied.filter(q=>['ai','pqc'].includes(q.topic)&&q.tier===tier).map(q=>q.id)
 const practical=level===6?Array.from({length:research[technical(path)?'cloud':'law'].length},(_,i)=>(technical(path)?'cloud':'law')+':'+i):emerging
 const roleCases=Array.from({length:3},(_,i)=>path+'-'+(Math.max(0,level-3)*3+i))
 return [roleCases,bank,practical]
}
export function startApplication(s,path,employer,event){
 if(s.application||!employer)return false
 checkFrameworks(employer.frameworks)
 const level=targetLevel(s,path)
 const ids=shuffle(behaviour.map((_,i)=>'behaviour-'+i)).slice(0,2)
 for(const set of pool(path,level))ids.push(shuffle(set)[0])
 s.application={path,level,employer:{frameworks:employer.frameworks,name:employer.name||'New employer'},event,ids,orders:ids.map((_,i)=>shuffle(i<=2?[0,1,2]:[0,1,2,3])),picks:[],status:'interview'}
 return true
}
export function interviewItem(a,i=a.picks.length){
 const id=a.ids[i]
 if(i<2){
  const [title,brief,best,b,c,why]=behaviour[+id.split('-')[1]]
  return {id,title,brief,options:[best,b,c].map(t=>[t,why]),context:{speech:['q-'+id],script:[brief]}}
 }
 if(i===2)return {...workplace(a.employer.frameworks,id,cases[a.path][+id.split('-')[1]]),id}
 return task({frameworks:a.employer.frameworks,assignment:{ids:a.ids,pos:i}})
}
export function assessment(s,a){
 const practice=experience(s),cert=specialism(a.path)
 const credentials=qualifications(s,cert)
 const match=s.path===a.path||s.bookmarks[a.path]?8:0
 const market=s.market==='Boom'?8:s.market==='Downturn'?-8:0
 const base=40-3*(a.level-1)+market
 const chance=Math.min(95,base+practice+credentials+match)
 return {practice,credentials,match,base,chance}
}
export function answerInterview(s,pick,apply,random=Math.random){
 const a=s.application
 if(!a||a.status!=='interview'||!Number.isInteger(pick))return
 const choice=a.orders[a.picks.length][pick]
 if(choice===undefined)return
 a.picks.push(choice)
 if(choice!==0)a.status='failed'
 else if(a.picks.length===a.ids.length){
  a.report=assessment(s,a)
  a.roll=1+Math.floor(random()*100)
  a.status=a.roll<=a.report.chance?'offer':'declined'
 }else return
 const label={failed:'Interview unsuccessful',offer:'Job offer received',declined:'Another applicant selected'}[a.status]
 apply(s,{weeks:1},label,a.employer.name+' · '+(a.report?'Hiring chance '+a.report.chance+'% · draw '+a.roll:'Review question '+a.picks.length))
}
export function validateApplication(s,paths,event){
 const a=s.application
 if(a===undefined)return
 const fail=()=>{throw Error('Invalid interview')}
 if(!a||!Object.hasOwn(paths,a.path)||!Number.isInteger(a.level)||a.level<1||a.level>6||a.level!==targetLevel(s,a.path)||
  a.event!==event||(event?a.path!==s.path:s.feedback||!['case','won','review'].includes(s.phase))||
  typeof a.employer?.name!=='string'||!a.employer.name.trim()||a.employer.name.length>42)fail()
 checkFrameworks(a.employer.frameworks)
 const {ids,orders,picks,status}=a
 if(!Array.isArray(ids)||ids.length!==5||new Set(ids).size!==5||!Array.isArray(orders)||orders.length!==5||!Array.isArray(picks)||picks.length>5)fail()
 const sets=pool(a.path,a.level)
 for(let i=0;i<5;i++){
  if(i<2?!behaviour.some((_,n)=>ids[i]==='behaviour-'+n):!sets[i-2].includes(ids[i]))fail()
  const r=orders[i],n=i<=2?3:4
  if(!Array.isArray(r)||r.length!==n||new Set(r).size!==n||!r.every(x=>Number.isInteger(x)&&x>=0&&x<n)||(i<picks.length&&!r.includes(picks[i])))fail()
 }
 if(picks.slice(0,-1).some(Boolean))fail()
 if(status==='interview'&&picks.length<5&&!picks.some(Boolean)&&!a.report)return
 if(status==='failed'&&picks.at(-1)>0&&!a.report)return
 const r=a.report
 if(!r||picks.length!==5||picks.some(Boolean)||!Number.isInteger(a.roll)||a.roll<1||a.roll>100||
  ![r.practice,r.credentials,r.match,r.base].every(v=>Number.isInteger(v)&&v>=0&&v<=50)||
  r.chance!==Math.min(95,r.practice+r.credentials+r.match+r.base)||status!==(a.roll<=r.chance?'offer':'declined'))fail()
}
