# User Guide

How to use the restaurant staff app day to day. This guide is for the people who **use** the
app (administrators, managers, store operators, kitchen staff and cashiers). Developers should
read [architecture.md](architecture.md) and [development-guide.md](development-guide.md).

- [1. Before you start](#1-before-you-start)
- [2. Signing in and out](#2-signing-in-and-out)
- [3. Finding your way around](#3-finding-your-way-around)
- [4. Who can do what](#4-who-can-do-what)
- [5. First-time setup (administrator)](#5-first-time-setup-administrator)
- [6. Catalogue: items and units](#6-catalogue-items-and-units)
- [7. Inventory: seeing stock](#7-inventory-seeing-stock)
- [8. Inventory: changing stock](#8-inventory-changing-stock)
- [9. Fixing mistakes](#9-fixing-mistakes)
- [10. Staff accounts](#10-staff-accounts)
- [11. Your account](#11-your-account)
- [12. Everyday workflows](#12-everyday-workflows)
- [13. Messages you may see](#13-messages-you-may-see)

---

## 1. Before you start

The app has two parts that must both be running:

| Part     | Folder                | Start it with (PowerShell)                          | Address                 |
| -------- | --------------------- | --------------------------------------------------- | ----------------------- |
| Backend  | `restaurant-backend`  | `./mvnw.cmd spring-boot:run`                        | `http://localhost:8080` |
| Frontend | `restaurant-frontend` | `npm run dev` (or `npm run dev -- -p 3100` if busy) | `http://localhost:3000` |

Open the **frontend** address in your browser. Always use `localhost` in the address bar, not
`127.0.0.1`: sign-in cookies belong to one host name, and mixing the two signs you out.

## 2. Signing in and out

1. Open the app. If you're not signed in, you land on the **Sign in** page.
2. Enter the **username** and **password** your manager gave you, then press **Sign in**.
3. You go to the page you originally asked for, or to the **Dashboard**.

"Invalid username or password" appears both for a wrong password **and** for a deactivated
account. The app does that on purpose, so it doesn't reveal which accounts exist. Ask a manager
if you're sure your password is right.

**Sign out**: open the menu with your name at the bottom of the sidebar and choose **Sign out**.
Always sign out on a shared computer.

### The very first sign-in (fresh system)

A new system has no accounts. The backend creates the first **administrator** when it starts with
these settings (password: at least 12 characters):

```powershell
$env:BOOTSTRAP_ADMIN_ENABLED  = "true"
$env:BOOTSTRAP_ADMIN_USERNAME = "admin"
$env:BOOTSTRAP_ADMIN_PASSWORD = "Choose-A-Long-Password"
./mvnw.cmd spring-boot:run
```

The backend log then says `Bootstrap ADMIN 'admin' created`. Sign in with that account, change its
password straight away ([§11](#11-your-account)), and remove the settings before the next start:
`Remove-Item Env:BOOTSTRAP_ADMIN_*`. If an active administrator already exists, the setting does
nothing.

## 3. Finding your way around

```
┌──────────────┬─────────────────────────────────────────────┐
│ Sidebar      │  Page title                  [Main action]  │
│              │  Short description                          │
│ Dashboard    │                                             │
│ INVENTORY    │  ┌───────────────────────────────────────┐  │
│  Stock levels│  │ Filters                               │  │
│  Movements   │  ├───────────────────────────────────────┤  │
│  Transfer    │  │ Table / form                          │  │
│  ...         │  │                                       │  │
│ CATALOGUE    │  └───────────────────────────────────────┘  │
│  Items       │                     ‹ Previous  Next ›      │
│  Units       │                                             │
│ ADMIN        │                                             │
│  Staff       │                                             │
│ [You ▾]      │                                             │
└──────────────┴─────────────────────────────────────────────┘
```

- **Sidebar**: every screen you're allowed to use. Items you may not use are hidden, so two
  people can see different menus.
- **Small screens** (tablets in portrait, phones): the sidebar folds into a **☰ menu** button at
  the top left.
- **Filters and page numbers are kept in the address bar.** You can bookmark a filtered view (for
  example "low stock in the kitchen") or send the link to a colleague.
- **Green/red notes** in the corner (toasts) confirm what just happened and disappear by
  themselves after a few seconds.
- **Dark mode** follows your computer's setting automatically.

### Help inside the app

- **Welcome tour**: the first time you open the dashboard, a short tour points out the menu,
  your shortcuts, low stock, the stock history and your account. Replay it any time with
  **Show me around** in the menu under your name.
- **How this page works**: the button at the top right of every screen explains that screen in
  plain words: what it's for, how to fill it in and what to do if something goes wrong.
- **Getting started**: a checklist on the dashboard with a few safe things to try (nothing in it
  changes stock). Items tick themselves off as you do them. Managers and administrators also see
  the system set-up steps from [§5](#5-first-time-setup-administrator), ticked off once the data
  exists. Press **Hide** when you no longer need it.

Your progress is remembered on each device, separately for each person who signs in on it.

## 4. Who can do what

Each person has one or more **roles**. A person with several roles can do everything any of
their roles allows.

| Action                                      | Admin | Manager | Store operator | Kitchen | Cashier |
| ------------------------------------------- | :---: | :-----: | :------------: | :-----: | :-----: |
| View dashboard, stock levels, movements     |   ✓   |    ✓    |       ✓        |    ✓    |    ✓    |
| View items and units                        |   ✓   |    ✓    |       ✓        |    ✓    |    ✓    |
| Transfer stock                              |   ✓   |    ✓    |       ✓        |         |         |
| Record waste                                |   ✓   |    ✓    |       ✓        |    ✓    |         |
| Adjust stock                                |   ✓   |    ✓    |                |         |         |
| Reverse an operation                        |   ✓   |    ✓    |                |         |         |
| Create / edit items, units, stock locations |   ✓   |    ✓    |                |         |         |
| Manage staff                                |   ✓   |    ✓    |                |         |         |
| Grant or remove the Admin role              |   ✓   |         |                |         |         |
| Ledger check                                |   ✓   |         |                |         |         |

The server checks every action again. If you somehow reach a screen you may not use, you'll see
"You don't have access to this page", and nothing is changed.

Cashier and kitchen order screens (point of sale) are planned for later versions of the backend;
today a cashier can only look things up.

## 5. First-time setup (administrator)

Do these once, in this order, before staff start using the system:

1. **Sign in** as the bootstrap administrator and **change the password** ([§11](#11-your-account)).
2. **Add staff** ([§10](#10-staff-accounts)): at least one other manager, so you're never locked
   out.
3. **Check the units** ([§6.2](#62-units)) and add package units you buy in (bag, crate, carton).
4. **Create items** ([§6.1](#61-items)) with a base unit, and conversions for package units.
5. **Choose where each item is stocked** (main store, kitchen or both) and set reorder levels
   ([§6.1](#items-stock-at-each-location)).
6. **Enter opening balances** with **Adjust stock** and reason **Opening balance**
   ([§8.3](#83-adjust-stock)).

From then on, stock only changes through transfers, waste and adjustments, and every change is
recorded.

## 6. Catalogue: items and units

### 6.1 Items

**Catalogue → Items** lists everything the restaurant buys, makes or sells. Search by name or
code, and filter by type or by active/inactive.

**Create an item** (managers and admins): press **New item** and fill in:

| Field                     | What to enter                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Name                      | What staff call it, e.g. "Basmati rice".                                                                                          |
| Code                      | Optional short code, e.g. `RICE-BAS`.                                                                                             |
| Type                      | See the table below. The form explains each type as you choose it.                                                                |
| Base unit                 | The unit all stock of this item is counted in, e.g. `g`, `ml`, `pcs`. **Can't change once stock has moved**, so choose carefully. |
| Track stock for this item | Whether stock levels and movements are recorded. Some types are always/never tracked.                                             |

| Type               | Meaning                                               | Stocked?           |
| ------------------ | ----------------------------------------------------- | ------------------ |
| Raw ingredient     | Bought and used in cooking (rice, flour, meat)        | Yes                |
| Prepared food      | Made in batches in advance, sold from kitchen stock   | Yes                |
| Made-to-order dish | Cooked per order; its ingredients are used up instead | Never              |
| Direct sale        | Sold as bought (sodas, bottled water)                 | Yes                |
| Packaging          | Takeaway boxes, bags, cups                            | Yes                |
| Consumable         | Cleaning supplies, napkins                            | Only if you choose |
| Non-stock charge   | Delivery fee, service charge                          | Never              |

Open an item to see its details. Managers can **Edit** it and **Deactivate** it (it disappears
from pickers but its history stays) or **Activate** it again.

**Unit conversions** (on the item page): tell the system how big a package unit is _for this
item_. Example: for rice counted in `g`, add "1 **bag** = **25000** g". After that, staff can
type "2 bag" in any stock form and the system records 50 000 g. Units of the same kind convert
automatically (`kg` ↔ `g`, `l` ↔ `ml`), so you don't add those.

<a id="items-stock-at-each-location"></a>The **Stock** card (on the item page): shows how
much is on hand in the main store and the kitchen.

- **Add location**: start recording stock for this item at a location. Optionally set a
  **reorder level**: when the quantity falls to or below it, the item shows as **Low** on the
  dashboard and stock levels. Leave it empty for no alert.
- **Edit reorder level** (pencil icon): change the alert level.
- **Remove** (bin icon): only possible while no stock has ever moved there; otherwise the
  location is kept to protect the history.

An item must be added to a location before any stock can be recorded there.

### 6.2 Units

**Catalogue → Units** lists units of measure, grouped by what they measure (mass, volume, count,
package).

- Physical units (g, kg, ml, l, pcs) convert automatically within their group.
- **Package units** (bag, crate, carton) have a different size for each item, which you set on the
  item ([§6.1](#61-items)). Managers add new ones with **New package unit** (a code like `bag`
  and a name like "Bag").

## 7. Inventory: seeing stock

### 7.1 Dashboard

Your starting page. It shows:

- **Quick actions**: shortcuts to the stock tasks you're allowed to do.
- **Low stock**: items at or below their reorder level. "Nothing is running low" is good news.
- **Recent movements**: the latest stock changes. Click one to see the full operation.

### 7.2 Stock levels

**Inventory → Stock levels**: the quantity of every tracked item at each location, in its base
unit.

- **Filter by location** (main store / kitchen) and tick **Low stock only** to build a shopping
  or prep list.
- Rows marked **Low** are at or below their reorder level.
- Click an item to open its page.

### 7.3 Movements (the stock ledger)

**Inventory → Movements**: every change to every stock balance, newest first. Each row shows when,
which item, where, the change (green **+**, red **−**), the balance after it, the operation type
and who recorded it.

Filter by **location**, **type** (transfer, waste, adjustment, reversal) and a **From / To** date
range. Click a row to open its **operation**.

Movements are never edited or deleted. That's what makes the numbers trustworthy: any balance
can be explained by the list of movements that produced it.

### 7.4 Operation detail

One operation (for example "a transfer of rice and oil at 10:42") can move several items. Its
page shows the type, reason, note, who recorded it, when, a **Reference** number, and every
movement it made. If it was undone, or if it undoes another operation, a note links the two.

## 8. Inventory: changing stock

All three forms work the same way:

1. Choose the **location(s)** and, where asked, a **reason**.
2. Add one line per item: pick the **item** (type to search), enter the **quantity**, choose the
   **unit** (the item's base unit, a related unit like `kg`, or a package unit like `bag` if a
   conversion exists). Use **Add item** for more lines and the bin icon to remove one.
3. Add a **note** if useful (required for adjustments and for waste with reason "Other").
4. Press the button at the bottom (**Post transfer**, **Record waste** or **Post adjustment**). You're taken to the new operation's page.

**Double-clicks and bad connections are safe.** If you press submit twice, or the network drops
and you try again, the system recognises the same submission and records it **once**. You may
then see an "Already recorded" notice.

If the server refuses (for example, the item isn't set up at that location), a red message at the
top of the form explains why and nothing is recorded.

### 8.1 Transfer stock

_Store operators, managers, admins._ Moves stock from one location to another, typically main
store → kitchen. Choose **From** and **To** (they must differ). One transfer removes stock at the
source and adds the same amount at the destination.

### 8.2 Record waste

_Kitchen, store operators, managers, admins._ Stock that was thrown away. Reasons: **Spoiled**,
**Expired**, **Preparation loss**, **Damaged**, **Other** (explain in the note). Enter quantities
as positive numbers; the system removes them.

### 8.3 Adjust stock

_Managers and admins._ Sets stock straight when it doesn't match reality. Reasons: **Opening
balance**, **Found stock**, **Data correction**, **Other**. A **note is required**: say why.

Quantities are **signed**: `5` adds five, `-5` removes five.

Use it for opening balances and stock-count differences. For a form that was filled in wrongly,
**reverse** the operation instead ([§9](#9-fixing-mistakes)) so the history shows what really
happened.

## 9. Fixing mistakes

_Managers and admins._ Nothing in the ledger is ever deleted. To undo a wrong transfer, waste or
adjustment:

1. Find it in **Movements** (or open it from the dashboard) and open the operation.
2. Press **Reverse**, give a reason (e.g. "Entered the wrong quantity") and confirm.
3. The system records a **Reversal** that applies the exact opposite of every movement. Both stay
   in the ledger, linked to each other.
4. Then record the correct operation.

A reversal itself can't be reversed; record a new operation instead.

**Ledger check** (_admins only_, **Inventory → Ledger check**) confirms that every stored balance
equals the sum of its movements. A healthy system shows "All balances match the ledger". If it
lists discrepancies, something outside the app changed the database; tell whoever maintains the
system and give them the list.

## 10. Staff accounts

_Managers and admins._ **Administration → Staff** lists everyone who can sign in.

- **Add staff member**: username (3–64 characters: letters, digits, `.`, `_`, `-`), full name, an
  initial password (8–72 characters) and at least one role. Give the person their username and
  password privately and ask them to change the password after their first sign-in.
- **Roles** (button on each row): change what someone may do. Only administrators can grant or remove the
  **Admin** role.
- **Deactivate**: the person can no longer sign in; their name stays on everything they recorded.
  **Activate** brings the account back. Use this instead of sharing accounts when someone leaves.

Tip: give each person their own account. The ledger records _who_ did each operation, and that's
only useful if accounts aren't shared.

## 11. Your account

Open the menu with your name at the bottom of the sidebar → **My account**.

- **Profile**: your name, username and roles. Ask a manager to change your name or roles.
- **Change password**: enter your current password, then the new one twice (at least 8
  characters). You stay signed in afterwards.

## 12. Everyday workflows

**Morning: send ingredients to the kitchen** (store operator)

1. Dashboard → check **Low stock** for the kitchen.
2. **Transfer** → From _Main store_, To _Kitchen_ → add the items → **Post transfer**.

**During service: something got spoiled** (kitchen)

1. **Record waste** → Location _Kitchen_, reason _Spoiled_ → item and quantity → submit.

**Weekly stock count** (manager)

1. **Stock levels** → filter one location → count what's physically there.
2. For each difference: **Adjust stock** → reason _Data correction_ → `+` or `−` the difference →
   note "Weekly count, <date>".

**Someone typed 50 kg instead of 5 kg** (manager)

1. Open the operation → **Reverse** → reason "Wrong quantity".
2. Record it again with the right quantity.

**New supplier sells rice in 10 kg sacks** (manager)

1. **Units** → **New package unit** `sack` (if it doesn't exist).
2. Open the rice item → **Unit conversions** → 1 `sack` = 10000 g.

## 13. Messages you may see

| Message                                               | What it means / what to do                                                                                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Invalid username or password                          | Wrong details, or the account is deactivated. Ask a manager.                                                                                          |
| Couldn't verify your session: Cannot reach the server | The backend isn't running or the network is down. Start the backend, then press **Retry**.                                                            |
| You don't have access to this page                    | Your roles don't allow it. Ask a manager or administrator if you need it.                                                                             |
| Missing or invalid CSRF token                         | Your browser blocked cookies, or you mixed `localhost` and `127.0.0.1`. Reload using `localhost`.                                                     |
| A red message on a form, with a **Reference**         | The server refused the request; the message says why. Give the Reference to whoever maintains the system: it finds the exact entry in the server log. |
| Already recorded                                      | You submitted the same thing twice; it was saved once. Nothing to do.                                                                                 |
| Signed in, then sent straight back to Sign in         | The backend isn't running with the `local` profile on plain `http`. Ask whoever runs the system.                                                      |
