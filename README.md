# darshanrabadiya.com

My portfolio. Built with [Astro](https://astro.build), hosted on Vercel, backed up on GitHub.

## How it's organized

```
src/
  content/work/        one file per case study (this is what you edit most)
  components/          Nav, Hero, CaseBento (the 3 tiles), Phone, GoCursor, Footer
  layouts/Base.astro   page wrapper: head, nav, footer, cursor
  pages/
    index.astro        homepage: hero + a bento for every case study
    work/[slug].astro  case study page, for studies hosted on this site
    404.astro
  styles/global.css    colors, fonts, buttons
  site.ts              name, email, LinkedIn
public/
  images/              hero illustration, silver phone frame
  prototypes/          working prototypes shown inside the phone
```

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install      # once
npm run dev      # opens http://localhost:4321 and reloads as you edit
npm run build    # the same build Vercel runs; fix any errors before pushing
```

## Add a case study

1. Copy `src/content/work/careasone-family.md` and rename it, for example `clarity.md`.
   The file name becomes the page address: `/work/clarity/`.
2. Edit the fields at the top:
   - `order` sets the position on the homepage (1 is first). Case studies alternate sides automatically.
   - `title` says what you did, not just the product name.
   - `tags` are up to 4 category pills.
   - `impact`, `before`, `after` and `note` fill the black tile. Use real numbers only.
   - `caseStudyUrl` links somewhere else. Remove it to publish the text below the `---` as a page on this site.
3. For the phone, either
   - put a working prototype in `public/prototypes/<name>/index.html` and set `prototype.src` to `/prototypes/<name>/`, or
   - put a screenshot in `public/images/` and set `screen: /images/<file>.webp`.
4. Set `draft: true` to hide a case study while you work on it.

## Publish a change

Every change goes through GitHub, which keeps a full history of the site.

```bash
git checkout -b add-clarity          # work on a branch
git add -A
git commit -m "Add Clarity case study"
git push -u origin add-clarity
```

- Vercel builds a **preview link** for the branch. Check it on desktop and phone.
- On GitHub, open a pull request and merge it into `main`. The live site updates in about a minute.
- Small fixes can go straight to `main` if you prefer.

## Undo a change

- **Quick:** in Vercel, open Deployments, pick the last good one and choose "Promote to Production" (or "Instant Rollback").
- **Permanent:** on GitHub, open the commit and click "Revert", or run `git revert <commit>` and push.

Every version of the site stays in the GitHub history, so nothing is ever lost.

## Hosting setup (done once)

1. In [Vercel](https://vercel.com), choose **Add New → Project**, import this GitHub repo and click Deploy.
   Vercel detects Astro on its own. Build command `npm run build`, output folder `dist`.
2. In the project, go to **Settings → Domains** and add `darshanrabadiya.com`. Accept the offer to add `www` too.
3. At your domain registrar, add the DNS records Vercel shows (an `A` record for `darshanrabadiya.com`
   and a `CNAME` for `www`). Delete any old `A`/`AAAA` records for the bare domain first.
4. HTTPS turns on by itself once DNS has updated.

The free Hobby plan is for personal, non-commercial sites, which a portfolio is.

## Analytics

Google Analytics and PostHog run from one script, `src/analytics/client.js`, served as `/site.js`.
Events, tracked links and settings are in [docs/ANALYTICS.md](docs/ANALYTICS.md).
A standalone page in `public/` needs `<script defer src="/site.js"></script>` in its head. Prototypes and experiments don't.

## Notes

- The CareAsOne prototype in `public/prototypes/careasone-family/` is a copy of the Onboarding v2 prototype with
  a few additions for this site: it hides the project intro and design notes, fits the phone screen, and plays a
  demo until a visitor taps it. To update it, replace the file and keep the block marked `Portfolio embed`.
- Mockups never show the iOS status bar.
