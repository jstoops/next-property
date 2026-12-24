# Session handoff

Practical notes for picking up the work in [maintenance-plan.md](maintenance-plan.md) in a new session. Read the plan first. Releasing, tasks and common problems are in
[runbook.md](runbook.md).

**What to do next, and the open questions,** are in [next-session.md](next-session.md).

## Where things stand (2026-12-24)

The site has unit tests (#1) and updated packages (#2). The code was reviewed and these documents written. There is no CI and no lint.

**Start here:** [task 1](maintenance-plan.md#1-update-the-packages-and-check-what-is-live), then the security fixes.

**The security findings aren't in this repository.** They're in the maintainer's private security repository.

**Only the maintainer can do these:**

- Compare what is live in Vercel with `main` ([task 1](maintenance-plan.md#1-update-the-packages-and-check-what-is-live)).
- Go through [the settings](security-review.md#4-settings-outside-the-code).
- Answer the [decisions](maintenance-plan.md#decisions-for-the-maintainer), first 1 and 2.

## Workflow

The same as the maintainer's other sites:

- **One area per pull request,** on its own branch from the latest `main`. Open one only when asked. The maintainer reviews
  and merges.
- **Pull requests say** what changed, the bugs found, how the tests were checked against the old code, and changes in
  behaviour.
- **Update with the change:** the [specification](specification.md) when the site does something new, the
  [decision log](architecture.md#design-decision-log) for a design decision, and the [release notes](release-notes.md) once the
  pull request has a number.
- **The repository is public.** Never commit keys or database addresses, or describe a weakness that isn't fixed.

## Commands

```bash
npm ci
npm run dev               # port 3000; needs .env with a MongoDB
npm test                  # all unit tests
npm test -- messages      # files whose name has "messages"
npm run test:coverage     # fails under 100%
npm run build             # needs MONGO_URI, and the database running
```

`npm run lint` doesn't work until [task 3](maintenance-plan.md#3-add-ci-and-lint).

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
- **Every new line needs a test,** or `test:coverage` fails.

## Gotchas

- **Every function exported from a `'use server'` file is a public address.** Its arguments can be anything, not only what the page sends. Check their type first.
- **`redirect()` works by throwing.** Don't put it inside a `try`.
- **`findByIdAndUpdate` doesn't check the model's rules** unless `runValidators` is set.
- **A linked record can be gone.** `populate` then gives `null`, as with a message about a deleted property.
- **`convertToSerializeableObject` only handles the first level,** and changes the object it's given.
- **The home page is made when the site is built,** and again when an action calls `revalidatePath('/', 'layout')`. A change made in the database doesn't show by itself.
- **`next.config.mjs` only allows pictures from Google and Cloudinary.**
