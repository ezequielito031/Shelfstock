# Code Tour: how ShelfStock works (code review prep)

The grading says: *"AI is allowed and expected. You're responsible for every line."* Read this with the code open, then practice explaining each part out loud.

## The map
```
app/                       Pages and API routes (Next.js App Router)
  page.js                  Login screen (manager passcode)
  flag/page.js             Flag low/out items → components/FlagClient.js
  reorder/page.js          The reorder list → components/ReorderClient.js
  items/page.js            Products, variations, gun/vendor → components/ItemsClient.js
  api/session              POST log in / DELETE log out
  api/items, items/[id]    list items; add a product with variations; edit one
  api/sources              ordering gun / vendors
  api/flags, flags/[id]    flag low/out; change status (ordered, received, missing, removed)
  api/reorder              the list grouped by department or by gun/vendor
lib/
  reorder.js     ⭐ pure logic: group the flags and sort them by aisle
  auth.js        ⭐ manager passcode, signed cookie, rate limit
  session.js     page-level login check (redirects to login)
  validate.js    checks every input from the browser
  http.js        small response helpers
  db/index.js    picks the backend (Supabase or local file)
  db/supabase.js Postgres queries
  db/local.js    same functions on a JSON file, for development
supabase/migrations/001_init.sql   the tables
tests/          17 unit tests (vitest)
```

## The 2 files to walk through in class
1. **`lib/reorder.js` → `groupFlags()`.** It takes the flags and groups them either by **department** (how he orders) or by **source** (ordering gun vs each vendor), using a `Map`. It splits each group into `toOrder` (open) and `awaiting` (ordered), counts the "out" ones, and sorts each group by **aisle** with `compareAisles` + `Intl.Collator({ numeric: true })`, so "Aisle 2" comes before "Aisle 10" and items without an aisle go last. *Why aisle order?* Because the manager's pain is walking and scanning every variation; the list follows his walk.
2. **`lib/auth.js` + `app/api/session/route.js`.** The login. He types the passcode, the server compares it with `OWNER_PASSCODE` using `timingSafeEqual`, and if it matches it sets an **httpOnly cookie signed with HMAC-SHA256**. Every page (`lib/session.js`) and every API route (`sessionFromRequest`) checks that cookie. After 5 wrong tries from the same IP, login is blocked for 10 minutes.

## Likely questions and short answers
| Question | Answer |
|---|---|
| Why not just use the register data? | The manager said sales data doesn't match the shelf: damaged, expired, stolen, misplaced, or back-room stock. People on the floor see what's really missing. |
| Why one database row per variation? | The pain is scanning every flavor one by one. Flagging per variation means he scans only the ones that are low. `items` has `name` + `variant`. |
| How does data flow when he taps "Out"? | `FlagClient.js` sends `POST /api/flags` → the route checks the cookie and `validateFlag()` → `flagItem()` saves it in the `flags` table → the Reorder page calls `GET /api/reorder` → `groupFlags()` sorts it by department and aisle. |
| Where does the data live? | Supabase Postgres: sources → items → flags. Locally, a JSON file with the same functions (`lib/db/index.js` picks one). |
| Two people flag the same flavor at once? | A unique index allows only one open/ordered flag per item. If the insert hits it (error 23505), the code updates the existing flag. |
| What does "Missing" do? | At delivery, if an ordered item didn't come, `PATCH {status: "open", note: "Missing from delivery"}` puts it back on the list. |
| Why no user accounts? | One manager passcode is MVP scope (the guide says avoid "logins and everything"). A forged or edited cookie fails the signature check, so the API returns 401 and pages redirect to login. |
| Why is there no automation? | What he asked for was to see everything that's missing in one place, without walking the whole store. The app does that; a reminder message could come later if he wants it. |
| How do you keep secrets out of GitHub? | `.env.local` is git-ignored; Vercel stores the real values; `.env.example` lists the names only; the service-role key is server-side only. |
| What did you leave out? | Connecting to the ordering gun or register, auto-sending orders, prices, Spanish UI, barcode scanning. See the README "Not doing" and "Later" lists. |
| Where would you add Spanish? | A small dictionary `{ en: {...}, es: {...} }` and a toggle saved in localStorage, used by the labels in `FlagClient.js`. |
| How is it tested? | `npm test`: 17 tests for grouping, aisle order, time zones (order days), input validation, and cookie forging/expiry. Plus a full manual run. |

## Practice prompt (from learn-with-agents.md)
```text
Act as my instructor in a 5-minute code review of this repo. Ask me one
question at a time about: my problem and MVP, why I chose this stack, how
data flows through my app, what a specific file does, and how I used AI
while building. Wait for my answer each time, then tell me what was strong
and what was unclear. Don't answer for me.
```
