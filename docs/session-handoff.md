# Session handoff

Where the work on Property Pulse stopped, what to do next, and how to work on the code. The details of each task are in the
[maintenance plan](maintenance-plan.md). Releasing, tasks and common problems are in the [runbook](runbook.md).

**At the end of every session,** rewrite the part up to [Workflow](#workflow), and update the rest where it changed: see
[Before ending a session](#before-ending-a-session).

**The repository is public.** Never describe a weakness here that isn't fixed. Those are in the maintainer's private
`security-advisory` repository, in `next-property/findings.md`.

## Start a session

Give the new session access to both repositories, `next-property` and `security-advisory`, and paste:

> Read `docs/session-handoff.md` and `docs/maintenance-plan.md` in `next-property`, and `README.md` and `next-property/findings.md` in the private
> `security-advisory` repository. Tell me which open decisions block the first step, then start on it. Make one pull request for
> each area, and never describe an unfixed weakness in the public repository.

## Where it stopped

Last updated 2027-01-02.

- The site has unit tests (#1) and updated packages (#2). Then came the documents: these were written from a review of the code (#3), the
  original build notes were added (#4), and tidying those was planned (#5).
- In #6: `next-session.md` was merged into this page, and the packages were updated, with Node.js 24.
  The built site was tried in a browser with a local MongoDB: pages, search, saving, messages, editing and deleting work.
- **Who may do what** is fixed and tested with a real database, in #7.
- **Signing in from the phone menu** is fixed in #8.
- **On the live site, the maintainer tried** signing in, adding a property with a photo and editing it on 2026-12-31: they work. The map didn't: Mapbox now finds
  the address too, instead of Google (#9). The maintainer checked that on the live site: it works.
- **Mongoose 9** and more database tests came with #10. `npm audit` is clean for the live site.
- **Private data:** pages send the browser only what it uses, and the example API routes are gone, in #12. The maintainer checked it on the live site: it works.
- **Sharing by email** opens in a new tab, in #13. The maintainer checked it, also on a phone: it works.
- **Messages** go to the property's owner, are checked and limited, and stay when the property is deleted, in #14.
- 177 unit tests pass with 100% coverage, and 134 database tests. The build needs no settings or database.
- Vercel deploys every push: a preview for a branch, and the site itself for `main`. **So merging is releasing.** Previews worked on
  2026-12-24.
- **CI, CodeQL and lint** came with #11. `main` only takes pull requests that pass them.
- The [UAT script](uat-script.md) has never been done.

## What to do next

1. **Merge messages** (#14), if that isn't done, and try it on the live site with two accounts.
2. **[Input](maintenance-plan.md#2-security-review-and-fixes),** the next area of the security fixes, with F-05 and F-06.

What comes after is in the plan's [order of work](maintenance-plan.md#order-of-work).

**Only the maintainer can do these:**

- The "Do now" list at the top of the private findings.
- Check that the newest commit of `main` is live in Vercel, after each merge.
- Go through [the settings](security-review.md#4-settings-outside-the-code): Vercel, MongoDB, Google Cloud, Cloudinary, Mapbox and GitHub.
- Limit the Mapbox token to the site's address. Remove the Google geocoding key from Vercel and Google Cloud.
- Answer the [decisions](maintenance-plan.md#decisions-for-the-maintainer), first 1 and 2.

## Workflow

The same as the maintainer's other sites:

- **One area per pull request,** on its own branch from the latest `main`. Open it, with its release notes entry, when the work is ready. The maintainer reviews
  and merges.
- **Pull requests say** what changed, the bugs found, how the tests were checked against the old code, and changes in
  behaviour.
- **Update with the change:** the [specification](specification.md) when the site does something new, the
  [decision log](architecture.md#design-decision-log) for a design decision, and the [release notes](release-notes.md) once the
  pull request has a number.
- **The repository is public.** Never commit keys or database addresses, or describe a weakness that isn't fixed.

## Commands

Use Node.js 24, as `engines` in `package.json` says.

```bash
npm ci
npm run dev               # port 3000; needs .env with a MongoDB
npm test                  # all unit tests
npm test -- messages      # files whose name has "messages"
npm run test:coverage     # fails under 100%
npm run test:db           # needs TEST_MONGO_URI, e.g. mongodb://127.0.0.1:27017
npm run lint              # fails on warnings too
npm run build             # needs no settings or database
```

## In a cloud session

- **The hosted database can't be reached,** and its address must never be pasted into the chat. Google, Cloudinary and Mapbox may be blocked.
- **To run the real site,** use a **throwaway copy** with a local MongoDB (the `mongodb` package of conda-forge works), and a made-up session: `encode` from `next-auth/jwt` with
  `{ token: { email }, secret }`, sent as the cookie `next-auth.session-token`. The email must be in `users`. This is how the "Seen" problems in the plan were reproduced.
- **To call a server action without its page,** POST to a page that uses it, with its id from `.next/server/server-reference-manifest.json` in the `Next-Action` header.

## How the tests work

- They're in `__tests__/`, in folders like the code's, and have shared data in `__tests__/fixtures.js`.
- **Everything outside is replaced,** in `jest.mocks.js` and in each file: Mongoose's models, NextAuth, `next/navigation`, `next/cache`, Cloudinary and the map. A test shows that a
  query was *asked for*, not that it works.
- `jest.env.js` sets made-up settings.
- **The database tests are apart,** in `__tests__/db/*.db.js` with `jest.db.config.js`. They use the real actions, pages and models. Only the session cookie, `next/*`,
  Cloudinary and two browser components are replaced. They only accept a MongoDB on the same computer, and make and drop a database of their own. To start one with
  Docker: `docker run --rm -p 27017:27017 mongo`.
- **`test:db` starts Node.js with `--experimental-vm-modules`.** Without it the MongoDB driver can't connect from Jest: "Missing required sub-document 'driver'", or a
  timeout in every test. The site itself isn't affected.
- **A client component that gets a new field** needs it in the page, and in the list of `__tests__/db/what-the-browser-gets.db.js`.
- **A new action, page or route needs a rule** in `who-may-do-what.db.js`, or that test fails.
- **Every new line needs a test,** or `test:coverage` fails.

## Gotchas

- **Every function exported from a `'use server'` file is a public address.** Its arguments can be anything, not only what the page sends. Check their type first: `isId` for an id.
- **A page that needs someone signed in** calls `requireSessionUser`, and is in the list in `middleware.js`.
- **`redirect()` works by throwing.** Don't put it inside a `try`.
- **`findOneAndUpdate` doesn't check the model's rules** unless `runValidators` is set.
- **A linked record can be gone.** `populate` then gives `null`, as with a message about a deleted property.
- **`convertToSerializeableObject` only handles the first level,** and changes the object it's given.
- **A page that reads the database and has no `[id]` or `searchParams`** needs `export const dynamic = 'force-dynamic'`. Otherwise Next.js makes it during the build, where there
  is no database.
- **`next.config.mjs` only allows pictures from Google and Cloudinary.**

## Before ending a session

- Update the state of each task in the [maintenance plan](maintenance-plan.md#next-steps), and the
  [release notes](release-notes.md) for what was merged.
- Update the state of each finding in the private repository.
- Put new tasks and decisions in the plan, not here.
- Rewrite the first part of this page: where it stopped, and what to do next.
