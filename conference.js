// Simulated programme committees review a single proposal per conference.
// Dates use career weeks. Opening the notice or refreshing never moves a deadline.
export const topics=[
 ['Rehearsing a ransomware recovery','soc mssp integrator test','cissp','Show how to test recovery with an independent observer.'],
 ['Who checks the AI analyst?','soc mssp audit design','applied','Demonstrate a human review of an incorrect alert closure.'],
 ['From risk register to board decision','ciso assurance strategy audit','cism','Walk through one investment decision and the evidence behind it.'],
 ['Designing for post-quantum migration','enterprise arch design integrator','sabsa','Map the dependencies of a fictional service and explain how to test the transition.'],
 ['Protecting client data across borders','regional boutique vendor assurance mssp','cisp','Use a fictional handover to show what stays inside the client boundary.'],
 ['What went wrong on my first shift','soc strategy regional boutique vendor test','cisp','Teach one practical lesson a new starter can use tomorrow.']
]
const events=[
 ['Harbour Defence Forum','Practical lessons from the operations floor',[0,1,5]],
 ['Southern Architecture Exchange','Changing technology and security design',[3,1,4]],
 ['Civic Risk Summit','Governance, trust and accountability',[2,4,5]]
]
export function experience(s){
 const levels=Number.isInteger(s.start)&&s.start>=1&&s.start<=6?s.start-1:0
 return Math.min(30,levels*3+2*s.earned.length+Math.min(12,s.turn))
}
export function qualifications(s,subject){
 const certs=Object.keys(s.certificates).length
 return Math.min(18,certs*3+Math.min(6,Object.keys(s.skillsEarned).length))+(s.certificates[subject]?7:0)
}
const socialEvents=new Set(['Network locally','Attend a conference','Community dinner','After-work coffee','Technical meetup','Regional conference','Volunteer at a chapter'])
export function visibility(s){
 const socials=s.history.filter(r=>socialEvents.has(r.what)).length
 const talks=s.history.filter(r=>r.what==='Present a talk'||r.what==='Present a case study'||r.what==='Conference presentation').length
 return {socials,talks,socialBonus:Math.min(12,3*socials),talkBonus:Math.min(18,6*talks)}
}
export function conference(s){
 const period=Math.floor((s.week-1)/12)
 const paper=s.paper
 const active=paper&&['pending','accepted'].includes(paper.state)
 const cycle=active?paper.cycle:period
 const [name,theme,focus]=events[cycle%events.length]
 const end=cycle*12+9
 const state=paper?.cycle===cycle?paper.state:s.week<=end?'open':'closed'
 return {name,theme,focus,cycle,end,state,notice:cycle+'-'+state}
}
export function callNotice(s){
 const c=conference(s)
 if(s.seenCall===c.notice)return ''
 return {open:'Call for papers · closes week '+c.end,accepted:'Paper accepted · present your talk',rejected:'Paper declined · read the review'}[c.state]||''
}
export function proposalScore(s,id){
 const [,paths,cert]=topics[id]
 const fit=conference(s).focus.includes(id)?28:6
 const practice=experience(s)+(paths.split(' ').includes(s.path)?10:0)
 const credentials=qualifications(s,cert)
 const score=practice+credentials+fit
 return {practice,credentials,fit,score}
}
export const threshold=42
export function submitPaper(s,id,apply){
 const c=conference(s)
 if(c.state!=='open'||!Number.isInteger(id)||!topics[id])return false
 s.paper={cycle:c.cycle,topic:id,state:'pending',review:s.week+2,...proposalScore(s,id)}
 apply(s,{weeks:1},'Submitted a paper',c.name+' · '+topics[id][0])
 return true
}
export function reviewPaper(s){
 const p=s.paper
 if(p?.state!=='pending'||s.week<p.review)return
 p.state=p.score>=threshold?'accepted':'rejected'
 s.history.unshift({path:s.path,level:s.level,week:s.week,field:s.step,what:p.state==='accepted'?'Paper accepted':'Paper declined',notes:conference(s).name+' · '+topics[p.topic][0]+' · '+p.score+' points',delta:''})
}
export function speakingBlock(s){
 if(conference(s).state!=='accepted')return 'An accepted conference paper is required'
 if(s.holds.talk>s.week)return 'Speaking paused until week '+s.holds.talk
 if(s.holds.travel>s.week)return 'Conference travel paused until week '+s.holds.travel
 if(s.holds.freeze>s.week)return 'Conference budget frozen until week '+s.holds.freeze
 if(s.trust<65)return 'Needs 65 trust'
 if(s.energy<12)return 'Take leave to recover'
 return ''
}
export function present(s,apply){
 if(speakingBlock(s))return false
 const title=conference(s).name+' · '+topics[s.paper.topic][0]
 s.paper.state='presented'
 s.friends.sponsor=Math.min(10,s.friends.sponsor+4)
 apply(s,{weeks:3,network:15,trust:10,energy:-9},'Conference presentation',title)
 return true
}
export function validateConference(s){
 if(s.seenCall!==undefined&&(typeof s.seenCall!=='string'||!/^\d+-(open|closed|pending|accepted|rejected|presented|released)$/.test(s.seenCall)))throw Error('Invalid conference notice')
 if(s.paper===undefined)return
 const p=s.paper
 if(!p||!Number.isInteger(p.topic)||!topics[p.topic]||!Number.isInteger(p.cycle)||p.cycle<0||p.cycle>Math.floor((s.week-1)/12)||
  !Number.isInteger(p.review)||p.review<p.cycle*12+3||p.review>p.cycle*12+11||
  !['pending','accepted','rejected','presented','released'].includes(p.state)||
  ![p.practice,p.credentials,p.fit].every(x=>Number.isInteger(x)&&x>=0&&x<=40)||p.score!==p.practice+p.credentials+p.fit||
  (p.state!=='pending'&&(p.review>s.week||(p.state==='rejected')!==(p.score<threshold))))throw Error('Invalid conference record')
}
