// Texture and matching 1024 x 576 input regions for the practical workstation.
export function drawTerminal(c,t,data,colour){
 const {level:l,items,values,records,dial,feedback,totals}=data
 const hits=[]
 const rect=(x,y,w,h,fill,act)=>{
   c.fillStyle=fill;c.fillRect(x,y,w,h)
   if(act&&!feedback)hits.push({x,y,w,h,act})
 }
 const text=(s,x,y,size,tone='#c7e7ef',limit=885,align='left')=>{
   c.textAlign=align;c.fillStyle=tone;c.font='bold '+size+'px monospace'
   c.fillText(s,x,y,limit);c.textAlign='left'
 }
 rect(0,0,1024,576,'#061721')
 rect(0,0,1024,66,'#153442')
 rect(0,65,1024,2,colour)
 text('MERIDIAN   /   '+['PAYROLL','ALERT REVIEW','INCIDENT COMMAND','ACCESS CONTROL','GLOBAL COVER','BOARD REVIEW'][l-1],28,43,28,colour)
 text(feedback||(l===5?totals+' / 6':l===6?'$'+totals+'k / $90k':'LAB 0'+l),995,43,28,colour,270,'right')
 if(l===1){
   rect(30,94,470,314,'#102d40','record:0');rect(524,94,470,314,'#102d40','record:1')
   text('01  VOICEMAIL',57,143,30,colour)
   text('02  DIRECTORY',551,143,30,colour)
   for(let i=0;i<70;i++){
    const amp=9+Math.abs(Math.sin(i*.49+t)*Math.cos(i*.08)*Math.sin(i*6+t*2))*93
    rect(60+i*5.88,239-amp,3,amp*2,i%17===0?'#ffbd47':colour)
   }
   text(records.includes(0)?'CALLBACK   /   381':'PLAY MESSAGE',57,371,29)
   if(records.includes(1)){
     text('MEL TRAN',551,220,39);text('PAYROLL',551,264,27)
     text('EXTENSION  /   318',551,371,29)
   }else text('OPEN RECORD',551,371,29)
   text('CALL EXTENSION',33,489,26);text(dial.padEnd(3,'_').split('').join(' '),365,493,44,colour)
 }else{
   let row=Math.min(126,Math.floor(422/items.length))
   items.forEach((a,i)=>{
     const y=94+i*row,selected=values.includes(i)&&l!==5
     rect(30,y,964,row-11,selected?'#1b4654':'#102d40',l===5?null:'lab:'+i)
     rect(30,y,6,row-11,selected?'#ffba43':'#376077')
     const mid=y+(row-11)/2+10
     if(l===5){
       text(a,65,mid,30)
       for(const [x,s,action,allowed] of [[677,'−','minus',values[i]>0],[884,'+','plus',totals<6]]){
         rect(x,y+18,78,row-47,allowed?'#28617b':'#122736',allowed?action+':'+i:null)
         text(s,x+39,mid+3,40,allowed?colour:'#4c6877',65,'center')
       }
       text(values[i],817,mid,36,colour,75,'center')
     }else{
       text(selected?(l===3?'0'+(values.indexOf(i)+1):'[X]'):(l===3?'--':'[ ]'),59,mid,31,selected?'#ffba43':'#87a8bb')
       text(a,146,mid,29,selected?'#ffdfaa':'#d6f4ff',815)
     }
   })
 }
 rect(0,527,1024,49,'#0e2936')
 text(feedback?'RESPONSE RECORDED':'SELECT ON SCREEN OR USE THE CASE PANEL',30,559,21,colour)
 for(let i=0;i<29;i++)rect(798+i*6,558,3,-(5+Math.abs(Math.sin(i*.38+t*1.9))*20),colour)
 return hits
}
