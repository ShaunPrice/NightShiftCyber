import {caseGoal} from './case-goals.js'

// The case objective belongs in the question, including when read aloud.
// The method-specific architecture questions live in dialogue.js.
const work={
 csf:g=>[
  'Which change would close the gap in our Target Profile so we can '+g+'?',
  'How should we change current practice to meet our Target Profile objective to '+g+'?',
  'What would you ask the team to do under our Target Profile to '+g+'?'
 ],
 iso:g=>[
  'Which ISMS control should we use to '+g+'?',
  'What should we propose to the risk owner to '+g+'?',
  'How should we use our ISMS procedures to '+g+'?'
 ],
 rmf:g=>[
  'What should we implement so the system owner can '+g+'?',
  'Which action should the system owner select to '+g+'?',
  'How should we adapt the selected controls to '+g+'?'
 ],
 aims:g=>[
  'How should the people overseeing this AI system '+g+'?',
  'Which AI risk treatment would help us '+g+'?',
  'How should we change the AI workflow to '+g+'?'
 ],
 general:g=>[
  'Which business procedure outside AI oversight helps us '+g+'?',
  'How should the service owner '+g+' independently of the AI review?',
  'What should we do outside the AI management system to '+g+'?'
 ],
 eight:g=>['Which action supports our multi-factor authentication target and helps us '+g+'?'],
 broader:g=>[
  'What extra safeguard beyond the Essential Eight would help us '+g+'?',
  'Which local procedure should supplement the eight mitigations so we can '+g+'?',
  'How should we '+g+' outside the scope of the maturity assessment?'
 ],
 ism:g=>[
  'How should the system owner use our security plan to '+g+'?',
  'Which action within our system boundary will help us '+g+'?',
  'How should we tailor our ISM controls to '+g+'?'
 ]
}
const research={
 csf:['Which legal conclusion should inform Govern when we','Which behaviour should the Current Profile reflect when we'],
 iso:['What legal position should our ISMS review record when we','What service behaviour should the risk owner expect when we'],
 rmf:['What should we tell the authorising official about the law when we','Which result should the RMF assessor expect when we'],
 aims:['What does the law require independently of AI oversight when we','What should we expect outside AI oversight when we'],
 eight:['Which legal conclusion applies regardless of our maturity level when we','What should we expect beyond the eight mitigations when we'],
 ism:['What legal position should the authorising officer consider when we','Which result should our system security plan anticipate when we']
}
export function fieldQuestion(c){
 if(!c.key||c.design)return
 const id=c.file.replace(/^(law|cloud)-/,'$1:')
 const g=caseGoal(id)
 if(!g)return
 const [track,index]=id.split(/[-:]/)
 if(track==='law'||track==='cloud')return research[c.key][Number(track==='cloud')]+' '+g+'?'
 const options=work[c.scope](g)
 return options[index%options.length]
}
