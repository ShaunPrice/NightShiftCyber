// Short spoken instructions. Each is recorded by the same actor as the
// underlying question. Keep factual/legal wording in the source question.
export const instructions={
 csf:[
 'Think about the outcome in our Target Profile.',
 'Close the gap between our Current and Target Profiles.',
 'Check what our Current Profile can support.',
 'Challenge the evidence for the reported outcome.',
 'Which outcome should our team work towards?',
 'Check our obligations under Govern against the law.',
 'Check the actual service before updating our Current Profile.'
 ],
 iso:[
 'Think about the purpose of our information security management system.',
 'Consider the risk owner’s treatment options.',
 'Check the evidence of effectiveness for our ISMS.',
 'Test the claim before our ISMS review.',
 'Help the risk owner manage this exposure.',
 'Check the legal obligations that apply to our ISMS.',
 'Check the provider’s rules before recording a control in our ISMS.'
 ],
 rmf:[
 'Think about the system risk decision.',
 'Advise our system owner on managing risk.',
 'Check the evidence for our control assessment.',
 'Challenge what the authorising official can rely on.',
 'Consider what the system owner needs to decide.',
 'Check the law before advising our authorising official.',
 'Check actual service behaviour against the system security plan.'
 ],
 aims:[
 'Think about our AI management system.',
 'Consider the impact of our AI system on people.',
 'Check the evidence for our AI management review.',
 'Challenge the claim about our AI system.',
 'Consider who could be affected by this AI system.',
 'Check the law independently of AI management requirements.',
 'Check the service rules separately from AI governance.'
 ],
 eight:[
 'Think about the purpose of the mitigation.',
 'Consider our target maturity level.',
 'Check the implementation evidence for our maturity assessment.',
 'Challenge the evidence for the claimed maturity.',
 'Consider how the mitigation works in practice.',
 'Use the law for this decision beyond the Essential Eight.',
 'Use the service rules beyond the Essential Eight baseline.'
 ],
 ism:[
 'Think about the system and its security controls.',
 'Consider the controls suited to our system risks.',
 'Check how the selected controls operate on this system.',
 'Challenge the assessment before system authorisation.',
 'Review this decision within our system boundary.',
 'Check the law before advising the system’s authorising officer.',
 'Verify service behaviour within our system boundary.'
 ],
 sabsa:[
 'Start with the business requirement.',
 'Trace the design back to its business driver.',
 'Check the evidence against the business attributes.',
 'Challenge the trace from the business need to the design.',
 'Consider the business value this design must protect.'
 ],
 togaf:[
 'Consider the requirement in our architecture vision.',
 'Take the requirement into our target architecture.',
 'Check evidence of conformance to the architecture.',
 'Challenge the assumptions in our architecture review.',
 'Trace the business need through our architecture development method.'
 ],
 safe:[
 'Think about the outcome our teams need to deliver.',
 'Plan how to deliver the requirement through the backlog.',
 'Look for integrated evidence at the system demo.',
 'Challenge what the teams have demonstrated.',
 'Consider what our teams can demonstrate together.'
 ],
 local:[
 'Consider our internal design principles.',
 'Record a decision for our design review.',
 'Check the acceptance test in our decision record.',
 'Challenge the reasoning behind our design decision.',
 'Bring the business need to our internal design review.'
 ],
 // These scopes must never turn an adjacent duty into a baseline requirement.
 broader:[
 'Use the wider security policy beyond the Essential Eight.',
 'Use our local procedure beyond the Essential Eight.',
 'Check evidence outside the Essential Eight baseline.',
 'Question this claim separately from our maturity assessment.',
 'This decision goes beyond the Essential Eight.'
 ],
 general:[
 'Use our general policy outside the AI management scope.',
 'Consider the wider business risk beyond our AI system.',
 'Check the evidence separately from our AI review.',
 'Challenge this claim outside the AI management scope.',
 'This decision goes beyond our AI management system.'
 ]
}
