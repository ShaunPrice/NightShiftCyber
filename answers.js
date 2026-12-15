import lines from './answer-lines.json' with {type:'json'}
import {needs} from './dialogue.js'

// A candidate carries its own objective, action, evidence and failure mode.
// Render all four indices through the same rule. Nothing here sees a score.
export function alternative(c,kind,candidate){
 const {goal}=candidate
 const [act,proof,limit]=lines[goal]
 const term='“'+candidate.term+'”'
 const need=needs[c.scope]
 const options={
  csf:{
   concept:()=>`Build ${term} into the Target Profile by asking the team to ${act}.`,
   decision:()=>`Close the profile gap by having the team ${act}. Track progress on ${term}.`,
   evidence:()=>`Credit ${term} in the Current Profile. The review shows that ${proof}.`,
   challenge:()=>`Reopen the profile gap for ${term} because ${limit}.`
  },
  iso:{
   concept:()=>`Choose ${term} for the ISMS and test whether ${proof}.`,
   decision:()=>`Agree with the risk owner to ${act}. Check effectiveness by verifying that ${proof}.`,
   evidence:()=>`The ISMS audit found that ${proof}. This supports the objective to ${goal}.`,
   challenge:()=>`Raise an ISMS finding because ${limit}. This weakens assurance over ${term}.`
  },
  rmf:{
   concept:()=>`Select ${term} and ask the assessor to check whether ${proof}.`,
   decision:()=>`Have the system owner ${act} and schedule an assessment of ${term}.`,
   evidence:()=>`The assessor tested ${term} and confirmed that ${proof}.`,
   challenge:()=>`Flag ${term} for the authorising official. The assessment missed that ${limit}.`
  },
  aims:{
   concept:()=>`Build ${term} into the AI management system and ask reviewers to check whether ${proof}.`,
   decision:()=>`Update the AI risk treatment plan to ${act}. Review the effect on ${term}.`,
   evidence:()=>`The AI oversight team verified that ${proof} when it evaluated ${term}.`,
   challenge:()=>`Reassess the impact on ${term}. The AI review overlooked that ${limit}.`
  },
  general:{
   concept:()=>`Use ${term} under business policy, outside AI oversight. Ask the team to ${act}.`,
   decision:()=>`Give the business owner a separate action to ${act} and check that ${proof}.`,
   evidence:()=>`A service review independent of AI monitoring showed that ${proof}. This supports ${term}.`,
   challenge:()=>`Separate ${term} from the AI sign-off. Service records show that ${limit}.`
  },
  eight:{
   concept:()=>`Use ${term} for the maturity target and test whether ${proof}.`,
   decision:()=>`Have the mitigation owner ${act} and verify that ${proof}.`,
   evidence:()=>`The maturity assessor sampled ${term} and confirmed that ${proof}.`,
   challenge:()=>`Withhold the maturity claim for ${term} because ${limit}.`
  },
  broader:{
   concept:()=>`Supplement the eight mitigations with ${term}. Ask the service team to ${act}.`,
   decision:()=>`Fund a separate measure to ${act}. Test ${term} outside the maturity assessment.`,
   evidence:()=>`An additional test of ${term} beyond the baseline showed that ${proof}.`,
   challenge:()=>`The maturity rating leaves ${term} unresolved because ${limit}.`
  },
  base:{
   concept:()=>`Use ${term} and check whether ${proof}.`,
   decision:()=>`Ask the team to ${act}, then check that ${proof}.`,
   evidence:()=>`Testing ${term} shows that ${proof}.`,
   challenge:()=>`Question the claim about ${term} because ${limit}.`
  },
  ism:{
   concept:()=>`Base the system security plan on ${term} and specify how to ${act}.`,
   decision:()=>`Tailor the system controls to ${goal}. Have the team ${act}.`,
   evidence:()=>`Within the system boundary, testing confirmed that ${proof}. This supports ${term}.`,
   challenge:()=>`Report a weakness in ${term} to the authorising officer because ${limit}.`
  },
  sabsa:{
   concept:()=>`Trace ${term} back to ${need} and define how to ${act}.`,
   decision:()=>`Translate ${need} into a requirement to ${act}. Verify that ${proof}.`,
   evidence:()=>`The business owner linked ${term} to ${need} and verified that ${proof}.`,
   challenge:()=>`Question how ${term} supports ${need} because ${limit}.`
  },
  togaf:{
   concept:()=>`Map ${term} to ${need} in the target architecture. Plan how to ${act}.`,
   decision:()=>`Put a change to ${act} on the architecture roadmap and trace it to ${need}.`,
   evidence:()=>`The conformance review for ${need} confirmed that ${proof} when testing ${term}.`,
   challenge:()=>`Reopen the architecture gap for ${need}. The review of ${term} missed that ${limit}.`
  },
  safe:{
   concept:()=>`Use ${term} to express ${need} and agree on a demonstration that ${proof}.`,
   decision:()=>`Add work to ${act} to the backlog for ${need}. Demonstrate that ${proof}.`,
   evidence:()=>`The system demo for ${need} showed that ${proof} during a check of ${term}.`,
   challenge:()=>`Return ${term} to the backlog for ${need}. The demo missed that ${limit}.`
  },
  local:{
   concept:()=>`Document ${term} in the internal decision record for ${need}. Specify how to ${act}.`,
   decision:()=>`Record a design decision to ${act} and link the acceptance test to ${need}.`,
   evidence:()=>`Our acceptance test for ${need} found that ${proof}, supporting the decision on ${term}.`,
   challenge:()=>`Reopen the internal decision on ${term} for ${need} because ${limit}.`
  }
 }
 return options[c.design?c.method:c.scope][kind]()
}
