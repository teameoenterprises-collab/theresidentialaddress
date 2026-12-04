# Homepage redesign (v2.4) — theresidentialaddress.com

Front end and page flow only. No build step. Nothing has been deployed.

## v2.4 speed

Lighthouse mobile, served compressed the way Netlify serves it, median of 3 runs:

| | Before | After |
|---|---|---|
| Performance score | 97 | 94–96 (varies run to run) |
| Main content visible (LCP) | 2.17 s | **1.93 s** |
| Visually complete (Speed Index) | 2.51 s | **1.97 s** |
| Layout shift (CLS) | 0 | 0 |

LCP and CLS are the speed measures Google uses for ranking, and both are in the "good" range. Total blocking time is a lab-only figure, not a ranking measure, and moves between about 120 and 250 ms from run to run.

- **Intro shortened** from about 2.3 s to about 1.1 s. The page is readable at about 0.9 s and fully settled at about 1.7 s.
- **Headline, intro text and price** are drawn on the first frame under the intro cover. They drift into place instead of being hidden, and the italic line gets one copper sheen.
- **Animation setup** for the lower sections runs after the page has loaded. The opening animation runs on graphics layers so it doesn't force redraws.
- **Meta Pixel** loads once the page has finished loading. Events are queued from the start, so PageView and WhatsAppClick are still recorded. Google Analytics is unchanged.
- **Animation scripts** load at low priority so they don't compete with the page itself.
- **Long-term browser caching** for fonts and libraries via `_headers`.

## v2.3 logo intro and optimisation

**Logo intro (once per visit).** The house icon draws itself in at the centre of a navy screen and the name fades up. Then the logo glides into its exact spot in the header, the cover fades, and the hero plays. It takes about 1.1 seconds (shortened in v2.4).
- Plays once per browser session, using `sessionStorage` key `tra_intro`.
- Doesn't play on reload, for links with `#` (e.g. `index.html#pricing` from other pages), or with reduced motion.
- A scroll, click, tap or key press speeds it to the end.
- If the scripts fail to load, a failsafe in the `<head>` removes the cover after 1.6 seconds. The page text is in the HTML from the start, so SEO isn't affected.
- When the real logo is ready, replace the SVG and name inside `.intro__brand` and `#hdr .brand`, keeping both identical.

**Performance**
- Removed the `filter: blur()` on every glow. The radial gradients are already soft, so this cuts the most expensive paint work on the page with no visible change.
- Endless animations (floating papers, glow drift) pause while their section is off screen.
- `will-change` is now only on elements that actually animate. Previously every button had it.
- Scroll handlers only touch the page when something changes. Event handling is merged into one delegated click handler.
- Removed dead CSS and unused inline styles.

**Flow**
- The nav underlines the section you're reading (What you get, How it works, Pricing).
- After a nav jump, keyboard focus moves to that section, so Tab continues from there.
- Links landing exactly under the header (v2.2) now also hold when the intro runs and on direct `#` links.

## v2.2 fixes

- **Nav links land exactly on their section.** "What you get", "How it works" and "Pricing" used to stop 96px short, because the header offset was subtracted twice. They now line up with the bottom of the header at every width.
- **Navy sections** (What you receive, Who it's for, closing CTA) now carry the hero's soft copper and blue light. It sits in a different place in each section and drifts slowly as you scroll.
- **Ivory sections**, on desktop with a mouse, show a faint graph-paper lens and warm light that follow the cursor. Table, service and FAQ rows also pick up a soft glow where the cursor is. This is turned off on touch screens and with reduced motion.

## v2.1 look and motion

- **Palette:** midnight navy `#0a1220`, warm ivory `#f3eee5`, and copper `#cf7c45` as the only accent. Dark and light sections alternate (hero, receive, founders and closer are dark).
- **Primary button:** copper, with a light sweep on hover and a press state. The hero and closing buttons are magnetic on desktop.
- **Hero:** soft copper and blue light. Headline lines reveal one by one. The three documents rise in, float gently, and tilt toward the cursor on desktop. As you scroll, the copy eases away and the stack drifts.
- **Elsewhere:** section headings reveal line by line, comparison rows settle in, documents in "What you receive" wipe in as you scroll, the guarantee stamp lands, and the how-it-works rail draws with scroll. The price card has a spotlight that follows the cursor. A thin copper progress line runs across the top. Lenis gives smooth scrolling.
- **Phones:** no pins and no scroll-jacking, just simple reveals. The bottom WhatsApp bar hides at the price card and at the closing section.
- **Reduced motion, or if the scripts fail to load:** the page is fully static and fully readable.

## Files

| File | Status |
|---|---|
| `index.html` | **Replaces** the current homepage |
| `assets/v2/home.css` | New: all homepage styles |
| `assets/v2/home.js` | New: header, menu, motion, tracking |
| `assets/v2/vendor/*.js` | New: GSAP 3.15 (core, ScrollTrigger, SplitText) and Lenis 1.3, self-hosted (~150 KB) |
| `_headers` | New: Netlify caching for the fonts and animation libraries. **If the repo already has a `_headers` file or `[[headers]]` in `netlify.toml`, merge these lines into it rather than overwriting.** |
| `assets/v2/fonts/*.woff2` | New: self-hosted Instrument Sans and Instrument Serif Italic (OFL licence) |

The new homepage no longer loads `style.css`, `site.css`, `script.js` or `site.js`. Those files stay in the repo because every other page still uses them. **Nothing should be deleted.**

## How to try it on a branch

```
git checkout -b homepage-v2
# copy index.html and the assets/v2 folder into the repo root (overwrite index.html)
git add index.html assets/v2
git commit -m "Homepage v2: new flow and design"
git push -u origin homepage-v2
```

If Netlify branch deploys or deploy previews are on, Netlify gives you a preview URL and the live site doesn't change. If you don't like it, run `git push origin --delete homepage-v2` and delete the branch locally.

## New flow

1. **Hero:** what you get, $2,000/yr and WhatsApp, all above the fold, with an illustrated set of documents (marked "Specimen").
2. **Why applications get declined:** CMRA explained once, with an honest comparison table of mailbox, PO box, registered agent and our lease.
3. **What you receive:** four deliverables, with a document panel that follows the list as you scroll on desktop.
4. **Pricing + guarantee:** one price, what's included, and the refund-or-replace promise in plain words.
5. **How it works:** four steps with real timings.
6. **Who it's for:** links to the country guides, plus founder quotes.
7. **Also from us:** LLC, ITIN ($700), bank help, and the commercial address (with UTM tags).
8. **FAQ:** address questions only. LLC and tax questions are on faq.html.
9. **Closing CTA**, then the footer.

Anchors other pages link to still work: `#pricing`, `#faq`, `#how-it-works`, `#services`, `#top`, `#contact`.

## Removed or changed content (and why)

- The 73% statistic: no source.
- The approval ticker (8 names), star ratings, and "Wei L." (that quote is about an eSIM, which isn't a product sold here).
- "IRS / bank verified" mock card, "100% Compliant", "Status: Banned", "Bulletproof", "Instant Bank Approval Confidence" and similar claims.
- Comparison rows "$400–$5,000/month", "3X shipping" and "24/7 chat": not supportable.
- "Full Stack" local-currency totals: this is an undefined bundle.
- ITIN price in the FAQ: $400 → **$700**, matching the header and JSON-LD.
- "30+ founders" and "100% success rate": removed so the page doesn't contradict itself.
- Capital One document list and "30+ Indian founders this quarter": bank-specific rules and unverified numbers.
- "No questions asked" removed from the guarantee. The promise itself is unchanged.
- LLC and tax FAQs (Wyoming vs Delaware, EIN, 5472, BOI) moved off the homepage. They are still on faq.html.
- The announcement bar is gone; the guarantee now has its own place in the pricing section.

## Kept as-is

- Google Analytics (G-6XC30M8T6Z) and Meta Pixel. WhatsApp clicks still fire `WhatsAppClick`, with the same `offer`, `button_location` and `page_path` fields.
- Every CTA also sends a GA4 event named `cta_<location>_<action>`.
- Canonical URL, OG image, Organization/Service JSON-LD. The FAQ JSON-LD now matches the visible FAQ.
- Footer links, contact details and the legal line.

## Needs the owner before going live

- [ ] **Testimonials (Arjun S., Khalid M.):** confirm they are real customers who gave permission. If not, delete the `.quotes` block.
- [ ] **Guarantee terms:** add a written refund policy page and link it from the guarantee (marked placeholder in the HTML).
- [ ] **Legal entity line:** the site says "Registered in Florida". Confirm, since other records say Wyoming.
- [ ] **BOI answer on faq.html:** check the "final rule effective August 14, 2026" wording.
- [ ] **Shared header and footer:** other pages still use the old header and footer. Restyle them after the homepage is approved, so the site feels like one site.

## Verified

Checked in Chromium at 360, 390, 430, 768, 1024, 1440 and 1920, plus reduced motion:

- No horizontal overflow at any width.
- No console errors.
- One h1 per page.
- Phone menu opens, locks scroll, and closes on Escape and on link tap.
- The hero is fully visible after scrolling back to the top.
- Buttons and standalone links are at least 44px; only inline text links are smaller.

Not tested on a real iPhone or Android device.
