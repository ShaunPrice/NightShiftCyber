import {caseGoal} from './case-goals.js'
import {subjects} from './applied.js'
import {activeMethod,activeStandards,methods,standards,methodName} from './frameworks.js'
import {instructions} from './briefings.js'
import actors from './narrators.json' with {type:'json'}

// Review focus for every original case, in source order. The four variants
// of an exam case share a focus but ask for different kinds of evidence.
// G governance, R risk, P people, S suppliers, D data, T design, I access,
// A assurance, M monitoring, H incident handling, B continuity, C change.
const focus={
 events:{0:'S',2:'M',8:'D',9:'H',13:'I',14:'C',16:'R'},
 cism:['GGPGGPG','RRGGCAG','RRRRARR','RRRRRMR','DTPPRGC','SSSMMPC','RBBHHAP','HHHHBHC'],
 cissp:['DDIGGPI','DDDDDDD','TTITTTT','TTIIBTT','IIIIIII','AAAAAAA','CCMHBBM','TASCTTC'],
 cisp:['PIPIDDP','IIIIIII','CCCTDIT','DDDDDDD','DATIIMC','HHHHHPH','BBBBPBB','GAPPPPP'],
 sabsa:['GDTPTTG','GTTTTTA','TTTAAGT','RRRTTRR','TGTGGGA','TTIIIIG','TTTTTTA','GMABCCC'],
 applied:{iso:'GTAC',csf:'GRMB',rmf:'RTAG',aims:'GRRG',eight:'TIBI',ism:'DTAM',sabsa:'GTTA',togaf:'GTCG',safe:'TCTA',local:'GTGA',ai:'TIDIAMIS',pqc:'RDTTTTAS'},
 core:'PDIHPT',soc:'IHMHHMPAIHCB',audit:'AAAGAAGSAGAA',design:'TIDDDITABPRT',
 arch:'ITIICISGTGBT',enterprise:'DRIGSBRCISBB',test:'AHDPCARADGAA',ciso:'HHIPSBGRAPBB',
 strategy:'PRDPDAGRBGSD',assurance:'AAAGAAAAAGAA',integrator:'ICDPCAPPIPGC',regional:'GDTPAAPBIGSB',
 boutique:'GADPDDGAPDSD',vendor:'PDIGICHCDGSC',mssp:'HHMAHMPTHPBT',
 lab:'PMHIPB',law:'GGGGHHHSDGHHHHHHHH',cloud:'TDIMTIIITIIICCIDTI'
}
const groups={
 cism:'mandate strategy analysis response design assurance prepare operate',
 cissp:'risk asset engineering network identity assess ops development',
 cisp:'people identity devices privacy ai incident recovery service',
 sabsa:'context layers attributes opportunity policy trust service life'
}
const aiCases={events:[2,14],core:[1,5],soc:[0,2,5,7,8],audit:[2,3,7,8,10,11],design:[0,2,4,5,7,9,10,11],arch:[0,1,2,4,5,6,9,10],enterprise:[0,1,3,5,8,10,11],test:[4,5,10,11],ciso:[0,3,6,8,11],strategy:[2,5,8,11],assurance:[2,5,8,11],integrator:[2],regional:[5,8],boutique:[5,11],vendor:[0,5],mssp:[2,8],lab:[2,4,5]}
const mitigations={
 'core-2':'multi-factor authentication','cisp-people-2':'multi-factor authentication','cissp-identity-2':'multi-factor authentication',
 'cisp-identity-6':'restricting administrative privileges','cisp-devices-1':'patching supported software','cisp-devices-2':'verifying patches',
 'cisp-devices-4':'application control','cisp-recovery-1':'regular backups','cisp-recovery-2':'regular backups','lab-6':'regular backups',
 'ciso-2':'multi-factor authentication','applied-eight-1':'application control','applied-eight-2':'restricting administrative privileges',
 'applied-eight-3':'regular backups','applied-eight-4':'multi-factor authentication'
}
// Each cell names the decision or record in the simulated organisation.
// These are instructional examples, not claims of equivalence or mandates.
const lenses={
 G:['Govern · roles and responsibilities','ISMS leadership and accountability','Prepare · risk management roles','AI governance and accountability','System governance and authorisation','business drivers'],
 R:['Govern · risk strategy','ISMS risk assessment and treatment','Prepare · risk framing','AI risks and impacts','System risk assessment','risk and opportunity'],
 P:['Protect · awareness and training','ISMS competence and awareness','Prepare · organisational responsibilities','AI competence and human oversight','Personnel security','stakeholder needs'],
 S:['Govern · supply chain risk','ISMS supplier relationships','Select · shared and inherited controls','AI supplier responsibilities','Outsourced service security','external trust relationships'],
 D:['Protect · data security','ISMS information handling','Categorize · information impact','Data for AI systems','Information handling and sensitivity','business assets'],
 T:['Protect · technology resilience','ISMS control design','Select · control tailoring','AI lifecycle safeguards','System security architecture','security services'],
 I:['Protect · identity and access','ISMS access controls','Implement · access controls','Authority delegated to AI','Access control and privileges','trust relationships'],
 A:['Identify · improvement','ISMS performance evaluation','Assess · control effectiveness','AI performance evaluation','Security control assessment','attribute measurement'],
 M:['Detect · continuous monitoring','ISMS monitoring and measurement','Monitor · ongoing assessment','AI monitoring and oversight','System monitoring','service performance'],
 H:['Respond · incident management','ISMS incident handling','Monitor · response to change','AI incident handling','Cyber security incident response','response responsibilities'],
 B:['Recover · restoration','ISMS continuity planning','Implement · contingency controls','AI fallback and continuity','System recovery arrangements','service resilience'],
 C:['Protect · platform security','ISMS change planning','Monitor · system changes','AI lifecycle changes','System change management','design changes']
}
const prompts={
 G:'Who has authority to sign off, and when must the decision be escalated?',
 R:'What exposure remains, and who can accept it?',
 P:'How will you verify that the next person can perform the task safely?',
 S:'Which responsibility stays with the customer, and what must the supplier demonstrate?',
 D:'Who may use this information and when does that permission end?',
 T:'What should the service do if a dependency fails?',
 I:'Which identity has permission, for what action and for how long?',
 A:'What independent sample would expose a misleading result?',
 M:'How would you notice missing or misleading observations?',
 H:'What will the next responder need from your decision record?',
 B:'What test would show the whole service can resume safely?',
 C:'How will you check the change and reverse it if necessary?'
}
const approach={
 sabsa:['SABSA business need','Which business attribute would you measure to show you can '],
 togaf:['TOGAF architecture review','What changes between the baseline and target architectures would let you '],
 safe:['SAFe delivery review','What would you demonstrate at the system demo to show you can '],
 local:['Internal design review','Which test in the decision record would prove that you can ']
}
const records={
 csf:['Target Profile outcome','Proposed outcome improvement','Current Profile evidence','Gap in the reported outcome','Response for the Target Profile'],
 iso:['ISMS practice','Proposed risk treatment','ISMS effectiveness evidence','ISMS review finding','Advice to the risk owner'],
 rmf:['System risk concept','System owner’s proposed action','Control assessment evidence','Assessment concern','Advice to the system owner'],
 aims:['AI management practice','Proposed AI risk treatment','AI evaluation evidence','AI review finding','AI oversight decision'],
 eight:['Mitigation concept','Proposed mitigation','Maturity evidence','Maturity assessment concern','Mitigation decision'],
 ism:['System security concept','Proposed system control action','System assessment evidence','Control assessment concern','System security decision'],
 broader:['Wider security practice','Local policy action','Supporting evidence','Policy review finding','Wider policy decision'],
 general:['Business practice','Business risk response','Supporting evidence','Business review finding','Business decision'],
 base:['Practice','Proposed action','Evidence','Finding','Decision']
}
const tasks=['concept','decision','evidence','challenge']
const trackName=k=>methods.includes(k)?methodName(k):subjects[k]||'Foundations'
const standardName=k=>k?subjects[k]:'Foundations'
const fileFor=id=>id.includes(':')?id.replace(':','-'):id.split('-').length===4?'q-'+id:id
export function allowed(f,id){
 if(!id.startsWith('applied-'))return true
 const t=id.split('-')[1]
 return ['ai','pqc','sabsa',activeMethod(f),...activeStandards(f)].includes(t)
}
export function context(f,id,selected,goal=caseGoal(id)){
 if(!allowed(f,id))throw Error('Question outside career scope')
 const [track,group,n,kind]=id.split(/[-:]/)
 const row=track==='applied'?focus.applied[group]:kind?focus[track]?.[groups[track].split(' ').indexOf(group)]:focus[track]
 const code=row?.[kind?n-1:track==='lab'?group-1:Number(group)]
 if(!lenses[code])throw Error('Missing review focus for '+id)
 const mode=kind?tasks.indexOf(kind):track==='law'?5:track==='cloud'?6:4
 const choices=activeStandards(f)
 const direct=track==='applied'&&standards.includes(group)
 const method=activeMethod(f)
 const design=['arch','enterprise','design','sabsa'].includes(track)||track==='applied'&&methods.includes(group)
 const ai=group==='ai'||group==='aims'||aiCases[track]?.includes(+group)
 const mitigation=mitigations[kind?id.slice(0,id.lastIndexOf('-')):id]
 const relevant=ai&&choices.includes('aims')?'aims':mitigation&&choices.includes('eight')?'eight':choices.find(k=>!['aims','eight'].includes(k))||choices[0]
 const key=direct?group:choices.includes(selected)?selected:relevant
 const scope=key==='aims'&&!ai?'general':key==='eight'&&!mitigation?'broader':key||'base'
 const voice=design?method:mode>=5?key:scope
 const cue=voice&&instructions[voice]?.[mode]
 const file=fileFor(id)
 const audio=cue?'q-cue-'+voice+'-'+mode+'-'+actors[file]:null
 const [csf,iso,rmf,aims,ism,attribute]=lenses[code]
 const lens={csf,iso,rmf,aims,ism,eight:'Maturity evidence for '+mitigation,broader:'Beyond the eight mitigations · local policy',general:'Outside AI management · local policy',base:'Workplace foundations'}[scope]
 const [review]=approach[method]
 const title=standardName(key)+(design?' · '+trackName(method):'')
 const record=mode===5?'Legal conclusion':mode===6?'Provider rule':design?review+' · '+records.base[mode]:records[scope][mode]
 const frame=mode===5?'Apply the statutory test first. ':mode===6?'Use the provider’s documented behaviour first. ':''
 const objective={
  csf:'What evidence in the Current Profile would show that the team can ',
  iso:'How will the risk owner verify that the ISMS helps the team ',
  rmf:'Which assessment results would show that the system owner can ',
  aims:'What evidence would show that the people overseeing this AI system can ',
  eight:'Which checks at the target maturity level would help the team ',
  ism:'What would you test within the system boundary to show the team can ',
  general:'Which wider business process helps staff ',
  broader:'What additional procedure helps the team ',
  base:'What would help your team '
 }[scope]
 const question=design?approach[method][1]:objective
 const link=design?' Connect the SABSA view of '+attribute+' to this decision.':''
 const why=frame+lens+'.'+link+' '+(goal?question+goal+'?':prompts[code])
 return {key,method,code,scope,title,record,cue:cue||'',audio,file,why,design}
}

export const narration=c=>c.audio?[c.audio,c.file]:c.file
// All alternatives complete one shared answer stem. Keep it on screen once,
// and attach it to each button for screen readers and to individual records.
export const responseText=(c,choice)=>c.record+' · '+choice
export function examCopy(f,q,selected){
 const c=context(f,q.id,selected,q.goals[0])
 const contrasts=q.goals.map((goal,i)=>{
  if(!i)return ''
  const kind=q.id.split('-').pop()
  // The distractor is valid for a different objective from the same family.
  const subject={
   iso:'the ISMS',csf:'the Target Profile',rmf:'the system owner',ism:'the system security plan',
   aims:'the AI management system',eight:'the maturity assessment',general:'business policy',
   broader:'the wider security programme',base:'the team',togaf:'the target architecture',
   safe:'the delivery team',local:'the internal design review',sabsa:'the business owner'
  }[c.design?c.method:c.scope]
  const intent={concept:'This concept fits',decision:'This action supports',evidence:'This observation would help verify',challenge:'This finding would call into question'}[kind]
  return intent+' a different objective for '+subject+' — to '+goal+'.'
 })
 const reasons=contrasts.map(text=>text?text+' '+q.why:q.why)
 return {...q,context:c,reasons,contrasts}
}
