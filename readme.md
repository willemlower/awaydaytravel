# AWAYDAY website

This is a static website with no server code. Open `index.html` in a browser to try it.

## Files
- `index.html`: page shell
- `css/style.css`: styles
- `js/data.js`: games, cities, hotels, restaurants, activities and prices (demo data)
- `js/seats.js`, `js/sched.js`, `js/concierge.js`: seat picker, daily schedule, concierge chat
- `js/app.js`: pages, photos, sign-in/profile, navigation
- `js/map.js`: the interactive trip map (step through the itinerary stop by stop, with real routes)
- `js/geo.js`: map coordinates for every airport, stadium, hotel, restaurant and activity
- `images/`: stadium (`stad-…`) and skyline (`sky-…`) photos. To add one, put the file here and add a line to the `PH` list in `js/app.js`.

## Put it online (free, about 5 minutes)
1. Go to https://app.netlify.com/drop and create a free account.
2. Drag this whole `website` folder onto the page. You get a public link like `something.netlify.app`.
3. To use your own domain, buy one (Netlify, Cloudflare, Namecheap, Porkbun and others sell them, usually about $10–20 a year). Then in Netlify go to **Domain management → Add a domain** and follow the steps. HTTPS is set up for you.

To update the site later, open the project in Netlify, go to **Deploys**, and drag the folder in again.

## Trip map
The itinerary page has a real, interactive street map. Every schedule item with a place on it becomes a numbered pin. Use the day tabs, **Prev / Next** (or the ← → keys), or click a line in the daily schedule to step through the trip. Each step draws the real route from the previous stop (walking if it's close, driving otherwise), with distance, an estimated time, and a link that opens the same directions in Google Maps.

It uses free services with no API key:
- **Leaflet** (map library) and **OpenFreeMap** (map style, OpenStreetMap data). Falls back to standard OpenStreetMap tiles on browsers without WebGL.
- **OSRM** public servers for routes. These are demo servers meant for light use, so if the site gets real traffic, switch routing to a paid provider (Mapbox, Google, Stadia). Times are estimates without live traffic.

To add a place to the map, add a line to `js/geo.js`: `"City|Exact place name":[lat,lng]` (the name must match `data.js` / `guides.js`). Places without coordinates still appear in the schedule, just not on the map.

## Notes
- Accounts and saved profiles live only in each visitor's own browser (localStorage). There is no real login or database.
- Saved trips are stored per account in the same browser (localStorage key `ad_trips:<email>`). Signed-in visitors save a trip with the **Save trip** button at the bottom of the itinerary, and see, open, re-save or delete it under **My Trips**. Saving an opened trip updates it instead of adding a copy.
- Make sure you have the right to use each photo before publishing. Pictures downloaded from the web are often copyrighted. Free-license sources include Unsplash, Pexels and Wikimedia Commons.
