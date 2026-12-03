/* Modus food API — FatSecret Platform search + barcode lookups, with an offline fallback.
 *
 * Zero-build classic script, loaded before app.js. Pure logic: no DOM access, so the Node test harness can
 * load it. The browser never talks to FatSecret directly (OAuth needs a secret and an allow-listed IP);
 * it calls the small proxy in proxy/ at  <proxyUrl>/api/foods/search | /get | /barcode .
 * With no proxy URL, or when the network fails, everything falls back to the built-in FOODDB.
 */
const FOODAPI_ATTRIBUTION={text:'Powered by fatsecret',url:'https://www.fatsecret.com'};
const FOODAPI_SEARCH_MAX=20;
const FOODAPI_TIMEOUT_MS=8000;

/* ---------- barcodes ---------- */

/* GS1 check: weights 3,1,3,1… counted from the right of the check digit. Valid when the weighted sum % 10 is 0. */
function gtinCheckOk(digits){
  let sum=0;
  for(let i=0;i<digits.length;i++){const d=+digits[digits.length-1-i];sum+=i%2===0?d:d*3}
  return sum%10===0;
}
function gtinCheckDigit(body){ // check digit for a digit string that has none yet
  let sum=0;
  for(let i=0;i<body.length;i++){const d=+body[body.length-1-i];sum+=i%2===0?d*3:d}
  return (10-sum%10)%10;
}
/* UPC-E body (6 digits) + number system (0 or 1) → full 12-digit UPC-A, check digit included. */
function upcEToUpcA(body6,numberSystem){
  const [a,b,c,d,e,f]=body6.split('');
  let m;
  if('012'.includes(f))m=a+b+f+'0000'+c+d+e;
  else if(f==='3')m=a+b+c+'00000'+d+e;
  else if(f==='4')m=a+b+c+d+'00000'+e;
  else m=a+b+c+d+e+'0000'+f;
  const body=String(numberSystem)+m;
  return body+gtinCheckDigit(body);
}

/* Anything a person types or a scanner reads → { ok, gtin13, format, error }.
 * UPC-A (12), EAN-13 (13), EAN-8 (8) and UPC-E (6 or 8) are accepted; the result is a 13-digit GTIN-13, left-padded
 * with zeros, which is what FatSecret's barcode lookup requires. formatHint ('upc_e', 'ean_8', …) comes from a
 * camera scan and settles the rare 8-digit code that is a valid UPC-E and a valid EAN-8 at once. */
function normalizeBarcodeToGtin13(raw,formatHint){
  const digits=String(raw==null?'':raw).replace(/\D/g,'');
  const fail=error=>({ok:false,gtin13:null,format:null,error});
  if(!digits)return fail('Enter the digits printed under the barcode.');
  const hint=String(formatHint||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const done=(upca,format)=>({ok:true,gtin13:upca.padStart(13,'0'),format,error:null});
  switch(digits.length){
    case 12:return gtinCheckOk(digits)?done(digits,'UPC-A'):fail('That UPC-A code has a bad check digit — recheck the numbers.');
    case 13:return gtinCheckOk(digits)?done(digits,'EAN-13'):fail('That EAN-13 code has a bad check digit — recheck the numbers.');
    case 6:return done(upcEToUpcA(digits,0),'UPC-E');
    case 8:{
      const eanOk=gtinCheckOk(digits);
      const ueA=(digits[0]==='0'||digits[0]==='1')?upcEToUpcA(digits.slice(1,7),digits[0]):null;
      const ueOk=!!ueA&&ueA[11]===digits[7]; // the 8th digit must equal the UPC-A check digit
      if(hint==='upce'&&ueOk)return done(ueA,'UPC-E');
      if(hint==='ean8'&&eanOk)return done(digits,'EAN-8');
      if(eanOk)return done(digits,'EAN-8');
      if(ueOk)return done(ueA,'UPC-E');
      return fail('That 8-digit code has a bad check digit — recheck the numbers.');
    }
    default:return fail('Barcodes have 8, 12 or 13 digits (or 6 for a short UPC-E). You entered '+digits.length+'.');
  }
}

/* ---------- parsing FatSecret responses ---------- */

const faNum=v=>{if(v==null||v==='')return null;const n=parseFloat(v);return isFinite(n)?n:null};
const faList=v=>v==null?[]:Array.isArray(v)?v:[v]; // FatSecret returns a bare object when there is exactly one

/* One FatSecret serving → { id, desc, cal, p, c, f, fiber, sodium, metricAmount, metricUnit, isDefault } */
function parseFatSecretServing(s){
  s=s||{};
  const unit=s.metric_serving_unit||null,amt=faNum(s.metric_serving_amount);
  return {
    id:s.serving_id==null?null:String(s.serving_id),
    desc:String(s.serving_description||s.measurement_description||'1 serving').trim(),
    cal:faNum(s.calories),p:faNum(s.protein),c:faNum(s.carbohydrate),f:faNum(s.fat),
    fiber:faNum(s.fiber),sodium:faNum(s.sodium),
    metricAmount:amt,metricUnit:unit,
    isDefault:String(s.is_default)==='1'
  };
}
/* The older foods.search shape carries only a text line: "Per 1 cup - Calories: 132kcal | Fat: 1.82g | Carbs: 29.29g | Protein: 4.96g" */
function parseFatSecretDescription(txt){
  const m=/^Per\s+(.+?)\s+-\s+(.*)$/i.exec(String(txt||'').trim());
  if(!m)return null;
  const g=re=>{const x=re.exec(m[2]);return x?parseFloat(x[1]):null};
  return {id:null,desc:m[1],cal:g(/Calories:\s*([\d.]+)/i),p:g(/Protein:\s*([\d.]+)/i),c:g(/Carbs:\s*([\d.]+)/i),f:g(/Fat:\s*([\d.]+)/i),fiber:null,sodium:null,metricAmount:null,metricUnit:null,isDefault:true};
}

/* One FatSecret food (search result or food.get response body) → normalized food. Accepts a { food:{…} } wrapper too. */
function parseFatSecretFood(food){
  if(food&&food.food&&!food.food_id&&!food.food_name)food=food.food;
  if(!food||typeof food!=='object')return null;
  let list=[];
  const sv=food.servings!==undefined?food.servings:food.serving;
  if(Array.isArray(sv))list=sv;
  else if(sv&&typeof sv==='object')list=sv.serving!==undefined?faList(sv.serving):[sv];
  let servings=list.filter(Boolean).map(parseFatSecretServing);
  if(!servings.length){const d=parseFatSecretDescription(food.food_description);if(d)servings=[d]}
  let di=servings.findIndex(s=>s.isDefault);if(di<0)di=0;
  const type=String(food.food_type||(food.brand_name?'Brand':'Generic'));
  return {
    id:food.food_id==null?null:String(food.food_id),
    name:String(food.food_name||'').trim(),
    brand:String(food.brand_name||'').trim(),
    type:/brand/i.test(type)?'Brand':'Generic',
    url:food.food_url||null,
    servings,defaultServing:di,
    source:'fatsecret'
  };
}

/* foods.search (v1/v3/v4) JSON → { foods, total, page, max, error }.  Also tolerates a bare { food } or { results:{food} }. */
function parseFatSecretSearchResponse(json){
  const out={foods:[],total:0,page:0,max:0,error:null};
  if(!json||typeof json!=='object')return out;
  if(json.error){out.error=typeof json.error==='string'?json.error:(json.error.message||'FatSecret error');return out}
  const root=json.foods_search||json.foods||json;
  const holder=root.results||root;
  const foods=faList(holder.food).map(parseFatSecretFood).filter(f=>f&&f.name);
  out.foods=foods;
  out.total=faNum(root.total_results)??foods.length;
  out.page=faNum(root.page_number)??0;
  out.max=faNum(root.max_results)??foods.length;
  return out;
}

/* ---------- serving math ---------- */

/* Scale one serving by a multiplier. Missing values stay null. Calories round to whole numbers, macros to 0.1 g. */
function scaleServing(s,mult){
  const k=isFinite(+mult)&&+mult>0?+mult:1;
  const r1=v=>v==null?null:Math.round(v*k*10)/10;
  return {cal:s.cal==null?null:Math.round(s.cal*k),p:r1(s.p),c:r1(s.c),f:r1(s.f),fiber:r1(s.fiber),sodium:s.sodium==null?null:Math.round(s.sodium*k)};
}

/* ---------- offline reference ---------- */

function localFoodToFood(x,i){
  return {id:'local:'+i,name:x.name,brand:'',type:'Generic',url:null,
    servings:[{id:null,desc:x.serv||'1 serving',cal:x.cal,p:x.p,c:x.c,f:x.f,fiber:null,sodium:null,metricAmount:null,metricUnit:null,isDefault:true}],
    defaultServing:0,source:'local'};
}
/* Ranks exact > starts-with > word match > contains; every query word must appear. */
function searchLocalFoods(query,foods,limit){
  const q=String(query||'').trim().toLowerCase();
  if(!q)return [];
  const words=q.split(/\s+/);
  const scored=[];
  (foods||[]).forEach((x,i)=>{
    const n=String(x.name||'').toLowerCase();
    if(!words.every(w=>n.includes(w)))return;
    const score=n===q?0:n.startsWith(q)?1:n.split(/[\s,()]+/).includes(q)?2:3;
    scored.push([score,i]);
  });
  scored.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  return scored.slice(0,limit||FOODAPI_SEARCH_MAX).map(([,i])=>localFoodToFood(foods[i],i));
}

/* ---------- proxy calls ---------- */

/* Trim a pasted proxy URL: no whitespace, no trailing slashes, and drop a pasted /api/foods/... tail. */
function normalizeProxyUrl(u){
  return String(u||'').trim().replace(/\/api\/foods(\/.*)?$/i,'').replace(/\/+$/,'');
}
/* '' for an empty value, null when it isn't a usable URL, else the cleaned URL. HTTPS only, except for localhost. */
function validateProxyUrl(u){
  const v=normalizeProxyUrl(u);
  if(!v)return '';
  if(/^https:\/\/[^\s/]+\.[^\s/]+/i.test(v)||/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(v))return /\s/.test(v)?null:v;
  return null;
}

const foodSearchCache=new Map(); // session cache: "proxy|query" → search result
function clearFoodSearchCache(){foodSearchCache.clear()}

async function foodApiGet(url,fetchImpl,timeoutMs){
  const f=fetchImpl||(typeof fetch==='function'?fetch:null);
  if(!f)throw Object.assign(new Error('fetch is not available'),{reason:'network'});
  let ctl=null,timer=null;
  if(typeof AbortController==='function'){ctl=new AbortController();timer=setTimeout(()=>ctl.abort(),timeoutMs||FOODAPI_TIMEOUT_MS)}
  try{
    const res=await f(url,ctl?{signal:ctl.signal,headers:{Accept:'application/json'}}:{headers:{Accept:'application/json'}});
    let body=null;try{body=await res.json()}catch(e){}
    return {status:res.status,ok:!!res.ok,body};
  }finally{if(timer)clearTimeout(timer)}
}

/* Search foods. Live FatSecret results when a proxy URL is set, otherwise (or when the call fails) the built-in list.
 * Never throws. Returns { ok, source:'fatsecret'|'local', fallback, reason, foods, total, query, cached }.
 * reason: 'no-proxy' | 'network' | 'http-<status>' | 'api-error' | null */
async function searchFoods(query,opts){
  opts=opts||{};
  const q=String(query||'').trim();
  const proxy=normalizeProxyUrl(opts.proxyUrl);
  const localList=opts.localFoods||(typeof FOODDB!=='undefined'?FOODDB:[]);
  const local=reason=>({ok:true,source:'local',fallback:true,reason,foods:searchLocalFoods(q,localList),total:null,query:q,cached:false});
  if(!q)return {ok:true,source:proxy?'fatsecret':'local',fallback:!proxy,reason:proxy?null:'no-proxy',foods:[],total:0,query:q,cached:false};
  if(!proxy)return local('no-proxy');
  const key=proxy+'|'+q.toLowerCase();
  if(foodSearchCache.has(key))return {...foodSearchCache.get(key),cached:true};
  try{
    const r=await foodApiGet(proxy+'/api/foods/search?q='+encodeURIComponent(q)+'&page=0&max='+FOODAPI_SEARCH_MAX,opts.fetchImpl,opts.timeoutMs);
    if(!r.ok)return local('http-'+r.status);
    const parsed=parseFatSecretSearchResponse(r.body);
    if(parsed.error)return local('api-error');
    const res={ok:true,source:'fatsecret',fallback:false,reason:null,foods:parsed.foods,total:parsed.total,query:q,cached:false};
    if(foodSearchCache.size>=60)foodSearchCache.delete(foodSearchCache.keys().next().value);
    foodSearchCache.set(key,res);
    return res;
  }catch(e){return local('network')}
}

/* Barcode → { ok, gtin13, format, food, reason, message }.  reason: 'invalid' | 'no-proxy' | 'not-found' | 'no-scope' | 'network' | 'http-<n>' */
async function lookupBarcode(rawCode,opts){
  opts=opts||{};
  const n=normalizeBarcodeToGtin13(rawCode,opts.formatHint);
  if(!n.ok)return {ok:false,gtin13:null,format:null,food:null,reason:'invalid',message:n.error};
  const base={gtin13:n.gtin13,format:n.format};
  const proxy=normalizeProxyUrl(opts.proxyUrl);
  if(!proxy)return {ok:false,...base,food:null,reason:'no-proxy',message:'Barcode lookup needs the FatSecret proxy. Add its URL in Profile → Preferences.'};
  try{
    const r=await foodApiGet(proxy+'/api/foods/barcode?code='+encodeURIComponent(n.gtin13),opts.fetchImpl,opts.timeoutMs);
    if(r.status===404)return {ok:false,...base,food:null,reason:'not-found',message:'No product found for '+n.gtin13+'. Try searching by name instead.'};
    if(r.status===403)return {ok:false,...base,food:null,reason:'no-scope',message:'Your FatSecret key doesn’t include barcode access yet. Search by name instead.'};
    if(!r.ok)return {ok:false,...base,food:null,reason:'http-'+r.status,message:'The food service had a problem (HTTP '+r.status+'). Try again in a moment.'};
    const food=parseFatSecretFood(r.body&&(r.body.food||r.body));
    if(!food||!food.name||!food.servings.length)return {ok:false,...base,food:null,reason:'not-found',message:'No nutrition data came back for '+n.gtin13+'.'};
    return {ok:true,...base,food,reason:null,message:''};
  }catch(e){return {ok:false,...base,food:null,reason:'network',message:'Couldn’t reach the food proxy. Check your connection and the URL in Profile → Preferences.'}}
}
