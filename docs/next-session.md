# Next session

Where the work on Property Pulse stopped, what to do next, and what is still to be answered. Last updated 2026-12-24.

This page is short on purpose, and is **rewritten at the end of every session**. How to work on the code is in
[session-handoff.md](session-handoff.md), and the details of each task in the [maintenance plan](maintenance-plan.md).

**The repository is public.** Never describe a weakness here that isn't fixed. Those are in the maintainer's private
`security-advisory` repository, in `next-property/findings.md`.

## Start a session

Give the new session access to both repositories, `next-property` and `security-advisory`, and paste:

> Read `docs/next-session.md` and `docs/session-handoff.md` in `next-property`, and `README.md` and `next-property/findings.md` in the private
> `security-advisory` repository. Tell me which open questions block the first step, then start on it. Make one pull request for
> each area, and never describe an unfixed weakness in the public repository.

## Where it stopped

- These documents were written, from a review of the code. No code has changed since.
- 124 unit tests pass with 100% coverage, but nothing is tested with a real database. The build works when it can reach one.
- Vercel deploys every push: a preview for a branch, and the site itself for `main`. **So merging is releasing.** Previews worked on
  2026-12-24.
- There is no CI, and lint isn't set up.
- The main functions were tried in a local copy. Google, Cloudinary and the map weren't.
- The [UAT script](uat-script.md) has never been done.

## Next steps

In this order, one pull request each:

1. **[Packages](maintenance-plan.md#1-update-the-packages-and-check-what-is-live):** patch versions first. It needs no answers first.
2. **Who may do what,** the first area of the [security fixes](maintenance-plan.md#2-security-review-and-fixes), with [database tests](maintenance-plan.md#4-test-against-a-real-mongodb).
3. **[CI and lint](maintenance-plan.md#3-add-ci-and-lint),** with F-09, so that the build needs no database.
4. **Private data, messages, input and uploads,** the rest of the security fixes, with F-02 and F-05 to F-07.
5. **[The other functionality issues](maintenance-plan.md#5-fix-the-functionality-issues):** F-01 first, which is one character, and F-03.
6. **Do the UAT script** on the version that is live after that.

## Open questions

For the maintainer. Write the answer in the document it belongs to, and remove the row here.

| # | Question | Suggested | Blocks |
|---|---|---|---|
| 1 | Is the newest commit of `main` live in Vercel? Check after each merge |  | step 6, and the release notes |
| 2 | Is the site on Vercel QA or production? The documents say QA | QA, until the security fixes are in | releasing |
| 3 | Is this a product, or a portfolio project? | If only a portfolio: sample properties, and sign-in only for people you invite | how much of the plan to do |
| 4 | Keep the two example API routes? Nothing uses them | Remove them | step 4 |
| 5 | What happens to messages about a deleted property? | Keep them, marked "Deleted property" | F-03, in step 5 |

The other, less urgent ones are in the plan's [decisions](maintenance-plan.md#decisions-for-the-maintainer).

## Only the maintainer can do these

- The "Do now" list at the top of the private findings.
- The [settings checklist](security-review.md#4-settings-outside-the-code): Vercel, MongoDB, Google Cloud, Cloudinary, Mapbox and GitHub.
- Later, a ruleset on `main` that requires CI.

## Before ending a session

- Update the state of each task in the [maintenance plan](maintenance-plan.md#next-steps), and the
  [release notes](release-notes.md) for what was merged.
- Update the state of each finding in the private repository.
- Rewrite this page: where it stopped, the next steps, and the questions still open.
