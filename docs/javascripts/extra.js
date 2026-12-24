/* EmailVerify — site behaviour.
 *
 * Loaded once per full page load. With `navigation.instant` the <body> is
 * swapped without re-running this file, so everything here is bound to
 * `document` (delegation) or to `document.body` (observer) rather than to
 * elements that get replaced.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
   * Click-to-load video.
   *
   * The video is a file on this site, so playing it contacts nobody else. It
   * is several megabytes, so the player is only created on click and the
   * page itself loads just the poster frame.
   * ------------------------------------------------------------------ */
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-ev-video]');
    if (!button) return;
    // The second click of a double-click is not a choice to play: when the
    // first one closes the consent banner above the video, the second lands
    // here. Only a single click (or Enter/Space, detail 0) starts the video.
    if (event.detail > 1) return;

    var container = button.closest('.ev-video');
    if (!container) return;

    var poster = container.querySelector('img');
    var video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.title = button.getAttribute('data-ev-title') || 'Video';
    if (poster) video.poster = poster.src;

    var captions = button.getAttribute('data-ev-captions');
    if (captions) {
      var track = document.createElement('track');
      track.kind = 'captions';
      track.srclang = 'en';
      track.label = 'English';
      track.src = captions;
      video.appendChild(track);
    }
    video.src = button.getAttribute('data-ev-video');

    container.innerHTML = '';
    container.appendChild(video);
    video.focus();
    // A browser that refuses to start it leaves the controls to the visitor.
    var started = video.play();
    if (started) started.catch(function () {});
  });

  /* ------------------------------------------------------------------
   * Escape closes the search overlay, wherever focus is.
   *
   * A shared search link (/?q=…) opens the search over a dimmed backdrop
   * that catches every click; the UX check found Escape left it open. Close
   * it through Material's own toggle and its change event, so the theme
   * cleans up (such as dropping ?q= from the address) as on its own close.
   * ------------------------------------------------------------------ */
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    var toggle = document.querySelector('[data-md-toggle="search"]');
    if (!toggle || !toggle.checked) return;
    toggle.checked = false;
    toggle.dispatchEvent(new Event('change'));
    var active = document.activeElement;
    if (active && active !== document.body && typeof active.blur === 'function') active.blur();
  });

  /* ------------------------------------------------------------------
   * Re-broadcast palette changes.
   *
   * Material rewrites `data-md-color-scheme` on <body> when the header
   * toggle is used. Canvas-based widgets (the Chart.js graphs on the
   * statistics page) read their colours from CSS variables at construction
   * time and cannot repaint themselves, so give them a hook.
   * ------------------------------------------------------------------ */
  var lastScheme = document.body.getAttribute('data-md-color-scheme');

  new MutationObserver(function () {
    var scheme = document.body.getAttribute('data-md-color-scheme');
    if (scheme === lastScheme) return;
    lastScheme = scheme;
    document.dispatchEvent(new CustomEvent('ev:scheme-change', { detail: { scheme: scheme } }));
  }).observe(document.body, { attributes: true, attributeFilter: ['data-md-color-scheme'] });

  /* ------------------------------------------------------------------
   * Website analytics (PostHog, cookieless) — only with consent.
   *
   * Answers one question: which pages and which referrers lead to someone
   * clicking "Add to Discord". Nothing is loaded until the visitor clicks
   * "Allow" in the consent banner; "Decline" (or withdrawing later via the
   * "Privacy settings" link in the footer) keeps PostHog off entirely.
   *
   * Even with consent, `persistence: 'memory'` keeps every identifier in the
   * page's memory, so nothing is written to cookies or storage; a full reload
   * is a new, anonymous visitor. The only thing stored on the device is the
   * choice itself, which is strictly necessary to honour it. Instant
   * navigation keeps the page alive, so the landing page and its UTM tags stay
   * attached to clicks later in the same visit.
   *
   * Configured in mkdocs.yml; the privacy policy (legal/datenschutz, section
   * 4.1) describes exactly this — keep them in step.
   * ------------------------------------------------------------------ */
  var analytics = null;
  try {
    var configNode = document.getElementById('ev-analytics');
    if (configNode) analytics = JSON.parse(configNode.textContent);
  } catch (e) {
    analytics = null;
  }
  var analyticsAvailable = !!(analytics && analytics.key && analytics.host);

  // Bump the version to ask everyone again after a material change to what is
  // collected (and update the privacy policy with it).
  var CONSENT_KEY = 'ev-analytics-consent';
  var CONSENT_VERSION = 1;

  function readConsent() {
    try {
      var stored = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
      return stored && stored.v === CONSENT_VERSION ? stored.choice : null;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(choice) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: CONSENT_VERSION, choice: choice, at: new Date().toISOString() }));
    } catch (e) {
      // Storage blocked (private mode, strict settings): the choice holds for
      // this page only, and the banner asks again next time. Never assume yes.
    }
  }

  function doNotTrack() {
    return navigator.doNotTrack === '1' || window.doNotTrack === '1';
  }

  var analyticsStarted = false;

  function startAnalytics() {
    if (analyticsStarted || !analyticsAvailable) return;
    analyticsStarted = true;

    var script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = analytics.host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
    script.onload = function () {
      var lib = window.posthog;
      if (!lib || typeof lib.init !== 'function') return;
      lib.init(analytics.key, {
        api_host: analytics.host,
        persistence: 'memory',
        person_profiles: 'identified_only',
        capture_pageview: 'history_change',
        capture_pageleave: false,
        autocapture: false,
        disable_session_recording: true,
        disable_surveys: true,
        advanced_disable_flags: true,
        respect_dnt: true,
        mask_personal_data_properties: true
      });
      var params = new URLSearchParams(location.search);
      lib.register({
        landing_page: location.pathname,
        landing_referrer: document.referrer || null,
        landing_utm_source: params.get('utm_source'),
        landing_utm_medium: params.get('utm_medium'),
        landing_utm_campaign: params.get('utm_campaign')
      });
    };
    document.head.appendChild(script);
  }

  // Withdrawing while PostHog runs reloads the page rather than calling its
  // opt-out: that would write PostHog's own entry to storage, and a page
  // loaded with "denied" stored never loads PostHog in the first place.
  function stopAnalytics() {
    if (analyticsStarted) location.reload();
  }

  function track(event, properties) {
    var ph = window.posthog;
    if (!ph || !ph.__loaded || readConsent() !== 'granted') return;
    // The click usually navigates away at once; a beacon survives the unload.
    ph.capture(event, properties, { transport: 'sendBeacon' });
  }

  /* Consent banner. Non-modal, both choices equally prominent, nothing
   * pre-selected. English, like the rest of the site. */
  var CONSENT_TEXT = {
    title: 'Help us improve EmailVerify',
    body: 'With your consent we measure which pages and links lead people to add EmailVerify, using PostHog (EU cloud). You can withdraw any time via “Privacy settings” at the bottom of each page.',
    // Hidden on phones (extra.css), where the banner must stay small enough
    // not to cover the page's main button. The withdrawal sentence above stays.
    more: 'No cookies, no profiles, nothing stored on your device for analytics.',
    policy: 'Privacy policy',
    allow: 'Allow analytics',
    deny: 'Decline'
  };

  function showConsentBanner() {
    if (!analyticsAvailable || document.getElementById('ev-consent')) return;

    var banner = document.createElement('div');
    banner.id = 'ev-consent';
    banner.className = 'ev-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-labelledby', 'ev-consent-title');

    var title = document.createElement('p');
    title.id = 'ev-consent-title';
    title.className = 'ev-consent__title';
    title.textContent = CONSENT_TEXT.title;

    var body = document.createElement('p');
    body.className = 'ev-consent__body';
    body.textContent = CONSENT_TEXT.body + ' ';
    var more = document.createElement('span');
    more.className = 'ev-consent__more';
    more.textContent = CONSENT_TEXT.more + ' ';
    body.appendChild(more);
    if (analytics.privacy) {
      var policy = document.createElement('a');
      policy.href = analytics.privacy;
      policy.textContent = CONSENT_TEXT.policy;
      body.appendChild(policy);
    }

    var actions = document.createElement('div');
    actions.className = 'ev-consent__actions';
    [['granted', CONSENT_TEXT.allow], ['denied', CONSENT_TEXT.deny]].forEach(function (option) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'ev-consent__button';
      button.setAttribute('data-ev-consent', option[0]);
      button.textContent = option[1];
      actions.appendChild(button);
    });

    banner.appendChild(title);
    banner.appendChild(body);
    banner.appendChild(actions);
    document.body.appendChild(banner);
    reserveConsentSpace(banner);
    return banner;
  }

  /* While the banner is open, pad the page by its height so the end of every
   * page (and any button there) can still be scrolled clear of it. */
  function reserveConsentSpace(banner) {
    var root = document.documentElement;
    if (banner) {
      root.style.setProperty('--ev-consent-h', banner.offsetHeight + 'px');
      root.classList.add('ev-consent-shown');
    } else {
      root.style.removeProperty('--ev-consent-h');
      root.classList.remove('ev-consent-shown');
    }
  }

  // A rotated phone or a resized window changes the banner's height.
  window.addEventListener('resize', function () {
    var banner = document.getElementById('ev-consent');
    if (banner) reserveConsentSpace(banner);
  });

  document.addEventListener('click', function (event) {
    var choice = event.target.closest && event.target.closest('[data-ev-consent]');
    if (choice) {
      var value = choice.getAttribute('data-ev-consent') === 'granted' ? 'granted' : 'denied';
      saveConsent(value);
      var banner = document.getElementById('ev-consent');
      if (banner) banner.remove();
      reserveConsentSpace(null);
      if (value === 'granted') startAnalytics(); else stopAnalytics();
      return;
    }

    var reopen = event.target.closest && event.target.closest('[data-ev-consent-open]');
    if (reopen) {
      event.preventDefault();
      var shown = showConsentBanner();
      var first = shown && shown.querySelector('button');
      if (first) first.focus();
    }
  });

  function applyConsent() {
    if (!analyticsAvailable || doNotTrack()) return;
    var choice = readConsent();
    if (choice === 'granted') startAnalytics();
    else if (choice === null) showConsentBanner();
  }

  applyConsent();
  // Instant navigation can replace the page body; keep asking while undecided.
  if (window.document$ && typeof window.document$.subscribe === 'function') {
    window.document$.subscribe(applyConsent);
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    var href = link.href;
    var kind = /discord\.com\/(api\/)?oauth2\/authorize/.test(href) ? 'invite_clicked'
      : /discord\.com\/application-directory\/[^/]+\/store/.test(href) ? 'store_clicked'
      : /discord\.(gg|com\/invite)\//.test(href) ? 'support_clicked'
      : null;
    if (!kind) return;
    track(kind, {
      page: location.pathname,
      link_text: (link.textContent || '').trim().slice(0, 80) || null
    });
  });
})();
