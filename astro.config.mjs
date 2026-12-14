// @ts-check
import { defineConfig } from 'astro/config';

// Static site. Vercel builds it with `npm run build` and serves the `dist` folder.
export default defineConfig({
  site: 'https://darshanrabadiya.com',
  trailingSlash: 'ignore',
});
