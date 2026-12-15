import {subjects} from './applied.js'

export const standards=['csf','iso','rmf','aims','eight','ism']
export const methods=['togaf','safe','local','sabsa']
export const sources={
 csf:['CSF 2.0','https://www.nist.gov/cyberframework'],
 iso:['ISO/IEC 27001 • 27000 family','https://www.iso.org/standard/27001'],
 rmf:['Risk Management Framework','https://csrc.nist.gov/Projects/risk-management'],
 aims:['ISO/IEC 42001 • AI management','https://www.iso.org/standard/42001'],
 eight:['ASD Essential Eight maturity model','https://www.cyber.gov.au/publication/essential-eight-maturity-model'],
 ism:['ASD Information Security Manual','https://www.cyber.gov.au/ism'],
 sabsa:['SABSA method','https://sabsa.org/home/'],
 togaf:['TOGAF architecture practice','https://help.opengroup.org/hc/en-us/articles/32127544219026-Competency-to-Role-Mapping-TOGAF-Enterprise-Architecture-Practitioner'],
 safe:['SAFe Enterprise Architect','https://framework.scaledagile.com/enterprise-architect/'],
 local:['Architecture integration • SABSA','https://sabsa.org/white-paper-requests/'],
 ai:['OWASP generative AI risks','https://genai.owasp.org/llm-top-10/'],
 pqc:['NIST • Transition to post-quantum cryptography','https://doi.org/10.6028/NIST.IR.8547']
}
export const further=[['AI risk management','https://www.nist.gov/itl/ai-risk-management-framework'],...[203,204,205].map(n=>['FIPS '+n,'https://csrc.nist.gov/pubs/fips/'+n+'/final'])]
export const guidance={
 csf:'Set the desired outcome and compare it with current practice. Use Govern, Identify, Protect, Detect, Respond and Recover to organise the gaps.',
 iso:'Use the information security management system (ISMS). Trace risk to a justified control choice, an accountable owner and evidence of effectiveness.',
 rmf:'Prepare, categorize, select, implement, assess, authorize and monitor. Identify who can accept remaining system risk and what would trigger reassessment.',
 aims:'For an AI system, document intended use, affected people, oversight and monitoring. Pair this AI management standard with wider security controls for other risks.',
 eight:'Check the relevant mitigation and evidence at your target maturity. Evaluate all eight together. Risks outside the baseline still need treatment.',
 ism:'Define the system boundary, tailor controls to the information and threats, then document test results and the residual risk decision.',
 sabsa:'Start with a business driver. Define a measurable attribute, identify the security service and test the result with its owner.',
 togaf:'Carry the SABSA requirement into the Architecture Development Method (ADM). Compare baseline and target, sequence changes and review conformance.',
 safe:'Translate the SABSA requirement into a measurable constraint. Plan enabling work on the backlog and demonstrate the integrated outcome.',
 local:'Record how the SABSA requirement fits internal design rules. Assign a reviewer, document exceptions and link the decision to a test.',
 ai:'Treat model output as untrusted. Verify data provenance, enforce permissions independently and monitor for errors and drift.',
 pqc:'Inventory cryptography and prioritise long-lived secrets. Separate key establishment from digital signatures. Test supplier support and interoperability before migration.'
}
export const domains=['Security and risk management','Asset security','Security architecture and engineering','Communication and network security','Identity and access management','Security assessment and testing','Security operations','Software development security']
export const weights=[16,10,13,13,13,12,13,10]
const prompts=['Who owns this risk and which decision needs approval?','Where does the information go, and when should it be removed?','What must the design guarantee even during failure?','Which communications cross a boundary and how are they protected?','Whose authority is being used and when does it end?','What independent evidence would change your conclusion?','Who must respond and how will you confirm safe recovery?','Which requirement and release test would prevent this defect?']
export const domainLabel=d=>'CISSP D'+d+' · '+domains[d-1]
export const domainPrompt=d=>prompts[d-1]
// Editorial study tags. These are teaching connections, not control equivalences.
const map={events:'10700000270005801000',core:'175172',soc:'777777765777',audit:'666166666166',design:'883228888118',arch:'535585113773',enterprise:'215111175313',test:'662166662666',ciso:'775111116771',strategy:'112126117112',assurance:'666166666166',integrator:'177777133118',regional:'124161175173',boutique:'662122111212',vendor:'125157782128',mssp:'777677772773',lab:'177517',law:'111111112111111111',cloud:'325735554755573545'}
export function caseDomain(id){
 const [key,n]=id.split(/[-:]/)
 return Number(map[key]?.[Number(n)-(key==='lab'?1:0)])
}
export function studyDomain(q){
 const [track,group]=q.id.split('-')
 if(track==='applied')return q.cissp
 if(track==='cissp')return ['risk','asset','engineering','network','identity','assess','ops','development'].indexOf(group)+1
 if(track==='cism')return ['operate','prepare'].includes(group)?7:group==='assurance'?6:1
 if(track==='cisp')return ({people:1,identity:5,devices:4,privacy:2,ai:8,incident:7,recovery:7,service:1})[group]
 if(track==='sabsa')return ['context','policy','opportunity'].includes(group)?1:3
 return caseDomain(q.id)
}
export const baseline=()=>({standards:['csf'],method:'sabsa',policy:'manual',delivery:'manual'})
// Hidden manual defaults are placeholders until the player confirms a new employer.
export const employerDefaults=()=>({...baseline(),policy:'random',delivery:'random'})
export const methodName=m=>m==='sabsa'?'SABSA only':'SABSA + '+subjects[m]
export function describe(f){
 return (f.policy==='board'?'Security decision at level 5':f.standards.map(k=>subjects[k]).join(' + '))+' · '+(f.delivery==='board'?'SABSA · organisation decision at level 5':methodName(f.method))
}
const modes=['manual','random','board']
export function checkFrameworks(f){
 if(!f||!Array.isArray(f.standards)||!f.standards.length||new Set(f.standards).size!==f.standards.length||f.standards.some(k=>!standards.includes(k))||!methods.includes(f.method)||!modes.includes(f.policy)||!modes.includes(f.delivery))throw Error('Invalid framework selection')
}
export function resolve(f,previous){
 checkFrameworks(f)
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 return {...f,standards:f.policy!=='random'?[...f.standards]:previous?.policy===f.policy?[...previous.standards]:[pick(standards)],
 method:f.delivery!=='random'?f.method:previous?.delivery===f.delivery?previous.method:pick(methods)}
}
export const boardDue=s=>s.level>=5&&(s.frameworks.policy==='board'||s.frameworks.delivery==='board')
export const topicsForShift=s=>{
 const f=s.frameworks
 const offset=(s.level-1)*2
 const chosen=activeStandards(f)
 const standard=i=>chosen.length?chosen[(offset+i)%chosen.length]:null
 return [[standard(0)||'ai','ai'],['sabsa',activeMethod(f)],[standard(1)||'pqc','pqc']][s.step]
}
export function initFrameworks(s){
 s.frameworks??=baseline();checkFrameworks(s.frameworks)
 if(s.needsFrameworks!==undefined&&typeof s.needsFrameworks!=='boolean')throw Error('Invalid selection state')
 s.skillsEarned??={}
 s.domainEvidence??=[]
 if(!Array.isArray(s.domainEvidence)||s.domainEvidence.length>224||new Set(s.domainEvidence).size!==s.domainEvidence.length||s.domainEvidence.some(id=>typeof id!=='string'||!/^cissp-[a-z]+-[1-7]-(concept|decision|evidence|challenge)$/.test(id)))throw Error('Domain evidence')
 if(!s.skillsEarned||Array.isArray(s.skillsEarned)||typeof s.skillsEarned!=='object'||Object.entries(s.skillsEarned).some(([key,v])=>!Object.hasOwn(skillNames,key)||!v||!Number.isSafeInteger(v.issued)||v.issued<1||v.issued>8640000000000000||!Number.isInteger(v.week)||v.week<1||typeof v.path!=='string'||!Number.isInteger(v.level)||v.level<1||v.level>6))throw Error('Competency record')
}
export const skillNames={...Object.fromEntries(domains.map((d,i)=>['d'+(i+1),'CISSP D'+(i+1)+' · '+d])),...Object.fromEntries([...standards,...methods,'ai','pqc'].map(t=>[t,methods.includes(t)?methodName(t):subjects[t]]))}
export const skillSummary=k=>k.startsWith('d')?'Five distinct questions answered correctly in passed CISSP practice exams.':[ 'ai','pqc' ].includes(k)?'At least five of six focus questions correct in a passed Applied defence exam.':'All four focus questions correct in a passed Applied defence exam.'
export const studyTopics=(f,focus=f.standards[0])=>[focus,f.method,'ai','pqc']
export function focusSlots(f,focus){
 return [focus,focus,focus,focus,'sabsa',f.method,'sabsa',f.method,...Array(6).fill('ai'),...Array(6).fill('pqc')]
}
export function recordSkills(s,e,deck){
 if(e.score<16)return
 const award=k=>{s.skillsEarned[k]??={week:e.week,issued:e.issued,level:s.level,path:s.path}}
 if(e.key==='cissp'){
  const evidence=new Set(s.domainEvidence)
  e.ids.forEach((id,i)=>{if(e.picks[i]===0)evidence.add(id)})
  s.domainEvidence=[...evidence]
  domains.forEach((_,i)=>{if(deck.filter(q=>studyDomain(q)===i+1&&evidence.has(q.id)).length>=5)award('d'+(i+1))})
 }
 if(e.key==='applied'&&e.focus){
  e.focus.forEach((key,i)=>{
   const slice=e.picks.slice(...skillTests[i].slice(0,2))
   if(slice.filter(v=>v===0).length>=skillTests[i][2])award(key)
  })
 }
}
export function skillProgress(s,deck){
 const seen=new Set(s.domainEvidence)
 return domains.map((_,i)=>deck.filter(q=>studyDomain(q)===i+1&&seen.has(q.id)).length)
}

// Teaching prompts by domain. Each row stays in the selected vocabulary.
// These are examples of evidence to request, never assertions of compliance.
const evidence={
 csf:[
 'Govern · GV.RR. Name the authority and escalation route for this decision.',
 'Identify · ID.AM. Check the asset owner and record where the data flows.',
 'Protect · PR.IR. Show how the design maintains a critical service during failure.',
 'Protect · PR.IR. Validate the network boundary against the expected traffic.',
 'Protect · PR.AA. Check identity, permissions and the conditions for access.',
 'Identify · ID.IM. Turn test results into tracked improvements.',
 'Respond · RS.MA. Record incident triage, ownership and escalation. For restoration, check Recover · RC.RP.',
 'Protect · PR.PS. Check the evidence that secure development practices are used.'
 ],
 iso:[
 'ISMS risk treatment. Record the risk owner and the decision on remaining exposure.',
 'ISMS scope. Trace the asset through its lifecycle, including external handling.',
 'Statement of Applicability. Justify the necessary safeguards and record implementation status.',
 'Risk treatment plan. Trace communications risks to implemented boundary controls.',
 'Access control. Sample approved access against current business need and review dates.',
 'Internal audit. Identify the audit criterion and retain an independent sample.',
 'Incident management. Record the response and evaluate whether corrective action is needed.',
 'Secure development. Trace a chosen safeguard to release evidence and review its effectiveness.'
 ],
 rmf:[
 'Authorize. Identify who can accept residual risk and under which conditions.',
 'Categorize. Assess consequences of losing confidentiality, integrity or availability.',
 'Select. Tailor the controls and identify which protections are inherited.',
 'Implement. Compare deployed communication safeguards with the system security plan.',
 'Implement. Check that actual access matches the selected authorisation controls.',
 'Assess. Test implementation, operation and achievement of control objectives.',
 'Monitor. Escalate material changes to the official responsible for risk acceptance.',
 'Assess and Monitor. Record how release changes affect the control assessment.'
 ],
 aims:[
 'AI management system. Assign responsibility for impacts on the people using or affected by AI.',
 'Data for AI. Trace sources, permitted use, retention and any supplier access.',
 'AI lifecycle. Define the conditions for human intervention and safe fallback.',
 'AI service connections. Identify transfers of model inputs and outputs across organisational boundaries.',
 'AI responsibilities. Check which person authorises delegated actions and how authority ends.',
 'AI evaluation. Compare test results for affected groups against the intended use.',
 'AI monitoring. Set triggers for human review and investigation of unexpected outcomes.',
 'AI change control. Retain model versions, evaluation evidence and a rollback decision.'
 ],
 eight:[
 'Maturity target. Identify the relevant mitigation and who will verify it. Wider business policy covers governance.',
 'Regular backups. Identify the important records and settings needed for recovery. Privacy decisions need separate policy.',
 'Application control. Check which software is allowed to run and how the rules are maintained.',
 'Patch operating systems. Check exposed devices. Network segmentation needs separate design evidence.',
 'Multi-factor authentication and privileged access. Check coverage and which accounts have administrative rights.',
 'Maturity assessment. Sample actual implementation of each applicable mitigation against the target.',
 'Regular backups. Test restoration of a usable service. Escalation follows the incident plan.',
 'Patch applications. Check deployment evidence. Secure coding needs its own assurance process.'
 ],
 ism:[
 'System risk. Name the authority and document the risk decision for this system.',
 'System definition. Identify information sensitivity, handling and boundary crossings.',
 'Security architecture. Trace selected controls to the system’s risks and design.',
 'Network security. Review permitted connections and evidence of separation.',
 'Access management. Verify identities, privileges and periodic access reviews.',
 'Control assessment. Sample actual operation and document residual findings.',
 'Incident management. Check reporting, preservation and recovery procedures for the system.',
 'Software development. Verify change approvals, testing and release records.'
 ],
 sabsa:[
 'Contextual view. Identify the business driver and accountable stakeholder.',
 'Business assets. Identify what needs protection and why it has value.',
 'Logical design. Translate a business attribute into a measurable service requirement.',
 'Trust domains. State which claims cross each boundary and how they are checked.',
 'Delegated trust. Specify the permitted actor, action and expiry.',
 'Attribute measurement. Connect a business target to acceptance evidence.',
 'Service management. Compare delivered performance with the agreed business attribute.',
 'Traceability. Connect each security requirement to a tested release decision.'
 ]
}
export const activeStandards=f=>f.policy==='board'?[]:f.standards
export const activeMethod=f=>f.delivery==='board'?'sabsa':f.method
export const pendingFrameworks=s=>!!s&&(s.needsFrameworks||boardDue(s))
export const guidanceFor=(k,d)=>evidence[k]?.[d-1]||guidance[k]
export const skillTests=[[0,4,4],[4,8,4],[8,14,5],[14,20,5]]
