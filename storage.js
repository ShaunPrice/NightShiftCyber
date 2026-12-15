import {banks} from './exambank.js'
import {standards,methods,focusSlots,checkFrameworks,activeStandards,activeMethod} from './frameworks.js'
import {research} from './research.js'
const byId=new Map(Object.values(banks).flat().map(q=>[q.id,q]))
const ordered=(keys,orders)=>Array.isArray(keys)&&Array.isArray(orders)&&keys.length===orders.length&&orders.every(a=>Array.isArray(a)&&a.length===4&&a.every(i=>Number.isInteger(i)&&i>=0&&i<4)&&new Set(a).size===4)
function validExam(e,finished,current){
 if(!e||!Object.hasOwn(banks,e.key)||!ordered(e.ids,e.orders)||e.ids.length!==20||new Set(e.ids).size!==20||!e.ids.every(id=>byId.has(id)&&id.startsWith(e.key+'-'))||!Array.isArray(e.picks)||!e.picks.every(i=>range(i,4))||(finished?e.picks.length!==20:e.picks.length>=20))return false
 if(e.frameworks!==undefined)checkFrameworks(e.frameworks)
 const f=e.frameworks||current
 if(!e.ids.every(id=>allowed(f,id)))return false
 if(e.key!=='applied')return true
 if(!Array.isArray(e.focus)||e.focus.length!==4||!standards.includes(e.focus[0])||!methods.includes(e.focus[1])||e.focus[2]!=='ai'||e.focus[3]!=='pqc')return false
 if(!activeStandards(f).includes(e.focus[0])||activeMethod(f)!==e.focus[1])return false
 return focusSlots({method:e.focus[1]},e.focus[0]).every((topic,i)=>byId.get(e.ids[i]).topic===topic)
}
import {allowed} from './terminology.js'
import {validateReview} from './learning.js'
// Keep user state local. Archives use a fixed binary header, salt, IV and an authenticated ciphertext.
import {paths,newJobAfterEvent} from './game.js'
import {validateApplication} from './hiring.js'
import {validateConference} from './conference.js'
import {enrich} from './season.js'
const encode=t=>new TextEncoder().encode(t)
const magic=encode('NSBK01')
const max=2500000
const range=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
export function parseSave(raw){
 if(typeof raw!=='string'||raw.length>max)throw Error('Size')
 const s=JSON.parse(raw,(k,v)=>{
  if(['prototype','constructor','__proto__'].includes(k)||k.length>100||/[<>"]/u.test(k))throw Error('Invalid key')
  if(typeof v==='string'){
   if(v.length>3500)throw Error('Size')
   return v.replace(/[<>\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,'')
  }
  if(typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid number')
  return v
 })
 if(s?.version!==1||!Object.hasOwn(paths,s.path)||!range(s.level-1,6)||!range(s.step,4)||!range(s.week,1000000)||!Array.isArray(s.history)||!Array.isArray(s.order)||!['case','review','rest','won','event','assignment'].includes(s.phase))throw Error('Campaign')
 if(s.frameworks===undefined)s.needsFrameworks=true
 enrich(s);validateReview(s);s.awards??=[]
 for(const k of ['skill','energy','trust','network','plans','clean','turn','retries','attempts'])if(!range(s[k],1000000))throw Error('Invalid score')
 for(const k of ['travel','talk','freeze'])if(s.holds[k]!==undefined&&!range(s.holds[k],1000000))throw Error('Invalid date')
 for(const k of ['profile','certificates','memberships','bookmarks','friends','mentoring','meetings','interviews'])if(!s[k]||Array.isArray(s[k])||typeof s[k]!=='object')throw Error('Invalid record')
 if(!['self','daily'].includes(s.profile.pace)||['name','company','team'].some(k=>typeof s.profile[k]!=='string'||s.profile[k].length>42))throw Error('Invalid alias')
 for(const k of ['peer','mentor','sponsor'])if(!range(s.friends[k],11))throw Error('Invalid network')
 for(const r of Object.values(s.mentoring))if(!Array.isArray(r)||r.length>3||!r.every(n=>range(n,60)))throw Error('Mentoring')
 if(Object.keys(s.certificates).some(k=>!Object.hasOwn(banks,k))||Object.keys(s.memberships).some(k=>!['leaders','practitioners','designers'].includes(k)))throw Error('Invalid track')
 if(!s.history.every(e=>e&&typeof e.what==='string'&&Object.hasOwn(paths,e.path)))throw Error('Invalid history')
 if(s.phase==='event'&&!range(s.event,20))throw Error('Invalid event')
 if(s.phase==='assignment'){
   const a=s.assignment
   if(!a||!ordered(a.ids,a.orders)||![4,6].includes(a.ids.length)||!range(a.pos,a.ids.length)||!a.ids.every(id=>byId.has(id)||typeof id==='string'&&/^(law|cloud):[0-9]{1,2}$/.test(id)&&research[id.split(':')[0]][id.split(':')[1]])||a.result&&!range(a.result.chosen,4))throw Error('Invalid assignment')
 }
 if(Object.values(s.skillsEarned).some(r=>!Object.hasOwn(paths,r.path))||s.domainEvidence.some(id=>!byId.has(id)))throw Error('Invalid competency')
 if(!['awards','records','history','practised','earned','examRecords'].every(k=>Array.isArray(s[k])))throw Error('Invalid log')
 if(!s.order.every(i=>range(i,3)))throw Error('Invalid response')
 if(s.employerNumber!==undefined&&(!range(s.employerNumber,1000000)||s.employerNumber<1))throw Error('Invalid employer number')
 if((s.exam&&!validExam(s.exam,false,s.frameworks))||s.examRecords.some(e=>!validExam(e,true,s.frameworks)))throw Error('Invalid exam')
 if(s.assignment&&!s.assignment.ids.every(id=>allowed(s.frameworks,id)))throw Error('Saved question outside employer scope')
 validateApplication(s,paths,newJobAfterEvent(s))
 validateConference(s)
 return s
}
async function key(password,salt){
 if(password.length<12||password.length>128)throw Error('Passphrase length')
 const k=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
export async function seal(s,password){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),raw=encode(JSON.stringify(s))
 if(raw.length>max)throw Error('Size')
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:magic},await key(password,salt),raw)
 return new Blob([magic,salt,iv,encrypted],{type:'application/octet-stream'})
}
export async function openBackup(file,password){
 if(!file||file.size>max+50||file.size<50)throw Error('File')
 const a=new Uint8Array(await file.arrayBuffer())
 if(!magic.every((v,i)=>v===a[i]))throw Error('Format')
 const payload=await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(22,34),additionalData:magic},await key(password,a.slice(6,22)),a.slice(34))
 return parseSave(new TextDecoder().decode(payload))
}
