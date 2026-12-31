# Runbook

How to run Property Pulse: the settings, releasing, the tasks done by hand, and the common problems. Every run of a task goes in the [log](#log).

The [maintenance plan](maintenance-plan.md) has the work still to do, the [release notes](release-notes.md) what changed, and the
[session handoff](session-handoff.md) where the last session stopped and how to work on the code.

**The repository is public.** Never write passwords, keys, database addresses or account emails here. A weakness that
isn't fixed yet goes in the maintainer's private security repository, never here, in a commit or in a pull request.

This was written from the code on 2026-12-24. Steps marked † depend on settings in Vercel or other services that couldn't be seen: check them the first time, and
correct them here.

## Contents

- [Environments](#environments)
- [Settings](#settings)
- [Releasing](#releasing)
- [Tasks](#tasks)
- [Common problems](#common-problems)
- [Log](#log)

## Environments

| | Site | Database | Other services |
|---|---|---|---|
| Development | your computer, `npm run dev`, port 3000 | a MongoDB of your own | keys of your own, and their own Cloudinary folder or account |
| QA | https://next-property-weld.vercel.app, on Vercel, until [decision 1](maintenance-plan.md#decisions-for-the-maintainer) says otherwise | its own, never production's | its own keys |
| Production | to be confirmed | its own | its own keys |

## Settings

Set in Vercel (Settings, Environment Variables), and in `.env` for development. A name that starts with `NEXT_PUBLIC_` is built into the pages, so anyone can read
it, and changing it needs a new build.

| Setting | What it is | Needed |
|---|---|---|
| `MONGO_URI` | the database, with its password | yes, also to build |
| `NEXTAUTH_SECRET` | encrypts the sessions; anyone who has it can sign in as anyone | yes |
| `NEXTAUTH_URL`, `NEXTAUTH_URL_INTERNAL` | the site's address. Vercel sets it by itself † | in development: `http://localhost:3000` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | sign-in with Google | yes |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | pictures | to add and delete properties |
| `NEXT_PUBLIC_DOMAIN` | the site's address, in shared links | yes |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | the map, and finding an address on it | for the map |

`NEXTAUTH_*` are read by NextAuth, so they don't appear in the code.

**The Mapbox token can be seen by everyone,** so it must be limited to the site's address in Mapbox's dashboard.

## Releasing

**Before:**

1. `npm run test:coverage`, `npm run test:db` and `npm run build` pass, and CI once there is one.
2. **The same commit is on the QA site, and the [UAT script](uat-script.md) is approved for it.** It's the only test of the real database, Google, Cloudinary and the map.
3. The [security review](security-review.md) is done, and nothing critical or high is open.
4. Read "Before deploying" in the [release notes](release-notes.md), if there is one, and do what it says.

**Deploy:** merge to `main`. Vercel builds and deploys it, also after a change of documents alone. Check that it worked: a failed deployment leaves the old version live. The build reads the database, so that must be up.

**After:** in Vercel, the live deployment has the right commit. The home page shows properties, a property's page shows its map, and signing in works. **Log** the release,
and rename "Unreleased" in the release notes.

**To roll back:** in Vercel, Deployments, choose the previous one and Instant Rollback. †

## Tasks

### Set up a new site

1. **MongoDB:** a user that can only read and write this site's database.
2. **Google Cloud:** an OAuth client with the redirect address `https://<site>/api/auth/callback/google`.
3. **Cloudinary** and **Mapbox:** an account and a token.
4. Set all the [settings](#settings), deploy, and do the UAT script.

### Feature a property

**When:** to show it at the top of the home page. In `mongosh`:

```js
db.properties.updateOne({ _id: ObjectId('<id from its address>') }, { $set: { is_featured: true } })
```

The home page shows it after the next change to any property, or a new deployment.

### Remove a listing or a message

**When:** it isn't allowed. Until there is a page for it, in `mongosh`:

```js
db.messages.deleteMany({ property: ObjectId('<id>') })   // first: see F-03
db.properties.deleteOne({ _id: ObjectId('<id>') })
```

Then delete its pictures in Cloudinary, folder `propertypulse`: the property's `images` has their names. Log it.

### Delete an account

When someone asks, and it's really them: delete their properties as above, the messages they sent and got, and their record in `users`. If they sign in again, a new account
is made. Log it, without the email.

### Change a secret

**When:** it may have leaked, or someone who had it has left.

| Secret | Where to make a new one | Effect |
|---|---|---|
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` | everyone is signed out |
| Database password | MongoDB | the site is down until `MONGO_URI` has it |
| `GOOGLE_CLIENT_SECRET` | Google Cloud, Credentials | signing in fails until both match |
| `CLOUDINARY_API_SECRET` | Cloudinary, API Keys | adding and deleting fail until both match |

Set the new value in Vercel, **redeploy**, check the site, then revoke the old one. Log it without the value.

### Check use of the outside services

**When:** monthly. Compare Cloudinary's and Mapbox's usage pages with last month. The map and the address are looked up on every view of a property, so a jump
means many visitors, or that someone else uses the key: see [Settings](#settings).

### Keep the packages up to date, and check the indexes

See [Regular maintenance](maintenance-plan.md#regular-maintenance) in the plan.

## Common problems

| Problem | Cause | Fix |
|---|---|---|
| The build stops at `/` with `buffering timed out after 10000ms` | it can't reach the database (F-09) | set `MONGO_URI`, or let Vercel's addresses in at MongoDB |
| Every page takes 10 seconds and fails | the database can't be reached (F-08). "MongoServerSelectionError" is in the log | MongoDB's status and network access |
| "Something Went Wrong" after Add Property | the pictures are more than 1 MB together (F-02): `Body exceeded 1 MB limit` in the log | smaller pictures, until it's fixed |
| Messages doesn't open for one person | a message about a deleted property (F-03) | delete that message |
| An owner's name is gone from a property | F-01 | until it's fixed, set `seller_info.name` in the database after each edit: the edit form can't save it |
| Google says `redirect_uri_mismatch` | the site's address isn't in the OAuth client | add it |
| "The map isn't available right now" | Mapbox can't be reached, or refuses the token: a wrong limit on addresses, or the free amount is used up. The browser's console says which | Mapbox |
| "We couldn't find this address on the map" | Mapbox isn't sure of the address, or it's outside the US | check the property's street, number, city and state |
| The map is empty | the Mapbox token, or its limit on addresses | Mapbox |

In production an error page has only a **digest** number in the log: search for it in Vercel's Logs.

## Log

Newest first. One line for each run of a task, each release, and anything else done by hand to a hosted site or a database. Never a password, key, address or email.

| Date | What | Where | Commit | Who | Result |
|---|---|---|---|---|---|
| 2026-12-24 | Searched the Git history for secrets | GitHub | `8d72bc6` | a Claude Code session, for the maintainer | none found |
