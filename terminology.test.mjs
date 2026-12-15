import assert from 'node:assert/strict'
import {banks} from './exambank.js'
import {allowed,context,examCopy,narration,responseText} from './terminology.js'
import {standards,methods,baseline,caseDomain} from './frameworks.js'
import {topics,suggest,mentorAnswer} from './mentor.js'
import {events} from './events.js'
import {cases} from './cases.js'
import {fresh,current,labs} from './game.js'
import {research} from './research.js'
import {eventGoals,caseGoal} from './case-goals.js'
import {flag,round} from './learning.js'
import {task,examSet,examQuestion,reviewExam} from './season.js'
import {parseSave} from './storage.js'
import tracks from './visemes.json' with {type:'json'}
import {subjects} from './applied.js'

const vocabulary={
 csf:/\b(?:CSF|GV\.\w\w|ID\.\w\w|PR\.\w\w|DE\.\w\w|RS\.\w\w|RC\.\w\w|Target Profile|Current Profile|Organisational Profiles?)\b/,
 iso:/\b(?:ISMS|27001|Statement of Applicability|Annex A)\b/,
 rmf:/\b(?:RMF|authori[sz]ing official|authori[sz]ation boundary)\b/i,
 aims:/\b(?:42001|AIMS|[Aa][Ii] management system)\b/,
 eight:/\b(?:Essential Eight|eight mitigations|maturity assessment|target maturity)\b/i,
 ism:/\b(?:ISM|authorising officer)\b/,
 togaf:/\b(?:TOGAF|ADM|Architecture Vision|Architecture Development Method)\b/i,
 safe:/\b(?:SAFe|[Aa]rchitectural runway|[Ss]ystem demo|Enabler work)\b/,
 local:/\b(?:Internal architecture|internal design review)\b/i
}
const all=Object.values(banks).flat()
const story=Object.entries(cases).flatMap(([k,v])=>v.map((c,i)=>[k+'-'+i,c]))
const studies=Object.entries(research).flatMap(([k,v])=>v.map((c,i)=>[k+':'+i,c]))
const used=new Set(),visited=new Set(),answers=new Set()
const clips=new Set(Object.keys(tracks).filter(k=>k.startsWith('q-cue-')))
let checks=0
function audit(f,id,...parts){
 const text=parts.flat(Infinity).join(' ')
 assert(!/undefined|NaN|\[object Object\]/.test(text),id)
 for(const [k,re] of Object.entries(vocabulary)){
  if(f.standards.includes(k)||k===f.method)continue
  const hit=text.match(re)
  assert(!hit,id+' · '+f.standards[0]+' '+f.method+' unexpectedly mentions '+hit?.[0])
 }
 checks++
}
function check(f,id,c,...parts){
 assert(c.title.includes(subjects[f.standards[0]]),id)
 if(c.design)assert(c.title.includes('SABSA')&&c.title.includes(subjects[f.method]))
 assert(c.why&&c.cue&&c.record&&c.audio&&c.file)
 assert.deepEqual(narration(c),[c.audio,c.file])
 assert(clips.has(c.audio)&&tracks[c.file],id)
 used.add(c.audio)
 audit(f,id,c.title,c.cue,c.record,c.why,...parts)
}
for(const standard of standards)for(const method of methods){
 const f={...baseline(),standards:[standard],method}
 for(const q of all){
  if(!allowed(f,q.id)){
   assert.throws(()=>examCopy(f,q))
   continue
  }
  visited.add(q.id)
  const out=examCopy(f,q)
  const item=task({frameworks:f,assignment:{ids:[q.id],pos:0}})
  assert.deepEqual(out.context,item.context)
  assert.equal(new Set(out.reasons).size,4)
  assert.equal(new Set(out.goals).size,4)
  const responses=item.options.map(([a,why],i)=>{
   assert.equal(a,q.choices[i])
   assert.equal(why,out.reasons[i])
   if(i)assert(why.includes(q.goals[i]))
   answers.add(q.id+'-'+i)
   return responseText(item.context,a)
  })
  check(f,q.id,out.context,q.domain,out.q,responses,out.reasons)
 }
 for(const [id,c] of [...story,...studies,...labs.map((c,i)=>['lab-'+(i+1),c])]){
  assert(caseGoal(id),id)
  const ctx=context(f,id)
  check(f,id,ctx,c.title,c.brief,c.evidence,c.options,c.hint,c.items,c.good,c.bad)
 }
 for(const [event,e] of events.entries()){
  const id='events-'+event
  const c=current({frameworks:f,phase:'event',event})
  if(Object.hasOwn(eventGoals,event)){
   assert(caseDomain(id)>0)
   check(f,id,c.context,e.brief,e.choices.map(a=>a.slice(0,2)))
  }else{
   assert(!c.context)
   audit(f,id,e.brief,e.choices.map(a=>a.slice(0,2)))
  }
 }
 topics.forEach(({id},i)=>{
  assert.equal(suggest(id)[0],i)
  const result=mentorAnswer(f,i)
  assert.equal(result.id,id)
  assert.equal(result.notes[0][0],subjects[standard])
  if(result.notes[1])assert(result.notes[1][0].includes(subjects[method]))
  audit(f,id,result.answer,result.notes)
 })
}
assert.equal(visited.size,1120)
assert.equal(answers.size,4480)
assert.deepEqual(used,clips)
for(let i=0;i<topics.length;i++)assert.equal(new Set(standards.map(k=>mentorAnswer({...baseline(),standards:[k]},i).notes[0][1])).size,6)
const s=fresh('arch',4)
s.frameworks={...baseline(),standards:['iso','aims'],method:'safe'}
examSet(s,'applied','aims')
assert.equal(examQuestion(s).context.key,'aims')
const id=s.exam.ids[19]
assert(reviewExam(s,s.exam).every(r=>r.q.context.key==='aims'))
s.exam=null
flag(s,id,0,'aims')
assert.equal(round(parseSave(JSON.stringify(s)))[0].q.context.key,'aims')
for(const field of ['recall','assignment','examRecords']){
 const tampered=fresh('arch',4)
 tampered.frameworks.standards=['iso']
 examSet(tampered,'applied')
 const e=tampered.exam
 tampered.exam=null
 tampered.frameworks.standards=['ism']
 if(field==='recall')flag(tampered,e.ids[0],0)
 if(field==='assignment'){tampered.phase='assignment';tampered.assignment={ids:e.ids.slice(0,4),orders:e.orders.slice(0,4),pos:0}}
 if(field==='examRecords')tampered.examRecords=[{...e,picks:Array(20).fill(0)}]
 assert.throws(()=>parseSave(JSON.stringify(tampered)))
}
const deferred={...baseline(),policy:'board',delivery:'board'}
assert.equal(mentorAnswer(deferred,0).notes.length,0)
assert.equal(context(deferred,'core-0').title,'Foundations')
assert.equal(context(deferred,'arch-0').method,'sabsa')
console.log('PASS · '+checks+' terminology checks across 24 combinations · '+answers.size+' exam alternatives · '+used.size+' spoken cues · 60 mentor topics')
