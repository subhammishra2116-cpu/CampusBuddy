// 4. Campus Events Hub
function EventsView({user,toast}){
  const[q,setQ]=useState('');
  const[cat,setCat]=useState('All');
  const[title,setTitle]=useState('');
  const[kind,setKind]=useState('Hackathon');
  const[day,setDay]=useState(addDays(3));
  const[time,setTime]=useState('15:00');
  const[deadline,setDeadline]=useState(addDays(2));
  const[venue,setVenue]=useState('');
  const[descr,setDescr]=useState('');
  const[img,setImg]=useState('');

  const all=api('events');
  const approved=all.filter(e=>e.approved);
  const pendingCount=all.filter(e=>!e.approved).length;
  const list=approved.filter(e=>(cat==='All'||e.kind===cat)&&(!q||`${e.title} ${e.venue} ${e.descr}`.toLowerCase().includes(q.toLowerCase()))).sort((a,b)=>a.day>b.day?1:-1);

  const submitEv=e=>{
    e.preventDefault();
    const res=api('events','POST',{title,kind,day,time,deadline,venue,descr,image:img});
    setTitle('');setVenue('');setDescr('');setImg('');
    toast(res.approved?'Event published!':'Event submitted for admin approval.');
  };

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Campus Events Hub',sub:'Hackathons, coding competitions, workshops, cultural fests, clubs & internships'}),

    h(Card,null,
      h('h3',{className:'font-bold text-base mb-1'},user.role==='admin'?'Publish New Event':'Submit an Event (Admin Approval Required)'),
      h('p',{className:'text-xs mb-3',style:{color:'var(--muted)'}},user.role==='admin'?'Published immediately to Events Hub.':'Non-admin submissions appear after Administrator review.'),
      h('form',{onSubmit:submitEv,className:'space-y-2.5'},
        h('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'},
          h('input',{className:'cb-input',placeholder:'Event Name *',value:title,onChange:e=>setTitle(e.target.value),required:true}),
          h('select',{className:'cb-input',value:kind,onChange:e=>setKind(e.target.value)},EVENT_CATS.map(c=>h('option',{key:c},c))),
          h('input',{className:'cb-input',placeholder:'Location * (e.g. Demo Auditorium)',value:venue,onChange:e=>setVenue(e.target.value),required:true}),
          h('label',{className:'text-xs font-semibold'},'Event Date',h('input',{type:'date',className:'cb-input mt-1',value:day,onChange:e=>setDay(e.target.value),required:true})),
          h('label',{className:'text-xs font-semibold'},'Time',h('input',{type:'time',className:'cb-input mt-1',value:time,onChange:e=>setTime(e.target.value),required:true})),
          h('label',{className:'text-xs font-semibold'},'Registration Deadline',h('input',{type:'date',className:'cb-input mt-1',value:deadline,onChange:e=>setDeadline(e.target.value),required:true}))
        ),
        h('textarea',{className:'cb-input',rows:2,placeholder:'Event details...',value:descr,onChange:e=>setDescr(e.target.value),required:true}),
        h('div',{className:'flex flex-wrap items-center justify-between gap-2'},
          h('label',{className:'text-xs font-semibold'},'Event Banner (optional) ',h('input',{type:'file',accept:'image/*',className:'text-xs ml-2',onChange:e=>pickImage(e.target.files[0],setImg,toast)})),
          h('button',{type:'submit',className:'cb-btn'},user.role==='admin'?'Publish Event':'Submit for Review')
        )
      ),
      pendingCount>0&&h('div',{className:'text-xs mt-2',style:{color:'var(--warn)'}},`${pendingCount} event submission(s) pending admin review.`)
    ),

    h('div',{className:'cb-surface rounded-2xl p-3'},h('input',{className:'cb-input',placeholder:'Search hackathons, workshops, internships, locations...',value:q,onChange:e=>setQ(e.target.value)})),
    h('div',{className:'flex flex-wrap gap-1.5'},['All',...EVENT_CATS].map(c=>
      h('button',{key:c,type:'button',className:`px-3 py-1.5 rounded-full text-xs font-semibold border ${cat===c?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setCat(c)},c)
    )),

    list.length?h('div',{className:'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'},list.map(ev=>{
      const status=ev.day<today()?'Completed':ev.deadline<today()?'Registration Closed':ev.day===today()?'Happening Today':'Open';
      return h(Card,{key:ev.id,className:'flex flex-col justify-between overflow-hidden p-0'},
        h('div',null,
          h('img',{src:ev.image,alt:ev.title,className:'w-full h-36 object-cover'}),
          h('div',{className:'p-4'},
            h('div',{className:'flex flex-wrap items-center justify-between gap-1.5'},
              h(Tag,{tone:'violet'},ev.kind),
              h(Tag,{tone:status==='Open'||status==='Happening Today'?'ok':'warn'},`${status} · ${until(ev.day)}`)
            ),
            h('h3',{className:'font-bold text-base mt-2.5'},ev.title),
            h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},`${ev.day} · ${ev.time} · ${ev.venue}`),
            h('div',{className:'text-xs mt-0.5',style:{color:'var(--muted)'}},`Deadline: ${ev.deadline}`),
            h('p',{className:'text-sm mt-2.5'},ev.descr)
          )
        ),
        h('div',{className:'px-4 pb-4 pt-3 border-t flex items-center justify-between gap-2',style:{borderColor:'var(--line)'}},
          h('span',{className:'text-xs',style:{color:'var(--muted)'}},`${ev.n} registered`),
          h('div',{className:'flex gap-2'},
            h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5 px-2.5',onClick:()=>{api(`events/${ev.id}/save`,'POST');toast(ev.saved?'Removed from saved':'Saved to Profile')}},ev.saved?'Saved ★':'Save ☆'),
            ev.day>=today()&&h('button',{type:'button',className:`text-xs py-1.5 px-3 ${ev.mine?'cb-btn-ghost':'cb-btn'}`,onClick:()=>{api(`events/${ev.id}/register`,'POST');toast(ev.mine?'Registration cancelled':'Registered!')}},ev.mine?'Registered ✓':'Register')
          )
        )
      );
    })):h(EmptyState,{title:'No matching events',sub:'Try another category or keyword.'})
  );
}

// 5. Lost & Found Hub
function LostFoundView({user,toast}){
  const[q,setQ]=useState('');
  const[kindF,setKindF]=useState('');
  const[catF,setCatF]=useState('All');
  const[statusF,setStatusF]=useState('');
  const[kind,setKind]=useState('lost');
  const[title,setTitle]=useState('');
  const[cat,setCat]=useState(LF_CATS[0]);
  const[place,setPlace]=useState('');
  const[date,setDate]=useState(today());
  const[descr,setDescr]=useState('');
  const[img,setImg]=useState('');

  const items=api('items').filter(x=>(!kindF||x.kind===kindF)&&(catF==='All'||x.category===catF)&&(!statusF||x.status===statusF)&&(!q||`${x.title} ${x.category} ${x.place} ${x.descr}`.toLowerCase().includes(q.toLowerCase())));

  const submit=e=>{
    e.preventDefault();
    api('items','POST',{kind,title,category:cat,place,date,descr,image:img});
    setTitle('');setPlace('');setDescr('');setImg('');
    toast('Lost & Found report posted');
  };

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Lost & Found Hub',sub:'Report lost or found items & contact owners safely without exposing personal phone numbers'}),

    h(Card,null,
      h('h3',{className:'font-bold text-base mb-3'},'Report an Item'),
      h('form',{onSubmit:submit,className:'space-y-2.5'},
        h('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'},
          h('select',{className:'cb-input',value:kind,onChange:e=>setKind(e.target.value)},h('option',{value:'lost'},'I Lost Something'),h('option',{value:'found'},'I Found Something')),
          h('input',{className:'cb-input',placeholder:'Item Name *',value:title,onChange:e=>setTitle(e.target.value),required:true}),
          h('select',{className:'cb-input',value:cat,onChange:e=>setCat(e.target.value)},LF_CATS.map(c=>h('option',{key:c},c))),
          h('input',{className:'cb-input',placeholder:'Location * (e.g. Demo Library Floor 2)',value:place,onChange:e=>setPlace(e.target.value),required:true}),
          h('input',{type:'date',className:'cb-input',value:date,max:today(),onChange:e=>setDate(e.target.value),required:true}),
          h('label',{className:'text-xs font-semibold flex items-center gap-2'},'Photo:',h('input',{type:'file',accept:'image/*',className:'text-xs',onChange:e=>pickImage(e.target.files[0],setImg,toast)}))
        ),
        h('textarea',{className:'cb-input',rows:2,placeholder:'Description (do not include personal phone numbers — Campus Buddy relays messages safely)...',value:descr,onChange:e=>setDescr(e.target.value),required:true}),
        h('button',{type:'submit',className:'cb-btn'},'Submit Report')
      )
    ),

    h('div',{className:'cb-surface rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5'},
      h('input',{className:'cb-input',placeholder:'Search item, location, description...',value:q,onChange:e=>setQ(e.target.value)}),
      h('select',{className:'cb-input',value:kindF,onChange:e=>setKindF(e.target.value)},h('option',{value:''},'All Types (Lost & Found)'),h('option',{value:'lost'},'Lost Only'),h('option',{value:'found'},'Found Only')),
      h('select',{className:'cb-input',value:catF,onChange:e=>setCatF(e.target.value)},['All',...LF_CATS].map(c=>h('option',{key:c,value:c},c==='All'?'All Categories':c))),
      h('select',{className:'cb-input',value:statusF,onChange:e=>setStatusF(e.target.value)},h('option',{value:''},'Any Status'),h('option',{value:'open'},'Open'),h('option',{value:'claimed'},'Claimed'),h('option',{value:'recovered'},'Recovered'))
    ),

    items.length?h('div',{className:'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'},items.map(it=>
      h(Card,{key:it.id},
        it.image&&h('img',{src:it.image,alt:it.title,className:'w-full h-36 object-cover rounded-xl mb-3'}),
        h('div',{className:'flex items-center justify-between gap-2'},
          h(Tag,{tone:it.kind==='lost'?'bad':'ok'},it.kind.toUpperCase()),
          h(Tag,{tone:it.status==='recovered'?'ok':'warn'},it.status)
        ),
        h('h3',{className:'font-bold text-base mt-2.5'},it.title),
        h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},`${it.category} · ${it.place} · ${it.date}`),
        h('p',{className:'text-sm mt-2'},it.descr),
        h(SafeThread,{endpoint:`items/${it.id}/messages`,mine:it.mine,toast}),
        (it.mine||user.role==='admin')&&it.status!=='recovered'&&h('button',{type:'button',className:'cb-btn text-xs w-full mt-2',onClick:()=>{api(`items/${it.id}/status`,'POST',{status:'recovered'});toast('Marked as recovered')}},'Mark as Recovered ✓')
      )
    )):h(EmptyState,{title:'No items matched',sub:'Adjust filters or report an item above.'})
  );
}

// 9. Clubs & Student Community
function ClubsView({user,toast}){
  const[cat,setCat]=useState('All');
  const[q,setQ]=useState('');
  const[clubId,setClubId]=useState('');
  const[title,setTitle]=useState('');
  const[body,setBody]=useState('');

  const data=api('clubs');
  const cats=['All','Coding Clubs','Robotics Clubs','Cultural Clubs','Sports Clubs','Technical Societies'];
  const clubs=data.clubs.filter(c=>(cat==='All'||c.cat===cat)&&(!q||`${c.name} ${c.descr}`.toLowerCase().includes(q.toLowerCase())));
  const approvedUpdates=data.updates.filter(u=>u.status==='approved');
  const pendingUpdates=data.updates.filter(u=>u.status==='pending');
  const canPost=user.role==='admin'||user.role==='club_rep';

  const postUpdate=e=>{
    e.preventDefault();
    const res=api('club-updates','POST',{clubId:clubId||data.clubs[0]?.id,title,body});
    setTitle('');setBody('');
    toast(res.status==='approved'?'Club update published!':'Submitted for Admin approval.');
  };

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Clubs & Student Community',sub:'Coding, robotics, cultural, sports & technical societies'}),

    h('div',{className:'cb-surface rounded-2xl p-3'},h('input',{className:'cb-input',placeholder:'Search clubs & societies...',value:q,onChange:e=>setQ(e.target.value)})),
    h('div',{className:'flex flex-wrap gap-1.5'},cats.map(c=>
      h('button',{key:c,type:'button',className:`px-3 py-1.5 rounded-full text-xs font-semibold border ${cat===c?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setCat(c)},c)
    )),

    h('div',{className:'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'},clubs.map(c=>
      h(Card,{key:c.id,className:'flex flex-col justify-between'},
        h('div',null,
          h('div',{className:'flex items-center justify-between'},h(Tag,{tone:'violet'},c.cat),h('span',{className:'text-xs',style:{color:'var(--muted)'}},`${c.count} members`)),
          h('h3',{className:'font-bold text-base mt-2.5'},c.name),
          h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},c.meetup),
          h('p',{className:'text-sm mt-2'},c.descr)
        ),
        h('button',{type:'button',className:`mt-4 w-full text-xs py-2 ${c.joined?'cb-btn-ghost':'cb-btn'}`,onClick:()=>{api(`clubs/${c.id}/join`,'POST');toast(c.joined?'Left club':'Joined club!')}},c.joined?'Joined ✓ (Leave)':'Participate / Join Club')
      )
    )),

    h(Card,null,
      h('div',{className:'flex flex-wrap items-center justify-between gap-2 mb-3'},
        h('h2',{className:'font-bold text-base'},'Club Announcements & Event Updates'),
        !canPost&&h('span',{className:'text-xs',style:{color:'var(--muted)'}},'Only authorized Club Representatives & Admins can post updates')
      ),
      canPost&&h('form',{onSubmit:postUpdate,className:'space-y-2.5 mb-5 pb-4 border-b',style:{borderColor:'var(--line)'}},
        h('div',{className:'grid grid-cols-1 sm:grid-cols-2 gap-2.5'},
          h('select',{className:'cb-input',value:clubId||data.clubs[0]?.id,onChange:e=>setClubId(e.target.value)},data.clubs.map(c=>h('option',{key:c.id,value:c.id},c.name))),
          h('input',{className:'cb-input',placeholder:'Update Title *',value:title,onChange:e=>setTitle(e.target.value),required:true})
        ),
        h('textarea',{className:'cb-input',rows:2,placeholder:'Announcement / club event details...',value:body,onChange:e=>setBody(e.target.value),required:true}),
        h('div',{className:'flex items-center justify-between gap-2'},
          h('span',{className:'text-xs',style:{color:'var(--muted)'}},user.role==='admin'?'Publishes immediately.':'Requires Admin approval before publishing.'),
          h('button',{type:'submit',className:'cb-btn text-xs'},'Publish Update')
        ),
        pendingUpdates.length>0&&h('div',{className:'text-xs',style:{color:'var(--warn)'}},`${pendingUpdates.length} club update(s) awaiting admin approval.`)
      ),
      approvedUpdates.length?h('div',{className:'space-y-3'},approvedUpdates.map(u=>{
        const cl=data.clubs.find(c=>c.id===u.clubId);
        return h('div',{key:u.id,className:'cb-surface-2 rounded-xl p-3.5'},
          h('div',{className:'flex items-center justify-between gap-2'},h(Tag,null,cl?cl.name:'Club'),h('span',{className:'text-xs',style:{color:'var(--muted)'}},`${u.author} · ${u.created}`)),
          h('h4',{className:'font-bold text-sm mt-2'},u.title),
          h('p',{className:'text-sm mt-1',style:{color:'var(--muted)'}},u.body)
        );
      })):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No approved club updates yet.')
    )
  );
}

// 10. Student Marketplace
function MarketplaceView({toast}){
  const[q,setQ]=useState('');
  const[catF,setCatF]=useState('All');
  const[modeF,setModeF]=useState('All');
  const[sort,setSort]=useState('new');
  const[title,setTitle]=useState('');
  const[cat,setCat]=useState(MARKET_CATS[0]);
  const[mode,setMode]=useState('Sell');
  const[price,setPrice]=useState(250);
  const[exchange,setExchange]=useState('');
  const[place,setPlace]=useState('');
  const[descr,setDescr]=useState('');
  const[img,setImg]=useState('');

  let list=api('market').filter(x=>(catF==='All'||x.cat===catF)&&(modeF==='All'||x.mode===modeF)&&(!q||`${x.title} ${x.cat} ${x.descr}`.toLowerCase().includes(q.toLowerCase())));
  if(sort==='low')list=[...list].sort((a,b)=>a.price-b.price);
  if(sort==='high')list=[...list].sort((a,b)=>b.price-a.price);

  const postItem=e=>{
    e.preventDefault();
    api('market','POST',{title,cat,mode,price,exchange,place,descr,image:img});
    setTitle('');setExchange('');setPlace('');setDescr('');setImg('');
    toast('Listing posted');
  };

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Student Marketplace',sub:'Buy, sell or exchange books, calculators & study gear safely',right:h(Tag,{tone:'ok'},'Verified Student Access ✓')}),

    h(Card,null,
      h('h3',{className:'font-bold text-base mb-3'},'List an Item'),
      h('form',{onSubmit:postItem,className:'space-y-2.5'},
        h('div',{className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'},
          h('input',{className:'cb-input',placeholder:'Product Name *',value:title,onChange:e=>setTitle(e.target.value),required:true}),
          h('select',{className:'cb-input',value:cat,onChange:e=>setCat(e.target.value)},MARKET_CATS.map(c=>h('option',{key:c},c))),
          h('select',{className:'cb-input',value:mode,onChange:e=>setMode(e.target.value)},h('option',null,'Sell'),h('option',null,'Exchange'),h('option',null,'Free')),
          mode==='Sell'&&h('input',{type:'number',min:0,className:'cb-input',placeholder:'Price (₹)',value:price,onChange:e=>setPrice(e.target.value)}),
          mode==='Exchange'&&h('input',{className:'cb-input',placeholder:'Exchange for...',value:exchange,onChange:e=>setExchange(e.target.value)}),
          h('input',{className:'cb-input',placeholder:'Campus Pickup Spot *',value:place,onChange:e=>setPlace(e.target.value),required:true}),
          h('label',{className:'text-xs font-semibold flex items-center gap-2'},'Photo:',h('input',{type:'file',accept:'image/*',className:'text-xs',onChange:e=>pickImage(e.target.files[0],setImg,toast)}))
        ),
        h('textarea',{className:'cb-input',rows:2,placeholder:'Condition & details (no phone numbers)...',value:descr,onChange:e=>setDescr(e.target.value),required:true}),
        h('button',{type:'submit',className:'cb-btn'},'Publish Listing')
      )
    ),

    h('div',{className:'cb-surface rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5'},
      h('input',{className:'cb-input',placeholder:'Search books, calculators...',value:q,onChange:e=>setQ(e.target.value)}),
      h('select',{className:'cb-input',value:modeF,onChange:e=>setModeF(e.target.value)},h('option',{value:'All'},'All Modes'),h('option',null,'Sell'),h('option',null,'Exchange'),h('option',null,'Free')),
      h('select',{className:'cb-input',value:sort,onChange:e=>setSort(e.target.value)},h('option',{value:'new'},'Newest First'),h('option',{value:'low'},'Price: Low → High'),h('option',{value:'high'},'Price: High → Low'))
    ),
    h('div',{className:'flex flex-wrap gap-1.5'},['All',...MARKET_CATS].map(c=>
      h('button',{key:c,type:'button',className:`px-3 py-1.5 rounded-full text-xs font-semibold border ${catF===c?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setCatF(c)},c)
    )),

    list.length?h('div',{className:'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'},list.map(x=>
      h(Card,{key:x.id},
        x.image&&h('img',{src:x.image,alt:x.title,className:'w-full h-36 object-cover rounded-xl mb-3'}),
        h('div',{className:'flex items-center justify-between gap-2'},
          h(Tag,{tone:'violet'},x.cat),
          h(Tag,{tone:x.mode==='Free'?'ok':x.mode==='Exchange'?'warn':'info'},x.mode==='Sell'?`₹${x.price}`:x.mode)
        ),
        h('h3',{className:'font-bold text-base mt-2.5'},x.title),
        h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},`${x.condition} · Pickup: ${x.place}`),
        x.exchange&&h('div',{className:'text-xs mt-0.5'},h('b',null,'Swap for: '),x.exchange),
        h('p',{className:'text-sm mt-2'},x.descr),
        h(SafeThread,{endpoint:`market/${x.id}/messages`,mine:x.mine,toast}),
        h('button',{type:'button',className:'text-xs font-semibold text-red-500 mt-2 underline',onClick:()=>{api(`market/${x.id}/report`,'POST');toast('Listing reported to Admin for review')}},`Report listing${x.reports?` (${x.reports})`:''}`)
      )
    )):h(EmptyState,{title:'No listings matched',sub:'Try another filter or post an item.'})
  );
}

// 11. Campus Voice – Feedback & Polls
function VoiceView({toast}){
  const[cat,setCat]=useState('Campus Facility');
  const[title,setTitle]=useState('');
  const[body,setBody]=useState('');
  const[anon,setAnon]=useState(false);
  const[pollQ,setPollQ]=useState('');
  const[opt1,setOpt1]=useState('');
  const[opt2,setOpt2]=useState('');
  const[opt3,setOpt3]=useState('');

  const data=api('voice');

  const submitSug=e=>{
    e.preventDefault();
    api('suggestions','POST',{category:cat,title,body,anonymous:anon});
    setTitle('');setBody('');setAnon(false);
    toast('Suggestion submitted');
  };
  const createPoll=e=>{
    e.preventDefault();
    api('polls','POST',{question:pollQ,options:[opt1,opt2,opt3]});
    setPollQ('');setOpt1('');setOpt2('');setOpt3('');
    toast('Poll created');
  };

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Campus Voice — Feedback & Polls',sub:'Share campus suggestions, app feedback & vote in live student polls'}),

    h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-2'},'Submit Campus Suggestion / Feedback'),
        h('form',{onSubmit:submitSug,className:'space-y-2.5'},
          h('select',{className:'cb-input',value:cat,onChange:e=>setCat(e.target.value)},h('option',null,'Campus Facility'),h('option',null,'Campus Buddy App'),h('option',null,'Academics & Labs'),h('option',null,'Events & Student Life')),
          h('input',{className:'cb-input',placeholder:'Suggestion Title *',value:title,onChange:e=>setTitle(e.target.value),required:true}),
          h('textarea',{className:'cb-input',rows:2,placeholder:'Describe your idea or feedback...',value:body,onChange:e=>setBody(e.target.value),required:true}),
          h('div',{className:'cb-surface-2 rounded-xl p-2.5 text-xs',style:{color:'var(--muted)'}},
            h('label',{className:'flex items-center gap-2 font-semibold cursor-pointer',style:{color:'var(--text)'}},
              h('input',{type:'checkbox',checked:anon,onChange:e=>setAnon(e.target.checked)}),
              'Submit anonymously'
            ),
            h('p',{className:'mt-1 mb-0'},'Privacy note: When enabled, your name is hidden on Campus Voice and displayed as "Anonymous Student".')
          ),
          h('button',{type:'submit',className:'cb-btn w-full'},'Submit Suggestion')
        )
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-2'},'Create a Student Poll'),
        h('form',{onSubmit:createPoll,className:'space-y-2.5'},
          h('input',{className:'cb-input',placeholder:'Poll Question *',value:pollQ,onChange:e=>setPollQ(e.target.value),required:true}),
          h('input',{className:'cb-input',placeholder:'Option 1 *',value:opt1,onChange:e=>setOpt1(e.target.value),required:true}),
          h('input',{className:'cb-input',placeholder:'Option 2 *',value:opt2,onChange:e=>setOpt2(e.target.value),required:true}),
          h('input',{className:'cb-input',placeholder:'Option 3 (optional)',value:opt3,onChange:e=>setOpt3(e.target.value)}),
          h('button',{type:'submit',className:'cb-btn w-full'},'Launch Poll')
        )
      )
    ),

    h('div',null,
      h('h2',{className:'font-bold text-base mb-3'},'Live Student Polls'),
      h('div',{className:'grid grid-cols-1 md:grid-cols-3 gap-4'},data.polls.map(pl=>
        h(Card,{key:pl.id},
          h('h3',{className:'font-bold text-sm mb-3'},pl.question),
          h('div',{className:'space-y-2'},pl.options.map(o=>{
            const p=pl.total?Math.round(o.votes*100/pl.total):0;
            const picked=pl.myVote===o.id;
            return h('button',{key:o.id,type:'button',className:`w-full text-left p-2.5 rounded-xl border transition ${picked?'border-blue-500 cb-surface-2':'cb-surface'}`,onClick:()=>{api(`polls/${pl.id}/vote`,'POST',{optionId:o.id});toast('Vote recorded')}},
              h('div',{className:'flex justify-between text-xs font-semibold mb-1'},h('span',null,o.label,picked?' ✓':''),h('span',null,`${p}% (${o.votes})`)),
              h('div',{className:'cb-bar'},h('i',{style:{width:`${p}%`}}))
            );
          })),
          h('div',{className:'text-xs mt-2',style:{color:'var(--muted)'}},`${pl.total} total votes`)
        )
      ))
    ),

    h('div',null,
      h('h2',{className:'font-bold text-base mb-3'},'Student Suggestions & Status'),
      h('div',{className:'space-y-3'},data.suggestions.map(s=>
        h(Card,{key:s.id,className:'flex flex-wrap items-center justify-between gap-3'},
          h('div',{className:'flex-1 min-w-[220px]'},
            h('div',{className:'flex flex-wrap items-center gap-2'},h(Tag,{tone:'violet'},s.category),h(Tag,{tone:s.status==='Completed'||s.status==='Planned'?'ok':'warn'},s.status)),
            h('h3',{className:'font-bold text-base mt-1.5'},s.title),
            h('p',{className:'text-sm mt-1',style:{color:'var(--muted)'}},s.body),
            h('div',{className:'text-xs mt-1',style:{color:'var(--muted)'}},`By ${s.author} · ${s.created}`)
          ),
          h('button',{type:'button',className:`px-4 py-2 rounded-xl text-sm font-bold ${s.voted?'cb-btn':'cb-btn-ghost'}`,onClick:()=>{api(`suggestions/${s.id}/vote`,'POST');toast(s.voted?'Vote removed':'Upvoted!')}},`▲ ${s.votes}`)
        )
      ))
    )
  );
}

// 7. Campus AI Assistant
function AiAssistantView({user,prefs,go}){
  const[input,setInput]=useState('');
  const[typing,setTyping]=useState(false);
  const[chat,setChat]=useState([
    {role:'bot',src:'Verified Campus AI',text:`Hi ${user.name.split(' ')[0]}! Ask me about your timetable today, upcoming events, demonstration library/campus locations, 75% attendance calculator, or approved study materials. If verified info isn't available, I will let you know clearly.`}
  ]);

  const prompts=['What is my timetable today?','What are the upcoming campus events?','Where is the library?','How can I calculate my attendance?','Where can I find study materials?'];

  const ask=q=>{
    if(!q.trim()||typing)return;
    const text=q.trim();
    setChat(c=>[...c,{role:'user',text}]);
    setInput('');
    setTyping(true);

    setTimeout(()=>{
      const s=text.toLowerCase();
      const subjects=api('subjects'),att=api('attendance'),events=api('events').filter(e=>e.approved),study=api('study').filter(r=>r.status==='approved'),locs=api('locations');
      const wd=(new Date().getDay()+6)%7;
      let res=null;

      if(/timetable|today|class|schedule|subject/.test(s)){
        const list=subjects.flatMap(sub=>(sub.slots||[]).filter(l=>l.day===wd).map(l=>({...l,n:sub.name,r:sub.room,f:sub.faculty}))).sort((a,b)=>a.start>b.start?1:-1);
        res=list.length
          ?{src:'Verified · Smart Timetable',link:'classes',linkText:'Open Smart Timetable →',text:`Your classes today (${DAYS[wd]}):\n`+list.map(c=>`• ${c.start}–${c.end}: ${c.n} (${c.kind||'Lecture'})${c.r?' · '+c.r:''}`).join('\n')}
          :{src:'Verified · Smart Timetable',link:'classes',linkText:'Add your classes →',text:`No classes are scheduled for ${DAYS[wd]}. You can add your college subjects in Smart Timetable.`};
      }else if(/event|hackathon|workshop|coding|internship/.test(s)){
        const up=events.filter(e=>e.day>=today());
        res=up.length
          ?{src:'Verified · Events Hub',link:'events',linkText:'Open Events Hub →',text:'Upcoming approved campus events:\n'+up.slice(0,4).map(e=>`• ${e.title} (${e.kind}) — ${e.day} at ${e.time}, ${e.venue}`).join('\n')}
          :{src:'Verified · Events Hub',text:'No upcoming events are currently listed.'};
      }else if(/library|where|map|lab|cafeteria|auditorium|block|location/.test(s)){
        const match=locs.find(l=>s.includes(l.cat.toLowerCase())||l.name.toLowerCase().split(/\s+/).some(w=>w.length>3&&s.includes(w))||l.rooms.toLowerCase().split(/[\s,]+/).some(w=>w.length>3&&s.includes(w)));
        res=match
          ?{src:'Verified · Demo Campus Map',link:'map',linkText:`View ${match.name} →`,text:`${match.name} (${match.floor}, Hours: ${match.hours})\nRooms: ${match.rooms}\nDirections: ${match.hint}\n(Note: Demonstration map data.)`}
          :{src:'Information Not Available',unavail:true,link:'map',linkText:'Browse Campus Map →',text:'That specific location is not available in our verified map records.'};
      }else if(/attendance|calculate|75/.test(s)){
        const g=prefs.targetPct||75;
        const sum=subjects.map(sub=>{const r=att.summary.find(m=>m.sid===sub.id)||{p:0,t:0};return`• ${sub.name}: ${r.t?pct(r.p,r.t)+'% ('+r.p+'/'+r.t+')':'no entries'}`});
        res={src:'Verified · Attendance Calculator',link:'att',linkText:'Open Attendance Tracker →',text:`Formula: Attendance % = (Attended ÷ Conducted) × 100 (e.g., 60 ÷ 80 = 75%).\nYour current self-tracked status (Target ${g}%):\n`+(sum.join('\n')||'No subjects added yet.')};
      }else if(/study|material|note|paper|manual/.test(s)){
        res=study.length
          ?{src:'Verified · Study Material Hub',link:'materials',linkText:'Open Study Materials →',text:'Approved study resources available:\n'+study.slice(0,4).map(r=>`• ${r.title} (${r.sem} · ${r.type} · ${r.subject})`).join('\n')}
          :{src:'Information Not Available',unavail:true,text:'No approved study materials are currently available.'};
      }else{
        res={src:'Information Not Available',unavail:true,text:'Sorry, verified campus information for that question is not available. I can help with today’s timetable, upcoming events, demonstration campus map locations, 75% attendance calculation, and approved study materials.'};
      }
      setChat(c=>[...c,{role:'bot',...res}]);
      setTyping(false);
    },420);
  };

  return h('div',{className:'cb-fade space-y-4'},
    h(SectionHead,{title:'Campus AI Assistant',sub:'Grounded in verified Campus Buddy records — never invents unavailable facts'}),
    h('div',{className:'flex flex-wrap gap-1.5'},prompts.map(p=>
      h('button',{key:p,type:'button',className:'cb-btn-ghost text-xs py-1.5 px-3',onClick:()=>ask(p)},p)
    )),
    h(Card,{className:'p-0 overflow-hidden flex flex-col h-[58vh] min-h-[380px]'},
      h('div',{className:'flex-1 overflow-y-auto p-4 space-y-3'},
        chat.map((m,i)=>h('div',{key:i,className:`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${m.role==='user'?'cb-grad ml-auto':'cb-surface-2'}`},
          m.src&&h('div',{className:'mb-1.5'},h(Tag,{tone:m.unavail?'warn':'ok'},m.src)),
          h('div',null,m.text),
          m.link&&h('button',{type:'button',className:'text-xs font-bold text-blue-600 mt-2 block',onClick:()=>go(m.link)},m.linkText)
        )),
        typing&&h('div',{className:'cb-surface-2 rounded-2xl px-4 py-3 inline-flex items-center gap-1.5 w-fit'},
          h('span',{className:'cb-dot'}),h('span',{className:'cb-dot'}),h('span',{className:'cb-dot'}),
          h('span',{className:'text-xs ml-2',style:{color:'var(--muted)'}},'Checking verified records...')
        )
      ),
      h('form',{onSubmit:e=>{e.preventDefault();ask(input)},className:'p-3 border-t flex gap-2',style:{borderColor:'var(--line)'}},
        h('input',{className:'cb-input flex-1',placeholder:'Ask about timetable, events, library, attendance, or study materials...',value:input,onChange:e=>setInput(e.target.value),required:true}),
        h('button',{type:'submit',className:'cb-btn',disabled:typing},'Send')
      )
    )
  );
}

// 13. Notifications Center
function NotificationsView({go,toast}){
  const list=api('notifications');
  const unread=list.filter(n=>!n.read).length;
  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Notifications & Alerts',sub:`${unread} unread notification(s)`,right:unread>0&&h('button',{type:'button',className:'cb-btn-ghost text-xs',onClick:()=>{api('notifications/read-all','POST');toast('All marked as read')}},'Mark all as read')}),
    list.length?h('div',{className:'space-y-3'},list.map(n=>
      h(Card,{key:n.id,className:`flex flex-wrap items-center justify-between gap-3 ${!n.read?'border-blue-500':''}`},
        h('div',null,
          h('div',{className:'flex items-center gap-2'},h(Tag,{tone:!n.read?'info':'ok'},n.kind),h('span',{className:'text-xs',style:{color:'var(--muted)'}},n.time),!n.read&&h(Tag,{tone:'violet'},'New')),
          h('h3',{className:'font-bold text-sm mt-1.5'},n.title),
          h('p',{className:'text-xs mt-0.5',style:{color:'var(--muted)'}},n.body)
        ),
        h('div',{className:'flex gap-2'},
          n.link&&h('button',{type:'button',className:'cb-btn-ghost text-xs py-1 px-2.5',onClick:()=>{api(`notifications/${n.id}/read`,'POST');go(n.link)}},'Open'),
          !n.read&&h('button',{type:'button',className:'cb-btn text-xs py-1 px-2.5',onClick:()=>{api(`notifications/${n.id}/read`,'POST');toast('Marked read')}},'Mark read')
        )
      )
    )):h(EmptyState,{title:'You are all caught up',sub:'No notifications right now.'})
  );
}

// 14. Student Profile
function ProfileView({user,onUserUpdate,toast}){
  const[name,setName]=useState(user.name);
  const[dept,setDept]=useState(user.department||'CSE');
  const[sem,setSem]=useState(user.semester||'Sem 4');
  const[interests,setInterests]=useState((user.interests||[]).join(', '));
  const[avatar,setAvatar]=useState(user.avatar||'');

  const clubs=api('clubs').clubs.filter(c=>c.joined);
  const savedEv=api('events').filter(e=>e.saved);
  const savedStudy=api('study').filter(r=>r.saved);

  const save=e=>{
    e.preventDefault();
    const arr=interests.split(',').map(x=>x.trim()).filter(Boolean);
    const res=api('profile','POST',{name,department:dept,semester:sem,interests:arr,avatar});
    onUserUpdate(res.user);
    toast('Student profile updated');
  };

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Student Profile',sub:'Your academic profile, interests, joined clubs & saved resources (private info hidden)'}),
    h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('div',{className:'flex items-center gap-4 mb-4'},
          avatar?h('img',{src:avatar,alt:user.name,className:'w-16 h-16 rounded-2xl object-cover border'}):h('div',{className:'w-16 h-16 rounded-2xl cb-grad grid place-items-center text-xl font-bold'},(user.name||'S').slice(0,2).toUpperCase()),
          h('div',null,
            h('h2',{className:'font-bold text-lg'},user.name),
            h('div',{className:'text-xs',style:{color:'var(--muted)'}},`${dept} · ${sem} · Role: ${user.role}`),
            h('label',{className:'text-xs font-semibold text-blue-600 cursor-pointer mt-1 inline-block'},'Change profile picture',h('input',{type:'file',accept:'image/*',className:'hidden',onChange:e=>pickImage(e.target.files[0],setAvatar,toast)}))
          )
        ),
        h('form',{onSubmit:save,className:'space-y-2.5'},
          h('label',{className:'text-xs font-semibold'},'Student Name',h('input',{className:'cb-input mt-1',value:name,onChange:e=>setName(e.target.value),required:true})),
          h('div',{className:'grid grid-cols-2 gap-2.5'},
            h('label',{className:'text-xs font-semibold'},'Department',h('select',{className:'cb-input mt-1',value:dept,onChange:e=>setDept(e.target.value)},['CSE','IT','CSIT','ECE','EEE','Mechanical','Civil'].map(d=>h('option',{key:d},d)))),
            h('label',{className:'text-xs font-semibold'},'Semester',h('select',{className:'cb-input mt-1',value:sem,onChange:e=>setSem(e.target.value)},['Sem 1','Sem 2','Sem 3','Sem 4','Sem 5','Sem 6','Sem 7','Sem 8'].map(s=>h('option',{key:s},s))))
          ),
          h('label',{className:'text-xs font-semibold'},'Interests (comma-separated)',h('input',{className:'cb-input mt-1',value:interests,onChange:e=>setInterests(e.target.value),placeholder:'AI / ML, Web Dev, Robotics'})),
          h('button',{type:'submit',className:'cb-btn w-full'},'Save Profile')
        )
      ),

      h('div',{className:'space-y-4'},
        h(Card,null,
          h('h3',{className:'font-bold text-base mb-2'},`Joined Clubs (${clubs.length})`),
          clubs.length?h('div',{className:'flex flex-wrap gap-2'},clubs.map(c=>h(Tag,{key:c.id,tone:'violet'},c.name))):h('p',{className:'text-xs',style:{color:'var(--muted)'}},'No clubs joined yet.')
        ),
        h(Card,null,
          h('h3',{className:'font-bold text-base mb-2'},`Saved Events (${savedEv.length})`),
          savedEv.length?h('div',{className:'space-y-1.5 text-sm'},savedEv.map(e=>h('div',{key:e.id},h('b',null,e.title),' · ',h('span',{className:'text-xs',style:{color:'var(--muted)'}},e.day)))):h('p',{className:'text-xs',style:{color:'var(--muted)'}},'No saved events yet.')
        ),
        h(Card,null,
          h('h3',{className:'font-bold text-base mb-2'},`Saved Study Materials (${savedStudy.length})`),
          savedStudy.length?h('div',{className:'space-y-1.5 text-sm'},savedStudy.map(r=>h('div',{key:r.id},h('a',{href:r.url,target:'_blank',rel:'noopener noreferrer',className:'text-blue-600 underline font-semibold'},r.title),' ',h('span',{className:'text-xs',style:{color:'var(--muted)'}},`(${r.sem})`))))
            :h('p',{className:'text-xs',style:{color:'var(--muted)'}},'Bookmark study resources in Study Material Hub to see them here.')
        )
      )
    )
  );
}

// 15. Settings
function SettingsView({user,prefs,onPrefs,onLogout,onOpenGmail,toast}){
  const[targetPct,setTargetPct]=useState(prefs.targetPct||75);
  const[supaUrl,setSupaUrl]=useState(prefs.supabaseUrl||'');
  const[supaKey,setSupaKey]=useState(prefs.supabaseKey||'');

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Settings',sub:'Appearance, Gmail login, academic thresholds, privacy & Supabase connection'}),
    h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-2'},'Theme Mode'),
        h('div',{className:'flex gap-2.5'},
          h('button',{type:'button',className:`flex-1 ${prefs.theme==='light'?'cb-btn':'cb-btn-ghost'}`,onClick:()=>onPrefs({theme:'light'})},'☀ Light Mode'),
          h('button',{type:'button',className:`flex-1 ${prefs.theme==='dark'?'cb-btn':'cb-btn-ghost'}`,onClick:()=>onPrefs({theme:'dark'})},'🌙 Dark Mode')
        )
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-2'},'Account & Gmail Connection'),
        h('p',{className:'text-xs mb-3',style:{color:'var(--muted)'}},`Signed in as ${user.name} (${user.email}) · Role: ${user.role} · Provider: ${user.provider||'email'}`),
        h('div',{className:'flex gap-2.5'},
          h('button',{type:'button',className:'cb-btn-ghost flex-1',onClick:onOpenGmail},'Switch / Connect Gmail'),
          h('button',{type:'button',className:'cb-btn bg-red-600 flex-1',onClick:onLogout},'Log Out')
        )
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-2'},'Academic & Privacy Controls'),
        h('form',{onSubmit:e=>{e.preventDefault();onPrefs({targetPct:+targetPct});toast('Target updated')},className:'space-y-3'},
          h('label',{className:'text-xs font-semibold block'},'Attendance Target Threshold (%)',h('input',{type:'number',min:50,max:95,className:'cb-input mt-1',value:targetPct,onChange:e=>setTargetPct(e.target.value)})),
          h('label',{className:'flex items-center gap-2 text-xs font-semibold cursor-pointer'},
            h('input',{type:'checkbox',checked:!!prefs.privateNames,onChange:e=>{onPrefs({privateNames:e.target.checked});toast('Privacy setting updated')}}),
            'Show initials only on Lost & Found, Marketplace & Campus Voice'
          ),
          h('button',{type:'submit',className:'cb-btn'},'Save Threshold')
        )
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-1'},'Supabase Integration (Optional)'),
        h('p',{className:'text-xs mb-3',style:{color:'var(--muted)'}},'Currently running on local demonstration storage. Enter your Supabase Project URL & Anon Key (with supabase-schema.sql applied) to connect live cloud auth & database.'),
        h('form',{onSubmit:e=>{e.preventDefault();onPrefs({supabaseUrl:supaUrl.trim(),supabaseKey:supaKey.trim()});toast('Supabase config saved')},className:'space-y-2'},
          h('input',{className:'cb-input text-xs',placeholder:'Supabase URL (https://xxx.supabase.co)',value:supaUrl,onChange:e=>setSupaUrl(e.target.value)}),
          h('input',{className:'cb-input text-xs',placeholder:'Supabase Anon Public Key',value:supaKey,onChange:e=>setSupaKey(e.target.value)}),
          h('div',{className:'flex gap-2'},
            h('button',{type:'submit',className:'cb-btn text-xs'},'Save Config'),
            h('button',{type:'button',className:'cb-btn-ghost text-xs',onClick:()=>{if(confirm('Restore initial demo data?')){api('reset-demo','POST');toast('Demo data restored')}}},'Reset Demo Data')
          )
        )
      )
    )
  );
}

// 12. Admin Dashboard (RBAC: authorized administrators only)
function AdminView({user,toast}){
  if(user.role!=='admin'){
    return h(EmptyState,{title:'Access Restricted',sub:'Admin Dashboard is restricted to authorized administrators only.'});
  }
  const[tab,setTab]=useState('approvals');
  const[annTitle,setAnnTitle]=useState('');
  const[annBody,setAnnBody]=useState('');
  const[clubName,setClubName]=useState('');
  const[clubCat,setClubCat]=useState('Coding Clubs');
  const[clubMeet,setClubMeet]=useState('');
  const[clubDesc,setClubDesc]=useState('');

  const ov=api('admin/overview');
  const events=api('events'),study=api('study'),clubsData=api('clubs'),items=api('items'),market=api('market'),voice=api('voice'),ann=api('announcements');

  return h('div',{className:'cb-fade space-y-5'},
    h(SectionHead,{title:'Admin Dashboard',sub:'Platform usage stats, approval queues, user roles & content moderation',right:h(Tag,{tone:'ok'},'Authorized Admin ✓')}),

    h('div',{className:'grid grid-cols-2 sm:grid-cols-4 gap-3'},
      h(Card,null,h('div',{className:'text-xs',style:{color:'var(--muted)'}},'Total Accounts'),h('div',{className:'text-2xl font-bold'},ov.stats.totalUsers)),
      h(Card,null,h('div',{className:'text-xs',style:{color:'var(--muted)'}},'Pending Approvals'),h('div',{className:'text-2xl font-bold text-amber-500'},ov.stats.pendingEvents+ov.stats.pendingStudy+ov.stats.pendingClubUpdates)),
      h(Card,null,h('div',{className:'text-xs',style:{color:'var(--muted)'}},'Reported Listings'),h('div',{className:'text-2xl font-bold text-red-500'},ov.stats.reportedMarket)),
      h(Card,null,h('div',{className:'text-xs',style:{color:'var(--muted)'}},'Open Lost & Found'),h('div',{className:'text-2xl font-bold'},ov.stats.openLostFound))
    ),

    h('div',{className:'flex flex-wrap gap-1.5'},
      [['approvals','Approvals Queue'],['users','Student Accounts'],['announcements','Announcements'],['moderation','Lost & Found / Market'],['clubs','Manage Clubs'],['voice','Feedback & Polls']].map(([k,l])=>
        h('button',{key:k,type:'button',className:`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${tab===k?'cb-grad border-transparent':'cb-btn-ghost'}`,onClick:()=>setTab(k)},l)
      )
    ),

    tab==='approvals'&&h('div',{className:'space-y-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Pending Study Materials'),
        study.filter(s=>s.status==='pending').length?study.filter(s=>s.status==='pending').map(s=>
          h('div',{key:s.id,className:'py-2.5 flex flex-wrap items-center justify-between gap-2 border-b',style:{borderColor:'var(--line)'}},
            h('div',null,h('b',null,s.title),h('div',{className:'text-xs',style:{color:'var(--muted)'}},`${s.sem} · ${s.type} · ${s.subject} · By ${s.author}`)),
            h('div',{className:'flex gap-2'},
              h('button',{className:'cb-btn text-xs py-1 px-3',onClick:()=>{api(`study/${s.id}/approve`,'POST');toast('Study material approved')}},'Approve'),
              h('button',{className:'cb-btn-ghost text-xs py-1 px-3 text-red-500',onClick:()=>{api(`study/${s.id}`,'DELETE');toast('Removed')}},'Reject')
            )
          )
        ):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No pending study materials.')
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Pending Event Submissions'),
        events.filter(e=>!e.approved).length?events.filter(e=>!e.approved).map(ev=>
          h('div',{key:ev.id,className:'py-2.5 flex flex-wrap items-center justify-between gap-2 border-b',style:{borderColor:'var(--line)'}},
            h('div',null,h('b',null,ev.title),h('div',{className:'text-xs',style:{color:'var(--muted)'}},`${ev.kind} · ${ev.day} · ${ev.venue}`)),
            h('div',{className:'flex gap-2'},
              h('button',{className:'cb-btn text-xs py-1 px-3',onClick:()=>{api(`events/${ev.id}/approve`,'POST');toast('Event approved')}},'Approve'),
              h('button',{className:'cb-btn-ghost text-xs py-1 px-3 text-red-500',onClick:()=>{api(`events/${ev.id}`,'DELETE');toast('Event deleted')}},'Reject')
            )
          )
        ):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No pending events.')
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Pending Club Updates'),
        clubsData.updates.filter(u=>u.status==='pending').length?clubsData.updates.filter(u=>u.status==='pending').map(u=>
          h('div',{key:u.id,className:'py-2.5 flex flex-wrap items-center justify-between gap-2 border-b',style:{borderColor:'var(--line)'}},
            h('div',null,h('b',null,u.title),h('div',{className:'text-xs',style:{color:'var(--muted)'}},`${u.author} — ${u.body}`)),
            h('div',{className:'flex gap-2'},
              h('button',{className:'cb-btn text-xs py-1 px-3',onClick:()=>{api(`club-updates/${u.id}/approve`,'POST');toast('Club update published')}},'Approve'),
              h('button',{className:'cb-btn-ghost text-xs py-1 px-3 text-red-500',onClick:()=>{api(`club-updates/${u.id}`,'DELETE');toast('Removed')}},'Delete')
            )
          )
        ):h('p',{className:'text-sm',style:{color:'var(--muted)'}},'No pending club updates.')
      )
    ),

    tab==='users'&&h(Card,null,
      h('h3',{className:'font-bold text-base mb-3'},'Manage Student & Staff Accounts'),
      h('div',{className:'divide-y',style:{borderColor:'var(--line)'}},ov.users.map(u=>
        h('div',{key:u.id,className:'py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm'},
          h('div',null,h('b',null,u.name),' ',h('span',{className:'text-xs',style:{color:'var(--muted)'}},`(${u.email})`)),
          h('div',{className:'flex items-center gap-2'},
            h('select',{className:'cb-input w-32 py-1 text-xs',value:u.role,onChange:e=>{api(`admin/users/${u.id}`,'POST',{role:e.target.value});toast('Role updated')}},
              h('option',{value:'student'},'student'),h('option',{value:'club_rep'},'club_rep'),h('option',{value:'admin'},'admin')
            ),
            u.id!==user.id&&h('button',{className:'cb-btn-ghost text-xs py-1 px-2.5',onClick:()=>{api(`admin/users/${u.id}`,'POST',{active:u.active===false});toast('Status updated')}},u.active===false?'Activate':'Deactivate')
          )
        )
      ))
    ),

    tab==='announcements'&&h('div',{className:'space-y-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-2'},'Post Announcement'),
        h('form',{onSubmit:e=>{e.preventDefault();api('announcements','POST',{kind:'Demo Notice',title:annTitle,body:annBody});setAnnTitle('');setAnnBody('');toast('Announcement posted')},className:'space-y-2.5'},
          h('input',{className:'cb-input',placeholder:'Announcement Title *',value:annTitle,onChange:e=>setAnnTitle(e.target.value),required:true}),
          h('textarea',{className:'cb-input',rows:2,placeholder:'Message...',value:annBody,onChange:e=>setAnnBody(e.target.value),required:true}),
          h('button',{type:'submit',className:'cb-btn'},'Publish Announcement')
        )
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Active Announcements & Events'),
        ann.map(a=>h('div',{key:a.id,className:'py-2 flex items-center justify-between gap-2 border-b text-sm',style:{borderColor:'var(--line)'}},h('span',null,h('b',null,a.title),' — ',a.body),h('button',{className:'text-xs text-red-500 font-semibold',onClick:()=>{api(`announcements/${a.id}`,'DELETE');toast('Deleted')}},'Delete'))),
        events.map(ev=>h('div',{key:'ev'+ev.id,className:'py-2 flex items-center justify-between gap-2 border-b text-sm',style:{borderColor:'var(--line)'}},h('span',null,'[Event] ',h('b',null,ev.title),' · ',ev.day),h('button',{className:'text-xs text-red-500 font-semibold',onClick:()=>{api(`events/${ev.id}`,'DELETE');toast('Event removed')}},'Remove')))
      )
    ),

    tab==='moderation'&&h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Review Lost & Found Reports'),
        items.map(it=>h('div',{key:it.id,className:'py-2 flex items-center justify-between gap-2 border-b text-sm',style:{borderColor:'var(--line)'}},
          h('div',null,h('b',null,it.title),' ',h(Tag,{tone:it.reviewed?'ok':'warn'},it.reviewed?'Reviewed':'New'),h('div',{className:'text-xs',style:{color:'var(--muted)'}},`${it.kind} · ${it.status} · ${it.place}`)),
          h('div',{className:'flex gap-2'},
            !it.reviewed&&h('button',{className:'cb-btn text-xs py-1 px-2',onClick:()=>{api(`items/${it.id}/review`,'POST');toast('Marked reviewed')}},'Verify'),
            h('button',{className:'cb-btn-ghost text-xs py-1 px-2 text-red-500',onClick:()=>{api(`items/${it.id}`,'DELETE');toast('Removed')}},'Delete')
          )
        ))
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Review Marketplace Listings'),
        market.map(m=>h('div',{key:m.id,className:'py-2 flex items-center justify-between gap-2 border-b text-sm',style:{borderColor:'var(--line)'}},
          h('div',null,h('b',null,m.title),m.reports>0&&h(Tag,{tone:'bad',className:'ml-2'},`${m.reports} report(s)`),h('div',{className:'text-xs',style:{color:'var(--muted)'}},`${m.cat} · ${m.mode}`)),
          h('button',{className:'cb-btn-ghost text-xs py-1 px-2.5 text-red-500',onClick:()=>{api(`market/${m.id}`,'DELETE');toast('Listing removed')}},'Remove')
        ))
      )
    ),

    tab==='clubs'&&h(Card,null,
      h('h3',{className:'font-bold text-base mb-3'},'Manage Clubs'),
      h('form',{onSubmit:e=>{e.preventDefault();api('clubs','POST',{name:clubName,cat:clubCat,meetup:clubMeet,descr:clubDesc});setClubName('');setClubMeet('');setClubDesc('');toast('Club added')},className:'grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4'},
        h('input',{className:'cb-input',placeholder:'Club Name *',value:clubName,onChange:e=>setClubName(e.target.value),required:true}),
        h('select',{className:'cb-input',value:clubCat,onChange:e=>setClubCat(e.target.value)},['Coding Clubs','Robotics Clubs','Cultural Clubs','Sports Clubs','Technical Societies'].map(c=>h('option',{key:c},c))),
        h('input',{className:'cb-input',placeholder:'Meetup time & room *',value:clubMeet,onChange:e=>setClubMeet(e.target.value),required:true}),
        h('input',{className:'cb-input',placeholder:'Short description *',value:clubDesc,onChange:e=>setClubDesc(e.target.value),required:true}),
        h('button',{type:'submit',className:'cb-btn sm:col-span-2'},'Create Club')
      ),
      clubsData.clubs.map(c=>h('div',{key:c.id,className:'py-2 flex items-center justify-between border-b text-sm',style:{borderColor:'var(--line)'}},h('span',null,h('b',null,c.name),' · ',c.cat),h('button',{className:'text-xs text-red-500 font-semibold',onClick:()=>{api(`clubs/${c.id}`,'DELETE');toast('Club removed')}},'Delete')))
    ),

    tab==='voice'&&h('div',{className:'grid grid-cols-1 lg:grid-cols-2 gap-4'},
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Manage Student Suggestions'),
        voice.suggestions.map(s=>h('div',{key:s.id,className:'py-2.5 border-b space-y-1.5',style:{borderColor:'var(--line)'}},
          h('div',{className:'flex items-center justify-between gap-2'},h('b',{className:'text-sm'},s.title),h('button',{className:'text-xs text-red-500 font-semibold',onClick:()=>{api(`suggestions/${s.id}`,'DELETE');toast('Removed')}},'Delete')),
          h('select',{className:'cb-input py-1 text-xs w-44',value:s.status,onChange:e=>{api(`suggestions/${s.id}/status`,'POST',{status:e.target.value});toast('Status updated')}},['Under Review','Planned','In Progress','Completed'].map(st=>h('option',{key:st},st)))
        ))
      ),
      h(Card,null,
        h('h3',{className:'font-bold text-base mb-3'},'Manage Polls'),
        voice.polls.map(pl=>h('div',{key:pl.id,className:'py-2.5 flex items-center justify-between gap-2 border-b text-sm',style:{borderColor:'var(--line)'}},h('span',null,h('b',null,pl.question),` (${pl.total} votes)`),h('button',{className:'text-xs text-red-500 font-semibold',onClick:()=>{api(`polls/${pl.id}`,'DELETE');toast('Poll deleted')}},'Delete')))
      )
    )
  );
}
