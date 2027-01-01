const Svc={games:async()=>GAMES,catalog:async c=>CITY[c]||gen(c),
/* Budget-aware build: start from the best options each budget share can afford, then fitBudget() trims to the budget. */
async build(P){const g=GAMES.find(x=>x.id==P.gid),cat=await Svc.catalog(g.city),w=STY[P.style],B=P.budget,nights=P.days-1,lux=P.style.startsWith("Lux");
cat.hot.sort((a,b)=>a.p-b.p);
const share=lux?{flight:.35,hotel:.45,ticket:.25}:{flight:.3,hotel:.35,ticket:.18};
const best=(prices,cap)=>{let i=0;prices.forEach((p,j)=>{if(p<=cap)i=j});return i};
const tier={flight:best(FL.map(f=>f[1]),B*share.flight),hotel:best(cat.hot.map(h=>h.p*nights),B*share.hotel),ticket:best(TK.map(t=>t[1]),B*share.ticket)};
/* Value-first picks: among the places that fit the per-meal / per-activity budget, take the highest-rated (q),
   so a small budget gets the best cheap spots, and a big budget gets the best places overall. */
const Q=x=>x.q==null?7:x.q,top=a=>[...a].sort((x,y)=>Q(y)-Q(x)||y.p-x.p);
const actCap=Math.max(20,B*.03),by=(a,t)=>[...a].sort((x,y)=>((y.t.includes(t)?20:0)+(y.p<=actCap?15:0)+Q(y))-((x.t.includes(t)?20:0)+(x.p<=actCap?15:0)+Q(x)));
const meal=Math.max(15,B*.025),luxCap=B*.05;
/* As many restaurants as the trip has meal slots for (3 on a 2-day trip), and no more dinner-only places than nights. */
const nF=P.days==2?3:4,dOnly=r=>(r.m||(r.t=="lux"?"d":"ld"))=="d",luxPicks=lux&&B>=2000?top(cat.rest.filter(r=>r.t=="lux"&&r.p<=luxCap)).slice(0,2):[];
const food=[];for(const r of [...luxPicks,...top(cat.rest.filter(r=>r.p<=meal*1.25&&(lux||r.t!="lux"))),...[...cat.rest].sort((a,b)=>a.p-b.p)]){
 if(food.length>=nF)break;if(food.includes(r)||(dOnly(r)&&food.filter(dOnly).length>=nights))continue;food.push(r)}
return{g,days:P.days,budget:B,style:P.style,cat,tier,food,acts:by(cat.act,w).slice(0,3),chat:[{a:1,t:"Hi! I’m your AWAYDAY concierge (demo). Tell me what to change and I’ll update only that part (and the budget). Say “undo” to step back."}],flash:[]}},
concierge:(T,q)=>Concierge.run(T,q)};
function fitBudget(T){const B=T.budget;if(total(T)>B)Concierge.fit(T,B,["hotel","ticket","food","flight","acts"]);
 const t=total(T);T.chat.push({a:1,t:t<=B?`Built to fit your ${$(B)} budget: about ${$(t)} per person, ${$(B-t)} to spare.`:`Heads up: the most affordable ${T.days}-day version of this trip I can build is ${$(t)} per person, which is over your ${$(B)} budget. Try a shorter trip or a higher budget.`});return T}
const _b=Svc.build;Svc.build=async P=>fitBudget(tailor(await _b(P)));
/* ===== COMPONENTS ===== */
const art=(s,st)=>{let r=s*7919,R=()=>(r=(r*9301+49297)%233280)/233280,b="";for(let i=0;i<16;i++){const h=25+R()*80;b+=`<rect x="${i*27-6}" y="${210-h}" width="${14+R()*18}" height="${h}" fill="#0B1F3A" opacity=".${5+i%4}"/>`}
const h=[18,215,200,280,330][s%5];return`<svg class="art" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g${s}${st}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1F3A"/><stop offset=".6" stop-color="hsl(${h} 65% 38%)"/><stop offset="1" stop-color="#FF6A13"/></linearGradient></defs><rect width="400" height="200" fill="url(#g${s}${st})"/>${b}${st?`<g fill="#fff" opacity=".95"><path d="M70 175 Q200 95 330 175Z" fill="#16407a"/><ellipse cx="200" cy="175" rx="130" ry="14" fill="#2c5ea8"/><path d="M85 170 Q200 112 315 170" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>${[60,110,290,340].map(x=>`<rect x="${x}" y="70" width="3" height="105"/><rect x="${x-9}" y="62" width="21" height="9" fill="#ffe9b8"/>`).join("")}</g><g fill="#ffe9b8" opacity=".2"><path d="M50 70 L200 175 L100 70Z M350 70 L200 175 L300 70Z"/></g>`:""}</svg>`};
/* ===== PHOTOS: slot key -> image file in /images. A slot without a photo shows generated skyline art. ===== */
const PH={
"stad:Smoothie King Center":"images/stad-smoothie-king-center.jpg",
"stad:Kaseya Center":"images/stad-kaseya-center.jpg",
"stad:Allegiant Stadium":"images/stad-allegiant-stadium.jpg",
"stad:Empower Field":"images/stad-empower-field.jpg",
"stad:Empower Field at Mile High":"images/stad-empower-field.jpg",
"stad:Petco Park":"images/stad-petco-park.jpg",
"stad:Fenway Park":"images/stad-fenway-park.jpg",
"stad:Amalie Arena":"images/stad-amalie-arena.jpg",
"stad:T-Mobile Arena":"images/stad-t-mobile-arena.jpg",
"stad:Tottenham Hotspur Stadium":"images/stad-tottenham-hotspur-stadium.jpg",
"stad:BMO Stadium":"images/stad-bmo-stadium.jpg",
"sky:New Orleans":"images/sky-new-orleans.jpg",
"sky:Miami":"images/sky-miami.jpg",
"sky:Las Vegas":"images/sky-las-vegas.jpg",
"sky:Denver":"images/sky-denver.jpg",
"sky:San Diego":"images/sky-san-diego.jpg",
"sky:Boston":"images/sky-boston.jpg",
"sky:Tampa":"images/sky-tampa.jpg",
"sky:London":"images/sky-london.jpg",
"sky:Los Angeles":"images/sky-los-angeles.jpg"};
const re=()=>{const y=scrollY;render();scrollTo(0,y)};
/* NFL city & stadium photos (js/photos.js): real Wikimedia Commons photos, credited in the caption and on #/credits. */
const PCRED={};PHOTOS.forEach(p=>{if(!PH[p.k])PH[p.k]=p.src;PCRED[p.k]=p});
const slotIn=(k,l,s,st)=>PH[k]?`<img src="${PH[k]}" alt="${esc(l)}" loading="lazy"><span class="cap">${esc(l)}${PCRED[k]?` · Photo: ${esc(PCRED[k].by)}, ${esc(PCRED[k].lic)}`:""}</span>`:art(s,st);
const slot=(k,l,s,st,h)=>`<div class="thumb slot"${h?` style="height:${h}px"`:""}>${slotIn(k,l,s,st)}</div>`;
const gameCard=g=>`<div class="card h">${slot("stad:"+g.arena,"Stadium · "+g.arena,g.id,1)}<div class="cb"><span class="tag">${g.sport} · ${g.real?"WEEK "+g.week+" · NEXT AWAY GAME":"SAMPLE"}</span> ${isFav(g.team)?'<span class="tag" style="background:var(--navy);color:#fff">★ My team</span>':""}<h3 style="margin:8px 0 2px">${g.team} @ ${g.opp.split(" ").pop()}</h3><div class="mut">${g.arena} · ${g.area||g.city}<br>${g.date}</div><br><button class="btn sm" data-game="${g.id}">Plan this trip</button></div></div>`;
const steps=()=>`<div class="grid steps">${[["Pick your game","Choose your sport, team and an away fixture."],["Tell us your vibe","Set days, budget and travel style — culture, nightlife, luxury, outdoors."],["Get your Awayday","Receive a full itinerary, then chat with the concierge to tweak it."]].map((s,i)=>`<div class="card cb"><div class="n">0${i+1}</div><h3>${s[0]}</h3><p class="mut">${s[1]}</p></div>`).join("")}</div>`;
/* ===== PAGES ===== */
let P={sport:"NBA",gid:1,days:3,budget:3000,style:"Local Culture"},T=null,TRIPS=[],filt="All";
const pages={
"/":()=>`<section class="hero"><svg class="art" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">${art(2,1).replace(/<\/?svg[^>]*>/g,"")}</svg><div class="in"><h1>Your Team.<br><em>Their City.</em><br>Your Weekend.</h1><p>AWAYDAY turns every away game into a weekend getaway. Pick your team and a road game, and we build a personalized trip — flights, hotel, tickets, food and things to do — around tip-off.</p><button class="btn" data-go="/plan">Plan Your Trip →</button><button class="btn ghost" data-demo>See the Bulls in New Orleans</button></div></section>
${teamsBlock(true)}<div class="wrap"><div class="sub"><div><h2>Upcoming away games</h2><p class="mut">${NFL_NEXT.length?"The next NFL away games on the 2026 schedule.":"Sample fixtures for demonstration."}</p></div><button class="btn dk sm" data-go="/explore">All games</button></div><div class="grid">${(NFL_NEXT.length?NFL_NEXT:GAMES).slice(0,4).map(gameCard).join("")}</div></div>
<div class="band"><div class="wrap"><h2>How it works</h2>${steps().replace(/card cb/g,"card cb\" style=\"background:#ffffff10;border-color:#ffffff22;color:#fff")}</div></div>
<div class="wrap"><h2>Popular sports destinations</h2><div class="grid">${["New Orleans","Las Vegas","Miami","Denver","San Diego","London"].map((c,i)=>`<div class="card dest slot" data-dest="${c}">${slotIn("sky:"+c,"City skyline · "+c,i+3,0)}<h3>${c}</h3></div>`).join("")}</div></div>`,
"/explore":()=>`<div class="wrap pg"><h2>Explore games</h2><div class="row" style="margin-top:16px">${["All",...(SIGNED&&ACCT&&(ACCT.teams||[]).length?["My Teams"]:[]),...SPORTS].map(s=>`<button class="pill ${s==filt?"on":""}" data-filt="${s}">${s}</button>`).join("")}</div><div class="grid">${GAMES.filter(g=>filt=="All"||(filt=="My Teams"?isFav(g.team):g.sport==filt)).map(gameCard).join("")}</div></div>`,
"/how":()=>`<div class="wrap pg"><h2>How AWAYDAY works</h2><p class="mut">Everything here runs on sample data in your browser. Later versions can plug in live schedules, travel APIs and an AI model.</p>${steps()}<br><button class="btn" data-go="/plan">Plan Your Trip →</button></div>`,
"/plan":()=>{const gs=GAMES.filter(g=>g.sport==P.sport),teams=teamsFor(P.sport);let g=GAMES.find(x=>x.id==P.gid&&x.sport==P.sport);
const team=g?g.team:teams.includes(P.team)?P.team:teams[0];if(!g)g=gs.find(x=>x.team==team);P.gid=g?g.id:null;P.team=team;
return`<div class="wrap pg"><h2>Build your Awayday</h2><br><div class="form">${myTeamsRow()}<div><label>Sport</label><div class="row">${SPORTS.map(s=>`<button class="pill ${s==P.sport?"on":""}" data-sport="${s}">${s}</button>`).join("")}</div></div>
<div class="two"><div><label for="team">Favorite team</label><select id="team">${teams.map(t=>`<option ${t==team?"selected":""}>${esc(t)}</option>`).join("")}</select></div><div><label for="gid">${g&&g.real?"Next away game & destination":"Away game & destination"}</label>${g?`<select id="gid">${gs.filter(x=>x.team==team).map(x=>`<option value="${x.id}">${x.team} @ ${x.opp} — ${x.area||x.city} (${x.date})</option>`).join("")}</select>`:`<p class="mut" style="margin:10px 0 0">No upcoming away game on the schedule for the ${esc(team)} yet.</p>`}</div></div>
<div class="two"><div><label>Weekend duration</label><select id="days">${[2,3,4,5].map(d=>`<option value="${d}" ${d==P.days?"selected":""}>${d} days / ${d-1} nights</option>`).join("")}</select></div><div><label>Budget per person: <b id="bv">${$(P.budget)}</b></label><input type="range" id="budget" min="500" max="6000" step="100" value="${P.budget}"></div></div>
<div><label>Travel style</label><div class="row">${Object.keys(STY).map(s=>`<button class="chip ${s==P.style?"on":""}" data-style="${s}">${s}</button>`).join("")}</div></div>
<div><button class="btn ${g?"":"off"}" style="font-size:17px;padding:15px 30px" ${g?"data-build":"disabled"}>Build My Awayday</button></div></div></div>`},
"/trip":()=>{if(!T)return pages["/plan"]();const c=costs(T),tot=total(T),over=tot-T.budget,h=hotel(T),fl=k=>T.flash.includes(k)?"flash":"",g=T.g;
const item=(n,d,p,x="")=>`<div class="it ${x}"><div><b>${esc(n)}</b><div class="mut">${esc(d)}</div></div><div class="pr">${p}</div></div>`;
if(!T.sched)Sched.build(T);const GD=T.days==2?0:1,sch=T.sched.map((d,i)=>`<div class="day"><h4>Day ${i+1}${i==GD?" · Game day":i==0?" · Arrival":i==T.days-1?" · Departure":""}</h4>${d.items.map((x,ii)=>`<b>${x.t}</b><span class="${x.new?"flash":""}${TripMap.has(T,x)?" tm-link":""}"${TripMap.has(T,x)?` data-tmstep="${i}:${ii}" title="Show on the map"`:""}>${esc(Sched.text(T,x))}${x.new?' <span class="tag">NEW</span>':""}</span>`).join("")}</div>`);
return`<div class="wrap pg"><div class="demo">⚠ Demonstration itinerary — sample data only. Nothing here is real inventory and nothing has been booked.</div>${T.profiled?`<div class="demo" style="background:#0B1F3A12;border-color:var(--navy2)">✓ <b>Tailored to your profile</b>${T.from?` · flying from ${esc(T.from)}${T.fromCode?" ("+esc(T.fromCode)+")":""}`:""}${(T.interests||[]).length?` · interests: ${T.interests.map(esc).join(", ")}`:""}</div>`:""}
<div class="sub"><div><span class="tag">${T.style} · ${T.days} days</span><h2 style="margin-top:8px">${T.g.team} @ ${T.g.city}</h2></div><div class="row"><button class="btn dk sm" data-go="/plan">Edit preferences</button><button class="btn sm" data-save>${saveLbl()}</button></div></div>
<div class="lay"><div>
<div class="sec"><h3>Game & stadium</h3><div class="card"><div class="two" style="gap:0">${slot("stad:"+g.arena,"Stadium · "+g.arena,g.id,1,170)}${slot("sky:"+g.city,"City skyline · "+g.city,g.id+3,0,170)}</div>${item(g.team+" vs "+g.opp,g.arena+", "+(g.area||g.city)+" · "+g.date,g.sport)}</div></div>
<div class="sec"><h3>Flights & transport</h3><div class="card">${item((T.from||g.from)+(T.fromCode?" ("+T.fromCode+")":"")+" ⇄ "+g.city,FL[T.tier.flight][0]+" · Fri morning out, Sun return (sample)",$(FL[T.tier.flight][1]),fl("flight"))}${item("Local transport","Rideshare + streetcar/transit pass",$(c["Local transport"]))}</div></div>
<div class="sec"><h3>Hotel</h3><div class="card">${item("★ "+h.n+" (selected)",h.d+" · "+(T.days-1)+" nights",$(h.p)+"/night",fl("hotel"))}<div class="it mut">Other options: ${esc(T.cat.hot.filter(x=>x.n!=h.n).map(x=>x.n+" "+$(x.p)).join(" · "))}</div></div></div>
<div class="sec"><h3>Game tickets</h3><div class="card">${(()=>{const s=Seats.info(T);return item(s.label,g.arena+" · "+s.sec+" · sample pricing, not for sale",$(s.p),fl("ticket"))+'<div class="it" style="justify-content:center">'+Seats.map(T)+"</div>"})()}</div></div>
<div class="sec"><h3>Restaurants</h3><div class="card ${fl("food")}">${T.food.map(r=>item(r.n,r.d+" · "+(r.t=="lux"?"Fine dining":r.t=="custom"?"Your request":"Local favorite"),$(r.p))).join("")}</div></div>
<div class="sec"><h3>Attractions & activities</h3><div class="card ${fl("acts")}">${T.acts.map(a=>item(a.n,a.d+" · "+(a.t=="custom"?"Your request":a.t),$(a.p))).join("")}</div></div>
<div class="sec"><h3>Daily schedule</h3><div class="card">${sch.join("")}</div></div>
${TripMap.html(T)}
</div><aside class="side"><div class="card cb"><h3>Estimated total</h3><div style="font:800 46px 'Barlow Condensed';color:var(--or)">${$(tot)}</div><div class="mut">per person · budget ${$(T.budget)}</div><div class="bar"><i style="width:${Math.min(100,tot/T.budget*100)}%"></i></div><div class="mut" style="color:${over>0?"#d62828":"var(--mut)"}">${over>0?"Over budget by "+$(over):$(-over)+" under budget"}</div><br>${Object.entries(c).map(([k,v])=>`<div class="sub" style="font-size:14px;border-top:1px solid var(--line);padding:5px 0"><span>${k}</span><b>${$(v)}</b></div>`).join("")}</div>
<div class="card"><div class="cb" style="padding-bottom:0"><h3>AI Concierge</h3><span class="mut">Demo rules engine — edits your plan live</span></div><div class="chat" id="chat">${T.chat.map(m=>`<div class="m ${m.a?"a":"u"}">${esc(m.t)}</div>`).join("")}</div><div class="cb"><div class="row" style="margin-bottom:10px">${["Find me a cheaper hotel","Add more local restaurants","Replace an activity with something outdoors","Make only the restaurants more luxurious","Make the trip more luxurious","Reduce the overall budget","Keep the trip under $2,500","Move Day 1 dinner to 8pm","Remove the pregame","Get sideline seats","Undo"].map(q=>`<button class="pill" style="font-size:12px;padding:5px 10px" data-ask="${q}">${q}</button>`).join("")}</div><div class="row" style="flex-wrap:nowrap"><input type="text" id="q" placeholder="e.g. add a seafood restaurant, remove the museum…"><button class="btn" data-send>Send</button></div></div></div></aside></div>
<div class="card cb savebar"><div><h3>Happy with this trip?</h3><p class="mut" style="margin:4px 0 0">${SIGNED&&ACCT?(T.sid&&TRIPS.some(x=>x.sid==T.sid)?"This trip is in My Trips. Save again to keep your latest changes.":"Save it to My Trips. You can open it later and keep changing it."):"Sign in to save this trip to My Trips."}</p></div><button class="btn" data-save>${saveLbl()}</button></div></div>`},
"/trips":()=>{if(!SIGNED||!ACCT)return`<div class="wrap pg"><h2>My trips</h2><p class="mut">Sign in to see the trips you’ve saved.</p><button class="btn" data-auth="Sign In">Sign In</button> <button class="btn dk" data-auth="Get Started">Get Started</button></div>`;
return`<div class="wrap pg"><h2>My trips</h2>${teamsBlock(false)}${TRIPS.length?`<div class="grid">${TRIPS.map(t=>`<div class="card h">${slot("stad:"+t.g.arena,"Stadium · "+t.g.arena,t.g.id,1)}<div class="cb"><span class="tag">SAVED · DEMO</span><h3 style="margin:8px 0 2px">${esc(t.g.team)} @ ${esc(t.g.city)}</h3><div class="mut">${esc(t.g.date)}<br>${t.days} days · ${esc(t.style)} · ${$(total(t))} per person<br><span style="font-size:13px">Saved ${new Date(t.saved).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}</span></div><br>${DELQ==t.sid?`<p style="margin:0 0 8px"><b>Delete this trip?</b> This can’t be undone.</p><button class="btn sm" style="background:#d62828" data-delok="${t.sid}">Yes, delete</button> <button class="btn dk sm" data-delno>Keep it</button>`:`<button class="btn sm" data-view="${t.sid}">Open</button> <button class="btn dk sm" data-del="${t.sid}">Delete</button>`}</div></div>`).join("")}</div>`:`<p class="mut">No saved trips yet. Plan a trip, make your changes, then tap <b>Save trip</b> at the bottom of the itinerary.</p><button class="btn" data-go="/plan">Plan a trip</button> <button class="btn dk" data-demo>Load the Bulls example</button>`}</div>`}};
/* ===== ACCOUNT & PROFILE (demo) =====
   Store = the only place that touches storage. Swap its 3 methods for a real auth + database later. */
const Store={load(){try{return JSON.parse(localStorage.getItem("ad_acct")||"null")}catch(e){return null}},save(a){try{if(a)localStorage.setItem("ad_acct",JSON.stringify(a));else localStorage.removeItem("ad_acct")}catch(e){}},sess(v){try{if(v===undefined)return localStorage.getItem("ad_sess")=="1";localStorage.setItem("ad_sess",v?"1":"0")}catch(e){}return v}};
const CITIES=[["Chicago","ORD, MDW"],["New York","JFK, LGA, EWR"],["Boston","BOS"],["Miami","MIA, FLL"],["Los Angeles","LAX"],["Dallas","DFW, DAL"],["Atlanta","ATL"],["Denver","DEN"],["Seattle","SEA"],["San Francisco","SFO, OAK"],["Phoenix","PHX"],["Houston","IAH, HOU"],["Philadelphia","PHL"],["Washington, DC","DCA, IAD"],["Minneapolis","MSP"],["Detroit","DTW"],["Nashville","BNA"],["New Orleans","MSY"],["Las Vegas","LAS"],["San Diego","SAN"],["Tampa","TPA"],["Orlando","MCO"],["Charlotte","CLT"],["Salt Lake City","SLC"],["Portland","PDX"],["Austin","AUS"],["Kansas City","MCI"],["St. Louis","STL"],["Cleveland","CLE"],["Pittsburgh","PIT"],["Baltimore","BWI"],["Green Bay","GRB"],["Toronto","YYZ"],["London","LHR, LGW"],["Mexico City","MEX"]];
const INTERESTS=[["Beachgoer","🏖️"],["Clubber","🎧"],["Food Critic","🍽️"],["History Buff","🏛️"],["Outdoor Explorer","🥾"],["Museum Lover","🖼️"],["Live Music Fan","🎸"],["Golfer","⛳"],["Luxury Seeker","💎"],["Sports Nut","🏟️"],["Spa & Relax","🧖"],["Budget Hunter","💸"]];
const ITAG={"Beachgoer":["outdoor"],"Clubber":["night"],"Food Critic":[],"History Buff":["culture"],"Outdoor Explorer":["outdoor"],"Museum Lover":["culture"],"Live Music Fan":["night"],"Golfer":["outdoor"],"Luxury Seeker":["lux"],"Sports Nut":["sport"],"Spa & Relax":[],"Budget Hunter":[]};
const ISTYLE={"Beachgoer":"Beach & Nightlife","Clubber":"Beach & Nightlife","Food Critic":"Local Culture","History Buff":"Local Culture","Outdoor Explorer":"Golf & Outdoors","Museum Lover":"Local Culture","Live Music Fan":"Local Culture","Golfer":"Golf & Outdoors","Luxury Seeker":"Luxury & Fine Dining","Sports Nut":"Sports Fanatic","Spa & Relax":"Relaxed Getaway","Budget Hunter":"Local Culture"};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let ACCT=Store.load(),SIGNED=!!ACCT&&Store.sess()===true,AUTH={mode:"signin",step:1,dr:{home:{city:"",code:""},teams:[],ints:[]}},PF={};
const TEAMS=[...new Set(GAMES.map(g=>g.team))],isFav=t=>!!(SIGNED&&ACCT&&(ACCT.teams||[]).includes(t));
/* Saved trips: one list per account, kept in this browser (localStorage "ad_trips:<email>"). Swap for a database later. */
let DELQ=null,PEND=false;
const Trips={key:e=>"ad_trips:"+e,
 load(){TRIPS=[];DELQ=null;if(!SIGNED||!ACCT)return;try{TRIPS=JSON.parse(localStorage.getItem(Trips.key(ACCT.email))||"[]")}catch(e){TRIPS=[]}},
 store(){if(!ACCT)return false;try{localStorage.setItem(Trips.key(ACCT.email),JSON.stringify(TRIPS));return true}catch(e){return false}},
 drop(email){try{localStorage.removeItem(Trips.key(email))}catch(e){}},
 save(T){if(!T.sid)T.sid="t"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);T.saved=Date.now();
  const c=structuredClone(T);delete c.hist;c.flash=[];if(c.sched)c.sched.forEach(d=>d.items.forEach(x=>x.new=false));
  const i=TRIPS.findIndex(x=>x.sid==c.sid);if(i>-1)TRIPS[i]=c;else TRIPS.unshift(c);return Trips.store()},
 del(sid){TRIPS=TRIPS.filter(x=>x.sid!=sid);DELQ=null;Trips.store()}};
const saveLbl=()=>!SIGNED||!ACCT?"Sign in to save":T&&T.sid&&TRIPS.some(x=>x.sid==T.sid)?"Save changes":"Save trip";
/* After sign-in: if the visitor tapped Save while signed out, save that trip now and show My Trips. */
function afterAuth(){if(!PEND||!T)return false;PEND=false;Trips.save(T);go("/trips");render();return true}
Trips.load();
const cityCodes=c=>{const m=CITIES.find(x=>x[0].toLowerCase()==String(c).trim().toLowerCase());return m?m[1]:""};
const persist=()=>Store.save(ACCT);
function styleFromInts(ints){const n={};(ints||[]).forEach(i=>{const s=ISTYLE[i];if(s)n[s]=(n[s]||0)+1});const e=Object.entries(n).sort((a,b)=>b[1]-a[1]);return e[0]?e[0][0]:null}
function applyDefaults(){if(!ACCT)return;const t=(ACCT.teams||[])[0],g=t&&GAMES.find(x=>x.team==t);if(g){P.sport=g.sport;P.gid=g.id}const s=styleFromInts(ACCT.interests);if(s&&!P.st)P.style=s}
function tailor(T){const A=SIGNED&&ACCT?ACCT:null;if(!A||!(A.home&&A.home.city||(A.interests||[]).length))return T;T.profiled=true;
 if(A.home&&A.home.city){T.from=A.home.city;T.fromCode=(A.home.code||"").split(/[ ,\/]+/).filter(Boolean)[0]||""}
 T.interests=[...(A.interests||[])];const tags=[];T.interests.forEach(i=>tags.push(...(ITAG[i]||[])));
 if(tags.length){const w=STY[T.style],cap=Math.max(20,T.budget*.03),sc=a=>(a.t.includes(w)?3:0)+tags.filter(t=>a.t.includes(t)).length+(a.p<=cap?1:0)+(a.q==null?7:a.q)/20;T.acts=[...T.cat.act].sort((a,b)=>sc(b)-sc(a)).slice(0,3)}
 if(T.interests.includes("Food Critic")||T.interests.includes("Luxury Seeker")){const lux=T.cat.rest.filter(r=>r.t=="lux"&&r.p<=Math.max(60,T.budget*.05)).sort((a,b)=>(b.q||7)-(a.q||7)),have=T.food.filter(r=>r.t=="lux").length;let need=Math.min(2,lux.length)-have;
  for(const l of lux){if(need<=0)break;if(T.food.some(f=>f.n==l.n))continue;const i=T.food.map(f=>f.t).lastIndexOf("local");if(i<0)break;T.food[i]=l;need--}}
 if(T.interests.includes("Budget Hunter")&&T.tier.hotel>0)T.tier.hotel--;
 return T}
function hdr(){const hb=document.getElementById("hb"),na=document.getElementById("navacct");if(!hb)return;
 if(SIGNED&&ACCT){const n=(ACCT.name||ACCT.email||"?").trim();hb.innerHTML=`<button class="btn ghost sm" data-go="/profile" title="My profile"><span class="av">${esc(n[0].toUpperCase())}</span><span class="nm">${esc(n.split(" ")[0])}</span></button><button class="btn ghost sm so" data-ac="signout">Sign Out</button>`;na.textContent="My Profile";na.removeAttribute("data-auth");na.setAttribute("data-go","/profile")}
 else{hb.innerHTML=`<button class="btn ghost sm si" data-auth="Sign In">Sign In</button> <button class="btn sm" data-auth="Get Started">Get Started</button>`;na.textContent="Sign In";na.removeAttribute("data-go");na.setAttribute("data-auth","Sign In")}}
function gameRow(gs){return gs.length?`<div class="grid">${gs.map(gameCard).join("")}</div>`:""}
function teamsBlock(home){
 if(!SIGNED||!ACCT)return home?`<div class="wrap" style="padding-bottom:0"><div class="card cb sub" style="align-items:center"><div><h3>Save your home base, teams &amp; travel style</h3><p class="mut" style="margin:6px 0 0">Create a free demo profile and AWAYDAY will plan your teams’ away games from your home airport.</p></div><button class="btn" data-auth="Get Started">Get Started</button></div></div>`:`<div class="card cb sub" style="align-items:center;margin:16px 0"><div><h3>Your teams’ away games</h3><p class="mut" style="margin:6px 0 0">Sign in to see your favorite teams’ schedules here.</p></div><button class="btn" data-auth="Sign In">Sign In</button></div>`;
 const fg=GAMES.filter(g=>isFav(g.team)),todo=!ACCT.onboarded?`<div class="demo" style="margin:0 0 14px">Finish setting up your profile to personalize every trip. <button class="btn sm" data-ac="resume">Continue setup</button></div>`:"";
 const body=(ACCT.teams||[]).length?gameRow(fg)+`<p class="mut" style="margin-top:14px">Showing sample fixtures for ${esc(ACCT.teams.join(", "))}. <a style="color:var(--or);cursor:pointer;font-weight:600" data-go="/profile">Edit teams</a></p>`:`<p class="mut">You haven’t picked any teams yet. <a style="color:var(--or);cursor:pointer;font-weight:600" data-go="/profile">Add your teams</a> to see their away games here.</p>`;
 const h=`${todo}<div class="sub"><div><h2 ${home?"":'style="font-size:32px"'}>${home?"Welcome back, "+esc((ACCT.name||"").split(" ")[0]||"fan"):"Your teams’ away games"}</h2>${home?`<p class="mut">Your teams’ upcoming away games${ACCT.home&&ACCT.home.city?" · flying from "+esc(ACCT.home.city)+(ACCT.home.code?" ("+esc(ACCT.home.code)+")":""):""}</p>`:""}</div><button class="btn dk sm" data-go="/plan">Plan a trip</button></div>`+body;
 return home?`<div class="wrap" style="padding-bottom:0">${h}</div>`:`<div style="margin:16px 0 28px">${h}</div>`}
function myTeamsRow(){if(!SIGNED||!ACCT||!(ACCT.teams||[]).length)return"";const cur=GAMES.find(x=>x.id==P.gid);
 return`<div><label>Your teams</label><div class="row">${ACCT.teams.map(t=>`<button class="pill ${cur&&cur.team==t?"on":""}" data-ac="myteam" data-v="${esc(t)}">★ ${esc(t)}</button>`).join("")}</div></div>`}
/* ===== TEAM SEARCH (sign-up step 2 + profile) =====
   ALL_TEAMS = all 32 NFL teams plus the teams in the other sports' sample fixtures. */
const ALL_TEAMS=(()=>{const m=new Map();Object.entries(NFL_TEAMS).forEach(([ab,[n,c]])=>m.set(n,{n,s:"NFL",c,ab}));GAMES.forEach(g=>{if(!m.has(g.team))m.set(g.team,{n:g.team,s:g.sport,c:g.from,ab:""})});
 return[...m.values()].sort((a,b)=>SPORTS.indexOf(a.s)-SPORTS.indexOf(b.s)||(a.n<b.n?-1:1))})();
const teamsFor=s=>ALL_TEAMS.filter(t=>t.s==s).map(t=>t.n);
const MAXT=6,TEAM_ACT={oteam:()=>AUTH.dr.teams,pteam:()=>ACCT?ACCT.teams=ACCT.teams||[]:[]};
function teamResults(act,q){const sel=TEAM_ACT[act](),words=String(q||"").toLowerCase().split(/\s+/).filter(Boolean);
 const hits=ALL_TEAMS.filter(t=>{const h=(t.n+" "+t.c+" "+t.s+" "+t.ab).toLowerCase();return words.every(w=>h.includes(w))});
 if(!hits.length)return`<p class="mut" style="padding:12px;margin:0">No teams match “${esc(q)}”. Try a team name, a city or a league (NFL, NBA…).</p>`;
 let last="";return hits.map(t=>{const on=sel.includes(t.n),g=GAMES.find(x=>x.team==t.n),hd=!words.length&&t.s!=last?`<div class="tgh">${t.s}</div>`:"";last=t.s;
  return hd+`<button class="tr ${on?"on":""}" data-ac="${act}" data-v="${esc(t.n)}"><span><b>${esc(t.n)}</b><small>${t.s} · ${esc(t.c)}${g?` · next away: @ ${esc(g.opp.split(" ").pop())}, ${esc(g.date.split(" · ")[0])}`:t.s=="NFL"?" · no away game scheduled yet":""}</small></span><span class="ck">${on?"✓ Added":"+ Add"}</span></button>`}).join("")}
function teamPicker(act,q){const sel=TEAM_ACT[act]();
 return`<div class="row" style="margin:6px 0 10px">${sel.length?sel.map(t=>`<button class="chip on" data-ac="${act}" data-v="${esc(t)}" title="Remove">★ ${esc(t)} ✕</button>`).join(""):`<span class="mut">No teams picked yet.</span>`}</div>
 <input type="text" id="tq" data-act="${act}" placeholder="Search teams — e.g. Bears, Kansas City, NFL" value="${esc(q||"")}" autocomplete="off" aria-label="Search teams"><div class="tres" id="tq-res">${teamResults(act,q)}</div>`}
function chipsInts(sel,act){return`<div class="opts">${INTERESTS.map(i=>`<button class="opt ${sel.includes(i[0])?"on":""}" data-ac="${act}" data-v="${esc(i[0])}"><span style="font-size:22px">${i[1]}</span><br>${esc(i[0])}</button>`).join("")}</div>`}
const cityList=`<datalist id="cities">${CITIES.map(c=>`<option value="${esc(c[0])}">${esc(c[1])}</option>`).join("")}</datalist>`;
function renderDlg(){const m=AUTH.mode,dr=AUTH.dr;let h="";dlg.className=m=="onb"?"wide":"";
 const demo=`<p class="mut" style="font-size:13px">Demo only — your profile is saved in this browser, not on a server. No password in the prototype.</p>`,err=`<div id="ac-err" style="color:#d62828;font-size:14px;min-height:22px;margin-top:6px">${esc(AUTH.err||"")}</div>`;
 if(m=="signin")h=`<h3>Sign in</h3>${demo}<label for="ac-email">Email</label><input type="text" id="ac-email" placeholder="you@email.com" autocomplete="email" value="${esc(AUTH.email||"")}">${err}<div class="row" style="margin-top:8px"><button class="btn" data-ac="dosignin">Sign in</button><button class="btn dk" data-ac="tosignup">Create account</button><button class="pill" data-ac="close">Cancel</button></div>`;
 else if(m=="signup")h=`<h3>Create your account</h3>${demo}<label for="ac-name">First name</label><input type="text" id="ac-name" placeholder="Alex" value="${esc(AUTH.name||"")}"><br><br><label for="ac-email">Email</label><input type="text" id="ac-email" placeholder="you@email.com" autocomplete="email" value="${esc(AUTH.email||"")}">${err}${ACCT?`<p class="mut" style="font-size:13px">This browser already has a demo account (${esc(ACCT.email)}). Creating a new one replaces it.</p>`:""}<div class="row" style="margin-top:8px"><button class="btn" data-ac="dosignup">Create account</button><button class="btn dk" data-ac="tosignin">I have an account</button><button class="pill" data-ac="close">Cancel</button></div>`;
 else{const s=AUTH.step,dots=`<div class="dots">${[1,2,3].map(i=>`<i class="${i<=s?"on":""}"></i>`).join("")}</div>`;let body="",nxt="Continue",dis=false;
  if(s==1){body=`<h3>Where do you fly from?</h3><p class="mut">Your home base is the starting point for flights in every itinerary.</p><label for="ob-city">Home city</label><input type="text" id="ob-city" list="cities" placeholder="Start typing — e.g. Chicago" value="${esc(dr.home.city)}" autocomplete="off">${cityList}<br><br><label for="ob-code">Airport(s) <span class="mut">(optional)</span></label><input type="text" id="ob-code" placeholder="e.g. ORD, MDW" value="${esc(dr.home.code)}"><p class="mut" style="font-size:13px">Don’t see your city? Type it anyway and add your airport code.</p>${err}`}
  else if(s==2)body=`<h3>Who do you root for?</h3><p class="mut">Search for your favorite teams — every NFL team is here. Pick up to ${MAXT}; we’ll keep their next away games one tap away. <b>${dr.teams.length} of ${MAXT}</b> picked</p>${teamPicker("oteam",AUTH.tq)}${err}`;
  else{body=`<h3>How do you like to travel?</h3><p class="mut">Choose exactly three. <b>${dr.ints.length} of 3</b> chosen</p>${chipsInts(dr.ints,"oint")}${err}`;nxt="Finish";dis=dr.ints.length!=3}
  h=`${dots}${body}<div class="row" style="margin-top:18px">${s>1?`<button class="pill" data-ac="oback">Back</button>`:""}<button class="btn ${dis?"off":""}" data-ac="onext">${nxt}</button><button class="pill" data-ac="oskip">${s==3?"Skip for now":"Skip"}</button></div>`}
 dlg.innerHTML=h;if(!dlg.open)dlg.showModal()}
function openAuth(mode){AUTH.err="";AUTH.tq="";AUTH.mode=mode;if(mode=="onb"){AUTH.step=1;const a=ACCT||{};AUTH.dr={home:{city:(a.home&&a.home.city)||"",code:(a.home&&a.home.code)||""},teams:[...(a.teams||[])],ints:[...(a.interests||[])]}}renderDlg()}
function saveDraft(done){if(!ACCT)return;const d=AUTH.dr;ACCT.home=d.home.city.trim()?{city:d.home.city.trim(),code:d.home.code.trim().toUpperCase()}:null;ACCT.teams=[...d.teams];ACCT.interests=[...d.ints];if(done)ACCT.onboarded=true;persist()}
function finishOnb(){saveDraft(true);dlg.close();applyDefaults();hdr();if(!afterAuth()){go("/");render()}}
function setSigned(v){SIGNED=v;Store.sess(v);Trips.load();hdr()}
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
document.addEventListener("click",e=>{const t=e.target.closest("[data-ac]");if(!t)return;const a=t.dataset.ac,v=t.dataset.v,dr=AUTH.dr;
 const toggle=(arr,x,max)=>{const i=arr.indexOf(x);if(i>-1)arr.splice(i,1);else if(!max||arr.length<max)arr.push(x);else return false;return true};
 if(a=="close")dlg.close();
 else if(a=="tosignup"){AUTH.email=(document.getElementById("ac-email")||{}).value||AUTH.email;openAuth("signup")}
 else if(a=="tosignin"){AUTH.email=(document.getElementById("ac-email")||{}).value||AUTH.email;openAuth("signin")}
 else if(a=="dosignin"){const em=(document.getElementById("ac-email").value||"").trim().toLowerCase();AUTH.email=em;
  if(!emailOk(em)){AUTH.err="Enter a valid email address.";return renderDlg()}
  if(!ACCT||ACCT.email!=em){AUTH.err="No demo account for that email in this browser yet — create one to get started.";return renderDlg()}
  setSigned(true);if(!ACCT.onboarded)openAuth("onb");else{dlg.close();if(!afterAuth()){go("/");render()}}}
 else if(a=="dosignup"){const nm=(document.getElementById("ac-name").value||"").trim(),em=(document.getElementById("ac-email").value||"").trim().toLowerCase();AUTH.name=nm;AUTH.email=em;
  if(!nm){AUTH.err="Please enter your first name.";return renderDlg()}if(!emailOk(em)){AUTH.err="Enter a valid email address.";return renderDlg()}
  if(ACCT&&ACCT.email!=em)Trips.drop(ACCT.email);
  ACCT={name:nm,email:em,home:null,teams:[],interests:[],onboarded:false,created:Date.now()};persist();setSigned(true);openAuth("onb");render()}
 else if(a=="resume"){openAuth("onb")}
 else if(a=="signout"){setSigned(false);go("/");render()}
 else if(a=="oteam"){AUTH.err=toggle(dr.teams,v,MAXT)?"":`You can pick up to ${MAXT} teams — remove one first.`}
 else if(a=="oint"){if(!toggle(dr.ints,v,3)){AUTH.err="You can pick three — tap one to deselect it first.";}else AUTH.err=""}
 else if(a=="onext"){if(AUTH.step==1){if(!dr.home.city.trim()){AUTH.err="Tell us your home city (or tap Skip).";return renderDlg()}AUTH.err="";saveDraft();AUTH.step=2}else if(AUTH.step==2){saveDraft();AUTH.step=3}else{if(dr.ints.length!=3){AUTH.err="Choose exactly three.";return renderDlg()}return finishOnb()}}
 else if(a=="oskip"){if(AUTH.step<3){saveDraft();AUTH.step++}else return finishOnb()}
 else if(a=="oback"){AUTH.step--;AUTH.err=""}
 else if(a=="myteam"){const g=GAMES.find(x=>x.team==v),tm=ALL_TEAMS.find(x=>x.n==v);if(tm){P.sport=tm.s;P.team=v;P.gid=g?g.id:null;render()}return}
 else if(a=="pteam"){if(ACCT){ACCT.teams=ACCT.teams||[];PF.thint=toggle(ACCT.teams,v,MAXT)?"":`You can pick up to ${MAXT} teams — remove one first.`;persist();re()}return}
 else if(a=="pint"){if(ACCT){const ok=toggle(ACCT.interests,v,3);PF.hint=ok?"":"You can pick three — deselect one first.";persist();re()}return}
 else if(a=="delacct"){if(!PF.del){PF.del=true;re();return}Trips.drop(ACCT.email);ACCT=null;Store.save(null);setSigned(false);PF={};go("/");render();return}
 if(["oteam","oint","onext","oskip","oback"].includes(a))renderDlg()});
document.addEventListener("input",e=>{const i=e.target.id,v=e.target.value;
 if(i=="tq"){const act=e.target.dataset.act;if(act=="oteam")AUTH.tq=v;else PF.tq=v;const r=document.getElementById("tq-res");if(r){r.innerHTML=teamResults(act,v);r.scrollTop=0}}
 else if(i=="ob-city"){AUTH.dr.home.city=v;const c=cityCodes(v),cd=document.getElementById("ob-code");if(c&&cd&&(!AUTH.dr.home.code||AUTH.dr.home.codeAuto)){cd.value=c;AUTH.dr.home.code=c;AUTH.dr.home.codeAuto=true}}
 else if(i=="ob-code"){AUTH.dr.home.code=v;AUTH.dr.home.codeAuto=false}});
document.addEventListener("change",e=>{const i=e.target.id,v=e.target.value;if(!ACCT)return;
 if(i=="pf-city"){ACCT.home={city:v.trim(),code:ACCT.home&&ACCT.home.code||""};const c=cityCodes(v);if(c&&!ACCT.home.code){ACCT.home.code=c}if(!v.trim())ACCT.home=null;persist();re()}
 else if(i=="pf-code"){ACCT.home=ACCT.home||{city:"",code:""};ACCT.home.code=v.trim().toUpperCase();persist()}});
document.addEventListener("keydown",e=>{if(e.key=="Enter"&&(e.target.id=="ac-email"||e.target.id=="ac-name")){const b=dlg.querySelector("[data-ac^=dosign]");if(b)b.click()}});
pages["/profile"]=()=>{if(!SIGNED||!ACCT)return`<div class="wrap pg"><h2>My profile</h2><p class="mut">Sign in to save your home base, teams and travel interests.</p><button class="btn" data-auth="Sign In">Sign In</button> <button class="btn dk" data-auth="Get Started">Get Started</button></div>`;
 const A=ACCT,h=A.home||{city:"",code:""};
 return`<div class="wrap pg"><span class="tag">DEMO PROFILE · SAVED IN THIS BROWSER</span><h2 style="margin-top:8px">Hi, ${esc(A.name)}</h2><p class="mut">${esc(A.email)} · changes save automatically and personalize every itinerary you build.</p>
 <div class="card cb sec"><h3>Home base</h3><p class="mut">Flights in your itineraries start here.</p><div class="two"><div><label for="pf-city">Home city</label><input type="text" id="pf-city" list="cities" value="${esc(h.city)}" placeholder="e.g. Chicago">${cityList}</div><div><label for="pf-code">Airport(s)</label><input type="text" id="pf-code" value="${esc(h.code)}" placeholder="e.g. ORD, MDW"></div></div></div>
 <div class="card cb sec"><h3>Favorite teams</h3><p class="mut">Up to ${MAXT} — <b>${(A.teams||[]).length} of ${MAXT}</b> picked. These power “Your teams’ away games” and quick-pick trip planning.</p>${teamPicker("pteam",PF.tq)}<div class="mut" style="color:#d62828;min-height:22px;margin-top:8px">${esc(PF.thint||"")}</div></div>
 <div class="card cb sec"><h3>Travel interests</h3><p class="mut">Choose three — <b>${(A.interests||[]).length} of 3</b> chosen. They shape your default travel style and the activities and restaurants we pick.</p>${chipsInts(A.interests||[],"pint")}<div class="mut" style="color:#d62828;min-height:22px;margin-top:8px">${esc(PF.hint||"")}</div></div>
 <div class="sub" style="margin-top:22px"><div class="row"><button class="btn" data-ac="myplan" onclick="applyDefaults();go('/plan')">Plan a trip for my team</button><button class="btn dk" data-ac="signout">Sign Out</button></div><button class="pill" data-ac="delacct">${PF.del?"Click again to confirm deleting this demo account":"Delete demo account"}</button></div></div>`};

/* ===== ROUTER & EVENTS ===== */
const app=document.getElementById("app");
function render(){const r=(location.hash.slice(1)||"/");app.innerHTML=(pages[r]||pages["/"])();document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.go==r||(r=="/plan"&&0)));nav.classList.remove("open");scrollTo(0,0);hdr();if(r=="/trip")TripMap.mount(T)}
const go=p=>{location.hash=p},demo=async()=>{P={sport:"NBA",gid:1,days:3,budget:3000,style:"Local Culture"};T=await Svc.build(P);go("/trip");render()};
addEventListener("hashchange",render);burger.onclick=()=>nav.classList.toggle("open");
async function ask(q){if(!q.trim())return;T.chat.push({t:q});render0();const c=document.getElementById("chat");T.chat.push({a:1,t:"Updating your itinerary…"});render0();T.chat.pop();await Svc.concierge(T,q);render0()}
function render0(){const y=scrollY;app.innerHTML=pages["/trip"]();scrollTo(0,y);const c=document.getElementById("chat");c.scrollTop=1e5;TripMap.mount(T)}
document.addEventListener("click",async e=>{const t=e.target.closest("button,a,.dest,.logo");if(!t)return;const d=t.dataset;
if(d.go){go(d.go);if(location.hash=="#"+d.go)render()}
else if(d.auth){PEND=false;openAuth(d.auth=="Sign In"?"signin":"signup")}
else if("demo"in d)demo();
else if(d.game){const g=GAMES.find(x=>x.id==d.game);P.sport=g.sport;P.gid=g.id;go("/plan");render()}
else if(d.dest){const g=GAMES.find(x=>x.city==d.dest);if(g){P.sport=g.sport;P.gid=g.id;}go("/plan");render()}
else if(d.filt){filt=d.filt;render()}
else if(d.sport){const g=GAMES.find(g=>g.sport==d.sport);P.sport=d.sport;P.gid=g?g.id:null;P.team=g?g.team:null;render()}
else if(d.style){P.style=d.style;P.st=1;render()}
else if("build"in d){T=await Svc.build(P);go("/trip");render()}
else if(d.ask)ask(d.ask)
else if("send"in d){const q=document.getElementById("q");ask(q.value)}
else if("save"in d){if(!T)return;if(!SIGNED||!ACCT){PEND=true;openAuth("signin");return}
 if(Trips.save(T))document.querySelectorAll("[data-save]").forEach(b=>{b.textContent="Saved ✓"});else alert("Couldn’t save: this browser’s storage is full. Delete an old trip and try again.")}
else if(d.view){const s=TRIPS.find(x=>x.sid==d.view);if(s){T=structuredClone(s);go("/trip");render()}}
else if(d.del){DELQ=d.del;re()}
else if("delno"in d){DELQ=null;re()}
else if(d.delok){Trips.del(d.delok);re()}});
document.addEventListener("change",e=>{const i=e.target.id;if(i=="team"){const g=GAMES.find(g=>g.team==e.target.value);P.team=e.target.value;P.gid=g?g.id:null;render()}else if(i=="gid")P.gid=+e.target.value;else if(i=="days")P.days=+e.target.value});
document.addEventListener("input",e=>{if(e.target.id=="budget"){P.budget=+e.target.value;bv.textContent=$(P.budget)}});
document.addEventListener("keydown",e=>{if(e.key=="Enter"&&e.target.id=="q")ask(e.target.value)});
render();
pages["/credits"]=()=>`<div class="wrap pg"><h2>Photo credits</h2><p class="mut">NFL city and stadium photos are real photographs from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>, used under the free licenses listed (resized for the web). Other photos were supplied by the site owner.</p>
<div class="card cb" style="margin-top:16px">${PHOTOS.map(p=>`<div class="it"><div><b>${esc(p.k.replace(/^sky:/,"").replace(/^stad:/,""))}</b> <span class="mut">${p.k.startsWith("sky:")?"skyline":"stadium"}</span><div class="mut">Photo by ${esc(p.by)} · ${p.licUrl?`<a href="${esc(p.licUrl)}" target="_blank" rel="noopener">${esc(p.lic)}</a>`:esc(p.lic)} · <a href="${esc(p.page)}" target="_blank" rel="noopener">source</a></div></div></div>`).join("")}</div></div>`;
if(location.hash=="#/credits")render();
