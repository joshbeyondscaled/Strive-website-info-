# Compete Programme Scorecard

Original test and re-test for The Compete Programme (CrossFit Cottam Compete), in the Compete slide branding.
Built from `beyond-scaled/scorecard-template/` (page settings: `pages.py` → `COMPETE`, `compete-config.js`, `compete-brand.css`; then `python3 build.py`).

| File | What it is |
|---|---|
| `index.html` | Preview (open in a browser) |
| `ghl-paste.html` | The same page, ready for a GHL Custom Code element or a jsDelivr loader |

## What it does
- Seven scored tests, each 0–6, total out of 42: row total (250 m, 500 m and 1000 m with 3:00 rests; the three splits are entered and shown but not scored, and the total fills in from them + 6:00), 25.1 (Josh's own version, total reps), DT for max load, chest to bar, toes to bar, double unders (total of 5 unbroken sets, 1:00 rest), burpee test. Each test has a box for the actual result (time, rounds, kg, reps): typing it picks the level automatically (cuts in `auto` per test in compete-config.js; C2B and T2B ask for the version first).
- Radar chart; on the re-test the original test shows in blue (dashed) under the re-test in orange, with per-test "was" scores.
- **Read-out** under the score card: strengths, biggest gaps and where to focus over the coming weeks, by pillar
  (engine, strength, gymnastics, mixed modal). It's worked out on the phone from the scores, so it's instant, free and private.
- **No form:** athletes screenshot the card and read-out and upload them, with their videos, to the test session in CoachRx.
  Scores are saved in the browser on their phone, so the re-test can draw the original test. Different phone or cleared browser?
  They tap their original levels in by hand (or you send `?mode=retest&d1=3,4,2,5,3,4,2,5,3`).

- **Test by test** section under the read-out: a bar per test showing the 0–6 bands, where they sit (white outline),
  their original level on the re-test, and the next band to aim for.
- **Install card:** athletes can add the page to their home screen or desktop and open it like an app
  (iPhone: Share → Add to Home Screen; Chrome/Edge/Android: Install button or browser menu).
- **Save to my coach** (once `FORM` in `compete-config.js` is set): opens the GHL "Compete Scorecard" form pre-filled with
  name, email, division, test, score, the six levels (`compete_levels`) and the detail. Send the re-test link as
  `https://www.joshreilly.co.uk/competescores?mode=retest&div={{contact.compete_division}}&d1={{contact.compete_levels}}&name={{contact.first_name}}&email={{contact.email}}`
  and the original test shows on the chart on any phone. Re-test levels save to `compete_retest_levels`, so they never overwrite the original.

- **Download PDF** (once every test has a level): prints a one-page, white results sheet (name, division, test date, total /36, objective strengths / gaps / focus areas, how-to-read and why-we-test notes,
  each test's level, the chart, and the original-test comparison on a re-test) via the phone's Print → Save as PDF.
  The test date is remembered on the phone; a link can set it with `&date=YYYY-MM-DD`.

## Results email (GHL)
After the original test form is submitted, GHL emails the athlete their scores (total, division and the per-test detail) with two buttons:
- **View my results** (fixed, opens the score card and chart from their saved levels):
  `https://www.joshreilly.co.uk/competescores?mode=baseline&div={{contact.compete_division}}&d1={{contact.compete_levels}}&name={{contact.first_name}}`
- **My re-test link**:
  `https://www.joshreilly.co.uk/competescores?mode=retest&div={{contact.compete_division}}&d1={{contact.compete_levels}}&name={{contact.first_name}}&email={{contact.email}}`

## Before launch
- [x] All level bands agreed with Josh (6 Dec 2026). Men and women have separate bands except 25.1.
- [x] Burpee bands confirmed (level 3 = 8:30–9:30)
- [x] Women's bands agreed
- [ ] `[CHECK]` read-out wording and focus advice
- [x] `FORM` = GHL Compete Scorecard form link (sfzHsT4TKR2OyQ0gABiT)
- [x] Privacy policy and terms links in the footer
