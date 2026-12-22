# Analytics

Google Analytics (GA4) shows traffic. PostHog shows behavior: funnels, heatmaps, replays, errors.
Both are on free plans. Never add a card to PostHog: without one, usage stops at the free limit instead of billing.

- IDs: `src/analytics/config.ts`. They are public by design.
- Code: `src/analytics/client.js`, built as `/site.js`.
- Both tools load after the visitor first moves, scrolls or taps, or 5 seconds after the page loads, so they don't slow the hero.
  Someone who leaves sooner without touching anything isn't counted.
- PostHog traffic goes through `/ph` (see `vercel.json`).

## Don't count me

Open https://www.darshanrabadiya.com/?me=1 once in every browser I use. `?me=0` undoes it.

## Links for job applications

Use a different link for each application, then filter by campaign to see if it was opened.
Company and role only, never a person's name. Lowercase, with hyphens.

| Where | Link |
| --- | --- |
| Resume PDF | `https://www.darshanrabadiya.com/?utm_source=resume&utm_medium=pdf&utm_campaign=company-role` |
| Application form | `https://www.darshanrabadiya.com/?utm_source=application&utm_medium=form&utm_campaign=company-role` |
| Cold email | `https://www.darshanrabadiya.com/?utm_source=email&utm_medium=outreach&utm_campaign=company-role` |
| LinkedIn profile | `https://www.darshanrabadiya.com/?utm_source=linkedin&utm_medium=profile` |
| LinkedIn message | `https://www.darshanrabadiya.com/?utm_source=linkedin&utm_medium=message&utm_campaign=company-role` |

To send someone straight to a case study, put the same ending on `/work/careasone/`.

## Events

Every event has `page` and `project` (`careasone`, `asu-outreach-hub` or `none`).

| Event | When | Extra |
| --- | --- | --- |
| `contact_click` | Email, LinkedIn or Copy email | `method`, `location` |
| `case_study_open` | A link to a case study | `source` |
| `case_study_section_view` | A section on screen for 1 second, once per visit to the page | `section`, `position` |
| `case_study_complete` | Last section seen and 30 seconds with the page in view | `seconds` |
| `prototype_open` | The prototype or live concept opens in its overlay | |
| `prototype_interact` | First real tap inside a prototype. The self-playing demo doesn't count | |
| `live_site_open` | Visit the live site | `location` |
| `next_project_click` | Next project, at the end of a case study | `to` |
| `experiment_filter` | A filter on Experiments | `type` |
| `hero_heart_click` | Winding the heart | |
| `page_not_found` | The 404 page | |

New case studies are picked up on their own if they live under `/work/<name>/` and their sections have an `id`.

## Privacy

- Europe, going by the browser's time zone: nothing loads until the visitor accepts.
- Elsewhere: on, with an off switch at `/privacy/`.
- Global Privacy Control: nothing loads.
- Preview links and localhost: events are printed in the console and never sent. In a European time zone, add `?ask=1` to see the notice.
- Replays hide typed text, prototypes, the clock and the custom cursor.
- To stop replays without a deploy: PostHog > Settings > Session replay > Record user sessions.
