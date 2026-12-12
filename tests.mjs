import {validateReview,flag,round,recallPick,due} from './learning.js'
import articulation from './visemes.json' with {type:'json'}
import {visemes} from './articulation.js'
import {research} from './research.js'
import {banks} from './exambank.js'
import {examQuestion,examSet,examPick,shortlist,task,assessTask,advanceTask,technical,credentials,meet,restDue} from './season.js'
import {afterAssignment} from './game.js'
import {seal,openBackup,parseSave} from './storage.js'
import {topics,askOnce} from './mentor.js'
import assert from 'node:assert/strict'
import {existsSync,readdirSync} from 'node:fs'
import {cases} from './cases.js'
import {events} from './events.js'
import {paths,ranks,fresh,current,clip,role,assess,decide,proceed,blockers,promote,transferCost,transfer,activity,activityBlock,checkLab,followUp,apply} from './game.js'

let pathsTested=0, steps=0
const audio=file=>assert(existsSync('assets/audio/'+file+'.mp3'),file)
for(const [k,arr] of Object.entries(cases)){
 assert.equal(arr.length,k==='core'?6:12)
 arr.forEach((c,i)=>{assert(c.brief&&c.title&&c.evidence&&c.from);assert.equal(c.options.length,3);assert(c.options.every(o=>o.length===2&&o[0]&&o[1]));audio(k+'-'+i)})
}
assert.equal(Object.values(cases).flat().length,174)
assert.equal(events.length,20)
events.forEach((e,i)=>{audio('events-'+i);assert.equal(e.choices.length,3)})
const clips=readdirSync('assets/audio').filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4))
assert.equal(clips.length,1136)
assert.deepEqual(new Set(clips),new Set(Object.keys(articulation)))
for(const k of clips){
 const line=articulation[k]
 assert(line.startsWith('XX')&&line.endsWith('XX')&&line.length>=25,k)
 assert(new Set(line).size>=5&&Array.from(line).every(c=>Object.hasOwn(visemes,c)),k)
}
for(let actor=0;actor<8;actor++)assert(existsSync('assets/presenters/'+actor+'.webp'))
for(const q of Object.values(banks).flat())audio('q-'+q.id)
for(const f of ['welcome','pathway','mel'])audio(f)

const sol=['318',[2,0],[1,3,2,0],[3,1],[2,3,1],[3,2,0]],fail=['381',[2,1],[0,1,2,3],[1,2,3],[2,2,2],[1,3,4]]
sol.forEach((a,i)=>{assert(checkLab(i+1,a));assert(!checkLab(i+1,fail[i]))})
for(const path of Object.keys(paths))for(const [,,level] of ranks)for(let choice=0;choice<3;choice++){
 let s=fresh(path,level),seen=new Set(),loop=0
 while(s.phase!=='won'){
  assert(++loop<190,'stall on '+path+' '+s.phase)
  assert(role(s));if(s.level>2)assert.equal(role(s),paths[path].at(s.level-1))
  if(s.phase==='assignment'){
    assert.equal(s.assignment.ids.length,4)
    for(let i=0;i<4;i++){
      const q=task(s);assert(q.brief&&q.options.length===4)
      if(s.level===6){assert(q.sources.length);audio(q.id.replace(':','-'))}
      const pos=()=>s.assignment.orders[i]
      assessTask(s,pos().indexOf(2));advanceTask(s);assert.equal(task(s).id,q.id)
      assessTask(s,pos().indexOf(0));const done=advanceTask(s)
      if(i===3){assert.equal(done.misses,4);afterAssignment(s,done.misses)}
    }
    continue
  }
  if(s.phase==='review'){
   const fit=shortlist(s)
   if(!blockers(s).length&&fit.need){
    promote(s);assert.equal(s.level,3)
    examSet(s,fit.cert)
    while(s.exam)examPick(s,s.exam.orders[s.exam.picks.length].indexOf(0))
    continue
   }
   if(s.level!==6&&!blockers(s).length&&!fit.pass){
    let week=s.week
    promote(s);assert.equal(s.week,week+5);continue
   }

   const prev=s.level,b=blockers(s)
   promote(s)
   if(b.length){assert.equal(s.phase,'review');assert.equal(s.level,prev)}
   else assert(s.level===prev+1||s.phase==='won')
   continue
  }
  const c=current(s)
  assert(c?.title)
  audio(clip(s))
  if(s.phase==='event'){seen.add(c.id);decide(s,choice);proceed(s);continue}
  let old=clip(s)
  promote(s);assert.equal(clip(s),old)
  assess(s,false,'unit','retry');proceed(s);assert.equal(s.phase,'case');assert.equal(clip(s),old)
  assert.equal(s.retries,1)
  assess(s,true,'unit','ok');proceed(s);steps++
  s=parseSave(JSON.stringify(s))
  for(const k of ['energy','trust','network','skill'])assert(s[k]>=0&&s[k]<=100)
 }
 assert.equal(s.earned.length,7-level)
 assert.equal(s.practised.length,(7-level)*12)
 assert.equal(s.practised.filter(id=>id.startsWith('cloud:')).length,technical(path)?6:0)
 assert.equal(s.practised.filter(id=>id.startsWith('law:')).length,technical(path)?6:12)
 if(level===1)assert.equal(seen.size,20)
 pathsTested++
}
assert.equal(role(fresh('ciso',6)),'Chief information security officer')
assert.equal(role(fresh('soc',3)),'SOC analyst')
let s=fresh('soc',4)
s.step=2;s.order=[1,2,0]
const delay=transferCost(s,'ciso')
transfer(s,'ciso');assert.equal(s.week,1+delay);assert.equal(s.level,3)
transfer(s,'soc');assert.equal(s.level,4);assert.equal(s.step,2);assert.deepEqual(s.order,[1,2,0])
s.holds.freeze=s.week+2;transfer(s,'test');assert.equal(s.path,'soc')
assert(activityBlock(s,'course'));activity(s,'study');activity(s,'meet');assert(activityBlock(s,'mentor'))
assert(!activityBlock(s,'leave'));activity(s,'leave');assert(s.energy<=100)
s.phase='event';s.event=events.findIndex(e=>e.id==='vendor');s.decisions.offshore=0
assert(followUp(s));s.decisions.offshore=2;assert(!followUp(s))
s.level=6;s.skill=0;s.energy=0;s.network=0;s.trust=0;s.ai=true;s.phase='review'
for(let i=0;i<30;i++)promote(s)
assert.equal(s.phase,'won')
for(const arr of Object.values(research)){
 assert.equal(arr.length,18)
 for(const q of arr)assert(q.sources.every(([,u])=>u.startsWith('https://')))
}
assert.equal(topics.length,60)
const limited=fresh('soc',3)
assert(askOnce(limited,1));assert(!askOnce(limited,1));assert(askOnce(limited,2));transfer(limited,'ciso');assert(askOnce(limited,3));assert(!askOnce(limited,4))
limited.level=4;assert(!askOnce(limited,1));assert(askOnce(limited,4))
const start=shortlist(limited).score;meet(limited,3,apply);assert(shortlist(limited).score>start)
for(const k of Object.keys(credentials)){
 const bank=banks[k];assert.equal(bank.length,224);assert.equal(new Set(bank.map(q=>q.q)).size,224)
 for(const q of bank)assert.equal(new Set(q.choices).size,4)
 let d=fresh('soc',3)
 for(let n of [15,16,20]){
  examSet(d,k)
  assert.equal(new Set(d.exam.ids).size,20)
  assert.equal(new Set(d.exam.ids.map(id=>id.slice(0,id.lastIndexOf('-')))).size,20)
  for(let i=0;i<20;i++){
   assert(examQuestion(d));d=parseSave(JSON.stringify(d))
   examPick(d,d.exam.orders[i].indexOf(i<n?0:1))
  }
  assert.equal(d.examRecords[0].score,n);assert.equal(!!d.certificates[k],n>=16)
 }
}
let daily=fresh('soc',1);daily.profile.pace='daily';daily.phase='event';daily.event=0;decide(daily,0);proceed(daily)
assert(restDue(daily));daily.nextShift=1;assert(!restDue(daily))
const pass=crypto.randomUUID(),backup=await seal(daily,pass)
assert.deepEqual(await openBackup(backup,pass),daily)
await assert.rejects(openBackup(backup,pass+'1'))
await assert.rejects(openBackup(new Blob([backup,'x']),pass))
assert.throws(()=>parseSave('{"__proto__":{"bad":true}}'))
const recall=fresh('soc',3)
const ids=[banks.cisp[0].id,banks.cissp[2].id,'cloud:4','law:2']
const legacy={...recall}
delete legacy.recall;delete legacy.retained
assert.deepEqual(parseSave(JSON.stringify(legacy)).recall,[])
assert.throws(()=>validateReview({recall:[{id:'../file',due:1,wins:0}]}))
for(const id of ids)flag(recall,id)
assert.equal(due(recall).length,0)
recall.turn++
let cards=round(recall)
assert.equal(cards.length,3)
for(const [j,c] of cards.entries()){
 const n=c.order.indexOf(j===2?1:0)
 assert(recallPick(recall,c,n))
 assert(!recallPick(recall,c,n))
}
assert.equal(recall.retained,0)
assert.deepEqual(due(recall).map(r=>r.id),['law:2'])
recall.turn++;assert.equal(due(recall).length,2)
recall.turn++;assert.equal(due(recall).length,4)
recall.exam={ids:[ids[0]]}
assert(!due(recall).some(r=>r.id===ids[0]))
recall.exam=null
const second=round(recall).find(r=>r.q.id===ids[0])
assert(recallPick(recall,second,second.order.indexOf(0)).cleared)
assert.equal(recall.retained,1)
assert.equal(recall.recall.length,3)
assert.deepEqual(parseSave(JSON.stringify(recall)),recall)
console.log('PASS · '+pathsTested+' career runs, '+steps+' challenges with retry, 20 life events, 6 practical checks, transfers, holds, stats and 1136 voiced clips with facial timing, 8 portraits, spaced recall, 896 exam items, mentoring limits, daily pacing and authenticated save files')
