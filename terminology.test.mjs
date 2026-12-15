import {behaviour} from './behaviour.js'
import assert from 'node:assert/strict'
import {banks} from './exambank.js'
import {allowed,context,examCopy,narration} from './terminology.js'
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
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {workplace} from './workplace-dialogue.js'
import {practical} from './practical.js'
import hashes from './voice-checksums.json' with {type:'json'}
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
// Guard against rendering a previous full answer inside a new sentence.
// Technical names and short terms may be the only accurate label.
const norm=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'')
function guard(text,old,id){
 if(old.split(' ').length>=5)assert(!norm(text).includes(norm(old)),id+' still contains old answer '+old)
}
const all=Object.values(banks).flat()
const story=Object.entries(cases).flatMap(([k,v])=>v.map((c,i)=>[k+'-'+i,c]))
const studies=Object.entries(research).flatMap(([k,v])=>v.map((c,i)=>[k+':'+i,c]))
const used=new Set(),visited=new Set(),answers=new Set()
const clips=new Set(Object.keys(tracks).filter(k=>!['welcome','pathway'].includes(k)))
const sha=text=>createHash('sha256').update(text).digest('hex')
assert.deepEqual(new Set(Object.keys(hashes)),clips)
for(const file of clips)assert.equal(sha(readFileSync('assets/audio/'+file+'.mp3')),hashes[file][1],file)
function spoken(c,text){
 assert.equal(c.script.join(' '),text)
 assert.equal(c.speech.length,c.script.length)
 c.speech.forEach((file,i)=>{
  assert(clips.has(file),file)
  assert.equal(sha(c.script[i]),hashes[file][0],'Recording script changed for '+file)
  used.add(file)
 })
}
// Compare bodies in isolation. Titles, headings, rationale and follow-up text
// must never be enough to pass the variation check.
const variants=new Map()
function compare(id,f,design,...strings){
 for(const [i,text] of strings.entries()){
  assert(text&&text.trim(),id)
  const key=id+' / '+i
  if(!variants.has(key))variants.set(key,new Map())
  const group=variants.get(key)
  const scope=f.standards[0]+(design?'-'+f.method:'')
  if(group.has(scope))assert.equal(text,group.get(scope),id)
  group.set(scope,text)
 }
}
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
function check(f,id,c,text,responses,...parts){
 if(f.policy!=='board')assert(c.title.includes(subjects[f.standards[0]]),id)
 if(c.design)assert(c.title.includes('SABSA')&&c.title.includes(subjects[f.method]))
 assert(c.why&&c.record&&c.file)
 assert.equal(new Set(responses).size,responses.length,id)
 assert.deepEqual(narration(c),c.speech)
 spoken(c,text)
 if(f.policy==='board')return
 compare(id,f,c.design,text,...responses)
 audit(f,id,c.title,c.record,c.why,text,responses,...parts)
}
for(const standard of [...standards,null])for(const method of methods){
 const f={...baseline(),standards:standard?[standard]:[],method,policy:standard?'manual':'board'}
 for(const q of all){
  if(!allowed(f,q.id)){
   assert.throws(()=>examCopy(f,q))
   continue
  }
  visited.add(q.id)
  const out=examCopy(f,q)
  const item=task({frameworks:f,assignment:{ids:[q.id],pos:0}})
  assert.deepEqual(out.context,item.context)
  assert.equal(item.brief,out.q)
  assert(out.q.endsWith('?'))
  assert.equal(new Set(out.reasons).size,4)
  assert.equal(new Set(out.goals).size,4)
  item.options.forEach(([a,why],i)=>{
   assert.equal(a,out.choices[i])
   const field={concept:'term',decision:'action',evidence:'proof',challenge:'limit'}[q.kind]
   if(q.kind!=='concept')guard(a,q.alternatives[i][field],q.id)
   assert.equal(why,out.reasons[i])
   if(i)assert(why.includes(q.goals[i]))
   answers.add(q.id+'-'+i)
  })
  check(f,q.id,out.context,out.q,out.choices,q.domain,out.reasons)
 }
 for(const [id,source] of [...story,...studies,...labs.map((c,i)=>['lab-'+(i+1),c])]){
  assert(caseGoal(id),id)
  const lab=id.startsWith('lab-')
  const c=lab?practical(context(f,id),source,Number(id.slice(4))):id.includes(':')?
   task({frameworks:f,assignment:{ids:[id],pos:0}}):workplace(f,id,source)
  const options=lab?c.items.map(a=>Array.isArray(a)?a[0]:a):c.options.map(a=>a[0])
  assert.notEqual(c.brief,source.brief)
  if(c.caller){
   spoken({script:[c.caller],speech:[c.callerFile]},c.caller)
   if(standard)compare('payroll-voicemail',f,false,c.caller)
  }
  if(!lab)c.options.forEach(([answer],i)=>{
   assert.notEqual(answer,source.options[i][0])
   guard(answer,source.options[i][0],id)
  })
  check(f,id,c.context,c.brief,options,c.title,c.evidence,c.options,c.hint,c.good,c.bad)
 }
 for(const [event,e] of events.entries()){
  const id='events-'+event
  const c=current({frameworks:f,phase:'event',event})
  assert.notEqual(c.brief,e.brief)
  c.choices.forEach(([action,,effects],i)=>{
   assert.notEqual(action,e.choices[i][0])
   guard(action,e.choices[i][0],id)
   assert.deepEqual(effects,e.choices[i][2])
  })
  if(Object.hasOwn(eventGoals,event)){
   assert(caseDomain(id)>0)
   check(f,id,c.context,c.brief,c.choices.map(a=>a[0]),c.choices.map(a=>a[1]))
  }else{
   assert(!c.context)
   spoken({speech:[id],script:[c.brief]},c.brief)
   audit(f,id,c.brief,c.choices.map(a=>a.slice(0,2)))
  }
 }
 topics.forEach(({id,answer},i)=>{
  assert.equal(suggest(id)[0],i)
  const result=mentorAnswer(f,i)
  assert.equal(result.id,id)
  assert(!result.answer.includes(answer))
  spoken(result,result.answer)
  if(standard)compare('mentor-'+i,f,result.script.length===3,result.answer)
  audit(f,id,result.answer)
 })
}
for(const [id,group] of variants){
 const distinct=new Set(group.values())
 assert.equal(distinct.size,group.size,'Repeated wording in '+id+' · '+[...distinct][0])
}
behaviour.forEach(([,brief],i)=>spoken({script:[brief],speech:['q-behaviour-'+i]},brief))
assert.equal(visited.size,1120)
assert.equal(answers.size,4480)
assert.deepEqual([...clips].filter(k=>!used.has(k)),[])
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
assert.equal(mentorAnswer(deferred,0).script.length,1)
assert.equal(context(deferred,'core-0').title,'Foundations')
assert.equal(context(deferred,'arch-0').method,'sabsa')
console.log('PASS · '+checks+' terminology checks across 24 combinations · '+answers.size+' exam alternatives · '+used.size+' script and audio pairs · 60 mentor topics')
