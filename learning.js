// Short, optional recall rounds. A player never loses progress by stopping.
import {activeStandards,checkFrameworks} from './frameworks.js'
import {allowed} from './terminology.js'
import {task,shuffle} from './season.js'
import {banks} from './exambank.js'
import {research} from './research.js'
const valid=new Set([...Object.values(banks).flat().map(q=>q.id),...Object.entries(research).flatMap(([k,v])=>v.map((_,i)=>k+':'+i))])
export const relevant=(f,x)=>allowed(f,x.id)&&(x.focus===undefined||activeStandards(f).includes(x.focus))
export function validateReview(s){
 if(s.recall==null)s.recall=[]
 if(!Array.isArray(s.recall)||s.recall.length>valid.size||s.recall.some(x=>!x||!valid.has(x.id)||![0,1].includes(x.wins)||!Number.isInteger(x.due)||x.due<0||x.due>1e7))throw Error('Invalid recall list')
 for(const card of s.recall){
  if(card.frameworks!==undefined)checkFrameworks(card.frameworks)
  if(!relevant(card.frameworks||s.frameworks,card))throw Error('Invalid recall scope')
 }
 if(!Number.isInteger(s.retained)||s.retained<0)s.retained=0
}
export function flag(s,id,delay=1,focus,frameworks){
 if(!valid.has(id))return
 s.recall=s.recall.filter(r=>r.id!==id)
 s.recall.push({id,due:s.turn+delay,wins:0,...(focus?{focus}:{}),...(frameworks?{frameworks}:{})})
}
export function due(s){
 // A live exam never provides an answer key through the practice menu.
 return s.recall.filter(v=>relevant(s.frameworks,v)&&v.due<=s.turn&&!s.exam?.ids.includes(v.id)&&!(s.phase==='assignment'&&s.assignment.ids.includes(v.id)))
}
export function round(s){
 return due(s).slice(0,3).map(({id,focus})=>({q:task({frameworks:s.frameworks,assignment:{ids:[id],pos:0}},focus),order:shuffle([0,1,2,3])}))
}
export function recallPick(s,card,n){
 if(!card||card.result||!Number.isInteger(n)||n<0||n>3)return
 const match=s.recall.find(v=>v.id===card.q.id)
 if(!match)return
 const pick=card.order[n],ok=pick===0
 s.recall=s.recall.filter(v=>v!==match)
 if(ok&&match.wins===1){s.retained++;card.result={pick,cleared:true}}
 else{
  s.recall.push({...match,wins:ok?1:0,due:s.turn+(ok?2:1)})
  card.result={pick,cleared:false}
 }
 return card.result
}
