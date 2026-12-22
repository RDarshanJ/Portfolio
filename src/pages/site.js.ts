// Builds /site.js, the one analytics script every page loads,
// including the standalone case studies in public/work/.
import type { APIRoute } from 'astro';
import source from '../analytics/client.js?raw';
import { analytics } from '../analytics/config';

export const GET: APIRoute = () =>
  new Response(source.replace('__GA_ID__', analytics.ga).replace('__POSTHOG_KEY__', analytics.posthog), {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  });
