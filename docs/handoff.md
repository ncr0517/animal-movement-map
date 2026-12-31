# Handoff: Animal Movement Map

Start here. Written for the owner and the next agent. Last updated 31 December 2026, after the redesign, the
second search for missing organisations, the check of its leftover leads and a search outside Europe.

## Update: 31 December 2026 (search outside Europe)

The owner asked for another search for groups outside Europe, in more languages. 575 queries in about 45 languages went
through Keenable, about 560 pages were read, and 164 groups were added. The map now has 884 entries in 131 countries. New files in
`data/research/`: `movement-z-world-a` (Americas, Africa, Middle East), `movement-z-world-b` (Asia, Oceania),
`aquatic-z-world` and `funding-z-world`.

- 20 countries and territories have their first entry: Afghanistan, Algeria, Armenia, Bahrain, Bhutan, Cuba, Eswatini, Fiji,
  Georgia, Iran, Jamaica, Kuwait, Macau, Mauritius, Oman, Papua New Guinea, Puerto Rico, Samoa, Saudi Arabia, and Trinidad and Tobago.
- Local shelters were left out unless they also do policy, education or national work, or the country had nothing. What
  was left out is in `docs/known-gaps.md`.
- 37 of the new entries are "status unclear": no page dated 2025 or 2026 was found. Names written only in another script
  have an English translation, and the note says so. The original name is an alias, so searching for it works.
- Every summary was read against the saved page before the build.
- 36 of the new sites have a news feed, so there are about 280 daily feeds. With the monthly homepage checks that is about
  310 checks a day, of the 432 the cron can do.
- Front page: a block's large heading now depends on its width, not only on its count. Movement infrastructure had passed
  30 groups in a small block and its text was cut off.
- `GENERIC_MENTIONS` has 25 more phrase-like names, for example "Where Pigs Fly", "Vive" and "SPAR".

## Update: 31 December 2026 (leftover leads)

The 40 names left over from the second search were read. 37 are now on the map; the other three (ICCAW's fish work, Defra,
Builders Vision) are covered by entries that were already there. New files in `data/research/`:
`movement-z-leads-entities`, `aquatic-z-leads-entities`, `funding-z-leads-entities` and `funding-z-leads-events`. That brought
the map to 720 entries in 111 countries.

- 10 grants to these groups were added. 3 are in the funder's own archive file; 7 come from Manifund Trace, a third-party
  tracker, and show as "reported".
- The Humane League Labs is marked "status unclear": its reports page shows nothing recent.
- Two universities (SLU and Nord) and IRTA are listed for their fish and farmed animal welfare research only; their notes
  and summaries say so.
- "Animal Rights", "Protect the Wild", "Freedom for Animals" and "FRAME" are in `GENERIC_MENTIONS`, because they are also
  everyday phrases.

## Update: 30 December 2026 (redesign and second search)

**Interface.** The owner asked for a more refined, easier page, was shown three mock-ups, and chose two of them: B, a real
world map, and C, a front page with one block per area of work. Both are now one app, in C's style. The views are in
`README.md`. What changed from November:

- The first screen has no filters, only search, the 11 areas and three plain questions (animal, place, kind of work).
- A group that works worldwide no longer fills up the results for a place. It is added on request.
- Funding calls live in News, soonest deadline first. A call that opens later is shown as not open yet, and turns open on
  its date by itself (`src/lib/calls.js`, and the same rule in `public/app.js`).
- The Coverage grid, the sortable Directory table and the marker shapes are gone. Old links open the nearest new view.
- The page is light only, and its count of groups leaves out programmes and reports.

**World map.** `public/world.json` holds country outlines (Natural Earth, public domain) drawn by `scripts/build-world.mjs`,
which needs a few packages that are not in `package.json`; its first lines say which. Run it again only if a group works in
a country that is not drawn yet: `test/page.test.js` fails when that happens.

**Data.** The first passes could not open many sites. This one read them through Keenable, a search and page-reading service
that needs no key. New files in `data/research/`: `movement-z-keenable-a` (Asia, Middle East, Americas, Oceania), `-b`
(Europe), `-c` (Africa), `aquatic-z-keenable` and `funding-z-keenable`. The map went from 354 entries to 683, in 111
countries. `scripts/check-research.mjs <file>` checks a research file before it is built. What is still missing is in
`docs/known-gaps.md`.

- 105 grants and 19 funding calls were added. 64 of the grants, and all 17 Coefficient Giving grants that were known only
  from a mirror, were checked against the funder's own archive file; every amount and month matched. Another 38, from May
  2025 on, come from Manifund Trace, a third-party tracker, and show as "reported", not confirmed.
- Equalia and Animal Welfare Observatory were two entries for one organisation, renamed in 2023. They are now one.
- More names that are also everyday phrases ("One Voice", "Surge", "Off the Table") are in `GENERIC_MENTIONS`.

**Refresher.** It now runs every 20 minutes instead of hourly: with about 230 daily feeds, 6 checks an hour were too few. A
reseed keeps each source's check history, so it no longer starts all the checks again.

## Update: 19-20 November 2026 (interface rebuild and deep search)

The page described here was replaced in December; the data notes still hold.

**Interface.** A red-team of the page found seven problems; all are fixed and live. Search reads every tag and
tolerates typos; a region filter labels entries that match only because they work globally; a new Coverage view shows
animals against regions or methods; Changes opens on checked records; phones get 44px targets, a collapsed overview
and a filter sheet; filters live in the link. The owner then asked for three simplifications, also live: no
"works on aquatic animals" mark, no Funding page, and each entry shown once on the Map, under its main area.

**Data.** Four research passes looked for missing organisations. The directory went from 117 entries (18 of them
unresearched stubs) to 326 with no stubs, and from 103 records to 125. New files: `aquatic-gaps-*`, `funding-gaps-*`,
`movement-south-entities.json`, `movement-west-entities.json`, `movement-west-more-entities.json`. Names that came up
but could not be verified are in `docs/known-gaps.md`.

- Twelve organisations were found by both the aquatic and the movement-wide pass. Their summaries in
  `data/curated/overrides.json` join the whole-organisation description with its aquatic work.
- The 18 stub overrides are gone: the researched profiles replace them.
- Three funding calls that were known only from a newsletter now have primary-source records; the old records
  carry `same_as` and fold into the new ones.
- Names that are also everyday phrases ("A-LAW" reads as "a law", "Fish Feel", "Animal Ethics", "Animal Liberation")
  are listed in `GENERIC_MENTIONS` in `src/lib/feeds.js` and never link a feed post to an entry.
- The build's safety check now also records how many records each input file held (`-- inputs` at the top of
  `db/seed.sql`) and refuses a build where a file is gone or has lost more than half. The percentage checks stopped
  catching a lost file once there were ten files.

**External pass, 20 November.** The owner ran a research prompt in another agent and pasted its output:
51 organisations, saved as `data/research/movement-z-external-entities.json`. 28 were new; 23 were already on the
map and merged (the file name sorts last, so existing summaries win). Eight of those merged entries gained an
aquatic sentence through `data/curated/overrides.json`. The directory now has 354 entries.

The snapshot's shape is unchanged, so Movement Match needs no change; it will see 354 entities at its next hourly read.
With about 475 sources and 6 checked per hour, the first check of every new source takes about three days
unless a manual refresh is run (it was, both times).

## Production deployment: 14 November 2026

PR #3 passed 72 tests and merged as `3255a9b`. Its `closeFormSql` uses the request timestamp as a non-null fallback
for `closed_until`. From that commit, build, Worker deploy and remote database reseed all succeeded, in that order.
Worker version: `eb555e79-e546-4f83-9645-1ef2d1dd32ad`.

The admin token was unavailable, so no manual refresh POST was sent. The hourly refresh finished at 15:24:02 UTC,
checking 6 sources with 0 failing. The snapshot had 117 entities, 103 events and was 500,157 bytes, below MM's
4,000,000-byte limit. At 15:45:39 UTC, Movement Match read it without error. Its retained entity fields were
unchanged, so MM correctly kept its existing 117-entity snapshot (39,183 bytes).

PR #4 (`1128234`) adds a species contract test only; no additional production deployment was needed.
MM draft PR #17 adds the cephalopods mapping and follows GBS's new wild groups. It must wait for GBS's release.

## What it is

A public directory of animal-advocacy organisations, programmes and funders, with their grants, open calls and
recent news. Every entry links to its sources. v0.1 was built on 5-6 November 2026. It looks in depth at fish and
other aquatic animals, and more lightly at the rest of the movement.

- Live site: https://animal-movement-map.ncr0517.workers.dev
- Code: https://github.com/ncr0517/animal-movement-map (public)
- Runs as one Cloudflare Worker (plain JavaScript) with a D1 database.
- A cron (`3,23,43 * * * *`, every 20 minutes) checks up to 6 feeds or homepages per run.

## Who depends on it

Movement Match (a separate project) downloads `/api/snapshot` every hour. It keeps each entity's id, name, kind,
status, section, approach, interventions, species, categories and website.

So:

- Don't rename or remove those fields, or change their values' vocabulary, without changing Movement Match too.
- Keep the response under 4 MB. The live response was about 500 KB on 11 November. The snapshot carries at most
  1.5 MB of feed posts (newest first), so feeds alone cannot push it over.
- `test/contract.test.js` checks all of this. If it fails, stop and check Movement Match before changing the test.

Adding new top-level fields is fine (this audit added `refresher`).

## Run, test, build

Needs Node 22.16 or later (the test helper uses `node:sqlite` and its `StatementSync.columns()`, added in 22.16).
On Windows, use Git Bash. One test file (`test/corrections-cost.test.js`) measures database reads on workerd's own
local D1, started through wrangler with a throwaway config: no account, no remote bindings, nothing kept.

```bash
npm ci
npm test         # 75 tests, about 6 seconds
npm run build    # writes db/seed.sql, public/snapshot.json, data/seed/build-report.md
npm run dev      # local site with a local database
```

If you run `wrangler dev` yourself, use `--port 8797` (another project uses 8787), and stop it by its process id
when you're done.

The build stops without writing anything when a data file is broken, or when it would publish more than 10% fewer
researched entries (stubs are not counted) or records than the last build, or lose more than half of a section's
entries. Set `ALLOW_SHRINK=1` only if the removal is intended.

## Deploy (manually authorized)

There is no CI and no automatic deploy. Merging to `main` changes nothing on the live site. On 13 November 2026,
the owner authorized the agent to deploy the reviewed audit fixes; that deployment is recorded above.

Run these in order, from an up-to-date `main`:

```bash
npm run build
npm run deploy       # builds again and uploads the Worker
npm run db:remote    # reloads the directory data into the live database
```

Deploy first. `db:remote` empties the directory tables and then refills them. While they are empty, the new Worker
answers 503 and caches nothing, so visitors see the built-in copy. The 6 November Worker would answer with an empty
directory and cache it for 5 minutes. The new Worker works on the old database, so deploying first loses nothing.

Then start a first refresh instead of waiting for the scheduled runs:

```bash
curl -X POST -H "authorization: Bearer $ADMIN_TOKEN" -H 'content-type: application/json' \
  -d '{"batch":10}' https://animal-movement-map.ncr0517.workers.dev/api/admin/refresh
```

A reseed (`db:remote`) keeps corrections, feed posts, the refresh log and each source's check history. While it runs, the site shows its built-in
copy of the data for a minute.

Agents: follow the owner's deployment authorization. Never create or change credentials. If the admin token is
unavailable, do not expose or request it: report the omitted POST and verify the next scheduled refresh instead.

## What the audit fixed

An audit on 10-11 November 2026 confirmed 33 findings (several were the same problem found twice). All were fixed
in the pull request that added this file, each with a test that fails without the fix where a test was practical.

The refresher (hourly feed checks):

- One slow or huge feed could stop the refresher for good. Each check now has a single 12-second deadline that
  covers the whole download, and reads at most 400 KB.
- A source is now marked as being checked before it is fetched. A check that never finishes can't hold the front
  of the queue, and an overlapping manual refresh, including one for a single source, no longer checks a source twice
  or counts one failure twice. Until a check ends, the source shows the error "Check did not finish", so a check that
  was killed shows as failing, not healthy.
- Parsing a feed takes time in proportion to its size. A hostile 220-byte feed used to take seconds of CPU, enough to
  get the whole run killed.
- A run that crashes is still recorded as finished.
- A homepage that answers "not modified" now counts as checked, so healthy profiles stop drifting to "stale".
- If the refresher stops, the page now says "refresh delayed" with an amber dot, and `/api/snapshot` and
  `/api/health` report `refresher.status: "degraded"`.

Feeds and mentions:

- Feed posts no longer link to unrelated entries because of ordinary words. "The Animal Law Podcast" is no longer
  The Animal Law Foundation, and "awash", "lever", "hive", "viva" and "sentient" no longer match entries. Entries
  are also found by their plain names where their full names carry more (European Commission, University of Stirling,
  Wageningen University, Brooks Institute).
- Feed links must be printable web links under 2,000 characters, control characters are dropped from feed text, feed
  dates far in the future are ignored, and the snapshot carries at most 1.5 MB of feed posts. One feed can no longer
  push the snapshot past Movement Match's 4 MB limit. Windows-1252 punctuation written as a control code (`&#146;`
  for an apostrophe, `&#150;` for a dash) is read as that punctuation, as browsers read it, not dropped, so
  "Project&#146;s" stays "Project’s" and the mention of the project is kept.
- A post with no guid is known by its link as written, as before the audit, so posts that share a title are all kept
  and stored posts keep their ids.
- Feed type is read from the document itself, so an RSS post that quotes `<feed>` is not misread as Atom.
- Text from ACE, Sentient Media and Faunalytics feeds is no longer stored or shown, only headline and link, as
  `docs/source-inventory.md` says their terms require.

The public site and API:

- `/api/snapshot?anything` no longer skips the cache. Before, it rebuilt the whole snapshot from the database on
  every request, which could use up the free daily database quota.
- The snapshot query now uses an index instead of reading every feed post.
- An empty database (mid-reseed) now answers 503 and isn't cached, so visitors see the built-in copy.
- The corrections form now accepts JSON only, at most 16 KB each, at most 5 a day from one address (an IPv6 /64
  counts as one), and at most 30 an hour and 200 a day overall. The caps are checked in the same statement that
  stores the correction, so parallel requests can't get past them. Rejected and deleted corrections don't count, so
  clearing spam reopens the form. Before, anyone could fill the database. Once the overall caps are full, the form is
  marked closed until they would next allow a correction, so each refused request reads 2 rows of the database
  instead of counting the recent queue (it read about 200, or thousands with rejected spam in the day). Requests
  that arrive at the same moment all get past that first read, and each then reads about 10 to 25 rows; only the
  first one the full caps refuse reads the queue, to set the mark. The hourly
  cron deletes the stored address hashes after two days, whether or not anyone writes in between.
- New admin tools: page through corrections (`?before_id=`), reject or delete in bulk
  (`/api/admin/corrections/bulk`), and mark feed posts reviewed (`/api/admin/items/reviewed`).
- Pages are served with a Content-Security-Policy, and amounts with a malformed currency are escaped. A bad value in
  the data could otherwise run a script in visitors' browsers.
- An open call whose deadline has passed now shows as closed, even if an override said "forthcoming".

The data and the build:

- `npm run build` now works on Windows, and in folders whose path has a space.
- A broken data file now stops the build. Before, it quietly published a smaller directory. A missing or emptied
  research file stops it too: the check counts researched entries, not the stubs their records leave behind.
- The build deleted a real grant: EA Funds' second $72,000 grant to Shrimp Welfare Project. It is back. Grants are
  now merged only when marked as the same (`same_as`) or identical. Look-alikes, including grants that differ only in
  amount, are listed as warnings instead; only a person marks grants `disputed`. Records that name each other in
  `same_as` become one record, and chains of `same_as` resolve.
- Two open calls were listed twice (Fish Welfare Initiative India, and Ambitious Impact's February 2027 cohort).
  Each now appears once.
- The Funding totals counted ACE's round 11 twice (the round total plus two of its grants), $174,400 too much.
  Round totals now count once, and disputed amounts are left out.
- Every rebuild used to stamp all 104 records "last checked" with the build date. Records now keep their own
  research date (5 November 2026).
- Overrides in `data/curated/overrides.json` are now checked like research data, and aliases they add (such as
  UFAW for Science for Animal Welfare) are used to spot mentions.
- Feed posts are kept across reseeds. Before, a reseed lost posts that had dropped off their feed.

A review of these fixes on 13 November found 14 more problems in them. They are fixed in the same pull request, and
the list above describes the result. A second review the same day found 4 more in those fixes: refused corrections
were costly to the database, address hashes outlived their two days on a quiet form, the docs called an address one
sender, and `&#146;`-style punctuation was deleted. They are fixed in a follow-up pull request (`fix/review-round-2`),
and the list above includes them. A third review found that corrections refused at the same moment each still read the
recent queue, so a burst from one address cost about 7 times what it did before round 2. That is fixed in
`fix/review-round-3` (code only: it comes with `npm run deploy`, and needs no reseed), and the list above
describes the result.

## What changes only after the owner deploys

Nothing above is live yet. The live site still runs the 6 November code and data.

- After `npm run deploy`: all the refresher, API, corrections, admin, page, feed-text and security fixes. The Worker
  creates the new `correction_clients` and `correction_gate` tables (and the corrections index the caps use) itself
  if the database doesn't have them yet, and the hourly cron starts deleting old address hashes.
- After `npm run db:remote`: the restored grant, the de-duplicated calls, the record dates, the new name table for
  spotting mentions (with the plain-name aliases), the headline-only flags for ACE, Sentient Media and Faunalytics,
  and the new indexes. It also drops `idx_corrections_recent` if an earlier build of this work created it; the
  index that replaces it, `idx_corrections_open`, leaves rejected corrections out.

Do both, in the order under "Deploy". Either step alone is safe: the new code works with the old database and the
old code with the new one, but you get every fix only after both.

## What the audit left open

- One person can still close the corrections form for everyone. The caps count addresses, not people: an IPv4
  address or an IPv6 /64 is one address, and one address can send at most 5 a day. But 6 addresses fill the hourly
  cap and 40 the daily one, and one person can control that many: the /64s of an IPv6 /48 or /56 they route
  (tunnel brokers hand out /48s free), or Tor and other proxies. Then the form refuses everyone (429) until the window
  passes. Nothing alerts you. If people say the form refuses them, look at `GET /api/admin/corrections` and reject or
  delete the spam through the admin endpoints: that reopens the form at once. (If you delete rows in D1 directly,
  also run `DELETE FROM correction_gate`.) Turnstile (a bot check) on the form would stop this. It needs a site key
  and a secret from your Cloudflare account. Counting wider IPv6 blocks would not: it would put unrelated phone
  users, who each get a /64 from their carrier's shared block, under one allowance.
- The `CORRECTIONS_LIMITER` rate-limit binding. The code uses it if it exists, keyed like the per-address cap (an
  IPv6 /64 as one), but none is configured. I couldn't confirm that the binding is available on the Free plan, and a
  binding the account can't have would make the deploy fail. Its period can only be 10 or 60 seconds, so even its
  strictest setting (1 a minute per address) allows more than the 5 a day the code already allows, and refused
  requests already cost the database at most about 25 row reads each (2 when they come one at a time), apart from the
  one each time the form closes that reads the queue to mark it closed. To add it anyway, put this in
  `wrangler.jsonc` and deploy:

  ```jsonc
  "ratelimits": [{ "name": "CORRECTIONS_LIMITER", "namespace_id": "2026111201", "simple": { "limit": 1, "period": 60 } }]
  ```

- A one-step reseed. `db:remote` is still two steps (schema, then data). The 503 above covers the gap between them,
  once the new Worker is deployed.
- A status column for refresh runs. I used the existing columns instead, so the new code doesn't depend on a
  reseed. A crashed run shows as finished with errors. A killed run shows as "did not finish".
- Large feeds are cut at 400 KB, not refused. Five real feeds are larger today (Animal Justice, FarmKind, Hive, Our Hen
  House, Edgars Mission), and refusing them would stop their updates.
- Feed posts are never deleted. They grow by a few thousand a year, and the new index keeps reads small.
- Old feed posts from ACE, Sentient Media and Faunalytics still hold their text in the database. It isn't published,
  but the admin items list shows it.

## Questions for the owner

From `docs/scope-v1.md` (still open, and yours to decide):

1. Who is the first user, and which recurring question should v1 answer first?
2. Keep, restrict or remove direct-action / abolitionist entries after review?
3. Which existing directories can we reuse with permission?
4. Which Hive channels, if any, may be processed, and shown to which audiences?
5. Who maintains corrections and access rules, and how quickly?
6. Is the next section by species (e.g. insects, chickens) or by geography (e.g. India, Brazil)?

New from this audit:

7. Should the corrections form get Turnstile, and are 5 a day per address, 30 an hour and 200 a day overall the
   right caps?
8. Should "stale" (shown after 180 days) mean "nobody has re-checked the research", or "the homepage stopped
   answering"? Today a homepage that answers keeps the profile fresh.
9. Is the headline-only list right? It covers ACE, Sentient Media and Faunalytics. The source inventory also lists
   Tiny Beam Fund and Ambitious Impact as restricted, but neither has a feed today.

## Where things are

- `src/index.js`: the Worker (pages, `/api/*`, cron entry).
- `src/refresh.js`: the refresher.
- `src/lib/`: feed parsing and mention matching, capped body reading, call states, refresher health, and the address
  prefix the corrections form counts.
- `scripts/build-seed.mjs` and `scripts/lib/seed.mjs`: the data build. `scripts/build-static.mjs` bundles `public/`.
- `db/schema.sql`, `db/seed.sql`: database schema and generated data.
- `data/research/`: researched entries and records. `SCHEMA.md` is the format, including `same_as`, `accessed`
  and headline-only feeds.
- `data/curated/overrides.json`: reviewed fixes, applied last.
- `data/seed/build-report.md`: what the last build merged, created and warned about.
- `public/`: the page (`app.js`, `styles.css`, the country outlines in `world.json`, built-in `snapshot.json`).
- `scripts/check-research.mjs`: checks a research file before it is built. `scripts/build-world.mjs`: redraws `world.json`.
- `test/`: feeds, build, refresher, Worker routes, Movement Match contract. `test/helpers/d1.js` stands in for D1.
- `docs/update-workflow.md`: the maintainer routine and admin endpoints.
- `docs/scope-v1.md`, `docs/source-inventory.md`, `docs/hive-access.md`: scope, sources and reuse terms, Hive.
