# Specification

What Property Pulse is for, what it must do, and how each requirement is tested. Written from the code and the tests on 2026-12-24
(`8d72bc6`).

How the site fits together is in the [architecture](architecture.md), how it's run in the [runbook](runbook.md), and what's next in the
[maintenance plan](maintenance-plan.md).

**The repository is public.** Never write passwords, keys, database addresses or account emails here. A weakness that
isn't fixed yet goes in the maintainer's private security repository, never here, in a commit or in a pull request.

## Contents

- [The problem](#the-problem)
- [Out of scope](#out-of-scope)
- [How to read and change this](#how-to-read-and-change-this)
- [Business requirements](#business-requirements)
- [Functional requirements](#functional-requirements)
- [Non-functional requirements](#non-functional-requirements)
- [Traceability](#traceability)
- [Gaps](#gaps)

## The problem

People looking for a place to rent want to compare what's on offer and ask about it. Owners want to show their properties and hear from people
who are interested, without giving out their contact details to everyone.

| Who | What they need |
|---|---|
| **Renters** | to find a property that fits, see where it is and what it costs, and ask about it |
| **Owners** | to list a property quickly, keep it correct, and get messages about it |
| **The maintainer** | to change, release and look after the site alone |

This was worked out from the code, and waits for the maintainer to [confirm it](maintenance-plan.md#decisions-for-the-maintainer).

## Out of scope

The site doesn't do these today:

- **Booking, availability and paying.**
- **Answering a message** on the site, and emails about new ones.
- **Changing a property's pictures** after it's listed.
- **Filters** by price, beds or amenities, and sorting.
- **Admin pages,** and reporting a listing.
- **Signing in without Google,** changing a profile, and deleting an account.

## How to read and change this

- **IDs** are `BR` for business, `FR` for functional and `NFR` for non-functional. An ID never changes and is never used again. For a requirement
  that's dropped, keep the row and say so.
- **Tested by** names a test to search for in that file. All but [who may do what] are unit tests with stand-ins for the database and the outside services.
  "UAT" is a step in the [UAT script](uat-script.md), which hasn't been done yet.
- **Gap** points to the problem in the [maintenance plan](maintenance-plan.md#5-fix-the-functionality-issues) (`F-..`), where the site doesn't meet
  the requirement.
- **A pull request that changes what the site does** changes this page too.

## Business requirements

| ID | Requirement |
|---|---|
| BR-01 | Renters can find properties, compare them, and keep the ones they like |
| BR-02 | People can have an account that only they control |
| BR-03 | Renters can reach an owner, and owners see every message |
| BR-04 | Owners can list and manage their own properties themselves |
| BR-05 | People and the site are protected from misuse of their data and accounts |
| BR-06 | One maintainer can change and release the site safely |
| BR-07 | The site is dependable, and easy to use on the devices people have |

## Functional requirements

### Finding properties

| ID | Requirement | For | Tested by | Gap |
|---|---|---|---|---|
| FR-01 | The home page shows featured properties and the 3 newest | BR-01 | [lists]: “loads only featured properties”<br>[lists]: “shows the three most recent properties and a link to the catalog”<br>UAT 1 | |
| FR-02 | All properties are listed, 9 on a page | BR-01 | [lists]: “paginates the property catalog”<br>UAT 2 | F-06 |
| FR-03 | Visitors can search by any part of the name, description or address, and by type | BR-01 | [detail]: “matches location text across listing fields”<br>[detail]: “adds a property type filter and shows an empty result”<br>UAT 3, 4, 10 | F-04, F-05 |
| FR-04 | A property's page shows its details, prices, amenities and pictures. Selecting a picture shows it large | BR-01 | [detail]: “shows a property and serializes its id”<br>[details]: “shows rates, amenities, and the map”<br>[images]: “renders a single image and opens the gallery”<br>UAT 5 | |
| FR-05 | The page shows an address in the US on a map, or says that it isn't found, or that the map isn't available. It never shows another place | BR-01 | [map]: “shows a marker after the address is found”<br>[map]: “says when the address is not found”<br>[map]: “says when the address cannot be looked up”<br>[address]: “does not take %s for the address”<br>UAT 5 | |
| FR-06 | A property can be shared on Facebook, X and WhatsApp, and by email | BR-01 | [share]: “builds a share url and a hashtag from the property type”<br>UAT 6 | |
| FR-07 | The price on a card is the monthly one, or else the weekly or nightly one | BR-01 | [card]: “falls back to weekly and then nightly rates” | |

### Accounts and saved properties

| ID | Requirement | For | Tested by | Gap |
|---|---|---|---|---|
| FR-10 | People sign in with Google. The first time makes an account | BR-02 | [sign-in]: “creates a user with a truncated username on first sign in”<br>[sign-in]: “does not create a user who already exists”<br>[navbar]: “signs in with Google from the mobile menu”<br>UAT 7 | |
| FR-11 | Adding or editing a property, the profile, saved properties and messages ask a visitor to sign in | BR-02 | [middleware]: “protects the signed-in routes with NextAuth”<br>[account]: “sends a visitor of %s to sign in, and back”<br>UAT 7 | |
| FR-20 | A signed-in person can save a property, remove it again, and see all they saved | BR-01 | [bookmarks]: “adds a bookmark that is not already saved”<br>[bookmarks]: “removes a bookmark that is already saved”<br>[account]: “lists saved properties and the empty state”<br>UAT 14 | |

### Messages

| ID | Requirement | For | Tested by | Gap |
|---|---|---|---|---|
| FR-30 | A signed-in person can send the owner a message with their name, email, phone and text, but not to themselves | BR-03 | [messages]: “saves a message for another user”<br>[messages]: “rejects a message sent to yourself”<br>UAT 15 | |
| FR-31 | The owner sees their messages, unread ones first | BR-03 | [account]: “puts unread messages ahead of read messages”<br>UAT 16 | F-03 |
| FR-32 | The number of unread messages shows at the top of every page | BR-03 | [static]: “loads and displays the unread count for a signed-in user”<br>UAT 16, 17 | |
| FR-33 | The owner can mark a message as read or new, and delete it | BR-03 | [message card]: “marks an unread message as read and back to new”<br>[messages]: “deletes a message owned by the recipient”<br>UAT 17 | |

### Managing properties

| ID | Requirement | For | Tested by | Gap |
|---|---|---|---|---|
| FR-40 | A signed-in person can list a property with up to 4 pictures | BR-04 | [property actions]: “uploads images, saves the listing, and redirects to it”<br>UAT 8, 9 | F-02, F-07 |
| FR-41 | The profile shows the person's own properties | BR-04 | [account]: “shows the signed-in profile and that user\'s listings”<br>UAT 11 | |
| FR-42 | An owner can change every detail of their own property but the pictures. What they don't change stays the same | BR-04 | [property actions]: “updates an owned property and redirects to it”<br>[account]: “does not open the edit form for someone else”<br>UAT 12 | F-01 |
| FR-43 | An owner can delete their property, with its pictures, after confirming | BR-04 | [property actions]: “removes cloudinary images and the property”<br>[profile]: “does nothing when deletion is cancelled”<br>UAT 18 | F-03 |

## Non-functional requirements

### Security

What the site **must** do. Whether each is met isn't stated here, whichever it is: that's for the [security review](security-review.md), which isn't
finished. The tests for them are [task 2 of the plan](maintenance-plan.md#2-security-review-and-fixes), and those for NFR-01 and
NFR-02 are in [who may do what].

| ID | Requirement | For |
|---|---|---|
| NFR-01 | Every server action, route and page checks for itself who is asking, and what is theirs | BR-05 |
| NFR-02 | Only its owner can change or delete a property, and only its receiver can see, change or delete a message | BR-05 |
| NFR-03 | The browser gets only the data that the page shows, and no details of unexpected errors | BR-05 |
| NFR-04 | Input is checked on the server: type, range and length, also of ids and of values in the address | BR-05 |
| NFR-05 | Only pictures can be uploaded, with limits on their size and number | BR-05 |
| NFR-06 | How much one account or visitor can send or ask for has a limit | BR-05 |
| NFR-07 | The session is in a cookie that scripts can't read. A deleted account can't be used | BR-05 |
| NFR-08 | Pages send security headers. Keys that the browser sees only work for this site | BR-05 |
| NFR-09 | Code, packages, secrets and settings are reviewed before a release, and no secret is in the repository | BR-05, BR-06 |

### Reliability and ease of use

| ID | Requirement | For | Tested by | Gap |
|---|---|---|---|---|
| NFR-20 | An address that isn't valid shows "not found", not an error | BR-07 | [detail]: “shows a not-found message before serializing a missing property”<br>UAT 19 | F-06 |
| NFR-21 | When something fails, the page says what in plain words, and what was typed isn't lost | BR-07 | None | F-02 |
| NFR-22 | If the database can't be reached, the site says so at once | BR-07 | None | F-08 |
| NFR-23 | The site works in Chrome, Edge, Firefox and Safari, on a computer and a phone | BR-07 | UAT 20 to 22 | |
| NFR-24 | People who use a screen reader or only a keyboard can use the site | BR-07 | **Not tested** | Property pictures have no description |
| NFR-25 | Accounts, properties and messages can be restored after a failure | BR-07 | **Not tested.** No target yet | |

### Maintenance

| ID | Requirement | For | How | Gap |
|---|---|---|---|---|
| NFR-40 | A change can only be merged when lint, tests and build pass, and coverage hasn't dropped | BR-06 | `npm run test:coverage` | The checks aren't required on `main` yet ([task 3](maintenance-plan.md#3-add-ci-and-lint)) |
| NFR-41 | A release is checked first against a real database, and by a person | BR-06 | [Releasing](runbook.md#releasing) | `npm run test:db`; no browser test yet ([task 4](maintenance-plan.md#4-test-against-a-real-mongodb)) |
| NFR-42 | The packages and Node.js are supported versions without known weaknesses | BR-05, BR-06 | [Monthly package run](maintenance-plan.md#keep-the-packages-up-to-date) | [Task 1](maintenance-plan.md#1-update-the-packages-and-check-what-is-live) |
| NFR-43 | Everything that differs between environments is a setting, not code | BR-06 | [Settings](runbook.md#settings) | |

## Traceability

| Business requirement | Functional | Non-functional |
|---|---|---|
| BR-01 | FR-01 to FR-07, FR-20 | |
| BR-02 | FR-10, FR-11 | |
| BR-03 | FR-30 to FR-33 | |
| BR-04 | FR-40 to FR-43 | |
| BR-05 | | NFR-01 to NFR-09, NFR-42 |
| BR-06 | | NFR-09, NFR-40 to NFR-43 |
| BR-07 | | NFR-20 to NFR-25 |

## Gaps

Requirements with **no test at all**: NFR-21, NFR-22, NFR-24 and NFR-25.

What the site does wrong is in the Gap columns above, and the order to fix it in the [maintenance plan](maintenance-plan.md#next-steps). Update this
page as each one closes.

[account]: ../__tests__/pages/account-pages.test.jsx
[address]: ../__tests__/utils/findAddress.test.js
[bookmarks]: ../__tests__/actions/bookmarks.test.js
[card]: ../__tests__/components/PropertyCard.test.jsx
[detail]: ../__tests__/pages/search-and-detail.test.jsx
[details]: ../__tests__/components/PropertyDetails.test.jsx
[images]: ../__tests__/components/PropertyImages.test.jsx
[lists]: ../__tests__/pages/property-lists.test.jsx
[map]: ../__tests__/components/PropertyMap.test.jsx
[message card]: ../__tests__/components/MessageCard.test.jsx
[messages]: ../__tests__/actions/messages.test.js
[middleware]: ../__tests__/middleware.test.js
[navbar]: ../__tests__/components/Navbar.test.jsx
[profile]: ../__tests__/components/ProfileProperties.test.jsx
[property actions]: ../__tests__/actions/properties.test.js
[share]: ../__tests__/components/ShareButtons.test.jsx
[sign-in]: ../__tests__/utils/authOptions.test.js
[who may do what]: ../__tests__/db/who-may-do-what.db.js
[static]: ../__tests__/components/static-ui.test.jsx
