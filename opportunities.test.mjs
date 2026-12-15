import assert from 'node:assert/strict'
import {fresh,paths,transfer,apply,finishApplication,promote,activity,decide,proceed} from './game.js'
import {shortlist,meet,technical,specialism} from './season.js'
import {answerInterview,interviewItem,assessment} from './hiring.js'
import {conference,callNotice,proposalScore,submitPaper,present,visibility} from './conference.js'
import {parseSave} from './storage.js'
import {baseline} from './frameworks.js'
const restore=s=>parseSave(JSON.stringify(s))
const employer={name:'Fictional practice',frameworks:{...baseline(),method:'togaf',standards:['iso']}}
function answer(s,value=0,rng=()=>assert.fail('Premature or duplicate hiring draw')){
 const a=s.application
 answerInterview(s,a.orders[a.picks.length].indexOf(value),apply,rng)
}
for(const path of Object.keys(paths))for(let level=1;level<=6;level++){
 let s=fresh(path,level)
 const current=s.profile.company,original=s.frameworks
 transfer(s,path,employer)
 assert(!finishApplication(s,true))
 transfer(s,'mssp')
 assert.equal(s.application.path,path)
 for(let i=0;i<5;i++){
  s=restore(s)
  const a=s.application,q=interviewItem(a)
  assert.equal(a.level,level)
  assert(q.brief&&q.title&&q.context.speech.length&&q.options.every(([option,reason])=>option&&reason))
  assert.equal(a.orders[i].length,q.options.length)
  if(i<2)assert(q.id.startsWith('behaviour-'))
  if(i===2)assert(q.id.startsWith(path+'-'))
  if(i===3)assert(q.id.startsWith(specialism(path)+'-'))
  if(i===4)assert(level===6?q.id.startsWith(technical(path)?'cloud:':'law:'):/^applied-(ai|pqc)-/.test(q.id))
  if(i===4)answer(s,0,()=>.999)
  else answer(s)
 }
 s=restore(s)
 assert.equal(s.application.roll,100)
 assert.equal(s.application.status,'declined')
 answerInterview(s,0,apply,()=>assert.fail('Redraw'))
 assert(!finishApplication(s,true))
 assert(finishApplication(s))
 assert.equal(s.profile.company,current)
 assert.deepEqual(s.frameworks,original)
}
for(let wrong=0;wrong<5;wrong++){
 const s=fresh('soc',4)
 transfer(s,'mssp')
 for(let i=0;i<=wrong;i++)answer(s,Number(i===wrong))
 assert.equal(restore(s).application.status,'failed')
 assert(!s.application.report&&!finishApplication(s,true))
 assert(finishApplication(s))
 assert.equal(s.path,'soc')
 assert.equal(s.week,2)
}
const candidate=fresh('soc',4)
transfer(candidate,'soc',employer)
const odds=()=>assessment(candidate,candidate.application).chance
const before=odds()
candidate.turn=4
assert(odds()>before)
const trained=odds()
candidate.certificates.cissp={score:18}
assert(odds()>trained)
for(let i=0;i<4;i++)answer(candidate)
answer(candidate,0,()=>0)
assert.equal(restore(candidate).application.status,'offer')
for(const corrupt of [a=>a.roll=0,a=>a.status='declined',a=>a.picks[1]=1,a=>a.orders[1]=[0,0,1],a=>a.ids[0]=a.ids[1]]){
 const altered=structuredClone(candidate)
 corrupt(altered.application)
 assert.throws(()=>restore(altered))
}
assert(finishApplication(candidate,false))
assert.equal(candidate.employerNumber,undefined)
for(const event of [10,11]){
 const s=Object.assign(fresh('audit',4),{phase:'event',event})
 decide(s,0);proceed(s,employer)
 answer(s,1)
 assert(finishApplication(restore(s)))
 assert(finishApplication(s))
 assert.equal(s.phase,'case')
 assert.equal(s.step,1)
 assert.notEqual(s.profile.company,employer.name)
}
const junior=fresh('soc',1)
assert(callNotice(junior))
junior.seenCall=conference(junior).notice
assert(!callNotice(restore(junior)))
assert(proposalScore(junior,0).fit>proposalScore(junior,3).fit)
assert(!present(junior,apply)&&!meet(junior,4,apply))
activity(junior,'present')
assert.equal(junior.week,1)
assert(submitPaper(junior,0,apply))
assert(!submitPaper(junior,1,apply))
apply(junior,{weeks:1},'Study')
assert.equal(restore(junior).paper.state,'rejected')
assert(callNotice(junior))
assert(!submitPaper(junior,0,apply))
apply(junior,{weeks:7},'Prepare another proposal')
assert.equal(conference({...junior,paper:undefined}).state,'closed')
apply(junior,{weeks:3},'Next quarter')
assert.equal(conference(junior).cycle,1)
assert(callNotice(junior))
const speaker=fresh('soc',1)
const simple=proposalScore(speaker,0)
speaker.certificates.cissp={score:17}
assert(proposalScore(speaker,0).score>simple.score)
assert(submitPaper(speaker,0,apply))
apply(speaker,{weeks:2},'Advance')
assert.equal(restore(speaker).paper.state,'accepted')
speaker.holds.travel=speaker.week+1
assert(!present(speaker,apply))
apply(speaker,{weeks:1},'Wait for travel')
speaker.skill=85;speaker.phase='review'
const old=shortlist(speaker).chance
assert(meet(speaker,0,apply))
const social=shortlist(speaker).chance
assert(social>=old+3)
assert(present(speaker,apply))
assert(!present(speaker,apply))
assert(shortlist(speaker).chance>=social+6)
assert.deepEqual(visibility(restore(speaker)),{socials:1,talks:1,socialBonus:3,talkBonus:6})
assert.equal(promote(speaker,()=>.999),'deferred')
assert.equal(speaker.level,1)
assert.equal(promote(speaker,()=>0),'promoted')
assert.equal(speaker.level,2)
speaker.paper.topic=100
assert.throws(()=>restore(speaker))
console.log('PASS · 84 role and level interviews, all failure positions, persisted draws, event outcomes, paper reviews, deadlines and promotion odds')
