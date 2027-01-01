# Changelog

All notable changes to this bundle. Versions follow semantic versioning.

## 1.3.1 (2027-01-01)

- A blocking banner that appears by itself no longer shows a focus ring around
  its headline or its first button. Focus starts at the headline, without a
  ring; the first Tab reaches the first control, with its ring. Before, the ring
  depended on the animation and the screen size, and Enter or Space pressed
  right after the page loaded could trigger the first button.
- The bar with the animation "Fade-In", reopened by a visitor: focus goes to its
  first button again, not to the headline.
- A choice made shortly before the device set its clock back no longer gets lost:
  a stored time up to an hour ahead still counts.

## 1.3.0 (2026-12-31)

- The settings show the time and the consent ID of the stored choice in small
  print, so a visitor can name the ID and the owner finds the entries in the
  consent log with the search. Only after a choice and while "Auswahl
  protokollieren" is on. New template block `record`; a theme that overrides
  `settings` prints it with `{{ block('record') }}`, a theme with its own
  stylesheet styles `.juhe-consent__record`.

## 1.2.0 (2026-12-31)

- New banner setting "Animation": "Dezent" (the default, as before), "Fade-In"
  (the banner glides in from the edge it sits at, in the centre it grows a
  little) and "Keine". On small and low screens "Fade-In" looks like "Dezent";
  with reduced motion the banner appears at once. Needs the database update.
- Blocking banner: only the panel moves when it appears, the scrim behind it
  fades. Before, the scrim rose together with the panel and left an uncovered
  strip at the top for a moment.
- Esc on a blocking banner releases the page without letting the banner appear a
  second time.
- Consent log: on the last days of a long month, entries were deleted up to
  three days before the retention had passed (31 December minus 6 months counted
  as 1 July). The last day of the shorter month counts now.

## 1.1.8 (2026-12-21)

- Safari: custom elements in a placeholder or in a service's code (for example
  a booking widget) stayed empty. The loader now clones the template content
  instead of `importNode()`. Reported and first fixed by tonsinn (#2, #3).
- Firefox reader view showed the banner text instead of the page (#4). The
  closed banner now carries `aria-hidden="true"`. Reported by jonnysp.
- Tested on PHP 8.6 with Contao 5.7 and 6.0.

## 1.1.7 (2026-12-20)

- Blocking settings: Tab and Shift+Tab from a service's "Details" summary stay
  inside the dialog (the summary was missing from the Tab trap).
- Blocking banner and settings: a touch drag on the scrim no longer scrolls the
  page behind it, like the mouse wheel before.

## 1.1.6 (2026-12-20)

- The banner and the settings open as a non-modal dialog (`show()`). Blocking
  still uses a host-drawn scrim, a Tab trap, `aria-modal="true"` and Esc in
  the script, so closing a choice no longer restyles the whole page the way a
  native modal dialog did. A click on the banner on a long page answered in
  about 208 ms instead of 336 ms in a lab run (4x CPU slowdown).
- Settings: the scroll padding that keeps a focused switch above the sticky
  buttons also applies to the panel that scrolls while the dialog blocks.

## 1.1.5 (2026-12-20)

- The back end menu entry of the banner is now "Einwilligung (Cookies)"
  (English "Consent (cookies)", Italian "Consenso (cookie)"), so it is clear at
  a glance what it configures. The consent log entry keeps its name.

## 1.1.4 (2026-11-24)

- Site search: the banner is no longer indexed. Its texts were the same on
  every page, so a search for a word from the banner (for example a service
  name) listed every page. The banner now sits between `indexer::stop` and
  `indexer::continue`.
- Privacy links of services are checked when the banner renders, not only when
  the service is saved. A link with a scheme other than http, https, mailto or
  tel (for example from an import) is no longer shown.

## 1.1.3 (2026-11-24)

- Back and forward: a page the browser restores from its back/forward cache
  now takes a choice made on another page meanwhile. The banner that still
  asked closes and newly allowed services start; if a running service was
  withdrawn, the page reloads.

## 1.1.2 (2026-11-22)

- Contao 6: the banner list showed its label as raw HTML
  (`<span class="label-info">...`), because Contao 6 escapes a plain string
  from a label callback. The label is now a `RecordLabel`; Contao 5.7 is
  unchanged.
- Package metadata: the author is written "JUHE IT-solutions." with its dot,
  the company's name everywhere. No code change.

## 1.1.1 (2026-11-09)

- Esc on a banner with a close button does what the close button does: before
  a choice the banner closes without consent and does not ask again in this
  browser session, like Esc in oveleon's cookie bar. On a blocking banner Esc
  no longer leaves a non-modal bar behind. In a card's settings Esc still goes
  back to the banner; without a close button Esc is unchanged.

## 1.1.0 (2026-11-09)

- Close action for a theme's close button (`data-juhe-consent-action="close"`):
  before a choice it closes the banner without consent and does not ask again
  in this browser session; only essential services run. After a choice it
  only closes the settings. Esc is unchanged.
- Minified script and stylesheet (about 4.6 KB and 2.5 KB gzip instead of
  10 KB and 3.8 KB), served through `public/manifest.json` with a content hash
  in the URL, so browsers never keep an old copy after an update. The
  readable files stay next to them.

## 1.0.0 (2026-10-28)

First release. Consent banner for Contao 5.7 and 6.0 on PHP 8.3 or newer.

- Banners per website root with groups and services, an essential group that
  is always on, and "Notwendige Gruppe anlegen" for the essential group and
  the service that describes the stored choice.
- Card (seven positions) or full-width bar (top or bottom), an optional
  blocking overlay, pages without automatic opening, additional information
  and further links, and a non-modal banner on the privacy and imprint pages.
- Settings dialog with a switch per group and per optional service, a mixed
  group state, and openers: content element, front end module, insert tag
  `{{juhe_consent::settings}}`, links to `#juhe-consent` and
  `[data-juhe-consent-open]`, with a privacy page link as the no-script
  fallback.
- Server-side blocking on the finished page: iframes become click-to-load
  placeholders ("Inhalt laden", "Immer erlauben"), external scripts and
  resource links (preconnect, preload, stylesheet and others) to listed hosts
  wait for consent. Hosts are read as browsers read the address.
- Services with code after consent, code without consent, position (head or
  body) and loading order, or with a Twig template under
  `juhe_consent/service/`; shipped presets for Google Analytics 4, Google Tag
  Manager, Matomo, Matomo Tag Manager, Meta Pixel and etracker.
- Per-service notice text and notice template for blocked content.
- The choice in `localStorage` (no cookie, so pages stay in Contao's HTTP
  cache), a configurable lifetime of 1 to 395 days, a banner version that asks
  again, optional respect for Global Privacy Control and Do Not Track, and an
  option without optional services for logged-in users.
- Withdrawal stops running services by reloading the page and expires the
  listed first-party cookies in the browser and, for HttpOnly cookies, on the
  server (`/_juhe_consent/cookies`).
- Pseudonymous consent log without IP address or user agent, per banner on or
  off, retention of 6 to 36 months, page path or none, rate limited, with a
  CSV export for back end users with access to the log.
- JavaScript API `window.juheConsent` (`has`, `state`, `subscribe`,
  `whenLoaded`, `open`, `pending`, `onChange`), events and the queue
  `window.juheConsentQueue`; PHP `ConsentConfig::bannerForPage()`.
- CSP nonce for the banner script and activated scripts, accepted by every
  enforced and report-only policy.
- Accessible dialog (WCAG 2.2 AA target): no keyboard trap, focus return,
  named controls, 44 px targets, reduced motion, forced colors, large fonts.
- Twig templates with blocks, `--juhe-consent-*` custom properties, and
  German, English and Italian texts.
