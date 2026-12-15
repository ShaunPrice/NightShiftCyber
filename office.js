import {conference,visibility} from './conference.js'
import {subjects} from './applied.js'
import {skillNames,skillSummary,skillProgress,domains,domainLabel,studyDomain,weights,methodName,sources,skillTests,activeStandards,activeMethod,describe,further} from './frameworks.js'
import {flag,round,recallPick,due} from './learning.js'
import {credentials,associations,gatherings,contacts,meet,eventLock,examSet,examQuestion,examPick,reviewExam,shortlist,days} from './season.js'
import {banks,bankSources} from './exambank.js'
import {apply,paths,role,levels} from './game.js'
import {createDocument} from './documents.js'
import {suggest,topics,askOnce,mentorAnswer} from './mentor.js'

export const clean=t=>String(t??'').normalize('NFC').replace(/[<>\x00-\x1f\x7f\u202A-\u202E\u2066-\u2069]/gu,'').trim().slice(0,42)
const waiting=s=>s.needsFrameworks||s.frameworks.policy==='board'||s.frameworks.delivery==='board'
const nice=key=>key==='applied'?'Applied defence':key.toUpperCase()
const when=t=>new Date(t).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'})
export function documents(s){
 const out=[{kind:'resume',title:'Current résumé',summary:role(s)+' • '+paths[s.path][0],issued:Date.now()}]
 for(const [key,r] of Object.entries(s.certificates))out.push({...r,kind:'exam',title:nice(key)+' practice certificate',summary:'Practice assessment • '+r.score+' of 20 correct'})
 for(const [k,r] of Object.entries(s.skillsEarned))out.push({...r,kind:'competency',code:k,title:skillNames[k]+' competency certificate',summary:skillSummary(k),role:role(r)})
 for(const r of s.records)out.push({...r,title:r.kind==='level'?'Level '+r.level+' • '+levels[r.level-1]:'Promotion to '+r.role,summary:paths[r.path][0]+' • '+r.role})
 return out
}
export function recordAwards(s){
 const add=(kind,title,summary)=>{if(!s.awards.some(a=>a.kind===kind))s.awards.push({kind,title,summary,level:s.level,week:s.week,issued:Date.now(),role:role(s),path:s.path})}
 s.awards??=[]
 if(s.trust>=75&&s.earned.length&&s.friends.peer>=2)add('team','Team collaboration award','For dependable incident handovers and peer support.')
 if(s.earned.length>=3&&s.skill>=75&&Object.keys(s.certificates).length)add('company','Company excellence award','For sustained development and demonstrated cyber defence competence.')
}
export function docData(s,r){
 const log=s.history.filter(e=>/^(Promoted|Transferred|Career complete|Joined |Completed shift|Formal training|Present a talk|Conference presentation)/.test(e.what))
 const achievements=[...s.awards.map(a=>a.title),...s.records.filter(e=>e.kind==='level').map(e=>'Level '+e.level+' completed • '+paths[e.path][0])]
 const serial='NS-'+(r.code?r.code+'-':'')+(r.week||s.week)+'-'+(r.issued||s.started).toString(36).toUpperCase()
 return {...s.profile,week:r.week||s.week,level:r.level||s.level,role:r.role||role(s),path:paths[r.path||s.path][0],title:r.title,summary:r.kind==='resume'?role(s)+' on the '+paths[s.path][0]+' path. Completed '+s.earned.length+' levels and '+s.practised.length+' assignment questions in a fictional workplace.':r.summary,issued:when(r.issued),serial,achievements,
 skills:[describe(s.frameworks),...['People and communication','Incident process','Technology decisions','Practical response'].map((t,i)=>[t,s.history.filter(e=>e.what.startsWith('Passed · ')&&e.field===i).length]).filter(([,n])=>n).map(([t,n])=>t+' • '+n+' passed')],
 memberships:Object.keys(s.memberships).map(k=>associations[k][0]),
 certifications:[...Object.keys(s.certificates).map(k=>nice(k)+' • practice exam '+s.certificates[k].score+'/20'),...Object.keys(s.skillsEarned).map(k=>skillNames[k]+' • simulation competency')],
 experience:[{week:s.week,title:role(s),detail:'Current role • '+paths[s.path][0]},...log.slice(0,24).map(e=>({week:e.week,title:e.what,detail:e.notes||paths[e.path][0]}))]}
}
export function officeUI(ui){
 const {el,h,btn,CTA,entry,modal,show,close,save,render,toast,fx,label,hint,get,links,interview,speakDialog,stem,responseLabel,applicationNote}=ui
 let cards=[],cursor=0,mentorTopic=0
 let subject='cism',pending=[],notice='',mentorText='',downloading=false
 const nav=()=>'<div class="office-nav">'+[['profile','Profile'],['academy','Exams'],['network','Network'],['records','Documents']].map(([id,t])=>btn(id,t,'office-tab')).join('')+'</div>'
 const back=(action,title)=>btn(action,title,'textbtn')
 const profileForm=p=>[['name','Player alias'],['team','Team'],['company','Fictional employer']].map(([id,t])=>'<label class="field">'+t+'<input id="profile-'+id+'" type="text" autocapitalize="words" maxlength="42" autocomplete="off" value="'+h(p[id])+'"></label>').join('')+
 '<label class="field">Campaign pace<select id="pace"><option value="daily" '+(p.pace==='daily'?'selected':'')+'>Daily • one shift each day</option><option value="self" '+(p.pace==='self'?'selected':'')+'>Self-paced • no wait</option></select></label>'
 function recallScreen(s){
  const card=cards[cursor]
  if(!card){
   const right=cards.filter(c=>c.result?.pick===0).length
   const more=due(s).length
   modal('Recall complete',label(right+' of '+cards.length+' remembered')+
    hint('You’ve cleared '+s.retained+' questions by recalling each one correctly on two separate occasions. Missed questions will return after another assignment.')+
    CTA('close','Return to shift')+(more?back('recall','Practise '+Math.min(3,more)+' more'):''))
   return
  }
  const {q,result}=card
  const title='Recall  /  '+(cursor+1)+' of '+cards.length
  if(!result){
   modal(title,interview(q.id,q.title+' · CISSP D'+studyDomain(q))+'<p class="examq">'+h(q.brief)+'</p>'+(q.evidence?hint(h(q.evidence)):'')+
    stem(q.context)+'<div class="responses">'+card.order.map((j,i)=>btn('recallpick:'+i,'<kbd>'+String.fromCharCode(65+i)+'</kbd>'+h(q.options[j][0]),'response',responseLabel(i,q.options[j][0],true))).join('')+'</div>'+
    hint('Try from memory. This round won’t affect scores or promotions.'))
   speakDialog(q.context)
  }else{
   const ok=result.pick===0
   modal(title,label(result.cleared?'Recalled twice':ok?'You remembered':'Another look')+
    '<p class="examq">'+h(q.brief)+'</p><p class="answer">'+h(q.options[0][0])+'</p>'+(ok?'':hint('Your choice · '+h(q.options[result.pick][0])))+'<p>'+h(q.options[result.pick][1])+'</p>'+(!ok&&q.id.includes(':')?'<p>'+h(q.options[0][1])+'</p>':'')+applicationNote(q.context,studyDomain(q))+
    (q.sources?'<div class="source-list">'+links(q.sources)+'</div>':'')+
    hint(result.cleared?'You’ve cleared this question.':ok?'You’ll see this after two more assignments.':'We’ll revisit this after another assignment.')+
    CTA('recallnext',cursor+1===cards.length?'See progress':'Next question'))
  }
 }
 function domainReport(s){
   const totals=skillProgress(s,banks.cissp)
   const recent=s.examRecords.find(r=>r.key==='cissp')
   const rows=recent?reviewExam(s,recent):[]
   return '<div class="domain-list">'+domains.map((title,i)=>{
    const items=rows.filter(({q})=>studyDomain(q)===i+1),right=items.filter(a=>a.chosen===0).length
    return '<div><strong>D'+(i+1)+' · '+title+'</strong><small>'+weights[i]+'% of exam outline'+(items.length?' · Last sitting '+right+'/'+items.length:'')+'</small><div class="skill-meter"><progress max="5" value="'+Math.min(5,totals[i])+'"></progress><b>'+(totals[i]>=5?'Earned':totals[i]+' / 5')+'</b></div></div>'
   }).join('')+'</div>'
 }
 function resultSummary(s,e){
   if(e.key==='applied')return '<div class="domain-list">'+e.focus.map((v,i)=>'<div><strong>'+(i===1?methodName(v):subjects[v])+' · '+e.picks.slice(skillTests[i][0],skillTests[i][1]).filter(n=>n===0).length+'/'+(skillTests[i][1]-skillTests[i][0])+'</strong></div>').join('')+'</div>'
   const rows=reviewExam(s,e)
   return '<div class="domain-list">'+domains.map((title,i)=>{
    const items=rows.filter(({q})=>studyDomain(q)===i+1)
    return items.length?'<div><strong>D'+(i+1)+' · '+title+' · '+items.filter(a=>a.chosen===0).length+'/'+items.length+'</strong></div>':''
   }).join('')+'</div>'
 }
 function view(t){
  const s=get()
  if(!s)return false
  const fit=shortlist(s)
  if(t==='competencies'){
   const count=Object.keys(s.skillsEarned).length
   modal('CISSP & competencies',nav()+label(count+' competencies earned')+
    (count?entry('records','Download certificates','Open Documents for your simulation PDFs'):'')+
    '<h3>CISSP domain progress</h3>'+hint('Answer five distinct questions correctly in each domain across passed CISSP sittings to earn that domain’s certificate. Progress counts distinct correct answers from this release. Percentages show the published outline. Short practice exams approximate the weighting.')+
    domainReport(s)+links([bankSources.cissp[0]])+entry('study:cissp','CISSP practice','Every new sitting covers all eight domains.')+
    '<h3>Applied defence</h3>'+hint('Pass with 16/20 overall. Earn certificates for each area where you meet the target below.')+
    '<div class="domain-list">'+[...activeStandards(s.frameworks),activeMethod(s.frameworks),'ai','pqc'].map(k=>'<div><strong>'+skillNames[k]+'</strong><small>'+(s.skillsEarned[k]?'Earned · '+when(s.skillsEarned[k].issued):['ai','pqc'].includes(k)?'Target · 5 of 6':'Target · 4 of 4')+'</small></div>').join('')+'</div>'+
    entry('study:applied','Applied defence exam',waiting(s)?'Available after the board decision':'Assess your chosen approach.',waiting(s))+entry('frameworks','Standards & architecture',describe(s.frameworks)))
  }else if(t==='recall'){recallScreen(s)}else if(t==='profile'){
   modal('Player profile',nav()+label('Week '+s.week+' · '+days(s)+' days played')+hint('Use fictional details. Editing the employer name only changes the label. To join a new employer, open Career → Change role or employer.')+profileForm(s.profile)+hint('Daily play opens the next shift at local midnight. Change pace any time. A full campaign has 18 shifts.')+CTA('saveprofile','Save profile')+back('records','View current résumé'))
  }else if(t==='academy'){
   modal('Qualifications',nav()+entry('competencies','CISSP & competencies',Object.keys(s.skillsEarned).length+' earned · View eight domains and assessment targets')+label('Practice exams')+hint('20 questions per sitting. Pass with 16 correct. Each exam mixes three difficulty tiers and saves after each answer. These are game awards only.')+
    (s.recall.length||s.retained?entry('recall','Recall practice · '+s.retained+' cleared',due(s).length?due(s).length+' ready to revisit in rounds of up to three.':s.recall.length?'Questions return when due under a matching employer standard and method.':'You’ve cleared all your missed questions.',!due(s).length):'')+
    (s.exam?entry('exam','Resume '+nice(s.exam.key),s.exam.picks.length+' of 20 complete'+(s.exam.frameworks?' · Original exam settings':'')):'')+
    Object.entries(credentials).map(([k,v])=>entry('study:'+k,nice(k)+' · '+v,k==='applied'&&waiting(s)?'Available after the board decision':(k==='applied'?'Your chosen approach':banks[k].length+' questions')+(s.certificates[k]?' · Passed '+s.certificates[k].score+'/20':k===fit.cert?' · Aligned with your path':''),k==='applied'&&waiting(s))).join('')+
    hint('CISP is an independent generalist practice track. CISSP has a separate syllabus. The level 3 vacancy requires '+nice(fit.cert)+'. Other panels also weigh experience and relationships.')+(s.examRecords.length?entry('examresult','Last result','Review your answers and explanations'):''))
  }else if(t==='study'){
   modal(nice(subject)+' practice',label(credentials[subject])+hint('Five foundation questions, nine applied decisions and six advanced judgements. Choose the best answer. Your first selection is final. Feedback follows the exam.')+
    (subject==='applied'?'<label class="field">Standard to assess<select id="exam-focus">'+s.frameworks.standards.map(k=>'<option value="'+k+'">'+subjects[k]+'</option>').join('')+'</select></label>'+hint('Four questions each on your selected standard and '+methodName(s.frameworks.method)+'. Six each on AI and quantum. Pass overall and score 4/4 on a framework or at least 5/6 on an emerging topic for the matching competency certificate.'):subject==='cissp'?hint('All eight CISSP domains are represented. A 20-item exercise approximates the published weights.'): '')+
    '<details class="fw-read"><summary>Study references</summary><div class="source-list">'+links(subject==='applied'?[...new Set([...activeStandards(s.frameworks),'sabsa',activeMethod(s.frameworks),'ai','pqc'])].map(k=>sources[k]).concat(further.slice(1)):[...bankSources[subject].filter(([,u])=>!u.includes('nist.gov')), ...activeStandards(s.frameworks).map(k=>sources[k])])+'</div></details>'+
    (s.exam?CTA('exam','Resume '+nice(s.exam.key))+btn('discard','Abandon current attempt','textbtn'):CTA('beginexam',s.certificates[subject]?'Take a fresh exam':'Begin exam'))+back('academy','All qualifications'))
  }else if(t==='discard'){
   modal('End this attempt?',hint('This clears the unfinished exam. Previous passes and career progress are retained.')+CTA('abandon','End attempt')+back('exam','Return to exam'))
  }else if(t==='exam'){
   if(!s.exam){show('academy');return true}
   const e=s.exam,q=examQuestion(s),i=e.picks.length
   modal(nice(e.key)+'  /  '+(i+1)+' of 20','<progress aria-label="Questions answered" value="'+i+'" max="20"></progress>'+(e.frameworks?hint('Original exam settings · '+describe(e.frameworks)):'')+interview(q.id,'Tier '+q.tier+' · '+(e.key==='cissp'?domainLabel(studyDomain(q)):q.domain+' · CISSP D'+studyDomain(q)))+'<p class="examq">'+h(q.q)+'</p>'+
    stem(q.context)+'<div class="responses">'+e.orders[i].map((k,n)=>btn('exampick:'+n,'<kbd>'+String.fromCharCode(65+n)+'</kbd>'+h(q.choices[k]),'response',responseLabel(n,q.choices[k],true))).join('')+'</div>'+back('academy','Save and leave exam'))
   speakDialog(q.context)
  }else if(t==='examresult'){
   const e=s.examRecords[0];if(!e)return false
   const earlier=s.examRecords.slice(1).find(r=>r.key===e.key)
   const improvement=earlier&&e.score-earlier.score
   const missed=20-e.score
   const feedback=(improvement>0?'Up '+improvement+' since your previous attempt. ':'')+
    (missed?missed+' to revisit. Try a short recall round when you’re ready.':'All twenty correct. You covered every difficulty tier.')
   modal(nice(e.key)+'  /  '+e.score+' of 20',label(e.score>=16?'Practice exam passed':'More study needed')+(e.frameworks?hint('Original exam settings · '+describe(e.frameworks)):'')+hint(feedback)+(missed&&due(s).length?back('recall','Start recall practice'):'')+(e.score>=16?entry('records','Get your certificate','Download a simulation PDF'):entry('study:'+e.key,'Study and retry','Read the references or draw a new exam'))+
   resultSummary(s,e)+entry('competencies','View competency progress','CISSP domains and applied skills')+reviewExam(s,e).map(({q,chosen},i)=>'<div class="log"><span class="mono">'+(i+1)+' · '+(chosen===0?'Correct':'Review')+' · CISSP D'+studyDomain(q)+'</span><strong>'+h(q.q)+'</strong>'+(chosen===0?'':'<p>Your choice · '+h(q.choices[chosen])+'</p>')+'<p class="amber">'+h(q.choices[0])+'</p><p>'+h(q.reasons[chosen])+'</p>'+applicationNote(q.context,studyDomain(q))+'<details><summary>Compare alternatives</summary>'+e.orders[i].filter(n=>n!==0&&n!==chosen).map(n=>'<p><b>'+h(q.choices[n])+'</b> '+h(q.contrasts[n])+'</p>').join('')+'</details>'+(q.topic?links([sources[q.topic]]):'')+'</div>').join(''))
  }else if(t==='network'){
   const c=conference(s),v=visibility(s)
   modal('Professional network',nav()+entry('papers',c.state==='open'?'Call for papers':'Conference papers',c.name+' · '+(c.state==='open'?'Closes week '+c.end:c.state))+
    hint('Promotion bonus · Social events +'+v.socialBonus+' points · Talks +'+v.talkBonus+' points. Each event adds 3 points up to 12. Each talk adds 6 up to 18.')+label('Relationships')+Object.entries(contacts).map(([k,name])=>'<div class="social"><span>'+name+'</span><progress max="10" value="'+s.friends[k]+'"></progress><b>'+s.friends[k]+'/10</b></div>').join('')+
    hint('Friendship and sponsorship influence the hiring panel. Professional groups strengthen related connections at events.')+'<h3>Events</h3>'+
    gatherings.map(([name,who,bond,gain],i)=>{if(i===4)return '';let blocked=eventLock(s,i);return entry('attend:'+i,name,blocked||(contacts[who]+' · +'+gain+' network · −'+gain+' energy · '+(i>=3?'2 weeks':'1 week')),!!blocked)}).join('')+
    '<h3>Professional memberships</h3>'+Object.entries(associations).map(([k,[name,d]])=>entry('join:'+k,name,s.memberships[k]?'Member since week '+s.memberships[k]:d+' Join for one week of study.',!!s.memberships[k])).join(''))
  }else if(t==='records'){
   modal('Documents',nav()+label(h(s.profile.name)+' · '+h(s.profile.team))+hint('Generate personal PDFs with your current profile. All records are fictional simulation documents.')+
   [...documents(s),...s.awards].map((r,i)=>entry('pdf:'+i,r.title,'PDF · '+(r.kind==='resume'?'Updated now':when(r.issued)))).join('')+
   '<h3>Award criteria</h3>'+hint('Team award • Pass one level, build 75 trust and reach 2 friendship with a shift colleague.')+hint('Company award • Pass three levels, reach 75 skill and hold a practice certificate.'))
  }else if(t==='mentorReply'){
   const reply=mentorAnswer(s.frameworks,mentorTopic)
   modal('Your mentor',interview('mentor-'+mentorTopic,reply.id)+hint(h(describe(s.frameworks)))+
    reply.script.map(line=>'<p class="examq">'+h(line)+'</p>').join('')+
    back('mentor','Back to mentor history'))
   speakDialog(reply)
  }else if(t==='mentor'){
   const prev=s.mentoring[s.level]||[], left=3-prev.length,used=Object.values(s.mentoring).flat()
   modal('Ask your mentor',label('Level '+s.level+' · '+left+' questions left')+
   hint(h(describe(s.frameworks)))+hint('Advice follows your current career settings. One answer per topic for your entire career, up to three per level. A local model suggests topics. Confirm one to use a question. Only the topic is saved.')+
   (left>0?'<label class="field">Ask about a work decision<textarea id="mentorentry" maxlength="240" rows="3" placeholder="How can I verify a suspicious voice note?">'+h(mentorText)+'</textarea></label>'+
   btn('match','Find a topic','flat')+
   (notice?hint(h(notice)):'')+
   pending.map(i=>entry('ask:'+i,topics[i].id,used.includes(i)?'Already asked':'Use one question',used.includes(i))).join('')+
   '<details><summary>Browse all topics</summary>'+topics.map(({id},i)=>entry('ask:'+i,id,used.includes(i)?'Already asked':'Use one question',used.includes(i))).join('')+'</details>':'')+
   used.slice().reverse().map(i=>{
    const {id,answer}=mentorAnswer(s.frameworks,i)
    return '<div class="log"><strong>'+h(id)+'</strong><p>'+h(answer)+'</p>'+btn('hear:'+i,'Replay answer','textbtn')+'</div>'
   }).join('')+hint('Answers come from a reviewed library. Use primary sources for legal or technical decisions. Do not enter sensitive information.'))
  }else return false
  return true
 }
 function act(a,v){
  const s=get(),n=+v
  if(!s)return false
  if(a==='recall'){
    cards=round(s);cursor=0
    if(cards.length)show('recall')
    return true
  }
  if(a==='recallpick'){
   const res=recallPick(s,cards[cursor],n)
   if(res){fx(res.pick===0?'good':'bad');save();show('recall')}
   return true
  }
  if(a==='recallnext'){
   if(cards[cursor]?.result){cursor++;show('recall')}
   return true
  }
  if(['profile','academy','network','records','competencies','mentor','exam','examresult','discard'].includes(a)){if(a==='mentor'){pending=[];notice='';mentorText=''}show(a);return true}
  if(a==='saveprofile'){
    for(const k of ['name','team','company'])s.profile[k]=clean(el('#profile-'+k).value)||s.profile[k]
    s.profile.pace=el('#pace').value==='daily'?'daily':'self'
    if(s.profile.pace==='self'&&s.phase==='rest')s.phase='case'
    close();render();toast('Profile saved in this browser')
  }else if(a==='study'){if(v==='applied'&&waiting(s))return true;subject=v;show('study')}
  else if(a==='beginexam'&&!s.exam){examSet(s,subject,el('#exam-focus')?.value);save();show('exam')}
  else if(a==='abandon'){s.exam=null;save();show('academy')}
  else if(a==='exampick'){
   const had=!!s.certificates[s.exam?.key],r=examPick(s,n)
   if(r){
    r.ids.forEach((id,i)=>{if(r.picks[i]!==0)flag(s,id,0,r.focus?.[0],r.frameworks)})
    const pass=r.score>=16;apply(s,{weeks:1,energy:-5,skill:pass&&!had?8:1},nice(r.key)+' practice exam',r.score+'/20');fx(pass?'win':'bad');render()}
   save();show(r?'examresult':'exam')
  }else if(a==='attend'){
   if(meet(s,n,apply)){render();show('network')}
  }else if(a==='join'){
   if(!s.memberships[v]&&Object.hasOwn(associations,v)){s.memberships[v]=s.week;apply(s,{network:4,skill:2,weeks:1},'Joined '+associations[v][0]);render();show('network')}
  }else if(a==='pdf'){
   if(downloading)return true
   const r=[...documents(s),...s.awards][n]
   if(!r)return true
   downloading=true
   createDocument(r.kind,docData(s,r)).then(bytes=>{
     const link=document.createElement('a'),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
     link.href=url;link.download='NightShiftCyber-'+r.kind+'-'+n+'.pdf';document.body.append(link);link.click();link.remove()
     setTimeout(()=>URL.revokeObjectURL(url),45000)
   }).catch(()=>{close();toast('PDF generation failed. Try a shorter profile alias.')}).finally(()=>{downloading=false})
  }else if(a==='match'){
   mentorText=el('#mentorentry').value.trim().slice(0,240);pending=suggest(mentorText)
   notice=pending.length?'Select the single topic that best matches your question.':'No confident match. Try different wording or browse topics.'
   show('mentor')
  }else if(a==='ask'||a==='hear'){
   if(a==='ask'){
    if(!askOnce(s,n))return true
    save();fx('good')
   }else if(!Object.values(s.mentoring).flat().includes(n))return true
   mentorTopic=n
   pending=[];notice='';mentorText='';show('mentorReply')
  }else return false
  return true
 }
 return {view,act,nav}
}
