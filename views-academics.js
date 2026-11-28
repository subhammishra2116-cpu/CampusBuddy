const h=React.createElement;
const {useState,useEffect,useMemo}=React;

const pct=(p,t)=>t?Math.round(p*100/t):0;
const attTone=(v,g=75)=>v>=g?'ok':v>=g-10?'warn':'bad';
function until(d){const n=Math.round((new Date(d)-new Date(today()))/864e5);return n<0?'Past':n===0?'Today':n===1?'Tomorrow':`In ${n} days`}

function pickImage(file,cb,toast){
  if(!file)return;
  const im=new Image();
  im.onload=()=>{
    const k=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=im.width*k;c.height=im.height*k;
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    cb(c.toDataURL('image/jpeg',.72));
    toast&&toast('Image attached');
  };
  im.onerror=()=>toast&&toast('Not a valid image');
  im.src=URL.createObjectURL(file);
}

function getNextClassInfo(subjects){
  const now=new Date(),wd=(now.getDay()+6)%7,cur=now.getHours()*60+now.getMinutes();
  const toM=t=>{const[h0,m0]=String(t||'00:00').split(':').map(Number);return h0*60+m0};
  const fmt=m=>m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m`;
  const todayList=subjects.flatMap(s=>(s.slots||[]).filter(l=>l.day===wd).map(l=>({...l,n:s.name,r:s.room,f:s.faculty,sm:toM(l.start),em:toM(l.end)}))).sort((a,b)=>a.sm-b.sm);
  const live=todayList.find(c=>cur>=c.sm&&cur<c.em);
  if(live)return{state:'live',item:live,badge:`In progress · ${fmt(live.em-cur)} left`};
  const soon=todayList.find(c=>c.sm>cur);
  if(soon)return{state:'soon',item:soon,badge:`Starts in ${fmt(soon.sm-cur)}`};
  for(let off=1;off<=7;off++){
    const d=(wd+off)%7;
    const list=subjects.flatMap(s=>(s.slots||[]).filter(l=>l.day===d).map(l=>({...l,n:s.name,r:s.room,f:s.faculty,sm:toM(l.start)}))).sort((a,b)=>a.sm-b.sm);
    if(list.length)return{state:'later',item:list[0],badge:`${off===1?'Tomorrow':DAYS[d]} · ${list[0].start}`};
  }
  return null;
}

function Tag({tone='info',children,className=''}){
  return h('span',{className:`cb-tag cb-tag-${tone} ${className}`},children);
}
function Card({children,className='',onClick}){
  return h('div',{className:`cb-surface rounded-2xl p-4 sm:p-5 ${onClick?'cursor-pointer hover:border-blue-500 transition':''} ${className}`,onClick},children);
}
function SectionHead({title,sub,right}){
  return h('div',{className:'flex flex-wrap items-end justify-between gap-3 mb-5'},
    h('div',null,h('h1',{className:'text-2xl font-bold tracking-tight'},title),sub&&h('p',{className:'text-sm mt-0.5',style:{color:'var(--muted)'}},sub)),
    right
  );
}
function EmptyState({title,sub,action}){
  return h(Card,{className:'text-center py-10'},h('div',{className:'font-bold text-base mb-1'},title),sub&&h('p',{className:'text-sm mb-3',style:{color:'var(--muted)'}},sub),action);
}

function SafeThread({endpoint,mine,emptyHint,toast}){
  const[open,setOpen]=useState(false);
  const[msgs,setMsgs]=useState([]);
  const[body,setBody]=useState('');
  const load=()=>{try{setMsgs(api(endpoint))}catch(e){toast(e.message)}};
  useEffect(()=>{if(open)load()},[open]);
  const send=e=>{
    e.preventDefault();
    if(!body.trim())return;
    try{api(endpoint,'POST',{body:body.trim()});setBody('');load()}catch(err){toast(err.message)}
  };
  return h('div',{className:'mt-3'},
    h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5 px-3',onClick:()=>setOpen(!open)},open?'Hide messages':(mine?'View messages':'Contact safely')),
    open&&h('div',{className:'mt-3 pt-3 border-t space-y-2',style:{borderColor:'var(--line)'}},
      msgs.length===0&&h('p',{className:'text-xs',style:{color:'var(--muted)'}},emptyHint||'Your phone number and personal email stay hidden. Messages relay safely through Campus Buddy.'),
      msgs.map((m,i)=>h('div',{key:i,className:`rounded-xl px-3 py-2 text-sm max-w-[88%] ${m.mine?'cb-grad ml-auto':'cb-surface-2'}`},
        h('div',{className:'text-[11px] font-bold opacity-80'},m.name),
        h('div',null,m.body)
      )),
      h('form',{onSubmit:send,className:'flex gap-2 pt-1'},
        h('input',{className:'cb-input text-sm',placeholder:'Write a safe message...',value:body,onChange:e=>setBody(e.target.value),required:true,maxLength:500}),
        h('button',{type:'submit',className:'cb-btn text-xs px-3'},'Send')
      )
    )
  );
}

// 1. Dashboard
function DashboardView({user,prefs,go,toast,tick}){
  const[tickNow,setTickNow]=useState(0);
  useEffect(()=>{const id=setInterval(()=>setTickNow(t=>t+1),30000);return()=>clearInterval(id)},[]);
  const subjects=api('subjects'),att=api('attendance'),events=api('events').filter(e=>e.approved),ann=api('announcements'),asg=api('assignments');
  const g=prefs.targetPct||75;
  const P=att.summary.reduce((a,r)=>a+r.p,0),T=att.summary.reduce((a,r)=>a+r.t,0),overall=pct(P,T);
  const wd=(new Date().getDay()+6)%7;
  const todayList=subjects.flatMap(s=>(s.slots||[]).filter(l=>l.day===wd).map(l=>({...l,n:s.name,r:s.room,f:s.faculty}))).sort((a,b)=>a.start>b.start?1:-1);
  const nxt=useMemo(()=>getNextClassInfo(subjects),[subjects,tickNow,tick]);
  const upcomingEv=events.filter(e=>e.day>=today()).slice(0,3);
  const pendingAsg=asg.filter(a=>!a.done);
  const lowSubs=subjects.filter(s=>{const r=att.summary.find(m=>m.sid===s.id);return r&&r.t>0&&pct(r.p,r.t)<g});

  const quickLinks=[
    ['classes','Smart Timetable','Daily & weekly classes'],
    ['att','Attendance','75% target calculator'],
    ['events','Events Hub','Hackathons & workshops'],
    ['materials','Study Materials','Notes, PYQs & manuals'],
    ['lost','Lost & Found','Report & recover items'],
    ['ai','Campus AI','Ask verified questions']
  ];

  return h('div',{className:'cb-fade space-y-5'},
    h('div',{className:'cb-hero rounded-2xl p-6 shadow-lg'},
      h('div',{className:'flex flex-wrap items-center justify-between gap-4'},
        h('div',null,
          h('div',{className:'inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-white/15 text-blue-100 mb-3'},'Campus Buddy · ITER Demo Companion · Your Campus, Connected.'),
          h('h1',{className:'text-2xl sm:text-3xl font-bold'},`Welcome back, ${user.name.split(' ')[0]}`),
          h('p',{className:'text-sm text-blue-100/85 mt-1'},`${new Date().toDateString()} · ${user.department||'CSE'} · ${user.semester||'Sem 4'} · ${todayList.length} class${todayList.length===1?'':'es'} today`)
        ),
        h('div',{className:'rounded-2xl p-4 bg-white/10 border border-white/20 backdrop-blur-md min-w-[245px]'},
          h('div',{className:'text-[11px] uppercase tracking-wider font-bold text-blue-200'},nxt?(nxt.state==='live'?'Happening Now':'Next Class Countdown'):'Daily Timetable'),
          nxt?h('div',null,
            h('div',{className:'font-bold text-base mt-0.5'},nxt.item.n),
            h('div',{className:'text-sm text-blue-100 mt-0.5'},`${nxt.badge} · ${nxt.item.r||'Classroom'}`),
            nxt.item.f&&h('div',{className:'text-xs text-blue-200 mt-0.5'},nxt.item.f)
          ):h('div',null,
            h('div',{className:'font-semibold mt-1'},'No classes scheduled yet'),
            h('button',{className:'text-xs underline text-blue-200 mt-1',onClick:()=>go('classes')},'Add your college subjects →')
          )
        )
      )
    ),

    lowSubs.length>0&&h('div',{className:'rounded-xl p-3.5 text-sm flex flex-wrap items-center justify-between gap-2 cb-tag-bad'},
      h('span',null,h('b',null,'Attendance Warning: '),`${lowSubs.map(x=>x.name).join(', ')} ${lowSubs.length>1?'are':'is'} below ${g}%.`),
      h('button',{className:'underline font-bold text-xs',onClick:()=>go('att')},'Open 75% Calculator →')
    ),

    h('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'},
      h(Card,null,
        h('div',{className:'text-xs font-semibold',style:{color:'var(--muted)'}},'Overall Attendance'),
        h('div',{className:'text-3xl font-bold mt-1'},T?`${overall}%`:'–'),
        h('div',{className:`cb-bar mt-2 mb-1.5 ${T?attTone(overall,g):''}`},h('i',{style:{width:`${overall}%`}})),
        h('div',{className:'text-xs',style:{color:'var(--muted)'}},`${P} of ${T} classes attended`)
      ),
      h(Card,null,
        h('div',{className:'text-xs font-semibold',style:{color:'var(--muted)'}},'Classes Today'),
        h('div',{className:'text-3xl font-bold mt-1'},todayList.length),
        h('div',{className:'text-xs mt-2',style:{color:'var(--muted)'}},nxt?nxt.badge:'Add subjects in Smart Timetable')
      ),
      h(Card,null,
        h('div',{className:'text-xs font-semibold',style:{color:'var(--muted)'}},'Pending Assignments'),
        h('div',{className:'text-3xl font-bold mt-1'},pendingAsg.length),
        h('div',{className:'text-xs mt-2',style:{color:'var(--muted)'}},pendingAsg[0]?`Next: ${pendingAsg[0].title}`:'All caught up!')
      ),
      h(Card,null,
        h('div',{className:'text-xs font-semibold',style:{color:'var(--muted)'}},'Upcoming Events'),
        h('div',{className:'text-3xl font-bold mt-1'},upcomingEv.length),
        h('div',{className:'text-xs mt-2',style:{color:'var(--muted)'}},upcomingEv[0]?`${upcomingEv[0].title} (${until(upcomingEv[0].day)})`:'No upcoming events')
      )
    ),

    h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('div',{className:'flex items-center justify-between mb-3'},h('h2',{className:'font-bold text-base'},"Today's Timetable"),h('button',{className:'text-xs font-semibold text-blue-600',onClick:()=>go('classes')},'+ Manage subjects')),
        todayList.length?h('div',{className:'divide-y',style:{borderColor:'var(--line)'}},todayList.map((c,i)=>
          h('div',{key:i,className:'py-2.5 flex items-center justify-between gap-3'},
            h('div',null,h('div',{className:'font-semibold text-sm'},c.n,' ',h(Tag,{tone:c.kind==='Lab'?'violet':'info'},c.kind||'Lecture')),h('div',{className:'text-xs mt-0.5',style:{color:'var(--muted)'}},`${c.start}–${c.end} · ${c.r||'Campus'}${c.f?' · '+c.f:''}`)),
            h(Tag,{tone:'info'},c.start)
          )
        )):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No classes today. ',h('button',{className:'text-blue-600 underline',onClick:()=>go('classes')},'Add your daily college classes'))
      ),

      h(Card,null,
        h('div',{className:'flex items-center justify-between mb-3'},h('h2',{className:'font-bold text-base'},'Attendance Overview'),h('button',{className:'text-xs font-semibold text-blue-600',onClick:()=>go('att')},'Calculator →')),
        subjects.length?h('div',{className:'space-y-3'},subjects.map(s=>{
          const r=att.summary.find(m=>m.sid===s.id)||{p:0,t:0},v=pct(r.p,r.t);
          return h('div',{key:s.id},
            h('div',{className:'flex items-center justify-between text-sm'},h('span',{className:'font-semibold'},s.name),h(Tag,{tone:r.t?attTone(v,g):'info'},r.t?`${v}% (${r.p}/${r.t})`:'No data')),
            h('div',{className:`cb-bar mt-1.5 ${r.t?attTone(v,g):''}`},h('i',{style:{width:`${v}%`}}))
          );
        })):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'Add subjects to track attendance.')
      ),

      h(Card,null,
        h('div',{className:'flex items-center justify-between mb-3'},h('h2',{className:'font-bold text-base'},'Assignment Reminders'),h('button',{className:'text-xs font-semibold text-blue-600',onClick:()=>go('materials')},'Study Hub →')),
        asg.length?h('div',{className:'divide-y',style:{borderColor:'var(--line)'}},asg.slice(0,4).map(a=>
          h('div',{key:a.id,className:'py-2.5 flex items-center justify-between gap-2'},
            h('label',{className:'flex items-center gap-2.5 cursor-pointer text-sm'},
              h('input',{type:'checkbox',checked:a.done,onChange:()=>{api(`assignments/${a.id}/toggle`,'POST');toast('Updated')}}),
              h('span',{className:a.done?'line-through opacity-60':''},h('b',null,a.title),h('span',{className:'block text-xs',style:{color:'var(--muted)'}},a.subject))
            ),
            h(Tag,{tone:a.done?'ok':until(a.due)==='Today'||until(a.due)==='Tomorrow'?'warn':'info'},a.done?'Done':until(a.due))
          )
        )):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No assignment reminders.')
      ),

      h(Card,null,
        h('div',{className:'flex items-center justify-between mb-3'},h('h2',{className:'font-bold text-base'},'Important Announcements (Demo)'),h('button',{className:'text-xs font-semibold text-blue-600',onClick:()=>go('events')},'Events →')),
        h('div',{className:'space-y-3'},ann.slice(0,3).map(a=>
          h('div',{key:a.id,className:'cb-surface-2 rounded-xl p-3'},
            h('div',{className:'flex items-center gap-2 mb-1'},h(Tag,{tone:a.kind==='Reminder'?'warn':'info'},a.kind),h('b',{className:'text-sm'},a.title)),
            h('p',{className:'text-xs m-0',style:{color:'var(--muted)'}},a.body)
          )
        ))
      )
    ),

    h('div',null,
      h('h2',{className:'font-bold text-base mb-3'},'Quick Access'),
      h('div',{className:'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3'},quickLinks.map(([k,t,d])=>
        h(Card,{key:k,onClick:()=>go(k),className:'p-3.5'},
          h('div',{className:'font-bold text-sm'},t),
          h('div',{className:'text-xs mt-0.5',style:{color:'var(--muted)'}},d)
        )
      ))
    )
  );
}

// 2. Smart Timetable
function TimetableView({toast}){
  const wd=(new Date().getDay()+6)%7;
  const[selDay,setSelDay]=useState(wd);
  const[q,setQ]=useState('');
  const[kindF,setKindF]=useState('All');
  const[name,setName]=useState('');
  const[code,setCode]=useState('');
  const[faculty,setFaculty]=useState('');
  const[room,setRoom]=useState('');
  const[kind,setKind]=useState('Lecture');
  const[days,setDays]=useState([wd]);
  const[start,setStart]=useState('09:00');
  const[end,setEnd]=useState('10:00');
  const[slotSid,setSlotSid]=useState('');

  const subjects=api('subjects');
  const nxt=getNextClassInfo(subjects);

  const toggleDay=d=>setDays(prev=>prev.includes(d)?prev.filter(x=>x!==d):[...prev,d]);
  const addSubject=e=>{
    e.preventDefault();
    if(!name.trim())return toast('Enter subject name');
    if(days.length&&start>=end)return toast('End time must be after start time');
    const res=api('subjects','POST',{name,code,faculty,room});
    if(days.length&&res.id)api('slots','POST',{sid:res.id,days,start,end,kind});
    setName('');setCode('');setFaculty('');setRoom('');
    toast('Subject & schedule saved');
  };
  const addExtraSlot=e=>{
    e.preventDefault();
    const sid=slotSid||subjects[0]?.id;
    if(!sid||!days.length)return toast('Select subject and at least one day');
    if(start>=end)return toast('End time must be after start time');
    api('slots','POST',{sid,days,start,end,kind});
    toast('Class slot added');
  };

  const matchSlot=(s,l)=>(kindF==='All'||(l.kind||'Lecture')===kindF)&&(!q||`${s.name} ${s.code} ${s.faculty} ${s.room}`.toLowerCase().includes(q.toLowerCase()));
  const dailySlots=subjects.flatMap(s=>(s.slots||[]).filter(l=>l.day===selDay&&matchSlot(s,l)).map(l=>({...l,sid:s.id,n:s.name,c:s.code,r:s.room,f:s.faculty}))).sort((a,b)=>a.start>b.start?1:-1);
  const weekly=DAYS.map((d,i)=>({d,i,list:subjects.flatMap(s=>(s.slots||[]).filter(l=>l.day===i&&matchSlot(s,l)).map(l=>({...l,sid:s.id,n:s.name,r:s.room,f:s.faculty}))).sort((a,b)=>a.start>b.start?1:-1)})).filter(x=>x.list.length);

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Smart Timetable',sub:'Manage your daily lectures, labs, classrooms & faculty schedule',right:nxt&&h(Tag,{tone:'violet'},`Next: ${nxt.item.n} (${nxt.badge})`)}),

    h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Add Your Daily College Subject'),
        h('form',{onSubmit:addSubject,className:'space-y-2.5'},
          h('div',{className:'grid grid-cols-1 sm:grid-cols-2 gap-2.5'},
            h('input',{className:'cb-input',placeholder:'Subject Name * (e.g. Operating Systems)',value:name,onChange:e=>setName(e.target.value),required:true}),
            h('input',{className:'cb-input',placeholder:'Subject Code (e.g. CS401)',value:code,onChange:e=>setCode(e.target.value)}),
            h('input',{className:'cb-input',placeholder:'Faculty Name (e.g. Dr. Sharma)',value:faculty,onChange:e=>setFaculty(e.target.value)}),
            h('input',{className:'cb-input',placeholder:'Classroom / Lab (e.g. Block A · 204)',value:room,onChange:e=>setRoom(e.target.value)})
          ),
          h('div',{className:'flex flex-wrap items-center justify-between gap-2 pt-1'},
            h('span',{className:'text-xs font-semibold',style:{color:'var(--muted)'}},'Class Days:'),
            h('button',{type:'button',className:'text-xs font-semibold text-blue-600',onClick:()=>setDays([0,1,2,3,4])},'Select Mon–Fri')
          ),
          h('div',{className:'flex flex-wrap gap-1.5'},DAYS.map((d,i)=>
            h('label',{key:i,className:'day-pick'},
              h('input',{type:'checkbox',checked:days.includes(i),onChange:()=>toggleDay(i)}),
              h('span',null,d.slice(0,3))
            )
          )),
          h('div',{className:'grid grid-cols-3 gap-2.5'},
            h('select',{className:'cb-input',value:kind,onChange:e=>setKind(e.target.value)},h('option',null,'Lecture'),h('option',null,'Lab')),
            h('input',{type:'time',className:'cb-input',value:start,onChange:e=>setStart(e.target.value)}),
            h('input',{type:'time',className:'cb-input',value:end,onChange:e=>setEnd(e.target.value)})
          ),
          h('button',{type:'submit',className:'cb-btn w-full'},'Save Subject & Schedule')
        )
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Add Lab or Extra Slot to Existing Subject'),
        subjects.length?h('form',{onSubmit:addExtraSlot,className:'space-y-2.5'},
          h('select',{className:'cb-input',value:slotSid||subjects[0].id,onChange:e=>setSlotSid(e.target.value)},subjects.map(s=>h('option',{key:s.id,value:s.id},s.name))),
          h('div',{className:'flex flex-wrap gap-1.5'},DAYS.map((d,i)=>
            h('label',{key:i,className:'day-pick'},
              h('input',{type:'checkbox',checked:days.includes(i),onChange:()=>toggleDay(i)}),
              h('span',null,d.slice(0,3))
            )
          )),
          h('div',{className:'grid grid-cols-3 gap-2.5'},
            h('select',{className:'cb-input',value:kind,onChange:e=>setKind(e.target.value)},h('option',null,'Lecture'),h('option',null,'Lab')),
            h('input',{type:'time',className:'cb-input',value:start,onChange:e=>setStart(e.target.value)}),
            h('input',{type:'time',className:'cb-input',value:end,onChange:e=>setEnd(e.target.value)})
          ),
          h('button',{type:'submit',className:'cb-btn w-full'},'Add Class / Lab Slot')
        ):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'Add a subject first to schedule extra slots.')
      )
    ),

    h('div',{className:'cb-surface rounded-2xl p-3 flex flex-wrap items-center gap-2.5'},
      h('input',{className:'cb-input flex-1 min-w-[200px]',placeholder:'Search subject, faculty, room...',value:q,onChange:e=>setQ(e.target.value)}),
      ['All','Lecture','Lab'].map(k=>h('button',{key:k,type:'button',className:`px-3 py-1.5 rounded-full text-xs font-semibold border ${kindF===k?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setKindF(k)},k))
    ),

    h(Card,null,
      h('div',{className:'flex flex-wrap items-center justify-between gap-2 mb-3'},
        h('h2',{className:'font-bold text-base'},'Daily Schedule'),
        h('div',{className:'flex flex-wrap gap-1.5'},DAYS.map((d,i)=>
          h('button',{key:i,type:'button',className:`px-3 py-1 rounded-full text-xs font-semibold border ${selDay===i?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setSelDay(i)},d.slice(0,3)+(i===wd?' •':''))
        ))
      ),
      dailySlots.length?h('div',{className:'divide-y',style:{borderColor:'var(--line)'}},dailySlots.map((l,idx)=>
        h('div',{key:idx,className:'py-3 flex items-center justify-between gap-3'},
          h('div',null,
            h('div',{className:'flex flex-wrap items-center gap-2'},h(Tag,{tone:'info'},`${l.start}–${l.end}`),h(Tag,{tone:l.kind==='Lab'?'violet':'ok'},l.kind||'Lecture'),h('b',null,l.n)),
            h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},[l.r,l.f].filter(Boolean).join(' · ')||'Custom College Class')
          ),
          h('button',{type:'button',className:'text-xs px-2 py-1 rounded hover:bg-red-500/10 text-red-500 font-bold',onClick:()=>{api('slots/remove','POST',{sid:l.sid,day:selDay,start:l.start,end:l.end});toast('Slot removed')}},'Remove')
        )
      )):h('p',{className:'text-sm',style:{color:'var(--muted)'}},`No matching classes on ${DAYS[selDay]}.`)
    ),

    h('div',null,
      h('h2',{className:'font-bold text-base mb-3'},'Weekly Timetable & My Subjects'),
      weekly.length?h('div',{className:'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-5'},weekly.map(w=>
        h(Card,{key:w.i},
          h('div',{className:'flex items-center justify-between mb-2'},h('h3',{className:'font-bold'},w.d),w.i===wd&&h(Tag,{tone:'ok'},'Today')),
          h('div',{className:'divide-y',style:{borderColor:'var(--line)'}},w.list.map((l,idx)=>
            h('div',{key:idx,className:'py-2 flex items-center justify-between gap-2 text-sm'},
              h('div',null,h('b',null,`${l.start}–${l.end}`),' · ',l.n,' ',h('span',{className:'text-xs',style:{color:'var(--muted)'}},`(${l.kind||'Lecture'})`),h('div',{className:'text-xs',style:{color:'var(--muted)'}},l.r)),
              h('button',{type:'button',className:'text-red-500 font-bold px-1.5',onClick:()=>{api('slots/remove','POST',{sid:l.sid,day:w.i,start:l.start,end:l.end});toast('Slot removed')}},'×')
            )
          ))
        )
      )):h(EmptyState,{title:'No weekly slots matching filter'}),

      h('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'},subjects.map(s=>
        h(Card,{key:s.id},
          h('div',{className:'flex items-center justify-between'},h(Tag,null,s.code||'SUB'),h('button',{type:'button',className:'text-xs text-red-500 font-semibold',onClick:()=>{if(confirm(`Remove ${s.name}?`)){api(`subjects/${s.id}`,'DELETE');toast('Subject removed')}}},'Delete')),
          h('h3',{className:'font-bold text-base mt-2'},s.name),
          h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},[s.faculty,s.room].filter(Boolean).join(' · ')||'Custom Subject')
        )
      ))
    )
  );
}

// 3. Attendance Tracker
function AttendanceView({prefs,toast}){
  const subjects=api('subjects'),att=api('attendance');
  const g=prefs.targetPct||75;
  const[sid,setSid]=useState(subjects[0]?.id||'');
  const[day,setDay]=useState(today());
  const[present,setPresent]=useState('1');
  const[simAtt,setSimAtt]=useState(60);
  const[simTot,setSimTot]=useState(80);
  const[targets,setTargets]=useState({});

  const m=Object.fromEntries(att.summary.map(r=>[r.sid,r]));
  const warned=subjects.filter(s=>{const r=m[s.id];return r&&r.t>0&&pct(r.p,r.t)<g});

  const mark=e=>{
    e.preventDefault();
    const targetSid=sid||subjects[0]?.id;
    if(!targetSid)return toast('Add a subject first');
    api('attendance','POST',{sid:targetSid,day,present:present==='1'});
    toast('Attendance recorded');
  };

  const simPct=simTot>0?Math.round(simAtt*100/simTot):0;
  const simNeed=simTot>0&&simPct<75?Math.ceil((75*simTot-100*simAtt)/25):0;
  const simSkip=simTot>0&&simPct>=75?Math.floor((100*simAtt)/75-simTot):0;

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Attendance Tracker',sub:'Manual subject-wise tracking & 75% target calculator (not connected to official college ERP)'}),

    h('div',{className:'cb-surface-2 rounded-xl p-3 text-xs',style:{color:'var(--muted)'}},
      h('b',{style:{color:'var(--text)'}},'Self-Tracking Notice: '),'Attendance entries are manually entered by you for personal planning and are not synced with any official university attendance portal.'
    ),

    warned.length>0&&h('div',{className:'rounded-xl p-3.5 text-sm cb-tag-bad'},
      h('b',null,`Warning (${warned.length} subject${warned.length>1?'s':''} below ${g}%): `),
      warned.map(s=>{const r=m[s.id],need=Math.ceil((g*r.t-100*r.p)/(100-g));return`${s.name} (attend next ${need})`}).join(' · ')
    ),

    h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Log Attendance Manually'),
        subjects.length?h('form',{onSubmit:mark,className:'space-y-3'},
          h('select',{className:'cb-input',value:sid||subjects[0].id,onChange:e=>setSid(e.target.value)},subjects.map(s=>h('option',{key:s.id,value:s.id},s.name))),
          h('div',{className:'grid grid-cols-2 gap-2.5'},
            h('input',{type:'date',className:'cb-input',value:day,max:today(),onChange:e=>setDay(e.target.value),required:true}),
            h('select',{className:'cb-input',value:present,onChange:e=>setPresent(e.target.value)},h('option',{value:'1'},'Present'),h('option',{value:'0'},'Absent'))
          ),
          h('button',{type:'submit',className:'cb-btn w-full'},'Save Entry')
        ):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'Add subjects in Smart Timetable first.')
      ),

      h(Card,null,
        h('h3',{className:'font-bold text-base mb-1'},'75% Attendance Target Calculator'),
        h('p',{className:'text-xs mb-3',style:{color:'var(--muted)'}},'Test any numbers (e.g., 60 attended out of 80 conducted = 75%)'),
        h('div',{className:'grid grid-cols-2 gap-2.5 mb-3'},
          h('label',{className:'text-xs font-semibold'},'Classes Attended',h('input',{type:'number',min:0,className:'cb-input mt-1',value:simAtt,onChange:e=>setSimAtt(Math.max(0,+e.target.value))})),
          h('label',{className:'text-xs font-semibold'},'Total Conducted',h('input',{type:'number',min:1,className:'cb-input mt-1',value:simTot,onChange:e=>setSimTot(Math.max(1,+e.target.value))}))
        ),
        h('div',{className:'cb-surface-2 rounded-xl p-3 flex items-center justify-between'},
          h('div',null,h('div',{className:'text-2xl font-bold'},`${simPct}%`),h('div',{className:'text-xs',style:{color:'var(--muted)'}},simPct>=75?`On target — you can miss ${simSkip} more class(es) and stay ≥ 75%.`:`Below 75% — attend the next ${simNeed} class(es) in a row to reach 75%.`)),
          h(Tag,{tone:attTone(simPct,75)},simPct>=75?'Safe':'Low')
        )
      )
    ),

    h('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'},subjects.map(s=>{
      const r=m[s.id]||{p:0,t:0},v=pct(r.p,r.t),tg=targets[s.id]||g;
      const msg=!r.t?'Mark classes to see plan.':v>=tg?`Safe! Can skip ${Math.floor(r.p*100/tg-r.t)} class(es) & keep ${tg}%.`:`Attend next ${Math.ceil((tg*r.t-100*r.p)/(100-tg))} class(es) to reach ${tg}%.`;
      return h(Card,{key:s.id},
        h('div',{className:'flex items-center justify-between'},h('h3',{className:'font-bold'},s.name),h(Tag,{tone:r.t?attTone(v,tg):'info'},r.t?`${v}%`:'No data')),
        h('div',{className:`cb-bar my-2.5 ${r.t?attTone(v,tg):''}`},h('i',{style:{width:`${v}%`}})),
        h('div',{className:'text-xs',style:{color:'var(--muted)'}},`Attended ${r.p} of ${r.t} conducted`),
        h('div',{className:'mt-2.5 flex items-center gap-2'},
          h('span',{className:'text-xs font-semibold',style:{color:'var(--muted)'}},'Target %'),
          h('input',{type:'number',min:50,max:99,className:'cb-input w-20 py-1 text-xs',value:tg,onChange:e=>setTargets({...targets,[s.id]:Math.min(99,Math.max(50,+e.target.value||75))})})
        ),
        h('div',{className:'text-xs font-semibold mt-1',style:{color:v>=tg?'var(--ok)':'var(--bad)'}},msg)
      );
    })),

    h(Card,null,
      h('h2',{className:'font-bold text-base mb-3'},'Attendance History'),
      att.history.length?h('div',{className:'divide-y',style:{borderColor:'var(--line)'}},att.history.map(h0=>
        h('div',{key:h0.id,className:'py-2 flex items-center justify-between text-sm'},
          h('span',null,h('b',null,h0.day),' · ',h0.name),
          h('div',{className:'flex items-center gap-2'},h(Tag,{tone:h0.present?'ok':'bad'},h0.present?'Present':'Absent'),h('button',{className:'text-xs text-red-500 font-semibold',onClick:()=>{api(`attendance/${h0.id}`,'DELETE');toast('Entry removed')}},'Remove'))
        )
      )):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No attendance history yet.')
    )
  );
}

// 6. Study Material Hub
function StudyView({user,prefs,toast}){
  const[sem,setSem]=useState('All');
  const[type,setType]=useState('All');
  const[q,setQ]=useState('');
  const[savedOnly,setSavedOnly]=useState(false);
  const[fSem,setFSem]=useState(user.semester==='All'?'Sem 4':(user.semester||'Sem 4'));
  const[fType,setFType]=useState('Subject Notes');
  const[fSub,setFSub]=useState('');
  const[fTitle,setFTitle]=useState('');
  const[fUrl,setFUrl]=useState('');

  const allRes=api('study');
  const approved=allRes.filter(r=>r.status==='approved');
  const pendingMine=allRes.filter(r=>r.status==='pending');
  const sems=['All','Sem 1','Sem 2','Sem 3','Sem 4','Sem 5','Sem 6','Sem 7','Sem 8'];
  const types=['All','Subject Notes','Previous Year Papers','Lab Manuals','Assignment Resources','Academic Links'];
  const list=approved.filter(x=>(sem==='All'||x.sem===sem)&&(type==='All'||x.type===type)&&(!savedOnly||x.saved)&&(!q||`${x.title} ${x.subject} ${x.type}`.toLowerCase().includes(q.toLowerCase())));

  const submitRes=e=>{
    e.preventDefault();
    const res=api('study','POST',{sem:fSem,type:fType,subject:fSub,title:fTitle,url:fUrl});
    setFSub('');setFTitle('');setFUrl('');
    toast(res.status==='approved'?'Study material published!':'Submitted for admin review before publishing.');
  };

  const dlResource=r=>{
    const txt=`Campus Buddy Study Resource\nTitle: ${r.title}\nSubject: ${r.subject} (${r.sem})\nType: ${r.type}\nLink: ${r.url}\n`;
    const blob=new Blob([txt],{type:'text/plain'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${r.title.replace(/[^a-z0-9]+/gi,'_')}.txt`;a.click();
    toast('Resource info downloaded');
  };

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Study Material Hub',sub:'Semester notes, previous-year papers, lab manuals & academic links (uploads publish after admin approval)'}),

    h(Card,null,
      h('h3',{className:'font-bold text-base mb-1'},'Submit a Study Resource'),
      h('p',{className:'text-xs mb-3',style:{color:'var(--muted)'}},user.role==='admin'?'As Admin, uploads publish immediately.':'Student submissions are reviewed by an Administrator before appearing in the public library.'),
      h('form',{onSubmit:submitRes,className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'},
        h('select',{className:'cb-input',value:fSem,onChange:e=>setFSem(e.target.value)},sems.slice(1).map(s=>h('option',{key:s},s))),
        h('select',{className:'cb-input',value:fType,onChange:e=>setFType(e.target.value)},types.slice(1).map(t=>h('option',{key:t},t))),
        h('input',{className:'cb-input',placeholder:'Subject (e.g. Operating Systems)',value:fSub,onChange:e=>setFSub(e.target.value),required:true}),
        h('input',{className:'cb-input',placeholder:'Resource Title',value:fTitle,onChange:e=>setFTitle(e.target.value),required:true}),
        h('input',{type:'url',className:'cb-input',placeholder:'Resource URL (https://...)',value:fUrl,onChange:e=>setFUrl(e.target.value),required:true}),
        h('button',{type:'submit',className:'cb-btn'},'Submit for Approval')
      ),
      pendingMine.length>0&&h('div',{className:'mt-3 text-xs',style:{color:'var(--warn)'}},`${pendingMine.length} resource(s) currently awaiting Admin approval.`)
    ),

    h('div',{className:'cb-surface rounded-2xl p-3 flex flex-wrap items-center gap-2.5'},
      h('input',{className:'cb-input flex-1 min-w-[200px]',placeholder:'Search notes, PYQs, lab manuals...',value:q,onChange:e=>setQ(e.target.value)}),
      h('select',{className:'cb-input w-40',value:sem,onChange:e=>setSem(e.target.value)},sems.map(s=>h('option',{key:s,value:s},s==='All'?'All Semesters':s))),
      h('label',{className:'flex items-center gap-2 text-xs font-semibold cursor-pointer px-2'},h('input',{type:'checkbox',checked:savedOnly,onChange:e=>setSavedOnly(e.target.checked)}),'Saved only')
    ),
    h('div',{className:'flex flex-wrap gap-1.5'},types.map(t=>
      h('button',{key:t,type:'button',className:`px-3 py-1.5 rounded-full text-xs font-semibold border ${type===t?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setType(t)},t)
    )),

    list.length?h('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'},list.map(r=>
      h(Card,{key:r.id,className:'flex flex-col justify-between'},
        h('div',null,
          h('div',{className:'flex items-center justify-between gap-2'},h(Tag,null,r.sem),h(Tag,{tone:'violet'},r.type)),
          h('h3',{className:'font-bold text-base mt-2.5'},r.title),
          h('p',{className:'text-xs mt-1',style:{color:'var(--muted)'}},`${r.subject} · Shared by ${r.author}`)
        ),
        h('div',{className:'flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t',style:{borderColor:'var(--line)'}},
          h('div',{className:'flex gap-2'},
            h('a',{href:r.url,target:'_blank',rel:'noopener noreferrer',className:'cb-btn text-xs py-1.5 px-3'},'Open'),
            h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5 px-2.5',onClick:()=>dlResource(r)},'Download')
          ),
          h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5 px-2.5',onClick:()=>{api(`study/${r.id}/bookmark`,'POST');toast(r.saved?'Removed bookmark':'Saved to Profile')}},r.saved?'Saved ★':'Save ☆')
        )
      )
    )):h(EmptyState,{title:'No study materials matched',sub:'Adjust semester or resource type filters.'})
  );
}

// 8. Campus Navigation
function MapView(){
  const locs=api('locations');
  const[activeId,setActiveId]=useState('quad');
  const[q,setQ]=useState('');
  const[cat,setCat]=useState('All');
  const cats=['All','Academic Buildings','Departments','Classrooms','Laboratories','Library','Auditorium','Cafeteria','Event Locations'];
  const filtered=locs.filter(l=>(cat==='All'||l.cat===cat)&&(!q||`${l.name} ${l.rooms} ${l.cat}`.toLowerCase().includes(q.toLowerCase())));
  const active=locs.find(l=>l.id===activeId)||locs[0];

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Campus Navigation',sub:'Interactive demonstration map for academic blocks, labs, library, auditorium & cafeteria'}),
    h('div',{className:'cb-surface-2 rounded-xl p-3 text-xs',style:{color:'var(--muted)'}},
      h('b',{style:{color:'var(--text)'}},'Demonstration Map Notice: '),'Building layout and rooms below are clearly marked demonstration campus locations for navigation preview—not an official institutional GIS map.'
    ),
    h('div',{className:'cb-surface rounded-2xl p-3'},h('input',{className:'cb-input',placeholder:'Search buildings, laboratories, library, auditorium, cafeteria...',value:q,onChange:e=>setQ(e.target.value)})),
    h('div',{className:'flex flex-wrap gap-1.5'},cats.map(c=>
      h('button',{key:c,type:'button',className:`px-3 py-1.5 rounded-full text-xs font-semibold border ${cat===c?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setCat(c)},c)
    )),
    h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('div',{className:'flex items-center justify-between mb-2'},h('h3',{className:'font-bold'},'Interactive Blueprint (Demo)'),h('span',{className:'text-xs',style:{color:'var(--muted)'}},'Tap a building')),
        h('div',{className:'cb-surface-2 rounded-xl p-2'},
          h('svg',{viewBox:'0 0 620 400',className:'w-full h-auto rounded-lg block'},
            h('rect',{width:620,height:400,fill:'var(--surface)',rx:10}),
            h('path',{d:'M120 140 L120 310 M280 130 L280 275 M185 215 L400 215 M300 95 L425 95',stroke:'var(--line)',strokeWidth:10,strokeLinecap:'round'}),
            locs.map(l=>{
              const on=l.id===active.id,hit=filtered.some(f=>f.id===l.id);
              return h('g',{key:l.id,className:`map-node ${on?'active':''}`,style:{opacity:hit?1:.28},onClick:()=>setActiveId(l.id)},
                h('rect',{x:l.x,y:l.y,width:l.w,height:l.h,rx:12,fill:on?'rgba(37,99,255,.16)':'var(--surface-2)',stroke:on?'#2563ff':'#94a3b8',strokeWidth:1.5}),
                h('text',{x:l.x+l.w/2,y:l.y+l.h/2-4,textAnchor:'middle',fontSize:11,fontWeight:700,fill:'var(--text)'},l.name.split('(')[0].trim()),
                h('text',{x:l.x+l.w/2,y:l.y+l.h/2+13,textAnchor:'middle',fontSize:9.5,fill:'var(--muted)'},l.cat)
              );
            })
          )
        )
      ),
      h('div',{className:'space-y-4'},
        h(Card,{className:'border-blue-500'},
          h(Tag,{tone:'violet'},active.cat),
          h('h2',{className:'text-lg font-bold mt-2'},active.name),
          h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},`Floors: ${active.floor} · Hours: ${active.hours}`),
          h('p',{className:'text-sm mt-2'},h('b',null,'Inside: '),active.rooms),
          h('p',{className:'text-xs mt-1',style:{color:'var(--muted)'}},`Directions: ${active.hint}`)
        ),
        h(Card,null,
          h('h3',{className:'font-bold mb-2'},`Directory (${filtered.length})`),
          filtered.length?h('div',{className:'divide-y',style:{borderColor:'var(--line)'}},filtered.map(l=>
            h('div',{key:l.id,className:'py-2.5 flex items-center justify-between gap-2 cursor-pointer',onClick:()=>setActiveId(l.id)},
              h('div',null,h('div',{className:'font-semibold text-sm'},l.name),h('div',{className:'text-xs',style:{color:'var(--muted)'}},l.rooms)),
              h(Tag,null,l.cat)
            )
          )):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No locations matched your search.')
        )
      )
    )
  );
}
