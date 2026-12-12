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
