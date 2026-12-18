<h1><img src="docs/hayiti-logo.png" width="300" alt="hayiti"></h1>

**Reverse engineer your trip™**

With hayiti, [ChatGPT](https://chatgpt.com/) rebuilds your trip one day at a time from the photos, ride receipts, card purchases, calendar events and saved places you already have.

It is made for trips you planned yourself. Nobody handed you an itinerary, and you were too busy living the days to write them down. A few weeks later a friend asks where you ate, and you can picture the place but the name is gone. The evidence is still there. hayiti puts it back in order.

An itinerary app keeps the plan. hayiti recovers what happened.

[Open the web app](https://hayiti-beta.cocoacoati256.chatgpt.site) · [Download the portable journal](https://hayiti-beta.cocoacoati256.chatgpt.site/Hayiti.zip) · [Read the story: “Hey Dot, Can You Map Where I Went?”](https://mrrubin.substack.com/p/hey-dot-can-you-map-where-i-went)

*hayiti (הייתי) is Hebrew for “I was here.”*

**Try it without signing in.** In an empty journal, choose **Try the sample trip** to see [a Thursday in Tel Aviv](#a-thursday-in-tel-aviv). Use the ↑ next to Anita Gelato to put ice cream before coffee. Watch the pins change order, then use ↓ to put coffee first again.

## The AI does the heavy lifting

You choose which sources ChatGPT can use. With hayiti’s skill, ChatGPT pieces together where you went and in what order. You review the stops, make corrections, and see your day on the map.

hayiti never connects directly to your bank, mailbox or photo library. Its [playbook](skills/map-my-trip/SKILL.md) is written in Markdown, and the journal exposes its tools through the Model Context Protocol (MCP). Other agents can use the same instructions and tools to save the stops you approve.

### What the playbook has learned

The obvious approach goes wrong in specific ways. The playbook and the tests encode them.

- A chain charge names the brand, not the branch. Don't guess one.
- A charge can post days after the purchase. Use the transaction date.
- An online order is a purchase, not a visit.
- A booking or a calendar event is a plan, not proof you went.
- A taxi fare alone does not say which part of the day it was. The receipt's pickup and drop-off do.
- A saved place is a bookmark, not a visit.
- Photos taken a few steps apart are one stop, and the earliest one sets the pin.
- Today's opening hours are a hint about a past date, not a fact.

## What each clue can tell you

| Clue | What it tells you | What it leaves open |
| --- | --- | --- |
| **Photos** | Where you were and when, if the photo saved its location | What the place was and what you did there |
| **Ride receipts** | Where a ride started and ended, and at what time | What you did at either end |
| **Card purchases** | The transaction date and, when available, the merchant name | Which branch, and whether you were there in person |
| **Calendar and bookings** | What was planned, with a time and often an address | Whether it happened |
| **Saved places** | What you meant to see | Whether you went |
| **Your memory** | Details such as which café you visited after the museum | The exact time, if you only remember the order |

A charge might name a café chain. A photo you took there that morning can help identify the branch.

## What goes on the map

- **You approve every stop.** ChatGPT shows what it found before anything is saved. A file import shows a preview first.
- **Only a place with a pin joins the route.** A charge from a chain with many branches stays under **More about this day**, with the reason and an **Add address** action. hayiti does not guess a branch. Once you or another clue place it, the same purchase joins the numbered stops.
- **Clues that agree become one stop.** Records from different sources that match on place and time are combined. Anything ambiguous stays separate for you to review.
- **Bookmarks stay apart.** A place saved in Google Maps appears as a **Google Pin**, outside the route and the walking distance.

## Start with one day

**With hayiti connected in ChatGPT.** Ask about a trip in your own words.

> Map my trip to Tel Aviv last week. I stayed near the market. Use my photos, receipts and calendar to work out where I went each day.

ChatGPT asks for anything missing, such as the dates or where you stayed. It cross-checks the sources you authorize, shows you the stops, and saves the ones you approve. Open the web app with the same account to see your days. ChatGPT accesses your photos through its app, or through the browser if needed, with your guidance. ChatGPT can map a photo from its capture time and coordinates. If you attach the photo to a stop yourself, hayiti saves the image in your private journal. Shared routes leave it out. For purchases, ChatGPT can use its [Finances tab](https://chatgpt.com/finances/).

**Check a correction.** If two stops are out of order, swap them in the signed-in journal. Once the change is saved, ask ChatGPT to read that day again and tell you which came first. The map and ChatGPT share one trip record. That’s the idea behind [Agentic Skins](https://github.com/idan-rubin/agentic-skins).

**Without the hayiti plugin.** In the web app or the portable journal, choose **Start a new trip** or the ＋ beside the trip name, and enter a name and dates. Open **Sources and import**, select the sources to include, and choose **Copy sync request**. Paste the request into your conversation, then import the file ChatGPT returns under **Files**.

**By hand.** Pick a day in your trip, choose **+ Stop** and enter a place. You can also import a transaction file (`.csv`), a calendar file (`.ics`) or an email (`.eml`).

## A Thursday in Tel Aviv

The sample trip shows a day put back together. Card receipts put you at Café Sonder by the Carmel Market and Anita Gelato in Neve Tzedek. The taxi receipt fills in what card charges can’t. Pickup in Neve Tzedek at 2:40 p.m., drop-off on Shaul HaMelech Boulevard fourteen minutes later. Two more charges follow, at the Tel Aviv Museum of Art and Schnitt Brewing Company, and the calendar has a concert at Tzavta at 8:30.

![The seven-stop Tel Aviv route on desktop. The open hamburger menu shows Map style set to Streets.](docs/screenshots/sample-street-map.png)

The orange dashed line shows the taxi ride. Taxi pins show approximate locations. In an empty journal, choose **Try the sample trip**. The [downloadable example](https://hayiti-beta.cocoacoati256.chatgpt.site/sample-trip.json) contains all seven stops. To add it next to your own trips, import it under **Sources and import** → **Files** and choose **Load trip**.

## Reading a day

- **Numbered stops** appear in order, each with a pin. Select a stop in the list to open its pin details. A solid green line shows an estimated walk. An orange dashed line shows a taxi ride. A green dashed line shows the order when the route between stops is unknown.
- **More about this day** holds what could not be placed: places without a pin, visits to confirm and remote purchases.
- **The date reel** under the trip's name turns from day to day, like the wheel of a slot machine. The arrow beside it lists every date and what is recorded for it.
- **Whole trip**, in the menu at the end of the bar, shows every day on one map, each day's pins and route in its own color. A dashed line links one day to the next, from **Start** to **End**, and one line sums the trip up: photos, charges, days and the distance from pin to pin. The same menu row leads back to the day.
- **Map style** in the menu switches between streets, satellite imagery and terrain.
- **Edit anything.** Drag a stop by its dotted handle on a phone or computer, or use the up and down arrows. Choose **Edit details** in the pin popup to fix a time or an address or mark a location as approximate.

On a phone, the day's visits sit in a sheet over the map. Tap its handle to raise the list, and again to lower it. Raised, the sheet also shows the trip's dates. Lowered, it leaves the map the screen and the legend appears. Held sideways, the phone shows the day in a panel beside the map.

<img src="docs/screenshots/sample-stops.png" width="320" alt="The Tel Aviv route on a phone. The sheet below the map shows Thursday, March 12, about 3.3 km on foot, and the first stops starting at Café Sonder.">

## It is your record

hayiti is a private journal first.

- **Where it lives.** Signed in, your journal is stored with your account. Without signing in, it stays in that browser. The portable journal is a single file that works offline and needs the internet only for the street map and address lookup.
- **Keeping it.** **Back up trip**, in the menu at the end of the bar, downloads an editable copy you can import anywhere.
- **Sharing is optional.** **Share** makes a read-only route for a day or a whole trip. It leaves out notes, photos, Google Pins and source references. Your home base is left out unless you include it. A hosted link can be revoked.

See the [privacy policy](https://hayiti-beta.cocoacoati256.chatgpt.site/privacy.html) for what each service receives.

## Learn more

- [How hayiti reads your evidence](docs/evidence.md) covers imports, photos, matching, stop order, Google Pins and sharing.
- [For agents](docs/agents.md) covers the MCP tools and generating directions with OSRM.
- [Hosted integration](docs/hosting.md) covers what a host provides to run the journal.
- [Contributing](docs/CONTRIBUTING.md) covers building from source, finding your way around the code and the checks to run.

## License

hayiti's source is licensed under [MIT](LICENSE). Leaflet, MapLibre GL JS and the MapLibre GL Leaflet layer retain their upstream licenses: [Leaflet](public/vendor/leaflet-LICENSE), [MapLibre GL JS](public/vendor/maplibre-gl-LICENSE.txt), [MapLibre GL Leaflet](public/vendor/maplibre-gl-leaflet-LICENSE.txt). The street map comes from [OpenFreeMap](https://openfreemap.org/) and uses OpenMapTiles and OpenStreetMap contributors’ data. Satellite imagery uses the [2016 Sentinel-2 cloudless mosaic from EOX](https://cloudless.eox.at/). The terrain layer uses [OpenTopoMap](https://opentopomap.org/about). The map displays credits for the active provider. See [security reporting](SECURITY.md).
