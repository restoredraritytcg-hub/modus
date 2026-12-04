/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayKey=()=>dkey(new Date());
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmt=n=>Math.round(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtTime=d=>{d=new Date(d);let h=d.getHours();const ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${pad(d.getMinutes())} ${ap}`};
const fmt12=t=>{const [h,m]=t.split(':').map(Number);return fmtTime(new Date(2000,0,1,h,m))};
const clock=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60;return (h?h+':'+pad(m):m)+':'+pad(c)};
const hm=v=>`${Math.floor(v)}h ${Math.round((v%1)*60)}m`;

const I={
 home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 syringe:'<path d="M18 2l4 4M17 7l3-3M19 9l-8.7 8.7a1 1 0 0 1-.7.3H7v-2.6a1 1 0 0 1 .3-.7L16 6M9 11l4 4M5 19l-3 3M14 4l6 6"/>',
 dumbbell:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
 utensils:'<path d="M6 3v7a3 3 0 0 0 6 0V3M9 3v18M18 21V3c-2.5 1.5-4 4.5-4 8v3h4"/>',
 chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
 drop:'<path d="M12 2.5S5 10 5 14.5a7 7 0 0 0 14 0C19 10 12 2.5 12 2.5z"/>',
 pill:'<path d="M10.5 20.5l10-10a4.95 4.95 0 0 0-7-7l-10 10a4.95 4.95 0 0 0 7 7zM8.5 8.5l7 7"/>',
 pulse:'<path d="M3 12h4l2.5-7 5 14 2.5-7h4"/>',
 feet:'<path d="M8 3c-2 0-3 2-3 4s1 3 3 3 3-1 3-3-1-4-3-4zM6 13h4v3a2 2 0 0 1-4 0zM16 8c-2 0-3 2-3 4s1 3 3 3 3-1 3-3-1-4-3-4zM14 18h4v2a2 2 0 0 1-4 0z"/>',
 cal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 chev:'<path d="M9 6l6 6-6 6"/>',
 back:'<path d="M15 6l-6 6 6 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 flask:'<path d="M9 2h6M10 2v6.5L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8.5V2M7.5 14h9"/>',
 swap:'<path d="M7 4l-4 4 4 4M3 8h13M17 20l4-4-4-4M21 16H8"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 user:'<path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM3.5 21a8.5 8.5 0 0 1 17 0"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v12H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/>',
 file:'<path d="M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
 shield:'<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6zM8.5 12l2.5 2.5 4.5-5"/>',
 vial:'<path d="M9 2h6M10 2v3h4V2M8.5 5h7v15a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2zM8.5 12h7"/>',
 target:'<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01"/>',
 info:'<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01"/>',
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 9v6M10.5 9v6M14 9v6M17 9v6"/>'
};
const ic=(n,s=22,sw=1.6)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const chk=on=>`<span class="chk ${on?'on':''}">${ic('check',15,3)}</span>`;
const logo=h=>`<svg height="${h}" viewBox="0 0 48 40" aria-label="Modus"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f5"/><stop offset="1" stop-color="#8f969a"/></linearGradient></defs><path d="M6 35V6l18 21L42 6v29" fill="none" stroke="url(#mg)" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/></svg>`;
/* Modus mark: a single continuous stroke M. Badge version sits in a soft rounded-square app-icon tile. */
const badge=h=>`<svg height="${h}" viewBox="0 0 64 64" aria-label="Modus"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f5"/><stop offset="1" stop-color="#8f969a"/></linearGradient></defs><rect x="1.5" y="1.5" width="61" height="61" rx="17" fill="#101112" stroke="#34373a" stroke-width="1.5"/><path transform="translate(13 15.5) scale(.8)" d="M6 35V6l18 21L42 6v29" fill="none" stroke="url(#mg)" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/></svg>`;
function ring(p,size,stroke,color,inner){
  const r=(size-stroke)/2,c=2*Math.PI*r,off=c*(1-Math.max(0,Math.min(1,p)));
  return `<div class="ring hud" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#2b2d2e" stroke-width="${stroke}"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" style="transition:stroke-dashoffset .5s ease"/></svg><div class="ringin">${inner||''}</div></div>`;
}

/* ---------- data ---------- */
const KEY=STORE_KEY; // 'modus-proto-v1' — see lib/storage.js
const SITES={hormone:['Left glute','Right glute','Left delt','Right delt','Left quad','Right quad'],peptide:['Abdomen left','Abdomen right','Thigh left','Thigh right']};
const TPL={'Upper Body':['Bench Press','Barbell Row','Overhead Press','Lat Pulldown'],'Lower Body':['Squat','Romanian Deadlift','Leg Press','Calf Raise'],'Push':['Bench Press','Overhead Press','Incline DB Press','Triceps Pushdown'],'Pull':['Barbell Row','Lat Pulldown','Face Pull','Biceps Curl'],'Custom':[]};
const DEFW={'Bench Press':135,'Barbell Row':115,'Overhead Press':75,'Lat Pulldown':110,'Squat':185,'Romanian Deadlift':155,'Leg Press':270,'Calf Raise':120,'Incline DB Press':60,'Triceps Pushdown':50,'Face Pull':40,'Biceps Curl':30,'Deadlift':225,'Lunge':40,'Lateral Raise':20};
const CARDIO={'Incline walk':{mph:3.5,cpm:9},'Walk':{mph:3.2,cpm:5},'Run':{mph:6,cpm:11},'Bike':{mph:14,cpm:8},'Row':{mph:4,cpm:9},'Swim':{mph:1.5,cpm:8}};
const LIB=[{name:'Chicken, rice & greens',cal:620,p:48,c:62,f:14},{name:'Greek yogurt & berries',cal:240,p:22,c:26,f:5},{name:'Protein shake',cal:180,p:30,c:6,f:3},{name:'Steak & sweet potato',cal:740,p:56,c:58,f:30},{name:'Oats, whey & banana',cal:460,p:34,c:64,f:8},{name:'Three eggs & toast',cal:420,p:24,c:28,f:22}];
/* Built-in food reference (offline sample set — not a live external database; see chat). Values are per serving shown. */
const FOODDB=[
 {name:'Chicken breast, cooked',serv:'6 oz',cal:280,p:53,c:0,f:6},
 {name:'Ground beef 90/10, cooked',serv:'4 oz',cal:230,p:28,c:0,f:12},
 {name:'Salmon, cooked',serv:'6 oz',cal:350,p:46,c:0,f:17},
 {name:'Tilapia, cooked',serv:'6 oz',cal:220,p:46,c:0,f:3},
 {name:'Shrimp, cooked',serv:'6 oz',cal:200,p:42,c:1,f:2},
 {name:'Egg, large',serv:'1 egg',cal:72,p:6,c:0,f:5},
 {name:'Egg whites',serv:'1 cup',cal:126,p:26,c:2,f:0},
 {name:'Greek yogurt, plain nonfat',serv:'1 cup',cal:130,p:23,c:9,f:0},
 {name:'Cottage cheese, low-fat',serv:'1 cup',cal:180,p:24,c:8,f:5},
 {name:'Whey protein powder',serv:'1 scoop',cal:120,p:24,c:3,f:1},
 {name:'Tofu, firm',serv:'1 cup',cal:180,p:20,c:5,f:11},
 {name:'Black beans, cooked',serv:'1 cup',cal:227,p:15,c:41,f:1},
 {name:'Lentils, cooked',serv:'1 cup',cal:230,p:18,c:40,f:1},
 {name:'White rice, cooked',serv:'1 cup',cal:205,p:4,c:45,f:0},
 {name:'Brown rice, cooked',serv:'1 cup',cal:216,p:5,c:45,f:2},
 {name:'Quinoa, cooked',serv:'1 cup',cal:222,p:8,c:39,f:4},
 {name:'Oats, dry',serv:'1/2 cup',cal:150,p:5,c:27,f:3},
 {name:'Whole wheat bread',serv:'1 slice',cal:80,p:4,c:14,f:1},
 {name:'Bagel, plain',serv:'1 bagel',cal:270,p:10,c:53,f:1},
 {name:'Sweet potato, baked',serv:'1 medium',cal:112,p:2,c:26,f:0},
 {name:'Potato, baked',serv:'1 medium',cal:161,p:4,c:37,f:0},
 {name:'Pasta, cooked',serv:'1 cup',cal:220,p:8,c:43,f:1},
 {name:'Banana',serv:'1 medium',cal:105,p:1,c:27,f:0},
 {name:'Apple',serv:'1 medium',cal:95,p:0,c:25,f:0},
 {name:'Blueberries',serv:'1 cup',cal:84,p:1,c:21,f:0},
 {name:'Orange',serv:'1 medium',cal:62,p:1,c:15,f:0},
 {name:'Broccoli, cooked',serv:'1 cup',cal:55,p:4,c:11,f:0},
 {name:'Spinach, raw',serv:'2 cups',cal:14,p:2,c:2,f:0},
 {name:'Mixed salad greens',serv:'2 cups',cal:18,p:1,c:3,f:0},
 {name:'Avocado',serv:'1/2 avocado',cal:120,p:1,c:6,f:11},
 {name:'Almonds',serv:'1 oz (23)',cal:164,p:6,c:6,f:14},
 {name:'Peanut butter',serv:'2 tbsp',cal:190,p:8,c:7,f:16},
 {name:'Olive oil',serv:'1 tbsp',cal:119,p:0,c:0,f:14},
 {name:'Whole milk',serv:'1 cup',cal:150,p:8,c:12,f:8},
 {name:'Almond milk, unsweetened',serv:'1 cup',cal:30,p:1,c:1,f:2.5},
 {name:'Cheddar cheese',serv:'1 oz',cal:114,p:7,c:0,f:9},
 {name:'Protein bar',serv:'1 bar',cal:220,p:20,c:24,f:8},
 {name:'Chipotle chicken bowl (rice, beans, salsa)',serv:'1 bowl',cal:650,p:45,c:70,f:18},
 {name:'Big Mac',serv:'1 sandwich',cal:563,p:26,c:45,f:33},
 {name:'Protein shake, ready-to-drink',serv:'1 bottle',cal:160,p:30,c:5,f:3}
];
const THUMB=['#565a52','#4b5057','#5c5347','#474b4d','#585c5f','#514b47'];
const METRICS={weight:{label:'Weight',unit:'lb',dec:1,dir:'down'},bf:{label:'Body fat',unit:'%',dec:1,dir:'down'},sleep:{label:'Sleep',unit:'',dec:2,dir:'up'},steps:{label:'Steps',unit:'',dec:0,dir:'up'}};

function seed(){
  const now=new Date();
  const items=[
    {id:'trt',name:'TRT (Testosterone Cypionate)',kind:'hormone',dose:'100 mg',days:[1,4],time:'09:00'},
    {id:'hcg',name:'HCG',kind:'hormone',dose:'250 IU',days:[2,4,6],time:'09:00'},
    {id:'bpc',name:'BPC-157',kind:'peptide',dose:'250 mcg',days:[0,1,2,3,4,5,6],time:'08:00'},
    {id:'tb5',name:'TB-500',kind:'peptide',dose:'2 mg',days:[0,1,2,3,4,5,6],time:'20:00'}
  ];
  const logs=[],cnt={};let n=0;
  for(let k=14;k>=0;k--){
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-k);
    items.forEach((it,ix)=>{
      if(!it.days.includes(d.getDay()))return;
      if(k===0&&!['trt','bpc'].includes(it.id))return;
      if(k>0&&(k*3+ix)%11===0)return;
      const [h,m]=it.time.split(':').map(Number);
      const sites=SITES[it.kind];cnt[it.id]=cnt[it.id]||0;
      logs.push({id:'l'+(n++),item:it.id,date:dkey(d),ts:new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m).toISOString(),site:sites[cnt[it.id]++%sites.length],note:'',dose:it.dose});
    });
  }
  const dates=[];for(let k=29;k>=0;k--)dates.push(dkey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-k)));
  const mk=(a,b,amp,ph,dec)=>dates.map((d,i)=>({d,v:+(a+(b-a)*i/29+Math.sin(i*1.7+ph)*amp).toFixed(dec)}));
  const weight=mk(205,201.8,.5,0,1);weight[29].v=201.8;weight[22].v=204.2;
  const bf=mk(15.6,14.2,.08,1,1);bf[29].v=14.2;bf[22].v=15.3;
  const sleep=mk(7.2,7.53,.45,2,2);sleep[29].v=7.53;sleep[22].v=6.33;
  const steps=dates.slice(0,29).map((d,i)=>({d,v:Math.round(9000+Math.sin(i*1.3)*2200)}));steps[22].v=9087;
  const t=(h,m)=>new Date(now.getFullYear(),now.getMonth(),now.getDate(),h,m).toISOString();
  const workoutToday={name:'Upper Body',mins:52,ex:[
      {name:'Bench Press',sets:[8,8,8].map(r=>({w:135,r,d:true}))},
      {name:'Barbell Row',sets:[10,10,9].map(r=>({w:100,r,d:true}))},
      {name:'Overhead Press',sets:[8,8,7].map(r=>({w:75,r,d:true}))}]};
  const wTemplates=['Upper Body','Lower Body','Push','Pull'];
  const workoutHistory=[{id:'wh_today',date:todayKey(),name:workoutToday.name,mins:workoutToday.mins,ex:workoutToday.ex.map(e=>({name:e.name,sets:e.sets.map(s=>({w:s.w,r:s.r}))}))}];
  let ti=0;
  for(let k=29;k>=1;k--){
    if(k%3!==1)continue;
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-k);
    const name=wTemplates[ti%wTemplates.length];
    const bump=Math.floor(ti/4)*5;
    const reps=[8,8,7,6];
    const ex=TPL[name].map(en=>{const w=(DEFW[en]||50)+bump;return {name:en,sets:reps.slice(0,3+(ti%2)).map(r=>({w,r}))}});
    workoutHistory.push({id:'wh'+ti,date:dkey(d),name,mins:44+(ti%4)*3,ex});
    ti++;
  }
  const st={v:SCHEMA_VERSION,day:todayKey(),startDate:dates[15],onboarded:false,manual:{},consent:{accepted:false,at:null},
    items,logs,
    supps:[
      {id:'s1',name:'Fish Oil',dose:'1 softgel',slot:'Morning',done:true},
      {id:'s2',name:'Vitamin D3 + K2',dose:'1 cap',slot:'Morning',done:true},
      {id:'s3',name:'Magnesium (L-Threonate)',dose:'2 caps',slot:'Morning',done:true},
      {id:'s4',name:'Multivitamin',dose:'1 tab',slot:'Morning',done:true},
      {id:'s5',name:'Zinc',dose:'1 cap',slot:'Evening',done:true},
      {id:'s6',name:'Magnesium (Glycinate)',dose:'2 caps',slot:'Evening',done:false},
      {id:'s7',name:'Ashwagandha',dose:'1 cap',slot:'Evening',done:false}
    ],
    workout:{status:'done',...workoutToday},
    workoutHistory,
    cardio:[{type:'Incline walk',mins:30,mi:2.1,cal:310}],cardioGoal:30,
    steps:{count:11428,goal:15000},
    goals:{cal:2200,p:170,c:170,f:70},
    meals:[
      {id:'m1',name:'Meal 1',cal:682,p:62,c:55,f:23,t:'8:45 AM',eaten:true,col:0},
      {id:'m2',name:'Meal 2',cal:968,p:80,c:72,f:40,t:'1:30 PM',eaten:true,col:1}],
    hyd:{goal:120,log:[{oz:16,t:'8:12 AM'},{oz:24,t:'10:34 AM'},{oz:24,t:'1:02 PM'},{oz:16,t:'3:45 PM'},{oz:16,t:'5:10 PM'}]},
    metrics:{weight,bf,sleep,steps}
  };
  st.profile=defaultProfile(st);
  st.dayLog=seedDayLog(st,now);
  st.vials=seedVials(now);
  st.labs=seedLabs(now);
  return st;
}
/* ---------- profile, history and sample data (schema v3) ---------- */
function defaultProfile(s){
  const w=(s.metrics&&s.metrics.weight)||[],b=(s.metrics&&s.metrics.bf)||[];
  return {name:'',dob:'',sex:'male',heightIn:null,activity:'moderate',
    startWeight:w.length?w[0].v:null,goalWeight:null,startBf:b.length?b[0].v:null,goalBf:null,
    targets:{cal:s.goals.cal,p:s.goals.p,c:s.goals.c,f:s.goals.f,steps:s.steps.goal,water:s.hyd.goal,sleep:8,cardio:s.cardioGoal,trainDays:4},
    medical:{prescriber:'',clinic:'',goals:'',allergies:'',notes:''},
    prefs:{units:'imperial',syringe:'U-100',foodApiProxyUrl:'',reminders:{doses:true,water:false,checkin:true,labs:true}}};
}
function seedDayLog(st,now){
  const out={},wd=new Set(st.workoutHistory.map(w=>w.date));
  for(let k=14;k>=1;k--){
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-k),key=dkey(d),r=i=>(Math.sin(k*12.9898+i*78.233)*43758.5453)%1,a=i=>Math.abs(r(i));
    const cal=Math.round(st.goals.cal*(0.78+a(1)*0.32)),oz=Math.round(st.hyd.goal*(0.68+a(2)*0.42)/8)*8,cm=a(3)>0.35?30:a(3)>0.15?20:0,sd=a(4)>0.3?7:5;
    out[key]={meals:[{id:'dm'+k+'a',name:'Meal 1',cal:Math.round(cal*.45),p:Math.round(st.goals.p*.45),c:Math.round(st.goals.c*.45),f:Math.round(st.goals.f*.45),t:'9:00 AM',eaten:true},{id:'dm'+k+'b',name:'Meal 2',cal:cal-Math.round(cal*.45),p:Math.round(st.goals.p*.5),c:Math.round(st.goals.c*.5),f:Math.round(st.goals.f*.5),t:'1:30 PM',eaten:true}],
      hyd:[{oz:Math.round(oz/2),t:'10:00 AM'},{oz:oz-Math.round(oz/2),t:'3:00 PM'}],
      cardio:cm?[{type:'Incline walk',mins:cm,mi:+(cm*3.5/60).toFixed(1),cal:cm*9}]:[],
      supps:{done:sd,total:7},steps:(st.metrics.steps.find(x=>x.d===key)||{v:0}).v,workout:wd.has(key),
      goals:{cal:st.goals.cal,water:st.hyd.goal,cardio:st.cardioGoal}};
  }
  return out;
}
function seedVials(now){
  const ago=n=>dkey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-n));
  return [
    {id:'v_bpc',name:'BPC-157 5 mg',itemId:'bpc',compounds:[{name:'BPC-157',amt:5,unit:'mg'}],bac:2,reconDate:ago(6),doseAmt:250,doseUnit:'mcg',remainingMl:1.4,useWithinDays:28,leadDays:7,perWeek:null,status:'active',sample:true},
    {id:'v_hcg',name:'HCG 5,000 IU',itemId:'hcg',compounds:[{name:'HCG',amt:5000,unit:'iu'}],bac:5,reconDate:ago(10),doseAmt:250,doseUnit:'iu',remainingMl:4.75,useWithinDays:28,leadDays:7,perWeek:null,status:'active',sample:true}
  ];
}
function seedLabs(now){
  const ago=n=>dkey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-n));
  const base={tt:382,ft:9.6,e2:21,shbg:38,lh:4.2,fsh:5.1,hct:45.1,hgb:15.0,rbc:5.0,psa:0.8,igf1:162,tsh:2.1,ft3:3.1,ft4:1.2,tc:196,hdl:44,ldl:126,tg:142,glu:96,a1c:5.5,ast:24,alt:29,cr:1.05,egfr:94};
  const mid={tt:690,ft:18.2,e2:31,shbg:33,lh:1.1,fsh:1.3,hct:48.6,hgb:16.2,rbc:5.4,psa:0.9,igf1:205,tsh:1.9,ft3:3.3,ft4:1.2,tc:188,hdl:47,ldl:112,tg:118,glu:91,a1c:5.4,ast:27,alt:31,cr:1.1,egfr:90};
  const last={tt:845,ft:22.4,e2:38,shbg:31,lh:0.4,fsh:0.6,hct:51.8,hgb:17.1,rbc:5.7,psa:1.0,igf1:238,tsh:1.7,ft3:3.5,ft4:1.3,tc:181,hdl:49,ldl:104,tg:96,glu:88,a1c:5.3,ast:26,alt:28,cr:1.12,egfr:89};
  const reports=[{id:'lr_s1',fileId:null,name:'Baseline panel (sample)',mime:'',size:0,date:ago(120),provider:'Sample data',notes:'Before starting protocol',addedAt:new Date(now-120*864e5).toISOString()},
    {id:'lr_s2',fileId:null,name:'6-week follow-up (sample)',mime:'',size:0,date:ago(75),provider:'Sample data',notes:'',addedAt:new Date(now-75*864e5).toISOString()},
    {id:'lr_s3',fileId:null,name:'Quarterly panel (sample)',mime:'',size:0,date:ago(14),provider:'Sample data',notes:'Trough draw',addedAt:new Date(now-14*864e5).toISOString()}];
  const results=[];
  [[reports[0],base],[reports[1],mid],[reports[2],last]].forEach(([r,vals])=>Object.keys(vals).forEach(m=>results.push({id:r.id+'_'+m,marker:m,value:vals[m],date:r.date,reportId:r.id})));
  return {reports,results};
}
/* Schema migration: v2 (original prototype) -> v3 (profile, vials, day history, bloodwork, consent).
   Unknown or newer versions are ignored so a bad save never crashes the app. */
function migrate(s){
  if(!s||typeof s!=='object')return null;
  if(s.v===2){
    if(s.onboarded===undefined)s.onboarded=true; // returning users with pre-onboarding saves skip straight in
    if(!s.workoutHistory)s.workoutHistory=[];
    if(!s.manual)s.manual={};
    s.profile=defaultProfile(s);
    s.vials=[];s.dayLog={};s.labs={reports:[],results:[]};
    s.consent={accepted:false,at:null};
    delete s.adh; // hardcoded sample adherence: now computed from history
    s.v=3;
  }
  if(s.v!==SCHEMA_VERSION)return null;
  const P=s.profile||(s.profile=defaultProfile(s));
  const D=defaultProfile(s);
  P.targets={...D.targets,...(P.targets||{})};P.medical={...D.medical,...(P.medical||{})};
  P.prefs={...D.prefs,...(P.prefs||{}),reminders:{...D.prefs.reminders,...((P.prefs||{}).reminders||{})}};
  s.vials=s.vials||[];s.dayLog=s.dayLog||{};s.labs=s.labs||{reports:[],results:[]};s.consent=s.consent||{accepted:false,at:null};
  s.workoutHistory=s.workoutHistory||[];s.manual=s.manual||{};
  return s;
}
function load(){return migrate(Store.load())}
/* ?demo=1 opens a fully populated demo (lib/demo.js). It runs on in-memory storage, so it can never touch real data. */
const isDemoUrl=q=>/[?&]demo=1(&|$)/.test(q||'');
const DEMO_MODE=(()=>{try{return typeof location!=='undefined'&&isDemoUrl(location.search)}catch(e){return false}})();
if(DEMO_MODE){setStorageAdapter(createMemoryAdapter());setBlobStore(createMemoryBlobStore())}
let S=DEMO_MODE?buildDemoState(seed(),new Date()):(load()||seed());
if(DEMO_MODE)putDemoBlobs(Blobs);
/* Replaces the current data with the demo dataset (onboarding button and menu). */
function loadDemoData(){
  const prevConsent=S&&S.consent&&S.consent.accepted?S.consent:null;
  S=buildDemoState(seed(),new Date());if(prevConsent)S.consent=prevConsent; // keep an existing acknowledgement
  ui.resetArm=false;ui.demoArm=false;ui.pf=null;ui.recon.syr=null;ui.sheet=null;
  save();putDemoBlobs(Blobs);go('today');
}
function save(){Store.save(S)}
/* Snapshot of a finished day, so adherence and exports work from real history. */
function archiveDay(){
  S.dayLog=S.dayLog||{};
  S.dayLog[S.day]={meals:S.meals.map(m=>({...m})),hyd:S.hyd.log.map(h=>({...h})),cardio:S.cardio.map(c=>({...c})),
    supps:{done:S.supps.filter(x=>x.done).length,total:S.supps.length},steps:S.steps.count,workout:S.workout.status==='done',
    goals:{cal:S.goals.cal,water:S.hyd.goal,cardio:S.cardioGoal}};
  const keys=Object.keys(S.dayLog).sort();while(keys.length>400)delete S.dayLog[keys.shift()];
}
function rollover(){
  const tk=todayKey();if(S.day===tk)return;
  archiveDay();
  S.metrics.steps.push({d:S.day,v:S.steps.count});
  S.day=tk;S.hyd.log=[];S.meals=[];S.supps.forEach(s=>s.done=false);
  S.workout={status:'none'};S.cardio=[];S.steps.count=0;S.manual={};save();
}
rollover();

/* ---------- derived ---------- */
const dueToday=it=>scheduledOn(it,new Date());
const curDose=(it,d=new Date())=>titrationDose(it,d).dose||it.dose;
const hasTitration=it=>!!(it.titration&&it.titration.phases&&it.titration.phases.length);
const logsOn=(id,k)=>S.logs.filter(l=>l.item===id&&l.date===k);
const logsToday=id=>logsOn(id,todayKey());
const item=id=>S.items.find(i=>i.id===id);
const daysLabel=d=>d.length===7?'Daily':d.length===1?'Weekly · '+DAYS[d[0]]:[...d].sort((a,b)=>((a+6)%7)-((b+6)%7)).map(x=>DAYS[x]).join('/');
const slot=it=>parseInt(it.time)<12?'AM':'PM';
const vol=w=>w.ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+(s.d?s.w*s.r:0),0),0);
const setCount=w=>w.ex.reduce((a,e)=>a+e.sets.filter(s=>s.d).length,0);
const volOf=w=>w.ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+s.w*s.r,0),0);
const setCountOf=w=>w.ex.reduce((a,e)=>a+e.sets.length,0);
const eaten=()=>S.meals.filter(m=>m.eaten);
const tot=k=>eaten().reduce((a,m)=>a+(+m[k]||0),0);
const water=()=>S.hyd.log.reduce((a,l)=>a+l.oz,0);
const cardioMins=()=>S.cardio.reduce((a,c)=>a+c.mins,0);
const lastSite=id=>{const l=S.logs.filter(x=>x.item===id&&x.site).sort((a,b)=>a.ts<b.ts?-1:1).pop();return l?l.site:null};
const suggestSite=it=>siteRotation(SITES[it.kind]||SITES.peptide,S.logs.filter(x=>x.item===it.id)).next; // least recently used site

function stats(){
  const due=S.items.filter(dueToday),hd=due.filter(i=>logsToday(i.id).length).length;
  const sd=S.supps.filter(s=>s.done).length;
  const f={
    horm:due.length?hd/due.length:null,
    train:S.workout.status==='done'?1:0,
    cardio:Math.min(1,cardioMins()/S.cardioGoal),
    nut:Math.min(1,tot('cal')/S.goals.cal),
    hyd:Math.min(1,water()/S.hyd.goal),
    supp:S.supps.length?sd/S.supps.length:null};
  const auto={horm:!!due.length&&hd===due.length,train:S.workout.status==='done',cardio:cardioMins()>=S.cardioGoal,nut:tot('cal')>=S.goals.cal,hyd:water()>=S.hyd.goal,supp:!!S.supps.length&&sd===S.supps.length};
  const man=S.manual||{},done={};
  Object.keys(f).forEach(k=>{done[k]=auto[k]||!!man[k];if(man[k])f[k]=1});
  const v=Object.values(f).filter(x=>x!==null);
  return {f,auto,done,due:due.length,hd,sd,pct:Math.round(v.reduce((a,b)=>a+b,0)/v.length*100)};
}
function nextDose(){
  const now=new Date();let best=null;
  for(let o=0;o<=7;o++){
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+o);
    S.items.forEach(it=>{
      if(!scheduledOn(it,d))return;
      if(o===0&&logsToday(it.id).length)return;
      const [h,m]=it.time.split(':').map(Number),t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m);
      if(!best||t<best.t)best={it,t,o};
    });
  }
  return best;
}
const dayWord=o=>o===0?'Today':o===1?'Tomorrow':DAYS[(new Date().getDay()+o)%7];

/* ---------- weekly adherence (real history) ----------
   Window: the last 7 days ending today, from the day tracking started.
   Past days count whether or not anything was logged (no log = missed). Today only counts once it's met,
   so the score doesn't drop every morning. Returns integer percents, or null when there's nothing to measure. */
function dayData(k,tk){
  if(k===tk)return {meals:S.meals,hyd:S.hyd.log,cardio:S.cardio,supps:{done:S.supps.filter(x=>x.done).length,total:S.supps.length},workout:S.workout.status==='done',goals:{cal:S.goals.cal,water:S.hyd.goal,cardio:S.cardioGoal}};
  return (S.dayLog||{})[k]||null;
}
function weeklyAdherence(ref=new Date()){
  const tk=dkey(ref),days=[];
  for(let o=6;o>=0;o--){const d=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate()-o);if(dkey(d)>=(S.startDate||'0000'))days.push(d)}
  const rate=met=>{let n=0,m=0;days.forEach(d=>{const k=dkey(d),x=dayData(k,tk);const ok=x?met(x):false;if(k===tk&&!ok)return;n++;if(ok)m++});return n?Math.round(m/n*100):null};
  const sum=(a,k)=>(a||[]).reduce((t,x)=>t+(+x[k]||0),0);
  // hormones & peptides: scheduled doses that were logged
  let hs=0,hd=0;
  days.forEach(d=>{const k=dkey(d);S.items.forEach(it=>{if(!scheduledOn(it,d))return;const lg=logsOn(it.id,k).length>0;if(k===tk&&!lg)return;hs++;if(lg)hd++})});
  // workouts: distinct training days against the weekly target, pro-rated for a short window
  const wset=new Set(S.workoutHistory.map(w=>w.date));
  const wDays=days.filter(d=>{const k=dkey(d);return k!==tk||wset.has(k)});
  const wDone=wDays.filter(d=>wset.has(dkey(d))).length;
  const exp=((S.profile&&S.profile.targets.trainDays)||4)*wDays.length/7;
  // supplements: doses taken over doses planned
  let st=0,sd=0;
  days.forEach(d=>{const k=dkey(d),x=dayData(k,tk);if(!x||!x.supps)return;if(k===tk&&x.supps.done<x.supps.total)return;st+=x.supps.total;sd+=x.supps.done});
  return {
    horm:hs?Math.round(hd/hs*100):null,
    workouts:exp>0?Math.min(100,Math.round(wDone/exp*100)):null,
    cardio:rate(x=>sum(x.cardio,'mins')>=((x.goals&&x.goals.cardio)||S.cardioGoal)),
    nutrition:rate(x=>sum((x.meals||[]).filter(m=>m.eaten!==false),'cal')>=0.9*((x.goals&&x.goals.cal)||S.goals.cal)),
    water:rate(x=>sum(x.hyd,'oz')>=((x.goals&&x.goals.water)||S.hyd.goal)),
    supplements:st?Math.round(sd/st*100):null,
    days:days.length
  };
}

/* ---------- profile targets & units ---------- */
/* Profile is the source of truth for daily targets; this pushes them into Today, Nutrition, Hydration, Training and Progress. */
function applyTargets(){
  const t=S.profile.targets;
  S.goals={cal:t.cal,p:t.p,c:t.c,f:t.f};S.hyd.goal=t.water;S.steps.goal=t.steps;S.cardioGoal=t.cardio;
}
const OZ_ML=29.5735,LB_KG=0.45359237,IN_CM=2.54;
const metric=()=>S.profile&&S.profile.prefs.units==='metric';
const flTxt=oz=>metric()?`${fmt(oz*OZ_ML)} mL`:`${fmt(oz)} oz`;
const wtVal=lb=>metric()?lb*LB_KG:lb;
const wtU=()=>metric()?'kg':'lb';
const ageOf=dob=>{if(!dob)return null;const b=new Date(dob+'T12:00:00'),n=new Date();if(isNaN(b))return null;let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;return a};
const lastMetric=k=>{const a=S.metrics[k]||[];return a.length?a[a.length-1].v:null};

/* ---------- ui state ---------- */
const now0=new Date();
const ui={tab:'today',view:null,sub:{protocol:'schedule',training:'workout',nutrition:'track',progress:'overview'},
  cal:{y:now0.getFullYear(),m:now0.getMonth()},calSel:todayKey(),cardio:null,wdet:false,metric:'weight',range:14,sheet:null,pick:{},resetArm:false,
  recon:{mode:'single',vial:5,vu:'mg',bac:2,dose:250,du:'mcg',cap:1,syr:null,name:'',itemId:null,verified:false},
  blend:{bac:2,target:0,compounds:[{name:'BPC-157',amt:5,unit:'mg',dose:250,doseUnit:'mcg',bac:2},{name:'TB-500',amt:5,unit:'mg',dose:250,doseUnit:'mcg',bac:2}]},
  pf:null,lab:{marker:'tt'},vdraft:null,sdraft:null,labDelArm:null,vialArm:null,
  ob:{step:0,kind:'peptide',days:[0,1,2,3,4,5,6],items:[],goals:null},histOpen:null};
function cardioDefault(type,mins){const c=CARDIO[type];return {type,mins,mi:+(mins*c.mph/60).toFixed(1)}}
ui.cardio=cardioDefault('Incline walk',30);

/* ---------- peptide & injection mixer calculator (math lives in lib/mixer.js) ---------- */
function parseDose(str){
  const m=/([\d.]+)\s*(mg|mcg|µg|ug|iu)\b/i.exec(str||'');
  return m?{v:+m[1],u:normUnit(m[2])}:null;
}
const calcSyr=()=>ui.recon.syr||(S.profile&&S.profile.prefs.syringe)||'U-100';
function calcInput(){
  const r=ui.recon,mode=r.mode||'single',syr=calcSyr();
  if(mode==='single')return {mode,syr,cap:r.cap,bac:r.bac,compounds:[{name:r.name||'Compound',amt:r.vial,unit:r.vu,dose:r.dose,doseUnit:r.du}]};
  const b=ui.blend;return {mode,syr,cap:r.cap,bac:b.bac,target:b.target,compounds:b.compounds};
}
const STEP={vial:{mg:0.5,mcg:100,iu:500},dose:{mg:0.25,mcg:25,iu:50}};
function reconCalc(){
  const r=ui.recon,mode=r.mode||'single',res=mixCalc(calcInput()),syr=res.syr,SY=SYRINGES[syr],rd=res.read;
  const chipA=(a,v,cur,l,x='')=>`<button class="chip ${v===cur?'on':''}" data-a="${a}" data-v="${v}" ${x}>${l}</button>`;
  const unitChip=(g,v,cur,l)=>`<button class="chip ${v===cur?'on':''}" data-a="rset" data-g="${g}" data-v="${v}">${l}</button>`;
  const fillItems=S.items.filter(it=>parseDose(curDose(it)));
  let h=`<p class="mut" style="margin:0 2px 14px">Work out what to draw after reconstituting with bacteriostatic water. Handles mg, mcg and IU, U-100, U-40 and plain mL syringes, and multi-compound blends.</p>
  <div class="cap">Mode</div><div class="chips" style="margin:8px 0 16px">${chipA('rmode','single',mode,'Single vial')}${chipA('rmode','blend',mode,'Blend vial')}${chipA('rmode','syringe',mode,'Syringe mix')}</div>`;
  if(mode==='single'){
    const vu=normUnit(r.vu),du=normUnit(r.du);
    h+=`${fillItems.length?`<div class="cap">Fill dose from protocol</div><div class="chips" style="margin:8px 0 16px">${fillItems.map(it=>`<button class="chip ${r.itemId===it.id?'on':''}" data-a="rfill" data-id="${it.id}">${esc(it.name.split(' (')[0])}<small>${esc(curDose(it))}</small></button>`).join('')}</div>`:''}
  <div class="cap">Vial amount</div>
  <div class="chips" style="margin:8px 0 8px">${unitChip('vu','mg',vu,'mg')}${unitChip('vu','mcg',vu,'mcg')}${unitChip('vu','iu',vu,'IU')}</div>
  <div class="card stepper" style="margin-bottom:16px"><button class="sb" data-a="rstep" data-k="vial" data-v="${-STEP.vial[vu]}" aria-label="Less vial amount">−</button><div class="sv">${r.vial}<small>${unitLabel(vu)}</small></div><button class="sb" data-a="rstep" data-k="vial" data-v="${STEP.vial[vu]}" aria-label="More vial amount">+</button></div>

  <div class="cap">Bacteriostatic water added</div>
  <div class="card stepper" style="margin-bottom:16px"><button class="sb" data-a="rstep" data-k="bac" data-v="-0.25" aria-label="Less water">−</button><div class="sv">${(+r.bac).toFixed(2)}<small>mL</small></div><button class="sb" data-a="rstep" data-k="bac" data-v="0.25" aria-label="More water">+</button></div>

  <div class="cap">Desired dose</div>
  <div class="chips" style="margin:8px 0 8px">${vu==='iu'?unitChip('du','iu','iu','IU'):unitChip('du','mcg',du,'mcg')+unitChip('du','mg',du,'mg')}</div>
  <div class="card stepper" style="margin-bottom:16px"><button class="sb" data-a="rstep" data-k="dose" data-v="${-STEP.dose[du]}" aria-label="Lower dose">−</button><div class="sv">${r.dose}<small>${unitLabel(du)}</small></div><button class="sb" data-a="rstep" data-k="dose" data-v="${STEP.dose[du]}" aria-label="Raise dose">+</button></div>`;
  }else{
    const B=ui.blend;
    h+=`<p class="mut" style="margin:-6px 2px 12px">${mode==='blend'?'Two or more compounds reconstituted together in one vial. Pick the compound that sizes the draw; the others follow from their concentration.':'Separate vials drawn into one syringe. Each vial has its own water and dose; the volumes add up.'}</p>
    ${B.compounds.map((c,i)=>{const u=normUnit(c.unit),iu=u==='iu',isT=mode==='blend'&&B.target===i;
      const num=(k,v,l)=>`<input class="inp" type="number" inputmode="decimal" step="any" value="${v}" data-c="bnum" data-i="${i}" data-k="${k}" aria-label="${l}">`;
      return `<div class="card bc ${isT?'hud':''}"><div class="bch"><input class="inp" value="${esc(c.name)}" data-c="bname" data-i="${i}" aria-label="Compound name" placeholder="Compound ${i+1}">${B.compounds.length>1?`<button class="ib" style="width:36px;height:36px;color:var(--mut)" data-a="brm" data-i="${i}" aria-label="Remove compound">${ic('x',16)}</button>`:''}</div>
      <div class="lbl">Amount in vial</div><div class="bcr">${num('amt',c.amt,'Vial amount')}${['mg','mcg','iu'].map(x=>`<button class="chip ${u===x?'on':''}" data-a="bunit" data-i="${i}" data-v="${x}">${unitLabel(x)}</button>`).join('')}</div>
      ${mode==='syringe'?`<div class="lbl">Bacteriostatic water in this vial (mL)</div>${num('bac',c.bac,'Water')}`:''}
      ${mode==='syringe'||isT?`<div class="lbl">Dose${isT?' · sizes the draw':''}</div><div class="bcr">${num('dose',c.dose,'Dose')}${iu?'<span class="chip on">IU</span>':['mcg','mg'].map(x=>`<button class="chip ${normUnit(c.doseUnit)===x?'on':''}" data-a="bdu" data-i="${i}" data-v="${x}">${x}</button>`).join('')}</div>`:`<button class="lnk" data-a="btarget" data-i="${i}">Size the draw by this compound</button>`}
      </div>`}).join('')}
    ${B.compounds.length<4?`<button class="btn" style="margin-bottom:16px" data-a="badd">${ic('plus',18)} Add compound</button>`:''}
    ${mode==='blend'?`<div class="cap">Bacteriostatic water in the blend vial</div><div class="card stepper" style="margin:8px 0 16px"><button class="sb" data-a="bbacstep" data-v="-0.25" aria-label="Less water">−</button><div class="sv">${(+B.bac).toFixed(2)}<small>mL</small></div><button class="sb" data-a="bbacstep" data-v="0.25" aria-label="More water">+</button></div>`:''}`;
  }
  h+=`<div class="cap">Syringe</div><div class="chips" style="margin:8px 0 8px">${Object.keys(SYRINGES).map(k=>chipA('rsyr',k,syr,SYRINGES[k].short==='mL'?'Plain mL':k)).join('')}</div>
  <div class="chips" style="margin:0 0 16px">${SY.caps.map(c=>`<button class="chip ${c===res.cap?'on':''}" data-a="rcap" data-v="${c}">${c} mL${SY.unitsPerMl?` · ${c*SY.unitsPerMl}u`:''}</button>`).join('')}</div>`;
  const over=rd.over&&res.volMl>0,bad=res.errors.length;
  const drawTxt=res.volMl>0&&!bad?(SY.unitsPerMl?rd.reading.toFixed(1):rd.reading.toFixed(2)):'—';
  h+=`<div class="card hud" style="padding:16px;border-color:${over||bad?'#3c2628':'var(--line)'}">
    ${res.rows.map(x=>`${res.rows.length>1?`<div class="rn2" style="margin-top:4px">${esc(x.name)}</div>`:''}<div class="kv"><span>Concentration</span><span class="num">${x.conc?x.conc.toFixed(1):'—'} ${concUnit(x.dim)}</span></div>${res.rows.length>1?`<div class="kv"><span>Dose per draw${x.derived?' (follows)':''}</span><span class="num">${x.dose!=null&&!bad?fmtAmt(x.dose,x.dim):'—'}</span></div>`:''}`).join('')||'<div class="kv"><span>Concentration</span><span class="num">—</span></div>'}
    <div class="kv"><span>Volume to draw</span><span class="num">${res.volMl&&!bad?res.volMl.toFixed(3):'—'} mL</span></div>
    ${res.dosesPerVial&&!bad?`<div class="kv"><span>Doses per vial</span><span class="num">${res.dosesPerVial}</span></div>`:''}
    <div class="kv" style="align-items:center;padding-top:10px;border-top:1px solid var(--line);margin-top:4px">
      <span style="font-size:15px;color:var(--text)">Draw to</span>
      <span class="num" style="font-size:30px;color:${over?'#c1666b':'var(--red)'}">${drawTxt}<small style="font-size:14px;color:var(--mut)"> ${SY.unitsPerMl?'units':'mL'}</small></span>
    </div>
    ${res.volMl>0&&!bad?`<div class="rs">${syr} · ${res.cap} mL syringe · nearest mark ${SY.unitsPerMl?rd.snapped.toFixed(1)+'u':rd.snapped.toFixed(2)+' mL'} (${rd.ticks} tick${rd.ticks===1?'':'s'} of ${rd.tick}${SY.unitsPerMl?'u':' mL'})</div>`:''}
    ${res.errors.map(e=>`<div class="rs warn">${ic('x',14,2.4)} ${esc(e)}</div>`).join('')}
    ${res.warnings.map(w=>`<div class="rs warn soft">${ic('info',14,2)} ${esc(w)}</div>`).join('')}
  </div>
  <div class="banner ${r.verified?'ok':''}">${ic('shield',22)}<div><b>Verify before you draw</b><div class="rs">Reference math only, not medical advice. Confirm every dose, volume and syringe reading with your prescriber or pharmacist.</div>
    <button class="vchk" data-a="rverify" aria-pressed="${r.verified?'true':'false'}">${chk(r.verified)}<span>I've verified this with my prescriber or pharmacist</span></button></div></div>
  ${mode!=='syringe'?`<button class="btn ${r.verified&&res.ok?'primary':''}" style="margin-top:12px" data-a="rsave">${ic('vial',18)} Save as vial</button>`:''}`;
  return h;
}

/* ---------- screens ---------- */
function hdr(title,o={}){return `<div class="hdr">${o.back?`<button class="ib" data-a="back" aria-label="Back">${ic('back')}</button>`:(DEMO_MODE?'<span class="demochip">Demo</span>':'<span></span>')}<h2>${title}</h2><div class="hr">${o.right||''}</div></div>`}
function segs(list){const cur=ui.sub[ui.tab];return `<div class="seg">${list.map(([v,l])=>`<button class="${v===cur?'on':''}" data-a="seg" data-v="${v}">${l}</button>`).join('')}</div>`}

function tRow(icon,title,sub,o){
  return `<div class="row card trow"><button class="tmain" data-a="goto" data-tab="${o.tab}" ${o.sub?`data-sub="${o.sub}"`:''} ${o.view?`data-view="${o.view}"`:''}>${ic(icon,26)}<div class="rt"><div class="rn">${title}</div><div class="rs">${sub}</div>${o.bar!=null?`<div class="bar"><i style="width:${o.bar*100}%;background:${o.color}"></i></div>`:''}</div><span class="chev">${ic('chev',18)}</span></button><button class="tchk" data-a="mantoggle" data-k="${o.k}" aria-pressed="${o.chk?'true':'false'}" aria-label="Mark ${title} complete">${chk(o.chk)}</button></div>`;
}

const screens={
today(){
  const st=stats(),d=new Date();
  const ds=d.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}).toUpperCase();
  const w=S.workout;
  const wsub=w.status==='done'?'Workout completed':w.status==='active'?'In progress':'Not started';
  const cm=cardioMins(),cmi=S.cardio.reduce((a,c)=>a+c.mi,0);
  return {
    head:`<div class="topbar"><button class="ib" data-a="menu" aria-label="Menu">${ic('menu')}</button><span class="lg">${logo(26)}</span><div class="hr"><button class="ib" data-a="profile" aria-label="Profile">${ic('user')}</button><button class="ib" data-a="goto" data-tab="protocol" data-sub="calendar" aria-label="Calendar">${ic('cal')}</button></div></div>`,
    body:`<div class="hero"><div><div class="d">${ds}</div><h1>TODAY</h1><div style="margin-top:8px;font:500 14px var(--body);letter-spacing:.02em;color:var(--mut)">Dial in your day.</div></div>${ring(st.pct/100,84,7,'var(--red)',`<div class="num" style="font-size:26px;line-height:1">${st.pct}%</div><div class="cap" style="font-size:8px;letter-spacing:.12em;margin-top:2px">complete</div>`)}</div>
    ${tRow('syringe','Hormones &amp; peptides',st.due?`${st.hd} of ${st.due} completed`:'Nothing scheduled today',{k:'horm',tab:'protocol',sub:'schedule',chk:st.done.horm})}
    ${tRow('dumbbell','Training',wsub,{k:'train',tab:'training',sub:'workout',chk:st.done.train})}
    ${tRow('pulse','Cardio',cm?`${cm} min • ${cmi.toFixed(1)} mi`:'Not logged',{k:'cardio',tab:'training',sub:'cardio',chk:st.done.cardio})}
    ${tRow('utensils','Nutrition',`${fmt(tot('cal'))} / ${fmt(S.goals.cal)} cal`,{k:'nut',tab:'nutrition',sub:'track',bar:Math.min(1,tot('cal')/S.goals.cal),color:'var(--green)',chk:st.done.nut})}
    ${tRow('drop','Hydration',metric()?`${fmt(water()*OZ_ML)} / ${flTxt(S.hyd.goal)}`:`${water()} / ${S.hyd.goal} oz`,{k:'hyd',tab:'today',view:'hydration',bar:Math.min(1,water()/S.hyd.goal),color:'var(--blue)',chk:st.done.hyd})}
    ${tRow('pill','Supplements',`${st.sd} of ${S.supps.length} completed`,{k:'supp',tab:'protocol',sub:'supps',chk:st.done.supp})}
    <div class="foot">DISCIPLINE / CONSISTENCY / RESULTS</div>`};
},

hydration(){
  const oz=water(),p=Math.min(1,oz/S.hyd.goal),y=64*(1-p);
  const left=Math.max(0,S.hyd.goal-oz);
  return {
    head:hdr('Hydration',{back:true}),
    body:`<div style="display:flex;align-items:center;gap:20px;margin:8px 4px 22px">
      <svg width="76" height="76" viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="dc"><rect x="0" y="${2.5+ (21-2.5)*(1-p)}" width="24" height="24"/></clipPath></defs><path d="${I.drop.match(/d="([^"]+)"/)[1]}" fill="none" stroke="var(--blue)" stroke-width="1.1" stroke-linejoin="round"/><path d="${I.drop.match(/d="([^"]+)"/)[1]}" fill="var(--blue)" clip-path="url(#dc)"/></svg>
      <div style="flex:1"><div class="num" style="font-size:44px;line-height:1">${metric()?fmt(oz*OZ_ML):oz}<span class="mut" style="font-size:22px"> / ${flTxt(S.hyd.goal)}</span></div><div class="bar" style="height:5px"><i style="width:${p*100}%;background:var(--blue)"></i></div><div class="rs">${left?`${flTxt(left)} to go`:'Goal reached'}</div></div></div>
    <div class="grid3 qa"><button data-a="water" data-oz="8">+ ${flTxt(8)}</button><button data-a="water" data-oz="16">+ ${flTxt(16)}</button><button data-a="water" data-oz="24">+ ${flTxt(24)}</button></div>
    <button class="btn" style="margin-top:12px" data-a="waterc">Log custom amount</button>
    <div class="cap sec">Today</div>
    <div class="card">${S.hyd.log.length?S.hyd.log.map((l,i)=>`<div class="hrow" style="align-items:center"><span>${l.t}</span><span class="num" style="font-size:19px;flex:1;text-align:right;padding-right:10px">${flTxt(l.oz)}</span><button class="ib" style="width:30px;height:30px;color:var(--mut)" data-a="waterdel" data-i="${i}" aria-label="Remove">${ic('x',16)}</button></div>`).join(''):'<div class="hrow mut">Nothing logged yet. Tap an amount above.</div>'}</div>`};
},

protocol(){
  const sub=ui.sub.protocol;
  const right=sub==='schedule'?`<button class="ib" data-a="addcomp" aria-label="Add">${ic('plus')}</button>`:sub==='vials'?`<button class="ib" data-a="addvial" aria-label="Add vial">${ic('plus')}</button>`:'';
  const head=hdr('Protocol',{right})+segs([['schedule','Schedule'],['supps','Supplements'],['calc','Calculator'],['vials','Vials'],['sites','Sites'],['history','History'],['calendar','Calendar']]);
  let body='';
  if(sub==='schedule'){
    const nx=nextDose();
    body=S.items.map(it=>{
      const done=logsToday(it.id).length>0,isDue=dueToday(it);
      let nd='';if(!isDue&&!done){for(let o=1;o<=7;o++){if(it.days.includes((new Date().getDay()+o)%7)){nd=dayWord(o);break}}}
      const sub2=`${esc(curDose(it))} · ${daysLabel(it.days)} · ${slot(it)}${nd?` · next ${nd}`:''}`+schedNote(it);
      return `<button class="row card ${isDue||done?'':'dim'}" data-a="dose" data-id="${it.id}">${ic('syringe',24)}<div class="rt"><div class="rn2">${esc(it.name)}</div><div class="rs">${sub2}</div></div>${chk(done)}</button>`;
    }).join('')+
    (nx?`<div class="cap sec">Next scheduled</div><div class="card row" style="cursor:default"><div class="rt"><div class="rn2">${esc(nx.it.name)}</div><div class="rs">${dayWord(nx.o)} · ${fmt12(nx.it.time)}</div></div>${ic('cal',20)}</div>`:'')+
    `<button class="btn" data-a="goto" data-tab="protocol" data-sub="calendar">${ic('cal',18)} View calendar</button>`;
  }
  if(sub==='supps'){
    const grp=g=>`<div class="cap sec" style="margin-top:6px">${g}</div>`+S.supps.filter(s=>s.slot===g).map(s=>`<button class="row card" data-a="supp" data-id="${s.id}">${ic('pill',22)}<div class="rt"><div class="rn2">${esc(s.name)}</div><div class="rs">${esc(s.dose)}</div></div>${chk(s.done)}</button>`).join('');
    body=grp('Morning')+grp('Evening')+`<button class="btn" data-a="addsupp" style="margin-top:6px">${ic('plus',18)} Add supplement</button>`;
  }
  if(sub==='calc')body=reconCalc();
  if(sub==='vials')body=vialsView();
  if(sub==='sites')body=sitesView();
  if(sub==='history'){
    const ls=[...S.logs].sort((a,b)=>a.ts<b.ts?1:-1).slice(0,40);
    const byDay={};ls.forEach(l=>(byDay[l.date]=byDay[l.date]||[]).push(l));
    body=Object.keys(byDay).map(k=>{const d=new Date(k+'T12:00:00');return `<div class="cap sec" style="margin-top:6px">${k===todayKey()?'Today':d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</div><div class="card" style="margin-bottom:6px">${byDay[k].map(l=>{const it=item(l.item);return it?`<div class="hrow"><div><div class="rn2">${esc(it.name)}</div><div class="rs">${esc(l.dose||it.dose)}${l.site?' · '+l.site:''}${l.ml?` · ${l.ml.toFixed(3)} mL from vial`:''}</div></div><div class="rs">${fmtTime(l.ts)}</div></div>`:''}).join('')}</div>`}).join('')||'<p class="mut">No doses logged yet.</p>';
  }
  if(sub==='calendar'){
    const {y,m}=ui.cal,first=new Date(y,m,1),n=new Date(y,m+1,0).getDate(),tk=todayKey();
    let cells=DAYS.map(d=>`<div class="dw" style="text-align:center">${d[0]}</div>`).join('');
    for(let i=0;i<first.getDay();i++)cells+='<div></div>';
    for(let d=1;d<=n;d++){
      const dt=new Date(y,m,d),k=dkey(dt),sch=S.items.filter(it=>scheduledOn(it,dt));
      const dots=sch.map(it=>{const lg=logsOn(it.id,k).length;return lg?'<i class="g"></i>':(k<tk&&k>=S.startDate)?'<i class="m"></i>':'<i></i>'}).join('');
      cells+=`<button class="cd ${k===tk?'today':''} ${k===ui.calSel?'sel':''}" data-a="calsel" data-k="${k}"><span>${d}</span><span class="dots">${dots}</span></button>`;
    }
    const sd=new Date(ui.calSel+'T12:00:00'),sch=S.items.filter(it=>scheduledOn(it,sd));
    body=`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><button class="ib" data-a="calnav" data-v="-1" aria-label="Previous month">${ic('back')}</button><b style="font:600 20px var(--disp);letter-spacing:.06em">${MONTHS[m].toUpperCase()} ${y}</b><button class="ib" data-a="calnav" data-v="1" aria-label="Next month">${ic('chev')}</button></div>
    <div class="cal">${cells}</div>
    <div class="legend"><span><i style="background:var(--green);border-color:var(--green)"></i>Logged</span><span><i></i>Scheduled</span><span><i style="border-color:#c1666b"></i>Missed</span></div>
    <div class="cap sec">${sd.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</div>
    <div class="card">${sch.length?sch.map(it=>{const l=logsOn(it.id,ui.calSel)[0];return `<div class="hrow"><div><div class="rn2">${esc(it.name)}</div><div class="rs">${l?`Logged ${fmtTime(l.ts)}${l.site?' · '+l.site:''}`:`${fmt12(it.time)} · ${ui.calSel<tk&&ui.calSel>=S.startDate?'Missed':'Scheduled'}`}</div></div>${chk(!!l)}</div>`}).join(''):'<div class="hrow mut">Nothing scheduled.</div>'}</div>`;
  }
  return {head,body};
},

training(){
  const sub=ui.sub.training;
  const head=hdr('Training')+segs([['workout','Workout'],['cardio','Cardio'],['steps','Steps'],['history','History']]);
  let body='';const w=S.workout;
  if(sub==='workout'){
    if(w.status==='none'){
      body=`<div class="card" style="padding:18px;margin-bottom:14px"><div class="rn2" style="font-size:18px">No workout yet</div><div class="rs">Pick a template. Sets start at your usual weights.</div></div>
      <div class="chips">${Object.keys(TPL).map(k=>`<button class="chip" data-a="startw" data-n="${k}">${k}</button>`).join('')}</div>`;
    }else if(w.status==='active'){
      body=`<div class="card" style="padding:16px;margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center"><div><div class="rn2" style="font-size:18px">${esc(w.name)}</div><div class="rs">${setCount(w)} sets · ${fmt(vol(w))} lb</div></div><div class="num" style="font-size:34px;color:var(--red)" id="wtimer">${clock(Date.now()-w.start)}</div></div></div>`+
      w.ex.map((e,ei)=>`<div class="card ex"><div class="exh"><b>${esc(e.name)}</b><button class="ib" style="width:32px;height:32px;color:var(--mut)" data-a="rmex" data-ei="${ei}" aria-label="Remove exercise">${ic('x',16)}</button></div><div class="sethead"><span>Set</span><span>lb</span><span>Reps</span><span></span></div>${e.sets.map((s,si)=>`<div class="setr ${s.d?'done':''}"><span class="mut">${si+1}</span><input class="si" type="number" inputmode="decimal" value="${s.w}" data-c="setw" data-ei="${ei}" data-si="${si}" aria-label="Weight"><input class="si" type="number" inputmode="numeric" value="${s.r}" data-c="setr" data-ei="${ei}" data-si="${si}" aria-label="Reps"><button class="chk ${s.d?'on':''}" data-a="setdone" data-ei="${ei}" data-si="${si}" aria-label="Complete set">${ic('check',15,3)}</button></div>`).join('')}<button class="lnk" data-a="addset" data-ei="${ei}">+ Add set</button></div>`).join('')+
      `<button class="btn" data-a="addex">${ic('plus',18)} Add exercise</button><button class="btn primary" data-a="finishw">Finish workout</button><button class="btn danger" data-a="discardw">Discard</button>`;
    }else{
      body=`<div class="card" style="padding:16px;margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center"><div class="rn2" style="font-size:18px">Workout completed</div>${chk(true)}</div><div class="rs" style="margin:2px 0 12px">${esc(w.name)}</div>
      <div class="tri"><div><div class="cap">Duration</div><div class="v">${w.mins} min</div></div><div><div class="cap">Volume</div><div class="v">${fmt(vol(w))} lb</div></div><div><div class="cap">Sets</div><div class="v">${setCount(w)}</div></div></div></div>
      <button class="btn" data-a="wdet">${ic('cal',18)} ${ui.wdet?'Hide':'View'} workout details</button>
      ${ui.wdet?`<div class="card" style="margin-top:12px">${w.ex.map(e=>`<div class="hrow" style="display:block"><div class="rn2">${esc(e.name)}</div><div class="rs">${e.sets.map(s=>`${s.w}×${s.r}`).join(' · ')}</div></div>`).join('')}</div>`:''}
      <button class="btn ghost" data-a="neww">Start new workout</button>`;
    }
  }
  if(sub==='cardio'){
    const cm=cardioMins(),c=ui.cardio,cal=Math.round(c.mins*CARDIO[c.type].cpm);
    body=`<div class="card" style="padding:16px;margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center"><div class="rn2" style="font-size:18px">${cm>=S.cardioGoal?'Cardio completed':'Cardio today'}</div>${chk(cm>=S.cardioGoal)}</div><div class="rs">${cm} of ${S.cardioGoal} min goal</div><div class="bar"><i style="width:${Math.min(100,cm/S.cardioGoal*100)}%"></i></div></div>
    ${S.cardio.length?`<div class="card" style="margin-bottom:6px">${S.cardio.map((x,i)=>`<div class="hrow" style="align-items:center"><div><div class="rn2">${x.type}</div><div class="rs">${x.mins} min · ${x.mi.toFixed(1)} mi · ${x.cal} cal</div></div><button class="ib" style="width:32px;height:32px;color:var(--mut)" data-a="cdel" data-i="${i}" aria-label="Remove">${ic('trash',17)}</button></div>`).join('')}</div>`:''}
    <div class="cap sec">Log a session</div>
    <div class="chips" style="margin-bottom:12px">${Object.keys(CARDIO).map(k=>`<button class="chip ${k===c.type?'on':''}" data-a="ctype" data-v="${k}">${k}</button>`).join('')}</div>
    <div class="grid2"><div class="card stepper"><button class="sb" data-a="cmin" data-v="-5" aria-label="Less time">−</button><div class="sv">${c.mins}<small>min</small></div><button class="sb" data-a="cmin" data-v="5" aria-label="More time">+</button></div>
    <div class="card stepper"><button class="sb" data-a="cmi" data-v="-0.1" aria-label="Less distance">−</button><div class="sv">${c.mi.toFixed(1)}<small>mi</small></div><button class="sb" data-a="cmi" data-v="0.1" aria-label="More distance">+</button></div></div>
    <button class="btn primary" style="margin-top:14px" data-a="clog">Log ${c.mins} min · ~${cal} cal</button>`;
  }
  if(sub==='steps'){
    const p=Math.min(1,S.steps.count/S.steps.goal);
    body=`<div class="card" style="padding:20px;text-align:center;margin-bottom:12px">${ic('feet',30)}<div class="num" style="font-size:52px;line-height:1.1;margin-top:6px">${fmt(S.steps.count)}</div><div class="rs">Goal ${fmt(S.steps.goal)} · about ${(S.steps.count*0.00047).toFixed(1)} mi</div><div class="bar" style="height:6px"><i style="width:${p*100}%"></i></div><div class="rs" style="margin-top:8px">${p>=1?'Goal reached':fmt(S.steps.goal-S.steps.count)+' to go'}</div></div>
    <div class="grid3 qa"><button data-a="steps" data-n="500">+ 500</button><button data-a="steps" data-n="1000">+ 1,000</button><button data-a="steps" data-n="2500">+ 2,500</button></div>
    <button class="btn" style="margin-top:12px" data-a="stepsc">Set exact count</button>`;
  }
  if(sub==='history'){
    const cutoff=dkey(new Date(new Date().setDate(new Date().getDate()-29)));
    const list=[...S.workoutHistory].filter(w=>w.date>=cutoff).sort((a,b)=>a.date<b.date?1:-1);
    const dLabel=k=>{if(k===todayKey())return 'Today';const y=new Date();y.setDate(y.getDate()-1);if(k===dkey(y))return 'Yesterday';return new Date(k+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
    const totalMins=list.reduce((a,w)=>a+w.mins,0),totalVol=list.reduce((a,w)=>a+volOf(w),0);
    body=`<div class="grid2" style="margin-bottom:14px">
    <div class="card stat"><div class="cap">Sessions</div><div class="v">${list.length}</div><div class="rs">last 30 days</div></div>
    <div class="card stat"><div class="cap">Total volume</div><div class="v">${fmt(totalVol)}<small>lb</small></div><div class="rs">${fmt(totalMins)} min total</div></div></div>`+
    (list.length?list.map(w=>{const open=ui.histOpen===w.id;
      return `<button class="row card" style="display:block;text-align:left" data-a="histtog" data-id="${w.id}">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><div class="rn2">${esc(w.name)}</div><div class="rs">${dLabel(w.date)} · ${w.mins} min · ${fmt(volOf(w))} lb · ${setCountOf(w)} sets</div></div>
        <span class="chev" style="transform:rotate(${open?90:0}deg);transition:transform .15s">${ic('chev',18)}</span>
      </div>
      ${open?`<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px">${w.ex.map(e=>`<div class="rs" style="margin-bottom:5px"><span style="color:var(--text);font-weight:600">${esc(e.name)}</span> — ${e.sets.map(s=>`${s.w}×${s.r}`).join(' · ')}</div>`).join('')}</div>`:''}
      </button>`;
    }).join(''):'<p class="mut">No workouts logged in the last 30 days.</p>');
  }
  return {head,body};
},

nutrition(){
  const sub=ui.sub.nutrition,G=S.goals;
  const head=hdr('Nutrition')+segs([['track','Track'],['meals','Meals'],['macros','Macros']]);
  let body='';
  if(sub==='track'){
    const cal=tot('cal'),mac=(l,k,col)=>`<div class="mac"><div class="t"><span>${l}</span><span>${Math.round(tot(k))} / ${G[k]}g</span></div><div class="bar" style="margin:0"><i style="width:${Math.min(100,tot(k)/G[k]*100)}%;background:${col}"></i></div></div>`;
    body=`<div style="display:flex;align-items:center;gap:20px;margin:6px 2px 22px">${ring(cal/G.cal,132,11,'var(--green)',`<div class="num" style="font-size:34px;line-height:1">${fmt(cal)}</div><div class="cap" style="font-size:9px;margin-top:3px">calories</div>`)}<div style="flex:1">${mac('Protein','p','var(--green)')}${mac('Carbs','c','var(--blue)')}${mac('Fat','f','var(--orange)')}</div></div>
    <div class="cap sec" style="margin-top:0">Meals</div>
    ${S.meals.length?`<div class="card">${S.meals.map(m=>`<div class="meal"><button class="thumb" style="background:${THUMB[m.col%6]}" data-a="editmeal" data-id="${m.id}" aria-label="Edit meal">${ic('utensils',20)}</button><button class="rt" style="text-align:left" data-a="editmeal" data-id="${m.id}"><div class="rn2">${esc(m.name)}</div><div class="rs">${m.t} · ${m.cal} cal</div></button><button data-a="mealchk" data-id="${m.id}" aria-label="Mark eaten">${chk(m.eaten)}</button></div>`).join('')}</div>`:'<p class="mut" style="margin:0 2px 12px">No meals yet today.</p>'}
    <button class="btn" style="margin-top:12px" data-a="addmeal">${ic('plus',18)} Add meal</button>`;
  }
  if(sub==='meals'){
    body=`<p class="mut" style="margin:0 2px 12px">Tap to add a saved meal to today.</p><div class="card">${LIB.map((m,i)=>`<button class="meal" data-a="quick" data-i="${i}"><span class="thumb" style="background:${THUMB[i%6]}">${ic('utensils',20)}</span><span class="rt"><div class="rn2">${m.name}</div><div class="rs">${m.cal} cal · P ${m.p} · C ${m.c} · F ${m.f}</div></span>${ic('plus',20)}</button>`).join('')}</div>`;
  }
  if(sub==='macros'){
    const mk=(l,k,step,u)=>`<div class="card stepper" style="margin-bottom:10px"><button class="sb" data-a="goal" data-k="${k}" data-v="${-step}" aria-label="Lower ${l}">−</button><div style="flex:1;text-align:center"><div class="cap">${l}</div><div class="sv" style="margin-top:2px">${G[k]}<small>${u}</small></div></div><button class="sb" data-a="goal" data-k="${k}" data-v="${step}" aria-label="Raise ${l}">+</button></div>`;
    const mc=G.p*4+G.c*4+G.f*9,diff=G.cal-mc;
    body=mk('Calories','cal',50,'kcal')+mk('Protein','p',5,'g')+mk('Carbs','c',5,'g')+mk('Fat','f',2,'g')+`<p class="mut" style="margin:4px 2px">Your macros add up to ${fmt(mc)} kcal. ${Math.abs(diff)<60?'That matches your calorie goal.':diff>0?fmt(diff)+' kcal under your calorie goal.':fmt(-diff)+' kcal over your calorie goal.'}</p>`;
  }
  return {head,body};
},

progress(){
  const sub=ui.sub.progress;
  const head=hdr('Progress',{right:sub==='labs'?`<button class="ib" data-a="labnew" aria-label="Log lab values">${ic('plus')}</button>`:''})+segs([['overview','Overview'],['trends','Trends'],['labs','Bloodwork'],['history','History']]);
  const M=S.metrics,full=k=>k==='steps'?[...M.steps,{d:todayKey(),v:S.steps.count}]:M[k];
  const last=k=>{const a=full(k);return a[a.length-1].v},dlt=k=>{const a=full(k);return a[a.length-1].v-a[a.length-8].v};
  let body='';
  if(sub==='overview'){
    const dl=(k,txt,goodDir)=>{const d=dlt(k),good=goodDir==='down'?d<=0:d>=0;return `<div class="delta ${good?'good':'bad'}">${d<0?'↓':'↑'} ${txt(Math.abs(d))} (7d)</div>`};
    const W=weeklyAdherence();
    const A=[['Hormones / Peptides',W.horm],['Workouts',W.workouts],['Cardio',W.cardio],['Nutrition',W.nutrition],['Water',W.water],['Supplements',W.supplements]];
    body=`<div class="grid2">
    <div class="card stat"><div class="cap">Weight</div><div class="v">${wtVal(last('weight')).toFixed(1)}<small>${wtU()}</small></div>${dl('weight',x=>wtVal(x).toFixed(1)+' '+wtU(),'down')}</div>
    <div class="card stat"><div class="cap">Body fat</div><div class="v">${last('bf').toFixed(1)}<small>%</small></div>${dl('bf',x=>x.toFixed(1)+'%','down')}</div>
    <div class="card stat"><div class="cap">Sleep</div><div class="v" style="font-size:26px">${hm(last('sleep'))}</div>${dl('sleep',x=>hm(x),'up')}</div>
    <div class="card stat"><div class="cap">Steps</div><div class="v">${fmt(last('steps'))}</div>${dl('steps',x=>fmt(x),'up')}</div></div>
    ${goalsCard(last)}
    <div class="cap sec">Weekly adherence</div><div class="card" style="padding:4px 14px">${A.map(([l,v])=>`<div class="adh"><span>${l}</span><div class="bar"><i style="width:${v||0}%"></i></div><b>${v==null?'—':v+'%'}</b></div>`).join('')}<div class="rs" style="margin:2px 0 10px">From your logs over the last ${W.days} day${W.days===1?'':'s'}. Today counts once it's done.</div></div>
    <button class="btn primary" style="margin-top:14px" data-a="checkin">Log check-in</button>`;
  }
  if(sub==='trends'){
    const cfg=METRICS[ui.metric],arr=full(ui.metric).slice(-ui.range),vals=arr.map(x=>x.v);
    const P=S.profile,goal={weight:P.goalWeight,bf:P.goalBf,sleep:P.targets.sleep,steps:P.targets.steps}[ui.metric];
    const mn0=Math.min(...vals),mx0=Math.max(...vals),gIn=goal!=null&&goal>=mn0-(mx0-mn0)*1.5-1&&goal<=mx0+(mx0-mn0)*1.5+1;
    const mn=gIn?Math.min(mn0,goal):mn0,mx=gIn?Math.max(mx0,goal):mx0,pd=(mx-mn)*.15||1,lo=mn-pd,hi=mx+pd,W=340,H=170,px=8,py=14;
    const X=i=>px+(W-2*px)*i/Math.max(1,vals.length-1),Y=v=>py+(H-2*py)*(1-(v-lo)/(hi-lo));
    const pts=vals.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`),area=`M${X(0)},${H-py} L${pts.join(' L')} L${X(vals.length-1)},${H-py}Z`;
    const f=v=>ui.metric==='sleep'?hm(v):ui.metric==='steps'?fmt(v):ui.metric==='weight'?wtVal(v).toFixed(1)+' '+wtU():v.toFixed(cfg.dec)+(cfg.unit?' '+cfg.unit:'');
    body=`<div class="chips" style="margin-bottom:10px">${Object.keys(METRICS).map(k=>`<button class="chip ${k===ui.metric?'on':''}" data-a="metric" data-v="${k}">${METRICS[k].label}</button>`).join('')}</div>
    <div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;align-items:baseline"><div class="num" style="font-size:32px">${f(vals[vals.length-1])}</div><div class="rs">${ui.range} days</div></div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;margin-top:8px" role="img" aria-label="${cfg.label} trend"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f969a" stop-opacity=".28"/><stop offset="1" stop-color="#8f969a" stop-opacity="0"/></linearGradient></defs>
    ${[0,1,2].map(i=>`<line x1="${px}" x2="${W-px}" y1="${py+(H-2*py)*i/2}" y2="${py+(H-2*py)*i/2}" stroke="#2b2d2e"/>`).join('')}
    ${gIn?`<line x1="${px}" x2="${W-px}" y1="${Y(goal).toFixed(1)}" y2="${Y(goal).toFixed(1)}" stroke="var(--green)" stroke-dasharray="4 4" stroke-width="1.4"/>`:''}
    <path d="${area}" fill="url(#ag)"/><polyline points="${pts.join(' ')}" fill="none" stroke="#8f969a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(vals.length-1)}" cy="${Y(vals[vals.length-1])}" r="4.5" fill="#8f969a" stroke="#0a0b0b" stroke-width="2"/></svg>
    <div style="display:flex;justify-content:space-between;margin-top:6px" class="rs"><span>Low ${f(mn0)}</span>${goal!=null?`<span style="color:var(--green)">Goal ${f(goal)}</span>`:''}<span>High ${f(mx0)}</span></div></div>
    <div class="chips" style="margin-top:12px">${[7,14,30].map(r=>`<button class="chip ${r===ui.range?'on':''}" data-a="range" data-v="${r}">${r}D</button>`).join('')}</div>`;
  }
  if(sub==='labs')body=labsView();
  if(sub==='history'){
    const by=k=>Object.fromEntries(M[k].map(x=>[x.d,x.v]));const b=by('bf'),s=by('sleep');
    body=`<div class="card">${[...M.weight].reverse().slice(0,14).map(x=>{const d=new Date(x.d+'T12:00:00');return `<div class="hrow"><div><div class="rn2">${wtVal(x.v).toFixed(1)} ${wtU()}${b[x.d]!=null?` · ${b[x.d].toFixed(1)}%`:''}</div><div class="rs">${s[x.d]!=null?'Sleep '+hm(s[x.d]):'No sleep logged'}</div></div><div class="rs">${x.d===todayKey()?'Today':d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</div></div>`}).join('')}</div>`;
  }
  return {head,body};
}};

/* ---------- protocol extras: titration notes, vials, site rotation ---------- */
const shortDate=k=>k?new Date(k+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'—';
function schedNote(it){
  const t=titrationDose(it),c=cycleState(it);let o='';
  if(t.of)o+=t.maint?' · Maintenance':t.before?` · Titration starts ${shortDate(it.titration.start)}`:` · Titration ${t.phase}/${t.of} · wk ${t.weekInPhase}/${t.weeks}`;
  if(!c.none)o+=c.on?` · Cycle on wk ${c.week}/${c.of}`:c.before?` · Cycle starts in ${c.startsIn} wk`:` · Off cycle · resumes ${shortDate(c.resumes)}`;
  return o;
}
const vialPerWeek=v=>{const it=v.itemId&&item(v.itemId);return it?it.days.length:(+v.perWeek||0)};
function vialsView(){
  const live=S.vials.filter(v=>v.status!=='empty'),done=S.vials.filter(v=>v.status==='empty');
  const card=v=>{const it=v.itemId&&item(v.itemId),st=vialStatus(v,vialPerWeek(v)),warn=st.reorderNow||st.expired;
    return `<div class="card vial ${warn?'warnb':''}"><div class="vh"><div style="min-width:0"><div class="rn2">${esc(v.name)}</div><div class="rs">${it?'For '+esc(it.name.split(' (')[0]):'Not linked to a protocol compound'} · mixed ${shortDate(v.reconDate)}</div></div>${ic('vial',24)}</div>
    <div class="bar" style="height:6px;margin:10px 0 8px"><i style="width:${(st.pct*100).toFixed(1)}%;background:${warn?'var(--orange)':'var(--blue)'}"></i></div>
    <div class="kv"><span>Remaining</span><span class="num">${v.remainingMl.toFixed(2)} / ${(+v.bac).toFixed(2)} mL</span></div>
    <div class="kv"><span>Doses left</span><span class="num">${st.doseMl?`${st.remainingDoses} of ${st.totalDoses}`:'—'}</span></div>
    <div class="kv"><span>Per dose</span><span>${esc(v.doseAmt+' '+unitLabel(v.doseUnit))} · ${st.doseMl.toFixed(3)} mL</span></div>
    ${st.depletion?`<div class="kv"><span>Runs out</span><span>~${shortDate(st.depletion)}</span></div><div class="kv"><span>Reorder by</span><span style="${st.reorderNow?'color:var(--orange);font-weight:600':''}">${st.reorderNow?'Now':shortDate(st.reorder)}</span></div>`:''}
    ${st.useBy?`<div class="kv"><span>Use within</span><span style="${st.expired?'color:#c1666b;font-weight:600':''}">${st.expired?'Past · ':''}${shortDate(st.useBy)}</span></div>`:''}
    <div class="grid2" style="margin-top:10px"><button class="btn" data-a="vialdraw" data-id="${v.id}">${ic('syringe',16)} Log draw</button><button class="btn ghost" data-a="vialedit" data-id="${v.id}">Edit</button></div></div>`};
  return `<p class="mut" style="margin:0 2px 14px">Reconstituted vials on hand. Logging a dose from Schedule draws from the linked vial automatically.</p>`+
    (live.length?live.map(card).join(''):`<p class="mut" style="margin:0 2px 14px">No active vials. Save one from the Calculator, or tap + to add one.</p>`)+
    (done.length?`<div class="cap sec">Finished</div><div class="card" style="margin-bottom:12px">${done.map(v=>`<div class="hrow" style="align-items:center"><div><div class="rn2">${esc(v.name)}</div><div class="rs">Mixed ${shortDate(v.reconDate)} · empty</div></div><button class="ib" style="width:32px;height:32px;color:var(--mut)" data-a="vialdel" data-id="${v.id}" aria-label="Remove vial">${ic('trash',17)}</button></div>`).join('')}</div>`:'')+
    `<button class="btn" data-a="addvial">${ic('plus',18)} Add vial</button>`;
}
const SITE_POS={'Right delt':[37,52],'Left delt':[83,52],'Abdomen right':[53,96],'Abdomen left':[67,96],'Right quad':[45,146],'Left quad':[75,146],'Thigh right':[53,166],'Thigh left':[67,166],'Left glute':[181,114],'Right glute':[199,114]};
const daysAgo=ts=>ts?Math.floor((Date.now()-new Date(ts).getTime())/864e5):null;
function siteColor(isNext,d){return isNext?'var(--green)':d==null?'#5a5d60':d<=3?'#c1666b':d<=7?'var(--orange)':'var(--blue)'}
function bodySvg(sites,rot){
  const fig=x=>`<g transform="translate(${x} 0)" fill="none" stroke="#3d4042" stroke-width="1.4" stroke-linejoin="round"><circle cx="60" cy="18" r="11"/><path d="M54 29v5M66 29v5"/><path d="M40 36q20-5 40 0l7 8 6 52-8 2-6-36v52l-1 6H42l-1-6V62l-6 36-8-2 6-52z"/><path d="M42 118l2 78h12l4-68 4 68h12l2-78"/></g>`;
  const dots=sites.map(n=>{const p=SITE_POS[n];if(!p)return '';const r=rot.ranked.find(x=>x.site===n),nx=rot.next===n,c=siteColor(nx,daysAgo(r&&r.last));
    return `${nx?`<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="none" stroke="var(--green)" stroke-opacity=".55"/>`:''}<circle cx="${p[0]}" cy="${p[1]}" r="${nx?6.5:5}" fill="${c}" stroke="#0a0b0b" stroke-width="1.5"><title>${n}</title></circle>`}).join('');
  return `<svg viewBox="0 0 250 212" width="100%" style="display:block;max-width:300px;margin:4px auto 0" role="img" aria-label="Injection site map">${fig(0)}${fig(130)}<text x="60" y="210" fill="#6d7174" font-size="9" text-anchor="middle" letter-spacing="2">FRONT</text><text x="190" y="210" fill="#6d7174" font-size="9" text-anchor="middle" letter-spacing="2">BACK</text>${dots}</svg>`;
}
function sitesView(){
  if(!S.items.length)return '<p class="mut">Add a compound to your protocol to track injection sites.</p>';
  const it=item(ui.siteItem)||S.items[0],sites=SITES[it.kind]||SITES.peptide,rot=siteRotation(sites,S.logs.filter(l=>l.item===it.id));
  return `<div class="chips" style="margin-bottom:12px">${S.items.map(x=>`<button class="chip ${x.id===it.id?'on':''}" data-a="siteitem" data-v="${x.id}">${esc(x.name.split(' (')[0])}</button>`).join('')}</div>
  <div class="card hud" style="padding:14px;margin-bottom:12px"><div class="cap">Next site</div><div class="num" style="font-size:28px;color:var(--green);margin-top:2px">${esc(rot.next||'—')}</div><div class="rs">Least recently used ${it.kind} site. It's pre-selected when you log a dose.</div>${bodySvg(sites,rot)}
  <div class="legend" style="flex-wrap:wrap;gap:10px 14px"><span><i style="background:var(--green);border-color:var(--green)"></i>Next</span><span><i style="background:#c1666b;border-color:#c1666b"></i>≤3 days</span><span><i style="background:var(--orange);border-color:var(--orange)"></i>4–7 days</span><span><i style="background:var(--blue);border-color:var(--blue)"></i>8+ days</span><span><i></i>Never</span></div></div>
  <div class="card">${rot.ranked.map(r=>{const d=daysAgo(r.last);return `<div class="hrow" style="align-items:center"><div style="display:flex;align-items:center;gap:10px"><i class="dot" style="background:${siteColor(r.site===rot.next,d)}"></i><span class="rn2">${esc(r.site)}</span></div><span class="rs">${d==null?'Never used':d===0?'Today':d===1?'Yesterday':d+' days ago'}</span></div>`}).join('')}</div>`;
}

/* ---------- progress extras: goals, bloodwork ---------- */
function goalsCard(last){
  const P=S.profile,cw=last('weight'),cb=last('bf'),rows=[];
  const prog=(a,c,g)=>a!=null&&g!=null&&a!==g?Math.max(0,Math.min(1,(a-c)/(a-g))):null;
  if(P.goalWeight!=null)rows.push(['Weight',`${wtVal(cw).toFixed(1)} now · goal ${wtVal(P.goalWeight).toFixed(1)} ${wtU()}`,prog(P.startWeight,cw,P.goalWeight)]);
  if(P.goalBf!=null)rows.push(['Body fat',`${cb.toFixed(1)}% now · goal ${P.goalBf.toFixed(1)}%`,prog(P.startBf,cb,P.goalBf)]);
  const sl=(S.metrics.sleep||[]).slice(-7),avg=sl.length?sl.reduce((a,x)=>a+x.v,0)/sl.length:null;
  if(avg!=null)rows.push(['Sleep',`${hm(avg)} 7-day avg · target ${P.targets.sleep}h`,Math.min(1,avg/P.targets.sleep)]);
  return `<div class="cap sec">Goals</div><div class="card" style="padding:4px 14px">${rows.map(([l,t,p])=>`<div class="adh" style="margin-bottom:2px"><span>${l}</span><div class="bar"><i style="width:${(p||0)*100}%;background:var(--green)"></i></div><b>${p==null?'—':Math.round(p*100)+'%'}</b></div><div class="rs" style="margin:0 0 10px">${t}</div>`).join('')}${P.goalWeight==null?`<button class="lnk" style="padding-bottom:10px" data-a="profile">Set weight and body-fat goals in Profile</button>`:''}</div>`;
}
function latestByMarker(){const L={};[...S.labs.results].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).forEach(r=>{L[r.marker]=r});return L}
const flagPill=f=>f?`<span class="pill" style="color:${FLAG_META[f].color};border-color:${FLAG_META[f].color}">${FLAG_META[f].label}</span>`:'';
function labChart(b,pts){
  if(!pts.length)return `<p class="mut" style="margin:12px 2px 0">No ${esc(b.name)} results yet.</p>`;
  const W=340,H=170,px=30,py=12,vals=pts.map(p=>+p.value);
  const rHi=b.ref[1]!=null?b.ref[1]:Math.max(...vals,b.ref[0])*1.2;
  let lo=Math.min(...vals,b.ref[0]),hi=Math.max(...vals,rHi);const pd=(hi-lo)*.08||1;lo=Math.max(0,lo-pd);hi+=pd;
  const X=i=>pts.length===1?(px+W-8)/2:px+(W-px-8)*i/(pts.length-1),Y=v=>py+(H-2*py)*(1-(v-lo)/(hi-lo));
  const band=(a,c,fill)=>{const y1=Y(Math.min(hi,c==null?hi:c)),y2=Y(Math.max(lo,a==null?lo:a));return `<rect x="${px}" y="${y1.toFixed(1)}" width="${W-px-8}" height="${Math.max(0,y2-y1).toFixed(1)}" fill="${fill}"/>`};
  const nf=v=>+(+v).toFixed(v<10?2:0);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;margin-top:12px" role="img" aria-label="${esc(b.name)} trend">
    ${band(b.ref[0],b.ref[1],'rgba(111,139,158,.13)')}${band(b.opt[0],b.opt[1],'rgba(124,153,133,.22)')}
    <text x="${px-4}" y="${py+4}" fill="#6d7174" font-size="9" text-anchor="end">${nf(hi)}</text><text x="${px-4}" y="${H-py}" fill="#6d7174" font-size="9" text-anchor="end">${nf(lo)}</text>
    ${pts.length>1?`<polyline points="${pts.map((p,i)=>`${X(i).toFixed(1)},${Y(+p.value).toFixed(1)}`).join(' ')}" fill="none" stroke="#8f969a" stroke-width="2.2" stroke-linejoin="round"/>`:''}
    ${pts.map((p,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(+p.value).toFixed(1)}" r="5" fill="${FLAG_META[flagBiomarker(b.id,p.value,p)].color}" stroke="#0a0b0b" stroke-width="2"/>`).join('')}</svg>
  <div class="legend" style="margin-top:4px"><span><i style="background:rgba(111,139,158,.5);border-color:transparent"></i>Reference ${rangeText(b.ref)}</span><span><i style="background:rgba(124,153,133,.7);border-color:transparent"></i>Optimal ${rangeText(b.opt)}</span></div>
  <div style="margin-top:8px">${[...pts].reverse().slice(0,6).map(p=>`<div class="kv"><span>${shortDate(p.date)}${p.date.slice(0,4)!==todayKey().slice(0,4)?' '+p.date.slice(0,4):''}</span><span><b class="num" style="font-size:16px">${p.value}</b> <small class="mut">${b.unit}</small> ${flagPill(flagBiomarker(b.id,p.value,p))}</span></div>`).join('')}</div>`;
}
function labsView(){
  const L=latestByMarker(),reps=[...S.labs.reports].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0),cnt={low:0,normal:0,optimal:0,high:0};
  Object.values(L).forEach(r=>{const f=flagBiomarker(r.marker,r.value,r);if(f)cnt[f]++});
  const b=BIOMARKER_BY_ID[ui.lab.marker]||BIOMARKERS[0],pts=S.labs.results.filter(r=>r.marker===b.id).sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:0);
  return `<div class="card" style="padding:16px;margin-bottom:6px"><div class="rn2" style="font-size:17px">Add a lab report</div><div class="rs">Snap a photo of your results or upload the PDF. Files stay on this device.</div>
    <div class="grid2" style="margin-top:12px">
      <label class="btn primary file">${ic('camera',18)} Take photo<input type="file" accept="image/*,application/pdf" capture="environment" data-c="labfile" class="vh-input"></label>
      <label class="btn file">${ic('file',18)} Upload file<input type="file" accept="image/*,application/pdf" data-c="labfile" class="vh-input"></label></div>
    <button class="btn ghost" style="margin-top:10px" data-a="labnew">${ic('plus',18)} Log values manually</button></div>
  ${Object.keys(L).length?`<div class="chips" style="margin:12px 0 0">${['high','low','optimal','normal'].filter(f=>cnt[f]).map(f=>`<span class="pill big" style="color:${FLAG_META[f].color};border-color:${FLAG_META[f].color}">${cnt[f]} ${FLAG_META[f].label}</span>`).join('')}</div>`:''}
  <div class="cap sec">Trend</div><div class="card" style="padding:14px"><select class="inp" data-c="labmarker" aria-label="Biomarker">${BIOMARKERS.map(x=>`<option value="${x.id}" ${x.id===b.id?'selected':''}>${esc(x.name)} (${esc(x.unit)})</option>`).join('')}</select>${labChart(b,pts)}</div>
  ${BIOMARKER_CATS.map(cat=>{const ms=BIOMARKERS.filter(x=>x.cat===cat&&L[x.id]);if(!ms.length)return '';
    return `<div class="cap sec">${cat} · latest</div><div class="card">${ms.map(x=>{const r=L[x.id],f=flagBiomarker(x.id,r.value,r);
      return `<button class="hrow lrow ${ui.lab.marker===x.id?'sel':''}" data-a="labsel" data-v="${x.id}"><div style="text-align:left;min-width:0"><div class="rn2">${esc(x.name)}</div><div class="rs">Ref ${rangeText(x.ref)} · Opt ${rangeText(x.opt)} ${esc(x.unit)}</div></div><div style="text-align:right;flex:none"><div class="num" style="font-size:19px">${r.value}</div>${flagPill(f)}</div></button>`}).join('')}</div>`}).join('')}
  <div class="cap sec">Reports</div><div class="card">${reps.map(r=>{const n=S.labs.results.filter(x=>x.reportId===r.id).length;
    return `<div class="hrow" style="align-items:center"><button style="min-width:0;flex:1;text-align:left" data-a="labedit" data-id="${r.id}"><div class="rn2" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.name)}</div><div class="rs">${shortDate(r.date)}${r.provider?' · '+esc(r.provider):''} · ${n} value${n===1?'':'s'}${r.fileId?' · '+(r.mime==='application/pdf'?'PDF':'photo'):''}</div></button>${r.fileId?`<button class="ib" style="width:34px;height:34px;color:var(--mut)" data-a="labview" data-id="${r.id}" aria-label="Open file">${ic('file',17)}</button>`:''}<button class="ib" style="width:34px;height:34px;color:var(--mut)" data-a="labedit" data-id="${r.id}" aria-label="Edit values">${ic('chev',17)}</button></div>`}).join('')||'<div class="hrow mut">No reports yet.</div>'}</div>
  <p class="rs" style="margin:12px 2px 0">Reference ranges are typical adult (TRT-focused, male) lab ranges and vary by lab, age and sex; the range printed on your report wins. Optimal ranges are common optimization targets, not a diagnosis. Review results with your clinician.</p>`;
}

/* ---------- profile ---------- */
screens.profile=function(){
  const P=S.profile;
  if(!ui.pf)ui.pf={sex:P.sex,activity:P.activity,units:P.prefs.units,syringe:P.prefs.syringe,reminders:{...P.prefs.reminders}};
  const D=ui.pf,m=D.units==='metric',T=P.targets;
  const w=lb=>lb==null?'':+(m?lb*LB_KG:lb).toFixed(1),wu=m?'kg':'lb';
  const age=ageOf(P.dob),cw=lastMetric('weight'),cb=lastMetric('bf'),bmi=P.heightIn&&cw?cw/(P.heightIn*P.heightIn)*703:null;
  const pc=(g,opts,cur)=>`<div class="chips">${opts.map(([v,l])=>`<button class="chip ${v===cur?'on':''}" data-a="pfpick" data-g="${g}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const sec=t=>`<div class="cap sec">${t}</div>`;
  const tog=(k,l,sub)=>`<button class="tog" data-a="pfrem" data-k="${k}" aria-pressed="${D.reminders[k]?'true':'false'}"><span class="rt"><span class="rn2" style="display:block">${l}</span><span class="rs" style="display:block">${sub}</span></span><span class="sw ${D.reminders[k]?'on':''}"><i></i></span></button>`;
  const ini=(P.name||'').split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase()||ic('user',26);
  const ht=P.heightIn?(m?Math.round(P.heightIn*IN_CM)+' cm':`${Math.floor(P.heightIn/12)}′${Math.round(P.heightIn%12)}″`):null;
  const body=`<div class="card hud" style="padding:16px;display:flex;gap:14px;align-items:center;margin-bottom:4px"><div class="avatar">${ini}</div><div style="min-width:0"><div class="rn2" style="font-size:19px">${esc(P.name||'Your profile')}</div><div class="rs">${[age!=null?age+' yrs':null,P.sex?P.sex[0].toUpperCase()+P.sex.slice(1):null,ht,bmi?'BMI '+bmi.toFixed(1):null].filter(Boolean).join(' · ')||'Add your details below'}</div>${cw?`<div class="rs">${w(cw)} ${wu}${cb?` · ${cb.toFixed(1)}% body fat`:''}${P.goalWeight!=null?` · goal ${w(P.goalWeight)} ${wu}`:''}</div>`:''}</div></div>
  ${sec('Demographics')}<div class="card pcard">${fld('pf_name','Name',P.name||'','text','placeholder="Your name" autocomplete="name"')}
    <div class="grid2"><div>${fld('pf_dob','Date of birth',P.dob||'','date')}</div><div>${fld('pf_height',m?'Height (cm)':'Height (in)',P.heightIn?(m?Math.round(P.heightIn*IN_CM):P.heightIn):'','number','placeholder="'+(m?'178':'70')+'"')}</div></div>
    <div class="lbl">Biological sex</div>${pc('sex',[['male','Male'],['female','Female'],['other','Other']],D.sex)}
    <div class="lbl">Activity level</div>${pc('activity',[['sedentary','Sedentary'],['light','Light'],['moderate','Moderate'],['very','Very active'],['athlete','Athlete']],D.activity)}</div>
  ${sec('Body composition')}<div class="card pcard"><div class="grid3">${fldw('pf_sw',`Start (${wu})`,w(P.startWeight),'number')}${fldw('pf_cw',`Current (${wu})`,w(cw),'number')}${fldw('pf_gw',`Goal (${wu})`,w(P.goalWeight),'number')}</div>
    <div class="grid3">${fldw('pf_sbf','Start BF %',P.startBf??'','number')}${fldw('pf_cbf','Current BF %',cb??'','number')}${fldw('pf_gbf','Goal BF %',P.goalBf??'','number')}</div><div class="rs" style="margin-top:8px">Changing a current value logs today's check-in.</div></div>
  ${sec('Daily targets')}<div class="card pcard"><div class="grid2">${fldw('pf_cal','Calories',T.cal,'number')}${fldw('pf_steps','Steps',T.steps,'number')}</div>
    <div class="grid3">${fldw('pf_p','Protein (g)',T.p,'number')}${fldw('pf_c','Carbs (g)',T.c,'number')}${fldw('pf_f','Fat (g)',T.f,'number')}</div>
    <div class="grid2">${fldw('pf_water',m?'Water (mL)':'Water (oz)',m?Math.round(T.water*OZ_ML):T.water,'number')}${fldw('pf_sleep','Sleep (hours)',T.sleep,'number')}</div>
    <div class="grid2">${fldw('pf_cardio','Cardio (min/day)',T.cardio,'number')}${fldw('pf_train','Training days/week',T.trainDays,'number')}</div><div class="rs" style="margin-top:8px">These drive Today, Nutrition, Hydration, Training and Progress.</div></div>
  ${sec('Medical & protocol baseline')}<div class="card pcard">${fld('pf_prescriber','Prescriber',P.medical.prescriber,'text','placeholder="Dr. name"')}${fld('pf_clinic','Clinic',P.medical.clinic,'text','placeholder="Clinic or telehealth provider"')}${fld('pf_goals','Primary goals',P.medical.goals,'text','placeholder="e.g. recomposition, recovery, energy"')}${fld('pf_allergies','Allergies & sensitivities',P.medical.allergies,'text','placeholder="e.g. benzyl alcohol, latex"')}<div class="lbl">Notes</div><textarea class="inp ta" id="pf_notes" rows="3" placeholder="Anything your clinician should know">${esc(P.medical.notes||'')}</textarea></div>
  ${sec('Preferences')}<div class="card pcard"><div class="lbl" style="margin-top:2px">Units</div>${pc('units',[['imperial','Imperial (lb, oz, in)'],['metric','Metric (kg, mL, cm)']],D.units)}
    <div class="lbl">Default syringe</div>${pc('syringe',[['U-100','U-100'],['U-40','U-40'],['mL','Plain mL']],D.syringe)}
    <div class="lbl">Nutrition API proxy URL</div><input class="inp" id="pf_foodapi" type="url" value="${esc(P.prefs.foodApiProxyUrl||'')}" placeholder="https://modus-food.your-name.workers.dev" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="rs" style="margin-top:6px">Optional. Paste your deployed FatSecret proxy for live grocery, restaurant and barcode lookups in Add meal. Leave blank to use the built-in foods offline. Setup: <code>proxy/README.md</code>.</div>
    <div class="lbl">Reminders</div>${tog('doses','Dose reminders','Scheduled hormones and peptides')}${tog('water','Hydration nudges','When you fall behind your water target')}${tog('checkin','Weekly check-in','Weight, body fat and sleep')}${tog('labs','Lab reminders','When bloodwork is due')}<div class="rs" style="margin-top:8px">Saved now; delivered once notifications ship.</div></div>
  <button class="btn primary" style="margin-top:18px" data-a="saveprofile">Save profile</button>
  <button class="btn" data-a="export">${ic('download',18)} Export my data</button>
  <button class="btn ghost" data-a="consent">${ic('shield',18)} About &amp; disclaimer</button>`;
  return {head:hdr('Profile',{back:true}),body};
};
function saveProfileFromForm(){
  const P=S.profile,D=ui.pf||{sex:P.sex,activity:P.activity,units:P.prefs.units,syringe:P.prefs.syringe,reminders:{...P.prefs.reminders}},m=D.units==='metric',T={...P.targets};
  const n=id=>{const t=val(id);if(t==='')return undefined;const v=parseFloat(t);return isFinite(v)?v:NaN};
  for(const [id,k,l,lo,hi] of [['pf_cal','cal','Calories',800,10000],['pf_p','p','Protein',0,600],['pf_c','c','Carbs',0,1000],['pf_f','f','Fat',0,400],['pf_steps','steps','Steps',0,100000],['pf_sleep','sleep','Sleep',3,14],['pf_cardio','cardio','Cardio',0,600],['pf_train','trainDays','Training days',0,7]]){
    const v=n(id);if(v===undefined)continue;if(isNaN(v)||v<lo||v>hi)return `${l} should be between ${fmt(lo)} and ${fmt(hi)}`;T[k]=k==='sleep'?+v.toFixed(1):Math.round(v)}
  const wv=n('pf_water');if(wv!==undefined){const oz=m?wv/OZ_ML:wv;if(isNaN(oz)||oz<16||oz>400)return m?'Water should be between 475 and 11,800 mL':'Water should be between 16 and 400 oz';T.water=Math.round(oz)}
  const lb=id=>{const v=n(id);if(v===undefined)return null;if(isNaN(v))return NaN;return +(m?v/LB_KG:v).toFixed(1)};
  const W={sw:lb('pf_sw'),cw:lb('pf_cw'),gw:lb('pf_gw')};
  for(const v of Object.values(W))if(v!=null&&(isNaN(v)||v<60||v>700))return m?'Weight should be between 27 and 318 kg':'Weight should be between 60 and 700 lb';
  const B={sb:n('pf_sbf'),cb:n('pf_cbf'),gb:n('pf_gbf')};
  for(const v of Object.values(B))if(v!==undefined&&(isNaN(v)||v<2||v>70))return 'Body fat should be between 2 and 70%';
  const h=n('pf_height');let hIn=null;if(h!==undefined){hIn=m?h/IN_CM:h;if(isNaN(hIn)||hIn<36||hIn>96)return m?'Height should be between 91 and 244 cm':'Height should be between 36 and 96 in';hIn=+hIn.toFixed(1)}
  const dob=val('pf_dob');if(dob){const a=ageOf(dob);if(a==null||a<13||a>110)return 'Check your date of birth'}
  const proxyIn=val('pf_foodapi'),proxyUrl=validateProxyUrl(proxyIn);
  if(proxyIn&&proxyUrl===null)return 'Nutrition API proxy URL should start with https:// (for example https://modus-food.you.workers.dev)';
  P.name=val('pf_name');P.dob=dob;P.sex=D.sex;P.activity=D.activity;P.heightIn=hIn;
  P.startWeight=W.sw;P.goalWeight=W.gw;P.startBf=B.sb===undefined?null:B.sb;P.goalBf=B.gb===undefined?null:B.gb;
  const tk=todayKey(),put=(k,v)=>{const a=S.metrics[k],x=a.find(y=>y.d===tk);x?x.v=v:a.push({d:tk,v})};
  if(W.cw!=null&&Math.abs(W.cw-(lastMetric('weight')||0))>0.05)put('weight',W.cw);
  if(B.cb!==undefined&&Math.abs(B.cb-(lastMetric('bf')||0))>0.05)put('bf',+B.cb.toFixed(1));
  P.medical={prescriber:val('pf_prescriber'),clinic:val('pf_clinic'),goals:val('pf_goals'),allergies:val('pf_allergies'),notes:val('pf_notes')};
  P.prefs={units:D.units,syringe:D.syringe,foodApiProxyUrl:proxyUrl||'',reminders:{...D.reminders}};
  clearFoodSearchCache();
  P.targets=T;applyTargets();ui.recon.syr=null;
  return true;
}

/* ---------- bloodwork files ---------- */
const LAB_MAX_BYTES=25*1024*1024;
async function addLabFile(file){
  if(!file)return null;
  const type=file.type||'',isPdf=type==='application/pdf'||/\.pdf$/i.test(file.name||'');
  if(!/^image\//.test(type)&&!isPdf){toast('Use a photo or a PDF');return null}
  if(file.size>LAB_MAX_BYTES){toast('That file is over 25 MB');return null}
  const fileId='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  try{await Blobs.put(fileId,file,{name:file.name,type,size:file.size})}catch(e){toast('Could not store that file on this device');return null}
  const rep={id:'lr'+Date.now().toString(36),fileId,name:file.name||(isPdf?'Lab report.pdf':'Lab photo'),mime:isPdf?'application/pdf':type,size:file.size||0,date:todayKey(),provider:'',notes:'',addedAt:new Date().toISOString(),extract:null};
  S.labs.reports.push(rep);save();
  const ex=await extractLabReport({id:rep.id,fileId,name:rep.name,mime:rep.mime,size:rep.size,storage:Blobs.kind});
  rep.extract={status:ex.status,message:ex.message};
  if(ex.date)rep.date=ex.date;if(ex.provider)rep.provider=ex.provider;
  save();
  openSheet({type:'labentry',id:rep.id,prefill:Object.fromEntries((ex.values||[]).map(v=>[v.marker,v.value])),msg:ex.message});
  render();
  return rep;
}
/* Upserts a report's biomarker values; a blank value removes that biomarker from the report. */
function setLabValues(rep,values){
  Object.keys(values).forEach(mk=>{
    const v=values[mk],i=S.labs.results.findIndex(r=>r.reportId===rep.id&&r.marker===mk);
    if(v===''||v==null||!isFinite(+v)){if(i>=0)S.labs.results.splice(i,1);return}
    if(i>=0)Object.assign(S.labs.results[i],{value:+v,date:rep.date});
    else S.labs.results.push({id:rep.id+'_'+mk,marker:mk,value:+v,date:rep.date,reportId:rep.id});
  });
  S.labs.results.forEach(r=>{if(r.reportId===rep.id)r.date=rep.date});
}

/* ---------- export ---------- */
function download(name,text,mime){
  if(typeof Blob==='undefined'||typeof URL==='undefined'||!URL.createObjectURL||typeof document.createElement!=='function'||!document.body)return false;
  const u=URL.createObjectURL(new Blob([text],{type:mime})),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return true;
}

/* ---------- onboarding ---------- */
function obDots(step){return `<div style="display:flex;gap:6px;justify-content:center;margin:2px 0 22px">${[0,1,2,3].map(i=>`<div style="width:${i===step?18:6}px;height:6px;border-radius:4px;background:${i<=step?'var(--red)':'var(--line)'};transition:width .2s ease"></div>`).join('')}</div>`}
function obScreen(){
  const ob=ui.ob;
  const head=`<div class="hdr">${ob.step>0?`<button class="ib" data-a="obback" aria-label="Back">${ic('back')}</button>`:'<span></span>'}<h2>SETUP</h2><div class="hr">${ob.step<3?`<button class="ib" data-a="obskip" aria-label="Skip setup" style="width:auto;padding:0 4px;font:600 11px var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--mut)">Skip</button>`:'<span></span>'}</div></div>`;
  let body=obDots(ob.step);
  if(ob.step===0){
    body+=`<div style="display:flex;flex-direction:column;align-items:center;text-align:center;padding:26px 8px 8px">${badge(72)}
    <h1 style="font:700 32px/1.15 var(--disp);letter-spacing:.03em;margin:22px 0 10px">WELCOME TO<br>MODUS</h1>
    <p class="mut" style="max-width:280px;margin:0 0 8px">Add the hormones and peptides you're running and set your daily goals, so Today reflects your actual protocol from the first launch.</p></div>
    <button class="btn primary" data-a="obnext" style="margin-top:18px">Get started</button>
    <button class="btn" data-a="demoload">Try the full demo</button>
    <button class="btn ghost" data-a="obskip">Skip and explore with sample data</button>`;
  }
  if(ob.step===1){
    body+=`<h3 style="font:600 21px var(--disp);letter-spacing:.05em;text-transform:uppercase;margin:2px 2px 4px">Your compounds</h3>
    <p class="mut" style="margin:0 2px 16px">Add each hormone or peptide you're running. You can always add more later from Protocol.</p>
    ${ob.items.length?`<div class="card" style="margin-bottom:16px">${ob.items.map((it,i)=>`<div class="hrow"><div><div class="rn2">${esc(it.name)}</div><div class="rs">${esc(it.dose)} · ${daysLabel(it.days)} · ${slot(it)}</div></div><button class="ib" style="width:32px;height:32px;color:var(--mut)" data-a="obrm" data-i="${i}" aria-label="Remove">${ic('x',16)}</button></div>`).join('')}</div>`:''}
    <div class="card" style="padding:14px;margin-bottom:18px">
      ${fld('f_ob_name','Name','','text','placeholder="e.g. BPC-157"')}
      ${fld('f_ob_dose','Dose','','text','placeholder="e.g. 250 mcg"')}
      <div class="lbl">Type</div><div class="chips">${['peptide','hormone'].map(k=>`<button class="chip ${k===ob.kind?'on':''}" data-a="obkind" data-v="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>
      <div class="lbl">Days</div><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button class="chip ${ob.days.includes(d)?'on':''}" data-a="obday" data-v="${d}">${DAYS[d]}</button>`).join('')}</div>
      ${fld('f_ob_time','Time',ob.time||'08:00','time')}
      <button class="btn" style="margin-top:14px" data-a="obadd">${ic('plus',18)} Add compound</button>
    </div>
    <button class="btn primary" data-a="obnext">Continue${ob.items.length?'':' without adding'}</button>`;
  }
  if(ob.step===2){
    const g=S.goals;
    body+=`<h3 style="font:600 21px var(--disp);letter-spacing:.05em;text-transform:uppercase;margin:2px 2px 4px">Your goals</h3>
    <p class="mut" style="margin:0 2px 16px">Defaults are filled in — adjust anything you'd like.</p>
    ${fld('f_ob_uname','Your name',S.profile.name||'','text','placeholder="Optional"')}
    ${fld('f_ob_cal','Daily calories',g.cal,'number')}
    <div class="grid2" style="margin-top:12px">
      <div>${fld('f_ob_p','Protein (g)',g.p,'number')}</div>
      <div>${fld('f_ob_c','Carbs (g)',g.c,'number')}</div>
    </div>
    <div style="margin-top:12px">${fld('f_ob_f','Fat (g)',g.f,'number')}</div>
    <div class="grid2" style="margin-top:12px">
      <div>${fld('f_ob_water','Water goal (oz)',S.hyd.goal,'number')}</div>
      <div>${fld('f_ob_cardio','Cardio goal (min/day)',S.cardioGoal,'number')}</div>
    </div>
    <div class="grid2" style="margin-top:12px">
      <div>${fld('f_ob_steps','Steps goal',S.steps.goal,'number')}</div>
      <div>${fld('f_ob_sleep','Sleep goal (hours)',S.profile.targets.sleep,'number')}</div>
    </div>
    <p class="rs" style="margin:12px 2px 0">You can fine-tune all of this, plus your body-composition goals and medical baseline, in Profile.</p>
    <button class="btn primary" style="margin-top:18px" data-a="obnext">Continue</button>`;
  }
  if(ob.step===3){
    const g=ob.goals||S.goals;
    body+=`<h3 style="font:600 21px var(--disp);letter-spacing:.05em;text-transform:uppercase;margin:2px 2px 4px">You're set</h3>
    <p class="mut" style="margin:0 2px 16px">Here's what Today will be built around.</p>
    <div class="card" style="padding:4px 14px;margin-bottom:18px">
      <div class="kv"><span>Compounds</span><span>${ob.items.length?ob.items.length+' added':'Sample protocol'}</span></div>
      <div class="kv"><span>Calories</span><span>${fmt(g.cal)} cal</span></div>
      <div class="kv"><span>Protein / Carbs / Fat</span><span>${g.p} / ${g.c} / ${g.f} g</span></div>
      <div class="kv"><span>Water</span><span>${fmt(g.water)} oz</span></div>
      <div class="kv"><span>Cardio</span><span>${g.cardio} min/day</span></div>
      <div class="kv"><span>Steps</span><span>${fmt(g.steps)}</span></div>
      <div class="kv"><span>Sleep</span><span>${g.sleep||S.profile.targets.sleep} h</span></div>
    </div>
    ${ob.items.length?`<div class="card">${ob.items.map(it=>`<div class="hrow"><div><div class="rn2">${esc(it.name)}</div><div class="rs">${esc(it.dose)} · ${daysLabel(it.days)}</div></div></div>`).join('')}</div>`:''}
    <button class="btn primary" style="margin-top:18px" data-a="obfinish">Enter Modus</button>`;
  }
  return {head,body};
}

/* ---------- render ---------- */
const TABS=[['today','Today','home'],['protocol','Protocol','syringe'],['training','Training','dumbbell'],['nutrition','Nutrition','utensils'],['progress','Progress','chart']];
function render(reset){
  if(S.consent&&!S.consent.accepted&&!ui.sheet)ui.sheet={type:'consent'}; // first-launch not-medical-advice acknowledgement
  if(!S.onboarded){
    const s=obScreen();
    const sc=$('#screen'),top=sc.scrollTop;
    $('#head').innerHTML=s.head;sc.innerHTML=s.body;
    sc.scrollTop=reset?0:top;
    $('#tabs').innerHTML='';
    sheetView();
    return;
  }
  const key=ui.view||ui.tab;
  const s=screens[key]();
  const sc=$('#screen'),top=sc.scrollTop;
  $('#head').innerHTML=s.head;sc.innerHTML=s.body;
  sc.scrollTop=reset?0:top;
  const son=document.querySelector('#head .seg button.on'); // keep the active segment in view on narrow screens
  if(son&&son.offsetLeft!=null&&son.parentElement){const sg=son.parentElement;sg.scrollLeft=Math.max(0,son.offsetLeft-(sg.clientWidth-son.offsetWidth)/2)}
  $('#tabs').innerHTML=TABS.map(([k,l,i])=>`<button class="${k===ui.tab?'on':''}" data-a="tab" data-t="${k}" aria-label="${l}">${ic(i,24,1.7)}<span>${l}</span></button>`).join('');
  sheetView();
}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),1900)}

/* ---------- sheets ---------- */
function openSheet(o){ui.sheet=o;ui.pick={};if(o.init)o.init();sheetView()}
function closeSheet(){stopScan();ui.sheet=null;sheetView()}
const val=id=>{const e=document.getElementById(id);return e?String(e.value==null?'':e.value).trim():''};
const fldw=(...a)=>`<div>${fld(...a)}</div>`; // fld wrapped for grid layouts
const fld=(id,label,v='',type='text',extra='')=>`<div class="lbl">${label}</div><input class="inp" id="${id}" type="${type}" value="${esc(v)}" ${type==='number'?'inputmode="decimal" step="any"':''} ${extra}>`;
const chipsHtml=(g,opts,sel)=>`<div class="chips">${opts.map(o=>`<button class="chip ${o.v===sel?'on':''}" data-a="pick" data-g="${g}" data-v="${esc(o.v)}">${esc(o.l)}${o.s?`<small>${o.s}</small>`:''}</button>`).join('')}</div>`;

function sheetView(){
  const el=$('#sheet'),sh=ui.sheet;
  if(!sh){el.hidden=true;el.innerHTML='';return}
  el.hidden=false;let t='',sub='',b='',f='';
  switch(sh.type){
    case 'dose':{
      const it=item(sh.id),lg=logsToday(sh.id)[0];t=it.name;
      const sn=schedNote(it).replace(/^ · /,'');
      if(lg){const lv=lg.vialId&&S.vials.find(v=>v.id===lg.vialId);sub=`Logged at ${fmtTime(lg.ts)}${lg.site?' · '+lg.site:''}`;b=`<div class="lbl">Dose</div><div class="rn2">${esc(lg.dose||it.dose)}</div>${lg.ml?`<div class="lbl">Drawn from vial</div><div>${lg.ml.toFixed(3)} mL${lv?' · '+esc(lv.name)+` (${lv.remainingMl.toFixed(2)} mL left)`:''}</div>`:''}${lg.note?`<div class="lbl">Note</div><div>${esc(lg.note)}</div>`:''}`;f=`<button class="btn danger" data-a="undodose" data-id="${it.id}">Undo this log</button><button class="btn ghost" data-a="sched" data-id="${it.id}">${ic('cal',16)} Titration &amp; cycle</button><button class="btn ghost" data-a="closesheet" data-force="1">Close</button>`}
      else{const sg=suggestSite(it);ui.pick.site=ui.pick.site||sg;sub='Log this dose. The least recently used site is suggested.';
        const vs=doseVials(it);if(ui.pick.vial===undefined)ui.pick.vial=vs[0]?vs[0].id:'';
        b=(sn?`<div class="note">${ic('cal',16)}<span>${esc(sn)}</span></div>`:'')+fld('f_dose','Dose',curDose(it))+`<div class="lbl">Injection site</div>`+chipsHtml('site',(SITES[it.kind]||SITES.peptide).map(s=>({v:s,l:s,s:s===sg?'next':''})),ui.pick.site)+
          (vs.length?`<div class="lbl">Draw from vial</div>`+chipsHtml('vial',[...vs.map(v=>({v:v.id,l:v.name,s:v.remainingMl.toFixed(2)+' mL'})),{v:'',l:'No vial'}],ui.pick.vial):'')+
          fld('f_note','Note (optional)','','text','placeholder="How did it go?"');
        f=`<button class="btn primary" data-a="savedose" data-id="${it.id}">Log dose</button><button class="btn ghost" data-a="sched" data-id="${it.id}">${ic('cal',16)} Titration &amp; cycle</button>`}
      break}
    case 'sched':{const it=item(sh.id),D=ui.sdraft;if(!it||!D){closeSheet();return}t='Titration & cycle';sub=esc(it.name);
      b=`<div class="lbl" style="margin-top:12px">Titration phases</div><div class="rs" style="margin-bottom:8px">Step the dose up over time. The last phase continues as maintenance.</div>
      ${D.phases.length?`<div class="card" style="margin-bottom:8px">${D.phases.map((p,i)=>`<div class="hrow" style="align-items:center"><div><div class="rn2">Phase ${i+1} · ${esc(p.dose)}</div><div class="rs">${i===D.phases.length-1?`${p.weeks} wk, then continues`:`${p.weeks} week${+p.weeks===1?'':'s'}`}</div></div><button class="ib" style="width:32px;height:32px;color:var(--mut)" data-a="tprm" data-i="${i}" aria-label="Remove phase">${ic('x',16)}</button></div>`).join('')}</div>`:''}
      <div class="grid2">${fldw('f_tp_w','Weeks','','number','placeholder="e.g. 4"')}${fldw('f_tp_d','Dose','','text','placeholder="e.g. 0.5 mg"')}</div>
      <button class="btn" style="margin-top:10px" data-a="tpadd">${ic('plus',16)} Add phase</button>
      ${fld('f_tp_start','Titration start',D.tstart,'date')}
      <div class="lbl" style="margin-top:22px">Cycle · weeks on / off</div><div class="rs" style="margin-bottom:2px">Leave blank to run continuously. Off weeks pause the schedule, calendar and adherence.</div>
      <div class="grid2">${fldw('f_cy_on','Weeks on',D.on,'number','placeholder="e.g. 8"')}${fldw('f_cy_off','Weeks off',D.off,'number','placeholder="e.g. 4"')}</div>${fldw('f_cy_start','Cycle start',D.cstart,'date')}`;
      f=`<button class="btn primary" data-a="savesched" data-id="${it.id}">Save schedule</button>${it.titration||it.cycle?`<button class="btn danger" data-a="clrsched" data-id="${it.id}">Clear titration &amp; cycle</button>`:''}`;break}
    case 'vial':{const V=ui.vdraft;if(!V){closeSheet();return}const edit=!!sh.id,single=V.compounds.length===1;
      t=edit?'Edit vial':'Save vial';sub=edit?'':'Track what’s left and when to reorder.';
      if(ui.pick.vu===undefined)ui.pick.vu=normUnit(V.compounds[0].unit);if(ui.pick.vitem===undefined)ui.pick.vitem=V.itemId||'';
      b=fld('f_v_name','Label',V.name,'text','placeholder="e.g. BPC-157 5 mg"')+
        (single?`<div class="grid2"><div>${fld('f_v_amt','Amount in vial',V.compounds[0].amt,'number')}</div><div>${fld('f_v_bac','Water added (mL)',V.bac,'number')}</div></div><div class="lbl">Unit</div>${chipsHtml('vu',[{v:'mg',l:'mg'},{v:'mcg',l:'mcg'},{v:'iu',l:'IU'}],ui.pick.vu)}`
          :`<div class="lbl">Blend</div><div class="rn2">${esc(V.compounds.map(c=>`${c.name} ${c.amt} ${unitLabel(c.unit)}`).join(' + '))}</div><div class="rs">${V.bac} mL water · dose is for ${esc(V.compounds[0].name)}</div>`)+
        fld('f_v_dose','Dose per injection',`${V.doseAmt} ${unitLabel(V.doseUnit)}`,'text','placeholder="e.g. 250 mcg"')+
        `<div class="lbl">Linked protocol compound</div>`+chipsHtml('vitem',[...S.items.map(i=>({v:i.id,l:i.name.split(' (')[0]})),{v:'',l:'None'}],ui.pick.vitem)+
        `<div class="grid2">${fldw('f_v_date','Mixed on',V.reconDate,'date')}${fldw('f_v_pw','Doses/week (unlinked)',V.perWeek??'','number')}</div><div class="grid2">${fldw('f_v_bud','Use within (days)',V.useWithinDays??'','number')}${fldw('f_v_lead','Reorder lead (days)',V.leadDays??7,'number')}</div>`+
        (edit?fld('f_v_rem','Remaining (mL)',V.remainingMl,'number'):'')+
        `<div class="rs" style="margin-top:8px">Use-within is a reminder only. Follow your pharmacist’s storage guidance.</div>`;
      f=`<button class="btn primary" data-a="savevial">${edit?'Save changes':'Save vial'}</button>${edit?`<button class="btn danger" data-a="vialdel" data-id="${sh.id}">${ui.vialArm===sh.id?'Tap again to delete':'Delete vial'}</button>`:''}`;break}
    case 'labentry':{const isNew=sh.id==='new',rep=isNew?null:S.labs.reports.find(r=>r.id===sh.id);if(!isNew&&!rep){closeSheet();return}
      t=isNew?'Log lab values':'Lab report';sub=rep&&rep.fileId?esc(rep.name):'Enter values from your report. Leave anything you didn’t test blank.';
      const cur=Object.fromEntries(S.labs.results.filter(r=>rep&&r.reportId===rep.id).map(r=>[r.marker,r.value])),pre={...cur,...(sh.prefill||{})};
      b=(rep&&rep.fileId?`<div class="note">${ic('info',16)}<span>${esc(sh.msg||(rep.extract&&rep.extract.message)||EXTRACT_PENDING_MSG)}</span></div>`:'')+
        `<div class="grid2">${fldw('f_lr_date','Lab date',rep?rep.date:todayKey(),'date')}${fldw('f_lr_prov','Lab provider',rep?rep.provider:'','text','placeholder="e.g. Quest"')}</div>`+
        (rep&&rep.fileId?'':fld('f_lr_name','Panel name',rep?rep.name:'','text','placeholder="e.g. Quarterly panel"'))+
        fld('f_lr_notes','Notes',rep?rep.notes:'','text','placeholder="e.g. trough draw, fasted"')+
        BIOMARKER_CATS.map(cat=>`<div class="cap sec">${cat}</div>`+BIOMARKERS.filter(x=>x.cat===cat).map(x=>{const v=pre[x.id],fl=v!=null&&v!==''?flagBiomarker(x.id,v):null;return `<div class="bmrow"><label for="f_bm_${x.id}"><span class="rn2">${esc(x.name)}</span><span class="rs">Ref ${rangeText(x.ref)} ${esc(x.unit)} ${flagPill(fl)}</span></label><input class="inp" id="f_bm_${x.id}" type="number" inputmode="decimal" step="any" value="${v??''}" placeholder="—"></div>`}).join('')).join('');
      f=`<button class="btn primary" data-a="savelab" data-id="${isNew?'new':rep.id}">Save values</button>${rep&&rep.fileId?`<button class="btn" data-a="labview" data-id="${rep.id}">${ic('file',16)} Open file</button>`:''}${rep?`<button class="btn danger" data-a="labdel" data-id="${rep.id}">${ui.labDelArm===rep.id?'Tap again to delete report':'Delete report'}</button>`:''}`;break}
    case 'consent':{const acc=S.consent&&S.consent.accepted;t=acc?'About Modus':'Before you start';
      b=`<div class="consent">${ic('shield',30)}<p><b>Modus is a self-tracking tool, not medical advice.</b></p><p>It doesn’t diagnose, treat or prescribe. The mixer calculator, reference ranges, flags and targets are for reference only and may not fit you.</p><p>Confirm every dose, protocol change and lab result with your prescriber or pharmacist. Don’t start, stop or change a medication because of this app.</p><p>Your data stays on this device unless you export it.</p></div>${acc&&S.consent.at?`<div class="rs">Acknowledged ${new Date(S.consent.at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</div>`:''}`;
      f=acc?`<button class="btn" data-a="closesheet" data-force="1">Close</button>`:`<button class="btn primary" data-a="consentok">I understand — continue</button>`;break}
    case 'export':t='Export data';sub='Download a full backup, or spreadsheets of your logs.';
      b=`<button class="btn primary" style="margin-top:14px" data-a="exportjson">${ic('download',18)} Full backup (JSON)</button><div class="lbl">Spreadsheets (CSV)</div><div class="grid2">${CSV_KINDS.map(([k,l])=>`<button class="btn" data-a="exportcsv" data-k="${k}">${l}</button>`).join('')}</div><button class="btn ghost" style="margin-top:10px" data-a="exportall">${ic('download',16)} Download all CSVs</button><div class="rs" style="margin-top:12px">Bloodwork photos and PDFs stay on this device; the backup includes their details but not the files. Exports contain health information, so store them carefully.</div>`;
      f=`<button class="btn ghost" data-a="closesheet" data-force="1">Close</button>`;break;
    case 'comp':{t='Add to protocol';sub='Hormone or peptide, with its schedule.';ui.pick.kind=ui.pick.kind||'peptide';ui.pick.days=ui.pick.days||[0,1,2,3,4,5,6];
      b=fld('f_name','Name','','text','placeholder="e.g. Ipamorelin"')+fld('f_dose','Dose','','text','placeholder="e.g. 200 mcg"')+`<div class="lbl">Type</div>`+chipsHtml('kind',[{v:'hormone',l:'Hormone'},{v:'peptide',l:'Peptide'}],ui.pick.kind)+`<div class="lbl">Days</div><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button class="chip ${ui.pick.days.includes(d)?'on':''}" data-a="pickday" data-v="${d}">${DAYS[d]}</button>`).join('')}</div>`+fld('f_time','Time','08:00','time');
      f=`<button class="btn primary" data-a="savecomp">Add to protocol</button>`;break}
    case 'supp':{t='Add supplement';sub='It shows up in today’s checklist.';ui.pick.slot=ui.pick.slot||'Morning';
      b=fld('f_name','Name','','text','placeholder="e.g. Creatine"')+fld('f_dose','Amount','','text','placeholder="e.g. 5 g"')+`<div class="lbl">When</div>`+chipsHtml('slot',[{v:'Morning',l:'Morning'},{v:'Evening',l:'Evening'}],ui.pick.slot);
      f=`<button class="btn primary" data-a="savesupp">Add supplement</button>`;break}
    case 'meal':{const m=sh.id?S.meals.find(x=>x.id===sh.id):null;t=m?'Edit meal':'Add meal';sub=m?'':'Search foods or scan a barcode to fill in the macros, or type them yourself.';
      b=(m?'':foodSearchHtml(foodState())+'')+
      fld('f_name','Name',m?m.name:'','text','placeholder="e.g. Chicken & rice"')+`<div class="grid2">${fld('f_cal','Calories',m?m.cal:'','number')}${fld('f_p','Protein (g)',m?m.p:'','number')}${fld('f_c','Carbs (g)',m?m.c:'','number')}${fld('f_f','Fat (g)',m?m.f:'','number')}</div>`;
      f=`<button class="btn primary" data-a="savemeal" data-id="${m?m.id:''}">${m?'Save changes':'Add meal'}</button>${m?`<button class="btn danger" data-a="delmeal" data-id="${m.id}">Delete meal</button>`:''}`;break}
    case 'water':t='Custom amount';b=fld('f_oz',metric()?'Milliliters':'Ounces','','number',`placeholder="e.g. ${metric()?350:12}"`);f=`<button class="btn primary" data-a="savewater">Add water</button>`;break;
    case 'steps':t='Set steps';b=fld('f_steps','Steps today',S.steps.count,'number');f=`<button class="btn primary" data-a="savesteps">Save steps</button>`;break;
    case 'checkin':t='Check-in';sub='Fill in what you have. Blank fields stay as they are.';b=`<div class="grid2">${fldw('f_w',`Weight (${wtU()})`,'','number')}${fldw('f_bf','Body fat (%)','','number')}</div>${fldw('f_sl','Sleep last night (hours)','','number','placeholder="e.g. 7.5"')}`;f=`<button class="btn primary" data-a="savecheck">Save check-in</button>`;break;
    case 'ex':t='Add exercise';b=`<div class="chips" style="margin-top:12px">${Object.keys(DEFW).map(n=>`<button class="chip" data-a="addexn" data-n="${n}">${n}</button>`).join('')}</div>`+fld('f_ex','Or type your own','','text','placeholder="Exercise name"');f=`<button class="btn" data-a="addexc">Add custom exercise</button>`;break;
    case 'menu':t='Modus';sub=DEMO_MODE?'You’re viewing demo data. Nothing here is saved to a real log. Modus is a self-tracking tool, not medical advice.':'Your data is saved on this device only. Modus is a self-tracking tool, not medical advice.';
      b=`<div class="card" style="margin-top:14px">${[['profile','user','Profile & targets'],['export','download','Export data'],['labs','flask','Bloodwork'],['vials','vial','Vials & inventory'],DEMO_MODE?['demoload','flask','Reload demo data']:['demoask','flask',ui.demoArm?'Tap again to replace your data with demo data':'Load demo data'],...(DEMO_MODE?[['demoexit','back','Exit demo']]:[]),['consent','shield','About & disclaimer']].map(([k,i,l])=>`<button class="mrow" ${k==='labs'?'data-a="goto" data-tab="progress" data-sub="labs"':k==='vials'?'data-a="goto" data-tab="protocol" data-sub="vials"':`data-a="${k}"`}>${ic(i,20)}<span>${esc(l)}</span>${ic('chev',16)}</button>`).join('')}</div>`;
      f=`<button class="btn" data-a="reonboard">${ic('syringe',18)} Redo compound &amp; goal setup</button><button class="btn ${ui.resetArm?'primary':'danger'}" data-a="reset">${ui.resetArm?'Tap again to reset everything':'Reset demo data'}</button>`;break;
  }
  el.innerHTML=`<div class="scrim" data-a="closesheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="grab"></div><h3>${esc(t)}</h3>${sub?`<p>${sub}</p>`:''}${b}<div class="sfoot">${f}</div></div></div>`;
}

/* ---------- food search: FatSecret via the proxy, built-in FOODDB offline (lib/foodapi.js) ---------- */
const foodProxy=()=>validateProxyUrl((S.profile&&S.profile.prefs&&S.profile.prefs.foodApiProxyUrl)||'')||'';
const newFoodState=()=>({q:'',loading:false,res:null,sel:null,si:0,mult:1,seq:0,t:null,bc:{open:false,busy:false,msg:'',code:'',scanning:false,canScan:false}});
const foodState=()=>{const sh=ui.sheet;if(!sh||sh.type!=='meal')return null;return sh.fs||(sh.fs=newFoodState())};
const FOOD_MULTS=[0.5,1,1.5,2];
const fmtMult=m=>String(+(+m).toFixed(2));
const foodLink=(t,u)=>`<a class="fs-attr" href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
function foodHintHtml(fs){
  if(fs.loading)return `<div class="rs fhint">Searching FatSecret…</div>`;
  const r=fs.res,link=`<button class="lnk inl" data-a="profile">Profile → Preferences</button>`;
  if(!foodProxy())return `<div class="rs fhint">Searching the built-in foods (works offline). Add the FatSecret proxy URL in ${link} for full grocery + restaurant search.</div>`;
  if(r&&r.fallback)return `<div class="rs fhint">Couldn’t reach FatSecret — showing the built-in foods. Check the URL in ${link}.</div>`;
  return r?'':`<div class="rs fhint">Search groceries, restaurants and brands, or scan a barcode.</div>`;
}
function foodResultsHtml(fs){
  const r=fs.res;if(!r)return '';
  if(!r.foods.length)return fs.q.trim().length>=2?`<div class="rs fhint">No matches. Try another word, or enter the macros below.</div>`:'';
  return `<div class="fres">${r.foods.map((x,i)=>{
    const s=x.servings[x.defaultServing]||x.servings[0],cal=s&&s.cal!=null?Math.round(s.cal)+' cal':'';
    return `<button class="frow" data-a="foodpick" data-i="${i}"><span class="fn">${esc(x.name)}${x.brand?`<span class="ftag">${esc(x.brand)}</span>`:''}</span><span class="fm">${s?esc(s.desc):''}${cal?' · '+cal:''}</span></button>`}).join('')}</div>`;
}
function foodPickHtml(fs){
  const x=fs.sel;if(!x)return '';
  const s=x.servings[fs.si]||x.servings[0];if(!s)return '';
  const sc=scaleServing(s,fs.mult),custom=!FOOD_MULTS.includes(fs.mult);
  const g=v=>v==null?'—':String(+(+v).toFixed(1));
  return `<div class="fpick"><div class="fphead"><span class="fn">${esc(x.name)}${x.brand?`<span class="ftag">${esc(x.brand)}</span>`:''}</span><button class="lnk inl" data-a="foodclear">Clear</button></div>
    <div class="lbl">Serving</div>${x.servings.length>1?`<select class="inp" id="f_serv" data-c="foodserv">${x.servings.map((v,i)=>`<option value="${i}" ${i===fs.si?'selected':''}>${esc(v.desc)}${v.cal!=null?' · '+Math.round(v.cal)+' cal':''}</option>`).join('')}</select>`:`<div class="rn2">${esc(s.desc)}</div>`}
    <div class="lbl">Amount</div><div class="fmult">${FOOD_MULTS.map(m=>`<button class="chip ${m===fs.mult?'on':''}" data-a="foodmult" data-v="${m}">${fmtMult(m)}×</button>`).join('')}<input class="inp" id="f_mult" type="number" inputmode="decimal" step="any" min="0.1" max="20" placeholder="Custom ×" data-c="foodmultc" value="${custom?esc(fmtMult(fs.mult)):''}" aria-label="Custom multiplier"></div>
    <div class="fsum">${g(sc.cal)} cal · P ${g(sc.p)} · C ${g(sc.c)} · F ${g(sc.f)}${sc.fiber!=null?' · Fiber '+g(sc.fiber):''}${sc.sodium!=null?' · Na '+g(sc.sodium)+' mg':''}</div></div>`;
}
function foodAttrHtml(fs){
  const fsr=(fs.res&&fs.res.source==='fatsecret'&&fs.res.foods.length)||(fs.sel&&fs.sel.source==='fatsecret');
  return fsr?`<div class="fattr">${foodLink(FOODAPI_ATTRIBUTION.text,FOODAPI_ATTRIBUTION.url)}</div>`:'';
}
function foodBcHtml(fs){
  const b=fs.bc;if(!b.open)return '';
  return `<div class="fbc"><div class="fphead"><b>Scan or enter a barcode</b><button class="lnk inl" data-a="bcclose">Close</button></div>
    ${foodProxy()?'':`<div class="rs fhint">Barcode lookup needs the FatSecret proxy URL in <button class="lnk inl" data-a="profile">Profile → Preferences</button>.</div>`}
    ${b.canScan?`<video id="bc_video" class="fbcvid" playsinline muted ${b.scanning?'':'hidden'}></video><button class="btn" data-a="bcscan">${ic('camera',16)} ${b.scanning?'Stop camera':'Scan with camera'}</button>`:`<div class="rs">Camera scanning isn’t supported in this browser. Type the number under the barcode.</div>`}
    <div class="fbcrow"><input class="inp" id="f_bc" inputmode="numeric" autocomplete="off" placeholder="UPC / EAN number" value="${esc(b.code||'')}" aria-label="Barcode number"><button class="btn primary" data-a="bclookup" ${b.busy?'disabled':''}>${b.busy?'Looking…':'Look up'}</button></div>
    ${b.msg?`<div class="rs fbcmsg">${esc(b.msg)}</div>`:''}</div>`;
}
function foodSearchHtml(fs){
  return `<div class="lbl">Search foods</div><div class="foodbar"><input class="inp" id="f_food" value="${esc(fs.q)}" placeholder="e.g. chicken breast, Chipotle bowl" autocomplete="off" aria-label="Search foods"><button class="btn ghost" data-a="bcopen" aria-label="Barcode lookup">${ic('scan',16)} Barcode</button></div>
    <div id="food_bc">${foodBcHtml(fs)}</div><div id="food_hint">${foodHintHtml(fs)}</div><div id="food_results">${foodResultsHtml(fs)}</div><div id="food_pick">${foodPickHtml(fs)}</div><div id="food_attr">${foodAttrHtml(fs)}</div>
    <button class="btn ghost" style="margin-top:8px" data-a="fooduse">${ic('swap',16)} Use top match</button>`;
}
/* Updates just the pieces that changed, so typing in the search box never loses focus. */
function foodRefresh(){
  const fs=foodState();if(!fs)return;
  const set=(id,h)=>{const e=document.getElementById(id);if(e)e.innerHTML=h};
  set('food_bc',foodBcHtml(fs));set('food_hint',foodHintHtml(fs));set('food_results',foodResultsHtml(fs));set('food_pick',foodPickHtml(fs));set('food_attr',foodAttrHtml(fs));
}
/* Copies the chosen food × serving × multiplier into the meal fields (still editable afterwards). */
function applyFoodSel(){
  const fs=foodState();if(!fs||!fs.sel)return;
  const x=fs.sel,s=x.servings[fs.si]||x.servings[0];if(!s)return;
  const sc=scaleServing(s,fs.mult),set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v};
  set('f_name',(x.brand?x.brand+' ':'')+x.name+' ('+(fs.mult!==1?fmtMult(fs.mult)+'× ':'')+s.desc+')');
  set('f_cal',sc.cal==null?0:sc.cal);set('f_p',sc.p==null?0:sc.p);set('f_c',sc.c==null?0:sc.c);set('f_f',sc.f==null?0:sc.f);
}
function selectFood(x){
  const fs=foodState();if(!fs)return;
  fs.sel=x;fs.si=x.defaultServing||0;fs.mult=1;applyFoodSel();foodRefresh();
}
function foodTyped(v){
  const fs=foodState();if(!fs)return;
  fs.q=v;clearTimeout(fs.t);const q=v.trim();
  if(q.length<2){fs.seq++;fs.loading=false;fs.res=null;foodRefresh();return}
  if(!foodProxy()){runFoodSearch(q);return}            // offline reference: instant, no debounce
  fs.loading=true;foodRefresh();
  fs.t=setTimeout(()=>runFoodSearch(q),350);           // live search: wait for a pause in typing
}
async function runFoodSearch(q){
  const fs=foodState();if(!fs)return null;
  const id=++fs.seq;
  if(foodProxy()){fs.loading=true;foodRefresh()}
  const r=await searchFoods(q,{proxyUrl:foodProxy(),localFoods:FOODDB});
  if(fs!==foodState()||id!==fs.seq)return r;           // a newer search or another sheet replaced this one
  fs.loading=false;fs.res=r;foodRefresh();return r;
}
async function doBarcode(code,formatHint){
  const fs=foodState();if(!fs)return null;
  fs.bc.code=code;fs.bc.busy=true;fs.bc.msg='';foodRefresh();
  const r=await lookupBarcode(code,{proxyUrl:foodProxy(),formatHint});
  if(fs!==foodState())return r;
  fs.bc.busy=false;
  if(r.ok){fs.sel=r.food;fs.si=r.food.defaultServing||0;fs.mult=1;fs.bc.open=false;fs.bc.msg='';applyFoodSel();toast('Found '+r.food.name)}
  else fs.bc.msg=r.message;
  foodRefresh();return r;
}
/* Camera scanning uses the browser's native BarcodeDetector when it exists; manual entry always works. */
const scanner={stream:null,timer:null,busy:false};
const canScanBarcodes=()=>typeof BarcodeDetector!=='undefined'&&typeof navigator!=='undefined'&&!!navigator.mediaDevices&&!!navigator.mediaDevices.getUserMedia;
function stopScan(){
  clearInterval(scanner.timer);scanner.timer=null;
  if(scanner.stream){scanner.stream.getTracks().forEach(t=>t.stop());scanner.stream=null}
  const fs=ui&&ui.sheet&&ui.sheet.fs;if(fs&&fs.bc)fs.bc.scanning=false;
}
async function startScan(){
  const fs=foodState();if(!fs||!canScanBarcodes())return;
  try{
    let det;try{det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']})}catch(e){det=new BarcodeDetector()}
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    if(fs!==foodState()){stream.getTracks().forEach(t=>t.stop());return}
    scanner.stream=stream;fs.bc.scanning=true;fs.bc.msg='Point the camera at the barcode.';foodRefresh();
    const v=document.getElementById('bc_video');v.srcObject=stream;await v.play();
    scanner.timer=setInterval(async()=>{
      if(scanner.busy)return;
      if(fs!==foodState()){stopScan();return}
      scanner.busy=true;
      try{const codes=await det.detect(v);if(codes&&codes.length&&scanner.timer){const c=codes[0];stopScan();doBarcode(c.rawValue,c.format)}}catch(e){}
      finally{scanner.busy=false}
    },350);
  }catch(e){
    stopScan();
    fs.bc.msg=e&&e.name==='NotAllowedError'?'Camera permission was blocked. Type the number instead.':'Couldn’t start the camera. Type the number instead.';
    foodRefresh();
  }
}

/* ---------- sheet helpers ---------- */
const baseName=n=>String(n||'').split(' (')[0].trim().toLowerCase();
const matchItemId=nm=>{const it=S.items.find(i=>baseName(i.name)===baseName(nm));return it?it.id:null};
/* Active vials that can supply a protocol compound: linked ones, plus unlinked vials of the same compound. */
const doseVials=it=>S.vials.filter(v=>v.status!=='empty'&&(v.itemId===it.id||(!v.itemId&&v.compounds.some(c=>baseName(c.name)===baseName(it.name)))));
function capSched(){const D=ui.sdraft;if(!D)return;[['f_tp_start','tstart'],['f_cy_on','on'],['f_cy_off','off'],['f_cy_start','cstart']].forEach(([id,k])=>{const e=document.getElementById(id);if(e&&e.value!=null)D[k]=String(e.value).trim()})}
function saveVialFromForm(){
  const V=ui.vdraft,edit=!!(ui.sheet&&ui.sheet.id);if(!V)return 'Nothing to save';
  const num=(id,fb)=>{const t=val(id);if(t==='')return fb;const v=parseFloat(t);return isFinite(v)?v:NaN};
  const comps=V.compounds.map(c=>({...c}));
  if(comps.length===1){comps[0].amt=num('f_v_amt',comps[0].amt);comps[0].unit=normUnit(ui.pick.vu||comps[0].unit);if(!comps[0].name)comps[0].name=val('f_v_name')||'Compound'}
  const bac=comps.length===1?num('f_v_bac',V.bac):+V.bac;
  const ds=val('f_v_dose')||`${V.doseAmt} ${V.doseUnit}`,pd=parseDose(ds);
  if(!pd)return 'Enter the dose like 250 mcg, 0.5 mg or 250 IU';
  const errs=[],warns=[];
  if(!checkBac(bac,'Vial',errs,warns))return errs[0];
  for(const c of comps){if(!compoundRow({...c,dose:null},bac,errs,warns))return errs[0]}
  const t=toBase(pd.v,pd.u),first=toBase(comps[0].amt,comps[0].unit);
  if(!first||first.dim!==t.dim)return 'The dose unit doesn’t match the vial (mg/mcg vs IU)';
  if(t.v>first.v)return 'That dose is more than the whole vial';
  const rd=val('f_v_date')||V.reconDate||todayKey();if(!/^\d{4}-\d{2}-\d{2}$/.test(rd)||rd>todayKey())return 'Check the mixed-on date';
  const bud=num('f_v_bud',V.useWithinDays),lead=num('f_v_lead',V.leadDays??7),pw=num('f_v_pw',V.perWeek);
  if(bud!=null&&bud!==''&&(isNaN(bud)||bud<1||bud>365))return 'Use-within should be 1 to 365 days';
  if(isNaN(lead)||lead<0||lead>90)return 'Reorder lead should be 0 to 90 days';
  if(pw!=null&&pw!==''&&(isNaN(pw)||pw<0||pw>28))return 'Doses per week should be 0 to 28';
  let rem=edit?num('f_v_rem',V.remainingMl):bac;if(isNaN(rem)||rem<0)return 'Check the remaining volume';rem=Math.min(rem,bac);
  const v={id:edit?V.id:'v'+Date.now().toString(36),name:val('f_v_name')||V.name||comps.map(c=>c.name).join(' + '),itemId:ui.pick.vitem||null,compounds:comps,bac,reconDate:rd,
    doseAmt:pd.v,doseUnit:pd.u,remainingMl:+(+rem).toFixed(4),useWithinDays:bud>0?Math.round(bud):null,leadDays:Math.round(lead),perWeek:pw>0?+pw:null,status:rem>1e-6?'active':'empty'};
  if(edit){const i=S.vials.findIndex(x=>x.id===V.id);if(i>=0)S.vials[i]=v;else S.vials.push(v)}else S.vials.push(v);
  return true;
}

/* ---------- actions ---------- */
function go(tab,sub,view){ui.tab=tab;ui.view=view||null;if(sub)ui.sub[tab]=sub;render(true)}
function act(a,el,e){
  const d=el.dataset;
  switch(a){
    case 'tab':go(d.t);return;
    case 'seg':ui.sub[ui.tab]=d.v;render(true);return;
    case 'goto':ui.sheet=null;go(d.tab,d.sub,d.view);return;
    case 'back':ui.view=null;ui.pf=null;render(true);return;
    case 'profile':ui.sheet=null;ui.pf=null;ui.view='profile';render(true);return;
    case 'consent':openSheet({type:'consent'});return;
    case 'consentok':S.consent={accepted:true,at:new Date().toISOString()};save();closeSheet();render();return;
    case 'export':openSheet({type:'export'});return;
    case 'exportjson':toast(download(`modus-backup-${todayKey()}.json`,exportJSON(S),'application/json')?'Backup downloaded':'Download isn’t available here');return;
    case 'exportcsv':toast(download(`modus-${d.k}-${todayKey()}.csv`,exportCSV(S,d.k),'text/csv')?'CSV downloaded':'Download isn’t available here');return;
    case 'exportall':{const all=exportAllCSV(S);let ok=true;Object.keys(all).forEach((k,i)=>setTimeout(()=>{ok=download(`modus-${k}-${todayKey()}.csv`,all[k],'text/csv')&&ok},i*350));toast('Downloading 6 CSV files');return}
    case 'pfpick':{if(!ui.pf)return;ui.pf[d.g]=d.v;if(d.g==='units'){render();return}el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===el));return}
    case 'pfrem':{if(!ui.pf)return;const R=ui.pf.reminders;R[d.k]=!R[d.k];if(el.setAttribute)el.setAttribute('aria-pressed',R[d.k]?'true':'false');const sw=el.querySelector&&el.querySelector('.sw');if(sw)sw.classList.toggle('on',R[d.k]);return}
    case 'saveprofile':{const r=saveProfileFromForm();if(r!==true){toast(r);return}save();ui.pf=null;render();toast('Profile saved · targets updated');return}
    case 'menu':ui.resetArm=false;ui.demoArm=false;openSheet({type:'menu'});return;
    case 'demoask':ui.demoArm=!ui.demoArm;sheetView();return;
    case 'demoload':loadDemoData();toast('Demo data loaded');return;
    case 'demoexit':if(typeof location!=='undefined')location.href=location.pathname;return;
    case 'reset':if(!ui.resetArm){ui.resetArm=true;sheetView();return}
      ui.resetArm=false;S=seed();save();closeSheet();go('today');toast('Demo data reset');return;
    case 'closesheet':if(ui.sheet&&ui.sheet.type==='consent'&&!S.consent.accepted)return;if(e.target===el||d.force)closeSheet();return;
    case 'pick':ui.pick[d.g]=d.v;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===el));return;
    case 'pickday':{const v=+d.v,a2=ui.pick.days,i=a2.indexOf(v);i>=0?a2.splice(i,1):a2.push(v);el.classList.toggle('on');return}

    /* protocol */
    case 'dose':openSheet({type:'dose',id:d.id});return;
    case 'savedose':{const it=item(d.id),ds=val('f_dose')||curDose(it);if(!hasTitration(it))it.dose=ds;
      const log={id:'l'+Date.now(),item:it.id,date:todayKey(),ts:new Date().toISOString(),site:ui.pick.site||'',note:val('f_note'),dose:ds};
      const v=ui.pick.vial?S.vials.find(x=>x.id===ui.pick.vial):null;let left='';
      if(v){const ml=vialDrawMl(v,ds);if(ml>0){if(v.remainingMl<ml-1e-6)toast('Vial is short of a full dose');log.vialId=v.id;log.ml=decrementVial(v,ml);left=` · ${v.remainingMl.toFixed(2)} mL left`}}
      S.logs.push(log);save();closeSheet();render();toast(`${it.name.split(' (')[0]} logged${left}`);return}
    case 'undodose':{const tk=todayKey(),rm=S.logs.filter(l=>l.item===d.id&&l.date===tk);
      rm.forEach(l=>{const v=l.vialId&&S.vials.find(x=>x.id===l.vialId);if(v&&l.ml){v.remainingMl=+Math.min(v.bac,v.remainingMl+l.ml).toFixed(4);v.status='active'}});
      S.logs=S.logs.filter(l=>!rm.includes(l));save();closeSheet();render();toast('Log removed');return}
    case 'sched':{const it=item(d.id),T=it.titration,C=it.cycle;ui.sdraft={phases:T&&T.phases?T.phases.map(p=>({...p})):[],tstart:(T&&T.start)||todayKey(),on:C?C.on:'',off:C?C.off:'',cstart:(C&&C.start)||todayKey()};openSheet({type:'sched',id:it.id});return}
    case 'tpadd':{capSched();const w=+val('f_tp_w'),ds=val('f_tp_d');
      if(!(w>=1&&w<=52&&Number.isInteger(w))){toast('Weeks should be a whole number from 1 to 52');return}
      if(!parseDose(ds)){toast('Enter the dose like 250 mcg, 0.5 mg or 250 IU');return}
      ui.sdraft.phases.push({weeks:w,dose:ds});sheetView();return}
    case 'tprm':capSched();ui.sdraft.phases.splice(+d.i,1);sheetView();return;
    case 'savesched':{capSched();const it=item(d.id),D=ui.sdraft,on=D.on===''?0:+D.on,off=D.off===''?0:+D.off,isD=x=>/^\d{4}-\d{2}-\d{2}$/.test(x);
      if(on&&!(Number.isInteger(on)&&on>=1&&on<=52)){toast('Weeks on should be 1 to 52');return}
      if(!(Number.isInteger(off)&&off>=0&&off<=52)){toast('Weeks off should be 0 to 52');return}
      if(D.phases.length&&D.tstart&&!isD(D.tstart)||on&&D.cstart&&!isD(D.cstart)){toast('Check the start dates');return}
      it.titration=D.phases.length?{start:D.tstart||todayKey(),phases:D.phases.map(p=>({...p}))}:null;
      it.cycle=on?{on,off,start:D.cstart||todayKey()}:null;
      save();closeSheet();render();toast('Schedule saved');return}
    case 'clrsched':{const it=item(d.id);it.titration=null;it.cycle=null;save();closeSheet();render();toast('Titration and cycle cleared');return}
    case 'siteitem':ui.siteItem=d.v;render();return;

    /* vials */
    case 'addvial':ui.vdraft={name:'',itemId:null,compounds:[{name:'',amt:5,unit:'mg'}],bac:2,doseAmt:250,doseUnit:'mcg',reconDate:todayKey(),useWithinDays:28,leadDays:7,perWeek:null};openSheet({type:'vial'});return;
    case 'vialedit':{const v=S.vials.find(x=>x.id===d.id);if(!v)return;ui.vdraft=JSON.parse(JSON.stringify(v));ui.vialArm=null;openSheet({type:'vial',id:v.id});return}
    case 'savevial':{const r=saveVialFromForm();if(r!==true){toast(r);return}save();closeSheet();ui.view=null;ui.tab='protocol';ui.sub.protocol='vials';render(true);toast('Vial saved');return}
    case 'vialdraw':{const v=S.vials.find(x=>x.id===d.id);if(!v)return;const ml=vialDrawMl(v);if(!(ml>0)){toast('Set a dose on this vial first');return}
      if(v.remainingMl<ml-1e-6){toast('Not enough left for a full dose');return}
      decrementVial(v,ml);save();render();toast(`${v.remainingMl.toFixed(2)} mL left`);return}
    case 'vialdel':{if(ui.sheet&&ui.sheet.type==='vial'&&ui.vialArm!==d.id){ui.vialArm=d.id;sheetView();return}
      ui.vialArm=null;S.vials=S.vials.filter(v=>v.id!==d.id);save();closeSheet();render();toast('Vial removed');return}

    /* bloodwork */
    case 'labsel':ui.lab.marker=d.v;render();return;
    case 'labnew':ui.labDelArm=null;openSheet({type:'labentry',id:'new'});return;
    case 'labedit':ui.labDelArm=null;openSheet({type:'labentry',id:d.id});return;
    case 'labview':{const rep=S.labs.reports.find(r=>r.id===d.id);if(!rep||!rep.fileId)return;
      Blobs.get(rep.fileId).then(b=>{if(!b){toast('That file isn’t on this device');return}const u=URL.createObjectURL(b);if(typeof window!=='undefined')window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)}).catch(()=>toast('Couldn’t open that file'));return}
    case 'labdel':{if(ui.labDelArm!==d.id){ui.labDelArm=d.id;sheetView();return}
      ui.labDelArm=null;const rep=S.labs.reports.find(r=>r.id===d.id);if(rep&&rep.fileId)Blobs.remove(rep.fileId).catch(()=>{});
      S.labs.reports=S.labs.reports.filter(r=>r.id!==d.id);S.labs.results=S.labs.results.filter(r=>r.reportId!==d.id);save();closeSheet();render();toast('Report deleted');return}
    case 'savelab':{let rep=d.id==='new'?null:S.labs.reports.find(r=>r.id===d.id);
      const date=val('f_lr_date')||todayKey();if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>todayKey()){toast('Check the lab date');return}
      const vals={};let bad=null;
      BIOMARKERS.forEach(b=>{const t2=val('f_bm_'+b.id);if(t2===''){vals[b.id]='';return}const v=parseFloat(t2);if(!isFinite(v)||v<0||v>100000){bad=bad||b.name;return}vals[b.id]=v});
      if(bad){toast(`Check the ${bad} value`);return}
      if(!rep){if(!Object.values(vals).some(v=>v!=='')){toast('Enter at least one value');return}
        rep={id:'lr'+Date.now().toString(36),fileId:null,name:val('f_lr_name')||'Manual entry',mime:'',size:0,date,provider:'',notes:'',addedAt:new Date().toISOString()};S.labs.reports.push(rep)}
      rep.date=date;rep.provider=val('f_lr_prov');rep.notes=val('f_lr_notes');if(!rep.fileId&&val('f_lr_name'))rep.name=val('f_lr_name');
      setLabValues(rep,vals);save();closeSheet();ui.view=null;ui.tab='progress';ui.sub.progress='labs';render();
      const n=S.labs.results.filter(r=>r.reportId===rep.id).length;toast(`${n} value${n===1?'':'s'} saved`);return}
    case 'addcomp':openSheet({type:'comp'});return;
    case 'savecomp':{const n=val('f_name');if(!n){toast('Add a name first');return}
      S.items.push({id:'c'+Date.now(),name:n,kind:ui.pick.kind,dose:val('f_dose')||'—',days:ui.pick.days.length?[...ui.pick.days]:[0,1,2,3,4,5,6],time:val('f_time')||'08:00'});
      save();closeSheet();render();toast('Added to protocol');return}
    case 'supp':{const s=S.supps.find(x=>x.id===d.id);s.done=!s.done;save();render();return}
    case 'addsupp':openSheet({type:'supp'});return;
    case 'savesupp':{const n=val('f_name');if(!n){toast('Add a name first');return}
      S.supps.push({id:'s'+Date.now(),name:n,dose:val('f_dose')||'1',slot:ui.pick.slot,done:false});save();closeSheet();render();toast('Supplement added');return}
    case 'calsel':ui.calSel=d.k;render();return;
    case 'calnav':{let m=ui.cal.m+ +d.v,y=ui.cal.y;if(m<0){m=11;y--}if(m>11){m=0;y++}ui.cal={y,m};render();return}

    /* onboarding */
    case 'obnext':{const ob=ui.ob;
      if(ob.step===2){const sl=+val('f_ob_sleep');ob.goals={cal:+val('f_ob_cal')||S.goals.cal,p:+val('f_ob_p')||S.goals.p,c:+val('f_ob_c')||S.goals.c,f:+val('f_ob_f')||S.goals.f,water:+val('f_ob_water')||S.hyd.goal,cardio:+val('f_ob_cardio')||S.cardioGoal,steps:Math.round(+val('f_ob_steps'))||S.steps.goal,sleep:sl>=3&&sl<=14?sl:S.profile.targets.sleep,name:val('f_ob_uname')}}
      ob.step=Math.min(3,ob.step+1);render(true);return}
    case 'obback':ui.ob.step=Math.max(0,ui.ob.step-1);render(true);return;
    case 'obskip':S.onboarded=true;save();render(true);toast('Using sample data — set it up anytime from the menu');return;
    case 'obkind':{ui.ob.kind=d.v;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===el));return}
    case 'obday':{const v=+d.v,arr=ui.ob.days,i=arr.indexOf(v);i>=0?arr.splice(i,1):arr.push(v);el.classList.toggle('on');return}
    case 'obadd':{const n=val('f_ob_name');if(!n){toast('Add a name first');return}
      ui.ob.items.push({id:'c'+Date.now(),name:n,dose:val('f_ob_dose')||'—',kind:ui.ob.kind,days:ui.ob.days.length?[...ui.ob.days]:[0,1,2,3,4,5,6],time:val('f_ob_time')||'08:00'});
      ui.ob.kind='peptide';ui.ob.days=[0,1,2,3,4,5,6];render(true);return}
    case 'obrm':ui.ob.items.splice(+d.i,1);render(true);return;
    case 'obfinish':{const ob=ui.ob,g=ob.goals;
      if(g){Object.assign(S.profile.targets,{cal:g.cal,p:g.p,c:g.c,f:g.f,water:g.water,cardio:g.cardio,steps:g.steps,sleep:g.sleep});if(g.name)S.profile.name=g.name;applyTargets()}
      if(ob.items.length)S.items=ob.items;
      S.onboarded=true;save();render(true);toast('Setup complete — welcome to Modus');return}
    case 'reonboard':{closeSheet();ui.ob={step:0,kind:'peptide',days:[0,1,2,3,4,5,6],items:[],goals:null};S.onboarded=false;save();render(true);return}

    /* peptide calculator */
    case 'rmode':ui.recon.mode=d.v;ui.recon.verified=false;render();return;
    case 'rset':{const r=ui.recon,k=d.g,nv=d.v,cv=normUnit(r[k]);r.verified=false;
      if(k==='vu'&&cv!==nv){
        if(nv==='iu'){r.vial=5000;r.du='iu';r.dose=250}
        else if(cv==='iu'){r.vial=nv==='mg'?5:5000;r.du='mcg';r.dose=250}
        else r.vial=nv==='mcg'?+(r.vial*1000).toFixed(0):+(r.vial/1000).toFixed(3);
        r.vu=nv}
      if(k==='du'&&cv!==nv&&nv!=='iu'&&normUnit(r.vu)!=='iu'){r.dose=nv==='mg'?+(r.dose/1000).toFixed(3):+(r.dose*1000).toFixed(0);r.du=nv}
      render();return}
    case 'rstep':{const r=ui.recon,k=d.k,v=+d.v;r[k]=Math.max(k==='bac'?0.25:0,+(r[k]+v).toFixed(3));r.verified=false;render();return}
    case 'rcap':ui.recon.cap=+d.v;ui.recon.verified=false;render();return;
    case 'rsyr':ui.recon.syr=d.v;ui.recon.cap=syringeCap(d.v,ui.recon.cap);ui.recon.verified=false;render();return;
    case 'rverify':ui.recon.verified=!ui.recon.verified;render();return;
    case 'rfill':{const it=item(d.id),p=parseDose(curDose(it));if(!p){toast('No numeric dose on this item');return}
      const r=ui.recon;r.mode='single';r.name=it.name.split(' (')[0];r.itemId=it.id;r.verified=false;
      if(p.u==='iu'){if(normUnit(r.vu)!=='iu'){r.vu='iu';r.vial=5000}}else if(normUnit(r.vu)==='iu'){r.vu='mg';r.vial=5}
      r.du=p.u;r.dose=p.v;render();toast(`Dose set from ${r.name}`);return}
    case 'rsave':{const r=ui.recon,mode=r.mode||'single',res=mixCalc(calcInput());
      if(!res.ok){toast(res.errors[0]||'Finish the calculation first');return}
      if(!r.verified){toast('Confirm you’ve verified the dose first');return}
      const base={reconDate:todayKey(),useWithinDays:28,leadDays:7,perWeek:null};
      if(mode==='single'){const nm=r.name||'Compound';ui.vdraft={...base,name:`${nm} ${r.vial} ${unitLabel(r.vu)}`,itemId:r.itemId||matchItemId(nm),compounds:[{name:nm,amt:+r.vial,unit:normUnit(r.vu)}],bac:+r.bac,doseAmt:+r.dose,doseUnit:normUnit(r.du)}}
      else{const B=ui.blend,ti=Math.min(B.target,B.compounds.length-1),tc=B.compounds[ti],ord=[tc,...B.compounds.filter((_,i)=>i!==ti)];
        ui.vdraft={...base,name:ord.map(c=>c.name||'Compound').join(' + '),itemId:matchItemId(tc.name||''),compounds:ord.map(c=>({name:c.name||'Compound',amt:+c.amt,unit:normUnit(c.unit)})),bac:+B.bac,doseAmt:+tc.dose,doseUnit:normUnit(tc.unit)==='iu'?'iu':normUnit(tc.doseUnit)}}
      openSheet({type:'vial'});return}
    case 'bunit':{const c=ui.blend.compounds[+d.i],cu=normUnit(c.unit),nv=d.v;if(cu===nv)return;
      if(nv==='iu'){c.amt=5000;c.dose=250;c.doseUnit='iu'}else if(cu==='iu'){c.amt=nv==='mg'?5:5000;c.dose=250;c.doseUnit='mcg'}else c.amt=nv==='mcg'?+(c.amt*1000).toFixed(0):+(c.amt/1000).toFixed(3);
      c.unit=nv;ui.recon.verified=false;render();return}
    case 'bdu':{const c=ui.blend.compounds[+d.i],cu=normUnit(c.doseUnit);if(cu===d.v)return;c.dose=d.v==='mg'?+(c.dose/1000).toFixed(3):+(c.dose*1000).toFixed(0);c.doseUnit=d.v;ui.recon.verified=false;render();return}
    case 'btarget':ui.blend.target=+d.i;ui.recon.verified=false;render();return;
    case 'brm':{const B=ui.blend;B.compounds.splice(+d.i,1);if(B.target>=B.compounds.length)B.target=0;ui.recon.verified=false;render();return}
    case 'badd':ui.blend.compounds.push({name:'',amt:5,unit:'mg',dose:250,doseUnit:'mcg',bac:2});ui.recon.verified=false;render();return;
    case 'bbacstep':ui.blend.bac=Math.max(0.25,+(ui.blend.bac+ +d.v).toFixed(2));ui.recon.verified=false;render();return;

    /* hydration */
    case 'water':S.hyd.log.push({oz:+d.oz,t:fmtTime(new Date())});save();render();toast(`+${flTxt(+d.oz)}`);return;
    case 'waterc':openSheet({type:'water'});return;
    case 'savewater':{const v=+val('f_oz');if(!(v>0)){toast('Enter an amount');return}const oz=metric()?+(v/OZ_ML).toFixed(1):v;if(oz>200){toast('That’s more than 200 oz at once');return}S.hyd.log.push({oz,t:fmtTime(new Date())});save();closeSheet();render();toast(`+${flTxt(oz)}`);return}
    case 'waterdel':S.hyd.log.splice(+d.i,1);save();render();return;

    /* training */
    case 'startw':{const n=d.n;S.workout={status:'active',name:n,start:Date.now(),ex:TPL[n].map(x=>mkEx(x))};save();render(true);if(n==='Custom')openSheet({type:'ex'});return}
    case 'setdone':{const s=S.workout.ex[+d.ei].sets[+d.si];s.d=!s.d;save();render();return}
    case 'addset':{const e2=S.workout.ex[+d.ei],l=e2.sets[e2.sets.length-1];e2.sets.push({w:l?l.w:0,r:l?l.r:10,d:false});save();render();return}
    case 'rmex':S.workout.ex.splice(+d.ei,1);save();render();return;
    case 'addex':openSheet({type:'ex'});return;
    case 'addexn':S.workout.ex.push(mkEx(d.n));save();closeSheet();render();return;
    case 'addexc':{const n=val('f_ex');if(!n){toast('Type a name');return}S.workout.ex.push(mkEx(n));save();closeSheet();render();return}
    case 'finishw':{const w=S.workout;if(!setCount(w)){toast('Complete at least one set first');return}
      w.ex=w.ex.map(e2=>({...e2,sets:e2.sets.filter(s=>s.d)})).filter(e2=>e2.sets.length);
      w.mins=Math.max(1,Math.round((Date.now()-w.start)/60000));w.status='done';
      S.workoutHistory.push({id:'wh'+Date.now(),date:todayKey(),name:w.name,mins:w.mins,ex:w.ex.map(e=>({name:e.name,sets:e.sets.map(s=>({w:s.w,r:s.r}))}))});
      save();render(true);toast('Workout saved');return}
    case 'discardw':S.workout={status:'none'};save();render(true);return;
    case 'wdet':ui.wdet=!ui.wdet;render();return;
    case 'neww':S.workout={status:'none'};ui.wdet=false;save();render(true);return;
    case 'ctype':ui.cardio=cardioDefault(d.v,ui.cardio.mins);render();return;
    case 'cmin':{const m=Math.max(5,ui.cardio.mins+ +d.v);ui.cardio=cardioDefault(ui.cardio.type,m);render();return}
    case 'cmi':ui.cardio.mi=Math.max(0,+(ui.cardio.mi+ +d.v).toFixed(1));render();return;
    case 'clog':{const c=ui.cardio;S.cardio.push({type:c.type,mins:c.mins,mi:c.mi,cal:Math.round(c.mins*CARDIO[c.type].cpm)});ui.cardio=cardioDefault(c.type,30);save();render();toast('Cardio logged');return}
    case 'cdel':S.cardio.splice(+d.i,1);save();render();return;
    case 'steps':S.steps.count+=+d.n;save();render();return;
    case 'stepsc':openSheet({type:'steps'});return;
    case 'mantoggle':{const k=d.k,st=stats();
      if(st.auto[k]&&!S.manual[k]){toast('Already complete from your logs');return}
      if(S.manual[k])delete S.manual[k];else S.manual[k]=true;
      save();render();toast(S.manual[k]?'Marked complete':'Completion cleared');return}
    case 'histtog':ui.histOpen=ui.histOpen===d.id?null:d.id;render();return;
    case 'savesteps':{const v=Math.round(+val('f_steps'));if(!(v>=0)){toast('Enter a number');return}S.steps.count=v;save();closeSheet();render();return}

    /* nutrition */
    case 'fooduse':{const fs=foodState(),q=(val('f_food')||'').trim();if(!q){toast('Type a food to search');return}
      const top=(fs&&fs.res&&fs.res.query===q&&fs.res.foods[0])||searchLocalFoods(q,FOODDB)[0];
      if(!top){toast('No match — enter macros manually');return}
      selectFood(top);toast(`Filled from ${top.name}`);return}
    case 'foodpick':{const fs=foodState();const x=fs&&fs.res&&fs.res.foods[+d.i];if(x)selectFood(x);return}
    case 'foodmult':{const fs=foodState();if(!fs||!fs.sel)return;fs.mult=+d.v;applyFoodSel();foodRefresh();return}
    case 'foodclear':{const fs=foodState();if(!fs)return;fs.sel=null;foodRefresh();return}
    case 'bcopen':{const fs=foodState();if(!fs)return;fs.bc.open=!fs.bc.open;fs.bc.canScan=canScanBarcodes();fs.bc.msg='';if(!fs.bc.open)stopScan();foodRefresh();return}
    case 'bcclose':{const fs=foodState();if(!fs)return;stopScan();fs.bc.open=false;foodRefresh();return}
    case 'bcscan':{const fs=foodState();if(!fs)return;if(fs.bc.scanning){stopScan();fs.bc.msg='';foodRefresh()}else startScan();return}
    case 'bclookup':{const fs=foodState();if(!fs)return;stopScan();doBarcode(val('f_bc'));return}
    case 'addmeal':openSheet({type:'meal'});return;
    case 'editmeal':openSheet({type:'meal',id:d.id});return;
    case 'savemeal':{const n=val('f_name')||'Meal '+(S.meals.length+1),o={name:n,cal:+val('f_cal')||0,p:+val('f_p')||0,c:+val('f_c')||0,f:+val('f_f')||0};
      if(d.id){Object.assign(S.meals.find(m=>m.id===d.id),o)}else S.meals.push({id:'m'+Date.now(),...o,t:fmtTime(new Date()),eaten:true,col:S.meals.length});
      save();closeSheet();render();toast('Meal saved');return}
    case 'delmeal':S.meals=S.meals.filter(m=>m.id!==d.id);save();closeSheet();render();return;
    case 'mealchk':{const m=S.meals.find(x=>x.id===d.id);m.eaten=!m.eaten;save();render();return}
    case 'quick':{const q=LIB[+d.i];S.meals.push({id:'m'+Date.now(),...q,t:fmtTime(new Date()),eaten:true,col:S.meals.length});save();render();toast(`${q.name} added`);return}
    case 'goal':{const g=S.goals;g[d.k]=Math.max(0,g[d.k]+ +d.v);S.profile.targets[d.k]=g[d.k];save();render();return}

    /* progress */
    case 'metric':ui.metric=d.v;render();return;
    case 'range':ui.range=+d.v;render();return;
    case 'checkin':openSheet({type:'checkin'});return;
    case 'savecheck':{const tk=todayKey(),put=(k,v)=>{if(!(v>0))return false;const a=S.metrics[k],x=a.find(y=>y.d===tk);x?x.v=v:a.push({d:tk,v});return true};
      const wIn=+val('f_w');const any=[put('weight',metric()&&wIn>0?+(wIn/LB_KG).toFixed(1):wIn),put('bf',+val('f_bf')),put('sleep',+val('f_sl'))].some(Boolean);
      if(!any){toast('Enter at least one value');return}save();closeSheet();render();toast('Check-in saved');return}
  }
}
function mkEx(n){const w=DEFW[n]||50;return {name:n,sets:[{w,r:10,d:false},{w,r:10,d:false},{w,r:10,d:false}]}}
function chg(c,el){
  const d=el.dataset;
  if(c==='foodserv'){const fs=foodState();if(fs&&fs.sel){fs.si=+el.value||0;applyFoodSel();foodRefresh()}return}
  if(c==='foodmultc'){const fs=foodState(),v=parseFloat(el.value);if(!fs||!fs.sel)return;if(!(v>=0.1&&v<=20)){toast('Use an amount from 0.1 to 20');return}fs.mult=v;applyFoodSel();foodRefresh();return}
  if(c==='labfile'){const f=el.files&&el.files[0];if(f)addLabFile(f);try{el.value=''}catch(e){}return}
  if(c==='labmarker'){ui.lab.marker=el.value;render();return}
  if(c==='bname'){ui.blend.compounds[+d.i].name=el.value.trim();ui.recon.verified=false;render();return}
  const v=parseFloat(el.value);if(isNaN(v))return;
  if(c==='bnum'){ui.blend.compounds[+d.i][d.k]=Math.max(0,v);ui.recon.verified=false;render();return}
  if(!S.workout.ex)return;
  const s=S.workout.ex[+d.ei].sets[+d.si];
  if(c==='setw')s.w=v;if(c==='setr')s.r=Math.round(v);
  save();render();
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&$('#phone').contains(el))act(el.dataset.a,el,e)});
document.addEventListener('change',e=>{const el=e.target.closest('[data-c]');if(el)chg(el.dataset.c,el)});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='f_food')foodTyped(t.value)});
setInterval(()=>{const t=document.getElementById('wtimer');if(t&&S.workout.status==='active')t.textContent=clock(Date.now()-S.workout.start)},1000);

/* ---------- boot ---------- */
$('#splashLogo').innerHTML=badge(84);
render(true);
setTimeout(()=>$('#splash').classList.add('out'),2800);
$('#splash').addEventListener('click',()=>$('#splash').classList.add('out'));
