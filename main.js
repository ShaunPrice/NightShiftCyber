import {opportunities} from './opportunities-ui.js'
import {subjects} from './applied.js'
import {narration} from './terminology.js'
import {sources,employerDefaults,resolve,describe,pendingFrameworks,caseDomain,studyDomain,methodName,activeMethod,activeStandards} from './frameworks.js'
import {chooser,describeDraft,selection,syncChooser,reference,boardPrompt} from './framework-ui.js'
import {getActor} from './people.js'
import {flag,due} from './learning.js'
import {parseSave,seal,openBackup} from './storage.js'
import {officeUI,recordAwards,clean} from './office.js'
import {firms,enrich,shortlist,task,assessTask,advanceTask,assignment,restDue,specialism} from './season.js'
import {speakerMap} from './speakers.js'
import {TowerControl,Volume2,AudioLines,Settings,Maximize,Minimize,MapPin,Clock3,Monitor,Radar,Route,Network,Users,BookOpen,ShieldCheck,Check,Cpu,X,CircleCheck,FileSearch,BriefcaseBusiness,ShieldHalf,Mic,Headphones,Globe,Server,Boxes,BatteryCharging,CalendarDays,Landmark,LayoutGrid,BadgeCheck,UserRound,RotateCcw,Lock,Activity,GraduationCap,Minus,Plus,TriangleAlert,ListChecks,Layers,Radio,Award,BrainCircuit,BookOpenText,ChartNoAxesCombined,VolumeX,Pause,Play,Eye,EyeOff,History,Save,Briefcase,Info,ChevronLeft,MousePointer2,RefreshCw,SlidersHorizontal} from 'lucide'
import {options,wake,volume,fx,stopVoice,voice,syncVoice,awaitingGesture} from './sound.js'
import {legacyChoice,afterAssignment,apply,paths,levels,fields,ranks,stats,activities,activityBlock,checkLab,role,key,index,current,clip,fresh,effectsText,eventDelta,followUp,activity,assess,decide,proceed,blockers,promote,transferCost,transfer,employerName,externalMove,newJobAfterEvent} from './game.js'
import {createRoom} from './scene.js'

const el=q=>document.querySelector(q), header=el('#top'),main=el('#main'),footer=el('#foot'),dlg=el('#dialog'),root=document.body,roomEl=el('#room')
const h=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=i=>String(i).padStart(2,'0')
const pathIcons={...Object.fromEntries(Object.keys(firms).map(k=>[k,Landmark])),mssp:TowerControl,soc:Radar,test:ShieldCheck,design:Layers,arch:Boxes,enterprise:Network,audit:FileSearch,ciso:BriefcaseBusiness}
const statIcons={trust:ShieldCheck,energy:BatteryCharging,network:Users,skill:GraduationCap}
const reader={applied:0,cism:0,cissp:4,cisp:2,sabsa:5}
const questionClip=id=>id.includes(':')?id.replace(':','-'):'q-'+id
function actorFor(file,name=''){
 if(file==='welcome'||file==='pathway')return 0
 if(file?.startsWith('q-call-'))return 1
 if(file.startsWith('q-'))return reader[file.split('-')[1]]??0
 return getActor(name,cam===5,speakerMap[file])
}
const portrait=id=>'<div class="portrait" data-portrait="'+id+'" aria-hidden="true"></div>'
function faces(){
 for(const face of document.querySelectorAll('[data-portrait]')){
  const i=+face.dataset.portrait
  face.style.backgroundImage='url("'+(window.nightShiftCyberFaces?.[i]||'presenters/'+i+'.webp')+'")'
 }
}
let dialogFile='',teamReady=false
// Keep earlier careers on the same origin readable after the rename.
const code='nightshift-save-v1'
function load(){
 try{return parseSave(localStorage.getItem(code))}catch{return null}
}
let career=load(),sim=null,state=career,page=state?'play':'level',rank=0,path='soc',panel='',cam=0,room,roomFailed=false,wide=false,alertTimer,workingSave=true,pickLevel=1,pickPath='soc',pickStep=0,labValue=[],records=[],dial='',focusReturn,switchPath
const icon=(i,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+i.map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const btn=(act,inside,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+inside+'</button>'
const tool=(action,i,label,attrs='')=>btn(action,icon(i),'tool','title="'+label+'" aria-label="'+label+'" '+attrs)
const CTA=(act,label,disabled=false)=>btn(act,'<span>'+label+'</span>','primary',disabled?'disabled':'')
const radio=(on)=>'<span class="radio">'+(on?icon(Check,14):'')+'</span>'
const label=t=>'<div class="kicker"><i></i>'+t+'</div>'
const hint=t=>'<div class="hint">'+t+'</div>'
const chip=(a,i,t,v=false)=>btn(a,icon(i,17)+'<span>'+t+'</span>','chip'+(v?' on':''),'aria-label="'+t+'" aria-pressed="'+v+'"')
const head=(name,text='')=>'<h1 tabindex="-1">'+h(name)+'</h1>'+(text?'<p class="sub">'+text+'</p>':'')
const keycap=t=>'<kbd>'+t+'</kbd>'
const voiceBtn=()=>btn('voice',icon(AudioLines,19)+'<span>Play voice</span>','voice','data-voice aria-label="Play voice"')
function interview(id,title,q){
 return '<div class="interview">'+portrait(q?.from?actorFor(q.context.file,q.from):actorFor(questionClip(id)))+'<div><div class="interview-title">'+h(title)+'</div>'+voiceBtn()+'</div></div>'
}
const roleTxt=()=>'<span class="mono amber">LV '+pad(state.level)+'</span> '+h(role(state))
const careerBlock=()=>!state||!!sim||!!state.application||state.feedback||!['case','review','won'].includes(state.phase)||state.holds.freeze>state.week
function chevron(i){
 return '<svg viewBox="0 0 40 42" width="38" height="40" class="rankicon" aria-hidden="true" fill="currentColor">'+(i===3?'<path d="M20 1l2.2 4.5 5 .7-3.6 3.4.9 5L20 12.1l-4.5 2.5.9-5-3.6-3.4 5-.7Z"/>':'')+Array.from({length:Math.min(i+1,3)},(_,n)=>'<path transform="translate(0 '+((i===3?16:14-Math.min(i,2)*4.6)+n*(i===3?7.4:9.2))+')" d="M5 0l15 7 15-7v6l-15 7L5 6Z"/>').join('')+'</svg>'
}
function save(){
 if(!career||sim)return
 recordAwards(career)
 try{localStorage.setItem(code,JSON.stringify(career));workingSave=true}catch{workingSave=false}
}
function toast(text){
 const t=el('#toast');t.textContent=text;t.classList.add('show')
 clearTimeout(alertTimer);alertTimer=setTimeout(()=>t.classList.remove('show'),3400)
}
function toolbar(){
 const playing=page==='play'
 header.innerHTML='<div class="brand"><img src="mark.svg" alt=""><strong aria-label="NightShiftCyber">Night<span>Shift</span>Cyber</strong><b>Cyber Defence<br>Simulator</b></div>'+
 '<div class="tools">'+(playing?(sim?btn('return',icon(RotateCcw,17)+'<span>Exit practice</span>','flat amber','aria-label="Exit practice"'):btn('mentor',icon(BrainCircuit,18)+'<span>Mentor</span>','flat','aria-label="Mentor"')+btn('career',icon(Briefcase,17)+'<span>Career</span>','flat','aria-label="Career"')):'')+
 tool('sound',options.sound?Volume2:VolumeX,options.sound?'Mute sound':'Enable sound')+
 tool('settings',Settings,'Settings')+(document.fullscreenEnabled?tool('fullscreen',document.fullscreenElement?Minimize:Maximize,'Toggle fullscreen'):'')+'</div>'
}
let draft=employerDefaults()
const awaitingBoard=s=>s&&!sim&&pendingFrameworks(s)
let group='internal'
const groups={internal:'In-house',consult:'Consulting',service:'MSSP'}
const membership=k=>Object.hasOwn(firms,k)?'consult':k==='mssp'?'service':'internal'
function setup(){
 const first=page==='level'
 const setupStep='<div class="setup-step"><i></i><span>Career setup</span><b></b> <em>0'+(first?'1':'2')+' <small>/ 02</small></em></div>'
 let text='',actions=''
 if(first){
  text=head('Select your level','How experienced are you in cyber security?')+
   '<div class="options" role="group" aria-label="Experience level">'+ranks.map(([name,desc],i)=>btn('rank:'+i,chevron(i)+'<span class="details"><strong>'+name+'</strong><small>'+desc+'</small></span>'+radio(i===rank),'option'+(i===rank?' selected':''),'aria-pressed="'+(i===rank)+'"')).join('')+'</div>'
  actions=CTA('continue','Continue')
 }else{
  text=head('Choose your path','Start at level '+pad(ranks[rank][2])+' · '+levels[ranks[rank][2]-1]+'. You can switch paths later.')+
   '<div class="route-tabs">'+Object.entries(groups).map(([k,t])=>btn('sector:'+k,t,'route-tab '+(group===k?'active':''),'aria-pressed="'+(group===k)+'"')).join('')+'</div>'+
   (group==='service'?'<p class="sector-info">Work in a managed security service provider. Balance concurrent incident queues, service commitments, customer data boundaries and overnight cover.</p>':'')+
   '<div class="options paths" role="group" aria-label="Career path">'+Object.entries(paths).filter(([k])=>membership(k)===group).map(([k,[title,desc]])=>btn('path:'+k,icon(pathIcons[k],23)+'<span class="details"><strong>'+title+'</strong><small>'+desc+'</small></span>'+radio(path===k),'option'+(path===k?' selected':''),'aria-pressed="'+(path===k)+'"')).join('')+'</div>'
  actions='<div class="actions">'+btn('back','Back','secondary')+CTA('start','Start career')+'</div>'
 }
 const guide='<aside class="guide-call">'+portrait(0)+'<div><small>'+icon(Headphones,15)+' Shift lead</small><p>'+(first?'Welcome to NightShiftCyber':'Choose your team')+'</p>'+voiceBtn()+'</div></aside>'
 main.innerHTML=guide+'<section class="setup '+(first?'':'choose')+'">'+setupStep+text+actions+'</section>'
 footer.innerHTML='<div class="shortcuts">'+keycap(first?'1 – 4':group==='internal'?'1 – 7':group==='consult'?'1 – 6':'1')+' Select <b></b>'+keycap('Enter')+(first?' Continue':' Start')+'</div><div class="location">'+icon(MapPin,15)+' Sydney, AU <b></b><time></time></div>'
 tick();faces();syncVoice()
}
const clock=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'})
function tick(){const t=el('time');if(t)t.textContent=clock.format(new Date())}
setInterval(tick,1000)
const atLab=()=>state?.step===3&&!state.application&&state.phase==='case'
function updateTerminal(){
 if(!room)return
 if(!atLab()){room.setTerminal(null);return}
 const l=state.level,c=current(state)
 const totals=l===5?labValue.reduce((a,b)=>a+b,0):l===6?labValue.reduce((a,b)=>a+c.cost[b],0):0
 room.setTerminal({level:l,items:c.items,values:labValue,records,dial,totals,feedback:state.feedback?(state.feedback.ok?'CLEARED':'REVIEW'):''},a=>{
   if(atLab()&&!state.feedback&&!dlg.open)action(a)
 })
}
function speakerInfo(){
 if(!state)return {actor:0,name:'Shift lead'}
 const s=state,isTask=s.phase==='assignment',c=isTask?task(s):current(s)
 const file=isTask?questionClip(c.id):clip(s),name=c?.from||c?.topic||'Team lead'
 return {actor:actorFor(file,name),name}
}
function cameraFeed(){
 const show=!room||cam<4||!teamReady
 root.classList.toggle('need-feed',show)
}
function person(talking=false,viseme){
 if(!state||!room)return
 const s=state,{actor,name}=speakerInfo()
 room.setPeople({actor,speaker:name,level:s.level,talking,viseme,mode:s.feedback&&!s.feedback.ok?'alert':s.phase==='event'?'rest':s.market,
  ready:ok=>{teamReady=ok;cameraFeed()}})
}
document.addEventListener('briefing',e=>{
 const {talking,viseme,phase,file}=e.detail
 if(!dlg.open&&!atLab())person(talking,viseme)
 if(phase==='failed'&&!dlg.open)toast('Audio unavailable. Select Retry audio to try again.')
 if(file?.startsWith('q-call-')||atLab()){
  const face=el('.lab-voice .portrait')
  if(face){face.dataset.portrait=file?.startsWith('q-call-')?'1':speakerInfo().actor;faces()}
 }
})
function hostView(){
 const s=state
 if(atLab())return 3
 if(s.phase==='rest')return 0
 if(s.phase==='assignment')return s.level>=5?5:4
 if(s.phase==='review'||s.phase==='won'||s.level>=5)return 5
 if(s.phase==='event')return 4
 return s.step===1?5:4
}
function animateRoom(){
 if(!room&&!roomFailed){
  try{
    if(!window.WebGL2RenderingContext||!document.createElement('canvas').getContext('webgl2'))throw Error('no webgl2')
    room=createRoom(roomEl);roomEl.classList.add('ready')
  }catch(e){roomFailed=true;console.warn('3D unavailable. Using Sydney background.',e)}
 }
 if(!room)return
 let s=state,mode=s.feedback?s.feedback.ok?'clear':'alert':s.phase==='event'?'rest':s.phase==='case'?'work':'clear'
 if(s.market==='Attack surge'&&!s.feedback)mode='alert'
 room.setMode(mode,s.level,paths[s.path][0].toUpperCase().slice(0,21))
 if(atLab()&&cam===0)cam=3
 if(!atLab()&&cam===3)cam=0
 person()
 updateTerminal()
 room.view(cam)
 room.pause(!options.motion||document.hidden||dlg.open)
 cameraFeed()
}
function changeView(i){
 cam=i
 if(room){room.view(cam);if(!options.motion)room.pause(true)}
 cameraFeed()
 const box=el('.views');if(box)box.innerHTML=cameras()
}
function cameras(){
 if(!room)return ''
 return [Monitor,Globe,Server,null,Users,Landmark].map((v,i)=>{if(!v)return '';const id=atLab()&&i===0?3:i;return chip('view:'+id,v,[atLab()?'Lab':'Desk','Globe','Servers','','Team','Board'][i],cam===id)}).join('')+tool('wide',wide?EyeOff:Eye,wide?'Return to decisions':'Explore the room')
}
const statbar=s=>Object.keys(statIcons).map(k=>'<div class="stat '+(s[k]<25&&['trust','energy'].includes(k)?'warn':'')+'">'+icon(statIcons[k],18)+'<div>'+stats[k]+' <b>'+h(s[k])+'</b><div class="meter"><i style="width:'+h(s[k])+'%"></i></div></div></div>').join('')
function hud(){
 const s=state
 const feed=!atLab()&&['assignment','event','case'].includes(s.phase)&&!s.feedback&&!s.assignment?.result?'<div class="field-feed">'+portrait(speakerInfo().actor)+'</div>':''
 return feed+'<aside class="hud"><div class="hud-top"><span>'+icon(CalendarDays,17)+' Week '+pad(s.week)+'</span><span>'+icon(Activity,17)+h(s.market)+'</span></div><div class="views">'+cameras()+'</div></aside>'
}
function statusLine(){
 const s=state,done=['review','won'].includes(s.phase)
 return '<div class="job"><div>'+roleTxt()+'</div>'+btn('override',sim?'Change practice':'Level override','link')+'</div><div class="progress">'+fields.map((f,i)=>'<div class="'+(done||(!sim&&i<s.step)||(i===s.step&&(s.phase==='event'||s.feedback?.ok))?'done':s.step===i?'now':'')+'"><i></i>'+f+'</div>').join('')+'</div>'
}
const links=sources=>(sources||[]).filter(([,url])=>/^https:\/\//.test(url)).map(([t,url])=>'<a href="'+h(url)+'" rel="noopener noreferrer" referrerpolicy="no-referrer" target="_blank">'+h(t)+'</a>').join('')
const stem=c=>'<div class="fw-stem">'+h(c.title)+' · '+h(c.design?c.record.split(' · ').at(-1):c.record)+'</div>'
const responseLabel=(i,text,exam=false)=>'aria-label="'+h((exam?String.fromCharCode(65+i):i+1)+' · '+text)+'"'
const applicationNote=(c,d)=>'<div class="fw-note-inline"><b>'+h(c.title)+' · CISSP D'+d+'</b>'+h(c.why)+'</div>'
const opportunitiesUI=opportunities({get:()=>sim?null:state,modal,show,close,btn,CTA,h,hint,label,render,save,toast,interview,speakDialog,stem,icon,Mic,links})
const office=officeUI({el,h,btn,CTA,entry:(...args)=>entry(...args),modal,show,close,save,render,toast,fx,label,hint,get:()=>sim?null:state,links,interview,speakDialog,stem,responseLabel,applicationNote})
function projectUI(){
 const s=state,a=s.assignment,q=task(s),res=a.result
 const source=q.sources?'<div class="resource">'+links(q.sources)+'<small>Training reference</small></div>':''
 const total=a.ids.length
 const markers=Array.from({length:total},(_,i)=>'<i class="'+(i<a.pos||i===a.pos&&res?.chosen===0?'solved':i===a.pos?'this':'')+'"></i>').join('')
 const row='<div class="speaker"><span>'+h(q.tag)+' · '+(a.pos+1)+' / '+total+'</span>'+(!res?voiceBtn():'')+'</div><div class="markers" aria-hidden="true">'+markers+'</div>'
 if(res){
   const good=res.chosen===0
   const last=good&&a.pos===total-1,improved=good&&a.retried
   const note=last?(a.misses?'You worked through all decisions. Revisit any corrections in Recall.':'All correct on the first try. Next, weigh a workplace decision.'):(improved?'You corrected this decision. Try it from memory in a later shift.':good?'You have cleared '+(a.pos+1)+' of '+total+' decisions.':'Use the feedback to make another choice. You keep the decisions you’ve cleared.')
   return row+head(last?'Assignment complete':improved?'Correction made':good?'Correct':'Review the evidence')+'<p class="answer">'+h(q.options[res.chosen][0])+'</p><p class="brief">'+h(q.options[res.chosen][1])+'</p>'+applicationNote(q.context,studyDomain(q))+source+(sim?'':hint(note))+CTA('tasknext',good?a.pos===total-1?'Finish assignment':'Next question':'Retry question')
 }
 return row+head(q.title)+'<p class="brief">'+h(q.brief)+'</p>'+(q.evidence?'<div class="evidence">'+h(q.evidence)+'</div>':'')+source+stem(q.context)+'<div class="responses">'+a.orders[a.pos].map((j,i)=>btn('taskpick:'+i,keycap(i+1)+'<span>'+h(q.options[j][0])+'</span>','response',responseLabel(i,q.options[j][0]))).join('')+'</div>'
}
function reviewInvite(s){
 const count=due(s).length
 return !sim&&count?btn('recall',icon(BrainCircuit,17)+'Recall · '+Math.min(3,count)+' to revisit','recall-btn'):''
}
function offDuty(){
 const s=state
 return label('Shift complete')+head('Off duty')+'<p class="brief">Your next shift opens at local midnight. Your progress is saved. You can study for qualifications, meet colleagues or download your latest records.</p>'+reviewInvite(s)+office.nav()+hint('Switch to self-paced in Profile to continue immediately.')+CTA('profile','Manage profile')
}
function frameworkLine(s){
 if(!['case','assignment'].includes(s.phase)||awaitingBoard(s))return ''
 const q=s.phase==='assignment'?task(s):null
 const d=q?studyDomain(q):caseDomain(clip(s)),f=s.frameworks
 const focus=activeStandards(f).map(k=>subjects[k]).join(' + ')||'Foundations'
 return btn('frameworkGuide',icon(BookOpen,15)+'<span>'+focus+' · '+methodName(activeMethod(f))+' · CISSP D'+d+'</span>'+icon(ChevronLeft,14),'fw-line')
}
function desk(){
 const s=state,isEvent=s.phase==='event',isLab=!isEvent&&s.step===3,c=current(s)
 let body=''
 if(s.application&&!sim)body=label('Job application')+head(s.application.employer.name)+hint('Your shift is saved. Finish the application or withdraw to resume work.')+CTA('interview',s.application.status==='interview'?'Resume interview':'View hiring decision')
 else if(s.needsFrameworks&&!sim)body=label('Career update')+head('Choose your frameworks')+hint('Your saved shift and exams are intact. Set your organisation’s approach once to continue.')+CTA('frameworks','Choose frameworks')
 else if(awaitingBoard(s))body=label('Board decision')+head('Set the direction')+'<p class="brief">You now own the decision you deferred at the start. Confirm a lasting approach for your organisation.</p>'+hint(describe(s.frameworks))+CTA('mandate','Review board decision')
 else if(s.phase==='assignment')body=projectUI()
 else if(s.phase==='rest')body=offDuty()
 else if(s.phase==='review'||s.phase==='won')body=review()
 else if(s.feedback)body=feedback(c)
 else{
   if(!s.order.length&&!isLab&&!isEvent){s.order=[0,1,2];for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[s.order[i],s.order[j]]=[s.order[j],s.order[i]]}}
   const sender=isLab?'Meridian · Training room':c.from
   body=(isLab?'<div class="lab-voice">'+portrait(speakerInfo().actor)+'<div>':'')+
   '<div class="speaker"><span>'+icon(isLab?Cpu:isEvent?UserRound:Headphones,17)+h(sender)+'</span>'+voiceBtn()+'</div>'+
   head(c.title)+(isLab?'</div></div>':'')+'<p class="brief">'+h(c.brief)+'</p>'
   if(isLab)body+=stem(c.context)+'<div id="lab">'+labUI()+'</div>'
   else{
    if(isEvent&&followUp(s))body+='<div class="evidence">'+icon(History,18)+h(followUp(s)[0])+'</div>'
    if(!isEvent)body+='<div class="evidence">'+icon(FileSearch,19)+'<div><b>Evidence</b>'+h(c.evidence)+'</div></div>'
    body+=(c.context?stem(c.context):'')+'<div class="responses">'+(isEvent?c.choices.map((_,i)=>i):s.order).map((a,i)=>{
      const item=(isEvent?c.choices:c.options)[a]
      return btn('respond:'+i,keycap(i+1)+'<span>'+h(item[0])+(isEvent?'<small>'+effectsText(eventDelta(s,i))+'</small>':'')+'</span>','response',isEvent?'':responseLabel(i,item[0]))
    }).join('')+'</div>'
   }
 }
 if(!sim&&!s.application&&!awaitingBoard(s)&&s.phase==='case'&&!s.feedback&&!isLab)body+=reviewInvite(s)
 main.innerHTML='<section class="station '+(s.phase==='assignment'?'project':'')+'">'+statusLine()+(!sim&&!s.application&&!s.needsFrameworks&&!awaitingBoard(s)?opportunitiesUI.notice(s):'')+(s.application?'':frameworkLine(s))+'<article class="decision">'+body+'</article></section>'+hud()
 footer.innerHTML='<div class="stats">'+statbar(s)+'</div><div class="foot-actions">'+(sim?'<span class="mono amber">Practice only</span>':btn('academy',icon(Award,17)+' Exams','flat')+btn('plan',icon(GraduationCap,18)+' Development','flat')+btn('journal',icon(History,18)+' Log','flat'))+'</div>'
}
// A player may resume the feedback screen from an older release.
function activeFeedback(s,c){
 const f=s.feedback
 const index=s.phase==='event'?s.decisions[c.id]:s.step===3?null:legacyChoice(s,f.choice)
 const answer=(c.options||c.choices)?.[index]
 return answer?{...f,choice:answer[0],why:answer[1]}:f
}
function feedback(c){
 const s=state,event=s.phase==='event'
 const f=activeFeedback(s,c)
 return '<div class="verdict '+(f.ok?'':'wrong')+'">'+icon(f.ok?CircleCheck:TriangleAlert,29)+' '+(event?'Decision made':f.ok?'Challenge passed':'Try again')+'</div>'+head(c.title)+'<p class="answer">'+h(f.choice)+'</p><p class="brief">'+h(f.why)+'</p>'+(f.consequence?'<div class="evidence">'+icon(Clock3,19)+h(f.consequence)+'</div>':'')+
 (c.context?applicationNote(c.context,caseDomain(clip(s))):'')+'<div class="delta">'+(sim?'Practice · Career unchanged':h(f.delta))+'</div>'+CTA('proceed',sim?(f.ok?'Choose another challenge':'Retry challenge'):!f.ok?'Retry challenge':event?(newJobAfterEvent(s)?'Apply for the role':s.step===3?'Performance review':'Back to work'):s.step===3&&![3,5].includes(s.level)?'Performance review':'Continue')
}
function review(){
 const s=state,won=s.phase==='won',issue=blockers(s)[0],last=s.level===6,f=shortlist(s)
 const next=last?paths[s.path][0]:role({...s,level:s.level+1})
 const title=won?'Career complete':issue?'Review on hold':last?'Final review':f.need?'Exam required':!f.pass?'Competitive opening':'Promotion panel'
 const copy=won?'You’ve reached '+role(s)+'. Download your records or explore another career.':issue?'You cleared the level. The panel has identified a condition to address before appointment.':last?'Sign off your final review as '+role(s)+'.':f.need?'This vacancy requires the '+f.cert.toUpperCase()+' practice exam. Your passed work is saved. A pass puts you on the shortlist.':f.pass?'You qualify for '+next+'. Apply now or build connections first. If another candidate wins, you’ll complete a five-week rotation.':'Another candidate has stronger backing for '+next+'. Build relationships or take a five-week rotation and reapply.'
 const numbers=last?[[s.earned.length,'Levels'],[s.clean,'First tries'],[s.week,'Weeks']]:[[f.skill,'Competence'],[f.relation,'Connections'],[f.paper,'Credentials']]
 return '<div class="verdict">'+icon(Award,27)+'Level '+pad(s.level)+' complete</div>'+head(title)+'<p class="brief">'+h(copy)+'</p><div class="summary">'+numbers.map(([n,t])=>'<div><b>'+n+'</b>'+t+'</div>').join('')+'</div>'+
 (!last?hint('Panel score '+f.score+' / '+f.target+' needed'+(f.rounds?' · Includes experience from '+f.rounds+' rotations':'')):'')+
 (!last&&f.pass&&!issue?hint('Promotion chance '+f.chance+'% · Social events +'+f.socialBonus+' points · Presentations +'+f.talkBonus+' points'):'')+
 (issue&&!won?'<p class="answer">'+h(issue[0])+'<br>'+h(effectsText(issue[1]))+'</p>':'')+
 CTA(won?'transfer':!issue&&!last&&f.need?'study:'+f.cert:'promote',won?'Change role or employer':issue?'Resolve requirement':last?'Complete career':f.need?'Open '+f.cert.toUpperCase()+' exam':f.pass?'Apply for promotion':'Take rotation')+office.nav()
}
function labUI(){
 const l=state.level,c=current(state),v=labValue
 let result='<p class="labhint">'+h(c.hint)+'</p>',enabled=false
 if(l===1){
   result+=c.items.map(([a,b],i)=>btn('record:'+i,icon(records.includes(i)?BookOpen:BookOpenText,17)+'<span>'+h(a)+(records.includes(i)?'<small>'+h(b)+'</small>':'')+'</span>','response record')).join('')+
   '<label class="ext">Extension<input id="dial" placeholder="– – –" inputmode="numeric" maxlength="3" autocomplete="off" value="'+dial+'"></label>'
   enabled=records.length===2&&dial.length===3
 }else if(l===5){
   let used=v.reduce((a,b)=>a+b,0)
   result+='<div class="budget">'+used+' / 6 positions</div>'+c.items.map((t,i)=>'<div class="counter">'+h(t)+'<span>'+btn('minus:'+i,icon(Minus,15),'tool','aria-label="Remove '+h(t)+'" '+(!v[i]?'disabled':''))+'<b>'+v[i]+'</b>'+btn('plus:'+i,icon(Plus,15),'tool','aria-label="Add '+h(t)+'" '+(used===6?'disabled':''))+'</span></div>').join('')
   enabled=used===6
 }else{
   if(l===6){const sum=v.reduce((a,b)=>a+c.cost[b],0);result+='<div class="budget '+(sum>90?'warn':'')+'">$'+sum+'k / $90k</div>'}
   result+=c.items.map((item,i)=>btn('lab:'+i,'<b>'+(v.includes(i)?l===3?v.indexOf(i)+1:icon(Check,16):'')+'</b>'+h(item),'tickline '+(v.includes(i)?'lit':''),'aria-pressed="'+v.includes(i)+'"')).join('')
   enabled=l===2?v.length===2:l===3?v.length===4:v.length>0
 }
 return result+'<div class="actions labactions">'+btn('resetlab','Reset','secondary')+CTA('submitlab',l===1?'Verify contact':'Submit',!enabled)+'</div>'
}
function speakDialog(c){
 dialogFile=narration(c)
 faces();syncVoice();narrate()
}
function modal(name,body){
 openPanel('<div class="modal-top"><h2 id="dlg-title">'+h(name)+'</h2>'+tool('close',X,'Close')+'</div><div class="modal-body">'+body+'</div>')
}
function openPanel(content){
 stopVoice();dialogFile=''
 dlg.innerHTML=content
 dlg.scrollTop=0
 room?.pause(true)
 if(!dlg.open){focusReturn=document.activeElement;dlg.showModal()}
}
function close(){
 stopVoice();dialogFile=''
 pendingRestore=null
 panel=''
 if(dlg.open)dlg.close()
 dlg.replaceChildren()
 room?.pause(document.hidden||!options.motion||page!=='play')
 syncVoice()
 if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true})
}
const entry=(act,name,desc,disabled=false)=>btn(act,'<div><strong>'+h(name)+'</strong><small>'+h(desc)+'</small></div>'+(disabled?icon(Lock,17):''),'menuitem',disabled?'disabled':'')
function show(which){
 panel=which
 const s=state
 if(which==='frameworkGuide'){
   const q=s.phase==='assignment'?task(s):null
   modal('Decision guide',reference(s.frameworks,q?studyDomain(q):caseDomain(clip(s)),q?.subject,links,q?.context||current(s).context)+btn('frameworks','Organisation standards','textbtn')+(sim?'':btn('competencies','CISSP & competencies','textbtn')))
   return
 }
 if(which==='frameworks'||which==='mandate'){
   const f=s?.needsFrameworks?employerDefaults():s?.frameworks||draft,board=which==='mandate'
   if(s&&!s.needsFrameworks&&(!board||!awaitingBoard(s))){
    modal('Standards & architecture',label(h(s.profile.company))+hint('Promotions and internal transfers keep these settings. To choose again, join another company under Career → Change role or employer, or start a new game.')+
      (awaitingBoard(s)?CTA('mandate','Review board decision'):'')+reference(f,null,null,links))
    return
   }
   modal(board?'Board decision':'Standards & architecture',
    (board?boardPrompt(f):hint((s?'Choose once · ':'Initial choices · ')+describeDraft(f)))+
    chooser(f,board)+
    (board?'':hint('Random choices are drawn once. The level 5 option defers the choice until leadership.'))+
    CTA('setFrameworks',board?'Approve approach':'Save choices')+
    '<details class="fw-read"><summary>Compare frameworks</summary>'+reference({standards:['csf','iso','rmf','aims','eight','ism','safe','togaf','local'],method:'sabsa'},null,null,links)+'</details>')
   syncChooser();return
 }
 if(opportunitiesUI.view(which))return
 if(office.view(which))return
 if(which==='backup'||which==='restore'){
   const restoring=which==='restore'
   const content=hint(restoring?'Select your own encrypted campaign. Restoring replaces the current career after confirmation.':'Use a unique passphrase of at least 12 characters. Store it separately. There is no recovery service.')+
    (restoring?'<label class="field">Backup file<input type="file" accept=".nsave" id="backup-file"></label>':'')+
    '<label class="field">Passphrase<input type="password" autocomplete="off" minlength="12" maxlength="128" id="phrase"></label>'+
    (!restoring?'<label class="field">Repeat passphrase<input type="password" autocomplete="off" maxlength="128" id="repeat"></label>':'')+
    '<p id="backup-status" role="alert"></p>'+CTA(restoring?'decrypt':'encrypt',restoring?'Check backup':'Download backup')
   modal(restoring?'Restore progress':'Encrypted backup',crypto.subtle?content:hint('Use an up-to-date browser with a secure connection for backups.'))
 }else if(which==='settings'){
  modal('Settings',Object.entries({sound:'All sound',speech:'Read questions aloud',effects:'Interface and feedback sounds',motion:'Character and scene motion'}).map(([k,t])=>btn('toggle:'+k,t+'<i></i>','switch','role="switch" aria-checked="'+options[k]+'"')).join('')+
  entry('frameworks','Standards & architecture',s?.needsFrameworks?'Choose your approach':s?describe(s.frameworks):describeDraft(draft))+
  (career&&!sim?entry('backup','Back up progress','Create a password-protected campaign file'):'')+entry('restore','Restore progress','Open a saved campaign on this device')+
  entry('guide','Field guide','Rules, controls and training sources')+
  entry('override','Level override','Practise any level without affecting your career')+
  (career?entry('new','New career','Start again from experience selection'):'')+
  hint((workingSave?'Progress saves in this browser.':'Browser storage unavailable. Progress is temporary.')+' Select the voice button to replay a question. If your browser blocks autoplay, choose Start with sound or use the voice button.'))
 }else if(which==='new'){
  modal('Start again?', '<p>Your current career and its activity log will be cleared from this browser.</p><div class="actions">'+btn('close','Cancel','secondary')+CTA('erase','Clear career')+'</div>')
 }else if(which==='guide'){
  modal('Field guide','<p>The game follows fictional employees, clients and service providers in Sydney. Complete three shifts, their six-question assignments and one practical exercise per level. Level 6 uses Australian company and cyber law, plus cloud documentation for technical careers. Examine each clue, then choose a response. A missed decision costs time and requires another attempt.</p>'+
   '<p>Workplace and life choices have trade-offs. Use Development to build skills, make connections or recover energy. Your promotion panel considers competence, relationships and team trust. The level 3 vacancy requires a path qualification. Other appointments are competitive and can be earned through experience. Skill needs rise after automation. A freeze can delay moves. The mentor accepts one question per topic and three per level, across all paths. Choose a topic before submitting.</p>'+
   '<p>The first two levels are shared. Switching specialities later begins at level 3 or resumes a saved post. Use Level override for unscored practice at any level.</p>'+
   '<p>Drag the 3D view to look around. In practical exercises, select items directly on the 3D monitor or use the case panel. Use number keys to choose, Enter to continue and Esc to close a window. Progress stays on this browser. Events include bereavement, illness and job loss.</p>'+
   '<h3>Training references</h3><p>Scenarios and workplace rules are fictional. Follow your organisation’s incident plan in real situations.</p>'+
   '<p>Open the blue study guide above a decision for your organisation’s terminology. CISSP D1 to D8 are study domains. Internal moves keep the same standards. Changing employers takes a five-question interview and a competitive draw. Look for calls for papers under Network. Social events and conference talks improve promotion chances. See Exams for your competency targets.</p>'+
   links(activeStandards(s?.frameworks||draft).map(k=>sources[k]))+
   [['ASD · Business email compromise','https://www.cyber.gov.au/publication/protecting-against-business-email-compromise'],['ASD · AI data security','https://www.cyber.gov.au/publication/ai-data-security'],['ASD · Securing AI testing environments','https://www.cyber.gov.au/publication/securing-ai-testing-environments'],['OWASP · Excessive agency','https://genai.owasp.org/llmrisk/llm062025-excessive-agency/']].map(([t,url])=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+t+'</a>').join('')+
   hint('Original scenarios with synthetic voices generated using Kokoro. Built with Three.js, Lucide and Barlow.'))
 }else if(which==='career'){
  const holds=Object.entries({travel:'Conference travel',talk:'Public speaking',freeze:'Hiring and promotion'}).filter(([k])=>s.holds[k]>s.week).map(([k,v])=>v+' paused until week '+Number(s.holds[k])+'.')
  modal('Career record',office.nav()+entry('competencies','CISSP & competencies',describe(s.frameworks))+label(h(s.profile.company)+' · '+paths[s.path][0])+'<h3>'+h(role(s))+'</h3>'+hint('Week '+h(s.week)+' · '+s.market+(s.ai?' · AI triage':'')+(s.offshore?' · Offshore nights':''))+
   '<div class="ladder">'+levels.map((t,i)=>{
    const passed=s.earned.includes((i<2?'core':s.path)+'-'+(i+1))
    return '<div class="'+(s.level===i+1?'amber':'')+'">'+pad(i+1)+' <b>'+h(i<2?t:paths[s.path][i])+'</b> '+(passed?icon(CircleCheck,17):s.level===i+1?'Current':i+1<s.level?'Placement':icon(Lock,15))+'</div>'
   }).join('')+'</div>'+
   (holds.length?'<p class="amber">'+holds.join(' ')+'</p>':'')+
   hint('Level 3 requires '+specialism(s.path).toUpperCase()+' for promotion. Other levels consider skills, friendship and sponsorship.')+entry('transfer','Change role or employer',s.holds.freeze>s.week?'Moves frozen until week '+Number(s.holds.freeze):s.feedback||!['case','review','won'].includes(s.phase)?'Finish the shift before moving':'Transfer internally or interview for a new company',careerBlock())+
   entry('plan','Development','Training, networking, conferences and time off')+entry('override','Level override','Explore any challenge in practice mode')+entry('journal','Career log',s.history.length+' entries · '+(workingSave?'Saved locally':'Session only')))
 }else if(which==='plan'){
  modal('Development',office.nav()+'<div class="stats">'+statbar(s)+'</div>'+hint((2-s.plans)+' optional activities left this level. Leave is always available when you need it.')+
   entry('papers','Conference papers','Calls for papers, committee decisions and approved talks')+
   activities.filter(([id])=>id!=='present').map(([id,t,d,e])=>{let block=activityBlock(s,id);return entry('train:'+id,t,block||d+' '+effectsText(e),!!block)}).join(''))
 }else if(which==='journal'){
  modal('Career log',s.history.length?s.history.map(e=>'<div class="log"><span class="mono">Week '+h(e.week)+' · LV '+pad(e.level)+'</span><strong>'+h(e.what)+'</strong><p>'+h(e.notes)+'</p><small>'+h(e.delta)+'</small></div>').join(''):'<p>Your first decision will appear here.</p>')
 }else if(which==='transfer'){
  modal('Change role or employer',hint('Current employer · '+h(s.profile.company))+
    entry('move:'+s.path,'New employer, same role',paths[s.path][0]+' · '+transferCost(s,s.path,true)+' weeks · Keep your level and shift',careerBlock())+
    label('Switch career path')+hint('Cross-training costs 4 energy. Your network can shorten the delay. Saved roles and qualifications stay with you.')+
    Object.entries(paths).filter(([p])=>p!==s.path).map(([p,a])=>{
      const l=s.level<3?s.level:s.bookmarks[p]?.level||3
      const move=externalMove(s.path,p)?'New employer':'Internal or new employer'
      return entry('move:'+p,a[0],move+' · Level '+l+' · '+transferCost(s,p)+' weeks'+(s.bookmarks[p]?' · Resume saved role':''),careerBlock())
    }).join(''))
 }else if(which==='confirm'||which==='join'){
  const job=which==='join',p=job?s.path:switchPath
  const external=job||externalMove(s.path,p)
  const company=employerName(s,p)
  modal(external?'Apply for a role':'Confirm move',
    label(paths[p][0])+hint(job?'Set the approach for your next workplace. Your progress and qualifications carry over.':
     transferCost(s,p,external)+' weeks · 4 energy · Your progress and qualifications carry over.')+
    (external?'': '<label class="field">Employer<select id="employer-kind"><option value="internal">Stay with '+h(s.profile.company)+'</option><option value="new">Join a new employer</option></select></label>'+
      '<p class="hint" id="keep-approach">Keep '+h(describe(s.frameworks))+'</p>')+
    '<div id="new-employer" '+(external?'':'hidden')+'>'+
      hint('Interview · 1 week. Pass two personality questions and three technical questions. Experience and qualifications improve your chances in the hiring draw. Your current job stays in place until you accept an offer.')+
      '<label class="field">New employer · fictional name<input id="employer-name" maxlength="42" autocomplete="off" value="'+h(company)+'"></label>'+
      chooser(employerDefaults())+
      (s.exam?hint('Your current exam will keep its original settings.'):'')+'</div>'+
    '<div class="actions">'+btn(job?'close':'transfer',job?'Later':'Back','secondary')+CTA(job?'joinNow':'moveNow',external?'Start interview':'Confirm internal move')+'</div>')
  syncChooser()
 }else if(which==='override'){
  const select=(id,t,list,v)=>'<label class="select">'+t+'<select id="'+id+'">'+Object.entries(list).map(([i,val])=>'<option value="'+h(i)+'" '+(String(v)===i?'selected':'')+'>'+h(val)+'</option>').join('')+'</select></label>'
  modal('Level override','<p>Try any challenge in practice. Your career and passed levels stay unchanged.</p>'+select('pickPath','Career path',Object.fromEntries(Object.entries(paths).map(([k,a])=>[k,a[0]])),pickPath)+select('pickLevel','Competence',Object.fromEntries(levels.map((n,i)=>[i+1,pad(i+1)+' · '+n])),pickLevel)+select('pickStep','Challenge',[...fields,'Assignment 1','Assignment 2','Assignment 3'],pickStep)+CTA('practice','Start practice')+(sim?btn('return','Exit practice','textbtn'):''))
 }
}
function refreshLab(){
 updateTerminal()
 const last=document.activeElement?.dataset.act
 el('#lab').innerHTML=labUI()
 if(last)el('#lab [data-act="'+last+'"]')?.focus({preventScroll:true})
}
function clearLab(){labValue=state?.level===5?[0,0,0]:[];dial='';records=[]}
// Only the opening line can show a sound choice. Later interruptions use the
// inline voice control so an exam or a decision is never covered mid-shift.
function openingAudio({detail:{phase}}){
 if(!['blocked','playing','failed'].includes(phase))return
 document.removeEventListener('briefing',openingAudio)
 if(phase!=='blocked'||dlg.open||!options.sound||!options.speech)return
 openPanel('<section class="sound-start">'+
   '<div class="kicker"><i></i>Shift briefing</div>'+
   '<h2 id="dlg-title">'+(state?'Welcome back':'Ready for your shift?')+'</h2>'+
   '<p>Your browser needs a tap or click before it can play the spoken briefings and questions.</p>'+
   btn('listen',icon(Volume2,23)+'Start with sound','primary','autofocus')+
   btn('quiet',icon(VolumeX,18)+'Play muted','textbtn')+'</section>')
}
document.addEventListener('briefing',openingAudio)
function narrate(manual=false){
 if(!dlg.open&&(awaitingBoard(state)||state?.application))return
 let file
 if(dlg.open)file=dialogFile
 else if(!state)file=page==='level'?'welcome':'pathway'
 else if(!state.feedback){
  if(state.phase==='assignment'&&!state.assignment.result)file=narration(task(state).context)
  else if(state.phase==='case')file=narration(current(state).context)
  else if(state.phase==='event')file=current(state).context?narration(current(state).context):clip(state)
 }
 if(!file)return
 if(manual&&(!options.sound||!options.speech)){options.sound=options.speech=true;wake();volume();toolbar()}
 voice(file,manual)
}
function render(speak=false){
 stopVoice()
 root.classList.toggle('motion',options.motion)
 root.classList.toggle('playing',page==='play')
 root.classList.toggle('wide',wide)
 root.classList.toggle('practice',!!sim)
 toolbar()
 if(page==='play'){
   if(state.phase==='rest'&&!restDue(state))state.phase='case'
   if(speak)cam=hostView()
   if(!sim)recordAwards(state)
   animateRoom();desk();save()
 }
 else{room?.pause(true);setup()}
 faces();cameraFeed();syncVoice()
 if(speak)narrate()
 window.scrollTo(0,0)
}
function setSelected(act,value){
 if(act==='rank')rank=Number(value)
 else path=value
 document.querySelectorAll('.option').forEach(b=>{
  let active=b.dataset.act===act+':'+value
  b.setAttribute('aria-pressed',active)
  b.classList.toggle('selected',active)
  b.querySelector('.radio').innerHTML=active?icon(Check,14):''
 })
}
function showSetup(){
 panel='create'
 modal('Start your career',label(h(paths[path][0]))+'<div class="start-pair"><label class="field">Player alias<input id="alias" placeholder="Operator" autocomplete="off" maxlength="42"></label><label class="field">Schedule<select id="setup-pace"><option value="daily">Daily · '+((7-ranks[rank][2])*3)+' shifts</option><option value="self">Self-paced · no wait</option></select></label></div>'+chooser(draft)+hint('Daily shifts unlock at local midnight. Change pace in Profile.')+hint('Use a fictional alias. Progress and your résumé stay in this browser.')+CTA('start','Begin first shift'))
 syncChooser()
}
let pendingRestore=null
async function manageSave(a){
 const phrase=el('#phrase').value,report=el('#backup-status')
 if(phrase.length<12){report.textContent='Use at least 12 characters.';return}
 if(a==='encrypt'&&phrase!==el('#repeat').value){report.textContent='Passphrases do not match.';return}
 const b=el('#dialog .primary')
 b.disabled=true
 try{
   if(a==='encrypt'){
     const file=await seal(career,phrase)
     if(!report.isConnected||!dlg.open)return
     const link=document.createElement('a'),url=URL.createObjectURL(file)
     link.href=url;link.download='NightShiftCyber-week-'+career.week+'.nsave';document.body.append(link);link.click();link.remove()
     setTimeout(()=>URL.revokeObjectURL(url),40000);close();toast('Encrypted backup created')
   }else{
     const data=await openBackup(el('#backup-file').files[0],phrase)
     if(!report.isConnected||!dlg.open)return
     if(data.phase==='assignment')task(data)
     pendingRestore=data;panel='confirm-restore'
     modal('Restore this career?',hint(h(data.profile.name)+' · Week '+data.week+' · '+h(role(data)))+hint('This replaces the current save in this browser.')+CTA('restoreNow','Replace local save')+btn('close','Cancel','textbtn'))
   }
 }catch{report.textContent='Could not process this campaign. Check the file and passphrase.'}
 finally{b.disabled=false}
}
function action(a){
 const [act,val]=a.split(':'),n=Number(val),s=state
 // Play in the activation handler itself, before any asynchronous work.
 if(act==='quiet'){
   close();options.sound=false;volume();toolbar();syncVoice()
   toast('Sound off. Use the speaker button to turn it on.')
   return
 }
 wake()
 if(act==='listen'){close();narrate();return}
 if(awaitingGesture()&&['rank','path','sector'].includes(act))narrate()
 if(act==='sector'){group=val;path=Object.keys(paths).find(k=>membership(k)===group);fx('select');setup();return}
 if(act==='rank'||act==='path'){fx('select');setSelected(act,val);return}
 if(act==='voice'){narrate(true);return}
 if(act==='fullscreen'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Fullscreen is unavailable here.'));return}
 if(act==='sound'||act==='toggle'){
   let field=val||'sound';options[field]=!options[field];volume();toolbar()
   if(options.sound){wake();fx('select')}
   root.classList.toggle('motion',options.motion)
   if(s)room?.pause(!options.motion||document.hidden||dlg.open)
   if(panel==='settings')show(panel)
   syncVoice();if((field==='sound'||field==='speech')&&options.sound&&options.speech&&!dlg.open)narrate()
   return
 }
 fx('select')
 if(act==='close'){close();return}
 if(act==='restore'||act==='backup'){show(act);return}
 if(act==='decrypt'||act==='encrypt'){manageSave(act);return}
 if(act==='restoreNow'&&pendingRestore){
  state=career=pendingRestore;sim=null;page='play';wide=false;close();clearLab();cam=hostView();render(true);return
 }
 if(['frameworkGuide','frameworks','mandate'].includes(act)){show(act);return}
 if(act==='setFrameworks'){
   const board=panel==='mandate',f=s?.frameworks||draft
   if(s&&!s.needsFrameworks&&(!board||!awaitingBoard(s)))return
   const chosen=selection(f,board,!!s?.needsFrameworks,!s)
   if(!chosen)return
   if(!s){draft=chosen;close();toast('Choices set for this session');return}
   delete s.needsFrameworks
   s.frameworks=chosen
   if(!sim)apply(s,board?{weeks:2}:{},board?'Board decision':'Updated frameworks',describe(chosen))
   close();render(true);toast(board?'Transition complete · 2 weeks':'Frameworks saved');return
 }
 if(s?.needsFrameworks&&!sim&&!['new','erase','settings','guide'].includes(act)){show('frameworks');return}
 if(opportunitiesUI.act(act,n,panel))return
 if(office.act(act,val))return
 if(act==='taskpick'){assessTask(s,n)
   if(s.assignment.result.chosen!==0){
    s.assignment.retried=true
    if(!sim)flag(s,task(s).id)
   }
   fx(s.assignment.result.chosen===0?'good':'bad');render();return}
 if(act==='tasknext'){
   if(s.assignment.result.chosen===0)s.assignment.retried=false
   const done=advanceTask(s)
   if(done){
    if(sim){s.phase='case';s.step=0;render();show('override');return}
    afterAssignment(s,done.misses)
   }
   render(true);return
 }
 if(act==='override'){
  pickPath=s?.path||path;pickLevel=s?.level||ranks[rank][2];pickStep=(s?.step||0)+(s?.phase==='assignment'?4:0)
 }
 if(['settings','new','guide','career','plan','journal','transfer','override'].includes(act)){show(act);return}
 if(act==='view'){changeView(n);return}
 if(act==='wide'){
   wide=!wide;root.classList.toggle('wide',wide);el('.views').innerHTML=cameras();window.scrollTo(0,0);return
 }
 if(act==='train'){
   const info=activity(s,val);save();close();render();toast(info||'Unavailable');return
 }
 if(act==='move'){
  if(careerBlock()||!Object.hasOwn(paths,val))return
  switchPath=val;show('confirm');return
 }
 if(act==='moveNow'||act==='joinNow'){
  const job=act==='joinNow',p=job?s.path:switchPath
  if(sim||!dlg.open||panel!==(job?'join':'confirm')||(job?!newJobAfterEvent(s):careerBlock()))return
  let employer
  if(job||externalMove(s.path,p)||el('#employer-kind')?.value==='new'){
   const frameworks=selection(employerDefaults(),false,true)
   if(!frameworks)return
   employer={frameworks,name:clean(el('#employer-name').value)||employerName(s,p)}
  }
  close()
  if(job)proceed(s,employer)
  else transfer(s,p,employer)
  clearLab();cam=hostView();render(!s.application)
  if(s.application)show('interview')
  return
 }
 if(act==='practice'){
   pickPath=el('#pickPath').value;pickLevel=+el('#pickLevel').value;pickStep=+el('#pickStep').value;close()
   state=sim=fresh(pickPath,pickLevel,structuredClone(career?.frameworks||sim?.frameworks||resolve(draft)));state.step=pickStep>=4?pickStep-4:pickStep;if(pickStep>=4)assignment(state)
   page='play';wide=false;clearLab();cam=0;render(true);return
 }
 if(act==='erase'||act==='return'){
   close()
   if(act==='erase'){draft=employerDefaults();career=null;rank=0;path='soc';group='internal';try{localStorage.removeItem(code)}catch{}}
   state=career;sim=null;page=state?'play':'level';wide=false;clearLab();cam=state?hostView():0;render(true);return
 }
 if(act==='back'){page='level';render(true);return}
 if(act==='continue'){page='path';fx('next');render(true);return}
 if(act==='start'){
   if(!dlg.open){
     showSetup()
     return
   }
   const f=selection(draft,false,true);if(!f)return
   const profile={name:clean(el('#alias').value)||'Operator',team:'Night crew',company:group==='internal'?'The mutual':group==='consult'?'Advisory practice':'Managed services',pace:el('#setup-pace').value==='daily'?'daily':'self'}
   close();state=career=fresh(path,ranks[rank][2],f);state.profile=profile;page='play';fx('next');clearLab();render(true);return
 }
 if(!s)return
 if(act==='respond'&&!s.feedback){
   const c=current(s)
   if(s.phase==='event'){decide(s,n);fx('next')}
   else{const choice=s.order[n];assess(s,choice===0,...c.options[choice]);fx(choice===0?'good':'bad')}
   render();return
 }
 if(act==='proceed'){
   if(sim&&s.feedback.ok){show('override');return}
   if(!sim&&newJobAfterEvent(s)){show('join');return}
   const before=s.phase,retry=!s.feedback.ok
   proceed(s);clearLab()
   if(!retry&&!sim)cam=before==='event'?[0,1,2,0][s.step]:0
   render(true);return
 }
 if(act==='promote'){
  const outcome=promote(s)
  fx(outcome==='promoted'||s.phase==='won'?'win':'next');clearLab();cam=0;render(true)
  if(outcome==='deferred')toast('Appointment deferred. Five-week rotation completed. You can reapply.')
  return
 }
 if(act==='record'){
   if(!records.includes(n))records.push(n)
   if(n===0)voice(current(s).callerFile)
 }else if(act==='resetlab'){clearLab()}
 else if(act==='lab'){
  if(labValue.includes(n))labValue.splice(labValue.indexOf(n),1)
  else labValue.push(n)
 }else if(act==='plus'||act==='minus')labValue[n]+=act==='plus'?1:-1
 else if(act==='submitlab'){
  const c=current(s),good=checkLab(s.level,s.level===1?dial:labValue)
  const what=s.level===1?'Extension '+dial:s.level===5?labValue.map((a,i)=>a+' '+c.items[i]).join(' · '):labValue.map(i=>c.items[i]).join(' · ')
  assess(s,good,what,good?c.good:c.bad);fx(good?'good':'bad');render();return
 }else return
 refreshLab()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(b&&!b.disabled)action(b.dataset.act)
 if(e.target===dlg&&!dlg.querySelector('.sound-start')){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
})
// A fresh navigation can be muted by the browser until a real gesture.
document.addEventListener('click',e=>{
 if(!e.target.closest('button,a,input,select,textarea')&&awaitingGesture()){wake();narrate()}
})
document.addEventListener('change',e=>{
 if(e.target.id==='employer-kind'){
  const changing=e.target.value==='new'
  el('#new-employer').hidden=!changing
  el('[data-act=moveNow] span').textContent=changing?'Start interview':'Confirm internal move'
  el('#keep-approach').hidden=changing
 }
 if(['policy','delivery','mix'].includes(e.target.id))syncChooser()
})
document.addEventListener('input',e=>{
 if(e.target.id==='dial'){
   dial=e.target.value.replace(/\D/g,'').slice(0,3);e.target.value=dial;updateTerminal()
   el('[data-act="submitlab"]').disabled=dial.length!==3||records.length<2
 }
})
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.repeat||dlg.open)return
 if(e.key==='Escape'){if(wide)action('wide');else if(page==='path')action('back');else action('settings');return}
 if(wide)return
 const num=+e.key
 if(num>=1&&num<=7&&!e.target.matches('input, select')){
   const item=document.querySelectorAll('.option,.responses .response')[num-1]
   if(item){e.preventDefault();item.click()}
 }
 if(e.key==='Enter'&&(!e.target.matches('button')||e.target.matches('.option'))){
   const primary=el('main .primary:not(:disabled)');if(primary){e.preventDefault();primary.click()}
 }
})
dlg.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('fullscreenchange',toolbar)
document.addEventListener('visibilitychange',()=>room?.pause(document.hidden||!options.motion||page!=='play'||dlg.open))
clearLab();if(state)cam=hostView();render(true)
setInterval(()=>{if(state?.phase==='rest'&&!restDue(state)&&!dlg.open)render(true)},30000)
