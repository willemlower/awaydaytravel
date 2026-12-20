/* ===== NFL 2026 SEASON =====
   Remaining regular-season games (weeks 15–18), from ESPN's public schedule, fetched Dec 19, 2026.
   Each entry: [kickoff (UTC), away team, home team, stadium, week]. A kickoff of exactly 05:00 UTC means
   the NFL has not set the time yet (shown as "time TBA"). To update: replace NFL_GAMES with newer data. */
const NFL_TEAMS={ARI:["Arizona Cardinals","Phoenix"],ATL:["Atlanta Falcons","Atlanta"],BAL:["Baltimore Ravens","Baltimore"],BUF:["Buffalo Bills","Buffalo"],CAR:["Carolina Panthers","Charlotte"],CHI:["Chicago Bears","Chicago"],CIN:["Cincinnati Bengals","Cincinnati"],CLE:["Cleveland Browns","Cleveland"],DAL:["Dallas Cowboys","Dallas"],DEN:["Denver Broncos","Denver"],DET:["Detroit Lions","Detroit"],GB:["Green Bay Packers","Green Bay"],HOU:["Houston Texans","Houston"],IND:["Indianapolis Colts","Indianapolis"],JAX:["Jacksonville Jaguars","Jacksonville"],KC:["Kansas City Chiefs","Kansas City"],LAC:["Los Angeles Chargers","Los Angeles"],LAR:["Los Angeles Rams","Los Angeles"],LV:["Las Vegas Raiders","Las Vegas"],MIA:["Miami Dolphins","Miami"],MIN:["Minnesota Vikings","Minneapolis"],NE:["New England Patriots","Boston"],NO:["New Orleans Saints","New Orleans"],NYG:["New York Giants","New York"],NYJ:["New York Jets","New York"],PHI:["Philadelphia Eagles","Philadelphia"],PIT:["Pittsburgh Steelers","Pittsburgh"],SEA:["Seattle Seahawks","Seattle"],SF:["San Francisco 49ers","San Francisco"],TB:["Tampa Bay Buccaneers","Tampa"],TEN:["Tennessee Titans","Nashville"],WSH:["Washington Commanders","Washington, DC"]};
/* stadium -> [trip city (matches CITY guides where we have one), local area, time zone] */
const NFL_VENUES={"AT&T Stadium":["Dallas","Arlington, TX","America/Chicago"],"Acrisure Stadium":["Pittsburgh","Pittsburgh, PA","America/New_York"],"Allegiant Stadium":["Las Vegas","Las Vegas, NV","America/Los_Angeles"],"Arrowhead Stadium":["Kansas City","Kansas City, MO","America/Chicago"],"Bank of America Stadium":["Charlotte","Charlotte, NC","America/New_York"],"Caesars Superdome":["New Orleans","New Orleans, LA","America/Chicago"],"Empower Field at Mile High":["Denver","Denver, CO","America/Denver"],"EverBank Stadium":["Jacksonville","Jacksonville, FL","America/New_York"],"Ford Field":["Detroit","Detroit, MI","America/Detroit"],"Gillette Stadium":["Boston","Foxborough, MA","America/New_York"],"Hard Rock Stadium":["Miami","Miami Gardens, FL","America/New_York"],"Highmark Stadium":["Buffalo","Orchard Park, NY","America/New_York"],"Huntington Bank Field":["Cleveland","Cleveland, OH","America/New_York"],"Lambeau Field":["Green Bay","Green Bay, WI","America/Chicago"],"Levi's Stadium":["San Francisco","Santa Clara, CA","America/Los_Angeles"],"Lincoln Financial Field":["Philadelphia","Philadelphia, PA","America/New_York"],"Lucas Oil Stadium":["Indianapolis","Indianapolis, IN","America/Indiana/Indianapolis"],"Lumen Field":["Seattle","Seattle, WA","America/Los_Angeles"],"M&T Bank Stadium":["Baltimore","Baltimore, MD","America/New_York"],"Mercedes-Benz Stadium":["Atlanta","Atlanta, GA","America/New_York"],"MetLife Stadium":["New York","East Rutherford, NJ","America/New_York"],"NRG Stadium":["Houston","Houston, TX","America/Chicago"],"Nissan Stadium":["Nashville","Nashville, TN","America/Chicago"],"Northwest Stadium":["Washington, DC","Landover, MD","America/New_York"],"Paycor Stadium":["Cincinnati","Cincinnati, OH","America/New_York"],"Raymond James Stadium":["Tampa","Tampa, FL","America/New_York"],"SoFi Stadium":["Los Angeles","Inglewood, CA","America/Los_Angeles"],"Soldier Field":["Chicago","Chicago, IL","America/Chicago"],"State Farm Stadium":["Phoenix","Glendale, AZ","America/Phoenix"],"U.S. Bank Stadium":["Minneapolis","Minneapolis, MN","America/Chicago"]};
const NFL_GAMES=[
["2026-12-20T01:20Z","CHI","BUF","Highmark Stadium",15],
["2026-12-20T18:00Z","MIA","GB","Lambeau Field",15],
["2026-12-20T18:00Z","IND","TEN","Nissan Stadium",15],
["2026-12-20T18:00Z","CLE","NYG","MetLife Stadium",15],
["2026-12-20T18:00Z","BAL","PIT","Acrisure Stadium",15],
["2026-12-20T18:00Z","NO","TB","Raymond James Stadium",15],
["2026-12-20T18:00Z","ATL","WSH","Northwest Stadium",15],
["2026-12-20T18:00Z","CIN","CAR","Bank of America Stadium",15],
["2026-12-20T18:00Z","JAX","HOU","NRG Stadium",15],
["2026-12-20T21:05Z","NYJ","ARI","State Farm Stadium",15],
["2026-12-20T21:25Z","DEN","LV","Allegiant Stadium",15],
["2026-12-20T21:25Z","DAL","LAR","SoFi Stadium",15],
["2026-12-21T01:20Z","DET","MIN","U.S. Bank Stadium",15],
["2026-12-22T01:15Z","NE","KC","Arrowhead Stadium",15],
["2026-12-25T01:15Z","HOU","PHI","Lincoln Financial Field",16],
["2026-12-25T18:00Z","GB","CHI","Soldier Field",16],
["2026-12-25T21:30Z","BUF","DEN","Empower Field at Mile High",16],
["2026-12-26T01:15Z","LAR","SEA","Lumen Field",16],
["2026-12-26T21:30Z","CIN","IND","Lucas Oil Stadium",16],
["2026-12-27T01:00Z","WSH","MIN","U.S. Bank Stadium",16],
["2026-12-27T18:00Z","TB","ATL","Mercedes-Benz Stadium",16],
["2026-12-27T18:00Z","LAC","MIA","Hard Rock Stadium",16],
["2026-12-27T18:00Z","ARI","NO","Caesars Superdome",16],
["2026-12-27T18:00Z","NE","NYJ","MetLife Stadium",16],
["2026-12-27T18:00Z","CAR","PIT","Acrisure Stadium",16],
["2026-12-27T18:00Z","CLE","BAL","M&T Bank Stadium",16],
["2026-12-27T21:05Z","TEN","LV","Allegiant Stadium",16],
["2026-12-27T21:25Z","SF","KC","Arrowhead Stadium",16],
["2026-12-28T01:20Z","JAX","DAL","AT&T Stadium",16],
["2026-12-29T01:15Z","NYG","DET","Ford Field",16],
["2027-01-01T01:15Z","BAL","CIN","Paycor Stadium",17],
["2027-01-03T05:00Z","DEN","NE","Gillette Stadium",17],
["2027-01-03T05:00Z","KC","LAC","SoFi Stadium",17],
["2027-01-03T05:00Z","LAR","TB","Raymond James Stadium",17],
["2027-01-03T05:00Z","WSH","JAX","EverBank Stadium",17],
["2027-01-03T18:00Z","NO","ATL","Mercedes-Benz Stadium",17],
["2027-01-03T18:00Z","IND","CLE","Huntington Bank Field",17],
["2027-01-03T18:00Z","NYG","DAL","AT&T Stadium",17],
["2027-01-03T18:00Z","PIT","TEN","Nissan Stadium",17],
["2027-01-03T18:00Z","BUF","MIA","Hard Rock Stadium",17],
["2027-01-03T18:00Z","MIN","NYJ","MetLife Stadium",17],
["2027-01-03T18:00Z","SEA","CAR","Bank of America Stadium",17],
["2027-01-03T21:05Z","LV","ARI","State Farm Stadium",17],
["2027-01-03T21:25Z","DET","CHI","Soldier Field",17],
["2027-01-04T01:20Z","PHI","SF","Levi's Stadium",17],
["2027-01-05T01:15Z","HOU","GB","Lambeau Field",17],
["2027-01-10T05:00Z","NYJ","BUF","Highmark Stadium",18],
["2027-01-10T05:00Z","CLE","CIN","Paycor Stadium",18],
["2027-01-10T05:00Z","LAC","DEN","Empower Field at Mile High",18],
["2027-01-10T05:00Z","DET","GB","Lambeau Field",18],
["2027-01-10T05:00Z","JAX","IND","Lucas Oil Stadium",18],
["2027-01-10T05:00Z","LV","KC","Arrowhead Stadium",18],
["2027-01-10T05:00Z","SEA","LAR","SoFi Stadium",18],
["2027-01-10T05:00Z","CHI","MIN","U.S. Bank Stadium",18],
["2027-01-10T05:00Z","MIA","NE","Gillette Stadium",18],
["2027-01-10T05:00Z","TB","NO","Caesars Superdome",18],
["2027-01-10T05:00Z","PHI","NYG","MetLife Stadium",18],
["2027-01-10T05:00Z","SF","ARI","State Farm Stadium",18],
["2027-01-10T05:00Z","DAL","WSH","Northwest Stadium",18],
["2027-01-10T05:00Z","ATL","CAR","Bank of America Stadium",18],
["2027-01-10T05:00Z","PIT","BAL","M&T Bank Stadium",18],
["2027-01-10T05:00Z","TEN","HOU","NRG Stadium",18]];
/* Build one card per team: its next away game that hasn't kicked off yet (as of the visitor's clock). */
const nflKick=(iso,tz)=>{const d=new Date(iso),tba=/T05:00(:00)?Z$/.test(iso),o={weekday:"short",month:"short",day:"numeric",timeZone:tba?"America/New_York":tz};
 const day=new Intl.DateTimeFormat("en-US",o).format(d);if(tba)return day+" · time TBA";
 return day+" · "+new Intl.DateTimeFormat("en-US",{hour:"numeric",minute:"2-digit",timeZone:tz,timeZoneName:"short"}).format(d)};
/* Kickoff in stadium-local minutes after midnight (null when the NFL hasn't set the time yet). */
const nflMin=(iso,tz)=>{if(/T05:00(:00)?Z$/.test(iso))return null;const p=new Intl.DateTimeFormat("en-US",{hour:"numeric",minute:"numeric",hourCycle:"h23",timeZone:tz}).formatToParts(new Date(iso)),v=t=>+p.find(x=>x.type==t).value;return v("hour")%24*60+v("minute")};
const NFL_NEXT=(()=>{const now=Date.now(),out=[];Object.keys(NFL_TEAMS).forEach((ab,i)=>{
 const n=NFL_GAMES.filter(x=>x[1]==ab&&new Date(x[0]).getTime()>now).sort((a,b)=>a[0]<b[0]?-1:1)[0];if(!n)return;
 const v=NFL_VENUES[n[3]]||[NFL_TEAMS[n[2]][1],"","America/New_York"];
 out.push({id:100+i,sport:"NFL",team:NFL_TEAMS[ab][0],opp:NFL_TEAMS[n[2]][0],city:v[0],area:v[1],arena:n[3],date:nflKick(n[0],v[2]),km:nflMin(n[0],v[2]),kick:n[0],week:n[4],from:NFL_TEAMS[ab][1],real:1})});
 return out.sort((a,b)=>a.kick<b.kick?-1:a.kick>b.kick?1:a.team<b.team?-1:1)})();
