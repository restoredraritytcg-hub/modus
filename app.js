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
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'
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
const KEY='modus-proto-v1';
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
      logs.push({id:'l'+(n++),item:it.id,date:dkey(d),ts:new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m).toISOString(),site:sites[cnt[it.id]++%sites.length],note:''});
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
  return {v:2,day:todayKey(),startDate:dates[15],onboarded:false,manual:{},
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
    metrics:{weight,bf,sleep,steps},
    adh:{workouts:87,cardio:91,nutrition:83,water:76,supplements:89}
  };
}
function load(){try{const r=localStorage.getItem(KEY);if(r){const s=JSON.parse(r);if(s&&s.v===2)return s}}catch(e){}return null}
let S=load()||seed();
if(S.onboarded===undefined)S.onboarded=true; // returning users with pre-onboarding saves skip straight in
if(!S.workoutHistory)S.workoutHistory=[];
if(!S.manual)S.manual={};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function rollover(){
  const tk=todayKey();if(S.day===tk)return;
  S.metrics.steps.push({d:S.day,v:S.steps.count});
  S.day=tk;S.hyd.log=[];S.meals=[];S.supps.forEach(s=>s.done=false);
  S.workout={status:'none'};S.cardio=[];S.steps.count=0;S.manual={};save();
}
rollover();

/* ---------- derived ---------- */
const dueToday=it=>it.days.includes(new Date().getDay());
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
const suggestSite=it=>{const s=SITES[it.kind],l=lastSite(it.id);return l&&s.includes(l)?s[(s.indexOf(l)+1)%s.length]:s[0]};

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
      if(!it.days.includes(d.getDay()))return;
      if(o===0&&logsToday(it.id).length)return;
      const [h,m]=it.time.split(':').map(Number),t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m);
      if(!best||t<best.t)best={it,t,o};
    });
  }
  return best;
}
const dayWord=o=>o===0?'Today':o===1?'Tomorrow':DAYS[(new Date().getDay()+o)%7];

/* ---------- ui state ---------- */
const now0=new Date();
const ui={tab:'today',view:null,sub:{protocol:'schedule',training:'workout',nutrition:'track',progress:'overview'},
  cal:{y:now0.getFullYear(),m:now0.getMonth()},calSel:todayKey(),cardio:null,wdet:false,metric:'weight',range:14,sheet:null,pick:{},resetArm:false,
  recon:{vial:5,vu:'mg',bac:2,dose:250,du:'mcg',cap:1},
  ob:{step:0,kind:'peptide',days:[0,1,2,3,4,5,6],items:[],goals:null},histOpen:null};
function cardioDefault(type,mins){const c=CARDIO[type];return {type,mins,mi:+(mins*c.mph/60).toFixed(1)}}
ui.cardio=cardioDefault('Incline walk',30);

/* ---------- peptide reconstitution calculator ---------- */
function parseDose(str){
  const m=/([\d.]+)\s*(mg|mcg|iu)/i.exec(str||'');
  return m?{v:+m[1],u:m[2].toLowerCase()}:null;
}
function reconCalc(){
  const r=ui.recon;
  const vialMcg=r.vu==='mg'?r.vial*1000:r.vial;
  const bac=Math.max(0,r.bac);
  const conc=bac>0?vialMcg/bac:0;                       // mcg per mL
  const doseMcg=r.du==='mg'?r.dose*1000:r.dose;
  const volMl=conc>0?doseMcg/conc:0;
  const units=volMl*100;                                 // U-100 insulin syringe scale
  const capUnits=r.cap*100;
  const over=bac>0&&units>capUnits;
  const peptideItems=S.items.filter(it=>/mg|mcg/i.test(it.dose));
  const unitChip=(g,v,cur,l)=>`<button class="chip ${v===cur?'on':''}" data-a="rset" data-g="${g}" data-v="${v}">${l}</button>`;
  return `<p class="mut" style="margin:0 2px 14px">Work out how much to draw when reconstituting a peptide with bacteriostatic water. For reference only — double-check against your prescriber or pharmacist before drawing a dose.</p>
  ${peptideItems.length?`<div class="cap">Fill dose from protocol</div><div class="chips" style="margin:8px 0 16px">${peptideItems.map(it=>`<button class="chip" data-a="rfill" data-id="${it.id}">${it.name.split(' (')[0]}<small>${it.dose}</small></button>`).join('')}</div>`:''}

  <div class="cap">Vial amount</div>
  <div class="chips" style="margin:8px 0 8px">${unitChip('vu','mg',r.vu,'mg')}${unitChip('vu','mcg',r.vu,'mcg')}</div>
  <div class="card stepper" style="margin-bottom:16px"><button class="sb" data-a="rstep" data-k="vial" data-v="${r.vu==='mg'?-0.5:-100}" aria-label="Less vial amount">−</button><div class="sv">${r.vial}<small>${r.vu}</small></div><button class="sb" data-a="rstep" data-k="vial" data-v="${r.vu==='mg'?0.5:100}" aria-label="More vial amount">+</button></div>

  <div class="cap">Bacteriostatic water added</div>
  <div class="card stepper" style="margin-bottom:16px"><button class="sb" data-a="rstep" data-k="bac" data-v="-0.25" aria-label="Less water">−</button><div class="sv">${r.bac.toFixed(2)}<small>mL</small></div><button class="sb" data-a="rstep" data-k="bac" data-v="0.25" aria-label="More water">+</button></div>

  <div class="cap">Desired dose</div>
  <div class="chips" style="margin:8px 0 8px">${unitChip('du','mcg',r.du,'mcg')}${unitChip('du','mg',r.du,'mg')}</div>
  <div class="card stepper" style="margin-bottom:16px"><button class="sb" data-a="rstep" data-k="dose" data-v="${r.du==='mg'?-0.25:-25}" aria-label="Lower dose">−</button><div class="sv">${r.dose}<small>${r.du}</small></div><button class="sb" data-a="rstep" data-k="dose" data-v="${r.du==='mg'?0.25:25}" aria-label="Raise dose">+</button></div>

  <div class="cap">Syringe size (U-100 scale)</div>
  <div class="chips" style="margin:8px 0 16px">${[[0.3,'0.3 mL · 30u'],[0.5,'0.5 mL · 50u'],[1,'1 mL · 100u']].map(([v,l])=>`<button class="chip ${v===r.cap?'on':''}" data-a="rcap" data-v="${v}">${l}</button>`).join('')}</div>

  <div class="card hud" style="padding:16px;border-color:${over?'#3c2628':'var(--line)'}">
    <div class="kv"><span>Concentration</span><span class="num">${conc?conc.toFixed(1):'—'} mcg/mL</span></div>
    <div class="kv"><span>Volume to draw</span><span class="num">${volMl?volMl.toFixed(3):'—'} mL</span></div>
    <div class="kv" style="align-items:center;padding-top:10px;border-top:1px solid var(--line);margin-top:4px">
      <span style="font-size:15px;color:var(--text)">Draw to</span>
      <span class="num" style="font-size:30px;color:${over?'#c1666b':'var(--red)'}">${units?units.toFixed(1):'—'}<small style="font-size:14px;color:var(--mut)"> units</small></span>
    </div>
    ${over?`<div class="rs" style="color:#c1666b;margin-top:6px">That's more than your ${r.cap} mL syringe holds (${capUnits}u max). Use a larger syringe, a more concentrated mix, or split the dose.</div>`:''}
  </div>`;
}

/* ---------- screens ---------- */
function hdr(title,o={}){return `<div class="hdr">${o.back?`<button class="ib" data-a="back" aria-label="Back">${ic('back')}</button>`:'<span></span>'}<h2>${title}</h2><div class="hr">${o.right||''}</div></div>`}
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
    head:`<div class="topbar"><button class="ib" data-a="menu" aria-label="Menu">${ic('menu')}</button><span class="lg">${logo(26)}</span><div class="hr"><button class="ib" data-a="goto" data-tab="protocol" data-sub="calendar" aria-label="Calendar">${ic('cal')}</button></div></div>`,
    body:`<div class="hero"><div><div class="d">${ds}</div><h1>TODAY</h1><div style="margin-top:8px;font:500 14px var(--body);letter-spacing:.02em;color:var(--mut)">Dial in your day.</div></div>${ring(st.pct/100,84,7,'var(--red)',`<div class="num" style="font-size:26px;line-height:1">${st.pct}%</div><div class="cap" style="font-size:8px;letter-spacing:.12em;margin-top:2px">complete</div>`)}</div>
    ${tRow('syringe','Hormones &amp; peptides',st.due?`${st.hd} of ${st.due} completed`:'Nothing scheduled today',{k:'horm',tab:'protocol',sub:'schedule',chk:st.done.horm})}
    ${tRow('dumbbell','Training',wsub,{k:'train',tab:'training',sub:'workout',chk:st.done.train})}
    ${tRow('pulse','Cardio',cm?`${cm} min • ${cmi.toFixed(1)} mi`:'Not logged',{k:'cardio',tab:'training',sub:'cardio',chk:st.done.cardio})}
    ${tRow('utensils','Nutrition',`${fmt(tot('cal'))} / ${fmt(S.goals.cal)} cal`,{k:'nut',tab:'nutrition',sub:'track',bar:Math.min(1,tot('cal')/S.goals.cal),color:'var(--green)',chk:st.done.nut})}
    ${tRow('drop','Hydration',`${water()} / ${S.hyd.goal} oz`,{k:'hyd',tab:'today',view:'hydration',bar:Math.min(1,water()/S.hyd.goal),color:'var(--blue)',chk:st.done.hyd})}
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
      <div style="flex:1"><div class="num" style="font-size:44px;line-height:1">${oz}<span class="mut" style="font-size:22px"> / ${S.hyd.goal} oz</span></div><div class="bar" style="height:5px"><i style="width:${p*100}%;background:var(--blue)"></i></div><div class="rs">${left?`${left} oz to go`:'Goal reached'}</div></div></div>
    <div class="grid3 qa"><button data-a="water" data-oz="8">+ 8 oz</button><button data-a="water" data-oz="16">+ 16 oz</button><button data-a="water" data-oz="24">+ 24 oz</button></div>
    <button class="btn" style="margin-top:12px" data-a="waterc">Log custom amount</button>
    <div class="cap sec">Today</div>
    <div class="card">${S.hyd.log.length?S.hyd.log.map((l,i)=>`<div class="hrow" style="align-items:center"><span>${l.t}</span><span class="num" style="font-size:19px;flex:1;text-align:right;padding-right:10px">${l.oz} oz</span><button class="ib" style="width:30px;height:30px;color:var(--mut)" data-a="waterdel" data-i="${i}" aria-label="Remove">${ic('x',16)}</button></div>`).join(''):'<div class="hrow mut">Nothing logged yet. Tap an amount above.</div>'}</div>`};
},

protocol(){
  const sub=ui.sub.protocol;
  const right=sub==='schedule'?`<button class="ib" data-a="addcomp" aria-label="Add">${ic('plus')}</button>`:'';
  const head=hdr('Protocol',{right})+segs([['schedule','Schedule'],['supps','Supplements'],['calc','Calculator'],['history','History'],['calendar','Calendar']]);
  let body='';
  if(sub==='schedule'){
    const nx=nextDose();
    body=S.items.map(it=>{
      const done=logsToday(it.id).length>0,isDue=dueToday(it);
      let nd='';if(!isDue&&!done){for(let o=1;o<=7;o++){if(it.days.includes((new Date().getDay()+o)%7)){nd=dayWord(o);break}}}
      const sub2=`${esc(it.dose)} · ${daysLabel(it.days)} · ${slot(it)}${nd?` · next ${nd}`:''}`;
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
  if(sub==='history'){
    const ls=[...S.logs].sort((a,b)=>a.ts<b.ts?1:-1).slice(0,40);
    const byDay={};ls.forEach(l=>(byDay[l.date]=byDay[l.date]||[]).push(l));
    body=Object.keys(byDay).map(k=>{const d=new Date(k+'T12:00:00');return `<div class="cap sec" style="margin-top:6px">${k===todayKey()?'Today':d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</div><div class="card" style="margin-bottom:6px">${byDay[k].map(l=>{const it=item(l.item);return it?`<div class="hrow"><div><div class="rn2">${esc(it.name)}</div><div class="rs">${esc(it.dose)}${l.site?' · '+l.site:''}</div></div><div class="rs">${fmtTime(l.ts)}</div></div>`:''}).join('')}</div>`}).join('')||'<p class="mut">No doses logged yet.</p>';
  }
  if(sub==='calendar'){
    const {y,m}=ui.cal,first=new Date(y,m,1),n=new Date(y,m+1,0).getDate(),tk=todayKey();
    let cells=DAYS.map(d=>`<div class="dw" style="text-align:center">${d[0]}</div>`).join('');
    for(let i=0;i<first.getDay();i++)cells+='<div></div>';
    for(let d=1;d<=n;d++){
      const dt=new Date(y,m,d),k=dkey(dt),sch=S.items.filter(it=>it.days.includes(dt.getDay()));
      const dots=sch.map(it=>{const lg=logsOn(it.id,k).length;return lg?'<i class="g"></i>':(k<tk&&k>=S.startDate)?'<i class="m"></i>':'<i></i>'}).join('');
      cells+=`<button class="cd ${k===tk?'today':''} ${k===ui.calSel?'sel':''}" data-a="calsel" data-k="${k}"><span>${d}</span><span class="dots">${dots}</span></button>`;
    }
    const sd=new Date(ui.calSel+'T12:00:00'),sch=S.items.filter(it=>it.days.includes(sd.getDay()));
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
  const head=hdr('Progress')+segs([['overview','Overview'],['trends','Trends'],['history','History']]);
  const M=S.metrics,full=k=>k==='steps'?[...M.steps,{d:todayKey(),v:S.steps.count}]:M[k];
  const last=k=>{const a=full(k);return a[a.length-1].v},dlt=k=>{const a=full(k);return a[a.length-1].v-a[a.length-8].v};
  let body='';
  if(sub==='overview'){
    const dl=(k,txt,goodDir)=>{const d=dlt(k),good=goodDir==='down'?d<=0:d>=0;return `<div class="delta ${good?'good':'bad'}">${d<0?'↓':'↑'} ${txt(Math.abs(d))} (7d)</div>`};
    let sc=0,sd=0;for(let o=0;o<7;o++){const d=new Date();d.setDate(d.getDate()-o);S.items.forEach(it=>{if(it.days.includes(d.getDay())){sc++;if(logsOn(it.id,dkey(d)).length)sd++}})}
    const A=[['Hormones / Peptides',Math.round(sd/sc*100)],['Workouts',S.adh.workouts],['Cardio',S.adh.cardio],['Nutrition',S.adh.nutrition],['Water',S.adh.water],['Supplements',S.adh.supplements]];
    body=`<div class="grid2">
    <div class="card stat"><div class="cap">Weight</div><div class="v">${last('weight').toFixed(1)}<small>lb</small></div>${dl('weight',x=>x.toFixed(1)+' lb','down')}</div>
    <div class="card stat"><div class="cap">Body fat</div><div class="v">${last('bf').toFixed(1)}<small>%</small></div>${dl('bf',x=>x.toFixed(1)+'%','down')}</div>
    <div class="card stat"><div class="cap">Sleep</div><div class="v" style="font-size:26px">${hm(last('sleep'))}</div>${dl('sleep',x=>hm(x),'up')}</div>
    <div class="card stat"><div class="cap">Steps</div><div class="v">${fmt(last('steps'))}</div>${dl('steps',x=>fmt(x),'up')}</div></div>
    <div class="cap sec">Weekly adherence</div><div class="card" style="padding:4px 14px">${A.map(([l,v])=>`<div class="adh"><span>${l}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join('')}</div>
    <button class="btn primary" style="margin-top:14px" data-a="checkin">Log check-in</button>`;
  }
  if(sub==='trends'){
    const cfg=METRICS[ui.metric],arr=full(ui.metric).slice(-ui.range),vals=arr.map(x=>x.v);
    const mn=Math.min(...vals),mx=Math.max(...vals),pd=(mx-mn)*.15||1,lo=mn-pd,hi=mx+pd,W=340,H=170,px=8,py=14;
    const X=i=>px+(W-2*px)*i/Math.max(1,vals.length-1),Y=v=>py+(H-2*py)*(1-(v-lo)/(hi-lo));
    const pts=vals.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`),area=`M${X(0)},${H-py} L${pts.join(' L')} L${X(vals.length-1)},${H-py}Z`;
    const f=v=>ui.metric==='sleep'?hm(v):ui.metric==='steps'?fmt(v):v.toFixed(cfg.dec)+(cfg.unit?' '+cfg.unit:'');
    body=`<div class="chips" style="margin-bottom:10px">${Object.keys(METRICS).map(k=>`<button class="chip ${k===ui.metric?'on':''}" data-a="metric" data-v="${k}">${METRICS[k].label}</button>`).join('')}</div>
    <div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;align-items:baseline"><div class="num" style="font-size:32px">${f(vals[vals.length-1])}</div><div class="rs">${ui.range} days</div></div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;margin-top:8px" role="img" aria-label="${cfg.label} trend"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f969a" stop-opacity=".28"/><stop offset="1" stop-color="#8f969a" stop-opacity="0"/></linearGradient></defs>
    ${[0,1,2].map(i=>`<line x1="${px}" x2="${W-px}" y1="${py+(H-2*py)*i/2}" y2="${py+(H-2*py)*i/2}" stroke="#2b2d2e"/>`).join('')}
    <path d="${area}" fill="url(#ag)"/><polyline points="${pts.join(' ')}" fill="none" stroke="#8f969a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(vals.length-1)}" cy="${Y(vals[vals.length-1])}" r="4.5" fill="#8f969a" stroke="#0a0b0b" stroke-width="2"/></svg>
    <div style="display:flex;justify-content:space-between;margin-top:6px" class="rs"><span>Low ${f(mn)}</span><span>High ${f(mx)}</span></div></div>
    <div class="chips" style="margin-top:12px">${[7,14,30].map(r=>`<button class="chip ${r===ui.range?'on':''}" data-a="range" data-v="${r}">${r}D</button>`).join('')}</div>`;
  }
  if(sub==='history'){
    const by=k=>Object.fromEntries(M[k].map(x=>[x.d,x.v]));const b=by('bf'),s=by('sleep');
    body=`<div class="card">${[...M.weight].reverse().slice(0,14).map(x=>{const d=new Date(x.d+'T12:00:00');return `<div class="hrow"><div><div class="rn2">${x.v.toFixed(1)} lb${b[x.d]!=null?` · ${b[x.d].toFixed(1)}%`:''}</div><div class="rs">${s[x.d]!=null?'Sleep '+hm(s[x.d]):'No sleep logged'}</div></div><div class="rs">${x.d===todayKey()?'Today':d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</div></div>`}).join('')}</div>`;
  }
  return {head,body};
}};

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
    <div style="margin-top:12px">${fld('f_ob_steps','Steps goal',S.steps.goal,'number')}</div>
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
    </div>
    ${ob.items.length?`<div class="card">${ob.items.map(it=>`<div class="hrow"><div><div class="rn2">${esc(it.name)}</div><div class="rs">${esc(it.dose)} · ${daysLabel(it.days)}</div></div></div>`).join('')}</div>`:''}
    <button class="btn primary" style="margin-top:18px" data-a="obfinish">Enter Modus</button>`;
  }
  return {head,body};
}

/* ---------- render ---------- */
const TABS=[['today','Today','home'],['protocol','Protocol','syringe'],['training','Training','dumbbell'],['nutrition','Nutrition','utensils'],['progress','Progress','chart']];
function render(reset){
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
  $('#tabs').innerHTML=TABS.map(([k,l,i])=>`<button class="${k===ui.tab?'on':''}" data-a="tab" data-t="${k}" aria-label="${l}">${ic(i,24,1.7)}<span>${l}</span></button>`).join('');
  sheetView();
}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),1900)}

/* ---------- sheets ---------- */
function openSheet(o){ui.sheet=o;ui.pick={};if(o.init)o.init();sheetView()}
function closeSheet(){ui.sheet=null;sheetView()}
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const fld=(id,label,v='',type='text',extra='')=>`<div class="lbl">${label}</div><input class="inp" id="${id}" type="${type}" value="${esc(v)}" ${type==='number'?'inputmode="decimal" step="any"':''} ${extra}>`;
const chipsHtml=(g,opts,sel)=>`<div class="chips">${opts.map(o=>`<button class="chip ${o.v===sel?'on':''}" data-a="pick" data-g="${g}" data-v="${esc(o.v)}">${esc(o.l)}${o.s?`<small>${o.s}</small>`:''}</button>`).join('')}</div>`;

function sheetView(){
  const el=$('#sheet'),sh=ui.sheet;
  if(!sh){el.hidden=true;el.innerHTML='';return}
  el.hidden=false;let t='',sub='',b='',f='';
  switch(sh.type){
    case 'dose':{
      const it=item(sh.id),lg=logsToday(sh.id)[0];t=it.name;
      if(lg){sub=`Logged at ${fmtTime(lg.ts)}${lg.site?' · '+lg.site:''}`;b=`<div class="lbl">Dose</div><div class="rn2">${esc(it.dose)}</div>${lg.note?`<div class="lbl">Note</div><div>${esc(lg.note)}</div>`:''}`;f=`<button class="btn danger" data-a="undodose" data-id="${it.id}">Undo this log</button><button class="btn ghost" data-a="closesheet" data-force="1">Close</button>`}
      else{const sg=suggestSite(it);ui.pick.site=ui.pick.site||sg;sub='Log this dose. Site rotation is suggested from your last entry.';
        b=fld('f_dose','Dose',it.dose)+`<div class="lbl">Injection site</div>`+chipsHtml('site',SITES[it.kind].map(s=>({v:s,l:s,s:s===sg?'next':''})),ui.pick.site)+fld('f_note','Note (optional)','','text','placeholder="How did it go?"');
        f=`<button class="btn primary" data-a="savedose" data-id="${it.id}">Log dose</button>`}
      break}
    case 'comp':{t='Add to protocol';sub='Hormone or peptide, with its schedule.';ui.pick.kind=ui.pick.kind||'peptide';ui.pick.days=ui.pick.days||[0,1,2,3,4,5,6];
      b=fld('f_name','Name','','text','placeholder="e.g. Ipamorelin"')+fld('f_dose','Dose','','text','placeholder="e.g. 200 mcg"')+`<div class="lbl">Type</div>`+chipsHtml('kind',[{v:'hormone',l:'Hormone'},{v:'peptide',l:'Peptide'}],ui.pick.kind)+`<div class="lbl">Days</div><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button class="chip ${ui.pick.days.includes(d)?'on':''}" data-a="pickday" data-v="${d}">${DAYS[d]}</button>`).join('')}</div>`+fld('f_time','Time','08:00','time');
      f=`<button class="btn primary" data-a="savecomp">Add to protocol</button>`;break}
    case 'supp':{t='Add supplement';sub='It shows up in today’s checklist.';ui.pick.slot=ui.pick.slot||'Morning';
      b=fld('f_name','Name','','text','placeholder="e.g. Creatine"')+fld('f_dose','Amount','','text','placeholder="e.g. 5 g"')+`<div class="lbl">When</div>`+chipsHtml('slot',[{v:'Morning',l:'Morning'},{v:'Evening',l:'Evening'}],ui.pick.slot);
      f=`<button class="btn primary" data-a="savesupp">Add supplement</button>`;break}
    case 'meal':{const m=sh.id?S.meals.find(x=>x.id===sh.id):null;t=m?'Edit meal':'Add meal';sub=m?'':'Log what you ate, or search the built-in food reference to fill it in.';
      b=(m?'':`<div class="lbl">Search food reference</div><input class="inp" id="f_food" list="fooddb-list" placeholder="e.g. chicken breast"><datalist id="fooddb-list">${FOODDB.map(x=>`<option value="${esc(x.name)}">`).join('')}</datalist><button class="btn ghost" style="margin-top:8px" data-a="fooduse">${ic('swap',16)} Use match — fills fields below</button><div class="rs" style="margin:6px 2px 0">Built-in reference of common foods, not a live database.</div>`)+
      fld('f_name','Name',m?m.name:'','text','placeholder="e.g. Chicken & rice"')+`<div class="grid2">${fld('f_cal','Calories',m?m.cal:'','number')}${fld('f_p','Protein (g)',m?m.p:'','number')}${fld('f_c','Carbs (g)',m?m.c:'','number')}${fld('f_f','Fat (g)',m?m.f:'','number')}</div>`;
      f=`<button class="btn primary" data-a="savemeal" data-id="${m?m.id:''}">${m?'Save changes':'Add meal'}</button>${m?`<button class="btn danger" data-a="delmeal" data-id="${m.id}">Delete meal</button>`:''}`;break}
    case 'water':t='Custom amount';b=fld('f_oz','Ounces','','number','placeholder="e.g. 12"');f=`<button class="btn primary" data-a="savewater">Add water</button>`;break;
    case 'steps':t='Set steps';b=fld('f_steps','Steps today',S.steps.count,'number');f=`<button class="btn primary" data-a="savesteps">Save steps</button>`;break;
    case 'checkin':t='Check-in';sub='Fill in what you have. Blank fields stay as they are.';b=`<div class="grid2">${fld('f_w','Weight (lb)','','number')}${fld('f_bf','Body fat (%)','','number')}</div>${fld('f_sl','Sleep last night (hours)','','number','placeholder="e.g. 7.5"')}`;f=`<button class="btn primary" data-a="savecheck">Save check-in</button>`;break;
    case 'ex':t='Add exercise';b=`<div class="chips" style="margin-top:12px">${Object.keys(DEFW).map(n=>`<button class="chip" data-a="addexn" data-n="${n}">${n}</button>`).join('')}</div>`+fld('f_ex','Or type your own','','text','placeholder="Exercise name"');f=`<button class="btn" data-a="addexc">Add custom exercise</button>`;break;
    case 'menu':t='Modus';sub='Interactive prototype. Everything here is sample data saved on this device only, and none of it is medical advice.';
      b=`<div class="lbl">What’s in it</div><p style="color:var(--text)">Doses with site rotation and a calendar, supplements, training and cardio logs, nutrition and hydration tracking, and progress trends. Today’s score rolls all six up.</p>`;
      f=`<button class="btn" data-a="reonboard">${ic('syringe',18)} Redo compound &amp; goal setup</button><button class="btn ${ui.resetArm?'primary':'danger'}" data-a="reset">${ui.resetArm?'Tap again to reset everything':'Reset demo data'}</button>`;break;
  }
  el.innerHTML=`<div class="scrim" data-a="closesheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="grab"></div><h3>${esc(t)}</h3>${sub?`<p>${sub}</p>`:''}${b}<div class="sfoot">${f}</div></div></div>`;
}

/* ---------- actions ---------- */
function go(tab,sub,view){ui.tab=tab;ui.view=view||null;if(sub)ui.sub[tab]=sub;render(true)}
function act(a,el,e){
  const d=el.dataset;
  switch(a){
    case 'tab':go(d.t);return;
    case 'seg':ui.sub[ui.tab]=d.v;render(true);return;
    case 'goto':go(d.tab,d.sub,d.view);return;
    case 'back':ui.view=null;render(true);return;
    case 'menu':ui.resetArm=false;openSheet({type:'menu'});return;
    case 'reset':if(!ui.resetArm){ui.resetArm=true;sheetView();return}
      ui.resetArm=false;S=seed();save();closeSheet();go('today');toast('Demo data reset');return;
    case 'closesheet':if(e.target===el||d.force)closeSheet();return;
    case 'pick':ui.pick[d.g]=d.v;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===el));return;
    case 'pickday':{const v=+d.v,a2=ui.pick.days,i=a2.indexOf(v);i>=0?a2.splice(i,1):a2.push(v);el.classList.toggle('on');return}

    /* protocol */
    case 'dose':openSheet({type:'dose',id:d.id});return;
    case 'savedose':{const it=item(d.id);it.dose=val('f_dose')||it.dose;
      S.logs.push({id:'l'+Date.now(),item:it.id,date:todayKey(),ts:new Date().toISOString(),site:ui.pick.site||'',note:val('f_note')});
      save();closeSheet();render();toast(`${it.name.split(' (')[0]} logged`);return}
    case 'undodose':S.logs=S.logs.filter(l=>!(l.item===d.id&&l.date===todayKey()));save();closeSheet();render();toast('Log removed');return;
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
      if(ob.step===2){ob.goals={cal:+val('f_ob_cal')||S.goals.cal,p:+val('f_ob_p')||S.goals.p,c:+val('f_ob_c')||S.goals.c,f:+val('f_ob_f')||S.goals.f,water:+val('f_ob_water')||S.hyd.goal,cardio:+val('f_ob_cardio')||S.cardioGoal,steps:Math.round(+val('f_ob_steps'))||S.steps.goal}}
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
      if(g){S.goals={cal:g.cal,p:g.p,c:g.c,f:g.f};S.hyd.goal=g.water;S.cardioGoal=g.cardio;S.steps.goal=g.steps}
      if(ob.items.length)S.items=ob.items;
      S.onboarded=true;save();render(true);toast('Setup complete — welcome to Modus');return}
    case 'reonboard':{closeSheet();ui.ob={step:0,kind:'peptide',days:[0,1,2,3,4,5,6],items:[],goals:null};S.onboarded=false;save();render(true);return}

    /* peptide calculator */
    case 'rset':{const r=ui.recon,k=d.g,nv=d.v;
      if(k==='vu'&&r.vu!==nv){r.vial=nv==='mcg'?+(r.vial*1000).toFixed(0):+(r.vial/1000).toFixed(3);r.vu=nv}
      if(k==='du'&&r.du!==nv){r.dose=nv==='mg'?+(r.dose/1000).toFixed(3):+(r.dose*1000).toFixed(0);r.du=nv}
      render();return}
    case 'rstep':{const r=ui.recon,k=d.k,v=+d.v;r[k]=Math.max(k==='bac'?0.25:0,+(r[k]+v).toFixed(3));render();return}
    case 'rcap':ui.recon.cap=+d.v;render();return;
    case 'rfill':{const it=item(d.id),p=parseDose(it.dose);if(!p){toast('No numeric dose on this item');return}
      if(p.u==='iu'){toast('IU dosing isn’t supported by this calculator');return}
      ui.recon.du=p.u;ui.recon.dose=p.v;render();toast(`Dose set from ${it.name.split(' (')[0]}`);return}

    /* hydration */
    case 'water':S.hyd.log.push({oz:+d.oz,t:fmtTime(new Date())});save();render();toast(`+${d.oz} oz`);return;
    case 'waterc':openSheet({type:'water'});return;
    case 'savewater':{const v=+val('f_oz');if(!(v>0)){toast('Enter an amount');return}S.hyd.log.push({oz:v,t:fmtTime(new Date())});save();closeSheet();render();toast(`+${v} oz`);return}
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
    case 'fooduse':{const q=(val('f_food')||'').toLowerCase();if(!q){toast('Type a food to search');return}
      let m2=FOODDB.find(x=>x.name.toLowerCase()===q)||FOODDB.find(x=>x.name.toLowerCase().startsWith(q))||FOODDB.find(x=>x.name.toLowerCase().includes(q));
      if(!m2){toast('No match in the food reference — enter macros manually');return}
      document.getElementById('f_name').value=m2.name+' ('+m2.serv+')';
      document.getElementById('f_cal').value=m2.cal;document.getElementById('f_p').value=m2.p;
      document.getElementById('f_c').value=m2.c;document.getElementById('f_f').value=m2.f;
      toast(`Filled from ${m2.name}`);return}
    case 'addmeal':openSheet({type:'meal'});return;
    case 'editmeal':openSheet({type:'meal',id:d.id});return;
    case 'savemeal':{const n=val('f_name')||'Meal '+(S.meals.length+1),o={name:n,cal:+val('f_cal')||0,p:+val('f_p')||0,c:+val('f_c')||0,f:+val('f_f')||0};
      if(d.id){Object.assign(S.meals.find(m=>m.id===d.id),o)}else S.meals.push({id:'m'+Date.now(),...o,t:fmtTime(new Date()),eaten:true,col:S.meals.length});
      save();closeSheet();render();toast('Meal saved');return}
    case 'delmeal':S.meals=S.meals.filter(m=>m.id!==d.id);save();closeSheet();render();return;
    case 'mealchk':{const m=S.meals.find(x=>x.id===d.id);m.eaten=!m.eaten;save();render();return}
    case 'quick':{const q=LIB[+d.i];S.meals.push({id:'m'+Date.now(),...q,t:fmtTime(new Date()),eaten:true,col:S.meals.length});save();render();toast(`${q.name} added`);return}
    case 'goal':{const g=S.goals;g[d.k]=Math.max(0,g[d.k]+ +d.v);save();render();return}

    /* progress */
    case 'metric':ui.metric=d.v;render();return;
    case 'range':ui.range=+d.v;render();return;
    case 'checkin':openSheet({type:'checkin'});return;
    case 'savecheck':{const tk=todayKey(),put=(k,v)=>{if(!(v>0))return false;const a=S.metrics[k],x=a.find(y=>y.d===tk);x?x.v=v:a.push({d:tk,v});return true};
      const any=[put('weight',+val('f_w')),put('bf',+val('f_bf')),put('sleep',+val('f_sl'))].some(Boolean);
      if(!any){toast('Enter at least one value');return}save();closeSheet();render();toast('Check-in saved');return}
  }
}
function mkEx(n){const w=DEFW[n]||50;return {name:n,sets:[{w,r:10,d:false},{w,r:10,d:false},{w,r:10,d:false}]}}
function chg(c,el){
  const d=el.dataset,v=parseFloat(el.value);if(isNaN(v))return;
  const s=S.workout.ex[+d.ei].sets[+d.si];
  if(c==='setw')s.w=v;if(c==='setr')s.r=Math.round(v);
  save();render();
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&$('#phone').contains(el))act(el.dataset.a,el,e)});
document.addEventListener('change',e=>{const el=e.target.closest('[data-c]');if(el)chg(el.dataset.c,el)});
setInterval(()=>{const t=document.getElementById('wtimer');if(t&&S.workout.status==='active')t.textContent=clock(Date.now()-S.workout.start)},1000);

/* ---------- boot ---------- */
$('#splashLogo').innerHTML=badge(84);
render(true);
setTimeout(()=>$('#splash').classList.add('out'),2800);
$('#splash').addEventListener('click',()=>$('#splash').classList.add('out'));
