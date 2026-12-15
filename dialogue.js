// Each recording contains either a complete case fact or a complete question.
// The same script feeds the screen, the audio manifest and exam review.
import {fieldQuestion} from './field-questions.js'
import voices from './narrators.json' with {type:'json'}

const decisions={
 csf:[
  'Which practice would help us achieve that Target Profile outcome?',
  'What change would close this gap between the Current and Target Profiles?',
  'Which observation justifies recording progress in the Current Profile?',
  'Which finding would force us to reopen the gap in our Current Profile?',
  'What should I change to bring our current practice closer to the Target Profile?',
  'Which legal conclusion should inform the obligations we track under Govern?',
  'Which service behaviour can we substantiate in our Current Profile?'
 ],
 iso:[
  'Which practice should the risk owner choose for the information security management system?',
  'Which treatment should the risk owner propose for the ISMS risk treatment plan?',
  'Which sample demonstrates that the chosen ISMS control is effective?',
  'Which finding should the internal auditor raise before the risk owner signs off?',
  'What should I do under our ISMS, and what can the risk owner verify?',
  'Which interpretation should the ISMS team record when reviewing legal obligations?',
  'Which service behaviour should the risk owner account for in the treatment plan?'
 ],
 rmf:[
  'Which practice should the system owner consider when selecting controls?',
  'What should the system owner change before the next RMF assessment?',
  'Which result belongs in the control assessment report?',
  'Which finding could change the authorising official’s risk decision?',
  'What action should I take so the system owner can account for the remaining risk?',
  'Which legal conclusion must the system owner consider separately from authorisation?',
  'What should the assessor expect when checking the implemented system controls?'
 ],
 aims:[
  'Which practice belongs in the AI management system for this use?',
  'Which treatment would address the risk in this AI workflow?',
  'Which observation would support the AI management review?',
  'Which finding should trigger a fresh evaluation of the AI system?',
  'What should I do to keep this AI use within the limits of human oversight?',
  'Which legal conclusion applies independently of our AI management system?',
  'Which provider behaviour should we verify separately from AI oversight?'
 ],
 general:[
  'Which business practice covers this need outside the AI management system?',
  'Which operational decision belongs with the business owner outside the AI review?',
  'What evidence should the service owner obtain independently of AI monitoring?',
  'Which finding would invalidate the business assurance even if the AI review passed?',
  'What should I do through normal business channels outside AI oversight?'
 ],
 eight:[
  'Which practice supports the mitigation we need at our target maturity level?',
  'Which action addresses the mitigation gap in our Essential Eight assessment?',
  'Which observation helps verify implementation at the target maturity level?',
  'Which finding undermines the evidence for this mitigation?',
  'What should I do to make the mitigation work in practice?'
 ],
 broader:[
  'Which practice do we need beyond the Essential Eight baseline?',
  'Which additional measure should we fund outside our maturity uplift?',
  'Which result would demonstrate protection beyond the eight mitigations?',
  'Which finding exposes a risk that a maturity rating alone cannot resolve?',
  'Which step should I take under our wider policy beyond the Essential Eight?',
  'Which legal conclusion applies regardless of our Essential Eight maturity?',
  'Which service behaviour needs checking outside the eight mitigations?'
 ],
 ism:[
  'Which practice should inform the selection of ISM controls for this system?',
  'What change should the system owner document in the system security plan?',
  'Which assessment result shows that the selected ISM controls are working?',
  'Which finding should the assessor report to the authorising officer?',
  'What should I do within the system boundary defined in our security plan?',
  'Which legal conclusion should the authorising officer consider alongside the ISM assessment?',
  'Which service behaviour should our assessor verify against the system security plan?'
 ],
 base:[
  'Which practice fits that objective?',
  'What should the team change first?',
  'What would show the change worked?',
  'Which finding makes that conclusion unsafe?',
  'How should I handle this decision?',
  'What is the legal position?',
  'How does the service behave?'
 ]
}
export const needs={
 csf:'the Target Profile outcome',iso:'the ISMS objective',rmf:'the selected RMF controls',
 aims:'the AI oversight requirement',general:'the business need outside AI oversight',
 eight:'the mitigation target',broader:'the need beyond the Essential Eight',ism:'the system security plan',base:'the business need'
}
const architecture={
 sabsa:n=>[
  'Which SABSA concept connects '+n+' to the business driver?',
  'How should our security design trace back to '+n+'?',
  'What evidence links the delivered security service to '+n+'?',
  'Which finding breaks the trace from '+n+' to the business attribute?',
  'Which design decision will let the business owner verify '+n+'?'
 ],
 togaf:n=>[
  'Which concept translates '+n+' into a target architecture requirement?',
  'Which change belongs in the TOGAF roadmap to address '+n+'?',
  'What would demonstrate conformance to '+n+' in the target architecture?',
  'Which finding exposes a gap between the target architecture and '+n+'?',
  'How should I change the target architecture to meet '+n+'?'
 ],
 safe:n=>[
  'Which design concept should the teams use to deliver '+n+'?',
  'What work should we put on the backlog to address '+n+'?',
  'Which result at the system demo would substantiate '+n+'?',
  'Which finding prevents the team from claiming it delivered '+n+'?',
  'What should the teams deliver together to demonstrate '+n+'?'
 ],
 local:n=>[
  'Which design principle should our internal review link to '+n+'?',
  'Which decision should we record against '+n+' in our design register?',
  'Which acceptance result should our internal reviewers retain for '+n+'?',
  'Which finding should reopen the design decision for '+n+'?',
  'How should I document and test our design against '+n+'?'
 ]
}
const kinds=['concept','decision','evidence','challenge']
export function question(c,kind){
 const field=!kinds.includes(kind)&&fieldQuestion(c)
 if(field)return {line:field,key:'q-field-'+c.key+'-'+c.file}
 const i=kinds.includes(kind)?kinds.indexOf(kind):kind==='law'?5:kind==='cloud'?6:4
 const scope=i>=5&&c.key==='aims'?'aims':c.scope
 const line=c.design?architecture[c.method](needs[scope])[i]:decisions[scope][i]
 if(!line||!voices[c.file])throw Error('Missing dialogue '+c.file)
 return {line,key:['q-ask',scope,c.design?c.method:'team',i,voices[c.file]].join('-')}
}
export function dialogue(c,fact,kind){
 const {line,key}=question(c,kind)
 return {text:fact+' '+line,context:{...c,script:[fact,line],speech:[c.file,key]}}
}
