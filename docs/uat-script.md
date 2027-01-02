# UAT script

A smoke test that a person does on the QA site before a release is approved. (UAT is user acceptance testing.) **No version goes to production until this script is approved for that
same version, on the QA site.** It covers what the site can't do without, and what the automated tests can't check: Google sign-in, Cloudinary, the map, the hosted site itself, and
other browsers and phones.

You don't need to know the code. Allow about 45 minutes, and do it in order: later steps use what earlier ones made.

It was written from the code on 2026-12-24 and hasn't been tried yet. It says what **should** happen, so some steps fail until the plan's
[known problems](maintenance-plan.md#5-fix-the-functionality-issues) are fixed.

**The repository is public.** Make a private copy of this page to fill in. Never put passwords or accounts in it, or in a screenshot.

## What only this script tests

The automated tests use stand-ins for the services below, so nothing but this script shows that they work. If a change touches one, its steps are what to watch.

| On the QA site | Needed for | Steps |
|---|---|---|
| Its MongoDB | Saving, finding and reading everything | 1 to 4, 9 to 18 |
| Google sign-in | Signing in | 7, 13 |
| Cloudinary | Uploading, showing and deleting pictures | 8, 9, 18 |
| Mapbox | The map | 5, 9 |
| Vercel | HTTPS, resized pictures, and the settings of the site | 1, 5 |
| Two people with different accounts | Messages, and what each one may see and do | 13 to 17 |
| Other browsers and phones | How it looks and works there | 20 to 22 |

A pull request that can only be fully tested here says so, and adds a step if there isn't one.

## Details

| | |
|---|---|
| Date | |
| Tester | |
| Site address | |
| Version (commit) | |
| Main browser and version | |
| Phone, and its browser | |

## Before you start

Ask the maintainer for:

- [ ] the QA site's address, and confirmation that it runs the version being released
- [ ] confirmation that it has **its own database**, not production's, with at least 10 properties, and one of them featured

And have ready: two Google accounts, a second browser, a phone, and 2 photos taken with a phone, of 2 to 4 MB each.

**Rules:** only use the test site, and only change the property and messages you make. The first browser is for the **owner**, the second for the **renter**.

Tick **Pass** if everything under "What should happen" did, or **Fail** and note what you saw. **P1** marks a priority 1 step: if one fails, the release isn't approved. Mark steps you
couldn't do as Fail, and say why.

## 1. Look around

In the **owner's** browser, signed out.

| # | P1 | What to do | What should happen | Pass | Fail |
|---|---|---|---|---|---|
| 1 | P1 | Open the site's address, starting with `http://` | It changes to `https://` with no warning. The home page shows a featured property and 3 recent ones, with pictures and prices | ☐ | ☐ |
| 2 | P1 | Open **Properties**, then select **Next** | 9 properties, then the others | ☐ | ☐ |
| 3 | P1 | On the home page, search for part of a city's name | Only properties with that text in the name, description or address show | ☐ | ☐ |
| 4 |  | Search for `(`, and then for `A & B` | A list or "No search results found" shows, never an error | ☐ | ☐ |
| 5 | P1 | Open a property. Select a picture, and close it | The details, prices and amenities show. The map has a pin at the address. The picture shows large | ☐ | ☐ |
| 6 |  | Under Share This Property, select the email icon | A new email has the property's address, the property's page stays open, and that address opens the same property | ☐ | ☐ |

## 2. List a property

Still the **owner**. Choose a name nobody has used, such as `UAT` and today's date: "the test property" below.

| # | P1 | What to do | What should happen | Pass | Fail |
|---|---|---|---|---|---|
| 7 | P1 | Open the address with `/profile` at the end. Sign in with Google | You're asked to sign in first. Afterwards the profile shows your name and email, and no properties | ☐ | ☐ |
| 8 | P1 | Open **Add Property**. Choose the type **Cabin or Cottage**, fill in every field with a real address, and choose both photos. Select **Add Property** | The test property's page opens | ☐ | ☐ |
| 9 | P1 | Look at the page | Everything is as you typed it, with both photos, and the map shows the right place | ☐ | ☐ |
| 10 | P1 | Search for the type **Cabin or Cottage** | The test property is in the list | ☐ | ☐ |
| 11 | P1 | Open your profile | The test property is under Your Listings | ☐ | ☐ |
| 12 | P1 | Select **Edit**. Change only the monthly rate, and save. Then select **Edit** again | The page shows the new rate. In the form, everything else is as before, **the contact name included** | ☐ | ☐ |

## 3. Save it, and ask about it

In the **renter's** browser.

| # | P1 | What to do | What should happen | Pass | Fail |
|---|---|---|---|---|---|
| 13 | P1 | Sign in with the second Google account, and open the test property | There is a form **Contact Property Manager**, and no way to edit the property | ☐ | ☐ |
| 14 | P1 | Select **Bookmark Property**, and open **Saved Properties**. Then remove the bookmark, and look again | It's in the list, and then it's gone | ☐ | ☐ |
| 15 | P1 | Send a message with your name, an email, a phone number and a text | A message says that it was sent | ☐ | ☐ |
| 16 | P1 | In the owner's browser, reload the page and select the bell | The bell shows 1. The message is there, marked New, as it was typed, with the name | ☐ | ☐ |
| 17 | P1 | Select **Mark As Read**, then **Mark As New**. Then delete the message | The number goes to 0 and back to 1. After deleting, it's gone, also after reloading | ☐ | ☐ |

## 4. Delete it

| # | P1 | What to do | What should happen | Pass | Fail |
|---|---|---|---|---|---|
| 18 | P1 | As the renter, send another message. As the owner, delete the test property from the profile and confirm. Then open the messages | The property is gone from the profile and from Properties. The messages page still opens, and the message says "Deleted property" | ☐ | ☐ |
| 19 |  | Open the test property's old address, and then `/properties/abc` | Both say that the property wasn't found | ☐ | ☐ |

## 5. Other browsers and a phone

In each: look at the home page, search, open a property with its map and pictures, and sign in. Nothing overlaps or is cut off, and every button works.

| # | P1 | Browser | What should happen | Pass | Fail | Not tested |
|---|---|---|---|---|---|---|
| 20 | P1 | Phone (Safari on an iPhone, or Chrome on Android) | all of it works | ☐ | ☐ | ☐ |
| 21 | P1 | Safari on a Mac | all of it works | ☐ | ☐ | ☐ |
| 22 | | Firefox, and Edge | all of it works | ☐ | ☐ | ☐ |

## 6. Put things back

Do this even if steps failed.

| # | P1 | What to do | What should happen | Pass | Fail |
|---|---|---|---|---|---|
| 23 |  | Delete the test property if it's still there, and any messages. Sign out in both browsers | They're gone | ☐ | ☐ |
| 24 |  | Tell the maintainer which two accounts you used | They [delete them](runbook.md#delete-an-account) from the site | ☐ | ☐ |

## Reporting a problem

Tell the maintainer, privately, as soon as a P1 step fails, and at the end for the rest. Don't open a GitHub issue: anyone can
read those, and the problem may be a security one. Say the step, what you did, what happened with the exact message, the time,
the page's address and the browser, with a screenshot.

| Step | What happened | Fixed, or accepted and why |
|---|---|---|
| | | |
| | | |

## Result

**Approved** only if every P1 step passed. After a failed P1 step is fixed, do the whole script again on the new version.

| | |
|---|---|
| Result (approved or not approved) | |
| P1 steps failed or not tested | |
| Approved by | |
| Date | |

The maintainer then adds a line to the [runbook's log](runbook.md#log), without any account's email.
