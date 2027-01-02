# Security review

The record of each security review of Property Pulse: what was checked, when, on which commit, by whom, and what was fixed, so that the
next review can repeat it. What a review covers is in
[Security review before any release](maintenance-plan.md#security-review-before-any-release) in the maintenance plan.

**The repository is public.** Never write passwords, keys, database addresses or account emails here. A weakness that
isn't fixed yet goes in the maintainer's private security repository, never here, in a commit or in a pull request. List it here once it's fixed.

## Reviews

| Started | Finished | Commit | Reviewer | Scope | Result |
|---|---|---|---|---|---|
| 2026-12-24 | | `8d72bc6` | a Claude Code session, for jstoops | first review: code, packages and secrets | in progress |

## First review

| Part | Status |
|---|---|
| [1. The code](#1-the-code) | read 2026-12-24; findings given to the maintainer privately; fixes in progress |
| [2. Packages and versions](#2-packages-and-versions) | checked 2026-12-24; updated 2026-12-31 |
| [3. Secrets](#3-secrets) | history searched 2026-12-24: none found |
| [4. Settings outside the code](#4-settings-outside-the-code) | to do: jstoops |
| [5. Decisions](#5-decisions) | to do: jstoops |

### 1. The code

All the server actions, routes, pages, middleware, sign-in and models were read, and most of them were tried in a throwaway copy with a local MongoDB and made-up
sessions. The hosted site wasn't touched.

What the review covered, and what each fix must prove, is the table in [task 2 of the plan](maintenance-plan.md#2-security-review-and-fixes).

**Findings fixed.** Add each here with its pull request once it's merged and deployed.

| Fixed | What the site does now | Severity | Deployed |
|---|---|---|---|
| [#7](https://github.com/jstoops/next-property/pull/7) | A property can only be changed by its owner, with the check and the change in one step | High | 2026-12-31 |
| [#6](https://github.com/jstoops/next-property/pull/6), [#10](https://github.com/jstoops/next-property/pull/10) | The packages on the site have no known weaknesses, by `npm audit --omit=dev` | High | 2027-01-01 |
| [#12](https://github.com/jstoops/next-property/pull/12) | Pages send the browser only the data that they use. The example API routes are gone | High | 2027-01-02 |
| [#7](https://github.com/jstoops/next-property/pull/7) | The edit page only opens for the property's owner | Medium | 2026-12-31 |
| [#7](https://github.com/jstoops/next-property/pull/7) | Actions only take ids as text | Low | 2026-12-31 |

### 2. Packages and versions

`npm audit --omit=dev` is clean on 2026-12-31, after the updates of that day ([task 1 of the plan](maintenance-plan.md#1-update-the-packages-and-check-what-is-live)). What `npm audit` still
lists comes with Jest, and isn't on the site. Fixed before this review: the
advisories open on 2026-10-07 ([#2](https://github.com/jstoops/next-property/pull/2)).

### 3. Secrets

**The Git history has no secrets that the search below could find.** All 31 commits on `main` were searched on 2026-12-24.
No `.env` file was ever committed. The values in `jest.env.js` are made up. `_theme_files/property.html` has a public Mapbox token that came with the design and isn't the
maintainer's.

**To repeat it:**

```bash
# Files like .env ever committed
git log --all --format='%h %ad' --date=short --name-status -- '.env' '*.env' '.env.*'

# Lines ever added that look like secrets
git log --all -p --format='COMMIT %h' \
  -G'(sk_live|sk_test|sk-[A-Za-z0-9]|whsec_|mongodb(\+srv)?://|GOCSPX|AIza|SECRET *=|TOKEN *=)' \
  -- . ':!package-lock.json' \
  | grep -E '^COMMIT|^\+.*(sk_live|sk_test|sk-[A-Za-z0-9]|whsec_|mongodb(\+srv)?://|GOCSPX|AIza|SECRET *=|TOKEN *=)'
```

Run it on your own computer, and don't paste the output anywhere public.

### 4. Settings outside the code

Only the maintainer can see most of these. Tick each one that matches, and add a note.

**Vercel:**

- [ ] **The live deployment** is the newest approved commit.
- [ ] **People:** two-factor authentication on, and only those who need it in the team.
- [ ] **Settings** match the runbook's [Settings](runbook.md#settings). Each secret is marked sensitive, and previews don't have production's.
- [ ] **Previews:** deployment protection is on, so previews aren't public.
- [ ] **Old deployments** that are still reachable are deleted.
- [ ] **Logs** show no names, emails, keys or database addresses.

**MongoDB:**

- [ ] **People:** only those who need it, with two-factor authentication.
- [ ] **The site's user** can only read and write its own database. One database and user per environment.
- [ ] **Network access:** as narrow as Vercel allows.
- [ ] **Backups:** how far back it can be restored, and one restore tried.

**Google Cloud:**

- [ ] **OAuth client:** only this site's redirect addresses.
- [ ] **The old geocoding key** is deleted: the site no longer uses it. It's in the pages of older deployments.

**Cloudinary and Mapbox:**

- [ ] **People:** two-factor authentication on.
- [ ] **Mapbox token:** limited to this site's address. The site uses it for the map and to find addresses.
- [ ] **Cloudinary:** uploads without a signature are off.

**GitHub:**

- [ ] **Account:** two-factor authentication on, and unused tokens, keys and apps removed.
- [x] **A ruleset for `main`:** blocks force pushes and deletion, and requires a pull request, CI and CodeQL. Done 2027-01-01.
- [ ] **Secret scanning and push protection:** on.
- [ ] **Dependabot alerts:** on, and looked at.
- [x] **Code scanning:** CodeQL, on pull requests, `main` and weekly.
- [ ] **Actions:** read-only token by default.

### 5. Decisions

One line for each finding or setting that is accepted, or fixed later, with why.

| Item | Decision | Why | By | Date |
|---|---|---|---|---|
| | | | | |

The review is finished when every part is done and nothing critical or high is open. Then add the date and commit to the
[Reviews](#reviews) table.
