# ShelfStock

> The ordering manager records what's low on his phone the moment a department manager tells him, and sees everything that's missing in one list, sorted by aisle, so he only scans what's actually low and nothing gets forgotten.

**Partner:** Foodtown, 3100 3rd Ave, Bronx, NY 10451 · **Partner's role:** Manager in charge of ordering and receiving deliveries\
**Team:** Efren Lora · **Course:** CMP 464/343 Product 2 · **Last updated:** Dec 1, 2026\
**Live demo:** not deployed yet, runs locally · see [Demo](#9-demo) for screenshots

---

## 1. About the Partner

Foodtown on 3rd Ave in the Bronx is a neighborhood supermarket. My partner is the manager who **places the orders and receives the deliveries**. He runs one department himself, and the managers of the other departments tell him in person what they need.

The store orders in three ways, by department:

| Department | How it's ordered |
|---|---|
| Grocery, Frozen Foods, Household, Health & Beauty | **Ordering gun** (handheld scanner, warehouse order) |
| Dairy, Produce, Deli, Meat | **Vendor / supplier** (the vendor checks what's missing and he orders through the vendor's system) |
| Bread, Beverages, Chips & Snacks | **Direct vendor** (delivered and stocked by the vendor) |

What he wants: to see everything that's missing without walking the whole store, and to stop forgetting items the other managers asked for.

---

## 2. Discovery Log

### Conversation #1 · Mon Nov 16, 2026 · in person at the store, during a delivery · with the ordering manager
- **Their goals:** keep the shelves stocked, especially dairy, produce and deli (the departments that run out most), without ordering taking up so much time.
- **How the work happens today:**
  - The managers of the other departments tell him **in person** what's missing. He keeps track of it while he does everything else.
  - An ordering session takes about **30–60 minutes per department**, **5–6 days a week**. It includes walking the store, checking shelves, deciding quantities, and talking to suppliers.
  - Gun departments: he **scans every flavor and every size one by one**, even when it's the same brand. Vendor departments: the vendor checks what's missing and he orders through the vendor's system.
  - **Receiving (observed in person):** everything is done by hand. One person counts the boxes, another loads them onto hand trucks by department, and others take them to their aisles and stock them. The delivery is checked against the invoice or delivery slip: quantities, damaged items, missing products and expiration dates. Problems are reported to the supplier.
- **Pain points** (how often · what it costs):
  - **Scanning each flavor and size individually** with the gun · every ordering session · a big part of the 30–60 minutes per department, 5–6 days a week.
  - **Forgetting items the other managers mentioned** when he has a lot going on · items get left off the order.
  - **Items running out** (his estimate, times per week): bananas **3**; whole milk **2**; eggs **2**; avocados **2**; tomatoes **2**; yogurt **1–2**; ham **1–2**; turkey **1–2**; onions **1**; American cheese **1**.
  - **The register can't show what's really on the shelf:** sales data misses damaged and expired products, theft, misplaced items, inventory mistakes, and stock in the back room.
- **Tools they use now:** ordering gun, vendors' ordering systems, the register (sales data), invoices and delivery slips, talking in person.
- **What they wish existed:** one place to see everything that's missing without walking the whole store.
- **Quotes** (his words, in Spanish, with my translation):
  - *"Cuando tengo que hacer un pedido, tengo que escanear cada sabor y cada tamaño individualmente con la pistola, aunque sean productos de la misma marca. Eso me quita mucho tiempo."* (When I have to place an order, I have to scan each flavor and each size individually with the gun, even if they're the same brand. That takes a lot of my time.)
  - *"Los otros managers me dicen qué productos hacen falta, pero cuando tengo muchas cosas pendientes, se me puede olvidar agregar alguno al pedido."* (The other managers tell me what products are missing, but when I have a lot on my plate, I can forget to add some to the order.)
  - *"Me gustaría tener una aplicación donde pueda ver todos los productos que hacen falta sin tener que recorrer el supermercado completo."* (I'd like to have an app where I can see all the products that are missing without having to walk the whole supermarket.)

### Conversation #2 (feedback) · Sat Nov 28, 2026 · in person at the store · with the ordering manager
I showed him the working app, and he tried flagging items and the reorder list. See [Partner Feedback](#10-partner-feedback).

---

## 3. Workflow Map (today)

Ordering one department, as it happens today. 🔴 slow · 🔁 repetitive · ❌ error-prone · 🕳️ falls through the cracks.

```mermaid
flowchart TD
  A["Department managers notice items running low"] --> B["They tell the ordering manager in person<br/>while he's busy with other things 🕳️"]
  B --> C["He walks the department checking shelves 🔴<br/>(register data can't be trusted for shelf stock ❌)"]
  C --> D{"How is this department ordered?"}
  D -->|"Grocery, Frozen, Household, Health & Beauty"| E["Scans EVERY flavor and size<br/>one by one with the ordering gun 🔴 🔁<br/>30–60 min per department, 5–6 days a week"]
  D -->|"Dairy, Produce, Deli, Meat"| F["Vendor checks what's missing;<br/>order placed in the vendor's system 🔁"]
  D -->|"Bread, Beverages, Chips & Snacks"| G["Direct vendor stocks it"]
  B -.->|"items forgotten when busy"| X["Left off the order 🕳️"]
  E --> H["Delivery: boxes counted by hand,<br/>checked against invoice/slip 🔁 ❌"]
  F --> H
  X --> I["Runs out: bananas 3×/week, milk, eggs,<br/>avocados, tomatoes 2×/week ❌"]
  H --> I
```

---

## 4. Problem Statement

> **When** it's time to place each department's order (5–6 days a week),
> **the ordering manager struggles to** know exactly which products, flavors and sizes are missing,
> **which costs him** 30–60 minutes per department walking the store and scanning every flavor and size one by one, and items still run out (bananas about 3 times a week; whole milk, eggs, avocados and tomatoes about twice a week).
> **This happens because** what's missing is only known by the department managers on the floor, who tell him in person while he's busy with other things, and the register data doesn't match what's really on the shelves.
> **Right now he** listens to the other managers and walks each department scanning every variation, **but** it's slow and repetitive, and when he has a lot pending, items are forgotten and left off the order.

**He'll know this is solved when:** he can see everything that's missing in one place without walking the whole store, scans only the flavors and sizes that are actually low, and no longer forgets items the other managers reported.

---

## 5. Existing vs Desired Solutions

| Area | Today (existing) | Desired | Gap |
|---|---|---|---|
| Knowing what's low | Department managers tell him in person; he checks shelves himself | He writes it down the moment he's told, in one list | Depends on memory and walking every aisle |
| Building the order | Ordering gun: scan every flavor and size one by one | Know which variations are low *before* scanning | Scanning everything takes too long |
| Stock information | Register/sales data | What's actually on the shelf | Sales data misses damage, expiry, theft, back room |
| Vendor departments | Vendor checks, orders in the vendor's system | Show the vendor exactly what's missing | No shared list to hand the vendor |
| Receiving | Count boxes by hand against invoice/slip | Know what was ordered and what didn't arrive | Missing items aren't tracked after the delivery |

**Solution type:** a simple **phone-friendly web app**. He records low or out variations the moment he hears about them, and sees the list grouped by department in aisle order.
- It fits because he already carries his phone on the floor. Nothing new to install, and nothing new for the other managers to learn: they keep telling him in person, and he writes it down right away.
- No automation for now: what he asked for was "ver todos los productos que hacen falta" (to see everything that's missing) in one place, and the app does that.
- It does **not** replace the ordering gun or the vendors' systems. It makes them faster, because he scans only what's flagged.

---

## 6. Features & Benefits

| Feature (what it does) | Benefit for the partner | MVP or Later? |
|---|---|---|
| Record **each variation** (flavor/size) as Low or Out from his phone the moment he's told, with every variation of a product in one card | Nothing the other managers mention gets forgotten, and he knows exactly which flavors to scan | MVP |
| Reorder list **by department, sorted by aisle**, with an urgent "completely out" count | Walk the aisle once and scan only what's on the list | MVP |
| Switch the list to **ordering gun vs each vendor** | Show a vendor exactly what's missing | MVP |
| Ordered → **Received** or **Missing** (back on the list) | Short deliveries don't get forgotten | MVP |
| Manager adds products **with all their variations at once**, plus aisle, department and how each is ordered | Matches the store's real items | MVP |
| Spanish / English toggle | Use the app in his preferred language | Later |
| Barcode scan with the phone camera | Even faster flagging | Later |
| Weekly "most flagged" summary per department | Spot items that keep running out (dairy, produce, deli) | Later |
| Check expiration dates at receiving | Matches the receiving check | Later |

**MVP (3 features):**
- Flag low or out variations from a phone
- Reorder list by department in aisle order, or by gun/vendor
- Ordered → Received / Missing tracking, so short deliveries go back on the list

**Later:** Spanish UI, barcode scanning, weekly summary, expiration tracking at receiving, multiple stores.

**Not doing:** sending orders to the warehouse or vendors automatically (he stays in control), connecting to the ordering gun or the register system, prices, costs or sales data, individual staff accounts.

---

## 7. Tech Stack & Architecture

### Surface
- **Surface:** Web (phone-friendly, can be added to the home screen)
- **Why:** He records items **standing in the aisle with his phone**, right when another manager tells him, so it must work on a phone with no install.

### Stack
| Piece | Choice | Why |
|---|---|---|
| Front end / interface | **Next.js 15** (React, App Router), plain CSS, mobile-first | I used Next.js for Product 1; one project holds the UI and the API |
| Back end / logic | **Next.js API routes**; the grouping and aisle sorting live in `lib/reorder.js` | My own code; checks the login and validates every request |
| Data | A **local JSON file** (`.data/shelfstock.json`) for now. The code also supports **Supabase** (hosted PostgreSQL), and the schema is in `supabase/migrations/`. | Relational data: sources → items (one row per variation) → flags. In Postgres, a unique index blocks duplicate flags. |
| Outside services / APIs | None | Everything runs in our own app and database, so there are no outside accounts or costs |
| Hosting / where it runs | Runs locally for now (`npm run dev`). Plan: **Vercel** (free Hobby plan). | Vercel deploys from GitHub and would give a live link |

### Architecture

```mermaid
flowchart LR
  subgraph Clients["Client (phone browser)"]
    MGR["Ordering manager<br/>/flag · /reorder · /items"]
  end
  MGR -->|"POST /api/flags"| API["Next.js API routes<br/>check login cookie → validate input"]
  MGR -->|"GET /api/reorder<br/>(by department or gun/vendor)<br/>PATCH /api/flags/:id"| API
  API --> DB[("Local JSON file now<br/>(Supabase Postgres later)<br/>sources · items · flags")]
  subgraph Server["Next.js server (local for now, Vercel later)"]
    API
  end
```

**Follow one action:** the dairy manager stops him in the aisle: "we're almost out of vanilla and strawberry yogurt."
1. Right there, he opens ShelfStock on his phone and searches "yogurt". The card shows all four flavors, and he taps **Low** on Vanilla and **Out** on Strawberry. Now it can't be forgotten.
2. Each tap sends `POST /api/flags`. The API checks the login cookie and the input, then saves a flag (or updates the existing one, so there are never duplicates).
3. When it's time to order dairy, he opens the **Reorder** page. `lib/reorder.js` groups the open flags by department and sorts them by aisle: *Dairy · Dairy wall: Yogurt (Strawberry) OUT, Yogurt (Vanilla) low*.
4. The manager orders only those two flavors (with the gun or through the dairy vendor) and taps **Ordered**. At the delivery he taps **Received**, or **Missing** if it didn't come, which puts it back on the list.

**Data model:** `sources` (ordering gun or a vendor) → `items` (product + **variant**, department, **aisle**, unit) → `flags` (low/out, status open → ordered → received / cancelled, or back to open when missing). See [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql).

**Security and privacy**
- One manager passcode instead of user accounts, as MVP scope. After login, a cookie **signed with HMAC-SHA256** proves he's logged in; without the server's secret, nobody can make a valid one. Every page and API route checks it.
- Every API route validates input (`lib/validate.js`).
- All keys are in environment variables and none are in the repo (`.env.example` lists the names). The database key only exists on the server. The Supabase schema turns on Row Level Security with no public access.
- No prices, sales, revenue or customer data. Vendors are stored by type only, with no phone numbers.
- Known limit: the login rate limit is per server instance, so it slows guessing but doesn't fully stop it.

---

## 8. Solution Brief (for the store manager)

**The problem we heard:** "Cuando tengo que hacer un pedido, tengo que escanear cada sabor y cada tamaño individualmente con la pistola… Eso me quita mucho tiempo." Ordering each department takes 30–60 minutes, 5–6 days a week. When you're busy, items the other managers told you about can be forgotten, and products like bananas, milk and eggs still run out several times a week.

**What we're building:** A simple page on your phone. When another manager tells you something is running low, you tap "Low" or "Out" on that exact flavor or size right away, so you never forget it. You see everything that's missing in one list, by department and in aisle order, so you only scan what's actually low.

**How it will help:**
- Shorter ordering sessions: scan only the flagged variations instead of all of them.
- Nothing the other managers tell you gets forgotten, so fewer empty shelves in dairy, produce and deli.
- The "Gun / vendor" view shows each vendor exactly what's missing.
- Deliveries: mark what came in, and anything missing goes back on the list automatically.

**What you'll need to do:**
- Once: add the products and flavors you order most (we can do it together).
- Save the page to your phone's home screen and keep your passcode private.
- When you order, tap "Ordered". At delivery, tap "Received" or "Missing".

**What it won't do (yet):** it doesn't connect to the ordering gun or the register, it doesn't send orders by itself, and it doesn't track prices.

---

## 9. Demo

Live link: not deployed yet. The app runs locally (see [Run it yourself](#run-it-yourself)).

The main flow: the manager flags yogurt flavors, they show up on the Reorder page in aisle order, he switches to the "Gun / vendor" view, marks them "Ordered", and "Missing" puts an item back on the list.

| Flag each flavor | Reorder list by department, in aisle order |
|---|---|
| <img src="docs/screenshots/2-staff-flag.png" width="280"> | <img src="docs/screenshots/4-owner-reorder.png" width="280"> |

More: [login](docs/screenshots/1-login.png) · [filter by department](docs/screenshots/3-staff-department.png) · [list by gun / vendor](docs/screenshots/5-owner-by-source.png) · [items and ordering (desktop)](docs/screenshots/6-items-desktop.png)

*Screenshots use example items (fake products), not the store's real data.*

### Run it yourself
```bash
npm install
cp .env.example .env.local   # set OWNER_PASSCODE and SESSION_SECRET
npm run dev                  # http://localhost:3000 (uses a local data file with example items)
npm test                     # 17 unit tests: grouping, aisle order, validation, login
```
To use a real database, create a Supabase project, run `supabase/migrations/001_init.sql` and `supabase/seed.sql`, and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.

---

## 10. Partner Feedback

**Date and format:** Saturday, November 28, 2026, in person at the store. I showed the ordering manager the working app on a phone, and he tried it with the example items.

**Quotes:**
- "I like that I can see everything in one list and which vendor it's coming from."
- "I would like to add items by scanning the barcode."

**What worked:** seeing everything that's missing in one list sorted by aisle, so he can walk the aisle once. He also liked the "Gun / vendor" view, because it shows exactly what to tell each vendor.\
**What didn't work or was confusing:** adding all the products and their flavors at the start takes time.\
**What he wants next:** barcode scanning with the phone camera, so he can flag an item by scanning it instead of searching for it.

---

## 11. Team

Solo project.

**Efren Lora**\
Computer Science, Lehman College, CUNY\
CMP 464/343 Immersive Engineering Lab, Professor Cam Flowers, Fall 2026\
GitHub: [ezequielito031](https://github.com/ezequielito031)

---

## 12. What We Learned

- **What I didn't know at first:** how a supermarket actually orders (the ordering gun vs. vendors, and receiving by hand), and why sales data doesn't show what's really on the shelf. On the technical side: signed cookies, unique indexes in Postgres, and sorting by aisle.
- **How I figured it out:** talking with the ordering manager and watching a delivery, the course guides, documentation, and AI. I used Claude to research options, plan, and write code, and I reviewed every file.
- **Where the AI got it wrong:** the aisle sorting first put items with no aisle at the top of the list, until a test caught it. The first version also had features the manager didn't need, like WhatsApp messages and staff logins, which I removed to keep the MVP simple.
