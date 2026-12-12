// ===== comfort.js — reading comfort (text size, contrast), small conveniences that work on every screen, what's new, and a health check =====
let LOOK = { size: 1, hc: false, dense: false, zebra: false }, SEEN_BUILD = '';
const BUILD_NO = '__BUILD__';
// what changed lately, newest first: shown once after an update
const WHATS_NEW = [
  'Cross to Automann on every part: the app signs in to automann.com with the login named Automann on the Logins page (once per run), searches the number, and opens each Automann part it lists for its number, your price and what is in stock, warehouse by warehouse when Automann shows it. Ticked ones go on the part\'s cross reference with the price, the stock and when it was read; press it again for today\'s price. Check for Fleetguard cross now types the number into Fleetguard\'s own search in the app\'s web window and reads the Fleetguard parts it gives. ECAT lists: parts in sections the Chassis Print\'s contents does not name are put with the nearest system instead of Other sections, and Save ECAT\'s text on a truck saves the last ECAT read as a text file.',
  'Cross reference on every part: a new section on the part page lists the other numbers saved for it, with TRP and Fleetguard ones labelled. Check for TRP cross asks TRP\'s own catalogue (trpparts.com) for the number and opens each TRP part it lists to see that its page names your number. On filters, Check for Fleetguard cross finds the Fleetguard numbers given for it and checks each one on fleetguard.com. You see what was found, with the sure ones ticked, and Add to the cross saves them on the part.',
  'Trucks fill in from the VIN again. Get from ECAT puts the full VIN from the Chassis Print on a truck that only had the last 8, then reads the year, make, model, body, weight class, drive, brakes, fuel and where it was built from it. A truck with a full VIN that was never read is read the first time you open it. A truck with only the last 8 says so, and how to get the rest.',
  'ECAT lists read better. Newer Chassis Prints put letters (S, E, V) after the quantity, which made the app miss the quantity and leave the letters on the end of the description. The number before them is now the quantity, and the letters are kept apart. Characters like the degree sign in 90° come through instead of a box, and the truck\'s own section (VIN, dealer, driveline numbers) sits under Chassis information instead of DEALER NO. On a truck read before this, Get again from ECAT ticks Replace for you.',
  'Get from SIS signs in to CAT by itself: when CAT asks, it types in the username and password saved on the Logins page under a name like CAT, CAT SIS or Caterpillar, once per run, so a wrong password cannot lock the account. If CAT asks for a verification code, the app asks you for it here and types it in. The code is not kept.',
  'Get from ECAT reads the Chassis Print the way ECAT builds it. ECAT sends the print as a script that writes the lines one at a time, which is why the read came back empty. The app now lets that script build the print in a closed-off copy that cannot load pictures, print, show messages or touch the ECAT window, and reads the lines from it in a few seconds. If that fails, it reads the lines straight out of the script.',
  'Get from ECAT shows where it is while it reads: how much of the Chassis Print ECAT has sent so far and how long it has taken. Show window lets you look at the PACCAR window mid-read (Back to CRM Offline returns, and the read carries on). ECAT gets 3 minutes to send the print, and if you press Stop, the app now shows what it saw, step by step, to screenshot.',
  'Get from ECAT gets through PACCAR\'s second sign-in step: it picks Authenticator App, asks you here for the 6-digit code from Microsoft Authenticator, types it in and presses Verify (the code is not kept). On the phone, ECAT\'s "session information is missing" message is answered OK by itself and the read starts over once. If the Chassis Print comes back empty, the app now opens it out of sight, where it cannot print, and reads it again. When it still stops, it shows what it saw, step by step, to copy or screenshot. The Parts on this truck heading no longer gets squeezed by its buttons on the phone.',
  'Get from ECAT signs in to PACCAR by itself: when PACCAR asks, it types in the username and password saved under PACCAR PORTAL on the Logins page (or the PACCAR login saved on this device), once per run, so a wrong password cannot lock the account. Look up in PACCAR uses the same login when none is saved on the device.',
  'Get from ECAT stays on the truck: run it again any time (Get again from ECAT), and if ECAT is slow, Stop ends the read. A truck whose VIN the app cannot use asks for the last 8 instead of hiding the button.',
  'ECAT lists now read the engine serial number (ENGINE S/N) too, from the PDF or from Get from ECAT. When the truck has none, it is put on the truck as you save, ready for Engine parts; when it has a different one, you can tick to replace it.',
  'Trucks show only the last 8 of the VIN (7J173210) everywhere: on the truck, in lists, search results and when editing. The full VIN is still kept behind it, so reading the VIN, recalls and matching invoices and photos to the truck keep working. Typing a new full VIN still works too.',
  'ECAT without PDFs: Get from ECAT on a truck with a full VIN opens ECAT in the app\'s PACCAR window, searches the truck\'s serial and reads its whole Chassis Print, sorted by system, then shows it to check and save as a PDF would. The first time, sign in to PACCAR in that window.',
  'Parts on the truck: a list read by an earlier version of the ECAT reader no longer shows note lines as headings ("18 NPTF)", thread sizes, "17.3 DEG TIE ROD ARM ANGLE", lines marked *1*); their parts sit under the heading before them, and banner headings lose their stars. Adding the same ECAT PDF again now offers Replace this truck\'s list, which sorts it by system as ECAT does.',
  'Blaze and CAT numbers: a CAT number written 249-0709 is now asked for in Blaze as 2490709, the way Blaze keeps it, so stock and prices are found. The number still shows with its dash in the app.',
  'Engine parts now fold like the parts on the truck: each Cummins option or CAT group is one line with its count, closed to start. Tap one to open it, or Open all. A search still shows every match.',
  'CAT engines in one press: Get from SIS on a truck with a CAT engine serial opens that engine in CAT SIS, in a window of the app\'s own, and reads every group on the engine into Engine parts, with each part\'s number, name, size and quantity. The first time, sign in to CAT in that window; after that it carries on by itself. It reads one group at a time with a pause, so a whole engine takes a few minutes, and Stop keeps what was read so far.',
  'CAT engines: the Engine parts section now reads CAT SIS. Open SIS from the truck (it opens straight on that serial), open a group, copy the page and paste it in: the group and its part numbers, sizes and quantities are kept on the truck. SIS needs your own sign-in, so this is by copy and paste, not one press.',
  'Notes can now have a title and a full body. Full note opens a page with a title and room to type as much as you need. The pencil on any note opens it to read in full and edit, title and text. Quick one-line notes still work as before.',
  'Engine parts in one press. On a truck with a Cummins engine serial, Get from Cummins asks the Cummins parts site for that serial and files every option and part number under the truck, with the engine model, CPL and build date. No copying and pasting. Only when you press it, one engine at a time.',
  'Blaze: when the app says Blaze does not have a number, a What Blaze answered button now shows exactly what was asked and what came back, to copy or screenshot. The part inquiry is also tried with any customer account already matched to Blaze when no trade account is set.',
  'Blaze: a number the branch stock list does not hold is now also asked for through the part inquiry, the way Part Entry finds it, before the app says Blaze does not have it. Such a part shows as in Blaze\'s catalogue with none on hand, and its trade price when the inquiry gave one.',
  'Cross reference a part number: a new tool under Insights, Parts. Type a number and the app asks the shops that sell it and searches cross-reference pages, then lists every other number it is sold as, with who named it. From there, check Blaze for all of them in one press, save them on the part, or copy the list. Also: a shop\'s stand-in "photo coming soon" picture is no longer kept. Any web picture that turns up on three or more parts is removed from all of them and never used again, and Wrong picture on one now removes it everywhere.',
  'Engine parts. A truck with a Cummins engine or an engine serial now has an Engine parts section. Open the Cummins parts site from it, copy the option list (and any option you open) and paste it in: the options and their part numbers are kept on the truck, searchable by any name, and a tap on a part opens it with Blaze read.',
  'Pull down to sync now only starts when the screen is already scrolled to its top. Scrolling back up a list no longer sets it off.',
  'Industry Knowledge has doubled, to about 1,380 pages. New shelves: Fault codes (what an SPN points at) and Fault meanings (what each FMI means), Inspection limits (brake stroke, lining, tread and the rest), Numbers to know (bearing sets, shoe numbers, bulbs, threads, sizes), Job lists (everything to quote for a brake job, clutch job and 23 more), Who buys what (what each kind of fleet goes through), Valve models, Transmissions, Axles, Suspensions, Engines, Trucks, Trailer makers and Brands. About 180 more part pages, 20 more guides, and the glossary is now about 255 terms. What is wrong? now knows 104 complaints.',
  'What is wrong? In Industry Knowledge, type what the customer said ("my brakes keep dragging", "keeps losing air overnight") and it finds the complaint, asks a few questions and narrows it to a short list of likely causes, each linked to its page. 51 complaints to start. The library has also grown to about 690 pages: the 146 pages added last time now have what customers say, what to ask and what is worth knowing; there are about 210 new part pages, a Vocational shelf, a Tools shelf, 42 guides and a glossary of 110 terms.',
  'Industry Knowledge is much bigger and easier to find your way round. It opens on shelves by system (Brakes, Wheel end, Engine and so on) with Guides first. Search puts the best match on top and knows other names, so maxi finds the spring brake chamber. Every page now also says what customers say, what to ask them and what is worth knowing. There are about 150 new pages (hardware, chemicals, trailer and body equipment, the language of the counter) and 29 longer guides: how air brakes work, reading a brake complaint, shoe numbers, bearings and seals, fittings and threads, the VIN, aftertreatment, pricing and more.',
  'One thing, many names. Search for a water filter and the part a list calls a coolant filter comes up, on a truck\'s parts list and in the main search. Industry Knowledge now holds a reference library of about 170 pages (brakes, wheel end, driveline, engine, aftertreatment, electrical and more), each with the other names people use. On a truck, a search also looks through what you sold for it and your other trucks of the same model, a tap on any part opens it with Blaze read, and an ECAT printout shared to the app goes straight to its truck.',
  'On a truck, the engine serial number is now a link. The app works out whether it is a Cummins or a CAT, copies the serial and opens the Cummins parts catalogue or CAT SIS in your browser. The two addresses can be changed under Settings.',
  'A new typeface, Barlow: drawn from highway signs and licence plates, a little narrower, so more fits on a line. The one before (Jakarta) and Inter are still there under Settings, Look, Typeface.',
  'Easier in the hand. On the phone, text is a size larger and every small button, tick and tab answers to a full-size touch. The text size follows your phone\'s own setting until you pick one here. A low margin or a price under trade now carries a small arrow as well as its colour. Delete has moved to the end of a form, away from Save. There is a second typeface, Inter, to try under Settings, Look. Sync saves a full copy of everything far less often, and on the phone only on Wi-Fi.',
  'Photos no longer hold sync up. Pictures the app finds on the web for a part are not uploaded any more (the other device fetches them again when you open one), your own photos go up ten at a time, and Last synced counts from when your records went across. The Sync sheet now keeps itself current while it is open.',
  'A going-over for bugs. Sync: a file the other device tidied away mid-sync no longer fails the whole sync, the full copy is rewritten far less often, and a sync the app starts itself always leaves a gap after the one before, so a failing sync cannot run in a loop. Email: an attachment Gmail failed to hand over stays waiting instead of being dropped. Today is quicker to redraw on a large set of records.',
  'Sync says what it is doing during the long part (saving a full copy, clearing old files) instead of sitting on Uploading, sends that copy several files at a time, and gives up on a request that gets no answer after two minutes so it can try again. When GitHub asks for a pause because of too many saves, it now says so and gives the time it starts again, instead of blaming the key.',
  'Sync is sturdier. When the phone and the PC save at the same moment, the one that lost now builds on the other and carries on instead of stopping with a 409 error. Photos go up several at a time. During a long run of lookups, changes are sent every few minutes, not one after another.',
  'The app moves now. Screens slide in from the side of the tab you tapped, totals count up, a form slides back down and its button turns to a tick when it saves, and a filed or deleted row slides away. The tab you are on has a filled icon. Empty screens have a small drawing. Touch is fainter where you tap a lot and firmer on the bottom bar. Movement can be switched off under Settings, Look.',
  'Quieter. The strip at the top no longer shows for syncing or a long run of lookups (the lookups page still shows progress and Stop). Sync no longer rewrites everything again and again.',
  'An invoice that was made from a quote is no longer filed as a quote. A file named for a KP number is always that invoice.',
  'Email: Check email now goes back over the last two weeks every time and brings in any invoice the app does not hold, even one you looked at before and did not file. A document only leaves the list once it is filed or you say Not these. When nothing is found, it tells you what it looked at.',
  'Small signals. The phone now feels different for a tap, for something done and for something wrong, and there are optional soft sounds under Settings, Look. Today says what came in since you last opened the app and gives one thing worth knowing from your own records each day. After an update you see just the newest note, like this one.',
  'Less at once, and waiting that explains itself. A record now shows its main button and one or two others, with the rest under More. Today has a short set-up checklist until everything is connected. While Blaze is read, the app says what it is doing (signing in, reading stock, reading a price) and keeps the old figure on screen until the new one lands. Long lookups say about how long is left. Swipes now work on invoices (quote again, copy number) and quotes (send, duplicate) too.',
  'Invoices and quotes from your email. Under Settings, Email, sign in to Gmail with an app password. The app then looks for attachments named KP… or Quote…, tells you on Today and Invoices when some are waiting, and Review opens them in the usual PDF check before anything is filed. It only reads your mail: nothing is moved, marked or deleted.',
  'One set of rules on every screen. Part numbers sit in their own tag wherever they appear. Blue is now only the main button on a screen; what is selected is white. Quotes and invoices open the same way as parts and customers, with the total first. Progress shows as one thin line under the top bar. On the PC, customers, invoices and quotes keep their table up with the record beside it.',
  'More polish. Customers list like a watchlist: 12-month spend, change on last year, days since the last order. Today switches between Today, Week and Month. Pick several parts with Select and press Quote these. On a quote: plus and minus for quantity, arrows to move a line, Set GP to price every line for the GP you want, and Save and send. Touch a chart to read a point, tap a PACCAR warehouse bar, star a customer or part to keep it at the top of search. Pull down on a part to read Blaze again.',
  'Polish all round. A part now has tabs (Overview, Customers, History, Details). A quote shows its total and GP at the top, with stock and GP on every line. On the phone, search sits above the bottom bar, parts sort by tapping On hand, Price or GP, and swiping a part right starts a quote. On the PC the parts table stays up with the picked part beside it, and the arrow keys walk the list. Blaze and PACCAR figures over a day old are dimmed.',
  'A new look on every screen: dark, with one typeface and figures in even columns. A part opens on its price with the margin beside it, parts list like a watchlist with on hand, price and margin, Today and each customer open on their headline number, and PACCAR warehouses show as bars. Green is stock or a gain, red is none or a loss, blue is the button to press. Light is still in Settings, Look.',
  'PACCAR lookup can work through many parts: Insights, PACCAR lookup, Look up many parts. Most-sold first, a few seconds apart, with a limit per day, and it stops by itself if sign-in fails.',
  'PACCAR lookup runs by itself on the phone and the PC: save a PACCAR login (Insights, PACCAR lookup) and Look up in PACCAR on a part signs in, types the number, reads the answer and the Exception note, and follows the part to use instead.',
  'PACCAR lookup: on a part, Look up in PACCAR copies the number and opens PACCAR Parts. Bring the page back (paste it, share its text to the app on the phone, or Read this page on the PC) and the part shows its PACCAR status, the part to use instead, and which warehouses have it.',
  'Fresh start from Blaze: in Insights, Blaze stock and prices, the app downloads Blaze\'s whole parts list, shows what would be added, kept and removed, saves a backup, and only then replaces your parts list. After that a refresh downloads the list again instead of asking part by part. Works from the phone.',
  'Faster: a Blaze refresh asks for parts whose numbers start alike in one request and re-asks trade only weekly or when net moves. Bulk online lookups run two parts at a time and stop spending time on kinds of number no shop has ever listed.',
  'Search answers plain questions: who buys brake drums, how many 3030Q in stock, who has not ordered in 60 days, top customers last month, sales this week, or a customer\'s name and a period.',
  'Quotes use Blaze: each line shows stock and bin, fills in that customer\'s Blaze price (or trade), shows GP on net, and the quote shows its overall GP. Trade can be set to what one Blaze account pays.',
  'Blaze: Insights, Blaze stock and prices. Give it your Blaze address and login once on each device and parts show on-hand stock, bin, net and trade from Blaze, refreshed by themselves. The login stays on the device. With your PPC added, Price for a customer on a part asks Blaze what that customer pays.',
  'The ECAT Chassis Print reader was tuned on a real print: every part line is read, wrapped descriptions are joined, and the truck\'s list is grouped by system (air brake piping, front axle and so on) with ECAT\'s sections inside each.',
  'Lookups are quicker: every parts catalogue is asked at once, requests that were bound to fail are skipped, and no shop is waited on for long.',
  'Research goes deeper: a looked-up part now gets its specifications, cross-references and what it fits from the shop\'s own page, and a cleaner description. A truck shows the recalls on record for its model year.',
  'A page listing everything the app can do: Insights, Everything this app can do. Also under Settings and the PC Help menu.',
  'On a wide PC window, Keep beside holds one record open at the side while you look at another. Photos taken on mobile data upload smaller.',
  'Each customer reopens on the tab you left. A won quote with no invoice yet is marked. A second notice no longer hides an Undo. The phone held sideways gives more room to the page.',
  'On the phone: press and hold the app icon for shortcuts to log, scan, today\'s stops and a new quote. Text shared from another app lands in a new note.',
  'Customers can be grouped by town, and the filter forgives punctuation. Tap a chart bar to read its value. On PC the import review can show the PDF beside its lines. The health check lists your devices.',
  'The Add menu puts first what fits the screen you are on. New customer and part forms ask for the essentials first. The scorecard lets you choose its tiles. Stacks of PDFs read faster.',
  'Settings: an optional PIN lock, and a choice to hold background lookups for Wi-Fi and charging. Scanning an unknown VIN offers to add the truck. Faint text is easier to read.',
  'Faster after every save on large data: editing a note or customer, or a price check landing, no longer rebuilds the invoice and parts indexes.',
  'A new customer or contact can be filled in from pasted text. A failed sync retries by itself. Price checks keep the largest clean picture and show which shop they are asking.',
  'PC: a menu bar with every screen and action, and holding Alt shows the shortcut for each thing. Double-click a detail to edit that field.',
  'Forms point at the field that needs fixing. Logging a visit has one-tap outcomes. Press and hold a tab to reopen the last record you had there.',
  'Quotes: save a quote as a template, and add a customer\'s usual parts with one tap each. Cores show the ones that came back and the invoice that returned them.',
  'On the phone, swipe in from the left edge to go back.',
  'A dot marks a tab when sync brings something new for it. Records show when they last changed. Notes can become follow-ups or knowledge pages. The Parts filter understands a truck model.',
  'Stops show a rough driving time. A truck shows who else runs that model, and the ECAT sections you open most. Follow-ups for one customer sit together.',
  'Search finds a phone number typed any way, and invoices by what a line says. Customers show their buying rhythm. Duplicate people can be merged.',
  'Settings has compact rows, shaded rows and automatic weekly backups. Ctrl+P prints whatever is on screen.',
  'Insights: this year against last year, who moved most, and any report can be pinned to Today.',
  'Knowledge pages can be pinned to the top and show the pages that go with them. Today\'s stops list the cores to bring back.',
  'On the phone: pull down at the top of a screen to sync, drag a form down by its title to close it, and feel a small tick when something is saved.',
  'On PC: Ctrl+K jumps to any screen, tool or record. Drag the edge of a column heading to resize it; tables show their total.',
  'A truck\'s long ECAT list opens as its sections; tap one to see its parts. Parts the customer has bought show when. Pick several and start a quote.',
  'Quotes show the pipeline at the top, mark a price below what the customer last paid, show margin when a part has your cost, and set a follow-up when you copy one to send.',
  'Insights has a Shops and dealer endings screen: switch a shop off, or teach the app an ending.',
  'Search now reaches your knowledge pages and shows the words that matched. Recent searches are offered when the box is empty.',
  'Knowledge has topic chips. Follow-ups can be moved to a later day or marked "called, no answer" in one tap.',
  'A form closed by accident offers back what you typed. People have Text and Email buttons.',
  'On today\'s stops the phone screen stays awake while deliveries are left.',
  'Text size and a high-contrast option under Settings, Look. On PC, Ctrl with plus, minus or zero does the same.',
  'Filter boxes have a clear button, and an empty result offers to clear the filter.',
  'Press and hold (or right-click) any detail on a record to copy it.',
  'A button to jump back to the top of a long list.',
  'A health check under Insights: storage, sync, and what is waiting.',
  'Price checks ask parts catalogues first and understand dealer numbers such as 5679573CUM.',
  'A truck\'s VIN is read by itself when you save it, and a mistyped VIN is flagged.',
  'Cores show their age in days; quotes can be duplicated; expired deals fade.',
];
function applyLook() { const h = document.documentElement; h.style.zoom = LOOK.size && LOOK.size !== 1 ? String(LOOK.size) : ''; h.classList.toggle('hc', !!LOOK.hc); h.classList.toggle('dense', !!LOOK.dense); h.classList.toggle('zebra', !!LOOK.zebra); h.classList.toggle('still', LOOK.motion === false); h.classList.toggle('face-inter', LOOK.face === 'inter'); h.classList.toggle('face-jakarta', LOOK.face === 'jakarta'); }
async function loadComfort() { try { LOOK = Object.assign(LOOK, (await DISK.kvGet('look')) || {}); LOCK = (await DISK.kvGet('lock')) || null; BGLOOK = Object.assign(BGLOOK, (await DISK.kvGet('bulk')) || {}); SEEN_BUILD = (await DISK.kvGet('seenBuild')) || ''; } catch (_) {} 
  // until a text size is picked here, the phone's own text size setting is followed
  try { const fs = typeof HOST !== 'undefined' && HOST && HOST.fontScale ? num(HOST.fontScale()) : 0; if (fs && !LOOK.sizeSet) LOOK.size = Math.max(0.85, Math.min(1.4, Math.round(fs * 20) / 20)); } catch (_) {}
  if (typeof document !== 'undefined') applyLook(); }
function setLook(patch) { Object.assign(LOOK, patch); LOOK.size = Math.max(0.85, Math.min(1.4, Math.round(num(LOOK.size || 1) * 20) / 20)); applyLook(); DISK.kvSet('look', LOOK); }
const SIZES = [[0.9, 'Small'], [1, 'Normal'], [1.1, 'Large'], [1.25, 'Larger']];
function lookHtml() { return '<div class="muted small" style="margin-top:4px">Text size</div><div class="seg" style="max-width:420px">' + SIZES.map(([v, l]) => '<button class="' + (Math.abs(LOOK.size - v) < 0.03 ? 'on' : '') + '" data-a="look-size" data-v="' + v + '">' + l + '</button>').join('') + '</div>' +
  '<label class="bar" style="margin-top:4px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" style="flex:none;margin-top:3px" data-c="look-hc"' + (LOOK.hc ? ' checked' : '') + '><span>Stronger contrast, for sunlight and bright cabs</span></label>' + lookBox('look-dense', LOOK.dense, 'Compact rows: more on each screen') + '<div class="muted small" style="margin-top:8px">Typeface</div><div class="seg" style="max-width:420px"><button class="' + (LOOK.face !== 'inter' && LOOK.face !== 'jakarta' ? 'on' : '') + '" data-a="look-face" data-v="">Barlow</button><button class="' + (LOOK.face === 'inter' ? 'on' : '') + '" data-a="look-face" data-v="inter">Inter</button><button class="' + (LOOK.face === 'jakarta' ? 'on' : '') + '" data-a="look-face" data-v="jakarta">Jakarta</button></div>' + lookBox('look-zebra', LOOK.zebra, 'Shade every other row in lists and tables') + lookBox('look-motion', LOOK.motion !== false, 'Movement: screens slide in, totals count up, a filed row slides away') + lookBox('look-buzz', LOOK.buzz !== false, 'Feel it on the phone: faint where you tap a lot, firmer on the bottom bar, a double tap for done, a longer one when something is wrong') + lookBox('look-sound', !!LOOK.sound, 'Soft sounds for done and for something wrong'); }
const lookBox = (c, on, label) => '<label class="bar" style="flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" style="flex:none;margin-top:3px" data-c="' + c + '"' + (on ? ' checked' : '') + '><span>' + label + '</span></label>';

// after every draw: clear buttons on filter boxes, a way out of an empty filter, the top button
function comfortAfter() {
  for (const inp of document.querySelectorAll('input[data-i="lf"]')) {
    const nx = inp.nextElementSibling, has = nx && nx.classList.contains('clr'); if (!inp.value && has) nx.remove();
    if (inp.value && !has) inp.insertAdjacentHTML('afterend', '<button class="icon-btn clr" data-a="lf-clear" data-k="' + esc(inp.dataset.k) + '" aria-label="Clear the filter" title="Clear the filter (Esc)">' + ic('x') + '</button>');
    const empty = inp.value && $('list') && $('list').querySelector('.empty'); if (empty && !empty.querySelector('[data-a="lf-clear"]')) empty.insertAdjacentHTML('beforeend', '<div style="margin-top:10px"><button class="btn sm" data-a="lf-clear" data-k="' + esc(inp.dataset.k) + '">Clear the filter</button></div>');
  }
  paintTop(); paintOffline(); paintWake(); paintCrumbs(); paintChanged(); paintFresh(); paintTiles(); paintPin();
}
const scroller = () => (isWide() ? $('main') : document.scrollingElement || document.documentElement);
function paintTop() { let b = $('totop'); if (!b) { b = document.createElement('button'); b.id = 'totop'; b.dataset.a = 'to-top'; b.setAttribute('aria-label', 'Back to the top'); b.innerHTML = ic('next'); b.hidden = true; document.body.appendChild(b); } const s = scroller(); b.hidden = !(s && s.scrollTop > 1400); }
function paintOffline() { let b = $('offline'); const off = typeof navigator !== 'undefined' && navigator.onLine === false; if (!b && off) { b = document.createElement('div'); b.id = 'offline'; b.setAttribute('role', 'status'); b.textContent = 'No connection. Everything here still works; sync and lookups wait until you are back online.'; document.body.appendChild(b); } if (b) b.hidden = !off; }
function whatsNew(force) {
  if (!force && (SEEN_BUILD === BUILD_NO || !SEEN_BUILD)) { if (!SEEN_BUILD) { SEEN_BUILD = BUILD_NO; DISK.kvSet('seenBuild', BUILD_NO); } return; }
  SEEN_BUILD = BUILD_NO; DISK.kvSet('seenBuild', BUILD_NO);
  // after an update: the one newest note, with the rest a tap away
  if (!force) return sheet('New in this build', '<div class="muted">Build ' + esc(BUILD_NO) + '</div><p style="margin:0">' + esc(WHATS_NEW[0]) + '</p><div class="row-btns"><button class="btn" data-a="whats-new">Everything that has changed</button></div>');
  sheet('What\'s new', '<div class="muted">Build ' + esc(BUILD_NO) + '</div><ul class="news">' + WHATS_NEW.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>');
}
function wireComfort() {
  AFTER_MAIN.push(comfortAfter);
  // the PC menu bar and other hosts ask for actions by name
  window.__act = (a, v) => { try { if (a === 'go') return go(v); if (a === 'log') return logSheet({}); if (a === 'quote') return quoteSheet(null, {}); if (a === 'stop') return stopSheet(''); if (a === 'tool') { go('insights'); S.tool = v; return render(); } if (a === 'sync-sheet') return syncSheet(); if (a === 'look-step') { setLook({ size: v === '0' ? 1 : LOOK.size + 0.05 * +v }); return toast('Text size ' + Math.round(LOOK.size * 100) + '%'); } if (ACT[a]) return ACT[a]({ dataset: { v: v || '' } }); } catch (e) { toast('That did not work: ' + (e && e.message || e)); } };
  wireHints();
  // the phone app hands over home-screen shortcuts and text shared from other apps
  const whenReady = (fn) => { const go = () => { if (typeof DB === 'undefined' || !DB || !$('main') || $('lock')) return setTimeout(go, 400); fn(); }; go(); };
  window.__shortcut = (what) => whenReady(() => { closeSheet(); if (what === 'log') logSheet({}); else if (what === 'quote') quoteSheet(null, {}); else if (what === 'stops') go('stops'); else if (what === 'scan' && ACT.scan) ACT.scan({ dataset: {} }); });
  window.__textIn = (text) => whenReady(() => { const t = String(text || '').trim(); if (!t) return; closeSheet(); logSheet({ type: 'Note', text: t }); toast('Shared text is in the box. Pick the customer and save, or change it first.'); });
  wireTouch(); wireEdge(); wireLock(); wireRunNotice();
  // PC tables: drag the edge of a heading to resize its column; the width is remembered per screen
  document.addEventListener('mousedown', (e) => { const h = e.target.closest && e.target.closest('i.rz'); if (!h) return; e.preventDefault(); e.stopPropagation(); const th = h.parentElement, [tab, i] = h.dataset.rz.split(':'), x0 = e.clientX, w0 = th.getBoundingClientRect().width; let w = w0;
    const move = (ev) => { w = Math.max(48, Math.round(w0 + ev.clientX - x0)); th.style.width = w + 'px'; }, up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); if (w !== w0) { S.f['tw_' + tab] = Object.assign({}, S.f['tw_' + tab] || {}, { [i]: w }); saveUi(); } };
    document.addEventListener('mousemove', move); document.addEventListener('mouseup', up); }, true);
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('i.rz')) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('dblclick', (e) => { const h = e.target.closest && e.target.closest('i.rz'); if (!h) return; e.preventDefault(); e.stopPropagation(); const [tab, i] = h.dataset.rz.split(':'), cur = Object.assign({}, S.f['tw_' + tab] || {}); delete cur[i]; S.f['tw_' + tab] = cur; saveUi(); renderMain(); }, true);
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); jumpSheet(); } }, true);
  document.addEventListener('contextmenu', (e) => { const dd = e.target.closest && e.target.closest('.kv dd'); if (!dd || e.target.closest('a,button,input,textarea')) return; const t = dd.textContent.trim(); if (!t) return; e.preventDefault(); copyText(t, 'Copied: ' + (t.length > 40 ? t.slice(0, 40) + '…' : t)); });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === '=' || e.key === '+' || e.key === '-' || e.key === '0')) { e.preventDefault(); setLook({ sizeSet: true, size: e.key === '0' ? 1 : LOOK.size + (e.key === '-' ? -0.05 : 0.05) }); toast('Text size ' + Math.round(LOOK.size * 100) + '%'); return; }
    if (e.key === 'Escape' && e.target.matches && e.target.matches('input[data-i="lf"]') && e.target.value) { e.preventDefault(); e.stopPropagation(); ACT['lf-clear'](e.target); }
  }, true);
  // nearing the end of a long list loads the next stretch by itself, so Show more rarely needs a tap
  // only the true paged lists, and never twice for a button that did not move on: a list that cannot grow must not be pressed over and over
  let lastMore = ''; const autoMore = () => { const b = document.querySelector('#main #list > .list > .more-btn, #main #list > button.more, #build-list > .more-btn'); if (!b || ($('sheet') && $('sheet').hidden === false)) return; const key = S.tab + '|' + (S.sel ? S.sel.id : '') + '|' + b.textContent; if (key === lastMore) return; const r = b.getBoundingClientRect(); if (r.top > 0 && r.top < window.innerHeight + 500) { lastMore = key; b.click(); } };
  let tick = 0; const onScroll = () => { if (tick) return; tick = setTimeout(() => { tick = 0; paintTop(); autoMore(); }, 150); };
  window.addEventListener('scroll', onScroll, { passive: true, capture: true });
  window.addEventListener('online', paintOffline); window.addEventListener('offline', paintOffline);
  setTimeout(() => { if (!$('sheet-wrap') || $('sheet-wrap').hidden !== false) whatsNew(false); }, 1500);
  setTimeout(autoBackup, 30000);
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'p') { e.preventDefault(); e.stopPropagation(); ACT['print-view'](); } }, true);
}
Object.assign(ACT, {
  'look-size': (el) => { setLook({ size: num(el.dataset.v), sizeSet: true }); renderMain(); },
  'look-face': (el) => { setLook({ face: el.dataset.v }); renderMain(); },
  'lf-clear': (el) => { const k = el.dataset.k; S.f[k] = ''; S.limit = 120; renderMain(); deskAfter(); comfortAfter(); const inp = document.querySelector('input[data-i="lf"][data-k="' + k + '"]'); if (inp && isWide()) inp.focus(); },
  'to-top': () => { const s = scroller(); if (s) s.scrollTo({ top: 0, behavior: 'smooth' }); },
  'whats-new': () => whatsNew(true),
});
CHANGE['look-hc'] = (el) => setLook({ hc: el.checked });
CHANGE['look-dense'] = (el) => setLook({ dense: el.checked }); CHANGE['look-zebra'] = (el) => setLook({ zebra: el.checked }); CHANGE['look-motion'] = (el) => setLook({ motion: el.checked }); CHANGE['look-buzz'] = (el) => setLook({ buzz: el.checked }); CHANGE['look-sound'] = (el) => { setLook({ sound: el.checked }); if (el.checked) chime('ok'); };

// ---------- health check: is this device's copy in good shape ----------
let _health = null;
async function healthFacts() {
  const out = { est: null }; try { if (navigator.storage && navigator.storage.estimate) out.est = await navigator.storage.estimate(); } catch (_) {}
  try { out.persist = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : null; } catch (_) {}
  return out;
}
const mb = (n) => n >= 1073741824 ? (Math.round(n / 107374182.4) / 10) + ' GB' : n >= 1048576 ? (Math.round(n / 104857.6) / 10) + ' MB' : Math.round(n / 1024) + ' KB';
TOOL.devhealth = () => {
  if (!_health) { healthFacts().then((h) => { _health = h; if (S.tool === 'devhealth') renderMain(); }); }
  const counts = {}; for (const r of DB.recs.values()) if (!r.f._del) counts[r.t] = (counts[r.t] || 0) + 1;
  const names = { company: 'Customers', contact: 'People', truck: 'Trucks', part: 'Parts', invoice: 'Invoices', line: 'Invoice lines', quote: 'Quotes', activity: 'Log entries', note: 'Notes', core: 'Cores', misc: 'Knowledge and lists', price: 'Price checks', photo: 'Photos', stop: 'Stops' };
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([t, n]) => [names[t] || t, n.toLocaleString()]);
  const cfg = typeof SYNC_CFG !== 'undefined' && SYNC_CFG, est = _health && _health.est, vins = DB.all('truck').filter((t) => t.f.vin && !Store.isSample(t.id) && vinOk(t.f.vin) === false).length, noDate = DB.all('activity').filter((a) => !a.f.date).length;
  const checks = [
    [cfg && cfg.repo ? 'ok' : 'warn', 'Sync', cfg && cfg.repo ? 'Set up with ' + cfg.repo + (typeof SY !== 'undefined' && SY && SY.last ? ', last synced ' + ago(SY.last) : '') : 'Not set up: this device is the only copy of your data'],
    [typeof navigator !== 'undefined' && navigator.onLine === false ? 'warn' : 'ok', 'Connection', typeof navigator !== 'undefined' && navigator.onLine === false ? 'Offline right now' : 'Online'],
    [est && est.quota && est.usage / est.quota > 0.8 ? 'bad' : 'ok', 'Storage', est ? mb(est.usage || 0) + ' used of about ' + mb(est.quota || 0) + ' allowed' : 'Not reported on this device'],
    [_health && _health.persist === false ? 'warn' : 'ok', 'Kept safe from clean-up', _health && _health.persist === true ? 'Yes' : _health && _health.persist === false ? 'The device may clear it if space runs very low; sync is your safety net' : 'Not reported'],
    [vins ? 'warn' : 'ok', 'VINs', vins ? vins + ' with a wrong check character, probably mistyped' : 'All add up'],
    [noDate ? 'warn' : 'ok', 'Log entries', noDate ? noDate + ' without a date' : 'All dated'],
    ['ok', 'Lookups', (typeof LEARNED_SHOPS !== 'undefined' ? allShops().length : 0) + ' parts catalogues asked directly, ' + Object.keys(dealerSuffixes()).length + ' dealer endings known'],
    ['ok', 'Build', BUILD_NO],
  ];
  return '<div class="list">' + checks.map(([tone, k, v]) => '<div class="row"><span class="grow"><div class="t">' + esc(k) + '</div><div class="s">' + esc(v) + '</div></span>' + pill(tone === 'ok' ? 'fine' : tone === 'warn' ? 'look' : 'act', tone === 'ok' ? 'ok' : tone) + '</div>').join('') + '</div>' +
    '<h2>Devices sharing this data</h2>' + (() => { const ds = deviceSeen(); return ds.length ? kv(ds.slice(0, 6).map(([d, ms]) => [(/^pc/.test(d) ? 'PC ' : /^phone/.test(d) ? 'Phone ' : '') + d.replace(/^(pc|phone)-/, ''), 'last changed something ' + ago(ms)])) : '<div class="muted small">Only sample records so far.</div>'; })() +
    '<h2>What is stored here</h2>' + kv(rows) + '<div class="row-btns"><button class="btn" data-a="whats-new">What\'s new in this build</button><button class="btn" data-a="guide">Everything this app can do</button></div>';
};
{ const g = TOOL_GROUPS[TOOL_GROUPS.length - 1][1], row = ['devhealth', 'Health check', 'Storage, sync, and anything that needs a look on this device', 'ins', 'check']; g.push(row); TOOL_BY_ID.devhealth = row; }

// ---------- follow-ups: move to a later day in one tap, or note that nobody answered ----------
function fuMove(id, to, note) { const r = DB.get(id); if (!r) return; const was = r.f.followUp; DB.put('activity', id, { followUp: to }); let made = null; if (note) made = DB.put('activity', null, { type: 'Call', text: note, company: r.f.company || '', date: today() }); closeSheet(); render(); toast((note ? 'Noted. ' : '') + 'Moved to ' + relDay(to), () => { DB.put('activity', id, { followUp: was }); if (made) DB.del(made.id); render(); }); }
Object.assign(ACT, {
  'fu-later': (el) => { const r = DB.get(el.dataset.id); if (!r) return; const from = String(r.f.followUp || today()).slice(0, 10) < today() ? today() : String(r.f.followUp).slice(0, 10), b = (n, l) => '<button class="tile" data-a="fu-move" data-id="' + r.id + '" data-to="' + shiftDate(from, n) + '">' + ic('next') + l + '</button>';
    sheet('Move this follow-up', '<div class="muted">' + esc([coName(r.f.company), r.f.text || r.f.type].filter(Boolean).join(': ').slice(0, 120)) + '</div><div class="tiles">' + b(1, 'Tomorrow') + b(3, 'In 3 days') + b(7, 'In a week') + b(14, 'In 2 weeks') + '<button class="tile" data-a="fu-noanswer" data-id="' + r.id + '" data-to="' + shiftDate(from, 1) + '">' + ic('phone') + 'Called, no answer</button></div>' + field({ k: 'to', label: 'Or pick a day', type: 'date' }, ''), { saveLabel: 'Move', onSave: (v) => { if (!v.to) return 'Pick a day, or tap one of the buttons'; fuMove(r.id, v.to); } }); },
  'fu-move': (el) => fuMove(el.dataset.id, el.dataset.to),
  'fu-noanswer': (el) => fuMove(el.dataset.id, el.dataset.to, 'Called, no answer'),
});

// ---------- a form closed by accident: what you typed is kept for ten minutes and offered back when the same form opens again ----------
let SHEET_SAVING = false, DRAFT = null, _dirty = false, _sheetTitle = '';
function keepDraft() { const pv = $('pdfview'); if (pv) pv.hidden = true; if (typeof SHEET === 'undefined' || !SHEET || !SHEET.onSave || SHEET_SAVING || !_dirty || !$('sheet') || $('sheet').hidden) { _dirty = false; return; } const v = vals(); if (Object.values(v).some((x) => typeof x === 'string' && x.trim().length > 2)) DRAFT = { title: _sheetTitle, v, at: Date.now() }; _dirty = false; }
function sheetOpened(title) { _sheetTitle = title; _dirty = false; if (title === 'Check before filing' && isWide() && window.innerWidth >= 1100) setTimeout(pdfButtons, 0); if (/^New (customer|part)$/.test(title)) setTimeout(() => foldForm(title), 0); if (/^New (customer|contact)$/.test(title)) setTimeout(cardHelp, 0); if (title === 'Log it' || title === 'Edit log') setTimeout(logHelp, 0); if (title === 'New quote' || title === 'Edit quote') setTimeout(quoteHelp, 0); if (SHEET_SAVING) { DRAFT = null; return; } if (!DRAFT || DRAFT.title !== title || Date.now() - DRAFT.at > 600000 || !SHEET || !SHEET.onSave) return; const b = $('sheet-body'); if (b) b.insertAdjacentHTML('afterbegin', '<div class="banner" id="draft-offer">You closed this before saving.<button type="button" class="btn sm" data-a="draft-back">Put back what I typed</button></div>'); }
ACT['draft-back'] = () => { if (!DRAFT) return; for (const e of document.querySelectorAll('#sheet [name]')) { if (!(e.name in DRAFT.v)) continue; if (e.type === 'checkbox') e.checked = !!DRAFT.v[e.name]; else if (e.type !== 'hidden' || !e.value) e.value = DRAFT.v[e.name]; } DRAFT = null; const o = $('draft-offer'); if (o) o.remove(); _dirty = true; };
if (typeof document !== 'undefined') document.addEventListener('input', (e) => { if (e.target.closest && e.target.closest('#sheet')) _dirty = true; }, true);

// ---------- the screen stays awake on today's stops while there are deliveries left ----------
let _wake = null;
async function paintWake() {
  const want = typeof navigator !== 'undefined' && 'wakeLock' in navigator && document.visibilityState === 'visible' && S.tab === 'stops' && !isWide() && (S.date || today()) === today() && stopsOn(today()).some((s) => !s.f.status);
  try { if (want && !_wake) { _wake = await navigator.wakeLock.request('screen'); _wake.addEventListener('release', () => { _wake = null; }); } else if (!want && _wake) { const w = _wake; _wake = null; await w.release(); } } catch (_) { _wake = null; }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { paintWake(); });

// ---------- where lookups ask: every shop with its record, a "never ask" switch, and the dealer endings the app knows ----------
TOOL.shops = () => {
  const names = new Map(); for (const [n] of SHOPIFY_SHOPS.concat(LEARNED_SHOPS)) names.set(n, 'catalogue'); for (const [n] of PRICE_SITES) if (!names.has(n)) names.set(n, 'big shop'); for (const n of Object.keys(SHOP_SCORE)) if (!names.has(n)) names.set(n, 'from searches'); for (const n of SHOP_BAN) if (![...names.keys()].some((k) => k.toLowerCase() === n)) names.set(n, 'from searches');
  const rows = [...names].map(([n, kind]) => ({ n, kind, s: SHOP_SCORE[n] || {}, ban: shopBanned(n) })).sort((a, b) => num(b.s.hit) - num(a.s.hit) || num(b.s.ok) - num(a.s.ok) || a.n.localeCompare(b.n));
  const sfx = dealerSuffixes(), ends = Object.keys(sfx).sort();
  return '<div class="muted">Shops that have stated prices for your numbers are asked first. Switch one off and no lookup will ask it again.</div><div class="list">' + rows.slice(0, 80).map((x) => '<div class="row' + (x.ban ? ' faded' : '') + '"><span class="grow"><div class="t">' + esc(x.n) + '</div><div class="s">' + esc([x.kind, num(x.s.hit) ? num(x.s.hit) + (num(x.s.hit) === 1 ? ' price found' : ' prices found') : num(x.s.ok) ? 'answers, nothing found yet' : num(x.s.bad) ? 'has not answered' : 'not asked yet'].join('  \u2022  ')) + '</div></span>' + (x.ban ? pill('never asked', '') : shopDead(x.n) ? pill('resting a week', 'warn') : '') + '<button class="btn sm" data-a="shop-ban" data-n="' + esc(x.n) + '">' + (x.ban ? 'Ask again' : 'Never ask') + '</button></div>').join('') + '</div>' +
    '<h2>Dealer endings</h2><div class="muted">A dealer number such as 5679573CUM is the maker\'s number with an ending added. When the dealer number is not found, lookups try the maker\'s number and only count it when the page names the maker.</div><div class="list">' + (ends.length ? ends.map((k) => '<div class="row"><span class="grow"><div class="t pn">' + esc(k) + '</div><div class="s">' + esc(sfx[k]) + (SFX_USER[k] ? '  \u2022  set by you' : SUFFIX_SEED[k] ? '' : '  \u2022  learned from your knowledge pages') + '</div></span><button class="btn sm" data-a="sfx-edit" data-k="' + esc(k) + '">Change</button></div>').join('') : '<div class="empty">None known yet.</div>') + '</div><div class="row-btns"><button class="btn" data-a="sfx-edit" data-k="">' + ic('plus') + 'Add an ending</button></div>';
};
Object.assign(ACT, {
  'shop-ban': (el) => { const n = el.dataset.n.toLowerCase(); SHOP_BAN = SHOP_BAN.includes(n) ? SHOP_BAN.filter((x) => x !== n) : SHOP_BAN.concat([n]); DISK.kvSet('shopBan', SHOP_BAN); renderMain(); },
  'sfx-edit': (el) => { const k = el.dataset.k; sheet(k ? 'Ending ' + k : 'Add a dealer ending', field({ k: 'sfx', label: 'Ending (three letters)', ph: 'BXW' }, k) + field({ k: 'brand', label: 'Maker', ph: 'Bendix' }, k ? dealerSuffixes()[k] || '' : '') + '<div class="muted small">Leave the maker empty to stop using this ending.</div>', { onSave: (v) => { const s = v.sfx.trim().toUpperCase(); if (!/^[A-Z]{3}$/.test(s)) return 'The ending is three letters'; SFX_USER[s] = v.brand.trim(); DISK.kvSet('sfxUser', SFX_USER); _sfx = null; closeSheet(); renderMain(); toast(v.brand.trim() ? s + ' means ' + v.brand.trim() : s + ' is no longer used'); } }); },
});
{ const g = TOOL_GROUPS[2][1], row = ['shops', 'Shops and dealer endings', 'Which shops lookups ask, how each has done, and the dealer endings they understand', 'part', 'search']; g.push(row); TOOL_BY_ID.shops = row; }

// ---------- Ctrl+K: jump to any screen, tool or record by typing a few letters ----------
function jumpItems(q) {
  const lo = q.trim().toLowerCase(), hit = (s) => !lo || s.toLowerCase().includes(lo), out = [];
  for (const [id, name] of TABS) if (hit(name)) out.push({ a: 'jump-go', v: 'tab:' + id, t: name, s: 'Screen', k: '' });
  for (const [, list] of TOOL_GROUPS) for (const [id, name, sub] of list) if (hit(name + ' ' + sub)) out.push({ a: 'jump-go', v: 'tool:' + id, t: name, s: 'Insights', k: '' });
  for (const [v, name] of [['log', 'Log a visit or call'], ['quote', 'New quote'], ['stop', 'Add a stop'], ['add', 'Add something'], ['print', 'Print this screen']]) if (hit(name)) out.push({ a: 'jump-go', v: 'do:' + v, t: name, s: 'Action', k: '' });
  if (lo.length >= 2) for (const r of searchAll(q, 8)) out.push({ a: 'jump-go', v: 'rec:' + r.t + ':' + (r.t === 'contact' ? r.f.company : r.id), t: titleOf(r), s: [TYPE_LABEL[r.t] || r.t, subOf(r)].filter(Boolean).join('  \u2022  '), k: r.t });
  return out.slice(0, lo ? 14 : 12);
}
const jumpHtml = (q) => { const it = jumpItems(q); return it.length ? it.map((x, i) => '<button class="row' + (i === 0 ? ' on' : '') + '" data-a="' + x.a + '" data-v="' + esc(x.v) + '">' + (x.k ? kico(x.k) : '') + '<span class="grow"><div class="t">' + esc(x.t) + '</div><div class="s">' + esc(x.s) + '</div></span></button>').join('') : '<div class="empty">Nothing by that name.</div>'; };
function jumpSheet() { sheet('Jump to', '<input class="inp" id="jump-q" data-i="jump" placeholder="A screen, a tool, a customer, a part number" autocomplete="off" autofocus><div class="list" id="jump-list">' + jumpHtml('') + '</div><div class="muted small">Enter opens the first one.</div>'); const i = $('jump-q'); if (i) { i.focus(); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const b = document.querySelector('#jump-list .row'); if (b) b.click(); } }); } }
INPUT.jump = (el) => { const l = $('jump-list'); if (l) l.innerHTML = jumpHtml(el.value); };
ACT.jump = () => jumpSheet();
ACT['jump-go'] = (el) => { const [kind, a, b] = el.dataset.v.split(':'); closeSheet(); if (kind === 'tab') go(a); else if (kind === 'tool') { go('insights'); S.tool = a; render(); } else if (kind === 'rec') openRec(a, b); else if (a === 'log') logSheet({}); else if (a === 'quote') quoteSheet(null, {}); else if (a === 'stop') stopSheet(''); else if (a === 'print') ACT['print-view'](); else ACT.add(); };

// ---------- the phone: a small tick when something is saved or done, pull down to sync, drag a form down to close it ----------
function buzz(msg) { feel(msg === undefined ? 'ok' : feelOf(msg)); }   // a different feel for still working, done and wrong
function wireTouch() {
  let y0 = 0, mode = '', dy = 0, tip = null;
  const pullTip = () => { if (!tip) { tip = document.createElement('div'); tip.id = 'pull'; document.body.appendChild(tip); } return tip; };
  document.addEventListener('touchstart', (e) => { mode = ''; dy = 0; if (e.touches.length !== 1 || isWide()) return; const t = e.target, sh = $('sheet'), open = sh && sh.hidden === false;
    if (open) { if (t.closest && t.closest('#sheet .sheet > header')) { mode = 'sheet'; y0 = e.touches[0].clientY; } return; }
    const s = document.scrollingElement || document.documentElement; let top = s.scrollTop <= 0;
    // the page itself rarely scrolls: the list or the open record does. Every scrolling area under the finger has to be at its top.
    for (let n = t && t.nodeType === 1 ? t : null; top && n && n !== document.body; n = n.parentElement) if (n.scrollTop > 0) top = false;
    if (top && !(t.closest && t.closest('input,textarea,select,.grip,.tbl-wrap,.chips'))) { mode = 'pull'; y0 = e.touches[0].clientY; } }, { passive: true });
  document.addEventListener('touchmove', (e) => { if (!mode) return; dy = e.touches[0].clientY - y0;
    if (mode === 'sheet') { const box = document.querySelector('#sheet .sheet'); if (box && dy > 0) box.style.transform = 'translateY(' + dy + 'px)'; }
    else if (mode === 'pull') { if (dy < 0) { mode = ''; if (tip) tip.hidden = true; return; } const el = pullTip(); el.hidden = dy < 24; const say = dy > 90 ? 'Let go to sync' : 'Pull down to sync'; if (say !== el.textContent && dy > 90 && typeof feel === 'function') feel('firm'); el.textContent = say; el.style.opacity = String(Math.min(1, dy / 90)); } }, { passive: true });
  const end = () => { const m = mode, d = dy; mode = ''; dy = 0; if (tip) tip.hidden = true;
    if (m === 'sheet') { const box = document.querySelector('#sheet .sheet'); if (d > 110) closeSheet(); else if (box) box.style.transform = ''; }
    else if (m === 'pull' && d > 90) { const bz = S.sel && S.sel.t === 'part' && typeof blazeReady === 'function' && blazeReady(); if (bz) ACT['blaze-one']({ dataset: { id: S.sel.id } }); if (typeof SY !== 'undefined' && SY) { syncNow(true); } else if (bz) { /* Blaze was the point */ } else { render(); toast('Sync is not set up on this device yet'); } } };
  document.addEventListener('touchend', end, { passive: true }); document.addEventListener('touchcancel', end, { passive: true });
}

// ---------- this year against last year, and who moved most ----------
TOOL.yoy = () => {
  const by = new Map(); for (const i of DB.all('invoice')) { const ym = ymOf(i.f.date); if (ym) by.set(ym, (by.get(ym) || 0) + num(i.f.total)); }
  const now = ymOf(today()), rows = []; let a = 0, b = 0, max = 1;
  for (let n = 11; n >= 0; n--) { const ym = shiftMonth(now, -n), ly = shiftMonth(ym, -12), x = by.get(ym) || 0, y = by.get(ly) || 0; rows.push([ym, x, y]); a += x; b += y; max = Math.max(max, x, y); }
  if (!b && !a) return '<div class="list"><div class="empty">No invoices yet.</div></div>';
  const pct = (x, y) => y ? (x >= y ? '+' : '\u2212') + Math.abs(Math.round((x - y) / y * 100)) + '%' : '', name = (ym) => new Date(ym + '-15T12:00:00').toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  return '<div class="stats pipe">' + '<div><b class="num">' + moneyShort(a) + '</b><span>last 12 months</span></div><div><b class="num">' + moneyShort(b) + '</b><span>the 12 before</span></div><div><b class="num" style="color:var(--' + (a >= b ? 'ok' : 'bad') + ')">' + (pct(a, b) || '\u2013') + '</b><span>change</span></div><div><b class="num">' + moneyShort(rows[11][1]) + '</b><span>this month so far, ' + (pct(rows[11][1], rows[11][2]) || 'no month to compare') + '</span></div></div>' +
    '<div class="tbl-wrap"><table><tr><th>MONTH</th><th class="n">THIS YEAR</th><th class="n">YEAR BEFORE</th><th class="n">CHANGE</th><th></th></tr>' + rows.slice().reverse().map(([ym, x, y]) => '<tr><td style="white-space:nowrap">' + name(ym) + '</td><td class="n">' + money(x) + '</td><td class="n">' + (y ? money(y) : '') + '</td><td class="n" style="color:var(--' + (x >= y ? 'ok' : 'bad') + ')">' + pct(x, y) + '</td><td style="min-width:90px"><div style="height:6px;border-radius:3px;background:var(--steel);width:' + Math.round(x / max * 100) + '%"></div><div style="height:6px;border-radius:3px;background:var(--line);margin-top:2px;width:' + Math.round(y / max * 100) + '%"></div></td></tr>').join('') + '</table></div><div class="muted small">The top bar is this year, the bar under it is the same month a year before. The current month is not over yet.</div>';
};
TOOL.movers = () => {
  const t = today(), a0 = shiftDate(t, -90), b0 = shiftDate(t, -180), cur = new Map(), prev = new Map();
  for (const i of DB.all('invoice')) { const d = String(i.f.date || '').slice(0, 10), c = i.f.company; if (!c || !d || d < b0) continue; const m = d >= a0 ? cur : prev; m.set(c, (m.get(c) || 0) + num(i.f.total)); }
  const all = [...new Set([...cur.keys(), ...prev.keys()])].filter((id) => DB.get(id)).map((id) => ({ id, now: cur.get(id) || 0, was: prev.get(id) || 0 })).map((x) => Object.assign(x, { d: x.now - x.was })), up = all.filter((x) => x.d > 0).sort((p, q) => q.d - p.d).slice(0, 8), down = all.filter((x) => x.d < 0).sort((p, q) => p.d - q.d).slice(0, 8);
  const list = (rows, tone, word) => rows.length ? '<div class="list">' + rows.map((x) => row('company', x.id, coName(x.id), money(x.now) + ' in the last 90 days, ' + money(x.was) + ' in the 90 before', '<span class="num" style="color:var(--' + tone + ')">' + (x.d > 0 ? '+' : '\u2212') + moneyShort(Math.abs(x.d)) + '</span>', kico('company'))).join('') + '</div>' : '<div class="list"><div class="empty">Nobody ' + word + '.</div></div>';
  return '<h2>Buying more</h2>' + list(up, 'ok', 'is buying more than before') + '<h2>Buying less</h2>' + list(down, 'bad', 'has dropped off') + '<div class="muted small">The last 90 days against the 90 days before. Tap a customer to open them.</div>';
};
{ const g = TOOL_GROUPS[0][1]; for (const row of [['yoy', 'This year against last year', 'Each month beside the same month a year before', 'ins', 'chart'], ['movers', 'Who moved most', 'Customers buying more, and less, than three months ago', 'company', 'chart']]) { g.push(row); TOOL_BY_ID[row[0]] = row; } }

// ---------- sync that has gone quiet ----------
function staleSync() { if (typeof SY === 'undefined' || !SY || !SY.lastOk || Date.now() - SY.lastOk < 26 * 3600e3) return ''; return '<div class="banner">This device last synced ' + ago(SY.lastOk) + '. Anything added on the other device since then is not here yet.<button class="btn sm" data-a="sync-now">Sync now</button></div>'; }
ACT['sync-now'] = () => syncNow(true);

// ---------- a customer's buying rhythm: twelve months at a glance ----------
SECTIONS.company.push((c) => { if (S.rtab && S.rtab !== 'overview') return ''; const by = new Map(); for (const i of DB.by('invoice', 'company').get(c.id) || []) { const ym = ymOf(i.f.date); if (ym) by.set(ym, (by.get(ym) || 0) + num(i.f.total)); }
  const now = ymOf(today()), m = []; for (let n = 11; n >= 0; n--) { const ym = shiftMonth(now, -n); m.push([ym, by.get(ym) || 0]); } const max = Math.max(...m.map((x) => x[1])); if (!max) return '';
  const quiet = m.filter((x) => !x[1]).length, w = 100 / 12;
  return '<section class="col" style="gap:8px"><h2>Buying rhythm</h2><div class="rhythm" role="img" aria-label="Invoiced each month for the last twelve months">' + m.map(([ym, v]) => '<div title="' + new Date(ym + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + ': ' + money(v) + '"><i style="height:' + Math.max(v ? 6 : 2, Math.round(v / max * 100)) + '%"' + (v ? '' : ' class="none"') + '></i><span>' + new Date(ym + '-15T12:00:00').toLocaleDateString('en-US', { month: 'narrow' }) + '</span></div>').join('') + '</div><div class="muted small">Best month ' + money(max) + '. ' + (quiet ? quiet + (quiet === 1 ? ' month' : ' months') + ' with no invoice in the last twelve.' : 'Bought every month in the last twelve.') + '</div></section>'; });

// ---------- the same person entered twice on one customer ----------
function dupContacts(coId) { const ps = DB.by('contact', 'company').get(coId) || [], groups = new Map(); for (const p of ps) { const tel = String(p.f.phone || '').replace(/\D/g, '').slice(-10), key = (String(p.f.name || '').trim().toLowerCase().replace(/\s+/g, ' ')) || (tel.length === 10 ? 'tel:' + tel : ''); if (!key) continue; (groups.get(key) || groups.set(key, []).get(key)).push(p); } return [...groups.values()].filter((g) => g.length > 1); }
SECTIONS.company.push((c) => { if (S.rtab !== 'people') return ''; const g = dupContacts(c.id); return g.length ? '<div class="banner">' + g.map((x) => esc(x[0].f.name || x[0].f.phone)).join(', ') + (g.length === 1 ? ' is' : ' are') + ' listed more than once.<button class="btn sm" data-a="contacts-merge" data-id="' + c.id + '">Merge</button></div>' : ''; });
ACT['contacts-merge'] = (el) => { let n = 0; for (const g of dupContacts(el.dataset.id)) { const filled = (p) => Object.values(p.f).filter((v) => v !== '' && v != null).length, [keep, ...rest] = g.slice().sort((a, b) => filled(b) - filled(a)), patch = {}; for (const o of rest) { for (const k in o.f) if (k[0] !== '_' && (keep.f[k] === '' || keep.f[k] == null) && patch[k] == null && o.f[k] !== '' && o.f[k] != null) patch[k] = o.f[k]; } if (Object.keys(patch).length) DB.put('contact', keep.id, patch); for (const o of rest) { DB.del(o.id); n++; } } render(); toast(n + (n === 1 ? ' duplicate merged' : ' duplicates merged')); };

// ---------- print whatever is on screen: a customer page, the day's stops, a report ----------
ACT['print-view'] = () => { const src = S.sel && $('detail') && $('detail').innerText.trim() ? $('detail') : $('main'); if (!src) return; const c = src.cloneNode(true); c.querySelectorAll('.actions, .row-btns, .icon-btn, .more-btn, button.more, input, select, .chips, .seg, .banner, .btn, .quick, [data-a="fold"] svg').forEach((n) => n.remove()); const title = (src.querySelector('h1, h2') || {}).textContent || 'CRM Offline'; printDoc(title, '<div class="pv"><div class="pv-top">' + esc(settings().shop || 'CRM Offline') + ' \u2022 ' + esc(niceDate(today())) + '</div>' + c.innerHTML + '</div>'); };

// ---------- automatic backups: a copy kept on this device each week, the last four, in case an import or a mistake goes wrong ----------
let AUTO_BK = [];
async function autoBackup() { try { AUTO_BK = (await DISK.kvGet('autoBk')) || []; const last = AUTO_BK.length ? AUTO_BK[AUTO_BK.length - 1].at : 0; if (Date.now() - last < 7 * 864e5 || DB.recs.size < 20 || hasDemo()) return; const text = backupJson(); if (text.length > 60e6) return; AUTO_BK = AUTO_BK.concat([{ at: Date.now(), n: DB.recs.size }]).slice(-4); await DISK.kvSet('autoBk:' + AUTO_BK[AUTO_BK.length - 1].at, text); await DISK.kvSet('autoBk', AUTO_BK); const keep = new Set(AUTO_BK.map((b) => b.at)); for (const old of ((await DISK.kvGet('autoBkAll')) || [])) if (!keep.has(old)) await DISK.kvSet('autoBk:' + old, ''); await DISK.kvSet('autoBkAll', [...keep]); } catch (_) {} }
function autoBackupHtml() { return '<div class="muted small">Once a week a copy of your records is kept on this device, and the last four are held. Photos are not included; sync keeps those.</div>' + (AUTO_BK.length ? '<div class="list">' + AUTO_BK.slice().reverse().map((b) => '<div class="row"><span class="grow"><div class="t">' + esc(niceDate(new Date(b.at).toISOString().slice(0, 10))) + '</div><div class="s">' + num(b.n).toLocaleString() + ' records</div></span><button class="btn sm" data-a="autobk-restore" data-at="' + b.at + '">Bring back</button></div>').join('') + '</div>' : '<div class="muted small">None yet. The first is made once you have your own records here.</div>'); }
ACT['autobk-restore'] = async (el) => { const text = await DISK.kvGet('autoBk:' + el.dataset.at); if (!text) return toast('That copy is no longer on this device'); sheet('Bring back this copy?', '<div class="muted">Records from ' + esc(niceDate(new Date(+el.dataset.at).toISOString().slice(0, 10))) + ' are merged in. Anything you changed after that day keeps its newer version, and nothing you have now is deleted.</div>', { saveLabel: 'Bring back', onSave: () => { closeSheet(); importDone(importFiles([{ name: 'automatic-backup.json', text }])); } }); };

// ---------- the same truck model at other customers: who else runs one ----------
SECTIONS.truck.push((t) => { const key = (x) => [x.f.make, x.f.model].filter(Boolean).join(' ').toLowerCase().replace(/[^a-z0-9]/g, ''), k = key(t); if (k.length < 3) return ''; const byCo = new Map(); for (const o of DB.all('truck')) { if (o.id === t.id || !o.f.company || o.f.company === t.f.company || key(o) !== k || !DB.get(o.f.company)) continue; byCo.set(o.f.company, (byCo.get(o.f.company) || 0) + 1); }
  const rows = [...byCo].sort((a, b) => b[1] - a[1]).slice(0, 8); return rows.length ? '<section class="col" style="gap:8px"><h2>Who else runs a ' + esc([t.f.make, t.f.model].filter(Boolean).join(' ')) + '</h2><div class="list">' + rows.map(([id, n]) => row('company', id, coName(id), n + (n === 1 ? ' truck' : ' trucks') + ' of this model', '', kico('company'))).join('') + '</div><div class="muted small">' + byCo.size + (byCo.size === 1 ? ' other customer' : ' other customers') + '. What sells for this truck may sell to them.</div></section>' : ''; });

// ---------- where you are, on PC: the records you came through, each one a click back ----------
function paintCrumbs() { const d = $('detail'); if (!d || !isWide() || !S.sel || !S.stack.length || d.querySelector('.crumbs')) return; const path = S.stack.slice(-3).map((x, i, a) => { const r = x.id && DB.get(x.id); return r ? '<button class="btn sm quiet" data-a="crumb" data-n="' + (a.length - i) + '">' + esc(titleOf(r).slice(0, 28)) + '</button><span class="muted">\u203A</span>' : ''; }).join(''); if (path) (d.querySelector('.col') || d).insertAdjacentHTML('afterbegin', '<div class="crumbs bar">' + path + '<span class="muted small">' + esc((TYPE_LABEL[S.sel.t] || '').toLowerCase()) + '</span></div>'); }
ACT.crumb = (el) => { let n = +el.dataset.n; while (n-- > 0 && S.stack.length) S.sel = S.stack.pop(); pushHist(); render(); };

// ---------- when a record last changed, and on which device ----------
function paintChanged() { const d = $('detail'); if (!d || !S.sel || d.querySelector('.changed')) return; const r = S.sel.id && DB.get(S.sel.id); if (!r || !r.m) return; let best = ''; for (const k in r.m) if (r.m[k] > best) best = r.m[k]; const m = /^([0-9a-z]{9})\.[0-9a-z]{3}\.(.+)$/.exec(best); if (!m) return; const ms = parseInt(m[1], 36); if (!(ms > 1e12)) return;
  const dev = m[2], where = dev === 'notion' ? 'from Notion' : /^pc/.test(dev) ? 'on the PC' : /^phone/.test(dev) ? 'on the phone' : ''; (d.querySelector('.col') || d).insertAdjacentHTML('beforeend', '<div class="changed muted small">Last changed ' + esc(ago(ms)) + (where ? ' ' + where : '') + '.</div>'); }

// ---------- a dot on a screen's tab when sync has brought something new for it ----------
const FRESH = new Set(), TYPE_TAB = { company: 'customers', contact: 'customers', truck: 'customers', part: 'parts', invoice: 'invoices', line: 'invoices', quote: 'quotes', note: 'notes', activity: 'follow', core: 'cores', stop: 'stops' };
function noteFresh(r) { const tab = r.t === 'misc' ? (/knowledge/i.test(r.f.db || '') ? 'knowledge' : /deal/i.test(r.f.db || '') ? 'deals' : '') : TYPE_TAB[r.t]; if (tab && tab !== S.tab && !FRESH.has(tab)) { FRESH.add(tab); clearTimeout(noteFresh.t); noteFresh.t = setTimeout(paintFresh, 400); } }
function paintFresh() { FRESH.delete(S.tab); for (const b of document.querySelectorAll('[data-a="go"][data-tab]')) b.classList.toggle('fresh', FRESH.has(b.dataset.tab)); const more = document.querySelector('#tabs [data-tab="more"]'); if (more) more.classList.toggle('fresh', [...FRESH].some((t) => !document.querySelector('#tabs [data-tab="' + t + '"]'))); }

// ---------- a note that turns out to be a task, or something worth keeping ----------
Object.assign(ACT, {
  'note-more': (el) => { const n = DB.get(el.dataset.id); if (!n) return; sheet('Make this note into', '<div class="muted">' + esc(String(n.f.title || n.f.text || '').slice(0, 140)) + '</div><div class="tiles"><button class="tile" data-a="note-fu" data-id="' + n.id + '" data-n="1">' + ic('follow') + 'A follow-up tomorrow</button><button class="tile" data-a="note-fu" data-id="' + n.id + '" data-n="7">' + ic('follow') + 'A follow-up in a week</button><button class="tile" data-a="note-know" data-id="' + n.id + '">' + ic('book') + 'A knowledge page</button></div><div class="muted small">The note itself stays; it is marked done when it becomes a follow-up.</div>'); },
  'note-fu': (el) => { const n = DB.get(el.dataset.id); if (!n) return; const to = shiftDate(today(), +el.dataset.n), a = DB.put('activity', null, { type: 'Task', text: [n.f.title, n.f.text].filter(Boolean).join(': '), company: n.f.company || '', date: today(), followUp: to }); DB.put('note', n.id, { done: true }); closeSheet(); render(); toast('Follow-up set for ' + relDay(to), () => { DB.del(a.id); DB.put('note', n.id, { done: false }); render(); }); },
  'note-know': (el) => { const n = DB.get(el.dataset.id); if (!n) return; const lines = String(n.f.text || '').split('\n'), name = (n.f.title || lines[0] || 'Note').slice(0, 80), r = DB.put('misc', null, { db: dbNameFor(/knowledge/i, 'Industry Knowledge'), name, notes: n.f.title ? String(n.f.text || '') : lines.length > 1 ? lines.slice(1).join('\n').trim() : String(n.f.text || '') }); closeSheet(); S.tab = 'knowledge'; openRec('misc', r.id); toast('Knowledge page made from the note', () => { DB.del(r.id); render(); }); },
});

// ---------- quotes: templates for jobs you quote often, and the customer's usual parts one tap each ----------
function qlAdd(l) { if (!SHEET || !SHEET.lines) return; const L = SHEET.lines; let i = L.findIndex((x) => !String(x.pn || '').trim() && !String(x.desc || '').trim()); if (i < 0) { L.push({ pn: '', desc: '', qty: 1, price: '' }); i = L.length - 1; } L[i] = { pn: l.pn || '', desc: l.desc || '', qty: l.qty == null ? 1 : l.qty, price: l.price == null ? '' : l.price }; if (L[i].pn) fillLine(i); }
function quoteHelp() { const ql = $('ql'); if (!ql || !SHEET || !SHEET.lines) return; let box = $('ql-help'); if (!box) { ql.parentElement.insertAdjacentHTML('beforebegin', '<div id="ql-help" class="col" style="gap:6px"></div>'); box = $('ql-help'); }
  const co = resolveQuiet(), have = new Set(SHEET.lines.map((x) => normPn(x.pn))), usual = co ? usualParts(co).filter((u) => !have.has(u.k)).slice(0, 8) : [], tpls = DB.all('tpl').sort((a, b) => (a.f.name || '').localeCompare(b.f.name || ''));
  box.innerHTML = (tpls.length ? '<div class="chips" style="flex-wrap:wrap"><span class="muted small">Templates</span>' + tpls.map((t) => '<button type="button" class="chip" data-a="tpl-use" data-id="' + t.id + '">' + esc(t.f.name) + '<span class="muted" style="margin-left:6px">' + (t.f.lines || []).length + '</span></button>').join('') + '<button type="button" class="btn sm quiet" data-a="tpl-manage">Manage</button></div>' : '') +
    (usual.length ? '<div class="chips" style="flex-wrap:wrap"><span class="muted small">They usually buy</span>' + usual.map((u) => { const p = partIndex().byPn.get(u.k); return '<button type="button" class="chip" data-a="ql-usual" data-k="' + esc(u.k) + '" title="' + esc((p && p.f.desc) || u.desc || '') + '">' + esc(p ? p.f.pn : u.k.toUpperCase()) + '</button>'; }).join('') + '</div>' : ''); }
const qlRedraw = () => { $('ql').innerHTML = linesHtml(); quoteHelp(); _dirty = true; };
Object.assign(ACT, {
  'ql-usual': (el) => { const u = usualParts(resolveQuiet()).find((x) => x.k === el.dataset.k), p = partIndex().byPn.get(el.dataset.k); if (!u) return; qlAdd({ pn: p ? p.f.pn : u.k.toUpperCase(), desc: (p && p.f.desc) || u.desc || '', qty: Math.max(1, Math.round(u.qty / Math.max(1, u.n))), price: u.price || '' }); qlRedraw(); },
  'tpl-use': (el) => { const t = DB.get(el.dataset.id); if (!t) return; for (const l of t.f.lines || []) qlAdd({ pn: l.pn, desc: l.desc, qty: l.qty, price: '' }); qlRedraw(); toast('Added ' + (t.f.lines || []).length + ' lines from ' + t.f.name + '. Prices are filled from what this customer last paid.'); },
  'tpl-save': (el) => { const q = DB.get(el.dataset.id); if (!q || !(q.f.lines || []).length) return toast('This quote has no lines to keep'); sheet('Save as a template', field({ k: 'name', label: 'Name it for the job', ph: 'Brake job, drive axle' }, '') + '<div class="muted small">' + q.f.lines.length + ' lines are kept, with their quantities. Prices are not kept: each new quote fills them in for its own customer.</div>', { onSave: (v) => { if (!v.name.trim()) return 'Give it a name'; DB.put('tpl', null, { name: v.name.trim(), lines: q.f.lines.map((l) => ({ pn: l.pn, desc: l.desc, qty: l.qty })) }); closeSheet(); toast('Template saved. It is offered on every new quote.'); } }); },
  'tpl-manage': () => { const keep = SHEET; const tpls = DB.all('tpl'); const box = $('ql-help'); if (box) box.insertAdjacentHTML('beforeend', '<div class="list" id="tpl-list">' + tpls.map((t) => '<div class="row"><span class="grow"><div class="t">' + esc(t.f.name) + '</div><div class="s">' + esc((t.f.lines || []).map((l) => l.pn || l.desc).slice(0, 5).join(', ')) + '</div></span><button type="button" class="btn sm" data-a="tpl-del" data-id="' + t.id + '">Delete</button></div>').join('') + '</div>'); },
  'tpl-del': (el) => { DB.del(el.dataset.id); quoteHelp(); },
});
if (typeof document !== 'undefined') document.addEventListener('change', (e) => { if (e.target.closest && e.target.closest('#sheet') && /company/i.test(e.target.name || '') && $('ql-help')) setTimeout(quoteHelp, 50); }, true);

// ---------- the phone: swipe in from the left edge to go back; a one-time hint that rows can be swiped ----------
function wireEdge() { let x0 = -1, y0 = 0; document.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 && e.touches[0].clientX < 22 && !isWide() ? e.touches[0].clientX : -1; y0 = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', (e) => { if (x0 < 0) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0); x0 = -1; if (dx > 90 && dy < 60) back(); }, { passive: true });
  setTimeout(async () => { try { if (isWide() || (await DISK.kvGet('swipeHint')) || !document.querySelector('#list .row')) return; await DISK.kvSet('swipeHint', 1); toast('Tip: swipe a row sideways, or press and hold it, for quick actions'); } catch (_) {} }, 20000); }

// ---------- forms say what is wrong right where you are looking, not only in a passing notice ----------
ACT['sheet-save'] = () => { SHEET_SAVING = true; let err; try { err = SHEET.onSave(vals()); } finally { SHEET_SAVING = false; } const sh = $('sheet'); if (!sh || sh.hidden) return; let box = sh.querySelector('.form-err'); if (!err) { if (box) box.remove(); return; }
  if (!box) { const foot = sh.querySelector('footer') || sh.querySelector('.body'); foot.insertAdjacentHTML('beforebegin', '<div class="form-err" role="alert"></div>'); box = sh.querySelector('.form-err'); } box.textContent = err;
  // point at the field the message is about, when its label is named in the message
  let hit = null; for (const lab of sh.querySelectorAll('label.field, .field')) { const name = (lab.querySelector('span') || {}).textContent || ''; const inp = lab.querySelector('input, textarea, select'); if (inp) inp.classList.remove('bad'); if (!hit && name && inp && err.toLowerCase().includes(name.toLowerCase().split(' (')[0])) hit = inp; }
  if (!hit && /customer/i.test(err)) hit = sh.querySelector('[name=companyName]'); if (hit) { hit.classList.add('bad'); hit.focus(); } buzz(); };

// ---------- logging a visit: the usual outcomes are one tap ----------
const LOG_SAYS = ['Dropped off parts', 'Took an order', 'Gave a quote', 'Picked up cores', 'Nobody there', 'Left a voicemail', 'Left a message'];
function logHelp() { const t = document.querySelector('#sheet textarea[name=text]'); if (!t || $('log-says')) return; t.closest('.field, label').insertAdjacentHTML('beforebegin', '<div class="chips" id="log-says" style="flex-wrap:wrap">' + LOG_SAYS.map((x) => '<button type="button" class="chip" data-a="log-say" data-v="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>'); }
ACT['log-say'] = (el) => { const t = document.querySelector('#sheet textarea[name=text]'); if (!t) return; const v = el.dataset.v; t.value = t.value.trim() ? t.value.replace(/\s*$/, '') + (/[.!?]$/.test(t.value.trim()) ? ' ' : '. ') + v + '.' : v + '.'; _dirty = true; if (/nobody|voicemail|message/i.test(v)) { const f = $('f-followUp'); if (f && !f.value) f.value = shiftDate(today(), 1); } t.focus(); };

// ---------- double-click a detail on a record to edit that very field (PC) ----------
if (typeof document !== 'undefined') document.addEventListener('dblclick', (e) => { const dd = e.target.closest && e.target.closest('#detail .kv dd'); if (!dd || !S.sel || !FORMS[S.sel.t] || e.target.closest('a,button')) return; const label = (dd.previousElementSibling || {}).textContent || '', lo = label.trim().toLowerCase(), f = lo && FORMS[S.sel.t].fields.find((x) => { const l = String(x.label || '').split(' (')[0].toLowerCase(); return l && (l === lo || l.startsWith(lo) || lo.startsWith(l) || x.k === lo); }); if (!f) return; e.preventDefault(); editRec(S.sel.t, S.sel.id); const inp = $('f-' + f.k); if (inp) { inp.focus(); if (inp.select) inp.select(); } });

// ---------- press and hold (or right-click) a screen's tab to reopen the last record you had open there ----------
if (typeof document !== 'undefined') document.addEventListener('contextmenu', (e) => { const b = e.target.closest && e.target.closest('[data-a="go"][data-tab]'); if (!b) return; const want = { customers: ['company'], parts: ['part'], invoices: ['invoice'], quotes: ['quote'], knowledge: ['misc'], deals: ['misc'] }[b.dataset.tab]; if (!want) return; const hit = (typeof RECENT !== 'undefined' ? RECENT : []).map((x) => DB.get(x.id)).find((r) => r && want.includes(r.t) && (r.t !== 'misc' || (b.dataset.tab === 'knowledge') === /knowledge/i.test(r.f.db || ''))); if (!hit) return; e.preventDefault(); go(b.dataset.tab); openRec(hit.t, hit.id, false); toast('Back to ' + titleOf(hit)); }, true);

// ---------- hold Alt on PC to see the shortcut for each thing ----------
function wireHints() { const show = (on) => document.documentElement.classList.toggle('hints', on); document.addEventListener('keydown', (e) => { if (e.key === 'Alt' && isWide()) { [...document.querySelectorAll('#rail [data-a="go"][data-tab]')].slice(0, 9).forEach((b, i) => { b.dataset.hint = String(i + 1); }); const add = document.querySelector('[data-a="add"]'); if (add) add.dataset.hint = 'N'; const q = $('q'); if (q && q.parentElement) q.parentElement.dataset.hint = '/'; show(true); } }); document.addEventListener('keyup', (e) => { if (e.key === 'Alt') show(false); }); window.addEventListener('blur', () => show(false)); }

// ---------- a failed sync tries again by itself, a little later each time, without bothering you ----------
let _retryN = 0, _retryT = 0;
function syncRetry(r, loud) { clearTimeout(_retryT); if (!r || r.ok) { _retryN = 0; return; } if (typeof navigator !== 'undefined' && navigator.onLine === false) return; if (/key|token|repository|401|403|404/i.test(String(r.error || ''))) return;      // a wrong key will not fix itself
  const wait = [30, 120, 300, 900][Math.min(_retryN, 3)] * 1000; _retryN++; _retryT = setTimeout(() => { if (typeof SY !== 'undefined' && SY && !SY.busy) syncNow(); }, wait); }
// a thin line across the top while a sync is running
function paintSyncBar() { let b = $('syncbar'); const on = typeof SY !== 'undefined' && SY && SY.busy; if (!b && on) { b = document.createElement('div'); b.id = 'syncbar'; document.body.appendChild(b); } if (b) b.hidden = !on; }
if (typeof document !== 'undefined') setInterval(paintSyncBar, 700);

// ---------- a new customer or contact from a pasted signature, business card text or email footer ----------
function readCard(text) { const t = String(text || '').replace(/\r/g, ''), lines = t.split('\n').map((l) => l.trim()).filter(Boolean), out = {};
  const em = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.exec(t); if (em) out.email = em[0];
  const ph = /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.exec(t); if (ph) out.phone = ph[0].trim();
  const csz = /^(.*?),?\s+([A-Z]{2})\.?\s+(\d{5})(?:-\d{4})?$/; for (let i = 0; i < lines.length; i++) { const m = csz.exec(lines[i]); if (!m) continue; const parts = m[1].split(',').map((x) => x.trim()).filter(Boolean); out.city = parts.pop() || ''; out.state = m[2]; out.zip = m[3]; if (parts.length) out.address = parts.join(', '); else if (i > 0 && /^\d+\s+\S/.test(lines[i - 1])) out.address = lines[i - 1]; break; }
  const plain = lines.filter((l) => l !== out.address && !csz.test(l) && !(out.email && l.includes(out.email)) && !(ph && l.includes(ph[0])) && !/^(www\.|https?:)/i.test(l));
  if (plain[0]) out.name = plain[0].replace(/^(name|company)\s*:\s*/i, ''); if (plain[1] && plain[1].length < 40 && !/\d{3}/.test(plain[1])) out.role = plain[1]; out.org = plain.find((l) => /\b(llc|inc|corp|ltd|co|company|trucking|hauling|transport|transportation|logistics|farms?|excavating|aggregates|leasing|lines|express|services?|equipment)\b\.?/i.test(l)) || ''; return out; }
function cardHelp() { const b = $('sheet-body'); if (!b || $('card-paste')) return; b.insertAdjacentHTML('afterbegin', '<details id="card-paste"><summary class="btn sm quiet" style="display:inline-flex">Paste their details instead of typing</summary><textarea data-i="card" class="inp" style="min-height:90px;margin-top:6px" placeholder="Paste a signature, an email footer or the text of a business card"></textarea></details>'); }
INPUT.card = (el) => { const c = readCard(el.value); let n = 0; if (_sheetTitle === 'New customer' && c.org) c.name = c.org; for (const k of ['name', 'phone', 'email', 'address', 'city', 'state', 'zip', 'role']) { const f = document.querySelector('#sheet [name="' + k + '"]'); if (f && c[k] && (!f.value || f.dataset.card)) { f.value = c[k]; f.dataset.card = '1'; n++; } } _dirty = true; };

// ---------- background lookups only when it costs nothing: on Wi-Fi and while charging (a choice, off by default) ----------
let BGLOOK = { careful: false };
async function okToBulk() { if (!BGLOOK.careful) return true; try { const c = navigator.connection; if (c && c.type && !/wifi|ethernet/.test(c.type)) return false; if (c && c.saveData) return false; if (navigator.getBattery) { const b = await navigator.getBattery(); if (!b.charging && b.level < 0.999) return false; } } catch (_) {} return true; }
function bulkHtml() { return lookBox('bulk-careful', BGLOOK.careful, 'Only look parts up in the background on Wi-Fi and while charging') + '<div class="muted small">Checking one part yourself, or starting a run yourself, always works. This only holds back the lookups the app starts by itself.</div>'; }
CHANGE['bulk-careful'] = (el) => { BGLOOK.careful = el.checked; DISK.kvSet('bulk', BGLOOK); if (!el.checked) autoLookupSoon(4000); };
// a long run finishing while the PC window is in the background says so
function wireRunNotice() { let was = false, n0 = 0; setInterval(() => { const on = typeof RUN !== 'undefined' && RUN.on; if (on && !was) n0 = RUN.total; if (!on && was && n0 >= 5 && (document.hidden || !document.hasFocus()) && typeof Notification !== 'undefined' && Notification.permission === 'granted') { try { new Notification('CRM Offline', { body: 'The lookup run has finished: ' + RUN.done + ' of ' + n0 + ' parts checked.' }); } catch (_) {} } was = on; }, 2000); }
ACT['cam-truck'] = (el) => { const vin = el.dataset.vin; if (typeof closeCamera === 'function') closeCamera(); editRec('truck', null, { vin, company: S.sel && S.sel.t === 'company' ? S.sel.id : '' }); };

// ---------- app lock: a PIN before the app shows anything, for a phone that gets handed around. A privacy screen, not encryption. ----------
let LOCK = null, _hiddenAt = 0;
const pinHash = (pin, salt) => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; const s = salt + '|' + pin; for (let r = 0; r < 600; r++) for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i) + r; h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); h1 = (h1 << 13) | (h1 >>> 19); } return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36); };
function lockHtml() { return LOCK ? '<div class="muted small">A PIN is asked for when the app opens, and after it has been in the background for three minutes.</div><div class="row-btns"><button class="btn" data-a="lock-off">Turn the lock off</button></div>' : '<div class="muted small">Ask for a PIN when the app opens. This hides the app from someone holding your phone; it does not encrypt the data. If you forget the PIN, clearing the app\'s storage removes the lock, and sync brings your records back.</div><div class="row-btns"><button class="btn" data-a="lock-set">Set a PIN</button></div>'; }
function showLock() { if (!LOCK || $('lock')) return; const el = document.createElement('div'); el.id = 'lock'; el.innerHTML = '<form class="box" id="lock-form"><h2>CRM Offline is locked</h2><input class="inp" id="lock-pin" type="password" inputmode="numeric" autocomplete="off" aria-label="PIN" placeholder="PIN"><div class="err" id="lock-err"></div><button class="btn go" type="submit">Unlock</button></form>'; document.body.appendChild(el); const i = $('lock-pin'); if (i) i.focus();
  $('lock-form').addEventListener('submit', (e) => { e.preventDefault(); if (LOCK && pinHash($('lock-pin').value, LOCK.salt) === LOCK.hash) el.remove(); else { $('lock-err').textContent = 'That is not the PIN'; $('lock-pin').value = ''; buzz(); } }); }
function wireLock() { showLock(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') _hiddenAt = Date.now(); else if (LOCK && _hiddenAt && Date.now() - _hiddenAt > 180000) showLock(); }); }
Object.assign(ACT, {
  'lock-set': () => sheet('Set a PIN', field({ k: 'pin', label: 'PIN, 4 to 8 digits', type: 'password' }, '') + field({ k: 'pin2', label: 'The same PIN again', type: 'password' }, ''), { onSave: (v) => { if (!/^\d{4,8}$/.test(v.pin)) return 'PIN, 4 to 8 digits'; if (v.pin !== v.pin2) return 'The same PIN again: the two do not match'; const salt = uid(); LOCK = { salt, hash: pinHash(v.pin, salt) }; DISK.kvSet('lock', LOCK); closeSheet(); renderMain(); toast('Lock is on. It asks next time the app opens.'); } }),
  'lock-off': () => { LOCK = null; DISK.kvSet('lock', ''); renderMain(); toast('Lock is off'); },
});

// ---------- a new customer or part asks for the few things that matter first; the rest are one tap away ----------
const FORM_FIRST = { 'New customer': ['name', 'type', 'phone', 'city', 'companyName'], 'New part': ['pn', 'desc', 'price'] };
function foldForm(title) { const b = $('sheet-body'), keep = FORM_FIRST[title]; if (!b || !keep || $('form-more')) return; const rest = [...b.children].filter((el) => { const inp = el.matches('label.field, .field') && el.querySelector('input, select, textarea'); return inp && inp.name && !keep.includes(inp.name); }); if (rest.length < 3) return;
  const d = document.createElement('details'); d.id = 'form-more'; d.innerHTML = '<summary class="btn sm quiet" style="display:inline-flex">More details (' + rest.length + ')</summary><div class="form" style="margin-top:8px"></div>'; b.appendChild(d); for (const el of rest) d.lastElementChild.appendChild(el);
 }

// ---------- scorecard: choose which tiles show ----------
let _tileEdit = false;
function paintTiles() { if (S.tool !== 'scorecard') { _tileEdit = false; return; } const tiles = [...document.querySelectorAll('#main .fact.drill[data-ix]')]; if (!tiles.length) return; const hide = new Set(LOOK.scHide || []);
  for (const t of tiles) { const off = hide.has(t.dataset.ix); t.hidden = off && !_tileEdit; t.classList.toggle('faded', off && _tileEdit); t.classList.toggle('choosing', _tileEdit); }
  const box = tiles[0].parentElement; if (box && !$('tile-pick')) box.insertAdjacentHTML('afterend', '<div class="bar" id="tile-pick"><span class="muted small grow"></span><button class="btn sm quiet" data-a="tile-edit"></button></div>'); const bar = $('tile-pick'); if (bar) { bar.querySelector('span').textContent = _tileEdit ? 'Tap a tile to hide or show it.' : hide.size ? hide.size + (hide.size === 1 ? ' tile hidden' : ' tiles hidden') : ''; bar.querySelector('button').textContent = _tileEdit ? 'Done' : 'Choose tiles'; } }
ACT['tile-edit'] = () => { _tileEdit = !_tileEdit; paintTiles(); };
if (typeof document !== 'undefined') document.addEventListener('click', (e) => { if (!_tileEdit) return; const t = e.target.closest && e.target.closest('#main .fact.drill[data-ix]'); if (!t) return; e.preventDefault(); e.stopPropagation(); const hide = new Set(LOOK.scHide || []); if (hide.has(t.dataset.ix)) hide.delete(t.dataset.ix); else hide.add(t.dataset.ix); setLook({ scHide: [...hide] }); paintTiles(); }, true);

// ---------- PDF import on PC: a button on each invoice in the review that shows the PDF itself beside it ----------
function pdfButtons() { if (typeof PDF_PLANS === 'undefined') return; const body = $('sheet-body'); if (!body || body.querySelector('[data-a="pdf-show"]')) return; const names = [...new Set(PDF_PLANS.map((p) => p.file).filter(Boolean))]; if (!names.length) return; body.insertAdjacentHTML('afterbegin', '<div class="chips" style="flex-wrap:wrap"><span class="muted small">See the PDF beside this</span>' + names.slice(0, 12).map((n) => '<button type="button" class="chip" data-a="pdf-show" data-n="' + esc(n) + '">' + esc(n.length > 26 ? n.slice(0, 25) + '\u2026' : n) + '</button>').join('') + '</div>'); }
ACT['pdf-show'] = (el) => pdfShow(el.dataset.n); ACT['pdf-hide'] = () => { const v = $('pdfview'); if (v) v.hidden = true; };

// ---------- charts: tap a bar or a point to read its value (hover does this on PC; a phone has no hover) ----------
if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const t = e.target; if (!t.closest || t.closest('button, a, input, #sheet')) return; const el = t.closest('.rhythm > div[title], .bars [title], .tbl-wrap td [title]'); let say = el ? el.getAttribute('title') : ''; if (!say && t.closest('svg')) { const g = t.closest('g, rect, circle, path'); const tt = g && (g.querySelector(':scope > title') || (g.parentElement && g.parentElement.querySelector(':scope > title'))); if (tt) say = tt.textContent; } if (say) toast(say); });

// ---------- which devices share this data, and when each last changed something (shown in the health check) ----------
function deviceSeen() { const seen = new Map(); for (const r of DB.recs.values()) for (const k in r.m) { const st = r.m[k], i = st.indexOf('.', 10), dev = st.slice(i + 1), ms = parseInt(st.slice(0, 9), 36); if (ms > 1e12 && (!seen.has(dev) || ms > seen.get(dev))) seen.set(dev, ms); } return [...seen].filter(([d]) => d && d !== 'notion' && d !== 'demo').sort((a, b) => b[1] - a[1]); }

// ---------- PC: keep one record open at the side while you look at another (two customers, a quote beside an invoice) ----------
let PIN = null;
const pinRoom = () => isWide() && window.innerWidth >= 1500;
function paintPin() {
  const d = $('detail'), col = d && d.querySelector('.col'); let box = $('pinned');
  if (PIN && (!pinRoom() || !DB.get(PIN.id))) PIN = null;
  document.documentElement.classList.toggle('pinned', !!PIN);
  if (!PIN) { if (box) box.remove(); } else {
    if (!box) { box = document.createElement('aside'); box.id = 'pinned'; document.body.appendChild(box); }
    const r = DB.get(PIN.id), keep = { sel: S.sel, rtab: S.rtab, limit: S.limit }; let html = '';
    try { S.sel = { t: PIN.t, id: PIN.id }; S.rtab = 'overview'; S.limit = 40; html = DETAIL[PIN.t](r) + (SECTIONS[PIN.t] || []).map((fn) => fn(r)).join(''); } catch (_) { html = '<div class="empty">This record cannot be shown at the side.</div>'; } finally { S.sel = keep.sel; S.rtab = keep.rtab; S.limit = keep.limit; }
    box.innerHTML = '<div class="bar"><span class="muted small grow">Kept beside</span><button class="btn sm" data-a="pin-swap" title="Show this one in the main pane and keep the other beside">Swap</button><button class="icon-btn" data-a="pin-off" aria-label="Stop keeping this beside">' + ic('x') + '</button></div><div class="col">' + html.replace(/\sid="[^"]*"/g, '') + '</div>';
  }
  if (col && S.sel && S.sel.id && DETAIL[S.sel.t] && pinRoom() && !col.querySelector('[data-a="pin-rec"]') && !(PIN && PIN.id === S.sel.id)) col.insertAdjacentHTML('afterbegin', '<div class="bar pin-bar"><span class="grow"></span><button class="btn sm quiet" data-a="pin-rec" title="Keep this record open at the side while you open another">Keep beside</button></div>');
}
Object.assign(ACT, {
  'pin-rec': () => { if (S.sel) { PIN = { t: S.sel.t, id: S.sel.id }; render(); toast('Kept at the side. Open anything else and compare.'); } },
  'pin-off': () => { PIN = null; render(); },
  'pin-swap': () => { if (!PIN) return; const was = S.sel && S.sel.id ? { t: S.sel.t, id: S.sel.id } : null, p = PIN; PIN = was; openRec(p.t, p.id, false); },
});
if (typeof window !== 'undefined') window.addEventListener('resize', () => { if (PIN && !pinRoom()) { PIN = null; render(); } else if (!pinRoom()) document.querySelectorAll('.pin-bar').forEach((n) => n.remove()); else paintPin(); });
