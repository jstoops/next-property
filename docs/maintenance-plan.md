# Maintenance plan

How Property Pulse is being tested, secured and fixed, and what to do next. What has been done is in the [release notes](release-notes.md), and how
to release and run the site in the [runbook](runbook.md). For where the last session stopped and how to pick the work up in a new one, see
[session-handoff.md](session-handoff.md).

**The repository is public.** Never write passwords, keys, database addresses or account emails here. A weakness that
isn't fixed yet goes in the maintainer's private security repository, never here, in a commit or in a pull request.

## Where things stand

Checked 2026-12-31, after the update to Mongoose 9, with Node.js 24.

| Check | Result |
|---|---|
| Unit tests (`npm run test:coverage`) | 149 pass |
| Coverage | 100% of statements, branches, functions and lines, which is also the minimum |
| Lint (`npm run lint`) | clean, also of warnings |
| Build (`npm run build`) | works, without settings or a database |
| Packages (`npm audit`) | clean for the live site (`npm audit --omit=dev`). What's left comes with Jest, and isn't on the site |
| CI | lint, unit tests, database tests, build, package audit and CodeQL, on every push or pull request |
| Database tests (`npm run test:db`) | 122 pass: who may do what, what the browser gets, what is saved, search and lists ([task 4](#4-test-against-a-real-mongodb)) |
| Browser tests | none |

**100% coverage doesn't mean that it works.** It means that every line ran in a test. MongoDB, NextAuth and Next.js are replaced by stand-ins, and
forms are tested apart from the actions that read them. All the problems [below](#5-fix-the-functionality-issues) are in code with 100% coverage. What's
missing is more tests with a real database, and of the page and its action together.

## Approach

The same loop for every area:

1. **Read the code first, then write tests for what it *should* do,** not for what it does now.
2. **Prove each test catches its bug.** Run it against the old code and see it fail, then apply the fix.
3. **Fix the smallest thing that makes the test pass.** List anything else found as a follow-up.
4. **One pull request per area,** which says what changed, which bugs were found, how the tests were checked, and any change
   in behaviour.

Principles behind the fixes:

- **Every server action checks for itself** who is asking, what is theirs, and that the input is what it expects. A page that hides a button
  doesn't protect anything.
- **Send the browser only what the page shows.**
- **An action finds things out itself** instead of trusting what the form says.
- **Say what went wrong.** A failed action shows a message in plain words, and keeps what was typed.

## Next steps

What there is to do, by priority. Parts of some tasks go together: see the [order of work](#order-of-work).

| # | Task | State |
|---|---|---|
| 1 | [Update the packages, and check what is live](#1-update-the-packages-and-check-what-is-live) | updated 2026-12-31, Mongoose 9 included; the check in Vercel to do |
| 2 | [Security review and fixes](#2-security-review-and-fixes) | code reviewed 2026-12-24; who may do what fixed 2026-12-31, and private data 2027-01-01; the other areas to do |
| 3 | [Add CI and lint](#3-add-ci-and-lint) | done 2027-01-01, and required on `main` |
| 4 | [Test against a real MongoDB](#4-test-against-a-real-mongodb) | who may do what, saving, search and lists done 2026-12-31; the browser test to do |
| 5 | [Fix the functionality issues](#5-fix-the-functionality-issues) | to do |
| 6 | [Do the UAT script once](#6-do-the-uat-script-once) | to do; required before production |
| 7 | [Clean up](#7-clean-up) | to do |
| 8 | [Tidy the original implementation plan](#8-tidy-the-original-implementation-plan) | to do; only documents, so it can be done at any time |

### Order of work

Some tasks go together, so this is the order to do them in, one pull request for each area:

1. **Packages** (task 1): done.
2. **Who may do what,** the first area of task 2, with the database tests of task 4: done, and Mongoose 9.
3. **CI and lint** (task 3), with F-09, so that the build needs no database: done.
4. **Private data** (task 2): done. **Messages, input, uploads and browser protections,** the rest of task 2, with F-02 and F-05 to F-07.
5. **The other functionality issues** (task 5): F-01 first, which is one character, and F-03.
6. **The UAT script** (task 6), on the version that is live after that.
7. **Clean up** (task 7). Task 8 can be done at any time.

### 1. Update the packages, and check what is live

Done 2026-12-31: every package is on its newest minor or patch version, `mongodb` is no longer installed directly, `engines` asks for Node.js 24, and the
pins for `@babel/runtime` and `js-yaml` are gone because they were holding back fixes. Tested with a real build and a local MongoDB.

Mongoose 9 followed on the same day ([#10](https://github.com/jstoops/next-property/pull/10)), after the database tests of task 4. They gave the same results on both versions. The `mongodb` pin is gone.

Still to do:

- **For the maintainer:** compare the commit that is live in Vercel with `main`, and check after the merge that it was built with Node.js 24.

### 2. Security review and fixes

The code was reviewed on 2026-12-24. **What was found is with the maintainer, not here.** Once each is fixed, list it in
[security-review.md](security-review.md) and the release notes.

Work through these areas, one pull request each. Each is done when its tests pass, and fail without the change:

| Area | What the tests must show |
|---|---|
| Who may do what | For **every** server action, route and page: a visitor, a renter, the owner and another owner each get exactly what the [specification](specification.md#security) says. Make the list from the code, so a new action without a test fails. **Done 2026-12-31:** `__tests__/db/who-may-do-what.db.js` |
| Private data | What each page and route sends to the browser, compared with what it shows. **Done 2027-01-01:** `__tests__/db/what-the-browser-gets.db.js`. The owner's id in the contact form goes with the next area |
| Messages | Who gets one, about what, and how many |
| Input | Types, ids, lengths and ranges for everything that is stored, searched or in an address |
| Uploads | Who may upload, what, and how much |
| Browser protections | Security headers, and limits on the keys that the browser sees |

Then finish the parts that aren't code: secrets, settings and decisions, in [security-review.md](security-review.md).

### 3. Add CI and lint

Done 2027-01-01 in [#11](https://github.com/jstoops/next-property/pull/11), in `.github/workflows/`:

- **CI** (`ci.yml`), on every push and on pull requests to `main`: lint, unit tests with coverage, database tests with a MongoDB of its own, build, and
  `npm audit` of what is on the site. It uses no secrets.
- **CodeQL** (`codeql.yml`), on `main`, on pull requests to it, and weekly.
- **Lint:** `npm run lint` is ESLint with the rules of Next.js, and fails on warnings too.
- **Actions** are pinned to a commit. Look for newer ones in the [monthly run](#keep-the-packages-up-to-date).

The ruleset on `main` since 2027-01-01: changes only come in by pull request, with these checks and CodeQL's results, and it can't be deleted or force-pushed. A new job in CI must be
added to it. Code quality results come from another GitHub product: leave that off.

### 4. Test against a real MongoDB

- **Database tests** with a local MongoDB (a service in GitHub Actions, [task 3](#3-add-ci-and-lint)): call the real actions and pages' queries. Start with who may change what,
  search, and deleting a property that has messages.
- **One browser test** with a made-up session: add a property, edit it, find it with search, message it as someone else, delete it.
- **Never run tests against a hosted database.** Read the address from `TEST_MONGO_URI`, never `MONGO_URI`, and refuse to start if it isn't local: `jest.db.env.js` does this.

| Priority | Functionality | Tested now | To add |
|---|---|---|---|
| 1 | Who may do what | The table of task 2, with a real database | |
| 2 | Adding and editing a property | The form and the action apart, and what's saved | Both together |
| 2 | Messages | The expected path | A deleted property or sender |
| 3 | Search and pages | The results, with a real database | Odd input |

### 5. Fix the functionality issues

Found 2026-12-24. "Seen" means it was reproduced in a running copy with a local MongoDB. "Read" means it was found in the code and still needs
reproducing.

| ID | Problem | How it was found | Fix |
|---|---|---|---|
| F-01 | Saving the edit form **erases the contact name**, even when nothing was changed: the field is called `seller_info.name.`, with a dot too many | Seen | Remove the dot in `PropertyEditForm.jsx`. Test the form with the action |
| F-02 | Adding a property fails when its pictures are more than 1 MB together, as most photos are. The error page shows, and everything typed is lost | Seen with 1.5 MB | Upload from the browser straight to Cloudinary, with a signature from the server. Raising `serverActions.bodySizeLimit` helps only up to Vercel's own limit |
| F-03 | After a property is deleted, the owner's **Messages page doesn't open** if there was a message about it | Seen | Show "Deleted property", and decide what happens to its messages ([decision 3](#decisions-for-the-maintainer)) |
| F-04 | Searching for the type "Cabin or Cottage" finds nothing: it's saved as `CabinOrCottage`, and searched as `Cabin Or Cottage`. "Loft" can be searched for, but not chosen for a property | Seen; Loft read | One list of types for the three forms |
| F-05 | Searching for text with `(`, `[`, `*` or `+` can show the error page. With `&` or `#`, the rest of the text is lost | Seen for `(` and `&` | Escape the text before it's used as a pattern, and use `encodeURIComponent` in the form |
| F-06 | A property id or page number that isn't valid shows the error page | Seen for `/properties/abc` and `page=0` | 404, and page 1 |
| F-07 | The form says "up to 4 images", but takes any number | Read | Check it in the form and the action |
| F-08 | When the database can't be reached, the error is only logged. Each page then waits 10 seconds before it fails | Seen while building | Let `connectDB` throw, and set `serverSelectionTimeoutMS` |
| F-09 | The site can't be built without the database, because the home page is made then | Seen | **Fixed:** the home page, and the pages that need someone signed in, are made for each request |
| F-10 | On a phone, "Login or Register" in the ☰ menu did nothing, so nobody could sign in from there | Reported by the maintainer 2026-12-31, on the live site | **Fixed** in [#8](https://github.com/jstoops/next-property/pull/8): it does the same as the button on a wide screen |
| F-11 | The map never shows: every property says "No location data found". Google refuses the lookups, as the project has no billing | Reported by the maintainer 2026-12-31, and seen on the live site | **Fixed** in [#9](https://github.com/jstoops/next-property/pull/9): Mapbox finds the address, and the page says whether it's the address or the map that is the problem ([DD-13](architecture.md#design-decision-log)) |
| F-12 | A message doesn't show the name of who sent it, though the form asks for it | Read | Show it on the card, and send it to the page |
| F-13 | Sharing by email with web mail, such as Gmail, replaces the property's page. The email has the address twice | Reported by the maintainer 2027-01-02 on the live site, and seen in a browser | **Fixed** in [#13](https://github.com/jstoops/next-property/pull/13): a link that opens a new tab |

### 6. Do the UAT script once

[uat-script.md](uat-script.md) was written from the code and hasn't been tried. Do it on a QA site (see the
[runbook](runbook.md#environments)), and correct any step that isn't clear.

### 7. Clean up

- Remove `console.log` from `bookmarkProperty.js`, `messages/page.jsx` and `config/database.js`.
- `messages/page.jsx` doesn't wait for `connectDB()`. It works only because Mongoose waits by itself.
- Pages read `params` and `searchParams` without `await`. That works in Next.js 15, and stops working in 16.
- `_theme_files`, `properties.json` and `properties2.json` aren't used by the site. Keep them elsewhere, or say what they're for.
- Add `.env.example`, with an exception in `.gitignore`. The settings are in the [runbook](runbook.md#settings).
- Rename the package: it's `property-pulse-nextjs`, and the repository `next-property`.

### 8. Tidy the original implementation plan

[implementation-plan.md](implementation-plan.md) is the maintainer's notes from building the site: 776 lines that mix build steps, code, general Next.js
lessons and a few reasons. One pull request, in this order, so that no reason is lost when the steps are shortened:

1. **Move the reasons out.** Read all of it for why something was chosen or needed, and use that to add to the other two documents:

   | Section of the notes | What is there | Could add to |
   |---|---|---|
   | What is Next.js?, Server vs. Client Components, Server Actions | Fast first load and SEO, secrets kept on the server, less JavaScript in the browser | DD-01 |
   | API Routes | For use from outside the site, like a mobile app | DD-02 |
   | What is Next Auth?, Next Auth & Provider Setup | Open source, no passwords, safe defaults, other providers can be added. The Google account is asked for each time | DD-04, FR-10 |
   | Maps | The map needs a latitude and longitude. Keys are limited to the site's address | DD-06, NFR-08 |
   | Next Auth & Provider Setup (`AuthProvider`) | A client component of its own, so that the layout stays a server component | a new decision |
   | Property & User Models, Serialize Lean Documents | `.lean()` for speed, so results are converted before they go to a client component | a new decision |
   | Protecting Routes, Global Context | Middleware for chosen pages; React's context, with Redux named as the alternative | new decisions |
   | Custom Not Found & Loading Pages | A label on the spinner for screen readers | NFR-24 |

   - **Only what the notes say.** A general advantage of a tool isn't always why it was chosen: write "from the build notes" with it, and leave
     "Not recorded" where they give no reason, as for MongoDB (DD-03) and Cloudinary (DD-05).
   - **Check it against the code first.** The notes are from the start of 2025, and are wrong in places. For example, they say `strictQuery` limits what is
     *saved*, but it's about the fields in a *query*.
   - **Requirements say what the site must do,** not how it's built. Keep the IDs, and give new rows the next number.
2. **Make the steps concise.** Say in a few lines for each section what was built and in which files, and link to the code instead of copying it. Leave out
   editor shortcuts, snippets, clicks in other sites and general lessons, but keep the reference links. Setup or deployment steps that are still needed go to
   the [runbook](runbook.md), if they aren't there yet.
3. **Fix the Markdown.** One `#` title, and `##` headings with a space after the `#`: now none of them show as headings. Real lists with the right numbers,
   code blocks with a language, `code` for file names and tags, links with a text, and the typing mistakes.
4. **Say what it is** at the top: a record of how the site was first built, not instructions for today. Link to it from the
   [architecture](architecture.md), as nothing links to it now.

**Done when** it shows correctly on GitHub, every link works, each reason is in the specification or the decision log, and nothing in it is a secret or
describes a weakness that isn't fixed.

## Security review before any release

Review all the code before the next release, and for later ones what changed since. Check it against the latest edition of each:

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [Next.js: data security](https://nextjs.org/docs/app/guides/data-security), above all what it says about server actions: each is a public address,
  whichever page uses it

Look hardest at server actions, who can see or change which records, what is sent to the browser, messages and uploads.

**Record the result** in [security-review.md](security-review.md). Critical and high findings block the release. Give each of the others a decision: fix it by
a date, or accept it and say why. Fix each with a test that fails without the fix.

## Regular maintenance

### Keep the packages up to date

**Monthly, and before each release.** Each run is its own pull request.

- **Security patches:** `npm audit`, and GitHub's Dependabot alerts.
- **Pinned versions:** `overrides` in `package.json` pins `postcss` (Next.js asks for an older one). A pin also blocks later fixes, so check each one every
  time, and remove those no longer needed.
- **GitHub Actions:** the versions in `.github/workflows/`. Each is a commit, with its version in a comment.
- **Versions:** `npm outdated`. Take minor and patch updates. Give each new major version its own pull request.
- **Afterwards:** tests **and the build**, and the UAT steps for the service that the package talks to.

Behind by a major version on 2026-12-31:

| Package | Now → latest | Note |
|---|---|---|
| `next` | 15.5 → 16.5 | 15.5 still gets fixes. First `await` all `params` and `searchParams` |
| `eslint` | 9 → 10 | With Next.js 16: its rules for 15 need 9 |
| `react-share`, `react-spinners`, `@testing-library/jest-dom` | see `npm outdated` | One at a time |

`next-auth` 4 is still npm's `latest`. Version 5 has been a beta for a long time: wait.

### Check the database's indexes

**Every few months, and whenever a change adds a query.** Only `User.email` has one. The queries would use: `Property` by `owner`, by `is_featured` and by
`createdAt`; and `Message` by `recipient`, `read` and `createdAt`. Search looks for text in the middle of a field, which an ordinary index can't help
with: with many properties, move to MongoDB's text search. Check with `explain('executionStats')`: `COLLSCAN` means that no index was used.

### Check use of the outside services

**Monthly:** Cloudinary's storage, Mapbox's map loads and address lookups, against what is free. See the
[runbook](runbook.md#check-use-of-the-outside-services).

## Decisions for the maintainer

When one is decided, move the answer to the document it belongs to.

| # | Decision | Suggested | Needed for |
|---|---|---|---|
| 1 | Is the site on Vercel QA or production? | QA until the security fixes are in, like prostore | the [runbook](runbook.md#environments) |
| 2 | Is this a product, or a portfolio project? | If only a portfolio: sample properties, and sign-in only for people you invite | how much of this plan to do |
| 3 | When a property is deleted, what happens to messages about it? | Keep them, marked "Deleted property" | F-03 |
| 5 | Who checks listings and messages, and how does someone report one? | An email address in the footer | a release |
| 6 | Are the problem and business requirements in the [specification](specification.md) right? They were worked out from the code | | the specification |
| 7 | How long are accounts and messages kept, and how does someone get or delete theirs? | | a release |
