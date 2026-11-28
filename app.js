const G_SVG=h('svg',{width:18,height:18,viewBox:'0 0 24 24'},
  h('path',{fill:'#4285F4',d:'M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z'}),
  h('path',{fill:'#34A853',d:'M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24Z'}),
  h('path',{fill:'#FBBC05',d:'M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1Z'}),
  h('path',{fill:'#EA4335',d:'M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c.9-2.9 3.6-4.9 6.8-4.9Z'})
);

const NAV_GROUPS=[
  {grp:'Academics',items:[['dash','Dashboard'],['classes','Smart Timetable'],['att','Attendance'],['materials','Study Materials'],['map','Campus Map']]},
  {grp:'Campus Life',items:[['events','Events'],['lost','Lost & Found'],['clubs','Clubs & Community'],['market','Marketplace'],['voice','Campus Voice']]},
  {grp:'Companion & Account',items:[['ai','AI Assistant'],['notif','Notifications'],['profile','Student Profile'],['settings','Settings']]}
];

function AuthScreen({onAuth,toast,initialGmailOpen=false}){
  const[mode,setMode]=useState('login'); // login | register | forgot
  const[step,setStep]=useState('identify'); // identify | verify | reset
  const[email,setEmail]=useState('');
  const[password,setPassword]=useState('');
  const[confirmPw,setConfirmPw]=useState('');
  const[name,setName]=useState('');
  const[dept,setDept]=useState('CSE');
  const[sem,setSem]=useState('Sem 4');
  const[showPw,setShowPw]=useState(false);
  const[otp,setOtp]=useState('');
  const[token,setToken]=useState('');
  const[notice,setNotice]=useState(null);
  const[gmailOpen,setGmailOpen]=useState(initialGmailOpen);
  const[gEmail,setGEmail]=useState('');
  const[gName,setGName]=useState('');

  const quickDemo=(em,pw)=>{
    try{const res=api('login','POST',{email:em,password:pw});onAuth(res.user,res.prefs)}
    catch(e){setNotice({tone:'bad',text:e.message})}
  };

  const handleLogin=e=>{
    e.preventDefault();
    try{const res=api('login','POST',{email,password});onAuth(res.user,res.prefs)}
    catch(err){setNotice({tone:'bad',text:err.message})}
  };

  const handleReg=e=>{
    e.preventDefault();
    try{const res=api('register','POST',{name,email,password,department:dept,semester:sem});onAuth(res.user,res.prefs);toast('Welcome to Campus Buddy!')}
    catch(err){setNotice({tone:'bad',text:err.message})}
  };

  const handleGmail=e=>{
    e.preventDefault();
    try{const res=api('auth/google','POST',{email:gEmail,name:gName});setGmailOpen(false);onAuth(res.user,res.prefs);toast('Signed in with Gmail')}
    catch(err){setNotice({tone:'bad',text:err.message})}
  };

  const sendOtp=e=>{
    e.preventDefault();
    try{
      const res=api('forgot-password','POST',{email});
      setNotice({tone:'info',text:`Demo verification code for ${email}: ${res.previewCode}`});
      setStep('verify');
    }catch(err){setNotice({tone:'bad',text:err.message})}
  };

  const verifyOtp=e=>{
    e.preventDefault();
    try{const res=api('verify-reset-code','POST',{email,code:otp});setToken(res.token);setNotice(null);setStep('reset')}
    catch(err){setNotice({tone:'bad',text:err.message})}
  };

  const resetPw=e=>{
    e.preventDefault();
    if(password!==confirmPw)return setNotice({tone:'bad',text:'Passwords do not match.'});
    try{const res=api('reset-password','POST',{email,token,password});onAuth(res.user,res.prefs);toast('Password updated & logged in!')}
    catch(err){setNotice({tone:'bad',text:err.message})}
  };

  return h('div',{className:'min-h-screen grid grid-cols-1 lg:grid-cols-2'},
    h('div',{className:'cb-hero p-8 lg:p-14 flex flex-col justify-center'},
      h('div',{className:'flex items-center gap-3 mb-5'},
        h('div',{className:'w-10 h-10 rounded-xl cb-grad grid place-items-center font-extrabold text-base shadow-lg'},'CB'),
        h('div',null,h('div',{className:'font-bold text-lg leading-tight'},'Campus Buddy'),h('div',{className:'text-xs text-blue-200'},'The Smart Campus Companion for ITER Students'))
      ),
      h('h1',{className:'text-3xl lg:text-4xl font-extrabold leading-tight'},'Your Campus, Connected.'),
      h('p',{className:'text-sm lg:text-base text-blue-100/85 mt-3 max-w-md'},'Manage your daily timetable, 75% attendance tracker, study materials, campus events, Lost & Found, student marketplace, Campus Voice, and AI assistant in one modern portal.'),
      h('div',{className:'mt-7 space-y-3 text-sm text-blue-100 max-w-md'},
        h('div',{className:'flex gap-3'},h('span',{className:'w-6 h-6 rounded-lg bg-white/15 grid place-items-center text-xs font-bold'},'G'),h('div',null,h('b',null,'Gmail Sign-In & Password Recovery: '),'Forgot your password? Connect directly with Gmail or verify via 6-digit code.')),
        h('div',{className:'flex gap-3'},h('span',{className:'w-6 h-6 rounded-lg bg-white/15 grid place-items-center text-xs font-bold'},'✓'),h('div',null,h('b',null,'Demo Data Clearly Marked: '),'Explore Student, Club Rep, and Admin roles with built-in sample data or connect Supabase.'))
      )
    ),

    h('div',{className:'grid place-items-center p-6'},
      h(Card,{className:'w-full max-w-[430px] p-7'},
        mode!=='forgot'?h('div',null,
          h('h2',{className:'text-xl font-bold'},mode==='login'?'Welcome back':'Create student account'),
          h('p',{className:'text-xs mt-0.5 mb-4',style:{color:'var(--muted)'}},'Campus Buddy · ITER Demo Portal'),
          h('div',{className:'grid grid-cols-2 gap-1 p-1 rounded-xl cb-surface-2 mb-4'},
            h('button',{type:'button',className:`py-2 rounded-lg text-xs font-bold ${mode==='login'?'cb-surface':''}`,onClick:()=>{setMode('login');setNotice(null)}},'Log in'),
            h('button',{type:'button',className:`py-2 rounded-lg text-xs font-bold ${mode==='register'?'cb-surface':''}`,onClick:()=>{setMode('register');setNotice(null)}},'Create account')
          ),
          notice&&h('div',{className:`rounded-xl p-3 text-xs mb-3 ${notice.tone==='bad'?'cb-tag-bad':notice.tone==='info'?'cb-tag-info':'cb-tag-ok'}`},notice.text),
          h('button',{type:'button',className:'cb-btn-ghost w-full mb-3 text-sm',onClick:()=>{setGEmail(email);setGmailOpen(true)}},G_SVG,h('span',null,'Continue with Google (Gmail)')),
          h('div',{className:'text-center text-[11px] font-bold uppercase tracking-wider my-3',style:{color:'var(--muted)'}},'or use email & password'),
          mode==='login'?h('form',{onSubmit:handleLogin,className:'space-y-3'},
            h('input',{type:'email',className:'cb-input',placeholder:'Email address *',value:email,onChange:e=>setEmail(e.target.value),required:true}),
            h('div',null,
              h('div',{className:'flex justify-between items-center mb-1'},
                h('label',{className:'text-xs font-semibold',style:{color:'var(--muted)'}},'Password'),
                h('button',{type:'button',className:'text-xs font-semibold text-blue-600',onClick:()=>{setMode('forgot');setStep('identify');setNotice(null)}},'Forgot password?')
              ),
              h('div',{className:'relative'},
                h('input',{type:showPw?'text':'password',className:'cb-input pr-14',placeholder:'Password *',value:password,onChange:e=>setPassword(e.target.value),required:true}),
                h('button',{type:'button',className:'absolute right-2.5 top-2.5 text-xs font-semibold text-blue-600',onClick:()=>setShowPw(!showPw)},showPw?'Hide':'Show')
              )
            ),
            h('button',{type:'submit',className:'cb-btn w-full'},'Log In'),
            h('div',{className:'pt-3 border-t space-y-2',style:{borderColor:'var(--line)'}},
              h('div',{className:'text-[11px] font-bold uppercase tracking-wider',style:{color:'var(--muted)'}},'Quick Role Demo Logins'),
              h('div',{className:'grid grid-cols-3 gap-1.5'},
                h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5',onClick:()=>quickDemo('student@gmail.com','Password123')},'Student'),
                h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5',onClick:()=>quickDemo('clubrep@campusbuddy.demo','ClubRep@123')},'Club Rep'),
                h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5',onClick:()=>quickDemo('admin@campusbuddy.demo','Admin@123')},'Admin')
              )
            )
          ):h('form',{onSubmit:handleReg,className:'space-y-2.5'},
            h('input',{className:'cb-input',placeholder:'Full Name *',value:name,onChange:e=>setName(e.target.value),required:true}),
            h('input',{type:'email',className:'cb-input',placeholder:'Email address *',value:email,onChange:e=>setEmail(e.target.value),required:true}),
            h('div',{className:'grid grid-cols-2 gap-2'},
              h('select',{className:'cb-input',value:dept,onChange:e=>setDept(e.target.value)},['CSE','IT','CSIT','ECE','EEE','Mechanical'].map(d=>h('option',{key:d},d))),
              h('select',{className:'cb-input',value:sem,onChange:e=>setSem(e.target.value)},['Sem 1','Sem 2','Sem 3','Sem 4','Sem 5','Sem 6','Sem 7','Sem 8'].map(s=>h('option',{key:s},s)))
            ),
            h('input',{type:showPw?'text':'password',minLength:8,className:'cb-input',placeholder:'Password (8+ characters) *',value:password,onChange:e=>setPassword(e.target.value),required:true}),
            h('button',{type:'submit',className:'cb-btn w-full'},'Create Account')
          )
        ):h('div',null,
          h('button',{type:'button',className:'text-xs font-semibold mb-3',style:{color:'var(--muted)'},onClick:()=>{setMode('login');setNotice(null)}},'← Back to log in'),
          h('h2',{className:'text-xl font-bold'},'Recover Account'),
          h('p',{className:'text-xs mt-0.5 mb-4',style:{color:'var(--muted)'}},'Connect directly with Gmail to log in immediately, or reset using a 6-digit code.'),
          notice&&h('div',{className:`rounded-xl p-3 text-xs mb-3 ${notice.tone==='bad'?'cb-tag-bad':notice.tone==='info'?'cb-tag-info':'cb-tag-ok'}`},notice.text),
          step==='identify'&&h('div',{className:'space-y-3'},
            h('button',{type:'button',className:'w-full text-left p-3.5 rounded-xl cb-tag-info border border-blue-500/30 flex items-center gap-3',onClick:()=>{setGEmail(email);setGmailOpen(true)}},
              G_SVG,
              h('div',null,h('div',{className:'font-bold text-sm'},'Connect & Log In with Gmail'),h('div',{className:'text-xs opacity-80'},'Instant login — no old password needed')),
              h('span',{className:'ml-auto font-bold'},'→')
            ),
            h('form',{onSubmit:sendOtp,className:'space-y-2.5 pt-2 border-t',style:{borderColor:'var(--line)'}},
              h('input',{type:'email',className:'cb-input',placeholder:'Registered Gmail / Email *',value:email,onChange:e=>setEmail(e.target.value),required:true}),
              h('button',{type:'submit',className:'cb-btn w-full'},'Send 6-digit Reset Code')
            )
          ),
          step==='verify'&&h('form',{onSubmit:verifyOtp,className:'space-y-3'},
            h('input',{className:'cb-input text-center tracking-widest font-bold text-lg',maxLength:6,placeholder:'6-digit code',value:otp,onChange:e=>setOtp(e.target.value.replace(/\D/g,'')),required:true}),
            h('button',{type:'submit',className:'cb-btn w-full'},'Verify Code')
          ),
          step==='reset'&&h('form',{onSubmit:resetPw,className:'space-y-2.5'},
            h('input',{type:'password',minLength:8,className:'cb-input',placeholder:'New password (8+ chars) *',value:password,onChange:e=>setPassword(e.target.value),required:true}),
            h('input',{type:'password',minLength:8,className:'cb-input',placeholder:'Confirm new password *',value:confirmPw,onChange:e=>setConfirmPw(e.target.value),required:true}),
            h('button',{type:'submit',className:'cb-btn w-full'},'Update Password & Log In')
          )
        )
      )
    ),

    gmailOpen&&h('div',{className:'fixed inset-0 bg-slate-950/60 backdrop-blur-sm grid place-items-center p-4 z-50',onClick:e=>{if(e.target===e.currentTarget)setGmailOpen(false)}},
      h(Card,{className:'w-full max-w-md p-6'},
        h('div',{className:'flex items-center justify-between mb-3'},
          h('div',{className:'flex items-center gap-2.5'},G_SVG,h('b',null,'Sign in with Google (Gmail)')),
          h('button',{type:'button',className:'text-lg font-bold px-2',onClick:()=>setGmailOpen(false)},'×')
        ),
        h('p',{className:'text-xs mb-3',style:{color:'var(--muted)'}},'Connect your Gmail account to log directly into Campus Buddy.'),
        h('form',{onSubmit:handleGmail,className:'space-y-2.5'},
          h('input',{type:'email',className:'cb-input',placeholder:'yourname@gmail.com *',value:gEmail,onChange:e=>setGEmail(e.target.value),required:true,autoFocus:true}),
          h('input',{className:'cb-input',placeholder:'Full Name (for new accounts)',value:gName,onChange:e=>setGName(e.target.value)}),
          h('button',{type:'submit',className:'cb-btn w-full'},'Continue with Gmail')
        )
      )
    )
  );
}

function App(){
  const[user,setUser]=useState(null);
  const[prefs,setPrefs]=useState({theme:'light',targetPct:75});
  const[routeKey,setRouteKey]=useState((location.hash.slice(1)||'dash'));
  const[drawer,setDrawer]=useState(false);
  const[toastMsg,setToastMsg]=useState('');
  const[tick,setTick]=useState(0);
  const[openGmailAfterLogout,setOpenGmailAfterLogout]=useState(false);

  const applyTheme=t=>document.documentElement.classList.toggle('dark',t==='dark');

  useEffect(()=>{
    try{const res=api('me');setUser(res.user);setPrefs(res.prefs);applyTheme(res.prefs?.theme)}catch{}
    const onHash=()=>setRouteKey(location.hash.slice(1)||'dash');
    addEventListener('hashchange',onHash);
    return()=>removeEventListener('hashchange',onHash);
  },[]);

  const toast=msg=>{
    setTick(x=>x+1);
    setToastMsg(msg);
    setTimeout(()=>setToastMsg(cur=>cur===msg?'':cur),2600);
  };

  const go=k=>{
    location.hash='#'+k;
    setRouteKey(k);
    setDrawer(false);
  };

  const updatePrefs=patch=>{
    const next=api('prefs','POST',patch);
    setPrefs(next);
    if(patch.theme)applyTheme(patch.theme);
    setTick(x=>x+1);
  };

  const handleLogout=()=>{
    api('logout','POST');
    setUser(null);
    setOpenGmailAfterLogout(false);
  };

  if(!user){
    return h('div',null,
      h(AuthScreen,{initialGmailOpen:openGmailAfterLogout,toast,onAuth:(u,p)=>{setUser(u);if(p){setPrefs(p);applyTheme(p.theme)}setOpenGmailAfterLogout(false);go('dash')}}),
      toastMsg&&h('div',{className:'fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl cb-grad text-sm font-semibold shadow-lg'},toastMsg)
    );
  }

  const navGroups=user.role==='admin'
    ? [...NAV_GROUPS,{grp:'Administration',items:[['admin','Admin Dashboard']]}]
    : NAV_GROUPS;
  const activeKey=(routeKey==='admin'&&user.role!=='admin')?'dash':routeKey;
  const notifs=api('notifications'),unread=notifs.filter(n=>!n.read).length;

  const renderView=()=>{
    switch(activeKey){
      case 'dash': return h(DashboardView,{user,prefs,go,toast,tick});
      case 'classes': return h(TimetableView,{toast,tick});
      case 'att': return h(AttendanceView,{prefs,toast,tick});
      case 'events': return h(EventsView,{user,toast,tick});
      case 'lost': return h(LostFoundView,{user,toast,tick});
      case 'materials': return h(StudyView,{user,prefs,toast,tick});
      case 'map': return h(MapView,{tick});
      case 'clubs': return h(ClubsView,{user,toast,tick});
      case 'market': return h(MarketplaceView,{toast,tick});
      case 'voice': return h(VoiceView,{toast,tick});
      case 'ai': return h(AiAssistantView,{user,prefs,go});
      case 'notif': return h(NotificationsView,{go,toast,tick});
      case 'profile': return h(ProfileView,{user,onUserUpdate:u=>{setUser(u);setTick(x=>x+1)},toast,tick});
      case 'settings': return h(SettingsView,{user,prefs,onPrefs:updatePrefs,onLogout:handleLogout,onOpenGmail:()=>{api('logout','POST');setUser(null);setOpenGmailAfterLogout(true)},toast,tick});
      case 'admin': return h(AdminView,{user,toast,tick});
      default: return h(DashboardView,{user,prefs,go,toast,tick});
    }
  };

  return h('div',{className:'min-h-screen flex'},
    drawer&&h('div',{className:'fixed inset-0 bg-slate-950/55 z-30 lg:hidden',onClick:()=>setDrawer(false)}),

    h('aside',{className:`cb-side w-[258px] flex-shrink-0 flex flex-col p-3.5 text-slate-300 fixed lg:sticky top-0 h-screen z-40 overflow-y-auto transition-transform ${drawer?'translate-x-0':'-translate-x-full lg:translate-x-0'}`},
      h('div',{className:'flex items-center gap-2.5 px-2 pb-4 text-white'},
        h('div',{className:'w-9 h-9 rounded-xl cb-grad grid place-items-center font-extrabold text-sm shadow'},'CB'),
        h('div',null,h('div',{className:'font-bold text-base leading-tight'},'Campus Buddy'),h('div',{className:'text-[11px] text-blue-300'},'Your Campus, Connected.'))
      ),
      navGroups.map(g=>h('div',{key:g.grp,className:'mb-2'},
        h('div',{className:'text-[10.5px] uppercase tracking-wider font-bold text-slate-400/80 px-2.5 py-1.5'},g.grp),
        g.items.map(([k,label])=>h('button',{key:k,type:'button',onClick:()=>go(k),className:`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-[13.5px] font-medium transition mb-0.5 ${activeKey===k?'cb-nav-on':'text-slate-300 hover:bg-white/10 hover:text-white'}`},
          h('span',null,label),
          k==='notif'&&unread>0&&h('span',{className:'px-1.5 py-0.5 text-[10.5px] rounded-full bg-rose-500 text-white font-bold'},unread)
        ))
      )),
      h('div',{className:'mt-auto pt-3 border-t border-white/10 px-1'},
        h('div',{className:'flex items-center gap-2.5 mb-2.5'},
          user.avatar?h('img',{src:user.avatar,alt:user.name,className:'w-8 h-8 rounded-lg object-cover'}):h('div',{className:'w-8 h-8 rounded-lg bg-violet-500/35 border border-white/20 grid place-items-center text-xs font-bold text-white'},(user.name||'S').slice(0,2).toUpperCase()),
          h('div',{className:'min-w-0'},h('div',{className:'text-xs font-bold text-white truncate'},user.name),h('div',{className:'text-[11px] text-blue-300 truncate'},`${user.role} · ${user.semester||'Sem 4'}`))
        ),
        h('button',{type:'button',onClick:handleLogout,className:'w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white'},'Log Out')
      )
    ),

    h('div',{className:'flex-1 min-w-0 flex flex-col'},
      h('header',{className:'cb-glass sticky top-0 z-20 px-4 sm:px-6 py-3 flex items-center justify-between gap-3'},
        h('div',{className:'flex items-center gap-2.5 min-w-0'},
          h('button',{type:'button',className:'cb-btn-ghost lg:hidden py-1.5 px-2.5 text-sm',onClick:()=>setDrawer(true)},'☰'),
          h('span',{className:'text-xs font-semibold hidden sm:inline',style:{color:'var(--muted)'}},'Campus Buddy · ITER'),
          h(Tag,{tone:'info'},'Demo Data')
        ),
        h('div',{className:'flex items-center gap-2'},
          h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5 px-2.5',onClick:()=>go('notif')},`🔔 ${unread}`),
          h('button',{type:'button',className:'cb-btn-ghost text-xs py-1.5 px-2.5',onClick:()=>updatePrefs({theme:prefs.theme==='dark'?'light':'dark'})},prefs.theme==='dark'?'☀ Light':'🌙 Dark'),
          h('button',{type:'button',className:'cb-btn text-xs py-1.5 px-3',onClick:()=>go('ai')},'AI Assistant')
        )
      ),
      h('main',{className:'p-4 sm:p-6 max-w-6xl w-full mx-auto flex-1'},renderView())
    ),

    toastMsg&&h('div',{className:'fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl cb-grad text-sm font-semibold shadow-lg'},toastMsg)
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(h(App));
