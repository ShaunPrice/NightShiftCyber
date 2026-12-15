import {interviewItem,answerInterview} from './hiring.js'
import {apply,paths,finishApplication} from './game.js'
import {describe} from './frameworks.js'
import {conference,topics,threshold,submitPaper,present,speakingBlock,callNotice} from './conference.js'

export function opportunities({get,modal,show,close,btn,CTA,h,hint,label,render,save,toast,interview,speakDialog,stem,icon,Mic,links}){
 function notice(s){
  const message=callNotice(s)
  if(!message)return ''
  return btn('papers',icon(Mic,16)+'<span>'+h(conference(s).name)+'<br>'+h(message)+'</span>','call-notice','aria-live="polite"')
 }
 function panel(s){
  const a=s.application
  if(!a)return
  const banner=label(h(a.employer.name)+' · '+h(paths[a.path][0]))
  if(a.status==='interview'){
   const i=a.picks.length,q=interviewItem(a),personal=i<2
   const type=personal?'Personality & judgement':'Technical'
   modal('Interview  /  '+(i+1)+' of 5',banner+
    '<progress aria-label="Questions passed" max="5" value="'+i+'"></progress>'+
    interview(q.id,type+' · '+q.title,q)+
    (personal?hint('Choose the strongest workplace response. Pass all five questions to reach the hiring draw.'):'')+
    '<p class="examq">'+h(q.brief)+'</p>'+(q.evidence?hint(h(q.evidence)):'')+
    (personal?'':stem(q.context))+(q.sources?'<div class="resource">'+links(q.sources)+'</div>':'')+
    '<div class="responses">'+a.orders[i].map((j,n)=>btn('jobpick:'+n,'<kbd>'+String.fromCharCode(65+n)+'</kbd>'+h(q.options[j][0]),'response')).join('')+'</div>'+
    btn('close','Pause interview','textbtn')+btn('withdraw','Withdraw application','textbtn'))
   speakDialog(q.context)
   return
  }
  if(a.status==='failed'){
   const i=a.picks.length-1,q=interviewItem(a,i)
   modal('Interview unsuccessful',banner+hint(i+' of 5 passed. You can apply for another vacancy. The panel did not run a hiring draw.')+
    '<h3>'+h(q.title)+'</h3><p>'+h(q.brief)+'</p>'+hint('You chose · '+h(q.options[a.picks[i]][0]))+
    '<p class="answer">'+h(q.options[0][0])+'</p><p>'+h(q.options[0][1])+'</p>'+CTA('withdraw','Return to career'))
   return
  }
  const r=a.report,offer=a.status==='offer'
  modal(offer?'Job offer':'Another applicant selected',banner+
   '<h3>All five answers passed</h3>'+hint(h(describe(a.employer.frameworks)))+
   '<div class="panel-score"><strong>'+r.chance+'% hiring chance</strong><p>Vacancy and market '+r.base+' · Experience +'+r.practice+' · Qualifications +'+r.credentials+' · Role match +'+r.match+'</p>'+
   '<b>Draw '+a.roll+' / 100</b> · '+(offer?'Selected':'Outside the selection range')+'</div>'+
   hint('A draw at or below '+r.chance+' wins this vacancy. The result stays with this application.')+
   (offer?CTA('acceptJob','Accept offer')+btn('withdraw','Decline offer','textbtn'):CTA('withdraw','Return to career')))
 }
 function papers(s){
  const c=conference(s),p=s.paper
  s.seenCall=c.notice
  save()
  document.querySelector('.call-notice')?.remove()
  const next='Next call · week '+((Math.floor((s.week-1)/12)+1)*12+1)
  const title=label(c.name)+'<h3>'+c.theme+'</h3>'
  let body=''
  if(c.state==='open'){
   body=hint('Week '+s.week+' · Closes week '+c.end+'. Submit one proposal. The committee scores relevant experience, qualifications and topic fit. Selection requires '+threshold+' points.')+
    '<div class="paper-topics">'+topics.map(([name,,cert,abstract],i)=>
      '<label><input type="radio" name="paper" value="'+i+'"><span><b>'+name+'</b><small>'+abstract+'</small><small>'+(c.focus.includes(i)?'Priority topic':'Open track')+' · '+(cert==='applied'?'Applied defence':cert.toUpperCase())+'</small></span></label>').join('')+'</div>'+
    '<div role="alert" id="paper-error"></div>'+CTA('submitPaper','Submit proposal · 1 week')
  }else if(c.state==='closed')body=hint('Submissions have closed. '+next)
  else{
   body='<p class="answer">'+topics[p.topic][0]+'</p>'
   if(c.state==='pending')body+=hint('Under review until week '+p.review+'. Continue your career or spend the week preparing a rehearsal.')+CTA('rehearse','Rehearse · 1 week')
   else{
    const accepted=c.state==='accepted'
    body+='<div class="panel-score"><strong>'+(accepted?'Accepted':c.state==='presented'?'Presented':c.state==='released'?'Slot released':'Declined')+' · '+p.score+' points</strong><p>Experience '+p.practice+' · Qualifications '+p.credentials+' · Topic fit '+p.fit+'</p>Selection threshold · '+threshold+'</div>'
    if(accepted){
     const block=speakingBlock(s)
     body+=hint(block||'Deliver your approved talk for +15 network, +10 trust and a stronger promotion case. Costs 9 energy.')+
      CTA('presentPaper','Deliver talk · 3 weeks',!!block)+btn('releaseSlot','Give up this slot','textbtn')
    }else body+=hint((c.state==='rejected'?'Try a priority topic or earn the matching qualification. ':c.state==='released'?'':'Your presentation is in the career log. ')+next)
   }
  }
  modal(c.state==='open'?'Call for papers':'Conference papers',title+body+btn('network','Professional network','textbtn'))
 }
 function view(which){
  const s=get()
  if(!s)return false
  if(which==='papers')papers(s)
  else if(which==='interview'&&s.application)panel(s)
  else return false
  return true
 }
 function act(key,n,screen){
  const s=get()
  if(!s)return false
  if(key==='papers'||key==='interview'){show(key);return true}
  if(screen==='interview'&&s.application){
   if(key==='jobpick'){
    answerInterview(s,n,apply)
    render();show('interview')
   }else if(key==='acceptJob'||key==='withdraw'){
    const accepted=key==='acceptJob'
    if(!finishApplication(s,accepted)){toast('Hiring is currently paused.');return true}
    close();render(true)
    if(accepted)toast('Joined '+s.profile.company+' · '+describe(s.frameworks))
   }else return false
   return true
  }
  if(screen!=='papers')return false
  if(key==='submitPaper'){
   const topic=document.querySelector('[name=paper]:checked')
   if(!topic){document.querySelector('#paper-error').textContent='Select a topic before submitting.';return true}
   submitPaper(s,Number(topic.value),apply)
  }else if(key==='rehearse'&&s.paper?.state==='pending')apply(s,{weeks:1},'Rehearsed a conference proposal')
  else if(key==='presentPaper')present(s,apply)
  else if(key==='releaseSlot'&&s.paper?.state==='accepted'){
   s.paper.state='released'
  }else return false
  render();show('papers');return true
 }
 return {view,act,notice}
}
