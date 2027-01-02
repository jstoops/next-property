# Release notes

What changed in Property Pulse, newest first, one entry per merged pull request. Pull requests that only changed documentation aren't listed. The
[maintenance plan](maintenance-plan.md) has what's next.

**Adding to them:** when a pull request is merged, add its entries under "Unreleased", in the section that fits, with a link to it. When a release goes to
production, rename "Unreleased" to its version, date and commit, and start a new "Unreleased" above it.

## Unreleased

Merged 2026-10-07: [#1](https://github.com/jstoops/next-property/pull/1) and [#2](https://github.com/jstoops/next-property/pull/2). After that: [#6](https://github.com/jstoops/next-property/pull/6), [#7](https://github.com/jstoops/next-property/pull/7), [#8](https://github.com/jstoops/next-property/pull/8), [#9](https://github.com/jstoops/next-property/pull/9), [#10](https://github.com/jstoops/next-property/pull/10), [#11](https://github.com/jstoops/next-property/pull/11), [#12](https://github.com/jstoops/next-property/pull/12), [#13](https://github.com/jstoops/next-property/pull/13) and [#14](https://github.com/jstoops/next-property/pull/14).

### Before deploying

- **Node.js 24:** Vercel should switch to it by itself, from `engines` in `package.json`. Check in the deployment that it did. ([#6](https://github.com/jstoops/next-property/pull/6))
- **After deploying,** remove `NEXT_PUBLIC_GOOGLE_GEOCODING_API_KEY` from Vercel, and delete that key in Google Cloud. The site no longer uses it. ([#9](https://github.com/jstoops/next-property/pull/9))

### Security

- **Messages** go to the owner of the property. Each field is checked and has a limit, and a person can send 10 an hour. ([#14](https://github.com/jstoops/next-property/pull/14))
- **Private data:** each page sends the browser only the data that it uses, and a test lists it for every page. ([#12](https://github.com/jstoops/next-property/pull/12))
- **Removed:** the example API routes `/api/properties` and `/api/properties/[id]`, which nothing used. ([#12](https://github.com/jstoops/next-property/pull/12))
- **Mongoose 8 → 9,** with the MongoDB driver 6.22 → 7.10. `npm audit` is now clean for the live site. ([#10](https://github.com/jstoops/next-property/pull/10))
- **Who may do what:** every action and every page that needs someone signed in checks for itself who is asking and what is theirs. Actions only take ids
  as text, and a property is changed only together with the check of its owner. ([#7](https://github.com/jstoops/next-property/pull/7))
- **Packages:** all minor and patch updates, including Next.js 15.5.27 → 15.5.31, Mongoose 8.24.5 → 8.24.15 and the MongoDB driver 6.20 → 6.22. The pins for
  `@babel/runtime` and `js-yaml` are gone, as they were holding back fixes. ([#6](https://github.com/jstoops/next-property/pull/6))
- **Packages:** the `npm audit` findings of that day fixed, including Next.js 15.1.4 → 15.5.27, NextAuth 4.24.11 → 4.24.15 and Mongoose 8.9.4 → 8.24.5.
  `overrides` pins nested packages. ([#2](https://github.com/jstoops/next-property/pull/2))

### Added

- **CI** on every push: lint, unit tests, database tests, build and a package audit. **CodeQL** on pull requests, `main` and weekly. ([#11](https://github.com/jstoops/next-property/pull/11))
- **Lint:** `npm run lint` is ESLint with the rules of Next.js, and what it found is fixed. ([#11](https://github.com/jstoops/next-property/pull/11))
- **More database tests:** what is saved, search, lists, messages and accounts. ([#10](https://github.com/jstoops/next-property/pull/10))
- **Database tests** of who may do what, for every action, page and route: `npm run test:db`. ([#7](https://github.com/jstoops/next-property/pull/7))
- **Unit tests** for the pages, components, actions, API routes and models, with a minimum coverage of 100%.
  ([#1](https://github.com/jstoops/next-property/pull/1))

### Fixed

- **Messages** opens when a property with messages was deleted, and shows "Deleted property". ([#14](https://github.com/jstoops/next-property/pull/14))
- **A message shows who sent it,** and keeps its line breaks. ([#14](https://github.com/jstoops/next-property/pull/14))
- **The contact form** keeps what was typed when something is wrong. ([#14](https://github.com/jstoops/next-property/pull/14))
- **Sharing by email** opens in a new tab, so web mail such as Gmail no longer replaces the property's page. The email has the property's address once, not twice. ([#13](https://github.com/jstoops/next-property/pull/13))
- **The map** on a property's page shows again. Mapbox now finds the address, instead of Google. ([#9](https://github.com/jstoops/next-property/pull/9))
- **When there is no map,** the page says whether the address wasn't found or the map isn't available. ([#9](https://github.com/jstoops/next-property/pull/9))
- **Signing in on a phone:** "Login or Register" in the menu did nothing. ([#8](https://github.com/jstoops/next-property/pull/8))
- **A property that doesn't exist** shows "Property Not Found" on its page and its edit page, instead of an error.
  ([#1](https://github.com/jstoops/next-property/pull/1))
- **Editing a property** no longer loses its nightly rate. ([#1](https://github.com/jstoops/next-property/pull/1))

### Changed

- **A message needs a text.** It could be empty before. ([#14](https://github.com/jstoops/next-property/pull/14))
- **The home page** is made for each visit, so a change in the database shows at once. Building the site needs no settings or database any more. ([#11](https://github.com/jstoops/next-property/pull/11))
- **Only addresses in the US** are looked up, and a pin only shows when the address really matches. ([#9](https://github.com/jstoops/next-property/pull/9))
- **The edit page** asks visitors to sign in, and only opens for the property's owner. ([#7](https://github.com/jstoops/next-property/pull/7))
- **After signing in,** people return to the page they asked for. ([#7](https://github.com/jstoops/next-property/pull/7))
- **Node.js 24** is the version to use, set in `package.json`. ([#6](https://github.com/jstoops/next-property/pull/6))
- **Tailwind CSS 4, Jest 30, react-map-gl 8** and other new major versions. ([#2](https://github.com/jstoops/next-property/pull/2))

## First version

Built 2025-01-09 to 2025-03-26, before changes went through pull requests.

- **Finding:** home page with featured and newest properties, all properties in pages, search, picture gallery, map, sharing
- **Accounts:** sign-in with Google, profile with the person's own properties, saved properties
- **Managing:** add with pictures, edit and delete
- **Messages:** to the owner, with the number of unread ones
