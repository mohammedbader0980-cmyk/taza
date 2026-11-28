# طازة (Taza): دليل المشروع لـ Claude Code

The owner speaks Gulf Arabic (Oman). Reply to him in Gulf Arabic, keep UI copy in Gulf Arabic, RTL.

## What this is

An Arabic party trivia game for family gatherings, played on one shared screen (TV, iPad, laptop or phone) by two teams. Two games:

- **طازة**: Jeopardy-style board. Each team picks 3 categories; questions worth 200/400/600; lifelines (hint, extra time, double points), steal, surprise question, final wager.
- **وش قالوا الناس؟** (renamed from «صراع العائلات» for store trademark reasons, never bring the old name back): Family-Feud-style. 6 rounds with multipliers ×1/×1/×2/×2/×3/×3, buzzer face-off (keys L and A), 3 strikes then steal, built-in answer matching with Gulf-dialect stemming and synonym groups, "fast money" bonus.

Content: 194 categories, 4,007 questions (validated by `src/validate.js`).

## Layout

```
index.html            BUILT single-file app (do not edit by hand)
src/build.py          concatenates src/* into index.html (+ check.js for syntax check)
src/app.js            all game + admin logic (~2,100 long lines)
src/data_*.js         categories and questions (data_cats_zz_order.js sets order)
src/icons_*.js        inline SVG icons used via icon('name')
src/style_v*.css      CSS layers, included in build.py order; v18 = admin + latest fixes
privacy.html          privacy policy (AR + EN), #delete = account deletion steps
supabase/migrations/  full DB schema (applied to the live project, except 20261128090000_taza_security_hardening.sql: waiting for the owner)
capacitor.config.json, package.json, assets/   iOS/Android wrapper (Capacitor 8)
.github/workflows/    android.yml, ios.yml (TestFlight), store-art.yml (store screenshots)
scripts/              build-www.mjs (copies web files to www/ for Capacitor), store-art.mjs
tests/                Playwright (Python) browser tests with Supabase mocked
STORE.md              store submission guide, listing text, privacy answers
```

## Build and check (run after every change)

```
cd src && python3 build.py && node --check check.js && node validate.js && rm check.js
```
`validate.js` must print `problems 0`. Then run the tests:
```
pip install playwright && python -m playwright install chromium
python3 tests/test_store_account.py
python3 tests/test_packs_share.py
python3 tests/test_fullscreen.py
python3 tests/test_feud_match.py
python3 tests/test_ramadan.py
python3 tests/test_episode_drafts.py
python3 tests/test_paid_codes.py
npm i --no-save @electric-sql/pglite && node tests/test_security_sql.mjs
```
Each prints `FAILS: none` when green. Add a test for anything new.

`test_feud_match.py` checks every Feud answer and alternative matches its own slot; run it after any Feud content change.
Longer optional check before a release: `python3 tests/test_explore.py` (random clicks, typing and keys through every area at 320–1280px, about 15 minutes; `python3 tests/test_explore.py 60 feud` for a quick run of one area).

## Runtime modes (all from the same index.html)

- `WEB` = `window.claude` absent (GitHub Pages / app). Data via Supabase.
- Claude artifact mode = `window.claude` present; uses the artifact's own db. Keep both working.
- `STORE` = running inside Capacitor (`Capacitor.isNativePlatform()`) or `?store=1`. Store rules: no unlock codes, no discount codes, no external purchase links, no admin (#admin falls back to tv). Paid content only via in-app purchase packs.
- `MODE()`: `#admin` control center, `#remote` phone remote, else TV.
- `?preview=1` uses a separate localStorage key.

## Architecture notes

- Global state `S`, `render()` rebuilds `#app` innerHTML; actions are `data-act="name"` mapped to `ACT.name(dataset)`. Watch for duplicate keys in `ACT` (a later key silently wins; this already caused a bug).
- CMS overlay: base content lives in code; admin edits are docs in collection `cms` (`c_<catId>`, `cfg`, `ev_*` events, `sp_*` sponsors, `nt_*` notices, `pk_*` store packs). `cmsApply()` merges them. Logs in `log/d_yyyymmdd`.
- `DBX` adapter: Claude db or `sbDB()` (PostgREST wrapper with the same doc/collection API).
- Locked (paid) categories are hidden until unlocked (`taza-unlock` in localStorage): via `redeem_code` on web, or owned packs (cordova-plugin-purchase, `CdvPurchase`) in store builds. On web, redeemed codes are kept in `taza-codes`; `paidLoad()` calls `paid_fetch` and merges the server-only questions (`PAIDD`, cached in `taza-paid` for offline play) into `cmsApply()` as extra `add` entries. Players only: the control center never merges them.
- Haptics `hapK()` hooks into `snd()`; Android back button `hwBack()`; wake lock `wakeSync()`; share card `resultCard()` (canvas 1080×1920).

## Supabase

- Project ref `dvquegdnwtwatfvvbtlj`, URL `https://dvquegdnwtwatfvvbtlj.supabase.co`, publishable key is in `src/app.js` (safe to ship; RLS protects data).
- Roles: super, content, game, event, marketing, support. Enforced in SQL (`admin_role()`, `can_write()`), not just the UI. Security-definer RPCs check roles inside; advisor warnings about them are expected.
- Schema changes: add a new file in `supabase/migrations/`, never edit applied ones.
- To make the first admin, after he signs up: `insert into public.admins(user_id, role) select id,'super' from auth.users where email='...';`

## Security (migration `20261128090000_taza_security_hardening.sql`)

Not applied to the live project yet: the owner must approve before it runs. `tests/test_security_sql.mjs` runs all migrations in a local PGlite and checks everything below.

- **Rate limit on code guessing**: `redeem_code`, `check_discount` and `paid_fetch` log failed tries in `taza_private.attempts` (schema not reachable by anon/authenticated). Key = sha256 of the caller IP (`cf-connecting-ip`, then `x-real-ip`, then the first `x-forwarded-for`) and, when signed in, of the user id; raw IPs are never stored. Limit: 8 failed tries per 15 minutes per key per kind, plus 600 per 15 minutes for everyone together (stops guessing spread over many IPs; worst case only code entry pauses). Blocked: `redeem_code`/`paid_fetch` raise `rate_limited`, `check_discount` returns `why:'limit'`; the app shows «محاولات كثيرة». Rows older than a day are deleted on each failed try.
- **One SELECT policy per role** on `codes`, `discounts`, `docs`, `game_sessions` (advisor `multiple_permissive_policies`). Same access as before: `FOR ALL` write policies were split into insert/update/delete; docs = anon `cms` only, authenticated `cms` or admin; game_sessions = own rows or admin.

### Paid content on the server (what is done, what is only designed)

Problem: locked categories are hidden in the browser only, so on the web their questions can still be read (base ones inside `index.html`, added ones in the public `cms/c_<id>` docs).

Done (safe part, additive; nothing changes until the owner uses it):
- Table `paid_content(cat, data={add:[...]})`, readable by admins only. RPC `paid_fetch(codes[])` returns the questions of categories covered by codes the player redeemed (code must be `active`; `until` only limits new redeems, so a buyer keeps his content; switching a code off cuts it). Rate limited.
- `paid_protect(cat)` (writers only) moves a category's published added questions from its public doc into `paid_content`; drafts and deleted entries stay in the doc. `paid_unprotect(cat)` moves them back (to edit them in the control center or make the category free).
- App: after a good code it calls `paid_fetch`, caches the result for offline play and shows the questions; the store build and the control center never call it.

How the owner uses it: make a new category (`u_*`) in the control center, add its questions, tick «مدفوعة», make a code for it, then run `select public.paid_protect('u_xxx');` (Claude can run it with the owner's OK). Reload the control center after it (it saves whole docs from its cache, so a stale page could write the questions back). After any later edit of that category run it again. To edit protected questions: `paid_unprotect`, edit, `paid_protect`.

Limits (still open):
- Base categories that ship in `src/data_*.js` still ship their questions in `index.html` even when locked. Design for later: a list of paid base ids in `src/paid_web.json`; `build.py` leaves those categories' questions out of the web `index.html` and prints SQL that loads them into `paid_content`; `scripts/build-www.mjs` builds the store copy with them included (store buyers have no code). Until then, paid web content should be new `u_*` categories protected as above.
- Store builds: no server receipt check yet, so store packs must use content that ships in the app, not protected categories. Next step: an Edge Function that validates Apple/Google receipts and returns `paid_content` for owned packs.
- Feud answers on the server (optional, not done): same idea (answers fetched per round by RPC) but it breaks offline play and the phone remote; only worth it for paid Feud packs.

## Hosting and release

- Repo `mohammedbader0980-cmyk/taza`. GitHub Pages serves `index.html` from main (root). Supabase Auth Site URL must be the Pages URL.
- App id `com.tazagame.app` (do not change after first store upload).
- `privacy.html` still has `SUPPORT_EMAIL` placeholders to replace with the owner's email.

## Status and next ideas

Done: both games, admin control center, Supabase backend, accounts + in-app deletion, codes and discounts (web), store packs (IAP), share card, haptics/back button/wake lock, store compliance, store art.

Not yet verified on real infrastructure: live Supabase from the site, Capacitor builds, real purchases.

Ramadan pack (`src/data_cats_y8_ramadan.js`, section `rmd`, 8 categories incl. act, true/false and Feud): free by default; the owner makes it paid (lock + store pack) or seasonal (from/until) per category in the control center, and can move the section first and set a «رمضان كريم» tagline there.

Ideas, in suggested order: phones as team buzzers (needs realtime rooms, e.g. Supabase Realtime), daily challenge, server-side receipt validation (see Security) and hiding Feud answers server-side, AI-assisted question drafting in admin, English version.

## Daily episode questions (Ramadan)

The owner asked Claude to act as the content writer: during Ramadan, every day, write questions about the newest episode of the trending series and shows, and leave them as drafts for the owner to approve.

1. Pick the shows: the Ramadan series and shows trending in Oman and the Gulf (check news, YouTube trending, official channels). Agree the list with the owner before Ramadan; each show gets a category id like `u_asha3` (section `rmd`, created on first upload).
2. Each day, for each show, find the latest episode from a reliable source: the official upload (e.g. Oman TV or the producer's YouTube channel) or a detailed recap from a known news site. If no reliable source covers the episode, skip it and say so; never guess plot facts.
3. Write 6 questions (two each at 200/400/600), Gulf Arabic, short; facts from that episode only; no quotes copied from scripts. Put them in a JSON file (format at the top of `scripts/episode-drafts.mjs`).
4. `node scripts/episode-drafts.mjs episode.json` checks them (2 per level, no answer inside the question, no duplicates) and prints SQL. Run the SQL on the live project (Supabase tool). It only appends drafts; it never overwrites a category's name or settings.
5. Tell the owner how many drafts are waiting, per show, with the questions. He approves them in the control center (filter «مسودة» → نشر). Drafts never reach players; a new show's category stays hidden until its first question is published.

## Conventions

- UI text: Gulf Arabic, short, plain, sentence-style; no English in the UI except product IDs.
- Mobile first: check 320px, 360px, 440px widths; no horizontal overflow (html has overflow-x clip).
- Never put secrets (keystores, Apple keys) in the repo; they go in GitHub Actions secrets (see STORE.md).
