BUILD 118 - EMPLOYEE PROFILES FOR THE CEO AND CFO, VOICE NOTE + CAMERA FIXED FOR MECHANICS, SNAPSHOT BEFORE EVERY NEW BUILD
(Build 117 - voice notes that play on every phone - was never uploaded. It is included here.)
1. EMPLOYEE PROFILES (CEO and CFO War Room)
  - New blue button "Employee profiles" in the War Room (CEO 444 and CFO 555), and tapping anyone on the LIVE FLOOR
    now opens their profile.
  - The list shows every mechanic and receptionist with today's status, points, rank, jobs and badges. Filter by
    Mechanics / Reception / company, search a name, switch Week / Month / Season.
  - A profile shows, for Today / This week / This month / Season: Leaderboard points and rank, season level and how far
    to the next level, badges, reward board Rand (with the breakdown), a day-by-day chart (hours at work, jobs done,
    daily notes), every job done (with time taken, difficult, broken tools, injuries), open jobs, what they are working
    on right now, attendance (in / out / hours / minutes late per day), conduct, issues reported, voice notes (play),
    pictures, rewards and claims. Receptionists also show the quotes and invoices they made (with APPROVED / DECLINED),
    jobs they sent to mechanics and their daily notes. "Download PDF" saves the whole profile. Call / WhatsApp buttons
    if a phone number was saved in Master Control.
  - The numbers are the same as the Leaderboard and the Live Floor. Opening a profile never changes anything.
2. MECHANICS: VOICE NOTE AND CAMERA (like reception)
  - They were on the mechanic screen but under "Clock out", and the 90-second auto log-out only counted touches on the
    jobs part, so a mechanic was thrown out in the middle of a recording or a picture. Now:
    - The Voice note and "Camera - picture to the CEO" boxes sit inside the mechanic screen, above Clock out, with two
      quick buttons at the top: "Voice note" and "Picture to CEO".
    - Any touch or typing anywhere on the screen, and a recording in progress, keeps the mechanic logged in. Opening the
      camera gives one extra minute. A terminal left alone still logs out by itself (security unchanged).
    - Voice notes and pictures from mechanics now show the right company (KLB / MSG) - before they always said MSG.
3. NOTHING IS LOST WHEN YOU UPLOAD A NEW BUILD
  - All data (clock-ins, jobs, notes, points, rewards, quotes...) lives in the Netlify site's own storage ("tcs"), NOT in
    the files you upload. Uploading to GitHub only replaces the program; everyone continues exactly where they were.
  - New: the first save from a new build first keeps a full copy of all the data as it was just before
    ("copy made just before build 118" on /backups.html). The last 10 such copies are kept, on top of the daily
    backups (30 days). Restore with the Top Management code if ever needed.
  - Pages that are open update themselves to the new build and come back on the same screen.
Files: the 5 pages, netlify/functions/kv.mjs (build snapshot), netlify/functions/voice.mjs (build 117), backups.html,
version.json (118). ALSO upload sw.js, manifest*.json, netlify.toml, version.json and backups.html - they were missing or
old on GitHub (the old sw.js has no push-alert code, so phone alerts could not work).

BUILD 117 - VOICE NOTES PLAY ON EVERY PHONE + A FAILED SOUND/PICTURE CAN NEVER BLANK THE PAGE
What was wrong:
  - Voice notes recorded on Android phones and computers were saved as WebM sound files. iPhones cannot play WebM,
    and the server did not answer the "byte range" requests iPhones use for sound.
  - The page's "show what failed" catcher replaced the WHOLE screen with "Could not load: ..." whenever any sound or
    picture failed - that is the black screen you saw on Master Control.
What is new:
  - Every new voice note is turned into a WAV file on the phone that records it (WAV plays on iPhone, Android and
    computers). About 32 KB per second, so 3 minutes is about 4.5 MB.
  - "Play voice note" downloads the note first and plays it from the phone's memory, so no phone refuses it.
  - Old notes (recorded before build 117) convert to WAV by themselves: the first time a phone or computer that can
    read them (the terminal that recorded it, or Master Control on a computer / Android) opens TCS or presses Play.
    The original is kept on the server (voice-orig:<id>). If an iPhone presses Play before that happens, it shows a
    clear message and a "Try again" button instead of breaking.
  - The server (/api/voice) now answers byte-range requests (206), checks what a file really is from its first bytes,
    and refuses damaged recordings.
  - The error catcher only shows a message if the page cannot start at all, or if the whole screen really crashed
    (then it shows a "Reload TCS" button). A broken sound, picture or small error never touches the screen again.
  - A note counts as "heard" (and the phone stops ringing for it) the moment it actually starts playing.
Files: netlify/functions/voice.mjs, the 5 pages, version.json (117).

PHONE ALERTS - THE ONE STEP STILL MISSING (checked 29 Nov 2026: 0 phones signed up for CEO, CFO or Master Control)
  Alerts are built and work, but only on a phone that turned them on. On each Top Management phone:
    1. Open the dashboard in Safari (iPhone) or Chrome (Android): CEO https://totalcontrolz.netlify.app/2_CEO_Page.html,
       CFO https://totalcontrolz.netlify.app/5_CFO_Page.html, Master Control https://totalcontrolz.netlify.app/3_Operations_Officer_Page.html
    2. iPhone: Share > Add to Home Screen (iPhone alerts ONLY work from the Home Screen icon, iOS 16.4 or newer).
       Android: Chrome menu > Add to Home screen / Install app.
    3. Open it from the new icon, enter the code, tap the yellow "Turn on alerts" button, tap Allow.
       A test alert arrives and the button shows "Alerts on". Check https://totalcontrolz.netlify.app/api/push?op=status

BUILD 116 - CAMERA ON EVERY EMPLOYEE TERMINAL (pictures to the CEO)
- Every reception terminal and every mechanic/worker terminal has "Camera - picture to the CEO":
  Open camera (live view, back camera first, Flip camera for the front one) -> Take picture -> optional
  "What is it?" -> one button: "Send to CEO". "Retake picture" only throws the picture away.
- Every picture sent is saved automatically in the employee's "My pictures" (tap -> full size -> Download .jpg),
  with "Seen by CEO" once the CEO has opened it.
- CEO War Room: "Pictures from staff" with NEW labels; tap for full size and Download. The CEO phone rings
  (the picture shows inside the alert on Android) until the CEO opens it. Master Control also sees every
  picture and gets one alert. The CFO does not get them unless switched on in Master Control > Phone alerts.
- Pictures are shrunk on the device (about 100-400 KB) and stored by the new function /api/photo.
- Camera needs https (the Netlify address is fine). First time: press Allow for the camera.
  If the camera is blocked or the device has no camera, the terminal says so and offers the phone camera app /
  choose a picture instead.

BUILD 115 - VOICE NOTES FROM RECEPTION AND WORKERS
- Every reception terminal and every mechanic/worker terminal now has a "Voice note" box:
  Start recording (up to 3 minutes) -> Stop -> listen back -> add what it is about (optional) ->
  "Save voice note" (kept for the worker and Master Control) or "Send to Top Management".
  A saved note can be sent later from "My voice notes".
- Sent notes appear in "Voice messages" in the CEO and CFO War Rooms and on Master Control, with a play button
  and a red NEW label. CEO, CFO and Master Control phones get a ringing alert. It keeps ringing until that person
  presses play (or taps the alert). Master Control also sees saved-only notes.
- New alert type "Voice messages" in Master Control > Phone alerts, so you can switch it per person.
- Audio is stored by the new function /api/voice (Netlify Blobs), not inside the main data, so the system stays fast.
- The first time, the browser asks for microphone permission - press Allow. The site must be opened over https
  (the normal Netlify address is fine).

BUILD 114 - PHONE RINGTONE ALERTS (CEO, CFO, Master Control)
- The moment an employee sends anything that needs a decision (quotation / document approvals, urgent parts,
  money for parts, injuries, reward notices, blocked logins) the CEO, CFO and Master Control phones get a ringing
  push alert, even with the app closed.
- Approve / decline works both ways: when the CEO or CFO decides, the other approver and Master Control get a
  "APPROVED / DECLINED" notice straight away.
- Urgent alerts ring again every few minutes (default) until the phone taps the alert or opens the dashboard
  (repeat ring is done by the new 1-minute scheduled function "ring"). Stop ringing button is on each dashboard.
- Master Control > "Phone alerts (ringing)" panel: choose who gets what, repeat count and gap.
- Phones: tap the yellow "Turn on alerts" button once on each phone (code CEO 444 / CFO 555 / Master 8910).
- Limits: a web page cannot override silent mode or Do Not Disturb. On Android set the TCS notification channel
  to "Urgent / make sound" and turn off battery optimisation for the browser; on iPhone add the page to Home Screen.
- After deploy confirm Netlify shows the scheduled function "ring".

BUILD 113  -  NOTHING IS LOST ON DEPLOY, NOTES COUNT ON THE BOARDS, DEVICE CAPTURING
  1. WORK HISTORY IS SAFE
    - All data lives in the site's Netlify storage, not in the deploy. Deploying a new build to the SAME Netlify site
      (totalcontrolz) never wipes clock-ins, jobs, notes or Leaderboard points.
    - Fixed the real way work could disappear: every device saves the whole system, so when two devices saved within
      a few seconds of each other the later save wiped what the earlier one had just added (a clock-in, a job, a note).
      The server now merges both saves, so nothing anyone did is lost. Something is only removed when someone really
      deleted it.
    - A copy of all data is kept every day for 30 days. If something is ever deleted by mistake, open /backups.html,
      type the Top Management code and tap Restore on a day (a copy of the system as it is now is kept first).
    - After a deploy, open pages load the new build by themselves and come back on the same screen with the same
      person logged in (reception terminal, mechanic terminal, keypad, dashboards). Screens where someone may be typing
      (reception, CEO/CFO/Master Control) show a yellow "TCS has been updated" bar instead: tap it after saving.
      Pages still on build 112 or older need ONE manual refresh after this deploy; from then on it is automatic.
  2. DAILY NOTES ON THE PERFORMANCE BOARDS
    - Every day an admin writes a daily note earns 15 Leaderboard points and Rand on the reward board
      (new rule "Daily notes written", R20 per day - the CEO can change it under Reward rules).
    - Badge "Note Keeper" for notes on 5+ days. A notepad icon shows on the Live Floor board next to anyone who wrote
      a note today; tap the person to read today's notes. Master Control > Daily notes shows days, points and Rand per admin.
  3. DEVICE CAPTURING (replaces manual device registration)
    - Nothing to register. When any worker logs in with their code, the device is captured and named after them,
      with their company (KLB / MSG / MVK / Dynamic Fuse): Master Control > Devices.
    - Press "Save this device for <name>" to lock that worker to it. On any other device they see which device to use
      and "call Ofentse" (type the number once in the Devices panel), and Master Control + CEO get an alert.
    - Workers with no saved device work freely on any device. The warehouse entrance keypad is never blocked.
    - Rename or Forget a device from the same panel. The old "Registered devices / enforcement" panel is gone.
  Files: netlify/functions/_merge3.mjs (new), kv.mjs (merge, versions, daily backups, restore), _alerts.mjs, public/sw.js,
  public/version.json + public/backups.html (new), the 5 pages.
  FOR EVERY NEXT BUILD: raise the number in public/version.json AND window.TCS_BUILD in the 5 pages (same number),
  so open pages know to update themselves.

BUILD 112  -  PHONE ALERTS THAT ARRIVE EVEN WHEN TCS IS CLOSED
  What was wrong: CEO, CFO and Master Control only got an alert while their page was open on the screen. The moment
  the phone was locked or the app was closed, nothing came, because "Turn on alerts" never signed the phone up with
  the server. Home Screen icons also all opened "/" (there is no page there) instead of the right dashboard.
  What is new:
    - Real push alerts. Every save from ANY page (receptionists, user home page, mechanics, keypad...) is checked by
      the server, and anything new is pushed straight to the CEO, CFO and Master Control phones: app closed, phone locked.
    - CEO / CFO get: Approve or decline quotation/invoice (one alert per document), urgent part needing funds,
      rewards to collect, best company of the week/month.
      Master Control gets: new quote/invoice sent to Top Management, new issue, INJURY / broken tool, urgent part
      request, rewards to collect.
    - Tapping an alert opens the right dashboard. Alerts stay on screen until tapped. Open pages still ring the alarm.
    - Only someone who entered that dashboard's code on the phone can sign it up (CEO 444, CFO 555, Master Control 8910).
    - Each dashboard now installs as its own Home Screen app: "TCS CEO", "TCS CFO", "TCS Control".
    - A save that fails on bad signal is retried twice before the phone gives up and shows "Shared storage isn't connected".
  DO THIS ONCE ON EACH TOP MANAGEMENT PHONE (after deploying):
    1. Delete the old TCS icon from the Home Screen.
    2. Open the dashboard in the browser: /2_CEO_Page.html (CEO), /5_CFO_Page.html (CFO), /3_Operations_Officer_Page.html (Master Control).
    3. Add to Home Screen. iPhone: Safari > Share > Add to Home Screen (iPhone needs iOS 16.4 or newer and MUST use the
       Home Screen icon). Android: Chrome menu > Add to Home screen / Install app.
    4. Open it from the new icon, enter the code, tap the yellow "Turn on alerts" button (bottom left) and tap Allow.
       A test alert pops up and the button changes to "Alerts on". Tap "Alerts on" any time to send yourself a test.
    Android tip: for instant alerts set Settings > Apps > Chrome > Battery > Unrestricted.
  Nothing to set up in Netlify: the alert keys are made automatically the first time and kept in the site's storage.
  Optional environment variables: PUSH_CONTACT (default mailto:info@klbengineering.co.za), CEO_CODE / CFO_CODE / OPS_CODE
  if those codes are ever changed in the pages.
  Files: netlify/functions/push.mjs, _alerts.mjs, _webpush.mjs (new), kv.mjs (sends alerts after each save), public/sw.js,
  public/manifest-*.json, the 5 pages (alert button, code capture, save retry).

BUILD 111
  DAILY NOTES: every receptionist terminal has a "Daily notes" box right under the Invoices & Quotations generator. Master Control has a new "Daily notes" tab and the CEO/CFO War Room has a "Daily admin notes" section: pick a date and see what each admin did.
  PARTS: handwritten parts lists added to the Parts register (Genesis car parts with prices) and to the stock-take lists (KLB machinery parts). Runs once, never duplicates a part number.

BUILD 110 (old data built in)
  The old site's data (receptionist documents, PDFs sent to Top Management, approvals, calendar, clock-ins, staff, codes, reports) is pulled in automatically the first time the new site's data is opened after deploy. Nothing already in the new site is deleted or overwritten; passwords/PINs stay as in the old site.
  If you ever want to pull again (newer old-site data): open /migrate.html, type the Top Management code, tap "Pull from old site". Safe to run twice.
  Needs the old site (https://totalcontr.netlify.app) to stay online until the import has happened. Change with env var OLD_SITE_URL.

BUILD 110
  ALERT SOUND: CEO, CFO and Master Control pages now play a loud 3-tone alarm (and vibrate) when a quotation/invoice is sent to Top Management, plus a "Sound on/off" button next to the bell. Tap the page once after opening so the phone allows sound. Alerts stay on screen until tapped.
  INSTALL AS APP: open the page, tap Share > Add to Home Screen (iPhone) or menu > Install app (Android/Chrome), then open it from that icon and tap "Turn on alerts".
  CEO / CFO can Approve and Decline each document sent to them (unchanged from build 108).
  IMPORT OLD DATA: open /migrate.html, choose old-data.json, tap Check, then Import now (Top Management code 8910). Adds old documents, quotes, invoices, calendar, clock-ins, staff and codes into this system without deleting anything. Safe to run twice.

BUILD 109
  Quotation / invoice number is now an editable box at the top of the form (Quote no. / Invoice no.), pre-filled with the next automatic number, exactly like the job card number. Type any number you like. A number already used by another document of the same type is refused. Automatic numbering skips numbers already taken.
  Edit reaction: pressing Edit (Recent documents) or Back after Save (edit later) now scrolls the page up to the form, flashes it, shows a yellow "Editing <number>" bar and a message. "Start as new document" on that bar stops editing and gives a fresh number. If the number is changed while editing, the old record is replaced instead of duplicated.

BUILD 108
  APPROVE / DECLINE for quotations and invoices: Send to Top Management (in the popup, and the button under Recent documents) now creates an approval request with the PDF attached. The CEO and the CFO see it at the top of the Quotes tab in the War Room, can open the PDF, then Approve or Decline (with a confirm step). The receptionist sees Awaiting approval / APPROVED by / DECLINED by on that document under Recent documents; a declined document can be edited and sent again (it replaces the old request). CEO and CFO get an alert for each new request. The Operations inbox notice still goes out as before.

BUILD 107
  NEW CFO DASHBOARD: new page /5_CFO_Page.html. Code 555. It opens the same War Room as the CEO page (quotes approvals, urgent parts, money, Finance Room, live floor, rewards, alerts) and is not blocked by the system lock. CEO page (code 444) is unchanged.
  Quotation / Invoice generator (all receptionists): after pressing Generate, the popup now has Download PDF | Save (edit later) | Send to Top Management, and a clear Back button at the top and bottom. Save (edit later) keeps the document under Recent documents without downloading or sending. Press Back, then Edit on that document to change it. Re-saving keeps the same document number.
  Nothing else was changed.

BUILD 106
  KLB codes: John Nkambule 3972, Jerry Ngobeni 0452, Fransisco Mondzane 9931, Tshepho Mautla 4590, Phuthi Sebetha 4197, Joseph Mathole 4660, Rooidah Shirindza (reception) 1697. They are forced onto the system once on the first page open after deploy (terminal passcode AND entrance PIN). Open the CEO page once so it saves to the shared system.
  Job cards: Quotation/Invoice screen has "Add job card no. (save & continue)". It saves the job card (customer, vehicle, lines), the next number continues from it, and "Open saved job card" reopens any saved card. The KLB/MSG/Genesis Jobs tab has the same "Add job card no." box.
  Customers: every quotation and invoice (all brands) has the customer dropdown. "Save this customer" now also saves phone/vehicle, updates an existing customer instead of refusing, and the customer is saved automatically when a PDF is generated. The dropdown refreshes straight away.
  VAT: MVK and Dynamic Fuse quotations and invoices now add 15% VAT automatically (Subtotal, VAT, Total on screen and on the PDF). The rate can still be changed in "Tax rate (%)".
  SYSTEM LOCK: Lock now works even when staff are still clocked in. They are kicked out within seconds, clocked out at the lock time, and the warehouse keypad page obeys the lock too. The server (netlify/functions/kv.mjs) now refuses any unlock that does not carry the Top Management code and ignores old phones trying to lock/unlock with stale data. Set OPS_CODE in Netlify environment variables if you ever change 8910.
  Nothing else was changed (scan auto-tick, PDF saving, rewards, dashboards untouched).

TOOL QR CODES (FIX FOR "SITE IS PRIVATE")
  What was wrong: a tool sticker used the address the officer had open when the QR was made, and it opened the PIN-locked officer page. If that address was a private or preview Netlify address, people scanning from outside got "site is private".
  What is new: every tool QR now opens /scan.html, an open page with no PIN and no login. The phone scans the sticker and sees TOOL CHECKED OUT with the tool name, code, company and time. The tool is ticked on today's checklist and appears in the Operations Officer > Inventory tab ("Tools checked out today" list and a CHECKED OUT time next to the tool).
  DO THIS ONCE:
    1. Netlify > your site > Site configuration > Access & security > Visitor access: make sure NO password or "private" setting is on. Use the main site address, not a deploy-preview or branch address (those contain "--").
    2. Open public/config.js and put your public address in TCS_PUBLIC_URL, e.g. window.TCS_PUBLIC_URL = "https://your-site.netlify.app";
    3. Deploy, then open Operations Officer > Inventory > QR / Download and print NEW stickers. Old stickers still carry the old address and will keep failing if that address is private.
  The QR window warns in red if the address looks private or temporary.
  Special tools and parts QR codes now also use the public address (special tools open the full special-tool screen; parts still ask Top Management for the code).



WHAT'S NEW IN THIS VERSION
  CEO War Room: new Finance Room button above the first pie chart (invoices, bills, bank, VAT, cash flow, AI advisor, PDF report).
  MSG: Tumi (mechanic) and Rebecca (receptionist) added automatically the first time any page opens after deploy.
  After deploying, open the CEO page once so the new staff save to the shared system.
  Operations Officer: new "Required reports" tab (RCFA, QCP Data Book, FAT, Section 31, lifting inspections, warranty provisioning, inventory valuation) with due dates, PDFs and Send to CEO.
  Every PDF and ZIP now saves properly: Windows downloads straight to Downloads; iPhone and Android open the Save / Share sheet (Save to Files, WhatsApp, email) with Download and Open buttons as backup.
  Leaderboard & rewards replaces the keypad button on the staff page (points, ranks, race diagram, reward claims approved by the officer).
  NEW 4th page for the warehouse tablets: /4_Warehouse_Entrance_Keypad.html opens straight to the PIN pad and logs who arrived, when and where. Manual clock-in stays on the staff page.
  Live Floor board (CEO + Operations), CEO-only rewards with collect banner on every terminal, best-company alerts every Friday 16:00 and month end 16:00. Warehouse keypad page ignores the system lock.

FIX + NEW IN THIS BUILD
  Fixed: the reward / live-board code the pages called was missing, which would have crashed every page. It is now built in.
  Warehouse keypad page: opens straight to the PIN pad. No splash, no system-lock screen, no device-block screen.
  LIVE FLOOR diagram (CEO War Room and Operations Officer): live ring of who is on site, per-team tiles, staff bubbles, jobs done / open, tools out, urgent parts, issues, earnings race (Week / Month).
  CEO ONLY: a "Reward <name>" button appears under the KLB team and the MSG team for the top performer. Pressing it shows a flashing "<name> MUST come and collect their reward" banner on every terminal, including the warehouse keypad.
  When the person has collected, the CEO presses "Collected - check out" in the Rewards panel and the banner disappears everywhere.
  Reward rules (CEO > Rewards > Reward rules): weekly, monthly or both; Rand for each job, speed, tools returned, on-time, late, missing or broken tools, theft, laziness, disrespect, non-compliance, commendation, safety, warning, incident. Press Save rules and the board and alerts follow them.
  CEO alert when someone reaches the Rand amount the CEO set, and a best-company alert every Friday and at month end at the time the CEO set (default 16:00). The CEO can reward the whole winning team from that alert.
  Behaviour log (Operations) has new kinds: Theft, Laziness, Disrespect, Non-compliance. They count against the person's Rand.
  The best-company alerts are created the first time any page is open after the time passes (a free Netlify site cannot run a clock by itself). Keep the CEO page open or installed on the phone with alerts on.

FIX IN BUILD 104
  Operations Officer > Employees tab no longer crashes ("Script error") when someone was clocked in on a previous day and never clocked out. They now show "Clocked in <date/time> - never clocked out".
  Staff codes (set once, first page open after deploy): Takalani 7790, Evans 3677, Tumi 6214, Rebecca 8352, Monic 5148, Refilwe 9263.
  The grey "System locked" screen only accepts the Top Management code 8910. Staff codes are for the keypad / staff login.

BUILD 105
  Receptionist terminal > Invoices & Quotations: new customer dropdown (Afrirent, Cash client and every saved customer) that fills in name, address, VAT, vendor, merchant and contact. Vehicle dropdown appears if the customer has vehicles saved.
  New button "Save this customer for next time" saves whatever you typed as a customer. "Customers / add customer" opens the full customer list to add or edit.
