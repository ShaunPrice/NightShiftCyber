export const lower=text=>/^[A-Z][A-Z0-9]|^[a-z]/.test(text)?text:text[0].toLowerCase()+text.slice(1)
export function makeItem(id,domain,kind,rows){
 const alternatives=rows.map(([term,goal,problem,action,proof,limit,reason])=>({term,goal,problem,action,proof,limit,reason}))
 const {goal,problem,action,proof}=alternatives[0]
 const n=Number(id.split('-')[2])
 const fact={
  concept:['Our team needs to ','We need a way to ','Our aim is to '][n%3]+goal+'.',
  decision:problem+'.',
  evidence:['The team agreed to ','We agreed to ','The proposal was to '][n%3]+lower(action)+'.',
  challenge:['A reviewer reports','Our team reports','The latest report says'][n%3]+' that '+lower(proof)+'.'
 }[kind]
 return {id,domain,kind,tier:({concept:1,decision:2,evidence:2,challenge:3})[kind],alternatives,fact,goals:alternatives.map(x=>x.goal)}
}
