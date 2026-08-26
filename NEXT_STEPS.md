# QuickToolbox — status & what's left for you

This is a free, no-backend, browser-only tools website: 16 tools (QR generator,
password generator, unit converter, JSON formatter, word counter, markdown
previewer, color tools, base64 encoder, case converter, lorem ipsum generator,
text diff checker, regex tester, timestamp converter, UUID generator, hash
generator, CSV⇄JSON converter), plus a `/blog/` with 3 articles for organic
search traffic.

## What I built autonomously
- Full site scaffold, shared styling, homepage, about page, 16 working tool
  pages, a 3-post blog, `robots.txt`, `sitemap.xml`, favicon, `.nojekyll`.
- "How to use" + FAQ content on every tool page (real, tool-specific content —
  needed for both SEO and AdSense's content-quality bar, not filler).
- Everything is static HTML/CSS/vanilla JS. No server, no API keys, no cost.
- Ran a dedicated security/accessibility audit pass afterward: fixed several
  unlabeled form controls, added accessible names to ambiguous buttons and
  the QR canvas, added Subresource Integrity to the 3 external CDN scripts
  (marked, DOMPurify, qrcode-generator — all pinned exact versions), and
  found + fixed a real prototype-pollution-adjacent bug in the CSV↔JSON tool.
- **Caught and fixed one real functional bug**: the QR code generator was
  built against a CDN URL that 404'd (a different, unrelated npm package's
  path was assumed), so it silently never worked. Replaced with a verified,
  working library (`qrcode-generator@1.5.2`) and rewrote the rendering to
  draw directly onto the canvas. Every external script URL in the site has
  now been individually curl-verified to return real content, not just
  assumed correct.

## Why it can't make money yet (unavoidable human steps)
These require a verified human identity / legal agreement, so I can't do them
for you even with full permission:

1. **Create a free GitHub account** (if you don't have one) and enable
   **GitHub Pages** for this repo → gives you a free live URL
   (`https://<username>.github.io/webtools/`). I can prep the repo and a
   `gh-pages` deploy workflow; you just click "connect" / verify the account
   the first time.
2. **Swap the placeholder domain**: every page currently uses
   `https://example.com/...` in `<link rel="canonical">` tags and
   `sitemap.xml`/`robots.txt` — update these to your real GitHub Pages URL
   (or a custom domain later) before relying on SEO.
3. **Apply for Google AdSense** once the site has some real content/traffic
   (needs your identity + a payout bank account — can't be automated).
   Ad slots are already placed in the HTML (`.ad-slot` divs) as no-ops —
   swap them for real AdSense `<ins>` tags once approved.
4. **Optional: submit the site** to a couple of places for initial traffic
   (Product Hunt, relevant subreddits, Hacker News "Show HN") — this is a
   human/social step, no account automation possible.

## Deep correctness audit (second night)
Every one of the 16 tools' core logic has now been independently executed
against real test inputs and known reference values (not just read and
reasoned about) — temperature/unit math, password rejection-sampling and
charset filtering, all 8 case-converter transforms including acronym
handling, hex/RGB/HSL round-trips, UTF-8-safe Base64 round-trips (including
emoji), timestamp edge cases (epoch 0, negative dates, overflow), UUID v4 bit
correctness, hash hex-encoding, lorem ipsum bounds clamping, and the CSV
parser's quoting/escaping. Zero bugs found in any of that — the one real bug
this pass caught was more subtle:

**The QR generator broke a second time, silently, from a different cause.**
Its CDN script had a Subresource Integrity hash pinned for security — good
practice — but jsDelivr *dynamically minifies* that particular package on
every request (its own response header says "Do NOT use SRI with
dynamically generated files!"), so the hash drifted and the browser started
silently refusing to run the script again. Fixed by switching to the
package's statically-published (unminified) source file, which is
byte-stable and safe to pin. This is the kind of failure that's invisible
until you actually re-check external dependencies over time — worth knowing
if you add more CDN scripts later: prefer static, non-`.min.js`-on-the-fly
files for anything you put an `integrity` hash on.

## Realistic expectations
- This won't earn anything by morning. It's free traffic-driven ad/affiliate
  revenue, which typically takes weeks-to-months to ramp even when everything
  is done right (AdSense approval, search indexing, backlinks).
- The build is now genuinely done and verified, not just shipped — further
  tool additions would have diminishing (and eventually negative — spammy)
  value without real traffic data to guide what's actually worth building.

## Growth & monetization options beyond AdSense
Ranked roughly by effort-to-value for a site like this:

1. **EthicalAds** (ethicalads.io) is worth trying instead of, or alongside,
   AdSense. It's a privacy-respecting ad network built specifically for
   developer-focused sites — and this site's audience (regex tester, JSON
   formatter, hash generator, UUID generator, CSV↔JSON) is exactly its
   niche. It also doesn't need the traffic volume AdSense effectively
   requires to be worthwhile, and its "no tracking" ethos matches this
   site's actual privacy story, unlike AdSense.
2. **Donation button** (GitHub Sponsors, Ko-fi, or Buy Me a Coffee) is close
   to zero effort once you have a GitHub account anyway, and fits a
   free-tool site's audience well even before AdSense/EthicalAds approval —
   worth adding to the footer as a "no pressure" option from day one.
3. **Initial traffic push once live**: a "Show HN" post, r/webdev or
   r/SideProject, and a short dev.to write-up ("I built 16 privacy-first
   browser tools, no sign-up, no tracking") tend to be the highest-leverage
   free traffic for a project like this — a few hundred to a few thousand
   visits from one good post is realistic, and it's also what search engines
   use as an early trust/backlink signal.
4. **Free "awesome/for-dev" list submissions** (e.g. GitHub's `free-for-dev`
   and similar curated lists) are low-effort backlinks that compound over
   time — worth a few minutes each once the site has a real URL.
5. **More tools** — genuinely lower priority than the above right now. The
   16 here are solid and verified; which specific *next* tools are worth
   building is a question real search/traffic data should answer, not a
   guess. Revisit this after a few weeks of data rather than before.

## To deploy once you're back
```bash
cd ~/projects/webtools
git add -A
git commit -m "Initial QuickToolbox site"
# then create a GitHub repo (via github.com or `gh repo create`) and push
```
