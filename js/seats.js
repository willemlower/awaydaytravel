/* ===== SEATING ENGINE =====
   Level (upper/lower/club, T.tier.ticket) x area (T.area key). Prices = level base x area multiplier. Sample data only. */
const Seats=(()=>{
const KIND=s=>s=="NBA"||s=="NHL"?"arena":s=="NFL"?"football":s=="MLB"?"baseball":"soccer";
const C4=["TL","TR","BL","BR"];
const AREAS={
 arena:[{k:"center",l:{NBA:"Sideline · center court",NHL:"Sideline · center ice"},m:1.3,sec:["T","B"],re:/side ?line|center ?(court|ice)|mid ?court|half ?court|near the bench|\bbench\b|courtside/},{k:"baseline",l:{NBA:"Behind the basket",NHL:"Behind the goal"},m:.85,sec:["L","R"],re:/baseline|behind (the )?(basket|goal|net|hoop)|end ?(court|zone|ice)|\bends?\b/},{k:"corner",l:"Corner",m:1,sec:C4,re:/corners?/}],
 football:[{k:"center",l:"Sideline · midfield",m:1.3,sec:["T","B"],re:/side ?line|\b50\b|mid ?field|yard line/},{k:"baseline",l:"End zone",m:.8,sec:["L","R"],re:/end ?zone|behind the (goal|end)|\bends?\b/},{k:"corner",l:"Corner",m:.95,sec:C4,re:/corners?/}],
 baseball:[{k:"home",l:"Behind home plate",m:1.45,sec:["B"],re:/home plate|behind (the )?plate|dugout|infield|behind home|\bbehind the (backstop|screen)\b/},{k:"first",l:"First-base side",m:1.1,sec:["R","BR"],re:/first ?base|1st ?base|right field line/},{k:"third",l:"Third-base side",m:1.1,sec:["L","BL"],re:/third ?base|3rd ?base|left field line/},{k:"outfield",l:"Outfield",m:.7,sec:["T","TL","TR"],re:/outfield|bleachers?|pavilion|center field|left field|right field|green monster/}],
 soccer:[{k:"center",l:"Sideline · halfway line",m:1.25,sec:["T","B"],re:/side ?line|half ?way|mid ?field|center circle|courtside/},{k:"baseline",l:"Behind the goal",m:.8,sec:["L","R"],re:/behind the (goal|net)|end ?(zone)?|\bends?\b/},{k:"corner",l:"Corner",m:.95,sec:C4,re:/corners?/}]};
const SPECIAL={"Fenway Park":[{re:/green monster/,k:"outfield",l:"Green Monster seats",m:1.2}]};
const STRONG=/behind (the |home )?(basket|goal|net|plate|hoop)|side ?line|end ?zone|home plate|first ?base|third ?base|baseline|50 yard|midfield|outfield|green monster|courtside|center court|center ice|nosebleed|bleachers|upper level|lower level|club level|upper deck|lower bowl|cheapest seats|best seats|any (area|section|seat)/;
const LV={0:/\bupper\b|nosebleed|top deck|300 level/,1:/\blower\s+(level|bowl|deck|section|tier|seats?|ring)|100 level|field level/,2:/\bclub\b|\bvip\b|\bsuite\b|premium seats|courtside|floor seats|front row/};
const areas=T=>AREAS[KIND(T.g.sport)],nm=(a,T)=>typeof a.l=="string"?a.l:a.l[T.g.sport];
const areaOf=T=>areas(T).find(a=>a.k==T.area)||null;
function info(T,lvl){lvl=lvl==null?T.tier.ticket:lvl;const a=areaOf(T),m=T.areaMult||(a?a.m:1),al=a?(T.areaLabel||nm(a,T)):null,ln=TK[lvl][0],idx=a?areas(T).indexOf(a):-1;
 const rg=[[8,12],[1,4],[5,7],[13,16]][idx]||[1,24],base=lvl==0?300:100;
 return{level:ln,area:al,label:al?`${ln} · ${al}`:ln,p:Math.round(TK[lvl][1]*m),sec:lvl==2?`Club sections C${Math.ceil(rg[0]/2)}–C${Math.ceil(rg[1]/2)} (sample)`:`Sections ${base+rg[0]}–${base+rg[1]} (sample)`}}
function parse(T,c){let lvl=null,area=null,label=null,mult=null,reset=false,hit=false;
 for(const k of[0,1,2])if(LV[k].test(c)){lvl=k;hit=true}
 if(/\b(any|no preference|anywhere|reset)\b.*\b(area|section|seat|location)/.test(c)||/\bany (area|section|seat)/.test(c)){reset=true;hit=true}
 const sp=(SPECIAL[T.g.arena]||[]).find(x=>x.re.test(c));
 if(sp){area=sp.k;label=sp.l;mult=sp.m;hit=true}
 else{const a=areas(T).find(a=>a.re.test(c));if(a){area=a.k;hit=true;if(/courtside/.test(c)){lvl=2}}}
 if(/\bcheapest\b.*\b(seats?|tickets?)|\b(seats?|tickets?)\b.*\bcheapest/.test(c)){lvl=0;area=[...areas(T)].sort((a,b)=>a.m-b.m)[0].k;hit=true}
 if(/\b(best|top)\s+(seats?|view|tickets?)/.test(c)){lvl=2;area=[...areas(T)].sort((a,b)=>b.m-a.m)[0].k;hit=true}
 return hit?{lvl,area,label,mult,reset}:null}
const strong=(T,c)=>STRONG.test(c)&&!!parse(T,c);
function map(T){const k=KIND(T.g.sport),A=areaOf(T),lv=T.tier.ticket,id="sm"+T.g.id,I=info(T);
 const SEC={T:"150,100 70,0 230,0",B:"150,100 70,200 230,200",L:"150,100 0,45 0,155",R:"150,100 300,45 300,155",TL:"150,100 70,0 0,0 0,45",TR:"150,100 230,0 300,0 300,45",BL:"150,100 70,200 0,200 0,155",BR:"150,100 230,200 300,200 300,155"};
 const R=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}z`,ring=[[R(14,6,272,188),R(40,24,220,152)],[R(40,24,220,152),R(62,42,176,116)],[R(62,42,176,116),R(85,60,130,80)]];
 const clip=A?`<clipPath id="${id}">${A.sec.map(s=>`<polygon points="${SEC[s]}"/>`).join("")}</clipPath>`:"";
 const fill={arena:T.g.sport=="NHL"?"#cfe6f5":"#c98f4a",football:"#2a7d4f",baseball:"#2a7d4f",soccer:"#2a7d4f"}[k],lab={arena:T.g.sport=="NHL"?"ICE":"COURT",football:"FIELD",baseball:"",soccer:"PITCH"}[k];
 const field=`<rect x="85" y="60" width="130" height="80" rx="6" fill="${fill}"/>${k=="baseball"?`<polygon points="150,134 182,102 150,70 118,102" fill="#c9a36b"/><text x="150" y="150" font-size="8" text-anchor="middle" fill="#fff">HOME PLATE</text>`:`<text x="150" y="104" font-size="9" text-anchor="middle" fill="#fff" opacity=".85">${lab}</text>`}`;
 return`<div style="text-align:center;width:100%;padding:6px 0"><svg viewBox="0 0 300 200" style="width:min(100%,360px)" role="img" aria-label="Seat map: ${esc(I.label)}">${clip}${ring.map((r,i)=>`<path d="${r[0]} ${r[1]}" fill-rule="evenodd" style="fill:var(--line);stroke:var(--card);stroke-width:2"/>`).join("")}<path d="${ring[lv][0]} ${ring[lv][1]}" fill-rule="evenodd" fill="#FF6A13"${A?` clip-path="url(#${id})"`:""}/>${field}</svg><div class="mut" style="font-size:12px">Schematic seat map · highlighted: ${esc(I.label)}</div></div>`}
return{info,parse,strong,map,areas,areaOf}})();
