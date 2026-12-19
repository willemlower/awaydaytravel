# AWAYDAY website

This is a static website with no server code. Open `index.html` in a browser to try it.

## Files
- `index.html`: page shell
- `css/style.css`: styles
- `js/data.js`: games, cities, hotels, restaurants, activities and prices (demo data)
- `js/seats.js`, `js/sched.js`, `js/concierge.js`: seat picker, daily schedule, concierge chat
- `js/app.js`: pages, photos, sign-in/profile, navigation
- `images/`: stadium (`stad-…`) and skyline (`sky-…`) photos. To add one, put the file here and add a line to the `PH` list in `js/app.js`.

## Put it online (free, about 5 minutes)
1. Go to https://app.netlify.com/drop and create a free account.
2. Drag this whole `website` folder onto the page. You get a public link like `something.netlify.app`.
3. To use your own domain, buy one (Netlify, Cloudflare, Namecheap, Porkbun and others sell them, usually about $10–20 a year). Then in Netlify go to **Domain management → Add a domain** and follow the steps. HTTPS is set up for you.

To update the site later, open the project in Netlify, go to **Deploys**, and drag the folder in again.

## Notes
- Accounts and saved profiles live only in each visitor's own browser (localStorage). There is no real login or database.
- Make sure you have the right to use each photo before publishing. Pictures downloaded from the web are often copyrighted. Free-license sources include Unsplash, Pexels and Wikimedia Commons.
