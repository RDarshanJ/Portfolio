# Design rules

This file is the source of truth for how darshanrabadiya.com looks and reads. Read it before changing anything on the site. When a new decision is made, add it here in the same change.

Tokens live in `src/styles/global.css`. If a value here and a value there disagree, fix one of them so they match.

## The idea

Classic Apple. Neutral, calm, big images, lots of air. The fun comes only from the character illustrations. Everything else stays quiet so the work and the characters stand out.

## Color

| Token | Value | Use |
|---|---|---|
| `--text` | `#1d1d1f` | Headings, body text |
| `--muted` | `#6e6e73` | Secondary text, labels |
| `--gray` | `#f5f5f7` | Page background, pills |
| white | `#ffffff` | Tiles, cards, sections |
| `--blue` | `#0071e3` | Buttons, the cursor, focus ring |
| `--link` | `#0066cc` | Text links |
| `--tag` | `#b64400` | Small category labels only, rarely |
| dark tile | `#1d1d1f` | Impact tiles and big numbers |
| on dark | `#d2d2d7`, `#86868b` | Text on dark tiles |
| hairline | `#d2d2d7` | Dividers |

- No other accent colors. No gradients, no colored backgrounds for sections.
- Product colors appear only inside screenshots and prototypes.
- Green `#30d158` is used only for the "live" dot.

## Type

System font stack (SF Pro on Apple devices, Inter as fallback). Letter spacing `-0.011em` on body.

| Role | Size | Weight | Notes |
|---|---|---|---|
| Hero title | `clamp(44px, 6.2vw, 84px)` | 600 | line-height 1.02, tracking -0.035em, max 11ch |
| Page title (case study) | `clamp(40px, 5vw, 72px)` | 600 | line-height 1.05, tracking -0.03em |
| Section title | `clamp(28px, 2.7vw, 36px)` | 600 | line-height 1.1, tracking -0.02em |
| Big number | `clamp(68px, 6.4vw, 92px)` | 600 | line-height 0.9, tracking -0.05em |
| Lead | `clamp(18px, 1.8vw, 22px)` | 400 | muted, max 28ch on the hero |
| Body | `17px` | 400 | line-height 1.5, max about 62ch |
| Label | `12–13px` | 500 | muted |

- Sentence case for every heading. No title case.
- Bold only for numbers and real emphasis, never as decoration.

## Layout and spacing

- Content width `--max: 1180px`, side padding `22px`.
- Tiles: white, radius `30px`, no borders, no shadows.
- Gaps between tiles: `16–20px`. Space between big sections: `80–120px`.
- Homepage bento layouts alternate sides from one case study to the next on desktop. On phones the work stacks above the words.
- Stack to one column under `960px`.

Buttons that open a prototype always say "Try prototype", on every page.

## Panels behind mockups

One solid color per project, set in `public/panels.css`: CareAsOne is the green under the hero water (#2b6254), ASU is the footer blue (#2a628f). Pause and Check is indigo (#4b4880), set in `public/panels.css` for its homepage tile and in its own page. No gradients, blur or patterns behind mockups. ASU is not maroon on purpose: it is a concept and should not look official. Words on a color are white, the main button is white, the second one see-through. Phones get a thin light edge. Plain gray panels stay gray. A new project gets its own solid color. No labels on the mockups (no "Live prototype", no "Concept site"); the ASU tile says in its text that it is not an official site. `public/panel-water.js` adds slow light on water over that same color, tone on tone, on every colored panel: the homepage tiles and the case studies. It reacts to the cursor, and on the homepage to the phone landing. It is softer behind words and stands still for reduced motion. Gray panels stay plain. Water lives in the hero, these panels and the footer, and nowhere else.

## Closing and footer

One blue block on every page: "Let's make hard things easier", the email address with Copy email and Résumé, links, then the logo and Darshan at full width. Styles in `public/footer.css`, markup in `src/home/footer.html`, with a copy in each case study page that adds its source or ASU note. This is the only place to get in touch: every Get in touch button scrolls here (`#contact`) and never opens a mail app. Copy email says Copied. A click on the address copies it on a computer and opens the mail app on a phone.

The hero's water also moves over the footer and uncovers the travel and sports collage (`public/footer-water.js`, `public/footer-water.css`, images in `public/footer/`, one each for computer, tablet and phone). It heads for the pictures, not the plain paper: `MAP` in the script says where they are, so remake it if a collage changes. A touch makes the water spring away, a fast swipe cuts it, a click bursts it. Links stay clickable, and the footer text is repeated under the water so it is always readable.

## Small labels

No eyebrow text above headings. The heading does the work. Keep a small label only when it carries a fact the reader needs: the role and dates line at the top of a case study, a source, Before and After, or a step in a numbered set.

## Buttons

All in `public/buttons.css`, loaded last on every page. Change them there only.

- Buttons: 12px corners, 48px tall, 16px semibold, flat. Black for the one main action, grey for the rest. The main action comes first. In the header: 42px tall, 10px corners.
- Filters and tabs: pills, 40px tall, black when selected.
- Icons (menu, arrows, back to top): 46px circles.
- No green buttons, no raised edges, no outlines. Prototypes and ASU's own component samples keep their own styles.

## Components

Reuse these before making anything new. A new component gets a line here.

- `Nav`: clear bar that frosts on scroll. Logo and name left; Work, Experiments, Résumé in the middle, the current one in full ink with a short bar under it; Get in touch on the right. Phones (760px and under): logo, name and a two-line menu button top right (44px, soft grey circle so it reads as tappable). It opens a full-screen white menu: big links with the current one marked, Get in touch and LinkedIn at the bottom. The button reports open or closed, focus moves into the menu and back, Escape closes it, Tab stays inside, the page behind does not scroll. Desktop keeps the links visible, since hidden menus hurt findability most on desktop. Case study pages keep their own bar (logo, All work, Get in touch) and drop Get in touch on phones too.
- Homepage: markup in `src/home/body.html`, styles and scripts in `public/home/`. "Designer and engineer" as big type, one sentence, two buttons, his phone mockup below. The phone plays by itself and travels into the CareAsOne tile on scroll. A water blob shows the work behind the finished screen, molds around the cursor and splits. No instructions or controls for it.
- Résumé: `public/darshan-rabadiya-resume.pdf`. Replace the file to update every résumé link.
- `Hero`: the old heart hero, no longer used.
- `CaseBento`: a case study on the homepage. Desktop and tablet: three tiles (live phone or laptop, overview, impact). Phones (760px and under): one card in two parts, the work on top, then one strip of words with category pills, the headline, a role · platform · year line, one number and "Read the case study". Phone-only changes stay inside the 760px rule and never touch desktop.
- `Phone`: silver iPhone frame (`/images/frame.webp`). Holds a live prototype in an iframe or a still screen.
- `Experiments`: its own page at `/experiments/` (not on the homepage), linked from the nav and footer. The page title with filter pills beside it (All, Mobile apps, Brand campaigns, Posters), then one list, strongest piece first (the order in the file is the order on the page). White cards, each playing the piece's own demo on a loop (still poster for reduced motion, loaded only near the screen) with 2 or 3 grey tags under it: the field first (Healthcare, Transport, Food), then what it shows (AI, Voice, Camera, Motion, Brand, Poster). No titles, captions or links, and no separate page per piece. A filter can be linked, e.g. `/experiments/#campaigns`. Each piece's phone-only build lives in `public/experiments/media/<slug>/`.
- `GoCursor`: round blue arrow cursor over anything with class `.go`. Fades out in place when it leaves.
- `.pill`: gray, 28px tall, fully round. Used for categories.
- `.btn`: 44px tall, fully round, 17px text.

## Mockups and images

- Phone screens always go inside the silver `Phone` frame. Never a black frame, never a double frame.
- Never show the iOS status bar (time, wifi, signal, battery) on any screen.
- Screens are flat images or live prototypes, never tilted at random. Any angle must have a reason.
- Images as `.webp`, sized for 2x displays, under about 300 KB each.
- Character illustrations have transparent backgrounds. They are the only playful element.

## Things we never do

- Left-border-only accent stripes on cards, quotes or callouts.
- Fun colors, gradients or glowing effects.
- Emoji in headings or labels.
- Stock-photo people.
- Text inside images when it could be real text.

## Motion

- Easing `cubic-bezier(.25, .1, .25, 1)`. Durations 200–600ms.
- Motion explains something or brings a screen to life. No decorative bouncing.
- Question and selection screens inside a phone mockup must fit whole, with nothing cut off and nothing to scroll. In a phone that plays by itself, only the demo may scroll, never the visitor.
- On the homepage the live prototype only plays: no taps, no replay, no status text. It pauses when it is off screen. The hands-on version is on the case study page.
- Every homepage case study tile, phone and laptop included, is one link to its case study.
- Everything respects `prefers-reduced-motion`.

## Writing

- Simple, human, short. Write like you are telling a friend what happened.
- Lead with the result, then how you got there.
- Real numbers only, and only ones you can stand behind. Say who they apply to.
- Every headline says what you did ("Rebuilt how families find home care."), not a slogan.
- Run all copy through the humanizer before it ships: no "not X but Y", no one-line dramatic closers, no "seamless", "robust", "delve", "pivotal", no dashes as connectors.
- Role is "Product Designer".
- Contact email everywhere is darshanrabadia18@gmail.com.
- Panels and bands use the neutral grays #f5f5f7 and #ebebef with #e5e5ea hairlines, never warm stone.
- ASU Outreach Hub case study borrows the CareAsOne structure but is shaped by its own content: a laptop with phones that fan out on scroll, audience-first idea map, research table, decisions with what was turned down, Unity design system with live component specimens (buttons, audience tabs, request warning, runway, team card, file-name anatomy, FAQ, status pills), and the live concept in an overlay. No accessibility section.
- Pause and Check (`/work/pause-and-check/`) keeps the site's style with its own layout, shaped by its story: a scam call that plays beside a sticky phone, rejected designs, choices with their cost, real test memos, and three charts for the AI thinking: a decision map, a timeline and one dot per test memo. Phones on this page are shown whole, never cropped. On the homepage it is the second tile: the first layout, flipped (`.flip`), with two phones. Its guided prototype is at `/work/pause-and-check/try/`: one line says what to do next on the current screen, with the steps beside it. Both use `guide.js`. Pennywell Bank is made up.
- Every case study page has: an "All work" back pill (returns to the same spot on the homepage), section chips under the bar on small screens, a thin reading-progress line, and a back-to-top button after a screen and a half.

## Case study pages

Each case study is one file in `src/content/work/<name>.md` with images in `public/work/<name>/`. The page follows this order. Skip a section if there is nothing real to say.

1. **Cover**: client, one-line title, pills, role, platform, year, hero screen.
2. **The result**: the main number and one sentence on what changed.
3. **The problem**: what was broken and for whom. One screen of the old version if available.
4. **What I found**: research, two or three findings at most.
5. **Decisions**: each one is a short title, a sentence or two, and the screen that shows it.
6. **Before and after**: side by side in matching frames.
7. **Try it**: the live prototype, if there is one.
8. **What I'd do next**: honest and short.
9. **Next case study**: link to the next one.

## Working on the site

- Every case study or big change gets its own branch. Vercel gives it a preview link.
- Merge to `main` only when it looks right on desktop and phone. `main` is the live site.
- If something breaks, roll back in Vercel or revert the commit.

## Change log

Add a dated line whenever a rule above changes.

- 2026-12-13: First version. Homepage with hero and CareAsOne Family bento.
- 2026-12-18: CareAsOne Family case study rebuilt on a SaaS-homepage flow: result headline over fanned phones that spread on scroll, one summary card (problem, what I did, outcome, role, research), annotated old screens, results table, and the working prototype in a blurred overlay with a close button. Stone panels and the blurred backdrop replace any dark green blocks.

- Homepage hero (Dec 21, 2026): "Engineer by trade." and "Designer by heart." in Anton, edge to edge, with a red clockwork heart (photo made in ChatGPT) between them, in front of the first line and behind the second. The key winds, the gears turn (drawn live in `heart-gears.glsl`), the heart beats, then it runs down after about 17 seconds; click or hover winds it again. It stops off screen and for reduced motion. Brick red `#a63d24` is used only for the second line. One intro line, See my work and LinkedIn, two proof lines (desktop). Replaced PRODUCT DESIGNER filled with screens. Images live in `public/images/hero/`. Phones (820px and below): each line stays on one row at full width, the heart takes the height that is left, text and buttons follow with 24px and 20px gaps, and the buttons must fit the first screen at 390x664 (Safari bars showing).
- ASU case study (Dec 2026): mockups and screens first, very little text. Text only guides: a heading and one short line per section. Order: hero laptop + fact strip, the idea (before/after), every page on every screen, three key screens (big shots, one line each), small ideas grid (title only), Unity design system with live components, try it. Removed the research table, persona voices, decision tables, mistakes and posting tables.
- 2026-12-21: Experiments section added to the homepage (and the nav), starting with Refill. Very little text: a pill, a title and one line per card; the motion does the explaining.
- 2026-12-21: Experiments moved off the homepage to its own page, /experiments/. The category pill sits beside the title.
- 2026-12-21: Nav redesigned around where people go: the three links stay visible on phones, the current page is marked, and Get in touch steps aside on phones (also on case study bars).
- 2026-12-21: Phones get a menu button and full-screen menu again (his call). Experiments cards stack the mockup above the words.
- 2026-12-21: Homepage case studies go from three tiles each (device, overview, impact) to one card each: work on top, one strip of words with a single number. Shorter to scan, about 40% less scrolling on phones.
- 2026-12-21: Experiments show the mockups only. Removed the Refill page (/experiments/refill/) and all card text.

- 2026-12-21: Added Meter (street parking: scan the sign, pay only for paid hours, reminder) to Experiments, next to Refill. Phone-only build at /experiments/media/meter/ (preview mode, noindex).
- 2026-12-21: Experiment cards hide the still poster once the live demo loads, so two phones never overlap. Meter time wheel lines up at any zoom.
- 2026-12-21: Embedded demos set text-size-adjust to 100% so phone browsers stop enlarging text inside the shrunken mockups.
- 2026-12-21: Added the Speed climbing poster to Experiments. The 15 paints itself up the wall in 4.54 s, the men's record, then holds. An odd last card now takes the full row.
- 2026-12-21: Added Nod (AI) and Downpour (retail) to Experiments: campaign pieces that play their own taps. Experiments are grouped by type with filter pills, and each card has one field pill. Cards go back to the still poster when scrolled away.
- 2026-12-21: Nod's dog no longer fades between photos. A mesh bends one pose into the next (WebGL), with springs for the head, ears that trail, breathing and a blink. Without WebGL or with reduced motion, the still photo stays.
- 2026-12-21: Speed climbing poster fills its card edge to edge, like Nod and Downpour. It has a 16:9 layout for a full row and a 4:5 layout for phones and half cards, with only text that reads at card size.
- 2026-12-21: Homepage case studies are back to three tiles on desktop and tablet. The shorter card is for phones only.
- 2026-12-22: Added Pith (food: a glass that shows the inside of a fruit) to Experiments, under Mobile apps. It is the real app playing its own touches (WebGL, no video), on white in the silver iPhone. As the third card it takes the full row.
- 2026-12-22: Removed the desert painting from the footer on every page (his call). The clock and links stay. The image file is still in public/images/studio/ in case it comes back.
- 2026-12-22: Added Plume (habits: a day-100 celebration) to Experiments, under Mobile apps. An egg cracks along the same lines it breaks on, the peacock bursts out, and his late feather rolls 99 to 100. All drawn in code on one canvas, no video. Four phones now sit two by two.
- 2026-12-22: Speed climbing poster now uses the women's record, 5.99 s (Kraków, 4 July 2026), because the climber is a woman. It showed the men's 4.54 s by mistake. Text about a person in a picture must match that person.
- 2026-12-22: Never fill text with a photo using background-clip on a demo: Safari dropped the giant 15 on iPhones. Use a transparent image, and check demos in Safari as well as Chrome.
- 2026-12-22: Homepage case studies just play. Removed the tap-to-try text, replay button and live site link; a click anywhere on any tile opens the case study.
- 2026-12-22: Removed the round clock from the footer on every page (his call). The small local time line under Phoenix, Arizona stays.
- 2026-12-24: Added the Foam, your way ordering demo to Experiments (Mobile apps). Mockup only. Its full case study stays on its own Vercel site (starbucks-foam) and is not linked from here.
- 2026-12-27: Added Your turn (ride booking for a parent: a voice helper that books, and only a tap can pay) to Experiments, under Mobile apps. The real prototype plays a whole trip on its own, on white in the silver iPhone. It is the first piece that talks: silent by default, heard only while the pointer is on that mockup (or after a tap on phones), and silent again on leaving, scrolling away or switching tab. A round sound button sits in the card's corner. Six phones now sit two by two.
- 2026-12-27: Experiments are one list ranked by impact, not three groups. Ranking: real problem and judgement about AI first, then depth of interaction, then craft. Every piece has 2 or 3 tags from one shared set of words, ready for a tag filter later. The type pills still filter.
