# Release notes

What changed in Property Pulse, newest first, one entry per merged pull request. Pull requests that only changed documentation aren't listed. The
[maintenance plan](maintenance-plan.md) has what's next.

**Adding to them:** when a pull request is merged, add its entries under "Unreleased", in the section that fits, with a link to it. When a release goes to
production, rename "Unreleased" to its version, date and commit, and start a new "Unreleased" above it.

## Unreleased

Merged 2026-10-07: [#1](https://github.com/jstoops/next-property/pull/1) and [#2](https://github.com/jstoops/next-property/pull/2). After that: [#6](https://github.com/jstoops/next-property/pull/6).

### Before deploying

- **Node.js 24:** Vercel should switch to it by itself, from `engines` in `package.json`. Check in the deployment that it did. ([#6](https://github.com/jstoops/next-property/pull/6))

### Security

- **Packages:** all minor and patch updates, including Next.js 15.5.27 → 15.5.31, Mongoose 8.24.5 → 8.24.15 and the MongoDB driver 6.20 → 6.22. The pins for
  `@babel/runtime` and `js-yaml` are gone, as they were holding back fixes. ([#6](https://github.com/jstoops/next-property/pull/6))
- **Packages:** the `npm audit` findings of that day fixed, including Next.js 15.1.4 → 15.5.27, NextAuth 4.24.11 → 4.24.15 and Mongoose 8.9.4 → 8.24.5.
  `overrides` pins nested packages. ([#2](https://github.com/jstoops/next-property/pull/2))

### Added

- **Unit tests** for the pages, components, actions, API routes and models, with a minimum coverage of 100%.
  ([#1](https://github.com/jstoops/next-property/pull/1))

### Fixed

- **A property that doesn't exist** shows "Property Not Found" on its page and its edit page, instead of an error.
  ([#1](https://github.com/jstoops/next-property/pull/1))
- **Editing a property** no longer loses its nightly rate. ([#1](https://github.com/jstoops/next-property/pull/1))

### Changed

- **Node.js 24** is the version to use, set in `package.json`. ([#6](https://github.com/jstoops/next-property/pull/6))
- **Tailwind CSS 4, Jest 30, react-map-gl 8** and other new major versions. ([#2](https://github.com/jstoops/next-property/pull/2))

## First version

Built 2025-01-09 to 2025-03-26, before changes went through pull requests.

- **Finding:** home page with featured and newest properties, all properties in pages, search, picture gallery, map, sharing
- **Accounts:** sign-in with Google, profile with the person's own properties, saved properties
- **Managing:** add with pictures, edit and delete
- **Messages:** to the owner, with the number of unread ones
