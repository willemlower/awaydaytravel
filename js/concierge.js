/* ===== CONCIERGE ENGINE =====
   Scoped, rules-based demo. Contract: run(T,q) edits ONLY what the request names, logs the change, supports undo.
   To use a real AI model later: replace parse/apply with an LLM call that returns the same {category, action, item} edits. */
const Concierge=(()=>{
const norm=s=>(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9$ ]+/g," ").replace(/\s+/g," ").trim();
const tokens=s=>norm(s).split(" ").filter(Boolean),stem=w=>w.length>4?w.replace(/s$/,""):w;
const CAT={hotel:/\b(hotels?|stay|lodging|accommodations?|rooms?|resort)\b/,flight:/\b(flights?|fly|airfare|plane|airline)\b/,ticket:/\b(tickets?|seats?|seating)\b/,food:/\b(restaurants?|food|dining|dinners?|lunch|breakfast|brunch|meals?|eat|eating|cuisine|eats)\b/,acts:/\b(activity|activities|attractions?|things to do|tours?|excursions?|sightseeing|experiences?)\b/};
const ORDER=["hotel","flight","ticket","food","acts"];
const LABEL={hotel:"hotel",flight:"flight",ticket:"game tickets",food:"restaurants",acts:"activities"};
const UP=/(luxur|upgrade|fancy|premium|nicer|high end|highend|upscale|splurge|fine dining|classier|better|upmarket|swanky|elegant)/;
const DOWN=/(cheap|inexpensive|less expensive|lower|downgrade|save|afford|reduce|\bcut\b|economical|trim|spend less|cost less|budget friendly|discount|bargain)/;
const ADD=/\b(add|another|include|extra|additional|one more)\b/,REM=/\b(remove|delete|drop|skip|without|get rid|take out|cancel|fewer|ditch|eliminate)\b/,REP=/\b(replace|swap|switch|change|instead|substitute|trade|exchange)\b/,MORE=/\bmore\b/;
const TAGS={outdoor:/outdoor|nature|hik(e|es|ing)|swamp|beach|kayak|bik(e|es|ing)|\bparks?\b|scenic/,night:/nightlife|night life|\bbars?\b|jazz|live music|club|party|cocktail|rooftop|\bpubs?\b/,culture:/cultur|museum|histor|gallery|\bart\b/,sport:/\bsports?\b|stadium|ballpark|\barena\b/,lux:/luxur|fancy|upscale|fine dining|high end|premium|elegant/,local:/\blocal\b|authentic|traditional/};
const STOP=new Set("the and for with that this some please make find give want like would could just only trip itinerary plan into from them there their more less another also can you get add remove replace swap change switch instead something anything one two few very much bit little local cheaper cheap luxurious luxury expensive upgrade hotel hotels restaurant restaurants activity activities food dining tour tours place places spot spots near good great nice best budget overall total cost price what else new different other type kind night days stuff things options ones should have need each every all too also try show".split(" "));
const GEN=new Set("tour tours park museum restaurant hotel walking night beach bike ride cruise market house food city garden gardens center quarter street show experience trail trip live".split(" "));
const isWord=w=>Object.values(CAT).some(r=>r.test(w))||UP.test(w)||DOWN.test(w)||ADD.test(w)||REM.test(w)||REP.test(w);
const ACT=c=>UP.test(c)||DOWN.test(c)||ADD.test(c)||REM.test(c)||REP.test(c)||MORE.test(c);


const KNOWN=[{re:/windsor court/,type:"hotel",p:329,d:"Luxury hotel, Central Business District"},{re:/pop ?stroke/,type:"acts",p:32,d:"Tiger Woods–designed mini golf course"}];
const FOODRE=/\b(cafe|coffee|grill|bbq|barbecue|bakery|pizza|pizzeria|diner|bistro|kitchen|tavern|steakhouse|steak|oyster|seafood|restaurant|eatery|brasserie|taqueria|deli|burgers?|sushi|ramen|brunch|crab|shack|creole|cajun|po ?boys?|bar and grill|tacos?|noodles?|bagels?|donuts?|ice cream|chophouse|cantina|trattoria)\b/;
const ACTRE=/\b(golf|museum|tour|park|cruise|zoo|aquarium|show|theater|theatre|concert|garden|kayak|boat|arcade|casino|spa|trail|bike|gallery|swamp|stadium|bowling|escape room|festival|ride|club|lounge|experience|adventure|safari|cave|beach|falls|castle|market)\b/;
const title=n=>/[A-Z]/.test(n)?n.trim():n.trim().replace(/\b[a-z]/g,m=>m.toUpperCase());
function placeName(raw){let s=String(raw).trim().replace(/[.!?]+$/,"");
 s=s.replace(/^\s*(?:please\s+|can you\s+|could you\s+|i(?:'d| would)? (?:like|want) (?:you )?to\s+)?(?:add|include|put|book|insert|throw in)\s+(?:in\s+)?/i,"");
 s=s.replace(/\s+(?:to|into|in|on|onto)\s+(?:the |my |our )?(?:itinerary|trip|plan|schedule|list|activities|activity|restaurants?|day\s*\d|dinner|lunch)\b.*$/i,"");
 s=s.replace(/\s+for\s+\$?\s*\d[\d,]*.*$/i,"").replace(/^(?:a|an|the|some)\s+/i,"").replace(/\s+as\s+(?:a|an)\s+.*$/i,"");return s.trim()}
function repName(raw){const m=String(raw).trim().replace(/[.!?]+$/,"").match(/\b(?:with|for|by|into)\s+(.+)$/i);if(!m)return"";return m[1].replace(/\s+for\s+\$?\s*\d[\d,]*.*$/i,"").replace(/^(?:a|an|the|some)\s+/i,"").trim()}
const cname=(raw,act)=>act=="rep"?repName(raw):placeName(raw);
function customOk(nm){let n=norm(nm).replace(/\s+(restaurant|activity|attraction)$/,"");if(!n)return false;
 if(/\b(more|another|something|some|anything|things?|stuff|ideas?|options?|restaurants?|activities|activity|places?|spots?|ones?|day|days|night|hotels?|flights?|tickets?|seats?|itinerary|trip|plan)\b/.test(n))return false;
 if(UP.test(n)||DOWN.test(n))return false;
 if(Object.keys(TAGS).some(t=>TAGS[t].test(n)))return false;
 return tokens(n).length>=2||/^[A-Z]/.test(nm.trim())}
function typeOf(nm){const n=norm(nm),kn=KNOWN.find(x=>x.re.test(n));if(kn)return kn.type;const f=FOODRE.test(n),a=ACTRE.test(n);if(/\b(hotel|inn|suites|lodge|motel|resort)\b/.test(n))return"hotel";return f&&!a?"food":a&&!f?"acts":null}
function makeCustom(k,nm,raw){const n=norm(nm),kn=KNOWN.find(x=>x.re.test(n)&&x.type==k),p=money(raw)||(kn&&kn.p)||(k=="food"?35:40);
 return{n:title(nm),d:(kn?kn.d:"Your pick")+" · custom, price estimated — not verified for this city",p,t:"custom",custom:1}}
function hotelName(raw){const r=String(raw).trim().replace(/[.!?]+$/,"");
 const m=r.match(/\b(?:to|with|into)\s+(?:the\s+)?(.+)$/i)||r.match(/\b(?:stay at|stay in|book|use|add)\s+(?:the\s+)?(.+)$/i);if(!m)return"";
 const nm=m[1].replace(/\s+(?:for|at|@)\s+\$?\s*\d[\d,]*.*$/i,"").replace(/\s+\$\s*\d.*$/,"").trim();const n=norm(nm);
 if(!n||UP.test(n)||DOWN.test(n)||/\b(something|anything|one|option|options|place|cheaper|nicer|different|another|other|hotel|hotels|room)\b$/.test(n)||/^(a|an|some)\b/.test(n))return"";return nm}
function hotelCmd(T,c,dir,raw,quiet){
 const H=T.cat.hot,cur=hotel(T),nh=named(H,c,true),fmt=h=>`${h.n} (${$(h.p)}/night)`;
 if(nh.item){if(cur.n==nh.item.n)return{note:`your hotel is already ${cur.n}`};T.hotelOv=null;T.tier.hotel=H.indexOf(nh.item);return{done:`hotel: ${cur.n} → ${fmt(nh.item)}`}}
 const nm=hotelName(raw);
 if(nm){const n=norm(nm),kn=KNOWN.find(x=>x.type=="hotel"&&x.re.test(n)),pm=String(raw).match(/(\d[\d,]*)\s*(?:a|per|\/)\s*night/i),p=pm?+pm[1].replace(/,/g,""):(money(raw)||(kn&&kn.p)||249);
  if(cur.n==title(nm))return{note:`your hotel is already ${cur.n}`};
  T.hotelOv={n:title(nm),d:(kn?kn.d:"Your pick")+" · custom, rate estimated — not verified for this city",p,custom:1};return{done:`hotel: ${cur.n} → ${T.hotelOv.n} (${$(p)}/night, estimated rate)`,custom:1}}
 if(!dir)return{ask:"Should I make your hotel cheaper or more luxurious — or tell me a hotel name to switch to?"};
 if(T.hotelOv){const ov=T.hotelOv;let n=-1;if(dir=="up")n=H.findIndex(x=>x.p>ov.p);else H.forEach((x,i)=>{if(x.p<ov.p)n=i});
  if(n<0)return{note:quiet?"":`${ov.n} is already ${dir=="up"?"pricier":"cheaper"} than every other hotel I have`};T.hotelOv=null;T.tier.hotel=n;return{done:`hotel: ${ov.n} → ${fmt(H[n])}`}}
 return tier(T,"hotel",c,dir,null,i=>fmt(H[i]),"hotel",quiet)}

function dirOf(c){const u=UP.test(c),d=DOWN.test(c);return u&&!d?"up":d&&!u?"down":null}
function named(list,c,strict,nofb){let best=null,bs=0,tie=false;const ct=tokens(c).map(stem);
 for(const x of list){const nn=norm(x.n);let sc=0;
  if(c.includes(nn))sc=100;else if(!strict){const nt=tokens(nn).filter(w=>w.length>3&&!GEN.has(w)).map(stem),m=nt.filter(w=>ct.includes(w)).length;if(nt.length&&m>=Math.min(2,nt.length))sc=m}
  if(sc>bs){bs=sc;best=x;tie=false}else if(sc==bs&&sc>0)tie=true}
 if(bs==0&&!strict&&!nofb){const ok=w=>w.length>3&&!STOP.has(w)&&!isWord(w),cw=ct.filter(ok),hit=list.filter(x=>tokens(x.n).filter(ok).map(stem).some(w=>cw.includes(w)));if(hit.length==1)return{item:hit[0]}}
 return bs>0&&!tie?{item:best}:{item:null,amb:bs>0&&tie}}
function pick(T,cat,trip,c,k,exclude,like){
 const kws=tokens(c).filter(w=>w.length>3&&!STOP.has(w)&&!isWord(w)&&!(exclude||"").includes(w)).map(stem);
 const tags=Object.keys(TAGS).filter(t=>TAGS[t].test(c)&&!(k=="acts"&&t=="local"));
 const cand=cat.filter(x=>!trip.some(y=>y.n==x.n)),requested=tags.length>0||kws.length>0;
 if(requested){const sc=cand.map(x=>{const text=norm(x.n+" "+x.d+" "+(x.t||""));let s=0;tags.forEach(t=>{if((x.t||"").includes(t))s+=2});kws.forEach(w=>{if(text.includes(w))s+=3});return[s,x]}).filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0]);return{item:sc[0]?sc[0][1]:null,requested,kws}}
 let pref;if(k=="food"){pref=cand.filter(x=>like?x.t==like.t:x.t=="local");if(like)return{item:pref[0]||null,requested:false,kws}}else pref=cand.filter(x=>(x.t||"").includes(STY[T.style]));
 return{item:[...pref,...cand][0]||null,requested:false,kws}}

function tier(T,key,c,dir,forced,desc,label,quiet){
 const old=T.tier[key],top=key=="hotel"?T.cat.hot.length-1:key=="ticket"?TK.length-1:FL.length-1;let n=old;
 if(forced!=null)n=forced;
 else if(dir=="up")n=Math.min(top,old+(/\b(much|most|best|top|highest|finest|ultimate)\b/.test(c)?2:1));
 else if(dir=="down")n=Math.max(0,old-(/\b(much|cheapest|lowest|minimum|bare)\b/.test(c)?2:1));
 else return{ask:`Should I make your ${label} cheaper or more luxurious?`};
 if(n==old)return{note:quiet?"":forced!=null?`your ${label} ${label.endsWith("s")?"are":"is"} already ${desc(old)}`:`your ${label} ${label.endsWith("s")?"are":"is"} already the ${dir=="down"?"lowest":"top"}-tier option (${desc(old)})`};
 T.tier[key]=n;return{done:`${label}: ${desc(old)} → ${desc(n)}`}}

function list(T,k,c,dir,act,quiet,raw){raw=raw||c;
 const trip=T[k],cat=k=="food"?T.cat.rest:T.cat.act,label=k=="food"?"restaurants":"activities",one=k=="food"?"restaurant":"activity",max=k=="food"?7:6,min=2;
 const lux=x=>(x.t||"").includes("lux"),unused=()=>cat.filter(x=>!trip.some(y=>y.n==x.n));
 const swap=(o,n)=>{trip[trip.indexOf(o)]=n;return `${o.n} → ${n.n} (${$(o.p)} → ${$(n.p)})`};
 const parts=c.split(/\b(?:with|for|by|into)\b/),lhs=parts[0],rhs=parts.length>1?parts.slice(1).join(" "):c;
 const nm=named(trip,act=="rep"?lhs:c);
 if(act=="rep"&&dir&&!nm.item)act="dir";
 if(act=="dir"&&dir=="up"){const out=[];
  for(const o of [...trip].filter(x=>!lux(x)).sort((a,b)=>a.p-b.p).slice(0,k=="food"?2:1)){const u=unused().filter(lux).sort((a,b)=>(b.q||7)-(a.q||7)||a.p-b.p)[0];if(!u)break;out.push(`${label} upgraded: ${swap(o,u)}`)}
  return out.length?{done:out}:{note:quiet?"":`no more upscale ${label} are available for this city`}}
 if(act=="dir"&&dir=="down"){const out=[];
  for(const o of [...trip].sort((a,b)=>b.p-a.p||(a.q||7)-(b.q||7))){if(out.length>=(k=="food"?2:1))break;const u=unused().filter(x=>x.p<o.p).sort((a,b)=>(b.q||7)-(a.q||7)||a.p-b.p)[0];
   if(u)out.push(`${label} cheaper: ${swap(o,u)}`);else if(k=="acts"&&trip.length>min&&o.p>0){trip.splice(trip.indexOf(o),1);out.push(`dropped ${o.n} (saves ${$(o.p)})`)}}
  return out.length?{done:out}:{note:quiet?"":`your ${label} are already the most affordable options I have`}}
 if(act=="add"){const cn=named(cat,c,false,true);
  if(cn.item&&trip.some(y=>y.n==cn.item.n))return{note:`${cn.item.n} is already in your ${k=="food"?"restaurants":"activities"}`};
  if(trip.length>=max)return{note:`you already have the maximum ${max} ${label}; remove one first`};
  if(cn.item){trip.push(cn.item);return{done:`added ${cn.item.n} (${$(cn.item.p)})`}}
  const nm=cname(raw,"add");
  if(nm&&customOk(nm)){if(trip.some(y=>norm(y.n)==norm(title(nm))))return{note:`${title(nm)} is already in your ${label}`};const it=makeCustom(k,nm,raw);trip.push(it);return{done:`added ${it.n} (${$(it.p)}, estimated price)`,custom:1}}
  const r=pick(T,cat,trip,c,k);if(!r.item)return{note:r.requested?`I couldn’t find ${label} matching “${r.kws.join(" ")||"that"}” in this city's sample data`:`there are no more ${label} left to add`};
  trip.push(r.item);return{done:`added ${r.item.n} (${$(r.item.p)})`}}
 if(act=="rem"){if(!nm.item){const ic=named(cat,c).item;if(ic)return{note:`${ic.n} isn’t in your plan right now (currently: ${trip.map(x=>x.n).join(", ")})`}}
  if(!nm.item)return{ask:`Which ${one} should I remove? Currently: ${trip.map(x=>x.n).join(", ")}.`};
  if(trip.length<=min)return{note:`I’m keeping at least ${min} ${label} in the plan`};
  trip.splice(trip.indexOf(nm.item),1);return{done:`removed ${nm.item.n} (saves ${$(nm.item.p)})`}}
 if(act=="rep"){let target=nm.item;
  if(!target){const tg=Object.keys(TAGS).filter(t=>TAGS[t].test(rhs)&&!(k=="acts"&&t=="local"));if(tg.length){const non=trip.filter(x=>!tg.some(t=>(x.t||"").includes(t)));target=non[non.length-1]||null}}
  if(!target)return{ask:`Which ${one} should I replace? Currently: ${trip.map(x=>x.n).join(", ")}.`};
  const r=pick(T,cat,trip,rhs,k,norm(target.n),target),rd=dirOf(rhs);
  if(rd&&!r.requested){const cc=unused().filter(x=>rd=="down"?x.p<target.p:x.p>target.p).sort((a,b)=>rd=="down"?b.p-a.p:a.p-b.p);r.item=cc[0]||null;r.requested=true;r.kws=[rd=="down"?"cheaper":"more upscale"]}
  if(!r.item){const nm=cname(raw,"rep");if(nm&&customOk(nm)){const it=makeCustom(k,nm,raw);return{done:`replaced ${swap(target,it)} (estimated price)`,custom:1}}}
  if(!r.item)return{note:r.requested?`I couldn’t find a replacement ${one} matching “${r.kws.join(" ")||"that"}”`:`there are no other ${label} to swap in`};
  return{done:`replaced ${swap(target,r.item)}`}}
 return{ask:`What should I do with the ${label}: make them cheaper, more luxurious, add one, remove one, or replace one?`}}

function ticketCmd(T,c,dir,quiet){const q=Seats.parse(T,c),old=Seats.info(T);
 if(q){const key=()=>JSON.stringify([T.tier.ticket,T.area||null,T.areaLabel||null,T.areaMult||null]),b4=key();
  if(q.lvl!=null)T.tier.ticket=q.lvl;if(q.reset){T.area=null;T.areaLabel=null;T.areaMult=null}
  if(q.area){T.area=q.area;T.areaLabel=q.label||null;T.areaMult=q.mult||null}
  if(key()==b4)return{note:`your tickets are already ${old.label}`};
  const nw=Seats.info(T);return{done:`game tickets: ${old.label} (${$(old.p)}) → ${nw.label} (${$(nw.p)}), ${nw.sec}`}}
 if(!dir)return{ask:"Where would you like to sit? Try “sideline”, “behind the basket”, “upper level corner”, “cheapest seats” or “courtside” — or say cheaper / more luxurious."};
 return tier(T,"ticket",c,dir,null,i=>{const x=Seats.info(T,i);return`${x.label} (${$(x.p)})`},"game tickets",quiet)}
function handle(T,k,c,dir,act,quiet,raw){
 let r;
 if(k=="hotel")r=hotelCmd(T,c,dir,raw||c,quiet)
 else if(k=="flight"){let f=null;if(/non ?stop|direct/.test(c))f=Math.max(1,T.tier.flight);else if(/premium economy|business|first class/.test(c))f=2;else if(/one stop|1 stop|layover/.test(c))f=0;r=tier(T,"flight",c,dir,f,i=>FL[i][0],"flight",quiet)}
 else if(k=="ticket")r=ticketCmd(T,c,dir,quiet);
 else r=list(T,k,c,dir,act,quiet,raw);
 return{custom:!!r.custom,done:[].concat(r.done||[]),notes:r.note?[r.note]:[],asks:r.ask?[r.ask]:[]}}

function actOf(c,dir){return REP.test(c)?"rep":REM.test(c)?"rem":ADD.test(c)?"add":dir?"dir":MORE.test(c)?"add":null}

function money(raw){const s=raw.toLowerCase();let m=s.match(/\$\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/);if(m){let v=parseFloat(m[1].replace(/,/g,""));return m[2]?v*1000:v}
 m=s.match(/\b(\d[\d,]*(?:\.\d+)?)\s*(k|dollars|bucks|usd)\b/);if(m){let v=parseFloat(m[1].replace(/,/g,""));return m[2]=="k"?v*1000:v}
 m=s.match(/\b(?:under|below|within|beneath|at most|max(?:imum)?|up to|around|to|of)\s+(\d[\d,]{2,})\b/);if(m)return parseFloat(m[1].replace(/,/g,""));return null}

/* Trim the trip until it costs no more than target. order = which parts to cut first (round-robin). */
function fit(T,target,order){const out=[],seq=order||["acts","food","hotel","ticket","flight"];let i=0,guard=0;
 while(total(T)>target&&guard++<60){let ok=false;
  for(let j=0;j<seq.length&&!ok;j++){const k=seq[(i+j)%seq.length];let r;
   if(k=="food"||k=="acts")r=list(T,k,"cheaper","down","dir",true);
   else if(k=="hotel"&&T.hotelOv){const ov=T.hotelOv;let n=-1;T.cat.hot.forEach((x,i)=>{if(x.p<ov.p)n=i});if(n>=0){T.hotelOv=null;T.tier.hotel=n;r={done:`hotel: ${ov.n} → ${T.cat.hot[n].n}`}}else r={}}
   else if(T.tier[k]>0){const o=T.tier[k];T.tier[k]--;r={done:k=="hotel"?`hotel: ${T.cat.hot[o].n} → ${T.cat.hot[o-1].n}`:`${LABEL[k]} lowered one tier`}}
   else if(k=="ticket"){const a=[...Seats.areas(T)].sort((x,y)=>x.m-y.m)[0],cur=Seats.info(T).p;
    if(a&&T.area!=a.k&&Math.round(TK[0][1]*a.m)<cur){const old=Seats.info(T).label;T.area=a.k;T.areaLabel=null;T.areaMult=null;r={done:`game tickets: ${old} → ${Seats.info(T).label}`}}else r={}}
   else r={};
   if(r.done&&r.done.length){out.push(...[].concat(r.done));ok=true;i=(i+j+1)%seq.length}}
  if(!ok)break}
 return out}

function splitClauses(raw){const base=raw.split(/\s*(?:;|,(?=\s)|\bthen\b|\balso\b|\bplus\b|\.\s)\s*/i).filter(x=>x&&x.trim());const out=[];
 for(const b of base){const p=b.split(/\s+and\s+/i);if(p.length>1&&p.every(x=>{const n=norm(x);return Object.values(CAT).some(r=>r.test(n))||UP.test(n)||DOWN.test(n)||ADD.test(n)||REM.test(n)||REP.test(n)}))out.push(...p);else out.push(b)}
 return out}

function diff(a,b){const k=[];if(a.tier.flight!=b.tier.flight)k.push("flight");if(a.tier.hotel!=b.tier.hotel||JSON.stringify(a.hotelOv)!=JSON.stringify(b.hotelOv))k.push("hotel");if(a.tier.ticket!=b.tier.ticket||a.area!=b.area||a.areaLabel!=b.areaLabel)k.push("ticket");
 if(a.food.map(x=>x.n+x.p).join()!=b.food.map(x=>x.n+x.p).join())k.push("food");if(a.acts.map(x=>x.n+x.p).join()!=b.acts.map(x=>x.n+x.p).join())k.push("acts");return k}
const snap=T=>({area:T.area||null,areaLabel:T.areaLabel||null,areaMult:T.areaMult||null,hn:hotel(T).n,sched:JSON.parse(JSON.stringify(T.sched)),hotelOv:T.hotelOv||null,tier:{...T.tier},food:[...T.food],acts:[...T.acts],days:T.days,budget:T.budget});

const HELP="I didn’t catch a change I can make. Try things like: “find a cheaper hotel”, “make only the restaurants more luxurious”, “add Café du Monde”, “add Pop Stroke Tiger Woods mini golf to the activities”, “change the hotel to the Windsor Court”, “replace the museum with something outdoors”, “remove the swamp tour”, “move Day 1 dinner to 8pm”, “remove the pregame”, “get sideline tickets”, “add a day”, “keep the trip under $2,500”, or “undo”.";

async function run(T,q){
 if(!T.sched)Sched.build(T);
 const raw=String(q||"").trim(),before=total(T),s0=snap(T),say=t=>T.chat.push({a:1,t});
 T.flash=[];T.hist=T.hist||[];T.sched.forEach(d=>d.items.forEach(x=>x.new=false));
 await new Promise(r=>setTimeout(r,450));
 if(/\b(undo|revert|go back|put it back|take that back)\b/.test(norm(raw))){const h=T.hist.pop();
  if(!h){say("There’s nothing to undo yet — I haven’t changed anything.");return T}
  const cur=snap(T);Object.assign(T,{area:h.area,areaLabel:h.areaLabel,areaMult:h.areaMult,sched:h.sched,hotelOv:h.hotelOv,tier:h.tier,food:h.food,acts:h.acts,days:h.days,budget:h.budget});T.sched.forEach(d=>d.items.forEach(x=>x.new=false));T.flash=diff(cur,snap(T));
  say(`Undone. Your itinerary is back to ${$(total(T))} per person.`);return T}
 const done=[],notes=[],asks=[];let info=null,usedCustom=false;
 for(const part of splitClauses(raw)){
  const c=norm(part),dir=dirOf(c);let cats=ORDER.filter(k=>CAT[k].test(c)),act=actOf(c,dir),handled=false;
  // days
  if(/\b(add|extend|extra|another|one more)\b.{0,12}\b(day|night)\b(?!\s*(out|life|club|time))/.test(c)||/\b(shorten|one fewer|remove|drop|cut)\b.{0,12}\b(day|night)\b(?!\s*(out|life|club|time))/.test(c)){
   const add=/\b(add|extend|extra|another|one more)\b/.test(c);if(add&&T.days<5){T.days++;done.push(`trip length: ${T.days-1} → ${T.days} days (adds a hotel night and one more day)`)}else if(!add&&T.days>2){T.days--;done.push(`trip length: ${T.days+1} → ${T.days} days`)}else notes.push(`trips can be 2–5 days in this demo (yours is already ${T.days})`);continue}
  {const inf=Sched.info(T,part);if(inf){info=inf;continue}
   const op=Sched.tryMove(T,part)||Sched.tryRemove(T,part);if(op){done.push(...op.done);notes.push(...op.notes);asks.push(...op.asks);continue}}
  // price correction for a named item
  {const v0=money(part);if(v0!=null&&(/\b(price|cost|costs|rate)\b/.test(c)||/\bset\b/.test(c))&&!/\b(budget|total|overall|trip)\b/.test(c)){
    let hit=null;for(const k of["food","acts"]){const n=named(T[k],c,false,true).item||named(T[k],c).item;if(n){hit=[k,n];break}}
    if(hit){const i=T[hit[0]].indexOf(hit[1]);T[hit[0]][i]={...hit[1],p:v0};done.push(`${hit[1].n} price set to ${$(v0)}`);continue}
    const hv=hotel(T);if(c.includes(norm(hv.n))||/\bhotel\b/.test(c)){T.hotelOv={...hv,p:v0,custom:1};done.push(`${hv.n} rate set to ${$(v0)}/night`);continue}}}
  // custom place to add (not in sample data): decide restaurant / activity / hotel
  if(act=="add"&&!cats.length){const nm=cname(part,"add");
   if(nm&&customOk(nm)&&!named(T.cat.rest,c,false,true).item&&!named(T.cat.act,c,false,true).item){const ty=typeOf(nm);
    if(ty)cats=[ty];else{asks.push(`Is “${title(nm)}” a restaurant or an activity? Say “add ${title(nm)} to the restaurants” or “…to the activities”, and I’ll add it with an estimated price.`);continue}}}
  // budget target
  const v=money(part),isB=v!=null&&(/\b(budget|total|overall|trip|spend|all in)\b/.test(c)||(!cats.length&&/\b(under|below|within|at most|max|up to|around|limit|cap)\b/.test(c)));
  if(isB){const cur=total(T);let target=v;
   if(/\bby\s+\$?\s*\d/.test(c)&&dir=="down")target=cur-v;
   if(/\b(increase|raise|higher|bump|up)\b/.test(c)&&/budget/.test(c)&&!dir){T.budget=target;done.push(`budget set to ${$(target)} (no bookings changed)`);continue}
   T.budget=target;done.push(`budget target set to ${$(target)}`);
   if(cur>target){const f=fit(T,target);if(f.length)done.push(f.length>5?`${f.slice(0,5).join("; ")}; +${f.length-5} more small changes`:f.join("; "));
    if(total(T)>target)notes.push(`the lowest I can get this trip with the sample options is ${$(total(T))}`)}
   else notes.push(`your plan is already under ${$(target)}, so I left everything as is`);continue}
  // question
  if(/\b(how much|total|cost so far|breakdown|price|what is)\b/.test(c)&&!ACT(c)){const cs=costs(T);info=`Right now your plan is ${$(total(T))} per person (budget ${$(T.budget)}): `+Object.entries(cs).map(([a,b])=>`${a} ${$(b)}`).join(", ")+". I haven’t changed anything.";continue}
  // infer category from named / keyword items
  if(!cats.length&&(act=="add"||act=="rem"||act=="rep")){
   for(const k of ["food","acts"]){const cat=k=="food"?T.cat.rest:T.cat.act,parts=c.split(/\b(?:with|for|by|into)\b/),
     hit=named(T[k],act=="rep"?parts[0]:c).item||(act=="add"&&pick(T,cat,T[k],c,k).requested&&pick(T,cat,T[k],c,k).item)||(act=="rep"&&pick(T,cat,T[k],parts.slice(1).join(" "),k).requested&&named(T[k],parts[0]).item);
    if(hit)cats.push(k)}
   if(!cats.length&&act=="add"){const r=pick(T,T.cat.act,[],c,"acts");if(r.requested){notes.push(`I found nothing new matching “${r.kws.join(" ")||"that"}” — it may already be in your plan or isn’t in this city’s sample data`);continue}}
   if(cats.length>1){asks.push("Do you mean a restaurant or an activity? Tell me which and I’ll change only that.");continue}}
  if(!cats.length&&Seats.strong(T,c))cats=["ticket"];
  // overall (explicit whole-trip wording only)
  if(!cats.length&&dir&&/\b(trip|overall|everything|whole|entire|budget|total|all)\b/.test(c)&&!(dir=="up"&&/budget/.test(c)&&!/(trip|overall|everything|whole|entire)/.test(c)))cats=ORDER.slice();
  const quiet=cats.length==5&&!ORDER.some(k=>CAT[k].test(c));
  if(!cats.length){asks.push(dir||act?`What should I ${dir=="up"?"upgrade":dir=="down"?"make cheaper":"change"}: the hotel, flights, game tickets, restaurants or activities — or the whole trip? I won’t change anything until you say.`:HELP);continue}
  if(quiet&&dir=="down"){const t0=total(T),f=fit(T,Math.round(t0*0.85));if(f.length)done.push(`trimmed about 15% (${f.length>4?f.slice(0,4).join("; ")+`; +${f.length-4} more`:f.join("; ")})`);else notes.push("everything is already at the lowest tier I have");continue}
  for(const k of cats){const r=handle(T,k,c,dir,k=="food"||k=="acts"?act:dir?"dir":act,quiet,part);if(r.custom)usedCustom=true;done.push(...r.done);notes.push(...r.notes.filter(Boolean));asks.push(...r.asks)}
  if(quiet&&!done.length)notes.push(`everything is already at the ${dir=="down"?"lowest":"highest"} tier I have`)}
 const after=total(T),changed=diff(s0,snap(T)),daysChanged=s0.days!=T.days,budgetChanged=s0.budget!=T.budget;T.flash=changed.slice();if(daysChanged)T.flash.push("hotel");const slog=(done.length||changed.length||daysChanged)?Sched.sync(T,s0):[];
 if(info&&!done.length&&!asks.length){say(info);return T}
 if(done.length||changed.length||daysChanged||budgetChanged){T.hist.push(s0);if(T.hist.length>15)T.hist.shift();
  if(usedCustom)notes.push("custom picks use estimated prices — tell me the real one, e.g. “set the price to $45”");
  let m=`Done — ${done.join("; ")}.`;if(notes.length)m+=` Note: ${notes.join("; ")}.`;
  if(slog.length)m+=` Daily schedule updated: ${slog.join("; ")}.`;m+=` Everything else in your itinerary stayed the same. Estimated total ${$(before)} → ${$(after)} per person`+(after<before?` (saves ${$(before-after)})`:after>before?` (+${$(after-before)})`:` (unchanged)`)+`.`;
  if(asks.length)m+=` Also: ${asks.join(" ")}`;say(m);return T}
 say(`I haven’t changed anything. ${[...notes.map(n=>n.charAt(0).toUpperCase()+n.slice(1)+"."),...asks].join(" ")||HELP}`);return T}
return{run,fit}})();
