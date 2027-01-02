# Architecture

How Property Pulse fits together: what people do with it, which parts it's made of, where they run, and why it was built this way. It
describes the code as it was on 2026-12-24 (`8d72bc6`).

What the site must do is in the [specification](specification.md), whose IDs (`BR`, `FR`, `NFR`) are used here. How to run it is in the
[runbook](runbook.md).

**The repository is public.** Never write passwords, keys, database addresses or account emails here. A weakness that
isn't fixed yet goes in the maintainer's private security repository, never here, in a commit or in a pull request.

## Contents

- [Business architecture](#business-architecture)
- [Logical architecture](#logical-architecture)
- [Physical architecture](#physical-architecture)
- [Design decision log](#design-decision-log)

## Business architecture

```mermaid
flowchart LR
  visitor(["Visitor"])
  renter(["Renter, signed in"])
  owner(["Owner, signed in"])
  maintainer(["Maintainer"])

  subgraph site["Property Pulse"]
    find["Find and view properties"]
    save["Save properties"]
    ask["Send a message to an owner"]
    list["List and manage properties"]
    inbox["Read messages"]
  end

  release["Test, release and run the site"]

  visitor --> find
  renter --> find & save & ask
  owner --> list & inbox
  maintainer --> release
  maintainer -- "featured properties, removals" --> site
```

Renters and owners have the same kind of account: anyone who signs in can do both. There is no admin page. Featured properties are chosen
in the database, and so is removing a listing that isn't allowed. An owner answers a message by email or phone, outside the site.

| Capability | Business requirements | Functional requirements |
|---|---|---|
| Find and view properties | BR-01 | FR-01 to FR-07 |
| Have an account | BR-02 | FR-10, FR-11 |
| Save properties | BR-01 | FR-20 |
| Messages | BR-03 | FR-30 to FR-33 |
| List and manage properties | BR-04 | FR-40 to FR-43 |
| Test, release and run the site | BR-06 | none: NFR-40 to NFR-43 |

## Logical architecture

### The parts

```mermaid
flowchart TB
  subgraph browser["Browser"]
    client["Client components: search, bookmark, messages, menus"]
    map["Map"]
  end

  subgraph next["Next.js app, App Router"]
    mw["Middleware: protected paths"]
    pages["Pages (server components, app/)"]
    actions["Server actions (app/actions)"]
    auth["api/auth: NextAuth"]
    models["Mongoose models"]
  end

  db[("MongoDB")]
  google[["Google sign-in"]]
  cloudinary[["Cloudinary"]]
  mapbox[["Mapbox"]]

  client -- "page requests" --> mw --> pages
  client -- "server actions" --> actions
  client --> auth <--> google
  pages & actions & auth --> models --> db
  actions -- "pictures" --> cloudinary
  map -- "address to position, and the map" --> mapbox
```

**Pages** are server components that read MongoDB themselves. **Client components** change things through **server actions**. Next.js turns
each into an address that accepts a POST, so an action is as public as an API route, and must check for itself who is asking.

| Part | Where |
|---|---|
| Pages | [`app/`](../app) |
| Server actions, one in each file | [`app/actions/`](../app/actions) |
| Components | [`components/`](../components) |
| Data and its rules | [`models/`](../models): `User`, `Property`, `Message` |
| Sign-in | [`utils/authOptions.js`](../utils/authOptions.js), [`utils/getSessionUser.js`](../utils/getSessionUser.js), [`middleware.js`](../middleware.js) |
| Number of unread messages | [`context/GlobalContext.js`](../context/GlobalContext.js) |
| Database and Cloudinary connections | [`config/`](../config) |
| The original HTML design, not used by the site | [`_theme_files/`](../_theme_files) |

The middleware sends visitors to sign in for `/properties/add`, `/profile`, `/properties/saved` and `/messages`. Actions call
`getSessionUser`, and compare the owner of a property, or the receiver of a message, with the user.

### The data

```mermaid
erDiagram
  User ||--o{ Property : owns
  User }o--o{ Property : "bookmarks"
  User ||--o{ Message : sends
  User ||--o{ Message : receives
  Property ||--o{ Message : "is about"

  User {
    ObjectId _id PK
    string email UK
    string username "up to 20 characters"
    string image
    ObjectId[] bookmarks FK
  }
  Property {
    ObjectId _id PK
    ObjectId owner FK
    string name
    string type
    object location "street, city, state, zipcode"
    number beds
    number baths
    number square_feet
    string[] amenities
    object rates "nightly, weekly, monthly"
    object seller_info "name, email, phone"
    string[] images "addresses at Cloudinary"
    boolean is_featured
  }
  Message {
    ObjectId _id PK
    ObjectId sender FK
    ObjectId recipient FK
    ObjectId property FK
    string name
    string email
    string phone
    string body
    boolean read
  }
```

MongoDB doesn't enforce the links: deleting a property leaves its messages and bookmarks behind.
Messages then show "Deleted property" (DD-17). The only index besides `_id` is on `User.email`.

### Signing in

```mermaid
sequenceDiagram
  actor User
  participant Site as Property Pulse
  participant Google
  participant DB as MongoDB

  User->>Site: Login or Register
  Site->>Google: NextAuth
  Google-->>Site: name, email and picture
  Site->>DB: find the user by email, or make one
  Site-->>User: session cookie
```

The session is an encrypted token (JWT) in a cookie that scripts can't read. Each time it's used, the user is looked up by email to get their id.

### Adding a property

```mermaid
sequenceDiagram
  actor Owner
  participant Form as Add property
  participant Action as addProperty
  participant Cloudinary
  participant DB as MongoDB

  Owner->>Form: details and pictures
  Form->>Action: everything in one request
  loop each picture
    Action->>Cloudinary: upload
    Cloudinary-->>Action: address
  end
  Action->>DB: save the property
  Action-->>Owner: opens its page
```

The pictures go through the site's server, so the limit on the size of a request counts for all of them together
([F-02](maintenance-plan.md#5-fix-the-functionality-issues)).

## Physical architecture

The settings are in the [runbook](runbook.md#settings).

```mermaid
flowchart TB
  device["Visitor's browser"]
  github["GitHub: main branch"]

  subgraph vercel["Vercel"]
    edge["Edge: HTTPS and middleware"]
    fn["Functions: pages, actions, routes"]
    img["Image optimization"]
  end

  db[("MongoDB")]
  google["Google: sign-in"]
  cloudinary["Cloudinary"]
  mapbox["Mapbox"]

  device -- "HTTPS" --> edge --> fn
  device --> img --> cloudinary
  device --> google & mapbox
  github -. "release" .-> vercel
  fn --> db & cloudinary & google
```

The pages that read the database are made for each request, so building needs no database.

## Design decision log

Every decision that shapes the site, and why. **Add new ones in the pull request that makes them,** with the next number. A number is never
used again: when a decision is replaced, keep the row and change its status.

"Original" decisions are from when the site was built, in January 2025. "Not recorded" means that nobody wrote the reason down, and it isn't
guessed here.

| ID | Date | Decision | Why | What it means for the site | Status |
|---|---|---|---|---|---|
| DD-01 | Original | Next.js with server components and server actions | Not recorded | One app to build and host. Every action is a public address | In use |
| DD-02 | Original | Two API routes for properties, besides the pages | As examples, "if reused by multiple apps" (commit `b1d19be`) | Nothing uses them | Removed 2027-01-01 |
| DD-03 | Original | MongoDB with Mongoose | Not recorded | Rules for the data are in `models/`. They're checked when saving, but not by `findOneAndUpdate` | In use |
| DD-04 | Original | Google is the only way to sign in, with NextAuth 4 | Not recorded | No passwords on the site. No account without Google | In use |
| DD-05 | Original | Pictures are kept by Cloudinary, in the folder `propertypulse` | Not recorded | Its host must be allowed in `next.config.mjs` | In use |
| DD-06 | Original | Mapbox for the map, and Google to find the address on it | Not recorded | Two keys, both visible in the browser. An address is looked up each time a page is viewed | Replaced by DD-13 |
| DD-07 | 2026-10-07 | Tests must cover 100% of the code | To keep coverage from slipping ([#1](https://github.com/jstoops/next-property/pull/1)) | New code needs tests to pass. It isn't proof that it works: see the [plan](maintenance-plan.md#where-things-stand) | In use |
| DD-08 | 2026-10-07 | `overrides` pins packages that others use | To fix known weaknesses ([#2](https://github.com/jstoops/next-property/pull/2)) | A pin also blocks later fixes, so check them monthly | In use |
| DD-09 | 2026-12-31 | Node.js 24, set in `engines` | It has long-term support until April 2028, and version 22 only until April 2027 | Vercel builds and runs the site with it. Use it for development too | In use |
| DD-10 | 2026-12-31 | Each page that needs someone signed in checks it itself, besides the middleware | The middleware is one list that is easy to forget, and knows only that someone is signed in, not who | `requireSessionUser` in the page. Add Property is made for each request, no longer when the site is built | In use |
| DD-11 | 2026-12-31 | The owner is part of the query that changes a property | So that the check and the change are one step | Someone else's property and one that doesn't exist give the same answer | In use |
| DD-12 | 2026-12-31 | Database tests are apart from the unit tests, and only run against a MongoDB on the same computer | They need a database, and must never touch a hosted one | `npm run test:db` with `TEST_MONGO_URI` | In use |
| DD-13 | 2026-12-31 | Mapbox finds the address as well as drawing the map | Google refuses without billing, and its geocoding doesn't accept a key that is limited to a website, so anyone could use the key in the page at the maintainer's cost | One key less. Only addresses in the US are looked up. No pin unless Mapbox is sure of the address. Its terms: only show the result on a Mapbox map, and don't store it | In use |
| DD-14 | 2026-12-31 | Mongoose 9 | `npm audit` can only be clean with version 7 of the MongoDB driver, and Mongoose 8 asks for version 6 | No code changed: the site used nothing that was removed. The database tests start with a flag of Node.js, as the driver uses `import()` | In use |
| DD-15 | 2027-01-01 | The home page is made for each request | So that a build needs no database, also in CI, and a change in the database shows at once | The home page reads the database on every visit, and is down when the database is | In use |
| DD-16 | 2027-01-01 | A page gives each client component only the fields it uses | All that they're given is in the page's source, shown or not | A new field must be added in the page too, and in the list of the test | In use |
| DD-17 | 2027-01-02 | Messages are kept when their property is deleted | So that nobody loses a conversation | They show "Deleted property" | In use |
| DD-18 | 2027-01-02 | 10 messages an hour for each person, counted on their account | One step in the database, so sending many at once doesn't get around it, and no other service is needed | The account keeps the times of its last 10 messages. Someone with more accounts can send more | In use |
