/* ===== TRIP MAP =====
   A real street map of the itinerary: Leaflet + OpenStreetMap data, drawn with OpenFreeMap's free vector style
   (no API key, no usage limits). Falls back to standard OpenStreetMap tiles if the browser has no WebGL.
   Every schedule item that has a place (airport, hotel, stadium, restaurant, activity) becomes a numbered stop.
   You can step through the trip one stop at a time: each step draws the real street route from the previous stop
   (walking if it's close, driving otherwise) and shows distance and time.
   Coordinates come from js/geo.js. Routes come from the public OSRM servers. Drive times add city slowdown (x1.6) and 4 min for pickup/parking, since OSRM assumes empty roads (fine for a prototype; use a paid
   routing service such as Mapbox or Google for real traffic). If routing is unavailable, a dashed straight line is drawn. */
const TripMap=(()=>{
const ST={key:null,view:"all",step:0},RC={},WALK_KM=1.3;
const COL={air:"#5b6b82",hotel:"#0B1F3A",stad:"#FF6A13",food:"#16407a",acts:"#2a9d8f"};
const ICON={air:"✈",hotel:"🛏",stad:"🏟",food:"🍴",acts:"★"};
const t12=t=>{let[h,m]=t.split(":").map(Number);const ap=h>=12?"PM":"AM";h=h%12||12;return`${h}:${String(m).padStart(2,"0")} ${ap}`};
const at=(T,n)=>{const v=GEO.places[T.g.city+"|"+n];return v?[v[0],v[1]]:null};
/* Where each schedule item happens. Free time and open meal slots have no place. */
function where(T,x){const h=hotel(T),air=GEO.airports[T.g.city];
 if(x.k=="fixed"&&/^Fly /.test(x.x||""))return air&&{ll:[air[0],air[1]],type:"air",name:air[2]};
 if(x.k=="in"||x.k=="out"||x.k=="bfast")return{ll:at(T,h.n),type:"hotel",name:h.n};
 if(x.k=="game"||(x.k=="fixed"&&/^Pregame/.test(x.x||"")))return{ll:at(T,T.g.arena),type:"stad",name:T.g.arena};
 if(x.k=="food"||x.k=="acts")return{ll:at(T,x.n),type:x.k,name:x.n};
 return null}
/* Every schedule item, in order, with its place (if any). */
function steps(T){const out=[];T.sched.forEach((d,di)=>d.items.forEach((x,ii)=>{const w=where(T,x);out.push({di,ii,t:x.t,label:Sched.text(T,x),w:w&&w.ll?w:null,nomap:!!w&&!w.ll})}));return out}
const km=(a,b)=>{const R=6371,p=Math.PI/180,x=Math.sin((b[0]-a[0])*p/2)**2+Math.cos(a[0]*p)*Math.cos(b[0]*p)*Math.sin((b[1]-a[1])*p/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
const same=(a,b)=>a&&b&&km(a,b)<0.05;
async function route(a,b){const walk=km(a,b)<WALK_KM,k=a+";"+b+walk;if(RC[k])return RC[k];
 const base=walk?"https://routing.openstreetmap.de/routed-foot/route/v1/driving/":"https://router.project-osrm.org/route/v1/driving/";
 RC[k]=fetch(base+`${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`).then(r=>r.json()).then(j=>{const r=j.routes&&j.routes[0];if(!r)throw 0;
  return{ok:1,walk,line:r.geometry.coordinates.map(c=>[c[1],c[0]]),m:r.distance,s:walk?r.duration:r.duration*1.6+240}}).catch(()=>{delete RC[k];return{ok:0,walk,line:[a,b],m:km(a,b)*1000*1.3,s:km(a,b)*1000*1.3/(walk?1.3:9)}});
 return RC[k]}
const mi=m=>{const x=m/1609.34;return x<0.1?"<0.1 mi":(x<10?x.toFixed(1):Math.round(x))+" mi"},min=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+" min":Math.floor(m/60)+" h "+(m%60?m%60+" min":"")};
const gmaps=(a,b,walk)=>`https://www.google.com/maps/dir/?api=1&origin=${a[0]},${a[1]}&destination=${b[0]},${b[1]}&travelmode=${walk?"walking":"driving"}`;
/* Page section (placeholder; Leaflet mounts into it after render). */
function html(T){if(!T.sched)return"";const n=T.sched.length;
 return`<div class="sec" id="tmap-sec"><h3>Trip map</h3><div class="card tmap"><div class="tm-tabs"><button class="pill" data-tm="all">Whole trip</button>${T.sched.map((d,i)=>`<button class="pill" data-tm="d${i}">Day ${i+1}</button>`).join("")}</div>
 <div id="tmap"></div><div class="tm-step" id="tm-step"></div><div class="tm-note mut">Map data © OpenStreetMap contributors · map style OpenFreeMap · routes by OSRM · times are estimates without traffic.</div></div></div>`}
let map=null,layers=null;
const webgl=()=>{try{return!!document.createElement("canvas").getContext("webgl2")}catch(e){return false}};
function mount(T){const el=document.getElementById("tmap");if(!el||!T||!T.sched)return;
 if(typeof L=="undefined"){el.innerHTML='<div class="tm-off">The map couldn’t load (no internet connection?).</div>';return}
 const key=T.g.id+"|"+T.days;if(ST.key!=key){ST.key=key;ST.view="all";ST.step=0;ST.used=false}ST.fit=ST.used?"cur":"all"
 if(map){map.remove();map=null}
 map=L.map(el,{scrollWheelZoom:false,zoomControl:true});
 const osm='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
 if(L.maplibreGL&&webgl())L.maplibreGL({style:"https://tiles.openfreemap.org/styles/liberty",attribution:'<a href="https://openfreemap.org">OpenFreeMap</a> '+osm}).addTo(map);
 else L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:osm}).addTo(map);
 layers=L.layerGroup().addTo(map);draw(T)}
function stops(T,S){/* one marker per distinct place; numbered in visiting order */const out=[];S.forEach((s,i)=>{if(!s.w)return;let m=out.find(o=>same(o.ll,s.w.ll));if(!m){m={ll:s.w.ll,type:s.w.type,name:s.w.name,idx:[]};out.push(m)}m.idx.push(i)});return out}
function pin(n,type,on,dim){return L.divIcon({className:"",iconSize:[30,30],iconAnchor:[15,15],html:`<div class="tm-pin ${on?"on":""} ${dim?"dim":""}" style="--c:${COL[type]}"><span>${n}</span></div>`})}
async function draw(T){const S=steps(T),vis=ST.view=="all"?S.map((s,i)=>i):S.map((s,i)=>i).filter(i=>S[i].di==+ST.view.slice(1)),loc=vis.filter(i=>S[i].w);
 document.querySelectorAll("[data-tm]").forEach(b=>b.classList.toggle("on",b.dataset.tm==ST.view));
 layers.clearLayers();const panel=document.getElementById("tm-step");
 if(!loc.length){map.setView(GEO.places[T.g.city+"|"+T.g.arena]||[39.8,-98.6],11);panel.innerHTML=`<div class="mut">No mapped places for this day yet.</div>`;return}
 if(!loc.includes(ST.step))ST.step=loc[0];
 const cur=ST.step,pos=loc.indexOf(cur),prev=pos>0?loc[pos-1]:null,P=S.filter((s,i)=>loc.includes(i));
 /* faint path through the whole view, in visiting order */
 L.polyline(loc.map(i=>S[i].w.ll),{color:"#0B1F3A",weight:2,opacity:.25,dashArray:"4 6"}).addTo(layers);
 const ms=stops(T,loc.map(i=>S[i]));
 ms.forEach(m=>{const nums=m.idx.map(j=>j+1),on=m.idx.some(j=>loc[j]==cur),past=m.idx.every(j=>loc[j]<cur&&!on);
  const mk=L.marker(m.ll,{icon:pin(nums.length>2?nums[0]+"+":nums.join(","),m.type,on,false),zIndexOffset:on?1000:0,title:m.name,keyboard:false}).addTo(layers);
  mk.bindTooltip(`${ICON[m.type]} ${esc(m.name)}`,{direction:"top",offset:[0,-14]});mk.on("click",()=>{ST.used=true;const j=m.idx.find(j=>loc[j]>cur);ST.step=loc[j!=null?j:m.idx[0]];draw(T)})});
 const s=S[cur],a=prev!=null?S[prev].w.ll:null,b=s.w.ll;
 let leg=`<span class="mut">Start of ${ST.view=="all"?"the trip":"Day "+(s.di+1)}</span>`;
 const pts=[b];if(a&&!same(a,b)){pts.push(a);leg=`<span class="mut">Finding route…</span>`}else if(a)leg=`<span class="mut">Same place as the previous stop</span>`;
 const anim=ST.fit!="cur",fit=()=>{if(pts.length>1)map.fitBounds(L.latLngBounds(pts).pad(.25),{maxZoom:16,animate:anim});else map.setView(b,Math.max(map.getZoom()||0,14),{animate:anim})};
 if(ST.fit=="all")map.fitBounds(L.latLngBounds(loc.map(i=>S[i].w.ll)).pad(.15),{maxZoom:15,animate:false});else fit();
 const overview=ST.fit=="all";ST.fit=null;
 const nav=`<div class="tm-nav"><button class="btn dk sm" data-tmgo="-1" ${pos<=0?"disabled":""}>‹ Prev</button><span class="mut">Stop ${pos+1} of ${loc.length}</span><button class="btn sm" data-tmgo="1" ${pos>=loc.length-1?"disabled":""}>Next ›</button><button class="pill" data-tmfit style="font-size:12px;padding:5px 10px">Show all</button></div>`;
 const body=l=>`<div class="tm-cur"><div class="tm-dot" style="--c:${COL[s.w.type]}">${ICON[s.w.type]}</div><div><div class="mut" style="font-size:13px">Day ${s.di+1} · ${t12(s.t)}</div><b>${esc(s.label)}</b><div class="tm-leg">${l}</div></div></div>${nav}`;
 panel.innerHTML=body(leg);
 if(pts.length>1){const k=ST.key+cur+ST.view,r=await route(a,b);if(k!=ST.key+ST.step+ST.view||!map)return;
  L.polyline(r.line,{color:"#fff",weight:9,opacity:.9}).addTo(layers);const rl=L.polyline(r.line,{color:"#FF6A13",weight:5,dashArray:r.ok?null:"8 8"}).addTo(layers);
  /* re-fit to the real route once it arrives (roads can bend well outside the two pins) */
  if(!overview){const rb=rl.getBounds().pad(.2);if(!map.getBounds().contains(rb)||map.getBoundsZoom(rb)-map.getZoom()>1)map.fitBounds(rb,{maxZoom:16})}
  panel.innerHTML=body(`From <b>${esc(S[prev].w.name)}</b> · ${r.walk?"🚶 walk":"🚗 drive"} ${mi(r.m)} · about ${min(r.s)}${r.ok?"":" (straight-line estimate)"} · <a href="${gmaps(a,b,r.walk)}" target="_blank" rel="noopener">Directions in Google Maps ↗</a>`)}}
/* Events: tabs, prev/next, show all, and clicking a schedule line. */
document.addEventListener("click",e=>{const t=e.target.closest("[data-tm],[data-tmgo],[data-tmfit],[data-tmstep]");if(!t||typeof T=="undefined"||!T||!map)return;const d=t.dataset;
 ST.used=true;
 if(d.tm){ST.view=d.tm;ST.fit="all";ST.step=-1;draw(T)}
 else if(d.tmgo){const S=steps(T),loc=S.map((s,i)=>i).filter(i=>S[i].w&&(ST.view=="all"||S[i].di==+ST.view.slice(1))),p=loc.indexOf(ST.step)+ +d.tmgo;if(loc[p]!=null){ST.step=loc[p];draw(T)}}
 else if("tmfit"in d){ST.fit="all";draw(T)}
 else if(d.tmstep){const[di,ii]=d.tmstep.split(":").map(Number),S=steps(T),i=S.findIndex(s=>s.di==di&&s.ii==ii);if(i<0||!S[i].w)return;
  if(ST.view!="all")ST.view="d"+di;ST.step=i;draw(T);document.getElementById("tmap-sec").scrollIntoView({behavior:"smooth",block:"start"})}});
document.addEventListener("keydown",e=>{if(!map||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const b=document.querySelector(`[data-tmgo="${e.key=="ArrowRight"?1:e.key=="ArrowLeft"?-1:0}"]`);if(b&&!b.disabled&&document.getElementById("tmap")){const r=document.getElementById("tmap").getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){e.preventDefault();b.click()}}});
/* Which schedule lines have a place on the map (so the itinerary can make them clickable). */
const has=(T,x)=>{const w=where(T,x);return!!(w&&w.ll)};
return{html,mount,has}})();
