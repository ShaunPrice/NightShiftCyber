import {actions} from './mentor-actions.js'
import advice from './mentor-guidance.json' with {type:'json'}
import {activeMethod,activeStandards} from './frameworks.js'

import data from './mentor-data.json' with {type:'json'}
export const topics=data.topics
const ignore=new Set(('a an the in me to of by for your on about do what how my i should is when does can must know handle did could would should check be with as before during deal out there they into it using at was who give need this work you and we that our give may use are am have has ask why run why which matter matters team any really getting see want if help her now only someone explain one go happens after safe take right some taking like first best without its keep things way from tell else who needs make which look happen common solution steps new get next us them').split(' '))
const tokens=s=>(s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!ignore.has(w)&&w.length>1)
const stem=w=>w.replace(/ies$/,'y').replace(/(ing|ed|es|s)$/,'').replace(/e$/,'')
const set=t=>new Set(tokens(t).map(stem))
const docs=topics.map(t=>[set(t.id+' '+t.examples.join(' ')),set(t.answer)])
const idf=new Map()
for(const [a,b] of docs)for(const w of new Set([...a,...b]))idf.set(w,(idf.get(w)||0)+1)
export function suggest(text){
 const exact=topics.findIndex(q=>q.id.toLowerCase()===text.trim().toLowerCase())
 if(exact>=0)return [exact]
 const known=tokens(text.slice(0,240)).filter(w=>Object.hasOwn(data.weights,w))
 const keywords=[...set(text)].filter(w=>idf.has(w))
 if(!keywords.length)return []
 const scores=topics.map((t,i)=>{
   const [a,b]=docs[i]
   const learnt=known.reduce((n,w)=>n+data.weights[w][i],0)/Math.max(known.length,1)+data.bias[i]
   const lexical=keywords.reduce((n,w)=>n+Math.log(63/(1+idf.get(w)))*(a.has(w)?1.5:b.has(w)?.72:0),0)
   return {i,score:learnt*.4+lexical,lexical}
 })
 return scores.filter(r=>r.lexical>1.6).sort((a,b)=>b.score-a.score).slice(0,4).map(a=>a.i)
}
export function askOnce(s,i){
 const prev=s.mentoring[s.level]??=[]
 if(prev.length>=3||!Number.isInteger(i)||!topics[i]||Object.values(s.mentoring).some(history=>history.includes(i)))return false
 prev.push(i);return true
}

// The first column is the immutable topic key. Never infer a column from
// the order of the settings menu, or an answer from the player's free text.
const columns=['id','csf','iso','rmf','aims','eight','ism']
const designTopics={
 7:'the agent can act only within its delegated authority',
 8:'untrusted documents cannot authorise actions',
 10:'a model change can be reversed safely',
 17:'the restored service meets its recovery objectives',
 18:'a protected copy can be restored independently',
 19:'both time and data loss stay within agreed limits',
 23:'each incident has one accountable response lead',
 24:'each tenant sees only its own records',
 28:'every shared responsibility has an owner',
 29:'workloads lose access when their task ends',
 30:'unauthorised readers cannot retrieve sensitive objects',
 31:'key recovery works without combining incompatible duties',
 32:'the service can survive a shared dependency failure',
 33:'access matches current duties',
 34:'only approved flows cross the boundary',
 35:'access changes when trust conditions change',
 37:'the design handles a foreseeable failure safely',
 38:'a named stakeholder can measure the business benefit',
 39:'users can complete the secure workflow under pressure',
 42:'the fix satisfies its original acceptance criteria',
 45:'the control works during normal operations'
}
export function mentorAnswer(f,i){
 const [id,...rest]=advice[i]
 if(topics[i].id!==id||rest.length!==6)throw Error('Mentor topic mismatch')
 const script=[],speech=[]
 const say=(key,text)=>{script.push(text);speech.push('q-mentor-'+key+'-'+i)}
 for(const k of activeStandards(f))say(k,advice[i][columns.indexOf(k)])
 say('work',actions[i])
 if(Object.hasOwn(designTopics,i)){
  const m=activeMethod(f)
  const evidence={sabsa:'Agree on a measurable SABSA attribute and ask its owner to verify',togaf:'Trace the SABSA requirement into the target architecture. At the conformance review, verify',safe:'Carry the SABSA requirement into the backlog. Use the system demo to show',local:'Attach a test to the internal decision record. Check the SABSA requirement by confirming'}
  say(m,evidence[m]+' that '+designTopics[i]+'.')
 }
 return {id,answer:script.join(' '),script,speech}
}
