/* Analytics for darshanrabadiya.com. Events and rules are listed in docs/ANALYTICS.md. */
(() => {
  // Prototypes and experiments run in iframes. Counting there would double the page views.
  if (window.top !== window.self || window.__visits) return;
  window.__visits = true;

  const GA = '__GA_ID__';
  const PH = '__POSTHOG_KEY__';
  const LIVE = /^(www\.)?darshanrabadiya\.com$/.test(location.hostname);
  const doc = document;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* storage blocked */ } },
  };

  /* ---------- may this visit be counted? ---------- */
  const me = new URLSearchParams(location.search).get('me');
  if (me === '1') store.set('visits-me', '1');
  if (me === '0') store.set('visits-me', null);

  const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
  const askFirst = /^(Europe\/|Arctic\/|Atlantic\/(Azores|Canary|Faroe|Faeroe|Madeira|Reykjavik|Jan_Mayen)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|Indian\/(Reunion|Mayotte)|America\/(Martinique|Guadeloupe|Cayenne|Marigot|St_Barthelemy)|(GB|Eire|Iceland|Poland|Portugal)$)/.test(zone);
  const gpc = navigator.globalPrivacyControl === true;

  // 'on', 'ask', or the reason it is off
  const state = () => {
    if (store.get('visits-me')) return 'off-me';
    if (gpc) return 'off-gpc';
    const choice = store.get('visits-ok');
    if (choice === 'no') return 'off-choice';
    if (choice === 'yes') return 'on';
    return askFirst ? 'ask' : 'on';
  };

  const forget = () => {
    try {
      Object.keys(localStorage).filter((k) => /^(ph_|__ph)/.test(k)).forEach((k) => localStorage.removeItem(k));
      Object.keys(sessionStorage).filter((k) => /^(ph_|__ph|visits-)/.test(k)).forEach((k) => sessionStorage.removeItem(k));
    } catch { /* storage blocked */ }
    doc.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^(_ga|ph_|__ph)/.test(n)).forEach((n) => {
      ['', `; domain=${location.hostname}`, '; domain=.darshanrabadiya.com'].forEach((d) => {
        doc.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
      });
    });
  };

  /* ---------- sending ---------- */
  const EMAIL = /[\w.+-]+(@|%40)[\w-]+\.[\w.-]+/gi;
  const waiting = { ga: [], ph: [] }; // events that happened before each tool loaded
  const ready = { ga: false, ph: false };
  let started = false;

  const toGa = ([name, props]) => window.gtag('event', name, props);
  const toPh = ([name, props, at]) => window.posthog.capture(name, props, { timestamp: new Date(at) });
  const flush = (tool, send) => { ready[tool] = true; waiting[tool].splice(0).forEach(send); };

  const projectOf = (path) => (path.match(/^\/work\/([^/]+)/) || [])[1] || 'none';

  const track = (name, props = {}) => {
    const s = state();
    if (s !== 'on') return;
    const event = [name, { page: location.pathname, project: projectOf(location.pathname), ...props }, Date.now()];
    if (!LIVE) { console.info('[analytics preview]', name, event[1]); return; }
    if (GA) ready.ga ? toGa(event) : waiting.ga.push(event);
    if (PH) ready.ph ? toPh(event) : waiting.ph.push(event);
  };

  const load = (src, done) => {
    const el = doc.createElement('script');
    el.src = src; el.async = true; el.onload = done;
    doc.head.append(el);
  };

  // Things that move all the time, or are pages of their own, stay out of session replays.
  const hideFromReplay = () => doc.querySelectorAll('.aclock, .go-cursor, iframe').forEach((el) => el.classList.add('ph-no-capture'));

  const start = () => {
    if (started || !LIVE || state() !== 'on') return;
    started = true;

    if (GA) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      // Nothing here runs until the visit may be counted. Ads are never allowed.
      window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      window.gtag('js', new Date());
      // If the visitor clicked on quickly, credit the link that brought them to the first page.
      const first = waiting.ga.find(([name]) => name === 'page_view');
      const q = first ? new URL(first[1].page_location).searchParams : new URLSearchParams();
      const from = q.get('utm_source')
        ? { campaign_source: q.get('utm_source'), campaign_medium: q.get('utm_medium') || '(not set)', campaign_name: q.get('utm_campaign') || '(not set)' }
        : {};
      window.gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false, ...from });
      load(`https://www.googletagmanager.com/gtag/js?id=${GA}`, () => flush('ga', toGa));
    }

    if (PH) {
      hideFromReplay();
      load('/ph/static/array.js', () => {
        if (!window.posthog || !window.posthog.init) return;
        window.posthog.init(PH, {
          api_host: '/ph',
          ui_host: 'https://us.posthog.com',
          defaults: '2026-08-30',
          person_profiles: 'identified_only',
          capture_heatmaps: true,
          capture_dead_clicks: true,
          capture_exceptions: true,
          capture_performance: { web_vitals: true },
          session_recording: { maskAllInputs: true },
          before_send: (e) => {
            if (!e || e.event === '$snapshot') return e;
            try { return JSON.parse(JSON.stringify(e).replace(EMAIL, '[email]')); } catch { return e; }
          },
        });
        flush('ph', toPh);
      });
    }
  };

  // The page and its opening animation come first. Analytics loads once the visitor
  // does something, or 5 seconds after the page has loaded, whichever is sooner.
  const startWhenIdle = () => {
    const signs = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll'];
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      signs.forEach((t) => removeEventListener(t, go, true));
      window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300);
    };
    const wait = () => {
      signs.forEach((t) => addEventListener(t, go, { capture: true, passive: true }));
      setTimeout(go, 5000);
    };
    doc.readyState === 'complete' ? wait() : addEventListener('load', wait, { once: true });
  };

  const byTime = (a, b) => a[2] - b[2];
  // Left before a tool loaded: hand this page view and its events to the next page on this site,
  // so a quick click never loses the tracked link that brought someone here.
  addEventListener('pagehide', () => {
    if (!LIVE || state() !== 'on') return;
    const left = { ga: [], ph: [] };
    const opened = Math.round(performance.timeOrigin);
    if (GA && !ready.ga) {
      left.ga = [['page_view', { page_location: location.href, page_referrer: doc.referrer, page_title: doc.title }, opened], ...waiting.ga];
    }
    if (PH && !ready.ph) {
      const utm = {};
      new URLSearchParams(location.search).forEach((v, k) => { if (k.startsWith('utm_')) utm[k] = v; });
      left.ph = [['$pageview', { $current_url: location.href, $pathname: location.pathname, $referrer: doc.referrer || '$direct', title: doc.title, ...utm }, opened], ...waiting.ph];
    }
    if (!left.ga.length && !left.ph.length) return;
    try { sessionStorage.setItem('visits-left', JSON.stringify({ ga: left.ga.sort(byTime).slice(0, 40), ph: left.ph.sort(byTime).slice(0, 40) })); } catch { /* storage blocked */ }
    waiting.ga = []; waiting.ph = [];
  });

  /* ---------- clicks ---------- */
  const place = (el) => {
    if (el.closest('.mmenu')) return 'menu';
    if (el.closest('footer, .talk, .stalk')) return 'footer';
    if (el.closest('nav:not(.pnext), .pnav')) return 'nav';
    if (projectOf(location.pathname) !== 'none') return 'case_study';
    return el.closest('.hero') ? 'hero' : 'page';
  };
  const tile = (el) => {
    const t = [['.t-phone', 'mockup'], ['.t-over', 'overview'], ['.t-impact', 'impact'], ['.info', 'mobile_card'], ['.bento', 'mockup']].find(([sel]) => el.closest(sel));
    return t ? t[1] : place(el);
  };

  const onClick = (e) => {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const el = e.target instanceof Element && e.target.closest('a, button');
    if (!el) return;

    if (el.matches('button')) {
      if (el.matches('.copy, .scopy')) track('contact_click', { method: 'copy_email', location: place(el) });
      else if (el.matches('[data-open]')) track('prototype_open');
      else if (el.matches('.filters [data-show]')) track('experiment_filter', { type: el.dataset.show });
      else if (el.matches('.hero .heart')) track('hero_heart_click');
      return;
    }

    let url;
    try { url = new URL(el.href, location.href); } catch { return; }
    if (url.protocol === 'mailto:') return track('contact_click', { method: 'email', location: place(el) });
    if (/(^|\.)linkedin\.com$/.test(url.hostname)) return track('contact_click', { method: 'linkedin', location: place(el) });
    if (url.hostname === 'asu-outreach-hub-concept.vercel.app') return track('live_site_open', { project: 'asu-outreach-hub', location: place(el) });
    const to = projectOf(url.pathname);
    if (url.origin !== location.origin || to === 'none' || url.pathname === location.pathname) return;
    if (el.closest('.pnext')) track('next_project_click', { to });
    else track('case_study_open', { project: to, source: tile(el) });
  };
  // Capture phase, because some buttons stop the click from travelling up.
  doc.addEventListener('click', onClick, true);
  doc.addEventListener('auxclick', onClick, true);

  /* ---------- prototypes: the first real tap, never the demo that plays itself ---------- */
  doc.querySelectorAll('iframe.proto, #pmfr').forEach((frame) => {
    let used = false;
    const use = (e) => {
      if (used || (e && !e.isTrusted)) return;
      used = true;
      const bento = frame.closest('.bento');
      const link = bento && bento.querySelector('a[href*="/work/"]');
      track('prototype_interact', link ? { project: projectOf(new URL(link.href).pathname) } : {});
    };
    const listen = () => {
      let inner = null;
      try { inner = frame.contentDocument; } catch { /* another site */ }
      if (inner) ['pointerdown', 'keydown'].forEach((t) => inner.addEventListener(t, use, true));
    };
    frame.addEventListener('load', listen);
    listen();
    // A prototype on another site can't be listened to, but clicking into it moves focus there.
    addEventListener('blur', () => setTimeout(() => {
      if (doc.activeElement !== frame) return;
      let inner = null;
      try { inner = frame.contentDocument; } catch { /* another site */ }
      if (!inner) use();
    }));
  });

  /* ---------- reading a case study ---------- */
  const readCaseStudy = () => {
    if (projectOf(location.pathname) === 'none') return;
    const sections = [...doc.querySelectorAll('section[id]')].filter((s) => !s.matches('.hero') && !s.closest('footer'));
    if (!sections.length) return;
    const seen = new Map();
    const last = sections[sections.length - 1];
    let ticks = 0;
    let complete = false;
    const timer = setInterval(() => {
      if (doc.hidden || state() !== 'on') return;
      ticks += 1; // half seconds with the page in view
      const overlay = doc.getElementById('pm');
      if (!overlay || overlay.hidden) {
        sections.forEach((s) => {
          if (seen.get(s) === 2) return;
          const r = s.getBoundingClientRect();
          const shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
          const enough = r.height > 0 && (shown >= r.height / 2 || shown >= innerHeight / 2);
          seen.set(s, enough ? (seen.get(s) || 0) + 1 : 0);
          if (seen.get(s) === 2) track('case_study_section_view', { section: s.id, position: sections.indexOf(s) + 1 });
        });
      }
      if (!complete && seen.get(last) === 2 && ticks >= 60) {
        complete = true;
        track('case_study_complete', { seconds: Math.round(ticks / 2) });
      }
      if (complete && sections.every((s) => seen.get(s) === 2)) clearInterval(timer);
    }, 500);
  };

  /* ---------- the question, only where it has to be asked first ---------- */
  const ask = () => {
    const box = doc.createElement('section');
    box.className = 'visit-ask';
    box.setAttribute('aria-label', 'Analytics choice');
    box.innerHTML = `<style>
      .visit-ask{position:fixed;z-index:80;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:min(360px,calc(100vw - 32px));box-sizing:border-box;padding:18px 20px 20px;border-radius:22px;background:#fff;background:light-dark(#fff,#1b2321);color:#1c1d1b;color:light-dark(#1c1d1b,#eef2f0);box-shadow:0 0 0 1px rgba(28,29,27,.08),0 18px 40px -18px rgba(20,30,28,.45);font:400 15px/1.45 Geist,Inter,-apple-system,sans-serif}
      .visit-ask p{margin:0 0 14px}.visit-ask a{color:inherit;text-decoration:underline;text-underline-offset:3px}
      .visit-ask div{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .visit-ask button{min-height:44px;border:0;border-radius:999px;background:#ebebef;background:light-dark(#ebebef,#2c3633);color:inherit;font:500 15px/1 Geist,Inter,-apple-system,sans-serif;cursor:pointer}
      .visit-ask button:hover{background:#dedee3;background:light-dark(#dedee3,#38433f)}
      .visit-ask button:focus-visible,.visit-ask a:focus-visible{outline:3px solid #4f8a77;outline-offset:2px}
    </style><p>Can I count this visit? I use analytics to see which work people read. <a href="/privacy/">Privacy</a></p><div><button type="button" data-ok="no">Decline</button><button type="button" data-ok="yes">Accept</button></div>`;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ok]');
      if (!b) return;
      store.set('visits-ok', b.dataset.ok);
      box.remove();
      begin();
    });
    doc.body.append(box);
  };

  /* ---------- the switch on the privacy page ---------- */
  const privacySwitch = () => {
    const btn = doc.querySelector('[data-visit-switch]');
    const text = doc.querySelector('[data-visit-state]');
    if (!btn || !text) return;
    const s = state();
    text.textContent = {
      on: 'Your visits are being counted.',
      ask: 'Your visits are not being counted.',
      'off-choice': 'Your visits are not being counted.',
      'off-gpc': 'Your browser asks sites not to track you, so your visits are not being counted.',
      'off-me': 'This browser is marked as mine, so its visits are not counted.',
    }[s];
    btn.hidden = s === 'off-gpc' || s === 'off-me';
    btn.textContent = s === 'on' ? 'Stop counting my visits' : 'Count my visits';
    btn.addEventListener('click', () => {
      const next = state() === 'on' ? 'no' : 'yes';
      store.set('visits-ok', next);
      if (next === 'no') {
        if (GA) window[`ga-disable-${GA}`] = true;
        if (ready.ph) window.posthog.opt_out_capturing();
        forget();
      }
      location.reload();
    });
  };

  let counted = false;
  function begin() {
    if (counted || state() !== 'on') return;
    counted = true;
    try {
      const left = JSON.parse(sessionStorage.getItem('visits-left') || 'null');
      sessionStorage.removeItem('visits-left');
      if (left && LIVE) { waiting.ga.unshift(...left.ga); waiting.ph.unshift(...left.ph); }
    } catch { /* nothing to pick up */ }
    if (doc.querySelector('.nf')) track('page_not_found');
    readCaseStudy();
    startWhenIdle();
  }

  const s = state();
  if (s.startsWith('off')) forget();
  if (s === 'ask' && (LIVE || new URLSearchParams(location.search).has('ask'))) ask();
  privacySwitch();
  begin();
})();
