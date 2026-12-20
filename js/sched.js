/* ===== DAILY SCHEDULE ENGINE =====
   T.sched = [{items:[{t:"HH:MM",k:"fixed|in|out|game|acts|food|free|openmeal",n?,c?,x?,new?}]}]
   build() lays out a trip; sync() edits it whenever the concierge changes restaurants/activities/hotel/length. */
const Sched=(()=>{
const mm=t=>{const a=t.split(":");return +a[0]*60+ +a[1]},sortD=d=>d.items.sort((a,b)=>mm(a.t)-mm(b.t));
const gd=T=>T.days==2?0:1,L=T=>T.days-1;
/* Game-day timing from the real kickoff. Day games (ending by ~8pm) get dinner afterwards at a normal 7–8:30pm;
   night games get an early dinner ~2h15m before kickoff, so nobody eats at 11:30pm. */
const DUR={NFL:195,NBA:150,NHL:150,MLB:180,Soccer:120},r15=m=>Math.round(m/15)*15,f15=m=>Math.floor(m/15)*15;
function plan(T){const g=T.g;let K=g.km,tba=false;if(K==null){const m=/(\d{1,2}):(\d{2})\s*(AM|PM)/.exec(g.date||"");if(m)K=(m[1]%12+(m[3]=="PM"?12:0))*60+ +m[2];else{K=13*60;tba=true}}
 const end=K+(DUR[g.sport]||180),after=Math.max(19*60,r15(end+45)),preD=f15(K-135),night=after>21*60&&(17*60-preD)<(after-20*60),D=night?preD:after,pre=night?K-60:K-120;
 return{K,end,D,pre,night,tba}}
/* Meal fit: a restaurant only goes in a slot for a meal it serves (see MEALS in guides.js). */
const MK={Breakfast:"b",Brunch:"b",Lunch:"l",Dinner:"d","Early dinner":"d","Late bite":"d","Dinner (alternative)":"d","Coffee & dessert":"s"};
const meals=f=>f&&f.m||((f&&f.t||"").includes("lux")?"d":"ld"),fits=(f,lab)=>lab=="Coffee & dessert"?/[sl]/.test(meals(f)):meals(f).includes(MK[lab]||"d");
const bfastSpot=f=>{const m=meals(f);return m=="bs"||(/^b/.test(m)&&m!="bld")};
const byName=(T,n)=>T.food.find(f=>f.n==n)||T.cat.rest.find(f=>f.n==n);
const isBf=x=>/^(Breakfast|Brunch)$/.test(x.c||"");
/* Take a restaurant out of the schedule; a breakfast slot goes back to "breakfast at the hotel". */
const vacate=(d,pred)=>{d.items=d.items.flatMap(y=>pred(y)?(isBf(y)?[{t:y.t,k:"bfast",c:y.c,new:true}]:[]):[y])};
function assign(T,days,used){const slots=[];days.forEach(d=>d.items.forEach(x=>{if(x.k=="openmeal")slots.push(x)}));
 const pref=f=>{const m=meals(f);if(m=="s")return["s"];if(bfastSpot(f))return["b","l","s","d"];if(m.includes("l")&&m.includes("d"))return(f.t=="lux"||f.p>=40?["d","l"]:["l","d"]).concat(m.includes("b")?["b"]:[]);return["d","l","b","s"]};
 for(const f of [...T.food].sort((a,b)=>meals(a).length-meals(b).length||b.p-a.p)){if(used.food.has(f.n))continue;
  for(const k of pref(f).filter(k=>meals(f).includes(k))){const s=slots.find(x=>x.k=="openmeal"&&MK[x.c]==k&&(k!="b"||bfastSpot(f)||x.c=="Brunch"));if(s){s.k="food";s.n=f.n;used.food.add(f.n);break}}}}
const blocked=(T,i,m)=>{if(i!=gd(T))return false;const p=plan(T);return m>p.pre-60&&m<p.end+30};
function win(T,i){if(i==L(T))return[8*60,11*60];if(i==0)return[15*60,22*60];if(i==gd(T))return[10*60,22*60];return[10*60,22*60]}
function build(T){const g=T.g,D=T.days,G=gd(T),last=L(T),days=[],used={acts:new Set(),food:new Set()};
 const take=(k,pref)=>{const l=T[k].filter(y=>!used[k].has(y.n)),x=(pref&&l.find(y=>pref.test((y.n+" "+y.d).toLowerCase())))||l[0];if(x)used[k].add(x.n);return x};
 const A=t=>{const a=take("acts");return a?{t,k:"acts",n:a.n}:{t,k:"free"}};
 const F=(t,c)=>({t,k:"openmeal",c});/* meal slots are filled by assign() so each restaurant lands at a meal it serves */
 for(let i=0;i<D;i++){let it=[];
  if(i==0&&G!=0)it.push({t:"10:00",k:"fixed",x:`Fly ${g.from} → ${g.city}`},{t:"14:00",k:"in"},A("15:30"),F("19:00","Dinner"));
  else if(i==G){const p=plan(T);let start=8*60;
   if(i==0){const fly=Math.max(6*60,Math.min(8*60,f15(p.pre-270))),cin=Math.min(fly+240,p.pre-30);it.push({t:fmt(fly),k:"fixed",x:`Fly ${g.from} → ${g.city}`},{t:fmt(cin),k:"in"});start=cin+45}
   const c=p.night?[["Breakfast",570],["act",660],["Lunch",780],["act",870],[p.D<17*60?"Early dinner":"Dinner",p.D]]
    :[["Breakfast",Math.min(570,f15(p.pre-105))],["act",Math.min(570,f15(p.pre-105))+90],["Lunch",f15(p.pre-75)],["act",r15(p.end+30)],["Dinner",p.D]];
   const fixed=[p.pre,p.K],kept=[];
   for(const[lab,m]of [...c].sort((a,b)=>(a[0]=="act")-(b[0]=="act")||/inner/.test(b[0])-/inner/.test(a[0]))){if(m<start||(lab=="Lunch"&&m<11*60+30)||(m>p.pre-60&&m<p.end+30)||fixed.some(f=>Math.abs(f-m)<60)||kept.some(k=>Math.abs(k-m)<75))continue;kept.push(m);it.push(lab=="act"?A(fmt(m)):F(fmt(m),lab))}
   it.push({t:fmt(p.pre),k:"fixed",x:`Pregame near ${g.arena}`},{t:fmt(p.K),k:"game"})}
  else if(i==last)it.push(F("09:30","Brunch"),{t:"12:00",k:"out"},{t:"15:00",k:"fixed",x:`Fly ${g.city} → ${g.from}`});
  else it.push(A("10:00"),F("13:00","Lunch"),{t:"16:00",k:"free"},F("20:00","Dinner"));
  sortD({items:it});days.push({items:it})}
 assign(T,days,used);
 days.forEach(d=>{d.items=d.items.filter(x=>x.k!="openmeal"||isBf(x)).map(x=>x.k=="openmeal"?{t:x.t,k:"bfast",c:x.c}:x)});T.sched=days;
 for(const k of["acts","food"])for(const x of T[k])if(!used[k].has(x.n))insert(T,k,x);
 T.sched.forEach(d=>d.items.forEach(x=>x.new=false));return days}
function gapOk(d,m,gap){return d.items.every(x=>Math.abs(mm(x.t)-m)>=gap)}
function insertAct(T,item){const night=(item.t||"").includes("night"),S=T.sched;
 // 1) fill an open "free time" block
 for(let i=0;i<S.length;i++){const x=S[i].items.find(y=>y.k=="free"&&(!night||mm(y.t)>=18*60));if(x){x.k="acts";x.n=item.n;x.new=true;return`${item.n} → Day ${i+1}, ${x.t}`}}
 const times=night?["21:00","20:30","21:30","19:00"]:["15:00","16:00","11:00","12:30","17:00","10:30","18:00","13:30","20:30"];
 const order=S.map((d,i)=>i).sort((a,b)=>(a==L(T))-(b==L(T))||S[a].items.filter(x=>x.k=="acts").length-S[b].items.filter(x=>x.k=="acts").length||a-b);
 for(const i of order){const[lo,hi]=win(T,i);for(const tm of times){const m=mm(tm);if(m<lo||m>hi||blocked(T,i,m)||!gapOk(S[i],m,60))continue;S[i].items.push({t:tm,k:"acts",n:item.n,new:true});sortD(S[i]);return`${item.n} → Day ${i+1}, ${tm}`}}
 const i=Math.min(1,S.length-1);S[i].items.push({t:"16:00",k:"acts",n:item.n,new:true});sortD(S[i]);return`${item.n} → Day ${i+1}, 16:00`}
function insertFood(T,item){const S=T.sched;
 const put=(i,x,lab)=>{x.k="food";x.n=item.n;x.new=true;if(lab)x.c=lab;return`${item.n} → Day ${i+1}, ${x.c.toLowerCase()} ${x.t}`};
 // 1) a breakfast place replaces a "breakfast at the hotel"; 2) an open slot for a meal it serves
 if(meals(item).includes("b"))for(let i=0;i<S.length;i++){const x=S[i].items.find(y=>y.k=="bfast"&&(bfastSpot(item)||y.c=="Brunch"));if(x&&(bfastSpot(item)||!["Dinner","Lunch"].some(l=>fits(item,l)&&S.some((d,j)=>j!=L(T)&&!d.items.some(z=>z.k=="food"&&MK[z.c]==MK[l])))))return put(i,x)}
 for(let i=0;i<S.length;i++){const x=S[i].items.find(y=>y.k=="openmeal"&&fits(item,y.c));if(x)return put(i,x)}
 // 3) a new lunch / dinner / dessert slot on a day that doesn't have one yet
 const add=(lab,only)=>{for(let i=0;i<S.length;i++){const last=i==L(T),tm=lab=="Lunch"&&(last||i==0&&gd(T)!=0)?"12:45":lab=="Lunch"?"13:00":lab=="Dinner"?"19:30":"16:30",m=mm(tm);
   if((last&&lab!="Lunch")||(i==0&&m<12*60)||blocked(T,i,m))continue;/* last day: lunch after checkout, before the flight */
   if(S[i].items.some(x=>(x.k=="food"||x.k=="openmeal")&&MK[x.c]==MK[lab]))continue;if(!gapOk(S[i],m,45))continue;
   S[i].items.push({t:tm,k:"food",c:lab,n:only.n,new:true});sortD(S[i]);return`${only.n} → Day ${i+1}, ${lab.toLowerCase()} ${tm}`}return null};
 for(const lab of["Dinner","Lunch","Coffee & dessert"])if(fits(item,lab)){const r=add(lab,item);if(r)return r}
 // 4) dinner-only and every dinner is taken: move a dinner restaurant that also does lunch over to lunch
 if(fits(item,"Dinner"))for(let i=0;i<S.length;i++)for(const x of S[i].items){const o=x.k=="food"&&MK[x.c]=="d"&&byName(T,x.n);
  if(o&&fits(o,"Lunch")&&add("Lunch",o)){const r=put(i,x);return r+` (${o.n} moved to lunch)`}}
 // 5) nowhere it fits: list it as an alternative for an existing meal of the right kind
 for(const lab of["Dinner","Lunch","Breakfast"].filter(l=>fits(item,l)))for(let i=0;i<S.length;i++){const x=S[i].items.find(y=>(y.k=="food"||y.k=="bfast")&&MK[y.c]==MK[lab]);
  if(x){S[i].items.push({t:x.t,k:"food",c:lab+" (alternative)",n:item.n,new:true});sortD(S[i]);return`${item.n} → Day ${i+1}, alternative ${lab.toLowerCase()} option at ${x.t}`}}
 const i=fits(item,"Lunch")?L(T):0,lab=fits(item,"Lunch")?"Lunch":"Dinner",tm=lab=="Lunch"?"12:45":"19:00";
 S[i].items.push({t:tm,k:"food",c:lab,n:item.n,new:true});sortD(S[i]);return`${item.n} → Day ${i+1}, ${lab.toLowerCase()} ${tm}`}
const insert=(T,k,item)=>k=="acts"?insertAct(T,item):insertFood(T,item);
function sync(T,b){const log=[],S=T.sched;
 if(b.days!=T.days){build(T);return[`schedule re-laid out for ${T.days} days`]}
 for(const k of["food","acts"]){const o=b[k].map(x=>x.n),nn=T[k].map(x=>x.n),rem=o.filter(n=>!nn.includes(n)),add=nn.filter(n=>!o.includes(n)),m=Math.min(rem.length,add.length);
  for(let i=0;i<m;i++){let c=0;const nu=T[k].find(y=>y.n==add[i]);
   T.sched.forEach((d,di)=>d.items.forEach(x=>{if(x.k==k&&x.n==rem[i]&&(k!="food"||fits(nu,x.c.replace(" (alternative)",""))&&(!isBf(x)||bfastSpot(nu)))){x.n=add[i];x.new=true;c++;log.push(`Day ${di+1}, ${x.t}: ${rem[i]} → ${add[i]}`)}}));
   if(!c){T.sched.forEach(d=>vacate(d,x=>x.k==k&&x.n==rem[i]));log.push(insert(T,k,nu))}}
  for(let i=m;i<rem.length;i++)T.sched.forEach((d,di)=>vacate(d,x=>{const h=x.k==k&&x.n==rem[i];if(h)log.push(`removed ${rem[i]} from Day ${di+1}, ${x.t}`);return h}));
  for(let i=m;i<add.length;i++)log.push(insert(T,k,T[k].find(y=>y.n==add[i])))}
 if(b.hn!=hotel(T).n){S.forEach(d=>d.items.forEach(x=>{if(x.k=="in"||x.k=="out")x.new=true}));log.push(`hotel check-in/out now ${hotel(T).n}`)}
 return log}
function text(T,x){const h=hotel(T);return x.k=="bfast"?(/breakfast/i.test(h.d)?`${x.c} at ${h.n} (included)`:`${x.c} · coffee & something simple at ${h.n} or a café nearby`):x.k=="food"?`${x.c} · ${x.n}`:x.k=="acts"?x.n:x.k=="free"?"Free time & exploring":x.k=="openmeal"?`${x.c} — open (ask the concierge to add a spot)`:x.k=="in"?`Check in at ${hotel(T).n}`:x.k=="out"?`Check out of ${hotel(T).n}`:x.k=="game"?`GAME TIME: ${T.g.team} at ${T.g.opp}${plan(T).tba?" (kickoff time TBA — planned as an afternoon game)":""}`:x.x}
const WDN=["friday","saturday","sunday","monday","tuesday"];
const fmt=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const t12=m=>{const h=Math.floor(m/60),mi=m%60;return((h%12)||12)+(mi?":"+String(mi).padStart(2,"0"):"")+" "+(h<12?"AM":"PM")};
const stw=w=>w.length>4?w.replace(/s$/,""):w;
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
const SW=new Set("the a an my our event events activity activities thing things stop slot item from schedule itinerary on at day days please that this one and to of in for it its up back by until till into onto move push shift bump reschedule delay postpone change put make start end remove delete cancel drop skip nix scrap earlier later sooner hour hours minute minutes min mins half after before ahead forward only just also then can you could would like want me i is are be go do with been tonight morning afternoon evening noon get take out rid ditch eliminate set have switch slide pull same time".split(" "));
const RX=/\b(?:(at|to|until|till|by|from|around|about|in|for|during)\s+(?:the\s+)?)?(?:(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)(?![a-z])|(\d{1,2}):(\d{2})\b|(noon)\b|(morning|afternoon|evening)\b|(tonight)\b|(\d{1,2})\b(?![\d:]))/g;
function parse(T,raw){const o={days:[],clocks:[],rel:null,dir:0,bad:null};let s=" "+String(raw).toLowerCase().replace(/[’']/g,"")+" ";
 s=s.replace(/\b(?:(on|from|during|of|to|onto|into|for|until|till)\s+)?(?:the\s+)?(?:day\s*(\d)\b|(first day)|(last day|final day)|(game ?day)|(arrival day)|(friday|saturday|sunday|monday|tuesday)\b)/g,(m,pre,n,f,l,g,a,w)=>{let di=null;if(n)di=+n-1;else if(f||a)di=0;else if(l)di=L(T);else if(g)di=gd(T);else if(w)di=WDN.indexOf(w)-(T.days==2?1:0);
  if(di!=null&&di>=0&&di<T.days)o.days.push({di,pre:pre||""});else o.bad=m.trim();return" "});
 s=s.replace(/\b(?:(\d+(?:\.\d+)?)|(an?|one|two|three|half an?|a half))\s*(hours?|hrs?|minutes?|mins?)\b/g,(m,n,w,u)=>{const v=n?+n:({a:1,an:1,one:1,two:2,three:3,"half a":.5,"half an":.5,"a half":.5})[w];o.rel=v*(/^h/.test(u)?60:1);return" "});
 if(/\b(earlier|sooner|before|forward|ahead|up)\b/.test(s))o.dir=-1;else if(/\b(later|after|back|delay|postpone|push)\b/.test(s))o.dir=1;
 const src=s;s=s.replace(RX,(...a)=>{const off=a[a.length-2],m=a[0],pre=a[1]||"",h1=a[2],mi1=a[3],ap1=a[4],h2=a[5],mi2=a[6],noon=a[7],part=a[8],tn=a[9],bare=a[10];let c=null;
  if(h1)c={h:+h1,mi:+(mi1||0),ap:/^a/.test(ap1)?"am":"pm"};else if(h2)c={h:+h2,mi:+mi2,ap:null};else if(noon)c={m:720};else if(part)c={m:({morning:570,afternoon:900,evening:1170})[part]};else if(tn)c={m:1230};else if(bare&&/^(at|to|until|till|by|around)$/.test(pre))c={h:+bare,mi:0,ap:null,bare:true};
  if(!c)return m;c.pre=pre;c.the=/\bthe\s*$/.test(src.slice(0,off));o.clocks.push(c);return" "});
 return{o,tokens:nrm(s).split(" ").filter(w=>w&&!SW.has(w)&&!/^\d+$/.test(w))}}
function roles(o,intent){let sd=null,dd=null,sc=null,dc=null;
 for(const d of o.days){if(/^(on|from|during|of)$/.test(d.pre))sd=d.di;else if(/^(to|onto|into|for|until|till)$/.test(d.pre))dd=d.di;else if(intent=="remove")sd=d.di;else if(o.days.length==1)dd=d.di;else if(sd==null)sd=d.di;else dd=d.di}
 const cl=o.clocks;if(intent=="remove"){if(cl[0])sc=cl[0]}else if(cl.length>=2){sc=cl[0];dc=cl[cl.length-1]}else if(cl.length==1){if(cl[0].the&&!cl[0].pre)sc=cl[0];else dc=cl[0]}
 return{sd,dd,sc,dc}}
function clockMin(c,ref){if(c.m!=null)return c.m;const mi=c.mi||0;let h=c.h;if(c.ap=="am")return(h%12)*60+mi;if(c.ap=="pm")return(h%12+12)*60+mi;if(h>=13||h==0)return h*60+mi;
 const a=(h%12)*60+mi,b=(h%12+12)*60+mi,cs=[a,b].filter(x=>x>=420&&x<=1410);return cs.length?cs.reduce((p,q)=>Math.abs(q-ref)<Math.abs(p-ref)?q:p):a}
const immovable=x=>x.k=="in"||x.k=="out"||x.k=="game"||(x.k=="fixed"&&/^Fly /.test(x.x||""));
function find(T,tokens,sd,sc){const qs=tokens.map(stw),out=[];let bs=0;
 T.sched.forEach((d,di)=>d.items.forEach(x=>{if(sd!=null&&di!=sd)return;if(sc){const sm=clockMin(sc,mm(x.t));if(Math.abs(mm(x.t)-sm)>20)return}
  const tt=nrm(text(T,x)).split(" ").map(stw);let n=0;qs.forEach(q=>{if(tt.some(w=>w==q||(q.length>3&&w.length>3&&(w.startsWith(q)||q.startsWith(w)))))n++});
  if(qs.length&&!n)return;if(!qs.length&&sd==null&&!sc)return;if(n>bs)bs=n;out.push({di,x,n})}));
 return out.filter(r=>r.n==bs)}
const describe=(T,r)=>`Day ${r.di+1} ${t12(mm(r.x.t))} “${text(T,r.x)}”`;
function valid(T,di,m,x){const last=di==L(T),first=di==0,g=gd(T)==di,S=T.sched,ci=(S[0].items.find(y=>y.k=="in")||{t:"14:00"}).t,meal=x.k=="food";
 if(m<420)return"that’s earlier than 7:00 AM";if(m>1410)return"that’s later than 11:30 PM";
 if(last&&m>11*60+15)return`Day ${di+1} is your travel day — you check out at 12:00 and fly at 15:00, so events need to finish before about 11:15`;
 if(first&&m<mm(ci)+(meal?-90:30))return`Day 1 is your arrival day — you check in at ${t12(mm(ci))}`;
 if(meal){const f=byName(T,x.n),lb=mealLabel(m,last);if(f&&!fits(f,lb))return`${x.n} doesn’t serve ${lb=="Coffee & dessert"?"food at that hour":lb.toLowerCase()}`}
 if(g){const p=plan(T);if(x.k=="fixed"&&m>=p.K)return`the pregame has to happen before the ${t12(p.K)} kickoff`;
  if(x.k!="fixed"&&m>p.pre-30&&m<p.end+30)return`Day ${di+1} is game day — the pregame (${t12(p.pre)}) and the game (${t12(p.K)}–${t12(p.end)}) fill that window`}return null}
const gapEx=(d,m,gap,x)=>d.items.every(y=>y===x||Math.abs(mm(y.t)-m)>=gap);
function suggest(T,di,x,ref){for(let o=0;o<=720;o+=15)for(const sg of[1,-1]){const m=ref+sg*o;if(m>=420&&m<=(x.k=="food"?1290:1410)&&!valid(T,di,m,x)&&gapEx(T.sched[di],m,30,x))return m}return null}
const mealLabel=(m,last)=>m<630?(last?"Brunch":"Breakfast"):m<900?"Lunch":m<1020?"Coffee & dessert":m<1290?"Dinner":"Late bite";
function resolveFor(T,P,intent){const R=roles(P.o,intent),f=find(T,P.tokens,R.sd,R.sc);return{R,f}}
function pickMsg(T,f,verb){return{asks:[`Which one should I ${verb}? ${f.slice(0,5).map(r=>describe(T,r)).join("; ")}.`],done:[],notes:[]}}
function tryMove(T,raw){const c=String(raw).toLowerCase(),P=parse(T,raw),o=P.o;
 const MV=/\b(move|reschedule|push|shift|bump|postpone|delay|slide|pull)\b|\b(make|start|have|do|get)\b.*\b(earlier|later|sooner)\b/.test(c);
 const SW2=/\b(change|switch|put|set|make|have|swap)\b/.test(c)&&(o.clocks.length||o.days.length)&&!/\b(hotel|flights?|tickets?|seats?|budget|price|total|under)\b/.test(c);
 if(!(MV||SW2))return null;if(!o.clocks.length&&!o.days.length&&o.rel==null&&!o.dir)return null;
 if(o.bad)return{done:[],notes:[`your trip only has ${T.days} days (${o.bad} isn’t one of them)`],asks:[]};
 if(!P.tokens.length){const r0=roles(o,"move");if(r0.sd==null&&!r0.sc)return{done:[],notes:[],asks:["Which event should I move? Tell me its name (e.g. “dinner on Day 1” or “the museum”)."]}}
 const{R,f}=resolveFor(T,P,"move");
 if(!f.length&&/\b(flights?|fly|flying|check ?-?in|check ?-?out|checkout|tip ?-?off|the game)\b/.test(c))return{done:[],notes:["flights, hotel check-in/out and the game are fixed and can’t be moved (ask me to change the hotel or the trip length instead)"],asks:[]};
 if(!f.length)return{done:[],notes:[`I couldn’t find “${P.tokens.join(" ")||"that"}” in your daily schedule`],asks:[]};
 if(f.length>1)return pickMsg(T,f,"move");
 const r=f[0],x=r.x;if(immovable(x))return{done:[],notes:[`${text(T,x)} is fixed (flights, hotel check-in/out and the game can’t be moved — ask me to change the hotel or trip length instead)`],asks:[]};
 const ref=mm(x.t);let m2=null;
 if(R.dc)m2=clockMin(R.dc,ref);else if(o.rel!=null||o.dir)m2=ref+(o.dir||1)*(o.rel!=null?o.rel:60);
 const d2=R.dd!=null?R.dd:r.di;
 if(m2==null&&d2==r.di)return{done:[],notes:[],asks:[`Where should I move “${text(T,x)}” — a new time (e.g. “to 8pm”) or a different day (e.g. “to Day 3”)?`]};
 const notes=[];let why;
 if(m2==null){m2=ref;why=valid(T,d2,m2,x)||(gapEx(T.sched[d2],m2,30,x)?null:"busy");if(why){const sg=suggest(T,d2,x,ref);if(sg!=null){m2=sg;why=null;notes.push(`placed at ${t12(sg)}, the nearest open time that works on Day ${d2+1}`)}else{return{done:[],notes:[`I couldn’t find an open time for “${text(T,x)}” on Day ${d2+1}`],asks:[]}}}}
 else why=valid(T,d2,m2,x);
 if(why){const s=suggest(T,d2,x,m2);return{done:[],notes:[`I can’t put “${text(T,x)}” at ${t12(m2)} on Day ${d2+1} — ${why}${s!=null?`. Closest time that works: ${t12(s)} (say “move it to ${t12(s).toLowerCase()}” to confirm)`:""}`],asks:[]}}
 if(d2==r.di&&m2==ref)return{done:[],notes:[`“${text(T,x)}” is already at ${t12(ref)} on Day ${r.di+1}`],asks:[]};
 const near=T.sched[d2].items.find(y=>y!==x&&Math.abs(mm(y.t)-m2)<30);if(near)notes.push(`heads up: it’s within 30 minutes of “${text(T,near)}”`);
 const old=text(T,x);T.sched[r.di].items=T.sched[r.di].items.filter(y=>y!==x);x.t=fmt(m2);x.new=true;let rl="";
 if(x.k=="food"){const lb=mealLabel(m2,d2==L(T));if(lb!=x.c){rl=` (now listed as ${lb.toLowerCase()})`;x.c=lb}}
 T.sched[d2].items.push(x);sortD(T.sched[d2]);
 return{done:[`${text(T,x)}: ${r.di==d2?"":`Day ${r.di+1} → Day ${d2+1}, `}${t12(ref)} → ${t12(m2)}${rl}`],notes,asks:[]}}
function tryRemove(T,raw){const c=String(raw).toLowerCase();if(!/\b(remove|delete|cancel|drop|skip|get rid|take out|ditch|scrap|nix|eliminate)\b/.test(c))return null;if(/\b(hotels?|flights?|tickets?|seats?|budget|price|restaurants?|activities)\b/.test(c)&&!/\b(dinner|lunch|breakfast|brunch)\b/.test(c))return null;
 const P=parse(T,raw);if(P.o.bad)return{done:[],notes:[`your trip only has ${T.days} days (${P.o.bad} isn’t one of them)`],asks:[]};
 const{R,f}=resolveFor(T,P,"remove");if(!f.length){if(!P.tokens.length&&(R.sd!=null||R.sc))return{done:[],notes:[`I couldn’t find an event ${R.sc?"around that time ":""}${R.sd!=null?"on Day "+(R.sd+1):"in your schedule"}`],asks:[]};return null}if(f.length>1)return pickMsg(T,f,"remove");
 const r=f[0],x=r.x;if(immovable(x))return{done:[],notes:[`${text(T,x)} is fixed — flights, hotel check-in/out and the game can’t be removed (ask me to change the hotel or the trip length instead)`],asks:[]};
 let extra="";const nm=x.n;
 if(x.k=="acts"||x.k=="food"){const k=x.k,it=T[k].find(y=>y.n==nm);T[k]=T[k].filter(y=>y.n!=nm);T.sched.forEach(d=>vacate(d,y=>y.k==k&&y.n==nm));if(it)extra=` (saves ${$(it.p)})`}
 else T.sched[r.di].items=T.sched[r.di].items.filter(y=>y!==x);
 return{done:[`removed ${describe(T,{di:r.di,x:{...x,k:x.k=="acts"||x.k=="food"?x.k:x.k}}).replace(/ “.*”$/,"")} “${text(T,x)}”${extra}`],notes:[],asks:[]}}
function info(T,raw){const c=String(raw).toLowerCase();if(!/\b(what|whats|show|list|tell me|display|give me|see)\b/.test(c))return null;if(/\b(add|remove|move|change|swap|replace|cancel|make|push|reschedule|drop|get me)\b/.test(c))return null;
 const P=parse(T,raw);if(!P.o.days.length&&!/\b(schedule|itinerary|agenda)\b/.test(c))return null;
 const ds=P.o.days.length?P.o.days.map(d=>d.di):T.sched.map((d,i)=>i);
 return ds.map(di=>`Day ${di+1}: `+T.sched[di].items.map(x=>`${t12(mm(x.t))} ${text(T,x)}`).join(" · ")).join("\n")+"\n(I haven’t changed anything.)"}
return{build,sync,text,tryMove,tryRemove,info}})();
