import {caseGoal,eventGoals} from './case-goals.js'
import {dialogue,needs} from './dialogue.js'
import {context} from './terminology.js'
import {lower} from './items.js'
import scripts from './workplace-lines.json' with {type:'json'}

// Trade-offs and role changes are deliberately ungraded. Personal decisions
// have their own voice and carry no claim that a standard prescribes them.
export const personal={
 1:'What on-call arrangement would work for your family?',
 3:'How will you handle the credit for your work?',
 4:'How should we use the training budget?',
 5:'What would you like to do before the next promotion round?',
 6:'How can we share the travel and care?',
 7:'How will you keep those conference connections?',
 10:'Should I book the final interview?',
 11:'Which transition would you prefer?',
 12:'How much time would you like to take?',
 15:'What kind of mentoring would suit you?',
 17:'How would you manage the return and the audit?',
 18:'What would you propose to the team?',
 19:'How would you use the conference opportunity?'
}

// All choices receive the same treatment, independent of the score.
// The player takes responsibility for the proposal and its verification.
const payment={
 csf:['Set an independent callback as our Protect outcome. Hold payment and dial the staff directory number.','Accept confirmation on the number in the message as meeting our Protect outcome.','Count a second employee recognising the voice as evidence of identity in our Current Profile.'],
 iso:['Apply the ISMS payment control. Suspend the transfer until I reach the director through the staff directory.','Treat a return call to the number in the message as sufficient evidence for the ISMS payment check.','Tell the risk owner that a second colleague recognising the voice satisfies the approval control.'],
 rmf:['Implement an independent approval check by holding payment and calling the director through the directory.','Show the system owner a callback to the supplied number as evidence of transaction approval.','Use a second listener’s recognition of the voice to satisfy the selected identity control.'],
 general:['Keep payment approval separate from voice analysis. Hold the transfer and call the director using the directory.','Use the number supplied in the message for a human check outside the AI review.','Accept a second person recognising the voice as the human check in our payment procedure.'],
 broader:['Add an independent payment check beyond the eight mitigations. Hold the transfer and ring the directory number.','Supplement the baseline with confirmation on the number supplied in the recording.','Rely on a second listener recognising the voice as our extra fraud safeguard.'],
 ism:['Enforce the payment system’s verification procedure. Stop the transfer and call the director using the directory.','Record a call to the number supplied in the message as the verification step in the system security plan.','Use recognition by another staff member as the system’s check on who authorised the transfer.']
}
function proposal(c,phrase,goal,id,i){
 if(id==='core-0'&&payment[c.scope])return payment[c.scope][i]
 const act=lower(phrase.replace(/[.!]+$/,''))
 const n=needs[c.scope]
 const choices={
  csf:()=>`I’d change current practice to ${act}. The Target Profile should show how we ${goal}.`,
  iso:()=>`I’d propose an ISMS procedure to ${act}. The risk owner can test whether we ${goal}.`,
  rmf:()=>`To ${goal}, I’d ${act} and ask the system owner to assess the control.`,
  aims:()=>`I’d change human oversight of the AI workflow to ${act} and check whether we ${goal}.`,
  general:()=>`I’d use the business procedure to ${act}. The service owner should verify we ${goal} separately from AI oversight.`,
  eight:()=>`For the multi-factor authentication assessment, I’d demonstrate how I ${act}.`,
  broader:()=>`To ${goal} beyond the eight mitigations, I’d ${act}.`,
  ism:()=>`I’d tailor the system security plan to ${act} and test how well we ${goal}.`,
  base:()=>`To ${goal}, I’d ${act}.`,
  sabsa:()=>`I’d translate ${n} into a security service to ${act}. The business owner should verify we ${goal}.`,
  togaf:()=>`I’d close the gap against ${n} by changing the target architecture to ${act}.`,
  safe:()=>`I’d create a backlog item for ${n}. My proposal is to ${act} and show the result at the system demo.`,
  local:()=>`I’d record a decision to ${act} and link our acceptance test to ${n}.`
 }
 return choices[c.design?c.method:c.scope]()
}
export function workplace(f,id,original){
 const [scene,...actions]=scripts[id]
 const event=id.startsWith('events-'),index=Number(id.split('-')[1]),field=event?'choices':'options'
 if(event&&!Object.hasOwn(eventGoals,index)){
  return {...original,brief:scene+' '+personal[index],choices:original.choices.map(([,why,effects],i)=>[actions[i],why,effects])}
 }
 const c=context(f,id),goal=caseGoal(id)
 const {text,context:resolved}=dialogue(c,scene,'work')
 const options=original[field].map(([,why,...rest],i)=>[
  proposal(c,actions[i],goal,id,i),
  why+' '+(event?'Review the trade-off against ':i?'Reconsider how this affects ':'Keep the evidence that supports ')+needs[c.scope]+'.',
  ...rest
 ])
 return {...original,brief:text,context:resolved,[field]:options}
}
