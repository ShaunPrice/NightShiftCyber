import assert from 'node:assert/strict'
import {answerInterview,interviewItem} from './hiring.js'
import {apply,finishApplication,fresh,transfer,decide,proceed,newJobAfterEvent,paths,transferCost} from './game.js'
import {standards,methods,employerDefaults,baseline,resolve,boardDue} from './frameworks.js'
import {examSet,examQuestion,examPick,reviewExam,firms} from './season.js'
import {flag,due,round} from './learning.js'
import {parseSave,seal,openBackup} from './storage.js'
const restore=s=>parseSave(JSON.stringify(s))
function win(s){
 assert(s.application)
 for(let i=0;i<5;i++){
  const a=restore(s).application,q=interviewItem(a)
  assert.equal(q.options.length,a.orders[i].length)
  assert(q.context.speech.length)
  answerInterview(s,a.orders[i].indexOf(0),apply,()=>0)
 }
 assert(finishApplication(s,true))
}
const original={...baseline(),standards:['iso'],method:'togaf'}
const next={...baseline(),standards:['ism'],method:'safe'}
const join={frameworks:next,name:'New workplace'}
assert.deepEqual(employerDefaults(),{...baseline(),policy:'random',delivery:'random'})
const rand=Math.random
try{
 for(const x of [0,.24,.5,.98]){
  const draws=[x,1-x-.001]
  Math.random=()=>{assert(draws.length,'Unexpected redraw');return draws.shift()}
  const s=fresh('soc',3)
  assert.equal(draws.length,0)
  assert.equal(s.frameworks.standards[0],standards[Math.floor(x*standards.length)])
  assert.equal(s.frameworks.method,methods[Math.floor((1-x-.001)*methods.length)])
  transfer(s,'audit')
  assert.deepEqual(restore(s).frameworks,s.frameworks)
  assert.deepEqual(resolve(s.frameworks,s.frameworks),s.frameworks)
 }
}finally{Math.random=rand}
for(const path of [...Object.keys(firms),'mssp']){
 const s=fresh('soc',4,original)
 transfer(s,path);win(s)
 assert.equal(s.frameworks.policy,'random')
 assert.equal(s.frameworks.delivery,'random')
 assert.equal(s.employerNumber,2)
 assert(s.profile.company.includes(paths[path][0])||path==='mssp')
 transfer(s,'soc',join);win(s)
 assert.equal(s.level,4)
 assert.deepEqual(restore(s).frameworks,next)
}
const same=fresh('arch',4,original)
same.step=2
const weeks=transferCost(same,same.path,true)
transfer(same,'arch',join);win(same)
assert.equal(same.step,2)
assert.equal(same.week,2+weeks)
assert.equal(same.profile.company,join.name)
same.holds.freeze=same.week+10
const before=structuredClone(same)
transfer(same,'strategy',{})
assert.deepEqual(same,before)
for(const event of [10,11])for(const choice of [0,1,2]){
 let s=fresh('soc',3,original)
 Object.assign(s,{phase:'event',event})
 decide(s,choice)
 s=restore(s)
 assert.equal(newJobAfterEvent(s),choice===0)
 proceed(s,join);if(choice===0)win(s)
 assert.deepEqual(restore(s).frameworks,choice===0?next:original)
}
let s=fresh('soc',4,original)
examSet(s,'applied')
const examText=examQuestion(s).q
const missed=s.exam.ids[0]
flag(s,missed,0,'iso')
for(let i=0;i<20;i++)examPick(s,s.exam.orders[i].indexOf(i?0:1))
examSet(s,'applied')
examPick(s,0)
const unfinished=examQuestion(s).q
transfer(s,'mssp',join);win(s)
s=restore(s)
assert.equal(s.exam.picks.length,1)
assert.equal(examQuestion(s).q,unfinished)
assert.equal(reviewExam(s,s.examRecords[0])[0].q.q,examText)
assert.equal(due(s).length,0)
assert.equal(s.certificates.applied.score,19)
const invalid=structuredClone(s)
invalid.examRecords[0].frameworks=next
assert.throws(()=>restore(invalid))
const password=crypto.randomUUID()
s=await openBackup(await seal(s,password),password)
for(let i=1;i<20;i++)examPick(s,0)
examSet(s,'applied')
assert.deepEqual(s.exam.focus.slice(0,2),['ism','safe'])
transfer(s,'vendor',{frameworks:original});win(s)
assert.equal(round(restore(s))[0].q.context.key,'iso')
const leadership=fresh('soc',5,original)
transfer(leadership,'audit',{frameworks:{...next,policy:'board'}});win(leadership)
leadership.level=5
assert(boardDue(restore(leadership)))
console.log('PASS · employer draws, job offers, internal moves, six consulting paths, MSSP, same-role moves, exams, recall and backup')
