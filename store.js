const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const today=()=>new Date().toISOString().slice(0,10);
const addDays=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);

const DB_KEY='campus_buddy_iter_v3',PREV_KEYS=['campus_buddy_db_v2','campus_buddy_db_v1'];
const LF_CATS=['ID Cards','Books','Electronics','Bags','Water Bottles','Other Items'];
const EVENT_CATS=['Hackathon','Coding Competition','Workshop','Technical Event','Cultural Event','Club Activity','Internship'];
const MARKET_CATS=['Used Books','Engineering Calculators','Study Materials','College Accessories','Other Permitted Items'];

// Clearly marked demonstration map locations (not an official institutional GIS map)
const DEMO_MAP_LOCATIONS=[
  {id:'quad',name:'Demo Central Quad',cat:'Event Locations',x:215,y:165,w:145,h:68,floor:'Ground',rooms:'Open Plaza, Demo Helpdesk, Student Notice Area',hours:'Open Daily',hint:'Central demonstration gathering hub.'},
  {id:'eng',name:'Demo Academic Block A (CSE / IT)',cat:'Academic Buildings',x:40,y:45,w:160,h:92,floor:'Floors 1–4',rooms:'Classrooms A-101 to A-408, CSE Dept Office',hours:'07:30 – 20:00',hint:'North-West academic block (demonstration map).'},
  {id:'sci',name:'Demo Academic Block B (Core & Math)',cat:'Classrooms',x:235,y:45,w:160,h:88,floor:'Floors 1–3',rooms:'Classrooms B-101 to B-312, Lecture Theatres',hours:'07:30 – 19:30',hint:'North center block across from Central Quad.'},
  {id:'labs',name:'Demo Engineering Labs Wing',cat:'Laboratories',x:425,y:45,w:160,h:95,floor:'Floors 1–2',rooms:'DSA Lab 1, DBMS Lab 3, Robotics & IoT Lab, Physics Lab',hours:'08:00 – 21:00',hint:'North-East wing adjacent to Block B.'},
  {id:'lib',name:'Demo Central Library',cat:'Library',x:40,y:185,w:148,h:96,floor:'Floors 1–3',rooms:'Reading Hall, Reference Archive, Digital Study Pods',hours:'08:00 – 22:00',hint:'West of Central Quad; quiet study zone.'},
  {id:'audi',name:'Demo Main Auditorium',cat:'Auditorium',x:395,y:185,w:185,h:88,floor:'Ground + Balcony',rooms:'Main Stage, Seminar Room S-2, Hackathon Hall',hours:'08:00 – 21:00',hint:'East of Central Quad; major events & talks.'},
  {id:'cafe',name:'Demo Student Cafeteria',cat:'Cafeteria',x:200,y:275,w:175,h:76,floor:'Ground',rooms:'Food Court, Coffee Counter, Peer Co-working Tables',hours:'07:30 – 21:00',hint:'South of Central Quad.'},
  {id:'dept',name:'Demo ECE & EEE Department Wing',cat:'Departments',x:40,y:305,w:138,h:65,floor:'Floors 1–2',rooms:'ECE Faculty Cabins, Circuits Lab, Project Room',hours:'08:00 – 19:00',hint:'South-West wing behind Library.'}
];

function bannerSvg(c1,c2,label){
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='640' height='260' viewBox='0 0 640 260'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='${c1}'/><stop offset='100%' stop-color='${c2}'/></linearGradient></defs><rect width='640' height='260' fill='url(#g)'/><circle cx='540' cy='50' r='90' fill='rgba(255,255,255,0.12)'/><circle cx='90' cy='220' r='70' fill='rgba(255,255,255,0.08)'/><text x='32' y='218' font-family='Segoe UI,sans-serif' font-size='28' font-weight='700' fill='rgba(255,255,255,0.92)'>${label}</text></svg>`;
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
}

function loadPreviousSubjectsAndUsers(){
  for(const k of PREV_KEYS){
    try{const d=JSON.parse(localStorage.getItem(k)||'null');if(d)return d}catch{}
  }
  return null;
}

function createSeed(){
  const wd=(new Date().getDay()+6)%7;
  const prev=loadPreviousSubjectsAndUsers();
  const baseUsers=[
    {id:1,name:'Aarav Patel (Demo)',email:'student@gmail.com',password:'Password123',role:'student',active:true,provider:'email',department:'CSE',semester:'Sem 4',interests:['Web Dev','AI / ML','Competitive Coding'],avatar:''},
    {id:2,name:'Riya Sen (Club Rep)',email:'clubrep@campusbuddy.demo',password:'ClubRep@123',role:'club_rep',active:true,provider:'email',department:'CSE',semester:'Sem 6',interests:['Robotics','Open Source'],avatar:''},
    {id:3,name:'Campus Buddy Admin',email:'admin@campusbuddy.demo',password:'Admin@123',role:'admin',active:true,provider:'email',department:'Administration',semester:'All',interests:['Student Support'],avatar:''}
  ];
  if(prev?.users?.length){
    prev.users.forEach(u=>{
      if(!baseUsers.some(b=>b.email===u.email)){
        baseUsers.push({id:baseUsers.length+10,name:u.name,email:u.email,password:u.password||'',role:u.role||'student',active:true,provider:u.provider||'email',department:'CSE',semester:'Sem 4',interests:['Coding'],avatar:''});
      }
    });
  }
  const baseSubjects=prev?.subjects?.length
    ? prev.subjects.map(s=>({...s,slots:(s.slots||[]).map(sl=>({kind:'Lecture',...sl}))}))
    : [
      {id:1,code:'CS301',name:'Data Structures & Algorithms',faculty:'Dr. Priya Nair',room:'Block A · A-204',descr:'Trees, graphs, dynamic programming & complexity.',slots:[{day:wd,start:'09:30',end:'10:30',kind:'Lecture'},{day:(wd+2)%7,start:'14:00',end:'16:00',kind:'Lab'}],materials:[]},
      {id:2,code:'CS304',name:'Database Management Systems',faculty:'Prof. Arjun Mehta',room:'Labs Wing · DBMS Lab 3',descr:'SQL queries, normalization, indexing & transactions.',slots:[{day:wd,start:'11:30',end:'12:30',kind:'Lecture'},{day:(wd+1)%7,start:'14:00',end:'16:00',kind:'Lab'}],materials:[]},
      {id:3,code:'MA202',name:'Probability & Statistics',faculty:'Dr. Elena Brooks',room:'Block B · B-302',descr:'Distributions, hypothesis testing & regression.',slots:[{day:(wd+3)%7,start:'10:00',end:'11:00',kind:'Lecture'}],materials:[]}
    ];

  return {
    seq:100,
    sessionUid:prev?.sessionUid||null,
    resets:{},
    prefs:{theme:'light',targetPct:75,privateNames:false,supabaseUrl:'',supabaseKey:''},
    users:baseUsers,
    subjects:baseSubjects,
    attendance:prev?.attendance?.length?prev.attendance:[
      {id:1,uid:1,sid:1,day:today(),present:true},
      {id:2,uid:1,sid:1,day:addDays(-2),present:true},
      {id:3,uid:1,sid:1,day:addDays(-4),present:true},
      {id:4,uid:1,sid:2,day:today(),present:true},
      {id:5,uid:1,sid:2,day:addDays(-1),present:false},
      {id:6,uid:1,sid:3,day:addDays(-3),present:false}
    ],
    assignments:[
      {id:1,subject:'Data Structures & Algorithms',title:'Graph Traversal & Shortest Path Lab',due:addDays(2),done:false},
      {id:2,subject:'Database Management Systems',title:'ER Model & SQL Normalization Sheet',due:addDays(4),done:false},
      {id:3,subject:'Probability & Statistics',title:'Bayes Theorem Practice Set',due:addDays(6),done:true}
    ],
    announcements:[
      {id:1,kind:'Demo Notice',title:'Welcome to Campus Buddy Demo',body:'All sample notices, timetables, and maps shown here are demonstration placeholders. Customize your own daily subjects in Smart Timetable.'},
      {id:2,kind:'Reminder',title:'Mid-Semester Project Idea Submissions',body:'Student hackathon & project teams can explore upcoming workshops in Campus Events Hub.'},
      {id:3,kind:'Tip',title:'Keep 75% Attendance Safe',body:'Use Attendance Tracker to manually record classes and check how many classes you can miss or need to attend.'}
    ],
    events:[
      {id:1,title:'ITER Student Buildathon 24h (Demo)',kind:'Hackathon',day:addDays(3),time:'09:00',deadline:addDays(2),venue:'Demo Main Auditorium',image:bannerSvg('#1d4ed8','#7c3aed','Buildathon 24h'),descr:'24-hour student product & AI coding sprint. Form teams of 2–4 and build practical campus solutions.',approved:true,regs:[1],savedBy:[1]},
      {id:2,title:'Full-Stack React & Supabase Workshop',kind:'Workshop',day:today(),time:'16:00',deadline:today(),venue:'Demo Labs Wing · AI Lab 1',image:bannerSvg('#0f172a','#2563ff','React & Supabase'),descr:'Hands-on session covering modern React components, Tailwind UI, and Supabase RLS.',approved:true,regs:[],savedBy:[]},
      {id:3,title:'CodeSprint Competitive Programming',kind:'Coding Competition',day:addDays(5),time:'14:30',deadline:addDays(4),venue:'Demo Block A · A-102',image:bannerSvg('#4338ca','#06b6d4','CodeSprint'),descr:'90-minute algorithmic coding challenge for beginners and intermediate programmers.',approved:true,regs:[],savedBy:[]},
      {id:4,title:'Summer Tech Internship Prep Meetup',kind:'Internship',day:addDays(7),time:'17:00',deadline:addDays(6),venue:'Demo Central Library · Pod 2',image:bannerSvg('#065f46','#0ea5e9','Internship Prep'),descr:'Peer resume reviews, portfolio tips, and interview prep resources.',approved:true,regs:[],savedBy:[]},
      {id:5,title:'Acoustic Evening & Cultural Showcase',kind:'Cultural Event',day:addDays(9),time:'18:00',deadline:addDays(8),venue:'Demo Central Quad',image:bannerSvg('#7c2d12','#db2777','Cultural Night'),descr:'Student music, poetry, and photography showcase.',approved:true,regs:[],savedBy:[]}
    ],
    items:[
      {id:1,uid:0,kind:'found',status:'open',title:'Blue Insulated Water Bottle',category:'Water Bottles',place:'Demo Central Library · Floor 2',date:today(),descr:'Steel bottle found near reading table #14. Contact via Campus Buddy to claim.',image:'',reviewed:true,msgs:[]},
      {id:2,uid:0,kind:'lost',status:'open',title:'Casio fx-991EX Calculator',category:'Electronics',place:'Demo Block B · B-204',date:addDays(-1),descr:'Black scientific calculator in protective slide cover.',image:'',reviewed:true,msgs:[]},
      {id:3,uid:0,kind:'found',status:'open',title:'Student Library Pass Holder',category:'ID Cards',place:'Demo Student Cafeteria',date:today(),descr:'Navy lanyard with transparent sleeve (details kept private).',image:'',reviewed:true,msgs:[]}
    ],
    study:[
      {id:1,sem:'Sem 4',type:'Subject Notes',subject:'Data Structures & Algorithms',title:'Trees, Graphs & DP Revision Notes',author:'Demo Peer Circle',url:'https://en.wikipedia.org/wiki/Graph_traversal',status:'approved',savedBy:[1]},
      {id:2,sem:'Sem 4',type:'Previous Year Papers',subject:'Database Management Systems',title:'DBMS Practice Question Paper Set',author:'Demo Academic Archive',url:'https://en.wikipedia.org/wiki/Relational_database',status:'approved',savedBy:[]},
      {id:3,sem:'Sem 4',type:'Lab Manuals',subject:'Database Management Systems',title:'SQL Joins, Views & Indexing Lab Manual',author:'Demo Labs Guide',url:'https://en.wikipedia.org/wiki/SQL',status:'approved',savedBy:[]},
      {id:4,sem:'Sem 3',type:'Assignment Resources',subject:'Discrete Mathematics',title:'Combinatorics & Logic Formula Sheet',author:'Demo Math Helpdesk',url:'https://en.wikipedia.org/wiki/Discrete_mathematics',status:'approved',savedBy:[]},
      {id:5,sem:'Sem 4',type:'Subject Notes',subject:'Operating Systems',title:'CPU Scheduling & Deadlocks Summary',author:'Aarav Patel',url:'https://en.wikipedia.org/wiki/Operating_system',status:'pending',savedBy:[]}
    ],
    clubs:[
      {id:1,name:'ByteCraft Coding Club',cat:'Coding Clubs',meetup:'Wednesdays · 17:00 · Demo AI Lab 1',descr:'Peer coding jams, web/app builds, and open-source sprints.',members:[1,2],count:142},
      {id:2,name:'MechaMinds Robotics Society',cat:'Robotics Clubs',meetup:'Fridays · 16:30 · Demo Robotics & IoT Lab',descr:'Embedded hardware, Arduino/ESP32, and autonomous bot projects.',members:[2],count:88},
      {id:3,name:'Aura Cultural Collective',cat:'Cultural Clubs',meetup:'Thursdays · 17:30 · Demo Main Auditorium',descr:'Music, drama, design, and campus cultural fests.',members:[],count:164},
      {id:4,name:'Campus Athletics & Badminton',cat:'Sports Clubs',meetup:'Daily · 18:00 · Demo Sports Area',descr:'Badminton, basketball, chess, and friendly student leagues.',members:[],count:115},
      {id:5,name:'IEEE / Tech Innovators Circle',cat:'Technical Societies',meetup:'Saturdays · 11:00 · Demo Block A',descr:'Research paper reading, AI seminars, and technical workshops.',members:[],count:96}
    ],
    clubUpdates:[
      {id:1,clubId:1,author:'Riya Sen (Club Rep)',title:'Buildathon Team Mixer This Wednesday',body:'Solo participants looking for frontend/backend teammates can join at 5 PM in Demo AI Lab 1.',status:'approved',created:today()},
      {id:2,clubId:2,author:'Riya Sen (Club Rep)',title:'Robotics Sensor Kit Checkout Open',body:'Club members can borrow demo Arduino & ultrasonic sensor kits for weekend practice.',status:'pending',created:today()}
    ],
    market:[
      {id:1,uid:0,title:'Introduction to Algorithms (CLRS, Clean Copy)',cat:'Used Books',mode:'Sell',price:420,exchange:'',condition:'Good',place:'Demo Central Library',descr:'Neat condition, minimal pencil marks on first 2 chapters.',image:'',reports:0,msgs:[]},
      {id:2,uid:0,title:'Casio Scientific Calculator fx-991EX',cat:'Engineering Calculators',mode:'Exchange',price:0,exchange:'Sem 4 DBMS Textbook',condition:'Like New',place:'Demo Student Cafeteria',descr:'Perfect working condition with cover.',image:'',reports:0,msgs:[]},
      {id:3,uid:0,title:'Lab Apron & Geometry Drafting Kit',cat:'College Accessories',mode:'Sell',price:180,exchange:'',condition:'Very Good',place:'Demo Block B Entrance',descr:'Used for one semester only, washed and clean.',image:'',reports:0,msgs:[]}
    ],
    suggestions:[
      {id:1,author:'Demo Student',anonymous:false,category:'Campus Facility',title:'More Power Outlets in Library Floor 2',body:'Adding extension strips near the quiet reading desks would help laptop users.',votes:24,votedBy:[1],status:'Planned',created:addDays(-2)},
      {id:2,author:'Anonymous Student',anonymous:true,category:'Campus Buddy App',title:'Dark Mode & Quick Timetable Export',body:'Love the dark navy theme—exporting weekly timetable as image would be super useful!',votes:18,votedBy:[],status:'In Progress',created:addDays(-1)}
    ],
    polls:[
      {id:1,question:'Which workshop should we organize next?',options:[{id:'a',label:'React + Tailwind UI Bootcamp',votes:34},{id:'b',label:'DSA & Interview Problem Solving',votes:41},{id:'c',label:'IoT & Robotics Hardware Lab',votes:22}],votedBy:{}},
      {id:2,question:'Which Campus Buddy feature should we add next?',options:[{id:'a',label:'GPA / CGPA Semester Calculator',votes:48},{id:'b',label:'Peer Study Group Finder',votes:29},{id:'c',label:'Mess / Cafeteria Daily Menu',votes:37}],votedBy:{}},
      {id:3,question:'What campus problem should we solve first?',options:[{id:'a',label:'Faster Lost & Found item matching',votes:31},{id:'b',label:'Centralized PYQ & lab manual archive',votes:52},{id:'c',label:'Clearer classroom & lab directions',votes:19}],votedBy:{}}
    ],
    notifications:[
      {id:1,kind:'Announcement',title:'Welcome to Campus Buddy (ITER Demo)',body:'Customize your daily timetable in Smart Timetable or test the 75% Attendance calculator.',time:'Today',read:false,link:'classes'},
      {id:2,kind:'Assignment',title:'Assignment Due in 2 Days',body:'Graph Traversal & Shortest Path Lab (DSA) is coming up.',time:'Today',read:false,link:'materials'},
      {id:3,kind:'Event',title:'Full-Stack React & Supabase Workshop',body:'Scheduled today at 16:00 in Demo Labs Wing · AI Lab 1.',time:'Today',read:false,link:'events'},
      {id:4,kind:'Lost & Found',title:'New Found Item Posted',body:'Blue Insulated Water Bottle found in Demo Central Library.',time:'Earlier',read:true,link:'lost'}
    ]
  };
}

function getDb(){
  try{const raw=localStorage.getItem(DB_KEY);if(raw)return JSON.parse(raw)}catch{}
  const s=createSeed();saveDb(s);return s;
}
function saveDb(db){try{localStorage.setItem(DB_KEY,JSON.stringify(db))}catch{}}
function pubUser(u){return{id:u.id,name:u.name,email:u.email,role:u.role,active:u.active!==false,provider:u.provider||'email',department:u.department||'CSE',semester:u.semester||'Sem 4',interests:u.interests||[],avatar:u.avatar||''}}
function safeAuthor(me,db){
  if(!db.prefs?.privateNames)return me.name;
  return me.name.split(' ').map(w=>w[0]?w[0].toUpperCase()+'.':'').join(' ').trim()||'Verified Student';
}

function getSupabaseClient(){
  try{
    const db=getDb(),url=db.prefs?.supabaseUrl||window.CB_CONFIG?.supabaseUrl,key=db.prefs?.supabaseKey||window.CB_CONFIG?.supabaseKey;
    if(url&&key&&window.supabase?.createClient)return window.supabase.createClient(url,key);
  }catch{}
  return null;
}

function api(p,m='GET',b={}){
  const db=getDb(),[path,qs]=p.split('?'),me=db.users.find(u=>u.id===db.sessionUid)||null;
  const reqAdmin=()=>{if(!me||me.role!=='admin')throw new Error('Administrator authorization required.')};
  const pushNotif=(kind,title,body,link='dash')=>{db.notifications.unshift({id:++db.seq,kind,title,body,time:'Just now',read:false,link})};

  // Auth
  if(path==='me'){if(!me)throw new Error('Not signed in');if(me.active===false)throw new Error('Account deactivated by admin.');return{user:pubUser(me),prefs:db.prefs}}
  if(path==='logout'){db.sessionUid=null;saveDb(db);return{ok:true}}
  if(path==='login'){
    const em=String(b.email||'').trim().toLowerCase(),u=db.users.find(x=>x.email===em);
    if(!u)throw new Error('No account found for this email. Create an account or use Continue with Google (Gmail).');
    if(u.active===false)throw new Error('This account has been deactivated by an administrator.');
    if(!u.password)throw new Error('This account uses Gmail sign-in. Click "Continue with Google (Gmail)" or reset your password.');
    if(u.password!==b.password)throw new Error('Incorrect password. Try again or click "Forgot password?".');
    db.sessionUid=u.id;saveDb(db);return{user:pubUser(u),prefs:db.prefs};
  }
  if(path==='register'){
    const em=String(b.email||'').trim().toLowerCase(),name=String(b.name||'').trim();
    if(!name||!em||String(b.password||'').length<8)throw new Error('Fill all required fields (password 8+ characters).');
    if(db.users.some(x=>x.email===em))throw new Error('An account with this email already exists.');
    const u={id:++db.seq,name,email:em,password:b.password,role:'student',active:true,provider:'email',department:b.department||'CSE',semester:b.semester||'Sem 4',interests:['Coding','Campus Life'],avatar:''};
    db.users.push(u);db.sessionUid=u.id;saveDb(db);return{user:pubUser(u),prefs:db.prefs};
  }
  if(path==='auth/google'){
    const em=String(b.email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))throw new Error('Enter a valid Gmail address.');
    let u=db.users.find(x=>x.email===em);
    if(!u){
      const rawName=String(b.name||'').trim()||em.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      u={id:++db.seq,name:rawName,email:em,password:'',role:'student',active:true,provider:'gmail',department:'CSE',semester:'Sem 4',interests:['Campus Life'],avatar:''};
      db.users.push(u);
    }else{
      if(u.active===false)throw new Error('This account has been deactivated.');
      u.provider='gmail';if(b.name?.trim())u.name=b.name.trim();
    }
    db.sessionUid=u.id;saveDb(db);return{user:pubUser(u),prefs:db.prefs};
  }
  if(path==='forgot-password'){
    const em=String(b.email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))throw new Error('Enter a valid Gmail address.');
    const code=String(Math.floor(100000+Math.random()*900000));
    db.resets[em]={code,token:'',exp:Date.now()+600000};saveDb(db);
    return{ok:true,previewCode:code};
  }
  if(path==='verify-reset-code'){
    const em=String(b.email||'').trim().toLowerCase(),rec=db.resets[em];
    if(!rec||rec.exp<Date.now())throw new Error('Verification code expired.');
    if(rec.code!==String(b.code||'').trim())throw new Error('Invalid 6-digit verification code.');
    rec.token='tok_'+Math.random().toString(36).slice(2);saveDb(db);return{token:rec.token};
  }
  if(path==='reset-password'){
    const em=String(b.email||'').trim().toLowerCase(),rec=db.resets[em];
    if(!rec||rec.token!==b.token)throw new Error('Reset session expired.');
    let u=db.users.find(x=>x.email===em);
    if(!u){u={id:++db.seq,name:em.split('@')[0],email:em,password:b.password,role:'student',active:true,provider:'email',department:'CSE',semester:'Sem 4',interests:[],avatar:''};db.users.push(u)}
    else u.password=b.password;
    delete db.resets[em];db.sessionUid=u.id;saveDb(db);return{ok:true,user:pubUser(u),prefs:db.prefs};
  }

  if(!me)throw new Error('Please log in first.');

  // Profile & Prefs
  if(path==='prefs'&&m==='GET')return db.prefs;
  if(path==='prefs'&&m==='POST'){db.prefs={...db.prefs,...b};saveDb(db);return db.prefs}
  if(path==='profile'&&m==='POST'){
    me.name=(b.name||me.name).trim();
    me.department=b.department||me.department;
    me.semester=b.semester||me.semester;
    if(Array.isArray(b.interests))me.interests=b.interests;
    if(b.avatar!==undefined)me.avatar=b.avatar;
    saveDb(db);return{user:pubUser(me)};
  }
  if(path==='reset-demo'&&m==='POST'){const u=me;const fresh=createSeed();if(!fresh.users.some(x=>x.email===u.email))fresh.users.push(u);fresh.sessionUid=u.id;saveDb(fresh);return{ok:true}}

  // Subjects & Timetable
  if(path==='subjects'&&m==='GET')return db.subjects;
  if(path==='subjects'&&m==='POST'){const s={id:++db.seq,code:(b.code||'SUB').trim(),name:b.name.trim(),faculty:(b.faculty||'').trim(),room:(b.room||'').trim(),descr:(b.descr||'').trim(),slots:[],materials:[]};db.subjects.push(s);pushNotif('Timetable','Subject Added',`${s.name} added to your Smart Timetable.`,'classes');saveDb(db);return{ok:true,id:s.id}}
  if(path.startsWith('subjects/')&&m==='DELETE'){const id=+path.split('/')[1];db.subjects=db.subjects.filter(s=>s.id!==id);db.attendance=db.attendance.filter(a=>a.sid!==id);saveDb(db);return{ok:true}}
  if(path==='slots'&&m==='POST'){const s=db.subjects.find(x=>x.id==b.sid);if(s){const ds=Array.isArray(b.days)?b.days:[b.day];ds.forEach(d=>{if(!s.slots.some(l=>l.day===+d&&l.start===b.start&&l.end===b.end))s.slots.push({day:+d,start:b.start,end:b.end,kind:b.kind||'Lecture'})});saveDb(db)}return{ok:true}}
  if(path==='slots/remove'&&m==='POST'){const s=db.subjects.find(x=>x.id==b.sid);if(s){s.slots=s.slots.filter(l=>!(l.day===+b.day&&l.start===b.start&&l.end===b.end));saveDb(db)}return{ok:true}}

  // Attendance
  if(path==='attendance'&&m==='GET'){
    const mine=db.attendance.filter(a=>a.uid===me.id);
    const summary=db.subjects.map(s=>{const list=mine.filter(a=>a.sid===s.id);return{sid:s.id,p:list.filter(a=>a.present).length,t:list.length}});
    const history=mine.slice().reverse().map(a=>({...a,name:(db.subjects.find(s=>s.id===a.sid)||{}).name||'Subject'}));
    return{summary,history};
  }
  if(path==='attendance'&&m==='POST'){db.attendance.push({id:++db.seq,uid:me.id,sid:+b.sid,day:b.day,present:!!b.present});saveDb(db);return{ok:true}}
  if(path.startsWith('attendance/')&&m==='DELETE'){const id=+path.split('/')[1];db.attendance=db.attendance.filter(a=>!(a.id===id&&a.uid===me.id));saveDb(db);return{ok:true}}

  // Assignments & Announcements
  if(path==='assignments'&&m==='GET')return db.assignments.slice().sort((a,b)=>a.due>b.due?1:-1);
  if(path==='assignments'&&m==='POST'){db.assignments.push({id:++db.seq,subject:b.subject,title:b.title,due:b.due,done:false});pushNotif('Assignment','New Assignment Reminder',`${b.title} (${b.subject}) due ${b.due}.`,'materials');saveDb(db);return{ok:true}}
  if(path.startsWith('assignments/')&&path.endsWith('/toggle')&&m==='POST'){const id=+path.split('/')[1],a=db.assignments.find(x=>x.id===id);if(a){a.done=!a.done;saveDb(db)}return{ok:true}}
  if(path.startsWith('assignments/')&&m==='DELETE'){const id=+path.split('/')[1];db.assignments=db.assignments.filter(x=>x.id!==id);saveDb(db);return{ok:true}}
  if(path==='announcements'&&m==='GET')return db.announcements.slice().reverse();
  if(path==='announcements'&&m==='POST'){reqAdmin();db.announcements.push({id:++db.seq,kind:b.kind||'Notice',title:b.title,body:b.body});pushNotif('Announcement',b.title,b.body,'dash');saveDb(db);return{ok:true}}
  if(path.startsWith('announcements/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.announcements=db.announcements.filter(x=>x.id!==id);saveDb(db);return{ok:true}}

  // Events
  if(path==='events'&&m==='GET')return db.events.map(e=>({...e,n:e.regs.length,mine:e.regs.includes(me.id),saved:(e.savedBy||[]).includes(me.id)}));
  if(path==='events'&&m==='POST'){
    const isAdmin=me.role==='admin';
    db.events.push({id:++db.seq,title:b.title,kind:b.kind||'Event',day:b.day,time:b.time,deadline:b.deadline||b.day,venue:b.venue,image:b.image||bannerSvg('#1e3a8a','#6d28d9',b.kind||'Campus Event'),descr:b.descr,approved:isAdmin,regs:[],savedBy:[]});
    if(isAdmin)pushNotif('Event','New Campus Event',`${b.title} scheduled on ${b.day}.`,'events');
    saveDb(db);return{ok:true,approved:isAdmin};
  }
  if(path.startsWith('events/')&&path.endsWith('/register')&&m==='POST'){const id=+path.split('/')[1],ev=db.events.find(e=>e.id===id);if(ev){const i=ev.regs.indexOf(me.id);if(i>=0)ev.regs.splice(i,1);else{ev.regs.push(me.id);pushNotif('Event','Registration Confirmed',`You are registered for ${ev.title} on ${ev.day}.`,'events')}saveDb(db)}return{ok:true}}
  if(path.startsWith('events/')&&path.endsWith('/save')&&m==='POST'){const id=+path.split('/')[1],ev=db.events.find(e=>e.id===id);if(ev){ev.savedBy=ev.savedBy||[];const i=ev.savedBy.indexOf(me.id);i>=0?ev.savedBy.splice(i,1):ev.savedBy.push(me.id);saveDb(db)}return{ok:true}}
  if(path.startsWith('events/')&&path.endsWith('/approve')&&m==='POST'){reqAdmin();const id=+path.split('/')[1],ev=db.events.find(e=>e.id===id);if(ev){ev.approved=true;pushNotif('Event','Event Published',`${ev.title} is now live in Events Hub.`,'events');saveDb(db)}return{ok:true}}
  if(path.startsWith('events/')&&m==='PUT'){reqAdmin();const id=+path.split('/')[1],ev=db.events.find(e=>e.id===id);if(ev){Object.assign(ev,{title:b.title||ev.title,venue:b.venue||ev.venue,day:b.day||ev.day,time:b.time||ev.time,kind:b.kind||ev.kind,descr:b.descr??ev.descr});saveDb(db)}return{ok:true}}
  if(path.startsWith('events/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.events=db.events.filter(e=>e.id!==id);saveDb(db);return{ok:true}}

  // Lost & Found
  if(path==='items'&&m==='GET'){return db.items.slice().reverse().map(x=>({...x,mine:x.uid===me.id}))}
  if(path==='items'&&m==='POST'){db.items.push({id:++db.seq,uid:me.id,kind:b.kind,status:'open',title:b.title,category:b.category,place:b.place,date:b.date||today(),descr:b.descr,image:b.image||'',reviewed:false,msgs:[]});pushNotif('Lost & Found',`Item Reported (${b.kind})`,`${b.title} at ${b.place}.`,'lost');saveDb(db);return{ok:true}}
  if(path.startsWith('items/')&&path.endsWith('/status')&&m==='POST'){const id=+path.split('/')[1],it=db.items.find(x=>x.id===id);if(it&&(it.uid===me.id||me.role==='admin')){it.status=b.status;if(b.status==='recovered')pushNotif('Lost & Found','Item Marked Recovered',`${it.title} was marked recovered.`,'lost');saveDb(db)}return{ok:true}}
  if(path.startsWith('items/')&&path.endsWith('/review')&&m==='POST'){reqAdmin();const id=+path.split('/')[1],it=db.items.find(x=>x.id===id);if(it){it.reviewed=true;saveDb(db)}return{ok:true}}
  if(path.startsWith('items/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.items=db.items.filter(x=>x.id!==id);saveDb(db);return{ok:true}}
  if(path.startsWith('items/')&&path.endsWith('/messages')){
    const id=+path.split('/')[1],it=db.items.find(x=>x.id===id);if(!it)return[];
    if(m==='GET')return it.msgs.map(x=>({...x,mine:x.uid===me.id}));
    if(m==='POST'){it.msgs.push({uid:me.id,name:safeAuthor(me,db),body:b.body});saveDb(db);return{ok:true}}
  }

  // Study Materials (requires admin approval unless admin)
  if(path==='study'&&m==='GET')return db.study.slice().reverse().map(r=>({...r,saved:(r.savedBy||[]).includes(me.id)}));
  if(path==='study'&&m==='POST'){
    const status=me.role==='admin'?'approved':'pending';
    db.study.push({id:++db.seq,sem:b.sem,type:b.type,subject:b.subject,title:b.title,author:safeAuthor(me,db),url:b.url,status,savedBy:[]});
    saveDb(db);return{ok:true,status};
  }
  if(path.startsWith('study/')&&path.endsWith('/bookmark')&&m==='POST'){const id=+path.split('/')[1],r=db.study.find(x=>x.id===id);if(r){r.savedBy=r.savedBy||[];const i=r.savedBy.indexOf(me.id);i>=0?r.savedBy.splice(i,1):r.savedBy.push(me.id);saveDb(db)}return{ok:true}}
  if(path.startsWith('study/')&&path.endsWith('/approve')&&m==='POST'){reqAdmin();const id=+path.split('/')[1],r=db.study.find(x=>x.id===id);if(r){r.status='approved';saveDb(db)}return{ok:true}}
  if(path.startsWith('study/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.study=db.study.filter(x=>x.id!==id);saveDb(db);return{ok:true}}

  // Map
  if(path==='locations'&&m==='GET')return DEMO_MAP_LOCATIONS;

  // Clubs & Updates (club_rep or admin can publish updates -> admin approval)
  if(path==='clubs'&&m==='GET')return{clubs:db.clubs.map(c=>({...c,joined:c.members.includes(me.id)})),updates:db.clubUpdates.slice().reverse()};
  if(path==='clubs'&&m==='POST'){reqAdmin();db.clubs.push({id:++db.seq,name:b.name,cat:b.cat,meetup:b.meetup,descr:b.descr,members:[],count:1});saveDb(db);return{ok:true}}
  if(path.startsWith('clubs/')&&path.endsWith('/join')&&m==='POST'){const id=+path.split('/')[1],c=db.clubs.find(x=>x.id===id);if(c){const i=c.members.indexOf(me.id);if(i>=0){c.members.splice(i,1);c.count=Math.max(0,c.count-1)}else{c.members.push(me.id);c.count++}saveDb(db)}return{ok:true}}
  if(path.startsWith('clubs/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.clubs=db.clubs.filter(x=>x.id!==id);db.clubUpdates=db.clubUpdates.filter(u=>u.clubId!==id);saveDb(db);return{ok:true}}
  if(path==='club-updates'&&m==='POST'){
    if(me.role!=='admin'&&me.role!=='club_rep')throw new Error('Only authorized club representatives or admins can publish club updates.');
    const status=me.role==='admin'?'approved':'pending';
    db.clubUpdates.push({id:++db.seq,clubId:+b.clubId,author:me.name,title:b.title,body:b.body,status,created:today()});
    saveDb(db);return{ok:true,status};
  }
  if(path.startsWith('club-updates/')&&path.endsWith('/approve')&&m==='POST'){reqAdmin();const id=+path.split('/')[1],u=db.clubUpdates.find(x=>x.id===id);if(u){u.status='approved';saveDb(db)}return{ok:true}}
  if(path.startsWith('club-updates/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.clubUpdates=db.clubUpdates.filter(x=>x.id!==id);saveDb(db);return{ok:true}}

  // Marketplace
  if(path==='market'&&m==='GET')return db.market.slice().reverse().map(x=>({...x,mine:x.uid===me.id}));
  if(path==='market'&&m==='POST'){db.market.push({id:++db.seq,uid:me.id,title:b.title,cat:b.cat,mode:b.mode,price:+(b.price||0),exchange:b.exchange||'',condition:b.condition||'Good',place:b.place,descr:b.descr,image:b.image||'',reports:0,msgs:[]});saveDb(db);return{ok:true}}
  if(path.startsWith('market/')&&path.endsWith('/report')&&m==='POST'){const id=+path.split('/')[1],it=db.market.find(x=>x.id===id);if(it){it.reports=(it.reports||0)+1;saveDb(db)}return{ok:true}}
  if(path.startsWith('market/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.market=db.market.filter(x=>x.id!==id);saveDb(db);return{ok:true}}
  if(path.startsWith('market/')&&path.endsWith('/messages')){
    const id=+path.split('/')[1],it=db.market.find(x=>x.id===id);if(!it)return[];
    if(m==='GET')return it.msgs.map(x=>({...x,mine:x.uid===me.id}));
    if(m==='POST'){it.msgs.push({uid:me.id,name:safeAuthor(me,db),body:b.body});saveDb(db);return{ok:true}}
  }

  // Campus Voice: Suggestions & Polls
  if(path==='voice'&&m==='GET')return{
    suggestions:db.suggestions.slice().reverse().map(s=>({...s,voted:(s.votedBy||[]).includes(me.id)})),
    polls:db.polls.slice().reverse().map(pl=>({...pl,myVote:(pl.votedBy||{})[me.id]||null,total:pl.options.reduce((a,o)=>a+o.votes,0)}))
  };
  if(path==='suggestions'&&m==='POST'){
    const anon=!!b.anonymous;
    db.suggestions.push({id:++db.seq,author:anon?'Anonymous Student':safeAuthor(me,db),anonymous:anon,category:b.category||'Campus Facility',title:b.title,body:b.body,votes:1,votedBy:[me.id],status:'Under Review',created:today()});
    saveDb(db);return{ok:true};
  }
  if(path.startsWith('suggestions/')&&path.endsWith('/vote')&&m==='POST'){
    const id=+path.split('/')[1],sg=db.suggestions.find(x=>x.id===id);
    if(sg){sg.votedBy=sg.votedBy||[];const i=sg.votedBy.indexOf(me.id);if(i>=0){sg.votedBy.splice(i,1);sg.votes=Math.max(0,sg.votes-1)}else{sg.votedBy.push(me.id);sg.votes++}saveDb(db)}
    return{ok:true};
  }
  if(path.startsWith('suggestions/')&&path.endsWith('/status')&&m==='POST'){reqAdmin();const id=+path.split('/')[1],sg=db.suggestions.find(x=>x.id===id);if(sg){sg.status=b.status;saveDb(db)}return{ok:true}}
  if(path.startsWith('suggestions/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.suggestions=db.suggestions.filter(x=>x.id!==id);saveDb(db);return{ok:true}}
  if(path==='polls'&&m==='POST'){
    const opts=(b.options||[]).filter(Boolean).map((lbl,idx)=>({id:String.fromCharCode(97+idx),label:lbl.trim(),votes:0}));
    if(opts.length<2)throw new Error('Provide at least 2 poll options.');
    db.polls.push({id:++db.seq,question:b.question.trim(),options:opts,votedBy:{}});
    saveDb(db);return{ok:true};
  }
  if(path.startsWith('polls/')&&path.endsWith('/vote')&&m==='POST'){
    const id=+path.split('/')[1],pl=db.polls.find(x=>x.id===id);
    if(pl){
      pl.votedBy=pl.votedBy||{};
      const prevOpt=pl.votedBy[me.id];
      if(prevOpt){const old=pl.options.find(o=>o.id===prevOpt);if(old&&old.votes>0)old.votes--}
      const next=pl.options.find(o=>o.id===b.optionId);
      if(next){next.votes++;pl.votedBy[me.id]=next.id}
      saveDb(db);
    }
    return{ok:true};
  }
  if(path.startsWith('polls/')&&m==='DELETE'){reqAdmin();const id=+path.split('/')[1];db.polls=db.polls.filter(x=>x.id!==id);saveDb(db);return{ok:true}}

  // Notifications
  if(path==='notifications'&&m==='GET')return db.notifications;
  if(path==='notifications/read-all'&&m==='POST'){db.notifications.forEach(n=>n.read=true);saveDb(db);return{ok:true}}
  if(path.startsWith('notifications/')&&path.endsWith('/read')&&m==='POST'){const id=+path.split('/')[1],n=db.notifications.find(x=>x.id===id);if(n){n.read=true;saveDb(db)}return{ok:true}}

  // Admin Users & Overview
  if(path==='admin/overview'&&m==='GET'){
    reqAdmin();
    return{
      users:db.users.map(pubUser),
      stats:{
        totalUsers:db.users.length,
        subjects:db.subjects.length,
        pendingEvents:db.events.filter(e=>!e.approved).length,
        pendingStudy:db.study.filter(s=>s.status==='pending').length,
        pendingClubUpdates:db.clubUpdates.filter(u=>u.status==='pending').length,
        reportedMarket:db.market.filter(m=>m.reports>0).length,
        openLostFound:db.items.filter(i=>i.status==='open').length,
        suggestions:db.suggestions.length
      }
    };
  }
  if(path.startsWith('admin/users/')&&m==='POST'){
    reqAdmin();const id=+path.split('/')[2],u=db.users.find(x=>x.id===id);
    if(u){if(b.role)u.role=b.role;if(b.active!==undefined)u.active=b.active;saveDb(db)}
    return{ok:true};
  }
  throw new Error('Unknown endpoint: '+path);
}
