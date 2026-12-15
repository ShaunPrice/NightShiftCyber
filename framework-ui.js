import {subjects} from './applied.js'
import {standards,methods,sources,guidance,methodName,describe,resolve,domainLabel,domainPrompt,activeMethod,activeStandards,guidanceFor} from './frameworks.js'

const modes={manual:'Choose now',random:'Random employer choice',board:'Decide at leadership • level 5+'}
const select=(id,label,data,value)=>'<label class="field">'+label+'<select id="'+id+'">'+Object.entries(data).map(([k,t])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
const names={iso:'ISO/IEC 27000 · 27001',csf:'NIST CSF 2.0',rmf:'NIST RMF',aims:'ISO/IEC 42000 · 42001',eight:'ASD Essential Eight',ism:'ASD ISM'}
const picks=f=>'<div class="fw-picks"><label class="mix"><input id="mix" type="checkbox" '+(f.standards.length>1?'checked':'')+'>Combine standards</label>'+standards.map(k=>'<label><input type="'+(f.standards.length>1?'checkbox':'radio')+'" name="standard"  value="'+k+'" '+(f.standards.includes(k)?'checked':'')+'>'+names[k]+'</label>').join('')+'</div>'
const method=f=>select('method','Organisation method',Object.fromEntries(methods.map(k=>[k,methodName(k)])),f.method)
const note='<small class="fw-note">Study the common foundations now. At level 5 the board asks you to make this choice once.</small>'
export function describeDraft(f){
 const standard=f.policy==='manual'?f.standards.map(k=>names[k]).join(' + '):modes[f.policy]
 const approach=f.delivery==='manual'?methodName(f.method):modes[f.delivery]
 return f.policy===f.delivery&&f.policy!=='manual'?standard+' for both':standard+' · '+approach
}
export function chooser(f,board=false){
 return '<section class="fw-form"><div class="fw-security">'+
  (board?(f.policy==='board'?'<h3>Set the security baseline</h3>'+picks(f):''):
  select('policy','Security standards',modes,f.policy)+picks(f)+note)+
  '</div><div class="fw-architecture">'+(board?(f.delivery==='board'?method(f):''):
  select('delivery','Architecture approach',modes,f.delivery)+'<div class="fw-method">'+method(f)+'</div>'+note)+
  '</div><p class="hint">SABSA guides security design. Random choices are drawn once when you join. Promotions and internal moves keep the same settings.</p>'+
  '<div class="fw-error" role="alert"></div></section>'
}
export function selection(f,board=false,start=false,draft=false){
 const find=id=>document.getElementById(id)
 const mode=(name)=>board?(f[name]==='board'?'manual':f[name]):find(name).value
 const policy=mode('policy'),delivery=mode('delivery')
 const list=document.querySelector('.fw-picks')?[...document.querySelectorAll('[name=standard]:checked')].map(el=>el.value):f.standards
 if(policy==='manual'&&!list.length){
  const e=document.querySelector('.fw-error');e.textContent='Choose at least one security standard.';e.scrollIntoView({block:'nearest'});return
 }
 const raw={policy,delivery,standards:policy==='manual'?list:f.standards,method:delivery==='manual'?find('method')?.value||f.method:f.method}
 return draft?raw:resolve(raw,start?null:f)
}
export function syncChooser(){
 const mix=document.getElementById('mix')
 if(mix){
  const inputs=[...document.querySelectorAll('[name=standard]')]
  const chosen=inputs.find(e=>e.checked)||inputs[0]
  inputs.forEach(e=>e.type=mix.checked?'checkbox':'radio')
  if(!mix.checked)chosen.checked=true
 }
 for(const [id,selector] of [['policy','.fw-picks'],['delivery','.fw-method']]){
  const select=document.getElementById(id)
  if(!select)continue
  const box=document.querySelector(selector)
  box.hidden=select.value!=='manual'
  box.nextElementSibling.hidden=select.value!=='board'
 }
}
export const boardPrompt=f=>'<p>The board wants evidence that the new AI service can be governed and recovered. Current mandate • <b>'+describe(f)+'</b>.</p><p>Adoption costs two weeks for staff training and transition. Confirm the approach your teams will use while you work here.</p>'
export function reference(f,d,topic,links,context){
 const list=[...new Set([topic,...activeStandards(f),'sabsa',activeMethod(f)].filter(Boolean))]
 return '<section class="fw-guide">'+(d?'<div class="domain-card"><strong>'+domainLabel(d)+'</strong><p>'+(context?.why||domainPrompt(d))+'</p></div>':'')+
  '<h3>Organisation</h3><p>'+describe(f)+'</p>'+
  list.map(k=>'<div class="log"><strong>'+subjects[k]+(k===topic?' · current question':'')+'</strong><p>'+(d&&!context?guidanceFor(k,d):guidance[k])+'</p>'+links([sources[k]])+'</div>').join('')+
  '<p class="hint">Study links show how to approach a decision. They do not establish control equivalence or compliance.</p></section>'
}
