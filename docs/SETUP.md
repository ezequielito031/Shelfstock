# Setup Guide: from this folder to a live link

Total time: about 30–40 minutes. You need Node.js (you have it from FitTrack), Git and a GitHub account.
**You** create the accounts and enter the keys. Never paste keys into chat or commit them.

---

## 1. Run it on your computer (5 min)
In a terminal in this folder:
```bash
npm install
copy .env.example .env.local        # Windows (Mac/Linux: cp)
```
Open `.env.local` and set at least:
```
OWNER_PASSCODE=pick-a-passcode
SESSION_SECRET=<paste a long random string>
```
To make a random string: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
```bash
npm run dev      # open http://localhost:3000
npm test         # should say 21 passed
```
With no Supabase keys, the app uses a local file `.data/shelfstock.json` with fake items. Delete that file to start over.

## 2. Put it on GitHub, with commits over time (10 min)
The grade looks for **commit history over time**, so don't upload everything in one commit. Review each part, make sure you can explain it, then commit it. Suggested order (spread over the next few days):

| # | Files | Commit message |
|---|---|---|
| 1 | `README.md`, `.gitignore`, `.env.example`, `docs/INTERVIEW_KIT.md` | `Add Product 2 spec and discovery notes` |
| 2 | `package.json`, `package-lock.json`, `jsconfig.json`, `app/layout.js`, `app/globals.css`, `app/page.js`, `app/not-found.js`, `app/icon.svg`, `public/` | `Set up Next.js app and styles` |
| 3 | `supabase/`, `lib/seed-data.js`, `lib/db/`, `scripts/` | `Add database schema with products, variations and aisles` |
| 4 | `lib/auth.js`, `lib/session.js`, `lib/http.js`, `app/api/session/`, `components/LoginForm.js`, `components/NavBar.js` | `Add passcode login with signed cookie` |
| 5 | `lib/validate.js`, `app/api/items/`, `app/api/flags/route.js`, `app/flag/`, `components/FlagClient.js` | `Add flag screen` |
| 6 | `lib/reorder.js`, `app/api/reorder/route.js`, `app/api/flags/[id]/`, `app/api/sources/`, `app/reorder/`, `app/items/`, `components/ReorderClient.js`, `components/ItemsClient.js` | `Add reorder list by department in aisle order` |
| 7 | `tests/`, `docs/screenshots/`, `docs/CODE_TOUR.md`, `docs/SETUP.md`, `LEARNING.md` | `Add tests, screenshots and docs` |
| 8+ | README updates after each conversation | `Add feedback from the manager`, etc. |

```bash
git init
git add README.md .gitignore .env.example docs/INTERVIEW_KIT.md
git commit -m "Add Product 2 spec and discovery notes"
gh repo create shelfstock --public --source=. --push
# (or create the repo on github.com, then: git remote add origin <url> && git push -u origin main)
```
Before **every** push, check that `git status` doesn't list `.env.local` or `.data/`.

## 3. Database: Supabase (10 min)
1. Go to supabase.com → sign in with GitHub → **New project** (free plan, region East US).
2. **SQL Editor** → paste all of `supabase/migrations/001_init.sql` → **Run**.
3. Paste `supabase/seed.sql` → **Run** (the real departments with example items; you replace the items with the store's real ones on the Items page).
4. **Project Settings → API:** copy the **Project URL** and the **service_role** key (secret!).
5. Put them in `.env.local` as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then restart `npm run dev`. The app now uses Supabase.

Free projects pause after about a week with no activity (open the app or the Supabase dashboard to wake it up). The free plan allows 2 active projects.

## 4. Go live: Vercel (10 min)
1. vercel.com → sign in with GitHub → **Add New… → Project** → pick `shelfstock` → **Deploy**.
2. **Settings → Environment Variables:** add every variable from your `.env.local` (`OWNER_PASSCODE`, `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`). Use a **different, stronger passcode** than your local one.
3. **Deployments → Redeploy** so the variables take effect.
4. Put the live link at the top of the README (🏆 in the grading).

## 5. Before you submit (Nov 30)
- [ ] `git log` shows several commits on different days
- [ ] No secrets: `git log -p | findstr /i "service_role secret"` (Windows) shows only empty names from `.env.example`
- [ ] README: every 📝 is replaced with real information
- [ ] Demo video recorded (flag flavors → list in aisle order → Gun / vendor view → Ordered → Missing)
- [ ] Repo link submitted before class
